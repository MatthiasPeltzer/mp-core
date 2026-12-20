/**
 * Handles both desktop and mobile navigation:
 * - Desktop: Dropdown menus with collapse submenus
 * - Mobile: Dropdown menu with collapse submenus and body state management
 * - Responsive: Closes menus when switching breakpoints
 */

import {
  closeNavMessage,
  closeTitleMessage,
  openNavMessage,
  openTitleMessage,
  submenuButtonLabel
} from './../../i18n.js';

import {
  closeOtherSubmenus,
  hasOpenDesktopOrMobileNav,
  isMenuNavLinkClick,
  openCurrentPageParents,
  scheduleNavOverlaySync,
  scrollToCurrentElement
} from '../../Utils/domUtils.js';
import { registerTieredEscapeHandler } from '../../Utils/navEscape.js';
import Drawer from 'bootstrap/js/dist/drawer.js';

const CONFIG = {
  desktop: {
    container: '#nav-desktop',
    buttonSelector: '.first-nav-btn',
    collapseButtonSelector: '[data-bs-toggle="collapse"]',
    subnavButtonSelector: '.subnav-children .hassub',
    subnavMenuSelector: '.subnav-children'
  },
  mobile: {
    container: '#main-menu',
    menuButton: '#main-menu-button',
    drawerSelector: '#menu',
    collapseButtonSelector: '[data-bs-toggle="collapse"]',
    menuSelector: '.collapse'
  },
  breakpoint: '(min-width: 62rem)'
};

const headerWrapper = document.querySelector('.header-wrapper');
const navDesktop = document.getElementById('nav-desktop');

/**
 * @param {HTMLElement} button
 * @param {boolean} isOpen
 */
function updateButtonState(button, isOpen) {
  if (!button) return;

  if (!button.dataset.submenuTitle) {
    const visibleLabel = button.textContent?.replace(/\s+/g, ' ').trim();
    button.removeAttribute('aria-label');
    if (visibleLabel) {
      button.setAttribute('title', visibleLabel);
    }
    button.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    return;
  }

  const label = submenuButtonLabel(button, isOpen);
  button.setAttribute('title', label);
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
}

/**
 * @param {string} containerSelector
 * @param {string} buttonSelector
 * @param {HTMLElement|null} excludeButton
 */
