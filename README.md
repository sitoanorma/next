<p align="center">
  <a href="https://sitoanorma.it/?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=next">
    <img src="https://raw.githubusercontent.com/sitoanorma/next/main/.github/logo.svg" alt="SitoANorma" width="72" height="72">
  </a>
</p>

<h1 align="center">@sitoanorma/next</h1>

<p align="center">
  Il banner dei cookie gratuito di <a href="https://sitoanorma.it/?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=next"><strong>SitoANorma</strong></a> per Next.js App Router.<br>
  Config e Consent Mode inline, script di terze parti fermi fino al consenso, hook <code>useConsent</code>.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@sitoanorma/next"><img src="https://img.shields.io/npm/v/@sitoanorma/next?color=1a56db" alt="npm"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licenza-PolyForm_Shield-1a56db" alt="Licenza PolyForm Shield 1.0.0"></a>
</p>

- `<SitoanormaConsent/>` nel layout radice: configurazione del banner e default di **Google Consent Mode v2** inline,
  banner [`@sitoanorma/cookie-banner`](https://www.npmjs.com/package/@sitoanorma/cookie-banner) dal bundle del sito,
  nonce CSP.
- `<ConsentScript/>` al posto di `next/script` per i tag di terze parti: nessuno script nella pagina finché la categoria
  non è concessa.
- `useConsent()` per leggere e cambiare la scelta nei componenti client.
- `<CookiePreferencesLink/>`, `<CompanyInfo/>`, `<Embed/>`.

English: [README.en.md](README.en.md)

## Installazione

```sh
npm i @sitoanorma/next @sitoanorma/cookie-banner
# solo per <Embed/>:
npm i @sitoanorma/embed
```

Richiede Next.js 15 o 16 con App Router, React 19 e Node 22.18 o successivo.

## Uso

```tsx
// app/layout.tsx
import type { ReactNode } from 'react';
import { SitoanormaConsent, CookiePreferencesLink } from '@sitoanorma/next';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="it">
      <head>
        <SitoanormaConsent
          consentMode
          config={{ policyVersion: '2026-12-01', cookiePolicyUrl: '/cookie-policy', theme: 'class' }}
        />
      </head>
      <body>
        {children}
        <footer>
          <CookiePreferencesLink />
        </footer>
      </body>
    </html>
  );
}
```

### Come viene caricato il banner

`<SitoanormaConsent/>` è un componente server e produce due cose:

1. uno `<script>` inline nell'`<head>` con `window.legalConsentConfig` e, con `consentMode`, il default di Consent Mode
   (tutto negato). Fa parte dell'HTML, quindi viene eseguito durante il parsing, prima che parta qualsiasi tag Google;
2. un piccolo componente client che importa la build ESM del banner e chiama `init()` dopo l'idratazione. Il banner
   finisce nel bundle del sito: nessun CDN, nessun file da copiare in `public/`.

Non usa `next/script` con `beforeInteractive`: il default di Consent Mode deve essere nell'HTML iniziale, e uno script
inline scritto dal componente server lo garantisce anche con un nonce. Il banner compare dopo l'idratazione; fino a quel
momento gli script marcati restano fermi e Consent Mode resta negato.

La config finisce nell'HTML come JSON: le opzioni che sono funzioni (`onConsent`, `reopenHidden`, `record` come funzione)
vengono tolte. Al loro posto usa `useConsent()`, gli eventi `legal:ready` e `legal:consent` o `record` con l'URL di un
endpoint.

### CSP con nonce

Se il sito imposta una Content Security Policy con nonce (per esempio nel proxy o nel middleware), passa lo stesso nonce:
va sullo script inline e sullo `<style>` che il banner inserisce.

```tsx
// app/layout.tsx
import { headers } from 'next/headers';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  return (
    <html lang="it">
      <head>
        <SitoanormaConsent nonce={nonce} consentMode config={{ policyVersion: '2026-12-01' }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

Leggere gli header rende la pagina dinamica: è il comportamento normale di Next con i nonce. Passa il nonce anche a
`<ConsentScript nonce={nonce}/>`.

## `<SitoanormaConsent/>`

| Proprietà | Tipo | Effetto |
| --- | --- | --- |
| `config` | `Config` | Configurazione del banner, la stessa di `init()` ([opzioni](https://github.com/sitoanorma/cookie-banner#opzioni)). |
| `consentMode` | `boolean \| { waitForUpdate, adsDataRedaction, urlPassthrough }` | Default di Consent Mode v2 inline; attiva anche `googleConsentMode` nel banner. |
| `nonce` | `string` | Nonce CSP per lo script inline e lo stile del banner. |

## `<ConsentScript/>`

Componente client. Finché la categoria non è concessa non scrive nulla; dopo il consenso inserisce lo script una sola
volta (anche tra una navigazione e l'altra). Se il visitatore revoca il consenso, il banner ricarica la pagina.

```tsx
<ConsentScript category="analytics" service="plausible" src="https://plausible.io/js/script.js"
               attributes={{ 'data-domain': 'esempio.it' }} />
```

| Proprietà | Effetto |
| --- | --- |
| `category` | `preferences`, `analytics` o `marketing`. |
| `service` | Id del servizio (`data-legal-service`), per esempio `google-analytics`. |
| `src` / `children` | Script esterno, oppure codice inline come stringa. |
| `id` | Chiave contro i doppioni; predefinita `src`, poi `service`, poi il codice. |
| `type`, `async`, `defer`, `nonce`, `crossOrigin`, `attributes` | Attributi dello `<script>` inserito (`async` è predefinito per gli script esterni). |
| `onLoad`, `onError` | Callback dello script esterno. |

Lo script inserito porta `data-legal-category` e `data-legal-service`. Il componente non compare nell'HTML del server:
i servizi vanno elencati in `config.services`, così la dichiarazione e le preferenze del banner li mostrano.

### GA4 con Consent Mode v2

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
    <html lang="it">
      <head>
        <SitoanormaConsent
          consentMode
          config={{
            policyVersion: '2026-12-01',
            cookiePolicyUrl: '/cookie-policy',
            services: [{
              id: 'google-analytics', name: 'Google Analytics 4', category: 'analytics', provider: 'Google Ireland Ltd',
              cookies: [{ name: '_ga', duration: '2 anni' }, { name: '_ga_*', duration: '2 anni' }],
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

L'ordine è quello richiesto da Google: il default negato arriva con l'HTML (lo snippet definisce anche `gtag`), il banner
invia `consent update` a ogni scelta, gtag.js viene caricato solo dopo il consenso a `analytics`.

## `useConsent()`

Hook client basato sugli eventi `legal:ready` e `legal:consent`.

```tsx
'use client';
import { useConsent } from '@sitoanorma/next';

export function MappaOLink() {
  const { ready, has, open, set } = useConsent();
  if (!ready) return null;
  if (has('preferences')) return <Mappa />;
  return (
    <p>
      La mappa usa Google Maps. <button onClick={() => set({ preferences: true })}>Mostra la mappa</button>{' '}
      <button onClick={open}>Preferenze</button>
    </p>
  );
}
```

| Valore | Significato |
| --- | --- |
| `ready` | `true` dopo `legal:ready`; sempre `false` sul server e al primo render. |
| `state` | La scelta valida (`ConsentState`) o `null`. |
| `categories` | Categorie concesse; tutte `false` tranne `necessary` prima della scelta. |
| `has(cat)` | `true` solo se c'è una scelta valida e la categoria è concessa. |
| `open()` | Apre le preferenze. |
| `set(categories)` | Salva una scelta; le categorie non indicate restano come sono. |

La logica è in `createConsentStore(target, getApi)` e `consentValue(snapshot, getApi)`, esportate e utilizzabili senza
React.

## Altri componenti

```tsx
import { CompanyInfo, CookiePreferencesLink, Embed } from '@sitoanorma/next';
import '@sitoanorma/embed/css'; // una volta, nel layout

<CookiePreferencesLink className="footer-link">Gestisci i cookie</CookiePreferencesLink>

<CompanyInfo name="Rossi" legalForm="S.r.l." vat="01234567890" address="Via Roma 1, 20100 Milano (MI)"
             rea="MI-1234567" capital="10.000 € i.v." pec="rossi@pec.it" as="address" />

<Embed provider="youtube" videoId="dQw4w9WgXcQ" title="Presentazione" />
```

- `<CookiePreferencesLink/>`: `<button data-legal-action="reopen">`, testo predefinito «Preferenze cookie». Componente
  server: il clic lo gestisce il banner.
- `<CompanyInfo/>`: `data-legal="company-info"` con un `data-legal-field` per campo. Proprietà `name`, `legalForm`,
  `vat`, `taxCode`, `address`, `rea`, `capital`, `pec`, `email`, `phone`, `lang` (`'it'`/`'en'`), `labels`, `as`,
  `separator`, `className`.
- `<Embed/>`: componente client, wrapper di `<sa-embed>` di [`@sitoanorma/embed`](https://www.npmjs.com/package/@sitoanorma/embed)
  (importato solo nel browser). Proprietà `provider`, `videoId`, `src`, `q`, `title`, `category`, `service`, `poster`, `aspect`,
  `start`, `lang`, `className`. L'elemento è dentro un contenitore con `display: contents`.

## Compilazione

Il pacchetto è ESM, compilato con `tsc` file per file: `'use client'` resta in testa a `use-consent.js`,
`consent-script.js`, `embed.js` e al caricatore del banner; i componenti server non lo hanno.

## Nota legale

Il pacchetto è uno strumento, non una consulenza legale: cookie policy, elenco dei servizi e categorie restano
responsabilità del titolare del sito.

## Licenza

[PolyForm Shield 1.0.0](LICENSE) © [Magazzini UFO](https://magazziniufo.it): codice visibile, uso libero nei propri siti e in quelli dei clienti, anche per
lavoro. Non si può usare per realizzare un prodotto concorrente, nemmeno gratuito.
