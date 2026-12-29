// Tarana Guard: rule-based fraud checks. Runs fully in the browser, no API.
(() => {
  const invoices = [ // proof on file (demo data)
    { merchant: 'Apple Store', amount: 114900, date: '2026-08-14', file: 'MacBook_M3_Invoice.pdf' },
    { merchant: 'Electronics Retailer', amount: 24990, date: '2026-12-02', file: 'Sony_Invoice.pdf' },
    { merchant: 'Camera House', amount: 68490, date: '2026-06-11', file: 'Canon_Purchase_Receipt.pdf' }
  ];
  const subs = { 'netflix': { amount: 649 }, 'spotify': { amount: 119 }, 'cloud storage': { amount: 130 }, 'fitzone gym': { amount: 999, cancelled: '2026-10-01' } };

  function sample() {
    const out = [], add = (date, time, merchant, amount, category = 'Daily') => out.push({ date, time, merchant, amount, category, reference: 'TXN' + (1000 + out.length) });
    const shops = [['Swiggy', 240], ['DMRC Recharge', 200], ['BigBasket', 850], ['Zomato', 310], ['Jio', 299], ['Chemist', 180]];
    for (let i = 0; i < 90; i++) {
      const [m, base] = shops[i % 6], d = new Date(Date.UTC(2026, 9, 1 + i));
      add(d.toISOString().slice(0, 10), `${10 + i % 10}:${10 + i % 49}`, m, base + (i * 37) % 90);
    }
    for (const mm of ['10', '11', '12']) { add(`2026-${mm}-03`, '09:00', 'Netflix', mm === '12' ? 799 : 649, 'Subscriptions'); add(`2026-${mm}-08`, '09:00', 'Spotify', 119, 'Subscriptions'); }
    add('2026-12-02', '17:20', 'Electronics Retailer', 26990, 'Products');
    add('2026-12-10', '13:05', 'QuickMart', 1450); add('2026-12-10', '13:07', 'QuickMart', 1450);
    add('2026-12-12', '06:00', 'FitZone Gym', 999, 'Subscriptions');
    add('2026-12-20', '02:14', 'RK Trading Co', 18000, 'Transfer');
    for (let i = 0; i < 5; i++) add('2026-12-22', `03:0${i}`, 'PAYTEST*ONLINE', 2 + i);
    return out;
  }

  const stamp = t => Date.parse(`${t.date}T${(t.time || '12:00').padStart(5, '0')}:00Z`);
  const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const rs = n => '₹' + n.toLocaleString('en-IN');

  function analyse(list) {
    const sorted = [...list].sort((a, b) => stamp(a) - stamp(b));
    return sorted.map((t, i) => {
      const name = t.merchant.toLowerCase(), before = sorted.slice(0, i), flags = [];
      const flag = (points, why) => flags.push({ points, why });
      const sub = subs[name];
      const inv = invoices.find(v => v.merchant.toLowerCase() === name && Math.abs(Date.parse(v.date) - Date.parse(t.date)) <= 3 * 864e5);
      if (before.some(p => p.merchant.toLowerCase() === name && p.amount === t.amount && t.amount > 10 && stamp(t) - stamp(p) <= 3e5)) flag(60, 'Same amount charged twice within 5 minutes.');
      if (sub?.cancelled && t.date > sub.cancelled) flag(60, `You cancelled this subscription on ${sub.cancelled}.`);
      else if (sub && t.amount > sub.amount) flag(35, `Price is ${rs(t.amount)}, but your record says ${rs(sub.amount)}.`);
      if (inv && t.amount > inv.amount) flag(40, `Paid ${rs(t.amount)}, but ${inv.file} says ${rs(inv.amount)}.`);
      if (!inv && !sub) {
        const usual = before.filter(p => p.category === 'Daily').map(p => p.amount);
        if (usual.length >= 5 && t.amount > 5000 && t.amount > 5 * median(usual)) flag(30, `Much bigger than your usual payment of about ${rs(median(usual))}.`);
        if (t.amount >= 10000) {
          if (!before.some(p => p.merchant.toLowerCase() === name)) flag(30, 'First payment to this receiver, and the amount is high.');
          flag(20, 'No invoice or record is linked to this large payment.');
        }
      }
      const burst = sorted.filter(p => p.merchant.toLowerCase() === name && p.amount <= 10 && Math.abs(stamp(p) - stamp(t)) <= 6e5);
      if (t.amount <= 10 && burst.length >= 5) flag(40, `${burst.length} tiny debits within minutes, a common card or account test.`);
      const score = Math.min(100, flags.reduce((s, f) => s + f.points, 0));
      return { ...t, flags, score, level: score >= 60 ? 'High risk' : score >= 30 ? 'Review' : 'Safe', proof: inv ? inv.file : sub ? 'Subscription record' : 'None' };
    });
  }

  const get = (k, d) => { try { return JSON.parse(sessionStorage.getItem(k)) ?? d; } catch { return d; } };
  const set = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };
  const key = t => [t.date, t.time, t.merchant, t.amount, t.reference].join('|');
  const results = list => { const ok = get('tg-ok', []); return analyse(list).map(t => ok.includes(key(t)) ? { ...t, score: 0, level: 'Safe', mine: true } : t); };
  window.TaranaGuard = {
    sample, analyse, results,
    levelOf: r => results([...sample(), { date: r.date, merchant: r.name, amount: r.amount, category: r.category }]).find(t => t.merchant === r.name && t.amount === r.amount && t.date === r.date && !t.reference)?.level
  };
  if (typeof document === 'undefined') return;

  const $ = s => document.querySelector(s);
  const el = (tag, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; e.className = cls; return e; };
  const banner = $('#guardBanner');
  if (banner) {
    const list = null, bad = list ? results(list).filter(t => t.level !== 'Safe') : [];
    banner.textContent = list ? `${rs(bad.reduce((s, t) => s + t.amount, 0))} at risk in ${bad.length} payments` : 'Check your AutoPays for suspicious payments';
  }
  if (!$('#guardList')) return;

  let list = get('tg-list', []);
  const load = rows => { list = rows; set('tg-list', list); $('#guardDetail').replaceChildren(); render(); };

  function render() {
    const all = results(list).sort((a, b) => b.score - a.score), bad = all.filter(t => t.level !== 'Safe');
    $('#gTotal').textContent = all.length;
    $('#gFlag').textContent = bad.length;
    $('#gRisk').textContent = rs(bad.reduce((s, t) => s + t.amount, 0));
    const rows = ($('#gAll').checked ? all : bad).map(t => {
      const b = el('button', '', 'g-row ' + t.level.split(' ')[0].toLowerCase());
      b.type = 'button';
      b.append(el('b', t.merchant), el('span', `${t.date} ${t.time || ''}`), el('strong', rs(t.amount)), el('i', `${t.level} (${t.score})`));
      b.onclick = () => detail(t);
      return b;
    });
    $('#guardList').replaceChildren(...rows.length ? rows : [el('p', list.length ? 'Nothing suspicious right now.' : 'No statement yet. Load the sample data.')]);
  }

  function detail(t) {
    const why = el('ul');
    why.append(...(t.flags.length ? t.flags.map(f => el('li', `${f.why} (+${f.points})`)) : [el('li', 'No rule was triggered.')]));
    const mine = el('button', 'This was me', 'btn dark'), report = el('button', 'Write bank complaint', 'btn dark');
    mine.onclick = () => { set('tg-ok', [...get('tg-ok', []), key(t)]); $('#guardDetail').replaceChildren(el('p', 'Marked as your payment.')); render(); };
    report.onclick = () => {
      const box = el('textarea');
      box.value = `To the Branch Manager,\n\nSubject: Suspicious transaction\n\nPlease investigate this payment, which I do not recognise or which appears incorrect:\nDate: ${t.date} ${t.time || ''}\nPaid to: ${t.merchant}\nAmount: ${rs(t.amount)}\nReference: ${t.reference || 'not available'}\nReason: ${t.flags.map(f => f.why).join(' ')}\n\nPlease block further charges if required and tell me the next steps.\n\nName:\nAccount (last 4 digits):\nDate:`;
      report.replaceWith(box, el('p', 'If money was taken by fraud, call 1930 or visit cybercrime.gov.in, and tell your bank at once.'));
    };
    $('#guardDetail').replaceChildren(el('h2', `${t.merchant}: ${rs(t.amount)}`), el('p', `${t.level}, score ${t.score} of 100. Proof: ${t.proof}`), why, mine, report);
    $('#guardDetail').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function parse(text) {
    const lines = text.replace(/^\uFEFF/, '').trim().split(/\r?\n/).map(l => l.split(',').map(c => c.trim().replace(/^"|"$/g, '')));
    const head = lines.shift().map(h => h.toLowerCase());
    if (!['date', 'merchant', 'amount'].every(h => head.includes(h))) throw new Error('The first line must contain date, merchant and amount.');
    return lines.map((c, i) => {
      const r = Object.fromEntries(head.map((h, j) => [h, c[j] || '']));
      r.amount = Number(r.amount); r.category ||= 'Daily';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date) || !r.merchant || !(r.amount > 0)) throw new Error(`Line ${i + 2} is not valid. Use dates like 2026-12-29 and amounts without commas.`);
      return r;
    });
  }
  $('#gSample').onclick = () => { set('tg-ok', []); $('#gMsg').textContent = 'Sample data loaded (simulated).'; load(sample()); };
  $('#gFile').onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    try { load(parse(await file.text())); $('#gMsg').textContent = `${file.name} loaded.`; }
    catch (err) { $('#gMsg').textContent = err.message; }
    e.target.value = '';
  };
  $('#gAll').onchange = render;
  render();
})();
