{
const $ = s => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
A.header('Home'); A.footer();
const prog = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };

/* ---------- hero: auto-advancing, no controls ---------- */
const HERO = ['palm-frond-villa', 'casa-assagao', 'worli-sea-link-penthouse', 'golf-course-road-villa', 'canggu-villa'].map(A.byId);
$('#slides').innerHTML = HERO.map((p, i) => `<div class="slide ${i ? '' : 'on'}"><img src="${A.img(p.imgs[0])}" alt="${A.esc(p.name)}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></div>`).join('');
$('#bars').innerHTML = HERO.map(() => '<i><b></b></i>').join('');
let hi = 0, hstart = performance.now();
const DUR = 6000;
function heroShow(i) {
  hi = i % HERO.length; const p = HERO[hi];
  document.querySelectorAll('.hero .slide').forEach((s, k) => s.classList.toggle('on', k === hi));
  const c = $('#hcap'); c.style.opacity = 0;
  setTimeout(() => { c.querySelector('b').textContent = p.name; c.querySelector('span').textContent = p.locality + ', ' + p.city; c.style.opacity = 1; }, 400);
  hstart = performance.now();
}
heroShow(0);
(function tick(t) {
  const k = clamp((t - hstart) / DUR);
  document.querySelectorAll('#bars b').forEach((b, i) => b.style.transform = `scaleX(${i < hi ? 1 : i === hi ? k : 0})`);
  if (k >= 1 && !reduce) heroShow(hi + 1);
  requestAnimationFrame(tick);
})(performance.now());

/* ---------- U-curve carousel ---------- */
const ARC = ['casa-assagao', 'sector-65-3bhk', 'whitefield-bungalow', 'worli-sea-link-penthouse', 'shimla-heritage-cottage', 'palm-frond-villa', 'notting-hill-townhouse', 'canggu-villa'].map(A.byId);
$('#arcimgs').innerHTML = ARC.map(p => `<a class="img" href="property.html#${p.id}"><img src="${A.img(p.imgs[0])}" alt="${A.esc(p.name)}" loading="lazy"><span>${A.esc(p.city)}</span></a>`).join('');
const aimgs = [...document.querySelectorAll('#arcimgs .img')];
let aCur = -1;
function arcInfo(i) {
  const p = ARC[i], pr = A.price(p), el = $('#ainfo');
  el.classList.add('out');
  setTimeout(() => {
    el.innerHTML = `<h3>${A.esc(p.name)}</h3><div class="loc">${A.esc(p.locality)}, ${A.esc(p.city)}${p.country !== 'India' ? ' · ' + A.esc(p.country) : ''}</div><p>${A.esc(p.desc)}</p>
      <div class="ck"><span>${A.bhkL(p)} ${A.esc(p.type.toLowerCase())}</span><span>${p.area.toLocaleString('en-IN')} sq ft</span><span>${A.esc(p.features[0])}</span><span>${A.esc(p.status)}</span></div>
      <div class="pr">${pr.main}</div>
      <a class="btn arrow" href="property.html#${p.id}">View this home</a>`;
    el.classList.remove('out');
  }, aCur < 0 ? 0 : 230);
  $('#acount').innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b> / ${String(ARC.length).padStart(2, '0')}`;
}
function arc() {
  const el = $('#arc'), pin = el.querySelector('.pin');
  const W = innerWidth, H = pin.clientHeight, mob = W < 820;
  const f = prog(el) * (ARC.length - 1);
  const i = Math.round(f);
  if (i !== aCur) { arcInfo(i); aCur = i; }
  const R = mob ? W * .95 : H * .8, x0 = W * .62, cx = x0 + R, cy = H / 2;
  const w = mob ? Math.min(W * .64, 360) : Math.min(W * .27, 430), h = w * .7, step = mob ? .7 : .46;
  const panelTop = mob ? el.querySelector('.txt').offsetTop : 0;
  const yc = mob ? Math.max(100 + h / 2, (88 + panelTop) / 2 + R * (1 - Math.cos(step)) * .45) : 0;
  const tr = $('#track'); tr.style.display = mob ? 'none' : ''; tr.style.left = (cx - R) + 'px'; tr.style.top = (cy - R) + 'px'; tr.style.width = tr.style.height = R * 2 + 'px';
  aimgs.forEach((a, k) => {
    const th = (k - f) * step, at = Math.abs(th);
    if (at > (mob ? 1.05 : 1.9)) { a.style.opacity = 0; a.style.visibility = 'hidden'; return; }
    a.style.visibility = 'visible';
    const x = mob ? W / 2 + R * Math.sin(th) : cx - R * Math.cos(th);
    const y = mob ? yc - R * (1 - Math.cos(th)) : cy + R * Math.sin(th);
    const s = 1 - Math.min(at, 1.6) * (mob ? .3 : .36);
    a.style.width = w + 'px'; a.style.height = h + 'px';
    a.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${(mob ? th : -th) * 16}deg) scale(${s})`;
    a.style.opacity = mob ? clamp((1.05 - at) * 4) : clamp(1.75 - at);
    a.style.zIndex = 100 - Math.round(at * 20);
    a.classList.toggle('c', at < .2);
  });
}

