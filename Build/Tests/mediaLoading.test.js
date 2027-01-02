// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { initMediaLoading } from '../Assets/Scripts/code/mediaLoading.js';

describe('mediaLoading', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <picture data-aspectratio-xs="16:9">
        <img alt="" loading="lazy" src="image.webp">
      </picture>
      <picture>
        <img alt="" data-unknown-size src="unknown.webp">
      </picture>
      <div class="banner-image">
        <img alt="" src="banner.webp">
      </div>
    `;
  });

  it('shows a placeholder until dimension-safe images finish loading', () => {
    const images = document.querySelectorAll('picture[data-aspectratio-xs] > img, .banner-image > img');
    for (const image of images) {
      Object.defineProperty(image, 'complete', { configurable: true, value: false });
    }

    initMediaLoading();

    for (const image of images) {
      expect(image.parentElement.classList.contains('is-media-loading')).toBe(true);
      image.dispatchEvent(new Event('load'));
      expect(image.parentElement.classList.contains('is-media-loading')).toBe(false);
    }
  });

  it('removes the spinner and marks a failed image', () => {
    const image = document.querySelector('picture[data-aspectratio-xs] > img');
    Object.defineProperty(image, 'complete', { configurable: true, value: false });

    initMediaLoading();
    image.dispatchEvent(new Event('error'));

    expect(image.parentElement.classList.contains('is-media-loading')).toBe(false);
    expect(image.parentElement.classList.contains('has-media-error')).toBe(true);
  });

  it('does not add placeholders to images without reserved dimensions', () => {
    const image = document.querySelector('[data-unknown-size]');
    Object.defineProperty(image, 'complete', { configurable: true, value: false });

    initMediaLoading();

    expect(image.parentElement.classList.contains('is-media-loading')).toBe(false);
  });

  it('clears cloned loading state even when listeners are not cloned', () => {
    const original = document.querySelector('picture[data-aspectratio-xs]');
    const image = original.querySelector('img');
    Object.defineProperty(image, 'complete', { configurable: true, value: false });
    initMediaLoading();

    const clone = original.cloneNode(true);
    const clonedImage = clone.querySelector('img');
    Object.defineProperty(clonedImage, 'complete', { configurable: true, value: false });
    document.body.append(clone);
    clonedImage.dispatchEvent(new Event('load'));

    expect(clone.classList.contains('is-media-loading')).toBe(false);
  });
});
