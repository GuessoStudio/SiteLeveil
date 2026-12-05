// Forme courte française administrée, Haehner et al., annexe Table 10.
// Identifiants L’Éveil et ordre du tableau filtré sur Short = 1.
export const DOMAINS = ['O', 'C', 'E', 'A', 'N'] as const
export type Domain = typeof DOMAINS[number]
export const ASPECTS_BY_DOMAIN = {
  O: ['O.open', 'O.intellect'],
  C: ['C.industriousness', 'C.orderliness'],
  E: ['E.assertiveness', 'E.enthusiasm'],
  A: ['A.compassion', 'A.politeness'],
  N: ['N.volatility', 'N.withdrawal'],
} as const
export type Aspect = typeof ASPECTS_BY_DOMAIN[Domain][number]
export type Scale = Domain | Aspect
export const ASPECTS = DOMAINS.flatMap(domain => [...ASPECTS_BY_DOMAIN[domain]])
export const ITEMS = [
  { id: 'BF01', aspect: 'A.compassion', text: "Je suis sensible aux émotions des autres.", reversed: false },
  { id: 'BF02', aspect: 'A.compassion', text: "Je m’inquiète du bien-être des autres.", reversed: false },
  { id: 'BF03', aspect: 'A.compassion', text: "Je ne m’occupe pas des besoins des autres.", reversed: true },
  { id: 'BF04', aspect: 'A.compassion', text: "Je m’intéresse à la vie des autres.", reversed: false },
  { id: 'BF05', aspect: 'A.politeness', text: "Je me crois meilleur(e) que les autres.", reversed: true },
  { id: 'BF06', aspect: 'A.politeness', text: "Je mets rarement la pression aux autres.", reversed: false },
  { id: 'BF07', aspect: 'A.politeness', text: "J’insulte les autres.", reversed: true },
  { id: 'BF08', aspect: 'A.politeness', text: "Je recherche le conflit.", reversed: true },
  { id: 'BF09', aspect: 'C.industriousness', text: "Je perds mon temps.", reversed: true },
  { id: 'BF10', aspect: 'C.industriousness', text: "J’ai des difficultés à me mettre au travail.", reversed: true },
  { id: 'BF11', aspect: 'C.industriousness', text: "Je mets toujours la pagaille.", reversed: true },
  { id: 'BF12', aspect: 'C.industriousness', text: "Je suis facilement distrait(e).", reversed: true },
  { id: 'BF13', aspect: 'C.orderliness', text: "J’aime l’ordre.", reversed: false },
  { id: 'BF14', aspect: 'C.orderliness', text: "J’aime que les choses soient bien rangées.", reversed: false },
  { id: 'BF15', aspect: 'C.orderliness', text: "Le désordre ne me dérange pas.", reversed: true },
  { id: 'BF16', aspect: 'C.orderliness', text: "Je m’assure que les règles sont respectées.", reversed: false },
  { id: 'BF17', aspect: 'E.assertiveness', text: "Je suis responsable.", reversed: false },
  { id: 'BF18', aspect: 'E.assertiveness', text: "Je ne parviens pas à influencer les autres.", reversed: true },
  { id: 'BF19', aspect: 'E.assertiveness', text: "J’attends que l’on me montre le chemin.", reversed: true },
  { id: 'BF20', aspect: 'E.assertiveness', text: "Je me considère comme un(e) bon(ne) meneur/meneuse.", reversed: false },
  { id: 'BF21', aspect: 'E.enthusiasm', text: "Je garde les autres à distance.", reversed: true },
  { id: 'BF22', aspect: 'E.enthusiasm', text: "Je révèle peu de choses sur moi.", reversed: true },
  { id: 'BF23', aspect: 'E.enthusiasm', text: "Je suis très vite chaleureux(se) avec les autres.", reversed: false },
  { id: 'BF24', aspect: 'E.enthusiasm', text: "Je ne suis pas une personne très enthousiaste.", reversed: true },
  { id: 'BF25', aspect: 'N.volatility', text: "Je me mets facilement en colère.", reversed: false },
  { id: 'BF26', aspect: 'N.volatility', text: "On ne m’agace pas facilement.", reversed: true },
  { id: 'BF27', aspect: 'N.volatility', text: "Je m’agite facilement.", reversed: false },
  { id: 'BF28', aspect: 'N.volatility', text: "On peut me provoquer facilement.", reversed: false },
  { id: 'BF29', aspect: 'N.withdrawal', text: "Je me sens rarement déprimé(e).", reversed: true },
  { id: 'BF30', aspect: 'N.withdrawal', text: "Je m’inquiète de tout.", reversed: false },
  { id: 'BF31', aspect: 'N.withdrawal', text: "Je ne m’embarrasse pas facilement.", reversed: true },
  { id: 'BF32', aspect: 'N.withdrawal', text: "Je me laisse submerger par les évènements.", reversed: false },
  { id: 'BF33', aspect: 'O.intellect', text: "Je comprends vite.", reversed: false },
  { id: 'BF34', aspect: 'O.intellect', text: "J’ai du mal à comprendre les notions abstraites.", reversed: true },
  { id: 'BF35', aspect: 'O.intellect', text: "J’arrive à gérer de nombreuses informations en même temps.", reversed: false },
  { id: 'BF36', aspect: 'O.intellect', text: "J’évite les lectures compliquées.", reversed: true },
  { id: 'BF37', aspect: 'O.open', text: "J’aime réfléchir avant d’agir", reversed: false },
  { id: 'BF38', aspect: 'O.open', text: "Je me perds rarement dans mes pensées.", reversed: true },
  { id: 'BF39', aspect: 'O.open', text: "Je rêvasse rarement.", reversed: true },
  { id: 'BF40', aspect: 'O.open', text: "Je vois dans les choses une beauté que les autres ne remarquent pas.", reversed: false },
] as const
export type ItemId = typeof ITEMS[number]['id']
export const OPTIONS = [
  { value: 1, label: 'Pas du tout d’accord' },
  { value: 2, label: 'Plutôt pas d’accord' },
  { value: 3, label: 'Ni d’accord ni en désaccord' },
  { value: 4, label: 'Plutôt d’accord' },
  { value: 5, label: 'Tout à fait d’accord' },
] as const
export type Answer = typeof OPTIONS[number]['value']
