// Duas origens de armazenamento isoladas. Substitui somente o transporte por mensagens locais.
// Exercita o protocolo do jogo. Não valida sinalização externa, ICE ou TURN.
const assert=require('node:assert/strict')
require('./navegador.cjs')(async (b,url)=>{
 const erros=[]
 const [host,cliente]=await Promise.all([true,false].map(async dono=>{
  const p=await b.newPage({viewport:{width:852,height:393},isMobile:true,hasTouch:true})
  p.on('pageerror',e=>erros.push(e.message))
  await p.goto(url)
  await p.waitForFunction(()=>scene==='title')
  await p.evaluate(h=>{
   if(h)UI.hist=newMundo(true,'normal')
   UI.sexo='f'
   newChar('human','knight')
   G.coins=800
   if(h)G.story.res.madeira=80
   window.dono=h
  },dono)
  return p
 }))
 for(const [p,outro] of [[host,cliente],[cliente,host]]){
  await p.exposeFunction('relay',m=>outro.evaluate(msg=>{
   if(dono){
    NET.conns.C.seen=NET.clock
    hubIn('C',msg)
   }else netIn(msg)
  },m))
 }
 for(const p of [host,cliente])await p.evaluate(()=>{
  const conn={open:true,send:m=>relay(m).catch(()=>{}),close(){}}
  if(dono){
   NET.me='H'
   NET.role='hub'
   NET.conns.C={c:conn,seen:NET.clock}
  }else{
   NET.role='client'
   NET.conn=conn
   netIn({t:'welcome',id:'C',seed:123})
  }
 })
 await cliente.waitForFunction(()=>G.story?.guest&&G.room.mundo)
 await cliente.evaluate(()=>{
  G.mode='play'
  baseUse('tw0')
  Core.cmd({t:'base',a:'torre',b:'novo',k:'seta'})
 })
 await cliente.waitForFunction(()=>G.story.tw[0]?.lv===1&&G.mode==='play'&&baseObj('tw0').s)
 for(const p of [host,cliente]){
  const v=await p.evaluate(()=>[G.story.tw[0].k,G.story.res.madeira,G.coins])
  assert.deepEqual(v,['seta',68,p===host?800:720])
 }
 await cliente.evaluate(()=>baseUse('frutas'))
 await cliente.waitForFunction(()=>G.p.mat.erva+G.p.mat.flor===2)
 console.log('OK torre, custo, painel, reconstrução e frutas')
 await cliente.waitForFunction(()=>NET.clock>36,null,{timeout:75000})
 for(const p of [host,cliente]){
  assert.deepEqual(await p.evaluate(()=>[NET.role,G.ghosts.length,G.p.sexo,UI.err||0]),[p===host?'hub':'client',1,'f',0])
 }
 assert.deepEqual(erros,[])
 console.log('OK troca de presença além de 36 s com transporte local')
})
