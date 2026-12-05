import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { DOMAINS } from '../data/bfas40Questions'
import { EDITORIAL } from '../data/bfas40Editorial'
import { radarPoint, type DomainScores } from '../lib/bfas40'

const CENTER = { x: 150, y: 138 }
const RADIUS = 88
const LABEL_RADIUS = 109
const REVEAL_DURATION_MS = 2100
const MOTION = '(prefers-reduced-motion: reduce)'

function point(index: number, score: number, radius = RADIUS) {
  return radarPoint(index, score, CENTER.x, CENTER.y, radius)
}

function polygon(points: ReturnType<typeof point>[]) {
  return points.map(({ x, y }) => x.toFixed(3) + ',' + y.toFixed(3)).join(' ')
}

export default function Bfas40Radar({ scores, animate = false }: { scores: DomainScores; animate?: boolean }) {
  const [state, setState] = useState<'waiting' | 'playing' | 'complete'>(animate ? 'waiting' : 'complete')
  const [reducedMotion, setReducedMotion] = useState(false)
  const plot = useRef<SVGSVGElement>(null)
  const panel = useRef<HTMLElement>(null)
  const revealing = state === 'playing'
  const points = DOMAINS.map((key, index) => point(index, scores[key]))
  const shape = polygon(points)

  useEffect(() => {
    if (!animate) return
    const media = window.matchMedia(MOTION)
    function updateMotion() {
      setReducedMotion(media.matches)
      if (media.matches) setState('complete')
    }
    updateMotion()
    media.addEventListener('change', updateMotion)
    return () => media.removeEventListener('change', updateMotion)
  }, [animate])

  useEffect(() => {
    if (state !== 'waiting' || window.matchMedia(MOTION).matches) return
    if (!plot.current || !('IntersectionObserver' in window)) {
      setState('complete')
      return
    }

    const visibilityThreshold = 0.65
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < visibilityThreshold) return
      observer.disconnect()
      setState(current => current === 'waiting' ? 'playing' : current)
    }, { threshold: visibilityThreshold })
    observer.observe(plot.current)
    return () => observer.disconnect()
  }, [state])

  useEffect(() => {
    if (!revealing) return
    const timer = window.setTimeout(() => setState('complete'), REVEAL_DURATION_MS)
    return () => window.clearTimeout(timer)
  }, [revealing])

  function toggleAnimation() {
    if (state === 'complete') {
      setState('waiting')
      panel.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    } else {
      setState('complete')
    }
  }

  return (
    <section ref={panel} className={'bfas-paper bfas-radar' + (revealing ? ' bfas-revealing' : '')}
      data-radar-state={state} data-revealing={revealing}>
      <div className="bfas-radar-head">
        <h2>Les cinq dimensions</h2>
        {animate && !reducedMotion && (
          <button type="button" className="bfas-text-button bfas-radar-control" onClick={toggleAnimation}>
            {state === 'complete' ? 'Revoir l’animation' : 'Passer l’animation'}
          </button>
        )}
      </div>
      <svg ref={plot} className="bfas-plot" viewBox="0 0 300 255" aria-hidden="true" focusable="false">
        {[25, 50, 75, 100].map(level => (
          <polygon key={level} className="bfas-gridline" points={polygon(DOMAINS.map((_, i) => point(i, level)))} />
        ))}
        {DOMAINS.map((axis, i) => {
          const end = point(i, 100)
          const label = point(i, 100, LABEL_RADIUS)
          return <g key={axis}>
            <line className="bfas-gridline" x1={CENTER.x} y1={CENTER.y} x2={end.x} y2={end.y} />
            <text className="bfas-axis" x={label.x} y={label.y} dominantBaseline="middle" textAnchor="middle">{axis}</text>
          </g>
        })}
        <polygon className="bfas-area" points={shape} />
        <path className="bfas-outline" pathLength={1} d={'M' + shape.replace(/ /g, ' L') + ' Z'} />
        {points.map(({ x, y }, i) => (
          <g key={DOMAINS[i]} transform={'translate(' + x + ' ' + y + ')'}>
            <circle className="bfas-dot" r="4.3" style={{
              '--delay': 200 + i * 200 + 'ms',
              '--from-x': CENTER.x - x + 'px',
              '--from-y': CENTER.y - y + 'px',
            } as CSSProperties} />
          </g>
        ))}
      </svg>
      <ul className="bfas-axis-list" aria-label="Scores des cinq dimensions">
        {DOMAINS.map((axis, i) => (
          <li key={axis} style={{ '--delay': 200 + i * 200 + 'ms' } as CSSProperties}>
            <span className="bfas-axis-key" aria-hidden="true">{axis}</span>
            <span>{EDITORIAL[axis].name}</span>
            <strong><span className="sr-only">{Math.round(scores[axis])} sur 100</span>
              <span className="bfas-axis-score" aria-hidden="true">{Math.round(scores[axis])}<small>/100</small></span>
            </strong>
          </li>
        ))}
      </ul>
    </section>
  )
}
