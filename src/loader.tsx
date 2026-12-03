'use client';
/** Avvia il banner (build ESM, nel bundle del sito) con la config scritta inline da <SitoanormaConsent>. */
import { useEffect } from 'react';
import { init } from '@sitoanorma/cookie-banner';
import './use-consent.ts';

export function BannerLoader({ nonce }: { nonce?: string }): null {
  useEffect(() => {
    const c = window.legalConsentConfig;
    if (c === false) return;
    init({ ...(c || {}), nonce: c?.nonce ?? nonce }, nonce);
  }, [nonce]);
  return null;
}
