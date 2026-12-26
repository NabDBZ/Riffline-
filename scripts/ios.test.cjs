// SPDX-License-Identifier: MIT
// Checks the iPhone project from any computer. Building it needs a Mac.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),test=require('node:test')
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n')
const swift=Object.fromEntries(fs.readdirSync(path.join(root,'ios/Riffline')).filter(f=>f.endsWith('.swift')).map(f=>[f,read('ios/Riffline/'+f)]))
// Xcode's project format: { key = value; } ( item, ) "text" /* note */
function parse(text){
 let i=0
 const skip=()=>{for(;;){const m=/^(\s+|\/\*[\s\S]*?\*\/|\/\/.*)/.exec(text.slice(i,i+4000));if(!m)return;i+=m[0].length}}
 const eat=c=>{skip();assert.equal(text[i],c,'at '+text.slice(i,i+40));i++}
 function value(){
  skip()
  if(text[i]==='{'){i++;const out={};for(skip();text[i]!=='}';skip()){const k=value();eat('=');assert.ok(!(k in out),'twice: '+k);out[k]=value();eat(';')}i++;return out}
  if(text[i]==='('){i++;const out=[];for(skip();text[i]!==')';skip()){out.push(value());eat(',')}i++;return out}
  const m=/^"((?:[^"\\]|\\.)*)"|^([\w.$/]+)/.exec(text.slice(i,i+2000));assert.ok(m,'at '+text.slice(i,i+40));i+=m[0].length;return m[1]??m[2]
 }
 const out=value();skip();assert.equal(i,text.length);return out
}
const project=parse(read('ios/Riffline.xcodeproj/project.pbxproj')),objects=project.objects
const all=isa=>Object.values(objects).filter(o=>o.isa===isa)
test('The Xcode project is complete: every reference exists and every source is built',()=>{
 const seen=new Set(),visit=v=>{if(Array.isArray(v))v.forEach(visit);else if(v&&typeof v==='object')Object.values(v).forEach(visit);else if(/^[0-9A-F]{24}$/.test(v)){assert.ok(objects[v],'missing '+v);if(!seen.has(v)){seen.add(v);visit(objects[v])}}}
 visit(project.rootObject);assert.deepEqual(Object.keys(objects).filter(k=>!seen.has(k)),[])
 const names=isa=>all(isa)[0].files.map(id=>objects[objects[id].fileRef].path).sort()
 assert.deepEqual(names('PBXSourcesBuildPhase'),Object.keys(swift).sort())
 assert.deepEqual(names('PBXResourcesBuildPhase'),['../game','Assets.xcassets','PrivacyInfo.xcprivacy'])
 for(const f of all('PBXFileReference'))if(f.sourceTree==='<group>')assert.ok(fs.existsSync(path.join(root,'ios/Riffline',f.path)),f.path)
 const id=all('PBXNativeTarget')[0].buildConfigurationList;assert.equal(objects[id].buildConfigurations.length,2)
 assert.match(read('ios/Riffline.xcodeproj/xcshareddata/xcschemes/Riffline.xcscheme'),new RegExp('BlueprintIdentifier="'+objects[project.rootObject].targets[0]+'"'))
})
test('One bundle ID and one version are used everywhere',()=>{
 const settings=all('XCBuildConfiguration').map(c=>c.buildSettings).filter(s=>s.PRODUCT_BUNDLE_IDENTIFIER)
 assert.equal(settings.length,2)
 for(const s of settings){assert.equal(s.PRODUCT_BUNDLE_IDENTIFIER,'com.riffline.mobile');assert.equal(s.MARKETING_VERSION,read('VERSION').trim());assert.ok(!s.DEVELOPMENT_TEAM)}
 for(const f of ['ios/smoke.py','ios/check-app.py'])assert.ok(read(f).includes('com.riffline.mobile'),f)
})
test('The app can serve every kind of file the game contains',()=>{
 const types=new Set([...swift['BundleFiles.swift'].matchAll(/^\s+"(\w+)": "[a-z]+\//gm)].map(m=>m[1])),missing=new Set()
 const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true}))e.isDirectory()?walk(path.join(d,e.name)):types.has(path.extname(e.name).slice(1).toLowerCase())||e.name==='.DS_Store'||missing.add(e.name)}
 walk(path.join(root,'game'));assert.deepEqual([...missing],[])
})
test('The page and the app agree on their messages',()=>{
 const host=swift['GameController.swift'],tube=read('game/tube.js')
 for(const op of read('game/tube.js').match(/op:'\w+'/g).concat(read('game/take.js').match(/op:'\w+'/g)))assert.ok(host.includes('case "'+op.slice(4,-1)+'"'),op)
 const sent=[...tube.matchAll(/send\('(\w+)'/g)].map(m=>m[1]);assert.ok(sent.length>=7)
 for(const what of sent)assert.ok(host.includes('case "'+what+'"'),what)
 const kinds=new Set([...swift['VideoPlayer.swift'].matchAll(/kind:'(\w+)'|"kind": "(\w+)"/g)].map(m=>m[1]||m[2]))
 for(const k of kinds)assert.ok(tube.includes("m.kind==='"+k+"'"),k)
 assert.ok(read('game/platform.js').includes('rifflineHost')&&host.includes('name: "rifflineHost"'))
})
test('The scripts written inside the app are valid, and the self-check stays out of store builds',()=>{
 const smoke=swift['Smoke.swift'],js=/#"""\n([\s\S]*?)\n\s*"""#/.exec(smoke)[1]
 new (Object.getPrototypeOf(async()=>{}).constructor)(js)
 assert.match(smoke,/^\/\/.*\n#if DEBUG\n[\s\S]*#endif\n$/)
 assert.match(swift['GameController.swift'],/#if DEBUG\n\s+if ProcessInfo[^\n]+Smoke\.run\(in: page\) }\n\s+#endif/)
 const page=/<script>\n([\s\S]*?)<\/script>/.exec(swift['VideoPlayer.swift'])[1]
 new Function(page.replaceAll('\\(id)','abcdefghijk').replaceAll('\\(origin)','https://example.org'))
})
