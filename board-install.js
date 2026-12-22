import {metric} from '/web-dist/install.js';
if(window.top===window){
 const button=document.querySelector('#install-board');
 if('serviceWorker' in navigator)navigator.serviceWorker.register('/web-dist/sw.js',{updateViaCache:'none'}).catch(()=>{});
 const ru=/^ru\b/i.test(document.documentElement.lang);
 const label=ru?'На экран Домой':'Add to Home Screen';
 button.textContent=label;
 if(document.referrer.startsWith(location.origin+'/')){
  const back=document.createElement('a');
  back.textContent='‹ NoStore';back.href='/web-dist/#launch';
  back.style.cssText='font:600 16px system-ui;color:#075cc6;background:white;padding:13px;text-decoration:none';
  back.onclick=e=>{if(history.length>1){e.preventDefault();history.back()}};
  button.before(back);
 }
 let pending;
 addEventListener('beforeinstallprompt',event=>{
  if(matchMedia('(display-mode: standalone)').matches)return;
  event.preventDefault();
  pending=event;
  button.hidden=false;
 });
 addEventListener('appinstalled',()=>{
  metric('board-confirmed');
  pending=null;
  button.hidden=true;
 });
 button.onclick=async()=>{
  if(!pending)return;
  const event=pending;pending=null;button.hidden=true;
  metric('board-attempt');
  try{
   await event.prompt();
   if((await event.userChoice).outcome==='dismissed')metric('board-cancelled');
  }catch{metric('board-error')}
 };
}
