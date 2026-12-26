export const pref=(name,fallback='')=>{try{return localStorage.getItem(name)??fallback}catch{return fallback}};
export let en=!/^ru\b/i.test(pref('language')||navigator.language||'ru');
export function setLanguage(code){
 if(code!=='ru'&&code!=='en')return;
 en=code==='en';
}
const labels={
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
 'Все':'All','Банки':'Banking','Покупки':'Shopping','Досуг':'Entertainment','Полезное':'Essentials',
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
export const t=s=>en?labels[s]||s:s;
export function localize(){
 if(!en)return;
 document.documentElement.lang='en';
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
