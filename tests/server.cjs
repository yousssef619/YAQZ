const http = require('http'),
  fs = require('fs'),
  path = require('path')
const base = path.resolve(__dirname, '../dist')
const types = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
}
const server = http.createServer((req, res) => {
  let p = path.resolve(base, '.' + (req.url === '/' ? '/index.html' : req.url))
  if (!p.startsWith(base + path.sep) || !fs.existsSync(p)) {
    res.writeHead(404).end()
    return
  }
  res.writeHead(200, {
    'Content-Type': types[path.extname(p)],
    'Cache-Control': p.endsWith('html') ? 'no-cache' : 'max-age=300',
  })
  fs.createReadStream(p).pipe(res)
})
module.exports = async function serve() {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  server.unref()
  return 'http://127.0.0.1:' + server.address().port + '/'
}
