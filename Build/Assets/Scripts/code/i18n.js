const lang = document.querySelector('html')?.getAttribute('lang') || 'en';

const messages = {
    de: {
        prevSlide: 'Vorherige Folie',
        nextSlide: 'Nächste Folie',
        prevSlideGallery: 'Vorheriges Bild',
        nextSlideGallery: 'Nächstes Bild',
        prevSlideTeaser: 'Vorheriger Teaser',
        nextSlideTeaser: 'Nächster Teaser',
        prevSlideStage: 'Vorherige Stage',
        nextSlideStage: 'Nächste Stage',
        prevSlideContent: 'Vorherige Folie',
        nextSlideContent: 'Nächste Folie',
        carouselNavRegionGallery: 'Galerie-Slider',
        carouselNavRegionTeaser: 'Teaser-Slider',
        carouselNavRegionStage: 'Stage-Slider',
        carouselNavRegionContent: 'Slideshow',
        carouselNavControls: 'Steuerelemente',
        carouselRoleDescription: 'Karussell',
        carouselNavUnavailable: 'nicht verfügbar',
        carouselInstructionsGallery:
            'Wechseln Sie Bilder mit den Schaltflächen, den Pfeiltasten, Pos1 oder Ende. In der Miniaturleiste: Pfeiltasten zwischen Miniaturen, Eingabetaste zum Auswählen. Beim Wechsel wird die Position angesagt.',
        carouselKeyShortcuts: 'Pfeil links Pfeil rechts Pos1 Ende',
        skipPastCarouselDefault: 'Karussell überspringen',
        skipPastCarouselGallery: 'Galerie überspringen',
        skipPastCarouselTeaser: 'Teaser-Slider überspringen',
        skipPastCarouselStage: 'Stage-Slider überspringen',
        skipPastCarouselContent: 'Slideshow überspringen',
        thumbToolbarLabel: 'Miniaturbilder',
        carouselInstructionsTeaser:
            'Wechseln Sie Teaser mit den Schaltflächen unten, den Pfeiltasten links und rechts, oder Pos1 und Ende. Beim Wechsel wird die Position angesagt.',
        carouselInstructionsStage:
            'Wechseln Sie Stage-Inhalte mit den Schaltflächen, den Pfeiltasten, oder Pos1 und Ende. Beim Wechsel wird die Position angesagt.',
        carouselInstructionsContent:
            'Wechseln Sie Folien mit den Schaltflächen, den Pfeiltasten, oder Pos1 und Ende. Beim Wechsel wird die Position angesagt.',
        carouselInstructionsDefault:
            'Wechseln Sie Inhalte mit den Schaltflächen, den Pfeiltasten, oder Pos1 und Ende. Beim Wechsel wird die Position angesagt.',
        paginationBulletGallery: 'Gehe zu Bild {{index}} von {{total}}',
        paginationBulletTeaser: 'Gehe zu Teaser {{index}} von {{total}}',
        paginationBulletStage: 'Gehe zu Stage {{index}} von {{total}}',
        paginationBulletContent: 'Gehe zu Folie {{index}} von {{total}}',
        pauseAutoplay: 'Autoplay pausieren',
        playAutoplay: 'Autoplay fortsetzen',
        firstSlide: 'Das ist der erste Inhalt',
        lastSlide: 'Das ist der letzte Inhalt',
        paginationBullet: 'Gehe zu Inhalt {{index}}',
        slideLabel: '{{index}} von {{slidesLength}}',
        itemRoleDescription: 'Galerieeintrag',
        itemRoleDescriptionGallery: 'Galeriebild',
        itemRoleDescriptionTeaser: 'Teaser',
        itemRoleDescriptionStage: 'Stage',
        itemRoleDescriptionContent: 'Inhalt',
        slideAnnouncementGallery: 'Bild {{index}} von {{total}}{{titlePart}}',
        slideAnnouncementTeaser: 'Teaser {{index}} von {{total}}{{titlePart}}',
        slideAnnouncementStage: 'Stage {{index}} von {{total}}{{titlePart}}',
        slideAnnouncementContent: 'Folie {{index}} von {{total}}{{titlePart}}',
        slideAnnouncementDefault: 'Folie {{index}} von {{total}}{{titlePart}}',
        thumbButton: 'Miniaturbild {{index}} von {{total}}{{titlePart}}',
        openNav: 'öffnen',
        closeNav: 'schließen',
        openTitle: 'Menü öffnen',
        closeTitle: 'Menü schließen',
        openButton: 'Untermenü öffnen',
        openButtonNamed: 'Untermenü {{name}} öffnen',
        closeButton: 'Untermenü schließen',
        closeButtonNamed: 'Untermenü {{name}} schließen',
        audio: 'Audio. ',
        chart: 'Chart. ',
        download: 'Herunterladen. ',
        email: 'Öffnet E-Mail-Programm. ',
        externalLink: 'Extern. ',
        externalLinkNew: 'Extern (Neues Fenster). ',
        gallery: 'Galerie. ',
        glossary: 'Glossar. ',
        iconLink: 'Intern. ',
        internalLink: 'Intern. ',
        internalLinkNew: 'Intern (Neues Fenster). ',
        legal: 'Rechtliche Information. ',
        listScroll: 'Springt zum Element. ',
        phone: 'Öffnet Telefonanwendung. ',
        press: 'Pressebereich. ',
        public: 'Öffentlicher Bereich. ',
        video: 'Video. ',
        newWindow: 'Neues Fenster',
        suggestNone: 'Keine Vorschläge',
        suggestOne: 'Ein Vorschlag verfügbar',
        suggestMany: '{{count}} Vorschläge verfügbar',
        tableScrollRegion: 'Tabelle, horizontal scrollbar',
        tableSortedAscending: 'Sortiert nach {{column}}, aufsteigend',
        tableSortedDescending: 'Sortiert nach {{column}}, absteigend',
        codeCopy: 'Code kopieren',
        codeCopied: 'Kopiert!',
        codeCopyFailed: 'Kopieren nicht möglich. Bitte den Code manuell kopieren.'
    },
    en: {
        prevSlide: 'Previous slide',
        nextSlide: 'Next slide',
        prevSlideGallery: 'Previous image',
        nextSlideGallery: 'Next image',
        prevSlideTeaser: 'Previous teaser',
        nextSlideTeaser: 'Next teaser',
        prevSlideStage: 'Previous stage',
        nextSlideStage: 'Next stage',
        prevSlideContent: 'Previous slide',
        nextSlideContent: 'Next slide',
        carouselNavRegionGallery: 'Gallery slider',
        carouselNavRegionTeaser: 'Teaser slider',
        carouselNavRegionStage: 'Stage slider',
        carouselNavRegionContent: 'Slideshow',
        carouselNavControls: 'Controls',
        carouselRoleDescription: 'carousel',
        carouselNavUnavailable: 'unavailable',
        carouselInstructionsGallery:
            'Change images with the buttons, arrow keys, Home, or End. In the thumbnail strip: arrow keys move between thumbnails; Enter selects. The position is announced when the slide changes.',
        carouselKeyShortcuts: 'Arrow Left Arrow Right Home End',
        skipPastCarouselDefault: 'Skip carousel',
        skipPastCarouselGallery: 'Skip gallery',
        skipPastCarouselTeaser: 'Skip teaser slider',
        skipPastCarouselStage: 'Skip stage slider',
        skipPastCarouselContent: 'Skip slideshow',
        thumbToolbarLabel: 'Thumbnails',
        carouselInstructionsTeaser:
            'Change teasers with the buttons below, arrow keys, Home, or End. The position is announced when the slide changes.',
        carouselInstructionsStage:
            'Change stage slides with the buttons or arrow keys. The position is announced when the slide changes.',
        carouselInstructionsContent:
            'Change slides with the buttons or arrow keys. The position is announced when the slide changes.',
        carouselInstructionsDefault:
            'Change items with the buttons or arrow keys. The position is announced when the slide changes.',
        paginationBulletGallery: 'Go to image {{index}} of {{total}}',
        paginationBulletTeaser: 'Go to teaser {{index}} of {{total}}',
        paginationBulletStage: 'Go to stage {{index}} of {{total}}',
        paginationBulletContent: 'Go to slide {{index}} of {{total}}',
        pauseAutoplay: 'Pause autoplay',
        playAutoplay: 'Resume autoplay',
        firstSlide: 'This is the first slide',
        lastSlide: 'This is the last slide',
        paginationBullet: 'Go to slide {{index}}',
        slideLabel: '{{index}} of {{slidesLength}}',
        itemRoleDescription: 'Gallery entry',
        itemRoleDescriptionGallery: 'Gallery image',
        itemRoleDescriptionTeaser: 'Teaser',
        itemRoleDescriptionStage: 'Stage',
        itemRoleDescriptionContent: 'Content item',
        slideAnnouncementGallery: 'Image {{index}} of {{total}}{{titlePart}}',
        slideAnnouncementTeaser: 'Teaser {{index}} of {{total}}{{titlePart}}',
        slideAnnouncementStage: 'Stage {{index}} of {{total}}{{titlePart}}',
        slideAnnouncementContent: 'Slide {{index}} of {{total}}{{titlePart}}',
        slideAnnouncementDefault: 'Slide {{index}} of {{total}}{{titlePart}}',
        thumbButton: 'Thumbnail {{index}} of {{total}}{{titlePart}}',
        openNav: 'Open',
        closeNav: 'Close',
        openTitle: 'Open menu',
        closeTitle: 'Close menu',
        openButton: 'Open Submenu',
        openButtonNamed: 'Open {{name}} submenu',
        closeButton: 'Close Submenu',
        closeButtonNamed: 'Close {{name}} submenu',
        audio: 'Audio. ',
        chart: 'Chart. ',
        download: 'Download. ',
        email: 'Opens email program. ',
        externalLink: 'External. ',
        externalLinkNew: 'External (new window). ',
        gallery: 'Gallery. ',
        glossary: 'Glossary. ',
        iconLink: 'Internal. ',
        internalLink: 'Internal. ',
        internalLinkNew: 'Internal (new window). ',
        legal: 'Legal information. ',
        listScroll: 'Jumps to item. ',
        phone: 'Opens the phone app. ',
        press: 'Press area. ',
        public: 'Public area. ',
        video: 'Video. ',
        newWindow: 'New window',
        suggestNone: 'No suggestions',
        suggestOne: 'One suggestion available',
        suggestMany: '{{count}} suggestions available',
        tableScrollRegion: 'Table, scrolls horizontally',
        tableSortedAscending: 'Sorted by {{column}}, ascending',
        tableSortedDescending: 'Sorted by {{column}}, descending',
        codeCopy: 'Copy code',
        codeCopied: 'Copied!',
        codeCopyFailed: 'Could not copy. Please copy the code manually.'
    }
};

