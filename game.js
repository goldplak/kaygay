/* Oyun: yol, kaykaycı, toplanacaklar, kurallar, dokunma */
function startGame(gl,tex){
const $=i=>document.getElementById(i),nf=n=>floor(n).toLocaleString('tr-TR');
$('game').appendChild(gl.domElement);
let ratio=min(devicePixelRatio||1,2);gl.setPixelRatio(ratio);
const W3=makeWorld(gl,tex),{scene,cam,U,mats}=W3;

/* ---------- yol ---------- */
const DS=2,W=4.2,LIM=3.5,CL=40,VIEW=300;
let P,seg;
const newTrack=()=>{P=[{x:0,y:0,z:0,h:0,sl:-.1,k:0}];seg={n:22,k:0,sl:-.12,w:0,i:0}};
function grow(n){
  while(P.length<n){
    const a=P[P.length-1];
    if(seg.n--<=0){
      const t=R(),dir=abs(a.h)>.55?-sign(a.h):pick([-1,1]);
      seg= t<.2?{n:floor(rr(12,22)),k:0,sl:rr(-.14,-.07),w:0}
         : t<.5?{n:floor(rr(18,34)),k:dir*rr(.007,.0135),sl:rr(-.2,-.08),w:0}
         : t<.72?{n:floor(rr(18,30)),k:dir*rr(0,.004),sl:rr(-.42,-.28),w:0}
         : t<.88?{n:floor(rr(26,40)),k:dir*.003,sl:-.12,w:.17}
         : {n:floor(rr(12,18)),k:dir*.004,sl:.07,w:0};
      seg.i=0}
    seg.i++;
    const m=(P.length*DS)%ZL,tn=P.length*DS>ZL/2&&(m>ZL-TN-54||m<10),kiyi=floor(P.length*DS/ZL)%5===3; // tünelde yol sakin
    const k=clamp(mix(a.k,tn?0:abs(a.h)>.95&&sign(a.h)===sign(seg.k)?0:seg.k,.13),-.0138,.0138);
    const sl=mix(a.sl,tn?-.08:(seg.sl+seg.w*sin(seg.i*.42))*(kiyi?.36:1),.12),h=a.h+k*DS;
    P.push({x:a.x+sin(h)*DS,y:a.y+sl*DS,z:a.z-cos(h)*DS,h,sl,k})}}
const F={};
function at(s,o=F){
  const f=max(0,s)/DS,i=floor(f),t=f-i;grow(i+3);const a=P[i],b=P[i+1];
  for(const q of['x','y','z','h','sl','k'])o[q]=mix(a[q],b[q],t);
  if(s<0){o.x+=sin(o.h)*s;o.z-=cos(o.h)*s;o.y+=o.sl*s}
  o.b=-o.k*11;return o}
const place=(s,x,h,o)=>{at(s);return o.set(F.x+cos(F.h)*x,F.y+h+clamp(x,-5,5)*F.b,F.z+sin(F.h)*x)};
const orient=(o,s)=>{at(s);o.rotation.set(Math.atan(F.sl),-F.h,Math.atan(F.b),'YXZ')};
let seed=1;
const lean=s=>clamp(1.7*noise(s*.0052+3.3,seed),-1,1);
const cover=s=>inTunnel(s)&&s%ZL>ZL-TN+1&&s%ZL<ZL-1;
function ground(s,side,d){
  const tn=cover(s);if(d<=(tn?.8:1.6))return -.10;
  if(d>60)return ground(s,side,56)-75;
  const fl=.12+.88*smooth(4,75,s),L=lean(s)*side*fl,e=d-1.6; // yolun başı düz: çöplük orada
 
  const base=L>0?L*(.5*e**1.18):L*(.62*e**1.16);
  const y=-.10+base+min(e/9,1)*2.3*noise(s*.045+side*7,d*.09)+min(e/6,1)*.55*noise(s*.21,d*.33+side*3)+min(e/30,1)*8*fl*max(0,noise(s*.02,side*5+d*.03));
  const near=tn?1:smooth(TN+26,TN+2,ZL-s%ZL)*(s>ZL/2)||smooth(26,2,s%ZL)*(s>ZL/2);
  return tn?max(y,8.2*(1-smooth(9,34,d))+.5*noise(s*.2,d)):y+near*0}
const OFF=[0,.8,1.6,3,5,8,12,17,23,31,41,56,66];
let chunks=[],items=[],lampList=[],nextC;
const NRM=(p,ix,o)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
/* düz parçalar: bordür, korkuluk, tünel */
class Solid{constructor(){this.p=[];this.c=[];this.m=[]}
 quad(a,b,c,d,k,r=.8,m=0,g=0){for(const v of[a,b,c,a,c,d])this.p.push(v.x,v.y,v.z);for(let i=0;i<6;i++){this.c.push(k.r,k.g,k.b);this.m.push(r,m,g)}}
 post(o,w,h,k,r,m){const a=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>V(o.x+x*w,o.y-.6,o.z+z*w));for(let i=0;i<4;i++){const p=a[i],q=a[(i+1)%4];this.quad(p,q,q.clone().setY(o.y+h),p.clone().setY(o.y+h),k,r,m)}this.quad(...a.map(v=>v.clone().setY(o.y+h)),k,r,m)}
 mesh(){const g=new T.BufferGeometry(),A=(n,a)=>g.setAttribute(n,new T.Float32BufferAttribute(a,3));A('position',this.p);A('color',this.c);A('rm',this.m);g.computeVertexNormals();return new T.Mesh(g,mats.solid2)}}
const K={red:C('#b8301f'),wht:C('#ddd9cf'),con:C('#8d8b86'),con2:C('#a5a29b'),con3:C('#6d6b67'),steel:C('#b9c0c4'),post:C('#737b80'),lit:C('#ffc887')};
const ARCH=[[-5.4,-.15],[-5.4,1.2],[-5.4,2.7]];for(let i=1;i<10;i++){const a=PI-i/10*PI;ARCH.push([cos(a)*5.4,2.7+sin(a)*3.7])}ARCH.push([5.4,2.7],[5.4,1.2],[5.4,-.15]);
const RAIL=[[0,.46],[.05,.50],[.05,.57],[0,.62],[.05,.67],[.05,.74],[0,.78]];
const TMP=new T.Object3D(),c1=new T.Color();
function*chunkSteps(ci){
  const s0=ci*CL,o=place(s0,0,0,V()),n=CL/DS,B=new Solid(),veg=[],lps=[];
  const wp=(s,x,h)=>place(s,x,h,V()).sub(o);
  /* yol yüzeyi */
  const XS=[-W-.05,-2.1,0,2.1,W+.05],rp=[],rc=[],rd=[],ri=[],k=new T.Color();
  for(let i=0;i<=n;i++){const s=s0+i*DS;zc('road',s,k);for(const x of XS){const w=wp(s,x,0);rp.push(w.x,w.y,w.z);rc.push(k.r*.62,k.g*.62,k.b*.62);rd.push(x,s0%2400+i*DS)}}
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*5+j;ri.push(a,a+1,a+5,a+1,a+6,a+5)}
  const rg=NRM(rp,ri);rg.setAttribute('color',new T.Float32BufferAttribute(rc,3));rg.setAttribute('rd',new T.Float32BufferAttribute(rd,2));
  const meshes=[new T.Mesh(rg,mats.road)];yield;
  /* arazi: kenarlarda birer fazla satırla, normaller dikişsiz */
  const ga=new T.Color(),gb=new T.Color(),rk=new T.Color(),no=OFF.length,ew=W+.42;
  for(const sd of[-1,1]){
    const p=[],c=[],g=[],ix=[];
    for(let i=-1;i<=n+1;i++){const s=s0+i*DS;zc('g1',max(0,s),ga);zc('g2',max(0,s),gb);zc('rock',max(0,s),rk);const sand=zn('sand',max(0,s));let arc=0,py=0,pd=0;
      for(let j=0;j<no;j++){const d=OFF[j],y=ground(max(0,s),sd,d),w=wp(s,sd*(ew+d),y);p.push(w.x,w.y,w.z);
        const dy=ground(max(0,s),sd,min(d+1.5,58))-y,st=max(abs(dy)/1.5,abs(y-py)/max(.5,d-pd)*(j?1:0));arc+=hypot(d-pd,y-py);py=y;pd=d;
        const f=clamp(.5+.8*noise(s*.06+3,d*.12+sd*9),0,1);let r=smooth(.62,1.15,st+.2*noise(s*.13,d*.2));if(cover(s)&&d<9)r=1;const grv=smooth(2.2,.6,d);
        k.copy(ga).lerp(gb,f).lerp(rk,max(r,grv*.75));const l=.92+.16*noise(s*.3,d*.5);c.push(k.r*l,k.g*l,k.b*l);g.push(s0%2400+i*DS,sd*(d>58?arc:arc)+sd*50,max(sand,grv*.6),r)}}
    for(let i=0;i<n+2;i++)for(let j=0;j<no-1;j++){const a=i*no+j,b=a+no;sd>0?ix.push(a,a+1,b,a+1,b+1,b):ix.push(a,b,a+1,a+1,b,b+1)}
    const q=NRM(p,ix);q.setIndex(ix.slice((no-1)*6,-(no-1)*6));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.setAttribute('gd',new T.Float32BufferAttribute(g,4));
    const m=new T.Mesh(q,mats.ground);m.castShadow=false;meshes.push(m);yield}
  /* bordür, korkuluk, tünel */
  let prev=null;
  for(let i=0;i<=n;i++){const s=s0+i*DS;at(s);const tn=inTunnel(s);
    const row={kb:[-1,1].map(sd=>[[W-.02,.0],[W+.03,.055],[W+.40,.055],[W+.45,-.12]].map(([x,h])=>wp(s,sd*x,h))),rl:[-1,1].map(sd=>RAIL.map(([x,h])=>wp(s,sd*(W+1.25-x),h))),ar:tn?ARCH.map(([x,h])=>wp(s,x,h)):0};
    if(prev){const cv=abs(F.k)>.0055,col=cv?(i%2?K.red:K.wht):K.con2;
      for(let q=0;q<2;q++)for(let j=0;j<3;j++)B.quad(prev.kb[q][j],prev.kb[q][j+1],row.kb[q][j+1],row.kb[q][j],col,.75);
      for(const sd of[-1,1])if(!tn&&lean(s)*sd<-.15){const a=prev.rl[(sd+1)/2],b=row.rl[(sd+1)/2];for(let j=0;j<6;j++)B.quad(a[j],a[j+1],b[j+1],b[j],K.steel,.42,.85);if(i%2)B.post(wp(s,sd*(W+1.36),0),.05,.74,K.post,.5,.8)}
      if(tn&&prev.ar)for(let j=0;j<ARCH.length-1;j++)B.quad(prev.ar[j],prev.ar[j+1],row.ar[j+1],row.ar[j],j<2||j>10?(j===1||j===11?K.wht:K.con3):i%5?K.con:K.con3,j===1||j===11?.45:.85);
      if(tn&&cover(s)&&cover(s-DS)){const y=8.2,q=x=>[wp(s-DS,x,max(ground(s-DS,sign(x),1.6),y)),wp(s,x,max(ground(s,sign(x),1.6),y))],a=q(-ew-1.6),b=q(ew+1.6);B.quad(a[0],b[0],b[1],a[1],zc('g1',s,k).clone(),1)}
      if(tn&&prev.ar&&(s-(ZL-TN))%ZL%8===0)for(const sd of[-1,1])B.quad(wp(s-1.9,sd*2.5,5.88),wp(s-1.9,sd*3.0,5.69),wp(s-.1,sd*3.0,5.69),wp(s-.1,sd*2.5,5.88),K.lit,.4,0,1)
    }
    /* tünel ağzı */
    const m=s%ZL;if(s>ZL/2&&(m===ZL-TN||m===0)&&(i<n)){const f=m?-.25:.25,out=ARCH.map(([x,h])=>{const t=ARCH.findIndex(a=>a[0]===x&&a[1]===h)/(ARCH.length-1);return t<.18?[-17,mix(-3,10.3,t/.18)]:t>.82?[17,mix(10.3,-3,(t-.82)/.18)]:[mix(-17,17,(t-.18)/.64),10.3]});
      for(let j=0;j<ARCH.length-1;j++){const q=(a,e=0)=>wp(s+f+e,a[0],a[1]);B.quad(q(ARCH[j]),q(ARCH[j+1]),q(out[j+1]),q(out[j]),K.con2,.88);
        const R1=a=>[a[0]*1.10,a[1]+(a[1]>2.7?(a[1]-2.7)*.13:0)],e=m?-.35:.35;B.quad(q(ARCH[j],e),q(ARCH[j+1],e),q(R1(ARCH[j+1]),e),q(R1(ARCH[j]),e),K.wht,.7);B.quad(q(ARCH[j],e),q(ARCH[j+1],e),q(ARCH[j+1],-e),q(ARCH[j],-e),K.con,.8);B.quad(q(R1(ARCH[j]),e),q(R1(ARCH[j+1]),e),q(R1(ARCH[j+1])),q(R1(ARCH[j])),K.con,.8)}
      B.quad(wp(s+f,-17.4,10.2),wp(s+f,17.4,10.2),wp(s+f,17.4,10.9),wp(s+f,-17.4,10.9),K.con3,.8);B.quad(wp(s+f,-17.4,10.9),wp(s+f,17.4,10.9),wp(s-f*4,17.4,10.9),wp(s-f*4,-17.4,10.9),K.con3,.8)}
    prev=row}
  yield;const sm=B.mesh();sm.castShadow=true;meshes.push(sm);
  for(const m of meshes){m.receiveShadow=true;m.position.copy(o)}
  yield;
  /* bitkiler ve yapılar */
  const put=(t,s,x,y,sc,ry,col,sy)=>{place(s,x,y,TMP.position);TMP.rotation.set(0,ry,0);TMP.scale.set(sc,sy||sc,sc);TMP.updateMatrix();veg.push([t,TMP.matrix.clone(),col||null])};
  const gc=()=>new T.Color(rr(.82,1.12),rr(.88,1.1),rr(.78,1));
  for(let i=0;i<34;i++){
    const s=s0+R()*CL,sd=pick([-1,1]),d=i<9?rr(3.2,9):6+R()**1.3*48;if(inTunnel(s-3)||inTunnel(s+3)){if(d<15)continue}
    const[a,b,f]=zoneAt(s),z=R()<f?b:a,y=ground(s,sd,d),st=abs(ground(s,sd,d+1)-y),x=sd*(ew+d),r=R(),ry=R()*6.28;
    if(r<.16){const c=z.rock.clone().multiplyScalar(2.1);put('stone',s,x,y-.1,rr(.35,1.7),ry,z.p==='pine'?null:c);continue}
    if(z.p==='pine'||z.p==='snow'){if(st>1.6)continue;const q=rr(.75,1.3)*(d>14?1.35:.95);if(r<.88)put(z.p,s,x,y-.15,q,ry,gc(),q*rr(.95,1.25));else if(z.p==='pine')put('bush',s,x,y,rr(.7,1.2),ry,gc())}
    else if(z.p==='cactus'){if(r<.40&&d>17)put('mesa',s,x,y-3,rr(5,10),ry,null,rr(9,20));else if(r<.68&&d<34)put('cactus',s,x,y-.1,rr(.7,1.35),ry);else if(r<.85)put('bush',s,x,y-.1,rr(.4,.75),ry,new T.Color(1.5,1.0,.62))}
    else if(z.p==='palm'){if(r<.66&&st<1.3)put('palm',s,x,y-.1,rr(.85,1.3),ry,gc());else put('bush',s,x,y,rr(.6,1.2),ry,gc())}}
  yield;
  for(let i=0;i<84;i++){const s=s0+R()*CL,sd=pick([-1,1]),d=1.1+R()**1.8*15;if(inTunnel(s))continue;const[a,b,f]=zoneAt(s),z=R()<f?b:a;if(z.p==='snow'?R()<.8:z.p==='cactus'?R()<.7:0)continue;const y=ground(s,sd,d);if(abs(ground(s,sd,d+1)-y)>1)continue;
    c1.copy(z.g1).lerp(z.g2,R()).multiplyScalar(z.p==='cactus'?1.7:1.9);put('tuft',s,sd*(ew+d),y,rr(.55,1.25),R()*6,c1.clone())}
  const mid=s0+20,zz=zoneAt(mid)[0];
  if(ci>1&&!inTunnel(mid-12)&&!inTunnel(mid+12)&&R()<(zz.p==='cactus'?.12:.34)){const sd=lean(mid)>0?1:-1,d=11,y=ground(mid,sd,d);put('cabin',mid,sd*(ew+d),y-.7,1.15,-at(mid).h-sd*PI/2+PI/2*0+rr(-.3,.3))}
  /* sokak lambaları */
  for(let j=0;j<2;j++){const s=s0+8+j*20,nt=zn('night',s);if(nt>.2&&!inTunnel(s)){const sd=(ci*2+j)%2?1:-1;put('lamp',s,sd*(W+1.9),-.05,1,-at(s).h+(sd>0?PI:0));lps.push({s,p:place(s,sd*(W-.2),6.8,V()),g:place(s,sd*(W-.9),.03,V()),h:F.h,sl:F.sl})}}
  if(abs(at(s0+34).k)>.0085)for(let j=0;j<3;j++){const s=s0+12+j*9,sd=-sign(at(s).k||1);if(inTunnel(s))continue;put('sign',s,sd*(W+1.9),-.05,1,-at(s).h,null);if(sd>0){TMP.scale.set(-1,1,1)}}
  yield;for(const m of meshes)scene.add(m);chunks.push({s:s0,m:meshes,veg,lps});fillVeg();yield;
  if(s0>=40)populate(s0)}
