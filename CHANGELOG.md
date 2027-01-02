# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- Preserve the TYPO3 Form date picker initializer when rebuilding frontend assets.

## [2.0.0-alpha.4] - 2027-01-02

### Fixed

- Preserve the configured form email logo aspect ratio across email clients.
- Render TYPO3 Form date pickers without nested wrappers and associate their
  minute selector with its visible label. Use a native browser date chooser
  instead of the TYPO3 14.3 initializer, which requires missing jQuery UI.
- Store form uploads in a private FAL storage, attach them only to the receiver
  email, delete them after a successful submission and schedule hourly cleanup
  of abandoned uploads older than 24 hours.

## [2.0.0-alpha.3] - 2027-01-02

### Added

- Load stage videos fully before starting playback, with a loading spinner and a poster fallback. Show the same bottom-right loading indicator for dimension-safe content images.
- Update PostCSS Preset Env to 11.6.4.

## [2.0.0-alpha.2] - 2027-01-01

### Changed

- Update Vue to 3.5.49 and rebuild the Vue, slider and gallery bundles.
- Update the copyright notice in the license file to © 2027.

## [2.0.0-alpha.1] - 2026-12-31

First test version based on Bootstrap 6. To stay on Bootstrap 5.3, require
`mpc/mp-core:^1.4`.

### Added

- Keep the site search out of search indexes. `robots.txt` disallows the search page from the `PIDs.pidSearch` setting in every site language, the search page gets `noindex,follow`, and its filter, sorting and spelling-suggestion links get `rel="nofollow"`.
- Add a keyboard-accessible copy icon beside the first line of each frontend code panel. The localized feedback clears after five seconds or when another copy starts.
- Let editors make a content table sortable with the CKEditor style "Table: Sortable". Column titles become buttons that sort text, numbers, and dates in the page language, announce the new order to screen readers, and keep keyboard focus. Tables with merged cells or several header rows stay unsorted.
- Keep the first column visible while a wide content table scrolls sideways, if it contains row titles and takes up at most 40% of the width.
- Name horizontally scrolling content tables after their caption for screen readers, and remove their extra tab stop when the table fits.
- Let editors set a caption for each use of an image, including in galleries. Without one, the caption from the file metadata is used.
- Convert saved Bootstrap 5 button styles with the upgrade wizard `mpCoreButtonStyle`. It updates the link layout of content elements and buttons in rich text and HTML elements, for example from `btn btn-primary` to `btn btn-solid theme-primary`.
- Run `npm run audit:bs6` before the production build to catch selected Bootstrap 5 classes, JavaScript hooks, and Sass `@import` statements in frontend sources.

### Changed

- Limit version 1.x (Bootstrap 5.3) to security fixes until 6 months after the stable 2.0.0 release. Serious bugs in 1.x are still fixed until 2.0.0 is released.
- Upgrade the frontend from Bootstrap 5.3 to Bootstrap `6.0.0-alpha.2` and switch menu positioning from Popper to Floating UI. Rebuild the shipped CSS and JavaScript bundles.
- Upgrade Dart Sass to `1.109.0`, replace legacy `@import` with `@use` and `@forward`, and remove `silenceDeprecations`. Preserve Bootstrap's cascade layers in PostCSS so the site styles and Bootstrap utilities apply in the intended order.
- Render content overlays and image lightboxes as native Dialogs, and desktop flyouts and the mobile menus of navigation types 1, 2, and 3 as Menus. Render the Bootstrap-styled accordion with native `<details>` and `<summary>`.
- Use the Bootstrap 6 accordion for all accordion records and remove the variant selector from the TYPO3 editor. Existing records keep their panels and opening settings.
- Update frontend templates, RTE button presets, and link-layout choices to use Bootstrap 6 themes and utilities. Grid rendering still accepts saved `xxl` breakpoints and preserves the spacing of existing gutter selections.
- Publish site colors and editor-managed body and heading fonts with the new CSS tokens, including `--primary-base`, `--body-font-family`, and `--heading-font-family`.
- Use a consistent 2 px outline on hover, pointer focus, and keyboard focus for links, buttons, form fields, teasers, and accordion headers, keeping component-specific placement and improving accordion outline contrast.
- Use stronger borders for form fields, checkboxes, and radio buttons, including fields with errors, so they reach a contrast of at least 3:1 in light and dark mode.
- Use a stronger text color for table captions, so they keep enough contrast on the dark page background.
- Update `stylelint-scss` to 7.6.1 and raise the gzip and Brotli budgets for the screen and secondary navigation stylesheets, along with the total Brotli budget.
- Update Swiper to 14.6.0 and rebuild the slider and gallery bundles.

### Fixed

- Show the caption from the file metadata below images, in the image lightbox, and in galleries. Use the body text color so captions keep enough contrast.
- Show the caption and copyright directly below the image in the lightbox, and move the long description into a collapsible section. Make the lightbox scroll when its content is taller than the screen.
- Open the matching long description when a content element or thumbnail gallery contains several images. Make the gallery lightbox scroll when an image is taller than the screen.
- Vertically center icons beside the labels of button-styled links in rich text.
- Omit site-specific Google verification values when generating site settings documentation.
- Restore the styling of dropdowns, checkboxes, and radio buttons in TYPO3 forms by giving them Bootstrap 6 classes.
- Restore the desktop mega-menu's full-width layout and align submenu buttons at the right edge of each row. Restore mobile drawer spacing, and keep the header theme switch thumb visible in light and dark mode.
- Restore spacing and alignment for breadcrumbs, section navigation, tabs, accordions, text with media, and gallery sliders.
- Use the site's configured heading font for accordion panel headings.
- Restore the gallery lightbox's 40 × 40 px navigation and close buttons, keep the close icon white in both themes, and center the current/total image counter in the footer. The counter updates as visitors move between images.
- Open the selected image in the gallery lightbox by mouse or keyboard, without a Bootstrap carousel error.
- When closing a gallery slider lightbox, move the slider to the last image viewed and focus its open-image link.
- Restore 32 × 32 px image overlay buttons and the description icon. Download and copyright menus open beside their buttons when there is room.
- Restore the dropdown arrows on the Solr search filters and sort button in light, dark, and forced-colors modes.
- Restore the light gray active search filter chips with black text and dark borders in both themes, including their hover and keyboard-focus colors.
- Restore the light gray count pills on selected Solr filters, with bold black numbers centered inside the buttons in both themes.
- Open the navigation type 1 menu as a full-width dropdown directly below the header again, as in Bootstrap 5, instead of a full-screen drawer. It now uses a Bootstrap Menu, so the header menu button itself turns into the close X and the dark overlay covers the page behind the menu. Clicks inside the menu keep it open; Escape closes open submenus first, then the menu. The "Menü" label next to the menu button sits vertically centred again (`line-height: 1`, which Bootstrap 6 no longer sets on `.navbar-toggler`).
- Wrap long section navigation entries instead of cutting them off, and restore their body text color without a background on active entries in both themes.
- Restore the navigation type 2 desktop flyouts as in Bootstrap 5. Panels use the 16 px body font without a rounded border, shadow, scroll area, or open/close animation. Submenu buttons span the full panel width without borders. The 36 × 36 px close button is fully opaque instead of using Bootstrap 6's half-transparent default, sits 1rem in from the right edge, and shows a visible 2 px outline on hover and keyboard focus.
- Open the navigation type 2 mobile menu as a full-width dropdown directly below the header again, as in Bootstrap 5, instead of a gray full-screen drawer. The header menu button turns into the close X, and the dark overlay covers the page behind the menu. Menu entries span the full width without browser-default button borders. Escape closes the menu and returns focus to the menu button. Resizing to the desktop layout also closes it.
- Open the navigation type 3 mobile menu with the same full-width dropdown behavior as navigation types 1 and 2. Replace the full-screen drawer and its separate close button with the header menu toggle, including the close X, page overlay, Escape-to-close focus return, and responsive close behavior.
- Keep the navtype-3 mobile header toggle visible when the current navigation branch opens by scrolling within the menu panel instead of the header.
- Align navtype-3 submenu buttons 8 px from the right edge of each row and vertically centre them alongside their labels, even when the labels wrap.
- Separate navtype-3 menu items on mobile and desktop with a single divider between entries. The last item of each list and the list itself no longer show a line, while active-link underlines and button outlines remain.
- Inset the focus and hover outlines of navtype-3 menu text links by 2 px on mobile and desktop. Submenu buttons keep their existing outline offsets. Desktop links next to a submenu button now span the row up to the button. Mobile menu links and submenu buttons show the same rounded, inset outline on hover as on keyboard focus.
- Give navtype-2 mobile lists dividers only between items, with no trailing or extra top divider. Inset text-link outlines by 2 px on mobile and desktop while keeping submenu button offsets, and match mobile hover corners to keyboard focus.
- Add 16 px of padding to all frontend `<pre>` elements.
- Run the production Bootstrap 6 asset build in CI and fail if its generated public assets are not committed. Correct frontend `lh-base` utilities to the Bootstrap 6 `lh-md` utility.
- Leave `--tertiary` and `--quaternary` unset unless the site configuration sets a color, as in Bootstrap 5. The `theme-tertiary` and `theme-quaternary` classes fall back to `#300` and `#777`. The navigation backgrounds that use these variables stay transparent by default instead of turning gray.

