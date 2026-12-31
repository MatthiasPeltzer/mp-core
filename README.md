# MP Core · TYPO3 13 / 14 Site Package

MP Core delivers a Bootstrap- and Vue-powered site package for TYPO3 13.4 / 14.3, including ready-made content elements, container layouts, Schema.org structured data, and a Vite-based frontend toolchain. It is designed as a solid starting point for personal, corporate and public sector websites.

- Prebuilt content modules (stage, banner, gallery, single teaser, menu subpages, Vue todo list) with Fluid templates.
- Container elements (accordion, tabs, slider, grid, wrapper) via b13/container.
- Content Blocks support (definition list) via friendsoftypo3/content-blocks.
- Seven Site Sets (`mp-core`, `mp-core-base`, `mp-core-container`, `mp-core-news`, `mp-core-form`, `mp-core-seo`, `mp-core-page`) that plug into TYPO3 Site Settings.
- Branded form notification mails (`ContactReceiver` / `ContactSender`) via `BrandedEmailFinisher` and `form.email.*` settings.
- Schema.org JSON-LD output (WebSite, WebPage, BlogPosting, BreadcrumbList, MusicGroup, NewsArticle).
- Frontend build pipeline based on Vite 8, Bootstrap 6 alpha.2, Vue 3, Sass, PostCSS, ESLint, Stylelint, Swiper, and Jarallax.

## Requirements

- TYPO3 `^13.4 || ^14.3`
- PHP `>=8.3 <8.7` (8.3–8.6)
- Node.js `>=26` and npm `>=10` for the frontend build

## Supported Versions

- **2.x** (Bootstrap 6) receives features, bug fixes, and security fixes.
- **1.x** (Bootstrap 5.3) receives security fixes only, until 6 months after the
  stable 2.0.0 release. Until that release, serious bugs are fixed as well.

To stay on Bootstrap 5.3, require `mpc/mp-core:^1.4`. See the
[security policy](SECURITY.md#supported-versions) for details.

## Quick Start

From the TYPO3 Composer project root:

```bash
composer require mpc/mp-core
vendor/bin/typo3 extension:setup --extension=mp_core
```

Add the `mpc/mp-core` Site Set to the intended site. See
[Configuration](Documentation/Configuration.md#enabling-sets) for an example.

This documentation describes version 2.x with Bootstrap 6. Without a version,
Composer installs the latest stable release. To test 2.0, require
`mpc/mp-core:^2.0@alpha` instead, together with `mpc/mpc-rss:^2.0@alpha` if you
use mpc-rss. When updating from 1.x, follow the
[Bootstrap 6 upgrade notes](Documentation/Frontend.md#bootstrap-6-upgrade-notes).
Built assets are shipped with the package. To change the frontend from a source checkout, follow the
[build instructions](Documentation/Frontend.md#quick-start).

## Documentation

Detailed guides live in [`Documentation/README.md`](Documentation/README.md):

- [Feature overview](Documentation/OVERVIEW.md) — content elements, Site Sets, PHP classes
- [Frontend / Vite](Documentation/Frontend.md) — build pipeline and Vue components
- [Configuration](Documentation/Configuration.md) — Site Settings, TypoScript, TCA
- [Backend](Documentation/Backend.md) — RTE, TSconfig, backend previews
- [Content elements](Documentation/ContentElements.md) — per-CType TCA reference
- [Favicons](Documentation/Favicons.md) — assets, Fluid partial, site config (not static HTML paste)
- [Form email branding](Documentation/FormEmail.md) — branded contact mails, site settings, finishers

## License & Support

- GPL-2.0-or-later -- see `LICENSE`
- Author: Matthias Peltzer (`mail@mpcore.de`, https://www.mpcore.de/)
