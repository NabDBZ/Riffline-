// Full-height cast. Local coordinates are stage units, with the floor at 423.
// Every joint is driven by the song clock in motion.js.
window.Giants=(()=>{
 let seed=0
 function figure(id){
  const {name,color:c,light:l,shade:d}=Foes.list[id],k='#0b0918',iv='#fff8da',key='cab'+(++seed)
  const p=(path,fill=k,sw=6,col=k)=>'<path d="'+path+'" fill="'+fill+'" stroke="'+col+'" stroke-width="'+sw+'"/>'
  const line=(path,col,width=4)=>p(path,'none',width,col)
  const dot=(x,y,w,h,col,sw=0,ink=k)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+col+'" stroke="'+ink+'" stroke-width="'+sw+'"/>'
  const g=(t,s)=>'<g transform="'+t+'">'+s+'</g>'
  const twin=s=>s+g('translate(380 0) scale(-1 1)',s)
  const joint=(what,x,y,s)=>'<g data-joint="'+what+'" data-pivot="'+x+' '+y+'">'+s+'</g>'
  const grd=s=>'url(#'+key+s+')'
  const glow=grd('b'),alloy=grd('a'),cloak=grd('d')
  const defs='<defs><linearGradient id="'+key+'a" x2="35%" y2="100%"><stop stop-color="'+iv+'"/><stop offset=".24" stop-color="'+c+'"/><stop offset=".57" stop-color="'+d+'"/><stop offset="1" stop-color="'+k+'"/></linearGradient><linearGradient id="'+key+'d" x2="100%" y2="34%"><stop stop-color="'+d+'"/><stop offset=".42" stop-color="'+k+'"/><stop offset=".76" stop-color="#201831"/><stop offset="1" stop-color="'+d+'"/></linearGradient><radialGradient id="'+key+'b"><stop stop-color="'+l+'" stop-opacity=".92"/><stop offset=".59" stop-color="'+c+'" stop-opacity=".53"/><stop offset="1" stop-color="'+d+'" stop-opacity="0"/></radialGradient></defs>'
  const sine=id===1||id===3||id===6,slim=[1,4,6,7,11].includes(id),heavy=[0,2,5,8].includes(id)
  const wing=[
    'M138 230 59 195 19 211 40 221 3 240 76 246 49 268 128 256Z',
    'M151 240 Q44 228 45 147 Q80 182 124 155 L172 218Z',
    'M155 234 62 112 40 159 22 137 38 223 4 217 107 294Z',
    'M150 249 Q65 222 19 136 L22 209 9 198 Q19 267 122 273Z',
    'M128 266 Q39 201 1 64 L63 142 61 105 163 211 115 196 159 267Z',
    'M122 230 9 137 24 119 99 141 142 209Z',
    'M152 208 Q59 154 6 211 Q94 192 13 313 Q102 285 152 208Z',
    'M139 268 58 198 44 208 61 221 35 303 100 351Z',
    'M120 247 19 215 5 168 59 162 35 91 104 143 129 194Z',
    'M134 247 Q54 187 39 80 L3 170 9 304 Q58 218 134 247Z',
    'M142 241 20 167 21 125 76 159 76 111 131 176Z',
    'M134 241 17 117 45 220 13 205 62 274 26 392 163 346Z'][id]
  const banners=twin(joint('mantle',142,226,p(wing,alloy)+p(wing,'none',2,l)))
  const leg=p('M129 296 181 311 155 366 149 399 128 414 79 405 98 350Z',cloak,9)+
   p('M96 346 117 330 161 353 153 380 137 389 92 373Z',alloy)+line('M99 350 141 366 153 355',l)+
   p('M94 368 147 385 149 415 122 424 51 419 57 397 80 391Z',cloak,8)+
   p('M57 398 86 393 103 409 53 411Z',c,3)+line('M52 415 119 419 149 410',l,5)+
   (id===0?p('M48 421 63 390 74 414 80 389 95 423Z',iv,4):dot(119,354,10,10,k,2,c))
  const coil=id===3?'M197 301 Q229 356 122 371 C-29 391 190 444 293 378 Q349 342 327 297':'M188 287 C86 323 308 364 173 389 Q83 412 49 361'
  let lower=sine?joint('coil',195,309,line(coil,k,56)+line(coil,d,42)+line(coil,c,25)+line(coil,l,7)+
   (id===3?p('M326 312 300 266 331 276 357 236 363 303Z',alloy):p('M62 374Q6 377 10 314L42 347 80 314Z',alloy))):
   joint('stomp',137,315,leg)+g('translate(380 0) scale(-1 1)',joint('step',137,315,leg))
  // Split feet, skeletal stilts, levitating blocks and a torn robe read
  // differently even in silhouette. The tail pivots with each solar flare.
  const chain=line('M154 305 106 346 125 387',k,27)+line('M154 305 106 346 125 387',c,11)+
   dot(106,346,17,17,alloy,6)+dot(106,346,5,5,iv)+p('M112 374 137 379 147 419 63 403 Q69 378 112 387Z',cloak)+line('M72 398 141 411',l,4)
  const cube=(x,y,s)=>g('translate('+x+' '+y+') scale('+s+')',p('M0 -35 32 -18 32 15 0 35 -32 16 -32 -18Z',alloy,6)+line('M-32 -17 0 0 31 -17 M0 1V35',k,6)+line('M-28 -18 0 -34 28 -18',l))
  const claws=twin(p('M56 412 38 429 77 421 73 402 66 431 104 415 108 393 102 432 126 422 134 403Z',iv,4))
  if(id===9||id===0)lower+=claws
  if(id===9)lower=joint('tail',201,312,line('M193 326 Q376 458 353 321',k,33)+line('M193 326 Q376 458 353 321',c,21)+p('M353 334 327 305 345 302 355 266 369 317Z',l,4))+lower
  if(id===4)lower=twin(p('M132 298 183 316 119 406 141 417 114 421 106 407 86 424 33 420 99 381Z',alloy,6)+p('M105 365 114 313 151 334 120 389Z',cloak,4)+line('M60 415 102 388 144 323',l,4))
  if(id===7)lower=joint('stomp',154,305,chain)+g('translate(380 0) scale(-1 1)',joint('step',154,305,chain))+twin(line('M109 345 72 58',l,1.6))
  if(id===10)lower=twin(joint('blocks',148,312,cube(142,332,.88)+cube(124,387,.63)+cube(74,361,.46)))
  if(id===11)lower=joint('robe',190,303,p('M116 266 267 266 301 373 341 398 246 384 263 426 209 399 183 430 160 384 124 410 132 367 53 405 94 343Z',cloak,7)+twin(line('M126 302 102 362 148 332 151 370 173 344',l,5))+p('M167 311 211 311 188 396Z',alloy,4))
  if(id===6)lower=joint('coil',190,304,p('M140 288 Q175 343 246 317 C372 264 376 379 276 383 Q190 384 177 414 Q15 428 26 340 Q91 370 131 362 Q151 317 140 288Z',alloy,8)+line('M57 373 Q128 418 181 360 M190 370 Q235 324 314 336',l,8)+p('M287 329 Q311 275 375 279 Q372 343 323 341 Q379 351 362 398 Q317 387 287 329Z',cloak,5,c))

  const chest=[
   p('M112 209 190 273 269 205 253 279 190 314 128 280Z',alloy)+dot(190,271,23,24,k,7,l),
   twin(p('M186 301 99 191 165 213Z',c)+p('M144 238 166 299 121 257Z',l)),
   dot(190,259,54,54,k,8,c)+dot(190,259,41,41,d,4,l)+dot(190,259,26,26,c,7,k)+dot(190,259,11,11,iv),
   twin(p('M109 221 192 242 128 252Z M118 254 192 267 142 283Z M139 284 192 294 164 309Z',alloy,4)),
   twin(p('M190 309 81 173 176 236 189 272 187 215Z',alloy))+p('M190 212 212 259 190 297 168 259Z',l),
   twin(p('M84 194 163 206 178 284 113 262Z',alloy)+line('M97 209 130 221 115 228 160 256',k,7))+p('M190 196 225 249 190 305 160 248Z',c)+p('M190 224 204 251 190 272 176 251Z',iv,0),
   dot(190,254,50,50,k,6,c)+dot(190,254,40,40,d,3,l)+line('M169 268 169 238 209 224 209 258',iv,7)+dot(161,270,11,9,iv)+dot(201,259,11,9,iv),
   p('M121 195 193 288 254 198 225 328 186 308 156 348Z',alloy)+twin(p('M190 222 135 201 143 258 190 240Z',d))+dot(190,231,16,13,l,5)+dot(190,280,9,9,k),
   twin(p('M109 195 151 199 198 302 115 288Z',d)+line('M130 211 163 286',l,8))+p('M190 202 220 242 190 291 155 244Z',alloy)+line('M186 220 171 245 190 266',iv,6),
   twin(p('M104 198 180 237 190 316 147 276Z',alloy)+line('M129 238 181 272 M153 271 186 288',l,5))+p('M190 254Q137 216 198 181Q182 202 213 198Q222 229 190 254Z',l),
   p('M190 207 242 235 242 281 190 312 138 280 138 234Z',cloak,6,c)+line('M140 235 190 259 241 235 M190 258V311',l,6)+p('M168 231 191 218 217 231 190 245Z',iv,0),
   twin(p('M126 185 187 256 188 330 156 303Z',alloy)+p('M100 205 141 235 131 310 101 344Z',cloak))+line('M173 266V249Q191 212 207 249V266',l,9)+p('M162 257H218V303H162Z',alloy)+dot(190,278,7,11,iv)
  ][id]
  const torso=p('M'+(heavy?81:111)+' 211 187 157 '+(heavy?299:269)+' 211 '+(slim?223:256)+' 303 228 340 154 340 '+(slim?157:124)+' 303Z',cloak,10)+
    twin(p('M190 312 131 290 128 315 190 337Z',alloy,5))+dot(190,320,15,13,k,3,l)+chest
  const weapon=[
   p('M30 249 4 210 46 227 53 176 75 223 103 211 86 255Z',alloy),
   p('M51 297 Q-7 223 44 142 Q33 219 77 245Z',l),
   line('M60 308 13 175',k,20)+line('M60 308 13 175',c,11)+dot(12,172,31,37,alloy,7)+line('M-11 167 31 149 M-10 183 36 163',k,6),
   line('M58 314 30 112',k,14)+p('M30 174 -6 123 8 100 12 131 23 138 26 70 49 135 59 102 71 127Z',alloy),
   p('M64 326 37 279 7 61 61 211 65 288Z',alloy)+line('M6 262 84 243 M23 144 46 244',iv,6),
   p('M2 266 36 239 99 254 90 309 43 331 5 310Z',alloy,9)+line('M4 278 28 284 27 318M40 265 49 309M67 268 67 317',k,7),
   line('M59 319 44 220',c,15)+dot(43,208,24,33,k,5,l)+line('M25 202 60 195M27 216 61 209',l,5),
   line('M-2 175 95 194 M18 210 77 144 M46 157 55 285',k,13)+line('M0 177 93 195 M17 210 77 145',l,5)+line('M7 181 30 332 M82 192 107 349',iv,3),
   line('M55 328 30 156',k,21)+line('M55 327 29 157',c,10)+p('M-33 207 0 144 38 121 98 137 118 168 40 156Z',alloy),
   p('M50 262C-24 207 42 182 16 123Q60 146 52 195Q94 161 87 132Q112 247 50 262Z',c)+p('M42 229 40 180 60 215 80 184 68 244Z',l,0),
   p('M52 147 99 179 99 221 52 245 5 217 5 173Z',cloak,5,c)+line('M5 175 52 200 99 177M52 200V242',iv,5),
   line('M65 356 19 100',k,20)+line('M65 356 19 100',c,7)+p('M22 177 -21 123 9 26 62 106Z',alloy)+line('M18 79 23 137',iv,6)
  ][id]
  function arm(left){
   const shell=heavy?p('M57 184 101 159 138 202 121 247 61 240 36 205Z',alloy,8)+line('M55 200 78 221 109 222',l,6):p('M55 209 128 173 118 231 69 243Z',alloy)
   const palm=dot(50,278,33,33,cloak,6)+[0,1,2].map(i=>dot(29+i*17,267+i*4,10,16,alloy,4)).join('')+dot(69,289,11,14,c,4)
   const sleeve=p('M67 230 117 241 103 293 53 307 35 284Z',cloak)+line('M51 250 96 262 M42 264 89 278',c,5)
   return joint(left?'cast':'guard',115,207,line('M109 207 87 249 48 277',k,46)+line('M109 207 87 249 48 277',d,32)+shell+
    joint(left?'strike':'grip',87,248,sleeve+(left||[4,5].includes(id)?weapon:'')+palm))
  }
  const s=[.86,.77,.88,.86,.76,.8,.76,.78,.84,.82,.75,.75][id]
  const head=g('translate('+(190-128*s)+' '+(219-256*s)+') scale('+s+')',Foes.art(id).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,''))
  const stage=dot(190,418,172,30,k,3,d)+dot(190,413,164,23,cloak,4,c)+dot(190,412,132,16,k,2,l)+
   joint('floor',190,411,dot(190,412,177,30,'none',3,l))+
   twin(joint('lights',52,410,p('M40 409 14 72 130 51 62 409Z',glow,0)))+dot(190,210,207,243,glow)
  const cape=id===11||id===7||id===4?p('M90 193Q72 313 22 409L99 390 86 426 190 375 292 424 278 388 359 411Q257 251 299 192Z',cloak,5,c):''
  return '<svg class="bossActor" viewBox="-26 -32 432 499" data-foe="'+id+'" role="img" aria-label="'+name+'" stroke-linecap="round" stroke-linejoin="round" style="overflow:visible">'+defs+stage+cape+lower+joint('chest',190,312,banners+torso+head+arm(true)+g('translate(380 0) scale(-1 1)',arm(false)))+'</svg>'
 }
 return {figure}
})()
