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
