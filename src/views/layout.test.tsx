import { describe, expect, it } from 'vitest'
import type { HtmlEscapedString } from 'hono/utils/html'
import Layout from './layout.js'

// The shell rendered directly, with no route and no app involved. A Hono JSX
// expression is an HtmlEscapedString or a promise of one, so awaiting it is
// what renders it — the same thing c.html() does downstream. The type is spelled
// out rather than written as JSX.Element, which is not a global namespace under
// jsx: "react-jsx".
const render = async (el: HtmlEscapedString | Promise<HtmlEscapedString>) =>
  String(await el)

describe('Layout', () => {
  it('owns the document', async () => {
    const html = await render(<Layout />)

    expect(html.startsWith('<!DOCTYPE html>')).toBe(true)
    expect(html).toContain('<html lang="en">')
    expect(html).toContain('</html>')
  })

  // The shell owns the viewport meta, so it is on every page. Without it a phone
  // lays out at ~980px and every media query in the stylesheet is dead code —
  // and the page still looks right at desktop width, which is where it gets
  // reviewed. That invisibility is why it is asserted rather than remembered.
  it('carries the viewport meta that makes the stylesheet responsive', async () => {
    const html = await render(<Layout />)

    expect(html).toContain(
      '<meta name="viewport" content="width=device-width, initial-scale=1"'
    )
  })

  // The doctype goes through hono/html rather than JSX, which is the one place
  // in the shell where getting it wrong produces visible text at the top of
  // every page instead of a parse directive.
  it('emits the doctype as markup, exactly once', async () => {
    const html = await render(<Layout />)

    expect(html).not.toContain('&lt;!DOCTYPE')
    expect(html.match(/<!DOCTYPE html>/g)).toHaveLength(1)
  })

  it('renders the three regions in order, with no page content required', async () => {
    const html = await render(<Layout />)

    const order = ['site-header', 'site-main', 'site-footer'].map((cls) =>
      html.indexOf(`class="${cls}"`)
    )

    expect(order.every((i) => i > -1)).toBe(true)
    expect(order).toEqual([...order].sort((a, b) => a - b))
  })

  describe('title', () => {
    it('defaults to the clinic name', async () => {
      const html = await render(<Layout />)

      expect(html).toContain('<title>AgentClinic</title>')
    })

    // The non-default path. Nothing passes a title until Phase 16's page-title
    // pass, which is exactly why it is asserted here rather than discovered
    // then — requirements.md § Decision 5 keeps the prop for that phase.
    it('uses the title it is given', async () => {
      const html = await render(<Layout title="Ailments · AgentClinic" />)

      expect(html).toContain('<title>Ailments · AgentClinic</title>')
      expect(html).not.toContain('<title>AgentClinic</title>')
    })

    // From Phase 5 the title carries database values — an agent's name, an
    // ailment's. A title that interpolates rather than escapes is an injection
    // point, and it is in the shell, so it would be one on every page at once.
    it('escapes the title rather than interpolating it', async () => {
      const html = await render(<Layout title={'<script>alert(1)</script>'} />)

      expect(html).not.toContain('<script>')
      expect(html).toContain('&lt;script&gt;')
    })
  })

  describe('children', () => {
    it('places page content inside main', async () => {
      const html = await render(
        <Layout>
          <h1>Ailments</h1>
        </Layout>
      )

      expect(html).toMatch(/<main class="site-main">.*<h1>Ailments<\/h1>.*<\/main>/s)
    })

    it('keeps sibling children in order', async () => {
      const html = await render(
        <Layout>
          <h1>Ailments</h1>
          <p>What can be wrong.</p>
        </Layout>
      )

      expect(html).toMatch(/<h1>Ailments<\/h1>\s*<p>What can be wrong\.<\/p>/)
    })

    // A page's h1 is its own title, not the site name — so the brand in the
    // header and the page heading are separate strings and the shell supplies
    // only the first.
    it('supplies the brand but no page heading of its own', async () => {
      const html = await render(<Layout />)

      expect(html).toContain('class="brand"')
      expect(html).not.toContain('<h1>')
    })
  })
})
