'use strict';
// Coordinates use the full orthophoto, independent of the receiving screen's aspect ratio.
const pinsForGame=[['央北重劃區',692,495],['十四張站',671,254],['陽光橋',337,521]];
const panel=$('sharePanel'),quiz=$('quiz'),card=$('card'),normalTitle=document.title;
let viewState,quizState=null,linkURL,revealFrame,isGuess=false;
function closest(v){
 const scores=pinsForGame.map(([,x,y])=>(896*v.x-x)**2+(768*v.y-y)**2);
 return scores.indexOf(Math.min(...scores))
}
function capture(){
 const {a:im,cam:c}=params(),boxNow=box(im,map.width,map.height,c);
 const x=(boxNow.x+boxNow.sw/2)/im.width,y=(boxNow.y+boxNow.sh/2)/im.height;
 return {i:idx,a:baseA,b:baseB,x,y,z:focusLock?.z??c.z,r:ratio,tags:showTags}
}
function linkFor(v,game){
 const precise=n=>Math.round(n*1e6);
 const values=[v.i,v.a,v.b,precise(v.x),precise(v.y),precise(v.z),precise(v.r),Number(v.tags)];
 const dest=new URL(game?'/guess':'/zh/time-machine',location.origin);
 dest.hash=(game?'guess':'view')+'='+values.join('.');
 return dest.href
}
function decodeView(hash){
 const match=/^#(guess|view)=([0-9]{1,8}(?:\.[0-9]{1,8}){7})$/.exec(hash);
 if(!match)return null;
 const [i,a,b,x,y,z,r,tags]=match[2].split('.').map(Number);
 if(i>2||!years.includes(a)||!years.includes(b)||a>=b||x<1||y<1||x>=1e6||y>=1e6||z<1e6||z>32000000||r>1e6||tags>1)return null;
 return {i,a,b,x:x/1e6,y:y/1e6,z:z/1e6,r:r/1e6,tags:!!tags,game:match[1]==='guess'}
}
function setView(v){
 stop();hint();baseA=v.a;baseB=v.b;showTags=v.tags;
 $('tags').setAttribute('aria-pressed',String(showTags));
 scene(v.i);cam={x:v.x,y:v.y,z:v.z};focusLock={...cam};ratioTo(v.r)
}
function restoreLocation(){
 if(!ready)return;
 const v=decodeView(location.hash || (location.pathname.endsWith('/guess')?'#guess=0.2014.2024.772321.644531.1920000.500000.1':''));
 if(panel.open)panel.close();
 if($('studio').open)$('studio').close();
 if($('upload').open)$('upload').close();
 if($('guide').open)$('guide').close();
 leaveGame();
 if(proRoute()||hotRoute())return;
 if(v){setView(v);if(v.game)startGame(v)}
 else if(location.hash.startsWith('#guess')||location.hash.startsWith('#view')){
  $('tip').textContent='連結不完整，請重新選擇位置';$('tip').style.opacity=1;
  setTimeout(()=>{hint();$('tip').textContent='左右拖曳，穿越時光'},3800)
 }
}
window.addEventListener('hashchange',restoreLocation);
function startGame(v){
 stop();quizState={...v,progress:0,done:false};
 document.body.classList.add('guessing');document.title='猜猜看，這是新店的哪裡？｜台灣時光機';
 quiz.hidden=$('exitGame').hidden=false;
 $('map').setAttribute('aria-label','舊航照，猜猜畫面中央的位置');
 $('question').textContent='猜猜看，這是新店的哪裡？';
 $('clue').textContent='畫面正中央離哪個地標最近？';
 $('seeAI').hidden=true;
 $('stamp').textContent=v.a+' 年';
 $('choices').replaceChildren();
 pinsForGame.forEach(([name],i)=>{
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>reveal(i);
  $('choices').append(b)
 });
 $('choices').hidden=$('giveUp').hidden=false;$('afterGuess').hidden=true;
 $('question').focus({preventScroll:true});paint()
}
function drawQuiz(){
 if(!quizState)return false;
 const v=quizState;
 // Use the same field of view for the old photo and reveal.
 const o=params(),r=1-v.progress;
 drawPair(ctx,o,r);
 if(r>0&&r<1){
  ctx.fillStyle='#95ffde';ctx.fillRect(map.width*r-2,0,4,map.height)
 }
 return true
}
function reveal(choice){
 const v=quizState;if(!v||v.done)return;
 v.done=true;const answer=closest(v);
 $('choices').hidden=$('giveUp').hidden=true;$('afterGuess').hidden=false;$('seeAI').hidden=false;
 $('question').textContent=(choice===answer?'猜對了！':choice<0?'答案揭曉！':'差一點！')+pinsForGame[answer][0];
 $('clue').textContent='離中心點最近的地標 · '+v.a+' 年到 '+v.b+' 年';
 $('stamp').textContent=v.b+' 年';
 $('question').focus({preventScroll:true});
 const start=performance.now(),instant=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function step(t){
  if(v!==quizState)return;
  v.progress=instant?1:.5-.5*Math.cos(Math.PI*fit((t-start)/1250));paint();
  if(v.progress<1)revealFrame=requestAnimationFrame(step)
 }
 step(start)
}
function leaveGame(){
 if(!quizState)return;
 cancelAnimationFrame(revealFrame);quizState=null;quiz.hidden=$('exitGame').hidden=true;
 document.body.classList.remove('guessing');document.title=normalTitle;
 $('map').setAttribute('aria-label','新店前後影像，可拖曳平移');paint()
}
function returnToMap(){
 const v=quizState;leaveGame();setView(v);
 if(location.hash.startsWith('#guess=')||location.pathname.endsWith('/guess'))history.replaceState(null,'',linkFor(v,false));
 $('sendView').focus({preventScroll:true})
}
$('giveUp').onclick=()=>reveal(-1);
$('exitGame').onclick=returnToMap;
$('seeAI').onclick=()=>{returnToMap();showHot()};
$('again').onclick=()=>{
 const i=(closest(quizState)+1)%3;leaveGame();scene(i);
 const v=capture();
 history.replaceState(null,'',linkFor(v,true));startGame(v)
};
$('myTurn').onclick=()=>{returnToMap();openPanel(true)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&quizState)returnToMap()});
function openPanel(game=false){
 if(own||!ready)return;stop();hint();
 $('linkTitle').textContent='分享時光機';$('linkType').hidden=false;
 viewState=decodeView(new URL(linkFor(capture(),false)).hash);
 panel.showModal();selectLink(game)
}
$('sendView').onclick=()=>openPanel();
$('invite').onclick=()=>openPanel(true);
function selectLink(game){
 isGuess=game;const v=viewState,name=pinsForGame[closest(v)][0];
 linkURL=linkFor(v,game);
 // Only the featured puzzle has a fixed shortcut. Keep every custom crop intact.
 if(game && new URL(linkURL).hash==='#guess=0.2014.2024.772321.644531.1920000.500000.1')
  linkURL='https://www.primestrideai.com/guess';
 [...$('linkType').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===game)));
 const c=card.getContext('2d');
 const o={a:pics[v.a],b:pics[v.b],cam:focusedCam(card.width,card.height,v)};
 drawPair(c,o,game?1:v.r);
 if(!game){c.fillStyle='white';c.fillRect(v.r*card.width-1.5,0,3,card.height)}
 panel.querySelector('.sight').hidden=!game;
 $('cardText').textContent=game?v.a+' 年 · 猜猜這是哪裡？':v.a+'  /  '+v.b+'　'+name+'附近';
 $('explain').textContent=game?'朋友只會看到舊航照，猜完才會揭曉。這題的答案是「'+name+'」。':'對方會看到同一個中心點、年份、縮放與分界。螢幕比例不同時，邊緣取景會略有差異。';
 $('tryGuess').hidden=!game;
 $('sendLink').hidden=typeof navigator.share!=='function';
 $('copyLink').classList.toggle('primary',$('sendLink').hidden);
 $('manual').hidden=true;$('manual').value=linkURL;$('linkMessage').textContent=''
}
[...$('linkType').children].forEach((b,i)=>b.onclick=()=>selectLink(i===1));
$('tryGuess').onclick=()=>{panel.close();setView(viewState);startGame(viewState)};
$('sendLink').onclick=async()=>{
 const url=linkURL,title=isGuess?'猜猜看，這是新店的哪裡？':'台灣時光機 · 新店';
 try{await navigator.share({url,title});if(linkURL===url)$('linkMessage').textContent='已交給分享選單。'}
 catch(e){if(linkURL===url)$('linkMessage').textContent=e.name==='AbortError'?'已取消，還可以再分享。':'無法開啟分享選單，請改用複製連結。'}
};
$('copyLink').onclick=async()=>{
 const url=linkURL;
 try{await navigator.clipboard.writeText(url);if(linkURL===url)$('linkMessage').textContent=isGuess?'已複製挑戰連結，貼給朋友猜猜看！':'已複製位置連結。'}
 catch{
  if(linkURL!==url)return;
  const el=$('manual');el.hidden=false;el.focus();el.select();el.setSelectionRange(0,el.value.length);
  $('linkMessage').textContent='請長按連結或按鍵盤快捷鍵複製。'
 }
};
