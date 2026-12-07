# BFAS-40 · Publication, confidentialité et retour arrière

L’autorisation explicite de publication reste nécessaire. Conserver l’URL `https://leveilmental.fr/test-personnalite-big-five/` et les réglages de la V1 standard en attendant la décision.

## Paramètres de build

| Variante | `VITE_BIG_FIVE_VERSION` | `VITE_BFAS40_LOCAL_PREVIEW` | `VITE_LEGACY_GA_DISABLED` |
| --- | --- | --- | --- |
| Standard actuel | absente | absente | absente |
| V1 de transition et de retour arrière | absente | absente | `true` |
| V2 candidate indexable | `bfas40` | absente | `true` |
| Recette V2 privée | `bfas40` | `true` | `true` |

Les paramètres Netlify sont des variables d’environnement de build. L’indexation et la version du questionnaire restent distinctes. Les événements BFAS-40 restent désactivés dans toutes les variantes. Dans les deux artefacts préparés pour la publication, la balise de la coquille du site, le chargeur du calculateur de sommeil et le bloc de la page autonome Stress Zéro sont neutralisés. Les autres intégrations et les clés de stockage du site gardent leur fonctionnement habituel.

## Origine et cycle de vie des données

La V2 conserve les réponses et les scores en mémoire dans le document. L’actualisation, la fermeture ou l’abandon du parcours mettent fin à la tentative. La clé historique `leveil-bigfive:bfas40:v2` est la seule supprimée par la migration. Les nouveaux documents qui exécutent l’entrée React la suppriment au chargement, puis si un autre onglet la réintroduit. Ils ne lisent pas son contenu. La progression V1 `bigfive-progress`, le thème, les cookies et les autres clés restent intactes. Si le navigateur interdit le stockage, la suppression peut être impossible et le parcours V2 reste utilisable. Une suppression locale ne retire pas les copies qu’un ancien document aurait déjà lues.

Le lien partagé est générique. Le PNG est calculé dans la page et masque les scores à l’ouverture. Une exportation avec scores, demandée par la personne, peut être enregistrée ou confiée à l’application sélectionnée dans la feuille de partage. Cette action est distincte des requêtes du questionnaire et des outils statistiques.

## Attribution et limites

