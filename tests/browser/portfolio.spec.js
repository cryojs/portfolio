import { test, expect } from '@playwright/test'

const pages = ['about', 'work', 'projects', 'contact']

test('all pages load directly, expose navigation, and keep assets intact', async ({
  page,
}, testInfo) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  for (const route of pages) {
    await page.goto(route === 'about' ? '/' : `/${route}`)
    await expect(page.locator(`.route-${route}`)).toBeVisible()
    await expect(page).toHaveTitle(/jason sun/)
    await expect(page.locator('.page-wipe')).toHaveCount(0)
    if (route === 'about') {
      const photos = page.locator('.photo-gallery')
      await expect(photos.locator('.photo-track button')).toHaveCount(7)
      await photos.getByRole('button', { name: 'next photo, 2 of 7' }).click()
      await expect(photos.locator('img[data-picture="in"]')).toHaveAttribute('src', '/photos/spain.webp')
      await photos.locator('.photo-track button').nth(4).click()
      await expect(photos.locator('.photo-place')).toHaveText('disney')
      // The old picture goes once the new one has faded in over it.
      await expect(photos.locator('img[data-picture]')).toHaveCount(1)
      await expect(photos.locator('img[data-picture="in"]')).toHaveCSS('mask-image', 'none')
      await expect(page.locator('.project-pick')).toHaveCount(3)
    }
    await expect(page.locator('h1')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    await expect(
      page.locator('nav[aria-label="Main navigation"] a'),
    ).toHaveCount(4)
    await expect(
      page.locator(
        '.site-footer a[href="https://www.linkedin.com/in/jasonsuncs/"]',
      ),
    ).toHaveCount(1)
    await expect(
      page.locator('.site-footer a[href="https://github.com/CryoJS"]'),
    ).toHaveCount(1)
    await expect(page.getByText('let’s talk ↗')).toHaveCount(0)
    expect(
      await page
        .locator('img')
        .evaluateAll((images) =>
          images.every((img) => !img.complete || img.naturalWidth > 0),
        ),
    ).toBeTruthy()
    for (const img of await page.locator('img:visible').all()) {
      await img.evaluate((el) => el.scrollIntoView({ block: 'nearest' }))
      await expect(img).toHaveJSProperty('complete', true)
      expect(await img.evaluate((el) => el.naturalWidth)).toBeGreaterThan(0)
    }
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.screenshot({
      path: testInfo.outputPath(`${route}-desktop.png`),
      fullPage: true,
      animations: 'disabled',
    })
  }
  expect(errors).toEqual([])
})

test('navigation transitions, keyboard focus, history, and deep links', async ({
  page,
}) => {
  await page.goto('/')
  await page.locator('nav[aria-label="Main navigation"]').getByRole('link', { name: 'projects' }).click()
  await expect(page).toHaveURL(/\/projects$/)
  await expect(page.locator('h1')).toContainText('from thought')
  await expect(page.locator('h1')).toBeFocused()
  await expect(page.locator('.page-wipe')).toHaveCount(0)
  await page.goto('/projects/posty')
  await expect(page.locator('#project-posty details')).toHaveCount(0)
  await expect(page.locator('#project-posty h2')).toBeFocused()
  await page.reload()
  await expect(page.locator('#project-posty details')).toHaveCount(0)
  await page.goBack()
  await expect(page).toHaveURL(/\/projects$/)
  await page.goBack()
  await expect(page.locator('.route-about')).toBeVisible()
  await page.goForward()
  await expect(page.locator('.project-spreads')).toBeVisible()
  await page.locator('.wordmark').click()
  await expect(page).toHaveURL(/:\d+\/$/)
  await expect(page.locator('nav [aria-current="page"]')).toHaveText('about')
  await expect(page.locator('.route-about')).toBeVisible()
})

