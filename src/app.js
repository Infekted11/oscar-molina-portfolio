const themeButton = document.querySelector('.theme-toggle');
const themeColors = { red: '#fa382b', green: '#0eb04f', purple: '#aa21ff' };
const favicon = document.querySelector('link[rel="icon"]');
const defaultFavicon = favicon.getAttribute('href');
const colorButtons = [...document.querySelectorAll('.theme-swatch')];
const updateThemeButton = () => {
  const dark = document.documentElement.dataset.theme === 'dark';
  const color = document.documentElement.dataset.color || 'red';
  favicon.href = color === 'red' ? defaultFavicon : defaultFavicon.replace('favicon.svg', `favicon-${color}.svg`);
  themeButton.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  themeButton.setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name="theme-color"]').content = document.documentElement.classList.contains('preview-return') ? '#000000' : dark ? '#20201f' : themeColors[document.documentElement.dataset.color || 'red'];
  colorButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.color === (document.documentElement.dataset.color || 'red'))));
};
themeButton.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('portfolio-theme', theme); } catch {}
  updateThemeButton();
});
colorButtons.forEach(button => button.addEventListener('click', () => {
  document.documentElement.dataset.color = button.dataset.color;
  try { localStorage.setItem('portfolio-color', button.dataset.color); } catch {}
  updateThemeButton();
}));
updateThemeButton();

const menu = document.querySelector('.side-nav');
const menuToggle = document.querySelector('.nav-reveal');
let keyboardNavigation = false;
const usesTapNavigation = () => matchMedia('(max-width:700px), (hover:none), (pointer:coarse)').matches;
const setMenuVisible = visible => {
  menu.classList.toggle('is-visible', visible);
  menuToggle.setAttribute('aria-expanded', String(visible));
  menuToggle.setAttribute('aria-label', visible ? 'Hide navigation' : 'Show navigation');
};
const hasKeyboardFocus = () => keyboardNavigation && menu.contains(document.activeElement);
menuToggle.addEventListener('click', () => setMenuVisible(usesTapNavigation() ? !menu.classList.contains('is-visible') : true));
document.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch' || usesTapNavigation()) return;
  if (event.clientX <= 80) setMenuVisible(true);
  else if (event.clientX > menu.getBoundingClientRect().right + 32 && !hasKeyboardFocus()) setMenuVisible(false);
}, { passive: true });
document.addEventListener('pointerdown', event => {
  keyboardNavigation = false;
  if (!menu.contains(event.target) && !menuToggle.contains(event.target)) setMenuVisible(false);
});
document.addEventListener('focusin', event => {
  if (menu.contains(event.target)) setMenuVisible(true);
  else if (!menuToggle.contains(event.target)) setMenuVisible(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Tab') keyboardNavigation = true;
  if (event.key === 'Escape') {
    if (menu.contains(document.activeElement)) document.activeElement.blur();
    setMenuVisible(false);
  }
});
document.documentElement.addEventListener('pointerleave', event => {
  if (event.pointerType !== 'touch' && !usesTapNavigation() && !hasKeyboardFocus()) setMenuVisible(false);
});
document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', () => setMenuVisible(false)));

const reel = document.querySelector('.reel');
if (reel) {
  const panels = [...reel.querySelectorAll('[data-panel]')];
  const dots = [...document.querySelectorAll('.panel-dot')];
  const counter = document.querySelector('[data-current-panel]');
  const status = document.querySelector('[data-panel-status]');
  let active = -1;
  let queued = false;
  const update = () => {
    const middle = reel.getBoundingClientRect().top + reel.clientHeight / 2;
    let closest = 0;
    let distance = Infinity;
    panels.forEach((panel, index) => {
      const bounds = panel.getBoundingClientRect();
      const delta = middle < bounds.top ? bounds.top - middle : middle > bounds.bottom ? middle - bounds.bottom : 0;
      if (delta < distance) { closest = index; distance = delta; }
    });
    if (active !== closest) {
      active = closest;
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === active);
        if (i === active) dot.setAttribute('aria-current', 'step');
        else dot.removeAttribute('aria-current');
      });
      document.querySelectorAll('.nav-link').forEach(link => {
        const selected = panels[active].id === 'contact' ? link.getAttribute('href') === '#contact' : link.getAttribute('aria-current') === 'page';
        link.classList.toggle('is-selected', selected);
      });
      counter.textContent = String(active + 1).padStart(2, '0');
      status.textContent = `${panels[active].dataset.panel}, panel ${active + 1} of ${panels.length}`;
    }
    queued = false;
  };
  reel.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  new ResizeObserver(update).observe(reel);
  const observer = new IntersectionObserver(update, { root: reel, threshold: [0, .25, .5, .75, 1] });
  panels.forEach(panel => observer.observe(panel));
  // Native wheel and touch scrolling retain their normal momentum and CSS snap.
  // Keyboard paging applies only when the user is not interacting with a control.
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.target.closest('a,button,summary,input,textarea,select,[contenteditable="true"]')) return;
    let target;
    if (['ArrowDown', 'PageDown'].includes(event.key) || (event.key === ' ' && !event.shiftKey)) target = active + 1;
    if (['ArrowUp', 'PageUp'].includes(event.key) || (event.key === ' ' && event.shiftKey)) target = active - 1;
    if (event.key === 'Home') target = 0;
    if (event.key === 'End') target = panels.length - 1;
    if (target === undefined) return;
    event.preventDefault();
    panels[Math.max(0, Math.min(target, panels.length - 1))].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
  });
  document.querySelectorAll('.skill').forEach(skill => skill.addEventListener('toggle', () => {
    if (skill.open) skill.closest('.skill-list').querySelectorAll('.skill').forEach(other => { if (other !== skill) other.open = false; });
  }));
  update();
}

