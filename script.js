const NS = 'http://www.w3.org/2000/svg';
const field = document.getElementById('flowerField');
const titleWrap = document.getElementById('titleWrap');
const replayBtn = document.getElementById('replayBtn');

function el(tag, attrs = {}) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function shade(hex, percent) {
  const num = parseInt(hex.slice(1), 16);
  let r = (num >> 16) + Math.round(255 * percent);
  let g = ((num >> 8) & 0xff) + Math.round(255 * percent);
  let b = (num & 0xff) + Math.round(255 * percent);
  r = Math.min(255, Math.max(0, r));
  g = Math.min(255, Math.max(0, g));
  b = Math.min(255, Math.max(0, b));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function petalShape(s, widthRatio, curve) {
  return `M0,0 C ${-s * widthRatio},${-s * curve} ${-s * widthRatio * 0.85},${-s * 0.9} 0,${-s} ` +
         `C ${s * widthRatio * 0.85},${-s * 0.9} ${s * widthRatio},${-s * curve} 0,0 Z`;
}

function gradId(color) {
  return 'grad-' + color.replace(/[^a-zA-Z0-9]/g, '');
}

function getGradientFill(defs, baseColor) {
  const id = gradId(baseColor);
  if (defs.querySelector(`#${id}`)) return `url(#${id})`;
  const grad = el('radialGradient', { id, cx: '35%', cy: '28%', r: '78%' });
  grad.appendChild(el('stop', { offset: '0%', 'stop-color': shade(baseColor, 0.4) }));
  grad.appendChild(el('stop', { offset: '55%', 'stop-color': baseColor }));
  grad.appendChild(el('stop', { offset: '100%', 'stop-color': shade(baseColor, -0.22) }));
  defs.appendChild(grad);
  return `url(#${id})`;
}

/* ---- Flower head builders (drawn around local origin 0,0) ---- */

function buildDaisy(defs, petalColor, centerColor) {
  const g = el('g');
  const count = 15;
  const s = 48;
  const d = petalShape(s, 0.16, 0.32);
  const petalFill = getGradientFill(defs, petalColor);
  const centerFill = getGradientFill(defs, centerColor);
  for (let i = 0; i < count; i++) {
    const angle = (360 / count) * i;
    const wrap = el('g', { transform: `rotate(${angle})` });
    wrap.appendChild(el('path', { d, fill: petalFill, opacity: 0.95 }));
    g.appendChild(wrap);
  }
  const disc = el('circle', { cx: 0, cy: 0, r: 13, fill: centerFill });
  g.appendChild(disc);
  for (let i = 0; i < 18; i++) {
    const a = (Math.PI * 2 / 18) * i;
    const r = 6 + (i % 3) * 2.2;
    g.appendChild(el('circle', {
      cx: Math.cos(a) * r, cy: Math.sin(a) * r, r: 0.9, fill: shade(centerColor, -0.35),
    }));
  }
  return g;
}

function buildMarigold(defs, baseColor) {
  const g = el('g');
  const rings = [
    { r: 38, count: 14, size: 17, sh: -0.18 },
    { r: 27, count: 12, size: 14, sh: -0.05 },
    { r: 17, count: 10, size: 10, sh: 0.1 },
    { r: 8, count: 8, size: 6, sh: 0.25 },
  ];
  rings.forEach((ring, ri) => {
    const fill = getGradientFill(defs, shade(baseColor, ring.sh));
    const d = petalShape(ring.size, 0.65, 0.55);
    for (let i = 0; i < ring.count; i++) {
      const angle = (360 / ring.count) * i + ri * 12;
      const wrap = el('g', { transform: `rotate(${angle}) translate(0 ${-ring.r + ring.size})` });
      wrap.appendChild(el('path', { d, fill, opacity: 0.97 }));
      g.appendChild(wrap);
    }
  });
  return g;
}

function buildSunflower(defs, petalColor) {
  const g = el('g');
  const discR = 16;
  g.appendChild(el('circle', { cx: 0, cy: 0, r: discR, fill: getGradientFill(defs, '#6b4423') }));
  const count = 16;
  const petalLen = 26;
  const petalFill = getGradientFill(defs, petalColor);
  for (let i = 0; i < count; i++) {
    const angle = (360 / count) * i;
    const s = petalLen;
    const d = `M0,${-discR * 0.85} L ${-s * 0.18},${-discR * 0.85 - s * 0.7} Q 0,${-discR * 0.85 - s} ${s * 0.18},${-discR * 0.85 - s * 0.7} Z`;
    const wrap = el('g', { transform: `rotate(${angle})` });
    wrap.appendChild(el('path', { d, fill: petalFill, opacity: 0.96 }));
    g.appendChild(wrap);
  }
  for (let ring = 0; ring < 2; ring++) {
    const r = discR * (0.3 + ring * 0.35);
    const seeds = 7 + ring * 7;
    for (let s = 0; s < seeds; s++) {
      const a = (Math.PI * 2 / seeds) * s + ring;
      g.appendChild(el('circle', {
        cx: Math.cos(a) * r, cy: Math.sin(a) * r, r: 1.3, fill: '#3d2716',
      }));
    }
  }
  return g;
}

function buildRose(defs, baseColor) {
  const g = el('g');
  const rings = [
    { count: 8, size: 30, sh: -0.16, offset: 0 },
    { count: 6, size: 21, sh: 0, offset: 22.5 },
    { count: 5, size: 13, sh: 0.16, offset: 45 },
  ];
  rings.forEach((ring) => {
    const fill = getGradientFill(defs, shade(baseColor, ring.sh));
    const s = ring.size;
    const d = `M0,0 C ${-s * 0.55},${-s * 0.3} ${-s * 0.4},${-s * 0.9} 0,${-s} C ${s * 0.4},${-s * 0.9} ${s * 0.55},${-s * 0.3} 0,0 Z`;
    for (let i = 0; i < ring.count; i++) {
      const angle = (360 / ring.count) * i + ring.offset;
      const wrap = el('g', { transform: `rotate(${angle})` });
      wrap.appendChild(el('path', { d, fill, opacity: 0.96 }));
      g.appendChild(wrap);
    }
  });
  const center = el('circle', { cx: 0, cy: 0, r: 4, fill: getGradientFill(defs, shade(baseColor, 0.3)) });
  g.appendChild(center);
  return g;
}

function buildDahlia(defs, baseColor) {
  const g = el('g');
  const rings = [
    { r: 40, count: 16, size: 14, sh: -0.22 },
    { r: 31, count: 14, size: 12, sh: -0.1 },
    { r: 22, count: 12, size: 10, sh: 0.02 },
    { r: 14, count: 10, size: 7, sh: 0.14 },
    { r: 6, count: 8, size: 4, sh: 0.26 },
  ];
  rings.forEach((ring, ri) => {
    const fill = getGradientFill(defs, shade(baseColor, ring.sh));
    const s = ring.size;
    const d = `M0,0 L ${-s * 0.22},${-s * 0.6} L 0,${-s} L ${s * 0.22},${-s * 0.6} Z`;
    for (let i = 0; i < ring.count; i++) {
      const angle = (360 / ring.count) * i + ri * 11;
      const wrap = el('g', { transform: `rotate(${angle}) translate(0 ${-ring.r + ring.size})` });
      wrap.appendChild(el('path', { d, fill, opacity: 0.97 }));
      g.appendChild(wrap);
    }
  });
  return g;
}

function buildRanunculus(defs, baseColor) {
  const g = el('g');
  const ringCount = 6;
  for (let ri = 0; ri < ringCount; ri++) {
    const r = 36 - ri * 6.2;
    const count = Math.max(5, 14 - ri * 1.5);
    const size = 11 - ri * 1.1;
    const fill = getGradientFill(defs, shade(baseColor, -0.2 + ri * 0.08));
    const d = `M0,0 C ${-size * 0.5},${-size * 0.25} ${-size * 0.5},${-size * 0.75} 0,${-size} C ${size * 0.5},${-size * 0.75} ${size * 0.5},${-size * 0.25} 0,0 Z`;
    for (let i = 0; i < count; i++) {
      const angle = (360 / count) * i + ri * 14;
      const wrap = el('g', { transform: `rotate(${angle}) translate(0 ${-r + size})` });
      wrap.appendChild(el('path', { d, fill, opacity: 0.97 }));
      g.appendChild(wrap);
    }
  }
  const eye = el('circle', { cx: 0, cy: 0, r: 4.5, fill: '#2e2218' });
  g.appendChild(eye);
  return g;
}

function buildLeafCluster(defs, color) {
  const g = el('g');
  const fill = getGradientFill(defs, color);
  const count = 2 + Math.floor(Math.random() * 2);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * 360;
    const s = 26 + Math.random() * 14;
    const d = `M0,0 C ${-s * 0.32},${-s * 0.2} ${-s * 0.3},${-s * 0.8} 0,${-s} C ${s * 0.3},${-s * 0.8} ${s * 0.32},${-s * 0.2} 0,0 Z`;
    const wrap = el('g', { transform: `rotate(${angle})` });
    wrap.appendChild(el('path', { d, fill, opacity: 0.92 }));
    g.appendChild(wrap);
  }
  return g;
}

