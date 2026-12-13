// Everything here is an enhancement: the page is complete without it.
const root = document.documentElement;

const themeButton = document.querySelector('.theme');
const themeName = themeButton.querySelector('span');
const nameTheme = () => {
  const other = root.dataset.theme === 'light' ? 'Dark' : 'Light';
  themeName.textContent = other;
  themeButton.setAttribute('aria-label', `Switch to the ${other.toLowerCase()} theme`);
};
nameTheme();
themeButton.hidden = false;
themeButton.addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  nameTheme();
  try {
    localStorage.setItem('overdrive.theme', next);
  } catch {
    // Without storage, the choice applies to this visit only.
  }
});

// The film waits behind a large button, which gives way to the browser's controls.
const film = document.querySelector('#film');
const play = document.querySelector('.play');
const offerFilm = (offered) => {
  play.hidden = !offered;
  film.controls = !offered;
};
offerFilm(true);
play.addEventListener('click', () => {
  offerFilm(false);
  film.play();
  film.focus();
});

// Name the slides over the carousel, and follow the one in the middle.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const slides = document.querySelector('.slides');
const slideNames = document.querySelector('.slide-names');
let current = -1;
const followSlide = () => {
  const step = slides.children[1].offsetLeft - slides.children[0].offsetLeft;
  const index = Math.round(slides.scrollLeft / step);
  if (index === current) return;
  current = index;
  [...slideNames.children].forEach((button, position) => button.setAttribute('aria-current', String(position === index)));
  const name = slideNames.children[index];
  slideNames.scrollTo({ left: name.offsetLeft - (slideNames.clientWidth - name.offsetWidth) / 2 });
  if (index !== 0) film.pause();
};
const showSlide = (index) => {
  const step = slides.children[1].offsetLeft - slides.children[0].offsetLeft;
  slides.scrollTo({ left: index * step, behavior: still ? 'auto' : 'smooth' });
};
slideNames.hidden = false;
slideNames.addEventListener('click', (event) => {
  const index = [...slideNames.children].indexOf(event.target);
  if (index >= 0) showSlide(index);
});
slides.addEventListener('scroll', followSlide, { passive: true });
followSlide();

// After the film, the screenshots follow one another, then the film is offered
// again. The name of the slide fills up as a timer: its end is the signal.
const carousel = document.querySelector('.carousel');
const setTimed = (timed) => slideNames.classList.toggle('timed', timed);
film.addEventListener('ended', async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
  film.load();
  offerFilm(true);
  if (still) return;
  setTimed(true);
  showSlide(1);
});
slideNames.addEventListener('animationend', () => {
  const next = (current + 1) % slides.children.length;
  if (next === 0) setTimed(false);
  showSlide(next);
});
// Whoever takes over the carousel keeps it.
for (const type of ['pointerdown', 'keydown']) carousel.addEventListener(type, () => setTimed(false));
carousel.addEventListener(
  'wheel',
  (event) => {
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) setTimed(false);
  },
  { passive: true },
);
// The timer waits while the carousel is out of view.
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => slideNames.classList.toggle('waiting', !entry.isIntersecting), {
    threshold: 0.3,
  }).observe(slides);
}

// Show the install panel of one system, starting with the visitor's.
const tabs = document.querySelector('.tabs');
const showSystem = (system) => {
  for (const panel of document.querySelectorAll('.panel')) {
    panel.hidden = panel.dataset.panel !== system;
  }
  for (const button of tabs.children) {
    button.setAttribute('aria-pressed', String(button.dataset.os === system));
  }
};
tabs.hidden = false;
tabs.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button) showSystem(button.dataset.os);
});
const agent = navigator.userAgent;
showSystem(/Windows/.test(agent) ? 'windows' : /Linux/.test(agent) && !/Android/.test(agent) ? 'linux' : 'mac');

if (navigator.clipboard) {
  for (const button of document.querySelectorAll('.copy')) {
    button.hidden = false;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.parentElement.querySelector('code').textContent);
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Failed';
      }
      setTimeout(() => (button.textContent = 'Copy'), 2000);
    });
  }
}

// Open screenshots over the page. Modified clicks keep the browser behaviour.
const lightbox = document.querySelector('.lightbox');
for (const link of document.querySelectorAll('.zoom')) {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || !lightbox.showModal) return;
    event.preventDefault();
    const image = lightbox.querySelector('img');
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    lightbox.showModal();
  });
}

// Analytics load only after the visitor accepts.
const CONSENT_KEY = 'overdrive.analytics';
const consent = document.querySelector('.consent');
const settings = document.querySelector('.analytics-settings');
let choice = null;
try {
  choice = localStorage.getItem(CONSENT_KEY);
} catch {
  // Without storage, the question is asked on each visit.
}

const loadAnalytics = () => {
  if (document.querySelector('script[data-website-id]')) return;
  const script = document.createElement('script');
  script.defer = true;
  script.src = 'https://analytics.clementherve.fr/script.js';
  script.dataset.websiteId = '54835c91-db40-42fe-8fc4-ddf9b7b9e36b';
  document.head.append(script);
};

consent.addEventListener('click', (event) => {
  const button = event.target.closest('[data-consent]');
  if (!button) return;
  choice = button.dataset.consent;
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // The choice applies to this visit only.
  }
  consent.hidden = true;
  if (choice === 'granted') {
    loadAnalytics();
  } else if (document.querySelector('script[data-website-id]')) {
    // A loaded tracker can only be removed by reloading the page.
    location.reload();
  }
});

settings.hidden = false;
settings.addEventListener('click', () => (consent.hidden = false));

if (choice === 'granted') loadAnalytics();
else if (choice !== 'denied') consent.hidden = false;
