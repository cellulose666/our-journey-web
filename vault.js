'use strict';
const byId=id=>document.getElementById(id);
const utf8=new TextEncoder(), decoder=new TextDecoder();
const enc=s=>utf8.encode(s);
const randhex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let photoURLs=new Map(),working=new Map(),albumState,localPublisher,editionNames=[],albumKey;
function verify(x){if(!x)throw new Error('数据格式不正确，请刷新重试。')}
async function loadBytes(url){
 const r=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
 if(!r.ok)throw new Error('未能载入相册，请检查连接后重试。');
 return new Uint8Array(await r.arrayBuffer());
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
function addURL(id,bytes){
 const url=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));photoURLs.set(id,url);return url;
}
function photoURL(id){
 verify(/^[a-f0-9]{32}$/.test(id));
 if(photoURLs.has(id))return Promise.resolve(photoURLs.get(id));
 if(!working.has(id))working.set(id,(async()=>{
  const bytes=await loadBytes('media/'+id+'.bin');
  return addURL(id,await unpack(albumKey,bytes,'photo:'+id));
 })().finally(()=>working.delete(id)));
 return working.get(id);
}
function paintPhoto(img){
 const id=img.dataset.media;
 if(!id||img.dataset.loaded===id)return;
 img.dataset.loaded=id;
 photoURL(id).then(url=>{if(img.dataset.media===id)img.src=url}).catch(()=>{
  delete img.dataset.loaded;
  img.alt='加载失败，点此重试';
  img.addEventListener('click',()=>paintPhoto(img),{once:true});
 });
}
function setMedia(img,id){img.removeAttribute('src');delete img.dataset.loaded;img.dataset.media=id;paintPhoto(img)}
const watches=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){watches.unobserve(e.target);paintPhoto(e.target)}},{rootMargin:'540px'});
function bindPhotos(scope){
 scope.querySelectorAll('img[data-media]').forEach(img=>{if(img.fetchPriority==='high')paintPhoto(img);else if(!img.dataset.loaded)watches.observe(img)});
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
 const a=ch.photos[0].date,b=ch.photos.at(-1).date;
 ch.year=a.slice(0,4);ch.date=a+(a===b?'':' — '+(a.slice(0,4)===b.slice(0,4)?b.slice(5):b));
 if(e.create)data.chapters.sort((a,b)=>a.photos[0].date.localeCompare(b.photos[0].date));
}

// Complete per-trip snapshots, with image bytes only for newly added photos.
let localChanges=[],syncedNames=[],journalDB,loadNotes=[],journalSalt='';
const packetRE=/^memo-[0-9]{13}-[a-f0-9]{12}\.bin$/;
const dayRE=/^\d{4}\.\d{2}\.\d{2}$/;
function validDay(d){
 const s=String(d).replaceAll('.','-');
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
 const dates=ch.photos.map(p=>p.date).sort(),a=dates[0]||ch.day,b=dates.at(-1)||a;
 verify(validDay(a)&&validDay(b));
 ch.day=a;ch.year=a.slice(0,4);ch.date=a+(a===b?'':' — '+(a.slice(0,4)===b.slice(0,4)?b.slice(5):b));
}
function applyEntry(data,e){
 if(e.v!==2){addEdition(data,e);return}
 const {rev,base,trip,media,pins,feature}=e;
 verify(/^[0-9a-f]{24}$/.test(rev)&&/^[a-f0-9]{16}$/.test(trip.slug)&&Array.isArray(trip.photos)&&Array.isArray(pins));
 const prev=data.chapters.find(c=>c.slug===trip.slug);
 if(prev?.revision===rev)return;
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
 next.cover=(seen.has(trip.cover)?trip.cover:next.photos[0]?.src)||'';
 next.thumb=next.cover&&next.cover===prev?.cover?prev.thumb:next.cover;
 const conflict=(prev?.revision||'')!==base;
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
async function getEditions(data,key){
 const response=await loadBytes('editions.json?t='+Date.now());
 const names=JSON.parse(decoder.decode(response));verify(Array.isArray(names)&&names.every(n=>packetRE.test(n)));
 syncedNames=names.sort();localChanges=[];loadNotes=[];
 for(const name of syncedNames){
  const bytes=await loadBytes('updates/'+name);
  applyEntry(data,await parseEntry(key,name,bytes));
 }
 let pending=[];
 try{pending=await pendingIO('list')}catch{loadNotes.push('浏览器存储不可用，可以导出加密包。')}
 for(const entry of pending){
  if(names.includes(entry.name)){await pendingIO('remove',entry.name).catch(()=>{});continue}
  try{
   const change=await parseEntry(key,entry.name,new Uint8Array(entry.bytes));
   applyEntry(data,change);
   localChanges.push({name:entry.name,file:new Blob([entry.bytes],{type:'application/octet-stream'}),title:change.trip?.place||'相册更新'});
  }catch{loadNotes.push('有本机更改无法恢复，已保留加密副本。')}
 }
 return [...names,...localChanges.map(p=>p.name)].sort();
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
 document.title='二阳和酸酸的恋爱日记';
 byId('album-name').textContent=byId('footer-name').textContent='恋爱日记';
 byId('album-name').parentElement.setAttribute('aria-label','恋爱日记，回到首页');
 document.body.className='sealed';
 byId('album').hidden=true;byId('gate').hidden=false;byId('pass').value='';
 for(const d of document.querySelectorAll('dialog[open]'))d.close();
 albumKey=null;albumState=null;localChanges=[];
 for(const url of photoURLs.values())URL.revokeObjectURL(url);
 photoURLs.clear();
}
byId('lock').onclick=()=>{conceal();location.reload()};
window.addEventListener('pagehide',conceal);
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
byId('peek').onclick=()=>{
 const p=byId('pass');p.type=p.type==='password'?'text':'password';
 byId('peek').setAttribute('aria-label',p.type==='password'?'显示密码':'隐藏密码');
};
byId('unlock').onsubmit=async ev=>{
 ev.preventDefault();
 const button=byId('enter'),msg=byId('error'),input=byId('pass');
 if(button.disabled)return;
 button.disabled=true;button.textContent='正在打开…';msg.textContent='';
 let step=0;
 try{
  if(!window.crypto?.subtle)throw Error('请使用新版浏览器通过 HTTPS 打开。');
  const packed=await loadBytes('vault.bin');
  verify(decoder.decode(packed.slice(0,4))==='JRN1');
  const pass=input.value.trim().toUpperCase().replace(/[\s-]/g,'').replace(/(.{5})(?=.)/g,'$1-');
  input.value='';input.type='password';byId('peek').setAttribute('aria-label','显示密码');
  const base=await crypto.subtle.importKey('raw',enc(pass),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:packed.slice(4,20),iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  step=1;
  const manifest=await unpack(key,packed.slice(20),'album-v1');
  step=2;
  const data=JSON.parse(decoder.decode(manifest));
  journalSalt=Array.from(packed.slice(4,20)).join('-');editionNames=await getEditions(data,key);
  if(location.hostname==='127.0.0.1'){
   try{const s=await (await fetch('local-status',{cache:'no-store'})).json();if(s.editor)localPublisher=s}catch{}
  }
  albumKey=key;albumState=data;
  byId('opening').textContent=data.opening;
  byId('gate').hidden=true;byId('album').hidden=false;document.body.className='';
  startJournal(data);initEditor(data);
 }catch(err){
  conceal();
  msg.textContent=step===1?'密码不对，请再试一次。':step===2?'未能读完相册，请稍后刷新重试。':err.message;
  input.focus();
 }finally{button.disabled=false;button.textContent='翻开日记　→'}
};
