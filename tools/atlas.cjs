// node tools/atlas.cjs <exportação do commit 70e1410> [--check]
// Ferramenta offline (Sharp). Só o índice compacto e os WebP vão para o navegador.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const sharp=require('sharp'), sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const dir=process.argv[2], check=process.argv.includes('--check')
const source=p=>path.join(dir,p.split('?')[0])
const read=f=>fs.readFileSync(f,'utf8')
const assets=s=>JSON.parse(s.split('window.ASSETS=')[1].split(';</script>')[0])
const before=assets(read(source('index.html')))
const manifest=check?assets(read('index.html')):{sheets:{},index:{}}
const groups={}, seen=new Map()
const pack={
 mundo:'w t h', vila:'v mo', inimigos:'m fm', interface:'ui ic hud wp pet',
 herois:'g a l', feiticos:'d p b z', combate:'n x k', oficios:'y f s',
 historia:'hc tg ho hl hr hcasa hi tb hb rc', eventos:'pg tw td ob tv cv',
 regioes:'mc en', efeitos:'efp efi efa'
}
function grupo(g,key){
 if(/^[galwdnpbxyfksz]_0_0$/.test(key))return 'criacao'
 if(/^an/.test(g))return 'andar'+(g.length===4?'F':'M')+Math.floor('gldamcxrbzsnyk'.indexOf(g[2])/5)
 if(/^[ch][ABCDS]$/.test(g))return 'armadura'+('ABCDS'.indexOf(g[1])<2?1:2)
 if(g==='mt'&&!/^mt_[dlru]_/.test(key))return 'interface'
 return Object.keys(pack).find(id=>pack[id].split(' ').includes(g))||g
}
function recorte({data,info},x,y,w,h){
 assert(x>=0&&y>=0&&x+w<=info.width&&y+h<=info.height)
 const b=Buffer.alloc(w*h*4)
 for(let row=0;row<h;row++){
  const start=((y+row)*info.width+x)*4
  data.copy(b,row*w*4,start,start+4*w)
 }
 // RGB invisível pode ser normalizado pelo codificador WebP.
 for(let i=0;i<b.length;i+=4)if(!b[i+3])b.writeUInt32LE(0,i)
 return b
}
async function gerar(){
 const decoded={}
 let removed=0,aliases=0
 for(const [g,url] of Object.entries(before.sheets)){
  const folha=await sharp(source(url)).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  for(const [key,[sheet,x,y,w,h,oh]] of Object.entries(before.index)){
   if(sheet!==g)continue
   if(/^(mini|sala|frame)_/.test(key)){removed++;continue}
   const buf=recorte(folha,x,y,w,h),hash=w+'x'+h+':'+sha(buf)
   if(check){
    const [id,l,t,W,H,O]=manifest.index[key]
    assert.deepEqual([W,H,O],[w,h,oh],key)
    decoded[id]??=await sharp(manifest.sheets[id]).ensureAlpha().raw().toBuffer({resolveWithObject:true})
    assert.ok(recorte(decoded[id],l,t,w,h).equals(buf),key)
   }
   const item=seen.get(hash)
   if(item){item.keys.push([key,oh]);aliases++;continue}
   const frame={buf,w,h,keys:[[key,oh]]}
   seen.set(hash,frame)
   ;(groups[grupo(g,key)]??=[]).push(frame)
  }
 }
 console.log({removed,aliases,unique:seen.size})
 if(check){
  assert.equal(Object.keys(manifest.index).length,seen.size+aliases)
  const thumb=await sharp(source(before.titulo)).resize(432,243,{kernel:'nearest'}).ensureAlpha().raw().toBuffer()
  assert.ok(thumb.equals(await sharp(manifest.titulo).ensureAlpha().raw().toBuffer()))
  return
 }
 fs.mkdirSync('atlas',{recursive:true})
 async function webp(id,img){
  const data=await img.webp({lossless:true,effort:5}).toBuffer()
  const file='atlas/'+id+'-'+sha(data).slice(0,12)+'.webp'
  fs.writeFileSync(file,data)
  return file
 }
 manifest.titulo=await webp('titulo',sharp(source(before.titulo)).resize(432,243,{kernel:'nearest'}))
 for(const [id,frames] of Object.entries(groups)){
  // Ícones já vieram em um WebP compacto. Não recomprimir uma fonte com perdas.
  if(id==='sk'){
   const original=fs.readFileSync(source(before.sheets.sk))
   manifest.sheets.sk='atlas/sk-'+sha(original).slice(0,12)+'.webp'
   fs.writeFileSync(manifest.sheets.sk,original)
   for(const f of frames)for(const [key,oh] of f.keys){
    manifest.index[key]=[...before.index[f.keys[0][0]].slice(0,5),oh]
   }
   continue
  }
  const width=Math.max(...frames.map(f=>f.w),Math.ceil(Math.sqrt(frames.reduce((n,f)=>n+f.w*f.h,0))))
  let x=0,y=0,height=0
  for(const f of frames.sort((a,b)=>b.h-a.h)){
   if(x+f.w>width){x=0;y=height}
   f.x=x;f.y=y;x+=f.w;height=Math.max(height,y+f.h)
   for(const [key,oh] of f.keys)manifest.index[key]=[id,f.x,f.y,f.w,f.h,oh]
  }
  assert(width<=2048&&height<=2048,id)
  const pixels=Buffer.alloc(width*height*4)
  for(const f of frames)for(let j=0;j<f.h;j++)f.buf.copy(pixels,((f.y+j)*width+f.x)*4,j*f.w*4,(j+1)*f.w*4)
  manifest.sheets[id]=await webp(id,sharp(pixels,{raw:{width,height,channels:4}}))
 }
 fs.writeFileSync('index.html',read('index.html').replace(/window\.ASSETS=.*?;<\/script>/,'window.ASSETS='+JSON.stringify(manifest) + ';</script>'))
}
gerar().catch(e=>{console.error(e);process.exitCode=1})