- DeYoung, C. G., Quilty, L. C. et Peterson, J. B. (2007). *Between Facets and Domains: 10 Aspects of the Big Five*. Journal of Personality and Social Psychology, 93(5), 880–896. [DOI](https://doi.org/10.1037/0022-3514.93.5.880)
- Gallagher, C. M., Stevenor, B. A., Samo, A. et McAbee, S. T. (2023). *A Short Measure of the Big Five Aspects: Development and Validation of the BFAS-40*. Journal of Personality Assessment, 105(6), 719–732. [DOI](https://doi.org/10.1080/00223891.2022.2153690)
- Haehner, P., Krämer, M. D., Bleidorn, W. et Hopwood, C. J. (2025). *Validating the Big Five Aspect Scales (BFAS) and the Short Form (BFAS-40) in German, French, and Italian*. Personality Science, vol. 6. Première mise en ligne le 25 novembre 2025, version de référence du 13 mars 2026, © Les auteurs 2026. [Article](https://doi.org/10.1177/27000710251391609) · [Annexe](https://journals.sagepub.com/doi/full/10.1177/27000710251391609#:~:text=German%2C%20French%2C%20and%20Italian%20Translation%20of%20the%20BFAS%20and%20the%20BFAS%2D40) · [Matériel OSF cité par l’article](https://osf.io/8sv9k/) · [Licence CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr)

Provenance exacte des 40 formulations. Colonne française de l’annexe, lignes marquées `Short = 1`. La colonne `Reverse` documente les inversions. Les auteurs attribuent cette traduction à DeYoung et ses collègues et remercient Colin DeYoung de l’avoir transmise. L’étude décrit une rétrotraduction indépendante. L’Éveil reprend les énoncés, choisit les libellés de réponse et les noms affichés, et signe l’interface et les interprétations. La note d’annexe signale une autre traduction possible d’un item d’ouverture. Le questionnaire reprend la ligne effectivement administrée et auditée.

SAGE affiche CC BY 4.0 pour l’article qui contient l’annexe. La note de l’annexe identifie séparément une licence pour la traduction allemande. Cela étaye la réutilisation avec attribution des formulations françaises présentes dans l’annexe, sous réserve de la portée des droits détenus par les auteurs sur cette traduction fournie par des tiers. Le dossier ne contient aucune autorisation individuelle obtenue pour L’Éveil. Consigner la décision sur ce point avant publication et conserver les mentions de provenance, de droits et d’adaptation. [Mention de droits de l’article](https://journals.sagepub.com/doi/full/10.1177/27000710251391609) · [Code juridique CC BY 4.0, section 5](https://creativecommons.org/licenses/by/4.0/legalcode.fr)

Les aspects courts n’utilisent que quatre énoncés. La lecture est exploratoire, particulièrement pour l’aspect ouverture. Les trois seuils de lecture sont éditoriaux. Les résultats décrivent les réponses sans comparaison avec une population et ne constituent pas un diagnostic.

## Séquence Netlify à exécuter après autorisation

1. Avec Node 20, garder la commande de build habituelle et les fonctions Netlify existantes. Vérifier les contextes d’environnement et empêcher une publication automatique concurrente. Préparer d’abord un déploiement de la V1 de transition. Consigner son identifiant de déploiement et conserver son artefact. Vérifier les chemins Big Five, Sommeil et Stress Zéro avec un profil vierge, puis avec un profil historique.
2. Après validation de la transition, préparer le déploiement V2 avec les variables de la matrice. Contrôler le HTML et son en-tête effectif, la canonique, le sitemap, les liens, le script `/sw.js`, les caches et le réseau. Garder la V1 de transition disponible et choisir explicitement la version à publier.
3. Vérifier la réactivation du service worker sur l’origine réelle. Un remplacement de contrôleur ou de cache ne termine pas le JavaScript d’un document déjà ouvert. Demander un rechargement complet ou la fermeture des anciens onglets, contrôler aussi le retour arrière du navigateur et les appareils hors ligne. Une politique de sécurité pour les nouveaux documents ne révoque pas l’en-tête d’un ancien document. Un changement d’origine isole les données futures, avec des conséquences sur l’URL et les accès. Le maintien de l’URL implique d’accepter ou de lever le risque résiduel lié aux anciens documents. Ne pas utiliser un effacement global du stockage.
4. Retour arrière. Republier le **déploiement atomique de transition V1 sans GA** par **Publish Deploy** sur sa page Netlify. Conserver `VITE_LEGACY_GA_DISABLED=true` dans le contexte des prochains builds et retirer la sélection `bfas40` avant tout prochain build V1. S’assurer que la publication automatique ne remplace pas le retour arrière. Vérifier le HTML V1, l’activation du worker, le retour arrière hors ligne après activation et l’absence de GTM/GA dans le nouveau document. Un document V2 déjà ouvert peut rester à l’écran jusqu’à son rechargement. [Documentation Netlify](https://docs.netlify.com/deploy/manage-deploys/manage-deploys-overview/#rollbacks)

Netlify revalide `/sw.js` grâce à l’en-tête ajouté au projet. Dans les variantes sans Analytics, le nouveau travailleur s’active après installation même si des onglets sont encore ouverts. Workbox remplace son précache sur le même périmètre. Un ancien document peut perdre l’accès à une ressource chargée à la demande si son fichier a été retiré du précache ou de l’artefact. Dans ce cas, un rechargement complet récupère les ressources de la version courante. Les caches des autres ressources ne sont pas effacés en bloc. Un navigateur hors ligne avec un ancien cache peut continuer à charger l’ancien contenu jusqu’à son retour en ligne. Les tests de migration locaux ne reproduisent pas les caches CDN, le proxy et les paramètres de l’hébergement réel.

## Test sur smartphone physique, hors exposition publique

1. Sur le même réseau privé de confiance, relever l’adresse locale du PC avec `ipconfig`. Utiliser un réseau sans connexion Internet ou bloquer la sortie Internet des deux appareils le temps de l’essai. Éviter les VPN, les tunnels et les redirections de ports. Servir uniquement le dossier `dist` candidat et lier l’écoute à cette adresse locale. Depuis le worktree isolé, avec son Node 20 portable, exécuter `node node_modules/vite/bin/vite.js preview --host ADRESSE_IP_DU_PC --port 46268 --strictPort --outDir CHEMIN_DU_DIST_CANDIDAT`. Si le pare-feu bloque l’accès, utiliser une règle privée déjà autorisée ou demander l’autorisation.
2. Sur le téléphone connecté au même réseau, ouvrir `http://ADRESSE_IP_DU_PC:46268/test-personnalite-big-five/` et utiliser des réponses fictives. Tester le retour à l’item précédent, le contraste clair/sombre, le radar et le PNG masqué. Actualiser à mi-parcours et confirmer la disparition de la progression. Arrêter le serveur après l’essai.
3. Sur une IP locale en HTTP, le service worker et certaines API natives de partage peuvent être indisponibles faute de contexte sécurisé. Le téléchargement de carte reste la recette de partage sur cette URL. Le scénario hors ligne se vérifie séparément sur une origine locale sécurisée.
