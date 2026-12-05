// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import {
  detectSlideVariant,
  extractA11yFromHtml,
  extractSlideTitle,
  resolveCarouselVariant
} from '../Assets/Scripts/code/swiper-slide-metadata.js';

describe('swiper-slide-metadata', () => {
  it('detects teaser slides', () => {
    const html = '<article class="teaser"><h2>News title</h2><p>Body</p></article>';
    expect(detectSlideVariant(document.createRange().createContextualFragment(html))).toBe('teaser');
  });

  it('extracts title from heading', () => {
    const html = '<article class="teaser"><h2>  Hello   world </h2></article>';
    expect(extractSlideTitle(document.createRange().createContextualFragment(html))).toBe('Hello world');
  });

  it('extracts gallery alt when no heading', () => {
    const html = '<a class="popup"><img alt="Mountain" src="x.webp"></a>';
    const a11y = extractA11yFromHtml(html, 'gallery');
    expect(a11y.variant).toBe('gallery');
    expect(a11y.title).toBe('Mountain');
    expect(a11y.titleIsImageAlt).toBe(true);
  });

  it('marks heading-based titles as not image alt', () => {
    const html = '<article class="teaser"><h2>Headline</h2><img alt="Photo" src="x.webp"></article>';
    const a11y = extractA11yFromHtml(html, 'teaser');
    expect(a11y.title).toBe('Headline');
    expect(a11y.titleIsImageAlt).toBe(false);
    expect(a11y.titleFromHeading).toBe(true);
  });

  it('resolves carousel variant from slides', () => {
    expect(resolveCarouselVariant([{ a11y: { variant: 'teaser' } }], undefined)).toBe('teaser');
    expect(resolveCarouselVariant([], 'gallery')).toBe('gallery');
  });
});