let job=null;
const buildChunk=ci=>{for(const _ of chunkSteps(ci));};
function fillVeg(){
  const n={};for(const k in W3.inst)n[k]=[0,0];const wht=new T.Color(1,1,1);lampList=[];
  for(const c of chunks){for(const[t,m,col]of c.veg){const nr=c.s<S.s+62?1:0,i=n[t][nr];if(i>=W3.cap[t])continue;n[t][nr]++;for(const o of W3.inst[t]){if(o.near!==nr)continue;o.setMatrixAt(i,m);o.setColorAt(i,o.material.isLeaf||t==='stone'?col||wht:wht)}}lampList.push(...c.lps)}
  for(const k in n)for(const o of W3.inst[k]){o.count=n[k][o.near];o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}
  let j=0;for(const l of lampList)if(!l.t&&j<40){TMP.position.copy(l.p);TMP.rotation.set(0,0,0);TMP.scale.setScalar(1);TMP.updateMatrix();W3.halo.setMatrixAt(j,TMP.matrix);TMP.position.copy(l.g);TMP.rotation.set(Math.atan(l.sl),-l.h,0,'YXZ');TMP.scale.set(13,1,17);TMP.updateMatrix();W3.pool.setMatrixAt(j++,TMP.matrix)}
  W3.halo.count=W3.pool.count=j;W3.halo.instanceMatrix.needsUpdate=W3.pool.instanceMatrix.needsUpdate=true}

/* ---------- tünel ışığı ve karanlık perdesi ---------- */
const veil=new T.Mesh(new T.PlaneGeometry(13,9),new T.MeshBasicMaterial({color:'#000',transparent:true,fog:false,depthWrite:false}));veil.renderOrder=7;scene.add(veil);
const vA=V(),vB=V(),vR=V(),vU=V(),vH=V();
function tunnel(s){
  const i=max(0,floor((s-40)/ZL)),b=(i+1)*ZL,a=b-TN,near=b-s<460;veil.visible=false;TUN.tLen.value=0;
  if(!near)return;
  place(a,0,0,vA);place(b,0,0,vB);at((a+b)/2);vR.set(cos(F.h),0,sin(F.h));
  const view=cam.matrixWorldInverse,p=s-a;TUN.tLen.value=vA.distanceTo(vB);
  vB.sub(vA).normalize();vU.crossVectors(vR,vB).normalize();
  TUN.tA.value.copy(vA).applyMatrix4(view);TUN.tD.value.copy(vB).transformDirection(view);TUN.tR.value.copy(vR).transformDirection(view);TUN.tU.value.copy(vU).transformDirection(view);
  place(S.s,S.x,0,vH);TUN.tH.value.copy(vH).applyMatrix4(view);TUN.tP.value=p;
  TUN.tLead.value=p<6?-30:-14+(p-6)*2.9;                       // lambalar kaykaycının önünde sırayla yanar
  const o=1-smooth(28,50,p);if(p<50){veil.visible=true;veil.material.opacity=o;const fd=scene.fog.density*max(0,66-p);veil.material.color.copy(scene.fog.color).multiplyScalar(p<0?1-exp(-fd*fd):0);place(a+66,0,3,veil.position);orient(veil,a+66)}}
/* ---------- toplanacaklar ve engeller ---------- */
const geo={};for(const n of['cone','bar','rock','log','ramp','boost','magnet','shield','heart'])geo[n]=modelGeo(MODELS[n]);
const imat={bar:mats.blink,boost:mats.solid2};
const HIT={cone:[.58,.8],bar:[1.3,1],rock:[1.2,.8],log:[1.4,.7]}; // yarı genişlik, yükseklik
const ringM=new T.MeshBasicMaterial({color:new T.Color(1.6,2.6,3)}),ringG=new T.TorusGeometry(.95,.028,8,40);
const NC=170,coinM=new T.InstancedMesh(modelGeo(MODELS.coin),mats.solid,NC);coinM.frustumCulled=false;coinM.castShadow=true;for(let i=0;i<NC;i++)coinM.setColorAt(i,new T.Color(1,1,1));scene.add(coinM);
function item(t,s,x,h=0){
  const it={t,s,x,h,p:place(s,x,h,V())};
  if(t!=='coin'){it.m=new T.Mesh(geo[t],imat[t]||mats.solid);it.m.position.copy(it.p);orient(it.m,s);if(t==='rock'||t==='cone')it.m.rotateY(R()*6);it.m.castShadow=t!=='boost';it.m.receiveShadow=true;
    if(['magnet','shield','heart'].includes(t)){it.pow=1;it.m.scale.setScalar(.95);it.m.add(new T.Mesh(ringG,ringM))}
    scene.add(it.m)}
  items.push(it)}
let bagS,lastPow,lastSh=0,tut=null;
const vel=s=>14.5+20*(1-exp(-s/1700))+s*.0016; // mesafe arttıkça hız hep artar
function populate(s0){
  if(mode==='shop'||tut)return;
  if(bagS<s0)bagS=s0;const end=s0+CL;
  const line=(n,s,x,g)=>{for(let i=0;i<n;i++)item('coin',s+i*g,x,.75)};
  while(bagS<end){
    const s=bagS,r=R(),hard=clamp(s/3000,0,1),q=max(1,vel(s)/21),gate=s>ZL/2&&(s%ZL>ZL-TN-10||s%ZL<18); // q: hız arttıkça aralık da açılır
    if(gate){if(s%ZL>ZL-TN+45&&s%ZL<ZL-20&&R()<.4)line(4,s,pick([-2.4,0,2.4]),2.6);bagS+=28;continue}
    if(s-lastPow>480*q){lastPow=s;const sh=!S.sh&&s-lastSh>700*q;if(sh)lastSh=s;item(sh?'shield':'magnet',s,rr(-2.6,2.6),1.05);bagS+=20*q}
    else if(r<.16){const x=pick([-2.6,0,2.6]);line(5,s,x,2.5);item(pick(['cone','bar']),s+6,x>1?0:x+2.7);bagS+=28*q}
    else if(r<.24){const f=pick([-1,1]);for(let i=0;i<8;i++)item('coin',s+i*2.8,f*2.7*sin(i*.6),.75);bagS+=34*q}
    else if(r<.62){const free=floor(R()*3),k=pick(['bar','rock','log','cone']),pay=R()<.38;for(let i=0;i<3;i++){const x=(i-1)*2.75;if(i===free){if(pay)line(3,s-1,x,2.4)}else if(i!==2-free||R()<.45+hard*.5)item(k,s,x)}bagS+=mix(29,24,hard)*q}
    else if(r<.76){const x=pick([-2,0,2]);item('ramp',s,x);const v=vel(s)*1.03,vy=8.6,g=19;if(R()<.6)for(let i=2;i<7;i++){const t=i*.125;item('coin',s+1.3+v*t,x,1.8+vy*t-g*t*t/2)}for(const e of[-2.75,0,2.75])if(R()<.75)item(pick(['log','rock','cone']),s+1.3+v*.42,e);bagS+=50*q}
    else if(r<.84){const x=pick([-2.4,0,2.4]);item('boost',s,x);line(3,s+10,x,4);bagS+=44*q}
    else{const a=pick([-2.75,0,2.75]);item(pick(['cone','bar','log','rock']),s,a);item(pick(['cone','bar','rock']),s+11*q,pick([-2.75,0,2.75].filter(x=>x!==a)));bagS+=36*q}}}

/* ---------- kaykaycı ---------- */
const DECK=[{n:'Mercan',a:'#ee4b36',b:'#ffc52e',c:0,e:'Sade'},{n:'Göl',a:'#2fa3b8',b:'#fff6e6',c:150,k:'water',e:'Su sıçratır'},{n:'Güneş',a:'#ffc52e',b:'#15323a',c:300,k:'sun',e:'Işık izi bırakır'},{n:'Gece',a:'#6a4bc4',b:'#ff7f9b',c:500,k:'neon',e:'Altı neon yanar'},{n:'Orman',a:'#3f8f4e',b:'#f2e3b3',c:800,k:'leaf',e:'Yaprak saçar'},{n:'Karbon',a:'#3a4046',b:'#ff3b2f',c:1400,k:'spark',e:'Kıvılcım çıkarır'},
 {n:'Buz',a:'#bfe9f7',b:'#5fb4e0',c:1600,k:'ice',e:'Kristalli, kar savurur'},{n:'Gökkuşağı',a:'#f4efe6',b:'#ff5d8f',c:1800,k:'rainbow',e:'Gökkuşağı çizer'},{n:'Şimşek',a:'#23304a',b:'#8fe3ff',c:2100,k:'bolt',e:'Şimşek çakar'},{n:'Kanatlı',a:'#f0e6cc',b:'#e8b23a',c:2400,k:'wing',e:'Kanat çırpar, havada süzülür'},{n:'Roket',a:'#d8321f',b:'#e9e4d8',c:2700,k:'rocket',e:'Alev atar, turbosu uzun'},{n:'Uçan',a:'#2a3a52',b:'#7fe9ff',c:3200,k:'hover',e:'Havada gider, yağmurda kaymaz'},
 {n:'Köpük',a:'#ff9fd0',b:'#9fe8ff',c:3600,k:'bubble',e:'Baloncuk üfler'}, {n:'Köpekbalığı',a:'#5f7f96',b:'#eef4f8',c:4000,k:'shark',e:'Kuyruk sallar, suyu yarar'}, {n:'Ritim',a:'#1c2026',b:'#35e08a',c:4500,k:'beat',e:'Işık çubukları oynar'}, {n:'Hayalet',a:'#d9efe8',b:'#5fd0b0',c:5000,k:'ghost',e:'Peşinden hayaletler uçar'}, {n:'Lav',a:'#3a2a26',b:'#ff6a1f',c:5600,k:'lava',e:'Kayaları yanar, kor saçar'}, {n:'Pervane',a:'#e8792a',b:'#2a3036',c:6300,k:'fan',e:'Arkasında fan döner'}, {n:'Kuyruklu Yıldız',a:'#22356b',b:'#dfe8ff',c:7000,k:'comet',e:'Yıldız kuyruğu uzar'}, {n:'Ejder',a:'#1f5a2c',b:'#e8b23a',c:8000,k:'dragon',e:'Kanat çırpar, alev püskürtür'}, {n:'Galaksi',a:'#2a1850',b:'#a56bff',c:9500,k:'galaxy',e:'Çevresinde gezegenler döner'}, {n:'Efsane',a:'#f4e2b0',b:'#f0b93a',c:12000,k:'legend',e:'Altın halkalar, havada gider'}];
