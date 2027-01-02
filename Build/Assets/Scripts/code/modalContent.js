import { notifyDynamicContentReady, pausePlayersInside } from './vidply-dynamic-content.js';

/**
 * Initialise VidPly inside dialogs on open and pause players when closed.
 */
export function initModalContent() {
  document.querySelectorAll('.dialog').forEach((dialog) => {
    const contentRoot = dialog.querySelector('[data-modal-content-root]');
    if (
      !(dialog instanceof HTMLElement)
      || !contentRoot
      || dialog.dataset.mpcModalBound === '1'
    ) {
      return;
    }

    dialog.dataset.mpcModalBound = '1';

    dialog.addEventListener('shown.bs.dialog', () => {
      notifyDynamicContentReady(contentRoot);
    });

    dialog.addEventListener('hide.bs.dialog', () => {
      pausePlayersInside(contentRoot);
    });
  });
}

if (document.querySelector('[data-modal-content-root]')) {
  initModalContent();
}