/* ---------- scroll-expanding categories ---------- */
const C = CATEGORIES; let cI = -1;
function catCopy(i) {
  const c = C[i], el = $('#ccopy');
  el.querySelector('h2').textContent = c.title;
  el.querySelector('p').textContent = c.line;
  const a = el.querySelector('a'); a.textContent = 'Browse ' + c.title.toLowerCase() + ' ';
  a.onclick = () => A.handoff(isNaN(+c.key) ? { type: c.key } : { bhk: +c.key, type: 'Flat' });
}
$('#ctot').textContent = String(C.length).padStart(2, '0');
let cMeasure = null;
function cats() {
  const f = prog($('#cats')) * (C.length - 1);
  const i = Math.min(C.length - 1, Math.floor(f)), t = i === C.length - 1 ? 0 : ease(clamp(f - i));
  const row = $('#crow');
  if (i !== cI) {
    cI = i;
    $('#cbg img').src = A.img(C[i].img); $('#cbg img').alt = C[i].title;
    row.innerHTML = C.slice(i + 1).map(c => `<div class="th"><img src="${A.img(c.img)}" alt=""><span>${c.title}</span></div>`).join('');
    if (C[i + 1]) $('#cgrow img').src = A.img(C[i + 1].img);
    $('#cnum').textContent = String(i + 1).padStart(2, '0');
    cMeasure = null;
  }
  const first = row.firstElementChild, g = $('#cgrow');
  if (first && !cMeasure) { row.style.transform = 'none'; const r = first.getBoundingClientRect(), pr = $('#cats .pin').getBoundingClientRect(); cMeasure = { x: r.left - pr.left, y: r.top - pr.top, w: r.width, h: r.height, gap: 18 }; }
  if (first && cMeasure) {
    const m = cMeasure, W = innerWidth, H = $('#cats .pin').clientHeight;
    g.style.display = t > 0 ? 'block' : 'none';
    g.style.left = lerp(m.x, 0, t) + 'px'; g.style.top = lerp(m.y, 0, t) + 'px';
    g.style.width = lerp(m.w, W, t) + 'px'; g.style.height = lerp(m.h, H, t) + 'px';
    g.style.borderRadius = lerp(20, 0, t) + 'px';
    first.style.opacity = t > 0 ? 0 : 1;
    row.style.transform = `translateX(${-t * (m.w + m.gap)}px)`;
  } else g.style.display = 'none';
  const show = t > .55 ? i + 1 : i;
  if ($('#ccopy').dataset.i != show) { catCopy(show); $('#ccopy').dataset.i = show; }
  const op = t < .55 ? 1 - t / .55 : (t - .55) / .45;
  $('#ccopy').style.opacity = op; $('#ccopy').style.marginTop = (1 - op) * 20 + 'px';
  $('#cbar').style.transform = `scaleX(${f / (C.length - 1)})`;
}
addEventListener('resize', () => { cMeasure = null; });

