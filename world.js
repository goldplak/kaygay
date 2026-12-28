/* Dünya: gökyüzü, ışık, dağlar, deniz, bitkiler, yol malzemesi */
const T=THREE;
const {sin,cos,abs,min,max,PI,random:R,floor,exp,sign,hypot,sqrt}=Math;
const clamp=(v,a,b)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t,rr=(a,b)=>a+R()*(b-a),pick=a=>a[floor(R()*a.length)],smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=h=>new T.Color(h).convertSRGBToLinear();
const hash=(x,y)=>{const v=sin(x*127.1+y*311.7)*43758.5453;return v-floor(v)};
const noise=(x,y)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)*2-1};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- bölgeler ---------- sun: ışığın geldiği yön, si: gücü, ei: gökyüzü ışığı, ex: pozlama */
const ZL=700,TN=130; // bölge uzunluğu, bölge sonundaki tünelin uzunluğu
const Z=[
 {n:'Çam Geçidi',top:'#2168b4',hor:'#bfd8e4',hill:'#5b7a5a',g1:'#5f7a35',g2:'#8a9448',rock:'#8b867c',road:'#726f69',sc:'#ffe0b4',sun:[-.62,.62,.38],si:2.6,ei:1.75,ex:.80,fog:.0046,cl:.42,snow:.55,sand:0,night:0,sea:0,p:'pine',w:[.9,.95,.8,.25,.035]},
 {n:'Kızıl Kanyon',top:'#2a78bd',hor:'#e8cba6',hill:'#b06a45',g1:'#c0764a',g2:'#d69a68',rock:'#a5532f',road:'#77706c',sc:'#ffe3bd',sun:[.55,.70,.42],si:2.7,ei:1.6,ex:.80,fog:.0052,cl:.28,snow:-1,sand:1,night:0,sea:0,p:'cactus',w:[1,.8,.55,.12,.03]},
 {n:'Karlı Zirve',top:'#3f74ad',hor:'#d3e0ea',hill:'#6e7f92',g1:'#dfe8f0',g2:'#f1f5f8',rock:'#6f747c',road:'#5f656c',sc:'#fff0dc',sun:[-.66,.50,.25],si:2.0,ei:1.35,ex:.68,fog:.0066,cl:.6,snow:1.4,sand:1,night:0,sea:0,p:'snow',w:[1,1,1,1.7,.055]},
 {n:'Sahil Yolu',top:'#4a5c94',hor:'#f0a468',hill:'#6a5a66',g1:'#b09a62',g2:'#7f8748',rock:'#8d6b55',road:'#6e6a6c',sc:'#ffb070',sun:[-.40,.20,-.89],si:3.0,ei:1.9,ex:.85,fog:.0046,cl:.55,snow:-1,sand:.75,night:.35,sea:1,p:'palm',w:[1,.75,.4,.15,.03]},
 {n:'Gece Ormanı',top:'#0c1420',hor:'#28333f',hill:'#1d2c3c',g1:'#4c6238',g2:'#6c7a46',rock:'#77756f',road:'#5b5f66',sc:'#9fc0ff',sun:[.45,.55,-.70],si:.45,ei:1.9,ex:1.15,fog:.0068,cl:.35,snow:.5,sand:0,night:1,sea:0,p:'pine',w:[1.6,2.2,.5,.10,.05]}];
for(const z of Z){for(const k of['top','hor','hill','g1','g2','rock','road','sc'])z[k]=C(z[k]);z.sun=V(...z.sun).normalize()}
/* bölge, tünelin karanlık girişinde değişir */
const zoneAt=s=>{const i=max(0,floor(s/ZL)),f=smooth(ZL-TN+8,ZL-TN+26,s-i*ZL);return[Z[i%5],Z[(i+1)%5],f,i]};
const zc=(k,s,o)=>{const[a,b,f]=zoneAt(s);return o.copy(a[k]).lerp(b[k],f)},zn=(k,s)=>{const[a,b,f]=zoneAt(s);return mix(a[k],b[k],f)};
const inTunnel=s=>{const m=s%ZL;return s>ZL/2&&m>=ZL-TN&&m<=ZL};
const tunDark=s=>{const m=((s%ZL)+ZL)%ZL;return s<ZL/2?0:smooth(ZL-TN-2,ZL-TN+8,m)*(1-smooth(ZL-6,ZL+2,m))};

/* ---------- çizici ---------- */
function makeWorld(gl,tex){
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.3,1200);
gl.outputEncoding=T.sRGBEncoding;gl.toneMapping=T.ACESFilmicToneMapping;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;
scene.fog=new T.FogExp2('#fff',.006);
const U={time:{value:0},top:{value:V()},hor:{value:V()},sc:{value:V()},hill:{value:V()},sd:{value:V(0,1,0)},night:{value:0},cl:{value:.5},snow:{value:0},gnd:{value:V()},wet:{value:0},sand:{value:0},glow:{value:0},
 lampGlow:{value:0},ov:{value:0},rain:{value:0},snr:{value:0},wnd:{value:0},flash:{value:0},cam:{value:V()}};
for(const k of['top','hor','sc','hill','gnd'])U[k].value=new T.Color();
/* bulut, dağ ve deniz desenleri bir kez dokuya hesaplanır, her karede yeniden hesaplanmaz */
const nTex=(()=>{const N=256,d=new Uint8Array(N*N*4),hs=(x,y,p)=>hash(((x%p)+p)%p+p*.37,((y%p)+p)%p),vn=(x,y,p)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(hs(i,j,p),hs(i+1,j,p),u),mix(hs(i,j+1,p),hs(i+1,j+1,p),u),v)};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let a=.5,r=0;for(let o=0;o<4;o++){const p=8<<o;r+=a*vn(x/N*p,y/N*p,p);a*=.5}const k=(y*N+x)*4;d[k]=r*255;d[k+1]=vn(x/N*32,y/N*32,32)*255;d[k+3]=255}
 const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
