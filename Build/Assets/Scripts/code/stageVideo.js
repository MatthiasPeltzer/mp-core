const BUFFER_TOLERANCE_SECONDS = 0.05;

function isFullyBuffered(video) {
  if (!Number.isFinite(video.duration) || video.duration <= 0 || video.buffered.length === 0) {
    return false;
  }

  for (let index = 0; index < video.buffered.length; index += 1) {
    if (
      video.buffered.start(index) <= BUFFER_TOLERANCE_SECONDS
      && video.buffered.end(index) >= video.duration - BUFFER_TOLERANCE_SECONDS
    ) {
      return true;
    }
  }

  return false;
}

function hideLoader(stage) {
  const loader = stage.querySelector('[data-stage-video-loader]');
  if (loader) {
    loader.hidden = true;
  }
}

function stopLoading(stage, state) {
  stage.classList.remove('is-loading');
  stage.classList.add(state);
  hideLoader(stage);
}

function initStageVideo(stage) {
  const video = stage.querySelector('video');
  const loader = stage.querySelector('[data-stage-video-loader]');
  if (!video || !loader || stage.dataset.stageVideoInitialized) {
    return;
  }

  stage.dataset.stageVideoInitialized = '';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.pause();
    stopLoading(stage, 'is-ready');
    return;
  }

  stage.classList.add('is-loading');
  loader.hidden = false;

  const markReady = async () => {
    if (
      !stage.classList.contains('is-loading')
      || video.readyState < HTMLMediaElement.HAVE_ENOUGH_DATA
      || !isFullyBuffered(video)
    ) {
      return;
    }

    stopLoading(stage, 'is-ready');

    try {
      await video.play();
    } catch (error) {
      stage.classList.add('has-error');
      // eslint-disable-next-line no-console -- autoplay failures must reach DevTools
      console.warn('The stage video could not autoplay.', error);
    }
  };

  video.addEventListener('canplaythrough', markReady);
  video.addEventListener('durationchange', markReady);
  video.addEventListener('progress', markReady);
  video.addEventListener('error', (event) => {
    stopLoading(stage, 'has-error');
    // eslint-disable-next-line no-console -- media load failures must reach DevTools
    console.error('The stage video could not be loaded.', event);
  }, { once: true });
  video.addEventListener('ended', () => {
    stage.classList.add('is-finished');
  }, { once: true });

  if (video.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA && isFullyBuffered(video)) {
    void markReady();
  }
}

export function initStageVideos() {
  document.querySelectorAll('[data-stage-video]').forEach(initStageVideo);
}
