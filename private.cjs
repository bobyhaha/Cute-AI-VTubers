'use strict'
// Credentials from the environment or a hidden terminal prompt. There is no
// password field for a provider key on the website.
const {stdin,stdout}=process
function start(key){
 if(!key?.trim()){console.error('No PPAPI key supplied. Run npm start for free story mode.');process.exitCode=1;return}
 process.env.PPAPI_API_KEY=key.trim()
 process.env.AFTERGLOW_PRIVATE='1'
 require('./serve.cjs')
}
if(process.env.PPAPI_API_KEY)start(process.env.PPAPI_API_KEY)
else if(!stdin.isTTY||!stdout.isTTY)start()
else {
 stdout.write('PPAPI key for this session (hidden)  ')
 const readline=require('node:readline')
 readline.emitKeypressEvents(stdin)
 stdin.setRawMode(true)
 let key=''
 function input(ch,k){
  if(k?.ctrl || k?.name==='escape' || k?.name==='return' || k?.name==='enter'){
   stdin.off('keypress',input);stdin.setRawMode(false);stdin.pause();stdout.write('\n')
   start(k?.ctrl||k?.name==='escape'?'':key);key='';return
  }
  if(k?.name==='backspace')key=key.slice(0,-1)
  else if(ch && /^[!-~]+$/.test(ch))key+=ch
 }
 stdin.on('keypress',input)
}
