# Form email branding

Branded HTML and plain-text mails for **EXT:form** finishers `EmailToReceiver` and `EmailToSender`: site colours, an optional logo, and a legal footer. Each form controls its own sender, recipients, and Reply-To.

**Requirements:** TYPO3 **13.4 or 14.3**, `typo3/cms-form`, Site Set **`mpc/mp-core-form`** (included in `mpc/mp-core`), and a working TYPO3 mail transport.

---

## Overview

| Topic | Behaviour |
|--------|-----------|
| Staff mail | Template **`ContactReceiver`**, layout **`MpcoreFormEmail`** |
| Visitor confirmation | Template **`ContactSender`** (add finisher to contact forms) |
| Finisher order | **`EmailToReceiver` → `EmailToSender` → `Redirect`** (recommended) |
| From address | Finisher options `senderAddress` and `senderName`. Use an address authorized by your mail transport, not the visitor's address. |
| Reply-To (staff mail) | Set `replyToRecipients` to the visitor's submitted email in the form definition. |
| Branding injection | **`BrandedEmailFinisher`** (extends core `EmailFinisher`) merges `variables.emailBrand` before send |
| Logo | Dedicated setting **`form.email.logo`** (`t3://file?uid=…`); **no** fallback to header logos |

Site setting keys and defaults: [Configuration.md](Configuration.md) (section **Form (`mpc/mp-core-form`)**).

---

## Runtime flow

1. Form prototype **`BaseSetup.yaml`** sets `implementationClassName: Mpc\MpCore\Domain\Finishers\BrandedEmailFinisher` on `EmailToReceiver` and `EmailToSender`.
2. **`BrandedEmailFinisher`** resolves the current site from the form request.
3. **`FormEmailBrandingBuilder`** builds the `emailBrand` array (logo URL, homepage, colours, footer HTML/plain).
4. Core **`EmailFinisher`** sends **FluidEmail** using your form’s `templateName` and the bundled layout/templates.

### PHP classes

| Class | Role |
|--------|------|
| `Mpc\MpCore\Domain\Finishers\BrandedEmailFinisher` | Injects `emailBrand` into finisher options |
| `Mpc\MpCore\Service\FormEmailBrandingBuilder` | Builds branding from site settings |
| `Mpc\MpCore\Service\SiteLogoResolver` | Resolves `t3://file?uid=…` to a public URL |

Finisher DI is registered in `Configuration/Services.php` when EXT:form is loaded.

---

## Site settings (`form.email.*`)

Configure branding in the site's **Settings** editor or in `config/sites/<site>/settings.yaml`:

```yaml
form.email.logo: 't3://file?uid=1234'
form.email.logoAlt: 'Company logo'
form.email.headerColor: ''   # empty = site color-primary
form.email.footerColor: ''   # empty = site color-secondary
form.email.footerText: ''    # empty = copyright + Imprint/Privacy from site / mpcConsent.*
```

Use a publicly reachable FAL file for the email logo and reference its UID. The
mail layout keeps the file's intrinsic aspect ratio and scales it into a
220 × 48 px bounding box. Empty **`form.email.logo`** means no logo in the mail
header. Give a meaningful logo a short `form.email.logoAlt` value.

If `form.email.footerText` is empty, the footer uses the translated or site-level `copyrightText` (or the site identifier) and adds legal links if `mpcConsent.imprintPage` / `mpcConsent.privacyPolicyPage` are configured. Custom footer HTML is **sanitized** in the layout; the plain-text version preserves supported links as text.

---

## Form definitions (per form)

Set the mail options in the Form module or the form's YAML definition. MP Core declares `form.email.senderEmail`, `form.email.senderName`, and `form.email.replyToEmail` as site settings, but `BrandedEmailFinisher` does not bind them to the finisher options. Changing those site settings alone does not change an existing form's mail headers.

Example with the staff notification first and the visitor confirmation second:

