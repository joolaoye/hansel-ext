import { _electron as electron, test, expect } from '@playwright/test'

test('both offline shells render the same conversation with an isolated tab configuration', async ({}, info) => {
  const snapshots: Buffer[] = []
  for (const condition of ['reproduction', 'extension']) {
    const env: Record<string, string> = { HANSEL_CONDITION: condition }
    for (const key of ['PATH', 'HOME', 'TMPDIR', 'LANG', 'SystemRoot', 'DISPLAY', 'XDG_RUNTIME_DIR']) {
      const value = process.env[key]
      if (value) env[key] = value
    }
    const app = await electron.launch({ args: ['.', '--user-data-dir=' + info.outputPath(condition)], env })
    try {
      const page = await app.firstWindow()
      await page.setViewportSize({ width: 1440, height: 1080 })
      await expect(page.getByText('Visited 12 pages, 1 failed attempt')).toBeVisible()
      const config = await page.evaluate(() => ({
        api: window.hansel, hasNode: 'require' in window || 'process' in window,
        remote: performance.getEntriesByType('resource').filter(r => /^https?:/.test(r.name)).length
      }))
      expect(config).toEqual({
        api: { tabs: condition === 'extension' ? ['Evidence', 'Failed Attempts', 'All Steps'] : ['Evidence', 'All Steps'] },
        hasNode: false, remote: 0
      })
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.all(Array.from(document.images, image => image.decode()))
      })
      const composer = page.locator('footer > div')
      await expect(composer).toHaveCSS('border', '1px solid rgb(217, 221, 226)')
      await expect(composer).toHaveCSS('border-radius', '20px')
      await expect(composer).toHaveCSS('width', '880px')
      await expect(page.locator('aside')).toHaveCSS('width', '240px')
      await expect(page.locator('[aria-current]')).toHaveCSS('border-radius', '12px')
      const answer = await page.getByText('I saved seven papers to Drive.').boundingBox()
      const copy = await page.locator('section img[src*="copy"]').boundingBox()
      expect(copy!.x).toBeCloseTo(answer!.x, 0)
      snapshots.push(await page.screenshot({ path: info.outputPath(condition + '.png'), scale: 'css' }))
      await page.keyboard.press('Tab')
      await expect(page.getByRole('textbox')).toBeFocused()
      await expect(composer).toHaveCSS('outline', 'rgb(36, 89, 196) solid 2px')
      await expect(composer).toHaveCSS('outline-offset', '2px')
      await expect(composer).toHaveCSS('border', '1px solid rgb(217, 221, 226)')
      for (const width of [901, 900, 700, 390]) {
        await page.setViewportSize({ width, height: 600 })
        await expect(page.locator('aside')).toBeVisible({ visible: width > 900 })
        await expect(composer).toBeInViewport({ ratio: 1 })
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      }
    } finally {
      await app.close()
    }
  }
  expect(snapshots[0]!.equals(snapshots[1]!)).toBe(true)
})
