import {
  closeButtonMessage,
  submenuButtonLabel
} from './../../i18n.js';

import {
  toggleNavState,
  closeOtherSubmenus,
  openCurrentPageParents,
  scrollToCurrentElement
} from '../../Utils/domUtils.js';

import {
  closeNavMessage,
  closeTitleMessage,
  openNavMessage,
  openTitleMessage
} from './../../i18n.js';

const CONFIG = {
  container: '#main-menu',
  buttonSelector: '.btn-open',
  menuSelector: '.collapse'
};

/**
 * @param {HTMLElement} button
 * @param {boolean} isOpen
 */
function updateButtonState(button, isOpen) {
  if (!button) return;

  const label = submenuButtonLabel(button, isOpen);
  const buttonText = button.querySelector('.visually-hidden');
  if (buttonText) {
    buttonText.textContent = label;
  }

  button.setAttribute('title', label);
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  button.classList.toggle('collapsed', !isOpen);
}

function syncAllButtonStates() {
  document.querySelectorAll(`${CONFIG.container} ${CONFIG.buttonSelector}`).forEach(button => {
    const targetMenuId = button.getAttribute('data-bs-target');
    const targetMenu = document.querySelector(targetMenuId);
    const isOpen = targetMenu?.classList.contains('show') ?? false;
    updateButtonState(button, isOpen);
  });
}

/**
 * @param {Event} event
 * @returns {HTMLElement|null}
 */
function getTriggerButton(event) {
  const targetId = event.target.id;
  return document.querySelector(`[data-bs-target="#${targetId}"]`);
}

function getDeepestOpenCollapse(container) {
  const openCollapses = [...container.querySelectorAll(`${CONFIG.menuSelector}.show`)];

  return openCollapses.find(collapse =>
    !openCollapses.some(other => other !== collapse && collapse.contains(other))
  ) ?? null;
}

function getFocusedOpenCollapse(container, eventTarget) {
  if (eventTarget instanceof HTMLElement) {
    const triggerButton = eventTarget.closest(`${CONFIG.buttonSelector}[aria-expanded="true"]`);
    const targetSelector = triggerButton?.getAttribute('data-bs-target');

    if (triggerButton && targetSelector) {
      const target = container.querySelector(targetSelector);
      if (target instanceof HTMLElement) {
        return target;
      }
    }

    return eventTarget.closest(`${CONFIG.menuSelector}.show, ${CONFIG.menuSelector}.collapsing`);
  }

  return null;
}

function registerEscapeHandler(dropdown, navbarToggler) {
  // Bootstrap handles delegated Escape events during document capture.
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;

    if (!(event.target instanceof Node) || !dropdown.contains(event.target)) return;

    const openCollapse = getFocusedOpenCollapse(dropdown, event.target)
      ?? getDeepestOpenCollapse(dropdown);
    if (openCollapse instanceof HTMLElement) {
      const triggerButton = document.querySelector(`[data-bs-target="#${openCollapse.id}"]`);
      if (triggerButton instanceof HTMLElement) {
        event.preventDefault();
        event.stopImmediatePropagation();
        triggerButton.focus({ preventScroll: true });

        if (openCollapse.classList.contains('collapsing')) {
          // Bootstrap ignores hide requests while the opening transition is active.
          openCollapse.addEventListener('shown.bs.collapse', () => {
            triggerButton.click();
          }, { once: true });
        } else {
          triggerButton.click();
        }
        return;
      }
    }

    const openMenu = dropdown.querySelector('.dropdown-menu.show');
    if (openMenu instanceof HTMLElement && navbarToggler instanceof HTMLElement) {
      event.preventDefault();
      event.stopImmediatePropagation();
      navbarToggler.click();
      navbarToggler.focus({ preventScroll: true });
    }
  }, true);
}

function initPrimaryNavigation() {
  const dropdown = document.getElementById('main-menu');
  if (!dropdown) return;

  const body = document.body;
  const headerWrapper = document.querySelector('.header-wrapper');
  const navbarToggler = document.querySelector('.navbar-toggler');
  const navbarTogglerText = document.querySelector('.navbar-toggler span.txt > .visually-hidden');

  dropdown.addEventListener('show.bs.dropdown', () => {
    toggleNavState(true, body, headerWrapper, navbarToggler, navbarTogglerText, 
                   openTitleMessage, closeTitleMessage, openNavMessage, closeNavMessage);
  });

  dropdown.addEventListener('shown.bs.dropdown', () => {
    scrollToCurrentElement(CONFIG.container);
  });
  
  dropdown.addEventListener('hide.bs.dropdown', () => {
    toggleNavState(false, body, headerWrapper, navbarToggler, navbarTogglerText, 
                   openTitleMessage, closeTitleMessage, openNavMessage, closeNavMessage);
  });

  document.addEventListener('show.bs.collapse', (event) => {
    if (!event.target.closest(CONFIG.container)) return;
    
    const triggerButton = getTriggerButton(event);
    if (triggerButton) {
      closeOtherSubmenus(triggerButton, CONFIG.buttonSelector, CONFIG.menuSelector);
      updateButtonState(triggerButton, true);
    }
  });

  document.addEventListener('hide.bs.collapse', (event) => {
    if (!event.target.closest(CONFIG.container)) return;
    
    const triggerButton = getTriggerButton(event);
    if (triggerButton) {
      updateButtonState(triggerButton, false);
    }
  });

  document.addEventListener('shown.bs.collapse', (event) => {
    if (!event.target.closest(CONFIG.container)) return;
    
    const triggerButton = getTriggerButton(event);
    if (triggerButton) {
      updateButtonState(triggerButton, true);
    }
  });

  document.addEventListener('hidden.bs.collapse', (event) => {
    if (!event.target.closest(CONFIG.container)) return;
    
    const triggerButton = getTriggerButton(event);
    if (triggerButton) {
      updateButtonState(triggerButton, false);
    }
  });

  setTimeout(() => {
    openCurrentPageParents(CONFIG.menuSelector, closeButtonMessage);
    syncAllButtonStates();
  }, 100);

  registerEscapeHandler(dropdown, navbarToggler);
}

if (document.querySelector(CONFIG.container)) {
  initPrimaryNavigation();
}
