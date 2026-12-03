/** Comando per riaprire le scelte sui cookie (data-legal-action="reopen"); il banner gestisce il clic. */
import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface CookiePreferencesLinkProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
}

export function CookiePreferencesLink({ children = 'Preferenze cookie', type = 'button', ...rest }: CookiePreferencesLinkProps) {
  return (
    <button type={type} data-legal-action="reopen" {...rest}>
      {children}
    </button>
  );
}
