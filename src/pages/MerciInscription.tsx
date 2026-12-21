import React from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, BookOpen, Download, ArrowRight } from 'lucide-react'
import SEO from '../components/SEO'

const MerciInscription = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-neutral-900 dark:to-neutral-800 flex items-center justify-center px-4 py-20">
      {/* Page de confirmation post-inscription : aucune valeur en recherche,
          et elle ne doit pas apparaître dans les résultats. noindex explicite. */}
      <SEO
        title="Merci pour votre inscription"
        description="Confirmation de votre demande auprès de L'Éveil Mental."
        path="/merci-inscription/"
        type="website"
        noindex
      />
      <div className="max-w-lg w-full text-center">

        {/* Icône succès */}
        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-8">
          <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
        </div>

        {/* Message principal */}
        <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-4">
          Merci !
        </h1>
        <p className="text-lg text-neutral-600 dark:text-neutral-300 mb-3">
          Votre demande a bien été prise en compte.
        </p>
        <p className="text-neutral-500 dark:text-neutral-400 mb-10">
          {/* Page commune : retour du double opt-in Brevo (adresse déjà confirmée)
              et formulaires hébergés par Brevo (confirmation encore à faire). */}
          Si vous venez de cliquer sur le lien de confirmation, c'est terminé : votre
          guide arrive par e-mail. Sinon, vérifiez votre boîte de réception : un message
          de confirmation vous y attend. S'il n'apparaît pas d'ici quelques minutes,
          regardez dans vos courriers indésirables.
        </p>

        {/* Lien direct vers le guide : utile si l'e-mail tarde ou n'arrive pas
            (contact déjà inscrit, désabonné ou filtre anti-spam). Aucune donnée
            demandée, aucun abonnement. */}
        <div className="bg-white dark:bg-neutral-800 rounded-2xl p-6 shadow-lg mb-6 text-left border border-indigo-100 dark:border-neutral-700">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/40 rounded-full flex items-center justify-center flex-shrink-0">
              <Download className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h2 className="font-semibold text-neutral-900 dark:text-white mb-1">
                Votre guide « Le deuxième regard »
              </h2>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-3">
                Si l'e-mail n'arrive pas, vous pouvez télécharger le guide directement (PDF, 133 pages).
              </p>
              <a
                href="/Downloads/le-deuxieme-regard-leveil-mental.pdf"
                download
                className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-medium text-sm hover:underline"
              >
                Télécharger le guide
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* CTA Blog */}
        <div className="bg-white dark:bg-neutral-800 rounded-2xl p-6 shadow-lg mb-8 text-left border border-purple-100 dark:border-neutral-700">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/40 rounded-full flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h2 className="font-semibold text-neutral-900 dark:text-white mb-1">
                Explorez nos articles
              </h2>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-3">
                Neurosciences, psychologie, habitudes : tous les articles sont gratuits et sourcés.
              </p>
              <Link
                to="/blog/"
                className="inline-flex items-center gap-2 text-purple-600 dark:text-purple-400 font-medium text-sm hover:underline"
              >
                Voir tous les articles
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Retour accueil */}
        <Link
          to="/"
          className="text-sm text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
        >
          ← Retour à l'accueil
        </Link>
      </div>
    </div>
  )
}

export default MerciInscription
