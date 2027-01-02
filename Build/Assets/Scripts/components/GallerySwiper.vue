<script setup>
import {
  ref,
  computed,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  nextTick,
  inject,
  watch
} from 'vue';
import { Swiper, SwiperSlide } from 'swiper/vue';
import {
  A11y,
  Autoplay,
  EffectCards,
  EffectCoverflow,
  EffectCreative,
  EffectCube,
  EffectFade,
  EffectFlip,
  FreeMode,
  Keyboard,
  Navigation,
  Pagination,
  Thumbs
} from 'swiper/modules';
import {
  pauseAutoplayMessage,
  playAutoplayMessage
} from '../code/i18n.js';
import { bindEqualSwiperSlideHeights } from '../code/swiper-equal-heights.js';
import { bindSwiperEffectParams } from '../code/swiper-effect-params.js';
import { bindVidplySwiperLifecycle, notifyDynamicContentReady } from '../code/vidply-dynamic-content.js';
import {
  bindSwiperA11y,
  getSwiperA11yModuleConfig,
  getThumbAriaLabel
} from '../code/swiper-a11y.js';
import {
  extractA11yFromHtml,
  extractA11yFromSlideRoot,
  resolveCarouselVariant
} from '../code/swiper-slide-metadata.js';
import {
  extractGallerySlideHtml,
  readSlidesPayload,
  sanitizeThumbnailHtmlForButtons
} from '../code/swiper-slides-payload.js';
import { prefersReducedMotion } from '../code/motion-preference.js';
import { bindGalleryThumbsRoving } from '../code/gallery-thumbs-roving.js';

/** TYPO3 mount target injected by vue-initialisation.js (avoids DOM query races). */
const mountElement = inject('mpcMountElement', null);

// =============================================================================
// STATE
// =============================================================================

const mainSwiperRef = ref(null);
const thumbsSwiperRef = ref(null);
const wrapperRef = ref(null);
const activeSlideIndex = ref(0);
const autoplayPausedByUser = ref(false);
const slides = ref([]);
/** @type {{ syncFromSlide: (n: number) => void, destroy: () => void } | null} */
let thumbsRovingController = null;
const config = ref({
  galleryId: 'default',
  layout: 'slider', // 'slider' or 'thumbs'
  effect: 'slide',
  columns: 1,
  spaceBetween: 10,
  loop: false,
  speed: 300,
  navigationEnabled: true,
  paginationEnabled: true,
  paginationType: 'bullets',
  paginationClickable: true,
  paginationDynamicBullets: false,
  autoplayEnabled: false,
  autoplayDelay: 3000,
  autoplayDisableOnInteraction: true,
  keyboardEnabled: true,
  fadeCrossFade: true,
  cubeShadow: true,
  cubeSlideShadows: true,
  coverflowRotate: 50,
  coverflowStretch: 0,
  coverflowDepth: 100,
  coverflowModifier: 1,
  thumbsPerView: 4,
  thumbsSpaceBetween: 10
});

// =============================================================================
// CONFIGURATION PARSING
// =============================================================================

function parseNumber(value, defaultValue = 0) {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = parseInt(value, 10);
    return isNaN(parsed) ? defaultValue : parsed;
  }
  return defaultValue;
}

function parseBool(value) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    return value === '1' || value === 'true' || value === 'yes';
  }
  return false;
}

