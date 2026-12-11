import{j as v}from"./jsx-runtime-u17CrQMm.js";import{r as kl}from"./index-BUW9V29z.js";import{DEADMAN_MS as Bl,Live as zl}from"./live-EH9Joc9H.js";import{o as Hl}from"./theme_client-5KjQuRno.js";var re=kl();async function Ot(i,e,t){const n=await fetch(e,{method:i,headers:t===void 0?{}:{"content-type":"application/json"},body:t===void 0?void 0:JSON.stringify(t)}),s=await n.json().catch(()=>({}));if(!n.ok)throw new Error(s.error??`HTTP ${n.status}`);return s}const rn=i=>i instanceof Error?i.message:String(i);function Gl(i,e){const t=[];for(let n=0;n+3<i.length;n++)if(i[n]===0&&i[n+1]===0&&(i[n+2]===1||i[n+2]===0&&i[n+3]===1)){const s=i[n+2]===1?n+3:n+4;s<i.length&&t.push(e?i[s]>>1&63:i[s]&31),n=s}return t}const Vl=(i,e)=>Gl(i,e).some(t=>e?t>=16&&t<=23||t===32||t===33:t===5||t===7);class Aa{constructor(e,t,n){this.canvas=e,this.video=t,this.onStats=n,this.stats={fps:0,width:0,height:0,kind:null,error:null},this.#e=[],this.#t=null,this.#s=!1,this.#i=null,this.#a="",this.#n=!0,this.#o=0,this.#r=!1,this.#c=null,this.#d("canvas")}#e;#t;#s;#i;#a;#n;#o;#r;#c;#d(e){this.canvas.style.display=e==="canvas"?"":"none",this.video.style.display=e==="video"?"":"none"}push(e){this.#r||(e.kind==="stream"?this.#u(e.stream):e.kind==="jpeg"?(this.#t=e,this.#s||this.#m()):this.#v(e))}#u(e){if(e===this.#c)return;this.#c=e,this.video.srcObject=e,this.video.play().catch(()=>{}),this.#d("video");const t=this.video,n=()=>{this.#r||t.srcObject!==e||(this.#h(t.videoWidth,t.videoHeight,"stream"),t.requestVideoFrameCallback(n))};"requestVideoFrameCallback"in t&&t.requestVideoFrameCallback(n)}#h(e,t,n){const s=performance.now();for(this.#e.push(s);this.#e.length&&s-this.#e[0]>2e3;)this.#e.shift();const r=Math.round(this.#e.length/2);(r!==this.stats.fps||e!==this.stats.width||n!==this.stats.kind||this.stats.error)&&(this.stats={fps:r,width:e,height:t,kind:n,error:null},this.onStats(this.stats))}#l(e){e!==this.stats.error&&(this.stats={...this.stats,error:e},this.onStats(this.stats))}#f(e,t,n){this.#d("canvas"),(this.canvas.width!==t||this.canvas.height!==n)&&(this.canvas.width=t,this.canvas.height=n),this.canvas.getContext("2d")?.drawImage(e,0,0)}async#m(){for(this.#s=!0;this.#t&&!this.#r;){const e=this.#t;this.#t=null;try{const t=await createImageBitmap(new Blob([e.data],{type:"image/jpeg"}));this.#r||(this.#f(t,t.width,t.height),this.#h(t.width,t.height,"jpeg")),t.close()}catch(t){this.#l(`JPEG decode: ${t.message}`)}}this.#s=!1}#v(e){if(typeof VideoDecoder>"u")return this.#l("this browser has no WebCodecs VideoDecoder for the H.265 camera stream");const t=e.format.includes("265")||e.format.includes("hevc"),n=t?"hev1.1.6.L120.90":"avc1.640028";(n!==this.#a||!this.#i||this.#i.state==="closed")&&(this.#a=n,this.#p(n));const s=Vl(e.data,t);if(!(this.#n&&!s)){this.#n=!1;try{this.#o+=33333,this.#i.decode(new EncodedVideoChunk({type:s?"key":"delta",timestamp:this.#o,data:e.data}))}catch(r){this.#l(`video decode: ${r.message}`),this.#p(n)}}}#p(e){this.#i&&this.#i.state!=="closed"&&this.#i.close(),this.#n=!0,this.#i=new VideoDecoder({output:t=>{this.#r||(this.#f(t,t.displayWidth,t.displayHeight),this.#h(t.displayWidth,t.displayHeight,"video")),t.close()},error:t=>{this.#l(`${e.startsWith("hev")?"H.265":"H.264"}: ${t.message}`),this.#r||setTimeout(()=>this.#p(e),500)}}),this.#i.configure({codec:e,optimizeForLatency:!0})}close(){this.#r=!0,this.#i&&this.#i.state!=="closed"&&this.#i.close(),this.video.pause(),this.video.srcObject=null}}const Wl=ArrayBuffer,ft=Uint8Array,Ys=Uint16Array,jl=Int16Array,ar=Int32Array,dr=(i,e,t)=>{if(ft.prototype.slice)return ft.prototype.slice.call(i,e,t);(e==null||e<0)&&(e=0),(t==null||t>i.length)&&(t=i.length);const n=new ft(t-e);return n.set(i.subarray(e,t)),n},ji=(i,e,t,n)=>{if(ft.prototype.fill)return ft.prototype.fill.call(i,e,t,n);for((t==null||t<0)&&(t=0),(n==null||n>i.length)&&(n=i.length);t<n;++t)i[t]=e;return i},Xl=(i,e,t,n)=>{if(ft.prototype.copyWithin)return ft.prototype.copyWithin.call(i,e,t,n);for((t==null||t<0)&&(t=0),(n==null||n>i.length)&&(n=i.length);t<n;)i[e++]=i[t++]},$l=["invalid zstd data","window size too large (>2046MB)","invalid block type","FSE accuracy too high","match distance too far back","unexpected EOF"],mt=(i,e,t)=>{const n=new Error(e||$l[i]);if(n.code=i,Error.captureStackTrace&&Error.captureStackTrace(n,mt),!t)throw n;return n},Ra=(i,e,t)=>{let n=0,s=0;for(;n<t;++n)s|=i[e++]<<(n<<3);return s},ql=(i,e)=>(i[e]|i[e+1]<<8|i[e+2]<<16|i[e+3]<<24)>>>0,Yl=(i,e)=>{const t=i[0]|i[1]<<8|i[2]<<16;if(t==3126568&&i[3]==253){const n=i[4],s=n>>5&1,r=n>>2&1,o=n&3,a=n>>6;n&8&&mt(0);let c=6-s;const l=o==3?4:o,h=Ra(i,c,l);c+=l;const d=a?1<<a:s,f=Ra(i,c,d)+(a==1&&256);let m=f;if(!s){const _=1<<10+(i[5]>>3);m=_+(_>>3)*(i[5]&7)}m>2145386496&&mt(1);const g=new ft((e==1?f||m:e?0:m)+12);return g[0]=1,g[4]=4,g[8]=8,{b:c+d,y:0,l:0,d:h,w:e&&e!=1?e:g.subarray(12),e:m,o:new ar(g.buffer,0,3),u:f,c:r,m:Math.min(131072,m)}}else if((t>>4|i[3]<<20)==25481893)return ql(i,4)+8;mt(0)},Vn=i=>{let e=0;for(;1<<e<=i;++e);return e-1},es=(i,e,t)=>{let n=(e<<3)+4;const s=(i[e]&15)+5;s>t&&mt(3);const r=1<<s;let o=r,a=-1,c=-1,l=-1,h=r;const d=new Wl(512+(r<<2)),f=new jl(d,0,256),m=new Ys(d,0,256),g=new Ys(d,512,r),_=512+(r<<1),p=new ft(d,_,r),u=new ft(d,_+r);for(;a<255&&o>0;){const A=Vn(o+1),R=n>>3,w=(1<<A+1)-1;let I=(i[R]|i[R+1]<<8|i[R+2]<<16)>>(n&7)&w;const y=(1<<A)-1,S=w-o-1,F=I&y;if(F<S?(n+=A,I=F):(n+=A+1,I>y&&(I-=S)),f[++a]=--I,I==-1?(o+=I,p[--h]=a):o-=I,!I)do{const U=n>>3;c=(i[U]|i[U+1]<<8)>>(n&7)&3,n+=2,a+=c}while(c==3)}(a>255||o)&&mt(0);let b=0;const x=(r>>1)+(r>>3)+3,L=r-1;for(let A=0;A<=a;++A){const R=f[A];if(R<1){m[A]=-R;continue}for(l=0;l<R;++l){p[b]=A;do b=b+x&L;while(b>=h)}}for(b&&mt(0),l=0;l<r;++l){const A=m[p[l]]++,R=u[l]=s-Vn(A);g[l]=(A<<R)-r}return[n+7>>3,{b:s,s:p,n:u,t:g}]},Kl=(i,e)=>{let t=0,n=-1;const s=new ft(292),r=i[e],o=s.subarray(0,256),a=s.subarray(256,268),c=new Ys(s.buffer,268);if(r<128){const[p,u]=es(i,e+1,6);e+=r;const b=p<<3,x=i[e];x||mt(0);let L=0,A=0,R=u.b,w=R,I=(++e<<3)-8+Vn(x);for(;I-=R,!(I<b);){let y=I>>3;if(L+=(i[y]|i[y+1]<<8)>>(I&7)&(1<<R)-1,o[++n]=u.s[L],I-=w,I<b)break;y=I>>3,A+=(i[y]|i[y+1]<<8)>>(I&7)&(1<<w)-1,o[++n]=u.s[A],R=u.n[L],L=u.t[L],w=u.n[A],A=u.t[A]}++n>255&&mt(0)}else{for(n=r-127;t<n;t+=2){const p=i[++e];o[t]=p>>4,o[t+1]=p&15}++e}let l=0;for(t=0;t<n;++t){const p=o[t];p>11&&mt(0),l+=p&&1<<p-1}const h=Vn(l)+1,d=1<<h,f=d-l;for(f&f-1&&mt(0),o[n++]=Vn(f)+1,t=0;t<n;++t){const p=o[t];++a[o[t]=p&&h+1-p]}const m=new ft(d<<1),g=m.subarray(0,d),_=m.subarray(d);for(c[h]=0,t=h;t>0;--t){const p=c[t];ji(_,t,p,c[t-1]=p+a[t]*(1<<h-t))}for(c[0]!=d&&mt(0),t=0;t<n;++t){const p=o[t];if(p){const u=c[p];ji(g,t,u,c[p]=u+(1<<h-p))}}return[e,{n:_,b:h,s:g}]},Zl=es(new ft([81,16,99,140,49,198,24,99,12,33,196,24,99,102,102,134,70,146,4]),0,6)[1],Jl=es(new ft([33,20,196,24,99,140,33,132,16,66,8,33,132,16,66,8,33,68,68,68,68,68,68,68,68,36,9]),0,6)[1],Ql=es(new ft([32,132,16,66,102,70,68,68,68,68,36,73,2]),0,5)[1],Pc=(i,e)=>{const t=i.length,n=new ar(t);for(let s=0;s<t;++s)n[s]=e,e+=1<<i[s];return n},Kr=new ft(new ar([0,0,0,0,16843009,50528770,134678020,202050057,269422093]).buffer,0,36),eh=Pc(Kr,0),Zr=new ft(new ar([0,0,0,0,0,0,0,0,16843009,50528770,117769220,185207048,252579084,16]).buffer,0,53),th=Pc(Zr,3),Vi=(i,e,t)=>{const n=i.length,s=e.length,r=i[n-1],o=(1<<t.b)-1,a=-t.b;r||mt(0);let c=0,l=t.b,h=(n<<3)-8+Vn(r)-l,d=-1;for(;h>a&&d<s;){const f=h>>3,m=(i[f]|i[f+1]<<8|i[f+2]<<16)>>(h&7);c=(c<<l|m)&o,e[++d]=t.s[c],h-=l=t.n[c]}(h!=a||d+1!=s)&&mt(0)},nh=(i,e,t)=>{let n=6;const s=e.length,r=s+3>>2,o=r<<1,a=r+o;Vi(i.subarray(n,n+=i[0]|i[1]<<8),e.subarray(0,r),t),Vi(i.subarray(n,n+=i[2]|i[3]<<8),e.subarray(r,o),t),Vi(i.subarray(n,n+=i[4]|i[5]<<8),e.subarray(o,a),t),Vi(i.subarray(n),e.subarray(a),t)},ih=(i,e,t)=>{let n=e.b;const s=i[n],r=s>>1&3;e.l=s&1;const o=s>>3|i[n+1]<<5|i[n+2]<<13,a=(n+=3)+o;if(r==1)return n>=i.length?void 0:(e.b=n+1,t?(ji(t,i[n],e.y,e.y+=o),t):ji(new ft(o),i[n]));if(!(a>i.length)){if(r==0)return e.b=a,t?(t.set(i.subarray(n,a),e.y),e.y+=o,t):dr(i,n,a);if(r==2){const c=i[n],l=c&3,h=c>>2&3;let d=c>>4,f=0,m=0;l<2?h&1?d|=i[++n]<<4|(h&2&&i[++n]<<12):d=c>>3:(m=h,h<2?(d|=(i[++n]&63)<<4,f=i[n]>>6|i[++n]<<2):h==2?(d|=i[++n]<<4|(i[++n]&3)<<12,f=i[n]>>2|i[++n]<<6):(d|=i[++n]<<4|(i[++n]&63)<<12,f=i[n]>>6|i[++n]<<2|i[++n]<<10)),++n;let g=t?t.subarray(e.y,e.y+e.m):new ft(e.m),_=g.length-d;if(l==0)g.set(i.subarray(n,n+=d),_);else if(l==1)ji(g,i[n++],_);else{let u=e.h;if(l==2){const b=Kl(i,n);f+=n-(n=b[0]),e.h=u=b[1]}else u||mt(0);(m?nh:Vi)(i.subarray(n,n+=f),g.subarray(_),u)}let p=i[n++];if(p){p==255?p=(i[n++]|i[n++]<<8)+32512:p>127&&(p=p-128<<8|i[n++]);const u=i[n++];u&3&&mt(0);const b=[Jl,Ql,Zl];for(let $=2;$>-1;--$){const D=u>>($<<1)+2&3;if(D==1){const B=new ft([0,0,i[n++]]);b[$]={s:B.subarray(2,3),n:B.subarray(0,1),t:new Ys(B.buffer,0,1),b:0}}else D==2?[n,b[$]]=es(i,n,9-($&1)):D==3&&(e.t||mt(0),b[$]=e.t[$])}const[x,L,A]=e.t=b,R=i[a-1];R||mt(0);let w=(a<<3)-8+Vn(R)-A.b,I=w>>3,y=0,S=(i[I]|i[I+1]<<8)>>(w&7)&(1<<A.b)-1;I=(w-=L.b)>>3;let F=(i[I]|i[I+1]<<8)>>(w&7)&(1<<L.b)-1;I=(w-=x.b)>>3;let U=(i[I]|i[I+1]<<8)>>(w&7)&(1<<x.b)-1;for(++p;--p;){const $=A.s[S],D=A.n[S],B=x.s[U],j=x.n[U],Q=L.s[F],K=L.n[F];I=(w-=Q)>>3;const Y=1<<Q;let J=Y+((i[I]|i[I+1]<<8|i[I+2]<<16|i[I+3]<<24)>>>(w&7)&Y-1);I=(w-=Zr[B])>>3;let ee=th[B]+((i[I]|i[I+1]<<8|i[I+2]<<16)>>(w&7)&(1<<Zr[B])-1);I=(w-=Kr[$])>>3;const ue=eh[$]+((i[I]|i[I+1]<<8|i[I+2]<<16)>>(w&7)&(1<<Kr[$])-1);if(I=(w-=D)>>3,S=A.t[S]+((i[I]|i[I+1]<<8)>>(w&7)&(1<<D)-1),I=(w-=j)>>3,U=x.t[U]+((i[I]|i[I+1]<<8)>>(w&7)&(1<<j)-1),I=(w-=K)>>3,F=L.t[F]+((i[I]|i[I+1]<<8)>>(w&7)&(1<<K)-1),J>3)e.o[2]=e.o[1],e.o[1]=e.o[0],e.o[0]=J-=3;else{const q=J-(ue!=0);q?(J=q==3?e.o[0]-1:e.o[q],q>1&&(e.o[2]=e.o[1]),e.o[1]=e.o[0],e.o[0]=J):J=e.o[0]}for(let q=0;q<ue;++q)g[y+q]=g[_+q];y+=ue,_+=ue;let X=y-J;if(X<0){let q=-X;const fe=e.e+X;q>ee&&(q=ee);for(let ye=0;ye<q;++ye)g[y+ye]=e.w[fe+ye];y+=q,ee-=q,X=0}for(let q=0;q<ee;++q)g[y+q]=g[X+q];y+=ee}if(y!=_)for(;_<g.length;)g[y++]=g[_++];else y=g.length;t?e.y+=y:g=dr(g,0,y)}else if(t){if(e.y+=d,_)for(let u=0;u<d;++u)g[u]=g[_+u]}else _&&(g=dr(g,_));return e.b=a,g}mt(2)}},sh=(i,e)=>{if(i.length==1)return i[0];const t=new ft(e);for(let n=0,s=0;n<i.length;++n){const r=i[n];t.set(r,s),s+=r.length}return t};function rh(i,e){const t=[],n=+!e;let s=0,r=0;for(;i.length;){const o=Yl(i,n||e);if(typeof o=="object"){for(n?(e=null,o.w.length==o.u&&(t.push(e=o.w),r+=o.u)):(t.push(e),o.e=0);!o.l;){const a=ih(i,o,e);a||mt(5),e?o.e=o.y:(t.push(a),r+=a.length,Xl(o.w,0,a.length),o.w.set(a,o.w.length-a.length))}s=o.b+o.c*4}else s=o;i=i.subarray(s)}return sh(t,r)}const Dc=Object.freeze({REAL_TIME:1,INTERACTIVE_HIGH:2,INTERACTIVE_LOW:3,DATA_HIGH:4,DATA:5,DATA_LOW:6,BACKGROUND:7}),ah=new Map;function oh(i,e){if(i.channel!==void 0)return i.channel;const t=i.encoding===void 0?void 0:e.find(n=>n.name===i.encoding)?.output;return t==="video"?"video-h264":t==="audio"?"audio-opus":"data"}const ch={"video-h264":"video/H264","video-vp8":"video/VP8","video-vp9":"video/VP9","video-av1":"video/AV1","audio-opus":"audio/opus"},Ca=64*1024,lh=16*1024,hh=3e3,Jr=1e4,uh=1e3,ot=3e3,La=1e3,dh=16*1024,fh=50,ph=.05,Pa=1e4,mh=16,gh=5,Da=8,_h=8,vh=1e3,xh=2e3;function Nc(i,e){return i==="reliable"?{ordered:!0}:{ordered:!1,maxPacketLifeTime:Math.min(65535,Math.round(e||vh))}}function Dn(i){return typeof i=="string"?new TextEncoder().encode(i):i instanceof Uint8Array?i:ArrayBuffer.isView(i)?new Uint8Array(i.buffer,i.byteOffset,i.byteLength):new Uint8Array(i)}function Xi(i){const e=atob(i),t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n);return t}function $n(i){let e="";for(let t=0;t<i.length;t++)e+=String.fromCharCode(i[t]);return btoa(e)}const Ki=new TextDecoder,yh=1,Mh=2,Sh=4,bh=8,Eh=16;function Uc(i){const e=new DataView(i.buffer,i.byteOffset,i.byteLength),t=e.getUint16(0,!0),n=Ki.decode(i.subarray(2,2+t)),s=e.getUint32(2+t,!0),r=6+t,o=s>0?i.slice(r,r+s):void 0;return{encoding:n,attachment:o,payload:i.subarray(r+s)}}function Ic(i){const e=new DataView(i),t=e.getUint16(0,!0),n=Ki.decode(new Uint8Array(i,2,t)),s=2+t;return{key:n,timestamp:e.getFloat64(s,!0),seq:e.getUint32(s+8,!0),frameId:e.getUint32(s+12,!0),chunkIndex:e.getUint32(s+16,!0),chunkCount:e.getUint32(s+20,!0),flags:e.getUint8(s+24),chunk:new Uint8Array(i,s+25)}}const Th=[Uint8Array,Int8Array,Uint16Array,Int16Array,Uint32Array,Int32Array,Float32Array,Float64Array];function Fc(i){const e=i.byteOffset%8===0?i:i.slice(),t=new DataView(e.buffer,e.byteOffset,e.byteLength);if(e[0]!==1)throw new Error(`zenoh-gateway: unknown fields format version ${e[0]}`);const n={};let s=2;for(let r=0;r<e[1];r++){const o=Ki.decode(e.subarray(s+1,s+1+e[s]));s+=1+e[s];const[a,c,l]=[e[s],e[s+1],e[s+2]],h=t.getUint32(s+3,!0)*c;if(s+=7,a===8){n[o]=Ki.decode(e.subarray(s,s+h)),s+=h;continue}const d=Th[a];if(d===void 0)throw new Error(`zenoh-gateway: field ${o} has unknown dtype ${a}`);const f=(l&1)===1?Array.from({length:2*c},(g,_)=>t.getFloat64(s+8*_,!0)):null;s+=f===null?0:16*c,s=Math.ceil(s/d.BYTES_PER_ELEMENT)*d.BYTES_PER_ELEMENT;let m=new d(e.buffer,e.byteOffset+s,h);if(s+=h*d.BYTES_PER_ELEMENT,f!==null){const g=m;m=new Float32Array(h);for(let _=0;_<h;_++){const p=_%c;m[_]=f[p]+g[_]*f[c+p]}}n[o]=(l&2)===2?m[0]:m}return n}function Oc(i){const e=new DataView(i.buffer,i.byteOffset,i.byteLength);return{keyframe:(i[1]&1)===1,width:e.getUint32(4,!0),height:e.getUint32(8,!0),sourceWidth:e.getUint32(12,!0),sourceHeight:e.getUint32(16,!0),quality:e.getFloat32(20,!0),encodedBytes:e.getUint32(24,!0),...i.byteLength>=44?{mediaTimeMs:e.getFloat64(28,!0),writtenMs:e.getFloat64(36,!0)}:{},...i.byteLength>=64&&(i[1]&2)!==0?{rtpTimestamp:e.getUint32(44,!0)}:{},...i.byteLength>=64?{receivedMs:e.getFloat64(48,!0),encodedMs:e.getFloat64(56,!0)}:{},...wh((i[1]&4)!==0?ga(i.subarray(64)):void 0)}}function wh(i){if(i===void 0)return{};const{header:e,encoding:t,attachment:n}=i;return{stamp:e.stamp,frameId:e.frameId,header:e,...t===void 0?{}:{encoding:t},...n===void 0?{}:{attachment:n}}}function ga(i){const e=new DataView(i.buffer,i.byteOffset,i.byteLength);if(i.byteLength<10||10+e.getUint16(8,!0)>i.byteLength)return;const t=e.getFloat64(0,!0),n=10+e.getUint16(8,!0),s=Ki.decode(i.subarray(10,n));if(i.byteLength<n+13){const a=Math.floor(t);return{header:{stamp:t,sec:a,nanosec:Math.min(Math.round((t-a)*1e9),999999999),frameId:s}}}const r=i[n+8],o={stamp:t,sec:e.getInt32(n,!0),nanosec:e.getUint32(n+4,!0),frameId:s,...(r&1)!==0?{seq:e.getUint32(n+9,!0)}:{}};if((r&2)===0)return{header:o};try{const{encoding:a,attachment:c}=Uc(i.subarray(n+13));return{header:o,encoding:a,...c===void 0?{}:{attachment:c}}}catch{return}}const Na="http://www.webrtc.org/experiments/rtp-hdrext/abs-capture-time",Ah=22089888e5;function Rh(i){const e=i;try{const t=e.getHeaderExtensionsToNegotiate?.();t?.some(n=>n.uri===Na&&n.direction==="stopped")&&e.setHeaderExtensionsToNegotiate(t.map(n=>n.uri===Na?{...n,direction:"recvonly"}:n))}catch(t){console.debug("zenoh-gateway: abs-capture-time not offered",t)}}const Ch=512,Lh=300;function ei(i){const e=[...i].sort((n,s)=>n-s),t=n=>e[Math.round((e.length-1)*n)];return{p50:t(.5),p95:t(.95)}}function Qr(i,e){const t=new Uint8Array(Da+i.length);return new DataView(t.buffer).setFloat64(0,e,!0),t.set(i,Da),t}function kc(i,e){return i.readyState==="open"?Promise.resolve():new Promise((t,n)=>{const s=setTimeout(()=>n(new Error("data channel open timed out")),e);i.addEventListener("open",()=>{clearTimeout(s),t()},{once:!0}),i.addEventListener("close",()=>{clearTimeout(s),n(new Error("data channel closed before opening"))},{once:!0})})}function Ph(i){return i.iceGatheringState==="complete"?Promise.resolve():new Promise(e=>{const t=()=>{clearTimeout(s),i.removeEventListener("icegatheringstatechange",n),e()},n=()=>{i.iceGatheringState==="complete"&&t()},s=setTimeout(t,hh);i.addEventListener("icegatheringstatechange",n)})}class Ua{promise;settled=!1;#e=!1;#t=!1;#s=()=>{};#i=()=>{};constructor(){this.promise=new Promise((e,t)=>{this.#s=e,this.#i=t}),this.promise.catch(()=>{})}gatewayAccepted(){this.#e=!0,this.#a()}channelOpened(){this.#t=!0,this.#a()}#a(){!this.settled&&this.#e&&this.#t&&(this.settled=!0,this.#s())}reject(e){this.settled||(this.settled=!0,this.#i(e))}}class Bc{owner;id;key;channel=null;closed=!1;rejectionReason=null;gatewayStats=null;acceptance=new Ua;constructor(e,t,n){this.owner=e,this.id=t,this.key=n}ready(){return this.acceptance.promise}beginAttempt(){return this.acceptance=new Ua,this.acceptance}watchChannel(e,t){kc(e,Jr).then(()=>t.channelOpened(),n=>t.reject(n))}_accepted(){this.acceptance.gatewayAccepted()}_rejected(e){this.rejectionReason=e,this.acceptance.reject(new Error(`zenoh-gateway: gateway rejected ${this.key}: ${e}`)),this.owner._forget(this)}close(){this.closed||(this.closed=!0,this.channel?.close(),this.owner._forget(this))}}class Gs extends Bc{options;callback;received=0;partialDropped=0;decodeErrors=0;mediaStream=null;channelName;#e=!1;#t=null;#s=0;#i=0;#a=-1;#n=-1;#o=0;#r=-1;#c=0;#d=null;#u=new Map;#h=new Map;#l=[];#f=0;constructor(e,t,n,s,r){super(e,t,n),this.options=s,this.callback=r,this.channelName=oh(s,e.encodings)}watchVideoLatency(e){let t=!1,n=0;const s=(r,o)=>{if(t)return;n=e.requestVideoFrameCallback(s);const a=this.owner.clockOffsetMs;if(o.rtpTimestamp===void 0||a===null)return;const c=this.#h.get(o.rtpTimestamp),{info:l,sourceMs:h}=c??{};if(l?.receivedMs===void 0||l.encodedMs===void 0||l.writtenMs===void 0||h===void 0){this.#f++;return}const d=u=>this.owner.now()-(performance.now()-u),f=d(Math.max(o.expectedDisplayTime??o.presentationTime,o.presentationTime)),m=o.receiveTime===void 0?void 0:d(o.receiveTime),g=l.writtenMs-a,_=this.#t?.receiver.getSynchronizationSources()?.[0],p=_?.rtpTimestamp===o.rtpTimestamp&&_.captureTimestamp!==void 0?_.captureTimestamp-Ah:void 0;this.#l.push({shownAt:f,total:f-(h-a),toGateway:l.receivedMs-h,encoding:l.encodedMs-l.receivedMs,toTrack:l.writtenMs-l.encodedMs,trackToShown:f-g,...m===void 0?{}:{toReceived:m-g,receivedToShown:f-m},...p===void 0?{}:{captureToShown:f-(p-a)}}),this.#l.length>Lh&&this.#l.shift()};return n=e.requestVideoFrameCallback(s),()=>{t=!0,e.cancelVideoFrameCallback(n)}}videoFrameInfo(e){return this.#h.get(e)?.info}videoLatency(e=1/0){const t=this.owner.now()-e,n=this.#l.filter(c=>c.shownAt>=t);if(n.length===0)return null;const s=c=>{const l=n.map(c).filter(h=>h!==void 0);return l.length===0?void 0:ei(l)},r=s(c=>c.toReceived),o=s(c=>c.receivedToShown),a=s(c=>c.captureToShown);return{frames:n.length,unmatched:this.#f,total:ei(n.map(c=>c.total)),stages:{toGateway:ei(n.map(c=>c.toGateway)),encoding:ei(n.map(c=>c.encoding)),toTrack:ei(n.map(c=>c.toTrack)),trackToShown:ei(n.map(c=>c.trackToShown)),...r===void 0?{}:{toReceived:r},...o===void 0?{}:{receivedToShown:o}},...a===void 0?{}:{captureToShown:a}}}async update(e){await this.ready(),await this.owner._request({op:"updateSubscription",subId:this.id,opts:e},ot);const t={...this.options};for(const[n,s]of Object.entries(e))n==="encodeOptions"?t.encodeOptions={...this.options.encodeOptions,...s}:s===null?delete t[n]:t[n]=s;this.options=t}get state(){return this.closed?"closed":this.rejectionReason!==null?"rejected":this.acceptance.settled?"open":"connecting"}get dropped(){const e=this.#n<0?0:this.#n-this.#a+1;return this.#i+Math.max(0,e-this.#o)}attach(e){this.#i=this.dropped,this.#a=-1,this.#n=-1,this.#o=0,this.#r=-1,this.#c=0,this.#u.clear();const t=this.beginAttempt(),n=this.channelName;if(n==="data"){this.#m(e,t,null);return}this.#t=null;const s=n==="audio-opus"?"audio":"video",r=ch[n];if(!(globalThis.RTCRtpReceiver?.getCapabilities?.(s)?.codecs.some(a=>a.mimeType.toLowerCase()===r.toLowerCase())??!0)){t.reject(new Error(`zenoh-gateway: this browser can't play ${n} (no ${r} decoder); pick another channel`));return}this.owner._acquireTransceiver(e,s,n).then(a=>{if(this.closed||t!==this.acceptance){this.owner._releaseTransceiver(e,a);return}this.#s=0,this.#t=a,this.mediaStream=new MediaStream([a.receiver.track]),this.#m(e,t,a.mid)},a=>{if(t.reject(new Error(`zenoh-gateway: ${n} renegotiation for ${this.key} failed: ${a.message}`)),!this.closed&&this.rejectionReason===null&&t===this.acceptance&&e===this.owner._peer&&e.connectionState!=="closed"){const c=Math.min(uh*2**this.#s++,3e4);console.warn(`zenoh-gateway: ${n} renegotiation for ${this.key} failed (${a.message}); retrying in ${c} ms`),setTimeout(()=>{!this.closed&&this.rejectionReason===null&&t===this.acceptance&&e===this.owner._peer&&e.connectionState!=="closed"&&this.attach(e)},c)}})}#m(e,t,n){const{metadata:s,...r}=this.options,o=this.owner.features.includes("metadata")?{...r,metadata:s??!0}:r,a=JSON.stringify({type:"sub",key:this.key,id:this.id,opts:o,...n===null?{}:{mid:n}}),c=e.createDataChannel(a,Nc(this.options.delivery,this.options.maxAge));c.binaryType="arraybuffer",c.onmessage=l=>{l.data instanceof ArrayBuffer&&this.#p(c,Ic(l.data),l.data.byteLength)},this.channel=c,this.watchChannel(c,t)}_rejected(e){super._rejected(e),this.channel?.close(),this.#v()}close(){this.closed||(super.close(),this.#v())}#v(){const e=this.owner._peer;this.#t&&e&&this.owner._releaseTransceiver(e,this.#t),this.#t=null}#p(e,t,n){t.chunkCount<=1?this.#x({key:t.key,kind:"put",bytes:t.chunk,timestamp:t.timestamp,seq:t.seq},t.flags):this.#T(t),this.#g(e,t.frameId,n)}#T(e){let t=this.#u.get(e.seq);if(t||(t={key:e.key,timestamp:e.timestamp,flags:e.flags,chunks:new Array(e.chunkCount),receivedChunks:0,receivedBytes:0},this.#u.set(e.seq,t),this.#b(_h)),t.chunks[e.chunkIndex]===void 0&&(t.chunks[e.chunkIndex]=e.chunk.slice(),t.receivedChunks++,t.receivedBytes+=e.chunk.length),t.receivedChunks<t.chunks.length)return;this.#u.delete(e.seq);const n=new Uint8Array(t.receivedBytes);let s=0;for(const r of t.chunks){const o=r;n.set(o,s),s+=o.length}for(const r of[...this.#u.keys()])r<e.seq&&(this.#u.delete(r),this.partialDropped++);this.#x({key:t.key,kind:"put",bytes:n,timestamp:t.timestamp,seq:e.seq},t.flags)}#b(e){for(;this.#u.size>e;){const t=Math.min(...this.#u.keys());this.#u.delete(t),this.partialDropped++}}#w(e,t){try{if(this.channelName!=="data")return e.video=this.channelName.startsWith("video-")?Oc(e.bytes):void 0,e.header??=e.video?.header,e.encoding??=e.video?.encoding,e.attachment??=e.video?.attachment,e.mediaStream=this.mediaStream??void 0,!0;if((t&Mh)!==0)return e.decoded=Fc(e.bytes),!0;const n=String(this.options.encoding),s=ah.get(n);return s!==void 0?e.decoded=s(e.bytes,e):this.#e||(this.#e=!0,console.info(`zenoh-gateway: no decoder registered for encoding "${n}" (registerEncoding("${n}", decoder)); msg.bytes carries its bytes`)),!0}catch(n){return this.decodeErrors++,console.error(`zenoh-gateway: ${this.options.encoding} payload on ${e.key} did not decode`,n),!1}}#x(e,t){if((t&Eh)!==0){const n=e.bytes.byteLength>=2?e.bytes[0]|e.bytes[1]<<8:1/0,s=2+n<=e.bytes.byteLength?ga(e.bytes.subarray(2,2+n)):void 0;if(s===void 0){this.decodeErrors++,console.error(`zenoh-gateway: bad message header on ${e.key}`);return}e.header=s.header,e.encoding=s.encoding,e.attachment=s.attachment,e.bytes=e.bytes.subarray(2+n)}if((t&yh)!==0)try{e.bytes=rh(e.bytes)}catch(n){this.decodeErrors++,console.error(`zenoh-gateway: zstd message on ${e.key} did not decompress`,n);return}if(e.kind=(t&Sh)!==0?"delete":"put",(t&bh)!==0)try{const{encoding:n,attachment:s,payload:r}=Uc(e.bytes);e.encoding=n,e.attachment=s,e.bytes=r}catch(n){this.decodeErrors++,console.error(`zenoh-gateway: bad sample header on ${e.key}`,n);return}if(e.kind!=="delete"){if(this.options.encoding!==void 0&&!this.#w(e,t))return}e.video?.rtpTimestamp!==void 0&&(this.#h.set(e.video.rtpTimestamp,{info:e.video,sourceMs:e.timestamp}),this.#h.size>Ch&&this.#h.delete(this.#h.keys().next().value)),this.received++,this.#o++,(this.#a<0||e.seq<this.#a)&&(this.#a=e.seq),e.seq>this.#n&&(this.#n=e.seq);try{this.callback(e)}catch(n){console.error(`zenoh-gateway: subscriber callback for ${this.key} threw`,n)}}#g(e,t,n){t>this.#r&&(this.#r=t),this.#c+=n;const s=()=>{if(this.#d=null,e.readyState!=="open"||e!==this.channel)return;this.#c=0;const r=new Uint8Array(4);new DataView(r.buffer).setUint32(0,this.#r,!0),e.send(r)};this.#c>=dh?(this.#d&&clearTimeout(this.#d),s()):this.#d||(this.#d=setTimeout(s,fh))}}class Vs extends Bc{options;sent=0;dropped=0;tripped=!1;tripReason=null;deadmanArmed=!1;blocked=null;#e=null;#t=[];#s=null;#i=new Set;constructor(e,t,n,s){super(e,t,n),this.options=s,s.repeatMs&&(this.#s=setInterval(()=>{this.#e&&!this.tripped&&this.rejectionReason===null&&this.#n(Qr(this.#e,this.owner.now()))},s.repeatMs))}get state(){return this.closed?"closed":this.rejectionReason!==null?"rejected":this.tripped?"tripped":this.acceptance.settled?"open":"connecting"}onTripped(e){return this.#i.add(e),()=>{this.#i.delete(e)}}attach(e){const{delivery:t,priority:n,latencyLimit:s}=this.options,r=JSON.stringify({type:"pub",key:this.key,id:this.id,opts:{delivery:t,priority:n,latencyLimit:s}}),o=this.beginAttempt(),a=e.createDataChannel(r,Nc(t,void 0));a.binaryType="arraybuffer",a.bufferedAmountLowThreshold=lh,a.onbufferedamountlow=()=>this.#r(),a.onmessage=c=>{this.blocked=JSON.parse(String(c.data)).blocked??null},this.channel=a,this.watchChannel(a,o),this.acceptance.promise.then(()=>this.#r(),()=>{})}#a(){if(this.closed)throw new Error(`zenoh-gateway: publisher ${this.key} is closed`);if(this.rejectionReason!==null)throw new Error(`zenoh-gateway: publisher ${this.key} was rejected by the gateway: ${this.rejectionReason}`);if(this.tripped)throw new Error(`zenoh-gateway: publisher ${this.key} is tripped (deadman fired: ${this.tripReason}); create a new publisher`)}delete(e={}){return this.owner.delete(this.key,e)}put(e,{timestamp:t}={}){this.#a();const n=Dn(e);this.#e=n,this.#n(Qr(n,t??this.owner.now()))}#n(e){const t=this.channel;if(!t||t.readyState!=="open"||!this.acceptance.settled||t.bufferedAmount>Ca||this.#t.length>0){this.options.delivery!=="reliable"&&(this.dropped+=this.#t.length,this.#t=[]),this.#t.push({frame:e,at:performance.now()}),this.#o();return}t.send(e),this.sent++}#o(){const e=performance.now()-(this.options.latencyLimit??xh);for(;this.#t.length>1&&this.#t[0].at<e;)this.#t.shift(),this.dropped++}#r(){const e=this.channel;for(this.#o();this.#t.length>0&&e?.readyState==="open"&&this.rejectionReason===null&&e.bufferedAmount<=Ca;)e.send(this.#t.shift().frame),this.sent++}setDeadman(e){if(!this.owner.options.heartbeatHz)throw new Error("zenoh-gateway: setDeadman needs a heartbeat; connect(url, { heartbeatHz: 5, heartbeatMisses: 3 })");this.#a();const t=Dn(e);return this.ready().then(async()=>{await this.owner._request({op:"setDeadman",pubId:this.id,bytes:$n(t)},ot),this.deadmanArmed=!0})}async clearDeadman(){this.#a(),await this.owner._request({op:"clearDeadman",pubId:this.id},ot),this.deadmanArmed=!1}_trip(e){if(!(this.tripped||this.closed)){this.tripped=!0,this.tripReason=e,this.deadmanArmed=!1,this.#t=[],this.#s&&clearInterval(this.#s),this.owner._forget(this);for(const t of this.#i)try{t(e)}catch(n){console.error("zenoh-gateway: onTripped listener threw",n)}}}_rejected(e){this.#t=[],this.#s&&clearInterval(this.#s),super._rejected(e)}close(){this.#s&&clearInterval(this.#s),super.close()}}class zc{owner;group;keys;subscribe;expiresInMs;lost=null;timeoutMs=null;#e=new Set;constructor(e,t,n,s,r){this.owner=e,this.group=t,this.keys=n,this.subscribe=s,this.expiresInMs=r}onLost(e){return this.#e.add(e),()=>{this.#e.delete(e)}}async release(){this.lost===null&&(this._lose("released"),await this.owner._request({op:"releaseLease",group:this.group},ot))}_lose(e){if(this.lost===null){this.lost=e,this.owner._leases.delete(this.group);for(const t of this.#e)try{t(e)}catch(n){console.error("zenoh-gateway: onLost listener threw",n)}}}}class Hc{state="connecting";stats={};rttMs=null;clockOffsetMs=null;gatewayStats=null;congestion=null;encodings=[];features=[];iceServers=[];_leases=new Map;url;options;now;#e=null;#t=null;#s=null;#i=null;#a=!1;#n=[];#o=new Set;#r=new Map;#c=new Map;#d=new Set;#u=1;#h=!1;#l=0;#f=null;#m=0;#v=new Map;#p=0;#T=Promise.resolve();#b=new Promise(()=>{});#w=()=>{};#x=()=>{};constructor(e,t={}){this.url=e.replace(/\/+$/,""),this.options={reconnect:!0,freshAfterMs:2e3,statsIntervalMs:1e3,heartbeatHz:0,heartbeatMisses:3,...t},this.#R=this.options.linkBandwidthBytesPerSec,this.now=this.options.clock??(()=>performance.timeOrigin+performance.now()),typeof document<"u"&&typeof document.addEventListener=="function"&&(document.addEventListener("visibilitychange",this.#N),document.addEventListener("freeze",this.#L),document.addEventListener("resume",this.#P))}#g;#A=null;#L=()=>{this.#A??=performance.now()};#P=()=>{if(typeof document<"u"&&document.visibilityState==="hidden")return;const e=this.#A===null?0:performance.now()-this.#A;this.#A=null,!(!this.options.reconnect||this.#h)&&(this.state==="connecting"||this.#E&&this.state!=="lost"||(e>this.options.freshAfterMs||this.state==="lost")&&this.#U())};#N=()=>{document.visibilityState==="hidden"?this.#L():this.#P()};#U(){clearTimeout(this.#g);const e=this.#l;this.state!=="lost"?this.#y(e,0):this.#E?this.#D?.():this.#y(e,0,!0)}#D;onState(e){return this.#d.add(e),()=>{this.#d.delete(e)}}#_(e){if(e!==this.state){this.state=e;for(const t of this.#d)try{t(e)}catch(n){console.error("zenoh-gateway: state listener threw",n)}}}#I(e,t,n,s){const r=s-e-(n-t),o=(t-e+(n-s))/2;if(!Number.isFinite(r)||!Number.isFinite(o))return;this.#n.push({offsetMs:o,rttMs:r}),this.#n.length>mh&&this.#n.shift();const a=this.#n.reduce((c,l)=>l.rttMs<c.rttMs?l:c);this.clockOffsetMs=a.offsetMs,this.rttMs=r}async#F(){const e=this.now(),t=await this._request({op:"ping",t0:e,offsetMs:this.clockOffsetMs,rttMs:this.rttMs},ot);this.#I(e,Number(t.t1),Number(t.t2),this.now())}get _peer(){return this.#e}_acquireTransceiver(e,t,n){const s=async()=>{if(await this.#b,e!==this.#e)throw new Error("connection replaced");const o=e.addTransceiver(t,{direction:"recvonly"}),a=o.receiver;t==="video"&&"jitterBufferTarget"in a?a.jitterBufferTarget=0:t==="video"&&(a.playoutDelayHint=0),t==="video"&&Rh(o);try{await e.setLocalDescription(await e.createOffer());const c=e.localDescription,l=await this._request({op:"renegotiate",channel:n,sdp:{type:c?.type,sdp:c?.sdp}},Jr);if(await e.setRemoteDescription(l.sdp),l.mid!==o.mid)throw new Error(`gateway bound mid ${String(l.mid)}, expected ${String(o.mid)}`)}catch(c){throw e.signalingState==="have-local-offer"&&await e.setLocalDescription({type:"rollback"}).catch(()=>{}),this._releaseTransceiver(e,o),c}return o},r=this.#T.then(s,s);return this.#T=r.catch(()=>{}),r}_releaseTransceiver(e,t){e.connectionState!=="closed"&&t.currentDirection!=="stopped"&&t.stop()}async _open(){const e=++this.#l;this.#_("connecting"),this.#n=[],this.#x(new Error("connection replaced")),this.#b=new Promise((a,c)=>{this.#w=a,this.#x=c}),this.#b.catch(()=>{});const t=this.options.token===void 0?{}:{authorization:`Bearer ${this.options.token}`};let n=this.options.iceServers,s=this.options.iceTransportPolicy;if(n===void 0){const a=await fetch(`${this.url}/zenoh-gateway/ice`,{headers:t}).catch(()=>null);await this.#O(a);const c=a?.ok?await a.json():{};n=c.iceServers??[],s??=c.iceTransportPolicy}this.iceServers=n;const r=new RTCPeerConnection({iceServers:n,iceTransportPolicy:s??"all"}),o=r.createDataChannel("control",{ordered:!0});this.#e=r,this.#t=o,o.onmessage=a=>this.#G(String(a.data)),o.onclose=()=>this.#y(e),r.onconnectionstatechange=()=>{if(e!==this.#l)return;const a=r.connectionState;a==="failed"||a==="closed"?this.#y(e):a==="disconnected"?(this.#_("degraded"),clearTimeout(this.#g),this.#g=setTimeout(()=>{e===this.#l&&r.connectionState!=="connected"&&this.#U()},this.options.freshAfterMs)):a==="connected"&&o.readyState==="open"&&(clearTimeout(this.#g),this.#_("connected"))},this.options.heartbeatHz>0&&this.#z(r);for(const a of this.#o)a.attach(r);try{await r.setLocalDescription(await r.createOffer()),await Ph(r);const a=await fetch(`${this.url}/offer`,{method:"POST",headers:{"content-type":"application/json",...t},body:JSON.stringify({type:r.localDescription?.type,sdp:r.localDescription?.sdp})});if(await this.#O(a,r),!a.ok)throw new Error(`gateway refused offer: ${a.status} ${await a.text()}`);await r.setRemoteDescription(await a.json()),await kc(o,Jr);const c=await this._request({op:"encodings"},ot);this.encodings=Object.freeze(c.encodings),this.features=Object.freeze(c.features??[]);for(let l=0;l<gh;l++)await this.#F();this.#R!==void 0&&await this._request({op:"setLinkBandwidth",bytesPerSec:this.#R},ot),await this.#W()}catch(a){throw this.#y(e),a}this.#_("connected"),this.#w()}async#O(e,t){if(e?.status===401)throw t?.close(),this.close(),new Error(`zenoh-gateway: gateway refused the token: ${await e.text()}`)}#z(e){const t=JSON.stringify({type:"heartbeat",opts:{hz:this.options.heartbeatHz,misses:this.options.heartbeatMisses}}),n=e.createDataChannel(t,{ordered:!1,maxRetransmits:0});n.onmessage=s=>{try{const r=JSON.parse(String(s.data));this.#I(r.t0,r.t1,r.t2,this.now())}catch{}},this.#s=n,this.#i||(this.#i=setInterval(()=>{const s=this.#s;this.#a||s?.readyState!=="open"||s.send(JSON.stringify({t0:this.now(),offsetMs:this.clockOffsetMs,rttMs:this.rttMs}))},1e3/this.options.heartbeatHz))}pauseHeartbeat(){this.#a=!0}resumeHeartbeat(){this.#a=!1}#H(e){for(const t of this.#r.values())t instanceof Vs&&t.deadmanArmed&&t._trip(e)}#E=!1;#y(e,t=La,n=!1){if(!(e!==this.#l||this.state==="lost"&&!n)){clearTimeout(this.#g),this.#x(new Error("connection lost")),this.#_("lost"),this.#H("disconnected");for(const s of[...this._leases.values()])s._lose("disconnected");for(const s of this.#c.values())clearTimeout(s.timer),s.reject(new Error("connection lost"));this.#c.clear(),this.#e?.close(),this.options.reconnect&&!this.#h&&!this.#E&&(this.#E=!0,setTimeout(async()=>{try{for(;!this.#h&&e===this.#l;)try{await this._open();return}catch(s){console.warn("zenoh-gateway: reconnect failed",s),await new Promise(r=>{const o=setTimeout(r,La);this.#D=()=>{clearTimeout(o),r()}}),this.#D=void 0}}finally{this.#E=!1}},t))}}#G(e){let t;try{t=JSON.parse(e)}catch{return}if(t.event==="query"||t.event==="liveliness"||t.event==="matching"){this.#V(t);return}if(t.event!==void 0){const s=this.#r.get(Number(t.id));t.event==="tripped"&&s instanceof Vs?s._trip(String(t.reason)):t.event==="rejected"?s?._rejected(String(t.reason)):t.event==="accepted"?s?._accepted():t.event==="closed"?this.#y(this.#l):t.event==="leaseLost"&&this._leases.get(String(t.group))?._lose(String(t.reason));return}const n=this.#c.get(Number(t.id));n&&(this.#c.delete(Number(t.id)),clearTimeout(n.timer),t.ok?n.resolve(t):n.reject(new Error(`zenoh-gateway: ${t.error??"error"}`)))}_request(e,t){const n=this.#t;if(!n||n.readyState!=="open")return Promise.reject(new Error(`not connected (${this.state})`));const s=this.#u++;return new Promise((r,o)=>{const a=setTimeout(()=>{this.#c.delete(s),o(new Error(`${e.op} timed out`))},t);this.#c.set(s,{resolve:r,reject:o,timer:a}),n.send(JSON.stringify({id:s,...e}))})}subscribe(e,t,n){const s=new Gs(this,this.#u++,e,{...t},n);return this.#k(s),s}publisher(e,t={}){const n=new Vs(this,this.#u++,e,{...t});return this.#k(n),n}#k(e){this.#o.add(e),this.#r.set(e.id,e),this.#e&&this.#e.connectionState!=="closed"&&e.attach(this.#e)}_forget(e){this.#o.delete(e),e.closed&&this.#r.delete(e.id),this.#B(null)}async get(e,t={}){const n=t.timeoutMs??5e3;return(await this._request({op:"get",key:e,...Uh(t),timeoutMs:n},n+2e3)).replies.map(Nh)}querier(e,t={}){return new Gc(this,e,t)}async put(e,t,n={}){await this._request({op:"put",key:e,bytes:$n(Dn(t)),...Ks(n,this.clockOffsetMs)},ot)}async delete(e,t={}){await this._request({op:"delete",key:e,...Ks(t,this.clockOffsetMs)},ot)}async declareQueryable(e,t,n){const s=new Wc(this,e,t.complete??!1,n);return await s._declare(),this.#S.add(s),s}async declareToken(e){const t=new jc(this,e);return await t._declare(),this.#S.add(t),t}async livelinessSubscribe(e,t,n){const s=new Xc(this,e,t.history??!1,n);return await s._declare(),this.#S.add(s),s}async livelinessGet(e,{timeoutMs:t=5e3}={}){return(await this._request({op:"livelinessGet",key:e,timeoutMs:t},t+2e3)).tokens}async matchingStatus(e,t="subscribers"){return!!(await this._request({op:"matchingStatus",key:e,matching:t},ot+5e3)).matching}async matchingListener(e,t,n){const s=new $c(this,e,t,n);return await s._declare(),this.#S.add(s),s}#R;async setLinkBandwidth(e){this.#R=e,(this.state==="connected"||this.state==="degraded")&&await this._request({op:"setLinkBandwidth",bytesPerSec:e??null},ot)}async info(){const e=await this._request({op:"info"},ot);return{zid:String(e.zid),routers:e.routers,peers:e.peers}}#C=new Map;#M=new Map;#S=new Set;_route(e,t,n){const s=`${e}:${t}`;this.#C.set(s,n);for(const r of this.#M.get(s)??[])n(r);this.#M.delete(s)}_unroute(e,t){this.#C.delete(`${e}:${t}`)}_forgetHandle(e){this.#S.delete(e)}#V(e){const t={query:"queryableId",liveliness:"subId",matching:"listenerId"}[e.event],n=`${e.event}:${e[t]}`,s=this.#C.get(n);s?s(e):this.#M.size<1e3&&this.#M.set(n,[...this.#M.get(n)??[],e])}async#W(){this.#C.clear(),this.#M.clear();for(const e of this.#S)await e._declare().catch(t=>console.error("zenoh-gateway: re-declaring after reconnect failed",t))}async listTopics(e="**",{probeMs:t=600}={}){return(await this._request({op:"listTopics",key:e,probeMs:t},t+5e3)).topics}async lease(e,t={}){const n=typeof e=="string"?{group:e,publish:t.keys,maxSeconds:t.maxSeconds}:e;if(!this.options.heartbeatHz)throw new Error("zenoh-gateway: a lease needs a heartbeat; connect(url, { heartbeatHz: 5, heartbeatMisses: 3 })");const{group:s,publish:r,subscribe:o,allowTakeover:a,maxSeconds:c,timeoutMs:l,onLost:h}=n,d=await this._request({op:"lease",group:s,publish:r,subscribe:o,allowTakeover:a,maxSeconds:c,timeoutMs:l},ot),f=String(d.group),m=new zc(this,f,d.keys,d.subscribe??[],d.expiresInMs??null);return m.timeoutMs=d.timeoutMs??null,h&&m.onLost(h),this._leases.get(f)?._lose("renewed"),this._leases.set(f,m),m}async expireLease(e){await this._request({op:"expireLease",group:e},ot)}async pollStats(){try{await this.#F(),this.state==="degraded"&&this.#e?.connectionState==="connected"&&this.#_("connected")}catch{this.state==="connected"&&this.#_("degraded");return}if(performance.now()<this.#m)return;this.#m=1/0;const e=await this._request({op:"stats"},ot).catch(()=>null),t=Number(e?.bandwidth?.budgetBytesPerSec??0),n=e&&t>0?JSON.stringify(e).length/(ph*t)*1e3:0;this.#m=performance.now()+(e?Math.min(Pa,n):Pa),e&&(this.gatewayStats={clock:e.clock,heartbeat:e.heartbeat,bandwidth:e.bandwidth??null},this.#j(e.bandwidth??null,e.channels??[])),this.#B(e?.channels??null)}#j(e,t){const n=performance.now(),s=this.#p>0?(n-this.#p)/1e3:0;this.#p=n;const r=new Map;let o=0;for(const l of t){if(l.type!=="sub"||l.id===null)continue;const h=this.#r.get(l.id),d=m=>Number(l.stats[m]??0),f=d("droppedQueue")+d("droppedAge")+d("abandonedPartial")+(h instanceof Gs?h.partialDropped:0);r.set(l.id,f),l.allocation?.constrained===!0&&(o+=f-(this.#v.get(l.id)??f))}this.#v=r;const a=l=>Number(e?.[l]??0),c=e?.constrained===!0;this.congestion={degraded:c,limitedBy:c?"network":null,droppedPerSec:s>0?o/s:0,sentBytesPerSec:a("sentBytesPerSec"),wantedBytesPerSec:a("demandBytesPerSec")}}#B(e){if(e){const n=new Map(e.map(s=>[s.id,s]));for(const s of this.#r.values())s.gatewayStats=n.get(s.id)??null}const t={};for(const n of this.#o){const s=t[n.key]??={received:0,dropped:0,backlogBytes:0,rttMs:this.rttMs,gateway:null},r=n.gatewayStats;s.gateway=r,n instanceof Gs?(s.received+=n.received,s.dropped+=n.dropped,s.backlogBytes+=r?Number(r.stats.queuedBytes)+Number(r.stats.outstandingBytes):0):(s.received+=n.sent,s.dropped+=n.dropped+(r?Number(r.stats.droppedStale):0),s.backlogBytes+=n.channel?.bufferedAmount??0)}this.stats=t}_startStats(){this.#f=setInterval(()=>{(this.state==="connected"||this.state==="degraded")&&this.pollStats().catch(()=>{})},this.options.statsIntervalMs)}close(){this.#h=!0,clearTimeout(this.#g),typeof document<"u"&&typeof document.removeEventListener=="function"&&(document.removeEventListener("visibilitychange",this.#N),document.removeEventListener("freeze",this.#L),document.removeEventListener("resume",this.#P)),this.#f&&clearInterval(this.#f),this.#i&&clearInterval(this.#i);for(const e of[...this.#o])e.close();this.#l++,this.#e?.close(),this.#_("lost")}}async function Dh(i,e={}){const t=new Hc(i,e);return await t._open(),t._startStats(),t}function Nh(i){return i.error!==void 0?{key:null,bytes:Xi(i.error),error:!0,encoding:i.encoding}:{key:i.key??null,bytes:Xi(i.bytes??""),kind:i.kind,encoding:i.encoding,attachment:i.attachment===void 0?void 0:Xi(i.attachment),timestamp:i.timestamp}}function Ks(i,e=null){return{encoding:i.encoding,attachment:i.attachment===void 0?void 0:$n(Dn(i.attachment)),priority:i.priority,congestionControl:i.congestionControl,express:i.express,timestamp:i.timestamp===void 0?void 0:i.timestamp+(e??0)}}function Uh(i){return{parameters:i.parameters,payload:i.payload===void 0?void 0:$n(Dn(i.payload)),encoding:i.encoding,attachment:i.attachment===void 0?void 0:$n(Dn(i.attachment)),target:i.target,consolidation:i.consolidation,priority:i.priority,congestionControl:i.congestionControl,express:i.express}}class Gc{owner;key;options;constructor(e,t,n){this.owner=e,this.key=t,this.options=n}get(e={}){return this.owner.get(this.key,{...this.options,...e})}matchingStatus(){return this.owner.matchingStatus(this.key,"queryables")}matchingListener(e){return this.owner.matchingListener(this.key,"queryables",e)}}class Vc{owner;id;key;parameters;payload;encoding;attachment;#e=!1;constructor(e,t,n,s,r,o,a){this.owner=e,this.id=t,this.key=n,this.parameters=s,this.payload=r,this.encoding=o,this.attachment=a}async reply(e,t={}){await this.owner._request({op:"reply",queryId:this.id,key:t.key??"",bytes:$n(Dn(e)),...Ks(t,this.owner.clockOffsetMs)},ot)}async replyErr(e,t={}){await this.owner._request({op:"replyErr",queryId:this.id,bytes:$n(Dn(e)),encoding:t.encoding},ot)}async replyDel(e={}){await this.owner._request({op:"replyDel",queryId:this.id,key:e.key??"",...Ks(e)},ot)}async finalize(){this.#e||(this.#e=!0,await this.owner._request({op:"finalizeQuery",queryId:this.id},ot))}}class Wc{owner;key;complete;callback;#e=0;constructor(e,t,n,s){this.owner=e,this.key=t,this.complete=n,this.callback=s}async _declare(){const e=await this.owner._request({op:"declareQueryable",key:this.key,complete:this.complete},ot);this.#e=Number(e.queryableId),this.owner._route("query",this.#e,t=>{const n=new Vc(this.owner,Number(t.queryId),String(t.key),String(t.parameters??""),t.payload===void 0?void 0:Xi(String(t.payload)),t.encoding===void 0?void 0:String(t.encoding),t.attachment===void 0?void 0:Xi(String(t.attachment)));try{this.callback(n)}catch(s){console.error(`zenoh-gateway: queryable callback for ${this.key} threw`,s)}})}async undeclare(){this.owner._forgetHandle(this),this.owner._unroute("query",this.#e),await this.owner._request({op:"undeclareQueryable",queryableId:this.#e},ot)}}class jc{owner;key;#e=0;constructor(e,t){this.owner=e,this.key=t}async _declare(){this.#e=Number((await this.owner._request({op:"declareToken",key:this.key},ot)).tokenId)}async undeclare(){this.owner._forgetHandle(this),await this.owner._request({op:"undeclareToken",tokenId:this.#e},ot)}}class Xc{owner;key;history;callback;#e=0;constructor(e,t,n,s){this.owner=e,this.key=t,this.history=n,this.callback=s}async _declare(){this.#e=Number((await this.owner._request({op:"livelinessSubscribe",key:this.key,history:this.history},ot)).subId),this.owner._route("liveliness",this.#e,e=>{try{this.callback({key:String(e.key),alive:e.kind==="put"})}catch(t){console.error(`zenoh-gateway: liveliness callback for ${this.key} threw`,t)}})}async undeclare(){this.owner._forgetHandle(this),this.owner._unroute("liveliness",this.#e),await this.owner._request({op:"livelinessUnsubscribe",subId:this.#e},ot)}}class $c{owner;key;target;callback;#e=0;constructor(e,t,n,s){this.owner=e,this.key=t,this.target=n,this.callback=s}async _declare(){this.#e=Number((await this.owner._request({op:"declareMatchingListener",key:this.key,matching:this.target},ot)).listenerId),this.owner._route("matching",this.#e,e=>{try{this.callback(!!e.matching)}catch(t){console.error(`zenoh-gateway: matching callback for ${this.key} threw`,t)}})}async undeclare(){this.owner._forgetHandle(this),this.owner._unroute("matching",this.#e),await this.owner._request({op:"undeclareMatchingListener",listenerId:this.#e},ot)}}const j_=Object.freeze(Object.defineProperty({__proto__:null,Lease:zc,LivelinessSubscriber:Xc,LivelinessToken:jc,MatchingListener:$c,Priority:Dc,Publisher:Vs,Querier:Gc,Query:Vc,Queryable:Wc,Subscription:Gs,ZenohGateway:Hc,connect:Dh,decodeFields:Fc,decodeFrame:Ic,decodeHeader:ga,decodeVideoFrameInfo:Oc,encodePut:Qr},Symbol.toStringTag,{value:"Module"})),Ih=20,Fh=150,Oh=400,Ws={linear:[.1,1.5],angular:[.2,2]},ea={linear:.5,angular:.8},kh=1.6,Bh=.6,fr=()=>({forward:0,strafe:0,turn:0}),Ia=i=>i.x!==0||i.y!==0||i.yaw!==0,pr=i=>Math.max(-1,Math.min(1,i));class zh{constructor(e){this.live=e,this.status={axes:fr(),twist:{x:0,y:0,yaw:0},boost:0,moving:!1,publishing:!1,sent:0,error:null},this.target={kind:"none",why:"starting"},this.dryRun=!1,this.speeds={...ea},this.#e=new Map,this.#t=null,this.#s=0,this.#a=new Set,this.#r=0,this.#c=!1,this.#i=setInterval(()=>this.#l(),1e3/Ih)}#e;#t;#s;#i;#a;onChange(e){return this.#a.add(e),()=>{this.#a.delete(e)}}#n(e){this.status={...this.status,...e},this.#a.forEach(t=>t(this.status))}setTarget(e){JSON.stringify(e)!==JSON.stringify(this.target)&&(this.target=e,(e.kind!=="topic"||e.key!==this.#t?.key)&&this.#u(),e.kind==="none"&&this.stop())}setAxes(e,t){const n={...fr(),...t};n.forward===0&&n.strafe===0&&n.turn===0?this.#e.delete(e):this.#e.set(e,n),this.#o()}setBoost(e){e!==this.status.boost&&(this.status.boost=e,this.#o())}setSpeeds(e){this.speeds=e,this.#o()}stop(){this.#e.clear(),this.#o()}get held(){return this.#e.size>0}#o(){const e=fr();for(const r of this.#e.values())e.forward+=r.forward,e.strafe+=r.strafe,e.turn+=r.turn;e.forward=pr(e.forward),e.strafe=pr(e.strafe),e.turn=pr(e.turn);const t=1+(kh-1)*this.status.boost,n={x:e.forward*this.speeds.linear*t||0,y:e.strafe*this.speeds.linear*Bh*t||0,yaw:e.turn*this.speeds.angular*t||0},s=this.status.moving;this.#n({axes:e,twist:n,moving:Ia(n)}),s&&!Ia(n)&&this.#l()}#r;#c;#d(e,t){if(this.live.fake&&(this.live.fake.twist={...e}),!t){this.#c&&(this.#c=!1,fetch("api/direct/stop",{method:"POST",headers:{"content-type":"application/json"},body:"{}"}).catch(()=>{})),this.#n({publishing:!1});return}const n=Date.now();if(this.#c&&n-this.#r<Fh)return;this.#c=!0,this.#r=n;const s=(r,o)=>Math.max(-1,Math.min(1,Math.round(r/o*1e3)/1e3));fetch("api/direct/move",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({x:s(e.x,Ws.linear[1]),y:s(e.y,Ws.linear[1]),yaw:s(e.yaw,Ws.angular[1]),durationMs:Oh})}).then(async r=>{const o=r.ok?null:(await r.json().catch(()=>({}))).error??`HTTP ${r.status}`;this.#n({publishing:r.ok,sent:this.status.sent+1,error:o})}).catch(r=>this.#n({publishing:!1,error:String(r)}))}#u(){const e=this.#t;if(e){if(e.deadman&&!["tripped","closed","rejected"].includes(e.publisher.state))try{e.publisher.put(this.#h({x:0,y:0,yaw:0}))}catch{}e.publisher.close(),this.#t=null}}#h(e){return this.live.msgs.geometry_msgs.Twist.encode({linear:{x:e.x,y:e.y,z:0},angular:{x:0,y:0,z:e.yaw}})}#l(){const{twist:e,moving:t}=this.status;if(t)this.#s=Date.now()+1e3;else if(Date.now()>=this.#s){const o=this.#t;o?.deadman&&(o.deadman=!1,o.publisher.clearDeadman().catch(()=>{})),this.status.publishing&&this.#n({publishing:!1});return}const n=this.target;if(this.dryRun||n.kind==="none"){this.#n({publishing:!1,error:null});return}if(n.kind==="direct"){this.#d(e,t);return}if(n.kind==="fake"){this.live.fake&&(this.live.fake.twist={...e}),this.#n({publishing:!0,sent:this.status.sent+1,error:null});return}const s=this.live.client;if(!s||!this.live.msgs||this.live.link.last==="lost"){this.#n({publishing:!1,error:"not connected to Desktop's zenoh-gateway"});return}this.#t&&["tripped","closed","rejected"].includes(this.#t.publisher.state)&&(this.#t=null),this.#t??={key:n.key,publisher:s.publisher(n.key,{priority:Dc.REAL_TIME,latencyLimit:Bl}),deadman:!1};const r=this.#t;try{t&&!r.deadman&&(r.deadman=!0,r.publisher.setDeadman(this.#h({x:0,y:0,yaw:0})).catch(o=>{r.deadman=!1,this.#n({error:`deadman: ${o}`})})),r.publisher.put(this.#h(e)),this.#n({publishing:!0,sent:this.status.sent+1,error:null})}catch(o){r.deadman=!1,this.#n({error:String(o)})}}dispose(){clearInterval(this.#i),this.stop(),this.#u()}}function Hh(i,e){const t=i.filter(s=>/(^|\.)Twist$/.test(s.type)&&s.channel),n=new Set(t.filter(s=>s.direction==="out"||s.direction==="inout").map(s=>s.channel));return t.find(s=>s.name==="tele_cmd_vel"&&s.direction!=="out")??t.find(s=>s.direction==="in"&&!n.has(s.channel))??t.find(s=>s.name==="cmd_vel"&&s.module===e)??null}const _a=.15,qc=1.6,Gh=.5,Fa=.05;function Vh(i){const e=Math.min(1,Math.max(0,(i-Fa)/(1-Fa)));return Math.round(e*20)/20}const Wh=1e3,ti={a:0,b:1,rb:5,lt:6,rt:7},ta=()=>({connected:!1,id:"",ready:!1,stopped:!1,sitHold:0}),Zi=i=>Math.round(i*1e3)/1e3||0;function jh(i,e){const t=Math.min(1,Math.abs(i));return t<=e?0:Zi(Math.sign(i)*Math.pow((t-e)/(1-e),qc))}function Xh(i,e,t=_a){const n=-e,s=Math.hypot(i,n);if(s<=t)return{x:0,y:0};const r=Math.pow((Math.min(1,s)-t)/(1-t),qc);return{x:Zi(i/s*r),y:Zi(n/s*r)}}function $h(i){const e=n=>Number.isFinite(i.axes[n])?i.axes[n]:0,t=n=>{const s=i.buttons[n];return!!s&&(s.pressed||s.value>Gh)};return{lx:e(0),ly:e(1),rx:e(2),ry:e(3),a:t(ti.a),b:t(ti.b),rb:t(ti.rb),lt:t(ti.lt),rt:t(ti.rt),ltValue:i.buttons[ti.lt]?.value??0}}function qh(i,e=_a){const t=Xh(i.lx,i.ly,e);return{forward:t.y,strafe:Zi(-t.x),turn:Zi(-jh(i.rx,e))}}function Yh(i,e=_a){return Math.hypot(i.lx,i.ly)<=e&&Math.hypot(i.rx,i.ry)<=e&&!i.lt&&!i.rt}const Oa={forward:0,strafe:0,turn:0};function Kh(i){const e=i.filter(s=>!!s&&s.connected),t=e.filter(s=>s.mapping==="standard"),n=t.length?t:e;return n.length<2?n[0]??null:n.reduce((s,r)=>(r.timestamp??0)>(s.timestamp??0)?r:s)}class Zh{constructor(e,t=()=>{}){this.target=e,this.onStatus=t,this.status=ta(),this.#e=null,this.#t={a:!1,b:!1,combo:!1,boost:0},this.#s=null,this.#i=!1,this.#a=JSON.stringify(Oa)}#e;#t;#s;#i;#a;#n(e){const t={...this.status,...e};JSON.stringify(t)!==JSON.stringify(this.status)&&(this.status=t,this.onStatus(t))}poll(e,t){const n=Kh(e);if(!n){this.status.connected&&(this.release(),this.#e=null,this.#n(ta()));return}n.index!==this.#e&&(this.release(),this.#e=n.index,this.#t={a:!1,b:!1,combo:!1,boost:0},this.#n({connected:!0,id:n.id,ready:!1,stopped:!1,sitHold:0}));const s=$h(n),r=s.lt&&s.rt||s.b;if(r&&!this.#t.combo&&(this.#o(),this.target.stop(),this.#n({stopped:!0,ready:!1})),s.b){this.#s??=t;const a=Math.min(1,(t-this.#s)/Wh);a>=1&&!this.#i&&(this.#i=!0,this.target.sitDown()),this.#n({sitHold:this.#i?1:a})}else this.#s=null,this.#i=!1,this.#n({sitHold:0});s.a&&!this.#t.a&&this.status.stopped&&!s.b&&this.#n({stopped:!1,ready:!1}),this.#t.a=s.a,this.#t.b=s.b,this.#t.combo=r,!this.status.ready&&!this.status.stopped&&Yh(s)&&this.#n({ready:!0});const o=this.status.ready&&!this.status.stopped?s.rb?1:Vh(s.ltValue):0;if(o!==this.#t.boost&&(this.#t.boost=o,this.target.setBoost(o)),this.status.stopped||!this.status.ready){this.#o();return}this.#r(qh(s))}release(){this.#o(),this.#s=null,this.#t.boost&&(this.#t.boost=0,this.target.setBoost(0)),this.status.connected&&this.#n({ready:!1,sitHold:0})}#o(){this.#r(Oa)}#r(e){const t=JSON.stringify(e);t!==this.#a&&(this.#a=t,this.target.setAxes(e))}}const Yc=[["Left stick","forward / back, strafe"],["Right stick","turn"],["LT or RB (hold)","walk fast (like Shift)"],["LT + RT or B","STOP (holds until A)"],["A","drive again after a stop"],["Hold B 1 s","STOP (Lie down is its button: it asks first)"]],Jh={camera:"M4 7h3l2-2h6l2 2h3v12H4V7Zm8 3.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z",expand:"M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7",shrink:"M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7","chevron-down":"m6 9 6 6 6-6","arrow-up":"M12 19V5m-6 6 6-6 6 6","arrow-down":"M12 5v14m-6-6 6 6 6-6","arrow-left":"M19 12H5m6-6-6 6 6 6","arrow-right":"M5 12h14m-6-6 6 6-6 6","rotate-left":"M4 12a8 8 0 1 0 2.3-5.7M4 4v5h5","rotate-right":"M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5",menu:"M4 6h16M4 12h16M4 18h16",gamepad:"M6 8h12a4 4 0 0 1 4 4v2a3 3 0 0 1-5.4 1.8L15 14H9l-1.6 1.8A3 3 0 0 1 2 14v-2a4 4 0 0 1 4-4Zm2 2v4m-2-2h4m6-1h.01M17 13h.01",close:"M6 6l12 12M18 6 6 18",more:"M5 12h.01M12 12h.01M19 12h.01",swap:"M7 7h13l-4-4M17 17H4l4 4",cube:"M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Zm0 0v0M4 7.5l8 4.5 8-4.5M12 12v9",dog:"M4 10h13l3-2h1v4l-3 1H5Zm1 3-1 6m4-6 1 6m7-6-1 6m4-6 1 6",warn:"M12 9v4m0 4h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"};function Pt({name:i,size:e=18}){return v.jsx("svg",{className:"dim-icon",width:e,height:e,viewBox:"0 0 24 24","aria-hidden":"true",children:v.jsx("path",{d:Jh[i]??""})})}const va="160",ni={ROTATE:0,DOLLY:1,PAN:2},ii={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Qh=0,ka=1,eu=2,Kc=1,tu=2,_n=3,Nn=0,kt=1,vn=2,Cn=0,Ti=1,Ba=2,za=3,Ha=4,nu=5,Hn=100,iu=101,su=102,Ga=103,Va=104,ru=200,au=201,ou=202,cu=203,na=204,ia=205,lu=206,hu=207,uu=208,du=209,fu=210,pu=211,mu=212,gu=213,_u=214,vu=0,xu=1,yu=2,Zs=3,Mu=4,Su=5,bu=6,Eu=7,Zc=0,Tu=1,wu=2,Ln=0,Au=1,Ru=2,Cu=3,Lu=4,Pu=5,Du=6,Jc=300,Ai=301,Ri=302,sa=303,ra=304,or=306,aa=1e3,an=1001,oa=1002,Dt=1003,Wa=1004,mr=1005,Kt=1006,Nu=1007,Ji=1008,Pn=1009,Uu=1010,Iu=1011,xa=1012,Qc=1013,An=1014,Rn=1015,Qi=1016,el=1017,tl=1018,Wn=1020,Fu=1021,on=1023,Ou=1024,ku=1025,jn=1026,Ci=1027,Bu=1028,nl=1029,zu=1030,il=1031,sl=1033,gr=33776,_r=33777,vr=33778,xr=33779,ja=35840,Xa=35841,$a=35842,qa=35843,rl=36196,Ya=37492,Ka=37496,Za=37808,Ja=37809,Qa=37810,eo=37811,to=37812,no=37813,io=37814,so=37815,ro=37816,ao=37817,oo=37818,co=37819,lo=37820,ho=37821,yr=36492,uo=36494,fo=36495,Hu=36283,po=36284,mo=36285,go=36286,al=3e3,Xn=3001,Gu=3200,Vu=3201,Wu=0,ju=1,Qt="",bt="srgb",yn="srgb-linear",ya="display-p3",cr="display-p3-linear",Js="linear",ut="srgb",Qs="rec709",er="p3",si=7680,_o=519,Xu=512,$u=513,qu=514,ol=515,Yu=516,Ku=517,Zu=518,Ju=519,vo=35044,xo="300 es",ca=1035,xn=2e3,tr=2001;class Zn{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const s=this._listeners[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const n=this._listeners[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}}const wt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],$i=Math.PI/180,la=180/Math.PI;function ts(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(wt[i&255]+wt[i>>8&255]+wt[i>>16&255]+wt[i>>24&255]+"-"+wt[e&255]+wt[e>>8&255]+"-"+wt[e>>16&15|64]+wt[e>>24&255]+"-"+wt[t&63|128]+wt[t>>8&255]+"-"+wt[t>>16&255]+wt[t>>24&255]+wt[n&255]+wt[n>>8&255]+wt[n>>16&255]+wt[n>>24&255]).toLowerCase()}function Nt(i,e,t){return Math.max(e,Math.min(t,i))}function Qu(i,e){return(i%e+e)%e}function Mr(i,e,t){return(1-t)*i+t*e}function yo(i){return(i&i-1)===0&&i!==0}function ha(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Oi(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Ft(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const ed={DEG2RAD:$i};class qe{constructor(e=0,t=0){qe.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Nt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Je{constructor(e,t,n,s,r,o,a,c,l){Je.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l)}set(e,t,n,s,r,o,a,c,l){const h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],d=n[7],f=n[2],m=n[5],g=n[8],_=s[0],p=s[3],u=s[6],b=s[1],x=s[4],L=s[7],A=s[2],R=s[5],w=s[8];return r[0]=o*_+a*b+c*A,r[3]=o*p+a*x+c*R,r[6]=o*u+a*L+c*w,r[1]=l*_+h*b+d*A,r[4]=l*p+h*x+d*R,r[7]=l*u+h*L+d*w,r[2]=f*_+m*b+g*A,r[5]=f*p+m*x+g*R,r[8]=f*u+m*L+g*w,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8];return t*o*h-t*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],d=h*o-a*l,f=a*c-h*r,m=l*r-o*c,g=t*d+n*f+s*m;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return e[0]=d*_,e[1]=(s*l-h*n)*_,e[2]=(a*n-s*o)*_,e[3]=f*_,e[4]=(h*t-s*c)*_,e[5]=(s*r-a*t)*_,e[6]=m*_,e[7]=(n*c-l*t)*_,e[8]=(o*t-n*r)*_,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){const c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-s*l,s*c,-s*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(Sr.makeScale(e,t)),this}rotate(e){return this.premultiply(Sr.makeRotation(-e)),this}translate(e,t){return this.premultiply(Sr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Sr=new Je;function cl(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function nr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function td(){const i=nr("canvas");return i.style.display="block",i}const Mo={};function qi(i){i in Mo||(Mo[i]=!0,console.warn(i))}const So=new Je().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),bo=new Je().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),hs={[yn]:{transfer:Js,primaries:Qs,toReference:i=>i,fromReference:i=>i},[bt]:{transfer:ut,primaries:Qs,toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[cr]:{transfer:Js,primaries:er,toReference:i=>i.applyMatrix3(bo),fromReference:i=>i.applyMatrix3(So)},[ya]:{transfer:ut,primaries:er,toReference:i=>i.convertSRGBToLinear().applyMatrix3(bo),fromReference:i=>i.applyMatrix3(So).convertLinearToSRGB()}},nd=new Set([yn,cr]),at={enabled:!0,_workingColorSpace:yn,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!nd.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,e,t){if(this.enabled===!1||e===t||!e||!t)return i;const n=hs[e].toReference,s=hs[t].fromReference;return s(n(i))},fromWorkingColorSpace:function(i,e){return this.convert(i,this._workingColorSpace,e)},toWorkingColorSpace:function(i,e){return this.convert(i,e,this._workingColorSpace)},getPrimaries:function(i){return hs[i].primaries},getTransfer:function(i){return i===Qt?Js:hs[i].transfer}};function wi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function br(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let ri;class ll{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{ri===void 0&&(ri=nr("canvas")),ri.width=e.width,ri.height=e.height;const n=ri.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=ri}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=nr("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=wi(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(wi(t[n]/255)*255):t[n]=wi(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let id=0;class hl{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:id++}),this.uuid=ts(),this.data=e,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Er(s[o].image)):r.push(Er(s[o]))}else r=Er(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function Er(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?ll.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let sd=0;class Wt extends Zn{constructor(e=Wt.DEFAULT_IMAGE,t=Wt.DEFAULT_MAPPING,n=an,s=an,r=Kt,o=Ji,a=on,c=Pn,l=Wt.DEFAULT_ANISOTROPY,h=Qt){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:sd++}),this.uuid=ts(),this.name="",this.source=new hl(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new qe(0,0),this.repeat=new qe(1,1),this.center=new qe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Je,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof h=="string"?this.colorSpace=h:(qi("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=h===Xn?bt:Qt),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Jc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case aa:e.x=e.x-Math.floor(e.x);break;case an:e.x=e.x<0?0:1;break;case oa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case aa:e.y=e.y-Math.floor(e.y);break;case an:e.y=e.y<0?0:1;break;case oa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return qi("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===bt?Xn:al}set encoding(e){qi("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=e===Xn?bt:Qt}}Wt.DEFAULT_IMAGE=null;Wt.DEFAULT_MAPPING=Jc;Wt.DEFAULT_ANISOTROPY=1;class Et{constructor(e=0,t=0,n=0,s=1){Et.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const c=e.elements,l=c[0],h=c[4],d=c[8],f=c[1],m=c[5],g=c[9],_=c[2],p=c[6],u=c[10];if(Math.abs(h-f)<.01&&Math.abs(d-_)<.01&&Math.abs(g-p)<.01){if(Math.abs(h+f)<.1&&Math.abs(d+_)<.1&&Math.abs(g+p)<.1&&Math.abs(l+m+u-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const x=(l+1)/2,L=(m+1)/2,A=(u+1)/2,R=(h+f)/4,w=(d+_)/4,I=(g+p)/4;return x>L&&x>A?x<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(x),s=R/n,r=w/n):L>A?L<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(L),n=R/s,r=I/s):A<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),n=w/r,s=I/r),this.set(n,s,r,t),this}let b=Math.sqrt((p-g)*(p-g)+(d-_)*(d-_)+(f-h)*(f-h));return Math.abs(b)<.001&&(b=1),this.x=(p-g)/b,this.y=(d-_)/b,this.z=(f-h)/b,this.w=Math.acos((l+m+u-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class rd extends Zn{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Et(0,0,e,t),this.scissorTest=!1,this.viewport=new Et(0,0,e,t);const s={width:e,height:t,depth:1};n.encoding!==void 0&&(qi("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===Xn?bt:Qt),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Kt,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new Wt(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(e,t,n=1){(this.width!==e||this.height!==t||this.depth!==n)&&(this.width=e,this.height=t,this.depth=n,this.texture.image.width=e,this.texture.image.height=t,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.texture=e.texture.clone(),this.texture.isRenderTargetTexture=!0;const t=Object.assign({},e.texture.image);return this.texture.source=new hl(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class qn extends rd{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class ul extends Wt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=an,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class ad extends Wt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=an,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Yn{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],d=n[s+3];const f=r[o+0],m=r[o+1],g=r[o+2],_=r[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=d;return}if(a===1){e[t+0]=f,e[t+1]=m,e[t+2]=g,e[t+3]=_;return}if(d!==_||c!==f||l!==m||h!==g){let p=1-a;const u=c*f+l*m+h*g+d*_,b=u>=0?1:-1,x=1-u*u;if(x>Number.EPSILON){const A=Math.sqrt(x),R=Math.atan2(A,u*b);p=Math.sin(p*R)/A,a=Math.sin(a*R)/A}const L=a*b;if(c=c*p+f*L,l=l*p+m*L,h=h*p+g*L,d=d*p+_*L,p===1-a){const A=1/Math.sqrt(c*c+l*l+h*h+d*d);c*=A,l*=A,h*=A,d*=A}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,s,r,o){const a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],d=r[o],f=r[o+1],m=r[o+2],g=r[o+3];return e[t]=a*g+h*d+c*m-l*f,e[t+1]=c*g+h*f+l*d-a*m,e[t+2]=l*g+h*m+a*f-c*d,e[t+3]=h*g-a*d-c*f-l*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),d=a(r/2),f=c(n/2),m=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=f*h*d+l*m*g,this._y=l*m*d-f*h*g,this._z=l*h*g+f*m*d,this._w=l*h*d-f*m*g;break;case"YXZ":this._x=f*h*d+l*m*g,this._y=l*m*d-f*h*g,this._z=l*h*g-f*m*d,this._w=l*h*d+f*m*g;break;case"ZXY":this._x=f*h*d-l*m*g,this._y=l*m*d+f*h*g,this._z=l*h*g+f*m*d,this._w=l*h*d-f*m*g;break;case"ZYX":this._x=f*h*d-l*m*g,this._y=l*m*d+f*h*g,this._z=l*h*g-f*m*d,this._w=l*h*d+f*m*g;break;case"YZX":this._x=f*h*d+l*m*g,this._y=l*m*d+f*h*g,this._z=l*h*g-f*m*d,this._w=l*h*d-f*m*g;break;case"XZY":this._x=f*h*d-l*m*g,this._y=l*m*d-f*h*g,this._z=l*h*g+f*m*d,this._w=l*h*d+f*m*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],h=t[6],d=t[10],f=n+a+d;if(f>0){const m=.5/Math.sqrt(f+1);this._w=.25/m,this._x=(h-c)*m,this._y=(r-l)*m,this._z=(o-s)*m}else if(n>a&&n>d){const m=2*Math.sqrt(1+n-a-d);this._w=(h-c)/m,this._x=.25*m,this._y=(s+o)/m,this._z=(r+l)/m}else if(a>d){const m=2*Math.sqrt(1+a-n-d);this._w=(r-l)/m,this._x=(s+o)/m,this._y=.25*m,this._z=(c+h)/m}else{const m=2*Math.sqrt(1+d-n-a);this._w=(o-s)/m,this._x=(r+l)/m,this._y=(c+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Nt(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,s=this._y,r=this._z,o=this._w;let a=o*e._w+n*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;const c=1-a*a;if(c<=Number.EPSILON){const m=1-t;return this._w=m*o+t*this._w,this._x=m*n+t*this._x,this._y=m*s+t*this._y,this._z=m*r+t*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,a),d=Math.sin((1-t)*h)/l,f=Math.sin(t*h)/l;return this._w=o*d+this._w*f,this._x=n*d+this._x*f,this._y=s*d+this._y*f,this._z=r*d+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=Math.random(),t=Math.sqrt(1-e),n=Math.sqrt(e),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(t*Math.cos(s),n*Math.sin(r),n*Math.cos(r),t*Math.sin(s))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class k{constructor(e=0,t=0,n=0){k.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Eo.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Eo.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*s-a*n),h=2*(a*t-r*s),d=2*(r*n-o*t);return this.x=t+c*l+o*d-a*h,this.y=n+c*h+a*l-r*d,this.z=s+c*d+r*h-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Tr.copy(this).projectOnVector(e),this.sub(Tr)}reflect(e){return this.sub(Tr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Nt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=(Math.random()-.5)*2,t=Math.random()*Math.PI*2,n=Math.sqrt(1-e**2);return this.x=n*Math.cos(t),this.y=n*Math.sin(t),this.z=e,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Tr=new k,Eo=new Yn;class ns{constructor(e=new k(1/0,1/0,1/0),t=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(tn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(tn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=tn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,tn):tn.fromBufferAttribute(r,o),tn.applyMatrix4(e.matrixWorld),this.expandByPoint(tn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),us.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),us.copy(n.boundingBox)),us.applyMatrix4(e.matrixWorld),this.union(us)}const s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,tn),tn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ki),ds.subVectors(this.max,ki),ai.subVectors(e.a,ki),oi.subVectors(e.b,ki),ci.subVectors(e.c,ki),Mn.subVectors(oi,ai),Sn.subVectors(ci,oi),Fn.subVectors(ai,ci);let t=[0,-Mn.z,Mn.y,0,-Sn.z,Sn.y,0,-Fn.z,Fn.y,Mn.z,0,-Mn.x,Sn.z,0,-Sn.x,Fn.z,0,-Fn.x,-Mn.y,Mn.x,0,-Sn.y,Sn.x,0,-Fn.y,Fn.x,0];return!wr(t,ai,oi,ci,ds)||(t=[1,0,0,0,1,0,0,0,1],!wr(t,ai,oi,ci,ds))?!1:(fs.crossVectors(Mn,Sn),t=[fs.x,fs.y,fs.z],wr(t,ai,oi,ci,ds))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,tn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(tn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(dn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),dn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),dn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),dn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),dn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),dn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),dn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),dn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(dn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const dn=[new k,new k,new k,new k,new k,new k,new k,new k],tn=new k,us=new ns,ai=new k,oi=new k,ci=new k,Mn=new k,Sn=new k,Fn=new k,ki=new k,ds=new k,fs=new k,On=new k;function wr(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){On.fromArray(i,r);const a=s.x*Math.abs(On.x)+s.y*Math.abs(On.y)+s.z*Math.abs(On.z),c=e.dot(On),l=t.dot(On),h=n.dot(On);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}const od=new ns,Bi=new k,Ar=new k;class is{constructor(e=new k,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):od.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Bi.subVectors(e,this.center);const t=Bi.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Bi,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ar.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Bi.copy(e.center).add(Ar)),this.expandByPoint(Bi.copy(e.center).sub(Ar))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const fn=new k,Rr=new k,ps=new k,bn=new k,Cr=new k,ms=new k,Lr=new k;class lr{constructor(e=new k,t=new k(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,fn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=fn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(fn.copy(this.origin).addScaledVector(this.direction,t),fn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Rr.copy(e).add(t).multiplyScalar(.5),ps.copy(t).sub(e).normalize(),bn.copy(this.origin).sub(Rr);const r=e.distanceTo(t)*.5,o=-this.direction.dot(ps),a=bn.dot(this.direction),c=-bn.dot(ps),l=bn.lengthSq(),h=Math.abs(1-o*o);let d,f,m,g;if(h>0)if(d=o*c-a,f=o*a-c,g=r*h,d>=0)if(f>=-g)if(f<=g){const _=1/h;d*=_,f*=_,m=d*(d+o*f+2*a)+f*(o*d+f+2*c)+l}else f=r,d=Math.max(0,-(o*f+a)),m=-d*d+f*(f+2*c)+l;else f=-r,d=Math.max(0,-(o*f+a)),m=-d*d+f*(f+2*c)+l;else f<=-g?(d=Math.max(0,-(-o*r+a)),f=d>0?-r:Math.min(Math.max(-r,-c),r),m=-d*d+f*(f+2*c)+l):f<=g?(d=0,f=Math.min(Math.max(-r,-c),r),m=f*(f+2*c)+l):(d=Math.max(0,-(o*r+a)),f=d>0?r:Math.min(Math.max(-r,-c),r),m=-d*d+f*(f+2*c)+l);else f=o>0?-r:r,d=Math.max(0,-(o*f+a)),m=-d*d+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Rr).addScaledVector(ps,f),m}intersectSphere(e,t){fn.subVectors(e.center,this.origin);const n=fn.dot(this.direction),s=fn.dot(fn)-n*n,r=e.radius*e.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,c;const l=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,f=this.origin;return l>=0?(n=(e.min.x-f.x)*l,s=(e.max.x-f.x)*l):(n=(e.max.x-f.x)*l,s=(e.min.x-f.x)*l),h>=0?(r=(e.min.y-f.y)*h,o=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,o=(e.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(e.min.z-f.z)*d,c=(e.max.z-f.z)*d):(a=(e.max.z-f.z)*d,c=(e.min.z-f.z)*d),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,fn)!==null}intersectTriangle(e,t,n,s,r){Cr.subVectors(t,e),ms.subVectors(n,e),Lr.crossVectors(Cr,ms);let o=this.direction.dot(Lr),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;bn.subVectors(this.origin,e);const c=a*this.direction.dot(ms.crossVectors(bn,ms));if(c<0)return null;const l=a*this.direction.dot(Cr.cross(bn));if(l<0||c+l>o)return null;const h=-a*bn.dot(Lr);return h<0?null:this.at(h/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class vt{constructor(e,t,n,s,r,o,a,c,l,h,d,f,m,g,_,p){vt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l,h,d,f,m,g,_,p)}set(e,t,n,s,r,o,a,c,l,h,d,f,m,g,_,p){const u=this.elements;return u[0]=e,u[4]=t,u[8]=n,u[12]=s,u[1]=r,u[5]=o,u[9]=a,u[13]=c,u[2]=l,u[6]=h,u[10]=d,u[14]=f,u[3]=m,u[7]=g,u[11]=_,u[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new vt().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,s=1/li.setFromMatrixColumn(e,0).length(),r=1/li.setFromMatrixColumn(e,1).length(),o=1/li.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){const f=o*h,m=o*d,g=a*h,_=a*d;t[0]=c*h,t[4]=-c*d,t[8]=l,t[1]=m+g*l,t[5]=f-_*l,t[9]=-a*c,t[2]=_-f*l,t[6]=g+m*l,t[10]=o*c}else if(e.order==="YXZ"){const f=c*h,m=c*d,g=l*h,_=l*d;t[0]=f+_*a,t[4]=g*a-m,t[8]=o*l,t[1]=o*d,t[5]=o*h,t[9]=-a,t[2]=m*a-g,t[6]=_+f*a,t[10]=o*c}else if(e.order==="ZXY"){const f=c*h,m=c*d,g=l*h,_=l*d;t[0]=f-_*a,t[4]=-o*d,t[8]=g+m*a,t[1]=m+g*a,t[5]=o*h,t[9]=_-f*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){const f=o*h,m=o*d,g=a*h,_=a*d;t[0]=c*h,t[4]=g*l-m,t[8]=f*l+_,t[1]=c*d,t[5]=_*l+f,t[9]=m*l-g,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){const f=o*c,m=o*l,g=a*c,_=a*l;t[0]=c*h,t[4]=_-f*d,t[8]=g*d+m,t[1]=d,t[5]=o*h,t[9]=-a*h,t[2]=-l*h,t[6]=m*d+g,t[10]=f-_*d}else if(e.order==="XZY"){const f=o*c,m=o*l,g=a*c,_=a*l;t[0]=c*h,t[4]=-d,t[8]=l*h,t[1]=f*d+_,t[5]=o*h,t[9]=m*d-g,t[2]=g*d-m,t[6]=a*h,t[10]=_*d+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(cd,e,ld)}lookAt(e,t,n){const s=this.elements;return Gt.subVectors(e,t),Gt.lengthSq()===0&&(Gt.z=1),Gt.normalize(),En.crossVectors(n,Gt),En.lengthSq()===0&&(Math.abs(n.z)===1?Gt.x+=1e-4:Gt.z+=1e-4,Gt.normalize(),En.crossVectors(n,Gt)),En.normalize(),gs.crossVectors(Gt,En),s[0]=En.x,s[4]=gs.x,s[8]=Gt.x,s[1]=En.y,s[5]=gs.y,s[9]=Gt.y,s[2]=En.z,s[6]=gs.z,s[10]=Gt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],d=n[5],f=n[9],m=n[13],g=n[2],_=n[6],p=n[10],u=n[14],b=n[3],x=n[7],L=n[11],A=n[15],R=s[0],w=s[4],I=s[8],y=s[12],S=s[1],F=s[5],U=s[9],$=s[13],D=s[2],B=s[6],j=s[10],Q=s[14],K=s[3],Y=s[7],J=s[11],ee=s[15];return r[0]=o*R+a*S+c*D+l*K,r[4]=o*w+a*F+c*B+l*Y,r[8]=o*I+a*U+c*j+l*J,r[12]=o*y+a*$+c*Q+l*ee,r[1]=h*R+d*S+f*D+m*K,r[5]=h*w+d*F+f*B+m*Y,r[9]=h*I+d*U+f*j+m*J,r[13]=h*y+d*$+f*Q+m*ee,r[2]=g*R+_*S+p*D+u*K,r[6]=g*w+_*F+p*B+u*Y,r[10]=g*I+_*U+p*j+u*J,r[14]=g*y+_*$+p*Q+u*ee,r[3]=b*R+x*S+L*D+A*K,r[7]=b*w+x*F+L*B+A*Y,r[11]=b*I+x*U+L*j+A*J,r[15]=b*y+x*$+L*Q+A*ee,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],h=e[2],d=e[6],f=e[10],m=e[14],g=e[3],_=e[7],p=e[11],u=e[15];return g*(+r*c*d-s*l*d-r*a*f+n*l*f+s*a*m-n*c*m)+_*(+t*c*m-t*l*f+r*o*f-s*o*m+s*l*h-r*c*h)+p*(+t*l*d-t*a*m-r*o*d+n*o*m+r*a*h-n*l*h)+u*(-s*a*h-t*c*d+t*a*f+s*o*d-n*o*f+n*c*h)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],d=e[9],f=e[10],m=e[11],g=e[12],_=e[13],p=e[14],u=e[15],b=d*p*l-_*f*l+_*c*m-a*p*m-d*c*u+a*f*u,x=g*f*l-h*p*l-g*c*m+o*p*m+h*c*u-o*f*u,L=h*_*l-g*d*l+g*a*m-o*_*m-h*a*u+o*d*u,A=g*d*c-h*_*c-g*a*f+o*_*f+h*a*p-o*d*p,R=t*b+n*x+s*L+r*A;if(R===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const w=1/R;return e[0]=b*w,e[1]=(_*f*r-d*p*r-_*s*m+n*p*m+d*s*u-n*f*u)*w,e[2]=(a*p*r-_*c*r+_*s*l-n*p*l-a*s*u+n*c*u)*w,e[3]=(d*c*r-a*f*r-d*s*l+n*f*l+a*s*m-n*c*m)*w,e[4]=x*w,e[5]=(h*p*r-g*f*r+g*s*m-t*p*m-h*s*u+t*f*u)*w,e[6]=(g*c*r-o*p*r-g*s*l+t*p*l+o*s*u-t*c*u)*w,e[7]=(o*f*r-h*c*r+h*s*l-t*f*l-o*s*m+t*c*m)*w,e[8]=L*w,e[9]=(g*d*r-h*_*r-g*n*m+t*_*m+h*n*u-t*d*u)*w,e[10]=(o*_*r-g*a*r+g*n*l-t*_*l-o*n*u+t*a*u)*w,e[11]=(h*a*r-o*d*r-h*n*l+t*d*l+o*n*m-t*a*m)*w,e[12]=A*w,e[13]=(h*_*s-g*d*s+g*n*f-t*_*f-h*n*p+t*d*p)*w,e[14]=(g*a*s-o*_*s-g*n*c+t*_*c+o*n*p-t*a*p)*w,e[15]=(o*d*s-h*a*s+h*n*c-t*d*c-o*n*f+t*a*f)*w,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,c=e.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,h=o+o,d=a+a,f=r*l,m=r*h,g=r*d,_=o*h,p=o*d,u=a*d,b=c*l,x=c*h,L=c*d,A=n.x,R=n.y,w=n.z;return s[0]=(1-(_+u))*A,s[1]=(m+L)*A,s[2]=(g-x)*A,s[3]=0,s[4]=(m-L)*R,s[5]=(1-(f+u))*R,s[6]=(p+b)*R,s[7]=0,s[8]=(g+x)*w,s[9]=(p-b)*w,s[10]=(1-(f+_))*w,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;let r=li.set(s[0],s[1],s[2]).length();const o=li.set(s[4],s[5],s[6]).length(),a=li.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],nn.copy(this);const l=1/r,h=1/o,d=1/a;return nn.elements[0]*=l,nn.elements[1]*=l,nn.elements[2]*=l,nn.elements[4]*=h,nn.elements[5]*=h,nn.elements[6]*=h,nn.elements[8]*=d,nn.elements[9]*=d,nn.elements[10]*=d,t.setFromRotationMatrix(nn),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,s,r,o,a=xn){const c=this.elements,l=2*r/(t-e),h=2*r/(n-s),d=(t+e)/(t-e),f=(n+s)/(n-s);let m,g;if(a===xn)m=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===tr)m=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=xn){const c=this.elements,l=1/(t-e),h=1/(n-s),d=1/(o-r),f=(t+e)*l,m=(n+s)*h;let g,_;if(a===xn)g=(o+r)*d,_=-2*d;else if(a===tr)g=r*d,_=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-m,c[2]=0,c[6]=0,c[10]=_,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const li=new k,nn=new vt,cd=new k(0,0,0),ld=new k(1,1,1),En=new k,gs=new k,Gt=new k,To=new vt,wo=new Yn;class hr{constructor(e=0,t=0,n=0,s=hr.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],d=s[2],f=s[6],m=s[10];switch(t){case"XYZ":this._y=Math.asin(Nt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Nt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,m),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Nt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,m),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Nt(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,m),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(Nt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,m));break;case"XZY":this._z=Math.asin(-Nt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return To.makeRotationFromQuaternion(e),this.setFromRotationMatrix(To,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return wo.setFromEuler(this),this.setFromQuaternion(wo,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}hr.DEFAULT_ORDER="XYZ";class dl{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let hd=0;const Ao=new k,hi=new Yn,pn=new vt,_s=new k,zi=new k,ud=new k,dd=new Yn,Ro=new k(1,0,0),Co=new k(0,1,0),Lo=new k(0,0,1),fd={type:"added"},pd={type:"removed"};class Ut extends Zn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:hd++}),this.uuid=ts(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ut.DEFAULT_UP.clone();const e=new k,t=new hr,n=new Yn,s=new k(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new vt},normalMatrix:{value:new Je}}),this.matrix=new vt,this.matrixWorld=new vt,this.matrixAutoUpdate=Ut.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ut.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new dl,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return hi.setFromAxisAngle(e,t),this.quaternion.multiply(hi),this}rotateOnWorldAxis(e,t){return hi.setFromAxisAngle(e,t),this.quaternion.premultiply(hi),this}rotateX(e){return this.rotateOnAxis(Ro,e)}rotateY(e){return this.rotateOnAxis(Co,e)}rotateZ(e){return this.rotateOnAxis(Lo,e)}translateOnAxis(e,t){return Ao.copy(e).applyQuaternion(this.quaternion),this.position.add(Ao.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ro,e)}translateY(e){return this.translateOnAxis(Co,e)}translateZ(e){return this.translateOnAxis(Lo,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(pn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?_s.copy(e):_s.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),zi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?pn.lookAt(zi,_s,this.up):pn.lookAt(_s,zi,this.up),this.quaternion.setFromRotationMatrix(pn),s&&(pn.extractRotation(s.matrixWorld),hi.setFromRotationMatrix(pn),this.quaternion.premultiply(hi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.parent!==null&&e.parent.remove(e),e.parent=this,this.children.push(e),e.dispatchEvent(fd)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(pd)),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),pn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),pn.multiply(e.parent.matrixWorld)),e.applyMatrix4(pn),this.add(e),e.updateWorldMatrix(!1,!0),this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(zi,e,ud),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(zi,dd,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++){const r=t[n];(r.matrixWorldAutoUpdate===!0||e===!0)&&r.updateMatrixWorld(e)}}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++){const a=s[r];a.matrixWorldAutoUpdate===!0&&a.updateWorldMatrix(!1,!0)}}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const d=c[l];r(e.shapes,d)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){const a=o(e.geometries),c=o(e.materials),l=o(e.textures),h=o(e.images),d=o(e.shapes),f=o(e.skeletons),m=o(e.animations),g=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),f.length>0&&(n.skeletons=f),m.length>0&&(n.animations=m),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){const c=[];for(const l in a){const h=a[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}}Ut.DEFAULT_UP=new k(0,1,0);Ut.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ut.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const sn=new k,mn=new k,Pr=new k,gn=new k,ui=new k,di=new k,Po=new k,Dr=new k,Nr=new k,Ur=new k;let vs=!1;class Zt{constructor(e=new k,t=new k,n=new k){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),sn.subVectors(e,t),s.cross(sn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){sn.subVectors(s,t),mn.subVectors(n,t),Pr.subVectors(e,t);const o=sn.dot(sn),a=sn.dot(mn),c=sn.dot(Pr),l=mn.dot(mn),h=mn.dot(Pr),d=o*l-a*a;if(d===0)return r.set(0,0,0),null;const f=1/d,m=(l*c-a*h)*f,g=(o*h-a*c)*f;return r.set(1-m-g,g,m)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,gn)===null?!1:gn.x>=0&&gn.y>=0&&gn.x+gn.y<=1}static getUV(e,t,n,s,r,o,a,c){return vs===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),vs=!0),this.getInterpolation(e,t,n,s,r,o,a,c)}static getInterpolation(e,t,n,s,r,o,a,c){return this.getBarycoord(e,t,n,s,gn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,gn.x),c.addScaledVector(o,gn.y),c.addScaledVector(a,gn.z),c)}static isFrontFacing(e,t,n,s){return sn.subVectors(n,t),mn.subVectors(e,t),sn.cross(mn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return sn.subVectors(this.c,this.b),mn.subVectors(this.a,this.b),sn.cross(mn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Zt.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Zt.getBarycoord(e,this.a,this.b,this.c,t)}getUV(e,t,n,s,r){return vs===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),vs=!0),Zt.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}getInterpolation(e,t,n,s,r){return Zt.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return Zt.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Zt.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let o,a;ui.subVectors(s,n),di.subVectors(r,n),Dr.subVectors(e,n);const c=ui.dot(Dr),l=di.dot(Dr);if(c<=0&&l<=0)return t.copy(n);Nr.subVectors(e,s);const h=ui.dot(Nr),d=di.dot(Nr);if(h>=0&&d<=h)return t.copy(s);const f=c*d-h*l;if(f<=0&&c>=0&&h<=0)return o=c/(c-h),t.copy(n).addScaledVector(ui,o);Ur.subVectors(e,r);const m=ui.dot(Ur),g=di.dot(Ur);if(g>=0&&m<=g)return t.copy(r);const _=m*l-c*g;if(_<=0&&l>=0&&g<=0)return a=l/(l-g),t.copy(n).addScaledVector(di,a);const p=h*g-m*d;if(p<=0&&d-h>=0&&m-g>=0)return Po.subVectors(r,s),a=(d-h)/(d-h+(m-g)),t.copy(s).addScaledVector(Po,a);const u=1/(p+_+f);return o=_*u,a=f*u,t.copy(n).addScaledVector(ui,o).addScaledVector(di,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const fl={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Tn={h:0,s:0,l:0},xs={h:0,s:0,l:0};function Ir(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class et{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=bt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,at.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=at.workingColorSpace){return this.r=e,this.g=t,this.b=n,at.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=at.workingColorSpace){if(e=Qu(e,1),t=Nt(t,0,1),n=Nt(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=Ir(o,r,e+1/3),this.g=Ir(o,r,e),this.b=Ir(o,r,e-1/3)}return at.toWorkingColorSpace(this,s),this}setStyle(e,t=bt){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=bt){const n=fl[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=wi(e.r),this.g=wi(e.g),this.b=wi(e.b),this}copyLinearToSRGB(e){return this.r=br(e.r),this.g=br(e.g),this.b=br(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=bt){return at.fromWorkingColorSpace(At.copy(this),e),Math.round(Nt(At.r*255,0,255))*65536+Math.round(Nt(At.g*255,0,255))*256+Math.round(Nt(At.b*255,0,255))}getHexString(e=bt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=at.workingColorSpace){at.fromWorkingColorSpace(At.copy(this),t);const n=At.r,s=At.g,r=At.b,o=Math.max(n,s,r),a=Math.min(n,s,r);let c,l;const h=(a+o)/2;if(a===o)c=0,l=0;else{const d=o-a;switch(l=h<=.5?d/(o+a):d/(2-o-a),o){case n:c=(s-r)/d+(s<r?6:0);break;case s:c=(r-n)/d+2;break;case r:c=(n-s)/d+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=at.workingColorSpace){return at.fromWorkingColorSpace(At.copy(this),t),e.r=At.r,e.g=At.g,e.b=At.b,e}getStyle(e=bt){at.fromWorkingColorSpace(At.copy(this),e);const t=At.r,n=At.g,s=At.b;return e!==bt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Tn),this.setHSL(Tn.h+e,Tn.s+t,Tn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Tn),e.getHSL(xs);const n=Mr(Tn.h,xs.h,t),s=Mr(Tn.s,xs.s,t),r=Mr(Tn.l,xs.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const At=new et;et.NAMES=fl;let md=0;class Pi extends Zn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:md++}),this.uuid=ts(),this.name="",this.type="Material",this.blending=Ti,this.side=Nn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=na,this.blendDst=ia,this.blendEquation=Hn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new et(0,0,0),this.blendAlpha=0,this.depthFunc=Zs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=_o,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=si,this.stencilZFail=si,this.stencilZPass=si,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ti&&(n.blending=this.blending),this.side!==Nn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==na&&(n.blendSrc=this.blendSrc),this.blendDst!==ia&&(n.blendDst=this.blendDst),this.blendEquation!==Hn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Zs&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==_o&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==si&&(n.stencilFail=this.stencilFail),this.stencilZFail!==si&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==si&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const o=[];for(const a in r){const c=r[a];delete c.metadata,o.push(c)}return o}if(t){const r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class ir extends Pi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new et(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=Zc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const pt=new k,ys=new qe;class jt{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=vo,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=Rn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ys.fromBufferAttribute(this,t),ys.applyMatrix3(e),this.setXY(t,ys.x,ys.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)pt.fromBufferAttribute(this,t),pt.applyMatrix3(e),this.setXYZ(t,pt.x,pt.y,pt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)pt.fromBufferAttribute(this,t),pt.applyMatrix4(e),this.setXYZ(t,pt.x,pt.y,pt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)pt.fromBufferAttribute(this,t),pt.applyNormalMatrix(e),this.setXYZ(t,pt.x,pt.y,pt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)pt.fromBufferAttribute(this,t),pt.transformDirection(e),this.setXYZ(t,pt.x,pt.y,pt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Oi(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Ft(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Oi(t,this.array)),t}setX(e,t){return this.normalized&&(t=Ft(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Oi(t,this.array)),t}setY(e,t){return this.normalized&&(t=Ft(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Oi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Ft(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Oi(t,this.array)),t}setW(e,t){return this.normalized&&(t=Ft(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Ft(t,this.array),n=Ft(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=Ft(t,this.array),n=Ft(n,this.array),s=Ft(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=Ft(t,this.array),n=Ft(n,this.array),s=Ft(s,this.array),r=Ft(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==vo&&(e.usage=this.usage),e}}class pl extends jt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class ml extends jt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class It extends jt{constructor(e,t,n){super(new Float32Array(e),t,n)}}let gd=0;const Yt=new vt,Fr=new Ut,fi=new k,Vt=new ns,Hi=new ns,St=new k;class Bt extends Zn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:gd++}),this.uuid=ts(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(cl(e)?ml:pl)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Je().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Yt.makeRotationFromQuaternion(e),this.applyMatrix4(Yt),this}rotateX(e){return Yt.makeRotationX(e),this.applyMatrix4(Yt),this}rotateY(e){return Yt.makeRotationY(e),this.applyMatrix4(Yt),this}rotateZ(e){return Yt.makeRotationZ(e),this.applyMatrix4(Yt),this}translate(e,t,n){return Yt.makeTranslation(e,t,n),this.applyMatrix4(Yt),this}scale(e,t,n){return Yt.makeScale(e,t,n),this.applyMatrix4(Yt),this}lookAt(e){return Fr.lookAt(e),Fr.updateMatrix(),this.applyMatrix4(Fr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(fi).negate(),this.translate(fi.x,fi.y,fi.z),this}setFromPoints(e){const t=[];for(let n=0,s=e.length;n<s;n++){const r=e[n];t.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new It(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ns);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];Vt.setFromBufferAttribute(r),this.morphTargetsRelative?(St.addVectors(this.boundingBox.min,Vt.min),this.boundingBox.expandByPoint(St),St.addVectors(this.boundingBox.max,Vt.max),this.boundingBox.expandByPoint(St)):(this.boundingBox.expandByPoint(Vt.min),this.boundingBox.expandByPoint(Vt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new is);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new k,1/0);return}if(e){const n=this.boundingSphere.center;if(Vt.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){const a=t[r];Hi.setFromBufferAttribute(a),this.morphTargetsRelative?(St.addVectors(Vt.min,Hi.min),Vt.expandByPoint(St),St.addVectors(Vt.max,Hi.max),Vt.expandByPoint(St)):(Vt.expandByPoint(Hi.min),Vt.expandByPoint(Hi.max))}Vt.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)St.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(St));if(t)for(let r=0,o=t.length;r<o;r++){const a=t[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)St.fromBufferAttribute(a,l),c&&(fi.fromBufferAttribute(e,l),St.add(fi)),s=Math.max(s,n.distanceToSquared(St))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.array,s=t.position.array,r=t.normal.array,o=t.uv.array,a=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new jt(new Float32Array(4*a),4));const c=this.getAttribute("tangent").array,l=[],h=[];for(let S=0;S<a;S++)l[S]=new k,h[S]=new k;const d=new k,f=new k,m=new k,g=new qe,_=new qe,p=new qe,u=new k,b=new k;function x(S,F,U){d.fromArray(s,S*3),f.fromArray(s,F*3),m.fromArray(s,U*3),g.fromArray(o,S*2),_.fromArray(o,F*2),p.fromArray(o,U*2),f.sub(d),m.sub(d),_.sub(g),p.sub(g);const $=1/(_.x*p.y-p.x*_.y);isFinite($)&&(u.copy(f).multiplyScalar(p.y).addScaledVector(m,-_.y).multiplyScalar($),b.copy(m).multiplyScalar(_.x).addScaledVector(f,-p.x).multiplyScalar($),l[S].add(u),l[F].add(u),l[U].add(u),h[S].add(b),h[F].add(b),h[U].add(b))}let L=this.groups;L.length===0&&(L=[{start:0,count:n.length}]);for(let S=0,F=L.length;S<F;++S){const U=L[S],$=U.start,D=U.count;for(let B=$,j=$+D;B<j;B+=3)x(n[B+0],n[B+1],n[B+2])}const A=new k,R=new k,w=new k,I=new k;function y(S){w.fromArray(r,S*3),I.copy(w);const F=l[S];A.copy(F),A.sub(w.multiplyScalar(w.dot(F))).normalize(),R.crossVectors(I,F);const $=R.dot(h[S])<0?-1:1;c[S*4]=A.x,c[S*4+1]=A.y,c[S*4+2]=A.z,c[S*4+3]=$}for(let S=0,F=L.length;S<F;++S){const U=L[S],$=U.start,D=U.count;for(let B=$,j=$+D;B<j;B+=3)y(n[B+0]),y(n[B+1]),y(n[B+2])}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new jt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,m=n.count;f<m;f++)n.setXYZ(f,0,0,0);const s=new k,r=new k,o=new k,a=new k,c=new k,l=new k,h=new k,d=new k;if(e)for(let f=0,m=e.count;f<m;f+=3){const g=e.getX(f+0),_=e.getX(f+1),p=e.getX(f+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,_),o.fromBufferAttribute(t,p),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),a.fromBufferAttribute(n,g),c.fromBufferAttribute(n,_),l.fromBufferAttribute(n,p),a.add(h),c.add(h),l.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(p,l.x,l.y,l.z)}else for(let f=0,m=t.count;f<m;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)St.fromBufferAttribute(e,t),St.normalize(),e.setXYZ(t,St.x,St.y,St.z)}toNonIndexed(){function e(a,c){const l=a.array,h=a.itemSize,d=a.normalized,f=new l.constructor(c.length*h);let m=0,g=0;for(let _=0,p=c.length;_<p;_++){a.isInterleavedBufferAttribute?m=c[_]*a.data.stride+a.offset:m=c[_]*h;for(let u=0;u<h;u++)f[g++]=l[m++]}return new jt(f,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Bt,n=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=e(c,n);t.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let h=0,d=l.length;h<d;h++){const f=l[h],m=e(f,n);c.push(m)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const c in n){const l=n[c];e.data.attributes[c]=l.toJSON(e.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let d=0,f=l.length;d<f;d++){const m=l[d];h.push(m.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const s=e.attributes;for(const l in s){const h=s[l];this.setAttribute(l,h.clone(t))}const r=e.morphAttributes;for(const l in r){const h=[],d=r[l];for(let f=0,m=d.length;f<m;f++)h.push(d[f].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;const o=e.groups;for(let l=0,h=o.length;l<h;l++){const d=o[l];this.addGroup(d.start,d.count,d.materialIndex)}const a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Do=new vt,kn=new lr,Ms=new is,No=new k,pi=new k,mi=new k,gi=new k,Or=new k,Ss=new k,bs=new qe,Es=new qe,Ts=new qe,Uo=new k,Io=new k,Fo=new k,ws=new k,As=new k;class un extends Ut{constructor(e=new Bt,t=new ir){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);const a=this.morphTargetInfluences;if(r&&a){Ss.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const h=a[c],d=r[c];h!==0&&(Or.fromBufferAttribute(d,e),o?Ss.addScaledVector(Or,h):Ss.addScaledVector(Or.sub(t),h))}t.add(Ss)}return t}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ms.copy(n.boundingSphere),Ms.applyMatrix4(r),kn.copy(e.ray).recast(e.near),!(Ms.containsPoint(kn.origin)===!1&&(kn.intersectSphere(Ms,No)===null||kn.origin.distanceToSquared(No)>(e.far-e.near)**2))&&(Do.copy(r).invert(),kn.copy(e.ray).applyMatrix4(Do),!(n.boundingBox!==null&&kn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,kn)))}_computeIntersections(e,t,n){let s;const r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,f=r.groups,m=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,_=f.length;g<_;g++){const p=f[g],u=o[p.materialIndex],b=Math.max(p.start,m.start),x=Math.min(a.count,Math.min(p.start+p.count,m.start+m.count));for(let L=b,A=x;L<A;L+=3){const R=a.getX(L),w=a.getX(L+1),I=a.getX(L+2);s=Rs(this,u,e,n,l,h,d,R,w,I),s&&(s.faceIndex=Math.floor(L/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const g=Math.max(0,m.start),_=Math.min(a.count,m.start+m.count);for(let p=g,u=_;p<u;p+=3){const b=a.getX(p),x=a.getX(p+1),L=a.getX(p+2);s=Rs(this,o,e,n,l,h,d,b,x,L),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,_=f.length;g<_;g++){const p=f[g],u=o[p.materialIndex],b=Math.max(p.start,m.start),x=Math.min(c.count,Math.min(p.start+p.count,m.start+m.count));for(let L=b,A=x;L<A;L+=3){const R=L,w=L+1,I=L+2;s=Rs(this,u,e,n,l,h,d,R,w,I),s&&(s.faceIndex=Math.floor(L/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const g=Math.max(0,m.start),_=Math.min(c.count,m.start+m.count);for(let p=g,u=_;p<u;p+=3){const b=p,x=p+1,L=p+2;s=Rs(this,o,e,n,l,h,d,b,x,L),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}}function _d(i,e,t,n,s,r,o,a){let c;if(e.side===kt?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,e.side===Nn,a),c===null)return null;As.copy(a),As.applyMatrix4(i.matrixWorld);const l=t.ray.origin.distanceTo(As);return l<t.near||l>t.far?null:{distance:l,point:As.clone(),object:i}}function Rs(i,e,t,n,s,r,o,a,c,l){i.getVertexPosition(a,pi),i.getVertexPosition(c,mi),i.getVertexPosition(l,gi);const h=_d(i,e,t,n,pi,mi,gi,ws);if(h){s&&(bs.fromBufferAttribute(s,a),Es.fromBufferAttribute(s,c),Ts.fromBufferAttribute(s,l),h.uv=Zt.getInterpolation(ws,pi,mi,gi,bs,Es,Ts,new qe)),r&&(bs.fromBufferAttribute(r,a),Es.fromBufferAttribute(r,c),Ts.fromBufferAttribute(r,l),h.uv1=Zt.getInterpolation(ws,pi,mi,gi,bs,Es,Ts,new qe),h.uv2=h.uv1),o&&(Uo.fromBufferAttribute(o,a),Io.fromBufferAttribute(o,c),Fo.fromBufferAttribute(o,l),h.normal=Zt.getInterpolation(ws,pi,mi,gi,Uo,Io,Fo,new k),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a,b:c,c:l,normal:new k,materialIndex:0};Zt.getNormal(pi,mi,gi,d.normal),h.face=d}return h}class Di extends Bt{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const c=[],l=[],h=[],d=[];let f=0,m=0;g("z","y","x",-1,-1,n,t,e,o,r,0),g("z","y","x",1,-1,n,t,-e,o,r,1),g("x","z","y",1,1,e,n,t,s,o,2),g("x","z","y",1,-1,e,n,-t,s,o,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new It(l,3)),this.setAttribute("normal",new It(h,3)),this.setAttribute("uv",new It(d,2));function g(_,p,u,b,x,L,A,R,w,I,y){const S=L/w,F=A/I,U=L/2,$=A/2,D=R/2,B=w+1,j=I+1;let Q=0,K=0;const Y=new k;for(let J=0;J<j;J++){const ee=J*F-$;for(let ue=0;ue<B;ue++){const X=ue*S-U;Y[_]=X*b,Y[p]=ee*x,Y[u]=D,l.push(Y.x,Y.y,Y.z),Y[_]=0,Y[p]=0,Y[u]=R>0?1:-1,h.push(Y.x,Y.y,Y.z),d.push(ue/w),d.push(1-J/I),Q+=1}}for(let J=0;J<I;J++)for(let ee=0;ee<w;ee++){const ue=f+ee+B*J,X=f+ee+B*(J+1),q=f+(ee+1)+B*(J+1),fe=f+(ee+1)+B*J;c.push(ue,X,fe),c.push(X,q,fe),K+=6}a.addGroup(m,K,y),m+=K,f+=Q}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Di(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function Li(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Lt(i){const e={};for(let t=0;t<i.length;t++){const n=Li(i[t]);for(const s in n)e[s]=n[s]}return e}function vd(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function gl(i){return i.getRenderTarget()===null?i.outputColorSpace:at.workingColorSpace}const xd={clone:Li,merge:Lt};var yd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Md=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Kn extends Pi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=yd,this.fragmentShader=Md,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Li(e.uniforms),this.uniformsGroups=vd(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class _l extends Ut{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new vt,this.projectionMatrix=new vt,this.projectionMatrixInverse=new vt,this.coordinateSystem=xn}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}class Jt extends _l{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=la*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan($i*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return la*2*Math.atan(Math.tan($i*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan($i*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}const a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const _i=-90,vi=1;class Sd extends Ut{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Jt(_i,vi,e,t);s.layers=this.layers,this.add(s);const r=new Jt(_i,vi,e,t);r.layers=this.layers,this.add(r);const o=new Jt(_i,vi,e,t);o.layers=this.layers,this.add(o);const a=new Jt(_i,vi,e,t);a.layers=this.layers,this.add(a);const c=new Jt(_i,vi,e,t);c.layers=this.layers,this.add(c);const l=new Jt(_i,vi,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,c]=t;for(const l of t)this.remove(l);if(e===xn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===tr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,c,l,h]=this.children,d=e.getRenderTarget(),f=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,a),e.setRenderTarget(n,3,s),e.render(t,c),e.setRenderTarget(n,4,s),e.render(t,l),n.texture.generateMipmaps=_,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(d,f,m),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class vl extends Wt{constructor(e,t,n,s,r,o,a,c,l,h){e=e!==void 0?e:[],t=t!==void 0?t:Ai,super(e,t,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class bd extends qn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];t.encoding!==void 0&&(qi("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),t.colorSpace=t.encoding===Xn?bt:Qt),this.texture=new vl(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:Kt}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Di(5,5,5),r=new Kn({name:"CubemapFromEquirect",uniforms:Li(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:kt,blending:Cn});r.uniforms.tEquirect.value=t;const o=new un(s,r),a=t.minFilter;return t.minFilter===Ji&&(t.minFilter=Kt),new Sd(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t,n,s){const r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}}const kr=new k,Ed=new k,Td=new Je;class wn{constructor(e=new k(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=kr.subVectors(n,t).cross(Ed.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(kr),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Td.getNormalMatrix(e),s=this.coplanarPoint(kr).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Bn=new is,Cs=new k;class xl{constructor(e=new wn,t=new wn,n=new wn,s=new wn,r=new wn,o=new wn){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){const a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=xn){const n=this.planes,s=e.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],h=s[5],d=s[6],f=s[7],m=s[8],g=s[9],_=s[10],p=s[11],u=s[12],b=s[13],x=s[14],L=s[15];if(n[0].setComponents(c-r,f-l,p-m,L-u).normalize(),n[1].setComponents(c+r,f+l,p+m,L+u).normalize(),n[2].setComponents(c+o,f+h,p+g,L+b).normalize(),n[3].setComponents(c-o,f-h,p-g,L-b).normalize(),n[4].setComponents(c-a,f-d,p-_,L-x).normalize(),t===xn)n[5].setComponents(c+a,f+d,p+_,L+x).normalize();else if(t===tr)n[5].setComponents(a,d,_,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Bn.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Bn.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Bn)}intersectsSprite(e){return Bn.center.set(0,0,0),Bn.radius=.7071067811865476,Bn.applyMatrix4(e.matrixWorld),this.intersectsSphere(Bn)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(Cs.x=s.normal.x>0?e.max.x:e.min.x,Cs.y=s.normal.y>0?e.max.y:e.min.y,Cs.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Cs)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function yl(){let i=null,e=!1,t=null,n=null;function s(r,o){t(r,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function wd(i,e){const t=e.isWebGL2,n=new WeakMap;function s(l,h){const d=l.array,f=l.usage,m=d.byteLength,g=i.createBuffer();i.bindBuffer(h,g),i.bufferData(h,d,f),l.onUploadCallback();let _;if(d instanceof Float32Array)_=i.FLOAT;else if(d instanceof Uint16Array)if(l.isFloat16BufferAttribute)if(t)_=i.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else _=i.UNSIGNED_SHORT;else if(d instanceof Int16Array)_=i.SHORT;else if(d instanceof Uint32Array)_=i.UNSIGNED_INT;else if(d instanceof Int32Array)_=i.INT;else if(d instanceof Int8Array)_=i.BYTE;else if(d instanceof Uint8Array)_=i.UNSIGNED_BYTE;else if(d instanceof Uint8ClampedArray)_=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+d);return{buffer:g,type:_,bytesPerElement:d.BYTES_PER_ELEMENT,version:l.version,size:m}}function r(l,h,d){const f=h.array,m=h._updateRange,g=h.updateRanges;if(i.bindBuffer(d,l),m.count===-1&&g.length===0&&i.bufferSubData(d,0,f),g.length!==0){for(let _=0,p=g.length;_<p;_++){const u=g[_];t?i.bufferSubData(d,u.start*f.BYTES_PER_ELEMENT,f,u.start,u.count):i.bufferSubData(d,u.start*f.BYTES_PER_ELEMENT,f.subarray(u.start,u.start+u.count))}h.clearUpdateRanges()}m.count!==-1&&(t?i.bufferSubData(d,m.offset*f.BYTES_PER_ELEMENT,f,m.offset,m.count):i.bufferSubData(d,m.offset*f.BYTES_PER_ELEMENT,f.subarray(m.offset,m.offset+m.count)),m.count=-1),h.onUploadCallback()}function o(l){return l.isInterleavedBufferAttribute&&(l=l.data),n.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const h=n.get(l);h&&(i.deleteBuffer(h.buffer),n.delete(l))}function c(l,h){if(l.isGLBufferAttribute){const f=n.get(l);(!f||f.version<l.version)&&n.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}l.isInterleavedBufferAttribute&&(l=l.data);const d=n.get(l);if(d===void 0)n.set(l,s(l,h));else if(d.version<l.version){if(d.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(d.buffer,l,h),d.version=l.version}}return{get:o,remove:a,update:c}}class Ma extends Bt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,o=t/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,d=e/a,f=t/c,m=[],g=[],_=[],p=[];for(let u=0;u<h;u++){const b=u*f-o;for(let x=0;x<l;x++){const L=x*d-r;g.push(L,-b,0),_.push(0,0,1),p.push(x/a),p.push(1-u/c)}}for(let u=0;u<c;u++)for(let b=0;b<a;b++){const x=b+l*u,L=b+l*(u+1),A=b+1+l*(u+1),R=b+1+l*u;m.push(x,L,R),m.push(L,A,R)}this.setIndex(m),this.setAttribute("position",new It(g,3)),this.setAttribute("normal",new It(_,3)),this.setAttribute("uv",new It(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ma(e.width,e.height,e.widthSegments,e.heightSegments)}}var Ad=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Rd=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Cd=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Ld=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Pd=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,Dd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Nd=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Ud=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Id=`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Fd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,Od=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,kd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Bd=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,zd=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Hd=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Gd=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#pragma unroll_loop_start
	for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
		plane = clippingPlanes[ i ];
		if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
	}
	#pragma unroll_loop_end
	#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
		bool clipped = true;
		#pragma unroll_loop_start
		for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
		}
		#pragma unroll_loop_end
		if ( clipped ) discard;
	#endif
#endif`,Vd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Wd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,jd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Xd=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,$d=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,qd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,Yd=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,Kd=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Zd=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Jd=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Qd=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ef=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,tf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,nf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,sf="gl_FragColor = linearToOutputTexel( gl_FragColor );",rf=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,af=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,of=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,cf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,lf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,hf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,uf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,df=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,ff=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,pf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,mf=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,gf=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,_f=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,vf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,xf=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,yf=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Mf=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Sf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,bf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ef=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Tf=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,wf=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Af=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Rf=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Cf=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Lf=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Pf=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Df=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Nf=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,Uf=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,If=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ff=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Of=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,kf=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Bf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,zf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Hf=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Gf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,Vf=`#ifdef USE_MORPHTARGETS
	uniform float morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,Wf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,jf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Xf=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,$f=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,qf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Yf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Kf=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Zf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Jf=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Qf=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ep=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,tp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,np=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,ip=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,sp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,rp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ap=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,op=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,cp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,lp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
		vec3 lightToPosition = shadowCoord.xyz;
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );		dp += shadowBias;
		vec3 bd3D = normalize( lightToPosition );
		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
			return (
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
			) * ( 1.0 / 9.0 );
		#else
			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
		#endif
	}
#endif`,hp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,up=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,dp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,fp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,pp=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,mp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,gp=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,_p=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,vp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,xp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,yp=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 OptimizedCineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color *= toneMappingExposure;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	return color;
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Mp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Sp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
		vec3 refractedRayExit = position + transmissionRay;
		vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
		vec2 refractionCoords = ndcPos.xy / ndcPos.w;
		refractionCoords += 1.0;
		refractionCoords /= 2.0;
		vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
		vec3 transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,bp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ep=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Tp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,wp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Ap=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Rp=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Lp=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Pp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Dp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Np=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Up=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,Ip=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Fp=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Op=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,kp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Bp=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,zp=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Hp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Gp=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Vp=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Wp=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,jp=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Xp=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$p=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,qp=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Yp=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Kp=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zp=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Jp=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qp=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,em=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,tm=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,nm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,im=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,sm=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,rm=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,am=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,$e={alphahash_fragment:Ad,alphahash_pars_fragment:Rd,alphamap_fragment:Cd,alphamap_pars_fragment:Ld,alphatest_fragment:Pd,alphatest_pars_fragment:Dd,aomap_fragment:Nd,aomap_pars_fragment:Ud,batching_pars_vertex:Id,batching_vertex:Fd,begin_vertex:Od,beginnormal_vertex:kd,bsdfs:Bd,iridescence_fragment:zd,bumpmap_pars_fragment:Hd,clipping_planes_fragment:Gd,clipping_planes_pars_fragment:Vd,clipping_planes_pars_vertex:Wd,clipping_planes_vertex:jd,color_fragment:Xd,color_pars_fragment:$d,color_pars_vertex:qd,color_vertex:Yd,common:Kd,cube_uv_reflection_fragment:Zd,defaultnormal_vertex:Jd,displacementmap_pars_vertex:Qd,displacementmap_vertex:ef,emissivemap_fragment:tf,emissivemap_pars_fragment:nf,colorspace_fragment:sf,colorspace_pars_fragment:rf,envmap_fragment:af,envmap_common_pars_fragment:of,envmap_pars_fragment:cf,envmap_pars_vertex:lf,envmap_physical_pars_fragment:Mf,envmap_vertex:hf,fog_vertex:uf,fog_pars_vertex:df,fog_fragment:ff,fog_pars_fragment:pf,gradientmap_pars_fragment:mf,lightmap_fragment:gf,lightmap_pars_fragment:_f,lights_lambert_fragment:vf,lights_lambert_pars_fragment:xf,lights_pars_begin:yf,lights_toon_fragment:Sf,lights_toon_pars_fragment:bf,lights_phong_fragment:Ef,lights_phong_pars_fragment:Tf,lights_physical_fragment:wf,lights_physical_pars_fragment:Af,lights_fragment_begin:Rf,lights_fragment_maps:Cf,lights_fragment_end:Lf,logdepthbuf_fragment:Pf,logdepthbuf_pars_fragment:Df,logdepthbuf_pars_vertex:Nf,logdepthbuf_vertex:Uf,map_fragment:If,map_pars_fragment:Ff,map_particle_fragment:Of,map_particle_pars_fragment:kf,metalnessmap_fragment:Bf,metalnessmap_pars_fragment:zf,morphcolor_vertex:Hf,morphnormal_vertex:Gf,morphtarget_pars_vertex:Vf,morphtarget_vertex:Wf,normal_fragment_begin:jf,normal_fragment_maps:Xf,normal_pars_fragment:$f,normal_pars_vertex:qf,normal_vertex:Yf,normalmap_pars_fragment:Kf,clearcoat_normal_fragment_begin:Zf,clearcoat_normal_fragment_maps:Jf,clearcoat_pars_fragment:Qf,iridescence_pars_fragment:ep,opaque_fragment:tp,packing:np,premultiplied_alpha_fragment:ip,project_vertex:sp,dithering_fragment:rp,dithering_pars_fragment:ap,roughnessmap_fragment:op,roughnessmap_pars_fragment:cp,shadowmap_pars_fragment:lp,shadowmap_pars_vertex:hp,shadowmap_vertex:up,shadowmask_pars_fragment:dp,skinbase_vertex:fp,skinning_pars_vertex:pp,skinning_vertex:mp,skinnormal_vertex:gp,specularmap_fragment:_p,specularmap_pars_fragment:vp,tonemapping_fragment:xp,tonemapping_pars_fragment:yp,transmission_fragment:Mp,transmission_pars_fragment:Sp,uv_pars_fragment:bp,uv_pars_vertex:Ep,uv_vertex:Tp,worldpos_vertex:wp,background_vert:Ap,background_frag:Rp,backgroundCube_vert:Cp,backgroundCube_frag:Lp,cube_vert:Pp,cube_frag:Dp,depth_vert:Np,depth_frag:Up,distanceRGBA_vert:Ip,distanceRGBA_frag:Fp,equirect_vert:Op,equirect_frag:kp,linedashed_vert:Bp,linedashed_frag:zp,meshbasic_vert:Hp,meshbasic_frag:Gp,meshlambert_vert:Vp,meshlambert_frag:Wp,meshmatcap_vert:jp,meshmatcap_frag:Xp,meshnormal_vert:$p,meshnormal_frag:qp,meshphong_vert:Yp,meshphong_frag:Kp,meshphysical_vert:Zp,meshphysical_frag:Jp,meshtoon_vert:Qp,meshtoon_frag:em,points_vert:tm,points_frag:nm,shadow_vert:im,shadow_frag:sm,sprite_vert:rm,sprite_frag:am},le={common:{diffuse:{value:new et(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Je},alphaMap:{value:null},alphaMapTransform:{value:new Je},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Je}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Je}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Je}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Je},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Je},normalScale:{value:new qe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Je},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Je}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Je}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Je}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new et(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new et(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Je},alphaTest:{value:0},uvTransform:{value:new Je}},sprite:{diffuse:{value:new et(16777215)},opacity:{value:1},center:{value:new qe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Je},alphaMap:{value:null},alphaMapTransform:{value:new Je},alphaTest:{value:0}}},hn={basic:{uniforms:Lt([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.fog]),vertexShader:$e.meshbasic_vert,fragmentShader:$e.meshbasic_frag},lambert:{uniforms:Lt([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.fog,le.lights,{emissive:{value:new et(0)}}]),vertexShader:$e.meshlambert_vert,fragmentShader:$e.meshlambert_frag},phong:{uniforms:Lt([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.fog,le.lights,{emissive:{value:new et(0)},specular:{value:new et(1118481)},shininess:{value:30}}]),vertexShader:$e.meshphong_vert,fragmentShader:$e.meshphong_frag},standard:{uniforms:Lt([le.common,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.roughnessmap,le.metalnessmap,le.fog,le.lights,{emissive:{value:new et(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:$e.meshphysical_vert,fragmentShader:$e.meshphysical_frag},toon:{uniforms:Lt([le.common,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.gradientmap,le.fog,le.lights,{emissive:{value:new et(0)}}]),vertexShader:$e.meshtoon_vert,fragmentShader:$e.meshtoon_frag},matcap:{uniforms:Lt([le.common,le.bumpmap,le.normalmap,le.displacementmap,le.fog,{matcap:{value:null}}]),vertexShader:$e.meshmatcap_vert,fragmentShader:$e.meshmatcap_frag},points:{uniforms:Lt([le.points,le.fog]),vertexShader:$e.points_vert,fragmentShader:$e.points_frag},dashed:{uniforms:Lt([le.common,le.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:$e.linedashed_vert,fragmentShader:$e.linedashed_frag},depth:{uniforms:Lt([le.common,le.displacementmap]),vertexShader:$e.depth_vert,fragmentShader:$e.depth_frag},normal:{uniforms:Lt([le.common,le.bumpmap,le.normalmap,le.displacementmap,{opacity:{value:1}}]),vertexShader:$e.meshnormal_vert,fragmentShader:$e.meshnormal_frag},sprite:{uniforms:Lt([le.sprite,le.fog]),vertexShader:$e.sprite_vert,fragmentShader:$e.sprite_frag},background:{uniforms:{uvTransform:{value:new Je},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:$e.background_vert,fragmentShader:$e.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:$e.backgroundCube_vert,fragmentShader:$e.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:$e.cube_vert,fragmentShader:$e.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:$e.equirect_vert,fragmentShader:$e.equirect_frag},distanceRGBA:{uniforms:Lt([le.common,le.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:$e.distanceRGBA_vert,fragmentShader:$e.distanceRGBA_frag},shadow:{uniforms:Lt([le.lights,le.fog,{color:{value:new et(0)},opacity:{value:1}}]),vertexShader:$e.shadow_vert,fragmentShader:$e.shadow_frag}};hn.physical={uniforms:Lt([hn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Je},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Je},clearcoatNormalScale:{value:new qe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Je},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Je},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Je},sheen:{value:0},sheenColor:{value:new et(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Je},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Je},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Je},transmissionSamplerSize:{value:new qe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Je},attenuationDistance:{value:0},attenuationColor:{value:new et(0)},specularColor:{value:new et(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Je},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Je},anisotropyVector:{value:new qe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Je}}]),vertexShader:$e.meshphysical_vert,fragmentShader:$e.meshphysical_frag};const Ls={r:0,b:0,g:0};function om(i,e,t,n,s,r,o){const a=new et(0);let c=r===!0?0:1,l,h,d=null,f=0,m=null;function g(p,u){let b=!1,x=u.isScene===!0?u.background:null;x&&x.isTexture&&(x=(u.backgroundBlurriness>0?t:e).get(x)),x===null?_(a,c):x&&x.isColor&&(_(x,1),b=!0);const L=i.xr.getEnvironmentBlendMode();L==="additive"?n.buffers.color.setClear(0,0,0,1,o):L==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||b)&&i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil),x&&(x.isCubeTexture||x.mapping===or)?(h===void 0&&(h=new un(new Di(1,1,1),new Kn({name:"BackgroundCubeMaterial",uniforms:Li(hn.backgroundCube.uniforms),vertexShader:hn.backgroundCube.vertexShader,fragmentShader:hn.backgroundCube.fragmentShader,side:kt,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(A,R,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),h.material.uniforms.envMap.value=x,h.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=u.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=u.backgroundIntensity,h.material.toneMapped=at.getTransfer(x.colorSpace)!==ut,(d!==x||f!==x.version||m!==i.toneMapping)&&(h.material.needsUpdate=!0,d=x,f=x.version,m=i.toneMapping),h.layers.enableAll(),p.unshift(h,h.geometry,h.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new un(new Ma(2,2),new Kn({name:"BackgroundMaterial",uniforms:Li(hn.background.uniforms),vertexShader:hn.background.vertexShader,fragmentShader:hn.background.fragmentShader,side:Nn,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=u.backgroundIntensity,l.material.toneMapped=at.getTransfer(x.colorSpace)!==ut,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(d!==x||f!==x.version||m!==i.toneMapping)&&(l.material.needsUpdate=!0,d=x,f=x.version,m=i.toneMapping),l.layers.enableAll(),p.unshift(l,l.geometry,l.material,0,0,null))}function _(p,u){p.getRGB(Ls,gl(i)),n.buffers.color.setClear(Ls.r,Ls.g,Ls.b,u,o)}return{getClearColor:function(){return a},setClearColor:function(p,u=1){a.set(p),c=u,_(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(p){c=p,_(a,c)},render:g}}function cm(i,e,t,n){const s=i.getParameter(i.MAX_VERTEX_ATTRIBS),r=n.isWebGL2?null:e.get("OES_vertex_array_object"),o=n.isWebGL2||r!==null,a={},c=p(null);let l=c,h=!1;function d(D,B,j,Q,K){let Y=!1;if(o){const J=_(Q,j,B);l!==J&&(l=J,m(l.object)),Y=u(D,Q,j,K),Y&&b(D,Q,j,K)}else{const J=B.wireframe===!0;(l.geometry!==Q.id||l.program!==j.id||l.wireframe!==J)&&(l.geometry=Q.id,l.program=j.id,l.wireframe=J,Y=!0)}K!==null&&t.update(K,i.ELEMENT_ARRAY_BUFFER),(Y||h)&&(h=!1,I(D,B,j,Q),K!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(K).buffer))}function f(){return n.isWebGL2?i.createVertexArray():r.createVertexArrayOES()}function m(D){return n.isWebGL2?i.bindVertexArray(D):r.bindVertexArrayOES(D)}function g(D){return n.isWebGL2?i.deleteVertexArray(D):r.deleteVertexArrayOES(D)}function _(D,B,j){const Q=j.wireframe===!0;let K=a[D.id];K===void 0&&(K={},a[D.id]=K);let Y=K[B.id];Y===void 0&&(Y={},K[B.id]=Y);let J=Y[Q];return J===void 0&&(J=p(f()),Y[Q]=J),J}function p(D){const B=[],j=[],Q=[];for(let K=0;K<s;K++)B[K]=0,j[K]=0,Q[K]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:j,attributeDivisors:Q,object:D,attributes:{},index:null}}function u(D,B,j,Q){const K=l.attributes,Y=B.attributes;let J=0;const ee=j.getAttributes();for(const ue in ee)if(ee[ue].location>=0){const q=K[ue];let fe=Y[ue];if(fe===void 0&&(ue==="instanceMatrix"&&D.instanceMatrix&&(fe=D.instanceMatrix),ue==="instanceColor"&&D.instanceColor&&(fe=D.instanceColor)),q===void 0||q.attribute!==fe||fe&&q.data!==fe.data)return!0;J++}return l.attributesNum!==J||l.index!==Q}function b(D,B,j,Q){const K={},Y=B.attributes;let J=0;const ee=j.getAttributes();for(const ue in ee)if(ee[ue].location>=0){let q=Y[ue];q===void 0&&(ue==="instanceMatrix"&&D.instanceMatrix&&(q=D.instanceMatrix),ue==="instanceColor"&&D.instanceColor&&(q=D.instanceColor));const fe={};fe.attribute=q,q&&q.data&&(fe.data=q.data),K[ue]=fe,J++}l.attributes=K,l.attributesNum=J,l.index=Q}function x(){const D=l.newAttributes;for(let B=0,j=D.length;B<j;B++)D[B]=0}function L(D){A(D,0)}function A(D,B){const j=l.newAttributes,Q=l.enabledAttributes,K=l.attributeDivisors;j[D]=1,Q[D]===0&&(i.enableVertexAttribArray(D),Q[D]=1),K[D]!==B&&((n.isWebGL2?i:e.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](D,B),K[D]=B)}function R(){const D=l.newAttributes,B=l.enabledAttributes;for(let j=0,Q=B.length;j<Q;j++)B[j]!==D[j]&&(i.disableVertexAttribArray(j),B[j]=0)}function w(D,B,j,Q,K,Y,J){J===!0?i.vertexAttribIPointer(D,B,j,K,Y):i.vertexAttribPointer(D,B,j,Q,K,Y)}function I(D,B,j,Q){if(n.isWebGL2===!1&&(D.isInstancedMesh||Q.isInstancedBufferGeometry)&&e.get("ANGLE_instanced_arrays")===null)return;x();const K=Q.attributes,Y=j.getAttributes(),J=B.defaultAttributeValues;for(const ee in Y){const ue=Y[ee];if(ue.location>=0){let X=K[ee];if(X===void 0&&(ee==="instanceMatrix"&&D.instanceMatrix&&(X=D.instanceMatrix),ee==="instanceColor"&&D.instanceColor&&(X=D.instanceColor)),X!==void 0){const q=X.normalized,fe=X.itemSize,ye=t.get(X);if(ye===void 0)continue;const Te=ye.buffer,Oe=ye.type,ke=ye.bytesPerElement,Le=n.isWebGL2===!0&&(Oe===i.INT||Oe===i.UNSIGNED_INT||X.gpuType===Qc);if(X.isInterleavedBufferAttribute){const Ye=X.data,G=Ye.stride,gt=X.offset;if(Ye.isInstancedInterleavedBuffer){for(let Ae=0;Ae<ue.locationSize;Ae++)A(ue.location+Ae,Ye.meshPerAttribute);D.isInstancedMesh!==!0&&Q._maxInstanceCount===void 0&&(Q._maxInstanceCount=Ye.meshPerAttribute*Ye.count)}else for(let Ae=0;Ae<ue.locationSize;Ae++)L(ue.location+Ae);i.bindBuffer(i.ARRAY_BUFFER,Te);for(let Ae=0;Ae<ue.locationSize;Ae++)w(ue.location+Ae,fe/ue.locationSize,Oe,q,G*ke,(gt+fe/ue.locationSize*Ae)*ke,Le)}else{if(X.isInstancedBufferAttribute){for(let Ye=0;Ye<ue.locationSize;Ye++)A(ue.location+Ye,X.meshPerAttribute);D.isInstancedMesh!==!0&&Q._maxInstanceCount===void 0&&(Q._maxInstanceCount=X.meshPerAttribute*X.count)}else for(let Ye=0;Ye<ue.locationSize;Ye++)L(ue.location+Ye);i.bindBuffer(i.ARRAY_BUFFER,Te);for(let Ye=0;Ye<ue.locationSize;Ye++)w(ue.location+Ye,fe/ue.locationSize,Oe,q,fe*ke,fe/ue.locationSize*Ye*ke,Le)}}else if(J!==void 0){const q=J[ee];if(q!==void 0)switch(q.length){case 2:i.vertexAttrib2fv(ue.location,q);break;case 3:i.vertexAttrib3fv(ue.location,q);break;case 4:i.vertexAttrib4fv(ue.location,q);break;default:i.vertexAttrib1fv(ue.location,q)}}}}R()}function y(){U();for(const D in a){const B=a[D];for(const j in B){const Q=B[j];for(const K in Q)g(Q[K].object),delete Q[K];delete B[j]}delete a[D]}}function S(D){if(a[D.id]===void 0)return;const B=a[D.id];for(const j in B){const Q=B[j];for(const K in Q)g(Q[K].object),delete Q[K];delete B[j]}delete a[D.id]}function F(D){for(const B in a){const j=a[B];if(j[D.id]===void 0)continue;const Q=j[D.id];for(const K in Q)g(Q[K].object),delete Q[K];delete j[D.id]}}function U(){$(),h=!0,l!==c&&(l=c,m(l.object))}function $(){c.geometry=null,c.program=null,c.wireframe=!1}return{setup:d,reset:U,resetDefaultState:$,dispose:y,releaseStatesOfGeometry:S,releaseStatesOfProgram:F,initAttributes:x,enableAttribute:L,disableUnusedAttributes:R}}function lm(i,e,t,n){const s=n.isWebGL2;let r;function o(h){r=h}function a(h,d){i.drawArrays(r,h,d),t.update(d,r,1)}function c(h,d,f){if(f===0)return;let m,g;if(s)m=i,g="drawArraysInstanced";else if(m=e.get("ANGLE_instanced_arrays"),g="drawArraysInstancedANGLE",m===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[g](r,h,d,f),t.update(d,r,f)}function l(h,d,f){if(f===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let g=0;g<f;g++)this.render(h[g],d[g]);else{m.multiDrawArraysWEBGL(r,h,0,d,0,f);let g=0;for(let _=0;_<f;_++)g+=d[_];t.update(g,r,1)}}this.setMode=o,this.render=a,this.renderInstances=c,this.renderMultiDraw=l}function hm(i,e,t){let n;function s(){if(n!==void 0)return n;if(e.has("EXT_texture_filter_anisotropic")===!0){const w=e.get("EXT_texture_filter_anisotropic");n=i.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(w){if(w==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const o=typeof WebGL2RenderingContext<"u"&&i.constructor.name==="WebGL2RenderingContext";let a=t.precision!==void 0?t.precision:"highp";const c=r(a);c!==a&&(console.warn("THREE.WebGLRenderer:",a,"not supported, using",c,"instead."),a=c);const l=o||e.has("WEBGL_draw_buffers"),h=t.logarithmicDepthBuffer===!0,d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),f=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),_=i.getParameter(i.MAX_VERTEX_ATTRIBS),p=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),u=i.getParameter(i.MAX_VARYING_VECTORS),b=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),x=f>0,L=o||e.has("OES_texture_float"),A=x&&L,R=o?i.getParameter(i.MAX_SAMPLES):0;return{isWebGL2:o,drawBuffers:l,getMaxAnisotropy:s,getMaxPrecision:r,precision:a,logarithmicDepthBuffer:h,maxTextures:d,maxVertexTextures:f,maxTextureSize:m,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:p,maxVaryings:u,maxFragmentUniforms:b,vertexTextures:x,floatFragmentTextures:L,floatVertexTextures:A,maxSamples:R}}function um(i){const e=this;let t=null,n=0,s=!1,r=!1;const o=new wn,a=new Je,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){const m=d.length!==0||f||n!==0||s;return s=f,n=d.length,m},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,f){t=h(d,f,0)},this.setState=function(d,f,m){const g=d.clippingPlanes,_=d.clipIntersection,p=d.clipShadows,u=i.get(d);if(!s||g===null||g.length===0||r&&!p)r?h(null):l();else{const b=r?0:n,x=b*4;let L=u.clippingState||null;c.value=L,L=h(g,f,x,m);for(let A=0;A!==x;++A)L[A]=t[A];u.clippingState=L,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=b}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(d,f,m,g){const _=d!==null?d.length:0;let p=null;if(_!==0){if(p=c.value,g!==!0||p===null){const u=m+_*4,b=f.matrixWorldInverse;a.getNormalMatrix(b),(p===null||p.length<u)&&(p=new Float32Array(u));for(let x=0,L=m;x!==_;++x,L+=4)o.copy(d[x]).applyMatrix4(b,a),o.normal.toArray(p,L),p[L+3]=o.constant}c.value=p,c.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,p}}function dm(i){let e=new WeakMap;function t(o,a){return a===sa?o.mapping=Ai:a===ra&&(o.mapping=Ri),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===sa||a===ra)if(e.has(o)){const c=e.get(o).texture;return t(c,o.mapping)}else{const c=o.image;if(c&&c.height>0){const l=new bd(c.height/2);return l.fromEquirectangularTexture(i,o),e.set(o,l),o.addEventListener("dispose",s),t(l.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const c=e.get(a);c!==void 0&&(e.delete(a),c.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}class fm extends _l{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,o=n+e,a=s+t,c=s-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}const Si=4,Oo=[.125,.215,.35,.446,.526,.582],Gn=20,Br=new fm,ko=new et;let zr=null,Hr=0,Gr=0;const zn=(1+Math.sqrt(5))/2,xi=1/zn,Bo=[new k(1,1,1),new k(-1,1,1),new k(1,1,-1),new k(-1,1,-1),new k(0,zn,xi),new k(0,zn,-xi),new k(xi,0,zn),new k(-xi,0,zn),new k(zn,xi,0),new k(-zn,xi,0)];class zo{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100){zr=this._renderer.getRenderTarget(),Hr=this._renderer.getActiveCubeFace(),Gr=this._renderer.getActiveMipmapLevel(),this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,n,s,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Vo(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Go(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(zr,Hr,Gr),e.scissorTest=!1,Ps(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ai||e.mapping===Ri?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),zr=this._renderer.getRenderTarget(),Hr=this._renderer.getActiveCubeFace(),Gr=this._renderer.getActiveMipmapLevel();const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Kt,minFilter:Kt,generateMipmaps:!1,type:Qi,format:on,colorSpace:yn,depthBuffer:!1},s=Ho(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Ho(e,t,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=pm(r)),this._blurMaterial=mm(r,e,t)}return s}_compileMaterial(e){const t=new un(this._lodPlanes[0],e);this._renderer.compile(t,Br)}_sceneToCubeUV(e,t,n,s){const a=new Jt(90,1,t,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,f=h.toneMapping;h.getClearColor(ko),h.toneMapping=Ln,h.autoClear=!1;const m=new ir({name:"PMREM.Background",side:kt,depthWrite:!1,depthTest:!1}),g=new un(new Di,m);let _=!1;const p=e.background;p?p.isColor&&(m.color.copy(p),e.background=null,_=!0):(m.color.copy(ko),_=!0);for(let u=0;u<6;u++){const b=u%3;b===0?(a.up.set(0,c[u],0),a.lookAt(l[u],0,0)):b===1?(a.up.set(0,0,c[u]),a.lookAt(0,l[u],0)):(a.up.set(0,c[u],0),a.lookAt(0,0,l[u]));const x=this._cubeSize;Ps(s,b*x,u>2?x:0,x,x),h.setRenderTarget(s),_&&h.render(g,a),h.render(e,a)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=f,h.autoClear=d,e.background=p}_textureToCubeUV(e,t){const n=this._renderer,s=e.mapping===Ai||e.mapping===Ri;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Vo()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Go());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new un(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;const c=this._cubeSize;Ps(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(o,Br)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){const r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=Bo[(s-1)%Bo.length];this._blur(e,s-1,s,r,o)}t.autoClear=n}_blur(e,t,n,s,r){const o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",r),this._halfBlur(o,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,o,a){const c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,d=new un(this._lodPlanes[s],l),f=l.uniforms,m=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*m):2*Math.PI/(2*Gn-1),_=r/g,p=isFinite(r)?1+Math.floor(h*_):Gn;p>Gn&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${Gn}`);const u=[];let b=0;for(let w=0;w<Gn;++w){const I=w/_,y=Math.exp(-I*I/2);u.push(y),w===0?b+=y:w<p&&(b+=2*y)}for(let w=0;w<u.length;w++)u[w]=u[w]/b;f.envMap.value=e.texture,f.samples.value=p,f.weights.value=u,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);const{_lodMax:x}=this;f.dTheta.value=g,f.mipInt.value=x-n;const L=this._sizeLods[s],A=3*L*(s>x-Si?s-x+Si:0),R=4*(this._cubeSize-L);Ps(t,A,R,3*L,2*L),c.setRenderTarget(t),c.render(d,Br)}}function pm(i){const e=[],t=[],n=[];let s=i;const r=i-Si+1+Oo.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);t.push(a);let c=1/a;o>i-Si?c=Oo[o-i+Si-1]:o===0&&(c=0),n.push(c);const l=1/(a-2),h=-l,d=1+l,f=[h,h,d,h,d,d,h,h,d,d,h,d],m=6,g=6,_=3,p=2,u=1,b=new Float32Array(_*g*m),x=new Float32Array(p*g*m),L=new Float32Array(u*g*m);for(let R=0;R<m;R++){const w=R%3*2/3-1,I=R>2?0:-1,y=[w,I,0,w+2/3,I,0,w+2/3,I+1,0,w,I,0,w+2/3,I+1,0,w,I+1,0];b.set(y,_*g*R),x.set(f,p*g*R);const S=[R,R,R,R,R,R];L.set(S,u*g*R)}const A=new Bt;A.setAttribute("position",new jt(b,_)),A.setAttribute("uv",new jt(x,p)),A.setAttribute("faceIndex",new jt(L,u)),e.push(A),s>Si&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Ho(i,e,t){const n=new qn(i,e,t);return n.texture.mapping=or,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ps(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function mm(i,e,t){const n=new Float32Array(Gn),s=new k(0,1,0);return new Kn({name:"SphericalGaussianBlur",defines:{n:Gn,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Sa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Cn,depthTest:!1,depthWrite:!1})}function Go(){return new Kn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Sa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Cn,depthTest:!1,depthWrite:!1})}function Vo(){return new Kn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Sa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Cn,depthTest:!1,depthWrite:!1})}function Sa(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function gm(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){const c=a.mapping,l=c===sa||c===ra,h=c===Ai||c===Ri;if(l||h)if(a.isRenderTargetTexture&&a.needsPMREMUpdate===!0){a.needsPMREMUpdate=!1;let d=e.get(a);return t===null&&(t=new zo(i)),d=l?t.fromEquirectangular(a,d):t.fromCubemap(a,d),e.set(a,d),d.texture}else{if(e.has(a))return e.get(a).texture;{const d=a.image;if(l&&d&&d.height>0||h&&d&&s(d)){t===null&&(t=new zo(i));const f=l?t.fromEquirectangular(a):t.fromCubemap(a);return e.set(a,f),a.addEventListener("dispose",r),f.texture}else return null}}}return a}function s(a){let c=0;const l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function r(a){const c=a.target;c.removeEventListener("dispose",r);const l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function _m(i){const e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(n){n.isWebGL2?(t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance")):(t("WEBGL_depth_texture"),t("OES_texture_float"),t("OES_texture_half_float"),t("OES_texture_half_float_linear"),t("OES_standard_derivatives"),t("OES_element_index_uint"),t("OES_vertex_array_object"),t("ANGLE_instanced_arrays")),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture")},get:function(n){const s=t(n);return s===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function vm(i,e,t,n){const s={},r=new WeakMap;function o(d){const f=d.target;f.index!==null&&e.remove(f.index);for(const g in f.attributes)e.remove(f.attributes[g]);for(const g in f.morphAttributes){const _=f.morphAttributes[g];for(let p=0,u=_.length;p<u;p++)e.remove(_[p])}f.removeEventListener("dispose",o),delete s[f.id];const m=r.get(f);m&&(e.remove(m),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function a(d,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,t.memory.geometries++),f}function c(d){const f=d.attributes;for(const g in f)e.update(f[g],i.ARRAY_BUFFER);const m=d.morphAttributes;for(const g in m){const _=m[g];for(let p=0,u=_.length;p<u;p++)e.update(_[p],i.ARRAY_BUFFER)}}function l(d){const f=[],m=d.index,g=d.attributes.position;let _=0;if(m!==null){const b=m.array;_=m.version;for(let x=0,L=b.length;x<L;x+=3){const A=b[x+0],R=b[x+1],w=b[x+2];f.push(A,R,R,w,w,A)}}else if(g!==void 0){const b=g.array;_=g.version;for(let x=0,L=b.length/3-1;x<L;x+=3){const A=x+0,R=x+1,w=x+2;f.push(A,R,R,w,w,A)}}else return;const p=new(cl(f)?ml:pl)(f,1);p.version=_;const u=r.get(d);u&&e.remove(u),r.set(d,p)}function h(d){const f=r.get(d);if(f){const m=d.index;m!==null&&f.version<m.version&&l(d)}else l(d);return r.get(d)}return{get:a,update:c,getWireframeAttribute:h}}function xm(i,e,t,n){const s=n.isWebGL2;let r;function o(m){r=m}let a,c;function l(m){a=m.type,c=m.bytesPerElement}function h(m,g){i.drawElements(r,g,a,m*c),t.update(g,r,1)}function d(m,g,_){if(_===0)return;let p,u;if(s)p=i,u="drawElementsInstanced";else if(p=e.get("ANGLE_instanced_arrays"),u="drawElementsInstancedANGLE",p===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}p[u](r,g,a,m*c,_),t.update(g,r,_)}function f(m,g,_){if(_===0)return;const p=e.get("WEBGL_multi_draw");if(p===null)for(let u=0;u<_;u++)this.render(m[u]/c,g[u]);else{p.multiDrawElementsWEBGL(r,g,0,a,m,0,_);let u=0;for(let b=0;b<_;b++)u+=g[b];t.update(u,r,1)}}this.setMode=o,this.setIndex=l,this.render=h,this.renderInstances=d,this.renderMultiDraw=f}function ym(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Mm(i,e){return i[0]-e[0]}function Sm(i,e){return Math.abs(e[1])-Math.abs(i[1])}function bm(i,e,t){const n={},s=new Float32Array(8),r=new WeakMap,o=new Et,a=[];for(let l=0;l<8;l++)a[l]=[l,0];function c(l,h,d){const f=l.morphTargetInfluences;if(e.isWebGL2===!0){const m=h.morphAttributes.position||h.morphAttributes.normal||h.morphAttributes.color,g=m!==void 0?m.length:0;let _=r.get(h);if(_===void 0||_.count!==g){let D=function(){U.dispose(),r.delete(h),h.removeEventListener("dispose",D)};_!==void 0&&_.texture.dispose();const b=h.morphAttributes.position!==void 0,x=h.morphAttributes.normal!==void 0,L=h.morphAttributes.color!==void 0,A=h.morphAttributes.position||[],R=h.morphAttributes.normal||[],w=h.morphAttributes.color||[];let I=0;b===!0&&(I=1),x===!0&&(I=2),L===!0&&(I=3);let y=h.attributes.position.count*I,S=1;y>e.maxTextureSize&&(S=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);const F=new Float32Array(y*S*4*g),U=new ul(F,y,S,g);U.type=Rn,U.needsUpdate=!0;const $=I*4;for(let B=0;B<g;B++){const j=A[B],Q=R[B],K=w[B],Y=y*S*4*B;for(let J=0;J<j.count;J++){const ee=J*$;b===!0&&(o.fromBufferAttribute(j,J),F[Y+ee+0]=o.x,F[Y+ee+1]=o.y,F[Y+ee+2]=o.z,F[Y+ee+3]=0),x===!0&&(o.fromBufferAttribute(Q,J),F[Y+ee+4]=o.x,F[Y+ee+5]=o.y,F[Y+ee+6]=o.z,F[Y+ee+7]=0),L===!0&&(o.fromBufferAttribute(K,J),F[Y+ee+8]=o.x,F[Y+ee+9]=o.y,F[Y+ee+10]=o.z,F[Y+ee+11]=K.itemSize===4?o.w:1)}}_={count:g,texture:U,size:new qe(y,S)},r.set(h,_),h.addEventListener("dispose",D)}let p=0;for(let b=0;b<f.length;b++)p+=f[b];const u=h.morphTargetsRelative?1:1-p;d.getUniforms().setValue(i,"morphTargetBaseInfluence",u),d.getUniforms().setValue(i,"morphTargetInfluences",f),d.getUniforms().setValue(i,"morphTargetsTexture",_.texture,t),d.getUniforms().setValue(i,"morphTargetsTextureSize",_.size)}else{const m=f===void 0?0:f.length;let g=n[h.id];if(g===void 0||g.length!==m){g=[];for(let x=0;x<m;x++)g[x]=[x,0];n[h.id]=g}for(let x=0;x<m;x++){const L=g[x];L[0]=x,L[1]=f[x]}g.sort(Sm);for(let x=0;x<8;x++)x<m&&g[x][1]?(a[x][0]=g[x][0],a[x][1]=g[x][1]):(a[x][0]=Number.MAX_SAFE_INTEGER,a[x][1]=0);a.sort(Mm);const _=h.morphAttributes.position,p=h.morphAttributes.normal;let u=0;for(let x=0;x<8;x++){const L=a[x],A=L[0],R=L[1];A!==Number.MAX_SAFE_INTEGER&&R?(_&&h.getAttribute("morphTarget"+x)!==_[A]&&h.setAttribute("morphTarget"+x,_[A]),p&&h.getAttribute("morphNormal"+x)!==p[A]&&h.setAttribute("morphNormal"+x,p[A]),s[x]=R,u+=R):(_&&h.hasAttribute("morphTarget"+x)===!0&&h.deleteAttribute("morphTarget"+x),p&&h.hasAttribute("morphNormal"+x)===!0&&h.deleteAttribute("morphNormal"+x),s[x]=0)}const b=h.morphTargetsRelative?1:1-u;d.getUniforms().setValue(i,"morphTargetBaseInfluence",b),d.getUniforms().setValue(i,"morphTargetInfluences",s)}}return{update:c}}function Em(i,e,t,n){let s=new WeakMap;function r(c){const l=n.render.frame,h=c.geometry,d=e.get(c,h);if(s.get(d)!==l&&(e.update(d),s.set(d,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const f=c.skeleton;s.get(f)!==l&&(f.update(),s.set(f,l))}return d}function o(){s=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:o}}class Ml extends Wt{constructor(e,t,n,s,r,o,a,c,l,h){if(h=h!==void 0?h:jn,h!==jn&&h!==Ci)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===jn&&(n=An),n===void 0&&h===Ci&&(n=Wn),super(null,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=a!==void 0?a:Dt,this.minFilter=c!==void 0?c:Dt,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}const Sl=new Wt,bl=new Ml(1,1);bl.compareFunction=ol;const El=new ul,Tl=new ad,wl=new vl,Wo=[],jo=[],Xo=new Float32Array(16),$o=new Float32Array(9),qo=new Float32Array(4);function Ni(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=Wo[s];if(r===void 0&&(r=new Float32Array(s),Wo[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function xt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function yt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function ur(i,e){let t=jo[e];t===void 0&&(t=new Int32Array(e),jo[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Tm(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function wm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(xt(t,e))return;i.uniform2fv(this.addr,e),yt(t,e)}}function Am(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(xt(t,e))return;i.uniform3fv(this.addr,e),yt(t,e)}}function Rm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(xt(t,e))return;i.uniform4fv(this.addr,e),yt(t,e)}}function Cm(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(xt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),yt(t,e)}else{if(xt(t,n))return;qo.set(n),i.uniformMatrix2fv(this.addr,!1,qo),yt(t,n)}}function Lm(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(xt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),yt(t,e)}else{if(xt(t,n))return;$o.set(n),i.uniformMatrix3fv(this.addr,!1,$o),yt(t,n)}}function Pm(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(xt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),yt(t,e)}else{if(xt(t,n))return;Xo.set(n),i.uniformMatrix4fv(this.addr,!1,Xo),yt(t,n)}}function Dm(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Nm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(xt(t,e))return;i.uniform2iv(this.addr,e),yt(t,e)}}function Um(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(xt(t,e))return;i.uniform3iv(this.addr,e),yt(t,e)}}function Im(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(xt(t,e))return;i.uniform4iv(this.addr,e),yt(t,e)}}function Fm(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Om(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(xt(t,e))return;i.uniform2uiv(this.addr,e),yt(t,e)}}function km(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(xt(t,e))return;i.uniform3uiv(this.addr,e),yt(t,e)}}function Bm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(xt(t,e))return;i.uniform4uiv(this.addr,e),yt(t,e)}}function zm(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);const r=this.type===i.SAMPLER_2D_SHADOW?bl:Sl;t.setTexture2D(e||r,s)}function Hm(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Tl,s)}function Gm(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||wl,s)}function Vm(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||El,s)}function Wm(i){switch(i){case 5126:return Tm;case 35664:return wm;case 35665:return Am;case 35666:return Rm;case 35674:return Cm;case 35675:return Lm;case 35676:return Pm;case 5124:case 35670:return Dm;case 35667:case 35671:return Nm;case 35668:case 35672:return Um;case 35669:case 35673:return Im;case 5125:return Fm;case 36294:return Om;case 36295:return km;case 36296:return Bm;case 35678:case 36198:case 36298:case 36306:case 35682:return zm;case 35679:case 36299:case 36307:return Hm;case 35680:case 36300:case 36308:case 36293:return Gm;case 36289:case 36303:case 36311:case 36292:return Vm}}function jm(i,e){i.uniform1fv(this.addr,e)}function Xm(i,e){const t=Ni(e,this.size,2);i.uniform2fv(this.addr,t)}function $m(i,e){const t=Ni(e,this.size,3);i.uniform3fv(this.addr,t)}function qm(i,e){const t=Ni(e,this.size,4);i.uniform4fv(this.addr,t)}function Ym(i,e){const t=Ni(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Km(i,e){const t=Ni(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Zm(i,e){const t=Ni(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Jm(i,e){i.uniform1iv(this.addr,e)}function Qm(i,e){i.uniform2iv(this.addr,e)}function eg(i,e){i.uniform3iv(this.addr,e)}function tg(i,e){i.uniform4iv(this.addr,e)}function ng(i,e){i.uniform1uiv(this.addr,e)}function ig(i,e){i.uniform2uiv(this.addr,e)}function sg(i,e){i.uniform3uiv(this.addr,e)}function rg(i,e){i.uniform4uiv(this.addr,e)}function ag(i,e,t){const n=this.cache,s=e.length,r=ur(t,s);xt(n,r)||(i.uniform1iv(this.addr,r),yt(n,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||Sl,r[o])}function og(i,e,t){const n=this.cache,s=e.length,r=ur(t,s);xt(n,r)||(i.uniform1iv(this.addr,r),yt(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Tl,r[o])}function cg(i,e,t){const n=this.cache,s=e.length,r=ur(t,s);xt(n,r)||(i.uniform1iv(this.addr,r),yt(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||wl,r[o])}function lg(i,e,t){const n=this.cache,s=e.length,r=ur(t,s);xt(n,r)||(i.uniform1iv(this.addr,r),yt(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||El,r[o])}function hg(i){switch(i){case 5126:return jm;case 35664:return Xm;case 35665:return $m;case 35666:return qm;case 35674:return Ym;case 35675:return Km;case 35676:return Zm;case 5124:case 35670:return Jm;case 35667:case 35671:return Qm;case 35668:case 35672:return eg;case 35669:case 35673:return tg;case 5125:return ng;case 36294:return ig;case 36295:return sg;case 36296:return rg;case 35678:case 36198:case 36298:case 36306:case 35682:return ag;case 35679:case 36299:case 36307:return og;case 35680:case 36300:case 36308:case 36293:return cg;case 36289:case 36303:case 36311:case 36292:return lg}}class ug{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Wm(t.type)}}class dg{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=hg(t.type)}}class fg{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(e,t[a.id],n)}}}const Vr=/(\w+)(\])?(\[|\.)?/g;function Yo(i,e){i.seq.push(e),i.map[e.id]=e}function pg(i,e,t){const n=i.name,s=n.length;for(Vr.lastIndex=0;;){const r=Vr.exec(n),o=Vr.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){Yo(t,l===void 0?new ug(a,i,e):new dg(a,i,e));break}else{let d=t.map[a];d===void 0&&(d=new fg(a),Yo(t,d)),t=d}}}class js{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);pg(r,o,this)}}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){const a=t[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const o=e[s];o.id in t&&n.push(o)}return n}}function Ko(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const mg=37297;let gg=0;function _g(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){const a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}function vg(i){const e=at.getPrimaries(at.workingColorSpace),t=at.getPrimaries(i);let n;switch(e===t?n="":e===er&&t===Qs?n="LinearDisplayP3ToLinearSRGB":e===Qs&&t===er&&(n="LinearSRGBToLinearDisplayP3"),i){case yn:case cr:return[n,"LinearTransferOETF"];case bt:case ya:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",i),[n,"LinearTransferOETF"]}}function Zo(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+_g(i.getShaderSource(e),o)}else return s}function xg(i,e){const t=vg(e);return`vec4 ${i}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function yg(i,e){let t;switch(e){case Au:t="Linear";break;case Ru:t="Reinhard";break;case Cu:t="OptimizedCineon";break;case Lu:t="ACESFilmic";break;case Du:t="AgX";break;case Pu:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function Mg(i){return[i.extensionDerivatives||i.envMapCubeUVHeight||i.bumpMap||i.normalMapTangentSpace||i.clearcoatNormalMap||i.flatShading||i.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(i.extensionFragDepth||i.logarithmicDepthBuffer)&&i.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",i.extensionDrawBuffers&&i.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(i.extensionShaderTextureLOD||i.envMap||i.transmission)&&i.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(bi).join(`
`)}function Sg(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(bi).join(`
`)}function bg(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Eg(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),o=r.name;let a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function bi(i){return i!==""}function Jo(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Qo(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Tg=/^[ \t]*#include +<([\w\d./]+)>/gm;function ua(i){return i.replace(Tg,Ag)}const wg=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function Ag(i,e){let t=$e[e];if(t===void 0){const n=wg.get(e);if(n!==void 0)t=$e[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return ua(t)}const Rg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ec(i){return i.replace(Rg,Cg)}function Cg(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function tc(i){let e="precision "+i.precision+` float;
precision `+i.precision+" int;";return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Lg(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Kc?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===tu?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===_n&&(e="SHADOWMAP_TYPE_VSM"),e}function Pg(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ai:case Ri:e="ENVMAP_TYPE_CUBE";break;case or:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Dg(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Ri&&(e="ENVMAP_MODE_REFRACTION"),e}function Ng(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Zc:e="ENVMAP_BLENDING_MULTIPLY";break;case Tu:e="ENVMAP_BLENDING_MIX";break;case wu:e="ENVMAP_BLENDING_ADD";break}return e}function Ug(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Ig(i,e,t,n){const s=i.getContext(),r=t.defines;let o=t.vertexShader,a=t.fragmentShader;const c=Lg(t),l=Pg(t),h=Dg(t),d=Ng(t),f=Ug(t),m=t.isWebGL2?"":Mg(t),g=Sg(t),_=bg(r),p=s.createProgram();let u,b,x=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(bi).join(`
`),u.length>0&&(u+=`
`),b=[m,"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(bi).join(`
`),b.length>0&&(b+=`
`)):(u=[tc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors&&t.isWebGL2?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(bi).join(`
`),b=[m,tc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ln?"#define TONE_MAPPING":"",t.toneMapping!==Ln?$e.tonemapping_pars_fragment:"",t.toneMapping!==Ln?yg("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",$e.colorspace_pars_fragment,xg("linearToOutputTexel",t.outputColorSpace),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(bi).join(`
`)),o=ua(o),o=Jo(o,t),o=Qo(o,t),a=ua(a),a=Jo(a,t),a=Qo(a,t),o=ec(o),a=ec(a),t.isWebGL2&&t.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,u=[g,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+u,b=["precision mediump sampler2DArray;","#define varying in",t.glslVersion===xo?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===xo?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+b);const L=x+u+o,A=x+b+a,R=Ko(s,s.VERTEX_SHADER,L),w=Ko(s,s.FRAGMENT_SHADER,A);s.attachShader(p,R),s.attachShader(p,w),t.index0AttributeName!==void 0?s.bindAttribLocation(p,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function I(U){if(i.debug.checkShaderErrors){const $=s.getProgramInfoLog(p).trim(),D=s.getShaderInfoLog(R).trim(),B=s.getShaderInfoLog(w).trim();let j=!0,Q=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(j=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,R,w);else{const K=Zo(s,R,"vertex"),Y=Zo(s,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Program Info Log: `+$+`
`+K+`
`+Y)}else $!==""?console.warn("THREE.WebGLProgram: Program Info Log:",$):(D===""||B==="")&&(Q=!1);Q&&(U.diagnostics={runnable:j,programLog:$,vertexShader:{log:D,prefix:u},fragmentShader:{log:B,prefix:b}})}s.deleteShader(R),s.deleteShader(w),y=new js(s,p),S=Eg(s,p)}let y;this.getUniforms=function(){return y===void 0&&I(this),y};let S;this.getAttributes=function(){return S===void 0&&I(this),S};let F=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return F===!1&&(F=s.getProgramParameter(p,mg)),F},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=gg++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=R,this.fragmentShader=w,this}let Fg=0;class Og{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new kg(e),t.set(e,n)),n}}class kg{constructor(e){this.id=Fg++,this.code=e,this.usedTimes=0}}function Bg(i,e,t,n,s,r,o){const a=new dl,c=new Og,l=[],h=s.isWebGL2,d=s.logarithmicDepthBuffer,f=s.vertexTextures;let m=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(y){return y===0?"uv":`uv${y}`}function p(y,S,F,U,$){const D=U.fog,B=$.geometry,j=y.isMeshStandardMaterial?U.environment:null,Q=(y.isMeshStandardMaterial?t:e).get(y.envMap||j),K=Q&&Q.mapping===or?Q.image.height:null,Y=g[y.type];y.precision!==null&&(m=s.getMaxPrecision(y.precision),m!==y.precision&&console.warn("THREE.WebGLProgram.getParameters:",y.precision,"not supported, using",m,"instead."));const J=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,ee=J!==void 0?J.length:0;let ue=0;B.morphAttributes.position!==void 0&&(ue=1),B.morphAttributes.normal!==void 0&&(ue=2),B.morphAttributes.color!==void 0&&(ue=3);let X,q,fe,ye;if(Y){const lt=hn[Y];X=lt.vertexShader,q=lt.fragmentShader}else X=y.vertexShader,q=y.fragmentShader,c.update(y),fe=c.getVertexShaderID(y),ye=c.getFragmentShaderID(y);const Te=i.getRenderTarget(),Oe=$.isInstancedMesh===!0,ke=$.isBatchedMesh===!0,Le=!!y.map,Ye=!!y.matcap,G=!!Q,gt=!!y.aoMap,Ae=!!y.lightMap,Ue=!!y.bumpMap,ve=!!y.normalMap,nt=!!y.displacementMap,De=!!y.emissiveMap,E=!!y.metalnessMap,M=!!y.roughnessMap,H=y.anisotropy>0,ie=y.clearcoat>0,te=y.iridescence>0,se=y.sheen>0,be=y.transmission>0,de=H&&!!y.anisotropyMap,me=ie&&!!y.clearcoatMap,Re=ie&&!!y.clearcoatNormalMap,Ie=ie&&!!y.clearcoatRoughnessMap,Z=te&&!!y.iridescenceMap,tt=te&&!!y.iridescenceThicknessMap,Ve=se&&!!y.sheenColorMap,Me=se&&!!y.sheenRoughnessMap,Se=!!y.specularMap,pe=!!y.specularColorMap,C=!!y.specularIntensityMap,ae=be&&!!y.transmissionMap,Ee=be&&!!y.thicknessMap,_e=!!y.gradientMap,ne=!!y.alphaMap,N=y.alphaTest>0,oe=!!y.alphaHash,he=!!y.extensions,Pe=!!B.attributes.uv1,Ce=!!B.attributes.uv2,Ke=!!B.attributes.uv3;let je=Ln;return y.toneMapped&&(Te===null||Te.isXRRenderTarget===!0)&&(je=i.toneMapping),{isWebGL2:h,shaderID:Y,shaderType:y.type,shaderName:y.name,vertexShader:X,fragmentShader:q,defines:y.defines,customVertexShaderID:fe,customFragmentShaderID:ye,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:m,batching:ke,instancing:Oe,instancingColor:Oe&&$.instanceColor!==null,supportsVertexTextures:f,outputColorSpace:Te===null?i.outputColorSpace:Te.isXRRenderTarget===!0?Te.texture.colorSpace:yn,map:Le,matcap:Ye,envMap:G,envMapMode:G&&Q.mapping,envMapCubeUVHeight:K,aoMap:gt,lightMap:Ae,bumpMap:Ue,normalMap:ve,displacementMap:f&&nt,emissiveMap:De,normalMapObjectSpace:ve&&y.normalMapType===ju,normalMapTangentSpace:ve&&y.normalMapType===Wu,metalnessMap:E,roughnessMap:M,anisotropy:H,anisotropyMap:de,clearcoat:ie,clearcoatMap:me,clearcoatNormalMap:Re,clearcoatRoughnessMap:Ie,iridescence:te,iridescenceMap:Z,iridescenceThicknessMap:tt,sheen:se,sheenColorMap:Ve,sheenRoughnessMap:Me,specularMap:Se,specularColorMap:pe,specularIntensityMap:C,transmission:be,transmissionMap:ae,thicknessMap:Ee,gradientMap:_e,opaque:y.transparent===!1&&y.blending===Ti,alphaMap:ne,alphaTest:N,alphaHash:oe,combine:y.combine,mapUv:Le&&_(y.map.channel),aoMapUv:gt&&_(y.aoMap.channel),lightMapUv:Ae&&_(y.lightMap.channel),bumpMapUv:Ue&&_(y.bumpMap.channel),normalMapUv:ve&&_(y.normalMap.channel),displacementMapUv:nt&&_(y.displacementMap.channel),emissiveMapUv:De&&_(y.emissiveMap.channel),metalnessMapUv:E&&_(y.metalnessMap.channel),roughnessMapUv:M&&_(y.roughnessMap.channel),anisotropyMapUv:de&&_(y.anisotropyMap.channel),clearcoatMapUv:me&&_(y.clearcoatMap.channel),clearcoatNormalMapUv:Re&&_(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ie&&_(y.clearcoatRoughnessMap.channel),iridescenceMapUv:Z&&_(y.iridescenceMap.channel),iridescenceThicknessMapUv:tt&&_(y.iridescenceThicknessMap.channel),sheenColorMapUv:Ve&&_(y.sheenColorMap.channel),sheenRoughnessMapUv:Me&&_(y.sheenRoughnessMap.channel),specularMapUv:Se&&_(y.specularMap.channel),specularColorMapUv:pe&&_(y.specularColorMap.channel),specularIntensityMapUv:C&&_(y.specularIntensityMap.channel),transmissionMapUv:ae&&_(y.transmissionMap.channel),thicknessMapUv:Ee&&_(y.thicknessMap.channel),alphaMapUv:ne&&_(y.alphaMap.channel),vertexTangents:!!B.attributes.tangent&&(ve||H),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,vertexUv1s:Pe,vertexUv2s:Ce,vertexUv3s:Ke,pointsUvs:$.isPoints===!0&&!!B.attributes.uv&&(Le||ne),fog:!!D,useFog:y.fog===!0,fogExp2:D&&D.isFogExp2,flatShading:y.flatShading===!0,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:d,skinning:$.isSkinnedMesh===!0,morphTargets:B.morphAttributes.position!==void 0,morphNormals:B.morphAttributes.normal!==void 0,morphColors:B.morphAttributes.color!==void 0,morphTargetsCount:ee,morphTextureStride:ue,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:y.dithering,shadowMapEnabled:i.shadowMap.enabled&&F.length>0,shadowMapType:i.shadowMap.type,toneMapping:je,useLegacyLights:i._useLegacyLights,decodeVideoTexture:Le&&y.map.isVideoTexture===!0&&at.getTransfer(y.map.colorSpace)===ut,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===vn,flipSided:y.side===kt,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionDerivatives:he&&y.extensions.derivatives===!0,extensionFragDepth:he&&y.extensions.fragDepth===!0,extensionDrawBuffers:he&&y.extensions.drawBuffers===!0,extensionShaderTextureLOD:he&&y.extensions.shaderTextureLOD===!0,extensionClipCullDistance:he&&y.extensions.clipCullDistance&&n.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:h||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:h||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:h||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()}}function u(y){const S=[];if(y.shaderID?S.push(y.shaderID):(S.push(y.customVertexShaderID),S.push(y.customFragmentShaderID)),y.defines!==void 0)for(const F in y.defines)S.push(F),S.push(y.defines[F]);return y.isRawShaderMaterial===!1&&(b(S,y),x(S,y),S.push(i.outputColorSpace)),S.push(y.customProgramCacheKey),S.join()}function b(y,S){y.push(S.precision),y.push(S.outputColorSpace),y.push(S.envMapMode),y.push(S.envMapCubeUVHeight),y.push(S.mapUv),y.push(S.alphaMapUv),y.push(S.lightMapUv),y.push(S.aoMapUv),y.push(S.bumpMapUv),y.push(S.normalMapUv),y.push(S.displacementMapUv),y.push(S.emissiveMapUv),y.push(S.metalnessMapUv),y.push(S.roughnessMapUv),y.push(S.anisotropyMapUv),y.push(S.clearcoatMapUv),y.push(S.clearcoatNormalMapUv),y.push(S.clearcoatRoughnessMapUv),y.push(S.iridescenceMapUv),y.push(S.iridescenceThicknessMapUv),y.push(S.sheenColorMapUv),y.push(S.sheenRoughnessMapUv),y.push(S.specularMapUv),y.push(S.specularColorMapUv),y.push(S.specularIntensityMapUv),y.push(S.transmissionMapUv),y.push(S.thicknessMapUv),y.push(S.combine),y.push(S.fogExp2),y.push(S.sizeAttenuation),y.push(S.morphTargetsCount),y.push(S.morphAttributeCount),y.push(S.numDirLights),y.push(S.numPointLights),y.push(S.numSpotLights),y.push(S.numSpotLightMaps),y.push(S.numHemiLights),y.push(S.numRectAreaLights),y.push(S.numDirLightShadows),y.push(S.numPointLightShadows),y.push(S.numSpotLightShadows),y.push(S.numSpotLightShadowsWithMaps),y.push(S.numLightProbes),y.push(S.shadowMapType),y.push(S.toneMapping),y.push(S.numClippingPlanes),y.push(S.numClipIntersection),y.push(S.depthPacking)}function x(y,S){a.disableAll(),S.isWebGL2&&a.enable(0),S.supportsVertexTextures&&a.enable(1),S.instancing&&a.enable(2),S.instancingColor&&a.enable(3),S.matcap&&a.enable(4),S.envMap&&a.enable(5),S.normalMapObjectSpace&&a.enable(6),S.normalMapTangentSpace&&a.enable(7),S.clearcoat&&a.enable(8),S.iridescence&&a.enable(9),S.alphaTest&&a.enable(10),S.vertexColors&&a.enable(11),S.vertexAlphas&&a.enable(12),S.vertexUv1s&&a.enable(13),S.vertexUv2s&&a.enable(14),S.vertexUv3s&&a.enable(15),S.vertexTangents&&a.enable(16),S.anisotropy&&a.enable(17),S.alphaHash&&a.enable(18),S.batching&&a.enable(19),y.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.skinning&&a.enable(4),S.morphTargets&&a.enable(5),S.morphNormals&&a.enable(6),S.morphColors&&a.enable(7),S.premultipliedAlpha&&a.enable(8),S.shadowMapEnabled&&a.enable(9),S.useLegacyLights&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),y.push(a.mask)}function L(y){const S=g[y.type];let F;if(S){const U=hn[S];F=xd.clone(U.uniforms)}else F=y.uniforms;return F}function A(y,S){let F;for(let U=0,$=l.length;U<$;U++){const D=l[U];if(D.cacheKey===S){F=D,++F.usedTimes;break}}return F===void 0&&(F=new Ig(i,S,y,r),l.push(F)),F}function R(y){if(--y.usedTimes===0){const S=l.indexOf(y);l[S]=l[l.length-1],l.pop(),y.destroy()}}function w(y){c.remove(y)}function I(){c.dispose()}return{getParameters:p,getProgramCacheKey:u,getUniforms:L,acquireProgram:A,releaseProgram:R,releaseShaderCache:w,programs:l,dispose:I}}function zg(){let i=new WeakMap;function e(r){let o=i.get(r);return o===void 0&&(o={},i.set(r,o)),o}function t(r){i.delete(r)}function n(r,o,a){i.get(r)[o]=a}function s(){i=new WeakMap}return{get:e,remove:t,update:n,dispose:s}}function Hg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function nc(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function ic(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(d,f,m,g,_,p){let u=i[e];return u===void 0?(u={id:d.id,object:d,geometry:f,material:m,groupOrder:g,renderOrder:d.renderOrder,z:_,group:p},i[e]=u):(u.id=d.id,u.object=d,u.geometry=f,u.material=m,u.groupOrder=g,u.renderOrder=d.renderOrder,u.z=_,u.group=p),e++,u}function a(d,f,m,g,_,p){const u=o(d,f,m,g,_,p);m.transmission>0?n.push(u):m.transparent===!0?s.push(u):t.push(u)}function c(d,f,m,g,_,p){const u=o(d,f,m,g,_,p);m.transmission>0?n.unshift(u):m.transparent===!0?s.unshift(u):t.unshift(u)}function l(d,f){t.length>1&&t.sort(d||Hg),n.length>1&&n.sort(f||nc),s.length>1&&s.sort(f||nc)}function h(){for(let d=e,f=i.length;d<f;d++){const m=i[d];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:h,sort:l}}function Gg(){let i=new WeakMap;function e(n,s){const r=i.get(n);let o;return r===void 0?(o=new ic,i.set(n,[o])):s>=r.length?(o=new ic,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function Vg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new k,color:new et};break;case"SpotLight":t={position:new k,direction:new k,color:new et,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new k,color:new et,distance:0,decay:0};break;case"HemisphereLight":t={direction:new k,skyColor:new et,groundColor:new et};break;case"RectAreaLight":t={color:new et,position:new k,halfWidth:new k,halfHeight:new k};break}return i[e.id]=t,t}}}function Wg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe};break;case"SpotLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe};break;case"PointLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let jg=0;function Xg(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function $g(i,e){const t=new Vg,n=Wg(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)s.probe.push(new k);const r=new k,o=new vt,a=new vt;function c(h,d){let f=0,m=0,g=0;for(let U=0;U<9;U++)s.probe[U].set(0,0,0);let _=0,p=0,u=0,b=0,x=0,L=0,A=0,R=0,w=0,I=0,y=0;h.sort(Xg);const S=d===!0?Math.PI:1;for(let U=0,$=h.length;U<$;U++){const D=h[U],B=D.color,j=D.intensity,Q=D.distance,K=D.shadow&&D.shadow.map?D.shadow.map.texture:null;if(D.isAmbientLight)f+=B.r*j*S,m+=B.g*j*S,g+=B.b*j*S;else if(D.isLightProbe){for(let Y=0;Y<9;Y++)s.probe[Y].addScaledVector(D.sh.coefficients[Y],j);y++}else if(D.isDirectionalLight){const Y=t.get(D);if(Y.color.copy(D.color).multiplyScalar(D.intensity*S),D.castShadow){const J=D.shadow,ee=n.get(D);ee.shadowBias=J.bias,ee.shadowNormalBias=J.normalBias,ee.shadowRadius=J.radius,ee.shadowMapSize=J.mapSize,s.directionalShadow[_]=ee,s.directionalShadowMap[_]=K,s.directionalShadowMatrix[_]=D.shadow.matrix,L++}s.directional[_]=Y,_++}else if(D.isSpotLight){const Y=t.get(D);Y.position.setFromMatrixPosition(D.matrixWorld),Y.color.copy(B).multiplyScalar(j*S),Y.distance=Q,Y.coneCos=Math.cos(D.angle),Y.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),Y.decay=D.decay,s.spot[u]=Y;const J=D.shadow;if(D.map&&(s.spotLightMap[w]=D.map,w++,J.updateMatrices(D),D.castShadow&&I++),s.spotLightMatrix[u]=J.matrix,D.castShadow){const ee=n.get(D);ee.shadowBias=J.bias,ee.shadowNormalBias=J.normalBias,ee.shadowRadius=J.radius,ee.shadowMapSize=J.mapSize,s.spotShadow[u]=ee,s.spotShadowMap[u]=K,R++}u++}else if(D.isRectAreaLight){const Y=t.get(D);Y.color.copy(B).multiplyScalar(j),Y.halfWidth.set(D.width*.5,0,0),Y.halfHeight.set(0,D.height*.5,0),s.rectArea[b]=Y,b++}else if(D.isPointLight){const Y=t.get(D);if(Y.color.copy(D.color).multiplyScalar(D.intensity*S),Y.distance=D.distance,Y.decay=D.decay,D.castShadow){const J=D.shadow,ee=n.get(D);ee.shadowBias=J.bias,ee.shadowNormalBias=J.normalBias,ee.shadowRadius=J.radius,ee.shadowMapSize=J.mapSize,ee.shadowCameraNear=J.camera.near,ee.shadowCameraFar=J.camera.far,s.pointShadow[p]=ee,s.pointShadowMap[p]=K,s.pointShadowMatrix[p]=D.shadow.matrix,A++}s.point[p]=Y,p++}else if(D.isHemisphereLight){const Y=t.get(D);Y.skyColor.copy(D.color).multiplyScalar(j*S),Y.groundColor.copy(D.groundColor).multiplyScalar(j*S),s.hemi[x]=Y,x++}}b>0&&(e.isWebGL2?i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=le.LTC_FLOAT_1,s.rectAreaLTC2=le.LTC_FLOAT_2):(s.rectAreaLTC1=le.LTC_HALF_1,s.rectAreaLTC2=le.LTC_HALF_2):i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=le.LTC_FLOAT_1,s.rectAreaLTC2=le.LTC_FLOAT_2):i.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=le.LTC_HALF_1,s.rectAreaLTC2=le.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=f,s.ambient[1]=m,s.ambient[2]=g;const F=s.hash;(F.directionalLength!==_||F.pointLength!==p||F.spotLength!==u||F.rectAreaLength!==b||F.hemiLength!==x||F.numDirectionalShadows!==L||F.numPointShadows!==A||F.numSpotShadows!==R||F.numSpotMaps!==w||F.numLightProbes!==y)&&(s.directional.length=_,s.spot.length=u,s.rectArea.length=b,s.point.length=p,s.hemi.length=x,s.directionalShadow.length=L,s.directionalShadowMap.length=L,s.pointShadow.length=A,s.pointShadowMap.length=A,s.spotShadow.length=R,s.spotShadowMap.length=R,s.directionalShadowMatrix.length=L,s.pointShadowMatrix.length=A,s.spotLightMatrix.length=R+w-I,s.spotLightMap.length=w,s.numSpotLightShadowsWithMaps=I,s.numLightProbes=y,F.directionalLength=_,F.pointLength=p,F.spotLength=u,F.rectAreaLength=b,F.hemiLength=x,F.numDirectionalShadows=L,F.numPointShadows=A,F.numSpotShadows=R,F.numSpotMaps=w,F.numLightProbes=y,s.version=jg++)}function l(h,d){let f=0,m=0,g=0,_=0,p=0;const u=d.matrixWorldInverse;for(let b=0,x=h.length;b<x;b++){const L=h[b];if(L.isDirectionalLight){const A=s.directional[f];A.direction.setFromMatrixPosition(L.matrixWorld),r.setFromMatrixPosition(L.target.matrixWorld),A.direction.sub(r),A.direction.transformDirection(u),f++}else if(L.isSpotLight){const A=s.spot[g];A.position.setFromMatrixPosition(L.matrixWorld),A.position.applyMatrix4(u),A.direction.setFromMatrixPosition(L.matrixWorld),r.setFromMatrixPosition(L.target.matrixWorld),A.direction.sub(r),A.direction.transformDirection(u),g++}else if(L.isRectAreaLight){const A=s.rectArea[_];A.position.setFromMatrixPosition(L.matrixWorld),A.position.applyMatrix4(u),a.identity(),o.copy(L.matrixWorld),o.premultiply(u),a.extractRotation(o),A.halfWidth.set(L.width*.5,0,0),A.halfHeight.set(0,L.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),_++}else if(L.isPointLight){const A=s.point[m];A.position.setFromMatrixPosition(L.matrixWorld),A.position.applyMatrix4(u),m++}else if(L.isHemisphereLight){const A=s.hemi[p];A.direction.setFromMatrixPosition(L.matrixWorld),A.direction.transformDirection(u),p++}}}return{setup:c,setupView:l,state:s}}function sc(i,e){const t=new $g(i,e),n=[],s=[];function r(){n.length=0,s.length=0}function o(d){n.push(d)}function a(d){s.push(d)}function c(d){t.setup(n,d)}function l(d){t.setupView(n,d)}return{init:r,state:{lightsArray:n,shadowsArray:s,lights:t},setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function qg(i,e){let t=new WeakMap;function n(r,o=0){const a=t.get(r);let c;return a===void 0?(c=new sc(i,e),t.set(r,[c])):o>=a.length?(c=new sc(i,e),a.push(c)):c=a[o],c}function s(){t=new WeakMap}return{get:n,dispose:s}}class Yg extends Pi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Gu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Kg extends Pi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const Zg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Jg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Qg(i,e,t){let n=new xl;const s=new qe,r=new qe,o=new Et,a=new Yg({depthPacking:Vu}),c=new Kg,l={},h=t.maxTextureSize,d={[Nn]:kt,[kt]:Nn,[vn]:vn},f=new Kn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new qe},radius:{value:4}},vertexShader:Zg,fragmentShader:Jg}),m=f.clone();m.defines.HORIZONTAL_PASS=1;const g=new Bt;g.setAttribute("position",new jt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new un(g,f),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Kc;let u=this.type;this.render=function(R,w,I){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||R.length===0)return;const y=i.getRenderTarget(),S=i.getActiveCubeFace(),F=i.getActiveMipmapLevel(),U=i.state;U.setBlending(Cn),U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);const $=u!==_n&&this.type===_n,D=u===_n&&this.type!==_n;for(let B=0,j=R.length;B<j;B++){const Q=R[B],K=Q.shadow;if(K===void 0){console.warn("THREE.WebGLShadowMap:",Q,"has no shadow.");continue}if(K.autoUpdate===!1&&K.needsUpdate===!1)continue;s.copy(K.mapSize);const Y=K.getFrameExtents();if(s.multiply(Y),r.copy(K.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/Y.x),s.x=r.x*Y.x,K.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/Y.y),s.y=r.y*Y.y,K.mapSize.y=r.y)),K.map===null||$===!0||D===!0){const ee=this.type!==_n?{minFilter:Dt,magFilter:Dt}:{};K.map!==null&&K.map.dispose(),K.map=new qn(s.x,s.y,ee),K.map.texture.name=Q.name+".shadowMap",K.camera.updateProjectionMatrix()}i.setRenderTarget(K.map),i.clear();const J=K.getViewportCount();for(let ee=0;ee<J;ee++){const ue=K.getViewport(ee);o.set(r.x*ue.x,r.y*ue.y,r.x*ue.z,r.y*ue.w),U.viewport(o),K.updateMatrices(Q,ee),n=K.getFrustum(),L(w,I,K.camera,Q,this.type)}K.isPointLightShadow!==!0&&this.type===_n&&b(K,I),K.needsUpdate=!1}u=this.type,p.needsUpdate=!1,i.setRenderTarget(y,S,F)};function b(R,w){const I=e.update(_);f.defines.VSM_SAMPLES!==R.blurSamples&&(f.defines.VSM_SAMPLES=R.blurSamples,m.defines.VSM_SAMPLES=R.blurSamples,f.needsUpdate=!0,m.needsUpdate=!0),R.mapPass===null&&(R.mapPass=new qn(s.x,s.y)),f.uniforms.shadow_pass.value=R.map.texture,f.uniforms.resolution.value=R.mapSize,f.uniforms.radius.value=R.radius,i.setRenderTarget(R.mapPass),i.clear(),i.renderBufferDirect(w,null,I,f,_,null),m.uniforms.shadow_pass.value=R.mapPass.texture,m.uniforms.resolution.value=R.mapSize,m.uniforms.radius.value=R.radius,i.setRenderTarget(R.map),i.clear(),i.renderBufferDirect(w,null,I,m,_,null)}function x(R,w,I,y){let S=null;const F=I.isPointLight===!0?R.customDistanceMaterial:R.customDepthMaterial;if(F!==void 0)S=F;else if(S=I.isPointLight===!0?c:a,i.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0){const U=S.uuid,$=w.uuid;let D=l[U];D===void 0&&(D={},l[U]=D);let B=D[$];B===void 0&&(B=S.clone(),D[$]=B,w.addEventListener("dispose",A)),S=B}if(S.visible=w.visible,S.wireframe=w.wireframe,y===_n?S.side=w.shadowSide!==null?w.shadowSide:w.side:S.side=w.shadowSide!==null?w.shadowSide:d[w.side],S.alphaMap=w.alphaMap,S.alphaTest=w.alphaTest,S.map=w.map,S.clipShadows=w.clipShadows,S.clippingPlanes=w.clippingPlanes,S.clipIntersection=w.clipIntersection,S.displacementMap=w.displacementMap,S.displacementScale=w.displacementScale,S.displacementBias=w.displacementBias,S.wireframeLinewidth=w.wireframeLinewidth,S.linewidth=w.linewidth,I.isPointLight===!0&&S.isMeshDistanceMaterial===!0){const U=i.properties.get(S);U.light=I}return S}function L(R,w,I,y,S){if(R.visible===!1)return;if(R.layers.test(w.layers)&&(R.isMesh||R.isLine||R.isPoints)&&(R.castShadow||R.receiveShadow&&S===_n)&&(!R.frustumCulled||n.intersectsObject(R))){R.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,R.matrixWorld);const $=e.update(R),D=R.material;if(Array.isArray(D)){const B=$.groups;for(let j=0,Q=B.length;j<Q;j++){const K=B[j],Y=D[K.materialIndex];if(Y&&Y.visible){const J=x(R,Y,y,S);R.onBeforeShadow(i,R,w,I,$,J,K),i.renderBufferDirect(I,null,$,J,R,K),R.onAfterShadow(i,R,w,I,$,J,K)}}}else if(D.visible){const B=x(R,D,y,S);R.onBeforeShadow(i,R,w,I,$,B,null),i.renderBufferDirect(I,null,$,B,R,null),R.onAfterShadow(i,R,w,I,$,B,null)}}const U=R.children;for(let $=0,D=U.length;$<D;$++)L(U[$],w,I,y,S)}function A(R){R.target.removeEventListener("dispose",A);for(const I in l){const y=l[I],S=R.target.uuid;S in y&&(y[S].dispose(),delete y[S])}}}function e_(i,e,t){const n=t.isWebGL2;function s(){let N=!1;const oe=new Et;let he=null;const Pe=new Et(0,0,0,0);return{setMask:function(Ce){he!==Ce&&!N&&(i.colorMask(Ce,Ce,Ce,Ce),he=Ce)},setLocked:function(Ce){N=Ce},setClear:function(Ce,Ke,je,ct,lt){lt===!0&&(Ce*=ct,Ke*=ct,je*=ct),oe.set(Ce,Ke,je,ct),Pe.equals(oe)===!1&&(i.clearColor(Ce,Ke,je,ct),Pe.copy(oe))},reset:function(){N=!1,he=null,Pe.set(-1,0,0,0)}}}function r(){let N=!1,oe=null,he=null,Pe=null;return{setTest:function(Ce){Ce?ke(i.DEPTH_TEST):Le(i.DEPTH_TEST)},setMask:function(Ce){oe!==Ce&&!N&&(i.depthMask(Ce),oe=Ce)},setFunc:function(Ce){if(he!==Ce){switch(Ce){case vu:i.depthFunc(i.NEVER);break;case xu:i.depthFunc(i.ALWAYS);break;case yu:i.depthFunc(i.LESS);break;case Zs:i.depthFunc(i.LEQUAL);break;case Mu:i.depthFunc(i.EQUAL);break;case Su:i.depthFunc(i.GEQUAL);break;case bu:i.depthFunc(i.GREATER);break;case Eu:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}he=Ce}},setLocked:function(Ce){N=Ce},setClear:function(Ce){Pe!==Ce&&(i.clearDepth(Ce),Pe=Ce)},reset:function(){N=!1,oe=null,he=null,Pe=null}}}function o(){let N=!1,oe=null,he=null,Pe=null,Ce=null,Ke=null,je=null,ct=null,lt=null;return{setTest:function(Qe){N||(Qe?ke(i.STENCIL_TEST):Le(i.STENCIL_TEST))},setMask:function(Qe){oe!==Qe&&!N&&(i.stencilMask(Qe),oe=Qe)},setFunc:function(Qe,Fe,Rt){(he!==Qe||Pe!==Fe||Ce!==Rt)&&(i.stencilFunc(Qe,Fe,Rt),he=Qe,Pe=Fe,Ce=Rt)},setOp:function(Qe,Fe,Rt){(Ke!==Qe||je!==Fe||ct!==Rt)&&(i.stencilOp(Qe,Fe,Rt),Ke=Qe,je=Fe,ct=Rt)},setLocked:function(Qe){N=Qe},setClear:function(Qe){lt!==Qe&&(i.clearStencil(Qe),lt=Qe)},reset:function(){N=!1,oe=null,he=null,Pe=null,Ce=null,Ke=null,je=null,ct=null,lt=null}}}const a=new s,c=new r,l=new o,h=new WeakMap,d=new WeakMap;let f={},m={},g=new WeakMap,_=[],p=null,u=!1,b=null,x=null,L=null,A=null,R=null,w=null,I=null,y=new et(0,0,0),S=0,F=!1,U=null,$=null,D=null,B=null,j=null;const Q=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let K=!1,Y=0;const J=i.getParameter(i.VERSION);J.indexOf("WebGL")!==-1?(Y=parseFloat(/^WebGL (\d)/.exec(J)[1]),K=Y>=1):J.indexOf("OpenGL ES")!==-1&&(Y=parseFloat(/^OpenGL ES (\d)/.exec(J)[1]),K=Y>=2);let ee=null,ue={};const X=i.getParameter(i.SCISSOR_BOX),q=i.getParameter(i.VIEWPORT),fe=new Et().fromArray(X),ye=new Et().fromArray(q);function Te(N,oe,he,Pe){const Ce=new Uint8Array(4),Ke=i.createTexture();i.bindTexture(N,Ke),i.texParameteri(N,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(N,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let je=0;je<he;je++)n&&(N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY)?i.texImage3D(oe,0,i.RGBA,1,1,Pe,0,i.RGBA,i.UNSIGNED_BYTE,Ce):i.texImage2D(oe+je,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Ce);return Ke}const Oe={};Oe[i.TEXTURE_2D]=Te(i.TEXTURE_2D,i.TEXTURE_2D,1),Oe[i.TEXTURE_CUBE_MAP]=Te(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(Oe[i.TEXTURE_2D_ARRAY]=Te(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Oe[i.TEXTURE_3D]=Te(i.TEXTURE_3D,i.TEXTURE_3D,1,1)),a.setClear(0,0,0,1),c.setClear(1),l.setClear(0),ke(i.DEPTH_TEST),c.setFunc(Zs),De(!1),E(ka),ke(i.CULL_FACE),ve(Cn);function ke(N){f[N]!==!0&&(i.enable(N),f[N]=!0)}function Le(N){f[N]!==!1&&(i.disable(N),f[N]=!1)}function Ye(N,oe){return m[N]!==oe?(i.bindFramebuffer(N,oe),m[N]=oe,n&&(N===i.DRAW_FRAMEBUFFER&&(m[i.FRAMEBUFFER]=oe),N===i.FRAMEBUFFER&&(m[i.DRAW_FRAMEBUFFER]=oe)),!0):!1}function G(N,oe){let he=_,Pe=!1;if(N)if(he=g.get(oe),he===void 0&&(he=[],g.set(oe,he)),N.isWebGLMultipleRenderTargets){const Ce=N.texture;if(he.length!==Ce.length||he[0]!==i.COLOR_ATTACHMENT0){for(let Ke=0,je=Ce.length;Ke<je;Ke++)he[Ke]=i.COLOR_ATTACHMENT0+Ke;he.length=Ce.length,Pe=!0}}else he[0]!==i.COLOR_ATTACHMENT0&&(he[0]=i.COLOR_ATTACHMENT0,Pe=!0);else he[0]!==i.BACK&&(he[0]=i.BACK,Pe=!0);Pe&&(t.isWebGL2?i.drawBuffers(he):e.get("WEBGL_draw_buffers").drawBuffersWEBGL(he))}function gt(N){return p!==N?(i.useProgram(N),p=N,!0):!1}const Ae={[Hn]:i.FUNC_ADD,[iu]:i.FUNC_SUBTRACT,[su]:i.FUNC_REVERSE_SUBTRACT};if(n)Ae[Ga]=i.MIN,Ae[Va]=i.MAX;else{const N=e.get("EXT_blend_minmax");N!==null&&(Ae[Ga]=N.MIN_EXT,Ae[Va]=N.MAX_EXT)}const Ue={[ru]:i.ZERO,[au]:i.ONE,[ou]:i.SRC_COLOR,[na]:i.SRC_ALPHA,[fu]:i.SRC_ALPHA_SATURATE,[uu]:i.DST_COLOR,[lu]:i.DST_ALPHA,[cu]:i.ONE_MINUS_SRC_COLOR,[ia]:i.ONE_MINUS_SRC_ALPHA,[du]:i.ONE_MINUS_DST_COLOR,[hu]:i.ONE_MINUS_DST_ALPHA,[pu]:i.CONSTANT_COLOR,[mu]:i.ONE_MINUS_CONSTANT_COLOR,[gu]:i.CONSTANT_ALPHA,[_u]:i.ONE_MINUS_CONSTANT_ALPHA};function ve(N,oe,he,Pe,Ce,Ke,je,ct,lt,Qe){if(N===Cn){u===!0&&(Le(i.BLEND),u=!1);return}if(u===!1&&(ke(i.BLEND),u=!0),N!==nu){if(N!==b||Qe!==F){if((x!==Hn||R!==Hn)&&(i.blendEquation(i.FUNC_ADD),x=Hn,R=Hn),Qe)switch(N){case Ti:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ba:i.blendFunc(i.ONE,i.ONE);break;case za:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Ha:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}else switch(N){case Ti:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ba:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case za:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Ha:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}L=null,A=null,w=null,I=null,y.set(0,0,0),S=0,b=N,F=Qe}return}Ce=Ce||oe,Ke=Ke||he,je=je||Pe,(oe!==x||Ce!==R)&&(i.blendEquationSeparate(Ae[oe],Ae[Ce]),x=oe,R=Ce),(he!==L||Pe!==A||Ke!==w||je!==I)&&(i.blendFuncSeparate(Ue[he],Ue[Pe],Ue[Ke],Ue[je]),L=he,A=Pe,w=Ke,I=je),(ct.equals(y)===!1||lt!==S)&&(i.blendColor(ct.r,ct.g,ct.b,lt),y.copy(ct),S=lt),b=N,F=!1}function nt(N,oe){N.side===vn?Le(i.CULL_FACE):ke(i.CULL_FACE);let he=N.side===kt;oe&&(he=!he),De(he),N.blending===Ti&&N.transparent===!1?ve(Cn):ve(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),c.setFunc(N.depthFunc),c.setTest(N.depthTest),c.setMask(N.depthWrite),a.setMask(N.colorWrite);const Pe=N.stencilWrite;l.setTest(Pe),Pe&&(l.setMask(N.stencilWriteMask),l.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),l.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),H(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?ke(i.SAMPLE_ALPHA_TO_COVERAGE):Le(i.SAMPLE_ALPHA_TO_COVERAGE)}function De(N){U!==N&&(N?i.frontFace(i.CW):i.frontFace(i.CCW),U=N)}function E(N){N!==Qh?(ke(i.CULL_FACE),N!==$&&(N===ka?i.cullFace(i.BACK):N===eu?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Le(i.CULL_FACE),$=N}function M(N){N!==D&&(K&&i.lineWidth(N),D=N)}function H(N,oe,he){N?(ke(i.POLYGON_OFFSET_FILL),(B!==oe||j!==he)&&(i.polygonOffset(oe,he),B=oe,j=he)):Le(i.POLYGON_OFFSET_FILL)}function ie(N){N?ke(i.SCISSOR_TEST):Le(i.SCISSOR_TEST)}function te(N){N===void 0&&(N=i.TEXTURE0+Q-1),ee!==N&&(i.activeTexture(N),ee=N)}function se(N,oe,he){he===void 0&&(ee===null?he=i.TEXTURE0+Q-1:he=ee);let Pe=ue[he];Pe===void 0&&(Pe={type:void 0,texture:void 0},ue[he]=Pe),(Pe.type!==N||Pe.texture!==oe)&&(ee!==he&&(i.activeTexture(he),ee=he),i.bindTexture(N,oe||Oe[N]),Pe.type=N,Pe.texture=oe)}function be(){const N=ue[ee];N!==void 0&&N.type!==void 0&&(i.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function de(){try{i.compressedTexImage2D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function me(){try{i.compressedTexImage3D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Re(){try{i.texSubImage2D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Ie(){try{i.texSubImage3D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Z(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function tt(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Ve(){try{i.texStorage2D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Me(){try{i.texStorage3D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Se(){try{i.texImage2D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function pe(){try{i.texImage3D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function C(N){fe.equals(N)===!1&&(i.scissor(N.x,N.y,N.z,N.w),fe.copy(N))}function ae(N){ye.equals(N)===!1&&(i.viewport(N.x,N.y,N.z,N.w),ye.copy(N))}function Ee(N,oe){let he=d.get(oe);he===void 0&&(he=new WeakMap,d.set(oe,he));let Pe=he.get(N);Pe===void 0&&(Pe=i.getUniformBlockIndex(oe,N.name),he.set(N,Pe))}function _e(N,oe){const Pe=d.get(oe).get(N);h.get(oe)!==Pe&&(i.uniformBlockBinding(oe,Pe,N.__bindingPointIndex),h.set(oe,Pe))}function ne(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),n===!0&&(i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null)),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),f={},ee=null,ue={},m={},g=new WeakMap,_=[],p=null,u=!1,b=null,x=null,L=null,A=null,R=null,w=null,I=null,y=new et(0,0,0),S=0,F=!1,U=null,$=null,D=null,B=null,j=null,fe.set(0,0,i.canvas.width,i.canvas.height),ye.set(0,0,i.canvas.width,i.canvas.height),a.reset(),c.reset(),l.reset()}return{buffers:{color:a,depth:c,stencil:l},enable:ke,disable:Le,bindFramebuffer:Ye,drawBuffers:G,useProgram:gt,setBlending:ve,setMaterial:nt,setFlipSided:De,setCullFace:E,setLineWidth:M,setPolygonOffset:H,setScissorTest:ie,activeTexture:te,bindTexture:se,unbindTexture:be,compressedTexImage2D:de,compressedTexImage3D:me,texImage2D:Se,texImage3D:pe,updateUBOMapping:Ee,uniformBlockBinding:_e,texStorage2D:Ve,texStorage3D:Me,texSubImage2D:Re,texSubImage3D:Ie,compressedTexSubImage2D:Z,compressedTexSubImage3D:tt,scissor:C,viewport:ae,reset:ne}}function t_(i,e,t,n,s,r,o){const a=s.isWebGL2,c=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new WeakMap;let d;const f=new WeakMap;let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(E,M){return m?new OffscreenCanvas(E,M):nr("canvas")}function _(E,M,H,ie){let te=1;if((E.width>ie||E.height>ie)&&(te=ie/Math.max(E.width,E.height)),te<1||M===!0)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap){const se=M?ha:Math.floor,be=se(te*E.width),de=se(te*E.height);d===void 0&&(d=g(be,de));const me=H?g(be,de):d;return me.width=be,me.height=de,me.getContext("2d").drawImage(E,0,0,be,de),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+E.width+"x"+E.height+") to ("+be+"x"+de+")."),me}else return"data"in E&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+E.width+"x"+E.height+")."),E;return E}function p(E){return yo(E.width)&&yo(E.height)}function u(E){return a?!1:E.wrapS!==an||E.wrapT!==an||E.minFilter!==Dt&&E.minFilter!==Kt}function b(E,M){return E.generateMipmaps&&M&&E.minFilter!==Dt&&E.minFilter!==Kt}function x(E){i.generateMipmap(E)}function L(E,M,H,ie,te=!1){if(a===!1)return M;if(E!==null){if(i[E]!==void 0)return i[E];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let se=M;if(M===i.RED&&(H===i.FLOAT&&(se=i.R32F),H===i.HALF_FLOAT&&(se=i.R16F),H===i.UNSIGNED_BYTE&&(se=i.R8)),M===i.RED_INTEGER&&(H===i.UNSIGNED_BYTE&&(se=i.R8UI),H===i.UNSIGNED_SHORT&&(se=i.R16UI),H===i.UNSIGNED_INT&&(se=i.R32UI),H===i.BYTE&&(se=i.R8I),H===i.SHORT&&(se=i.R16I),H===i.INT&&(se=i.R32I)),M===i.RG&&(H===i.FLOAT&&(se=i.RG32F),H===i.HALF_FLOAT&&(se=i.RG16F),H===i.UNSIGNED_BYTE&&(se=i.RG8)),M===i.RGBA){const be=te?Js:at.getTransfer(ie);H===i.FLOAT&&(se=i.RGBA32F),H===i.HALF_FLOAT&&(se=i.RGBA16F),H===i.UNSIGNED_BYTE&&(se=be===ut?i.SRGB8_ALPHA8:i.RGBA8),H===i.UNSIGNED_SHORT_4_4_4_4&&(se=i.RGBA4),H===i.UNSIGNED_SHORT_5_5_5_1&&(se=i.RGB5_A1)}return(se===i.R16F||se===i.R32F||se===i.RG16F||se===i.RG32F||se===i.RGBA16F||se===i.RGBA32F)&&e.get("EXT_color_buffer_float"),se}function A(E,M,H){return b(E,H)===!0||E.isFramebufferTexture&&E.minFilter!==Dt&&E.minFilter!==Kt?Math.log2(Math.max(M.width,M.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?M.mipmaps.length:1}function R(E){return E===Dt||E===Wa||E===mr?i.NEAREST:i.LINEAR}function w(E){const M=E.target;M.removeEventListener("dispose",w),y(M),M.isVideoTexture&&h.delete(M)}function I(E){const M=E.target;M.removeEventListener("dispose",I),F(M)}function y(E){const M=n.get(E);if(M.__webglInit===void 0)return;const H=E.source,ie=f.get(H);if(ie){const te=ie[M.__cacheKey];te.usedTimes--,te.usedTimes===0&&S(E),Object.keys(ie).length===0&&f.delete(H)}n.remove(E)}function S(E){const M=n.get(E);i.deleteTexture(M.__webglTexture);const H=E.source,ie=f.get(H);delete ie[M.__cacheKey],o.memory.textures--}function F(E){const M=E.texture,H=n.get(E),ie=n.get(M);if(ie.__webglTexture!==void 0&&(i.deleteTexture(ie.__webglTexture),o.memory.textures--),E.depthTexture&&E.depthTexture.dispose(),E.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(H.__webglFramebuffer[te]))for(let se=0;se<H.__webglFramebuffer[te].length;se++)i.deleteFramebuffer(H.__webglFramebuffer[te][se]);else i.deleteFramebuffer(H.__webglFramebuffer[te]);H.__webglDepthbuffer&&i.deleteRenderbuffer(H.__webglDepthbuffer[te])}else{if(Array.isArray(H.__webglFramebuffer))for(let te=0;te<H.__webglFramebuffer.length;te++)i.deleteFramebuffer(H.__webglFramebuffer[te]);else i.deleteFramebuffer(H.__webglFramebuffer);if(H.__webglDepthbuffer&&i.deleteRenderbuffer(H.__webglDepthbuffer),H.__webglMultisampledFramebuffer&&i.deleteFramebuffer(H.__webglMultisampledFramebuffer),H.__webglColorRenderbuffer)for(let te=0;te<H.__webglColorRenderbuffer.length;te++)H.__webglColorRenderbuffer[te]&&i.deleteRenderbuffer(H.__webglColorRenderbuffer[te]);H.__webglDepthRenderbuffer&&i.deleteRenderbuffer(H.__webglDepthRenderbuffer)}if(E.isWebGLMultipleRenderTargets)for(let te=0,se=M.length;te<se;te++){const be=n.get(M[te]);be.__webglTexture&&(i.deleteTexture(be.__webglTexture),o.memory.textures--),n.remove(M[te])}n.remove(M),n.remove(E)}let U=0;function $(){U=0}function D(){const E=U;return E>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+s.maxTextures),U+=1,E}function B(E){const M=[];return M.push(E.wrapS),M.push(E.wrapT),M.push(E.wrapR||0),M.push(E.magFilter),M.push(E.minFilter),M.push(E.anisotropy),M.push(E.internalFormat),M.push(E.format),M.push(E.type),M.push(E.generateMipmaps),M.push(E.premultiplyAlpha),M.push(E.flipY),M.push(E.unpackAlignment),M.push(E.colorSpace),M.join()}function j(E,M){const H=n.get(E);if(E.isVideoTexture&&nt(E),E.isRenderTargetTexture===!1&&E.version>0&&H.__version!==E.version){const ie=E.image;if(ie===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ie.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{fe(H,E,M);return}}t.bindTexture(i.TEXTURE_2D,H.__webglTexture,i.TEXTURE0+M)}function Q(E,M){const H=n.get(E);if(E.version>0&&H.__version!==E.version){fe(H,E,M);return}t.bindTexture(i.TEXTURE_2D_ARRAY,H.__webglTexture,i.TEXTURE0+M)}function K(E,M){const H=n.get(E);if(E.version>0&&H.__version!==E.version){fe(H,E,M);return}t.bindTexture(i.TEXTURE_3D,H.__webglTexture,i.TEXTURE0+M)}function Y(E,M){const H=n.get(E);if(E.version>0&&H.__version!==E.version){ye(H,E,M);return}t.bindTexture(i.TEXTURE_CUBE_MAP,H.__webglTexture,i.TEXTURE0+M)}const J={[aa]:i.REPEAT,[an]:i.CLAMP_TO_EDGE,[oa]:i.MIRRORED_REPEAT},ee={[Dt]:i.NEAREST,[Wa]:i.NEAREST_MIPMAP_NEAREST,[mr]:i.NEAREST_MIPMAP_LINEAR,[Kt]:i.LINEAR,[Nu]:i.LINEAR_MIPMAP_NEAREST,[Ji]:i.LINEAR_MIPMAP_LINEAR},ue={[Xu]:i.NEVER,[Ju]:i.ALWAYS,[$u]:i.LESS,[ol]:i.LEQUAL,[qu]:i.EQUAL,[Zu]:i.GEQUAL,[Yu]:i.GREATER,[Ku]:i.NOTEQUAL};function X(E,M,H){if(H?(i.texParameteri(E,i.TEXTURE_WRAP_S,J[M.wrapS]),i.texParameteri(E,i.TEXTURE_WRAP_T,J[M.wrapT]),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,J[M.wrapR]),i.texParameteri(E,i.TEXTURE_MAG_FILTER,ee[M.magFilter]),i.texParameteri(E,i.TEXTURE_MIN_FILTER,ee[M.minFilter])):(i.texParameteri(E,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(E,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,i.CLAMP_TO_EDGE),(M.wrapS!==an||M.wrapT!==an)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),i.texParameteri(E,i.TEXTURE_MAG_FILTER,R(M.magFilter)),i.texParameteri(E,i.TEXTURE_MIN_FILTER,R(M.minFilter)),M.minFilter!==Dt&&M.minFilter!==Kt&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),M.compareFunction&&(i.texParameteri(E,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(E,i.TEXTURE_COMPARE_FUNC,ue[M.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){const ie=e.get("EXT_texture_filter_anisotropic");if(M.magFilter===Dt||M.minFilter!==mr&&M.minFilter!==Ji||M.type===Rn&&e.has("OES_texture_float_linear")===!1||a===!1&&M.type===Qi&&e.has("OES_texture_half_float_linear")===!1)return;(M.anisotropy>1||n.get(M).__currentAnisotropy)&&(i.texParameterf(E,ie.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy)}}function q(E,M){let H=!1;E.__webglInit===void 0&&(E.__webglInit=!0,M.addEventListener("dispose",w));const ie=M.source;let te=f.get(ie);te===void 0&&(te={},f.set(ie,te));const se=B(M);if(se!==E.__cacheKey){te[se]===void 0&&(te[se]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,H=!0),te[se].usedTimes++;const be=te[E.__cacheKey];be!==void 0&&(te[E.__cacheKey].usedTimes--,be.usedTimes===0&&S(M)),E.__cacheKey=se,E.__webglTexture=te[se].texture}return H}function fe(E,M,H){let ie=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(ie=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(ie=i.TEXTURE_3D);const te=q(E,M),se=M.source;t.bindTexture(ie,E.__webglTexture,i.TEXTURE0+H);const be=n.get(se);if(se.version!==be.__version||te===!0){t.activeTexture(i.TEXTURE0+H);const de=at.getPrimaries(at.workingColorSpace),me=M.colorSpace===Qt?null:at.getPrimaries(M.colorSpace),Re=M.colorSpace===Qt||de===me?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Re);const Ie=u(M)&&p(M.image)===!1;let Z=_(M.image,Ie,!1,s.maxTextureSize);Z=De(M,Z);const tt=p(Z)||a,Ve=r.convert(M.format,M.colorSpace);let Me=r.convert(M.type),Se=L(M.internalFormat,Ve,Me,M.colorSpace,M.isVideoTexture);X(ie,M,tt);let pe;const C=M.mipmaps,ae=a&&M.isVideoTexture!==!0&&Se!==rl,Ee=be.__version===void 0||te===!0,_e=A(M,Z,tt);if(M.isDepthTexture)Se=i.DEPTH_COMPONENT,a?M.type===Rn?Se=i.DEPTH_COMPONENT32F:M.type===An?Se=i.DEPTH_COMPONENT24:M.type===Wn?Se=i.DEPTH24_STENCIL8:Se=i.DEPTH_COMPONENT16:M.type===Rn&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),M.format===jn&&Se===i.DEPTH_COMPONENT&&M.type!==xa&&M.type!==An&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),M.type=An,Me=r.convert(M.type)),M.format===Ci&&Se===i.DEPTH_COMPONENT&&(Se=i.DEPTH_STENCIL,M.type!==Wn&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),M.type=Wn,Me=r.convert(M.type))),Ee&&(ae?t.texStorage2D(i.TEXTURE_2D,1,Se,Z.width,Z.height):t.texImage2D(i.TEXTURE_2D,0,Se,Z.width,Z.height,0,Ve,Me,null));else if(M.isDataTexture)if(C.length>0&&tt){ae&&Ee&&t.texStorage2D(i.TEXTURE_2D,_e,Se,C[0].width,C[0].height);for(let ne=0,N=C.length;ne<N;ne++)pe=C[ne],ae?t.texSubImage2D(i.TEXTURE_2D,ne,0,0,pe.width,pe.height,Ve,Me,pe.data):t.texImage2D(i.TEXTURE_2D,ne,Se,pe.width,pe.height,0,Ve,Me,pe.data);M.generateMipmaps=!1}else ae?(Ee&&t.texStorage2D(i.TEXTURE_2D,_e,Se,Z.width,Z.height),t.texSubImage2D(i.TEXTURE_2D,0,0,0,Z.width,Z.height,Ve,Me,Z.data)):t.texImage2D(i.TEXTURE_2D,0,Se,Z.width,Z.height,0,Ve,Me,Z.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){ae&&Ee&&t.texStorage3D(i.TEXTURE_2D_ARRAY,_e,Se,C[0].width,C[0].height,Z.depth);for(let ne=0,N=C.length;ne<N;ne++)pe=C[ne],M.format!==on?Ve!==null?ae?t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,pe.width,pe.height,Z.depth,Ve,pe.data,0,0):t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ne,Se,pe.width,pe.height,Z.depth,0,pe.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ae?t.texSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,pe.width,pe.height,Z.depth,Ve,Me,pe.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ne,Se,pe.width,pe.height,Z.depth,0,Ve,Me,pe.data)}else{ae&&Ee&&t.texStorage2D(i.TEXTURE_2D,_e,Se,C[0].width,C[0].height);for(let ne=0,N=C.length;ne<N;ne++)pe=C[ne],M.format!==on?Ve!==null?ae?t.compressedTexSubImage2D(i.TEXTURE_2D,ne,0,0,pe.width,pe.height,Ve,pe.data):t.compressedTexImage2D(i.TEXTURE_2D,ne,Se,pe.width,pe.height,0,pe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ae?t.texSubImage2D(i.TEXTURE_2D,ne,0,0,pe.width,pe.height,Ve,Me,pe.data):t.texImage2D(i.TEXTURE_2D,ne,Se,pe.width,pe.height,0,Ve,Me,pe.data)}else if(M.isDataArrayTexture)ae?(Ee&&t.texStorage3D(i.TEXTURE_2D_ARRAY,_e,Se,Z.width,Z.height,Z.depth),t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,Ve,Me,Z.data)):t.texImage3D(i.TEXTURE_2D_ARRAY,0,Se,Z.width,Z.height,Z.depth,0,Ve,Me,Z.data);else if(M.isData3DTexture)ae?(Ee&&t.texStorage3D(i.TEXTURE_3D,_e,Se,Z.width,Z.height,Z.depth),t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,Ve,Me,Z.data)):t.texImage3D(i.TEXTURE_3D,0,Se,Z.width,Z.height,Z.depth,0,Ve,Me,Z.data);else if(M.isFramebufferTexture){if(Ee)if(ae)t.texStorage2D(i.TEXTURE_2D,_e,Se,Z.width,Z.height);else{let ne=Z.width,N=Z.height;for(let oe=0;oe<_e;oe++)t.texImage2D(i.TEXTURE_2D,oe,Se,ne,N,0,Ve,Me,null),ne>>=1,N>>=1}}else if(C.length>0&&tt){ae&&Ee&&t.texStorage2D(i.TEXTURE_2D,_e,Se,C[0].width,C[0].height);for(let ne=0,N=C.length;ne<N;ne++)pe=C[ne],ae?t.texSubImage2D(i.TEXTURE_2D,ne,0,0,Ve,Me,pe):t.texImage2D(i.TEXTURE_2D,ne,Se,Ve,Me,pe);M.generateMipmaps=!1}else ae?(Ee&&t.texStorage2D(i.TEXTURE_2D,_e,Se,Z.width,Z.height),t.texSubImage2D(i.TEXTURE_2D,0,0,0,Ve,Me,Z)):t.texImage2D(i.TEXTURE_2D,0,Se,Ve,Me,Z);b(M,tt)&&x(ie),be.__version=se.version,M.onUpdate&&M.onUpdate(M)}E.__version=M.version}function ye(E,M,H){if(M.image.length!==6)return;const ie=q(E,M),te=M.source;t.bindTexture(i.TEXTURE_CUBE_MAP,E.__webglTexture,i.TEXTURE0+H);const se=n.get(te);if(te.version!==se.__version||ie===!0){t.activeTexture(i.TEXTURE0+H);const be=at.getPrimaries(at.workingColorSpace),de=M.colorSpace===Qt?null:at.getPrimaries(M.colorSpace),me=M.colorSpace===Qt||be===de?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,me);const Re=M.isCompressedTexture||M.image[0].isCompressedTexture,Ie=M.image[0]&&M.image[0].isDataTexture,Z=[];for(let ne=0;ne<6;ne++)!Re&&!Ie?Z[ne]=_(M.image[ne],!1,!0,s.maxCubemapSize):Z[ne]=Ie?M.image[ne].image:M.image[ne],Z[ne]=De(M,Z[ne]);const tt=Z[0],Ve=p(tt)||a,Me=r.convert(M.format,M.colorSpace),Se=r.convert(M.type),pe=L(M.internalFormat,Me,Se,M.colorSpace),C=a&&M.isVideoTexture!==!0,ae=se.__version===void 0||ie===!0;let Ee=A(M,tt,Ve);X(i.TEXTURE_CUBE_MAP,M,Ve);let _e;if(Re){C&&ae&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ee,pe,tt.width,tt.height);for(let ne=0;ne<6;ne++){_e=Z[ne].mipmaps;for(let N=0;N<_e.length;N++){const oe=_e[N];M.format!==on?Me!==null?C?t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,N,0,0,oe.width,oe.height,Me,oe.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,N,pe,oe.width,oe.height,0,oe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):C?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,N,0,0,oe.width,oe.height,Me,Se,oe.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,N,pe,oe.width,oe.height,0,Me,Se,oe.data)}}}else{_e=M.mipmaps,C&&ae&&(_e.length>0&&Ee++,t.texStorage2D(i.TEXTURE_CUBE_MAP,Ee,pe,Z[0].width,Z[0].height));for(let ne=0;ne<6;ne++)if(Ie){C?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,Z[ne].width,Z[ne].height,Me,Se,Z[ne].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,pe,Z[ne].width,Z[ne].height,0,Me,Se,Z[ne].data);for(let N=0;N<_e.length;N++){const he=_e[N].image[ne].image;C?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,N+1,0,0,he.width,he.height,Me,Se,he.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,N+1,pe,he.width,he.height,0,Me,Se,he.data)}}else{C?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,Me,Se,Z[ne]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,pe,Me,Se,Z[ne]);for(let N=0;N<_e.length;N++){const oe=_e[N];C?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,N+1,0,0,Me,Se,oe.image[ne]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,N+1,pe,Me,Se,oe.image[ne])}}}b(M,Ve)&&x(i.TEXTURE_CUBE_MAP),se.__version=te.version,M.onUpdate&&M.onUpdate(M)}E.__version=M.version}function Te(E,M,H,ie,te,se){const be=r.convert(H.format,H.colorSpace),de=r.convert(H.type),me=L(H.internalFormat,be,de,H.colorSpace);if(!n.get(M).__hasExternalTextures){const Ie=Math.max(1,M.width>>se),Z=Math.max(1,M.height>>se);te===i.TEXTURE_3D||te===i.TEXTURE_2D_ARRAY?t.texImage3D(te,se,me,Ie,Z,M.depth,0,be,de,null):t.texImage2D(te,se,me,Ie,Z,0,be,de,null)}t.bindFramebuffer(i.FRAMEBUFFER,E),ve(M)?c.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ie,te,n.get(H).__webglTexture,0,Ue(M)):(te===i.TEXTURE_2D||te>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ie,te,n.get(H).__webglTexture,se),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Oe(E,M,H){if(i.bindRenderbuffer(i.RENDERBUFFER,E),M.depthBuffer&&!M.stencilBuffer){let ie=a===!0?i.DEPTH_COMPONENT24:i.DEPTH_COMPONENT16;if(H||ve(M)){const te=M.depthTexture;te&&te.isDepthTexture&&(te.type===Rn?ie=i.DEPTH_COMPONENT32F:te.type===An&&(ie=i.DEPTH_COMPONENT24));const se=Ue(M);ve(M)?c.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,se,ie,M.width,M.height):i.renderbufferStorageMultisample(i.RENDERBUFFER,se,ie,M.width,M.height)}else i.renderbufferStorage(i.RENDERBUFFER,ie,M.width,M.height);i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.RENDERBUFFER,E)}else if(M.depthBuffer&&M.stencilBuffer){const ie=Ue(M);H&&ve(M)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,ie,i.DEPTH24_STENCIL8,M.width,M.height):ve(M)?c.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ie,i.DEPTH24_STENCIL8,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,i.DEPTH_STENCIL,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.RENDERBUFFER,E)}else{const ie=M.isWebGLMultipleRenderTargets===!0?M.texture:[M.texture];for(let te=0;te<ie.length;te++){const se=ie[te],be=r.convert(se.format,se.colorSpace),de=r.convert(se.type),me=L(se.internalFormat,be,de,se.colorSpace),Re=Ue(M);H&&ve(M)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Re,me,M.width,M.height):ve(M)?c.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Re,me,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,me,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function ke(E,M){if(M&&M.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,E),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(M.depthTexture).__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),j(M.depthTexture,0);const ie=n.get(M.depthTexture).__webglTexture,te=Ue(M);if(M.depthTexture.format===jn)ve(M)?c.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ie,0,te):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ie,0);else if(M.depthTexture.format===Ci)ve(M)?c.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ie,0,te):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ie,0);else throw new Error("Unknown depthTexture format")}function Le(E){const M=n.get(E),H=E.isWebGLCubeRenderTarget===!0;if(E.depthTexture&&!M.__autoAllocateDepthBuffer){if(H)throw new Error("target.depthTexture not supported in Cube render targets");ke(M.__webglFramebuffer,E)}else if(H){M.__webglDepthbuffer=[];for(let ie=0;ie<6;ie++)t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[ie]),M.__webglDepthbuffer[ie]=i.createRenderbuffer(),Oe(M.__webglDepthbuffer[ie],E,!1)}else t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer=i.createRenderbuffer(),Oe(M.__webglDepthbuffer,E,!1);t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ye(E,M,H){const ie=n.get(E);M!==void 0&&Te(ie.__webglFramebuffer,E,E.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),H!==void 0&&Le(E)}function G(E){const M=E.texture,H=n.get(E),ie=n.get(M);E.addEventListener("dispose",I),E.isWebGLMultipleRenderTargets!==!0&&(ie.__webglTexture===void 0&&(ie.__webglTexture=i.createTexture()),ie.__version=M.version,o.memory.textures++);const te=E.isWebGLCubeRenderTarget===!0,se=E.isWebGLMultipleRenderTargets===!0,be=p(E)||a;if(te){H.__webglFramebuffer=[];for(let de=0;de<6;de++)if(a&&M.mipmaps&&M.mipmaps.length>0){H.__webglFramebuffer[de]=[];for(let me=0;me<M.mipmaps.length;me++)H.__webglFramebuffer[de][me]=i.createFramebuffer()}else H.__webglFramebuffer[de]=i.createFramebuffer()}else{if(a&&M.mipmaps&&M.mipmaps.length>0){H.__webglFramebuffer=[];for(let de=0;de<M.mipmaps.length;de++)H.__webglFramebuffer[de]=i.createFramebuffer()}else H.__webglFramebuffer=i.createFramebuffer();if(se)if(s.drawBuffers){const de=E.texture;for(let me=0,Re=de.length;me<Re;me++){const Ie=n.get(de[me]);Ie.__webglTexture===void 0&&(Ie.__webglTexture=i.createTexture(),o.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(a&&E.samples>0&&ve(E)===!1){const de=se?M:[M];H.__webglMultisampledFramebuffer=i.createFramebuffer(),H.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let me=0;me<de.length;me++){const Re=de[me];H.__webglColorRenderbuffer[me]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,H.__webglColorRenderbuffer[me]);const Ie=r.convert(Re.format,Re.colorSpace),Z=r.convert(Re.type),tt=L(Re.internalFormat,Ie,Z,Re.colorSpace,E.isXRRenderTarget===!0),Ve=Ue(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,Ve,tt,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.RENDERBUFFER,H.__webglColorRenderbuffer[me])}i.bindRenderbuffer(i.RENDERBUFFER,null),E.depthBuffer&&(H.__webglDepthRenderbuffer=i.createRenderbuffer(),Oe(H.__webglDepthRenderbuffer,E,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(te){t.bindTexture(i.TEXTURE_CUBE_MAP,ie.__webglTexture),X(i.TEXTURE_CUBE_MAP,M,be);for(let de=0;de<6;de++)if(a&&M.mipmaps&&M.mipmaps.length>0)for(let me=0;me<M.mipmaps.length;me++)Te(H.__webglFramebuffer[de][me],E,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+de,me);else Te(H.__webglFramebuffer[de],E,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+de,0);b(M,be)&&x(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(se){const de=E.texture;for(let me=0,Re=de.length;me<Re;me++){const Ie=de[me],Z=n.get(Ie);t.bindTexture(i.TEXTURE_2D,Z.__webglTexture),X(i.TEXTURE_2D,Ie,be),Te(H.__webglFramebuffer,E,Ie,i.COLOR_ATTACHMENT0+me,i.TEXTURE_2D,0),b(Ie,be)&&x(i.TEXTURE_2D)}t.unbindTexture()}else{let de=i.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(a?de=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),t.bindTexture(de,ie.__webglTexture),X(de,M,be),a&&M.mipmaps&&M.mipmaps.length>0)for(let me=0;me<M.mipmaps.length;me++)Te(H.__webglFramebuffer[me],E,M,i.COLOR_ATTACHMENT0,de,me);else Te(H.__webglFramebuffer,E,M,i.COLOR_ATTACHMENT0,de,0);b(M,be)&&x(de),t.unbindTexture()}E.depthBuffer&&Le(E)}function gt(E){const M=p(E)||a,H=E.isWebGLMultipleRenderTargets===!0?E.texture:[E.texture];for(let ie=0,te=H.length;ie<te;ie++){const se=H[ie];if(b(se,M)){const be=E.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,de=n.get(se).__webglTexture;t.bindTexture(be,de),x(be),t.unbindTexture()}}}function Ae(E){if(a&&E.samples>0&&ve(E)===!1){const M=E.isWebGLMultipleRenderTargets?E.texture:[E.texture],H=E.width,ie=E.height;let te=i.COLOR_BUFFER_BIT;const se=[],be=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,de=n.get(E),me=E.isWebGLMultipleRenderTargets===!0;if(me)for(let Re=0;Re<M.length;Re++)t.bindFramebuffer(i.FRAMEBUFFER,de.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Re,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,de.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Re,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,de.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,de.__webglFramebuffer);for(let Re=0;Re<M.length;Re++){se.push(i.COLOR_ATTACHMENT0+Re),E.depthBuffer&&se.push(be);const Ie=de.__ignoreDepthValues!==void 0?de.__ignoreDepthValues:!1;if(Ie===!1&&(E.depthBuffer&&(te|=i.DEPTH_BUFFER_BIT),E.stencilBuffer&&(te|=i.STENCIL_BUFFER_BIT)),me&&i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,de.__webglColorRenderbuffer[Re]),Ie===!0&&(i.invalidateFramebuffer(i.READ_FRAMEBUFFER,[be]),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[be])),me){const Z=n.get(M[Re]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Z,0)}i.blitFramebuffer(0,0,H,ie,0,0,H,ie,te,i.NEAREST),l&&i.invalidateFramebuffer(i.READ_FRAMEBUFFER,se)}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),me)for(let Re=0;Re<M.length;Re++){t.bindFramebuffer(i.FRAMEBUFFER,de.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Re,i.RENDERBUFFER,de.__webglColorRenderbuffer[Re]);const Ie=n.get(M[Re]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,de.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Re,i.TEXTURE_2D,Ie,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,de.__webglMultisampledFramebuffer)}}function Ue(E){return Math.min(s.maxSamples,E.samples)}function ve(E){const M=n.get(E);return a&&E.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function nt(E){const M=o.render.frame;h.get(E)!==M&&(h.set(E,M),E.update())}function De(E,M){const H=E.colorSpace,ie=E.format,te=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||E.format===ca||H!==yn&&H!==Qt&&(at.getTransfer(H)===ut?a===!1?e.has("EXT_sRGB")===!0&&ie===on?(E.format=ca,E.minFilter=Kt,E.generateMipmaps=!1):M=ll.sRGBToLinear(M):(ie!==on||te!==Pn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",H)),M}this.allocateTextureUnit=D,this.resetTextureUnits=$,this.setTexture2D=j,this.setTexture2DArray=Q,this.setTexture3D=K,this.setTextureCube=Y,this.rebindTextures=Ye,this.setupRenderTarget=G,this.updateRenderTargetMipmap=gt,this.updateMultisampleRenderTarget=Ae,this.setupDepthRenderbuffer=Le,this.setupFrameBufferTexture=Te,this.useMultisampledRTT=ve}function n_(i,e,t){const n=t.isWebGL2;function s(r,o=Qt){let a;const c=at.getTransfer(o);if(r===Pn)return i.UNSIGNED_BYTE;if(r===el)return i.UNSIGNED_SHORT_4_4_4_4;if(r===tl)return i.UNSIGNED_SHORT_5_5_5_1;if(r===Uu)return i.BYTE;if(r===Iu)return i.SHORT;if(r===xa)return i.UNSIGNED_SHORT;if(r===Qc)return i.INT;if(r===An)return i.UNSIGNED_INT;if(r===Rn)return i.FLOAT;if(r===Qi)return n?i.HALF_FLOAT:(a=e.get("OES_texture_half_float"),a!==null?a.HALF_FLOAT_OES:null);if(r===Fu)return i.ALPHA;if(r===on)return i.RGBA;if(r===Ou)return i.LUMINANCE;if(r===ku)return i.LUMINANCE_ALPHA;if(r===jn)return i.DEPTH_COMPONENT;if(r===Ci)return i.DEPTH_STENCIL;if(r===ca)return a=e.get("EXT_sRGB"),a!==null?a.SRGB_ALPHA_EXT:null;if(r===Bu)return i.RED;if(r===nl)return i.RED_INTEGER;if(r===zu)return i.RG;if(r===il)return i.RG_INTEGER;if(r===sl)return i.RGBA_INTEGER;if(r===gr||r===_r||r===vr||r===xr)if(c===ut)if(a=e.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(r===gr)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===_r)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===vr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===xr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=e.get("WEBGL_compressed_texture_s3tc"),a!==null){if(r===gr)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===_r)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===vr)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===xr)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===ja||r===Xa||r===$a||r===qa)if(a=e.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(r===ja)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===Xa)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===$a)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===qa)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===rl)return a=e.get("WEBGL_compressed_texture_etc1"),a!==null?a.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===Ya||r===Ka)if(a=e.get("WEBGL_compressed_texture_etc"),a!==null){if(r===Ya)return c===ut?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(r===Ka)return c===ut?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===Za||r===Ja||r===Qa||r===eo||r===to||r===no||r===io||r===so||r===ro||r===ao||r===oo||r===co||r===lo||r===ho)if(a=e.get("WEBGL_compressed_texture_astc"),a!==null){if(r===Za)return c===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===Ja)return c===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===Qa)return c===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===eo)return c===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===to)return c===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===no)return c===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===io)return c===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===so)return c===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===ro)return c===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===ao)return c===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===oo)return c===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===co)return c===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===lo)return c===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===ho)return c===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===yr||r===uo||r===fo)if(a=e.get("EXT_texture_compression_bptc"),a!==null){if(r===yr)return c===ut?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===uo)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===fo)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===Hu||r===po||r===mo||r===go)if(a=e.get("EXT_texture_compression_rgtc"),a!==null){if(r===yr)return a.COMPRESSED_RED_RGTC1_EXT;if(r===po)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===mo)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===go)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===Wn?n?i.UNSIGNED_INT_24_8:(a=e.get("WEBGL_depth_texture"),a!==null?a.UNSIGNED_INT_24_8_WEBGL:null):i[r]!==void 0?i[r]:null}return{convert:s}}class i_ extends Jt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class Ei extends Ut{constructor(){super(),this.isGroup=!0,this.type="Group"}}const s_={type:"move"};class Wr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ei,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ei,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ei,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(const _ of e.hand.values()){const p=t.getJointPose(_,n),u=this._getHandJoint(l,_);p!==null&&(u.matrix.fromArray(p.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=p.radius),u.visible=p!==null}const h=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],f=h.position.distanceTo(d.position),m=.02,g=.005;l.inputState.pinching&&f>m+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&f<=m-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(s_)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Ei;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}class r_ extends Zn{constructor(e,t){super();const n=this;let s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,d=null,f=null,m=null,g=null;const _=t.getContextAttributes();let p=null,u=null;const b=[],x=[],L=new qe;let A=null;const R=new Jt;R.layers.enable(1),R.viewport=new Et;const w=new Jt;w.layers.enable(2),w.viewport=new Et;const I=[R,w],y=new i_;y.layers.enable(1),y.layers.enable(2);let S=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let q=b[X];return q===void 0&&(q=new Wr,b[X]=q),q.getTargetRaySpace()},this.getControllerGrip=function(X){let q=b[X];return q===void 0&&(q=new Wr,b[X]=q),q.getGripSpace()},this.getHand=function(X){let q=b[X];return q===void 0&&(q=new Wr,b[X]=q),q.getHandSpace()};function U(X){const q=x.indexOf(X.inputSource);if(q===-1)return;const fe=b[q];fe!==void 0&&(fe.update(X.inputSource,X.frame,l||o),fe.dispatchEvent({type:X.type,data:X.inputSource}))}function $(){s.removeEventListener("select",U),s.removeEventListener("selectstart",U),s.removeEventListener("selectend",U),s.removeEventListener("squeeze",U),s.removeEventListener("squeezestart",U),s.removeEventListener("squeezeend",U),s.removeEventListener("end",$),s.removeEventListener("inputsourceschange",D);for(let X=0;X<b.length;X++){const q=x[X];q!==null&&(x[X]=null,b[X].disconnect(q))}S=null,F=null,e.setRenderTarget(p),m=null,f=null,d=null,s=null,u=null,ue.stop(),n.isPresenting=!1,e.setPixelRatio(A),e.setSize(L.width,L.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){a=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(X){l=X},this.getBaseLayer=function(){return f!==null?f:m},this.getBinding=function(){return d},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(X){if(s=X,s!==null){if(p=e.getRenderTarget(),s.addEventListener("select",U),s.addEventListener("selectstart",U),s.addEventListener("selectend",U),s.addEventListener("squeeze",U),s.addEventListener("squeezestart",U),s.addEventListener("squeezeend",U),s.addEventListener("end",$),s.addEventListener("inputsourceschange",D),_.xrCompatible!==!0&&await t.makeXRCompatible(),A=e.getPixelRatio(),e.getSize(L),s.renderState.layers===void 0||e.capabilities.isWebGL2===!1){const q={antialias:s.renderState.layers===void 0?_.antialias:!0,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,t,q),s.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),u=new qn(m.framebufferWidth,m.framebufferHeight,{format:on,type:Pn,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil})}else{let q=null,fe=null,ye=null;_.depth&&(ye=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,q=_.stencil?Ci:jn,fe=_.stencil?Wn:An);const Te={colorFormat:t.RGBA8,depthFormat:ye,scaleFactor:r};d=new XRWebGLBinding(s,t),f=d.createProjectionLayer(Te),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),u=new qn(f.textureWidth,f.textureHeight,{format:on,type:Pn,depthTexture:new Ml(f.textureWidth,f.textureHeight,fe,void 0,void 0,void 0,void 0,void 0,void 0,q),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0});const Oe=e.properties.get(u);Oe.__ignoreDepthValues=f.ignoreDepthValues}u.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),ue.setContext(s),ue.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function D(X){for(let q=0;q<X.removed.length;q++){const fe=X.removed[q],ye=x.indexOf(fe);ye>=0&&(x[ye]=null,b[ye].disconnect(fe))}for(let q=0;q<X.added.length;q++){const fe=X.added[q];let ye=x.indexOf(fe);if(ye===-1){for(let Oe=0;Oe<b.length;Oe++)if(Oe>=x.length){x.push(fe),ye=Oe;break}else if(x[Oe]===null){x[Oe]=fe,ye=Oe;break}if(ye===-1)break}const Te=b[ye];Te&&Te.connect(fe)}}const B=new k,j=new k;function Q(X,q,fe){B.setFromMatrixPosition(q.matrixWorld),j.setFromMatrixPosition(fe.matrixWorld);const ye=B.distanceTo(j),Te=q.projectionMatrix.elements,Oe=fe.projectionMatrix.elements,ke=Te[14]/(Te[10]-1),Le=Te[14]/(Te[10]+1),Ye=(Te[9]+1)/Te[5],G=(Te[9]-1)/Te[5],gt=(Te[8]-1)/Te[0],Ae=(Oe[8]+1)/Oe[0],Ue=ke*gt,ve=ke*Ae,nt=ye/(-gt+Ae),De=nt*-gt;q.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(De),X.translateZ(nt),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert();const E=ke+nt,M=Le+nt,H=Ue-De,ie=ve+(ye-De),te=Ye*Le/M*E,se=G*Le/M*E;X.projectionMatrix.makePerspective(H,ie,te,se,E,M),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}function K(X,q){q===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(q.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(s===null)return;y.near=w.near=R.near=X.near,y.far=w.far=R.far=X.far,(S!==y.near||F!==y.far)&&(s.updateRenderState({depthNear:y.near,depthFar:y.far}),S=y.near,F=y.far);const q=X.parent,fe=y.cameras;K(y,q);for(let ye=0;ye<fe.length;ye++)K(fe[ye],q);fe.length===2?Q(y,R,w):y.projectionMatrix.copy(R.projectionMatrix),Y(X,y,q)};function Y(X,q,fe){fe===null?X.matrix.copy(q.matrixWorld):(X.matrix.copy(fe.matrixWorld),X.matrix.invert(),X.matrix.multiply(q.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(q.projectionMatrix),X.projectionMatrixInverse.copy(q.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=la*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(f===null&&m===null))return c},this.setFoveation=function(X){c=X,f!==null&&(f.fixedFoveation=X),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=X)};let J=null;function ee(X,q){if(h=q.getViewerPose(l||o),g=q,h!==null){const fe=h.views;m!==null&&(e.setRenderTargetFramebuffer(u,m.framebuffer),e.setRenderTarget(u));let ye=!1;fe.length!==y.cameras.length&&(y.cameras.length=0,ye=!0);for(let Te=0;Te<fe.length;Te++){const Oe=fe[Te];let ke=null;if(m!==null)ke=m.getViewport(Oe);else{const Ye=d.getViewSubImage(f,Oe);ke=Ye.viewport,Te===0&&(e.setRenderTargetTextures(u,Ye.colorTexture,f.ignoreDepthValues?void 0:Ye.depthStencilTexture),e.setRenderTarget(u))}let Le=I[Te];Le===void 0&&(Le=new Jt,Le.layers.enable(Te),Le.viewport=new Et,I[Te]=Le),Le.matrix.fromArray(Oe.transform.matrix),Le.matrix.decompose(Le.position,Le.quaternion,Le.scale),Le.projectionMatrix.fromArray(Oe.projectionMatrix),Le.projectionMatrixInverse.copy(Le.projectionMatrix).invert(),Le.viewport.set(ke.x,ke.y,ke.width,ke.height),Te===0&&(y.matrix.copy(Le.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),ye===!0&&y.cameras.push(Le)}}for(let fe=0;fe<b.length;fe++){const ye=x[fe],Te=b[fe];ye!==null&&Te!==void 0&&Te.update(ye,q,l||o)}J&&J(X,q),q.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:q}),g=null}const ue=new yl;ue.setAnimationLoop(ee),this.setAnimationLoop=function(X){J=X},this.dispose=function(){}}}function a_(i,e){function t(p,u){p.matrixAutoUpdate===!0&&p.updateMatrix(),u.value.copy(p.matrix)}function n(p,u){u.color.getRGB(p.fogColor.value,gl(i)),u.isFog?(p.fogNear.value=u.near,p.fogFar.value=u.far):u.isFogExp2&&(p.fogDensity.value=u.density)}function s(p,u,b,x,L){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(p,u):u.isMeshToonMaterial?(r(p,u),d(p,u)):u.isMeshPhongMaterial?(r(p,u),h(p,u)):u.isMeshStandardMaterial?(r(p,u),f(p,u),u.isMeshPhysicalMaterial&&m(p,u,L)):u.isMeshMatcapMaterial?(r(p,u),g(p,u)):u.isMeshDepthMaterial?r(p,u):u.isMeshDistanceMaterial?(r(p,u),_(p,u)):u.isMeshNormalMaterial?r(p,u):u.isLineBasicMaterial?(o(p,u),u.isLineDashedMaterial&&a(p,u)):u.isPointsMaterial?c(p,u,b,x):u.isSpriteMaterial?l(p,u):u.isShadowMaterial?(p.color.value.copy(u.color),p.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(p,u){p.opacity.value=u.opacity,u.color&&p.diffuse.value.copy(u.color),u.emissive&&p.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(p.map.value=u.map,t(u.map,p.mapTransform)),u.alphaMap&&(p.alphaMap.value=u.alphaMap,t(u.alphaMap,p.alphaMapTransform)),u.bumpMap&&(p.bumpMap.value=u.bumpMap,t(u.bumpMap,p.bumpMapTransform),p.bumpScale.value=u.bumpScale,u.side===kt&&(p.bumpScale.value*=-1)),u.normalMap&&(p.normalMap.value=u.normalMap,t(u.normalMap,p.normalMapTransform),p.normalScale.value.copy(u.normalScale),u.side===kt&&p.normalScale.value.negate()),u.displacementMap&&(p.displacementMap.value=u.displacementMap,t(u.displacementMap,p.displacementMapTransform),p.displacementScale.value=u.displacementScale,p.displacementBias.value=u.displacementBias),u.emissiveMap&&(p.emissiveMap.value=u.emissiveMap,t(u.emissiveMap,p.emissiveMapTransform)),u.specularMap&&(p.specularMap.value=u.specularMap,t(u.specularMap,p.specularMapTransform)),u.alphaTest>0&&(p.alphaTest.value=u.alphaTest);const b=e.get(u).envMap;if(b&&(p.envMap.value=b,p.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=u.reflectivity,p.ior.value=u.ior,p.refractionRatio.value=u.refractionRatio),u.lightMap){p.lightMap.value=u.lightMap;const x=i._useLegacyLights===!0?Math.PI:1;p.lightMapIntensity.value=u.lightMapIntensity*x,t(u.lightMap,p.lightMapTransform)}u.aoMap&&(p.aoMap.value=u.aoMap,p.aoMapIntensity.value=u.aoMapIntensity,t(u.aoMap,p.aoMapTransform))}function o(p,u){p.diffuse.value.copy(u.color),p.opacity.value=u.opacity,u.map&&(p.map.value=u.map,t(u.map,p.mapTransform))}function a(p,u){p.dashSize.value=u.dashSize,p.totalSize.value=u.dashSize+u.gapSize,p.scale.value=u.scale}function c(p,u,b,x){p.diffuse.value.copy(u.color),p.opacity.value=u.opacity,p.size.value=u.size*b,p.scale.value=x*.5,u.map&&(p.map.value=u.map,t(u.map,p.uvTransform)),u.alphaMap&&(p.alphaMap.value=u.alphaMap,t(u.alphaMap,p.alphaMapTransform)),u.alphaTest>0&&(p.alphaTest.value=u.alphaTest)}function l(p,u){p.diffuse.value.copy(u.color),p.opacity.value=u.opacity,p.rotation.value=u.rotation,u.map&&(p.map.value=u.map,t(u.map,p.mapTransform)),u.alphaMap&&(p.alphaMap.value=u.alphaMap,t(u.alphaMap,p.alphaMapTransform)),u.alphaTest>0&&(p.alphaTest.value=u.alphaTest)}function h(p,u){p.specular.value.copy(u.specular),p.shininess.value=Math.max(u.shininess,1e-4)}function d(p,u){u.gradientMap&&(p.gradientMap.value=u.gradientMap)}function f(p,u){p.metalness.value=u.metalness,u.metalnessMap&&(p.metalnessMap.value=u.metalnessMap,t(u.metalnessMap,p.metalnessMapTransform)),p.roughness.value=u.roughness,u.roughnessMap&&(p.roughnessMap.value=u.roughnessMap,t(u.roughnessMap,p.roughnessMapTransform)),e.get(u).envMap&&(p.envMapIntensity.value=u.envMapIntensity)}function m(p,u,b){p.ior.value=u.ior,u.sheen>0&&(p.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),p.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(p.sheenColorMap.value=u.sheenColorMap,t(u.sheenColorMap,p.sheenColorMapTransform)),u.sheenRoughnessMap&&(p.sheenRoughnessMap.value=u.sheenRoughnessMap,t(u.sheenRoughnessMap,p.sheenRoughnessMapTransform))),u.clearcoat>0&&(p.clearcoat.value=u.clearcoat,p.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(p.clearcoatMap.value=u.clearcoatMap,t(u.clearcoatMap,p.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,t(u.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(p.clearcoatNormalMap.value=u.clearcoatNormalMap,t(u.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===kt&&p.clearcoatNormalScale.value.negate())),u.iridescence>0&&(p.iridescence.value=u.iridescence,p.iridescenceIOR.value=u.iridescenceIOR,p.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(p.iridescenceMap.value=u.iridescenceMap,t(u.iridescenceMap,p.iridescenceMapTransform)),u.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=u.iridescenceThicknessMap,t(u.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),u.transmission>0&&(p.transmission.value=u.transmission,p.transmissionSamplerMap.value=b.texture,p.transmissionSamplerSize.value.set(b.width,b.height),u.transmissionMap&&(p.transmissionMap.value=u.transmissionMap,t(u.transmissionMap,p.transmissionMapTransform)),p.thickness.value=u.thickness,u.thicknessMap&&(p.thicknessMap.value=u.thicknessMap,t(u.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=u.attenuationDistance,p.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(p.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(p.anisotropyMap.value=u.anisotropyMap,t(u.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=u.specularIntensity,p.specularColor.value.copy(u.specularColor),u.specularColorMap&&(p.specularColorMap.value=u.specularColorMap,t(u.specularColorMap,p.specularColorMapTransform)),u.specularIntensityMap&&(p.specularIntensityMap.value=u.specularIntensityMap,t(u.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,u){u.matcap&&(p.matcap.value=u.matcap)}function _(p,u){const b=e.get(u).light;p.referencePosition.value.setFromMatrixPosition(b.matrixWorld),p.nearDistance.value=b.shadow.camera.near,p.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function o_(i,e,t,n){let s={},r={},o=[];const a=t.isWebGL2?i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS):0;function c(b,x){const L=x.program;n.uniformBlockBinding(b,L)}function l(b,x){let L=s[b.id];L===void 0&&(g(b),L=h(b),s[b.id]=L,b.addEventListener("dispose",p));const A=x.program;n.updateUBOMapping(b,A);const R=e.render.frame;r[b.id]!==R&&(f(b),r[b.id]=R)}function h(b){const x=d();b.__bindingPointIndex=x;const L=i.createBuffer(),A=b.__size,R=b.usage;return i.bindBuffer(i.UNIFORM_BUFFER,L),i.bufferData(i.UNIFORM_BUFFER,A,R),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,x,L),L}function d(){for(let b=0;b<a;b++)if(o.indexOf(b)===-1)return o.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(b){const x=s[b.id],L=b.uniforms,A=b.__cache;i.bindBuffer(i.UNIFORM_BUFFER,x);for(let R=0,w=L.length;R<w;R++){const I=Array.isArray(L[R])?L[R]:[L[R]];for(let y=0,S=I.length;y<S;y++){const F=I[y];if(m(F,R,y,A)===!0){const U=F.__offset,$=Array.isArray(F.value)?F.value:[F.value];let D=0;for(let B=0;B<$.length;B++){const j=$[B],Q=_(j);typeof j=="number"||typeof j=="boolean"?(F.__data[0]=j,i.bufferSubData(i.UNIFORM_BUFFER,U+D,F.__data)):j.isMatrix3?(F.__data[0]=j.elements[0],F.__data[1]=j.elements[1],F.__data[2]=j.elements[2],F.__data[3]=0,F.__data[4]=j.elements[3],F.__data[5]=j.elements[4],F.__data[6]=j.elements[5],F.__data[7]=0,F.__data[8]=j.elements[6],F.__data[9]=j.elements[7],F.__data[10]=j.elements[8],F.__data[11]=0):(j.toArray(F.__data,D),D+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,U,F.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function m(b,x,L,A){const R=b.value,w=x+"_"+L;if(A[w]===void 0)return typeof R=="number"||typeof R=="boolean"?A[w]=R:A[w]=R.clone(),!0;{const I=A[w];if(typeof R=="number"||typeof R=="boolean"){if(I!==R)return A[w]=R,!0}else if(I.equals(R)===!1)return I.copy(R),!0}return!1}function g(b){const x=b.uniforms;let L=0;const A=16;for(let w=0,I=x.length;w<I;w++){const y=Array.isArray(x[w])?x[w]:[x[w]];for(let S=0,F=y.length;S<F;S++){const U=y[S],$=Array.isArray(U.value)?U.value:[U.value];for(let D=0,B=$.length;D<B;D++){const j=$[D],Q=_(j),K=L%A;K!==0&&A-K<Q.boundary&&(L+=A-K),U.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),U.__offset=L,L+=Q.storage}}}const R=L%A;return R>0&&(L+=A-R),b.__size=L,b.__cache={},this}function _(b){const x={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(x.boundary=4,x.storage=4):b.isVector2?(x.boundary=8,x.storage=8):b.isVector3||b.isColor?(x.boundary=16,x.storage=12):b.isVector4?(x.boundary=16,x.storage=16):b.isMatrix3?(x.boundary=48,x.storage=48):b.isMatrix4?(x.boundary=64,x.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),x}function p(b){const x=b.target;x.removeEventListener("dispose",p);const L=o.indexOf(x.__bindingPointIndex);o.splice(L,1),i.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function u(){for(const b in s)i.deleteBuffer(s[b]);o=[],s={},r={}}return{bind:c,update:l,dispose:u}}class Al{constructor(e={}){const{canvas:t=td(),context:n=null,depth:s=!0,stencil:r=!0,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1}=e;this.isWebGLRenderer=!0;let f;n!==null?f=n.getContextAttributes().alpha:f=o;const m=new Uint32Array(4),g=new Int32Array(4);let _=null,p=null;const u=[],b=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=bt,this._useLegacyLights=!1,this.toneMapping=Ln,this.toneMappingExposure=1;const x=this;let L=!1,A=0,R=0,w=null,I=-1,y=null;const S=new Et,F=new Et;let U=null;const $=new et(0);let D=0,B=t.width,j=t.height,Q=1,K=null,Y=null;const J=new Et(0,0,B,j),ee=new Et(0,0,B,j);let ue=!1;const X=new xl;let q=!1,fe=!1,ye=null;const Te=new vt,Oe=new qe,ke=new k,Le={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function Ye(){return w===null?Q:1}let G=n;function gt(T,O){for(let z=0;z<T.length;z++){const W=T[z],V=t.getContext(W,O);if(V!==null)return V}return null}try{const T={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${va}`),t.addEventListener("webglcontextlost",ne,!1),t.addEventListener("webglcontextrestored",N,!1),t.addEventListener("webglcontextcreationerror",oe,!1),G===null){const O=["webgl2","webgl","experimental-webgl"];if(x.isWebGL1Renderer===!0&&O.shift(),G=gt(O,T),G===null)throw gt(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&G instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),G.getShaderPrecisionFormat===void 0&&(G.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(T){throw console.error("THREE.WebGLRenderer: "+T.message),T}let Ae,Ue,ve,nt,De,E,M,H,ie,te,se,be,de,me,Re,Ie,Z,tt,Ve,Me,Se,pe,C,ae;function Ee(){Ae=new _m(G),Ue=new hm(G,Ae,e),Ae.init(Ue),pe=new n_(G,Ae,Ue),ve=new e_(G,Ae,Ue),nt=new ym(G),De=new zg,E=new t_(G,Ae,ve,De,Ue,pe,nt),M=new dm(x),H=new gm(x),ie=new wd(G,Ue),C=new cm(G,Ae,ie,Ue),te=new vm(G,ie,nt,C),se=new Em(G,te,ie,nt),Ve=new bm(G,Ue,E),Ie=new um(De),be=new Bg(x,M,H,Ae,Ue,C,Ie),de=new a_(x,De),me=new Gg,Re=new qg(Ae,Ue),tt=new om(x,M,H,ve,se,f,c),Z=new Qg(x,se,Ue),ae=new o_(G,nt,Ue,ve),Me=new lm(G,Ae,nt,Ue),Se=new xm(G,Ae,nt,Ue),nt.programs=be.programs,x.capabilities=Ue,x.extensions=Ae,x.properties=De,x.renderLists=me,x.shadowMap=Z,x.state=ve,x.info=nt}Ee();const _e=new r_(x,G);this.xr=_e,this.getContext=function(){return G},this.getContextAttributes=function(){return G.getContextAttributes()},this.forceContextLoss=function(){const T=Ae.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){const T=Ae.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return Q},this.setPixelRatio=function(T){T!==void 0&&(Q=T,this.setSize(B,j,!1))},this.getSize=function(T){return T.set(B,j)},this.setSize=function(T,O,z=!0){if(_e.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}B=T,j=O,t.width=Math.floor(T*Q),t.height=Math.floor(O*Q),z===!0&&(t.style.width=T+"px",t.style.height=O+"px"),this.setViewport(0,0,T,O)},this.getDrawingBufferSize=function(T){return T.set(B*Q,j*Q).floor()},this.setDrawingBufferSize=function(T,O,z){B=T,j=O,Q=z,t.width=Math.floor(T*z),t.height=Math.floor(O*z),this.setViewport(0,0,T,O)},this.getCurrentViewport=function(T){return T.copy(S)},this.getViewport=function(T){return T.copy(J)},this.setViewport=function(T,O,z,W){T.isVector4?J.set(T.x,T.y,T.z,T.w):J.set(T,O,z,W),ve.viewport(S.copy(J).multiplyScalar(Q).floor())},this.getScissor=function(T){return T.copy(ee)},this.setScissor=function(T,O,z,W){T.isVector4?ee.set(T.x,T.y,T.z,T.w):ee.set(T,O,z,W),ve.scissor(F.copy(ee).multiplyScalar(Q).floor())},this.getScissorTest=function(){return ue},this.setScissorTest=function(T){ve.setScissorTest(ue=T)},this.setOpaqueSort=function(T){K=T},this.setTransparentSort=function(T){Y=T},this.getClearColor=function(T){return T.copy(tt.getClearColor())},this.setClearColor=function(){tt.setClearColor.apply(tt,arguments)},this.getClearAlpha=function(){return tt.getClearAlpha()},this.setClearAlpha=function(){tt.setClearAlpha.apply(tt,arguments)},this.clear=function(T=!0,O=!0,z=!0){let W=0;if(T){let V=!1;if(w!==null){const ge=w.texture.format;V=ge===sl||ge===il||ge===nl}if(V){const ge=w.texture.type,we=ge===Pn||ge===An||ge===xa||ge===Wn||ge===el||ge===tl,Ne=tt.getClearColor(),xe=tt.getClearAlpha(),Be=Ne.r,Ge=Ne.g,We=Ne.b;we?(m[0]=Be,m[1]=Ge,m[2]=We,m[3]=xe,G.clearBufferuiv(G.COLOR,0,m)):(g[0]=Be,g[1]=Ge,g[2]=We,g[3]=xe,G.clearBufferiv(G.COLOR,0,g))}else W|=G.COLOR_BUFFER_BIT}O&&(W|=G.DEPTH_BUFFER_BIT),z&&(W|=G.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),G.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ne,!1),t.removeEventListener("webglcontextrestored",N,!1),t.removeEventListener("webglcontextcreationerror",oe,!1),me.dispose(),Re.dispose(),De.dispose(),M.dispose(),H.dispose(),se.dispose(),C.dispose(),ae.dispose(),be.dispose(),_e.dispose(),_e.removeEventListener("sessionstart",lt),_e.removeEventListener("sessionend",Qe),ye&&(ye.dispose(),ye=null),Fe.stop()};function ne(T){T.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),L=!0}function N(){console.log("THREE.WebGLRenderer: Context Restored."),L=!1;const T=nt.autoReset,O=Z.enabled,z=Z.autoUpdate,W=Z.needsUpdate,V=Z.type;Ee(),nt.autoReset=T,Z.enabled=O,Z.autoUpdate=z,Z.needsUpdate=W,Z.type=V}function oe(T){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function he(T){const O=T.target;O.removeEventListener("dispose",he),Pe(O)}function Pe(T){Ce(T),De.remove(T)}function Ce(T){const O=De.get(T).programs;O!==void 0&&(O.forEach(function(z){be.releaseProgram(z)}),T.isShaderMaterial&&be.releaseShaderCache(T))}this.renderBufferDirect=function(T,O,z,W,V,ge){O===null&&(O=Le);const we=V.isMesh&&V.matrixWorld.determinant()<0,Ne=Ui(T,O,z,W,V);ve.setMaterial(W,we);let xe=z.index,Be=1;if(W.wireframe===!0){if(xe=te.getWireframeAttribute(z),xe===void 0)return;Be=2}const Ge=z.drawRange,We=z.attributes.position;let rt=Ge.start*Be,Tt=(Ge.start+Ge.count)*Be;ge!==null&&(rt=Math.max(rt,ge.start*Be),Tt=Math.min(Tt,(ge.start+ge.count)*Be)),xe!==null?(rt=Math.max(rt,0),Tt=Math.min(Tt,xe.count)):We!=null&&(rt=Math.max(rt,0),Tt=Math.min(Tt,We.count));const dt=Tt-rt;if(dt<0||dt===1/0)return;C.setup(V,W,Ne,z,xe);let en,ht=Me;if(xe!==null&&(en=ie.get(xe),ht=Se,ht.setIndex(en)),V.isMesh)W.wireframe===!0?(ve.setLineWidth(W.wireframeLinewidth*Ye()),ht.setMode(G.LINES)):ht.setMode(G.TRIANGLES);else if(V.isLine){let Xe=W.linewidth;Xe===void 0&&(Xe=1),ve.setLineWidth(Xe*Ye()),V.isLineSegments?ht.setMode(G.LINES):V.isLineLoop?ht.setMode(G.LINE_LOOP):ht.setMode(G.LINE_STRIP)}else V.isPoints?ht.setMode(G.POINTS):V.isSprite&&ht.setMode(G.TRIANGLES);if(V.isBatchedMesh)ht.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else if(V.isInstancedMesh)ht.renderInstances(rt,dt,V.count);else if(z.isInstancedBufferGeometry){const Xe=z._maxInstanceCount!==void 0?z._maxInstanceCount:1/0,ze=Math.min(z.instanceCount,Xe);ht.renderInstances(rt,dt,ze)}else ht.render(rt,dt)};function Ke(T,O,z){T.transparent===!0&&T.side===vn&&T.forceSinglePass===!1?(T.side=kt,T.needsUpdate=!0,$t(T,O,z),T.side=Nn,T.needsUpdate=!0,$t(T,O,z),T.side=vn):$t(T,O,z)}this.compile=function(T,O,z=null){z===null&&(z=T),p=Re.get(z),p.init(),b.push(p),z.traverseVisible(function(V){V.isLight&&V.layers.test(O.layers)&&(p.pushLight(V),V.castShadow&&p.pushShadow(V))}),T!==z&&T.traverseVisible(function(V){V.isLight&&V.layers.test(O.layers)&&(p.pushLight(V),V.castShadow&&p.pushShadow(V))}),p.setupLights(x._useLegacyLights);const W=new Set;return T.traverse(function(V){const ge=V.material;if(ge)if(Array.isArray(ge))for(let we=0;we<ge.length;we++){const Ne=ge[we];Ke(Ne,z,V),W.add(Ne)}else Ke(ge,z,V),W.add(ge)}),b.pop(),p=null,W},this.compileAsync=function(T,O,z=null){const W=this.compile(T,O,z);return new Promise(V=>{function ge(){if(W.forEach(function(we){De.get(we).currentProgram.isReady()&&W.delete(we)}),W.size===0){V(T);return}setTimeout(ge,10)}Ae.get("KHR_parallel_shader_compile")!==null?ge():setTimeout(ge,10)})};let je=null;function ct(T){je&&je(T)}function lt(){Fe.stop()}function Qe(){Fe.start()}const Fe=new yl;Fe.setAnimationLoop(ct),typeof self<"u"&&Fe.setContext(self),this.setAnimationLoop=function(T){je=T,_e.setAnimationLoop(T),T===null?Fe.stop():Fe.start()},_e.addEventListener("sessionstart",lt),_e.addEventListener("sessionend",Qe),this.render=function(T,O){if(O!==void 0&&O.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),_e.enabled===!0&&_e.isPresenting===!0&&(_e.cameraAutoUpdate===!0&&_e.updateCamera(O),O=_e.getCamera()),T.isScene===!0&&T.onBeforeRender(x,T,O,w),p=Re.get(T,b.length),p.init(),b.push(p),Te.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),X.setFromProjectionMatrix(Te),fe=this.localClippingEnabled,q=Ie.init(this.clippingPlanes,fe),_=me.get(T,u.length),_.init(),u.push(_),Rt(T,O,0,x.sortObjects),_.finish(),x.sortObjects===!0&&_.sort(K,Y),this.info.render.frame++,q===!0&&Ie.beginShadows();const z=p.state.shadowsArray;if(Z.render(z,T,O),q===!0&&Ie.endShadows(),this.info.autoReset===!0&&this.info.reset(),tt.render(_,T),p.setupLights(x._useLegacyLights),O.isArrayCamera){const W=O.cameras;for(let V=0,ge=W.length;V<ge;V++){const we=W[V];Xt(_,T,we,we.viewport)}}else Xt(_,T,O);w!==null&&(E.updateMultisampleRenderTarget(w),E.updateRenderTargetMipmap(w)),T.isScene===!0&&T.onAfterRender(x,T,O),C.resetDefaultState(),I=-1,y=null,b.pop(),b.length>0?p=b[b.length-1]:p=null,u.pop(),u.length>0?_=u[u.length-1]:_=null};function Rt(T,O,z,W){if(T.visible===!1)return;if(T.layers.test(O.layers)){if(T.isGroup)z=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(O);else if(T.isLight)p.pushLight(T),T.castShadow&&p.pushShadow(T);else if(T.isSprite){if(!T.frustumCulled||X.intersectsSprite(T)){W&&ke.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Te);const we=se.update(T),Ne=T.material;Ne.visible&&_.push(T,we,Ne,z,ke.z,null)}}else if((T.isMesh||T.isLine||T.isPoints)&&(!T.frustumCulled||X.intersectsObject(T))){const we=se.update(T),Ne=T.material;if(W&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),ke.copy(T.boundingSphere.center)):(we.boundingSphere===null&&we.computeBoundingSphere(),ke.copy(we.boundingSphere.center)),ke.applyMatrix4(T.matrixWorld).applyMatrix4(Te)),Array.isArray(Ne)){const xe=we.groups;for(let Be=0,Ge=xe.length;Be<Ge;Be++){const We=xe[Be],rt=Ne[We.materialIndex];rt&&rt.visible&&_.push(T,we,rt,z,ke.z,We)}}else Ne.visible&&_.push(T,we,Ne,z,ke.z,null)}}const ge=T.children;for(let we=0,Ne=ge.length;we<Ne;we++)Rt(ge[we],O,z,W)}function Xt(T,O,z,W){const V=T.opaque,ge=T.transmissive,we=T.transparent;p.setupLightsView(z),q===!0&&Ie.setGlobalState(x.clippingPlanes,z),ge.length>0&&ss(V,ge,O,z),W&&ve.viewport(S.copy(W)),V.length>0&&Un(V,O,z),ge.length>0&&Un(ge,O,z),we.length>0&&Un(we,O,z),ve.buffers.depth.setTest(!0),ve.buffers.depth.setMask(!0),ve.buffers.color.setMask(!0),ve.setPolygonOffset(!1)}function ss(T,O,z,W){if((z.isScene===!0?z.overrideMaterial:null)!==null)return;const ge=Ue.isWebGL2;ye===null&&(ye=new qn(1,1,{generateMipmaps:!0,type:Ae.has("EXT_color_buffer_half_float")?Qi:Pn,minFilter:Ji,samples:ge?4:0})),x.getDrawingBufferSize(Oe),ge?ye.setSize(Oe.x,Oe.y):ye.setSize(ha(Oe.x),ha(Oe.y));const we=x.getRenderTarget();x.setRenderTarget(ye),x.getClearColor($),D=x.getClearAlpha(),D<1&&x.setClearColor(16777215,.5),x.clear();const Ne=x.toneMapping;x.toneMapping=Ln,Un(T,z,W),E.updateMultisampleRenderTarget(ye),E.updateRenderTargetMipmap(ye);let xe=!1;for(let Be=0,Ge=O.length;Be<Ge;Be++){const We=O[Be],rt=We.object,Tt=We.geometry,dt=We.material,en=We.group;if(dt.side===vn&&rt.layers.test(W.layers)){const ht=dt.side;dt.side=kt,dt.needsUpdate=!0,rs(rt,z,W,Tt,dt,en),dt.side=ht,dt.needsUpdate=!0,xe=!0}}xe===!0&&(E.updateMultisampleRenderTarget(ye),E.updateRenderTargetMipmap(ye)),x.setRenderTarget(we),x.setClearColor($,D),x.toneMapping=Ne}function Un(T,O,z){const W=O.isScene===!0?O.overrideMaterial:null;for(let V=0,ge=T.length;V<ge;V++){const we=T[V],Ne=we.object,xe=we.geometry,Be=W===null?we.material:W,Ge=we.group;Ne.layers.test(z.layers)&&rs(Ne,O,z,xe,Be,Ge)}}function rs(T,O,z,W,V,ge){T.onBeforeRender(x,O,z,W,V,ge),T.modelViewMatrix.multiplyMatrices(z.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),V.onBeforeRender(x,O,z,W,T,ge),V.transparent===!0&&V.side===vn&&V.forceSinglePass===!1?(V.side=kt,V.needsUpdate=!0,x.renderBufferDirect(z,O,W,V,T,ge),V.side=Nn,V.needsUpdate=!0,x.renderBufferDirect(z,O,W,V,T,ge),V.side=vn):x.renderBufferDirect(z,O,W,V,T,ge),T.onAfterRender(x,O,z,W,V,ge)}function $t(T,O,z){O.isScene!==!0&&(O=Le);const W=De.get(T),V=p.state.lights,ge=p.state.shadowsArray,we=V.state.version,Ne=be.getParameters(T,V.state,ge,O,z),xe=be.getProgramCacheKey(Ne);let Be=W.programs;W.environment=T.isMeshStandardMaterial?O.environment:null,W.fog=O.fog,W.envMap=(T.isMeshStandardMaterial?H:M).get(T.envMap||W.environment),Be===void 0&&(T.addEventListener("dispose",he),Be=new Map,W.programs=Be);let Ge=Be.get(xe);if(Ge!==void 0){if(W.currentProgram===Ge&&W.lightsStateVersion===we)return as(T,Ne),Ge}else Ne.uniforms=be.getUniforms(T),T.onBuild(z,Ne,x),T.onBeforeCompile(Ne,x),Ge=be.acquireProgram(Ne,xe),Be.set(xe,Ge),W.uniforms=Ne.uniforms;const We=W.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(We.clippingPlanes=Ie.uniform),as(T,Ne),W.needsLights=cs(T),W.lightsStateVersion=we,W.needsLights&&(We.ambientLightColor.value=V.state.ambient,We.lightProbe.value=V.state.probe,We.directionalLights.value=V.state.directional,We.directionalLightShadows.value=V.state.directionalShadow,We.spotLights.value=V.state.spot,We.spotLightShadows.value=V.state.spotShadow,We.rectAreaLights.value=V.state.rectArea,We.ltc_1.value=V.state.rectAreaLTC1,We.ltc_2.value=V.state.rectAreaLTC2,We.pointLights.value=V.state.point,We.pointLightShadows.value=V.state.pointShadow,We.hemisphereLights.value=V.state.hemi,We.directionalShadowMap.value=V.state.directionalShadowMap,We.directionalShadowMatrix.value=V.state.directionalShadowMatrix,We.spotShadowMap.value=V.state.spotShadowMap,We.spotLightMatrix.value=V.state.spotLightMatrix,We.spotLightMap.value=V.state.spotLightMap,We.pointShadowMap.value=V.state.pointShadowMap,We.pointShadowMatrix.value=V.state.pointShadowMatrix),W.currentProgram=Ge,W.uniformsList=null,Ge}function cn(T){if(T.uniformsList===null){const O=T.currentProgram.getUniforms();T.uniformsList=js.seqWithValue(O.seq,T.uniforms)}return T.uniformsList}function as(T,O){const z=De.get(T);z.outputColorSpace=O.outputColorSpace,z.batching=O.batching,z.instancing=O.instancing,z.instancingColor=O.instancingColor,z.skinning=O.skinning,z.morphTargets=O.morphTargets,z.morphNormals=O.morphNormals,z.morphColors=O.morphColors,z.morphTargetsCount=O.morphTargetsCount,z.numClippingPlanes=O.numClippingPlanes,z.numIntersection=O.numClipIntersection,z.vertexAlphas=O.vertexAlphas,z.vertexTangents=O.vertexTangents,z.toneMapping=O.toneMapping}function Ui(T,O,z,W,V){O.isScene!==!0&&(O=Le),E.resetTextureUnits();const ge=O.fog,we=W.isMeshStandardMaterial?O.environment:null,Ne=w===null?x.outputColorSpace:w.isXRRenderTarget===!0?w.texture.colorSpace:yn,xe=(W.isMeshStandardMaterial?H:M).get(W.envMap||we),Be=W.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,Ge=!!z.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),We=!!z.morphAttributes.position,rt=!!z.morphAttributes.normal,Tt=!!z.morphAttributes.color;let dt=Ln;W.toneMapped&&(w===null||w.isXRRenderTarget===!0)&&(dt=x.toneMapping);const en=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,ht=en!==void 0?en.length:0,Xe=De.get(W),ze=p.state.lights;if(q===!0&&(fe===!0||T!==y)){const Ct=T===y&&W.id===I;Ie.setState(W,T,Ct)}let it=!1;W.version===Xe.__version?(Xe.needsLights&&Xe.lightsStateVersion!==ze.state.version||Xe.outputColorSpace!==Ne||V.isBatchedMesh&&Xe.batching===!1||!V.isBatchedMesh&&Xe.batching===!0||V.isInstancedMesh&&Xe.instancing===!1||!V.isInstancedMesh&&Xe.instancing===!0||V.isSkinnedMesh&&Xe.skinning===!1||!V.isSkinnedMesh&&Xe.skinning===!0||V.isInstancedMesh&&Xe.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Xe.instancingColor===!1&&V.instanceColor!==null||Xe.envMap!==xe||W.fog===!0&&Xe.fog!==ge||Xe.numClippingPlanes!==void 0&&(Xe.numClippingPlanes!==Ie.numPlanes||Xe.numIntersection!==Ie.numIntersection)||Xe.vertexAlphas!==Be||Xe.vertexTangents!==Ge||Xe.morphTargets!==We||Xe.morphNormals!==rt||Xe.morphColors!==Tt||Xe.toneMapping!==dt||Ue.isWebGL2===!0&&Xe.morphTargetsCount!==ht)&&(it=!0):(it=!0,Xe.__version=W.version);let Mt=Xe.currentProgram;it===!0&&(Mt=$t(W,O,V));let In=!1,ln=!1,Jn=!1;const _t=Mt.getUniforms(),qt=Xe.uniforms;if(ve.useProgram(Mt.program)&&(In=!0,ln=!0,Jn=!0),W.id!==I&&(I=W.id,ln=!0),In||y!==T){_t.setValue(G,"projectionMatrix",T.projectionMatrix),_t.setValue(G,"viewMatrix",T.matrixWorldInverse);const Ct=_t.map.cameraPosition;Ct!==void 0&&Ct.setValue(G,ke.setFromMatrixPosition(T.matrixWorld)),Ue.logarithmicDepthBuffer&&_t.setValue(G,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&_t.setValue(G,"isOrthographic",T.isOrthographicCamera===!0),y!==T&&(y=T,ln=!0,Jn=!0)}if(V.isSkinnedMesh){_t.setOptional(G,V,"bindMatrix"),_t.setOptional(G,V,"bindMatrixInverse");const Ct=V.skeleton;Ct&&(Ue.floatVertexTextures?(Ct.boneTexture===null&&Ct.computeBoneTexture(),_t.setValue(G,"boneTexture",Ct.boneTexture,E)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}V.isBatchedMesh&&(_t.setOptional(G,V,"batchingTexture"),_t.setValue(G,"batchingTexture",V._matricesTexture,E));const Ii=z.morphAttributes;if((Ii.position!==void 0||Ii.normal!==void 0||Ii.color!==void 0&&Ue.isWebGL2===!0)&&Ve.update(V,z,Mt),(ln||Xe.receiveShadow!==V.receiveShadow)&&(Xe.receiveShadow=V.receiveShadow,_t.setValue(G,"receiveShadow",V.receiveShadow)),W.isMeshGouraudMaterial&&W.envMap!==null&&(qt.envMap.value=xe,qt.flipEnvMap.value=xe.isCubeTexture&&xe.isRenderTargetTexture===!1?-1:1),ln&&(_t.setValue(G,"toneMappingExposure",x.toneMappingExposure),Xe.needsLights&&os(qt,Jn),ge&&W.fog===!0&&de.refreshFogUniforms(qt,ge),de.refreshMaterialUniforms(qt,W,Q,j,ye),js.upload(G,cn(Xe),qt,E)),W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(js.upload(G,cn(Xe),qt,E),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&_t.setValue(G,"center",V.center),_t.setValue(G,"modelViewMatrix",V.modelViewMatrix),_t.setValue(G,"normalMatrix",V.normalMatrix),_t.setValue(G,"modelMatrix",V.matrixWorld),W.isShaderMaterial||W.isRawShaderMaterial){const Ct=W.uniformsGroups;for(let Qn=0,ls=Ct.length;Qn<ls;Qn++)if(Ue.isWebGL2){const Fi=Ct[Qn];ae.update(Fi,Mt),ae.bind(Fi,Mt)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Mt}function os(T,O){T.ambientLightColor.needsUpdate=O,T.lightProbe.needsUpdate=O,T.directionalLights.needsUpdate=O,T.directionalLightShadows.needsUpdate=O,T.pointLights.needsUpdate=O,T.pointLightShadows.needsUpdate=O,T.spotLights.needsUpdate=O,T.spotLightShadows.needsUpdate=O,T.rectAreaLights.needsUpdate=O,T.hemisphereLights.needsUpdate=O}function cs(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return R},this.getRenderTarget=function(){return w},this.setRenderTargetTextures=function(T,O,z){De.get(T.texture).__webglTexture=O,De.get(T.depthTexture).__webglTexture=z;const W=De.get(T);W.__hasExternalTextures=!0,W.__hasExternalTextures&&(W.__autoAllocateDepthBuffer=z===void 0,W.__autoAllocateDepthBuffer||Ae.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),W.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(T,O){const z=De.get(T);z.__webglFramebuffer=O,z.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(T,O=0,z=0){w=T,A=O,R=z;let W=!0,V=null,ge=!1,we=!1;if(T){const xe=De.get(T);xe.__useDefaultFramebuffer!==void 0?(ve.bindFramebuffer(G.FRAMEBUFFER,null),W=!1):xe.__webglFramebuffer===void 0?E.setupRenderTarget(T):xe.__hasExternalTextures&&E.rebindTextures(T,De.get(T.texture).__webglTexture,De.get(T.depthTexture).__webglTexture);const Be=T.texture;(Be.isData3DTexture||Be.isDataArrayTexture||Be.isCompressedArrayTexture)&&(we=!0);const Ge=De.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Ge[O])?V=Ge[O][z]:V=Ge[O],ge=!0):Ue.isWebGL2&&T.samples>0&&E.useMultisampledRTT(T)===!1?V=De.get(T).__webglMultisampledFramebuffer:Array.isArray(Ge)?V=Ge[z]:V=Ge,S.copy(T.viewport),F.copy(T.scissor),U=T.scissorTest}else S.copy(J).multiplyScalar(Q).floor(),F.copy(ee).multiplyScalar(Q).floor(),U=ue;if(ve.bindFramebuffer(G.FRAMEBUFFER,V)&&Ue.drawBuffers&&W&&ve.drawBuffers(T,V),ve.viewport(S),ve.scissor(F),ve.setScissorTest(U),ge){const xe=De.get(T.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_CUBE_MAP_POSITIVE_X+O,xe.__webglTexture,z)}else if(we){const xe=De.get(T.texture),Be=O||0;G.framebufferTextureLayer(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,xe.__webglTexture,z||0,Be)}I=-1},this.readRenderTargetPixels=function(T,O,z,W,V,ge,we){if(!(T&&T.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ne=De.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&we!==void 0&&(Ne=Ne[we]),Ne){ve.bindFramebuffer(G.FRAMEBUFFER,Ne);try{const xe=T.texture,Be=xe.format,Ge=xe.type;if(Be!==on&&pe.convert(Be)!==G.getParameter(G.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const We=Ge===Qi&&(Ae.has("EXT_color_buffer_half_float")||Ue.isWebGL2&&Ae.has("EXT_color_buffer_float"));if(Ge!==Pn&&pe.convert(Ge)!==G.getParameter(G.IMPLEMENTATION_COLOR_READ_TYPE)&&!(Ge===Rn&&(Ue.isWebGL2||Ae.has("OES_texture_float")||Ae.has("WEBGL_color_buffer_float")))&&!We){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=T.width-W&&z>=0&&z<=T.height-V&&G.readPixels(O,z,W,V,pe.convert(Be),pe.convert(Ge),ge)}finally{const xe=w!==null?De.get(w).__webglFramebuffer:null;ve.bindFramebuffer(G.FRAMEBUFFER,xe)}}},this.copyFramebufferToTexture=function(T,O,z=0){const W=Math.pow(2,-z),V=Math.floor(O.image.width*W),ge=Math.floor(O.image.height*W);E.setTexture2D(O,0),G.copyTexSubImage2D(G.TEXTURE_2D,z,0,0,T.x,T.y,V,ge),ve.unbindTexture()},this.copyTextureToTexture=function(T,O,z,W=0){const V=O.image.width,ge=O.image.height,we=pe.convert(z.format),Ne=pe.convert(z.type);E.setTexture2D(z,0),G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,z.flipY),G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),G.pixelStorei(G.UNPACK_ALIGNMENT,z.unpackAlignment),O.isDataTexture?G.texSubImage2D(G.TEXTURE_2D,W,T.x,T.y,V,ge,we,Ne,O.image.data):O.isCompressedTexture?G.compressedTexSubImage2D(G.TEXTURE_2D,W,T.x,T.y,O.mipmaps[0].width,O.mipmaps[0].height,we,O.mipmaps[0].data):G.texSubImage2D(G.TEXTURE_2D,W,T.x,T.y,we,Ne,O.image),W===0&&z.generateMipmaps&&G.generateMipmap(G.TEXTURE_2D),ve.unbindTexture()},this.copyTextureToTexture3D=function(T,O,z,W,V=0){if(x.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const ge=T.max.x-T.min.x+1,we=T.max.y-T.min.y+1,Ne=T.max.z-T.min.z+1,xe=pe.convert(W.format),Be=pe.convert(W.type);let Ge;if(W.isData3DTexture)E.setTexture3D(W,0),Ge=G.TEXTURE_3D;else if(W.isDataArrayTexture||W.isCompressedArrayTexture)E.setTexture2DArray(W,0),Ge=G.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,W.flipY),G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,W.premultiplyAlpha),G.pixelStorei(G.UNPACK_ALIGNMENT,W.unpackAlignment);const We=G.getParameter(G.UNPACK_ROW_LENGTH),rt=G.getParameter(G.UNPACK_IMAGE_HEIGHT),Tt=G.getParameter(G.UNPACK_SKIP_PIXELS),dt=G.getParameter(G.UNPACK_SKIP_ROWS),en=G.getParameter(G.UNPACK_SKIP_IMAGES),ht=z.isCompressedTexture?z.mipmaps[V]:z.image;G.pixelStorei(G.UNPACK_ROW_LENGTH,ht.width),G.pixelStorei(G.UNPACK_IMAGE_HEIGHT,ht.height),G.pixelStorei(G.UNPACK_SKIP_PIXELS,T.min.x),G.pixelStorei(G.UNPACK_SKIP_ROWS,T.min.y),G.pixelStorei(G.UNPACK_SKIP_IMAGES,T.min.z),z.isDataTexture||z.isData3DTexture?G.texSubImage3D(Ge,V,O.x,O.y,O.z,ge,we,Ne,xe,Be,ht.data):z.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),G.compressedTexSubImage3D(Ge,V,O.x,O.y,O.z,ge,we,Ne,xe,ht.data)):G.texSubImage3D(Ge,V,O.x,O.y,O.z,ge,we,Ne,xe,Be,ht),G.pixelStorei(G.UNPACK_ROW_LENGTH,We),G.pixelStorei(G.UNPACK_IMAGE_HEIGHT,rt),G.pixelStorei(G.UNPACK_SKIP_PIXELS,Tt),G.pixelStorei(G.UNPACK_SKIP_ROWS,dt),G.pixelStorei(G.UNPACK_SKIP_IMAGES,en),V===0&&W.generateMipmaps&&G.generateMipmap(Ge),ve.unbindTexture()},this.initTexture=function(T){T.isCubeTexture?E.setTextureCube(T,0):T.isData3DTexture?E.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?E.setTexture2DArray(T,0):E.setTexture2D(T,0),ve.unbindTexture()},this.resetState=function(){A=0,R=0,w=null,ve.reset(),C.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return xn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=e===ya?"display-p3":"srgb",t.unpackColorSpace=at.workingColorSpace===cr?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===bt?Xn:al}set outputEncoding(e){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=e===Xn?bt:yn}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(e){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=e}}class c_ extends Al{}c_.prototype.isWebGL1Renderer=!0;class l_ extends Ut{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t}}class sr extends Pi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new et(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const rc=new k,ac=new k,oc=new vt,jr=new lr,Ds=new is;class Rl extends Ut{constructor(e=new Bt,t=new sr){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)rc.fromBufferAttribute(t,s-1),ac.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=rc.distanceTo(ac);e.setAttribute("lineDistance",new It(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ds.copy(n.boundingSphere),Ds.applyMatrix4(s),Ds.radius+=r,e.ray.intersectsSphere(Ds)===!1)return;oc.copy(s).invert(),jr.copy(e.ray).applyMatrix4(oc);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=new k,h=new k,d=new k,f=new k,m=this.isLineSegments?2:1,g=n.index,p=n.attributes.position;if(g!==null){const u=Math.max(0,o.start),b=Math.min(g.count,o.start+o.count);for(let x=u,L=b-1;x<L;x+=m){const A=g.getX(x),R=g.getX(x+1);if(l.fromBufferAttribute(p,A),h.fromBufferAttribute(p,R),jr.distanceSqToSegment(l,h,f,d)>c)continue;f.applyMatrix4(this.matrixWorld);const I=e.ray.origin.distanceTo(f);I<e.near||I>e.far||t.push({distance:I,point:d.clone().applyMatrix4(this.matrixWorld),index:x,face:null,faceIndex:null,object:this})}}else{const u=Math.max(0,o.start),b=Math.min(p.count,o.start+o.count);for(let x=u,L=b-1;x<L;x+=m){if(l.fromBufferAttribute(p,x),h.fromBufferAttribute(p,x+1),jr.distanceSqToSegment(l,h,f,d)>c)continue;f.applyMatrix4(this.matrixWorld);const R=e.ray.origin.distanceTo(f);R<e.near||R>e.far||t.push({distance:R,point:d.clone().applyMatrix4(this.matrixWorld),index:x,face:null,faceIndex:null,object:this})}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}const cc=new k,lc=new k;class Cl extends Rl{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)cc.fromBufferAttribute(t,s),lc.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+cc.distanceTo(lc);e.setAttribute("lineDistance",new It(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Ll extends Pi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new et(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const hc=new vt,da=new lr,Ns=new is,Us=new k;class h_ extends Ut{constructor(e=new Bt,t=new Ll){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ns.copy(n.boundingSphere),Ns.applyMatrix4(s),Ns.radius+=r,e.ray.intersectsSphere(Ns)===!1)return;hc.copy(s).invert(),da.copy(e.ray).applyMatrix4(hc);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,d=n.attributes.position;if(l!==null){const f=Math.max(0,o.start),m=Math.min(l.count,o.start+o.count);for(let g=f,_=m;g<_;g++){const p=l.getX(g);Us.fromBufferAttribute(d,p),uc(Us,p,c,s,e,t,this)}}else{const f=Math.max(0,o.start),m=Math.min(d.count,o.start+o.count);for(let g=f,_=m;g<_;g++)Us.fromBufferAttribute(d,g),uc(Us,g,c,s,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function uc(i,e,t,n,s,r,o){const a=da.distanceSqToPoint(i);if(a<t){const c=new k;da.closestPointToPoint(i,c),c.applyMatrix4(n);const l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:e,face:null,object:o})}}class ba extends Bt{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};const l=this;s=Math.floor(s),r=Math.floor(r);const h=[],d=[],f=[],m=[];let g=0;const _=[],p=n/2;let u=0;b(),o===!1&&(e>0&&x(!0),t>0&&x(!1)),this.setIndex(h),this.setAttribute("position",new It(d,3)),this.setAttribute("normal",new It(f,3)),this.setAttribute("uv",new It(m,2));function b(){const L=new k,A=new k;let R=0;const w=(t-e)/n;for(let I=0;I<=r;I++){const y=[],S=I/r,F=S*(t-e)+e;for(let U=0;U<=s;U++){const $=U/s,D=$*c+a,B=Math.sin(D),j=Math.cos(D);A.x=F*B,A.y=-S*n+p,A.z=F*j,d.push(A.x,A.y,A.z),L.set(B,w,j).normalize(),f.push(L.x,L.y,L.z),m.push($,1-S),y.push(g++)}_.push(y)}for(let I=0;I<s;I++)for(let y=0;y<r;y++){const S=_[y][I],F=_[y+1][I],U=_[y+1][I+1],$=_[y][I+1];h.push(S,F,$),h.push(F,U,$),R+=6}l.addGroup(u,R,0),u+=R}function x(L){const A=g,R=new qe,w=new k;let I=0;const y=L===!0?e:t,S=L===!0?1:-1;for(let U=1;U<=s;U++)d.push(0,p*S,0),f.push(0,S,0),m.push(.5,.5),g++;const F=g;for(let U=0;U<=s;U++){const D=U/s*c+a,B=Math.cos(D),j=Math.sin(D);w.x=y*j,w.y=p*S,w.z=y*B,d.push(w.x,w.y,w.z),f.push(0,S,0),R.x=B*.5+.5,R.y=j*.5*S+.5,m.push(R.x,R.y),g++}for(let U=0;U<s;U++){const $=A+U,D=F+U;L===!0?h.push(D,D+1,$):h.push(D+1,D,$),I+=3}l.addGroup(u,I,L===!0?1:2),u+=I}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ba(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Ea extends ba{constructor(e=1,t=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new Ea(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}const Is=new k,Fs=new k,Xr=new k,Os=new Zt;class u_ extends Bt{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){const s=Math.pow(10,4),r=Math.cos($i*t),o=e.getIndex(),a=e.getAttribute("position"),c=o?o.count:a.count,l=[0,0,0],h=["a","b","c"],d=new Array(3),f={},m=[];for(let g=0;g<c;g+=3){o?(l[0]=o.getX(g),l[1]=o.getX(g+1),l[2]=o.getX(g+2)):(l[0]=g,l[1]=g+1,l[2]=g+2);const{a:_,b:p,c:u}=Os;if(_.fromBufferAttribute(a,l[0]),p.fromBufferAttribute(a,l[1]),u.fromBufferAttribute(a,l[2]),Os.getNormal(Xr),d[0]=`${Math.round(_.x*s)},${Math.round(_.y*s)},${Math.round(_.z*s)}`,d[1]=`${Math.round(p.x*s)},${Math.round(p.y*s)},${Math.round(p.z*s)}`,d[2]=`${Math.round(u.x*s)},${Math.round(u.y*s)},${Math.round(u.z*s)}`,!(d[0]===d[1]||d[1]===d[2]||d[2]===d[0]))for(let b=0;b<3;b++){const x=(b+1)%3,L=d[b],A=d[x],R=Os[h[b]],w=Os[h[x]],I=`${L}_${A}`,y=`${A}_${L}`;y in f&&f[y]?(Xr.dot(f[y].normal)<=r&&(m.push(R.x,R.y,R.z),m.push(w.x,w.y,w.z)),f[y]=null):I in f||(f[I]={index0:l[b],index1:l[x],normal:Xr.clone()})}}for(const g in f)if(f[g]){const{index0:_,index1:p}=f[g];Is.fromBufferAttribute(a,_),Fs.fromBufferAttribute(a,p),m.push(Is.x,Is.y,Is.z),m.push(Fs.x,Fs.y,Fs.z)}this.setAttribute("position",new It(m,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}}class dc{constructor(e=1,t=0,n=0){return this.radius=e,this.phi=t,this.theta=n,this}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(Nt(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}class d_ extends Cl{constructor(e=10,t=10,n=4473924,s=8947848){n=new et(n),s=new et(s);const r=t/2,o=e/t,a=e/2,c=[],l=[];for(let f=0,m=0,g=-a;f<=t;f++,g+=o){c.push(-a,0,g,a,0,g),c.push(g,0,-a,g,0,a);const _=f===r?n:s;_.toArray(l,m),m+=3,_.toArray(l,m),m+=3,_.toArray(l,m),m+=3,_.toArray(l,m),m+=3}const h=new Bt;h.setAttribute("position",new It(c,3)),h.setAttribute("color",new It(l,3));const d=new sr({vertexColors:!0,toneMapped:!1});super(h,d),this.type="GridHelper"}dispose(){this.geometry.dispose(),this.material.dispose()}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:va}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=va);const fc={type:"change"},$r={type:"start"},pc={type:"end"},ks=new lr,mc=new wn,f_=Math.cos(70*ed.DEG2RAD);class p_ extends Zn{constructor(e,t){super(),this.object=e,this.domElement=t,this.domElement.style.touchAction="none",this.enabled=!0,this.target=new k,this.cursor=new k,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:ni.ROTATE,MIDDLE:ni.DOLLY,RIGHT:ni.PAN},this.touches={ONE:ii.ROTATE,TWO:ii.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this.getPolarAngle=function(){return a.phi},this.getAzimuthalAngle=function(){return a.theta},this.getDistance=function(){return this.object.position.distanceTo(this.target)},this.listenToKeyEvents=function(C){C.addEventListener("keydown",Re),this._domElementKeyEvents=C},this.stopListenToKeyEvents=function(){this._domElementKeyEvents.removeEventListener("keydown",Re),this._domElementKeyEvents=null},this.saveState=function(){n.target0.copy(n.target),n.position0.copy(n.object.position),n.zoom0=n.object.zoom},this.reset=function(){n.target.copy(n.target0),n.object.position.copy(n.position0),n.object.zoom=n.zoom0,n.object.updateProjectionMatrix(),n.dispatchEvent(fc),n.update(),r=s.NONE},this.update=(function(){const C=new k,ae=new Yn().setFromUnitVectors(e.up,new k(0,1,0)),Ee=ae.clone().invert(),_e=new k,ne=new Yn,N=new k,oe=2*Math.PI;return function(Pe=null){const Ce=n.object.position;C.copy(Ce).sub(n.target),C.applyQuaternion(ae),a.setFromVector3(C),n.autoRotate&&r===s.NONE&&U(S(Pe)),n.enableDamping?(a.theta+=c.theta*n.dampingFactor,a.phi+=c.phi*n.dampingFactor):(a.theta+=c.theta,a.phi+=c.phi);let Ke=n.minAzimuthAngle,je=n.maxAzimuthAngle;isFinite(Ke)&&isFinite(je)&&(Ke<-Math.PI?Ke+=oe:Ke>Math.PI&&(Ke-=oe),je<-Math.PI?je+=oe:je>Math.PI&&(je-=oe),Ke<=je?a.theta=Math.max(Ke,Math.min(je,a.theta)):a.theta=a.theta>(Ke+je)/2?Math.max(Ke,a.theta):Math.min(je,a.theta)),a.phi=Math.max(n.minPolarAngle,Math.min(n.maxPolarAngle,a.phi)),a.makeSafe(),n.enableDamping===!0?n.target.addScaledVector(h,n.dampingFactor):n.target.add(h),n.target.sub(n.cursor),n.target.clampLength(n.minTargetRadius,n.maxTargetRadius),n.target.add(n.cursor),n.zoomToCursor&&R||n.object.isOrthographicCamera?a.radius=J(a.radius):a.radius=J(a.radius*l),C.setFromSpherical(a),C.applyQuaternion(Ee),Ce.copy(n.target).add(C),n.object.lookAt(n.target),n.enableDamping===!0?(c.theta*=1-n.dampingFactor,c.phi*=1-n.dampingFactor,h.multiplyScalar(1-n.dampingFactor)):(c.set(0,0,0),h.set(0,0,0));let ct=!1;if(n.zoomToCursor&&R){let lt=null;if(n.object.isPerspectiveCamera){const Qe=C.length();lt=J(Qe*l);const Fe=Qe-lt;n.object.position.addScaledVector(L,Fe),n.object.updateMatrixWorld()}else if(n.object.isOrthographicCamera){const Qe=new k(A.x,A.y,0);Qe.unproject(n.object),n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/l)),n.object.updateProjectionMatrix(),ct=!0;const Fe=new k(A.x,A.y,0);Fe.unproject(n.object),n.object.position.sub(Fe).add(Qe),n.object.updateMatrixWorld(),lt=C.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),n.zoomToCursor=!1;lt!==null&&(this.screenSpacePanning?n.target.set(0,0,-1).transformDirection(n.object.matrix).multiplyScalar(lt).add(n.object.position):(ks.origin.copy(n.object.position),ks.direction.set(0,0,-1).transformDirection(n.object.matrix),Math.abs(n.object.up.dot(ks.direction))<f_?e.lookAt(n.target):(mc.setFromNormalAndCoplanarPoint(n.object.up,n.target),ks.intersectPlane(mc,n.target))))}else n.object.isOrthographicCamera&&(n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/l)),n.object.updateProjectionMatrix(),ct=!0);return l=1,R=!1,ct||_e.distanceToSquared(n.object.position)>o||8*(1-ne.dot(n.object.quaternion))>o||N.distanceToSquared(n.target)>0?(n.dispatchEvent(fc),_e.copy(n.object.position),ne.copy(n.object.quaternion),N.copy(n.target),!0):!1}})(),this.dispose=function(){n.domElement.removeEventListener("contextmenu",tt),n.domElement.removeEventListener("pointerdown",E),n.domElement.removeEventListener("pointercancel",H),n.domElement.removeEventListener("wheel",se),n.domElement.removeEventListener("pointermove",M),n.domElement.removeEventListener("pointerup",H),n._domElementKeyEvents!==null&&(n._domElementKeyEvents.removeEventListener("keydown",Re),n._domElementKeyEvents=null)};const n=this,s={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6};let r=s.NONE;const o=1e-6,a=new dc,c=new dc;let l=1;const h=new k,d=new qe,f=new qe,m=new qe,g=new qe,_=new qe,p=new qe,u=new qe,b=new qe,x=new qe,L=new k,A=new qe;let R=!1;const w=[],I={};let y=!1;function S(C){return C!==null?2*Math.PI/60*n.autoRotateSpeed*C:2*Math.PI/60/60*n.autoRotateSpeed}function F(C){const ae=Math.abs(C*.01);return Math.pow(.95,n.zoomSpeed*ae)}function U(C){c.theta-=C}function $(C){c.phi-=C}const D=(function(){const C=new k;return function(Ee,_e){C.setFromMatrixColumn(_e,0),C.multiplyScalar(-Ee),h.add(C)}})(),B=(function(){const C=new k;return function(Ee,_e){n.screenSpacePanning===!0?C.setFromMatrixColumn(_e,1):(C.setFromMatrixColumn(_e,0),C.crossVectors(n.object.up,C)),C.multiplyScalar(Ee),h.add(C)}})(),j=(function(){const C=new k;return function(Ee,_e){const ne=n.domElement;if(n.object.isPerspectiveCamera){const N=n.object.position;C.copy(N).sub(n.target);let oe=C.length();oe*=Math.tan(n.object.fov/2*Math.PI/180),D(2*Ee*oe/ne.clientHeight,n.object.matrix),B(2*_e*oe/ne.clientHeight,n.object.matrix)}else n.object.isOrthographicCamera?(D(Ee*(n.object.right-n.object.left)/n.object.zoom/ne.clientWidth,n.object.matrix),B(_e*(n.object.top-n.object.bottom)/n.object.zoom/ne.clientHeight,n.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),n.enablePan=!1)}})();function Q(C){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?l/=C:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function K(C){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?l*=C:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function Y(C,ae){if(!n.zoomToCursor)return;R=!0;const Ee=n.domElement.getBoundingClientRect(),_e=C-Ee.left,ne=ae-Ee.top,N=Ee.width,oe=Ee.height;A.x=_e/N*2-1,A.y=-(ne/oe)*2+1,L.set(A.x,A.y,1).unproject(n.object).sub(n.object.position).normalize()}function J(C){return Math.max(n.minDistance,Math.min(n.maxDistance,C))}function ee(C){d.set(C.clientX,C.clientY)}function ue(C){Y(C.clientX,C.clientX),u.set(C.clientX,C.clientY)}function X(C){g.set(C.clientX,C.clientY)}function q(C){f.set(C.clientX,C.clientY),m.subVectors(f,d).multiplyScalar(n.rotateSpeed);const ae=n.domElement;U(2*Math.PI*m.x/ae.clientHeight),$(2*Math.PI*m.y/ae.clientHeight),d.copy(f),n.update()}function fe(C){b.set(C.clientX,C.clientY),x.subVectors(b,u),x.y>0?Q(F(x.y)):x.y<0&&K(F(x.y)),u.copy(b),n.update()}function ye(C){_.set(C.clientX,C.clientY),p.subVectors(_,g).multiplyScalar(n.panSpeed),j(p.x,p.y),g.copy(_),n.update()}function Te(C){Y(C.clientX,C.clientY),C.deltaY<0?K(F(C.deltaY)):C.deltaY>0&&Q(F(C.deltaY)),n.update()}function Oe(C){let ae=!1;switch(C.code){case n.keys.UP:C.ctrlKey||C.metaKey||C.shiftKey?$(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):j(0,n.keyPanSpeed),ae=!0;break;case n.keys.BOTTOM:C.ctrlKey||C.metaKey||C.shiftKey?$(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):j(0,-n.keyPanSpeed),ae=!0;break;case n.keys.LEFT:C.ctrlKey||C.metaKey||C.shiftKey?U(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):j(n.keyPanSpeed,0),ae=!0;break;case n.keys.RIGHT:C.ctrlKey||C.metaKey||C.shiftKey?U(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):j(-n.keyPanSpeed,0),ae=!0;break}ae&&(C.preventDefault(),n.update())}function ke(C){if(w.length===1)d.set(C.pageX,C.pageY);else{const ae=pe(C),Ee=.5*(C.pageX+ae.x),_e=.5*(C.pageY+ae.y);d.set(Ee,_e)}}function Le(C){if(w.length===1)g.set(C.pageX,C.pageY);else{const ae=pe(C),Ee=.5*(C.pageX+ae.x),_e=.5*(C.pageY+ae.y);g.set(Ee,_e)}}function Ye(C){const ae=pe(C),Ee=C.pageX-ae.x,_e=C.pageY-ae.y,ne=Math.sqrt(Ee*Ee+_e*_e);u.set(0,ne)}function G(C){n.enableZoom&&Ye(C),n.enablePan&&Le(C)}function gt(C){n.enableZoom&&Ye(C),n.enableRotate&&ke(C)}function Ae(C){if(w.length==1)f.set(C.pageX,C.pageY);else{const Ee=pe(C),_e=.5*(C.pageX+Ee.x),ne=.5*(C.pageY+Ee.y);f.set(_e,ne)}m.subVectors(f,d).multiplyScalar(n.rotateSpeed);const ae=n.domElement;U(2*Math.PI*m.x/ae.clientHeight),$(2*Math.PI*m.y/ae.clientHeight),d.copy(f)}function Ue(C){if(w.length===1)_.set(C.pageX,C.pageY);else{const ae=pe(C),Ee=.5*(C.pageX+ae.x),_e=.5*(C.pageY+ae.y);_.set(Ee,_e)}p.subVectors(_,g).multiplyScalar(n.panSpeed),j(p.x,p.y),g.copy(_)}function ve(C){const ae=pe(C),Ee=C.pageX-ae.x,_e=C.pageY-ae.y,ne=Math.sqrt(Ee*Ee+_e*_e);b.set(0,ne),x.set(0,Math.pow(b.y/u.y,n.zoomSpeed)),Q(x.y),u.copy(b);const N=(C.pageX+ae.x)*.5,oe=(C.pageY+ae.y)*.5;Y(N,oe)}function nt(C){n.enableZoom&&ve(C),n.enablePan&&Ue(C)}function De(C){n.enableZoom&&ve(C),n.enableRotate&&Ae(C)}function E(C){n.enabled!==!1&&(w.length===0&&(n.domElement.setPointerCapture(C.pointerId),n.domElement.addEventListener("pointermove",M),n.domElement.addEventListener("pointerup",H)),Ve(C),C.pointerType==="touch"?Ie(C):ie(C))}function M(C){n.enabled!==!1&&(C.pointerType==="touch"?Z(C):te(C))}function H(C){Me(C),w.length===0&&(n.domElement.releasePointerCapture(C.pointerId),n.domElement.removeEventListener("pointermove",M),n.domElement.removeEventListener("pointerup",H)),n.dispatchEvent(pc),r=s.NONE}function ie(C){let ae;switch(C.button){case 0:ae=n.mouseButtons.LEFT;break;case 1:ae=n.mouseButtons.MIDDLE;break;case 2:ae=n.mouseButtons.RIGHT;break;default:ae=-1}switch(ae){case ni.DOLLY:if(n.enableZoom===!1)return;ue(C),r=s.DOLLY;break;case ni.ROTATE:if(C.ctrlKey||C.metaKey||C.shiftKey){if(n.enablePan===!1)return;X(C),r=s.PAN}else{if(n.enableRotate===!1)return;ee(C),r=s.ROTATE}break;case ni.PAN:if(C.ctrlKey||C.metaKey||C.shiftKey){if(n.enableRotate===!1)return;ee(C),r=s.ROTATE}else{if(n.enablePan===!1)return;X(C),r=s.PAN}break;default:r=s.NONE}r!==s.NONE&&n.dispatchEvent($r)}function te(C){switch(r){case s.ROTATE:if(n.enableRotate===!1)return;q(C);break;case s.DOLLY:if(n.enableZoom===!1)return;fe(C);break;case s.PAN:if(n.enablePan===!1)return;ye(C);break}}function se(C){n.enabled===!1||n.enableZoom===!1||r!==s.NONE||(C.preventDefault(),n.dispatchEvent($r),Te(be(C)),n.dispatchEvent(pc))}function be(C){const ae=C.deltaMode,Ee={clientX:C.clientX,clientY:C.clientY,deltaY:C.deltaY};switch(ae){case 1:Ee.deltaY*=16;break;case 2:Ee.deltaY*=100;break}return C.ctrlKey&&!y&&(Ee.deltaY*=10),Ee}function de(C){C.key==="Control"&&(y=!0,document.addEventListener("keyup",me,{passive:!0,capture:!0}))}function me(C){C.key==="Control"&&(y=!1,document.removeEventListener("keyup",me,{passive:!0,capture:!0}))}function Re(C){n.enabled===!1||n.enablePan===!1||Oe(C)}function Ie(C){switch(Se(C),w.length){case 1:switch(n.touches.ONE){case ii.ROTATE:if(n.enableRotate===!1)return;ke(C),r=s.TOUCH_ROTATE;break;case ii.PAN:if(n.enablePan===!1)return;Le(C),r=s.TOUCH_PAN;break;default:r=s.NONE}break;case 2:switch(n.touches.TWO){case ii.DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;G(C),r=s.TOUCH_DOLLY_PAN;break;case ii.DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;gt(C),r=s.TOUCH_DOLLY_ROTATE;break;default:r=s.NONE}break;default:r=s.NONE}r!==s.NONE&&n.dispatchEvent($r)}function Z(C){switch(Se(C),r){case s.TOUCH_ROTATE:if(n.enableRotate===!1)return;Ae(C),n.update();break;case s.TOUCH_PAN:if(n.enablePan===!1)return;Ue(C),n.update();break;case s.TOUCH_DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;nt(C),n.update();break;case s.TOUCH_DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;De(C),n.update();break;default:r=s.NONE}}function tt(C){n.enabled!==!1&&C.preventDefault()}function Ve(C){w.push(C.pointerId)}function Me(C){delete I[C.pointerId];for(let ae=0;ae<w.length;ae++)if(w[ae]==C.pointerId){w.splice(ae,1);return}}function Se(C){let ae=I[C.pointerId];ae===void 0&&(ae=new qe,I[C.pointerId]=ae),ae.set(C.pageX,C.pageY)}function pe(C){const ae=C.pointerId===w[0]?w[1]:w[0];return I[ae]}n.domElement.addEventListener("contextmenu",tt),n.domElement.addEventListener("pointerdown",E),n.domElement.addEventListener("pointercancel",H),n.domElement.addEventListener("wheel",se,{passive:!1}),document.addEventListener("keydown",de,{passive:!0,capture:!0}),this.update()}}const m_=4e4,g_=15e4,gc=600,Bs=document.createElement("canvas").getContext("2d",{willReadFrequently:!0});function yi(i,e,t="#7aa2ff"){Bs.clearRect(0,0,1,1),Bs.fillStyle=i[e]?.css||t,Bs.fillRect(0,0,1,1);const[n,s,r]=Bs.getImageData(0,0,1,1).data;return new et().setRGB(n/255,s/255,r/255,bt)}function _c(i,e,t){const n=new Bt;n.setAttribute("position",new jt(new Float32Array(i*3),3)),n.setAttribute("color",new jt(new Float32Array(i*3),3)),n.setDrawRange(0,0);const s=new Ll({size:e,vertexColors:!0,sizeAttenuation:!0,transparent:t<1,opacity:t});return{points:new h_(n,s),geometry:n,max:i}}function zs(i,e,t,n,s,r){const o=Math.min(e.count,i.max),a=i.geometry.attributes.position.array,c=i.geometry.attributes.color.array;a.set(e.xyz.subarray(0,o*3));for(let l=0;l<o;l++){const h=Math.max(0,Math.min(1,(e.xyz[l*3+2]-s)/(r-s)));c[l*3]=t.r+(n.r-t.r)*h,c[l*3+1]=t.g+(n.g-t.g)*h,c[l*3+2]=t.b+(n.b-t.b)*h}i.geometry.attributes.position.needsUpdate=!0,i.geometry.attributes.color.needsUpdate=!0,i.geometry.setDrawRange(0,o),i.geometry.computeBoundingSphere()}function __(i){const e=new Al({canvas:i,antialias:!0,alpha:!0});e.setPixelRatio(Math.min(devicePixelRatio,2));const t=new l_,n=new Jt(55,1,.05,400);n.up.set(0,0,1),n.position.set(-5,-5,4.5);const s=new p_(n,e.domElement);s.enableDamping=!0,s.dampingFactor=.12,s.target.set(0,0,.3);const r=_c(g_,.05,.55),o=_c(m_,.04,1),a=new Ei;a.add(o.points),t.add(r.points,a);const c=new ir({transparent:!0,opacity:.85}),l=new Ei,h=new un(new Di(.82,.43,.3),c);h.position.z=0;const d=new Cl(new u_(h.geometry),new sr);h.add(d);const f=new un(new Ea(.12,.35,12),new ir);f.rotation.z=-Math.PI/2,f.position.set(.62,0,0),l.add(h,f),a.add(l);const m=new Bt;m.setAttribute("position",new jt(new Float32Array(gc*3),3)),m.setDrawRange(0,0);const g=new sr({transparent:!0,opacity:.7});t.add(new Rl(m,g));const _=[];let p=null,u={low:new et,high:new et,mapLow:new et,mapHigh:new et},b=null,x=null;const L=U=>{const $=yi(U,"--dimos-desktop--primary--fg--accent"),D=yi(U,"--dimos-desktop--primary--fg--info","#7fd4ff"),B=yi(U,"--dimos-desktop--primary--fg--muted","#8a93a6");c.color.copy($),d.material.color.copy(yi(U,"--dimos-desktop--primary--fg--normal","#e6eaf2")),f.material.color.copy(D),g.color.copy(D),u={low:$,high:D,mapLow:B.clone().multiplyScalar(.6),mapHigh:B},p&&(t.remove(p),p.dispose()),p=new d_(40,40,yi(U,"--dimos-desktop--view--grid-major","#2a3142"),yi(U,"--dimos-desktop--view--grid","#1a1f2b")),p.rotation.x=Math.PI/2,t.add(p),b&&zs(o,b,u.low,u.high,-.5,1.5),x&&zs(r,x,u.mapLow,u.mapHigh,-.5,2.5)};let A=!0;const R=new k,w=()=>{const U=i.getBoundingClientRect();U.width<2||U.height<2||(e.setSize(U.width,U.height,!1),n.aspect=U.width/U.height,n.updateProjectionMatrix())},I=new ResizeObserver(w);I.observe(i);let y=0;const S=()=>{if(A){const U=R.clone().setZ(R.z+.3).sub(s.target);s.target.add(U),n.position.add(U)}s.update(),e.render(t,n),y=requestAnimationFrame(S)},F=Hl(({values:U})=>L(U));return w(),y=requestAnimationFrame(S),{setPose(U){a.position.set(U.x,U.y,U.z),a.quaternion.set(U.qx,U.qy,U.qz,U.qw),R.set(U.x,U.y,U.z);const $=_.length?_.slice(-3):null;(!$||Math.hypot($[0]-U.x,$[1]-U.y)>.05)&&(_.push(U.x,U.y,U.z+.02),_.length>gc*3&&_.splice(0,3),m.attributes.position.array.set(_),m.attributes.position.needsUpdate=!0,m.setDrawRange(0,_.length/3))},setScan(U){b=U,zs(o,U,u.low,u.high,-.5,1.5)},setMap(U){x=U,zs(r,U,u.mapLow,u.mapHigh,-.5,2.5)},setFollow(U){A=U},recenter(){s.target.copy(R).setZ(R.z+.3),n.position.copy(R).add(new k(-5,-5,4.5))},resize:w,dispose(){cancelAnimationFrame(y),I.disconnect(),F(),s.dispose(),e.dispose()}}}const Pl=i=>i<60?"<1 min":`${Math.floor(i/60)} min`,Dl=i=>i>=1e6?`${(i/1e6).toFixed(1)} MB/s`:`${(i/1e3).toFixed(0)} KB/s`,Xs=i=>i>=1e9?`${(i/1e9).toFixed(2)} GB`:`${(i/1e6).toFixed(0)} MB`;function Nl(i){return i.rateSource==="measured"?"this recording's rate":i.rateSource==="last_recording"?"estimate from the last recording":"estimate from the Record options"}function fa(i,e){if(!i?.low)return null;const t=i.freeBytes!==null&&i.freeBytes<=i.reserveBytes,n=i.freeBytes===null?"":`${Xs(i.freeBytes)} free`;if(t||i.secondsLeft===null||i.secondsLeft<=0)return{text:"⚠ Disk full",short:"⚠ Full",detail:`Recording disk full (${n}): ${e?"the recording stops itself":"a recording stops itself"} at ${Xs(i.reserveBytes)} free`,full:!0};const r=`${i.estimate?"~":""}${Pl(i.secondsLeft)}`;return{text:`⚠ ${r} left`,short:`⚠ ${r.replace(" min","m")}`,detail:`Under 5 min of recording space: ${r} left (${n} at ${Dl(i.bytesPerSecond??0)}, ${Nl(i)}); a recording stops itself at ${Xs(i.reserveBytes)} free`,full:!1}}function vc(i){if(!i||i.freeBytes===null)return null;const e=`${Xs(i.freeBytes)} free on the robot's recording disk`;return i.secondsLeft===null||!i.bytesPerSecond?e:`${e}: ${i.estimate?"~":""}${Pl(i.secondsLeft)} at ${Dl(i.bytesPerSecond)} (${Nl(i)})`}const v_=[null,30,15,10,5,2,1],xc=12,yc=i=>i>=1e9?`${(i/1e9).toFixed(2)} GB`:`${(i/1e6).toFixed(1)} MB`,x_=i=>`${Math.floor(i/3600)?`${Math.floor(i/3600)}:`:""}${String(Math.floor(i%3600/60)).padStart(Math.floor(i/3600)?2:1,"0")}:${String(Math.floor(i%60)).padStart(2,"0")}`;function y_({record:i,onClose:e,onToast:t}){const[n,s]=re.useState(null),[r,o]=re.useState([]),[a,c]=re.useState([]),[l,h]=re.useState(!1),[d,f]=re.useState({label:"",folder:"",splitMinutes:"",splitMb:""}),m=re.useCallback(async()=>{const A=await Ot("GET","api/record/options");s(A.options),o(A.groups),f({label:A.options.label,folder:A.options.folder,splitMinutes:A.options.splitMinutes===null?"":String(A.options.splitMinutes),splitMb:A.options.splitMb===null?"":String(A.options.splitMb)})},[]),g=re.useCallback(()=>{Ot("GET","api/recordings").then(A=>c(A.recordings),()=>{})},[]);re.useEffect(()=>{m().catch(A=>t(rn(A))),g()},[m,g,t]);const _=i?.active?i.files.length:0;re.useEffect(g,[i?.active,_,g]);const p=async A=>{try{s(await Ot("PUT","api/record/options",A))}catch(R){t(rn(R)),m().catch(()=>{})}},u=A=>A.trim()===""?null:Number(A),b=i?.active?i:null,x=fa(i?.space,!!b),L=l?a:a.slice(0,xc);return v.jsxs("div",{className:"record-panel dim-panel glass",role:"dialog","aria-label":"Recording options",children:[v.jsxs("header",{children:[v.jsx("span",{className:"dim-label",children:"Recording"}),v.jsx("button",{type:"button",className:"dim-btn icon ghost","aria-label":"close",onClick:e,children:v.jsx(Pt,{name:"close",size:14})})]}),vc(i?.space)&&v.jsxs("div",{"data-ui":"record.space",className:`rec-file rec-space-line${x?" warn":" muted"}`,title:"free space on the recordings' disk ÷ the write rate, until a recording stops itself at 1 GB free",children:[x&&v.jsxs("strong",{children:[x.full?"Disk full":"Under 5 min of recording space",":"]}),vc(i?.space)]}),b&&v.jsxs("div",{className:"rec-now",children:[v.jsxs("div",{className:"dim-mono rec-line",children:["● ",x_(b.seconds)," · ",yc(b.bytes)," · ",b.messages.toLocaleString()," msgs",b.dropped?v.jsxs("span",{className:"warn",children:["· ",b.dropped," dropped"]}):null]}),v.jsxs("div",{className:"muted rec-file",title:b.files.join(`
`),children:[b.file,b.files.length>1?` (part ${b.files.length})`:""]}),b.tap.state!=="running"&&b.tap.state!=="off"&&v.jsxs("div",{className:`note${b.tap.state==="starting"?"":" error"}`,children:["Live topics: ",b.tap.state==="starting"?"starting…":b.tap.error]})]}),v.jsxs("div",{className:"rec-section-title",children:["Streams ",b&&v.jsx("span",{className:"muted",children:"(changes apply to the next recording)"})]}),v.jsx("div",{className:"rec-streams",children:r.map(A=>{const R=n?.streams[A.id],w=b?.streams[A.id];return v.jsxs("div",{className:`rec-stream${R?.on?"":" off"}`,children:[v.jsxs("label",{title:A.about,children:[v.jsx("input",{type:"checkbox","data-ui":`record.stream.${A.id}`,checked:!!R?.on,onChange:I=>p({streams:{[A.id]:{on:I.target.checked,maxHz:R?.maxHz??null}}})}),v.jsx("span",{children:A.label})]}),A.keys.length>0?v.jsx("select",{className:"dim-select","data-ui":`record.rate.${A.id}`,"aria-label":`${A.label} rate cap`,title:`at its own rate: ${A.fullRate}`,value:R?.maxHz??"",disabled:!R?.on,onChange:I=>p({streams:{[A.id]:{on:!0,maxHz:I.target.value?Number(I.target.value):null}}}),children:v_.map(I=>v.jsx("option",{value:I??"",children:I===null?"full rate":`≤ ${I} Hz`},String(I)))}):v.jsx("span",{className:"muted rate-fixed",children:A.fullRate.split(",")[0]}),w&&v.jsxs("span",{className:"dim-mono rec-counts",title:`written ${w.written}, received ${w.received}, skipped over the cap ${w.skipped}, dropped (backed up) ${w.dropped}`,children:[w.written,w.dropped?v.jsxs("span",{className:"warn",children:["−",w.dropped]}):null]})]},A.id)})}),v.jsxs("div",{className:"rec-fields",children:[v.jsxs("label",{children:["File label",v.jsx("input",{className:"dim-input","data-ui":"record.label",placeholder:"e.g. hallway_loop",value:d.label,onChange:A=>f({...d,label:A.target.value}),onBlur:()=>d.label!==n?.label&&p({label:d.label})})]}),v.jsxs("label",{children:["Folder (in m20/)",v.jsx("input",{className:"dim-input","data-ui":"record.folder",placeholder:"m20/",value:d.folder,onChange:A=>f({...d,folder:A.target.value}),onBlur:()=>d.folder!==n?.folder&&p({folder:d.folder})})]}),v.jsxs("label",{children:["Split every (min)",v.jsx("input",{className:"dim-input",inputMode:"numeric","data-ui":"record.split_minutes",placeholder:"never",value:d.splitMinutes,onChange:A=>f({...d,splitMinutes:A.target.value}),onBlur:()=>p({splitMinutes:u(d.splitMinutes)})})]}),v.jsxs("label",{children:["Split every (MB)",v.jsx("input",{className:"dim-input",inputMode:"numeric","data-ui":"record.split_mb",placeholder:"never",value:d.splitMb,onChange:A=>f({...d,splitMb:A.target.value}),onBlur:()=>p({splitMb:u(d.splitMb)})})]})]}),v.jsx("div",{className:"note",children:"Format: .mcap (live topics raw in dimos' layout, the rest as JSON). Saved in Desktop's recordings folder, under m20/."}),v.jsx("div",{className:"rec-section-title",children:"Recordings"}),v.jsxs("div",{className:"rec-files",children:[a.length===0&&v.jsx("div",{className:"muted",children:"None yet."}),L.map(A=>v.jsxs("div",{className:"rec-file-row",children:[v.jsx("span",{className:"dim-mono name",title:A.file,children:A.file}),v.jsx("span",{className:"dim-mono muted size",children:yc(A.bytes)}),A.recording?v.jsx("span",{className:"warn",children:"recording"}):v.jsx("a",{className:"dim-btn sm ghost",href:`api/recordings/download?file=${encodeURIComponent(A.file)}`,download:A.file.split("/").pop(),title:A.modified?`saved ${new Date(A.modified).toLocaleString()}`:"",children:"Download"})]},A.file)),a.length>xc&&v.jsx("button",{type:"button",className:"dim-btn sm ghost",onClick:()=>h(!l),children:l?"Show fewer":`Show all ${a.length}`})]})]})}const Ul=.12,Il=1.6,M_=70,rr=i=>Math.round(i*1e3)/1e3||0;function Mc(i,e=Ul){const t=Math.min(1,Math.abs(i));return t<=e?0:rr(Math.sign(i)*Math.pow((t-e)/(1-e),Il))}function S_(i,e,t,n="xy",s=Ul){if(!(t>0))return{x:0,y:0};let r=i/t,o=-e/t;if(n==="x")return{x:Mc(r,s),y:0};if(n==="y")return{x:0,y:Mc(o,s)};const a=Math.hypot(r,o);if(a<=s)return{x:0,y:0};const c=Math.pow((Math.min(1,a)-s)/(1-s),Il);return r=r/a*c,o=o/a*c,{x:rr(r),y:rr(o)}}function b_(i,e,t,n=M_){if(e===0)return 0;const s=i+(e-i)*(1-Math.exp(-Math.max(0,t)/n));return Math.abs(s-e)<.005?e:rr(s)}const Sc=(...i)=>i.filter(Boolean).join(" "),pa=new EventTarget;function E_(){pa.dispatchEvent(new Event("release"))}function bc({onMove:i,axes:e="xy",label:t,shape:n=S_,smooth:s=b_,className:r,style:o,...a}){const c=re.useRef(null),l=re.useRef(null),h=re.useRef(i);h.current=i;const d=re.useRef({shape:n,smooth:s});d.current={shape:n,smooth:s};const[f,m]=re.useState({active:!1,origin:null,knob:{x:0,y:0}}),g=re.useRef({pointer:null,origin:{x:0,y:0},radius:1,target:{x:0,y:0},current:{x:0,y:0},frame:0,last:0}),_=(S,F)=>{const U=g.current;(S!==U.current.x||F!==U.current.y)&&(U.current={x:S,y:F},h.current(S,F))},p=()=>{const S=g.current;cancelAnimationFrame(S.frame),S.frame=0;const F=S.pointer!==null;S.pointer=null,S.target={x:0,y:0},(F||S.current.x!==0||S.current.y!==0)&&(S.current={x:0,y:0},h.current(0,0)),m({active:!1,origin:null,knob:{x:0,y:0}})},u=re.useRef(p);u.current=p;const b=S=>{const F=g.current;if(F.pointer===null)return;const U=F.last?S-F.last:16;F.last=S,_(d.current.smooth(F.current.x,F.target.x,U),d.current.smooth(F.current.y,F.target.y,U)),F.frame=requestAnimationFrame(b)},x=(S,F)=>{const U=g.current;let $=S-U.origin.x,D=F-U.origin.y;const B=Math.hypot($,D);B>U.radius&&($*=U.radius/B,D*=U.radius/B),e==="x"?D=0:e==="y"&&($=0),U.target=d.current.shape($,D,U.radius,e),U.target.x===0&&U.target.y===0&&_(0,0),m(j=>({...j,knob:{x:$,y:D}}))},L=S=>{const F=g.current;if(F.pointer!==null||S.pointerType==="mouse"&&S.button!==0)return;S.preventDefault();const U=c.current.getBoundingClientRect(),$=l.current.offsetWidth/2||60;F.radius=$;const D=Math.max(U.left+$,Math.min(U.right-$,S.clientX)),B=Math.max(U.top+$,Math.min(U.bottom-$,S.clientY));F.origin={x:D,y:B},F.pointer=S.pointerId,F.last=0,c.current.setPointerCapture?.(S.pointerId),m({active:!0,origin:{x:D-U.left,y:B-U.top},knob:{x:0,y:0}}),x(S.clientX,S.clientY),F.frame=requestAnimationFrame(b)},A=S=>{S.pointerId===g.current.pointer&&(S.preventDefault(),x(S.clientX,S.clientY))},R=S=>{S.pointerId===g.current.pointer&&p()};re.useEffect(()=>{const S=c.current,F=()=>u.current(),U=D=>{D.targetTouches.length===0&&F()},$=()=>{document.visibilityState!=="visible"&&F()};return S.addEventListener("touchend",U),S.addEventListener("touchcancel",F),addEventListener("blur",F),addEventListener("pagehide",F),addEventListener("orientationchange",F),document.addEventListener("visibilitychange",$),pa.addEventListener("release",F),()=>{S.removeEventListener("touchend",U),S.removeEventListener("touchcancel",F),removeEventListener("blur",F),removeEventListener("pagehide",F),removeEventListener("orientationchange",F),document.removeEventListener("visibilitychange",$),pa.removeEventListener("release",F),F()}},[]);const{active:w,origin:I,knob:y}=f;return v.jsx("div",{ref:c,className:Sc("dr-thumbstick",w&&"dr-thumbstick--active",r),style:o,"aria-label":t,onPointerDown:L,onPointerMove:A,onPointerUp:R,onPointerCancel:R,onLostPointerCapture:R,onContextMenu:S=>S.preventDefault(),...a,children:v.jsxs("div",{ref:l,className:"dr-thumbstick-base",style:I?{left:I.x,top:I.y}:void 0,children:[t?v.jsx("span",{className:"dr-thumbstick-label",children:t}):null,v.jsx("span",{className:Sc("dr-thumbstick-guide",`dr-thumbstick-guide--${e}`)}),v.jsx("div",{className:"dr-thumbstick-knob",style:{transform:`translate(${y.x}px, ${y.y}px)`}})]})})}const T_=1e3,Ec=120,Tc={KeyW:"w",KeyS:"s",KeyA:"a",KeyD:"d",KeyQ:"q",KeyE:"e",ArrowUp:"w",ArrowDown:"s",ArrowLeft:"a",ArrowRight:"d"},wc={w:{forward:1},s:{forward:-1},a:{turn:1},d:{turn:-1},q:{strafe:1},e:{strafe:-1}},w_=[{key:"q",cls:"sl",icon:"arrow-left",help:"strafe left (Q)"},{key:"w",cls:"fwd",icon:"arrow-up",help:"forward (W)"},{key:"e",cls:"sr",icon:"arrow-right",help:"strafe right (E)"},{key:"a",cls:"tl",icon:"rotate-left",help:"turn left (A)"},{key:"s",cls:"back",icon:"arrow-down",help:"back (S)"},{key:"d",cls:"tr",icon:"rotate-right",help:"turn right (D)"}],A_=i=>({action:"enable",label:"Enable driving",rpc:"",tone:"good",title:"Put the robot in the state this mode drives in",warn:i==="blueprint"?"Runs <b>m20tool stand</b>: the robot <b>STANDS UP</b> into RL control, then navigation control mode and the agile stairs gait (steps already done are skipped). It refuses on the dock. Make sure nothing is around its legs.":"Runs <b>m20tool direct</b>: the robot <b>STANDS UP</b> into RL control, then regular control mode (the one that takes direct commands) and the basic gait. Make sure nothing is around its legs."}),R_={action:"direct",label:"Direct mode",rpc:"",tone:"warn",title:"Drive through the robot's basic_server instead of the blueprint",warn:"A blueprint is running and drives the robot in <b>navigation</b> control mode. Direct mode drives through the robot's own basic_server instead, which needs <b>regular</b> control mode (Enable driving switches it), so the blueprint's navigation stops moving the robot. When the next blueprint run starts, M20 Ctrl goes back to blueprint mode."},Wi=[{code:4097,name:"basic",short:"Basic",suits:"direct mode (its Enable driving default)"},{code:4098,name:"high obstacles",short:"High obstacles",suits:"direct mode, rough ground"},{code:4099,name:"stairs (standard)",short:"Stairs",suits:"direct mode, stairs"},{code:12290,name:"flat (agile)",short:"Flat (agile)",suits:"blueprint/nav, flat ground"},{code:12291,name:"stairs (agile)",short:"Stairs (agile)",suits:"blueprint/nav (its default)"},{code:12292,name:"off-road (agile)",short:"Off-road (agile)",suits:"blueprint/nav; undocumented"}],C_=(i,e)=>Wi.find(t=>t.code===i)?.short??e??"?",Ac=[{action:"standup",label:"Stand up",rpc:"standup",tone:"good",title:"Stand up (m20tool stand in blueprint mode, m20tool direct in direct mode)",warn:"The robot <b>stands up</b> into RL control, then the control mode and gait this mode drives in (m20tool stand in blueprint mode, m20tool direct in direct mode). Make sure nothing and no one is around its legs."},{action:"liedown",label:"Lie down",rpc:"liedown",tone:"warn",title:"Lie down (M20Connection.liedown): stops driving and lies the robot down",warn:"The robot <b>stops and lies down</b> where it is."},{action:"dock",label:"Dock",rpc:"dock",tone:"warn",title:"Dock (M20Connection.dock): walk onto the charging dock in front",warn:"The robot <b>walks onto the charging dock</b>. It must already stand still about 2 m in front of the dock, facing it with both reflectors in view (it can't find the dock from elsewhere)."},{action:"undock",label:"Undock",rpc:"",tone:"warn",title:"Undock (m20tool undock): leave the dock, then stand up ready for blueprint driving",warn:"The robot <b>walks off the charging dock</b>, then <b>stands</b> in RL control, navigation mode (m20tool undock, then m20tool stand). Make sure the way off the dock is clear."}],$s=60,qs=75,L_=30,P_=15,D_=new Set([32769,32770,32771,32775,32816]),N_=[["LeftFront","FL"],["RightFront","FR"],["LeftBack","BL"],["RightBack","BR"]],Rc=["HipX","HipY","Knee","Wheel"],ma=i=>i==null?"":i>=qs?"danger":i>=$s?"warn":"ok",Fl=i=>i<=P_?"danger":i<=L_?"warn":"ok",Yi=i=>i.replace(/^(Left|Right)(Front|Back)(.*)$/,(e,t,n,s)=>`${n.toLowerCase()}-${t.toLowerCase()} ${s.replace("HipX","hip (side)").replace("HipY","hip").toLowerCase()}`),U_={linear:.05,angular:.1};function Hs({label:i,value:e,unit:t,kind:n,onChange:s}){const[r,o]=Ws[n],a=c=>s(Math.min(o,Math.max(r,Math.round((e+c*U_[n])*100)/100)));return v.jsxs("div",{className:"stepper","data-ui":`speed.${n}`,children:[v.jsx("span",{className:"stepper-label",children:i}),v.jsx("button",{type:"button",className:"dim-btn sm icon","data-ui":`speed.${n}.minus`,"aria-label":`${i} down`,disabled:e<=r,onClick:()=>a(-1),children:"−"}),v.jsxs("span",{className:"stepper-value dim-mono",children:[e.toFixed(2)," ",v.jsx("small",{children:t})]}),v.jsx("button",{type:"button",className:"dim-btn sm icon","data-ui":`speed.${n}.plus`,"aria-label":`${i} up`,disabled:e>=o,onClick:()=>a(1),children:"+"})]})}function Cc({label:i,battery:e}){return e.present?v.jsxs(v.Fragment,{children:[v.jsx("span",{className:"k",children:i}),v.jsxs("span",{className:`v ${Fl(e.level)}`,children:[e.level,"% · ",e.voltage," V ·"," ",e.celsius.toFixed(0),"°C",e.charging?" · charging":""]})]}):v.jsxs(v.Fragment,{children:[v.jsx("span",{className:"k",children:i}),v.jsx("span",{className:"v muted",children:"empty bay"})]})}function I_({robot:i}){const e=i.basic,t=i.motion;if(i.link!=="up"&&!e)return v.jsx("div",{className:"note",children:i.link==="error"?i.error:i.link==="down"?`No status reports from basic_server (${i.host}) — is AOS up?`:`Waiting for basic_server's status reports (${i.host})…`});const n=s=>`${(s*180/Math.PI).toFixed(1)}°`;return v.jsxs(v.Fragment,{children:[i.link!=="up"&&v.jsx("div",{className:"note error",children:"Status reports stopped: these are the last ones."}),v.jsxs("div",{className:"kv",children:[v.jsx("span",{className:"k",children:"motion"}),v.jsx("span",{className:`v${e?.hardEstop||e?.motion===2?" danger":""}`,children:e?.hardEstop?"HARD E-STOP":e?.motionName??"–"}),v.jsx("span",{className:"k",children:"gait"}),v.jsx("span",{className:"v",children:e?.gaitName??"–"}),v.jsx("span",{className:"k",children:"control mode"}),v.jsx("span",{className:"v",title:"navigation: follows the blueprint's velocity; regular: follows direct (axis) commands",children:e?.usage??"–"}),v.jsx("span",{className:"k",children:"charging"}),v.jsx("span",{className:`v${e?.charge===4?" danger":""}`,children:e?.chargeName??"–"}),i.battery&&v.jsx(Cc,{label:"battery L",battery:i.battery.left}),i.battery&&v.jsx(Cc,{label:"battery R",battery:i.battery.right}),v.jsx("span",{className:"k",children:"height"}),v.jsx("span",{className:"v",children:t?`${t.height.toFixed(2)} m`:"–"}),v.jsx("span",{className:"k",children:"roll · pitch"}),v.jsx("span",{className:"v",children:t?`${n(t.roll)} · ${n(t.pitch)}`:"–"}),v.jsx("span",{className:"k",children:"speed"}),v.jsx("span",{className:"v",children:t?`${t.vx.toFixed(2)} m/s · ${t.wz.toFixed(2)} rad/s`:"–"}),v.jsx("span",{className:"k",children:"hottest driver"}),v.jsx("span",{className:`v ${ma(i.hottestDriver?.celsius)}`,children:i.hottestDriver?`${i.hottestDriver.celsius.toFixed(0)}°C`:"–"})]}),i.joints.length>0&&v.jsxs("div",{className:"motors",title:"each joint's motor temperature (°C); hover for its driver's",children:[v.jsx("span",{}),Rc.map(s=>v.jsx("span",{className:"head",children:s==="Knee"||s==="Wheel"?s.toLowerCase():s.replace("Hip","hip ")},s)),N_.map(([s,r])=>[v.jsx("span",{className:"head",children:r},s),...Rc.map(o=>{const a=i.joints.find(c=>c.joint===`${s}${o}`);return v.jsx("span",{className:`cell ${ma(a?.motor)}`,title:`${Yi(`${s}${o}`)}: motor ${a?.motor?.toFixed(1)??"?"}°C, driver ${a?.driver?.toFixed(1)??"?"}°C`,children:a?.motor!=null?a.motor.toFixed(0):"–"},`${s}${o}`)})])]}),i.errors.length>0&&v.jsx("div",{className:"errors",children:i.errors.map(s=>v.jsxs("div",{className:"robot-error",children:[v.jsx("span",{className:"dim-mono",children:s.hex})," ",s.name,s.parts.length?` (${s.parts.map(Yi).join(", ")})`:""]},`${s.code}-${s.component}`))})]})}const Lc=[["network","Network"],["stats","Stats"],["lidar","Lidar"],["dimos","dimos"]];function qr(i,e){try{const t=localStorage.getItem(i);return t===null?e:{...e,...JSON.parse(t)}}catch{return e}}function Yr(i,e){try{localStorage.setItem(i,JSON.stringify(e))}catch{}}const Gi=location.pathname.startsWith("/apps/"),F_=i=>i>=1e9?`${(i/1e9).toFixed(2)} GB`:`${(i/1e6).toFixed(1)} MB`,O_=i=>`${Math.floor(i/60)}:${String(Math.floor(i%60)).padStart(2,"0")}`;function Mi({title:i,meta:e,collapsed:t,onToggle:n,children:s,className:r=""}){return v.jsxs("div",{className:`dim-panel glass card ${r}${t?" collapsed":""}`,children:[v.jsxs("h3",{className:"dim-label",title:"click to collapse / expand",onClick:n,children:[v.jsx("span",{className:"chev",children:v.jsx(Pt,{name:"chevron-down",size:10})}),i,e!==void 0&&v.jsx("span",{className:"meta",children:e})]}),s]})}function k_({board:i,now:e}){const t=re.useRef(null),[n,s]=re.useState(!1);re.useEffect(()=>{const l=t.current;if(!l)return;const h=l.getContext("2d"),{width:d,height:f}=l;h.clearRect(0,0,d,f);const m=getComputedStyle(document.body),g=b=>d-(e-b)/1e3/Ec*d,_=b=>f-b/100*(f-2)-1,p=i.history??[];h.strokeStyle=m.getPropertyValue("--dimos-desktop--primary--fg--accent").trim()||"#7aa2ff",h.lineWidth=1.5,h.beginPath();let u=!1;for(const b of p){if(b.total===null){u=!1;continue}u?h.lineTo(g(b.t),_(b.total)):h.moveTo(g(b.t),_(b.total)),u=!0}h.stroke()},[i.history,e]);const r=i.latest,o=r?.cpu.total,a=r?.temps.length?r.temps.reduce((l,h)=>h.celsius>l.celsius?h:l):null,c=a?a.celsius>=80?" hot":a.celsius>=70?" warm":"":"";return v.jsxs("div",{className:`board${i.stale?" stale":""}`,"data-board":i.name,children:[v.jsxs("div",{className:"board-head",onClick:()=>s(!n),title:"click for more",children:[v.jsx("span",{className:"board-name",children:i.label}),v.jsx("span",{className:"lights",children:Lc.map(([l,h])=>v.jsxs("span",{className:`light ${i.indicators[l].level}`,title:`${h}: ${i.indicators[l].text}`,children:[v.jsx("span",{className:"dot"}),h]},l))})]}),v.jsxs("div",{className:"board-body",children:[v.jsxs("div",{className:"cpu-big dim-mono",children:[o==null?"–":`${Math.round(o)}%`,v.jsx("small",{children:i.stale?"stale":"CPU"})]}),v.jsx("canvas",{ref:t,width:240,height:34,title:`CPU, last ${Ec} s`}),v.jsxs("div",{className:"board-nums dim-mono",children:[v.jsx("span",{className:c,title:a?`hottest: ${a.name}`:"",children:a?`${a.celsius.toFixed(0)}°C`:"–"}),v.jsx("span",{title:"memory used",children:r?.mem?`${r.mem.percent}% mem`:"–"})]})]}),n&&v.jsxs("div",{className:"kv board-more",children:[v.jsx("span",{className:"k",children:"role"}),v.jsx("span",{className:"v",children:i.role??"–"}),v.jsx("span",{className:"k",children:"host"}),v.jsx("span",{className:"v",children:i.link.host??i.hosts.join(" · ")}),Lc.map(([l,h])=>[v.jsx("span",{className:"k",children:h},l+"k"),v.jsx("span",{className:"v",children:i.indicators[l].text},l+"v")]),v.jsx("span",{className:"k",children:"load"}),v.jsx("span",{className:"v",children:r?.load?r.load.map(l=>l.toFixed(2)).join(" "):"–"}),v.jsx("span",{className:"k",children:"memory"}),v.jsx("span",{className:"v",children:r?.mem?`${r.mem.usedMb} / ${r.mem.totalMb} MB`:"–"}),v.jsx("span",{className:"k",children:"uptime"}),v.jsx("span",{className:"v",children:r?.uptimeS?`${(r.uptimeS/3600).toFixed(1)} h`:"–"}),v.jsx("span",{className:"k",children:"cores"}),v.jsx("span",{className:"v cores",children:(r?.cpu.cores??[]).map((l,h)=>v.jsx("span",{className:`core${(l??0)>=85?" hot":""}`,title:`cpu${h}: ${l??"–"}%`,children:v.jsx("span",{style:{height:`${l??0}%`}})},h))})]})]})}function B_(){const[i,e]=re.useState(null),[t,n]=re.useState(null),[s,r]=re.useState(null),[o,a]=re.useState(null),[c,l]=re.useState(null),[h,d]=re.useState(()=>new Set(qr("m20.collapsed",{c:["Streams","Settings"]}).c)),[f,m]=re.useState(!1),[g,_]=re.useState(()=>qr("m20.view",{main:"camera",camera:"front",mini:!0})),[p,u]=re.useState(!1),[b,x]=re.useState(!0),[L,A]=re.useState(()=>qr("m20.speeds",ea)),[R,w]=re.useState(!1),[I,y]=re.useState(null),[S,F]=re.useState(new Set),[U,$]=re.useState(ta()),[D,B]=re.useState("off"),[j,Q]=re.useState(null),[K,Y]=re.useState({fps:0,width:0,height:0,kind:null,error:null}),[J,ee]=re.useState({scan:0,pose:0}),[ue,X]=re.useState(0),[q,fe]=re.useState(null),[ye,Te]=re.useState(""),[Oe,ke]=re.useState(!1),[Le,Ye]=re.useState(!1),[G,gt]=re.useState(Date.now()),[Ae,Ue]=re.useState(!1),[ve,nt]=re.useState({source:"ssh",boards:"",note:""}),De=re.useRef(null);De.current??=new zl;const E=re.useRef(null);E.current??=new zh(De.current);const M=re.useRef(null);M.current=i;const H=re.useRef(null),ie=re.useRef(null),te=re.useRef(null),se=re.useRef(null),be=re.useRef(null),de=re.useRef(null),me=re.useRef(null),Re=re.useRef(0),Ie=re.useRef(0),Z=re.useRef(new Set),tt=re.useRef(null),Ve=re.useRef(null),Me=re.useCallback(P=>{a(P),clearTimeout(Re.current),Re.current=setTimeout(()=>a(null),3e3)},[]),Se=re.useCallback(async()=>{try{e(await Ot("GET","api/state?history=true")),n(null)}catch(P){n(rn(P))}},[]),pe=re.useCallback(async()=>{const P=await Ot("GET","api/settings");r(P),nt({source:P.source,boards:JSON.stringify(P.boards,null,4),note:""})},[]);re.useEffect(()=>{Se(),pe().catch(()=>{});const P=setInterval(Se,T_);return()=>clearInterval(P)},[Se,pe]);const C=i?.source;re.useEffect(()=>{const P=De.current;C==="fake"?P.startFake():C==="ssh"&&Gi&&(P.stop(),P.startZenoh())},[C]),re.useEffect(()=>{const P=De.current,ce=[P.link.on(B),P.ready.on(st=>Q(st.value)),P.scan.on(st=>{me.current?.setScan(st),X(st.count)}),P.map.on(st=>me.current?.setMap(st)),P.pose.on(st=>me.current?.setPose(st)),E.current.onChange(y)],He=setInterval(()=>ee({scan:P.rates.scan.hz,pose:P.rates.pose.hz}),1e3);return()=>{ce.forEach(st=>st()),clearInterval(He)}},[]),re.useEffect(()=>()=>{E.current.dispose(),De.current.stop()},[]);const ae=g.main==="map"?be:de,Ee=h.has("View"),_e=g.main==="map"||!Ee;re.useEffect(()=>{if(!_e||!ae.current)return;const P=__(ae.current);me.current=P,P.setFollow(b);const ce=De.current;ce.pose.last&&P.setPose(ce.pose.last),ce.map.last&&P.setMap(ce.map.last),ce.scan.last&&P.setScan(ce.scan.last);const He=ce.watchClouds();return()=>{He(),P.dispose(),me.current=null}},[_e,g.main,C]),re.useEffect(()=>me.current?.setFollow(b),[b]);const ne=g.main==="camera"?H:ie,N=g.main==="camera"?te:se,oe=g.main==="camera"||!Ee;re.useEffect(()=>{if(!oe||!ne.current||!N.current)return;const P=ne.current,ce=new Aa(P,N.current,Y);Y({fps:0,width:0,height:0,kind:null,error:null});const He=De.current.watchCamera(g.camera,st=>ce.push(st));return()=>{He(),ce.close(),P.getContext("2d")?.clearRect(0,0,P.width,P.height)}},[oe,g.main,g.camera,C]),re.useEffect(()=>Yr("m20.view",g),[g]);const he=re.useRef(null),Pe=re.useRef(null),[Ce,Ke]=re.useState(!1),je=g.camera==="front"?"rear":"front",ct=g.main==="camera"&&g.mini;re.useEffect(()=>{if(Ke(!1),!ct||!he.current||!Pe.current)return;const P=new Aa(he.current,Pe.current,He=>Ke(He.fps>0)),ce=De.current.watchCamera(je,He=>P.push(He),!0);return()=>{ce(),P.close()}},[ct,je,C]);const lt=re.useCallback(()=>_(P=>({...P,camera:P.camera==="front"?"rear":"front"})),[]),Qe=re.useCallback(()=>_(P=>({...P,main:P.main==="camera"?"map":"camera"})),[]),Fe=i?.blueprint??null,Rt=Fe?.running?Hh(Fe.streams,Fe.connection?.id??null):null;re.useEffect(()=>{const P=E.current;i?i.mode==="direct"?P.setTarget({kind:"direct"}):i.source==="fake"?P.setTarget({kind:"fake"}):Gi?Fe?.running?Rt?P.setTarget({kind:"topic",key:Rt.channel,stream:Rt.name}):P.setTarget({kind:"none",why:`${Fe.blueprint} has no Twist input to drive (tele_cmd_vel)`}):P.setTarget({kind:"none",why:"no blueprint running: launch m20-nav to drive"}):P.setTarget({kind:"none",why:"driving goes through Desktop's zenoh-gateway: open M20 Ctrl in DimOS Desktop"}):P.setTarget({kind:"none",why:"waiting for M20 Ctrl's backend"})},[i?.source,i?.mode,Fe?.running,Rt?.channel]);const Xt=i?.driving??null,ss=re.useRef(Xt);ss.current=Xt;const[Un,rs]=re.useState(0);re.useEffect(()=>{E.current.dryRun=R},[R]),re.useEffect(()=>{E.current.setSpeeds(L),Yr("m20.speeds",L)},[L]);const $t=re.useCallback((P,ce)=>{const He=E.current,st=Object.values(ce).some(Ze=>Ze);if(st&&He.target.kind==="none"){Date.now()-Ie.current>4e3&&(Ie.current=Date.now(),Me(`Can't drive: ${He.target.why}`));return}const zt=ss.current;if(st&&zt&&!zt.ok){Date.now()-Ie.current>2500&&(Ie.current=Date.now(),Me(`Driving disabled: ${zt.reason}${zt.fixable?". Tap Enable driving.":""}`),rs(Date.now()));return}st&&!He.held&&De.current.ready.last?.value===!1&&Date.now()-Ie.current>4e3&&(Ie.current=Date.now(),Me("The robot says it isn't ready for velocity (command_ready false): Stand up first")),He.setAxes(P,ce)},[Me]),cn=re.useCallback(()=>{E_(),Z.current.clear(),F(new Set),E.current.stop();const P=M.current;P?.mode==="blueprint"&&P.blueprint?.connection?.rpcs.includes("stop_movement")&&Ot("POST","api/motion",{action:"stop",dryRun:E.current.dryRun}).catch(ce=>Me(rn(ce)))},[Me]),as=P=>{if(!i)return"waiting for the backend";const ce=[1,2,3,5].includes(i.robot.basic?.charge??-1);return P.action==="undock"?i.robot.link!=="up"?"no status from the robot's basic_server":ce?null:"not on the dock":i.mode==="direct"||P.action==="standup"?i.robot.link==="up"?null:"no status from the robot's basic_server":Fe?.running?Fe.connection?Fe.connection.rpcs.includes(P.rpc)?null:`${Fe.connection.id} has no ${P.rpc} RPC`:"the running blueprint has no M20Connection":"no blueprint running"},[Ui,os]=re.useState(null),cs=async(P,ce)=>{const He=Wi.find(Ze=>Ze.code===P);if(!He)return;const st=i?.robot.motion,zt=E.current.status.moving||!!st&&(Math.abs(st.vx)>.05||Math.abs(st.vy)>.05||Math.abs(st.wz)>.05);if(ce&&zt){l({action:"gait",label:`Gait: ${He.short}`,rpc:String(P),tone:"warn",title:"",warn:`The robot is <b>moving</b>. Changing its gait now changes how it walks mid-stride. Suits: ${He.suits}.`});return}os(P);try{const Ze=await Ot("POST","api/gait",{gait:P,dryRun:R});Me(Ze.dryRun?`Dry run: would ${Ze.wouldDo?.join(", ")}`:Ze.ok?`Gait: ${He.short} (confirmed by the robot)`:`Gait ${He.short} failed: ${Ze.error}`)}catch(Ze){Me(`Gait: ${rn(Ze)}`)}finally{os(null),Se()}},T=async P=>{if(P.action==="direct"){await Ot("PUT","api/mode",{mode:"direct"}).catch(ce=>Me(rn(ce))),Se();return}if(P.action==="gait"){await cs(Number(P.rpc),!1);return}fe(P.action);try{const ce=await Ot("POST",P.action==="enable"?"api/drive/enable":"api/motion",P.action==="enable"?{dryRun:R}:{action:P.action,dryRun:R});Me(ce.dryRun?`Dry run: would ${ce.wouldCall?`call ${ce.wouldCall}`:ce.wouldDo?.join(", ")}`:ce.ok?`${P.label}: ${typeof ce.result=="string"?ce.result:JSON.stringify(ce.result)}`:`${P.label} failed: ${ce.error}`)}catch(ce){Me(`${P.label}: ${rn(ce)}`)}finally{fe(null)}};re.useEffect(()=>{const P=Ze=>{const Ht=Ze.target;return!!Ht&&(Ht.tagName==="INPUT"||Ht.tagName==="TEXTAREA"||Ht.tagName==="SELECT")},ce=()=>{const Ze={forward:0,strafe:0,turn:0};for(const Ht of Z.current)Object.assign(Ze,Object.fromEntries(Object.entries(wc[Ht]).map(([wa,Ol])=>[wa,Ze[wa]+Ol])));F(new Set(Z.current)),$t("keys",Ze)},He=Ze=>{if(Ze.code==="Escape"&&c){Ze.preventDefault(),Ze.stopImmediatePropagation(),l(null);return}if(P(Ze)||Ze.altKey||Ze.ctrlKey||Ze.metaKey)return;if(Ze.code==="Space"){Ze.preventDefault(),cn();return}if(c)return;if(Ze.code==="ShiftLeft"||Ze.code==="ShiftRight"){E.current.setBoost(1);return}if(Ze.code==="KeyC"&&!Ze.repeat){lt();return}if(Ze.code==="KeyV"&&!Ze.repeat){Qe();return}const Ht=Tc[Ze.code];Ht&&(Ze.preventDefault(),Z.current.has(Ht)||(Z.current.add(Ht),ce()))},st=Ze=>{if(Ze.code==="ShiftLeft"||Ze.code==="ShiftRight"){E.current.setBoost(0);return}const Ht=Tc[Ze.code];Ht&&Z.current.delete(Ht)&&ce()},zt=()=>{Z.current.clear(),F(new Set),E.current.setAxes("keys",{}),E.current.setBoost(0)};return addEventListener("keydown",He,!0),addEventListener("keyup",st),addEventListener("blur",zt),()=>{removeEventListener("keydown",He,!0),removeEventListener("keyup",st),removeEventListener("blur",zt)}},[c,cn,$t,lt,Qe]),re.useEffect(()=>{if(!navigator.getGamepads)return;const P=new Zh({setAxes:He=>$t("gamepad",He),setBoost:He=>E.current.setBoost(He),stop:cn,sitDown:cn},$),ce=setInterval(()=>{document.hidden||!document.hasFocus()?P.release():P.poll([...navigator.getGamepads()],performance.now())},16);return()=>{clearInterval(ce),P.release()}},[$t,cn]),re.useEffect(()=>{const P=()=>{const He=document.documentElement.style;He.setProperty("--topbar-h",Math.ceil(tt.current.getBoundingClientRect().height)+"px"),He.setProperty("--dock-h",Math.ceil(Ve.current.getBoundingClientRect().height)+"px")},ce=new ResizeObserver(P);return ce.observe(tt.current),ce.observe(Ve.current),P(),()=>ce.disconnect()},[]),re.useEffect(()=>{const P=()=>m(!1);return addEventListener("orientationchange",P),()=>removeEventListener("orientationchange",P)},[]);const O=P=>{d(ce=>{const He=new Set(ce);return He.delete(P)||He.add(P),Yr("m20.collapsed",{c:[...He]}),He})},z=i?.record;re.useEffect(()=>{if(!z?.active)return;const P=setInterval(()=>gt(Date.now()),1e3);return()=>clearInterval(P)},[z?.active]);const W=fa(z?.space,!!z?.active),V=async()=>{Ye(!0);try{if(z?.active){const P=await Ot("POST","api/record/stop");Te(P.file??""),Me(`Saved ${P.file??"the recording"}`)}else{const P=await Ot("POST","api/record/start"),ce=fa(P.space,!0);ce&&Me(ce.detail)}}catch(P){Me(`Recording: ${rn(P)}`)}await Se(),Ye(!1)},ge=async P=>{if(P==="direct"&&i?.mode!=="direct"&&Fe?.running){l(R_);return}await Ot("PUT","api/mode",{mode:P}).catch(ce=>Me(rn(ce))),Se()},we=async(P,ce)=>{const He=new Set(s?.blueprintStreams??[]);ce?He.add(P):He.delete(P),await Ot("PUT","api/settings",{blueprintStreams:[...He]}).catch(st=>Me(rn(st))),pe()},Ne=async(P=!1)=>{try{await Ot("PUT","api/settings",P?{reset:!0}:{source:ve.source,boards:JSON.parse(ve.boards)}),await pe(),nt(ce=>({...ce,note:"saved"})),Se()}catch(ce){nt(He=>({...He,note:rn(ce)}))}},xe=E.current.target,Be=i?.source==="fake",Ge=Be?"Simulated":Gi?D==="connected"?"Live":D==="off"?"Off":D:"No Desktop",We=Be?"warn":D==="connected"?"ok":D==="lost"||!Gi?"danger":"info",rt=I?.twist??{x:0,y:0,yaw:0},Tt=!!I?.moving,dt=K.fps>0,en=!Gi&&!Be?"The cameras come through DimOS Desktop's zenoh-gateway: open M20 Ctrl in Desktop.":K.error??`Waiting for the ${g.camera} camera (dimos/${g.camera}_camera_image, JPEG, or dimos/${g.camera}_camera, H.265)…`,ht=new Set(s?.blueprintStreams??[]),Xe=i?.boards.some(P=>P.indicators.network.level==="bad"),ze=i?.robot??null,it=ze?.link==="up",Mt=it?ze?.hottestMotor??null:null,In=ze?.battery?[ze.battery.left,ze.battery.right].filter(P=>P.present):[],ln=In.length?Math.min(...In.map(P=>P.level)):null,Jn=ze?.basic?.charge===2||In.some(P=>P.charging),_t=it&&(ze?.basic?.hardEstop||ze?.basic?.motion===2),qt=it?(ze?.errors??[]).filter(P=>D_.has(P.code)):[],Ii=(Mt?.celsius??0)>=qs||qt.length>0,Ct=(Mt?.celsius??0)<$s&&qt.length===0;re.useEffect(()=>{Ct&&Ue(!1)},[Ct]);const Qn=v.jsx("div",{className:"cam-switch seg",role:"group","aria-label":"camera",children:["front","rear"].map(P=>v.jsx("button",{type:"button","data-ui":`camera.${P}`,className:`dim-btn sm${g.camera===P?" on":""}`,title:`${P} camera (C switches)`,onClick:()=>_(ce=>({...ce,camera:P})),children:P==="front"?"Front":"Rear"},P))}),ls=P=>v.jsxs(v.Fragment,{children:[v.jsx("span",{className:"m",children:ue?`${(ue/1e3).toFixed(1)}k pts${P?"":` · ${J.scan.toFixed(0)} Hz`}`:"no lidar yet"}),v.jsx("button",{type:"button",className:`dim-btn sm ghost${b?" on":""}`,title:"keep the view on the robot",onClick:()=>x(!b),children:"Follow"}),!P&&v.jsx("button",{type:"button",className:"dim-btn sm ghost",title:"back behind the robot",onClick:()=>me.current?.recenter(),children:"Recenter"})]}),Fi=!!Xt&&!Xt.ok&&(Xt.known||i?.mode==="direct"),Ta=P=>Fi&&Xt?v.jsxs("div",{className:`drive-off-banner ${P}`,"data-ui":"drive.disabled",role:"status",children:[v.jsxs("span",{children:[v.jsx("b",{children:"Driving disabled:"})," ",Xt.reason]}),Xt.fixable&&i&&v.jsx("button",{type:"button",className:`dim-btn sm good${Date.now()-Un<3e3?" point":""}`,"data-ui":"drive.enable",onClick:()=>l(A_(i.mode)),children:"Enable driving"},Un)]}):null;return v.jsxs("div",{className:`stage${Be?" fake":""}${Fi?" drive-off":""}`,children:[v.jsxs("div",{className:`main-view ${g.main}${g.main==="camera"&&dt?" live":""}`,children:[v.jsxs("div",{className:"cam-box",style:{display:g.main==="camera"?void 0:"none"},children:[v.jsx("video",{ref:te,className:"cam-video",autoPlay:!0,muted:!0,playsInline:!0,disablePictureInPicture:!0}),v.jsx("canvas",{ref:H,className:"cam-canvas"})]}),ct&&v.jsxs("div",{className:`cam-mini${Ce?" live":""}`,"data-ui":"camera.mini",title:`the ${je} camera: tap to make it the main one`,onClick:lt,children:[v.jsxs("div",{className:"cam-box",children:[v.jsx("video",{ref:Pe,autoPlay:!0,muted:!0,playsInline:!0,disablePictureInPicture:!0}),v.jsx("canvas",{ref:he})]}),v.jsx("span",{className:"cam-mini-label",children:je==="front"?"Front":"Rear"}),v.jsx("button",{type:"button",className:"cam-mini-hide","data-ui":"camera.mini.hide","aria-label":"hide the small camera",title:"hide the small camera",onClick:P=>{P.stopPropagation(),_(ce=>({...ce,mini:!1}))},children:v.jsx(Pt,{name:"close",size:12})})]}),v.jsx("canvas",{ref:be,className:"map-canvas",style:{display:g.main==="map"?void 0:"none"}}),g.main==="camera"&&!dt&&v.jsxs("div",{className:"cam-ph",children:[v.jsx("div",{className:"glyph",children:v.jsx(Pt,{name:"camera",size:46})}),v.jsx("div",{children:en})]})]}),v.jsx("div",{className:"vignette"}),v.jsxs("div",{className:"topbar",ref:tt,children:[v.jsx("button",{type:"button",className:"dim-btn icon ghost panels-btn",title:"show/hide the panels","aria-label":"panels",onClick:()=>m(P=>!P),children:v.jsx(Pt,{name:"menu"})}),window.parent===window&&v.jsxs("div",{className:"brand",children:[v.jsx(Pt,{name:"dog",size:24}),v.jsx("span",{className:"dim-title name",children:"M20 Ctrl"})]}),v.jsxs("div",{className:`dim-badge pill ${We}`,title:Be?"Simulated: fake boards and a simulated robot (Settings → source). Nothing goes to the M20.":"the live topics (Desktop's zenoh-gateway)",children:[v.jsx("span",{className:"dot"}),v.jsx("span",{children:Ge})]}),v.jsxs("div",{className:`dim-badge pill hide-phone ${Fe?.running?"ok":i?.mode==="direct"?"":"warn"}`,title:Fe?.error??(Fe?.running?`running ${Fe.blueprint}`:"no blueprint running"),children:[v.jsx("span",{className:"dot"}),v.jsx("span",{className:"dim-mono",children:i?.mode==="direct"?"Direct mode":Fe?.running?Fe.blueprint:"No blueprint"})]}),j!==null&&v.jsxs("div",{className:`dim-badge pill hide-phone ${j?"ok":"warn"}`,title:"M20 command_ready: whether the robot takes velocity commands (Stand up makes it ready)",children:[v.jsx("span",{className:"dot"}),v.jsx("span",{children:j?"Ready to drive":"Not ready"})]}),R&&v.jsx("span",{className:"dim-badge warn",children:"Dry run"}),_t&&v.jsxs("span",{className:"dim-badge pill danger",title:"the M20 reports an e-stop: it won't move until it's released",children:[v.jsx("span",{className:"dot"}),ze?.basic?.hardEstop?"HARD E-STOP":"Soft e-stop"]}),ln!==null&&it&&v.jsxs("span",{className:`dim-badge dim-mono pill ${Fl(ln)}`,title:`battery: ${ze.battery.left.present?`left ${ze.battery.left.level}%`:"left bay empty"}, ${ze.battery.right.present?`right ${ze.battery.right.level}%`:"right bay empty"}${Jn?", charging":""}`,children:[v.jsx("span",{className:"dot"}),In.length===2?v.jsxs(v.Fragment,{children:[v.jsxs("span",{className:"hide-phone",children:[ze.battery.left.level,"% · ",ze.battery.right.level,"%"]}),v.jsxs("span",{className:"show-phone",children:[ln,"%"]})]}):`${ln}%`,Jn?" ⚡":""]}),it&&ze?.basic&&v.jsxs("span",{className:`dim-badge pill hide-phone ${Xt?.ok?"ok":"warn"}`,title:`the robot's control mode: ${ze.basic.usage} (blueprint mode drives in navigation, direct mode in regular)`,children:[v.jsx("span",{className:"dot"}),ze.basic.usage==="navigation"?"Nav mode":`${ze.basic.usage[0].toUpperCase()}${ze.basic.usage.slice(1)} mode`]}),it&&ze?.basic&&v.jsx("span",{className:"dim-badge pill gait-badge","data-ui":"gait.current",title:`the robot's gait: ${ze.basic.gaitName} (suits ${Wi.find(P=>P.code===ze.basic.gait)?.suits??"?"})`,children:C_(ze.basic.gait,ze.basic.gaitName)}),Mt&&v.jsxs("span",{className:`dim-badge dim-mono pill hide-phone ${ma(Mt.celsius)}`,title:`the hottest motor: ${Yi(Mt.joint)} (warm from ${$s}°C, hot from ${qs}°C)`,children:[v.jsx("span",{className:"dot"}),Mt.celsius.toFixed(0),"°C"]}),v.jsx(z_,{pad:U}),v.jsx("div",{className:"spacer"}),W&&v.jsxs("span",{"data-ui":"record.space_warning",role:"status",className:`dim-badge pill rec-space ${W.full?"danger":"warn"}`,title:W.detail,onClick:()=>ke(!0),children:[v.jsx("span",{className:"dot"}),v.jsx("span",{className:"hide-phone",children:W.text}),v.jsx("span",{className:"show-phone",children:W.short})]}),v.jsxs("div",{className:"rec-split",children:[v.jsxs("button",{type:"button","data-ui":"record",className:`dim-btn sm rec-btn${z?.active?" on":""}`,disabled:Le,title:(z?.active?`Recording to ${z.file}: click to stop and save it`:"Record to an .mcap: the cameras, lidar, pose, tf, driving, robot status, board stats and system logs (⋯ picks)")+(W?`
${W.detail}`:""),onClick:V,children:[v.jsx("span",{className:"rec-dot"}),Le?z?.active?"Saving…":"Starting…":z?.active?v.jsxs(v.Fragment,{children:[v.jsxs("span",{className:"hide-phone",children:["Stop ·"," "]}),O_((G-z.startedAt)/1e3),v.jsxs("span",{className:"hide-phone",children:[" ","· ",F_(z.bytes)]})]}):"Record"]}),v.jsx("button",{type:"button","data-ui":"record.options",className:"dim-btn sm rec-more-btn",title:"Recording options","aria-label":"Recording options","aria-expanded":Oe,onClick:()=>ke(!Oe),children:"⋯"})]}),v.jsx("button",{type:"button","data-ui":"stop",className:"dim-btn danger estop",title:"STOP (Space): every drive input let go, zero velocity",onClick:cn,children:"STOP"})]}),(t||Be)&&v.jsx("div",{className:`banner ${t?"danger":"warn"}`,children:t?`M20 Ctrl's backend: ${t}`:"Simulated: fake boards and a simulated robot (Settings → source). Nothing goes to the M20."}),Oe&&v.jsx(y_,{record:z,onClose:()=>ke(!1),onToast:Me}),v.jsxs("div",{className:`left-col${f?" open":""}`,children:[v.jsxs("div",{className:"rail",children:[v.jsx(Mi,{title:"Robot",meta:ze?.link==="up"?ze.basic?.motionName:ze?.link==="down"?"no reports":ze?.link??void 0,collapsed:h.has("Robot"),onToggle:()=>O("Robot"),children:ze?v.jsx(I_,{robot:ze}):v.jsx("div",{className:"muted",children:"Waiting for the backend…"})}),v.jsx(Mi,{title:"Boards",meta:Xe?"unreachable":void 0,collapsed:h.has("Boards"),onToggle:()=>O("Boards"),children:v.jsxs("div",{className:"boards",children:[i?.boards.map(P=>v.jsx(k_,{board:P,now:i.now},P.name)),!i&&v.jsx("div",{className:"muted",children:"Waiting for the backend…"})]})}),v.jsxs(Mi,{title:"Blueprint",meta:i?.mode==="direct"?"direct":Fe?.running?"running":"none",collapsed:h.has("Blueprint"),onToggle:()=>O("Blueprint"),children:[v.jsxs("div",{className:"seg mode-switch",role:"group","aria-label":"mode",children:[v.jsx("button",{type:"button","data-ui":"mode.blueprint",className:`dim-btn sm${i?.mode==="blueprint"?" on":""}`,title:"Watch, record and command the running dimos blueprint",onClick:()=>ge("blueprint"),children:"Blueprint"}),v.jsx("button",{type:"button","data-ui":"mode.direct",className:`dim-btn sm${i?.mode==="direct"?" on":""}`,title:"Boards only: no blueprint, no motion",onClick:()=>ge("direct"),children:"Direct"})]}),v.jsxs("div",{className:"kv",children:[v.jsx("span",{className:"k",children:"blueprint"}),v.jsx("span",{className:"v",children:Fe?.running?Fe.blueprint:"none"}),v.jsx("span",{className:"k",children:"connection"}),v.jsx("span",{className:"v",children:Fe?.connection?.id??"–"}),v.jsx("span",{className:"k",children:"drive topic"}),v.jsx("span",{className:"v",title:xe.kind==="none"?xe.why:"",children:xe.kind==="topic"?xe.stream:xe.kind==="direct"?"basic_server":xe.kind==="fake"?"simulated":"none"}),v.jsx("span",{className:"k",children:"pose"}),v.jsx("span",{className:"v",children:J.pose?`${J.pose.toFixed(0)} Hz`:"–"}),v.jsx("span",{className:"k",children:"camera"}),v.jsx("span",{className:"v",children:dt?`${K.fps} fps · ${K.width}×${K.height} ${K.kind==="jpeg"?"JPEG":K.kind==="stream"?"video":"H.265"}`:"–"})]}),Fe?.error&&v.jsx("div",{className:"note error",children:Fe.error}),i?.mode==="direct"&&v.jsx("div",{className:"note",children:i.directMotion})]}),v.jsx(Mi,{title:"Speed",collapsed:h.has("Speed"),onToggle:()=>O("Speed"),children:v.jsx("div",{className:"speed",children:v.jsxs("div",{className:"speed-foot",children:[v.jsx("span",{children:"Shift / LT boosts ×1.6"}),v.jsxs("label",{className:"dry",children:[v.jsx("input",{type:"checkbox","data-ui":"dry_run",checked:R,onChange:P=>w(P.target.checked)}),"dry run"]}),v.jsx("button",{type:"button",onClick:()=>A(ea),children:"reset"})]})})}),Fe?.running&&v.jsxs(Mi,{title:"Streams",meta:`${Fe.streams.length}`,collapsed:h.has("Streams"),onToggle:()=>O("Streams"),children:[v.jsx("div",{className:"note",children:"Ticked streams are sampled once a second, shown here and recorded."}),v.jsx("div",{className:"streams",children:Fe.streams.map(P=>{const ce=Fe.peeked?.[P.name];return v.jsxs("label",{className:"stream",title:`${P.module} · ${P.type} · ${P.direction}`,children:[v.jsx("input",{type:"checkbox",checked:ht.has(P.name),onChange:He=>we(P.name,He.target.checked)}),v.jsx("span",{className:"dim-mono",children:P.name}),v.jsx("span",{className:"dim-mono muted",children:P.type.split(".").pop()}),ce&&v.jsx("span",{className:"dim-mono val",children:JSON.stringify(ce.value)})]},`${P.module}.${P.name}.${P.direction}`)})})]}),v.jsx(Mi,{title:"Settings",collapsed:h.has("Settings"),onToggle:()=>O("Settings"),children:v.jsxs("div",{className:"settings",children:[v.jsxs("label",{children:["Board stats from",v.jsxs("select",{className:"dim-input","data-ui":"settings.source",value:ve.source,onChange:P=>nt({...ve,source:P.target.value}),children:[v.jsx("option",{value:"ssh",children:"ssh (the real boards)"}),v.jsx("option",{value:"fake",children:"fake boards (simulated)"})]})]}),v.jsxs("label",{children:["Boards (ssh targets, tried in order)",v.jsx("textarea",{className:"dim-input dim-mono",rows:8,value:ve.boards,onChange:P=>nt({...ve,boards:P.target.value})})]}),v.jsxs("div",{className:"row",children:[v.jsx("button",{type:"button",className:"dim-btn sm","data-ui":"settings.save",onClick:()=>Ne(),children:"Save"}),v.jsx("button",{type:"button",className:"dim-btn sm ghost",onClick:()=>Ne(!0),children:"Defaults"}),v.jsx("span",{className:"muted",children:ve.note||ye&&`last recording: ${ye}`})]}),v.jsxs("div",{className:"note",children:["Keys: W/S forward·back, A/D turn, Q/E strafe, Shift boost, Space STOP, C front/rear camera, V camera/3D. Gamepad:"," ",Yc.map(([P,ce])=>`${P}: ${ce}`).join("; "),"."]})]})})]}),v.jsxs("div",{className:`dim-panel glass card view-card${p?" big":""}${Ee?" collapsed":""}`,children:[v.jsxs("div",{className:"view-head",children:[v.jsxs("h3",{className:"dim-label",title:"click to collapse / expand",onClick:()=>O("View"),children:[v.jsx("span",{className:"chev",children:v.jsx(Pt,{name:"chevron-down",size:10})}),g.main==="camera"?"3D":"Camera"]}),g.main==="camera"?ls(!0):Qn,v.jsx("button",{type:"button",className:"dim-btn icon ghost expand",title:"swap with the main view (V)","aria-label":"swap",onClick:Qe,children:v.jsx(Pt,{name:"swap"})}),v.jsx("button",{type:"button",className:`dim-btn icon ghost expand${p?" on":""}`,title:p?"Shrink":"Expand","aria-label":"Expand",onClick:()=>u(P=>!P),children:v.jsx(Pt,{name:p?"shrink":"expand"})})]}),v.jsx("canvas",{ref:de,className:"map-canvas",style:{display:g.main==="camera"?void 0:"none"}}),v.jsxs("div",{className:"cam-box",style:{display:g.main==="map"?void 0:"none"},children:[v.jsx("video",{ref:se,className:"cam-video",autoPlay:!0,muted:!0,playsInline:!0,disablePictureInPicture:!0}),v.jsx("canvas",{ref:ie,className:"cam-canvas"})]})]})]}),v.jsxs("div",{className:"main-tools",children:[g.main==="camera"?Qn:v.jsx("div",{className:"dim-panel glass map-tools",children:ls(!1)}),g.main==="camera"&&v.jsx("button",{type:"button",className:`dim-btn sm view-swap${g.mini?" on":""}`,"data-ui":"camera.mini.toggle","aria-pressed":g.mini,title:g.mini?"hide the small picture of the other camera":"show the other camera, small, in the corner",onClick:()=>_(P=>({...P,mini:!P.mini})),children:"Mini"}),v.jsxs("button",{type:"button",className:"dim-btn sm view-swap","data-ui":"view.swap",title:"camera / 3D (V)",onClick:Qe,children:[v.jsx(Pt,{name:g.main==="camera"?"cube":"camera",size:14}),g.main==="camera"?"3D":"Camera"]})]}),Ta("side"),v.jsxs("div",{className:"side-speeds dim-panel glass",children:[v.jsx(Hs,{label:"Driving speed",value:L.linear,unit:"m/s",kind:"linear",onChange:P=>A(ce=>({...ce,linear:P}))}),v.jsx(Hs,{label:"Turning speed",value:L.angular,unit:"rad/s",kind:"angular",onChange:P=>A(ce=>({...ce,angular:P}))})]}),v.jsxs("div",{className:`dim-panel glass dim-mono vel${Tt?" on":""}`,children:[v.jsxs("div",{className:"row",children:[v.jsx("span",{children:"vx"}),v.jsx("span",{children:rt.x.toFixed(2)})]}),v.jsxs("div",{className:"row",children:[v.jsx("span",{children:"vy"}),v.jsx("span",{children:rt.y.toFixed(2)})]}),v.jsxs("div",{className:"row",children:[v.jsx("span",{children:"ω"}),v.jsx("span",{children:rt.yaw.toFixed(2)})]}),v.jsxs("div",{className:"row muted",title:xe.kind==="none"?xe.why:"",children:[v.jsx("span",{children:R?"dry run":xe.kind==="topic"?xe.stream:xe.kind==="direct"?"basic_server":xe.kind==="fake"?"simulated":"can't drive"}),v.jsx("span",{children:I?.publishing?"●":""})]})]}),v.jsx("div",{className:"dpad",children:w_.map(({key:P,cls:ce,icon:He,help:st})=>v.jsx("button",{type:"button","data-ui":`dpad.${ce}`,className:`dim-btn icon db ${ce}${S.has(P)?" held":""}${xe.kind==="none"?" blocked":""}`,title:xe.kind==="none"?xe.why??st:st,onPointerDown:zt=>{zt.preventDefault(),zt.currentTarget.setPointerCapture?.(zt.pointerId),Z.current.add(P),F(new Set(Z.current)),$t("dpad",wc[P])},onPointerUp:()=>{Z.current.delete(P),F(new Set(Z.current)),E.current.setAxes("dpad",{})},onPointerCancel:()=>{Z.current.delete(P),F(new Set(Z.current)),E.current.setAxes("dpad",{})},children:v.jsx(Pt,{name:He})},P))}),v.jsxs("div",{className:"sticks",children:[Ta("phone"),v.jsxs("div",{className:"stick-speeds",children:[v.jsx(Hs,{label:"speed",value:L.linear,unit:"m/s",kind:"linear",onChange:P=>A(ce=>({...ce,linear:P}))}),v.jsx(Hs,{label:"turn",value:L.angular,unit:"rad/s",kind:"angular",onChange:P=>A(ce=>({...ce,angular:P}))})]}),v.jsx(bc,{className:"stick-zone left",label:"move","data-ui":"stick.left",onMove:(P,ce)=>$t("left-stick",{forward:ce,strafe:-P})}),v.jsxs("div",{className:"stick-middle",children:[v.jsxs("div",{className:`vel-mini dim-mono${Tt?" on":""}`,title:xe.kind==="none"?xe.why:"",children:[v.jsxs("span",{children:["vx ",rt.x.toFixed(2)]}),v.jsxs("span",{children:["vy ",rt.y.toFixed(2)]}),v.jsxs("span",{children:["ω ",rt.yaw.toFixed(2)]}),v.jsx("span",{className:"muted",children:R?"dry run":xe.kind==="topic"?xe.stream:xe.kind==="direct"?"basic_server":xe.kind==="fake"?"simulated":"can't drive"})]}),v.jsxs("button",{type:"button",className:"dim-btn sm cam-flip","data-ui":"camera.flip",onClick:lt,title:"front / rear camera",children:[v.jsx(Pt,{name:"camera",size:14}),g.camera==="front"?"Front":"Rear"]}),v.jsx("button",{type:"button",className:"dim-btn danger stick-stop","data-ui":"stick.stop",onPointerDown:P=>{P.preventDefault(),cn()},children:"STOP"})]}),v.jsx(bc,{className:"stick-zone right",label:"turn",axes:"x","data-ui":"stick.right",onMove:P=>$t("right-stick",{turn:-P})})]}),v.jsxs("div",{className:"dock",ref:Ve,children:[it&&ze?.basic&&v.jsx("span",{className:`dim-badge mode-badge hide-phone ${_t?"danger":ze.basic.motion===1||ze.basic.motion===17?"ok":""}`,title:"the M20's motion state and gait (its own status report)",children:ze.basic.motionName}),it&&ze?.basic&&v.jsxs("label",{className:"gait-pick",title:"the robot's gait (confirmed by its own report)",children:[v.jsx("span",{className:"hide-phone",children:"Gait"}),v.jsxs("select",{className:"dim-select","data-ui":"gait.pick",value:Ui??ze.basic.gait,disabled:Ui!==null,onChange:P=>cs(Number(P.target.value),!0),children:[!Wi.some(P=>P.code===ze.basic.gait)&&v.jsx("option",{value:ze.basic.gait,children:ze.basic.gaitName}),Wi.map(P=>v.jsxs("option",{value:P.code,children:[P.short," — ",P.suits]},P.code))]}),Ui!==null&&v.jsx("span",{className:"muted",children:"…"})]}),Ac.map(P=>{const ce=as(P);return v.jsx("button",{type:"button","data-ui":`motion.${P.action}`,className:`dim-btn act ${P.tone}`,disabled:!!ce||q===P.action,title:ce??P.title,onClick:()=>l(P),children:q===P.action?`${P.label}…`:P.label},P.action)})]}),v.jsx("div",{className:"dim-toasts toast-stack",children:v.jsx("div",{className:`dim-toast toast${o?" show":""}`,children:o})}),v.jsx("div",{className:"scrim"+(f?" open":""),onClick:()=>m(!1)}),Ii&&!Ae&&v.jsx("div",{className:"overheat-back",role:"alertdialog","aria-labelledby":"overheat-title",children:v.jsxs("div",{className:"overheat dim-panel glass",children:[v.jsxs("header",{id:"overheat-title",children:[v.jsx(Pt,{name:"warn",size:20}),"Warning: M20 overheating"]}),v.jsxs("p",{children:[Mt&&Mt.celsius>=qs?`The ${Yi(Mt.joint)} motor is at ${Mt.celsius.toFixed(0)}°C. `:"",qt.map(P=>`${P.name[0].toUpperCase()}${P.name.slice(1)}${P.parts.length?` (${P.parts.map(Yi).join(", ")})`:""}`).join("; "),qt.length?". ":"","Have the robot lie down until it cools below ",$s,"°C."]}),v.jsxs("footer",{children:[v.jsx("button",{type:"button",className:"dim-btn","data-ui":"overheat.dismiss",onClick:()=>Ue(!0),children:"Dismiss"}),v.jsx("button",{type:"button",className:"dim-btn danger","data-ui":"overheat.lie_down",autoFocus:!0,onClick:()=>{Ue(!0),l(Ac.find(P=>P.action==="liedown"))},children:"Lie down…"})]})]})}),v.jsx("div",{className:"confirm"+(c?" show amber":""),onClick:P=>P.target===P.currentTarget&&l(null),children:c&&v.jsxs("div",{className:"confirm-box",children:[v.jsx("div",{className:"glyph",children:v.jsx(Pt,{name:"warn",size:44})}),v.jsxs("h2",{className:"dim-h1",children:[c.label," —"," ",c.action==="direct"?"switch how it drives":R?"dry run":"the robot moves"]}),v.jsx("p",{dangerouslySetInnerHTML:{__html:c.warn+(R?"<br><b>Dry run:</b> nothing is sent.":"")}}),v.jsxs("div",{className:"confirm-actions",children:[v.jsx("button",{type:"button",className:"dim-btn",autoFocus:!0,onClick:()=>l(null),children:"Cancel"}),v.jsxs("button",{type:"button",className:"dim-btn danger",id:"confirm-go","data-ui":"confirm.go",onClick:()=>{const P=c;l(null),T(P)},children:[c.label," now"]})]})]})})]})}function z_({pad:i}){if(!i.connected)return null;const[e,t]=i.stopped?["warn","Stopped — press A"]:i.ready?["ok","Gamepad"]:["warn","Center the sticks"];return v.jsxs("span",{className:`dim-badge hide-phone ${e}`,title:`Gamepad: ${i.id}
${Yc.map(([n,s])=>`${n}: ${s}`).join(`
`)}`,children:[v.jsx(Pt,{name:"gamepad",size:12}),t]})}const X_=Object.freeze(Object.defineProperty({__proto__:null,App:B_},Symbol.toStringTag,{value:"Module"}));export{B_ as A,X_ as a,j_ as z};
