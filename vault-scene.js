// Original vault artwork. Coordinates are shared by the door, frame, and archive.
(() => {
  const scene = document.getElementById('vaultCamera');
  if (!scene) return;
  const repeat = (count, render) => Array.from({ length: count }, (_, i) => render(i)).join('');
  const ring = (radius, fill, stroke = 'none', width = 1) =>
    `<circle cx="440" cy="370" r="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const screw = (x, y, r) => `<g transform="translate(${x} ${y})">
    <circle r="${r + 1}" fill="#263a64"/>
    <circle r="${r}" cy="-.7" fill="url(#chrome)"/>
    <path d="M${-r * .46} 0h${r * .92}" stroke="#344870" stroke-width="${r * .3}" stroke-linecap="round"/>
  </g>`;
  const around = (count, r, render) => repeat(count, i => {
    const angle = i * Math.PI * 2 / count;
    return render(440 + Math.sin(angle) * r, 370 - Math.cos(angle) * r, i);
  });
  const shelf = `<path d="M161 180 371 292V447L161 566Z" fill="#233972" stroke="#182a56" stroke-width="6"/>
    ${repeat(7, i => {
      const x = 181 + i * 27;
      return `<path d="M${x} ${188 + i * 15}v${363 - i * 30}" stroke="#4a64a2" stroke-width="${8 - i * .8}"/>`;
    })}
    ${repeat(4, i => `<path d="M165 ${255 + i * 77} 370 ${318 + i * 32}" stroke="#8195c5" stroke-width="4"/>`)}
    ${repeat(24, i => {
      const x = 185 + (i % 8) * 20;
      const row = Math.floor(i / 8);
      const y = 253 + row * 77 + (i % 8) * (7 - row * 3);
      return `<path d="M${x} ${y - 19 + i % 5}l13 4v15l-13-4Z" fill="${['var(--paper)', '#8199d4', 'var(--orange)', '#adbce5'][i % 4]}"/>
        <path d="M${x + 3} ${y - 10}l5 1.5" stroke="#304575" opacity=".75"/>`;
    })}`;
  scene.innerHTML = `
    <defs>
      <radialGradient id="wall" cx=".49" cy=".39" r=".66">
        <stop stop-color="#5574c2"/><stop offset=".65" stop-color="#3b59aa"/><stop offset="1" style="stop-color:var(--blue)"/>
      </radialGradient>
      <linearGradient id="panel" x2=".82" y2="1">
        <stop stop-color="#425eaa"/><stop offset=".35" stop-color="#526db5"/>
        <stop offset=".7" stop-color="#334e99"/><stop offset="1" stop-color="#243b7b"/>
      </linearGradient>
      <linearGradient id="chrome" x1=".19" y1="0" x2=".78" y2="1">
        <stop stop-color="#899dc5"/><stop offset=".15" stop-color="#f0f4ff"/><stop offset=".38" stop-color="#b0c0dd"/>
        <stop offset=".64" stop-color="#899ec4"/><stop offset=".82" stop-color="#cedaf0"/><stop offset="1" stop-color="#6e85b2"/>
      </linearGradient>
      <linearGradient id="edge" x1=".24" x2=".89" y2="1">
        <stop stop-color="#f7f9ff"/><stop offset=".32" stop-color="#bccbe7"/><stop offset=".59" stop-color="#687da9"/>
        <stop offset=".83" stop-color="#a7badf"/><stop offset="1" stop-color="#4d6598"/>
      </linearGradient>
      <radialGradient id="steel" cx=".32" cy=".23" r=".84">
        <stop stop-color="#f1f5ff"/><stop offset=".38" stop-color="#d6e1f5"/>
        <stop offset=".75" stop-color="#aebfe0"/><stop offset="1" stop-color="#859ac2"/>
      </radialGradient>
      <linearGradient id="rod" x2="0" y2="1">
        <stop stop-color="#50658d"/><stop offset=".27" stop-color="#bac9e5"/><stop offset=".46" stop-color="#f1f5ff"/>
        <stop offset=".7" stop-color="#8298c0"/><stop offset="1" stop-color="#354d7b"/>
      </linearGradient>
      <radialGradient id="ambient" cx=".5" cy=".44" r=".57">
        <stop stop-color="#a6b9ea"/><stop offset=".42" stop-color="#5976ba"/><stop offset="1" stop-color="#243c79"/>
      </radialGradient>
      <linearGradient id="floor" x2="0" y2="1">
        <stop stop-color="#94a8d5"/><stop offset=".65" stop-color="#5f78b1"/><stop offset="1" stop-color="#304780"/>
      </linearGradient>
      <filter id="lamp"><feGaussianBlur stdDeviation="11"/></filter>
      <clipPath id="portal">${ring(213, 'white')}</clipPath>
    </defs>
    <path d="M0 0H880V740H0z" fill="url(#wall)"/>
    <rect x="84" y="53" width="712" height="634" rx="34" fill="url(#panel)" stroke="#9eb3ed" stroke-opacity=".27"/>
    <path d="M799 0V740M84 0V740M0 83H880M0 657H880" stroke="#b5c5ef" opacity=".15"/>
    ${ring(272, '#253d7e')}
    ${ring(266, 'url(#panel)', '#7290d3')}
    ${ring(256, 'url(#edge)', '#294783', 2)}
    ${ring(246, 'url(#chrome)', '#e1eaff')}
    ${ring(224, '#233a6b', '#526ca6', 3)}
    ${ring(215, '#192d59', '#7993c7', 2)}
    ${around(12, 239, (x, y) => screw(x, y, 3.5))}
    <g clip-path="url(#portal)">
      <path d="M200 125h480v490H200z" fill="url(#ambient)"/>
      <path d="M200 591l178-150h124l178 150v52H200z" fill="url(#floor)"/>
      <path d="M200 149l178 152h124l178-152v-36H200z" fill="#293f7a"/>
      <path d="M378 301h124v142H378z" fill="#526da9" stroke="#9db1dc" stroke-width="2"/>
      <path d="M403 335h74v108h-74z" fill="#273e76" stroke="#7690c9" stroke-width="3"/>
      <path d="M435 348h10v6h-10z" fill="var(--accent)"/>
      ${shelf}<g transform="translate(880 0) scale(-1 1)">${shelf}</g>
      <path d="M205 551 381 442M675 551 499 442M312 650 422 442M568 650 458 442" stroke="#c3d4fa" stroke-width="2" opacity=".34"/>
      ${repeat(5, i => `<path d="M244 ${463 + i * i * 7}H636" stroke="#c3d4fa" opacity=".18"/>`)}
      <path d="M330 247h220M389 289h102" stroke="#b4caff" stroke-width="18" opacity=".8" filter="url(#lamp)"/>
      <path d="M330 248h220M389 289h102" stroke="var(--paper)" stroke-width="3" stroke-linecap="round"/>
      ${ring(211, 'none', '#233a6b', 12)}
    </g>
    <g class="pt-door">
      ${ring(228, '#22375f')}
      ${ring(222, 'url(#edge)', '#3e5b93', 3)}
      ${ring(217, 'url(#chrome)', '#dce7fc')}
      ${ring(203, 'url(#steel)', '#6581b6', 2)}
      ${ring(192, 'none', '#f4f7ff', 1)}
      ${ring(187, 'none', '#7793c8', 1)}
      ${around(8, 211, (x, y) => screw(x, y, 2.8))}
      ${[-71, 0, 71].map(y => `<g transform="translate(0 ${y})">
        <rect x="566" y="355" width="75" height="30" rx="8" fill="#496490" stroke="#91a6cd"/>
        <rect class="pt-pin" x="597" y="361" width="72" height="18" rx="5" fill="url(#rod)" stroke="#3a5482"/>
        <rect x="593" y="355" width="14" height="30" rx="4" fill="url(#chrome)" stroke="#536d9f"/>
      </g>`).join('')}
      <rect x="226" y="265" width="37" height="210" rx="9" fill="#506d9e" stroke="#9cafcf"/>
      ${[276, 441].map(y => `<g>
        <rect x="210" y="${y}" width="72" height="23" rx="6" fill="url(#rod)" stroke="#3d5684" stroke-width="2"/>
        <path d="M233 ${y + 2}v18m9-18v18" stroke="#466293" opacity=".8"/>
      </g>`).join('')}
      <rect x="376" y="222" width="128" height="31" rx="5" fill="var(--blue)"/>
      <circle class="pt-indicator" cx="392" cy="237.5" r="3.5" fill="var(--accent)"/>
      <text x="448" y="242" text-anchor="middle" fill="var(--paper)" font-family="DM Sans, Arial, sans-serif" font-weight="700" font-size="12" letter-spacing="1.3">ARCHIVE 01</text>
      <path d="M386 516h108" stroke="#8099c8"/>
      <text x="440" y="536" text-anchor="middle" fill="#253e78" font-family="Noto Sans Devanagari, sans-serif" font-weight="700" font-size="16">तराना</text>
      ${ring(110, '#4a679c', '#dce7fc', 2)}
      ${ring(103, 'url(#chrome)', '#5673a8', 2)}
      ${ring(88, 'url(#panel)', '#9caed1')}
      ${around(6, 96, (x, y) => screw(x, y, 2.5))}
      <g class="pt-wheel">
        ${ring(76, 'none', '#203764', 15)}
        ${ring(76, 'none', 'url(#edge)', 9)}
        ${repeat(6, i => `<g transform="rotate(${i * 60 + 15} 440 370)">
          <path d="M438 366V289" stroke="#263f70" stroke-width="19" stroke-linecap="round"/>
          <rect x="432" y="282" width="16" height="82" rx="7" fill="url(#edge)" stroke="#486396" stroke-width="2"/>
          <rect x="430" y="274" width="20" height="34" rx="8" fill="url(#chrome)" stroke="#3d5786" stroke-width="2"/>
          <path d="M434 282v18" stroke="#f5f8ff" opacity=".72" stroke-linecap="round"/>
        </g>`)}
        ${ring(42, '#254276', '#7691c4', 2)}
        ${ring(36, 'url(#chrome)', '#e2ecff', 1.4)}
        ${ring(24, 'var(--blue)', '#a8bce7', 2.5)}
        <path d="M437 358h6l2 17h-10z" fill="#162b55" stroke="#9eb2db"/>
      </g>
    </g>
    <g>
      ${[274, 439].map(y => `<rect x="195" y="${y}" width="28" height="27" rx="5" fill="url(#rod)" stroke="#496599" stroke-width="2"/>`).join('')}
      <rect x="204" y="269" width="13" height="204" rx="6" fill="url(#chrome)" stroke="#425e91" stroke-width="2"/>
      <path d="M209 277v185" stroke="#d2def5" stroke-width="1.3"/>
    </g>`;

  // Lift the drawn door into its own layers so it can swing on its hinge in 3D.
  const NS = 'http://www.w3.org/2000/svg';
  const layer = (...parts) => {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 880 740'); s.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    s.append(...parts); return s;
  };
  const door = scene.querySelector('.pt-door'), hinge = scene.lastElementChild;
  const cam = document.createElement('div'), swing = document.createElement('div');
  cam.className = 'door-cam'; swing.className = 'door-swing';
  for (let i = 14; i > 0; i--) { // thickness of the steel slab
    const disc = document.createElementNS(NS, 'circle');
    for (const [k, v] of Object.entries({ cx: 440, cy: 370, r: 227, fill: i % 4 ? '#40598a' : '#8ea2c9' })) disc.setAttribute(k, v);
    const s = layer(disc); s.style.transform = `translateZ(${-i * 2.5}px)`; swing.append(s);
  }
  const front = layer(door); front.classList.add('door-front'); swing.append(front);
  const hinges = layer(hinge); hinges.style.transform = 'translateZ(2px)';
  cam.append(swing, hinges); scene.after(cam);
  const place = () => {
    const w = scene.parentElement.clientWidth, h = scene.parentElement.clientHeight, k = Math.max(w / 880, h / 740);
    swing.style.transformOrigin = `${(w - 880 * k) / 2 + 212 * k}px 50%`;
  };
  addEventListener('resize', place); place();
})();