### Accessibility

- Keep menu controls' expanded states in sync, close nested navigation one level at a time with Escape, and return keyboard focus to the corresponding trigger.
- Announce the current image position from the lightbox footer and keep inactive lightbox slides out of the tab order.

### Upgrade

- Update the database schema and run the upgrade wizard `mpCoreEmptyFileReferenceCaption`, so images without their own caption show the one from the file metadata.
- Back up the database and run the upgrade wizard `mpCoreButtonStyle` to convert saved button styles.
- If you use mpc-rss, update it to version 2.0 as well. Composer no longer installs MP Core 2.0 together with mpc-rss 1.x.
- If your site overrides MP Core's templates or styles, review Bootstrap 5 hooks, responsive classes, and custom CSS tokens before deploying. See the [Bootstrap 6 upgrade notes](Documentation/Frontend.md#bootstrap-6-upgrade-notes).

## [1.4.5] - 2026-12-19

### Accessibility

- Navigation submenu controls include the controlled section title in their accessible names.
- Opening a desktop submenu keeps focus on the activated branch instead of moving it to the current-page link in another branch.
- Navtype 1 preserves named submenu labels after automatic current-page expansion and closes nested menus one Escape level at a time.
- Navtype 2 preserves search and submenu accessible names and closes nested desktop and mobile menus one Escape level at a time.
- Opening the mobile menu no longer auto-focuses its inline search field or opens the on-screen keyboard; desktop search dropdowns still focus their input.
- Mobile navigation expands the current-page ancestors before focusing the current page for navtypes 1, 2 and 3.

### Changed

- Updated Vue and the Vue Vite plugin and regenerated the production assets.

## [1.4.4] - 2026-12-17

### Added

- Apache Solr search results with accessible facets, active-filter controls, sorting, suggestions and pagination.
- Solr support for the shared header-search autosuggest, including word and document suggestions.

### Changed

- Updated Vite to 8.4.4 and regenerated the production JavaScript and CSS bundles.
- Expanded English and German search labels for filters, sorting, facets and result states.

## [1.4.3] - 2026-12-13

### Fixed

- test: fix new-record wizard acceptance check
- Update frontend lint and test dependencies, align Vite development sourcemap configuration, and ship regenerated production bundles.

## [1.4.2] - 2026-12-05

### Accessibility

- Skip link (“jump to content”): use theme body background so focused link has readable contrast in light mode.
- Gallery Swiper: avoid duplicate NVDA announcements of image alt text (live region omits alt-derived titles; thumb button graphics are decorative; disable Swiper wrapper `aria-live`).
- Content Swiper (`SwiperSlider`): same live-region rules for heading- and alt-derived titles; dedupe img alt inside controls that already expose the same `aria-label` (teaser/stage sliders).
- Carousel navigation: variant-specific short prev/next labels (e.g. teaser); live region says „Teaser X von Y“; fraction pagination hidden from AT; no `aria-controls` on nav (avoids NVDA „Seite X von Y“ with buttons).
- Swiper fade/single-slide carousels: only the active slide stays keyboard-focusable (`inert` on hidden slides; fixes tab stop on the next slide’s `teaser-link` headline).
- Carousel a11y (APG-style): `role="region"` + `aria-roledescription` on the wrapper, optional `data-carousel-label`, visually hidden instructions via `aria-describedby`, position announced on first focus or slide change only, prev/next hints with target teaser headline, bullet labels per variant.
- Carousel keyboard: Home/End (Pos1/End) jump to first/last slide inside the region; single-slide carousels downgrade to a plain labelled region (no carousel chrome).
- Carousel tab order: prev/next/pagination first in DOM (visually still below via flex `order`); controls hidden when only one slide; autoplay off when `prefers-reduced-motion: reduce`.
- Gallery thumbs: roving `tabindex` + `role="toolbar"` (arrow keys between thumbnails); skip-past link as first focusable in multi-slide carousels; `aria-keyshortcuts` on region; pagination bullets keyboard-focusable with visible focus ring.
- Gallery and content Swiper carousels: polite live announcements on slide change (title or image alt), variant-specific roles (gallery / teaser / stage / content), thumb strip keyboard controls with `aria-current`.

### Fixed

- Gallery Vue mount: store slide HTML in memory before mount so large galleries no longer lose slides when `data-slides-data` exceeds attribute limits; read `<template>` thumbnail markup correctly for thumbs layout.
- Vue mount: skip elements already marked `swiper-vue-ready` so carousels are not mounted twice.

### Changed

- Gallery and Slider templates pass the content element header as `data-carousel-label`; galleries set `data-a11y-variant="gallery"`.
- Carousel prev/next labels (DE/EN) shortened to „Vorherige/Nächste Folie“ / “Previous/Next slide” with variant-specific wording.
- Vite: shared slide metadata/payload helpers bundled into a separate `swiper-slide-payload` chunk (avoids circular import through the `vue.js` entry); rebuilt public JS/CSS.
- Frontend dependencies: `vue` 3.5.47, `@vitejs/plugin-vue` 6.1.1, `eslint-plugin-vue` 10.13.0, `globals` 17.15.0, `stylelint` 18.2.0, `vite` 8.4.1.

### Tests

- Vitest: carousel i18n labels, gallery thumb roving tabindex, slide metadata extraction and slides payload storage.

## [1.4.1] - 2026-11-29

### Fixed

- Header and indexed_search autosuggest: W3C-valid combobox markup (`role="combobox"` on a wrapper, not on `<input type="search">`).
- Favicon `<link>` tags: HTML5 void syntax without trailing slash (Nu HTML checker).
- Frontend images: replace `f:image` / `f:media` with HTML5 `<img>` plus `f:uri.image` in Fluid templates (picture fallbacks, gallery, news, menus).

### Accessibility

- Autosuggest: `aria-expanded` is toggled on the combobox wrapper; keyboard behaviour unchanged.

## [1.4.0] - 2026-11-28

### Added

- `composer ci` (validate, cs, PHPStan, `lint:all`, unit tests); quality CI job runs `composer ci`.
- `composer lint:xliff` and git-scoped `lint:php` / `lint:yaml` for tracked files.
- Functional frontend smokes: `/llms.txt`, search suggest JSON, site set registry boot (structured data smoke existed).

### Fixed

- Functional tests on TYPO3 14: `MpCoreFunctionalTestCase` activates composer require-dev sysexts during bootstrap; `BrandedEmailFinisher` injects `FormValueResolver` only when the service exists (TYPO3 13.4).
- **Security:** `/llms.txt` and the news section build in anonymous frontend context; search suggest words respect the same index access rules as page hits; stricter `q` validation.
- **Security:** News archive/slider teasers use `f:format.html()`; inline SVG runs through the core `SvgSanitizer`.
- Share and prefill URLs use `typolink` with `forceAbsoluteUrl` (`lib.sharePageUrl` / `lib.prefillUrl`).
- Remove registration of missing `backend.css` in the TYPO3 backend; CKEditor stylesheet unchanged.
- `ext_tables.sql`: drop redundant web font DDL (TCA-derived columns only).
- News TypoScript: replace legacy `INCLUDE_TYPOSCRIPT` with `@import`; remove dead Slider/Paginate Fluid templates.
- Site sets: `typo3/form`, `redirects`, `indexed-search` and `georgringer/news` are optional dependencies (not hard set deps).
- **Windows + DDEV:** Document NTFS `Build/Scripts` vs `Build/scripts` casing so `composer ci` and `lint:*` resolve under Linux bind mounts.

### Changed