function syncAllButtonStates(containerSelector, buttonSelector, excludeButton = null) {
  document.querySelectorAll(`${containerSelector} ${buttonSelector}`).forEach(button => {
    if (button === excludeButton) return;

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

function updateDesktopButtonTitles() {
  document.querySelectorAll(CONFIG.desktop.buttonSelector).forEach(button => {
    if (!button.dataset.submenuTitle) {
      const visibleLabel = button.textContent?.replace(/\s+/g, ' ').trim();
      button.removeAttribute('aria-label');
      if (visibleLabel) {
        button.setAttribute('title', visibleLabel);
      }
      return;
    }

    const isOpen = button.classList.contains('show');
    const label = submenuButtonLabel(button, isOpen);
    button.setAttribute('title', label);
    button.setAttribute('aria-label', label);
  });
}

function syncActiveNavClasses() {
  scheduleNavOverlaySync(
    document.body,
    headerWrapper,
    () => hasOpenDesktopOrMobileNav(CONFIG.desktop.container)
  );
}

function initDesktopNavigation() {
  document.addEventListener('show.bs.menu', (event) => {
    if (!event.target.closest(CONFIG.desktop.container)) return;
    syncActiveNavClasses();
  });

  document.addEventListener('shown.bs.menu', (event) => {
    if (!event.target.closest(CONFIG.desktop.container)) return;
    syncActiveNavClasses();
    updateDesktopButtonTitles();
  });

  document.addEventListener('hide.bs.menu', (event) => {
    if (!event.target.closest(CONFIG.desktop.container)) return;
    if (isMenuNavLinkClick(event.clickEvent)) return;
    syncActiveNavClasses();
  });

  document.addEventListener('hidden.bs.menu', (event) => {
    if (!event.target.closest(CONFIG.desktop.container)) return;
    if (isMenuNavLinkClick(event.clickEvent)) return;
    syncActiveNavClasses();
    updateDesktopButtonTitles();
  });

  document.querySelectorAll('.main-menu-desktop .btn-close').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelector(`${CONFIG.desktop.buttonSelector}.show`)?.click();
    });
  });

  document.querySelectorAll(CONFIG.desktop.subnavButtonSelector).forEach(subButton => {
    subButton.addEventListener('click', () => {
      closeOtherSubmenus(subButton, CONFIG.desktop.subnavButtonSelector, CONFIG.desktop.subnavMenuSelector);
    });
  });

  document.addEventListener('show.bs.collapse', (event) => {
    if (!event.target.closest(CONFIG.desktop.container)) return;

    const triggerButton = getTriggerButton(event);
    if (triggerButton) {
      closeOtherSubmenus(triggerButton, CONFIG.desktop.collapseButtonSelector, CONFIG.desktop.subnavMenuSelector);
      syncAllButtonStates(CONFIG.desktop.container, CONFIG.desktop.collapseButtonSelector, triggerButton);
      updateButtonState(triggerButton, true);
    }
  });

  document.addEventListener('hide.bs.collapse', (event) => {
    if (!event.target.closest(CONFIG.desktop.container)) return;

    const triggerButton = getTriggerButton(event);
    if (triggerButton) {
      updateButtonState(triggerButton, false);
    }
  });

  document.addEventListener('shown.bs.collapse', (event) => {
    if (!event.target.closest(CONFIG.desktop.container)) return;

    const triggerButton = getTriggerButton(event);
    if (triggerButton) {
      updateButtonState(triggerButton, true);
    }
    syncAllButtonStates(CONFIG.desktop.container, CONFIG.desktop.collapseButtonSelector);
  });

  document.addEventListener('hidden.bs.collapse', (event) => {
    if (!event.target.closest(CONFIG.desktop.container)) return;

    const triggerButton = getTriggerButton(event);
    if (triggerButton) {
      updateButtonState(triggerButton, false);
    }
    syncAllButtonStates(CONFIG.desktop.container, CONFIG.desktop.collapseButtonSelector);
  });

  setTimeout(() => {
    openCurrentPageParents(CONFIG.desktop.subnavMenuSelector);
    syncAllButtonStates(CONFIG.desktop.container, CONFIG.desktop.collapseButtonSelector);
  }, 100);
}

/**
 * @param {HTMLElement} button
 * @param {boolean} isOpen
 */
function updateMobileMenuButton(button, isOpen) {
  if (!button || button.id !== 'main-menu-button') return;

  const textElement = button.querySelector('.txt > .visually-hidden');
  if (textElement) {
    textElement.textContent = isOpen ? closeNavMessage : openNavMessage;
  }

  button.setAttribute('title', isOpen ? closeTitleMessage : openTitleMessage);
}

/**
 * @param {Event} event
 * @param {boolean} isOpening
 */
function handleMobileDrawer(isOpening) {
  const button = document.querySelector(CONFIG.mobile.menuButton);
  if (!button) return;
  button.setAttribute('aria-expanded', isOpening ? 'true' : 'false');

  if (isOpening) {
    document.body.classList.add('active-nav-body');
    headerWrapper?.classList.add('active-nav');
  } else {
    scheduleNavOverlaySync(
      document.body,
      headerWrapper,
      () => !!document.querySelector(`${CONFIG.mobile.drawerSelector}[open]`)
    );
  }

  updateMobileMenuButton(button, isOpening);
}

