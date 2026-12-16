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
const O = { engine: null, local: true, busy: false, dialog: null, preview: null }

// ---------- 引擎 ----------
function inject(src) {
  return new Promise((ok, no) => {
    const s = document.createElement('script')
    s.src = src; s.async = true
    s.onload = () => ok(); s.onerror = () => no(new Error('识别引擎未加载，请检查网络或使用完整版'))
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
  let local = !liteEdition
  if(local){
    try { await inject('assets/tesseract/tesseract.min.js') } catch { local = false }
  }
  if(!local)await inject(CDN.js)
  if (!window.Tesseract) throw new Error('引擎加载失败')
  O.local = local
  // 引擎在 blob: 里的 worker 中运行，相对路径会被当成非法地址，这里统一换成绝对地址
  const abs = u => { try { return new URL(u, document.baseURI).href } catch { return u } }
  const cfg = local
    ? { workerPath: abs('assets/tesseract/worker.min.js'), corePath: abs('assets/tesseract/core'), langPath: abs('assets/tesseract/lang'), gzip: false }
    : { workerPath: CDN.worker, corePath: CDN.core, langPath: CDN.lang, gzip: false }
  let timer
  try {
    O.engine = await Promise.race([window.Tesseract.createWorker('chi_sim', 1, {
    ...cfg,
    cacheMethod: 'write',
    errorHandler: err => console.warn(err),
    logger: m => { if (m.status === 'recognizing text') status('正在识别… ' + Math.round(m.progress * 100) + '%') }
  }),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('识别引擎加载超时')),35000)})])
  } finally { clearTimeout(timer) }
  await O.engine.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' })
  return O.engine
}

