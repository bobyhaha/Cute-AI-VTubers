#!/usr/bin/env node
// Synthetic Worker only. No network, site files, credentials, or user data.
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {mount,mountFile} from './mount.mjs';

const dir=mkdtempSync(fileURLToPath(new URL('.mount-smoke-',import.meta.url)));
const entry=join(dir,'dist','server','index.js');
const site='https://cookharder.com';
const route='/vtubers/api/talk';
const id='oai-authenticated-user-id';
const env={PPAPI_API_KEY:'unit-test-only',AFTERGLOW_OWNER_ID:'fixture-owner'};
const nativeFetch=globalThis.fetch;
const outbound=[];
const fixture=`import {tag} from './tag.js';
const cast=0, endpoint=1, direction=2, vtPages=3, vtuberRequest=4, talkRequest=5;
const fetch=()=>{throw Error('host fetch must not shadow the route modules')};
const URL=null, Response=null, crypto=null;
export const requests=[];
export default {
  async fetch(request,env,ctx){
    requests.push([request,env,ctx,this,arguments[3]]);
    if(request.headers.has('x-throw'))throw Error('host error');
    return new globalThis.Response(this.title+':'+request.url+':'+await request.text(),{status:202});
  },
  title:tag,
  scheduled(){return this.title},
  queue(event){return event},
  get ready(){return true}
};
export function feature(){return cast+endpoint+direction+vtPages+vtuberRequest+talkRequest}
`;

try{
  mkdirSync(join(dir,'dist','server'),{recursive:true});
  writeFileSync(join(dir,'package.json'),'{"type":"module"}');
  writeFileSync(join(dir,'dist','server','tag.js'),'export const tag="mock"');
  assert.throws(()=>mountFile(join(dir,'index.js')),/dist\/server/);
  for(const bad of ['export default app;','export default {label:1};','export default {fetch(){','export default {fetch(){}}; export default {fetch(){}};']){
    writeFileSync(entry,bad);
    assert.throws(()=>mountFile(entry));
    assert.equal(readFileSync(entry,'utf8'),bad);
  }
  assert.throws(()=>mount('export default {fetch: handler}; /* export default { */'),/exactly one/);
  writeFileSync(entry,fixture);
  execFileSync(process.execPath,[fileURLToPath(new URL('./mount.mjs',import.meta.url)),entry]);
  const generated=readFileSync(entry,'utf8');
  assert(!generated.includes(env.PPAPI_API_KEY));
  assert.throws(()=>mountFile(entry),/Already mounted/);
  assert.equal(readFileSync(entry,'utf8'),generated);

  globalThis.fetch=async (url,options={})=>{
    outbound.push({url,options});
    if(options.method==='GET')return new Response(null,{status:404});
    return Response.json({choices:[{message:{content:'smile|Welcome aboard.'}}],usage:{total_tokens:23}});
  };
  const {default:worker,requests,feature}=await import(pathToFileURL(entry));
  assert.equal(feature(),15);
  assert.equal(worker.scheduled(),'mock');
  assert.equal(worker.queue(94),94);
  assert(worker.ready);
  const context={waitUntil(){}};
  const call=(path,init={},bindings={})=>worker.fetch(new Request(site+path,init),bindings,context);
  const getAccess=async (bindings,uid,expected)=>{
    const result=await call(route+'?test=1',{headers:uid?{[id]:uid}:{}},bindings);
    assert.equal(result.status,200);
    assert.match(result.headers.get('cache-control'),/no-store/);
    assert.deepEqual(await result.json(),{access:expected});
  };
  const owner=env.AFTERGLOW_OWNER_ID;
  await getAccess({},owner,'off');
  await getAccess({PPAPI_API_KEY:env.PPAPI_API_KEY},owner,'off');
  await getAccess({AFTERGLOW_OWNER_ID:owner},owner,'off');
  await getAccess(env,null,'signin');
  await getAccess(env,'someone-else','denied');
  await getAccess(env,owner,'ready');

  const prompt={p:[0],i:4,text:'Good morning'};
  const post=(headers,bindings=env,body=prompt)=>call(route,{method:'POST',body:JSON.stringify(body),
    headers:{origin:site,'content-type':'application/json',...headers}},bindings);
  for(const headers of [{},{[id]:'someone-else'},{[id]:owner,origin:'https://example.invalid'},{[id]:owner,'content-type':'text/plain'},{'x-afterglow-code':'unit-test-only'}]){
    assert.equal((await post(headers)).status,403);
  }
  assert.equal((await post({[id]:owner},{})).status,403);
  assert.equal((await post({[id]:owner},env,{})).status,400);
  assert.equal((await call(route,{method:'PUT'})).status,405);
  assert.equal(outbound.length,0);
  const ok=await post({[id]:owner,cookie:'fixture-secret'});
  assert.equal(ok.status,200);
  assert.deepEqual(await ok.json(),{cue:'smile',line:'Welcome aboard.',tokens:23});
  assert.equal(outbound.length,1);
  const forwarded=new Headers(outbound[0].options.headers);
  assert.equal(forwarded.get('authorization'),'Bearer '+env.PPAPI_API_KEY);
  assert(!forwarded.has(id)&&!forwarded.has('cookie'));
  assert(!outbound[0].options.body.includes(owner));
  console.log('PASS owner-only talk, missing bindings, identity, origin, method and mocked completion.');

  for(const path of ['/vtubers','/vtubers/studio','/vtubers/afterglow/','/vtubers/rice?test=1']){
    const page=await call(path);
    assert.equal(page.status,200,path);
    assert.match(page.headers.get('content-type'),/^text\/html/);
    assert.match(await page.text(),/<html/i);
  }
  assert.equal(await (await call('/vtubers/rice',{method:'HEAD'})).text(),'');
  assert.equal((await call('/vtubers/unknown')).status,404);
  assert.equal((await call('/vtubers/api/talk/')).status,404);
  assert.equal((await call('/vtubers/rice',{method:'POST'})).status,405);
  const img=await call('/vtubers/assets/inter.woff2',{headers:{[id]:owner,cookie:'fixture-secret'}});
  assert.equal(img.status,502);
  assert.equal(outbound.length,2);
  assert(!outbound[1].options.headers);
  assert.equal(requests.length,0);
  console.log('PASS all four hosted pages, HEAD, missing routes, disallowed methods and simulated asset failure.');

  for(const url of [site+'/',site+'/blog?color=blue',site+'/vtubersXYZ','http://cookharder.com'+route,'https://elsewhere.invalid'+route]){
    const request=new Request(url,{method:'POST',body:'unchanged'});
    const response=await worker.fetch(request,env,context,'extra');
    assert.equal(response.status,202);
    assert.equal(await response.text(),'mock:'+url+':unchanged');
    const [original,bindings,ctx,receiver,extra]=requests.at(-1);
    assert.equal(original,request);assert.equal(bindings,env);assert.equal(ctx,context);
    assert.equal(receiver,worker);assert.equal(extra,'extra');
  }
  await assert.rejects(call('/outside',{headers:{'x-throw':'yes'}}),/host error/);
  assert.equal(requests.length,6);assert.equal(outbound.length,2);
  console.log('PASS fallback bodies, receivers, arguments, errors, named exports, non-fetch handlers and repeat-mount rejection.');
}finally{
  globalThis.fetch=nativeFetch;
  rmSync(dir,{recursive:true,force:true});
}
