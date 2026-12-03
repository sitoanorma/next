import { Embed } from '@sitoanorma/next';
import { Analytics } from './analytics';
import { Status } from './status';

export default function Page() {
  return (
    <main>
      <h1>Pagina di prova</h1>
      <Status />
      <Embed provider="youtube" videoId="dQw4w9WgXcQ" title="Video di prova" />
      <Analytics id="G-TEST123" />
    </main>
  );
}
