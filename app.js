(() => {
const {SITE, UI, GROUPS, LINES, AREAS, ITEMS, THESES} = window.CONTENT, FR = document.documentElement.lang === 'fr';
const $ = s => document.querySelector(s), view = $('#view'), ball = $('#ball'), skin = $('#skin'), toggle = $('#toggle'), menu = $('#menu');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.classList.add('js');
const PAGES = [['exp', GROUPS.exp.title], ['edu', GROUPS.edu.title], ['proj', GROUPS.proj.title], ['about', UI.about]];
const yr = i => { const y = String(i.year || '').match(/\d{4}/g); return y ? +y[y.length - 1] : -1; };        // same order as the live site
const list = g => ITEMS.filter(i => i.group === g).sort((a, b) => yr(b) - yr(a));
const src = p => (FR && !/^https?:|^mailto:/.test(p) ? '../' : '') + p;                                                  // the French page sits one folder down
const out = u => /^https?:/.test(u) || /\.pdf$/.test(u) ? ' target="_blank" rel="noopener"' : '';

/* ---------- pages ---------- */
menu.innerHTML = PAGES.map(([k, t]) => `<a href="#${k}"><span>${t}</span></a>`).join('');
const links = [...menu.children];
const top = extra => `<header class="top"><a class="brand" href="#" aria-label="${UI.home}">${SITE.mark}</a><div class="side">${extra || ''}<nav class="lang" aria-label="${UI.lang}">${[['en', 'English', FR ? '../' : './'], ['fr', 'Français', FR ? './' : 'fr/']].map(([l, n, u]) => `<a lang="${l}" hreflang="${l}" aria-label="${n}" title="${n}" href="${u}${location.protocol === 'file:' ? 'index.html' : ''}"${(l === 'fr') === FR ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`).join('<i aria-hidden="true">/</i>')}</nav></div></header>`;
view.addEventListener('click', e => { const a = e.target.closest('.lang a'); if (a && !e.defaultPrevented) { e.preventDefault(); location.href = a.getAttribute('href') + location.hash; } });   // same page, other language
const paris = () => 'Paris ' + new Intl.DateTimeFormat(UI.locale, {hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Europe/Paris'}).format(new Date());
setInterval(() => { const c = $('.clock'); if (c) c.textContent = paris(); }, 15000);
const landing = () => `<div class="land">${top(`<span class="clock">${paris()}</span>`)}<h1>${SITE.name.split(' ').map(w => `<span>${w}</span>`).join(' ')}</h1>
  <div class="facts grid"><p>${SITE.now.name}<span>${SITE.now.head}</span></p></div></div>`;
const OWN = {brief: 'brief-square.jpg'};   // pictures made or chosen for the squares
const FOCUS = {pressroom: '14%'};          // what each square crop keeps in view
function row(it) {
  const pic = `<img src="${src(OWN[it.id] || it.img)}" alt=""${FOCUS[it.id] ? ` style="object-position:${FOCUS[it.id]}"` : ''}>`, far = it.link ? ` href="${it.link}" target="_blank" rel="noopener"` : '';
  return `<article class="row${far ? ' linked' : ''}" id="row-${it.id}">${far ? `<a class="visual"${far} tabindex="-1" aria-hidden="true">${pic}</a>` : `<div class="visual">${pic}</div>`}
    <div class="copy"><h2>${far ? `<a class="name"${far}>${it.name}</a>` : it.name}</h2><p class="sub">${[it.head, it.year].filter(Boolean).join(' &middot; ')}</p>
    <div class="desc">${it.body}</div>${it.stack ? `<p class="stack">${it.stack}</p>` : ''}
    ${it.origin ? `<a class="origin" href="#exp/${it.origin.id}">${it.origin.label || UI.builtAt + it.origin.name} <span>&rarr;</span></a>` : ''}</div></article>`;
}
/* Professional and Education: the same line everywhere. Keyword, organisation and title (or subject), place, year, logo; the rest unfolds */
const fact = v => v.thesis ? `<details class="deep"><summary><span class="n">${v.name || THESES[v.thesis].name}</span><span class="p" aria-hidden="true">+</span></summary><div class="fold"><div class="txt">${v.img ? `<img class="shot" src="${src(v.img)}" alt="${v.alt}" width="1400" height="933">` : ''}${THESES[v.thesis].txt}</div></div></details>`
  : v.to ? `<p><a class="origin" href="#proj/${v.to}">${ITEMS.find(i => i.id === v.to).name} <span>&rarr;</span></a></p>` : v.url ? `<p><a class="origin" href="${v.url}" target="_blank" rel="noopener">${v.label} <span>&rarr;</span></a></p>` : `<p>${v}</p>`;
const line = l => `<details class="line" id="row-${l.id}"><summary class="grid"><h2>${l.key}<span class="p" aria-hidden="true">+</span></h2><div class="who"><p class="org">${l.org}</p><p class="ctx">${l.role || l.ctx}</p></div>${l.city ? `<div class="place"><p class="org">${l.city}</p>${l.country ? `<p class="ctx">${l.country}</p>` : ''}</div>` : ''}<div class="logo"><img src="${src('logo/' + l.logo[0])}" alt="" style="--w:${l.logo[1]}px"></div>${l.when ? `<p class="when">${l.when}</p>` : ''}</summary>
  <div class="fold"><dl>${l.facts.map(([n, v]) => `<div class="grid fact${v[0].thesis ? ' has' : ''}"><dt>${n}</dt><dd>${v.length > 1 && v.every(x => typeof x === 'string') ? `<ul class="points">${v.map(x => `<li>${x}</li>`).join('')}</ul>` : v.map(fact).join('')}</dd></div>`).join('')}</dl></div></details>`;
const lines = k => { const n = LINES[k].reduce((s, g) => s + g.lines.length, 0); return `<div class="cat lines ${k}"><div class="cat-head grid"><h1>${GROUPS[k].title}</h1><p>${n}&nbsp;${GROUPS[k].noun}s <button class="unfold" type="button">${UI.openAll}</button></p></div>${LINES[k].map(g => `<section class="chap">${g.title ? `<p class="group">${g.title}</p>` : ''}${g.lines.map(line).join('')}</section>`).join('')}</div>`; };
/* folding: the height and the text move together, and a change of mind halfway starts from where it is */
const folding = new WeakMap(), isOn = d => d.classList.contains('on');
function fold(d, on, wait = 0) {
  const f = d.querySelector(':scope>.fold'); if (on === isOn(d)) return; const old = folding.get(d), from = d.open ? f.offsetHeight : 0, a0 = old ? getComputedStyle(f).opacity : on ? 0 : 1; if (old) { old.onfinish = null; old.cancel(); }
  d.classList.toggle('on', on); d.open = true; if (calm.matches) { d.open = on; folding.delete(d); return; }
  const full = f.offsetHeight, m = f.animate([{height: from + 'px', opacity: a0}, {height: (on ? full : 0) + 'px', opacity: on ? 1 : 0}], {duration: Math.min(680, 380 + full * .45), delay: wait, easing: 'cubic-bezier(.3,0,.1,1)', fill: 'both'});
  folding.set(d, m); m.onfinish = () => { if (!on) d.open = false; m.cancel(); folding.delete(d); };
}
const relabel = () => { const u = $('.unfold'); if (u) u.textContent = [...view.querySelectorAll('.line')].every(isOn) ? UI.closeAll : UI.openAll; };
view.addEventListener('click', e => { const s = e.target.closest('summary'), u = e.target.closest('.unfold');
  if (s) { e.preventDefault(); fold(s.parentElement, !isOn(s.parentElement)); relabel(); }
  else if (u) { const all = [...view.querySelectorAll('.line')], on = !all.every(isOn); all.forEach((d, i) => fold(d, on, i * 40)); relabel(); } });
/* old addresses go to the category that took their builds */
const OLD = {learning: 'learnsys', bureaucracy: 'finreport', triage: 'floodmarket', communication: 'pressroom'};
const areaOf = id => { if (!id) return null; let i = AREAS.findIndex(a => a.id === id); if (i < 0) i = AREAS.findIndex(a => a.tips.includes(id)); if (i < 0 && OLD[id]) i = AREAS.findIndex(a => a.tips.includes(OLD[id])); return i < 0 ? null : i; };
const pic = it => `<img src="${src(OWN[it.id] || it.img)}" alt="" draggable="false"${FOCUS[it.id] ? ` style="object-position:${FOCUS[it.id]}"` : ''}>`;
const builds = n => `${n}\u00a0${UI.build}${n > 1 ? 's' : ''}`;
const label = n => { const w = n.split(' '), z = w.pop(); return (w.length ? w.join(' ') + ' ' : '') + `<u>${z}<i aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M1 10h16M10.5 3.5 17 10l-6.5 6.5"/></svg></i></u>`; };   // the arrow never wraps alone
const stage = () => { const by = Object.fromEntries(list('proj').map(i => [i.id, i]));
  return `<section class="web l1" aria-label="${UI.map}"><div class="cat-head grid"><h1>${GROUPS.proj.title}</h1></div><div class="grid"><p class="intro">${SITE.buildsIntro}</p></div><svg aria-hidden="true"></svg>
  ${AREAS.map((a, i) => `<p class="why" data-why="${i}">${a.thesis}</p>`).join('')}
  ${AREAS.map((a, i) => `<a class="area" href="#proj/${a.id}" data-area="${i}"><b>${label(a.name)}</b><small>${builds(a.tips.length)}</small></a>${a.tips.map(id => `<a class="tip" href="#proj/${id}" data-id="${id}"><i>${pic(by[id])}</i><span>${by[id].name}<small>${(by[id].head || '')}</small></span></a>`).join('')}`).join('')}
  <a class="more" href="#proj"><span></span><i aria-hidden="true">&darr;</i></a><p class="sr" aria-live="polite" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"></p></section>`; };
const chapters = () => { const by = Object.fromEntries(list('proj').map(i => [i.id, i]));
  const part = (id, name, text, ids) => `<section class="chapter" data-chapter="${id}"><header class="thesis" id="row-${id}"><h2>${name}</h2>${text ? `<p>${text}</p>` : ''}</header>${ids.map(i => row(by[i])).join('')}</section>`;
  return AREAS.map(a => part(a.id, a.name, a.thesis, a.tips)).join('') + part('personal', UI.personal, '', ['garre']); };
const category = k => `${top()}${k === 'proj' ? `${stage()}<div class="cat">${chapters()}</div>` : lines(k)}`;
const about = () => `${top()}<div class="about"><ul>${SITE.links.map(l => `<li class="grid"><a href="${/^(https?|mailto):/.test(l.url) ? l.url : src(l.url)}"${out(l.url)}>${l.label}</a></li>`).join('')}</ul></div>`;

const route = () => { const [k, id] = location.hash.slice(1).split('/'); return PAGES.some(p => p[0] === k) ? [k, id] : ['', '']; };
const seenRow = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seenRow.unobserve(e.target); } }), {threshold: .12});
let here, lastY = 0, swap, peeked = false;
function render() {
  const [k, id] = route(); here = k; if (k) stopIntro(); const p = PAGES.find(p => p[0] === k);
  view.innerHTML = !k ? landing() : k === 'about' ? about() : category(k);
  document.title = p ? `${p[1]} | ${SITE.name}` : SITE.name;
  links.forEach(a => a.hash === '#' + k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  view.querySelectorAll('.row').forEach(r => seenRow.observe(r));
  ball.classList.remove('back'); grow(); named(); scrollTo(0, 0); layout(); if (k === 'proj') { level(id, true); if (!id && !peeked) { peeked = true; reel(); } } jump(id); lastY = pageY();
}
function reel() {
  if (calm.matches || !web) return; const c = view.querySelector('.web+.cat'), far = Math.min(innerHeight * 1.7, c.offsetHeight), T = 560; c.classList.add('reel'); view.classList.add('opening');
  const run = c.animate([{transform: `translateY(${-far}px)`}, {transform: 'none'}], {duration: T, easing: 'cubic-bezier(.3,.25,.3,1)', fill: 'both'}), hurry = () => run.updatePlaybackRate(4);
  web.hold = Infinity; const mine = web, clear = () => { if (web !== mine || web.hold === 0) return; if (c.getBoundingClientRect().top > innerHeight * .86) web.hold = 0; else requestAnimationFrame(clear); }; clear(); const on = ['wheel', 'pointerdown', 'keydown', 'touchstart'], stop = () => on.forEach(e => removeEventListener(e, hurry)); on.forEach(e => addEventListener(e, hurry, {passive: true}));
  run.onfinish = run.oncancel = () => { stop(); run.onfinish = run.oncancel = null; run.cancel(); mine.hold = 0; c.querySelectorAll('.row').forEach(r => r.classList.add('in')); c.classList.remove('reel'); view.classList.remove('opening'); };
}
function jump(id) { const r = id && !AREAS.some(a => a.id === id) && document.getElementById('row-' + id); if (!r) return; if (r.matches('.line')) { fold(r, true); folding.get(r)?.finish(); relabel(); r.scrollIntoView({block: 'start', behavior: calm.matches ? 'auto' : 'smooth'}); return; } r.classList.add('in'); r.scrollIntoView({block: 'center'}); }
addEventListener('hashchange', () => { const [k, id] = route(); close(); if (k === here) { if (k === 'proj') level(id); return id ? jump(id) : undefined; }
  document.body.classList.add('leaving'); clearTimeout(swap);
  swap = setTimeout(() => { render(); document.body.classList.remove('leaving'); }, calm.matches ? 0 : 190); });

/* ---------- the ball: a soft body tuned on frame-by-frame measurements ----------
   place   a slow floating spring (one swing takes about 2 s); the page carries it when you scroll
   size    swells fast, and rings several times when it comes back to rest
   shape   three wobbles on top of each other: oval (0.7 s, long decay), three-lobed, four-lobed       */
const TAU = Math.PI * 2, clamp = (v, a, z) => Math.max(a, Math.min(z, v));
let W, H, R0, R1, zone, ay = 0;
const b = {x: 0, y: 0, vx: 0, vy: 0, r: 1, vr: 0};
const modes = [[2, 85, 1.9], [3, 210, 5.2], [4, 390, 7.5]].map(([n, k, d]) => ({n, k, d, c: 0, s: 0, vc: 0, vs: 0}));  // lobes, stiffness, damping
let open = false, opened = 0, phase = 'ring', drag = null, free = 0, spot = {x: 0, y: 0}, t = Math.random() * 20, intro = [], mouse = null;
function layout() {
  W = document.documentElement.clientWidth; H = innerHeight; const small = W <= 800;
  R0 = small ? 23 : clamp(W * .0195, 24, 32); R1 = small ? Math.min(W * .36, H * .26) : clamp(H * .25, 165, 270);
  zone = small ? {x: here ? W - R0 - 22 : W * .66, y: H * (here ? .8 : .76), ax: here ? 8 : W * .17, ay: H * .035}
       : here ? {x: W - (W - view.offsetWidth) / 2 - 42 - (view.offsetWidth - 84 - 11 * 28) / 24, y: H * .5, ax: 9, ay: H * .05} : {x: W * .7, y: H * .47, ax: W * .2, ay: H * .2};
  ay = here && ay ? clamp(ay, edge(), H - edge()) : zone.y;
  measure(small);
  menu.style.fontSize = Math.max(R1 * .115, 20) + 'px'; links.forEach(a => a.half = [a.offsetWidth / 2, a.offsetHeight / 2]);
  if (open) place(spot.x, spot.y);
  /* centre each picture on its text (deals folded, so it stays put when one unfolds), with the text kept on the 7px unit */
  view.querySelectorAll('.row').forEach(r => { const c = r.querySelector('.copy'), p = r.querySelector('.visual'); if (!p) return;
    const folded = c.offsetHeight - [...r.querySelectorAll('details[open] .txt')].reduce((s, e) => s + e.offsetHeight, 0), size = p.getBoundingClientRect().height, d = small ? 0 : (folded - size) / 2, down = Math.ceil(Math.max(-d, 0) / 7) * 7;
    r.style.alignItems = 'start'; p.style.marginBottom = small ? Math.ceil(size / 7) * 7 - size + 'px' : ''; c.style.marginTop = down + 'px'; p.style.marginTop = d + down + 'px'; r.style.minHeight = small ? '' : Math.ceil((size + d + down) / 7) * 7 + 'px'; });
  /* big letters carry a sliver of blank on their left: shift them so the ink itself touches the column */
  const pen = document.createElement('canvas').getContext('2d');
  view.querySelectorAll('h1 span, .cat-head h1, h2, .intro, .about li a').forEach(e => { const s = getComputedStyle(e); pen.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const ink = pen.measureText(e.textContent.trim()[0]).actualBoundingBoxLeft; if (isFinite(ink)) e.style.marginLeft = ink.toFixed(2) + 'px'; });
}
const edge = () => R0 * 1.9;

/* ---------- the arms ---------- */
let web = null;
const NS = 'http://www.w3.org/2000/svg', mix = (a, z, s) => a + (z - a) * s, ease = x => x * x * (3 - 2 * x), io = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(2 - 2 * x, 3) / 2;
const turn = q => Math.atan2(Math.sin(q), Math.cos(q)), sweep = (a, z, s) => a + turn(z - a) * s, ZOOM = .72;                 // seconds for one change of level
/* where the names sit at level 1, clockwise from the left: column, height (share of the stage), the side on which the arm arrives */
const SLOTS = {4: [[3, .55, 'e'], [5, .03, 's'], [9, .2, 'w'], [9, .8, 'w']],
  5: [[3, .5, 'e'], [5, .03, 's'], [9, .12, 'w'], [10, .64, 'w'], [6, .92, 'n']],
  6: [[3, .47, 'e'], [5, .02, 's'], [9, .1, 'w'], [10, .5, 'w'], [9, .9, 'w'], [5, .94, 'n']]};
function grow() {
  const el = view.querySelector('.web'); web = null; if (!el) return;
  const svg = el.querySelector('svg'), path = c => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', c); svg.append(p); return p; };
  web = {el, svg, on: false, m: null, tr: 0, hold: 0, y: null, cat: null, zoom: 0, busy: 0, clock: 0, last: 0, whys: [...el.querySelectorAll('.why')]};
  web.cats = AREAS.map((A, i) => ({A, i, el: el.querySelector(`[data-area="${i}"]`), g: 0, vg: 0, o: 0, h: 0, fat: 0,
    arms: A.tips.map((id, k) => ({id, k, path: path('arm'), el: el.querySelector(`.tip[data-id="${id}"]`), x: 0, y: 0, vx: 0, vy: 0}))}));
  web.body = path('body');
  const light = c => web.cats.forEach(q => { q.lit = web.cat === null && q === c; q.el.classList.toggle('dim', web.cat === null && !!c && q !== c); });
  web.light = light;
  web.cats.forEach(c => {
    c.el.addEventListener('pointerenter', e => e.pointerType === 'mouse' && light(c)); c.el.addEventListener('pointerleave', () => light());
    c.el.addEventListener('focus', () => c.el.matches(':focus-visible') && light(c)); c.el.addEventListener('blur', () => light());
    c.el.addEventListener('click', e => { if (open || web.cat !== null) e.preventDefault(); });
    c.arms.forEach(a => {
      a.path.addEventListener('pointerenter', e => e.pointerType === 'mouse' && light(c)); a.path.addEventListener('pointerleave', () => light());
      a.el.addEventListener('dragstart', e => e.preventDefault());
      a.el.addEventListener('click', e => { e.preventDefault(); if (!open) go(a.id, 'center'); }); }); });
  svg.addEventListener('click', () => { const c = web.cats.find(q => q.lit); if (c && !open && web.cat === null) location.hash = '#proj/' + c.A.id; });
  view.querySelector('.more').addEventListener('click', e => { e.preventDefault(); if (!open) view.querySelector('.web+.cat').scrollIntoView({behavior: calm.matches ? 'auto' : 'smooth'}); });
  view.querySelectorAll('.chapter .thesis+.row').forEach(r => r.classList.add('in'));                                       // the first pictures show under the fold without waiting for a scroll
}
const go = (id, block) => { const r = document.getElementById('row-' + id); r.classList.add('in'); history.pushState(null, '', '#proj/' + id); r.scrollIntoView({block, behavior: calm.matches ? 'auto' : 'smooth'}); };
/* the one switch between levels: everything else follows from web.cat */
function level(id, now) {
  if (!web) return; const i = areaOf(id), same = i === web.cat; web.light(); if (!same) web.was = web.cat !== null && i !== null && !now ? [web.cx, web.cy] : null; web.cat = i;
  web.el.classList.toggle('l1', i === null); web.el.classList.toggle('l2', i !== null);
  web.whys.forEach((w, k) => w.classList.toggle('on', k === i));
  const count = i === null ? list('proj').length : AREAS[i].tips.length; view.querySelector('.more span').textContent = (i === null ? UI.detailAll : count > 1 ? UI.detail : UI.detailOne).replace('#', count);
  web.cats.forEach(c => c.i === i ? c.el.setAttribute('aria-current', 'true') : c.el.removeAttribute('aria-current'));
  view.querySelectorAll('.chapter').forEach((c, k) => { c.hidden = i !== null && k !== i; });
  document.title = (i === null ? '' : AREAS[i].name + ' | ') + GROUPS.proj.title + ' | ' + SITE.name;
  if (!same) web.clock = 0; if (!same && !now) { web.el.querySelector('.sr').textContent = i === null ? UI.allBuilds : `${AREAS[i].name}, ${builds(AREAS[i].tips.length)}`; web.busy = 1.1; web.clock = 0; scrollTo({top: 0, behavior: 'auto'}); }
  measure(); if (now || calm.matches) { web.zoom = i === null ? 0 : 1; web.cats.forEach(c => { c.o = c.i === i ? 1 : 0; c.h = i !== null && c.i !== i ? 1 : 0; }); web.cats.forEach(c => c.arms.forEach(a => { a.set = false; })); }
}
function measure() {
  if (!web) return; const small = web.small = W <= 1000, el = web.el, css = getComputedStyle(document.documentElement), v = n => parseFloat(css.getPropertyValue(n)), n = v('--cols'), gut = v('--gut'), pad = v('--pad');
  const r0 = el.getBoundingClientRect(), w = r0.width, cw = (w - 2 * pad - (n - 1) * gut) / n, u = x => Math.round(x / 7) * 7, dn = x => Math.floor(x / 7) * 7, span = small ? n / 4 : 1;
  const from = c => pad + c * span * (cw + gut), to = c => from(c) + span * cw + (span - 1) * gut;
  const N = web.cats.length, box = e => { const q = document.createRange(); q.selectNodeContents(e); const z = q.getBoundingClientRect(); return [z.width, e.offsetHeight]; };
  el.style.setProperty('--nw', (small ? Math.min(to(2) - from(0), 231) - 21 : Math.max(to(1) - from(0) + gut, 196)) + 'px');
  web.cats.forEach(c => { [c.nw, c.nh] = box(c.el.querySelector('b')); c.bh = c.el.offsetHeight; });
  const cat = web.cat === null ? web.last : web.cat; web.last = cat; const C = web.cats[cat], m = C.arms.length;
  /* level 2, the left column: the thesis takes the place of the intro */
  const intro = el.querySelector('.intro'), it = intro.offsetTop; web.whys.forEach(p => { p.style.top = u(it - 4) + 'px'; p.style.width = to(3) - from(0) + 'px'; p.style.display = small ? 'none' : ''; });
  let h;
  if (!small) { el.style.height = ''; h = el.getBoundingClientRect().height;
    web.R1 = clamp(Math.min(h * .106, w * .066), 56, 104); web.R2 = web.R1; web.p1 = [(from(7) + to(7)) / 2, u(h * .47)];
    const a0 = 28, a1 = h - 28; web.cats.forEach((c, i) => { const [col, y, dock] = SLOTS[N][i], gap = 17, x = Math.min(from(col), w - pad - c.nw), yy = u(a0 + y * (a1 - a0 - c.bh)); c.n1 = [x, yy];
      c.e1 = dock === 'e' ? [x + c.nw + gap, yy + c.nh / 2] : dock === 'w' ? [x - gap, yy + c.nh / 2] : dock === 's' ? [x + Math.min(c.nw / 2, 70), yy + c.bh + gap - 3] : [x + Math.min(c.nw / 2, 70), yy - gap + 3];
      c.a1 = {e: Math.PI, w: 0, s: -Math.PI / 2, n: Math.PI / 2}[dock]; });
    /* level 2: the view travels towards the name, so the ball ends up on the opposite side and the arm keeps its direction */
    const right = C.e1[0] > web.p1[0], up = clamp((C.e1[1] - web.p1[1]) / (h * .42), -1, 1), mid = h * .47, t0 = 28, t1 = h - 35;
    const big = m <= 3, S = big ? Math.min(dn((t1 - t0 - (m - 1) * 35) / m), dn((to(9) - from(8)) * (m > 1 ? .7 : 1))) : dn(Math.min(cw, (t1 - t0 - (m - 1) * 28) / m)), px = right ? to(9) - S : from(6);
    C.p2 = [right ? (from(4) + to(5)) / 2 : to(11) - web.R2, u(mid - (Math.abs(up) < .3 ? -.55 : up) * h * .2)];
    const cy = mid + up * h * .1, pitch = u(Math.min(big ? S + 63 : S + 77, (t1 - t0 - S) / Math.max(m - 1, 1))), y0 = u(clamp(cy - ((m - 1) * pitch) / 2, t0 + S / 2, t1 - S / 2 - (m - 1) * pitch) - S / 2) + S / 2;
    const ey = y0 + ((m - 1) * pitch) / 2, nx = right ? from(6) + gut : from(8) + gut;
    C.S = S; C.side = right ? 1 : -1; C.e2 = [right ? Math.max(nx + C.nw - 14, from(7)) : nx - 7, ey]; C.a2 = right ? 0 : Math.PI; C.n2 = [nx, up > .25 ? ey + 21 : ey - 21 - C.nh];
    C.e3 = m < 2 ? [right ? px + 3 : px + S - 3, ey] : null; C.a3 = C.a2;
    C.arms.forEach((a, k) => { a.hx = px + S / 2; a.hy = y0 + k * pitch; a.el.classList.remove('under'); a.el.style.setProperty('--s', S + 'px'); a.el.style.setProperty('--tl', (right ? from(10) : from(4)) - px + 'px'); a.el.style.setProperty('--tw', right ? to(11) - from(10) + 'px' : to(5) - from(4) + 'px'); });
  } else {
    const top = u(intro.offsetTop + intro.offsetHeight + 28), H1 = Math.max(innerHeight - r0.top - scrollY - 84, 77 * N + top), sum = web.cats.reduce((s, c) => s + c.bh, 0), gapY = dn(clamp((H1 - top - sum) / N, 14, 42)), R = web.R1 = W <= 800 ? 40 : 56; web.R2 = R * .8;
    let run = top; web.cats.forEach(c => { const yy = run; run += c.bh + gapY; c.n1 = [from(0), yy]; c.e1 = [from(0) + c.nw + 14, yy + c.nh / 2]; c.a1 = Math.PI; });
    web.p1 = [to(3) - R, (top + run - gapY) / 2];
    const ny = u(intro.offsetTop), ty = ny + C.nh + 21, big = m <= 2, S = big ? dn(W <= 800 ? to(2) - from(1) : 203) : dn(Math.min(span * cw, 105)), y0 = ty + u(web.R2 * 1.45 + 17);
    C.S = S; C.side = 1; C.p2 = [to(3) - web.R2 * 1.15, ty + 7]; C.n2 = [from(0), ny]; C.e2 = [from(0) + 14, ty + 42]; C.a2 = Math.PI / 2;
    C.arms.forEach(a => { a.el.style.setProperty('--s', S + 'px'); a.el.style.setProperty('--tl', from(2) - from(1) + 'px'); a.el.style.setProperty('--tw', (big ? to(3) - from(1) : to(3) - from(2)) + 'px'); });
    let end = y0; C.arms.forEach(a => { a.el.classList.toggle('under', big); const text = a.el.lastElementChild.offsetHeight; a.hx = from(1) + S / 2; a.hy = end + S / 2; end = u(end + (big ? S + text + 42 : Math.max(S, text) + 28)); });
    C.e3 = m < 2 ? [C.arms[0].hx, C.arms[0].hy - S / 2 + 3] : null; C.a3 = Math.PI / 2;                                    // on a phone the ball is above the picture: in by the top
    h = web.cat === null ? run - gapY + 91 : end + 84; el.style.height = u(h) + 'px';
  }
  web.p2 = C.p2; web.w = w; web.h = h; web.left = r0.left; web.top = r0.top + scrollY;
  web.cats.forEach(c => c.arms.forEach(a => { if (!a.hx) { a.hx = C.arms[0].hx; a.hy = C.arms[0].hy; } if (!a.set) { a.x = a.hx; a.y = a.hy; a.set = true; } }));
  home();
}
const home = () => { const z = io(web.zoom), s = web.was ? io(clamp(web.clock / ZOOM, 0, 1)) : 1, q = web.was || web.p2, X = mix(q[0], web.p2[0], s), Y = mix(q[1], web.p2[1], s); web.cx = mix(web.p1[0], X, z); web.cy = mix(web.p1[1], Y, z); web.R = mix(web.R1, web.R2, z); };
const rest = () => web ? mix(web.R, R0, web.tr) : R0;
const settle = c => c.arms.forEach(a => { a.x = a.hx + (calm.matches ? 0 : Math.sin(t * .5 + a.k * 1.7)); a.y = a.hy + (calm.matches ? 0 : Math.sin(t * .43 + a.k * 2.3)); });
function arms(dt) {
  if (!web) return; const still = calm.matches, y = web.top - scrollY, full = H * (web.small ? .3 : .36), body = y + web.cy, tall = web.small && web.cat !== null;
  const from = tall ? H * .42 : Math.min(H * (web.small ? .22 : .31), web.top + web.cy - 20), goal = clamp((from - (tall ? y + web.h : body)) / full, 0, 1);      // on a phone a category is taller than the screen: wait for its end
  if (web.m === null) web.m = goal; else web.m = still ? Math.round(goal) : Math.abs(goal - web.m) < .002 ? goal : web.m + clamp((goal - web.m) * 14, -2.5, 2.5) * dt;
  web.tr = ease(clamp((web.m - .38) / .62, 0, 1)); if (web.y !== null && !drag && !open) b.y += (y - web.y) * (1 - web.tr); web.y = y; if (web.m > 0 && !open && !drag) b.y = Math.max(b.y, -2.2 * web.R);
  const on = !open && web.m < .5, holding = performance.now() < web.hold; web.on = on; if (!holding) web.clock += dt;
  const go1 = (v, goal) => goal > v ? Math.min(goal, v + dt / ZOOM) : Math.max(goal, v - dt / ZOOM);
  web.zoom = go1(web.zoom, web.cat === null ? 0 : 1); const px = web.cx, py = web.cy; home(); if (web.told !== inside2()) { web.told = inside2(); named(); ball.classList.toggle('back', web.told); } web.vx = web.busy > 0 && dt ? (web.cx - px) / dt : 0; web.vy = web.busy > 0 && dt ? (web.cy - py) / dt : 0;
  if (still && on) { b.x = web.left + web.cx; b.y = y + web.cy; b.r = web.R; b.vx = b.vy = 0; }
  const bx = b.x - web.left, by = b.y - y;
  web.cats.forEach((c, i) => { c.o = go1(c.o, web.cat === i ? 1 : 0); c.h = go1(c.h, web.cat !== null && web.cat !== i ? 1 : 0); c.fat += ((c.lit ? 1 : 0) - c.fat) * Math.min(1, dt * 9);
    if (!still) { const kk = 46 + i * 7, lim = web.small ? 16 : 46, v = Math.hypot(b.vx, b.vy) || 1, f = -Math.min(v * .075, lim) / v; c.lx ??= 0; c.ly ??= 0; c.ux ??= 0; c.uy ??= 0; c.ux += (kk * (b.vx * f - c.lx) - 6.5 * c.ux) * dt; c.uy += (kk * (b.vy * f - c.ly) - 6.5 * c.uy) * dt; c.lx += c.ux * dt; c.ly += c.uy * dt; }
    if (still) c.g = on ? 1 : 0; else if (web.m > 0 && !open) { c.g += (1 - ease(clamp(web.m / .5, 0, 1)) - c.g) * Math.min(1, dt * 20); c.vg = 0; c.wait = 0; } else { const near = Math.hypot(bx - web.cx, by - web.cy) < web.R * 2.2 || c.g > .3, want = on && near && !holding; c.wait = want ? (c.wait ?? i * .06) - dt : undefined; const goal = want && c.wait <= 0 ? 1 : 0;
      c.vg += ((goal ? 26 : 60) * (goal - c.g) - (goal ? 8.5 : 15) * c.vg) * dt; c.g = clamp(c.g + c.vg * dt, 0, 1.06); }
    settle(c); });
}
const SEG = 40;
/* a curve from p (leaving at angle a) to q (arriving at angle z); lag bends its first half, wave makes it sway */
const cubic = (p, a, q, z, l1, l2, n, wave, ph, lag = [0, 0]) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), c1 = [p[0] + Math.cos(a) * L * l1 + lag[0], p[1] + Math.sin(a) * L * l1 + lag[1]], c2 = [q[0] - Math.cos(z) * L * l2 + lag[0] * .35, q[1] - Math.sin(z) * L * l2 + lag[1] * .35], out = [];
  for (let i = 0; i <= n; i++) { const s = i / n, k = 1 - s, f = j => k * k * k * p[j] + 3 * k * k * s * c1[j] + 3 * k * s * s * c2[j] + s * s * s * q[j], d = j => 3 * k * k * (c1[j] - p[j]) + 6 * k * s * (c2[j] - c1[j]) + 3 * s * s * (q[j] - c2[j]), dx = d(0), dy = d(1), m = Math.hypot(dx, dy) || 1, u = wave * Math.sin(Math.PI * s) ** 2 * Math.sin(t * 1.05 - s * 4.5 + ph); out.push([f(0) - dy / m * u, f(1) + dx / m * u, s]); } return out; };
