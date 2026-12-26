// Проверяем конкретную пару URL. Не вызываем install() для самой витрины.
export function targetFor(app, config, origin) {
 if(config.dynamic)return null;
 if(/^web-[0-9a-f]{10}$/.test(app.id)&&Object.hasOwn(config.screens||{},app.id)){
  const root=origin+'/run/'+app.id+'/';
  return {manifest:root+'manifest.webmanifest',manifestId:root};
 }
 if(app.id==='web-85794320b9'&&config.studio)
  return {manifest:origin+'/studio/manifest.webmanifest',manifestId:origin+'/studio/board'};
 if(!Object.hasOwn(config.install||{},app.id))return null;
 try{
  const {manifest,manifestId}=config.install[app.id];
  const site=new URL(app.url);
  if(site.protocol!=='https:'||site.username||site.password)return null;
  for(const value of [manifest,manifestId]){
   const u=new URL(value);
   if(!value||u.origin!==site.origin||u.username||u.password||u.hash)return null;
  }

  return {manifest,manifestId};
 }catch{return null}
}

function permitted(target,win){
 if(!target||!win.isSecureContext||win.top!==win)return false;
 const policy=win.document.permissionsPolicy||win.document.featurePolicy;
 const feature='web-app-installation';
 if(policy?.features?.().includes(feature)&&!policy.allowsFeature(feature))return false;
 return true;
}

export function canRequest(target,win){
 return permitted(target,win)&&typeof win.navigator.install==='function';
}

// У элемента браузера нет промежуточного запроса разрешения на установку другого приложения.
export function installMode(target,win){
 if(!permitted(target,win))return null;
 if(canRequest(target,win))return 'api';
 const proto=win.HTMLInstallElement?.prototype;
 if(proto&&'manifest' in proto&&'manifestId' in proto)return 'element';
 return null;
}

export async function requestInstall(nav,target){
 if(!target||typeof nav.install!=='function')return 'unavailable';
 try{
  // Вызов должен остаться в обработчике жеста, до любого await.
  const result=nav.install(target);
  if(typeof result?.then!=='function')return 'unavailable';
  const reply=await result;
  if(Object.prototype.toString.call(reply)!=='[object Object]')return 'unknown';
  if(Object.keys(reply).length&&reply.manifestId!==target.manifestId)return 'unknown';
  return 'install-or-open';
 }catch(e){return e?.name==='AbortError'?'cancelled':e?.name==='NotAllowedError'?'denied':'unavailable'}
}

// Только локальные агрегаты, без URL, ID приложения, пользователя или точки.
export function metric(kind){
 try{
  const key='nostore.metrics.v1.'+kind;
  localStorage.setItem(key,String((Number(localStorage.getItem(key))||0)+1));
 }catch{}
}

// Detection is only a UI hint; installation always depends on real browser capability.
export function platformFor(nav={}){
 const ua=nav.userAgent||'',platform=nav.platform||'',hint=nav.userAgentData?.platform||'';
 if(/iPhone|iPad|iPod/.test(ua)||(platform==='MacIntel'&&nav.maxTouchPoints>1))return 'ios';
 if(/Android/i.test(ua)||hint==='Android')return 'android';
 if(/CrOS/.test(ua)||hint==='Chrome OS')return 'chromeos';
 if(/Windows/i.test(ua+' '+platform+' '+hint))return 'windows';
 if(/Mac/i.test(ua+' '+platform+' '+hint))return 'macos';
 if(/Linux/i.test(ua+' '+platform+' '+hint))return 'linux';
 return 'unknown';
}
export function androidLaunchTarget(app,config,origin,product){
 if(config.dynamic||!app||!/^[a-z0-9-]{1,60}$/.test(app.id))return null;
 const own=targetFor(app,config,origin);
 if(own&&own.manifest.startsWith(origin+'/')&&product?.startsWith('/'))return {...own,path:product};
 if(!config.launchers)return null;
 const path='/launch/'+app.id+'/';
 return {path,manifest:origin+path+'manifest.webmanifest',manifestId:origin+path};
}
export function androidInstallPlan({android,offline,approved,inside,scoped,prompt,api,launchers}){
 if(!android||offline||!approved)return null;
 if(scoped&&inside&&prompt)return 'prompt';
 if(api)return api;
 if(scoped)return 'android-local';
 return inside||launchers?'android-direct':null;
}
export async function promptChoice(event){
 if(!event||typeof event.prompt!=='function')return 'unavailable';
 try{
  const result=await event.prompt();
  const choice=result||await event.userChoice;
  // Acceptance is not an installation receipt. Only appinstalled confirms.
  return choice?.outcome==='accepted'?'requested':choice?.outcome==='dismissed'?'cancelled':'unknown';
 }catch(e){return e?.name==='AbortError'?'cancelled':'unavailable'}
}