/* ---------- zoom with early details ---------- */
const PTS = [
  { x: 56, y: 9, t: 'Roof terrace', s: 'Glass-balustrade sky deck with an outdoor kitchen.', img: 'ggn-4', cx: .04, j: .1, r: -3 },
  { x: 57, y: 33, t: 'Floor-to-ceiling glazing', s: 'Double low-E glass on every bedroom, facing the greens.', img: 'ggn-3', cx: .78, j: .7, r: 2.5 },
  { x: 30, y: 52, t: 'Private guest wing', s: 'Its own entrance, en-suite and a courtyard garden.', img: 'ggn-2', cx: .13, j: .55, r: 2 },
  { x: 63, y: 60, t: 'Living opens to the deck', s: 'Pocket sliders turn living and dining into one pool room.', img: 'ggn-5', cx: .71, j: .05, r: -2 },
  { x: 12, y: 72, t: 'Sculpted water feature', s: 'A steel arc fountain that lights up after dark.', img: 'ggn-1', pos: '8% 78%', cx: .05, j: .2, r: -1.5 },
  { x: 50, y: 82, t: 'Heated lap pool, 18 m', s: 'Year-round temperature control and a tanning ledge.', img: 'ggn-1', pos: '55% 90%', cx: .8, j: .9, r: 1.8 }
];
$('#zdots').innerHTML = PTS.map((p, i) => `<span class="dot" data-d="${i}"></span><div class="co" data-c="${i}" style="--r:${p.r}deg"><img src="${A.img(p.img)}" alt="" loading="lazy" ${p.pos ? `style="object-position:${p.pos}"` : ''}><b>${p.t}</b><span>${p.s}</span></div>`).join('');
const IW = 1600, IH = 1061;
function zoom() {
  const p = prog($('#zoom')), W = innerWidth, H = $('#zoom .pin').clientHeight, mob = W < 1000;
  const W0 = Math.min(W * (mob ? .9 : .82), 1240), H0 = Math.min(W0 * IH / IW, H * (mob ? .5 : .64));
  const k = ease(clamp(p / .55));
  const fw = lerp(W0, W, k), fh = lerp(H0, H, k), cy = lerp(H * .6, H / 2, k);
  const fr = $('#zframe');
  fr.style.width = fw + 'px'; fr.style.height = fh + 'px'; fr.style.top = cy + 'px';
  fr.style.borderRadius = lerp(28, 0, k) + 'px';
  $('#zoom .head').style.opacity = clamp(1 - k * 2.2);
  const left = W / 2 - fw / 2, top = cy - fh / 2;
  const sc = Math.max(fw / IW, fh / IH), iw = IW * sc, ih = IH * sc, ix = left + (fw - iw) / 2, iy = top + (fh - ih) / 2;
  const endOn = p > .86;
  const at = i => .12 + i * .06;
  const last = PTS.reduce((a, _, j) => p > at(j) ? j : a, -1);
  PTS.forEach((pt, i) => {
    const on = p > at(i);
    const dx = ix + iw * pt.x / 100, dy = iy + ih * pt.y / 100;
    const d = document.querySelector(`[data-d="${i}"]`), c = document.querySelector(`[data-c="${i}"]`);
    d.style.left = dx + 'px'; d.style.top = dy + 'px'; d.classList.toggle('on', on && dy > top && dy < top + fh && dx > left && dx < left + fw);
    const cw = c.offsetWidth, ch = c.offsetHeight;
    let x, y, vis = on;
    if (mob) { x = (W - cw) / 2; y = H - ch - 96; vis = on && i === last && k <= .85; }
    else {
      const row = Math.floor(i / 2), band = (H - 90 - 235) / 3;
      x = clamp(pt.cx * W, 16, W - cw - 16);
      y = 90 + row * band + Math.max(0, band - ch) * pt.j;
    }
    c.style.left = x + 'px'; c.style.top = y + 'px'; c.classList.toggle('on', vis);
  });
  $('#zlbl').classList.toggle('on', k > .85);
  $('#zend').classList.toggle('on', endOn);
}

