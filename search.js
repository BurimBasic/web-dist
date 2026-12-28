// The same ranking runs in the store, the picker and the static Pages API.
const fold=s=>(s||'').normalize('NFKC').toLowerCase().replace(/ё/g,'е')
 .replace(/\p{Script=Latin}/gu,c=>c.normalize('NFD').replace(/\p{M}/gu,''))
 .replace(/[^\p{L}\p{N}\p{M}]/gu,'');
const keyboard="qwertyuiop[]asdfghjkl;'zxcvbnm,.";
const russian='йцукенгшщзхъфывапролджэячсмитьбю';
const translit='a b v g d e zh z i y k l m n o p r s t u f h ts ch sh sch - y - e yu ya'.split(' ');
const latin=s=>s.replace(/[а-я]/g,c=>translit[c.charCodeAt(0)-1072].replace('-',''));
const synonyms={
 'Банки':'bank banking finance финансы платежи брокер брокеры инвестиции stocks trading broker','Хостинги':'hosting cloud vps server хостинг облако сервер домены', 'Покупки':'shopping shop маркетплейс маркетплейсы магазин магазины товары',
 'Игры':'games play игра', 'ИИ':'ai искусственный интеллект нейросети нейросеть',
 'Связь':'communication общение','Карты':'maps навигация','Видео':'video видео',
 'Образование':'education обучение учёба','Новости':'news пресса','Соцсети':'social социальные сети',
 'Здоровье':'health медицина','Путешествия':'travel поездки','Инструменты':'tools утилиты',
 'Музыка':'music аудио','Работа':'work productivity','Досуг':'entertainment','Полезное':'essentials','Прочее':'other miscellaneous разное'
};
const splitQuery=s=>s.split(/[\s,;]+/u).map(fold).filter(Boolean);
const searchIndex=new WeakMap();
function fields(r){
 if(searchIndex.has(r))return searchIndex.get(r);
 const url=new URL(r.url),host=fold(url.hostname.replace(/^www\./,''));
 const name=fold(r.name),aliases=splitQuery(r.aliases||''),category=fold(r.category);
 const keywords=splitQuery(synonyms[r.category]||'');
 const titles=[name,...aliases];
 const all=[...titles,host,category,...keywords,fold(r.localized),fold(r.summary),fold(r.provider),fold(r.description)];
 const record={name,host,aliases,titles,all,category,keywords,roman:titles.map(latin)};
 searchIndex.set(r,record);return record;
}
// Bounded edit distance, including one swap of neighbouring letters.
function near(q,t){
 if(q.length<4||q.length>40||Math.abs(q.length-t.length)>1)return false;
 let i=0;
 while(i<q.length&&q[i]===t[i])i++;
 if(q.length===t.length){
  if(q[i]===t[i+1]&&q[i+1]===t[i]&&q.slice(i+2)===t.slice(i+2))return true;
  return q.length>=5&&q.slice(i+1)===t.slice(i+1);
 }
 const [a,b]=q.length>t.length?[q,t]:[t,q];
 return a.slice(i+1)===b.slice(i);
}
function matchScore(r,q,words){
 const f=fields(r);
 if(f.name===q)return 0;
 if(f.host===q||f.aliases.includes(q))return 1;
 if(f.category===q||f.name.startsWith(q))return 2;
 if(f.aliases.some(a=>a.startsWith(q))||f.keywords.includes(q))return 3;
 if(q.length<3)return Infinity;
 if(f.name.includes(q)||f.host.startsWith(q))return 4;
 if(f.roman.includes(latin(q))&&q.length>=3)return 5;
 if(words.length>1&&words.every(w=>f.all.some(a=>a.startsWith(w))))return 6;
 if(words.every(w=>f.all.some(a=>a.includes(w))))return 7;
 return Infinity;
}
export const arcadeGames=rows=>rows.filter(r=>r.category==='Игры'&&r.subcategory==='Аркадные автоматы');
export const dosGames=rows=>rows.filter(r=>r.category==='Игры'&&r.subcategory==='DOS');
export const retroGames=rows=>rows.filter(r=>r.category==='Игры'&&['Аркадные автоматы','DOS'].includes(r.subcategory));
export const retroSections=[['Аркадные автоматы','arcade',arcadeGames],['DOS','dos',dosGames]];
export const modernGames=rows=>rows.filter(r=>r.category==='Игры'&&r.modernGame===true);
export const gameHighlights=rows=>modernGames(rows).filter(r=>r.gameHighlight===true||r.gameFeed?.rank<=10);
// Feed popularity ranks are local to each provider and never reused as country ranks.
export const newGames=rows=>{const cutoff=new Date();cutoff.setUTCMonth(cutoff.getUTCMonth()-18);const since=cutoff.toISOString().slice(0,7);return modernGames(rows).filter(r=>r.gameReleased>=since).sort((a,b)=>b.gameReleased.localeCompare(a.gameReleased))};
const genres=[['Шутеры','shooters'],['Гонки','racing'],['RPG и MMORPG','rpg'],['Стратегии','strategy'],['Симуляторы','simulation'],['Приключения','adventure'],['Аркады','modern-arcade'],['Головоломки','puzzles'],['Спорт','sports'],['Прочие игры','other-games']];
export const gameSections=[['Популярные','popular',gameHighlights],['Новинки','new',newGames],...genres.map(([name,id])=>[name,id,rows=>modernGames(rows).filter(r=>r.subcategory===name)]),...retroSections];
export const gameSectionsFor=rows=>gameSections.filter(([, , select])=>select(rows).length);
export function gameShelf(rows,limit=5){
 const highlights=gameHighlights(rows),used=new Set(highlights.map(r=>r.id));
 return [...highlights,...modernGames(rows).filter(r=>!used.has(r.id)),...rows.filter(r=>r.category==='Игры'&&!r.modernGame)].slice(0,limit);
}
// Editorial worldwide apps are available in every country, without a fabricated traffic rank.
export function withWorldwideApps(rows,catalog,country='GLOBAL'){
 const seen=new Set(rows.map(a=>a.id));
 const merged=[...rows,...catalog.filter(a=>!seen.has(a.id)&&((country==='GLOBAL'&&a.editorialRegions?.length)||a.globalAvailability===true||a.editorialRegions?.includes(country)||(a.category==='Игры'&&['Аркадные автоматы','DOS'].includes(a.subcategory))))];
 // Editorial placement affects the category shelf only, not the measured traffic rank.
 for(const a of merged.filter(a=>a.editorialPriority===1)){
  const pos=merged.indexOf(a),first=merged.findIndex(r=>r.category===a.category);
  if(first>=0&&first<pos){merged.splice(pos,1);merged.splice(first,0,a)}
 }
 return merged;
}
export function lookup(rows,term,category='Все'){
 const scope=category==='Все'?rows:rows.filter(r=>r.category===category);
 let text=term.normalize('NFKC').trim().toLowerCase();
 if(!text)return scope;
 if(/^https?:\/\//.test(text)){
  try{
   const url=new URL(text);
   if(url.username||url.password)return [];
   const direct=scope.filter(a=>{const u=new URL(a.url);return a.sourcePage?.toLowerCase()===text||(u.hostname===url.hostname&&u.pathname===url.pathname&&(!u.searchParams.has('game')||u.searchParams.get('game').toLowerCase()===url.searchParams.get('game')?.toLowerCase()))});
   if(direct.length)return direct;
   text=url.hostname.replace(/^www\./,'');
  }catch{return []}
 }
 // Mixed Cyrillic and Latin lettering is common for MAX. Never rewrite a URL.
 if(/^[mм][аa](?:[хx]|[kк][cсs])$/.test(text))text='max';
 const words=splitQuery(text),q=words.join('');
 if(!q||q.length>80)return [];
 const topic=Object.keys(synonyms).find(c=>fold(c)===q||splitQuery(synonyms[c]).includes(q));
 if(topic)return scope.filter(r=>r.category===topic||fold(r.name)===q);
 const results=[];
 for(const r of scope){
  const rank=matchScore(r,q,words);
  if(Number.isFinite(rank))results.push({r,rank});
 }
 if(results.length)return results.sort((a,b)=>a.rank-b.rank).map(x=>x.r);
 if(q.length>=3&&/^([a-z]+|[а-я]+)$/.test(q)){
  const [from,to]=/[а-я]/.test(q)?[russian,keyboard]:[keyboard,russian];
  const fixed=fold(Array.from(q,c=>to[from.indexOf(c)]).join(''));
  if(fixed.length>=3){
   const changed=scope.filter(r=>fields(r).titles.some(t=>t.startsWith(fixed)));
   if(changed.length)return changed;
  }
 }
 if(!/^[a-zа-я]{4,40}$/.test(q))return [];
 return scope.filter(r=>fields(r).titles.some(t=>near(q,t)));
}


