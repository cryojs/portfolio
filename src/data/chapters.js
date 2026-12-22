export const chapters = [
  {
    id: 'about',
    label: 'about',
    index: '01',
    subtitle: 'The person behind the screen',
  },
  {
    id: 'work',
    label: 'work',
    index: '02',
    subtitle: 'Learning alongside others',
  },
  {
    id: 'projects',
    label: 'projects',
    index: '03',
    subtitle: 'Ideas made tangible',
  },
  {
    id: 'contact',
    label: 'contact',
    index: '04',
    subtitle: 'Start a conversation',
  },
]

// About is the front page, so it lives at the root.
export const pathFor = (id) => (id === 'about' ? '/' : `/${id}`)

// Titles shown in the browser tab for each page.
export const pageTitles = {
  about: 'jason sun · developer & cs student',
  work: 'work · jason sun',
  projects: 'projects · jason sun',
  contact: 'contact · jason sun',
  notfound: 'not found · jason sun',
}

const aboutAnchors = ['currently', 'skills', 'education']

// '/projects/posty' → { page: 'projects', anchor: 'project-posty' }
export function resolveRoute(pathname = '/', hash = '') {
  const [page = 'about', item, ...rest] = pathname.split('/').filter(Boolean)
  const known = chapters.some(({ id }) => id === page)
  if (!known || rest.length) return { page: 'notfound', anchor: null }
  if (item) {
    if (page === 'work') return { page, anchor: `work-${item}` }
    if (page === 'projects') return { page, anchor: `project-${item}` }
    return { page: 'notfound', anchor: null }
  }
  const section = hash.replace('#', '')
  return {
    page,
    anchor: page === 'about' && aboutAnchors.includes(section) ? section : null,
  }
}

// The site used to route on the hash, and about used to have its own page.
// Returns the current address for an old link, or null when there is none.
export function legacyPath(pathname = '/', hash = '') {
  if (/^\/about\/?$/.test(pathname)) return `/${hash}`
  if (pathname !== '/') return null
  const value = hash.replace(/^#\/?/, '')
  if (['home', 'intro', 'about'].includes(value)) return '/'
  if (['experience', 'log'].includes(value)) return '/work'
  const { page } = resolveRoute(`/${value}`)
  return value && !['about', 'notfound'].includes(page) ? `/${value}` : null
}