const filters = [...document.querySelectorAll('[data-filter]')];
filters.forEach(button => button.addEventListener('click', () => {
  const filter = button.dataset.filter;
  filters.forEach(other => {
    const selected = button === other;
    other.classList.toggle('is-active', selected);
    other.setAttribute('aria-pressed', String(selected));
  });
  let count = 0;
  document.querySelectorAll('[data-category]').forEach(project => {
    project.hidden = filter !== 'all' && project.dataset.category !== filter;
    if (!project.hidden) count++;
  });
  document.querySelector('[data-filter-status]').textContent = `${count} ${count === 1 ? 'collection' : 'collections'} shown`;
}));

// Match the fluid renderer's viewport-anchored 10px cells on desktop.
const positionPixelNavigation = () => {
  document.documentElement.style.setProperty('--pixel-menu-top', `${Math.round((innerHeight / 2 - 140) / 10) * 10}px`);
  document.documentElement.style.setProperty('--pixel-chevron-top', `${Math.round((innerHeight / 2 - 15) / 10) * 10}px`);
};
positionPixelNavigation();
window.addEventListener('resize', positionPixelNavigation, { passive: true });

document.querySelectorAll('[data-open-preview]').forEach(link => {
  const frame = link.closest('.site-preview-panel').querySelector('.site-preview-frame');
  const container = frame.closest('.reel');
  const panel = frame.closest('.site-preview-panel');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const animatePreview = async returning => {
    const { top, left, width, height } = frame.getBoundingClientRect();
    container.classList.add('opening-preview');
    const preview = { top: top + 'px', left: left + 'px', width: width + 'px', height: height + 'px', borderRadius: '22px' };
    const fullscreen = { top: '0px', left: '0px', width: '100%', height: '100%', borderRadius: '0px' };
    const transition = frame.animate(returning ? [fullscreen, preview] : [preview, fullscreen], {
      duration: 500, easing: 'cubic-bezier(.22,1,.36,1)', delay: returning ? 200 : 0, fill: 'forwards'
    });
    try {
      await transition.finished;
    } finally {
      if (returning) container.classList.remove('opening-preview');
      transition.cancel();
    }
  };

  const returnToPreview = () => {
    if (location.hash !== '#return-preview') return;
    history.replaceState(history.state, '', '#preview');
    panel.scrollIntoView({ behavior: 'instant' });
    document.querySelector('.load-overlay')?.remove();
    const root = document.documentElement;
    root.classList.remove('js-loading');
    if (!root.classList.contains('preview-return')) {
      // A hash change inside an already visible preview needs no loading cover.
      if (!reducedMotion.matches) animatePreview(true);
      return;
    }

    if (!reducedMotion.matches) container.classList.add('opening-preview');
    const revealPreview = () => {
      clearTimeout(timeout);
      frame.removeEventListener('load', revealPreview);
      // Let the browser paint the loaded iframe behind the black cover first.
      requestAnimationFrame(() => requestAnimationFrame(() => {
        container.classList.remove('opening-preview');
        panel.scrollIntoView({ behavior: 'instant' });
        if (!reducedMotion.matches) animatePreview(true);
        root.classList.remove('preview-return');
        updateThemeButton();
      }));
    };
    const timeout = setTimeout(revealPreview, 5000);
    frame.addEventListener('load', revealPreview, { once: true });
    frame.loading = 'eager';
  };
  if (link.hasAttribute('data-return-preview')) {
    window.addEventListener('hashchange', returnToPreview);
    returnToPreview();
  }

  link.addEventListener('click', async event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (container.classList.contains('opening-preview')) return;
    if (!reducedMotion.matches) await animatePreview(false);
    history.replaceState({ ...history.state, returnToPreview: true }, '');
    window.location.assign(link.href);
  });
  window.addEventListener('pageshow', () => {
    if (!history.state?.returnToPreview) return;
    const { returnToPreview, ...state } = history.state;
    history.replaceState(state, '');
    requestAnimationFrame(() => frame.closest('.site-preview-panel').scrollIntoView({ behavior: 'instant' }));
  });
  window.addEventListener('pagehide', () => container.classList.remove('opening-preview'));
});
