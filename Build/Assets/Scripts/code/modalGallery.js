import { debounce } from './Utils/domUtils.js';

function getSlides(carousel) {
  return [...carousel.querySelectorAll('.carousel-item:not(.carousel-item-clone)')];
}

function syncActiveSlide(carousel, targetIndex) {
  const items = getSlides(carousel);
  if (items.length === 0) return;

  const index = (targetIndex + items.length) % items.length;
  items.forEach((item, itemIndex) => {
    const active = itemIndex === index;
    item.classList.toggle('active', active);
    item.setAttribute('aria-hidden', active ? 'false' : 'true');
    item.toggleAttribute('inert', !active);
  });

  const counter = carousel.closest('.dialog')
    ?.querySelector('[data-mpc-carousel-counter]');
  if (counter instanceof HTMLElement) {
    const separator = counter.dataset.mpcCounterSeparator ?? '/';
    counter.textContent = `${index + 1} ${separator} ${items.length}`;
  }
}

function initCarouselControls() {
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest('[data-mpc-slide]');
    if (!(control instanceof HTMLAnchorElement)) return;

    const carousel = document.querySelector(control.hash);
    if (!(carousel instanceof HTMLElement)) return;

    event.preventDefault();
    const items = getSlides(carousel);
    const activeIndex = items.findIndex((item) => item.classList.contains('active'));
    const direction = control.dataset.mpcSlide === 'prev' ? -1 : 1;
    syncActiveSlide(carousel, activeIndex + direction);
  });

  document.querySelectorAll('.dialog .carousel').forEach((carousel) => {
    const dialog = carousel.closest('.dialog');
    const activeIndex = getSlides(carousel).findIndex((item) => item.classList.contains('active'));
    syncActiveSlide(carousel, Math.max(activeIndex, 0));

    let gallerySlider;
    dialog.addEventListener('show.bs.dialog', ({ relatedTarget }) => {
      gallerySlider = null;
      if (relatedTarget instanceof HTMLElement && relatedTarget.hasAttribute('data-mpc-slide-to')) {
        syncActiveSlide(carousel, Number(relatedTarget.dataset.mpcSlideTo));
        gallerySlider = relatedTarget.closest('.swiper-gallery.gallery-slider');
      }
    });
    dialog.addEventListener('hidden.bs.dialog', () => {
      if (!gallerySlider) return;

      const index = getSlides(carousel).findIndex((item) => item.classList.contains('active'));
      gallerySlider.dispatchEvent(new CustomEvent('mpc:gallery:restore-slide', { detail: index }));
      gallerySlider = null;
    });
  });
}

function updateImageSizes() {
  const maxHeight = window.innerHeight * 0.75;
  
  document.querySelectorAll('.carousel-item img, .dialog-body img').forEach(img => {
    img.style.maxHeight = `${maxHeight}px`;
    img.style.width = 'auto';
  });
}

if (document.querySelector('.dialog')) {
  initCarouselControls();
  updateImageSizes();
  window.addEventListener('resize', debounce(updateImageSizes, 100));
}
