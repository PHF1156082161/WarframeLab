const fieldLabels=['榜单场景','怪物强度','操作难度']
let activeRule=defaultRule,rankID='torid',generation=0,posts=[],mineOnly=false,allRules=false
let rankRows=[],pendingPublish=null
function librarybar(){
  return `<div class="librarybar"><div class="switch">${[['guides','本站攻略',0],['rank','WFSim 榜单',2],['community','社区配卡',3],['mine','我的配卡 · '+(builds.length-guideCount),1]].map(([key,label,n])=>`<button class="${key===section?'on':''}" data-library="${n}">${label}</button>`).join('')}</div><div><button class="soft" data-import>导入方案</button> <button class="primary" data-create>＋ 新建配卡</button><input type="file" accept=".json" id="import" hidden></div></div>`
}
function wireImport(){$('#import').onchange=e=>{importPlan(e.target.files[0]);e.target.value=''}}
function equipmentImage(b){
  const p=equipIndex.get(b.id)?.picture
  const cdn=p?'https://cdn.jsdelivr.net/gh/WFCD/warframe-items@master/data/img/'+encodeURIComponent(p):''
  const src=localArt.has(b.id)?'assets/'+b.id+'.webp':cdn
  return src?`<img src="${esc(src)}" loading="lazy" referrerpolicy="no-referrer" alt="" data-equipment="${b.category}"${cdn&&localArt.has(b.id)?` data-cdn="${esc(cdn)}"`:''}>`:icon(icons[b.category],70)
}
document.addEventListener('error',e=>{
  const img=e.target
  if(img.tagName!=='IMG')return
  if(img.dataset.cdn){img.src=img.dataset.cdn;delete img.dataset.cdn;return}
  if(img.hasAttribute('data-equipment'))img.outerHTML=icon(icons[+img.dataset.equipment],70)
  else if(img.closest('.face,#zoom,.socket,#pool'))img.replaceWith(document.createTextNode(img.alt||''))
},true)
function sourceLink(b){
  const e=equipIndex.get(b.id)
  const path=['warframes','companions'].includes(e.group)?e.group:'weapons'
  return link('https://wfsim.app/zh/'+path+'/'+e.route,'在 WFSim 打开')
}
function optionsFor(term,id,onlyWeapons=false){
  const entries=equips.filter(x=>(!onlyWeapons||x.category&&x.category!==5)&&match(term,x.title,x.alias,x.english,x.id))
  return entries.map(b=>`<option value="${b.id}" ${b.id===id?'selected':''}>${esc(b.title)} · ${categories[b.category]} · ${esc(b.english)}</option>`).join('')
}
function filterChoices(el,term,id){
  el.innerHTML='<option value="">选择搜索结果</option>'+optionsFor(term,id)
}
function signed(line,t,mode,j){
  const range=bounds(line.i,t,mode,j>=+mode[0])
  return range.unit==='×'?'×'+line.v.toFixed(2):(line.v>=0?'+':'')+line.v+range.unit
}
function rivenText(b){
  const t=rivenType(b),r=b.riven
  return r.mode+' / '+polarities[r.pol]+' / '+r.lines.map((l,j)=>statName(l.i,t)+' '+signed(l,t,r.mode,j)).join(' · ')
}
function rivenFace(b){
  const t=rivenType(b),r=b.riven
  return `<section class="customFace"><div><small>满级裂罅 MOD · ${r.mode}</small><h3>${esc(b.title)} · 自定义紫卡</h3><small>${polarities[r.pol]}　18 → 匹配 9</small></div><div>${r.lines.map((l,j)=>`<div class="${j>=+r.mode[0]?'over':'purple'}">${statName(l.i,t)} ${signed(l,t,r.mode,j)} ${l.i>=spliceStart?'· 融合':''}</div>`).join('')}</div>${draft?'<button class="soft purple" data-custom>编辑词条</button>':''}</section>`
}
function editRiven(){
  const b=draft,prev=b.riven
  $('#rivenChoice').innerHTML=`<div id="rvEdit"><div class="fields"><strong class="purple">自定义紫卡 · 满级</strong><select id="rvMode" aria-label="紫卡组合">${Object.keys(layouts).map(m=>`<option ${prev?.mode===m?'selected':''}>${m}</option>`).join('')}</select><select id="rvPol" aria-label="紫卡极性">${['madurai','vazarin','naramon'].map(p=>`<option value="${p}" ${prev?.pol===p?'selected':''}>${polarities[p]}</option>`).join('')}</select></div><div id="rvLines"></div><div class="actions"><button class="primary" data-applyrv>安装到第 ${activeSlot+1} 槽</button><button class="soft" data-cancelrv>取消</button><span class="over" id="rvError"></span></div><small>负值带负号，派系填倍率。最多一个融合词条。安装会移动已有紫卡，替换当前卡槽。</small></div>`
  function lines(init){
    const mode=$('#rvMode').value,t=rivenType(b),total=+mode[0]+Number(mode[2])
    const suggested=advice(b.key),pos=[splicePick(b.key,'auto')[0],...suggested.good]
    $('#rvLines').innerHTML=Array.from({length:total},(_,j)=>{
      const neg=j>=+mode[0]
      const old=init&&prev?.lines[j]
      const picked=old?old.i:neg?suggested.bad:pos[j]
      return `<div class="rvRow"><b class="${neg?'over':'purple'}">${neg?'负面':'正面 '+(j+1)}</b><select aria-label="第 ${j+1} 个词条">${stats.map((s,i)=>rivenRange(b,i,mode,neg)?`<option value="${i}" ${i===picked?'selected':''}>${i>=spliceStart?'融合 · ':''}${statName(i,t)}</option>`:'').join('')}</select><input type="number" step="any" aria-label="词条数值 ${j+1}"><small></small></div>`
    }).join('')
    document.querySelectorAll('.rvRow').forEach((row,j)=>{
      const sel=row.querySelector('select'),input=row.querySelector('input')
      function range(val){
        const result=rivenRange(b,+sel.value,mode,j>=+mode[0])
        row.querySelector('small').textContent=result.label
        input.min=Math.min(...result.pair);input.max=Math.max(...result.pair)
        input.value=val??result.pair[j>=+mode[0]?0:1]
      }
      sel.onchange=()=>range()
      range(init?prev?.lines[j].v:null)
    })
  }
  $('#rvMode').onchange=()=>lines(false)
  lines(true)
  $('#rvEdit').scrollIntoView({block:'nearest'})
}
function applyRiven(){
  try{
    const r=checkRiven(draft,{mode:$('#rvMode').value,pol:$('#rvPol').value,lines:[...document.querySelectorAll('.rvRow')].map(row=>({i:+row.querySelector('select').value,v:row.querySelector('input').valueAsNumber}))})
    draft.riven=r
    draft.slots=draft.slots.map(s=>s==='own_riven'?'':s)
    changeDraft('own_riven')
  }catch(e){$('#rvError').textContent=e.message}
}
function ruleBox(rule=activeRule){
  const arr=rule.split('__')
  return `<section class="conditions"><h3>榜单条件</h3>${axes.map((axis,j)=>{
    const pick=axis.find(([key])=>arr.includes(key))||axis[0]
    return `<div class="cond"><div>${fieldLabels[j]}</div><div>${axis.map(([k,v])=>`<button data-axis="${j}" data-value="${k}" class="${k===pick[0]?'on':''}">${v}</button>`).join('')}</div></div>`
  }).join('')}<div class="cond"><div>其他条件</div><div><button class="on" disabled>标准条件</button></div></div><small>${rulerKeys.get(rule)}</small></section>`
}
function setRule(el){
  const target=el.closest('#postRule'),before=(target?target.dataset.key:activeRule).split('__')
  const rule=axes.map((axis,i)=>i===+el.dataset.axis?el.dataset.value:axis.find(([k])=>before.includes(k))?.[0]).filter(Boolean).join('__')
  if(target){target.dataset.key=rule;target.innerHTML=ruleBox(rule);return}
  activeRule=rule;allRules=false;$('#conditionBox').innerHTML=ruleBox()
  if(section==='rank')loadRanks();else{ $('#anyRule').checked=false;drawPosts() }
}
function hub(){
  const rank=section==='rank'
  $('#main').innerHTML=`<section class="hero short"><div class="eyebrow">${rank?'WFSIM   /   TOP 3':'TENNO   /   COMMUNITY'}</div><h1>${rank?'WFSim 榜单':'社区配卡'}</h1>${searchBox(rank?'搜索武器名称，例：托里德、Akarius Prime':'搜索方案、装备、玩家或 MOD')}</section>
  ${librarybar()}<section class="hub"><div class="box"><div class="between">${rank?`<select id="rankSelect" aria-label="榜单武器">${optionsFor('',rankID,true)}</select><span id="wfsrc"></span>`:`<label><input id="anyRule" type="checkbox" ${allRules?'checked':''}> 所有条件</label><label><input id="onlyMine" type="checkbox" ${mineOnly?'checked':''}> 我发布的</label><select id="postOrder" aria-label="社区排序"><option value="popular">最多赞同</option><option value="time">最新发布</option></select><button data-refreshposts class="link">刷新社区</button>`}</div>
  <div id="conditionBox">${ruleBox()}</div></div>
  <div id="hublist"></div></section>`
  wireImport()
  $('#query').oninput=()=>{
    if(!rank){drawPosts();return}
    const s=$('#rankSelect')
    s.innerHTML=optionsFor($('#query').value,'',true)
    ++generation
    $('#hublist').innerHTML=s.value?'<p>请从列表选择武器，或按回车查询第一项。</p>':'<p>未匹配到可查询武器。战甲及同伴本体请查看本站攻略。</p>'
    $('#wfsrc').innerHTML=s.value?'<button class="primary" data-queryrank>查询前三名</button>':''
  }
  $('#clear').onclick=()=>searchFor('')
  if(rank){
    $('#rankSelect').onchange=()=>loadRanks()
    $('#query').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')loadRanks()}
    loadRanks()
  }else{
    $('#anyRule').onchange=e=>{allRules=e.target.checked;drawPosts()}
    $('#onlyMine').onchange=e=>{mineOnly=e.target.checked;drawPosts()}
    $('#postOrder').onchange=drawPosts;loadCommunity()
  }
}
const traitIDs='critical_chance critical_damage multishot damage fire_rate status_chance status_duration toxin cold heat electricity magazine_capacity reload_speed ammo_maximum projectile_speed punch_through recoil zoom range initial_combo combo_duration heavy_attack_efficiency additional_combo_count_chance combo_count_chance slide_critical_chance finisher_damage damage_to_grineer damage_to_corpus damage_to_infested impact puncture slash ammo_efficiency viral status_damage weak_point_damage weak_point_critical_chance holster_reload heavy_attack_damage heavy_attack_wind_up_speed parry_angle slam_attack_damage gas corrosive radiation blast magnetic damage_to_orokin damage_to_techrot damage_to_scaldra'.split(' ')
function trait(s){return traitIDs.indexOf(({critical_chance_for_slide_attack:'slide_critical_chance',attack_speed:'fire_rate',weapon_recoil:'recoil',melee_damage:'damage',projectile_flight_speed:'projectile_speed',weakpoint_damage:'weak_point_damage',weakpoint_critical_chance:'weak_point_critical_chance',melee_range:'range',electric:'electricity'})[s]||s)}
function simName(k){return items[k]?.[0]||simNames[k]||String(k).replaceAll('_',' ')}
function simRiven(r,b){
  const all=[...r.bonuses,...(r.malus?[r.malus]:[])],mode=r.bonuses.length+'+'+Number(!!r.malus)
  const lines=all.map((name,j)=>{
    const i=trait(name),neg=j>=r.bonuses.length,range=rivenRange(b,i,mode,neg)
    if(!range||!Number.isFinite(r.rolls?.[j]))return {i,v:null}
    const pct=(r.rolls[j]-.9)/.2
    return {i,v:+(range.pair[0]+pct*(range.pair[1]-range.pair[0])).toFixed(range.unit==='×'?2:1)}
  })
  return {mode,pol:'madurai',lines}
}
function simNote(r,b){
  const riven=r.riven
  const traits=riven?[...riven.bonuses,...(riven.malus?[riven.malus]:[])].map((s,j)=>(j<riven.bonuses.length?'+':'−')+(trait(s)>=0?statName(trait(s),rivenType(b)):simName(s))).join(' · '):''
  return [traits?'紫卡　'+traits:'无紫卡',r.exilus?'特殊功能　'+simName(r.exilus):'',r.arcanes?.length?'赋能　'+r.arcanes.map(simName).join(' / '):'',r.valence?'加成　'+simName(r.valence):'',r.evolutions?.length?'进化　'+r.evolutions.map(simName).join(' / '):''].filter(Boolean).join('\n')
}
function copyRank(index,preview=false){
 const row=rankRows[index],base=templates.get(rankID)
 if(!row||!base)return
 const plan={...base,riven:undefined,uid:crypto.randomUUID(),slots:Array(8).fill(''),extra:[],special:'',support:'',rule:activeRule,theme:'WFSim 参考 · '+base.title}
 const missing=[]
 function mapKey(k,n){if(!k)return '';if(usable(plan,n,k))return k;missing.push(simName(k));return ''}
 row.mods.forEach((k,n)=>{
   if(n>=8&&usable(plan,8,k)&&!plan.support){plan.support=k;return}
   if(n>=8){missing.push(simName(k));return}
   if(k==='riven'&&row.riven){
    try{plan.riven=checkRiven(plan,simRiven(row.riven,plan));plan.slots[n]='own_riven'}catch{missing.push('自定义紫卡')}
   }else plan.slots[n]=mapKey(k,n)
 })
 plan.extra=(row.arcanes||[]).slice(0,2).map((k,n)=>mapKey(k,n+10))
 plan.special=mapKey(row.exilus,9)
 plan.note=['参考 https://wfsim.app/zh/weapons/'+base.route,'WFSim · '+rulerKeys.get(activeRule)+' · '+row.measured_at+' · '+row.measured_by,simNote(row,base),plan.riven?'紫卡由榜单词条推算，极性暂按 Madurai，请核对。':'',missing.length?'未自动安装，请核对：'+missing.join('、'):''].filter(Boolean).join('\n')
 if(preview){
   draft=null;shown=plan;activeSlot=plan.riven?plan.slots.indexOf('own_riven'):0
   modal(`<div class="inset loadout"><div class="eyebrow">WFSIM · #${index+1}　${row.score.toFixed(4)} KPM</div><h2>${esc(base.title)}</h2><small>${rulerKeys.get(activeRule)}</small>${board(plan)}<p class="notes">${esc(plan.note)}</p><div class="actions"><button class="primary" data-copyrank="${index}">复制到我的配卡</button>${sourceLink(base)}</div></div>`)
   return
 }
 startDraft(plan)
 if(missing.length)$('#warning').textContent='部分条目待手动核对，详见说明'
}
let timerRank
function loadRanks(){
 const select=$('#rankSelect')
 if(!select?.value)return
 rankID=select.value
 const e=equipIndex.get(rankID),el=$('#hublist'),request=++generation,rule=activeRule
 $('#wfsrc').innerHTML=sourceLink(e)
 rankRows=[];clearTimeout(timerRank)
 if(!live){el.innerHTML='<p>实时排名需要在线版，请双击「启动工具.vbs」。</p>';return}
 el.innerHTML='<p>正在向 WFSim 查询这一组条件…</p>'
 timerRank=setTimeout(async()=>{
   try{
    const url='/wfboard/'+e.sim+'/'+rule
    let res=await fetch(url)
    if(res.status===429){await new Promise(r=>setTimeout(r,1100));if(request!==generation)return;res=await fetch(url)}
    if(!res.ok)throw Error()
    const data=await res.json()
    if(request!==generation)return
    rankRows=data.rows
    el.innerHTML=`<div class="between boardtitle"><h2>${esc(e.title)} · 前三名</h2>${sourceLink(e)}</div><p>${rulerKeys.get(rule)} · KPM（每分钟击杀数） · ${new Date(data.at).toLocaleString()} 获取</p>`+
    (rankRows.map((r,i)=>`<article class="box rankcard"><div class="between"><h2>#${i+1}　${esc(e.title)} <small>${esc(r.mode)}</small></h2><strong>${r.score.toFixed(4)} KPM</strong></div>
    <div class="rankmods">${r.mods.map((k,j)=>`<span class="${k==='riven'?'purple':''}"><small>0${j+1}</small> ${k==='riven'?'裂罅 MOD':esc(simName(k))}</span>`).join('')}</div>
    <p class="notes">${esc(simNote(r,e))}</p><div class="between"><small>${sourceLink(e)} · 测量 ${esc(r.measured_at)} · ${esc(r.measured_by)}</small><div class="actions"><button class="primary" data-previewrank="${i}">查看配卡</button><button class="soft" data-copyrank="${i}">复制到我的配卡</button></div></div></article>`).join('')||'<p>未发布此条件的结果，请换其他条件。</p>')
   }catch{if(request===generation)el.innerHTML=`<p>该条件暂无可读取的榜单，可能尚未发布或服务不可用。<button class="link" data-queryrank>重试</button>　${sourceLink(e)}</p>`}
 },360)
}


