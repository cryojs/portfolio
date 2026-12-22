import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { chapters, legacyPath, pageTitles, pathFor, resolveRoute } from './data/chapters'
import { profile } from './data/portfolio'
import { BrandMark, Star } from './components/Editorial'
import GravityGrid from './components/GravityGrid'
import About from './pages/About'
import Work from './pages/Work'
import Projects from './pages/Projects'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'
import './pages/InnerPages.css'
import CustomCursor from './components/CustomCursor'

const readRoute = () => {
  const moved = legacyPath(window.location.pathname, window.location.hash)
  if (moved) window.history.replaceState(window.history.state, '', moved)
  const { pathname, hash } = window.location
  return { ...resolveRoute(pathname, hash), path: pathname + hash }
}
const pages = {
  about: About,
  work: Work,
  projects: Projects,
  contact: Contact,
  notfound: NotFound,
}

// Moves on to the next page as if it sat right below this one: the old view
// slides up and out while the new one follows it in. The header stays put.
async function advance(link, go) {
  if (link.dataset.going) return
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || still) return go()
  const root = document.documentElement
  // Momentum left over from the pull shouldn't scroll the page arriving.
  const hold = (event) => event.preventDefault()
  window.addEventListener('wheel', hold, { passive: false })
  // Let the link fill all the way before anything moves.
  link.dataset.going = 'true'
  await Promise.race([
    Promise.allSettled(
      link
        .getAnimations({ subtree: true })
        .filter((item) => item.effect.pseudoElement === '::before')
        .map((item) => item.finished),
    ),
    new Promise((resolve) => setTimeout(resolve, 400)),
  ])
  if (!link.isConnected) return window.removeEventListener('wheel', hold)
  root.classList.add('is-advancing')
  const end = () => {
    window.removeEventListener('wheel', hold)
    root.classList.remove('is-advancing')
  }
  document.startViewTransition(() => flushSync(() => go(true))).finished.then(end, end)
}

