export const pref=(name,fallback='')=>{try{return localStorage.getItem(name)??fallback}catch{return fallback}};
export const countryLanguage=country=>country==='RU'||country==='BY'?'ru':country==='DE'?'de':'en';
export function initialCountry(saved,locale){
 if(saved==='GLOBAL'||/^[A-Z]{2}$/.test(saved||''))return saved;
 try{
  const loc=new Intl.Locale(locale||'en');
  return loc.region||(loc.language==='ru'?'RU':loc.language==='de'?'DE':'GLOBAL');
 }catch{return 'GLOBAL'}
}
export const marketLanguage=(country,english=false)=>english?'en':countryLanguage(country);
export let language=/^ru\b/i.test(pref('language')||globalThis.navigator?.language||'ru')?'ru':'en';
export let en=language!=='ru';
export function setLanguage(code){
 if(!['ru','en','de'].includes(code))return;
 language=code;en=code!=='ru';
}
export const local=(ru,eng)=>language==='de'?(german[eng]??eng):language==='en'?eng:ru;

export function gameCompatibility(status){
 if(status==='declared')return local('Сенсорное управление заявлено; запуск WebClip на iPhone ещё не проверен.','Touch input declared; iPhone WebClip playback not yet verified.');
 if(status==='desktop')return local('Версия для ПК; мобильное управление не подтверждено.','Desktop version; mobile controls are not confirmed.');
 return local('Мобильная совместимость пока не подтверждена.','Mobile compatibility not yet confirmed.');
}

