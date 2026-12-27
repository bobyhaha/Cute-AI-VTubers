// Offline integration checks. Only the generated module and release files are read.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {extname} from 'node:path';
import {Script} from 'node:vm';

const file = n => new URL(n, import.meta.url);
const root = n => file('../' + n);
const host = 'https://cookharder.com';
const raw = 'https://raw.githubusercontent.com/bobyhaha/Cute-AI-VTubers/92c8529cd301eb07e66cdbcbd9d883877aed9e46/';
const mime = {'.png':'image/png','.woff2':'font/woff2','.webp':'image/webp'};
const hash = (data,enc='hex') => createHash('sha256').update(data).digest(enc);
const source = readFileSync(file('vtubers.mjs'),'utf8');
assert.doesNotMatch(source, /^\s*import\s/m);
assert.doesNotMatch(source, /data:[\w/+.-]+;base64,/);

const assets = new Map();
for (const dir of ['refs','assets']) {
  for (const item of readdirSync(root(dir))) {
    const type = mime[extname(item)];
    if (!type) continue;
    const bytes = readFileSync(root(dir+'/'+item));
    assets.set('/vtubers/assets/'+item, {bytes,type,remote:raw+dir+'/'+item});
  }
}
assert.equal(assets.size,38);
const methods = ['GET','HEAD'];
let mode='ok', calls=0, expected;
const transactions=[];
globalThis.fetch = async (input, init={}) => {
  calls++;
  const req = new Request(input, init);
  transactions.push({url:req.url, method:req.method, redirect:req.redirect, headers:[...req.headers]});
  if (!expected || expected.remote !== req.url) throw Error('Unexpected upstream');
  if (mode === 'abort') throw Error('Synthetic network failure');
  if (mode === 'redirect') return Response.redirect('https://outside.invalid/');
  if (mode === 'missing') return new Response('gone',{status:404});
  if (mode === 'partial') return new Response(expected.bytes,{status:206});
  const bytes = Buffer.from(expected.bytes);
  if (mode === 'corrupt') bytes[0] ^= 1;
  return new Response(mode === 'short' ? bytes.subarray(1) : bytes, {
    headers:{'Set-Cookie':'bogus=1', 'Access-Control-Allow-Origin':'*', 'Content-Type':'text/html',
      'Permissions-Policy':'camera=*', 'Location':'https://outside.invalid/'}
  });
};
const {vtuberRequest} = await import('./vtubers.mjs');
const request = (path,method='GET',headers={}) =>
  vtuberRequest(new Request(path.startsWith('/') ? host+path : path,{method,headers}));
const security = (response,tracking=false) => {
  assert.equal(response.headers.get('cross-origin-resource-policy'),'same-origin');
  assert.equal(response.headers.get('x-content-type-options'),'nosniff');
  assert.equal(response.headers.get('referrer-policy'),'no-referrer');
  assert.equal(response.headers.get('x-frame-options'),'DENY');
  assert.match(response.headers.get('content-security-policy'),/frame-ancestors 'none'/);
  assert.equal(response.headers.get('permissions-policy'),tracking
    ? 'camera=(self), microphone=(self), geolocation=(), display-capture=()'
    : 'camera=(), microphone=(), geolocation=(), display-capture=()');
  for (const name of ['access-control-allow-origin','set-cookie','location']) assert(!response.headers.has(name));
};
for (const path of ['/', '/blog', '/vtubers/api/talk', '/vtubers-other', '/vtubersXYZ/', '/vtubers%2fstudio',
  'https://www.cookharder.com/vtubers/studio','http://cookharder.com/vtubers',
  'https://cookharder.com:4431/vtubers','https://cookharder.com.invalid/vtubers/']) {
  assert.equal(await request(path),null,path);
}
for (const item of ['/vtubers/unknown', '/vtubers//', '/vtubers/assets',
  '/vtubers/assets/unknown.webp', '/vtubers/assets/bridge.png/', '/vtubers/refs/bridge.png',
  '/vtubers/assets/__proto__','/vtubers/assets/%2e%2e%2findex.html',
  '/vtubers/assets/constructor','/vtubers/studio//','/vtubers/home.html']) {
  for (const method of methods) {
    const res = await request(item+'?ignored=true', method);
    security(res);
    assert.equal(res.status,404,item);
    assert.equal(await res.text(), method==='HEAD' ? '' : 'Not Found');
  }
}
for (const method of ['OPTIONS','PUT','POST','PATCH','DELETE']) {
  for (const item of ['/vtubers','/vtubers/rice/','/vtubers/studio','/vtubers/assets/port.webp']) {
    const res = await request(item, method);
    assert.equal(res.status,405);
    assert.equal(res.headers.get('allow'),'GET, HEAD');
    security(res);
  }
}
console.log('PASS host and path boundaries, canonical 404, restricted methods');

