// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { bindGalleryThumbsRoving } from '../Assets/Scripts/code/gallery-thumbs-roving.js';

describe('bindGalleryThumbsRoving', () => {
  it('sets roving tabindex on the active thumbnail', () => {
    const strip = document.createElement('div');
    strip.className = 'gallery-thumbs-strip';
    const buttons = [0, 1, 2].map(() => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gallery-thumb-button';
      strip.appendChild(btn);
      return btn;
    });
    document.body.appendChild(strip);

    const onSelect = vi.fn();
    const roving = bindGalleryThumbsRoving(strip, {
      getActiveIndex: () => 1,
      onSelect
    });

    expect(strip.getAttribute('role')).toBe('toolbar');
    expect(buttons[0].tabIndex).toBe(-1);
    expect(buttons[1].tabIndex).toBe(0);
    expect(buttons[2].tabIndex).toBe(-1);

    buttons[1].focus();
    strip.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })
    );
    expect(document.activeElement).toBe(buttons[2]);
    expect(buttons[2].tabIndex).toBe(0);

    buttons[2].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })
    );
    expect(onSelect).toHaveBeenCalledWith(2);

    buttons[2].blur();
    roving.syncFromSlide(0);
    expect(buttons[0].tabIndex).toBe(0);
    expect(buttons[2].tabIndex).toBe(-1);

    roving.destroy();
    document.body.removeChild(strip);
  });
});