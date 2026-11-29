// Everything here is an enhancement: the page is complete without it.
const root = document.documentElement;

const themeButton = document.querySelector('.theme');
themeButton.hidden = false;
themeButton.addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  try {
    localStorage.setItem('overdrive.theme', next);
  } catch {
    // Without storage, the choice applies to this visit only.
  }
});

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
