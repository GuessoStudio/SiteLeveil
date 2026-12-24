/** Trois situations à ne jamais confondre avec un zéro. */
export default function States({ low, lowText, since }: { low: string; lowText: string; since: string }) {
  return <dl className="analytics-states">
    <div><dt>Non mesuré</dt><dd>La mesure n’existait pas : avant {since}. Ce n’est pas une absence de trafic.</dd></div>
    <div><dt>{low}</dt><dd>{lowText}</dd></div>
    <div data-partial><dt>Partiel</dt><dd>Période coupée par le début de la mesure ou par les dates choisies. À ne pas comparer.</dd></div>
  </dl>
}
