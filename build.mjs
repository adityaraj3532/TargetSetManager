import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
mkdirSync('dist/server',{recursive:true})
const read=file=>readFileSync(file,'utf8')
const source=read('index.html')
const page=source.replace('const hosted = false','const hosted = true')
const offline=source.replace('const deviceOnly = false','const deviceOnly = true')
const assets={}
for(const file of ['icon192.png','icon512.png'])assets['/'+file]=readFileSync(file).toString('base64')
const manifest=read('manifest.webmanifest')
const version=createHash('sha256').update(offline+manifest+JSON.stringify(assets)+read('sw.js')).digest('hex').slice(0,16)
const bundle={PAGE:page,OFFLINE:offline,ICONS:assets,MANIFEST:manifest,SW:read('sw.js').replace('BUILD_HASH',version)}
writeFileSync('dist/server/index.js',Object.entries(bundle).map(([k,v])=>'const '+k+'='+JSON.stringify(v)+';').join('\n')+'\n'+read('worker.mjs'))
