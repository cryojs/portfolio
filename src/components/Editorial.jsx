import { useEffect, useId, useRef } from 'react'
import { ChevronsRight, Globe } from 'lucide-react'
import { PyIndex } from './Code'
import usePictureFade from './usePictureFade'
import { GithubIcon, InstagramIcon, LinkedinIcon } from './Icons'

export function Star({ className = '', brand = false, ...props }) {
  const id = useId()
  return (
    <svg
      viewBox="0 0 200 200"
      fill="currentColor"
      className={`star ${className}`}
      aria-hidden="true"
      {...props}
    >
      {brand ? <>
        <defs>
          <clipPath id={`${id}-ring-front`}>
            <rect x="0" y="100" width="200" height="100" />
          </clipPath>
          <mask id={`${id}-star-core-cutout`} maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse">
            <rect width="200" height="200" fill="white" />
            <path d="M113 6Q114 78 188 88Q116 104 87 194Q91 121 12 112Q86 95 113 6Z" fill="black" transform="translate(100 100) scale(.40) translate(-100 -100)" />
          </mask>
        </defs>
        <ellipse cx="100" cy="100" rx="84" ry="51" transform="rotate(-26 100 100)" fill="none" stroke="#172ce8" strokeWidth="6" />
        <path className="star-core" d="M113 6Q114 78 188 88Q116 104 87 194Q91 121 12 112Q86 95 113 6Z" fill="none" transform="translate(100 100) scale(.41) translate(-100 -100)" />
        <path d="M113 6Q114 78 188 88Q116 104 87 194Q91 121 12 112Q86 95 113 6Z" mask={`url(#${id}-star-core-cutout)`} />
        <ellipse cx="100" cy="100" rx="84" ry="51" transform="rotate(-26 100 100)" fill="none" stroke="#172ce8" strokeWidth="6" clipPath={`url(#${id}-ring-front)`} />
      </> : <path d="M100 0L130 70L200 100L130 130L100 200L70 130L0 100L70 70Z" />}
    </svg>
  )
}

// Every photo stays mounted, so the next one can fade in over the last. Click the photo for the next, or pick a segment.
export function PhotoGallery({ photos }) {
  const { box, active, previous, show } = usePictureFade()
  const next = (active + 1) % photos.length
  return (
    <div className="photo-gallery">
      <div className="photo-frame" ref={box}>
        {photos.map((photo, index) => (
          <img
            key={photo.src}
            src={photo.src}
            alt={index === active ? photo.alt : ''}
            data-picture={index === active ? 'in' : index === previous ? 'out' : undefined}
            style={{ objectPosition: photo.position }}
            decoding="async"
          />
        ))}
        <button
          type="button"
          className="photo-next"
          onClick={() => show(next)}
          aria-label={`next photo, ${next + 1} of ${photos.length}`}
        />
      </div>
      <div className="photo-bar">
        <div className="photo-track scale-track" style={{ '--stops': photos.length, '--at': active }} role="group" aria-label="photos">
          {photos.map((photo, index) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => show(index)}
              aria-label={`photo ${index + 1}: ${photo.alt}`}
              aria-current={index === active ? 'true' : undefined}
            >
              <span style={{ '--i': index }} />
            </button>
          ))}
          <i style={{ '--i': photos.length }} />
        </div>
        <p className="photo-line">
          <PyIndex name="photos" index={active} />
          <span className="photo-place" aria-live="polite">{photos[active].place}</span>
        </p>
      </div>
    </div>
  )
}

