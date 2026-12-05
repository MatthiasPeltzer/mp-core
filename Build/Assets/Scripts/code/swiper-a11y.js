import {
  carouselInstructionsForVariant,
  carouselNavRegionLabel,
  createSwiperA11yParams,
  formatCarouselNavButtonLabel,
  formatSlideAnnouncement,
  formatThumbButtonLabel,
  i18n,
  paginationBulletLabel,
  skipPastCarouselLabel
} from './i18n.js';

const LIVE_SELECTOR = '[data-swiper-live-region]';
const INSTRUCTIONS_SELECTOR = '[data-swiper-carousel-instructions]';

/**
 * Omit titles already exposed in the slide DOM (heading via aria-labelledby, alt on the graphic).
 *
 * @param {{ title?: string, titleIsImageAlt?: boolean, titleFromHeading?: boolean } | undefined} meta
 * @returns {string}
 */
function titleForAnnouncement(meta) {
  if (!meta?.title || meta.titleIsImageAlt || meta.titleFromHeading) {
    return '';
  }
  return meta.title;
}

/**
 * Heading / link context for next-prev hints (not for live region or graphics).
 *
 * @param {{ title?: string, titleIsImageAlt?: boolean } | undefined} meta
 * @returns {string}
 */
function titleForNavHint(meta) {
  if (!meta?.title || meta.titleIsImageAlt) {
    return '';
  }
  return meta.title;
}

/**
 * @param {HTMLElement} host
 * @returns {HTMLElement}
 */
function ensureLiveRegion(host) {
  if (!host) {
    return document.createElement('div');
  }
  let region = host.querySelector(LIVE_SELECTOR);
  if (!region) {
    region = document.createElement('div');
    region.className = 'visually-hidden';
    region.setAttribute('data-swiper-live-region', '');
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'polite');
    region.setAttribute('aria-atomic', 'true');
    host.insertAdjacentElement('afterbegin', region);
  }
  return region;
}

/**
 * @param {HTMLElement} host
 * @param {string} carouselVariant
 * @param {string | number} instanceId
 * @returns {string}
 */
function ensureCarouselInstructions(host, carouselVariant, instanceId) {
  let el = host.querySelector(INSTRUCTIONS_SELECTOR);
  if (!el) {
    el = document.createElement('p');
    el.className = 'visually-hidden';
    el.setAttribute('data-swiper-carousel-instructions', '');
    el.id = `mpc-carousel-instructions-${instanceId}`;
    host.insertAdjacentElement('afterbegin', el);
  }
  el.textContent = carouselInstructionsForVariant(carouselVariant);
  return el.id;
}

/**
 * @param {HTMLElement | null | undefined} regionHost
 * @param {string} carouselVariant
 * @param {string | number} instanceId
 * @param {string | undefined} carouselLabel
 */
/**
 * @param {HTMLElement} regionHost
 * @param {string} carouselLabel
 */
function applySingleSlideRegion(regionHost, carouselLabel) {
  regionHost.removeAttribute('aria-roledescription');
  regionHost.removeAttribute('aria-describedby');
  regionHost.querySelector(INSTRUCTIONS_SELECTOR)?.remove();
  regionHost.querySelector(LIVE_SELECTOR)?.remove();
  const name = carouselLabel?.trim();
  if (name) {
    regionHost.setAttribute('role', 'region');
    regionHost.setAttribute('aria-label', name);
  } else {
    regionHost.removeAttribute('role');
    regionHost.removeAttribute('aria-label');
  }
}

function setupCarouselRegion(regionHost, carouselVariant, instanceId, carouselLabel) {
  if (!(regionHost instanceof HTMLElement)) {
    return;
  }
  const instructionsId = ensureCarouselInstructions(regionHost, carouselVariant, instanceId);
  const name = carouselLabel?.trim() || carouselNavRegionLabel(carouselVariant);
  regionHost.setAttribute('role', 'region');
  if (i18n.carouselRoleDescription) {
    regionHost.setAttribute('aria-roledescription', i18n.carouselRoleDescription);
  }
  if (name) {
    regionHost.setAttribute('aria-label', name);
  }
  regionHost.setAttribute('aria-describedby', instructionsId);
  if (i18n.carouselKeyShortcuts) {
    regionHost.setAttribute('aria-keyshortcuts', i18n.carouselKeyShortcuts);
  }
}

const SKIP_PAST_SELECTOR = '[data-mpc-skip-past-carousel]';

/**
 * @param {HTMLElement} regionHost
 * @param {string | number} instanceId
 * @param {string} carouselVariant
 */
