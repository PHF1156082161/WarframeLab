// Rank 8 bases. Columns follow the Wiki table. p / n mark one-sided attributes.
const types=['步枪','霰弹枪','手枪','Arch 枪械','近战']
const stats=[
 ['暴击几率',[149.994,90,149.994,99.9,180]],
 ['暴击伤害',[119.997,90,90,80.1,90]],
 ['多重射击',[90,119.7,119.7,60.3]],
 ['伤害',[164.9997,164.7,219.6,99.9,164.7],'%','p'],
 ['射速',[60.03,90,74.7,60.03,54.9]],
 ['触发几率',[90,90,90,60.3,90]],
 ['触发时间',[99.99,99.99,99.99,99.99,99.99]],
 ...['毒素','冰冻','火焰','电击'].map(s=>[s+'伤害',[90,90,90,119.7,90],'%','p']),
 ['弹匣容量',[49.995,49.995,49.995,60.3]],
 ['装填速度',[49.995,49.995,49.995,99.9]],
 ['弹药上限',[49.95,90,90,99.9]],
 ['投射物速度',[90,90,90]],
 ['穿透',[2.7,2.7,2.7,2.7],'m','p'],
 ['后坐力',[-90,-90,-90,-90]],
 ['变焦',[59.994,41.994,80.1,59.994]],
 ['攻击范围',[,,,,1.9422],'m'],
 ['初始连击',[,,,,24.5016],'','p'],
 ['连击持续时间',[,,,,8.1],'s'],
 ['重击效率',[,,,,73.44]],
 ['额外连击几率',[,,,,58.77],'%','p'],
 ['获得连击几率',[,,,,104.85],'%','n'],
 ['滑行攻击暴击率',[,,,,120.006]],
 ['处决伤害',[,,,,119.7]],
 ...['Grineer','Corpus','Infested'].map(s=>['对 '+s+' 伤害',[.45,.45,.45,.45,.45],'×']),
 ...['冲击','穿刺','切割'].map((s,i)=>[s+'伤害 *',Array(3).fill(i===1?119.97:119.997).concat(90,119.7)])
]
const layouts={'3+1':[.9375,-.75],'2+1':[1.2375,-.495],'3+0':[.75,0],'2+0':[.99,0]}
function bounds(i,t,mode,neg=false){
  let [,base,unit='%',side]=stats[i], factor=layouts[mode][+neg]
  if(!factor||!base[t]||side===(neg?'p':'n'))return null
  const mean=base[t]*factor*1.2
  const faction=unit==='×'
  const pair=[.9,1.1].map(n=>+(mean*n+(faction?1:0)).toFixed(faction?2:1))
  const format=n=>faction?'×'+n.toFixed(2):(n>0?'+':'')+n.toFixed(1)+unit
  return {pair,unit,label:pair.map(format).join(' ~ ')}
}
function advice(key){
  const [,,t,g,cc,sc]=weapons[key]
  const melee=t===4
  let good=melee?[1,18,4]:[2,1,0],bad=melee?24:17
  let note=melee?'轻击连击优先覆盖范围和攻速，暴伤配合急进猛突。只在不打滑砍时接受负滑暴。':'双暴路线优先多重与暴伤。已有稳定暴击时可把暴率换成元素或射速，习惯开镜时慎选负变焦。'
  if(!melee&&cc<17&&sc>cc){good=[2,5,4];note='基础面板更偏触发。多重与射速提高触发频率，注意弹药消耗。元素也可用于节省槽位。'}
  if(['torid','burston','boar','strun','dual_toxocyst','lex','furis','latron'].includes(key)){
    good=[1,2,0];note='按灵化暴击路线推荐。先补暴伤与多重，已有高暴率可换射速或元素。变焦减少通常不影响近身清群。'
  }
  if(['glaive','xoris','redeemer','cerata','corufell','harmony','stropha'].includes(key)){
    good=[1,0,19];note='重击爆发优先双暴与初始连击。已有稳定起始倍率时可改近战伤害。避免负暴击或负暴伤。'
  }
  if(['laetum','phenmor','felarx'].includes(key)){
    good=[2,4,3];bad=0;note='仅适合选择非暴击伤害进化的配置。负暴率能提高非暴击占比，走暴击路线时请避开此负面。'
  }
  if(key==='akarius'){good=[2,1,3];note='按阿利乌双枪 Prime 范围清场推荐，优先兼顾弹药续航和多重射击。普通版暴率较低，可用伤害替换暴伤。'}
  if(key==='ocucor'){good=[1,2,4];note='搭配 Sentient 涌现，叠层后优先暴伤和多重，射速需兼顾弹药回复。'}
  if(key==='epitaph'){good=[2,5,4];note='按未蓄力铺异常推荐。单发蓄力输出可改多重、暴伤、暴率。'}
  if(['nataruk','rubico','kuva_bramma','vectis'].includes(key)){good=[2,1,0];note='开镜精准或蓄力流优先双暴和多重。负变焦会改变瞄准手感，弓类射速也会影响蓄力节奏。'}
  if(g==='sentinel'&&!melee){bad=28;note='按同伴武器类别推荐。不针对 Infested 时可考虑对应负派系，注意它仍会降低对该阵营的伤害。'}
  return {good,bad,note}
}

