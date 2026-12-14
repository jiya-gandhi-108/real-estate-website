/* Shared header, footer, prices, shortlist and the on-device semantic search engine. */
(function () {
  const store = {
    mem: {},
    get(k, d) { try { const v = localStorage.getItem('aarna:' + k); return v == null ? (k in this.mem ? this.mem[k] : d) : JSON.parse(v); } catch (e) { return k in this.mem ? this.mem[k] : d; } },
    set(k, v) { this.mem[k] = v; try { localStorage.setItem('aarna:' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const img = n => 'img/' + n + '.jpg';
  const byId = id => PROPS.find(p => p.id === id);
  const inr = p => p.price * RATES[p.currency];

  function fmt(amount, cur) {
    const s = SYMBOL[cur];
    if (cur === 'INR') {
      if (amount >= 1e7) return s + (amount / 1e7).toFixed(amount >= 1e9 ? 0 : 2).replace(/\.00$/, '') + ' Cr';
      return s + Math.round(amount / 1e5) + ' L';
    }
    if (amount >= 1e6) return s + (amount / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
    return s + Math.round(amount / 1e3) + 'K';
  }
  const curSel = () => store.get('cur', 'INR');
  function price(p) {
    const c = curSel();
    const main = c === p.currency ? fmt(p.price, c) : fmt(inr(p) / RATES[c], c);
    const orig = c === p.currency ? '' : fmt(p.price, p.currency);
    return { main, orig };
  }

  /* shortlist + compare */
  const short = () => store.get('short', []);
  function toggleShort(id) {
    const s = short(); const i = s.indexOf(id);
    i < 0 ? s.push(id) : s.splice(i, 1);
    store.set('short', s); updateBadge(); toast(i < 0 ? 'Saved to your shortlist' : 'Removed from shortlist');
    return i < 0;
  }
  function updateBadge() { const b = document.querySelector('.hdr .shortic b'); if (b) { const n = short().length; b.textContent = n; b.style.display = n ? 'grid' : 'none'; const a = b.parentElement; a.setAttribute('aria-label', n ? 'Shortlist, ' + n + (n === 1 ? ' home' : ' homes') + ' saved' : 'Shortlist'); if (n) { a.classList.remove('bump'); void a.offsetWidth; a.classList.add('bump'); } } }

  let tt;
  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2200);
  }

  const bhkL = p => p.bhk + (p.country === 'India' ? ' BHK' : ' bed');
  function card(p, opts = {}) {
    const pr = price(p); const on = short().includes(p.id);
    return `<a class="card reveal" href="property.html#${esc(p.id)}" data-id="${esc(p.id)}">
      <div class="ph"><img loading="lazy" src="${img(p.imgs[0])}" alt="${esc(p.name)}, ${esc(p.type)} in ${esc(p.locality)}">
        <span class="st ${p.status === 'Under construction' ? 'uc' : ''}">${p.status === 'Under construction' ? 'Under construction · ' + esc(p.possession) : esc(p.type)}</span>
        <button class="heart ${on ? 'on' : ''}" data-heart="${esc(p.id)}" aria-label="Save ${esc(p.name)} to shortlist" aria-pressed="${on}">${on ? '♥' : '♡'}</button>
        ${opts.match ? `<span class="match">${opts.match}% match</span>` : ''}
      </div>
      <div class="bd">
        <div class="t"><div><span class="loc">${esc(p.locality)}, ${esc(p.city)}</span><h3>${esc(p.name)}</h3></div>
          <div class="price">${pr.main}${pr.orig ? `<small>${pr.orig}</small>` : ''}</div></div>
        <div class="ck"><span>${bhkL(p)}</span><span>${p.baths} bathrooms</span><span>${p.area.toLocaleString('en-IN')} sq ft</span><span>${esc(p.style)} design</span></div>
        <div class="ft">${opts.compare ? `<label class="cmp" data-cmpl><input type="checkbox" data-cmp="${esc(p.id)}" ${opts.compareOn ? 'checked' : ''}> Compare</label>` : `<span class="loc">${esc(p.region)}${p.country !== 'India' ? ', ' + esc(p.country) : ''}</span>`}<span class="go arrow">View details </span></div>
      </div></a>`;
  }

  /* global click handling for hearts */
  document.addEventListener('click', e => {
    const h = e.target.closest('[data-heart]');
    if (h) { e.preventDefault(); e.stopPropagation(); const on = toggleShort(h.dataset.heart); h.classList.toggle('on', on); h.textContent = on ? '♥' : '♡'; h.setAttribute('aria-pressed', on); document.dispatchEvent(new CustomEvent('shortchange')); }
    if (e.target.closest('[data-cmpl]')) e.stopPropagation();
  });

  /* header / footer */
  const ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 8h16M4 16h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6l12 12M18 6 6 18"/></svg>'
  };
  function header(active) {
    const links = [['index.html', 'Home'], ['properties.html', 'Properties'], ['locations.html', 'Markets'], ['gallery.html', 'Gallery'], ['contact.html', 'Contact']];
    const h = document.createElement('header'); h.className = 'hdr';
    h.innerHTML = `<div class="wrap"><a class="logo" href="index.html">AARNA</a>
      <nav class="nav" id="nav">${links.map(([u, t]) => `<a href="${u}" ${t === active ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
      <div class="tools"><button class="ic" id="sopen" aria-label="Search homes">${ICON.search}</button>
        <a class="ic shortic" href="properties.html#shortlist" aria-label="Shortlist">${ICON.heart}<b></b></a>
        <button class="ic burger" aria-label="Menu" aria-expanded="false">${ICON.menu}</button></div>
      <form class="sbar" role="search" id="sbar">${ICON.search.replace('<svg', '<svg width="20" height="20"')}<label class="sr" for="hq">Describe the home you want</label>
        <input id="hq" autocomplete="off" placeholder="Describe a home — “quiet villa with a pool in Goa”"><button class="ic" type="button" id="sclose" aria-label="Close search">${ICON.close}</button></form>
      <div class="sdrop" id="sdrop"></div></div>`;
    document.body.prepend(h);
    const bg = h.querySelector('.burger'), nv = h.querySelector('.nav');
    bg.addEventListener('click', () => { const o = nv.classList.toggle('open'); bg.setAttribute('aria-expanded', o); h.classList.add('solid'); });
    const solid = () => h.classList.toggle('solid', scrollY > 40 || document.body.dataset.solid === '1' || h.classList.contains('searching') || nv.classList.contains('open'));
    addEventListener('scroll', solid, { passive: true }); solid();
    /* search */
    const inp = h.querySelector('#hq'), drop = h.querySelector('#sdrop');
    const TIPS = ['Sea-facing penthouse in Mumbai', 'Family 3 BHK near metro', 'Quiet hill home for my parents', 'Villa that earns rental income', 'Dubai investment under 5M AED'];
    const open = () => { h.classList.add('searching'); solid(); setTimeout(() => inp.focus(), 60); live(); };
    const close = () => { h.classList.remove('searching'); drop.classList.remove('on'); lastQ = null; solid(); };
    let lastQ = null;
    function live() {
      const q = inp.value.trim();
      if (q === lastQ && drop.classList.contains('on') && drop.innerHTML) return;
      lastQ = q;
      if (!q) { drop.innerHTML = `<div class="tips">${TIPS.map(t => `<button type="button">${t}</button>`).join('')}</div>`; drop.classList.add('on'); return; }
      const r = search(q).results.slice(0, 4);
      drop.innerHTML = (r.length ? r.map(x => `<a href="property.html#${x.p.id}"><img src="${img(x.p.imgs[0])}" alt=""><span><b>${esc(x.p.name)}</b><small>${esc(x.p.locality)}, ${esc(x.p.city)} · ${price(x.p).main}</small></span><span class="m">${x.pct ? x.pct + '% match' : ''}</span></a>`).join('') : '<p style="padding:14px">No close matches yet — try different words.</p>') + `<a class="all" href="properties.html" data-all>See all results for “${esc(q)}”</a>`;
      drop.classList.add('on');
    }
    h.querySelector('#sopen').onclick = open; h.querySelector('#sclose').onclick = close;
    let t; inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(live, 120); });
    /* keep focus in the search box while pressing a result, so the keyboard/layout doesn't shift and close it */
    drop.addEventListener('pointerdown', e => { downInside = true; if (e.pointerType === 'mouse') e.preventDefault(); });
    drop.addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('.tips button');
      if (b) { inp.value = b.textContent; live(); inp.focus(); return; }
      const link = e.target.closest('a[href]'); if (!link) return;
      e.preventDefault();
      if (link.hasAttribute('data-all')) handoff({ q: inp.value });
      const href = link.getAttribute('href'), here = location.pathname.split('/').pop() || 'index.html';
      if (href.split('#')[0] === here) {
        close(); if (!link.hasAttribute('data-all')) inp.value = '';
        if (link.hasAttribute('data-all')) document.dispatchEvent(new CustomEvent('handoff'));
        else if (href.includes('#')) location.hash = href.split('#')[1];
      } else go(href);
    });
    h.querySelector('#sbar').addEventListener('submit', e => { e.preventDefault(); handoff({ q: inp.value }); if (/properties\.html/.test(location.pathname)) { close(); document.dispatchEvent(new CustomEvent('handoff')); } else go('properties.html'); });
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); open(); } });
    let downInside = false;
    h.addEventListener('pointerdown', () => { downInside = true; });
    document.addEventListener('pointerdown', e => { if (!e.target.closest || !e.target.closest('.hdr')) downInside = false; }, true);
    document.addEventListener('click', e => {
      if (!h.classList.contains('searching')) return;
      const inside = downInside || (e.target.isConnected && e.target.closest('.hdr'));
      downInside = false;
      if (!inside) close();
    });
    updateBadge();
  }
  function footer() {
    const f = document.createElement('footer'); f.className = 'ftr';
    f.innerHTML = `<div class="wrap"><p class="big">Homes chosen with care, in the places you actually want to live.</p><div class="g">
      <div><a class="logo" href="index.html">AARNA</a>
        <p style="margin-top:16px;font-size:14.5px;max-width:34ch">Homes across India, Dubai, London and Bali — verified, registered and handled by one advisor from first viewing to keys.</p>
        <label class="cur">Show prices in <select id="fcur">${Object.keys(RATES).map(c => `<option ${c === curSel() ? 'selected' : ''}>${c}</option>`).join('')}</select></label></div>
      <div><h4>India</h4>${MARKETS[0].regions.map(r => `<a href="properties.html" data-go-region="${esc(r.name)}">${esc(r.name)}</a>`).join('')}</div>
      <div><h4>International</h4><a href="properties.html" data-go-region="Dubai">Dubai, UAE</a><a href="properties.html" data-go-region="London">London, UK</a><a href="properties.html" data-go-region="Bali">Bali, Indonesia</a><a href="locations.html">All markets</a></div>
      <div><h4>Company</h4><a href="contact.html">Contact</a><a href="properties.html">Search homes</a><a href="gallery.html">Gallery</a><a href="properties.html#shortlist">Your shortlist</a></div></div>
      <div class="bottom"><span>© 2026 AARNA Estates · Sample brand and listings for demonstration</span><span>Mumbai · Gurugram · Bengaluru · Dubai · London</span></div></div>`;
    document.body.appendChild(f);
    f.querySelectorAll('[data-go-region]').forEach(a => a.addEventListener('click', () => handoff({ region: a.dataset.goRegion })));
    f.querySelector('#fcur').addEventListener('change', e => setCur(e.target.value));
  }
  function setCur(c) { store.set('cur', c); document.querySelectorAll('#fcur,[data-cursel]').forEach(s => s.value = c); document.dispatchEvent(new CustomEvent('curchange')); toast('Prices now shown in ' + c); }
  /* soft page transitions */
  function go(url) { document.body.classList.add('leaving'); setTimeout(() => location.href = url, 260); }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || a.target) return;
    const u = a.getAttribute('href'); if (!/^[a-z]+\.html/.test(u)) return;
    const same = u.split('#')[0] === (location.pathname.split('/').pop() || 'index.html');
    if (same) return;
    e.preventDefault(); go(u);
  });
  addEventListener('pageshow', () => document.body.classList.remove('leaving'));
  /* split headings into words that rise in */
  function splitHeads(root = document) {
    root.querySelectorAll('[data-split]:not(.split-in)').forEach(h => {
      h.innerHTML = h.innerHTML.split(/(<[^>]+>|\s+)/).map(t => !t || /^\s+$/.test(t) || t.startsWith('<') ? t : `<span>${t}</span>`).join('');
      h.querySelectorAll('span').forEach((s, i) => s.style.transitionDelay = (i * 0.06) + 's');
      h.classList.add('split-in'); revealObs.observe(h);
    });
  }
  /* pass a search or filter to the properties page (query strings do not travel here) */
  function handoff(obj) { try { sessionStorage.setItem('aarna:handoff', JSON.stringify(obj)); } catch (e) { store.mem.handoff = obj; } }
  function takeHandoff() { let v = null; try { v = JSON.parse(sessionStorage.getItem('aarna:handoff')); sessionStorage.removeItem('aarna:handoff'); } catch (e) { v = store.mem.handoff; } return v; }

  /* reveal on scroll */
  const revealObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); } }), { threshold: .12 });
  const watchReveal = (root = document) => { root.querySelectorAll('.reveal:not(.in)').forEach(el => revealObs.observe(el)); splitHeads(root); };

  /* ---------- semantic search ---------- */
  const DIMLABEL = { sea: 'Sea & ocean', mountain: 'Mountains', city: 'City living', nature: 'Nature', quiet: 'Quiet', family: 'Family', luxury: 'Luxury', budget: 'Value', modern: 'Modern design', heritage: 'Heritage style', pool: 'Pool', garden: 'Garden', view: 'Views', work: 'Work-friendly', investment: 'Investment', rent: 'Rental income', vacation: 'Holiday home', retire: 'Retirement', smart: 'Smart home', space: 'Space', compact: 'Compact', new: 'New launch', ready: 'Ready to move', golf: 'Golf', nightlife: 'Lively area', metro: 'Metro access', privacy: 'Privacy', tropical: 'Tropical', cold: 'Cool climate', school: 'Near schools', pet: 'Pet friendly', green: 'Sustainable', safety: 'Security' };
  const PLACE = { india: { country: 'India' }, uae: { country: 'UAE' }, emirates: { country: 'UAE' }, dubai: { region: 'Dubai' }, uk: { country: 'United Kingdom' }, england: { country: 'United Kingdom' }, britain: { country: 'United Kingdom' }, london: { region: 'London' }, hampstead: { city: 'Hampstead' },
    indonesia: { country: 'Indonesia' }, bali: { region: 'Bali' }, uluwatu: { city: 'Uluwatu' }, maharashtra: { region: 'Maharashtra' }, mumbai: { city: 'Mumbai' }, bombay: { city: 'Mumbai' }, worli: { city: 'Mumbai' }, bandra: { city: 'Mumbai' }, pune: { city: 'Pune' }, hinjewadi: { city: 'Pune' },
    goa: { region: 'Goa' }, assagao: { region: 'Goa' }, haryana: { region: 'Haryana' }, gurugram: { city: 'Gurugram' }, gurgaon: { city: 'Gurugram' }, ncr: { city: 'Gurugram' }, delhi: { city: 'Gurugram' }, karnataka: { region: 'Karnataka' }, bengaluru: { city: 'Bengaluru' }, bangalore: { city: 'Bengaluru' }, whitefield: { city: 'Bengaluru' }, indiranagar: { city: 'Bengaluru' },
    himachal: { region: 'Himachal Pradesh' }, kasauli: { city: 'Kasauli' }, shimla: { region: 'Himachal Pradesh' }, palm: { city: 'Palm Jumeirah' }, jumeirah: { city: 'Palm Jumeirah' } };
  const TYPES = { flat: 'Flat', flats: 'Flat', apartment: 'Flat', apartments: 'Flat', condo: 'Flat', villa: 'Villa', villas: 'Villa', bungalow: 'Bungalow', bungalows: 'Bungalow', penthouse: 'Penthouse', penthouses: 'Penthouse', house: 'House', houses: 'House', cottage: 'House', townhouse: 'House', home: null };
  const STOP = new Set('a an the in at on for with and or to of near by my me i we want need looking some something like that is it from home homes property properties place under below above over less more than within upto up max min bhk bed beds bedroom bedrooms cr crore crores lakh lakhs l m k aed inr usd gbp'.split(' '));

  function docVec(p) {
    const v = Object.assign({}, p.vec);
    const words = (p.features.join(' ') + ' ' + p.style + ' ' + p.type).toLowerCase().split(/[^a-z]+/);
    words.forEach(w => { const l = LEXICON[w]; if (l) for (const k in l) v[k] = Math.max(v[k] || 0, l[k] * .6); });
    return v;
  }
  const DOCS = PROPS.map(p => ({ p, v: docVec(p), text: (p.name + ' ' + p.desc + ' ' + p.features.join(' ') + ' ' + p.locality + ' ' + p.style).toLowerCase() }));
  const norm = v => Math.sqrt(Object.values(v).reduce((a, b) => a + b * b, 0)) || 1;
  const cos = (a, b) => { let s = 0; for (const k in a) if (b[k]) s += a[k] * b[k]; return s / (norm(a) * norm(b)); };

  function parse(q) {
    const raw = q.toLowerCase().replace(/(\d)\s*(bhk|br|bed)/g, '$1 $2').replace(/off[\s-]plan/g, 'offplan').replace(/under construction/g, 'construction');
    const toks = raw.split(/[^a-z0-9.₹£$+]+/).filter(Boolean);
    const c = { cur: null, place: null, type: null, bhk: null, bhkMin: false, max: null, min: null, status: null };
    let m = raw.match(/(\d)\s*\+?\s*(bhk|bed|br|bedroom)/); if (m) { c.bhk = +m[1]; c.bhkMin = /\d\s*\+/.test(m[0]); }
    const money = (num, unit, cur) => {
      let n = parseFloat(num); unit = (unit || '').trim(); cur = (cur || '').trim();
      const mult = /^(cr|crore|crores)$/.test(unit) ? 1e7 : /^(l|lakh|lakhs|lac)$/.test(unit) ? 1e5 : /^(m|mn|million)$/.test(unit) ? 1e6 : unit === 'k' ? 1e3 : 1;
      let C = /aed|dirham/.test(cur) ? 'AED' : /£|gbp|pound/.test(cur) ? 'GBP' : /\$|usd|dollar/.test(cur) ? 'USD' : /₹|rs|inr|rupee/.test(cur) ? 'INR' : null;
      if (!C) C = mult >= 1e5 && mult !== 1e6 ? 'INR' : curSel();
      c.cur = C;
      return n * mult * RATES[C];
    };
    const re = /(under|below|less than|upto|up to|max|within|budget|around|above|over|more than|min|from)\s*(₹|rs\.?|inr|aed|£|\$|usd|gbp)?\s*([\d.]+)\s*(crores|crore|cr|lakhs|lakh|lac|l|million|mn|m|k)?\b\s*(aed|usd|gbp|inr|dirhams?|pounds?|dollars?|rupees?)?/g;
    let mm; while ((mm = re.exec(raw))) {
      const v = money(mm[3], mm[4], (mm[2] || '') + (mm[5] || ''));
      if (/above|over|more|min|from/.test(mm[1])) c.min = v; else if (mm[1] === 'around') { c.min = v * .7; c.max = v * 1.3; } else c.max = v;
    }
    toks.forEach(t => { if (PLACE[t] && !c.place) c.place = Object.assign({ label: t }, PLACE[t]); if (TYPES[t] && !c.type) c.type = TYPES[t]; });
    if (/\bready\b|move in|immediate/.test(raw)) c.status = 'Ready to move';
    if (/construction|offplan|new launch|upcoming|pre[\s-]?launch/.test(raw)) c.status = 'Under construction';
    const qv = {};
    toks.forEach(t => { const w = LEXICON[t] || LEXICON[t.replace(/s$/, '')] || LEXICON[t.replace(/ing$/, '')]; if (w) for (const k in w) qv[k] = (qv[k] || 0) + w[k]; });
    const words = toks.filter(t => t.length > 2 && !STOP.has(t) && !PLACE[t] && !TYPES[t] && !/^\d/.test(t));
    return { c, qv, words };
  }

  function search(q, base) {
    const { c, qv, words } = parse(q || '');
    const hasSem = Object.keys(qv).length > 0;
    const pass = (p, noBudget) => {
      if (c.place) { for (const k of ['country', 'region', 'city']) if (c.place[k] && p[k] !== c.place[k]) return false; }
      if (c.type && p.type !== c.type) return false;
      if (c.bhk && (c.bhkMin ? p.bhk < c.bhk : p.bhk !== c.bhk)) return false;
      if (c.status && p.status !== c.status) return false;
      if (noBudget) return true;
      if (c.max && inr(p) > c.max) return false;
      if (c.min && inr(p) < c.min) return false;
      return true;
    };
    const pool = base || PROPS;
    let list = pool.filter(p => pass(p, false)), relaxed = false;
    if (!list.length && (c.max || c.min)) {
      const target = c.max || c.min;
      list = pool.filter(p => pass(p, true)).sort((a, b) => Math.abs(Math.log(inr(a) / target)) - Math.abs(Math.log(inr(b) / target))).slice(0, 3);
      relaxed = list.length > 0;
    }
    let scored = list.map(p => {
      const d = DOCS.find(x => x.p === p);
      let s = hasSem ? cos(qv, d.v) : 0;
      words.forEach(w => { if (d.text.includes(w)) s += .06; });
      return { p, s };
    });
    if ((hasSem || words.length) && !relaxed) scored.sort((a, b) => b.s - a.s);
    const top = Math.max(...scored.map(x => x.s), .0001);
    scored = scored.map(x => ({ p: x.p, s: x.s, pct: hasSem ? Math.max(38, Math.round(52 + 46 * x.s / top)) : null }));
    if (hasSem && !relaxed) scored = scored.filter(x => x.s > top * .18);
    const concepts = Object.entries(qv).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k]) => DIMLABEL[k] || k);
    const chips = [];
    if (c.place) chips.push('Location: ' + (c.place.city || c.place.region || c.place.country));
    if (c.type) chips.push('Type: ' + c.type);
    if (c.bhk) chips.push(c.bhk + (c.bhkMin ? '+' : '') + ' BHK');
    const cc = c.cur || curSel();
    if (c.max) chips.push('Up to ' + fmt(c.max / RATES[cc], cc));
    if (c.min) chips.push('From ' + fmt(c.min / RATES[cc], cc));
    if (c.status) chips.push(c.status);
    concepts.forEach(x => chips.push('Feels like: ' + x));
    return { results: scored, chips, relaxed };
  }
  function similar(p, n = 3) {
    const d = DOCS.find(x => x.p === p);
    return DOCS.filter(x => x.p !== p).map(x => ({ p: x.p, s: cos(d.v, x.v) + (x.p.country === p.country ? .08 : 0) })).sort((a, b) => b.s - a.s).slice(0, n);
  }

  window.A = { store, esc, img, byId, inr, fmt, price, card, header, footer, toast, short, toggleShort, handoff, takeHandoff, watchReveal, search, similar, curSel, setCur, go, bhkL };
})();