for(const d of DECK)d.lv=d.c<150?1:d.c<=500?2:d.c<=1800?3:d.c<=4500?4:5; // fiyat, efektin çıkabileceği en yüksek basamağı belirler
/* numaralar. fz/fy/fx: kaykayın kendi ekseninde tur sayısı, by: karakterin turu, g: elle tutuş, p: puan */
const TRICK={kick:{n:'Kickflip',fz:1,p:60},shuv:{n:'Pop Shuvit',fy:.5,p:45},heel:{n:'Heelflip',fz:-1,p:70},indy:{n:'Indy Tutuşu',g:1,p:60},tre:{n:'360 Flip',fz:1,fy:1,p:110},fs360:{n:'360 Dönüş',by:1,p:100},vari:{n:'Varial Flip',fz:1,fy:.5,p:100},bs360:{n:'Ters 360 Tutuş',by:-1,g:1,p:130},imp:{n:'Impossible',fx:1,p:120},body:{n:'Sal Uçur',fy:1,g:0,by:-.0,p:95},laser:{n:'Laser Flip',fz:-1,fy:-1,p:160},dbl:{n:'Çift Kickflip',fz:2,p:150}};
TRICK.body.n='360 Shuvit';
[['kick','shuv'],['heel','indy'],['tre','fs360'],['vari','bs360'],['imp','body'],['laser','dbl'],['heel','body'],['fs360','vari'],['laser','shuv'],['bs360','imp'],['dbl','tre'],['fs360','dbl'],['shuv','body'],['heel','vari'],['tre','indy'],['imp','bs360'],['laser','dbl'],['fs360','imp'],['bs360','tre'],['dbl','laser'],['fs360','body'],['laser','bs360']].forEach((t,i)=>DECK[i].t=t.map(k=>TRICK[k]));
const WEAR=[{n:'Sarı',c:0,h:'#eaaf28',p:'#32495f',k:'#d8321f'},{n:'Kızıl',c:200,h:'#b8322a',p:'#2a2d33',k:'#f0ece2'},{n:'Deniz',c:350,h:'#2b7f9e',p:'#8a7a5c',k:'#f2b21d'},{n:'Kar',c:600,h:'#e4e2da',p:'#3a4a5e',k:'#2f86c9'},{n:'Zeytin',c:900,h:'#5f6b3a',p:'#3b352c',k:'#d9772b'},{n:'Gölge',c:1600,h:'#26292e',p:'#1c1e22',k:'#c9a03a'}];
/* güçlendirmeler: her seviye bir öncekinden pahalı */
const POW=[{id:'mag',n:'Mıknatıs',c:[120,260,500,900],t:l=>7+l*2+' saniye'},{id:'sh',n:'Kalkan',c:[180,420,900],t:l=>l+1+' darbe taşır'},{id:'turbo',n:'Turbo',c:[120,260,500,900],t:l=>(2.4+l*.5).toFixed(1).replace('.',',')+' saniye'},{id:'hp',n:'Can',c:[400,1100],t:l=>3+l+' canla başla'}];
const HS=1.27,hero=new T.Group(),tilt=new T.Group(),board=new T.Group(),man=new T.Group();
hero.scale.setScalar(HS);tilt.add(board,man);hero.add(tilt);scene.add(hero);
const manM=rmMat({side:T.DoubleSide}),boardM=rmMat(),deckM=rmMat(),wheelM=rmMat();W3.extra.push(manM,boardM,deckM,wheelM);
board.add(new T.Mesh(modelGeo(MODELS.board),boardM),new T.Mesh(modelGeo(MODELS.deck),deckM));
const wheels=[],wg=modelGeo(MODELS.wheel);for(const z of[-.285,.285])for(const x of[-.095,.095]){const w=new T.Mesh(wg,wheelM);w.position.set(x,.052,z);board.add(w);wheels.push(w)}
const FXD=makeDecks(T,{board,hero,scene,C,rmMat,place,at,F,puff:(...a)=>puff(...a),sin,cos,wheels,bodyMesh:board.children[0]});W3.extra.push(FXD.mat);const deckK=()=>DECK[cur].k;
const bones=[],inv=RIG.frames(RIG.solve(RIG.REST)).map(f=>new T.Matrix4().fromArray(f).invert());
for(let i=0;i<13;i++){const b=new T.Bone();b.matrixAutoUpdate=false;bones.push(b);man.add(b)}
const body=new T.SkinnedMesh(modelGeo(MODELS.rider),manM);body.bind(new T.Skeleton(bones,inv),new T.Matrix4());body.frustumCulled=false;man.add(body);
hero.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
let J=null;const EL={F:{d:[0,.1,-1],p:[0,0,-.4],a:0},B:{p:[.34,-.13,0],a:0}};
const pose=(c,l,a,t)=>{J=RIG.solve(c,l,a,t,EL);RIG.frames(J).forEach((f,i)=>bones[i].matrix.fromArray(f))};
/* mıknatıs belde kemer olur */
const belt=new T.Group();{const leather=new T.MeshStandardMaterial({color:C('#2b211b'),roughness:.6}),g=new T.TorusGeometry(1,.115,8,30).rotateX(PI/2);const ring=new T.Mesh(g,leather);ring.scale.set(.182,.24,.205);belt.add(ring);
 for(let i=0;i<6;i++){const a=i/6*2*PI+.52,m=new T.Mesh(geo.magnet,mats.solid);m.scale.setScalar(.125);m.position.set(cos(a)*.235,0,-sin(a)*.258);m.rotation.set(0,a,-PI/2,'YXZ');belt.add(m)}}
belt.matrixAutoUpdate=true;belt.position.set(0,.045,0);const beltB=new T.Group();beltB.matrixAutoUpdate=false;beltB.add(belt);man.add(beltB);belt.traverse(o=>{o.castShadow=true});
const waveM=new T.MeshBasicMaterial({color:new T.Color(.35,1.1,2),transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}),waves=[0,1].map(()=>{const w=new T.Mesh(new T.TorusGeometry(1,.012,5,40).rotateX(PI/2),waveM.clone());hero.add(w);return w});
/* kalkan önünde uçar */
const hSh=new T.Group(),sh4=[0,1,2,3].map(i=>{const m=new T.Mesh(geo.shield,boardM);m.castShadow=true;m.position.set(sin(i*PI/2)*.92,0,cos(i*PI/2)*.92);m.rotation.y=i*PI/2;m.scale.setScalar(.36);hSh.add(m);return m});hero.add(hSh);let shA=0;
const fly={l:sh4.map(()=>{const m=new T.Mesh(geo.shield,boardM);m.visible=false;scene.add(m);return{m,v:V()}}),t:0}; // kırılınca savrulan kalkan
let fdt=.016,aM=0,aS=0,gr=0,ct=0,rl=0,tw=0,tk=0,side=1;const X1=V(),Y1=V(),MI=new T.Matrix4(),EU=new T.Euler();
/* ct: elin yere değme gücü. El, yatılan taraftaki yol yüzeyine uzanır */
function hold(dt,ml,tz){
  fdt=dt;
  const k=1-exp(-dt*9);aM=mix(aM,S.mag>0?1:0,k);aS=mix(aS,S.sh>0?1:0,k);gr=mix(gr,S.tr&&S.tr.d.g?sin(min(1,S.tr.t)*PI)**.6:0,1-exp(-dt*18));
  let g=0,gx=0;if(S.sh>0)for(const i of items)if(HIT[i.t]&&!i.done){const d=i.s-S.s;if(d>0&&d<16&&abs(i.x-S.x)<HIT[i.t][0]+.3){g=1;gx=i.x-S.x}}
  S.gd=mix(S.gd||0,g,1-exp(-dt*10));S.gx=mix(S.gx||0,gx*.5,1-exp(-dt*8));
  EL.F.a=EL.B.a=0;
  const q='B';
  if(ct>.02&&J){X1.set(.44,.06,.10);X1.applyAxisAngle(AZ,-tz);X1.y-=.12;X1.applyAxisAngle(AZ,-(ml));X1.y+=.12;const sh=J['s'+q];EL[q].p=[X1.x-sh[0],X1.y-sh[1],X1.z-sh[2]];EL[q].a=ct}
  if(rl>.02&&J){EL.F.p=[.05,-.46,-.12];EL.F.a=rl*.85} // ön el tahtanın kenarına doğru iner
  if(tk>.05){EL.F.p=[.20,-.24,-.20];EL.F.a=max(EL.F.a,tk*.9);EL.B.p=[-.16,-.20,.34];EL.B.a=max(EL.B.a,tk*.9)} // hız çömelmesi: ön el dizde, arka el geride
  if(gr>.02){EL.B.p=[.10,-.55,-.04];EL.B.a=max(gr,EL.B.a)}}
const AZ=V(0,0,1);
function props(){
  beltB.visible=aM>.03;if(beltB.visible){beltB.matrix.copy(bones[0].matrix);belt.scale.setScalar(aM)}
  waves.forEach((w,i)=>{const t=(time*1.1+i*.5)%1;w.visible=aM>.3;if(w.visible){const q=.35+t*1.5;w.scale.set(q,1,q);w.position.y=.95+(S.air?0:-crouch*.25);w.material.opacity=(1-t)*.8*aM}});
  /* dört yanında döner; engel yaklaşınca hızlanıp daralır */
  hSh.visible=aS>.03;if(hSh.visible){shA+=fdt*(1.9+4.5*S.gd);hSh.rotation.y=shA;hSh.scale.setScalar(aS*(1-.10*S.gd));hSh.position.y=.80;sh4.forEach((m,i)=>{m.position.y=sin(time*2.6+i*1.6)*.05})}}
function dropShield(){at(S.s);const f=[sin(F.h)*S.v*.8,-cos(F.h)*S.v*.8];fly.l.forEach((o,i)=>{sh4[i].updateWorldMatrix(true,false);sh4[i].matrixWorld.decompose(o.m.position,o.m.quaternion,o.m.scale);X1.copy(o.m.position).sub(hero.position).setY(0).normalize();o.v.set(f[0]+X1.x*5,rr(4.5,7),f[1]+X1.z*5);o.m.visible=true});fly.t=1.2;aS=0;hSh.visible=false}

/* ---------- kıvılcım, toz ---------- */
const NP=240,ps=[],pg=new T.BufferGeometry(),pp=new Float32Array(NP*3),pc=new Float32Array(NP*4),pz=new Float32Array(NP);
pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('k',new T.BufferAttribute(pc,4));pg.setAttribute('z',new T.BufferAttribute(pz,1));
const pts=new T.Points(pg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{px:{value:800}},vertexShader:'attribute vec4 k;attribute float z;uniform float px;varying vec4 c;void main(){c=k;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*(v+vec4(0.,0.,min(.6,-v.z*.1),0.));gl_PointSize=z<=0.?0.:clamp(px*z/-v.z,1.,160.);}',fragmentShader:'varying vec4 c;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(c.rgb,c.a*(1.-smoothstep(.12,.5,r)));\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'}));
pts.frustumCulled=false;pts.renderOrder=10;scene.add(pts);for(let i=0;i<NP;i++)ps.push({l:0,p:V(),v:V(),k:[1,1,1],z:.1});
let pi=0;
/* duman: büyüyen yumuşak toz; değilse parlak kıvılcım */
function puff(p,n,k,sp,z=.05,up=2,base=0,dust=0){while(n--){const q=ps[pi];pi=(pi+1)%NP;q.p.copy(p);q.v.set(rr(-sp,sp),rr(0,up),rr(-sp,sp));if(base){at(S.s);q.v.x+=sin(F.h)*base;q.v.z-=cos(F.h)*base;q.v.y+=F.sl*base}q.l=q.m=dust?rr(.4,.9):rr(.25,.6);q.z=z*rr(.6,1.4);q.k=k;q.d=dust}}
const DUST=[.55,.5,.43],SPARK=[3.2,1.05,.16],GOLD=[2.6,1.5,.25],BLUE=[.5,1.8,3],SPRAY=[.75,.80,.86];

/* ---------- ses ---------- */
let ac,roll,rollF,rainG,windG,windF,airG,airF,out,fx,nbuf,mute=false;
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('kaykay_'+k));localStorage.setItem('kaykay_'+k,JSON.stringify(v))}catch(e){return null}};
function audio(){
  if(ac){ac.resume&&ac.resume();return}
  try{ac=new(window.AudioContext||window.webkitAudioContext)();const sr=ac.sampleRate;
    /* bütün sesler tek yoldan çıkar: çok tizi kesilir, üst üste binince patlamaz */
    out=ac.createGain();out.gain.value=.9;fx=ac.createGain();fx.gain.value=1.6;fx.connect(out);const lp=ac.createBiquadFilter(),cp=ac.createDynamicsCompressor();lp.type='lowpass';lp.frequency.value=7500;lp.Q.value=.3;cp.threshold.value=-16;cp.ratio.value=5;cp.attack.value=.004;cp.release.value=.18;out.connect(lp).connect(cp).connect(ac.destination);
    const mk=(sec,f)=>{const N=sr*sec|0,X=sr*.6|0,b=ac.createBuffer(1,N,sr),d=b.getChannelData(0),t=new Float32Array(N+X);for(let i=0;i<N+X;i++)t[i]=f();for(let i=0;i<N;i++){const k=i/X;d[i]=i<X?t[i]*Math.sqrt(k)+t[N+i]*Math.sqrt(1-k):t[i]}return b}; // başı ile sonu birbirine karışır, döngü duyulmaz
    let l=0;nbuf=mk(2,()=>(l=l*.86+(R()*2-1)*.14)*2.2);
    let a=0,b=0,c=0;const pink=mk(9,()=>{const w=R()*2-1;a=.997*a+.03*w;b=.96*b+.08*w;c=.75*c+.16*w;return(a+b+c)*.9});
    const ch=(rate,...fs)=>{const z=ac.createBufferSource(),g=ac.createGain();z.buffer=pink;z.loop=true;z.playbackRate.value=rate;g.gain.value=0;let p=z;const F=fs.map(([ty,f])=>{const t=ac.createBiquadFilter();t.type=ty;t.frequency.value=f;t.Q.value=.4;p.connect(t);p=t;return t});p.connect(g).connect(out);z.start(0,R()*8);return[g,F[0]]};
    [roll,rollF]=ch(.8,['lowpass',300],['highpass',70]);[airG,airF]=ch(1,['lowpass',520],['highpass',170]);[windG,windF]=ch(.7,['lowpass',420],['highpass',140]);[rainG]=ch(1.2,['lowpass',4200],['highpass',900])}catch(e){ac=null}}
