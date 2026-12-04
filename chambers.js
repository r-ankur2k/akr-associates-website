const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));
nav.onclick = () => setMenu(false);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {setMenu(false); menu.focus();}
});

const enquiry = document.querySelector('#email-form');
enquiry.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(enquiry);
  const lines = ['Dear Mr Rai,', '', fields.get('message')];
  if (fields.get('preferred')) lines.push('', 'Preferred appointment date: ' + fields.get('preferred'));
  lines.push('', 'Regards,', fields.get('sender'));
  const subject = encodeURIComponent(fields.get('topic'));
  const body = encodeURIComponent(lines.join('\r\n'));
  document.querySelector('#email-help').hidden = false;
  window.location.href = 'mailto:advocateakrai86@gmail.com?subject=' + subject + '&body=' + body;
});

const siteHeader = document.querySelector('body > header');
const contactDock = document.querySelector('.mobileDock');

function updatePanelInsets() {
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--site-header-height', siteHeader.offsetHeight + 'px');
  rootStyle.setProperty('--site-dock-height', contactDock.offsetHeight + 'px');
}

updatePanelInsets();
const panelInsets = new ResizeObserver(updatePanelInsets);
panelInsets.observe(siteHeader);
panelInsets.observe(contactDock);

const panelVisibility = new IntersectionObserver(entries => {
  for (const entry of entries) {
    entry.target.classList.toggle('panel-in-view', entry.isIntersecting);
  }
}, { rootMargin: '-18% 0px -18% 0px' });

document.querySelectorAll('main > section:not(#home)').forEach(section => {
  panelVisibility.observe(section);
});

const desktopPanelScroll = matchMedia(
  '(min-width: 881px) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)'
);
const scrollPanels = Array.from(document.querySelectorAll('main > section'));
const scrollRoot = document.documentElement;
let lastWheelEvent = -Infinity;
let panelMovingUntil = 0;

function syncDesktopPanelScroll() {
  scrollRoot.classList.toggle('panel-wheel', desktopPanelScroll.matches);
}

syncDesktopPanelScroll();
desktopPanelScroll.addEventListener('change', syncDesktopPanelScroll);

window.addEventListener('wheel', event => {
  if (!desktopPanelScroll.matches || !event.cancelable || event.ctrlKey ||
      Math.abs(event.deltaX) >= Math.abs(event.deltaY) ||
      document.querySelector('dialog[open]') ||
      event.target.closest('textarea, select, nav.open')) return;

  const now = performance.now();
  const sameGesture = now - lastWheelEvent < 160;
  lastWheelEvent = now;
  if (now < panelMovingUntil || (panelMovingUntil && sameGesture)) {
    event.preventDefault();
    return;
  }
  panelMovingUntil = 0;

  const down = event.deltaY > 0;
  const headerHeight = siteHeader.offsetHeight;
  const currentIndex = scrollPanels.findLastIndex(panel =>
    panel.getBoundingClientRect().top <= headerHeight + 3
  );
  const current = scrollPanels[currentIndex]?.getBoundingClientRect();
  if (!current || (down && current.bottom > innerHeight + 3) ||
      (!down && current.top < headerHeight - 3)) return;

  const next = scrollPanels[currentIndex + (down ? 1 : -1)];
  if (!next) return;

  const target = next.getBoundingClientRect();
  const top = scrollY + (down ? target.top - headerHeight :
    Math.max(target.top - headerHeight, target.bottom - innerHeight));

  event.preventDefault();
  panelMovingUntil = now + 640;
  window.scrollTo({ top, behavior: 'smooth' });
}, { passive: false });

const sectionLinks = Array.from(siteHeader.querySelectorAll('a[href^="#"]'));
let currentSection;
let scrollFrame;

function updateNavigation() {
  scrollFrame = 0;
  const midpoint = (innerHeight + siteHeader.offsetHeight - contactDock.offsetHeight) / 2;
  const section = scrollPanels.findLast(panel => panel.getBoundingClientRect().top <= midpoint);
  if (section && section !== currentSection) {
    currentSection = section;
    for (const link of sectionLinks) {
      if (link.hash === '#' + section.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  const distance = scrollRoot.scrollHeight - innerHeight;
  const progress = distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0;
  siteHeader.style.setProperty('--reading-progress', progress);
}

function scheduleNavigationUpdate() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateNavigation);
}

window.addEventListener('scroll', scheduleNavigationUpdate, { passive: true });
window.addEventListener('resize', scheduleNavigationUpdate);
new ResizeObserver(scheduleNavigationUpdate).observe(document.body);
updateNavigation();

document.querySelector('#copy-email').addEventListener('click', async () => {
  const address = document.querySelector('.email-direct a');
  const status = document.querySelector('#copy-status');
  try {
    await navigator.clipboard.writeText(address.textContent);
    status.textContent = 'Email address copied.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Address selected. Use Copy to copy it.';
  }
});
