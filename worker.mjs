const json=(value,status=200)=>Response.json(value,{status,headers:{"Cache-Control":"private, no-store"}})
const error=(message,status)=>json({error:message},status)
const digest=async code=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(code))),b=>b.toString(16).padStart(2,"0")).join("")
export async function api(req,db,user){
 if(!user)return error("Sign in to access your planner.",401)
 const url=new URL(req.url)
 if(req.method!=="POST"||req.headers.get("content-type")!=="application/json"||req.headers.get("origin")!==url.origin)return error("Invalid request",403)
 const body=await req.json()
 const {action,id}=body
 const sql=(query,...args)=>db.prepare(query).bind(...args)
 if(action==="list"){
  for(const kind of ["personal","shared"])await sql("INSERT OR IGNORE INTO boards(id,owner,kind) VALUES(?,?,?)",crypto.randomUUID(),user,kind).run()
  return json((await sql("SELECT id, CASE WHEN owner=? THEN kind ELSE 'joined' END AS kind,guest IS NOT NULL AS paired FROM boards WHERE owner=? OR guest=? ORDER BY kind,id",user,user,user).all()).results)
 }
 if(action==="join"){
  const row=await sql("UPDATE boards SET guest=?,invite=NULL WHERE invite=? AND expires>? AND owner<>? AND guest IS NULL AND kind='shared' RETURNING id",user,await digest(String(body.code)),Date.now(),user).first()
  return row?json(row):error("Invalid, expired or already used code.",400)
 }
 if(typeof id!=="string")return error("Choose a planner.",400)
 if(action==="invite"){
  const code=crypto.randomUUID()
  const row=await sql("UPDATE boards SET invite=?,expires=? WHERE id=? AND owner=? AND kind='shared' AND guest IS NULL RETURNING id",await digest(code),Date.now()+86400000,id,user).first()
  if(row)return json({code})
 }
 if(action==="disconnect"){
  const row=await sql("UPDATE boards SET guest=NULL,invite=NULL WHERE id=? AND kind='shared' AND (owner=? OR guest=?) RETURNING id",id,user,user).first()
  if(row)return json(row)
 }
 if(action==="load"){
  const row=await sql("SELECT revision,data FROM boards WHERE id=? AND (owner=? OR guest=?)",id,user,user).first()
  if(row)return json({revision:row.revision,data:JSON.parse(row.data)})
 }
 if(action==="save"){
  const data=JSON.stringify(body.data)
  if(!Array.isArray(body.data?.tasks)||data.length>500000||!Number.isInteger(body.revision))return error("Invalid planner or size limit reached.",400)
  const row=await sql("UPDATE boards SET data=?,revision=revision+1 WHERE id=? AND revision=? AND (owner=? OR guest=?) RETURNING revision",data,id,body.revision,user,user).first()
  return row?json(row):error("Planner changed or access ended. Download your draft before reloading.",409)
 }
 return error("Access denied.",403)
}
export default {async fetch(req,env){
 const url=new URL(req.url)
 if(url.pathname==="/api")return api(req,env.DB,req.headers.get("oai-authenticated-user-id"))
 const asset=(body,type)=>new Response(body,{headers:{"Content-Type":type,"Cache-Control":"no-cache"}})
 if(url.pathname==="/sw.js")return asset(SW,"application/javascript")
 if(url.pathname==="/manifest.webmanifest")return asset(MANIFEST,"application/manifest+json")
 if(ICONS[url.pathname])return asset(Uint8Array.from(atob(ICONS[url.pathname]),c=>c.charCodeAt(0)),"image/png")
 if(url.pathname==="/download")return new Response(OFFLINE,{headers:{"Content-Type":"text/html; charset=utf-8","Content-Disposition":'attachment; filename="TargetSet.html"'}})
 return new Response(url.pathname==="/offline"?OFFLINE:PAGE,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Content-Security-Policy":"default-src 'self'; worker-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'"}})
}}
