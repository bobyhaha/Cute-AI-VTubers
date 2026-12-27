const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync('src/'+n,'utf8'),names=JSON.parse(read('names.json'));
const data=(f,type='image/webp')=>'data:'+type+';base64,'+fs.readFileSync('assets/'+f).toString('base64');
const list=["fest0","fest1","city","fest2","fest3","fest4","fest5","fest6","adult0","adult1","adult2","soft","laugh","blink","joy0","joy1","joy2","joy3","joy4","joy5","joy6","bento","port","kind0","kind1","kind2","kind3","kind4","kind5","kind6","kind7","cheer7","locations-day","locations-dusk"];
const art=list.map(n=>data(n+'.webp'));
const intro='window.SOURCES='+JSON.stringify(art)+';window.NAMES='+JSON.stringify(names)+';{const art="'+data('portraits.webp')+'";window.PORTRAITS={14:art,15:art,16:art}}';
const gallery=read('gallery.html')
 .replace('Use Track to enable your mic or camera. Choose Record to capture a take and save it before closing the page.', 'Use the microphone or camera buttons to enable tracking. Open Record to capture a take and save it before closing the page.')
 .replace('</ol>','</ol><p class="reference">Character references · <a href="https://www.bilibili.com/opus/1233069202138464289" target="_blank" rel="noopener noreferrer">ZipZipPipe</a> &amp; 上善无形<br>Fan illustrations adapted for Pocket Stage.<br>Whale girl by <a href="https://www.bilibili.com/opus/1231977657712771073" target="_blank" rel="noopener noreferrer">上善无形</a> and <a href="https://www.bilibili.com/opus/1238267551429951496" target="_blank" rel="noopener noreferrer">ZipZipPipe</a>. Redrawn and animated under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC-SA 4.0</a>.</p>');
const html=read('index.html')
 .replace('content="#f6f5fc"', 'content="#0c0e24"')
 .replace('url("inter.woff2")',()=> 'url("'+data('inter.woff2','font/woff2')+'")')
 .replace('</head>',()=>'<style>\n'+read('gallery.css')+'\n#lgGuide .reference{padding:14px 0 0;border-top:1px solid #80749d52;margin-top:18px;font-size:12px} #lgGuide a{color:inherit} </style>\n</head>')
 .replace('<body>',()=>'<body>\n'+gallery)
 .replace(/<script>window.SOURCES=.*?<\/script>/,()=>'<script>'+intro+'</script>')
 .replace(/<script src="arms.js">[\s\S]*?<script src="guests.js"><\/script>/,'<script src="cel.js"></script><script src="festival.js"></script>')
 .replace('<script src="studio.js">','<script src="gallery.js"></script>\n<script src="studio.js">')
 .replace(/<script src="(.*?)"><\/script>/g,(_,n)=>'<script>\n'+(n==='play.js'?read('rice.js')+'\n':'')+read(n)+'\n</script>')
 .replace('</body>',()=>'<script type="text/plain" id="font-notice">'+read('Inter-license.txt')+'</script></body>');
assert(!/libfile_|chatgpt\.com|\/Users\/|<script src=|\/private\/|<iframe|\.localhost|\.localdomain|file:\/\/|127\.0\.0\.1/.test(html));
assert.equal(names.length,27);assert.equal(html.match(/data:image\/webp;base64,/g).length,35);
let count=0;for(let script of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){new Function(script[1]);count++}
assert.equal(count,16);
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/Festival-Stage.html',html);
console.log('Built and validated',names.length,'looks,',count,'scripts,',html.length,'chars.');
