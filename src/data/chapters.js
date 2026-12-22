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

// Titles shown in the browser tab for each page.
export const pageTitles = {
  home: 'jason sun · developer & cs student',
  about: 'about · jason sun',
  work: 'work · jason sun',
  projects: 'projects · jason sun',
  contact: 'contact · jason sun',
  notfound: 'not found · jason sun',
}

const aboutAnchors = ['currently', 'skills', 'education']

// '/projects/posty' → { page: 'projects', anchor: 'project-posty' }
export function resolveRoute(pathname = '/', hash = '') {
  const [page = 'home', item, ...rest] = pathname.split('/').filter(Boolean)
  const known = page === 'home' || chapters.some(({ id }) => id === page)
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

// The site used to route on the hash. Returns the real path for an old
// '#projects/posty' style link, or null when the hash isn't one.
export function legacyPath(hash = '') {
  const value = hash.replace(/^#\/?/, '')
  if (['home', 'intro'].includes(value)) return '/'
  if (['experience', 'log'].includes(value)) return '/work'
  if (aboutAnchors.includes(value)) return `/about#${value}`
  const { page } = resolveRoute(`/${value}`)
  return value && page !== 'home' && page !== 'notfound' ? `/${value}` : null
}
