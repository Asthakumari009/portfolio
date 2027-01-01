import { animate, stagger } from './anime.js';
import { ads, films, reels } from './data.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], A = '/story-ads/', el = (t, p = {}) => Object.assign(document.createElement(t), p);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), N = ads.length, mod = (a, n) => ((a % n) + n) % n;
const loop = (ad) => { const v = el('video', { muted: true, loop: true, playsInline: true, preload: 'none' }); v.dataset.src = `loop/${ad.id}.mp4`; v.onplaying = () => v.parentElement.classList.add('live'); return v; };
const run = (v, on) => { if (on && !calm) { if (!v.src) v.src = A + v.dataset.src; if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause(); };
const still = (ad) => el('img', { src: `${A}thumb/${ad.id}.webp`, alt: '', draggable: false });
const inView = (node, fn, o) => new IntersectionObserver(([e]) => fn(e.isIntersecting), o).observe(node);

// ---- player
const home = /Kolkata|Calcutta/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); let english = !home;
const player = $('.player'), pv = $('.player video'); let set = ads, at = 0;
function show(i) {
  at = mod(i, set.length); const x = set[at], film = set === films, reel = set === reels;
  player.classList.toggle('wide', film); pv.poster = `${A}img/${film ? 'film' : reel ? 'poster-reel' : 'poster'}-${x.id}.webp`; pv.src = `${A}video/${film ? 'film-' : reel ? 'reel-' : ''}${(english && x.en) || x.id}.mp4`; $('.tongue').hidden = !x.en; $('.tongue').textContent = english ? 'Watch in Hindi' : 'Watch in English';
  $('.who', player).textContent = film ? x.kind : reel ? `Sample reel from ${x.show}` : `Concept ad for ${x.brand}`; $('h2', player).textContent = film ? x.name : x.title; $('.about', player).textContent = x.about; pv.play().catch(() => {});
}
pv.addEventListener('loadedmetadata', () => { if (set === films) player.classList.toggle('wide', pv.videoWidth > pv.videoHeight); });
function open(list, i) { set = list; player.showModal(); show(i); if (!calm) animate(player, { opacity: [0, 1], duration: 220, ease: 'outQuad' }); }
$('.prev').onclick = () => show(at - 1); $('.next').onclick = () => show(at + 1); $('.shut').onclick = () => player.close(); $('.tongue').onclick = () => { english = !english; show(at); };
player.addEventListener('close', () => { pv.pause(); pv.removeAttribute('src'); pv.load(); });

