import {localize,t,en} from './i18n.js';
localize();
document.title=en?'NoStore for stores':'NoStore для магазинов';
import {qr} from './qr.js';
const $=s=>document.querySelector(s),store=$('#store'),stats=$('#stats');
const {catalog,directory,stores,origin,root,offers}=await (await fetch('/web-dist/catalog.json')).json();
const isLocal=origin.startsWith('http:');
$('#local').hidden=!isLocal;
for(const [id,title] of Object.entries(stores))store.add(new Option(en?title.replace('Пилот · Точка','Pilot · Store'):title,id));
const s=new URLSearchParams(location.search).get('s');
if(Object.hasOwn(stores,s))store.value=s;
let seq=0;
async function refresh(){
 const ticket=++seq;
 stats.textContent=(en?'Loading…':'Загрузка…');
 try{
  const res=await fetch('/web-dist/stats',{method:'POST',body:new URLSearchParams({store:store.value,key:$('#access input').value})});
  if(ticket!==seq)return;
  if(!res.ok){$('#access').hidden=res.status!==403;stats.textContent=res.status===403?(en?'Enter the store key.':'Нужен ключ этой точки.'):(en?'Statistics unavailable.':'Статистика недоступна.');return}
  const rows=await res.json();if(ticket!==seq)return;
  stats.replaceChildren();
  function line(label,n){
   const p=document.createElement('div'),b=document.createElement('b');b.textContent=n;p.append(label,b);stats.append(p);
  }
  const get=(kind,item='')=>rows.find(r=>r.kind===kind&&r.item===item)?.n||0;
  line((en?'Visits':'Открытия по ссылке'),get('visit'));line((en?'Profiles served':'Выданные профили'),get('profile'));
  for(const i of [...catalog,...directory.filter(app=>get('service',app.id)>0),root].sort((a,b)=>get('service',b.id)-get('service',a.id)))line(i.name,get('service',i.id));
  for(const o of offers)line('Реклама · '+o.name,get('click',o.id));
 }catch{if(ticket===seq)stats.textContent=(en?'Could not load data.':'Не удалось получить данные.')}
}
function select(){
 const id=store.value,url=origin+'/?s='+id;
 $('#access input').value='';$('#access').hidden=true;
 $('#qr').src=$('#save').href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(qr(url));
 $('#save').download='nostore-'+id+'.svg';
 $('#target').href=$('#target').textContent=url;$('#point').textContent=store.selectedOptions[0].text+' / '+id;
 $('#print').onclick=()=>window.print();refresh();
}
$('#access').onsubmit=e=>{e.preventDefault();refresh()};$('#refresh').onclick=refresh;store.onchange=select;select();
