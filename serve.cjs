'use strict';
const http = require('node:http');
const pages=new Map();
for(const [file,aliases] of [
  ['Festival-Stage.html',['/','/index.html']],
  ['Afterglow.html',['/afterglow','/afterglow/']],
  ['Rice-Rush.html',['/rice','/rice/']]
]) {
  const page=require('node:fs').readFileSync(__dirname+'/dist/'+file);
  for(const path of ['/'+file,...aliases]) pages.set(path,page);
}
const port = Number(process.env.PORT || 4317);
const host = '127.0.0.1';
const server = http.createServer((req,res) => {
  if (req.headers.host !== host+':'+port && req.headers.host !== 'localhost:'+port) {
    res.writeHead(403);res.end();return;
  }
  const page=pages.get(req.url.split('?')[0]);
  if (!['GET','HEAD'].includes(req.method) || !page) {
    res.writeHead(404);res.end();return;
  }
  res.writeHead(200, {
    'Content-Type':'text/html; charset=utf-8', 'Content-Length':page.length,
    'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff',
    'Permissions-Policy':'camera=(self), microphone=(self)'
  });
  res.end(req.method==='HEAD' ? null : page);
});
server.listen(port,host,()=>console.log('Pocket Stage, Afterglow and Rice Rush are ready.\n'+['/','/afterglow','/rice'].map(p=>'http://'+host+':'+port+p).join('\n')));