const labels={
 'Популярные':'Popular','Новинки':'New releases','Шутеры':'Shooters','Гонки':'Racing','RPG и MMORPG':'RPG and MMORPG','Стратегии':'Strategy','Симуляторы':'Simulation','Приключения':'Adventure','Аркады':'Arcade','Головоломки':'Puzzles','Спорт':'Sports','Прочие игры':'Other games',
 'Установить':'Install','Сайт':'Site',
 'Каталог':'Browse','Для магазинов':'For stores','Торговая точка':'Store','Печать карточки':'Print card','Скачать QR':'Download QR',
 'Статистика точки':'Store stats','Ключ точки':'Store key','Показать':'Show','Обновить':'Refresh','на экране iPhone':'on your iPhone',
 'Выберите торговую точку и распечатайте карточку. Покупатель сканирует QR-код камерой iPhone и выбирает сервисы самостоятельно.':'Choose a store and print its QR code. Customers scan it and choose apps on their iPhone.',
 'Локальный просмотр. Адрес доступен только на этом компьютере. Для проверки камерой нужен опубликованный сайт.':'Local preview. Scanning requires a deployed site.',
 'За всё время. Считаем выдачи файлов, включая повторы. Установку на iPhone подтвердить нельзя.':'All time. Downloads include repeats. Installation cannot be confirmed.',
 'Наведите камеру iPhone':'Scan with your iPhone','Откройте ссылку в Safari и выберите приложения. Бесплатно.':'Open in Safari and select your apps for free.',

 'Витрина':'Browse','Игры':'Games','Аркадные автоматы':'Arcade games','Мои':'My apps','Разделы':'Sections','NoStore, главная':'NoStore home',
 'Поиск':'Search','Поиск сервисов':'Search services','Сменить тему':'Change theme','Повторить':'Retry',
 'Не удалось открыть каталог.':'Could not load catalog.','Как добавить':'How to add','Категории':'Categories',
 'Выберите сервисы':'Select services','Ничего не найдено.':'No results.','Показать все':'Show all','Показать ещё':'Show more',
 'О безопасности':'Privacy','Магазинам':'Partners','На экран «Домой»':'Add to Home Screen','Мой список':'Selection',
 'Закрыть':'Close','Приложения сохранятся в «Мои» на этом устройстве.':'Saved in My apps on this device.',
 'Добавить в «Мои»':'Save to My apps','Очистить список':'Clear selection','Тестовый профиль для организации':'Enterprise test profile',
 'Добавить NoStore':'Add NoStore','Каталог и предложения партнёров. Можно удалить.':'Store and partner offers. Removable.',
 'Набор заменит предыдущий. Выберите всё, что хотите оставить.':'This replaces your previous set. Select everything you want to keep.',
 'Профиль без подписи. Проверьте адреса. Подтвердите установку в настройках iPhone.':'Unsigned profile. Check the addresses. Confirm in iPhone Settings.',
 'Установить профиль':'Install profile','Готово':'Done',
 'Safari → «Поделиться» → «На экран Домой».':'Safari → Share → Add to Home Screen.',
 'Включите «Открыть как веб-приложение» → «Добавить».':'Open as Web App → Add.',
 'Откройте «NoStore» с экрана «Домой». Выберите сервисы и нажмите «Добавить в Мои».':'Launch NoStore from the Home Screen, select services and tap Save to My apps.',
 'Для отдельного значка повторите первые два шага на сайте сервиса.':'For a separate icon, repeat the first two steps on the service website.',
 'Разрешите загрузку.':'Allow the download.','В течение 8 минут откройте «Настройки» → «Профиль загружен».':'Within 8 minutes open Settings → Profile Downloaded.',
 'Сверьте адреса. Только выбранные сайты. Тестовый профиль без подписи.':'Check the URLs and selected shortcuts. Unsigned test profile.',
 'Подтвердите установку в iOS.':'Confirm installation in iOS.',
 'Сайты открываются напрямую. Перед входом проверьте адрес. Доступность зависит от региона и браузера.':'Check each address before signing in. Availability depends on your region and browser.',
 'Выбор хранится во вкладке, «Мои» и тема — в браузере. На сервере остаются счётчики переходов и выдач. Хостинг может вести журналы.':'Selections stay in this tab. Saved apps and theme stay in your browser. We count visits and downloads. Hosting logs may apply.',
 'Значок удаляется долгим нажатием. Тестовый профиль — в «Настройки» → «Основные» → «VPN и управление устройством».':'Long press to remove a shortcut. Manage test profiles in Settings → General → VPN & Device Management.',
 'Все':'All','Банки':'Banking & finance','Хостинги':'Hosting','Покупки':'Shopping','Досуг':'Entertainment','Полезное':'Essentials','Прочее':'Other',
 'Соцсети':'Social','Связь':'Communication','Образование':'Education','Работа':'Work','Здоровье':'Health','ИИ':'AI',
 'Видео':'Video','Музыка':'Music','Путешествия':'Travel','Карты':'Maps','Инструменты':'Tools','Новости':'News',
 'На каждый день':'Everyday','За покупками':'Shopping','Вечер дома':'Movie night','К списку':'Back',
 'Открыть':'Open','Добавить':'Add','Убрать':'Remove','Все приложения':'All apps','Приложения':'Apps',
 'Найдено':'Results','После загрузки':'After download','Безопасность':'Privacy',
 'Сначала выберите сервисы':'Select services first','Хранилище недоступно':'Storage unavailable',
 'Проверен ответ HTTPS. Работа на iPhone не подтверждена.':'HTTPS response checked. iPhone compatibility unconfirmed.',
 'Пилот. Работа на iPhone не подтверждена.':'Pilot. iPhone compatibility unconfirmed.',
 'В профиле доступны только сервисы пилота.':'Only pilot services support profiles.'
};
export const t=s=>local(s==='Банки'?'Банки и финансы':s,labels[s]||s);
export function localize(){
 if(!en)return;
 document.documentElement.lang=language;
 const nodes=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(nodes.nextNode()){
  const n=nodes.currentNode,txt=n.data.trim();
  if(txt&&labels[txt])n.data=n.data.replace(txt,t(txt));
 }
 for(const attr of ['aria-label','placeholder'])for(const node of document.querySelectorAll('['+attr+']'))node.setAttribute(attr,t(node.getAttribute(attr)));


}

