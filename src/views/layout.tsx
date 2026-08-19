import { html } from 'hono/html'
import type { Child } from 'hono/jsx'
import Header from './components/header.js'
import Main from './components/main.js'
import Footer from './components/footer.js'

type LayoutProps = {
  title?: string
  children?: Child
}

// The page shell. This file owns the document — doctype, head, and the
// stylesheet link — and composes the three subcomponents. Pages pass their
// content as children and nothing else.
const Layout = ({ title = 'AgentClinic', children }: LayoutProps) => (
  <>
    {html`<!DOCTYPE html>`}
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <link rel="stylesheet" href="/styles.css" />
      </head>
      <body>
        <Header />
        <Main>{children}</Main>
        <Footer />
      </body>
    </html>
  </>
)

export default Layout
