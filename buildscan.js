// 配卡截图识别：从游戏内「升级 / MOD」界面截图识别卡名，按槽位规则装进正在编辑的配卡
// 图片只在浏览器内处理，不上传；识别结果可以在编辑界面继续手动增删
(function () {
const $q = (s, r = document) => r.querySelector(s)
const S = { busy: false, dialog: null, preview: null, input: null }
// 先试专属槽（光环/架势 8、特殊功能 9、赋能 10-11），再填 8 个常规槽
const ORDER = [8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7]
const clean = s => String(s).toLowerCase().replace(/[\s·・.,，。:：!！?？_\-—–'’"“”()（）\[\]【】|/\\]/g, '')

// 编辑距离，超过上限即放弃，用于容忍 OCR 掉字错字
function lev(a, b, limit) {
  const n = a.length, m = b.length
  if (Math.abs(n - m) > limit) return limit + 1
  let prev = new Array(m + 1), cur = new Array(m + 1), tmp
  for (let j = 0; j <= m; j++) prev[j] = j
  for (let i = 1; i <= n; i++) {
    cur[0] = i
    let low = i
    for (let j = 1; j <= m; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost)
      if (cur[j] < low) low = cur[j]
    }
    if (low > limit) return limit + 1
    tmp = prev; prev = cur; cur = tmp
  }
  return prev[m]
}
// 一行文字和某个卡名的差距：0 表示原样出现在这行里，其余按字错误率 0~1 计
function lineDist(L, name) {
  if (L.includes(name)) return 0
  const w = name.length
  if (w < 2 || L.length < w - 1) return 9
  let best = 9
  const limit = Math.max(1, Math.ceil(w * 0.5))
  for (let i = 0; i + w - 2 <= L.length; i++) {
    for (let len = Math.max(2, w - 1); len <= w + 1; len++) {
      const seg = L.slice(i, i + len)
      if (!seg) continue
      const d = lev(seg, name, limit) / w
      if (d < best) best = d
      if (best === 0) return 0
    }
  }
  return best
}

// 供装备名识别用的宽松匹配：原样包含记高分；整段文字太长时不做滑窗，避免拖慢识别
function hitIn(line, name, tol) {
  if (name.length < 2) return 0
  if (line.includes(name)) return 1000 + name.length * 6
  if (name.length < 4 || tol < 1 || line.length > 200) return 0
  const pool = new Set(line)
  let common = 0
  for (const ch of new Set(name)) if (pool.has(ch)) common++
  if (common < name.length - tol) return 0
  return lineDist(line, name) * name.length <= tol ? 700 : 0
}

// 配卡库里每张卡被用到的次数：两三个字的短名看不清时，按使用频率挑最常用的那张
const USAGE = new Map()
try {
  for (const b of builds) {
    for (const k of [...(b.slots || []), b.support, b.special, ...(b.extra || [])]) {
      if (k) USAGE.set(k, (USAGE.get(k) || 0) + 1)
    }
  }
} catch {}
const useOf = k => USAGE.get(k) || 0

// 当前装备可用的 MOD：给出每个卡可以落到的第一个空槽候选
function candidates(b, extraTol) {
  const list = []
  for (const k of Object.keys(modDB)) {
    if (k === 'own_riven') continue
    const slot = ORDER.find(n => usable(b, n, k))
    if (slot === undefined) continue
    const row = items[k]
    if (!row || !row[0]) continue
    const cn = clean(row[0])
    // 名字越长允许的错字越多；短名靠使用频率兜底
    list.push({ k, cn, en: clean(row[1] || ''), use: useOf(k), tol: (cn.length >= 8 ? 2 : cn.length >= 5 ? 1 : 0) + extraTol })
  }
  return list
}

// 同族互斥：Prime / 暗影 / 执刑官 / 镀层 与它们的基础版在游戏里只能带一张
const VARIANT_CN = /(prime|暗影|执刑官|镀层)/g
const VARIANT_EN = /(primed|umbral|archon|galvanized)/g
function familyKey(k) {
  const row = items[k] || []
  const cn = clean(row[0] || '').replace(VARIANT_CN, '')
  if (cn.length >= 2) return 'cn:' + cn
  return 'en:' + clean(row[1] || '').replace(VARIANT_EN, '')
}
// 同族里挑最可信的一张：先看是否原样命中，再看差距更小、名字更长（更具体的版本）
function better(a, b) {
  if (a.exact !== b.exact) return a.exact
  if (a.d !== b.d) return a.d < b.d
  const la = (items[a.k] && items[a.k][0] || '').length
  const lb = (items[b.k] && items[b.k][0] || '').length
  return la > lb
}

// 一行只认一张卡：原样包含优先；没原样命中时，要求整行只差一两个字，且明显比第二候选更像
function matchMods(lines, b) {
  const pool = candidates(b, 0).map(c => ({ ...c, chars: new Set(c.cn) }))
  const found = new Map()
  lines.forEach((raw, index) => {
    const L = clean(raw)
    // 卡名是一行一条；行太长说明混进了别的界面文字，直接跳过
    if (L.length < 2 || L.length > 40) return
    const chars = new Set(L)
    const hits = []
    for (const c of pool) {
      const len = c.cn.length
      if (Math.abs(L.length - len) > 6) continue
      // 两三个字的短名容错空间大，整行本身不能比卡名长太多，否则就是在别的文字里凑字
      if (len <= 3 && L.length > len + 2) continue
      let common = 0
      for (const ch of c.chars) if (chars.has(ch)) common++
      if (common < (len <= 3 ? len - 1 : Math.ceil(len * 0.6))) continue
      const limit = len <= 2 ? 0.5 : len === 3 ? 0.34 : len <= 5 ? 0.25 : 0.2
      const d = lineDist(L, c.cn)
      if (d <= limit) hits.push({ k: c.k, cn: c.cn, d, use: c.use })
    }
    if (!hits.length) return
    // 排序：先看有多像，再优先名字更具体的版本（Prime/暗影 等长名），最后看配卡库里用得多的
    hits.sort((a, b2) => a.d - b2.d || b2.cn.length - a.cn.length || b2.use - a.use)
    const best = hits[0]
    // 短名没有同族/相似卡可混淆，四字以上要求明显胜出才收
    if (best.d > 0 && best.cn.length > 3) {
      const second = hits.find(h => h.k !== best.k)
      if (second && second.d - best.d < 0.15) return
    }
    const prev = found.get(best.k)
    if (!prev || best.d < prev.d) found.set(best.k, { k: best.k, index, d: best.d, exact: best.d === 0 })
  })
  const kept = new Map()
  for (const x of found.values()) {
    const fam = familyKey(x.k)
    const prev = kept.get(fam)
    if (!prev || better(x, prev)) kept.set(fam, x)
  }
  window.__scanDebug = { pool: pool.length, lines: lines.length }
  return [...kept.values()].sort((a, b2) => a.index - b2.index || a.d - b2.d)
}

function detectEquip(text) {
  const T = clean(text)
  let best = null
  for (const e of equips) {
    for (const name of [clean(e.title), clean(e.english || ''), clean(e.alias || '')]) {
      if (name.length < 3) continue
      let score = 0
      if (T.includes(name)) score = name.length * 6
      else if (name.length >= 5 && hitIn(T, name, 1)) score = name.length * 3
      if (score && (!best || score > best.score)) best = { id: e.id, score }
    }
  }
  return best && best.id
}

// 把识别到的卡按可用槽位落位，返回实际装入的清单
function place(b, keys) {
  const slots = positions(b).slice()
  const placed = [], skipped = []
  for (const k of keys) {
    if (slots.includes(k)) continue
    const at = ORDER.find(n => usable(b, n, k) && !slots[n])
    if (at === undefined) { skipped.push(k); continue }
    slots[at] = k
    placed.push({ n: at, k })
  }
  return { slots, placed, skipped }
}

// ---------- 界面 ----------
function status(text) {
  const el = S.dialog && $q('#scanStatus', S.dialog)
  if (el) el.textContent = text
}
function dialogEl() {
  if (S.dialog) return S.dialog
  const d = document.createElement('dialog')
  d.className = 'ocr scan'
  d.innerHTML = `<div class="ocr-sheet">
    <div class="between"><div><small>BUILD SCAN</small><h3>配卡截图识别</h3></div><button class="link" data-scan-close>关闭 ${icon('close', 15)}</button></div>
    <div class="ocr-drop" data-scan-drop>
      <strong>把游戏里升级界面的截图拖到这里</strong>
      <span>也可以 <button class="soft" data-scan-pick>选择图片</button>，或按 Ctrl+V 直接粘贴</span>
      <small>整页截图即可，会按卡名识别 8 个常规槽、光环/架势、特殊功能与赋能；图片不会上传</small>
    </div>
    <div id="scanStatus" role="status"></div>
    <div id="scanBody"></div>
    <p class="ocr-tip">识别只管卡名，卡上的词条强化与极性请自行核对。识别不全时可以直接在编辑界面补卡。</p>
  </div>`
  document.body.append(d)
  d.addEventListener('click', e => {
    if (e.target === d) d.close()
    if (e.target.closest('[data-scan-close]')) d.close()
    if (e.target.closest('[data-scan-pick]')) pick()
  })
  const drop = $q('[data-scan-drop]', d)
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('hot') })
  drop.addEventListener('dragleave', () => drop.classList.remove('hot'))
  drop.addEventListener('drop', e => {
    e.preventDefault(); drop.classList.remove('hot')
    const f = e.dataTransfer.files && e.dataTransfer.files[0]
    if (f) scan(f)
  })
  S.dialog = d
  return d
}
function pick() {
  if (!S.input) {
    S.input = document.createElement('input')
    S.input.type = 'file'; S.input.hidden = true; S.input.accept = 'image/*'
    S.input.onchange = () => { if (S.input.files[0]) scan(S.input.files[0]) }
    document.body.append(S.input)
  }
  S.input.value = ''
  S.input.click()
}
function open() {
  if (!draft) return
  const d = dialogEl()
  if (!d.open) d.showModal()
  $q('#scanBody', d).innerHTML = ''
  status('')
}
async function scan(file) {
  if (S.busy || !draft) return
  const d = dialogEl()
  if (!d.open) d.showModal()
  S.busy = true
  $q('#scanBody', d).innerHTML = ''
  status('准备识别…')
  try {
    const { gray, bw } = await RivenOCR.prepare(file)
    const w = await RivenOCR.engine()
    status('正在识别… 0%')
    // 两遍识别：整块排版能读出手并排的卡，稀疏模式能把每张卡名单独成行，两边的行合并起来再比对
    const passes = []
    for (const [img, psm] of [[gray, '6'], [gray, '11'], [bw, '11']]) {
      await w.setParameters({ tessedit_pageseg_mode: psm, preserve_interword_spaces: '1' })
      passes.push((await w.recognize(img)).data.text)
    }
    status('正在比对卡名…')
    // 每遍单独切行：游戏界面下半部分是整本 MOD 库，遇到「所有 / 搜寻 / 消耗量」就不再往下认
    const seen = new Set(), collected = []
    for (const text of passes) {
      const raw = text.split(/[\n|]+/).map(s => s.trim()).filter(Boolean)
      const cut = raw.findIndex(l => /所有|搜寻|消耗量/.test(l))
      for (const s of (cut > 0 ? raw.slice(0, cut) : raw)) {
        const k = clean(s)
        if (!k || seen.has(k)) continue
        seen.add(k)
        collected.push(s)
      }
    }
    render(d, collected, bw.width)
  } catch (err) {
    console.error(err)
    status('识别失败：' + ((err && (err.message || err.name || String(err))) || '未知错误') + '。可以直接手动选卡。')
  } finally {
    S.busy = false
  }
}
function render(d, lines, imgW = 2600) {
  const body = $q('#scanBody', d)
  const text = lines.join('\n')
  const equip = detectEquip(text)
  const det = equip && equip !== draft.id ? equips.find(e => e.id === equip) : null
  status('')
  if (!lines.length) { body.innerHTML = '<p class="ocr-tip">没有读到文字，换一张更清晰的整页截图试试。</p>'; return }
  const base = det || draft
  const hits = matchMods(lines, base)
  if (!hits.length) {
    body.innerHTML = `<p class="ocr-tip">没认出手上的卡。${det ? '' : '如果截图来自另一件装备，请先在左侧切换装备再试。'}</p>
      <details><summary>识别原文</summary><pre>${esc(text)}</pre></details>`
    return
  }
  const rows = hits.map(h => `<label class="scan-row"><input type="checkbox" data-hit="${h.k}" checked>
    <b>${esc(items[h.k][0])}</b><small>${esc(items[h.k][1] || '')}${h.exact ? '' : ' · 按字形核对'}</small></label>`).join('')
  body.innerHTML = `${det ? `<div class="scan-equip">识别到装备 <b>${esc(det.title)}</b>，将切换到这套装备再装卡</div>` : ''}
    <small class="scan-sum">认到 ${hits.length} 张卡（每行只取最像的一张，Prime / 暗影 / 执刑官 / 镀层 与基础版只留一张）；核对后装入</small>
    <div class="scan-list">${rows}</div>
    <div class="ocr-actions"><button class="primary" data-scan-apply>装进卡槽</button><button class="soft" data-scan-all>全选</button><button class="soft" data-scan-none>清空勾选</button><button class="soft" data-scan-again>换一张</button></div>
    <details><summary>识别原文</summary><pre>${esc(text)}</pre></details>`
  const apply = $q('[data-scan-apply]', body)
  $q('[data-scan-again]', body).onclick = pick
  $q('[data-scan-all]', body).onclick = () => { body.querySelectorAll('[data-hit]').forEach(el => { el.checked = true }); apply.disabled = false }
  $q('[data-scan-none]', body).onclick = () => { body.querySelectorAll('[data-hit]').forEach(el => { el.checked = false }); apply.disabled = true }
  body.querySelectorAll('[data-hit]').forEach(el => el.onchange = () => { apply.disabled = ![...body.querySelectorAll('[data-hit]')].some(x => x.checked) })
  const chosen = () => [...body.querySelectorAll('[data-hit]')].filter(el => el.checked).map(el => el.dataset.hit)
  if (apply) apply.onclick = () => {
    const keys = chosen()
    if (!keys.length) return
    if (det) {
      draft = { ...det, riven: undefined, theme: keep('theme'), author: keep('author'), uid: draft.uid, note: keep('notes'), slots: Array(8).fill(''), extra: [], support: '', special: '' }
    }
    const res = place(draft, keys)
    draft.slots = res.slots.slice(0, 8)
    draft.support = res.slots[8]; draft.special = res.slots[9]
    draft.extra = [res.slots[10] || '', res.slots[11] || ''].filter((s, i) => i === 0 || s)
    if (!draft.slots.includes('own_riven')) delete draft.riven
    d.close()
    editor()
    toast(`已装入 ${res.placed.length} 张卡，核对后保存`)
  }
}
// 重新渲染编辑界面时保住已经输入的方案名、昵称和备注
function keep(id) {
  const el = document.getElementById(id)
  return el ? el.value : ''
}

function paste(file) {
  if (!draft || !S.dialog || !S.dialog.open) return false
  scan(file)
  return true
}

window.BuildScan = { open, scan, paste }
document.addEventListener('paste', e => {
  if (!S.dialog || !S.dialog.open) return
  const item = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith('image/'))
  if (!item) return
  const f = item.getAsFile()
  if (f) { e.preventDefault(); scan(f) }
})
})()
