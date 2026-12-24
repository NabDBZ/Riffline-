'use strict'
const {app,BrowserWindow,dialog,ipcMain,protocol,session}=require('electron')
const fs=require('node:fs/promises')
const path=require('node:path')
const {openLibrary,extensions}=require('./library.cjs')
const test=process.argv.includes('--riffline-smoke')
const entry='riffline://game/index.html'
const home=path.join(__dirname,'..','game')
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',svg:'image/svg+xml',png:'image/png'}
const sounds=new Set('cheer applause boo rock rap metal pop blues alt rave kop lantern punk disco rodeo'.split(' '))
protocol.registerSchemesAsPrivileged([{scheme:'riffline',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true}}])
app.commandLine.appendSwitch('disable-background-networking')
app.commandLine.appendSwitch('disable-component-update')
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required')
if(test){
 app.setPath('userData',require('node:fs').mkdtempSync(path.join(app.getPath('temp'),'riffline-smoke-')))
 app.commandLine.appendSwitch('enable-unsafe-swiftshader')
}
let win
function trusted(event){
 if(!win||event.sender!==win.webContents||event.senderFrame!==win.webContents.mainFrame||event.senderFrame.url!==entry)
  throw Error('Fenêtre non autorisée')
}
async function start(){
 const library=await openLibrary(path.join(app.getPath('userData'),'Crates'))
 const ses=session.defaultSession
 ses.setPermissionRequestHandler((_wc,_p,cb)=>cb(false))
 ses.setPermissionCheckHandler(()=>false)
 ses.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(_details,cb)=>cb({cancel:true}))
 protocol.handle('riffline',async request=>{
  try{
   const u=new URL(request.url),name=u.pathname.slice(1),headers={'Access-Control-Allow-Origin':'riffline://game','Cache-Control':'no-store'}
   if(request.method!=='GET'||u.search||u.hash||u.username||u.password||u.port)throw Error()
   if(u.host==='game'&&/^(atlas\/)?[a-z0-9_-]+\.(html|css|js|png|svg)$/i.test(name)){
    headers['Content-Type']=types[name.split('.').pop()]
    headers['Content-Security-Policy']="default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src riffline:; media-src 'self' blob:; base-uri 'none'; form-action 'none'"
    return new Response(await fs.readFile(path.join(home,name)),{headers})
   }
   if(u.host==='bundle'&&sounds.has(name))return new Response(await fs.readFile(path.join(home,name+'.wav')),{headers:{...headers,'Content-Type':'audio/wav'}})
   if(u.host==='local')return new Response(await library.audio(name),{headers})
  }catch{}
  return new Response(null,{status:404})
 })
 ipcMain.handle('fullscreen',e=>{trusted(e);win.setFullScreen(!win.isFullScreen())})
 ipcMain.handle('crates',async(e,msg)=>{
  trusted(e)
  if(msg.op!=='pick')return library.command(msg)
  const {response}=await dialog.showMessageBox(win,{message:'Importer de la musique',type:'question',buttons:['Fichiers','Dossier','Annuler'],cancelId:2})
  if(response===2)return []
  const result=await dialog.showOpenDialog(win,response===1?{properties:['openDirectory']}:{properties:['openFile','multiSelections'],filters:[{name:'Audio',extensions}]})
  return result.canceled?[]:library.pick(result.filePaths)
 })
 win=new BrowserWindow({width:1440,height:900,minWidth:960,minHeight:600,show:!test,
  backgroundColor:'#110e19',title:'Riffline 5.2.0 · Double Trouble',autoHideMenuBar:true,
  icon:path.join(__dirname,'..','assets','Riffline.ico'),
  webPreferences:{sandbox:true,nodeIntegration:false,contextIsolation:true,preload:path.join(__dirname,'preload.cjs'),backgroundThrottling:!test}})
 win.removeMenu()
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
 win.webContents.on('will-navigate',e=>e.preventDefault())
 win.webContents.on('will-attach-webview',e=>e.preventDefault())
 if(test){
  setTimeout(()=>app.exit(2),90000).unref()
  win.webContents.on('render-process-gone',()=>app.exit(3))
  win.webContents.on('console-message',(info)=>{if(info?.level==='error')console.error(info.message)})
 }
 await win.loadURL(entry)
 if(test){
  const result=await win.webContents.executeJavaScript(`(async()=>{
    if(!window.RifflinePC||!window.Crates?.supported()||page!=='home')throw Error('Accueil')
    await Crates.restore()
    const cards=[...document.querySelectorAll('.fsRail .fsCard')].map(el=>el.dataset.fs)
    if(cards.length!==18||new Set(cards).size!==18||cards[0]!=='arcade'||!cards.includes('coop')||!cards.includes('arena'))throw Error('Modes de jeu')
    if(document.querySelectorAll('.fsTab').length!==5||!document.querySelector('.fsPort'))throw Error('Accueil de saison')
    if(songs().length!==12||typeof require!=='undefined')throw Error('Catalogue')
    const s=await playable(songs()[0],0)
    if(!s.buffer||!chartOf(s,'lead',1).length||await Music.loadAudience()===false)throw Error('Audio')
    Shelf.front()
    if(!document.querySelector('.shelves'))throw Error('Bibliothèque')
    Locker.pogo()
    if(!document.querySelector('[data-model41] canvas.sculpt41'))throw Error('Pogo WebGL')
    cfg.excerpts=false
    mode='retro'
    lobby(0)
    if(!document.getElementById('cvArt')||Cart.ids.length!==60||!Foundry.thumbnail(157,null,150))throw Error('Cartouche 16')
    const clip=await CartAudio.render(Music.ctx,s.buffer,2,[],0,.5)
    if(clip.sampleRate!==11025||Math.abs(clip.duration-.5)>.0001)throw Error('Pocket 8')
    return [songs().length,s.buffer.duration,page,Cart.ids.length,clip.sampleRate]
  })()`,true)
  console.log('Riffline OK',result)
  app.exit(0)
 }
}
if(!test&&!app.requestSingleInstanceLock())app.quit()
else{
 app.on('second-instance',()=>{if(win){win.restore();win.focus()}})
 app.on('window-all-closed',()=>app.quit())
 app.whenReady().then(start).catch(error=>{console.error(error);if(!test)dialog.showErrorBox('Riffline','Le jeu n’a pas pu démarrer.');app.exit(1)})
}
