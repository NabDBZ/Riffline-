// Accessories are local to each artist. Their loadout follows them when
// changing skins. Their individual skin treatments are saved separately.
window.Rack=(()=>{
'use strict'
const names={
 hat:['Sans ajout','Couronne solaire','Casquette de rue','Haut-de-forme','Sombrero du désert','Bonnet polaire','Cornes infernales','Feutre de minuit','Crête ska','Diadème astral','Kabuto carmin'],
 shoes:['D’origine','Bottes royales','Baskets néon','Richelieus','Bottes de rodéo','Après-skis','Bottes à pointes','Bottines de minuit','Rangers ska','Bottes astrales','Grèves carmin'],
 jacket:['D’origine','Plastron royal','Blouson de piste','Smoking','Veste à franges','Doudoune','Perfecto clouté','Trench de minuit','Blouson ska','Manteau astral','Armure carmin'],
 pose:['Signature','Groove','Fureur','Virtuose'],fx:['Discrets','Signature','Intenses'],
 tint:['D’origine','Givre','Pourpre','Lave','Jade','Monochrome'],
 cut:['D’origine','Contour blanc','Stéréo','Cuivre','Halo bleu'],
 body:['D’origine','Flèche','Velours','Foudre','Courbes']
}
for(const [key,group] of Object.entries(Costumes.editions))names[key].push(...group.items.map(v=>v.name))
const base={axe:0,hat:0,jacket:0,shoes:0}
const standard={pose:0,fx:1,tint:0,body:0}
let target=null,draft={},set=0,last=0,onReturn,paint,saveDesign
const cache=new Map()
function image(kind,n){
 if(!n)return ''
 const key=kind+n
 if(cache.has(key))return cache.get(key)
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
 if(kind==='axe'){
  canvas.width=1000;canvas.height=500
  g.translate(250,250);g.scale(320,320)
  Axes.draw(g,n-1)
 }else{
  canvas.width=540;canvas.height=630
  g.translate(270,kind==='jacket'?40:548);g.scale(4,4);Costumes.draw(g,kind,n,'comic')
 }
 const url=canvas.toDataURL()
 if(cache.size>20)cache.delete(cache.keys().next().value)
 cache.set(key,url);return url
}
function vector(kind,n,x,y,w,invert=false,sy=1){
 if(!n)return ''
 const axis=kind==='axe',height=w*(axis?.5:630/540)
 const x0=axis?-w/4:-w/2,y0=axis?-height/2:-(kind==='jacket'?40:548)*w/540
 return '<g transform="translate('+x+' '+y+') scale('+(invert?-1:1)+' '+sy+')"><image x="'+x0+'" y="'+y0+'" width="'+w+'" height="'+height+'" href="'+image(kind,n)+'"/></g>'
}
let fitting=false,onFit
function open(v,back,style,render,store,fromLocker=false,accept=null){
 fitting=fromLocker;onFit=accept
 target=v;onReturn=back;draft={...style}
 paint=render;saveDesign=store;set=fitting&&v?1:0;last=0;screen()
}
function screen(at=0){
 last=at;clear('marketStyle',onReturn)
 const is3=target?.three
 const cycle=(title,key,list=names[key])=>choice(title,list[draft[key]],d=>{
  do{draft[key]=wrap(draft[key]+d,list.length)}while(Stock.fields.includes(key)&&!Shop.access(key,draft[key]))
  screen(focus)
 })
 const selectIx=draft.axe-1,series=selectIx>=0?Math.floor(selectIx/6):-1
 const instrument=selectIx<0?'D’origine':Axes.list[selectIx].name
 const line=series<0?'Origine':Axes.list[series*6].kind
 const range=choice('Série',line,d=>{
  let s=series,ok=[]
  do{
   s=wrap(s+1+d,Axes.list.length/6+1)-1
   ok=s<0?[0]:Array.from({length:6},(_,j)=>s*6+j+1).filter(i=>Shop.access('axe',i))
  }while(!ok.length)
  const next=1+s*6+(selectIx<0?0:selectIx%6)
  draft.axe=ok.includes(next)?next:ok[0];screen(focus)
 })
 const select=choice('Guitare',instrument,d=>{do{draft.axe=wrap(draft.axe+d,Axes.list.length+1)}while(!Shop.access('axe',draft.axe));screen(focus)})
 const tabs='<div class="rackTabs41"><button onclick="Rack.tab(0)" class="'+(set?'':'here41')+'">Équipement</button>'+
 (target?'<button onclick="Rack.tab(1)" class="'+(set?'here41':'')+'">Style du skin</button>':'')+'</div>'
 let controls=set?cycle('Teinte','tint',target?.ink?['Encre noire','Bleu nuit','Prune','Sépia','Sauge','Négatif']:names.tint)+cycle('Gestuelle','pose')+cycle('Effets','fx')+cycle(is3?'Caisse d’origine':'Finition','body',is3?names.body:names.cut):
  range+select+cycle('Chapeau','hat')+cycle('Veste','jacket')+cycle('Chaussures','shoes')
 const action=btn(fitting?'Garder l’essai':'Enregistrer',()=>{if(saveDesign(draft)){if(fitting)onFit();else{onReturn();toast('Vestiaire enregistré · '+Career.musician().name)}}},'cta')
 const reset=btn('Réinitialiser',()=>{Object.assign(draft,set?standard:base);screen(0)})
 const thumbnails=Array.from({length:6},(_,j)=>{
  const ix=Math.max(series,0)*6+j
  return '<button '+(Shop.access('axe',ix+1)?'':'disabled ')+'title="'+safe(Axes.list[ix].name)+'" class="'+(ix===selectIx?'sel41':'')+'" onclick="Rack.pick('+ix+')"><canvas width="184" height="104" data-axe41="'+ix+'"></canvas></button>'
 }).join('')
 const note=fitting?'Garde ton essai pour retourner à la loge. Appuie ensuite sur Start pour équiper la tenue.':set?(is3&&draft.axe?'La caisse d’origine revient avec la guitare d’origine.':'Le style est enregistré pour ce skin et cet artiste.'):
 'Tes achats sont accessibles à tous tes artistes. Chaque artiste garde sa tenue quand tu changes de skin.'
 const left='<section><div class="vitrine41"><div class="badge41">'+(target?target.name:'La loge')+'  /  '+safe(Career.musician().name)+'</div><div class="preview41">'+paint(draft)+'</div></div>'+
 (set?'<div class="rackNote41">'+(is3?'Glisse pour voir le profil · ':'')+'Orange pour revenir à la tenue</div>':'<div class="rackRow41">'+thumbnails+'</div>')+'</section>'
 const hint='<span class="hint">'+dot(2)+dot(3)+' Modifier</span>'+(target?'<span class="hint">'+dot(4)+' Onglet</span>':'')
 shell('<div class="inspect41 rack41" style="--series:'+(target?.color||'#70eaff')+';--rare:#89ffe7">'+left+'<div class="buySide41 stack"><h2>'+(fitting?'La loge':'Personnaliser')+'</h2>'+tabs+controls+'<p>'+note+'</p><div class="pair">'+reset+action+'</div></div></div>',at,hint)
 for(const c of ui.querySelectorAll('canvas[data-axe41]')){
  const g=c.getContext('2d');g.translate(53,65);g.rotate(-.32);g.scale(62,62);Axes.draw(g,+c.dataset.axe41)
 }
}
function tab(n=1-set){if(!target)return;set=n;screen(0)}
function pick(i){if(!Shop.access('axe',i+1))return;draft.axe=i+1;screen(1)}
return {base,standard,names,open,vector,tab,pick,restore:()=>screen(last)}
})()