async function api(action,data){
  if(!live)throw Error('请双击启动工具.vbs，登录和社区功能需要本地服务。')
  const res=await fetch('/community/'+action,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
  if(!res.headers.get('content-type')?.startsWith('application/json'))throw Error('社区服务不可用，请重启最新版启动工具。')
  const value=await res.json()
  if(!res.ok)throw Error(value.error||'操作失败')
  return value
}
function updateSession(data){
  account=data.name||'';isShared=!!data.shared;reloadPlans()
  if(!account)mineOnly=false
}
function auth(signup=false){
  if(account){
    modal(`<div class="inset"><h2>${esc(account)}</h2><p>${isShared?'共享社区':'本机社区'} · 仅发布后其他用户才可看到方案。</p><div class="actions"><button class="primary" data-personal>我的发布</button><button class="soft" data-logout>退出登录</button></div></div>`);return
  }
  modal(`<div class="inset auth"><h2>${signup?'注册账号':'登录星际工坊'}</h2><p>使用本站独立账号，请勿输入游戏账号或游戏密码。${isShared?'':'当前为本机服务，只有连接同一服务的账号才能互相查看发布。'}</p>
  <form id="authForm"><label>用户名<input name="name" autocomplete="username" minlength="2" maxlength="24" required placeholder="2–24 个汉字、字母、数字或 _ -"></label><label>密码<input type="password" name="password" required minlength="8" maxlength="128" autocomplete="${signup?'new-password':'current-password'}" placeholder="至少 8 位"></label>
  <p class="over" id="authError"></p><div class="actions"><button class="primary" type="submit">${signup?'注册并登录':'登录'}</button><button type="button" class="link" data-toggleauth="${+!signup}">${signup?'已有账号，去登录':'还没有账号？注册'}</button></div></form></div>`)
  $('#authForm').onsubmit=async e=>{
    e.preventDefault()
    const form=e.target,button=form.querySelector('[type=submit]')
    button.disabled=true
    try{
      const data=await api(signup?'register':'login',Object.fromEntries(new FormData(form)))
      updateSession(data);render()
      if(pendingPublish){const row=pendingPublish;pendingPublish=null;publish(row)}
    }catch(err){form.querySelector('#authError').textContent=err.message}finally{button.disabled=false}
  }
}
function publish(doc){
  if(!account){pendingPublish=doc;auth();return}
  modal(`<div class="inset"><h2>发布配卡</h2><p>${esc(doc.title)} · ${esc(doc.theme)}<br>作者 ${esc(account)} · 卡槽、紫卡和备注将公开给此服务的用户。同一方案再次发布将更新原帖。以下条件为适用场景标签，不是实测成绩。</p><div id="postRule" data-key="${doc.rule||defaultRule}">${ruleBox(doc.rule||defaultRule)}</div>
  <div class="actions"><button id="sendPost" class="primary">确认发布</button><button class="soft" data-close>取消</button><span class="over" id="postError"></span></div></div>`)
  $('#sendPost').onclick=async e=>{
    const rule=$('#postRule').dataset.key
    e.target.disabled=true
    try{
      await api('publish',{plan:{...doc,rule}})
      activeRule=rule;allRules=false;mineOnly=false
      const plans=builds.slice(guideCount)
      commit([{...doc,rule,author:account},...plans.filter(b=>b.uid!==doc.uid)])
      openHub('community')
      toast('已发布')
    }catch(err){if($('#postError'))$('#postError').textContent=err.message;e.target.disabled=false}
  }
}
function openHub(tab){
  $('#dialog').close();section=tab;mine=false;filter=-1;q=''
  if(page!=='builds')go('builds');else library()
  window.scrollTo(0,0)
}
async function loadCommunity(){
 const el=$('#hublist')
 el.innerHTML='<p>正在读取社区方案…</p>'
 try{
   const data=await api('list')
   posts=data.map(p=>({...p,plan:sanitizePlan(p.plan)}))
   if(el===$('#hublist'))drawPosts()
 }catch(e){el.textContent=e.message}
}
function drawPosts(){
  const key=$('#query').value
  const result=posts.filter(p=>(!mineOnly||p.owned)&&(allRules||p.plan.rule===activeRule)&&match(key,p.author,p.plan.title,p.plan.english,p.plan.theme,...positions(p.plan).filter(Boolean).map(k=>items[k][0])))
  if($('#postOrder').value==='popular')result.sort((a,b)=>b.likes-a.likes||b.time-a.time)
  $('#hublist').innerHTML=`<p>${isShared?'共享社区':'本机社区'} · ${result.length} 套 · 条件由玩家标注，非模拟成绩</p>`+(result.length?result.map(p=>`<article class="box post"><div class="between"><h2>${esc(p.plan.title)} · ${esc(p.plan.theme)}</h2><small>${esc(p.author)}　${new Date(p.time).toLocaleString()}</small></div><p>${rulerKeys.get(p.plan.rule)}</p>
   <div class="rankmods">${p.plan.slots.map((s,i)=>`<span class="${s==='own_riven'?'purple':''}"><small>0${i+1}</small> ${s?esc(items[s][0]):'空槽'}</span>`).join('')}</div>
   ${p.plan.riven?`<p class="purple">${esc(rivenText(p.plan))}</p>`:''}
   <div class="actions"><button class="primary" data-post="${p.id}">查看配卡</button><button class="soft" data-clone="${p.id}">复制到我的配卡</button>${p.owned?`<button class="soft" data-unpost="${p.id}">撤下分享</button><span>${p.likes} 赞同</span>`:`<button class="soft ${p.liked?'on':''}" data-like="${p.id}">${p.liked?'已赞同':'赞同'} · ${p.likes}</button>`}</div></article>`).join(''):`<div class="empty"><h2>尚无匹配的分享</h2><p>可切换至所有条件，或在「我的配卡」中发布方案。</p><button data-library="1" class="soft">我的配卡</button></div>`)
}
function openPost(post){
  draft=null;shown=post.plan;activeSlot=0
  modal(`<div class="inset loadout"><div class="eyebrow">社区配卡 · ${esc(post.author)}</div><h2>${esc(shown.theme)}</h2><small>${rulerKeys.get(shown.rule)}</small>${board(shown)}<p class="notes">${esc(shown.note)}</p><button class="primary" data-clone="${post.id}">复制到我的配卡</button></div>`)
}
document.addEventListener('click',async e=>{
  const el=e.target.closest('button')
  if(!el)return
  const a=el.dataset
  try{
    if('account'in a){pendingPublish=null;auth()}
    if('toggleauth'in a)auth(a.toggleauth==='1')
    if('logout'in a){await api('logout',{});updateSession({name:'',shared:isShared});render()}
    if('personal'in a){mineOnly=true;allRules=true;openHub('community')}
    if('publish'in a)publish(builds[current])
    if('axis'in a)setRule(el)
    if('rank'in a){rankID=a.rank;openHub('rank')}
    if('queryrank'in a)loadRanks()
    if('previewrank'in a)copyRank(+a.previewrank,true)
    if('copyrank'in a)copyRank(+a.copyrank)
    if('refreshposts'in a)loadCommunity()
    if('post'in a)openPost(posts.find(p=>p.id===a.post))
    if('clone'in a)startDraft({...posts.find(p=>p.id===a.clone).plan,uid:crypto.randomUUID(),author:account||'本地玩家'})
    if('unpost'in a&&confirm('从社区撤下这套方案？本地配卡会保留。')){await api('remove',{id:a.unpost});loadCommunity()}
    if('like'in a){if(!account){pendingPublish=null;auth()}else{await api('like',{id:a.like});loadCommunity()}}
    if('custom'in a)editRiven()
    if('applyrv'in a)applyRiven()
    if('cancelrv'in a)choices()
  }catch(err){toast(err.message)}
})
// Weapon-family advice and reproducible observations are shown separately.
const damageNames={impact:'冲击',slash:'切割',puncture:'穿刺',toxin:'毒素',gas:'毒气',heat:'火焰',electricity:'电击',radiation:'辐射',blast:'爆炸',magnetic:'磁力',cold:'冰冻',viral:'病毒',corrosive:'腐蚀',void:'虚空',true:'真实'}
function panelStats(b,t){
 const rows=baseModes[b?.id]
 if(!rows)return '<p>该型号暂无分模式基础数据，以下采用系列建议。</p>'
 const fmt=(v,unit='')=>Number.isFinite(v)?+v.toFixed(2)+unit:'—'
 return `<div class="scroll"><table class="rollstats"><thead><tr><th>模式</th><th>暴击率</th><th>暴击倍率</th><th>触发率</th><th>${t===4?'攻速':'射速'}</th><th>弹丸 / 发</th><th>该段基础伤害</th></tr></thead><tbody>${rows.map(([name,cc,cd,sc,rate,pellets,dmg],i)=>{
 const total=dmg.reduce((a,d)=>a+d[1],0)
 const label=b.id==='torid'&&!i?'普通 · 直击':({'Direct Hit':'直击','Rocket Impact':'火箭直击','Primary Fire':'主要射击','Auto':'自动','Semi':'半自动'})[name]||name
 return `<tr><th>${esc(label)}</th><td>${fmt(cc,'%')}</td><td>${cd?'×'+fmt(cd):'—'}</td><td>${fmt(sc,'%')}</td><td>${fmt(rate,'/秒')}</td><td>${t===4?'—':pellets??(b.id==='torid'?1:'—')}</td><td>${total?fmt(total):'—'} <small>${dmg.map(([k,v])=>esc(damageNames[k]||k)+fmt(100*v/total,'%')).join(' · ')}</small></td></tr>`
 }).join('')}</tbody></table></div>`
}
const toridRoutes=[
 ['毒侵 · 直伤与持续伤害',[2,33,7,0,3,1,8]],
 ['病毒火 · 混合输出',[2,7,43,1,0,3,10,9,8]],
 ['腐蚀冰 · 高上限',[2,33,7,43,0,3,1,10,9,8]],
 ['过载 · 依赖战甲配合',[2,33,7,43,0,1,3,10,9,8]],
 ['腐蚀爆炸 · 清图',[2,33,7,43,0,3,1,10,8]]
]
function routesFor(key,t,good,pick){
 if(key==='torid'&&styleKey==='auto')return toridRoutes
 if(key==='akarius'&&styleKey==='auto')return [['范围清场 · 弹药续航',[32,2,3,1,0,4]],['外部供弹 · 复合元素',[2,33,1,3,0,5]]]
 const first=({auto:'推荐路线',crit:'暴击输出',status:'异常触发',heavy:'重击爆发',light:'连击轻击'})[styleKey]
 const generic=[first,[...new Set([pick,...good,...(t===4?[3,0,5]:[3,4,5])])]]
 if(['laetum','phenmor','felarx'].includes(key)&&styleKey==='auto')return [['灵化 · 非暴击进化',[2,4,3,33,5,7]]]
 return [generic]
}
function rollHelp(b,t,good,pick,bad){
 const sentinel=weapons[weapon][3]==='sentinel',melee=t===4
 const neg=bad===0?'负暴击几率，仅用于非暴击进化':sentinel?'非目标派系伤害':melee?'滑行攻击暴击率（不用滑砍时）':'变焦（不依赖高倍率瞄准时）'
 const ok=sentinel?'仅在不打对应派系时考虑负派系。':melee?'不用处决时可考虑负处决伤害。依赖连击时避开负连击时间。':weapon==='torid'?'弹药上限、非目标派系伤害。灵化为主时可酌情接受负投射物速度、弹匣或装填，普通形态充能仍会受影响。':weapon==='akarius'?'有弹药补给时再考虑负弹药上限。尽量保留弹匣与装填速度。':'弹药有余量时可选负弹药上限，后坐力容易控制时可接受增加后坐力。'
 const routes=routesFor(weapon,t,good,pick)
 const choices=originals.filter(x=>hasRiven(x)&&x.key===weapon&&baseModes[x.id]).filter((x,i,a)=>a.findIndex(v=>v.id===x.id)===i)
 return `<section class="rollhelp"><div class="between"><h3>紫卡洗卡词条推荐</h3>${b?`<button class="link" data-build="${originals.indexOf(b)}">查看 ${esc(b.title)} 配卡 ↗</button>`:''}</div>
 <details open><summary>基础面板 · 未装 MOD，未计进化加成</summary>
 ${choices.length>1?`<select id="baseVariant" aria-label="查看型号面板">${choices.map(x=>`<option value="${x.id}" ${x.id===b?.id?'selected':''}>${esc(x.title)}</option>`).join('')}</select>`:''}
 <div id="baseStats">${panelStats(b,t)}</div></details>
 <div class="routebox"><div class="between"><b>按流派洗卡</b><small>${routes===toridRoutes?'按所给 Warframe Rabbit 截图整理':'本站系列建议'} · 每张仅选一个融合词条</small></div>
 <div class="actions">${routes.map(([label],i)=>`<button class="soft" data-route="${i}" aria-pressed="${!i}">${label}</button>`).join('')}</div>
 ${routes.map(([,ids],i)=>`<div class="route" ${i?'hidden':''}><b>正面优先级</b> ${ids.filter(j=>bounds(j,t,mode)).map(j=>`<span class="${j>=spliceStart?'purple':''}">${statName(j,t)}${j>=spliceStart?'（融合）':''}</span>`).join(' <small>›</small> ')}</div>`).join('')}
 ${mode.endsWith('1')?`<p><b>推荐负面</b> ${neg}</p><p><b>可接受负面</b> ${ok}</p>`:'<p>当前组合没有负面词条。</p>'}</div>
 <div class="actions">${b?'<button class="soft" data-rollboard>查看 WFSim 前三用词</button>':''}<button class="soft" data-rollmarket>对比 WM 挂单价差</button></div>
 <div id="rollboard"></div><div id="rollmarket"></div></section>`
}
function median(vals){
 const a=[...vals].sort((x,y)=>x-y)
 return (a[(a.length-1)>>1]+a[a.length>>1])/2
}
function priceInfo(data,t,m){
 const sample=data.rows.filter(x=>x.mode===m)
 const deltas=[]
 for(const key of new Set(sample.flatMap(x=>x.tags))){
   const id=trait(key.slice(1))
   if(id<0)continue
   const a=[],b=[]
   for(const x of sample)(x.tags.includes(key)?a:b).push(x.price)
   if(a.length<3||b.length<3)continue
   const from=median(b),to=median(a)
   deltas.push({name:(key[0]==='+'?'正面 · ':'负面 · ')+statName(id,t),count:a.length,to,from,d:to-from})
 }
 return `<p>WM · PC 满级 ${m} · ${sample.length} 条 · ${new Date(data.at).toLocaleTimeString()}</p><small>按一口价升序取前 100 条，再筛满级和组合。两组各至少 3 条，比较含该词条与不含该词条的挂牌中位数。样本偏向低价，未控制其他词条，不能视作成交价或单词条收益。</small>`+(deltas.length?`<div class="scroll"><table><thead><tr><th>词条</th><th>有 / 无样本</th><th>含词条</th><th>不含</th><th>差额</th></tr></thead><tbody>${deltas.sort((x,y)=>y.d-x.d).map(x=>`<tr><td>${x.name}</td><td>${x.count} / ${sample.length-x.count}</td><td>${x.to}p</td><td>${x.from}p</td><td>${x.d>0?'+':''}${x.d}p</td></tr>`).join('')}</tbody></table></div>`:'<p>可比较挂单不足，暂不估算价差。</p>')
}
document.addEventListener('change',e=>{
 if(e.target.id==='baseVariant')$('#baseStats').innerHTML=panelStats(equipIndex.get(e.target.value),weapons[weapon][2])
})
document.addEventListener('click',async e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 const a=btn.dataset
 if('route'in a){
   document.querySelectorAll('[data-route]').forEach(x=>x.setAttribute('aria-pressed',String(btn===x)))
   document.querySelectorAll('.route').forEach((x,i)=>x.hidden=i!==+a.route)
 }
 const wm='rollmarket'in a
 if(!wm&&!('rollboard'in a))return
 const root=$(wm?'#rollmarket':'#rollboard'),t=weapons[weapon][2],m=mode
 const b=originals.find(x=>x.key===weapon&&hasRiven(x))
 if(!live){root.textContent='请双击启动工具.vbs 使用实时查询。';return}
 root.textContent='正在查询…';btn.disabled=true
 try{
   const url=wm?'/riven-prices/'+encodeURIComponent(weapon):'/wfboard/'+b.sim+'/'+defaultRule
   const load=()=>fetch(url,{signal:AbortSignal.timeout(29000)})
   let res=await load()
   if(res.status===429){
     await new Promise(r=>setTimeout(r,1200))
     if(!root.isConnected)return
     res=await load()
   }
   if(res.status===404&&wm){root.textContent='此服务版本较旧，关闭旧启动窗口并重新双击「启动工具.vbs」即可查询价差。';return}
   if(!res.ok)throw Error()
   const data=await res.json()
   if(wm)root.innerHTML=priceInfo(data,t,m)
   else root.innerHTML=`<p>${esc(b.title)} · ${rulerKeys.get(defaultRule)} · ${sourceLink(b)}</p>`+(data.rows.map((r,i)=>`<p>#${i+1} · ${r.score.toFixed(2)} KPM　${esc(simNote(r,b).split('\n')[0])}　<small>${esc(r.measured_by)}</small></p>`).join('')||'暂无对应榜单。')
 }catch{root.textContent='当前无法读取，稍后可重试。'}finally{btn.disabled=false}
})

render()
if(live)api('session').then(data=>{
  isShared=data.shared
  if(data.name){updateSession(data);if(!$('#dialog').open)render()}
}).catch(()=>{})

