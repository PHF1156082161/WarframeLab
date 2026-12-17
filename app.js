const $=s=>document.querySelector(s)
const paths={
  cards:'M4 8h12v13H4z M8 4h12v13 M8 12h4 M8 16h3',
  gem:'M12 2 3 8v8l9 6 9-6V8Z M12 2v20 M3 8l9 6 9-6 M3 16l5-4m13 4-5-4',
  market:'M3 20h18 M5 16v-5m7 5V8m7 8v-5 M3 9l6-5 5 2 7-4',
  star:'M12 2 15 8.4l7 1-5 5 .99 7-6-3.4-6 3.4 1-7-5-5 7-1Z',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 5 2.2c-1.5 1-2 1.3-2 2.8M12 17h.01',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list:'M4 5h.1M4 12h.1M4 19h.1M9 5h12M9 12h12M9 19h12',
  frame:'M7 4l5-2 5 2 2 6-3 8-4 4-4-4-3-8Z M5 9l5 4 2 9 2-9 5-4M12 2v6',
  primary:'M2 18l3-6 4-1 5-5 3 3-6 5-1 3-2-2-4 5z M16 7l5-5M12 8l-2-2 3-3 2 2M13 13l3 3',
  pistol:'M3 6h18v5h-9l-3 9H4l3-9H3z M11 14h4v-3',
  melee:'M6 15 17 4l4-1-1 4L9 18M4 13l7 7m-4-3-4 4',
  arrow:'M4 12h16m-6-6 6 6-6 6', close:'M5 5l14 14M5 19 19 5',
  down:'m6 9 6 6 6-6', copy:'M9 9h12v12H9zM5 15H3V3h12v2',
  open:'M14 3h7v7M21 3 10 14M10 4H4v16h16v-6',
  sort:'M3 5h12M3 11h9M3 17h6M18 7v14m-4-4 4 4 4-4',
  filter:'M3 7h6m4 0h8M3 17h11m4 0h3M9 5h4v4H9zM14 15h4v4h-4z',
  flame:'M12 2c1 6-5 6-5 11-2-1-2-3-2-3-5 16 19 16 14 0-1-3-4-6-7-8z'
}
const icon=(n,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[n]}"/></svg>`
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=s=>s.toLowerCase().replace(/[\s·_\-]/g,'')
const match=(q,...words)=>q.trim().split(/\s+/).every(s=>norm(words.join(' ')).includes(norm(s)))
const categories=['战甲','主武器','副武器','近战武器','空战武器','同伴','守护武器'],icons=['frame','primary','pistol','melee','primary','frame','primary']
const pages={builds:['配卡库','cards'],riven:['紫卡分析','gem'],market:['交易市场','market'],saved:['我的收藏','star']}
let page,filter=-1,q='',sort=0,list=false,limit=12,current,weapon='torid',mode='3+1',market='wisp_prime_set',modRank='',orderVersion=0
const marketKeys=Object.keys(items).filter(k=>!modDB[k]?.unlisted)
let section='guides',account='',isShared=false,shown=null
let saved=new Set(),styleKey='auto'
const rivenInput=new Map(),fusionPick=new Map()
function weaponMatches(term){
  const direct=term.replace(/prime|(?<=[\u4e00-\u9fff])p$/ig,'').trim()
  const base=direct.replace(/^(?:kuva|tenet|coda|prisma|赤毒|信条|终幕|棱晶)\s*[·_-]?\s*/i,'').replace(/(?:vandal|wraith|亡魂|破坏者)$/i,'').trim()
  return Object.keys(weapons).filter(k=>{
    const aliases=[k,...weapons[k].slice(0,2),...builds.filter(b=>b.key===k).map(b=>b.alias)]
    return match(direct,...aliases)||base&&base!==direct&&match(base,...aliases)
  }).sort((a,b)=>Number(weapons[b].slice(0,2).some(v=>norm(v)===norm(base)))-Number(weapons[a].slice(0,2).some(v=>norm(v)===norm(base))))
}

