/** Dati societari con data-legal="company-info" e data-legal-field (standard data-legal). */
import { Fragment, type ReactNode } from 'react';
import { companyItems, type CompanyInfoData, type CompanyLabels } from './company-data.ts';

export interface CompanyInfoProps extends CompanyInfoData {
  lang?: 'it' | 'en';
  labels?: CompanyLabels;
  /** Elemento contenitore (predefinito 'p'); 'address' è adatto al footer. */
  as?: 'p' | 'div' | 'address' | 'span';
  /** Separatore tra i campi (predefinito ' · '). */
  separator?: ReactNode;
  className?: string;
}

export function CompanyInfo({ lang, labels, as: Tag = 'p', separator = ' · ', className, ...data }: CompanyInfoProps) {
  const groups: ReactNode[][] = [];
  for (const it of companyItems(data, lang, labels)) {
    const value = it.href ? <a href={it.href}>{it.value}</a> : it.value;
    const node = (
      <Fragment key={it.field}>
        {it.label ? `${it.label} ` : null}
        <span data-legal-field={it.field}>{value}</span>
      </Fragment>
    );
    const last = groups[groups.length - 1];
    if (it.field === 'legal-form' && last) last.push(' ', node);
    else groups.push([node]);
  }
  return (
    <Tag data-legal="company-info" className={className}>
      {groups.map((g, i) => (
        <Fragment key={i}>
          {i > 0 ? separator : null}
          {g}
        </Fragment>
      ))}
    </Tag>
  );
}
