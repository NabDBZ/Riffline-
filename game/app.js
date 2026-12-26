'use strict'
const $=id=>document.getElementById(id),ui=$('ui'),hud=$('hud'),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),wrap=(n,m)=>(n%m+m)%m
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const fmt=n=>Math.floor(Math.max(0,n)/60)+':'+String(Math.floor(Math.max(0,n)%60)).padStart(2,'0'), num=n=>n.toLocaleString('fr-CA'), signed=v=>(v>0?'+':'')+v+' ms'
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const defaults=[4096,8192,32768,16384,256,1,2],colors=['#5df288','#ff4458','#ffda3c','#439eff','#ff8b32'],labels=['Vert','Rouge','Jaune','Bleu','Orange','Médiator ↑','Médiator ↓']
const cfg={house:-1,audience:-1,fx:1,excerpts:true,crowd:75,live:true,role:0,diff:0,theme:0,strum:true,vol:70,audio:0,visual:0,speed:1,binding:read('kramer',defaults),hid:read('riffMap',[]),...read('prefs2',{})}
if(cfg.binding.length!==7||new Set(cfg.binding).size!==7)cfg.binding=defaults.slice()
function saveCfg(){save('prefs2',cfg);Music.volume(cfg.vol/100)}
saveCfg()
const roles=['Lead','Rythmique','Basse'],roleIds=['lead','rhythm','bass'],roleInfo=['Joue les riffs et les mélodies dans le haut du mix.','Suis les attaques et les accents des accords.','Ancre le groupe avec les fréquences graves.'],levels=['Débutant','Intermédiaire','Difficile'],themes=['Auto','Fournaise','Orage','Néon','Givre'],themeIds=['','inferno','volt','neon','frost'],modeNames={tube:'YouTube',face52:'Riffline',retro:'Rétro 16',season:'Saison 1',market:'Boutique',overdrive:'Overdrive',arcade:'Arcade',practice:'Studio',tour:'Tournée',arena:'Survie 2.0',loge:'La loge',shelf:'Bibliothèque',control:'Régie',tutorial:'Tutoriel'}
const modeKeys=['arcade','tour','arena','practice','tutorial','loge','shelf','control','overdrive','market','season','retro']
const shapes={bolt:'M14 2 4 14h7l-1 8 10-13h-7z',gear:'M10 2h4l.7 2.7 2.3 1.2 2.6-.7 2 3.5-2 2v2.6l2 2-2 3.5-2.6-.7-2.3 1.2L14 22h-4l-.7-2.7L7 18l-2.6.8-2-3.5 2-2v-2.6l-2-2 2-3.5 2.6.7 2.3-1.2z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',next:'m7 3 10 9-10 9',prev:'m17 3-10 9 10 9',play:'M6 3v18l14-9z',add:'M12 3v18M3 12h18',fire:'M12 22C0 21 3 11 8 7c0 3 2 4 2 4 3-3 2-8 1-10 11 6 14 20 1 21zM10 21q-3-3 3-8 4 6 0 8',disc:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M6 10q1-4 5-4m2 12q4-1 5-4',shield:'M12 2 3 6v6q1 6 9 10 8-4 9-10V6zM8 12l3 3 5-6',heart:'M12 21 3 12C-2 5 7 0 12 6 17 0 26 5 21 12z',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',time:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 5v7l4 3',up:'M12 22V3M4 11l8-8 8 8',sound:'M4 10v4M8 6v12M12 2v20M16 6v12M20 9v6'}
const icon=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+shapes[n]+'"/></svg>'
const logo='<svg viewBox="0 0 571 143" aria-label="Riffline"><g fill="currentColor" transform="translate(34 10) skewX(-15)"><path fill-rule="evenodd" d="M0 124V4h62l13 12v43L58 71l22 39-34 5-18-40v44zm28-94v24h16l3-4V30z"/><path d="M83 4h28v102l-28 5zM120 4h68v25h-40v14h31v25h-31v35l-28 2zM195 4h65l-10 25h-27v14h23l-9 25h-14v34h-28zM287 4h28v73h28v27l-56-2zM351 4h28v103l-28-2zM388 4h27l20 47V4h27v112l-27-4-20-47v45l-27-2zM471 4h60v26h-33v16h25v24h-25v23l34 8v26l-61-10z"/><path fill="#ff5425" d="M265 0h21l-18 44h17l-48 87 14-63h-13z"/></g></svg>'
let page='',mode='arcade',focus=0,active=[],actions=[],onBack=()=>{},unit='',prev=0,held=new Set(),learn=-1,cal=null,session=null,run=null,selected=0,section=0,tempo=2,imports=[],cache=new Map(),tutorialStep=0,fromSettings='home',toastTimer
const testSong=Music.catalog[0]
function chartOf(song,role,difficulty){
 if(song.mixNotes)return song.mixNotes.map(n=>({...n}))
 const ns=song.charts?song.charts[role][difficulty].map(([t,l,h,a,event,accent,p,q,b])=>({t:t*.001,l,hold:h*.001,tap:!!a,event,accent:!!accent,pitch:p?p/10:null,clarity:(q||0)*.01,harmony:(b||0)*.01})):Music.chart(song,role,difficulty)
 return Phrasing.frets(ns,song,role,difficulty)
}
function partsOf(song){
 let cues=song.cues?.length>1?song.cues:[0,song.duration/3,2*song.duration/3]
 return cues.map((t,i)=>({t,end:cues[i+1]||song.duration,name:(song.sections?.[i]||'Partie '+(i+1))+' · '+fmt(t)}))
}
const records=read('records',{}),songs=()=>[...Music.catalog,...imports],chosen=()=>songs()[selected]||Music.catalog[0]
function toast(s){$('toast').textContent=s;$('toast').className='open';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').className='',3000)}
function btn(text,fn,cls='btn',extra=''){let i=actions.push(fn)-1;return '<button class="'+cls+'" data-n="'+i+'" '+extra+'>'+text+'</button>'}
function highlight(index,scroll=false){
 if(!active.length)return
 active[focus]?.classList.remove('on');focus=wrap(index,active.length);let el=active[focus];el.classList.add('on')
 if(scroll)el.scrollIntoView({block:'nearest'})
 Audition.sync();Arena.hint(focus);if(page==='rushHub')Rush.hint(focus);if(page==='market')Shop.hint(focus);if(page==='locker')Locker.hint(focus);if(page==='pieces')Pieces.hint(focus)
 if(page==='seasonPass')Season.hint(focus);if(page==='seasonJournal')Season.log(focus)
 if(page==='home')Frontstage.paint(active[focus])
}
function mount(markup,at=0){
 ui.innerHTML=markup;active=[...ui.querySelectorAll('[data-n]')];focus=0
 active.forEach((b,i)=>{b.onclick=e=>{highlight(i);activate(e.target.closest('.choice .value svg:first-child')?-1:1)};b.onmousemove=()=>{if(i!==focus)highlight(i)}})
 highlight(at,true);if(page==='lobby'&&!active[focus]?.classList.contains('pick'))ui.querySelector('.selected')?.scrollIntoView({block:'nearest'});updateDevice();Shop.mounted();RivalMotion.poster()
}
function activate(dir=1){const el=active[focus];if(el){Music.sfx('select');actions[+el.dataset.n]?.(dir)}}
function clear(p,back){if(window.Foundry&&p!=='pause'){Foundry.stop();Players.stop()}if(p==='load'||p==='game'){$('toast').className='';clearTimeout(toastTimer)}Audition.enter(p);page=p;window.Touch?.view(p);actions=[];active=[];learn=-1;onBack=back||home;document.body.className=p==='home'?'home':p==='game'||p==='pause'?'inplay':p==='settings'||p==='cal'?'settings':'lobby '+mode;hud.hidden=!['game','pause'].includes(p)}
function back(){if(page==='powers'&&Drive.exitLearn())return;if(learn>=0){learn=-1;settings(focus);return}Music.sfx('back');onBack()}
const dot=i=>'<i class="pip" style="--color:'+colors[i]+'"></i>'
function shell(content,at=0,right=''){
 const top='<nav>'+(page==='home'?'':'<button class="word" onclick="back()" title="Retour">'+logo+'</button>')+'<div class="line">'+Audition.bar()+'<button class="tag" id="device" onclick="openSettings()" title="Guitare et calibration"></button><button class="gear" title="Plein écran" onclick="full()">'+icon('full')+'</button><button class="gear" title="Réglages" onclick="openSettings()">'+icon('gear')+'</button></div></nav>'
 const foot='<footer><div class="line"><span class="hint"><span class="key">↑ ↓</span> Parcourir</span><span class="hint">'+dot(0)+' Valider</span>'+(page==='home'?'<button class="hint" onclick="openSettings()">'+dot(4)+' Réglages</button>':'<button class="hint" onclick="back()">'+dot(1)+' Retour</button>')+'</div><div class="line">'+(right||'<span class="hint"><span class="key">↵</span> Valider</span><span class="hint"><span class="key">Échap</span> Retour</span>')+'</div></footer>'
 mount('<div class="page">'+top+'<main>'+content+'</main>'+foot+'</div>',at)
}
function full(){if(Platform.web)return Platform.fullscreen();window.RifflinePC?window.RifflinePC.fullscreen():window.webkit?.messageHandlers.fullscreen.postMessage(1)}
function title(k,h){return '<div class="title"><small>'+k+'</small><h2>'+h+'</h2></div>'}
function updateDevice(){let e=$('device');if(e){e.classList.toggle('ok',!!unit&&!unit.includes('indisponible')&&!unit.includes('attente'));e.innerHTML='<i></i>'+safe(unit||(Touch.active()?Face52.t('Écran tactile','Touch screen'):'Clavier · '+Keys.frets()))}}
function device(s){
 const lostFirst=unit.includes('Kramer Guitar · USB actif')&&!s.includes('Kramer Guitar · USB actif')
 const lostSecond=unit.includes('J2 · Kramer USB actif')&&!s.includes('J2 · Kramer USB actif')
 const lost=lostFirst||unit.includes('USB actif')&&!s.includes('USB actif')
 unit=s;updateDevice()
 if(lost||lostSecond&&session?.p2){
  if(lost){Drive.disconnect();prev=0;held.clear()}
  Partner52.clearKeys()
  if(page==='game')pauseGame()
  toast((lost?'':'J2 · ')+'Guitare déconnectée')
 }
}
function home(at=10){
 Music.stop();session=null;run=null;clear('home',()=>Frontstage.reset());mode='arcade'
 Frontstage.render(at)
}
function choice(label,value,fn,cls='choice'){
 return btn('<small>'+label+'</small><span class="value">'+icon('prev')+safe(value)+icon('next')+'</span>',fn,cls)
}
function cycle(label,key,values){
 return choice(label,values[cfg[key]],d=>{cfg[key]=wrap(cfg[key]+d,values.length);saveCfg();lobby(focus)})
}
const cover=s=>Shelf.art(s)
async function getParts(s){
 if(s.local44)return Crates.parts(s)
 return s
}
const recordKey=s=>['live4',mode,s.id,cfg.role,cfg.diff,+cfg.strum].join('.')
async function preview(){
 const meta=chosen()
 let song=meta
 if(!meta.charts&&!meta.parts){waiting('Préparation des partitions');try{song=meta.local44?await getParts(meta):await loadSong(meta)}catch(err){lobby();toast(err.message);return}}
 clear('preview',()=>lobby())
 let current=cfg.role
 const levelsUI=levels.map((v,d)=>{
 let ns=chartOf(song,roleIds[current],d)
 articulation(ns,{song,role:current,to:song.endAt||song.duration,diff:d});Drive.arrange(ns,song,current,d)
 let buckets=Array.from({length:90},()=>[0,0,0,0,0])
 for(let n of ns)for(let l of n.lanes||[n.l])buckets[Math.min(89,Math.floor(n.t/song.duration*90))][l]++
 let max=Math.max(1,...buckets.map(v=>v.reduce((x,y)=>x+y,0)))
 let bars=buckets.map((v,j)=>{let sum=0;return v.map((n,i)=>{let y=n*48/max;sum+=y;return '<rect fill="'+colors[i]+'" x="'+j*5+'" y="'+(50-sum)+'" width="3.7" height="'+y+'"/>'}).join('')}).join('')
 return btn('<div><h3>'+v+'</h3><p>'+(3+d)+' couleurs · ±'+[195,144,105][d]+' ms</p></div><svg viewBox="0 0 450 52" preserveAspectRatio="none">'+bars+'</svg><div><h3>'+ns.length+' notes</h3><p>'+(ns.filter(n=>n.lanes).length+' accords · '+ns.filter(n=>n.tap).length+' liaisons')+'</p></div>',()=>{cfg.diff=d;saveCfg();lobby()},'choice plot')
 }).join('')
 let role=choice('Partie',roles[current],dir=>{cfg.role=wrap(cfg.role+dir,3);saveCfg();preview();highlight(3)})
 shell(title(safe(song.artist)+' · '+song.bpm+' BPM · '+fmt(Math.round(song.duration)),'<span class="clip">'+safe(song.title)+'</span>')+'<div class="stack graphs">'+levelsUI+role+'<p>Chaque barre montre les couleurs à jouer. Un trait horizontal relie les couleurs d’un accord. Gratte-les ensemble une seule fois.</p><p>'+(song.grid||song.charts?'Les chevrons dorés signalent les accents. Garde la même touche pour les notes répétées. Joue les anneaux sans gratter. Après un raté, gratte le chevron de reprise.':'Les notes suivent les parties composées pour ce titre.')+'</p></div>',cfg.diff)
}

function lobby(at){
 if(mode==='face52')return Face52.setup(at)
 clear('lobby',()=>mode==='tour'?Face52.career():home(modeKeys.indexOf(mode)));session=null;run=null
 if(mode==='retro')return Retro.setup(at)
 let s=chosen(),tour=mode==='tour',studio=mode==='practice'
 const mission=tour?'Ouvre la tournée avec ce titre. Les trois autres concerts sont tirés au sort.':studio?'Isole une section et répète-la à ton rythme.':'Enchaîne 20 notes pour doubler tes points pendant huit secondes.'
 let pieces=partsOf(s)
 if(section>pieces.length)section=0
 const browse=btn(icon('disc')+' Bibliothèque',()=>Shelf.open(i=>{selected=i;section=0;lobby()},()=>lobby()),'btn')
 const collection=choice('Album',Shelf.album(s),d=>{selected=Shelf.nav(selected,d);section=0;lobby(1)})
 const list=Shelf.localRows(s).map(({t:a,i},j)=>btn(cover(a)+'<div><b>'+safe(a.title)+'</b><small>'+safe(a.artist)+' · '+a.bpm+' BPM</small></div><span class="pill">'+fmt(Math.round(a.duration))+'</span>',()=>{selected=i;section=0;lobby(j+2)},'pick'+(selected===i?' selected':''),Audition.tag(a))).join('')
 let pick='<div class="fileactions more52">'+btn(icon('add')+' Importer',()=>Crates.open(()=>lobby(),()=>lobby()),'btn')+btn(icon('sound')+' Partitions',preview,'btn')+(mode==='arcade'?btn(icon('bolt')+Face52.t('Modes & duo','Modes & duo'),()=>{const slot=focus;Face52.collection(()=>{mode='arcade';lobby(slot)})}):btn(icon('bolt')+Face52.t('Gestes','Techniques'),()=>{const slot=focus;Feel52.guide(()=>lobby(slot))}))+'</div>'
 let info=Shelf.trackInfo(s,roleIds[cfg.role],cfg.diff,studio?section:0)
 let options=cycle('Rôle', 'role',roles)+'<p class="desc">'+Hall.tip(s,cfg.role)+'<br><b class="hot">'+(info===null?'':info+' notes · ')+(3+cfg.diff)+' couleurs'+' · ±'+[195,144,105][cfg.diff]+' ms</b></p>'+cycle('Niveau','diff',levels)+Hall.tag(s)+choice('Jeu',cfg.strum?'Médiator':'Touches seules',()=>{cfg.strum=!cfg.strum;saveCfg();lobby(focus)})
 if(studio)options+=choice('Vitesse',['70 %','85 %','100 %'][tempo],d=>{tempo=wrap(tempo+d,3);lobby(focus)})+choice('Boucle',['Intégrale',...pieces.map(p=>p.name)][section],d=>{section=wrap(section+d,pieces.length+1);lobby(focus)})
 if(!studio)options+=btn(icon('bolt')+' Ultime · '+Drive.powers[cfg.power40??0][0],()=>{let pos=focus;Drive.open(()=>lobby(pos))},'btn modifyDrive')
 const go=btn(icon('play')+(tour?'Tracer la route':studio?'Répéter':'Jouer'),()=>tour?newRun():launch(s),'cta')
 shell(title(({tour:'Roguelike   /   Une vie · Quatre dates',arcade:'Concert libre   /   Jeu solo',practice:'Répétition   /   En boucle'})[mode],modeNames[mode])+'<div class="layout"><div class="stack"><p class="desc">'+mission+'</p>'+browse+collection+'<div class="list stack">'+list+'</div>'+pick+'<small>'+(s.id==='freeze'||s.vault?'◎ Sans gratter  ·  Traînée = maintenir':s.local44?'Analyse enregistrée · Fichier local':s.id.startsWith('local-')?'Mix analysé · Pour cette session':'Composition originale')+'</small></div><div class="box stack"><div class="spread"><h3 class="clip">'+safe(s.title)+'</h3><small>'+(tour||studio?'':('Record '+num(records[recordKey(s)]||0)))+'</small></div>'+options+go+'</div></div>',at??actions.length-1,'<span class="hint">'+dot(2)+dot(3)+' Régler</span><span class="hint"><span class="key">Start</span> Jouer</span>')
}
function waiting(text){
 clear('load',()=>{});mount('<div class="backdrop"><div class="dialog box stack"><small>Riffline / Préparation</small><h3>'+safe(text)+'</h3><div class="bar"><i id="load" style="width:5%"></i></div></div></div>')
}
$('import').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return
 waiting('Analyse du morceau')
 try{let s=await Music.importFile(file,p=>$('load').style.width=Math.round(p*100)+'%')
 const i=imports.findIndex(x=>x.id===s.id);if(i<0)imports.push(s);else imports[i]=s
 section=0;selected=songs().findIndex(x=>x.id===s.id);if(mode==='arena')return Arena.fileDone(s);if(mode==='season')Season.setup();else lobby();toast(s.bpm+' BPM · '+themes[themeIds.indexOf(s.theme)]+' · Importé pour cette session')
 }catch(err){if(mode==='arena')Arena.fileDone();else if(mode==='season')Season.setup();else lobby();toast(err.message)}
}
async function loadSong(s){
 if(s.buffer||s.tube)return s
 for(const key of cache.keys())if(key!==s.id)cache.delete(key)
 if(s.local44){
  if(!cache.has(s.id)){
   const [meta,buffer]=await Promise.all([getParts(s),Crates.audio(s)])
   cache.set(s.id,{...meta,buffer})
  }
  return cache.get(s.id)
 }
 return Music.demo(s.id)
}
const venues=['Le Garage','La Forge','Les Sommets','Le Dôme']
const perks=[['heart','Second souffle','Regagne 40 points de public dès maintenant.'],['shield','Mur du son','Ignore les trois premières erreurs de chaque concert.'],['time','Tempo souple','Gagne 30 ms de tolérance par note.'],['bolt','Surtension','Le bonus double démarre dès 12 notes au lieu de 20.'],['star','Tête d’affiche','Ajoute 30 % à tes points sur les prochaines scènes.'],['sound','Ovation','Les notes parfaites regagnent plus de public.']]
const mods=['Balance libre','À toute allure','Miroir','Public exigeant']
const modInfo=['Garde ton public au-dessus de zéro.','Les notes défilent 20 % plus vite.','Les couleurs du morceau sont inversées sur le manche.','Les erreurs coûtent deux fois plus de public.']
function shuffle(items){let out=items.slice();for(let i=out.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
function newRun(){let start=chosen(),rest=shuffle(songs().filter(s=>s.id!==start.id));run={at:0,hp:100,total:0,perks:[],set:[start,...rest.slice(0,3)],mods:[0,...shuffle([1,2]),3]};if(run.set.length<4)run.set.push(start);route()}
const has=i=>!!run?.perks.includes(i)
function route(){
 clear('route',()=>abandon(route))
 let i=run.at,mod=run.mods[i],s=run.set[i]
 shell(title('Tournée / Date 0'+(i+1)+' sur 04',venues[i])+'<div class="route">'+run.set.map((a,j)=>'<div class="stop '+(j===i?'now':j<i?'done':'')+'"><small>0'+(j+1)+' &nbsp; '+venues[j]+'</small><h3 class="clip">'+safe(a.title)+'</h3><span>'+mods[run.mods[j]]+'</span></div>').join('')+'</div><div class="layout"><div class="stack box"><div class="spread"><h3>Public</h3><b>'+Math.ceil(run.hp)+' %</b></div><div class="bar"><i style="width:'+run.hp+'%"></i></div><p>'+modInfo[mod]+'</p><div class="chips">'+(run.perks.map(p=>'<span class="chip">'+perks[p][1]+'</span>').join('')||'<small>Un bonus à choisir après chaque date</small>')+'</div></div><div class="stack"><small>Score cumulé · '+num(run.total)+'</small><h3 class="clip">'+safe(s.title)+'</h3>'+btn(icon('play')+' Monter sur scène',()=>launch(s),'cta')+'</div></div>')
}
function reward(){
 clear('reward',()=>toast('Choisis un bonus pour continuer'))
 let options=run.offers??=shuffle(perks.map((_,i)=>i).filter(i=>!has(i)&&(i!==0||run.hp<99))).slice(0,3)
 shell(title('Concert réussi · '+Math.ceil(run.hp)+' % du public','Choisis ton bonus')+'<div class="cards">'+options.map(i=>btn(icon(perks[i][0])+'<h3>'+perks[i][1]+'</h3><p>'+perks[i][2]+'</p>',()=>{run.offers=null;run.perks.push(i);if(!i)run.hp=Math.min(100,run.hp+40);run.at++;route()},'card')).join('')+'</div>')
}
function dialog(heading,desc,buttons,k='Riffline'){
 mount('<div class="backdrop"><div class="dialog box stack"><small class="hot">'+k+'</small><h2>'+heading+'</h2><p>'+desc+'</p>'+buttons+'</div></div>')
}
function abandon(cancel){
 clear('pause',cancel);hud.hidden=!session||session.finished
 dialog('Quitter la tournée ?','La progression de cette tournée sera perdue.',btn('Continuer',cancel,'cta')+btn('Abandonner',()=>{Music.stop();home(1)}))
}
async function playable(s,role){
 const [song,sounds]=await Promise.all([loadSong(s),Music.loadAudience()])
 if(sounds===false&&cfg.crowd)toast('Foule indisponible')
 return {...song,role,stem:cfg.live&&song.stems?await AddSong.stem(song,role):null,dynamic:cfg.live}
}
function articulation(notes,g){
 const beat=60/g.song.bpm
 notes.forEach((n,i)=>{
 const gap=(notes[i+1]?.t??g.to)-n.t,prev=notes[i-1]
 n.drop=(g.song.drops||[]).some(t=>Math.abs(t-n.t)<.075)
 if(n.drop){n.accent=true;n.tap=false}
 if(!g.song.grid&&!g.song.authored&&!g.song.charts){
  const phase=(n.t-.45)/beat
  n.accent=Math.abs(phase-Math.round(phase/4)*4)<.055
  n.hold=gap>beat*1.68&&Music.energy(g.song,n.t+beat*.66)>.25?Math.min(1.6*beat,gap-.14):0
  n.tap=!!(prev&&!prev.hold&&n.l!==prev.l&&n.t-prev.t<beat*.7&&!n.accent&&!n.hold)
 }
 // A hard attack stays on the pick. Fast sung responses can be played
 // legato, with a fresh pick for the first note after a rest or a hold.
 if(g.song.local44){
  if(g.role===1&&(n.event==='kick'||n.event==='snare'))n.tap=false
  if(g.diff&&g.role===0&&prev&&!prev.hold&&!n.hold&&prev.event==='vocals'&&n.event==='vocals'&&
     n.t-prev.t<Math.min(.267,beat*.68)&&Math.abs(n.l-prev.l)<=2&&
     !notes[i-2]?.tap&&!n.accent)n.tap=true
  if(prev&&(n.t-prev.t>Math.max(.39,beat*.95)||prev.hold))n.tap=false
 }
 if(!prev||prev.l===n.l||n.accent)n.tap=false
 n.hold=Math.max(0,Math.min(n.hold||0,gap-.09,g.to-n.t-.05))
 if(n.hold<.26)n.hold=0
 })
}
// Every event owns points in the same units, independent of combo and bonuses.
// The full song and the trailing window share the same rubric.
function resetMeter(g){
 g.attempts=[];g.earned=0;g.possible=0;g.overstrums=0;g.accentCount=0;g.accentHits=0
 g.crowd=.48;g.crowdTarget=.48;g.lastResponse=-100;g.runMiss=0;g.nextDrop=0
 g.pendingPick=null;g.catchCount=0;g.unpicked=0;for(const n of g.notes)n.prepared=false;g.lastDrop=-100;g.highlight=-100;g.heldEvent=null;g.taps=[];g.tapped=0;g.kept=0;g.dropped=0
 g.sections=partsOf(g.song).map(s=>({...s,earned:0,possible:0}))
}
function grade(g,complete=false){
 const denominator=complete?g.maxUnits+g.overstrums*.25:g.possible
 return denominator?Math.min(g.earned+1e-5<denominator?99:100,Math.round(g.earned*100/denominator)):0
}
function letter(value){return value>=97?'S':value>=90?'A':value>=78?'B':value>=62?'C':'D'}
function recent(g){
 const sample=g.attempts.slice(-12)
 let got=0,max=0
 for(const a of sample){got+=a.got;max+=a.max}
 return max?got/max:.5
}
function respond(g,key,level,delay=5){
 if(!cfg.crowd||mode==='tutorial'||g.waiting||g.finished)return
 let now=Music.time()
 if(now-g.lastResponse<delay*g.rate)return
 g.lastResponse=now;Music.crowd(key,level*cfg.crowd/100)
}
function measure(g,n,kind,error=0){
 const good=kind==='hit',extra=kind==='extra',weight=extra?.25:n.accent?2:1
 const accuracy=good?1-.45*clamp((Math.abs(error)/g.window-.22)/.78,0,1):0
 const time=extra?Music.time():n.t
 const section=g.sections.find(item=>item.t<=time&&time<item.end)||g.sections[g.sections.length-1]
 const event={got:weight*accuracy,max:weight,section}
 if(!extra&&n.hold){event.max+=.5;if(good){event.got+=.5;g.heldEvent=event}}
 g.attempts.push(event);g.earned+=event.got;g.possible+=event.max;section.earned+=event.got;section.possible+=event.max
 if(extra)g.overstrums++
 else if(n.accent){g.accentCount++;if(good)g.accentHits++}
 if(good){g.runMiss=0}else g.runMiss++
 const ratio=recent(g)
 g.crowdTarget=clamp(.48+(ratio-.55)*Math.min(1,g.attempts.length/8)+Math.min(g.combo,24)*.005,.05,1)
 const drop=!extra&&n.drop
 if(drop){
  if(good){g.highlight=n.t;g.crowdTarget=1;shout('IMPACT !');respond(g,'cheer',.52,2.8)}
  else if(g.attempts.length>4)respond(g,'boo',.27,7)
 }else if(g.runMiss>=3&&ratio<.58)respond(g,'boo',.31,10)
 else if(good&&g.combo>=8&&g.combo%8===0&&ratio>.82)respond(g,g.combo%24===0?'cheer':'applause',.34,10)
 else if(good&&n.accent&&ratio>.91&&g.attempts.length>=10)respond(g,'cheer',.38,13)
}
function holdResult(g,complete){
 let a=g.heldEvent;g.heldEvent=null
 if(!a||complete)return
 a.got-=.5;g.earned-=.5;a.section.earned-=.5
 g.crowdTarget=Math.max(.04,g.crowdTarget-.1)
}
function meterFrame(g,t,clock){
 const step=Math.min(.15,Math.max(0,clock-(g.lastClock||clock))*.001)
 g.lastClock=clock;g.crowd+=(g.crowdTarget-g.crowd)*(1-Math.exp(-step*2.4))
 const p=grade(g)
 textAt('ratingLive',g.possible?letter(p)+' · '+p+'/100':'— / 100')
 textAt('publicLive',Math.round(g.crowd*100)+' %')
 $('liveMeter').style.width=100*g.crowd+'%'
 $('vibe').style.setProperty('--heat',g.crowd<.37?'#ff514d':g.crowd<.72?'#ffcf64':'#63ffb7')
 $('vibe').classList.toggle('fire',g.crowd>.85)
 const drops=g.song.drops||[]
 while(g.nextDrop<drops.length&&drops[g.nextDrop]<=t){let a=drops[g.nextDrop++];if(a>=g.from-.04)g.lastDrop=a}
 const lead=drops[g.nextDrop]-t
 const announce=lead>0&&lead<4*60/g.song.bpm&&drops[g.nextDrop]<g.to
 textAt('dropLabel',announce&&!g.waiting?'DROP   /   '+Math.ceil(lead*g.song.bpm/60):'')
 return clamp(1-(t-g.lastDrop)/1.65,0,1)*(Math.abs(t-g.highlight)<1.7?1:.64)
}
function recap(g,whole=false){
 const p=grade(g,whole),mae=g.times.length?Math.round(g.times.reduce((s,n)=>s+Math.abs(n),0)/g.times.length):null
 return '<div class="summary"><b>'+letter(p)+' · '+p+'/100</b> &nbsp; Accents '+g.accentHits+'/'+g.accentCount+' · Tenues '+g.kept+'/'+g.notes.slice(0,g.idx).filter(n=>n.hold).length+' · Coups en trop '+g.overstrums+(mae===null?'':' · Écart moyen '+mae+' ms')+Drive.summary(g)+Feel52.summary(g)+'</div>'
}
function breakdown(g){
 return '<div class="breakdown">'+g.sections.filter(s=>s.possible).map(s=>{
 let pct=Math.round(100*s.earned/s.possible)
 return '<div><div class="bar"><i style="width:'+pct+'%"></i></div><small>'+safe(s.name.split(' · ')[0])+'</small> <b>'+pct+'</b></div>'
 }).join('')+'</div>'
}
function holdTick(g,t,release=false){
 const hold=g.sustain
 if(!hold)return
 const end=hold.t+hold.hold
 const complete=t>=end-.075*g.rate
 const earned=Math.max(0,Math.floor((complete?hold.hold:t-hold.t)*g.song.bpm/60*4))
 if(earned>hold.paid){g.score+=(earned-hold.paid)*10*hold.factor;hold.paid=earned}
 if(complete){
 Arena.tail(g,true);holdResult(g,true);g.sustain=null;g.kept++;g.score+=50*hold.factor;Music.releaseString(.12);Stage.hit(hold.l,1,g.combo);flash('Tenue +'+(50*hold.factor),'perfect');Drive.holdEnd(g,hold,end,t,release)
 }else if(release){
 Arena.tail(g,false);holdResult(g,false);g.sustain=null;g.dropped++;penalty(g,'Relâché trop tôt')
 }
}
function timing(g){
 const data=g.taps.slice(-20)
 if(data.length<8)return null
 let m=Math.round(median(data)),spread=Math.round(median(data.map(v=>Math.abs(v-m))))
 return {m,spread,n:data.length,good:spread<48&&Math.abs(m)<130}
}
function soundcheck(g){
 let est=timing(g)
 if(!est||!est.good||Math.abs(est.m)<8)return ''
 let next=clamp(cfg.audio+clamp(est.m,-50,50),-300,300)
 return btn('Ajuster le son à '+signed(next),()=>{cfg.audio=next;saveCfg();g.taps=[];showPause();toast('Réglage appliqué · '+signed(next))})
}
function statusText(g){
 let est=timing(g)
 return '<br>Vitesse '+Math.round(100*g.rate)+' % · Son '+signed(cfg.audio)+' · Image '+signed(cfg.visual)+'<br>'+(est?est.n+' coups de médiator · médiane '+signed(est.m)+(est.good?'':' · rythme irrégulier'):'Joue 8 notes au médiator pour mesurer le décalage.')+'<br>Tenues '+g.kept+' · Sans gratter '+g.tapped+(g.catchCount?' · Frappes regroupées '+g.catchCount:'')+(g.unpicked?'<br>Couleur correcte sans médiator · '+g.unpicked:'')
}
function playImpact(){
 run=null;mode='practice';section=3;tempo=2;selected=0;cfg.role=0;cfg.strum=true;cfg.live=true
 launch(testSong)
}

let stageReady=false,frameId=0,pausedAt=0,signalTimer
const themeNames={inferno:['BRAISES','INCENDIE','ÉRUPTION'],volt:['ÉTINCELLE','SURTENSION','FOUDRE'],frost:['FRISSON','AVALANCHE','BLIZZARD'],neon:['PULSATION','HYPERNOVA','SUPERNOVA']}
async function launch(s,lessonSong=false){
 waiting('Installation de la scène')
 try{
 const playCfg=mode==='face52'?Face52.config():mode==='arena'?Arena.state().config:mode==='overdrive'?Rush.config():cfg
 const song=await playable(s.cartOrigin||s,lessonSong?0:playCfg.role),diff=lessonSong?0:playCfg.diff,role=lessonSong?0:playCfg.role,rate=lessonSong?.85:mode==='practice'?([.7,.85,1][tempo]??1):1,mod=run?.mods[run.at]||0
 let notes=chartOf(song,roleIds[role],diff),from=0,to=song.endAt||song.duration
 if(lessonSong){notes=notes.slice(0,12);to=notes[notes.length-1].t+.68}
 if(mode==='practice'&&section){let piece=partsOf(song)[section-1];from=piece.t;to=Math.min(piece.end,to);notes=notes.filter(n=>n.t>=from&&n.t<to)}
 if(!notes.length)throw Error('Aucune note dans ce passage. Choisis une autre section.')
 if(!song.mixNotes)articulation(notes,{song,role,to,diff})
 if(mode==='overdrive')({notes,from,to}=Rush.slice(song,notes,to))
 if(mod===2)notes=notes.map(n=>({...n,l:(2+diff)-n.l}))
 if(!song.mixNotes)Drive.arrange(notes,song,role,diff)
 if(!stageReady){Stage.init($('world'));stageReady=true}
 Stage.reset()
 const theme=themeIds[cfg.theme]||song.theme
 session={taps:[],tapped:0,kept:0,dropped:0,lastTap:-Infinity,sustain:null,song,notes,from,to,mod,role,diff,rate,theme,idx:0,score:0,hits:0,combo:0,best:0,perfect:0,mistakes:0,shield:has(1)?3:0,lives:5,times:[],boost:-Infinity,streak:0,beat:-10,loop:1,finished:false,window:([.195,.144,.105][diff]+(has(2)?.03:0))*rate,travel:[3.25,2.55,2.08][diff]*(mod===1?.8:1)*[1.18,1,.84][cfg.speed],strum:Touch.active()?false:lessonSong?true:playCfg.strum}
 Face52.prep(session)
 Feel52.arrange(session,mode,Face52.id())
 notes=session.notes;from=session.from;to=session.to
 session.maxUnits=notes.reduce((v,n)=>v+(n.accent?2:1)+(n.hold?.5:0),0)
 Object.assign(session,Hall.plan(song))
 if(Number.isInteger(session.world52))Face52.goal(session)
 if(mode==='retro'){
  Retro.bind(session)
  session.song=await Retro.process(song,notes)
 }
 if(mode==='season')Season.bind(session);session.pulse=Hall.beatMap(song)
 resetMeter(session);Arena.bind(session);Drive.start(session);Rush.bind(session)
 Legends52.start(session);Partner52.start(session)
 Music.setPublic(session.genre,song.bpm*rate)
 $('songname').textContent=song.title;$('part').textContent=(Feel52.label(session)||roles[role])+' · '+levels[diff]+' · '+song.bpm+' BPM'+(rate!==1?' · '+Math.round(100*rate)+' %':'')
 $('duration').textContent=fmt(Math.round(to-from));$('lanes').innerHTML=colors.map((c,i)=>'<b style="color:'+c+';opacity:'+(i>2+diff?.25:1)+'">'+(unit.includes('USB actif')?labels[i]:Touch.active()?'':safe(Keys.short(i)))+'</b>').join('')
 $('anthem').textContent=$('feel').textContent='';$('count').textContent='';$('hud').className=mode
 document.documentElement.style.setProperty('--accent',({inferno:'#ff632c',volt:'#60f7ee',neon:'#ff78ed',frost:'#8af3ff'})[theme])
 session.countBeat=60/song.bpm
 await resumeAt(from-4*session.countBeat,true)
 }catch(err){Music.stop();if(mode==='tube')AddSong.resume();else if(mode==='tutorial')lesson(2);else if(mode==='arena')Arena.restore();else if(mode==='overdrive')Rush.setup();else if(mode==='season')Season.setup();else if(run)route();else lobby();toast(err.message)}
}
async function resumeAt(offset,countdown=false){
 const g=session
 if(!g)return
 if(g.waiting)countdown=true
 clear('game',pauseGame);ui.innerHTML='';Shop.mounted();if(g.strum)cfg.binding.slice(0,5).forEach((bit,i)=>{if(prev&bit)held.add(i)});g.pendingPick=null;g.grace=performance.now()+260
 g.waiting=countdown&&g.from>0?performance.now()+4000*g.countBeat/g.rate:0
 if(!g.waiting&&!g.cut)await Music.play(g.song,offset,g.rate)
 if(page==='game')frame()
}
function pauseGame(){
 if(page!=='game')return
 Partner52.clearKeys();Drive.vibrato(false);Music.bend(0);const g=session;if(g.drive)g.drive.bend=0;pausedAt=g.waiting?g.from:Music.pause();cancelAnimationFrame(frameId);showPause()
}
function showPause(){
 clear('pause',()=>resumeAt(pausedAt))
 const g=session
 dialog('Pause',safe(g.song.title)+' · '+fmt(pausedAt-g.from)+' / '+fmt(g.to-g.from)+statusText(g)+recap(g)+Arena.recapFight(g),
 btn('Reprendre',()=>resumeAt(pausedAt),'cta')+soundcheck(g)+(run||g.fight||mode==='overdrive'?'':btn('Recommencer',()=>launch(g.song,mode==='tutorial')))+
 btn('Réglages et latence',()=>openSettings())+
 btn(g.kind52==='radio'?Face52.t('Terminer la série','End set'):g.fight?'Sortir du combat':run?'Quitter la tournée':'Quitter le morceau',()=>{if(g.fight)return Arena.leave();if(g.kind52==='radio')return Face52.stopRadio();if(run)abandon(showPause);else{Music.stop();mode==='tube'?AddSong.resume():mode==='season'?Season.setup():mode==='overdrive'?Rush.setup():mode==='tutorial'?lesson(0):lobby()}}),modeNames[mode])
}
function flash(text,kind=''){
 let e=$('feel');e.textContent=text;e.className=kind;e.animate([{opacity:1,transform:'translateY(5px) scale(.85)'},{opacity:1,transform:'scale(1.08)',offset:.28},{opacity:0,transform:'translateY(-9px)'}],{duration:400,fill:'both'})
}
function shout(text){
 let e=$('anthem');e.textContent=text;e.animate([{opacity:0,transform:'scale(1.7) rotate(-4deg)'},{opacity:1,transform:'scale(1) rotate(-4deg)',offset:.18},{opacity:1,offset:.7},{opacity:0,transform:'scale(1.06) rotate(-4deg)'}],{duration:990,fill:'both'})
}
function multi(g){return Math.min(4,1+Math.floor(g.combo/8))*(g.boost>songNow(g)?2:1)}
function miss(g,extra=false){
 if(!extra&&g.fight&&Fight.rescueNote(g.fight,g.notes[g.idx-1])){
  const n=g.notes[g.idx-1]
  measure(g,n,'hit',g.window);Arena.judge(g,n,'hit',false)
  flash('Corde fantôme','perfect')
  return
 }
 measure(g,extra?null:g.notes[g.idx-1],extra?'extra':'miss')
 Arena.judge(g,extra?null:g.notes[g.idx-1],extra?'extra':'miss',false)
 const note=extra?null:g.notes[g.idx-1]
 const prepared=note&&g.strum&&!note.tap&&note.prepared
 if(prepared)g.unpicked=(g.unpicked||0)+1
 penalty(g,extra?'Coup en trop':prepared?'Gratte aussi':note?'Manqué · '+labels[note.l]:'Manqué')
}
function penalty(g,message){
 if(g.kind52==='life'){g.lives=0;g.mistakes++;g.combo=0;return}
 if(g.shield>0){g.shield--;flash('Protégé');return}
 const risk=Drive.state(g)===4?2:1
 if(Drive.forgive(g))return
 g.combo=0;g.mistakes++
 if(mode==='overdrive')Rush.penalty(g,risk)
 if(run)run.hp=Math.max(0,run.hp-risk*(g.mod===3?10:5))
 flash(message,'bad');Music.fault()
}
function over(g){return g.fight?.hp<=0||g.lives<=0||(run&&run.hp<=0)}
function expire(g,t){
 while(!over(g)&&g.idx<g.notes.length&&g.notes[g.idx].t<t-g.window-1e-8){g.idx++;miss(g)}
}
function songNow(g,clock=performance.now()){
 if(g.waiting)return g.from+(clock-g.waiting)*.001*g.rate
 if(g.cut)return g.to+(clock-g.cut)*.001*g.rate
 return Music.time()
}
// USB reports for the pick and fret switches can be delivered separately.
// Only unmatched picks wait for the fret. The first timestamp always wins.
const inputDelay=.125,splitReport=.045
function highFret(){
 const lanes=3+(session?.diff??2),mute=Rivals.muted(session)
 for(let i=lanes-1;i>=0;i--)if(i!==mute&&held.has(i))return i
 return -1
}
function stray(g,now){
 if(now-(g.lastWrong??-Infinity)>.09*g.rate){
  g.lastWrong=now
  miss(g,true)
  if(over(g))finish(false)
 }
}
function settlePick(g,now,force=false){
 const p=g.pendingPick
 if(!p||(!force&&now-p.when<=splitReport*g.rate+1e-8))return
 g.pendingPick=null
 if(!p.sealed)stray(g,p.when)
}
function fretted(n,played){
 if(n.tech52==='open'||n.tech52==='solo')return Feel52.fretted(n,played)
 if(!n.lanes)return n.l===played
 // A chord requires the listed buttons. A lower fret may stay down behind a single note.
 return n.lanes.includes(played)&&n.lanes.every(l=>held.has(l))&&
  cfg.binding.slice(0,5).every((_,i)=>!held.has(i)||n.lanes.includes(i)||i===Rivals.muted(session))
}
function strike(lane,lag=0,retry=null){
 const g=session
 if(page!=='game'||g.finished)return
 if(lane<5&&(lane>=3+g.diff||lane===Rivals.muted(g)))return
 const now=retry?.when??(songNow(g)-lag*.001*g.rate),t=now-cfg.audio*.001*g.rate
 Drive.clock(g,now)
 if(t<g.from-g.window-1e-8)return
 const fingers=lane<5&&g.strum,played=lane<5?lane:highFret()
 if(fingers&&highFret()!==lane)return
 if(!retry&&g.pendingPick){
  settlePick(g,now,lane>=5)
  if(page!=='game'||g.finished)return
  const p=g.pendingPick
  if(p&&fingers&&now>=p.when){
   const index=g.idx
   strike(p.lane,0,p)
   if(g.pendingPick||g.idx!==index||page!=='game'||g.finished)return
  }
 }
 // Suppress only a duplicate pick of the same linked note.
 if(lane>=5&&now-g.lastTap<.093*g.rate){
  const last=g.notes[g.idx-1],next=g.notes[g.idx]
  if(!next||last?.l===played&&Math.abs(t-next.t)>=Math.abs(t-last.t))return
  if(played!==next.l&&next.t-t>g.window)return
 }
 if(lane>=5&&g.sustain&&t<g.sustain.t+g.sustain.hold-.075*g.rate)return
 if(!retry)expire(g,t)
 if(over(g))return finish(false)
 if(g.idx>=g.notes.length)return
 // Compare only playable targets. A fret change can never claim a strum.
 let best=-1,gap=Infinity
 for(let i=g.idx;i<g.notes.length;i++){
  const candidate=g.notes[i],dist=Math.abs(candidate.t-t)
  if(candidate.t>t+g.window+1e-8)break
  // Keep an early USB strum on the closest attack until its fret report
  // arrives. A neighbouring colour in the window cannot steal the stroke.
  if(lane>=5&&i>g.idx&&dist>Math.abs(g.notes[g.idx].t-t)+1e-8)break
  if(fretted(candidate,played)&&dist<=g.window*(candidate.tight52?.72:1)+1e-8&&(!fingers||candidate.tap&&(!candidate.hopo||g.combo>0&&i===g.idx))&&dist<gap){gap=dist;best=i}
 }
 if(best<0){
  if(fingers&&g.notes[g.idx].l===played&&Math.abs(g.notes[g.idx].t-t)<=g.window)g.notes[g.idx].prepared=true
  if(!g.strum&&lane<5&&g.notes[g.idx].lanes?.includes(lane)&&Math.abs(g.notes[g.idx].t-t)<=g.window+1e-8)return
  if(!retry&&!fingers){
   if(lane>=5&&Math.abs(g.notes[g.idx].t-t)<=g.window+1e-8)g.pendingPick={lane,when:now,sealed:played<0&&held.has(Rivals.muted(g))}
   else if(played>=0||!held.has(Rivals.muted(g)))stray(g,now)
  }
  return
 }
 if(retry)g.catchCount=(g.catchCount||0)+1
 g.pendingPick=null
 if(g.sustain)holdTick(g,t,true)
 while(g.idx<best&&!over(g)){g.idx++;miss(g)}
 if(over(g))return finish(false)
 const n=g.notes[g.idx],delta=t-n.t
 Feel52.played(g,n,played,lane)
 if(n.hold)g.sustain={...n,paid:0,factor:multi(g)}
 if(fingers){g.lastTap=now;g.tapped++}
 if(lane>=5)g.taps.push(1000*delta/g.rate)
 Music.perform(n,g,delta)
 const perfect=Math.abs(delta)<g.window*.47
 g.idx++;g.hits++;g.times.push(delta*1000/g.rate);if(perfect)g.perfect++
 if(mode==='overdrive'&&Rush.pure()&&!perfect){g.combo=0;g.boost=-Infinity}else g.best=Math.max(++g.combo,g.best)
 const amp=Drive.onHit(g,n,perfect,delta,now)
 if(run)run.hp=Math.min(100,run.hp+(perfect?(has(5)?2.2:1):.45))
 let threshold=has(3)?12:20
 if(g.combo&&g.combo%threshold===0){g.boost=now+8*g.rate;shout(themeNames[g.theme][2]+' ×2');respond(g,'cheer',.45,6)}
 if(Hall.levels40?.includes(g.combo))shout(Hall.names40[Hall.rank(g.combo)-1]+' · '+g.combo)
 measure(g,n,'hit',delta);Arena.judge(g,n,'hit',perfect)
 g.score+=Math.round(amp*(perfect?100:65)*(n.accent?2:1)*multi(g)*(has(4)?1.3:1)*(g.fight?.scoreBoost||1)*(g.combo>=8&&Deck.has(g.fight?.r,4)?1.12:1))
 if(g.fx>0&&(n.drop||g.combo&&g.combo%8===0))Career.flare?.(n.drop||g.combo%20===0)
 window.Foundry?.hit(n);window.Players?.strike(n);for(const l of n.lanes||[n.tech52==='solo'?played:n.l])Stage.hit(l,perfect?1:.6,g.combo)
 if(g.chaos===3&&n.accent)g.score+=perfect?100:0
 Partner52.hit(g,n,t)
 flash(Feel52.hit(g,n,perfect)||(n.hold?'Maintiens !':perfect&&n.accent&&Math.abs(delta)<=.035*g.rate?'Critique !':n.lanes?'Accord !':n.accent?'Accent ×2':fingers?'Lié !':perfect?'Parfait':delta<0?'En avance':'En retard'),perfect?'perfect':'')
 Legends52.hit(g,n,t,played)
 if(!g.song.dynamic&&(mode==='tutorial'||mode==='practice'))Music.sfx('hit')
}
function textAt(id,text){if(page==='game'&&Lang.english()&&typeof text==='string'&&id!=='songname')text=Lang.text(text);let e=$(id);if(e.textContent!==String(text))e.textContent=text}
const instruments={kick:'Grosse caisse',snare:'Caisse claire',hat:'Charleston',vocals:'Voix',bass:'Basse',tone:'Mélodie',guitar:'Guitare',other:'Riff'}
function frame(){
 if(page!=='game')return
 let g=session,clock=performance.now(),t=songNow(g,clock)
 if(g.waiting&&clock>=g.waiting){g.waiting=0;Music.play(g.song,g.from,g.rate);t=g.from}
 Drive.clock(g,t);if(mode==='overdrive')Rush.frame(g,t)
 let playT=t-cfg.audio*.001*g.rate,visualT=playT+cfg.visual*.001*g.rate
 Feel52.tick(g,playT)
 if(g.sustain)holdTick(g,playT,!held.has(g.sustain.l)&&clock>(g.grace||0))
 let visualIndex=g.idx
 while(visualIndex<g.notes.length&&g.notes[visualIndex].t<playT-g.window)visualIndex++
 let current=g.notes[visualIndex],dt=current?current.t-visualT:Infinity
 let hint=g.sustain?'MAINTIENS · '+labels[g.sustain.l]:dt>.86?'':!g.strum?(current?.hold?'APPUIE ET TIENS':current?.accent?'ACCENT ×2':'APPUIE'):current?.hopo&&current.tap&&!g.combo?'↓  RELANCE':current?.tap?'◎  SANS GRATTER':current?.hold?'↓  GRATTE ET TIENS':current?.accent?'↓  ACCENT ×2':'↓  GRATTE'
 if(!g.sustain&&dt<=.86&&current?.lanes)hint=(g.strum?'↓  ':'')+current.lanes.map(l=>labels[l]).join(' + ').toUpperCase()
 hint=Feel52.hint(g,current,dt)||hint
 if(g.kind52==='memory')hint=''
 const cue=instruments[(g.sustain||current)?.event]
 textAt('gesture',hint&&cue&&mode==='practice'?hint+'  ·  '+cue.toUpperCase():hint)
 let estimate=timing(g)
 textAt('syncinfo',estimate?'Médiane '+signed(estimate.m):'')
 settlePick(g,t-inputDelay*g.rate)
 if(page!=='game'||g.finished)return
 expire(g,playT-(inputDelay+splitReport)*g.rate)
 if(over(g))return finish(false)
 if((mode==='practice'&&section||mode==='overdrive'||mode==='face52'||g.song.endAt)&&t>=g.to&&!g.cut){g.cut=performance.now();Music.pause()}
  if(t>=g.to+Math.max(.34,(cfg.audio/1000+.43)*g.rate)){
 if(mode==='practice'){
 const last=grade(g,true)
 Music.stop();resetMeter(g);Drive.reset(g);shout('Boucle '+g.loop+' · '+last+'/100')
 g.lastGrade=last;g.cut=0;g.sustain=null;g.lastTap=-Infinity;g.loop++;g.idx=g.score=g.hits=g.perfect=g.combo=g.mistakes=g.best=0;g.times=[];g.boost=-Infinity;g.beat=-10;g.lastWrong=-1;Stage.reset();resumeAt(g.from-4*g.countBeat,true);return}
 return finish(true)}
 let count=Math.ceil((g.from-t)/g.countBeat-1e-6)
 if(count!==g.beat&&count>=0){g.beat=count;Music.sfx(count>0?'count':'go')}
 textAt('count',count>0?Math.min(count,4):'')
 let boost=t<g.boost,percent=Math.round(100*g.hits/Math.max(1,g.idx))
 const drop=meterFrame(g,t,clock)
 const streak=Hall.live(g,boost);Career.live(g)
 const [beatOffset,beatStrength]=g.pulse(visualT)
 const clash=g.fight?Rivals.state(g.fight,g,visualT):null
 Stage.draw({...Drive.update(g,t),world52:g.world52,oneLife52:g.kind52==='life',show52:g.show52,diamond52:g.diamond52,vine52:g.vine52,from52:g.from,to52:g.to,pet52:g.pet52,celebration52:g.celebration52,cart:g.cart,classicTrack:cfg.trackStyle===1,axe:g.look.axe,bossEffect:g.fight?.effect||'',songId:g.song.id,duration:g.song.duration,profile:g.profile,streak,beatOffset,beatStrength,house:g.house,genre:g.genre,fx:g.fx,deck:g.duos||0,trail:mode==='tutorial'?0:g.look.trail,combat:Arena.scene(g),drop,crowd:g.crowd,rating:g.possible?grade(g):50,sustain:g.sustain,time:visualT,clock:clock*.001,notes:g.kind52==='memory'?[]:g.notes,idx:g.kind52==='memory'?0:visualIndex,held,combo:g.combo,energy:Music.energy(g.song,t),theme:g.theme,clash,cleared:g.fight?.counterWave,speed:Rivals.speed(g,visualT,clash),lanes:3+g.diff,playing:true,boost,mode:mode==='practice'&&g.song.id==='freeze'&&section===3?'arcade':mode,venue:run?.at||0,bpm:g.song.bpm,difficulty:g.diff,section:Math.max(0,(g.song.cues||[0]).filter(x=>x<=t).length-1)})
 Partner52.frame(g,playT,visualT);Legends52.frame(g,t)
 textAt('cur',fmt(t-g.from));$('progress').style.width=(100*clamp((t-g.from)/(g.to-g.from),0,1))+'%'
 textAt('score',num(g.score));textAt('acc',g.idx?percent+' %':'— %');textAt('multi','×'+multi(g));textAt('combo',g.combo)
 hud.classList.toggle('boost',boost);if(!g.fight)hud.classList.toggle('danger',g.kind52==='life'&&g.combo>=25||!!run&&run.hp<25)
 const threshold=has(3)?12:20
 $('bar').style.width=(boost?(g.boost-t)/g.rate*12.5:(g.combo%threshold)*100/threshold)+'%'
 textAt('gauge',boost?'Bonus · '+Math.ceil((g.boost-t)/g.rate)+' s':'Bonus dans '+(threshold-g.combo%threshold))
 textAt('mission',mode==='face52'?Face52.mission(g):mode==='season'?Season.mission(g):mode==='overdrive'?Rush.mission(g,t):run?venues[run.at]+'   /   Public '+Math.ceil(run.hp)+' %'+(g.shield?'  ◇ '+g.shield:''):mode==='practice'?'Boucle '+g.loop+' · '+Math.round(g.rate*100)+' %'+(g.lastGrade!=null?' · Préc. '+g.lastGrade+'/100':''):mode==='tutorial'?'Tiens la couleur et gratte':(g.cart?CartWorlds.worlds[g.cart.venue][Lang.english()?1:0]:(Show52.venues[g.show52]?.name||Hall.halls[g.house]))+'  /  '+(g.song.sections?.[Math.max(0,g.song.cues.filter(x=>x<=t).length-1)]||'Arcade'))
 Arena.tick(g,visualT,clash);frameId=requestAnimationFrame(frame)
}
function finish(won){
 const g=session;if(!g||g.finished)return
 if(mode==='face52')won=Face52.win(g,won)
 g.finished=true;cancelAnimationFrame(frameId);Music.stop();Music.sfx(won?'win':'fail')
 if(g.song.own)return Take.result(g)
 Shop.earn(g,g.fight?g.fight.ko&&g.fight.hp>0:won)
 Legends52.complete(g,g.fight?g.fight.ko&&g.fight.hp>0:won)
 Season.earn(g,won)
 if(mode==='face52')return Face52.result(g,won)
 if(mode==='overdrive')return Rush.result(g,won)
 if(g.fight)return Arena.result(g)
 if(run)run.total+=g.score
 let percent=Math.round(g.hits/Math.max(1,g.notes.length)*100),finalGrade=grade(g,true),rank=letter(finalGrade)
 if(cfg.crowd&&mode!=='tutorial')Music.crowd(!won||finalGrade<40?'boo':finalGrade>84?'cheer':'applause',.52*cfg.crowd/100)
 let key=run?'tour.'+cfg.diff+'.'+cfg.role:recordKey(g.song),score=run?run.total:g.score,newBest=score>(records[key]||0)
 if(newBest&&mode!=='tutorial'){records[key]=score;save('records',records)}
 if(mode==='season'){g.careerBonus=Career.earn(g,won);return Season.result(g)}
 let onward=run&&won&&run.at<3,training=mode==='tutorial',result=!won?'Rideau !':training?(percent>=65?'Bien joué !':'Encore un essai ?'):run?(onward?'Concert réussi':'Tournée réussie !'):'Fin du concert'
 const prize=training?'':Career.ribbon(Career.earn(g,won))
 const concertMode=mode
 function drawResult(){
 mode=concertMode
 clear('result',onward?reward:()=>home(modeKeys.indexOf(mode)))
 let primary=onward?btn('Choisir un bonus',reward,'cta'):training?btn('Passer en arcade',()=>{mode='arcade';cfg.diff=0;cfg.strum=true;saveCfg();lobby()},'cta'):run?btn('Nouvelle tournée',newRun,'cta'):btn('Rejouer',()=>launch(g.song),'cta')
 let stats=[['Notes',g.hits+' / '+g.notes.length],['Réussite',percent+' %'],['Parfaites',g.perfect],['Série max.',g.best]]
 shell('<div class="result">'+title(modeNames[mode]+' / '+safe(g.song.title),result)+'<div class="spread"><div><div class="big">'+num(score)+'</div><small class="hot">'+(run?'Points de tournée':'Points')+(newBest&&!training?' · Nouveau record':'')+'</small></div><div class="rating">'+rank+'</div></div><div class="stats">'+stats.map(([k,v])=>'<div class="stat"><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div><p>'+(g.times.length?'Écart médian des notes réussies : '+signed(Math.round(median(g.times)))+' · ':'')+g.mistakes+' erreur(s) '+Shop.payout(g)+'</p>'+recap(g,true)+breakdown(g)+prize+'<div class="actions">'+primary+(g.take52&&g.hits&&!run?btn(Face52.t('Souvenir','Highlight'),()=>Legends52.souvenir(g,drawResult)):'')+(onward?'':btn(training?'Refaire le tuto':'Changer de titre',()=>training?lesson(0):lobby())+btn('Accueil',()=>home()))+'</div></div>'+(won&&!training?Career.victory(g.look):''))
 }
 drawResult()
}
let checkAudio=null,checkVision=null
const impactBeat=120/testSong.bpm
function soundcheckIntro(){
 Music.stop();mode='practice';selected=0;section=3;tempo=2;session=null;run=null;checkAudio=checkVision=null
 clear('check',home)
 shell('<div class="stack" style="max-width:58vw">'+title('Chrome en feu / Montée · 0:15','Balance en direct')+'<p>Deux tests de 12 frappes au médiator, sans toucher aux couleurs. Garde les haut-parleurs que tu utiliseras en jeu.</p><div class="box stack"><h3>01 &nbsp; À l’oreille</h3><p>Sur la musique, gratte à chaque clic aigu, une fois tous les deux temps.</p><h3>02 &nbsp; À l’écran</h3><p>Sans le son, gratte chaque fois que la note blanche franchit la ligne.</p></div>'+btn(icon('play')+' Démarrer le test audio',()=>guideTest('audio'),'cta')+btn('Essayer Impact directement',playImpact)+'</div>')
}
async function guideTest(k){
 const audio=k==='audio',ctx=Music.ctx
 waiting('Préparation de la balance')
 let song
 try{await ctx.resume();song=await loadSong(testSong)}catch(e){soundcheckIntro();toast(e.message);return}
 clear('check',()=>{endCal();soundcheckIntro()})
 mount('<div class="page"><main class="center">'+title('Chrome en feu / '+(audio?'01 · Audio':'02 · Image'),audio?'Gratte à chaque clic':'Gratte sur la ligne')+(audio?'<div class="speaker">'+icon('sound')+'</div>':'<div class="checkrail"><div class="checkgem"></div><div class="checkgem"></div><div class="checkgem"></div></div>')+'<p id="samples">Deux frappes pour prendre le rythme, puis dix mesures.</p>'+btn('Annuler',back)+'</main></div>')
 const token=cal={k,guide:true,samples:new Map(),sources:[],first:ctx.currentTime+1.7,period:impactBeat}
 if(audio){
 const node=ctx.createBufferSource(),v=ctx.createGain()
 node.buffer=song.buffer;node.connect(v);v.connect(ctx.destination)
 const start=token.first-impactBeat,end=token.first+11.46*impactBeat
 v.gain.setValueAtTime(0,start);v.gain.linearRampToValueAtTime(cfg.vol/100*.36,start+.1);v.gain.setValueAtTime(cfg.vol/100*.36,end-.18);v.gain.linearRampToValueAtTime(0,end)
 node.start(start,testSong.cues[2]-impactBeat);node.stop(end);token.sources.push(node)
 for(let i=0;i<12;i++){
 const at=token.first+i*impactBeat,o=ctx.createOscillator(),g=ctx.createGain()
 o.type='sine';o.frequency.setValueAtTime(1570,at);o.frequency.exponentialRampToValueAtTime(1030,at+.05)
 g.gain.setValueAtTime(.38*cfg.vol/100,at);g.gain.exponentialRampToValueAtTime(.00001,at+.085)
 o.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+.1);token.sources.push(o)}
 }
 const gems=Array.from(document.querySelectorAll('.checkgem'))
 function loop(){
 if(token!==cal)return
 let beat=(ctx.currentTime-token.first)/impactBeat
 if(!audio)gems.forEach((e,j)=>{
 let i=Math.floor(beat+.36)+j
 e.style.top=(75+(beat-i)*48)+'%';e.style.visibility=i<0||i>=12?'hidden':'visible'
 })
 if(beat<11.52)requestAnimationFrame(loop);else guideResult(token)
 }
 loop()
}
function guideResult(c){
 endCal()
 let values=[...c.samples.values()],m=values.length?Math.round(median(values)):0,mad=values.length?Math.round(median(values.map(v=>Math.abs(v-m)))):0
 const valid=values.length>=6&&mad<=58&&Math.abs(m)<=240,audio=c.k==='audio'
 clear('check',soundcheckIntro)
 if(valid){
 if(audio)checkAudio=m;else checkVision=m
 }
 let next=valid?(audio?btn('Passer au test visuel',()=>guideTest('visual'),'cta'):btn('Appliquer et jouer Impact',()=>{cfg.audio=checkAudio;cfg.visual=checkVision;saveCfg();playImpact()},'cta')):''
 let summary=valid?(audio?'Son '+signed(m):'Son '+signed(checkAudio)+' · image '+signed(m)):'Reprends le rythme'
 shell('<div class="stack center">'+title('Chrome en feu · '+(audio?'Audio':'Visuel'),summary)+'<p>'+values.length+' frappes enregistrées sur 10. '+(valid?'Dispersion médiane de '+mad+' ms.':'Essaie de gratter régulièrement au moins six fois. Aucun réglage modifié.')+'</p>'+(valid&&!audio?'<div class="box stack"><h3>Impact · 0:56 à 1:52</h3><p>Gratte les notes pleines. Sur un anneau blanc, change de couleur sans gratter. Si une traînée suit la note, garde le bouton enfoncé.</p><p>Start ouvre le bilan de tes frappes. Le passage tourne en boucle à vitesse normale.</p></div>':'')+next+btn('Refaire ce test',()=>guideTest(c.k))+btn('Essayer sans modifier',playImpact)+'</div>')
}

function openSettings(){
 if(page==='face52Replay')Legends52.pauseReplay(true)
 if(page==="crateBatch")return
 if(cal)endCal()
 if(!['settings','cal','learn','keys'].includes(page))fromSettings=page
 settings()
}
function closeSettings(){
 if(cal)endCal()
 if(fromSettings==='home')Frontstage.restore()
 else if(fromSettings.startsWith('face52'))Face52.restore()
 else if(fromSettings==='feel52')Feel52.restore()
 else if(fromSettings==='crates')Crates.panel()
 else if(fromSettings.startsWith('season'))Season.restore()
 else if(fromSettings.startsWith('pieces'))Pieces.restore()
 else if(fromSettings.startsWith('locker'))Locker.restore()
 else if(fromSettings.startsWith('market'))Shop.restore()
 else if(fromSettings==='testKramer')Drive.resumeTest()
 else if(fromSettings==='persona')Career.resumeStudio()
 else if(fromSettings==='powers'||fromSettings==='barProbe')Drive.restore()
 else if(fromSettings.startsWith('rush'))Rush.restore()
 else if(fromSettings==='control')Hall.screen()
 else if(fromSettings==='pause')showPause()
 else if(/^(tube|add)/.test(fromSettings))AddSong.resume()
 else if(fromSettings.startsWith('shelf'))Shelf.restore()
 else if(fromSettings==='ready')impactReady()
 else if(fromSettings.startsWith('arena'))Arena.restore()
 else if(fromSettings==='caches33')Career.resumeVault()
 else if(fromSettings==='bench')Career.workshop()
 else if(fromSettings==='wardrobe')Career.room()
 else if(fromSettings==='album')Career.album()
 else if(fromSettings==='lobby'||fromSettings==='preview')lobby()
 else if(fromSettings==='route'&&run)route()
 else if(run&&(fromSettings==='reward'||fromSettings==='result'&&session?.finished&&run.hp>0&&run.at<3))reward()
 else if(fromSettings==='lesson')lesson(tutorialStep)
 else home()
}
function settings(at=0){
 clear('settings',closeSettings)
 const step=(title,k,delta,min,max,fmt)=>choice(title,fmt(cfg[k]),d=>{cfg[k]=clamp(cfg[k]+delta*d,min,max);saveCfg();settings(focus)})
 let left=choice('Mix',cfg.live?'Interactif':'Original',()=>{cfg.live=!cfg.live;saveCfg();settings(focus);toast('Effet au prochain morceau')})+btn(icon('sound')+' Calibrer le son',()=>calIntro('audio'))+step('Retard audio','audio',5,-300,300,signed)+btn(icon('time')+' Calibrer l’image',()=>calIntro('visual'))+step('Avance visuelle','visual',5,-300,300,signed)+step('Volume','vol',5,0,100,n=>n+' %')+step('Foule','crowd',5,0,100,n=>n+' %')+step('Défilement','speed',1,0,2,n=>['Lent','Normal','Rapide'][n])+choice('Langue',Lang.english()?'English':'Français',Lang.flip)+btn('Terminé',closeSettings,'cta')
 let right=labels.map((s,i)=>btn((i<5?dot(i):'↕')+s+'<span class="pill">'+(cfg.binding[i]===defaults[i]?'Kramer':'Personnalisé')+' · '+safe(Keys.short(i))+'</span>',()=>{learn=i;$('learn').textContent='Appuie sur le bouton pour « '+s+' » ou Échap pour annuler.'},'btn pad','id="pad'+i+'" style="--color:'+(colors[i]||'#eee')+'"')).join('')
 right=(Touch.active()?Touch.option():'')+btn(icon('bolt')+Face52.t(' Clavier · choisir mes touches',' Keyboard · choose my keys'),()=>{const at=focus;Keys.open(()=>settings(at))},'btn')+right
 right+=(fromSettings==='pause'||run?'':btn('Balance sur Chrome en feu',soundcheckIntro))+btn('Restaurer les touches Kramer',()=>{cfg.binding=defaults.slice();cfg.hid=[];delete cfg.driveKeys;saveCfg();settings(focus)})
 shell(title('Réglages / Son et image','Calibration')+'<div class="layout"><div class="stack">'+left+'</div><div class="stack">'+right+'<p id="learn">Teste les touches ou clique sur une ligne pour la modifier.</p></div></div>',at,'<span class="hint">'+dot(2)+dot(3)+' Ajuster · 5 ms</span>')
}
function calIntro(k){
 clear('cal',()=>settings(k==='audio'?0:2))
 let audio=k==='audio'
 shell('<div class="stack center">'+title('Test de latence · '+(audio?'Audio':'Visuel'),audio?'Écoute le clic':'Suis le repère')+'<p>'+(audio?'Gratte au rythme des 12 clics, sans suivre l’écran. Utilise la même sortie audio que pour jouer.':'Sans son, gratte quand le losange atteint la ligne centrale. Les deux premiers passages servent à prendre le rythme.')+'</p><p>Utilise le médiator ou la barre d’espace. Six frappes régulières suffisent.</p><div class="actions">'+btn(icon('play')+' Démarrer le test',()=>startCal(k),'cta')+btn('Retour',()=>settings())+'</div></div>')
}
async function startCal(k){
 clear('cal',()=>{endCal();settings(k==='audio'?0:2)})
 mount('<div class="page"><main class="center">'+title('12 pulsations · 100 BPM',k==='audio'?'Gratte à chaque clic':'Gratte sur la ligne')+(k==='visual'?'<div class="sync"><i id="sync"></i></div>':'<div class="speaker">'+icon('sound')+'</div>')+'<p id="samples">Prends le rythme…</p>'+btn('Annuler',back)+'</main></div>')
 let ctx=Music.ctx,token=cal={k,samples:new Map(),sources:[],first:Infinity}
 await ctx.resume();if(cal!==token)return
 token.first=ctx.currentTime+1.2
 if(k==='audio')for(let i=0;i<12;i++){
 let t=token.first+i*.6,o=ctx.createOscillator(),v=ctx.createGain();o.frequency.value=900;v.gain.setValueAtTime(.22*Math.max(.18,cfg.vol/100),t);v.gain.exponentialRampToValueAtTime(.0001,t+.07);o.connect(v);v.connect(ctx.destination);o.start(t);o.stop(t+.08);token.sources.push(o)}
 function update(){
 if(cal!==token)return
 let elapsed=(ctx.currentTime-token.first)/.6
 if(k==='visual'){$('sync').style.left=(50+(elapsed-Math.round(elapsed))*100)+'%';$('sync').style.opacity=elapsed<-.5?0:1}
 if(elapsed>=11.55){calResult(token);return}
 requestAnimationFrame(update)}
 update()
}
function tapCal(lag){
 if(!cal||!Number.isFinite(cal.first))return
 let t=Music.ctx.currentTime-lag/1000-cal.first,period=cal.period||.6,i=Math.round(t/period)
 if(i<2||i>=12||cal.samples.has(i)||Math.abs(t-i*period)>.30)return
 cal.samples.set(i,Math.round((t-period*i)*1000));$('samples').textContent=cal.samples.size+' / 10 frappes enregistrées'
}
function endCal(){cal?.sources.forEach(o=>{try{o.stop()}catch{}});cal=null}
function median(x){let a=x.slice().sort((a,b)=>a-b);return (a[Math.floor(a.length/2)]+a[Math.ceil(a.length/2)-1])/2}
function calResult(c){
 endCal();let samples=[...c.samples.values()],m=Math.round(median(samples)),error=Math.round(median(samples.map(x=>Math.abs(x-m)))),ok=samples.length>=6&&error<=60
 const cancel=()=>settings(c.k==='audio'?0:2);clear('cal',cancel)
 let apply=ok?btn('Appliquer '+signed(m),()=>{cfg[c.k]=m;saveCfg();cancel()},'cta'):''
 shell('<div class="stack center">'+title('Latence '+(c.k==='audio'?'audio':'visuelle'),ok?signed(m):'Test à refaire')+'<p>'+samples.length+' frappes mesurées. '+(ok?'Écart typique de '+error+' ms. Réglage actuel : '+signed(cfg[c.k])+'.':'Il faut six frappes régulières. Le réglage actuel est conservé.')+'</p><div class="actions">'+apply+btn('Recommencer',()=>startCal(c.k))+btn('Retour',cancel)+'</div></div>')
}
let lessonIndex=0,lessonLock=false
function lesson(step){
 if(step===1&&Touch.active())step=2
 clear('lesson',()=>step?lesson(Touch.active()?0:step-1):home(4));tutorialStep=step;lessonIndex=0;lessonLock=false
 const titleText=['Les cinq couleurs','Le médiator','En rythme'][step],tactile=Touch.active(),desc=[tactile?Face52.t('Touche chaque couleur dans l’ordre indiqué, de gauche à droite.','Tap each color in the order shown, from left to right.'):Face52.t('Appuie sur chaque couleur dans l’ordre indiqué, de gauche à droite. Au clavier, utilise ','Press each color in the order shown, from left to right. On the keyboard, use ')+safe(Keys.frets())+'.',Face52.t('Tiens la couleur allumée et gratte une fois. Recommence pour les trois notes. Au clavier, tiens la touche de la couleur et appuie sur ','Hold the lit color and strum once. Do it for all three notes. On the keyboard, hold the color key and press ')+safe(Keys.short(5))+'.',tactile?Face52.t('Touche la bonne couleur quand la note arrive dans l’anneau. Garde le doigt posé sur les notes avec traînée. Tu vas jouer douze notes au ralenti.','Tap the right color when the note reaches its ring. Keep your finger down on notes with a trail. You will play twelve notes in slow motion.'):'Sur la piste, tiens la bonne couleur et gratte quand la note arrive dans l’anneau. Tiens les notes avec traînée. Sur un anneau blanc, change de couleur sans gratter. Tu vas jouer douze notes au ralenti.'][step]
 shell('<div class="stack center">'+title('Tutoriel · 0'+(tactile&&step?2:step+1)+' / 0'+(tactile?2:3),titleText)+'<p>'+desc+'</p><div class="frets">'+colors.map((c,i)=>'<div id="fret'+i+'" style="--color:'+c+'">'+(tactile?'':safe(Keys.short(i)))+'</div>').join('')+'</div><h3 id="lesson">'+(step===2?'Objectif · 8 notes sur 12':'')+'</h3><div class="actions">'+btn(step===2?'Jouer le riff':'Passer cette étape',()=>{if(step===2)launch(Music.catalog[0],true);else lesson(step+1)},step===2?'cta':'btn')+btn('Gestes avancés',()=>Feel52.guide(()=>lesson(step)))+'</div></div>')
 if(step<2)lessonDraw()
}
function lessonDraw(){
 let seq=tutorialStep?[0,1,2]:[0,1,2,3,4]
 for(let i=0;i<5;i++)$('fret'+i).className=(lessonIndex>i?'done ':i===lessonIndex?'now ':'')+(held.has(i)?'held':'')
 $('lesson').textContent=lessonIndex>=seq.length?'Bien joué !':labels[lessonIndex]+(tutorialStep?' + médiator':'')
}
function teach(i){
 if(lessonLock)return
 if(tutorialStep===0?i===lessonIndex:i>=5&&held.has(lessonIndex)){Music.sfx('hit');lessonIndex++}
 lessonDraw()
 if(lessonIndex===(tutorialStep?3:5)){
 const step=tutorialStep;lessonLock=true;void 0
 setTimeout(()=>{if(page==='lesson'&&tutorialStep===step)lesson(step+1)},550)}
}
function mapButton(value,hid=false){
 let map=hid?cfg.hid:cfg.binding,old=map.indexOf(value)
 if(old>=0)map[old]=map[learn]
 map[learn]=value;let i=learn;learn=-1;saveCfg();settings(focus);toast(labels[i]+' · Associé')
}
function syncKramer(mask){
 prev=mask
 cfg.binding.forEach((b,i)=>{if(i<5&&mask&b)held.add(i);else held.delete(i)})
}
function kramer(mask,ms=0){
 const down=mask&~prev,up=prev&~mask;prev=mask
 if(page==='testKramer'){Drive.testStroke(mask,down,ms);return}
 if(page==='powers'&&Drive.learning()){if(down)Drive.button(down);return}
 if(page==='game'){
  // One receiver report is atomic, including a pull-off and a strum.
  const lag=clamp(ms,0,inputDelay*1000),before=highFret(),g=session
  cfg.binding.forEach((b,i)=>{if(up&b)held.delete(i);if(down&b)held.add(i)})
  if(down)Drive.button(down)
  if(g.sustain&&up&cfg.binding[g.sustain.l])holdTick(g,songNow(g)-(cfg.audio+lag)*.001*g.rate,true)
  if(up&&g.drive?.pending&&(up&cfg.binding[g.drive.pending.l]))Drive.release(g,g.drive.pending.l,songNow(g)-(cfg.audio+lag)*.001*g.rate)
  const pick=cfg.binding.findIndex((b,i)=>i>=5&&(down&b)),after=highFret()
  if(over(g))return finish(false)
  if(g.strum){
   if(pick>=5)strike(pick,lag)
   else if(after>=0&&(after!==before||g.pendingPick&&cfg.binding.slice(0,5).some(b=>b&(down|up))))strike(after,lag)
  }else{
   const chord=g.notes[g.idx]?.lanes
   if(chord&&chord.some(l=>down&cfg.binding[l])&&chord.every(l=>held.has(l)))strike(chord.at(-1),lag)
   else cfg.binding.slice(0,5).forEach((b,i)=>{if(down&b)strike(i,lag)})
  }
  if(down&16&&!cfg.binding.includes(16)&&page==='game')startKey()
  return
 }
 if(learn>=0&&down){mapButton(down&-down);return}
 cfg.binding.forEach((b,i)=>{if(up&b)press(i,false,clamp(ms,0,inputDelay*1000))})
 if(page==='pieces'&&(down&32)&&!cfg.binding.includes(32)){Pieces.nextGroup();return}
 if(page==='locker'&&(down&32)&&!cfg.binding.includes(32)){Locker.more();return}
 if(page==='market'&&(down&32)&&!cfg.binding.includes(32)){Shop.filters();return}
 if((page==='home'||page.startsWith('market')||page.startsWith('locker')||page.startsWith('pieces')||page.startsWith('season'))&&cfg.binding.some(b=>down&b)){
  const pressed=cfg.binding.findIndex(b=>down&b)
  press(pressed,true,clamp(ms,0,inputDelay*1000))
  return
 }
 cfg.binding.forEach((b,i)=>{if(down&b)press(i,true,clamp(ms,0,inputDelay*1000))})
 if(down&16&&!cfg.binding.includes(16))startKey()
}
function button(k,on){if(learn>=0&&on){mapButton(k,true);return}let i=cfg.hid.indexOf(k);if(i>=0)press(i,on)}
function startKey(){if(cal)return;if(page==='face52Setup'){highlight(active.length-1);activate();return}if(page==='seasonSetup')return Season.start();if(page==='pieces')return Pieces.apply();if(page==='locker')return Locker.apply();if(page==='market')return Shop.shortcuts();if(page==='game')pauseGame();else if(page==='ready')playImpact();else if(page==='lobby'||page==='arenaSetup'||page==='rushSetup'){
  if(page==='lobby'&&mode!=='retro'&&active[focus]?.classList.contains('pick'))activate()
  highlight(active.length-1);activate()
 }else if(page==='pause'||page==='settings'||page==='cal')back();else activate()}
function press(i,on,lag=0){
 if(page==='testKramer')return
 if(page==='tubeRec'){Take.record(i,on);return}
 if(on&&held.has(i))return
 if(on)held.add(i);else held.delete(i)
 $('pad'+i)?.classList.toggle('lit',on)
 if(page==='lesson'&&tutorialStep<2){if(on)teach(i);else lessonDraw();return}
 if(!on){
 if(page==='game'&&session.sustain?.l===i)holdTick(session,songNow(session)-(cfg.audio+lag)*.001*session.rate,true)
 if(page==='game'&&i<5)Drive.release(session,i,songNow(session)-(cfg.audio+lag)*.001*session.rate)
 if(page==='game'&&session.strum&&i<5){
 const next=highFret()
 if(next>=0&&(next<i||session.pendingPick))strike(next,lag)
 }
 return
 }
 if(cal){if(i>=5)tapCal(lag);else if(i===1)back();return}
 if(page==='game'){if(i<5||session.strum)strike(i<5&&session.pendingPick&&session.strum?highFret():i,lag);return}
 if(page==='load')return
 if(page==='home'&&Frontstage.input(i))return
 if(page.startsWith('season')&&Season.input(i))return
 if(page==='pieces'&&Pieces.input(i))return
 if(page==='locker'&&Locker.input(i))return
 if(page.startsWith('market')&&Shop.input(i))return
 if(page==='wardrobe'&&$('artistName')){Career.commitName(i!==1);return}
 if(page==='persona'&&i===4){Career.showFinale();return}
 if(page==='control'&&i===4){Hall.punch();return}
 if(page==='wardrobe'&&i===4){Career.orange();return}
 if(page==='caches33'&&[2,3,4].includes(i)){Career.flip(i===2?-1:1);return}
 if(page==='bench'&&i===4){Career.mixAxe();return}
 if(i===4&&['shelf','arenaRoad','lobby','arenaSetup','rushSetup','face52Setup'].includes(page)){Audition.toggle();return}
 if(page==='shelfAlbum'&&i===4){Shelf.fav(focus);return}
 if(i>=5){highlight(focus+(i===5?-1:1),true);Music.sfx('click')}
 else if(i===0)activate()
 else if(i===1)back()
 else if(i===2||i===3){if(active[focus]?.classList.contains('choice')&&!active[focus].classList.contains('plot'))activate(i===2?-1:1);else highlight(focus+(i===2?-1:1),true)}
}
function keys(e){
 if(e.target?.id==='artistName'){
  if(e.type==='keydown'&&['Escape','Enter'].includes(e.key)){e.preventDefault();Career.commitName(e.key==='Enter')}
  return
 }
 if(Shelf.key(e))return
 if(Tube.typing(e))return
 if(e.metaKey||e.altKey||e.ctrlKey)return
 if(Keys.capture(e))return
 const k=e.key.toUpperCase(),down=e.type==='keydown',slot=Keys.slot(e.code),playing=Keys.playing()
 if(page==='game'&&session?.kind52==='coop'&&slot>9&&Partner52.key('HJKL;'[slot-10],down,e.repeat)){e.preventDefault();return}
 if(page==='game'&&slot>6&&slot<10){e.preventDefault();if(slot===9)Drive.vibrato(down);else if(down&&!e.repeat)Drive.fire(slot-7);return}
 if(playing&&slot>=0&&slot<7){e.preventDefault();if(!e.repeat)page==='testKramer'?Keys.probe(slot,down):press(slot,down);return}
 if(page.startsWith('season')&&down&&!e.repeat&&Season.key(k)){e.preventDefault();return}
 if(page==='pieces'&&down&&Pieces.key(k,e.repeat)){e.preventDefault();return}
 if(page==='locker'&&down&&Locker.key(k,e.repeat)){e.preventDefault();return}
 if(down&&e.repeat&&k==='F'&&(page==='market'||page==='marketShow')){e.preventDefault();return}
 if(down&&!e.repeat&&page.startsWith('market')&&Shop.key(k)){e.preventDefault();return}
 if(page==='home'&&Frontstage.key(k,down,e))return
 if(page==='testKramer'){if(down&&['ESCAPE','ENTER'].includes(k))back();e.preventDefault();return}
 if(k==='N'&&page==='wardrobe'){if(down&&!e.repeat)Career.rename();return}
 if(k==='N'&&$('listen')&&down&&!e.repeat){e.preventDefault();Audition.skip();return}
 if(k==='M'&&$('listen')){if(down&&!e.repeat)Audition.toggle();return}
 if(down&&e.repeat&&page==='game'){e.preventDefault();return}
 if(['ENTER','ESCAPE','ARROWLEFT','ARROWRIGHT','TAB'].includes(k)){
 e.preventDefault();if(!down||e.repeat)return
 if(k==='ESCAPE')back();else if(k==='ENTER'){if(page==='game')pauseGame();else if(!cal&&learn<0)activate()}
 else if(k==='TAB')highlight(focus+(e.shiftKey?-1:1),true)
 else if(page==='caches33')Career.flip(k==='ARROWLEFT'?-1:1)
 else if(active[focus]?.classList.contains('choice')&&!active[focus].classList.contains('plot'))activate(k==='ARROWLEFT'?-1:1)
 else highlight(focus+(k==='ARROWLEFT'?-1:1),true)
 return}
 if(playing)return
 let i=slot<7?slot:-1
 if(k==='ARROWUP'||k===' ')i=5;if(k==='ARROWDOWN')i=6
 if(i>=0){e.preventDefault();if(learn>=0)return;if(k===' '&&page!=='game'&&!cal&&page!=='lesson'){if(down&&!e.repeat)activate();else if(!down)held.delete(i);return}press(i,down)}
}
onkeyup=onkeydown=keys
window.onfocus=()=>Audition.sleep(false)
window.suspendGame=()=>{window.Partner52?.clearKeys();window.Legends52?.pauseReplay(true);Drive.vibrato(false);if(page==='game')pauseGame();held.clear();prev=0}
onblur=()=>{if(Tube.focused())return;Audition.sleep(true);window.suspendGame();if(cal){const guided=cal.guide;endCal();if(guided)soundcheckIntro();else settings()}}
function impactReady(){
 mode='practice';section=3;selected=0;tempo=2
 clear('ready',home)
 shell('<div class="stack welcome">'+title('Chrome en feu / 128 BPM / 0:15','Impact')+'<p>Repère les accents et suis les frappes de la batterie. Garde le doigt en place quand la même couleur revient et gratte à nouveau.</p><div class="box stack"><div class="line"><b class="gold">❯❯</b> Accent · gratte sur le temps fort pour doubler les points.</div><div class="line"><b>◎</b> Liaison · change de touche sans gratter.</div><div class="line"><b>┃</b> Tenue · garde la touche enfoncée jusqu’au bout de la traînée.</div></div><p>La performance tient compte des temps forts, de la précision, des tenues et des coups en trop. Le public réagit aux 12 derniers gestes.</p>'+choice('Niveau',levels[cfg.diff],d=>{cfg.diff=wrap(cfg.diff+d,3);saveCfg();impactReady();highlight(0)})+btn(icon('play')+' Jouer Impact',playImpact,'cta')+btn('Accueil',()=>home())+'</div>',1)
}