const PALETTE = {
  daisyWhite: { petal: '#fdfaf0', center: '#ffcc33' },
  daisyCream: { petal: '#fff3d6', center: '#ff9a2e' },
  marigoldGold: '#ffb627',
  marigoldOrange: '#f08a1c',
  marigoldPale: '#ffd76b',
  sunflowerYellow: '#ffcc33',
  sunflowerGold: '#ffb627',
  roseRed: '#a8253f',
  roseCrimson: '#c0263c',
  rosePink: '#d9587a',
  dahliaBurgundy: '#7a1f2b',
  dahliaRed: '#9c2c3a',
  ranunculusRed: '#b3392f',
  ranunculusOrange: '#c2502f',
  leafGreen: '#7c9468',
  leafSage: '#94a87e',
};

function buildFlowerHead(defs) {
  const r = Math.random();
  // ~45% bunga merah (mawar, dahlia, ranunculus), ~45% kuning-putih, ~10% daun
  if (r < 0.18) {
    const c = [PALETTE.roseRed, PALETTE.roseCrimson, PALETTE.rosePink][Math.floor(Math.random() * 3)];
    return { node: buildRose(defs, c) };
  }
  if (r < 0.31) {
    const c = Math.random() < 0.5 ? PALETTE.dahliaBurgundy : PALETTE.dahliaRed;
    return { node: buildDahlia(defs, c) };
  }
  if (r < 0.45) {
    const c = Math.random() < 0.5 ? PALETTE.ranunculusRed : PALETTE.ranunculusOrange;
    return { node: buildRanunculus(defs, c) };
  }
  if (r < 0.62) {
    const p = Math.random() < 0.5 ? PALETTE.daisyWhite : PALETTE.daisyCream;
    return { node: buildDaisy(defs, p.petal, p.center) };
  }
  if (r < 0.79) {
    const colors = [PALETTE.marigoldGold, PALETTE.marigoldOrange, PALETTE.marigoldPale];
    const c = colors[Math.floor(Math.random() * colors.length)];
    return { node: buildMarigold(defs, c) };
  }
  if (r < 0.9) {
    const sc = Math.random() < 0.5 ? PALETTE.sunflowerYellow : PALETTE.sunflowerGold;
    return { node: buildSunflower(defs, sc) };
  }
  const lc = Math.random() < 0.5 ? PALETTE.leafGreen : PALETTE.leafSage;
  return { node: buildLeafCluster(defs, lc) };
}