function initMobileNavigation() {
  const drawer = document.querySelector(CONFIG.mobile.drawerSelector);
  if (!(drawer instanceof HTMLDialogElement)) return;
  drawer.addEventListener('show.bs.drawer', () => handleMobileDrawer(true));
  drawer.addEventListener('hide.bs.drawer', () => handleMobileDrawer(false));
  drawer.addEventListener('shown.bs.drawer', () => {
    if (drawer.open) {
      openCurrentPageParents(CONFIG.mobile.menuSelector);
      syncAllButtonStates(CONFIG.mobile.container, CONFIG.mobile.collapseButtonSelector);
      scrollToCurrentElement(CONFIG.mobile.container);
    }
  });

  document.addEventListener('click', (event) => {
    const button = event.target.closest(`${CONFIG.mobile.container} ${CONFIG.mobile.collapseButtonSelector}`);
    if (!button) return;

    const targetSelector = button.getAttribute('data-bs-target');
    const targetMenu = targetSelector ? document.querySelector(targetSelector) : null;
    const isOpen = targetMenu?.classList.contains('show')
      ?? button.getAttribute('aria-expanded') === 'true';
    updateButtonState(button, isOpen);
  });

  document.addEventListener('show.bs.collapse', (event) => {
    if (!event.target.closest(CONFIG.mobile.container)) return;

    const triggerButton = getTriggerButton(event);
    if (triggerButton) {
      closeOtherSubmenus(triggerButton, CONFIG.mobile.collapseButtonSelector, CONFIG.mobile.menuSelector);
      syncAllButtonStates(CONFIG.mobile.container, CONFIG.mobile.collapseButtonSelector, triggerButton);
      updateButtonState(triggerButton, true);
    }
  });

  document.addEventListener('hide.bs.collapse', (event) => {
    if (!event.target.closest(CONFIG.mobile.container)) return;

    const triggerButton = getTriggerButton(event);
    if (triggerButton) {
      updateButtonState(triggerButton, false);
    }
  });

  document.addEventListener('shown.bs.collapse', (event) => {
    if (!event.target.closest(CONFIG.mobile.container)) return;

    const triggerButton = getTriggerButton(event);
    if (triggerButton) {
      updateButtonState(triggerButton, true);
    }
    syncAllButtonStates(CONFIG.mobile.container, CONFIG.mobile.collapseButtonSelector);
  });

  document.addEventListener('hidden.bs.collapse', (event) => {
    if (!event.target.closest(CONFIG.mobile.container)) return;

    const triggerButton = getTriggerButton(event);
    if (triggerButton) {
      updateButtonState(triggerButton, false);
    }
    syncAllButtonStates(CONFIG.mobile.container, CONFIG.mobile.collapseButtonSelector);
  });

  setTimeout(() => {
    openCurrentPageParents(CONFIG.mobile.menuSelector);
    syncAllButtonStates(CONFIG.mobile.container, CONFIG.mobile.collapseButtonSelector);
  }, 100);
}

function closeMobileMenus() {
  const drawer = document.querySelector(CONFIG.mobile.drawerSelector);
  const navbarToggler = document.querySelector('.navbar-toggler');
  
  if (drawer instanceof HTMLDialogElement && drawer.open && navbarToggler) {
    Drawer.getOrCreateInstance(drawer).hide();
  }
  
  document.querySelectorAll(`${CONFIG.mobile.container} .collapse.show`).forEach(menu => {
    const button = document.querySelector(`[data-bs-target="#${menu.id}"]`);
    if (button?.getAttribute('aria-expanded') === 'true') {
      button.click();
    }
  });
}

function closeDesktopMenus() {
  document.querySelectorAll('.first-nav-button.show, .first-nav-btn.show').forEach(button => {
    button.click();
  });
  
  document.querySelectorAll(`${CONFIG.desktop.container} .collapse.show`).forEach(menu => {
    const button = document.querySelector(`[data-bs-target="#${menu.id}"]`);
    if (button?.getAttribute('aria-expanded') === 'true') {
      button.click();
    }
  });
}

function initResponsiveBehavior() {
  const mediaQuery = window.matchMedia(CONFIG.breakpoint);
  const body = document.body;

  const handleBreakpointChange = (event) => {
    if (!event) return;
    
    if (event.matches) {
      closeMobileMenus();
    } else {
      closeDesktopMenus();
    }

    body.classList.remove('active-nav-body');
    headerWrapper?.classList.remove('active-nav');
  };

  mediaQuery.addEventListener('change', handleBreakpointChange);
}

function init() {
  if (navDesktop) {
    initDesktopNavigation();
  }

  if (document.getElementById('main-menu')) {
    initMobileNavigation();
  }

  if (navDesktop instanceof HTMLElement) {
    registerTieredEscapeHandler({
      container: navDesktop,
      collapseButtonSelector: CONFIG.desktop.collapseButtonSelector,
      collapseSelector: CONFIG.desktop.subnavMenuSelector
    });
  }

  const mainMenu = document.getElementById('main-menu');
  if (mainMenu instanceof HTMLElement) {
    registerTieredEscapeHandler({
      container: mainMenu,
      collapseButtonSelector: CONFIG.mobile.collapseButtonSelector,
      collapseSelector: CONFIG.mobile.menuSelector
    });
  }

  initResponsiveBehavior();
}

init();
