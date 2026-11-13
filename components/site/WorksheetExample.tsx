import {ExamplePreview} from './ExamplePreview'
export function WorksheetExample() {
  return (
    <figure className="example-stage">
      <span className="stage-label">DIREKT AUS UNSEREM GENERATOR</span>
      <ExamplePreview src="/site/mathematik-klasse1-beispiel.png" alt="Originalarbeitsblatt: vier Rechenhäuser und vier Kopfrechenaufgaben zur Zahlzerlegung bis 10, Mathematik Klasse 1."/>
      <figcaption>Originalausgabe des Generators · Mathematik, Klasse 1.<br /><a href="/site/mathematik-klasse1-beispiel.pdf" target="_blank" rel="noopener noreferrer">Beispiel als PDF öffnen ↗</a></figcaption>
    </figure>
  )
}
