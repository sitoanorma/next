<p align="center">
  <a href="https://sitoanorma.it/?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=next">
    <img src="https://raw.githubusercontent.com/sitoanorma/next/main/.github/logo.svg" alt="SitoANorma" width="72" height="72">
  </a>
</p>

<h1 align="center">@sitoanorma/next</h1>

<p align="center">
  The free cookie banner by <a href="https://sitoanorma.it/?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=next"><strong>SitoANorma</strong></a> for the Next.js App Router.<br>
  Inline config and Consent Mode, third-party scripts held until consent, <code>useConsent</code> hook.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@sitoanorma/next"><img src="https://img.shields.io/npm/v/@sitoanorma/next?color=1a56db" alt="npm"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-PolyForm_Shield-1a56db" alt="PolyForm Shield 1.0.0 license"></a>
</p>

- `<SitoanormaConsent/>` in the root layout: banner configuration and **Google Consent Mode v2** default inline, the
  [`@sitoanorma/cookie-banner`](https://www.npmjs.com/package/@sitoanorma/cookie-banner) banner from the site bundle,
  CSP nonce.
- `<ConsentScript/>` instead of `next/script` for third-party tags: no script in the page until the category is granted.
- `useConsent()` to read and change the choice in client components.
- `<CookiePreferencesLink/>`, `<CompanyInfo/>`, `<Embed/>`.

Italiano: [README.md](README.md)

## Installation

```sh
npm i @sitoanorma/next @sitoanorma/cookie-banner
# only for <Embed/>:
npm i @sitoanorma/embed
```

Requires Next.js 15 or 16 with the App Router, React 19 and Node 22.18 or later.

## Usage

```tsx
// app/layout.tsx
import type { ReactNode } from 'react';
import { SitoanormaConsent, CookiePreferencesLink } from '@sitoanorma/next';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <SitoanormaConsent
          consentMode
          config={{ lang: 'en', policyVersion: '2026-12-01', cookiePolicyUrl: '/cookie-policy', theme: 'class' }}
        />
      </head>
      <body>
        {children}
        <footer>
          <CookiePreferencesLink>Cookie settings</CookiePreferencesLink>
        </footer>
      </body>
    </html>
  );
}
```

### How the banner is loaded

`<SitoanormaConsent/>` is a server component and outputs two things:

1. an inline `<script>` in the `<head>` with `window.legalConsentConfig` and, with `consentMode`, the Consent Mode
   default (all denied). It is part of the HTML, so it runs during parsing, before any Google tag starts;
2. a small client component that imports the banner's ESM build and calls `init()` after hydration. The banner ends up
   in the site bundle: no CDN, no file to copy into `public/`.

It does not use `next/script` with `beforeInteractive`: the Consent Mode default has to be in the initial HTML, and an
inline script written by the server component guarantees that, nonce included. The banner appears after hydration;
until then marked scripts stay inert and Consent Mode stays denied.

The config ends up in the HTML as JSON: options that are functions (`onConsent`, `reopenHidden`, `record` as a function)
are removed. Use `useConsent()`, the `legal:ready` and `legal:consent` events, or `record` with an endpoint URL instead.

### CSP with nonce

If the site sets a Content Security Policy with a nonce (for example in the proxy or middleware), pass the same nonce:
it goes on the inline script and on the `<style>` the banner adds.

```tsx
// app/layout.tsx
import { headers } from 'next/headers';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  return (
    <html lang="en">
      <head>
        <SitoanormaConsent nonce={nonce} consentMode config={{ lang: 'en', policyVersion: '2026-12-01' }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

Reading headers makes the page dynamic: that is Next's normal behaviour with nonces. Pass the nonce to
`<ConsentScript nonce={nonce}/>` as well.

## `<SitoanormaConsent/>`

| Prop | Type | Effect |
| --- | --- | --- |
| `config` | `Config` | Banner configuration, the same as `init()` ([options](https://github.com/sitoanorma/cookie-banner/blob/main/README.en.md#options)). |
| `consentMode` | `boolean \| { waitForUpdate, adsDataRedaction, urlPassthrough }` | Inline Consent Mode v2 default; also enables `googleConsentMode` in the banner. |
| `nonce` | `string` | CSP nonce for the inline script and the banner style. |

## `<ConsentScript/>`

Client component. Until the category is granted it writes nothing; after consent it adds the script once (also across
navigations). If the visitor withdraws consent, the banner reloads the page.

```tsx
<ConsentScript category="analytics" service="plausible" src="https://plausible.io/js/script.js"
               attributes={{ 'data-domain': 'example.com' }} />
```

| Prop | Effect |
| --- | --- |
| `category` | `preferences`, `analytics` or `marketing`. |
| `service` | Service id (`data-legal-service`), for example `google-analytics`. |
| `src` / `children` | External script, or inline code as a string. |
| `id` | Key against duplicates; defaults to `src`, then `service`, then the code. |
| `type`, `async`, `defer`, `nonce`, `crossOrigin`, `attributes` | Attributes of the added `<script>` (`async` is the default for external scripts). |
| `onLoad`, `onError` | Callbacks of the external script. |

The added script carries `data-legal-category` and `data-legal-service`. The component does not appear in the server
HTML: list the services in `config.services` so the banner's declaration and preferences show them.

### GA4 with Consent Mode v2

```tsx
// app/analytics.tsx
import { ConsentScript } from '@sitoanorma/next';

export function Analytics({ id, nonce }: { id: string; nonce?: string }) {
  return (
    <>
      <ConsentScript category="analytics" service="google-analytics" nonce={nonce}
                     src={`https://www.googletagmanager.com/gtag/js?id=${id}`} />
      <ConsentScript category="analytics" service="google-analytics" id="ga4-config" nonce={nonce}>
        {`gtag('js', new Date()); gtag('config', '${id}');`}
      </ConsentScript>
    </>
  );
}
```

```tsx
// app/layout.tsx
import { SitoanormaConsent } from '@sitoanorma/next';
import { Analytics } from './analytics';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <SitoanormaConsent
          consentMode
          config={{
            lang: 'en',
            policyVersion: '2026-12-01',
            cookiePolicyUrl: '/cookie-policy',
            services: [{
              id: 'google-analytics', name: 'Google Analytics 4', category: 'analytics', provider: 'Google Ireland Ltd',
              cookies: [{ name: '_ga', duration: '2 years' }, { name: '_ga_*', duration: '2 years' }],
            }],
          }}
        />
      </head>
      <body>
        {children}
        <Analytics id="G-XXXX" />
      </body>
    </html>
  );
}
```

The order is the one Google requires: the denied default comes with the HTML (the snippet also defines `gtag`), the
banner sends `consent update` on every choice, gtag.js is loaded only after consent to `analytics`.

## `useConsent()`

Client hook based on the `legal:ready` and `legal:consent` events.

```tsx
'use client';
import { useConsent } from '@sitoanorma/next';

