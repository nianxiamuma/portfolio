import { useEffect, useRef, useState } from 'react'
import { MoveRight } from 'lucide-react'
import { FALCONS } from '../data/homage'
import './falcons.css'

const { members, photos } = FALCONS

function Lineup({ hidden }) {
  const [active, setActive] = useState(null)
  const touch = useRef(false)
  useEffect(() => {
    const clear = e => {
      if (!e.target.closest('.fc-player')) setActive(null)
    }
    document.addEventListener('pointerdown', clear)
    return () => document.removeEventListener('pointerdown', clear)
  }, [])
  return (
    <div className="fc-front" inert={hidden ? '' : undefined} aria-hidden={hidden}>
      {members.map(({ name, fullName, src }) => (
        <button type="button" className="fc-player" key={name} aria-label={name + ' · ' + fullName}
          onPointerEnter={e => {
            touch.current = e.pointerType !== 'mouse'
            if (!touch.current) setActive(name)
          }}
          onPointerLeave={e => {
            if (e.pointerType === 'mouse') setActive(current => current === name ? null : current)
          }}
          onFocus={e => { if (e.target.matches(':focus-visible')) setActive(name) }}
          onBlur={() => setActive(current => current === name ? null : current)}
          onClick={e => {
            if (touch.current && e.detail) setActive(current => current === name ? null : name)
            else setActive(name)
          }}>
          <picture>
            {name === 'NiKo' && <source media="(max-width: 700px)" srcSet={src.replace('niko.webp', 'niko-mobile.webp')} />}
            <img loading="lazy" src={src} alt="" width="1200" height="750" />
          </picture>
          <span hidden={active !== name} translate="no">{name}</span>
        </button>
      ))}
    </div>
  )
}

function Gallery({ hidden }) {
  const [order, setOrder] = useState(photos)
  const start = useRef(null)
  const main = order[0]

  function swap(photo) {
    setOrder(items => items.map(item => item === photo ? items[0] : item === items[0] ? photo : item))
  }

  function swipe(e) {
    if (!start.current) return
    const dx = e.changedTouches[0].clientX - start.current.clientX
    const dy = e.changedTouches[0].clientY - start.current.clientY
    start.current = null
    if (Math.abs(dx) > Math.max(36, Math.abs(dy))) {
      swap(photos[(photos.indexOf(main) + (dx < 0 ? 1 : -1) + photos.length) % photos.length])
    }
  }

  return (
    <div className="fc-back" inert={hidden ? '' : undefined} aria-hidden={hidden}>
      <div className="fc-main" aria-live="polite"
        onTouchStart={e => { start.current = e.touches.length === 1 ? e.touches[0] : null }}
        onTouchEnd={swipe} onTouchCancel={() => { start.current = null }}>
        <img className="fc-haze" alt="" src={main.thumb} width="720" height="480" loading="lazy" />
        <img className="fc-photo" alt={main.alt} src={main.src} width="1600" height="1066" loading="lazy" />
      </div>
      <div className="fc-grid">
        {order.slice(1).map((photo, slot) => (
          <button type="button" key={slot} aria-label={'查看' + photo.alt} onClick={() => swap(photo)}>
            <img alt="" src={photo.thumb} width="720" height="480" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  )
}

export default function FalconsCard() {
  const [back, setBack] = useState(false)
  const unlockAt = useRef(0)
  function flip() {
    if (performance.now() < unlockAt.current) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    unlockAt.current = performance.now() + (reduced ? 160 : 360)
    setBack(value => !value)
  }

  return (
    <section id="homage-falcons" className="archive-homage fc" aria-labelledby="fc-title">
      <header>
        <div>
          <p>{FALCONS.eyebrow}</p>
          <h2 id="fc-title">{FALCONS.title}</h2>
        </div>
      </header>
      <div className="fc-card" data-back={back}>
        <Lineup hidden={back} />
        <Gallery hidden={!back} />
      </div>
      <div className="fc-actions">
        <button type="button" onClick={flip} onKeyDown={e => { if (e.repeat) e.preventDefault() }}>
          <MoveRight size={32} strokeWidth={1} aria-hidden="true" />
          {back ? '返回阵容' : '夺冠影像'}
        </button>
      </div>
    </section>
  )
}
