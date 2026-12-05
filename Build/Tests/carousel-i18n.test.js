// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import {
  carouselInstructionsForVariant,
  carouselNavLabel,
  formatCarouselNavButtonLabel
} from '../Assets/Scripts/code/i18n.js';

describe('carousel i18n', () => {
  it('uses teaser-specific navigation labels', () => {
    document.documentElement.lang = 'de';
    expect(carouselNavLabel('teaser', 'next')).toMatch(/Teaser/i);
    expect(carouselNavLabel('teaser', 'prev')).toMatch(/Teaser/i);
  });

  it('adds heading hint on nav buttons without duplicating alt-only titles', () => {
    document.documentElement.lang = 'de';
    const withHeading = formatCarouselNavButtonLabel('teaser', 'next', 'Mustertitel');
    expect(withHeading).toContain('Mustertitel');
    const withoutHint = formatCarouselNavButtonLabel('teaser', 'next', '');
    expect(withoutHint).not.toContain(':');
  });

  it('provides variant-specific carousel instructions', () => {
    const text = carouselInstructionsForVariant('teaser');
    expect(text.length).toBeGreaterThan(30);
    expect(carouselInstructionsForVariant('gallery')).not.toBe(text);
  });
});