function thunder(w){if(!ac||mute||mode!=='play'||!nbuf)return;const n=ac.currentTime+w,z=ac.createBufferSource(),t=ac.createBiquadFilter(),g=ac.createGain();z.buffer=nbuf;z.loop=true;z.playbackRate.value=.45;t.type='lowpass';t.frequency.setValueAtTime(320,n);t.frequency.exponentialRampToValueAtTime(60,n+2.8);g.gain.setValueAtTime(.001,n);g.gain.exponentialRampToValueAtTime(.4,n+.12);g.gain.exponentialRampToValueAtTime(.001,n+3);z.connect(t).connect(g).connect(out);z.start(n);z.stop(n+3.1)}
/* tek nota: yumuşak başlar, yumuşak söner; sert dalgaların tizi alınır */
function beep(f,f2,t,g=.12,ty='sine',w=0){if(!ac||mute)return;const n=ac.currentTime+w,o=ac.createOscillator(),a=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(f2,n+t);a.gain.setValueAtTime(.0001,n);a.gain.linearRampToValueAtTime(g,n+.007);a.gain.exponentialRampToValueAtTime(.0008,n+t+.05);if(ty==='sine')o.connect(a);else{const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=1500;o.connect(l).connect(a)}a.connect(fx);o.start(n);o.stop(n+t+.07)}
/* süpürme: gürültünün rengi f'ten f2'ye kayar */
function whoosh(t,f,f2,g,w=0){if(!ac||mute||!nbuf)return;const n=ac.currentTime+w,z=ac.createBufferSource(),l=ac.createBiquadFilter(),a=ac.createGain();z.buffer=nbuf;z.loop=true;l.type='bandpass';l.Q.value=.8;l.frequency.setValueAtTime(f,n);l.frequency.exponentialRampToValueAtTime(f2,n+t);a.gain.setValueAtTime(.0001,n);a.gain.linearRampToValueAtTime(g,n+t*.35);a.gain.linearRampToValueAtTime(.0001,n+t);z.connect(l).connect(a).connect(fx);z.start(n,R());z.stop(n+t+.02)}
const bell=(f,g,t=.35,w=0)=>{beep(f,f,t,g,'sine',w);beep(f*2,f*2,t*.55,g*.28,'sine',w);beep(f*3.01,f*3.01,t*.3,g*.10,'sine',w)};
const chord=(fs,g,d=.075,t=.4)=>fs.forEach((f,i)=>bell(f,g,t,i*d));
/* oyun sesleri tek yerde */
function snd(k,v=0){
  if(k==='coin')bell(784*2**([0,2,4,7,9,12,14,16][v]/12),.065,.28);
  else if(k==='jump'){nz(.05,700,.8,'bandpass',.5);beep(120,75,.10,.16);whoosh(.28,350,800,.10,.03)}
  else if(k==='land'){beep(105,52,.14,.24);nz(.08,480,.7,'lowpass',.45);nz(.04,900,.8,'bandpass',.22,.045)}
  else if(k==='trick')whoosh(.30,420,1100,.16);
  else if(k==='ramp'){nz(.06,600,.7,'bandpass',.5);whoosh(.5,300,1000,.20)}
  else if(k==='turbo'){whoosh(.9,220,1300,.32);beep(90,180,.6,.14);chord([392,523,659],.05,.06)}
  else if(k==='near'){whoosh(.24,1100,420,.26);if(v)bell(523*2**([0,2,4,7,9,12,14,16,19,21][min(9,v-1)]/12),.075,.4,.05)}
  else if(k==='power')chord([523,659,784],.07);
  else if(k==='shield'){bell(660,.09,.5);bell(990,.05,.6,.03);nz(.10,900,.7,'bandpass',.35)}
  else if(k==='smash'){beep(110,48,.18,.24);nz(.16,650,.6,'lowpass',.75);nz(.07,1300,.8,'bandpass',.25,.03)}
  else if(k==='hit'){beep(130,42,.30,.34);nz(.26,520,.6,'lowpass',.95);nz(.10,1100,.7,'bandpass',.35,.05);beep(220,130,.35,.08,'triangle',.06)}
  else if(k==='zone')chord([392,587],.06,.12,.6);
  else if(k==='good')chord([523,659,784],.08,.1);
  else if(k==='bad'){beep(262,247,.18,.10,'triangle');beep(196,185,.28,.10,'triangle',.15)}}
/* sinema sesleri: hepsi gürültü ve tonlardan üretilir */
function nz(t,f,q,ty,g,w=0){if(!ac||mute||!nbuf)return;const n=ac.currentTime+w,z=ac.createBufferSource(),l=ac.createBiquadFilter(),a=ac.createGain();z.buffer=nbuf;l.type=ty;l.frequency.value=f;l.Q.value=q;a.gain.setValueAtTime(.0001,n);a.gain.linearRampToValueAtTime(g,n+.008);a.gain.exponentialRampToValueAtTime(.0008,n+t);z.connect(l).connect(a).connect(fx);z.start(n,R()*1.5);z.stop(n+t+.02)}
function sfx(k,v=1){
  if(k==='spray')nz(.42,4200,.5,'highpass',.55);else if(k==='rattle'){nz(.03,3200,6,'bandpass',1.1);nz(.03,2500,6,'bandpass',.8,.06)}else if(k==='step'){nz(.09,190,1,'lowpass',.9*v);nz(.05,1400,1,'bandpass',.18*v)}
  else if(k==='clink'){beep(1900,1500,.09,.05,'triangle');nz(.04,3000,5,'bandpass',.6)}else if(k==='drop'||k==='land'){nz(.12,420,1.2,'bandpass',1.6);beep(150,80,.10,.16,'triangle')}
  else if(k==='whistle')for(const w of[0,.34])for(let i=0;i<7;i++){beep(i%2?2950:2700,i%2?2800:2900,.045,.05,'sine',w*(w?1:0)+i*.036+(w?.02:0))}}
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};

/* ---------- oyun durumu ---------- */
/* yukarı kaydırınca zıpla */
function jump(v=7.2){
  if(mode==='crash'||S.air||S.load>0||time<S.rest)return false;
  S.load=.075;S.jv=v;return true} // önce çömelip yüklenir
function launch(){
  const v=S.jv;S.load=0;S.air=true;S.vy=v;S.h=.02;S.airT=0;S.got=[];S.tr=null;S.ramp=0;place(S.s-.3,S.x,.06,v3);puff(v3,4,DUST,1,.45,.6,S.v*.6,1);if(mode==='play'){snd('jump');buzz(12)}
  if(S.want!=null){const d=S.want;S.want=null;trick(d)}}
/* iki kez dokununca: her kaykayın kendi iki numarası sırayla gelir */
function trick(dk=cur){
  if(mode==='crash'||S.tr)return;if(!S.air){if(jump())S.want=dk;return}
  const left=(S.vy+sqrt(max(0,S.vy*S.vy+38*S.h)))/19;if(left<.32)return;
  S.tr={d:DECK[dk].t[S.alt++%2],t:0,dur:min(.62,left*.9)};if(mode==='play')snd('trick')}
function land(quiet){
  S.h=0;S.air=false;if(S.tr){S.got.push(S.tr.d);S.tr=null}
  place(S.s,S.x,.08,v3);puff(v3,7,DUST,1.6,.6,.8,S.v*.6,1);puff(v3,10,['hover','legend'].includes(FXD.k)?BLUE:SPARK,2.5,.035,2.5,S.v*.7);if(mode==='play'){snd('land');buzz(20)}shake=max(shake,.25);
  if(!quiet){const g=S.got;if(g.length){S.tricks+=g.length;const p=g.reduce((a,b)=>a+b.p,0)*g.length;S.pts+=p;toast(g.map(x=>x.n).join(' + '),'+'+nf(p))}else if(S.ramp)S.pts+=20}
  S.got=[];S.ramp=0;S.rest=time+.34;S.comp=1} // iner inmez yeniden zıplanmaz
/* derin viraj: el yere değdikçe puan birikir */
function carve(dt,l){const on=!S.air&&tw>.7;if(on){S.cvT+=dt;S.cvS=sign(l)}else if(S.cvT>0){if(S.cvT>.55&&mode==='play'){const p=floor(S.cvT*60);S.pts+=p;toast('Derin viraj','+'+nf(p))}S.cvT=0}}
/* ---------- hava durumu ---------- */
const WX={acik:{n:'Açık',ov:0,rain:0,snow:0,wind:0,fog:1,dust:0},yagmur:{n:'Yağmur',m:'Yağmur başladı',t:'Yol kayganlaştı',ov:1,rain:.8,snow:0,wind:.25,fog:1.35,dust:0},
 firtina:{n:'Fırtına',m:'Fırtına çıktı',t:'Yol kaygan, rüzgâr sert',ov:1,rain:1,snow:0,wind:.8,fog:1.5,dust:0},ruzgar:{n:'Rüzgâr',m:'Rüzgâr çıktı',t:'Seni yana itiyor',ov:.25,rain:0,snow:0,wind:1,fog:1,dust:0},
 sis:{n:'Sis',m:'Sis çöktü',t:'İlerisi zor görünür',ov:.6,rain:0,snow:0,wind:.1,fog:3,dust:0},kum:{n:'Kum fırtınası',m:'Kum fırtınası',t:'Seni yana itiyor',ov:.3,rain:0,snow:0,wind:1,fog:2.3,dust:1},
 kar:{n:'Kar',m:'Kar yağıyor',ov:.6,rain:0,snow:.5,wind:.15,fog:1.25,dust:0},tipi:{n:'Tipi',m:'Tipi başladı',t:'Görüş az, rüzgâr sert',ov:.9,rain:0,snow:1,wind:.85,fog:2.2,dust:0}};
const WZ=[['acik','yagmur','ruzgar','sis'],['acik','kum','ruzgar','kum'],['kar','tipi','acik','kar'],['acik','yagmur','ruzgar','firtina'],['acik','firtina','yagmur','sis']];
function setWx(k,quiet){const c=WX[k];S.wx=k;S.wxS=S.s+rr(280,430)*max(1,S.v/22);if(c.wind>.4)W3.wdir=pick([-1,1]);if(!quiet&&c.m)toast(c.m,c.t)}
let boltT=5;
function weather(dt){
  const m=S.s%ZL,z=floor(S.s/ZL),tn=S.s>ZL/2&&m>ZL-TN+6,zi=tn?z+1:z,list=WZ[zi%5];
  if(tut);else if(tn&&S.wxZ!==zi){S.wxZ=zi;setWx(R()<.35?list[0]:pick(list),1)}                       // yeni bölgenin havası tünelin karanlığında kurulur
  else if(!tn&&S.s>S.wxS&&!(S.s>ZL/2&&m>ZL-TN-90)){const o=list.filter(k=>k!==S.wx);setWx(S.wx!==list[0]&&R()<.28?list[0]:pick(o))}
  const c=WX[S.wx],w=W3.wx,k=1-exp(-dt*(tn?3:.55));for(const q in w)w[q]=mix(w[q],c[q],k);
  const ins=1-tunDark(S.s);S.gust=w.wind>.3?w.wind*ins*(.55+.45*sin(time*1.1)+.35*sin(time*2.7+1)):0;S.slip=['hover','legend'].includes(deckK())?0:max(W3.wetness*.8,w.snow*.5)*ins;
  if(S.wx==='firtina'&&!tn){boltT-=dt;if(boltT<0){boltT=rr(6,13);W3.strike();thunder(rr(.3,1.4))}}
  if(w.rain>.2&&ins>.5&&!S.air&&R()<w.rain*.8){place(S.s-.45,S.x+rr(-.12,.12),.05,v3);puff(v3,1,SPRAY,.7,.17,1,S.v*.5,1)}
  if(ac&&rainG){const n=ac.currentTime,on=mute||mode!=='play'?0:1;rainG.gain.setTargetAtTime(on*w.rain*(.05+.09*ins),n,.5);windG.gain.setTargetAtTime(on*w.wind*.16*(.2+.8*ins)*(.8+.2*sin(time*.5)),n,.9);windF.frequency.setTargetAtTime(400+60*sin(time*.37),n,1)}}
/* ---------- açılış sineması ---------- sahne ve oyuncular cine.js içinde; burası oyunla bağlantısı */
let cin=null,CINE=null,heroOn=true;
const cinV=t=>{const L=CINE.T;return t<L.s6?0:8.2+1.2*smooth(L.s6,L.s7,t)+5.4*smooth(L.s7+.1,L.end-.4,t)};
function cineReady(){ // modeller arka planda iner, hazır olunca sahne kurulur
  CINE=makeCine(W3,{place,at,F,S:()=>S,puff,last:()=>ps[(pi+NP-1)%NP],DUST,sfx,hero,heroVis:v=>{heroOn=v},heroMat:manM,heroGeo:body.geometry,boardMat:boardM,deckMat:deckM,wheelMat:wheelM});
  CINE.yard.visible=true;gl.compile(scene,cam);CINE.yard.visible=false;if(wait)begin(true,teachNext)}
let filmed=false,teachNext=false,wait=null; // film sayfa her açıldığında bir kez oynar
function cinStart(){cin={t:0};CINE.start();S.v=0;show('intro');$('intro').className='on'}
/* sahne inmediyse hazır olana kadar bekle, uzarsa oyuna geç */
function watch(){
  if(CINE)return begin(true,teachNext);if(wait)return;
  const b=$('startB');b.textContent='Sinema hazırlanıyor';loadCine();wait=setTimeout(()=>{wait=null;b.textContent='Kaymaya başla';begin(false,teachNext)},9000)}
