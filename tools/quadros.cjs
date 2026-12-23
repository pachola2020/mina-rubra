// Amostra curta de rAF. Não separa CPU e GPU. Perfis descartáveis.
require('./navegador.cjs')(async(b,url)=>{
 for(const historia of [false,true]){
  const p=await b.newPage({viewport:{width:852,height:393},deviceScaleFactor:2,hasTouch:true,isMobile:true})
  await p.goto(url)
  await p.waitForFunction(()=>scene==='title')
  await p.evaluate(h=>{
   if(h)UI.hist=newMundo(false,'normal')
   UI.sexo='f'
   newChar('human','knight')
  },historia)
  await p.waitForTimeout(2000)
  await p.evaluate(()=>{if(G.mode==='fala'){G.fala=null;G.mode='play'}})
  await p.waitForFunction(()=>pendentes===0)
  const c=await p.context().newCDPSession(p)
  await c.send('Emulation.setCPUThrottlingRate',{rate:4})
  const r=await p.evaluate(async()=>{
   const ms=[],raf=()=>new Promise(resolve=>requestAnimationFrame(resolve))
   let t=await raf()
   for(let i=0;i<180;i++){
    if(i%30===0)Core.cmd({t:'atk'})
    const n=await raf()
    ms.push(n-t);t=n
   }
   ms.sort((a,b)=>a-b)
   return {modo:G.mode,p50:ms[89],p95:ms[170],longos:ms.filter(n=>n>50).length,erros:UI.err||0,atlas:folhas.size}
  })
  console.log(historia?'história':'normal',r)
  await p.close()
 }
})
