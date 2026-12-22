import test from 'node:test'
import assert from 'node:assert/strict'
import { chapters, legacyPath, pageTitles, resolveRoute } from '../src/data/chapters.js'

test('all four destinations resolve as independent pages', () => {
  assert.deepEqual(
    chapters.map((item) => item.id),
    ['about', 'work', 'projects', 'contact'],
  )
  for (const { id } of chapters)
    for (const path of [`/${id}`, `/${id}/`])
      assert.deepEqual(resolveRoute(path), { page: id, anchor: null })
})
test('project and work paths point at their entry', () => {
  for (const project of ['posty', 'friction', 'readify', 'refrain', 'tidebreak'])
    assert.deepEqual(resolveRoute(`/projects/${project}`), {
      page: 'projects',
      anchor: `project-${project}`,
    })
  assert.deepEqual(resolveRoute('/work/usaco-guide'), {
    page: 'work',
    anchor: 'work-usaco-guide',
  })
})
test('about sections stay addressable', () => {
  for (const anchor of ['skills', 'currently', 'education'])
    assert.deepEqual(resolveRoute('/about', `#${anchor}`), { page: 'about', anchor })
})
test('root resolves home and unknown paths get a not-found page', () => {
  assert.deepEqual(resolveRoute('/'), { page: 'home', anchor: null })
  for (const path of ['/unknown', '/projects-old', '/about/me', '/work/a/b'])
    assert.deepEqual(resolveRoute(path), { page: 'notfound', anchor: null })
})
test('old hash links map to real paths', () => {
  for (const [hash, path] of [
    ['#home', '/'],
    ['#projects', '/projects'],
    ['#/projects/posty', '/projects/posty'],
    ['#work/usaco-guide', '/work/usaco-guide'],
    ['#experience', '/work'],
    ['#education', '/about#education'],
    ['', null],
    ['#content', null],
    ['#unknown', null],
  ])
    assert.equal(legacyPath(hash), path)
})
test('every page has a tab title', () => {
  for (const page of ['home', 'about', 'work', 'projects', 'contact', 'notfound'])
    assert.ok(pageTitles[page])
})