// U44.1 满级融合基值及原料。先保留 32 项普通词条的下标，便于共用估算逻辑。
const spliceStart=stats.length
const splices=[
 ['弹药效率',[45,45,45,45],[[11,12],[16,13]]],
 ['病毒伤害',Array(5).fill(90),[[7,8]]],
 ['异常状态伤害',Array(5).fill(90),[[3,5]]],
 ['弱点伤害',[225,225,225,225],[[3,17],[3,2]]],
 ['弱点暴击几率',[247.5,247.5,247.5,247.5],[[0,17],[0,2]]],
 ['收起时每秒装填',[90,90,90],[[13,12],[13,11]]],
 ['重击伤害',[,,,,119.7],[[21,22]]],
 ['重击准备速度',[,,,,119.7],[[21,20]]],
 ['招架角度',[,,,,81],[[4,18]]],
 ['震地攻击伤害',[,,,,119.7],[[3,4]]],
 ['毒气伤害',Array(5).fill(90),[[7,9]]],
 ['腐蚀伤害',Array(5).fill(90),[[7,10]]],
 ['辐射伤害',Array(5).fill(90),[[9,10]]],
 ['爆炸伤害',Array(5).fill(90),[[9,8]]],
 ['磁力伤害',Array(5).fill(90),[[10,8]]],
 ['对奥罗金伤害',Array(5).fill(.45),[[27,26]],'×'],
 ['对科腐者伤害',Array(5).fill(.45),[[27,28]],'×'],
 ['对炽蛇军伤害',Array(5).fill(.45),[[28,26]],'×']
]
for(const [name,bases,,unit='%'] of splices)stats.push([name,bases,unit,'p'])
function ingredients(i,type,group){
  return splices[i-spliceStart][2].filter(pair=>pair.every(k=>stats[k][1][type]&&!(group==='sentinel'&&[13,16,17].includes(k))))
}
const elementNote={
 33:'病毒：冰冻＋毒素。直伤路线通用，配合切割或处决叠层，单体收益最高。',
 42:'毒气：毒素＋火焰。触发流的群体持续伤害，霰弹枪与范围武器叠层更快。',
 43:'腐蚀：毒素＋电击。剥甲打 Grineer 厚甲单位，长线任务更稳。',
 44:'辐射：火焰＋电击。针对高血量单体与 Corpus 精英，附带混乱控制。',
 45:'爆炸：火焰＋冰冻。仲裁与清群路线常用，靠多重与范围攻击叠爆炸伤害。',
 46:'磁力：冰冻＋电击。专打 Corpus 护盾与罩子。'
}
const spliceWhy={
 45:'霰弹枪的仲裁与清群路线多用爆炸，配合多重与范围叠爆炸伤害。打单体直伤可换病毒，纯触发流可换毒气。',
 42:'当前面板更偏触发，毒气的群体持续伤害更划算。需要剥甲打厚甲时改腐蚀。',
 43:'面板偏触发且目标常有厚甲，先用腐蚀剥甲。清群可改毒气或爆炸。',
 33:'面板偏直伤或暴击，病毒配合切割、处决叠层收益最高。打厚甲可改腐蚀。',
 38:'重击流以重击伤害为第一优先，融合比补通用元素收益更高。',
 35:'经常命中弱点时，弱点伤害的收益高于通用复合元素。',
 34:'只负责铺异常时，异常状态伤害更贴合这把武器的定位。',
 44:'目标多为高血量单体或 Corpus 精英时，辐射兼顾伤害与控制。',
 46:'主要在 Corpus 任务里打罩子与护盾时选磁力。'
}
function spliceOptions(key,style){
  const [,,t,g,cc,sc]=weapons[key]
  let list
  if(t===4)list=style==='heavy'?[38,33,43,34]:[33,43,34,42]
  else if(t===1)list=[45,42,33,34]
  else if(style==='status'||(style==='auto'&&sc>=25&&sc>cc))list=[42,43,33,34]
  else if(cc>=20&&cc>=sc)list=[33,43,42]
  else list=[33,45,43]
  if(t!==4&&cc>=25&&style!=='status')list=[...list.slice(0,2),35,...list.slice(2)]
  if(key==='akarius')list=[32,...list]
  const notes={32:'弹药效率：弹匣容量＋装填速度，或后坐力＋弹药上限。按每发子弹有概率不消耗计算，等于把弹匣放大，2 正 1 负时单条数值最高。',38:'重击流：重击效率＋额外连击几率，直接提高重击爆发。',35:'弱点流：基伤＋变焦或基伤＋多重，命中弱点时收益更高。',34:'持续伤害：基伤＋触发几率，适合只负责铺异常的配置。'}
  return [...new Set(list)].map(id=>({id,note:notes[id]||elementNote[id]||''}))
}
function splicePick(key,style){
  const [,,t,g,cc,sc]=weapons[key]
  if(key==='akarius')return [32,'阿利乌双枪以连射清场为主，融合弹药效率换取续航。想要最高弹药效率就选 2 正 1 负：2+1 的单词条数值最高，3+1 会被摊薄，下面可以算等效发数。']
  if(key==='torid'&&style!=='status')return [33,'托里德灵化清群通常需要独立病毒，融合可给其他元素留出卡位；外部已有稳定病毒来源时可改选异常状态伤害。']
  if(style==='heavy'||(style==='auto'&&['redeemer','stropha','corufell','harmony'].includes(key)))return [38,spliceWhy[38]]
  const opts=spliceOptions(key,style),id=opts[0].id
  return [id,spliceWhy[id]||'按当前武器类型与面板给出的通用建议，可按实际配卡切换融合词条。']
}

