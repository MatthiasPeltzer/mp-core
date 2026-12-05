// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import {
  dedupeGraphicAltsInSlideHtml,
  sanitizeThumbnailHtmlForButtons
} from '../Assets/Scripts/code/swiper-slides-payload.js';

describe('swiper-slides-payload', () => {
  it('strips img alt inside thumbnail buttons', () => {
    const html = '<picture><img alt="Mountain view" src="t.webp"></picture>';
    const out = sanitizeThumbnailHtmlForButtons(html);
    expect(out).toContain('alt=""');
    expect(out).toContain('aria-hidden="true"');
    expect(out).not.toContain('Mountain view');
  });

  it('strips img alt when it matches a parent aria-label', () => {
    const html =
      '<a aria-label="Read more" href="/x"><img alt="Read more" src="t.webp"></a>';
    const out = dedupeGraphicAltsInSlideHtml(html);
    expect(out).toContain('aria-label="Read more"');
    expect(out).toContain('alt=""');
    expect(out).not.toMatch(/alt="Read more"/);
  });
});