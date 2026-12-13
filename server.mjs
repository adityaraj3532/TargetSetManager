import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import './build.mjs'
// Resolve the generated module only after build.mjs has run.
const {default: bundle} = await import('./dist/server/index.js')

const port = Number(process.env.PORT || 3000)
const types = {html:'text/html',css:'text/css',js:'application/javascript'}
const files = new Set(['index.html','src/styles.css','src/ui.js','src/storage.js','src/app.js'])
const assets = new Set(['/offline','/download','/icon192.png','/icon512.png','/manifest.webmanifest','/sw.js'])
createServer(async (req,res)=>{
  try {
    const url = new URL(req.url,'http://localhost')
    const file = url.pathname.slice(1) || 'index.html'
    if(files.has(file)){
      const data = await readFile(file)
      res.writeHead(200,{'Content-Type':types[file.split('.').pop()]+'; charset=utf-8','Cache-Control':'no-cache'})
      return res.end(data)
    }
    if(assets.has(url.pathname)){
      const response = await bundle.fetch(new Request(url),{})
      res.writeHead(response.status,Object.fromEntries(response.headers))
      return res.end(Buffer.from(await response.arrayBuffer()))
    }
    res.writeHead(404).end()
  } catch {
    res.writeHead(500).end('Unable to serve planner')
  }
}).listen(port,'127.0.0.1',()=>console.log('TargetSet running at http://localhost:'+port))
