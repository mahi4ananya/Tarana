// AutoPay Watch: bank SMS are SIMULATED, then read and checked against the AutoPay list.
(() => {
  const $ = s => document.querySelector(s);
  const el = (tag, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; e.className = cls; return e; };
  const left = new Set(); // services the user says they cancelled
  let timers = [];
  const clear = () => { timers.forEach(clearTimeout); timers = []; $('#toasts').replaceChildren(); $('#apAlerts').replaceChildren(); };

  function draw() {
    const list = dpRead();
    $('#apCount').textContent = `You have ${list.filter(p => p.active).length} active autopays.`;
    $('#apList').replaceChildren(...list.map(p => {
      const row = el('div', '', 'ap-row');
      const b = el('button', left.has(p.name) ? 'Service cancelled' : 'I cancelled this service', 'btn dark');
      b.type = 'button'; b.disabled = left.has(p.name);
      b.onclick = () => { left.add(p.name); draw(); };
      row.append(el('b', `${p.name}, ₹${p.amount}`), el('span', `AutoPay: ${p.active ? 'ON' : 'CANCELLED'}`), b);
      return row;
    }));
  }

  function check(sms) {
    const [, money, name] = sms.match(/Rs\.(\d+) debited .* to (.+) via/);
    const amount = Number(money), p = dpRead().find(x => x.name === name);
    if (!p) return { bad: true, text: `Possible fraud: ${name} took ₹${amount}, but it is not in your AutoPay list.` };
    if (!p.active) return { bad: true, text: `Possible fraud: ${name} took ₹${amount} after its AutoPay was cancelled.` };
    if (amount !== p.amount) return { bad: true, text: `Wrong amount: ${name} took ₹${amount}, but your AutoPay is ₹${p.amount}.` };
    if (left.has(name)) return { bad: true, keepOn: true, text: `You cancelled ${name}, but its AutoPay is still ON. Cancel it and ask for a refund.` };
    return { bad: false, text: `Correct: ${name} took ₹${amount}, as expected.` };
  }

  function receive(sms) {
    const r = check(sms), toast = el('div', '', 'toast');
    toast.append(el('small', '💬 MESSAGES · VM-DEMOBK · now'), el('p', sms));
    $('#toasts').prepend(toast);
    timers.push(setTimeout(() => {
      toast.append(el('b', `🛡️ ${r.text}`)); toast.classList.add(r.bad ? 'bad' : 'good');
      const card = el('div', '', r.bad ? 'ap-alert' : 'ap-ok');
      card.append(el('p', r.text));
      if (r.bad && !r.keepOn) {
        const b = el('button', 'Report fraud', 'btn dark');
        b.onclick = () => {
          const box = el('textarea');
          box.value = `To my bank,\n\n${r.text}\nBank message: ${sms}\nPlease investigate, stop further debits and tell me how to get a refund.\n\nName:\nTransaction reference:`;
          b.replaceWith(box, el('p', 'Send this to your bank. If you suspect fraud, call 1930 or visit cybercrime.gov.in.'));
        };
        card.append(b);
      }
      $('#apAlerts').append(card);
    }, 900));
    timers.push(setTimeout(() => toast.remove(), 7000));
  }

  $('#apStart').onclick = () => {
    clear();
    const list = dpRead(), active = list.filter(p => p.active);
    const charges = list.map(p => [p.name, p.amount]);
    if (active.length > 1) { const last = active.at(-1); charges.find(c => c[0] === last.name)[1] = last.amount + 200; } // planted wrong amount
    charges.push(['QuickCash Club', 499]); // planted unknown charge
    charges.forEach(([n, a], i) => timers.push(setTimeout(() => receive(`Rs.${a} debited from A/c XX1234 to ${n} via UPI AutoPay.`), i * 1800)));
  };
  $('#apReset').onclick = () => { clear(); left.clear(); try { localStorage.removeItem('dp-autopays'); } catch { /* blocked */ } draw(); };
  addEventListener('storage', draw);
  draw();
})();
