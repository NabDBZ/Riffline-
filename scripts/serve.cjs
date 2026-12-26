// SPDX-License-Identifier: MIT
'use strict'
// Static server for the browser edition. Development only: any static host
// can serve the game folder as it is.
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const zlib=require('node:zlib')
const root=path.join(__dirname,'..','game')
const port=Number(process.env.PORT)||5210
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json; charset=utf-8',webmanifest:'application/manifest+json; charset=utf-8',svg:'image/svg+xml',png:'image/png',wav:'audio/wav',txt:'text/plain; charset=utf-8'}
const packed=new Map()
function resolve(url){
 const name=decodeURIComponent(new URL(url,'http://localhost').pathname)
 const file=path.normalize(path.join(root,name.endsWith('/')?name+'index.html':name))
 return file.startsWith(root+path.sep)?file:null
}
http.createServer((req,res)=>{
 let file
 try{file=resolve(req.url)}catch{}
 const type=file&&types[path.extname(file).slice(1)]
 if(!type||!['GET','HEAD'].includes(req.method)){res.writeHead(404);return res.end()}
 fs.stat(file,(err,st)=>{
  if(err||!st.isFile()){res.writeHead(404);return res.end()}
  const headers={'Content-Type':type,'Cache-Control':'no-cache','Referrer-Policy':'strict-origin-when-cross-origin'}
  const text=/^(text|application)|svg/.test(type),gzip=text&&/\bgzip\b/.test(req.headers['accept-encoding']||'')
  if(!gzip){res.writeHead(200,{...headers,'Content-Length':st.size});return req.method==='HEAD'?res.end():fs.createReadStream(file).pipe(res)}
  const key=file+st.mtimeMs
  const send=body=>{res.writeHead(200,{...headers,'Content-Encoding':'gzip','Content-Length':body.length});res.end(req.method==='HEAD'?undefined:body)}
  if(packed.has(key))return send(packed.get(key))
  fs.readFile(file,(e,data)=>{
   if(e){res.writeHead(500);return res.end()}
   zlib.gzip(data,{level:1},(_e,body)=>{packed.set(key,body);send(body)})
  })
 })
}).listen(port,()=>console.log('Riffline → http://localhost:'+port))
