import Collapse from 'bootstrap/js/dist/collapse.js';

/**
 * @param {HTMLElement} container
 * @param {EventTarget|null} eventTarget
 * @param {string} collapseButtonSelector
 * @param {string} collapseSelector
 * @returns {HTMLElement|null}
 */
function getTargetOpenCollapse(
  container,
  eventTarget,
  collapseButtonSelector,
  collapseSelector
) {
  if (!(eventTarget instanceof HTMLElement)) return null;

  const triggerButton = eventTarget.closest(collapseButtonSelector);
  if (triggerButton instanceof HTMLElement) {
    const targetSelector = triggerButton.getAttribute('data-bs-target');
    if (targetSelector) {
      const target = container.querySelector(targetSelector);
      if (target instanceof HTMLElement && target.classList.contains('show')) {
        return target;
      }
    }

    return triggerButton.closest(`${collapseSelector}.show`);
  }

  return eventTarget.closest(`${collapseSelector}.show`);
}

function getDeepestOpenCollapse(container, collapseSelector) {
  const openCollapses = [...container.querySelectorAll(`${collapseSelector}.show`)];
  return openCollapses.findLast(
    (collapse) => !openCollapses.some(
      (other) => other !== collapse && collapse.contains(other)
    )
  ) ?? null;
}

function hideCollapse(collapse, triggerButton) {
  const instance = Collapse.getOrCreateInstance(collapse);
  const hideAfterOpen = () => {
    void instance.hide();
  };
  const removePendingHide = () => {
    collapse.removeEventListener('shown.bs.collapse', hideAfterOpen);
    triggerButton.focus({ preventScroll: true });
  };

  collapse.addEventListener('shown.bs.collapse', hideAfterOpen, { once: true });
  collapse.addEventListener('hidden.bs.collapse', removePendingHide, { once: true });
  void instance.hide();
}

/**
 * Adds layered Escape handling for Collapse, Menu, and Drawer state.
 *
 * @param {{ container: HTMLElement, collapseButtonSelector: string, collapseSelector?: string }} config
 */
export function registerTieredEscapeHandler({
  container,
  collapseButtonSelector,
  collapseSelector = '.collapse'
}) {
  // Bootstrap handles delegated Escape events during document capture.
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (!(event.target instanceof Node) || !container.contains(event.target)) return;

    const openCollapse = getTargetOpenCollapse(
      container,
      event.target,
      collapseButtonSelector,
      collapseSelector
    ) ?? getDeepestOpenCollapse(container, collapseSelector);

    if (openCollapse instanceof HTMLElement) {
      const triggerButton = document.querySelector(`[data-bs-target="#${openCollapse.id}"]`);
      if (triggerButton instanceof HTMLElement) {
        event.preventDefault();
        event.stopImmediatePropagation();
        triggerButton.focus({ preventScroll: true });

        hideCollapse(openCollapse, triggerButton);
        return;
      }
    }

    const eventContainer = event.target instanceof HTMLElement
      ? event.target.closest('.menu.show')
      : null;
    const openMenu = eventContainer instanceof HTMLElement
      ? eventContainer
      : container.querySelector('.menu.show');

    if (openMenu instanceof HTMLElement) {
      const toggle = document.querySelector(`[aria-controls="${openMenu.id}"]`);
      if (toggle instanceof HTMLElement) {
        event.preventDefault();
        event.stopImmediatePropagation();
        toggle.click();
        toggle.focus({ preventScroll: true });
      }
      return;
    }

    const openDrawer = container.querySelector('dialog.drawer[open]');
    if (openDrawer instanceof HTMLDialogElement) {
      const toggle = document.querySelector(`[data-bs-target="#${openDrawer.id}"]`);
      if (toggle instanceof HTMLElement) {
        event.preventDefault();
        event.stopImmediatePropagation();
        toggle.click();
        toggle.focus({ preventScroll: true });
      }
    }
  }, true);
}
