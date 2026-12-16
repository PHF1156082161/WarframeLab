// 生成 web.json：网页层每个文件的 sha1，桌面版靠它只下变动的那几个文件
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const root = path.join(__dirname, '..')
const VERSION = (fs.readFileSync(path.join(root, 'version.js'), 'utf8').match(/'([\d.]+)'/) || [, ''])[1]
const list = fs.readdirSync(root).filter(f => /^(?:index\.html|style\.css|(?:app|version|catalog|builds|riven|rules|roster|social|guide|ocr|buildscan|zh)\.js)$/.test(f))
const files = {}
for (const rel of list.sort()) files[rel] = crypto.createHash('sha1').update(fs.readFileSync(path.join(root, rel))).digest('hex')
const man = {version: VERSION, at: new Date().toISOString(), files}
fs.writeFileSync(path.join(root, 'web.json'), JSON.stringify(man) + '\n')
const bytes = list.reduce((n, f) => n + fs.statSync(path.join(root, f)).size, 0)
console.log(`web.json: v${VERSION}, ${list.length} files, ${(bytes / 1048576).toFixed(1)} MB total`)
