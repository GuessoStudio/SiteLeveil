import { useEffect, useRef, useState } from 'react'
import { Copy, Download, Facebook, ImagePlus, Mail, MessageCircle, Share2 } from 'lucide-react'
import type { BfasAnalytics } from '../lib/bfas40Analytics'
import { currentConsent } from '../lib/siteAnalytics/client'
import { buildProfileCard, PUBLIC_TEST_URL } from '../lib/bfas40Card'
import type { DomainScores } from '../lib/bfas40'

const SHARE_TITLE = 'Test de personnalité Big Five — L’Éveil'
const SHARE_TEXT = 'Découvrez gratuitement le test de personnalité Big Five de L’Éveil.'
const SHARE_LINK = { title: SHARE_TITLE, text: SHARE_TEXT, url: PUBLIC_TEST_URL }
const message = encodeURIComponent(SHARE_TEXT + '\r\n' + PUBLIC_TEST_URL)
const shortcuts = [
  { label: 'WhatsApp', Icon: MessageCircle, href: 'https://wa.me/?text=' + message, newTab: true },
  { label: 'Facebook', Icon: Facebook, href: 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(PUBLIC_TEST_URL), newTab: true },
  { label: 'E-mail', Icon: Mail, href: 'mailto:?subject=' + encodeURIComponent(SHARE_TITLE) + '&body=' + message, newTab: false },
]

function canShare(data: ShareData) {
  if (typeof window === 'undefined' || !window.isSecureContext || typeof navigator.share !== 'function') return false
  if (typeof navigator.canShare !== 'function') return !data.files
  try { return navigator.canShare(data) } catch { return false }
}

