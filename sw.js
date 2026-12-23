// Versão do shell. Os atlas já têm hash de conteúdo no nome.
const VERSION='mr-site-rapido-1'
const ROOT=new URL('./',self.registration.scope)
const home=ROOT.href
const local=url=>url.origin===ROOT.origin&&url.pathname.startsWith(ROOT.pathname)
const atlas=url=>/^atlas\/[\w-]+-[a-f0-9]{12}\.webp$/.test(url.pathname.slice(ROOT.pathname.length))

self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(VERSION)
 // Não substituir a versão em uso se a página nova não estiver disponível.
 await cache.add(new Request(home,{cache:self.registration.active?'no-cache':'force-cache'}))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>k!==VERSION&&/^mr-site-(?:[a-f0-9]{8}|rapido-\d+)$/.test(k)).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))

// A primeira navegação ainda não era controlada. Aproveitar o cache HTTP depois do menu.
self.addEventListener('message',event=>{
 if(event.data?.type!=='inicio')return
 const files=event.data.files.filter(f=>/^atlas\/(titulo|criacao)-[a-f0-9]{12}\.webp$/.test(f))
 event.waitUntil(caches.open(VERSION).then(cache=>Promise.allSettled(
  [...files,'manifest.webmanifest','icon-192.png','icon-512.png'].map(async f=>{
   const url=new URL(f,home)
   if(!await cache.match(url))await cache.add(new Request(url,{cache:'force-cache'}))
  }))))
})

self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(req.method!=='GET'||!local(url))return
 const file=url.pathname.slice(ROOT.pathname.length)
 const page=file===''||file==='index.html'
 if(!page&&!atlas(url)&&!['manifest.webmanifest','icon-192.png','icon-512.png'].includes(file))return
 const key=page?home:url.origin+url.pathname
 const cache=caches.open(VERSION)
 const hit=cache.then(c=>c.match(key)).catch(()=>null)
 // Revalidar o HTML em segundo plano. Uma nova tentativa de imagem ignora cópia defeituosa.
 const retry=url.searchParams.has('retry')
 const update=(async()=>{
  if(!page&&!retry&&await hit)return
  const res=await fetch(req)
  if(res.ok){
   const copy=res.clone()
   await cache.then(c=>c.put(key,copy)).catch(()=>{})
  }
  return res
 })()
 event.waitUntil(update.catch(()=>{}))
 event.respondWith((async()=>!retry&&await hit||await update)())
})
