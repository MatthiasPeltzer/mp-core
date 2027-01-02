# MP Core Documentation

Documentation hub for **mpc/mp-core** — the TYPO3 13.4 / 14.3 site package (`extension-key`: `mp_core`).

---

## Getting Started

- **[Installation & Quick Start](../README.md)** -- Composer install, extension setup, Site Set selection
- **[Feature Overview](OVERVIEW.md)** -- Content elements, Site Sets, PHP stack, integrations

## Guides

| Guide | Topics |
|-------|--------|
| [Frontend](Frontend.md) | Bootstrap 6 upgrade, Vite 8, JavaScript modules, Vue 3 components |
| [Configuration](Configuration.md) | Site Sets, Site Settings (auto-synced from YAML), TypoScript, TCA |
| [Backend](Backend.md) | RTE preset, Page TSconfig, previews, backend layouts, Content Blocks |
| [Content elements](ContentElements.md) | Per-CType field reference (gallery, stage, containers, …) |
| [Favicons](Favicons.md) | Icon assets, `Favicons.html`, site config, dynamic manifest (`typeNum` 8412) |
| [Form email](FormEmail.md) | Branded `EmailToReceiver` / `EmailToSender`, `form.email.*`, `ContactReceiver` / `ContactSender` |

## Package layout (quick reference)

| Path | Purpose |
|------|---------|
| `Build/` | Vite source and `npm` scripts — edit assets here |
| `Classes/` | PHP (DataProcessors, ViewHelpers, EventListener, Preview, Service, UserFunc, Backend) |
| `Configuration/` | Site Sets, TypoScript, TCA, Services (optional `Services.local.yaml` for local-only DI overrides) |
| `ContentBlocks/` | TYPO3 Content Blocks (e.g. definition list) |
| `Resources/Private/` | Fluid templates and XLF |
| `Resources/Extensions/` | Extension-specific templates and form YAML |
| `Resources/Public/` | **Generated** — output of `npm run build`; do not edit |

## External Resources

- [TYPO3 Documentation](https://docs.typo3.org/)
- [Bootstrap 6](https://getbootstrap.com/docs/6.0/)
- [Vue.js 3](https://vuejs.org/)
- [Vite](https://vitejs.dev/)
- [Swiper](https://swiperjs.com/)
- [b13/container](https://github.com/b13/container)
