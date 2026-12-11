const briefs = {
  agents: {
    title: 'Agent infrastructure',
    question: 'What does your agent need to remember between sessions?',
    example: 'My agent keeps forgetting…',
    proof: 'See how Norn handles memory',
    page: 'norn.html'
  },
  ai: {
    title: 'AI product feature',
    question: 'What should a user be able to do with AI inside your product?',
    example: 'I want people to practise…',
    proof: 'See how Asha books an appointment by voice',
    page: 'asha.html'
  },
  web: {
    title: 'Full-stack product',
    question: 'Who is your first user, and what should they be able to finish?',
    example: 'Our customers need a way to…',
    proof: 'Follow an order through Van Lavino',
    page: 'van-lavino.html'
  }
};
const note = document.querySelector('#brief-note');
const proof = document.querySelector('#brief-proof');
const drafts = new Map();
let activeBrief = 'agents';
function updateEmail() {
  const brief = briefs[activeBrief];
  const message = ['Hi Saad,', 'I’d like to discuss a project involving ' + brief.title.toLowerCase() + '.', note.value.trim()].filter(Boolean).join('\n\n');
  document.querySelector('#brief-mail').href = 'mailto:contact@syedsaadurrahman.in?subject=' + encodeURIComponent(brief.title + ' project') + '&body=' + encodeURIComponent(message);
}
function changeBrief(key) {
  drafts.set(activeBrief,note.value);
  activeBrief = key;
  const brief = briefs[key];
  document.querySelector('#brief-heading').textContent = brief.title;
  document.querySelector('#brief-question').textContent = brief.question;
  proof.textContent = brief.proof;
  proof.href = brief.page;
  note.placeholder = brief.example;
  note.value = drafts.get(key) || '';
  updateEmail();
}
document.querySelectorAll('[name="brief-type"]').forEach(input => {
  input.addEventListener('change', () => changeBrief(input.value));
});
note.addEventListener('input', updateEmail);
changeBrief(document.querySelector('[name="brief-type"]:checked').value);
