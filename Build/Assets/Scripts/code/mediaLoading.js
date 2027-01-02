const IMAGE_SELECTOR = [
  'picture[data-aspectratio-xl] > img',
  'picture[data-aspectratio-lg] > img',
  'picture[data-aspectratio-md] > img',
  'picture[data-aspectratio-sm] > img',
  'picture[data-aspectratio-xs] > img',
  '.banner-image > img'
].join(', ');

function placeholderFor(image) {
  if (image.parentElement?.tagName === 'PICTURE') {
    return image.parentElement;
  }

  return image.closest('.banner-image');
}

function markLoaded(image) {
  const placeholder = placeholderFor(image);
  if (!placeholder) {
    return;
  }

  placeholder.classList.remove('is-media-loading', 'has-media-error');
}

function markFailed(image) {
  const placeholder = placeholderFor(image);
  if (!placeholder) {
    return;
  }

  placeholder.classList.remove('is-media-loading');
  placeholder.classList.add('has-media-error');
}

function initImage(image) {
  if (image.hasAttribute('data-media-loading-initialized')) {
    if (image.complete) {
      if (image.naturalWidth > 0) {
        markLoaded(image);
      } else {
        markFailed(image);
      }
    }
    return;
  }

  if (!image.currentSrc && !image.getAttribute('src') && !image.getAttribute('srcset')) {
    return;
  }

  const placeholder = placeholderFor(image);
  if (!placeholder) {
    return;
  }

  image.setAttribute('data-media-loading-initialized', '');

  if (image.complete) {
    if (image.naturalWidth > 0) {
      markLoaded(image);
    } else {
      markFailed(image);
    }
    return;
  }

  placeholder.classList.add('is-media-loading');
}

function initImages(root) {
  root.querySelectorAll?.(IMAGE_SELECTOR).forEach(initImage);
  if (root.matches?.(IMAGE_SELECTOR)) {
    initImage(root);
  }
}

export function initMediaLoading() {
  document.addEventListener('load', (event) => {
    if (event.target instanceof HTMLImageElement && event.target.matches(IMAGE_SELECTOR)) {
      markLoaded(event.target);
    }
  }, true);
  document.addEventListener('error', (event) => {
    if (event.target instanceof HTMLImageElement && event.target.matches(IMAGE_SELECTOR)) {
      markFailed(event.target);
    }
  }, true);

  initImages(document);

  if (!('MutationObserver' in window)) {
    return;
  }

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === 'attributes' && mutation.target instanceof HTMLImageElement) {
        mutation.target.removeAttribute('data-media-loading-initialized');
        initImage(mutation.target);
        continue;
      }

      for (const node of mutation.addedNodes) {
        if (node instanceof Element) {
          initImages(node);
        }
      }
    }
  });

  observer.observe(document.body, {
    attributeFilter: ['src', 'srcset'],
    attributes: true,
    childList: true,
    subtree: true
  });
}