export const copy={
 'RemoteAdmin':['Удалённый рабочий стол и управление','Remote desktop and management','Веб-интерфейс RemoteAdmin для удалённого рабочего стола и управления авторизованными устройствами. Требуется вход в RemoteAdmin.','RemoteAdmin web interface for remote desktop and management of authorized devices. Sign-in to RemoteAdmin is required.'],
 'Excalidraw':['Доска для набросков','Sketchboard','Рисуйте от руки, соединяйте фигуры стрелками и сохраняйте схемы. Последний холст остаётся в этом браузере.','Draw, connect shapes and export diagrams. Your last canvas stays in this browser.'],
 'Photopea':['Редактор фото и PSD','Photo & PSD editor','Обрезайте фотографии, работайте со слоями и экспортируйте результат в PNG или JPG.','Crop photos, edit layers and export PNG or JPG.'],
 'draw.io':['Схемы и диаграммы','Flowcharts & diagrams','Соберите блок-схему или карту проекта. Последняя схема хранится в браузере.','Build a flowchart or a project map. The last diagram is stored in this browser.'],
 'MAX':['Сообщения и звонки','Messages and calls'],
 'WhatsApp':['Чаты и звонки','Chats and calls'],
 'Telegram':['Чаты и каналы','Chats and channels','Читайте каналы, отправляйте сообщения и файлы в Telegram Web.','Read channels, send messages and files on Telegram Web.'],
 'YouTube':['Видео и трансляции','Video & live streams','Смотрите ролики, находите каналы и собирайте плейлисты.','Watch videos, follow channels and make playlists.'],
 'ChatGPT':['ИИ-помощник','AI assistant','Задавайте вопросы, разбирайте документы и работайте с текстом.','Ask questions, analyze documents and draft text.'],
 '2ГИС':['Карты и маршруты','Maps and routes'],
 'Chess.com':['Шахматы онлайн','Online chess'],
 'Sudoku':['Числовые головоломки','Number puzzles']
};

