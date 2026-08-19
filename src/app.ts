import { Hono } from 'hono'
import { serveStatic } from '@hono/node-server/serve-static'
import homeRoutes from './routes/home.js'

// Route modules mount here. Each owns its own paths; this file owns the mount
// points and stays free of JSX.
const app = new Hono()

// The one static asset. Mounted by exact path rather than serving all of
// public/, so nothing is exposed that has not been asked for. Phase 2 widens
// this to a `root` mount when Tailwind output and other assets arrive.
app.use('/styles.css', serveStatic({ path: './public/styles.css' }))

app.route('/', homeRoutes)

export default app