function loadConfig(container) {
  if (!container) return;
  
  const dataAttrs = container.dataset;
  
  config.value = {
    galleryId: dataAttrs.galleryId || 'default',
    layout: dataAttrs.layout || 'slider',
    effect: dataAttrs.effect || 'slide',
    columns: parseNumber(dataAttrs.columns, 1),
    spaceBetween: parseNumber(dataAttrs.spaceBetween, 10),
    loop: parseBool(dataAttrs.loop),
    speed: parseNumber(dataAttrs.speed, 300),
    navigationEnabled: parseBool(dataAttrs.navigationEnabled ?? '1'),
    paginationEnabled: parseBool(dataAttrs.paginationEnabled ?? '1'),
    paginationType: dataAttrs.paginationType || 'bullets',
    paginationClickable: parseBool(dataAttrs.paginationClickable ?? '1'),
    paginationDynamicBullets: parseBool(dataAttrs.paginationDynamicBullets ?? '1'),
    autoplayEnabled: parseBool(dataAttrs.autoplayEnabled),
    autoplayDelay: parseNumber(dataAttrs.autoplayDelay, 3000),
    autoplayDisableOnInteraction: parseBool(dataAttrs.autoplayDisableOnInteraction ?? '1'),
    keyboardEnabled: parseBool(dataAttrs.keyboardEnabled ?? '1'),
    fadeCrossFade: parseBool(dataAttrs.fadeCrossFade ?? '1'),
    cubeShadow: parseBool(dataAttrs.cubeShadow ?? '1'),
    cubeSlideShadows: parseBool(dataAttrs.cubeSlideShadows ?? '1'),
    coverflowRotate: parseNumber(dataAttrs.coverflowRotate, 50),
    coverflowStretch: parseNumber(dataAttrs.coverflowStretch, 0),
    coverflowDepth: parseNumber(dataAttrs.coverflowDepth, 100),
    coverflowModifier: parseNumber(dataAttrs.coverflowModifier, 1),
    thumbsPerView: parseNumber(dataAttrs.thumbsPerView, 4),
    thumbsSpaceBetween: parseNumber(dataAttrs.thumbsSpaceBetween, 10)
  };
}

// =============================================================================
// SWIPER CONFIGURATION
// =============================================================================

const modules = computed(() => {
  const mods = [A11y, EffectFade, Keyboard, Pagination];
  if (config.value.layout === 'thumbs') {
    mods.push(Thumbs, FreeMode);
  }
  if (config.value.autoplayEnabled) {
    mods.push(Autoplay);
  }
  if (config.value.navigationEnabled) {
    mods.push(Navigation);
  }
  if (config.value.effect === 'cube') mods.push(EffectCube);
  if (config.value.effect === 'coverflow') mods.push(EffectCoverflow);
  if (config.value.effect === 'flip') mods.push(EffectFlip);
  if (config.value.effect === 'cards') mods.push(EffectCards);
  if (config.value.effect === 'creative') mods.push(EffectCreative);
  return mods;
});

const thumbsModules = [FreeMode];

const navigationConfig = computed(() => {
  if (!config.value.navigationEnabled) return false;
  return {
    nextEl: `.swiper-button-next[data-gallery-id="${config.value.galleryId}"]`,
    prevEl: `.swiper-button-prev[data-gallery-id="${config.value.galleryId}"]`
  };
});

const paginationConfig = computed(() => {
  if (!config.value.paginationEnabled) return false;
  return {
    el: `.swiper-pagination[data-gallery-id="${config.value.galleryId}"]`,
    type: config.value.paginationType,
    clickable: config.value.paginationClickable,
    dynamicBullets: config.value.paginationType === 'bullets' && config.value.paginationDynamicBullets
  };
});

const showCarouselChrome = computed(() => slides.value.length > 1);

const autoplayConfig = computed(() => {
  if (!config.value.autoplayEnabled || prefersReducedMotion()) return false;
  return {
    delay: config.value.autoplayDelay,
    disableOnInteraction: config.value.autoplayDisableOnInteraction,
    pauseOnMouseEnter: true
  };
});

const keyboardConfig = computed(() => (
  config.value.keyboardEnabled ? { enabled: true } : false
));

// Coverflow needs narrower slides (slidesPerView auto) so side slides stay in view.
const mainSlidesPerView = computed(() => (
  config.value.effect === 'coverflow' ? 'auto' : 1
));