function begin(film,teach){clearTimeout(wait);wait=null;tut=null;$('startB').textContent='Kaymaya başla';reset();pid=null;P0.clear();lastTap=-9;last=0;filmed=true;teachNext=!!teach;if(film)cinStart();else{S.v=11;if(teach||!tutSeen)tutStart();else{show('play');toast(Z[0].n)}}}
let ld=0;const loadCine=()=>{if(!ld){ld=1;window.kaykayCine()}};
function cinEnd(){if(!cin)return;cin=null;CINE.end();CINE.yard.visible=false;S.v=max(S.v,13);look=null;pid=null;P0.clear();lastTap=-9;last=0;if(teachNext||!tutSeen)return tutStart();show('play');toast(Z[0].n,'Hazır ol')}
function cinStep(dt){cin.t+=dt;S.v=cinV(cin.t);if(cin&&cin.t>CINE.T.end-.7)$('intro').classList.add('out');if(cin.t>=CINE.T.end)cinEnd()}
/* ---------- öğretici ---------- her hareket oynayarak öğrenilir: engel yaklaşınca zaman durur, doğru hareket yapılınca akar. Can gitmez */
let tutSeen=store('tut')||0;
const TUT=[
 {g:'side',t:'Yön ver',d:'Parmağını sağa sola sürükle, altınları topla',ok:'Güzel!',n:6,
  tick(){if(tut.at<S.s+60){const x=(tut.f=-(tut.f||1))*2.3;for(let i=0;i<3;i++)item('coin',tut.at+i*1.9,x,.75);tut.at+=18}tut.k=S.coins-tut.c}},
 {g:'side',t:'Engelden kaç',d:'Yana sürükle, kayanın yanından geç',ok:'Kaçtın!',n:1,
  tick(){if(!tut.it.length){if(tut.miss)tut.miss=2;tut.it=[tutItem('rock',S.s+36,clamp(S.tx,-1.6,1.6))]}
   const o=tut.it[0],d=o.s-S.s;tut.k=d<-1?1:0;return d<9&&d>1&&!S.air&&abs(S.tx-o.x)<1.42}},
 {g:'up',t:'Zıpla',d:'Parmağını hızlıca yukarı kaydır',ok:'Üstünden geçtin!',n:1,
  tick(){if(!tut.it.length){if(tut.miss)tut.miss=2;tut.it=[-2.75,0,2.75].map(x=>tutItem('log',S.s+38,x))}
   const d=tut.it[0].s-S.s;tut.k=d<-1?1:0;return d<6&&d>1&&!S.air&&S.load<=0}},
 {g:'tap',t:'Numara yap',d:'Ekrana iki kez hızlıca dokun',ok:'Harika numara!',n:1,tick(){tut.k=S.tricks-tut.r}},
 {g:'hold',t:'Eğil, hızlan',d:'Parmağını ekranda basılı tut',ok:'Rüzgâr gibisin!',n:1.6,tick(dt){if(S.low>.5)tut.k+=dt}}];
const tutItem=(t,s,x)=>{item(t,s,x);return items[items.length-1]};
const tutClear=()=>{for(const i of tut.it){i.done=1;scene.remove(i.m)}tut.it=[]};
function tutStart(){
  for(const i of items)if(i.m)scene.remove(i.m);items=[];S.gust=S.slip=0;
  tut={i:-1};tutNext();show('play')}
function tutNext(){
  const i=tut.i+1;if(i>=TUT.length)return tutDone();
  tut={i,k:0,t:0,c:S.coins,r:S.tricks,at:S.s+30,it:[],miss:0,ok:0,sp:1};const q=TUT[i],e=$('tut');
  e.className='g-'+q.g;$('tutT').textContent=q.t;$('tutD').textContent=q.d;$('tutB').style.transform='scaleX(0)';
  $('tutN').innerHTML=TUT.map((_,k)=>`<i class="${k<i?'f':k===i?'n':''}"></i>`).join('')}
/* zamanın akış hızını döndürür: 1 normal, 0'a yakın = seni bekliyor */
function tutTick(dt){
  const q=TUT[tut.i],e=$('tut');
  if(tut.ok){tut.ok-=dt;if(tut.ok<=0)tutNext();return 1}
  tut.t+=dt;const m=tut.miss,w=q.tick(dt);if(m!==tut.miss)$('tutD').textContent='Olmadı, bir daha. '+q.d;
  tut.sp=mix(tut.sp,w?0:1,1-exp(-dt*(w?16:12)));if(w)S.rest=0; // beklerken zıplama hemen kabul edilir
  $('tutB').style.transform=`scaleX(${min(1,tut.k/q.n)})`;e.classList.toggle('w',!!w);e.classList.toggle('h',pid!==null&&!w);
  if(tut.k>=q.n){tut.ok=1.3;tut.sp=1;e.classList.add('ok');$('tutT').textContent=q.ok;$('tutD').textContent='';snd('good');buzz(15)}
  return max(.015,tut.sp)}
function tutDone(){tutSeen=1;store('tut',1);S.down=false;show('ready');hush();snd('good')}
let mode='menu',S,time=0,shake=0,tCoin=0,pitchN=0,crouch=.3,arm=0,look=null;
let bank=store('coins')||0,best=store('best')||0,own=store('own')||[0],cur=store('deck')||0,ownW=store('ownW')||[0],wear=store('wear')||0,lvl=Object.assign({mag:0,sh:0,turbo:0,hp:0},store('lvl'));
if(!own.includes(cur))cur=0;if(!ownW.includes(wear))wear=0;mute=!!store('mute');
const v3=V(),cl=V(),O3=new T.Object3D();
const col0=body.geometry.attributes.color.array.slice(),pt=MODELS.rider.pt;
function paint(cur_=cur,wear_=wear){FXD.set(DECK[cur_]);deckM.color.copy(C(DECK[cur_].a));wheelM.color.copy(C(DECK[cur_].b));
  const a=body.geometry.attributes.color,w=WEAR[wear_],b=WEAR[0];for(const[q,k]of[[0,'h'],[1,'p'],[4,'k']]){const n=C(w[k]),o=C(b[k]),m=[n.r/o.r,n.g/o.g,n.b/o.b];for(let i=(q?pt[q-1]:0)*3;i<pt[q]*3;i++)a.array[i]=col0[i]*m[i%3]}a.needsUpdate=true}
const drop=c=>c.m.forEach(m=>{scene.remove(m);m.geometry.dispose()});
function reset(from=6){
  job=null;  chunks.forEach(drop);for(const i of items)if(i.m)scene.remove(i.m);
  chunks=[];items=[];nextC=max(0,floor((from-30)/CL));bagS=from+98;lastPow=lastSh=from+98;seed=floor(R()*900);newTrack();
  S={s:from,x:0,tx:0,vx:0,h:0,vy:0,air:false,airT:0,v:11,hp:3+lvl.hp,mhp:3+lvl.hp,coins:0,stage:0,tr:null,got:[],alt:0,ramp:0,load:0,rest:0,want:null,comp:0,low:0,down:false,lv:0,cv:0,cvT:0,push:0,wx:'acik',wxS:from+110,wxZ:floor(from/ZL),pts:0,tricks:0,mul:0,slow:0,mag:0,sh:0,heartS:1e9,heartN:0,boost:0,inv:0,wob:0,zone:floor(from/ZL),dead:0};
  while(nextC*CL<S.s+VIEW)buildChunk(nextC++);
  Object.assign(W3.wx,WX.acik);W3.wetness=0;look=null;tilt.position.set(0,0,0);board.position.set(0,0,0);board.rotation.set(0,0,0);man.position.set(0,0,0);man.rotation.set(0,0,0);hud(true)}
const KMH=3.6,XMAX=10;
const heart=o=>`<svg class="${o?'':'off'}" width="24" height="22" viewBox="0 0 24 22"><path d="M12 21C3 14 1 10 1 6.500A5.800 5.800 0 0 1 12 4a5.800 5.800 0 0 1 11 2.500C23 10 21 14 12 21z" fill="${o?'#ff5064':'#15323a'}" stroke="#fff" stroke-width="1.600"/></svg>`;
let hk='',hn=0;const seen={},put=(id,v)=>{if(seen[id]!==v){seen[id]=v;$(id).textContent=v}};
function hud(f){
  if(!f&&++hn%4)return;put('score',nf(S.s-6+S.pts));put('coins',nf(S.coins));put('kmh',floor(S.v*KMH));
  const k=S.hp+'|'+S.mul+'|'+S.sh+'|'+(S.mag>0)+'|'+(S.boost>0)+'|'+S.zone+'|'+S.wx+(WX[S.wx].wind>.4?W3.wdir:'');
  if(f||k!==hk){hk=k;$('hearts').innerHTML=Array.from({length:S.mhp},(_,i)=>heart(S.hp>i)).join('');$('mult').textContent=S.mul?'x'+S.mul:'';$('zone').innerHTML=(WX[S.wx].wind>.4?`<svg width="46" height="24" viewBox="0 0 46 24" style="transform:scaleX(${W3.wdir})"><path d="M2 8h30M2 16h24M30 3l12 9-12 9" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg>`:'')+`<b>${WX[S.wx].n}</b>${Z[S.zone%5].n}`;
    $('pows').innerHTML=(S.mag>0?'<div>Mıknatıs<i id="im"></i></div>':'')+(S.boost>0?'<div>Turbo<i id="ib"></i></div>':'')+(S.sh?'<div>Kalkan'+(S.sh>1?' x'+S.sh:'')+'</div>':'')}
  if(S.mag>0&&$('im'))$('im').style.transform=`scaleX(${S.mag/(7+lvl.mag*2)})`;if(S.boost>0&&$('ib'))$('ib').style.transform=`scaleX(${min(1,S.boost/(2.4+lvl.turbo*.5))})`}
function toast(a,b=''){if(mode!=='play'||tut&&TUT[tut.i].g!=='tap')return;const t=$('toast');t.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;t.append(s)}t.classList.remove('on');void t.offsetWidth;t.classList.add('on')}
function hit(it){
  v3.copy(it.p);v3.y+=.4;
  if(tut){tut.miss=1;S.wob=.7;shake=.5;S.v*=.6;buzz(40);snd('smash');puff(v3,14,DUST,3,.5,3,S.v*.6,1);tutClear();return}
  if(S.boost>0||S.sh){ // turboda ve kalkanda engel parçalanır
    puff(v3,16,it.t==='rock'?[.5,.48,.45]:it.t==='log'?[.35,.22,.12]:[1.2,.35,.1],6,.16,6,S.v*.7);puff(v3,8,DUST,3,.7,2,S.v*.5,1);puff(v3,10,SPARK,7,.05,6,S.v*.8);snd('smash');
    if(S.boost<=0){S.sh--;S.gd=1;shake=max(shake,.5);buzz(35);puff(v3,16,BLUE,5,.05,5,S.v*.8);snd('shield');if(S.sh<=0){dropShield();toast('Kalkan gitti')}else toast('Kalkan tuttu',S.sh+' darbe kaldı')}S.pts+=20;it.done=1;scene.remove(it.m);return}
  if(S.inv>0||mode!=='play')return;
  S.hp--;S.mul=0;if(S.heartS>1e8)S.heartS=max(S.heartN,S.s+rr(700,1000)); // ikinci kayıp kalbi öne çekmez
 S.inv=1.7;S.wob=1;shake=1;S.v*=.55;buzz(80);snd('hit');puff(v3,8,DUST,3,.8,2,0,1);puff(v3,14,SPARK,5,.05,5);
  $('flash').style.opacity=1;setTimeout(()=>$('flash').style.opacity=0,90);
  if(S.hp<=0){mode='crash';S.dead=0;S.boost=0}}
