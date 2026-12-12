const idea = document.querySelector('#film-idea');
const ideaLabel = document.querySelector('label[for="film-idea"]');
const openEmail = document.querySelector('#open-film-email');
const address = document.querySelector('.antonio-email a');
const emailBase = address.href;
const reference = document.querySelector('#brief-reference');
const referenceTitle = document.querySelector('#brief-reference-title');
const avatar = document.querySelector('#brief-avatar');
const avatarName = document.querySelector('#brief-avatar-name');
const avatarChoices = document.querySelector('#avatars');
const briefForm = idea.form;
const scene = document.querySelector('.antonio-scene');
const videoTypes = document.querySelector('.antonio-video-types');
const desktop = window.matchMedia('(min-width: 761px)');
let videoType = '';
let videoPrompt = ideaLabel.textContent;

function placeBrief() {
  if (desktop.matches) {
    scene.append(briefForm);
  } else {
    avatarChoices.after(briefForm);
  }
}

placeBrief();
desktop.addEventListener('change', placeBrief);

function focusBrief() {
  briefForm.scrollIntoView({ block: 'start' });
  idea.focus({ preventScroll: true });
}

function draftUrl() {
  const parts = [];
  if (videoType) parts.push('Video type: ' + videoType);
  if (referenceTitle.textContent) parts.push('Example: ' + referenceTitle.textContent);
  if (avatarName.textContent) parts.push('Avatar: ' + avatarName.textContent);
  parts.push(idea.value.trim());
  const body = parts.join('\n\n').trimEnd().replace(/\r?\n/g, '\r\n');
  return emailBase + '&body=' + encodeURIComponent(body);
}

function updateDirectEmail() {
  address.href = reference.hidden && avatar.hidden ? emailBase : draftUrl();
}

function setReference(title) {
  referenceTitle.textContent = title;
  reference.hidden = !title;
  updateDirectEmail();
}

document.querySelector('#remove-reference').addEventListener('click', () => {
  setReference('');
  idea.focus({ preventScroll: true });
});

function setAvatar(name) {
  avatarName.textContent = name;
  avatar.hidden = !name;
  ideaLabel.textContent = name === 'Custom avatar' ? 'What would you like your avatar to look like?' : videoPrompt;
  updateDirectEmail();
}

avatarChoices.querySelectorAll('a[data-avatar-name]').forEach((choice) => {
  choice.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setAvatar(choice.dataset.avatarName);
    focusBrief();
  });
});

document.querySelector('#remove-avatar').addEventListener('click', () => {
  setAvatar('');
  idea.focus({ preventScroll: true });
});

videoTypes.querySelectorAll('a').forEach((card) => {
  card.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    videoType = card.querySelector('span').textContent.trim();
    videoPrompt = card.dataset.briefLabel;
    ideaLabel.textContent = videoPrompt;
    updateDirectEmail();
    focusBrief();
  });
});

openEmail.addEventListener('click', () => {
  const brief = idea.value.trim();
  idea.setCustomValidity(brief ? '' : 'Tell me a little about your video.');
  if (!idea.reportValidity()) return;

  window.location.href = draftUrl();
});

idea.addEventListener('input', () => {
  idea.setCustomValidity('');
  updateDirectEmail();
});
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
      player.returnValue = '';
      playerTitle.textContent = link.querySelector('.sample-name').textContent;
      film.src = link.href;
      player.showModal();
      film.play().catch(() => { /* Native controls remain available. */ });
    });
  });
  player.addEventListener('close', () => {
    if (player.open) return;
    film.pause();
    film.removeAttribute('src');
    film.load();
    if (player.returnValue === 'use-example') {
      setReference(playerTitle.textContent);
      focusBrief();
    } else {
      activeLink?.focus({ preventScroll: true });
    }
  });
}
