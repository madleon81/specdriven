import { describe, expect, it } from 'vitest'
import app from './app.js'

// The mount points, not the pages. The stylesheet is served by exact path from
// the process working directory, so this also catches the case where that path
// stops resolving.
describe('app mounts', () => {
  describe('GET /styles.css', () => {
    it('serves the stylesheet as CSS', async () => {
      const res = await app.request('/styles.css')

      expect(res.status).toBe(200)
      expect(res.headers.get('content-type')).toMatch(/text\/css/)
    })

    // A wrong root/path in serveStatic falls through to the routes and answers
    // 200 with HTML, which looks fine until nothing on the page is styled.
    it('serves CSS rather than falling through to a page', async () => {
      const body = await (await app.request('/styles.css')).text()

      expect(body).not.toContain('<!DOCTYPE html>')
      expect(body).toContain('.site-header')
    })

    // Mobile-first, per tech-stack.md § "Responsive design": the base rules are
    // the phone layout and a query only ever adds at a wider viewport. A
    // max-width query makes the narrow layout an override of the wide one, which
    // is the inversion the rule exists to prevent — and the one a later phase
    // would copy.
    //
    // Asserted on the query conditions, not on the substring: `max-width` is a
    // declaration here three times and is the fluid-layout rule working. A test
    // banning the string would fail on the CSS this rule requires.
    it('serves a mobile-first stylesheet', async () => {
      const body = await (await app.request('/styles.css')).text()
      const conditions = body.match(/@media[^{]+/g) ?? []

      expect(conditions.length).toBeGreaterThan(0)
      expect(conditions.filter((q) => q.includes('min-width'))).toHaveLength(
        conditions.length
      )
      expect(conditions.filter((q) => q.includes('max-width'))).toHaveLength(0)
    })
  })

  // Phase 1 has one route and one asset. A real 404 page is Phase 16; until
  // then this asserts the absence, so a route arriving early is visible here.
  it('has no route beyond / and the stylesheet', async () => {
    for (const path of ['/agents', '/ailments', '/therapies', '/dashboard']) {
      expect((await app.request(path)).status).toBe(404)
    }
  })
})
