(()=>{
'use strict';
const $=id=>document.getElementById(id);
let english=false, stage=0, current=-1;
let pending=false, submitted=false;
const endpoint='https://formspree.io/f/xykrerqj';
const codes=['structural','aerial-cad','change','lidar','bridge','tunnel','annotation','other','none'];
const needsContact=()=>current!==8 && [1,2,3].includes($('decision').selectedIndex);
function updateContact(){
 const requested=needsContact();
 $('emailBlock').hidden=!requested;
 $('email').required=requested;
 $('email').disabled=!requested;
 if(!requested)$('email').value='';
 $('badEmail').hidden=true;
}
const t=(zh,en)=>english?en:zh;
const services=[
['整理結構圖說、編製數量表並核對版次','Turn drawings into quantities and check revisions','draw'],
['把空拍影像轉成 CAD 圖和面積表','Turn aerial images into CAD drawings and area tables','draw'],
['比對工地或沿線影像，找出優先現勘位置','Compare site images and decide where to inspect','monitor'],
['用光達點雲繪製建物與地面剖面、比對高程','Check building and ground profiles from LiDAR scans','monitor'],
['依構件整理檢測照片與疑似缺失','Link inspection photos and possible defects to each component','monitor'],
['按里程追蹤隧道襯砌的歷次異狀','Track tunnel defects by location across inspections','monitor'],
['標註及複核影像或點雲，供 AI 訓練使用','Label and review images or point clouds for AI training','training'],
['其他需求','Something else','alternate'],
['都用不上','None of these','alternate']
];
const choice=()=>document.querySelector('input[name=service]:checked');
const radios=[];
const answers=services.map(()=>'');
const followups=services.map(()=>0);
const estimates=['freq','hours','past','cost'];
const sections=['first','second','third','sent'];
function cue(){
 if(current<0)return;
 $('whyLabel').textContent=current===8?t('哪裡不符合你們的需求？（選填）','Why don’t these fit your work? (optional)'):
 current===7?t('還有哪件事想找人幫忙？（選填）','What would help instead? (optional)'):
 t('你會怎麼用？或是要先確認什麼才放心用？（選填）','How would you use the result, or what would you check first? (optional)');
 $('why').placeholder=current===8?t('簡單說明原因就好','One reason is enough'):
 current===7?t('我們比較需要的是……','Our team could use help with…'):
 t('我想拿來……','I’d use it to…');
}
services.forEach(([zh,en,group],i)=>{
 const wrap=document.createElement('label'),r=document.createElement('input'),s=document.createElement('span');
 wrap.className='pick';r.name='service';r.type='radio';r.value=String(i);r.autocomplete='off';
 s.setAttribute('data-en',en);s.textContent=zh;
 r.addEventListener('change',()=>{
  if(!r.checked)return;
  if(current>=0){answers[current]=$('why').value;followups[current]=$('decision').selectedIndex}
  current=i;
  $('needChoice').hidden=true;
  $('extra').hidden=false;$('followup').hidden=i===8;
  $('why').value=answers[i];$('decision').selectedIndex=followups[i];
  updateContact();cue();
 });
 radios.push(r);wrap.append(r,s);$(group).append(wrap);
});
function render(){
 const sel=id=>$(id).options[$(id).selectedIndex].textContent;
 const row=(name,value)=>name+(english?' — ':'｜')+value;
 const lines=[t('PrimeStride AI 工程實務回饋','PrimeStride AI · Project feedback'),''];
 lines.push(row(t('耗時工作','What took time'),$('noTask').checked?t('目前想不到','Nothing comes to mind'):$('task').value.trim()));
 if(!$('noTask').checked){
  const titles=[t('近三個月','Past three months'),t('上次團隊總工時','Total team hours'),t('上次處理方式','Last approach'),t('上次總成本（新臺幣）','Last cost including staff time')];
  estimates.forEach((id,i)=>{if($(id).selectedIndex>0)lines.push(row(titles[i],sel(id)))});
 }
 lines.push('',row(t('最需要協助的工作','First priority'),services[current][english?1:0]));
 if($('why').value.trim())lines.push(row(current===8?t('原因','Reason'):current===7?t('實際需求','Other task'):t('應用或希望確認的事項','Use or checks'),$('why').value.trim()));
 if(current!==8&&$('decision').selectedIndex)lines.push(row(t('後續意願','Follow-up'),sel('decision')));
 $('message').value=lines.join('\n');
 $('copyStatus').textContent='';
}
function pause(){ $('clipen').pause();$('clipzh').pause() }
function show(i){
 stage=i;pause();remember();
 document.querySelectorAll('.step').forEach((node,j)=>{if(i===j)node.setAttribute('aria-current','step');else node.removeAttribute('aria-current')});
 sections.forEach((s,j)=>$(s).hidden=i!==j);
 $('main').classList.toggle('wide',i===1);
 $('steps').hidden=i===3;
 $('foot').hidden=i===3;
 $('sendError').hidden=true;
 if(i===2){updateContact();render()}
 (i===1?$('surveyHeading'):$(sections[i])).querySelector('h1').focus({preventScroll:true});window.scrollTo(0,0);
}
$('noTask').onchange=()=>{$('task').disabled=$('noTask').checked;$('detail').hidden=$('noTask').checked;$('needTask').hidden=true};
$('task').oninput=()=>$('needTask').hidden=true;
$('toVideo').onclick=()=>{if(!$('noTask').checked&&!$('task').value.trim()){$('needTask').hidden=false;$('task').focus();return}show(1)};
$('back').onclick=()=>show(0);
$('toReview').onclick=()=>{if(!choice()||current<0){$('needChoice').hidden=false;radios[0].focus();return}show(2)};
$('edit').onclick=()=>show(1);
$('clear').onclick=()=>{
 if(!window.confirm(t('要清除這份回覆，重新開始嗎？','Clear these answers and start over?')))return;
 current=-1;answers.fill('');followups.fill(0);
 $('task').value='';$('why').value='';$('message').value='';$('email').value='';$('detail').open=false;$('copyStatus').textContent='';
 $('noTask').checked=false;$('noTask').onchange();
 [...estimates,'decision'].forEach(id=>$(id).selectedIndex=0);
 radios.forEach(r=>r.checked=false);$('extra').hidden=true;$('needChoice').hidden=true;
 [$('clipzh'),$('clipen')].forEach(v=>{if(v.readyState)v.currentTime=0});
 forget();show(0);
};
$('copy').onclick=async()=>{
 let ok=false;
 try{await navigator.clipboard.writeText($('message').value);ok=true}catch{
 const m=$('message');m.focus();m.select();m.setSelectionRange(0,m.value.length);
 try{ok=document.execCommand('copy')}catch{}
 }
 $('copyStatus').textContent=ok?t('已複製。請回到 LINE，貼上後再送出。','Copied. Paste your reply into LINE and send it there.'):t('請長按回覆內容，選擇「全選」再「複製」。','Press and hold the reply, choose Select All, then Copy.');
};
$('decision').onchange=updateContact;
$('email').oninput=()=>$('badEmail').hidden=true;

function payload(){
 // Keep service keys and estimate categories comparable across languages.
 const record={
  subject:'PrimeStride AI | Engineering feedback',
  interest:'Construction data services',
  language:english?'en':'zh-TW',
  service:codes[current],
  message:$('message').value,
  _gotcha:$('website').value
 };
 if(!$('noTask').checked){
  for(const id of estimates){
   const input=$(id);
   if(input.selectedIndex>0)record[id]=input.options[input.selectedIndex].dataset.en;
  }
 }
 if(current!==8 && $('decision').selectedIndex>0){
  record.followup=$('decision').options[$('decision').selectedIndex].dataset.en;
 }
 if(needsContact())record.email=$('email').value.trim();
 return record;
}

$('submit').onclick=async()=>{
 if(pending || submitted || stage!==2 || current<0)return;
 $('sendError').hidden=true;
 if(needsContact() && (!$('email').value.trim() || !$('email').checkValidity())){
  $('badEmail').hidden=false;
  $('email').focus();
  return;
 }
 if($('website').value){$('sendError').hidden=false;return}
 const data=payload();
 pending=true;
 const buttons=['submit','edit','clear','lang'];
 buttons.forEach(id=>$(id).disabled=true);
 $('email').readOnly=true;
 $('sendStatus').textContent=t('正在送出…','Sending…');
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),20000);
 try{
  const response=await fetch(endpoint,{
   method:'POST',credentials:'omit',redirect:'error',signal:controller.signal,
   headers:{'Content-Type':'application/json','Accept':'application/json'},
   body:JSON.stringify(data)
  });
  if(!response.ok || response.redirected)throw Error('Request rejected');
  const result=await response.json();
  if(result?.ok!==true || result.errors?.length || result.error)throw Error('Unconfirmed');
  submitted=true;forget();
  show(3);
  $('email').value='';$('why').value='';$('task').value='';$('message').value='';
  answers.fill('');followups.fill(0);
 }catch{
  $('sendError').hidden=false;
 }finally{
  clearTimeout(timer);
  pending=false;
  buttons.forEach(id=>$(id).disabled=false);
  $('email').readOnly=false;
  $('sendStatus').textContent='';
 }
};

