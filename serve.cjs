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
function start({player=null,owner=null}={}) {
const code = player || owner
  ? require('node:crypto').randomBytes(16).toString('hex') : null;
async function localChat(req,res) {
  try {
    const {talkRequest}=await import('./dist/afterglow-server.mjs');
    const init={method:req.method,headers:req.headers};
    if(req.method==='POST'){init.body=req;init.duplex='half'}
    const request=new Request('http://'+req.headers.host+'/vtubers/api/talk',init);
    const response=await talkRequest(request,owner,code,player);
    const content=await response.text();
    res.writeHead(response.status,Object.fromEntries(response.headers));
    res.end(content);
  }catch{ res.writeHead(500);res.end() }
}
const server = http.createServer((req,res) => {
  if (req.headers.host !== host+':'+port && req.headers.host !== 'localhost:'+port) {
    res.writeHead(403);res.end();return;
  }
  if(req.url==='/vtubers/api/talk' && code && ['POST','GET'].includes(req.method)){
    return localChat(req,res);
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
server.on?.('error',err=>{console.error('Could not start the local game ('+err.code+'). Check the port and local network permissions.');process.exitCode=1});
server.listen(port,host,()=>{
  if(player) console.log('Player connection · '+player.provider+' · '+player.model);
  if(code) console.log('Private chat · session code (keep private)  '+code);
  console.log('Pocket Stage, Afterglow and Rice Rush are ready.\n'+['/','/afterglow','/rice'].map(p=>'http://'+host+':'+port+p).join('\n'));
});
}
if(typeof module==='undefined'||require.main===module) start();
else module.exports=start;
