/**
 * Extract accessibility metadata from server-rendered slide markup (Fluid output).
 */

const HEADING_SELECTOR = 'h1, h2, h3, h4, h5, h6';

/**
 * @param {ParentNode} root
 * @returns {'gallery'|'teaser'|'stage'|'content'}
 */
export function detectSlideVariant(root) {
  if (!root?.querySelector) {
    return 'content';
  }
  const el = root;

  if (el.querySelector?.('.gallery-main-content, a.popup[href^="#galleryModal"]')) {
    return 'gallery';
  }
  if (el.querySelector?.('.stage-content, .frame-type-stage, .stage')) {
    return 'stage';
  }
  if (el.querySelector?.('article.teaser, .teaser-content, .frame-type-singleteaser')) {
    return 'teaser';
  }
  return 'content';
}

/**
 * @param {ParentNode} root
 * @returns {{ title: string, titleIsImageAlt: boolean, titleFromHeading: boolean }}
 */
export function extractSlideTitleMeta(root) {
  const scope = root instanceof Element ? root : root;
  const heading = scope.querySelector?.(HEADING_SELECTOR);
  if (heading?.textContent) {
    return {
      title: heading.textContent.replace(/\s+/g, ' ').trim(),
      titleIsImageAlt: false,
      titleFromHeading: true
    };
  }
  const img = scope.querySelector?.('img[alt]');
  const alt = img?.getAttribute('alt')?.trim();
  if (alt) {
    return { title: alt, titleIsImageAlt: true, titleFromHeading: false };
  }
  const link = scope.querySelector?.('a[href]');
  const linkText = link?.textContent?.replace(/\s+/g, ' ').trim();
  if (linkText) {
    return { title: linkText, titleIsImageAlt: false, titleFromHeading: false };
  }
  return { title: '', titleIsImageAlt: false, titleFromHeading: false };
}

/**
 * @param {ParentNode} root
 * @returns {string}
 */
export function extractSlideTitle(root) {
  return extractSlideTitleMeta(root).title;
}

/**
 * @param {ParentNode} root
 * @returns {string}
 */
export function extractSlideSummary(root) {
  const scope = root instanceof Element ? root : root;
  const caption = scope.querySelector?.('figcaption, .caption, .figure-caption');
  const text = caption?.textContent?.replace(/\s+/g, ' ').trim();
  return text ?? '';
}

/**
 * @param {Element|DocumentFragment} root
 * @param {'gallery'|'teaser'|'stage'|'content'|'auto'} variantHint
 * @returns {{ variant: string, title: string, summary: string, titleIsImageAlt: boolean, titleFromHeading: boolean }}
 */
export function extractA11yFromSlideRoot(root, variantHint = 'auto') {
  const variant = variantHint === 'auto' ? detectSlideVariant(root) : variantHint;
  const { title, titleIsImageAlt, titleFromHeading } = extractSlideTitleMeta(root);
  return {
    variant,
    title,
    titleIsImageAlt,
    titleFromHeading,
    summary: extractSlideSummary(root)
  };
}

/**
 * @param {string} html
 * @param {'gallery'|'teaser'|'stage'|'content'|'auto'} variantHint
 * @returns {{ variant: string, title: string, summary: string, titleIsImageAlt: boolean, titleFromHeading: boolean }}
 */
export function extractA11yFromHtml(html, variantHint = 'auto') {
  if (typeof document === 'undefined') {
    return {
      variant: variantHint === 'auto' ? 'content' : variantHint,
      title: '',
      summary: '',
      titleIsImageAlt: false,
      titleFromHeading: false
    };
  }
  const template = document.createElement('template');
  template.innerHTML = html.trim();
  return extractA11yFromSlideRoot(template.content, variantHint);
}

/**
 * @param {Array<{ a11y?: { variant?: string } }>} slides
 * @param {string | undefined} datasetVariant
 * @returns {'gallery'|'teaser'|'stage'|'content'}
 */
export function resolveCarouselVariant(slides, datasetVariant) {
  const allowed = new Set(['gallery', 'teaser', 'stage', 'content']);
  if (datasetVariant && allowed.has(datasetVariant)) {
    return datasetVariant;
  }
  if (!slides?.length) {
    return 'content';
  }
  const counts = { gallery: 0, teaser: 0, stage: 0, content: 0 };
  for (const slide of slides) {
    const v = slide.a11y?.variant ?? 'content';
    if (counts[v] !== undefined) {
      counts[v] += 1;
    } else {
      counts.content += 1;
    }
  }
  let best = 'content';
  let max = 0;
  for (const [key, count] of Object.entries(counts)) {
    if (count > max) {
      max = count;
      best = key;
    }
  }
  return best;
}