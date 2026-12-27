"use strict";
function initEditor(data){
 const ed=byId('editor'),chs=data.chapters,local=!!localPublisher,canPush=!!localPublisher?.online;
 const actionURL='https://github.com/cellulose666/our-journey-web/upload/main/updates';
 let mode='add',pending=[],replaceId='',pack=null,busy=false,done=false,recipe=null;
 const $e=id=>ed.querySelector('#'+id);
 const message=s=>$e('ed-msg').textContent=s;
 function clearPhotos(){pending.forEach(p=>URL.revokeObjectURL(p.url));pending=[]}
 const current=()=>chs.find(c=>c.slug===$e('which').value);
 function state(){
  const create=mode==='new',swap=mode==='swap';
  $e('chooseTrip').hidden=create;$e('newTrip').hidden=!create;
  $e('targetArea').hidden=!swap;$e('files').multiple=!swap;
  $e('pickTitle').textContent=swap?'选择一张新照片':'选择照片';
  $e('uploadBox').hidden=swap&&!replaceId;
  $e('saveEd').textContent=canPush?'保存并同步':'下载加密更新包';
  ed.querySelectorAll('[data-op]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.op===mode)));
  const list=$e('targets');list.replaceChildren();
  if(swap){
   const c=current();
   for(const p of c.photos){
    const button=document.createElement('button');button.type='button';button.setAttribute('aria-pressed',String(p.src===replaceId));
    const im=new Image();im.dataset.media=p.src;im.alt=p.caption;button.append(im);
    button.onclick=()=>{replaceId=p.src;clearPhotos();state();$e('uploadBox').scrollIntoView({block:'nearest'})};
    list.append(button);
   }
   bindPhotos(list);
  }
  previews();message('');
 }
 function previews(){
  const list=$e('pending');list.replaceChildren();
  pending.forEach((p,i)=>{
    const row=document.createElement('div');row.className='ed-choice';
    const pic=new Image();pic.src=p.url;pic.alt='待上传的第 '+(i+1)+' 张照片';row.append(pic);
    const info=document.createElement('div');
    const desc=document.createElement('input');desc.type='text';desc.maxLength=75;desc.placeholder='给这一刻写句话';desc.setAttribute('aria-label','照片配文');desc.value=p.caption;desc.oninput=()=>p.caption=desc.value;
    const date=document.createElement('input');date.type='date';date.setAttribute('aria-label','照片日期');date.value=p.date;date.min=data.together;date.oninput=()=>p.date=date.value;
    info.append(desc,date);row.append(info);
    const drop=document.createElement('button');drop.type='button';drop.textContent='移除';drop.onclick=()=>{URL.revokeObjectURL(p.url);pending.splice(i,1);previews()};row.append(drop);list.append(row);
  });
  $e('asCover').hidden=pending.length===0;
  $e('saveEd').disabled=busy||!pending.length;
 }
 function open(){
  done=false;pack=null;mode='add';replaceId='';clearPhotos();
  ed.innerHTML=`<form id="ed-form" novalidate>
    <div class="ed-top"><h2>管理照片</h2><button type="button" id="edClose" aria-label="关闭管理">×</button></div>
    <div id="ed-switch" class="ed-switch"><button type="button" data-op="add">添加照片</button><button type="button" data-op="swap">替换照片</button><button type="button" data-op="new">新建行记</button></div>
    <label id="chooseTrip">选择行记<select id="which"></select></label>
    <div id="newTrip" hidden><div class="ed-fields"><label>地点<input id="ed-place" maxlength="26" placeholder="城市或景点"></label><label>标题<input id="ed-title" maxlength="40" placeholder="这一站的名字"></label></div>
    <label>行记<textarea id="ed-story" maxlength="400" rows="2" placeholder="想记住的那一天……"></textarea></label>
    <label>地图标记（可选）<select id="ed-city"><option value="">暂不标记</option><option value="custom">填写城市经纬度</option></select></label>
    <div class="ed-fields" id="geo" hidden><label>城市经度<input id="lon" type="number" step="0.01" placeholder="东经"></label><label>城市纬度<input id="lat" type="number" step="0.01" placeholder="北纬"></label></div></div>
    <div id="targetArea" hidden><p class="ed-note">先点选要替换的旧照片</p><div id="targets" class="ed-choices"></div></div>
    <button type="button" id="uploadBox" class="ed-upload"><strong id="pickTitle">选择照片</strong><small>JPG、PNG 或 WebP · 自动缩小并移除定位信息</small></button>
    <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden id="files">
    <div id="pending"></div>
    <label id="asCover"><input type="checkbox" id="setCover"> 将本次第一张设为行记封面</label>
    <div class="ed-note" id="flow"></div>
    <div role="status" id="ed-msg"></div>
    <button id="saveEd" type="submit" class="publish-btn">保存并同步</button>
    <div class="ed-guide" id="guide" hidden></div>
  </form>`;
  for(const c of chs)$e('which').add(new Option(c.place+' · '+c.title,c.slug));
  const selected=chs.find(c=>location.hash==='#trip/'+c.slug)||chs.at(-1);$e('which').value=selected.slug;
  const names=new Set();data.pins.forEach((p,i)=>{if(!names.has(p.name)){$e('ed-city').add(new Option(p.name,''+i));names.add(p.name)}});
  $e('ed-city').onchange=()=>{$e('geo').hidden=$e('ed-city').value!=='custom'};
  $e('flow').textContent=(canPush?'保存后自动发布加密更新，其他设备稍后刷新即可查看。':(local?'本次没有连上 GitHub。':'')+'可以先预览，再下载一个加密包，登录站点所属的 GitHub 账号上传该包即可同步。')+'请核对日期和配文。替换后，旧版本仍可能留在 Git 历史里。';
  $e('edClose').onclick=()=>{if(!busy)ed.close()};
  ed.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{if(busy||mode===b.dataset.op)return;mode=b.dataset.op;clearPhotos();replaceId='';state()});
  $e('which').onchange=()=>{replaceId='';clearPhotos();state()};
  $e('uploadBox').onclick=()=>$e('files').click();
  $e('files').onchange=choose;$e('ed-form').onsubmit=submit;
  ed.showModal();state();ed.scrollTop=0;
 }
 async function prepare(file){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>40*1024*1024)throw Error('请使用 40 MB 以内的 JPG、PNG 或 WebP 图片。');
  const raw=URL.createObjectURL(file);
  let b;
  try{b=new Image();b.src=raw;await b.decode()}catch{throw Error('这张图片无法读取，请换用 JPG、PNG 或 WebP。')}finally{URL.revokeObjectURL(raw)}
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false});
  const ratio=Math.min(1,1920/Math.max(b.width,b.height));
  canvas.width=Math.max(1,Math.round(b.width*ratio));canvas.height=Math.max(1,Math.round(b.height*ratio));
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(b,0,0,canvas.width,canvas.height);
  const img=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.86));
  if(!img)throw Error('图片处理失败，请选择较小的图片。');
  const date=new Date(file.lastModified||Date.now());
  const day=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  const old=mode==='swap'?current().photos.find(p=>p.src===replaceId):null;
  return {img,url:URL.createObjectURL(img),w:canvas.width,h:canvas.height,caption:old?.caption||'',date:old?old.date.replaceAll('.','-'):day};
 }
 function freeze(x){
  busy=x;ed.querySelectorAll('button,input,select,textarea').forEach(b=>b.disabled=x);
  $e('saveEd').disabled=x||!pending.length;
 }
 async function choose(ev){
  const files=[...ev.target.files];ev.target.value='';if(!files.length||busy)return;
  if(mode==='swap')clearPhotos();
  if(files.length+pending.length>15){message('每批最多 15 张照片，请分次添加。');return}
  freeze(true);
  try{message('正在处理图片…');for(const f of files)pending.push(await prepare(f));message('日期默认取自文件或被替换的照片，请核对后再保存。')}catch(e){message(e.message)}
  finally{freeze(false);previews()}
 }
 async function makeRecipe(){
  const isNew=mode==='new';
  const r={slug:isNew?randhex(8):current().slug,photos:[]};
  if(isNew){
   const place=$e('ed-place').value.trim(),title=$e('ed-title').value.trim(),story=$e('ed-story').value.trim();
   if(!place||!title)throw Error('请填写地点和行记标题。');
   r.create={place,title,story};
   const city=$e('ed-city').value;
   if(city!==''){
    const pt=city==='custom'?{lat:parseFloat($e('lat').value),lon:parseFloat($e('lon').value)}:data.pins[+city];
    if(!(pt.lon>=73&&pt.lon<=136&&pt.lat>=18&&pt.lat<=54))throw Error('请核对城市经度和纬度，或先选择暂不标记。');
    r.create.pin={lat:+pt.lat.toFixed(2),lon:+pt.lon.toFixed(2)};
   }
  }
  for(const p of pending){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(p.date)||p.date<data.together)throw Error('请核对照片日期，应在纪念日当天或之后。');
    const encoded=await new Promise((resolve,reject)=>{const rd=new FileReader();rd.onload=()=>resolve(rd.result.split(',')[1]);rd.onerror=()=>reject(Error('无法读取图片'));rd.readAsDataURL(p.img)});
    r.photos.push({src:randhex(16),date:p.date.replaceAll('-','.'),caption:p.caption.trim()||r.create?.title||current().title,w:p.w,h:p.h,data:encoded,replace:mode==='swap'?replaceId:'',isCover:!r.photos.length&&$e('setCover').checked});
  }
  return r;
 }
 function download(){
  const a=document.createElement('a');a.download=pack.name;const href=URL.createObjectURL(pack.file);a.href=href;a.click();setTimeout(()=>URL.revokeObjectURL(href),60000);
 }
 async function submit(ev){
  ev.preventDefault();if(busy||!pending.length)return;
  freeze(true);
  try{
   message('正在加密…');
   if(!pack){recipe=await makeRecipe();pack=await sealEdition(recipe)}
   if(canPush){
    message('正在发布加密更新，请保持窗口打开…');
    const res=await fetch('publish/'+pack.name,{method:'POST',headers:{'Content-Type':'application/octet-stream','X-Album-Token':localPublisher.token,'X-Edition-Count':String(pack.count)},body:pack.file});
    const info=await res.json();if(!res.ok||!info.ok)throw Error(info.message||'未能同步。');
    done=true;busy=false;ed.close();location.hash='trip/'+recipe.slug;location.reload();
   }else{
    download();
    message('加密更新包已生成，还没有同步。');
    const guide=$e('guide');guide.hidden=false;
    guide.innerHTML='<b>将更新同步到网站</b><br>1. 用网站所有者账号登录 GitHub，点 <a href="'+actionURL+'" target="_blank" rel="noopener noreferrer">上传加密包 ↗</a>。<br>2. 只上传刚下载的 <code>'+pack.name+'</code>，保持文件名不变。<br>3. 点 Commit changes，稍等片刻，再刷新相册。请勿上传原图或相册密码。';
    guide.scrollIntoView({block:'nearest'});
    $e('saveEd').textContent='重新下载加密包';
   }
  }catch(e){message(pack&&canPush?'未能确认同步，请重试或检查 GitHub。'+(e.message||''):e.message)}
  finally{
   if(!pack)freeze(false);
   else{busy=false;$e('edClose').disabled=false;$e('saveEd').disabled=false;if(canPush)$e('saveEd').textContent='重试同步'}
  }
 }
 ed.oncancel=e=>{if(busy)e.preventDefault()};
 ed.onclose=()=>{clearPhotos();pack=null;ed.replaceChildren()};
 byId('manage').onclick=open;
}
