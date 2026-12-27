'use strict';
const byId=id=>document.getElementById(id);
const utf8=new TextEncoder(), decoder=new TextDecoder();
const enc=s=>utf8.encode(s);
const randhex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
const safe=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let photoURLs=new Map(),working=new Map(),albumState,localPublisher,editionNames=[],albumKey;
function verify(x){if(!x)throw new Error('数据格式不正确，请刷新重试。')}
// A failed optional request must not invalidate successful password verification.
let runId=0;
const inFlight=new Set();
function bounded(task,ms,cancel){
 let timer;
 const limit=new Promise((_,reject)=>{timer=setTimeout(()=>{
   reject(Error('等待连接超时'));if(cancel)cancel()
 },ms)});
 return Promise.race([task,limit]).finally(()=>clearTimeout(timer));
}
async function loadBytes(url,timeout=17500){
 const controller=typeof AbortController!=='undefined'?new AbortController():null;
 if(controller)inFlight.add(controller);
 try{
  return await bounded((async()=>{
    const r=await fetch(url,{cache:url.startsWith('media/')?'default':'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:controller?controller.signal:undefined});
    if(!r.ok)throw Error('请求未成功');
    return new Uint8Array(await r.arrayBuffer())
  })(),timeout,()=>controller&&controller.abort())
 }finally{if(controller)inFlight.delete(controller)}
}
async function readTwice(url,ms,read,run=runId){
 for(let attempt=0;attempt<2;attempt++){
  if(run!==runId)throw Error('已锁定');
  try{
   const src=attempt?url+'?retry='+Date.now():url;
   const bytes=await loadBytes(src,ms);
   if(run!==runId)throw Error('已锁定');
   return await read(bytes)
  }catch(err){
   if(attempt||run!==runId)throw err;
   await new Promise(resolve=>setTimeout(resolve,250))
  }
 }
}
function unpackBase(){
 const text=byId('sealed-index').textContent.trim();
 return Uint8Array.from(atob(text),c=>c.charCodeAt(0));
}
function readBlob(blob){
 if(blob.arrayBuffer)return blob.arrayBuffer();
 return new Promise((resolve,reject)=>{
  const rd=new FileReader();
  rd.onload=()=>resolve(rd.result);rd.onerror=()=>reject(Error('文件读取失败'));
  rd.readAsArrayBuffer(blob)
 });
}
function journalDay(){return new Date(Date.now()+8*3600000).toISOString().slice(0,10)}
function mergeLists(items,fn){return [].concat(...items.map(fn))}
function resizeWatch(node,refresh){
 if(typeof ResizeObserver==='function'){
  try{const observer=new ResizeObserver(refresh);observer.observe(node);return observer}catch(err){}
 }
 window.addEventListener('resize',refresh);
 return {disconnect:()=>window.removeEventListener('resize',refresh)}
}
async function unpack(key,bytes,aad){
 return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:enc(aad)},key,bytes.slice(12)));
}
async function sealEdition(payload){
 const name='memo-'+Math.max(Date.now(),...editionNames.map(n=>Number(n.slice(5,18))+1))+'-'+randhex(6)+'.bin';
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc('edition:'+name)},albumKey,enc(JSON.stringify(payload)));
 const file=new Blob(['JRN1',iv,encrypted],{type:'application/octet-stream'});
 if(file.size>20*1024*1024)throw new Error('这一批照片太大，请减少几张，分次保存。');
 return {name,file,count:editionNames.length};
}
// The signed-in view has its own in-memory previews. No plaintext image cache on disk.
let previews=null;
const thumbIds=new Map(),previewURLs=new Map(),paintJobs=new WeakMap();
function setupPreviews(data){
 thumbIds.clear();
 for(const row of data.chapters){
  if(row.thumb&&row.cover)thumbIds.set(row.thumb,row.cover)
 }
 try{previews=JSON.parse(byId('sealed-previews').textContent)}catch(err){previews=null}
}
function inlinePicture(bytes,type){
 let s='';
 for(let j=0;j<bytes.length;j+=8192)s+=String.fromCharCode.apply(null,bytes.subarray(j,j+8192));
 return 'data:image/'+type+';base64,'+btoa(s)
}
function previewURL(id){
 const source=thumbIds.get(id)||id;
 if(!previews||!previews[source])return Promise.resolve(null);
 if(!previewURLs.has(source)){
  const run=runId;
  const bytes=Uint8Array.from(atob(previews[source]),ch=>ch.charCodeAt(0));
  const job=unpack(albumKey,bytes,'preview:'+source)
    .then(raw=>run===runId&&albumKey?inlinePicture(raw,'webp'):null).catch(()=>null);
  previewURLs.set(source,job)
 }
 return previewURLs.get(source)
}
function addURL(id,bytes){
 let url;
 try{url=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}))}
 catch(err){url=inlinePicture(bytes,'jpeg')}
 photoURLs.set(id,url);return url;
}
// A second transport also works in embedded browsers with limited fetch support.
function xhrBytes(url){
 return new Promise((resolve,reject)=>{
  const xhr=new XMLHttpRequest();
  xhr.open('GET',url,true);xhr.responseType='arraybuffer';xhr.timeout=13500;
  xhr.onload=()=>xhr.status===200&&xhr.response?resolve(new Uint8Array(xhr.response)):reject(Error('读取失败'));
  xhr.onerror=xhr.onabort=xhr.ontimeout=()=>reject(Error('连接中断'));
  xhr.onloadend=()=>inFlight.delete(xhr);
  inFlight.add(xhr);xhr.send()
 })
}
const queueHD=[];
let runningHD=0;
function dispatchHD(){
 while(runningHD<3&&queueHD.length){
  const job=queueHD.shift();
  if(job.run!==runId||(!job.priority&&!job.used())){job.reject(Error('已换页'));continue}
  runningHD++;
  job.execute().then(job.resolve,job.reject).finally(()=>{runningHD--;dispatchHD()})
 }
}
function photoURL(id,priority=false,img=null){
 verify(/^[a-f0-9]{32}$/.test(id));
 if(photoURLs.has(id))return Promise.resolve(photoURLs.get(id));
 if(working.has(id)){
  const job=working.get(id);
  if(img)job.clients.add(img);
  if(priority){
   job.priority=true;
   const at=queueHD.indexOf(job);
   if(at>0){queueHD.splice(at,1);queueHD.unshift(job)}
  }
  return job.promise
 }
 const key=albumKey,run=runId,path='media/'+id+'.bin';
 const job={run,priority,clients:new Set(img?[img]:[]),
  used(){return !this.clients.size||Array.from(this.clients).some(el=>el.isConnected&&el.dataset.media===id)},
  async execute(){
   let raw;
   try{raw=await unpack(key,await loadBytes(path,10500),'photo:'+id)}
   catch(err){
    if(run!==runId||!albumKey||(!job.priority&&!job.used()))throw err;
    await new Promise(resolve=>setTimeout(resolve,300));
    if(run!==runId)throw err;
    raw=await unpack(key,await xhrBytes(path+'?retry='+Date.now()),'photo:'+id)
   }
   if(run!==runId||!albumKey)throw Error('已锁定');
   return addURL(id,raw)
  }
 };
 job.promise=new Promise((resolve,reject)=>{job.resolve=resolve;job.reject=reject})
  .finally(()=>{if(working.get(id)===job)working.delete(id)});
 working.set(id,job);
 if(priority)queueHD.unshift(job);else queueHD.push(job);
 dispatchHD();return job.promise
}
function paintPhoto(img,manual=false){
 const id=img.dataset.media;
 if(!id||!albumKey||(!manual&&img.dataset.loaded===id))return;
 const token={},run=runId,popup=img.id==='picture',priority=popup||img.getAttribute('fetchpriority')==='high';
 const hdControl=popup?byId('retry-hd'):null;
 if(hdControl)hdControl.hidden=true;
 const current=()=>run===runId&&img.dataset.media===id&&paintJobs.get(img)===token;
 paintJobs.set(img,token);img.dataset.loaded=id;
 delete img.dataset.retry;
 let shown='',small=null,failedHD=false,previewReady=false;
 function failed(){
  if(!current())return;
  failedHD=true;
  if(shown==='preview'){
   if(hdControl)hdControl.hidden=false;
  }else if(previewReady&&!shown){
   delete img.dataset.loaded;img.dataset.retry='true';img.alt='图片暂时没打开，点此重试';
   if(hdControl)hdControl.hidden=false
  }
 }
 function show(src,quality){
  if(!current()||!src||shown==='full')return;
  shown=quality;img.dataset.quality=quality;
  img.onerror=()=>{
   if(!current()||shown!==quality)return;
   shown='';delete img.dataset.quality;
   if(quality==='full'){
    if(photoURLs.get(id)===src)photoURLs.delete(id);
    if(small)show(small,'preview');
    failed()
   }else if(failedHD)failed();
  };
  img.src=src;
  if(hdControl)hdControl.hidden=quality==='full'||!failedHD
 }
 previewURL(id).then(src=>{
  if(!current())return;
  previewReady=true;small=src;
  if(small)show(small,'preview');
  if(failedHD)failed()
 });
 photoURL(id,priority,img).then(src=>show(src,'full')).catch(failed)
}
byId('retry-hd').onclick=()=>paintPhoto(byId('picture'),true);
document.addEventListener('click',e=>{
 const picture=e.target.closest('img[data-retry]');
 if(!picture)return;
 e.stopPropagation();e.preventDefault();paintPhoto(picture,true)
},true);
window.addEventListener('online',()=>document.querySelectorAll('img[data-retry],img[data-quality="preview"]').forEach(img=>paintPhoto(img,true)));
function setMedia(img,id){
 img.onerror=null;img.removeAttribute('src');delete img.dataset.loaded;delete img.dataset.quality;delete img.dataset.retry;
 img.dataset.media=id;paintPhoto(img)
}
function imageObserver(){
 let observer;
 try{observer=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting){observer.unobserve(e.target);paintPhoto(e.target)}
 },{rootMargin:'180px'})}catch(err){}
 return {
  observe(img){if(observer)try{observer.observe(img);return}catch(err){}paintPhoto(img)},
  disconnect(){if(observer)try{observer.disconnect()}catch(err){}}
 }
}
const watches=imageObserver();
function bindPhotos(scope){
 scope.querySelectorAll('img[data-cover-art]').forEach(img=>{if(!img.getAttribute('src'))img.src=byId('cover-'+img.dataset.coverArt).src});
 scope.querySelectorAll('img[data-media]').forEach(img=>{if(img.getAttribute('fetchpriority')==='high')paintPhoto(img);else if(!img.dataset.loaded)watches.observe(img)});
}
function addEdition(data,e){
 verify(Array.isArray(e.photos)&&e.photos.length>0&&/^[a-f0-9]{16}$/.test(e.slug));
 let ch=data.chapters.find(x=>x.slug===e.slug);
 if(!ch&&e.create){
  ch={slug:e.slug,place:e.create.place,title:e.create.title,story:e.create.story,photos:[]};
  if(e.create.pin)data.pins.push({...e.create.pin,name:ch.place,slug:e.slug});
  data.chapters.push(ch);
 }
 verify(ch);
 for(const item of e.photos){
  const {src,date,caption,w,h}=item;
  verify(/^[a-f0-9]{32}$/.test(src)&&/^\d{4}\.\d{2}\.\d{2}$/.test(date)&&Number.isSafeInteger(w)&&Number.isSafeInteger(h));
  const photo={src,date,caption,w,h};
  const i=ch.photos.findIndex(p=>p.src===item.replace);
  if(item.replace&&i<0)throw Error('这张照片有两个版本，请相册主人检查更新包。');
  const raw=atob(item.data);const bytes=new Uint8Array(raw.length);
  for(let j=0;j<raw.length;j++)bytes[j]=raw.charCodeAt(j);
  verify(bytes[0]===255&&bytes[1]===216);
  addURL(src,bytes);
  if(i>=0)ch.photos.splice(i,1,photo);else ch.photos.push(photo);
  if(!ch.cover||ch.cover===item.replace||item.isCover){ch.cover=src;ch.thumb=src}
 }
 ch.photos.sort((a,b)=>a.date.localeCompare(b.date));
 const a=ch.photos[0].date,b=ch.photos[ch.photos.length-1].date;
 ch.year=a.slice(0,4);ch.date=a+(a===b?'':' — '+(a.slice(0,4)===b.slice(0,4)?b.slice(5):b));
 if(e.create)data.chapters.sort((a,b)=>a.photos[0].date.localeCompare(b.photos[0].date));
}

