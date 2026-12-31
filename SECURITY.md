# Security Policy for MP Core

## Supported versions

| Version | Bootstrap | Support |
|---------|-----------|---------|
| 2.x | 6 | Features, bug fixes, and security fixes |
| 1.x | 5.3 | Security fixes only, until 6 months after the stable 2.0.0 release |

Until stable 2.0.0 is released, 1.x also receives fixes for serious bugs, but no
new features. Alpha and beta versions of 2.0.0 are for testing and are not
recommended for production.

Fixes are published for the latest release of each supported version line only.
Security fixes for 1.x include vulnerabilities in the frontend libraries bundled
with the extension. Support for further TYPO3 or PHP versions is added to 2.x
only.

See the [extension releases](https://github.com/MatthiasPeltzer/mp-core/releases)
for available versions. TYPO3 compatibility is listed in the extension's
[requirements](README.md#requirements) and is separate from security support.

## Reporting a vulnerability

Use [GitHub private vulnerability reporting](https://github.com/MatthiasPeltzer/mp-core/security/advisories/new).
Do not post the report in a public issue or pull request.

Include the extension, TYPO3, and PHP versions, the affected site set or
component, any permissions required to trigger the issue, steps to reproduce it
in a test installation, and the expected and observed behavior. Describe the
security impact and remove credentials and personal data from any examples.

## Scope

This policy covers the TYPO3 site package, including its site sets, content
elements and templates, form integrations, and bundled frontend assets. Report
defects in TYPO3 core or other dependencies to their maintainers. If MP Core's
integration causes or exposes the issue, report it here.

## Coordinated disclosure

Keep the details private while the maintainers investigate and coordinate
disclosure with you.
