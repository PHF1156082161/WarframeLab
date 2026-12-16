// Shared browser and server validation. The directory contains no WFSim scores.
// 同伴、守护的官方中文名（依据 Warframe 简中支持页与市场印记名），别名里保留英文和常见叫法方便搜索
const NAME_ZH={
  'Adarza Kavat':['镜像型库娃','阿达尔扎 库娃'],'Smeeta Kavat':['笑面型库娃','思美塔 库娃'],'Vasca Kavat':['噬血型库娃','瓦斯卡 库娃'],
  'Chesa Kubrow':['寻猎型库狛','切萨 库狛'],'Huras Kubrow':['匿踪型库狛','胡拉兹 库狛'],'Raksa Kubrow':['防护型库狛','拉克萨 库狛'],
  'Sahasa Kubrow':['突击型库狛','萨哈萨 库狛'],'Sunika Kubrow':['猎杀型库狛','苏尼卡 库狛'],'Helminth Charger':['Helminth 疾冲者','寄生疾冲者'],
  'Crescent Vulpaphyla':['月刃狐帕菲拉','新月 狐帕菲拉'],'Panzer Vulpaphyla':['铁甲狐帕菲拉','装甲 狐帕菲拉'],'Sly Vulpaphyla':['狡黠狐帕菲拉','狡猾 狐帕菲拉'],
  'Medjay Predasite':['守卫扑猎达赛','玛德杰 扑猎达赛'],'Vizier Predasite':['宰相扑猎达赛','维齐尔 扑猎达赛'],'Pharaoh Predasite':['法老扑猎达赛'],
  'Carrier':['搬运者'],'Dethcube':['死亡魔方'],'Diriga':['电气浮囊','迪里加','迪瑞迦'],'Djinn':['引灵','灯神'],
  'Helios':['赫利俄斯'],'Nautilus':['鹦鹉螺'],'Oxylus':['奥克绪罗斯'],'Shade':['阴影'],'Taxon':['塔克桑','塔克森'],'Wyrm':['蛟龙'],
  'Sentinel':['守护'],'Moa':['恐鸟'],'Hound':['猎犬'],'Prototype MOA':['原型恐鸟'],'Prototype Hound':['原型猎犬'],'Laika':['莱卡','猎犬 莱卡']
}
const zhName=en=>{
  if(NAME_ZH[en])return NAME_ZH[en]
  // 野兽爪：按所属同伴的中文名加「利爪」
  const claw=en.match(/^(.+?) Claws$/)
  if(claw)return [(NAME_ZH[claw[1]]?NAME_ZH[claw[1]][0]:claw[1])+' 利爪',en]
  return null
}
for(const e of arsenal){
  const zh=zhName(e.english)
  if(!zh)continue
  e.title=zh[0]
  e.alias=[e.english,...zh.slice(1)].join(' ')
}
const equipIndex=new Map(arsenal.map(e=>[e.id,e]))
for(const [k,[cn,en,rank,p,cost,kind,exilus,desc,img,unlisted,family]] of Object.entries(moreMods)){
  if(!items[k])items[k]=[cn,en,rank]
  modDB[k]={p,cost,kind,exilus,desc,img,unlisted,family}
}
items.own_riven=['自定义紫卡','Riven',8]
modDB.own_riven={cost:18,p:'madurai',kind:'Riven',unlisted:true,desc:'满级裂罅 MOD'}
const axes=[
  [['standard_single_target','标准单体'],['standard_multi_target','标准群体'],['demolisher','爆破使'],['heavy_gunner','重型机枪手']],
  [['','钢铁9999'],['icebind1000','1000 级 Icebind'],['archimedea500','Lv.500 Archimedea'],['sp200','钢铁200']],
  [['','100% 瞄准弱点'],['aimed_half','50% 瞄准弱点'],['aimed_body','0% 瞄准弱点']]
]
const rulerKeys=new Map()
for(const a of axes[0])for(const b of axes[1])for(const c of axes[2])rulerKeys.set([a[0],b[0],c[0]].filter(Boolean).join('__'),[a[1],b[1],c[1],'标准条件'].join(' · '))
const defaultRule='standard_multi_target__icebind1000__aimed_half'
function rivenType(b){
  if(b.category===4)return 3
  if(b.category===3)return 4
  if(b.category===2)return 2
  return b.type==='Shotgun'?1:0
}
function hasRiven(b){return !!b.category&&b.category!==5&&b.group!=='Exalted'&&b.type!=='Beast Claws'&&Object.hasOwn(weapons,b.key)}
function rivenRange(b,i,mode,neg){
  if(!Number.isInteger(i)||!stats[i]||!Object.hasOwn(layouts,mode))return null
  if(b.group==='Sentinel'&&[13,16,17,37].includes(i))return null
  return bounds(i,rivenType(b),mode,neg)
}
function checkRiven(b,r){
  if(!hasRiven(b)||!r||!Object.hasOwn(layouts,r.mode)||!['madurai','vazarin','naramon'].includes(r.pol)||!Array.isArray(r.lines)||r.lines.length!==Number(r.mode[0])+Number(r.mode[2]))throw Error('请检查紫卡组合与极性')
  const ids=new Set()
  const lines=r.lines.map(({i,v},j)=>{
    if(ids.has(i))throw Error('紫卡不能包含重复词条')
    ids.add(i)
    const range=rivenRange(b,i,r.mode,j>=+r.mode[0])
    if(!range||!Number.isFinite(v)||v<Math.min(...range.pair)||v>Math.max(...range.pair))throw Error('第 '+(j+1)+' 条数值不在满级范围内')
    return {i,v}
  })
  if(lines.filter(l=>l.i>=spliceStart).length>1)throw Error('每张紫卡最多选择一个融合词条')
  return {mode:r.mode,pol:r.pol,lines}
}
const stanceTypes={'Two Handed Nikana':'Two-Handed Nikana',Sword:'Swords',Staff:'Staves',Hammer:'Hammers',Scythe:'Scythes',Tonfa:'Tonfas',Nikana:'Nikanas',Glaive:'Glaives',Fist:'Fists',Polearm:'Polearms',Rapier:'Rapiers',Whip:'Whips',Warfan:'Warfans',Machete:'Machetes',Dagger:'Daggers','Beast Claws':'Claws'}
function usable(b,n,k){
  if(!k)return true
  if(k==='own_riven')return n<8&&hasRiven(b)
  if(!Object.hasOwn(modDB,k))return false
  const m=modDB[k],type=m.kind,c=b.category,exact=type.toLowerCase().replaceAll(' ','_')
  if(c===5)return n<10&&(type==='COMPANION'||type===b.type||[b.key,b.id].includes(exact)||type==='ROBOTIC'&&['Sentinel','Moa','Hound'].includes(b.type))
  if(n===8)return c===0?type==='AURA':c===3&&type===(stanceTypes[b.type]||b.type)&&m.cost<0&&(b.type==='Beast Claws'?m.family==='Posture Mod':m.family!=='Posture Mod')
  if(n>=10)return (n===10||c===0)&&c!==4&&b.group!=='Sentinel'&&(type===['Warframe Arcane','Primary Arcane','Secondary Arcane','Melee Arcane'][c]||type===b.type+' Arcane')
  if(!m.p||m.cost<0||(n===9&&!m.exilus))return false
  if(c===0)return type==='WARFRAME'||[b.key,b.id].includes(exact)
  if(c===4)return type==='Archgun'
  if(b.type==='Beast Claws')return type==='Claws'&&m.family==='Companion Mod'
  if([b.key,b.id].includes(exact)||type===b.type)return true
  if(c===1)return type==='PRIMARY'||(b.type==='Shotgun'?type==='Shotgun':type==='Rifle'||type==='Assault Rifle'&&!['Bow','Sniper'].includes(b.type))
  if(c===2)return type==='Pistol'||type==='Thrown'&&b.type==='Thrown'
  return type==='Melee'||type==='Thrown Melee'&&b.type==='Glaive'
}
const localArt=new Set(builds.map(b=>b.id))
for(const b of builds){
 const e=equipIndex.get(b.id)
 Object.assign(b,{group:e.group,type:e.type,sim:e.sim,route:e.route})
}
function baseline(e){
  let b={...e,alias:e.alias||'',baseline:true,theme:'通用起步',special:'',support:'',extra:[],tags:['通用参考'],slots:[],note:''}
  const crit=e.cc>=.18||e.type==='Bow',melee=e.category===3
  function apply(theme,slots,note){
    b.theme=theme;b.slots=slots.split(' ');b.note=note
  }
  const core='按装备类别和基础面板生成，非 WFSim 排名。特殊机制、极化和专属强化请在游戏中核对。'
  if(!e.category){
    if(e.key==='hildryn')apply('护盾与强度','primed_redirection intensify transient_fortitude stretch augur_reach primed_continuity adaptation rolling_guard','消耗护盾施法，强化护盾容量与回复窗口。')
    else if(e.key==='lavos')apply('范围与持续','vitality steel_fiber intensify transient_fortitude stretch augur_reach primed_continuity adaptation','以技能冷却为核心，省去常规回蓝槽。')
    else if(['rhino','chroma','inaros','nidus','valkyr','grendel','kullervo','qorvex'].includes(e.key)||e.shield===0)apply('生命与护甲','vitality steel_fiber adaptation intensify primed_continuity streamline stretch equilibrium','优先提高生命、护甲与抗性，按技能需求调整强度。')
    else if(['volt','mag','nova','ember','banshee','frost','vauban','nyx','khora','oberon','zephyr','saryn','hydroid'].includes(e.key))apply('范围控制',sets.radius,'覆盖群体时留意过度延展的强度代价，按需要降级。')
    else apply('技能均衡','intensify stretch primed_continuity primed_flow streamline rolling_guard augur_secrets equilibrium','保留技能强度、持续与范围，按技能消耗更换回能方式。')
    b.special='power_drift';b.support='corrosive_projection';b.extra=['molt_augmented','arcane_energize']
  }else if(e.category===5){
    apply('同伴续航','primed_animal_instinct enhanced_vitality calculated_redirection metal_fiber synth_deconstruct synth_fiber momentous_bond tenacious_bond','保留最后两格安装同伴专属指令。坚韧连结的增益需额外满足暴击条件。')
  }else if(e.type==='Beast Claws'){
    apply('兽爪元素','maul bite hunter_synergy frost_jaw venom_teeth bell_ringer cull_the_weak bloodthirst','冰毒组成病毒，依靠同伴连击维持压力。')
  }else if(e.category===4){
    apply('重械双暴','primed_rubedo_lined_barrel dual_rounds parallax_scope hollowed_bullets primed_venomous_clip polar_magazine automatic_trigger critical_focus','冰毒组合病毒，瞄准时利用暴击加成。')
  }else if(melee){
    if(e.type==='Glaive')apply('投掷引爆',sets.throw,'以蓄力投掷和手动引爆为主。')
    else if(e.type==='Gunblade')apply('枪刃重击','primed_pressure_point galvanized_steel organ_shatter corrupt_charge killing_blow primed_fever_strike gladiator_might shocking_touch','使用起始连击支撑重击爆发。')
    else if(e.group==='Exalted')apply('显赫近战','primed_pressure_point fury organ_shatter primed_reach virulent_scourge vicious_frost gladiator_might true_steel','结合战甲技能强度调整，先核对显赫武器可用槽。')
    else apply('连击轻击',sets.melee,'先叠连击，再以触发和暴击增益维持输出。')
    if(e.group==='Melee'){b.special=e.type==='Glaive'?'whirlwind':'dispatch_overdrive';b.extra=['melee_exposure']}
  }else if(e.category===2){
    apply(crit?'副武器双暴':'副武器触发',crit?sets.pistol:'galvanized_diffusion galvanized_shot hornet_strike pistol_elementalist lethal_torrent pistol_pestilence frostbite primed_heated_charge','先装毒和冰，最后加火焰，避免改变组合顺序。')
    b.special='steady_hands'
  }else if(e.type==='Shotgun'){
    apply(crit?'霰弹双暴':'霰弹触发',crit?sets.shotgun:'galvanized_hell galvanized_savvy primed_point_blank shotgun_elementalist toxic_barrage frigid_blast shotgun_barrage blaze','针对多弹片命中，先铺异常再叠加直接伤害。')
    b.special='galvanized_acceleration'
  }else{
    apply(crit?'暴击切割':'病毒火焰',crit?sets.rifle:'galvanized_chamber galvanized_aptitude serration rifle_elementalist malignant_force rime_rounds thermite_rounds vile_acceleration',crit?'暴击触发切割，弓类如需控制蓄力节奏可降低射速。':'以多重和触发为主，范围攻击占比高时可替换直击加成。')
    b.special='vigilante_supplies'
  }
  if(melee)b.support=Object.keys(modDB).find(k=>usable(b,8,k))||''
  if(['Primary','Secondary'].includes(e.group))b.extra=[e.category===1?'primary_merciless':'secondary_merciless']
  if(['Exalted','Sentinel'].includes(e.group)){b.special='';b.extra=[];if(e.type!=='Beast Claws')b.support=''}
  b.note+=' '+core
  return b
}
for(const e of arsenal)if(!localArt.has(e.id))builds.push(baseline(e))
const guideCount=builds.length
const templates=new Map(builds.map(b=>[b.id,b]))
function sanitizePlan(data){
  if(!data||!templates.has(data.id)||!Array.isArray(data.slots)||data.slots.length!==8||!Array.isArray(data.extra)||data.extra.length>2)throw Error('装备或槽位不支持')
  const doc={...templates.get(data.id),baseline:false,slots:data.slots.slice(),special:data.special||'',support:data.support||'',extra:data.extra.slice(),theme:String(data.theme||'自定义配卡').trim().slice(0,40),note:String(data.note||'').slice(0,1600),author:String(data.author||'本地玩家').slice(0,24),tags:['个人配卡'],uid:data.uid,version:1,rule:data.rule||defaultRule}
  if(!doc.theme||typeof doc.uid!=='string'||!/^[a-z0-9-]{36}$/.test(doc.uid)||positions(doc).some(s=>typeof s!=='string')||!rulerKeys.has(doc.rule))throw Error('方案字段无效')
  delete doc.riven;delete doc.rank
  if(doc.slots.includes('own_riven'))doc.riven=checkRiven(doc,data.riven)
  validatePlan(doc)
  return doc
}

