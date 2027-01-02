import { i18n } from './i18n.js';

const STATUS_TIMEOUT_MS = 5000;
let activeCopy;

function createCopyIcon() {
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const icon = document.createElementNS(svgNamespace, 'svg');
  icon.setAttribute('viewBox', '0 0 16 16');
  icon.setAttribute('width', '16');
  icon.setAttribute('height', '16');
  icon.setAttribute('fill', 'none');
  icon.setAttribute('stroke', 'currentColor');
  icon.setAttribute('stroke-width', '1.5');
  icon.setAttribute('aria-hidden', 'true');
  icon.setAttribute('focusable', 'false');

  const path = document.createElementNS(svgNamespace, 'path');
  path.setAttribute('d', 'M5 5V3a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-2M3 5h7a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z');
  icon.append(path);
  return icon;
}

export function initCodeCopy() {
  const clipboard = navigator.clipboard;
  if (!clipboard?.writeText) {
    return;
  }

  let scrollObserver;
  for (const code of document.querySelectorAll('pre > code:only-of-type')) {
    const block = code.parentElement;
    if (!code.textContent.trim() || block.parentElement.classList.contains('code-copy-panel')) {
      continue;
    }

    // Keep controls out of the scrollable pre so keyboard users can still focus and scroll it.
    const panel = document.createElement('div');
    panel.className = 'code-copy-panel';

    const toolbar = document.createElement('div');
    toolbar.className = 'code-copy-toolbar';

    // Announce the result without changing the button name or moving focus (WCAG 4.1.3).
    const status = document.createElement('span');
    status.setAttribute('role', 'status');

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-sm btn-outline-secondary';
    button.title = i18n.codeCopy;
    button.setAttribute('aria-label', i18n.codeCopy);
    button.append(createCopyIcon());

    button.addEventListener('click', async () => {
      if (activeCopy) {
        clearTimeout(activeCopy.timeout);
        activeCopy.status.textContent = '';
      }

      const copy = { status, timeout: undefined };
      activeCopy = copy;
      let message;
      try {
        await clipboard.writeText(code.textContent);
        message = i18n.codeCopied;
      } catch {
        message = i18n.codeCopyFailed;
      }

      // A pending write must not restore feedback after another copy was requested.
      if (activeCopy !== copy) {
        return;
      }

      status.textContent = message;
      copy.timeout = setTimeout(() => {
        status.textContent = '';
        activeCopy = undefined;
      }, STATUS_TIMEOUT_MS);
    });

    toolbar.append(button, status);
    block.before(panel);
    panel.append(toolbar, block);

    // Explicitly expose overflowing code to keyboard users across browsers (WCAG 2.1.1).
    if (!block.hasAttribute('tabindex')) {
      scrollObserver ??= new ResizeObserver((entries) => {
        for (const { target } of entries) {
          if (target.scrollWidth > target.clientWidth) {
            target.tabIndex = 0;
          } else {
            target.removeAttribute('tabindex');
          }
        }
      });
      scrollObserver.observe(block);
    }
  }
}