/* ---------- markets accordion ---------- */
const MK = [
  { name: 'India', sub: 'Our home market — sea-facing towers in Mumbai, villas in Goa and Gurugram, hill homes in Himachal.', regs: MARKETS[0].regions.map(r => r.name), key: 'region', filter: p => p.country === 'India' },
  { name: 'Dubai', sub: 'Freehold villas and apartments with Golden Visa guidance for NRI buyers.', regs: ['Palm Jumeirah', 'Downtown Dubai', 'Dubai Hills'], key: 'city', filter: p => p.region === 'Dubai' },
  { name: 'London', sub: 'Family houses near the Heath and the Portobello Road, handled with our London partner.', regs: ['Hampstead', 'Notting Hill'], key: 'city', filter: p => p.region === 'London' },
  { name: 'Bali', sub: 'Managed pool villas on the Bukit cliffs and beside Canggu’s ricefields.', regs: ['Uluwatu', 'Canggu'], key: 'city', filter: p => p.region === 'Bali' }
];
$('#acc').innerHTML = MK.map((m, i) => { const hs = PROPS.filter(m.filter); return `<div class="pane ${i ? '' : 'on'}" data-p="${i}" tabindex="0" role="button" aria-expanded="${!i}">
  <div class="bgs">${hs.map((p, k) => `<img src="${A.img(p.imgs[0])}" alt="" loading="lazy" data-h="${p.id}" class="${k ? '' : 'on'}">`).join('')}</div>
  <span class="nm">${m.name}</span>
  <div class="body"><h3>${m.name}</h3><p class="sub">${m.sub}</p>
    <div class="regs">${m.regs.map((r, k) => `<button data-reg="${A.esc(r)}" class="${k ? '' : 'on'}">${A.esc(r)}</button>`).join('')}</div>
    <div class="homes"></div></div></div>`; }).join('');
function paneHomes(pane, reg) {
  const m = MK[+pane.dataset.p], hs = PROPS.filter(m.filter).filter(p => !reg || p[m.key] === reg);
  pane.querySelector('.homes').innerHTML = hs.map(p => `<a href="property.html#${p.id}"><img src="${A.img(p.imgs[0])}" alt=""><span>${A.esc(p.name)}<br><small>${A.price(p).main}</small></span></a>`).join('');
  pane.querySelectorAll('.regs button').forEach(b => b.classList.toggle('on', b.dataset.reg === reg));
  if (hs[0]) pane.querySelectorAll('.bgs img').forEach(im => im.classList.toggle('on', im.dataset.h === hs[0].id));
}
document.querySelectorAll('.pane').forEach(p => paneHomes(p, MK[+p.dataset.p].regs[0]));
function openPane(pane) { document.querySelectorAll('.pane').forEach(x => { x.classList.toggle('on', x === pane); x.setAttribute('aria-expanded', x === pane); }); }
$('#acc').addEventListener('click', e => {
  const r = e.target.closest('[data-reg]'); const pane = e.target.closest('.pane');
  if (r) { paneHomes(pane, r.dataset.reg); return; }
  if (pane && !pane.classList.contains('on')) openPane(pane);
});
$('#acc').addEventListener('mouseover', e => { const r = e.target.closest('[data-reg]'); if (r && matchMedia('(hover:hover)').matches) paneHomes(r.closest('.pane'), r.dataset.reg); });
$('#acc').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('pane')) openPane(e.target); });
let mkI = 0;
setInterval(() => { if (reduce) return; const on = $('.pane.on'); if (!on || on.matches(':hover')) return; const imgs = on.querySelectorAll('.bgs img'); if (imgs.length < 2) return; mkI = ([...imgs].findIndex(x => x.classList.contains('on')) + 1) % imgs.length; imgs.forEach((x, k) => x.classList.toggle('on', k === mkI)); }, 3800);

/* ---------- latest ---------- */
function latest() { $('#latest').innerHTML = ['dubai-hills-villa', 'candolim-2bhk', 'sector-65-3bhk', 'shimla-heritage-cottage', 'notting-hill-townhouse', 'hinjewadi-3bhk'].map(id => A.card(A.byId(id))).join(''); A.watchReveal(); }
latest();
document.addEventListener('curchange', () => { latest(); arcInfo(aCur); document.querySelectorAll('.pane').forEach(p => paneHomes(p, (p.querySelector('.regs .on') || {}).dataset?.reg)); });

/* ---------- parallax ---------- */
const PAR = [...document.querySelectorAll('[data-par]')];
function par() { PAR.forEach(el => { const r = el.parentElement.getBoundingClientRect(); const c = r.top + r.height / 2 - innerHeight / 2; el.style.transform = `translateY(${-c * +el.dataset.par}px)`; }); }

/* ---------- scroll loop ---------- */
let ticking = false;
function onScroll() { if (ticking) return; ticking = true; requestAnimationFrame(() => { arc(); cats(); zoom(); par(); ticking = false; }); }
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
onScroll(); A.watchReveal();
}
