'use strict';
const proRoute=(()=>{
 const pro=$('professional'),zoom=$('pZoom'), grid=$('pMap'),list=$('pRows'),years=[2014,2016,2024];
 const colors=['#f55332','#ffa32d','#fadd70','#51dbc4','#227594'];
 const color=rank=>colors[[7,20,40,80,156].findIndex(n=>rank<=n)];
 pro.style.setProperty('--map-scale',(500/1792/horizontalMetresPerPixel*100)+'%');
 const byAlt=[...gridCells].sort((a,b)=>a.altRank-b.altRank);
 const code=t=>String.fromCharCode(65+Math.floor(t.x/128))+String(1+Math.floor(t.y/128)).padStart(2,'0');
 const notes={
  1:['十四張歷史公園旁','優先核對 · 疑似新增建物','田埂、道路、成排屋頂依序出現。可核對道路竣工圖與建物紀錄，確認開發時序。'],
  6:['央北東南側','核對地物 · 建物與陰影','沿著斜向道路看，綠地多了屋頂與長影。請用其他日期影像區分建物和陰影。'],
  7:['運動場南側河岸','待補影像 · 疑似車輛停放','2016 與 2024 年都可見成排疑似車輛。補查其他日期影像，確認鋪面、出入口是否也有變動。']
 };
 let current,alt=false,page=0,previous='',copyTimer;
 const order=()=>alt?byAlt:gridCells;
 const rank=t=>alt?t.altRank:t.rank;
 const buttons=new Map(),images=[];
 const button=(parent,label,cb)=>{const el=document.createElement('button');el.textContent=label;el.onclick=cb;parent.append(el);return el};
 const pressed=(el,b)=>el.setAttribute('aria-pressed',String(b));
 const track=name=>window.va?.('event',{name});
 const path=t=>'/zh/time-machine/pro'+(t.rank===1&&!alt?'':'#pro='+t.rank+(alt?'.alt':''));
 function draw(canvas,t,year){
   const c=canvas.getContext('2d'),n=canvas.width;
   c.fillStyle='#071316';c.fillRect(0,0,n,n);
   c.drawImage(pics[year],(96-t.x)*n/192,(96-t.y)*n/192,1792*n/192,1536*n/192);
   c.strokeStyle='#182321';c.lineWidth=n/45;c.strokeRect(n/6,n/6,n*2/3,n*2/3);
   c.strokeStyle='#ffe487';c.lineWidth=n/88;c.strokeRect(n/6,n/6,n*2/3,n*2/3);
 }
 function enlarge(y){
  $('pZoomTitle').textContent=code(current)+'  /  '+y+' 年';
  draw(zoom.querySelector('canvas'),current,y);
  Array.from($('pYears').children).forEach((b,i)=>pressed(b,years[i]===y));
  const zc=zoom.querySelector('canvas'),ctx=zc.getContext('2d');
  const len=50/horizontalMetresPerPixel*zc.width/192;
  ctx.fillStyle='#071b22ed';ctx.fillRect(10,zc.height-56,len+113,46);
  ctx.fillStyle='#fff';ctx.fillRect(24,zc.height-31,len,4);
  for(const x of [24,24+len-3])ctx.fillRect(x,zc.height-41,3,14);
  ctx.font='bold 24px sans-serif';ctx.fillText('50 m',36+len,zc.height-24);
  if(!zoom.open)zoom.showModal()
 }
 years.forEach(y=>{
   const b=button($('pPics'),'',()=>enlarge(y));b.setAttribute('aria-label','放大 '+y+' 年航照');
   const c=document.createElement('canvas');c.width=c.height=384;images.push(c);
   const l=document.createElement('span');l.textContent=y+' ↗';b.append(c,l);
   button($('pYears'),String(y),()=>enlarge(y))
 });
 for(const t of gridCells){
  const b=button(grid,'',()=>{choose(t);if(innerWidth<=820)showDetail()});
  b.style.gridArea=(Math.floor(t.y/128)+1)+' / '+(Math.floor(t.x/128)+1);
  buttons.set(t,b)
 }
 const mask=document.createElement('span');mask.textContent='排除';grid.append(mask);
 ['1–7','8–20','21–40','41–80','81–156','排除'].forEach((label,i)=>{
   const el=document.createElement('span');el.style.setProperty('--band',colors[i]||'#43525c');el.textContent=label;$('pLegend').append(el)
 });
 function refreshMap(){
   $("pMapTitle").textContent='AI 變遷熱圖 · '+(alt?'固定':'逐期')+'校色';
   for(const [t,b] of buttons){
    const n=rank(t);b.style.setProperty('--shade',color(n));b.style.setProperty('--opacity',n<=7?.86:n<=20?.71:n<=40?.55:n<=80?.48:.4);
    b.setAttribute('aria-label',code(t)+' 第 '+n+' 名');b.title=code(t)+' · '+n;
    b.textContent=n<=7?n:''
   }
   pressed($('pOrder'),alt);$('pOrder').textContent=alt?'改依逐期校色排序':'改依固定校色排序';
   $('pLegend').setAttribute('aria-label',(alt?'固定':'逐期')+'校色排名圖例');
   grid.setAttribute('aria-label',(alt?'固定':'逐期')+'校色熱圖，數字為前七名')
 }
 function showDetail(){
   $('pResults').scrollIntoView?.({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 function rows(){
   list.replaceChildren();
   for(const t of order().slice(page*10,page*10+10)){
    const b=button(list,'',()=>{choose(t);showDetail()});
    b.className='pRow';pressed(b,t===current);
    for(const value of [code(t),t.score.toFixed(4),t.rank,t.altRank]){
      const el=document.createElement('span');el.textContent=value;b.append(el)
    }
    b.children[alt?3:2].style.color='var(--mint)';
    b.style.setProperty('--length',t.score/gridCells[0].score*100+'%')
   }
   $('pPrev').disabled=page===0;$('pNext').disabled=(page+1)*10>=gridCells.length;
   $('pPage').textContent=(page+1)+' / '+Math.ceil(gridCells.length/10)+' 頁'
 }
 function choose(t){
   if(current)pressed(buttons.get(current),false);
   current=t;pressed(buttons.get(t),true);
   const [lat,lon,east,north]=gridCentres[code(t)];
   $('pLatLon').textContent=lat+'° N  '+lon+'° E';
   $('pEN').textContent='E '+east+'   N '+north;
   $('pLocate').href='https://www.google.com/maps/search/?api=1&query='+lat+'%2C'+lon;
   $('pLocate').setAttribute('aria-label',code(t)+' 取樣格中心，開啟 Google 地圖');
   clearTimeout(copyTimer);$('pCopy').textContent='複製這格連結';$('pManual').hidden=true;
   const info=notes[t.rank]||['','待人工判讀','先對照黃框內的屋頂、道路與植被，再確認是否受到陰影、季節或水位影響。此格尚無個別判讀。'];
   $('pSpot').textContent=code(t)+'  '+info[0];$('pBadge').textContent=info[1];$('pNote').textContent=info[2];
   $('pBadge').style.color=t.rank===7?'#8b5000':'var(--mint)';
   $('pScore').textContent=t.score.toFixed(4);$('pRank').textContent='#'+t.rank;$('pAlt').textContent='#'+t.altRank;
   images.forEach((c,i)=>draw(c,t,years[i]));
   Array.from($('pSwitch').children).forEach((b,i)=>pressed(b,t.rank===[1,7][i]));
   page=Math.floor((rank(t)-1)/10);rows();
   history.replaceState(null,'',path(t))
 }
 $('pSwitch').children[0].onclick=()=>choose(gridCells[0]);$('pSwitch').children[1].onclick=()=>choose(gridCells[6]);
 $('pPrev').onclick=()=>{page--;rows()};$('pNext').onclick=()=>{page++;rows()};
 $('pOrder').onclick=()=>{alt=!alt;refreshMap();choose(current)};
 $('pLayers').onclick=()=>{const off=grid.classList.toggle('plain');pressed($('pLayers'),!off);$('pLayers').textContent=off?'顯示熱圖':'隱藏熱圖'};
 $('pCopy').onclick=async()=>{
    const url=new URL(path(current),location.href).href;
    try{await navigator.clipboard.writeText(url);$('pCopy').textContent='已複製 ✓'}
    catch{$('pManual').hidden=false;$('pManual').value=url;$('pManual').select()}
    copyTimer=setTimeout(()=>$('pCopy').textContent='複製這格連結',2200)
 };
 $('pMethod').onclick=()=>$('method').showModal();
 $('pService').onclick=()=>track('ServiceClick');$('pReport').onclick=()=>track('ReportDownload');
 function open(t,sort=false,deep=false){
   if(!ready||own)return;
   document.title='新店 AI 變遷熱圖｜台灣時光機 專業模式';previous=deep?'/zh/time-machine':location.pathname+location.search+location.hash;
   $('pClose').textContent=quizState?'回到挑戰':'回到地圖';stop();pauseFlight();alt=sort;
   grid.classList.remove('plain');pressed($('pLayers'),true);$('pLayers').textContent='隱藏熱圖';refreshMap();choose(t);pro.showModal();$('pTitle').tabIndex=-1;$('pTitle').focus({preventScroll:true});pro.scrollTop=0;track('ProOpen')
 }
 function close(){
   if(zoom.open)zoom.close();
   if(pro.open){document.title=quizState?'猜猜看，這是新店的哪裡？｜台灣時光機':normalTitle;pro.close();history.replaceState(null,'',previous)}
 }
 pro.oncancel=e=>{e.preventDefault();close()};$('pClose').onclick=close;
 $('pStart').hidden=false;$('pEnter').onclick=e=>{if(ready&&!e.metaKey&&!e.ctrlKey){e.preventDefault();open(gridCells[0])}};$('pStart').onclick=$('pAfter').onclick=()=>open(gridCells[0]);
 $('pTour').onclick=()=>open(gridCells[spots[activeSpot].rank-1]);
 return ()=>{
   if($('method').open)$('method').close();
   if(zoom.open)zoom.close();if(pro.open){document.title=normalTitle;pro.close()}
   const m=/^#pro=([1-9]\d{0,2})(\.alt)?$/.exec(location.hash || (location.pathname==='/zh/time-machine/pro'?'#pro=1':''));
   if(!m||!gridCells[+m[1]-1])return false;
   if(tour.open)exitHot();if(own)scene(0);open(gridCells[+m[1]-1],!!m[2],true);return true
 }
})();
