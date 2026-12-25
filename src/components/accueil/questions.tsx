import type { ReactNode } from 'react'

export interface Question {
  univers: 1 | 2 | 3 | 4
  categorie: string
  question: string
  /** Ce que montre la recherche. */
  montre: string
  /** Ce qui demande de la prudence. */
  prudence: string
  sources: { texte: string; doi?: string }[]
  article: { slug: string; lien: string }
  figure: ReactNode
  legende: string
  /** Démonstration de la tâche d'Asch : réponse gardée dans la page, jamais envoyée. */
  essai?: boolean
}

// pathLength="1" : le trait se dessine quand la question s'affiche (accueil.css).
const trait = { pathLength: 1 }

/**
 * « La science en question » : chaque réponse résume un article déjà révisé.
 * Si l'article change, relire aussi le résumé.
 */
export const questions: Question[] = [
  {
    univers: 3,
    categorie: 'Relations humaines',
    question: 'Un groupe peut-il vous faire nier ce que vous voyez ?',
    // 36,8 % porte sur les seuls essais où le groupe donnait une réponse fausse
    // (Franzen et Mader 2023, revue de littérature), pas sur toutes les réponses.
    montre:
      "Solomon Asch demandait parfois au groupe de donner exprès la même réponse fausse. Sur ces essais, 36,8 % des réponses des 123 participants suivaient l'erreur. Environ trois sur quatre ont cédé au moins une fois.",
    prudence:
      "Près de deux réponses sur trois restaient donc justes, et un participant sur quatre n'a jamais cédé. Dans 44 reproductions fidèles, l'effet est plus faible : 25 % d'erreurs en moyenne.",
    sources: [
      { texte: 'Asch, Scientific American, 1955.', doi: '10.1038/scientificamerican1155-31' },
      { texte: 'Franzen et Mader, PLOS ONE, 2023.', doi: '10.1371/journal.pone.0294325' },
    ],
    article: { slug: 'influence-sociale-conformisme', lien: "Lire l'article sur le conformisme" },
    figure: (
      <svg viewBox="0 0 360 240" role="img" aria-label="Une ligne modèle, puis trois lignes A, B et C de longueurs différentes">
        <path d="M60 40V190" {...trait} strokeWidth="6" />
        <path d="M125 20V215" stroke="#7a5c2c" strokeWidth="1.5" />
        <path d="M185 84V190M255 40V190M325 14V190" {...trait} strokeWidth="6" />
        <text x="60" y="222">Modèle</text><text x="185" y="222">A</text><text x="255" y="222">B</text><text x="325" y="222">C</text>
      </svg>
    ),
    legende: "La tâche d'Asch, redessinée. Quelle ligne a la même longueur que le modèle ?",
    essai: true,
  },
  {
    univers: 1,
    categorie: 'Neurosciences',
    question: 'Le rejet fait-il mal comme une blessure ?',
    montre:
      'Pendant trois semaines, des volontaires ont pris du paracétamol ou un placebo. Les premiers se sont sentis de moins en moins blessés dans leurs relations.',
    prudence:
      "L'idée d'une zone cérébrale commune aux deux douleurs est contestée : 53 études réunies (1 817 participants) ne la confirment pas.",
    sources: [
      { texte: 'DeWall, Psychological Science, 2010.', doi: '10.1177/0956797610374741' },
      { texte: 'Mwilambwe-Tshilobo et Spreng, NeuroImage, 2020.', doi: '10.1016/j.neuroimage.2020.117666' },
    ],
    article: { slug: 'surmonter-rejet-social', lien: "Lire l'article sur le rejet social" },
    figure: (
      <svg viewBox="0 0 360 240" aria-hidden="true">
        <circle cx="70" cy="80" r="26" {...trait} /><circle cx="215" cy="80" r="26" {...trait} />
        <path d="M98 62Q142 22 187 62M187 98Q142 138 98 98" {...trait} />
        <circle cx="142" cy="42" r="8" fill="#e0b05a" />
        <circle cx="300" cy="190" r="26" strokeDasharray="5 8" stroke="#a58148" />
      </svg>
    ),
    legende: 'Cyberball : un jeu de balle virtuel où les autres joueurs cessent de vous envoyer la balle.',
  },
  {
    univers: 1,
    categorie: 'Neurosciences',
    question: 'Le cerveau a-t-il un « centre des émotions » ?',
    montre: "L'amygdale, l'hippocampe et d'autres structures profondes participent aux émotions, à la mémoire et à la motivation.",
    prudence:
      "Aucune n'est à elle seule un centre des émotions. Les neurosciences actuelles y voient plusieurs réseaux, reliés au reste du cerveau.",
    sources: [{ texte: 'Lindquist, Behavioral and Brain Sciences, 2012.', doi: '10.1017/S0140525X11000446' }],
    article: { slug: 'systeme-limbique-cerveau-emotionnel', lien: "Lire l'article sur le système limbique" },
    figure: (
      <svg viewBox="0 0 360 240" role="img" aria-label="Quatre structures reliées entre elles : cortex cingulaire, hypothalamus, amygdale, hippocampe">
        <path d="M180 52 78 122M180 52 282 122M78 122 180 188M282 122 180 188M180 52V188M78 122H282" {...trait} strokeWidth="1.8" />
        <path d="M180 52 98 34M180 52 262 34M78 122 14 104M78 122 34 74M282 122 346 104M282 122 326 74M180 188 100 206M180 188 260 206" stroke="#80612f" strokeWidth="1.5" strokeDasharray="4 6" />
        <g fill="#0d0500"><circle cx="180" cy="52" r="11" /><circle cx="78" cy="122" r="11" /><circle cx="282" cy="122" r="11" /><circle cx="180" cy="188" r="11" /></g>
        <text x="180" y="30">Cortex cingulaire</text><text x="50" y="153">Amygdale</text><text x="312" y="153">Hippocampe</text><text x="180" y="219">Hypothalamus</text>
      </svg>
    ),
    legende: "Des structures en réseau, plutôt qu'un centre. Schéma de principe, sans échelle anatomique.",
  },
  {
    univers: 2,
    categorie: 'Psychologie',
    question: 'Pourquoi justifions-nous nos contradictions ?',
    montre: 'Selon Leon Festinger, une contradiction entre nos idées et nos actes crée un inconfort, qui nous pousse à retrouver une cohérence.',
    prudence: "L'idée reste utile, mais certaines expériences qui l'ont rendue célèbre sont aujourd'hui contestées.",
    sources: [
      { texte: 'Festinger, A Theory of Cognitive Dissonance, 1957.' },
      { texte: 'Vaidis, Advances in Methods and Practices in Psychological Science, 2024.', doi: '10.1177/25152459231213375' },
    ],
    article: { slug: 'dissonance-cognitive-definition-exemples', lien: "Lire l'article sur la dissonance cognitive" },
    figure: (
      <svg viewBox="0 0 360 240" role="img" aria-label="Deux lignes partent ensemble puis s'écartent : ce que je pense, ce que je fais">
        <path d="M20 120H120C190 120 200 48 330 48" {...trait} /><path d="M20 126H120C190 126 200 196 330 196" {...trait} />
        <path d="M285 66V178" strokeDasharray="4 8" stroke="#a58148" /><circle cx="285" cy="122" r="9" fill="#e0b05a" />
        <text x="285" y="32">Ce que je pense</text><text x="285" y="224">Ce que je fais</text><text x="222" y="127">Inconfort</text>
      </svg>
    ),
    legende: "« Je suis écologiste » et « je prends l'avion » : l'écart se fait sentir.",
  },
  {
    univers: 1,
    categorie: 'Neurosciences',
    question: 'Peut-on augmenter son BDNF ?',
    montre: "L'activité physique est la piste la mieux établie chez l'humain, avec une hausse modérée de cette protéine du cerveau.",
    prudence: 'Oméga-3, pleine conscience, jeûne : les preuves sont plus fragiles ou contradictoires.',
    sources: [{ texte: 'Szuhany, Journal of Psychiatric Research, 2015.', doi: '10.1016/j.jpsychires.2014.10.003' }],
    article: { slug: 'bdnf-augmenter-naturellement-neurosciences', lien: "Lire l'article sur le BDNF" },
    figure: (
      <svg viewBox="0 0 360 240" aria-hidden="true">
        <circle cx="112" cy="118" r="24" {...trait} /><circle cx="112" cy="118" r="7" fill="#e0b05a" />
        <path d="M96 100 62 62M62 62 30 58M62 62 58 26M112 94V48M112 48 92 18M112 48 134 20M92 132 48 158M48 158 16 150M48 158 40 194M108 142 98 190M98 190 72 220M98 190 118 222M136 120C190 128 214 104 262 114M262 114 304 78M262 114 312 118M262 114 300 156" {...trait} />
        <g fill="#0d0500"><circle cx="311" cy="72" r="8" /><circle cx="321" cy="119" r="8" /><circle cx="307" cy="162" r="8" /></g>
      </svg>
    ),
    legende: 'Le BDNF aide les neurones à survivre et à renforcer leurs connexions. Neurone schématique.',
  },
]