U.nT={value:nTex};
const NOI=`uniform sampler2D nT;float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){return texture2D(nT,p/32.).g;}
float fb(vec2 p){return texture2D(nT,p/8.).r;}`;
const OUT='\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n';
const skyF=env=>NOI+`uniform vec3 top,hor,sc,sd,gnd;uniform float night,cl,time,ov,flash;varying vec3 p;
void main(){vec3 q=normalize(p);float y=q.y;vec3 c=mix(hor,top,pow(clamp(y*1.35,0.,1.),.52));float d=max(dot(q,sd),0.);
c+=sc*(1.-ov*.9)*(1.-night*.75)*(.22*pow(d,6.)+.35*pow(d,60.));
${env?'c=mix(c,gnd,1.-smoothstep(-.12,0.,y));c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.5);':`c+=sc*pow(1.-ov,3.)*mix(24.,1.7,night)*smoothstep(mix(.9994,.9990,night),mix(.99965,.99925,night),d);
if(y>.0){vec2 g=q.xz/(y+.10);float st=h2(floor(q.xz/(1.+y)*420.));c+=(1.-ov)*night*night*vec3(.8,.9,1.1)*smoothstep(.9975,1.,st)*smoothstep(.05,.3,y);
float n=fb(g*1.15+time*.006),m=smoothstep(1.02-cl,1.40-cl,n+.32*fb(g*3.7-time*.004)),fade=smoothstep(.015,.17,y);
float l=clamp((n-fb(g*1.15+time*.006+sd.xz*.22))*3.+.62,0.,1.);vec3 k=mix(mix(top,hor,.55)*.75,hor*.62+sc*(1.-ov*.85)*mix(.62,.05,night),l)*mix(1.,.82,ov)+sc*(1.-ov)*(1.-night)*.5*pow(d,8.);c+=flash*vec3(.5,.6,.9)*m;c=mix(c,k,m*fade*.88);}`}
gl_FragColor=vec4(c,1.);${env?'':OUT}}`;
const pV='varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const back=new T.Group();scene.add(back);
const sky=new T.Mesh(new T.SphereGeometry(1000,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:pV,fragmentShader:skyF(false)}));sky.renderOrder=5;back.add(sky);
/* gökyüzünden yansıma haritaları: her bölge için bir kez */
const setZone=(s)=>{for(const k of['top','hor','sc','hill'])zc(k,s,U[k].value);zc('sun',s,U.sd.value).normalize();for(const k of['night','cl','snow','sand'])U[k].value=zn(k,s);zc('g1',s,U.gnd.value).multiplyScalar(.45)};
const pmrem=new T.PMREMGenerator(gl),es=new T.Scene();es.add(new T.Mesh(new T.SphereGeometry(50,24,16),new T.ShaderMaterial({side:T.BackSide,uniforms:U,vertexShader:pV,fragmentShader:skyF(true)})));
const envs=Z.map((z,i)=>{setZone(i*ZL+100);return pmrem.fromScene(es,.02,.1,100).texture});
if(0){const e2=new T.Scene();e2.background=new T.Color(.07,.06,.05);const q=new T.Mesh(new T.BoxGeometry(1,.1,30),new T.MeshBasicMaterial({color:new T.Color(2.8,2.25,1.6)}));q.position.y=6;e2.add(q);envs.tunnel=pmrem.fromScene(e2,.04).texture}
/* uzak dağlar */
{const NA=300,NR=12,p=[],ix=[],ht=(a,r,l)=>{const x=cos(a)*3.1,y=sin(a)*3.1;let h=0,k=1;for(let o=0;o<5;o++){h+=k*(1-abs(noise(x*2**o*.9+r*2**o*1.3+o*9,y*2**o*.9+o*4-r*2**o)));k*=.5}return h};
 for(let j=0;j<=NR;j++)for(let i=0;i<=NA;i++){const t=j/NR,a=i/NA*2*PI,r=mix(330,760,t),b=min(t*2.4,1)*(.55+.45*t);const h=-95+b*max(0,(ht(i===NA?0:a,t*1.4)-.95))*235*(.75+.4*noise(cos(a)*2+4,sin(a)*2));p.push(cos(a)*r,h,sin(a)*r)}
 for(let j=0;j<NR;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i,b=a+NA+1;ix.push(a,a+1,b,b,a+1,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
 const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:'varying vec3 n,q;void main(){n=normal;q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:NOI+`uniform vec3 hor,hill,sc,sd,top;uniform float snow,night;varying vec3 n,q;void main(){vec3 N=normalize(n);if(N.y<0.)N=-N;float a=atan(q.z,q.x)*60.,r=length(q.xz);float d=fb(vec2(a,r*.05+q.y*.06));N=normalize(N+vec3(d-.45,0.,vn(vec2(a*2.,q.y*.1))-.5)*.7);
  vec3 c=hill*(.55+.8*d);float s=smoothstep(.0,.18,snow-.55+(q.y-20.)/170.+(d-.5)*.5+(N.y-.6)*.35);if(snow>-.5)c=mix(c,vec3(.86,.9,.95),s);
  c*=max(dot(N,sd),0.)*sc*mix(1.7,.5,night)+mix(top,hor,.5)*.75;float hz=clamp(mix(.38,.80,(r-330.)/430.)+1.-smoothstep(-70.,45.,q.y),0.,1.);gl_FragColor=vec4(mix(c,hor,hz),1.);${OUT}}`}));back.add(m);back.hills=m}
/* deniz */
const sea=new T.Mesh(new T.CircleGeometry(990,48).rotateX(-PI/2),new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 w;varying vec2 l;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;l=position.xz;gl_Position=projectionMatrix*viewMatrix*q;}',
 fragmentShader:NOI+`uniform vec3 hor,top,sc,sd;uniform float time;varying vec3 w;varying vec2 l;void main(){vec3 v=normalize(cameraPosition-w);float r=length(l);vec2 g=w.xz;float k=1./(1.+r*.004);
 vec2 e=vec2(vn(g*.22+time*.5)-.5+.6*(vn(g*.7-time*.8)-.5),vn(g*.22+40.-time*.4)-.5+.6*(vn(g*.7+9.+time*.7)-.5))*.30*k;vec3 N=normalize(vec3(e.x,1.,e.y));float f=.03+.97*pow(1.-max(dot(N,v),0.),5.);
 vec3 R=reflect(-v,N);vec3 sk=mix(hor,top,pow(clamp(R.y*1.35,0.,1.),.52));vec3 c=mix(vec3(.012,.07,.09),sk,f);float s=max(dot(R,sd),0.);c+=sc*(3.5*pow(s,260.)+.45*pow(s,24.));gl_FragColor=vec4(mix(c,hor,smoothstep(250.,900.,r)),1.);${OUT}}`}));
back.add(sea);

/* ---------- ışıklar ---------- */
const sun=new T.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0004;sun.shadow.normalBias=.045;
Object.assign(sun.shadow.camera,{left:-15,right:15,top:24,bottom:-15,near:20,far:140});const fill=new T.HemisphereLight('#fff','#777',.5);scene.add(sun,sun.target,fill);
const lamps=[0,1].map(()=>{const l=new T.PointLight('#ffc48a',0,26,1.6);scene.add(l);return l});   // en yakın lambalar gerçek ışık verir
const head=new T.SpotLight('#eaf2ff',0,46,.42,.7,1.2);scene.add(head,head.target);                     // kask feneri

/* ---------- malzemeler ---------- */
for(const t of[tex.ground,tex.asphalt]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=min(8,gl.capabilities.getMaxAnisotropy())}
tex.leaf.anisotropy=4;tex.leaf.encoding=T.sRGBEncoding;
const BUMP=`vec3 bmp(vec3 N,float h,float k){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);vec3 r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2)*k;return normalize(abs(d)*N-g);}`;
let pk=0;
const patch=(m,vs,fs)=>{const key='p'+pk++;m.customProgramCacheKey=()=>key;m.onBeforeCompile=s=>{Object.assign(s.uniforms,TUN,{gT:{value:m.tx},wet:U.wet,time:U.time,uSand:U.sand,rain:U.rain,snr:U.snr,wnd:U.wnd});for(const[a,b]of vs)s.vertexShader=s.vertexShader.replace(a,b);for(const[a,b]of fs)s.fragmentShader=s.fragmentShader.replace(a,b)};return m};
const cm='#include <common>',bv='#include <begin_vertex>',mf='#include <map_fragment>',nm='#include <normal_fragment_maps>',rf='#include <roughnessmap_fragment>';
const ground=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0});ground.tx=tex.ground;
patch(ground,[[cm,cm+'\nattribute vec4 gd;varying vec4 vG;'],[bv,bv+'\nvG=gd;']],
 [[cm,cm+'\nuniform sampler2D gT;varying vec4 vG;float gH;'+BUMP],[mf,`vec3 t1=texture2D(gT,vG.xy*.21).rgb,t2=texture2D(gT,vG.yx*.047+.3).rgb,t3=texture2D(gT,vG.xy*.013).rgb;
  vec3 t=t1*.62+t2*.38;float g=.42+1.35*t.r,s=.72+.56*t.g,r=.18+1.15*t.b;float rk=clamp(vG.w+(t2.b-.6)*.9*step(.02,vG.w),0.,1.);gH=mix(mix(g*.9,s*.55,vG.z),r*1.6,rk);diffuseColor.rgb*=mix(mix(g,s,vG.z),r,rk)*(.72+.45*t3.b);`],
  [nm,nm+'\nnormal=bmp(normal,gH,.055*(1.-smoothstep(8.,70.,length(vViewPosition))));']]);
const road=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0});road.tx=tex.asphalt;
patch(road,[[cm,cm+'\nattribute vec2 rd;varying vec2 vR;'],[bv,bv+'\nvR=rd;']],
 [[cm,cm+'\nuniform sampler2D gT;uniform float wet,rain,snr,time;varying vec2 vR;float rH,rW,rP,rR;float rip(vec2 p){vec2 i=floor(p),f=fract(p)-.5;float h=fract(sin(dot(mod(i,191.),vec2(12.71,31.17)))*4375.85),t=fract(time*1.5+h),r=length(f-(vec2(h,fract(h*17.))-.5)*.45)-t*.42;return sin(r*70.)*(1.-smoothstep(0.,.08,abs(r)))*(1.-t);}'+BUMP],[mf,`vec3 a=texture2D(gT,vR*.55).rgb,b=texture2D(gT,vR.yx*.11+.37).rgb,c=texture2D(gT,vR*.031+.1).rgb;
  float x=abs(vR.x),trk=exp(-pow((abs(x-2.1)-.8)/.32,2.)),fw=fwidth(vR.x)+.004;float wear=smoothstep(.30,.62,a.g*.45+b.r*.75+.02);
  float ln=1.-smoothstep(.065,.065+fw,abs(x-3.86))+(1.-smoothstep(.06,.06+fw,x))*step(fract(vR.y/8.),.5);ln=clamp(ln,0.,1.)*mix(.35,1.,wear);
  float patchy=smoothstep(.53,.56,c.r+(b.r-.5)*.25);vec3 k=vColor*(.45+1.1*a.r)*(.75+.5*b.r)*(1.-.16*trk)*mix(1.,.72,patchy)*mix(.45,1.,b.b);rP=wet*smoothstep(.40,.62,texture2D(gT,vR*.009+.2).r*.5+c.r*.5+.02);
  diffuseColor.rgb=mix(k*mix(1.,.55,wet),vec3(.72,.70,.62)*(.75+.4*a.r),ln);float sm=clamp(snr*(.35+smoothstep(2.6,4.4,x)*.9+.35*(1.-smoothstep(.0,.9,x)))-trk*.45*snr+(b.r-.5)*1.1*snr,0.,1.);sm=smoothstep(.42,.62,sm);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.85,.90)*(.8+.4*a.r),sm);rR=rain>.02?rain*(rip(vR*2.3)+rip(vR*3.4+7.3)):0.;rH=a.g*(1.-rP);rW=mix(.93-.12*trk,mix(.40,.20,rP),wet)-.15*ln+sm*.3;`],
  ['#include <color_fragment>',''],[rf,'float roughnessFactor=clamp(rW,.05,1.);'],[nm,nm+'\nnormal=bmp(normal,rH*.011*(1.-wet*.85)+rR*.0035,1.-smoothstep(3.,26.,length(vViewPosition)));']]);
const nfl=T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0');
const wind='\nfloat sw=wv*(.09+.05*sin(time*2.7+instanceMatrix[3].z))*(1.+wnd*3.);transformed.x+=sin(time*1.5+instanceMatrix[3].x*.4+position.y*.5)*sw;transformed.z+=cos(time*1.2+instanceMatrix[3].z*.3+position.x)*sw;vSn=sn;';
const leafFix=[[cm,cm+'\nvarying float vSn;'],['#include <normal_fragment_begin>',nfl],[mf,mf+'\nvec2 dx=dFdx(vUv)*1024.,dy=dFdy(vUv)*1024.;diffuseColor.a*=1.+.28*max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))+1e-6));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.86,.93),vSn);']];
const leaf=new T.MeshStandardMaterial({map:tex.leaf,vertexColors:true,alphaTest:.5,side:T.DoubleSide,roughness:.82,metalness:0});
patch(leaf,[[cm,cm+'\nattribute float wv,sn;uniform float time,wnd;varying float vSn;'],[bv,bv+wind]],leafFix);
const G1={value:1},GB={value:1},solid=rmMat({},G1),solid2=rmMat({side:T.DoubleSide},U.glow,tex.asphalt),lampM=rmMat({},U.lampGlow),blink=rmMat({},GB);

/* ---------- bitkiler: dal kartlarından ağaç ---------- */
class Cards{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.w=[];this.s=[];this.i=[]}
 v(p,n,u,v,c,w,s){this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.u.push(u,v);this.c.push(c,c,c);this.w.push(w);this.s.push(s);return this.p.length/3-1}
 geo(){const g=new T.BufferGeometry(),A=(k,a,n)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n));A('position',this.p,3);A('normal',this.n,3);A('uv',this.u,2);A('color',this.c,3);A('wv',this.w,1);A('sn',this.s,1);g.setIndex(this.i);return g}
 /* bir dal: kökten uca kıvrılan şerit */
 frond(o,a,len,wid,rise,droop,seg,q,snow,dark){const d=V(cos(a),0,sin(a)),sd=V(-sin(a),0,cos(a));let prev;for(let i=0;i<=seg;i++){const t=i/seg,c=o.clone().addScaledVector(d,len*t*(1-.12*t*droop)).add(V(0,len*(rise*t-droop*t*t),0)),nn=d.clone().multiplyScalar(.55*t+.25).add(V(0,.85,0)).normalize(),k=mix(dark,1.12,t);
   const L=this.v(c.clone().addScaledVector(sd,wid/2).add(V(0,-wid*.10,0)),nn,q[0]+t*.5,q[1]+.5,k,t*len*.4,snow*(.25+.6*t)),Rr=this.v(c.clone().addScaledVector(sd,-wid/2).add(V(0,-wid*.10,0)),nn,q[0]+t*.5,q[1],k,t*len*.4,snow*(.25+.6*t));
   if(prev)this.i.push(prev[0],L,prev[1],prev[1],L,Rr);prev=[L,Rr]}}
 /* dik kart */
 card(a,w,h,y,q,up,dark,wv=1,r=0){const d=V(cos(a)*w/2,0,sin(a)*w/2),o=V(-sin(a)*r,0,cos(a)*r),n=b=>up?V(0,1,0):V(cos(a)*b*.6,.55,sin(a)*b*.6).normalize();const k=[[-1,0],[1,0],[1,1],[-1,1]].map(([x,t])=>this.v(d.clone().multiplyScalar(x).add(o).add(V(0,y+h*t,0)),n(x),q[0]+(x+1)/4,q[1]+t*.5,mix(dark,1.1,t),t*wv,0));this.i.push(k[0],k[1],k[2],k[0],k[2],k[3])}}
const QP=[0,.5],QF=[.5,.5],QG=[0,0],QB=[.5,0];
const pine=sn=>{const c=new Cards(),N=12;for(let j=0;j<N;j++){const t=j/(N-1),y=1.0+t*5.6,l=mix(2.15,.42,t**.85),n=j<4?7:j<9?6:4;for(let k=0;k<n;k++)c.frond(V(0,y+rr(-.12,.12),0),k/n*2*PI+j*1.3+rr(-.15,.15),l*rr(.88,1.1),l*.98,.16+t*.35,.42-t*.12,2,QP,sn,.32)}
 for(let k=0;k<3;k++){const a=k/3*PI;const y=6.2,h=1.15,w=.75,d=V(cos(a)*w/2,0,sin(a)*w/2),b=[[-1,0],[1,0],[1,1],[-1,1]].map(([x,t])=>c.v(d.clone().multiplyScalar(x*(1-t*.3)).add(V(0,y+h*t,0)),V(cos(a)*x*.5,.8,sin(a)*x*.5).normalize(),t*.48,.5+(x+1)/4,1,.4,sn*.8));c.i.push(b[0],b[1],b[2],b[0],b[2],b[3])}return c.geo()};
const trunk=(H,r,bend,col)=>{const g=new T.CylinderGeometry(r*.35,r,H,9,8,true);const p=g.attributes.position,n=p.count,c=[],rm=[];for(let i=0;i<n;i++){const y=p.getY(i)+H/2,t=y/H,k=1+.12*noise(p.getX(i)*30,y*3)+(bend?.10*sin(y*9):0);p.setXYZ(i,p.getX(i)*k*(t<.06?1.35:1)+bend*t*t,y-.25,p.getZ(i)*k*(t<.06?1.35:1));const q=.7+.35*hash(i,3);c.push(col.r*q,col.g*q,col.b*q);rm.push(.95,0,0)}
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('rm',new T.Float32BufferAttribute(rm,3));g.computeVertexNormals();return g};
const palm=()=>{const c=new Cards(),o=V(1.15,6.35,0);for(let k=0;k<15;k++){const u=k%3;c.frond(o,k/15*2*PI*2.02+rr(-.1,.1),rr(2.9,3.5),1.5,[.62,.34,.05][u],[.62,.70,.72][u],6,QF,0,.55)}return c.geo()};
const tuft=()=>{const c=new Cards();for(let k=0;k<3;k++)c.card(k/3*PI+.2,1.0,.62,-.06,QG,1,.42,.35);return c.geo()};
const bush=()=>{const c=new Cards();for(let k=0;k<5;k++)c.card(k/5*PI,1.7,1.45,-.22,QB,0,.5,.3,rr(-.2,.2));return c.geo()};
const M=n=>modelGeo(MODELS[n]);
/* tür: [geometri, malzeme, en çok, gölge] */
const kinds={pine:[[pine(0),leaf,1],[trunk(6.6,.19,0,C('#5d4634')),solid,1]],snow:[[pine(.78),leaf,1],[trunk(6.6,.19,0,C('#54443a')),solid,1]],palm:[[palm(),leaf,1],[trunk(6.7,.24,1.15,C('#8d7356')),solid,1]],
 tuft:[[tuft(),leaf,0]],bush:[[bush(),leaf,1]],cactus:[[M('cactus'),solid,1]],mesa:[[M('mesa'),solid,1]],stone:[[M('stone'),solid,1]],cabin:[[M('cabin'),lampM,1]],lamp:[[M('lamp'),lampM,1]],sign:[[M('sign'),solid,1]]};
const shot=(leafG,trG,trC,cx,cy,w,h,sn)=>{const S2=new T.Scene(),lm=new T.MeshBasicMaterial({map:tex.leaf,vertexColors:true,alphaTest:.35,side:T.DoubleSide,fog:false});
 lm.customProgramCacheKey=()=>'shot';lm.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace(cm,cm+'\nattribute float sn;varying float vSn;').replace(bv,bv+'\nvSn=sn;');s.fragmentShader=s.fragmentShader.replace(cm,cm+'\nvarying float vSn;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.86,.93)*vColor,vSn);')};
 S2.add(new T.Mesh(leafG,lm),new T.Mesh(trG,new T.MeshBasicMaterial({vertexColors:true,fog:false})));
 const c=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,40);c.position.set(cx,cy,20);const t=new T.WebGLRenderTarget(256,512,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});t.texture.encoding=T.sRGBEncoding;
 const oc=gl.getClearColor(new T.Color()).clone(),oa=gl.getClearAlpha();gl.setClearColor(sn?new T.Color(.62,.70,.74):new T.Color(.05,.10,.03),0);gl.setRenderTarget(t);gl.clear();gl.render(S2,c);gl.setRenderTarget(null);gl.setClearColor(oc,oa);
 const g=new Cards();for(const a of[.4,.4+PI/2]){const d=V(cos(a)*w/2,0,sin(a)*w/2),o=V(cx*(1-cos(a))*0,0,0);const k=[[-1,0],[1,0],[1,1],[-1,1]].map(([x,y])=>g.v(d.clone().multiplyScalar(x).add(o).add(V(0,cy-h/2+h*y,0)),V(cos(a)*x*.5,.75,sin(a)*x*.5).normalize(),(x+1)/2,y,1,y*.6,0));g.i.push(k[0],k[1],k[2],k[0],k[2],k[3])}
 const m=new T.MeshStandardMaterial({map:t.texture,vertexColors:true,alphaTest:.42,side:T.DoubleSide,roughness:.85,metalness:0});patch(m,[[cm,cm+'\nattribute float wv,sn;uniform float time,wnd;varying float vSn;'],[bv,bv+wind]],leafFix.map(x=>[x[0],x[1].replace(/1024\./g,'400.')]));m.isLeaf=true;return[[g.geo(),m,0]]};
const farK={};for(const[k,cx,cy,w,h]of[['pine',0,3.45,4.7,8.0],['snow',0,3.45,4.7,8.0],['palm',.9,3.9,7.6,8.6]])farK[k]=shot(kinds[k][0][0],kinds[k][1][0],0,cx,cy,w,h,k==='snow');
leaf.isLeaf=true;farK.tuft=[];
const cap={tuft:420,pine:260,snow:260,palm:160,bush:160,cactus:90,mesa:60,stone:160,cabin:12,lamp:30,sign:40},inst={};
for(const k in kinds)inst[k]=[1,0].flatMap(near=>(near?kinds[k]:farK[k]||kinds[k]).map(([g,m,sh])=>{const o=new T.InstancedMesh(g,m,cap[k]);o.count=0;o.frustumCulled=false;o.near=near;o.castShadow=!!(sh&&near);o.receiveShadow=true;o.setColorAt(0,new T.Color(1,1,1));scene.add(o);return o}));
/* lambaların uzaktan görünen parıltısı ve yerdeki ışık halkası */
const addM=(f,o={})=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:U,...o,fragmentShader:f});
const halo=new T.InstancedMesh(new T.PlaneGeometry(1,1),addM('uniform float lampGlow;varying vec2 u;varying float d;void main(){float r=length(u);float a=exp(-r*r*7.)*.5+exp(-r*r*60.)*2.;gl_FragColor=vec4(vec3(1.,.62,.28)*a*lampGlow*.32*exp(-d*.006),1.);}',{vertexShader:'varying vec2 u;varying float d;void main(){u=position.xy*2.;vec4 q=viewMatrix*modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);d=-q.z;q.xy+=position.xy*3.4;q.z+=.3;gl_Position=projectionMatrix*q;}'}),40);
const pool=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),addM('uniform float lampGlow;varying vec2 u;varying float d;void main(){float a=pow(max(0.,1.-length(u)),1.7);gl_FragColor=vec4(vec3(1.,.60,.28)*a*lampGlow*.085*smoothstep(14.,42.,d)*exp(-d*.006),1.);}',{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8,vertexShader:'varying vec2 u;varying float d;void main(){u=position.xz*2.;vec4 q=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);d=-q.z;gl_Position=projectionMatrix*q;}'}),40);
for(const m of[halo,pool]){m.frustumCulled=false;m.count=0;m.renderOrder=8;scene.add(m)}
/* havadaki tanecikler: polen, toz, kar, ateş böceği */
const air=(()=>{const n=1500,p=new Float32Array(n*3).map(()=>R()),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const u={time:U.time,cam:U.cam,col:{value:new T.Color()},fall:{value:.2},off:{value:V()},sz:{value:.04},px:{value:800}};
 const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader:`uniform vec3 cam;uniform vec3 off;uniform float time,fall,sz,px;varying float a;void main(){vec3 b=vec3(26.,15.,40.);vec3 q=position*b;q+=off*vec3(1.,.7+.6*position.x,1.);q.x+=sin(time*.7+position.z*40.)*.7;q.z+=cos(time*.5+position.x*40.)*.6;vec3 w=mod(q-cam,b)-b*.5;w.z-=16.;w+=cam;vec4 v=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(px*sz/-v.z,1.,14.);a=smoothstep(.6,3.,-v.z)*(fall<.18&&fall>.09?.5+.5*sin(time*3.+position.y*60.):1.);}`,
  fragmentShader:`uniform vec3 col;varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(col,a*(1.-smoothstep(.1,.5,r))*.8);${OUT}}`}));m.frustumCulled=false;m.renderOrder=9;scene.add(m);m.u=u;return m})();

/* yağmur damlaları ve rüzgâr çizgileri: hıza göre eğilen ince şeritler */
const rain=(()=>{const n=1100,p=[],c=[],ix=[];for(let i=0;i<n;i++){const a=R(),b=R(),d=R();for(const[x,y]of[[-1,0],[1,0],[1,1],[-1,1]]){p.push(a,b,d);c.push(x,y,i/n)}const k=i*4;ix.push(k,k+1,k+2,k,k+2,k+3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('c',new T.Float32BufferAttribute(c,3));g.setIndex(ix);
 const u={cam:U.cam,off:{value:V()},dir:{value:V(0,-1,0)},amt:{value:0},al:{value:.3},wd:{value:.006},col:{value:new T.Color()}};
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:u,vertexShader:`attribute vec3 c;uniform vec3 cam,off,dir;uniform float amt,wd;varying float a;void main(){vec3 b=vec3(26.,16.,36.);vec3 w=mod(position*b+off-cam,b)-b*.5;w.z-=13.;vec3 q=w+cam+dir*(c.y-.5);vec3 s=normalize(cross(dir,q-cam)+1e-5);float d=length(q-cam);q+=s*c.x*wd*(1.+d*.05);a=smoothstep(1.2,4.,d)*(1.-smoothstep(16.,30.,d))*c.y;gl_Position=c.z>amt?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(q,1.);}`,
  fragmentShader:`uniform vec3 col;uniform float al;varying float a;void main(){gl_FragColor=vec4(col,a*al);${OUT}}`}));m.frustumCulled=false;m.renderOrder=11;scene.add(m);m.u=u;return m})();
/* şimşek */
const bolt=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:new T.Color(7,8,12),side:T.DoubleSide,fog:false,transparent:true}));bolt.visible=false;bolt.frustumCulled=false;back.add(bolt);
const strike=()=>{const p=[],a=-PI/2+rr(-.5,.5),r=420,cx=cos(a)*r,cz=sin(a)*r,tx=-sin(a),tz=cos(a);const arm=(x,y,n,w,s)=>{for(let i=0;i<n;i++){const x2=x+rr(-13,13)+s,y2=y-rr(9,17),w2=w*.93,P=(u,v)=>[cx+tx*u,v,cz+tz*u];p.push(...P(x-w,y),...P(x+w,y),...P(x2+w2,y2),...P(x-w,y),...P(x2+w2,y2),...P(x2-w2,y2));if(n>8&&R()<.22)arm(x2,y2,5,w*.5,pick([-7,7]));x=x2;y=y2;w=w2}};arm(0,210,17,1.5,0);bolt.geometry.dispose();bolt.geometry=new T.BufferGeometry();bolt.geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))};
/* ---------- son işlem: parlama ve renk ---------- */
const hdr=gl.capabilities.isWebGL2&&(gl.extensions.has('EXT_color_buffer_float')||gl.extensions.has('EXT_color_buffer_half_float'));
const rt=(s=0)=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:s,depthBuffer:s>0,stencilBuffer:s>0,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
let main,b1,b2,b3,b4;if(hdr){main=rt(4);b1=rt();b2=rt();b3=rt();b4=rt()}
const fq=new T.Mesh(new T.PlaneGeometry(2,2)),fs=new T.Scene(),fc=new T.OrthographicCamera(-1,1,1,-1,0,1);fq.frustumCulled=false;fs.add(fq);
const fsm=(u,f)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+f});
const br=fsm({t:{value:null},k:{value:1},p:{value:new T.Vector2()}},'uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2)c+=min(texture2D(t,u+p*vec2(i,j)).rgb,vec3(9.));c*=.25*k;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c/k*smoothstep(1.,2.6,l),1.);}');
const bl=fsm({t:{value:null},p:{value:new T.Vector2()}},'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+p*1.385).rgb+texture2D(t,u-p*1.385).rgb)*.316;c+=(texture2D(t,u+p*3.231).rgb+texture2D(t,u-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
const co=fsm({t:{value:null},a:{value:null},b:{value:null},k:{value:1},sp:{value:0}},`uniform sampler2D t,a,b;uniform float k,sp;void main(){vec3 c=texture2D(t,u).rgb;
 if(sp>.01){vec2 d=u-vec2(.5,.52);float r=dot(d,d);for(int i=1;i<5;i++)c+=texture2D(t,u-d*r*sp*float(i)*.055).rgb;c*=.2;}
 c+=(texture2D(a,u).rgb*.35+texture2D(b,u).rgb*.55)*k;float v=length((u-.5)*vec2(.8,1.));c*=1.-.42*smoothstep(.35,.85,v);float l=dot(c,vec3(.3,.6,.1));c=max(mix(vec3(l),c,1.10),0.);gl_FragColor=vec4(c,1.);${OUT}}`);
const farM=[];for(const k in farK)for(const e of farK[k])if(!farM.includes(e[1]))farM.push(e[1]);
const W={bloom:true,speed:0,seaY:-34,direct:false};
const pass=(m,to)=>{fq.material=m;gl.setRenderTarget(to);gl.render(fs,fc)};
W.render=()=>{
 if(!hdr||W.direct){gl.setRenderTarget(null);gl.render(scene,cam);return}
 gl.setRenderTarget(main);gl.render(scene,cam);
 if(W.bloom){br.uniforms.t.value=main.texture;br.uniforms.p.value.set(1/main.width,1/main.height);pass(br,b1);
  const B=(s,d,x,y)=>{bl.uniforms.t.value=s.texture;bl.uniforms.p.value.set(x/s.width,y/s.height);pass(bl,d)};B(b1,b2,1,0);B(b2,b1,0,1);B(b1,b3,1,0);B(b3,b4,0,1);B(b4,b3,1.6,0);B(b3,b4,0,1.6)}
 co.uniforms.t.value=main.texture;co.uniforms.a.value=b1.texture;co.uniforms.b.value=b4.texture;co.uniforms.k.value=W.bloom?1:0;co.uniforms.sp.value=calm?0:W.speed;pass(co,null)};
W.samples=n=>{if(hdr&&main.samples!==n){main.dispose();main.samples=n}};
W.size=(w,h)=>{gl.setSize(w,h,false);cam.aspect=w/max(1,h);cam.updateProjectionMatrix();const q=gl.getPixelRatio(),x=max(2,floor(w*q)),y=max(2,floor(h*q));air.u.px.value=y;if(hdr&&!W.direct){main.setSize(x,y);for(const b of[b1,b2])b.setSize(max(2,x>>2),max(2,y>>2));for(const b of[b3,b4])b.setSize(max(2,x>>4),max(2,y>>4))}};
/* bulunulan yere göre ışığı ayarla */
let envk;
/* wx: o anki hava. ov bulut, rain yağmur, snow kar, wind rüzgâr, fog sis çarpanı, dust kum */
W.wx={ov:0,rain:0,snow:0,wind:0,fog:1,dust:0};W.wdir=1;W.wetness=0;W.vel=V();let flashT=0,lastT=0;
W.strike=()=>{flashT=.34;strike()};
const gr=new T.Color(),sand=C('#c99a68');
W.weather=(s,time,sf,cf)=>{
 const w=W.wx,dt=clamp(time-lastT,0,.1),d=tunDark(s);lastT=time;
 W.wetness=clamp(W.wetness+(w.rain>.15?dt*.22:-dt*.07),0,1);U.wnd.value=w.wind;U.ov.value=w.ov;U.rain.value=w.rain*(1-d);
 U.snr.value=clamp((zn('snow',s)>1?.45:0)*(1-d)+w.snow*.75,0,1);
 flashT=max(0,flashT-dt);const fl=calm?0:flashT>.2?1:flashT/.2*.6;U.flash.value=fl;bolt.visible=flashT>.12;
 /* bulutlu havada gökyüzü grileşir */
 const L=c=>c.r*.3+c.g*.6+c.b*.1,h=U.hor.value,t=U.top.value,g=L(h)*.52+L(t)*.42,nt=U.night.value;
 h.lerp(gr.setRGB(g*.96,g*1.02,g*1.07),w.ov*.88);t.lerp(gr.setRGB(g*.60,g*.68,g*.78),w.ov*.88);h.lerp(gr.copy(sand).multiplyScalar(mix(.9,.1,nt)),w.dust*.75);t.lerp(gr,w.dust*.55);U.cl.value=mix(U.cl.value,.92,w.ov);
 /* yağmur şeritleri; yağmur yoksa kuvvetli rüzgârda ince hava çizgileri */
 const wx=w.wind*W.wdir,wet=w.rain>.03,u=rain.u,vx=wet?wx*7:wx*24,vy=wet?-17:-.6;rain.visible=(wet||w.wind>.45)&&d<.6&&!(calm&&!wet);
 u.off.value.x+=cf*vx*dt;u.off.value.y+=vy*dt;u.off.value.z+=sf*vx*dt;const k=wet?.030:.055;u.dir.value.set((cf*vx-W.vel.x*.55)*k,(vy-W.vel.y*.55)*k,(sf*vx-W.vel.z*.55)*k);
 u.amt.value=wet?w.rain:.05;u.al.value=(wet?.5:.13)*(1-d);u.wd.value=wet?.009:.008;u.col.value.copy(h).lerp(gr.setRGB(1,1,1),.35).multiplyScalar(mix(1.15,2.2,nt));
 return{d,wx,dt,fl}};
W.light=(s,time,tgt,sf=0,cf=1)=>{
 const nt=zn('night',s);setZone(s);if(W.sunOv)U.sd.value.copy(W.sunOv);U.time.value=time;U.cam.value.copy(cam.position);W.night(nt>.25);const w0=W.wx,{d,wx,dt,fl}=W.weather(s,time,sf,cf);
 scene.fog.color.copy(U.hor.value);scene.fog.density=zn('fog',s)*w0.fog;
 sun.color.copy(U.sc.value);sun.intensity=zn('si',s)*(1-.86*w0.ov)*(1-.35*w0.dust);fill.color.copy(U.hor.value).lerp(new T.Color(1,1,1),.45);fill.groundColor.copy(U.gnd.value).lerp(fill.color,.35);fill.intensity=mix(.44,.14,nt)*(1+.75*w0.ov)+fl*1.4;sun.target.position.copy(tgt);sun.position.copy(tgt).addScaledVector(U.sd.value,85);
 const[a,b,f,i]=zoneAt(s),want=envs[(i+(f>.5?1:0))%5];if(envk!==want){scene.environment=envk=want}
 const ei=zn('ei',s)*(1-.28*w0.ov);for(const m of[ground,road,leaf,...farM,solid,solid2,lampM,blink,...W.extra])m.envMapIntensity=ei;
 U.wet.value=max(smooth(.6,1,nt),W.wetness*.95);U.lampGlow.value=mix(.12,3.4,smooth(.2,.8,nt));U.glow.value=3.4;G1.value=mix(1,2.6,nt);GB.value=(sin(time*7)>0?9:.5);
 /* göz alışması: tünelde lambalara alışan göze gündüz çıkışı kamaştırıcı, gece çıkışı koyu görünür */
 const m=((s%ZL)+ZL)%ZL,ins=s<ZL/2?0:m>ZL/2?smooth(ZL-TN+6,ZL-TN+30,m):1-smooth(0,28,m),bo=mix(1,mix(2.3,.72,smooth(.3,.9,nt)),ins),ex=zn('ex',s)*1.08*(1+.14*w0.ov*(1-nt))*bo;
 gl.toneMappingExposure=ex;br.uniforms.k.value=max(1,bo*.8);TUN.tE.value=.95/ex;
 head.intensity=smooth(.5,1,nt);back.position.copy(cam.position);sea.visible=zn('sea',s)>.5;sea.position.y=W.seaY-cam.position.y;back.hills.scale.y=mix(1,.42,zn('sea',s));
 road.envMapIntensity=ei*mix(1,.42,smooth(.6,1,nt));const w=[0,1,2,3,4].map(j=>mix(a.w[j],b.w[j],f)),au=air.u;au.col.value.setRGB(w[0],w[1],w[2]);au.fall.value=w[3];au.sz.value=w[4];let n=260,vy=w[3];if(w0.snow>.05){au.col.value.setRGB(1,1,1);if(nt>.5)au.col.value.multiplyScalar(.6);au.sz.value=.062;vy=2.1;n=mix(300,1500,w0.snow);au.fall.value=2}else if(w0.dust>.1){au.col.value.copy(sand).multiplyScalar(1.1);au.sz.value=.05;vy=.3;n=1100;au.fall.value=2}else if(w0.wind>.4&&a.p!=='snow'){au.col.value.setRGB(.34,.27,.07);au.sz.value=.13;vy=.9;n=60;au.fall.value=2}
 const vs=wx*(w0.snow>.05?6:15);au.off.value.x+=cf*vs*dt;au.off.value.z+=sf*vs*dt;au.off.value.y-=vy*dt;air.geometry.setDrawRange(0,floor(n*(W.direct?.45:1)));air.visible=d<.4&&!calm};
W.night=on=>{if(head.visible!==on){head.visible=on;for(const l of lamps)l.visible=on}};W.extra=[];/* bütün gölgelendiriciler açılışta derlenir, oyun ortasında takılma olmaz */
W.warm=()=>{for(const on of[false,true]){W.night(on);for(const o of[sea,bolt,rain])o.visible=true;gl.compile(scene,cam);W.render()}bolt.visible=false};
Object.assign(W,{scene,cam,U,lamps,head,sun,mats:{ground,road,leaf,solid,solid2,lampM,blink},inst,cap,halo,pool,back});return W}