/* ---- Ribbon bow tied at the stem gathering point ---- */

function buildRibbon(defs, x, y, color, size = 1.7) {
  const g = el('g', { class: 'ribbon-pop' });
  g.style.animationDelay = '1.7s';
  const fill = getGradientFill(defs, color);
  const s = size;

  const loop = (side) => `M0,0 C ${side * 26 * s},${-18 * s} ${side * 30 * s},${10 * s} ${side * 6 * s},${14 * s} C ${side * 14 * s},${4 * s} ${side * 6 * s},${-4 * s} 0,0 Z`;
  [-1, 1].forEach((side) => {
    const wrap = el('g', { transform: `translate(${x} ${y})` });
    wrap.appendChild(el('path', { d: loop(side), fill, opacity: 0.95 }));
    g.appendChild(wrap);
  });

  const tail = (side) => `M0,0 L ${side * 9 * s},${36 * s} L ${side * 2 * s},${40 * s} L 0,${10 * s} Z`;
  [-1, 1].forEach((side) => {
    const wrap = el('g', { transform: `translate(${x} ${y})` });
    wrap.appendChild(el('path', { d: tail(side), fill: shade(color, -0.1), opacity: 0.95 }));
    g.appendChild(wrap);
  });

  const knot = el('circle', { cx: x, cy: y, r: 9 * s, fill: shade(color, 0.12) });
  g.appendChild(knot);
  return g;
}

/* ---- Layout: a held bouquet, gathered and tied at the bottom ---- */

