'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.dirname(__dirname),file=n=>path.join(root,n),read=n=>fs.readFileSync(file(n),'utf8')
const data=(path,mime)=>'data:'+mime+';base64,'+fs.readFileSync(file(path)).toString('base64')
const assets=['adult0','adult1','adult2','soft','laugh','blink','port','locations-day','locations-dusk'].map(name=>{
 const f='assets/'+name+'.webp'
 if(!fs.existsSync(file(f))&&name.startsWith('locations-')){console.warn('Preview fallback for',name);return null}
 return data(f,'image/webp')
})
for(const name of ['sand','bridge'])assets.push(data('refs/'+name+'.png','image/png'))
const story=['story','encores','direction'].map(s=>read('novel/'+s+'.js')).join('\n'),{script,direction}=new Function(story+'\nreturn {script,direction}')(),chapters=new Set(),paths=new Set(),seen=new Set(),places=new Set(),cues=new Set(),lengths=[]
function visit(p){
 const a=script(p),last=a.at(-1)
 if(last.opts){assert(p.length<5);last.opts.forEach((_,i)=>visit([...p,i]));return}
 assert.equal(last.ending,p[0]*2+p[3]);seen.add(last.ending);lengths.push(a.length)
 paths.add(JSON.stringify(a));for(const s of a){assert(s.txt);chapters.add(s.ch);places.add(s.loc);if(s.cue)cues.add(s.cue)}
}
visit([]);assert.equal(seen.size,6);assert.equal(places.size,11);assert.equal(lengths.length,48);assert.equal(paths.size,48);assert.equal(chapters.size,68);assert.deepEqual(cues,new Set(Object.keys(direction)))
const js=['src/rig','src/diva-face','src/adultarm','src/divas','src/motion','novel/story','novel/encores','novel/direction','novel/game'].map(n=>read(n+'.js')).join('\n;\n')
const dialogue=[read('novel/voices.js'),read('novel/dialogue.js')].join('\n;\n')
const interactive=js.replace('/* @CHAT@ */',()=>[dialogue,read('novel/connection.js'),read('novel/conversation.js')].join('\n;\n'))
new Function(interactive)
const html=read('novel/template.html').replace('@FONT@',()=>data('assets/inter.woff2','font/woff2')).replace('@GAME@',()=>'const photos='+JSON.stringify(assets)+';\n'+interactive).replace('@LICENSE@',()=>read('src/Inter-license.txt'))
assert(!/libfile_|chatgpt\.com|\/Users\/|<script src=|\/private\/|<iframe|\.localhost|\.localdomain|file:\/\/|127\.0\.0\.1|@GAME@/.test(html))
fs.mkdirSync(file('dist'),{recursive:true});fs.writeFileSync(file('dist/Afterglow.html'),html)
console.log('Afterglow',html.length,'chars,',lengths.length,'paths,',Math.min(...lengths),'-',Math.max(...lengths),'beats,',places.size,'locations,',seen.size,'endings,',chapters.size,'scenes,',cues.size,'cues')
// Keep owner credentials and server-side authorization out of the browser.
const service=[story,dialogue,read('novel/talk.js'),'export {talkRequest}'].join('\n;\n')
fs.writeFileSync(file('dist/afterglow-server.mjs'),service)
