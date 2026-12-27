'use strict';
/* City points adapted from https://github.com/zhuyf8899/China_City_Geolocation_List
   Historic name/coordinate fixes and supplemental approximate points via Wikipedia location infoboxes.
MIT License

Copyright (c) 2017 ZhuYifan

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
/* CITY_CATALOG_START */
const journalPlaces=[["喀什",75.98,39.47],["克孜勒苏柯尔克孜",76.2,39.76],["和田",79.92,37.12],["阿里",80.1,32.5],["阿克苏",80.27,41.17],["伊犁",81.32,43.92],["博尔塔拉",82.07,44.9],["塔城",82.98,46.75],["克拉玛依",84.87,45.6],["巴音郭楞",86.15,41.77],["昌吉",87.3,44.02],["乌鲁木齐",87.6,43.8],["阿勒泰",88.13,47.85],["日喀则",88.88,29.27],["吐鲁番",89.17,42.95],["拉萨",91.13,29.65],["山南",91.77,29.23],["那曲",92.07,31.48],["哈密",93.52,42.83],["林芝",94.37,29.68],["敦煌",94.66,40.14],["玉树",97.02,33],["昌都",97.18,31.13],["海西",97.37,37.37],["嘉峪关",98.27,39.8],["腾冲",98.48,25.02],["酒泉",98.52,39.75],["德宏",98.58,24.43],["怒江",98.85,25.85],["保山",99.17,25.12],["迪庆",99.7,27.83],["香格里拉",99.7,27.82],["临沧",100.08,23.88],["青海湖",100.13,37],["玉龙雪山",100.17,27.1],["洱海",100.19,25.76],["大理",100.23,25.6],["果洛",100.23,34.48],["丽江",100.23,26.88],["丽江古城",100.23,26.87],["稻城",100.3,29.04],["张掖",100.45,38.93],["普洱",100.73,23.43],["西双版纳",100.8,22.02],["泸沽湖",100.8,27.7],["海北",100.9,36.97],["楚雄",101.55,25.03],["阿坝",101.7,32.9],["攀枝花",101.72,26.58],["西宁",101.78,36.62],["康定",101.96,30],["甘孜",101.97,30.05],["黄南",102.02,35.52],["海东",102.12,36.5],["金昌",102.18,38.5],["西昌",102.26,27.89],["凉山",102.27,27.9],["玉溪",102.55,24.35],["武威",102.63,37.93],["昆明",102.72,25.05],["四姑娘山",102.9,31.11],["甘南",102.91,34.98],["雅安",103,29.98],["临夏",103,35.5],["峨眉山",103.33,29.52],["红河",103.4,23.37],["青城山",103.56,30.91],["都江堰",103.65,30.99],["昭通",103.72,27.33],["乐山",103.77,29.57],["曲靖",103.8,25.5],["兰州",103.82,36.07],["眉山",103.83,30.05],["九寨沟",103.9,33.2],["成都",104.07,30.67],["白银",104.18,36.55],["三星堆",104.2,30.99],["文山",104.25,23.37],["广汉",104.25,30.99],["德阳",104.38,31.13],["宜宾",104.55,28.7],["定西",104.62,35.58],["资阳",104.63,30.13],["绵阳",104.73,31.47],["江油",104.76,31.77],["自贡",104.78,29.35],["六盘水",104.83,26.6],["陇南",104.92,33.4],["内江",105.05,29.58],["中卫",105.18,37.52],["毕节",105.28,27.3],["泸州",105.43,28.87],["黔西南",105.56,25.41],["遂宁",105.57,30.52],["阿拉善盟",105.67,38.83],["黄果树瀑布",105.67,25.99],["天水",105.72,34.58],["广元",105.83,32.43],["安顺",105.95,26.25],["南充",106.08,30.78],["吴忠",106.2,37.98],["固原",106.28,36],["银川",106.28,38.47],["石嘴山",106.38,39.02],["重庆",106.55,29.57],["百色",106.62,23.9],["贵阳",106.63,26.65],["广安",106.63,30.47],["平凉",106.67,35.55],["巴中",106.77,31.85],["乌海",106.82,39.67],["遵义",106.92,27.73],["汉中",107.02,33.07],["宝鸡",107.13,34.37],["崇左",107.37,22.4],["巴彦淖尔",107.42,40.75],["达州",107.5,31.22],["黔南",107.52,26.27],["庆阳",107.63,35.73],["黔东南",107.97,26.58],["河池",108.07,24.7],["防城港",108.35,21.7],["南宁",108.37,22.82],["钦州",108.62,21.95],["咸阳",108.7,34.33],["西安",108.93,34.27],["铜川",108.93,34.9],["安康",109.02,32.68],["北海",109.12,21.48],["来宾",109.23,23.73],["柳州",109.42,24.33],["恩施",109.47,30.3],["延安",109.48,36.6],["三亚",109.5,18.25],["渭南",109.5,34.5],["贵港",109.6,23.1],["凤凰古城",109.6,27.95],["榆林",109.73,38.28],["湘西",109.73,28.32],["鄂尔多斯",109.8,39.62],["包头",109.83,40.65],["商洛",109.93,33.87],["怀化",110,27.57],["华山",110.08,34.48],["玉林",110.17,22.63],["桂林",110.28,25.28],["海口",110.32,20.03],["湛江",110.35,21.27],["张家界",110.47,29.13],["阳朔",110.5,24.78],["十堰",110.78,32.65],["茂名",110.92,21.67],["运城",110.98,35.02],["吕梁",111.13,37.52],["三门峡",111.2,34.78],["梧州",111.27,23.48],["宜昌",111.28,30.7],["邵阳",111.47,27.25],["临汾",111.52,36.08],["贺州",111.55,24.42],["永州",111.62,26.43],["常德",111.68,29.05],["呼和浩特",111.73,40.83],["阳江",111.98,21.87],["娄底",112,27.73],["云浮",112.03,22.92],["襄阳",112.12,32.01],["平遥古城",112.15,37.2],["荆门",112.2,31.03],["荆州",112.23,30.33],["益阳",112.32,28.6],["朔州",112.43,39.33],["洛阳",112.45,34.62],["肇庆",112.47,23.05],["太原",112.55,37.87],["衡阳",112.57,26.9],["忻州",112.73,38.42],["晋中",112.75,37.68],["晋城",112.83,35.5],["长沙",112.93,28.23],["湘潭",112.95,27.78],["郴州",113.02,25.78],["清远",113.03,23.7],["长治",113.03,36.05],["江门",113.08,22.58],["佛山",113.12,23.02],["乌兰察布",113.12,40.98],["株洲",113.13,27.72],["岳阳",113.13,29.36],["平顶山",113.18,33.77],["焦作",113.25,35.22],["广州",113.27,23.13],["随州",113.37,31.72],["大同",113.37,40.1],["中山",113.39,22.52],["澳门",113.55,22.2],["五台山",113.56,39.08],["阳泉",113.57,37.85],["珠海",113.57,22.27],["韶关",113.6,24.82],["郑州",113.62,34.75],["悬空寺",113.7,39.67],["东莞",113.75,23.05],["新乡",113.8,35.2],["许昌",113.83,34],["萍乡",113.85,27.63],["孝感",113.92,30.93],["漯河",114.02,33.58],["驻马店",114.02,32.98],["深圳",114.05,22.55],["信阳",114.07,32.13],["香港",114.16,22.29],["鹤壁",114.28,35.75],["武汉",114.3,30.6],["开封",114.3,34.8],["咸宁",114.32,29.85],["安阳",114.38,36.1],["宜春",114.38,27.8],["惠州",114.42,23.12],["邢台",114.48,37.07],["邯郸",114.48,36.62],["石家庄",114.52,38.05],["周口",114.65,33.62],["河源",114.7,23.73],["黄冈",114.87,30.45],["张家口",114.88,40.82],["鄂州",114.88,30.4],["吉安",114.9,27.05],["新余",114.92,27.82],["赣州",114.93,25.83],["黄石",115.03,30.2],["濮阳",115.03,35.77],["汕尾",115.37,22.78],["保定",115.47,38.87],["菏泽",115.58,35.26],["商丘",115.65,34.45],["衡水",115.68,37.73],["亳州",115.78,33.85],["阜阳",115.82,32.9],["南昌",115.85,28.68],["九江",115.88,29.62],["聊城",115.98,36.45],["庐山",115.99,29.56],["八达岭",116.01,40.35],["锡林郭勒",116.07,43.95],["梅州",116.12,24.28],["德州",116.3,37.45],["抚州",116.35,28],["揭阳",116.37,23.55],["故宫",116.39,39.92],["北京",116.4,39.9],["六安",116.5,31.77],["济宁",116.58,35.42],["潮州",116.62,23.67],["汕头",116.68,23.35],["廊坊",116.7,39.52],["淮北",116.8,33.95],["沧州",116.83,38.3],["宿州",116.98,33.63],["济南",116.98,36.67],["淮南",117,32.63],["龙岩",117.03,25.1],["安庆",117.05,30.53],["鹰潭",117.07,28.27],["泰安",117.08,36.2],["泰山",117.11,36.26],["景德镇",117.17,29.27],["徐州",117.18,34.27],["天津",117.2,39.12],["合肥",117.25,31.83],["枣庄",117.32,34.82],["蚌埠",117.38,32.92],["池州",117.48,30.67],["三明",117.62,26.27],["漳州",117.65,24.52],["莱芜",117.67,36.22],["武夷山",117.68,27.72],["铜陵",117.78,30.95],["巢湖",117.87,31.6],["上饶",117.92,28.43],["承德",117.93,40.97],["滨州",117.97,37.38],["淄博",118.05,36.82],["鼓浪屿",118.06,24.45],["厦门",118.08,24.48],["南平",118.17,26.65],["唐山",118.2,39.63],["宿迁",118.28,33.97],["金门",118.32,24.43],["滁州",118.32,32.3],["黄山",118.33,29.72],["临沂",118.35,35.05],["马鞍山",118.5,31.7],["芜湖",118.57,31.15],["泉州",118.67,24.88],["东营",118.67,37.43],["宣城",118.75,30.95],["南京",118.78,32.07],["衢州",118.87,28.93],["赤峰",118.92,42.27],["莆田",119,25.43],["淮安",119.02,33.62],["潍坊",119.15,36.7],["连云港",119.22,34.6],["福州",119.3,26.08],["扬州",119.4,32.4],["镇江",119.45,32.2],["日照",119.52,35.42],["宁德",119.52,26.67],["连江",119.53,26.2],["澎湖",119.58,23.58],["秦皇岛",119.6,39.93],["金华",119.65,29.08],["呼伦贝尔",119.77,49.22],["丽水",119.92,28.45],["泰州",119.92,32.45],["常州",119.95,31.78],["湖州",120.08,30.9],["西湖",120.14,30.25],["杭州",120.15,30.28],["盐城",120.15,33.35],["无锡",120.3,31.57],["台南",120.32,23.32],["高雄",120.37,22.63],["青岛",120.38,36.07],["嘉义",120.43,23.48],["朝阳",120.47,41.58],["绍兴",120.47,30.08],["屏东",120.48,22.67],["乌镇",120.49,30.74],["彰化",120.53,24.08],["云林",120.53,23.72],["苏州",120.58,31.3],["南投",120.67,23.92],["台中",120.67,24.15],["温州",120.7,28],["嘉兴",120.75,30.75],["苗栗",120.8,24.53],["葫芦岛",120.83,40.72],["周庄",120.85,31.11],["南通",120.88,31.98],["西塘",120.89,30.95],["新竹",120.95,24.82],["锦州",121.13,41.1],["台东",121.15,22.75],["桃园",121.3,24.97],["台州",121.43,28.68],["烟台",121.43,37.45],["台北",121.47,25.02],["上海",121.47,31.23],["新北",121.47,25.01],["外滩",121.49,31.24],["花莲",121.6,23.98],["大连",121.62,38.92],["基隆",121.73,25.13],["阜新",121.75,42.07],["宜兰",121.75,24.77],["盘锦",122.07,41.12],["兴安盟",122.09,46.07],["威海",122.12,37.52],["舟山",122.2,30],["营口",122.23,40.67],["通辽",122.27,43.62],["白城",122.83,45.62],["鞍山",122.98,41.1],["辽阳",123.07,41.22],["沈阳",123.43,41.8],["本溪",123.77,41.3],["铁岭",123.83,42.3],["抚顺",123.9,41.88],["齐齐哈尔",123.95,47.33],["大兴安岭",124.12,50.42],["四平",124.35,43.17],["丹东",124.38,40.13],["松原",124.82,45.13],["大庆",125.03,46.58],["辽源",125.13,42.88],["长春",125.32,43.9],["通化",125.93,41.73],["白山",126.42,41.93],["哈尔滨",126.53,45.8],["吉林市",126.55,43.83],["绥化",126.98,46.63],["黑河",127.48,50.25],["伊春",128.9,47.73],["延边",129.5,42.88],["牡丹江",129.6,44.58],["鹤岗",130.27,47.33],["佳木斯",130.37,46.82],["七台河",130.95,45.78],["鸡西",130.97,45.3],["双鸭山",131.15,46.63]];
/* CITY_CATALOG_END */

