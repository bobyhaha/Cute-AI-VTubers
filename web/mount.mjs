#!/usr/bin/env node
// Post-build step only. Never import or evaluate the site application here.
import {lstatSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {resolve, sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';

const marker='/* Pocket Stage mount v1 */';
const binding='__pocketStageHost_v1';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
function replaceOnce(source,pattern,replacement,description){
  const hits=[...source.matchAll(pattern)];
  if(hits.length!==1)throw Error('Expected exactly one '+description+'.');
  return source.replace(pattern,()=>replacement);
}

export function mount(source){
  if(source.includes(marker)||source.includes(binding))throw Error('Already mounted or binding in use. Rebuild the host first.');
  // Preserve imports, named exports, object methods, and trailing build code.
  // Reject changed output formats rather than guessing at their module shape.
  const target=/\bexport\s+default\s*\{/g;
  const host=replaceOnce(source,target,'const '+binding+' = {','literal Worker default export');
  if(!/\bfetch\s*(?:\(|:|,|\})/.test(host.slice(host.indexOf(binding))))throw Error('Expected a Worker fetch method.');
  const talk=replaceOnce(read('afterglow-server.mjs'),/^export\s*\{\s*talkRequest\s*\}\s*;?\s*$/gm,'','talkRequest export');
  const games=replaceOnce(read('vtubers.mjs'),/^export async function vtuberRequest\(/gm,'async function vtuberRequest(','vtuberRequest export');

  const wrapped=host+`
;
${marker}
export default ((worker) => {
  const {URL,Response,crypto,atob,TextDecoder,AbortController,setTimeout,clearTimeout,Reflect}=globalThis;
  const fetch=globalThis.fetch.bind(globalThis);
  const talkRequest=(()=>{
${talk}
    return talkRequest;
  })();
  const vtuberRequest=(()=>{
${games}
    return vtuberRequest;
  })();
  const fallback=worker.fetch;
  if(typeof fallback!=='function')throw new TypeError('Missing Worker fetch handler');
  worker.fetch=async function fetch(request,env,context){
    const {origin,pathname}=new URL(request.url);
    if(origin==='https://cookharder.com'&&pathname==='/vtubers/api/talk'){
      // Never pass the execution context as the optional local-development key.
      const result=await talkRequest(request,env);
      return result ?? new Response(null,{status:403,headers:{'Cache-Control':'no-store'}});
    }
    const page=await vtuberRequest(request);
    if(page!==null)return page;
    return Reflect.apply(fallback,this,arguments);
  };
  return worker;
})(${binding});
`;
  const check=spawnSync(process.execPath,['--input-type=module','--check'],{input:wrapped,stdio:['pipe','ignore','ignore']});
  if(check.status!==0)throw Error('Combined Worker failed offline syntax validation. The entry was not replaced.');
  return wrapped;
}

export function mountFile(path){
  const entry=resolve(path);
  if(!entry.endsWith(sep+['dist','server','index.js'].join(sep)))throw Error('Expected a path ending in dist/server/index.js.');
  const stats=lstatSync(entry);
  if(!stats.isFile())throw Error('Expected a regular Worker entry, without a symlink.');
  const source=readFileSync(entry,'utf8');
  const output=mount(source);
  const next=entry+'.mount-'+process.pid;
  writeFileSync(next,output,{flag:'wx',mode:stats.mode});
  try{
    if(readFileSync(entry,'utf8')!==source)throw Error('The site build changed during mounting.');
    renameSync(next,entry);
  }finally{rmSync(next,{force:true})}
}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  try{
    if(process.argv.length!==3)throw Error('Usage: node mount.mjs /path/to/fresh/dist/server/index.js');
    mountFile(process.argv[2]);
    console.log('Mounted Pocket Stage on the local Worker build.');
  }catch(error){
    console.error(error.message);
    process.exitCode=1;
  }
}