export default function App() {
  const [route, setRoute] = useState(readRoute)
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('portfolio-theme')
      return saved === 'light' ? 'light' : 'dark'
    } catch {
      return 'dark'
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem('portfolio-theme', theme)
    } catch {
      /* Storage may be disabled. */
    }
    document.documentElement.style.colorScheme =
      theme === 'light' ? 'light' : 'dark'
  }, [theme])
  const headingRef = useRef(null)
  const navRef = useRef(null)
  const routeRef = useRef(route)
  const lastPlacedPath = useRef(route.path)

  useEffect(() => {
    const sync = (event) => {
      const next = readRoute()
      if (next.path === routeRef.current.path) return
      next.slid = Boolean(event.detail?.slid)
      next.restoreY = window.history.state?.portfolio?.scrollY
      routeRef.current = next
      setRoute(next)
    }
    const oldRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    window.addEventListener('portfolio:navigate', sync)
    return () => {
      window.history.scrollRestoration = oldRestoration
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('portfolio:navigate', sync)
    }
  }, [])

  useLayoutEffect(() => {
    document.title = pageTitles[route.page]
    const target = route.anchor ? document.getElementById(route.anchor) : null
    const focusTarget = target?.querySelector('h2, h3') || headingRef.current
    if (
      focusTarget &&
      (lastPlacedPath.current !== route.path || route.anchor)
    ) {
      focusTarget.setAttribute('tabindex', '-1')
      focusTarget.focus({ preventScroll: true })
    }
    const place = () => {
      if (typeof route.restoreY === 'number')
        window.scrollTo({ top: route.restoreY, behavior: 'instant' })
      else if (target)
        target.scrollIntoView({ block: 'start', behavior: 'instant' })
      else window.scrollTo({ top: 0, behavior: 'instant' })
    }
    place()
    const frame = requestAnimationFrame(place)
    lastPlacedPath.current = route.path
    return () => cancelAnimationFrame(frame)
  }, [route])

  useLayoutEffect(() => {
    const nav = navRef.current
    if (!nav) return undefined

    let frame = 0
    const updateIndicator = () => {
      const active = nav.querySelector('a[aria-current="page"]')
      if (!active) {
        // Keep the marker mounted so leaving a page contracts into a slanted
        // stroke instead of fading away and then reappearing on the next page.
        nav.style.setProperty('--nav-selection-width', '0px')
        nav.style.setProperty('--nav-selection-opacity', '1')
        return
      }
      const navRect = nav.getBoundingClientRect()
      const activeRect = active.getBoundingClientRect()
      nav.style.setProperty(
        '--nav-selection-left',
        `${activeRect.left - navRect.left}px`,
      )
      nav.style.setProperty('--nav-selection-width', `${activeRect.width}px`)
      nav.style.setProperty('--nav-selection-opacity', '1')
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(updateIndicator)
    }

    schedule()
    window.addEventListener('resize', schedule)
    document.fonts?.ready.then(schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', schedule)
    }
  }, [route.page])

  function navigate(event) {
    const link = event.target.closest('a')
    if (
      !link ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return
    const href = link.getAttribute('href')
    if (href === '#content') {
      event.preventDefault()
      headingRef.current?.focus()
      return
    }
    if (!href?.startsWith('/') || link.target) return
    event.preventDefault()
    if (href === window.location.pathname + window.location.hash) return
    const go = (slid = false) => {
      window.history.replaceState(
        { ...window.history.state, portfolio: { scrollY: window.scrollY } },
        '',
      )
      window.history.pushState({ portfolio: {} }, '', href)
      window.dispatchEvent(new CustomEvent('portfolio:navigate', { detail: { slid } }))
    }
    if (link.matches('.next-page')) advance(link, go)
    else go()
  }

  const Page = pages[route.page]
  const light = theme === 'light'
  return (
    <div
      className={`site ${light ? 'theme-paper' : 'theme-dark'} route-${route.page}`}
      onClickCapture={navigate}
    >
      <CustomCursor />
      <a className="skip-link" href="#content">
        skip to content
      </a>
      <header className="site-header">
        <a href="/" className="wordmark" aria-label="Jason Sun · home">
          <Star brand />
          <span>jason sun</span>
        </a>
        <nav ref={navRef} aria-label="Main navigation">
          <span
            className="nav-selection"
            data-active={route.page !== 'notfound'}
            aria-hidden="true"
          />
          {chapters.map((item) => (
            <a
              key={item.id}
              href={pathFor(item.id)}
              aria-current={route.page === item.id ? 'page' : undefined}
            >
              {item.label.toLowerCase()}
            </a>
          ))}
        </nav>
        <div className="header-controls">
          <button
            className="theme-toggle"
            onClick={() => setTheme(light ? 'dark' : 'light')}
            aria-label={`${light ? 'light' : 'dark'} theme`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {light ? (
                <>
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2V4M12 20V22M2 12H4M20 12H22M4.9 4.9L6.3 6.3M17.7 17.7L19.1 19.1M4.9 19.1L6.3 17.7M17.7 6.3L19.1 4.9" />
                </>
              ) : (
                <path d="M20.3 14.2A8.5 8.5 0 0 1 9.8 3.7A8.5 8.5 0 1 0 20.3 14.2Z" />
              )}
            </svg>
          </button>
        </div>
      </header>
      <GravityGrid page={route.page} light={light} />
      <main id="content" key={route.page} className={`page page-${route.page} ${route.slid ? 'has-slid' : ''}`}>
        <Page headingRef={headingRef} anchor={route.anchor} />
      </main>
      <footer className={`site-footer ${route.slid ? 'has-slid' : ''}`} key={`footer-${route.page}`}>
        <span className="site-footer-copy">© {new Date().getFullYear()} jason sun</span>
        <span className="site-footer-links">
          <a href={profile.links.linkedin} target="_blank" rel="noreferrer">
            <BrandMark brand="linkedin" /> linkedin ↗
          </a>
          <a href={profile.links.github} target="_blank" rel="noreferrer">
            <BrandMark brand="github" /> github ↗
          </a>
        </span>
      </footer>
    </div>
  )
}