// ---- hero: the ads ride a wide circle, like a wheel turning under the headline
const arc = $('.arc'), order = [0, 2, 3, 1, 11, 4, 5, 16, 7, 10, 18, 6, 14, 12, 9, 13, 19, 8, 17, 15, 21, 20];
const tiles = order.map((n) => { const ad = ads[n], b = el('button', { type: 'button', className: 'tile' }), v = loop(ad); b.append(still(ad), v, el('span', { textContent: ad.brand })); b.setAttribute('aria-label', `Play the ${ad.brand} concept ad`); b.onclick = () => { if (!dragged) open(ads, n); }; b.onpointerenter = (e) => { if (e.pointerType === 'mouse') over = b; }; b.onpointerleave = () => { if (over === b) over = null; }; arc.append(b); return { b, v, up: 0 }; });
let spin = 0, vel = 0, over = null, hold = null, dragged = false, heroOn = true, G = {}; const rise = { k: calm ? 1 : 0 };
function sizeArc() { const w = arc.clientWidth, top = $('.hero .cta').offsetTop + $('.hero .cta').offsetHeight + 34 - arc.offsetTop, h = arc.clientHeight, room = h - top, cw = w < 760 ? clamp(Math.min(w * .44, room * .62), 118, 190) : clamp(Math.min(w * .15, room * .66), 118, 250); G = { w, h, cw, top, R: Math.max(w * 1.05, 900), step: cw + (w < 760 ? 14 : 24) }; arc.style.setProperty('--cw', `${cw}px`); }
function drawArc() {
  const total = N * G.step;
  tiles.forEach((t, i) => { const s = mod(i * G.step + spin + total / 2, total) - total / 2, a = s / G.R; t.s = s; t.up += ((over === t.b ? 1 : 0) - t.up) * .16;
    const x = Math.sin(a) * G.R, y = G.top + (1 - Math.cos(a)) * G.R - t.up * 18 + (1 - rise.k) * (G.h + Math.abs(s) * .5); t.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(a * 57.3).toFixed(2)}deg) scale(${(1 + t.up * .05).toFixed(3)})`; t.b.style.visibility = Math.abs(x) > G.w / 2 + G.cw * 1.3 ? 'hidden' : ''; });
}
const playArc = () => tiles.forEach((t) => run(t.v, heroOn && !player.open && Math.abs(t.s) < G.w / 2 + G.cw * .4));
let raf = 0, last = 0;
function tick(t) { const dt = Math.min(48, t - last); last = t; if (!hold) { const want = calm || over ? 0 : -.035; vel += (want - vel) * (1 - Math.exp(-dt / 280)); spin += vel * dt; } drawArc(); raf = heroOn && !player.open ? requestAnimationFrame(tick) : 0; }
const wake = () => { playArc(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
sizeArc(); drawArc(); new ResizeObserver(() => { sizeArc(); drawArc(); }).observe(arc); inView($('.hero'), (v) => { heroOn = v; wake(); }); setInterval(() => { if (heroOn) playArc(); }, 800); player.addEventListener('close', wake);
arc.addEventListener('pointerdown', (e) => { hold = { x: e.clientX, s: spin, lx: e.clientX, lt: performance.now() }; dragged = false; });
addEventListener('pointermove', (e) => { if (!hold) return; const d = e.clientX - hold.x; if (Math.abs(d) > 6) dragged = true; if (dragged) { const n = performance.now(); spin = hold.s + d; vel = clamp((e.clientX - hold.lx) / Math.max(8, n - hold.lt), -2.5, 2.5); hold.lx = e.clientX; hold.lt = n; } });
const drop = () => { hold = null; setTimeout(() => { dragged = false; }, 0); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
if (!calm) { animate(rise, { k: 1, duration: 1500, ease: 'outExpo', delay: 120 }); animate('.hero h1, .hero > p, .hero > .cta', { translateY: [26, 0], opacity: [0, 1], duration: 800, delay: stagger(90), ease: 'outExpo' }); }

// ---- names
$$('.belt ul').forEach((u) => ads.filter((a) => a.id !== 'mangatrai-bride').forEach((a) => u.append(el('li', { textContent: a.brand }))));

// ---- statement: the words light up as you read down the page
const say = $('.say h2'), words = []; [...say.childNodes].forEach((n) => { if (n.nodeType !== 3) return; const f = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach((w) => { if (w.trim()) { const i = el('i', { textContent: w }); words.push(i); f.append(i); } else f.append(w); }); n.replaceWith(f); });
function light() { const r = say.getBoundingClientRect(), p = calm ? 1 : clamp((innerHeight * .86 - r.top) / (r.height + innerHeight * .34), 0, 1); words.forEach((w, i) => w.classList.toggle('lit', i < p * words.length + .01)); }

// ---- hall: scrolling walks you down a corridor with the ads on its walls
const hall = $('.hall'), space = $('.space'), canvas = $('.hall canvas'), ink = canvas.getContext('2d'), label = $('.label'), P = 800, GAP = 620; let W = 0, H = 0, now = -1, walk = 0, hallOn = false, hraf = 0;
const boards = ads.map((ad, i) => { const b = el('button', { type: 'button', className: 'ad' }), v = loop(ad); b.append(still(ad), v); b.setAttribute('aria-label', `Play ${ad.title}, concept ad for ${ad.brand}`); b.onclick = () => open(ads, i); b.onfocus = () => { if (b.matches(':focus-visible')) scrollTo({ top: hall.offsetTop + i / N * (hall.offsetHeight - innerHeight) + 2, behavior: 'instant' }); }; space.append(b); $('.ticks').append(el('li')); return { b, v }; }), ticks = $$('.ticks li');
function sizeHall() { const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio); W = r.width; H = r.height; canvas.width = W * d; canvas.height = H * d; ink.setTransform(d, 0, 0, d, 0, 0); space.style.setProperty('--aw', `${clamp(H * .4, 200, W < 760 ? 230 : 400)}px`); }
function drawHall() {
  const small = W < 760, hw = small ? W * .95 : W * .56, hh = H * .56, cx = W / 2, cy = H / 2, cam = walk * GAP * N; ink.clearRect(0, 0, W, H); ink.lineWidth = 1;
  const at3 = (x, y, z) => { const k = P / (P + z); return [cx + x * k, cy + y * k]; }, far = 6400, step = 310;
  for (let z = step - (cam % step) - 700; z < far; z += step) { if (z < -640) continue; const a = clamp(1 - z / far, 0, 1) ** 1.6 * .5, [x0, y0] = at3(-hw, -hh, z), [x1, y1] = at3(hw, hh, z); ink.strokeStyle = `rgba(150,195,255,${a})`; ink.strokeRect(x0, y0, x1 - x0, y1 - y0); }
  const g = ink.createRadialGradient(cx, cy, H * .05, cx, cy, W * .6); g.addColorStop(0, 'rgba(150,195,255,0)'); g.addColorStop(.35, 'rgba(150,195,255,.2)'); g.addColorStop(1, 'rgba(150,195,255,.5)'); ink.strokeStyle = g; ink.beginPath();
  for (let i = 0; i <= 8; i++) { const u = i / 8 * 2 - 1; for (const [a, b] of [[u * hw, -hh], [u * hw, hh], [-hw, u * hh], [hw, u * hh]]) { ink.moveTo(...at3(a, b, -640)); ink.lineTo(...at3(a, b, far)); } } ink.stroke();
  let near = 0, best = 1e9;
  boards.forEach(({ b, v }, i) => { const z = -(i * GAP + 380) + cam, side = i % 2 ? 1 : -1, seen = z > -4600 && z < 230, off = Math.abs(z + 380); if (off < best) { best = off; near = i; }
    b.style.visibility = seen ? '' : 'hidden'; if (seen) { b.style.transform = `translate3d(${(side * hw * (small ? .36 : .62)).toFixed(1)}px,${small ? -H * .06 : 0}px,${z.toFixed(1)}px) rotateY(${-side * (small ? 30 : 46)}deg)`; b.style.opacity = Math.min(clamp((z + 4600) / 2200, 0, 1), clamp((230 - z) / 330, 0, 1)).toFixed(2); } run(v, hallOn && !player.open && z > -1500 && z < 160); });
  if (near !== now) { now = near; const ad = ads[near]; $('p', label).textContent = ad.brand; $('strong', label).textContent = ad.title; $('span', label).textContent = ad.about; ticks.forEach((t, i) => t.classList.toggle('on', i === near)); if (!calm) animate($('strong', label), { translateY: [18, 0], opacity: [0, 1], duration: 420, ease: 'outQuint' }); }
}
const goal = () => clamp((scrollY - hall.offsetTop) / Math.max(1, hall.offsetHeight - innerHeight), 0, 1) * (N - 1) / N;
function stroll() { const g = goal(); walk = calm ? g : walk + (g - walk) * .14; if (Math.abs(g - walk) < 1e-5) walk = g; drawHall(); hraf = hallOn && !player.open ? requestAnimationFrame(stroll) : 0; }
sizeHall(); drawHall(); new ResizeObserver(() => { sizeHall(); drawHall(); }).observe(canvas); const step = () => { if (!hraf) hraf = requestAnimationFrame(stroll); }; inView($('.stick'), (v) => { hallOn = v; if (v) step(); else boards.forEach(({ v: x }) => run(x, false)); }); player.addEventListener('close', () => { if (hallOn) step(); });

// ---- services
$$('.phones video').forEach((v) => inView(v, (on) => run(v, on)));

// ---- prices: rupees in India, dollars elsewhere, and a visible switch
const coins = $$('.coin button'), price = (inr) => { coins.forEach((b) => b.setAttribute('aria-pressed', (b.dataset.c === 'inr') === inr)); $$('[data-inr]').forEach((n) => { n.textContent = inr ? n.dataset.inr : n.dataset.usd; }); $('.save').href = `/story-ads/img/sr-studio-rate-card-${inr ? 'india' : 'abroad'}.jpg`; }; coins.forEach((b) => { b.onclick = () => price(b.dataset.c === 'inr'); }); price(home);

// ---- films: a concave wall
const wall = $('.wall'), shots = films.map((f, i) => { const b = el('button', { type: 'button' }), g = el('figure'), s = el('span'); g.append(el('img', { src: `${A}img/film-${f.id}.webp`, alt: '', loading: 'lazy', draggable: false })); s.append(el('b', { textContent: f.name }), el('small', { textContent: f.kind.replace('My own service', 'Our own service').replace('My own AI', 'Our own AI') })); b.append(g, s); b.onclick = () => { if (!pulled) open(films, i); }; wall.append(b); return { b, g, s }; });
let pulled = false, pull = null, queued = false;
function bend() { queued = false; const mid = wall.scrollLeft + wall.clientWidth / 2, w = wall.clientWidth, lim = w < 760 ? 1.2 : 1.35; shots.forEach(({ b, g, s }) => { const d = clamp((b.offsetLeft + b.offsetWidth / 2 - mid) / (w / 2), -lim, lim), n = Math.abs(d); g.style.transform = `perspective(900px) translateX(${(Math.sign(d) * n * n * b.offsetWidth * (w < 760 ? -.05 : .24)).toFixed(1)}px) rotateY(${(-d * 44).toFixed(1)}deg) scale(${(1 + n * n * .4).toFixed(3)})`; s.style.opacity = clamp(1.4 - n * 3, 0, 1).toFixed(2); }); }
const later = () => { if (!queued) { queued = true; requestAnimationFrame(bend); } }; wall.addEventListener('scroll', later, { passive: true }); new ResizeObserver(later).observe(wall);
requestAnimationFrame(() => { const b = shots[4].b; wall.scrollLeft = b.offsetLeft + b.offsetWidth / 2 - wall.clientWidth / 2; bend(); });
wall.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') pull = { x: e.clientX, s: wall.scrollLeft }; pulled = false; });
addEventListener('pointermove', (e) => { if (!pull) return; const d = e.clientX - pull.x; if (Math.abs(d) > 6) { pulled = true; wall.classList.add('drag'); } if (pulled) wall.scrollLeft = pull.s - d; });
addEventListener('pointerup', () => { if (pull) { pull = null; wall.classList.remove('drag'); setTimeout(() => { pulled = false; }, 0); } });

// ---- reels: each stands on its own colour, plays silently in view and opens with sound
reels.forEach((x, i) => {
  const card = el('article'), b = el('button', { type: 'button' }), v = loop({ id: `reel-${x.id}` }), words = el('div'), credit = el('a', { href: x.link, target: '_blank', rel: 'noopener', textContent: `Original episode: ${x.show}` });
  card.style.setProperty('--tone', x.tone); b.append(still({ id: `reel-${x.id}` }), v, el('span', { innerHTML: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Zm11.5-1a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' })); b.setAttribute('aria-label', `Play ${x.title}, a sample reel from ${x.show}, with sound`); b.onclick = () => open(reels, i);
  words.append(el('h3', { textContent: x.title }), el('p', { textContent: x.idea }), credit); card.append(b, words); $('.trio').append(card);
  let seen = false; const go = () => run(v, seen && !player.open); inView(b, (on) => { seen = on; go(); }, { threshold: .35 }); player.addEventListener('close', go); b.addEventListener('click', go);
});

// ---- end: an arch of ads turns over the last words, and the name reacts to the pointer
const arch = $('.arch'), ring = ads.map((ad) => { const i = still(ad); i.loading = 'lazy'; arch.append(i); return i; }); let archOn = false, araf = 0, a0 = 0;
function turnArch(t = 0) { const w = $('.end').clientWidth, R = clamp(w * .41, 230, 640), y0 = R + (w < 760 ? 64 : 90), m = ring.length; ring.forEach((im, i) => { const a = i / m * Math.PI * 2 + (calm ? 0 : t * .00006), x = Math.sin(a) * R, y = y0 - Math.cos(a) * R, c = Math.cos(a); im.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(a * 57.3).toFixed(2)}deg)`; im.style.opacity = clamp(c * 2.4 + .1, 0, 1).toFixed(2); }); araf = archOn && !calm ? requestAnimationFrame(turnArch) : 0; }
turnArch(); inView(arch.parentElement, (v) => { archOn = v; if (v && !araf) araf = requestAnimationFrame(turnArch); });
const giant = $('.giant'), letters = [...'SR Studio'].map((c) => { const i = el('i', { textContent: c.trim(), className: c === ' ' ? 'gap' : '' }); giant.append(i); return i; });
if (!calm) {
  const press = (px) => letters.forEach((l) => { const r = l.getBoundingClientRect(), d = px === null ? 9 : (px - r.left - r.width / 2) / (innerWidth * .12); animate(l, { scaleY: 1 - .58 * Math.exp(-d * d), duration: px === null ? 900 : 240, ease: px === null ? 'outElastic(1,.45)' : 'outQuad' }); });
  giant.addEventListener('pointermove', (e) => press(e.clientX)); giant.addEventListener('pointerleave', () => press(null));
}
const onScroll = () => light(); addEventListener('scroll', onScroll, { passive: true }); light();
