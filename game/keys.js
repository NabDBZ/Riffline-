// SPDX-License-Identifier: MIT
// Keyboard layouts. Bindings hold physical key codes, so a layout keeps its
// shape on QWERTY, AZERTY and QWERTZ. Only the printed labels change.
window.Keys=(()=>{
'use strict'
const t=(a,b)=>Face52.t(a,b)
// 0-4 frets, 5-6 strum, 7-8 powers, 9 vibrato, 10-14 second player.
const size=15,none=-1
const row=text=>text.split(' ').map(x=>x.split('|'))
const presets=[
 [['Classique','Classic'],row('KeyA KeyS KeyD KeyF KeyG ArrowUp|Space ArrowDown KeyU KeyI KeyV KeyH KeyJ KeyK KeyL Semicolon')],
 [['Comme une guitare','Like a guitar'],row('F1 F2 F3 F4 F5 Enter ShiftRight Backspace Backslash Quote KeyH KeyJ KeyK KeyL Semicolon')],
 [['Deux mains','Two hands'],row('KeyD KeyF KeyJ KeyK KeyL Space ArrowDown KeyU KeyI KeyV Digit6 Digit7 Digit8 Digit9 Digit0')],
 [['Chiffres','Number row'],row('Digit1 Digit2 Digit3 Digit4 Digit5 ArrowUp|Enter ArrowDown KeyU KeyI KeyV KeyH KeyJ KeyK KeyL Semicolon')]
]
const reserved=/^(Escape|Tab|CapsLock|ContextMenu|PrintScreen|F11|F12|(Control|Alt|Meta|OS)(Left|Right)?)$/
const codeOK=c=>typeof c==='string'&&/^[A-Za-z0-9]{2,24}$/.test(c)&&!reserved.test(c)
function valid(map){
 if(!Array.isArray(map)||map.length!==size)return false
 const all=map.flat()
 return map.every(a=>Array.isArray(a)&&a.length>0&&a.length<4)&&all.every(codeOK)&&new Set(all).size===all.length
}
const copy=map=>map.map(a=>a.slice())
let map=valid(cfg.keys)?copy(cfg.keys):copy(presets[0][1]),index=new Map(),layout=new Map()
const down=new Set()
let learning=none,most=0,leaving=()=>home(),usb=0
function reindex(){index=new Map(map.flatMap((codes,i)=>codes.map(c=>[c,i])))}
reindex()
navigator.keyboard?.getLayoutMap?.().then(m=>{layout=m}).catch(()=>{})
const slot=code=>index.get(code)??none
const marks={ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Enter:'↵',Backspace:'⌫',ShiftLeft:'⇧',ShiftRight:'⇧',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backslash:'\\',BracketLeft:'[',BracketRight:']',Minus:'-',Equal:'=',Backquote:'`'}
function name(code){
 if(code==='Space')return t('Espace','Space')
 if(marks[code]&&!layout.get(code)&&!cfg.keyNames?.[code])return marks[code]
 return (layout.get(code)||cfg.keyNames?.[code]||code.replace(/^(Key|Digit)/,'').replace(/^Numpad/,'Num ')).toUpperCase()
}
const short=i=>name(map[i][0])
const long=i=>map[i].map(name).join(' / ')
const frets=()=>[0,1,2,3,4].map(short).join(' ')
// While music, a test or a lesson is running, bindings win over menu shortcuts.
const playing=()=>page==='game'||page==='tubeRec'||page==='testKramer'||!!cal||page==='lesson'&&tutorialStep<2
function store(){cfg.keys=copy(map);saveCfg();reindex()}
function assign(i,code,label){
 const other=slot(code)
 if(other===i&&map[i].length===1)return true
 if(other>=0&&other!==i){
  // The key was in use: the two actions trade places.
  const rest=map[other].filter(c=>c!==code)
  map[other]=rest.length?rest:[map[i][0]]
 }
 map[i]=[code]
 if(!valid(map)){map=valid(cfg.keys)?copy(cfg.keys):copy(presets[0][1]);reindex();return false}
 if(label&&label.length===1)cfg.keyNames={...cfg.keyNames,[code]:label}
 store();return true
}
const current=()=>presets.findIndex(([,m])=>JSON.stringify(m)===JSON.stringify(map))
function use(i){map=copy(presets[i][1]);store()}
function capture(e){
 if(page!=='keys')return false
 const on=e.type==='keydown'
 if(learning>=0){
  e.preventDefault()
  if(!on||e.repeat)return true
  if(e.code==='Escape'){learning=none;panel(focus);return true}
  if(!codeOK(e.code)){toast(t('Cette touche est réservée. Choisis-en une autre.','That key is reserved. Pick another one.'));return true}
  const i=learning;learning=none
  if(assign(i,e.code,e.key))toast(names()[i]+' · '+long(i))
  panel(focus);return true
 }
 const i=slot(e.code)
 if(on)down.add(e.code);else down.delete(e.code)
 light(i,on)
 if(['Escape','Enter','Tab','Space'].includes(e.code)||e.code.startsWith('Arrow'))return false
 e.preventDefault();return true
}
function light(i,on){
 if(i>=0)$('key'+i)?.classList.toggle('lit',on)
 const n=[...down].filter(c=>slot(c)>=0&&slot(c)<5).length
 most=Math.max(most,n)
 if($('keyMost'))$('keyMost').textContent=most
}
const names=()=>[...['Vert','Rouge','Jaune','Bleu','Orange'].map((x,i)=>t(x,['Green','Red','Yellow','Blue','Orange'][i])),t('Gratter ↑','Strum up'),t('Gratter ↓','Strum down'),t('Ultime','Power'),t('Deuxième ultime','Second power'),'Vibrato',...[1,2,3,4,5].map(n=>t('J2 · Couleur ','P2 · Color ')+n)]
function open(back){leaving=back;most=0;down.clear();panel()}
function panel(at=0){
 clear('keys',()=>{down.clear();leaving()});document.body.className='settings keys52'
 const n=current(),label=names()
 const key=i=>btn((i<5?dot(i):i>9?dot(i-10):'<i class="pip" style="--color:#cfd3e6"></i>')+'<span>'+label[i]+'</span><b class="keycap">'+safe(long(i))+'</b>',()=>{learning=i;$('key'+i).classList.add('learn');$('keyHelp').textContent=t('Appuie sur la nouvelle touche. Échap pour annuler.','Press the new key. Esc to cancel.')},'btn keyRow','id="key'+i+'" style="--color:'+(colors[i<5?i:i-10]||'#cfd3e6')+'"')
 const head=choice(t('Disposition','Layout'),n<0?t('Personnalisée','Custom'):t(...presets[n][0]),d=>{use(wrap((n<0?(d>0?-1:0):n)+d,presets.length));panel(0)})
 const left=[0,1,2,3,4,5,6].map(key).join(''),right=[7,8,9].map(key).join('')+'<small class="cap">'+t('Deuxième joueur','Second player')+'</small>'+[10,11,12,13,14].map(key).join('')
 shell(title(t('Réglages / Clavier','Settings / Keyboard'),t('Mes touches','My keys'))+'<div class="layout"><div class="stack">'+head+left+'</div><div class="stack">'+right+'<div class="spread keyProbe"><small>'+t('Couleurs tenues ensemble','Colors held together')+'</small><b id="keyMost">'+most+'</b></div></div></div><p id="keyHelp">'+t('Choisis une ligne puis appuie sur la touche voulue. Essaie aussi tes accords : certains claviers bloquent trois touches à la fois.','Pick a row, then press the key you want. Try your chords too: some keyboards block three keys at once.')+'</p>',at,'<span class="hint">'+t('Les touches s’allument quand tu appuies','Keys light up as you press them')+'</span>')
}
// The wiring test expects controller masks.
function probe(i,on){
 if(i>6)return
 const bit=cfg.binding[i]
 usb=on?usb|bit:usb&~bit
 Drive.testStroke(usb,on?bit:0,null)
}
return {slot,short,long,frets,playing,capture,open,probe,assign,use,valid,presets,map:()=>copy(map),reset:()=>{usb=0}}
})()