// A prompt belongs to the active document, not a catalog item. Never reuse a
// saved store prompt for an app. Manifest-switch promotion is experimental;
// require a fresh real event within the original gesture, otherwise hand off
// to the selected app's own installable page. No iframe or synthetic prompts.
export function createManifestSwitch(win,timeout=3000){
 let active=null;
 return {
  get active(){return !!active},
  begin(target,previous){
   if(active)return Promise.resolve('busy');
   const link=win.document.querySelector('link[rel=manifest]');
   if(!previous?.isTrusted||!previous.platforms?.includes('web')||!link||!target||!win.isSecureContext||win.top!==win||!win.navigator.userActivation?.isActive||!('BeforeInstallPromptEvent' in win||'onbeforeinstallprompt' in win))return Promise.resolve('fallback');
   const root=win.location.origin,original=win.location.href,old=link.href,state=win.history.state;
   if(!target.manifest.startsWith(root+'/')||!target.path.startsWith('/')||target.path.startsWith('//')||old===target.manifest)return Promise.resolve('fallback');
   return new Promise(resolve=>{
    const job={manifest:target.manifest,previous,offered:false,confirmed:false};
    const finish=result=>{
     if(active!==job)return;
     clearTimeout(job.timer);active=null;
     link.href=old;
     if(win.location.pathname===new URL(target.path,root).pathname)win.history.replaceState(state,'',original);
     resolve(job.confirmed?'confirmed':result);
    };
    job.finish=finish;active=job;
    try{
     win.history.replaceState(state,'',target.path+win.location.hash);
     link.href=target.manifest;
     job.timer=setTimeout(()=>finish('fallback'),timeout);
    }catch{finish('fallback')}
   });
  },
  receive(event){
   const job=active;if(!job)return false;
   event.preventDefault();
   if(job.offered||event===job.previous||!event.isTrusted||!event.platforms?.includes('web')||!win.navigator.userActivation?.isActive||win.document.querySelector('link[rel=manifest]')?.href!==job.manifest)return true;
   job.offered=true;clearTimeout(job.timer);
   promptChoice(event).then(result=>job.finish(result==='unavailable'||result==='unknown'?'fallback':result));
   return true;
  },
  installed(){if(active?.offered){active.confirmed=true;return true}return false},
  cancel(){active?.finish('cancelled')}
 };
}
const companionKey='nostore.android.companion.v1';
let volatileCompanion='';
export function companionState(storage){try{return (storage||globalThis.localStorage)?.getItem(companionKey)||volatileCompanion}catch{return volatileCompanion}}
export function setCompanionState(value,storage){volatileCompanion=value;try{(storage||globalThis.localStorage)?.setItem(companionKey,value)}catch{}}
export function offerCompanion(){if(!companionState())setCompanionState('pending')}
export function createAndroidFlow(win,{scopedId,L,t,toast,refresh,btn,el}){
 const doc=win.document,sw=createManifestSwitch(win);
 const standalone=()=>win.matchMedia('(display-mode: standalone)').matches||win.matchMedia('(display-mode: fullscreen)').matches;
 let current=null,busy=false,confirmed=false,storeRequested=false;
 if(!scopedId&&standalone())setCompanionState('confirmed');
 if(!scopedId){
  const url=new URL(win.location.href);
  if(url.searchParams.get('companion')==='1'){
   if(companionState()!=='confirmed')setCompanionState('pending');
   url.searchParams.delete('companion');win.history.replaceState(win.history.state,'',url.href);
  }
 }
 const info=()=>toast(L('В меню браузера выберите «Установить приложение» или «На главный экран».','Use the browser menu: Install app or Add to Home Screen.'));
 const offer=()=>{if(!standalone()||scopedId)offerCompanion();refresh()};
 if(win.top===win){
  win.addEventListener('beforeinstallprompt',event=>{
   if(typeof event.prompt!=='function'||standalone())return;
   if(sw.receive(event))return;
   if(!event.isTrusted)return;
   event.preventDefault();current=event;refresh();
  });
  win.addEventListener('appinstalled',event=>{
   if(!event.isTrusted||sw.installed())return;
   if(!scopedId&&!storeRequested)return;
   confirmed=true;current=null;storeRequested=false;
   if(scopedId)offerCompanion();else setCompanionState('confirmed');
   toast(L('Установка подтверждена браузером','Installation confirmed by browser'));refresh();
  });
  win.addEventListener('popstate',()=>sw.cancel());
 }
 async function prompt(button){
  if(busy||!current){info();return}
  const event=current;current=null;busy=true;storeRequested=!scopedId;
  const result=await requestCurrentPrompt(event,button,L);busy=false;
  if(result!=='requested')storeRequested=false;
  if(!confirmed)toast(result==='requested'?L('Установка запрошена в браузере','Browser installation requested'):result==='cancelled'?L('Отменено','Cancelled'):L('Установка недоступна','Installation unavailable'));
  if(scopedId&&result==='requested')offer();else refresh();
 }
 async function direct(target,button){
  if(busy)return;
  if(!target){info();return}
  if(standalone()){win.open(target.path,'_blank','noopener');return}
  const previous=current;busy=true;current=null;storeRequested=false;button.disabled=true;
  button.textContent=L('Установка…','Installing…');
  const result=await sw.begin(target,previous);busy=false;metric('android-direct-'+result);
  if(result==='fallback'){win.location.assign(target.path);return}
  if(result==='requested'||result==='confirmed'){offer();toast(companionState()==='pending'?L('Добавьте также NoStore','Add NoStore as well'):L('Установка запрошена в браузере','Browser installation requested'))}
  else{toast(L('Отменено','Cancelled'));refresh()}
 }
 function control(offline){
  doc.getElementById('android-companion')?.remove();
  if(offline||(!scopedId&&standalone()))return;
  const pending=companionState()==='pending';
  if(!pending||(!scopedId&&confirmed))return;
  const bar=el('div','android-companion');bar.id='android-companion';
  const button=btn(L('Установить NoStore','Install NoStore'),()=>{
   if(scopedId){win.location.assign('/?companion=1#home');return}
   if(current){prompt(button);return}
   const target={manifest:win.location.origin+'/manifest.webmanifest',manifestId:win.location.origin+'/'};
   if(canRequest(target,win)){requestInstall(win.navigator,target).then(result=>{if(result==='install-or-open'){setCompanionState('confirmed');refresh()}else info()});return}
   info();
  },'glass action store-install');button.disabled=busy;
  bar.append(button);
  if(pending)bar.append(btn(t('Закрыть'),()=>{setCompanionState('dismissed');refresh()},'plain'));
  doc.querySelector('#screen').before(bar);
 }
 return {get promptAvailable(){return !!current},get confirmed(){return confirmed},prompt,direct,offer,control};
}

export async function requestCurrentPrompt(prompt,button,L){
 button.disabled=true;button.textContent=L('Установка…','Installing…');
 metric('native-prompt-attempt');
 const result=await promptChoice(prompt);
 metric('native-prompt-'+result);
 return result;
}