const currentMessages = messages[lang] || messages.en;

export const {
    prevSlide: prevSlideMessage,
    nextSlide: nextSlideMessage,
    pauseAutoplay: pauseAutoplayMessage,
    playAutoplay: playAutoplayMessage,
    firstSlide: firstSlideMessage,
    lastSlide: lastSlideMessage,
    paginationBullet: paginationBulletMessage,
    slideLabel: slideLabelMessage,
    itemRoleDescription: itemRoleDescriptionMessage,
    openNav: openNavMessage,
    closeNav: closeNavMessage,
    openTitle: openTitleMessage,
    closeTitle: closeTitleMessage,
    openButton: openButtonMessage,
    closeButton: closeButtonMessage
} = {
    ...messages.en,
    ...currentMessages
};

export const i18n = {
    ...messages.en,
    ...currentMessages
};

export const newWindowMessage = i18n.newWindow;

/**
 * @param {HTMLElement} button
 * @param {boolean} isOpen
 * @returns {string}
 */
export function submenuButtonLabel(button, isOpen) {
  const name = button.dataset.submenuTitle?.trim();
  if (!name) {
    return isOpen ? i18n.closeButton : i18n.openButton;
  }

  const template = isOpen ? i18n.closeButtonNamed : i18n.openButtonNamed;
  return template.replace('{{name}}', name);
}

