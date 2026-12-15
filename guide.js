// 紫卡报告。面板、路线判断、实测区间与市场样本分别展示。
const routeSelection=new Map(),variantSelection=new Map(),rollPrices=new Map()
function currentPlan(key=weapon,style=styleKey,t=weapons[key][2],group=weapons[key][3]){
 return rollPlan(key,style,routeSelection.get(key+'_'+style),t,group)
}
const rollName=(i,t)=>statName(i,t).replace(' *','').replace(/^伤害$/,'基础伤害')
const negColor={'推荐负':'good','可接受负':'ok','致命负':'risk','普通负':'neutral'}
function rollTag(plan,i,neg){
 const label=neg?plan.negLabel(i):plan.rank(i)?'推荐 #'+plan.rank(i):'普通正'
 return `<b class="roll-tag ${neg?negColor[label]:plan.rank(i)?'rank':'neutral'}">${label}</b>`
}
function rollOption(plan,i,t,neg){
 const tag=neg?plan.negLabel(i):plan.rank(i)?'#'+plan.rank(i):''
 return (tag?tag+' · ':'')+(i>=spliceStart?'融合 · ':'')+rollName(i,t)
}
function rollReport(plan,t,m,values){
 const rows=[],marketNotes=negativeMarketNotes(plan,m)
 for(const [k,value] of Object.entries(values)){
   if(value==='')continue
   const [i,n]=k.split(',').map(Number)
   const range=bounds(i,t,m,!!n)
   if(!range)continue
   const v=Number(value),pos=rollPosition(i,n,v,t,m)
   const label=range.unit==='×'?'×'+v:(v>0?'+':'')+v+range.unit
   rows.push({i,n,pos,html:`<div class="read-line">${rollTag(plan,i,n)}<strong>${rollName(i,t)}${n?marketNotes.get(i)||'':''}</strong><span>${label}</span><span class="${pos==='超界'?'risk':''}">${pos}</span><small>${range.label}</small></div>`})
 }
 if(!rows.length)return ''
 rows.sort((a,b)=>a.n-b.n||(a.n?plan.negatives:plan.positives).indexOf(a.i)-(b.n?plan.negatives:plan.positives).indexOf(b.i))
 const invalid=rows.filter(x=>x.n).length>+m[2]||rows.filter(x=>!x.n).length>+m[0]||
   new Set(rows.map(x=>x.i)).size!==rows.length||rows.filter(x=>x.i>=spliceStart).length>1
 const posCount=rows.filter(x=>!x.n).length
 const hit=rows.filter(x=>!x.n&&plan.rank(x.i)).length
 const risk=rows.filter(x=>x.n&&plan.route.risk.includes(x.i)).map(x=>rollName(x.i,t))
 const cautions=rows.filter(x=>x.n&&plan.trade[x.i]).map(x=>plan.trade[x.i])
 const review=rows.some(x=>x.pos==='超界')
 return `<div class="read-report"><div class="between"><strong>${invalid?'多项对比':'本卡分析'} · ${plan.route.label}</strong><span>${posCount?`命中推荐正面 ${hit} / ${posCount}`:'尚未输入正面词条'}</span></div>
 <div class="read-line read-head"><span>评价</span><span>词条</span><span>实测值</span><span>位置</span><small>满级范围</small></div>
 ${rows.map(x=>x.html).join('')}
 ${invalid?'<small>当前输入超出单卡组合限制，仅供多项对比。</small>':''}
 ${cautions.map(()=>`<div class="risk">转手风险高 · 负弹速会影响托里德普通形态的直击充能，出售前建议优先重洗。</div>`).join('')}
 ${!invalid&&!cautions.length&&risk.length?`<strong class="risk">致命负 · ${risk.join('、')}会削弱本路线的核心效果，建议优先重洗。</strong>`:''}
 <small>${review?'超界项请核对等级、正负和小数点。':''}区间位置越接近 100%，正面越强或负面越轻。风险结合路线和交易偏好判断。</small></div>`
}
const damageNames={impact:'冲击',slash:'切割',puncture:'穿刺',toxin:'毒素',gas:'毒气',heat:'火焰',electricity:'电击',radiation:'辐射',blast:'爆炸',magnetic:'磁力',cold:'冰冻',viral:'病毒',corrosive:'腐蚀',void:'虚空',true:'真实'}
const rollFmt=(v,unit='')=>Number.isFinite(v)?+v.toFixed(2)+unit:'—'
function panelStats(b,t,active){
 const rows=baseModes[b?.id]
 if(!rows)return '<p>该型号暂无分模式基础数据，以下采用系列建议。</p>'
 const parts=[]
 const body=rows.map(([name,cc,cd,sc,rate,pellets,dmg],i)=>{
   const sum=dmg.reduce((a,d)=>a+d[1],0)
   const label=esc(b.id==='torid'&&!i?'普通 · 直击':({'Direct Hit':'直击','Rocket Impact':'火箭直击','Primary Fire':'主要射击','Auto':'自动','Semi':'半自动'})[name]||name)
   const boar=b.key==='boar'
   const count=pellets??(boar||b.id==='torid'?1:null)
   if(sum)parts.push(`<div>${label}　${dmg.map(([k,v])=>esc(damageNames[k]||k)+' '+rollFmt(100*v/sum,'%')).join(' · ')}</div>`)
   return `<tr class="${i===active?'selected-mode':''}"><th>${label}</th><td>${rollFmt(cc,'%')}</td><td>${cd?'×'+rollFmt(cd):'—'}</td><td>${rollFmt(sc,'%')}</td><td>${rollFmt(rate,'/秒')}</td>${t===4?'':`<td>${count??'—'}</td>`}<td>${sum?rollFmt(sum*(boar?count:1)):'—'}</td></tr>`
 }).join('')
 return `<div class="scroll"><table class="rollstats"><thead><tr><th>模式</th><th>暴击率</th><th>暴击倍率</th><th>触发率</th><th>${t===4?'攻速':'射速'}</th>${t===4?'':'<th>弹丸 / 发</th>'}<th>基础伤害 / ${b.key==='boar'?'发':'段'}</th></tr></thead><tbody>${body}</tbody></table></div><div class="dmg-parts">${parts.join('')}</div>`
}
// 只比较裸面板可复算的单项边际变化，不外推敌方抗性或击杀数。
function rollEfficiency(b,t,plan){
 const attack=baseModes[b?.id]?.[plan.route.attack]
 if(!attack)return ''
 const [name,cc,cd,sc,rate]=attack,c=cc/100,crit=1+c*(cd-1)
 const gain=i=>bounds(i,t,mode).pair.reduce((a,b)=>a+b)/200
 const direct=[3,...(t===4?[]:[2]),...(rate>0?[4]:[])].map(i=>[i,gain(i)])
 if(cc>0&&cd>=1)direct.push([0,c*gain(0)*(cd-1)/crit],[1,c*cd*gain(1)/crit])
 const frequency=sc>0?[5,...(t===4?[]:[2]),...(rate>0?[4]:[])].map(i=>[i,gain(i)]):[]
 const list=a=>a.sort((x,y)=>y[1]-x[1]).map(([i,v])=>`<div class="gain"><span>${rollName(i,t)}</span><strong>+${(v*100).toFixed(1)}%</strong></div>`).join('')||'暂无数据'
 return `<div class="between"><h3>输出效率估算</h3><small>${esc(b.title)} · ${esc(name)} · ${mode}</small></div>
 <div class="roll-cols"><div><h4>直伤 / 秒</h4>${list(direct)}</div><div><h4>触发次数 / 秒</h4>${list(frequency)}</div>
 <div ${mode.endsWith('1')?'':'hidden'}><h4 class="good">推荐负面</h4>${plan.route.safe.map(i=>`<p>${rollName(i,t)} · ${({0:'仅非暴击进化',17:'降低瞄准倍率',24:'不用滑砍时',28:'不打该阵营时',29:'减少冲击权重',30:'减少穿刺权重',31:'减少切割权重',16:'增加后坐力',13:'减少备弹',12:'延长换弹'})[i]||'按配装取舍'}</p>`).join('')}</div></div>
 <small>按满级区间中值分别加入单条属性，暴击期望倍率为 1 + 暴率 ×（暴击倍率 − 1）。仅估算连续攻击，不计换弹、进化、其他 MOD、敌人抗性和异常伤害，不能换算为实测击杀数。</small>`
}
function rollHelp(b,t,plan,choices){
 const {routes,route}=plan
 const manual=styleKey==='auto'&&['boar','torid'].includes(weapon)
 const showNeg=mode.endsWith('1')
 const names=ids=>ids.map(i=>`<span>${rollName(i,t)}</span>`).join('、')||'—'
 const card=(r,j)=>`<article class="route-card ${r===route?'picked':''}">
  <div class="between"><h4>${esc(weapons[weapon][0])} · ${r.label}</h4>${routes.length>1?`<button type="button" data-route="${j}" aria-pressed="${r===route}">${r===route?'当前排序':'按此排序'}</button>`:''}</div>
  <div class="route-order"><b>正面词条</b>${r.pos.map((i,k)=>`${k?`<em>${weapon==='boar'&&manual&&j===0&&k===1?'≈':'>'}</em>`:''}<span class="${i>=spliceStart?'fused-name':''}">${rollName(i,t)}${i>=spliceStart?'（融合）':''}</span>`).join('')}</div>
  ${showNeg?`<div class="neg-lines"><div class="good"><b>推荐负</b>${names(r.safe)}</div><div class="ok"><b>可接受负</b>${names(r.accept)}</div><div class="risk"><b>致命负</b>${names(r.risk)}</div></div>`:''}
  <small>${r.hint}</small></article>`
 return `<section class="rollhelp">
 <div class="between"><h2>紫卡洗卡词条推荐</h2><button class="jump-roll">查看词条区间 ↓</button></div>
 <div class="roll-warning">先确认战甲、进化和配装，再选择洗卡路线。${showNeg?'「致命负」表示实战或转手风险高。':'当前组合没有负面词条。'}</div>
 <div class="roll-base"><div class="between"><div class="roll-title">${b?equipmentImage(b):''}<strong>${esc(weapons[weapon][0])}</strong>
 ${choices.length>1?`<select id="baseVariant" aria-label="查看型号面板">${choices.map(x=>`<option value="${x.id}" ${x.id===b?.id?'selected':''}>${esc(x.title)}</option>`).join('')}</select>`:''}</div><small>基础面板 · 未装 MOD · 未计进化加成</small></div>
 ${panelStats(b,t,route.attack)}</div>
 <div class="between"><h3>${manual?'人工洗卡建议':'流派洗卡建议'}</h3><small>${manual?'正面顺序参考 Warframe Rabbit · 负面风险由本站按路线归类':'按武器系列及流派推导'} · 最多一项融合</small></div>
 ${showNeg&&plan.trade[14]?`<div class="trade-alert"><b>致命负 · 交易风险</b> ${plan.trade[14]} ${link('https://www.reddit.com/r/WarframeRiven/comments/1xgmt76/torid_riven_price_check/','玩家讨论')}</div>`:''}
 ${routes.map(card).join('')}
 ${showNeg?`<small>${t===4?'':'后坐力增加属于负面效果。'}负派系仅在不打对应阵营时考虑。</small>`:''}
 <div class="actions">${b?`<button data-build="${originals.indexOf(b)}">查看 ${esc(b.title)} 配卡 ↗</button><button data-rollboard>查看 WFSim 前三用词</button>`:''}</div><div id="rollboard"></div>
 ${rollEfficiency(b,t,plan)}
 <div class="between"><h3>市场挂牌价差</h3><button data-rollmarket>对比 WM 挂单价差</button></div>
 <div id="rollmarket">${cachedPrice(t,plan)}</div></section>`
}
function negativeMarketNotes(plan,m){
 const data=rollPrices.get(plan.key),notes=new Map()
 if(!data||Date.now()-data.at>=300000)return notes
 for(const {id,neg,d,from} of marketBreakdown(data,m).deltas){
   if(!neg||!d)continue
   notes.set(id,`<small class="market-note ${d<0?'risk':'good'}">WM 挂牌 ${d>0?'+':''}${d}p（${d>0?'+':''}${+(100*d/from).toFixed(1)}%）</small>`)
 }
 return notes
}
function cachedPrice(t,plan){
 const data=rollPrices.get(weapon)
 return data&&Date.now()-data.at<300000?priceInfo(data,t,mode,plan):'<small>按需查询 PC 满级紫卡，分别对比正面、负面和折价项。挂牌价差与路线风险分开判断。</small>'
}


