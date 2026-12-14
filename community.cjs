const fs=require('node:fs')
const path=require('node:path')
const crypto=require('node:crypto')
const vm=require('node:vm')
const derive=require('node:util').promisify(crypto.scrypt)
const {sanitizePlan,weapons,arsenal,rulerKeys}=vm.runInNewContext(['catalog','builds','riven','roster','rules'].map(n=>fs.readFileSync(path.join(__dirname,n+'.js'),'utf8')).join('\n')+'\n;({sanitizePlan,weapons,arsenal,rulerKeys})')
const dir=process.env.WF_DATA_DIR||path.join(__dirname,'.private')
const file=path.join(dir,'community.json')
let db=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{users:[],posts:[]}
function commit(next){
  fs.mkdirSync(dir,{recursive:true,mode:0o700})
  fs.writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600})
  fs.renameSync(file+'.tmp',file)
  db=next
}
const sessions=new Map(),attempts=new Map()
const publicURL=process.env.WF_PUBLIC_ORIGIN||''
if(publicURL&&(!publicURL.startsWith('https://')||new URL(publicURL).origin!==publicURL))throw Error('WF_PUBLIC_ORIGIN must be a bare HTTPS origin')
const fail=(status,message)=>{throw Object.assign(Error(message),{status})}
async function body(req){
  if(req.headers['content-type']!=='application/json')fail(415,'需要 JSON')
  let size=0,parts=[]
  for await(const chunk of req){size+=chunk.length;if(size>32768)fail(413,'方案过大');parts.push(chunk)}
  try{const value=JSON.parse(Buffer.concat(parts));if(value&&typeof value==='object')return value}catch{}
  fail(400,'请求无效')
}
const cookie=(token,max)=>'wf_session='+token+'; Path=/; SameSite=Strict; HttpOnly; Max-Age='+max+(publicURL?'; Secure':'')
async function community(req,res,send,origin){
 const reply=data=>send(200,JSON.stringify(data),'application/json')
 try{
  const now=Date.now()
  for(const [k,v] of sessions)if(v.until<now)sessions.delete(k)
  const token=req.headers.cookie?.match(/(?:^|; *)wf_session=([a-f0-9]{64})/)?.[1]
  const name=sessions.get(token)?.name||''
  if(req.url==='/community/session'&&req.method==='GET')return reply({name,shared:!!publicURL})
  if(req.url==='/community/list'&&req.method==='GET'){
    return reply(db.posts.map(({votes,...p})=>({...p,likes:votes.length,liked:votes.includes(name),owned:p.author===name})))
  }
  if(req.method!=='POST'||req.headers.origin!==(publicURL||origin))fail(403,'访问来源不匹配')
  const data=await body(req)
  const action=req.url.slice(11)
  if(action==='logout'){sessions.delete(token);res.setHeader('Set-Cookie',cookie('',0));return reply({})}
  if(['login','register'].includes(action)){
    for(const [id,a] of attempts)if(a.until<now)attempts.delete(id)
    const addr=req.socket.remoteAddress
    const attempt=attempts.get(addr)||{count:0,until:now+60000}
    attempts.set(addr,attempt)
    if(++attempt.count>20)fail(429,'操作过于频繁，请稍后重试')
    const user=String(data.name||'').trim().normalize('NFKC')
    if(!/^[\p{L}\p{N}_-]{2,24}$/u.test(user)||typeof data.password!=='string'||data.password.length<8||data.password.length>128)fail(400,'用户名需 2–24 个字母、汉字、数字或 _ -，密码需 8–128 位')
    const find=()=>db.users.find(u=>u.name.toLowerCase()===user.toLowerCase())
    let account=find()
    const salt=account?.salt||crypto.randomBytes(16).toString('hex')
    const derived=await derive(data.password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024})
    if(action==='register'){
      if(find())fail(409,'用户名已存在')
      account={name:user,salt,hash:derived.toString('hex')}
      commit({...db,users:[...db.users,account]})
    }else if(!account||!crypto.timingSafeEqual(derived,Buffer.from(account.hash,'hex')))fail(401,'用户名或密码错误')
    sessions.delete(token)
    const next=crypto.randomBytes(32).toString('hex')
    sessions.set(next,{name:account.name,until:now+7*86400000})
    res.setHeader('Set-Cookie',cookie(next,604800))
    return reply({name:account.name,shared:!!publicURL})
  }
  if(!name)fail(401,'请重新登录')
  if(action==='publish'){
    let build
    try{build=sanitizePlan(data.plan)}catch(e){fail(400,e.message)}
    const prev=db.posts.find(p=>p.author===name&&p.plan.uid===build.uid)
    if(!prev&&db.posts.filter(p=>p.author===name).length>=100)fail(409,'每个账号最多发布 100 套')
    const post={id:prev?.id||crypto.randomUUID(),author:name,plan:{...build,author:name},time:now,votes:prev?.votes||[]}
    commit({...db,posts:[post,...db.posts.filter(p=>p.id!==post.id)]})
    return reply({id:post.id})
  }
  const post=db.posts.find(p=>p.id===data.id)
  if(!post)fail(404,'方案已不存在')
  if(action==='remove'){
    if(post.author!==name)fail(403,'只能撤下本人发布的方案')
    commit({...db,posts:db.posts.filter(p=>p!==post)})
  }else if(action==='like'){
    if(post.author===name)fail(400,'不能为自己的方案投票')
    const votes=post.votes.includes(name)?post.votes.filter(v=>v!==name):[...post.votes,name]
    commit({...db,posts:db.posts.map(p=>p===post?{...p,votes}:p)})
  }else fail(404,'未知请求')
  reply({})
 }catch(err){send(err.status||500,JSON.stringify({error:err.status?err.message:'读写失败，请检查服务存储'}),'application/json')}
}
module.exports={community,weapons,arsenal,rulerKeys,publicURL}

