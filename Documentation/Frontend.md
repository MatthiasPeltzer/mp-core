# Frontend

Build system, asset pipeline, JavaScript/SCSS architecture, and best practices.

---

## Requirements

- **Node.js** >=26 (mpcore DDEV and GitHub Actions use Node 26)
- **npm** >=10

## Technology Stack

- **Vite 8** -- Build tool with HMR
- **Vue.js 3.5** -- Interactive components (TodoList, GallerySwiper, SwiperSlider)
- **Bootstrap 6 alpha.2** -- UI framework
- **Sass 1.109.0** -- CSS preprocessing
- **PostCSS** -- preset-env, pxtorem
- **ESLint 10** / **Stylelint 18** -- Code quality
- **Swiper 14** -- Touch sliders (integrated via Vue components)
- **Jarallax 3** -- Parallax scrolling

---

## Quick Start

```bash
cd Build
npm ci
npm run watch   # Auto-rebuild on file changes
```

In an **mpc monorepo** with DDEV running, you can also build from the site root: `ddev mp-core-build` (same as `npm run build` inside `packages/mp-core/Build/`).

Output goes to `Resources/Public/` (JavaScripts, StyleSheets, Fonts, Icons, Images, **Favicons**, BackendLayouts).

| Script | Description |
|--------|-------------|
| `build` | Bootstrap 6 audit + lint + production build + bundle-size gate |
| `audit:bs6` | Check frontend sources for selected Bootstrap 5 patterns and Sass `@import` |
| `dev` | Lint + development build with source maps |
| `watch` | Development build with file watcher |
| `check-size` | Run the bundle-size budget gate against `Resources/Public/` |
| `lint` | Run ESLint + Stylelint |
| `test:unit` | Run the frontend unit tests with Vitest |
| `eslint` / `eslint.fix` | JavaScript linting |
| `stylelint` / `stylelint.fix` | CSS/SCSS linting |

If dependencies are out of sync, run `npm ci` and `npm run build` from
`Build/`. Vite replaces the generated output directory on each build.

---

## Bootstrap 6 upgrade notes

MP Core pins Bootstrap `6.0.0-alpha.2` and Dart Sass `1.109.0` for its
**frontend**. Upgrade the rendered templates and the compiled CSS and JavaScript
together. These notes do not apply to TYPO3 backend templates or modules.

### Review site-specific overrides