// German storefront chrome. Editorial descriptions without a German translation
// retain their English source; brand names and URLs remain unchanged.
const german={
 'Install':'Installieren','Site':'Website','Browse':'Katalog','For stores':'Für Händler','Store':'Geschäft','Print card':'Karte drucken','Download QR':'QR herunterladen','Store stats':'Statistik','Store key':'Geschäftsschlüssel','Show':'Anzeigen','Refresh':'Aktualisieren',
 'Games':'Spiele','Arcade games':'Arcade-Spiele','My apps':'Meine Apps','Sections':'Bereiche','NoStore home':'NoStore Startseite','Search':'Suche','Search services':'Dienste suchen','Change theme':'Design ändern','Retry':'Erneut versuchen','Could not load catalog.':'Katalog konnte nicht geladen werden.','How to add':'So hinzufügen','Categories':'Kategorien','Select services':'Dienste auswählen','No results.':'Keine Ergebnisse.','Show all':'Alle anzeigen','Show more':'Mehr anzeigen','Privacy':'Datenschutz','Partners':'Partner','Add to Home Screen':'Zum Startbildschirm','Selection':'Auswahl','Close':'Schließen','Save to My apps':'In Meine Apps speichern','Clear selection':'Auswahl löschen','Install profile':'Profil installieren','Done':'Fertig',
 'All':'Alle','Banking':'Banken','Shopping':'Einkaufen','Entertainment':'Unterhaltung','Essentials':'Alltag','Other':'Sonstiges','Social':'Soziale Netzwerke','Communication':'Kommunikation','Education':'Bildung','Work':'Arbeit','Health':'Gesundheit','AI':'KI','Video':'Video','Music':'Musik','Travel':'Reisen','Maps':'Karten','Tools':'Werkzeuge','News':'Nachrichten','Everyday':'Für jeden Tag','Movie night':'Filmabend','Back':'Zurück','Open':'Öffnen','Add':'Hinzufügen','Remove':'Entfernen','All apps':'Alle Apps','Apps':'Apps','Results':'Ergebnisse','After download':'Nach dem Download','Select services first':'Zuerst Dienste auswählen','Storage unavailable':'Speicher nicht verfügbar',
 'Light mode':'Helles Design','Dark mode':'Dunkles Design','Language and theme':'Sprache und Design','Language':'Sprache','NoStore — web apps and games.':'NoStore — Web-Apps und Spiele.','Home':'Start','Service unavailable. Try again later.':'Dienst nicht verfügbar. Bitte später erneut versuchen.','Installation unavailable':'Installation nicht verfügbar','Installation cancelled':'Installation abgebrochen','Language changed until you reload':'Sprache bis zum Neuladen geändert','Favorite':'Favorit','Your saved apps will appear here':'Hier erscheinen deine gespeicherten Apps','Find apps':'Apps suchen','Showing saved catalog. Will refresh when online.':'Gespeicherter Katalog. Aktualisierung bei Verbindung.','Install apps':'Apps installieren','Add NoStore':'NoStore hinzufügen','Cancel':'Abbrechen',
 'Signed profile. Confirm installation in Settings.':'Signiertes Profil. Installation in den Einstellungen bestätigen.','A multiple-app bundle is unsigned. Select one app for signed installation.':'Ein Paket mit mehreren Apps ist unsigniert. Für die signierte Installation eine App wählen.','Choose apps':'Apps auswählen','Find more apps':'Weitere Apps suchen','No results':'Keine Ergebnisse','NoStore will also be installed. ':'NoStore wird ebenfalls installiert. ','Unsigned profile. Confirm in Settings. The same set updates in place. Other sets may duplicate icons.':'Unsigniertes Profil. In den Einstellungen bestätigen. Derselbe Satz wird aktualisiert; andere Sätze können Symbole duplizieren.','Open the downloaded profile and confirm installation in Settings.':'Heruntergeladenes Profil öffnen und Installation in den Einstellungen bestätigen.','Could not create profile':'Profil konnte nicht erstellt werden','Profile sent':'Profil gesendet','Download unconfirmed':'Download nicht bestätigt','Settings → ':'Einstellungen → ','Profile Downloaded':'Profil geladen',' → Install':' → Installieren','Install within 8 minutes of downloading.':'Innerhalb von 8 Minuten nach dem Download installieren.','Check your connection and retry in Safari.':'Verbindung prüfen und in Safari erneut versuchen.','Offline':'Offline','Not approved for profiles yet':'Noch nicht für Profile freigegeben','Profiles are disabled in this version':'Profile sind in dieser Version deaktiviert',
 'Open website for ':'Website öffnen: ','Details for ':'Details zu ','Web apps':'Web-Apps','and games':'und Spiele','Search apps and games':'Apps und Spiele suchen','All ':'Alle ','Banking & shopping':'Banken und Einkaufen','Banking & finance':'Banken und Finanzen','Hosting':'Hosting','Check the official domain in your browser before signing in.':'Prüfe vor der Anmeldung die offizielle Domain im Browser.','Ad · ':'Anzeige · ','Select country':'Land auswählen','No apps in this ranking':'Keine Apps in dieser Rangliste','Try again':'Erneut versuchen','All countries':'Alle Länder','Source · ':'Quelle · ','Name, category or site':'Name, Kategorie oder Website','Country or region':'Land oder Region','Loading…':'Lädt…','Popular':'Beliebt','Search all apps':'Alle Apps durchsuchen','More':'Mehr','Icon: ':'Symbol: ','Source':'Quelle','Original':'Original','Check the bank domain in your browser before signing in.':'Prüfe vor der Anmeldung die Bank-Domain im Browser.','Related apps':'Ähnliche Apps','in ranking for ':'in der Rangliste für ','in category ':'in der Kategorie ','Choose a country for its ranking':'Land für die Rangliste auswählen','Not ranked in this country':'Keine Platzierung in diesem Land','Screenshot not yet available':'Screenshot noch nicht verfügbar','Preview':'Vorschau','Website screenshot of ':'Website-Screenshot von ','Captured ':'Aufgenommen ','Web Share test':'Web-Share-Test','System menu test. No need to send a link.':'Systemmenü-Test. Kein Linkversand erforderlich.','Sheet closed. No shortcut confirmed.':'Menü geschlossen. Keine Verknüpfung bestätigt.','Cancelled':'Abgebrochen','Web Share unavailable':'Web Share nicht verfügbar',
 'NoStore web launcher':'NoStore-Web-Verknüpfung','Open official website':'Offizielle Website öffnen','This launcher opens the official website. The browser may show its address bar.':'Diese Verknüpfung öffnet die offizielle Website. Der Browser kann die Adressleiste anzeigen.','Installation confirmed by browser':'Installation vom Browser bestätigt','Installation cancelled':'Installation abgebrochen','Installation unavailable':'Installation nicht verfügbar','Install NoStore web launcher':'NoStore-Web-Verknüpfung installieren','About NoStore':'Über NoStore','Install NoStore':'NoStore installieren','Add NoStore as well':'Auch NoStore hinzufügen','Install on Android':'Auf Android installieren','Installing…':'Installation…','Installation confirmed':'Installation bestätigt','Browser installation requested':'Installation im Browser angefordert','Open installation page':'Installationsseite öffnen','Open in browser':'Im Browser öffnen','Open the official website, then use the browser menu: Install app or Add to Home Screen.':'Offizielle Website öffnen, dann im Browsermenü App installieren oder Zum Startbildschirm auswählen.','Use the browser menu: Install app or Add to Home Screen.':'Im Browsermenü App installieren oder Zum Startbildschirm auswählen.','The browser may create a shortcut instead of an app.':'Der Browser kann statt einer App eine Verknüpfung erstellen.'
};

