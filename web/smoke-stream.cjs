// Run the release's device simulation against the hosted URLs, without a server.
const fs=require('node:fs'),canvas=require('@napi-rs/canvas')
const {get,set}=Object.getOwnPropertyDescriptor(canvas.Image.prototype,'src')
process.chdir(__dirname)
;(async()=>{
 const {vtuberRequest}=await import('./vtubers.mjs')
 const url='https://cookharder.com/vtubers/studio'
 const html=await (await vtuberRequest(new Request(url))).text()
 let calls=0
 globalThis.fetch=async input=>{
  const asset=new URL(input).pathname.split('/').slice(-2).join('/')
  if (!/^(assets|refs)\/[A-Za-z0-9-]+\.(webp|png|woff2)$/.test(asset))throw Error('bad asset')
  return new Response(fs.readFileSync('../'+asset))
 }
 class MockImage extends canvas.Image{
   get src(){return get.call(this)}
   set src(value){
    if(!value.startsWith('/vtubers/assets/')) throw Error('Unexpected source '+value.slice(0,75))
    calls++
    vtuberRequest(new Request(new URL(value,url))).then(r=>r.arrayBuffer()).then(buffer=>set.call(this,Buffer.from(buffer)))
   }
 }
 const script=fs.readFileSync('../qa/stream.cjs','utf8')
  .replace("const html = readFileSync(path.join(__dirname, '../dist/Festival-Stage.html'), 'utf8')",'')
  .replace('http://127.0.0.1:4317/',url)
  .replace('main().catch','return main().catch')
 const fakeRequire = n=>n==='@napi-rs/canvas'?{...canvas, Image:MockImage}:require(n)
 await new Function('require','html',script)(fakeRequire,html)
 console.log(calls,'root-relative images from studio Worker mocked')
})().catch(error=>{console.error(error);process.exitCode=1})
