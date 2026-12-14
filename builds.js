// 八个常规槽按从左到右、从上到下的顺序排列。使用市场 slug 直接关联 MOD 订单。
const sets = {
  power:'blind_rage transient_fortitude intensify augur_secrets primed_continuity primed_flow stretch adaptation',
  duration:'narrow_minded primed_continuity augur_message streamline primed_flow intensify stretch adaptation',
  radius:'overextended stretch augur_reach primed_continuity primed_flow streamline intensify rolling_guard',
  rifle:'galvanized_chamber critical_delay vital_sense hunter_munitions malignant_force rime_rounds vile_acceleration serration',
  pistol:'galvanized_diffusion galvanized_shot primed_pistol_gambit primed_target_cracker lethal_torrent pistol_pestilence frostbite primed_heated_charge',
  shotgun:'galvanized_hell galvanized_savvy critical_deceleration primed_ravage toxic_barrage frigid_blast shotgun_barrage hunter_munitions',
  melee:'condition_overload blood_rush weeping_wounds organ_shatter primed_reach berserker_fury virulent_scourge vicious_frost',
  throw:'primed_pressure_point galvanized_steel organ_shatter corrupt_charge killing_blow volatile_quick_return gladiator_might power_throw'
}
const builds=[]
function build(id,alias,theme,tags,mods,note,arcane){
  const key=id.replace(/_prime$/,'')
  const w=weapons[key], category=w?({primary:1,secondary:2,melee:3})[w[3]]:0
  const title=(items[id+'_set']||w)[0].replace(' 一套','')
  const english=(items[id+'_set']||w)[1].replace(/ Set$/,'')
  const [base,...changes]=mods.split('|')
  const slots=(sets[base]||base).split(' ')
  changes.forEach(pair=>{let [n,slug]=pair.split(':');slots[+n-1]=slug})
  const extra=arcane??['molt_augmented arcane_energize','primary_merciless','secondary_merciless',''][category]
  builds.push({id,key,alias,title,english,theme,tags:tags.split(' '),category,slots,note,extra:extra.split(' ').filter(Boolean)})
}
build('wisp_prime','花甲 花妈 幽魂','高强储能池','团队增益 生存','power|8:fused_reservoir','用融合储能池一次放出三种花。蜕化·升腾叠满后在新位置重放，刷新增益强度。防御清怪时可单放生命和急速，避免电花控住远处的敌人。')
build('torid','托里德 毒榴弹 毒瘤','灵化暴击流','钢铁之路 病毒切割','rifle|5:primed_cryo_rounds|6:galvanized_aptitude','需要灵化转化器。普通形态直击充能，切换后用连锁光束扫群。低温与自带毒素组合为病毒，猎人战备补切割。没有叠层时保留膛线。')
build('mesa_prime','女枪 枪妹','和平使者','技能输出 歼灭','duration|3:fleeting_expertise|6:transient_fortitude|7:augur_secrets','弹指瞬技先用 4 级，结合简化和持续时间控制四技能耗能。保持三技能减伤，瞄准圈收窄后重新开启四技能。监察者手枪需要单独配卡。')
build('glaive_prime','战刃P 飞盘 飞饼','蓄力引爆流','重击 切割','throw','蓄力投掷后在目标附近按重击引爆，利用强制切割。连续投掷可叠加强力投掷，单次投掷可把末槽换为派系卡。')
build('volt_prime','电男 伏特','大范围放电','群体控制 回盾','radius|6:capacitance|7:transient_fortitude','在人群密集处释放四技能，电容把伤害转为护盾。过度延展可以降级以平衡强度，能量紧张可换回简化。')
build('nataruk','太始弓 新战弓','完美射击','暴击 病毒切割','rifle|7:speed_trigger','在蓄力条的完美区间释放。若窗口过短，把灵敏扳机换为私法军备。利用无限弹药和穿透覆盖狭长通道。')
build('laetum','奏凯 天使手枪','灵化非暴击','灵化 辐射','pistol|3:hornet_strike|4:anemic_agility|6:convulsion|7:primed_heated_charge|8:pistol_elementalist','进化选择非暴击触发额外伤害的路线，避免额外暴击增益。普通形态瞄准头部充能，电与火组成辐射。')
build('saryn_prime','毒妈 毒女','孢子扩散','范围输出 生存','radius|6:regenerative_molt|7:transient_fortitude','先挂孢子，再开毒性鞭笞攻击带孢子的敌人。用蜕化再生回复，敌人稀疏时注意补种。')
build('revenant_prime','夜灵甲 吸血鬼','催眠护盾','高强度 团队生存','power|7:mesmer_shield|8:rolling_guard','二技能按强度提供抵挡次数，催眠护盾可惠及范围内队友。观察剩余层数，用翻滚防护覆盖重施动作。')
build('acceltra_prime','迅发电浆炮 高斯枪','火箭清场','范围输出 病毒切割','rifle|7:primed_firestorm','与目标拉开距离保证引爆。烈焰风暴扩大爆炸范围，跑动中换弹，缺弹时另在特殊功能槽使用步枪弹药转换。')
build('nikana_prime','侍刃P 太刀','连击轻击流','连击 病毒切割','melee','持续轻击叠连击倍率。双 60 元素卡可降级以保留切割权重，连击难维持时用漂移接触换一张元素卡。')
build('epitaph_prime','葬铭P','异常铺垫','辅助 病毒火焰','pistol|3:primed_fulmination|4:scorch|8:pistol_elementalist','用未蓄力范围攻击快速铺异常，再换异况超量近战收割。先装毒与冰，再装火，保持病毒加火焰。')
build('gauss_prime','高斯 跑男','赤限奔流','高持续 速刷','duration|6:energy_nexus','保持赤限与动能镀层，移动并用一技能充能。这套牺牲部分范围，侧重武器攻速与射速增益。')
build('cedo_prime','塞多P','多异常直击','触发 病毒切割','shotgun','先发射回旋刃挂多种异常，再用主射击吃直击加成。对暴击不稳定的目标可将猎人战备换为霰弹枪元素师。')
build('xoris','驱魔 盘子','电击引爆','重击 电击','throw|7:shocking_touch','利用投掷后手动引爆的电击触发清群。邪恶蓄力负责起始连击，不依赖长时间叠轻击。')
build('ocucor','视触 触手枪','触须续航','清图 腐蚀火焰','pistol|5:sentient_surge|7:convulsion','需要 Sentient 涌现。先从小怪建立层数，利用击杀回填弹匣，避免手动换弹。毒电先组合腐蚀，火焰放最后。','cascadia_flare')
build('khora_prime','猫甲 鞭子','穹顶刷取','资源 生存','radius|6:pilfering_strangledome|7:equilibrium','在通道交会处放穹顶，优先击杀被网住的敌人触发额外掉落。均衡点利用生命球补充能量，鞭击需要独立配置。')
build('burston_prime','伯斯顿P','灵化连射','灵化 病毒切割','rifle|7:galvanized_aptitude','配合灵化转化器先爆头充能。转化后持续射击触发切割，优先瞄准已有异常状态的目标。')
build('praedos','双拐','高速连击','灵化 近战','melee|8:voltaic_strike','毒电组合腐蚀，先积累连击再用重击转化，利用变形后的攻击范围扫群。')
build('dual_toxocyst','毒双枪','爆头连锁','灵化 病毒火焰','pistol','保持爆头触发狂热并积攒灵化能量。转化后利用弹射处理密集目标，射速过快可把致命洪流换成黄蜂螫刺。','secondary_deadhead')
build('frost_prime','冰男','冰雪护罩','防御 控制','power|4:steel_fiber|1:streamline','以护甲和强度提升护罩耐久，在防御目标附近重复施放巩固护罩。四技能冻结外围敌人。')
build('phenmor','凤殁 天使步枪','非暴击连射','灵化 腐蚀火焰','rifle|2:galvanized_aptitude|3:rifle_elementalist|6:high_voltage|4:vigilante_armaments|8:hellfire','选择非暴击增伤进化，优先连射命中。前两张元素组成腐蚀，火焰独立触发。无赋能起步可用膛线替换私法军备。')
build('redeemer_prime','救赎者P 枪刃','枪刃重击','重击 爆发','throw|6:primed_fever_strike|8:shocking_touch','重击打出枪刃弹丸，邪恶蓄力提供初始倍率。保持近中距离，减少伤害衰减。')
build('lex_prime','雷克斯P','灵化暴击','灵化 病毒火焰','pistol','先用精准爆头充能，切换灵化形态后对准一列目标。没有灵化时仍可使用这套双暴配置。','secondary_deadhead')
build('mag_prime','磁妹 磁力','磁吸控场','范围 控制','radius|1:transient_fortitude','磁吸优先锁定高威胁敌人，向磁场内发射可穿透的投射物。护盾耗尽时翻滚并用技能回盾。')
build('felarx','逐枭 天使霰弹','非暴击爆发','灵化 腐蚀火焰','shotgun|3:primed_point_blank|6:shell_shock|4:shotgun_elementalist|8:blaze','选择非暴击增伤进化，常态近距离直击。利用切枪装填类进化缩短装填空档。')
build('wukong_prime','猴子 悟空','筋斗云速通','间谍 速刷','duration|8:rolling_guard','持续时间延长筋斗云，简化降低重复施放负担。接近控制台提前落地，使用翻滚防护覆盖出云空档。')
build('kuva_bramma','赤毒弓 布拉玛','爆炸清场','范围输出 病毒切割','rifle|7:primed_firestorm','按毒素加成版本设计，可将致命火力替换成私法军备。补给不足时用步枪弹药转换，避免无目标连射。')
build('nova_prime','诺娃 加速娃','分子裂变','减速 生存','duration|8:molecular_fission|6:transient_fortitude','用分子填充覆盖敌人，击杀受影响目标为湮灭球恢复粒子。靠持续时间扩大波及区域。')
build('rubico_prime','绝路P','夜灵狙击','辐射 暴击','rifle|1:split_chamber|2:point_strike|4:vigilante_armaments|5:hellfire|6:stormbringer|7:speed_trigger','火电组合辐射。面向夜灵关节阶段，采用无需击杀叠层的多重射击和基础伤害，开镜保持连击。','')
build('mirage_prime','小丑','分身增伤','武器增益 高强度','power|7:narrow_minded','先开一技能再用三技能输出模式。持续时间减少补技能次数，需要自保时切换三技能减伤。')
build('strun_prime','斯特朗P','灵化霰弹','灵化 病毒切割','shotgun','用密集弹丸爆头进行充能，适合暴击路线。灵化范围伤害占比高时用抵近射击 Prime 替换镀层通晓霰弹枪。')
build('rhino_prime','牛甲 犀牛','铁甲咆哮','生存 团队增益','power|4:steel_fiber|8:ironclad_charge','先冲过密集敌人获取护甲加成，再开启钢化皮肤。进入战斗前给队友覆盖咆哮。')
build('titania_prime','蝶妹 蝴蝶','剃刀之翼','飞行 速刷','duration|3:fleeting_expertise','弹指瞬技从 4 级开始试，保持四技能持续飞行。双枪单独配置，转角多的地图不必继续堆移速。')
build('nekros_prime','摸尸 死灵','亵渎刷取','资源 生存','radius|4:health_conversion|5:equilibrium|7:despoil','开启亵渎后用掠夺改为消耗生命，靠生命球、均衡点和生命转换维持续航。注意不要远离队伍。')
build('nezha_prime','哪吒','火轮守护','生存 增伤','power|1:streamline|4:steel_fiber','护身火绫开启时利用吸收期承伤，二技能标记优先目标，配合四技能控制群体。')
build('wisp_prime','花甲 花妈 幽魂','低门槛辅助','新手 团队增益','intensify stretch vitality continuity streamline flow augur_secrets augur_message','优先升级聚精会神、持久力和简化。花池放在队友常经过的路上，用三技能配合花池扩大致盲区域。','')
build('torid','托里德 毒瘤','腐蚀直伤','灵化 腐蚀','rifle|4:galvanized_aptitude|5:high_voltage|6:vigilante_armaments','电与自带毒素合成腐蚀。配合灵化连锁触发异常，适合已有外部病毒来源的队伍。')
build('volt_prime','电男 伏特','高速冲刺','速刷 团队增益','power|8:streamline|1:augur_message','用二技能提升全队移动速度和近战攻速。保留延伸照顾队友，减少跑图过程中重复施法。')
build('mesa_prime','女枪 枪妹','低门槛枪斗','新手 技能输出','vitality intensify continuity flow streamline stretch augur_message augur_secrets','先开启二、三技能，短时间使用四技能，能量不足就解除。优先升级监察者双枪的基础伤害与多重射击。','')

