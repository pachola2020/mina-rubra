const assert=require('node:assert/strict')
require('./navegador.cjs')(async (browser,url)=>{
 const options={viewport:{width:393,height:852},isMobile:true,hasTouch:true}
 const errors=[]
 const p=await browser.newPage(options)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.goto(url)
 await p.waitForFunction(()=>scene==='title')
 assert.deepEqual(await p.evaluate(()=>Array.from(folhas.keys())),['criacao'])
 await p.evaluate(async()=>{
  await navigator.serviceWorker.ready
  await caches.open('outro-jogo')
  tap(216,424)
  tap(160,150)
  tap(160,160)
  tap(120,155)
  tap(350,230)
 })
 await p.waitForFunction(()=>scene==='play'&&pendentes===0)
 assert.equal(await p.evaluate(()=>G.p.sexo),'f')
 assert.ok(await p.evaluate(()=>!Array.from(folhas.keys()).some(k=>k.startsWith('andar'))))
 const saves=await p.evaluate(()=>{
  writeSave()
  scene='title'
  localStorage.mr_mundo='1'
  localStorage.mr_best='1203'
  newMundo(true,'normal')
  window.keys=['mr_chars','mr_cur','mr_best','mr_mundos','mr_mundo']
  return keys.map(k=>localStorage[k])
 })
 await p.reload()
 await p.waitForFunction(()=>scene==='title')
 assert.deepEqual(await p.evaluate(()=>['mr_chars','mr_cur','mr_best','mr_mundos','mr_mundo'].map(k=>localStorage[k])),saves)
 await p.evaluate(()=>{UI.hist=0;playChar(0);scene='play'})
 await p.waitForFunction(()=>G.story&&pendentes===0&&IM.angf_d_0)
 assert.equal(await p.evaluate(()=>G.p.sexo),'f')
 assert.ok(await p.evaluate(()=>!Array.from(folhas.keys()).some(k=>k.startsWith('andarM'))))
 await p.setViewportSize({width:852,height:393})
 await p.waitForFunction(()=>LAND)
 assert.deepEqual(await p.evaluate(()=>{
  const p=G.p
  const medir=(x,y)=>{p.x=x*TS;p.y=y*TS;return roupaCasa()}
  const v=[medir(BASE.cx,BASE.cy),medir(BASE.x1+3,BASE.cy),medir(BASE.cx,BASE.y1+4)]
  return [v,p.sexo,UI.err||0,UI.ldErr||0]
 }),[[true,false,false],'f',0,0])
 await p.waitForFunction(async()=>!!await caches.match(ASSETS.titulo)&&!!await caches.match(ASSETS.sheets.criacao))
 await p.context().setOffline(true)
 await p.reload()
 await p.waitForFunction(()=>scene==='title')
 assert.equal(await p.evaluate(()=>T_.naturalWidth),432)
 assert.deepEqual(errors,[])
 console.log('OK criação, save, mundos, histórico de versão, roupa, rotação e reabertura offline')
 await p.close()

 const f=await browser.newPage({...options,serviceWorkers:'block'})
 let capa=0,retratos=0
 await f.route('**/atlas/**',r=>{
  if(r.request().url().includes('titulo-')){
   capa++
   return r.fulfill({status:503,body:''})
  }
  if(r.request().url().includes('criacao-')&&!retratos++)
   return r.fulfill({contentType:'image/webp',body:'invalido'})
  return r.continue()
 })
 await f.goto(url)
 await f.waitForFunction(()=>scene==='title')
 assert.deepEqual([capa,retratos],[2,2])
 assert.deepEqual(await f.evaluate(()=>[UI.ldErr,!!IM.g_0_0,UI.err||0]),[1,true,0])
 console.log('OK falha permanente 503 e recuperação de WebP inválido em 2 tentativas')
})
