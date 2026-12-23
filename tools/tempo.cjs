// node tools/tempo.cjs <raiz> [prefixo das medições]
const fs=require('node:fs')
require('./navegador.cjs')(async(b,url,logs)=>{
const ctx=await b.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:2})
for(const i of [1,2]){
logs.length=0
const p=await ctx.newPage(),c=await ctx.newCDPSession(p)
p.on('pageerror',e=>console.log(e.message))
await c.send('Network.enable');await c.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1600000/8,uploadThroughput:750000/8,connectionType:'cellular4g'});await c.send('Emulation.setCPUThrottlingRate',{rate:4})
await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000})
const info=await p.evaluate(()=>new Promise(resolve=>{function check(){if(typeof scene!=='undefined'&&scene==='title'&&T_.naturalWidth)requestAnimationFrame(()=>requestAnimationFrame(()=>resolve([performance.now(),UI.errMsg,UI.ldErr,navigator.serviceWorker.controller?.scriptURL,performance.getEntriesByType('resource').length])));else requestAnimationFrame(check)}check()}))
console.log(b.version(),i,info,logs.length,logs.reduce((a,l)=>a+l[1],0),logs.reduce((a,l)=>a+l[2],0),logs.slice().sort((a,b)=>b[1]-a[1]).slice(0,7))
if(process.argv[3])fs.writeFileSync(process.argv[3]+i+'.json',JSON.stringify({info,logs}))
await p.waitForTimeout(1500); await p.close()
}
})
