const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-button');
const nav = document.querySelector('#site-nav');

const updateHeader = () => header?.classList.toggle('scrolled', scrollY > 24);
updateHeader();
addEventListener('scroll', updateHeader, { passive: true });

function setMenuOpen(open) {
  menuButton?.setAttribute('aria-expanded', String(open));
  menuButton?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  nav?.classList.toggle('open', open);
}

menuButton?.addEventListener('click', () => {
  setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menuButton.focus();
  }
});

nav?.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', () => setMenuOpen(false));
});

const revealTargets = document.querySelectorAll('.section, .workspace-preview');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('revealed');
    });
  }, { threshold: 0.08 });
  revealTargets.forEach((element) => observer.observe(element));
} else {
  revealTargets.forEach((element) => element.classList.add('revealed'));
}

const bobFrame = document.querySelector('#bob-frame');
if (bobFrame) {
  const studioUrl = new URL(bobFrame.dataset.src);
  const connection = document.querySelector('#bob-connect');
  const status = document.querySelector('#bob-status');
  const retry = document.querySelector('#bob-retry');
  const scratchpad = document.querySelector('#bob-draft');
  const idea = document.querySelector('#bob-idea');
  const download = document.querySelector('#bob-download');
  let waitForStudio;

  function connectStudio() {
    connection.hidden = false;
    retry.hidden = true;
    status.textContent = 'Connecting to Bob’s studio…';
    bobFrame.src = studioUrl.href;
    waitForStudio = window.setTimeout(() => {
      status.textContent = 'Bob’s studio hasn’t connected. You can draft a brief below or try again.';
      retry.hidden = false;
      scratchpad.hidden = false;
      scratchpad.open = true;
    }, 9000);
  }

  window.addEventListener('message', (event) => {
    if (event.origin !== studioUrl.origin || event.source !== bobFrame.contentWindow) return;
    if (event.data?.type !== 'barcanto:bob-ready') return;
    window.clearTimeout(waitForStudio);
    bobFrame.hidden = false;
    connection.hidden = true;
    scratchpad.hidden = !idea.value.trim();
  });
  retry.addEventListener('click', connectStudio);

  function updateDownload() {
    download.disabled = !idea.value.trim();
  }
  scratchpad.addEventListener('input', updateDownload);
  window.addEventListener('pageshow', updateDownload);
  download.addEventListener('click', () => {
    const brief = 'Barcanto film brief\n\n' + idea.value.trim() + '\n';
    const url = URL.createObjectURL(new Blob([brief], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'barcanto-film-brief.txt';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  });

  connectStudio();
}