// 词条编号与 stats 共用。每条路线同时定义正面顺序和负面风险，供分析、识别与编辑共用。
const rollStyles={auto:'默认推荐',crit:'暴击流',status:'触发流',light:'轻击流',heavy:'重击流'}
const rollGuides={
 boar:[
  ['主要模式 · 实弹',[2,3,1,4,7,8,0],[29,30,31,17,16],[11,12,13,27],[2,1,4,0],'多重与基伤接近。减冲击可调整物理权重，需保留冲击触发时慎选。',0],
  ['仲裁 · 实弹',[2,5,45,4,1,3],[29,30,31,17,16,13,12],[11],[2,5,4,6],'爆炸为融合项。备弹和装填有补给或技能支持时才适合作负面。',0],
  ['灵化模式 · 射线',[2,3,1,7,8,4,0],[29,30,31,17,16],[11,12,13,27],[2,1,4,0],'灵化以火焰为基础。物理负面仍影响普通形态充能，负 C 系伤害仅限非目标阵营。',1]
 ],
 torid:[
  ['毒侵 · 直伤与持续伤害',[2,33,7,0,3,1,8]],
  ['病毒火 · 混合输出',[2,7,43,1,0,3,10,9,8]],
  ['腐蚀冰 · 高上限',[2,33,7,43,0,3,1,10,9,8]],
  ['过载 · 依赖战甲配合',[2,33,7,43,0,1,3,10,9,8]],
  ['腐蚀爆炸 · 清图',[2,33,7,43,0,3,1,10,8]]
 ],
 akarius:[
  ['范围清场 · 弹药续航',[32,2,3,1,0,4],[17],[16],[2,1,11,12,13],'保留弹匣和装填。弹药效率可减少换弹频率。'],
  ['外部供弹 · 复合元素',[2,33,1,3,0,5],[17],[16,13],[2,1,11,12],'已有稳定补给时可接受负备弹。']
 ]
}
// 交易偏好与可量化挂牌差额分开。这里只记录有独立依据的系列风险。
const tradeCautions={
 torid:{
  14:'负投射物速度（负弹速）会拖慢普通形态的弹丸，远距离直击充能更难。部分买家会避开这类卡，转手风险高。自用可结合负值幅度和弹速补偿判断。'
 }
}
function rollPlan(key,style='auto',index=0,t=weapons[key][2],group=weapons[key][3]){
 const melee=t===4,pet=group==='sentinel',auto=style==='auto'
 const allowed=(i,n=false)=>!(pet&&[13,16,17].includes(i))&&!!bounds(i,t,'3+1',n)&&(i<spliceStart||ingredients(i,t,group).length>0)
 const def=advice(key)
 const profiles=melee?{
  light:[[1,18,4,0,3,5],'连击轻击优先范围与攻速，留意连击持续时间。'],
  heavy:[[1,0,19,3,38,4],'重击优先双暴，初始连击需结合起始倍率门槛。']
 }:{
  crit:[[2,1,0,3,4,7,8],'暴击输出优先多重与双暴，有外部暴率增益时可补射速。'],
  status:[[2,5,4,7,8,3],'多重与射速增加异常施加频率，避免负触发时间。']
 }
 const [priority,note]=profiles[style]||[def.good,def.note]
 const noncrit=auto&&def.bad===0
 const status=style==='status'||auto&&priority.includes(5)
 const heavy=style==='heavy'||auto&&priority.includes(19)
 const danger=noncrit?[2,4]:melee?(heavy?[1,0]:[1,18,4,20,23]):status?[2,5,4,6]:[2,1,0,4]
 const goodNeg=noncrit?[0,17]:melee?[24]:pet?[28]:[17]
 const okNeg=melee?[25]:pet?[26,27]:key==='torid'?[13,16,11,12]:[16,13]
 const trade=tradeCautions[key]||{}
 const generic=[rollStyles[style],noncrit?[2,4,3,33,5,7]:[...priority,...(melee?[3,0,5]:[3,4,5,7,8])]]
 if(noncrit)generic[0]='灵化 · 非暴击进化'
 const raw=auto&&rollGuides[key]||[generic]
 const routes=raw.map(([label,ids,good=goodNeg,ok=okNeg,fatal=danger,hint=note,attack=0])=>{
   const pos=[...new Set(ids)].filter(i=>allowed(i))
   const used=new Set()
   function groupNeg(list){
     const a=list.filter(i=>allowed(i,true)&&!used.has(i))
     a.forEach(i=>used.add(i))
     return a
   }
   const risk=groupNeg([...Object.keys(trade).map(Number),...fatal]),safe=groupNeg(good),accept=groupNeg(ok)
   return {label,pos,safe,accept,risk,hint,attack}
 })
 const route=routes[index]||routes[0]
 const fusionIds=[...new Set([...route.pos,splicePick(key,style)[0],...spliceOptions(key,style).map(x=>x.id),...stats.keys()])].filter(i=>i>=spliceStart&&allowed(i))
 const negLabel=i=>route.safe.includes(i)?'推荐负':route.risk.includes(i)?'致命负':route.accept.includes(i)?'可接受负':'普通负'
 const all=Array.from(stats.keys())
 const positives=[...new Set([...route.pos,...fusionIds.slice(0,1),...all])].filter(i=>allowed(i))
 const negatives=[...route.safe,...route.accept,...all.filter(i=>allowed(i,true)&&!route.safe.includes(i)&&!route.accept.includes(i)&&!route.risk.includes(i)),...route.risk]
 const rank=i=>route.pos.indexOf(i)+1
 return {key,trade,routes,route,positives,negatives,negLabel,rank,fusionIds}
}
function rollPosition(i,n,v,t,m){
 const range=bounds(i,t,m,!!n)
 if(!range||!Number.isFinite(v))return '待核对'
 const [a,b]=range.pair,x=(v-a)/(b-a)
 return x<0||x>1?'超界':Math.round(100*(n?1-x:x))+'%'
}