try{saved=new Set(JSON.parse(localStorage.wfBuilds||'[]'))}catch{}
let timeout
function toast(s){const target=$('#dialog').open?$('#dialog'):document.body;target.append($('#toast'));$('#toast').textContent=s;$('#toast').className='show';clearTimeout(timeout);timeout=setTimeout(()=>$('#toast').className='',2300)}
function link(url,title){return `<a class="link" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${title} ${icon('open',15)}</a>`}
function go(to){if(location.hash==='#'+to)render();else location.hash=to}
let marketReturn=null
function openMarket(k){
  const d=$('#dialog')
  if(page!=='market'&&d.open&&(page==='builds'||page==='saved'||page==='riven')){
    const id=crypto.randomUUID()
    history.replaceState({...history.state,loadout:id},'')
    marketReturn={id,owner:account,hash:location.hash,page,q,filter,limit,slot:activeSlot,index:current,shown,draft,section,mine,
      y:scrollY,dy:d.scrollTop,full:!!d.querySelector('.layout.full'),main:[...$('#main').childNodes],dialog:[...d.childNodes]}
  }
  market=k;modRank='';go('market')
}
function restoreLoadout(){
  const s=marketReturn
  if(!s||s.hash!==location.hash||s.id!==history.state?.loadout||account!==s.owner)return false
  marketReturn=null
  q=s.q;filter=s.filter;limit=s.limit;section=s.section;mine=s.mine;activeSlot=s.slot;current=s.index;shown=s.shown;draft=s.draft
  $('#main').replaceChildren(...s.main)
  const d=$('#dialog')
  d.replaceChildren(...s.dialog)
  d.showModal()
  window.scrollTo(0,s.y);d.scrollTop=s.dy
  return true
}
function render(){
  $('#dialog').close()
  page=location.hash.slice(1)
  if(page.startsWith('market/')&&Object.hasOwn(items,page.slice(7))){market=page.slice(7);page='market';modRank=''}
  if(!Object.hasOwn(pages,page))page='builds'
  $('#nav').innerHTML=Object.entries(pages).slice(0,3).map(([k,[name,i]])=>`<a href="#${k}" class="${page===k?'active':''}">${icon(i,19)}${name}</a>`).join('')
  $('#tools').innerHTML=`${window.WF_LOCAL_ONLY?'':`<button class="account" data-account>${esc(account||'登录 / 注册')}</button>`}<a class="${page==='saved'?'active':''}" href="#saved" aria-label="我的收藏">${icon('star',19)}<span>我的收藏</span></a><i></i><button aria-label="使用说明" data-help>${icon('help',20)}</button>`
  if(restoreLoadout())return
  if(page!=='market')marketReturn=null
  q='';filter=-1;limit=12
  if(page==='market'||page==='riven')lookupPage()
  else library()
  window.scrollTo(0,0)
}
const searchBox=(label,value='')=>`<div class="search">${icon('search',22)}<input autocomplete="off" id="query" aria-label="${label}" placeholder="${label}" value="${esc(value)}"><button id="clear" aria-label="清空搜索">${value?icon('close'):'<kbd>/</kbd>'}</button></div>`
function library(){
  const fav=page==='saved'
  if(!fav&&section==='community'&&window.WF_LOCAL_ONLY)section='guides'
  if(!fav&&section==='rank')return hub()
  $('#main').innerHTML=`<section class="hero ${fav?'short':''}"><div class="eyebrow">${fav?'MY COLLECTION':'WARFRAME  BUILDS'}</div>
  <h1>${fav?'我的收藏':'配卡查询'}</h1>
  ${searchBox('搜索战甲、武器、MOD 或配卡流派…')}
  <div class="hot">${icon('flame',15)}热门搜索 ${['Wisp Prime','托里德','女枪','战刃 Prime'].map(s=>`<button data-hot="${s}">${s}</button>`).join('')}</div></section>
  ${fav?'':librarybar()}
  <div id="filters"></div><div id="results"></div>`
  $('#query').oninput=e=>{q=e.target.value;limit=12;$('#clear').innerHTML=q?icon('close'):'<kbd>/</kbd>';results()}
  $('#clear').onclick=()=>searchFor('')
  if(!fav)wireImport()
  filters()
}
function searchFor(value){$('#query').value=value;$('#query').focus();$('#query').dispatchEvent(new Event('input'))}
function filters(){
  $('#filters').innerHTML=`<div class="tabs">${['全部',...categories].map((s,i)=>`<button class="${filter===i-1?'chosen':''}" data-filter="${i-1}">${icon(['grid',...icons][i],17)}${s}</button>`).join('')}</div>
  <div class="preferences"><span id="count"></span><label>${icon('sort',16)}<select aria-label="排序" id="sort">${['默认排序','名称排序','类别排序'].map((v,i)=>`<option value="${i}" ${i===sort?'selected':''}>${v}</option>`).join('')}</select>${icon('down',14)}</label>
  <div class="view">${['grid','list'].map((k,i)=>`<button data-view="${i}" aria-label="${i?'列表':'网格'}视图" class="${+list===i?'on':''}">${icon(k,17)}</button>`).join('')}</div></div>`
  $('#sort').onchange=e=>{sort=+e.target.value;results()}
  results()
}
const starBtn=i=>`<button class="star ${saved.has(i)?'marked':''}" data-save="${i}" aria-label="${saved.has(i)?'取消收藏':'收藏'}" title="${saved.has(i)?'取消收藏':'收藏'}">${icon('star',18)}</button>`
const badge=b=>`<span class="badge">${icon(icons[b.category],14)}${categories[b.category]}</span>`
const art=b=>`<div class="art"><div class="orbit"></div>${equipmentImage(b)}</div>`
function heatOf(b){
  // 热度：WFSim 榜单名次最重，其次是有手写攻略的装备，最后才是按面板生成的通用参考
  let h=b.rank?(4-b.rank)*40:0
  if(!b.baseline)h+=30
  return h
}
// 同热度里按类别轮流取，首页不会一屏全是同一类武器
function interleave(list){
  const groups=new Map()
  for(const b of list){const g=groups.get(b.category)||groups.set(b.category,[]).get(b.category);g.push(b)}
  const out=[];let more=true
  while(more){
    more=false
    for(const g of groups.values())if(g.length){out.push(g.shift());more=true}
  }
  return out
}
const daySeed=()=>Math.floor(Date.now()/86400000)
// 同热度的条目按「名字散列 + 当天日期」轮转，首页每天换一批，但梯队不变
function rotateKey(b,seed){
  let h=0
  for(const ch of String(b.id))h=(h*31+ch.charCodeAt(0))%9973
  return (h+seed)%997
}
function heatOrder(arr){
  const seed=daySeed()
  const tiers=new Map()
  for(const b of arr.slice().sort((x,y)=>rotateKey(x,seed)-rotateKey(y,seed))){
    const t=tiers.get(heatOf(b))||tiers.set(heatOf(b),[]).get(heatOf(b))
    t.push(b)
  }
  const out=[]
  for(const k of [...tiers.keys()].sort((a,b)=>b-a))out.push(...interleave(tiers.get(k)))
  return out
}
// 「守护武器」页收守护自带的枪和近战，野兽爪属于同伴本体不单列
const sentinelGear=b=>b.group==='Sentinel'&&b.type!=='Beast Claws'
function results(){
  let arr=builds.map((b,i)=>({...b,i})).filter(b=>(page==='saved'?saved.has(b.i):!!b.uid===mine)&&(filter<0||filter===b.category||(filter===6&&sentinelGear(b)))&&match(q,b.title,b.english,b.alias,b.theme,...b.tags,...positions(b).filter(Boolean).flatMap(s=>items[s].slice(0,2))))
  if(page==='builds'&&!mine){
    const seen=new Set()
    arr=arr.filter(b=>!seen.has(b.id)&&seen.add(b.id))
  }
  if(sort===0&&!q&&page==='builds'&&!mine)arr=heatOrder(arr)
  if(sort===1)arr.sort((a,b)=>a.title.localeCompare(b.title,'zh'))
  if(sort===2)arr.sort((a,b)=>a.category-b.category)
  $('#count').textContent=arr.length+(page==='builds'&&!mine?' 件装备':' 套配卡')
  if(page==='builds'&&mine&&builds.length===guideCount){$('#results').innerHTML='<div class="empty"><h2>还没有个人配卡</h2><p>新建一套，或者从本站攻略复制后修改。方案保存在当前浏览器，可导出 JSON 分享。</p><button data-create class="primary">新建配卡</button><button class="link" data-library="0">浏览本站攻略</button></div>';return}
  const noFav=page==='saved'&&!saved.size;const alternatives=q&&!arr.length&&!noFav?weaponMatches(q).slice(0,4):[]
  $('#results').innerHTML=arr.length?`<div class="cards ${list?'rows':''}">${arr.slice(0,limit).map(b=>`<article class="card c${b.category}">
  <button class="detail" data-build="${b.i}" aria-label="查看 ${b.title} ${esc(b.theme)} 配卡"></button>
  ${art(b)}${badge(b)}${b.uid?'':starBtn(b.i)}
  <div class="info"><h2>${b.title}</h2><div class="theme">${esc(b.theme)}${b.uid&&b.riven?' · 自定义紫卡':''}${!b.uid&&variants.get(b.id)>1?` · ${variants.get(b.id)} 套`:``}</div><div class="tags">${b.tags.map(t=>`<span>${t}</span>`).join('')}</div></div><span class="arrow">${icon('arrow',19)}</span></article>`).join('')}</div>
  ${arr.length>limit?`<button id="more" class="soft">加载更多配卡 ${icon('down',16)}</button>`:''}`:`<div class="empty">${icon(noFav?'star':'search',32)}<h2>${noFav?'还没有收藏的配卡':'没有匹配的配卡'}</h2>${noFav?'<a class="link" href="#builds">前往配卡库</a>':'<button class="link" id="reset">清空筛选</button>'}
  ${alternatives.map(k=>`<button data-weapon="${k}" class="soft">${esc(weapons[k][0])} · 紫卡分析</button>`).join('')}${q?link('https://overframe.gg/items/','浏览 Overframe 社区配卡'):''}</div>`
}
function modal(html){
  const d=$('#dialog')
  document.body.append($('#toast'))
  d.innerHTML=`<button class="x" aria-label="关闭" data-close>${icon('close',22)}</button>`+html
  if(!d.open)d.showModal()
  d.scrollTop=0
}
const polarities={umbra:'Umbra · U',penjaga:'Penjaga · Y',universal:'通用',unairu:'Unairu · R',aura:'光环',madurai:'Madurai · ᐯ',naramon:'Naramon · —',vazarin:'Vazarin · ᗡ',zenurik:'Zenurik · ＝'}
const symbols={umbra:'U',penjaga:'Y',universal:'∞',unairu:'R',aura:'A',madurai:'ᐯ',naramon:'—',vazarin:'ᗡ',zenurik:'＝'}
const compat={WARFRAME:'战甲',Rifle:'步枪',PRIMARY:'主要武器',Melee:'近战',Pistol:'手枪',Shotgun:'霰弹枪',AURA:'光环',Glaives:'战刃架势',Nikanas:'侍刃架势',Tonfas:'拐刃架势',Gunblade:'枪刃架势','Assault Rifle':'突击步枪','Thrown Melee':'投掷近战','Warframe Arcane':'战甲赋能','Primary Arcane':'主要武器赋能','Secondary Arcane':'次要武器赋能','Melee Arcane':'近战赋能'}
const originals=builds.slice()
const variants=new Map()
for(const b of originals)variants.set(b.id,(variants.get(b.id)||0)+1)
const equips=[...new Map(originals.map(b=>[b.id,b])).values()]
let mine=false,draft=null,activeSlot=0
const normalizePlan=(data,importing=false)=>sanitizePlan(importing?{...data,uid:crypto.randomUUID()}:data)
function planKey(){return account?'wfPlans:'+account:'wfPlans'}
function reloadPlans(){const plans=[];try{for(const row of JSON.parse(localStorage[planKey()]||'[]')){try{plans.push(normalizePlan(row))}catch{toast('有一套旧配卡未能载入')}}}catch{}builds.splice(guideCount,builds.length,...plans)}
reloadPlans()
function commit(next){
  try{localStorage[planKey()]=JSON.stringify(next);builds.splice(guideCount,builds.length,...next);return true}
  catch{alert('浏览器无法保存，请允许本地存储或导出方案。');return false}
}
const liteEdition=document.documentElement.dataset.edition==='lite'
function cardImage(s){
  if(liteEdition)return MODIMG[s]||modDB[s].img||''
  if(!modDB[s].p&&modDB[s].img&&!['primary_deadhead','secondary_irradiate','primary_compression','primary_crux','secondary_enervate'].includes(s))return modDB[s].img
  return 'assets/mod_'+s+'.webp'
}
/* 精简版（没有 assets 卡面）时自动回落到维基原图；完整版本地文件正常加载，不会触发 */
function cardFallback(s){
  const src=cardImage(s)
  if(/^https?:/i.test(src))return ''
  const url=(typeof MODIMG!=='undefined'&&MODIMG[s])||''
  return url?` data-fb="${url}"`:''
}
addEventListener('error',event=>{
  const img=event.target
  if(img&&img.tagName==='IMG'&&img.dataset&&img.dataset.fb&&img.src!==img.dataset.fb){
    const url=img.dataset.fb
    delete img.dataset.fb
    event.stopPropagation()
    img.src=url
  }
},true)
function modFace(s){
  if(s==='own_riven')return rivenFace(draft||shown||builds[current])
  if(!s)return '<p>此槽未安装卡片</p>'
  const m=modDB[s],[cn,en,rank]=items[s]
  return `<div class="face">${!cardImage(s)||noWikiArt.has(s)?`<small>暂无可用卡面</small>`:`<img alt="${esc(cn)}" src="${cardImage(s)}"${cardFallback(s)}>`}<div><small>${esc(compat[m.kind]||m.kind)} · ${rank} 级</small>
    <h3>${esc(cn)}</h3><small>${esc(en)}</small><p>${esc(m.desc)}</p>
    ${m.p?`<div class="spec">${polarities[m.p]}　${m.cost<0?'提供容量':'消耗'} ${Math.abs(m.cost)} → 匹配 ${Math.abs(costFor(s))}</div>`:''}
    <div class="faceActions">${draft||m.unlisted?'':`<button data-item="${s}" class="link">市场查价 ${icon('market',16)}</button>`}${link('https://warframe.huijiwiki.com/wiki/'+encodeURIComponent(en.replaceAll(' ','_')),'中文维基')}${link('https://wiki.warframe.com/w/'+encodeURIComponent(en.replaceAll(' ','_')),'英文维基')}</div>
  </div></div>`
}
function socket(b,n){
  const s=positions(b)[n],m=modDB[s],caption=labelSlot(b,n)
  let content='＋'
  if(s==='own_riven'){content=`<span class="purple">${b.riven.mode} 紫卡</span><small>9 ${symbols[b.riven.pol]}</small>`}
  else if(m){
    const img=!cardImage(s)||noWikiArt.has(s)?``:`<img src="${cardImage(s)}" alt=""${cardFallback(s)}>`
    content=`${img}<span class="modtitle">${esc(items[s][0])}</span>${m.p?`<small>${m.cost<0?'+':''}${Math.abs(costFor(s))} ${symbols[m.p]}</small>`:''}`
  }
  return `<button class="socket ${n===activeSlot?'picked':''}" data-slot="${n}" aria-label="${caption} ${s?esc(items[s][0]):'空槽'}"><span class="pos">${caption}</span>${content}</button>`
}
function board(b){
  const used=positions(b).filter(Boolean).reduce((a,s)=>a+Math.max(0,costFor(s)),0)
  const max=60-(b.support?costFor(b.support):0)
  return `<div class="capacity"><strong>${esc(b.title)}</strong><span class="${used>max?'over':''}">容量 ${used} / ${max}</span><small>满级卡 · 按极性匹配估算</small><button class="link" data-faces>展开全部卡面</button></div>
  <div class="layout ${!b.category?'suit':''}"><div class="equipgrid">
  ${b.category===0||b.category===3&&b.group!=='Exalted'&&b.group!=='Sentinel'||b.type==='Beast Claws'?`<div class="support">${socket(b,8)}${!b.category?socket(b,9):''}</div>`:''}
  <div class="eight">${b.slots.map((s,n)=>socket(b,n)).join('')}</div></div>
  <div class="side">${b.category===5?socket(b,8)+socket(b,9):(b.category===4||b.group==='Sentinel'?'':socket(b,10))+socket(b,b.category?9:11)}</div></div>
  <div class="inspect">${modFace(positions(b)[activeSlot])}</div>`
}
function focusSlot(n){
  activeSlot=n
  const b=draft||shown||builds[current]
  document.querySelectorAll('[data-slot]').forEach(el=>el.classList.toggle('picked',+el.dataset.slot===n))
  $('.inspect').innerHTML=modFace(positions(b)[n])
  if(draft)choices()
}
function detail(i){
  shown=null;draft=null;current=i;activeSlot=0
  const b=builds[i],other=originals.map((v,j)=>v.id===b.id?j:-1).filter(j=>j>=0)
  modal(`<div class="inset loadout">
  <div class="eyebrow">${b.uid?'我的配卡 · '+esc(b.author):b.baseline?'通用参考':b.category?'WFSim · 榜单参考':'本站搭配 · WFSim 战甲面板'}</div><h2>${esc(b.theme)}</h2>
  ${!b.uid&&other.length>1?`<div class="switch">${other.map(j=>`<button class="${j===i?'on':''}" data-build="${j}">${esc(builds[j].theme)}</button>`).join('')}</div>`:''}
  ${board(b)}
  <div class="actions">${b.uid&&!window.WF_LOCAL_ONLY?'<button class="primary" data-publish>发布到社区</button>':''}${b.category&&b.category!==5?`<button class="soft" data-rank="${b.id}">WFSim 榜单前三</button>`:''}${sourceLink(b)}</div>
  ${b.note?`<p class="notes">${esc(b.note)}</p>`:''}
  <div class="actions">${b.uid?'<button class="soft" data-export>导出</button><button class="soft" data-delete>删除</button>':starBtn(i)}
  <button class="primary" data-edit>${b.uid?'编辑配卡':'复制到我的配卡'}</button>
  <button class="soft" data-copy>${icon('copy',16)}复制文字</button>${items[b.id+'_set']?`<button class="soft" data-item="${b.id}_set">套装查价</button>`:''}${hasRiven(b)?`<button class="soft" data-weapon="${b.key}">紫卡分析</button>`:''}</div></div>`)
}
function startDraft(b){
  shown=null
  activeSlot=0
  const base=b||equips[0]
  draft={...base,baseline:false,riven:b?.riven?structuredClone(b.riven):undefined,uid:b?.uid||crypto.randomUUID(),slots:b?[...base.slots]:Array(8).fill(''),extra:b?[...base.extra]:[],special:b?base.special:'',support:b?base.support:'',note:b?base.note:'',theme:b?base.theme:'我的新方案',author:b?.author||'本地玩家'}
  editor()
}
function editor(){
  modal(`<div class="inset loadout"><h2>编辑配卡</h2><div class="fields">
   <input id="equipSearch" placeholder="中英文搜索装备" aria-label="搜索装备"><select id="equip" aria-label="装备">${equips.map(b=>`<option value="${b.id}" ${b.id===draft.id?'selected':''}>${esc(b.title)} · ${categories[b.category]}</option>`).join('')}</select>
   <input id="theme" aria-label="方案名称" maxlength="40" placeholder="方案名称" value="${esc(draft.theme)}">
   <input id="author" aria-label="作者昵称" maxlength="24" placeholder="作者昵称" value="${esc(draft.author)}"></div>
   <div id="board">${board(draft)}</div>
   <div class="fields"><b id="editing"></b><input id="findmod" placeholder="搜索可用 MOD / 赋能" aria-label="搜索可用卡"><button class="soft" data-scan>截图识别</button><button class="soft" data-remove>卸下</button><button class="soft" data-swap="-1">前移</button><button class="soft" data-swap="1">后移</button></div>
   <div id="rivenChoice"></div><div id="pool"></div><textarea id="notes" aria-label="使用建议" maxlength="1600" placeholder="记录使用方法或替换建议">${esc(draft.note)}</textarea>
   <div class="actions"><button class="primary" data-saveplan>保存到我的配卡</button><button class="soft" data-close>取消</button><span role="alert" id="warning"></span></div></div>`)
  $('#equipSearch').oninput=e=>filterChoices($('#equip'),e.target.value,draft.id)
  $('#equip').onchange=e=>{
    if(!e.target.value)return
    if(positions(draft).some(Boolean)&&!confirm('更换装备会清空当前编辑中的卡槽，继续吗？')){e.target.value=draft.id;return}
    const updated=equips.find(b=>b.id===e.target.value)
    draft={...updated,riven:undefined,theme:$('#theme').value,author:$('#author').value,uid:draft.uid,note:$('#notes').value,slots:Array(8).fill(''),extra:[],support:'',special:''}
    activeSlot=0;editor()
  }
  $('#findmod').oninput=choices
  $('[data-scan]').onclick=()=>window.BuildScan&&BuildScan.open()
  choices()
}
function choices(){
  $('#rivenChoice').innerHTML=hasRiven(draft)&&activeSlot<8?'<button class="soft purple" data-custom>＋ 自选紫卡词条</button>':''
  $('#editing').textContent=labelSlot(draft,activeSlot)+' 槽'
  document.querySelectorAll('[data-swap]').forEach(el=>el.disabled=activeSlot>=8||activeSlot+(+el.dataset.swap)<0||activeSlot+(+el.dataset.swap)>7)
  $('#pool').innerHTML=Object.keys(modDB).filter(k=>k!=='own_riven'&&usable(draft,activeSlot,k)&&match($('#findmod').value,items[k][0],items[k][1],modDB[k].desc)).map(k=>`<button data-install="${k}" title="${esc(modDB[k].desc)}">${!cardImage(k)||noWikiArt.has(k)?``:`<img loading="lazy" src="${cardImage(k)}" alt=""${cardFallback(k)}>`}${esc(items[k][0])}</button>`).join('')||'没有符合此槽位的卡片'
}
function changeDraft(value,swap){
  if(swap){
    const to=activeSlot+swap
    if(activeSlot>=8||to<0||to>=8)return
    const old=draft.slots[activeSlot];draft.slots[activeSlot]=draft.slots[to];draft.slots[to]=old;activeSlot=to
  }else{
    if(activeSlot<8)draft.slots[activeSlot]=value
    else if(activeSlot===8)draft.support=value
    else if(activeSlot===9)draft.special=value
    else{if(!draft.extra.length)draft.extra.push('');draft.extra[activeSlot-10]=value}
  }
  if(!draft.slots.includes('own_riven'))delete draft.riven
  $('#warning').textContent='';$('#findmod').value=''
  $('#board').innerHTML=board(draft);choices()
}
function showMine(){
  $('#dialog').close();section='mine';mine=true;filter=-1;limit=12;q=''
  if(page==='builds')library();else go('builds')
}
function saveDraft(){
  try{
    const b=normalizePlan({...draft,theme:$('#theme').value.trim()||'自定义配卡',author:$('#author').value,note:$('#notes').value})
    if(commit([b,...builds.slice(guideCount).filter(x=>x.uid!==b.uid)])){showMine();toast('已保存在本浏览器')}
  }catch(e){$('#warning').textContent=e.message}
}
function exportPlan(){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(builds[current],null,2)],{type:'application/json'}))
  a.download='Warframe-'+builds[current].id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
