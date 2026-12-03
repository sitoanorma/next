/**
 * @sitoanorma/next: banner dei cookie e standard data-legal per Next.js App Router.
 * I componenti client (ConsentScript, Embed, useConsent) portano 'use client' nel proprio file.
 */
export { SitoanormaConsent, type SitoanormaConsentProps } from './consent.tsx';
export { ConsentScript, type ConsentScriptProps } from './consent-script.tsx';
export { useConsent } from './use-consent.ts';
export { CookiePreferencesLink, type CookiePreferencesLinkProps } from './preferences-link.tsx';
export { CompanyInfo, type CompanyInfoProps } from './company.tsx';
export { Embed, type EmbedProps } from './embed.tsx';
export { headScript, safeJson } from './head.ts';
export { createConsentStore, consentValue, type ConsentSnapshot, type ConsentStore, type ConsentValue } from './store.ts';
export { companyItems, type CompanyInfoData, type CompanyField, type CompanyLabels, type CompanyItem } from './company-data.ts';
