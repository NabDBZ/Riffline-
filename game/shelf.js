// Navigation by album, by artist and by song. Only the selected recording enters Web Audio.
window.Shelf=(()=>{
'use strict'
const groups={originals:['Riffline Originals','Compositions du jeu'],imports:['Mes imports','Fichiers locaux']}
const order=['originals','imports']
const group=s=>s.local44&&s.album?'local/'+JSON.stringify([s.artist,s.album]):s.local44||s.id.startsWith('local-')?'imports':'originals'
const album=s=>s.local44?s.album||'Mes imports':groups[group(s)][0]
const owned=s=>!!(s.local44||s.authored||s.buffer)
const genre=s=>s.local44?s.genre||s.style||'Fichiers locaux':s.style||groups[group(s)][1]
const artist=s=>s.artist||'Riffline'
const favorites=new Set(read('starred3',[]))
const prefix=()=>''
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
function tags(s){
 let a=[genre(s)],style=norm(s.style)
 if(/acoustic|acoustique|piano/.test(style))a.push('Acoustique')
 if(/metal/.test(style))a.push('Métal')
 if(/rap/.test(style))a.push('Rap')
 if(/hard rock/.test(style))a.push('Hard rock')
 if(/rock/.test(style)||['pink','w1','w2','w3'].includes(group(s)))a.push('Rock')
 if(/pop/.test(style))a.push('Pop')
 if(/blues/.test(style))a.push('Blues')
 if(/punk/.test(style))a.push('Punk')
 if(/live|en concert/.test(norm(s.title+' '+s.style)))a.push('Concert')
 return [...new Set(a)]
}
function art(s){
 const g=group(s)
 return '<div class="cover '+s.theme+'">'+icon(({inferno:'fire',volt:'bolt',neon:'disc',frost:'star'})[s.theme]||'disc')+'</div>'
}
const total=(s,role,d,index=0)=>s.counts?.[role]?.[d]?.[index]
function trackInfo(s,role,d,index=0){
 const n=total(s,role,d,index)
 if(n!=null)return n
 let part=partsOf(s)[index-1]
 return chartOf(s,role,d).filter(n=>!part||n.t>=part.t&&n.t<part.end).length
}
const searchText=s=>norm([s.artist,s.title,s.album,album(s),s.style,...tags(s)].join(' '))
const fresh=()=>({name:'',type:'',q:'',star:false,sort:0})
let filters=fresh(),callback=null,exit=null,openGroup='',gridAt=0,trackAt=0,focusReturn=null
function filtered(){
 const q=norm(filters.q)
 return songs().filter(s=>(!filters.name||artist(s)===filters.name)&&(!filters.type||tags(s).includes(filters.type))&&(!filters.star||favorites.has(s.id))&&(!q||q.split(' ').every(x=>searchText(s).includes(x))))
}
function albums(rows){
 const unique=new Map()
 for(const s of rows){
  const k=group(s)
  if(!unique.has(k))unique.set(k,{k,tracks:[]})
  unique.get(k).tracks.push(s)
 }
 const entries=[...unique.values()]
 if(filters.sort)entries.sort((a,b)=>filters.sort===1?album(a.tracks[0]).localeCompare(album(b.tracks[0]),'fr'):b.tracks.length-a.tracks.length)
 else entries.sort((a,b)=>artist(a.tracks[0]).localeCompare(artist(b.tracks[0]),'fr'))
 return entries
}
function open(accept,cancel){
 callback=accept;exit=cancel;openGroup='';trackAt=0;gridAt=0
 grid()
}
function front(){mode='arcade';open(i=>{selected=i;section=0;lobby()},()=>home(6))}
function feature(k){
 front()
 const j=albums(filtered()).findIndex(a=>a.k===k)
 if(j>=0){gridAt=6+j;openGroup=k;detail()}
}
function reset(){filters=fresh();grid()}
const metaLabel=(s,g)=>g==='originals'?'Compositions du jeu':s.local44?safe(artist(s))+' · Local':g==='imports'?'Pendant cette session':safe(artist(s))
function grid(at=-1,typing=false){
 clear('shelf',exit);document.body.classList.add('shelf')
 openGroup=''
 const rows=filtered(),sets=albums(rows)
 const artists=[...new Set(songs().map(artist))].sort((a,b)=>a.localeCompare(b,'fr'))
 const styles=[...new Set(songs().flatMap(tags))].sort((a,b)=>a.localeCompare(b,'fr'))
 const filter=(label,k,arr,def)=>btn('<small>'+label+'</small><span class="clip">'+safe(filters[k]||def)+'</span>'+icon('next'),()=>picker(label,k,arr,def),'filterBtn')
 const controls=filter('Artiste','name',artists,'Tous les artistes')+filter('Genre','type',styles,'Tous les genres')+
 choice('Trier par',['Artiste','Album','Nb de titres'][filters.sort],d=>{filters.sort=wrap(filters.sort+d,3);grid(2)})+
 btn(icon('star')+' Favoris '+(filters.star?'✓':''),()=>{filters.star=!filters.star;grid(3)},'btn '+(filters.star?'favor':''))
 +btn('Tout afficher',reset,'btn')
 +btn(icon('add')+' Importer',()=>Crates.open(()=>grid(5),i=>{filters=fresh();callback(i)}),'btn')
 const shelves=sets.map(({k,tracks},idx)=>{
  let s=tracks[0]
  return btn('<div class="artbox">'+art(s)+'<span>'+tracks.length+'</span></div><b>'+safe(album(s))+'</b><small>'+metaLabel(s,k)+'</small>',()=>{gridAt=6+idx;openGroup=k;detail()},'record album'+(s.local44?'imports':k),Audition.tag(s))
 }).join('')
 const query='<div class="searchBox">'+icon('disc')+'<input type="search" id="findTrack" placeholder="Titre, groupe, album…" aria-label="Rechercher dans la bibliothèque" value="'+safe(filters.q)+'"></div>'
 const head='<div class="spread">'+title(rows.length+' titres   /   '+sets.length+' collections','Bibliothèque')+query+'</div>'
 const body='<div class="shelves"><div class="sideFilters">'+controls+'</div><div class="sleeves">'+(shelves||'<p class="noTracks">Aucun titre pour ces filtres. Choisis « Tout afficher » pour retrouver la bibliothèque.</p>')+'</div></div>'
 const index=at<0?sets.length?6:5:Math.min(at,actions.length-1)
 focusReturn=()=>grid(index)
 shell('<div class="musicLibrary">'+head+body+'</div>',index,'<span class="hint">Jaune / Bleu · Naviguer</span><span class="hint">/ Rechercher</span>')
 const input=$('findTrack')
 input.oninput=()=>{filters.q=input.value;const pos=input.selectionStart;grid(-1,true);$('findTrack').setSelectionRange(pos,pos)}
 if(typing)input.focus()
}
function picker(label,k,arr,def){
 const cur=filters[k],choices=['',...arr],back=()=>grid(k==='name'?0:1)
 clear('shelfFilter',back);document.body.classList.add('shelf')
 const buttons=choices.map(value=>{
  const count=songs().filter(s=>!value||(k==='name'?artist(s)===value:tags(s).includes(value))).length
  return btn('<span class="clip">'+safe(value||def)+'</span><small>'+count+'</small>',()=>{filters[k]=value;grid()},'filterOpt'+(value===cur?' checked':''))
 }).join('')
 focusReturn=back
 shell(title('Bibliothèque   /   Filtres',label)+'<div class="filterGrid">'+buttons+'</div>',Math.max(0,choices.indexOf(cur)))
}
function detail(at=0){
 const list=filtered().filter(s=>group(s)===openGroup),first=list[0]
 if(!first)return grid(gridAt)
 const back=()=>grid(gridAt)
 clear('shelfAlbum',back);document.body.classList.add('shelf')
 const table=list.map((s,j)=>{
  const i=songs().findIndex(t=>t.id===s.id),fav=favorites.has(s.id)
  return btn('<small>'+(String(j+1).padStart(2,'0'))+'</small><div class="songtext"><b>'+safe(s.title)+'</b><small>'+safe(s.style)+'   /   '+s.bpm+' BPM'+Legends52.mark(s)+'</small></div><span>'+fmt(Math.round(s.duration))+'</span><span class="starKey '+(fav?'gold':'')+'" title="Favori" data-star="'+j+'">'+icon('star')+'</span>',()=>{trackAt=j;callback(i)},'albumRow',Audition.tag(s))
 }).join('')
 focusReturn=()=>detail(at)
 const left='<div class="albumHero">'+art(first)+'<div><small>'+prefix(first)+metaLabel(first,openGroup)+'</small><h2>'+safe(album(first))+'</h2><p>'+safe(genre(first))+' · '+list.length+' titre'+(list.length>1?'s':'')+'</p></div></div>'
 shell('<div class="recordDetail">'+left+'<div class="songsTable"><small>Choisis un morceau</small><div class="songRows">'+table+'</div></div></div>',Math.min(at,list.length-1),'<span class="hint">'+dot(4)+' Favori</span><span class="hint">Vert · Sélectionner</span>')
 ui.querySelectorAll('[data-star]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();fav(+e.dataset.star)})
}
function fav(i){
 const song=filtered().filter(s=>group(s)===openGroup)[i];if(!song)return
 if(favorites.has(song.id))favorites.delete(song.id);else favorites.add(song.id)
 save('starred3',[...favorites]);detail(i)
}
function localRows(s){return songs().map((t,i)=>({t,i})).filter(v=>group(v.t)===group(s))}
function nav(index,dir){
 const s=songs()[index],available=[...new Set([...order.filter(g=>songs().some(a=>group(a)===g)),...songs().map(group)])],newG=available[wrap(available.indexOf(group(s))+dir,available.length)]
 return songs().findIndex(a=>group(a)===newG)
}
function key(e){
 if(e.target?.id==='findTrack'){
  if(e.type==='keydown'&&['Enter','Escape','ArrowDown'].includes(e.key)){e.preventDefault();e.target.blur();highlight(active.length>6?6:5,true)}
  return true
 }
 if(page==='shelf'&&e.key==='/'&&e.type==='keydown'){e.preventDefault();$('findTrack')?.focus();return true}
 if(page==='shelfAlbum'&&e.key.toLowerCase()==='o'&&e.type==='keydown'){if(!e.repeat)fav(focus);return true}
 return false
}
function restore(){focusReturn?.()}
return {open,front,feature,group,album,genre,artist,art,owned,nav,total,trackInfo,key,localRows,restore,fav,filtered}
})()