| Bootstrap 5 override | What to use in MP Core |
|---|---|
| Modal (`.modal`, `data-bs-toggle="modal"`, `*.bs.modal`) | Use a native `<dialog class="dialog">`, `data-bs-toggle="dialog"`, and `*.bs.dialog` events. Keep existing content modal IDs such as `#modal-{uid}` so links still point at the right element. |
| Offcanvas (`.offcanvas`, `data-bs-toggle="offcanvas"`) | Use `<dialog class="drawer">` and `data-bs-toggle="drawer"`. Read the drawer's `open` property, not a `.show` class, when synchronizing a custom trigger. |
| Dropdown (`.dropdown-menu`, `data-bs-toggle="dropdown"`, `dropstart`) | Use `.menu` and `data-bs-toggle="menu"`. For an image menu that opens toward the inline start, set `data-bs-placement="start-start"` on the trigger. Reserve `.menu-item` for Bootstrap Menu markup; MP Core's navigation links use `.nav-menu-item`. |
| Accordion based on Collapse | Use `.accordion` with `<details class="accordion-item">` and `<summary class="accordion-header">`. No Collapse JavaScript is needed: `open` sets the initial state, and a shared `name` limits the group to one open panel. |
| Responsive utilities such as `col-md-6`, `row-cols-xl-3`, or `xxl` | Use `md:col-6`, `xl:row-cols-3`, and `2xl` in markup. The shipped Grid template already maps saved `xxl` values and legacy gutter selections. |
| Button variants such as `btn btn-primary` | Use `btn btn-solid theme-primary` (or the equivalent secondary, tertiary, or quaternary theme). The upgrade wizard `mpCoreButtonStyle` converts saved link layouts and rich text; see [Convert saved button styles](#convert-saved-button-styles). Update copied templates yourself. |
| Form classes such as `.form-select` and `.form-check-input` | MP Core's EXT:form prototype uses `.form-control` for selects, `.check` for checkboxes, and `.radio` for radio buttons, with `.form-check-wrapping-label` on their labels. Check custom prototypes and saved element property overrides as well. |
| Site CSS using `--bs-primary`, `--bs-body-font-family`, or `--bs-font-sans-serif` for headings | Use `--primary-base`, `--body-font-family`, and `--heading-font-family`, respectively. The built-in site color and web font settings already emit the new tokens; review custom `styles` and theme overrides separately. |

### Convert saved button styles

Back up the database, update the database schema, then run the wizard and flush
the caches:

```bash
vendor/bin/typo3 upgrade:run mpCoreButtonStyle
vendor/bin/typo3 cache:flush
```

It converts the link layout of content elements and `class` attributes in all
rich text fields, including `HTML` content elements and other extensions such as
news. Hidden and deleted records are included. If a link has several button
styles, the one version 1.x displayed is kept.

Not converted: `btn-light` and `btn-dark`, which have no matching theme, and
buttons in FlexForm fields, templates, or TypoScript. Review those yourself.

### Rebuild and verify

1. From `Build/`, run `npm ci` and `npm run build` with Node.js 26 or newer.
   The build audits the package sources, lints, compiles, and checks bundle
   sizes. Review your own overrides separately; the audit only covers this
   package.
2. Use `@use` and `@forward` in Sass overrides instead of `@import`, and leave
   Sass deprecation suppression disabled. Keep Sass at the version pinned by
   the lockfile; the current Vite 8 peer range `^1.70.0` does not accept Sass 2.
3. Keep Bootstrap's native CSS cascade layers. PostCSS puts `screen` and
   `navigation*` in Bootstrap's `custom` layer so utility classes retain their
   intended precedence. The Vue/Swiper stylesheet stays unlayered so it can
   override third-party CSS. Flattening the layers can reintroduce layout and
   component styling regressions.
4. In a staging browser, check the desktop mega-menu, each mobile menu, nested
   Escape and focus behavior, and the theme switch in both color modes. In
   navtype-3, check that submenu buttons stay centred beside wrapped labels
   and 8 px from the row's right edge. Check the
   [gallery](ContentElements.md#gallery-gallery) as well: image overlays and
   the fullscreen lightbox use different controls.
5. If the site renders mpc-rss feeds, update mpc-rss to 2.x, which ships
   Bootstrap 6 templates. MP Core 2.x cannot be installed together with
   mpc-rss 1.x. If your site overrides the feed template, update its class
   names yourself.

---

## Project Structure

### Build Directory

```
Build/
├── Assets/
│   ├── Fonts/                  # Web fonts (WOFF2)
│   ├── Images/                 # Source images, Icons/
│   ├── Scripts/                # JavaScript/Vue
│   │   ├── code/               # Feature modules
│   │   │   ├── Utils/          # Shared utilities (domUtils.js, …)
│   │   │   ├── Vue/            # vue-initialisation.js (component registry)
│   │   │   └── Navigation/     # Primary / Secondary / Tertiary
│   │   └── components/         # Vue SFCs
│   ├── Scss/                   # SCSS (ITCSS layers)
│   │   ├── Base/               # Variables, fonts
│   │   ├── Elements/           # Base elements
│   │   ├── Mixins/             # SCSS mixins
│   │   ├── Modules/            # UI components
│   │   ├── Templates/          # Layout helpers
│   │   └── Extensions/         # TYPO3 extension overrides
│   └── Static/                 # Copied as-is (BackendLayouts, Favicons)
├── vite.config.js
├── eslint.config.js
├── stylelint.config.js
└── postcss.config.js
```

### Resources Directory

```
Resources/
├── Private/                    # Fluid templates (not web-accessible)
│   ├── Backend/, Language/, Layouts/, Partials/, Templates/
├── Extensions/                 # Extension template overrides
│   ├── fluid_styled_content/, form/, indexed_search/, news/
└── Public/                     # Compiled assets (web-accessible)
    ├── Fonts/, Icons/, Images/, JavaScripts/, StyleSheets/, Favicons/
```

---

## Bundle Budgets

Every `npm run build` finishes by invoking `scripts/check-bundle-size.js`. The
script reads each compiled JS/CSS file from `Resources/Public/`, computes
gzip (level 9) and brotli (quality 11) sizes, compares them against
`scripts/bundle-budgets.json`, and exits non-zero if any per-file or
combined-total budget is exceeded. A WARN (orange light) is emitted when a
bundle is within 10% of its budget -- that is the signal to refactor before
the next feature pushes us over.

If a bundle grew legitimately (new component, intentional dependency upgrade),
update `scripts/bundle-budgets.json` in the **same commit** as the size
change. Never raise a budget just to silence the gate.

### Historical baseline (2026-06-03)

Captured against Vite 8, Bootstrap 5.3.8, Vue 3.5, and Swiper 12. For current
Bootstrap 6 bundle sizes and budgets, run `npm run check-size`.

| Bundle | Raw | Gzip | Brotli |
|---|---:|---:|---:|
| `bootstrap.js` | 65.9 KiB | 20.1 KiB | 17.9 KiB |
| `screen.js` | 33.0 KiB | 9.6 KiB | 8.6 KiB |
| `vue.js` | 239.8 KiB | 72.5 KiB | 63.8 KiB |
| `navigationPrimary.js` | 1.7 KiB | 662 B | 560 B |
| `navigationSecondary.js` | 5.6 KiB | 1.3 KiB | 1.2 KiB |
| `navigationTertiary.js` | 4.4 KiB | 1.3 KiB | 1.1 KiB |
| `paginationTruncate.js` | 1.7 KiB | 733 B | 579 B |
| `theme-init.js` | 222 B | 183 B | 129 B |
| `bootstrap.css` | 174.1 KiB | 24.2 KiB | 17.5 KiB |
| `screen.css` | 67.4 KiB | 10.6 KiB | 9.1 KiB |
| `vue.css` | 24.2 KiB | 3.9 KiB | 3.4 KiB |
| `navigationPrimary.css` | 7.8 KiB | 1.8 KiB | 1.6 KiB |
| `navigationSecondary.css` | 25.2 KiB | 3.6 KiB | 3.2 KiB |
| `navigationTertiary.css` | 17.3 KiB | 3.2 KiB | 2.8 KiB |
| `ckeditor.css` | 18.3 KiB | 2.7 KiB | 2.3 KiB |
| `print.css` | 1.3 KiB | 559 B | 432 B |
| **total** | -- | **158.7 KiB** | **135.8 KiB** |

### Vendor splitting

`vite.config.js` declares a `manualChunks` map that pulls these
`node_modules` paths into named vendor chunks:

| Chunk | Contents |
|---|---|
| `vendor-vue` | `vue`, `@vue/*` |
| `vendor-swiper` | `swiper` |
| `vendor-bootstrap` | `bootstrap` |
| `vendor-floating-ui` | `@floating-ui/dom` |
| `vendor-jarallax` | `jarallax` |

Vendor chunks change only when the pinned dependency changes, so they stay
in HTTP cache across deployments while our own application code rotates.

### Code splitting Vue components

`code/Vue/vue-initialisation.js` uses dynamic `import()` per component, so
each `.vue` SFC compiles to its own chunk. A page that mounts only
`SwiperSlider` never downloads `TodoList` or `GallerySwiper`. Add new
components by extending the `componentLoaders` map in
`vue-initialisation.js`.

### On-demand vendor: Jarallax

`code/jarallax.js` lazy-loads the Jarallax vendor bundle via dynamic
`import('jarallax')`, gated on a `document.querySelectorAll('.grid-parallax')`
presence check. The `.grid-parallax` wrapper is only emitted by
`fluid_styled_content/Layouts/Container.html` when an editor toggles the
**Parallax** checkbox (`grid_parallax = 1`) on a `ce_container`-style
content element.

Effect: pages without a parallax container never request the
`vendor-jarallax-*.js` chunk (~26 KiB raw / ~7 KiB gzip / ~6 KiB brotli).
The chunk stays a separate, cacheable asset thanks to the `manualChunks`
map; only the network request changes from eager to deferred.

---

## Vite Entry Points

Defined in `Build/vite.config.js`:

| Bundle | Purpose |
|--------|---------|
| `bootstrap.js` | Bootstrap framework initialization |
| `screen.js` | Main frontend (sticky header, theme, etc.) |
| `vue.js` | Vue.js 3 components (includes Swiper integration) |
| `navigationPrimary/Secondary/Tertiary.js` | Navigation levels |
| `print.js` | Print-specific styles |
| `backend.js` | TYPO3 backend styles |
| `ckeditor.js` | CKEditor RTE styles |

> **Note:** Swiper is integrated into the `vue.js` bundle -- there is no separate `swiper.js` entry point.

### Adding a New Entry

1. Create JS file in `Build/Assets/Scripts/`
2. Register in `vite.config.js`
3. Run `npm run watch`
4. Include in Fluid:

```html
<f:asset.script identifier="myfeature" src="EXT:mp_core/Resources/Public/JavaScripts/myfeature.js" type="module" />
<f:asset.css identifier="myfeature" href="EXT:mp_core/Resources/Public/StyleSheets/myfeature.css" />
```

---

## JavaScript Architecture

### Feature Modules (`Build/Assets/Scripts/code/`)

**Core:** `main.js`, `i18n.js`, `i18nLinkHelper.js`

**UI:** `codeCopy.js`, `jarallax.js`, `modalGallery.js`, `openAccordionAndTabs.js`, `pagination.js`, `sticky.js`, `tables.js`, `totop.js`

`tables.js` adds sort buttons to eligible tables marked with `data-table-sort`. Scrollable `.table-responsive` regions get a keyboard stop and use the table caption as their accessible name when available. The first column stays visible only when the body rows have row headers in that column and it fits within 40% of the scroll region. See [the editor instructions](Backend.md#preset-highlights-configurationrtedefaultyaml) for table eligibility.

`codeCopy.js` adds a **Copy code** button beside non-empty `<pre><code>` snippets
when the Clipboard API is available. It copies the original text and whitespace
and announces the result without moving focus. Feedback clears after five
seconds or when another copy starts. Code remains selectable if clipboard
access is unavailable or denied; an overflowing snippet can be focused and
scrolled with the keyboard.

**Navigation:** `nav-toggle.js`, `Navigation/Primary/navigation.js`, `Navigation/Secondary/navigation.js`, `Navigation/Tertiary/navigation.js`

**Layout:** `moveHeaderDate.js`, `moveMeta.js`, `theme.js`

**Search:** `searchAutosuggest.js` — type-ahead for indexed_search and the Solr header integration

### Shared Utilities (`code/Utils/domUtils.js`)

- `debounce(func, wait)` -- Performance-safe resize/scroll handling
- `toggleNavState(...)` -- Navigation open/closed state
- `isMenuNavLinkClick(event)` -- Detect navigation away from a Bootstrap menu
- `scheduleNavOverlaySync(...)` -- Synchronize the header overlay after menu/drawer state changes
- `toggleAriaLabelAndTitle(element, openLabel, closeLabel)` -- Accessible label toggling

---

## Vue.js Components

Located in `Build/Assets/Scripts/components/`:

| Component | Description |
|-----------|-------------|
| `TodoList.vue` | Interactive todo with localStorage, registered as CType `mpcore_todolist` |
| `GallerySwiper.vue` | Swiper-based gallery carousel for the gallery content element |
| `SwiperSlider.vue` | Generic Swiper slider for container slider elements |

Component registration is handled in `code/Vue/vue-initialisation.js`.

Vue mounts on elements with `data-container="vue"` and `data-component="ComponentName"` (see `VueComponents.typoscript` and content element templates). Optional `data-*` attributes pass props (e.g. `data-card-title` on TodoList).

### Creating a New Component

1. Create `.vue` file in `Build/Assets/Scripts/components/`
2. Register in `code/Vue/vue-initialisation.js`
3. Build and include via `<f:asset.script>` in Fluid (the `vue.js` entry point auto-mounts registered components).

---

## SCSS Architecture (ITCSS)

Layers from low to high specificity:

1. **Settings** (`Base/`) -- Variables, fonts, color maps
2. **Tools** (`Mixins/`) -- Functions, mixins (no CSS output)
3. **Generic** -- Reset, normalize (from Bootstrap)
4. **Elements** (`Elements/`) -- Base HTML elements
5. **Objects** -- Layout patterns
6. **Components** (`Modules/`) -- Styled UI components
7. **Utilities** -- Helper classes

### Bootstrap Customization

- Bootstrap configuration: `Build/Assets/Scss/Base/Bootstrap/_bootstrap-config.scss`
- Light and dark CSS tokens: `Build/Assets/Scss/bootstrap.scss`

The site's Bootstrap root tokens in `Build/Assets/Scss/bootstrap.scss` set
`--focus-ring-width` to `2px`. Use that token for hover and focus outlines,
leaving color, offset, and the outline target to the component. For example,
stretched teaser links draw the outline on the card, not the link text.

---

## Asset Handling

| Asset Type | Pattern |
|------------|---------|
| Images in SCSS | `url('../../Images/Icons/icon.png')` (relative path) |
| Fonts | `@include font-face('Name', '../../Fonts/file', 400, normal, woff2)` |
| Inline SVG | `svg-load('../Images/Icons/arrow.svg')` |
| Static files | `Build/Assets/Static/` -> copied to `Resources/Public/` |

---

## Template Integration

### Fluid

```html
<f:asset.css identifier="screen" href="EXT:mp_core/Resources/Public/StyleSheets/screen.css" />
<f:asset.script identifier="screen" src="EXT:mp_core/Resources/Public/JavaScripts/screen.js" type="module" />
```

### TypoScript

```typoscript
page {
  includeCSS.screen = EXT:mp_core/Resources/Public/StyleSheets/screen.css
  includeJSFooter.screen = EXT:mp_core/Resources/Public/JavaScripts/screen.js
  includeJSFooter.screen.type = module
}
```

Template path precedence: higher numbers override lower (`0` = core, `10` = extension, `20+` = project).

---

## Extension Overrides

| Extension | Path | Notes |
|-----------|------|-------|
| fluid_styled_content | `Resources/Extensions/fluid_styled_content/Private/` | Bootstrap 6 styled |
| form | `Resources/Extensions/form/` | Bootstrap forms + YAML config |
| news | `Resources/Extensions/news/` | List, detail, category views |
| indexed_search | `Resources/Extensions/indexed_search/` | Bootstrap search results + autosuggest combobox |

---

## Search (indexed_search and Solr)

MP Core supplies indexed_search result templates and a keyboard-operable
autosuggest combobox. The header supports indexed_search and sites that
already configure EXT:solr.

### Site settings

Configure in **Site Management → Sites → Settings → Search** (or `config/sites/<id>/settings.yaml`):

| Setting | Default | Effect |
|---------|---------|--------|
| `PIDs.pidSearch` | `0` | Set the page ID of the configured search results page |
| `search.headerSearch` | `true` | Show the header search form |
| `search.autosuggest` | `true` | Enable type-ahead suggestions where the search template supports them |

In the site configuration (`config.yaml`), `solr_enabled_read` selects Solr
for the header. It requires a working EXT:solr results page and suggest
endpoint; MP Core does not provision or index Solr.

### Behaviour

- With indexed_search, the header submits to its search action with POST.
  Suggestions come from `SearchSuggestMiddleware` and `SearchSuggestService`
  and are scoped to the site, language, and frontend-user access.
- With Solr, the header sends `tx_solr[q]` by GET and requests suggestions
  from the search page at page type `7384`.
- The combobox follows the WAI-ARIA listbox pattern with keyboard navigation and polite status announcements.
- Where available, **top results** link directly to the matching pages or detail views.
- The header search is shown in a desktop menu or inline in the mobile drawer.
  With autosuggest off, the search form still submits normally.

### Search engines

With `PIDs.pidSearch` set, MP Core keeps the search page out of search indexes:

- `robots.txt` disallows the search page and its result URLs in every site language.
- The search page gets `noindex,follow` as its robots meta tag.
- Filter, sorting, and spelling-suggestion links get `rel="nofollow"`.

Frontend module: `Build/Assets/Scripts/code/searchAutosuggest.js` (bundled in `screen.js`).

---

## Best Practices

**JavaScript:** Modular code in `code/`, shared patterns in `Utils/`, debounce resize/scroll, event delegation, ARIA labels, lint before commit.

**SCSS:** Respect ITCSS layers, CSS variables for theming, logical properties for RTL, max 3 nesting levels, mobile-first `min-width` queries.

**Vue.js:** Single File Components, scoped styles, prop validation, Composition API for complex logic.

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| 404 on fonts | Check `../` segments from SCSS to `Fonts/` |
| Images missing in CSS | Verify path in `Assets/Images/` |
| Bundle too large | Import only needed Bootstrap components |
| Changes not appearing | Clear browser + TYPO3 caches |

**Important:** Never edit `Resources/Public/` directly. Always edit in `Build/Assets/` and run `npm run build`.

---

## Further Reading

- [Favicons](Favicons.md) -- Favicon assets and Fluid partial (do not overwrite with `output.html`)
- [Configuration](Configuration.md) -- Site Sets, TypoScript, TCA
- [Vite](https://vitejs.dev/) | [Vue.js](https://vuejs.org/) | [Bootstrap 6](https://getbootstrap.com/docs/6.0/) | [ITCSS](https://www.xfive.co/blog/itcss-scalable-maintainable-css-architecture/)
