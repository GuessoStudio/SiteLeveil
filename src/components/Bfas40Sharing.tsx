import { useEffect, useState } from 'react'
import type { BfasAnalytics } from '../lib/bfas40Analytics'
import { buildProfileCard, PUBLIC_TEST_URL, SHARE_TEXT } from '../lib/bfas40Card'
import type { DomainScores } from '../lib/bfas40'

export default function Bfas40Sharing({ scores, analytics }: { scores: DomainScores; analytics: BfasAnalytics }) {
  const [status, setStatus] = useState('')
  const [linkVisible, setLinkVisible] = useState(false)
  const [cardOpen, setCardOpen] = useState(false)
  const [showScores, setShowScores] = useState(false)
  const [card, setCard] = useState<{ file: File; url: string; hasScores: boolean } | null>(null)

  useEffect(() => {
    if (!cardOpen) return
    let cancelled = false
    let url: string | undefined
    buildProfileCard(showScores ? scores : null).then(blob => {
      if (cancelled) return
      url = URL.createObjectURL(blob)
      setCard({ url, file: new File([blob], 'leveil-big-five.png', { type: 'image/png' }), hasScores: showScores })
    }).catch(() => {
      if (!cancelled) setStatus('La carte n’a pas pu être créée sur cet appareil.')
    })
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [cardOpen, scores, showScores])

  async function shareLink() {
    setStatus('')
    setLinkVisible(false)
    const method = typeof navigator.share === 'function' ? 'native' : 'copy'
    analytics.emit({ name: 'bigfive_share_click', method })
    try {
      if (method === 'native') {
        await navigator.share({ title: 'Test de personnalité Big Five — L’Éveil', text: SHARE_TEXT, url: PUBLIC_TEST_URL })
        setStatus('Le lien a été remis au menu de partage.')
      } else {
        await navigator.clipboard.writeText(PUBLIC_TEST_URL)
        analytics.emit({ name: 'bigfive_link_copied' })
        setStatus('Lien copié.')
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        setStatus('Partage annulé.')
        return
      }
      setLinkVisible(true)
      setStatus('Vous pouvez copier le lien ci-dessous.')
    }
  }

  const currentCard = card?.hasScores === showScores ? card : null
  let canShareCard = false
  if (currentCard && typeof navigator !== 'undefined') {
    try { canShareCard = Boolean(navigator.canShare?.({ files: [currentCard.file] })) } catch { /* Télécharger reste disponible. */ }
  }

  async function shareCard() {
    if (!currentCard || !canShareCard) return
    try {
      await navigator.share({ files: [currentCard.file] })
      setStatus('La carte a été remise au menu de partage.')
    } catch (error) {
      setStatus(error instanceof Error && error.name === 'AbortError'
        ? 'Partage annulé.'
        : 'Le partage de fichier a échoué. Vous pouvez télécharger la carte.')
    }
  }

  return (
    <section className="bfas-paper bfas-share" aria-labelledby="bfas-share-heading">
      <h2 id="bfas-share-heading">Partagez à votre façon</h2>
      <p>Le lien ouvre le test. La carte se crée sur cet appareil et vous choisissez si vos scores y figurent.</p>
      <div className="bfas-actions">
        <button type="button" className="bfas-primary" onClick={shareLink}>Partager le test</button>
        <button type="button" className="bfas-secondary" aria-expanded={cardOpen} aria-controls="bfas-card"
          onClick={() => { setCard(null); setCardOpen(!cardOpen); setShowScores(false); setStatus('') }}>
          {cardOpen ? 'Fermer l’aperçu' : 'Créer ma carte de profil'}
        </button>
      </div>
      {linkVisible && <label className="bfas-copy">Lien du test
        <input readOnly value={PUBLIC_TEST_URL} onFocus={event => event.currentTarget.select()} />
      </label>}
      <div id="bfas-card" hidden={!cardOpen}>
        <label className="bfas-toggle">
          <input type="checkbox" checked={showScores} onChange={event => {
            setCard(null)
            setStatus('')
            setShowScores(event.currentTarget.checked)
          }} />
          Afficher mes scores sur la carte
        </label>
        {currentCard && (
          <>
            <img className="bfas-card-preview" src={currentCard.url} width={1080} height={1350}
              alt={showScores ? 'Aperçu de la carte avec les scores affichés sur cette page' : 'Aperçu de la carte sans scores ni tracé personnel'} />
            <div className="bfas-actions">
              <a className="bfas-primary" download={currentCard.file.name} href={currentCard.url}
                onClick={() => analytics.emit({ name: 'bigfive_card_download' })}>Télécharger ma carte</a>
              {canShareCard && <button type="button" className="bfas-secondary" onClick={shareCard}>Partager la carte</button>}
            </div>
          </>
        )}
      </div>
      <p className="bfas-status" role="status">{status}</p>
    </section>
  )
}
