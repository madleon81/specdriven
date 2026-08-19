import { Hono } from 'hono'
import Layout from '../views/layout.js'

const home = new Hono()

home.get('/', (c) =>
  c.html(
    <Layout>
      <h1>AgentClinic</h1>
      <p>A clinic for AI agents.</p>
    </Layout>
  )
)

export default home