// ---------- 预处理 ----------
async function prepare(file, maxDim = 2600) {
  const bmp = await createImageBitmap(file)
  // 小图（视频截帧、压缩图）先放大到长边够宽再识别，否则卡名小字直接糊成一团
  const scale = Math.min(3, Math.max(1, 1800 / bmp.width), maxDim / Math.max(bmp.width, bmp.height))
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
  '伤害':['基础伤害','基伤','近战伤害'], '弹药上限':['弹药最大值','备弹'], '变焦':['缩放','瞄准倍率'],
  '投射物速度':['弹速','投射物飞行速度','投掷物飞行速度','投射物飞行速率'],
  '后坐力':['后座力','后坐','后座'], '暴击几率':['暴率','暴击率','暴击概率'], '触发几率':['触发率','触发概率','触发'],
  '多重射击': ['多重'], '暴击伤害': ['暴伤'],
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
    const name = statName(i, t).replace(" *","")
    list.push({ i, name, keys: [name, ...(ALIAS[name] || []), ...(name.endsWith('伤害')&&name.length===4?[name.slice(0,2)]:[])].map(clean) })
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
  line = line.normalize('NFKC').replace(/[—–﹣]/g,'-').replace(/(\d)\s*[,，。.]\s*(?=\d)/g,'$1.').replace(/(\d)\s+(?=\d)/g,'$1')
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
  const test = pair => pair && value >= Math.min(...pair) && value <= Math.max(...pair)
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
      else {
        const v=e.cands[0], neg=e.i===16?v>0:stats[e.i][2]==='×'?v<1:v<0
        detail.push({i:e.i,v,slot:+neg})
      }
    }
    const neg=detail.filter(x=>x.slot).length
    const penalty = Math.abs(detail.length-neg-(+mode[0])) + 1.5*Math.abs(neg-(+mode[2]))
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
    <div class="ocr-review"><img id="ocrPreview" alt="原始卡面" hidden><form id="ocrForm" hidden novalidate></form></div>
    <p class="ocr-tip">识别用于省去手输，结果请对照卡面核对，不对的地方直接改。初次识别需加载中文语言包。完整版内置，轻量版需联网获取。</p>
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
  d.addEventListener('close',()=>{
    if(O.preview)URL.revokeObjectURL(O.preview)
    O.preview=null
    $q('#ocrPreview',d).hidden=true
  })
  O.dialog = d
  return d
}
let input = null
function pick() {
  if (!input) {
    input = document.createElement('input')
    input.type = 'file'; input.hidden = true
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
  if(O.busy)return
  status('')
  $q('#ocrForm', d).hidden = true
  $q('#ocrForm', d).innerHTML = ''
}
async function scan(file) {
  if (O.busy) return
  const d = dialogEl()
  if (!d.open) d.showModal()
  O.busy = true
  const preview=$q('#ocrPreview',d)
  if(O.preview)URL.revokeObjectURL(O.preview)
  O.preview=URL.createObjectURL(file)
  preview.src=O.preview; preview.hidden=false
  const form = $q('#ocrForm', d)
  form.hidden = true
  form.innerHTML = ''
  status('准备识别…')
  try {
    const { gray, bw } = await prepare(file)
    const w = await engine()
    status('正在识别… 0%')
    const a = await w.recognize(gray)
    const b = await w.recognize(bw)
    status('正在解析词条…')
    renderResult(form,[a.data.text,b.data.text])
    form.hidden = false
    status('请对照原图核对武器、词条和数值')
  } catch (err) {
    console.error(err)
    renderResult(form,[]); form.hidden=false
    status('识别失败：' + (err && err.message ? err.message : '未知错误') + '。可以直接手动录入。')
  } finally {
    O.busy = false
  }
}
function renderResult(form,texts) {
  const joined=texts.join('\n'), detected=findWeapon(joined)
  const options=Object.keys(weapons).sort((a,b)=>weapons[a][0].localeCompare(weapons[b][0],'zh'))
    .map(k=>`<option value="${k}" ${k===detected?'selected':''}>${esc(weapons[k][0])} · ${esc(weapons[k][1])}</option>`).join('')
  form.innerHTML=`<div class="ocr-head">
    <label>武器<select id="ocrWeapon"><option value="">未识别，请选择武器</option>${options}</select></label>
    <label>组合<select id="ocrMode">${Object.keys(layouts).map(m=>`<option>${m}</option>`).join('')}</select></label></div>
    <div id="ocrRows"></div>
    <div id="ocrAnalysis"></div><p id="ocrError" role="alert"></p>
    <div class="ocr-actions"><button class="primary" data-ocr-apply>应用到紫卡分析</button><button type="button" class="soft" data-ocr-again>换一张</button></div>
    <details><summary>识别原文</summary><pre>${esc(joined.trim())}</pre></details>`
  const choice=$q('#ocrWeapon',form), combo=$q('#ocrMode',form), body=$q('#ocrRows',form)
  const error=$q('#ocrError',form), analysis=$q('#ocrAnalysis',form)
  const submit=$q('[data-ocr-apply]',form)
  $q('[data-ocr-again]',form).onclick=pick
  let plan,rows=[],t
  function rebuild(){
    const k=choice.value
    body.innerHTML=analysis.innerHTML=error.textContent=''
    rows=[]
    if(!k){submit.disabled=true;error.textContent='请先确认武器，选择后将重新解析识别原文。';return}
    t=weapons[k][2]
    plan=currentPlan(k,k===weapon?styleKey:'auto')
    const entries=collect(texts,t).filter(e=>plan.positives.includes(e.i)||plan.negatives.includes(e.i))
    const res=resolve(entries.slice(0,4),t)
    combo.value=entries.length?res.mode:mode
    body.innerHTML=`<small>识别到 ${entries.length} 项${entries.length>4?'，仅列出前 4 项':''} · 更换武器将重新解析 · 正负按卡面效果选择</small>`
    for(let j=0;j<4;j++){
      const row=document.createElement('div')
      row.className='ocr-line'
      row.innerHTML=`<select aria-label="词条 ${j+1}" data-part="i"></select>
        <input type="number" step="any" placeholder="数值" aria-label="数值 ${j+1}" data-part="v">
        <select data-part="s" aria-label="位置 ${j+1}"><option value="0">正面</option><option value="1">负面</option></select>`
      body.append(row)
      const [id,value,side]=row.children, entry=res.detail[j]
      side.value=String(entry?.slot??0)
      value.value=entry?.v??''
      function items(selected){
        const neg=side.value==='1',ids=neg?plan.negatives:plan.positives
        id.innerHTML='<option value="">选择词条</option>'+ids.map(i=>`<option value="${i}" ${selected===i?'selected':''}>${rollOption(plan,i,t,neg)}</option>`).join('')
      }
      items(entry?.i)
      side.onchange=()=>{items(id.value===''?null:+id.value);review()}
      rows.push({id,value,side})
    }
    review()
  }
  function review(){
    if(!choice.value)return
    const m=combo.value,values={},seen=new Set()
    let msg='',pos=0,neg=0,fused=0
    for(const {id,value,side} of rows){
      if(!id.value&&!value.value)continue
      if(!id.value||!Number.isFinite(value.valueAsNumber)){msg='请补全词条和数值，或清空未使用的行。';continue}
      const i=+id.value,n=+side.value
      if(seen.has(i)){msg='同一张卡不能有重复词条。';continue}
      seen.add(i)
      if(i>=spliceStart)fused++
      if(n)neg++;else pos++
      values[i+','+n]=String(value.valueAsNumber)
    }
    if(fused>1)msg='一张卡最多包含一个融合词条。'
    if(!msg&&(pos!==+m[0]||neg!==+m[2]))msg=`当前 ${pos} 正 ${neg} 负，请补齐词条或更改组合。`
    error.textContent=msg
    submit.disabled=!!msg
    analysis.innerHTML=rollReport(plan,t,m,values)
    return msg?null:values
  }
  choice.onchange=rebuild
  form.oninput=e=>{if(e.target!==choice)review()}
  form.onsubmit=e=>{
    e.preventDefault()
    const values=review()
    if(!values)return
    if(weapon!==choice.value)styleKey='auto'
    weapon=choice.value;mode=combo.value
    rivenInput.set(weapon+'_'+mode,values)
    const fused=Object.keys(values).map(k=>parseInt(k,10)).find(i=>i>=spliceStart)
    if(fused!==undefined)fusionPick.set(weapon,fused)
    O.dialog.close()
    if(location.hash!=='#riven')go('riven')
    else render()
    requestAnimationFrame(()=>document.querySelector('.rbox')?.scrollIntoView())
    toast('已应用，切换路线可重新评估本卡')
  }
  rebuild()
}

// ---------- 挂载 ----------
function mount(el) {
  if (!el) return
  el.innerHTML = `<div class="ocr-entry">
    <div><strong>有现成的紫卡截图？</strong><span>上传或粘贴卡面，本地识别武器和词条，核对区间、推荐顺序与致命负。</span></div>
    <button class="soft" data-ocr-open>上传紫卡截图</button>
  </div>`
  el.querySelector('[data-ocr-open]').onclick = open
  el.ondragover=e=>{e.preventDefault();el.classList.add('hot')}
  el.ondragleave=()=>el.classList.remove('hot')
  el.ondrop=e=>{
    e.preventDefault();el.classList.remove('hot')
    const f=e.dataTransfer.files[0]
    if(f?.type.startsWith('image/'))scan(f)
  }
}
window.RivenOCR = { mount, open, scan, engine, prepare }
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