// Multi-column breakpoints apply only to the default slide effect.
const mainBreakpoints = computed(() => {
  if (config.value.effect !== 'slide') return undefined;

  const cols = config.value.columns;
  if (cols === 1) return undefined;
  
  if (cols === 2) {
    return {
      576: { slidesPerView: 2, slidesPerGroup: 2 }
    };
  }
  if (cols === 3) {
    return {
      576: { slidesPerView: 2, slidesPerGroup: 2 },
      992: { slidesPerView: 3, slidesPerGroup: 3 }
    };
  }
  if (cols >= 4) {
    return {
      576: { slidesPerView: 2, slidesPerGroup: 2 },
      992: { slidesPerView: 3, slidesPerGroup: 3 },
      1200: { slidesPerView: 4, slidesPerGroup: 4 }
    };
  }
  return undefined;
});

// Dynamic thumbs breakpoints based on config
const thumbsBreakpoints = computed(() => ({
  576: { slidesPerView: Math.min(config.value.thumbsPerView, 3) },
  992: { slidesPerView: config.value.thumbsPerView }
}));

const carouselVariant = computed(() => {
  const mount = mountElement;
  const fromDataset = mount?.dataset?.a11yVariant;
  return resolveCarouselVariant(slides.value, fromDataset ?? 'gallery');
});

const a11yConfig = computed(() => getSwiperA11yModuleConfig(carouselVariant.value));



// =============================================================================
// LIFECYCLE
// =============================================================================

function normalizeGallerySlides(rawSlides) {
  if (!Array.isArray(rawSlides) || rawSlides.length === 0) {
    return [];
  }
  return rawSlides.map((slide, index) => {
    const thumbSource = (slide.thumbnail ?? slide.content ?? '').trim();
    return {
      id: slide.id ?? index,
      content: (slide.content ?? '').trim(),
      thumbnail: sanitizeThumbnailHtmlForButtons(thumbSource),
      a11y: slide.a11y ?? extractA11yFromHtml(slide.content ?? '', 'gallery')
    };
  });
}

onBeforeMount(() => {
  const element = mountElement;
  if (!element) {
    return;
  }

  const parsed = readSlidesPayload(element);
  if (parsed) {
    slides.value = normalizeGallerySlides(parsed);
  }

  // Fallback: extract from DOM before Vue replaces markup
  if (slides.value.length === 0) {
    const slideElements = element.querySelectorAll('.gallery-slide-content');
    if (slideElements.length > 0) {
      slides.value = Array.from(slideElements).map((el, index) => {
        const { content, thumbnail } = extractGallerySlideHtml(el);
        const a11y = extractA11yFromSlideRoot(el, 'gallery');
        const thumbA11y = extractA11yFromHtml(thumbnail, 'gallery');
        if (!a11y.title && thumbA11y.title) {
          a11y.title = thumbA11y.title;
          a11y.titleIsImageAlt = thumbA11y.titleIsImageAlt;
        }
        return {
          id: index,
          content,
          thumbnail: sanitizeThumbnailHtmlForButtons(thumbnail),
          a11y
        };
      });
    }
  }

  loadConfig(element);

  if (element.hasAttribute('data-slides-data')) {
    element.removeAttribute('data-slides-data');
  }
  delete element.__mpcSlidesPayload;
});

function setupThumbsRoving() {
  if (config.value.layout !== 'thumbs' || slides.value.length <= 1) {
    return;
  }
  const strip = wrapperRef.value?.querySelector('.gallery-thumbs-strip');
  if (!(strip instanceof HTMLElement)) {
    return;
  }
  thumbsRovingController?.destroy();
  thumbsRovingController = bindGalleryThumbsRoving(strip, {
    getActiveIndex: () => activeSlideIndex.value,
    onSelect: (index) => goToGallerySlide(index)
  });
}

watch(activeSlideIndex, (index) => {
  thumbsRovingController?.syncFromSlide(index);
});

watch(
  () => [config.value.layout, slides.value.length],
  () => nextTick(() => setupThumbsRoving())
);