async function importPlan(file){
  if(!file)return
  try{
    if(file.size>64000)throw Error('文件过大')
    const doc=JSON.parse(await file.text())
    if(doc.version!==1)throw Error('不支持此文件版本')
    startDraft(normalizePlan(doc,true))
  }catch(e){toast('无法导入，请检查方案文件')}
}
document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return
  const el=e.target.closest('[data-slot]')
  if(el&&!draft&&+el.dataset.slot!==activeSlot)focusSlot(+el.dataset.slot)
  const install=e.target.closest('[data-install]')
  const panel=$('.inspect')
  if(install&&draft&&panel.firstElementChild?.dataset.preview!==install.dataset.install){
    panel.innerHTML=modFace(install.dataset.install)
    panel.firstElementChild.dataset.preview=install.dataset.install
  }
})


const live=location.protocol!=='file:'
function lookupPage(){
  const r=page==='riven'
  $('#main').innerHTML=`<section class="hero short"><div class="eyebrow">${r?'RIVEN LAB':'WARFRAME.MARKET'}</div><h1>${r?'紫卡分析':'交易市场'}</h1>
  <div class="picker">${searchBox(r?'搜索武器系列，如 托里德 / Torid':'搜索物品、MOD、赋能或 Prime 套装…')}<div id="options" hidden></div></div></section><div id="panel"></div>`
  const input=$('#query'),menu=$('#options')
  if(r){$('#panel').insertAdjacentHTML('beforebegin','<div id="ocrBox"></div>');window.RivenOCR&&RivenOCR.mount($('#ocrBox'))}
  const catalog=r?weapons:items
  const quick=r?['boar','torid','akarius','glaive','nataruk','laetum','burston','ocucor','nikana','felarx']:['wisp_prime_set','glaive_prime_set','arcane_energize','galvanized_chamber','mesa_prime_set','primed_continuity']
  const show=()=>{
    const term=input.value.trim(),v=term
    const entries=term&&r?weaponMatches(term).slice(0,60):term?marketKeys.filter(k=>match(v,k,...catalog[k].slice(0,2),equipIndex.get(k.replace(/_set$/,''))?.title||'',templates.get(k.replace(/_set$/,''))?.alias||'')).sort((a,b)=>Number(norm(catalog[b][0])===norm(v))-Number(norm(catalog[a][0])===norm(v))).slice(0,60):quick
    menu.innerHTML=entries.map(k=>`<button data-${r?'weapon':'item'}="${k}">${esc(catalog[k][0])}<small>${esc(catalog[k][1])}</small></button>`).join('')||'未找到匹配项，试试英文名'
    menu.hidden=false;menu.scrollTop=0
    $('#clear').innerHTML=term?icon('close'):'<kbd>/</kbd>'
  }
  input.oninput=show;input.onfocus=show;input.onclick=show
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)menu.querySelector('button')?.click();if(e.key==='ArrowDown'){e.preventDefault();menu.querySelector('button')?.focus()}}
  $('#clear').onclick=()=>searchFor('')
  if(r)rivenPanel();else marketPanel()
}
function statName(i,t){return t===4&&i===4?'攻击速度':stats[i][0]}
function ammoBox(t){
  const b=bounds(32,t,mode),top=b&&b.pair?b.pair[1]:0
  return `<div class="ammoCalc"><div class="between"><b>弹药效率 · 等效发数</b><small>${b?b.label:''}</small></div>
  <p>弹药效率是「每发子弹有 X% 概率不消耗」，等效倍率 = 1 ÷ (1 − X%)。想把数值顶满要用 2 正 1 负：2+1 的单词条倍率最高，3+1 会被摊薄，表内区间已按组合区分。</p>
  <div class="ammoIn"><label>弹药效率 %<input id="ammoEff" type="number" step="0.1" value="${top?+top.toFixed(1):''}"></label><label>弹匣容量<input id="ammoMag" type="number" step="any" placeholder="装完冰风暴等 MOD 后的面板弹匣"></label><output id="ammoOut"></output></div></div>`
}
function rivenPanel(){
  const [name,en,t,g]=weapons[weapon]
  const profiles=t===4?['auto','light','heavy']:['auto','crit','status']
  const plan=currentPlan(),{route,fusionIds}=plan,marketNotes=negativeMarketNotes(plan,mode)
  const memoKey=weapon+'_'+mode
  const measurements=rivenInput.get(memoKey)||{}
  const choices=equips.filter(x=>x.key===weapon&&hasRiven(x)&&baseModes[x.id])
  const b=originals.find(x=>x.key===weapon&&x.id===variantSelection.get(weapon))||
    originals.find(x=>x.key===weapon&&x.id===choices[0]?.id)||originals.find(x=>x.key===weapon&&hasRiven(x))
  const savedPick=fusionPick.get(weapon)
  const pick=fusionIds.includes(savedPick)?savedPick:fusionIds[0]
  const [defaultId,defaultNote]=splicePick(weapon,styleKey)
  const pickNote=pick===defaultId?defaultNote:elementNote[pick]||spliceWhy[pick]||''
  const keys=[...new Set([...route.pos,pick,...route.safe,...route.accept,...plan.positives,...plan.negatives])]
  const rows=[]
  for(const i of keys){
    if(g==='sentinel'&&[13,16,17].includes(i))continue
    const fused=i>=spliceStart
    const recipes=fused?ingredients(i,t,g).map(pair=>pair.map(j=>statName(j,t)).join(' ＋ ')):[]
    if(fused&&!recipes.length)continue
    const pos=bounds(i,t,mode),neg=bounds(i,t,mode,true)
    if(!pos&&!neg)continue
    const cell=(a,n)=>a?`<td><label class="measure ${n?'negative':''}"><span>${n?rollTag(plan,i,true):''}${a.label}${n?marketNotes.get(i)||'':''}</span><input aria-label="${statName(i,t)}${n?'负面':'正面'}实测" data-measure="${i},${n}" type="number" step="any" placeholder="实测" value="${measurements[i+','+n]??''}"><output></output></label></td>`:'<td>—</td>'
    rows.push(`<tr data-stat="${i}"><th>${plan.rank(i)?rollTag(plan,i,false):''}${i===3?'基础伤害':statName(i,t)}${fused?'<b class="fusion">融合</b>':''}${fused?'<small class="recipe">'+recipes.join('<br>或 ')+'</small>':''}</th>${cell(pos,0)}${mode.endsWith('1')?cell(neg,1):''}</tr>`)
  }
  $('#panel').innerHTML=`<section class="box rbox"><div class="between"><div><small>${types[t]} · ${esc(en)} ${g==='sentinel'?' · 同伴':''}</small><h2>${esc(name)} <span>裂罅 MOD</span></h2></div>
  <div class="rbox-tools"><select id="profile" aria-label="推荐流派">${profiles.map(k=>`<option value="${k}" ${k===styleKey?'selected':''}>${rollStyles[k]}</option>`).join('')}</select>${link('https://warframe.market/auctions/search?sort_by=price_asc&type=riven&weapon_url_name='+weapon,'查看紫卡挂单')}</div></div>
  <div class="between controls"><div class="switch">${Object.keys(layouts).map(s=>`<button data-mode="${s}" class="${s===mode?'on':''}">${s}</button>`).join('')}</div>
  <span class="maxrank">满级紫卡 · 8 级</span></div>
  <div id="rollRead">${rollReport(plan,t,mode,measurements)}</div>
  ${rollHelp(b,t,plan,choices)}
  <div class="between" id="rollRanges"><h3>紫卡词条 · ${route.label}</h3><label class="fusepick">融合 <select id="fusion" aria-label="融合词条">${fusionIds.map(i=>`<option value="${i}" ${i===pick?'selected':''}>${statName(i,t)}</option>`).join('')}</select></label></div>
  <div class="splice-note"><strong>${pick===fusionIds[0]?'推荐融合':'所选融合'} · ${statName(pick,t)}　${bounds(pick,t,mode).label}</strong><div>${ingredients(pick,t,g).map(pair=>pair.map(j=>statName(j,t)).join(' ＋ ')).join('　或　')}</div><p>${pickNote} 每张卡最多选一个融合词条。</p></div>
  ${pick===32?ammoBox(t):''}
  <div class="between"><p>数值保留负号，百分比无需输入 %。越接近 100%，正面越强或负面越轻。</p><button class="soft" id="toReport">查看本卡分析 ↑</button></div>
  <div class="scroll"><table><thead><tr><th>词条</th><th>正面范围</th>${mode.endsWith('1')?'<th>负面范围</th>':''}</tr></thead><tbody>${rows.join('')}</tbody></table></div>
  <p>* 物理伤害词条受武器伤害构成限制。表内为类别范围，具体可洗词条以游戏为准。重击暴率与弓类射速的额外倍率不计入面板。初始连击显示理论值。</p>
  <details><summary>计算说明</summary><p>满级基值 × 1.2 × 组合系数 × 0.9 至 1.1。当前正面系数 ${layouts[mode][0]}，负面系数 ${layouts[mode][1]}。派系伤害另加 1 后显示为倍率。后坐力为反向词条。按显示区间线性计算位置，非市场估价。融合需在同一张紫卡上凑齐一组原料，消耗两个词条，得到一个正面融合词条和一个随机词条。表内给出理论区间，不预测本次融合的具体结果。${link('https://wiki.warframe.com/w/Riven_Mods','查看基值表')}</p></details></section>`
  $('#toReport').onclick=()=>{
    if(!$('#rollRead').firstElementChild)return toast('请先输入实测数值或上传卡面')
    $('#rollRead').scrollIntoView({block:'center'})
  }
  $('#profile').onchange=e=>{styleKey=e.target.value;rivenPanel()}
  $('#fusion').onchange=e=>{fusionPick.set(weapon,+e.target.value);rivenPanel()}
  $('#panel').onprices=()=>{
    const notes=negativeMarketNotes(plan,mode)
    for(const el of document.querySelectorAll('.measure.negative input')){
      const span=el.previousElementSibling
      span.querySelector('.market-note')?.remove()
      span.insertAdjacentHTML('beforeend',notes.get(parseInt(el.dataset.measure,10))||'')
    }
    $('#rollRead').innerHTML=rollReport(plan,t,mode,measurements)
  }
  const ammoCalc=()=>{
    const eff=$('#ammoEff'),mag=$('#ammoMag'),out=$('#ammoOut')
    if(!eff||!out)return
    const e=Math.min(98,Math.max(0,eff.valueAsNumber||0))/100,mult=1/(1-e)
    const m=mag?mag.valueAsNumber:NaN
    out.textContent=`等效 ×${mult.toFixed(2)}`+(m>0?` · 弹匣 ${m} 发 ≈ ${Math.round(m*mult)} 发`:'')
  }
  for(const id of ['#ammoEff','#ammoMag'])if($(id))$(id).oninput=ammoCalc
  ammoCalc()
  $('#panel').oninput=e=>{
    const el=e.target
    if(!el.dataset.measure)return
    measurements[el.dataset.measure]=el.value;rivenInput.set(memoKey,measurements)
    const [i,n]=el.dataset.measure.split(',').map(Number)
    el.nextElementSibling.textContent=el.value?rollPosition(i,n,el.valueAsNumber,t,mode):''
    const read=$('#rollRead'),y=el.getBoundingClientRect().top
    read.innerHTML=rollReport(plan,t,mode,measurements)
    if(read.getBoundingClientRect().top<0)window.scrollBy(0,el.getBoundingClientRect().top-y)
  }
  for(const el of document.querySelectorAll('[data-measure]'))if(el.value){
    const [i,n]=el.dataset.measure.split(',').map(Number)
    el.nextElementSibling.textContent=rollPosition(i,n,el.valueAsNumber,t,mode)
  }
}
async function marketPanel(){
  const version=++orderVersion,k=market,[title,en,max]=items[k],m=modDB[k]
  const wikiCn='https://warframe.huijiwiki.com/wiki/'+encodeURIComponent(String(en).replaceAll(' ','_'))
  const wikiEn='https://wiki.warframe.com/w/'+encodeURIComponent(String(en).replaceAll(' ','_'))
  // MOD 才挂卡面与词条信息，装备照旧
  const art=m&&cardImage(k)&&!noWikiArt.has(k)?`<img alt="${esc(title)}" src="${cardImage(k)}"${cardFallback(k)}>`:''
  const modInfo=m?`<p class="moddesc">${esc(m.desc||'暂无词条说明')}</p>
    <div class="meta">${esc(compat[m.kind]||m.kind)}${m.p?` · ${polarities[m.p]} 极性 · ${m.cost<0?'提供':'消耗'} ${Math.abs(m.cost)} 容量`:''}${max?` · 最高 ${max} 级`:''}</div>`:''
  $('#panel').innerHTML=`<section class="box">${marketReturn?`<button class="soft backPlan" data-returnplan>← 返回配卡 · ${esc((marketReturn.shown||builds[marketReturn.index]).title)}</button>`:``}<div class="between"><div><small>${esc(en)}</small><h2>${esc(title)}</h2></div>${link('https://warframe.market/items/'+k,'前往 Warframe.market')}</div>
  <div class="face markethead">${art}<div class="marketbody">${modInfo}
    <div class="faceActions">${link(wikiCn,m?'中文维基 · 获取方式':'中文维基')}${link(wikiEn,m?'英文维基 · Dropped by':'英文维基')}${m?link('https://www.warframe.com/droptables','官方掉落表'):''}</div></div></div>
  <div class="between controls"><b>PC · 在线挂单</b>${max?`<label>等级 <select id="marketRank"><option value="">全部</option>${Array.from({length:max+1},(_,j)=>`<option value="${j}" ${String(j)===modRank?'selected':''}>${j} 级</option>`).join('')}</select></label>`:''}<button class="soft" data-refresh>刷新挂单</button></div><div id="orders"></div></section>`
  if(max)$('#marketRank').onchange=e=>{modRank=e.target.value;marketPanel()}
  const area=$('#orders')
  if(!live){area.innerHTML='<a class="primary" href="http://127.0.0.1:16738/#market/'+k+'">打开本机在线版</a><p>当前为离线版。点击上方链接查看该物品的在线挂单。要在此处显示订单，请双击目录中的「启动工具.vbs」后再查询。</p>';return}
  area.innerHTML='<p>正在查询 Warframe.market…</p>'
  try{
    const path='/orders/'+k+(modRank!==''?'?rank='+modRank:'')
    let response=await fetch(path,{signal:AbortSignal.timeout(15000)})
    if(response.status===429){await new Promise(r=>setTimeout(r,500));if(version!==orderVersion)return;response=await fetch(path,{signal:AbortSignal.timeout(15000)})}
    if(!response.ok)throw Error()
    const {data,at}=await response.json()
    if(version!==orderVersion)return
    area.innerHTML=`<p>${new Date(at).toLocaleTimeString('zh-CN')} 获取 · 每侧最多 5 条，价格单位为白金。点击订单复制英文交易私聊。</p><div class="book">${['sell','buy'].map((side,j)=>`<div><h3>${j?'买家求购':'卖家出售'}</h3>${data[side].map(o=>{
      const msg=`/w ${o.user.ingameName} Hi! I want to ${j?'sell':'buy'}: "${en}${o.rank!=null?' (rank '+o.rank+')':''}" for ${o.platinum} platinum. (warframe.market)`
      return `<button class="order" data-msg="${esc(msg)}"><span>${esc(o.user.ingameName)}<small>${o.user.status==='ingame'?'游戏中':'在线'} · ${o.rank!=null?o.rank+' 级 · ':''}剩余 ${o.quantity}</small></span><b>${o.platinum} P</b>${icon('copy',15)}</button>`
    }).join('')||'<p>暂无挂单</p>'}</div>`).join('')}</div>`
  }catch{area.innerHTML='<p>暂时无法获取挂单，请稍后刷新或点击上方链接查看市场。未使用模拟报价。</p>'}
}
async function copy(text){try{await navigator.clipboard.writeText(text);toast('已复制到剪贴板')}catch{prompt('复制以下内容',text)}}
document.addEventListener('click',e=>{
  if(!e.target.closest('.picker')&&$('#options'))$('#options').hidden=true
  if(e.target.matches('.face img')){const z=document.createElement('dialog');z.id='zoom';z.innerHTML='<img src="'+e.target.getAttribute('src')+'" alt="卡面原图"><span>点击返回</span>';document.body.append(z);z.onclick=()=>z.close();z.onclose=()=>z.remove();z.showModal();return}
  const el=e.target.closest('button')
  if(!el)return
  const a=el.dataset
  if('library'in a){section=['guides','mine','rank','community'][+a.library];mine=!!(+a.library===1);q='';filter=-1;limit=12;library()}
  if('faces'in a){
    const full=$('.layout').classList.toggle('full')
    el.textContent=full?'收起卡面':'展开全部卡面'
    for(const btn of document.querySelectorAll('[data-slot]')){
      const n=+btn.dataset.slot,b=draft||shown||builds[current],k=positions(b)[n]
      if(!k||k==='own_riven'||!modDB[k].p||noWikiArt.has(k)||!cardImage(k))continue
      if(full)btn.innerHTML='<span class="pos">'+labelSlot(b,n)+'</span><img alt="'+esc(items[k][0])+'" src="'+cardImage(k)+'"'+cardFallback(k)+'><small>'+Math.abs(costFor(k))+' '+symbols[modDB[k].p]+'</small>'
      else btn.outerHTML=socket(b,n)
    }
  }
  if('slot'in a){focusSlot(+a.slot);if(draft){$('#findmod').value='';choices()}}
  if('create'in a)startDraft()
  if('import'in a)$('#import').click()
  if('edit'in a)startDraft({...builds[current],uid:builds[current].uid||crypto.randomUUID()})
  if('install'in a)changeDraft(a.install)
  if('remove'in a)changeDraft('')
  if('swap'in a)changeDraft('',+a.swap)
  if('saveplan'in a)saveDraft()
  if('export'in a)exportPlan()
  if('delete'in a&&confirm('删除这套个人配卡？')){if(commit(builds.slice(guideCount).filter(b=>b.uid!==builds[current].uid)))showMine()}
  if('help'in a)modal(`<div class="inset"><h2>星际工坊</h2><p>国际服玩家工具 · 本地目录快照 2026-12-14</p>
  <h3>配卡查询</h3><p>按 / 聚焦搜索，可输入英文、中文、常用别名或 MOD。内置 23 套 WFSim 武器参考和 19 套基于 WFSim 战甲面板的本站搭配，另有 ${guideCount-curatedCount} 套按类型生成的参考。共覆盖 ${arsenal.length} 个 WFSim 目录条目，点击卡槽查看满级属性和极性。容量按满级 60 基础容量、槽位极性全部匹配估算。个人方案仅保存在本浏览器，可导出或导入。星标保存在当前浏览器和访问地址。</p>
  <h3>榜单与分享</h3><p>${link('https://wfsim.app/zh','WFSim')} 榜单按当前武器和筛选条件查询前三名，成功结果缓存一小时。${window.WF_LOCAL_ONLY?'登录注册与社区配卡依赖独立服务，当前版本已关闭，个人配卡只存在本机浏览器。':'社区条件由发布者标注。登录后可在「我的配卡」中发布，只有连接同一服务的用户能看到。'}实时功能请双击「启动工具.vbs」。</p>
  <h3>紫卡分析</h3><p>按武器系列查询 ${Object.keys(weapons).length} 种裂罅，Prime 等变体共用系列。编辑支持紫卡的武器时，点常规槽下的「自选紫卡词条」可填满级数值。推荐按流派或基础面板给出，范围参考 ${link('https://wiki.warframe.com/w/Riven_Mods','Warframe Wiki')}。国际服 U44.1 后普通词条按统一倍率 1.2 计算。</p>
  <h3>数据与图片</h3><p>MOD 图片来自 ${link("https://warframe.huijiwiki.com/","灰机中文维基")}，词条核对可查 ${link('https://wiki.warframe.com/','英文维基')}，赋能图标来自 WFCD。部分图片可能反映旧版数据，中文属性按导出数据整理。装备图标及面板来自 ${link('https://github.com/WFCD/warframe-items','WFCD')}，游戏素材归 Digital Extremes 所有。物品和订单由 ${link('https://warframe.market','Warframe.market')} 提供。市场收录 ${marketKeys.length} 件物品，使用「启动工具.vbs」可在站内读取公开订单。无需登录。</p></div>`)
  if('close'in a)$('#dialog').close()
  if('hot'in a){filter=-1;if(mine&&page==='builds'){mine=false;library()}filters();searchFor(a.hot)}
  if('filter'in a||el.id==='reset'){filter=+(a.filter??-1);limit=12;if(el.id==='reset')searchFor('');filters()}
  if('view'in a){list=!!+a.view;filters()}
  if(el.id==='more'){limit+=12;results()}
  if('build'in a)detail(+a.build)
  if('save'in a){
    let i=+a.save
    saved.has(i)?saved.delete(i):saved.add(i)
    try{localStorage.wfBuilds=JSON.stringify([...saved]);toast(saved.has(i)?'已加入收藏':'已取消收藏')}catch{toast('仅本次访问生效')}
    results();if($('#dialog').open)el.outerHTML=starBtn(i)
  }
  if('copy'in a){const b=builds[current];copy([b.title+' · '+b.theme,...positions(b).map((k,n)=>k?labelSlot(b,n)+' '+items[k][0]:'').filter(Boolean),b.riven?rivenText(b):'',b.note].join('\n'))}
  if('item'in a)openMarket(a.item)
  if('returnplan'in a)history.back()
  if('weapon'in a){weapon=a.weapon;styleKey='auto';go('riven')}
  if('mode'in a){mode=a.mode;rivenPanel()}
  if('refresh'in a)marketPanel()
  if('msg'in a)copy(a.msg)
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('#options'))$('#options').hidden=true
  if(e.key==='/'&&!$('#dialog').open&&!e.target.matches('input,select')){e.preventDefault();$('#query').focus()}
})
$('#dialog').onclick=e=>{const d=$('#dialog'),rect=d.getBoundingClientRect();if(e.target===d&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))d.close()}
window.addEventListener('hashchange',render)
// 关闭网页即结束本地服务：页面保持一条 SSE 长连接，连接断开后服务端自行退出
// 桌面版由窗口关闭来结束进程，不需要这段
if(location.protocol==='http:'&&!document.documentElement.dataset.desktop){
  const sid=Math.random().toString(16).slice(2)+Date.now().toString(16)
  const beat=fresh=>fetch('/alive?id='+sid+(fresh?'&fresh=1':''),{cache:'no-store'}).catch(()=>{})
  try{
    const es=new EventSource('/events')
    es.onerror=()=>beat(0)
  }catch{}
  beat(1);setInterval(()=>beat(0),20000)
}
// 版本号与更新提示：版本来自 version.js；桌面版优先走增量补丁，浏览器版比对 GitHub Release
;(function(){
  const ver=String(window.WF_VERSION||'')
  if(!ver)return
  const label=$('#verText')
  if(label)label.textContent='v'+ver
  const bar=$('#update'),text=$('#updateText'),link=$('#updateLink'),close=$('#updateClose'),now=$('#updateNow')
  if(!bar||!text||!link)return
  const desktop=document.documentElement.dataset.desktop==='1'
  const parts=v=>String(v).split('.').map(n=>parseInt(n,10)||0)
  const newer=(a,b)=>{const x=parts(a),y=parts(b);for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0}return false}
  const skipped=()=>{try{return localStorage.wfSkipUpdate||''}catch{return ''}}
  const show=info=>{
    if(!info.tag||!newer(info.tag,ver)||skipped()===info.tag)return
    text.textContent='有新版本 v'+info.tag+'，当前 v'+ver
    link.href=info.url||'https://github.com/PHF1156082161/WarframeLab/releases/latest'
    bar.hidden=false
  }
  // 桌面版的网页补丁：只下变动的几个文件，不重下安装包
  // 没有更新时的纯提示：不显示「立即更新」和「下载」，几秒后自己收起
  let hideTimer=0
  const idle=msg=>{
    text.textContent=msg
    link.hidden=true
    if(now)now.hidden=true
    bar.hidden=false
    if(hideTimer)clearTimeout(hideTimer)
    hideTimer=setTimeout(()=>{bar.hidden=true},4500)
  }
  const showPatch=info=>{
    if(!info||!info.pending)return false
    if(hideTimer)clearTimeout(hideTimer)
    text.textContent=`有 ${info.pending} 个文件可增量更新，不用重下安装包`
    link.href='https://github.com/PHF1156082161/WarframeLab/releases/latest'
    link.hidden=false
    if(now){now.hidden=false;now.disabled=false;now.textContent='立即更新'}
    bar.hidden=false
    return true
  }
  // 手动检查更新：页脚的按钮，点一下立刻问一次服务端
  const checkNow=async()=>{
    const btn=document.querySelector('[data-check-update]')
    if(btn)btn.disabled=true
    bar.hidden=false
    if(now)now.hidden=true
    link.hidden=true
    text.textContent='正在检查更新…'
    try{
      const r=await fetch('/update/check',{cache:'no-store'})
      const d=r.ok?await r.json():null
      if(!d||!d.ok)throw Error(d&&d.error||'检查失败')
      if(d.pending){showPatch(d);return}
      idle('已经是最新版本 v'+(d.current||d.version||ver))
    }catch(e){
      text.textContent='检查更新失败：'+(((e&&e.message)||'网络不可用'))+'，稍后再试或到 GitHub 下载完整版'
      link.hidden=false
      link.href='https://github.com/PHF1156082161/WarframeLab/releases/latest'
    }finally{
      if(btn)btn.disabled=false
    }
  }
  const checkBtn=document.querySelector('[data-check-update]')
  if(checkBtn)checkBtn.onclick=()=>{
    if(desktop)return checkNow()
    try{localStorage.removeItem('wfUpdateCheck')}catch{}
    bar.hidden=false
    text.textContent='正在检查新版本…'
    link.hidden=true
    releaseCheck()
  }
  if(now)now.onclick=async()=>{
    now.disabled=true;now.textContent='更新中…'
    try{
      const d=await (await fetch('/update/apply',{cache:'no-store'})).json()
      if(!d||!d.ok)throw Error(d&&d.error||'更新失败')
      if(!d.count){idle('已经是最新版本 v'+((d.current)||ver));return}
      text.textContent=`已更新 ${d.count} 个文件（${Math.max(1,Math.round(d.bytes/1024))} KB），正在刷新…`
      setTimeout(()=>location.reload(),800)
    }catch(e){
      text.textContent='增量更新失败：'+(e&&e.message||'网络不可用')+'，可点「下载」装完整版'
      now.hidden=true
    }
  }
  if(close)close.onclick=()=>{
    bar.hidden=true
    try{localStorage.wfSkipUpdate=(text.textContent.match(/v[\d.]+/)||[''])[0].slice(1)}catch{}
  }
  const releaseCheck=()=>{
    let cached=null
    try{cached=JSON.parse(localStorage.wfUpdateCheck||'null')}catch{}
    if(cached&&Date.now()-cached.at<21600000)return show(cached)
    fetch('https://api.github.com/repos/PHF1156082161/WarframeLab/releases/latest',{headers:{Accept:'application/vnd.github+json'},cache:'no-store'})
      .then(r=>r.ok?r.json():null)
      .then(d=>{
        if(!d||!d.tag_name)return
        const info={tag:String(d.tag_name).replace(/^v/,''),url:d.html_url,at:Date.now()}
        try{localStorage.wfUpdateCheck=JSON.stringify(info)}catch{}
        show(info)
      }).catch(()=>{})
  }
  if(desktop)fetch('/update/check',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{if(!showPatch(d))releaseCheck()}).catch(releaseCheck)
  else releaseCheck()
})()
// 内置浏览器：点站外链接（Wiki、Warframe.market 等）在应用内开分页，不用另开浏览器；
// 分页关掉就把 webview 整个人去掉，不点链接时这块功能完全不运行
;(function(){
  if(document.documentElement.dataset.desktop!=='1')return
  const tabs=[]
  let active=null,root=null,views=null,tabbar=null,urlbox=null
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  function build(){
    if(root)return
    root=document.createElement('div')
    root.id='wb'
    root.hidden=true
    root.innerHTML=`<div class="wbbar"><div class="wbtabs"></div><div class="wbacts"><button data-wb="back" title="后退">←</button><button data-wb="fwd" title="前进">→</button><button data-wb="reload" title="刷新">⟳</button><span class="wburl"></span><button class="soft" data-wb="ext">在浏览器打开</button><button data-wb="close" title="关闭分页">×</button></div></div><div class="wbviews"></div>`
    document.body.append(root)
    views=root.querySelector('.wbviews');tabbar=root.querySelector('.wbtabs');urlbox=root.querySelector('.wburl')
    root.addEventListener('click',e=>{
      const b=e.target.closest('[data-wb]')
      if(!b)return
      const v=active&&active.view,act=b.dataset.wb
      if(act==='back'){v&&v.canGoBack()&&v.goBack()}
      else if(act==='fwd'){v&&v.canGoForward()&&v.goForward()}
      else if(act==='reload'){v&&v.reload()}
      else if(act==='ext'){v&&window.open(v.getURL(),'_blank')}
      else if(act==='close')closeTab(active)
    })
  }
  function paint(){
    if(!root)return
    tabbar.innerHTML=tabs.map((t,i)=>`<button class="wbtab ${t===active?'on':''}" data-i="${i}" title="${esc(t.url)}"><span>${esc(t.title||t.url)}</span><i data-x="${i}">×</i></button>`).join('')
    tabbar.querySelectorAll('.wbtab').forEach(b=>{
      b.onclick=e=>{
        if(e.target.dataset.x!=null){closeTab(tabs[+e.target.dataset.x]);return}
        pick(tabs[+b.dataset.i])
      }
    })
    if(active){urlbox.textContent=active.url||'';urlbox.title=active.url||''}
    root.hidden=tabs.length===0
  }
  function pick(t){
    active=t
    for(const x of tabs)x.view.style.display=x===t?'flex':'none'
    paint()
  }
  function openTab(url){
    if(!/^https?:/i.test(url))return
    build()
    const same=tabs.find(t=>t.url===url)
    if(same)return pick(same)
    const view=document.createElement('webview')
    view.className='wbview'
    view.setAttribute('partition','persist:wfweb')
    views.append(view)
    // 外壳没开 webviewTag 时这个元素不会被升级，退回系统浏览器
    if(typeof view.getWebContentsId!=='function'){
      view.remove()
      paint()
      window.open(url,'_blank')
      return
    }
    view.setAttribute('src',url)
    const tab={view,url,title:''}
    const setUrl=u=>{tab.url=u;if(tab===active)paint()}
    view.addEventListener('page-title-updated',e=>{tab.title=e.title;paint()})
    view.addEventListener('did-navigate',e=>setUrl(e.url))
    view.addEventListener('did-navigate-in-page',e=>setUrl(e.url))
    view.addEventListener('did-fail-load',e=>{if(e.errorCode!==-3){tab.title='打不开页面';paint()}})
    tabs.push(tab)
    pick(tab)
  }
  function closeTab(t){
    if(!t)return
    const i=tabs.indexOf(t)
    if(i<0)return
    tabs.splice(i,1)
    t.view.remove()
    active=tabs[Math.min(i,tabs.length-1)]||null
    if(active)for(const x of tabs)x.view.style.display=x===active?'flex':'none'
    paint()
  }
  // 站内链接（127.0.0.1）照旧走页面跳转，其余 http(s) 一律进内置分页
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button!==0)return
    const a=e.target.closest('a[href]')
    if(!a)return
    const href=a.href
    if(!/^https?:/i.test(href))return
    if(href.startsWith(location.origin+'/')||href===location.origin||href===location.origin+'/')return
    e.preventDefault()
    e.stopPropagation()
    openTab(href)
  },true)
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&root&&!root.hidden&&active){e.preventDefault();e.stopPropagation();closeTab(active)}
  },true)
})()