- **PHP 8.3–8.6 only:** `composer.json` requires `>=8.3 <8.7`; PHP 8.2 is no longer supported. CI quality matrix and functional jobs use 8.3–8.6; README requirements updated. `ext_emconf.php` documents the supported PHP range where applicable.
- Composer `description` aligned with MP-Core naming; removed deprecated `title` property.
- German XLF: orphan units removed, missing `slider.elements` / `MPCoreTemplates.*` added, duplicate YouTube label and empty `is_accessible.1` targets fixed.

### Tests

- Dev dependencies `typo3/cms-indexed-search` and `typo3/cms-redirects` for functional site-set and suggest coverage.
- Functional: site set registry without optional sys extensions; suggest `q` type handling (unit).

### Changed

- CI: functional job matrix includes TYPO3 `^13.4` and `^14.3`; `actions/checkout` / `setup-node` v7; MySQL 8.4 service image.

## [1.3.6] - 2026-11-22

### Added
- Documentation: [FormEmail.md](Documentation/FormEmail.md) — branded form mails, finishers, site settings, troubleshooting.

### Changed
- Documentation: `Configuration.md` form section table fix; cross-links in README, OVERVIEW, Backend; CHANGELOG 1.3.4 finisher wording.

## [1.3.5] - 2026-11-20

### Fixed
- `BrandedEmailFinisher`: explicit constructor/DI wiring (mail services + `FormEmailBrandingBuilder`) so `GeneralUtility::makeInstance()` resolves dependencies on the form summary step (functional tests stay form-free).
- `BrandedEmailFinisher`: TYPO3 13.4-compatible constructor/DI (no `TemplatedEmailFactory`; mail deps wired only when class exists).
- Plain-text form mail partial `ContactFormValues.fluid.txt`: correct nested `f:if` / `f:else` closing tags; line breaks via template text nodes inside `f:spaceless` (not `&#10;` in `f:format.raw`).

### Changed
- Multi-step form overview: rely on the normal page stage (`Header.Title` / H1 + background); removed duplicate fieldset intro above the summary list.

### Fixed
- Multi-step form POST: omit Fluid form `section` anchor so the browser does not jump to the form id and clip the page stage hero.

### Security
- Form mail: sanitize custom `form.email.footerText` before `f:format.html()`; plain-text footer omits unsafe link URLs from custom HTML.
- Form fieldset section headings (page + mail): sanitize/transform labels and subheaders like field labels.

### Fixed
- CI Quality job: declare `typo3/cms-form` dependency, install it in the PHPStan matrix, and satisfy PHPStan on form mail branding (`generateUri` route casting, footer builder PHPDoc).

### Changed
- Form mail branding: `BrandedEmailFinisher` replaces the TYPO3 14-only event listener; works on TYPO3 13.4 and 14.x via `BaseSetup.yaml` finishers.

## [1.3.4] - 2026-11-19

### Added
- Branded HTML/plain form mail layouts (`MpcoreFormEmail`) and contact templates (`ContactReceiver`, `ContactSender`) with site logo, colours, and configurable footer (`form.email.footerText`, optional header/footer colour overrides).
- `BrandedEmailFinisher` and `FormEmailBrandingBuilder` inject per-site branding into `EmailToReceiver` / `EmailToSender` FluidEmail templates.
- Form **Fieldset**: editor options for visible heading level (H2–H4 or legend-only) and optional subheader; rendered on the page and in mpcore contact e-mails (`Fieldset/SectionHeading` partial).
- Form **Page** partial: no automatic page-label `<h2>` (TYPO3 page title / fieldset legends carry section headings instead).
- Form **Summary** step: intro title + required-fields hint once above overview (div, same styles as step 1); not repeated in the summary list; then “Summary” H2 and section groups.

### Changed
- Contact form definitions (`kontakt_1`, `contact_1`): site sender address, visitor `Reply-To`, staff + visitor confirmation mails; English `contact_1` aligned with German fieldsets, labels, subject options, and spam validator.
- Form mail logo: dedicated site setting `form.email.logo` (no fallback to site header logos); mail logo links to the language homepage.
- Form mail HTML: Outlook-oriented layout (MSO conditionals, 600px tables, `bgcolor`, inline typography) aligned with TYPO3 `SystemEmail`; minimal `<style>` block (rounded corners in `@media` only).
- Form mail layout: fluid `width="100%"` shell with `max-width:600px` in CSS only (no fixed 600px table attribute); tighter horizontal padding to avoid mobile overflow without `word-break` / `!important`.

### Fixed
- Form mail branding: cast `Site::getBase()` to string for TYPO3 14 (`Uri` object).
- `form.email.logo`: resolve `t3://file?uid=…` via `LinkService` (fixes 500 / wrong FAL path).

### Changed
- Plain-text form mails: structured field list (`ContactFormValues` partial), readable footer with `Impressum`/`Datenschutz` URLs (`footerTextPlain`) instead of stripped link labels.
- Form summary step: restore contact intro header (`Kontaktformular` + required-fields hint) in `Form.html` / `Form.fluid.html` (first fieldset with `sectionHeadingLevel`, not only when `sectionSubheader` is set).

### Fixed
- Form mail footer legal links: pass site language via `_language` in `PageRouter::generateUri()` (was invalid 4th argument).

## [1.3.3] - 2026-11-18

### Changed
- Updated frontend dependencies.
- Ubuntu 24.04 and Node 26 in Actions.

## [1.3.2] - 2026-11-12

### Changed
- Updated frontend dependencies to Bootstrap 5.3.9 and Vue 3.5.45.
- Updated build tooling: `eslint-plugin-vue` 10.12.1, `globals` 17.14.0, `jsdom` 31.0.0, `sass` 1.108.2, `stylelint-order` 8.1.3, `vite` 8.3.8, and `vitest` 5.1.0.
- Rebuilt the public JavaScript and CSS assets.

## [1.3.1] - 2026-10-31

### Added
- Site setting `seo.llmsTxt.menuDepth` (1–5, default `2`) to control how many page-tree levels appear in the generated `llms.txt` menu (third level and deeper render as nested bullet lists).
- Multilingual XML sitemap: combined `/sitemap.xml` urlset per language (pages + EXT:news), browser preview via XSLT 1.0 (`Resources/Public/Seo/Sitemap.xsl`), site settings `seo.sitemap.news.storagePid` and `seo.sitemap.news.detailPageId`.

### Changed
- XML sitemap TypoScript lives in `Configuration/Sets/mp-core-seo/xml-sitemap.typoscript` (removed legacy `Configuration/Extensions/seo/…` and sitemap-index Fluid template). Root `/sitemap.xml` always merges providers; `/sitemap-type/…` remains for single-provider slices only.

## [1.3.0] - 2026-10-25

### Added
- Site Set `mpc/mp-core-page` for page rendering without bundled SEO: same base/news/form/container stack as `mpc/mp-core`, but without `mpc/mp-core-seo`. Use with `mpc/mp-core-seo` (or another SEO extension) when meta robots, verification tags, title separator, and JSON-LD should not come from the `mpc/mp-core` aggregator.

### Changed
- Site path TypoScript constants (`mpcSitepackage.*`) now read flat site settings (`{$pageTemplates}`, `{$basePath}`, …) instead of a non-standard `{$settings.*}` prefix, so values from the backend Site Settings editor resolve correctly.
- Updated Build npm dependencies (`vue`, `eslint`, `vite`, `vitest`, `sass`, `postcss`, `postcss-preset-env`, `stylelint`, and related dev tooling) and rebuilt public Vue/Swiper JavaScript bundles.

### Fixed
- Removed erroneous `settings:` blocks from Site Set `config.yaml` files that exposed stray `definitions` and `defaults` settings at runtime.
- Open Graph `og:type` meta now outputs `website` or `article` instead of the literal string `TEXT`.

### Upgrade
- If a project sitepackage overrides path settings, use flat keys in the set's `settings.yaml` (not wrapped under a top-level `settings:` key). A wrapped `settings.yaml` no longer affects mp-core path constants.
- To decouple SEO from the template stack, swap `mpc/mp-core` for `mpc/mp-core-page` plus `mpc/mp-core-seo` (or your SEO set) in the site configuration.

## [1.2.29] - 2026-10-01

### Fixed
- Navigate teaser “read more” labels (non-interactive spans for internal/external/download layouts and button layouts) now receive the same icon and button styling as real links on singleteaser and stage content elements.

