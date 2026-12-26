// SPDX-License-Identifier: MIT
#if DEBUG
import Foundation
import WebKit

/// A short self-check for ios/smoke.py, which starts a debug build in the
/// simulator with `--smoke`. It plays a real song, imports a small sound file
/// and opens a shared link, then prints one line. Never part of a store build.
enum Smoke {
    static func run(in page: WKWebView) {
        page.callAsyncJavaScript(script, arguments: [:], in: nil, in: .page) { result in
            switch result {
            case .success(let value): print("SMOKE " + (value as? String ?? "{\"failed\":\"no answer\"}"))
            case .failure(let error): print("SMOKE {\"failed\":\"\((error as NSError).userInfo["WKJavaScriptExceptionMessage"] ?? "script error")\"}")
            }
            fflush(stdout)
        }
    }

    // scripts/ios.test.cjs checks this script on every test run.
    static let script = #"""
    const errors=[],wait=ms=>new Promise(r=>setTimeout(r,ms))
    addEventListener('error',e=>errors.push(e.message));addEventListener('unhandledrejection',e=>errors.push(String(e.reason?.message||e.reason)))
    const until=async(what,test,ms=20000)=>{const end=Date.now()+ms;while(!test()){if(Date.now()>end)throw Error('too slow: '+what);await wait(60)}}
    const out={},step=async(name,run)=>{try{out[name]=await run()}catch(e){out[name]=false;errors.push(name+': '+e.message)}}
    await until('home',()=>page==='home')
    await step('app',()=>Platform.app&&Platform.web&&!Platform.native&&!Platform.video&&location.protocol==='riffline:')
    await step('play',async()=>{
     mode='arcade';cfg.diff=0;cfg.role=0
     await launch(Music.catalog[0]);await until('song',()=>page==='game'&&Music.time()>.5)
     const at=Music.time();await wait(1000);const moved=Music.time()-at
     Music.stop();session=null;home();return moved>.7&&moved<1.4
    })
    await step('import',async()=>{
     const rate=22050,n=rate*12,b=new DataView(new ArrayBuffer(44+n*2)),word=(o,s)=>[...s].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)))
     word(0,'RIFF');b.setUint32(4,36+n*2,true);word(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,rate,true);b.setUint32(28,rate*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);word(36,'data');b.setUint32(40,n*2,true)
     for(let i=0;i<n;i++){const t=i/rate,k=t%.5;b.setInt16(44+i*2,12000*Math.exp(-6*k)*Math.sin(6.2832*[220,277,330,440][Math.floor(t*2)%4]*t),true)}
     AddSong.open(()=>home());WebCrates.offer([new File([b],'Smoke Test.wav',{type:'audio/wav',lastModified:1})]);Crates.run()
     await until('import',()=>page==='addSong'&&imports.some(s=>s.title==='Smoke Test'))
     const song=imports.find(s=>s.title==='Smoke Test'),d=await Crates.parts(song);window.smokeRows=d.charts.lead[2]
     await WebCrates.postMessage({op:'forget',id:song.id});await Crates.restore();return smokeRows.length>=8
    })
    await step('link',async()=>{
     home();const take=Array.from({length:12},(_,i)=>[500+i*500,i%5,0])
     location.hash='notes='+AddSong.pack({bpm:120,duration:12,title:'Lien',marks:take.map(([ms,l])=>[ms,l]),take})
     await until('link',()=>page==='addSong'&&$('ui').textContent.includes('Lien'),5000);home();return true
    })
    return JSON.stringify({...out,errors})
    """#
}
#endif