function plantBouquet() {
  field.innerHTML = '';
  const W = window.innerWidth;
  const H = window.innerHeight;
  field.setAttribute('viewBox', `0 0 ${W} ${H}`);

  const defs = el('defs');
  field.appendChild(defs);

  const stemsGroup = el('g');
  const headsGroup = el('g');
  field.appendChild(stemsGroup);
  field.appendChild(headsGroup);

  const domeCx = W / 2;
  const domeCy = H * 0.46;
  const domeR = Math.min(W, H) * 0.3;
  const tieX = W / 2;
  const tieY = Math.min(H * 0.86, domeCy + domeR + 55);

  const count = W < 480 ? 40 : W < 768 ? 65 : 120;
  const heads = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.sqrt(Math.random()) * domeR;
    const x = domeCx + Math.cos(angle) * radius;
    const y = domeCy + Math.sin(angle) * radius * 0.82 - radius * 0.12;
    heads.push({ x, y, dist: radius });
  }
  heads.sort((a, b) => a.dist - b.dist);

  heads.forEach((f, i) => {
    const stemDelay = (i / heads.length) * 0.5;
    const dx = f.x - tieX;
    const dy = f.y - tieY;
    const midX = tieX + dx * 0.5 + (Math.random() - 0.5) * 20;
    const midY = tieY + dy * 0.5;
    const len = Math.hypot(dx, dy) * 1.1;
    const stem = el('path', {
      class: 'stem-line',
      d: `M ${tieX} ${tieY} Q ${midX} ${midY} ${f.x} ${f.y}`,
      stroke: Math.random() < 0.5 ? '#4f7a45' : '#5e8a52',
      'stroke-width': 3.4,
      'stroke-dasharray': len,
      'stroke-dashoffset': len,
    });
    stem.style.animationDelay = `${stemDelay}s`;
    stemsGroup.appendChild(stem);

    const { node } = buildFlowerHead(defs);
    const scale = 0.6 + Math.random() * 0.5;
    const rotation = Math.random() * 360;
    const entranceDelay = 0.4 + (f.dist / domeR) * 1.4 + Math.random() * 0.3;

    const posGroup = el('g', { transform: `translate(${f.x} ${f.y})`, class: 'flower-shadow' });
    const enterGroup = el('g', { class: 'bloom-enter' });
    enterGroup.style.animationDelay = `${entranceDelay}s`;
    enterGroup.addEventListener('animationend', () => { enterGroup.style.willChange = 'auto'; }, { once: true });

    const idleGroup = el('g', { class: 'bloom-idle' });
    idleGroup.style.animationDuration = `${4 + Math.random() * 3}s`;
    idleGroup.style.animationDelay = `${entranceDelay + 0.9 + Math.random()}s`;

    const scaleGroup = el('g', { transform: `scale(${scale}) rotate(${rotation})` });

    scaleGroup.appendChild(node);
    idleGroup.appendChild(scaleGroup);
    enterGroup.appendChild(idleGroup);
    posGroup.appendChild(enterGroup);
    headsGroup.appendChild(posGroup);
  });

  field.appendChild(buildRibbon(defs, tieX, tieY, '#9c2c3a'));
}

function replay() {
  titleWrap.style.animation = 'none';
  void titleWrap.offsetWidth;
  titleWrap.style.animation = '';
  plantBouquet();
}

replayBtn.addEventListener('click', replay);

let lastResizeWidth = window.innerWidth;
let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    // Ignore height-only changes (mobile address bar show/hide) to avoid
    // re-triggering the whole bloom animation on scroll.
    if (window.innerWidth === lastResizeWidth) return;
    lastResizeWidth = window.innerWidth;
    plantBouquet();
  }, 200);
});

/* ---- Music autoplay ---- */
const bgAudio = document.getElementById('bgAudio');

function startAutoplay() {
  // Start playback muted (most browsers allow muted autoplay).
  bgAudio.muted = true;
  bgAudio.play().catch(() => {});

  // On first user gesture, try to unmute and play audible audio.
  const tryUnmute = () => {
    bgAudio.muted = false;
    bgAudio.play().catch(() => {
      // If still blocked, keep muted; user can use the toggle button.
      bgAudio.muted = true;
    });
    if (typeof updateMusicIcon === 'function') updateMusicIcon();
  };

  document.addEventListener('click', tryUnmute, { once: true });
  document.addEventListener('keydown', tryUnmute, { once: true });
}
startAutoplay();

/* ---- Music toggle button ---- */
const musicToggle = document.getElementById('musicToggle');
if (musicToggle) {
  musicToggle.addEventListener('click', () => {
    if (bgAudio.muted) {
      bgAudio.muted = false;
      bgAudio.play().catch(() => {});
    } else {
      bgAudio.muted = true;
    }
    updateMusicIcon();
  });

  function updateMusicIcon() {
    musicToggle.textContent = bgAudio.muted ? '🔈' : '🔊';
    musicToggle.setAttribute('aria-label', bgAudio.muted ? 'Unmute music' : 'Mute music');
    const homeMuteBtn = document.getElementById('homeMute');
    if (homeMuteBtn) homeMuteBtn.textContent = bgAudio.muted ? '🔈' : '🔊';
  }

  bgAudio.addEventListener('play', updateMusicIcon);
  bgAudio.addEventListener('pause', updateMusicIcon);
  updateMusicIcon();
}

/* ---- Password-gated letter ---- */
/* TODO: ganti password dan isi surat di bawah ini dengan yang asli */
const LETTER_PASSWORD = '060626';
const LETTER_TEXT = `Halo sayang,

Aku memang tidak pandai mengungkapkan perasaan dengan kata-kata yang indah. Terkadang, ada banyak hal yang ingin kusampaikan, tetapi semuanya hanya tersimpan dalam diam. Namun, satu hal yang ingin kamu tahu adalah bahwa kehadiranmu sangat berarti bagiku. Kamu hadir di saat-saat biasa maupun sulit, dan tanpa sadar membuat hariku terasa lebih ringan. Mungkin aku tidak selalu menunjukkannya, tetapi aku sangat bersyukur memilikimu dalam hidupku.

Semoga kamu selalu sehangat bunga-bunga yang baru saja mekar di depanmu.`;

