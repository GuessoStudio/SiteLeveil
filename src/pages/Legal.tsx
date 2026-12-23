import { useSyncExternalStore } from 'react'
import { analyticsLocal, analyticsProduction } from '../lib/siteAnalytics/client'
import { readOpposition, readServerOpposition, saveOpposition, subscribeOpposition } from '../lib/siteAnalytics/content'
import { Link, useLocation } from 'react-router-dom'
import SEO from '../components/SEO'
import { useHydrated } from '../hooks/useHydrated'
import { Shield, Eye, Cookie, FileText } from 'lucide-react'

// Identité légale du responsable du traitement (RGPD, art. 13) : lue au build
// depuis une variable d'environnement Netlify (contexte Production) ou un
// .env.local ignoré par Git, pour ne pas l'inscrire dans le dépôt public.
// Le build de production échoue si elle manque (scripts/validate-placeholders.mjs).
const RESPONSABLE_TRAITEMENT = String(import.meta.env.VITE_RESPONSABLE_TRAITEMENT ?? '').trim()

const Legal = () => {
  const location = useLocation()
  const opposition = useSyncExternalStore(subscribeOpposition, readOpposition, readServerOpposition)
  // Le HTML pré-rendu ne connaît pas l'ancre : il affiche toujours les mentions légales.
  const hash = useHydrated() ? location.hash : ''
  const activeSection = hash === '#privacy' || hash === '#cookies' ? hash.slice(1) : 'mentions'

  const sections = [
    { id: 'mentions', title: 'Mentions légales', icon: FileText },
    { id: 'privacy', title: 'Vie privée', icon: Shield },
    { id: 'cookies', title: 'Cookies', icon: Cookie }
  ]

  return (
    <>
    {/* Composant SEO et non <Helmet> brut : Helmet n'est pas sérialisé pendant
        le build SSG, donc le noindex demandé ici n'atteignait jamais Google. */}
    <SEO
      title="Mentions légales et politique de confidentialité"
      description="Mentions légales, politique de confidentialité, cookies et conditions générales d'utilisation du site L'Éveil Mental."
      path="/legal/"
      type="website"
      noindex
    />
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-neutral-900 dark:text-white mb-4">
            Informations légales
          </h1>
          <p className="text-lg text-neutral-600 dark:text-neutral-300 max-w-2xl mx-auto">
            Transparence totale sur ce projet personnel
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Navigation */}
          <div className="grid md:grid-cols-3 gap-4 mb-12">
            {sections.map((section) => (
              <Link
                key={section.id}
                to={'#' + section.id}
                aria-current={activeSection === section.id ? 'location' : undefined}
                className={`p-4 rounded-lg text-left transition-all duration-300 ${
                  activeSection === section.id
                    ? 'bg-indigo-600 text-white shadow-lg'
                    : 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white hover:bg-indigo-50 dark:hover:bg-neutral-700'
                }`}
              >
                <section.icon className="w-6 h-6 mb-2" />
                <h3 className="font-semibold text-sm">{section.title}</h3>
              </Link>
            ))}
          </div>

          {/* Content */}
          <div className="bg-white dark:bg-neutral-800 rounded-2xl p-8 shadow-lg">
            {/* Mentions légales */}
            {activeSection === 'mentions' && (
              <div>
                <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-6 flex items-center gap-3">
                  <FileText className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  Mentions légales
                </h2>
                
                <div className="space-y-6 text-neutral-700 dark:text-neutral-300">
                  {/* Éditeur */}
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-3">
                      Éditeur du site
                    </h3>
                    <div className="space-y-2">
                      <p><strong>Nom :</strong> Guesso</p>
                      <p><strong>Nature :</strong> Site personnel / Blog éducatif</p>
                      <p><strong>Email :</strong> <a href="mailto:contact@leveilmental.fr" className="text-indigo-600 dark:text-indigo-400 hover:underline">contact@leveilmental.fr</a></p>
                    </div>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-4 italic">
                      L'Éveil Mental est un projet personnel dédié au partage de connaissances en psychologie et neurosciences.
                    </p>
                  </div>

                  {/* Hébergement */}
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-3">
                      Hébergement
                    </h3>
                    <p><strong>Hébergeur :</strong> Netlify, Inc.</p>
                    <p><strong>Adresse :</strong> 101 2nd Street, Suite 575, San Francisco, CA 94105, États-Unis</p>
                    <p><strong>Contact :</strong> <a href="https://www.netlify.com/support/" target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline">www.netlify.com/support</a></p>
                    <p className="mt-2">
                      <strong>Site :</strong> <a href="https://www.netlify.com" target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline">www.netlify.com</a>
                    </p>
                  </div>

                  {/* Propriété intellectuelle */}
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-3">
                      Propriété intellectuelle
                    </h3>
                    <p>
                      L'ensemble des contenus de ce site (textes, images, logo, ressources PDF) est la propriété de l'éditeur, sauf mention contraire explicite.
                    </p>
                    <p className="mt-3">
                      <strong>Vous pouvez :</strong>
                    </p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                      <li>Lire et consulter les articles gratuitement</li>
                      <li>Télécharger les ressources pour usage personnel</li>
                      <li>Partager les liens sur vos réseaux sociaux</li>
                    </ul>
                    <p className="mt-3">
                      <strong>Vous ne pouvez pas :</strong>
                    </p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                      <li>Reproduire ou redistribuer le contenu sans autorisation</li>
                      <li>Utiliser le contenu à des fins commerciales</li>
                      <li>Modifier les ressources téléchargeables</li>
                    </ul>
                  </div>

                  {/* Crédits */}
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-3">
                      Crédits
                    </h3>
                    <p><strong>Développement & Contenu :</strong> Guesso</p>
                    <p><strong>Visuels :</strong> Midjourney, Canva</p>
                    <p><strong>Technologies :</strong> React, TypeScript, Tailwind CSS, Netlify</p>
                  </div>
                </div>
              </div>
            )}

            {/* Vie privée */}
            {activeSection === 'privacy' && (
              <div>
                <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-6 flex items-center gap-3">
                  <Shield className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  Politique de confidentialité
                </h2>
                
                <div className="space-y-6 text-neutral-700 dark:text-neutral-300">
                  {/* Engagement */}
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-6 border-l-4 border-green-600">
                    <p className="font-medium text-green-800 dark:text-green-300">
                      💚 Je respecte votre vie privée. Ce site collecte le strict minimum de données et ne vend rien à personne.
                    </p>
                  </div>

                  {/* Responsable du traitement (RGPD, art. 13) */}
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-3">
                      Qui est responsable de vos données ?
                    </h3>
                    <p>
                      Le responsable du traitement est l’éditeur du site, qui signe ses contenus sous le nom de Guesso{RESPONSABLE_TRAITEMENT ? ` : ${RESPONSABLE_TRAITEMENT}` : ' (identité légale ajoutée lors de la publication)'}. Pour toute question ou demande sur vos données : <a href="mailto:contact@leveilmental.fr" className="text-indigo-600 dark:text-indigo-400 hover:underline">contact@leveilmental.fr</a>.
                    </p>
                  </div>

                  {/* Collecte */}
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-3">
                      Quelles données sont collectées ?
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="border-l-4 border-indigo-600 pl-4">
                        <h4 className="font-semibold text-neutral-900 dark:text-white mb-2">
                          1. Guide gratuit et newsletter (Brevo)
                        </h4>
                        <p>
                          <strong>Données :</strong> votre adresse e-mail (obligatoire) et votre prénom (facultatif), saisis dans le formulaire du guide «&nbsp;Le deuxième regard&nbsp;».
                        </p>
                        <p className="mt-2">
                          <strong>Finalités et base légale :</strong> vous envoyer le guide que vous demandez (le cas échéant après confirmation de votre adresse par e-mail) et, seulement si vous cochez la case prévue (non cochée par défaut), vous envoyer la newsletter. Ces deux traitements reposent sur votre consentement, que vous pouvez retirer à tout moment par le lien de désinscription présent dans chaque e-mail. Le téléchargement des fiches du site ne demande aucune inscription.
                        </p>
                        <p className="mt-2">
                          <strong>Destinataire :</strong> Brevo (RCS Paris 498&nbsp;019&nbsp;298, 9-17 rue Salneuve, 75017 Paris), notre prestataire d’envoi d’e-mails, qui traite ces données pour notre compte selon son accord de traitement des données (conditions d’utilisation de Brevo du 1er&nbsp;octobre 2025). Les données sont hébergées en France (OVH) et en Belgique (Google Cloud). Certains sous-traitants de Brevo, par exemple pour le support ou la diffusion de contenu, peuvent y accéder depuis l’extérieur de l’Union européenne, notamment les États-Unis. Ces transferts reposent sur le cadre de protection des données UE–États-Unis (Data Privacy Framework) lorsque le sous-traitant y adhère, et sur les clauses contractuelles types de la Commission européenne, accompagnées de mesures complémentaires. La liste à jour des sous-traitants figure dans les <a href="https://www.brevo.com/legal/termsofuse/" target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline">conditions de Brevo</a>.
                        </p>
                        <p className="mt-2">
                          <strong>Durée de conservation :</strong> si vous demandez seulement le guide, votre adresse et votre prénom sont supprimés au plus tard 6&nbsp;mois après votre demande, délai qui permet de répondre à une demande de renvoi ou à une réclamation. Si vous êtes inscrit à la newsletter, ils sont conservés jusqu’à votre désinscription, et au plus 3&nbsp;ans à compter de votre inscription ou de votre dernier contact volontaire (nouvelle demande du guide, clic sur un lien de nos e-mails, réponse à un message) ; la simple ouverture d’un e-mail ne prolonge pas ce délai. Si vous vous désinscrivez, vous ne recevez plus aucun message à compter de votre désinscription ; seules votre adresse e-mail et la date de votre désinscription sont conservées, 3&nbsp;ans, pour garantir le respect de votre opposition, puis supprimées. Vous pouvez demander la suppression de vos données à tout moment à contact@leveilmental.fr : elle est faite dans un délai d’un mois au plus.
                        </p>
                        <p className="mt-2">
                          <strong>Mineurs :</strong> le guide et la newsletter s’adressent aux personnes de 15&nbsp;ans et plus. Si vous avez moins de 15&nbsp;ans, l’inscription demande aussi l’accord d’un de vos parents ou de la personne qui exerce l’autorité parentale (article 45 de la loi Informatique et Libertés).
                        </p>
                        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2">
                          <strong>Protection contre les abus :</strong> pour limiter les inscriptions répétées, notre serveur calcule des empreintes à clé de votre réseau (adresse IP tronquée) et de votre adresse e-mail, sans jamais les enregistrer en clair. Elles sont conservées chez Supabase à Francfort : les empreintes de réseau jusqu’à la fin de leur fenêtre d’une heure, celles d’adresse au plus tard 15&nbsp;minutes après la fin du jour (heure de Paris). Ce traitement repose sur notre intérêt légitime à protéger le service.
                        </p>
                      </div>

                      <div className="border-l-4 border-green-600 pl-4">
                        <h4 className="font-semibold text-neutral-900 dark:text-white mb-2">
                          2. Données gardées dans votre navigateur
                        </h4>
                        <p>
                          Votre choix de thème (clair ou sombre) et, si vous utilisez ces outils, les données du suivi d’habitudes et vos favoris et progression de lecture du journal sont stockés localement dans votre navigateur.
                        </p>
                        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2">
                          <strong>Important :</strong> Ces données ne quittent JAMAIS votre appareil.
                        </p>
                      </div>

                      <div className="border-l-4 border-amber-600 pl-4">
                        <h4 className="font-semibold text-neutral-900 dark:text-white mb-2">
                          3. Hébergement et statistiques
                        </h4>
                        <p>
                          Netlify héberge le site. Pour notre compte, il traite l’adresse IP et des métadonnées de requête, comme le chemin demandé, l’horodatage et les informations du navigateur, pour livrer les pages, diagnostiquer les erreurs et protéger le site. Ces traitements techniques reposent sur notre intérêt légitime et ont lieu quel que soit votre choix concernant les statistiques. Netlify Web Analytics et Google Analytics sont désactivés.
                        </p>
                        <p>
                          Toutes les polices de caractères sont hébergées sur nos propres serveurs : votre navigateur ne contacte pas Google Fonts.
                        </p>
                        <p>
                          Selon son accord de traitement, Netlify conserve les journaux CDN et d’accès 30 jours en ligne et jusqu’à 13 mois en archive, et les journaux généraux de plateforme 90 jours en ligne et un an hors ligne. La catégorie des journaux de sécurité et d’abus est conservée 365 jours en ligne et jusqu’à six ans en archive.
                        </p>
                        <p>
                          Netlify agit aussi comme responsable de traitement indépendant pour ses propres données de service, notamment lorsqu’il les utilise pour sécuriser sa plateforme, prévenir la fraude et lutter contre les abus. Sa <a href="https://www.netlify.com/privacy/" className="text-indigo-600 underline dark:text-indigo-400">politique de confidentialité</a> décrit ses finalités, ses critères de conservation et l’exercice de vos droits. Les journaux CDN, d’accès et de fonctions qui enregistrent les requêtes des visiteurs relèvent de l’accord de sous-traitance. Les données personnelles de notre contenu qui se retrouvent dans les données de service restent couvertes par cet accord.
                        </p>
                        <p>
                          Les fonctions Netlify s’exécutent en Ohio, aux États-Unis. Les transferts couverts vers Netlify, Inc. reposent sur le <a href="https://www.dataprivacyframework.gov/participant/6208" className="text-indigo-600 underline dark:text-indigo-400">cadre UE–États-Unis de protection des données</a>. Les clauses contractuelles types s’appliquent aux transferts hors de l’Espace économique européen qu’elles encadrent, notamment pour certains traitements d’exploitation ou de support chez Supabase. Vous pouvez obtenir une copie des garanties auprès de nous, aux coordonnées ci-dessous.
                        </p>
                        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2">
                          Le BFAS-40 calcule vos réponses, vos résultats et votre carte dans l’onglet. Vous choisissez si vous souhaitez télécharger ou partager cette carte.
                        </p>
                      </div>
                    </div>
                  </div>

                      <section id="confidentialite-administration" className="rounded-xl border border-slate-200 p-4 dark:border-slate-700" aria-labelledby="titre-confidentialite-administration">
                        <h3 id="titre-confidentialite-administration" className="font-semibold">Accès au tableau de bord privé</h3>
                        <p>L’adresse e-mail du compte et les traces de connexion, de déconnexion et de vérification à deux facteurs servent à contrôler et sécuriser l’accès au tableau de bord, au titre de notre intérêt légitime. Le compte est authentifié par Supabase à Francfort. Supabase consigne des événements d’authentification avec leur date et l’identifiant du compte, et peut ajouter l’adresse IP à certains événements de sécurité.</p>
                        <p>Les journaux techniques de Supabase sont soumis à ses cycles internes d’exploitation et de sécurité. La durée interne des traces d’authentification de ce projet demeure non publiée. En cas de suppression du projet ou de fermeture du compte client, l’accord Supabase prévoit la suppression générale des données sous 30 jours et permet de conserver certains journaux système jusqu’à 365 jours à compter de cet événement, sous réserve d’une obligation légale.</p>
                      </section>

                  {(analyticsLocal || analyticsProduction) && (
                    <section className="rounded-xl border border-indigo-200 p-4 dark:border-indigo-800" aria-labelledby="local-analytics-notice">
                      <h3 id="local-analytics-notice" className="font-semibold">{analyticsLocal ? 'Statistiques en simulation locale' : 'Statistiques de L’Éveil'}</h3>
                      <h4 className="mt-3 font-semibold">1. Mesure d’audience anonyme, sans accord préalable</h4>
                      <p>Pour connaître les contenus lus et améliorer le site, nous pouvons compter par mois les vues de chaque page, la profondeur de défilement, le temps de lecture par tranche et les fiches PDF téléchargées. Sur les outils, dont le test Big Five, seule la vue de la page est comptée. Aucune réponse, aucun résultat, aucune adresse e-mail et aucune provenance ne sont transmis. Cette mesure peut être suspendue à tout moment : rien n’est alors enregistré.</p>
                      <p>Cette mesure n’utilise ni cookie de suivi ni identifiant. Elle est conçue à partir des <a href="https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience" className="underline">critères publiés par la CNIL</a> pour les mesures dispensées de consentement ; il s’agit de notre propre évaluation, pas d’une certification. Elle repose sur notre intérêt légitime à connaître la lecture du site. Les compteurs sont conservés 13 mois à Francfort chez Supabase. Les rapports ne portent que sur des périodes terminées, arrondis à la dizaine.</p>
                      <p>Pour limiter les abus, notre serveur calcule une empreinte à clé de votre réseau, à partir d’une adresse IP tronquée. Elle est effacée après la fenêtre de dix minutes et n’est jamais reliée aux compteurs.</p>
                      <p><strong>Vous opposer :</strong> {opposition === 'none' ? 'aucune opposition n’est enregistrée dans ce navigateur.' : opposition === 'chosen' ? 'vous vous y êtes opposé, rien n’est compté dans ce navigateur.' : 'votre navigateur demande à ne pas être suivi ou bloque le stockage, rien n’est compté.'} Votre choix est mémorisé 13 mois par un cookie dédié, et dans le stockage local tant que vous ne l’effacez pas. Il vaut pour ce navigateur et cet appareil.</p>
                      {opposition !== 'browser' && (
                        <button type="button" className="mt-2 rounded-lg border border-indigo-400 px-4 py-2 font-semibold" onClick={() => saveOpposition(opposition === 'none')}>
                          {opposition === 'none' ? 'M’opposer à la mesure anonyme' : 'Ne plus m’opposer à la mesure anonyme'}
                        </button>
                      )}
                      <h4 className="mt-4 font-semibold">2. Statistiques soumises à votre accord</h4>
                      <p>Vous pouvez accepter séparément la mesure de l’usage du test Big Five, avec les visites de cinq pages, et l’attribution des campagnes. Celle-ci associe des actions à des codes prédéfinis de source, de campagne et de contenu pendant 30 minutes dans le même document. Le questionnaire fonctionne quel que soit votre choix.</p>
                      <p>Le navigateur mémorise vos choix, leur date et la version de l’interface pendant 180 jours au plus. Vous pouvez retirer chaque accord depuis les préférences du pied de page. Refuser ces statistiques ne vaut pas opposition à la mesure anonyme, qui a son propre bouton ci-dessus. Le retrait arrête les futures mesures. Les compteurs ne contiennent aucun lien permettant de retirer des actions déjà comptabilisées.</p>
                      {analyticsLocal ? <p>Les compteurs de simulation restent en mémoire du serveur local.</p> : <>
                        <p>Après accord, un cookie signé, valable au plus dix minutes, confirme au serveur les finalités autorisées. Le collecteur reçoit des codes de page et d’action (par exemple début ou fin du test). Pour la mesure des campagnes, il reçoit aussi des codes prédéfinis d’attribution. Les réponses, scores, adresses de pages et référents complets ne lui sont jamais transmis. La mesure utilise des compteurs agrégés sans identifiant individuel de visite.</p>
                        <p>Le consentement est la base de ces deux statistiques. Netlify reçoit les requêtes. Les compteurs sont stockés à Francfort chez Supabase, selon une durée de 210 jours avec purge quotidienne. Pour ces deux statistiques, le tableau de bord privé, protégé par une double authentification, et ses exports présentent des totaux globaux exacts pour chaque mesure, y compris pour le jour et la semaine en cours. Les ventilations par page, source ou campagne sont regroupées sur des périodes closes. Les faibles volumes y sont arrondis, regroupés ou masqués pour limiter les recoupements.</p>
                        <p>Pour protéger le service et limiter les abus, Netlify traite l’adresse IP. Notre traitement de sécurité repose sur notre intérêt légitime à protéger le site. Notre serveur en dérive une empreinte temporaire à clé, conservée séparément jusqu’à la purge qui suit l’expiration de la fenêtre de dix minutes. Les hébergeurs traitent aussi des journaux techniques et d’authentification. Certains traitements d’exploitation ou de support peuvent donner lieu à des transferts hors de l’Espace économique européen encadrés par les clauses contractuelles types. Vous pouvez demander une copie des garanties via les coordonnées de contact figurant sur cette page.</p>
                      </>}
                      <button type="button" className="mt-2 underline underline-offset-4" onClick={() => window.dispatchEvent(new Event('leveil:open-privacy'))}>Ouvrir les préférences de confidentialité</button>
                    </section>
                  )}

                  {/* Utilisation */}
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-3">
                      Comment sont utilisées vos données ?
                    </h3>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2">
                        <span className="text-green-600 dark:text-green-400 mt-1">✓</span>
                        <span><strong>Emails :</strong> Envoyer le guide demandé et gérer votre inscription à la newsletter lorsqu’elle est demandée.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-600 dark:text-green-400 mt-1">✓</span>
                        <span><strong>Préférences :</strong> Mémoriser votre thème et les données de vos outils dans votre navigateur.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-600 dark:text-green-400 mt-1">✓</span>
                        <span><strong>Hébergement :</strong> Assurer la disponibilité et la sécurité du site.</span>
                      </li>
                    </ul>
                  </div>

                  {/* Vos droits RGPD */}
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-3">
                      Vos droits (RGPD)
                    </h3>
                    <p className="mb-4">
                      Conformément au RGPD, vous pouvez à tout moment :
                    </p>
                    <div className="grid md:grid-cols-2 gap-3">
                      <div className="bg-neutral-50 dark:bg-neutral-900 rounded-lg p-3">
                        <p className="font-semibold text-sm">✅ Accéder à vos données</p>
                      </div>
                      <div className="bg-neutral-50 dark:bg-neutral-900 rounded-lg p-3">
                        <p className="font-semibold text-sm">✏️ Corriger vos informations</p>
                      </div>
                      <div className="bg-neutral-50 dark:bg-neutral-900 rounded-lg p-3">
                        <p className="font-semibold text-sm">🗑️ Supprimer vos données</p>
                      </div>
                      <div className="bg-neutral-50 dark:bg-neutral-900 rounded-lg p-3">
                        <p className="font-semibold text-sm">🚫 Vous opposer au traitement</p>
                      </div>
                    </div>
                    <p className="mt-4">
                      <strong>Pour exercer ces droits :</strong> Envoyez un email à{' '}
                      <a href="mailto:contact@leveilmental.fr" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                        contact@leveilmental.fr
                      </a>{' '}
                      avec l'objet "RGPD". Je réponds sous 48h.
                    </p>
                    <p className="mt-2">
                      Vous pouvez demander la limitation du traitement et, lorsque les conditions sont réunies, la portabilité de vos données. Si un traitement repose sur votre accord, vous pouvez le retirer à tout moment. Vous pouvez aussi <a href="https://www.cnil.fr/fr/adresser-une-plainte" className="text-indigo-600 underline dark:text-indigo-400">adresser une réclamation à la CNIL</a>.
                    </p>
                  </div>

                  {/* Disclaimer médical */}
                  <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-6 border-l-4 border-amber-600">
                    <h3 className="font-semibold text-amber-900 dark:text-amber-300 mb-2">
                      ⚠️ Avertissement important
                    </h3>
                    <p className="text-amber-800 dark:text-amber-200 text-sm">
                      Les informations de ce site sont fournies à titre éducatif uniquement. Elles ne remplacent pas un avis médical ou psychologique professionnel. Consultez toujours un professionnel de santé qualifié pour des questions spécifiques.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Cookies */}
            {activeSection === 'cookies' && (
              <div>
                <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-6 flex items-center gap-3">
                  <Cookie className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  Cookies & localStorage
                </h2>
                
                <div className="space-y-6 text-neutral-700 dark:text-neutral-300">
                  {/* Explication simple */}
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6">
                    <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">
                      Stockage dans le navigateur
                    </h3>
                    <p className="text-blue-800 dark:text-blue-200">
                      Le site utilise le stockage local pour certaines fonctions et préférences, dont le thème. La mesure d’audience anonyme n’y enregistre rien, sauf votre opposition si vous l’exercez ou l’état de ce choix lorsque vous enregistrez vos préférences.
                    </p>
                  </div>

                  {/* Ce qui est stocké */}
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-3">
                      Qu'est-ce qui est stocké dans votre navigateur ?
                    </h3>
                    
                    <div className="space-y-3">
                      <div className="bg-white dark:bg-neutral-900 rounded-lg p-4 border border-neutral-200 dark:border-neutral-700">
                        <h4 className="font-semibold text-neutral-900 dark:text-white mb-2">
                          📊 Préférences de statistiques
                        </h4>
                        <p className="text-sm">
                          Vos accords ou refus pour les statistiques facultatives, leur date et la version de l’interface, pendant 180&nbsp;jours au plus. Votre opposition éventuelle à la mesure anonyme, dans le stockage local et dans le cookie « leveil_opposition » (13&nbsp;mois).
                        </p>
                      </div>

                      <div className="bg-white dark:bg-neutral-900 rounded-lg p-4 border border-neutral-200 dark:border-neutral-700">
                        <h4 className="font-semibold text-neutral-900 dark:text-white mb-2">
                          🌙 Préférence mode sombre/clair
                        </h4>
                        <p className="text-sm">
                          Votre choix de thème est sauvegardé pour la prochaine visite.
                        </p>
                      </div>

                      <div className="bg-white dark:bg-neutral-900 rounded-lg p-4 border border-neutral-200 dark:border-neutral-700">
                        <h4 className="font-semibold text-neutral-900 dark:text-white mb-2">
                          🧰 Outils du site
                        </h4>
                        <p className="text-sm">
                          Les données du suivi d’habitudes, et vos favoris et progression de lecture du journal, si vous utilisez ces outils. Elles restent sur votre appareil.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Gestion */}
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-3">
                      Comment effacer ces données ?
                    </h3>
                    <p className="mb-3">
                      Vous pouvez vider le localStorage à tout moment via les paramètres de votre navigateur :
                    </p>
                    <ul className="list-disc list-inside space-y-2">
                      <li><strong>Chrome/Edge :</strong> Paramètres → Confidentialité → Effacer les données de navigation → Cocher "Cookies et autres données de sites"</li>
                      <li><strong>Firefox :</strong> Paramètres → Vie privée → Effacer l'historique récent → Cookies</li>
                      <li><strong>Safari :</strong> Préférences → Confidentialité → Gérer les données de sites web</li>
                    </ul>
                  </div>

                  {/* Netlify Analytics */}
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-3">
                      Statistiques et préférences
                    </h3>
                    <p>
                      Netlify Web Analytics est désactivé. Les préférences de confidentialité, en pied de page, permettent de vous opposer à la mesure anonyme et, séparément, d’accepter ou de refuser les statistiques soumises à votre accord.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Last updated */}
          <div className="text-center mt-8 text-sm text-neutral-500 dark:text-neutral-400">
            Dernière mise à jour le 24 décembre 2026
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default Legal
