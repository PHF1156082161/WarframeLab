// Local community service and read-only gateways for public game data.
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const {execFile} = require('node:child_process')
const curl = process.platform==='win32'?path.join(process.env.SystemRoot,'System32','curl.exe'):'curl'
const crypto = require('node:crypto')
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp','.wasm':'application/wasm','.traineddata':'application/octet-stream'}
// 网页层（界面和数据的 js/css/html/图片）可以被增量补丁覆盖，exe 外壳不用重打包
const WEB_FILE = /^(?:index\.html|style\.css|(?:app|version|catalog|builds|riven|rules|roster|social|guide|ocr|buildscan|zh)\.js|assets\/[a-z0-9_]+\.(?:webp|svg))$/
const webRoot = process.env.WF_WEB_ROOT || ''
// 装过更新的安装包后，旧补丁要让位给包内文件，避免覆盖目录把新内容压回去
const verParts = v => String(v).split('.').map(n => parseInt(n, 10) || 0)
if (webRoot) {
  try {
    const bundled = (fs.readFileSync(path.join(__dirname, 'version.js'), 'utf8').match(/'([\d.]+)'/) || [, ''])[1]
    const patched = JSON.parse(fs.readFileSync(path.join(webRoot, '.patch.json'), 'utf8')).version || ''
    const x = verParts(bundled), y = verParts(patched)
    for (let i = 0; i < 3; i++) {
      if (x[i] === y[i]) continue
      if (x[i] > y[i]) { fs.rmSync(webRoot, {recursive: true, force: true}); fs.mkdirSync(webRoot, {recursive: true}) }
      break
    }
  } catch {}
}
const readWeb = rel => {
  if (webRoot) { try { return fs.readFileSync(path.join(webRoot, rel)) } catch {} }
  return fs.readFileSync(path.join(__dirname, rel))
}
const sha1 = b => crypto.createHash('sha1').update(b).digest('hex')
// 增量更新的下载源，可用 WF_UPDATE_BASE / WF_UPDATE_REF 覆盖（本地测试用）
const UPDATE_REPO = 'PHF1156082161/WarframeLab'
// 分支改名后旧包仍能更新：按顺序试新分支名和旧分支名
const UPDATE_REFS = (process.env.WF_UPDATE_REF || 'doubao,codex,v1.3-codex').split(',').map(s => s.trim()).filter(Boolean)
const UPDATE_BASE = process.env.WF_UPDATE_BASE || ''
const updateBases = () => UPDATE_BASE
  ? [UPDATE_BASE.replace(/\/*$/, '/')]
  : UPDATE_REFS.flatMap(ref => [`https://cdn.jsdelivr.net/gh/${UPDATE_REPO}@${ref}/`,
      `https://raw.githubusercontent.com/${UPDATE_REPO}/${ref}/`,
      `https://ghproxy.net/https://raw.githubusercontent.com/${UPDATE_REPO}/${ref}/`])
const pullWeb = async rel => {
  let last = null
  for (const base of updateBases()) {
    try {
      const url = base + rel + (base.includes('jsdelivr') ? '?t=' + Date.now() : '')
      const r = await fetch(url, {signal: AbortSignal.timeout(15000), headers: {'User-Agent': 'WarframeLab', 'Accept': '*/*'}})
      if (!r.ok) throw Error('HTTP ' + r.status)
      return Buffer.from(await r.arrayBuffer())
    } catch (e) { last = e }
  }
  throw last || Error('unavailable')
}
const readManifest = async () => {
  const man = JSON.parse((await pullWeb('web.json')).toString('utf8'))
  if (!man || typeof man.files !== 'object' || !man.files) throw Error('bad manifest')
  return man
}
const pendingFiles = man => Object.keys(man.files).filter(rel => {
  if (!WEB_FILE.test(rel)) return false
  try { return sha1(readWeb(rel)) !== man.files[rel] } catch { return true }
})
const applyManifest = async man => {
  const rels = pendingFiles(man), files = [], missing = []
  let bytes = 0
  for (const rel of rels) {
    const body = await pullWeb(rel)
    if (sha1(body) !== man.files[rel]) { missing.push(rel); continue }
    const dest = path.join(webRoot, rel)
    fs.mkdirSync(path.dirname(dest), {recursive: true})
    fs.writeFileSync(dest + '.tmp', body)
    fs.renameSync(dest + '.tmp', dest)
    files.push(rel)
    bytes += body.length
  }
  if (files.length) fs.writeFileSync(path.join(webRoot, '.patch.json'), JSON.stringify({version: man.version || '', at: new Date().toISOString(), files}))
  return {files, bytes, missing}
}
let root = '127.0.0.1:16738'
let lastSeen = Date.now()
// 桌面版（Electron）由窗口关闭结束进程，不再用页面心跳判断退出
const desktop = process.env.WF_DESKTOP === '1'
// 页面心跳会话：全部页面关闭后自动退出，不再需要「停止工具.vbs」
const sessions = new Map()
const live = new Set()
const SESSION_TTL = 180000
const CLOSE_GRACE = 5000
let sawSession = false
let stopTimer = null
const allClosed = () => !live.size && !sessions.size
function scheduleStop(){
  if(stopTimer)return
  stopTimer = setTimeout(()=>{
    stopTimer = null
    if(!allClosed())return
    server.close(()=>process.exit(0))
    setTimeout(()=>process.exit(0),1500).unref()
  },CLOSE_GRACE)
  stopTimer.unref?.()
}
const idleIndex = process.argv.indexOf('--idle')
const idleSeconds = idleIndex > 0 ? Math.max(120, Number.parseInt(process.argv[idleIndex + 1], 10) || 0) : 0
const {community,weapons,arsenal,rulerKeys,publicURL}=require('./community.cjs')
const boardCache=new Map()
const pending=new Map()
let lastBoard=0
const fetchBoard=async(weapon,ruler)=>{
  const key=weapon+'/'+ruler
  const cached=boardCache.get(key)
  if(cached&&Date.now()-cached.at<3600000)return cached
  if(pending.has(key))return pending.get(key)
  if(Date.now()-lastBoard<800||pending.size>=3)throw Error('busy')
  lastBoard=Date.now()
  const job=(async()=>{
    for(const host of ['wfsim.app','cn.wfsim.app']){
      try{
        const url='https://'+host+'/api/board/pages?weapon='+weapon+'&ruler='+ruler
        const {stdout}=await require('node:util').promisify(execFile)(curl,['-sS','--compressed','--max-time','11','--max-filesize','1048576','-w','\n%{http_code}',url],{timeout:12500,windowsHide:true,maxBuffer:1100000})
        const status=stdout.trimEnd().slice(-3)
        if(status==='429')throw Error('busy')
        const json=JSON.parse(stdout.trimEnd().slice(0,-3))
        if(status==='404'&&json.ok===false&&/not found|no published|unavailable/i.test(json.error||''))return {at:Date.now(),weapon,ruler,rows:[]}
        if(status!=='200'||!json.ok||json.weapon!==weapon||json.ruler!==ruler||!Array.isArray(json.rows))continue
        const rows=json.rows.filter(r=>r.benchmark===ruler&&Number.isFinite(r.score)&&Array.isArray(r.mods)).slice(0,3)
        const data={at:Date.now(),weapon,ruler,rows,revision:json.revision}
        if(boardCache.size>=100)boardCache.delete(boardCache.keys().next().value)
        boardCache.set(key,data)
        return data
      }catch(e){if(e.message==='busy')throw e}
    }
    throw Error('unavailable')
  })()
  pending.set(key,job)
  try{return await job}finally{pending.delete(key)}
}

