import { describe, expect, it } from 'vitest'
import app from '../app.js'

// The contract under test is requirements.md § "Home page content" for
// Phase 1. Requests go through app.request() — Hono's in-process entry point —
// so nothing here listens on a port.
const getHome = () => app.request('/')
const homeBody = async () => (await getHome()).text()

describe('GET /', () => {
  it('responds 200 with HTML', async () => {
    const res = await getHome()

    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toMatch(/text\/html/)
  })

  it('returns a complete document, not a fragment', async () => {
    const body = await homeBody()

    expect(body.startsWith('<!DOCTYPE html>')).toBe(true)
    expect(body).toContain('<html lang="en">')
    expect(body).toContain('</html>')
  })

  it('renders the documented head', async () => {
    const body = await homeBody()

    expect(body).toContain('<meta charset="utf-8"')
    expect(body).toContain('name="viewport"')
    expect(body).toContain('<title>AgentClinic</title>')
    expect(body).toContain('<link rel="stylesheet" href="/styles.css"')
  })

  it('renders the page content inside main', async () => {
    const body = await homeBody()

    expect(body).toMatch(
      /<main class="site-main">.*<h1>AgentClinic<\/h1>.*<p>A clinic for AI agents\.<\/p>.*<\/main>/s
    )
  })

  it('renders header, main and footer as siblings in that order', async () => {
    const body = await homeBody()

    const order = ['site-header', 'site-main', 'site-footer'].map((cls) =>
      body.indexOf(`class="${cls}"`)
    )

    expect(order.every((i) => i > -1)).toBe(true)
    expect(order).toEqual([...order].sort((a, b) => a - b))
  })

  // The JSX pragma failing over to React's runtime produces an escaped string
  // that renders as visible tags rather than markup — a page that "works" in a
  // browser until you look at it.
  it('emits real markup rather than escaped JSX', async () => {
    const body = await homeBody()

    expect(body).not.toContain('&lt;h1&gt;')
  })

  // Phase 1 ships no client-side JavaScript, per mission.md § Principles, and
  // no nav — every link would 404 until Phase 5.
  it('ships no script tag and no nav links', async () => {
    const body = await homeBody()

    expect(body).not.toContain('<script')
    for (const path of ['/agents', '/ailments', '/therapies', '/dashboard']) {
      expect(body).not.toContain(`href="${path}"`)
    }
  })
})
