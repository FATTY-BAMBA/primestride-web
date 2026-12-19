import grid from "@/content/twinPeaks.json";

export type Layer = "points" | "ground" | "terrain";

// Orthographic projection in metres, with the same scale on all three axes.
type Pixel = [number,number];
const stops = [[53,105,233],[48,189,227],[68,227,189],[203,231,128],[255,184,88]];
function colour(z:number) {
  const t=Math.max(0,Math.min(3.999,(z-198)/20)), k=Math.floor(t);
  return stops[k].map((n,i)=>n+(stops[k+1][i]-n)*(t-k));
}
const rgb = Array.from({length:401},(_,i)=>colour(198+i/5));
const palette = (z:number) => rgb[Math.min(400,Math.max(0,Math.round((z-198)*5)))];
const heights = grid as (number|null)[][];
function at(i:number,j:number) { return heights[j]?.[i] ?? null; }
function slope(i:number,j:number) {
  const a=at(i,j)!;
  const dx=((at(i+1,j)??a)-(at(i-1,j)??a))/4;
  const dy=((at(i,j+1)??a)-(at(i,j-1)??a))/4;
  return Math.min(1.1, .48+.53*(.8+dx*.52-dy*.28)/Math.hypot(1,dx,dy));
}

// Rasterise to a depth buffer so that a foreground hillside hides distant points.
// The caller caches this layer while the user changes sections.
export function makeScene(canvas: HTMLCanvasElement, points: Uint16Array | null, layer: Layer, yaw:number, tilt:number) {
  const W=canvas.width,H=canvas.height,c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(tilt),b=Math.sin(tilt);
  const bottom=184;
  const width=240*(Math.abs(c)+Math.abs(s));
  let low=Infinity, high=-Infinity;
  for(let j=0;j<120;j++) for(let i=0;i<120;i++) {
    const d=s*(2*i-119)+c*(2*j-119);
    low=Math.min(low, d*b+bottom*a);
    high=Math.max(high, d*b+(at(i,j)??239)*a);
  }
  const scale=Math.min(W*.91/width,H*.90/(high-low)), centre=H*.53+scale*(high+low)*.5;
  function xy(x:number,y:number,z:number):Pixel {
    return [W/2+scale*(c*(x-120)-s*(y-120)),centre-scale*(b*(s*(x-120)+c*(y-120))+a*z)];
  }
  const ctx=canvas.getContext("2d")!;
  const backdrop=ctx.createLinearGradient(0,0,0,H);
  backdrop.addColorStop(0,"#101b32");backdrop.addColorStop(1,"#091124");
  ctx.fillStyle=backdrop; ctx.fillRect(0,0,W,H);
  ctx.lineWidth=Math.max(W/1100,1);
  for(let x=0;x<=240;x+=20){
    ctx.strokeStyle=x%120===0?"#49566d":"#273551";
    ctx.beginPath();
    ctx.moveTo(...xy(x,0,bottom));ctx.lineTo(...xy(x,240,bottom));
    ctx.moveTo(...xy(0,x,bottom));ctx.lineTo(...xy(240,x,bottom));ctx.stroke();
  }
  if (layer==="terrain") {
    // Painter's order along the two grid axes. Draw one tile per valid sample.
    // No tile or bridging faces are generated over an empty cell.
    for(let r=0;r<120;r++)for(let u=0;u<120;u++){
      const j=c>=0?119-r:r,i=s>=0?119-u:u,z=at(i,j);
      if(z===null)continue;
      const x=i*2,y=j*2,col=palette(z), shade=slope(i,j);
      function corner(k:number,l:number) {
        let sum=0,n=0;
        for(const dx of [-1,0])for(const dy of [-1,0]){
          const v=at(k+dx,l+dy);
          if(v!==null){sum+=v;n++;}
        }
        return sum/n;
      }
      const nw=xy(x,y+2,corner(i,j+1)),ne=xy(x+2,y+2,corner(i+1,j+1));
      const sw=xy(x,y,corner(i,j)),se=xy(x+2,y,corner(i+1,j));
      const face=(corners:Pixel[],f:number)=>{
        ctx.beginPath();ctx.moveTo(...corners[0]);
        for(let k=1;k<corners.length;k++) ctx.lineTo(...corners[k]);
        ctx.closePath();ctx.fillStyle=ctx.strokeStyle="rgb("+col.map(t=>Math.round(t*f)).join(",")+")";
        ctx.lineWidth=1.1;ctx.fill();ctx.stroke();
      };
      if(c>=0 ? j===0 : j===119) {
        const edgeY=c>=0?y:y+2;
        face([c>=0?sw:nw,c>=0?se:ne,xy(x+2,edgeY,bottom),xy(x,edgeY,bottom)],.32);
      }
      if(s>=0 ? i===0 : i===119) {
        const edgeX=s>=0?x:x+2;
        face([s>=0?sw:se,s>=0?nw:ne,xy(edgeX,y+2,bottom),xy(edgeX,y,bottom)],.42);
      }
      face([nw,ne,se,sw],shade);
    }
  } else if(points) {
    const image=ctx.getImageData(0,0,W,H), pixels=image.data;
    const depth=new Float32Array(W*H);depth.fill(-Infinity);
    const size=Math.max(1,Math.round(scale*.88));
    for(let p=0;p<points.length;p+=4) {
      const tag=points[p+3],ground=tag>=256;
      if(!ground && layer==="ground")continue;
      const x=points[p]/100-120,y=points[p+1]/100-120,z=points[p+2]/100;
      const d=s*x+c*y,front=b*z-a*d;
      const l=Math.round(W*.5+scale*(c*x-s*y)-size*.5),t=Math.round(centre-scale*(d*b+a*z)-size*.5);
      const col=ground?palette(z):[199,212,242];
      const f=(.43+(tag&255)/382)*(ground?1.1:.86);
      if(t<0||l<0||l+size>W||t+size>H) continue;
      for(let dy=0;dy<size;dy++)for(let dx=0;dx<size;dx++) {
        const k=(t+dy)*W+l+dx;
        if(depth[k]>=front)continue;
        depth[k]=front;
        pixels[k*4]=col[0]*f;pixels[k*4+1]=col[1]*f;pixels[k*4+2]=col[2]*f;
      }
    }
    ctx.putImageData(image,0,0);
  }
  return {canvas,xy};
}

