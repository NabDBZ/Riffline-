// P2, the memory game and the asynchronous rival all use the song clock.
window.Partner52=(()=>{
'use strict'
const t=(a,b)=>Face52.t(a,b)
let previous=0
const p2keys='HJKL;'
const ratio=(n,d)=>Math.round(100*n/Math.max(d,1))
function memory(g){
 const len=3+g.diff,step=60/Math.max(60,g.song.bpm)*(g.song.bpm>130?2:1)
 const targets=[],phrases=[]
 let head=g.from
 for(const [index,src] of g.notes.entries()){
  if(src.t<head||src.t+step*(2*len+.5)>g.to)continue
  const notes=g.notes.slice(index,index+len)
  if(notes.length<len)break
  const seq=notes.map(n=>n.l)
  const a={t:src.t,step,seq,at:targets.length}
  phrases.push(a)
  seq.forEach((l,j)=>targets.push({t:src.t+(len+j+.5)*step,l,accent:j===0,event:'guitar',hold:0,tap:false}))
  head=src.t+step*(2*len+1)
 }
 if(!targets.length)throw Error(t('Passage trop court','Passage too short'))
 g.notes=targets;g.memory52=phrases
}
function arrange(g){
 if(g.kind52==='memory')memory(g)
 if(g.kind52==='coop'){
  const bass=chartOf(g.song,'bass',g.diff).filter(n=>n.t>=g.from&&n.t<g.to)
  if(!bass.length)throw Error(t('Aucune ligne de basse','No bass line'))
  g.p2={notes:bass,i:0,hits:0,score:0,combo:0,sync:0,keys:new Set(),last:-10,tap:-10,one:-10,perfect:0}
 }
 if(g.kind52==='battle'){
  // The opponent plays events from this arrangement. Each round ends at
  // an actual attack. An odd number of rounds prevents an undecided result.
  const len=g.notes.length,rounds=len>=78?7:len>=45?5:len>=18?3:1
  const d=g.duel={mine:0,theirs:0,picks:[],phrase:0,clock:0,events:[],crowd:50}
  const seed=Array.from(String(g.song.id)).reduce((x,ch)=>(x*31+ch.charCodeAt(0))>>>0,0)
  d.who=217+(seed+g.diff)%10
  for(let j=0;j<rounds;j++){
   const from=Math.floor(j*len/rounds),to=Math.floor((j+1)*len/rounds)
   const rate=.44+.115*g.diff+.09*(j%3)+.05*j/rounds
   const need=Math.min(to-from,1+Math.floor((to-from)*rate))
   const phrase={from,to,hits:0,rival:0,need}
   d.picks.push(phrase)
   // The rival favours accents and struggles with large fret changes.
   const options=g.notes.slice(from,to).map((n,h)=>({n,
    priority:Math.sin(seed%997+(h+from)*7.52)+.65*(+!!n.accent)-.13*Math.abs(n.l-(g.notes[h+from-1]?.l??n.l))
   }))
   for(const {n} of options.sort((a,b)=>b.priority-a.priority).slice(0,need-1))
    d.events.push({t:n.t,mask:(n.lanes||[n.l]).reduce((v,l)=>v|1<<l,0),phrase})
  }
  d.events.sort((a,b)=>a.t-b.t)
 }
}
function start(g){
 previous=0
 $('partner52')?.remove()
 if(g.kind52==='ghost'){
  g.ghost=Legends52.best(g)
  g.rival={idx:0,score:0}
 }
 if(g.duel||g.ghost){
  const rival=g.ghost?.outfit?.skin
  const who=g.ghost?Shop.closet.get(rival):Shop.closet.get('c'+g.duel.who)
  const avatar=who?.three?'<img alt="" src="'+Foundry.thumbnail(who.i,g.ghost?.outfit)+'">':g.ghost?Shop.closet.render(g.ghost.outfit):''
  hud.insertAdjacentHTML('beforeend','<div id="partner52" class="opponent52"><div>'+avatar+'</div><small>'+safe(who?.name||g.ghost?.artist||'Rival')+'</small><b id="opText52"></b><span class="frets52">'+colors.slice(0,g.diff+3).map(x=>'<em style="--note:'+x+'"></em>').join('')+'</span><i id="opBar52"></i></div>')
 }
 if(g.p2||g.memory52)hud.insertAdjacentHTML('beforeend','<canvas id="partner52" width="640" height="'+(g.p2?800:285)+'" class="'+(g.p2?'bass52':'echo52')+'"></canvas>')
}
function key(k,down,repeat){
 const idx=p2keys.indexOf(k)
 if(idx<0||k.length!==1)return false
 const p=session?.p2
 if(p&&!repeat){
  if(down){p.keys.add(idx);pick(session,idx,songNow(session)-cfg.audio/1000)}
  else p.keys.delete(idx)
 }
 return true
}
function clearKeys(){
 previous=0
 const p=session?.p2
 if(p){p.keys.clear();p.pending=null}
}
function pad(mask,ms=0){
 const down=mask&~previous;previous=mask
 const g=session,p=g?.p2
 if(page!=='game'||!p)return
 const now=songNow(g)-(cfg.audio+clamp(ms,0,125))*.001
 let lane=-1
 for(let i=0;i<5;i++){
  if(mask&cfg.binding[i]){p.keys.add(i);lane=i}
  else p.keys.delete(i)
 }
 if(!g.strum){
  if(lane>=0&&down&cfg.binding[lane])pick(g,lane,now)
  return
 }
 const strummed=down&(cfg.binding[5]|cfg.binding[6])
 if(strummed){
  if(!pick(g,lane,now,true))p.pending={t:now}
 }else if(p.pending&&now-p.pending.t<=.045&&lane>=0){
  if(pick(g,lane,p.pending.t,true))p.pending=null
 }
}
function expire(p,g,t){
 while(p.i<p.notes.length&&p.notes[p.i].t<t-g.window-.000001){p.i++;p.combo=0}
}
function sync(g,t){
 const p=g.p2
 if(Math.abs(p.one-p.last)<=.11&&t-p.tap>.12){
  p.tap=t;p.sync++;g.score+=150;p.score+=150
  if(p.sync%8===0)shout('DUO ×'+p.sync)
 }
}
function pick(g,lane,time,wait=false){
 const p=g.p2
 if(time<g.from-g.window||lane>g.diff+2)return false
 expire(p,g,time)
 const n=p.notes[p.i]
 if(!n||lane!==n.l||Math.abs(time-n.t)>g.window+.000001){
  if(!wait&&n&&Math.abs(time-n.t)<g.window)p.combo=0
  return false
 }
 p.pending=null;p.last=time;p.i++;p.hits++;p.combo++
 const perfect=Math.abs(time-n.t)<g.window*.47
 if(perfect)p.perfect++
 const points=(perfect?100:65)*(n.accent?2:1)*(1+Math.min(3,Math.floor(p.combo/8)))
 g.score+=points;p.score+=points
 sync(g,time)
 return true
}
function hit(g,n,time){
 if(g.p2){g.p2.one=time;sync(g,time)}
 if(g.duel){
  const phrase=g.duel.picks.find(p=>p.from<=g.idx-1&&p.to>g.idx-1)
  if(phrase)phrase.hits++
 }
}
function judge(g){
 const d=g.duel
 while(d.phrase<d.picks.length&&g.idx>=d.picks[d.phrase].to){
  const a=d.picks[d.phrase++],mine=a.hits>=a.need
  d[mine?'mine':'theirs']++
  d.crowd=Math.round(50+50*(d.mine-d.theirs)/d.picks.length)
  g.crowdTarget=clamp(g.crowdTarget+(mine?.22:-.22),.05,1)
  if(!g.finished)respond(g,mine?'cheer':'boo',.36,1.7)
  if(!g.finished)shout(mine?t('Public conquis !','Crowd won!'):t('Riposte !','Counter!'))
 }
}
function text(c,v,x,y,size,color='#fff7df'){
 c.font='900 '+size+'px "Avenir Next Condensed",sans-serif';c.fillStyle=color;c.textAlign='center';c.fillText(v,x,y)
}
function dot(c,x,y,r,col){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill();c.lineWidth=3;c.strokeStyle='#fff9';c.stroke()
}
function drawBass(g,c,now){
 const p=g.p2,L=g.diff+3
 const x=(l,z)=>320+((l+.5)/L-.5)*(282+330*z)
 c.fillStyle='#11132bf7';c.fillRect(0,0,640,800)
 text(c,'02   /   '+t('BASSE','BASS')+'     '+ratio(p.hits,p.i)+' %     ×'+p.combo,320,54,40,'#8bffe1')
 for(let i=0;i<L;i++){
  c.lineWidth=5;c.strokeStyle=colors[i]+'66';c.beginPath();c.moveTo(x(i,0),102);c.lineTo(x(i,1),680);c.stroke()
  dot(c,x(i,1),680,39,p.keys.has(i)?colors[i]:'#111326')
  text(c,window.Keys?Keys.short(10+i):p2keys[i],x(i,1),695,43,p.keys.has(i)?'#16142b':colors[i])
 }
 for(let i=p.i;i<p.notes.length;i++){
  const n=p.notes[i],z=1-(n.t-now)/g.travel
  if(z<0)break
  if(z>1.1)continue
  const X=x(n.l,z),y=102+z*578
  dot(c,X,y,18+z*15,colors[n.l]);text(c,'◆',X,y+9,23,'#211a2f')
 }
 text(c,'SYNC '+p.sync+'    •    '+num(p.score)+' PTS',320,775,34,now-p.last<.25?'#ffdf64':'#f8e8f8')
}
function drawMemory(g,c,now){
 const a=g.memory52.find(p=>p.t+(2*p.seq.length+.45)*p.step>=now)
 c.fillStyle='#120e27f5';c.fillRect(0,0,640,285)
 if(!a)return
 const N=a.seq.length,u=(now-a.t)/a.step,answer=u>=N-.1
 text(c,answer?t('À TOI','YOUR TURN'):t('MÉMORISE','REMEMBER'),320,59,42,answer?'#87ffe0':'#ffe365')
 for(let i=0;i<N;i++){
  const X=(i+.5)*580/N+30,z=Math.max(0,1-Math.abs((answer?u-N-.5:u)-i)*1.6)
  dot(c,X,151,31+14*z,answer?(z>.4?'#fffddd':'#453e61'):u>=i?colors[a.seq[i]]:'#342f48')
  text(c,answer?'?':u>=i?(window.Keys?Keys.short(a.seq[i]):'ASDFG'[a.seq[i]]):'·',X,162,31,z>.4||!answer&&u>=i?'#160e2b':'#e1dafd')
 }
 if(answer){
  c.fillStyle='#87ffe0';c.fillRect(30,231,580*clamp((u-N)/N,0,1),9)
  c.fillStyle='#fff';for(let i=0;i<N;i++)c.fillRect((i+.5)*580/N+28,220,4,32)
 }else text(c,'01   /   '+N+'  '+t('COULEURS','COLOURS'),320,245,29)
}
function lights(mask){
 const el=$('partner52')
 if(!el)return
 const move=cfg.fx&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 el.querySelectorAll('em').forEach((e,l)=>{
  if(mask&1<<l)e.animate([{opacity:1,background:'white'},{opacity:1,offset:.37},{opacity:.24}],{duration:250})
 })
 if(move)el.firstElementChild.animate([{transform:'translateY(-5%) rotate(-5deg)'},{transform:'none'}],{duration:220})
}
function frame(g,now,visual){
 if(g.p2){
  expire(g.p2,g,now-inputDelay-splitReport)
  drawBass(g,$('partner52').getContext('2d'),visual)
 }else if(g.memory52)drawMemory(g,$('partner52').getContext('2d'),visual)
 else if(g.duel){
  const d=g.duel
  let mask=0
  while(d.clock<d.events.length&&d.events[d.clock].t<=now){
   const event=d.events[d.clock++]
   event.phrase.rival++;mask=event.mask
  }
  if(mask)lights(mask)
  judge(g)
  const p=d.picks[d.phrase]
  textAt('opText52',p?p.rival+' / '+(p.need-1)+' '+t('frappes','hits'):'FINAL')
  $('opBar52').style.width=(100-d.crowd)+'%'
 }else if(g.ghost){
  const r=g.rival,events=g.ghost.hits
  const before=r.idx
  while(r.idx<events.length&&events[r.idx][0]<=now*1000)r.score=events[r.idx++][2]
  if(before!==r.idx)lights(events[r.idx-1][1]||31)
  if(r.idx===events.length)r.score=g.ghost.score
  textAt('opText52',num(r.score)+' PTS')
  $('opBar52').style.width=(100*r.score/Math.max(1,g.ghost.score))+'%'
 }
}
function mission(g){
 if(g.p2)return 'J1 '+ratio(g.hits,g.idx)+' %    /    J2 '+ratio(g.p2.hits,g.p2.i)+' %    /   SYNC '+g.p2.sync
 if(g.duel){
  const d=g.duel,p=d.picks[d.phrase]
  return '★ '+d.mine+' – '+d.theirs+' ★  '+(p?p.hits+'/'+p.need+'  ·  ':'')+t('Public ','Fans ')+d.crowd+' %'
 }
 if(g.kind52==='ghost')return g.ghost?'GHOST   /   '+(g.score>=g.rival.score?'+':'')+num(g.score-g.rival.score):t('Première prise','First take')
 if(g.memory52)return 'MEMORY JAM'
}
function win(g){
 if(g.p2)return g.p2.hits*2>=g.p2.notes.length&&g.hits*2>=g.notes.length
 if(g.duel){judge(g);return g.duel.mine>g.duel.theirs}
 if(g.ghost)return g.score>g.ghost.score
}
function summary(g){
 if(g.p2)return 'J1 '+ratio(g.hits,g.notes.length)+' % · J2 '+ratio(g.p2.hits,g.p2.notes.length)+' % · SYNC '+g.p2.sync
 if(g.duel)return t('Manches','Rounds')+'   '+g.duel.mine+' / '+g.duel.theirs
 if(g.ghost)return 'Rival · '+num(g.ghost.score)+' PTS'
}
return {key,clearKeys,pad,arrange,start,hit,frame,mission,win,summary,pick}
})()
window.kramerSecond=(mask,ms)=>Partner52.pad(mask,ms)