const TITLE_PART_SEPARATOR = ': ';

/**
 * @param {string} carouselVariant
 * @returns {string}
 */
function variantKeySuffix(carouselVariant) {
  return carouselVariant.charAt(0).toUpperCase() + carouselVariant.slice(1);
}

function itemRoleDescriptionForVariant(carouselVariant) {
  const key = `itemRoleDescription${variantKeySuffix(carouselVariant)}`;
  if (key in i18n && i18n[key]) {
    return i18n[key];
  }
  return i18n.itemRoleDescriptionContent ?? i18n.itemRoleDescription;
}

/**
 * @param {string} carouselVariant
 * @param {'prev' | 'next'} direction
 * @returns {string}
 */
export function carouselNavLabel(carouselVariant, direction) {
  const prefix = direction === 'prev' ? 'prevSlide' : 'nextSlide';
  const variantKey = `${prefix}${variantKeySuffix(carouselVariant)}`;
  if (variantKey in i18n && i18n[variantKey]) {
    return i18n[variantKey];
  }
  const contentKey = `${prefix}Content`;
  if (contentKey in i18n && i18n[contentKey]) {
    return i18n[contentKey];
  }
  return direction === 'prev' ? i18n.prevSlide : i18n.nextSlide;
}

/**
 * @param {string} carouselVariant
 * @returns {string}
 */
function slideAnnouncementTemplateForVariant(carouselVariant) {
  const key = `slideAnnouncement${variantKeySuffix(carouselVariant)}`;
  if (key in i18n && i18n[key]) {
    return i18n[key];
  }
  return i18n.slideAnnouncementDefault;
}

/**
 * @param {string} carouselVariant
 * @returns {string}
 */