function step(dt){
  time+=dt;const intro=mode==='intro',auto=mode==='menu'||mode==='shop'||intro,dead=mode==='crash';
  at(S.s);const slope=F.sl,want=dead?0:(auto?15:tut?12:vel(S.s))*(1-slope*.35)*(S.boost>0?1.5:1)*(1+.36*S.push);
  if(mode==='play'&&pid!==null){const o=P0.get(pid),n=performance.now();if(o&&n-o.t>230&&n-o.up>420)S.down=true} // basılı tutunca
  /* parmak ekranda durdukça çömelir ve hız toplar; bırakınca o mesafenin hızına yavaşça döner */
  S.low=mix(S.low,S.down&&!S.air&&!dead?1:0,1-exp(-dt*(S.down?9:5)));S.push=S.down&&!S.air?min(1,S.push+dt*.75):max(0,S.push-dt*.38);
  S.v+=(want-S.v)*(1-exp(-dt*(dead?2.4:S.boost>0?3:1.1)));
  const s0=S.s;if(intro)cinStep(dt);S.s+=S.v*dt;if(cin)CINE.step(cin.t,dt);if(auto&&!intro)pilot();if(mode!=='shop'&&!intro)weather(dt);
  if(!dead&&!auto&&S.gust)S.tx=clamp(S.tx+S.gust*W3.wdir*dt*1.15,-LIM,LIM); // rüzgâr iter, yoldan çıkarmaz
  if(!dead){ // yanal hareketin ağırlığı var: hızlanır, savrulur, toparlar
    const sl=S.slip||0,kk=S.air?34:mix(98,34,sl),cc=S.air?9:mix(16.5,7,sl);S.lv+=((S.tx-S.x)*kk-S.lv*cc)*dt;S.x+=S.lv*dt;if(abs(S.x)>LIM){S.x=clamp(S.x,-LIM,LIM);S.lv*=.2}S.vx=mix(S.vx,S.lv,1-exp(-dt*16))}else S.vx*=.9;
  S.mag=max(0,S.mag-dt);S.boost=max(0,S.boost-dt);S.inv=max(0,S.inv-dt);S.wob=max(0,S.wob-dt*1.1);shake=max(0,shake-dt*2.6);tCoin-=dt;if(tCoin<0)pitchN=0;
  if(S.mul){S.slow=S.v*KMH<150?S.slow+dt:0;if(S.slow>6)S.mul=S.slow=0} // 6 saniye 150'nin altında kalınca çarpan biter
  if(S.load>0){S.load-=dt;if(S.load<=0)launch()}S.comp=max(0,S.comp-dt*2.6);
  if(S.air){S.airT+=dt;S.vy-=(S.vy<0&&!S.tr&&deckK()==='wing'?13:19)*dt;S.h+=S.vy*dt;
    if(S.tr){S.tr.t+=dt/S.tr.dur;if(S.tr.t>=1){S.got.push(S.tr.d);S.tr=null}}
    if(S.h<=0&&S.vy<0)land(auto||dead)}
  for(const it of items){
    if(it.done)continue;const ds=it.s-S.s;
    if(it.t==='coin'){
      if(S.mag>0&&ds<17&&ds>-2){const q=1-exp(-dt*11);it.x=mix(it.x,S.x-.1,q);it.h=mix(it.h,S.h+1.0,q);it.s=mix(it.s,S.s+.7+S.v*dt,q*.6);if(R()<.25)puff(it.p,1,GOLD,.4,.03,.4,S.v*.8);place(it.s,it.x,it.h,it.p)}
      if(it.s<S.s+.75&&it.s>s0-.9&&abs(it.x-S.x)<1.05&&abs(it.h-S.h-.9)<1.6&&!dead){it.done=1;S.coins+=max(1,S.mul);S.pts+=10;
        if(!auto){tCoin=.7;snd('coin',min(7,pitchN++))}puff(it.p,7,GOLD,2.5,.045,3.5,S.v)}
      continue}
    if(it.t==='heart'&&S.hp>=S.mhp){it.done=1;scene.remove(it.m);continue} // can dolunca yoldaki kalp kalkar
    if(ds>1.2||it.s<s0-1.2)continue;
    const dx=abs(it.x-S.x);
    if(it.t==='ramp'){if((!S.air||S.h<.7)&&dx<1.5&&it.s<=S.s+.6){it.done=1;S.air=true;S.airT=0;S.vy=8.6;S.h=.95;S.load=0;S.got=[];S.tr=null;S.ramp=1;snd('ramp');buzz(15)}}
    else if(it.t==='boost'){if(dx<1.5&&S.h<.6&&it.s<=S.s){it.done=1;S.boost=2.4+lvl.turbo*.5+(deckK()==='rocket'?1.2:0);toast('Turbo!');snd('turbo')}}
    else if(it.pow){if(dx<1.4&&S.h<2.4&&!dead){it.done=1;scene.remove(it.m);puff(it.p,18,BLUE,4,.05,5,S.v);snd('power');
      if(it.t==='magnet'){S.mag=7+lvl.mag*2;toast('Mıknatıs')}else if(it.t==='shield'){S.sh=1+lvl.sh;toast('Kalkan')}else if(S.hp<S.mhp)quiz()}}
    else if(it.s<=S.s+.8&&!dead){const[hw,hh]=HIT[it.t];
      if(dx<hw&&S.h<hh){it.touch=1;hit(it)}
      else if(it.s<S.s-.6&&!it.near){it.near=1;if(!it.touch&&!auto&&S.air&&!S.ramp&&S.h>=hh&&dx<hw){S.pts+=40;toast('Üstünden atladın','+40')}if(!it.touch&&!auto&&S.h<hh&&dx<hw+1&&S.inv<=0){S.pts+=25;const km=floor(S.v*KMH);if(!tut&&km>=150){S.mul=min(XMAX,S.mul+(km>=200?2:1));toast('Kıl payı!','Altın x'+S.mul);const e=$('mult');e.classList.remove('up');void e.offsetWidth;e.classList.add('up')}else toast('Kıl payı!','+25');snd('near',S.mul)}}}}
  /* kalp hemen gelmez: ilk can kaybından 700-1000 m sonra tek bir tane çıkar, sonraki en erken 1,5 km ileridedir. Kaç can gittiği bunu değiştirmez */
  if(S.hp>=S.mhp)S.heartS=1e9;
  else if(mode==='play'&&S.s>S.heartS&&!items.some(i=>i.t==='heart'&&!i.done)){
    const hs=S.s+130,near=items.filter(i=>!i.done&&abs(i.s-hs)<9&&(HIT[i.t]||i.t==='ramp'));let x=null;for(const q of[0,-2.4,2.4,-1.2,1.2])if(near.every(i=>abs(i.x-q)>2)){x=q;break}
    if(x===null)S.heartS=S.s+12;else{item('heart',hs,x,1.05);S.heartN=S.s+rr(1500,1900);S.heartS=S.heartN}}
  if(!job&&nextC*CL<S.s+VIEW)job=chunkSteps(nextC++);
  if(job){let n=nextC*CL<S.s+VIEW-70?3:1;while(n--&&job)if(job.next().done)job=null} // kare başına bir adım
  if(chunks[0].s+CL<S.s-24)drop(chunks.shift());
  if(items.length&&(floor(S.s)%4===0))items=items.filter(i=>i.s>S.s-14||(i.m&&scene.remove(i.m),false));
  const z=floor(S.s/ZL);if(z!==S.zone){S.zone=z;toast(Z[z%5].n);if(mode==='play')snd('zone')}
  const sg=floor((S.s-6)/400);if(sg>S.stage){S.stage=sg;if(!tut)toast('Hızlanıyorsun',nf(sg*400)+' m')}
  if(dead){S.dead+=dt;if(S.dead>1.5)finish()}
  if(!S.air&&abs(S.vx)>4.2){place(S.s-.5,S.x,.06,v3);if(R()<.5)puff(v3,1,DUST,.5,.5,.6,S.v*.45,1);puff(v3,1,SPARK,1.2,.03,1.6,S.v*.6)}
  if(S.boost>0){place(S.s-.5,S.x+rr(-.12,.12),.12+S.h,v3);puff(v3,3,SPARK,.8,.038,.9,S.v*.55)}
  for(const q of ps)if(q.l>0){q.l-=dt;if(!q.d)q.v.y-=9*dt;else q.v.multiplyScalar(1-dt*2);q.p.addScaledVector(q.v,dt)}
  if(ac&&roll){const n=ac.currentTime,on=mute||mode!=='play'?0:1,q=min(1,S.v/70);roll.gain.setTargetAtTime(on*(S.air?0:.10+.10*q)*(['hover','legend'].includes(FXD.k)?.25:1),n,.08);rollF.frequency.setTargetAtTime(230+170*q-tunDark(S.s)*60,n,.2);airG.gain.setTargetAtTime(on*.085*q*q,n,.5);airF.frequency.setTargetAtTime(380+260*q,n,.5)}}
function pilot(){let b=1e9,bx=S.tx;for(let x=-3;x<=3;x+=.75){let c=abs(x-S.x)*.25;for(const i of items){const d=i.s-S.s;if(d<-.5||d>30||i.done)continue;const w=abs(i.x-x);if(HIT[i.t]){if(w<HIT[i.t][0]+.35)c+=260/(d+4)}else if(w<.9)c-=(i.t==='coin'?1:4)*(1-d/32)}if(c<b){b=c;bx=x}}S.tx=mix(S.tx,bx,.12)}

/* ---------- görüntü ---------- */
function draw(dt){
  place(S.s,S.x,S.h,hero.position);orient(hero,S.s);if(S.air)hero.rotation.x=mix(hero.rotation.x,(S.ramp?.22:.36)*(S.vy/8.6),.6);
  /* yatış = yana gidiş + virajın savurması; çömelince derinleşir */
  const sc=clamp((S.v-14)/28,0,1),w=S.wob*sin(time*24)*.3;at(S.s+3);
  /* yatış açısı viraj kuvvetinden: tan(açı) = yanal ivme / yerçekimi. Yolun eğimi bir kısmını karşılar, kalanı en çok 15 derece */
  const lt=S.air?clamp(S.vx*.012,-.08,.08):.26*Math.tanh((Math.atan(S.vx*.42/9.8)+Math.atan(F.k*S.v*S.v/9.8)*.45)/.30);
  S.cv=mix(S.cv,lt,1-exp(-dt*4.5));const ln=S.cv,al=abs(ln);if(al>.05)side+=(sign(ln)-side)*(1-exp(-dt*10));else if(abs(side)<.98)side=side<0?-1:1;
  /* tw: sert dönüşün gücü. Göğüs tarafına dönüşte el öne, yere iner; sırt tarafına dönüşte el yere yetişmez, alçalıp tahtanın kenarına iner */
  tw=mix(tw,S.air||mode==='crash'||abs(side)<.5?0:smooth(mix(.165,.14,S.low),.215,al),1-exp(-dt*(S.air?16:8)));ct=side>0?tw:0;rl=side<0?tw:0;tk=mix(tk,S.air?0:S.low*(1-tw),1-exp(-dt*8));
  const ml=-ln*.72,tz=-ln*.28+w;
  tilt.rotation.set(0,-clamp(S.vx*.018+ln*.20,-.16,.16),tz);
  const cr=S.air?mix(.62,1.35,gr):mix(clamp(.42+sc*.25+clamp(-F.sl,0,.35)*.9,0,.95)+S.low*.65,side>0?1.9:1.30,tw)+(S.load>0?.4:0)+S.comp*S.comp*.5;
  crouch=mix(crouch,min(cr,1.9),1-exp(-dt*(S.load>0||S.comp>.5?22:9)));arm=mix(arm,S.air?1:S.wob,1-exp(-dt*10));
  EL.tk=tk;EL.bend=.34*ct;EL.bal=mix(EL.bal==null?1:EL.bal,S.air?.35:1,1-exp(-dt*12));
  tilt.position.y=FXD.step(dt,{s:S.s,x:S.x,h:S.h,v:S.v,km:mode==='shop'?170-120*cos(time*.8):S.v*KMH,t:time,push:S.push,boost:S.boost>0,air:S.air,vis:heroOn&&mode!=='crash',on:heroOn&&mode!=='crash'&&mode!=='intro'&&dt>0});
  hold(dt,ml,tz);pose(crouch,-ln*.15,mix(arm*.95,2,gr),time);
  if(mode!=='crash'){man.rotation.z=ml;man.position.set(sin(ml)*.12,.12*(1-cos(ml)),0)}                                        // tahtanın üstünden döner
  props();carve(dt,ln);
  if(ct>.75&&!S.air&&J){const q='wrB';v3.fromArray(J[q]);man.localToWorld(v3);if(R()<.5)puff(v3,1,W3.wetness>.4?SPRAY:DUST,.6,.13,.7,S.v*.5,1);if(R()<.25+S.push*.3)puff(v3,1,SPARK,.8,.022,1.2,S.v*.6)}
  if(fly.t>0){fly.t-=dt;for(const o of fly.l){o.v.y-=14*dt;o.m.position.addScaledVector(o.v,dt);o.m.rotateX(dt*9);o.m.rotateY(dt*5);o.m.visible=fly.t>0}}
  if(mode!=='crash'){board.rotation.set(0,0,0,'YXZ');board.position.y=0;
    if(S.air){const t=S.tr,lift=.17*mix(arm*.95,2,gr);board.position.y=lift*.92;
      if(t){const d=t.d,q=min(1,t.t),e=q*q*(3-2*q),f=2*PI*e;if(!d.g&&!d.by)board.position.y=lift*.9-.14*sin(q*PI);board.rotation.set((d.fx||0)*f,(d.fy||0)*f,(d.fz||0)*f,'YXZ');tilt.rotation.y+=(d.by||0)*f}}}
  if(mode==='crash'){const t=min(S.dead,1);man.rotation.z=0;man.position.set(0,sin(min(1,t*1.5)*PI)*.8-t*.15,-t*2.4);man.rotation.x=-t*PI*1.55;board.position.z=t*-1;board.rotation.y=t*3}
  hero.visible=heroOn&&!(S.inv>0&&mode==='play'&&floor(time*14)%2);
  for(const q of wheels)q.rotation.x-=S.v*dt/.06;
  let n=0;for(const i of items){if(i.t==='coin'){if(i.done||n>=NC)continue;O3.position.copy(i.p);O3.position.y+=sin(time*4+i.s)*.06;O3.rotation.set(0,time*3+i.s*.35,0);O3.scale.setScalar(.95);O3.updateMatrix();coinM.setMatrixAt(n++,O3.matrix)}
    else if(i.pow){i.m.rotation.y=time*2;i.m.position.y=i.p.y+.12+sin(time*3)*.14}}
  coinM.count=n;coinM.instanceMatrix.needsUpdate=true;
  const lm=max(.16,1-U.night.value*.8)*(1-tunDark(S.s)*.6);
  ps.forEach((q,i)=>{const t=q.l>0?q.l/q.m:0;q.p.toArray(pp,i*3);const b=q.d?lm:1;pc[i*4]=q.k[0]*b;pc[i*4+1]=q.k[1]*b;pc[i*4+2]=q.k[2]*b;pc[i*4+3]=q.d?t*.22:min(1,t*2);pz[i]=t>0?(q.d?q.z*(1.9-t):q.z):0});
  pg.attributes.position.needsUpdate=pg.attributes.k.needsUpdate=pg.attributes.z.needsUpdate=true;
  /* kamera */
  const menu=mode==='menu',bk=menu?4.4:mix(4.9,5.8,sc);
  place(S.s-bk,S.x*.80,(menu?2.0:2.75-.35*S.low)+S.h*.45,cam.position);place(S.s+(menu?6:9),S.x*.50,(menu?.05:.75)+S.h*.35,cl);
  if(mode==='shop'){const a=.75+sin(time*.4)*.5;place(S.s+cos(a)*6.1,S.x+sin(a)*5.2,1.9,cam.position);place(S.s,S.x,-.75,cl);look=null}
  if(mode==='intro'&&cin){CINE.camera(cin.t,X1.copy(cam.position).clone(),cl.clone(),64);look=null}
  else{if(!look)look=cl.clone();look.lerp(cl,1-exp(-dt*22));
  if(shake>0&&!calm){const q=shake*shake*.3;cam.position.x+=sin(time*61)*q;cam.position.y+=cos(time*73)*q}
  cam.up.set(0,1,0);cam.lookAt(look);at(S.s+4);cam.rotateZ(clamp(-F.k*7-S.cv*.05,-.13,.13))}
  const wide=cam.aspect>1,fv=(wide?50:64)+sc*8+(S.boost>0?10:0)+S.push*7;if(mode!=='intro'&&abs(cam.fov-fv)>.05){cam.fov=mix(cam.fov,fv,1-exp(-dt*4));cam.updateProjectionMatrix()}
  {const i=floor(S.s/ZL),e=(i%5===3?i:i%5===2?i+1:-1);W3.seaY=e<0?-999:at((e+1)*ZL).y-9} // deniz, sahil boyunca sabit yükseklikte durur
  W3.speed=mix(W3.speed,S.boost>0?1:sc*.35+S.push*.45,.1);
  at(S.s);W3.vel.set(sin(F.h)*S.v,F.sl*S.v,-cos(F.h)*S.v);const sf=sin(F.h),cf=cos(F.h);place(S.s+10,0,0,v3);if(cin&&CINE.cut<6)v3.copy(CINE.focus);W3.light(S.s,time,v3,sf,cf);
  /* en yakın üç lamba gerçek ışık olur */
  const g=U.lampGlow.value,c=[];if(U.night.value>.25)for(const l of lampList)if(l.s>S.s-9&&l.s<S.s+42)c.push(l);c.sort((a,b)=>a.s-b.s);
  if(U.night.value>.25)W3.lamps.forEach((l,i)=>{const q=c[i];if(!q||g<1){l.intensity=0;return}l.position.copy(q.p);l.position.y-=.35;const d=q.s-S.s;l.intensity=1*.8*g*(1-smooth(24,42,d))*smooth(-9,-5,d)});
  place(S.s-.2,S.x,2.05+S.h,W3.head.position);place(S.s+15,S.x*.8,.2,W3.head.target.position);
  cam.updateMatrixWorld();tunnel(S.s);W3.render()}
