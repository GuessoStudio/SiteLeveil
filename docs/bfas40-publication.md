# BFAS-40 · Configuration et conditions de publication

La V1 reste la configuration standard. La bascule vers la V2 nécessite une autorisation explicite ainsi que la confirmation des droits de la traduction française.

## Configuration au moment du build

| Usage | `VITE_BIG_FIVE_VERSION` | `VITE_BFAS40_LOCAL_PREVIEW` | Questionnaire et indexation |
| --- | --- | --- | --- |
| Standard actuel | absente | absente | V1, indexable |
| Recette V1 locale | absente | `true` | V1, `noindex` sur le test |
| Recette V2 locale | `bfas40` | `true` | V2, `noindex` sur le test |
| Configuration V2 pour une publication future | `bfas40` | absente | V2, indexable |

Le deuxième réglage active les garde-fous de recette indépendamment de la version. Le serveur `vite preview` ajoute alors aussi un en-tête `X-Robots-Tag` à tout le site. En recette, servir le build sur l’interface de bouclage avec un navigateur vierge. Un éventuel hébergement pour un audit à distance requiert un contrôle d’accès côté serveur et une origine distincte. La directive `noindex` agit sur l’indexation.

## Données et scripts

- Le questionnaire et la carte PNG sont calculés dans le navigateur. Les réponses intermédiaires sont enregistrées sous la clé `leveil-bigfive:bfas40:v2` de `localStorage`. Elles sont lisibles par les scripts exécutés sur la même origine et restent disponibles entre sessions, sans expiration automatique.
- La commande d’effacement vise cette seule clé. Elle est disponible à l’introduction ou en y revenant depuis une saisie. À la restitution, l’application supprime le brouillon final si sa valeur correspond toujours à celle de la tentative terminée. Cette vérification protège un brouillon plus récent ouvert dans un autre onglet. Si le navigateur empêche la suppression, la page conserve les résultats en mémoire et invite à effacer les données du site. La clé V1 `bigfive-progress` et les autres données du site restent indépendantes.
- La carte se crée en mémoire avec une URL d’objet révoquée à la fermeture ou au changement de réglage. Elle s’ouvre sans résultats personnels. Le partage du test transmet uniquement le lien public et un texte générique au presse-papiers ou à la feuille de partage du système. La transmission du fichier PNG dépend d’un partage demandé par la personne vers l’application qu’elle sélectionne. Un fichier téléchargé subsiste hors du stockage du site.
- Les options de l’adaptateur statistique V2 restent internes au code. Aucun mode de build ne l’active. L’intégration d’un destinataire, d’un consentement et d’une liste de paramètres validée ferait l’objet d’une décision distincte. Les réponses et les scores sont exclus de ce canal.
- Le tag Google historique est absent de **toutes** les pages du build V2 et des builds de recette. Un script distant chargé dans un autre document de la même origine disposerait des mêmes droits sur le brouillon. Le tag et les intégrations existantes restent en place dans le build standard V1. La V2 ne contient aucun formulaire d’envoi à Brevo. Les formulaires Brevo et Formspree du reste du site sont des parcours distincts déclenchés par soumission.
- Avant une bascule sur l’origine du site actuel, contrôler aussi le HTML réellement servi, les injections d’hébergement, le service worker, les anciens caches et les onglets V1 encore ouverts. Un script V1 déjà chargé peut accéder au stockage partagé de son origine. Les essais sur un profil vierge vérifient le nouveau build. Ils ne lèvent pas ce risque de cohabitation.

## Attribution scientifique

- DeYoung, C. G., Quilty, L. C. et Peterson, J. B. (2007). *Between Facets and Domains: 10 Aspects of the Big Five*. Journal of Personality and Social Psychology, 93(5), 880–896. [DOI](https://doi.org/10.1037/0022-3514.93.5.880)
- Gallagher, C. M., Stevenor, B. A., Samo, A. et McAbee, S. T. (2023). *A Short Measure of the Big Five Aspects: Development and Validation of the BFAS-40*. Journal of Personality Assessment, 105(6), 719–732. [DOI](https://doi.org/10.1080/00223891.2022.2153690)
- Haehner, P., Krämer, M. D., Bleidorn, W. et Hopwood, C. J. (2025). *Validating the Big Five Aspect Scales (BFAS) and the Short Form (BFAS-40) in German, French, and Italian*. Personality Science, 6. La traduction française est attribuée à DeYoung et ses collègues par les auteurs. L’annexe documente les formulations, la sélection des items et leur polarité. [Article et annexe](https://doi.org/10.1177/27000710251391609) · [Dossier OSF cité par l’article](https://osf.io/8sv9k/)

L’Éveil signe l’interface, la visualisation et les interprétations éditoriales. Avant publication, consigner par écrit les droits applicables à la reproduction des 40 formulations françaises dans cet usage et valider la mention d’attribution exigée. Le régime de publication de l’article et la mention de licence propre à la traduction allemande ne suffisent pas à établir les droits d’usage des formulations françaises.
