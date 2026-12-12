const idea = document.querySelector('#film-idea');
const ideaLabel = document.querySelector('label[for="film-idea"]');
const openEmail = document.querySelector('#open-film-email');
const address = document.querySelector('.antonio-email a');
const briefForm = idea.form;
const scene = document.querySelector('.antonio-scene');
const videoTypes = document.querySelector('.antonio-video-types');
const desktop = window.matchMedia('(min-width: 761px)');
let videoType = '';

function placeBrief() {
  if (desktop.matches) {
    scene.append(briefForm);
  } else {
    document.querySelector('#example-videos').after(briefForm);
  }
}

placeBrief();
desktop.addEventListener('change', placeBrief);

videoTypes.querySelectorAll('a').forEach((card) => {
  card.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    videoType = card.querySelector('span').textContent.trim();
    ideaLabel.textContent = card.dataset.briefLabel;
    briefForm.scrollIntoView({ block: 'start' });
    idea.focus({ preventScroll: true });
  });
});

openEmail.addEventListener('click', () => {
  const brief = idea.value.trim();
  idea.setCustomValidity(brief ? '' : 'Tell me a little about your video.');
  if (!idea.reportValidity()) return;

  const message = videoType ? 'Video type: ' + videoType + '\n\n' + brief : brief;
  const body = message.replace(/\r?\n/g, '\r\n');
  window.location.href = address.href + '&body=' + encodeURIComponent(body);
});

idea.addEventListener('input', () => idea.setCustomValidity(''));
openEmail.hidden = false;

const player = document.querySelector('#sample-player');
const playerTitle = document.querySelector('#sample-player-title');
const film = player.querySelector('video');

if (typeof player.showModal === 'function') {
  let activeLink;
  document.querySelectorAll('.sample-card').forEach((link) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      activeLink = link;
      playerTitle.textContent = link.querySelector('.sample-name').textContent;
      film.src = link.href;
      player.showModal();
      film.play().catch(() => { /* Native controls remain available. */ });
    });
  });
  player.addEventListener('close', () => {
    film.pause();
    film.removeAttribute('src');
    film.load();
    activeLink?.focus({ preventScroll: true });
  });
}
