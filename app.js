'use strict';
const $ = id => document.getElementById(id);
const defaults = {width:680,height:60,minimal:false,scene:'violet',accent:'#bb9aff',text:'#f3efff',blur:20,opacity:20,dim:18,engine:'bing',custom:null,seconds:false,newTab:false,paused:matchMedia('(prefers-reduced-motion: reduce)').matches};
const engines = {bing:{name:'Bing',url:'https://www.bing.com/search?q={query}'},baidu:{name:'百度',url:'https://www.baidu.com/s?wd={query}'},google:{name:'Google',url:'https://www.google.com/search?q={query}'}};
const scenes = {violet:['#633bcc','#207b91','#b04b88'],ocean:['#145e82','#208d85','#34409a'],sunset:['#9a456c','#bc714c','#503a96']};
let settings = {...defaults}, mediaURL = null, toastTimer, database;
function toast(message){($('settings').open?$('settings'):document.body).append($('toast'));$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3500);}
function validTemplate(value){try{const url=new URL(value);return ['https:','http:'].includes(url.protocol)&&value.includes('{query}')&&!url.username&&!url.password;}catch{return false;}}
function readSettings(){try{const saved=JSON.parse(localStorage.getItem('neko-settings')||'{}');for(const key of ['seconds','newTab','paused','minimal'])if(typeof saved[key]==='boolean')settings[key]=saved[key];for(const key of ['accent','text'])if(/^#[0-9a-f]{6}$/i.test(saved[key]))settings[key]=saved[key];for(const [key,min,max] of [['width',300,1100],['height',44,88],['blur',0,40],['opacity',5,85],['dim',0,80]])if(Number.isFinite(saved[key]))settings[key]=Math.max(min,Math.min(max,saved[key]));if(Object.hasOwn(scenes,saved.scene))settings.scene=saved.scene;if(saved.custom&&typeof saved.custom.name==='string'&&saved.custom.name.trim()&&validTemplate(saved.custom.url))settings.custom={name:saved.custom.name.slice(0,24),url:saved.custom.url,mark:firstSymbol(saved.custom.mark)};if(Object.hasOwn(engines,saved.engine)||(saved.engine==='custom'&&settings.custom))settings.engine=saved.engine;}catch{toast('设置读取失败，已使用默认外观。');}}
function save(){try{localStorage.setItem('neko-settings',JSON.stringify(settings));}catch{toast('设置保存失败，请检查浏览器存储空间。');}}
function updateClock(){const now=new Date();$('clock').textContent=new Intl.DateTimeFormat('zh-CN',{hour:'2-digit',minute:'2-digit',...(settings.seconds?{second:'2-digit'}:{}),hour12:false}).format(now);$('clock').dateTime=now.toISOString();$('date').textContent=new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'long'}).format(now);const h=now.getHours();$('greeting').textContent=(h<6?'夜深了，给自己一点安静的时间。':h<11?'早上好，新的一天从喜欢的事开始。':h<14?'中午好，记得留一点时间休息。':h<18?'下午好，愿你遇见一点小美好。':'晚上好，欢迎回到你的宇宙。');}
function updateMotion(){const paused=settings.paused||document.hidden;document.body.classList.toggle('paused',paused);if(paused)$('video').pause();else if($('video').paused && $('video').getAttribute('src'))$('video').play().catch(()=>toast('视频未能自动播放，点击左下角动态按钮重试。'));$('motion-toggle').textContent=settings.paused?'▷ 播放动态':'Ⅱ 暂停动态';$('motion-toggle').setAttribute('aria-pressed',String(settings.paused));}
function apply(){layout();const style=document.documentElement.style;style.setProperty('--accent',settings.accent);style.setProperty('--text',settings.text);style.setProperty('--blur',settings.blur+'px');style.setProperty('--opacity',settings.opacity/100);style.setProperty('--dim',settings.dim/100);scenes[settings.scene].forEach((v,i)=>style.setProperty(['--a','--b','--c'][i],v));$('accent').value=settings.accent;$('text-color').value=settings.text;for(const key of ['blur','opacity','dim']){$(key).value=settings[key];$(key+'-value').textContent=settings[key]+(key==='blur'?' px':'%');}$('show-seconds').checked=settings.seconds;$('new-tab').checked=settings.newTab;document.querySelectorAll('[data-scene]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.scene===settings.scene)));updateClock();updateMotion();}
function firstSymbol(value) {
  if (typeof value !== 'string') return '';
  return new Intl.Segmenter().segment(value)[Symbol.iterator]().next().value?.segment || '';
}
function layout() {
  document.body.classList.toggle('minimal',settings.minimal);
  $('minimal').checked=settings.minimal;
  for (const key of ['width','height']) {
    $(key).value=settings[key];
    $(key+'-value').textContent=settings[key]+' px';
    document.documentElement.style.setProperty('--search-'+key,settings[key]+'px');
  }
}
for (const key of ['width','height','minimal']) {
  $(key).addEventListener('input',event=>{
    settings[key]=key==='minimal'?event.target.checked:event.target.valueAsNumber;
    layout();
    save();
  });
}
$('size-reset').onclick=()=>{
  settings.width=defaults.width;
  settings.height=defaults.height;
  layout();
  save();
};

const trigger=$('engine'), choices=$('choices');
const symbols={
  bing:'<path fill="#31c4ee" d="M5 1l5 2v13l9-5v6L9 23l-4-3z"/><path fill="#167ad8" d="M11 7l8 3q4 3 0 7l-6 3 3-6-3-2z"/>',
  baidu:'<g fill="#446aff"><ellipse cx="4" cy="9" rx="2.3" ry="3.5"/><ellipse cx="9" cy="5" rx="2.3" ry="3.5"/><ellipse cx="15" cy="5" rx="2.3" ry="3.5"/><ellipse cx="20" cy="9" rx="2.3" ry="3.5"/><path d="M5 16Q12 4 19 16Q23 24 12 21Q1 24 5 16"/></g>',
  google:'<g fill="none" stroke-width="4"><path stroke="#4285f4" d="M12 12h9q0 5-3.5 7"/><path stroke="#34a853" d="M18 18.6A9 9 0 0 1 4 16"/><path stroke="#fbbc05" d="M4 16a9 9 0 0 1 0-8"/><path stroke="#ea4335" d="M4 8a9 9 0 0 1 14-2.7"/></g>'
};
function icon(key,item) {
  const el=document.createElement('span');
  el.className='badge';
  el.setAttribute('aria-hidden','true');
  if(key==='custom') el.textContent=item.mark||firstSymbol(item.name);
  else el.innerHTML='<svg viewBox="0 0 24 24">'+symbols[key]+'</svg>';
  return el;
}
function toggleChoices(open) {
  choices.hidden=!open;
  trigger.setAttribute('aria-expanded',String(open));
  if(open) choices.querySelector('[aria-pressed=true]').focus({preventScroll:true});
}
function renderEngines(){
  choices.replaceChildren();
  const list={...engines,...(settings.custom?{custom:settings.custom}:{})};
  const active=list[settings.engine];
  trigger.replaceChildren(icon(settings.engine,active),document.createTextNode('⌄'));
  trigger.title='切换搜索引擎 · '+active.name;
  trigger.setAttribute('aria-label',trigger.title);
  for(const [key,item] of Object.entries(list)){
    const option=document.createElement('button');
    option.type='button';
    option.setAttribute('aria-pressed',String(key===settings.engine));
    option.append(icon(key,item),document.createTextNode(item.name));
    option.onclick=()=>{
      settings.engine=key;
      save();
      toggleChoices(false);
      renderEngines();
      $('query').focus();
    };
    choices.append(option);
  }
  $('engine-name').value=settings.custom?.name||'';
  $('engine-url').value=settings.custom?.url||'';
  $('mark').value=settings.custom?.mark||'';
  $('remove-engine').hidden=!settings.custom;
}
trigger.onclick=()=>toggleChoices(choices.hidden);
trigger.parentElement.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!choices.hidden){toggleChoices(false);trigger.focus();}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();
  if(choices.hidden)return toggleChoices(true);
  const options=[...choices.children];
  options[(options.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)+options.length)%options.length].focus();
});
for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
  if(!trigger.parentElement.contains(e.target))toggleChoices(false);
});

