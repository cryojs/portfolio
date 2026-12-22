import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { chapters, pageTitles, pathFor } from './src/data/chapters.js'
import { projects, smallProjects } from './src/data/portfolio.js'

const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Writes an HTML file per route, so every URL loads directly on static hosting
// and carries its own link preview. 404.html is what the host serves otherwise.
function staticRoutes() {
  let origin
  const pages = [
    // /about keeps a file so old links load; the app moves them to the root.
    ...chapters.map(({ id, subtitle }) => ({ path: id, address: pathFor(id), title: pageTitles[id], description: `${subtitle}.` })),
    ...[...projects, ...smallProjects].map((item) => ({
      path: `projects/${item.id}`,
      address: `/projects/${item.id}`,
      title: `${item.title} · jason sun`,
      description: item.description,
      preview: item.preview,
    })),
  ]
  const render = (html, { address, title, description, preview }) => {
    const set = (source, attribute, value) =>
      source.replace(new RegExp(`(<meta ${attribute} content=")[^"]*`), (_, start) => start + escape(value))
    let page = html.replace(/<title>.*<\/title>/, `<title>${escape(title)}</title>`)
    page = page.replace(/(<link rel="canonical" href=")[^"]*/, (_, start) => `${start}${origin}${address}`)
    page = set(page, 'name="description"', description)
    page = set(page, 'property="og:title"', title)
    page = set(page, 'property="og:description"', description)
    page = set(page, 'property="og:url"', `${origin}${address}`)
    if (preview) {
      page = set(page, 'property="og:image"', origin + preview.src)
      page = set(page, 'property="og:image:width"', String(preview.width))
      page = set(page, 'property="og:image:height"', String(preview.height))
      page = set(page, 'property="og:image:alt"', preview.alt)
    }
    return page
  }
  return {
    name: 'static-routes',
    apply: 'build',
    enforce: 'post',
    configResolved(config) {
      origin = config.env.VITE_SITE_URL
    },
    generateBundle(_, bundle) {
      const html = String(bundle['index.html'].source)
      for (const page of pages)
        this.emitFile({ type: 'asset', fileName: `${page.path}/index.html`, source: render(html, page) })
      this.emitFile({
        type: 'asset',
        fileName: '404.html',
        source: html
          .replace(/<title>.*<\/title>/, `<title>${pageTitles.notfound}</title>`)
          .replace(/\s*<link rel="canonical"[^>]*>/, ''),
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), staticRoutes()],
})
