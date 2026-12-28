import { _electron as electron, expect, test as base, type ElectronApplication, type Locator, type Page } from '@playwright/test'

const conditions = ['reproduction', 'extension'] as const
type Condition = typeof conditions[number]

const test = base.extend<{ open: (condition: Condition) => Promise<{ app: ElectronApplication; page: Page }> }>({
  open: async ({}, use, info) => {
    const apps: ElectronApplication[] = []
    await use(async condition => {
      const env: Record<string, string> = { HANSEL_CONDITION: condition }
      for (const key of ['PATH', 'HOME', 'TMPDIR', 'LANG', 'SystemRoot', 'DISPLAY', 'XDG_RUNTIME_DIR']) {
        const value = process.env[key]
        if (value) env[key] = value
      }
      const app = await electron.launch({ args: ['.', '--user-data-dir=' + info.outputPath(condition)], env })
      apps.push(app)
      const page = await app.firstWindow()
      page.on('pageerror', error => { throw error })
      await page.setViewportSize({ width: 1440, height: 1080 })
      // A shortcut pressed before the app is ready would be lost.
      await page.getByRole('textbox').waitFor()
      // Time stands still except inside runFor, so every state holds until the test moves on.
      await page.clock.install({ time: 0 })
      await page.clock.pauseAt(1000)
      return { app, page }
    })
    for (const app of apps) await app.close()
  }
})

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name })
const tab = (page: Page, name: string | RegExp) => page.getByRole('tab', { name })
const summary = (page: Page) => button(page, 'Visited 12 pages, 1 failed attempt')
const viewer = (page: Page) => page.getByRole('tabpanel')
const status = (page: Page) => viewer(page).getByRole('status').last()

async function send(page: Page, text = 'Save the eight papers on my beaver dam reading list to Drive.') {
  await page.getByRole('textbox').fill(text)
  await page.keyboard.press('Enter')
}

async function finish(page: Page) {
  await send(page)
  await page.clock.runFor(32_000)
  await expect(summary(page)).toBeVisible()
}

/** Waits for fonts, images and CSS motion, which the fake clock does not drive. */
async function settle(page: Page) {
  await page.mouse.move(0, 0)
  await page.clock.runFor(1000)
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(Array.from(document.images, image => image.decode()))
    // The spinner and skeleton never finish.
    await Promise.all(document.getAnimations()
      .filter(animation => animation.effect?.getComputedTiming().iterations !== Infinity)
      .map(animation => animation.finished.catch(() => {})))
  })
}

/**
 * The largest difference in any color channel, from 0 to 255. Antialiasing on
 * rounded hairlines varies by up to 13 between launches of the same build.
 */
function difference(app: ElectronApplication, a: Buffer, b: Buffer) {
  return app.evaluate(({ nativeImage }, images) => {
    const [first, second] = images.map(data => nativeImage.createFromBuffer(Buffer.from(data, 'base64')))
    if (JSON.stringify(first!.getSize()) !== JSON.stringify(second!.getSize())) return Infinity
    const other = second!.toBitmap()
    return first!.toBitmap().reduce((most, value, index) => Math.max(most, Math.abs(value - other[index]!)), 0)
  }, [a.toString('base64'), b.toString('base64')])
}

test('both versions show the same run, and only the extension adds a tab', async ({ open }, info) => {
  const shots: Record<Condition, Buffer[]> = { reproduction: [], extension: [] }
  const text: Record<Condition, string[]> = { reproduction: [], extension: [] }
  const [app] = await Promise.all(conditions.map(async condition => {
    const { app, page } = await open(condition)
    const shoot = async (name: string) => {
      await settle(page)
      shots[condition].push(await page.screenshot({ path: info.outputPath(condition + '-' + name + '.png'), scale: 'css' }))
    }
    expect(await page.evaluate(() => ({
      api: window.hansel, hasNode: 'require' in window || 'process' in window,
      remote: performance.getEntriesByType('resource').filter(r => /^https?:/.test(r.name)).length
    }))).toEqual({
      api: { tabs: condition === 'extension' ? ['Evidence', 'Failed Attempts', 'All Steps'] : ['Evidence', 'All Steps'] },
      hasNode: false, remote: 0
    })
    await shoot('new')
    await finish(page)
    await shoot('done')

    await summary(page).click()
    await expect(tab(page, 'Evidence')).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('tab')).toHaveText(condition === 'extension'
      ? ['Evidence3', 'Failed Attempts1', 'All Steps14'] : ['Evidence3', 'All Steps14'])
    await expect(viewer(page).locator('[aria-current=step]')).toContainText('Open the reading list')
    await settle(page)
    await page.screenshot({ path: info.outputPath(condition + '-evidence.png'), scale: 'css' })
    for (const step of ['Open the reading list', 'Check the Drive folder', 'Find the eighth paper']) {
      await button(page, new RegExp(step)).click()
      await settle(page)
      text[condition].push(await viewer(page).innerText())
      shots[condition].push(await viewer(page).screenshot({ path: info.outputPath(condition + '-' + shots[condition].length + '.png'), scale: 'css' }))
    }
    await button(page, 'Show panel').click()
    const panel = page.getByRole('region', { name: 'Recorded page' })
    for (const step of ['Open the reading list', 'Check the Drive folder', 'Find the eighth paper']) {
      await button(page, new RegExp(step)).click()
      await settle(page)
      text[condition].push(await panel.innerText(), await viewer(page).innerText())
      shots[condition].push(await panel.screenshot({ path: info.outputPath(condition + '-' + shots[condition].length + '.png'), scale: 'css' }))
    }
    await button(page, 'Hide panel').first().click()
    await settle(page)
    await tab(page, 'All Steps').click()
    const rows = viewer(page).locator('[aria-expanded]')
    await expect(rows).toHaveCount(14)
    for (const row of await rows.all()) await row.click()
    text[condition].push(await viewer(page).innerText())
    return app
  }))
  expect(text.extension).toEqual(text.reproduction)
  expect(shots.extension).toHaveLength(shots.reproduction.length)
  for (const [index, shot] of shots.reproduction.entries()) {
    expect(await difference(app!, shot, shots.extension[index]!), 'view ' + index).toBeLessThan(24)
  }
})

