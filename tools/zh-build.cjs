// 生成 zh.js：把 MOD 描述统一成中文（数值型自动转换 + 句式型人工翻译）
// 用法：node tools/zh-build.cjs
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm')
const root = path.resolve(__dirname, '..')
const ctx = vm.createContext({})
for (const f of ['catalog', 'builds', 'riven', 'roster', 'rules']) vm.runInContext(fs.readFileSync(path.join(root, f + '.js'), 'utf8'), ctx)
const { moreMods, modDB } = vm.runInContext('({moreMods,modDB})', ctx)

const TERMS = {
  'Critical Chance': '暴击几率', 'Critical Damage': '暴击伤害', 'Status Chance': '触发几率',
  'Status Duration': '触发持续时间', 'Status Damage': '触发伤害', 'Fire Rate': '射速',
  'Fire/Charge Rate': '射速/蓄力速度', 'Multishot': '多重射击', 'Reload Speed': '装填速度',
  'Magazine Capacity': '弹匣容量', 'Ammo Maximum': '弹药上限', 'Ammo Efficiency': '弹药效率',
  'Punch Through': '穿透', 'Accuracy': '精准度', 'Recoil': '后坐力', 'Zoom': '变焦', 'Mobility': '机动性',
  'Ability Strength': '技能强度', 'Ability Range': '技能范围', 'Ability Duration': '技能持续时间',
  'Ability Efficiency': '技能效率', 'Health': '生命值', 'Shield Capacity': '护盾容量',
  'Armor': '护甲', 'Energy': '能量', 'Sprint Speed': '冲刺速度', 'Attack Speed': '攻击速度',
  'Melee Damage': '近战伤害', 'Damage': '伤害', 'Impact': '冲击', 'Puncture': '穿刺', 'Slash': '切割',
  'Heat': '火焰', 'Cold': '冰冻', 'Electricity': '电击', 'Toxin': '毒素', 'Blast': '爆炸',
  'Corrosive': '腐蚀', 'Gas': '毒气', 'Magnetic': '磁力', 'Radiation': '辐射', 'Viral': '病毒',
  'Combo Count Chance': '连击数几率', 'Initial Combo': '初始连击', 'Combo Duration': '连击持续时间',
  'Heavy Attack Efficiency': '重击效率', 'Heavy Attack Wind Up Speed': '重击蓄力速度',
  'Headshot Multiplier': '爆头倍率', 'Weak Point Damage': '弱点伤害',
  'Weak Point Critical Chance': '弱点暴击几率', 'Enemy Radar': '敌人雷达', 'Loot Radar': '拾取雷达',
  'Slide Boost': '滑行加速', 'Damage to Grineer': '对 Grineer 伤害', 'Damage to Corpus': '对 Corpus 伤害',
  'Damage to Infested': '对 Infested 伤害', 'Shield Recharge': '护盾恢复',
  'Shield Recharge Delay': '护盾恢复延迟', 'Health Regen': '生命恢复',
  'Health Orb Efficiency': '生命球效率', 'Energy Orb Efficiency': '能量球效率',
  'Casting Speed': '施法速度', 'Finisher Damage': '处决伤害', 'Slam Damage': '震地伤害',
  'Channeling Damage': '引导伤害', 'Channeling Efficiency': '引导效率', 'Blocking Angle': '格挡角度',
  'Wall Latch Time': '贴墙时间', 'Holster Rate': '切换速度', 'Explosion Radius': '爆炸范围',
  'Projectile Speed': '投射物速度', 'Life Steal': '生命窃取', 'Enemy Accuracy': '敌人精准度',
  'Damage Reduction': '伤害减免', 'Gravity': '重力', 'Flight Speed': '飞行速度',
  'Revive Speed': '救援速度', 'Dodge Speed': '闪避速度', 'Parkour Velocity': '跑酷速度',
  'Toxin Resistance': '毒素抗性', 'Blast Resistance': '爆炸抗性', 'Gore Chance': '肢解几率',
  'Energy Max': '最大能量', 'Overguard Damage': '超宏防护伤害', 'Movement Speed': '移动速度',
}
const PRE = [['On Weak Point Kill:', '弱点击杀时：'], ['On Weak Point Hit:', '命中弱点时：'],
  ['On Melee Kill:', '近战击杀时：'], ['On Headshot Kill:', '爆头击杀时：'], ['On Kill:', '击杀时：'],
  ['On Hit:', '命中时：'], ['On Reload:', '装填时：'], ['On Equip:', '装备时：'], ['On Dodge:', '闪避时：'],
  ['On Ability Cast:', '施放技能时：'], ['On Wall Latch:', '贴墙时：'], ['On Slam:', '震地时：']]
const SUF = [[/\s*when Aiming$/i, '（瞄准时）'], [/\s*while Aiming$/i, '（瞄准时）'],
  [/\s*when Airborne$/i, '（空中）'], [/\s*while Airborne$/i, '（空中）'],
  [/\s*while Aim Gliding$/i, '（空中瞄准时）'], [/\s*when Aim Gliding$/i, '（空中瞄准时）'],
  [/\s*when Blocking$/i, '（格挡时）'], [/\s*when Equipped$/i, '（装备时）']]

