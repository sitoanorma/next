/**
 * Da mettere in <head> nel layout radice. Componente server: scrive inline la config del banner e il default di
 * Consent Mode (prima di ogni altro script), poi avvia il banner dal bundle del sito con un componente client.
 */
import type { Config, GoogleConsentModeOptions } from '@sitoanorma/cookie-banner';
import { headScript } from './head.ts';
import { BannerLoader } from './loader.tsx';

export interface SitoanormaConsentProps {
  /** Configurazione del banner (la stessa di init()). Le opzioni che sono funzioni non arrivano nella pagina. */
  config?: Config;
  /** Default di Google Consent Mode v2 inline; attiva anche googleConsentMode nel banner. */
  consentMode?: boolean | GoogleConsentModeOptions;
  /** Nonce CSP: va sullo script inline e sullo <style> inserito dal banner. */
  nonce?: string;
}

export function SitoanormaConsent({ config = {}, consentMode = false, nonce }: SitoanormaConsentProps) {
  return (
    <>
      <script id="sitoanorma-consent" nonce={nonce} dangerouslySetInnerHTML={{ __html: headScript(config, consentMode) }} />
      <BannerLoader nonce={nonce} />
    </>
  );
}
