// The stage, the venue rail and the utility tabs share the game's focus handler.
// Route IDs never depend on the order of buttons or the catalogue size.
window.Frontstage=(()=>{
'use strict'
const tabs=['season','pass','shelf','loge','market']
const rail=['arcade','arena','tour','overdrive','practice','tutorial','control']
const order=[...tabs,'resume','map',...rail]
const railArt={
 arcade:['poster','Joue un morceau au choix.'],
 arena:['survival','Enchaîne les duels et choisis tes bonus.'],
 tour:['tour','Quatre concerts, une seule vie.'],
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
 return '<section class="fsShelf" aria-label="Modes de jeu"><div class="fsLegend"><i></i>Modes de jeu</div><div class="fsRail">'+rail.map(id=>{
  const [art,hint]=railArt[id]
  return button(id,'<span class="fsCardArt fs-'+art+'"></span><span class="fsCardName">'+modeNames[id]+'</span><i>'+icon('play')+'</i>','fsCard','aria-description="'+safe(hint)+'"')
 }).join('')+'</div></section>'
}
function footer(){
 return '<div class="fsFoot"><div class="fsHelp"><span><b>↑ ↓</b>Parcourir</span><span>'+dot(0)+'Valider</span><button onclick="openSettings()">'+dot(4)+'Réglages</button></div>'+
 ''+Audition.radio()+'<div class="fsStatus"><button id="device" class="tag" onclick="openSettings()" title="Guitare et calibration"></button><button class="fsTest" onclick="Frontstage.test()"><b>K</b>Tester</button></div></div>'
}
function visit(id){
 mode=id
 switch(id){
 case 'season':reset();return
 case 'map':Season.open();return
 case 'resume':Season.continueShow();return
 case 'pass':{const s=Season.headline();Season.pass(Shop.season.pending()[0]??Math.min(s.level,s.tiers-1),()=>home('pass'));return}
 case 'market':Shop.open();return
 case 'loge':Locker.open();return
 case 'shelf':Shelf.front();return
 case 'arena':Arena.hub();return
 case 'tutorial':lesson(0);return
 case 'control':Hall.open();return
 case 'overdrive':Rush.hub();return
 case 'practice':tempo=2;break
 }
 lobby()
}
let mounting=false,last='resume',card=0,tab=0
function focusId(id){
 if(page==='home')highlight(Math.max(0,order.indexOf(id)))
}
function reset(){mode='arcade';card=0;tab=0;focusId('resume')}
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
 mounting=true
 mount('<div id="fsRoot">'+bg+html+'</div>',Math.max(0,order.indexOf(id)))
 mounting=false
}
function input(i){
 if(i===4){openSettings();return true}
 if(i===2||i===3){
  const row=rail.includes(last)?rail:tabs.includes(last)?tabs:['resume','map']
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
  const rows=[tabs[tab],'resume',rail[card]]
  const row=rail.includes(last)?2:tabs.includes(last)?0:1
  focusId(rows[wrap(row+(k==='ARROWUP'?-1:1),3)])
 }
 Music.sfx('click')
 return true
}
return {render,paint,reset,restore,input,key,test}
})()