export function MapOrLink() {
  const { ready, has, open, set } = useConsent();
  if (!ready) return null;
  if (has('preferences')) return <Map />;
  return (
    <p>
      The map uses Google Maps. <button onClick={() => set({ preferences: true })}>Show the map</button>{' '}
      <button onClick={open}>Preferences</button>
    </p>
  );
}
```

| Value | Meaning |
| --- | --- |
| `ready` | `true` after `legal:ready`; always `false` on the server and on the first render. |
| `state` | The valid choice (`ConsentState`) or `null`. |
| `categories` | Granted categories; all `false` except `necessary` before the choice. |
| `has(cat)` | `true` only if there is a valid choice and the category is granted. |
| `open()` | Opens the preferences. |
| `set(categories)` | Saves a choice; categories not given stay as they are. |

The logic lives in `createConsentStore(target, getApi)` and `consentValue(snapshot, getApi)`, exported and usable
without React.

## Other components

```tsx
import { CompanyInfo, CookiePreferencesLink, Embed } from '@sitoanorma/next';
import '@sitoanorma/embed/css'; // once, in the layout

<CookiePreferencesLink className="footer-link">Cookie settings</CookiePreferencesLink>

<CompanyInfo name="Rossi" legalForm="S.r.l." vat="01234567890" address="Via Roma 1, 20100 Milano (MI)"
             rea="MI-1234567" capital="€10,000 fully paid" pec="rossi@pec.it" lang="en" as="address" />

<Embed provider="youtube" videoId="dQw4w9WgXcQ" title="Introduction" lang="en" />
```

- `<CookiePreferencesLink/>`: `<button data-legal-action="reopen">`, default text «Preferenze cookie». Server
  component: the banner handles the click.
- `<CompanyInfo/>`: `data-legal="company-info"` with one `data-legal-field` per field. Props `name`, `legalForm`, `vat`,
  `taxCode`, `address`, `rea`, `capital`, `pec`, `email`, `phone`, `lang` (`'it'`/`'en'`), `labels`, `as`, `separator`,
  `className`.
- `<Embed/>`: client component, wrapper for `<sa-embed>` from [`@sitoanorma/embed`](https://www.npmjs.com/package/@sitoanorma/embed)
  (imported only in the browser). Props `provider`, `videoId`, `src`, `q`, `title`, `category`, `service`, `poster`, `aspect`,
  `start`, `lang`, `className`. The element sits inside a `display: contents` wrapper.

## Build

The package is ESM, compiled file by file with `tsc`: `'use client'` stays at the top of `use-consent.js`,
`consent-script.js`, `embed.js` and the banner loader; server components do not have it.

## Legal note

This package is a tool, not legal advice: the cookie policy, the list of services and the categories remain the
responsibility of the site owner.

## License

[PolyForm Shield 1.0.0](LICENSE) © [Magazzini UFO](https://magazziniufo.it): source available, free to use on your own sites and on your clients' sites, including
paid work. You may not use it to build a competing product, not even a free one.
