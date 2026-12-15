const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const HAS_ART=fs.existsSync('assets')&&fs.readdirSync('assets').some(f=>f.startsWith('mod_'))
const ctx = vm.createContext({})
for(const name of ['catalog','builds','riven','roster','rules'])vm.runInContext(fs.readFileSync(name+'.js','utf8'),ctx)
const {items,weapons,builds,bounds,stats,advice,layouts,validatePlan,modDB,splicePick,positions,costFor}=vm.runInContext('({items,weapons,builds,bounds,stats,advice,layouts,validatePlan,modDB,splicePick,positions,costFor})',ctx)
for(const b of builds){
  if(HAS_ART&&!b.baseline)assert(fs.existsSync('assets/'+b.id+'.webp'),b.id)
  assert.equal(b.slots.length,8)
  assert.equal(new Set(b.slots).size,8)
  for(const k of [...b.slots,...b.extra])assert(items[k],k)
  if(!b.baseline&&b.category)assert(weapons[b.key])
}
const {arsenal,templates,rulerKeys,defaultRule,hasRiven,sanitizePlan,rivenRange,usable}=vm.runInContext('({arsenal,templates,rulerKeys,defaultRule,hasRiven,sanitizePlan,rivenRange,usable})',ctx)
assert.equal(arsenal.length,848)
assert.equal(templates.size,arsenal.length)
assert.equal(arsenal.filter(e=>e.category&&e.category!==5).length,686)
assert.equal(rulerKeys.size,48)
assert.equal(rulerKeys.get(defaultRule),'标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件')
assert.equal(stats.length,50)
for(const b of templates.values()){
  if(!hasRiven(b))continue
  const ids=[splicePick(b.key,'auto')[0],...advice(b.key).good.slice(0,2),advice(b.key).bad]
  for(const mode of Object.keys(layouts)){
    const selected=ids.slice(0,+mode[0])
    if(+mode[2])selected.push(ids[3])
    const lines=selected.map((i,j)=>({i,v:rivenRange(b,i,mode,j>=+mode[0]).pair[0]}))
    const plan={...b,slots:['own_riven',...b.slots.slice(1).map(k=>k==='own_riven'?'':k)],uid:require('node:crypto').randomUUID(),riven:{mode,pol:'madurai',lines}}
    assert.equal(sanitizePlan(plan).riven.lines.length,lines.length)
    assert.throws(()=>sanitizePlan({...plan,riven:{...plan.riven,lines:[lines[0],lines[0],...lines.slice(2)]}}))
    assert.throws(()=>sanitizePlan({...plan,riven:{...plan.riven,lines:[{i:lines[0].i,v:99999},...lines.slice(1)]}}))
    assert(!usable(b,9,'own_riven'))
  }
}
assert(!usable(templates.get('wisp_prime'),0,'own_riven'))
for(const b of builds){validatePlan(b);if(b.baseline)continue;if(!b.category){assert(b.special);assert(b.support)}else assert([1,2,3].includes(b.rank))}
for(const [k,m] of Object.entries(modDB)){
 assert(m.desc&&items[k]&&(m.img||!HAS_ART||k==='own_riven'||fs.existsSync('assets/mod_'+k+'.webp')),k)
}
if(HAS_ART)for(const b of builds)for(const k of positions(b))if(k&&k!=='own_riven')assert(fs.existsSync('assets/mod_'+k+'.webp'),k)
assert.equal(builds.slice(0,42).filter(b=>b.rank).length,23)
assert.equal(bounds(splicePick('akarius')[0],2,'3+1').label,'+45.6% ~ +55.7%')
assert.equal(bounds(splicePick('torid')[0],0,'2+1').label,'+120.3% ~ +147.0%')
for(let i=32;i<50;i++)for(let t=0;t<5;t++)assert.equal(bounds(i,t,'2+1',true),null)
assert.equal(bounds(0,0,'3+1').label,'+151.9% ~ +185.6%')
assert.equal(bounds(2,0,'2+1').label,'+120.3% ~ +147.0%')
assert.equal(bounds(2,0,'2+1',true).label,'-48.1% ~ -58.8%')
assert.equal(bounds(16,0,'3+1',true).label,'+72.9% ~ +89.1%')
assert.equal(bounds(7,0,'2+1',true),null)
assert.equal(bounds(2,4,'2+1'),null)
assert.equal(bounds(0,0,'3+0',true),null)
for(const [key,[,,type]] of Object.entries(weapons)){
  const {good,bad}=advice(key)
  for(const i of good)assert(bounds(i,type,'3+1'),key)
  assert(bounds(bad,type,'3+1',true),key)
}
for(let t=0;t<5;t++)for(let i=0;i<stats.length;i++)
  for(const mode of Object.keys(layouts))for(const n of [true,false]){
    const b=bounds(i,t,mode,n)
    if(b)assert(b.pair.every(Number.isFinite)&&b.pair[0]!==b.pair[1],b.label)
  }