## [1.2.28] - 2026-10-01

### Accessibility
- Swiper slides with teaser content get inner padding so focus outlines are not clipped by overflow.

### Changed
- Updated Build npm dependencies (`swiper`, `vite`, `vitest`, `sass`, and related dev tooling) and rebuilt public Vue/Swiper JavaScript and CSS assets.

## [1.2.27] - 2026-09-20

### Fixed
- Image metadata in Fluid templates now consistently uses merged FAL file-reference properties (reference override, then original file) for alt text, captions, descriptions, and copyright across gallery, image, list, popup, uploads, and news list partials.

### Accessibility
- News list teasers resolve image `alt` from the file reference overlay instead of the original FAL file only.

### Changed
- Updated Build npm dependencies (`vue`, `autoprefixer`, `eslint`, `jsdom`, `stylelint-scss`, `vitest`) and rebuilt public JavaScript/CSS assets.

## [1.2.26] - 2026-09-14

### Fixed
- Banner content elements render link text and image again; inline `contentAs` markup no longer uses an invalid `f:section` wrapper that collapsed the bar to a 1px background stripe.

### Changed
- Updated npm dependencies (`@vitejs/plugin-vue`, `autoprefixer`, `postcss-preset-env`, `sass`).

## [1.2.25] - 2026-09-12

### Fixed
- Documentation overview pages show the full intro from `teaser_description` in the page header instead of the truncated `subtitle` field.
- Subpage menu teasers no longer crop `teaser_description` to 200 characters.

## [1.2.24] - 2026-09-12

### Fixed
- Teaser cards show a single 1px focus/hover outline with 2px offset; headline and action links inside `.teaser-link` no longer get a separate global link outline.

### Accessibility
- Teaser focus rings apply when nested links receive keyboard focus (`:focus-visible`); stage teasers use the same outward offset.

## [1.2.23] - 2026-09-12

### Fixed
- Gallery modal prev/next controls show a visible focus ring in dark mode; Bootstrap’s carousel `filter` no longer inverts the white outline to black.
- Carousel controls are excluded from the global link/button focus outline; modal footer prev/next use theme-aware outline colours.

## [1.2.22] - 2026-09-12

### Changed
- Replace custom `_font-sizes.scss` tokens with a normalized rem-based typography scale (`$font-size-scale` for SCSS, slim `$font-sizes` for Bootstrap `fs-*` utilities only); use `fs-sm` / `fs-base` in Fluid for kicker and gallery captions.

### Fixed
- Gallery modal carousel counter (`.carousel-iterator`) is centered again; the `position-absolute` mixin no longer collapses partial `inset` values to all sides.
- Gallery and carousel image links show a visible inset focus ring; gallery Swipers add inner padding so the ring is not clipped by `overflow: hidden`.

### Accessibility
- Gallery `a.popup` links and carousel `.stretched-link` overlays use an inset `box-shadow` focus indicator on keyboard focus.
- Header search toggle on iPad Safari no longer renders with the system blue button styling; `.btn-search-nav` now sets an explicit text color and disables native WebKit appearance.

### Changed
- Extract shared Bootstrap SCSS configuration into `Base/Bootstrap/_bootstrap-config.scss` and drop the utilities import from non-Bootstrap CSS bundles to speed up Vite builds.

## [1.2.21] - 2026-08-27

### Fixed
- ESLint Node override now matches the `Build/scripts/` directory casing on Linux CI, removing spurious `no-console` and `no-undef` warnings for build tooling.

### Changed
- Bump frontend build dependencies (swiper 14.2.0, eslint 10.9.1, postcss-preset-env 11.5.0, sass 1.103.1, vite 8.2.2).

## [1.2.20] - 2026-08-01

### Changed
- Update frontend build dependencies: swiper 14.0.7, vite 8.2.0, eslint 10.8.0, sass 1.102.0, postcss 8.5.25, globals 17.8.0 and jsdom 30.0.1 (major bump).

## [1.2.19] - 2026-07-23

### Changed
- Update frontend build dependencies (swiper 14.0.6, eslint-plugin-vue 10.10.0, postcss 8.5.22, sass 1.101.6, @parcel/watcher 2.6.0) and rebuild public JavaScript assets.

## [1.2.18] - 2026-07-18

### Fixed
- Search autosuggest "top results" now link to the correct detail URLs for indexed mediathek entries (uses `static_page_arguments` from the indexer, matching indexed_search result links).

## [1.2.17] - 2026-07-18

### Added
- Autosuggest for the indexed_search frontend, sourced directly from the indexer tables (no Solr): a JSON endpoint (`SearchSuggestMiddleware`/`SearchSuggestService`) returning indexed base words and matching page titles, scoped to the current site, language, and frontend-user access.
- Accessible autosuggest combobox (WAI-ARIA listbox pattern, keyboard navigation, polite status announcements) wired into both the `/suche` search form and the header search box.
- Site settings (Settings module → Search): `search.headerSearch` toggles the header search field, and `search.autosuggest` toggles type-ahead autosuggest for both the header and the `/suche` form (falls back to the plain search field when disabled).

### Changed
- Primary (navType 1) header search now matches Secondary/Tertiary: the meta-bar search button opens a full-width flyout layer over the dimmed backdrop (the `.layer` overlay now also triggers for the navType 1 search flyout), and the hamburger dropdown shows the search as an always-visible inline field with submit button on mobile. The meta-bar search is desktop-only and the inline mobile instance uses the `-mobile` id suffix.
- Secondary/Tertiary (navType 2/3) mobile navigation now moves the meta navigation (language, meta links, theme switch) into the hamburger dropdown below `lg` (via the shared `moveMeta` handler and a `.meta-mobile` placeholder), like navType 1. The header search keeps its place in the main navigation row on desktop and is additionally rendered inside the hamburger dropdown on mobile as an always-visible inline field with submit button (no dropdown toggle). The `Navigation/Search` partial now accepts `searchIdSuffix` (unique element IDs for the second instance) and `searchInline` (render the bare search form instead of the dropdown button/flyout).
- Header search box now submits to indexed_search and uses the new autosuggest, replacing leftover (non-functional) Solr markup.
- Header search field visibility is now controlled by the `search.headerSearch` site setting (Settings module) instead of the "Use search" checkbox in Site Configuration, which has been removed. Note the default is now on.

### Fixed
- Header search no longer returns a 404 on submit: the form now POSTs to the indexed_search `search` action route (like the `/suche` plugin form) instead of GET-ing plugin parameters onto the search page, which tripped TYPO3's cHash validation.
- Header search autosuggest is now visible inside the desktop mega-menu flyout: the flyout's descendant-`ul` fade/slide animation no longer catches the combobox listbox (it toggles via the `hidden` attribute, not the `.show` class), so suggestions no longer stay stuck at `opacity: 0`.
- Header search suggestions render as a full-width vertical list (excluded from the three-column mega-menu grid), with a single separator between the word suggestions and the "top results" group instead of a border under every row.
- Header search field now receives focus automatically when its dropdown opens, and has a little more spacing from the top of the flyout.
- Web font family TCA: drop deprecated `ctrl.searchFields`, set `css_variable` to `searchable => false` (TYPO3 14 TCA migration).
- Functional CI: require `typo3/testing-framework` ^9.3 for TYPO3 14 compatibility; remove obsolete `ExtensionTestEnvironment` composer script.
- Functional CI (PostgreSQL): use `postgres` superuser so maintenance connections do not target missing database `funcu`.
- Acceptance CI: prefer Docker on GitHub Actions (`-b docker`); align podman Apache env; use `waitForElement` timeout parameter for login waits.
- Codeception acceptance: set `support_namespace: Support`, add Docker `--network-alias chrome`, pass `TYPO3_PATH_*` to the acceptance PHP stack only (not the Codeception bootstrap container).

### Tests
- Align CI with mpc-vidply: Docker `runTests.sh` runner, Codeception backend acceptance smoke test, PHP/YAML/TypoScript linters, quality matrix (PHP × TYPO3 13/14), functional DB matrix, and acceptance Docker job.
- Acceptance: add extension test that the definition list content block appears in the new content element wizard.

## [1.2.16] - 2026-07-15

### Tests
- Functional TCA bootstrap and showitem integrity tests for all mp-core content elements and custom tables.
- Unit tests for `ColorPickerValueItems` (`itemsProcFunc` colour select).
- Coverage scripts set `XDEBUG_MODE=coverage` and fail fast with a clear message when no driver is loaded.

