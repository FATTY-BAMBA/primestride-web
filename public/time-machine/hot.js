'use strict';
const tour=$('explorer'),screenMap=$('flight'),flightCtx=screenMap.getContext('2d');
let activeSpot=0,elapsed=0,frameHandle=0,rolling=false,peeking=false;
const flightSeconds=6.4;
const easeFlight=t=>fit(t)**2*(3-2*fit(t));
function hotspotDraw(c,before,after,spot,t,focusY=.5,focusX=.5,manual=null){
 const W=c.canvas.width,H=c.canvas.height,U=Math.min(W,H);
 const step=(start,end)=>easeFlight((t-start)/(end-start));
 const zoom=manual===null?step(.14,.46):1;
 const reveal=manual===null?step(.5,.84):manual;
 const selected=spots[spot];
 const overview=Math.max(W/1792,H/1536);
 // Keep the target visible even when a tall viewport initially crops the east or west edge.
 const scale=overview*Math.pow(Math.max(1,Math.min(U/310,H*focusY/220)/overview),zoom);
 const offset=(size,span,coord,focus)=>{
  const origin=fit(size*.5-span*overview*.5, size*focus-coord*overview-size*.17, size*focus-coord*overview+size*.17);
  const entry=(origin+coord*overview)/size;
  return size*(entry*(1-zoom)+focus*zoom)-coord*scale
 };
 const ox=offset(W,1792,selected.x,focusX),oy=offset(H,1536,selected.y,focusY);
 const x=ox+selected.x*scale,y=oy+selected.y*scale,r=64*scale;
 const draw=img=>{
  c.drawImage(img,ox,oy,1792*scale,1536*scale)
 };
 const unit=fit(U/560,.65,3);
 c.save();c.fillStyle='#03121a';c.fillRect(0,0,W,H);draw(before);
 if(zoom<1){
  c.save();c.globalAlpha=(1-zoom)*.6;c.fillStyle='#021923';c.fillRect(0,0,W,H);
  for(const p of highCells){
   const u=ox+p.x*scale,v=oy+p.y*scale;
   const g=c.createRadialGradient(u,v,0,u,v,116*scale);
   g.addColorStop(0,'rgba(255,178,64,'+(.9-p.rank*.022)+')');g.addColorStop(1,'rgba(255,166,53,0)');
   c.fillStyle=g;c.fillRect(u-116*scale,v-116*scale,232*scale,232*scale)
  }
  c.restore()
 }
 const cut=(1-reveal)*W;
 if(reveal>0){
  c.save();c.beginPath();c.rect(cut,0,W-cut,H);c.clip();draw(after);c.restore();
  if(reveal<1){
   const glow=c.createLinearGradient(cut-34*unit,0,cut+34*unit,0);
   glow.addColorStop(0,'#71ffd500');glow.addColorStop(.5,'#75ffdf83');glow.addColorStop(1,'#71ffd500');
   c.fillStyle=glow;c.fillRect(cut-34*unit,0,68*unit,H);c.fillStyle='white';c.fillRect(cut-1.5*unit,0,3*unit,H);
  }
 }
 // Darken unfilled margins rather than stretching the edge of the imagery.
 const right=ox+1792*scale,bottom=oy+1536*scale;
 for(const [edge,limit,sign,vertical] of [[ox,0,1,false],[right,W,-1,false],[oy,0,1,true],[bottom,H,-1,true]]){
  if((edge-limit)*sign<=0)continue;
  const feather=Math.max(1,Math.min(.13*U,Math.abs(edge-(vertical?y:x))-r));
  const grad=vertical?c.createLinearGradient(0,edge,0,edge+sign*feather):c.createLinearGradient(edge,0,edge+sign*feather,0);
  grad.addColorStop(0,'#03121a');grad.addColorStop(1,'#03121a00');
  c.fillStyle=grad;c.fillRect(0,0,W,H);
 }
 const size=r+(manual===null?(1-step(.015,.15))*U*.12:0),tail=size*.28;
 c.lineWidth=3*unit;c.strokeStyle='#ffe19b';c.shadowColor='#001a22';c.shadowBlur=6*unit;
 c.lineWidth=1.25*unit;
 c.strokeRect(x-size,y-size,2*size,2*size);c.lineWidth=5*unit;
 for(let dx of [-1,1])for(let dy of [-1,1]){
  const X=x+dx*size,Y=y+dy*size;
  c.beginPath();c.moveTo(X-dx*tail,Y);c.lineTo(X,Y);c.lineTo(X,Y-dy*tail);c.stroke()
 }
 c.shadowBlur=0;
 if(t<.46&&manual===null){
  c.fillStyle='#fee9b1';c.fillRect(x-size,y-size+size*2*step(.02,.45),size*2,unit*1.8)
 }
 c.restore();
 return {x,y,r,reveal}
}
function drawFlight(manual=null){
 const W=screenMap.width,H=screenMap.height;
 const side=innerHeight<=520&&innerWidth>innerHeight;
 const top=tour.querySelector('.sky').offsetHeight-20;
 const end=side?innerHeight:innerHeight-tour.querySelector('.readout').offsetHeight+40;
 const yf=fit((top+end)*.5/innerHeight,.26,.5);
 const {x,y,r,reveal}=hotspotDraw(flightCtx,peeking?pics[2016]:pics[2014],pics[2024],activeSpot,elapsed,yf,side?.27:.5,peeking?0:manual);
 const d=W/innerWidth,px=fit(17*d,13,45);
 const c=flightCtx;c.save();
 const xx=fit(x,80*d,W-80*d),yy=fit(y-r-29*d-(manual===null?(1-easeFlight((elapsed-.015)/.135))*Math.min(W,H)*.12:0),top*d+18*d,end*d-24*d);
 c.fillStyle='#06161ae8';c.beginPath();c.roundRect(xx-52*d,yy-17*d,104*d,34*d,17*d);c.fill();
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=reveal>.5?'#80ffdb':'#fff';c.font='bold '+px+'px system-ui';
 c.fillText(peeking?'2016':reveal>.05&&reveal<.95?'2014 / 2024':reveal>=.95?'2024':'2014',xx,yy,94*d);c.restore();
 if(peeking)return;
 $('sweep').value=Math.round(1000*reveal);
 $('sweep').setAttribute('aria-valuetext','2024 年影像 '+Math.round(100*reveal)+'%')
}
function resizeFlight(){
 if(!tour.open)return;
 const d=Math.min(devicePixelRatio,2);
 screenMap.width=Math.round(innerWidth*d);screenMap.height=Math.round(innerHeight*d);
 drawFlight(rolling||elapsed<.5?null:+$('sweep').value/1000)
}
function pauseFlight(){
 rolling=false;cancelAnimationFrame(frameHandle);$('replay').innerHTML=svg('play');$('replay').setAttribute('aria-label','播放')
}
function peek(on){
 peeking=on;$('peek').setAttribute('aria-pressed',String(on));$('peek').textContent=on?'回到比較':'看 2016';
}
$('peek').onclick=()=>{
 pauseFlight();elapsed=1;peek(!peeking);drawFlight(+$('sweep').value/1000)
};
function runFlight(){
 peek(false);
 pauseFlight();if(elapsed>=.995)elapsed=0;
 rolling=true;$('replay').innerHTML=svg('pause');$('replay').setAttribute('aria-label','暫停');
 const start=performance.now()-elapsed*1000*flightSeconds;
 function tick(t){
  if(!rolling||!tour.open)return;
  elapsed=fit((t-start)/(1000*flightSeconds));drawFlight();
  if(elapsed<1)frameHandle=requestAnimationFrame(tick);else pauseFlight()
 }
 tick(performance.now())
}
function chooseSpot(i){
 peek(false);history.replaceState(null,"","#hot="+(i+1));
 pauseFlight();activeSpot=i;const spot=spots[i];
 $('spotName').textContent=spot.name;$('spotStory').textContent=spot.note;
 $('measure').textContent='Clay 1.5　·　第 '+spot.rank+' 名 / 156 格　·　差異值 '+spot.score.toFixed(3);
 [...$('chapters').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 elapsed=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?1:0;
 resizeFlight();drawFlight();if(!elapsed)runFlight()
}
function showHot(i=0){
 if(!ready||own||!spots[i])return;
 stop();hint();if(!tour.open)tour.showModal();chooseSpot(i)
}
function hotRoute(){
 if($('method').open)$('method').close();
 const m=/^#hot=([123])$/.exec(location.hash);
 if(tour.open)tour.close();
 if(!m)return false;
 if(own)scene(0);showHot(+m[1]-1);return true
}
function exitHot(){
 pauseFlight();if(tour.open)tour.close();
 if(location.hash.startsWith('#hot='))history.replaceState(null,'',location.pathname+location.search)
}
function compareSpot(){
 const s=spots[activeSpot];exitHot();
 const v={x:s.x/1792,y:s.y/1536,z:4,a:2014,b:2024,r:.5,tags:false};
 v.i=closest(v);setView(v);history.replaceState(null,"",new URL(linkFor(v,false)).hash)
}
spots.forEach((s,i)=>{
 const button=document.createElement('button'),n=document.createElement('span');
 n.textContent='0'+(i+1);button.append(n,s.short);button.onclick=()=>chooseSpot(i);$('chapters').append(button)
});
$('hot').onclick=()=>showHot();
$('replay').onclick=()=>rolling?pauseFlight():runFlight();
$('sweep').oninput=()=>{pauseFlight();peek(false);elapsed=1;drawFlight(+$('sweep').value/1000)};
$('endFlight').onclick=exitHot;
tour.oncancel=e=>{e.preventDefault();exitHot()};
tour.onclose=()=>{if(!tour.open)pauseFlight()};
$('spotMap').onclick=compareSpot;
$('spotFilm').onclick=()=>{const s=spots[activeSpot];compareSpot();openStudio(s)};
$('methodBtn').onclick=()=>{pauseFlight();$('method').showModal()};
$('spotLink').onclick=()=>{
 pauseFlight();const s=spots[activeSpot];
 panel.showModal();$('linkType').hidden=true;$('tryGuess').hidden=true;
 $('linkTitle').textContent='分享這個熱點';$('linkMessage').textContent='';
 $('manual').hidden=true;isGuess=false;linkURL=new URL('#hot='+(activeSpot+1),location.origin+location.pathname).href;
 $('manual').value=linkURL;$('sendLink').hidden=typeof navigator.share!=='function';
 $('copyLink').classList.toggle('primary',$('sendLink').hidden);panel.querySelector('.sight').hidden=true;
 hotspotDraw(card.getContext('2d'),pics[2014],pics[2024],activeSpot,.66,.45,.5,.5);
 $('cardText').textContent=s.name;$('explain').textContent='打開連結就能看到這一格的 2014 與 2024 航照。'
};
window.addEventListener('resize',resizeFlight);

function hotFilm(c,o,t,still){
 const i=spots.indexOf(o.spot);
 const mid=o.mid&&!still;
 const phase2=mid&&t>=.60;
 const progress=mid?(t<.4?t*1.2:phase2?.48+(t-.6)*1.5:.48+(t-.4)*1.8):t;
 const {reveal}=hotspotDraw(c,phase2?o.mid:o.a,mid&&!phase2?o.mid:o.b,i,progress,.428,.5,still?.5:null);
 const year=mid?(phase2?(reveal>.5?'2024':'2016'):(reveal>.5?'2016':'2014')):(reveal>.5?'2024':'2014');
 const question=['這裡的路，比房子早出現。','注意這條斜斜的路。','跑道旁，地面變亮了。'][i];
 const g=c.createLinearGradient(0,0,0,1280);
 for(const [y,a] of [[0,.93],[.2,.1],[.44,0],[.57,.1],[.76,.9],[1,1]])g.addColorStop(y,'rgba(3,15,23,'+a+')');
 c.fillStyle=g;c.fillRect(0,0,720,1280);
 function write(s,x,y,px,color,max=628,weight=700){
  c.font=weight+' '+px+'px "Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';c.textAlign='left';c.fillStyle=color;c.fillText(s,x,y,max)
 }
 const mint='#89ffde',gold='#ffdf9c';
 write('新店   /   AI 變遷熱點',44,98,34,mint);
 write(still?'2014  /  2024':year,41,203,99,'white');
 write('Clay v1.5    ·    試區第 '+o.spot.rank+' 名   /   156 格',45,892,30,gold);
 write(o.title,41,977,70,'white');
 write(still?'十年，這裡變了多少？':year==='2014'?'看金框裡，十年前是什麼？':year==='2016'?question:o.spot.line,45,1040,37,'white',627,500);
 c.fillStyle='#ffffff4a';c.fillRect(46,1080,625,3);c.fillStyle=mint;c.fillRect(46,1080,625*(still?1:t),4);
 write(o.credit||'黑牛看台灣',45,1142,27,'white',330);
 write('PrimeStride AI',459,1142,27,mint,215);
 write('圖資 © 內政部國土測繪中心　·　年份依影像浮水印',45,1193,22,'#dbebec',620,400)
}
