import { animate, createTimer, onScroll, stagger } from './anime.js';
const $ = (s) => document.querySelector(s), A = '/story-ads/', img = (n) => `${A}img/${n}.webp`;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- hero: frames travel round an ellipse, so they circle the headline without covering it
const orbit = $('.orbit'), names = ['f1', 'n2', 'o7', 'p5', 'f2', 'n4', 'o1', 'an4', 'sw1', 'nb1', 'sd1', 'cp3'];
const pics = names.map((n) => { const i = new Image(); i.src = img(n); i.alt = ''; i.draggable = false; orbit.append(i); return i; });
let turn = 0, speed = 1, box = {}, grab = null, entered = calm ? 1 : 0;
const measure = () => { box = { w: orbit.clientWidth, h: orbit.clientHeight, p: pics[0].offsetWidth }; };
function drawOrbit() {
  const rx = box.w < 760 ? box.w * .5 : Math.min(box.w * .43, 760), ry = box.h * .5 - box.p * .72 - 12;
  pics.forEach((el, i) => {
    const a = turn + i / pics.length * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), near = (s + 1) / 2;
    const x = Math.sign(c) * Math.abs(c) ** .62 * rx * entered, y = Math.sign(s) * Math.abs(s) ** .8 * ry * entered;
    el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(c * 7).toFixed(2)}deg) scale(${(.66 + near * .38).toFixed(3)})`;
    el.style.opacity = ((.5 + near * .5) * entered).toFixed(3); el.style.zIndex = Math.round(near * 40);
  });
}
measure(); drawOrbit();
new ResizeObserver(() => { measure(); drawOrbit(); }).observe(orbit);
if (!calm) {
  animate({ v: 0 }, { v: 1, duration: 1400, ease: 'outExpo', onUpdate: (s) => { entered = s.targets[0].v; } });
  let last = 0;
  const spin = createTimer({ onUpdate: (t) => { const dt = Math.min(50, t.currentTime - last); last = t.currentTime; if (!grab) turn += dt * .00011 * speed; drawOrbit(); } });
  new IntersectionObserver(([e]) => (e.isIntersecting ? spin.play() : spin.pause())).observe(orbit);
  $('.still').onclick = (e) => { const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.firstElementChild.className = `ic ${on ? 'play' : 'pause'}`; b.setAttribute('aria-label', on ? 'Move the pictures again' : 'Pause the moving pictures'); speed = on ? 0 : 1; };
  orbit.onpointerdown = (e) => { grab = { x: e.clientX, t: turn }; orbit.setPointerCapture(e.pointerId); };
  orbit.onpointermove = (e) => { if (grab) turn = grab.t - (e.clientX - grab.x) * .004; };
  orbit.onpointerup = orbit.onpointercancel = () => { grab = null; };
}

// ---- stage: one phone, two stills per ad
const ads = [
  { id: 'oceedee', brand: 'Oceedee', pics: ['oc1', 'oc2'], title: 'Bas ek meeting', opens: 'Bas ek meeting hai, Mummy. Paanch baje tak ghar.', sells: 'Subah se yahi pehne ho?', about: 'She promised to be home by five. The day had other plans, the shoes stayed on, and Mummy noticed.' },
  { id: 'mpra', brand: 'M’PRA', pics: ['mp1', 'mp2'], title: 'Mummy’s sofa test', opens: 'Har lehenga ghoom ke hi kaiku dekhti tu?', sells: 'Mummy, kaam toh upar hai! Baitho toh bhi dikhta.', about: 'Saintees hazaar for a lehenga, and the skirt is plain. Then her daughter sits down, and Mummy sees where the work went.' },
  { id: 'mangatrai-bride', brand: 'Mangatrai, bride', pics: ['mb1', 'mb2'], title: 'Match hua na?', opens: 'Arre yaar! Lehenga neela... aur yeh hare!', sells: 'Is box mein chhe stones hain. Blue bhi!', about: 'Her sangeet is in twenty minutes, and her earrings are the wrong colour. Luckily, the right one is in the same box.' },
  { id: 'mangatrai', brand: 'Mangatrai', pics: ['mg1', 'mg2'], title: 'Same earrings. New stone.', opens: 'One pair of earrings.', sells: '6 stones, 1 frame. Swap them to match.', about: 'Mehendi, Sangeet, Pelli. She changes the stone in her earrings, and the whole wedding changes colour with it.' },
  { id: 'pochampally', brand: 'Pochampally Sarees', pics: ['pk1', 'pk2'], title: 'Nobody printed this.', opens: 'Nobody printed this.', sells: 'Every thread was dyed first.', about: 'A silk saree falls apart into its own threads. Then the loom lines them up again, beat by beat, and the elephants come back.' },
  { id: 'saadaa', brand: 'SAADAA', pics: ['sd1', 'sd2'], title: 'Pocket hai!', opens: 'Tumhari pant mein... pocket hai?', sells: 'Itni gehri?!', about: 'A phone goes into a pocket, and half the office comes to look. Then one man says the wrong thing.' },
  { id: 'swati', brand: 'SWATI', pics: ['sw1', 'sw2'], title: 'Kuch notice kiya?', opens: 'Kuch notice kiya?', sells: 'Aankhein bilkul meri jaisi!', about: 'Her husband guesses everything except the right answer. Then Dadi takes one look at her eyes.' },
  { id: 'nobero', brand: 'Nobero', pics: ['nb1', 'nb2'], title: 'Bag bhool jao.', opens: 'Gloves rakhe?', sells: 'Sab yahin hai.', about: 'Mummy checks the whole packing list at the station. Then the train leaves, and the bag is still on her shoulder.' },
  { id: 'chemist-at-play', brand: 'Chemist At Play', pics: ['cp2', 'cp1'], title: 'Thand? Kaunsi thand?', opens: 'Itni garmi mein... shawl?!', sells: 'Sabko hote hain, pagal. Roz nahate waqt, bas yeh.', about: 'She wears a shawl in May to hide the bumps on her arms. By the December wedding, she has forgotten it.' },
  { id: 'anothr', brand: 'Anothr', pics: ['an3', 'an2'], title: 'Mummy ko mat batana.', opens: 'Papa... phir se?', sells: 'Added sugar zero. Saat gram fibre.', about: 'In 1999 he sneaked her a cold drink. Now it is her turn, and Mummy is standing right behind them.' },
  { id: 'gurmae', brand: 'Gurmae', pics: ['g1', 'g2'], title: 'Bina thak thak.', opens: 'Subah chhe baje deewar tod rahe ho?', sells: 'Hathoda chhodo. Yeh bhi gur hi hai.', about: 'He hammers a block of jaggery at 6 am to sweeten his chai. The uncle next door brings a quieter way.' },
  { id: 'the-whole-truth', brand: 'The Whole Truth', pics: ['w1', 'w5'], title: 'Dadi, meri bar?', opens: 'Ruk ja! Pehle main padhungi.', sells: 'Moongfali… cocoa… khajoor… whey?', about: 'Dadi will not let him eat a protein bar until she has read the label with her magnifying glass. Then she keeps the bar.' },
  { id: 'sirona', brand: 'Sirona', pics: ['s1', 's3'], title: 'Teddy charge ho raha hai.', opens: 'Papa… aap teddy charge kar rahe ho?', sells: 'Arre… yeh toh garam hai!', about: 'A retired army man does not know how to talk about period pain. So he charges a teddy hot water bag for his daughter.' },
  { id: 'frido', brand: 'Frido', pics: ['f1', 'f3'], title: 'Joote wahi.', opens: 'Shhh… Papa phir joote chura rahe hain.', sells: 'Toh joote wahi… bas andar se naye.', about: 'A father keeps stealing back the old shoes his daughter bought with her first salary. So she keeps the shoes and changes the insoles.' },
  { id: 'sleepy-owl', brand: 'Sleepy Owl', pics: ['o6', 'o4'], title: 'Raat 1 baje.', opens: 'Ma, neend nahi aa rahi?', sells: 'Decaf hai, Ma. Poora taste, buzz nahi.', about: 'Her daughter flies at 6 am, and Ma cannot sleep. A late decaf gives them a little more time together.' },
  { id: 'perfora', brand: 'Perfora', pics: ['p1', 'p3'], title: 'Trimmer hai!', opens: 'Papa? Yeh awaaz kaisi hai?', sells: 'Do minute ka timer!', about: 'Papa said he would never need an electric toothbrush. Then his daughter hears a buzz behind the bathroom door.' },
  { id: 'solethreads', brand: 'Solethreads', pics: ['n2', 'n3'], title: 'Link bhej!', opens: 'Bas ek coffee ke liye ja rahi hoon.', sells: 'Subah se pehne hain. Pata hi nahi chala.', about: 'She steps out for one coffee at 10 am and walks home at 9 pm in the same sneakers.' },
];
const M = ads.length, N = M * 2, show = $('.show'), video = $('.phone video'), cards = $('.cards'), opens = $('.opens'), sells = $('.sells');
const stills = Array.from({ length: N }, (_, i) => { const el = new Image(); el.alt = ''; el.src = img(ads[i % M].pics[i < M ? 0 : 1]); cards.append(el); return el; });
const tabs = ads.map((ad, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = ad.brand; b.onclick = () => go(Math.round(pos) + wrap(i - now, M)); $('.tabs').append(b); return b; });
const wrap = (n, m) => { n = ((n % m) + m) % m; return n > m / 2 ? n - m : n; };
const state = { v: 0 }; let pos = 0, now = -1, wanted = false, moving;
function drawCards() {
  const w = $('.phone').offsetWidth, gap = w * .98;
  stills.forEach((el, i) => { const d = wrap(i - state.v, N), n = Math.abs(d), x = Math.sign(d) * (Math.min(n, 1) * w * 1.12 + Math.max(0, n - 1) * gap);
    el.style.transform = `translate3d(${x.toFixed(1)}px,0,0) rotate(${(d * 1.6).toFixed(2)}deg) scale(${(1 - Math.min(n, 3) * .05).toFixed(3)})`;
    el.style.opacity = Math.max(0, Math.min(1, 3.6 - n)).toFixed(2); el.style.zIndex = 9 - Math.round(n); });
}
function fill(i) {
  const ad = ads[i]; now = i; opens.lastElementChild.textContent = ad.opens; sells.lastElementChild.textContent = ad.sells; $('.about h3').textContent = ad.title; $('.about p').textContent = ad.about;
  tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  video.poster = img(`poster-${ad.id}`); video.src = `${A}video/${ad.id}.mp4`; video.setAttribute('aria-label', `${ad.brand} ad with captions`);
  if (wanted) video.play().catch(() => {});
}
function go(to) {
  pos = to; const i = ((to % M) + M) % M; if (i === now) return; video.pause(); fill(i); moving?.pause();
  if (calm) { state.v = to; return drawCards(); }
  moving = animate(state, { v: to, duration: 700, ease: 'outQuint', onUpdate: drawCards });
  animate('.note', { opacity: [0, 1], scale: [.92, 1], delay: stagger(90, { start: 140 }), duration: 420, ease: 'outQuint' });
}
video.onplay = video.onpause = () => $('.phone').classList.toggle('on', !video.paused);
fill(0); drawCards(); new ResizeObserver(drawCards).observe(show);
$('.prev').onclick = () => go(pos - 1); $('.next').onclick = () => go(pos + 1);
stills.forEach((el, i) => { el.onclick = () => { if (!swiped) go(pos + wrap(i - pos, N)); }; });
show.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(pos - 1); if (e.key === 'ArrowRight') go(pos + 1); });
let sx = null, swiped = false; show.addEventListener('pointerdown', (e) => { sx = e.clientX; swiped = false; });
show.addEventListener('pointerup', (e) => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 45) { swiped = true; go(pos - Math.sign(d)); } });
$('.tap').onclick = () => { if (swiped) return; if (video.paused) { wanted = true; video.play(); } else { wanted = false; video.pause(); } };
$('.sound').onclick = (e) => { const b = e.currentTarget; video.muted = !video.muted; b.setAttribute('aria-pressed', !video.muted); b.setAttribute('aria-label', video.muted ? 'Turn sound on' : 'Turn sound off'); b.firstElementChild.className = `ic ${video.muted ? 'mute' : 'loud'}`; if (!video.muted) { video.currentTime = 0; wanted = true; video.play(); } };
new IntersectionObserver(([e]) => { wanted = e.isIntersecting && !calm; if (wanted) video.play().catch(() => {}); else video.pause(); }, { threshold: .55 }).observe($('.phone'));

// ---- launch films: one wide screen, a poster button per film
const films = [
  { id: 'saad', name: 'What I do', kind: 'My own service, in 24 seconds', about: 'You send me your product’s link. I turn it into a film, and test whether a stranger understands it.' },
  { id: 'pave', name: 'Pave Robotics', kind: 'Robots that seal road cracks. Concept film', about: 'The villain is a crack in the road, and it tells the story itself. It has plenty of time, until the robot arrives.' },
  { id: 'elyra', name: 'Elyra', kind: 'Answers restaurant calls. Concept film', about: 'Every table is a note. Take away the calls nobody answered, and you can hear the holes. Best with headphones.' },
  { id: 'elyra-voicemail', name: 'Elyra, voicemail', kind: 'Answers restaurant calls. Concept UGC ad', about: 'A birthday, a proposal and an office dinner, all unheard. Then Marco from next door calls to say thank you.' },
  { id: 'wondering', name: 'Wondering', kind: 'Learn anything app. Concept film', about: 'A child asks why the sky is blue. Then she gets a phone, and stops asking. One endless zoom.' },
  { id: 'vexo', name: 'Vexo Band', kind: 'AI wristband. Concept UGC ad', about: '“What did I just say?” He has no idea. His wrist does.' },
  { id: 'asakana', name: 'Asakana', kind: 'Order entry for food distributors. Concept film', about: 'A chef writes “salmon”. The fish seller stocks ten kinds, and it is two in the morning. One long ink painting, no cuts.' },
  { id: 'trepo', name: 'Trepo', kind: 'Kitchen assistant. Concept UGC ad', about: 'One man, one mystery tub, one question: is this from Tuesday?' },
  { id: 'krevaya', name: 'Krevaya', kind: 'Social media tool. Sample short, all clay', about: 'A tired little baker has an empty week and one idea. Nothing goes out until he says yes.' },
  { id: 'truemile', name: 'TrueMile', kind: 'AI for truck drivers. Concept film', about: 'A driver just wants to be home by Monday. The calls, the brokers and the way back get handled.' },
  { id: 'veeza', name: 'Veeza AI', kind: 'Tourist visas. Concept film', about: 'Two friends, one wedding invitation, two different passports. Only one of them can just tap Book.' },
  { id: 'flashdrive', name: 'FlashDrive', kind: 'A shared drive for AI agents. Concept film', about: 'Everyone hit save. Now there are ninety-six copies of the plan, and nobody knows which one is right.' },
  { id: 'orbit', name: 'Orbit', kind: 'My own AI workspace', about: 'Give it a website. It writes, draws and narrates the film, then a first-time viewer says what is missing.' },
];
let picked = 0;
const screen = $('.cinema video'), note = $('.film-note');
const picks = films.map((f, i) => { const b = document.createElement('button'), p = new Image(), n = document.createElement('b'), k = document.createElement('small'); b.type = 'button'; p.src = img(`film-${f.id}`); p.alt = ''; p.loading = 'lazy'; n.textContent = f.name; k.textContent = f.kind; b.append(p, n, k); b.onclick = () => { project(i); picked = Date.now(); screen.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); screen.play().catch(() => {}); }; $('.picks').append(b); return b; });
function project(i) { const f = films[i]; screen.poster = img(`film-${f.id}`); screen.src = `${A}video/film-${f.id}.mp4`; screen.setAttribute('aria-label', `${f.name} launch film`); note.firstElementChild.textContent = f.name; note.lastElementChild.textContent = f.about; picks.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }
project(0);
new IntersectionObserver(([e]) => { if (!e.isIntersecting && Date.now() - picked > 1500) screen.pause(); }).observe(screen); // never two sounds at once, but a tap below the screen still plays
screen.onplay = () => { wanted = false; video.pause(); };

// ---- film strip: scrolling down pulls the film sideways
const reel = $('.strip ol');
if (!calm && matchMedia('(min-width: 761px)').matches) animate(reel, { x: () => -Math.max(0, reel.offsetWidth + reel.offsetLeft * 2 - innerWidth), ease: 'linear', autoplay: onScroll({ target: '.film', enter: 'top top', leave: 'bottom bottom', sync: .6 }) });
