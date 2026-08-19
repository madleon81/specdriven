import type { Child } from 'hono/jsx'

// The page container. Thin on purpose: this is the one place the content width
// and page padding are decided, so no page decides them for itself.
const Main = ({ children }: { children?: Child }) => (
  <main class="site-main">{children}</main>
)

export default Main
