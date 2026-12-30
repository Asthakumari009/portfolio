const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (p, a, b) => clamp((p - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t;
const soft = (t) => t * t * (3 - 2 * t), inView = (n, fn, o) => new IntersectionObserver(([e]) => fn(e.isIntersecting), o).observe(n);

// ---- night to day: the wall opens at your tile and the sky turns with the scroll
const fly = $('.fly'), stage = $('.stage'), portal = $('.portal'), canvas = $('.portal canvas'), pen = canvas.getContext('2d'), wall = $('.wall'), hello = $('.hello'), saad = $('.saad'), day = $('.day'), grass = $('.grass'), ask = $('.ask'), cards = $$('.card');
const FRAMES = 48; let W = 0, H = 0, U = 0, small = false, sky = [], drawn = -1, now = calm ? .8 : 0, goal = now, px = 0, mx = 0, busy = 0;
function frames(kind) {
  sky = Array.from({ length: FRAMES }, () => null); drawn = -1; const mine = sky;
  const get = (i) => new Promise((done) => { const im = new Image(); im.onload = () => { mine[i] = im; if (mine === sky) { drawn = -1; wake(); } done(); }; im.onerror = done; im.src = `sky/${kind}/${i}.webp`; });
  // the ends first, then every eighth, then the rest, so an early scroll already has a sky
  const order = [...new Set([0, 47, ...[8, 16, 24, 32, 40], ...Array(FRAMES).keys()])]; let k = 0;
  const line = async () => { while (k < order.length) await get(order[k++]); }; for (let n = 0; n < 5; n++) line();
}
function size() {
  W = stage.clientWidth; H = stage.clientHeight; U = $('.col i').offsetWidth; const s = W < 700; canvas.width = Math.min(1440, W * Math.min(2, devicePixelRatio)); canvas.height = canvas.width * H / W;
  const kind = W / H < .9 ? 't' : 'w'; if (canvas.dataset.kind !== kind) { canvas.dataset.kind = kind; frames(kind); } small = s; drawn = -1;
}
function paintSky(i) {
  let best = -1; for (let d = 0; d < FRAMES && best < 0; d++) best = sky[i - d] ? i - d : sky[i + d] ? i + d : -1;
  if (best < 0 || best === drawn) return; drawn = best; const im = sky[best], k = Math.max(canvas.width / im.width, canvas.height / im.height), w = im.width * k, h = im.height * k;
  pen.drawImage(im, (canvas.width - w) / 2, canvas.height - h, w, h);
}
// the wall is the front of a ball: tiles turn away and shrink towards its edge
const tiles = $$('.col').flatMap((c, i) => { const t = $$('i', c); return t.map((e, j) => ({ e, x: i - 2, y: j - (t.length - 1) / 2 })); }).filter((t) => !t.e.classList.contains('gap'));
function bulge() {
  const R = U * 3.05;
  tiles.forEach((t) => { const yaw = (t.x * 23 + mx * 7) * Math.PI / 180, side = Math.abs(t.x), pitch = t.y * [25, 22.5, 14.6][side] * Math.PI / 180, z = Math.cos(yaw) * Math.cos(pitch), k = mix(.2, 1.12, z ** 1.5);
    t.e.style.transform = `translate(${Math.sin(yaw) * R * (.82 + .18 * Math.cos(pitch))}px,${Math.sin(pitch) * R * (.72 + .28 * Math.cos(yaw))}px) perspective(${U * 4}px) rotateY(${yaw * 57.3 * .85}deg) rotateX(${-pitch * 57.3 * .7}deg) scale(${k})`; });
}
function draw(p) {
  const open = soft(part(p, .03, .38)), tile = U * 1.28, cy = H * (small ? .59 : .69), l = mix(W / 2 - tile / 2, 0, open), t = mix(cy - tile / 2, 0, open), b = mix(H - cy - tile / 2, 0, open);
  portal.style.clipPath = open > .999 ? 'none' : `inset(${t}px ${l}px ${b}px ${l}px round ${mix(tile * .17, 0, open)}px)`;
  wall.style.transform = `scale(${1 + open * 5.5})`; if (open < 1) bulge(); wall.style.opacity = 1 - part(p, .16, .32); wall.style.visibility = p > .33 ? 'hidden' : '';
  hello.style.transform = `translateY(${-part(p, 0, .2) * H * .3}px)`; hello.style.opacity = 1 - part(p, .05, .17);
  paintSky(Math.round(part(p, .06, .5) * (FRAMES - 1)));
  // you: framed to fit the tile, then standing in the field
  const s1 = small ? .74 : .98, y1 = H * (small ? .37 : .235), s0 = tile * 1.62 / H, y0 = cy - tile / 2 + tile * .07, grow = soft(part(p, .03, .46));
  saad.style.transform = `translate(calc(-50% + ${mx * 10 * grow}px),${mix(y0, y1, grow)}px) scale(${mix(s0, s1, grow)})`; saad.style.filter = `brightness(${mix(.66, 1.02, part(p, .1, .46))}) saturate(${mix(.8, 1.05, grow)})`;
  const d = soft(part(p, .36, .52)); day.style.opacity = d; day.style.transform = `translate(${mx * -8}px,${(1 - d) * 46}px)`;
  grass.style.transform = `translate(${mx * 22}px,${(1 - soft(part(p, .26, .5))) * 105}%)`; const a = part(p, .52, .6); ask.style.opacity = a; ask.style.visibility = a ? '' : 'hidden';
  // the cards ride a ring around you: the far ones pass behind, the near ones in front
  const show = soft(part(p, .42, .6)), R = small ? W * .52 : Math.min(W * .41, 640), turn = -70 + part(p, .42, 1) * 190 + mx * 6;
  cards.forEach((c, i) => {
    const deg = ((i * 60 + turn) % 360 + 540) % 360 - 180, r = deg * Math.PI / 180, z = Math.cos(r), x = Math.sin(r) * R * mix(1.5, 1, show), k = mix(.56, 1, (z + 1) / 2) * mix(.7, 1, show);
    c.style.transform = `translate(${x}px,${H * (small ? .5 : .43) + z * H * .055 + (1 - show) * H * .3}px) perspective(900px) rotateY(${Math.sin(r) * 46}deg) scale(${k})`;
    c.style.zIndex = z > 0 ? 5 : 2; c.style.opacity = show * mix(.0, 1, clamp((z + .95) / .7)); c.style.visibility = show * (z + .95) > .02 ? '' : 'hidden';
  });
}
function tick() {
  busy = 0; now += (goal - now) * (calm ? 1 : .16); mx += (px - mx) * .08; draw(now);
  if (Math.abs(goal - now) > .0004 || Math.abs(px - mx) > .002) wake();
}
function wake() { if (!busy) busy = requestAnimationFrame(tick); }
const read = () => { if (!calm) goal = clamp(-fly.getBoundingClientRect().top / (fly.offsetHeight - innerHeight)); if (Math.abs(goal - now) > .0004) wake(); };
size(); read(); now = goal; wake(); addEventListener('scroll', read, { passive: true }); new ResizeObserver(() => { size(); wake(); }).observe(stage); document.fonts.ready.then(wake);
if (matchMedia('(hover:hover)').matches && !calm) stage.addEventListener('pointermove', (e) => { px = e.clientX / innerWidth * 2 - 1; wake(); });

// ---- the title falls letter by letter, and the pills drop into the pit
const drop = $('.drop'), letters = $$('.drop h2 span'), spin = [-14, 9, 11, -8, 16, -20];
const fall = () => { const r = drop.getBoundingClientRect(), q = clamp((innerHeight * .35 - r.top) / (r.height * .72)); letters.forEach((s, i) => { const k = clamp(q * 1.9 - i * .15); s.style.transform = `translateY(${k * k * innerHeight * .62}px) rotate(${k * spin[i]}deg)`; }); };
if (!calm) { addEventListener('scroll', fall, { passive: true }); fall(); }
const pit = $('.pit'), pills = $$('.pit b'); pills.forEach((b, i) => { b.style.transform = `translate(${(i % 3) * 33 + 2}vw,${pit.clientHeight - 90 - Math.floor(i / 3) * 90}px)`; });
function pour() {
  const { Engine, Bodies, Composite, Mouse, MouseConstraint } = Matter, e = Engine.create(), w = pit.clientWidth, h = pit.clientHeight, still = { isStatic: true, friction: .6 };
  Composite.add(e.world, [Bodies.rectangle(w / 2, h + 40, w * 2, 80, still), Bodies.rectangle(-40, h / 2, 80, h * 3, still), Bodies.rectangle(w + 40, h / 2, 80, h * 3, still)]);
  const set = pills.map((el, i) => { const bw = el.offsetWidth, bh = el.offsetHeight, b = Bodies.rectangle(w * (.14 + (i * .37) % .74), h * .3 - i * 130, bw, bh, { chamfer: { radius: bh / 2 - 1 }, restitution: .42, friction: .25, angle: (i % 2 ? 1 : -1) * .35 }); return { el, b, bw, bh }; });
  Composite.add(e.world, set.map((s) => s.b));
  if (matchMedia('(hover:hover)').matches) { pit.classList.add('on'); const m = Mouse.create(pit); m.element.removeEventListener('wheel', m.mousewheel); m.element.removeEventListener('mousewheel', m.mousewheel); m.element.removeEventListener('DOMMouseScroll', m.mousewheel); Composite.add(e.world, MouseConstraint.create(e, { mouse: m, constraint: { stiffness: .2 } })); }
  let on = true, raf = 0; const step = () => { Engine.update(e, 1000 / 60); set.forEach((s) => { s.el.style.transform = `translate(${s.b.position.x - s.bw / 2}px,${s.b.position.y - s.bh / 2}px) rotate(${s.b.angle}rad)`; }); raf = on ? requestAnimationFrame(step) : 0; };
  inView(pit, (v) => { on = v; if (v && !raf) raf = requestAnimationFrame(step); });
}
if (!calm) { let done = false; const go = new IntersectionObserver(([e]) => { if (e.isIntersecting && !done) { done = true; go.disconnect(); pour(); } }, { rootMargin: '0px 0px -45% 0px' }); go.observe(drop); }
$$('.sheet').forEach((s, i) => s.style.setProperty('--i', i));

// ---- the ads slide behind the phone
const strip = $('.strip'), reel = $('.reel'); const slide = () => { const r = reel.getBoundingClientRect(), q = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; strip.style.transform = `translateX(${q * 420}px)`; };
if (!calm) { addEventListener('scroll', slide, { passive: true }); slide(); }
$$('video[data-src]').forEach((v) => inView(v, (on) => { if (!on || calm) return v.pause(); if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }));

// ---- the note becomes an email
const form = $('.end form'), note = $('#need-note');
const kinds = { assistant: ['An AI assistant', 'We are a dental clinic and miss calls in the evening.'], website: ['A website', 'We are a home bakery and take orders by hand.'], video: ['A video ad', 'Here is the link to our product.'], other: ['A project', 'Tell me what takes too much time.'] };
const pick = (k) => { form.need.value = k; note.placeholder = kinds[k][1]; };
form.addEventListener('change', (e) => { if (e.target.name === 'need') pick(e.target.value); });
$$('[data-pick]').forEach((a) => a.addEventListener('click', () => pick(a.dataset.pick)));
form.addEventListener('submit', (e) => { e.preventDefault(); const body = ['Hi Saad,', note.value.trim() || 'I would like to talk about a project.'].join('\n\n'); location.href = `mailto:contact@syedsaadurrahman.in?subject=${encodeURIComponent(kinds[form.need.value][0] + ' for my business')}&body=${encodeURIComponent(body)}`; });
