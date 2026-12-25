// Browser-only demo records. There is no backend, authentication, or external provider connection.
(() => {
  const storageKey = 'tarana-demo-records-v1';
  const readSession = key => { try { return sessionStorage.getItem(key); } catch { return null; } };
  const writeSession = (key, value) => {
    try {
      if (value === null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, value);
      return true;
    } catch { return false; }
  };
  let saved;
  try { saved = JSON.parse(readSession(storageKey)); } catch { /* Empty first visit */ }
  if (!Array.isArray(saved)) saved = [];
  const localFiles = new Map();
  const today = new Date();
  const dateAfter = days => new Date(today.getFullYear(), today.getMonth(), today.getDate() + days);
  const dateLabel = value => value ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(value instanceof Date ? value : new Date(`${value}T12:00:00`)) : 'Not set';
  const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 });
  const money = amount => currency.format(amount);
  const statusLabels = { Active: 'SUBSCRIPTION ACTIVE', Detected: 'DETECTED', Review: 'REVIEW NEEDED' };
  const paths = { products: 'products.html', documents: 'documents.html', subscriptions: 'subscriptions.html', financial: 'financial.html', reminders: 'reminders.html' };
  const records = type => saved.filter(record => record.type === type);

  function node(tag, className = '', text = '') {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }
  function group(...children) {
    const element = node('div');
    element.append(...children);
    return element;
  }
  function button(text, onClick, className = 'btn dark') {
    const element = node('button', className, text);
    element.type = 'button';
    element.addEventListener('click', onClick);
    return element;
  }
  function link(text, href) {
    const anchor = node('a', 'btn dark', text);
    anchor.href = href;
    return anchor;
  }
  function announce(container, message, href) {
    let notice = container.querySelector(':scope > .demo-status');
    if (!notice) {
      notice = node('div', 'demo-status');
      notice.setAttribute('role', 'status');
      container.append(notice);
    }
    notice.textContent = message;
    if (href) notice.append(' ', link('VIEW RECORDS ↗', href));
  }
  function panel(opener, eyebrow, title, content, wide = false) {
    let dialog = $('#modal');
    if (!dialog) {
      dialog = node('div', 'modal-backdrop');
      dialog.id = 'modal';
      dialog.setAttribute('aria-hidden', 'true');
      document.body.append(dialog);
    }
    const close = () => closeDialog(dialog);
    dialog.onclick = event => { if (event.target === dialog) close(); };
    const card = node('div', wide ? 'modal wide' : 'modal');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-labelledby', 'modalTitle');
    const closeButton = button('×', close, 'close');
    closeButton.setAttribute('aria-label', 'Close dialog');
    const heading = node('h2', '', title);
    heading.id = 'modalTitle';
    card.append(closeButton, node('p', 'eyebrow', eyebrow), heading, ...content);
    dialog.replaceChildren(card);
    openDialog(dialog, opener);
    return close;
  }
  function field(form, name, label, type = 'text', options = {}) {
    const wrapper = node('label', 'demo-field', label);
    const input = node(type === 'select' ? 'select' : 'input');
    input.name = name;
    input.required = !options.optional;
    if (type === 'select') {
      for (const choice of options.choices) {
        const item = node('option', '', choice);
        item.value = choice;
        input.append(item);
      }
    } else {
      input.type = type;
      if (type === 'text') input.maxLength = 100;
      if (type === 'number') { input.min = '0.01'; input.step = '0.01'; input.max = '99999999'; }
    }
    wrapper.append(input);
    form.append(wrapper);
    return { input, wrapper };
  }

  const configs = {
    products: { label: 'Product', title: 'Add a product', fields: [['name', 'Product name'], ['brand', 'Brand'], ['purchased', 'Purchase date', 'date', { optional: true }], ['warranty', 'Warranty expiry', 'date', { optional: true }]] },
    documents: { label: 'Document', title: 'Add a document', fields: [['name', 'Document title'], ['category', 'Category', 'select', { choices: ['Purchases', 'Identity', 'Property', 'Financial', 'Education'] }], ['attachment', 'Attach a sample file (optional)', 'file', { optional: true }]] },
    subscriptions: { label: 'Subscription', title: 'Add a subscription', fields: [['name', 'Service name'], ['amount', 'Monthly amount (₹)', 'number'], ['category', 'Subscription status', 'select', { choices: ['Active', 'Detected', 'Review'] }], ['date', 'Next renewal', 'date', { optional: true }]] },
    financial: { label: 'Financial record', title: 'Add a transaction', fields: [['name', 'Transaction description'], ['amount', 'Amount (₹)', 'number'], ['category', 'Category', 'select', { choices: ['Products', 'Subscriptions', 'Bills'] }], ['date', 'Transaction date', 'date']] },
    reminders: { label: 'Reminder', title: 'Add a reminder', fields: [['name', 'Reminder title'], ['date', 'Due date', 'date'], ['category', 'Category', 'select', { choices: ['Warranty', 'Renewal', 'Document', 'Maintenance', 'Payment due'] }]] }
  };

  function recordForm(opener, requestedType) {
    const form = node('form', 'demo-form');
    const note = node('p');
    const dynamic = node('div', 'demo-form');
    let type = requestedType || 'products';
    if (!requestedType) {
      const { input } = field(form, 'recordType', 'Record type', 'select', { choices: Object.values(configs).map(config => config.label) });
      input.addEventListener('change', () => {
        type = Object.keys(configs).find(key => configs[key].label === input.value);
        showFields();
      });
    }
    function showFields() {
      note.textContent = type === 'documents'
        ? 'Document details stay in this tab. An attached sample file is available on this page only; nothing is uploaded.'
        : 'This is a demo. New records are kept in this browser tab, not sent to a server.';
      dynamic.replaceChildren();
      configs[type].fields.forEach(args => field(dynamic, ...args));
    }
    const submit = node('button', 'btn dark save', 'SAVE DEMO RECORD');
    submit.type = 'submit';
    form.append(dynamic, submit);
    showFields();
    form.addEventListener('input', event => event.target.setCustomValidity?.(''));
    form.addEventListener('submit', event => {
      event.preventDefault();
      const values = new FormData(form);
      const record = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, type };
      for (const [key, value] of values) {
        if (typeof value === 'string' && key !== 'recordType') record[key] = value.trim();
      }
      for (const key of ['name', ...(type === 'products' ? ['brand'] : [])]) {
        if (record[key]) continue;
        const input = form.elements.namedItem(key);
        input.setCustomValidity('Please enter a value, not only spaces.');
        input.reportValidity();
        return;
      }
      if (record.amount) record.amount = Number(record.amount);
      const attachment = values.get('attachment');
      if (attachment instanceof File && attachment.name && attachment.size) {
        record.fileName = attachment.name;
        localFiles.set(record.id, { name: attachment.name, url: URL.createObjectURL(attachment) });
      }
      saved.push(record);
      const kept = writeSession(storageKey, JSON.stringify(saved));
      if (!requestedType || requestedType !== type) refreshOverview();
      else populate(type, true);
      close();
      const area = opener.closest('section') || $('main');
      announce(area, kept ? 'Demo record added.' : 'Demo record added for this page only; tab storage is unavailable.', requestedType ? null : paths[type]);
    });
    const close = panel(opener, 'LOCAL DEMO', requestedType ? configs[type].title : 'Add a record', [note, form]);
  }

  const subscriptionSamples = [
    { name: 'Netflix Premium', detail: 'Entertainment', amount: 649, category: 'Active', icon: 'N', tone: 'netflix', date: dateAfter(14), mandate: 'Not independently verified' },
    { name: 'Spotify Premium', detail: 'Music', amount: 119, category: 'Active', icon: '♫', tone: 'spotify', date: dateAfter(19), mandate: 'Provider status unavailable' },
    { name: 'Cloud Storage', detail: 'Storage', amount: 130, category: 'Detected', icon: '☁', tone: 'cloud', date: dateAfter(26), mandate: 'Not confirmed' },
    { name: 'Design Tools', detail: 'Software', amount: 0, category: 'Review', icon: '✳', tone: 'cloud', mandate: 'Amount and mandate need confirmation' }
  ];
  function subscriptions() { return [...subscriptionSamples, ...records('subscriptions')]; }
  function subscriptionStats() {
    const data = subscriptions();
    const included = data.filter(record => record.category !== 'Review');
    return {
      active: data.filter(record => record.category === 'Active').length,
      estimated: included.length,
      total: included.reduce((sum, record) => sum + record.amount, 0)
    };
  }
  function subscriptionRow(r) {
    const item = node('article');
    item.dataset.category = r.category;
    const date = group(node('small', '', 'NEXT RENEWAL'), node('b', '', dateLabel(r.date)));
    date.className = 'subdate';
    const mandate = group(node('small', '', 'PAYMENT MANDATE'), node('b', '', r.mandate || 'Not connected · demo'));
    mandate.className = 'mandate';
    item.append(
      node('div', `service ${r.tone || 'cloud'}`, r.icon || '↻'),
      group(node('h3', '', r.name), node('small', '', `${r.detail || 'Manually added'} · ${r.amount ? money(r.amount) + ' / month' : 'Amount not confirmed'}`)),
      node('span', r.category === 'Active' ? 'verified' : 'unverified', statusLabels[r.category]), date, mandate
    );
    return item;
  }

  const documentSamples = [
    ...folderRecords['Purchase proofs'].files.map(file => [file, 'Purchases']),
    ...folderRecords['Warranty & service'].files.map(file => [file, 'Purchases']),
    ...folderRecords.Identity.files.map(file => [file, 'Identity']),
    ...folderRecords['Home & property'].files.map(file => [file, 'Property']),
    [['Education_Certificate.pdf', 'Certificate', 'Sample document', 'Education', 'Metadata only'], 'Education'],
    [['Electricity_Bill.pdf', 'Utility bill', 'Sample document', 'Home expenses', 'Metadata only'], 'Financial']
  ];
  function documentFile(record) {
    return [record.name, record.category, 'Added in this tab', 'Not linked', record.fileName ? `Attachment: ${record.fileName}` : 'Metadata only', '', localFiles.get(record.id)];
  }
  function documentRow(file, category) {
    const item = node('article', 'doc');
    item.dataset.category = category;
    const open = button('↗', event => openFile(file, event.currentTarget), '');
    open.setAttribute('aria-label', `Open ${file[0]}`);
    item.append(node('div', 'doc-icon', '▤'), group(node('b', '', file[0]), node('small', '', `${file[1]} · ${file[2]} · ${file[3]}`)), node('span', 'verified', 'DEMO RECORD'), open);
    return item;
  }
  let folderBase;
  function syncFolders() {
    folderBase ||= Object.fromEntries(Object.entries(folderRecords).map(([key, value]) => [key, [...value.files]]));
    const organization = { Purchases: 'Purchase proofs', Identity: 'Identity', Education: 'Identity', Property: 'Home & property', Financial: 'Home & property' };
    for (const [file, category] of documentSamples.slice(-2)) {
      const folder = folderBase[organization[category]];
      if (!folder.includes(file)) folder.push(file);
    }
    for (const [name, base] of Object.entries(folderBase)) {
      folderRecords[name].files = [...base, ...records('documents').filter(record => organization[record.category] === name).map(documentFile)];
    }
    for (const folder of $$('.file-folder')) {
      const { files } = folderRecords[folder.dataset.folder];
      folder.querySelector('.folder-count').textContent = `${files.length} ${files.length === 1 ? 'FILE' : 'FILES'} ↗`;
      folder.querySelector('.folder-inside').replaceChildren(node('b', '', 'Inside this folder'), ...files.slice(0, 3).map(file => node('p', '', file[0])), node('span', '', `${files.length} demo ${files.length === 1 ? 'record' : 'records'}`));
    }
  }

  const reminderSamples = [
    ['Dyson Airwrap warranty ends', 7, 'Warranty', 'Dyson Airwrap · Purchase proof linked'],
    ['Netflix subscription renews', 14, 'Renewal', 'Subscription detected · Auto-renew on'],
    ['Samsung Galaxy S25 warranty check', 25, 'Warranty', 'Invoice and warranty details linked'],
    ['Rental agreement review', 45, 'Document', 'Record needs confirmation'],
    ['Canon EOS R50 warranty reminder', 74, 'Warranty', 'Canon product passport linked']
  ].map(([name, days, category, detail]) => ({ name, date: dateAfter(days), category, detail }));
  function daysUntil(value) {
    const date = value instanceof Date ? value : new Date(`${value}T12:00:00`);
    const days = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
    return days(date) - days(today);
  }
  function reminders() {
    return [...reminderSamples, ...records('reminders')].sort((a, b) => daysUntil(a.date) - daysUntil(b.date));
  }
  function reminderRow(r) {
    const remaining = daysUntil(r.date);
    const date = r.date instanceof Date ? r.date : new Date(`${r.date}T12:00:00`);
    const item = node('article', `timeline-item${remaining >= 0 && remaining <= 7 ? ' urgent' : ''}`);
    item.dataset.category = r.category;
    const chip = group(node('b', '', String(date.getDate())), node('small', '', date.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase()));
    chip.className = 'date';
    const due = remaining < 0 ? `${Math.abs(remaining)} day(s) overdue` : remaining === 0 ? 'Due today' : `${remaining} day${remaining === 1 ? '' : 's'} to go`;
    item.append(chip, group(node('h3', '', r.name), node('p', '', `${due} · ${dateLabel(date)}`), node('small', '', r.detail || 'Saved in this demo tab')), node('span', 'pill', r.category.toUpperCase()));
    return item;
  }
  function transactionRow(r) {
    const item = node('article');
    item.dataset.category = r.category;
    item.append(node('div', 'txn-icon', '↗'), group(node('b', '', r.name), node('small', '', `${dateLabel(r.date)} · ${r.category}`)), node('strong', '', `− ${money(r.amount)}`), node('span', 'unverified', 'DEMO RECORD'));
    return item;
  }

  function filters(list, tabs, search, label) {
    const buttons = [...(tabs?.querySelectorAll('button') || [])];
    const notice = node('p', 'demo-status');
    notice.setAttribute('role', 'status');
    list.after(notice);
    let selected = buttons[0];
    const update = () => {
      const query = search?.value.trim().toLowerCase() || '';
      let count = 0;
      for (const row of list.children) {
        const category = !selected || selected === buttons[0] || row.dataset.category?.toUpperCase() === selected.textContent.trim().toUpperCase();
        row.hidden = !category || !`${row.dataset.name || ''} ${row.textContent}`.toLowerCase().includes(query);
        if (!row.hidden) count++;
      }
      buttons.forEach(b => { b.classList.toggle('selected', b === selected); b.setAttribute('aria-pressed', String(b === selected)); });
      notice.textContent = count ? `${count} ${count === 1 ? label : `${label}s`} shown` : `No ${label}s match. Try another filter or search.`;
    };
    buttons.forEach(b => b.addEventListener('click', () => { selected = b; update(); }));
    search?.addEventListener('input', update);
    return reset => { if (reset) { selected = buttons[0]; if (search) search.value = ''; } update(); };
  }

  const track = $('#track');
  const sampleProducts = [...(track?.children || [])].map(card => {
    const dates = [...card.querySelectorAll('.product-hover p b')].map(el => el.textContent);
    return { card, name: card.querySelector('h3').textContent, brand: card.querySelector('.product-info p').textContent, purchased: dates[0], warranty: dates[1], renewal: dates[2], details: card.querySelector('.product-hover p:last-of-type').textContent, status: card.querySelector('.status').textContent };
  });
  function productData() { return [...sampleProducts, ...records('products')]; }
  function passport(opener, record, choose = false) {
    const fields = r => [
      ['Product', r.name], ['Brand / model', r.brand],
      ['Purchased', r.card ? r.purchased : dateLabel(r.purchased)],
      ['Warranty ends', r.card ? r.warranty : dateLabel(r.warranty)],
      ['Renewal / check date', r.renewal || 'Not set'],
      ['Connected records', r.details || 'No documents linked'],
      ['Verification', r.card ? 'Illustrative sample data' : 'Manually added · not verified']
    ];
    const content = node('div', 'passport-details');
    const draw = () => content.replaceChildren(...fields(record).map(([label, value]) => group(node('small', '', label), node('b', '', value))));
    const form = node('div', 'demo-form');
    if (choose) {
      const products = productData();
      const { input } = field(form, 'product', 'Choose a product', 'select', { choices: products.map((r, i) => `${i + 1}. ${r.name}`) });
      input.addEventListener('change', () => { record = products[input.selectedIndex]; draw(); });
    }
    draw();
    const download = button('DOWNLOAD PASSPORT ↗', () => {
      const text = ['तराना · Product Passport (demo)', ...fields(record).map(([label, value]) => `${label}: ${value}`)].join('\n');
      const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
      const a = link('', url);
      a.download = `${record.name.replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 75)}-passport.txt`;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      announce(form, 'Passport download started.');
    });
    form.append(content, download, button('DONE', () => close()));
    const close = panel(opener, 'PRODUCT PASSPORT / DEMO', choose ? 'Create a passport' : record.name, [form], true);
  }
  function productCard(r) {
    const card = node('article', 'product');
    card.dataset.name = `${r.name} ${r.brand}`;
    card.append(node('div', 'product-image-fallback', 'Product added in this tab'));
    const info = group(node('small', '', 'MANUALLY ADDED'), node('h3', '', r.name), node('p', '', r.brand));
    info.className = 'product-info';
    card.append(info);
    return card;
  }
  function prepareProduct(r, card) {
    const open = button('OPEN PASSPORT ↗', event => passport(event.currentTarget, r), 'btn dark product-open');
    open.setAttribute('aria-label', `Open passport for ${r.name}`);
    card.querySelector('.product-info').append(open);
    card.querySelector('.details')?.addEventListener('click', event => passport(event.currentTarget, r));
    card.addEventListener('click', event => {
      if (!event.target.closest('button,a')) passport(open, r);
    });
  }
  if (track) {
    const prev = $('#prev'), next = $('#next');
    const update = () => {
      prev.disabled = track.scrollLeft <= 1;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    };
    function move(direction) {
      const first = track.querySelector('.product:not([hidden])');
      track.scrollBy({ left: direction * ((first?.offsetWidth || 265) + 17), behavior: 'instant' });
    }
    prev.setAttribute('aria-label', 'Previous products');
    next.setAttribute('aria-label', 'Next products');
    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    track.addEventListener('scroll', update, { passive: true });
    $('#search').addEventListener('input', () => { track.scrollLeft = 0; requestAnimationFrame(update); });
    new ResizeObserver(update).observe(track);
    sampleProducts.forEach(r => prepareProduct(r, r.card));
    $('.passport-banner .add-record').addEventListener('click', event => passport(event.currentTarget, productData()[0], true));
  }

  const lists = { subscriptions: $('.subscription-list'), documents: $('.document-list'), financial: $('.transaction-list'), reminders: $('.timeline'), products: track };
  const type = Object.keys(lists).find(key => lists[key]);
  const financeSamples = lists.financial ? [...lists.financial.children] : [];
  financeSamples.forEach((row, i) => { row.dataset.category = ['Products', 'Products', 'Subscriptions', 'Property'][i]; });
  if (lists.financial) financeSamples.push(transactionRow({ name: 'Electricity bill', amount: 780, category: 'Bills', date: dateAfter(-2) }));
  if (lists.reminders) $('.bin-tabs').append(node('button', '', 'PAYMENT DUE'));
  const updateFilters = type && filters(lists[type], $('.bin-tabs'), $('.search'), ({
    products: 'product', documents: 'document', subscriptions: 'subscription', financial: 'transaction', reminders: 'reminder'
  })[type]);

  function populate(page, reset = false) {
    const list = lists[page];
    switch (page) {
      case 'subscriptions': {
        list.replaceChildren(...subscriptions().map(subscriptionRow));
        const stats = subscriptionStats();
        $('.big-total strong').textContent = money(stats.total);
        $('.big-total span').textContent = `${stats.estimated} active / detected records`;
        break;
      }
      case 'documents':
        syncFolders();
        list.replaceChildren(...documentSamples.map(([f, c]) => documentRow(f, c)), ...records(page).map(r => documentRow(documentFile(r), r.category)));
        break;
      case 'financial':
        list.replaceChildren(...financeSamples, ...records(page).map(transactionRow));
        break;
      case 'reminders':
        $('.calendar-art b').textContent = today.getDate();
        $('.calendar-art small').replaceChildren(today.toLocaleDateString('en-IN', { month: 'long' }).toUpperCase(), node('br'), String(today.getFullYear()));
        list.replaceChildren(...reminders().map(reminderRow));
        break;
      case 'products':
        for (const old of list.querySelectorAll('[data-added]')) old.remove();
        for (const record of records(page)) {
          const card = productCard(record);
          card.dataset.added = '';
          prepareProduct(record, card);
          list.append(card);
        }
        break;
    }
    updateFilters?.(reset);
    if (page === 'products' && reset) list.scrollLeft = list.scrollWidth;
  }
  function refreshOverview() {
    const stats = [...$$('.stats strong')];
    if (!stats.length) return;
    const subscriptions = subscriptionStats();
    const near = reminders().filter(r => daysUntil(r.date) >= 0 && daysUntil(r.date) <= 30).length;
    [6 + records('products').length, documentSamples.length + records('documents').length, subscriptions.active, near]
      .forEach((count, i) => { stats[i].textContent = String(count).padStart(2, '0'); });
    stats[2].nextElementSibling.textContent = `${money(subscriptions.total)} estimated monthly`;
    $('.attention b').textContent = `⚠ ${near} ${near === 1 ? 'reminder' : 'reminders'} in the next 30 days`;
  }
  if (type) populate(type);
  else refreshOverview();
  for (const opener of $$('.add-record:not(.passport-banner .add-record)')) {
    opener.addEventListener('click', () => recordForm(opener, type || null));
  }

  const emailKey = 'tarana-demo-email';
  const demoEmail = 'bhavya@example.com';
  const profile = $('#profile');
  if (profile) {
    profile.setAttribute('aria-label', 'Open demo profile');
    profile.addEventListener('click', () => {
      const email = readSession(emailKey) || demoEmail;
      const close = panel(profile, 'LOCAL DEMO', 'Demo profile', [
        node('p', '', email),
        node('p', '', 'Records in this demo are kept in this browser tab. No real account is connected.'),
        link('LOCK VAULT ↗', 'index.html'), button('DONE', () => close())
      ]);
    });
  }
  const loginForm = $('.login-form');
  if (loginForm) {
    const email = $('#email'), password = $('#password'), remember = $('#remember'), reset = $('#forgot');
    email.value = readSession(emailKey) || demoEmail;
    loginForm.addEventListener('submit', event => {
      event.preventDefault();
      if (!password.value.trim()) { password.value = ''; password.reportValidity(); return; }
      writeSession(emailKey, remember.checked ? email.value : null);
      location.href = 'overview.html';
    });
    reset.addEventListener('click', event => {
      event.preventDefault();
      const restore = button('RESTORE DEMO SIGN-IN', () => {
        loginForm.reset();
        email.value = demoEmail;
        writeSession(emailKey, null);
        close();
        email.focus();
      });
      const close = panel(reset, 'DEMO ACCESS', 'Reset demo sign-in?', [
        node('p', '', 'Restore the sample credentials for this tab. No reset email will be sent.'), restore
      ]);
    });
  }
})();