function median(vals){
 const a=[...vals].sort((x,y)=>x-y)
 return (a[(a.length-1)>>1]+a[a.length>>1])/2
}
function marketBreakdown(data,m){
 const sample=data.rows.filter(x=>x.mode===m)
 const mapped=sample.map(x=>({...x,tags:x.tags.map(k=>k[0]+trait(k.slice(1)))}))
 const deltas=[]
 for(const key of new Set(mapped.flatMap(x=>x.tags))){
   const id=Number(key.slice(1))
   if(id<0)continue
   const a=[],b=[]
   for(const x of mapped)(x.tags.includes(key)?a:b).push(x.price)
   if(a.length<3||b.length<3)continue
   const from=median(b),to=median(a),neg=key[0]==='-'
   deltas.push({id,neg,count:a.length,to,from,d:to-from})
 }
 return {sample,mapped,deltas}
}
function priceInfo(data,t,m,plan=currentPlan()){
 const {sample,mapped,deltas}=marketBreakdown(data,m)
 const trade=Object.keys(plan.trade).map(Number).filter(()=>m.endsWith('1')).map(i=>{
   const n=mapped.filter(x=>x.tags.includes('-'+i)).length
   const enough=deltas.some(x=>x.id===i&&x.neg)
   return `<p class="risk">致命负 · 负${rollName(i,t)}　含该词条 ${n} 条 / 不含 ${sample.length-n} 条。${enough?'留意连同其他词条一起挂牌造成的偏差。':'样本不足，转手风险依据玩家反馈，暂无可靠折价比例。'}</p>`
 }).join('')
 const list=(label,items,cls='')=>`<div><h4 class="${cls}">${label}</h4>${items.map(({id,neg,count,to,from,d})=>`<div class="price-row"><div class="gain"><span>${neg?'−':'+'}${rollName(id,t)}${id>=spliceStart?'（融合）':''}</span><strong>${d>0?'+':''}${d}p / ${d>0?'+':''}${+(d/from*100).toFixed(1)}%</strong></div><small>${neg?plan.negLabel(id)+' · ':''}有 ${count} 条 ${to}p　无 ${sample.length-count} 条 ${from}p</small></div>`).join('')||'<small>暂无可比较样本</small>'}</div>`
 deltas.sort((a,b)=>b.d-a.d)
 return `<p>WM · PC 满级 ${m} · ${sample.length} 条 · ${new Date(data.at).toLocaleTimeString()}</p>`+trade+
 (deltas.length?`<div class="roll-cols">${list('正面词条',deltas.filter(x=>!x.neg&&x.d>=0))}${m.endsWith('1')?list('负面词条',deltas.filter(x=>x.neg&&x.d>=0),'good'):''}${list('折价项',deltas.filter(x=>x.d<0).reverse(),'risk')}</div>`:'<p>可比较挂单不足，暂不估算价差。</p>')+
 '<small>按一口价升序取前 100 条，再筛满级和组合。两组各至少 3 条，差额为含该词条与不含该词条的挂牌中位数之差，百分比相对后者。样本偏向低价，未控制其他词条，不能视作成交价。</small>'
}