const used = new Set();
for (const [route, originalFile] of [
  ['/vtubers',file('home.html')], ['/vtubers/afterglow',root('dist/Afterglow.html')],
  ['/vtubers/rice',root('dist/Rice-Rush.html')], ['/vtubers/studio',root('dist/Festival-Stage.html')]]) {
  const original = readFileSync(originalFile,'utf8');
  const studio = route.endsWith('/studio');
  const serve = await request(route);
  const html = await serve.text();
  const csp = serve.headers.get('content-security-policy');
  assert(!html.includes(';base64,'));
  for (const value of ["default-src 'none'", "img-src 'self'", "font-src 'self'",
    route.endsWith('/afterglow') ? "connect-src 'self' https:" : "connect-src 'none'",
    studio ? 'media-src blob:' : "media-src 'none'"]) assert(csp.includes(value));
  assert(!csp.includes("script-src 'unsafe-inline'"));
  for (const [,attrs,code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (attrs.includes('text/plain')) continue;
    assert(csp.includes("'sha256-"+hash(code.replace(/\r\n?/g,'\n'),'base64')+"'"),'Blocked script at '+route);
    if (!attrs.includes('module')) new Script(code);
  }
  if (route.endsWith('/rice')) {
    const meta = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/i)?.[1];
    assert.equal(meta+"; frame-ancestors 'none'", csp);
  }
  const localAsset = /\/vtubers\/assets\/[\w.-]+/g;
  for (const [path] of html.matchAll(localAsset)) {
    assert(assets.has(path),path);
    used.add(path);
  }
  if (route !== '/vtubers') {
    // Reconstruct the exact offline page to catch wrong indexes or URLs.
    const undo = html.replace(localAsset, path => {
      const asset = assets.get(path);
      return 'data:'+asset.type+';base64,'+asset.bytes.toString('base64');
    });
    const stripMeta = text => text.replace(/<meta http-equiv="Content-Security-Policy" content="[^"]*">/i,'');
    assert.equal(hash(stripMeta(undo)),hash(stripMeta(original)),route+' differs from the original');
  } else if (!original.includes(';base64,')) {
    assert.equal(hash(html), hash(original));
  }
  for (const suffix of ['', '/', '?test=1', '/?test=1']) for (const method of methods) {
    const res = await request(route+suffix, method);
    security(res, studio);
    assert.equal(res.status,200);
    assert.equal(res.headers.get('content-type'),'text/html; charset=utf-8');
    assert.equal(+res.headers.get('content-length'),Buffer.byteLength(html));
    assert.deepEqual([...res.headers],[...serve.headers]);
    assert.equal(hash(await res.text()),hash(method==='HEAD' ? '' : html));
  }
  console.log('PASS',route,'aliases, script policy, permissions, GET/HEAD, release content');
}
assert.equal(used.size,38);
const landing = await (await request('/vtubers')).text();
for (const name of ['afterglow','rice','studio']) {
  const url='/vtubers/covers/'+name+'.webp';
  const bytes=readFileSync(file(name+'.webp'));
  assert(landing.includes('href="/vtubers/'+name+'"'));
  assert(landing.includes(url));
  for (const method of methods) {
    const res=await request(url,method);
    security(res);
    assert.equal(res.status,200);
    assert.equal(res.headers.get('content-type'),'image/webp');
    assert.equal(+res.headers.get('content-length'),bytes.length);
    const body=Buffer.from(await res.arrayBuffer());
    assert(method==='GET' ? body.equals(bytes) : !body.length);
  }
}
console.log('PASS local cover images, player navigation and no landing fetches');
assert.equal(calls,0);
const privateHeaders = {Origin:host, Cookie:'private=testing', Authorization:'Bearer synthetic',
  'X-Test-Secret':'synthetic', Referer:host+'/example', Range:'bytes=5-10'};
for (const [route, asset] of assets) {
  expected=asset;
  const rejected = await request(route,'GET',{Origin:'https://outside.invalid'});
  assert.equal(rejected.status,403);
  const initial = calls;
  for (const method of methods) {
    const res = await request(route+'?token=synthetic', method, privateHeaders);
    security(res);
    assert.equal(res.status,200,route);
    assert.equal(res.headers.get('content-type'),asset.type);
    assert.equal(+res.headers.get('content-length'),asset.bytes.length);
    assert.equal(res.headers.get('etag'),'"sha256-'+hash(asset.bytes)+'"');
    const body = Buffer.from(await res.arrayBuffer());
    assert(method==='HEAD' ? !body.length : body.equals(asset.bytes));
  }
  assert.equal(calls,initial+2);
  for (const req of transactions.slice(-2)) {
    assert.deepEqual(req,{url:asset.remote,method:'GET',redirect:'manual',headers:[]});
  }
}
console.log('PASS 38 assets, exact bytes and SHA-256, MIME, cross-origin rejection, upstream isolation');

const route='/vtubers/assets/inter.woff2';
expected=assets.get(route);
for (mode of ['abort','redirect','missing','partial','corrupt','short']) {
  for (const method of methods) {
    const res = await request(route, method);
    security(res);
    assert.equal(res.status,502,mode);
    assert.equal(res.headers.get('cache-control'),'no-store');
    assert.equal(await res.text(),method==='HEAD' ? '' : 'Asset unavailable');
  }
}
console.log('PASS fail-closed network, redirect, status, size and digest checks. All fetches mocked.');