test('mobile, tablet, short desktop: no horizontal overflow', async ({
  page,
}, testInfo) => {
  for (const [width, height] of [
    [390, 844],
    [320, 740],
    [480, 900],
    [600, 900],
    [768, 1024],
    [1024, 768],
    [1280, 600],
  ]) {
    await page.setViewportSize({ width, height })
    for (const route of pages) {
      await page.goto(route === 'about' ? '/' : `/${route}`)
      await expect(page.locator(`.route-${route}`)).toBeVisible()
      await expect(page.locator('.page-wipe')).toHaveCount(0)
      await page.evaluate(() => document.fonts.ready)
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${route} at ${width}px`,
      ).toBeTruthy()
      if (route === 'projects' && width <= 760) {
        for (const spread of await page.locator('.project-spread').all()) {
          const info = await spread.locator('.project-info').boundingBox()
          const gallery = await spread.locator('.project-gallery').boundingBox()
          expect(gallery.y).toBeGreaterThanOrEqual(info.y + info.height)
        }
      }
      const tail = page.locator('.next-page-tail')
      if (await tail.count()) {
        const box = await tail.boundingBox()
        const chevron = await tail.locator('.next-page-chevron').boundingBox()
        expect(chevron.y, `${route} chevron stays with its word`).toBeLessThan(box.y + box.height)
        expect(chevron.y + chevron.height).toBeGreaterThan(box.y)
      }
      if (width === 390) {
        for (const img of await page.locator('img:visible').all()) {
          await img.scrollIntoViewIfNeeded()
          await expect(img).toHaveJSProperty('complete', true)
        }
        await page.evaluate(() => window.scrollTo(0, 0))
        await page.screenshot({
          path: testInfo.outputPath(`${route}-mobile.png`),
          fullPage: true,
          animations: 'disabled',
        })
      }
    }
  }
})

test('reduced motion, keyboard controls, and accessible email feedback', async ({
  page,
  context,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.locator('.skip-link')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('h1')).toBeFocused()
  await page.locator('nav[aria-label="Main navigation"]').getByRole('link', { name: 'contact' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.contact-page')).toBeVisible()
  await expect(page.locator('.page-wipe')).toHaveCount(0)
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page
    .getByRole('button', { name: 'copy email address: jasonsun.dev@gmail.com' })
    .click()
  await expect(page.getByRole('status')).toContainText('copied!')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'jasonsun.dev@gmail.com',
  )
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0)
})

test('email fallback and broken screenshot keep the page usable', async ({
  page,
}) => {
  await page.goto('/contact')
  await page.evaluate(() =>
    Object.defineProperty(navigator.clipboard, 'writeText', {
      value: () => Promise.reject(new Error('denied')),
    }),
  )
  await page
    .getByRole('button', { name: 'copy email address: jasonsun.dev@gmail.com' })
    .click()
  await expect(page.getByRole('status')).toContainText(
    'couldn’t copy automatically',
  )
  await page.goto('/projects')
  const gallery = page.locator('.project-friction .project-gallery')
  await gallery.locator('.gallery-track button').nth(1).click()
  await gallery.locator('.gallery-stage img').evaluate((img) => {
    img.src = '/deliberately-missing.png'
  })
  await expect(gallery.locator('.gallery-unavailable')).toBeVisible()
  await expect(
    page.locator('.project-links').first().getByText('source code'),
  ).toBeVisible()
})

test('dark by default, persistent icon theme toggle, and clear lowercase UI', async ({
  page,
}, testInfo) => {
  await page.goto('/')
  await expect(page.locator('.site')).toHaveClass(/theme-dark/)
  const theme = page.getByRole('button', { name: 'dark theme' })
  await expect(theme).toHaveAccessibleName('dark theme')
  await expect(theme).not.toHaveAttribute('title')
  await expect(page.getByRole('combobox')).toHaveCount(0)
  await theme.click()
  await page.reload()
  await expect(page.locator('.site')).toHaveClass(/theme-paper/)
  const lightTheme = page.getByRole('button', { name: 'light theme' })
  await expect(lightTheme).toHaveAccessibleName('light theme')
  for (const route of pages) {
    await page.goto(route === 'about' ? '/' : `/${route}`)
    await expect(page.locator(`.route-${route}`)).toBeVisible()
    await expect(page.locator('.page-wipe')).toHaveCount(0)
    await expect(page.locator('.site')).toHaveClass(/theme-paper/)
    await page.screenshot({
      path: testInfo.outputPath(`${route}-light.png`),
      fullPage: true,
      animations: 'disabled',
    })
  }
  await lightTheme.click()
  await page.goto('/work')
  await expect(page.locator('.work-page')).toBeVisible()
  await expect(page.locator('.page-intro .silhouette-bear')).toBeVisible()
  await expect(page.locator('.site')).toHaveClass(/theme-dark/)
  await expect(page.locator('.work-entry')).toHaveCount(3)
  await expect(page.locator('.work-entry .work-entry-role').first()).toHaveCSS(
    'text-transform',
    'lowercase',
  )
  await expect(page.locator('.site')).toHaveClass(/theme-dark/)
  await expect(page.locator('.site-header nav')).toHaveText(
    'aboutworkprojectscontact',
  )
})

test('content fades into focus without a swipe or navbar animation', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.locator('.page')).toHaveCSS(
    'animation-name',
    'content-focus',
  )
  await expect(page.locator('.site-header')).toHaveCSS('animation-name', 'none')
  await page.locator('nav[aria-label="Main navigation"]').getByRole('link', { name: 'work' }).click()
  await expect(page.locator('.route-work')).toBeVisible()
  await expect(page.locator('.page-entrance, .page-wipe')).toHaveCount(0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.page')).toHaveCSS('animation-name', 'none')
})

test('the first work entry starts open and entries toggle on demand', async ({ page }) => {
  await page.goto('/work')
  const toggles = page.locator('.work-entry-toggle')
  await expect(toggles).toHaveCount(3)
  for (const [index, toggle] of (await toggles.all()).entries())
    await expect(toggle).toHaveAttribute('aria-expanded', String(index === 0))
  await toggles.first().click()
  const first = page.locator('.work-entry').first()
  await expect(first.locator('.work-entry-highlights li').first()).not.toBeInViewport()
  await toggles.first().click()
  await expect(toggles.first()).toHaveAttribute('aria-expanded', 'true')
  await expect(first.locator('.work-entry-highlights li').first()).toBeVisible()
  // The whole entry toggles; the company ↗ is the only link and does not.
  await first.locator('.work-entry-meta').click()
  await expect(toggles.first()).toHaveAttribute('aria-expanded', 'false')
  await first.locator('.work-entry-name').click()
  await expect(toggles.first()).toHaveAttribute('aria-expanded', 'true')
  await expect(first.locator('.work-entry-name > a')).toHaveCount(0)
  const popup = page.waitForEvent('popup')
  await first.locator('.work-entry-link').click()
  await (await popup).close()
  await expect(toggles.first()).toHaveAttribute('aria-expanded', 'true')
  // Role and dates share the top row on desktop.
  const role = await first.locator('.work-entry-role').boundingBox()
  const meta = await first.locator('.work-entry-meta').boundingBox()
  expect(Math.abs(role.y + role.height / 2 - (meta.y + meta.height / 2))).toBeLessThan(4)
})

test('work deep links open their entry; unknown pages get a 404 and tab titles follow the page', async ({ page }) => {
  await page.goto('/work/usaco-guide')
  await expect(page.locator('#work-usaco-guide .work-entry-toggle')).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('#work-career-education-council .work-entry-toggle')).toHaveAttribute('aria-expanded', 'false')
  await expect(page).toHaveTitle('work · jason sun')
  await page.goto('/definitely-not-a-page')
  await expect(page.locator('.notfound-page h1')).toContainText('lost in')
  await expect(page).toHaveTitle('not found · jason sun')
  await page.getByRole('link', { name: 'go to: about' }).click()
  await expect(page.locator('.route-about')).toBeVisible()
  await expect(page).toHaveTitle('jason sun · developer & cs student')
})

test('phone header stays on one row with every destination reachable', async ({ page }) => {
  for (const width of [320, 390, 600]) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/projects')
    const header = await page.locator('.site-header').boundingBox()
    expect(header.height).toBeLessThanOrEqual(64)
    for (const link of await page.locator('.site-header nav a').all()) await expect(link).toBeInViewport()
    await expect(page.locator('.theme-toggle')).toBeInViewport()
  }
})

test('old hash links land on their real paths', async ({ page }) => {
  for (const [from, to] of [
    ['/#projects', '/projects'],
    ['/#projects/posty', '/projects/posty'],
    ['/#about', '/'],
    ['/about', '/'],
    ['/about#education', '/#education'],
    ['/#home', '/'],
  ]) {
    await page.goto('about:blank')
    await page.goto(from)
    await expect(page).toHaveURL(new RegExp(`:\\d+${to}$`))
  }
  await page.goto('/projects/posty')
  await expect(page.locator('#project-posty h2')).toBeInViewport()
})

test('scrolling on past the end opens the next page, but arriving there does not', async ({ page }) => {
  await page.goto('/')
  await page.waitForTimeout(500)
  await page.mouse.move(600, 500)
  // One unbroken scroll that slams into the bottom stays put.
  for (let i = 0; i < 12; i++) await page.mouse.wheel(0, 700 - i * 50)
  await page.waitForTimeout(1000)
  await expect(page.locator('.route-about')).toBeVisible()
  const link = page.locator('.next-page')
  await expect(link).toBeInViewport()
  // A small fresh pull fills the link, then lets go.
  await page.mouse.wheel(0, 100)
  await expect(link).toHaveAttribute('data-pulling', 'true')
  await expect(link).toHaveAttribute('data-pulling', 'false')
  await expect(page.locator('.route-about')).toBeVisible()
  for (let i = 0; i < 6; i++) {
    await page.mouse.wheel(0, 100)
    await page.waitForTimeout(60)
  }
  await expect(page).toHaveURL(/\/work$/)
  await expect(page.locator('html')).not.toHaveClass(/is-advancing/)
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  // Having slid in, the page must not fade in a second time.
  expect(await page.locator('#content').evaluate((el) => el.getAnimations().length)).toBe(0)
  await expect(page.locator('#content')).toHaveCSS('opacity', '1')
})
