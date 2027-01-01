import {targetFor,installMode,requestInstall,metric,platformFor,androidInstallPlan,requestCurrentPrompt,androidLaunchTarget,createAndroidFlow} from './install.js?v=c302e8684899adaa';
import {lookup,retroGames,gameSections,gameSectionsFor,gameShelf,withWorldwideApps} from './search.js?v=c302e8684899adaa';
import {en,language as locale,t,pref,setLanguage,copy,local as L,initialCountry,countryLanguage,marketLanguage,foldPreferences,gameCompatibility} from './i18n.js?v=c302e8684899adaa';
import {showStoreQr,showStoreAbout} from './qr.js?v=c302e8684899adaa';
const $=s=>document.querySelector(s);
const screen=$('#screen'),nav=$('nav'),root=document.documentElement;
let country=initialCountry(pref('region'),navigator.language);
const englishOverride=()=>pref('nostore-english-'+country)==='1';
setLanguage(marketLanguage(country,englishOverride()));


const board='web-85794320b9', diagrams='web-b829fabaec';
const platform=platformFor(navigator),android=platform==='android';
root.dataset.platform=platform;
const scopedId=/^\/studio\/product\/?$/.test(location.pathname)?board:location.pathname.match(/^\/run\/(web-[0-9a-f]{10})\/product\/?$/)?.[1];
const pack='nostore-board-1',entry='/studio/board';
const paths={
 qr:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h3v3h-3z M20 14v3m-6 4h3m4-1v1',
 globe:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M2 12h20 M12 2c-5 5-5 15 0 20m0-20c5 5 5 15 0 20',
 share:'M12 15V2m-5 5 5-5 5 5M7 10H4v12h16V10h-3',
 blocked:'M3 3l18 18M9 5l3-2 9 8v5M5 10l-2 2h2v8h10M10 20v-5h3',
 add:'M14 4H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-8M18 2v6m-3-3h6M8 13l3-3 3 3v4H8z',
 lock:'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3',
 sliders:'M3 7h3m6 0h9M3 17h9m6 0h3M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M18 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 heart:'M20.8 4.9a5.6 5.6 0 0 0-7.9 0l-.9.9-.9-.9a5.6 5.6 0 0 0-7.9 7.9L12 21.3l8.8-8.5a5.6 5.6 0 0 0 0-7.9Z',
 mine:'M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z',
 check:'m4 12 5 5L20 6',
 home:'M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z',
 games:'M9 7h6c4-3 6 1 7 11 0 4-4 2-7-2H9c-3 4-7 6-7 2C3 8 5 4 9 7Z M6 11h4m-2-2v4m8-1h.1m2-2h.1',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5',
 sun:'M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',
 back:'M15 5l-7 7 7 7',out:'M6 18 18 6M7 6h11v11',next:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5 5 19'
};
const svg=k=>'<svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
function el(tag,cls='',txt=''){let e=document.createElement(tag);e.className=cls;e.textContent=txt;return e}
function btn(txt,fn,cls=''){let b=el('button',cls,txt);b.onclick=fn;return b}
function link(txt,url,cls=''){let a=el('a',cls,txt);a.href=scopedId&&url.startsWith('#')?'/'+url:url;return a}
function save(k,v){try{localStorage.setItem(k,v);return true}catch{return false}}
let timer;
function toast(message){let m=$('#toast');clearTimeout(timer);m.textContent=message;m.hidden=false;timer=setTimeout(()=>m.hidden=true,3700)}
let dark=pref('theme',matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')==='dark';
function theme(){
 root.dataset.theme=dark?'dark':'light';
 $('meta[name=theme-color]').content=dark?'#101115':'#ffffff';
 $('#theme').innerHTML=svg(dark?'sun':'moon');
 $('#theme').ariaLabel=dark?L('Светлая тема','Light mode'):L('Тёмная тема','Dark mode');
}
$('#theme').onclick=()=>{dark=!dark;theme();save('theme',root.dataset.theme)};
const language=$('#language');
const preferences=$('.preferences'),switches=$('.switches');
const qrButton=$('#store-qr');qrButton.innerHTML=svg('qr');
qrButton.onclick=()=>showStoreQr(qrButton,t('Закрыть'));
let sourceDate;
$('#about-store').onclick=()=>showStoreAbout({el,btn,L,t,attribution,sourceDate});

const reveal=foldPreferences({preferences,switches,language,themeButton:$('#theme'),btn,svg});
let tabs,unavailable,homeLabel,installError,cancelled,quickTitle;
function translateChrome(){
 reveal.ariaLabel=L('Язык и тема','Language and theme');
 root.lang=locale;
 language.hidden=countryLanguage(country)==='en';
 language.ariaLabel=locale==='en'?(countryLanguage(country)==='de'?'Deutsch':'Русский'):'English';
 language.setAttribute('aria-pressed',String(locale==='en'));
 $('#about-store').textContent=L('О NoStore','About NoStore');
 $('footer a').textContent=L('Для магазинов','For stores');
 $('meta[name=description]').content=L('NoStore — веб-приложения и игры.','NoStore — web apps and games.');
 theme();
 tabs={home:L('Главная','Home'),games:L('Игры','Games'),search:L('Поиск','Search'),mine:L('Мои','My apps')};
 nav.replaceChildren();
 for(const [id,title] of Object.entries(tabs)){
  const a=link(title,'#'+id);a.insertAdjacentHTML('afterbegin',svg(id));nav.append(a);
 }
 homeLabel=t('Установить');
 quickTitle=L('Инструменты','Tools');
 unavailable=L('Сервис недоступен. Повторите позже.','Service unavailable. Try again later.');
 installError=L('Установка недоступна','Installation unavailable');
 cancelled=L('Установка отменена','Installation cancelled');
}
function refreshLanguage(code){
 setLanguage(code);translateChrome();
 if(config){
  items=items.map(a=>({...a,localized:t(a.category)}));
  for(const a of items)if(clipApps.get(a.id)?.url===a.url)clipApps.set(a.id,a);
 }
}
language.onclick=()=>{
 if(countryLanguage(country)==='en')return;
 const english=locale!=='en';
 const persisted=save('nostore-english-'+country,english?'1':'0');
 refreshLanguage(marketLanguage(country,english));
 if(config)render(true);
 if(!persisted)toast(L('Язык изменён до обновления страницы','Language changed until you reload'));
};
function selectCountry(code){
 country=code;save('region',code);sourceDate=undefined;
 refreshLanguage(marketLanguage(country,englishOverride()));
}
translateChrome();
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
document.addEventListener('pointerdown',e=>{
 const item=e.target.closest('button,nav a,.glass');
 if(!item||reduce.matches||!item.animate)return;
 item.style.setProperty('--x',e.clientX-item.getBoundingClientRect().left+'px');
 item.animate([{scale:'1'},{scale:'.93',offset:.28},{scale:'1.026',offset:.7},{scale:'1'}],{duration:285});
 if(e.pointerType==='touch')navigator.vibrate?.(8);
});
let config,items=[],store='direct',offline=false,downloaded=false,query='',category='Все',view=0;
const by=id=>items.find(a=>a.id===id);
function readSaved(){
 try{
  const ids=JSON.parse(pref('myApps','[]'));
  if(Array.isArray(ids))return new Set(ids.filter(id=>typeof id==='string'&&/^[a-z0-9-]{1,60}$/.test(id)));
 }catch{}
 return new Set();
}
function favorite(a){
 const control=el('span','favorite glass'),input=el('input');
 // Keep the native control as the direct touch target. Unsupported engines use a checkbox.
 input.type='checkbox';
 input.setAttribute('switch','');
 input.setAttribute('aria-label',L('В избранное','Favorite')+' · '+a.name);
 input.checked=readSaved().has(a.id);
 input.onchange=()=>{
  const next=readSaved();
  if(input.checked)next.add(a.id);else next.delete(a.id);
  if(!save('myApps',JSON.stringify([...next]))){
   input.checked=!input.checked;
   toast(L('Хранилище недоступно','Storage unavailable'));
   return;
  }
  metric(input.checked?'save':'unsave');
 };
 control.append(input);control.insertAdjacentHTML('beforeend',svg('heart'));
 return control;
}
async function library(token){
 screen.append(el('h1','',tabs.mine));
 const ids=[...readSaved()].reverse();
 if(downloaded&&!ids.includes(board))ids.unshift(board);
 let rows=ids.map(by).filter(Boolean);
 if(config.dynamic&&ids.length){
  try{
   const found=new Map();
   for(let i=0;i<ids.length;i+=24){
    const data=await request('/api/v1/apps?'+new URLSearchParams({ids:ids.slice(i,i+24).join(','),limit:24}));
    for(const a of data.apps)found.set(a.id,a);
   }
   rows=ids.map(id=>found.get(id)).filter(Boolean);
  }catch{if(token===view)toast(unavailable)}
 }
 if(token!==view)return;
 if(!rows.length){
  const empty=el('div','empty');
  empty.append(objectArt('folder'));
  empty.append(el('p','sub',L('Здесь будут сохранённые приложения','Your saved apps will appear here')),link(L('Найти приложение','Find apps'),'#search','glass action'));
  screen.append(empty);
 }else section('',rows);
}
let swRegistration,hadController=!!navigator.serviceWorker?.controller,shellChanged=false;
if('serviceWorker' in navigator&&'caches' in window){
 navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).then(r=>{swRegistration=r;return r.update()}).catch(()=>null);
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(hadController)shellChanged=true;
  hadController=!!navigator.serviceWorker.controller;
  if(shellChanged&&document.visibilityState==='visible'&&!document.querySelector('dialog[open]'))location.reload();
 });
}
function record(path,params={}){fetch('https://api.nostore.store/'+path,{method:'POST',body:new URLSearchParams({store,...params}),keepalive:true}).catch(()=>{})}
async function request(path,opts){
 const r=await fetch(path,opts);if(!r.ok)throw Error('offline');return r.json();
}
async function fetchCatalog(){
 const full=new AbortController(),timer=setTimeout(()=>full.abort(),12000);
 try{
  const data=await request('/catalog.json?fresh='+Date.now(),{signal:full.signal,cache:'no-store'});
  if(!data.offline)return data;
 }catch{}finally{clearTimeout(timer)}
 const split=new AbortController(),deadline=setTimeout(()=>split.abort(),60000);
 try{
  const get=async index=>{
   const r=await fetch('/catalog.json?part='+index,{signal:split.signal,cache:'no-store'});
   if(!r.ok)throw Error('catalog part unavailable');
   const count=Number(r.headers.get('X-NoStore-Catalog-Parts')),version=r.headers.get('X-NoStore-Catalog-Version');
   const bytes=new Uint8Array(await r.arrayBuffer());
   if(!Number.isInteger(count)||count<1||count>400||!version||bytes.length>10000||!bytes.length)throw Error('invalid catalog part');
   return {count,version,bytes};
  };
  const first=await get(0),parts=[first];
  for(let i=1;i<first.count;i+=4)parts.push(...await Promise.all(Array.from({length:Math.min(4,first.count-i)},(_,n)=>get(i+n))));
  if(parts.some(p=>p.count!==first.count||p.version!==first.version))throw Error('catalog version changed');
  const bytes=new Uint8Array(parts.reduce((n,p)=>n+p.bytes.length,0));
  let offset=0;for(const p of parts){bytes.set(p.bytes,offset);offset+=p.bytes.length}
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  const version=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
  if(version!==first.version)throw Error('catalog integrity check failed');
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
 }finally{clearTimeout(deadline);split.abort()}
}
async function loadCatalog(){
 const key='nostore-last-catalog-v1';
 const valid=data=>data&&!data.offline&&Array.isArray(data.catalog)&&Array.isArray(data.directory)&&Array.isArray(data.brands)&&data.stores&&typeof data.stores==='object';
 try{
  const data=await fetchCatalog();
  if(!valid(data))throw Error('Invalid catalog schema');
  try{localStorage.setItem(key,JSON.stringify(data))}catch{}
  return data;
 }catch(error){
  console.warn('NoStore catalog fetch failed',error);
  try{const saved=JSON.parse(localStorage.getItem(key));if(valid(saved)){toast(L('Показан сохранённый каталог. Обновим при подключении.','Showing saved catalog. Will refresh when online.'));return saved}}catch{}
  throw error;
 }
}
async function valid(a){
 if(offline)return false;
 if(config.staticRankings)return items.some(x=>x.id===a.id&&x.url===a.url)&&new URL(a.url).protocol==='https:';
 try{return (await request('/api/v1/apps/'+encodeURIComponent(a.id))).url===a.url}
 catch{return false}
}
const host=a=>new URL(a.url).hostname.replace(/^www\./,'');
const tagline=a=>config.screens?.[a.id]?.[+en]||copy[a.name]?.[+en]||((!en||a.subcategory)&&a.summary)||t(a.category);
const local=a=>a.id===board&&!!config.studio;
const inside=a=>local(a)||Object.hasOwn(config.screens||{},a.id);
function badge(a,cls='icon'){
 const fallback=()=>{
  const icon=el('span',cls+' fallback');icon.innerHTML=svg(a.category==='Игры'?'games':'home');return icon;
 };
 if(!config.brands.includes(a.id))return fallback();
 const im=el('img',cls),version=config.iconVersion||config.mediaVersion;
 im.src='/brand/'+a.id+'.png'+(version?'?v='+version:'');im.alt='';im.loading='lazy';
 im.addEventListener('error',()=>im.replaceWith(fallback()),{once:true});return im;
}
const installation=new Set();
let appPrompt,confirmedHere=false,requestingPrompt=false;
// Root prompt installs NoStore; scoped prompt installs only the selected app.
if(!android&&scopedId&&window.top===window){
 addEventListener('beforeinstallprompt',event=>{
  if(typeof event.prompt!=='function'||matchMedia('(display-mode: standalone)').matches)return;
  event.preventDefault();appPrompt=event;
  if(config)render(true);
 });
 addEventListener('appinstalled',()=>{
  metric(scopedId===board?'board-confirmed':scopedId?'screen-confirmed':'store-confirmed');
  confirmedHere=true;appPrompt=null;
  toast(L('Установка подтверждена браузером','Installation confirmed by browser'));
  if(config)render(true);
 });
}
async function useCurrentPrompt(button){
 if(requestingPrompt||!appPrompt)return;
 const prompt=appPrompt;appPrompt=null;requestingPrompt=true;
 const result=await requestCurrentPrompt(prompt,button,L);
 requestingPrompt=false;
 if(!confirmedHere)toast(result==='requested'?L('Установка запрошена в браузере','Browser installation requested'):result==='cancelled'?cancelled:installError);
 if(config)render(true);
}
const androidFlow=android?createAndroidFlow(window,{scopedId,L,t,toast,btn,el,refresh:()=>{if(config)render(true)}}):null;
const androidTarget=a=>androidLaunchTarget(a,config,location.origin,productHref(a));
const installTarget=a=>targetFor(a,config,location.origin)||(android?androidTarget(a):null);
function modeFor(a){
 if(offline||apple||android&&clipApps.get(a.id)?.url!==a.url)return null;
 const mode=installMode(installTarget(a),window);
 if(scopedId===a.id&&inside(a)&&(androidFlow?.promptAvailable||appPrompt))return 'prompt';
 if(mode)return mode;
 return androidInstallPlan({android,offline,approved:clipApps.get(a.id)?.url===a.url,inside:inside(a),scoped:scopedId===a.id,prompt:!!androidFlow?.promptAvailable,api:mode,launchers:config.launchers});
}
function productHref(a){
 if(inside(a)&&!offline&&!config.dynamic){
  return local(a)?'/studio/product':'/run/'+a.id+'/product';
 }
 return '#app/'+a.id;
}
function installControl(a,mode){
 const target=installTarget(a);
 if(mode==='element'){
  const control=el('install');control.setAttribute('aria-label',homeLabel+' · '+a.name);
  control.setAttribute('manifest',target.manifest);
  control.setAttribute('manifestid',target.manifestId);
  control.addEventListener('installresult',event=>{
   metric('install-attempt');
   // Браузер может открыть ранее установленное приложение.
   if(event.result==='success'){metric('install-or-open');androidFlow?.offer();return}
   const aborted=event.result==='aborted';
   metric(aborted?'install-cancelled':'install-unavailable');
   if(control.isConnected)toast(aborted?cancelled:installError);
  });
  return control;
 }
 const label=homeLabel;
 const b=btn(label,async()=>{
  if(installation.has(a.id))return;
  if(mode==='android-direct'){await androidFlow.direct(androidTarget(a),b);return}
  if(mode==='android-local'){await androidFlow.prompt(b);return}
  if(mode==='prompt'){
   if(scopedId!==a.id)return;
   await (androidFlow?androidFlow.prompt(b):useCurrentPrompt(b));return;
  }
  installation.add(a.id);b.disabled=true;metric('install-attempt');
  const result=await requestInstall(navigator,target);
  installation.delete(a.id);b.disabled=false;
  if(b.isConnected&&document.activeElement===document.body)b.focus({preventScroll:true});
  metric(result==='install-or-open'?result:'install-'+result);
  if(result==='install-or-open')androidFlow?.offer();
  if(b.isConnected&&result!=='install-or-open')toast(result==='cancelled'?cancelled:installError);
 },'glass action primary');
 b.ariaLabel=label+' · '+a.name;return b;
}
const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let clipApps=new Map();
const canProfile=a=>apple&&!offline&&config.profiles&&clipApps.get(a.id)?.url===a.url;
let issuing=false;
async function localProfile(ids,includeCompanion){
 const file=ids[0]+(includeCompanion?'-with-nostore':'')+'.mobileconfig';
 if(ids.length===1&&config.signedProfiles){
  if(!config.signedProfiles.includes(file))throw Error('Signed profile unavailable');
  const response=await fetch('/profiles/'+file,{signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('Signed profile unavailable');
  const url=URL.createObjectURL(new Blob([await response.arrayBuffer()],{type:'application/x-apple-aspen-config'}));
  const link=document.createElement('a');link.href=url;link.download='NoStore.mobileconfig';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);return;
 }
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 const str=(k,v)=>'<key>'+k+'</key><string>'+esc(v)+'</string>';
 const payload=(type,name,id)=>str('PayloadType',type)+str('PayloadDisplayName',name)+str('PayloadIdentifier',id)+str('PayloadUUID',crypto.randomUUID().toUpperCase())+'<key>PayloadVersion</key><integer>1</integer>';
 const apps=ids.map(id=>clipApps.get(id));
 if(includeCompanion)apps.unshift({id:'nostore',name:'NoStore',url:new URL('./',location.href).href.split(/[?#]/)[0]});
 const credits=await loadIconCredits();
 const clips=(await Promise.all(apps.map(async a=>{
  const url=new URL(a.url,location.href);
  if(!['https:','http:'].includes(url.protocol))throw Error('Invalid app URL');
  const path=a.id==='nostore'?'/icons/nostore.png':config.catalog.some(x=>x.id===a.id)?'/icons/'+a.id+'.png':'/brand/'+a.id+'.png';
  const response=await fetch(path+(config.iconVersion?'?v='+encodeURIComponent(config.iconVersion):''),{signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('Icon unavailable: '+a.id);
  const bytes=new Uint8Array(await response.arrayBuffer());
  if(bytes.length<8||bytes[0]!==137||bytes[1]!==80||bytes[2]!==78||bytes[3]!==71)throw Error('Invalid PNG: '+a.id);
  let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
  const icon='<key>Icon</key><data>'+btoa(binary)+'</data><key>Precomposed</key><true/>';
  const credit=credits[a.id];
  const attribution=credit?str('PayloadDescription',[credit.author,credit.source,credit.original,credit.licenseUrl,credit.version].join(' · ')):'';
  return '<dict>'+payload('com.apple.webClip.managed',a.name,'store.nostore.local.'+a.id)+attribution+str('Label',a.name)+str('URL',url.href)+'<key>IsRemovable</key><true/><key>FullScreen</key><true/>'+icon+'</dict>';
 }))).join('');
 const xml='<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><plist version="1.0"><dict>'+payload('Configuration','NoStore','store.nostore.local.'+ids.slice().sort().join('.'))+'<key>PayloadContent</key><array>'+clips+'</array></dict></plist>';
 const url=URL.createObjectURL(new Blob([xml],{type:'application/x-apple-aspen-config'}));
 const link=document.createElement('a');link.href=url;link.download='NoStore.mobileconfig';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function profilePicker(a){
 if(issuing)return;
 const dialog=el('dialog','picker'),form=el('form'),list=el('div','choices'),summary=el('p'),note=el('p','sub');
 dialog.setAttribute('aria-labelledby','set-title');
 const title=el('h2','',L('Установка','Install apps'));title.id='set-title';
 form.method='post';form.action='https://api.nostore.store/verni.mobileconfig';
 const selected=new Set([a.id]);
 const companionCheck=el('input');companionCheck.type='checkbox';
 let companionRequested=false;try{companionRequested=localStorage.getItem('nostore-companion-requested')==='1'}catch{}
 companionCheck.checked=!!config.companion&&!companionRequested&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches;
 const companionRow=el('label');companionRow.append(companionCheck,L('Добавить NoStore','Add NoStore'));
 companionCheck.onchange=()=>sync();
 const dock=el('div','dock');dock.setAttribute('aria-hidden','true');
 summary.setAttribute('aria-live','polite');
 const cancel=btn(L('Отмена','Cancel'),()=>dialog.close(),'glass action');
 cancel.type='button';
 const submit=el('button','glass action primary',homeLabel);submit.type='submit';
 const bar=el('div','pair');
 bar.append(submit,cancel);
 function sync(){
  submit.disabled=!selected.size;
  const picks=[...selected].map(id=>clipApps.get(id));
  const companion=config.companion&&(!config.localProfiles||companionCheck.checked)?config.root:null;
  const icons=picks.slice(0,companion?4:5).map(x=>badge(x));
  if(companion){const icon=el('img','icon');icon.src='/icons/nostore.png';icon.alt='';icons.unshift(icon)}
  dock.replaceChildren(...icons);
  if(picks.length+(companion?1:0)>5)dock.append(el('b','', '+'+(picks.length+(companion?1:0)-5)));
  if(config.localProfiles&&config.signedProfiles)note.textContent=selected.size===1?L('Подписанный профиль. Подтвердите установку в Настройках.','Signed profile. Confirm installation in Settings.'):L('Пакет из нескольких приложений не подписан. Для подписанной установки выберите одно приложение.','A multiple-app bundle is unsigned. Select one app for signed installation.');
  summary.textContent=picks.length?[...(companion?[companion.name]:[]),...picks.map(x=>x.name)].join(' · '):L('Выберите приложения','Choose apps');
 }
 const search=el('input','clip-search');
 search.type='search';search.maxLength=80;search.autocomplete='off';
 search.placeholder=L('Найти ещё приложения','Find more apps');search.ariaLabel=search.placeholder;
 search.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();search.blur()}};
 const rows=[a,...Array.from(clipApps.values()).filter(x=>x.id!==a.id)];
 function showChoices(){
  const found=search.value?lookup(rows,search.value):rows.filter(x=>selected.has(x.id)).concat(rows.filter(x=>!selected.has(x.id)));
  const fragment=document.createDocumentFragment();
  for(const item of found){
   const line=el('label'),check=el('input');check.type='checkbox';check.checked=selected.has(item.id);
   check.onchange=()=>{if(check.checked)selected.add(item.id);else selected.delete(item.id);sync()};
   line.append(check,badge(item),item.name);fragment.append(line);
  }
  if(!found.length)fragment.append(el('p','sub',L('Ничего не найдено','No results')));
  list.replaceChildren(fragment);list.scrollTop=0;
 }
 search.oninput=showChoices;showChoices();
 note.textContent=(config.companion&&!config.localProfiles?L('NoStore тоже будет установлен. ','NoStore will also be installed. '):'')+L('Профиль без подписи. Подтвердите в Настройках. Тот же набор обновится, в разных возможны дубли.','Unsigned profile. Confirm in Settings. The same set updates in place. Other sets may duplicate icons.');
 summary.className='clip-summary';sync();form.append(title,dock,summary,note,bar,search,list);if(config.localProfiles&&config.companion)form.insertBefore(companionRow,bar);dialog.append(form);document.body.append(dialog);
 dialog.onclose=()=>{if(!issuing)metric('profile-cancelled');dialog.remove()};
 form.onsubmit=async e=>{
  if(issuing||!selected.size){e.preventDefault();return}
  if(config.localProfiles){e.preventDefault();issuing=true;submit.disabled=true;try{await localProfile([...selected],companionCheck.checked);if(companionCheck.checked){try{localStorage.setItem('nostore-companion-requested','1')}catch{}companionCheck.checked=false;sync()}note.textContent=L('Откройте загруженный профиль и подтвердите установку в Настройках.','Open the downloaded profile and confirm installation in Settings.')}catch(err){console.error(err);note.textContent=L('Не удалось создать профиль','Could not create profile')}finally{issuing=false;submit.disabled=!selected.size}return}
  // Keep the summary in sync with the submitted IDs while awaiting the receipt.
  for(const field of list.querySelectorAll('input'))field.disabled=true;
  search.disabled=true;
  const receipt=crypto.randomUUID();
  for(const [name,value] of Object.entries({ids:[...selected].join(','),store,receipt})){
   const h=el('input');h.type='hidden';h.name=name;h.value=value;form.append(h);
  }
  metric('profile-request');issuing=true;submit.disabled=true;
  const start=Date.now();
  const poll=setInterval(()=>{
   let sent=false;
   try{sent=document.cookie.split(/;\s*/).includes('nostore-receipt='+receipt)}catch{}
   if(!sent&&Date.now()-start<15000)return;
   clearInterval(poll);issuing=false;metric(sent?'profile-issued':'profile-unconfirmed');
   if(!dialog.open)return;
   dialog.onclose=()=>dialog.remove();
   title.textContent=sent?L('Профиль отправлен','Profile sent'):L('Загрузка не подтверждена','Download unconfirmed');
   const done=btn(L('Закрыть','Close'),()=>dialog.close(),'glass action primary profile-close');
   done.type='button';
   note.id='profile-next';
   dialog.setAttribute('aria-describedby',note.id);
   if(sent){
    // A server receipt does not prove that the user accepted the iOS download.
    note.className='profile-next';
    note.replaceChildren(L('Настройки → ','Settings → '),
     el('strong','',L('«Профиль загружен»','Profile Downloaded')),
     L(' → Установить',' → Install'),
     el('span','sub',L('Установите в течение 8 минут после загрузки.','Install within 8 minutes of downloading.')));
   }else{
    note.textContent=L('Проверьте соединение и повторите в Safari.','Check your connection and retry in Safari.');
   }
   // Remove the POST form so Enter cannot trigger a second profile download.
   dialog.replaceChildren(title,dock,summary,note,done);
   title.tabIndex=-1;title.focus({preventScroll:true});dialog.scrollTop=0;
  },350);
 };
 dialog.showModal();
}
function action(a,detail=false){
 const wrap=el('div','controls'),pair=el('div','pair');
 const mode=modeFor(a);
 const confirmed=android&&scopedId===a.id&&androidFlow.confirmed;
 const install=confirmed?btn(t('Открыть'),()=>location.assign(local(a)?'/studio/board':'/run/'+a.id+'/'),'glass action primary'):canProfile(a)?btn(homeLabel,()=>profilePicker(a),'glass action primary'):mode?installControl(a,mode):el('button','glass action primary',homeLabel);
 install.setAttribute('aria-label',(confirmed?t('Открыть'):homeLabel)+' · '+a.name);
 if(!confirmed&&!mode&&!canProfile(a)){
  install.disabled=true;
  const why=offline?L('Нет сети','Offline'):apple?(config.profiles?L('Адрес ещё не проверен для профиля','Not approved for profiles yet'):L('В этой версии профили отключены','Profiles are disabled in this version')):installError;
  install.title=why;
  if(detail)wrap.append(el('small','sub home-state',why));
 }
 pair.append(install);wrap.prepend(pair);return wrap;
}
function siteIcon(a,detail=false){
 const control=btn('',()=>external(a),detail?'site-icon plinth':'site-icon');
 control.disabled=offline;
 control.setAttribute('aria-label',L('Открыть сайт ','Open website for ')+a.name);
 const icon=badge(a);
 if(detail&&icon.tagName==='IMG'){
  const reflection=icon.cloneNode();reflection.className='halo';control.append(reflection);
 }
 control.append(icon);
 return control;
}
function row(a){
 const item=el('article','row'),info=link('',productHref(a),'rowinfo'),label=el('div','text');
 label.append(el('strong','',a.name),el('span','sub',tagline(a)));
 info.title=a.name;info.append(label);
 const icon=link('',productHref(a),'site-icon');icon.setAttribute('aria-label',L('Подробнее о ','Details for ')+a.name);icon.append(badge(a));
 item.append(icon,info,action(a));
 return item
}
function section(title,rows,container=screen){
 rows=rows.filter(Boolean);if(!rows.length)return;
 const s=el('section','shelf'),list=el('div','rows');
 if(title){
  const h=el('h2','',title);
  if(title===tabs.games||title===quickTitle)h.append(objectArt(title===tabs.games?'pad':'tools'));
  s.append(h);
 }
 list.append(...rows.map(row));s.append(list);container.append(s)
}
function runnable(){
 return [board,...Object.keys(config.screens||{})].map(by).filter(a=>a&&inside(a)&&a.id!==diagrams);
}
// Decorative objects use only local shapes and catalog icons. Never focusable.
function objectArt(kind){
 const scene=el('span','object-art '+kind);
 scene.setAttribute('aria-hidden','true');
 if(kind==='pad'){
  scene.innerHTML=`<svg viewBox="0 0 220 144" fill="none">
   <defs>
    <linearGradient id="pad-shell" x2=".28" y2="1"><stop stop-color="#fff"/><stop offset=".48" stop-color="#f6f7ff"/><stop offset=".84" stop-color="#dadfff"/><stop offset="1" stop-color="#a4a8ee"/></linearGradient>
    <linearGradient id="pad-edge" x2=".1" y2="1"><stop stop-color="#7876ce"/><stop offset=".76" stop-color="#414197"/><stop offset="1" stop-color="#7c75cc"/></linearGradient>
    <radialGradient id="pad-stick" cx=".35" cy=".2" r=".82"><stop stop-color="#565883"/><stop offset=".8" stop-color="#282947"/><stop offset="1" stop-color="#14152e"/></radialGradient>
    <path id="pad-body" d="M37 46Q44 20 68 23L86 27H134L152 23Q176 20 183 46Q198 86 197 109C196 132 177 133 165 119L142 92Q110 85 78 92L55 119C43 133 24 132 23 109Q22 86 37 46Z"/>
    <g id="pad-thumb"><circle cy="3" r="15" fill="#121642"/><circle r="15" fill="#636799"/><circle r="13.8" fill="url(#pad-stick)"/><circle r="10.6" stroke="#8286aa" stroke-opacity=".48"/></g>
    <g id="pad-key"><circle cy="1.7" r="6.6" fill="#353469"/><circle r="6" fill="currentColor"/><path d="M-4 0Q-3-5 2-4" stroke="white" opacity=".8" stroke-linecap="round"/></g>
   </defs>
   <g transform="rotate(-12 110 75)">
    <path d="M44 32Q45 13 73 18L83 31M137 31L147 18Q175 13 176 32" fill="#212246"/>
    <use href="#pad-body" y="6" fill="url(#pad-edge)"/>
    <use href="#pad-body" fill="url(#pad-shell)" stroke="#fff" stroke-width="1.5"/>
    <path d="M78 26Q84 47 93 47H127Q136 47 142 26" fill="#b9bbf0" stroke="#cecffe"/>
    <path d="M81 26Q86 44 94 44H126Q134 44 139 26" fill="#dedfff"/>
    <rect x="100" y="49" width="20" height="3" rx="1.5" fill="#7460ff"/>
    <path d="M55 39H65V49H75V59H65V69H55V59H45V49H55Z" fill="url(#pad-stick)" stroke="#24254b" stroke-width="2.5" stroke-linejoin="round"/>
    <use href="#pad-thumb" x="86" y="76"/><use href="#pad-thumb" x="134" y="76"/>
    <use href="#pad-key" x="160" y="39" color="#ffbf27"/><use href="#pad-key" x="145" y="54" color="#3787ff"/>
    <use href="#pad-key" x="175" y="54" color="#ff476b"/><use href="#pad-key" x="160" y="69" color="#12d9a8"/>
    <path d="M106 68H114M106 72H114" stroke="#797ab0" stroke-width="2" stroke-linecap="round"/>
   </g>
   <path d="M27 6L33 17 45 18 36 27 38 39 27 33 16 39 18 27 9 18 21 17Z" fill="#ffb01c" stroke="#ffc53f" stroke-linejoin="round" stroke-width="5"/>
   <path d="M16 20L23 19 27 11" stroke="#fff4b1" stroke-width="3" stroke-linecap="round"/>
   <path d="M200 86Q203 98 213 99Q203 101 200 112Q198 101 187 99Q198 98 200 86Z" fill="#fe6fa8"/>
  </svg>`.replace(/>\s+</g,'><');
 }else if(kind==='lens'){
  const grid=el('span','lens-grid');
  for(const name of ['Telegram','YouTube','GitHub','ChatGPT']){
   const a=items.find(r=>r.name===name&&config.brands.includes(r.id));
   if(a)grid.append(badge(a,''));
  }
  scene.append(grid,el('i','loupe'));
 }else if(kind==='folder'){
  scene.append(el('i','paper'),el('i','paper'),el('i','cover'));
 }else if(kind==='tools'){
  scene.append(el('i','ruler'),el('i','pencil'));
 }
 return scene;
}
function illustratedTitle(title,kind){
 const head=el('div','illustrated');
 head.append(el('h1','',title),objectArt(kind));
 screen.append(head);
}
function quickLaunch(){
 illustratedTitle(quickTitle,'tools');
 section('',runnable());
}
function storefront(){
 const banner=el('section','storefront'),title=el('h1','',L('Приложения','Web apps'));
 title.append(el('span','',L('и игры','and games')));
 banner.append(title);
 banner.insertAdjacentHTML('beforeend',`<div class="art" aria-hidden="true">
<div class="phone"><div class="screen">
<svg class="waves" viewBox="0 0 300 500" preserveAspectRatio="none">
<defs><linearGradient id="ocean" x2=".8" y2="1"><stop stop-color="#aacfff"/><stop offset=".42" stop-color="#2486ff"/><stop offset="1" stop-color="#d8fbff"/></linearGradient>
<linearGradient id="deep" x2=".55" y2=".75"><stop stop-color="#dcffff"/><stop offset=".28" stop-color="#4caaff"/><stop offset=".67" stop-color="#1241fa"/><stop offset="1" stop-color="#0e25a2"/></linearGradient></defs>
<path fill="url(#ocean)" d="M0 0H300V500H0Z"/><path fill="url(#deep)" d="M0 0Q28 203 300 120V500H0Z"/><path fill="url(#ocean)" d="M0 89Q83 257 300 144V500H0Z"/><path fill="url(#deep)" d="M0 270Q122 299 300 179V500H0Z"/></svg>
<div class="status">9:41<i></i><svg viewBox="0 0 60 14"><path fill="currentColor" stroke="none" d="M0 13V9h3v4H0m5 0V6h3v7H5m5 0V3h3v10h-3m5 0V0h3v13h-3M21 5q8-8 16 0l-2 2q-6-6-12 0zm3 3q5-5 10 0l-2 2q-3-3-6 0zm3 3q2-2 4 0l-2 3Z"/><rect x="41" y="2" width="17" height="10" rx="3"/><rect x="44" y="5" width="11" height="4" rx=".8" fill="currentColor"/></svg></div>
<div class="apps"></div></div></div></div>`);
 const art=banner.querySelector('.art'),grid=art.querySelector('.apps');
 const branded=items.filter(a=>config.brands.includes(a.id));
 const picks=['YouTube','Telegram','MAX','ChatGPT','2ГИС','TikTok','Photopea','GitHub','Chess.com','Wikipedia','Excalidraw','Desmos','Lichess'];
 const apps=[...new Set([...picks.map(name=>branded.find(a=>a.name===name)).filter(Boolean),...branded])];
 const floating=['sber','tbank','avito'].map((id,i)=>branded.find(a=>a.id===id)||apps[i]);
 if(apps.length<12)return;
 for(const app of apps.filter(a=>!floating.includes(a)).slice(0,16))grid.append(badge(app,''));
 floating.forEach((app,i)=>{const tile=el('div','float f'+(i+1));tile.append(badge(app,''));art.append(tile)});
 screen.append(banner);
}
function showOffers(container){
 for(const offer of config.offers||[]){
  const ad=link(L('Реклама · ','Ad · ')+offer.advertiser+' · '+offer.name+' · erid '+offer.erid,offer.url,'ad');
  ad.rel='sponsored noreferrer';ad.target='_blank';ad.onclick=()=>record('click',{id:offer.id});container.append(ad);
 }
}
function legacyHome(){
 if(!offline){storefront()}
 const find=link(L('Поиск приложений и игр','Search apps and games'),'#search','find glass');
 find.insertAdjacentHTML('afterbegin',svg('search'));
 if(!config.dynamic)find.append(el('span','catalog-count',String(items.length)));
 screen.append(find);
 const quick=runnable(),editors=quick.slice(0,3);
 const pick=(...names)=>names.map(n=>items.find(a=>a.name===n)).filter(Boolean);
 const messages=pick('MAX','Telegram','WhatsApp');
 const featuredClips=apple&&config.profiles?config.catalog:[];
 section('',[...messages,...featuredClips]);
 if(country!=='GLOBAL'&&!config.dynamic){
  const token=view,slot=el('div');screen.append(slot);
  audience(country).then(({rows,asOf})=>{
   if(token!==view)return;
   const regional=rows.filter(a=>!used.has(a.id)).slice(0,6);
   section(countryName(country),regional,slot);
   if(regional.length)sourceDate=asOf;
  }).catch(()=>{});
 }
 if(editors.length){
  section(quickTitle,editors);
  const shelf=screen.lastElementChild;
  shelf.classList.add('featured');
  const more=link(L('Все ','All ')+quick.length,'#launch','all-apps');
  more.insertAdjacentHTML('beforeend',svg('next'));
  shelf.querySelector('h2').append(more);
 }
 const selected=items.filter(a=>!messages.includes(a)&&!inside(a)&&modeFor(a)&&!canProfile(a)).slice(0,6);
 section(L('Приложения','Apps'),selected);
 const used=new Set([...editors,...selected,...messages,...featuredClips].map(a=>a.id));
 const block=(title,rows)=>{
  const fresh=rows.filter(a=>a&&!used.has(a.id));
  section(title,fresh);for(const a of fresh)used.add(a.id);
 };
 block(L('На каждый день','Everyday'),pick('Telegram','YouTube','ChatGPT','2ГИС','Wikipedia','GitHub'));
 block(tabs.games,pick('Chess.com','Lichess','Sudoku'));
 block(L('Банки и покупки','Banking & shopping'),['sber','tbank','vtb','alfa','avito','ozon'].map(by));
 if(!screen.querySelector('.row'))section('',items.slice(0,12));
 showOffers(screen);
}
const categoryHref=name=>'#category/'+encodeURIComponent(name);
function flag(code){return code==='GLOBAL'?'🌐':/^[A-Z]{2}$/.test(code)?String.fromCodePoint(...[...code].map(c=>127397+c.charCodeAt(0))):''}
function marketPicker(){
 const holder=el('div','home-country'),sel=el('select','country');
 sel.setAttribute('aria-label',L('Выбрать страну','Select country'));
 for(const code of ['GLOBAL',...(config.countries||[]).filter(c=>c!=='GLOBAL').sort((a,b)=>countryName(a).localeCompare(countryName(b),root.lang))])sel.add(new Option(flag(code)+' '+countryName(code),code));
 sel.value=country;sel.onchange=()=>{selectCountry(sel.value);render(true)};
 holder.append(sel);return holder;
}
function categoryBar(rows,active){
 const choices=el('div','chips home-chips');
 for(const name of ['Все',...new Set(rows.map(a=>a.category))]){
  const b=link(t(name),name==='Все'?'#home':categoryHref(name),'glass category-chip');
  b.setAttribute('aria-current',name===active?'page':'false');choices.append(b);
 }
 return choices;
}
function shelfWithMore(title,rows,count,target,container){
 if(!rows.length)return;
 section(title,rows,container);
 const shelf=container.lastElementChild,h=shelf.querySelector('h2');
 const more=link(L('Все ','All ')+count,target,'all-apps');more.insertAdjacentHTML('beforeend',svg('next'));h.append(more);
}
async function home(selected=null){
 if(!config.staticRankings){legacyHome();return}
 const token=view;
 if(!selected){storefront()}
 screen.append(marketPicker());
 const slot=el('div','home-catalog');screen.append(slot);
 try{
  const {rows,asOf}=await audience(country);
  if(token!==view)return;
  slot.append(categoryBar(rows,selected||'Все'));
  if(selected){
   const displayed=selected==='Все'?rows:rows.filter(a=>a.category===selected);
   const title=el('h1','category-heading',t(selected));title.append(el('span','sub',' · '+displayed.length));slot.append(title);
   if(selected==='Игры'){
    const sections=gameSectionsFor(displayed);
    if(sections.length){
     const sub=el('div','chips home-chips');for(const [name,id] of sections)sub.append(link(t(name),'#games/'+id,'glass category-chip'));slot.append(sub);
    }
    for(const [name,,select] of sections)section(t(name),select(displayed),slot);
    section('',displayed.filter(a=>!a.subcategory),slot);
   }else section('',displayed,slot);
   if(!displayed.length)slot.append(el('p','sub',L('Нет приложений в этом рейтинге','No apps in this ranking')));
  }else{
   shelfWithMore(L('Все','All'),rows.slice(0,10),rows.length,categoryHref('Все'),slot);
   for(const name of new Set(rows.map(a=>a.category))){
    const group=rows.filter(a=>a.category===name);
    shelfWithMore(t(name),name==='Игры'?gameShelf(group):group.slice(0,5),group.length,categoryHref(name),slot);
   }
  }
  if(asOf)sourceDate=asOf;
  showOffers(slot);
 }catch{if(token===view)slot.append(btn(L('Повторить','Try again'),()=>render(),'glass action'))}
}
const audiences=new Map();
async function audience(code){
 if(code==='GLOBAL'&&!config.staticRankings)return {rows:withWorldwideApps(items,items,code),ranks:new Map()};
 if(!audiences.has(code)){
  const path=config.staticRankings?'/rankings/'+code+'.json?fresh='+Date.now():'/api/v1/rankings/'+code;
  const pending=request(path,{cache:'no-store'}).catch(err=>{audiences.delete(code);throw err});
  audiences.set(code,pending);
 }
 const {entries,asOf}=await audiences.get(code);
 const current=new Map(items.map(a=>[a.id,a]));
 const ranks=new Map(entries),rows=entries.map(([id])=>current.get(id)).filter(Boolean);
 if(code==='GLOBAL')rows.push(...items.filter(a=>!ranks.has(a.id)));
 return {rows:withWorldwideApps(rows,items,code),asOf,ranks};
}
const regionNames=new Map();
function countryName(code){
 if(code==='GLOBAL')return L('Все страны','All countries');
 const lang=root.lang;
 if(typeof Intl.DisplayNames!=='function')return code;
 if(!regionNames.has(lang))regionNames.set(lang,new Intl.DisplayNames([lang],{type:'region'}));
 return regionNames.get(lang).of(code)||code;
}
function attribution(date){
 const note=el('small','source sub');
 note.append(L('По данным ','Source · '),link('NetAPI','https://netapi.com/'),' · ',
  link('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/'),...(date?[' · ']:[]),
  ...(date?[new Date(date+'T00:00:00Z').toLocaleDateString(root.lang,{timeZone:'UTC'})]:[]));
 return note;
}
function browse(games,token,retained,arcadeOnly=''){
 illustratedTitle(games?tabs.games:tabs.search,games?'pad':'lens');
 const input=el('input');input.type='search';input.maxLength=80;
 input.placeholder=L('Название, категория или сайт','Name, category or site');input.ariaLabel=input.placeholder;
 input.value=retained??(games?'':query);
 const filter=el('div','filters'),results=el('div'),choices=el('div','chips'),market=el('div','market');
 const status=el('span','sub');status.setAttribute('role','status');
 filter.append(input);screen.append(filter);if(!arcadeOnly)screen.append(market);screen.append(choices,results);
 if(games&&gameSectionsFor(items).length){
  for(const [label,isArcade] of [[t('Все'),''],...gameSectionsFor(items).map(([name,id])=>[t(name),id])]){
   const b=btn(label,()=>{location.hash=isArcade?'games/'+isArcade:'games'},'glass');
   b.setAttribute('aria-pressed',String(isArcade===arcadeOnly));choices.append(b);
  }
 }
 let cat=games?'Игры':category,sequence=0;
 const sel=el('select','country');
 sel.setAttribute('aria-label',L('Страна или регион','Country or region'));
 function setRegions(codes){
  const sorted=codes.filter(c=>c!=='GLOBAL').map(c=>[c,countryName(c)])
   .sort((a,b)=>a[1].localeCompare(b[1],root.lang));
  sel.replaceChildren(new Option(countryName('GLOBAL'),'GLOBAL'));
  for(const [code,label] of sorted)sel.add(new Option(label,code));
  sel.value=country;
  const holder=el('div','market-select glass');
  holder.insertAdjacentHTML('afterbegin',svg('globe'));
  holder.append(sel);market.append(holder,status);
 }
 function chips(scope){
  if(games)return;
  choices.replaceChildren();
  const categories=new Set(scope.map(a=>a.category));
  if(cat!=='Все')categories.add(cat);
  for(const name of ['Все',...new Set(items.map(a=>a.category))]){
   if(name!=='Все'&&!categories.has(name))continue;
   const b=btn(t(name),()=>{
    category=cat=name;
    for(const chip of choices.children)chip.setAttribute('aria-pressed',String(chip===b));
    update();
   },'glass');
   b.setAttribute('aria-pressed',String(name===cat));choices.append(b);
  }
  const active=choices.querySelector('[aria-pressed=true]');
  if(active)choices.scrollLeft=Math.max(0,active.offsetLeft-choices.offsetLeft-20);
 }
 let displayedRegion;
 async function update(cursor=''){
  const n=++sequence,q=input.value;if(!games)query=q;
  let rows,next,asOf;
  try{
   if(games&&arcadeOnly){
    rows=lookup(gameSections.find(([,id])=>id===arcadeOnly)[2](items),q,'Игры');
   }else if(config.dynamic){
    const data=await request('/api/v1/apps?'+new URLSearchParams({country,sort:'popular',category:cat==='Все'?'':cat,q,cursor,lang:en?'en':'ru',limit:40}));
    rows=data.apps;next=data.cursor;
    if(!choices.childElementCount)chips(items);
   }else{
    if(country!==displayedRegion){
     displayedRegion=undefined;results.replaceChildren();if(!games)choices.replaceChildren();status.textContent=L('Загрузка…','Loading…');
    }
    const data=await audience(country);
    if(n!==sequence||token!==view)return;
    if(displayedRegion!==country){chips(data.rows);displayedRegion=country}
    rows=lookup(data.rows,q,cat);asOf=data.asOf;
   }
  }catch{
   if(n!==sequence||token!==view)return;
   status.textContent='';
   results.replaceChildren(btn(L('Повторить','Try again'),()=>update(),'glass action'));
   return;
  }
  if(n!==sequence||token!==view)return;
  if(!cursor)results.replaceChildren();
  if(!config.dynamic)status.textContent=(country==='GLOBAL'||retroGames(rows).length||rows.some(a=>a.globalAvailability===true)?L('Найдено','Results'):L('Популярные','Popular'))+' · '+rows.length;
  if(asOf)sourceDate=asOf;
  section('',rows,results);
  if(!rows.length&&!cursor){
   results.append(el('p','sub',L('Ничего не найдено','No results')));
   if(!arcadeOnly&&(country!=='GLOBAL'||(!games&&cat!=='Все')))results.append(btn(L('Искать во всём каталоге','Search all apps'),()=>{
    selectCountry('GLOBAL');sel.value='GLOBAL';
    if(!games){category=cat='Все';displayedRegion=undefined;render(true)}
    else{category='Все';query=q;location.hash='search'}
   },'plain'));
  }
  if(next)results.append(btn(L('Ещё','More'),e=>{e.currentTarget.remove();update(next)},'glass action'));
 }
 if(!arcadeOnly){
  if(config.dynamic)request('/api/v1/regions').then(data=>setRegions(data.regions)).catch(()=>{});
  else if(config.countries?.length)setRegions(config.countries);
 }
 sel.onchange=()=>{selectCountry(sel.value);render(true)};
 let delay;
 input.oninput=()=>{clearTimeout(delay);if(config.dynamic)delay=setTimeout(update,230);else update()};
 update();
 if(retained===undefined&&!games&&!query)input.focus({preventScroll:true});
}
let iconCreditsPromise;
function loadIconCredits(){
 if(config.iconCredits)return Promise.resolve(config.iconCredits);
 if(!config.hasIconCredits)return Promise.resolve({});
 iconCreditsPromise??=request('/icon-credits.json?v='+encodeURIComponent(config.iconVersion||'')).catch(err=>{iconCreditsPromise=undefined;throw err});
 return iconCreditsPromise;
}
function product(a){
 document.title=scopedId?a.name:a.name+' · NoStore';
 const back=btn(L('Назад','Back'),()=>{if(history.state?.from||(scopedId&&document.referrer.startsWith(location.origin+'/')))history.back();else location.assign('/#home')},'back');
 back.insertAdjacentHTML('afterbegin',svg('back'));
 const bar=el('div','bar');bar.append(back,favorite(a));screen.append(bar);
 const top=el('section','product'),info=el('div','meta');
 const control=action(a,true),reason=control.querySelector('.home-state');
 info.append(el('h1','',a.name),el('p','sub',host(a)));
 top.append(siteIcon(a,true),info,control);screen.append(top);
 if(reason)screen.append(reason);
 const desc=copy[a.name]?.[en?3:2]||config.screens?.[a.id]?.[+en]||((!en||a.subcategory)&&a.description);
 const description=el('p','description',desc||a.provider||tagline(a));screen.append(description);
 const showCredit=credit=>{
  if(!credit||!description.isConnected)return;
  const note=el('small','sub',L('Иконка: ','Icon: ')+credit.author+' · ');
  for(const [text,url] of [[L('Источник','Source'),credit.source],[L('Оригинал','Original'),credit.original],[credit.license,credit.licenseUrl]]){
   if(!url){if(text)note.append(document.createTextNode(text+' · '));continue;}
   const anchor=link(text,url);anchor.target='_blank';anchor.rel='noopener noreferrer';note.append(anchor,document.createTextNode(' · '));
  }
  note.append(document.createTextNode(credit.version));
  description.after(note);
 };
 loadIconCredits().then(credits=>showCredit(credits[a.id])).catch(()=>{});
 if(config.staticRankings)productEvidence(a,description,view,!!(desc||a.provider));
 if(a.provider&&!en&&desc)screen.append(el('small','sub',a.provider));
 if(a.modernGame)screen.append(el('p','sub',gameCompatibility(a.gameMobile)));
 if(a.category==='Банки')screen.append(el('p','sub',L('Перед входом проверьте адрес банка в браузере.','Check the bank domain in your browser before signing in.')));
 if(a.category==='Хостинги')screen.append(el('p','sub',L('Перед входом проверьте официальный адрес в браузере.','Check the official domain in your browser before signing in.')));
 section(L('Похожие приложения','Related apps'),items.filter(r=>r.category===a.category&&r.id!==a.id).slice(0,3));
}
async function productEvidence(a,description,token,curated){
 const code=country,rankBox=el('div','product-rank');description.before(rankBox);
 try{
  const {rows,ranks,asOf}=await audience(code);
  if(token!==view)return;
  const rank=ranks.get(a.id);
  if(rank!==undefined&&code!=='GLOBAL'){
   rankBox.append(el('strong','','№ '+rank),el('span','sub',L('в рейтинге ','in ranking for ')+countryName(code)));
   const list=rows.filter(r=>r.category===a.category&&ranks.has(r.id)),position=list.findIndex(r=>r.id===a.id);
   if(position>=0)rankBox.append(el('span','sub',' · № '+(position+1)+' '+L('в категории ','in category ')+t(a.category)));
   if(asOf)rankBox.append(attribution(asOf));
  }else rankBox.append(el('span','sub',code==='GLOBAL'?L('Выберите страну для позиции в рейтинге','Choose a country for its ranking'):L('Нет позиции в рейтинге страны','Not ranked in this country')));
 }catch{rankBox.remove()}
 if(token!==view)return;
 if(!config.mediaVersion){description.after(el('p','sub',L('Скриншот пока недоступен','Screenshot not yet available')));return}
 try{
  const data=await request('/media/'+a.id+'.json?v='+config.mediaVersion,{cache:'no-store'});
  if(token!==view||data.id!==a.id||data.url!==a.url)return;
  if(!curated&&typeof data.description==='string'&&data.description)description.textContent=data.description;
  if(!data.screenshot||!/^\d{4}-\d{2}-\d{2}T/.test(data.capturedAt))return;
  const section=el('section','preview-shot'),heading=el('h2','',L('Предпросмотр','Preview'));
  const anchor=link('',a.url,'preview-link'),img=el('img');anchor.rel='noopener noreferrer';anchor.target='_blank';
  img.src='/media/shots/'+a.id+'.jpg?v='+data.screenshot;img.alt=L('Скриншот сайта ','Website screenshot of ')+a.name;img.loading='lazy';
  img.onerror=()=>section.remove();anchor.append(img);
  section.append(heading,anchor,el('small','sub',L('Снимок от ','Captured ')+new Date(data.capturedAt).toLocaleString(root.lang)));
  description.after(section);
 }catch{}
}
async function external(a){
 const token=view;if(await valid(a)){if(token===view){metric('site');location.assign(a.url)}}else toast(unavailable)
}

function shareTest(){
 screen.append(el('h1','',L('Проверка Web Share','Web Share test')));
 screen.append(el('p','description',L('Проверка системного меню. Отправлять ссылку не требуется.','System menu test. No need to send a link.')));
 const report=el('p','description');report.setAttribute('role','status');
 const diag=el('div','options');screen.append(diag,report);
 for(const id of ['web-9a9d50ec86','web-873756fbe9']){
  const a=by(id);if(!a||!inside(a))continue;
  const data={title:a.name,url:location.origin+'/run/'+id+'/'};
  const b=btn(a.name,async()=>{
   try{
    if(!navigator.share||(navigator.canShare&&!navigator.canShare(data)))throw Error('Unsupported');
    metric('share-test');b.disabled=true;report.textContent=a.name;
    await navigator.share(data);
    metric('share-returned');report.textContent=L('Меню закрыто. Создание ярлыка не подтверждено.','Sheet closed. No shortcut confirmed.');
   }catch(e){
    const cancel=e.name==='AbortError';metric(cancel?'share-cancelled':'share-unavailable');
    report.textContent=cancel?L('Отменено','Cancelled'):L('Web Share недоступен','Web Share unavailable');
   }finally{b.disabled=false;b.focus()}
  },'plain');
  diag.append(b);
 }
}
async function render(translate=false){
 const retained=translate?screen.querySelector('.filters input')?.value:undefined;
 const token=++view;
 screen.replaceChildren();document.title='NoStore';androidFlow?.control(offline);
 const [page,id]=scopedId?['app',scopedId]:location.hash.slice(1).split('/');
 qrButton.hidden=!!page&&page!=='home';
 screen.className=page==='app'?'detail':'';
 nav.querySelectorAll('a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+(page==='category'?'home':page||'home')?'page':'false'));
 if(offline){
  screen.append(el('h1','',L('Без сети','Offline')));
  section('',items);screen.append(btn(L('Повторить','Try again'),()=>init(false),'glass action'));
 }else if(page==='test-share')shareTest();
 else if(page==='app'){
  let a=by(id);
  if(!a&&config.dynamic&&/^[a-z0-9-]+$/.test(id))try{a=await request('/api/v1/apps/'+id)}catch{}
  if(token!==view)return;
  if(a)product(a);else screen.append(el('p','',unavailable));
 }else if(page==='category'){try{await home(decodeURIComponent(id||'Все'))}catch{await home()}}
 else if(page==='launch')quickLaunch();
 else if(page==='mine')await library(token);
 else if(page==='search'||page==='games')browse(page==='games',token,retained,page==='games'&&gameSections.some(([,key])=>key===id)?id:'');
 else await home();
 if(!reduce.matches&&!screen.querySelector('install')&&screen.animate)screen.animate([{opacity:.42,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:245,easing:'ease-out'});
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(scopedId||!a||e.defaultPrevented||e.metaKey||e.ctrlKey)return;
 e.preventDefault();history.replaceState({...history.state,scroll:scrollY},'');
 history.pushState({from:location.hash||'#home'},'',a.hash);scrollTo(0,0);render();
});
history.scrollRestoration='manual';
addEventListener('popstate',async()=>{if(config){await render();scrollTo(0,history.state?.scroll||0)}});
let initializing=null,lastRefresh=0;
function init(first){
 if(initializing)return initializing;
 initializing=refreshCatalog(first).finally(()=>{lastRefresh=Date.now();initializing=null});return initializing;
}
async function refreshCatalog(first){
 try{downloaded=!!await caches.match(entry,{cacheName:pack})}catch{}
 try{
  config=await loadCatalog();if(config.offline)throw Error('offline');offline=!navigator.onLine;
  audiences.clear();
  if(!config.dynamic&&country!=='GLOBAL'&&!config.countries?.includes(country)){country='GLOBAL';refreshLanguage('en')}
  items=[...config.catalog,...config.directory];
  clipApps=new Map((config.dynamic?config.catalog:items).map(a=>[a.id,a]));
  for(const a of items)a.localized=t(a.category);
  const shop=new URLSearchParams(location.search).get('s');
  if(Object.hasOwn(config.stores,shop)){store=shop;if(first)record('visit')}
  if(config.dynamic){
   try{const r=await request('/api/v1/apps?limit=60&country='+encodeURIComponent(country));items=r.apps}catch{}
  }
 }catch(error){
  console.error('NoStore catalog initialization failed',error);
  config={brands:[board],studio:downloaded};offline=true;
  items=downloaded?[{id:board,name:'Excalidraw',url:'https://excalidraw.com/',category:'Инструменты'}]:[];
 }
 render(!first);
}
function resume(){
 if(document.visibilityState!=='visible')return;
 swRegistration?.update().catch(()=>{});
 if(document.querySelector('dialog[open]'))return;
 if(shellChanged){location.reload();return}
 if(Date.now()-lastRefresh>15000||offline)init(false);
}
addEventListener('online',resume);
addEventListener('pageshow',e=>{if(e.persisted)resume()});
document.addEventListener('visibilitychange',resume);
init(true);