// 对照用户提供的毒囊双枪截图。常规槽从左至右、先上后下。
build('dual_toxocyst','毒囊双枪 毒双枪','弱点攻坚','弱点 腐蚀火焰','hornet_strike primed_target_cracker galvanized_crosshairs pistol_acuity galvanized_shot primed_convulsion pistol_pestilence primed_heated_charge','按所给截图整理。优先瞄准弱点叠加镀层液压准心与次要·死首。敏锐手枪锁定多重射击，避免再装多重射击卡。电和毒组合成腐蚀，最后一槽保留火焰。','secondary_deadhead')
build('akarius_prime','阿利乌 阿利乌双枪P','弹药效率流','范围输出 续航','pistol|2:primed_fulmination|5:hornet_strike','弹药吃紧时，优先保留特殊槽手枪弹药转换。使用带弹药效率的裂罅时，可考虑换下黄蜂螫刺，注意赋能叠层前的基础伤害。')
const stanceMap={glaive:'astral_twilight',xoris:'astral_twilight',nikana:'blind_justice',praedos:'sovereign_outcast',redeemer:'bullet_dance'}
for(const b of builds){
  const k=b.key
  b.support=b.category===0?(['wisp','revenant','mirage','rhino'].includes(k)?'growing_power':'corrosive_projection'):stanceMap[k]||''
  if(!b.category)b.special=({titania:'aviator',wukong:'rush',gauss:'rush',khora:'coaction_drift'})[k]||'power_drift'
  if(b.category===1)b.special=({nataruk:'terminal_velocity',rubico:'stabilizer',phenmor:'stabilizer',kuva_bramma:'vigilante_supplies',acceltra:'rifle_ammo_mutation'})[k]||(weapons[k][2]===1?'galvanized_acceleration':'vigilante_supplies')
  if(b.category===2)b.special=k==='akarius'?'pistol_ammo_mutation':k==='epitaph'?'lethal_momentum':'primed_steady_hands'
  if(b.category===3)b.special=['glaive','xoris'].includes(k)?'whirlwind':'dispatch_overdrive'
}
const curatedCount=builds.length


