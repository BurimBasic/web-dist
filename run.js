import {en,pref} from './i18n.js';
import {metric} from './install.js';

const L=(ru,eng)=>en?eng:ru;
const {kind,source}=document.body.dataset;
const main=document.querySelector('main'),message=document.querySelector('#message');
const install=document.querySelector('#install');
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
document.documentElement.lang=en?'en':'ru';
document.documentElement.dataset.theme=pref('theme',matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
if(standalone&&!document.referrer.startsWith(location.origin+'/'))document.body.classList.add('standalone');
const back=document.querySelector('#back');
back.onclick=e=>{
 if(document.referrer.startsWith(location.origin+'/')&&history.length>1){
  e.preventDefault();history.back();
 }
};
function notify(text){
 message.textContent=text;message.hidden=false;
}
function el(tag,text=''){
 const e=document.createElement(tag);e.textContent=text;return e;
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('/web-dist/sw.js',{updateViaCache:'none'}).catch(()=>{});
if(!standalone&&window.top===window){
 // Запрос привязан к манифесту открытого документа, без подмены на NoStore.
 install.textContent=L('На экран Домой','Add to Home Screen');
 let invitation;
 addEventListener('beforeinstallprompt',event=>{
  if(typeof event.prompt!=='function')return;
  event.preventDefault();invitation=event;install.hidden=false;
 });
 addEventListener('appinstalled',()=>{
  metric('screen-confirmed');install.hidden=true;invitation=null;
 });
 install.onclick=async()=>{
  if(!invitation)return;
  const event=invitation;invitation=null;install.hidden=true;metric('screen-attempt');
  try{
   const result=await event.prompt();
   if((result||await event.userChoice)?.outcome==='dismissed')metric('screen-cancelled');
  }catch{notify(L('Установка недоступна','Installation unavailable'))}
 };
}
function embed(){
 const frame=el('iframe'),url=new URL(source);
 if(kind==='diagram')url.searchParams.set('lang',en?'en':'ru');
 frame.title=document.title;frame.referrerPolicy='no-referrer';
 frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-downloads allow-forms allow-popups');
 if(kind==='diagram')addEventListener('message',e=>{
  if(e.source!==frame.contentWindow||e.origin!==url.origin)return;
  let m;try{m=JSON.parse(e.data)}catch{return}
  if(m?.event==='init'){
   clearTimeout(slow);message.hidden=true;
   const xml=pref('diagram','<mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/></root></mxGraphModel>');
   frame.contentWindow.postMessage(JSON.stringify({action:'load',xml,autosave:1}),url.origin);
  }
  if(['save','autosave'].includes(m?.event)&&typeof m.xml==='string'){
   try{localStorage.setItem('diagram',m.xml)}catch{notify(L('Нет места для схемы','Storage full'));return}
   if(m.exit&&!standalone)back.click();
  }
  if(m?.event==='exit'&&!standalone)back.click();
 });
 const slow=setTimeout(()=>{
  if(kind==='diagram'){
   notify(L('Редактор не ответил. ','Editor did not respond. '));
   const site=el('a',L('Сайт','Site'));site.href='https://app.diagrams.net/';site.rel='noreferrer';message.append(site);
  }else notify(L('Проверьте соединение','Check your connection'));
 },kind==='diagram'?12000:20000);
 frame.onload=()=>{if(kind!=='diagram'){clearTimeout(slow);message.hidden=true}};
 frame.src=url.href;main.append(frame);
}
function reader(){
 const language=en?'en':'ru';
 const origin='https://'+(kind==='reader'?language+'.':'')+source+'.org';
 const prompt=L('Поиск','Search');
 const section=el('section'),form=el('form'),input=el('input'),submit=el('button',prompt);
 input.type='search';input.maxLength=120;input.placeholder=document.title;input.required=true;
 input.setAttribute('aria-label',prompt+' · '+document.title);
 form.append(input,submit);
 const logo=el('img');logo.src=document.querySelector('link[rel="apple-touch-icon"]').href;logo.alt='';
 const results=el('div');results.className='results';results.setAttribute('aria-live','polite');
 const samples={
  wikipedia:[['Космос','Space'],['Италия','Italy'],['Джаз','Jazz']],
  wiktionary:[['Мир','World'],['Книга','Book'],['Луна','Moon']],
  wikivoyage:[['Рим','Rome'],['Стамбул','Istanbul'],['Париж','Paris']],
  wikibooks:[['Python','Python'],['Математика','Mathematics'],['Шахматы','Chess']],
  'commons.wikimedia':[['Москва','Moscow'],['Альпы','Alps'],['Океан','Ocean']],
  'www.wikidata':[['Земля','Earth'],['Солнце','Sun'],['Марс','Mars']]
 };
 const chips=el('div');chips.className='samples';
 for(const labels of samples[source]){
  const btn=el('button',labels[+en]);
  btn.onclick=()=>{input.value=btn.textContent;form.requestSubmit()};
  chips.append(btn);
 }
 const credit=el('footer');
 const link=(text,href)=>{
  const a=el('a',text);a.href=href;a.rel='noopener noreferrer';return a;
 };
 credit.append(link(document.title,origin+'/'),' · ');
 if(kind==='media')credit.append(L('Авторы и лицензии на страницах файлов','Credits and licenses on file pages'));
 else credit.append(link(kind==='data'?'CC0':'CC BY-SA',kind==='data'?'https://creativecommons.org/publicdomain/zero/1.0/':'https://creativecommons.org/licenses/by-sa/4.0/'));
 section.append(logo,el('h1',document.title),form,chips,results,credit);main.append(section);
 let current;
 form.onsubmit=async e=>{
  e.preventDefault();const q=input.value.trim();if(!q)return;
  current?.abort();
  const controller=current=new AbortController(),timeout=setTimeout(()=>controller.abort(),12500);
  const params={format:'json',formatversion:2,origin:'*',uselang:language};
  if(kind==='data')Object.assign(params,{action:'wbsearchentities',language,search:q,limit:12});
  else{
   Object.assign(params,{action:'query',generator:'search',gsrsearch:q,gsrlimit:10});
   if(kind==='media')Object.assign(params,{gsrnamespace:6,prop:'imageinfo',iiprop:'url',iiurlwidth:360});
   else Object.assign(params,{prop:'extracts',explaintext:1,exintro:1,exlimit:10,exchars:460});
  }
  section.classList.add('active');input.blur();results.replaceChildren(el('p',L('Поиск…','Searching…')));
  try{
   const res=await fetch(origin+'/web-dist/w/api.php?'+new URLSearchParams(params),{
    credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal
   });
   if(!res.ok)throw Error();
   const data=await res.json();if(data.error)throw Error();
   if(current!==controller)return;
   const rows=kind==='data'?data.search:data.query?.pages||[];
   results.replaceChildren();
   for(const row of rows.sort((a,b)=>(a.index||0)-(b.index||0))){
    const title=kind==='data'?row.label||row.id:row.title;
    const dest=kind==='data'?origin+'/web-dist/wiki/'+encodeURIComponent(row.id):origin+'/?curid='+Number(row.pageid);
    const card=el('article');
    const url=row.imageinfo?.[0]?.thumburl;
    if(url&&new URL(url).origin==='https://upload.wikimedia.org'){
     const img=el('img');img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';img.src=url;card.append(img);
    }
    if(kind==='reader'){
     const more=el('button',title);more.setAttribute('aria-expanded','false');
     const preview=el('p',row.extract||'');
     const article=el('p');article.hidden=true;
     more.onclick=async()=>{
      if(!article.hidden){
       article.hidden=true;preview.hidden=false;more.setAttribute('aria-expanded','false');return;
      }
      if(!article.textContent){
       more.disabled=true;
       try{
        const params=new URLSearchParams({action:'query',pageids:row.pageid,prop:'extracts',explaintext:1,format:'json',formatversion:2,origin:'*'});
        const res=await fetch(origin+'/web-dist/w/api.php?'+params,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});
        const content=(await res.json()).query?.pages?.[0]?.extract;
        if(!content)throw Error();
        article.textContent=content;
       }catch{preview.textContent=L('Полный текст недоступен','Full text unavailable');return}
       finally{more.disabled=false}
      }
      article.hidden=false;preview.hidden=true;more.setAttribute('aria-expanded','true');
     };
     const ref=link(L('Источник и авторы','Source and contributors'),dest);
     ref.className='source';card.append(more,preview,article,ref);
    }else{
     const a=link(title,dest);card.append(a);
     if(row.description)card.append(el('p',row.description));
    }
    results.append(card);
   }
   if(!rows.length)results.append(el('p',L('Ничего не найдено','No results')));
  }catch{
   if(current===controller)results.replaceChildren(el('p',L('Поиск недоступен. Повторите позже.','Search unavailable. Try again later.')));
  }finally{clearTimeout(timeout)}
 };
}
if(['frame','diagram'].includes(kind))embed();else reader();