function createPlacePicker(host, initialPins=[], knownPins=[], onChange=()=>{}){
 const neat=p=>({name:String(p.name||'').trim(),lon:+p.lon,lat:+p.lat});
 const valid=p=>p.name&&Number.isFinite(p.lon)&&Number.isFinite(p.lat)&&Math.abs(p.lon)<=180&&Math.abs(p.lat)<=85;
 const pins=initialPins.map(neat).filter(valid), favorites=[...new Map(knownPins.slice().reverse().map(neat).filter(valid).map(p=>[p.name,p])).values()];
 const catalog=journalPlaces.map(([name,lon,lat])=>({name,lon,lat}));
 const all=[...new Map([...favorites,...catalog].reverse().map(p=>[p.name,p])).values()].reverse();
 const make=(tag,par,cls,txt)=>{
  const el=document.createElement(tag);el.className='cp-'+cls;
  if(txt!==undefined)el.textContent=txt;
  par.append(el);return el
 };
 const button=(par,cls,txt,handler,hint)=>{
  const el=make('button',par,cls,txt);el.type='button';el.onclick=handler;
  if(hint){el.setAttribute('aria-label',hint);el.title=hint}
  return el
 };
 function field(parent,placeholder){
  const el=make('input',parent,'text');el.type='text';el.autocomplete='off';el.placeholder=placeholder;
  el.setAttribute('aria-label',placeholder);el.maxLength=32;
  return el
 }
 const copy=()=>pins.map(neat);
 const shell=make('div',host,'shell'),line=make('div',shell,'pins'),row=make('div',shell,'row');
 const input=field(row,'搜城市、景点或去过的地方');
 const draw=button(row,'btn','地图选点',()=>openMap(-1,null));
 const suggestions=make('div',shell,'results'), msg=make('div',shell,'msg'),panel=make('div',shell,'panel');
 msg.setAttribute('role','status');panel.hidden=suggestions.hidden=true;
 const note=s=>msg.textContent=s;
 let observer=null, editing=-1, notify=onChange;
 function closeMap(){
  if(observer)observer.disconnect();observer=null;panel.textContent='';panel.hidden=true;
  row.hidden=false;editing=-1;note('');
 }
 function changed(){
  closeMap();input.value='';suggestions.hidden=true;paint();notify(copy())
 }
 function paint(){
  line.textContent='';
  line.hidden=!pins.length;
  pins.forEach((p,i)=>{
   const chip=make('div',line,'chip');
   const edit=button(chip,'edit','',()=>openMap(i,p),'编辑地点「'+p.name+'」');
   make('span',edit,'rank',i+1);make('span',edit,'name',p.name);
   const remove=button(chip,'remove','×',()=>{
    pins.splice(i,1);changed();
   },'移除地点「'+p.name+'」')
  });
 }
 function choose(p){
  if(pins.some(t=>t.name===p.name)){note('这一站已经在行记里啦。');return}
  pins.push(neat(p));changed();
 }
 function matches(){
  note('');suggestions.textContent='';suggestions.hidden=false;
  const q=input.value.trim().replace(/[市县]$/,'');
  const group=q?all.filter(p=>p.name.includes(q)).sort((a,b)=>a.name.indexOf(q)-b.name.indexOf(q)||a.name.length-b.name.length)
   :favorites.filter(p=>!pins.some(x=>x.name===p.name)).slice(0,6);
  const top=make('div',suggestions,'bar');
  make('span',top,'hint',q?group.length?'点选地点，按旅行顺序排列':'没有匹配项，可在地图上自定义。':group.length?'去过的地方':'试试城市名或景点名');
  button(top,'plain','收起',()=>{suggestions.hidden=true});
  const list=make('div',suggestions,'list');
  for(const p of group.slice(0,10)){
   const listed=pins.some(t=>t.name===p.name);
   const b=button(list,'result',(listed?'✓ ':'＋ ')+p.name,()=>choose(p),p.name);b.disabled=listed
  }
  if(q&&!group.some(p=>p.name===q))button(list,'result','在地图上标记「'+input.value.trim()+'」',()=>openMap(-1,null))
 }
 input.oninput=input.onfocus=matches;
 input.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'&&!suggestions.hidden){e.preventDefault();e.stopPropagation();suggestions.hidden=true}
  if(e.key==='Enter'){
   e.preventDefault();e.stopPropagation();
   if(!input.value.trim())return;
   const first=suggestions.querySelector('button.cp-result:not(:disabled)');
   if(first)first.click();else note('这个地点已经添加了。')
  }
 };
 shell.onfocusout=e=>{if(!shell.contains(e.relatedTarget)&&e.relatedTarget)suggestions.hidden=true};
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 function openMap(index,p){
  closeMap();editing=index;
  suggestions.hidden=row.hidden=true;panel.hidden=false;
  const title=make('div',panel,'bar');
  make('strong',title,'caption',p?'调整这一站':'标记新地点');
  button(title,'plain','取消',closeMap);
  const label=field(panel,'给地点起个名字');
  label.value=p?p.name:input.value.trim();
  const viewport=make('div',panel,'geo');viewport.tabIndex=0;viewport.setAttribute('aria-label','点地图标记，可拖动，方向键移动，空格标记中心');
  const node=(name,parent,atts)=>{
   const n=document.createElementNS('http://www.w3.org/2000/svg',name);
   for(const [k,v] of Object.entries(atts))n.setAttribute(k,v);
   parent.append(n);return n
  };
  const base=node('svg',viewport,{class:'cp-base',preserveAspectRatio:'none','aria-hidden':'true'});
  const [land,lakes,big,small]=atlasGeometry();
  for(const [d,fill,stroke,w] of [[land,'#eeeddc','#97b8b2',1],[small,'none','#bad6c8',.75],[big,'none','#8fc1bc',1.4],[lakes,'#abd4d0','#8db5af',.8]])
   node('path',base,{d,fill,stroke,'stroke-width':w,'vector-effect':'non-scaling-stroke'});
  const marks=make('div',viewport,'marks'),dot=make('span',viewport,'dot','♥');
  const controls=make('div',viewport,'tools');
  const plus=button(controls,'zoom','＋',()=>zoom(1.85),'放大选点地图');
  const minus=button(controls,'zoom','−',()=>zoom(1/1.85),'缩小选点地图');
  button(controls,'zoom','全览',()=>{x=105;y=35;span=66;render()});
  const tip=make('div',panel,'hint','在地图上点一下，可拖动和缩放。仅记录大致位置。');
  const foot=make('div',panel,'bar'),moves=make('div',foot,'moves');
  if(index!==-1){
   const shift=d=>{
    const to=editing+d;if(to<0||to>=pins.length)return;
    const fresh=collect();if(!fresh)return;
    pins.splice(editing,1);pins.splice(to,0,fresh);changed()
   };
   button(moves,'plain','← 前移',()=>shift(-1),'地点前移一位').disabled=index===0;
   button(moves,'plain','后移 →',()=>shift(1),'地点后移一位').disabled=index===pins.length-1
  }
  const status=make('div',panel,'msg');status.setAttribute('role','status');
  function collect(){
   const name=label.value.trim();
   if(!name){status.textContent='请写下地点名。';label.focus();return}
   if(!picked){status.textContent='请先在地图上点一下。';viewport.focus();return}
   if(pins.some((t,i)=>i!==editing&&t.name===name)){status.textContent='这个名字已经用过了，换一个试试。';return}
   return {name,lon:picked.lon,lat:picked.lat}
  }
  button(foot,'confirm',p?'确定修改':'加入行记',()=>{
   const fresh=collect();if(!fresh)return;
   if(editing<0)pins.push(fresh);else pins[editing]=fresh;
   changed()
  });
  const anchor=p||all.find(t=>t.name===label.value)||pins[pins.length-1]||favorites[0];
  let picked=p&&neat(p),x=anchor?anchor.lon:105,y=anchor?anchor.lat:35,span=anchor?7:66;
  let w,h,s,t,l,a,drag;
  function locate(lon,lat){
   const point={lon:+lon.toFixed(2),lat:+lat.toFixed(2)};
   if(point.lon<73||point.lon>136||point.lat<18||point.lat>54){
    status.textContent='请在可选区域内标记。';return
   }
   picked=point;status.textContent='';render()
  }
  function zoom(f){span=clamp(span/f,.28,66);render()}
  function render(){
   w=viewport.clientWidth;h=viewport.clientHeight;
   if(!w||!h)return;
   x=clamp(x,73,136);y=clamp(y,18,54);
   s=span/w;t=s*Math.max(.5,Math.cos(y*Math.PI/180));l=x-w*s/2;a=y+h*t/2;
   base.setAttribute('viewBox',[100*l,-100*a,100*w*s,100*h*t].join(' '));
   plus.disabled=span<=.28;minus.disabled=span>=66;
   const point=q=>[(q.lon-l)/s,(a-q.lat)/t];
   const at=(el,X,Y)=>{el.style.left=X+'px';el.style.top=Y+'px'};
   let taken=[];
   dot.hidden=!picked;
   if(picked){
    const [X,Y]=point(picked);at(dot,X,Y);taken.push([X-15,Y-16,X+15,Y+16]);
    const nearest=catalog.reduce((n,c)=>Math.hypot(c.lon-picked.lon,c.lat-picked.lat)<Math.hypot(n.lon-picked.lon,n.lat-picked.lat)?c:n);
    tip.textContent='已选中 · 靠近'+nearest.name+'，点地图可重新选。'
   }
   marks.textContent='';
   const order=all.map(q=>[q,...point(q)]).filter(([_,X,Y])=>X>6&&X<w-18&&Y>13&&Y<h-13)
    .sort((u,v)=>Math.hypot(u[1]-w/2,u[2]-h/2)-Math.hypot(v[1]-w/2,v[2]-h/2));
   for(const [q,X,Y] of order){
    const len=Math.min(8,q.name.length)*13+14;
    if(X+len>w-4||(X+len>w-54&&Y<134)||taken.some(([L,T,R,B])=>X<R&&X+len>L&&Y+13>T&&Y-13<B))continue;
    taken.push([X-7,Y-12,X+len,Y+12]);at(make('span',marks,'landmark',q.name),X,Y)
   }
  }
  viewport.onpointerdown=e=>{
   if(e.target.closest('button')||e.button!==0||drag)return;
   viewport.setPointerCapture(e.pointerId);drag={id:e.pointerId,u:e.clientX,v:e.clientY,x,y,s,t,moved:false}
  };
  viewport.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.u,dy=e.clientY-drag.v;
   if(!drag.moved&&Math.hypot(dx,dy)<5)return;
   drag.moved=true;x=drag.x-dx*drag.s;y=drag.y+dy*drag.t;render()
  };
  viewport.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   if(!drag.moved){const r=viewport.getBoundingClientRect();locate(l+(e.clientX-r.left)*s,a-(e.clientY-r.top)*t)}
   drag=null
  };
  viewport.onpointercancel=viewport.onlostpointercapture=e=>{if(drag&&drag.id===e.pointerId)drag=null};
  viewport.onkeydown=e=>{
   if(e.target!==viewport)return;
   const act={ArrowLeft:()=>x-=s*16,ArrowRight:()=>x+=s*16,ArrowUp:()=>y+=t*16,ArrowDown:()=>y-=t*16,'+':()=>zoom(1.85),'-':()=>zoom(1/1.85),' ':()=>locate(x,y)}[e.key];
   if(act){e.preventDefault();act();render()}
  };
  label.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();foot.querySelector('.cp-confirm').click()}};
  observer=resizeWatch(viewport,render);render();
 }
 paint();
 return {getPins:copy,destroy:()=>{if(observer)observer.disconnect();notify=()=>{};shell.remove()}}
}
// Local processing only. Keep the calendar date as recorded, without UTC conversion.
async function prepareShot(file) {
  if (!(file instanceof Blob) || !file.size) throw Error('没有读到照片，请重新选择。');
  if (file.size > 40 * 1024 * 1024) throw Error('单张照片请控制在 40 MB 以内。');
  const pad = n => String(n).padStart(2, '0');
  const dateOf = d => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-');
  const bytes = new Uint8Array(await readBlob(file.slice(0, 512 * 1024)));
  const ascii = (i, n) => String.fromCharCode(...bytes.subarray(i, i + n));
  const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  const png = ascii(0, 8) === '\x89PNG\r\n\x1a\n';
  const webp = ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP';
  const heif = ascii(4, 4) === 'ftyp' && /^(heic|heix|hevc|hevx|mif1|msf1|avif|avis)$/.test(ascii(8, 4));
  if (!(jpeg || png || webp || heif)) throw Error('请选择 JPG、PNG 或 WebP 格式的照片。');

  // Follow only the main and capture date directories of a bounded JPEG APP1.
  function captureDate() {
    for (let i = 2, parts = 0; i + 4 <= bytes.length && parts < 128; parts++) {
      if (bytes[i++] !== 255) break;
      while (i < bytes.length && bytes[i] === 255) i++;
      const marker = bytes[i++];
      if (marker === 218 || marker === 217 || i + 2 > bytes.length) break;
      const length = bytes[i] * 256 + bytes[i + 1];
      if (length < 2 || i + length > bytes.length) break;
      const origin = i + 8;
      i += length;
      if (marker !== 225 || length < 16 || ascii(origin - 6, 6) !== 'Exif\0\0') continue;
      const view = new DataView(bytes.buffer, origin, i - origin);
      const endian = ascii(origin, 2);
      const le = endian === 'II';
      const u16 = p => view.getUint16(p, le);
      const u32 = p => view.getUint32(p, le);
      if ((!le && endian !== 'MM') || u16(2) !== 42) continue;
      let sub, original, digitized, modified;
      function readDates(start, main) {
        if (!(start >= 8 && start + 2 <= view.byteLength)) return;
        const count = Math.min(512, u16(start));
        for (let k = 0, p = start + 2; k < count && p + 12 <= view.byteLength; k++, p += 12) {
          const tag = u16(p);
          if (main && tag === 0x8769 && u16(p+2) === 4 && u32(p+4) === 1) sub = u32(p+8);
          if (![0x9003, 0x9004, 0x0132].includes(tag) || u16(p+2) !== 2 || u32(p+4) < 10) continue;
          const at = u32(p+8);
          if (at < 8 || at + 10 > view.byteLength) continue;
          const raw = ascii(origin + at, 10);
          if (!/^(19|20)\d\d:\d\d:\d\d$/.test(raw)) continue;
          const [y, m, d] = raw.split(':').map(Number);
          const iso = raw.split(':').join('-');
          if (dateOf(new Date(y, m-1, d, 12)) !== iso) continue;
          if (tag === 0x9003) original = iso;
          else if (tag === 0x9004) digitized = iso;
          else modified = iso;
        }
      }
      readDates(u32(4), true);
      readDates(sub, false);
      if (original || digitized || modified) return original || digitized || modified;
    }
  }
  let date = jpeg ? captureDate() : null;
  let source = 'exif';
  if (!date) {
    const modified = new Date(file.lastModified);
    const valid = file.lastModified > 0 && Number.isFinite(modified.getTime()) && modified.getFullYear() < 10000;
    date = dateOf(valid ? modified : new Date());
    source = valid ? 'file' : 'today';
  }
  const url = URL.createObjectURL(file);
  const picture = new Image();
  const canvas = document.createElement('canvas');
  try {
    // The browser's image decoder applies the phone's orientation before drawing.
    picture.src = url;
    await picture.decode();
    const {naturalWidth: width, naturalHeight: height} = picture;
    if (!width || !height) throw Error();
    const scale = Math.min(1, 1920 / Math.max(width, height));
    const w = canvas.width = Math.max(1, Math.round(width * scale));
    const h = canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext('2d', {alpha: false});
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(picture, 0, 0, w, h);
    const img = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .86));
    if (!img || img.type !== 'image/jpeg' || !img.size) throw Error();
    return {img, w, h, date, source};
  } catch {
    throw Error(heif ? '这个浏览器无法读取这张照片，请先转成 JPG 再添加。' : '照片读取失败，请换一张或先缩小尺寸。');
  } finally {
    picture.removeAttribute('src');
    URL.revokeObjectURL(url);
    canvas.width = canvas.height = 1;
  }
}
function initEditor(data){
 const ed=byId('editor'),one=id=>ed.querySelector('#'+id);
 const online=!!(localPublisher&&localPublisher.online),direct=online&&!localChanges.length;
 const uploadURL='https://github.com/cellulose666/our-journey-web/upload/main/updates';
 const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date());
 const niceDate=s=>s.split('.').join('-'),dot=s=>s.split('-').join('.');
 const ico=(path,w=22)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
 const pen=ico('M5 16 17 4q1-1 2 0l2 2q1 1 0 2L9 20l-6 1zM14 7l4 4M3 21h18'),pic=ico('M20 12v7H3V5h10M17 6h6M20 3v6M3 16l5-5 5 5 2-2 5 5M11 9h.1'),pin=ico('M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z'),xicon=ico('M6 6l12 12M6 18 18 6'),next=ico('m9 6 6 6-6 6',18),left=ico('m15 6-6 6 6 6',18);
 let busy=false,dirty=false,urls=[],locator,model,source,cover,rows=[],historyRows=[],formPins=[],savedPack=null;
 function busyState(val){busy=val;const body=ed.querySelector('.jr-body');if(body)body.toggleAttribute('inert',val);
  ed.querySelectorAll('.jr-head button,.jr-foot button').forEach(b=>b.disabled=val)}
 function mark(){dirty=true;savedPack=null}
 function release(){
  if(locator)locator.destroy();locator=null;
  urls.forEach(u=>URL.revokeObjectURL(u));urls=[];model=null;source=null;rows=[];historyRows=[];dirty=false;savedPack=null;
 }
 function okLeave(){return !busy&&(!dirty||confirm('这篇日记还没保存，确定放弃刚才的修改吗？'))}
 function exit(){if(okLeave())ed.close()}
 ed.addEventListener('cancel',e=>{e.preventDefault();exit()});
 ed.addEventListener('close',()=>{if(!ed.open){release();ed.textContent=''}});
 window.addEventListener('beforeunload',e=>{if(dirty||busy){e.preventDefault();e.returnValue=''}});
 function shell(title,html,footer='',back){
  if(!ed.open)ed.showModal();
  ed.setAttribute('aria-label',title);
  ed.innerHTML=`<div class="jr-head">${back?'<button id="jr-back" aria-label="返回">'+left+'</button>':''}<h2>${title}</h2><button id="jr-close" aria-label="关闭管理">${xicon}</button></div><div class="jr-body">${html}</div><div class="jr-foot" ${footer?'':'hidden'}><div class="jr-msg" id="jr-msg" role="status"></div>${footer}</div>`;
  one('jr-close').onclick=exit;if(back)one('jr-back').onclick=()=>{if(okLeave())back()};
  ed.scrollTop=0;
 }
 function say(s){one('jr-msg').textContent=s}
 function badge(){
  const b=byId('manage');b.dataset.pending=String(localChanges.length);
  b.setAttribute('aria-label',localChanges.length?'管理日记，有本机更新待同步':'管理日记');
 }
 function home(mode='edit',query=''){
  release();

  const which=mode==='photos'?'把照片放在哪一篇？':mode==='place'?'给哪一篇添加地点？':'管理日记';
  shell(which,`<div class="jr-tools">
   <button id="jr-new">${pen}<span>写新日记</span></button>
   <button id="jr-upload" aria-pressed="${mode==='photos'}">${pic}<span>添加照片</span></button>
   <button id="jr-place" aria-pressed="${mode==='place'}">${pin}<span>添加地点</span></button></div>
   <button class="jr-sync-line" id="jr-sync"><span>${localChanges.length?`有 ${localChanges.length} 份修改仅保存在这个浏览器`:direct?'本机管理已连接，保存后同步到网站':'修改先保存在这个浏览器'}</span><b>${localChanges.length?'去同步':online?'同步与导入':'同步说明'} ${next}</b></button>
   ${loadNotes.length?'<p class="jr-hint">'+safe(loadNotes.join(' '))+'</p>':''}
   <div class="jr-search"><input id="jr-find" type="search" aria-label="搜索日记" placeholder="搜地点、标题、日期或配文"><button id="jr-arch" aria-pressed="false">已收起</button></div>
   <div id="jr-trips"></div>`);
  one('jr-new').onclick=()=>write(null,mode);
  one('jr-upload').onclick=()=>home(mode==='photos'?'edit':'photos',one('jr-find').value);one('jr-place').onclick=()=>home(mode==='place'?'edit':'place',one('jr-find').value);
  one('jr-sync').onclick=sync;
  one('jr-find').value=query;
  let archive=false;
  function list(){
   const value=one('jr-find').value.trim().toLowerCase();
   const items=data.chapters.slice().reverse().filter(ch=>!!ch.archived===archive&&[ch.place,ch.title,ch.story,ch.note,ch.date,ch.date.split('.').join('-'),...ch.photos.map(p=>p.caption),...data.pins.filter(p=>p.slug===ch.slug).map(p=>p.name)].join(' ').toLowerCase().includes(value));
   const list=one('jr-trips');
   list.innerHTML=items.map(ch=>`<button class="jr-item" data-sel="${ch.slug}"><img ${ch.thumb?`data-media="${ch.thumb}"`:'data-cover-art="lake"'} alt=""><span><b>${safe(ch.place)} · ${safe(ch.title)}</b><small>${safe(ch.date)} <em>${ch.photos.length} 张照片 · ${data.pins.filter(p=>p.slug===ch.slug).length} 个地点</em></small></span><i>${archive?'查看':mode==='photos'?'加照片':mode==='place'?'加地点':'编辑'} ${next}</i></button>`).join('')||`<p class="jr-empty">${archive?'还没有收起的日记':'没找到这篇，换个词试试。'}</p>`;
   bindPhotos(list);
   list.querySelectorAll('[data-sel]').forEach(b=>b.onclick=()=>write(b.dataset.sel,archive?'edit':mode));
  }
  one('jr-find').oninput=list;one('jr-arch').onclick=()=>{archive=!archive;one('jr-arch').setAttribute('aria-pressed',String(archive));list()};list();
 }
 function bridge(){
  const input=one('jr-inbox'),pick=one('jr-import'),submit=one('jr-publish-all'),out=one('jr-transfer-info');
  if(!input)return;
  let batch=[];
  function resetBatch(){batch=[];submit.hidden=true;out.textContent=''}
  async function review(files){
   resetBatch();busyState(true);
   try{
    const known=new Set(mergeLists(data.chapters,c=>c.photos.map(p=>p.src)));
    const entries=new Map(localChanges.map(p=>[p.name,p.file]));
    for(const f of files){
     if(!packetRE.test(f.name)||f.size<33||f.size>20*1024*1024)throw Error('请选择原文件名以 memo- 开头的日记加密包。');
     if(!syncedNames.includes(f.name))entries.set(f.name,f)
    }
    const notes=[];
    for(const [name,file] of [...entries].sort(([a],[b])=>a.localeCompare(b))){
     let e;
     try{e=await parseEntry(albumKey,name,new Uint8Array(await readBlob(file)))}catch{throw Error('有文件无法验证，请重新下载这本日记的加密包。')}
     if(e.v!==2||!e.trip||!Array.isArray(e.trip.photos)||!e.media)throw Error('请选择新版管理页导出的日记加密包。');
     for(const p of e.trip.photos){
      if(!known.has(p.src)&&!photoURLs.has(p.src)&&!e.media[p.src])throw Error('缺少之前的照片，请一次选中这次所有待同步的包。');
      known.add(p.src)
     }
     batch.push({name,file});
     notes.push(e.trip.place+' · '+e.trip.title+'（'+e.trip.photos.length+' 张'+(e.trip.archived?'，已收起':'')+'）');
    }
    if(!batch.length){out.textContent='这些修改都已同步。';return}
    out.textContent=notes.join('\n');
    submit.textContent='确认同步 '+batch.length+' 份修改';submit.hidden=false
   }catch(err){resetBatch();out.textContent=err.message}
   finally{busyState(false)}
  }
  pick.onclick=()=>{input.value='';input.click()};
  input.onchange=()=>{if(input.files.length)review([...input.files])};
  if(one('jr-resume'))one('jr-resume').onclick=()=>review([]);
  submit.onclick=async()=>{
    if(!batch.length||busy)return;
    busyState(true);let count=0;
    try{
      while(batch.length){
        out.textContent='正在同步第 '+(count+1)+' 份，请勿关闭窗口…';
        await pushEntry(batch[0],syncedNames.length);syncedNames.push(batch.shift().name);count++
      }
      out.textContent='同步完成。正在重新打开日记…';
      busy=false;location.reload()
    }catch(err){
      out.textContent=err.message+' 剩余 '+batch.length+' 份，请重试。';
      submit.textContent='重试同步';
      busyState(false)
    }
  };
 }
 function sync(){
  release();
  shell('同步到其他设备',`<div class="jr-guide"><h3>${direct?'在这台电脑上保存并同步':'保存与同步'}</h3>
   <p>${direct?'编辑完成后点「保存并同步」。网站发布需要一点时间，在另一台设备刷新即可看到。':'保存的日记会加密留在当前浏览器。换设备或清理浏览器数据前，请先同步。'}</p>
   ${direct?'':'<p>在日常使用的电脑上，双击「管理相册.cmd」，保存时就能直接同步。</p>'}
   ${online?`<section class="jr-transfer"><h3>从手机或其他浏览器导入</h3><p>把导出的加密包传到这台电脑，一次选中所有待同步文件。核对后再发布。</p>
    <input id="jr-inbox" type="file" accept=".bin" multiple hidden>
    <button id="jr-import">选择日记加密包</button>
    ${localChanges.length?'<button id="jr-resume">同步本机待办</button>':''}
    <p id="jr-transfer-info" role="status"></p><button id="jr-publish-all" hidden></button></section>`:''}
   <h3>待同步 · ${localChanges.length}</h3>
   ${localChanges.map((p,i)=>`<button class="jr-pack" data-download="${i}"><span>${i+1}. ${safe(p.title)}<small>${new Date(+p.name.slice(5,18)).toLocaleString('zh-CN')}　${(p.file.size/1048576).toFixed(2)} MB</small></span><b>下载加密包</b></button>`).join('')||'<p>暂时没有待同步的修改。</p>'}
   ${localChanges.length?`<ol><li>下载上面的所有加密包，保留原文件名。</li><li>把加密包传到电脑，打开「管理相册.cmd → 管理 → 同步与导入」，选中加密包，核对后确认同步。</li><li>也可以用网站所有者账号打开 <a href="${uploadURL}" target="_blank" rel="noreferrer noopener">GitHub 上传页 ↗</a>，只上传刚下载的 .bin 文件，点 Commit changes。</li><li>网站发布后在原浏览器刷新相册，已同步的记录会从这里消失。不要上传原图、密码或其他文件。</li></ol>`:''}
   <p class="jr-hint">修改会保留 Git 历史。移除照片和收起日记，只改变现在的展示。</p>
   </div>`,'',()=>home());
  bridge();
  ed.querySelectorAll('[data-download]').forEach(b=>b.onclick=()=>downloadEntry(localChanges[+b.dataset.download]));
 }
 function write(id,mode){
  release();
  source=data.chapters.find(c=>c.slug===id);
  model=source?{...source}:{title:'',place:'',story:'',day:dot(today()),photos:[],slug:randhex(8)};
  rows=model.photos.map(({src,date,caption,w,h})=>({src,date,caption,w,h}));
  cover=model.cover;
  formPins=data.pins.filter(p=>p.slug===model.slug).map(({name,lat,lon})=>({name,lat,lon}));
  const hero=(data.heroes.find(([id])=>data.chapters.some(c=>c.slug===id&&!c.archived&&c.cover))||[])[0]===model.slug;
  const status=direct?'保存并同步':'保存到本机';
  const makePlace=mode==='place'&&!id;
  const photoArea=`<section id="jr-media" class="jr-sect"><div class="jr-between"><h3>照片 <span id="jr-count"></span></h3><button id="jr-undo" hidden>撤销移除</button></div>
    <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" id="jr-files" multiple hidden>
    <button id="jr-drop">${pic}<b>选择照片</b><small>可拖入多张 · 自动读取拍摄日期</small></button>
    <div id="jr-feedback" role="status"></div><div id="jr-list"></div></section>`;
  const info=`<section class="jr-sect jr-info">
   <div id="jr-captionline"><label>相册里的地点或活动名<input id="jr-name" maxlength="40" placeholder="可用地图上的地名" value="${safe(model.place)}"></label>
   <label>日记标题<input id="jr-title" maxlength="60" placeholder="给这一天起个名字" value="${safe(model.title)}"></label></div>
   <label id="jr-no-date">日期<input id="jr-day" type="date" min="${data.together}" value="${safe(niceDate(model.day||(rows[0]||{}).date||dot(today())))}"></label>
   <label>想写的话<textarea rows="3" id="jr-story" maxlength="1600" placeholder="那天发生了什么？">${safe(model.story)}</textarea></label>
   ${model.note?`<label>小寄语<input id="jr-note" value="${safe(model.note)}" maxlength="100"></label>`:''}
   </section>`;
  const locations=`<section class="jr-sect" id="jr-places"><h3>地图足迹</h3><div id="jr-loc"></div><small class="jr-loc-tip">选中后，点地点名就能改名、移位或调整顺序。</small></section>`;
  const top=mode==='photos'?photoArea+info+locations:mode==='place'?locations+info+photoArea:info+locations+photoArea;
  const archiveBtn=source?`<button id="jr-archive" aria-pressed="${!!source.archived}">${source.archived?'已收起 · 点此恢复':'收起这篇日记'}</button>`:'';
  shell(source?'编辑日记':makePlace?'记下新地点':'写新日记',`<div id="jr-work">
    <div class="jr-summary">${source?safe(model.place)+' · '+safe(model.title):'先记下地点或生活里的小事，以后也能补照片。'}</div>
    ${top}<div class="jr-options"><label id="jr-feature"><input id="jr-home-cover" type="checkbox" ${hero?'checked':''}> 将封面放在首页第一张</label>${archiveBtn}</div>
    <p class="jr-hint" id="jr-archive-text"></p>
    <p class="jr-hint">${direct?'保存后同步至加密网站。':'只保存在当前浏览器。换设备前可在「管理 → 同步」中导出加密包。'}照片会在本机压缩并去掉拍摄信息。</p></div><section id="jr-preview" hidden></section>`,
    `<div class="jr-line"><button id="jr-previewbtn">预览</button><button class="jr-primary" id="jr-save">${status}</button></div>`,()=>home());
  const name=one('jr-name');
  let autoName=!name.value||name.value===formPins.map(p=>p.name).join(' · ');
  name.oninput=()=>{autoName=!name.value.trim()};
  function changedPins(pins){
    formPins=pins;
    if(autoName)name.value=pins.map(p=>p.name).join(' · ').slice(0,40);
    mark()
  }
  locator=createPlacePicker(one('jr-loc'),formPins,data.pins,changedPins);
  one('jr-work').oninput=one('jr-work').onchange=e=>{if(!e.target.closest('#jr-loc')&&e.target.id!=='jr-files')mark()};
  if(source){
   const ar=one('jr-archive'),label=one('jr-archive-text');
   const refresh=()=>{ar.textContent=model.archived?'已收起 · 点此恢复':'收起这篇日记';ar.setAttribute('aria-pressed',String(!!model.archived));label.textContent=model.archived?'保存后，这篇日记会从相册、纪念日和地图中隐藏。可到「已收起」中恢复。':''};
   ar.onclick=()=>{model.archived=!model.archived;refresh();mark()};refresh()
  }
  let replace='';
  const files=one('jr-files'),drop=one('jr-drop');
  function choose(id=''){replace=id;files.multiple=!id;files.value='';files.click()}
  files.onchange=()=>importFiles([...files.files],replace);
  drop.onclick=()=>choose();
  drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
  drop.ondragleave=()=>drop.classList.remove('over');
  drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');importFiles([...e.dataTransfer.files],'')};
  async function importFiles(files,target){
   if(!files.length||busy)return;
   busyState(true);
   const feedback=one('jr-feedback'),fails=[];
   let added=0;
   try{
    for(let i=0;i<files.length;i++){
     feedback.textContent=`正在整理第 ${i+1} / ${files.length} 张…`;
     try{
      const file=files[i],p=await prepareShot(file);
      const index=rows.findIndex(r=>r.src===target),prev=rows[index];
      const total=rows.filter(r=>r!==prev&&r.img).reduce((n,r)=>n+r.img.size,0)+p.img.size;
      if(total>14*1024*1024){fails.push('这一批已接近上限，请先保存，再继续添加。');break}
      const url=URL.createObjectURL(p.img);urls.push(url);
      const row={...p,url,src:randhex(16),date:prev&&p.source!=='exif'?prev.date:dot(p.date),caption:(prev||{}).caption||''};
      if(target&&prev){rows.splice(index,1,row);if(cover===target)cover=row.src}
      else{rows.push(row);if(rows.length===1)cover=row.src}
      mark();added++;
     }catch(err){fails.push(err.message)}
    }
    feedback.textContent=(added?`已添加 ${added} 张，请核对日期。`:'')+[...new Set(fails)].join(' ');
    renderRows();
   }finally{busyState(false)}
  }
  function thumb(p){return p.url?`src="${p.url}"`:`data-media="${p.src}"`}
  function renderRows(){
   one('jr-count').textContent=rows.length||'';
   one('jr-no-date').hidden=!!rows.length;
   one('jr-feature').hidden=!rows.length;
   one('jr-undo').hidden=!historyRows.length;
   const list=one('jr-list');
   list.innerHTML=rows.map((p,i)=>`<article data-index="${i}" class="jr-photo">
     <button class="jr-mini" data-cmd="replace" title="替换照片"><img alt="照片 ${i+1}" ${thumb(p)}><span>替换</span></button>
     <div class="jr-detail"><div class="jr-between">
      <button data-cmd="cover" aria-pressed="${p.src===cover}">${p.src===cover?'♥ 封面':'设为封面'}</button>
      <div class="jr-order"><button data-cmd="up" aria-label="前移" ${i===0?'disabled':''}>↑</button><button data-cmd="down" aria-label="后移" ${i===rows.length-1?'disabled':''}>↓</button><button data-cmd="remove">移除</button></div>
     </div>
     <input class="jr-desc" aria-label="照片配文" maxlength="120" placeholder="给这一刻写句话" value="${safe(p.caption)}">
     <div class="jr-phdate"><input class="jr-date" type="date" min="${data.together}" aria-label="照片日期" value="${safe(niceDate(p.date))}">${p.img?`<small>${p.source==='exif'?'拍摄日期':'请核对'}</small>`:''}</div></div></article>`).join('');
   bindPhotos(list);
  }
  one('jr-list').oninput=e=>{
   const el=e.target,p=rows[+el.closest('article').dataset.index];
   if(el.matches('.jr-desc'))p.caption=el.value;
   if(el.matches('.jr-date'))p.date=dot(el.value)
  };
  one('jr-list').onclick=e=>{
   const btn=e.target.closest('[data-cmd]');if(!btn)return;const cmd=btn.dataset.cmd;
   const index=+e.target.closest('article').dataset.index,p=rows[index];
   if(cmd==='replace'){choose(p.src);return}
   if(cmd==='cover')cover=p.src;
   if(cmd==='remove'){
    historyRows.push({index,p,cover});rows.splice(index,1);
    if(cover===p.src)cover=(rows[0]||{}).src||'';
    one('jr-feedback').textContent='已移出这篇日记，保存前可撤销。';
   }
   if(cmd==='up'||cmd==='down'){
    const dest=index+(cmd==='up'?-1:1);if(!rows[dest])return;
    rows.splice(index,1);rows.splice(dest,0,p)
   }
   mark();renderRows()
  };
  one('jr-undo').onclick=()=>{
   const last=historyRows.pop();if(!last)return;
   rows.splice(last.index,0,last.p);
   if(last.cover===last.p.src||!cover)cover=last.p.src;
   one('jr-feedback').textContent='照片已恢复。';mark();renderRows()
  };
  function tripInfo(){
   const loc=one('jr-loc');
   if(!loc.querySelector('.cp-panel').hidden){loc.scrollIntoView({block:'center'});throw Error('请先确认地图上选的地点，或点「取消」。')}
   if(loc.querySelector('.cp-row input').value.trim()){loc.querySelector('.cp-row input').focus();throw Error('请从搜索结果里选一个地点，或者清空搜索框。')}
   const pins=locator.getPins(),day=dot(one('jr-day').value),place=name.value.trim()||(pins[0]||{}).name||'在一起的日子';
   let title=one('jr-title').value.trim(),story=one('jr-story').value.trim();
   if(!source&&!title&&!story&&!pins.length&&!name.value.trim()&&!rows.length)throw Error('先加张照片、标个地点或写点什么吧。');
   if(model.archived&&!data.chapters.some(c=>c.slug!==model.slug&&!c.archived))throw Error('请至少保留一篇可见的日记。');
   if(!rows.length&&(!validDay(day)||niceDate(day)<data.together))throw Error('请核对日记日期，要在纪念日当天或之后。');
   if(!title)title=((rows[0]||{}).date||day)+' 的回忆';
   const photos=rows.map(({src,w,h,date,caption},i)=>{
    if(!validDay(date)||niceDate(date)<data.together)throw Error('请核对第 '+(i+1)+' 张照片的日期，要在纪念日当天或之后。');
    return {src,w,h,date,caption:caption.trim()||title}
   });
   const trip={slug:model.slug,place,title,story,day,archived:!!model.archived,cover:cover||'',photos,note:one('jr-note')&&one('jr-note').value.trim()||''};
   tripDate(trip);
   const want=!!rows.length&&one('jr-home-cover').checked;
   return {v:2,rev:randhex(12),base:(source||{}).revision||'',trip,pins,feature:hero===want?null:want,media:{}};
  }
  function togglePreview(){
   say('');const view=one('jr-preview'),show=view.hidden;
   if(show){
    try{
     const {trip,pins}=tripInfo();
     view.innerHTML=`<span class="jr-tiny">${safe(trip.date)} · ${rows.length} 张照片</span><h2>${safe(trip.place)} · ${safe(trip.title)}</h2><p>${safe(trip.story)}</p><p>${safe(trip.note)}</p>
      <div class="jr-route">${pins.map(p=>safe(p.name)).join('　→　')}</div>
      <div class="jr-proof">${rows.map((p,i)=>`<figure><img ${thumb(p)} alt=""><figcaption>${safe(trip.photos[i].caption)} ${p.src===cover?'♥':''}</figcaption></figure>`).join('')}</div>`;
     bindPhotos(view)
    }catch(err){say(err.message);return}
   }
   view.hidden=!show;one('jr-work').hidden=show;one('jr-previewbtn').textContent=show?'继续编辑':'预览';
   ed.querySelector('.jr-body').scrollTop=0
  }
  one('jr-previewbtn').onclick=togglePreview;
  one('jr-save').onclick=async()=>{
   if(busy)return;
   if(!dirty&&source){say('还没有修改内容。');return}
   busyState(true);
   try{
    say('正在加密…');
    if(!savedPack){
     const recipe=tripInfo();
     for(const p of rows.filter(p=>p.img)){
      recipe.media[p.src]=await new Promise((resolve,reject)=>{const rd=new FileReader();rd.onload=()=>resolve(rd.result.split(',')[1]);rd.onerror=()=>reject(Error('读取图片失败'));rd.readAsDataURL(p.img)});
     }
     savedPack={packet:await sealEdition(recipe),recipe}
    }
    const {packet,recipe}=savedPack;
    let message='已保存到本机 · 可在管理页同步';
    if(direct){
     say('正在同步到网站，请稍候…');await pushEntry(packet,syncedNames.length);
     syncedNames.push(packet.name);message='已同步，其他设备稍后刷新即可查看'
    }else{
     try{
      await pendingIO('save',packet.name,await readBlob(packet.file));
      localChanges.push({...packet,title:recipe.trip.place})
     }catch{
      downloadEntry(packet);
      say('浏览器无法保存，已请求下载加密包。请确认下载成功后上传到 GitHub。');return
     }
    }
    applyEntry(data,recipe);editionNames.push(packet.name);badge();dirty=false;
    const slug=recipe.trip.slug;
    ed.close();
    window.dispatchEvent(new CustomEvent('journal:changed',{detail:{slug,message}}));
   }catch(err){say(err.message||'保存失败，请重试。')}
   finally{busyState(false)}
  };
  renderRows()
 }
 badge();
 window.openJournalEditor=(id,mode='edit')=>{if(!ed.open)write(id,mode)};
 byId('manage').onclick=()=>home();
}