function size(){W3.size(innerWidth,innerHeight);pts.material.uniforms.px.value=innerHeight*gl.getPixelRatio()}
addEventListener('resize',size);

/* ---------- kontroller ---------- */
let pid=null,lx=0,lastTap=-9;const pad=$('game'),P0=new Map();
pad.addEventListener('pointerdown',e=>{
  if(mode!=='play')return;const t=e.timeStamp;
  if(t-lastTap<330){lastTap=-9;trick()}                     // ikinci dokunuş
  P0.set(e.pointerId,{x:e.clientX,y:e.clientY,t,m:0,q:[[t,e.clientX,e.clientY]],arm:true,low:e.clientY,up:0});
  if(pid===null){pid=e.pointerId;lx=e.clientX}
  try{pad.setPointerCapture(e.pointerId)}catch(_){}});
pad.addEventListener('pointermove',e=>{
  const o=P0.get(e.pointerId);if(!o||mode!=='play')return;const k=min(innerWidth,520)/390;
  o.m=max(o.m,hypot(e.clientX-o.x,e.clientY-o.y));o.q.push([e.timeStamp,e.clientX,e.clientY]);while(o.q.length>1&&e.timeStamp-o.q[0][0]>170)o.q.shift();
  const y=e.clientY,dy=o.q[0][2]-y,dx=abs(e.clientX-o.q[0][1]);
  if(!o.arm&&y>o.low+10*k)o.arm=true;o.low=o.arm?y:min(o.low,y);                        // aynı kaydırma ikinci kez zıplatmaz
  /* yeni dokunuşta kısa bir kaydırma yeter; parmak basılıyken (hızlanma, yön verme) yalnızca uzun, hızlı ve dik kaydırma zıplatır */
  const held=S.down||e.timeStamp-o.t>300,age=e.timeStamp-o.q[0][0];
  if(o.arm&&(held?dy>88*k&&dy>dx*2&&dy>age*.5:dy>46*k&&dy>dx*1.3)){o.arm=false;o.low=y;o.up=e.timeStamp;o.q=[[e.timeStamp,e.clientX,y]];S.down=false;jump()}
  if(e.pointerId!==pid)return;const d=e.clientX-lx;lx=e.clientX;S.tx=clamp(S.tx+d*2*LIM/(min(innerWidth,520)*.52),-LIM,LIM)});
const up=e=>{const o=P0.get(e.pointerId);if(o&&e.type==='pointerup'&&o.m<14&&e.timeStamp-o.t<240)lastTap=o.t+0>lastTap?e.timeStamp:lastTap;P0.delete(e.pointerId);if(e.pointerId===pid){pid=null;S.down=false}};pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up);
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(!e.target.closest('.list'))e.preventDefault()},{passive:false});
const keys={};
addEventListener('keydown',e=>{keys[e.key]=1;if(mode==='play'&&!e.repeat){if(e.key==='ArrowUp'||e.key==='w')jump();if(e.key==='ArrowDown'||e.key==='s')S.down=true;if(e.key===' '){e.preventDefault();trick()}}if(e.key==='Escape'||e.key==='p'){if(mode==='play')pause();else if(mode==='pause')resume()}});
addEventListener('keyup',e=>{keys[e.key]=0;if(e.key==='ArrowDown'||e.key==='s')S.down=false});
const show=m=>{mode=m;$('tut').hidden=!tut||m!=='play';$('hud').classList.toggle('teach',!!tut);$('ready').hidden=m!=='ready';$('hud').hidden=m==='menu'||m==='shop'||m==='intro'||m==='ready';$('intro').hidden=m!=='intro';$('menu').hidden=m!=='menu';$('shop').hidden=m!=='shop';wallet();$('paused').hidden=m!=='pause';$('over').hidden=m!=='over';$('pauseB').hidden=m!=='play';$('quiz').hidden=m!=='quiz'};
/* oyuna her girişte ilk başlatmada film, sonra öğretici ya da oyun; aynı girişte bir daha film yok */
function play(teach=false){audio();if(wait){teachNext=teachNext||teach;return}teachNext=teach;if(!filmed&&!calm)watch();else begin(false,teach)}
/* moladan çıkış: toplanan altın kaybolmaz */
function keep(){if(mode==='over')return;if(!tut&&S.coins){bank+=S.coins;store('coins',bank)}if(!tut)best=max(best,floor(S.s-6+S.pts)),store('best',best);S.coins=0}
const hush=()=>{for(const g of[roll,airG,rainG,windG])if(g){g.gain.cancelScheduledValues(0);g.gain.value=0}};
function pause(){S.down=false;show('pause');hush()}
/* ---------- can sorusu: kalbe değince oyun durur, 30 saniyede kelime bulunur ---------- */
const QT=30;let qz=null;
function quiz(){
  S.down=false;pid=null;P0.clear();lastTap=-9;
  let seen=store('qseen')||[];if(seen.length>QUIZ.length-15)seen=seen.slice(-20);
  let i;do i=floor(R()*QUIZ.length);while(seen.includes(i));store('qseen',[...seen,i]);
  const c=[...QUIZ[i].c],t=[...c],extra=[...'AEİIKLMNRSTUOÜYDBZŞÇ'].filter(x=>!c.includes(x));
  while(t.length<max(8,c.length+2))t.push(extra.splice(floor(R()*extra.length),1)[0]);          // yanıltmaca harfler
  for(let k=t.length-1;k>0;k--){const j=floor(R()*(k+1));[t[k],t[j]]=[t[j],t[k]]}
  qz={c,t,put:c.map(()=>-1),ok:c.map(()=>false),busy:false,left:QT,last:performance.now(),end:false,sec:QT};
  $('qQ').textContent=QUIZ[i].s;$('qM').textContent='Harflere dokunarak kelimeyi bul';$('qSheet').hidden=false;$('qGo').hidden=true;$('qSheet').className='sheet';
  show('quiz');hush();qDraw();beep(520,780,.2,.12);clearInterval(qz.iv);qz.iv=setInterval(qTick,100)}
function qDraw(){
  $('qS').innerHTML=qz.put.map((k,i)=>`<button data-i="${i}" class="${k<0?'':qz.ok[i]?'f g':'f'}" aria-label="${k<0?'Boş kutu':qz.t[k]+', geri al'}">${k<0?'':qz.t[k]}</button>`).join('');
  $('qS').style.gridTemplateColumns=`repeat(${qz.c.length},minmax(0,46px))`;
  $('qL').innerHTML=qz.t.map((h,k)=>`<button data-k="${k}" ${qz.put.includes(k)?'disabled':''}>${h}</button>`).join('')}
function qTick(){
  const n=performance.now(),dt=min(.25,(n-qz.last)/1000);qz.last=n;if(qz.end||document.hidden)return;
  qz.left-=dt;const s=max(0,Math.ceil(qz.left));$('qB').style.transform=`scaleX(${max(0,qz.left/QT)})`;
  if(s!==qz.sec){qz.sec=s;if(s<=5&&s>0)beep(880,880,.07,.10);if(s===12)$('qM').textContent='İpucu: ilk harf '+qz.c[0]}
  $('qT').textContent=s;$('quiz').classList.toggle('hot',s<=10);
  if(qz.left<=0)qEnd(false)}
function qPut(k){
  if(!qz||qz.end||qz.busy||qz.put.includes(k))return;const i=qz.put.indexOf(-1);if(i<0)return;qz.put[i]=k;beep(500+i*50,520+i*50,.07,.08);qDraw();
  if(qz.put.includes(-1))return;
  if(qz.put.every((k,i)=>qz.t[k]===qz.c[i]))return qEnd(true);
  /* yanlışsa kelime silinmez: yerinde olan harfler yeşil kalır, yanlış olanlar kırmızı görünüp geri döner */
  const q=qz;q.busy=true;q.ok=q.put.map((k,i)=>q.t[k]===q.c[i]);qDraw();$('qS').classList.add('bad');$('qM').textContent='Yeşiller doğru, kırmızıları düzelt';snd('bad');buzz(40);
  setTimeout(()=>{$('qS').classList.remove('bad');q.busy=false;if(q!==qz||q.end)return;q.put=q.put.map((k,i)=>q.ok[i]?k:-1);qDraw()},700)}
function qBack(i){if(qz&&!qz.end&&!qz.busy&&qz.put[i]>=0&&!qz.ok[i]){qz.put[i]=-1;beep(420,340,.07,.07);qDraw()}}
const qDel=()=>{if(!qz)return;for(let i=qz.c.length-1;i>=0;i--)if(qz.put[i]>=0&&!qz.ok[i])return qBack(i)}; // son yazılan harfi sil
function qEnd(ok){
  const q=qz;q.end=true;clearInterval(q.iv);
  if(ok){S.hp=min(S.mhp,S.hp+1);hud(true);$('qM').textContent='Doğru! +1 can';$('qSheet').className='sheet ok';snd('good')}
  else{$('qM').textContent=q.left>0?'Cevap: '+q.c.join(''):'Süre bitti. Cevap: '+q.c.join('');$('qSheet').className='sheet no';snd('bad')}
  /* sonucu göster, 3-2-1 sayıp oyunu sürdür */
  setTimeout(()=>{if(mode!=='quiz')return;$('qSheet').hidden=true;$('quiz').classList.remove('hot');const g=$('qGo');g.hidden=false;let n=3;
    const f=()=>{if(mode!=='quiz')return;if(document.hidden)return void setTimeout(f,400);if(n<1){qz=null;last=0;
      for(const i of items)if((HIT[i.t]||i.t==='ramp')&&!i.done&&i.s>S.s-3&&i.s<S.s+max(55,S.v*2.6)){i.done=1;scene.remove(i.m)} // devam ederken önü boş olsun
      S.inv=1.5;show('play');hud(true);if(ok){toast('+1 can',S.hp+' canın var');$('hearts').classList.remove('up');void $('hearts').offsetWidth;$('hearts').classList.add('up')}return}g.textContent=n--;g.classList.remove('on');void g.offsetWidth;g.classList.add('on');beep(600,600,.08,.1);setTimeout(f,620)};f()},ok?1100:2200)}
$('qL').addEventListener('click',e=>{const b=e.target.closest('button');if(b)qPut(+b.dataset.k)});
$('qS').addEventListener('click',e=>{const b=e.target.closest('button');if(b)qBack(+b.dataset.i)});
$('qDel').onclick=qDel;
$('qSkip').onclick=()=>{if(qz&&!qz.end)qEnd(false)};
addEventListener('keydown',e=>{if(mode!=='quiz'||!qz||qz.end)return;if(e.key==='Backspace')qDel();else if(e.key.length===1){const h=e.key.toLocaleUpperCase('tr'),k=qz.t.findIndex((x,j)=>x===h&&!qz.put.includes(j));if(k>=0)qPut(k)}});
function resume(){audio();pid=null;last=0;show('play')}
const wallet=()=>document.querySelectorAll('.bank').forEach(e=>e.textContent=nf(bank));
function finish(){
  const p=floor(S.s-6+S.pts),nb=p>best;bank+=S.coins;store('coins',bank);if(nb){best=p;store('best',best)}
  $('overT').textContent=nb?'Yeni rekor!':'Düştün!';$('big').textContent=nf(p);$('rec').textContent=nb?'Şimdiye kadarki en iyi kayışın.':'Rekorun '+nf(best);
  $('oM').textContent=nf(S.s-6)+' m';$('oC').textContent=nf(S.coins);$('oT').textContent=nf(S.tricks);
  show('over')}
