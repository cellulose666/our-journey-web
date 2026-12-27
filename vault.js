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
async function getEditions(data,key){
 const response=await loadBytes('editions.json?t='+Date.now());
 const names=JSON.parse(decoder.decode(response));
 verify(Array.isArray(names));
 for(const name of names.sort()){
  verify(/^memo-[0-9]{13}-[a-f0-9]{12}\.bin$/.test(name));
  const bin=await loadBytes('updates/'+name);
  verify(decoder.decode(bin.subarray(0,4))==='JRN1');
  addEdition(data,JSON.parse(decoder.decode(await unpack(key,bin.slice(4),'edition:'+name))));
 }
 return names;
}
function conceal(){
 document.title='恋爱日记';
 byId('album-name').textContent=byId('footer-name').textContent='恋爱日记';
 byId('album-name').parentElement.setAttribute('aria-label','恋爱日记，回到首页');
 document.body.className='sealed';
 byId('album').hidden=true;byId('gate').hidden=false;byId('pass').value='';
 for(const d of document.querySelectorAll('dialog[open]'))d.close();
 albumKey=null;albumState=null;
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
  editionNames=await getEditions(data,key);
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
 }finally{button.disabled=false;button.textContent='打开相册　→'}
};
