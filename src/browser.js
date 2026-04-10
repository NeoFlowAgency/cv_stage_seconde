const TABS = [
  { label: 'Neoflow BOS', url: 'https://neoflow-bos.vercel.app' },
  { label: 'My Jarvis', url: 'https://jarvis.neoflow-agency.cloud' },
  { label: 'NEO Robot', url: 'https://aria-7f63l2o1y-neoflow-agencys-projects.vercel.app' },
  { label: 'N8N', url: 'https://n8n.neoflow-agency.cloud' },
];

let currentTabIndex = 0;

function applyTheme(isDay) {
  const fakeBrowser = document.getElementById('fake-browser');
  if (!fakeBrowser) return;
  fakeBrowser.classList.toggle('light', isDay);
}

function switchTab(index) {
  currentTabIndex = index;
  const tab = TABS[index];

  // Update active tab visual
  const tabEls = document.querySelectorAll('.browser-tab');
  tabEls.forEach((el, i) => {
    el.classList.toggle('active', i === index);
  });

  // Update URL bar and title
  document.getElementById('browser-url').value = tab.url;
  const titleEl = document.getElementById('browser-title');
  if (titleEl) titleEl.textContent = tab.label;

  // Hide blocked message
  const blocked = document.getElementById('browser-blocked');
  blocked.classList.add('hidden');

  // Load iframe — set handler before src to avoid stale-closure on blank load
  const iframe = document.getElementById('browser-iframe');
  iframe.onload = () => {
    try {
      const doc = iframe.contentDocument;
      if (!doc) showBlocked(tab.url);
    } catch (e) {
      // SecurityError — cross-origin content loaded fine (not blocked)
    }
  };
  iframe.src = tab.url;
}

function showBlocked(url) {
  const blocked = document.getElementById('browser-blocked');
  blocked.classList.remove('hidden');

  const externalBtn = document.getElementById('browser-open-external');
  // Remove any existing listener to avoid stacking
  const newBtn = externalBtn.cloneNode(true);
  externalBtn.parentNode.replaceChild(newBtn, externalBtn);
  newBtn.addEventListener('click', () => {
    window.open(url, '_blank', 'noopener,noreferrer');
  });
}

function openBrowser(tabIndex = 0) {
  const overlay = document.getElementById('browser-overlay');
  overlay.classList.remove('hidden');

  // Render tabs
  const tabsContainer = document.getElementById('browser-tabs');
  tabsContainer.innerHTML = '';
  TABS.forEach((tab, i) => {
    const el = document.createElement('div');
    el.className = 'browser-tab';
    el.textContent = tab.label;
    el.addEventListener('click', () => switchTab(i));
    tabsContainer.appendChild(el);
  });

  switchTab(tabIndex);
}

function closeBrowser() {
  const overlay = document.getElementById('browser-overlay');
  overlay.classList.add('hidden');

  const iframe = document.getElementById('browser-iframe');
  iframe.src = '';
}

export function initBrowser() {
  // Listen for screen click → open browser
  window.addEventListener('object:selected', (e) => {
    if (e.detail?.panelType === 'browser') {
      openBrowser(0);
    }
  });

  // Theme sync
  window.addEventListener('themeChanged', (e) => {
    applyTheme(e.detail?.isDay);
  });

  // Close button (red traffic light)
  document.getElementById('browser-close').addEventListener('click', closeBrowser);

  // Backdrop click (clicking the overlay outside the fake browser)
  const overlay = document.getElementById('browser-overlay');
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      closeBrowser();
    }
  });

  // Address bar navigation buttons
  document.getElementById('browser-back').addEventListener('click', () => {
    try {
      const iframe = document.getElementById('browser-iframe');
      iframe.contentWindow?.history.back();
    } catch (e) {
      // Silently ignore cross-origin errors
    }
  });

  document.getElementById('browser-forward').addEventListener('click', () => {
    try {
      const iframe = document.getElementById('browser-iframe');
      iframe.contentWindow?.history.forward();
    } catch (e) {
      // Silently ignore cross-origin errors
    }
  });

  document.getElementById('browser-reload').addEventListener('click', () => {
    const iframe = document.getElementById('browser-iframe');
    // Reload trick
    // eslint-disable-next-line no-self-assign
    iframe.src = iframe.src;
  });
}