export function foldPreferences({preferences,switches,language,themeButton,btn,svg}){
const reveal=btn('',()=>expandPreferences(true),'glass preference-toggle');
reveal.innerHTML=svg('sliders');
switches.id='appearance';
reveal.setAttribute('aria-controls',switches.id);
preferences.append(reveal);
let foldTimer,hovering=false,pressing=false;
function expandPreferences(focus=false){
 preferences.classList.remove('folded');
 switches.inert=false;
 reveal.setAttribute('aria-expanded','true');
 reveal.inert=true;
 if(focus)(language.hidden?themeButton:language).focus({preventScroll:true});
 scheduleFold();
}
function scheduleFold(){
 clearTimeout(foldTimer);
 if(switches.inert||hovering||pressing||switches.matches(':focus-within'))return;
 foldTimer=setTimeout(()=>{
  if(hovering||pressing||switches.matches(':focus-within'))return;
  switches.inert=true;
  reveal.inert=false;
  reveal.setAttribute('aria-expanded','false');
  preferences.classList.add('folded');
 },5000);
}
preferences.addEventListener('pointerenter',e=>{
 if(e.pointerType==='mouse'){hovering=true;scheduleFold()}
});
preferences.addEventListener('pointerleave',()=>{hovering=false;scheduleFold()});
preferences.addEventListener('pointerdown',()=>{pressing=true;scheduleFold()});
for(const event of ['pointerup','pointercancel'])document.addEventListener(event,()=>{
 if(pressing){pressing=false;scheduleFold()}
});
preferences.addEventListener('focusin',()=>clearTimeout(foldTimer));
preferences.addEventListener('focusout',()=>queueMicrotask(scheduleFold));
expandPreferences();
return reveal;
}