### Changed
- Move PHPUnit functional config, bootstrap, and coverage helpers to `Tests/phpunit/` (frontend `Build/` stays Vite/npm only).
- Remove per-extension `sort_xlf.php`;

### Fixed

## [1.2.15] - 2026-07-10

### Added
- Swiper slider: pause/resume button next to the next-arrow control when autoplay is enabled (DE/EN labels).
- Gallery swiper: same autoplay pause/resume control and thumbs-layout autoplay support.
- Gallery slider layout: slider type option (slide, fade, cube, coverflow, flip, cards, creative) matching the content slideshow.
- Gallery slider backend: effect settings (coverflow/fade/cube), autoplay stop-on-interaction, keyboard toggle.

### Fixed
- Swiper slider autoplay toggle matches prev/next button size and no longer shifts pagination layout.
- Autoplay button keeps the pause icon during slide transitions; play icon only appears after the user pauses or interaction stops autoplay.
- Gallery swiper autoplay toggle uses the same pause/play behaviour as the content slider.
- Coverflow slider keeps horizontal clipping while vertical padding reveals rotated slide edges (no off-screen slides bleeding in); slides use equal height with a consistent dark slide background.
- Coverflow side slides no longer render as solid black boxes (Swiper slide shadows disabled; they used unclamped opacity and covered teaser content).
- Gallery coverflow and other 3D/fade effects apply correctly (Swiper Vue drops nested effect params; applied after init).
- Gallery coverflow uses auto slide width so side slides are visible instead of clipped full-width slides.

### Changed
- Bump `swiper` dependency to `^14.0.5` and `vite` to `^8.1.4`; rebuild frontend assets.

## [1.2.14] - 2026-07-08

### Accessibility
- Color-mode toggle: accessible name changed to "Dark mode" / "Dunkelmodus" so the switch's announced on/off state is meaningful to assistive technology (WCAG 2.2 SC 4.1.2).
- Color-mode toggle now meets Target Size Minimum (WCAG 2.2 SC 2.5.8) with a 24px tall pointer target.
- Color-mode toggle state always reflects the active theme: the hardcoded `checked` state was removed and the switch is synced from `data-bs-theme`, so the control no longer disagrees with the rendered theme before interaction or when JavaScript is disabled.

### Changed
- Color-mode toggle keyboard handling now relies on the native switch (Space toggles, single `change` code path); markup simplified from a `<form>` wrapper to a `<div>` and decorative `<i>` icons to `<span>`.
- Bump `swiper` dependency to `^14.0.2`.

## [1.2.13] - 2026-07-06

### Fixed
- Register `RobotsTxtMiddleware` and `LlmsTxtMiddleware` as public DI services so TYPO3 resolves constructor dependencies from the container instead of calling `GeneralUtility::makeInstance()` with no arguments.
- Guard nullable Fluid `renderingContext` before reading `ServerRequestInterface` in JSON-LD ViewHelpers (PHPStan level 8).
- Use TYPO3 `ImageResource` DTO in `PublisherSchemaBuilder::buildImageObject()` instead of legacy array return from `getImgResource()`.

### Changed
- Declare `extra.typo3/cms.Package.providesPackages` in `composer.json` for TYPO3 v14.3 metadata.
- Exclude `Build/node_modules` from PHP-CS-Fixer scans; switch ruleset to `@PER-CS1x0`.

## [1.2.12] - 2026-07-05

### Fixed
- Structured data no longer emits a `MusicGroup` extra entity when Site Settings → Additional entity type is set to “none”, even if the legacy `musicGroupEnabled` site configuration flag is still enabled.

## [1.2.11] - 2026-07-04

### Changed
- The teaser headline is now linked whenever a `tx_link` target is set (navigate, non-modal), independent of `tx_link_switch`. `tx_link_switch` now only controls whether the separate button/link-text is shown, not whether the headline links.

## [1.2.10] - 2026-07-04

### Changed
- Teaser vs. modal link elements now differentiate the link target by `tx_link_action`: for `navigate` teasers (`singleteaser`, `stage`) the headline is the stretched link and the button/link-text renders as a non-interactive label; for `modal` link boxes the headline is not linked and the button/link-text becomes the modal trigger.

### Accessibility
- Navigate teasers no longer emit a second link to the same target beneath the `stretched-link` headline, removing duplicate/nested interactive controls announced by assistive technology.

## [1.2.9] - 2026-07-04

### Added
- Structured-data publisher identity Site Settings (`seo.schema.*`): `legalName`, `alternateName`, `description`, `foundingDate`, `vatId`, `taxId`, `email`, `telephone`, a `contactPoint` (type, telephone, email, area served, languages) and a `PostalAddress` (`address.*`). These enrich the Organization/Person publisher node in the JSON-LD `@graph`.
- Publisher expertise Site Setting `seo.schema.knowsAbout` (comma-separated topics) — emitted on both `Organization` and `Person` publishers.
- Person-only publisher Site Setting `seo.schema.person.jobTitle` — emitted on the `Person` publisher only.
- `PublisherSchemaBuilder`: shared service that assembles the Schema.org publisher (Organization/Person) used by both the site-wide `@graph` and the `NewsArticle` markup, so the publisher `@type`, logo and `@id` stay identical across the page.
- `seo.robots.crawlDelay` Site Setting to emit an optional `Crawl-delay` directive in the generated `robots.txt` (0 = off).
- `llms.txt` now includes an optional configurable intro (`seo.llmsTxt.intro`), an "About" section derived from the `seo.schema.*` publisher settings (name, type, email, expertise), and a "Latest news" section listing recent EXT:news articles per language (opt-in via `seo.llmsTxt.news.storagePid` + `seo.llmsTxt.news.detailPageId`, capped by `seo.llmsTxt.news.limit`).
- Per-language `llms.txt` content via Site Configuration → Languages: new `site_language` fields `llmsTxtDescription` and `llmsTxtIntro` (translatable in the backend) override the global description/intro per language; the localized `websiteTitle` is now used for the llms.txt heading.
- `LanguageAwarePageRepositoryFactory` service; the `llms.txt` page menu is now resolved through a language-aware `PageRepository`, so translated variants (e.g. `/en/llms.txt`) list page titles and descriptions in the correct language instead of the default one.
- `LlmsTxtNewsProvider` service that resolves recent EXT:news records and their detail URLs for the llms.txt news section, degrading gracefully when EXT:news is absent or unconfigured.

### Changed
- Publisher/Organization JSON-LD now emits the configured identity, contact and postal-address details, and the logo `ImageObject` now includes `width`/`height`.
- `NewsArticle` JSON-LD now includes `author` (from the news author, falling back to the site title), a full `publisher` (with logo, via the shared builder) and `mainEntityOfPage`.
- `WebPage`/`BlogPosting` now references the `BreadcrumbList` by `@id` and adds `primaryImageOfPage` when page media is present.
- Structured-data output is now gated by both `structuredDataEnabled` (base) and `seo.schema.enabled` (SEO); the previously unused `seo.schema.enabled` toggle is now honored. Both must be true to emit JSON-LD.
- Generated `robots.txt` now includes a header comment (site name), and disallows TYPO3 temp/derivative directories (`/typo3temp/`, `/fileadmin/_processed_/`) and parameterized duplicate URLs (`?cHash=`, `?tx_`) in the default `User-agent: *` group.
- Generated `robots.txt` now advertises one `Sitemap:` line per enabled site language (e.g. `/sitemap.xml` and `/en/sitemap.xml`), so per-language EXT:seo sitemaps are all discoverable from the single root robots.txt.
- `llms.txt` is now served per enabled site language (`/llms.txt`, `/en/llms.txt`, …), each listing that language's pages, linking its own localized XML sitemap and cross-linking the other language variants under a `## Languages` section. The site description now uses the llms.txt spec's `>` blockquote summary.

### Security
- `CssSanitizeViewHelper`: harden the CSS sanitizer against nested/overlapping token bypasses (e.g. `</sty</stylele>` collapsing to `</style>`, `<scr<scriptipt` to `<script`) by re-applying each removal rule until the string stops changing.

### Fixed
- `MP_CORE_PANEL_ALLOWED_CONTENT_TYPES` is now declared with a guarded `define()` instead of a top-level `const`, so re-evaluating the container TCA override (when the TCA is rebuilt more than once in a single PHP process) no longer raises a "Constant already defined" warning.