/* ---------- dükkân ---------- */
const COIN='<svg width="18" height="18" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#d98e0b"/><circle cx="12" cy="11" r="9.500" fill="#ffc52e"/><path d="M12 5l1.800 3.900 4.200.5-3.100 2.900.8 4.200L12 14.400l-3.700 2.100.8-4.200L6 9.400l4.200-.5z" fill="#fff0b8"/></svg>',price=n=>`<span class="pr">${COIN}${nf(n)}</span>`;
let tab='deck',msg='';
const X2={water:'<path d="M3 46q-5 7 0 7t0-7M21 46q5 7 0 7t0-7" fill="#2fa3b8"/>',sun:'<path d="M8 50v9M12 50v12M16 50v9" stroke="#ffb01f" stroke-width="3"/>',neon:'<rect x="1" y="-2" width="22" height="58" rx="11" fill="none" stroke="#c93bff" stroke-width="2.500"/>',leaf:'<path d="M0 50q6-6 9 2-6 4-9-2zM15 55q6-6 9 2-6 4-9-2z" fill="#6f9a35"/>',spark:'<path d="M2 48l-4 8M8 52l-2 8M16 52l2 8M22 48l4 8" stroke="#ff6a1f" stroke-width="2.500"/>',ice:'<path d="M4 44l-7 11 10-5zM20 44l7 11-10-5zM12 48l-4 12h8z" fill="#8fd8ff" stroke="#15323a"/>',rainbow:'<path d="M6 50v11" stroke="#ff2b2b" stroke-width="3"/><path d="M9 50v11" stroke="#ff9a1f" stroke-width="3"/><path d="M12 50v11" stroke="#ffe13a" stroke-width="3"/><path d="M15 50v11" stroke="#35b84a" stroke-width="3"/><path d="M18 50v11" stroke="#2f7bff" stroke-width="3"/>',bolt:'<path d="M-6 10l6 10-4 1 6 12M30 10l-6 10 4 1-6 12" fill="none" stroke="#2fa8ff" stroke-width="2.500"/>',wing:'<path d="M4 20q-14-8-18 2 4 0 5 4 3 0 4 4 5 0 9 0zM20 20q14-8 18 2-4 0-5 4-3 0-4 4-5 0-9 0z" fill="#fff" stroke="#15323a" stroke-width="1.500"/>',rocket:'<path d="M-3 47q-4 8 0 13 4-5 0-13zM27 47q-4 8 0 13 4-5 0-13z" fill="#ff7a1f"/><path d="M-7 24q4-8 8 0v22h-8zM23 24q4-8 8 0v22h-8z" fill="#e9e4d8" stroke="#15323a" stroke-width="1.500"/>',hover:'<ellipse cx="12" cy="13" rx="15" ry="6" fill="#7fe9ff"/><ellipse cx="12" cy="41" rx="15" ry="6" fill="#7fe9ff"/>',
 bubble:'<g fill="#dff4ff" stroke="#5fb4e0" stroke-width="1.500"><circle cx="-6" cy="44" r="5"/><circle cx="29" cy="50" r="6"/><circle cx="-9" cy="28" r="3"/><circle cx="31" cy="33" r="3.500"/></g>',shark:'<path d="M4 22L-10 36l14-3zM20 22l14 14-14-3zM12 48l-9 12 9-4 9 4z" fill="#5f7f96" stroke="#15323a" stroke-width="1.500"/>',beat:'<g fill="#35e08a"><path d="M-10 18h9v4h-9zM-6 26h5v4h-5zM-12 34h11v4h-11zM25 18h6v4h-6zM25 26h11v4H25zM25 34h7v4h-7z"/></g>',ghost:'<path d="M-13 46v-10a6 6 0 0 1 12 0v10l-3-2-3 2-3-2zM25 52V42a6 6 0 0 1 12 0v10l-3-2-3 2-3-2z" fill="#c9f5e6" stroke="#15323a" stroke-width="1.500"/>',lava:'<path d="M3 12l-6 5 3 6-5 6 4 7-3 6 7 4zM21 12l6 5-3 6 5 6-4 7 3 6-7 4z" fill="#ff6a1f" stroke="#3a2a26" stroke-width="2"/>',fan:'<circle cx="12" cy="50" r="11" fill="#fff6e6" stroke="#e8792a" stroke-width="3"/><path d="M12 50l-7-4M12 50l7-4M12 50v8" stroke="#15323a" stroke-width="3"/>',comet:'<path d="M5 48q7 16 14 0z" fill="#7fb0ff"/><path d="M-7 20l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1zM31 32l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z" fill="#ffd75e"/>',dragon:'<path d="M4 18L-14 14l3 8-4 6 8 0 3 7 8-3zM20 18l18-4-3 8 4 6-8 0-3 7-8-3z" fill="#c9592f" stroke="#15323a" stroke-width="1.500"/>',galaxy:'<ellipse cx="12" cy="28" rx="26" ry="9" fill="none" stroke="#a56bff" stroke-width="2"/><circle cx="-11" cy="33" r="5" fill="#e0874a"/><circle cx="34" cy="24" r="4" fill="#5b9be0"/>',legend:'<ellipse cx="12" cy="27" rx="26" ry="11" fill="none" stroke="#f0b93a" stroke-width="3"/><ellipse cx="12" cy="27" rx="16" ry="27" fill="none" stroke="#f0b93a" stroke-width="2"/>'};
const board2=d=>`<svg width="58" height="62" viewBox="-17 -3 58 65">${X2[d.k]||''}${d.k==='hover'||d.k==='legend'?'':`<g fill="${d.b}" stroke="#15323a" stroke-width="1.500"><rect x="1" y="10" width="22" height="6" rx="3"/><rect x="1" y="38" width="22" height="6" rx="3"/></g>`}<rect x="4" y="1" width="16" height="52" rx="8" fill="${d.a}" stroke="#15323a" stroke-width="2"/><path d="M8 30l8-8M8 36l8-8" stroke="${d.b}" stroke-width="3"/></svg>`,
 cloth=w=>`<svg width="46" height="50" viewBox="0 0 46 50" stroke="#15323a" stroke-width="1.800" stroke-linejoin="round"><path d="M15 32h16l2 16h-8l-2-10-2 10h-8z" fill="${w.p}"/><path d="M15 15l-9 6 3 11 5-2v5h18v-5l5 2 3-11-9-6q-8 5-16 0z" fill="${w.h}"/><path d="M14 11a9 9 0 0 1 18 0z" fill="${w.k}"/></svg>`;
function shop(){
  for(const b of document.querySelectorAll('#tabs button'))b.setAttribute('aria-pressed',b.dataset.t===tab);wallet();$('shopM').textContent=msg;
  const L=$('list');L.className='list '+(tab==='pow'?'pw':'gr');
  if(tab==='pow')L.innerHTML=POW.map((p,i)=>{const l=lvl[p.id],m=l>=p.c.length;return`<div><div><b>${p.n}</b><span>${p.t(l)}${m?'':' → '+p.t(l+1)}</span><i>${p.c.map((_,k)=>`<u class="${k<l?'f':''}"></u>`).join('')}</i></div>${m?'<em>En üst</em>':`<button data-i="${i}" class="${bank<p.c[l]?'no':''}">${price(p.c[l])}</button>`}</div>`}).join('');
  else{const D=tab==='deck'?DECK:WEAR,O=tab==='deck'?own:ownW,c=tab==='deck'?cur:wear;L.innerHTML=D.map((d,i)=>`<button data-i="${i}" aria-pressed="${i===c}" class="${!O.includes(i)&&bank<d.c?'no':''}">${tab==='deck'?board2(d):cloth(d)}<b>${d.n}</b>${O.includes(i)?`<span>${i===c?'Kullanılıyor':'Seç'}</span>`:price(d.c)}${d.e?`<small>${d.e}</small>`:''}${d.lv?`<i class="lv" role="img" aria-label="Güç ${d.lv}/5">${[1,2,3,4,5].map(x=>`<u class="${x<=d.lv?'f':''}"></u>`).join('')}</i>`:''}</button>`).join('')}}
const lack=(c,n)=>{msg=(n?n+' deneniyor, ':'')+nf(c-bank)+' altın daha gerekiyor';beep(200,140,.15,.1);shop()};
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;msg='';shop();$('list').scrollTop=0}});
$('list').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;msg='';audio();
  if(tab==='pow'){const p=POW[i],l=lvl[p.id],c=p.c[l];if(bank<c)return lack(c);ask(p.n+' güçlendirmesi',p.t(l)+' yerine '+p.t(l+1),c,()=>{lvl[p.id]++;store('lvl',lvl);msg=p.n+' güçlendi'})}
  else{const D=tab==='deck'?DECK:WEAR,O=tab==='deck'?own:ownW,use=()=>{if(tab==='deck'){cur=i;store('deck',cur);store('own',own)}else{wear=i;store('wear',wear);store('ownW',ownW)}paint()};
    if(tab==='deck'){paint(i,wear);trick(i)}
    if(O.includes(i)){use();return shop()}
    if(bank<D[i].c){if(tab==='deck')paint(i,wear);else paint(cur,i);return lack(D[i].c,D[i].n)}
    paint(tab==='deck'?i:cur,tab==='wear'?i:wear);
    ask(D[i].n+(tab==='deck'?' kaykay':' takım'),tab==='deck'?D[i].e+'. Numaraları: '+D[i].t.map(x=>x.n).join(', '):'Üstünde nasıl durduğuna bak',D[i].c,()=>{O.push(i);use();msg=D[i].n+' senin oldu'})}});
/* satın almadan önce sor */
let yes=null;
function ask(t,d,c,f){$('askT').textContent=t;$('askD').textContent=d;$('askC').innerHTML=price(c);$('askL').textContent='Alırsan '+nf(bank-c)+' altının kalır';yes=()=>{bank-=c;f();store('coins',bank);beep(660,1320,.2,.1);beep(880,1760,.25,.08,'triangle',.1)};$('shopIn').hidden=true;$('ask').hidden=false;$('yesB').focus({preventScroll:true})}
const unask=()=>{yes=null;$('ask').hidden=true;$('shopIn').hidden=false;paint();shop()};
$('noB').onclick=unask;$('yesB').onclick=()=>{if(yes)yes();unask()};
const openShop=()=>{msg='';paint();yes=null;$('ask').hidden=true;$('shopIn').hidden=false;mode='shop';reset(60);show('shop');shop()};
$('shopB').onclick=$('menuB').onclick=openShop;$('backB').onclick=()=>{paint();mode='menu';reset();show('menu')};$('shopGo').onclick=()=>{paint();play()};
const ml=()=>$('muteB').textContent=mute?'Sesi aç':'Sesi kapat';ml();
$('muteB').onclick=()=>{mute=!mute;store('mute',mute);ml()};
/* görüntü kalitesi: otomatik düşer, elle de seçilir */
const man_=store('low2');let low=man_==null?0:man_,scale=1;
const caps=[2,1.4,1];
function fit(){gl.setPixelRatio(min(devicePixelRatio||1,caps[low])*scale);size()}
function quality(q){low=q;scale=1;W3.direct=q>1;W3.bloom=q<2;W3.samples(q?2:4);const m=[2048,1024,768][q],sh=W3.sun.shadow;if(sh.mapSize.x!==m){sh.mapSize.set(m,m);if(sh.map){sh.map.dispose();sh.map=null}}
  for(const o of W3.inst.tuft)o.visible=q<2;fit();$('qualB').textContent='Görüntü: '+['yüksek','orta','hızlı'][q]}
$('qualB').onclick=()=>{quality((low+1)%3);store('low2',low);W3.warm();W3.render()};
/* bir karenin gerçekte kaç ms sürdüğünü ölçer */
function cost(){const c=gl.getContext(),px=new Uint8Array(4),go=()=>{W3.render();c.readPixels(0,0,1,1,c.RGBA,c.UNSIGNED_BYTE,px)};go();const t=performance.now();for(let i=0;i<5;i++)go();return(performance.now()-t)/5}
$('startB').onclick=()=>play();$('againB').onclick=()=>play();$('teachB').onclick=()=>play(true);$('againP').onclick=()=>{const t=!!tut;keep();audio();begin(false,t)};$('homeP').onclick=()=>{keep();tut=null;pid=null;P0.clear();mode='menu';reset();show('menu');hush()};$('readyB').onclick=()=>begin(false);$('tutS').onclick=()=>{tutSeen=1;store('tut',1);begin(false)};$('intro').addEventListener('pointerdown',()=>{if(cin&&cin.t>.35)cinEnd()});$('resumeB').onclick=resume;
/* telefonun geri tuşu; menüdeyse 'exit' döner, uygulama kapanır */
window.kaykayBack=()=>{if(mode==='menu')return'exit';if(mode==='play')pause();else if(mode==='pause')resume();else if(mode==='intro')cinEnd();else if(mode==='shop')$($('ask').hidden?'backB':'noB').click();else if(mode==='over')$('homeP').click();else if(mode==='ready')$('readyB').click();return mode};$('pauseB').onclick=pause;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});

/* ---------- döngü ---------- */
let last=0,slow=.016,frames=0,stop=false,before=9,tries=0,capped=false;
function loop(t){
  if(stop)return;requestAnimationFrame(loop);
  const raw=last?(t-last)/1000:.016,dt=min(raw,.045);last=t;
  if(mode==='pause'||mode==='over'||mode==='quiz'||mode==='ready')return;
  if(raw<.3){slow=mix(slow,raw,.05);if(++frames>75&&!capped){ // akıcılık düşerse önce çözünürlük, sonra kalite iner
    if(slow>.0205&&slow>before*.94&&tries>1){capped=true;scale=min(1,scale+.24);fit()}                 // telefon kendi hızını sınırlıyorsa boşuna düşürme
    else if(slow>.0205){tries=slow>before*.94?tries+1:0;before=slow;if(scale>.7){scale-=.12;fit()}else if(low<2){quality(low+1);W3.warm()}else capped=true;frames=0}
    else{before=9;tries=0;if(slow<.0172&&scale<1&&frames>600){scale=min(1,scale+.06);fit();frames=0}}}}
  const kx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);if(kx&&mode==='play'){S.tx=clamp(S.tx+kx*dt*11,-LIM,LIM)}
  frame(dt)}
function frame(dt){if(tut&&mode==='play'){dt*=tutTick(dt);if(mode!=='play')return}step(dt);draw(dt);if(mode==='play'||mode==='crash')hud()}
paint();reset();quality(low);step(.016);draw(.016);W3.warm();
if(man_==null){const c=cost();if(c>40){quality(2);W3.warm()}else if(c>13){quality(1);W3.warm();if(cost()>17){quality(2);W3.warm()}}}
show('menu');if(!calm)loadCine();
$('startB').disabled=false;$('startB').textContent='Kaymaya başla';
window.kaykay={cineReady,audio,snd,DECK,cam,wearDeck(i){cur=i;paint()},get filmed(){return filmed},frame,get tut(){return tut},get CINE(){return CINE},get cin(){return cin},hit,quiz,get qz(){return qz},item,denge(){const m=RIG.com(J),p=new T.Vector3(...m);man.updateWorldMatrix(true,false);man.localToWorld(p);hero.updateWorldMatrix(true,false);hero.worldToLocal(p);return{yana_cm:+(p.x*100).toFixed(1),yukseklik_cm:+(p.y*100).toFixed(1),govdeAcisi:+(Math.atan2(p.x,p.y-.1)*57.3).toFixed(1),onArka_cm:+(p.z*100).toFixed(1)}},get tw(){return tw},heroPos:()=>hero.position.clone(),hand(){const o=[];for(const q of['wrB','wrF']){v3.fromArray(J[q]);man.updateWorldMatrix(true,false);man.localToWorld(v3);const p=v3.clone();place(S.s,S.x,0,v3);at(S.s);const n=V(-F.b*cos(F.h),1,-F.b*sin(F.h));o.push(+(p.sub(v3).dot(n)).toFixed(2))}return o},quality,cost,get low(){return low},get ct(){return ct},bones,at,shop:openShop,jump,trick,setWx,WX,set bank(v){bank=v},get bank(){return bank},lvl,vel,wearIt(i){wear=i;paint()},halt(){stop=true},step,draw,hud,pilot,reset,show,get S(){return S},get mode(){return mode},gl,W3,items:()=>items};
requestAnimationFrame(loop)}