/* ---- Foto kenangan di dalam surat ---- */
/* TODO: ganti caption di bawah dengan kata-kata/deskripsi yang kamu mau.
   Untuk ganti/tambah foto: taruh file di folder assets/img/, lalu isi `src`
   dengan path tersebut. Kosongkan/hapus `src` (atau set null) untuk memakai
   foto demo placeholder. */
const MEMORY_PHOTOS = [
  { src: 'assets/img/memory-1.jpeg', caption: 'cantiknya' },
  { src: 'assets/img/memory-2.jpeg', caption: 'lucuya' },
  { src: 'assets/img/memory-3.jpeg', caption: 'imutnya' },
  { src: 'assets/img/memory-4.jpeg', caption: 'matanya' },
  { src: 'assets/img/memory-5.jpeg', caption: 'rambutnya' },
  { src: 'assets/img/memory-6.jpeg', caption: 'alisnya' },
];

function placeholderPhoto(seed, label) {
  const palettes = [
    ['#ffd76b', '#f08a1c'],
    ['#d9587a', '#7a1f2b'],
    ['#94a87e', '#4f7a45'],
    ['#fff3d6', '#ffb627'],
  ];
  const [from, to] = palettes[seed % palettes.length];
  const svg = `<svg xmlns="${NS}" width="300" height="300">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${from}"/>
        <stop offset="100%" stop-color="${to}"/>
      </linearGradient>
    </defs>
    <rect width="300" height="300" fill="url(#g)"/>
    <text x="50%" y="50%" font-family="Poppins, sans-serif" font-size="20" fill="#ffffff"
      text-anchor="middle" dominant-baseline="middle" opacity="0.9">${label}</text>
  </svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

let memoryIndex = 0;

function renderMemoryGallery() {
  const track = document.getElementById('memoryTrack');
  const indicators = document.getElementById('memoryIndicators');
  if (!track || !indicators) return;
  track.innerHTML = '';
  indicators.innerHTML = '';
  MEMORY_PHOTOS.forEach((photo, i) => {
    const slide = document.createElement('figure');
    slide.className = 'memory-slide';
    const img = document.createElement('img');
    img.src = photo.src || placeholderPhoto(i, `Foto ${i + 1}`);
    img.alt = photo.caption || `Foto kenangan ${i + 1}`;
    slide.appendChild(img);
    if (photo.caption) {
      const figcaption = document.createElement('figcaption');
      figcaption.textContent = photo.caption;
      slide.appendChild(figcaption);
    }
    track.appendChild(slide);

    const dot = document.createElement('button');
    dot.setAttribute('aria-label', `Foto ${i + 1}`);
    dot.addEventListener('click', () => showMemorySlide(i));
    indicators.appendChild(dot);
  });
}

const MEMORY_BURST_GLYPHS = ['🌸', '🌷', '🌼'];

function playMemoryTransition() {
  const sweep = document.getElementById('memorySweep');
  const burst = document.getElementById('memoryBurst');
  if (sweep) {
    sweep.classList.remove('play');
    void sweep.offsetWidth;
    sweep.classList.add('play');
  }
  if (burst) {
    burst.innerHTML = '';
    for (let i = 0; i < 7; i++) {
      const petal = document.createElement('span');
      petal.className = 'burst-petal';
      petal.textContent = MEMORY_BURST_GLYPHS[Math.floor(Math.random() * MEMORY_BURST_GLYPHS.length)];
      const angle = (i / 7) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 50 + Math.random() * 40;
      petal.style.setProperty('--bx', `${Math.cos(angle) * dist}px`);
      petal.style.setProperty('--by', `${Math.sin(angle) * dist}px`);
      petal.style.animationDelay = `${Math.random() * 0.1}s`;
      burst.appendChild(petal);
    }
    window.setTimeout(() => { burst.innerHTML = ''; }, 900);
  }
}

function showMemorySlide(idx, animate = true) {
  const track = document.getElementById('memoryTrack');
  const indicators = document.getElementById('memoryIndicators');
  const count = MEMORY_PHOTOS.length || 1;
  memoryIndex = (idx + count) % count;
  if (track) track.style.transform = `translateX(${-memoryIndex * 100}%)`;
  if (indicators) {
    Array.from(indicators.children).forEach((b, i) => b.classList.toggle('active', i === memoryIndex));
  }
  if (animate) playMemoryTransition();
}

function nextMemorySlide() { showMemorySlide(memoryIndex + 1); }
function prevMemorySlide() { showMemorySlide(memoryIndex - 1); }

const letterBtn = document.getElementById('letterBtn');
const modalOverlay = document.getElementById('modalOverlay');
const passwordCard = document.getElementById('passwordCard');
const letterCard = document.getElementById('letterCard');
const passwordInput = document.getElementById('passwordInput');
const submitPassword = document.getElementById('submitPassword');
const errorText = document.getElementById('errorText');
const modalClose = document.getElementById('modalClose');
const letterClose = document.getElementById('letterClose');
const letterContinue = document.getElementById('letterContinue');
const letterFinish = document.getElementById('letterFinish');
const letterBody = document.getElementById('letterBody');
const letterText = document.getElementById('letterText');
const memorySection = document.getElementById('memorySection');
const memoryPrev = document.getElementById('memoryPrev');
const memoryNext = document.getElementById('memoryNext');
const bloomScreen = document.getElementById('bloomScreen');
const bloomPhotoImg = document.getElementById('bloomPhotoImg');
const bloomFieldLayer = document.getElementById('bloomFieldLayer');
let memoryTouchStartX = 0;

function buildBloomField() {
  if (!bloomFieldLayer || bloomFieldLayer.dataset.built) return;
  bloomFieldLayer.dataset.built = '1';

  const W = window.innerWidth;
  const H = window.innerHeight;
  bloomFieldLayer.setAttribute('viewBox', `0 0 ${W} ${H}`);

  const defs = el('defs');
  bloomFieldLayer.appendChild(defs);
  const stemsGroup = el('g');
  const headsGroup = el('g');
  bloomFieldLayer.appendChild(stemsGroup);
  bloomFieldLayer.appendChild(headsGroup);

  const count = W < 480 ? 26 : W < 768 ? 48 : 90;
  const cols = Math.ceil(Math.sqrt(count * (W / H)));
  const rows = Math.ceil(count / cols);
  const cellW = W / cols;
  const cellH = H / rows;
  const spots = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = (col + 0.5) * cellW + (Math.random() - 0.5) * cellW * 0.7;
      const y = (row + 0.5) * cellH + (Math.random() - 0.5) * cellH * 0.7;
      spots.push({ x, y });
    }
  }
  spots.sort(() => Math.random() - 0.5);
  spots.length = Math.min(spots.length, count);

  spots.forEach((spot, i) => {
    const stemLen = 30 + Math.random() * 50;
    const stemDelay = 0.1 + Math.random() * 0.7;
    const stem = el('path', {
      class: 'stem-line',
      d: `M ${spot.x} ${spot.y + stemLen} L ${spot.x} ${spot.y}`,
      stroke: Math.random() < 0.5 ? '#4f7a45' : '#5e8a52',
      'stroke-width': 2.6,
      'stroke-dasharray': stemLen,
      'stroke-dashoffset': stemLen,
    });
    stem.style.animationDelay = `${stemDelay}s`;
    stemsGroup.appendChild(stem);

    const { node } = buildFlowerHead(defs);
    const scale = 0.22 + Math.random() * 0.32;
    const rotation = Math.random() * 360;
    const entranceDelay = stemDelay + 0.3 + Math.random() * 1.1;

    const posGroup = el('g', { transform: `translate(${spot.x} ${spot.y})`, class: 'flower-shadow' });
    const enterGroup = el('g', { class: 'bloom-enter' });
    enterGroup.style.animationDelay = `${entranceDelay}s`;

    const idleGroup = el('g', { class: 'bloom-idle' });
    idleGroup.style.animationDuration = `${4 + Math.random() * 3}s`;
    idleGroup.style.animationDelay = `${entranceDelay + 0.6}s`;

    const scaleGroup = el('g', { transform: `scale(${scale}) rotate(${rotation})` });
    scaleGroup.appendChild(node);
    idleGroup.appendChild(scaleGroup);
    enterGroup.appendChild(idleGroup);
    posGroup.appendChild(enterGroup);
    headsGroup.appendChild(posGroup);
  });
}

function showFullScreenBloom() {
  if (!bloomScreen) return;
  buildBloomField();
  const photo = MEMORY_PHOTOS[0] || {};
  bloomPhotoImg.src = photo.src || placeholderPhoto(0, photo.caption || 'Foto');
  bloomPhotoImg.alt = photo.caption || '';
  bloomScreen.classList.remove('active');
  void bloomScreen.offsetWidth;
  bloomScreen.classList.add('active');
  window.setTimeout(() => {
    bloomScreen.classList.remove('active');
  }, 7600);
}

letterBody.textContent = LETTER_TEXT;
renderMemoryGallery();

function openModal() {
  modalOverlay.classList.add('open');
  letterCard.classList.remove('active');
  passwordCard.classList.add('active');
  errorText.classList.remove('show');
  passwordInput.value = '';
  passwordInput.focus();
  letterText.classList.remove('hide');
  memorySection.classList.remove('show');
  letterCard.querySelector('.letter-scroll').scrollTop = 0;
}

function closeModal() {
  modalOverlay.classList.remove('open');
}

function buildFarewellStars() {
  const stars = document.getElementById('farewellStars');
  if (!stars || stars.dataset.built) return;
  stars.dataset.built = '1';
  const count = window.innerWidth < 480 ? 20 : 32;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('span');
    dot.className = 'star-dot';
    const size = 1.5 + Math.random() * 2;
    dot.style.left = `${Math.random() * 100}%`;
    dot.style.top = `${Math.random() * 100}%`;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.boxShadow = `0 0 ${size * 2}px ${size * 0.5}px rgba(255,255,255,0.7)`;
    dot.style.animationDuration = `${1.4 + Math.random() * 1.6}s`;
    dot.style.animationDelay = `${Math.random() * 1.5}s`;
    stars.appendChild(dot);
  }
}

function buildFarewellDust() {
  const dust = document.getElementById('farewellDust');
  if (!dust || dust.dataset.built) return;
  dust.dataset.built = '1';
  const count = window.innerWidth < 480 ? 9 : 14;
  for (let i = 0; i < count; i++) {
    const mote = document.createElement('span');
    mote.className = 'dust-mote';
    const size = 2 + Math.random() * 2.5;
    mote.style.left = `${Math.random() * 100}%`;
    mote.style.top = `${Math.random() * 100}%`;
    mote.style.width = `${size}px`;
    mote.style.height = `${size}px`;
    mote.style.setProperty('--dx', `${(Math.random() - 0.5) * 70}px`);
    mote.style.setProperty('--dy', `${-40 - Math.random() * 60}px`);
    mote.style.animationDuration = `${4 + Math.random() * 3}s`;
    mote.style.animationDelay = `${Math.random() * 3}s`;
    dust.appendChild(mote);
  }
}

/* ---- Final home screen: title, glowing heart, clickable memory icons ---- */
/* TODO: ganti nama dan link Spotify/YouTube di bawah dengan yang asli */
const HOME_RECIPIENT_NAME = 'Naraa';
const HOME_TAGLINE = 'Dunia kecil kita';
const HOME_SPOTIFY_URL = '';
const HOME_YOUTUBE_URL = '';
const HOME_TIPS = [
  'Nara sayang, pencet tiap kenangan yang mengelilingi hati itu yaa',
  'Setiap kotak kecil di sini nyimpen sepotong cerita kita',
  'Pencet bouquet kalau mau lihat lagi rangkaian bunganya 💐',
];

const HOME_ICONS = [
  { id: 'hi-1', type: 'photo', index: 0, label: 'Foto 1' },
  { id: 'hi-2', type: 'photo', index: 1, label: 'Foto 2' },
  { id: 'hi-3', type: 'photo', index: 2, label: 'Foto 3' },
  { id: 'hi-4', type: 'spotify', label: 'Spotify' },
  { id: 'hi-5', type: 'youtube', label: 'YouTube' },
  { id: 'hi-6', type: 'bouquet', label: 'Bouquet' },
];

let homeTipIndex = 0;
let homeTipTimer = null;
let homeCaptionOverrideTimer = null;

function showHomeCaption(text, opts = {}) {
  const textEl = document.getElementById('homeCaptionText');
  if (!textEl) return;
  textEl.textContent = text;
  if (opts.dotIndex !== undefined) updateHomeCaptionDots(opts.dotIndex);
  if (homeCaptionOverrideTimer) clearTimeout(homeCaptionOverrideTimer);
  if (opts.temporary) {
    homeCaptionOverrideTimer = setTimeout(() => showHomeTip(homeTipIndex), 3800);
  }
}

function updateHomeCaptionDots(activeIndex) {
  const dots = document.getElementById('homeCaptionDots');
  if (!dots) return;
  Array.from(dots.children).forEach((d, i) => d.classList.toggle('active', i === activeIndex));
}

function showHomeTip(idx) {
  homeTipIndex = (idx + HOME_TIPS.length) % HOME_TIPS.length;
  showHomeCaption(HOME_TIPS[homeTipIndex], { dotIndex: homeTipIndex });
}

function startHomeTipRotation() {
  const dots = document.getElementById('homeCaptionDots');
  if (dots) {
    dots.innerHTML = '';
    HOME_TIPS.forEach(() => dots.appendChild(document.createElement('span')));
  }
  showHomeTip(0);
  if (homeTipTimer) clearInterval(homeTipTimer);
  homeTipTimer = setInterval(() => {
    if (!homeCaptionOverrideTimer) showHomeTip(homeTipIndex + 1);
  }, 4800);
}

function pulseHomeIcon(button) {
  button.classList.remove('pulse');
  void button.offsetWidth;
  button.classList.add('pulse');
}

function handleHomeIconClick(icon, button) {
  pulseHomeIcon(button);
  const heartEl = document.getElementById('crystalHeartVideo');
  if (heartEl) {
    heartEl.classList.remove('pulse');
    void heartEl.offsetWidth;
    heartEl.classList.add('pulse');
    setTimeout(() => heartEl.classList.remove('pulse'), 520);
  }

  if (icon.type === 'photo') {
    const photo = MEMORY_PHOTOS[icon.index];
    showHomeCaption(photo?.caption || `Foto ${icon.index + 1}`, { temporary: true });
  } else if (icon.type === 'spotify') {
    if (HOME_SPOTIFY_URL) {
      window.open(HOME_SPOTIFY_URL, '_blank', 'noopener');
    } else {
      showHomeCaption('Tautan Spotify belum diisi, isi nanti yaa', { temporary: true });
    }
  } else if (icon.type === 'youtube') {
    if (HOME_YOUTUBE_URL) {
      window.open(HOME_YOUTUBE_URL, '_blank', 'noopener');
    } else {
      showHomeCaption('Tautan YouTube belum diisi, isi nanti yaa', { temporary: true });
    }
  } else if (icon.type === 'bouquet') {
    showHomeCaption('Yuk lihat lagi rangkaian bunganya 💐', { temporary: true });
    setTimeout(() => {
      const farewellScreen = document.getElementById('farewellScreen');
      farewellScreen?.classList.remove('active');
      closeModal();
    }, 900);
  }
}

function buildHomeIcons() {
  const wrap = document.getElementById('homeIcons');
  if (!wrap || wrap.dataset.built) return;
  wrap.dataset.built = '1';
  HOME_ICONS.forEach((icon) => {
    const button = document.createElement('button');
    button.className = `home-icon ${icon.id}`;
    button.type = 'button';
    button.setAttribute('aria-label', icon.label);

    const tile = document.createElement('span');
    tile.className = 'home-icon-tile';
    if (icon.type === 'photo') {
      const photo = MEMORY_PHOTOS[icon.index] || {};
      tile.style.backgroundImage = `url('${photo.src || placeholderPhoto(icon.index, icon.label)}')`;
    } else {
      button.classList.add('hi-dark');
      tile.textContent = icon.type === 'spotify' ? '🎵' : icon.type === 'youtube' ? '▶' : '💐';
    }
    button.appendChild(tile);

    const label = document.createElement('span');
    label.className = 'home-icon-label';
    label.textContent = icon.label;
    button.appendChild(label);

    button.addEventListener('click', () => handleHomeIconClick(icon, button));
    wrap.appendChild(button);
  });
}

function playFarewell() {
  const farewellScreen = document.getElementById('farewellScreen');
  if (!farewellScreen) { closeModal(); return; }

  const kicker = document.getElementById('homeKicker');
  const heading = document.getElementById('homeHeading');
  if (kicker) kicker.textContent = `Khusus untuk ${HOME_RECIPIENT_NAME}`;
  if (heading) heading.textContent = HOME_TAGLINE;

  buildFarewellStars();
  buildFarewellDust();
  buildHomeIcons();
  startHomeTipRotation();

  farewellScreen.classList.remove('active');
  void farewellScreen.offsetWidth;
  farewellScreen.classList.add('active');

  const heartEl = document.getElementById('crystalHeartVideo');
  if (heartEl) {
    heartEl.currentTime = 0;
    heartEl.play().catch(() => {});
  }

  closeModal();
}

const homeMute = document.getElementById('homeMute');
if (homeMute) {
  homeMute.addEventListener('click', () => {
    if (bgAudio.muted) {
      bgAudio.muted = false;
      bgAudio.play().catch(() => {});
    } else {
      bgAudio.muted = true;
    }
    updateMusicIcon();
  });
}

function tryUnlock() {
  const value = passwordInput.value.trim().toLowerCase();
  if (value === LETTER_PASSWORD.toLowerCase()) {
    passwordCard.classList.remove('active');
    letterCard.classList.add('active');
  } else {
    errorText.classList.add('show');
    passwordCard.classList.remove('shake');
    void passwordCard.offsetWidth;
    passwordCard.classList.add('shake');
  }
}

letterBtn.addEventListener('click', openModal);
modalClose.addEventListener('click', closeModal);
letterClose.addEventListener('click', closeModal);
letterContinue.addEventListener('click', () => {
  letterText.classList.add('hide');
  showFullScreenBloom();
  memorySection.classList.remove('blooming');
  setTimeout(() => {
    memorySection.classList.add('show');
    showMemorySlide(0, false);
    letterCard.querySelector('.letter-scroll').scrollTop = 0;
    void memorySection.offsetWidth;
    memorySection.classList.add('blooming');
  }, 7300);
});
letterFinish.addEventListener('click', playFarewell);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});
submitPassword.addEventListener('click', tryUnlock);
passwordInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') tryUnlock();
});

memoryPrev && memoryPrev.addEventListener('click', prevMemorySlide);
memoryNext && memoryNext.addEventListener('click', nextMemorySlide);

const memoryTrackEl = document.getElementById('memoryTrack');
memoryTrackEl.addEventListener('touchstart', (e) => { memoryTouchStartX = e.touches[0].clientX; });
memoryTrackEl.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - memoryTouchStartX;
  if (dx > 40) prevMemorySlide(); else if (dx < -40) nextMemorySlide();
});

plantBouquet();
