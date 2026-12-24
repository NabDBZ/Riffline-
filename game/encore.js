// Additional IDs never move catalogue keys, including the season rewards.
window.Encore=(()=>{
 const table=[]
 const roots=[['Billie Pop','Collection de vinyles et rockabilly à roulettes.','#ad74ff',0],['Gus Tempo','Le roi de la banane joue le blues en lunettes rondes.','#19e5be',360],['Iris FM','La DJ de nuit diffuse ses solos sur les ondes pirates.','#ff7cae',420]]
 const series=[
 ['Os phosphore','Des os en ivoire et des yeux de spectre.','#74ffcf',510,0],
 ['Or solaire','Or poli et auréole de rayons mobiles.','#ffbd32',940,1],
 ['Bonbon','Contours à l’encre et étoiles en sucre.','#ff77b0',340,3],
 ['Arcade 88','Visière pixel et balayage de borne d’arcade.','#47f3ff',390,5],
 ['Splash','Trame imprimée et éclairs de bande dessinée.','#ff5b3f',460,4]
 ]
 function extend(actors){
  function add([name,info,color,cost,art=0],model,style=0,head=-1,base=actors.length){
   const i=actors.length
   table[i]={model,style,head,base}
   actors.push({name,info,color,cost,art,three:true,i,key:'c'+i,ink:false,edition:true})
  }
  roots.forEach((row,i)=>add(row,[4,3,7][i],0,i))
  for(const base of [42,0,1,5,10,43,46,47,48]){
   const main=actors[base],root=table[base]||{model:base,head:-1}
   series.forEach(([title,info,color,cost,art],j)=>{
    if(base===42||base===43){
     // The original season skin stays exclusive to its pass.
     if(j===1)cost+=60
    }
    const tag=({1:'CRT',5:'Lapin',10:'Jade'})[base]||main.name
    add([tag+' · '+title,info,color,base===1&&j===3||base===5&&j===2?0:cost,art],root.model,j+1,root.head,base)
   })
  }
  const glints=[
   ['Opaline','Un vernis nacré renvoie les couleurs de la scène à chaque mouvement.','#9affde',630,0],
   ['Chrome boréal','Métal miroir à reflets cyan et fuchsia sur les accents.','#79caff',790,0],
   ['Pulsar','Des filaments lumineux suivent le corps et vibrent avec le médiator.','#e2a2ff',710,0]
  ]
  const cast=[
   ['Miso','Panda roux du comptoir de nuit. Sa queue bat le tempo et son ramen reste en équilibre.','#ff913e',0],
   ['Nova','Petite raie des étoiles. Les longues notes la font planer dans sa combinaison.','#58e4ff',410],
   ['Griotte','Chanteuse des vergers de minuit. Ses ailes accélèrent sur les refrains.','#ff639d',460],
   ['Pistache','Rainette de la tournée des moussons. Sa pousse danse sous les projecteurs.','#6ef79a',360]
  ]
  cast.forEach((root,j)=>add(root,[5,1,7,4][j],0,3+j))
  const addLayer=(i,rows,start)=>{
   const base=actors[i],def=table[i]||{head:-1,model:i}
   rows.forEach(([tag,info,color,cost,art],j)=>{
    const prefix=({1:'CRT',5:'Lapin',10:'Jade'})[i]||base.name
    add([prefix+' · '+tag,info,color,cost,art],def.model,start+j,def.head,i)
   })
  }
  for(const i of [94,95,96,97])addLayer(i,series,1)
  for(const i of [42,94,95,96,97,46,47,48,0,1,5,10,43])addLayer(i,glints,6)

 }
 const model=i=>table[i]?.model??i
 // A shared rig does not imply a shared identity. Keep the unlock key of
 // each costume and group only explicit siblings, after filtering.
 function family(v){
  const base=v?.edition?table[v.i]?.base:null
  return base==null?v?.key:'c'+base
 }
 function group(items,preferred=[],keepFirst=false){
  const groups=new Map()
  for(const v of items){
   const id=family(v)
   if(!groups.has(id))groups.set(id,[])
   groups.get(id).push(v)
  }
  const row=[]
  for(const styles of groups.values()){
   const first=styles[0]
   if(styles.length>1)styles.sort((a,b)=>a.i-b.i)
   const pick=preferred.find(k=>styles.some(v=>v.key===k))
   const main=keepFirst?first:styles.find(v=>family(v)===v.key)||first
   row.push(pick?styles.find(v=>v.key===pick):main)
  }
  return {row,styles:v=>groups.get(family(v))||[]}
 }
 return {table,model,extend,family,group}
})()
