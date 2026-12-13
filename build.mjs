import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
mkdirSync('dist/server',{recursive:true})
const read=file=>readFileSync(file,'utf8')
// Keep the downloadable planner self-contained, even without a local server.
const inline = file => read(file).replace(/^./gm, c=>'    '+c)
const source = read('index.html')
  .replace('<link rel="stylesheet" href="src/styles.css">',()=>'<style>\n'+inline('src/styles.css')+'  </style>')
  .replace(/(?:  <script src="src\/\w+\.js"><\/script>\n)+/, tags=>{
    const files = [...tags.matchAll(/src="([^"]+)"/g)].map(match=>match[1])
    return '  <script>\n'+files.map(inline).join('')+'  </script>\n'
  })
writeFileSync('dist/TargetSet.html',source.replace('const deviceOnly = false','const deviceOnly = true'))
const page=source.replace('const hosted = false','const hosted = true')
const offline=source.replace('const deviceOnly = false','const deviceOnly = true')
const assets={}
for(const file of ['icon192.png','icon512.png'])assets['/'+file]=readFileSync(file).toString('base64')
const manifest=read('manifest.webmanifest')
const version=createHash('sha256').update(offline+manifest+JSON.stringify(assets)+read('sw.js')).digest('hex').slice(0,16)
const bundle={PAGE:page,OFFLINE:offline,ICONS:assets,MANIFEST:manifest,SW:read('sw.js').replace('BUILD_HASH',version)}
writeFileSync('dist/server/index.js',Object.entries(bundle).map(([k,v])=>'const '+k+'='+JSON.stringify(v)+';').join('\n')+'\n'+read('worker.mjs'))