// WFCD game export: matching standard rank and market name.
const modDB={
 "blind_rage": {
  "p": "madurai",
  "cost": 16,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能强度 +99%，技能效率 −55%"
 },
 "transient_fortitude": {
  "p": "madurai",
  "cost": 16,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能强度 +55%，技能持续时间 −27.5%"
 },
 "intensify": {
  "p": "madurai",
  "cost": 11,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能强度 +30%"
 },
 "augur_secrets": {
  "p": "naramon",
  "cost": 7,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能强度 +24%。预言套装每件可将施法耗能的 40% 转化为护盾"
 },
 "primed_continuity": {
  "p": "madurai",
  "cost": 14,
  "kind": "WARFRAME",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "技能持续时间 +55%"
 },
 "primed_flow": {
  "p": "naramon",
  "cost": 14,
  "kind": "WARFRAME",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "能量上限 +185%"
 },
 "stretch": {
  "p": "naramon",
  "cost": 9,
  "kind": "WARFRAME",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "技能范围 +45%"
 },
 "fused_reservoir": {
  "p": "zenurik",
  "cost": 9,
  "kind": "Wisp",
  "rarity": "Rare",
  "exilus": true,
  "desc": "增加第四种储能池，一次提供三种效果，额外消耗 200% 能量"
 },
 "molt_augmented": {
  "p": "",
  "cost": 0,
  "kind": "Warframe Arcane",
  "rarity": "Rare",
  "exilus": false,
  "desc": "每次击杀增加 0.24% 技能强度，最多 250 层（+60%）。赋能复活次数 +1"
 },
 "arcane_energize": {
  "p": "",
  "cost": 0,
  "kind": "Warframe Arcane",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "拾取能量球时有 60% 几率为自己和 15 米内队友恢复 150 能量，冷却 15 秒。赋能复活次数 +1"
 },
 "galvanized_chamber": {
  "p": "madurai",
  "cost": 16,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "多重射击 +80%。击杀后额外 +30%，持续 20 秒，最多 5 层"
 },
 "critical_delay": {
  "p": "naramon",
  "cost": 9,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "暴击几率 +200%，射速 −20%（弓类射速惩罚加倍）"
 },
 "vital_sense": {
  "p": "madurai",
  "cost": 9,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "暴击伤害 +120%"
 },
 "hunter_munitions": {
  "p": "madurai",
  "cost": 9,
  "kind": "PRIMARY",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "暴击时有 30% 几率附加切割异常"
 },
 "primed_cryo_rounds": {
  "p": "vazarin",
  "cost": 16,
  "kind": "Rifle",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "冰冻伤害 +165%"
 },
 "galvanized_aptitude": {
  "p": "vazarin",
  "cost": 12,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "触发几率 +80%。击杀后 20 秒内，目标每有一种异常，直击伤害 +40%，最多 2 层"
 },
 "vile_acceleration": {
  "p": "naramon",
  "cost": 9,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "射速 +90%（弓类加倍），伤害 −15%"
 },
 "serration": {
  "p": "madurai",
  "cost": 14,
  "kind": "Rifle",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "伤害 +165%"
 },
 "primary_merciless": {
  "p": "",
  "cost": 0,
  "kind": "Primary Arcane",
  "rarity": "Rare",
  "exilus": false,
  "desc": "击杀后伤害 +30%，持续 4 秒，最多 12 层。装填速度 +30%"
 },
 "narrow_minded": {
  "p": "vazarin",
  "cost": 16,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能持续时间 +99%，技能范围 −66%"
 },
 "fleeting_expertise": {
  "p": "naramon",
  "cost": 11,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能效率 +60%，技能持续时间 −60%"
 },
 "streamline": {
  "p": "naramon",
  "cost": 9,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能效率 +30%"
 },
 "adaptation": {
  "p": "vazarin",
  "cost": 12,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "受伤后对应伤害抗性 +10%，持续 20 秒，最多提升至 90%"
 },
 "primed_pressure_point": {
  "p": "madurai",
  "cost": 14,
  "kind": "Melee",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "近战伤害 +165%"
 },
 "galvanized_steel": {
  "p": "madurai",
  "cost": 12,
  "kind": "Melee",
  "rarity": "Rare",
  "exilus": false,
  "desc": "暴击几率 +110%（重击加倍）。近战击杀后暴击伤害 +30%，持续 20 秒，最多 4 层"
 },
 "organ_shatter": {
  "p": "madurai",
  "cost": 9,
  "kind": "Melee",
  "rarity": "Common",
  "exilus": false,
  "desc": "暴击伤害 +90%"
 },
 "corrupt_charge": {
  "p": "madurai",
  "cost": 7,
  "kind": "Melee",
  "rarity": "Rare",
  "exilus": false,
  "desc": "初始连击 +30，连击持续时间 −50%"
 },
 "killing_blow": {
  "p": "madurai",
  "cost": 11,
  "kind": "Melee",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "重击近战伤害 +120%，重击准备速度 +60%"
 },
 "volatile_quick_return": {
  "p": "naramon",
  "cost": 5,
  "kind": "Thrown Melee",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "弹跳次数 −4，爆炸半径 +3 米。弹跳时必定爆炸，禁用穿透"
 },
 "gladiator_might": {
  "p": "madurai",
  "cost": 9,
  "kind": "Melee",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "暴击伤害 +60%。套装每件随连击倍率增加 10% 暴击几率"
 },
 "power_throw": {
  "p": "madurai",
  "cost": 9,
  "kind": "Thrown Melee",
  "rarity": "Rare",
  "exilus": false,
  "desc": "穿透 +2 米。连续投掷时投掷伤害 +100%，最多 3 层"
 },
 "overextended": {
  "p": "vazarin",
  "cost": 11,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能范围 +90%，技能强度 −60%"
 },
 "augur_reach": {
  "p": "naramon",
  "cost": 7,
  "kind": "WARFRAME",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "技能范围 +30%。预言套装每件可将施法耗能的 40% 转化为护盾"
 },
 "capacitance": {
  "p": "zenurik",
  "cost": 9,
  "kind": "Volt",
  "rarity": "Rare",
  "exilus": false,
  "desc": "放电造成伤害的 3% 转为护盾，由 Volt 和队友平分"
 },
 "rolling_guard": {
  "p": "vazarin",
  "cost": 12,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "翻滚时清除异常并无敌 3 秒，冷却 7 秒"
 },
 "malignant_force": {
  "p": "madurai",
  "cost": 7,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "毒素伤害 +60%，触发几率 +60%"
 },
 "rime_rounds": {
  "p": "madurai",
  "cost": 7,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "冰冻伤害 +60%，触发几率 +60%"
 },
 "speed_trigger": {
  "p": "madurai",
  "cost": 9,
  "kind": "Rifle",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "射速 +60%（弓类加倍）"
 },
 "galvanized_diffusion": {
  "p": "madurai",
  "cost": 14,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "多重射击 +110%。击杀后额外 +30%，持续 20 秒，最多 4 层"
 },
 "galvanized_shot": {
  "p": "vazarin",
  "cost": 12,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "触发几率 +80%。击杀后 14 秒内，目标每有一种异常，直击伤害 +40%，最多 3 层"
 },
 "hornet_strike": {
  "p": "madurai",
  "cost": 14,
  "kind": "Pistol",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "伤害 +220%"
 },
 "anemic_agility": {
  "p": "naramon",
  "cost": 9,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "射速 +90%，伤害 −15%"
 },
 "lethal_torrent": {
  "p": "madurai",
  "cost": 11,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "射速 +60%，多重射击 +60%"
 },
 "convulsion": {
  "p": "naramon",
  "cost": 11,
  "kind": "Pistol",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "电击伤害 +90%"
 },
 "primed_heated_charge": {
  "p": "naramon",
  "cost": 16,
  "kind": "Pistol",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "火焰伤害 +165%"
 },
 "pistol_elementalist": {
  "p": "vazarin",
  "cost": 9,
  "kind": "Pistol",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "异常状态伤害 +90%，装填速度 +60%"
 },
 "secondary_merciless": {
  "p": "",
  "cost": 0,
  "kind": "Secondary Arcane",
  "rarity": "Rare",
  "exilus": false,
  "desc": "击杀后伤害 +30%，持续 4 秒，最多 12 层。装填速度 +30%"
 },
 "regenerative_molt": {
  "p": "zenurik",
  "cost": 9,
  "kind": "Saryn",
  "rarity": "Rare",
  "exilus": false,
  "desc": "施放蜕化后每秒恢复 50 生命，持续 10 秒"
 },
 "mesmer_shield": {
  "p": "zenurik",
  "cost": 9,
  "kind": "Revenant",
  "rarity": "Rare",
  "exilus": false,
  "desc": "催眠外表技能强度 +50%，为经验共享范围内的队友提供至多 5 层保护"
 },
 "primed_firestorm": {
  "p": "madurai",
  "cost": 16,
  "kind": "Rifle",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "爆炸范围 +44%"
 },
 "condition_overload": {
  "p": "madurai",
  "cost": 15,
  "kind": "Melee",
  "rarity": "Rare",
  "exilus": false,
  "desc": "目标每有一种异常，近战伤害 +80%"
 },
 "blood_rush": {
  "p": "madurai",
  "cost": 14,
  "kind": "Melee",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "连击倍率每提升一级，暴击几率 +40%"
 },
 "weeping_wounds": {
  "p": "madurai",
  "cost": 9,
  "kind": "Melee",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "连击倍率每提升一级，触发几率 +40%"
 },
 "primed_reach": {
  "p": "madurai",
  "cost": 14,
  "kind": "Melee",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "攻击范围 +3 米"
 },
 "berserker_fury": {
  "p": "madurai",
  "cost": 9,
  "kind": "Melee",
  "rarity": "Rare",
  "exilus": false,
  "desc": "近战击杀后攻击速度 +35%，持续 10 秒，最多 2 层"
 },
 "virulent_scourge": {
  "p": "madurai",
  "cost": 7,
  "kind": "Melee",
  "rarity": "Rare",
  "exilus": false,
  "desc": "毒素伤害 +60%，触发几率 +60%"
 },
 "vicious_frost": {
  "p": "madurai",
  "cost": 7,
  "kind": "Melee",
  "rarity": "Rare",
  "exilus": false,
  "desc": "冰冻伤害 +60%，触发几率 +60%"
 },
 "primed_fulmination": {
  "p": "madurai",
  "cost": 16,
  "kind": "Pistol",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "爆炸范围 +44%"
 },
 "scorch": {
  "p": "madurai",
  "cost": 7,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "火焰伤害 +60%，触发几率 +60%"
 },
 "pistol_pestilence": {
  "p": "madurai",
  "cost": 7,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "毒素伤害 +60%，触发几率 +60%"
 },
 "frostbite": {
  "p": "madurai",
  "cost": 7,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "冰冻伤害 +60%，触发几率 +60%"
 },
 "augur_message": {
  "p": "naramon",
  "cost": 7,
  "kind": "WARFRAME",
  "rarity": "Common",
  "exilus": false,
  "desc": "技能持续时间 +24%。预言套装每件可将施法耗能的 40% 转化为护盾"
 },
 "energy_nexus": {
  "p": "naramon",
  "cost": 9,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "每秒恢复 3 能量"
 },
 "galvanized_hell": {
  "p": "madurai",
  "cost": 16,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": false,
  "desc": "多重射击 +110%。击杀后额外 +30%，持续 20 秒，最多 4 层"
 },
 "galvanized_savvy": {
  "p": "vazarin",
  "cost": 12,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": false,
  "desc": "触发几率 +80%。击杀后 20 秒内，目标每有一种异常，直击伤害 +40%，最多 2 层"
 },
 "critical_deceleration": {
  "p": "madurai",
  "cost": 9,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": false,
  "desc": "暴击几率 +200%，射速 −20%"
 },
 "primed_ravage": {
  "p": "madurai",
  "cost": 14,
  "kind": "Shotgun",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "暴击伤害 +110%"
 },
 "toxic_barrage": {
  "p": "madurai",
  "cost": 7,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": false,
  "desc": "毒素伤害 +60%，触发几率 +60%"
 },
 "frigid_blast": {
  "p": "madurai",
  "cost": 7,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": false,
  "desc": "冰冻伤害 +60%，触发几率 +60%"
 },
 "shotgun_barrage": {
  "p": "madurai",
  "cost": 9,
  "kind": "Shotgun",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "射速 +90%"
 },
 "shocking_touch": {
  "p": "naramon",
  "cost": 11,
  "kind": "Melee",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "电击伤害 +90%"
 },
 "primed_pistol_gambit": {
  "p": "madurai",
  "cost": 12,
  "kind": "Pistol",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "暴击几率 +187%"
 },
 "primed_target_cracker": {
  "p": "madurai",
  "cost": 14,
  "kind": "Pistol",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "暴击伤害 +110%"
 },
 "sentient_surge": {
  "p": "madurai",
  "cost": 7,
  "kind": "Ocucor",
  "rarity": "Rare",
  "exilus": false,
  "desc": "每次击杀回填弹匣的 20%。每条活跃触须增加 60% 触发几率和暴击几率"
 },
 "cascadia_flare": {
  "p": "",
  "cost": 0,
  "kind": "Secondary Arcane",
  "rarity": "Rare",
  "exilus": false,
  "desc": "造成火焰异常后伤害 +12%，持续 10 秒，最多 +480%"
 },
 "pilfering_strangledome": {
  "p": "zenurik",
  "cost": 9,
  "kind": "Khora",
  "rarity": "Rare",
  "exilus": false,
  "desc": "被绞杀穹顶束缚的敌人有 65% 几率产生额外掉落"
 },
 "equilibrium": {
  "p": "naramon",
  "cost": 14,
  "kind": "WARFRAME",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "拾取生命时额外获得其数值 110% 的能量，拾取能量时同样转换为生命"
 },
 "voltaic_strike": {
  "p": "madurai",
  "cost": 7,
  "kind": "Melee",
  "rarity": "Rare",
  "exilus": false,
  "desc": "电击伤害 +60%，触发几率 +60%"
 },
 "secondary_deadhead": {
  "p": "",
  "cost": 0,
  "kind": "Secondary Arcane",
  "rarity": "Rare",
  "exilus": false,
  "desc": "弱点击杀后伤害 +120%，持续 24 秒，最多 3 层。爆头倍率 +30%，后坐力 −50%"
 },
 "steel_fiber": {
  "p": "vazarin",
  "cost": 14,
  "kind": "WARFRAME",
  "rarity": "Common",
  "exilus": false,
  "desc": "护甲 +100%"
 },
 "rifle_elementalist": {
  "p": "vazarin",
  "cost": 9,
  "kind": "Rifle",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "异常状态伤害 +90%，穿透 +0.6 米"
 },
 "vigilante_armaments": {
  "p": "naramon",
  "cost": 9,
  "kind": "PRIMARY",
  "rarity": "Common",
  "exilus": false,
  "desc": "多重射击 +60%。套装每件提供 5% 几率提升主要武器暴击等级"
 },
 "high_voltage": {
  "p": "madurai",
  "cost": 7,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "电击伤害 +60%，触发几率 +60%"
 },
 "hellfire": {
  "p": "naramon",
  "cost": 11,
  "kind": "Rifle",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "火焰伤害 +90%"
 },
 "primed_fever_strike": {
  "p": "naramon",
  "cost": 16,
  "kind": "Melee",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "毒素伤害 +165%"
 },
 "primed_point_blank": {
  "p": "madurai",
  "cost": 14,
  "kind": "Shotgun",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "伤害 +165%"
 },
 "shotgun_elementalist": {
  "p": "vazarin",
  "cost": 9,
  "kind": "Shotgun",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "异常状态伤害 +90%，弹匣容量 +60%"
 },
 "shell_shock": {
  "p": "madurai",
  "cost": 7,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": false,
  "desc": "电击伤害 +60%，触发几率 +60%"
 },
 "blaze": {
  "p": "madurai",
  "cost": 9,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": false,
  "desc": "伤害 +60%，火焰伤害 +60%"
 },
 "molecular_fission": {
  "p": "zenurik",
  "cost": 9,
  "kind": "Nova",
  "rarity": "Rare",
  "exilus": false,
  "desc": "湮灭球命中会施加分子填充。被填充的敌人死亡时恢复 1 个粒子，满级必定额外恢复 1 个"
 },
 "split_chamber": {
  "p": "madurai",
  "cost": 15,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "多重射击 +90%"
 },
 "point_strike": {
  "p": "madurai",
  "cost": 9,
  "kind": "Rifle",
  "rarity": "Common",
  "exilus": false,
  "desc": "暴击几率 +150%"
 },
 "stormbringer": {
  "p": "naramon",
  "cost": 11,
  "kind": "Rifle",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "电击伤害 +90%"
 },
 "ironclad_charge": {
  "p": "zenurik",
  "cost": 9,
  "kind": "Rhino",
  "rarity": "Rare",
  "exilus": false,
  "desc": "犀牛冲锋每命中一个敌人，护甲 +50%，持续 10 秒"
 },
 "health_conversion": {
  "p": "vazarin",
  "cost": 15,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "每颗生命球增加 450 护甲，最多 3 层。受伤 3 秒后消耗 1 层"
 },
 "despoil": {
  "p": "zenurik",
  "cost": 9,
  "kind": "Nekros",
  "rarity": "Rare",
  "exilus": false,
  "desc": "亵渎不再耗能，改为每具尸体消耗 10 生命"
 },
 "vitality": {
  "p": "vazarin",
  "cost": 12,
  "kind": "WARFRAME",
  "rarity": "Common",
  "exilus": false,
  "desc": "生命值 +100%"
 },
 "continuity": {
  "p": "madurai",
  "cost": 7,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能持续时间 +30%"
 },
 "flow": {
  "p": "naramon",
  "cost": 9,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "能量上限 +100%"
 },
 "primed_steady_hands": {
  "p": "naramon",
  "cost": 12,
  "kind": "Pistol",
  "rarity": "Legendary",
  "exilus": true,
  "desc": "后坐力 −85%"
 },
 "galvanized_crosshairs": {
  "p": "madurai",
  "cost": 12,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "命中弱点后瞄准暴击几率 +120%，持续 12 秒。弱点击杀后额外 +40%，持续 12 秒，最多 5 层"
 },
 "primed_convulsion": {
  "p": "naramon",
  "cost": 16,
  "kind": "Pistol",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "电击伤害 +165%"
 },
 "pistol_acuity": {
  "p": "naramon",
  "cost": 16,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "弱点伤害 +350%，弱点暴击几率 +350%。无法改变多重射击"
 },
 "power_drift": {
  "p": "zenurik",
  "cost": 9,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": true,
  "desc": "技能强度 +15%，抵抗击倒几率 +30%"
 },
 "vigilante_supplies": {
  "p": "naramon",
  "cost": 9,
  "kind": "PRIMARY",
  "rarity": "Rare",
  "exilus": true,
  "desc": "副武器弹药按拾取量的 30% 转换。套装每件提供 5% 几率提升主要武器暴击等级"
 },
 "lethal_momentum": {
  "p": "madurai",
  "cost": 7,
  "kind": "Pistol",
  "rarity": "Uncommon",
  "exilus": true,
  "desc": "投射物速度 +40%"
 },
 "stabilizer": {
  "p": "naramon",
  "cost": 9,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": true,
  "desc": "后坐力 −60%"
 },
 "ammo_drum": {
  "p": "naramon",
  "cost": 7,
  "kind": "Rifle",
  "rarity": "Common",
  "exilus": true,
  "desc": "弹药上限 +90%"
 },
 "cautious_shot": {
  "p": "naramon",
  "cost": 10,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": true,
  "desc": "自身范围攻击造成的硬直有 100% 几率减轻"
 },
 "terminal_velocity": {
  "p": "madurai",
  "cost": 7,
  "kind": "Rifle",
  "rarity": "Uncommon",
  "exilus": true,
  "desc": "投射物速度 +60%"
 },
 "steady_hands": {
  "p": "naramon",
  "cost": 9,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": true,
  "desc": "后坐力 −60%"
 },
 "pistol_ammo_mutation": {
  "p": "naramon",
  "cost": 7,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": true,
  "desc": "主武器弹药按拾取量的 50% 转换为副武器弹药"
 },
 "rifle_ammo_mutation": {
  "p": "naramon",
  "cost": 7,
  "kind": "Assault Rifle",
  "rarity": "Rare",
  "exilus": true,
  "desc": "副武器弹药按拾取量的 50% 转换为步枪弹药"
 },
 "shotgun_ammo_mutation": {
  "p": "naramon",
  "cost": 7,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": true,
  "desc": "副武器弹药按拾取量的 50% 转换为霰弹枪弹药"
 },
 "corrosive_projection": {
  "p": "naramon",
  "cost": -7,
  "kind": "AURA",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "敌人护甲 −18%"
 },
 "growing_power": {
  "p": "madurai",
  "cost": -7,
  "kind": "AURA",
  "rarity": "Rare",
  "exilus": false,
  "desc": "武器触发异常时为小队提供 +25% 技能强度，持续 6 秒"
 },
 "whirlwind": {
  "p": "madurai",
  "cost": 9,
  "kind": "Thrown Melee",
  "rarity": "Rare",
  "exilus": true,
  "desc": "投掷物飞行速度 +180%"
 },
 "dispatch_overdrive": {
  "p": "naramon",
  "cost": 9,
  "kind": "Melee",
  "rarity": "Uncommon",
  "exilus": true,
  "desc": "重击命中后移动速度 +60%，持续 15 秒"
 },
 "astral_twilight": {
  "p": "naramon",
  "cost": -5,
  "kind": "Glaives",
  "rarity": "Rare",
  "exilus": false,
  "desc": "战刃架势，使用环形斩击与连续抽打"
 },
 "blind_justice": {
  "p": "madurai",
  "cost": -5,
  "kind": "Nikanas",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "侍刃架势，反手握刃，以斩击与刺击为主"
 },
 "sovereign_outcast": {
  "p": "naramon",
  "cost": -5,
  "kind": "Tonfas",
  "rarity": "Rare",
  "exilus": false,
  "desc": "拐刃架势，以大幅横扫攻击为主"
 },
 "bullet_dance": {
  "p": "madurai",
  "cost": -5,
  "kind": "Gunblade",
  "rarity": "Rare",
  "exilus": false,
  "desc": "枪刃架势，交替使用射击与刀刃斩击"
 },
 "rush": {
  "p": "naramon",
  "cost": 11,
  "kind": "WARFRAME",
  "rarity": "Uncommon",
  "exilus": true,
  "desc": "冲刺速度 +30%"
 },
 "aviator": {
  "p": "vazarin",
  "cost": 7,
  "kind": "WARFRAME",
  "rarity": "Common",
  "exilus": true,
  "desc": "滞空时受到的伤害降低 40%"
 },
 "coaction_drift": {
  "p": "naramon",
  "cost": 9,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": true,
  "desc": "小队光环强度 +15%，自身光环效果额外 +15%"
 },
 "galvanized_acceleration": {
  "p": "madurai",
  "cost": 12,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": true,
  "desc": "投射物速度与光束范围均 +30%。击杀后两项额外 +30%，持续 10 秒，最多 2 层"
 }
}

