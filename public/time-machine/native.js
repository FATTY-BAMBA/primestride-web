'use strict';
async function exportMovie(ctx,o,update){
 if(typeof VideoEncoder!=='undefined'&&typeof Mp4Muxer!=='undefined'){
 let enc,problem;
 try{
 const cfg={codec:'avc1.42001f',width:720,height:1280,framerate:24,bitrate:6500000,latencyMode:'realtime',avc:{format:'avc'}};
 if((await VideoEncoder.isConfigSupported(cfg)).supported){
 const {target,mux}=startMux(Mp4Muxer,o.music);
 enc=new VideoEncoder({output(chunk,meta){try{mux.addVideoChunk(chunk,meta)}catch(e){problem=e}},error:e=>problem=e});enc.configure(cfg);
 const frames=o.seconds*24;
 for(let i=0;i<frames;i++){
 if(problem)throw problem;
 film(ctx,o,i/frames);
 const frame=new VideoFrame(ctx.canvas,{timestamp:Math.round(i*1e6/24),duration:Math.round(1e6/24)});
 try{enc.encode(frame,{keyFrame:i%48===0})}finally{frame.close()}
 if(i%4===0)await update(i/frames);
 if(enc.encodeQueueSize>8)await enc.flush()
 }
 await enc.flush();if(problem)throw problem;
 if(o.music)soundtrack(o.music,mux,o.seconds);mux.finalize();return new Uint8Array(target.buffer)
 }
 }catch(e){if(e.message==='cancel')throw e}
 finally{if(enc&&enc.state!=='closed')enc.close()}
 }
 const raw=await encode(HME,ctx,o,update);return o.music?rescore(raw,o.music,o.seconds,Mp4Muxer):raw
}
