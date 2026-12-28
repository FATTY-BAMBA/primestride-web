import data from "../content/beamReview.json";
// Model in millimetres. X follows detail left to right, Y up, Z across the section.
// Each polyline and every straight run retain a link to a single attributed schedule row.
function cageData(rec,rows){
 const d=rec,L=rec.span*1000,W=d.section[0]*10,H=d.section[1]*10;
 const hoop=rows.find(a=>a.family==='ties'),sd=data.rates[hoop.bar].mm,cover=40;
 const paths=[],batches=rows.map(a=>[]),tied=hoop.shape==='H';
 const add=(i,points,rad)=>{const path={points,rad,i};batches[i].push(path);paths.push(path)};
 let faces={};
 for(let face of ['top','bottom']){
  const upper=face==='top',s=upper?1:-1,occ=[],groups=rows.map((a,i)=>({...a,i})).filter(a=>a.family===face&&a.shape==='S').sort((a,b)=>(b.end-b.start)-(a.end-a.start));
  const pitchBar=data.rates[groups[0].bar].mm, maxLayer=Math.max(...d.groups[face].flat().map(a=>parseInt(a)));
  // Assign simultaneous span segments to distinct slots. Bars on opposite ends may reuse a slot.
  const orders=[];
  for(let a of groups)for(let k=0;k<a.qty;k++){
   let slot=occ.findIndex(times=>times.every(([lo,hi])=>lo>=a.end||hi<=a.start));
   if(slot<0){slot=occ.length;occ.push([])}
   occ[slot].push([a.start,a.end]);orders.push([slot,a]);
  }
  const depth=H/2-cover-sd-pitchBar/2-4;
  const span=W/2-cover-sd-pitchBar/2-4;
  const levels=Math.ceil(occ.length/maxLayer),dy=Math.max(2*pitchBar+1,52);
  faces[face]=s*(depth-dy*(levels-1));
  for(let [slot,a] of orders){
   let layer=Math.floor(slot/maxLayer),n=Math.min(maxLayer,occ.length-layer*maxLayer);
   // Place the through bars at both edges first.
   const rem=slot%maxLayer,pos=rem%2===0?rem/2:n-1-Math.floor(rem/2);
   const z=n===1?0:(pos/(n-1)*2-1)*span, y=s*(depth-layer*dy);
   add(a.i,[[a.start-L/2,y,z],[a.end-L/2,y,z]],pitchBar/2);
  }
 }
 rows.forEach((a,i)=>{
  if(a.family!=='side')return;
  const rad=data.rates[a.bar].mm/2,n=a.qty/2;
  for(let j=0;j<n;j++)for(let s of [-1,1]){
   const y=faces.bottom+(faces.top-faces.bottom)*(j+1)/(n+1), z=s*(W/2-cover-sd-rad);
   add(i,[[-L/2,y,z],[L/2,y,z]],rad);
  }
 });
 const stations=[],j=rec.ties;
 if(j.left){
  for(let k=0;k<j.left;k++)stations.push(50+k*j.pitches[0]*10);
  const a=stations.at(-1),b=L-50-(j.right-1)*j.pitches[2]*10;
  for(let k=1;k<=j.mid;k++)stations.push(a+(b-a)*k/(j.mid+1));
  for(let k=0;k<j.right;k++)stations.push(b+k*j.pitches[2]*10);
 }else for(let k=0;k<j.mid;k++)stations.push(50+k*(L-100)/(j.mid-1));
 // Closed hoop centreline only. No allowance for hook tails or laps.
 if(tied){
  const w=hoop.a/2,h=hoop.b/2,r=hoop.radius,poly=[];
  const arc=(cz,cy,p,q)=>{for(let k=0;k<=9;k++){const v=(p+(q-p)*k/9)*Math.PI/180;poly.push([0,cy+r*Math.sin(v),cz+r*Math.cos(v)])}};
  arc(-w+r,h-r,180,90);arc(w-r,h-r,90,0);arc(w-r,-h+r,0,-90);arc(-w+r,-h+r,-90,-180);
  poly.push(poly[0]);
  for(let pos of stations)add(rows.indexOf(hoop),poly.map(([x,y,z])=>[pos-L/2+x,y,z]),sd/2);
 }
 return {L,W,H,paths,batches,stations,rows,rec,faces,tied};
}
const steelColors={top:'#a99dff',bottom:'#45d5ff',ties:'#ffb666',side:'#6df0b4'};
const Vec3={
 add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],
 mul:(a,b)=>[a[0]*b,a[1]*b,a[2]*b],
 sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
 dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 norm:a=>Vec3.mul(a,1/Math.max(.00001,Math.hypot(...a))),
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
};
function tubeBatches(model){
 const {add,sub,mul,dot,cross,norm}=Vec3;
 const batches=[],vs=[],idx=[];
 for(let bunch of model.batches){
  const begin=idx.length;
  for(let {points:pts,rad} of bunch){
   let j=0,offset=0,frame=null;
   const n=pts.length===2?16:8;
   for(let p of pts){
    let tan=norm(sub(pts[Math.min(pts.length-1,j+1)],pts[Math.max(0,j-1)]));
    if(!frame)frame=Math.abs(tan[0])>.9?[0,1,0]:[1,0,0];
    frame=norm(sub(frame,mul(tan,dot(frame,tan))));
    const sec=cross(tan,frame),base=vs.length/7;
    if(j)offset+=Math.hypot(...sub(p,pts[j-1]));
    for(let k=0;k<n;k++){
     let th=k*2*Math.PI/n,m=add(mul(frame,Math.cos(th)),mul(sec,Math.sin(th)));
     vs.push(...add(p,mul(m,rad)),...m,offset/rad);
     if(j){
      const a=base+k,b=base+(k+1)%n;
      idx.push(a-n,b-n,b,b,a,a-n)
     }
    }
    if(j===0||j===pts.length-1){
     const cap=vs.length/7;
     vs.push(...p,...mul(tan,j?1:-1),offset/rad);
     for(let k=0;k<n;k++)idx.push(cap,base+k,base+(k+1)%n);
    }
    j++;
   }
  }
  batches.push([begin,idx.length-begin])
 }
 return {vs:new Float32Array(vs),idx:new Uint32Array(idx),batches}
}
function getSteelGL(can){
 const g=can.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
 if(!g)return null;
 function shader(type,src){const s=g.createShader(type);g.shaderSource(s,src);g.compileShader(s);
  if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));return s}
 const prog=g.createProgram();
 g.attachShader(prog,shader(g.VERTEX_SHADER,`#version 300 es
 precision highp float;
 layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in float t;
 uniform vec3 R,U,F,eye,offset;uniform vec4 cam;uniform vec2 pan;
 out vec3 N,P;out float T;
 void main(){vec3 pos=p+offset;vec3 diff=pos-eye;
 float w=1.0-dot(diff,F)*cam.z;
 gl_Position=vec4(dot(diff,R)*cam.x+pan.x*w,dot(diff,U)*cam.y+pan.y*w,-dot(diff,F)*cam.w,w);
 N=n;P=p;T=t;}`));
 g.attachShader(prog,shader(g.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec3 N,P; in float T;
 uniform vec3 F,color; uniform float clipX,brightness;out vec4 outColor;
 void main(){if(P.x>clipX)discard;vec3 n=normalize(N);
 vec3 light=normalize(vec3(-.42,.86,.43));
 float diff=max(0.,dot(n,light)),spec=pow(max(0.,dot(n,normalize(light+F))),25.);
 float rim=pow(1.-abs(dot(n,F)),2.);
 float t=T*0.81+dot(n,vec3(.0,.22,.12));
 float seam=1.-smoothstep(.05,.16,abs(fract(t)-.5));
 float level=(1.-smoothstep(.23,.74,fwidth(t)));
 vec3 mat=color*(.50+.52*diff+.14*rim+.16*max(n.y,0.)+.15*level*seam);
 mat+=vec3(.62*spec+.16*rim);
 outColor=vec4(mat*brightness,1.0);}`));
 g.linkProgram(prog);if(!g.getProgramParameter(prog,g.LINK_STATUS))throw Error(g.getProgramInfoLog(prog));g.useProgram(prog);
 const uniforms={};for(let name of 'R U F eye offset cam pan color clipX brightness'.split(' '))uniforms[name]=g.getUniformLocation(prog,name);
 let buf=g.createBuffer(),ibo=g.createBuffer(),batches=null;
 g.bindBuffer(g.ARRAY_BUFFER,buf);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ibo);
 for(let i=0;i<3;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,i===2?1:3,g.FLOAT,false,28,i*12)}
 g.enable(g.DEPTH_TEST);
 let last=null;
 return (obj,view,styles)=>{
  g.viewport(0,0,can.width,can.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  if(!obj)return;
  if(last!==obj){
   const mesh=tubeBatches(obj);last=obj;
   g.bufferData(g.ARRAY_BUFFER,mesh.vs,g.STATIC_DRAW);g.bufferData(g.ELEMENT_ARRAY_BUFFER,mesh.idx,g.STATIC_DRAW);batches=mesh.batches;
  }
  for(let key of ['R','U','F','eye'])g.uniform3fv(uniforms[key],view[key]);
  g.uniform4fv(uniforms.cam,view.cam);g.uniform2fv(uniforms.pan,view.pan);
  g.uniform1f(uniforms.clipX,view.clipX);
  for(let i=0;i<batches.length;i++){
   const [start,count]=batches[i],s=styles[i];if(!s.visible||!count)continue;
   g.uniform3fv(uniforms.offset,s.trans);
   g.uniform3fv(uniforms.color,s.rgb);g.uniform1f(uniforms.brightness,s.light);
   g.drawElements(g.TRIANGLES,count,g.UNSIGNED_INT,start*4);
  }
 }
}
function cpuSteel(can){
 const ctx=can.getContext('2d');
 const {add,mul,sub,dot}=Vec3;
 return (obj,v,styles)=>{
  const w=can.width,h=can.height;
  ctx.clearRect(0,0,w,h);if(!obj)return;
  const q=[],project=p=>{
   const a=sub(p,v.eye),d=dot(a,v.F),f=1-d*v.cam[2];
   return [(1+v.pan[0]+dot(a,v.R)*v.cam[0]/f)*w/2,(1-v.pan[1]-dot(a,v.U)*v.cam[1]/f)*h/2,d,f]
  };
  for(let {points:pts,i,rad} of obj.paths){const st=styles[i];if(!st.visible)continue;
   const col='rgb('+st.rgb.map(a=>Math.min(255,Math.round(a*st.light*238))).join(',')+')';
   for(let j=1;j<pts.length;j++){
    let a=pts[j-1],b=pts[j];if(a[0]>v.clipX&&b[0]>v.clipX)continue;
    if(b[0]>v.clipX)b=add(a,mul(sub(b,a),(v.clipX-a[0])/(b[0]-a[0])));
    if(a[0]>v.clipX)a=add(b,mul(sub(a,b),(v.clipX-b[0])/(a[0]-b[0])));
    const n=pts.length===2?48:1;
    for(let k=0;k<n;k++){
     const one=project(add(st.trans,add(a,mul(sub(b,a),k/n)))),two=project(add(st.trans,add(a,mul(sub(b,a),(k+1)/n))));
     q.push([(one[2]+two[2])/2,one,two,col,Math.max(.65,rad*v.cam[0]*w/one[3])])
    }
   }
  }
  q.sort((a,b)=>a[0]-b[0]);ctx.lineCap='round';
  for(let [,a,b,c,size] of q){
   ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.strokeStyle=c;ctx.lineWidth=size;ctx.stroke();
   if(size>3){ctx.lineWidth=size*.28;ctx.strokeStyle='#ffffff48';ctx.stroke()}
  }
 }
}
// The caller owns the mount, so fallback/cleanup never replaces a React-owned node.
export function rig(mount, name, syncRig){
 let canvasEl=document.createElement('canvas');
 canvasEl.tabIndex=0;
 canvasEl.setAttribute('aria-label',name);
 mount.replaceChildren(canvasEl);
 let paint,renderer;
 try{paint=getSteelGL(canvasEl);if(paint)renderer='WebGL 2'}catch(err){console.warn(err)}
 if(!paint){const tmp=canvasEl.cloneNode(false);canvasEl.replaceWith(tmp);canvasEl=tmp;paint=cpuSteel(tmp);renderer='Canvas'}
 const {dot,sub,add,cross,norm,mul}=Vec3,can=canvasEl;
 const v={};let last='',obj=null,pending=false,styles=[];
 function defaults(){
  Object.assign(v,{yaw:-.77,tilt:.29,zoom:1,px:0,py:0,explode:false,hide:new Set(),choice:-1,isolate:false,fraction:1,pose:'iso'});
 }
 defaults();
 function set(r,rows){
  const key=r.uid||r.id;
  if(key!==last){
   last=key;defaults();obj=r.id?cageData(r,rows):null;
  }
  render()
 }
 function style(a,i){
  const focus=i===v.choice,muted=v.choice!==-1&&!focus;
  const rgb=steelColors[a.family].slice(1).match(/../g).map(x=>parseInt(x,16)/255);
  const dy=v.explode?(a.family==='top'?1:a.family==='bottom'?-1:0)*obj.H*.68:0;
  return {visible:!v.hide.has(a.family)&&(!v.isolate||!muted),rgb,light:muted ? .32:focus?1.19:1,trans:[0,dy,0]};
 }
 function camera(){
  const {L,W,H}=obj,w=can.width,h=can.height;
  const {yaw,tilt}=v,F=[Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)];
  const R=[Math.cos(yaw),0,-Math.sin(yaw)],U=cross(F,R);
  const eye=[0,0,0],corners=[];
  const h0=H*(v.explode?1.28:.5);
  for(let x of [-1,1])for(let y of [-1,1])for(let z of [-1,1])corners.push([L*x/2,h0*y,W*z/2]);
  const fac=v.pose==='iso'||v.pose==='free' ? .78/Math.hypot(L,W,2*h0):0;
  const pr=corners.map(p=>[dot(p,R)/(1-dot(p,F)*fac),dot(p,U)/(1-dot(p,F)*fac)]);
  const [xmin,xmax,ymin,ymax]=[Math.min(...pr.map(a=>a[0])),Math.max(...pr.map(a=>a[0])),Math.min(...pr.map(a=>a[1])),Math.max(...pr.map(a=>a[1]))];
  const scale=.9*Math.min(w/(xmax-xmin),h/(ymax-ymin))*v.zoom;
  const cam=[scale*2/w,scale*2/h,fac,.89/Math.hypot(L,W,2*h0)];
  const pan=[-(xmin+xmax)*scale/w+v.px,-(ymin+ymax)*scale/h+v.py];
  return {R,U,F,cam,pan,eye,clipX:v.fraction===1?L:(v.fraction-.5)*L};
 }
 function drawNow(){
  const w=can.clientWidth,h=can.clientHeight;if(!w||!h)return;
  const d=Math.min(2.5,Math.max(1.5,devicePixelRatio||1),2500/w);
  if(can.width!==Math.round(w*d)||can.height!==Math.round(h*d)){can.width=Math.round(w*d);can.height=Math.round(h*d)}
  styles=obj?obj.rows.map(style):[];
  paint(obj,obj?camera():null,styles);
 }
 function render(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;drawNow()})}}
 function reset(pose='iso'){
  const angles={iso:[-.77,.29],end:[Math.PI/2,0],side:[0,0],top:[0,Math.PI/2]};
  [v.yaw,v.tilt]=angles[pose];v.px=0;v.py=0;v.zoom=1;v.pose=pose;render()
 }
 function magnify(x){v.zoom=Math.min(9,Math.max(.4,v.zoom*x));render()}
 const pressed=new Map();let startSpan=0;
 can.addEventListener('pointerdown',e=>{e.preventDefault();can.focus({preventScroll:true});can.setPointerCapture(e.pointerId);pressed.set(e.pointerId,[e.clientX,e.clientY]);can.classList.add('held')});
 can.addEventListener('pointermove',e=>{
  if(!pressed.has(e.pointerId)||!obj)return;
  const [x,y]=pressed.get(e.pointerId),dx=e.clientX-x,dy=e.clientY-y;pressed.set(e.pointerId,[e.clientX,e.clientY]);
  if(pressed.size>1){const [a,b]=[...pressed.values()],newD=Math.hypot(...sub([...a,0],[...b,0]));if(startSpan>0)magnify(newD/startSpan);startSpan=newD}
  else if(e.shiftKey||e.buttons===2){v.px+=dx*2/can.clientWidth;v.py-=dy*2/can.clientHeight}
  else{v.yaw+=dx*.009;v.tilt=Math.min(1.555,Math.max(-1.555,v.tilt+dy*.008));v.pose='free';syncRig()}
  render()
 });
 for(let k of ['pointerup','lostpointercapture','pointercancel'])can.addEventListener(k,e=>{pressed.delete(e.pointerId);startSpan=0;can.classList.remove('held')});
 can.oncontextmenu=e=>e.preventDefault();
 can.addEventListener('wheel',e=>{if(!obj||document.activeElement!==can)return;e.preventDefault();magnify(Math.exp(-e.deltaY*.0015))},{passive:false});
 can.onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','0'].includes(e.key)){
  e.preventDefault();if(e.key==='0')reset();else if(e.key==='-'||['+','='].includes(e.key))magnify(e.key==='-' ? .8 :1.25);else {v.yaw+=e.key==='ArrowRight' ? .09 :e.key==='ArrowLeft'?-.09:0;v.tilt=Math.min(1.55,Math.max(-1.55,v.tilt+(e.key==='ArrowUp' ? .09 :e.key==='ArrowDown'?-.09:0)));v.pose='free'}
  render();syncRig()
 }};
 const resize=new ResizeObserver(render);
 resize.observe(can);
 function destroy(){resize.disconnect();can.remove();obj=null;last='';}
 return {set,render,reset,magnify,drawNow,destroy,v,renderer,get data(){return obj}}
}
