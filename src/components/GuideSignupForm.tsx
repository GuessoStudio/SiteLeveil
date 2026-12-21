import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, Loader2 } from 'lucide-react'
import { emailValide, MESSAGE_EMAIL_INVALIDE, normaliserEmail, normaliserPrenom } from '../lib/inscription'

type Status = 'idle' | 'loading' | 'success' | 'error'

/**
 * Formulaire d'envoi du guide gratuit « Le deuxième regard », partagé par la
 * section de la page d'accueil (#newsletter) et la modale des fiches.
 *
 * Guide et newsletter sont deux choix distincts : la CNIL recommande de ne pas
 * conditionner l'accès à un contenu à l'abonnement à une newsletter. Le guide est
 * envoyé par e-mail ; la newsletter n'est demandée que si la case, non cochée par
 * défaut, est cochée (voir netlify/functions/subscribe.ts). Le prénom est facultatif.
 * Les règles de saisie sont celles du serveur (src/lib/inscription.ts) : une
 * adresse invalide est signalée avant tout envoi ; un prénom invalide est ignoré
 * sans bloquer l'inscription.
 */
export default function GuideSignupForm({ idp }: { idp: string }) {
  const [email, setEmail]   = useState('')
  const [prenom, setPrenom] = useState('')
  const [newsletter, setNewsletter] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [erreur, setErreur] = useState('')
  // Double opt-in actif côté serveur : l'envoi attend le clic de confirmation.
  const [confirmation, setConfirmation] = useState(false)
  // Prénom non retenu (caractères non admis) : l'inscription a eu lieu sans lui.
  const [prenomIgnore, setPrenomIgnore] = useState(false)
  const [emailEnErreur, setEmailEnErreur] = useState(false)
  // Champ piège invisible : un humain le laisse vide, un robot le remplit.
  const [site, setSite] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErreur('')
    const adresse = normaliserEmail(email)
    if (!emailValide(adresse)) {
      setEmailEnErreur(true)
      setErreur(MESSAGE_EMAIL_INVALIDE)
      setStatus('error')
      return
    }
    setEmailEnErreur(false)
    setStatus('loading')

    try {
      const res = await fetch('/.netlify/functions/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adresse, prenom: normaliserPrenom(prenom), newsletter, site }),
      })

      if (!res.ok) {
        // Messages génériques rédigés par la fonction, jamais ceux de Brevo.
        const data = await res.json().catch(() => ({}))
        setErreur(typeof data?.error === 'string' ? data.error : '')
        setEmailEnErreur(data?.champ === 'email')
        throw new Error()
      }
      const data = await res.json().catch(() => ({}))
      setConfirmation(data?.confirmation === true)
      setPrenomIgnore(data?.prenomIgnore === true)
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  const champ =
    'w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 ' +
    'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white ' +
    'placeholder:text-neutral-400 dark:placeholder:text-neutral-500 ' +
    'focus:outline-none focus:ring-2 focus:ring-amber-500 transition'

  return (
    <>
      {status === 'success' ? (
        <div className="text-center py-6">
          <CheckCircle className="w-14 h-14 text-emerald-500 mx-auto mb-4" />
          <p className="text-lg font-semibold text-neutral-900 dark:text-white mb-2">
            Merci&nbsp;!
          </p>
          <p className="text-neutral-600 dark:text-neutral-300 mb-3">
            {confirmation
              ? 'Dernière étape : cliquez sur le lien de confirmation que nous venons de vous envoyer par e-mail. Votre guide suivra.'
              : 'Votre guide arrive par e-mail dans quelques instants.'}
          </p>
          {prenomIgnore && (
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-3">
              Votre prénom contenait des caractères non pris en charge : il n'a pas
              été enregistré. Cela ne change rien à l'envoi du guide.
            </p>
          )}
          {/* Le domaine emet depuis peu : sans reputation etablie, le premier
              message atterrit parfois en indesirables. Le dire evite un inscrit
              qui croit avoir ete oublie, et le « non indesirable » ameliore la
              delivrabilite des envois suivants. */}
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Rien reçu&nbsp;? Regardez dans vos courriers indésirables, et marquez
            le message comme «&nbsp;non indésirable&nbsp;» pour recevoir les suivants.
          </p>
          {/* Lien de secours, sans réabonnement : Brevo n'envoie pas d'e-mail à un
              contact désinscrit, et ne relance pas l'automatisation d'un contact
              déjà présent dans la liste. Le guide reste accessible dans ces cas. */}
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2">
            Toujours rien&nbsp;?{' '}
            <a
              href="/Downloads/le-deuxieme-regard-leveil-mental.pdf"
              download
              className="underline hover:text-neutral-700 dark:hover:text-neutral-200"
            >
              Téléchargez le guide directement (PDF)
            </a>
            .
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label htmlFor={`${idp}-email`} className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
              Email
            </label>
            <input
              id={`${idp}-email`}
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              placeholder="votre@email.com"
              value={email}
              onChange={e => { setEmail(e.target.value); setEmailEnErreur(false) }}
              aria-invalid={emailEnErreur || undefined}
              aria-describedby={emailEnErreur ? `${idp}-erreur` : undefined}
              className={champ}
            />
          </div>

          <div>
            <label htmlFor={`${idp}-prenom`} className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
              Prénom <span className="font-normal text-neutral-400">(facultatif)</span>
            </label>
            <input
              id={`${idp}-prenom`}
              type="text"
              maxLength={50}
              autoComplete="given-name"
              placeholder="Votre prénom"
              value={prenom}
              onChange={e => setPrenom(e.target.value)}
              className={champ}
            />
          </div>

          {/* Consentement distinct pour la newsletter : case non cochée par défaut */}
          <label htmlFor={`${idp}-newsletter`} className="flex items-start gap-3 text-sm text-neutral-600 dark:text-neutral-300 cursor-pointer">
            <input
              id={`${idp}-newsletter`}
              type="checkbox"
              checked={newsletter}
              onChange={e => setNewsletter(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-amber-600 flex-shrink-0"
            />
            <span>
              Je souhaite aussi recevoir la newsletter de L'Éveil Mental
              (facultatif, désabonnement en un clic).
            </span>
          </label>

          {/* Champ piège : hors écran, ignoré des lecteurs d'écran et du clavier */}
          <div aria-hidden="true" className="absolute -left-[10000px] top-auto w-px h-px overflow-hidden">
            <label htmlFor={`${idp}-site`}>Ne pas remplir ce champ</label>
            <input
              id={`${idp}-site`}
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={site}
              onChange={e => setSite(e.target.value)}
            />
          </div>

          {status === 'error' && (
            <p id={`${idp}-erreur`} role="alert" className="text-sm text-red-500 dark:text-red-400">
              {erreur || 'Une erreur est survenue, réessayez.'}
            </p>
          )}

          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full py-3 rounded-xl font-semibold text-white
                       bg-[#C9953A] hover:bg-[#E8B84B] transition-colors duration-200
                       disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {status === 'loading' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Envoi…
              </>
            ) : (
              'Recevoir le guide gratuit'
            )}
          </button>

          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Votre adresse e-mail sert à vous envoyer le guide et, si vous avez coché
            la case, la newsletter. Votre prénom, facultatif, sert à personnaliser
            ces messages. Ils sont transmis à notre prestataire d'envoi Brevo.
            Vous pouvez vous désinscrire à tout moment.{' '}
            <Link to="/confidentialite/" className="underline hover:text-neutral-700 dark:hover:text-neutral-200">
              Politique de confidentialité
            </Link>
          </p>
        </form>
      )}
    </>
  )
}