### Tests
- Unit tests for `PublisherSchemaBuilder` (publisher type resolution, Organization vs Person fields, contact/address assembly, `sameAs`) and for the combined structured-data enable toggle.
- Functional test coverage for the Organization identity/contact/address fields, the WebPage↔BreadcrumbList `@id` reference and the `seo.schema.enabled` opt-out.
- Unit tests for the CSS and JSON-LD trust-boundary ViewHelpers (`CssSanitize`, `CssColor`, JSON `Decode`, `FaqPageJsonLd`, `NewsArticleJsonLd`) and the `StructuredDataExtraEntityType` enum.
- Unit tests for the SEO / structured-data logic: `SocialMediaProcessor`, `HeaderLogoProcessor`, `StructuredDataProcessor`, the `robots.txt` / `llms.txt` middleware and their shared geo-text trait, and `FileException`.
- Functional-test harness (`Build/FunctionalTests.xml` + bootstrap, SQLite by default, overridable to MariaDB/MySQL) with a `WebFontProcessor` test covering the real QueryBuilder / FAL resolution path, and a `StructuredDataProcessor` test that renders a real frontend page and asserts the emitted JSON-LD `@graph` (publisher, WebSite, WebPage and breadcrumb) with real site routing.
- `composer test:functional`, `composer test:coverage` and `composer test:coverage:merged` (merged unit + functional coverage report) scripts.

## [1.2.8] - 2026-07-04

### Added
- `ce_modal` container content element: composed modal overlay (text, images, VidPly) with image/link
  trigger, optional hidden built-in trigger, and Bootstrap modal sizes.
- `tx_link_action` on the shared `link_config` palette: structured links/buttons outside the RTE can
  open a `ce_modal` record on the same page via `Resources/Extensions/fluid_styled_content/Private/Partials/Link/ActionLink.html`.
- RTE bodytext: link browser tab “Modal” (filtered to `ce_modal` records) renders inline modal links
  with icon in the frontend (`config.recordLinks.tx_mpcore_modal`).

### Changed
- RTE link browser: map all link CSS classes to their link-type tabs via `classesAnchor`, with
  sensible defaults (page, URL, file, email, phone, modal, and special internal styles).
- RTE / link browser “Modal” tab: hide target field; offer `modal-link` CSS class (default) for modal
  record links.
- b13/container elements: use `allowedContentTypes` on accordion (TYPO3 14+), extract shared
  `grid_container` TCA, remove dead palette/cObject wiring, unify child rendering in
  Accordion/Tabs templates.
- Accordion, tabs and slider containers: shared `allowedContentTypes` (including nested accordion/tabs
  and `mpc_vidply` inline player).

### Fixed
- `ce_modal` backend icon: register `Modal.svg` as `tx_modal` and use the icon identifier in b13/container (same as accordion/tabs).
- `ce_modal` new content element wizard: register explicit `iconIdentifier = tx_modal` in Page TSconfig (same pattern as gallery/stage).
- `ce_modal` modal header: show container or first child headline left of the close button (Gallery layout); hide duplicate VidPly headline in the body.
- `ce_modal`: pause VidPly and native video/audio when the modal is closed (previously `pauseOutside(document.body)` kept in-modal playback running).
- `ce_modal` trigger image: load the container `image` FAL field into Fluid (`files` was wired to `grid_icon` only, so trigger thumbnails never appeared).
- `ce_modal` trigger layout: image above button-style label; entire trigger stays one clickable `<button>`.
- `ce_modal` trigger position: honour `tx_link_position` on the full-width trigger wrapper (left/center/right in the column).
- `ce_modal` trigger image: clip rounded corners like other content images (`overflow: hidden` on the image wrapper).
- `ce_modal` stacked trigger: one rounded card for image + button; FAL outline uses Bootstrap `border` utilities on the card (no duplicate `.outline` ring); inner `btn` keeps full button styling in `card-body`.
- Vue Swiper slider/gallery: initialize VidPly after slide HTML is injected via `v-html` and
  pause playback when leaving a slide.
- `ce_modal` page headline: do not wrap the container header in `teaser-link` (`tx_link` is for the
  built-in trigger label/style only).
- `ce_modal` backend icon: restore `Modal.svg` in `Build/Assets/Static/Icons` so Vite build no longer
  deletes it from `Resources/Public/Icons`.

## [1.2.7] - 2026-06-30

### Fixed
- Swiper – Upgrade to version 14.01
- Add typo3 13 compatibility

## [1.2.6] - 2026-06-22

### Fixed
- Swiper – Upgrade to version 14
- Swiper slider config mix-up when multiple sliders mount on the same page (parallel Vue mount race).
- Swiper prev/next buttons are only clickable at the edges when Swiper v14 pagination overlay blocked clicks (`z-index: 20` on nav buttons; layout unchanged).
- Swiper slides use equal `height: 100%` instead of content-based `height: auto` (container locked to tallest slide via JS; re-measures on resize/images; thumb strips unchanged).

## [1.2.5] - 2026-06-22

### Added
- Dynamic `robots.txt` middleware with sitemap reference, default backend disallow rules (`/typo3/`, `/typo3_src/`), and configurable AI-crawler policy (`seo.robots.*` site settings).
- Dynamic `llms.txt` middleware serving a markdown site map for AI agents (`seo.llmsTxt.enabled` site setting), with two-level page structure and per-page descriptions (from page `description` / `abstract`).
- Optional FAQPage JSON-LD on accordion content elements via the `container_accordion_faq_schema` toggle and `FaqPageJsonLdViewHelper`.
- Add CHANGELOG.md

### Changed
- Accordion TCA tab now includes the FAQ structured data toggle (off by default).
- `robots.txt` / `llms.txt` middleware now runs before the static-route-resolver so it deterministically supersedes any `staticText` `robots.txt` site route (which can be removed from site config).

## [1.2.4] - 2026-06-14

### Fixed
- Secondary and tertiary navigation link icons and link targets.

## [1.2.3] - 2026-06-13

### Changed
- Updated Vue, ESLint and Sass and rebuilt the frontend assets.
- Enforce LF line endings via `.gitattributes`.

## [1.2.2] - 2026-06-11

### Changed
- Updated jarallax, Vue and stylelint.

## [1.2.1] - 2026-06-11

### Fixed
- `prepend` link helper.

## [1.2.0] - 2026-06-05

### Added
- Editor-managed web fonts.

### Changed
- Added bundle-size budgets to the frontend build.

### Security
- Hardened the Content Security Policy.

### Accessibility
- Accessibility fixes.

## [1.1.32] - 2026-05-31

### Changed
- Replaced the responsive-table wrapper `div` with a class on the `figure` element.

### Accessibility
- Added `tabindex` to the scrollable table container so it is keyboard-focusable.

## [1.1.31] - 2026-05-31

### Accessibility
- Improved tertiary navigation toggle labels.

## [1.1.30] - 2026-05-31

### Changed
- Maintenance release (version bump only).

## [1.1.29] - 2026-05-31

### Changed
- Moved the "to top" button into the footer section.

## [1.1.28] - 2026-05-30

### Fixed
- Form now sets focus to the correct element on validation error.

## [1.1.27] - 2026-05-30

### Fixed
- Prevented layout shift from the Swiper slider using placeholders.

## [1.1.26] - 2026-05-29

### Changed
- Updated Vue and the Swiper slider library.

## [1.1.25] - 2026-05-29

### Changed
- Added `hyphens: auto` to secondary and tertiary main navigation.

### Fixed
- Prevented the navigation backdrop layer from flickering on menu toggle and page navigation.

## [1.1.24] - 2026-05-28

### Changed
- Simplified the main navigation; adjusted stage and teaser image widths.

## [1.1.23] - 2026-05-27

### Changed
- HTML is now minified during initial generation.

## [1.1.22] - 2026-05-25

### Fixed
- Always use the `mpcore.de` base URL.

## [1.1.21] - 2026-05-25

### Added
- Flexible Schema.org "extra entity" settings with labeled types.

## [1.1.20] - 2026-05-24

### Changed
- No-JS optimization: load the no-JS snippet first.

## [1.1.19] - 2026-05-24

### Changed
- No-JS optimization: load the no-JS snippet first.

## [1.1.18] - 2026-05-24

### Changed
- No-JS optimization: dark mode by default, video/audio without player, optimized navigation.
- Updated README files and favicon generation.
- Updated `.gitignore`.

### Fixed
- Bootstrap table hover color in dark mode.

