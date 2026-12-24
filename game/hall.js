window.Hall=(()=>{
'use strict'
const halls=['Le Colisée','Toits de minuit','Acier noir','Prisme','Dunes rouges','Le Majestic','Orbital','Le Sanctuaire','Abyssale','Baie Cassette','Quai 99','Boréale','Nef écarlate','Radio minuit','La Ruche','Îles célestes',...(window.Worlds?.sets||[]).map(s=>s[0])]
const genres=['rock','rap','metal','pop','blues','alt','rave', 'kop', 'lantern', 'punk', 'disco', 'rodeo']
const names=['Rock','Rap','Métal','Pop','Blues','Alternatif','Rave','Virage nord','Veillée','Punk','Disco','Rodéo']
const energy=['Doux','Concert','Déchaîné']
const tags=['Gradins','Plein ciel','Fonderie','Dôme','Plein air','Théâtre','Station','Sommets','Océanarium','Côte rétro','Port industriel','Forêt polaire','Vitraux','Club vinyle','Mur de son','Dirigeables',...(window.Worlds?.sets||[]).map(s=>s[1])]
const levels40=[10,25,50,100,150,200,300]
const names40=['Heat','Fever','Overdrive','Rockstar','Godspeed','Eclipse','Nova']
const spectrum52=['#78edff','#86ffcc','#edff88','#ffcd65','#ff9275','#ff90ce','#c7acff']
const specials=['Dragon rouge','Supernova','Foudre','Distorsion','Berserker']
const rank=c=>{let i=0;while(i<levels40.length&&c>=levels40[i])i++;return i}
const descriptions=['Les riffs et les notes tenues guident le jeu.','Cherche les rimes et les accents de basse.','Attaque les répétitions au médiator.','Repère les couleurs du refrain et rejoue-les à son retour.','Laisse respirer les fins de phrase et tiens les notes.','Alterne les attaques et les réponses mélodiques.']
const natural=s=>{
 const key=Shelf.group(s)
 if(['adc','lmf','many'].includes(key))return 1
 if(['rage','reload'].includes(key))return 2
 if(['gaga','brit'].includes(key))return 3
 if(key==='elwan')return 4
 if(key==='xiu')return 5
 const text=(s.style+' '+((s.local44||key==='imports')?s.title:'')).toLowerCase()
 if(/\brap\b|hip.hop|trap|drill/.test(text))return 1
 if(/m[ée]tal|hardcore/.test(text))return 2
 if(/pop|dance|electro|synth|disco/.test(text))return 3
 if(/blues|funk/.test(text))return 4
 if(/indie|expérimental|nois[e]/.test(text))return 5
 if((s.local44||key==='imports'))return ({frost:1,volt:2,neon:3})[s.theme]||0
 return 0
}
function plan(s,settings=cfg,concert=mode){
 const profile=natural(s),tour=run?.at??0,route=concert==='arena'?Arena.state():null
 // Selection is stable from browsing to gameplay, including an imported track.
 const hash=Array.from(String(s.id||s.title)).reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261)
 const spots=[[0,5,10,13,9,15],[1,10,6,14],[2,12,10,14],[3,9,15,6],[4,11,13,7],[8,6,11,15]][profile]
 const fans=[[0,7,9,11],[1,7,6],[2,9,7],[3,10,6],[4,11,8],[5,8,6]][profile]
 // Resident shows give a few signature songs their own stage direction.
 const shows={cinder:[0,0],pulse:[13,11],night:[10,6],acier:[2,9],dune:[5,4]}
 const live=shows[s.id]||(/acoustic|acoustique|piano/i.test(s.title+' '+s.style)?[[5,8],[11,8],[13,4]][hash%3]:null)
 const houseByBoss=[10,11,14,8,12,2,8,5,4,15,14,12]
 const opponent=route?Fight.index(route):-1
 const touring=route&&['rush','saga'].includes(route.kind)
 const defaultHall=concert==='tour'?[13,10,11,0][tour]:route?
  (touring&&opponent<5?[10,11,14,8,12,2,15,9,13,0][route.at]:houseByBoss[opponent]??profile):
  live?live[0]:spots[hash%spots.length]
 const house=settings.house<0||settings.house>=16&&!Shop.available(settings.house-16)?defaultHall:settings.house
 const autoFan=live?live[1]:(hash>>>9)%3===0?profile:fans[(hash>>>5)%fans.length]
 const audience=settings.audience<0?autoFan:settings.audience
 return {house,profile,audience,genre:genres[audience],fx:settings.fx}
}
// Keep the physical hall separate from the optional Arcade set. A user
// trying a skin in the store or rehearsing never edits the Arcade override.
const shows52=()=>window.Show52?.venues||[]
const savedShow=()=>window.Face52?.state?.global?shows52()[Face52.state.show]:null
function tag(s){
 const live=mode==='arcade'&&savedShow()
 return btn('<small>Scène et foule</small><span class="value">'+(live?.name||halls[plan(s).house])+icon('next')+'</span>',()=>{const ix=focus;open(()=>lobby(ix),s)},'choice hallChoice')
}
function tip(s,role){
 const profile=natural(s)
 if(role===0)return descriptions[profile]
 if(role===2)return 'Fais pulser les graves et prolonge les notes tenues.'
 return ['Suis la pulsation de la guitare et ses contretemps.','Marque le kick et la caisse claire.','Joue les riffs coupés et les attaques du médiator.','Marque les temps forts et les contretemps du refrain.','Laisse rebondir les contretemps.','Réponds aux variations de la batterie.'][profile]
}
let state,sample,backTo,previewFrame,started=0,last=-1,demo=-1,until=0
let fitting=-1,arcadeDesk=false,showIndex=-1
function open(back=()=>home(7),song=chosen(),trySet=-1){
 fitting=trySet
 arcadeDesk=fitting<0&&['arcade','control'].includes(mode)&&!!window.Face52?.state&&shows52().length>0
 showIndex=arcadeDesk?(savedShow()?.id??-1):-1
 backTo=back;sample=song;state={trackStyle:cfg.trackStyle||0,house:cfg.house,audience:cfg.audience,fx:cfg.fx,theme:cfg.theme}
 if(state.house>=16&&!Shop.available(state.house-16))state.house=-1
 if(!stageReady){Stage.init($('world'));stageReady=true}
 started=performance.now();last=demo=-1;until=0;Stage.reset();screen(0)
}
function screen(at=0){
 cancelAnimationFrame(previewFrame)
 clear('control',backTo);document.body.className='lobby control'
 const p=plan(sample,state),theme=themeIds[state.theme]||sample.theme
 const live=shows52()[showIndex]
 const ownHouse=p.house
 if(live){p.house=live.house;p.show52=live.id}
 if(window.Face52?.state){
  p.pet52=Face52.state.pet;p.celebration52=Face52.state.celebration
 }
 if(fitting>=0)p.house=16+fitting
 const english=window.Lang?.english()
 const cycle=(label,key,list,auto=false,autoName='')=>{
  const v=state[key]
  return choice(label,key==='house'&&live?(english?'Restore hall':'Revenir à la salle'):v<0?'Auto · '+autoName:list[v],dir=>{
   if(key==='house'&&live){showIndex=-1;screen(focus);return}
   let next=v
   do{next=auto?wrap(next+1+dir,list.length+1)-1:wrap(next+dir,list.length)}
   while(key==='house'&&next>=16&&!Shop.available(next-16))
   state[key]=next;screen(focus)
  })
 }
 const room=fitting>=0?'':cycle('Salle','house',halls,true,halls[ownHouse])
 const showChoice=arcadeDesk?choice('Showtime',live?.name||(shows52().length+(english?' venues':' scènes')),dir=>{
  showIndex=wrap(showIndex+dir+1,shows52().length+1)-1
  screen(focus)
 },'choice showChoice52'+(live?' active52':'')):''
 const controls=room+showChoice+cycle('Public','audience',names,true,names[p.audience])+
  cycle('Éclairage','theme',['Auto · '+themes[themeIds.indexOf(sample.theme)],...themes.slice(1)])+cycle('Effets','fx',energy)+cycle('Piste','trackStyle',['Assortie','Classique'])
 const saveChanges=()=>{
  Object.assign(cfg,state);saveCfg()
  if(arcadeDesk){
   Face52.state.global=!!live
   if(live)Face52.state.show=live.id
   Face52.saveState()
  }
  backTo()
 }
 const moves=['Cornes et poings levés sur les riffs.','Les casquettes se balancent sur la basse.','Les premiers rangs secouent la tête.','Une vague de bracelets traverse la salle.','Le public se balance à mi-tempo.','Les téléphones illuminent la fosse.','Les bâtons lumineux pulsent sur les temps.','Les tribunes se répondent à coups de drapeaux.','Des lumières chaudes suivent les mouvements du public.','Les crêtes bondissent dans le pogo.','Les rangées de lunettes fluo dansent en décalé.','Les chapeaux marquent le balancement du rythme.']
 const catalog=live?shows52():halls,index=live?live.id:p.house
 const dots=catalog.map((h,i)=>i>=16&&i!==index&&!Shop.available(i-16)?'':'<i class="'+(i===index?'now':'')+'"></i>').join('')
 const label=fitting>=10&&!Shop.available(fitting)?'Passe de saison':fitting>=0?'Essai boutique':String(index+1).padStart(2,'0')+' / '+catalog.length
 const head='<div class="halltitle"><small>'+label+' · '+(live?'Showtime':tags[p.house])+'</small><h2>'+(live?.name||halls[p.house])+'</h2><div>'+dots+'</div><strong id="demo40"></strong></div>'
 const tip=live?live[english?'en':'fr']:moves[p.audience]
 const reset=()=>{showIndex=-1;state={trackStyle:0,house:-1,audience:-1,fx:1,theme:0};screen(0)}
 shell(head+Arena.concertView(Career.data.look,p.house,true)+'<div class="stack soundDesk'+(arcadeDesk?' extended52':'')+'">'+title('Aperçu en direct   /   '+names[p.audience],'Régie')+controls+'<p>'+tip+'</p>'+(fitting>=0?btn('Retour à la boutique',backTo,'cta'):btn('Appliquer',saveChanges,'cta')+btn('Tout en auto',reset))+'</div>',at,'<span class="hint">'+dot(2)+dot(3)+' Changer</span><span class="hint">'+dot(4)+' Ultime suivant</span>')
 Stage.place47(document.querySelector('.sample47'))
 const step=.38,look=Career.data.look
 const demoChart=[0,2,[1,3],2,1,0,1,[2,4],3,1,2,3,4,[0,2],1,3].map((v,i)=>({
  l:Array.isArray(v)?v[0]:v,lanes:Array.isArray(v)?v:null,
  hold:i%4===0?.26:0,accent:i%4===3,tap:i%4===1&&!Array.isArray(v)
 }))
 const badge=$('demo40')
 let row=[],previewHeld=new Set()
 function tick(){
  if(page!=='control')return
  const clock=performance.now(),t=(clock-started)*.001,ix=Math.floor(t/step),stamp=until>clock&&p.fx>0
  const combo=stamp?200:3+ix%40*8,k=rank(combo)
  if(last!==ix||!row.length){
   const v=demoChart[ix%16]
   previewHeld=new Set(v.lanes||[v.l])
   for(const lane of previewHeld)Stage.hit(lane,1,combo)
   row=Array.from({length:8},(_,i)=>({...demoChart[(ix+i+1)%16],t:step*(ix+i+1)}))
   last=ix
  }
  const msg=stamp?specials[demo]+'  /  '+names40[k-1]:!p.fx?'Effets doux  /  Ultimes masqués':(k?names40[k-1]:'Série')+'  /  '+combo
  if(badge.textContent!==msg)badge.textContent=msg
  const from52=t-t%(step*40)
  Stage.draw({...p,classicTrack:state.trackStyle===1,streak:k,deck:0,axe:look.axe,trail:look.trail,ultimate:stamp?demo:-1,
   from52,to52:from52+step*40,
   ultLeft:stamp?(until-clock)/5200:0,songId:p.house===1?sample.id:'regie',
   duration:step*40,time:t,showTime:t%(step*40),clock:clock*.001,mode:'arcade',held:previewHeld,
   notes:row,idx:0,lanes:5,speed:2.18,energy:.58+.25*Math.cos(t*Math.PI/step),drop:Math.max(0,1-t%(step*8)),
   crowd:.85,rating:95,boost:combo>=100,combo,theme,difficulty:1,section:Math.floor(ix%40/5),bpm:60/step,playing:true})
  previewFrame=requestAnimationFrame(tick)
 }
 tick()
}
function punch(){
 if(page!=='control'||!state.fx)return
 demo=(demo+1)%specials.length;until=performance.now()+5200
}
function live(g,boost){
 const k=rank(g.combo),lastBand=g.band||0
 if(g.band!==k||g.hot!==boost||g.stageFx!==g.fx){
  g.hot=boost;g.band=k;g.stageFx=g.fx
  if(k>lastBand&&k>=2&&mode!=='practice')respond(g,k>=3?'cheer':'applause',.27+.06*k,3.2)
  const battle=$('battle'),target=$('heat32')
  battle.dataset.tier=k;battle.dataset.fx=g.fx
  battle.classList.toggle('solo32',k>=1&&g.fx>0)
  battle.classList.toggle('encore32',boost&&g.fx>0)
  target.dataset.rank=k
  const label=k?names40[k-1]:'Série',nova=k===levels40.length
  const bars=levels40.map((n,i)=>{
   const tint=nova&&g.fx>0?' style="--heat32:'+spectrum52[i]+'"':''
   return '<i class="'+(i<k?'on':'')+'"'+tint+'></i>'
  }).join('')
  target.innerHTML='<div>'+bars+'</div><small>'+label+(nova?' · '+levels40[k-1]:' → '+levels40[k])+'</small>'
 }
 return k
}
// Put the pulse underneath the actual attacks. The chart stays in seconds.
// On loose performances the grid follows local changes, fading low-confidence bars.
function beatMap(song){
 const beat=60/song.bpm
 if(song.grid)return ()=>[song.grid.phase||0,song.grid.active?1:.4]
 if(!song.charts)return ()=>[.45,1]
 const notes=song.charts.rhythm?.[1]||song.charts.lead[1]
 const step=beat*8,period=beat/(Math.PI*2)
 const markers=[]
 let phase=0
 for(let mid=0;mid<song.duration+step;mid+=step){
  let x=0,y=0,sum=0
  for(const [ms,,,tap,what,accent] of notes){
   const t=ms*.001
   if(t<mid-step*1.6)continue
   if(t>mid+step*1.6)break
   const weight=(1-Math.abs(mid-t)/(step*1.6))*(accent?3:tap?.3:what==='kick'||what==='snare'?2:1)
   x+=Math.cos(t/period)*weight;y+=Math.sin(t/period)*weight;sum+=weight
  }
  const certainty=sum?Math.hypot(x,y)/sum:0
  const raw=Math.atan2(y,x)*period
  if(certainty>.22)phase=raw+Math.round((phase-raw)/beat)*beat
  markers.push([phase,clamp(certainty*1.45,.26,1)])
 }
 return t=>{
  const x=clamp(t/step,0,markers.length-1),i=Math.floor(x),a=markers[i],b=markers[i+1]||a
  return [a[0]+(b[0]-a[0])*(x-i),a[1]+(b[1]-a[1])*(x-i)]
 }
}
return {levels40,names40,rank,beatMap,plan,open,screen,tag,tip,live,punch,natural,halls,names,genres}
})()
