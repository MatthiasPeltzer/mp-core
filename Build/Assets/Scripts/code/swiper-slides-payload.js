/**
 * Slide HTML captured in vue-initialisation before Vue mount (avoids huge data-* attributes).
 * Stored on the mount element so vue.js and lazy Vue chunks share the same reference
 * (separate bundles would each get their own WeakMap otherwise).
 */

const PAYLOAD_KEY = '__mpcSlidesPayload';

/**
 * @param {HTMLElement} element
 * @param {unknown[]} slidesData
 */
export function storeSlidesPayload(element, slidesData) {
  element[PAYLOAD_KEY] = slidesData;
  try {
    element.setAttribute('data-slides-data', JSON.stringify(slidesData));
  } catch {
    // Large galleries exceed practical attribute size limits; element property remains.
  }
}

/**
 * @param {HTMLElement | null | undefined} element
 * @returns {unknown[] | null}
 */
export function readSlidesPayload(element) {
  if (!(element instanceof HTMLElement)) {
    return null;
  }
  const cached = element[PAYLOAD_KEY];
  if (Array.isArray(cached) && cached.length > 0) {
    return cached;
  }
  const attr = element.getAttribute('data-slides-data');
  if (!attr) {
    return null;
  }
  try {
    const parsed = JSON.parse(attr);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * @param {Element | null} templateEl
 * @returns {string}
 */
export function readTemplateInnerHtml(templateEl) {
  if (!(templateEl instanceof Element)) {
    return '';
  }
  if (templateEl instanceof HTMLTemplateElement) {
    const host = document.createElement('div');
    host.appendChild(templateEl.content.cloneNode(true));
    return host.innerHTML.trim();
  }
  return templateEl.innerHTML.trim();
}

/**
 * @param {Element} el
 * @returns {{ content: string, thumbnail: string }}
 */
export function extractGallerySlideHtml(el) {
  const mainContentEl = el.querySelector('.gallery-main-content');
  const content = (mainContentEl ? mainContentEl.innerHTML : el.innerHTML).trim();
  const thumbnailTemplate = el.querySelector('.gallery-thumbnail-template');
  const thumbnail = thumbnailTemplate ? readTemplateInnerHtml(thumbnailTemplate) : content;
  return { content, thumbnail };
}

/**
 * Thumbnail buttons supply the accessible name; nested imgs must not repeat alt text.
 *
 * @param {string} html
 * @returns {string}
 */
export function sanitizeThumbnailHtmlForButtons(html) {
  if (!html || typeof document === 'undefined') {
    return html ?? '';
  }
  const host = document.createElement('div');
  host.innerHTML = html;
  host.querySelectorAll('img').forEach((img) => {
    img.setAttribute('alt', '');
    img.setAttribute('aria-hidden', 'true');
  });
  return host.innerHTML;
}

/**
 * @param {Element} control
 * @returns {string}
 */
function controlAccessibleName(control) {
  const ariaLabel = control.getAttribute('aria-label')?.trim();
  if (ariaLabel) {
    return ariaLabel;
  }
  const title = control.getAttribute('title')?.trim();
  if (title) {
    return title;
  }
  return control.textContent?.replace(/\s+/g, ' ').trim() ?? '';
}

/**
 * Strip img alt text when a labelled control already exposes the same string (teaser links, …).
 *
 * @param {string} html
 * @returns {string}
 */
export function dedupeGraphicAltsInSlideHtml(html) {
  if (!html || typeof document === 'undefined') {
    return html ?? '';
  }
  const host = document.createElement('div');
  host.innerHTML = html;
  host
    .querySelectorAll('button[aria-label], a[aria-label], [role="button"][aria-label]')
    .forEach((control) => {
      const name = controlAccessibleName(control);
      if (!name) {
        return;
      }
      control.querySelectorAll('img[alt]').forEach((img) => {
        if (img.getAttribute('alt')?.trim() === name) {
          img.setAttribute('alt', '');
          img.setAttribute('aria-hidden', 'true');
        }
      });
    });
  return host.innerHTML;
}