## [1.1.17] - 2026-05-17

### Changed
- Removed deprecations.
- Removed redundant inline documentation.

## [1.1.16] - 2026-05-17

### Changed
- Removed redundant `<f:spaceless>` wrappers (now handled by the whitespace middleware).
- Removed unneeded code.

### Accessibility
- Added visually-hidden text inside the logo link.

## [1.1.15] - 2026-05-17

### Fixed
- Logo header size and default.

## [1.1.14] - 2026-05-16

### Fixed
- Logo header size and default.

## [1.1.13] - 2026-05-16

### Changed
- Logo header is now always visible regardless of format and can be customized per language.
- Centralized the `SiteProcessor` declaration via `lib.contentProcessors.site`.
- Replaced deprecated `no_cache=1` with `cache_period=86400` on the manifest PAGE; corrected manifest Content-Type and Cache-Control for browser caching.
- Capped the categories `DatabaseQueryProcessor` with `LIMIT 50`.
- Collapsed the 26-fold social-media partial into a single `f:for` loop.
- Migrated accordion/tab numeric fields to TCA `type=number`.
- Dropped orphan TypoScript root files.
- Use the FAL image argument for inline SVGs in navigation partials.

### Security
- Escaped `header_kicker` text and `websiteTitle` in title attributes.

## [1.1.12] - 2026-05-12

### Added
- TYPO3 13/14 dual-version form template support.

## [1.1.11] - 2026-05-12

### Changed
- Updated README files.

### Fixed
- Resolved modal z-index stacking by eliminating unnecessary stacking contexts.

## [1.1.10] - 2026-05-02

### Fixed
- Secondary/tertiary main navigation font style.

## [1.1.9] - 2026-05-02

### Changed
- Made news, mpc_rss and mpc_vidply suggested/optional dependencies.

## [1.1.8] - 2026-05-02

### Fixed
- Secondary and tertiary main navigation.

## [1.1.7] - 2026-05-02

### Fixed
- Banner z-index.

## [1.1.6] - 2026-05-02

### Changed
- npm updates.

### Fixed
- Display of nested frames.

## [1.1.5] - 2026-05-01

### Added
- Default logo.

### Fixed
- z-index problems; standalone fixes.

## [1.1.4] - 2026-04-30

### Fixed
- Restored the `menu_recently_updated` CType; deduplicated `menu_subpages`.

## [1.1.3] - 2026-04-30

### Added
- Schema.org JSON-LD graph, news Article markup, and `og:type` for routed URLs.

## [1.1.2] - 2026-04-29

### Added
- GitHub, GitLab, OpenCode, Packagist and npm links in site config and footer social links.

### Changed
- TYPO3 14 LTS dependency; npm updates.

## [1.1.1] - 2026-04-09

### Changed
- Updated npm dependencies (Vite, ESLint, Vue, Sass, stylelint).
- Performance and code-quality improvements.

### Security
- Hardened PHP/JS security; additional security audit fixes.

### Accessibility
- Accessibility and best-practice audit fixes; CSP-safe theme initialization; i18n cleanup.

### Fixed
- Added `text-left` to the modal dialog.
- Force the custom preview renderer to catch TYPO3 core TypeErrors.

## [1.1.0] - 2026-03-25

### Changed
- Updated npm dependencies (Swiper 12.1.3, Vite).

## [1.0.67] - 2026-03-21

### Changed
- npm updates.

### Fixed
- Stage video now plays inline on mobile devices.

## [1.0.66] - 2026-03-18

### Changed
- Updated jarallax to v3.0.0.

## [1.0.65] - 2026-03-16

### Fixed
- Indexed-search `tx-indexedsearch-info` translations.

## [1.0.64] - 2026-03-15

### Fixed
- Indexed-search pagination.

## [1.0.63] - 2026-03-15

### Fixed
- Indexed-search pagination.

## [1.0.62] - 2026-03-15

### Changed
- Modernized the indexed_search templates.

### Fixed
- Sorting bugs in indexed search.

## [1.0.61] - 2026-03-14

### Fixed
- Header now stays the same height.

## [1.0.60] - 2026-03-13

### Changed
- Upgraded to Vite 8; refactored PHP classes and site config; reworked the sticky header.
- Updated npm dependencies (Vue, Sass, ESLint).

## [1.0.59] - 2026-03-03

### Changed
- npm and Vue updates.

## [1.0.58] - 2026-02-21

### Changed
- Updated Swiper to 12.1.2.

## [1.0.57] - 2026-02-10

### Added
- German translations for the CKEditor 5 RTE configuration.

## [1.0.56] - 2026-02-09

### Fixed
- Added the missing TCA header language label.

## [1.0.55] - 2026-02-08

### Changed
- SEO tags are now handled by TYPO3 with fallbacks.

## [1.0.54] - 2026-02-08

### Fixed
- Split the browse menu to prevent wrong `rel="prev/next"` assignment.

## [1.0.53] - 2026-02-03

### Fixed
- Fallback to a content image in meta tags.

## [1.0.52] - 2026-02-03

### Fixed
- Replaced deprecated `lastImageResourceInfo` usage.

## [1.0.51] - 2026-02-03

### Fixed
- Replaced deprecated `lastImageResourceInfo` usage.

## [1.0.50] - 2026-02-03

### Added
- Comprehensive meta tag fallbacks for Open Graph and Twitter cards.

## [1.0.49] - 2026-02-01

### Changed
- Updated npm dependencies (Swiper 12.1.0, autoprefixer, globals, stylelint).

## [1.0.48] - 2026-01-26

### Fixed
- Fallback fonts.

## [1.0.47] - 2026-01-26

### Changed
- Updated npm dependencies (Sass, PostCSS, globals).

## [1.0.46] - 2026-01-22

### Fixed
- Primary/secondary/tertiary navigation open states.
- Swiper prev/next button icon color in light mode.

## [1.0.45] - 2026-01-21

### Added
- i18n support / German translations for the gallery Swiper.

### Fixed
- Removed duplicate click handlers from navigation buttons and the gallery Swiper component.

## [1.0.44] - 2026-01-21

### Fixed
- Start-page Swiper slider top margin.
- Double-slide navigation bug; added `slidesPerGroup` support.

## [1.0.43] - 2026-01-20

### Changed
- Pre-build linting with ESLint & stylelint.
- SCSS: added utility mixins and consolidated repeated patterns.

## [1.0.42] - 2026-01-18

### Changed
- CKEditor: removed table options from the toolbar; added table captions.

## [1.0.41] - 2026-01-18

### Added
- CKEditor: `dl`/`dt`/`dd` support and advanced list properties.

### Fixed
- Different list marker styles; Swiper inactive-button fix.

## [1.0.40] - 2026-01-16

### Fixed
- Swiper: show the complete hover/focus outline.

## [1.0.39] - 2026-01-16

### Added
- Swiper: i18n translations for accessibility and navigation labels.

## [1.0.38] - 2026-01-15

### Changed
- Converted the Swiper slider to Vue; use CSS `:has()` for teaser hover states.

## [1.0.37] - 2026-01-12

### Changed
- Consolidated and optimized navigation JS/SCSS modules.
- Sorted language files; updated npm globals.

## [1.0.36] - 2026-01-01

### Added
- Move meta content between desktop and mobile at the `lg` breakpoint.

### Changed
- npm updates.

## [1.0.35] - 2025-12-26

### Removed
- Unused table columns.

## [1.0.34] - 2025-12-25

### Changed
- Optimized the SVG ViewHelper; npm updates.

### Removed
- External audio/video online-media support.

## [1.0.33] - 2025-12-21

### Fixed
- Grid element: parentheses around the `new` call for PHP < 8.4.

## [1.0.32] - 2025-12-21

### Fixed
- Flexform TCA misconfiguration for the `mpcore_todolist` content element.

## [1.0.31] - 2025-12-20

### Fixed
- composer configuration.

## [1.0.30] - 2025-12-20

### Fixed
- composer configuration.

## [1.0.29] - 2025-12-20

### Fixed
- composer configuration.

## [1.0.28] - 2025-12-20

### Removed
- TurretRoad Bold web font.

## [1.0.27] - 2025-12-20

### Added
- Grid: Bootstrap 5.3 responsive grid controls (breakpoint, widths, offsets, gutter).

## [1.0.26] - 2025-12-19

### Added
- Version number in `composer.json`.

### Changed
- Updated npm dependencies (ESLint, Vite, Sass).

