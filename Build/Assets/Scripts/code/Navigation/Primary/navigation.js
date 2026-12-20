import {
  submenuButtonLabel
} from './../../i18n.js';

import {
  toggleNavState,
  closeOtherSubmenus,
  openCurrentPageParents,
  scrollToCurrentElement
} from '../../Utils/domUtils.js';
import { registerTieredEscapeHandler } from '../../Utils/navEscape.js';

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

function initPrimaryNavigation() {
  const navigation = document.getElementById('main-menu');
  const menu = document.getElementById('menu');
  if (!(navigation instanceof HTMLElement) || !menu?.classList.contains('menu')) return;

  const body = document.body;
  const headerWrapper = document.querySelector('.header-wrapper');
  const navbarToggler = document.querySelector('.navbar-toggler');
  const navbarTogglerText = document.querySelector('.navbar-toggler span.txt > .visually-hidden');

  navigation.addEventListener('show.bs.menu', (event) => {
    if (event.target !== navbarToggler) return;
    toggleNavState(true, body, headerWrapper, navbarToggler, navbarTogglerText, 
                   openTitleMessage, closeTitleMessage, openNavMessage, closeNavMessage);
  });

  navigation.addEventListener('shown.bs.menu', (event) => {
    if (event.target !== navbarToggler) return;
    openCurrentPageParents(CONFIG.menuSelector);
    syncAllButtonStates();
    scrollToCurrentElement(CONFIG.container);
  });
  
  navigation.addEventListener('hide.bs.menu', (event) => {
    if (event.target !== navbarToggler) return;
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
    openCurrentPageParents(CONFIG.menuSelector);
    syncAllButtonStates();
  }, 100);

  registerTieredEscapeHandler({
    container: navigation,
    collapseButtonSelector: CONFIG.buttonSelector,
    collapseSelector: CONFIG.menuSelector
  });
}

if (document.querySelector(CONFIG.container)) {
  initPrimaryNavigation();
}