for (const condition of conditions) {
  test(condition + ': citations open the recorded steps, even from a closed card', async ({ open }) => {
    const { page } = await open(condition)
    await finish(page)
    await button(page, 'Citation 2').click()
    const row = button(page, 'Download the PDF Failed 13')
    await expect(row).toBeFocused()
    await expect(row).toHaveAttribute('aria-expanded', 'true')
    await expect(viewer(page).getByText('Not captured')).toBeInViewport({ ratio: 1 })
    await button(page, 'View the page before it, step 12').click()
    await expect(viewer(page).locator('[aria-current=step]')).toContainText('Find the eighth paper')
    await expect(viewer(page).getByText('Access through your organization')).toBeVisible()

    await summary(page).click()
    await page.clock.runFor(500)
    await expect(page.getByRole('tab')).toHaveCount(0)
    await button(page, 'Citation 1').click()
    await expect(viewer(page).locator('[aria-current=step]')).toContainText('Check the Drive folder')
    await expect(page.getByRole('tablist')).toBeInViewport()
  })
}

test('Stop keeps the partial trace and never shows the rest of the run', async ({ open }) => {
  const { page } = await open('extension')
  await send(page)
  await page.clock.runFor(1600)
  await button(page, 'Using browser').click()
  await page.clock.runFor(10_000)
  await expect(page.getByRole('region', { name: 'Live browser' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Live browser' }).getByText(/^Step/)).toHaveCount(0)
  const trace = page.locator('[aria-live=polite]').last()
  const before = (await trace.innerText()).match(/\d of 8 saved/)?.[0]
  expect(before).toBeTruthy()
  await button(page, 'Stop').click()
  await expect(page.getByRole('textbox')).toBeFocused()
  await expect(page.getByText('You stopped this response.')).toBeVisible()
  await page.clock.runFor(60_000)
  await expect(button(page, 'Used browser')).toBeVisible()
  await expect(trace).toContainText('Saving papers to Drive')
  await expect(trace).toContainText(before!)
  await expect(page.getByText(/Access denied|Visited|blocked access/)).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Live browser' })).toHaveCount(0)

  await finish(page)
  await expect(page.getByText('You stopped this response.')).toBeVisible()
})

test('Send is gray until there is text, in a new chat and after a response', async ({ open }) => {
  const { page } = await open('extension')
  const input = page.getByRole('textbox')
  const look = () => button(page, 'Send').evaluate(element => getComputedStyle(element).backgroundColor)
  const expectEmpty = async () => {
    await expect(button(page, 'Send')).toHaveAttribute('aria-disabled', 'true')
    const empty = await look()
    // Playwright does not click a disabled control unless forced, but a person can.
    await button(page, 'Send').click({ force: true })
    await expect(input).toBeFocused()
    await input.fill('   ')
    expect(await look()).toBe(empty)
    await input.fill('Why?')
    await expect(button(page, 'Send')).not.toHaveAttribute('aria-disabled')
    expect(await look()).not.toBe(empty)
    await input.fill('')
    expect(await look()).toBe(empty)
  }
  await expectEmpty()
  await send(page)
  await expect(button(page, 'Stop')).not.toHaveAttribute('aria-disabled')
  await page.clock.runFor(32_000)
  await expect(summary(page)).toBeVisible()
  await expectEmpty()
})

test('the composer grows with its text, and only Enter alone sends', async ({ open }) => {
  const { page } = await open('extension')
  const input = page.getByRole('textbox')
  const height = async () => Math.round((await input.boundingBox())!.height)
  const composer = page.locator('footer > div').last()
  expect((await composer.boundingBox())!.height).toBe(56)
  await input.focus()
  await page.keyboard.type('Save the eight papers')
  const one = await height()
  const stacked = async () => {
    const [text, attach] = [(await input.boundingBox())!, (await button(page, 'Attach').boundingBox())!]
    return attach.y >= text.y + text.height
  }
  expect(await stacked()).toBe(false)
  // A line too long for the space beside the buttons moves them below, and back.
  await page.setViewportSize({ width: 390, height: 800 })
  await page.keyboard.type(' on my beaver dam reading list to Drive')
  await expect.poll(stacked).toBe(true)
  await page.setViewportSize({ width: 1440, height: 1080 })
  await expect.poll(stacked).toBe(false)
  await input.fill('Save the eight papers')
  await page.keyboard.press('Shift+Enter')
  await page.keyboard.type('on my list')
  await expect.poll(stacked).toBe(true)
  expect(await height()).toBe(one + 21)
  for (let i = 0; i < 20; i++) await page.keyboard.press('Shift+Enter')
  expect(await height()).toBe(one + 7 * 21)
  await page.setViewportSize({ width: 390, height: 560 })
  await expect(button(page, 'Send')).toBeInViewport({ ratio: 1 })
  await expect(button(page, 'Attach')).toBeInViewport({ ratio: 1 })
  await page.setViewportSize({ width: 1440, height: 1080 })

  await page.keyboard.press('Enter')
  await expect(input).toHaveValue('')
  expect(await height()).toBe(one)
  expect((await composer.boundingBox())!.height).toBe(56)
  const message = page.getByRole('region', { name: 'Conversation' }).getByText('Save the eight papers')
  expect(await message.innerText()).toBe('Save the eight papers\non my list')
  await page.clock.runFor(32_000)
  await expect(summary(page)).toBeVisible()
})

test('Attach picks files, which go out with the message', async ({ open }) => {
  const { page } = await open('reproduction')
  const file = (name: string) => ({ name, mimeType: 'application/pdf', buffer: Buffer.from('x') })
  const pick = async (...names: string[]) => {
    const chooser = page.waitForEvent('filechooser')
    await button(page, 'Attach').click()
    await (await chooser).setFiles(names.map(file))
    await expect(page.getByRole('textbox')).toBeFocused()
  }
  const long = 'Slow Water, Beaver Dams and Late-Summer Streamflow, supplement.pdf'
  await pick('Reading list.pdf', long)
  const waiting = page.getByRole('list', { name: 'Files to send' }).getByRole('listitem')
  await expect(waiting).toHaveCount(2)
  await expect(button(page, 'Send')).toHaveAttribute('aria-disabled', 'true')
  const [card, composer] = [(await waiting.first().boundingBox())!, (await page.locator('footer > div').last().boundingBox())!]
  expect([card.x - composer.x, card.y - composer.y]).toEqual([13, 13])
  // Hidden until the pointer or the keyboard reaches it.
  const remove = button(page, 'Remove Reading list.pdf')
  await expect(remove).toHaveCSS('opacity', '0')
  await waiting.first().hover()
  await expect(remove).toHaveCSS('opacity', '1')
  await page.mouse.move(0, 0)
  await button(page, 'Attach').focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Shift+Tab')
  await expect(remove).toBeFocused()
  await expect(remove).toHaveCSS('opacity', '1')
  await page.keyboard.press('Enter')
  await expect(waiting).toHaveText([long + 'PDF · 1 byte'])
  await expect(page.getByRole('textbox')).toBeFocused()
  // The same file can come back.
  await pick('Reading list.pdf')
  await expect(waiting).toHaveCount(2)
  await page.setViewportSize({ width: 390, height: 800 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  await expect(button(page, 'Remove ' + long)).toBeInViewport({ ratio: 1 })

  await send(page)
  await expect(waiting).toHaveCount(0)
  await expect(page.getByRole('list', { name: 'Attached files' }).getByRole('listitem')).toHaveText([long + 'PDF · 1 byte', 'Reading list.pdfPDF · 1 byte'])
  await page.clock.runFor(32_000)
  await expect(summary(page)).toBeVisible()
})

test('Evidence steps are gray until they are selected', async ({ open }) => {
  const { page } = await open('extension')
  await finish(page)
  await summary(page).click()
  await settle(page)
  const look = (name: string) => viewer(page).getByText(name, { exact: true }).evaluate(element => getComputedStyle(element).color)
  const [selected, other] = [await look('Open the reading list'), await look('Check the Drive folder')]
  expect(other).not.toBe(selected)
  expect(await look('Find the eighth paper')).toBe(other)
  await button(page, /Check the Drive folder/).click()
  await settle(page)
  expect([await look('Check the Drive folder'), await look('Open the reading list')]).toEqual([selected, other])
})

test('the app fits its smallest window, and wheeling past the end moves only the conversation', async ({ open }) => {
  const { app, page } = await open('extension')
  const height = await app.evaluate(({ BrowserWindow }) => {
    const window = BrowserWindow.getAllWindows()[0]!
    window.setSize(920, 100)
    return window.getContentSize()[1]!
  })
  expect(height).toBe(560)
  await page.setViewportSize({ width: 920, height })
  await finish(page)
  await button(page, 'Citation 2').click()
  await settle(page)
  await page.mouse.move(580, 300)
  for (let i = 0; i < 4; i++) await page.mouse.wheel(0, 2000)
  await expect(button(page, 'Copy')).toBeInViewport()
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await expect(button(page, 'New chat')).toBeInViewport({ ratio: 1 })
})

for (const [width, height] of [[1470, 922], [1440, 1080]] as const) {
  test(`at ${width} by ${height}, the evidence is whole and the answer is in view`, async ({ open }) => {
    const { page } = await open('extension')
    await page.setViewportSize({ width, height })
    await finish(page)
    await summary(page).click()
    await settle(page)
    const [other, eighth, footer, answer, composer] = await Promise.all([
      viewer(page).locator('[data-target=titles] li').first(), viewer(page).locator('[data-target=row-8]'),
      button(page, 'Replay actions'), button(page, 'Citation 2'), page.getByRole('textbox')
    ].map(async item => (await item.boundingBox())!))
    // The longest title stays on one line, above the replay controls.
    expect(eighth!.height).toBeCloseTo(other!.height, 0)
    expect(eighth!.y + eighth!.height).toBeLessThanOrEqual(footer!.y)
    expect(answer!.y + answer!.height).toBeLessThan(composer!.y)
  })
}

test('narrow activity rows show their whole text', async ({ open }) => {
  const { page } = await open('extension')
  await page.setViewportSize({ width: 1024, height: 664 })
  await send(page)
  await page.clock.runFor(1600)
  await button(page, 'Using browser').click()
  const row = button(page, /Download the PDF/)
  for (let i = 0; i < 60 && !await row.count(); i++) await page.clock.runFor(500)
  await settle(page)
  const [action, outcome] = await Promise.all([row.getByText('Download the PDF'), row.getByText('Access denied')]
    .map(async text => (await text.boundingBox())!))
  expect(outcome!.y).toBeGreaterThanOrEqual(action!.y + action!.height)
  expect(action!.height).toBeLessThan(24)
  expect(outcome!.height).toBeLessThan(24)
})

for (const condition of conditions) test(condition + ': traces and cards stay inside the composer at every width', async ({ open }) => {
  const { page } = await open(condition)
  const widths = [1470, 1283, 1024, 901, 900, 700, 390]
  const edges = async (item: Locator) => {
    const box = (await item.boundingBox())!
    return [box.x, box.x + box.width] as const
  }
  const composer = page.locator('footer > div').last()
  const check = async (item: Locator, state: string) => {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 })
      await settle(page)
      const [[left, right], [outerLeft, outerRight]] = [await edges(item), await edges(composer)]
      const inset = left - outerLeft
      expect(inset, state + ' ' + width).toBeGreaterThanOrEqual(4)
      expect(inset, state + ' ' + width).toBeLessThanOrEqual(14.1)
      expect(outerRight - right, state + ' ' + width).toBeCloseTo(inset, 0)
    }
  }
  await send(page)
  await page.clock.runFor(1600)
  await button(page, 'Using browser').click()
  await page.clock.runFor(5000)
  await check(page.locator('[aria-live=polite]').last().locator('..'), 'live')
  await page.clock.runFor(30_000)
  await settle(page)
  const closed = (await edges(summary(page)))[0]
  await summary(page).click()
  await settle(page)
  expect((await edges(summary(page)))[0]).toBe(closed)
  await check(page.getByRole('tablist').locator('..'), 'card')
})

test('All Steps rows lead with the action and keep the outcome in their details', async ({ open }) => {
  const { page } = await open('reproduction')
  await finish(page)
  await summary(page).click()
  await tab(page, 'All Steps').click()
  await settle(page)
  const rows = viewer(page).locator('[aria-expanded]')
  await expect(rows.first()).toHaveAccessibleName('Open the reading list 1')
  await expect(rows.filter({ hasText: 'Failed' })).toHaveCount(1)
  await expect(viewer(page).getByText('Read eight titles')).toHaveCount(0)

  // Neither the summary nor a row fills when the pointer is over it.
  for (const item of [summary(page), rows.nth(3)]) {
    const look = () => item.evaluate(element => [getComputedStyle(element).backgroundColor, getComputedStyle(element).color])
    const [fill, color] = await look()
    await item.hover()
    expect((await look())[0]).toBe(fill)
    expect((await look())[1]).not.toBe(color)
  }
  expect((await summary(page).boundingBox())!.width).toBeLessThan(300)

  await page.keyboard.press('Tab')
  await rows.first().focus()
  await page.keyboard.press('Enter')
  await expect(rows.first()).toHaveAttribute('aria-expanded', 'true')
  await expect(viewer(page).getByText('Read eight titles')).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(button(page, 'View this page in Evidence')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(rows.nth(1)).toBeFocused()
  await page.keyboard.press('Space')
  await expect(rows.nth(1)).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Space')
  await expect(rows.nth(1)).toHaveAttribute('aria-expanded', 'false')
  await expect(rows.nth(1)).toBeFocused()
})

test('a long label wraps, and its arrow follows the last word', async ({ open }) => {
  const { page } = await open('extension')
  await finish(page)
  await summary(page).click()
  await tab(page, 'All Steps').click()
  const rows = viewer(page).locator('[aria-expanded]')
  await rows.evaluateAll(elements => {
    for (const element of elements) element.querySelector('span > span')!.textContent =
      'Save “Slow Water: Beaver Dams and Late-Summer Streamflow” from smallcatchments.example/14/3/slow-water-beaver-dams-and-late-summer-streamflow-supplement'
  })
  for (const width of [1470, 1024, 700, 390, 340]) {
    await page.setViewportSize({ width, height: 800 })
    await settle(page)
    for (const row of [rows.nth(4), rows.nth(12)]) {
      const fit = await row.evaluate(element => {
        const box = element.getBoundingClientRect()
        const words = document.createRange()
        const status = element.querySelector('strong')
        words.selectNodeContents(status ?? element.querySelector('span > span')!)
        const last = [...words.getClientRects()].at(-1)!
        const arrow = element.querySelector('svg')!.getBoundingClientRect()
        const number = element.lastElementChild!.getBoundingClientRect()
        return {
          besideArrow: arrow.left - last.right, sameLine: arrow.top >= last.top - 1 && arrow.bottom <= last.bottom + 1,
          inside: arrow.right <= number.left && number.right <= box.right, overflow: element.scrollWidth - element.clientWidth
        }
      })
      expect(fit, String(width)).toMatchObject({ sameLine: true, inside: true, overflow: 0 })
      expect(fit.besideArrow).toBeGreaterThan(0)
      expect(fit.besideArrow).toBeLessThan(12)
    }
  }
})

test('traces unfold smoothly, or at once with reduced motion', async ({ open }) => {
  const { page } = await open('extension')
  await finish(page)
  await settle(page)
  const moving = () => page.evaluate(() => document.getAnimations().filter(animation =>
    (animation.effect as KeyframeEffect).getKeyframes().some(frame => 'gridTemplateRows' in frame)).length)
  await summary(page).click()
  expect(await moving()).toBe(1)
  await settle(page)
  await tab(page, 'All Steps').click()
  const row = button(page, 'Check the Drive folder 9')
  await row.click()
  expect(await moving()).toBe(1)
  await settle(page)
  await row.click()
  expect(await moving()).toBe(1)
  await settle(page)
  // A link needs the row's full height at once, and it stays open when its tab comes back.
  await button(page, 'Citation 2').click()
  expect(await moving()).toBe(0)
  await tab(page, 'Evidence').click()
  await tab(page, 'All Steps').click()
  expect(await moving()).toBe(0)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await row.click()
  expect(await moving()).toBe(0)
  await expect(viewer(page).getByText('Found seven PDFs')).toBeInViewport({ ratio: 1 })
  await summary(page).click()
  expect(await moving()).toBe(0)
})

test('closing the live panel lets the run continue', async ({ open }) => {
  const { page } = await open('extension')
  await send(page)
  await page.clock.runFor(5000)
  await button(page, 'Hide panel').last().click()
  await page.clock.runFor(1000)
  await expect(page.getByRole('region', { name: 'Live browser' })).toHaveCount(0)
  await expect(button(page, 'Show panel')).toBeVisible()
  await page.clock.runFor(30_000)
  await expect(summary(page)).toBeVisible()
})

test('replay stays in one step, and exploring pauses it until Reset', async ({ open }) => {
  const { page } = await open('extension')
  await finish(page)
  await summary(page).click()
  await button(page, /Find the eighth paper/).click()
  await button(page, 'Replay actions').click()
  await expect(status(page)).toHaveText('Clicked “Slow Water” in the issue')
  await page.clock.runFor(1500)
  await expect(status(page)).toHaveText('Opened the article')
  await page.clock.runFor(20_000)
  await expect(status(page)).toHaveText('Read the access options')
  // The cursor's tip rests between the two options, so neither looks tried.
  await expect(viewer(page).locator('[data-agent-cursor]')).toHaveText('Reading')
  await expect(viewer(page).locator('[data-clicked]')).toHaveCount(0)
  await settle(page)
  const [left, arrow, right] = await Promise.all([
    viewer(page).getByRole('button', { name: 'Download PDF' }), viewer(page).locator('[data-agent-cursor] img'),
    viewer(page).getByRole('button', { name: 'Access through your organization' })
  ].map(async item => (await item.boundingBox())!))
  const tip = arrow!.x + 2
  expect(tip).toBeGreaterThanOrEqual(left!.x + left!.width)
  expect(tip).toBeLessThanOrEqual(right!.x)
  await expect(viewer(page).locator('[aria-current=step]')).toContainText('Find the eighth paper')

  await button(page, 'Access through your organization').click()
  await expect(viewer(page).getByText('Your exploration')).toBeVisible()
  await button(page, 'Larkmoor University').click()
  await expect(viewer(page).getByText(/doesn’t connect to a real sign-in/)).toBeVisible()
  await button(page, 'Reset to agent’s view').click()
  await expect(status(page)).toHaveText('3 actions recorded')
  await expect(button(page, 'Larkmoor University')).toHaveCount(0)

  // A failure returns to the paused action, not to its result.
  await tab(page, 'Failed Attempts').click()
  await expect(viewer(page).getByText('Recorded result')).toBeVisible()
  await button(page, 'Replay actions').click()
  const paused = await status(page).innerText()
  await expect(viewer(page).locator('[data-agent-cursor]')).toHaveText('Clicking')
  await expect(viewer(page).locator('[data-clicked]')).toHaveText('Download PDF')
  await viewer(page).getByRole('button', { name: 'Download PDF' }).click()
  await page.clock.runFor(10_000)
  await expect(viewer(page).getByText('Your exploration')).toBeVisible()
  await button(page, 'Reset to agent’s view').click()
  await expect(status(page)).toHaveText(paused)
  await expect(button(page, 'Resume')).toBeVisible()
  await button(page, 'Next action').click()
  await expect(status(page)).toHaveText('Received 403 Forbidden')
  await expect(viewer(page).getByText(/not included in your current access/)).toBeVisible()
  await tab(page, 'All Steps').click()
  await expect(viewer(page).locator('[aria-expanded]')).toHaveCount(14)
})

test('the tabs work from the keyboard', async ({ open }) => {
  const { page } = await open('extension')
  await finish(page)
  await summary(page).click()
  await tab(page, 'Evidence').focus()
  await page.keyboard.press('ArrowRight')
  await expect(tab(page, 'Failed Attempts')).toBeFocused()
  await page.keyboard.press('End')
  await expect(tab(page, 'All Steps')).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('ArrowRight')
  await expect(tab(page, 'Evidence')).toBeFocused()
})

for (const condition of conditions) test(condition + ': the page moves to the side panel and back, with its replay and exploration', async ({ open }) => {
  const { page } = await open(condition)
  await page.setViewportSize({ width: 1283, height: 805 })
  await finish(page)
  const panel = page.getByRole('region', { name: 'Recorded page' })
  const inPanel = (name: string) => panel.getByRole('button', { name })
  await summary(page).click()
  await button(page, /Find the eighth paper/).click()
  await expect(viewer(page).getByText('Agent’s view')).toBeVisible()

  // From the keyboard, the focus stays on the control, which now hides the panel.
  const toggle = viewer(page).getByRole('button', { name: /(Show|Hide) panel/ })
  await toggle.focus()
  await page.keyboard.press('Enter')
  await settle(page)
  await expect(toggle).toHaveText('Hide panel')
  await expect(toggle).toBeFocused()
  await expect(toggle).toBeInViewport({ ratio: 1 })
  await expect(button(page, 'Citation 2')).toBeInViewport({ ratio: 1 })
  // The page is shown once, and nothing in the header repeats the step.
  await expect(button(page, 'Access through your organization')).toHaveCount(1)
  await expect(inPanel('Access through your organization')).toBeInViewport({ ratio: 1 })
  await expect(panel.getByText(/Agent’s view|step 12/i)).toHaveCount(0)
  await expect(panel.getByText('smallcatchments.example/14/3/slow-water')).toBeVisible()
  const tabs = await page.getByRole('tab').evaluateAll(all => all.map(item => item.getBoundingClientRect().top))
  expect(new Set(tabs).size).toBe(1)

  await inPanel('Replay actions').click()
  await inPanel('Pause').click()
  await inPanel('Next action').click()
  await expect(panel.getByRole('status').last()).toHaveText('Opened the article')
  // The bar changes in place, so the page above it stays still. Only the bar names the exploration.
  const bar = panel.getByRole('status').locator('..')
  const before = await bar.boundingBox()
  await inPanel('References').click()
  await expect(panel.getByText('Your exploration')).toHaveCount(1)
  await expect(panel.getByRole('status')).toHaveText('Your exploration The recorded run is unchanged.')
  expect(await bar.boundingBox()).toEqual(before)

  await inPanel('Hide panel').click()
  await expect(toggle).toBeFocused()
  await settle(page)
  await expect(panel).toHaveCount(0)
  await expect(viewer(page).getByText('Your exploration')).toBeVisible()
  await expect(viewer(page).getByText('Dam Density and Spring Flood Peaks')).toBeVisible()
  // All of the header opens the panel.
  await viewer(page).getByText('Small Catchments').first().click({ force: true })
  await expect(panel.getByText('Your exploration')).toBeVisible()
  await inPanel('Reset to agent’s view').click()
  await expect(panel.getByRole('status').last()).toHaveText('3 actions recorded')
  await expect(inPanel('Replay actions')).toBeFocused()
  await expect(panel.getByText('Your exploration')).toHaveCount(0)

  // Steps change the page in the panel. All Steps has no page, so the panel waits.
  await button(page, /Check the Drive folder/).click()
  await expect(panel.getByText(/^drive\.example/)).toBeVisible()
  await button(page, 'Citation 2').click()
  await settle(page)
  await expect(panel).toHaveCount(0)
  await button(page, 'View the page before it, step 12').click()
  await settle(page)
  await expect(inPanel('Access through your organization')).toBeVisible()
  await toggle.click()
  await settle(page)
  await viewer(page).getByRole('button', { name: 'References' }).click()
  await button(page, 'Reset to agent’s view').click()
  await expect(toggle).toHaveText('Show panel')
})

test('Copy works, and no other permission is granted', async ({ open }) => {
  const { app, page } = await open('extension')
  await finish(page)
  const before = await app.evaluate(({ clipboard }) => clipboard.readText())
  try {
    await button(page, 'Copy').click()
    await expect(page.getByRole('status').filter({ hasText: 'Copied' })).toHaveCount(1)
    expect(await app.evaluate(({ clipboard }) => clipboard.readText()))
      .toBe('I saved seven papers to Drive. The publisher blocked access to the eighth.')
  } finally {
    await app.evaluate(({ clipboard }, text) => clipboard.writeText(text), before)
  }
  expect(await page.evaluate(() => navigator.clipboard.readText().then(() => 'read', () => 'denied'))).toBe('denied')
})

test('Reply quotes the response, and a follow-up only gets a note', async ({ open }) => {
  const { page } = await open('extension')
  await finish(page)
  await button(page, 'Reply').click()
  await expect(page.getByRole('textbox')).toBeFocused()
  await expect(button(page, 'Remove reference')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(button(page, 'Remove reference')).toHaveCount(0)
  await button(page, 'Reply').click()
  await send(page, 'Why?')
  await expect(page.getByText(/^Replying to “I saved seven papers/)).toBeVisible()
  await expect(page.getByText('Follow-up messages are not answered in this prototype.')).toBeVisible()
  await expect(summary(page)).toHaveCount(1)
})

for (const condition of conditions) {
  test(condition + ': a new chat keeps the finished one as it was left', async ({ open }) => {
    const { page } = await open(condition)
    const sidebar = page.getByRole('complementary', { name: 'Chats' })
    await expect(sidebar.getByRole('button')).toHaveText(['New chat', 'Search'])
    await finish(page)
    await expect(sidebar.getByRole('button')).toHaveText(['New chat', 'Search', 'Save eight papers to Drive'])
    await summary(page).click()
    await button(page, /Find the eighth paper/).click()

    await button(page, 'New chat').click()
    await expect(page.getByRole('textbox', { name: 'Describe a task' })).toBeFocused()
    await expect(button(page, 'New chat')).toHaveAttribute('aria-current', 'page')
    await expect(summary(page)).toHaveCount(0)
    await page.keyboard.type('Half a thought')

    await button(page, 'Save eight papers to Drive').click()
    await expect(button(page, 'Save eight papers to Drive')).toHaveAttribute('aria-current', 'page')
    await expect(viewer(page).locator('[aria-current=step]')).toContainText('Find the eighth paper')
    await page.keyboard.press('ControlOrMeta+n')
    await expect(page.getByRole('textbox')).toBeFocused()
    await expect(page.getByRole('textbox')).toHaveValue('Half a thought')
    await expect(sidebar.getByRole('button')).toHaveCount(3)
  })
}

test('a run goes on while another chat is open', async ({ open }) => {
  const { page } = await open('extension')
  await send(page)
  await page.clock.runFor(5000)
  await expect(page.getByRole('region', { name: 'Live browser' })).toBeVisible()
  await button(page, 'New chat').click()
  await expect(page.getByRole('region', { name: 'Live browser' })).toHaveCount(0)
  await send(page, 'Find a quiet cafe')
  await page.clock.runFor(8000)
  await button(page, 'Stop').click()
  await expect(page.getByText('You stopped this response.')).toBeVisible()
  await page.clock.runFor(30_000)
  await expect(summary(page)).toHaveCount(0)

  await button(page, 'Save eight papers to Drive').click()
  await expect(summary(page)).toBeInViewport()
  await expect(page.getByText('You stopped this response.')).toBeHidden()
  await summary(page).click()
  await expect(page.getByRole('tab')).toHaveCount(3)
})

test('search finds chats by title and message, from the keyboard', async ({ open }, info) => {
  const { page } = await open('extension')
  const dialog = page.getByRole('dialog', { name: 'Search chats' })
  const input = dialog.getByRole('combobox')
  const options = dialog.getByRole('option')
  const active = dialog.getByRole('option', { selected: true })
  const shoot = async (name: string) => {
    await settle(page)
    await page.screenshot({ path: info.outputPath(name + '.png'), scale: 'css' })
  }
  await page.keyboard.press('ControlOrMeta+k')
  await expect(input).toBeFocused()
  await expect(options).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)

  await finish(page)
  await button(page, 'New chat').click()
  await send(page, 'Find a quiet cafe')
  await button(page, 'Search').click()
  await expect(input).toBeFocused()
  await expect(options.nth(0)).toContainText('Find a quiet cafe')
  await expect(options.nth(1)).toContainText('Save eight papers to Drive')
  await expect(options.nth(2)).toContainText('New chat')
  await shoot('recents')
  await page.keyboard.press('ArrowUp')
  await expect(active).toContainText('New chat')
  await page.keyboard.press('ArrowDown')
  await expect(active).toContainText('Find a quiet cafe')

  await input.fill('PUBLISHER')
  await expect(options).toHaveCount(1)
  await expect(active).toContainText('…papers to Drive. The publisher blocked access')
  await expect(active.locator('b')).toHaveText('publisher')
  await shoot('match')
  await input.fill('invoice')
  await expect(options).toHaveCount(0)
  await expect(dialog.getByText('No chats match “invoice”')).toBeVisible()
  await page.keyboard.press('Enter')
  await shoot('empty')

  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(button(page, 'Search')).toBeFocused()

  await page.keyboard.press('ControlOrMeta+k')
  await input.fill('eight papers')
  await page.keyboard.press('Enter')
  await expect(dialog).toHaveCount(0)
  await expect(summary(page)).toBeVisible()
  await expect(page.getByRole('textbox')).toBeFocused()

  // The shortcut also closes it, and clicking outside does too.
  await page.keyboard.press('ControlOrMeta+k')
  await expect(input).toBeFocused()
  await page.keyboard.press('ControlOrMeta+k')
  await expect(dialog).toHaveCount(0)
  await page.keyboard.press('ControlOrMeta+k')
  await page.mouse.click(1400, 1000)
  await expect(dialog).toHaveCount(0)

  // It fits a narrow window, where the sidebar is hidden.
  await page.setViewportSize({ width: 390, height: 600 })
  await page.keyboard.press('ControlOrMeta+k')
  await expect(dialog).toBeInViewport({ ratio: 1 })
  await shoot('narrow')
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('textbox', { name: 'Describe a task' })).toBeFocused()
})

test('keyboard focus is always outlined and never clipped', async ({ open }) => {
  const { page } = await open('extension')
  await page.getByRole('textbox').focus()
  // The composer is the exception. Its text cursor shows the focus.
  expect(await page.getByRole('textbox').evaluate(input => {
    const styles = [input, input.parentElement!, input.parentElement!.parentElement!].map(element => getComputedStyle(element))
    return styles.map(style => style.outlineStyle)
  })).toEqual(['none', 'none', 'none'])
  await finish(page)
  await summary(page).click()
  await settle(page)
  // The side panel comes after the composer.
  for (const [name, key, fewest] of [['Evidence', 'Shift+Tab', 10], ['Failed Attempts', 'Shift+Tab', 10], ['All Steps', 'Shift+Tab', 10],
    ['Evidence', 'Tab', 8]] as const) {
    await tab(page, name).click()
    if (key === 'Tab') {
      await button(page, 'Show panel').click()
      await button(page, /Find the eighth paper/).click()
      await settle(page)
    }
    await page.getByRole('textbox').focus()
    const seen = new Set<string>()
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press(key)
      const focus = await page.evaluate(() => {
        const element = document.activeElement!
        const box = element.getBoundingClientRect()
        const style = getComputedStyle(element)
        const reach = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset)
        let clipped = false
        // The conversation itself scrolls, so an outline may meet its edge there.
        for (let parent = element.parentElement; parent && !parent.matches('section[aria-label=Conversation]'); parent = parent.parentElement) {
          if (getComputedStyle(parent).overflowX === 'visible') continue
          const edge = parent.getBoundingClientRect()
          if (box.left - reach < edge.left - 0.5 || box.right + reach > edge.right + 0.5) clipped = true
        }
        return { name: element.tagName + ' ' + (element.getAttribute('aria-label') ?? element.textContent), outline: style.outlineStyle + ' ' + style.outlineWidth, clipped }
      })
      if (focus.name.startsWith('BODY') || focus.name.startsWith('HTML')) break
      if (focus.name.startsWith('TEXTAREA')) continue
      seen.add(focus.name)
      expect(focus, name).toMatchObject({ outline: 'solid 2px', clipped: false })
    }
    expect(seen.size, name).toBeGreaterThan(fewest)
  }
})