console.log('Checked',builds.length,'builds,',arsenal.filter(hasRiven).length,'equipment entries with custom Rivens,',rulerKeys.size,'board filters and',Object.keys(weapons).length,'Riven families')


const {baseModes,noWikiArt}=vm.runInContext('({baseModes,noWikiArt})',ctx)
assert.equal(baseModes.torid[1][1],29)
assert.equal(noWikiArt.size,47)
for(const [k,m] of Object.entries(modDB)){
 if(HAS_ART&&m.p&&k!=='own_riven')assert.equal(fs.existsSync('assets/mod_'+k+'.webp'),!noWikiArt.has(k),k)
}
assert(!HAS_ART||!fs.readdirSync('assets').some(file=>file.startsWith('screen_')))
console.log(HAS_ART?'本地卡图：完整版':'本地卡图：无（轻量版，卡面联网）')

// v1.3 不同入口使用相同的推荐顺序，词条方向和可用范围需与校验器一致。
const {rollPlan,rollPosition}=vm.runInContext('({rollPlan,rollPosition})',ctx)
for(const [key,[,,t]] of Object.entries(weapons)){
 for(const style of t===4?['auto','light','heavy']:['auto','crit','status']){
  const {routes}=rollPlan(key,style)
  for(let j=0;j<routes.length;j++){
   const p=rollPlan(key,style,j)
   assert(p.route.safe.length&&p.route.risk.length&&p.fusionIds.length,key)
   assert.equal(new Set(p.negatives).size,p.negatives.length)
   assert.deepEqual(p.positives.slice(0,p.route.pos.length),p.route.pos)
   for(const i of p.negatives)assert(bounds(i,t,'3+1',true),key)
   for(const i of p.positives)assert(bounds(i,t,'3+1'),key)
  }
 }
}
for(const b of templates.values()){
 if(!hasRiven(b))continue
 const t=vm.runInContext('rivenType',ctx)(b)
 const p=rollPlan(b.key,'auto',0,t,b.group.toLowerCase())
 const pos=p.positives.filter(i=>i<32||i===p.fusionIds[0]).slice(0,3)
 assert.equal(pos.length,3)
 assert(!pos.includes(p.negatives[0]),b.id)
 for(const i of p.positives)assert(rivenRange(b,i,'3+1',false),b.id)
 for(const i of p.negatives)assert(rivenRange(b,i,'3+1',true),b.id)
}
assert.equal(rollPlan('boar').route.pos.join(','),'2,3,1,4,7,8,0')
assert.equal(rollPlan('boar','auto',1).route.pos.join(','),'2,5,45,4,1,3')
assert.equal(rollPlan('boar','auto',2).route.pos.join(','),'2,3,1,7,8,4,0')
assert.equal(rollPlan('boar').negLabel(29),'推荐负')
assert.equal(rollPlan('boar').negLabel(2),'致命负')
assert.equal(rollPlan('laetum').negLabel(0),'推荐负')
assert.equal(rollPlan('laetum','crit').negLabel(0),'致命负')
assert.equal(rollPosition(16,1,72.9,0,'3+1'),'100%')
assert.equal(rollPosition(16,1,89.1,0,'3+1'),'0%')
assert.equal(rollPosition(0,1,-900,0,'3+1'),'超界')
console.log('v1.3 路线排序、正负分类与区间校验通过')


for(const style of ['auto','crit','status']){
 for(const route of rollPlan('torid',style).routes){
  assert(route.risk.includes(14))
  assert(!route.accept.includes(14))
 }
}
assert.notEqual(rollPlan('boar').negLabel(14),'致命负')
