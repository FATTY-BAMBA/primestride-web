'use strict';
const studio=$('studio'),prev=$('preview'),previewCtx=prev.getContext('2d'),progress=studio.querySelector('progress'),video=$('result');
let generation=0,file,url,clock=0,paused=false,req,source,latest;
const isAppleTouch=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function present(clip){
 paused=true;cancelAnimationFrame(req);song.pause();
 file=clip.file;url=clip.url;
 $('download').href=$('openFile').href=url;$('download').download=file.name;
 $('render').hidden=progress.hidden=$('fields').hidden=$('resume').hidden=true;
 $('saved').hidden=false;$('still').disabled=false;
 $('step').textContent='短片完成';studio.scrollTop=0;
 $('format').textContent=clip.seconds+' 秒 · 720p · '+(file.size/1e6).toFixed(1)+' MB';
 let sharing=false;
 try{sharing=typeof navigator.share==='function'&&(!navigator.canShare||navigator.canShare({files:[file]}))}catch{}
 $('share').hidden=!sharing;$('download').classList.toggle('primary',!sharing);
 $('saveHelp').textContent=isAppleTouch
  ? (sharing?'按「分享影片」，再選「儲存影片」加入相簿。':'可開啟影片，再從 Safari 分享選單儲存影片。')+'下載的 MP4 可在「檔案」中找到。'
  :'若下載沒有反應，請開啟影片，再從瀏覽器選單儲存。';
 $('status').textContent=clip.label;
 $('pause').hidden=prev.hidden=true;video.hidden=false;
 video.onerror=()=>{if(url===clip.url&&video.getAttribute('src')){video.hidden=true;prev.hidden=false;previewCtx.drawImage(clip.still,0,0);$('status').textContent='此處無法播放，請開啟影片或下載 MP4。'}};
 video.muted=true;video.src=url;video.play().catch(()=>{})
}
$('resume').onclick=()=>{if(latest)present(latest)};
$('download').onclick=()=>{$('status').textContent=isAppleTouch?'若顯示預覽，請點分享圖示，再選「儲存影片」。':'已請瀏覽器下載，請查看下載紀錄。'};

const state={mode:2,length:0,sound:true};
const song=new Audio();song.loop=true;
function syncSong(){
 if(!studio.open||paused||!state.sound){song.pause();return}
 const secs=state.length?12:8;
 if(!song.src.endsWith('track'+secs+'.m4a?v=c3'))song.src='/time-machine/track'+secs+'.m4a?v=c3';
 song.currentTime=clock/1000%secs;
 song.play().catch(()=>{})
}
$('music').onclick=()=>{
 state.sound=!state.sound;$('music').textContent=state.sound?'♫ 配樂開':'♫ 配樂關';$('music').setAttribute('aria-pressed',state.sound);syncSong()
};
function config(){
 return {...source,title:$('heading').value.trim()||source.title,credit:$('credit').value.trim(),seconds:state.length?12:8,mode:state.mode}
}
function draw(){
 const o=config();film(previewCtx,o,clock/(o.seconds*1000)%1)
}
function loop(){
 cancelAnimationFrame(req);let last=performance.now();
 function tick(t){if(!studio.open||paused)return;
 if(t-last>=32){clock=!song.paused&&song.readyState>2?song.currentTime*1000:clock+t-last;last=t;draw()}
 req=requestAnimationFrame(tick)}
 draw();req=requestAnimationFrame(tick)
}
function pause(p){
 paused=p;$('pause').innerHTML=svg(p?'play':'pause');$('pause').setAttribute('aria-label',p?'播放預覽':'暫停預覽');syncSong();if(!p)loop()
}
$('pause').onclick=()=>pause(!paused);
for(let k of ['mode','length']){
 const group=[...$(k).children];group.forEach((btn,i)=>btn.onclick=()=>{state[k]=i;group.forEach((other,j)=>other.setAttribute('aria-pressed',i===j));clock=0;syncSong();draw()})
}
$('heading').oninput=$('credit').oninput=draw;
function clear(){
 song.pause();generation++;cancelAnimationFrame(req);video.onerror=null;video.pause();video.removeAttribute('src');video.load();url=file=null;
}
function resetStudio(){
 clear();clock=0;$('format').textContent='直式 9:16　·　720p';
 $('resume').hidden=!latest||latest.own!==source.own;
 $('resume').textContent=latest?'上次完成的影片（'+latest.seconds+' 秒）':'上次完成的影片';$('fields').hidden=false;$('step').textContent='製作時光短片';$('customize').open=false;studio.scrollTop=0;
 $('render').disabled=$('fields').disabled=$('still').disabled=false;
 $('render').hidden=prev.hidden=$('pause').hidden=false;
 video.hidden=$('saved').hidden=progress.hidden=true;$('status').textContent='';pause(false)
}
$('edit').onclick=resetStudio;
studio.onclose=clear;
$('make').onclick=()=>openStudio(null);
function openStudio(spot){
 stop();source=params();
 if(spot){
  source.spot=spot;source.title=spot.name;source.roads=false;
  state.mode=2;
  [...$('mode').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===2)))
 }
