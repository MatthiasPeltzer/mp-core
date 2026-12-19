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
      const isOpenOrTransitioning = target instanceof HTMLElement
        && (target.classList.contains('show') || target.classList.contains('collapsing'));
      if (isOpenOrTransitioning) {
        return target;
      }
    }

    return triggerButton.closest(`${collapseSelector}.show, ${collapseSelector}.collapsing`);
  }

  return eventTarget.closest(`${collapseSelector}.show, ${collapseSelector}.collapsing`);
}

function closeAfterTransition(collapse, triggerButton, attempts = 0) {
  if (collapse.classList.contains('collapsing')) {
    if (attempts < 100) {
      setTimeout(() => closeAfterTransition(collapse, triggerButton, attempts + 1), 10);
    }
    return;
  }

  if (collapse.classList.contains('show')) {
    triggerButton.click();
  }
}

/**
 * Adds layered Escape handling without importing Bootstrap component instances.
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
    );

    if (openCollapse instanceof HTMLElement) {
      const triggerButton = document.querySelector(`[data-bs-target="#${openCollapse.id}"]`);
      if (triggerButton instanceof HTMLElement) {
        event.preventDefault();
        event.stopImmediatePropagation();
        triggerButton.focus({ preventScroll: true });

        if (openCollapse.classList.contains('collapsing')) {
          // Bootstrap ignores hide requests while the opening transition is active.
          closeAfterTransition(openCollapse, triggerButton);
        } else {
          triggerButton.click();
        }
        return;
      }
    }

    const eventContainer = event.target instanceof HTMLElement
      ? event.target.closest('.dropdown-menu.show')
      : null;
    const openMenu = eventContainer instanceof HTMLElement
      ? eventContainer
      : container.querySelector('.dropdown-menu.show');

    if (openMenu instanceof HTMLElement) {
      const toggle = document.querySelector(`[aria-controls="${openMenu.id}"]`);
      if (toggle instanceof HTMLElement) {
        event.preventDefault();
        event.stopImmediatePropagation();
        toggle.click();
        toggle.focus({ preventScroll: true });
      }
    }
  }, true);
}
