// A distinct NoStore web launcher, not a copy of the publisher's app.
// Navigation goes to the reviewed URL in the anchor; no proxy or injected login.
import {initialCountry,marketLanguage,setLanguage,pref,local as L,t} from './i18n.js?v=0b73b587d64a920f';
import {metric,promptChoice,platformFor} from './install.js?v=0b73b587d64a920f';
const country=initialCountry(pref('region'),navigator.language);
setLanguage(marketLanguage(country,pref('nostore-english-'+country)==='1'));
document.documentElement.lang=marketLanguage(country,pref('nostore-english-'+country)==='1');
document.documentElement.dataset.theme=pref('theme',matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
const open=document.querySelector('#launch-site'),install=document.querySelector('#launch-install'),status=document.querySelector('#launch-status'),guide=document.querySelector('#launch-guide');
document.querySelector('#launch-title').textContent=L('Веб-ярлык NoStore','NoStore web launcher');
open.textContent=L('Открыть официальный сайт','Open official website');
install.textContent=t('Установить');
guide.textContent=L('Откройте меню браузера: «Установить приложение» или «На главный экран».','Use the browser menu: Install app or Add to Home Screen.');
document.querySelector('#launch-note').textContent=L('Этот ярлык открывает официальный сайт. Браузер может показать его адресную строку.','This launcher opens the official website. The browser may show its address bar.');
const standalone=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
if(standalone&&new URLSearchParams(location.search).get('open')==='1'){
 // Deliberate, disclosed launcher behavior; only on launch from the OS.
 location.replace(open.href);
}else if(platformFor(navigator)==='android'&&window.top===window){
 let deferred;
 addEventListener('beforeinstallprompt',event=>{
  if(typeof event.prompt!=='function')return;
  event.preventDefault();deferred=event;install.hidden=false;
 });
 addEventListener('appinstalled',()=>{
  metric('launcher-browser-confirmed');deferred=null;install.hidden=true;guide.hidden=true;
  status.textContent=L('Установка подтверждена браузером','Installation confirmed by browser');
 });
 install.onclick=async()=>{
  if(!deferred)return;
  const event=deferred;deferred=null;install.disabled=true;
  const result=await promptChoice(event);metric('launcher-'+result);
  if(!install.hidden)status.textContent=result==='requested'?L('Установка запрошена в браузере','Browser installation requested'):result==='cancelled'?L('Установка отменена','Installation cancelled'):L('Установка недоступна','Installation unavailable');
  install.hidden=true;
 };
 if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).catch(()=>{});
}
