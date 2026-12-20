import React from 'react'
import { X, Download } from 'lucide-react'
import GuideSignupForm from './GuideSignupForm'

/**
 * Modale de téléchargement d'une fiche (articles et page Ressources).
 *
 * Le téléchargement est libre : la CNIL recommande de ne pas conditionner l'accès
 * à un contenu à l'abonnement à une newsletter. L'ancien formulaire Brevo
 * hébergé (sibforms, liste #6) inscrivait d'office à la newsletter pour obtenir
 * la fiche ; il est remplacé par :
 *   1. un bouton de téléchargement direct, sans donnée demandée ;
 *   2. en option, le formulaire du guide « Le deuxième regard », avec une case
 *      newsletter distincte et non cochée (GuideSignupForm).
 */

interface EmailCaptureModalProps {
  isOpen: boolean
  onClose: () => void
  resourceTitle?: string
  resourceFile?: string
  onSuccess?: (email: string) => void
}

const EmailCaptureModal: React.FC<EmailCaptureModalProps> = ({ isOpen, onClose, resourceFile, resourceTitle }) => {
  if (!isOpen) return null

  return (
    <div className="not-prose fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto animate-slideUp">
        <div className="flex justify-end p-3">
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pb-8">
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-2">
            {resourceTitle || 'Télécharger la fiche'}
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-5">
            Le téléchargement est gratuit et ne demande aucune inscription.
          </p>

          {resourceFile && (
            <a
              href={resourceFile}
              download={resourceFile.split('/').pop() || undefined}
              className="w-full py-3 rounded-xl font-semibold !text-white !no-underline
                         bg-[#C9953A] hover:bg-[#E8B84B] transition-colors duration-200
                         flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              {resourceFile.endsWith('.pdf') ? 'Télécharger la fiche (PDF)' : 'Ouvrir la fiche'}
            </a>
          )}

          <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-700">
            <p className="text-sm font-semibold text-neutral-900 dark:text-white mb-1">
              En option : le guide «&nbsp;Le deuxième regard&nbsp;»
            </p>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-5">
              12&nbsp;expériences pour découvrir les angles morts de votre cerveau,
              envoyées gratuitement par e-mail.
            </p>
            <GuideSignupForm idp="modal" source="modal_lead_magnet" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default EmailCaptureModal
