// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { initStageVideos } from '../Assets/Scripts/code/stageVideo.js';

function stageMarkup() {
  return `
    <div class="stage-video" data-stage-video>
      <video muted playsinline preload="auto"></video>
      <div data-stage-video-loader hidden></div>
    </div>
  `;
}

describe('stageVideo', () => {
  beforeEach(() => {
    document.body.innerHTML = stageMarkup();
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false })));
  });

  it('waits for enough data before starting playback', async () => {
    const video = document.querySelector('video');
    const stage = document.querySelector('[data-stage-video]');
    const loader = stage.querySelector('[data-stage-video-loader]');
    let bufferedEnd = 2;
    Object.defineProperties(video, {
      readyState: { configurable: true, get: () => HTMLMediaElement.HAVE_ENOUGH_DATA },
      duration: { configurable: true, get: () => 5 },
      buffered: {
        configurable: true,
        get: () => ({
          length: 1,
          start: () => 0,
          end: () => bufferedEnd
        })
      },
      paused: { configurable: true, get: () => true }
    });
    video.play = vi.fn().mockResolvedValue(undefined);

    initStageVideos();

    expect(stage.classList.contains('is-loading')).toBe(true);
    expect(loader.hidden).toBe(false);
    expect(video.play).not.toHaveBeenCalled();
    video.dispatchEvent(new Event('canplaythrough'));
    expect(video.play).not.toHaveBeenCalled();
    bufferedEnd = 5;
    video.dispatchEvent(new Event('progress'));
    await vi.waitFor(() => expect(video.play).toHaveBeenCalledOnce());
    expect(stage.classList.contains('is-ready')).toBe(true);
    expect(loader.hidden).toBe(true);
  });

  it('keeps the poster and hides the loader when loading fails', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const video = document.querySelector('video');
    const stage = document.querySelector('[data-stage-video]');
    initStageVideos();
    video.dispatchEvent(new Event('error'));

    expect(stage.classList.contains('has-error')).toBe(true);
    expect(stage.querySelector('[data-stage-video-loader]').hidden).toBe(true);
    error.mockRestore();
  });

  it('does not play or show a loading state with reduced motion', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })));
    const video = document.querySelector('video');
    const stage = document.querySelector('[data-stage-video]');
    video.pause = vi.fn();
    video.play = vi.fn();

    initStageVideos();

    expect(video.pause).toHaveBeenCalledOnce();
    expect(video.play).not.toHaveBeenCalled();
    expect(stage.classList.contains('is-loading')).toBe(false);
    expect(stage.querySelector('[data-stage-video-loader]').hidden).toBe(true);
  });
});