onMounted(() => {
  mountElement?.addEventListener('mpc:gallery:restore-slide', restoreLightboxSlide);
  nextTick(() => {
    setupThumbsRoving();
    notifyDynamicContentReady(mountElement);
  });
});

onBeforeUnmount(() => {
  mountElement?.removeEventListener('mpc:gallery:restore-slide', restoreLightboxSlide);
  thumbsRovingController?.destroy();
  thumbsRovingController = null;
});

// =============================================================================
// EVENTS
// =============================================================================

function observeRedundantAria(swiper) {
  const wrapper = swiper.el?.closest('.gallery-swiper-wrapper') || swiper.el?.parentElement;
  if (!wrapper) return;
  new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === 'attributes' && m.attributeName === 'aria-disabled' && m.target.hasAttribute('disabled')) {
        m.target.removeAttribute('aria-disabled');
      }
    }
  }).observe(wrapper, { attributes: true, attributeFilter: ['aria-disabled'], subtree: true });
  wrapper.querySelectorAll('button[disabled][aria-disabled]')
    .forEach(btn => btn.removeAttribute('aria-disabled'));
}

function toggleAutoplay() {
  const swiper = mainSwiperRef.value;
  if (!swiper?.autoplay) return;

  if (!autoplayPausedByUser.value) {
    swiper.autoplay.stop();
    autoplayPausedByUser.value = true;
  } else {
    swiper.autoplay.start();
    autoplayPausedByUser.value = false;
  }
}

function bindAutoplayState(swiperInstance) {
  if (!config.value.autoplayEnabled || !swiperInstance.autoplay) return;

  // Only reflect explicit stops (pause button or disableOnInteraction).
  // Ignore autoplayPause/autoplayResume — Swiper fires those during transitions.
  swiperInstance.on('autoplayStop', () => {
    autoplayPausedByUser.value = true;
  });
  swiperInstance.on('autoplayStart', () => {
    autoplayPausedByUser.value = false;
  });
}

function attachMainSwiperA11y(swiper) {
  bindSwiperA11y(swiper, {
    slidesMeta: slides.value,
    carouselVariant: carouselVariant.value,
    liveRegionHost: wrapperRef.value ?? mountElement,
    regionHost: wrapperRef.value ?? mountElement,
    navigationRoot: wrapperRef.value,
    instanceId: config.value.galleryId,
    carouselLabel: mountElement?.dataset?.carouselLabel ?? ''
  });
  swiper.on('slideChange', () => {
    if (!swiper.params) {
      return;
    }
    activeSlideIndex.value = swiper.params.loop ? swiper.realIndex : swiper.activeIndex;
  });
  if (swiper.params) {
    activeSlideIndex.value = swiper.params.loop ? swiper.realIndex : swiper.activeIndex;
  }
}

const onMainSwiper = (swiper) => {
  mainSwiperRef.value = swiper;
  observeRedundantAria(swiper);
  bindAutoplayState(swiper);
  if (prefersReducedMotion() && swiper.autoplay) {
    swiper.autoplay.stop();
  }
  bindSwiperEffectParams(swiper, config.value);
  if (config.value.effect !== 'coverflow') {
    bindEqualSwiperSlideHeights(swiper);
  }
  bindVidplySwiperLifecycle(swiper);
  attachMainSwiperA11y(swiper);
  nextTick(() => setupThumbsRoving());
  notifyDynamicContentReady(mountElement);
};

function goToGallerySlide(index, speed) {
  const swiper = mainSwiperRef.value;
  if (!swiper) {
    return;
  }
  if (swiper.params.loop) {
    swiper.slideToLoop(index, speed);
  } else {
    swiper.slideTo(index, speed);
  }
}

function restoreLightboxSlide({ detail: index }) {
  if (!Number.isInteger(index) || index < 0 || index >= slides.value.length) return;

  const link = mountElement.querySelector(`.swiper-slide a[data-mpc-slide-to="${index}"]`);
  if (!link || !mainSwiperRef.value) return;

  goToGallerySlide(index, 0);
  // Swiper schedules loop jumps for the next frame. Focus after it clears inert.
  requestAnimationFrame(() => {
    if (link.isConnected && !link.closest('[inert]')) {
      link.focus({ preventScroll: true });
    }
  });
}

