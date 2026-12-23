// Pico e RMS mono nos primeiros 500 ms. Sem alto-falante, sem saída física.
require('./navegador.cjs')(async(b,url)=>{
 const p=await b.newPage()
 await p.goto(url)
 await p.waitForFunction(()=>scene==='title')
 console.table(await p.evaluate(async()=>{
  const dados={}
  for(const a of [...new Set(Object.values(WPN)),'lanca','raio','impacto','magia']){
   AC=new OfflineAudioContext(1,24000,48000)
   MUS.mg=MUS.eg=null
   if(['raio','impacto','magia'].includes(a))SOMK[a]({})
   else SOMK.golpe({a})
   const s=(await AC.startRendering()).getChannelData(0)
   const peak=s.reduce((v,n)=>Math.max(v,Math.abs(n)),0)
   if(!peak)throw Error(a+' silencioso')
   const rms=Math.sqrt(s.reduce((v,n)=>v+n*n,0)/s.length)
   dados[a]=[peak,rms].map(n=>(20*Math.log10(n)).toFixed(1))
  }
  return dados
 }))
})
