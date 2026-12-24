'use strict';
const fit=(x,min=0,max=1)=>Math.min(max,Math.max(min,x));
function box(im,w,h,cam){
 const s=Math.max(w/im.width,h/im.height)*cam.z;
 const sw=w/s,sh=h/s;
 return {x:fit(cam.x*im.width-sw/2,0,im.width-sw),y:fit(cam.y*im.height-sh/2,0,im.height-sh),sw,sh,s}
}
function drawPair(ctx,opts,r,fade=false){
 const {width:w,height:h}=ctx.canvas;
 ctx.fillStyle='#0b1718';ctx.fillRect(0,0,w,h);
 const paint=im=>{const b=box(im,w,h,opts.cam);ctx.drawImage(im,b.x,b.y,b.sw,b.sh,0,0,w,h)};
 paint(opts.b);ctx.save();
 if(fade)ctx.globalAlpha=r;else{ctx.beginPath();ctx.rect(0,0,w*r,h);ctx.clip()}
 paint(opts.a);ctx.restore()
}
function film(ctx,o,t,card=false){
 if(o.mode===2&&o.spot)return hotFilm(ctx,o,t,card);
 if(o.mode===2)return cinema(ctx,o,t,card)
 const W=720,H=1280, ease=x=>.5-.5*Math.cos(Math.PI*fit(x));
 const r=card?.5:t<.2?.5+.5*ease(t/.2):t<.34?1:t<.71?1-ease((t-.34)/.37):t<.83?0:.5*ease((t-.83)/.17);
 const cam={...o.cam,z:o.cam.z*(1+.13*ease(t*2<=1?t*2:2-2*t))},fade=o.mode===1&&!card;
 drawPair(ctx,{...o,cam},r,fade);
 const g=ctx.createLinearGradient(0,0,0,H);
 for(const [p,c] of [[0,.84],[.25,.04],[.56,0],[.85,.89],[1,.97]])g.addColorStop(p,'rgba(3,14,19,'+c+')');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 const aqua='#76f9d6';
 function tx(s,x,y,size,col='#fff',weight=700,width=610,align='left'){
 ctx.font=weight+' '+size+'px "Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
 ctx.textAlign=align;ctx.fillStyle=col;ctx.fillText(s,x,y,width)}
 if(!fade&&r>.002&&r<.998){
 ctx.fillStyle='#ffffffee';ctx.fillRect(W*r-2,0,4,H*.72);
 ctx.beginPath();ctx.arc(W*r,580,24,0,2*Math.PI);ctx.fill();
 ctx.strokeStyle='#133134';ctx.lineWidth=3;ctx.beginPath();for(let j of [-1,1]){ctx.moveTo(W*r+5*j,573);ctx.lineTo(W*r+12*j,580);ctx.lineTo(W*r+5*j,587)}ctx.stroke();ctx.beginPath()}
 function year(n,x,alpha,col){
 ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle='#07181bee';ctx.beginPath();ctx.roundRect(x,94,172,84,18);ctx.fill();
 tx(n,x+86,154,53,col,800,149,'center');ctx.restore()}
 year(o.ya,42,fit((r-.27)*6),'#fff');year(o.yb,506,fit((.73-r)*6),aqua);
 tx('台灣時光機   /   '+(o.own?'我的回憶':'新北市・新店區'),48,913,28,aqua);
 tx(o.title,44,1006,72,'#fff',800,625);
 tx(o.credit||'你還認得這裡嗎？',48,1070,36,'#fff',500);
 ctx.fillStyle='#ffffff55';ctx.fillRect(48,1110,624,4);ctx.fillStyle=aqua;if(card||t>0)ctx.fillRect(48,1110,624*(card?1:t),4);
 tx(o.own?'台灣時光機':'黑牛看台灣   ×   PrimeStride AI',48,1161,24);
 if(!o.own)tx('圖資來源　內政部國土測繪中心　｜　年份依影像浮水印',48,1206,22,'#dce9eb',400)
}
async function encode(HME,ctx,o,progress){
 const enc=await HME.createH264MP4Encoder();
 try{
 const n=o.seconds*24;
 Object.assign(enc,{width:720,height:1280,frameRate:24,speed:9,quantizationParameter:21,groupOfPictures:48});
 enc.initialize();
 for(let i=0;i<n;i++){
 film(ctx,o,i/n);enc.addFrameRgba(new Uint8Array(ctx.getImageData(0,0,720,1280).data.buffer));
 if(i%3===0) await progress(i/n)}
 enc.finalize();return enc.FS.readFile(enc.outputFilename)
 }catch(err){try{enc.finalize()}catch{}throw err}finally{enc.delete()}
}
if(typeof module!=='undefined')module.exports={film,encode};

