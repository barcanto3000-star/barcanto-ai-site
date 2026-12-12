const idea = document.querySelector('#film-idea');
const presenter = document.querySelector('#film-presenter');
const ideaLabel = document.querySelector('label[for="film-idea"]');
const openEmail = document.querySelector('#open-film-email');
const address = document.querySelector('.antonio-email a');
let videoType = '';

document.querySelectorAll('.antonio-video-types a').forEach((card) => {
  card.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    videoType = card.textContent.trim();
    ideaLabel.textContent = card.dataset.briefLabel;
    idea.form.scrollIntoView({ block: 'start' });
    idea.focus({ preventScroll: true });
  });
});

openEmail.addEventListener('click', () => {
  const brief = idea.value.trim();
  idea.setCustomValidity(brief ? '' : 'Tell me a little about your video.');
  if (!idea.reportValidity()) return;

  const details = [];
  if (videoType) details.push('Video type: ' + videoType);
  if (presenter.value) details.push('Presenter: ' + presenter.value);

  const message = [details.join('\n'), brief].filter(Boolean).join('\n\n');
  const body = message.replace(/\r?\n/g, '\r\n');
  window.location.href = address.href + '&body=' + encodeURIComponent(body);
});

idea.addEventListener('input', () => idea.setCustomValidity(''));
openEmail.hidden = false;