/* an arm beyond the body: a ribbon whose half width is the fourth number of each point */
const ribbon = pts => { const M = pts.length - 1; let l = '', m = '';
  for (let j = 0; j <= M; j++) { const [x, y, , w] = pts[j], A = pts[Math.max(j - 1, 0)], Q = pts[Math.min(j + 1, M)], dx = Q[0] - A[0], dy = Q[1] - A[1], n = Math.hypot(dx, dy) || 1, ox = -dy / n * w, oy = dx / n * w;
    l += (j ? 'L' : 'M') + (x + ox).toFixed(1) + ' ' + (y + oy).toFixed(1); m = (j === M ? `A${w.toFixed(1)} ${w.toFixed(1)} 0 0 0 ` : 'L') + (x - ox).toFixed(1) + ' ' + (y - oy).toFixed(1) + m; }
  return l + m + 'Z'; };
/* the skin: ball and arms as one surface. For each point around the ball, the distance to every part is melted into a single
   value, and the outline is where that value is zero. Further out the melting fades, so the skin runs exactly into the ribbons */
const GN = 76; const soft = new Float32Array(GN * GN), least = new Float32Array(GN * GN), melt = new Float64Array(GN * GN), slim = new Float32Array(GN * GN), best = new Float32Array(GN * GN), mark = new Int8Array(GN * GN), touched = new Int32Array(GN * GN), grid = new Float32Array(GN * GN), nextE = new Int32Array(GN * GN * 2), ex = new Float32Array(GN * GN * 2), ey = new Float32Array(GN * GN * 2);
const CASES = [[], [3, 0], [0, 1], [3, 1], [1, 2], [3, 0, 1, 2], [0, 2], [3, 2], [2, 3], [2, 0], [0, 1, 2, 3], [2, 1], [1, 3], [1, 0], [0, 3], []];   // sides: 0 top, 1 right, 2 bottom, 3 left; the inside stays on the left
function skinOf(B, r, limbs) {
  const half = r * 3.1, h = 2 * half / (GN - 1), x0 = B[0] - half, y0 = B[1] - half, K = r * .085, m3c = modes[1].c, m3s = modes[1].s, m4c = modes[2].c, m4s = modes[2].s, a = mat[0], c = mat[1], d = mat[2], det = a * d - c * c || 1;
  for (let j = 0, i = 0; j < GN; j++) for (let e = 0; e < GN; e++, i++) {
    const X = e * h - half, Y = j * h - half, D = Math.sqrt(X * X + Y * Y) || .01, ux = (d * X - c * Y) / det, uy = (a * Y - c * X) / det, U = Math.sqrt(ux * ux + uy * uy) || .01, C = ux / U, S = uy / U;
    const rr = r * (1 + m3c * (4 * C * C * C - 3 * C) + m3s * (3 * S - 4 * S * S * S) + m4c * (8 * C * C * (C * C - 1) + 1) + m4s * 4 * S * C * (2 * C * C - 1)), body = D * (1 - rr / U);
    const fade = Math.min(1, Math.max(0, (D / r - 1.7) / 1.25)), k = K * (1 - fade * fade * (3 - 2 * fade)) + .6;
    soft[i] = k; least[i] = body; melt[i] = body < k * 9 ? Math.exp(-body / k) : 0; slim[i] = 3.5 * Math.min(1, Math.max(0, (D / r - 2.2) / .7)); mark[i] = -1;
  }
  /* each arm only touches the points around it */
  const reach = Math.max(K * 7, h * 2);
  for (let n = 0; n < limbs.length; n++) { const l = limbs[n], M = l.length - 1; let count = 0;
    for (let s = 0; s < M; s += 2) { const p = l[s], q = l[Math.min(s + 2, M)], w = Math.max(p[3], q[3]) + reach, px = p[0] - x0, py = p[1] - y0, qx = q[0] - x0, qy = q[1] - y0;
      const e0 = Math.max(0, Math.ceil((Math.min(px, qx) - w) / h)), e1 = Math.min(GN - 1, Math.floor((Math.max(px, qx) + w) / h)), j0 = Math.max(0, Math.ceil((Math.min(py, qy) - w) / h)), j1 = Math.min(GN - 1, Math.floor((Math.max(py, qy) + w) / h)); if (e0 > e1 || j0 > j1) continue;
      const dx = qx - px, dy = qy - py, inv = 1 / (dx * dx + dy * dy || 1), pw = p[3], dw = q[3] - pw;
      for (let j = j0; j <= j1; j++) for (let e = e0, i = j * GN + e0; e <= e1; e++, i++) { const vx = e * h - px, vy = j * h - py; let u = (vx * dx + vy * dy) * inv; u = u < 0 ? 0 : u > 1 ? 1 : u; const wx = vx - dx * u, wy = vy - dy * u, g = Math.sqrt(wx * wx + wy * wy) - pw - dw * u;
        if (mark[i] !== n) { mark[i] = n; best[i] = g; touched[count++] = i; } else if (g < best[i]) best[i] = g; } }
    for (let z = 0; z < count; z++) { const i = touched[z], g = best[i] + slim[i], k = soft[i]; if (g < least[i]) least[i] = g; if (g < k * 9) melt[i] += Math.exp(-g / k); } }
  for (let j = 0, i = 0; j < GN; j++) for (let e = 0; e < GN; e++, i++) grid[i] = !j || !e || j === GN - 1 || e === GN - 1 ? Math.max(least[i], .5) : melt[i] > 1e-3 ? -soft[i] * Math.log(melt[i]) : least[i];
  nextE.fill(-1); const starts = [];
  const cross = (i, side) => { const p = side === 2 ? i + GN : side === 1 ? i + 1 : i, across = side === 0 || side === 2, q = across ? p + 1 : p + GN, id = p * 2 + (across ? 0 : 1), s = grid[p] / (grid[p] - grid[q]), cx = p % GN, cy = (p / GN) | 0; ex[id] = x0 + (cx + (across ? s : 0)) * h; ey[id] = y0 + (cy + (across ? 0 : s)) * h; return id; };
  for (let j = 0; j < GN - 1; j++) for (let e = 0; e < GN - 1; e++) { const i = j * GN + e, n = (grid[i] < 0 ? 1 : 0) | (grid[i + 1] < 0 ? 2 : 0) | (grid[i + GN + 1] < 0 ? 4 : 0) | (grid[i + GN] < 0 ? 8 : 0), L = CASES[n]; for (let s = 0; s < L.length; s += 2) { const A = cross(i, L[s]); nextE[A] = cross(i, L[s + 1]); starts.push(A); } }
  let out = ''; for (const s of starts) { if (nextE[s] < 0) continue; let i = s; const L = []; while (i >= 0 && nextE[i] >= 0) { L.push(i); const n = nextE[i]; nextE[i] = -1; i = n; }
    const P = L.map((i, j) => { const a = L[(j || L.length) - 1], c = L[(j + 1) % L.length]; return [(ex[a] + 2 * ex[i] + ex[c]) / 4, (ey[a] + 2 * ey[i] + ey[c]) / 4]; });      // evens out the steps of the grid
    P.forEach((p, j) => { const q = P[(j + 1) % P.length], m = ((p[0] + q[0]) / 2).toFixed(1) + ' ' + ((p[1] + q[1]) / 2).toFixed(1); out += j ? 'Q' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' ' + m : 'M' + m; if (j === P.length - 1) out += 'Q' + P[0][0].toFixed(1) + ' ' + P[0][1].toFixed(1) + ' ' + ((P[0][0] + P[1 % P.length][0]) / 2).toFixed(1) + ' ' + ((P[0][1] + P[1 % P.length][1]) / 2).toFixed(1) + 'Z'; }); }
  return out;
}
const SWIRL = .7;
function drawArms() {
  if (!web) return; const y = web.top - scrollY, B = [b.x - web.left, b.y - y], r = Math.min(b.r, web.R * 1.15), sm = web.small, calmly = calm.matches, limbs = []; let alive = false;
  web.cats.forEach((c, i) => {
    const g = clamp(c.g, 0, 1), o = io(c.o), hid = io(c.h), vis = ease(clamp((c.g - .6) / .4, 0, 1)), n = c.arms.length;
    if (g < .02) { c.el.style.visibility = 'hidden'; c.arms.forEach(a => { a.path.setAttribute('d', ''); a.el.style.visibility = 'hidden'; }); return; }                     // scrolled away: only the ball is left
    alive = true;
    /* where the arm ends, seen from the centre of the view: it turns and stretches from one level to the other */
    const P2 = c.p2 || web.p2, e1 = [c.e1[0] - web.p1[0], c.e1[1] - web.p1[1]], e2 = c.e2 ? [c.e2[0] - P2[0], c.e2[1] - P2[1]] : e1, q = sweep(Math.atan2(e1[1], e1[0]), Math.atan2(e2[1], e2[0]), o), len = mix(Math.hypot(...e1), Math.hypot(...e2), o);
    const one = n < 2 && c.e3, e3 = one ? [c.e3[0] - P2[0], c.e3[1] - P2[1]] : e2, q3 = one ? sweep(Math.atan2(e1[1], e1[0]), Math.atan2(e3[1], e3[0]), o) : q, len3 = one ? mix(Math.hypot(...e1), Math.hypot(...e3), o) : len;
    const F = [web.cx + Math.cos(q3) * len3 + (one ? (c.arms[0].x - c.arms[0].hx) * o : 0), web.cy + Math.sin(q3) * len3 + (one ? (c.arms[0].y - c.arms[0].hy) * o : 0)], keep = g * (1 - hid), E = [mix(B[0], F[0], keep), mix(B[1], F[1], keep)], far = Math.hypot(E[0] - B[0], E[1] - B[1]);
    const aim = Math.atan2(E[1] - B[1], E[0] - B[0]); let da = sm ? sweep(aim + turn(Math.PI - aim) * .45, Math.PI, o) : aim + SWIRL * (1 - o), aa = sm ? sweep(c.a1, c.a2 ?? c.a1, o) : sweep(sweep(aim - SWIRL * .9, c.a1, .45), c.a2 ?? c.a1, o), l1 = sm ? mix(.5, .8, o) : mix(.46, .42, o), l2 = sm ? mix(.5, 42 / Math.max(far, 42), o) : mix(.4, .5, o);
    /* with a single build: both ends lean to the same side of the straight line, and the handles stop short of where they would meet, so the curve can only bend one way */
    const calmer = one ? ease(clamp(c.o * 1.8, 0, 1)) : 0;
    if (calmer) { const d0 = sm ? turn(Math.PI - aim) * .45 : SWIRL, z0 = sm ? turn(c.a1 - aim) : turn(sweep(aim - SWIRL * .9, c.a1, .45) - aim), z1 = clamp(turn(c.a3 - aim), -1.35, 1.35), d1 = -z1 * (sm ? .3 : .6), all = Math.sin(Math.abs(z1) + Math.abs(d1)), flat = Math.abs(z1) < .02;
      da = aim + mix(d0, d1, calmer); aa = aim + mix(z0, z1, calmer); l1 = mix(sm ? .5 : .46, flat ? .4 : .6 * Math.sin(Math.abs(z1)) / all, calmer); l2 = mix(sm ? .5 : .4, flat ? .25 : (sm ? .85 : .6) * Math.sin(Math.abs(d1)) / all, calmer); }
    const lag = calmly ? [0, 0] : [(c.lx || 0) * (1 - o * .4) * (1 - calmer * .8), (c.ly || 0) * (1 - o * .4) * (1 - calmer * .8)], trunk = cubic(B, da, E, aa, l1, l2, SEG, (calmly ? 0 : sm ? 3 : 8) * keep * (1 - o * .5) * (1 - calmer * .7), i * 1.3, lag);
    /* thick where it leaves the ball, a fine tip at the end */
    const thin = 1 - hid * .35, end = mix(mix(sm ? 1.3 : 1.7, sm ? 4 : 6.5, o) + c.fat * 1.6, r * .13, Math.min(1, hid * 1.6)), base = (r * mix(sm ? .18 : .145, .2, o) + c.fat * 3) * thin;
    const pace = mix(1.15, n < 2 ? 1.5 : 1.9, o), fine = sm ? 1.6 : 2, low = n < 2 ? mix(end, fine, o) : end;
    const width = s => low + (base - low) * Math.pow(1 - s, pace); trunk.forEach(p => { p[3] = width(p[2]); }); limbs.push(trunk);
    c.arms.forEach((a, k) => {
      const S = c.S || 84, side = sm ? 1 : c.side || 1, grown = io(clamp((c.o - .42 - k * .05) / (.58 - (n - 1) * .05), 0, 1)) * ease(clamp((g - .4) / .6, 0, 1)), dock = [a.x - side * (S / 2 - 3), a.y]; let tip = E;
      if (grown > .01 && !one) { const gap = Math.hypot(dock[0] - E[0], dock[1] - E[1]), whole = cubic(E, aa, dock, side > 0 ? 0 : Math.PI, .5, sm ? .35 : .5, SEG, (calmly ? 0 : sm ? 1.5 : 3) * clamp(gap / 160 - .25, 0, 1), k * 1.9 + i), at = grown * SEG, full = Math.floor(at), twig = whole.slice(1, full + 1);   // a branch grows along its own path
        if (full < SEG) twig.push([mix(whole[full][0], whole[full + 1][0], at - full), mix(whole[full][1], whole[full + 1][1], at - full), at / SEG]);
        twig.forEach(p => { p[3] = mix(end, fine, ease(p[2])); }); tip = twig[twig.length - 1]; a.path.setAttribute('d', ribbon(trunk.concat(twig))); }
      else a.path.setAttribute('d', k ? '' : ribbon(trunk));
      const pop = ease(clamp((grown - .35) / .65, 0, 1)) * vis, size = mix(.25, 1, pop); a.el.style.opacity = pop; a.el.style.visibility = pop > .01 ? 'visible' : 'hidden'; a.el.style.pointerEvents = pop > .6 ? '' : 'none';
      if (one) { const reach = (S / 2 - 3) * size; a.el.style.transform = `translate(${(E[0] + Math.cos(c.a3) * reach).toFixed(2)}px,${(E[1] + Math.sin(c.a3) * reach).toFixed(2)}px) scale(${size.toFixed(4)})`; return; }      // the picture hangs on the end of the arm
      a.el.style.transform = `translate(${(mix(tip[0] + side * S * size / 2, a.x, pop)).toFixed(2)}px,${mix(tip[1], a.y, pop).toFixed(2)}px) scale(${size.toFixed(4)})`; });
    /* the name rides on the end of its arm; the others slide out of view with the camera and fade */
    const zoom = 1 + hid * .3, o1 = [c.n1[0] - c.e1[0], c.n1[1] - c.e1[1]], o2 = c.n2 ? [c.n2[0] - c.e2[0], c.n2[1] - c.e2[1]] : o1, X = web.cx + Math.cos(q) * len * zoom + mix(o1[0], o2[0], o), Y = web.cy + Math.sin(q) * len * zoom + mix(o1[1], o2[1], o);
    const op = vis * clamp(1 - hid * 2.4, 0, 1); c.el.style.opacity = op; c.el.style.visibility = op > .01 ? 'visible' : 'hidden'; c.el.style.transform = `translate(${X.toFixed(2)}px,${Y.toFixed(2)}px)`;
    c.el.lastElementChild.style.opacity = clamp(1 - o * 4, 0, 1); c.el.querySelector('i').style.opacity = clamp(1 - o * 4, 0, 1);
  });
  web.body.setAttribute('d', alive || (web.on && !open) ? skinOf(B, r, limbs) : '');
}
const place = (x, y) => { const m = R1 + 14; spot = {x: clamp(x, Math.min(m, W / 2), Math.max(W - m, W / 2)), y: clamp(y, Math.min(m, H / 2), Math.max(H - m, H / 2))}; };
/* push the shape: angle, strength of the oval, strength of the finer lobes */
function kick(a, oval, fine = oval * .22) {
  if (calm.matches) return;
  modes.forEach((m, i) => { const f = (i ? fine * (i > 1 ? .6 : 1) : oval) * Math.sqrt(m.k); m.vc += f * Math.cos(m.n * a); m.vs += f * Math.sin(m.n * a); });
}
const inside2 = () => !!web && web.on && web.cat !== null;                                // inside a category, the ball leads back to all of them
const named = () => toggle.setAttribute('aria-label', open ? UI.close : inside2() ? UI.back : UI.open);
function show(how) {
  if (open) return; open = true; phase = 'swell'; opened = performance.now(); place(b.x, b.y); ball.classList.add('open'); menu.inert = false;
  toggle.setAttribute('aria-expanded', 'true'); named();
  kick((Math.random() - .5) * .5, .09, .014);
  if (how === 'keys') links[0].focus();
}
function close(refocus) {
  if (!open) return; open = false; phase = 'shrink'; ay = clamp(b.y, edge(), H - edge()); ball.classList.remove('open', 'aim');
  if (menu.contains(document.activeElement)) refocus = true;
  menu.inert = true; toggle.setAttribute('aria-expanded', 'false'); named();
  if (refocus) toggle.focus({preventScroll: true});
}
function wall(a, speed) { const f = Math.min(speed / 2600, .42); kick(a + Math.PI / 2, f, f * .4); }   // flattens against the wall
function step(dt) {
  t += dt; const still = calm.matches; give *= Math.exp(-dt * 4.5); calmFor = Math.max(0, calmFor - dt / 1.4);
  /* size */
  if (still) { b.r += ((open ? R1 : rest()) - b.r) * Math.min(1, dt * 22); }
  else if (phase === 'swell') { b.vr += (120 * (R1 - b.r) - 19 * b.vr) * dt; b.r = Math.max(b.r + b.vr * dt, 2); }
  else if (phase === 'shrink') { const size = rest(); b.r += (size * .93 - b.r) * Math.min(1, dt * 10); if (b.r < size * 1.01) { phase = 'ring'; b.vr = 0; } }
  else if (web && web.m > 0 && web.m < 1) { b.r += (rest() - b.r) * Math.min(1, dt * 22); b.vr = 0; }
  else { const size = rest(); let l = Math.log(b.r / size), v = b.vr; v += (-62 * l - 10 * v) * dt; l += v * dt; b.r = size * Math.exp(l); b.vr = v; }   // rings around its resting size
  /* place */
  let tx, ty, k, d;
  if (drag) { tx = drag.x - drag.dx; ty = drag.y - drag.dy; k = 300; d = 19;
    if (web && web.on && !open) { const X = web.left + web.cx, Y = web.top - scrollY + web.cy, m = Math.hypot(tx - X, ty - Y) || 1, L = web.small ? 64 : web.cat === null ? 150 : 84, f = L * (1 - Math.exp(-m / L)) / m; tx = X + (tx - X) * f; ty = Y + (ty - Y) * f; k = 190; d = 17; } }
  else if (open) { tx = spot.x + 5 * Math.sin(t * .9); ty = spot.y + 7 * Math.sin(t * .7) + give * .5; k = 13; d = 5.6; }
  else {
    const w = 1 - Math.min(1, free / .8); free = Math.max(0, free - dt);
    tx = zone.x; ty = here ? ay : zone.y;
    if (!still) { tx += zone.ax * Math.sin(t * .27) + zone.ax * .25 * Math.sin(t * .71 + 2); ty += zone.ay * Math.sin(t * .39 + 1.3) + zone.ay * .3 * Math.sin(t * .93); }
    ty = clamp(ty, edge(), H - edge()) + give;
    if (mouse && !still) { const mx = mouse.x - b.x, my = mouse.y - b.y, q = Math.hypot(mx, my), n = clamp(1 - (q - b.r) / (R0 * 4), 0, 1); tx += mx * .5 * n; ty += my * .5 * n; }   // leans towards the cursor
    const s = ease(calmFor); k = (8.2 + 30 * s) * w; d = .5 + (1.2 + 9.5 * s) * w;
    if (web && web.m > 0 && web.m < 1 && !still) { tx = mix(web.left + web.cx, tx, web.tr); ty = mix(Math.max(web.top - scrollY + web.cy, -2.2 * web.R), ty, web.tr); k = 260; d = 32; }
    else if (web && web.on) { tx = web.left + web.cx + (still ? 0 : 9 * Math.sin(t * .37)); ty = web.top - scrollY + web.cy + (still ? 0 : 8 * Math.sin(t * .29 + 1)); k = (web.busy > 0 ? 90 : 62) * w; d = .5 + (web.busy > 0 ? 15 : 6.2) * w; }
  }
  if (still) { d = 2 * Math.sqrt(k); }
  const lead = web && web.on && !drag && !open ? web : null, ax = k * (tx - b.x) - d * (b.vx - (lead?.vx || 0)), a_y = k * (ty - b.y) - d * (b.vy - (lead?.vy || 0));   // during a change of level the ball keeps pace with its arm
  b.vx += ax * dt; b.vy += a_y * dt; b.x += b.vx * dt; b.y += b.vy * dt;
  if (free > 0 && !open && !drag) { const r = b.r, e = .78;
    if (b.x < r && b.vx < 0) { wall(0, -b.vx); b.vx *= -e; b.x = r; } else if (b.x > W - r && b.vx > 0) { wall(0, b.vx); b.vx *= -e; b.x = W - r; }
    if (b.y < r && b.vy < 0) { wall(Math.PI / 2, -b.vy); b.vy *= -e; b.y = r; } else if (b.y > H - r && b.vy > 0) { wall(Math.PI / 2, b.vy); b.vy *= -e; b.y = H - r; }
    if (free < .8) ay = clamp(b.y, edge(), H - edge()); }
  /* shape: its own speed stretches it, then every wobble rings out by itself */
  const v = Math.hypot(b.vx, b.vy), a = Math.atan2(b.vy, b.vx), pull = still ? 0 : Math.min(v / (open ? 3600 : drag ? 3000 : 1500), web && web.m < 1 ? (web.busy > 0 ? .08 : .13) : .3);
  const idle = still ? 0 : .013;
  modes.forEach((m, i) => {
    const g = i ? 0 : pull, live = i ? idle * .45 : idle, bc = g * Math.cos(2 * a) + live * Math.sin(t * (1.1 + i * .37) + i), bs = g * Math.sin(2 * a) + live * Math.sin(t * (.83 + i * .41) + 4 + i);
    m.vc += (m.k * (bc - m.c) - m.d * m.vc) * dt; m.vs += (m.k * (bs - m.s) - m.d * m.vs) * dt; m.c += m.vc * dt; m.s += m.vs * dt;
    const q = Math.hypot(m.c, m.s), lim = i ? .07 : .4; if (q > lim) { m.c *= lim / q; m.s *= lim / q; }
  });
}
const N = 128, ring = Array.from({length: N}, (_, i) => [Math.cos(i * TAU / N), Math.sin(i * TAU / N), i * TAU / N]);
let mat = [1, 0, 1], shape = [];
function draw() {
  const [o, m3, m4] = modes, q = Math.hypot(o.c, o.s), th = Math.atan2(o.s, o.c) / 2, s1 = 1 + q, s2 = 1 / s1, C = Math.cos(th), S = Math.sin(th);
  const xx = s1 * C * C + s2 * S * S, xy = (s1 - s2) * C * S, yy = s1 * S * S + s2 * C * C; mat = [xx, xy, yy];        // keeps its area while it stretches
  let p = ''; shape = [];
  for (const [c, s, w] of ring) { const r = b.r * (1 + m3.c * Math.cos(3 * w) + m3.s * Math.sin(3 * w) + m4.c * Math.cos(4 * w) + m4.s * Math.sin(4 * w));
    const X = r * (xx * c + xy * s), Y = r * (xy * c + yy * s); shape.push([X, Y]); p += (p ? 'L' : 'M') + X.toFixed(2) + ' ' + Y.toFixed(2); }
  skin.setAttribute('d', p + 'Z'); const inPage = !!web && web.on && !open && performance.now() >= web.hold; skin.style.visibility = inPage ? 'hidden' : '';
    ball.style.transform = `translate(${b.x}px,${b.y}px)`;
  const hitR = Math.max(b.r, 23); toggle.style.width = toggle.style.height = 2 * hitR + 'px';
  const f = b.r / R1, g = (b.r - rest()) / (R1 - rest()), op = Math.min(words, clamp((g - .45) / .4, 0, 1)), gap = R1 * (W <= 800 ? .25 : .205);
  links.forEach((a, i) => { const y = (i - 1.5) * gap * f;                                                             // the words ride the shape without being distorted
    a.style.opacity = op; a.style.transform = `translate(${xy * y - a.half[0]}px,${yy * y - a.half[1]}px) scale(${clamp(f, .01, 1.12)})`; });
}
let prev = 0, words = 0;
function frame(ms) { const dt = Math.min((ms - prev) / 1000 || 0, .034); prev = ms; words = clamp(words + (open ? dt / .22 : -dt / .09), 0, 1); for (let i = 0; i < 5; i++) { arms(dt / 5); step(dt / 5); } draw(); drawArms(); if (window.__stop && web && web.clock >= window.__stop) { window.__stopped = true; return; } requestAnimationFrame(frame); }

