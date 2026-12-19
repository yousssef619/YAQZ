// Produce the file:// preview from the production assets, including local fonts.
import { readFileSync as read, writeFileSync as write } from 'node:fs'
import { extname } from 'node:path'
const types = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
}
function embed(name) {
  const type = types[extname(name)]
  if (!type) throw Error('Unknown asset ' + name)
  return 'data:' + type + ';base64,' + read('dist/assets/' + name).toString('base64')
}
const source = read('dist/index.html', 'utf8')
const scriptName = source.match(/src="\.\/assets\/(.+?\.js)"/)[1]
const styleName = source.match(/href="\.\/assets\/(.+?\.css)"/)[1]
const js = read('dist/assets/' + scriptName, 'utf8')
  .replace(/new URL\("([^"]+)",import\.meta\.url\)\.href/g, (_, name) =>
    JSON.stringify(embed(name)),
  )
  .replace(/<\/script/gi, '<\\/script')
const css = read('dist/assets/' + styleName, 'utf8').replace(
  /url\(\.\/([^)]+)\)/g,
  (_, name) => 'url(' + embed(name) + ')',
)
const html = source
  .replace(/<link rel="icon"[^>]+>/, '')
  .replace(/<script type="module".*?<\/script>/, () => '<script type="module">' + js + '</script>')
  .replace(/<link rel="stylesheet".*?>/, () => '<style>' + css + '</style>')
write(process.argv[2] || 'standalone.html', html)