$('heading').value=source.title;$('credit').value='';
 studio.showModal();studio.scrollTop=0;resetStudio()
};
function exportCanvas(){
 const c=document.createElement('canvas');c.width=720;c.height=1280;return c.getContext('2d',{willReadFrequently:true})
}
$('still').onclick=()=>{
 const c=exportCanvas(),o=config();film(c,o,0,true);
 const link=document.createElement('a');link.href=c.canvas.toDataURL('image/jpeg',.96);
 link.download=o.title+'-'+o.ya+'-'+o.yb+'.jpg';link.click()
};
$('render').onclick=async()=>{
 pause(true);$('resume').hidden=true;$('fields').hidden=true;$('step').textContent='正在製作';$('render').hidden=true;studio.scrollTop=0;$('render').disabled=$('fields').disabled=$('still').disabled=true;
 $('pause').hidden=true;progress.hidden=false;progress.value=0;
 const started=performance.now(),token=++generation,o=config();$('status').textContent='正在製作，請保持視窗開啟…';
 try{
 if(state.sound){
 const audio=await fetch('/time-machine/score'+o.seconds+'.aac?v=c3');
 if(!audio.ok)throw Error('score');
 o.music=new Uint8Array(await audio.arrayBuffer())
 }
 if(generation!==token)return;
 const data=await exportMovie(exportCanvas(),o,async part=>{
 if(generation!==token)throw Error('cancel');
 progress.value=part;$('status').textContent='正在製作 '+Math.round(part*100)+'%';
 film(previewCtx,o,part);
 await new Promise(resolve=>setTimeout(resolve,1))
 });
 if(generation!==token)return;
 const output=new File([data],o.title.replace(/[\\/:*?"<>|]/g,'-')+'-'+o.ya+'-'+o.yb+'.mp4',{type:'video/mp4'});
 const still=exportCanvas();film(still,o,0,true);
 const newURL=URL.createObjectURL(output);
 if(latest)URL.revokeObjectURL(latest.url);
 latest={file:output,url:newURL,seconds:o.seconds,own:o.own,still:still.canvas,label:'製作耗時 '+Math.ceil((performance.now()-started)/1000)+' 秒 · 本頁保留最近一支'};
 present(latest);
 }catch(err){
 if(token!==generation)return;resetStudio();$('status').textContent='此瀏覽器無法製作影片，請關閉配樂再試，或先儲存對比圖。'
 }
};
$('share').onclick=async()=>{
 const current=file;if(!current)return;
 $('share').disabled=true;
 try{
  await navigator.share({files:[current]});
  if(file===current)$('status').textContent='已交給分享選單。需要備份也可以下載 MP4。'
 }catch(e){
  if(file===current)$('status').textContent=e.name==='AbortError'?'已取消分享，影片還在。':'分享未成功，請下載 MP4 或開啟影片。'
 }finally{$('share').disabled=false}
}