## [1.0.25] - 2025-12-15

### Changed
- Updated README files.

### Fixed
- Cleaned up CKEditor data-attributes from list tags; fixed tertiary language; editable language attributes in overlays.

## [1.0.24] - 2025-12-12

### Fixed
- Print button.

## [1.0.23] - 2025-12-09

### Removed
- Remaining unused audio/video code.

### Fixed
- Removed the underline on the first navigation level.

## [1.0.22] - 2025-12-07

### Changed
- Applied TCA migrations for TYPO3 13+; made mpc-vidply independent from mp-core.

## [1.0.21] - 2025-12-07

### Added
- Hide external-link pages (doktype 3) in menu templates.

## [1.0.20] - 2025-12-07

### Added
- Configurable l10n behavior for custom TCA fields.

## [1.0.19] - 2025-12-07

### Added
- Link icon in every navigation; optional as a background image in the main content.

## [1.0.18] - 2025-12-07

### Added
- Link icon in every navigation; optional as a background image in the main content.

## [1.0.17] - 2025-12-06

### Fixed
- Added the missing container-element icon.

## [1.0.16] - 2025-12-04

### Fixed
- Doubled h1 header area when no automatic header is set.

## [1.0.15] - 2025-12-04

### Fixed
- Doubled h1 header area when no automatic header is set.

## [1.0.14] - 2025-12-03

### Changed
- npm update (Vite).

### Fixed
- Wrong layout and `display:block` on `figure` for SVG images.

## [1.0.13] - 2025-11-29

### Changed
- Extracted media functionality into the mpc_vidply extension.

## [1.0.12] - 2025-11-28

### Removed
- Removed vidply from core.

## [1.0.11] - 2025-11-20

### Added
- Accessible video player.

## [1.0.10] - 2025-11-18

### Added
- Accessible video player.

## [1.0.9] - 2025-11-17

### Changed
- Maintenance release (version bump only).

## [1.0.8] - 2025-11-16

### Changed
- Maintenance release (version bump only).

## [1.0.7] - 2025-11-16

### Changed
- Updated vidply to v1.0.15.

## [1.0.6] - 2025-11-16

### Changed
- Updated vidply to v1.0.13.

## [1.0.5] - 2025-11-13

- Initial tracked release.

[1.4.5]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.4.4...v1.4.5
[1.4.4]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.4.3...v1.4.4
[1.4.3]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.4.2...v1.4.3
[1.4.2]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.4.1...v1.4.2
[1.4.1]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.3.6...v1.4.0
[1.3.6]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.3.5...v1.3.6
[1.3.5]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.3.4...v1.3.5
[1.3.4]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.3.3...v1.3.4
[1.3.3]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.3.2...v1.3.3
[1.3.2]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.3.1...v1.3.2
[1.3.1]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.29...v1.3.0
[1.2.29]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.28...v1.2.29
[1.2.28]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.27...v1.2.28
[1.2.27]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.26...v1.2.27
[1.2.26]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.25...v1.2.26
[1.2.25]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.24...v1.2.25
[1.2.24]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.23...v1.2.24
[1.2.23]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.22...v1.2.23
[1.2.22]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.21...v1.2.22
[1.2.21]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.20...v1.2.21
[1.2.20]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.19...v1.2.20
[1.2.19]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.18...v1.2.19
[1.2.18]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.17...v1.2.18
[1.2.17]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.16...v1.2.17
[1.2.16]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.15...v1.2.16
[1.2.15]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.14...v1.2.15
[1.2.14]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.13...v1.2.14
[1.2.13]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.12...v1.2.13
[1.2.12]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.11...v1.2.12
[1.2.11]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.10...v1.2.11
[1.2.10]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.9...v1.2.10
[1.2.9]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.8...v1.2.9
[1.2.8]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.7...v1.2.8
[1.2.7]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.6...v1.2.7
[1.2.6]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.5...v1.2.6
[1.2.5]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.4...v1.2.5
[1.2.4]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.3...v1.2.4
[1.2.3]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.2...v1.2.3
[1.2.2]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.1...v1.2.2
[1.2.1]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.32...v1.2.0
[1.1.32]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.31...v1.1.32
[1.1.31]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.30...v1.1.31
[1.1.30]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.29...v1.1.30
[1.1.29]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.28...v1.1.29
[1.1.28]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.27...v1.1.28
[1.1.27]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.26...v1.1.27
[1.1.26]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.25...v1.1.26
[1.1.25]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.24...v1.1.25
[1.1.24]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.23...v1.1.24
[1.1.23]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.22...v1.1.23
[1.1.22]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.21...v1.1.22
[1.1.21]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.20...v1.1.21
[1.1.20]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.19...v1.1.20
[1.1.19]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.18...v1.1.19
[1.1.18]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.17...v1.1.18
[1.1.17]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.16...v1.1.17
[1.1.16]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.15...v1.1.16
[1.1.15]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.14...v1.1.15
[1.1.14]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.13...v1.1.14
[1.1.13]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.12...v1.1.13
[1.1.12]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.11...v1.1.12
[1.1.11]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.10...v1.1.11
[1.1.10]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.9...v1.1.10
[1.1.9]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.8...v1.1.9
[1.1.8]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.7...v1.1.8
[1.1.7]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.6...v1.1.7
[1.1.6]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.5...v1.1.6
[1.1.5]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.4...v1.1.5
[1.1.4]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.3...v1.1.4
[1.1.3]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.2...v1.1.3
[1.1.2]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.67...v1.1.0
[1.0.67]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.66...v1.0.67
[1.0.66]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.65...v1.0.66
[1.0.65]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.64...v1.0.65
[1.0.64]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.63...v1.0.64
[1.0.63]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.62...v1.0.63
[1.0.62]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.61...v1.0.62
[1.0.61]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.60...v1.0.61
[1.0.60]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.59...v1.0.60
[1.0.59]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.58...v1.0.59
[1.0.58]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.57...v1.0.58
[1.0.57]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.56...v1.0.57
[1.0.56]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.55...v1.0.56
[1.0.55]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.54...v1.0.55
[1.0.54]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.53...v1.0.54
[1.0.53]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.52...v1.0.53
[1.0.52]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.51...v1.0.52
[1.0.51]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.50...v1.0.51
[1.0.50]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.49...v1.0.50
[1.0.49]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.48...v1.0.49
[1.0.48]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.47...v1.0.48
[1.0.47]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.46...v1.0.47
[1.0.46]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.45...v1.0.46
[1.0.45]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.44...v1.0.45
[1.0.44]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.43...v1.0.44
[1.0.43]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.42...v1.0.43
[1.0.42]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.41...v1.0.42
[1.0.41]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.40...v1.0.41
[1.0.40]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.39...v1.0.40
[1.0.39]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.38...v1.0.39
[1.0.38]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.37...v1.0.38
[1.0.37]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.36...v1.0.37
[1.0.36]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.35...v1.0.36
[1.0.35]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.34...v1.0.35
[1.0.34]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.33...v1.0.34
[1.0.33]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.32...v1.0.33
[1.0.32]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.31...v1.0.32
[1.0.31]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.30...v1.0.31
[1.0.30]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.29...v1.0.30
[1.0.29]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.28...v1.0.29
[1.0.28]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.27...v1.0.28
[1.0.27]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.26...v1.0.27
[1.0.26]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.25...v1.0.26
[1.0.25]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.24...v1.0.25
[1.0.24]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.23...v1.0.24
[1.0.23]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.22...v1.0.23
[1.0.22]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.21...v1.0.22
[1.0.21]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.20...v1.0.21
[1.0.20]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.19...v1.0.20
[1.0.19]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.18...v1.0.19
[1.0.18]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.17...v1.0.18
[1.0.17]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.16...v1.0.17
[1.0.16]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.15...v1.0.16
[1.0.15]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.14...v1.0.15
[1.0.14]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.13...v1.0.14
[1.0.13]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.12...v1.0.13
[1.0.12]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.11...v1.0.12
[1.0.11]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.10...v1.0.11
[1.0.10]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.9...v1.0.10
[1.0.9]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.8...v1.0.9
[1.0.8]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.7...v1.0.8
[1.0.7]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.6...v1.0.7
[1.0.6]: https://github.com/MatthiasPeltzer/mp-core/compare/v1.0.5...v1.0.6
[1.0.5]: https://github.com/MatthiasPeltzer/mp-core/releases/tag/v1.0.5
