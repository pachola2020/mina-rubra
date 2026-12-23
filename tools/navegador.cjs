const fs=require('fs'),path=require('path'),http=require('http'),z=require('zlib'),{chromium}=require('playwright')
const root=path.resolve(process.argv[2]||"."),logs=[]
const server=http.createServer((q,r)=>{
let f=new URL(q.url,'http://localhost').pathname.replace(/^\/mina-rubra\//,'')||'index.html'
if(!/^[\w./-]+$/.test(f)||f.includes('..')||f.includes('.git')||!fs.statSync(path.join(root,f),{throwIfNoEntry:false})?.isFile()){r.writeHead(404);r.end();return}
let b=fs.readFileSync(path.join(root,f)),n=b.length,t=f.split('.').pop()
r.setHeader('Content-Type',({html:'text/html',js:'text/javascript',webmanifest:'application/manifest+json',json:'application/json'})[t]||'image/'+t)
if(/html|js|json/.test(t)){b=z.gzipSync(b);r.setHeader('Content-Encoding','gzip')}
r.setHeader('Cache-Control','max-age=600')
r.setHeader('Content-Length',b.length);logs.push([f,n,b.length]);r.end(b)
})
module.exports=run=>server.listen(0,'127.0.0.1',async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
try{
 await run(b,'http://127.0.0.1:'+server.address().port+'/mina-rubra/',logs)
}finally{await b.close();server.close()}})