function ensureCarouselSkipPast(regionHost, instanceId, carouselVariant) {
  const targetId = `mpc-after-carousel-${instanceId}`;
  let target = document.getElementById(targetId);
  if (!target) {
    target = document.createElement('span');
    target.id = targetId;
    target.className = 'visually-hidden';
    target.setAttribute('tabindex', '-1');
    regionHost.insertAdjacentElement('afterend', target);
  }

  let link = regionHost.querySelector(SKIP_PAST_SELECTOR);
  if (!(link instanceof HTMLAnchorElement)) {
    link = document.createElement('a');
    link.href = `#${targetId}`;
    link.className = 'visually-hidden-focusable mpc-skip-past-carousel';
    link.setAttribute('data-mpc-skip-past-carousel', '');
    regionHost.insertBefore(link, regionHost.firstChild);
  }
  link.textContent = skipPastCarouselLabel(carouselVariant);
}

/**
 * Pos1/End jump to first/last slide while focus is inside the carousel region.
 *
 * @param {HTMLElement | null | undefined} regionEl
 * @param {import('swiper').Swiper} swiper
 */
function bindCarouselKeyboardShortcuts(regionEl, swiper) {
  if (!(regionEl instanceof HTMLElement)) {
    return;
  }
  const onKeyDown = (event) => {
    if (swiper.destroyed || !swiper.params) {
      return;
    }
    const target = event.target;
    if (
      target instanceof HTMLElement
      && target.closest('input, textarea, select, [contenteditable="true"]')
    ) {
      return;
    }
    if (!regionEl.contains(document.activeElement)) {
      return;
    }
    if (
      target instanceof HTMLElement
      && target.closest('[role="toolbar"]')
    ) {
      return;
    }
    const total = swiper.slides?.length ?? 0;
    if (total <= 1) {
      return;
    }
    if (event.key === 'Home') {
      event.preventDefault();
      if (swiper.params.loop) {
        swiper.slideToLoop(0);
      } else {
        swiper.slideTo(0);
      }
    } else if (event.key === 'End') {
      event.preventDefault();
      if (swiper.params.loop) {
        swiper.slideToLoop(total - 1);
      } else {
        swiper.slideTo(total - 1);
      }
    }
  };
  regionEl.addEventListener('keydown', onKeyDown);
  swiper.on('destroy', () => {
    regionEl.removeEventListener('keydown', onKeyDown);
  });
}

/**
 * @param {import('swiper').Swiper} swiper
 * @returns {number}
 */
function getLogicalSlideIndex(swiper) {
  if (!swiper?.params) {
    return 0;
  }
  if (swiper.params.loop && typeof swiper.realIndex === 'number') {
    return swiper.realIndex;
  }
  return swiper.activeIndex ?? 0;
}

/**
 * @param {import('swiper').Swiper} swiper
 * @param {'prev' | 'next'} direction
 * @param {number} total
 * @returns {number}
 */
function getTargetSlideIndex(swiper, direction, total) {
  const index = getLogicalSlideIndex(swiper);
  if (direction === 'next') {
    if (swiper.isEnd && !swiper.params.loop) {
      return index;
    }
    if (swiper.params.loop) {
      return (index + 1) % total;
    }
    return Math.min(index + 1, total - 1);
  }
  if (swiper.isBeginning && !swiper.params.loop) {
    return index;
  }
  if (swiper.params.loop) {
    return (index - 1 + total) % total;
  }
  return Math.max(index - 1, 0);
}

/**
 * @param {import('swiper').Swiper} swiper
 * @returns {boolean}
 */
function allowsMultipleFocusableSlides(swiper) {
  const perView = swiper.params?.slidesPerView;
  const effect = swiper.params?.effect;
  if (effect === 'coverflow' || effect === 'cards') {
    return true;
  }
  if (typeof perView === 'number' && perView > 1) {
    return true;
  }
  if (perView === 'auto') {
    return true;
  }
  const perGroup = swiper.params?.grid?.rows ?? 1;
  return perGroup > 1;
}

/**
 * Slides that may receive keyboard focus (inactive slides in fade/grid get inert).
 *
 * @param {import('swiper').Swiper} swiper
 * @returns {Set<Element>}
 */
function getFocusableSlideElements(swiper) {
  if (!swiper?.slides?.length) {
    return new Set();
  }
  if (!allowsMultipleFocusableSlides(swiper)) {
    const active = swiper.slides[swiper.activeIndex];
    return active ? new Set([active]) : new Set();
  }
  const visible = swiper.visibleSlides;
  if (Array.isArray(visible) && visible.length > 0) {
    return new Set(visible);
  }
  const active = swiper.slides[swiper.activeIndex];
  return active ? new Set([active]) : new Set();
}

