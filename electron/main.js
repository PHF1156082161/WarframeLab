// 桌面版外壳：起本地服务，再用窗口加载页面；关闭窗口即退出进程
const {app,BrowserWindow,shell,dialog,Menu}=require('electron')
const path=require('node:path')
const fs=require('node:fs')

process.env.WF_DESKTOP='1'
// 网页层补丁写到用户目录，便携版 exe 内的 read-only 资源照样能升级
process.env.WF_WEB_ROOT=path.join(app.getPath('userData'),'web')
try{fs.mkdirSync(process.env.WF_WEB_ROOT,{recursive:true})}catch{}
// 启动异常写日志，出问题时能直接看原因
const logFile=path.join(app.getPath('temp'),'warframelab-desktop.log')
function log(msg){
  try{fs.appendFileSync(logFile,new Date().toISOString()+' '+msg+'\n')}catch{}
}
process.on('uncaughtException',err=>{
  log('uncaughtException: '+(err&&err.stack||err))
  try{dialog.showErrorBox('启动失败',String(err&&err.message||err))}catch{}
  app.quit()
})

const server=require(path.join(__dirname,'..','server.cjs'))

let win=null
let shown=false

function open(port){
  if(shown)return
  shown=true
  win=new BrowserWindow({
    width:1320,
    height:900,
    minWidth:980,
    minHeight:680,
    backgroundColor:'#090e14',
    title:'星际工坊 · Warframe 配卡与紫卡查询',
    autoHideMenuBar:true,
    webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,spellcheck:false,webviewTag:true}
  })
  Menu.setApplicationMenu(null)
  win.loadURL('http://127.0.0.1:'+port+'/')
  // 内置浏览器分页：<webview> 只允许 http(s)，不给它 node 能力；里面点新链接就地打开，不弹新窗口
  win.webContents.on('will-attach-webview',(e,prefs)=>{
    delete prefs.preload
    prefs.nodeIntegration=false
    prefs.contextIsolation=true
    prefs.sandbox=true
  })
  // 站外链接：优先由页面里的内置浏览器分页接管；没接管时仍旧交给系统浏览器
  win.webContents.setWindowOpenHandler(({url})=>{
    if(/^https?:/i.test(url))shell.openExternal(url)
    return {action:'deny'}
  })
  win.webContents.on('will-navigate',(e,url)=>{
    if(!url.startsWith('http://127.0.0.1:')){e.preventDefault();shell.openExternal(url)}
  })
  win.on('closed',()=>{win=null})
  // 页面里的 Ctrl+F5 之类刷新保留，开发者工具只在调试时需要
  if(process.env.WF_DEV)win.webContents.openDevTools({mode:'detach'})
}
// 内置分页里的网页再点链接：就地打开，不弹新窗口、也不甩给系统浏览器
app.on('web-contents-created',(e,wc)=>{
  if(wc.getType()!=='webview')return
  wc.setWindowOpenHandler(({url})=>{
    if(/^https?:/i.test(url))wc.loadURL(url)
    return {action:'deny'}
  })
})

if(!app.requestSingleInstanceLock()){
  app.quit()
}else{
  app.on('second-instance',()=>{
    if(win){if(win.isMinimized())win.restore();win.focus()}
  })
  app.whenReady().then(()=>{
    server.once('listening',()=>open(server.address().port))
    server.once('error',err=>{
      // start() 只在端口段全占满时把错误留在外面
      dialog.showErrorBox('启动失败',String(err&&err.message||err))
      app.quit()
    })
    server.start(16738)
    // 兜底：8 秒还没起来就提示，避免窗口一直不出现
    setTimeout(()=>{
      if(shown)return
      const addr=server.address()
      if(addr&&addr.port)return open(addr.port)
      dialog.showErrorBox('启动失败','本地端口 16738-16747 都被占用，请关掉占用端口的程序后重试。')
      app.quit()
    },8000)
  })
  app.on('window-all-closed',()=>app.quit())
  app.on('before-quit',()=>{try{server.close()}catch{}})
}