function openDatabase(){if(!database)database=new Promise((resolve,reject)=>{const request=indexedDB.open('nightcore-neko',1);request.onupgradeneeded=()=>request.result.createObjectStore('wallpapers');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});return database;}
async function wallpaperStore(action,value){const db=await openDatabase();return new Promise((resolve,reject)=>{const tx=db.transaction('wallpapers',action==='get'?'readonly':'readwrite');const store=tx.objectStore('wallpapers');const request=action==='put'?store.put(value,'active'):action==='delete'?store.delete('active'):store.get('active');tx.oncomplete=()=>resolve(request.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}
function showWallpaper(file){$('video').pause();$('video').removeAttribute('src');$('video').load();$('picture').removeAttribute('src');$('video').hidden=true;$('picture').hidden=true;if(mediaURL){URL.revokeObjectURL(mediaURL);mediaURL=null;}$('aurora').hidden=!!file;$('wallpaper-name').textContent=file?file.name:'内置极光 · 无需联网';if(file){mediaURL=URL.createObjectURL(file);const target=file.type.startsWith('video/')?$('video'):$('picture');target.src=mediaURL;target.hidden=false;}updateMotion();}
async function restoreBuiltin(){try{await wallpaperStore('delete');showWallpaper(null);return true;}catch{toast('无法清除已保存壁纸，请重试。');return false;}}
function validateMedia(file){return new Promise((resolve,reject)=>{const video=file.type.startsWith('video/');const element=document.createElement(video?'video':'img');const url=URL.createObjectURL(file);let timer;const done=error=>{clearTimeout(timer);element.removeAttribute('src');if(video)element.load();URL.revokeObjectURL(url);error?reject(error):resolve();};element[video?'onloadeddata':'onload']=()=>done();element.onerror=()=>done(new Error('无法解码此文件'));if(video){element.muted=true;element.preload='auto';}timer=setTimeout(()=>done(new Error('文件读取超时')),15000);element.src=url;});}
readSettings();apply();renderEngines();let lastMinute=-1;
setInterval(()=>{
  const minute=new Date().getMinutes();
  if(!document.hidden && (settings.seconds || minute!==lastMinute)){
    updateClock();
    lastMinute=minute;
  }
},1000);
wallpaperStore('get').then(file=>showWallpaper(file||null)).catch(()=>toast('本地壁纸存储不可用，仍可使用内置极光。'));
for(const id of ['open-settings','customize'])$(id).addEventListener('click',()=>$('settings').showModal());
$('close-settings').addEventListener('click',()=>$('settings').close());
$('settings').addEventListener('click',event=>{if(event.target===$('settings')){const r=$('settings').getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)$('settings').close();}});
for(const [id,key] of [['accent','accent'],['text-color','text'],['blur','blur'],['opacity','opacity'],['dim','dim']])$(id).addEventListener('input',event=>{settings[key]=event.target.type==='range'?Number(event.target.value):event.target.value;apply();save();});
for(const [id,key] of [['show-seconds','seconds'],['new-tab','newTab']])$(id).addEventListener('change',event=>{settings[key]=event.target.checked;apply();save();});
$('motion-toggle').addEventListener('click',()=>{settings.paused=!settings.paused;updateMotion();save();});
document.addEventListener('visibilitychange',()=>{updateMotion();updateClock()});
document.querySelectorAll('[data-scene]').forEach(button=>button.addEventListener('click',async()=>{if(await restoreBuiltin()){settings.scene=button.dataset.scene;apply();save();}}));
$('clear-wallpaper').addEventListener('click',restoreBuiltin);
$('wallpaper-file').addEventListener('change',async event=>{const file=event.target.files[0];event.target.value='';if(!file)return;if(!['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm'].includes(file.type)){toast('请选择支持的图片或视频格式。');return;}if(file.size>100*1024*1024){toast('文件超过 100 MB，请先压缩。');return;}event.target.disabled=true;toast('正在读取并保存壁纸…');try{await validateMedia(file);await wallpaperStore('put',file);showWallpaper(file);toast('壁纸已保存，下次打开仍会保留。');}catch{toast('壁纸保存失败，请检查格式或浏览器存储空间。');}finally{event.target.disabled=false;}});
for(const id of ['video','picture'])$(id).addEventListener('error',()=>{if(!$(id).getAttribute('src'))return;$('aurora').hidden=false;$(id).hidden=true;toast('壁纸加载失败，已显示内置背景。');});
$('search-form').addEventListener('submit',event=>{event.preventDefault();const query=$('query').value.trim();if(!query){$('query').focus();return;}const engine=settings.engine==='custom'?settings.custom:engines[settings.engine];const url=engine.url.replaceAll('{query}',encodeURIComponent(query));if(settings.newTab)window.open(url,'_blank','noopener,noreferrer');else location.assign(url);});
$('custom-engine-form').addEventListener('submit',event=>{event.preventDefault();const name=$('engine-name').value.trim(),url=$('engine-url').value.trim();if(!name||!validTemplate(url)){toast('请输入名称，以及包含 {query} 的 HTTP / HTTPS 搜索地址。');return;}settings.custom={name,url,mark:firstSymbol($("mark").value.trim())};settings.engine='custom';save();renderEngines();toast('自定义搜索引擎已启用。');});
$('remove-engine').addEventListener('click',()=>{settings.custom=null;if(settings.engine==='custom')settings.engine='bing';save();renderEngines();toast('已删除自定义搜索引擎。');});
$('reset').addEventListener('click',()=>{if(!confirm('重置颜色、动态偏好和搜索设置？导入的壁纸会保留。'))return;settings={...defaults};save();apply();renderEngines();toast('已恢复默认设置。');});

