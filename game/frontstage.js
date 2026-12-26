// The stage, the venue rail and the utility tabs share the game's focus handler.
// Route IDs never depend on the order of buttons or the catalogue size.
window.Frontstage=(()=>{
'use strict'
const tabs=['season','pass','shelf','loge','market']
const rail=['arcade','retro','arena','tour','coop','overdrive','live','practice','control','tutorial','battle','ghost','frontman','groove','memory','chaos','radio','life']
const quick=['room52','records52','effects52','guide52',...(window.Platform?.web?['add52']:[])]
const modeSlot=id=>Face52.modes.findIndex((m,i)=>Face52.keyOf(i)===id)
const skins52={
 coop:['comic',0,1,'#fb6a2f','#7b1a61'],live:['anime',0,0,'#ffae27','#b3212b'],
 battle:['anime',1,0,'#ee2955','#630d2c'],ghost:['anime',0,1,'#67dfef','#302f87'],
 frontman:['comic',1,0,'#ffc742','#ce2444'],groove:['toon',1,0,'#dded54','#0e764e'],
 memory:['pixel',0,1,'#ac7dff','#3e2b72'],chaos:['comic',2,1,'#f966c9','#482592'],
 radio:['toon',2,0,'#54f4db','#314fba'],life:['comic',1,1,'#f38e2e','#a7123b']
}
let offset52=0
function art52(id){
 if(railArt[id])return '<span class="fsCardArt fs-'+railArt[id][0]+'"></span>'
 const [sheet,x,y,a,b]=skins52[id]
 const actor=(sheet,x,y,cls='')=>'<span class="fsSinger52 '+cls+'" style="background-image:url(atlas/'+sheet+'.png);background-position:'+x*50+'% '+y*100+'%"></span>'
 const pair=id==='coop'?actor('comic',0,0,'second52'):''
 return '<span class="fsCardArt fsCover52" style="--a:'+a+';--b:'+b+'">'+actor(sheet,x,y)+pair+'</span>'
}
const railArt={
 retro:['cart','Des concerts en pixel art et un son de console.'],
 arcade:['poster','Joue un morceau au choix.'],
 arena:['survival','Dix duels. Forge tes reliques et choisis ta route.'],
 tour:['tour','Du garage au stade. Huit concerts à débloquer.'],
 overdrive:['comic','Huit défis, du Blitz au Medley.'],
 practice:['practice','Travaille un passage en boucle.'],
 tutorial:['toon','Apprends les gestes de la guitare.'],
 control:['worlds','Choisis ta scène et ton public.']
}
const pad=x=>String(x).padStart(2,'0')
const mapIcon='<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 6 8-3 8 3 8-3v19l-8 3-8-3-8 3zM10 3v19M18 6v19"/></svg>'
const passIcon='<svg viewBox="0 0 30 30" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M15 1 28 6 26 19 15 29 4 19 2 6ZM15 6l-2.4 5-5.6.8 4 4-.9 5.7L15 19l4.9 2.5-.9-5.7 4-4-5.6-.8z"/></svg>'
// Original cut lettering, drawn in two lines to fit wide screens and laptops alike.
const letters={
 L:[55,'M2 0H26V56H54L51 76H2Z'],
 A:[66,'M0 76 16 0H52L66 76H41L39 64H26L24 76ZM28 47H37L33 15Z'],
 M:[85,'M2 76V0H34L43 38 51 0H83V76H60L61 31 51 76H34L24 31 25 76Z'],
 R:[65,'M2 76V0H54L63 9V40L51 50 66 76H39L28 53H26V76ZM26 18V36H36L39 33V21L36 18Z'],
 E:[56,'M2 0H56L53 19H26V29H51L49 46H26V57H56L53 76H2Z'],
 U:[66,'M2 0H26V55L29 58H37L40 55V0H64V65L53 76H13L2 65Z'],
 T:[60,'M0 0H60V20H42V76H18V20H0Z']
}
function word(text,width,x,y,h,fill){
 let off=0,paths=''
 for(const k of text){
  if(k===' '){off+=21;continue}
  const [w,d]=letters[k==='É'?'E':k]
  paths+='<path fill-rule="evenodd" transform="translate('+off+' 0)" d="'+d+(k==='É'?' M13 -4 27 -19H56L34 -4Z':'')+'"/>'
  off+=w+2
 }
 return '<g fill="'+fill+'" transform="translate('+x+' '+y+') scale('+width/off+' '+h/76+')">'+paths+'</g>'
}
function lettering(){
 if(Lang.english())return '<svg class="fsLogo" viewBox="-7 -9 490 244" aria-hidden="true"><g transform="translate(38 2) skewX(-10) rotate(-4 215 122)" font-family="var(--heading)" font-weight="900" stroke="#031322" stroke-width="13" paint-order="stroke"><text x="0" y="104" font-size="146" textLength="410" lengthAdjust="spacingAndGlyphs" fill="#fff9eb">SILENT</text><text x="0" y="205" font-size="151" textLength="410" lengthAdjust="spacingAndGlyphs" fill="#60ffeb">TIDE</text><path fill="#ff5224" stroke="none" d="M3 220Q186 204 446 218L12 231Z"/></g></svg>'
 const title=word('LA MARÉE',424,0,23,79,'#fff9eb')+word('MUETTE',422,0,108,94,'#60ffeb')
 return '<svg class="fsLogo" viewBox="-7 -9 490 244" aria-hidden="true"><defs><pattern id="fsDots" patternUnits="userSpaceOnUse" width="4" height="4"><circle fill="#061831" cx="1" cy="1" r=".9"/></pattern></defs><g transform="translate(53 8) rotate(-4 190 99) skewX(-13)">'+
 '<g stroke="#031123" stroke-linejoin="round" stroke-width="8" transform="translate(3 7)">'+title+'</g>'+title+
 '<path d="M1 181h419v20H1Z" fill="url(#fsDots)" opacity=".2"/><path d="M-14 218Q94 194 434 212L372 216 408 220Q145 208 6 227L32 219Z" fill="#ff643e"/>'+
 '<path d="M-18 76H73L14 79H-18ZM-32 148H34L-8 151H-32ZM348 170l100-4-4 4Z" fill="#081a2f"/>'+
 '<path d="M431 82l35-18-4 11-20 6-11 1ZM428 95l33-4-4 7-29 1ZM-3 40l-32-28 18 3ZM-5 51l-33-6 4-9Z" fill="#ffcc41"/></g></svg>'
}
const waveform=()=>'<span class="fsWave" aria-hidden="true">'+[3,9,18,12,23,15,7,12,4,8,3,2].map((v,i)=>'<i style="--h:'+v+';--j:'+i+'"></i>').join('')+'</span>'
function nav(s){
 const badge='<span class="fsTier" title="Palier '+s.level+' sur '+s.tiers+' · '+s.progress+' / 100 XP">'+passIcon+(s.level?pad(s.level):'')+'</span>'
 const labels=['Jouer','Passe '+badge+(Shop.season.pending().length?'<em class="unclaimed47">'+Shop.season.pending().length+'</em>':''),'Bibliothèque','La Loge','Boutique']
 return '<div class="fsHead"><div class="fsBrand">'+logo+'</div><div class="fsTabs">'+tabs.map((id,i)=>button(id,labels[i],'fsTab')).join('')+'</div>'+
 '<div class="fsTools"><button class="fsGear lang47" title="Français / English" onclick="Lang.flip()">'+(Lang.english()?"FR":"EN")+'</button><div class="fsMoney" title="Médiators">'+Shop.balance()+'</div>'+
 '<button class="fsGear" title="Plein écran" aria-label="Plein écran" onclick="full()">'+icon('full')+'</button>'+
 '<button class="fsGear" title="Réglages" aria-label="Réglages" onclick="openSettings()">'+icon('gear')+'</button></div></div>'
}
function button(id,label,cls,attr=''){
 return btn(label,()=>visit(id),cls,'data-fs="'+id+'" '+attr)
}
function feature(s){
 const concert=s.done?'Tous les concerts terminés':s.seen?'Concert '+pad(s.completed+1)+' / '+pad(s.total):s.total+' concerts'
 const name=s.done?'Port-Cassette':s.seen?s.title:s.tiers+' récompenses'
 const label=s.done?'Rejouer':s.seen?s.completed?'Continuer':'Jouer':'Découvrir'
 const status='<div class="fsMission"><span>'+concert+'</span><i></i>'+safe(name)+'</div>'
 return '<section class="fsFeature" aria-label="Saison 1"><div class="fsSeason"><b>Saison 1</b>'+waveform()+'</div><h1 aria-label="La marée muette">'+lettering()+'</h1>'+
 status+'<div class="fsButtons">'+button('resume',icon('play')+label,'fsLaunch')+
 button('map',mapIcon,'fsBook','title="Vue de la saison" aria-label="Vue de la saison"')+'</div></section>'
}
function cards(){
 const extras=quick.map((id,j)=>button(id,icon(['star','time','disc','bolt','play'][j])+[
  Face52.t('Loge 3D','Backstage'),Face52.t('Palmarès','Records'),Face52.t('Effets','Effects'),Face52.t('Gestes','Techniques'),Face52.t('Ajouter un morceau','Add a song')
 ][j],'fsQuick52')).join('')
 const arrows='<button aria-label="Précédent" onclick="Frontstage.turn(-1)">'+icon('prev')+'</button><b id="fsPage52"></b><button aria-label="Suivant" onclick="Frontstage.turn(1)">'+icon('next')+'</button>'
 const legend='<div class="fsLegend"><i></i>Modes de jeu<span class="fsPage52">'+arrows+'</span><span class="fsActions52">'+extras+'</span></div>'
 return '<section class="fsShelf" aria-label="Modes de jeu"><div class="fsRail">'+rail.map(id=>{
  const i=modeSlot(id),item=Face52.modes[i]
  const label=id==='tour'?'World Tour':modeNames[id]||item[1]
  const hint=item?item[Lang.english()?3:2]:railArt[id][1]
  return button(id,art52(id)+'<span class="fsCardName">'+label+'</span><i>'+icon('play')+'</i>','fsCard','aria-description="'+safe(hint)+'" title="'+safe(hint)+'"')
 }).join('')+'</div>'+legend+'</section>'
}
function turn(dir){
 const first=offset52
 offset52=dir>0?(first>=10?0:first>=7?10:7):first===0?10:first>7?7:0
 focusId(rail[offset52===10?15:offset52+1])
}
function reveal52(index){
 if(index>0){
  if(index<=offset52)offset52=index-1
  if(index>offset52+7)offset52=index-7
 }else if(index===0)offset52=0
 offset52=Math.max(0,Math.min(offset52,rail.length-8))
 ui.querySelectorAll('.fsRail .fsCard').forEach((el,i)=>{
  el.hidden=!!i&&(i<=offset52||i>offset52+7)
 })
 $('fsPage52').textContent=pad(index>=0?index+1:offset52+1)+' / '+rail.length
}
function footer(){
 return '<div class="fsFoot"><div class="fsHelp"><span><b>↑ ↓</b>Parcourir</span><span>'+dot(0)+'Valider</span><button onclick="openSettings()">'+dot(4)+'Réglages</button></div>'+
 ''+Audition.radio()+'<div class="fsStatus"><button id="device" class="tag" onclick="openSettings()" title="Guitare et calibration"></button><button class="fsTest" onclick="Frontstage.test()"><b>K</b>Tester</button></div></div>'
}
function visit(id){
 mode=id
 switch(id){
 case 'room52':Backstage52.open(()=>home('room52'));return
 case 'records52':Legends52.open(()=>home('records52'));return
 case 'effects52':Face52.booth(()=>home('effects52'));return
 case 'add52':AddSong.open(()=>home('add52'));return
 case 'guide52':Feel52.guide(()=>home('guide52'));return
 case 'tour':Face52.career();return
 case 'season':reset();return
 case 'map':Season.open();return
 case 'resume':Season.continueShow();return
 case 'pass':{const s=Season.headline();Season.pass(Shop.season.pending()[0]??Math.min(s.level,s.tiers-1),()=>home('pass'));return}
 case 'market':Shop.open();return
 case 'loge':Locker.open();return
 case 'shelf':Shelf.front();return
 case 'arena':Arena.hub(0,()=>home('arena'));return
 case 'tutorial':lesson(0);return
 case 'control':Hall.open();return
 case 'overdrive':Rush.hub();return
 case 'practice':tempo=2;break
 default:{const i=modeSlot(id);if(i>=0)return Face52.open(i)}
 }
 lobby()
}
let mounting=false,last='resume',card=0,tab=0
function focusId(id){
 if(page==='home')highlight(Math.max(0,active.findIndex(el=>el.dataset.fs===id)))
}
function reset(){mode='arcade';offset52=0;card=0;tab=0;focusId('resume')}
function restore(){home(last)}
function test(){Drive.test(restore)}
function paint(el){
 const id=el?.dataset.fs
 if(!id)return
 last=id
 if(tabs.includes(id))tab=tabs.indexOf(id)
 if(rail.includes(id))card=rail.indexOf(id)
 const shell=$('fsRoot')
 if(!shell)return
 shell.dataset.focus=id
 reveal52(rail.indexOf(id))
 const cast=$('fsCast')
 const scene=id==='pass'?'pass':id==='loge'||id==='market'?'artist':''
 if((cast.dataset.scene||'')===scene)return
 if(cast.childElementCount){Foundry.stop();Players.stop();cast.replaceChildren()}
 cast.dataset.scene=scene
 if(!scene)return
 cast.innerHTML=scene==='pass'?Season.spotlight():Shop.wallpaper()+Career.hero()
 if(!mounting)Shop.mounted()
}
function render(at){
 const s=Season.headline()
 const id=typeof at==='string'?at:at===10?'resume':modeKeys[at]||'resume'
 const bg='<div class="fsBg"><div class="fsPort"></div><div class="fsLight"></div><div class="fsSparks"></div></div><div id="fsCast"></div>'
 const html=nav(s)+feature(s)+cards()+footer()
 if(!rail.includes(id)){offset52=0;card=0}
 else if(rail.indexOf(id)<8)offset52=0
 mounting=true
 mount('<div id="fsRoot">'+bg+html+'</div>',0)
 focusId(id)
 const shelf=ui.querySelector('.fsShelf')
 let spin=0
 shelf.onwheel=e=>{const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(d)<2||performance.now()<spin)return;e.preventDefault();spin=performance.now()+165;focusId(rail[wrap(card+Math.sign(d),rail.length)])}
 mounting=false
 Retro.menu()
}
function input(i){
 if(i===4){openSettings();return true}
 if(i===2||i===3){
  const row=rail.includes(last)?rail:quick.includes(last)?quick:tabs.includes(last)?tabs:['resume','map']
  focusId(row[wrap(row.indexOf(last)+(i===2?-1:1),row.length)])
  return true
 }
 return false
}
function key(k,down,e){
 if(!['K','ARROWLEFT','ARROWRIGHT','ARROWUP','ARROWDOWN'].includes(k))return false
 e.preventDefault()
 if(!down){if(k==='ARROWUP'||k==='ARROWDOWN')held.delete(k==='ARROWUP'?5:6);return true}
 if(e.repeat)return true
 if(k==='K'){test();return true}
 if(k==='ARROWLEFT'||k==='ARROWRIGHT')input(k==='ARROWLEFT'?2:3)
 else{
  const rows=[tabs[tab],'resume',rail[card],quick[0]]
  const row=rail.includes(last)?2:quick.includes(last)?3:tabs.includes(last)?0:1
  focusId(rows[wrap(row+(k==='ARROWUP'?-1:1),rows.length)])
 }
 Music.sfx('click')
 return true
}
return {render,paint,reset,restore,input,key,test,turn}
})()
