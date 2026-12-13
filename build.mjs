import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
mkdirSync('dist/server',{recursive:true})
const page=readFileSync('index.html','utf8').replace('const hosted = false','const hosted = true')
writeFileSync('dist/server/index.js','const PAGE='+JSON.stringify(page)+';\n'+readFileSync('worker.mjs','utf8'))