export function ExternalLink({ href, children, className = '', ...props }) {
  return (
    <a
      className={`text-link ${className}`}
      href={href}
      target="_blank"
      rel="noreferrer"
      {...props}
    >
      {children}
      <span className="external-link-arrow" aria-hidden="true">↗</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

const brandLabels = {
  waterloo: 'W',
  readify: 'R',
  dmoj: 'D',
  leetcode: 'LC',
  github: null,
  linkedin: null,
  chrome: 'C',
  firefox: 'F',
}

const brandImages = {
  waterloo: '/logos/uw-transparent.webp',
  readify: '/logos/readify.png',
  posty: '/logos/posty.svg',
  dmoj: '/logos/dmoj.png',
  leetcode: '/logos/leetcode.png',
  github: '/logos/github.svg',
  linkedin: '/logos/linkedin.webp',
  chrome: '/logos/chrome-store.webp',
  firefox: '/logos/firefox.webp',
}

export function BrandMark({ brand }) {
  const Icon = { github: GithubIcon, linkedin: LinkedinIcon, instagram: InstagramIcon, web: Globe }[brand]
  const image = brandImages[brand]
  const className = `brand-mark brand-mark-${brand}${image ? ' brand-mark-image' : ''}`
  return <span className={className} aria-hidden="true">
    {image ? <img src={image} alt="" /> : Icon ? <Icon size={13} strokeWidth={2.2} /> : brandLabels[brand] || brand.slice(0, 1).toUpperCase()}
  </span>
}

export function LinkBadge({ href, brand, image, children, external = false, className = '', ...props }) {
  const badgeClassName = `link-badge${brand ? ` link-badge-${brand}` : ''}${className ? ` ${className}` : ''}`
  const mark = image
    ? <span className="brand-mark brand-mark-image" aria-hidden="true"><img src={image} alt="" /></span>
    : brand ? <BrandMark brand={brand} /> : null
  const content = <>{mark}{children}</>

  if (external) {
    return <ExternalLink href={href} className={badgeClassName} {...props}>{content}</ExternalLink>
  }

  return <a href={href} className={badgeClassName} {...props}>{content}</a>
}

export function PageIntro({ children, headingRef, lines }) {
  return (
    <div className="page-intro">
      <h1 tabIndex={-1} ref={headingRef}>
        {children}
      </h1>
      {lines && (
        <p className="intro-lines">
          {lines.map((line) => <span key={line}>{line}</span>)}
        </p>
      )}
    </div>
  )
}

const PULL_WHEEL = 480
const PULL_TOUCH = 140

// Scrolling on past the end lifts the page and fills the link, then follows
// it. Leftover momentum from arriving at the bottom only ever slows down, so
// it is told apart from a push: a fresh scroll, one that speeds up, or one
// that simply keeps going.
function usePull(ref, enabled) {
  useEffect(() => {
    const link = ref.current
    if (!enabled || !link) return undefined
    const root = document.documentElement
    let amount = 0
    let armed = false
    let done = false
    let lastWheel = performance.now()
    let lastDelta = 0
    let endedAt = 0
    let touchY = null
    let idle = 0
    const atEnd = () => window.innerHeight + window.scrollY >= root.scrollHeight - 2
    const set = (value) => {
      amount = Math.max(0, Math.min(1, value))
      root.style.setProperty('--pull', amount)
      link.dataset.pulling = amount > 0
    }
    const release = () => {
      armed = false
      if (amount) set(0)
    }
    const go = () => {
      if (done) return
      done = true
      link.click()
    }
    const wheel = (event) => {
      if (event.ctrlKey || done) return
      const now = event.timeStamp
      const delta = event.deltaMode === 1 ? event.deltaY * 33 : event.deltaY
      const gap = now - lastWheel
      const before = lastDelta
      lastWheel = now
      lastDelta = delta
      if (delta <= 0 || !atEnd()) {
        endedAt = 0
        release()
        return
      }
      endedAt ||= now
      const settled = now - endedAt
      armed ||=
        // Still slowing down means the same scroll, even if a frame stalled.
        gap > (delta < before ? 400 : 120) ||
        (settled > 120 && delta > before * 1.3 + 4) ||
        (settled > 350 && delta >= 20 && delta >= before)
      if (!armed) return
      set(amount + Math.min(delta, 120) / PULL_WHEEL)
      clearTimeout(idle)
      if (amount >= 1) go()
      else idle = setTimeout(release, 450)
    }
    const touchStart = (event) => {
      touchY = event.touches.length === 1 && atEnd() ? event.touches[0].clientY : null
    }
    const touchMove = (event) => {
      if (touchY !== null) set((touchY - event.touches[0].clientY) / PULL_TOUCH)
    }
    const touchEnd = () => {
      if (touchY === null) return
      touchY = null
      if (amount >= 1) go()
      else release()
    }
    const options = { passive: true }
    window.addEventListener('wheel', wheel, options)
    window.addEventListener('touchstart', touchStart, options)
    window.addEventListener('touchmove', touchMove, options)
    window.addEventListener('touchend', touchEnd, options)
    window.addEventListener('touchcancel', release, options)
    return () => {
      clearTimeout(idle)
      root.style.removeProperty('--pull')
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('touchstart', touchStart)
      window.removeEventListener('touchmove', touchMove)
      window.removeEventListener('touchend', touchEnd)
      window.removeEventListener('touchcancel', release)
    }
  }, [ref, enabled])
}

// The way on to the next page. Click it, or keep scrolling.
export function NextPage({ href, name, kicker = 'next page:', pull = true }) {
  const ref = useRef(null)
  usePull(ref, pull)
  return (
    <a className="next-page" href={href} ref={ref}>
      <span className="next-page-kicker">{kicker}</span>
      <span className="next-page-tail">
        {name}
        <ChevronsRight className="next-page-chevron" aria-hidden="true" size={34} strokeWidth={2} />
      </span>
    </a>
  )
}