/**
 * @param {import('swiper').Swiper} swiper
 */
function syncInactiveSlides(swiper) {
  if (!swiper?.slides?.length) {
    return;
  }
  const visible = getFocusableSlideElements(swiper);
  for (const slideEl of swiper.slides) {
    if (!(slideEl instanceof HTMLElement)) {
      continue;
    }
    if (visible.has(slideEl)) {
      slideEl.removeAttribute('inert');
      slideEl.removeAttribute('aria-hidden');
    } else {
      slideEl.setAttribute('inert', '');
      slideEl.setAttribute('aria-hidden', 'true');
    }
  }
}

/**
 * @param {import('swiper').Swiper} swiper
 * @param {HTMLElement | null | undefined} navigationRoot
 * @param {string} carouselVariant
 * @param {Array<{ a11y?: object }>} slidesMeta
 */
function updateCarouselNavigationLabels(swiper, navigationRoot, carouselVariant, slidesMeta) {
  if (!navigationRoot || !swiper?.params) {
    return;
  }
  const total = slidesMeta.length || swiper.slides?.length || 0;
  const prev = navigationRoot.querySelector('.swiper-button-prev');
  const next = navigationRoot.querySelector('.swiper-button-next');

  const prevTarget = getTargetSlideIndex(swiper, 'prev', total);
  const nextTarget = getTargetSlideIndex(swiper, 'next', total);
  const prevUnavailable = swiper.isBeginning && !swiper.params.loop;
  const nextUnavailable = swiper.isEnd && !swiper.params.loop;

  if (prev instanceof HTMLElement) {
    const hint = titleForNavHint(slidesMeta[prevTarget]?.a11y);
    prev.setAttribute(
      'aria-label',
      formatCarouselNavButtonLabel(carouselVariant, 'prev', hint, prevUnavailable)
    );
    prev.removeAttribute('aria-controls');
  }
  if (next instanceof HTMLElement) {
    const hint = titleForNavHint(slidesMeta[nextTarget]?.a11y);
    next.setAttribute(
      'aria-label',
      formatCarouselNavButtonLabel(carouselVariant, 'next', hint, nextUnavailable)
    );
    next.removeAttribute('aria-controls');
  }
}

/**
 * @param {HTMLElement | null | undefined} navigationRoot
 */
function labelNavigationRegion(navigationRoot) {
  if (!(navigationRoot instanceof HTMLElement)) {
    return;
  }
  const label = i18n.carouselNavControls;
  if (!label) {
    return;
  }
  navigationRoot.setAttribute('role', 'group');
  navigationRoot.setAttribute('aria-label', label);
}

/**
 * @param {HTMLElement | null | undefined} navigationRoot
 * @param {string} carouselVariant
 * @param {number} total
 */
function updateBulletPaginationLabels(navigationRoot, carouselVariant, total) {
  if (!navigationRoot || total <= 0) {
    return;
  }
  navigationRoot.querySelectorAll('.swiper-pagination-bullet').forEach((bullet, index) => {
    if (!(bullet instanceof HTMLElement)) {
      return;
    }
    const label = paginationBulletLabel(carouselVariant, index + 1, total);
    if (label) {
      bullet.setAttribute('aria-label', label);
    }
    if (!bullet.hasAttribute('tabindex')) {
      bullet.setAttribute('tabindex', '0');
    }
    if (!bullet.getAttribute('role')) {
      bullet.setAttribute('role', 'button');
    }
  });
}

/**
 * @param {HTMLElement | null | undefined} navigationRoot
 */
function hideFractionPaginationFromAssistiveTech(navigationRoot) {
  if (!navigationRoot) {
    return;
  }
  const fraction = navigationRoot.querySelector('.swiper-pagination-fraction');
  if (!(fraction instanceof HTMLElement)) {
    return;
  }
  fraction.setAttribute('aria-hidden', 'true');
  fraction.setAttribute('role', 'presentation');
  fraction.querySelectorAll('.swiper-pagination-current, .swiper-pagination-total, span')
    .forEach((node) => {
      if (node instanceof HTMLElement) {
        node.setAttribute('aria-hidden', 'true');
      }
    });
}

/**
 * Link slide groups to in-slide headings when present.
 *
 * @param {import('swiper').Swiper} swiper
 * @param {number} instanceId
 */
