import { Hono } from 'hono'
import { html } from 'hono/html'

const home = new Hono()

home.get('/', (c) =>
  c.html(
    <>
      {html`<!DOCTYPE html>`}
      <html lang="en">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>AgentClinic</title>
        </head>
        <body>
          <h1>AgentClinic</h1>
          <p>A clinic for AI agents.</p>
        </body>
      </html>
    </>
  )
)

export default home
