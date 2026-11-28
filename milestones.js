const milestones = [...document.querySelectorAll('.note')];
const milestoneLinks = [...document.querySelectorAll('.notes-nav nav a')];
const still = matchMedia('(prefers-reduced-motion: reduce)');
let scheduledMilestones = false;
function updateMilestones() {
  scheduledMilestones = false;
  const anchor = innerHeight * .45;
  let nearest = 0;
  let distance = Infinity;
  milestones.forEach((card,index) => {
    const rect = card.getBoundingClientRect();
    const delta = rect.top + rect.height / 2 - anchor;
    if (Math.abs(delta) < distance) { nearest = index; distance = Math.abs(delta); }
    if (still.matches || rect.bottom < -100 || rect.top > innerHeight + 100) return;
    const phase = Math.min(1, Math.max(-1, delta / innerHeight));
    const direction = index % 2 ? -1 : 1;
    card.style.setProperty('--shift', phase * direction * 12 + 'px');
    card.style.setProperty('--turn', phase * direction * 4 + 'deg');
    card.style.setProperty('--tip', phase * 10 + 'deg');
    card.style.setProperty('--artturn', phase * direction * 18 - 4 + 'deg');
  });
  milestoneLinks.forEach((link,index) => {
    if (index === nearest) link.setAttribute('aria-current','step');
    else link.removeAttribute('aria-current');
  });
}
function queueMilestones() {
  if (!scheduledMilestones) { scheduledMilestones = true; requestAnimationFrame(updateMilestones); }
}
addEventListener('scroll',queueMilestones,{passive:true});
addEventListener('resize',queueMilestones);
updateMilestones();
