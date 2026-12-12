const idea = document.querySelector('#film-idea');
const openEmail = document.querySelector('#open-film-email');
const address = document.querySelector('.antonia-email a');

openEmail.addEventListener('click', () => {
  const brief = idea.value.trim();
  idea.setCustomValidity(brief ? '' : 'Tell me a little about your video.');
  if (!idea.reportValidity()) return;

  const body = brief.replace(/\r?\n/g, '\r\n');
  window.location.href = address.href + '&body=' + encodeURIComponent(body);
});

idea.addEventListener('input', () => idea.setCustomValidity(''));
openEmail.hidden = false;