function parseStats(seg) {
  const tokens = seg.split(/(?=[+\-−]\s*\d)/).map(s => s.trim()).filter(Boolean)
  if (!tokens.length) return null
  const parts = []
  for (const t of tokens) {
    const m = t.match(/^([+\-−])?\s*(\d+(?:\.\d+)?)\s*(%|m|s|x)?\s*(.+)$/)
    if (!m) return null
    const [, sign, num, unit, rest] = m
    const extra = (rest.match(/\((.*)\)/) || [, ''])[1]
    const name = rest.replace(/\s*\(.*\)\s*/, '').trim().replace(/\.$/, '')
    const zh = TERMS[name]
    if (!zh) return null
    const extraZh = extra ? '（' + extra.replace(/x2 for Heavy Attacks/i, '重击时 x2').replace(/x2 for Bows/i, '弓类 x2').replace(/x2 for Two-Handed/i, '双手时 x2') + '）' : ''
    parts.push(`${zh} ${sign === '-' || sign === '−' ? '−' : '+'}${num}${unit === 'm' ? ' 米' : (unit || '')}${extraZh}`)
  }
  return parts.join('，')
}
function convert(d) {
  let s = d.trim(), tail = ''
  if (/\+1 Arcane Revive/i.test(s)) {
    s = s.replace(/(\s*\+1 Arcane Revive)+\.?/gi, '').trim()
    tail = '；赋能复活次数 +1'
  }
  const body = convertCore(s)
  return body ? body + tail : null
}
function convertCore(s) {
  let prefix = ''
  // N% chance to resist a X Status effect
  let mr = s.match(/^([+\-−])?(\d+)%\s+chance to resist (?:a|an) (\w+) Status effect\.?$/i)
  if (mr) return `抵抗${TERMS[mr[3]] || mr[3]}状态的几率 +${mr[2]}%`
  // 规则 1：x1.55 Damage to Orokin
  let m1 = s.match(/^x([\d.]+)\s+Damage to (Grineer|Corpus|Infested|Orokin|Murmur)$/i)
  if (m1) return `${m1[2] === 'Murmur' ? '低语者' : m1[2]} 伤害 x${m1[1]}`
  // 规则 2：20% of Damage converted into Impact
  let m2 = s.match(/^(\d+)%\s+of Damage converted into (Impact|Puncture|Slash|Heat|Cold|Electricity|Toxin|Blast|Corrosive|Gas|Magnetic|Radiation|Viral)$/i)
  if (m2) return `${m2[1]}% 伤害转化为${TERMS[m2[2]] || m2[2]}`
  // 规则 3：单独的元素抗性 “+45% Toxin Resistance”
  let m3 = s.match(/^([+\-−])(\d+)%\s+(\w+) Resistance$/)
  if (m3) return `${TERMS[m3[3]] || m3[3]}抗性 ${m3[1] === '+' ? '+' : '−'}${m3[2]}%`
  // 规则 4：+1.5 Range / +2 Bounce / -4 Bounce
  let m4 = s.match(/^([+\-−])(\d+(?:\.\d+)?)\s+(Range|Bounce|Punch Through)$/)
  if (m4) {
    const zh = { Range: '范围', Bounce: '弹射次数', 'Punch Through': '穿透' }[m4[3]]
    return `${zh} ${m4[1] === '+' ? '+' : '−'}${m4[2]}`
  }
  // 规则 5：+300% Weakpoint Damage to enemies open to Mercy Kills 之类(带 to 后缀)保持手动
  for (const [en, zh] of PRE) if (s.startsWith(en)) { prefix = zh; s = s.slice(en.length).trim(); break }
  let suffix = '', stacks = ''
  for (let i = 0; i < 3; i++) {
    let hit = false
    for (const [re, zh] of SUF) if (re.test(s)) { suffix = zh + suffix; s = s.replace(re, '').trim(); hit = true }
    const dur = s.match(/\s+for\s+(\d+(?:\.\d+)?)s$/i)
    if (dur) { suffix = `，持续 ${dur[1]} 秒` + suffix; s = s.replace(dur[0], '').trim(); hit = true }
    const st = s.match(/\.?\s*Stacks up to (\d+)x\.?$/i)
    if (st) { stacks = `，最多叠加 ${st[1]} 层`; s = s.replace(st[0], '').trim(); hit = true }
    if (!hit) break
  }
  const body = parseStats(s)
  if (!body) return null
  return prefix + body + suffix + stacks
}

const manual = {}
for (const f of fs.readdirSync(__dirname).filter(n => /^zh-manual.*\.json$/.test(n)).sort()) {
  Object.assign(manual, JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8')))
}
const map = {}, pending = []
for (const [k, v] of Object.entries(moreMods)) {
  const d = (v[7] || '').trim()
  if (!d) continue
  if (/[\u4e00-\u9fa5]/.test((modDB[k] || {}).desc || '')) continue
  if (manual[k]) { map[k] = manual[k]; continue }
  const auto = convert(d)
  if (auto) map[k] = auto
  else pending.push([k, d])
}
const img = {}
for (const [k, v] of Object.entries(moreMods)) if (v[8]) img[k] = v[8]

const head = `/* 自动生成，勿手改：运行 node tools/zh-build.cjs 重新生成
   翻译数据维护在 tools/zh-manual.json（句式型描述），数值型描述由脚本按术语表转换 */
const MODIMG=${JSON.stringify(img)};
const MOD_ZH=${JSON.stringify(map)};
for(const k in MOD_ZH){if(!modDB[k])continue;const z=MOD_ZH[k];if(z&&z!==modDB[k].desc)modDB[k].desc=z}
`
fs.writeFileSync(path.join(root, 'zh.js'), head, 'utf8')
console.log('zh.js: 中文描述', Object.keys(map).length, '/ 待补充', pending.length)
fs.writeFileSync(path.join(__dirname, 'zh-pending.txt'), pending.map(x => x.join(' | ')).join('\n'), 'utf8')
