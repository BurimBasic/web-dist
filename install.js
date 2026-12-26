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
export function androidInstallPlan({android,offline,approved,inside,scoped,prompt,api}){
 if(!android||offline||!approved)return null;
 if(scoped&&inside&&prompt)return 'prompt';
 if(api)return api;
 if(inside&&!scoped)return 'android-product';
 return 'android-guide';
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

export function openAndroidGuide(a,{scopedId,L,t,valid,toast,unavailable,el,btn,launchers}){
 const d=el('dialog','picker android-guide'),name=a?.name||'NoStore';
 d.setAttribute('aria-label',L('Установка на Android','Install on Android'));
 const h=el('h2','',name);d.append(h);
 const localPage=!a||scopedId===a.id;
 d.append(el('p','',localPage?L('Откройте меню браузера: «Установить приложение» или «На главный экран».','Use the browser menu: Install app or Add to Home Screen.'):L('Откройте официальный сайт, затем меню браузера: «Установить приложение» или «На главный экран».','Open the official website, then use the browser menu: Install app or Add to Home Screen.')));
 d.append(el('p','sub',L('Браузер может создать ярлык вместо приложения.','The browser may create a shortcut instead of an app.')));
 if(!localPage){
  const go=btn(L('Открыть страницу установки','Open installation page'),async()=>{
   if(!await valid(a)){toast(unavailable);return}
   d.close();metric('android-install-handoff');location.assign(a.url);
  },'glass action primary');
  if(launchers&&/^[a-z0-9-]{1,60}$/.test(a.id)){
   const launcher=el('a','glass action',L('Установить веб-ярлык NoStore','Install NoStore web launcher'));
   launcher.href='/launch/'+a.id+'/';launcher.target='_blank';launcher.rel='noopener noreferrer';
   d.append(launcher);
  }
  d.append(go);
 }
 d.append(btn(t('Закрыть'),()=>d.close(),'plain'));
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
}

export async function requestCurrentPrompt(prompt,button,L){
 button.disabled=true;button.textContent=L('Установка…','Installing…');
 metric('native-prompt-attempt');
 const result=await promptChoice(prompt);
 metric('native-prompt-'+result);
 return result;
}
