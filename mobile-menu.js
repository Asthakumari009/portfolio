const mobileMenu = document.querySelector('.mobile-menu');
const menuTrigger = mobileMenu.querySelector('summary');
mobileMenu.querySelector('nav').addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  mobileMenu.open = false;
  const destination = document.getElementById(link.hash.slice(1));
  if (destination && new URL(link.href).pathname === location.pathname) {
    destination.setAttribute('tabindex', '-1');
    destination.focus({preventScroll:true});
  }
});
document.addEventListener('click', event => {
  if (mobileMenu.open && !mobileMenu.contains(event.target)) mobileMenu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobileMenu.open) {
    mobileMenu.open = false;
    menuTrigger.focus();
  }
});
matchMedia('(max-width:760px)').addEventListener('change', () => { mobileMenu.open = false; });
window.addEventListener('pageshow', () => { mobileMenu.open = false; });
