import { createServer } from 'node:http'
import { build } from './build.mjs'
const port = Number(process.env.PORT || 3010)
const server = createServer((req,res) => {
  if (req.url.split('?')[0] !== '/') return res.writeHead(404).end()
  try {
    const page = build()
    res.writeHead(200, {'content-type':'text/html; charset=utf-8','cache-control':'no-store'}).end(page)
  } catch (err) {
    console.error(err)
    res.writeHead(500).end('Build failed. See terminal for details.')
  }
})
server.listen(port, '127.0.0.1', () => console.log('Card order flow at http://127.0.0.1:' + port))