function linkSlidesToHeadings(swiper, instanceId) {
  if (!swiper?.slides?.length) {
    return;
  }
  swiper.slides.forEach((slideEl, index) => {
    if (!(slideEl instanceof HTMLElement)) {
      return;
    }
    const heading = slideEl.querySelector('h1, h2, h3, h4, h5, h6');
    if (!(heading instanceof HTMLElement)) {
      slideEl.removeAttribute('aria-labelledby');
      return;
    }
    if (!heading.id) {
      heading.id = `mpc-swiper-heading-${instanceId}-${index}`;
    }
    slideEl.setAttribute('aria-labelledby', heading.id);
  });
}

/**
 * @param {import('swiper').Swiper} swiper
 * @param {{
 *   slidesMeta: Array<{ a11y?: { title?: string, summary?: string } }>,
 *   carouselVariant: string,
 *   liveRegionHost: HTMLElement | null | undefined,
 *   regionHost: HTMLElement | null | undefined,
 *   navigationRoot: HTMLElement | null | undefined,
 *   instanceId: string | number,
 *   carouselLabel?: string,
 * }} options
 */
export function bindSwiperA11y(swiper, options) {
  const {
    slidesMeta,
    carouselVariant,
    liveRegionHost,
    regionHost,
    navigationRoot,
    instanceId,
    carouselLabel
  } = options;
  if (!swiper) {
    return;
  }

  const regionEl = regionHost ?? liveRegionHost ?? swiper.el?.parentElement;
  const totalSlides = slidesMeta.length || swiper.slides?.length || 0;

  if (totalSlides <= 1) {
    if (regionEl instanceof HTMLElement) {
      applySingleSlideRegion(regionEl, carouselLabel ?? '');
    }
    return;
  }

  const liveRegion = ensureLiveRegion(liveRegionHost ?? regionEl);

  setupCarouselRegion(regionEl, carouselVariant, instanceId, carouselLabel);
  if (regionEl instanceof HTMLElement) {
    ensureCarouselSkipPast(regionEl, instanceId, carouselVariant);
  }
  bindCarouselKeyboardShortcuts(regionEl, swiper);

  let positionAnnounced = false;

  const announceSlidePosition = () => {
    if (swiper.destroyed || !swiper.params) {
      return;
    }
    const index = getLogicalSlideIndex(swiper);
    const meta = slidesMeta[index]?.a11y ?? slidesMeta[index] ?? {};
    const title = titleForAnnouncement(meta);
    const total = slidesMeta.length || swiper.slides?.length || 0;
    const message = formatSlideAnnouncement(index + 1, total, title, carouselVariant);
    if (message) {
      liveRegion.textContent = message;
    }
    positionAnnounced = true;
  };

  const syncAll = () => {
    const total = slidesMeta.length || swiper.slides?.length || 0;
    syncInactiveSlides(swiper);
    linkSlidesToHeadings(swiper, instanceId);
    labelNavigationRegion(navigationRoot);
    updateCarouselNavigationLabels(swiper, navigationRoot, carouselVariant, slidesMeta);
    updateBulletPaginationLabels(navigationRoot, carouselVariant, total);
    hideFractionPaginationFromAssistiveTech(navigationRoot);
  };

  const onSlideChange = () => {
    syncAll();
    announceSlidePosition();
  };

  swiper.on('slideChangeTransitionStart', syncAll);
  swiper.on('slideChangeTransitionEnd', onSlideChange);
  swiper.on('paginationUpdate', () => {
    hideFractionPaginationFromAssistiveTech(navigationRoot);
    const total = slidesMeta.length || swiper.slides?.length || 0;
    updateBulletPaginationLabels(navigationRoot, carouselVariant, total);
  });
  swiper.on('resize', () => syncInactiveSlides(swiper));
  swiper.on('update', () => syncAll());

  syncAll();

  if (regionEl instanceof HTMLElement) {
    regionEl.addEventListener(
      'focusin',
      () => {
        if (!positionAnnounced) {
          announceSlidePosition();
        }
      },
      { passive: true }
    );
  }
}

/**
 * @param {string} carouselVariant
 * @returns {ReturnType<typeof createSwiperA11yParams>}
 */
export function getSwiperA11yModuleConfig(carouselVariant) {
  return createSwiperA11yParams(carouselVariant);
}

/**
 * @param {{ a11y?: { title?: string } }} slide
 * @param {number} index
 * @param {number} total
 * @returns {string}
 */
export function getThumbAriaLabel(slide, index, total) {
  const title = slide?.a11y?.title ?? '';
  return formatThumbButtonLabel(index + 1, total, title);
}