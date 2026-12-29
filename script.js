// तराना interactive prototype. All records shown are illustrative demo data.
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

// ============================================================
// Vault scene → demo login (also works when opened from disk)
// ============================================================
(function () {
  const stage   = document.getElementById('vaultStage');
  const camera  = document.getElementById('vaultCamera');
  const login   = document.getElementById('loginScreen');
  const btn     = document.getElementById('unlockBtn');
  const skip    = document.getElementById('vaultSkip');
  const status  = document.getElementById('vaultStatus');
  const download = document.getElementById('vaultDownload');
  if (!stage || !camera || !login || !btn || !skip || !status) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let fallback;
  let phase = 'sealed';
  if (download && new URLSearchParams(location.search).has('make')) download.hidden = false;

  function showLogin() {
    if (phase === 'login') return;
    phase = 'login';
    clearTimeout(fallback);
    stage.inert = true;
    stage.setAttribute('aria-hidden', 'true');
    stage.classList.add('departing');
    login.classList.add('show');
    login.setAttribute('aria-hidden', 'false');
    window.scrollTo(0, 0);
    document.getElementById('loginTitle')?.focus({ preventScroll: true });
    if (reduce.matches) stage.hidden = true;
    else setTimeout(() => { stage.hidden = true; }, 450);
  }

  btn.addEventListener('click', () => {
    if (phase !== 'sealed') return;
    if (reduce.matches || !camera.childElementCount) {
      showLogin();
      return;
    }
    phase = 'opening';
    status.textContent = 'Vault opening';
    stage.classList.add('opening');
    document.getElementById('vaultContent').inert = true;
    if (download) download.hidden = true;
    skip.hidden = false;
    skip.focus({ preventScroll: true });
    fallback = setTimeout(showLogin, 4800);
  });
  skip.addEventListener('click', showLogin);
  reduce.addEventListener('change', event => {
    if (event.matches && phase === 'opening') showLogin();
  });
  camera.addEventListener('animationend', event => {
    if (phase === 'opening' && event.target === camera && event.animationName === 'pt-enter') showLogin();
  });

})();

// ---- Section navigation ----
const sectionNav = $('.nav nav');
const menuButton = $('#hamb');
if (sectionNav) {
  sectionNav.id = 'sectionNavigation';
  sectionNav.setAttribute('aria-label', 'तराना sections');
  sectionNav.querySelectorAll('a').forEach(link => {
    if (link.pathname === location.pathname) link.setAttribute('aria-current', 'page');
  });
  if (menuButton) {
    const setMenuOpen = open => {
      sectionNav.classList.toggle('show', open);
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close section navigation' : 'Open section navigation');
    };
    menuButton.setAttribute('aria-controls', sectionNav.id);
    setMenuOpen(false);
    menuButton.addEventListener('click', () => {
      const open = !sectionNav.classList.contains('show');
      setMenuOpen(open);
      if (open) (sectionNav.querySelector('[aria-current="page"]') || sectionNav.querySelector('a'))?.focus();
    });
    sectionNav.closest('header').addEventListener('keydown', event => {
      if (event.key === 'Escape' && sectionNav.classList.contains('show')) {
        setMenuOpen(false);
        menuButton.focus();
      }
    });
  }
}

// Documents page folder logic (kept from original)
const folderRecords = {
  "Purchase proofs": { tag: "PURCHASES · 12 FILES", intro: "Purchase records and ownership proofs, grouped in one place.", files: [
    ["MacBook_M3_Invoice.pdf", "Purchase invoice", "14 Aug 2026", "MacBook Air M3", "₹1,14,900", "Seller: Apple Store"],
    ["Canon_Purchase_Receipt.pdf", "Purchase receipt", "11 Jun 2026", "Canon EOS R50", "₹68,490", "Seller: Camera House"]
  ]},
  "Warranty & service": { tag: "WARRANTY · 08 FILES", intro: "Warranty cards and service documents.", files: [
    ["Sony_Warranty_Card.jpg", "Warranty card", "02 Mar 2026", "Sony WH-1000XM5", "Coverage until 01 Mar 2027", ""]
  ]},
  "Identity": { tag: "IDENTITY · 06 FILES", intro: "Personal and identity records.", files: [
    ["Passport_Copy.pdf", "Identity document", "Uploaded 09 Sep 2026", "Passport", "Expiry: 12 May 2031", ""]
  ]},
  "Home & property": { tag: "PROPERTY · 04 FILES", intro: "Home documents and utility records.", files: [
    ["Rental_Agreement_2026.pdf", "Rental agreement", "01 Apr 2026", "Current residence", "Expiry: 31 Mar 2027", ""]
  ]}
};

const folderModal = document.getElementById('folderModal');
const fileModal = document.getElementById('fileModal');

