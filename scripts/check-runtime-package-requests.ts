import process from 'node:process'
import { chromium } from 'playwright-extra'
import type { Locator, Page } from 'playwright'
import stealthPlugin from 'puppeteer-extra-plugin-stealth'

chromium.use(stealthPlugin())

type RuntimeRequestCheckResult = {
  allowedDelta: number
  ok: boolean
  operation: string
  requestDelta: number
  skipped?: boolean
}

type RuntimePackageDebugEvent = {
  changedParams?: string
  changedParamsCount?: number
  reason?: string
  songId?: string
  status?: string
}

type ScriptOptions = {
  baseUrl: string
  slugs: string[]
}

const options = parseOptions(process.argv.slice(2))

main().catch(error => {
  console.error(error)
  process.exit(1)
})

async function main() {
  const browser = await chromium.launch({ headless: true })
  const allResults: Array<{
    slug: string
    initialRuntimeRequestCount: number
    packageDebugEvents: RuntimePackageDebugEvent[]
    results: RuntimeRequestCheckResult[]
  }> = []

  try {
    for (const slug of options.slugs) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
      const runtimeRequests: string[] = []
      const consoleErrors: string[] = []

      page.on('request', request => {
        const url = request.url()
        if (url.includes('/api/kuailepu-runtime/')) {
          runtimeRequests.push(url)
        }
      })
      page.on('console', message => {
        if (message.type() === 'error') {
          consoleErrors.push(message.text())
        }
      })
      page.on('pageerror', error => {
        consoleErrors.push(error.message)
      })

      await page.goto(`${options.baseUrl}/song/${slug}`, {
        waitUntil: 'networkidle',
        timeout: 60000
      })
      await page.waitForTimeout(800)

      const initialRuntimeRequestCount = runtimeRequests.length
      const results: RuntimeRequestCheckResult[] = []

      await recordOperation({
        allowedDelta: 0,
        name: 'listen-open',
        page,
        results,
        runtimeRequests,
        run: async () => {
          await clickFirstVisible(
            page.getByRole('button', {
              name: /listen|open audio playback controls/i
            })
          )
        }
      })

      await ensureDesktopMoreToolsOpen(page)

      await recordOperation({
        allowedDelta: 0,
        name: 'metronome-toggle',
        page,
        results,
        runtimeRequests,
        run: async () => {
          await clickOptionalFirstVisible(
            page.locator('button[aria-label^="Metronome:"]')
          )
        }
      })

      await recordOperation({
        allowedDelta: 0,
        name: 'lyrics-toggle',
        page,
        results,
        runtimeRequests,
        run: async () => {
          await clickOptionalFirstVisible(
            page.locator('button[aria-label^="Lyrics:"]')
          )
        }
      })

      await recordOperation({
        allowedDelta: 0,
        name: 'measure-numbers-toggle',
        page,
        results,
        runtimeRequests,
        run: async () => {
          await clickOptionalFirstVisible(
            page.locator('button[aria-label^="Measure Numbers:"]')
          )
        }
      })

      await recordOperation({
        allowedDelta: 0,
        name: 'fingering-chart-toggle',
        page,
        results,
        runtimeRequests,
        run: async () => {
          await clickOptionalFirstVisible(
            page.locator('button[aria-label^="Fingering Chart:"]')
          )
        }
      })

      await recordOperation({
        allowedDelta: 0,
        name: 'instrument-change',
        page,
        results,
        runtimeRequests,
        run: async () => {
          await selectDifferentOption(
            page.locator('select[aria-label="Instrument"]')
          )
        }
      })

      await recordOperation({
        allowedDelta: 0,
        name: 'fingering-change',
        page,
        results,
        runtimeRequests,
        run: async () => {
          await selectDifferentOption(
            page.locator(
              'select[aria-label="Ocarina Key"], ' +
                'select[aria-label="Recorder Setup"], ' +
                'select[aria-label="Whistle Key"], ' +
                'select[aria-label="Fingering"]'
            )
          )
        }
      })

      await recordOperation({
        allowedDelta: 0,
        name: 'diagram-direction-change',
        page,
        results,
        runtimeRequests,
        run: async () => {
          await selectDifferentOption(
            page.locator('select[aria-label="Diagram Direction"]')
          )
        }
      })

      await recordOperation({
        allowedDelta: 0,
        name: 'zoom-change',
        page,
        results,
        runtimeRequests,
        run: async () => {
          await selectDifferentOption(
            page.locator('select[aria-label="Zoom"]')
          )
        }
      })

      await recordOperation({
        allowedDelta: 0,
        name: 'layout-change',
        page,
        results,
        runtimeRequests,
        run: async () => {
          await selectDifferentOption(
            page.locator('#song-page-more-controls select[aria-label="Layout"]')
          )
        }
      })

      await recordOperation({
        allowedDelta: 0,
        name: 'note-label-change',
        page,
        results,
        runtimeRequests,
        run: async () => {
          await selectDifferentOption(
            page.locator('#song-page-more-controls select[aria-label="Note Labels"]')
          )
        }
      })

      const packageDebugEvents = await page
        .evaluate(() => window.__PUBLIC_RUNTIME_PACKAGE_REQUESTS__ ?? [])
        .catch(() => [] as RuntimePackageDebugEvent[])

      await page.close()

      if (consoleErrors.length > 0) {
        throw new Error(
          `Console/page errors on ${slug}:\n${consoleErrors.map(error => `- ${error}`).join('\n')}`
        )
      }

      allResults.push({
        slug,
        initialRuntimeRequestCount,
        packageDebugEvents,
        results
      })
    }
  } finally {
    await browser.close()
  }

  console.log(JSON.stringify(allResults, null, 2))

  const failedResults = allResults.flatMap(result =>
    result.results
      .filter(item => !item.ok)
      .map(item => `${result.slug}:${item.operation} delta=${item.requestDelta}`)
  )

  if (failedResults.length > 0) {
    console.error(`Runtime package request regression detected:\n${failedResults.join('\n')}`)
    process.exit(1)
  }
}

