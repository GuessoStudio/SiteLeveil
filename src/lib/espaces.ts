/** Espaces insécables avant la ponctuation double, les pourcentages et dans les milliers. */
export const insecables = (texte: string) =>
  texte
    .replace(/ ([?:;»%])/g, '\u00a0$1')
    .replace(/« /g, '«\u00a0')
    .replace(/(\d) (\d{3})/g, '$1\u00a0$2')