function openFolder(folderName, opener) {
  if (!folderModal) return;
  const data = folderRecords[folderName];
  if (!data) return;
  const eyebrow = document.getElementById('folderModalEyebrow');
  const title = document.getElementById('folderModalTitle');
  const intro = document.getElementById('folderModalIntro');
  if (eyebrow) eyebrow.textContent = `${data.tag.split(' · ')[0]} · ${data.files.length} ${data.files.length === 1 ? 'FILE' : 'FILES'}`;
  if (title) title.textContent = folderName.toUpperCase() + '.';
  if (intro) intro.textContent = data.intro;
  const list = document.getElementById('folderFileList');
  if (list) {
    list.innerHTML = '';
    data.files.forEach(file => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'folder-file-row';
      row.innerHTML = '<span class="file-row-icon">▤</span><span class="file-row-main"><b></b><small></small></span><span class="file-row-arrow">OPEN ↗</span>';
      row.querySelector('b').textContent = file[0];
      row.querySelector('small').textContent = file[1] + ' · ' + file[2];
      row.addEventListener('click', () => openFile(file, row));
      list.appendChild(row);
    });
  }
  openDialog(folderModal, opener);
}

function openFile(file, opener) {
  if (!fileModal) return;
  const t = document.getElementById('fileModalTitle');
  if (t) t.textContent = file[0];
  const body = document.getElementById('fileModalBody');
  if (body) {
    body.innerHTML = '';
    [['DOCUMENT TYPE', file[1]], ['DATE', file[2]], ['LINKED RECORD', file[3]], ['STATUS', file[4]]].forEach(([label, value]) => {
      const item = document.createElement('div');
      item.className = 'file-meta';
      item.innerHTML = '<small></small><b></b>';
      item.querySelector('small').textContent = label;
      item.querySelector('b').textContent = value || '—';
      body.appendChild(item);
    });
  }
  const back = fileModal.querySelector('.btn.file-close');
  if (back) back.textContent = folderModal?.classList.contains('show') ? 'BACK TO FOLDER' : 'DONE';
  const previousAttachment = fileModal.querySelector('[data-attachment]');
  previousAttachment?.remove();
  if (file[6]) {
    const link = document.createElement('a');
    link.className = 'btn dark';
    link.dataset.attachment = '';
    link.href = file[6].url;
    link.download = file[6].name;
    link.textContent = 'DOWNLOAD LOCAL ATTACHMENT';
    back?.before(link);
  }
  openDialog(fileModal, opener);
}

const dialogs = [];
function openDialog(dialog, opener = document.activeElement) {
  if (!dialog || dialogs.some(entry => entry.dialog === dialog)) return;
  const previous = dialogs.at(-1)?.dialog;
  if (previous) { previous.inert = true; previous.setAttribute('aria-hidden', 'true'); }
  else {
    for (const region of document.querySelectorAll('body > header, body > main, body > footer, body > .login-screen.show')) region.inert = true;
    document.body.classList.add('dialog-open');
  }
  dialogs.push({ dialog, opener });
  dialog.classList.add('show');
  dialog.setAttribute('aria-hidden', 'false');
  dialog.querySelector('button')?.focus();
}
function closeDialog(dialog) {
  if (!dialog || dialogs.at(-1)?.dialog !== dialog) return;
  const { opener } = dialogs.pop();
  const previous = dialogs.at(-1)?.dialog;
  if (previous) { previous.inert = false; previous.setAttribute('aria-hidden', 'false'); }
  else {
    for (const region of document.querySelectorAll('body > header, body > main, body > footer, body > .login-screen.show')) region.inert = false;
    document.body.classList.remove('dialog-open');
  }
  dialog.classList.remove('show');
  dialog.setAttribute('aria-hidden', 'true');
  opener?.focus({ preventScroll: true });
}
document.addEventListener('keydown', event => {
  const dialog = dialogs.at(-1)?.dialog;
  if (!dialog) return;
  if (event.key === 'Escape') { event.preventDefault(); closeDialog(dialog); }
  if (event.key !== 'Tab') return;
  const focusable = [...dialog.querySelectorAll('button, input, select, a[href]')];
  const first = focusable[0], last = focusable.at(-1);
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});
document.querySelectorAll('.file-folder').forEach(folder => {
  folder.setAttribute('role', 'button');
  folder.setAttribute('aria-label', `Open ${folder.dataset.folder} folder`);
  folder.addEventListener('click', () => openFolder(folder.dataset.folder, folder));
  folder.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); folder.click(); }
  });
});
for (const [backdrop, selector] of [[folderModal, '.folder-close'], [fileModal, '.file-close']]) {
  backdrop?.querySelectorAll(selector).forEach(button => button.addEventListener('click', () => closeDialog(backdrop)));
  backdrop?.addEventListener('click', event => { if (event.target === backdrop) closeDialog(backdrop); });
}
for (const image of document.querySelectorAll('.product > img')) {
  const fallback = () => {
    const message = document.createElement('div');
    message.className = 'product-image-fallback';
    message.textContent = `${image.alt} · Image unavailable`;
    image.replaceWith(message);
  };
  if (image.complete && !image.naturalWidth) fallback();
  else image.addEventListener('error', fallback, { once: true });
}