async function recordOperation({
  allowedDelta,
  name,
  page,
  results,
  runtimeRequests,
  run
}: {
  allowedDelta: number
  name: string
  page: Page
  results: RuntimeRequestCheckResult[]
  runtimeRequests: string[]
  run: () => Promise<void>
}) {
  const beforeCount = runtimeRequests.length
  let skipped = false
  try {
    if (name !== 'listen-open') {
      await ensureDesktopMoreToolsOpen(page)
    }
    await run()
  } catch (error) {
    if (error instanceof OptionalControlMissingError) {
      skipped = true
    } else {
      throw error
    }
  }
  await page.waitForTimeout(900)
  const requestDelta = runtimeRequests.length - beforeCount
  results.push({
    allowedDelta,
    ok: skipped || requestDelta <= allowedDelta,
    operation: name,
    requestDelta,
    skipped
  })
}

async function ensureDesktopMoreToolsOpen(page: Page) {
  const panel = page.locator('#song-page-more-controls')
  if (await panel.isVisible().catch(() => false)) {
    return
  }
  await clickFirstVisible(page.locator('.page-function-zone-desktop-more-button'))
  await panel.waitFor({ state: 'visible', timeout: 10000 })
}

async function clickFirstVisible(locator: Locator) {
  const count = await locator.count()
  for (let index = 0; index < count; index += 1) {
    const candidate = locator.nth(index)
    if (await candidate.isVisible().catch(() => false)) {
      await candidate.click({ timeout: 20000 })
      return
    }
  }
  throw new Error('No visible locator matched.')
}

async function clickOptionalFirstVisible(locator: Locator) {
  const count = await locator.count()
  for (let index = 0; index < count; index += 1) {
    const candidate = locator.nth(index)
    if (await candidate.isVisible().catch(() => false)) {
      await candidate.click({ timeout: 20000 })
      return
    }
  }
  throw new OptionalControlMissingError()
}

async function selectDifferentOption(locator: Locator) {
  const select = await firstVisible(locator)
  if (!select) {
    throw new OptionalControlMissingError()
  }

  const selectedValue = await select.inputValue()
  const options = await select.locator('option').evaluateAll(optionElements =>
    optionElements.map(option => option.getAttribute('value') ?? '')
  )
  const nextValue = options.find(value => value && value !== selectedValue)
  if (!nextValue) {
    throw new OptionalControlMissingError()
  }
  await select.selectOption(nextValue)
}

async function firstVisible(locator: Locator) {
  const count = await locator.count()
  for (let index = 0; index < count; index += 1) {
    const candidate = locator.nth(index)
    if (await candidate.isVisible().catch(() => false)) {
      return candidate
    }
  }
  return null
}

function parseOptions(args: string[]): ScriptOptions {
  let baseUrl = 'http://127.0.0.1:3000'
  const slugs: string[] = []

  for (const arg of args) {
    if (arg.startsWith('--base-url=')) {
      baseUrl = arg.slice('--base-url='.length).replace(/\/$/, '')
      continue
    }
    if (arg.startsWith('--slug=')) {
      slugs.push(arg.slice('--slug='.length))
      continue
    }
    if (arg.trim()) {
      slugs.push(arg)
    }
  }

  return {
    baseUrl,
    slugs: slugs.length > 0 ? slugs : ['happy-birthday-to-you']
  }
}

class OptionalControlMissingError extends Error {}
