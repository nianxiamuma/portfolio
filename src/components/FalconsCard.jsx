import { useEffect, useRef, useState } from 'react'
import { createMist, smooth } from './falconsMist'
import { FALCONS } from '../data/homage'
import './falcons.css'

const { members, photos } = FALCONS
const base = import.meta.env.BASE_URL + 'homage/falcons/'

function Lineup() {
  const [active, setActive] = useState(null)
  const touch = useRef(false)
  useEffect(() => {
    const clear = e => {
      if (!e.target.closest('.player')) setActive(null)
    }
    document.addEventListener('pointerdown', clear)
    return () => document.removeEventListener('pointerdown', clear)
  }, [])
  return (
    <div className="lineup">
      {members.map(({ name, fullName, src }) => (
        <button type="button" className="player" aria-pressed={active === name} key={name} aria-label={name + ' · ' + fullName}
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
          <img loading="lazy" src={src} alt="" width="1200" height="750" />
          <span hidden={active !== name} translate="no">{name}</span>
        </button>
      ))}
    </div>
  )
}

function Gallery() {
  const [main, swap] = useState(photos[0])
  const start = useRef(null)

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
    <div className="album">
      <img className="feature" alt={main.alt} src={main.src} loading="eager"
        onTouchStart={e => { start.current = e.touches.length === 1 ? e.touches[0] : null }}
        onTouchEnd={swipe} onTouchCancel={() => { start.current = null }} />
      <nav aria-label="相册">
        {photos.map(photo => (
          <button type="button" key={photo.id} aria-pressed={main === photo} aria-label={'查看' + photo.alt} onClick={() => swap(photo)}>
            <img alt="" src={photo.thumb} loading="lazy" width="720" height="480" />
          </button>
        ))}
      </nav>
    </div>
  )
}

export default function FalconsCard() {
  const [back, setBack] = useState(false)
  const [moving, setMoving] = useState(false)
  const stage = useRef(null)
  const canvas = useRef(null)
  const mist = useRef(null)
  const animation = useRef(0)
  const locked = useRef(false)

  useEffect(() => {
    const unlock = () => { locked.current = false }
    const timer = setTimeout(unlock, 160)
    return () => clearTimeout(timer)
  }, [back])

  useEffect(() => () => cancelAnimationFrame(animation.current), [])

  function flip() {
    if (locked.current) return
    locked.current = true
    const finish = () => {
      setBack(!back)
      setMoving(false)
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.CanvasRenderingContext2D) {
      finish()
      return
    }
    const effect = mist.current ??= createMist(stage.current, canvas.current)
    effect.prepareMist()
    effect.prepareStill()
    setMoving(true)
    const start = performance.now()
    function tick(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 1700))
      if (t === 1) {
        finish()
        return
      }
      const eased = t * .65 + smooth(t) * .35
      effect.drawMist(back ? 1 - eased : eased)
      animation.current = requestAnimationFrame(tick)
    }
    tick(start)
  }

  return (
    <section id="homage-falcons" ref={stage} className={['fc', back && 'show-back', moving && 'moving'].filter(Boolean).join(' ')} aria-labelledby="fc-title">
      <h2 id="fc-title" className="headline"><span>Champion</span><small>{FALCONS.title}</small></h2>
      <div className="scene front" aria-hidden={back || moving} inert={back || moving ? '' : undefined}>
        <img className="wall" src={base + 'arena.avif'} alt="" loading="lazy" />
        <Lineup />
      </div>
      <div className="scene rear" aria-hidden={!back || moving} inert={!back || moving ? '' : undefined}>
        <img className="wall" src={base + 'trophy.avif'} alt="" loading="eager" />
        <Gallery />
      </div>
      <canvas ref={canvas} hidden={!moving} aria-hidden="true" />
      <button className="fc-switch" type="button" aria-label={back ? "返回阵容" : "夺冠影像"} aria-pressed={back} onClick={flip}
        onKeyDown={e => { if (e.repeat) e.preventDefault() }}>
        {back ? '←　返回阵容' : '夺冠影像　→'}
      </button>
    </section>
  )
}
