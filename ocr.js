// 紫卡截图识别（本地 OCR）
// 图片只在浏览器里处理，不上传；识别结果需人工核对后写入分析页。
// 依赖：tesseract.js + chi_sim 语言包，本地文件在 assets/tesseract/，轻量版自动改用 CDN。
(function () {
const $q = (s, r = document) => r.querySelector(s)
const CDN = {
  js: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js',
  worker: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',
  core: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.0',
  lang: 'https://cdn.jsdelivr.net/gh/tesseract-ocr/tessdata_fast@main'
}
const O = { engine: null, local: true, busy: false, dialog: null, rows: [], file: null }

// ---------- 引擎 ----------
function inject(src) {
  return new Promise((ok, no) => {
    const s = document.createElement('script')
    s.src = src; s.async = true
    s.onload = () => ok(); s.onerror = () => no()
    document.head.append(s)
  })
}
function status(text) {
  const el = O.dialog && $q('#ocrStatus', O.dialog)
  if (el) el.textContent = text
}
async function engine() {
  if (O.engine) return O.engine
  status('正在加载识别引擎…')
  let local = true
  try { await inject('assets/tesseract/tesseract.min.js') } catch { local = false; await inject(CDN.js) }
  if (!window.Tesseract) throw new Error('引擎加载失败')
  O.local = local
  const cfg = local
    ? { workerPath: 'assets/tesseract/worker.min.js', corePath: 'assets/tesseract/core', langPath: 'assets/tesseract/lang', gzip: false }
    : { workerPath: CDN.worker, corePath: CDN.core, langPath: CDN.lang, gzip: false }
  O.engine = await window.Tesseract.createWorker('chi_sim', 1, {
    ...cfg,
    cacheMethod: 'none',
    logger: m => { if (m.status === 'recognizing text') status('正在识别… ' + Math.round(m.progress * 100) + '%') }
  })
  await O.engine.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' })
  return O.engine
}

// ---------- 预处理 ----------
async function prepare(file) {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(3, Math.max(1, 1400 / bmp.width))
  const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale)
  const gray = document.createElement('canvas')
  gray.width = w; gray.height = h
  const g = gray.getContext('2d', { willReadFrequently: true })
  g.filter = 'grayscale(1) contrast(1.6)'
  g.drawImage(bmp, 0, 0, w, h)
  if (bmp.close) bmp.close()
  const src = g.getImageData(0, 0, w, h)
  const px = src.data
  let sum = 0
  for (let i = 0; i < px.length; i += 4) sum += px[i]
  const mean = sum / (px.length / 4)
  const invert = mean < 128
  const bw = document.createElement('canvas')
  bw.width = w; bw.height = h
  const bctx = bw.getContext('2d')
  const out = bctx.createImageData(w, h)
  for (let i = 0; i < px.length; i += 4) {
    let v = px[i]
    if (invert) v = 255 - v
    v = v > 148 ? 255 : 0
    out.data[i] = out.data[i + 1] = out.data[i + 2] = v
    out.data[i + 3] = 255
  }
  bctx.putImageData(out, 0, 0)
  return { gray, bw }
}

// ---------- 文本解析 ----------
const clean = s => String(s).toLowerCase()
  .replace(/[\s·・.,，。:：!！?？_\-—–'’"“”()（）\[\]【】|]/g, '')
const ALIAS = {
  '多重射击': ['多重'], '暴击几率': ['暴率'], '暴击伤害': ['暴伤'], '触发几率': ['触发几率', '触发'],
  '攻击范围': ['范围'], '装填速度': ['装填'], '弹匣容量': ['弹匣'], '攻击速度': ['攻速'],
  '对 Corpus 伤害': ['对c系伤害', '对c伤害', '对科普斯伤害'],
  '对 Grineer 伤害': ['对g系伤害', '对g伤害', '对克隆尼伤害'],
  '对 Infested 伤害': ['对i系伤害', '对i伤害', '对感染者伤害']
}
function namesFor(t) {
  const list = []
  for (let i = 0; i < stats.length; i++) {
    const base = stats[i][1]
    if (i < spliceStart && !base[t]) continue
    if (i >= spliceStart && !base[t] && !splices[i - spliceStart][1][t]) continue
    const name = statName(i, t)
    list.push({ i, name, keys: [name, ...(ALIAS[name] || [])].map(clean) })
  }
  return list
}
function scoreName(rest, keys) {
  let best = 0
  for (const key of keys) {
    if (!key || key.length < 2) continue
    if (rest.includes(key)) best = Math.max(best, key.length * 3 + 10)
    else if (key.length >= 4) {
      let j = 0
      for (const ch of rest) if (ch === key[j]) j++
      if (j >= key.length - 1) best = Math.max(best, key.length * 2)
    }
  }
  return best
}
function numOf(line) {
  const m = line.match(/([+\-−±])?\s*(?:[x×]\s*)?(\d[\d.,]*)\s*([%％])?/)
  if (!m) return null
  const sign = /[−\-]/.test(m[1] || '') ? -1 : 1
  return { sign, digits: m[2].replace(/,/g, ''), rest: line.replace(m[0], ' '), raw: m[0].trim() }
}
function values(digits, unit) {
  const out = []
  const push = v => { if (Number.isFinite(v) && !out.includes(v)) out.push(v) }
  if (digits.includes('.')) {
    const m = digits.match(/^(\d+)\.(\d+)$/)
    const one = m && m[2].length > 1 ? parseFloat(m[1] + '.' + m[2].slice(0, 1)) : null
    // 派系倍率保留两位，其余词条只应有一位小数，先把合理位数放前面
    if (unit === '×') {
      push(parseFloat(digits))
      if (one !== null) push(one)
    } else {
      if (one !== null) push(one)
      push(parseFloat(digits))
    }
  } else {
    const n = Number(digits)
    push(n)
    if (digits.length >= 2) push(n / 10)
    if (digits.length >= 3) push(n / 100)
  }
  return out
}
function fits(i, t, mode, value) {
  const test = pair => pair && value >= Math.min(pair[0], pair[1]) * 0.86 && value <= Math.max(pair[0], pair[1]) * 1.14
  const pos = bounds(i, t, mode)
  if (pos && test(pos.pair)) return 0
  const neg = mode.endsWith('1') ? bounds(i, t, mode, true) : null
  if (neg && test(neg.pair)) return 1
  return -1
}
function findWeapon(text) {
  const T = clean(text)
  let best = null
  for (const k in weapons) {
    const w = weapons[k]
    const cn = clean(w[0] || ''), en = clean(w[1] || '')
    let s = 0
    if (cn.length >= 2 && T.includes(cn)) s = cn.length * 4 + 8
    else if (en.length >= 4 && T.includes(en)) s = en.length * 2
    if (s && (!best || s > best.s)) best = { key: k, s }
  }
  return best && best.key
}
function collect(texts, t) {
  const names = namesFor(t)
  const map = new Map()
  for (const text of texts) {
    for (const line of String(text || '').split(/\n+/)) {
      const L = line.trim()
      if (!L || L.length > 48) continue
      const n = numOf(L)
      if (!n) continue
      const rest = clean(n.rest)
      if (rest.length < 2) continue
      let hit = null
      for (const nm of names) {
        const s = scoreName(rest, nm.keys)
        if (s && (!hit || s > hit.s)) hit = { i: nm.i, s }
      }
      if (!hit) continue
      const unit = stats[hit.i][2] || '%'
      const prev = map.get(hit.i)
      const cands = values(n.digits, unit).map(v => +(n.sign < 0 && v > 0 ? -v : v))
      if (prev) {
        if (hit.s > prev.s) { prev.s = hit.s; prev.raw = L; prev.cands = [...new Set([...cands, ...prev.cands])] }
        else prev.cands = [...new Set([...prev.cands, ...cands])]
      } else map.set(hit.i, { i: hit.i, s: hit.s, raw: L, cands })
    }
  }
  return [...map.values()]
}
function resolve(entries, t) {
  let best = null
  for (const mode of Object.keys(layouts)) {
    let score = 0, detail = []
    for (const e of entries) {
      let pick = null
      for (const v of e.cands) {
        const slot = fits(e.i, t, mode, v)
        if (slot >= 0) { pick = { v, slot }; break }
      }
      if (pick) { score++; detail.push({ i: e.i, v: pick.v, slot: pick.slot }) }
      else detail.push({ i: e.i, v: e.cands[0], slot: e.cands[0] < 0 ? 1 : 0 })
    }
    const penalty = Math.abs(detail.length - (+mode[0] + +mode[2])) * 0.25
    const total = score - penalty
    if (!best || total > best.total) best = { mode, total, detail, score }
  }
  if (!best) return { mode: '3+1', detail: [], score: 0 }
  return best
}

// ---------- 界面 ----------
function dialogEl() {
  if (O.dialog) return O.dialog
  const d = document.createElement('dialog')
  d.className = 'ocr'
  d.innerHTML = `<div class="ocr-sheet">
    <div class="between"><div><small>RIVEN SCAN</small><h3>紫卡截图识别</h3></div><button class="link" data-ocr-close>关闭 ${icon('close', 15)}</button></div>
    <div class="ocr-drop" data-ocr-drop>
      <strong>把卡面截图拖到这里</strong>
      <span>也可以 <button class="soft" data-ocr-pick>选择图片</button>，或按 Ctrl+V 直接粘贴</span>
      <small>只识别卡面上的武器名和词条数值，图片不会上传</small>
    </div>
    <div id="ocrStatus" role="status"></div>
    <form id="ocrForm" hidden></form>
    <p class="ocr-tip">识别用于省去手输，结果请对照卡面核对，不对的地方直接改。同一张卡第一次识别需要先载入约 3 MB 的语言包，之后走浏览器缓存。</p>
  </div>`
  document.body.append(d)
  d.addEventListener('click', e => {
    if (e.target === d) d.close()
    if (e.target.closest('[data-ocr-close]')) d.close()
    if (e.target.closest('[data-ocr-pick]')) pick()
  })
  const drop = $q('[data-ocr-drop]', d)
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('hot') })
  drop.addEventListener('dragleave', () => drop.classList.remove('hot'))
  drop.addEventListener('drop', e => {
    e.preventDefault(); drop.classList.remove('hot')
    const f = e.dataTransfer.files && e.dataTransfer.files[0]
    if (f) scan(f)
  })
  O.dialog = d
  return d
}
let input = null
function pick() {
  if (!input) {
    input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = () => { if (input.files[0]) scan(input.files[0]) }
    document.body.append(input)
  }
  input.value = ''
  input.click()
}
function open() {
  const d = dialogEl()
  if (!d.open) d.showModal()
  status('')
  $q('#ocrForm', d).hidden = true
  $q('#ocrForm', d).innerHTML = ''
}
async function scan(file) {
  if (O.busy) return
  const d = dialogEl()
  if (!d.open) d.showModal()
  O.busy = true; O.file = file
  const form = $q('#ocrForm', d)
  form.hidden = true
  status('准备识别…')
  try {
    const { gray, bw } = await prepare(file)
    const w = await engine()
    status('正在识别… 0%')
    const a = await w.recognize(gray)
    const b = await w.recognize(bw)
    status('正在解析词条…')
    form.innerHTML = renderResult([a.data.text, b.data.text], [gray, bw])
    form.hidden = false
    status('识别完成，请核对后应用')
  } catch (err) {
    console.error(err)
    status('识别失败：' + (err && err.message ? err.message : '未知错误') + '。可换一张更清晰的卡面截图重试。')
  } finally {
    O.busy = false
  }
}
function renderResult(texts, canvases) {
  const joined = texts.join('\n')
  let key = findWeapon(joined)
  const t = key ? weapons[key][2] : 0
  const entries = collect(texts, t)
  const res = resolve(entries, t)
  if (!key && entries.length) key = 'torid'
  const names = key ? namesFor(weapons[key][2]) : []
  const options = names.map(n => `<option value="${n.i}">${esc(n.name)}</option>`).join('')
  const rowsData = res.detail.slice()
  while (rowsData.length < 4) rowsData.push({ i: null, v: '', slot: 0 })
  const rowsHtml = rowsData.map((row, j) => `<tr>
      <td><select data-row="${j}" data-part="i"><option value="">—</option>${names.map(n => `<option value="${n.i}" ${n.i === row.i ? 'selected' : ''}>${esc(n.name)}</option>`).join('')}</select></td>
      <td><input data-row="${j}" data-part="v" type="number" step="any" value="${row.v === '' ? '' : row.v}"></td>
      <td><select data-row="${j}" data-part="s"><option value="0" ${row.slot ? '' : 'selected'}>正面</option><option value="1" ${row.slot ? 'selected' : ''}>负面</option></select></td>
    </tr>`).join('')
  const weaponOptions = Object.keys(weapons).sort((a, b) => weapons[a][0].localeCompare(weapons[b][0], 'zh'))
    .map(k => `<option value="${k}" ${k === key ? 'selected' : ''}>${esc(weapons[k][0])}${weapons[k][1] ? ' · ' + esc(weapons[k][1]) : ''}</option>`).join('')
  const modes = Object.keys(layouts).map(m => `<option value="${m}" ${m === res.mode ? 'selected' : ''}>${m}</option>`).join('')
  const low = res.score < Math.min(2, res.detail.length)
  setTimeout(() => {
    const form = O.dialog && $q('#ocrForm', O.dialog)
    if (!form) return
    const wSel = $q('#ocrWeapon', form)
    if (wSel) wSel.onchange = () => rebuild(wSel.value, $q('#ocrMode', form).value, form)
    const mSel = $q('#ocrMode', form)
    if (mSel) mSel.onchange = () => rebuild(wSel.value, mSel.value, form)
    $q('[data-ocr-apply]', form) && $q('[data-ocr-apply]', form).addEventListener('click', e => { e.preventDefault(); apply(form) })
    $q('[data-ocr-again]', form) && $q('[data-ocr-again]', form).addEventListener('click', e => { e.preventDefault(); pick() })
  }, 0)
  return `<div class="ocr-head">
      <label>武器<select id="ocrWeapon">${weaponOptions}</select></label>
      <label>组合<select id="ocrMode">${modes}</select></label>
      <small>${low ? '有词条没对上，下面可以手动指定' : '已按区间推断组合与正负'}</small>
    </div>
    <table class="ocr-table"><thead><tr><th>词条</th><th>数值</th><th>位置</th></tr></thead><tbody>${rowsHtml}</tbody></table>
    <details><summary>识别原文</summary><pre>${esc(joined.trim())}</pre></details>
    <div class="ocr-actions"><button class="primary" data-ocr-apply>应用到紫卡分析</button><button class="soft" data-ocr-again>换一张</button></div>`
}
function rebuild(key, mode, form) {
  const t = weapons[key][2]
  const names = namesFor(t)
  const current = [...form.querySelectorAll('select[data-part="i"]')].map(s => s.value)
  const options = names.map(n => `<option value="${n.i}">${esc(n.name)}</option>`).join('')
  form.querySelectorAll('select[data-part="i"]').forEach((s, j) => {
    s.innerHTML = `<option value="">—</option>${options}`
    s.value = current[j]
  })
  form.querySelectorAll('select[data-part="s"]').forEach(s => {
    s.disabled = !mode.endsWith('1')
    if (s.disabled) s.value = '0'
  })
}
function apply(form) {
  const key = $q('#ocrWeapon', form).value
  const pickMode = $q('#ocrMode', form).value
  const measurements = {}
  for (const row of form.querySelectorAll('tr')) {
    const sel = row.querySelector('select[data-part="i"]')
    const val = row.querySelector('input[data-part="v"]')
    const slot = row.querySelector('select[data-part="s"]')
    if (!sel || !val) continue
    const i = sel.value === '' ? null : Number(sel.value)
    const v = parseFloat(val.value)
    if (i === null || !Number.isFinite(v)) continue
    const n = slot && pickMode.endsWith('1') ? Number(slot.value) : 0
    measurements[i + ',' + n] = String(v)
  }
  weapon = key
  mode = pickMode
  styleKey = 'auto'
  rivenInput.set(key + '_' + pickMode, measurements)
  if (O.dialog) O.dialog.close()
  if (location.hash !== '#riven') go('riven')
  else render()
  toast('已填入识别结果，请核对区间位置')
}

// ---------- 挂载 ----------
function mount(el) {
  if (!el) return
  el.innerHTML = `<div class="ocr-entry">
    <div><strong>有现成的紫卡截图？</strong><span>上传或粘贴卡面，自动识别武器与四行词条，再进公式核数值。</span></div>
    <button class="soft" data-ocr-open>上传紫卡截图</button>
  </div>`
  el.querySelector('[data-ocr-open]').onclick = open
}
window.RivenOCR = { mount, open, scan }
document.addEventListener('click', e => {
  if (e.target.closest('[data-ocr]')) { e.preventDefault(); open() }
})
document.addEventListener('paste', e => {
  if (page !== 'riven' && !(O.dialog && O.dialog.open)) return
  const item = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith('image/'))
  if (!item) return
  const f = item.getAsFile()
  if (f) { e.preventDefault(); scan(f) }
})
})()
