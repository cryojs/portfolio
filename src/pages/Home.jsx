import { useEffect, useLayoutEffect, useRef } from 'react'
import { PhotoStack } from '../components/Editorial'
import GlassField from '../components/GlassField'
import HomeStar from '../components/HomeStar'
import Silhouette from '../components/Silhouette'
import StarGlow from '../components/StarGlow'
import { DEPTH } from '../components/depth'
import { photographGroups } from '../data/editorial'
import './Home.css'

const ORBIT_ORDER = ['about', 'work', 'photo-right', 'contact', 'projects', 'photo-left']
const RIDE_MS = 720
const riseFrames = [
  { offset: 0, translate: '0px 16px', scale: '0.96', opacity: 0, filter: 'blur(2px)' },
  { offset: 0.6, opacity: 1 },
  { offset: 1, translate: '0px 0px', scale: '1', opacity: 1, filter: 'blur(0px)' },
]

function rideFrames(phi) {
  return [
    { offset: 0, '--phi': `${phi - 22}deg`, opacity: 0, scale: '0.94', filter: 'blur(2px)' },
    { offset: 0.45, opacity: 1 },
    { offset: 1, '--phi': `${phi}deg`, opacity: 1, scale: '1', filter: 'blur(0px)' },
  ]
}

export default function Home({ headingRef }) {
  const sceneRef = useRef(null)
  const motionRef = useRef({ x: 0, y: 0 })

  useLayoutEffect(() => {
    const scene = sceneRef.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduced.matches) return undefined
    const hasRing = window.matchMedia('(min-width: 901px)').matches
    scene.classList.add('is-entering')
    const objects = ORBIT_ORDER.map((slot) => scene.querySelector(`[data-slot="${slot}"]`))
      .filter((node) => node && getComputedStyle(node).display !== 'none')
    const animations = objects.map((node, index) => {
      const phi = parseFloat(getComputedStyle(node).getPropertyValue('--phi')) || 0
      return node.animate(hasRing ? rideFrames(phi) : riseFrames, {
        duration: RIDE_MS, delay: 180 + index * 70,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards',
      })
    })
    const finish = () => {
      animations.forEach((animation) => animation.cancel())
      scene.classList.remove('is-entering')
    }
    const done = setTimeout(finish, 180 + (objects.length - 1) * 70 + RIDE_MS)
    const onPreference = () => { if (reduced.matches) finish() }
    reduced.addEventListener('change', onPreference)
    return () => {
      clearTimeout(done)
      reduced.removeEventListener('change', onPreference)
      finish()
    }
  }, [])

  useEffect(() => {
    const scene = sceneRef.current
    const plane = scene.querySelector('.world-objects .orbit-plane')
    const title = scene.querySelector('.home-title')
    // Background layers ride at their own depths; the flare rides with the name.
    const layers = [...scene.querySelectorAll('.star-glow [data-depth]')].map((node) => [node, DEPTH[node.dataset.depth]])
    // Nearer shards slide further and turn toward the pointer.
    const shards = [...scene.querySelectorAll('.glass-shard')].map((node) => {
      const field = node.classList.contains('field-shard')
      return [node, parseFloat(node.style.getPropertyValue('--depth')) || 0, field ? 900 : 420, field ? 36 : 50]
    })
    const canMove = window.matchMedia('(min-width: 901px) and (hover: hover) and (prefers-reduced-motion: no-preference)')
    const target = { x: 0, y: 0 }
    let rect = scene.getBoundingClientRect()
    let frame = 0
    let last = 0

    // A short, frame-rate-independent response. Every depth layer and shard
    // gets its own compositor transform, written straight to the element so
    // nothing else in the scene restyles. No layout reads on pointer events.
    const tick = (now) => {
      const dt = last ? Math.min(now - last, 40) : 16
      last = now
      const ease = 1 - Math.exp(-dt / 70)
      const current = motionRef.current
      current.x += (target.x - current.x) * ease
      current.y += (target.y - current.y) * ease
      const { x, y } = current
      plane.style.transform = `translate3d(${-x * DEPTH.plane}px, ${-y * DEPTH.plane * 0.6}px, 0) rotateY(${x * DEPTH.planeTurn}deg) rotateX(calc(var(--tilt) + ${-y * DEPTH.planeTilt}deg))`
      title.style.transform = `translate3d(${-x * DEPTH.title}px, ${-y * DEPTH.title * 0.6}px, 0)`
      for (const [node, depth] of layers) {
        node.style.transform = `translate3d(${-x * depth}px, ${-y * depth * 0.6}px, 0)`
      }
      for (const [node, depth, lens, turn] of shards) {
        node.style.transform = `perspective(${lens}px) translate3d(${-x * depth}px, ${-y * depth * 0.6}px, 0) rotateY(${x * turn}deg) rotateX(${-y * turn}deg)`
      }
      if (Math.abs(target.x - current.x) > 0.0005 || Math.abs(target.y - current.y) > 0.0005) {
        frame = requestAnimationFrame(tick)
      } else {
        frame = 0
        last = 0
      }
    }
    const wake = () => { if (!frame && !document.hidden) frame = requestAnimationFrame(tick) }
    const move = (event) => {
      if (!canMove.matches || event.pointerType === 'touch') return
      target.x = Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5))
      target.y = Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5))
      wake()
    }
    const leave = () => {
      target.x = 0
      target.y = 0
      if (canMove.matches) wake()
    }
    const reset = () => {
      cancelAnimationFrame(frame)
      frame = 0
      last = 0
      target.x = target.y = 0
      motionRef.current.x = motionRef.current.y = 0
      plane.style.removeProperty('transform')
      title.style.removeProperty('transform')
      for (const [node] of [...layers, ...shards]) node.style.removeProperty('transform')
    }
    const measure = () => { rect = scene.getBoundingClientRect() }
    const observer = new ResizeObserver(measure)
    observer.observe(scene)
    scene.addEventListener('pointermove', move, { passive: true })
    scene.addEventListener('pointerleave', leave)
    window.addEventListener('scroll', measure, { passive: true })
    canMove.addEventListener('change', reset)
    document.addEventListener('visibilitychange', reset)
    return () => {
      reset()
      observer.disconnect()
      scene.removeEventListener('pointermove', move)
      scene.removeEventListener('pointerleave', leave)
      window.removeEventListener('scroll', measure)
      canMove.removeEventListener('change', reset)
      document.removeEventListener('visibilitychange', reset)
    }
  }, [])

  return (
    <section ref={sceneRef} className="home-scene">
      <StarGlow motionRef={motionRef} />

      <div className="home-title">
        <HomeStar />
        <p className="greeting">hi! i’m</p>
        <h1 ref={headingRef} tabIndex={-1}>
          <span className="name-highlight"><span className="name-word">jason</span></span>{' '}
          <em><span className="name-word">sun</span></em>
          <span className="title-period">.</span>
        </h1>
        <div className="home-introduction">
          <p>
            <span>computer science @ uwaterloo.</span>
            <span>combining code with curiosity</span>
          </p>
        </div>
      </div>

      <div className="home-world world-objects">
        <div className="orbit-plane">
          <a href="/about" data-slot="about" className="scene-object slot-about about-object" aria-label="about · the person behind the screen">
            {/* The portrait set in a block of glass, like the other links are
                glass, so it reads as a way in rather than a gallery photo. */}
            <span className="about-glass">
              <PhotoStack photos={photographGroups.spain} className="about-photo-stack" />
            </span>
            <span className="object-label"><i aria-hidden="true">01</i>about <span>↗</span></span>
          </a>
          <a href="/work" data-slot="work" className="scene-object slot-work work-object" aria-label="work · my experience">
            <span className="object-art">
              <Silhouette kind="bear" finish="glass" />
            </span>
            <span className="object-label"><i aria-hidden="true">02</i>work <span>↗</span></span>
          </a>
          <a href="/projects" data-slot="projects" className="scene-object slot-projects projects-object" aria-label="projects · what i've built">
            <span className="object-art">
              <Silhouette kind="quill" finish="glass" />
            </span>
            <span className="object-label"><i aria-hidden="true">03</i>projects <span>↗</span></span>
          </a>
          <a href="/contact" data-slot="contact" className="scene-object slot-contact contact-object" aria-label="contact · get in touch">
            <span className="object-art">
              <Silhouette kind="letter" finish="glass" />
            </span>
            <span className="object-label"><i aria-hidden="true">04</i>contact <span>↗</span></span>
          </a>
          <div data-slot="photo-right" className="scene-object slot-photo-right scene-photo" aria-label="a set of Spain and Toronto photographs">
            <PhotoStack photos={photographGroups.toronto} className="toronto-photo-stack" />
          </div>
          <div data-slot="photo-left" className="scene-object slot-photo-left scene-photo scene-photo-secondary" aria-label="a group of travel photographs">
            <PhotoStack photos={photographGroups.travel} className="travel-photo-stack" />
          </div>
        </div>
      </div>

      <GlassField />
    </section>
  )
}