export function drawSection(canvas: HTMLCanvasElement, scene:ReturnType<typeof makeScene>, row:number, focus:number|null) {
  const ctx=canvas.getContext("2d")!,W=canvas.width;
  ctx.drawImage(scene.canvas,0,0);
  const y=1+row*2,vals=heights[row], xy=scene.xy;
  const unit=Math.max(W/760,1);
  const valid=vals.map((v,i)=>v===null?null:xy(1+i*2,y,v)).filter((x):x is Pixel=>!!x);
  if(!valid.length)return;
  const endpoints=[valid[0],valid[valid.length-1]];
  for (const [n,point] of endpoints.entries()){
    const [x,v]=point;
    ctx.strokeStyle="#ffffffaa";ctx.lineWidth=unit;ctx.beginPath();ctx.moveTo(x,v);ctx.lineTo(x,v-19*unit);ctx.stroke();
    const cy=Math.max(16*unit,v-26*unit);
    ctx.beginPath();ctx.arc(x,cy,11*unit,0,Math.PI*2);ctx.fillStyle="#fefdee";ctx.fill();
    ctx.fillStyle="#0b1830";ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="bold "+13*unit+"px Arial,sans-serif";ctx.fillText(n?"B":"A",x,cy+unit);
  }
  ctx.lineCap=ctx.lineJoin="round";
  ctx.beginPath();let pen=false;
  for(let i=0;i<vals.length;i++){
    const z=vals[i];if(z===null){pen=false;continue;}
    const pos=xy(1+i*2,y,z);
    if(pen)ctx.lineTo(...pos);else ctx.moveTo(...pos);
    pen=true;
  }
  ctx.strokeStyle="#0b142ea0";ctx.lineWidth=6*unit;ctx.stroke();
  ctx.strokeStyle="#fffcc6";ctx.lineWidth=2.8*unit;ctx.stroke();
  if(focus!==null) {
    const z=vals[focus];if(z===null)return;
    const pos=xy(1+2*focus,y,z);
    ctx.beginPath();ctx.arc(...pos,6*unit,0,Math.PI*2);ctx.fillStyle="#3522fa";ctx.fill();ctx.strokeStyle="white";ctx.lineWidth=2*unit;ctx.stroke();
  }
}