export default function Bfas40Sharing({ scores, analytics }: { scores: DomainScores; analytics: BfasAnalytics }) {
  const [linkStatus, setLinkStatus] = useState('')
  const [cardStatus, setCardStatus] = useState('')
  const [linkVisible, setLinkVisible] = useState(false)
  const linkInput = useRef<HTMLInputElement>(null)
  const [cardOpen, setCardOpen] = useState(false)
  const [showScores, setShowScores] = useState(false)
  const [card, setCard] = useState<{ file: File; url: string; hasScores: boolean } | null>(null)

  useEffect(() => {
    if (!linkVisible) return
    linkInput.current?.focus()
    linkInput.current?.select()
  }, [linkVisible])

  useEffect(() => {
    if (!cardOpen) return
    let cancelled = false
    let url: string | undefined
    buildProfileCard(showScores ? scores : null).then(blob => {
      if (cancelled) return
      url = URL.createObjectURL(blob)
      setCard({ url, file: new File([blob], 'leveil-big-five.png', { type: 'image/png' }), hasScores: showScores })
    }).catch(() => {
      if (!cancelled) setCardStatus('La carte n’a pas pu être créée sur cet appareil.')
    })
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [cardOpen, scores, showScores])

  function showCopyField() {
    setLinkVisible(true)
    linkInput.current?.focus()
    linkInput.current?.select()
    setLinkStatus('Le lien est sélectionné. Copiez-le depuis le menu de votre navigateur.')
  }

  async function copyLink() {
    const consentAtClick = currentConsent()
    analytics.emit({ name: 'bigfive_share_click', method: 'copy' })
    if (!window.isSecureContext || typeof navigator.clipboard?.writeText !== 'function') {
      showCopyField()
      return
    }
    try {
      await navigator.clipboard.writeText(PUBLIC_TEST_URL)
      if (currentConsent() === consentAtClick) analytics.emit({ name: 'bigfive_link_copied' })
      setLinkStatus('Lien copié.')
    } catch { showCopyField() }
  }

  async function shareLink() {
    setLinkStatus('')
    analytics.emit({ name: 'bigfive_share_click', method: 'native' })
    try {
      await navigator.share(SHARE_LINK)
      setLinkStatus('Lien remis au menu de partage.')
    } catch (error) {
      setLinkStatus(error instanceof Error && error.name === 'AbortError'
        ? 'Partage annulé.'
        : 'Menu de partage indisponible. Utilisez un raccourci ou copiez le lien.')
    }
  }

  const currentCard = card?.hasScores === showScores ? card : null
  const canShareCard = currentCard && canShare({ files: [currentCard.file] })

  async function shareCard() {
    if (!currentCard || !canShareCard) return
    analytics.emit({ name: 'bigfive_share_click', method: 'file' })
    setCardStatus('')
    try {
      await navigator.share({ files: [currentCard.file] })
      setCardStatus('Carte remise au menu de partage.')
    } catch (error) {
      setCardStatus(error instanceof Error && error.name === 'AbortError'
        ? 'Partage annulé.'
        : 'Le partage a échoué. Vous pouvez télécharger la carte.')
    }
  }

  return (
    <section className="bfas-paper bfas-share" aria-labelledby="bfas-share-heading">
      <h2 id="bfas-share-heading">Partager</h2>
      <section className="bfas-share-group" aria-labelledby="bfas-share-test">
        <h3 id="bfas-share-test">Partager le test</h3>
        <div className="bfas-actions bfas-share-actions bfas-share-test-actions">
          {canShare(SHARE_LINK) && <button type="button" className="bfas-primary" onClick={shareLink}>
            <Share2 aria-hidden="true" size={17} /> Menu de partage
          </button>}
          {shortcuts.map(({ label, Icon, href, newTab }) => (
            <a key={label} className="bfas-secondary" href={href}
              onClick={() => analytics.emit({ name: 'bigfive_share_click', method: 'shortcut' })}
              target={newTab ? '_blank' : undefined} rel={newTab ? 'noopener noreferrer' : undefined}>
              <Icon aria-hidden="true" size={17} /> {label}
            </a>
          ))}
          <button type="button" className="bfas-secondary" onClick={copyLink}>
            <Copy aria-hidden="true" size={17} /> Copier le lien
          </button>
        </div>
        {linkVisible && <label className="bfas-copy">Lien du test
          <input ref={linkInput} readOnly value={PUBLIC_TEST_URL} onFocus={event => event.currentTarget.select()} />
        </label>}
        <p className="bfas-status" role="status">{linkStatus}</p>
      </section>
      <section className="bfas-share-group" aria-labelledby="bfas-share-card">
        <h3 id="bfas-share-card">Carte de personnalité</h3>
        <p className="bfas-small">La carte est créée sur cet appareil. Vous choisissez si vos scores y figurent.</p>
        <div className="bfas-actions bfas-share-actions">
          <button type="button" className="bfas-secondary" aria-expanded={cardOpen} aria-controls="bfas-card"
            onClick={() => { setCard(null); setCardOpen(!cardOpen); setShowScores(false); setCardStatus('') }}>
            <ImagePlus aria-hidden="true" size={17} /> {cardOpen ? 'Fermer l’aperçu' : 'Créer ma carte de profil'}
          </button>
        </div>
        <div id="bfas-card" hidden={!cardOpen}>
          <label className="bfas-toggle">
            <input type="checkbox" checked={showScores} onChange={event => {
              setCard(null)
              setCardStatus('')
              setShowScores(event.currentTarget.checked)
            }} />
            Afficher mes scores sur la carte
          </label>
          {currentCard && (
            <>
              <img className="bfas-card-preview" src={currentCard.url} width={1080} height={1350}
                alt={showScores ? 'Aperçu de la carte avec les scores affichés sur cette page' : 'Aperçu de la carte sans scores ni tracé personnel'} />
              <div className="bfas-actions bfas-share-actions">
                {canShareCard && <button type="button" className="bfas-primary" onClick={shareCard}>
                  <Share2 aria-hidden="true" size={17} /> Partager ma carte
                </button>}
                <a className={canShareCard ? 'bfas-secondary' : 'bfas-primary'} download={currentCard.file.name} href={currentCard.url}
                  onClick={() => analytics.emit({ name: 'bigfive_card_download' })}>
                  <Download aria-hidden="true" size={17} /> Télécharger ma carte
                </a>
              </div>
            </>
          )}
        </div>
        <p className="bfas-status" role="status">{cardStatus}</p>
      </section>
    </section>
  )
}