```yaml
finishers:
  - identifier: EmailToReceiver
    options:
      templateName: ContactReceiver
      subject: 'New contact request'
      senderAddress: noreply@example.com
      senderName: 'Website contact'
      recipients:
        contact@example.com: 'Contact team'
      replyToRecipients:
        '{email-1}': '{name-1}'
      addHtmlPart: true
  - identifier: EmailToSender
    options:
      templateName: ContactSender
      subject: 'We received your message'
      senderAddress: noreply@example.com
      senderName: 'Website contact'
      recipients:
        '{email-1}': '{name-1}'
      addHtmlPart: true
```

Replace the example addresses with your own. Match `email-1` and `name-1` to
the form's element identifiers, and validate the email field before sending.
Localize the subject and optional `title` for each form language. The optional
`message` can contain `{formValues}` to position the value table in the staff
notification. If you add a `Redirect` finisher, put it after the mail finishers.

---

## Extension assets (do not copy to fileadmin)

| Path | Purpose |
|------|---------|
| `Resources/Extensions/form/Yaml/BaseSetup.yaml` | Prototype + `BrandedEmailFinisher` |
| `Resources/Extensions/form/Frontend/Layouts/MpcoreFormEmail.fluid.*` | HTML/plain shell |
| `Resources/Extensions/form/Frontend/Templates/Finishers/Email/ContactReceiver.fluid.*` | Staff body |
| `Resources/Extensions/form/Frontend/Templates/Finishers/Email/ContactSender.fluid.*` | Visitor confirmation |
| `Resources/Extensions/form/Frontend/Partials/Finishers/Email/ContactFormValues.fluid.*` | Value table (skips honeypot/spam noise) |
| `Configuration/Sets/mp-core-form/` | Site set defaults and editor fields |

Custom templates: set `templateName` on the finisher, add Fluid under the prototype `templateRootPaths`, use layout **`MpcoreFormEmail`**.

### `emailBrand` Fluid variables

| Variable | Source |
|----------|--------|
| `emailBrand.logoUrl` | `form.email.logo` |
| `emailBrand.logoAlt` | `form.email.logoAlt` |
| `emailBrand.homeUrl` | Language homepage |
| `emailBrand.headerBackgroundColor` | `form.email.headerColor` or `color-primary` (fallback `#0A406E`) |
| `emailBrand.footerBackgroundColor` | `form.email.footerColor` or `color-secondary` (fallback `#4d4d4d`) |
| `emailBrand.linkColor` | `color-tertiary` (fallback `#1f5aad`) |
| `emailBrand.footerText` | Custom or auto HTML footer |
| `emailBrand.footerTextPlain` | Plain footer for `.fluid.txt` |

---

## Verification

1. Submit the form in a test environment with a mail catcher (DDEV: `ddev mailpit`).
2. Staff mail: branding, value table, **Reply-To** = visitor.
3. Visitor mail: confirmation, **From** = site noreply.
4. Check HTML and plain parts in the mail client.
5. Optional: `composer test:unit` — `FormEmailBrandingBuilderTest`.

---

## Troubleshooting

| Symptom | Likely cause |
|---------|----------------|
| Error on submit | Check the TYPO3 log for the failing finisher, verify the required sender and recipient options, and check the mail transport. Flush TYPO3 caches after changing the form prototype. |
| No logo | Empty or invalid `form.email.logo` |
| Core orange / `Default` template | Wrong `templateName` or stale cache |
| Reply goes to wrong address | Verify the staff finisher's `replyToRecipients` and the referenced email field. |
| HTML or plain part missing | Check `addHtmlPart` and that the custom template has both `.fluid.html` and `.fluid.txt` variants. |

---

## Related (frontend, not mail transport)

The Form editor can give a fieldset an H2–H4 section heading (or keep it
legend-only) and an optional subheader. These settings also affect the summary
and the staff mail. See [Backend](Backend.md) for the form prototype and
[Frontend](Frontend.md#review-site-specific-overrides) for Bootstrap 6 form styles.