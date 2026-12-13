const hosted = false;
const deviceOnly = false;
$("offlineLink").hidden=!hosted
if(!hosted){
  $("deviceTools").hidden=false
  $("restore").onclick=()=>$("upload").click()
  $("availability").textContent="Stored locally. Back up regularly. No cloud sync."
  if(deviceOnly && location.protocol!=="file:"){
    $("portable").hidden=false
    $("cloudLink").href="/"
    const instructions="Use Install app in Chrome or Edge, or Share → Add to Home Screen on iPhone."
    $("install").hidden=false
    let promptEvent
    window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();promptEvent=event})
    $("install").onclick=async()=>{
      if(!promptEvent){alert(instructions);return}
      await promptEvent.prompt()
      promptEvent=null
    }
    window.addEventListener("appinstalled",()=>{$("install").hidden=true})
    if(matchMedia("(display-mode: standalone)").matches||navigator.standalone)$("install").hidden=true
    $("availability").textContent="Preparing offline access…"
    const fallback=()=>$("availability").textContent="Offline setup unavailable. Use Download app to save a standalone copy."
    if("serviceWorker" in navigator){
      navigator.serviceWorker.register("/sw.js").then(async registration=>{
        const timeout=setTimeout(fallback,15000)
        await navigator.serviceWorker.ready
        clearTimeout(timeout)
        $("availability").textContent="Ready offline · Saved on this device only. Import a backup to bring over your tasks."
      }).catch(fallback)
    }else fallback()
  }
}
let boards=[],active,revision,dirty=false,sending=false,timer,loading=false;
const status=message=>$("sync").textContent=message;
async function request(action,extra={}){
  const res=await fetch("/api",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,id:active,...extra})})
  const result=await res.json()
  if(!res.ok)throw Error(result.error||"Could not reach planner")
  return result
}
function normalize(data){
  if(!data||!Array.isArray(data.tasks)||!data.notes||!data.goals)throw Error("Invalid planner file")
  data.schedules??={}
  for(const t of data.tasks){
    if(typeof t.name!=="string"||!/^\d{4}-\d\d-\d\d$/.test(t.date)||!/^\d\d:\d\d$/.test(t.start)||!/^\d\d:\d\d$/.test(t.end)||!["Personal","Work","Study","Health"].includes(t.category))throw Error("Invalid task")
    t.completedDates??=t.done?[t.date]:[]
    delete t.done
  }
  return data
}
async function flush(){
  if(sending||!dirty)return
  sending=true
  try{
    while(dirty){
      dirty=false
      revision=(await request("save",{revision,data:db})).revision
    }
    status("Saved online")
  }catch(e){dirty=true;status("Unsaved. "+e.message)}
  finally{sending=false}
}
async function refresh(id,manual=false){
  if(loading||dirty||sending||$("modal").open)return
  loading=true
  const before=revision
  if(manual)$("workspace").inert=true
  try{
    const row=await request("load",{id})
    if(dirty||sending||revision!==before||$("modal").open)return
    if(manual||row.revision!==revision){
      db=normalize(row.data)
      active=id;revision=row.revision
      $("board").value=id
      const board=boards.find(b=>b.id===id)
      $("invite").hidden=board.kind!=="shared"||board.paired
      $("disconnect").hidden=board.kind==="personal"
      $("disconnect").textContent=board.kind==="joined"?"Leave":"Revoke access"
      $("import").hidden=board.kind!=="personal"
      $("workspace").hidden=false
      render()
    }
    status("Saved online")
  }catch(e){status(e.message)}
  finally{loading=false;$("workspace").inert=false;$("board").value=active||""}
}
async function start(preferred){
  boards=await request("list")
  let n=0
  $("board").replaceChildren(...boards.map(b=>new Option(b.kind==="personal"?"My private planner":b.kind==="shared"?(b.paired?"Shared with friend":"My shared planner"):"Friend’s planner "+(++n),b.id)))
  await refresh(preferred||boards.find(b=>b.kind==="personal").id,true)
}
function ready(){
  if(dirty||sending||loading){status("Wait for sync. If unsaved, download your draft before reloading.");$("board").value=active;return false}
  return true
}
$("board").onchange=e=>{if(ready())refresh(e.target.value,true)}
$("invite").onclick=async()=>{
  if(!ready()||!confirm("Anyone who has site access and redeems this code can view and edit this shared planner, including notes. Create a 24-hour code?"))return
  const {code}=await request("invite")
  prompt("Send this one-use code privately to your friend. They also need access to this site.",code)
}
$("join").onclick=async()=>{
  if(!ready())return
  const code=prompt("Enter your friend’s invitation code")?.trim()
  if(code)await start((await request("join",{code})).id)
}
$("disconnect").onclick=async()=>{
  if(ready()&&confirm("End sharing and invalidate any invitation? The owner keeps the shared data.")){
    await request("disconnect");location.reload()
  }
}
$("download").onclick=()=>{
  const link=document.createElement("a")
  link.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:"application/json"}))
  link.download="targetset.json";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
$("upload").onchange=async e=>{
  const file=e.target.files[0];e.target.value=""
  if(!file||!ready())return
  const incoming=normalize(JSON.parse(await file.text()))
  if(ready()&&confirm("Replace the current planner with the imported backup?")){
    db=incoming;render();save()
  }
}
if(hosted){
  $("cloud").hidden=false;$("workspace").hidden=true
  $("saved").textContent="Auto-save enabled"
  window.onunhandledrejection=e=>status(e.reason.message)
  window.onbeforeunload=e=>{if(dirty||sending){e.preventDefault();e.returnValue=""}}
  setInterval(()=>{if(active&&!document.hidden&&document.activeElement!==$("notes"))refresh(active)},10000)
}
