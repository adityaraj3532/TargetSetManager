import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Script} from 'node:vm'
import app from './dist/server/index.js'
const get = async path => (await app.fetch(new Request('https://test'+path),{})).text()
const offline = await get('/offline')
assert.equal(offline,await get('/download'))
assert.equal(offline,readFileSync('dist/TargetSet.html','utf8'))
assert.match(offline,/const deviceOnly = true/)
assert.match(await get('/'),/const hosted = true/)
assert.doesNotMatch(offline,/src="src\//)
new Script(offline.split('<script>')[1].split('</script>')[0])
console.log('Planner builds passed')
