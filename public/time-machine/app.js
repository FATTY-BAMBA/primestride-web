'use strict';
const $=id=>document.getElementById(id);
const icons={quiz:'<path d="m3 9 6-6h6l6 6-9 12L3 9Z"/><path d="M10 8a2.1 2.1 0 1 1 3.6 1.5L12 11v.8M12 15h.01"/>',copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 4 2.2Q12 12 12 14m0 3h.01"/>',photos:'<rect x="3" y="5" width="16" height="16" rx="3"/><path d="M3 17l5-5 4 4 3-3 4 4M16 4h6m-3-3v6"/><circle cx="9" cy="10" r="1"/>',film:'<rect x="3" y="5" width="13" height="14" rx="3"/><path d="M16 10l6-3v10l-6-3z"/>',split:'<path d="M9 7l-5 5 5 5m6-10 5 5-5 5"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',target:'<circle cx="12" cy="12" r="7.5"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/><circle cx="12" cy="12" r="1"/>',play:'<path d="M7 4l12 8-12 8z" fill="currentColor"/>',pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',x:'<path d="M6 6l12 12M6 18 18 6"/>',save:'<path d="M4 16v5h16v-5M12 3v13m-5-5 5 5 5-5"/>',share:'<path d="M5 10H3v11h18V10h-2M12 15V3M7 8l5-5 5 5"/>',image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M3 17l5-4 4 4 4-5 5 5"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>';
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',svg(el.dataset.i)));
document.querySelectorAll('.x').forEach(el=>el.onclick=()=>el.closest('dialog').close());
const map=$('map'),ctx=map.getContext('2d'),split=$('split'),years=[2014,2016,2024],pics={};
const places=[
 {name:'央北重劃區',title:'新店央北',x:692,y:495,z:1.92},
 {name:'十四張站',title:'十四張站',x:666,y:247,z:2.03},
 {name:'陽光橋',title:'新店陽光橋',x:340,y:519,z:1.68}
];
const landmarks=[['陽光橋',337,521],['新店溪',350,258],['十四張站',671,254],['陽光運動公園',277,590],['十四張歷史公園',623,438]];
let idx=0,cam,own=false,ratio=.5,showTags=true,playing=false,ready=false,baseA=2014,baseB=2024,custom,drag,anim;
const a=$('ya'),b=$('yb');
let focusLock=null;
function focusedCam(w,h,lock=focusLock){
 if(!lock||own)return cam;
 const {x,y,z}=lock;
 const im=pics[baseA],s=Math.max(w/im.width,h/im.height);
 const fitZ=Math.max(w/(s*im.width*2*Math.min(x,1-x)),h/(s*im.height*2*Math.min(y,1-y)));
 return {x,y,z:Math.max(z,fitZ)}
}
function params(){
 return {mid:!own&&baseA===2014&&baseB===2024?pics[2016]:null,roads:!own&&idx===0&&Math.abs(cam.x-692/896)<.052&&Math.abs(cam.y-495/768)<.05,a:own?custom.a:pics[baseA],b:own?custom.b:pics[baseB],cam:{...focusedCam(map.width,map.height)},own,ya:a.value,yb:b.value,title:own?custom.name:places[idx].title}
}
function options(){
 for(let el of [a,b]){
 el.replaceChildren();el.disabled=own;
 const list=own?[el===a?custom.ya:custom.yb]:el===a?years.slice(0,-1):years.slice(1);
 list.forEach(y=>el.add(new Option(y,y)));
 if(!own)el.value=el===a?baseA:baseB;
 }
}
a.onchange=b.onchange=e=>{
 baseA=+a.value;baseB=+b.value;
 if(baseA>=baseB){if(e.target===a)baseB=2024;else baseA=2014}
 options();stop();paint()
};
function hint(){$('tip').style.opacity=0}
function ratioTo(r){ratio=fit(r);split.style.left=ratio*100+'%';split.setAttribute('aria-valuenow',Math.round(100*ratio));paint()}
function paint(){
 if(!ready)return;
 if(typeof drawQuiz==='function'&&drawQuiz())return;
 const o=params();drawPair(ctx,o,ratio);
 const v=box(o.a,map.width,map.height,o.cam),w=map.clientWidth,h=map.clientHeight;
 $('pins').replaceChildren();
 if(!own&&showTags){
 let last=[];
 for(const [name,x,y] of landmarks){
 const u=(x*2-v.x)/v.sw*w,l=(y*2-v.y)/v.sh*h;
 if(u<65||u>w-80||l<133||l>h-(w>940?130:185)||Math.abs(u-ratio*w)<(w>740?74:57)||last.some(([xx,yy])=>Math.abs(xx-u)<126&&Math.abs(yy-l)<65))continue;
 let mark=document.createElement('div');mark.className='pin';mark.textContent=name;mark.style.cssText='left:'+u+'px;top:'+l+'px';$('pins').append(mark);last.push([u,l]);
 }}
}
function resize(){
 const d=Math.min(2,devicePixelRatio);
 map.width=Math.round(map.clientWidth*d);map.height=Math.round(map.clientHeight*d);paint()
}
new ResizeObserver(resize).observe($('main'));
function stop(){
 cancelAnimationFrame(anim);playing=false;$('play').innerHTML=svg('play');$('play').setAttribute('aria-label','自動播放')
}
function togglePlay(){
 if(!ready)return;hint();if(playing){stop();return}
 playing=true;$('play').innerHTML=svg('pause');$('play').setAttribute('aria-label','暫停');
 const start=performance.now(),phase=Math.acos(2*ratio-1);
 function frame(t){ratioTo(.5+.5*Math.cos(phase+(t-start)*Math.PI/3900));anim=requestAnimationFrame(frame)}
 anim=requestAnimationFrame(frame)
}
$('play').onclick=togglePlay;
function scene(i){
 stop();focusLock=null;idx=i;own=i===3;
 const v=own?custom:places[i];cam=own?{x:.5,y:.5,z:1}:{x:v.x/896,y:v.y/768,z:v.z};
 $('local').textContent=own?'我的照片':'新北市・新店區';$('title').textContent=v.name;
 $('source').hidden=$('tags').hidden=$('sendView').hidden=$('invite').hidden=$('hot').hidden=own;
 [...$('scenes').children].forEach((btn,j)=>btn.setAttribute('aria-pressed',j===idx));
 options();ratioTo(.5)
}
function tile(o,i){
 const el=document.createElement('button'),c=document.createElement('canvas');c.width=300;c.height=160;
 const z=i===3?1:o.z*1.4;
 const im=i===3?o.b:pics[2024],v=box(im,300,160,{x:i===3?.5:o.x/896,y:i===3?.5:o.y/768,z});
 c.getContext('2d').drawImage(im,v.x,v.y,v.sw,v.sh,0,0,300,160);
 el.append(c,i===3?'我的照片':o.name);el.onclick=()=>{hint();scene(i)};$('scenes').append(el)
}
function unlock(){if(focusLock){cam=focusedCam(map.width,map.height);focusLock=null}}
function zoom(v){if(!ready)return;hint();stop();unlock();cam.z=fit(cam.z*v,1,Math.max(4,cam.z));paint()}
$('plus').onclick=()=>zoom(1.22);$('minus').onclick=()=>zoom(1/1.22);$('reset').onclick=()=>scene(idx);
$('tags').onclick=()=>{showTags=!showTags;$('tags').setAttribute('aria-pressed',showTags);paint()};
map.onwheel=e=>{e.preventDefault();if(!$("quiz").hidden)return;zoom(e.deltaY>0?1/1.12:1.12)};
for(const el of [split,map]){
 el.onpointerdown=e=>{
 if(!ready||drag||e.button!==0||!$('quiz').hidden)return;
 hint();stop();if(el===map)unlock();el.setPointerCapture(e.pointerId);
 const im=params().a,v=box(im,map.width,map.height,cam);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,v,im};
 if(el===split)ratioTo(e.clientX/map.clientWidth)
 };
 el.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 if(el===split){ratioTo(e.clientX/map.clientWidth);return}
 const {x,y,v,im}=drag;
 cam.x=fit((v.x+v.sw*(.5+(x-e.clientX)/map.clientWidth))/im.width,v.sw/(2*im.width),1-v.sw/(2*im.width));
 cam.y=fit((v.y+v.sh*(.5+(y-e.clientY)/map.clientHeight))/im.height,v.sh/(2*im.height),1-v.sh/(2*im.height));paint()
 };
 el.onlostpointercapture=()=>drag=null;
}
split.onkeydown=e=>{const key={ArrowLeft:ratio-.05,ArrowRight:ratio+.05,Home:0,End:1}[e.key];if(key!=null){e.preventDefault();hint();stop();ratioTo(key)}};
$('help').onclick=$('source').onclick=()=>{stop();$('guide').showModal()};
$('add').onclick=()=>{stop();if(ready)$('upload').showModal()};
function load(src){return new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src})}
const drafts=[],currentYear=new Date().getFullYear();
for(let i of [0,1]){
 const col=document.createElement('div'),name=i?'後來':'以前';
 col.innerHTML='<label class="pick"><input type="file" required accept="image/jpeg,image/png,image/webp" aria-label="'+name+'的照片"><span>'+name+'的照片</span></label><label>'+name+'的年份<input type="number" required min="1800" max="'+currentYear+'" value="'+(currentYear-(i?0:10))+'" id="date'+i+'"></label>';
 document.querySelector('.twos').append(col);
 const file=col.querySelector('input');
 file.onchange=async()=>{
 const f=file.files[0];drafts[i]=null;if(!f)return;
 const url=URL.createObjectURL(f);$('photoError').textContent='';
 try{
 const img=await load(url);if(file.files[0]!==f)return;
 const c=document.createElement('canvas'),s=Math.min(1,2400/Math.max(img.width,img.height));
 c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);
 c.getContext('2d').drawImage(img,0,0,c.width,c.height);
 drafts[i]=c;col.querySelector('.pick').style.backgroundImage='url('+c.toDataURL('image/jpeg',.4)+')';
 col.querySelector('span').textContent='更換照片'
 }catch{$('photoError').textContent='無法讀取照片，請選擇 JPG、PNG 或 WebP。';file.value=''}
 finally{URL.revokeObjectURL(url)}
 }
}
$('pair').onsubmit=e=>{
 e.preventDefault();const ya=$('date0').value,yb=$('date1').value;
 if(!drafts[0]||!drafts[1]){$('photoError').textContent='請等兩張照片載入完成。';return}
 if(+ya>=+yb){$('photoError').textContent='請把較早的年份放在左邊。';return}
 custom={ya,yb,name:$('where').value.trim()||'我的回憶',a:drafts[0],b:drafts[1]};
 $('scenes').children[3]?.remove();tile(custom,3);scene(3);$('scenes').scrollLeft=999;hint();$('upload').close()
};
window.addEventListener('DOMContentLoaded',async()=>{
 try{await Promise.all(years.map(async y=>pics[y]=await load('/time-machine/'+y+'.jpg')));
 places.forEach(tile);ready=true;resizeSafe();$('sendView').disabled=$('hot').disabled=false;restoreLocation();$('loading').hidden=true;$('make').disabled=false;setTimeout(hint,6000)
 }catch{$('loading').textContent='無法載入圖資，請重新整理。'}
});
function resizeSafe(){scene(0);resize()}