export function carouselNavRegionLabel(carouselVariant) {
  const key = `carouselNavRegion${variantKeySuffix(carouselVariant)}`;
  if (key in i18n && i18n[key]) {
    return i18n[key];
  }
  return i18n.carouselNavRegionContent ?? '';
}

/**
 * @param {string} carouselVariant
 * @returns {string}
 */
export function carouselInstructionsForVariant(carouselVariant) {
  const key = `carouselInstructions${variantKeySuffix(carouselVariant)}`;
  if (key in i18n && i18n[key]) {
    return i18n[key];
  }
  return i18n.carouselInstructionsDefault ?? '';
}

/**
 * @param {string} carouselVariant
 * @param {number} index 1-based
 * @param {number} total
 * @returns {string}
 */
export function paginationBulletLabel(carouselVariant, index, total) {
  const key = `paginationBullet${variantKeySuffix(carouselVariant)}`;
  const template = i18n[key] ?? i18n.paginationBullet;
  if (!template) {
    return '';
  }
  return applyTemplate(template, {
    index: String(index),
    total: String(total)
  });
}

/**
 * @param {string} carouselVariant
 * @param {'prev' | 'next'} direction
 * @param {string} targetTitle supplemental hint (heading or link text)
 * @param {boolean} unavailable
 * @returns {string}
 */
export function formatCarouselNavButtonLabel(carouselVariant, direction, targetTitle, unavailable = false) {
  let label = carouselNavLabel(carouselVariant, direction);
  const hint = targetTitle?.trim();
  if (hint) {
    label = `${label}${TITLE_PART_SEPARATOR}${hint}`;
  }
  if (unavailable && i18n.carouselNavUnavailable) {
    label = `${label} (${i18n.carouselNavUnavailable})`;
  }
  return label;
}

/**
 * @param {string} template
 * @param {Record<string, string>} vars
 * @returns {string}
 */
function applyTemplate(template, vars) {
  return Object.entries(vars).reduce(
    (out, [key, value]) => out.replaceAll(`{{${key}}}`, value),
    template
  );
}

/**
 * @param {string} title
 * @returns {string}
 */
function titlePartSuffix(title) {
  const trimmed = title?.trim();
  return trimmed ? `${TITLE_PART_SEPARATOR}${trimmed}` : '';
}

/**
 * Swiper A11y module parameters (shared by GallerySwiper and SwiperSlider).
 *
 * @param {string} carouselVariant
 */
export function createSwiperA11yParams(carouselVariant) {
  const bulletTemplate =
    i18n[`paginationBullet${variantKeySuffix(carouselVariant)}`] ?? i18n.paginationBullet;
  const swiperBulletMessage = bulletTemplate?.replaceAll('{{total}}', '{{slidesLength}}');
  return {
    enabled: true,
    prevSlideMessage: carouselNavLabel(carouselVariant, 'prev'),
    nextSlideMessage: carouselNavLabel(carouselVariant, 'next'),
    firstSlideMessage,
    lastSlideMessage,
    paginationBulletMessage: swiperBulletMessage ?? paginationBulletMessage,
    slideLabelMessage: '',
    slideRole: '',
    itemRoleDescriptionMessage: itemRoleDescriptionForVariant(carouselVariant),
    scrollOnFocus: false,
    wrapperLiveRegion: false
  };
}

/**
 * @param {number} index 1-based
 * @param {number} total
 * @param {string} title
 * @param {string} carouselVariant
 * @returns {string}
 */
export function formatSlideAnnouncement(index, total, title, carouselVariant) {
  const template = slideAnnouncementTemplateForVariant(carouselVariant);
  if (!template) {
    return '';
  }
  return applyTemplate(template, {
    index: String(index),
    total: String(total),
    titlePart: titlePartSuffix(title)
  });
}

/**
 * @param {number} index 1-based
 * @param {number} total
 * @param {string} title
 * @returns {string}
 */
export function formatThumbButtonLabel(index, total, title) {
  const template = i18n.thumbButton;
  if (!template) {
    return '';
  }
  return applyTemplate(template, {
    index: String(index),
    total: String(total),
    titlePart: titlePartSuffix(title)
  });
}

/**
 * @returns {string}
 */
export function thumbToolbarLabel() {
  return i18n.thumbToolbarLabel ?? '';
}

/**
 * @param {string} carouselVariant
 * @returns {string}
 */
export function skipPastCarouselLabel(carouselVariant) {
  const key = `skipPastCarousel${variantKeySuffix(carouselVariant)}`;
  if (key in i18n && i18n[key]) {
    return i18n[key];
  }
  return i18n.skipPastCarouselDefault ?? '';
}
