import { Hono } from 'hono'
import homeRoutes from './routes/home.js'

// Route modules mount here. Each owns its own paths; this file owns the mount
// points and stays free of JSX.
const app = new Hono().route('/', homeRoutes)

export default app