/* Only the active tab holds the survey draft. Exclude email, honeypot and preview content. */
const draftKey = 'primestride:engineering:v3';
const expiry = 2 * 60 * 60 * 1000;
let canSave = true;
function unavailable(){
 canSave=false;
 const hint=$('draftNote');
 hint.dataset.en='This browser can’t save a draft. Keep this tab open until you finish.';
 hint.dataset.zh='這個瀏覽器無法暫存草稿。填寫完成前，請保留這個分頁。';
 hint.textContent=t(hint.dataset.zh,hint.dataset.en);
}
function forget(){
 try { sessionStorage.removeItem(draftKey); }catch{unavailable()}
}
function remember(){
 if(!canSave || submitted || stage===3)return;
 const chosen=choice();
 const task=$('task').value;
 const none=$('noTask').checked;
 const optional=estimates.map(k=>$(k).selectedIndex);
 if(!task&&!none&&!chosen&&!optional.some(Boolean)&&current===-1){forget();return}
 if(current>=0){answers[current]=$('why').value;followups[current]=$('decision').selectedIndex}
 try{
   sessionStorage.setItem(draftKey,JSON.stringify({until:Date.now()+expiry,stage,task,none,optional,details:$('detail').open,
     current,answers,followups}));
 }catch{unavailable()}
}
function restore(){
 let raw;
 try {raw=sessionStorage.getItem(draftKey)}catch{unavailable();return}
 if (!raw)return;
 try{
  const row=JSON.parse(raw);
  const valid=(n,count)=>Number.isInteger(n)&&n>=0&&n<count;
  if(!Number.isFinite(row.until)||row.until<Date.now()||!valid(row.stage,3)||
    typeof row.task!=='string'||typeof row.none!=='boolean'||(row.current!==-1&&!valid(row.current,services.length))||
    row.answers.length!==services.length||row.followups.length!==services.length||
    !row.answers.every(a=>typeof a==='string')||!row.followups.every(n=>valid(n,$('decision').options.length))||
    row.optional.length!==estimates.length||!row.optional.every((n,i)=>valid(n,$(estimates[i]).options.length)))return forget();
  $('task').value=row.task.slice(0,170);
  $('noTask').checked=row.none;
  $('noTask').onchange();
  $('detail').open=!!row.details;
  estimates.forEach((id,i)=>$(id).selectedIndex=row.optional[i]);
  services.forEach((_,i)=>{answers[i]=row.answers[i].slice(0,180);followups[i]=row.followups[i]});
  if(row.current>=0){
    const selected=radios[row.current];
    selected.checked=true;
    selected.dispatchEvent(new Event('change'));
  }
  if(row.stage>0 && ($('task').value.trim()||row.none))show(row.stage===2 && current===-1 ? 1 : row.stage);
 }catch{forget()}
}
document.addEventListener('prime-language',ev=>{english=ev.detail; cue(); if(stage===2)render()});
document.dispatchEvent(new Event('prime-ready'));
restore();
for(const ev of ['change','input']) $('main').addEventListener(ev,remember);
window.addEventListener('pagehide',remember);
document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()});

})();