function cinema(c,o,t,card){
 const W=720,H=1280,A='#79ffdb',ink='#031519',gold='#ffe3a6',mid=!!o.mid;
 const ease=x=>.5-.5*Math.cos(Math.PI*fit(x)),ramp=(a,b)=>ease((t-a)/(b-a));
 const stack=card?1:1-ramp(.068,.166)+ramp(.836,.956);
 const k=card?0:ramp(.14,.315)-ramp(.63,.864);
 const cam={...o.cam,z:Math.max(1,o.cam.z*(1-.09*stack+.12*k))};
 const letter=(s,x,y,size,w=650,col='white',max=610,align='left')=>{
 c.font=w+' '+size+'px "Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
 c.textAlign=align;c.fillStyle=col;c.fillText(String(s),x,y,max)
 };
 const cover=(y,h,v)=>{
 const g=c.createLinearGradient(0,y,0,y+h);
 for(const [p,a] of v)g.addColorStop(p,'rgba(2,13,22,'+a+')');
 c.fillStyle=g;c.fillRect(0,y,W,h)
 };
 function scene(im,dy=0){
 const b=box(im,W,H,cam);
 c.drawImage(im,b.x,b.y,b.sw,b.sh,0,dy,W,H);
 }
 const X=360,Y=587;
 function reveal(im,q){
 if(q<=0)return;if(q>=1){scene(im);return}
 let r=q*860;
 c.save();c.beginPath();c.arc(X,Y,r,0,Math.PI*2);c.clip();scene(im);c.restore();
 c.save();c.globalAlpha=Math.sin(q*Math.PI);
 const halo=c.createRadialGradient(X,Y,Math.max(0,r-70),X,Y,r+12);
 halo.addColorStop(0,'#71fbd800');halo.addColorStop(.82,'#74ffdd61');halo.addColorStop(1,'#75ffdf00');
 c.fillStyle=halo;c.fillRect(0,0,W,H);
 c.beginPath();c.arc(X,Y,r,0,2*Math.PI);c.strokeStyle='#c1ffec';c.lineWidth=3;c.stroke();c.restore()
 }
 function tracks(){
 const p=ramp(.221,.399),vis=ramp(.213,.286)*(1-ramp(.424,.508));
 if(!vis||!o.roads||!mid)return;
 const b=box(o.a,W,H,cam);
 c.save();c.globalAlpha=vis;c.lineCap='round';
 for(const [x,y,u,v] of [[1178,746,1575,1006],[1190,1154,1453,832],[1120,876,1613,1229]]){
 let sx=(x-b.x)*b.s,sy=(y-b.y)*b.s;
 c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+(u-x)*p*b.s,sy+(v-y)*p*b.s);
 c.strokeStyle='#ffbf5555';c.lineWidth=11;c.stroke();c.strokeStyle=gold;c.lineWidth=3;c.stroke()
 }c.restore()
 }
 c.save();
 c.fillStyle=ink;c.fillRect(0,0,W,H);
 if(stack>0){
 const cut=H*(t<.5?1-stack*.5:stack*.5);
 c.save();c.beginPath();c.rect(0,0,W,cut);c.clip();scene(o.a,cut/2-H/2);
 cover(0,cut,[[0,.68],[.37,.04],[.67,0],[1,.84]]);c.restore();
 c.save();c.beginPath();c.rect(0,cut,W,H-cut);c.clip();scene(o.b,cut/2);
 cover(cut,H-cut,[[0,.47],[.32,0],[.63,0],[1,.78]]);c.restore();
 c.fillStyle=A;c.fillRect(0,cut-2,W,4);
 c.save();c.globalAlpha=stack;
 letter(o.ya,44,147,83,800);letter(o.yb,44,cut+106,83,800,A);
 letter(o.title,43,cut-44,70,800,'white',575);
 const gap=Number(o.yb)-Number(o.ya);
 letter(gap+' 年，差多少？',45,cut-131,31,700,gold);
 c.restore()
 }else{
 scene(o.a);
 const first=ramp(.313,.422),second=ramp(mid?.542:.386,mid?.672:.627);
 if(mid)reveal(o.mid,first);
 reveal(o.b,second);tracks();
 cover(0,H,[[0,.86],[.25,.04],[.52,0],[.78,.5],[.92,.92],[1,.95]]);
 const show=ramp(.165,.201)*(1-ramp(.795,.836));
 const phase=second>.48?2:mid&&first>.46?1:0;
 c.save();c.globalAlpha=show;
 const color=[gold,'#fff',A][phase];
 letter([o.ya,'2016',o.yb][phase],42,211,122,800,color,480);
 letter(o.title,48,270,39,700,'#fff',580);
 const message=o.roads&&mid?['先記住這片田。','路，先出現了。','你認得現在的央北嗎？'][phase]:
 [o.own?'還記得那時候嗎？':'先記住這個畫面。','再看一次同個地方。','你還認得這裡嗎？'][phase];
 letter(message,44,1035,48,700,'white',598);
 const cursor=48+576*fit((t-.166)/.67);
 for(let i=0;i<=36;i++){
 const px=48+i*16,hh=i%6===0?20:8;
 c.fillStyle=px<=cursor?color:'#ffffff85';c.fillRect(px,942-hh/2,2,hh)}
 c.fillStyle=color;c.fillRect(cursor-2,925,5,34);
 c.restore()
 }
 cover(1080,200,[[0,0],[.41,.66],[1,.89]]);
 letter(o.credit||(o.own?'我的回憶':'台灣時光機'),44,1132,28,700,'#ffffff',308);
 letter(o.own?'台灣時光機':'PrimeStride AI',649,1132,25,700,A,263,'right');
 if(!o.own)letter('圖資來源　內政部國土測繪中心　｜　年份依影像浮水印',44,1181,21,400,'#e0ecec',617);
 c.restore()
}
