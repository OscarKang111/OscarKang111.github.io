/* Shared behaviour for every page: theme, language, scroll reveal, tilt, magnetic buttons,
   count-up numbers, clickable tiles, course cards and confetti. Load at the end of <body>. */
{
const root = document.documentElement, body = document.body;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const store = (k, v) => { try { v === undefined ? v = localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) {} return v; };
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* theme: light / dark, remembered across pages */
const themeBtn = $('#theme-btn');
function setTheme(t) {
  root.dataset.theme = t; store('jk-theme', t);
  if (themeBtn) { themeBtn.setAttribute('aria-pressed', t === 'dark'); themeBtn.querySelector('span').textContent = t === 'dark' ? '🌙' : '☀️'; }
}
setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
if (themeBtn) themeBtn.onclick = () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  document.startViewTransition && !calm ? document.startViewTransition(() => setTheme(next)) : setTheme(next);
};

/* language: EN / 中文, remembered across pages; pages listen for "langchange" */
let lang = 'en';
function setLang(l, animate) {
  lang = l;
  body.classList.toggle('zh', l === 'zh');
  root.lang = l === 'zh' ? 'zh-CN' : 'en';
  $$('#btn-en,#btn-zh').forEach(b => b.setAttribute('aria-pressed', b.id === 'btn-' + l));
  store('jk-lang', l);
  if (animate && !calm) { body.classList.remove('lang-anim'); void body.offsetWidth; body.classList.add('lang-anim'); setTimeout(() => body.classList.remove('lang-anim'), 700); }
  dispatchEvent(new CustomEvent('langchange', { detail: l }));
}
$$('#btn-en,#btn-zh').forEach(b => b.onclick = () => setLang(b.id === 'btn-zh' ? 'zh' : 'en', true));
setLang(store('jk-lang') === 'zh' ? 'zh' : 'en');
window.site = { get lang() { return lang; } };

/* scroll reveal: tiles rise in, staggered within each batch */
const revealables = $$('.bento > .tile, .bento > .section-head, [data-reveal]').filter(el => !el.hasAttribute('data-noreveal'));
if (!calm && 'IntersectionObserver' in window) {
  revealables.forEach(el => el.classList.add('reveal'));
  const revealObs = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty('--d', (i * 0.07) + 's');
      e.target.classList.add('in');
      setTimeout(() => e.target.style.removeProperty('--d'), 900);
      revealObs.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  revealables.forEach(el => revealObs.observe(el));
}

/* 3D tilt on hover (mouse only) */
if (fine && !calm) $$('.tile:not(.no-tilt)').forEach(t => {
  t.addEventListener('pointermove', e => {
    const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    const k = Math.min(1, 420 / r.width) * 7;
    t.classList.add('tilting');
    t.style.setProperty('--ry', (x * k).toFixed(2) + 'deg');
    t.style.setProperty('--rx', (-y * k).toFixed(2) + 'deg');
  });
  t.addEventListener('pointerleave', () => { t.classList.remove('tilting'); t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); });
});

/* magnetic buttons */
if (fine && !calm) $$('[data-magnetic]').forEach(m => {
  m.addEventListener('pointermove', e => {
    const r = m.getBoundingClientRect();
    m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .35}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`;
  });
  m.addEventListener('pointerleave', () => { m.style.transform = ''; });
});

/* count-up numbers: <span data-count="850">850</span> */
const counters = $$('[data-count]');
if (!calm && counters.length && 'IntersectionObserver' in window) {
  const countObs = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    countObs.unobserve(e.target);
    const el = e.target, target = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length, t0 = performance.now();
    const tick = now => { const p = Math.min(1, (now - t0) / 1300), v = target * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toFixed(dec); if (p < 1) requestAnimationFrame(tick); };
    el.textContent = (0).toFixed(dec); requestAnimationFrame(tick);
  }), { threshold: .6 });
  counters.forEach(c => countObs.observe(c));
}

/* tiles that open a page: click anywhere on the tile except its own links and buttons */
$$('.tile[data-href]').forEach(t => t.addEventListener('click', e => {
  if (e.target.closest('a, button, input, dialog')) return;
  if (getSelection().toString()) return;
  location.href = t.dataset.href;
}));

/* course cards: <button data-course data-school="UCLA">…</button> opens a small card */
let dlg;
function openCard(kicker, titleHTML) {
  if (!dlg) {
    dlg = document.createElement('dialog'); dlg.className = 'card';
    dlg.innerHTML = '<button class="close" aria-label="Close">✕</button><div class="label"></div><h2></h2><div class="pending"><div class="ico">🚧</div><strong><span class="en">Course notes coming soon</span><span class="zh">此块等待开发</span></strong><p><span class="en">What this course covered and what I took from it will go here.</span><span class="zh">这里之后会写课程内容和收获。</span></p></div>';
    body.append(dlg);
    dlg.querySelector('.close').onclick = () => dlg.close();
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }
  dlg.querySelector('.label').textContent = kicker;
  dlg.querySelector('h2').innerHTML = titleHTML;
  dlg.showModal();
}
$$('[data-course]').forEach(b => b.addEventListener('click', () => openCard(b.dataset.school || '', b.innerHTML)));

/* confetti burst from a point */
function confetti(x, y) {
  if (calm) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; body.append(c);
  const dpr = devicePixelRatio || 1; c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  const g = c.getContext('2d'); g.scale(dpr, dpr);
  const cols = ['#ffd84d', '#ff9b73', '#9be1d6', '#c7b8ff', '#a8d8ff', '#c5e88a', '#ffc2d6', '#e8423f'];
  const ps = Array.from({ length: 90 }, () => { const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 7;
    return { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 5, w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[Math.floor(Math.random() * cols.length)] }; });
  const t0 = performance.now();
  (function frame(now) {
    const t = (now - t0) / 1600; g.clearRect(0, 0, innerWidth, innerHeight);
    ps.forEach(p => { p.vy += .28; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      g.save(); g.globalAlpha = Math.max(0, 1 - t); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore(); });
    t < 1 ? requestAnimationFrame(frame) : c.remove();
  })(t0);
}
window.site.confetti = confetti;
$$('[data-confetti]').forEach(b => b.addEventListener('click', () => {
  const r = b.getBoundingClientRect();
  b.classList.remove('waving'); void b.offsetWidth; b.classList.add('waving');
  confetti(r.left + r.width / 2, r.top + r.height / 2);
}));
}

/* click a project figure to see it full size */
document.addEventListener("click", e => {
  const img = e.target.closest(".gallery img, .fig img");
  if (!img) return;
  const d = document.createElement("dialog"); d.className = "zoom";
  d.innerHTML = `<img src="${img.currentSrc || img.src}" alt="${img.alt.replace(/"/g, "&quot;")}">`;
  d.addEventListener("click", () => d.close()); d.addEventListener("close", () => d.remove());
  document.body.append(d); d.showModal();
});