function thumbAriaLabel(slide, index) {
  return getThumbAriaLabel(slide, index, slides.value.length);
}

function isActiveThumb(index) {
  return activeSlideIndex.value === index;
}

const onThumbsSwiper = (swiper) => {
  thumbsSwiperRef.value = swiper;
};

// Note: Navigation is handled by Swiper's Navigation module via CSS selectors
// No manual slidePrev/slideNext handlers needed - Swiper handles button clicks automatically

// For thumbs layout, we need thumbs swiper ready first
const thumbsSwiper = computed(() => thumbsSwiperRef.value);
</script>

<template>
  <!-- SECURITY: All v-html bindings below render server-side TYPO3 Fluid output (trusted editors only).
       Never populate slides from untrusted user input without server-side sanitization. -->
  <div
    ref="wrapperRef"
    class="gallery-swiper-wrapper"
    :class="{ 'is-swiper-effect-coverflow': config.layout === 'slider' && config.effect === 'coverflow' }"
  >
    <!-- Navigation first in tab order; visual order via flex in vue.scss -->
    <div
      v-if="showCarouselChrome && (config.navigationEnabled || config.paginationEnabled)"
      class="swiper-navigation"
    >
      <button
        v-if="config.navigationEnabled"
        type="button"
        class="swiper-button swiper-button-prev"
        :data-gallery-id="config.galleryId"
      >
        <svg class="swiper-navigation-icon" width="11" height="20" viewBox="0 0 11 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M0.38296 20.0762C0.111788 19.805 0.111788 19.3654 0.38296 19.0942L9.19758 10.2796L0.38296 1.46497C0.111788 1.19379 0.111788 0.754138 0.38296 0.482966C0.654131 0.211794 1.09379 0.211794 1.36496 0.482966L10.4341 9.55214C10.8359 9.9539 10.8359 10.6053 10.4341 11.007L1.36496 20.0762C1.09379 20.3474 0.654131 20.3474 0.38296 20.0762Z" fill="currentColor"/>
        </svg>
      </button>

      <div
        v-if="config.paginationEnabled"
        class="swiper-pagination"
        :data-gallery-id="config.galleryId"
      ></div>

      <button
        v-if="config.navigationEnabled"
        type="button"
        class="swiper-button swiper-button-next"
        :data-gallery-id="config.galleryId"
      >
        <svg class="swiper-navigation-icon" width="11" height="20" viewBox="0 0 11 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M0.38296 20.0762C0.111788 19.805 0.111788 19.3654 0.38296 19.0942L9.19758 10.2796L0.38296 1.46497C0.111788 1.19379 0.111788 0.754138 0.38296 0.482966C0.654131 0.211794 1.09379 0.211794 1.36496 0.482966L10.4341 9.55214C10.8359 9.9539 10.8359 10.6053 10.4341 11.007L1.36496 20.0762C1.09379 20.3474 0.654131 20.3474 0.38296 20.0762Z" fill="currentColor"/>
        </svg>
      </button>

      <button
        v-if="autoplayConfig && config.navigationEnabled"
        type="button"
        class="swiper-button swiper-button-autoplay"
        :data-gallery-id="config.galleryId"
        :aria-label="autoplayPausedByUser ? playAutoplayMessage : pauseAutoplayMessage"
        :aria-pressed="!autoplayPausedByUser"
        @click="toggleAutoplay"
      >
        <svg
          v-if="!autoplayPausedByUser"
          class="swiper-navigation-icon"
          width="11"
          height="20"
          viewBox="0 0 11 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect x="1.5" y="3" width="3" height="14" fill="currentColor"/>
          <rect x="6.5" y="3" width="3" height="14" fill="currentColor"/>
        </svg>
        <svg
          v-else
          class="swiper-navigation-icon"
          width="11"
          height="20"
          viewBox="0 0 11 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path d="M2 3.5L9.5 10L2 16.5V3.5Z" fill="currentColor"/>
        </svg>
      </button>
    </div>

    <!-- Thumbs layout: main swiper before thumbnail strip (tab order after nav) -->
    <template v-if="config.layout === 'thumbs'">
      <swiper
        v-if="thumbsSwiper"
        :modules="modules"
        :a11y="a11yConfig"
        :slides-per-view="1"
        :space-between="config.spaceBetween"
        :speed="config.speed"
        :loop="config.loop"
        :keyboard="keyboardConfig"
        :navigation="navigationConfig"
        :pagination="paginationConfig"
        :autoplay="autoplayConfig"
        :thumbs="{ swiper: thumbsSwiper }"
        :watch-slides-progress="true"
        @swiper="onMainSwiper"
        class="swiper gallery-main-swiper"
      >
        <swiper-slide
          v-for="slide in slides"
          :key="`main-${slide.id}`"
          class="swiper-slide"
        >
          <div v-html="slide.content"></div>
        </swiper-slide>
      </swiper>

      <div class="gallery-thumbs-strip">
        <swiper
          :modules="thumbsModules"
          :slides-per-view="3"
          :space-between="config.thumbsSpaceBetween"
          :free-mode="true"
          :watch-slides-progress="true"
          :breakpoints="thumbsBreakpoints"
          @swiper="onThumbsSwiper"
          class="swiper gallery-thumbs-swiper"
        >
          <swiper-slide
            v-for="(slide, thumbIndex) in slides"
            :key="`thumb-${slide.id}`"
            class="swiper-slide gallery-thumb-slide"
          >
            <button
              type="button"
              class="gallery-thumb-button border-0 bg-transparent p-0 w-100"
              :aria-label="thumbAriaLabel(slide, thumbIndex)"
              :aria-current="isActiveThumb(thumbIndex) ? 'true' : undefined"
              @click="goToGallerySlide(thumbIndex)"
            >
              <span v-html="slide.thumbnail || slide.content" class="gallery-thumb-content d-block"></span>
            </button>
          </swiper-slide>
        </swiper>
      </div>
    </template>
    
    <!-- Simple slider layout -->
    <template v-else>
      <swiper
        v-if="slides.length"
        :modules="modules"
        :a11y="a11yConfig"
        :effect="config.effect"
        :slides-per-view="mainSlidesPerView"
        :space-between="config.spaceBetween"
        :speed="config.speed"
        :loop="config.loop"
        :centered-slides="config.effect === 'coverflow'"
        :keyboard="keyboardConfig"
        :navigation="navigationConfig"
        :pagination="paginationConfig"
        :autoplay="autoplayConfig"
        :fade-effect="config.effect === 'fade' ? { crossFade: config.fadeCrossFade } : undefined"
        :cube-effect="config.effect === 'cube' ? {
          shadow: config.cubeShadow,
          slideShadows: config.cubeSlideShadows
        } : undefined"
        :coverflow-effect="config.effect === 'coverflow' ? {
          rotate: config.coverflowRotate,
          stretch: config.coverflowStretch,
          depth: config.coverflowDepth,
          modifier: config.coverflowModifier,
          scale: 0.86,
          slideShadows: false
        } : undefined"
        :breakpoints="mainBreakpoints"
        :watch-slides-progress="true"
        :grab-cursor="config.effect === 'slide' || config.effect === 'coverflow'"
        @swiper="onMainSwiper"
        class="swiper gallery-swiper"
      >
        <swiper-slide
          v-for="slide in slides"
          :key="slide.id"
          class="swiper-slide"
        >
          <div v-html="slide.content"></div>
        </swiper-slide>
      </swiper>
    </template>
  </div>
</template>

<!-- 
  All Swiper styles are defined in vue.scss (single source of truth)
  This component only needs minimal scoped styles for its wrapper
-->
