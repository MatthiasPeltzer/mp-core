/**
 * Screen Entry Point
 * Main JavaScript bundle for screen display
 */

// Core functionality
import './code/nav-toggle.js';
import './code/moveMeta.js';
import './code/moveHeaderDate.js';
import './code/sticky.js';
import './code/theme.js';
import './code/totop.js';
import './code/modalGallery.js';
import './code/modalContent.js';
import './code/jarallax.js';
import './code/openAccordionAndTabs.js';
import './code/i18nLinkHelper.js';
import './code/searchAutosuggest.js';
import { initCodeCopy } from './code/codeCopy.js';
import { initMediaLoading } from './code/mediaLoading.js';
import { initStageVideos } from './code/stageVideo.js';
import { initTables } from './code/tables.js';
import './code/main.js';

// Stylesheets
import '../Scss/screen.scss';

initTables();
initCodeCopy();
initMediaLoading();
initStageVideos();