;['influence','exposure','duplicate','crescendo','vortex','animosity'].forEach((k,i)=>{
  modDB['melee_'+k]={kind:'Melee Arcane',p:'',cost:0,desc:[
    '近战触发电击异常时有 20% 几率使近战元素异常扩散到 20 米内的敌人，持续 18 秒，生效期间不可刷新。',
    '施放技能后近战腐蚀伤害 +60%，持续 25 秒，最多 +240%。',
    '造成基础暴击（黄暴）时，必定追加一次攻击。',
    '处决击杀后初始连击 +6，持续至任务结束。',
    '击杀带磁力异常的敌人时，有 45% 几率拉近 18 米内的敌人。',
    '近战命中后下次重击暴击几率 +42%，最多 +420%。'
  ][i]}
})
for(const b of builds)if(b.category===3)b.extra=[b.key==='xoris'?'melee_influence':b.key==='glaive'?'melee_duplicate':'melee_exposure']
const slotNames=['01','02','03','04','05','06','07','08','光环','特殊功能','赋能 1','赋能 2']
function labelSlot(b,n){if(b.category===5&&n>=8)return String(n+1);return n===8&&b.category===3?'架势':slotNames[n]}
function positions(b){return [...b.slots,b.support,b.special,b.extra[0]||'',b.extra[1]||'']}
function costFor(k){
  const c=modDB[k].cost
  return c<0?c*2:Math.ceil(c/2)
}
function validatePlan(b){
  const entries=positions(b)
  const used=new Set()
  for(let n=0;n<entries.length;n++){
    const k=entries[n]
    if(!k)continue
    if(!usable(b,n,k))throw Error(labelSlot(b,n)+' 槽不适用这张卡')
    const family=k.replace(/^(primed|galvanized)_/,'')
    if(used.has(family))throw Error('不能重复安装同系列卡片')
    used.add(family)
  }
  if(b.slots.includes('own_riven'))checkRiven(b,b.riven)
  if(!b.slots.some(Boolean))throw Error('请至少安装一张常规 MOD')
  if(used.has('pistol_acuity')&&(used.has('diffusion')||used.has('lethal_torrent')))throw Error('敏锐手枪与多重射击卡冲突')
}