const cache = new Map()
const edition=fs.existsSync(path.join(__dirname,'assets/tesseract/tesseract.min.js'))?'full':'lite'
let lastRequest = 0
const server = http.createServer(async (req,res)=>{
  lastSeen = Date.now()
  const send=(status,body,type='text/plain')=>{
    res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://cdn.jsdelivr.net; worker-src 'self' blob:; connect-src 'self' data: https://cdn.jsdelivr.net https://api.github.com; img-src 'self' blob: data: https://huiji-public.huijistatic.com https://cdn.jsdelivr.net; frame-ancestors 'none'; base-uri 'none'"})
    res.end(body)
  }
  if(req.headers.host!=='127.0.0.1:'+req.socket.localPort&&(!publicURL||req.headers.host!==new URL(publicURL).host))return send(403,'Forbidden')
  if(req.headers.origin&&req.headers.origin!==(publicURL||'http://127.0.0.1:'+req.socket.localPort))return send(403,'Forbidden')
  if(req.url==='/events'&&!desktop){
    res.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-store','Connection':'keep-alive','X-Content-Type-Options':'nosniff'})
    res.write('retry: 4000\n\n')
    live.add(res)
    sawSession=true
    if(stopTimer){clearTimeout(stopTimer);stopTimer=null}
    const ping=setInterval(()=>{try{res.write(': ping\n\n')}catch{}},20000)
    ping.unref?.()
    req.on('close',()=>{
      clearInterval(ping)
      live.delete(res)
      // 长连接全断开视为页面已关，心跳记录同步作废，避免拖到心跳有效期
      if(!live.size)sessions.clear()
      if(sawSession&&allClosed())scheduleStop()
    })
    return
  }
  const beat=req.url.match(/^\/(alive|bye)\?id=([a-z0-9]{6,64})(&fresh=1)?$/)
  if(beat&&!desktop){
    if(beat[1]==='alive'){
      if(beat[3])sessions.clear()
      sessions.set(beat[2],Date.now())
      sawSession=true
      if(stopTimer){clearTimeout(stopTimer);stopTimer=null}
    }else{
      sessions.delete(beat[2])
      if(sawSession&&allClosed())scheduleStop()
    }
    return send(200,'ok')
  }
  if(req.url.startsWith('/community/'))return community(req,res,send,'http://127.0.0.1:'+req.socket.localPort)
  if(req.method!=='GET')return send(405,'Method not allowed')
  // 增量更新：只比对/下载网页层变动的那几个文件，不动 exe
  const upd=req.url.match(/^\/update\/(check|apply)$/)
  if(upd){
    if(!webRoot)return send(403,JSON.stringify({ok:false,error:'仅桌面版支持增量更新'}),'application/json')
    try{
      const man=await readManifest()
      if(upd[1]==='check'){
        const pending=pendingFiles(man)
        return send(200,JSON.stringify({ok:true,version:man.version||'',pending:pending.length,files:pending.slice(0,60)}),'application/json')
      }
      const out=await applyManifest(man)
      return send(200,JSON.stringify({ok:true,version:man.version||'',count:out.files.length,bytes:out.bytes,files:out.files,missing:out.missing}),'application/json')
    }catch(e){
      return send(502,JSON.stringify({ok:false,error:String(e&&e.message||e)}),'application/json')
    }
  }
  if(req.url==='/version')return send(200,fingerprint)
  const board=req.url.match(/^\/wfboard\/([a-z0-9_]+)\/([a-z0-9_]+)$/)
  if(board){
    if(req.headers['sec-fetch-site']==='cross-site'||!rulerKeys.has(board[2])||!arsenal.some(x=>x.sim===board[1]&&x.category&&x.category!==5))return send(404,'No board')
    try{return send(200,JSON.stringify(await fetchBoard(board[1],board[2])),'application/json')}catch(e){return send(e.message==='busy'?429:502,'Unavailable')}
  }
  const route=req.url==='/'?'/index.html':req.url
  if(route==='/index.html'){
    const html=readWeb('index.html').toString('utf8')
    return send(200,html.replace('<html ',`<html data-edition="${edition}"${desktop?' data-desktop="1"':''} `),types['.html'])
  }
  if(WEB_FILE.test(route.slice(1))){
    try{return send(200,readWeb(route.slice(1)),types[path.extname(route)])}catch{return send(404,'Not found')}
  }
  if(/^\/assets\/tesseract\/(?:[a-z0-9_.\/-]+)$/.test(route)){
    fs.readFile(path.join(__dirname,route),(err,body)=>err?send(404,'Not found'):send(200,body,types[path.extname(route)]))
    return
  }
  if(route.startsWith('/riven-prices/')){
    let key
    try{key=decodeURIComponent(route.slice(14))}catch{return send(400,'Invalid')}
    if(!Object.hasOwn(weapons,key)||req.headers['sec-fetch-site']==='cross-site')return send(404,'Not found')
    const now=Date.now(),cacheKey='prices/'+key
    if(cache.get(cacheKey)?.until>now)return send(200,cache.get(cacheKey).body,'application/json')
    if(now-lastRequest<500)return send(429,'Retry later')
    lastRequest=now
    try{
      const url='https://api.warframe.market/v1/auctions/search?type=riven&buyout_policy=direct&sort_by=price_asc&weapon_url_name='+encodeURIComponent(key)
      const {stdout}=await require('node:util').promisify(execFile)(curl,['-fsS','--compressed','--max-time','16','-H','Platform: pc',url],{windowsHide:true,timeout:18000,maxBuffer:2200000})
      const rows=[]
      for(const a of JSON.parse(stdout).payload.auctions.slice(0,100)){
        if(a.closed||!a.visible||!a.is_direct_sell||a.platform!=='pc'||a.item?.weapon_url_name!==key||a.item.mod_rank!==8||!(a.buyout_price>0))continue
        const attrs=a.item.attributes,n=attrs.filter(x=>x.positive).length
        rows.push({mode:n+'+'+(attrs.length-n),price:a.buyout_price,tags:attrs.map(x=>(x.positive?'+':'-')+x.url_name)})
      }
      const body=JSON.stringify({rows,at:now})
      cache.set(cacheKey,{body,at:now,until:now+300000})
      return send(200,body,'application/json')
    }catch{return send(502,'Market unavailable')}
  }
  const m=route.match(/^\/orders\/([a-z0-9_]{1,120})(\?rank=\d{1,2})?$/)
  if(!m||req.headers['sec-fetch-site']==='cross-site')return send(404,'Not found')
  const now=Date.now()
  for(const [key,value] of cache)if(now>(value.until??value.at+15000))cache.delete(key)
  if(cache.has(route))return send(200,cache.get(route).body,'application/json')
  if(now-lastRequest<400)return send(429,'Retry later')
  lastRequest=now
  execFile(curl,['-fsS','--max-time','12','-A','TennoLabLocal/1.0','-H','Platform: pc','https://api.warframe.market/v2/orders/item/'+m[1]+'/top'+(m[2]||'')],{windowsHide:true,timeout:14000},(err,result)=>{
    try{
      if(err)throw err
      const {data}=JSON.parse(result)
      if(!Array.isArray(data.sell)||!Array.isArray(data.buy))throw Error()
      const at=Date.now(), body=JSON.stringify({data,at})
      cache.set(route,{at,body})
      send(200,body,'application/json')
    }catch{send(502,'Market unavailable')}
  })
})
// Probe a running copy before opening it. An unrelated listener must never receive a browser launch.
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
const fingerprint=hash(Buffer.concat(['server.cjs','community.cjs','rules.js','app.js','guide.js','ocr.js','buildscan.js','social.js','roster.js','riven.js','catalog.js','builds.js','version.js','index.html','style.css'].map(f=>readWeb(f)).concat(Buffer.from(edition))))
function sameApp(port){
  return new Promise(resolve=>{
    const req=http.get({hostname:'127.0.0.1',port,path:'/version',timeout:1400},res=>{
      let body='',length=0
      res.setEncoding('utf8')
      res.on('data',part=>{length+=part.length;if(length>150000)req.destroy();else body+=part})
      res.on('end',()=>resolve(res.statusCode===200&&body===fingerprint))
      res.on('close',()=>resolve(false))
      res.on('error',()=>resolve(false))
    })
    req.on('timeout',()=>req.destroy())
    req.on('error',()=>resolve(false))
    const deadline=setTimeout(()=>{req.destroy();resolve(false)},2000)
    deadline.unref()
    req.on('close',()=>clearTimeout(deadline))
  })
}
function ready(reused){
  const url='http://'+root+'/'
  console.log((reused?'Already running: ':'Warframe Lab: ')+url)
  if(!reused)console.log('Keep this window open. Ctrl+C to stop.')
  if(process.argv.includes('--open')){
    execFile(path.join(process.env.SystemRoot,'System32','cmd.exe'),['/d','/c','start',url],{windowsHide:true},err=>{
      if(err){console.error('Open this address in your browser: '+url);process.exitCode=1}
    })
  }
}
function start(port){
  if(port>16747){console.error('No free local port in 16738-16747.');process.exitCode=1;return}
  root='127.0.0.1:'+port
  server.once('error',async err=>{
    if(!['EADDRINUSE','EACCES'].includes(err.code)){console.error(err);process.exitCode=1;return}
    if(await sameApp(port))ready(true)
    else start(port+1)
  })
  server.listen(port,'127.0.0.1')
}
if(require.main===module){
  server.once('listening',()=>ready(false))
  start(16738)
  // 关掉网页（或页面崩溃没断开连接）后，没有页面连接和心跳就退出
  setInterval(()=>{
    const now=Date.now()
    for(const [id,at] of sessions)if(now-at>SESSION_TTL)sessions.delete(id)
    if(sawSession&&allClosed())scheduleStop()
  },15000).unref()
  if(idleSeconds){
    setInterval(()=>{
      if(Date.now()-lastSeen<idleSeconds*1000)return
      server.close(()=>process.exit(0))
      setTimeout(()=>process.exit(0),2000).unref()
    },30000).unref()
  }
}
module.exports=Object.assign(server,{start,url:()=>'http://'+root+'/',desktop})


