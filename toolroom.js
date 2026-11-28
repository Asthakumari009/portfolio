const room = document.querySelector('.toolroom');
const banks = [...room.querySelectorAll('[data-bank]')];
const groups = [...room.querySelectorAll('.satellites')];
const display = room.querySelector('.readout');
const hubIcon = room.querySelector('.hub img');
function selectApp(button) {
  const group = button.closest('.satellites');
  group.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  display.querySelector('h3').textContent = button.dataset.name;
  display.querySelector('p').textContent = button.dataset.desc;
  hubIcon.src = button.querySelector('img').src;
}
function selectBank(index) {
  banks.forEach((bank,i) => bank.setAttribute('aria-pressed', String(i === index)));
  groups.forEach((group,i) => { group.hidden = i !== index; });
  selectApp(groups[index].querySelector('[aria-pressed=true]'));
}
banks.forEach((bank,index) => bank.addEventListener('click', () => selectBank(index)));
groups.forEach(group => group.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) selectApp(button);
}));
