import type { ReactNode } from 'react';
import { CompanyInfo, CookiePreferencesLink, SitoanormaConsent } from '@sitoanorma/next';
import '@sitoanorma/embed/css';

export const metadata = { title: 'Esempio' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="it">
      <head>
        <SitoanormaConsent
          consentMode
          config={{
            policyVersion: '2026-12-01',
            cookiePolicyUrl: '/cookie-policy',
            services: [{ id: 'google-analytics', name: 'Google Analytics 4', category: 'analytics', provider: 'Google Ireland Ltd' }],
          }}
        />
      </head>
      <body>
        {children}
        <footer>
          <CompanyInfo name="Esempio" legalForm="S.r.l." vat="01234567890" pec="esempio@pec.it" as="address" />
          <CookiePreferencesLink />
        </footer>
      </body>
    </html>
  );
}
