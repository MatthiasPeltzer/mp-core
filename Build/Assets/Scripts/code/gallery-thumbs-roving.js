import { thumbToolbarLabel } from './i18n.js';

const THUMB_SELECTOR = '.gallery-thumb-button';

/**
 * One tab stop for the thumb strip; arrow keys move between thumbnails.
 *
 * @param {HTMLElement} stripEl
 * @param {{
 *   getActiveIndex: () => number,
 *   onSelect: (index: number) => void,
 * }} options
 * @returns {{ syncFromSlide: (activeIndex: number) => void, destroy: () => void }}
 */
export function bindGalleryThumbsRoving(stripEl, options) {
  if (!(stripEl instanceof HTMLElement)) {
    return { syncFromSlide() {}, destroy() {} };
  }

  const { getActiveIndex, onSelect } = options;

  stripEl.setAttribute('role', 'toolbar');
  const toolbarLabel = thumbToolbarLabel();
  if (toolbarLabel) {
    stripEl.setAttribute('aria-label', toolbarLabel);
  }

  /** @returns {HTMLButtonElement[]} */
  const getButtons = () => (
    Array.from(stripEl.querySelectorAll(THUMB_SELECTOR)).filter(
      (el) => el instanceof HTMLButtonElement
    )
  );

  /**
   * @param {number} tabIndex
   */
  const syncTabStops = (tabIndex) => {
    const buttons = getButtons();
    if (!buttons.length) {
      return;
    }
    const clamped = Math.max(0, Math.min(tabIndex, buttons.length - 1));
    buttons.forEach((btn, index) => {
      btn.tabIndex = index === clamped ? 0 : -1;
    });
  };

  /**
   * @param {number} index
   */
  const focusButton = (index) => {
    const buttons = getButtons();
    if (!buttons.length) {
      return;
    }
    const clamped = Math.max(0, Math.min(index, buttons.length - 1));
    syncTabStops(clamped);
    buttons[clamped].focus();
  };

  /** @param {KeyboardEvent} event */
  const onKeyDown = (event) => {
    if (!stripEl.contains(document.activeElement)) {
      return;
    }
    const buttons = getButtons();
    if (!buttons.length) {
      return;
    }
    const current = buttons.indexOf(
      document.activeElement instanceof HTMLButtonElement ? document.activeElement : null
    );

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      event.stopPropagation();
      const next = current < 0 ? getActiveIndex() : Math.min(current + 1, buttons.length - 1);
      focusButton(next);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      event.stopPropagation();
      const next = current < 0 ? getActiveIndex() : Math.max(current - 1, 0);
      focusButton(next);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.stopPropagation();
      event.preventDefault();
      focusButton(event.key === 'Home' ? 0 : buttons.length - 1);
    } else if ((event.key === 'Enter' || event.key === ' ') && current >= 0) {
      event.preventDefault();
      onSelect(current);
    }
  };

  /** @param {FocusEvent} event */
  const onFocusIn = (event) => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement) || !target.matches(THUMB_SELECTOR)) {
      return;
    }
    const buttons = getButtons();
    const idx = buttons.indexOf(target);
    if (idx >= 0) {
      syncTabStops(idx);
    }
  };

  stripEl.addEventListener('keydown', onKeyDown);
  stripEl.addEventListener('focusin', onFocusIn);
  syncTabStops(getActiveIndex());

  return {
    syncFromSlide(activeIndex) {
      const buttons = getButtons();
      const activeEl = document.activeElement;
      const focusedInStrip =
        activeEl instanceof HTMLElement
        && stripEl.contains(activeEl)
        && activeEl.matches(THUMB_SELECTOR);
      if (focusedInStrip) {
        const idx = buttons.indexOf(activeEl);
        if (idx >= 0) {
          syncTabStops(idx);
        }
        return;
      }
      syncTabStops(activeIndex);
    },
    destroy() {
      stripEl.removeEventListener('keydown', onKeyDown);
      stripEl.removeEventListener('focusin', onFocusIn);
      stripEl.removeAttribute('role');
      stripEl.removeAttribute('aria-label');
      getButtons().forEach((btn) => {
        btn.removeAttribute('tabindex');
      });
    }
  };
}