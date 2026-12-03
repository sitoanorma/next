import { ConsentScript } from '@sitoanorma/next';

export function Analytics({ id }: { id: string }) {
  return (
    <>
      <ConsentScript category="analytics" service="google-analytics" src={`https://www.googletagmanager.com/gtag/js?id=${id}`} />
      <ConsentScript category="analytics" service="google-analytics" id="ga4-config">
        {`gtag('js', new Date()); gtag('config', '${id}');`}
      </ConsentScript>
    </>
  );
}
