'use strict';
function soundtrack(bytes,muxer,seconds){
 let i=0,n=-1,frames=seconds*48000/1024;
 while(i+7<=bytes.length&&n<frames){
 if(bytes[i]!==255||(bytes[i+1]&0xf0)!==240)throw Error('aac');
 const size=(bytes[i+3]&3)*2048+bytes[i+4]*8+(bytes[i+5]>>5);
 if(size<8||i+size>bytes.length)throw Error('size');
 if(n>=0)muxer.addAudioChunkRaw(bytes.subarray(i+7,i+size),'key',Math.round(n*1024000000/48000),Math.round(Math.min(1,frames-n)*1024000000/48000));
 i+=size;n++
 }
 if(n<frames)throw Error('audio');
}
function startMux(lib,music){
 const target=new lib.ArrayBufferTarget();
 const conf={target,video:{codec:'avc',width:720,height:1280},fastStart:'in-memory'};
 if(music)conf.audio={codec:'aac',sampleRate:48000,numberOfChannels:2};
 const mux=new lib.Muxer(conf);
 return {target,mux}
}
function rescore(raw,music,seconds,lib){
 const {target,mux}=startMux(lib,true),view=new DataView(raw.buffer,raw.byteOffset,raw.length),uint=i=>view.getUint32(i);
 function atom(s,lo=0,end=raw.length){
 for(let i=lo;i+8<=end;){
 const len=uint(i);if(len<8||i+len>end)break;
 if(String.fromCharCode(...raw.subarray(i+4,i+8))===s)return [i+8,i+len];i+=len}
 throw Error(s)
 }
 let track;
 for(const name of ['moov','trak','mdia','minf','stbl'])track=atom(name,...(track||[]));
 const [sd,sdEnd]=atom('stsd',...track),[cc,end]=atom('avcC',sd+94,sdEnd);
 const meta={decoderConfig:{codec:'avc1.42001f',description:raw.slice(cc,end)}};
 const [sz]=atom('stsz',...track);
 let [at,stop]=atom('mdat');
 for(let i=0;i<uint(sz+8);i++){
 const length=uint(sz+4)||uint(sz+12+i*4);
 if(at+length>stop)throw Error('truncated');
 const unit=raw.subarray(at,at+length);
 let key=false;
 for(let j=0;j+4<unit.length;j+=4+uint(at+j))if((unit[j+4]&31)===5){key=true;break}
 mux.addVideoChunkRaw(unit,key?'key':'delta',Math.round(i*1e6/24),Math.round(1e6/24),i?undefined:meta);at+=length;
 }
 soundtrack(music,mux,seconds);
 mux.finalize();return new Uint8Array(target.buffer)
}
if(typeof module!=='undefined')module.exports={rescore};