// Complete per-trip snapshots, with image bytes only for newly added photos.
let localChanges=[],syncedNames=[],journalDB,loadNotes=[],journalSalt='';
const packetRE=/^memo-[0-9]{13}-[a-f0-9]{12}\.bin$/;
const dayRE=/^\d{4}\.\d{2}\.\d{2}$/;
function validDay(d){
 const s=String(d).split('.').join('-');
 return dayRE.test(d)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
}
function storeOpen(){
 if(!journalDB)journalDB=new Promise((resolve,reject)=>{
  const req=indexedDB.open('journey-'+journalSalt,1);
  req.onupgradeneeded=()=>req.result.createObjectStore('sealed');
  req.onsuccess=()=>resolve(req.result);
  req.onerror=req.onblocked=()=>reject(Error('浏览器储存空间不可用'));
 });
 return journalDB;
}
async function pendingIO(type,name,bytes){
 const db=await storeOpen();
 return new Promise((resolve,reject)=>{
  const tr=db.transaction('sealed',type==='list'?'readonly':'readwrite'),st=tr.objectStore('sealed');
  const op=type==='list'?st.getAll():type==='remove'?st.delete(name):st.put({name,bytes},name);
  tr.oncomplete=()=>resolve(op.result);
  tr.onabort=tr.onerror=()=>reject(Error('保存失败，请查看浏览器是否允许网站存储，或导出加密包。'));
 });
}
function tripDate(ch){
 const dates=ch.photos.map(p=>p.date).sort(),a=dates[0]||ch.day,b=dates[dates.length-1]||a;
 verify(validDay(a)&&validDay(b));
 ch.day=a;ch.year=a.slice(0,4);ch.date=a+(a===b?'':' — '+(a.slice(0,4)===b.slice(0,4)?b.slice(5):b));
}
function applyEntry(data,e){
 if(e.v!==2){addEdition(data,e);return}
 const {rev,base,trip,media,pins,feature}=e;
 verify(/^[0-9a-f]{24}$/.test(rev)&&/^[a-f0-9]{16}$/.test(trip.slug)&&Array.isArray(trip.photos)&&Array.isArray(pins));
 const prev=data.chapters.find(c=>c.slug===trip.slug);
 if(prev&&prev.revision===rev)return;
 verify(typeof trip.place==='string'&&trip.place.length>0&&typeof trip.title==='string'&&typeof trip.story==='string');
 const next={slug:trip.slug,title:trip.title,place:trip.place,story:trip.story,note:String(trip.note||''),revision:rev,day:trip.day,archived:!!trip.archived,photos:[]};
 const decoded=[],seen=new Set();
 for(const p of trip.photos){
  const {src,w,h,caption,date}=p;
  verify(/^[0-9a-f]{32}$/.test(src)&&!seen.has(src)&&Number.isSafeInteger(w)&&w>0&&Number.isSafeInteger(h)&&h>0&&validDay(date)&&typeof caption==='string');
  seen.add(src);
  next.photos.push({src,w,h,caption,date});
  if(media[src]){
   const raw=atob(media[src]),bytes=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
   verify(bytes[0]===255&&bytes[1]===216);
   decoded.push([src,bytes])
  }
 }
 const locations=pins.map(p=>{
  verify(typeof p.name==='string'&&p.name.trim()&&Number.isFinite(p.lon)&&Math.abs(p.lon)<=180&&Number.isFinite(p.lat)&&Math.abs(p.lat)<=85);
  return {name:p.name.trim(),lat:p.lat,lon:p.lon,slug:next.slug}
 });
 tripDate(next);
 next.cover=(seen.has(trip.cover)?trip.cover:(next.photos[0]||{}).src)||'';
 next.thumb=next.cover&&prev&&next.cover===prev.cover?prev.thumb:next.cover;
 const conflict=((prev||{}).revision||'')!==base;
 if(conflict){
  next.slug=rev.slice(0,16);next.title+='（待核对）';next.archived=false;
  locations.forEach(p=>p.slug=next.slug);
  loadNotes.push('同一篇日记有其他修改，另存了一份标有「待核对」的副本。');
 }
 if(data.chapters.filter(c=>!c.archived&&c.slug!==next.slug).length===0&&next.archived)throw Error('需要保留一篇日记');
 for(const [id,bytes] of decoded)if(!photoURLs.has(id))addURL(id,bytes);
 if(!prev||conflict)data.chapters.push(next);
 else data.chapters[data.chapters.indexOf(prev)]=next;
 const first=c=>c.day||c.photos.map(p=>p.date).sort()[0]||c.date;
 data.chapters.sort((a,b)=>first(a).localeCompare(first(b)));
 const rank=new Map(data.chapters.map((c,i)=>[c.slug,i]));
 data.pins=data.pins.filter(p=>p.slug!==next.slug).concat(locations).sort((a,b)=>rank.get(a.slug)-rank.get(b.slug));
 if(!conflict&&feature!==null){
  data.heroes=data.heroes.filter(h=>h[0]!==next.slug);
  if(feature&&next.cover&&!next.archived)data.heroes.unshift([next.slug,'','50% 50%','50% 50%']);
 }
 if(prev&&!conflict&&(prev.place!==next.place||prev.cover!==next.cover||feature===true)){
  const hero=data.heroes.find(h=>h[0]===next.slug);if(hero)hero[1]='';
 }
}
async function parseEntry(key,name,bytes){
 verify(packetRE.test(name)&&decoder.decode(bytes.subarray(0,4))==='JRN1');
 return JSON.parse(decoder.decode(await unpack(key,bytes.slice(4),'edition:'+name)));
}
async function getEditions(data,key,run){
 localChanges=[];loadNotes=[];syncedNames=[];
 const current=()=>{if(run!==runId)throw Error('已锁定')};
 const pendingTask=bounded(pendingIO('list'),1650).catch(()=>null);
 let pending,complete=true;
 const confirmed=new Set();
 try{
  const names=await readTwice('editions.json',2200,bytes=>{
   const list=JSON.parse(decoder.decode(bytes));
   verify(Array.isArray(list)&&list.every(n=>packetRE.test(n))&&new Set(list).size===list.length);
   return list.sort()
  },run);
  pending=await pendingTask;current();
  for(const name of names){
   const result=await readTwice('updates/'+name,14500,async bytes=>({entry:await parseEntry(key,name,bytes),bytes}),run);
   current();
   applyEntry(data,result.entry);
   syncedNames.push(name);
   const local=pending&&pending.find(p=>p.name===name);
   if(local){
    const old=new Uint8Array(local.bytes);
    if(old.length===result.bytes.length&&old.every((b,i)=>result.bytes[i]===b)){
     confirmed.add(name);
     pendingIO('remove',name).catch(()=>{});
    }else loadNotes.push('同步包内容有差异，已保留本机副本。')
   }
  }
 }catch(err){
  current();complete=false;
 }
 pending=await pendingTask;current();
 if(!pending)loadNotes.push('暂时读不到本机修改，请保留浏览器数据。');
 for(const entry of pending||[]){
  if(confirmed.has(entry.name))continue;
  try{
   const change=await parseEntry(key,entry.name,new Uint8Array(entry.bytes));current();
   applyEntry(data,change);
   localChanges.push({name:entry.name,file:new Blob([entry.bytes],{type:'application/octet-stream'}),title:(change.trip||{}).place||'相册更新'});
  }catch(err){current();loadNotes.push('有本机更改无法恢复，已保留加密副本。')}
 }
 editionNames=syncedNames.concat(localChanges.map(p=>p.name)).sort();
 return complete
}
function downloadEntry(pack){
 const a=document.createElement('a');a.download=pack.name;a.href=URL.createObjectURL(pack.file);
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
async function pushEntry(pack,count){
 const resp=await fetch('publish/'+pack.name,{method:'POST',headers:{'Content-Type':'application/octet-stream','X-Album-Token':localPublisher.token,'X-Edition-Count':String(count)},body:pack.file});
 const info=await resp.json();if(!resp.ok||!info.ok)throw Error(info.message||'未能同步，请重试。');
}
function conceal(){
 runId++;inFlight.forEach(c=>c.abort());watches.disconnect();working.clear();previews=null;previewURLs.clear();thumbIds.clear();
 for(const task of queueHD.splice(0))task.reject(Error('已锁定'));
 showStatus('');localPublisher=null;editionNames=[];syncedNames=[];
 byId('main').textContent='';byId('opening').textContent='';
 document.title='二阳和酸酸的恋爱日记';
 byId('album-name').textContent=byId('footer-name').textContent='恋爱日记';
 byId('album-name').parentElement.setAttribute('aria-label','恋爱日记，回到首页');
 document.body.className='sealed';
 byId('album').hidden=true;byId('picture').removeAttribute('src');byId('gate').hidden=false;byId('pass').value='';
 for(const d of document.querySelectorAll('dialog[open]'))d.close();
 albumKey=null;albumState=null;localChanges=[];
 for(const url of photoURLs.values())if(url.startsWith('blob:'))URL.revokeObjectURL(url);
 photoURLs.clear();
}
byId('lock').onclick=()=>{conceal();location.reload()};
window.addEventListener('pagehide',conceal);
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
byId('peek').onclick=()=>{
 const p=byId('pass');p.type=p.type==='password'?'text':'password';
 byId('peek').setAttribute('aria-label',p.type==='password'?'显示密码':'隐藏密码');
};
function showStatus(text,action,label='重试'){
 const box=byId('sync-status'),button=byId('sync-again');
 byId('sync-text').textContent=text||'';
 button.textContent=label;button.hidden=!action;button.onclick=action||null;
 box.hidden=!text;
}
function compatibilityView(data){
 const area=byId('main');
 document.body.classList.add('simple-view','reading-only');
 byId('album-name').textContent=data.bookTitle;
 watches.disconnect();
 area.innerHTML='<section class="container simple-album"><h1>'+safe(data.bookTitle)+'</h1>'+
 data.chapters.filter(c=>!c.archived).map(c=>'<details><summary>'+safe(c.place)+' · '+safe(c.title)+'</summary><small>'+safe(c.date)+'</small><p>'+safe(c.story)+'</p>'+
 c.photos.map(p=>'<figure><img data-media="'+p.src+'" alt="'+safe(p.caption)+'"><figcaption>'+safe(p.caption)+'</figcaption></figure>').join('')+'</details>').join('')+'</section>';
 area.querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(d.open)bindPhotos(d)});
 showStatus('已打开简洁版。可点开每篇日记看照片，完整功能可用系统浏览器打开。');
}
function enableEditing(data){
 document.body.classList.remove('reading-only');
 try{
  initEditor(data);showStatus('')
 }catch(err){
  document.body.classList.add('reading-only');
  showStatus('可以正常看日记，暂时无法编辑。',()=>location.reload(),'刷新')
 }
}
// Re-read from the sealed base on every retry. Never apply an update twice.
async function openBook(key,encrypted,run,verified){
 const readBase=async()=>JSON.parse(decoder.decode(await unpack(key,encrypted,'album-v1')));
 const data=await readBase();if(run!==runId)return;verified();
 byId('enter').textContent='正在翻开日记…';
 setupPreviews(data);
 const ready=await getEditions(data,key,run);
 if(location.hostname==='127.0.0.1'){
  try{
   const s=JSON.parse(decoder.decode(await loadBytes('local-status',1800)));
   if(s.editor)localPublisher=s
  }catch(err){}
 }
 if(run!==runId)return;
 albumKey=key;albumState=data;
 byId('opening').textContent=data.opening;
 byId('gate').hidden=true;byId('album').hidden=false;document.body.className='';
 try{startJournal(data)}catch(err){compatibilityView(data);return}
 if(ready){enableEditing(data);return}
 document.body.classList.add('reading-only');
 function paused(){showStatus('暂时没读到全部更新，先看看已加载的日记。',retry,'重试同步')}
 async function retry(){
  if(run!==runId)return;
  showStatus('正在重新读取更新…');
  try{
   const fresh=await readBase();if(run!==runId)return;
   const done=await getEditions(fresh,key,run);if(run!==runId)return;
   if(done){
    Object.assign(data,fresh);
    window.dispatchEvent(new CustomEvent('journal:changed',{detail:{message:'日记已更新'}}));
    enableEditing(data);return
   }
  }catch(err){}
  if(run===runId)paused()
 }
 paused()
}
byId('unlock').onsubmit=async ev=>{
 ev.preventDefault();
 const button=byId('enter'),msg=byId('error'),input=byId('pass');
 if(button.disabled)return;
 const run=++runId;
 button.disabled=true;button.textContent='正在打开…';msg.textContent='';
 let step=0;
 try{
  if(!window.crypto||!window.crypto.subtle)throw Error('请从右上角菜单选择「在浏览器打开」。');
  const packed=unpackBase();
  verify(decoder.decode(packed.slice(0,4))==='JRN1');
  const pass=input.value.trim().toUpperCase().replace(/[\s-]/g,'').replace(/(.{5})(?=.)/g,'$1-');
  input.value='';input.type='password';byId('peek').setAttribute('aria-label','显示密码');
  const base=await crypto.subtle.importKey('raw',enc(pass),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:packed.slice(4,20),iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  if(run!==runId)return;
  step=1;
  journalSalt=Array.from(packed.slice(4,20)).join('-');
  await openBook(key,packed.slice(20),run,()=>{step=2});
 }catch(err){
  if(run!==runId)return;
  conceal();
  msg.textContent=step===1?'密码不对，请再试一次。':step===2?'请点右上角「…」，在浏览器打开日记。':'当前浏览器未能打开日记，请用系统浏览器重试。';
  if(step===1)input.focus();
 }finally{button.disabled=false;button.textContent='翻开日记　→'}
};
byId('enter').textContent='翻开日记　→';byId('enter').disabled=false;