/* scrolling: in the octopus the ball is part of the page and moves with it. Elsewhere it keeps its place on the screen:
   it gives a little while the page really moves, then eases back. A page that cannot move leaves it alone */
let give = 0, calmFor = 0;
function carry(d) { if (calm.matches || drag || !d) return;
  if (web && web.m < 1 && !open) return;
  give = clamp(give - clamp(d, -120, 120) * .5, -90, 90); calmFor = 1; }
const pageY = () => clamp(scrollY, 0, Math.max(0, document.documentElement.scrollHeight - innerHeight));                  // without the elastic overshoot of Safari
addEventListener('scroll', () => { const y = pageY(), d = y - lastY; lastY = y; carry(d); }, {passive: true});

/* click, drag, throw, and small ripples when the cursor brushes it */
let moved = false, trail = [], down = null, inside = false;
ball.addEventListener('pointerdown', e => { stopIntro(); if (e.button) return; moved = false; down = {id: e.pointerId, x: e.clientX, y: e.clientY}; trail = [[e.timeStamp, e.clientX, e.clientY]]; });
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { const was = mouse; mouse = {x: e.clientX, y: e.clientY}; const dx = mouse.x - b.x, dy = mouse.y - b.y, on = Math.hypot(dx, dy) < b.r;
    if (on !== inside && was && !drag) kick(Math.atan2(dy, dx), clamp(Math.hypot(mouse.x - was.x, mouse.y - was.y) / 700, .012, .07) * (open ? .5 : 1) * (on ? -1 : 1)); inside = on; }
  if (open && performance.now() - opened > 450) ball.classList.add('aim');
  if (!down || e.pointerId !== down.id) return;
  if (!moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { moved = true; try { skin.setPointerCapture(down.id); } catch {} ball.classList.add('drag'); drag = {dx: down.x - b.x, dy: down.y - b.y}; }
  if (drag) { drag.x = e.clientX; drag.y = e.clientY; trail.push([e.timeStamp, e.clientX, e.clientY]); if (trail.length > 6) trail.shift(); }
});
document.documentElement.addEventListener('pointerleave', () => { mouse = null; });
const drop = e => {
  if (!down || e.pointerId !== down.id) return; down = null; if (!drag) return; drag = null; ball.classList.remove('drag');
  const [t0, x0, y0] = trail[0], dt = Math.max(e.timeStamp - t0, 16) / 1000, rest = e.timeStamp - trail[trail.length - 1][0] > 90;
  if (open) return place(b.x, b.y);
  b.vx = rest ? 0 : clamp((e.clientX - x0) / dt, -2600, 2600); b.vy = rest ? 0 : clamp((e.clientY - y0) / dt, -2600, 2600); free = 3; if (web && web.on) { free = 0; b.vx = clamp(b.vx, -700, 700); b.vy = clamp(b.vy, -700, 700); } ay = clamp(b.y, edge(), H - edge());
};
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
ball.addEventListener('dragstart', e => e.preventDefault());
addEventListener('click', e => {
  if (moved) { moved = false; e.preventDefault(); e.stopPropagation(); return; }
  if (!ball.contains(e.target)) { if (open) close(); return; }
  const a = e.target.closest('#menu a');
  if (open && e.detail && performance.now() - opened < 400) return e.preventDefault();   // a double click must not pick a page
  if (a) { if (a.hash === '#' + here) { e.preventDefault(); close(); } return; }
  open ? close() : inside2() ? location.hash = '#proj' : show(e.detail ? 'hand' : 'keys');
}, true);
addEventListener('keydown', e => { if (e.key === 'Escape' && open) { stopIntro(); close(true); } else if (e.key === 'Escape' && web && web.cat !== null) { const c = web.cat; location.hash = '#proj'; web.cats[c].el.focus({preventScroll: true}); } else if (e.key === 'Tab') stopIntro(); });

/* first visit: it opens once by itself. Add ?intro to the address to see it again */
function stopIntro() { intro.forEach(clearTimeout); intro = []; }
let seen = false; try { seen = localStorage.getItem('ball-seen'); } catch {}
if ((!seen || /[?&]intro/.test(location.search)) && !calm.matches && !route()[0]) {
  intro = [setTimeout(() => { try { localStorage.setItem('ball-seen', 1); } catch {} show(); }, 2200), setTimeout(() => { if (!inside) close(); }, 5400)];
}
addEventListener('resize', layout);
render(); document.fonts.ready.then(layout);
b.x = zone.x + zone.ax * Math.sin(t * .27); b.y = zone.y; b.r = calm.matches ? R0 : R0 * .5;
requestAnimationFrame(ms => { prev = ms; frame(ms); });
})();
