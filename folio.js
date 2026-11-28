const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const machine = document.querySelector('.print');
let scheduled = false;
function updateCover() {
  scheduled = false;
  if (!machine || reducedMotion.matches) return;
  const y = Math.min(scrollY, 900);
  machine.style.setProperty('--offset', y * .065 + 'px');
  machine.style.setProperty('--angle', -5 + y * .018 + 'deg');
}
if (machine) addEventListener('scroll', () => {
  if (!scheduled) { scheduled = true; requestAnimationFrame(updateCover); }
}, {passive: true});
const articles = [...document.querySelectorAll('.spread')];
const links = [...document.querySelectorAll('.index nav a')];
const marker = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    links.forEach(link => link.setAttribute('aria-current', String(link.hash === '#' + entry.target.id)));
  });
}, {rootMargin:'-12% 0px -46%'});
articles.forEach(item => marker.observe(item));
const reveal = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    if (!reducedMotion.matches) entry.target.classList.add('reveal');
    reveal.unobserve(entry.target);
  });
}, {threshold:.12});
document.querySelectorAll('.capture,.profile dl,.story h3').forEach(item => reveal.observe(item));