for (const condition of conditions) test(condition + ': narrow windows keep everything reachable', async ({ open }, info) => {
  const { page } = await open(condition)
  const composer = page.getByRole('textbox')
  const check = async (state: string) => {
    for (const width of [901, 900, 700, 390]) {
      await page.setViewportSize({ width, height: 800 })
      await settle(page)
      await expect(page.getByRole('complementary')).toBeVisible({ visible: width > 900 })
      await expect(composer).toBeInViewport({ ratio: 1 })
      // Only the conversation scrolls, never the app around it.
      expect(await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]),
        state + ' ' + width).toEqual([width, 800])
      await page.screenshot({ path: info.outputPath(state + '-' + width + '.png'), scale: 'css' })
    }
  }
  await send(page)
  await page.clock.runFor(1600)
  await button(page, 'Using browser').click()
  await page.clock.runFor(5000)
  await button(page, /Saving papers to Drive/).click()
  await check('running')
  await expect(button(page, 'Stop')).toBeVisible()
  await page.clock.runFor(30_000)
  await summary(page).click()
  for (const name of await page.evaluate(() => window.hansel.tabs)) {
    await tab(page, name).click()
    await check(name)
  }
  await tab(page, 'Evidence').click()
  await button(page, /Find the eighth paper/).click()
  await button(page, 'Show panel').click()
  await button(page, 'References').click()
  await check('side panel')
  await expect(page.getByText('Your exploration')).toBeInViewport({ ratio: 1 })
  await expect(button(page, 'Reset to agent’s view')).toBeInViewport({ ratio: 1 })
})
