import {DatabaseSync} from "node:sqlite"
import {readFileSync} from "node:fs"
import assert from "node:assert/strict"
import {api} from "./worker.mjs"
const database=new DatabaseSync(":memory:")
database.exec(readFileSync("drizzle/0001.sql","utf8"))
const db={prepare:q=>({bind:(...params)=>{
 const s=database.prepare(q)
 return {first:()=>s.get(...params),all:()=>({results:s.all(...params)}),run:()=>s.run(...params)}
}})}
async function call(user,action,id,extra={},status=200){
 const res=await api(new Request("https://test/api",{method:"POST",headers:{origin:"https://test","Content-Type":"application/json"},body:JSON.stringify({action,id,...extra})}),db,user)
 assert.equal(res.status,status)
 return res.json()
}
await call(null,"list",null,{},401)
const [personal,shared]=await call("alice","list")
const {id}=shared
await call("bob","load",personal.id,{},403)
await call("bob","load",id,{},403)
const {code}=await call("alice","invite",id)
await call("bob","join",null,{code})
await call("carol","join",null,{code},400)
const data={tasks:[],notes:{today:"hello"},goals:{}}
await call("bob","save",id,{revision:0,data})
assert.deepEqual((await call("alice","load",id)).data,data)
await call("alice","save",id,{revision:0,data},409)
await call("alice","disconnect",id)
await call("bob","load",id,{},403)
console.log("DB tests passed")
