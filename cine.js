/* Açılış sineması: şehir çöplüğünde grafiti, güvenlikten kaçış, yokuşa çıkış.
   Oyuncuların hareketleri moves.js içindeki gerçek insan kayıtlarından gelir; burada yalnızca sıralanır, birbirine geçirilir ve yere oturtulur. */
function makeCine(W3,g){
const {scene,cam,mats}=W3,HS=1.27,T_={s2:2.8,s3:5.6,s4:8.0,s5:9.5,s6:12.5,s7:14.7,end:17.9};
const R3=RIG,nor=a=>{const l=hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const M=()=>new T.Matrix4(),Qn=()=>new T.Quaternion(),qx=Qn(),v1=V(),v2=V(),v3=V(),Y=V(0,1,0),qa=Qn(),qb=Qn(),ma=M();
/* bir kemiğin ekseni (y) ve yan yönü (r) verilince dönüşü */
const basis=(y,r,q=Qn())=>{const Y_=y.clone().normalize(),Z=V().crossVectors(r,Y_).normalize(),X=V().crossVectors(Y_,Z);return q.setFromRotationMatrix(ma.makeBasis(X,Y_,Z))};
const A3=a=>V(a[0],a[1],a[2]);
/* çömelme iskeletinin (rig.js) duruşunu aynı 13 kemiğe çevir */
function rigPose(J){
  const pos=[],qt=[],f=(a,b,r)=>{const p=A3(a);pos.push(p);qt.push(basis(A3(b).sub(p),r))},up=a=>[a[0],a[1]+1,a[2]];
  f(J.hip,J.neck,A3(J.hface));f(J.hip,J.neck,A3(J.face));f(J.head,up(J.head),A3(J.look));
  for(const q of['F','B']){const b=A3(J['kn'+q]).sub(A3(J['h'+q]).add(A3(J['an'+q])).multiplyScalar(.5));f(J['h'+q],J['kn'+q],b);f(J['kn'+q],J['an'+q],b);f(J['an'+q],up(J['an'+q]),A3(J['ft'+q]))}
  for(const q of['F','B']){const b=A3(J['s'+q]).add(A3(J['wr'+q])).multiplyScalar(.5).sub(A3(J['el'+q]));f(J['s'+q],J['el'+q],b);f(J['el'+q],J['wr'+q],b)}
  return{pos,qt}}
const one=V(1,1,1),INV=(()=>{const r=rigPose(R3.solve(R3.REST));return r.pos.map((p,i)=>M().compose(p,r.qt[i],one).invert())})();

/* ---------- hareket kayıtları ---------- */
const CL={};for(const k in MOVES){const m=MOVES[k],p=unb(m.p,Int16Array),q=unb(m.q,Int16Array);CL[k]={n:m.n,loop:m.l,v:m.v*HS,dur:(m.l?m.n:m.n-1)/30,p:Float32Array.from(p,x=>x/4000),q:Float32Array.from(q,x=>x/32000)}}
/* t anındaki duruş; free: ilerleme çıkarılmış (yürüten kod kendisi taşır) */
function sample(name,t,free=true){
  const c=CL[name];let f=t*30;if(c.loop)f=((f%c.n)+c.n)%c.n;else f=clamp(f,0,c.n-1.001);const i=floor(f),u=f-i,j=c.loop?(i+1)%c.n:min(i+1,c.n-1),P=k=>mix(c.p[i*9+k],c.p[j*9+k],u),qt=[],pos=[];
  for(let k=0;k<13;k++){qa.fromArray(c.q,(i*13+k)*4).normalize();qb.fromArray(c.q,(j*13+k)*4).normalize();qt.push(Qn().slerpQuaternions(qa,qb,u))}
  const hip=V(free&&!c.loop?0:P(0),P(1),free&&!c.loop?0:P(2));return{hip,sF:V(P(3),P(4),P(5)),sB:V(P(6),P(7),P(8)),qt,pos}}
const shift=(name,t0,t1)=>{const c=CL[name],g_=t=>{const f=clamp(t*30,0,c.n-1.001),i=floor(f),u=f-i;return[mix(c.p[i*9],c.p[i*9+9],u),mix(c.p[i*9+2],c.p[i*9+11],u)]},a=g_(t0),b=g_(t1);return[(b[0]-a[0])*HS,(b[1]-a[1])*HS]};
/* kemik uzunluklarıyla duruşu kur */
function build(s){
  const o=(b,x,y,z)=>V(x,y,z).applyQuaternion(s.qt[b]),p=s.pos;p.length=0;const h=s.hip,nk=h.clone().add(o(1,0,.5,0));
  p[0]=h;p[1]=h;p[2]=nk.clone().add(o(1,.017,.171,0));
  for(const[a,z]of[[3,-.09],[6,.09]]){p[a]=h.clone().add(o(0,0,-.03,z));p[a+1]=p[a].clone().add(o(a,0,.41,0));p[a+2]=p[a+1].clone().add(o(a+1,0,.40,0))}
  for(const[a,k]of[[9,'sF'],[11,'sB']]){p[a]=nk.clone().add(s[k].clone().applyQuaternion(s.qt[1]));p[a+1]=p[a].clone().add(o(a,0,.27,0))}
  return s}
/* eli bir noktaya götür (tahta taşımak gibi), geri kalan beden kayıttaki gibi kalır */
function reach(s,side,tg,pole,w){
  if(w<=0)return s;const a=side==='F'?9:11,sh=s.pos[a],wr=s.pos[a+1].clone().add(V(0,.25,0).applyQuaternion(s.qt[a+1])),t=wr.lerp(tg,w),r=R3.ik(sh.toArray(),t.toArray(),.27,.25,pole),el=A3(r[0]),en=A3(r[1]),b=sh.clone().add(en).multiplyScalar(.5).sub(el);
  s.qt[a].slerp(basis(el.clone().sub(sh),b),smooth(0,.5,w));s.pos[a+1]=sh.clone().add(V(0,.27,0).applyQuaternion(s.qt[a]));s.qt[a+1].slerp(basis(en.clone().sub(s.pos[a+1]),b),smooth(0,.5,w));return s}

class Actor{
  constructor(o){
    this.g=new T.Group();this.g.scale.setScalar(HS);scene.add(this.g);this.b=[];for(let i=0;i<13;i++){const b=new T.Bone();b.matrixAutoUpdate=false;this.b.push(b);this.g.add(b)}
    const sk=new T.Skeleton(this.b,INV);for(const n of o.m){const geo=modelGeo(MODELS[n]).clone(),pt=MODELS[n].pt,c=geo.attributes.color.array;(o.tint[n]||[]).forEach((h,i)=>{if(!h)return;const k=C(h);for(let j=(i?pt[i-1]:0)*3;j<pt[i]*3;j++)c[j]*=[k.r,k.g,k.b][j%3]});
      const m=new T.SkinnedMesh(geo,o.mat);m.bind(sk,new T.Matrix4());m.frustumCulled=false;m.castShadow=m.receiveShadow=true;this.g.add(m)}
    this.reset()}
  reset(){this.cur=null;this.st=null;this.fd=0;this.clip='';this.ct=0;this.lw=0;this.lv=0;this.ld=null;this.rx=this.ry=this.rz=this.yaw=0;this.ph=0}
  root(x,y,z,yaw){this.rx=x;this.ry=y;this.rz=z;this.yaw=yaw}
  fade(d){this.st=this.cur&&this.cur.map(a=>[a[0].clone(),a[1].clone()]);this.fd=this.fl=d}
  /* başka kayda geç: eski duruştan yenisine yumuşak karışım */
  to(name,t=0,d=.3){if(this.clip!==name){this.clip=name;this.ct=t;this.fade(d)}return this}
  play(dt,o={}){ // o.look: bakılacak dünya noktası
    this.ct+=dt*(o.rate===undefined?1:o.rate);const s=sample(this.clip,this.ct);
    /* bakış: önce göz ve baş, ardından göğüs döner */
    const w=o.look?1:0;this.lv+=((w-this.lw)*60-this.lv*13)*dt;this.lw=clamp(this.lw+this.lv*dt,0,1.05);
    if(o.look){const d=V(o.look[0]-this.rx,0,o.look[2]-this.rz).applyAxisAngle(Y,-this.yaw),a=Math.atan2(-d.z,d.x),e=Math.atan2(o.look[1]-1.65*1.05,hypot(d.x,d.z));if(!this.ld)this.ld=[a,e];else{this.ld[0]+=Math.atan2(sin(a-this.ld[0]),cos(a-this.ld[0]))*(1-exp(-dt*9));this.ld[1]+=(e-this.ld[1])*(1-exp(-dt*9))}}
    if(this.lw>.01&&this.ld){const f=V(1,0,0).applyQuaternion(s.qt[1]),cy=Math.atan2(-f.z,f.x);let r=Math.atan2(sin(this.ld[0]-cy),cos(this.ld[0]-cy));const tw=clamp(r*.42,-.65,.65)*smooth(.25,1,this.lw);qa.setFromAxisAngle(Y,tw);for(const k of[1,2,9,10,11,12])s.qt[k].premultiply(qa);r=clamp(r-tw,-1.15,1.15);
      const y=cy+tw+r,e=clamp(this.ld[1],-.5,.35);s.qt[2].slerp(basis(V(-cos(y)*sin(e),cos(e),sin(y)*sin(e)),V(cos(y)*cos(e),sin(e),-sin(y)*cos(e))),smooth(0,.9,this.lw)*.92)}
    build(s);if(o.arm)reach(s,o.arm.s,A3(o.arm.p),o.arm.pole,o.arm.w);this.set(s.pos,s.qt,0,dt)}
  set(pos,qt,pitch=0,dt=0){
    const r=Qn().setFromEuler(new T.Euler(pitch,this.yaw,0,'YXZ')),o=V(this.rx/HS,this.ry/HS,this.rz/HS),now=pos.map((p,i)=>[p.clone().applyQuaternion(r).add(o),qt[i].clone().premultiply(r)]);
    if(this.fd>0&&this.st){this.fd-=dt;const t=max(0,this.fd/this.fl),w=t*t*t*(t*(6*t-15)+10);now.forEach((a,i)=>{a[0].lerp(this.st[i][0],w);a[1].slerp(this.st[i][1],w)})}
    now.forEach((a,i)=>this.b[i].matrix.compose(a[0],a[1],one));this.cur=now}
  show(v){this.g.visible=v}
}

/* ---------- çöplük ---------- */
const yard=new T.Group();yard.visible=false;scene.add(yard);
const act=rmMat({side:T.DoubleSide});W3.extra.push(act);
const rmMesh=(geo,col,r=.9,m=0,mat=mats.solid2)=>{const n=geo.attributes.position.count,c=C(col),a=new Float32Array(n*3),b=new Float32Array(n*3);for(let i=0;i<n;i++){a.set([c.r,c.g,c.b],i*3);b.set([r,m,0],i*3)}geo.setAttribute('color',new T.BufferAttribute(a,3));geo.setAttribute('rm',new T.BufferAttribute(b,3));const o=new T.Mesh(geo,mat);o.receiveShadow=true;o.castShadow=true;yard.add(o);return o};
const bx=(x,y,z,w,h,d,c,r,m)=>rmMesh(new T.BoxGeometry(w,h,d).translate(x,y,z),c,r,m);
{const o=rmMesh(new T.PlaneGeometry(120,58,1,1).rotateX(-PI/2).translate(0,-.03,29),'#68635a',.95);o.castShadow=false}
bx(-9.2,1.65,24,.3,3.3,40,'#9a948a');bx(-9.2,3.36,24,.46,.14,40,'#7d7870');for(const z of[5,10.5,15.6,25.6,31,36.5,42])bx(-9.12,1.7,z,.42,3.4,.42,'#8a847a');
/* şehir */
{const cv=document.createElement('canvas');cv.width=128;cv.height=256;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,128,256);for(let j=0;j<16;j++)for(let i=0;i<8;i++){const q=hash(i+3,j*7);x.fillStyle=q>.8?'#9fb2c0':q>.5?'#4c5a66':'#38444f';x.fillRect(i*16+3,j*16+3,10,10)}
 const tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;tx.wrapS=tx.wrapT=T.RepeatWrapping;const cols=['#b9a48c','#a7adb2','#8f7f74','#c2b9a6','#9a8a86'];
 const mt=cols.map(c=>{const m=new T.MeshStandardMaterial({map:tx,color:C(c),roughness:.8});m.onBeforeCompile=s=>Object.assign(s.uniforms,TUN);W3.extra.push(m);return m});
 for(let i=0;i<46;i++){const r=i%2,x=-95+i*4.2+hash(i,1)*3,z=74+r*26+hash(i,2)*24,w=8+hash(i,3)*7,h=(r?22:12)+hash(i,4)*(r?34:18),d=9,ge=new T.BoxGeometry(w,h,d),u=ge.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*w/12,u.getY(k)*h/36);const m=new T.Mesh(ge,mt[i%5]);m.position.set(x,h/2-3,z);yard.add(m)}}
/* tel örgü ve kapı */
{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');x.strokeStyle='#fff';x.lineWidth=5;for(const[a,b,c,d]of[[0,0,64,64],[64,0,0,64]]){x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}
 const tx=new T.CanvasTexture(cv);tx.wrapS=tx.wrapT=T.RepeatWrapping;const m=new T.MeshStandardMaterial({alphaMap:tx,alphaTest:.3,color:C('#8f9a9e'),metalness:.7,roughness:.45,side:T.DoubleSide});m.onBeforeCompile=s=>Object.assign(s.uniforms,TUN);W3.extra.push(m);
 const run=(x0,z0,x1,z1)=>{const L=hypot(x1-x0,z1-z0),ge=new T.PlaneGeometry(L,2.3),u=ge.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*L*5,u.getY(k)*11);const f=new T.Mesh(ge,m);f.position.set((x0+x1)/2,1.15,(z0+z1)/2);f.rotation.y=-Math.atan2(z1-z0,x1-x0);yard.add(f);const n=Math.round(L/2.6);for(let i=0;i<=n;i++)rmMesh(new T.CylinderGeometry(.045,.045,2.5,8).translate(mix(x0,x1,i/n),1.25,mix(z0,z1,i/n)),'#7d868a',.45,.8)};
 run(-9,.6,-5.2,.6);run(5.2,.6,21,.6);run(21,.6,21,46);run(-9,46,21,46);
 for(const s of[-1,1]){bx(s*5.1,1.5,.6,.34,3.0,.34,'#c9b23a',.6);run(s*5.1,.6,s*8.6,4.6)}}
/* çöp yığınları */
const heap=(cx,cz,r,h)=>{const n=26,p=[],c=[],ix=[],H=(x,z)=>h*exp(-(((x-cx)**2+(z-cz)**2)/(r*r))*1.9)*(1+.35*noise(x*.9,z*.9))+.10*noise(x*3,z*3)-.10,pal=['#4c453a','#6b5f4c','#7d7466','#8f8a80','#3e4a52','#7a4b3a','#5b6b4a','#a89f8c'].map(C);
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=cx+(i/n*2-1)*r*1.3,z=cz+(j/n*2-1)*r*1.3;p.push(x,H(x,z),z);const k=pal[floor(hash(i*3,j*5+cx)*8)];c.push(k.r,k.g,k.b)}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(p,3));ge.setIndex(ix);ge.computeVertexNormals();const o=rmMesh(ge,'#fff');o.geometry.setAttribute('color',new T.Float32BufferAttribute(c,3));return H};
const lay={};const put=(n,x,y,z,ry=0,s=1,rx=0,rz=0)=>(lay[n]||(lay[n]=[])).push([x,y,z,ry,s,rx,rz]);
for(const[x,z,r,h]of[[14,43,7,3.6],[1,42,6,3],[16,14,5,2.2],[-3.5,33,5,2.0]]){const H=heap(x,z,r,h);for(let i=0;i<34;i++){const a=R()*6.28,q=sqrt(R())*r,X=x+cos(a)*q,Zz=z+sin(a)*q,y=H(X,Zz),k=R();if(z>30&&Zz<42&&X<13&&X>3)continue;put(k<.52?'bag':k<.70?'tyre':k<.86?'box':k<.94?'pallet':'barrel',X,y-.05,Zz,R()*6,rr(.75,1.25),rr(-.35,.35),rr(-.35,.35))}}
put('container',15.5,0,24,.12);put('container',16.2,2.55,24.4,.02);put('container',16.4,0,31.5,-.06);put('car',7.5,0,9,2.3);put('car',14,0,8,.4);
put('dumpster',-7.9,0,28.6,PI/2);put('dumpster',-7.8,0,11.2,PI/2+.08);put('dumpster',6.5,0,19,.5);
for(const[n,x,z,a,s]of[['bag',-6.6,27.2,1,1],['bag',-7.4,26.5,3,1.15],['bag',-6.5,29.9,2,.9],['bag',-6.6,12.6,0,1],['bag',-7.6,9.4,2,1.1],['tyre',-7.9,14.4,0,1],['tyre',-7.9,14.4,0,1],['box',-6.9,24.9,.4,1],['barrel',-8.3,15.4,0,1],['barrel',4.9,17.4,0,1],['pallet',5.2,21.5,.6,1],['box',5.1,21.4,.3,1],['tyre',8.9,12.4,0,1],['bag',4.8,20.4,0,1],['barrel',9.6,29.0,0,1],['bag',1.9,14.6,.4,1.25],['bag',2.7,14.2,2,1.1],['tyre',.9,15.4,0,1.1],['box',1.6,15.8,.7,1.1],['bag',3.3,15.2,4,1.3],['pallet',-2.4,25.5,.3,1.1],['bag',-2.6,25.2,1,1.2],['bag',-1.7,26.0,2,1],['tyre',-3.6,26.4,0,1.1]])put(n,x,0,z,a,s);
lay.tyre[lay.tyre.length-2]&&(lay.tyre.find((q,i)=>q[0]===-7.9&&i>0&&lay.tyre[i-1][0]===-7.9)||[])[1]!==undefined&&(lay.tyre.filter(q=>q[0]===-7.9)[1][1]=.22);
for(const n in lay){const m=new T.InstancedMesh(modelGeo(MODELS[n]),mats.solid,lay[n].length),w=new T.Color(1,1,1),o=new T.Object3D();lay[n].forEach((q,i)=>{o.position.set(q[0],q[1],q[2]);o.rotation.set(q[5],q[3],q[6],'YXZ');o.scale.setScalar(q[4]);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,w)});m.frustumCulled=false;m.castShadow=m.receiveShadow=true;yard.add(m)}
/* grafiti: el biçiminde bir hayalet ve etiket; boyandıkça maskenin altından çıkar */
const MW=8.2,MH=2.75,MZ=20.6,MY=1.72,cvM=document.createElement('canvas'),mk=document.createElement('canvas');cvM.width=1536;cvM.height=516;mk.width=1024;mk.height=344;
{const x=cvM.getContext('2d');x.lineJoin=x.lineCap='round';
 const mist=(cx,cy,r,c,a)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=a;x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2);x.globalAlpha=1};
 for(let i=0;i<26;i++)mist(110+hash(i,1)*330,90+hash(i,2)*340,60+hash(i,3)*90,'#6a35c9',.42);for(let i=0;i<34;i++)mist(560+hash(i,4)*900,150+hash(i,5)*230,60+hash(i,6)*90,'#0f8f9c',.42);
 /* hayalet: avuç gövde, beş parmak yukarıda, bilek yerine dalgalanan kuyruk */
 const hand=()=>{x.beginPath();x.moveTo(168,300);x.bezierCurveTo(140,262,84,250,66,212);x.bezierCurveTo(56,180,92,164,116,188);x.bezierCurveTo(134,206,150,222,166,226);
  x.bezierCurveTo(162,170,148,120,146,82);x.bezierCurveTo(146,46,190,42,196,80);x.lineTo(208,176);x.bezierCurveTo(208,130,208,84,212,46);x.bezierCurveTo(218,12,262,14,262,50);x.lineTo(262,172);
  x.bezierCurveTo(268,130,274,96,282,66);x.bezierCurveTo(294,34,334,46,328,82);x.lineTo(312,186);x.bezierCurveTo(324,160,334,138,346,120);x.bezierCurveTo(366,96,396,116,386,146);x.bezierCurveTo(372,190,362,232,360,276);
  x.bezierCurveTo(360,330,372,392,398,446);x.bezierCurveTo(372,474,350,450,338,426);x.bezierCurveTo(328,470,300,488,280,440);x.bezierCurveTo(266,486,232,488,226,438);x.bezierCurveTo(206,474,172,468,170,434);x.bezierCurveTo(176,390,182,340,168,300);x.closePath()};
 hand();x.lineWidth=34;x.strokeStyle='#1a1030';x.stroke();x.lineWidth=16;x.strokeStyle='#b7ff3c';x.stroke();const gh=x.createLinearGradient(0,30,0,470);gh.addColorStop(0,'#ffffff');gh.addColorStop(.6,'#dfe6ff');gh.addColorStop(1,'#9d8cf0');x.fillStyle=gh;x.fill();
 x.save();hand();x.clip();x.globalAlpha=.30;x.fillStyle='#6a4fd0';x.beginPath();x.ellipse(392,300,70,220,.1,0,7);x.fill();x.restore();
 x.strokeStyle='#8f86c9';x.lineWidth=6;for(const[a,b,c,d]of[[208,176,212,214],[262,172,262,212],[312,186,306,220]]){x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}
 x.fillStyle='#1a1030';x.beginPath();x.ellipse(232,272,21,29,-.12,0,7);x.fill();x.beginPath();x.ellipse(304,272,21,29,.12,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(239,262,8,0,7);x.arc(311,262,8,0,7);x.fill();
 x.fillStyle='#1a1030';x.beginPath();x.moveTo(226,326);x.quadraticCurveTo(268,350,314,322);x.quadraticCurveTo(302,392,268,392);x.quadraticCurveTo(236,390,226,326);x.fill();x.fillStyle='#ff5a7a';x.beginPath();x.ellipse(268,376,20,12,0,0,7);x.fill();
 /* etiket */
 x.textBaseline='middle';x.font='italic 900 218px Rubik, Arial Black, sans-serif';const w='#kaygay',tw=x.measureText(w).width+6*4,k=min(1,985/tw),gt=x.createLinearGradient(0,-90,0,100);gt.addColorStop(0,'#fff14d');gt.addColorStop(.5,'#ff8a2a');gt.addColorStop(1,'#ff2f6e');let X=490;
 const L=[...w].map((h,i)=>{const q={h,x:X,y:262+[8,-10,6,-4,10,-8,4][i],r:[-.05,.04,-.03,.05,-.04,.03,-.04][i]};X+=(x.measureText(h).width+4)*k;return q}),each=f=>L.forEach(q=>{x.save();x.translate(q.x,q.y);x.rotate(q.r);x.scale(k,k);f(q);x.restore()});
 each(q=>{x.lineWidth=52;x.strokeStyle='#10222b';x.strokeText(q.h,8,10)});each(q=>{x.lineWidth=26;x.strokeStyle='#f8f5ec';x.strokeText(q.h,0,0)});each(q=>{x.fillStyle=gt;x.fillText(q.h,0,0)});
 x.strokeStyle='#ff2f6e';x.lineWidth=6;for(let i=0;i<12;i++){const a=540+hash(i,8)*900;x.beginPath();x.moveTo(a,366);x.lineTo(a,386+hash(i,9)*70);x.stroke()}x.strokeStyle='#b7ff3c';for(const a of[120,196,300,372]){x.beginPath();x.moveTo(a,452);x.lineTo(a,470+hash(a,3)*34);x.stroke()}}
const tM=new T.CanvasTexture(cvM),tK=new T.CanvasTexture(mk);tM.encoding=T.sRGBEncoding;tM.anisotropy=4;const mMat=new T.MeshStandardMaterial({map:tM,alphaMap:tK,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2});mMat.onBeforeCompile=s=>Object.assign(s.uniforms,TUN);W3.extra.push(mMat);
{const m=new T.Mesh(new T.PlaneGeometry(MW,MH).rotateY(PI/2),mMat);m.position.set(-9.035,MY,MZ);m.receiveShadow=true;yard.add(m)}
const kx=mk.getContext('2d'),toU=z=>(MZ+MW/2-z)/MW*1024,toV=y=>(MY+MH/2-y)/MH*344;
function maskInit(){kx.globalCompositeOperation='source-over';kx.fillStyle='#fff';kx.fillRect(0,0,1024,344);const u=toU(17.35),v=toV(1.72),g=kx.createRadialGradient(u,v,40,u,v,150);g.addColorStop(0,'#000');g.addColorStop(.75,'#000');g.addColorStop(1,'rgba(0,0,0,0)');kx.fillStyle=g;kx.fillRect(700,0,324,344);tK.needsUpdate=true}
let tkT=0;function dab(z,y,r=20){const u=toU(z),v=toV(y),g=kx.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');kx.fillStyle=g;kx.fillRect(u-r,v-r,r*2,r*2);if(++tkT%2===0)tK.needsUpdate=true}

/* ---------- oyuncular ---------- */
const hero=new Actor({m:['rider'],tint:{},mat:g.heroMat}),ali=new Actor({m:['kid','beanie'],tint:{kid:['#3f8f86','#3c3a38'],beanie:['#c4432f']},mat:act}),ece=new Actor({m:['kid','pony'],tint:{kid:['#b9507c','#33466b']},mat:act}),bek=new Actor({m:['guard','cap'],tint:{},mat:act});
hero.g.children.forEach(o=>{if(o.isSkinnedMesh)o.geometry=g.heroGeo}); // kıyafet değişince burada da değişsin
const ALL=[hero,ali,ece,bek];for(const a of ALL)a.show(false);
/* tahtalar */
const deckM=['#ee4b36','#2fa3b8','#8a5bd0'].map((c,i)=>{const m=i?rmMat({color:C(c)}):g.deckMat;if(i)W3.extra.push(m);return m}),whM=['#ffc52e','#f2ede0','#ff9a3d'].map((c,i)=>{const m=i?rmMat({color:C(c)}):g.wheelMat;if(i)W3.extra.push(m);return m});
const gB=modelGeo(MODELS.board),gD=modelGeo(MODELS.deck),gW=modelGeo(MODELS.wheel),boards=[0,1,2].map(i=>{const b=new T.Group();b.add(new T.Mesh(gB,g.boardMat),new T.Mesh(gD,deckM[i]));b.w=[];for(const z of[-.285,.285])for(const x of[-.095,.095]){const w=new T.Mesh(gW,whM[i]);w.position.set(x,.052,z);b.add(w);b.w.push(w)}b.scale.setScalar(HS);b.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});b.visible=false;scene.add(b);return b});
const cans=['#ff5a36','#28b7c9'].map(c=>{const m=rmMat({color:C(c)});W3.extra.push(m);const o=new T.Mesh(modelGeo(MODELS.can),m);o.scale.setScalar(HS);o.castShadow=true;o.visible=false;scene.add(o);return o});
const bm=(a,i,o)=>{o.copy(a.b[i].matrix);o.premultiply(M().makeScale(HS,HS,HS));return o};
/* elde kutu: parmakların arasında, bileğin dönüşünü izler ama dik kalmaya çalışır */
const pc=V(),qc=Qn();
function hold(can,a){const m=bm(a,12,M());m.decompose(pc,qc,v3);v1.set(.02,.335,0).applyQuaternion(qc).multiplyScalar(HS);can.position.copy(pc).add(v1);v2.set(1,0,0).applyQuaternion(qc);const up=V(0,1,0).addScaledVector(v2,.35).normalize();can.quaternion.setFromUnitVectors(Y,up);can.position.addScaledVector(up,-.10*HS);can.scale.setScalar(HS);can.visible=true}
/* kolun altında tahta: önkolla kalça arasında, koşu yönüne paralel */
function carry(b,a){bm(a,10,M()).decompose(pc,qc,v3);v1.set(0,.20,0).applyQuaternion(qc).multiplyScalar(HS);b.position.copy(pc).add(v1);b.rotation.set(.10*sin(a.ct*9)-.12,a.yaw-PI/2,-PI/2+.10,'YXZ')}
const spin=(b,v,dt)=>{for(const w of b.w)w.rotation.x-=v*dt/.06};

/* ---------- yer değiştirme ---------- */
const P0=[[-7.93,17.75],[-7.95,20.7],[-8.1,23.9]],GATE=[[0,-5],[-1.5,-3],[1.5,-1.5]],RUN=['runA','runB','runC'];
const wrap=a=>Math.atan2(sin(a),cos(a));
class Runner{
  constructor(a,i){this.a=a;this.i=i;this.v=0;this.x=P0[i]?P0[i][0]:0;this.z=P0[i]?P0[i][1]:0;this.yaw=PI}
  sync(){this.a.root(this.x,0,this.z,this.yaw)}
  /* kayıttaki ilerleme kadar yürüt: ayak kaymaz */
  move(name,t0,t1){const d=shift(name,t0,t1),c=cos(this.yaw),s=sin(this.yaw);this.x+=d[0]*c+d[1]*s;this.z+=-d[0]*s+d[1]*c;return d}
  turn(dt,tx,tz,k){const w=Math.atan2(-(tz-this.z),tx-this.x);this.yaw+=wrap(w-this.yaw)*(1-exp(-dt*k))}
  /* koşu döngüsü: adım sıklığı hıza göre ayarlanır */
  run(dt,name,v,ac=5){this.v+=clamp(v-this.v,-ac*dt,ac*dt);this.x+=cos(this.yaw)*this.v*dt;this.z-=sin(this.yaw)*this.v*dt;return this.v/CL[name].v}}
let R_,cut=-1,canV=null,focus=V(-6,0,19),cuT=0;
const cap=(a,b='')=>{const e=document.getElementById('cinT');e.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;e.append(s)}e.hidden=!a;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')},sub_=x=>{const e=document.getElementById('cinC');e.textContent=x;e.hidden=!x};
const enter=(t,k,dt)=>t>=k&&t-dt<k,GP=()=>[R_.g.x,1.75,R_.g.z];
function start(){
  cut=-1;yard.visible=true;W3.sunOv=V(.62,.52,-.30).normalize();maskInit();canV=null;sub_('');
  R_=[new Runner(hero,0),new Runner(ali,1),new Runner(ece,2)];R_.g=new Runner(bek,3);R_.g.x=12.3;R_.g.z=34.0;R_.g.yaw=PI-.62;
  for(const a of ALL)a.reset();
  hero.clip='paintA';hero.ct=.2;ali.clip='paintB';ece.clip='wait';ece.ct=.3;bek.clip='jogstop';
  boards.forEach(b=>b.visible=false);cans.forEach(c=>c.visible=false);cap('Şehir Çöplüğü')}
let pz=V();
function spray(can,a,c,r,dt,last){ // el hareket ederken boya çıkar
  if(dt<=0)return;const p=can.position,sp=last.p?p.distanceTo(last.p)/dt:0;if(!last.p)last.p=V();last.p.copy(p);last.on=(last.on||0)*.9+(sp>.22?.1:0);
  if(last.on>.35){dab(p.z,p.y+.20,r);v1.copy(p);v1.y+=.235;v1.x-=.03;for(let i=0;i<2;i++){g.puff(v1,1,c,.16,.085,.05,0,1);const q=g.last();q.v.x-=2.4;q.l=q.m=.22}if(R()<.06)g.sfx('spray')}}
const L0={},L1={};
/* donmuş geçiş: bak, irkil, dön, koş */
function flee(r,t,dt,o){ // t: fark ettiği andan beri
  const a=r.a;if(enter(t,0,dt))a.to('idle',.6+r.i,.38);
  if(enter(t,o.go,dt))a.to(o.clip,0,.30);
  if(t>=o.go){const c0=a.ct;r.yaw+=wrap(o.yaw-r.yaw)*(1-exp(-dt*(4.2*smooth(.22,.7,t-o.go))));if(c0+dt<CL[o.clip].dur){r.move(o.clip,c0,c0+dt);r.v=CL[RUN[r.i]].v}else{a.to(RUN[r.i],0,.18);r.run(dt,RUN[r.i],4.4)}}
  r.sync();a.play(dt,{look:t<o.go+.55?GP():null})}
/* tahta üstünde: oyundaki dengeli duruş; dizler ve kollar yolun pürüzünü emer */
const nn=(t,s)=>noise(t,s*7.3)+.5*noise(t*2.3,s*3.1+4);
function ride(a,x,y,z,yaw,c,t,dt,o={}){
  a.root(x,y,z,yaw);const s=o.s||1,l=(o.l||0)+.035*nn(t*.8,s);
  const J=R3.solve(clamp(c+.09*nn(t*1.1,s+2)+.022*nn(t*7,s),.05,1.3),-l*.35,0,t+s,{bal:1,bend:.03*nn(t*.7,s+5),F:{d:[0,0,-1],p:[.13+.05*nn(t*.9,s+6)+(o.hx||0),-.30+.07*nn(t*.8,s+7)+(o.hy||0),-.34+.05*nn(t,s+8)],a:o.a||.75},B:{p:[.02+.06*nn(t*.85,s+9)+(o.hx||0)*.5,-.27+.08*nn(t*.75,s+10)+(o.hy||0),.38+.05*nn(t,s+11)],a:o.a||.75}});
  if(o.look){const k=o.lk===undefined?1:o.lk;J.look=nor([mix(J.look[0],o.look[0],k),mix(J.look[1],o.look[1],k),mix(J.look[2],o.look[2],k)])}
  const p=rigPose(J);a.clip='ride';a.set(p.pos,p.qt,o.pitch||0,dt)}

function step(t,dt){
  const L=T_;let c=t<L.s2?0:t<L.s3?1:t<L.s4?2:t<L.s5?3:t<L.s6?4:t<L.s7?5:6;const nw=c!==cut;if(nw){cut=c;cuT=t;if(c>1)document.getElementById('cinT').hidden=true}
  const S=g.S(),G_=R_.g;
  if(c<4){
    hero.show(true);ali.show(true);ece.show(true);bek.show(t>L.s3-.25);g.heroVis(false);focus.set(-5,0,19);
    /* güvenlik: koşarak gelir, durur, düdük çalar, kolunu uzatıp bağırır */
    if(t>=L.s3-.25){const a=bek;
      if(t<7.05){const c0=a.ct;G_.move('jogstop',c0,c0+dt);G_.sync();a.play(dt,{look:t>6.0?[-7.9,1.6,18]:null})}
      else if(t<8.7){if(enter(t,7.05,dt)){a.to('point',.30,.42);g.sfx('whistle')}if(enter(t,7.35,dt))sub_('Hey! Ne yapıyorsunuz orada!');const w=Math.atan2(-(18-G_.z),-7.9-G_.x)+1.40;G_.yaw+=wrap(w-G_.yaw)*(1-exp(-dt*5));G_.sync();a.play(dt,{look:[-7.9,1.6,18]})}
      else{if(enter(t,8.7,dt))a.to('startB',.3,.35);const c0=a.ct;G_.turn(dt,-3,14,4);if(a.clip==='startB'&&c0+dt<CL.startB.dur)G_.move('startB',c0,c0+dt);else{a.to('runC',0,.2);G_.run(dt,'runC',4)}G_.sync();a.play(dt)}}
    /* çocuklar */
    const h=R_[0],b=R_[1],e=R_[2],D=dt;
    if(t<8.12){h.sync();hero.play(dt);hold(cans[0],hero);spray(cans[0],hero,[1.0,.32,.10],24,dt,L0)}
    else{flee(h,t-8.12,D,{go:.42,clip:'start',yaw:1.18});if(t<8.40)hold(cans[0],hero);else{if(!canV)canV=[cans[0].position.clone(),V(.5,.3,-.3),0];const q=canV;q[1].y-=9.8*dt;q[0].addScaledVector(q[1],dt);if(q[0].y<.05){q[0].y=.05;if(q[1].y<-.6)g.sfx('clink');q[1].y*=-.33;q[1].x*=.7;q[1].z*=.7}q[2]+=dt*8*(abs(q[1].y)>.2?1:.2);cans[0].position.copy(q[0]);cans[0].rotation.set(q[2],0,PI/2)}}
    if(t<8.22){b.sync();ali.play(dt);hold(cans[1],ali);spray(cans[1],ali,[.55,.35,1.0],16,dt,L1)}else{flee(b,t-8.22,D,{go:.38,clip:'startB',yaw:1.22});if(t<8.6)hold(cans[1],ali);else cans[1].visible=false}
    if(t<7.55){e.yaw=.35;e.sync();ece.play(dt,{look:t>6.7?GP():null})}
    else{if(enter(t,7.55,dt))sub_('');if(enter(t,7.95,dt))sub_('Koşun, güvenlik!');if(t<8.05){e.sync();ece.play(dt,{look:t<7.8?GP():[-7.9,1.6,19]})}else{if(enter(t,8.05,dt))ece.to('start',.1,.32);const c0=ece.ct;e.yaw+=wrap(1.25-e.yaw)*(1-exp(-dt*3));if(ece.clip==='start'&&c0+dt<CL.start.dur)e.move('start',c0,c0+dt);else{ece.to('runC',0,.2);e.run(dt,'runC',4.2)}e.sync();ece.play(dt,{look:t<8.5?[-7.9,1.6,19]:null})}}
    [[-8.72,15.9],[-8.72,22.3],[-8.72,24.9]].forEach(([x,z],i)=>{const q=boards[i];q.visible=true;q.position.set(x,.62,z);q.rotation.set(PI/2-.16,PI/2,0,'YXZ')})
  }else if(c===4){
    if(nw){[[-5.9,16.6],[-6.9,19.0],[-4.7,20.6]].forEach(([x,z],i)=>{const r=R_[i];r.x=x;r.z=z;r.yaw=1.2;r.v=CL[RUN[i]].v;r.d=null;r.st=0;r.a.reset();r.a.clip=RUN[i];r.a.ct=i*.27});G_.x=-1.2;G_.z=27.6;G_.yaw=1.45;G_.v=4;bek.reset();bek.clip='runC';sub_('');cans.forEach(q=>q.visible=false)}
    for(const a of ALL)a.show(true);
    R_.forEach((r,i)=>{if(i>2)return;const a=r.a,b=boards[i],dr=[10.55,10.95,11.15][i],nm=RUN[i];b.visible=true;
      const drop=()=>{if(!r.d)r.d={x:b.position.x,y:b.position.y,z:b.position.z,vy:-.2,rx:b.rotation.x,rz:b.rotation.z,o:.95};const d=r.d;d.vy-=9.8*dt;d.y+=d.vy*dt;if(d.y<0){d.y=0;if(d.vy<-1)g.sfx('drop');d.vy*=-.24}d.rz*=exp(-dt*12);d.rx*=exp(-dt*9);return d};
      if(r.st===0){r.turn(dt,...GATE[i],3);const k=r.run(dt,nm,CL[nm].v*(i?1:1.02));r.sync();const w=1-smooth(dr-.02,dr+.14,t),pre=smooth(dr-.28,dr-.04,t);
        a.play(dt,{rate:k,look:i===0&&t>9.75&&t<10.3?GP():null,arm:{s:'F',w,p:[mix(-.02,.16,pre),mix(.98,.86,pre),mix(-.30,-.24,pre)],pole:[-1,-.1,-.7]}});
        if(t<dr)carry(b,a);else{const d=drop(),q=1-exp(-dt*9);d.x+=(r.x+cos(r.yaw)*d.o-d.x)*q+cos(r.yaw)*r.v*dt*(1-q);d.z+=(r.z-sin(r.yaw)*d.o-d.z)*q-sin(r.yaw)*r.v*dt*(1-q);b.position.set(d.x,d.y,d.z);b.rotation.set(d.rx,r.yaw-PI/2,d.rz,'YXZ');spin(b,r.v,dt);if(t>dr+.10){r.st=1;r.t=t;a.to('leap',.28,.20)}}}
      else if(r.st===1){ // koşup iki ayakla üstüne sıçrar (kayıt)
        const c0=a.ct;r.turn(dt,...GATE[i],2);r.move('leap',c0,c0+dt);r.sync();a.play(dt);const k=smooth(.3,1.02,a.ct),d=drop();d.o=.95*(1-k);const q=1-exp(-dt*16);d.x+=(r.x+cos(r.yaw)*d.o-d.x)*q;d.z+=(r.z-sin(r.yaw)*d.o-d.z)*q;b.position.set(d.x,d.y,d.z);b.rotation.set(d.rx,r.yaw-PI/2,d.rz,'YXZ');spin(b,r.v,dt);a.ry=0;
        const up=smooth(.62,.85,a.ct)*.13;a.b.forEach(m=>{m.matrix.elements[13]+=up*.8});a.cur.forEach(m=>{m[0].y+=up*.8});
        if(a.ct>1.06){r.st=2;r.t=t;r.v=5.4;a.fade(.42);g.sfx('land')}}
      else{const q=t-r.t;r.turn(dt,...GATE[i],2);r.v+=dt*1.2;r.x+=cos(r.yaw)*r.v*dt;r.z-=sin(r.yaw)*r.v*dt;b.position.set(r.x,0,r.z);b.rotation.set(0,r.yaw-PI/2,0,'YXZ');spin(b,r.v,dt);const l=smooth(0,.12,q)*(1-smooth(.18,.75,q));
        /* karışım tahtayla birlikte ilerlesin */
        if(a.st)a.st.forEach(m=>{m[0].x+=cos(r.yaw)*r.v*dt/HS;m[0].z-=sin(r.yaw)*r.v*dt/HS});ride(a,r.x,0,r.z,r.yaw-PI/2,.50+.40*l,t,dt,{s:i+1,hy:.16*l,a:.85})}
      if(r.st===0){const f=floor(a.ct/CL[nm].dur*2);if(f!==r.sf){r.sf=f;g.sfx('step',.5);if(R()<.6)g.puff(v1.set(r.x,.06,r.z),2,g.DUST,.5,.26,.5,0,1)}}});
    G_.turn(dt,R_[2].x-1,R_[2].z+3.5,3);const k=G_.run(dt,'runC',4.1);G_.sync();bek.play(dt,{rate:k,look:[R_[0].x,1.4,R_[0].z]});focus.set(R_[0].x,0,R_[0].z-1)
  }else{
    if(!R_.f){W3.sunOv=null;hero.show(false);boards[0].visible=false;g.heroVis(true);R_.f=[{s:S.s-1.6,x:-1.8,v:S.v},{s:S.s-2.9,x:1.7,v:S.v}];ali.reset();ece.reset();bek.reset();bek.clip='runC';G_.x=.4;G_.z=6.5;G_.yaw=PI/2;G_.v=4}
    const slow=t>L.s7-.4;[ali,ece].forEach((a,i)=>{const f=R_.f[i],vt=slow?6.4-.4*i:S.v*(.985-.01*i);f.v+=clamp(vt-f.v,-2.4*dt,4*dt);f.s+=f.v*dt;g.at(f.s);const b=boards[i+1],F=g.F,y0=F.h,sl=Math.atan(F.sl),wx=.35*nn(t*.45,i+3);g.place(f.s,f.x+wx,0,v1);const vis=f.s>S.s-26;a.show(vis);b.visible=vis;if(!vis)return;
      const ln=.10*nn(t*.45+.35,i+3);b.position.copy(v1);b.rotation.set(sl,-y0,-ln*.6,'YXZ');spin(b,f.v,dt);const lk=i===0?smooth(13.0,13.25,t)*(1-smooth(13.9,14.2,t)):0;ride(a,v1.x,v1.y,v1.z,-y0,.52+.06*i,t,dt,{s:i+4,pitch:sl,l:ln,look:[.75,.05,.55],lk})});
    /* güvenlik kapıda durur, arkalarından bağırır */
    const vis=t<L.s7+1.4;bek.show(vis);if(vis){if(t<13.0){const k=G_.run(dt,'runC',4);G_.yaw=PI/2;G_.sync();bek.play(dt,{rate:k})}
      else if(t<14.35){if(enter(t,13.0,dt))bek.to('stop',.15,.22);const c0=bek.ct;G_.move('stop',c0,c0+dt);G_.sync();bek.play(dt)}
      else{if(enter(t,14.35,dt))bek.to('angry',.1,.40);G_.sync();bek.play(dt)}}
    if(t>L.s6+.2)focus.copy(g.hero.position)}
}
/* ---------- kamera ---------- omuzda taşınıyormuş gibi hafif salınır */
const cA=V(),cK=V();
function camera(t,G,Lk,gf){
  const L=T_,k=t-cuT,hh=(a,s)=>noise(t*a,s)*.5;let f=42,sh=.018;
  if(cut===0){const u=smooth(-.6,L.s2+1.2,t);cA.set(mix(8.2,2.6,u),mix(5.6,2.2,u),mix(6.5,12.6,u));cK.set(mix(-6.0,-8.2,u),mix(1.3,1.5,u),mix(23.5,20.4,u));f=mix(52,46,u);sh=.006}
  else if(cut===1){const u=smooth(0,3.2,k);cA.set(mix(-5.6,-5.9,u),mix(1.66,1.72,u),mix(14.7,15.1,u));cK.set(-8.3,mix(1.50,1.56,u),18.2);f=mix(46,42,u);sh=.012}
  else if(cut===2){const u=smooth(0,1.5,k);cA.set(mix(3.6,4.2,u),1.25,mix(26.6,27.0,u));cK.set(mix(G_x(),8.6,.4),1.30,mix(R_.g.z,32,.4));f=mix(44,34,smooth(1.1,1.9,k));sh=.02}
  else if(cut===3){const u=smooth(0,1.5,k);cA.set(mix(-2.6,-2.2,u),1.55,mix(25.2,25.7,u));cK.set(mix(-7.7,-6.9,u),1.36,mix(20.2,19.2,u));f=mix(46,49,u);sh=.022}
  else if(cut===4){const r=R_[0],hx=cos(r.yaw),hz=-sin(r.yaw),u=smooth(0,3,k),sd=mix(3.4,2.5,u),fw=mix(3.0,4.8,u);cA.set(r.x+hx*fw-hz*sd,mix(1.25,.9,u),r.z+hz*fw+hx*sd);cK.set(r.x-hx*mix(.7,.3,u),1.05,r.z-hz*mix(.7,.3,u));f=mix(50,46,u);sh=.035}
  else if(cut===5){const S=g.S(),u=smooth(0,2.2,k);g.place(S.s+mix(7.6,5.4,u),mix(1.5,.75,u),mix(.85,1.15,u),cA);g.place(S.s-1.2,.0,mix(1.1,1.2,u),cK);f=mix(50,46,u);sh=.02}
  else{const S=g.S(),u=smooth(L.s7,L.end,t),a=PI*smooth(0,.80,u),d=mix(4.7,4.9,u);g.place(S.s+cos(a)*d,.45*(1-u)+sin(a)*d*.60,mix(1.15,2.75,u),cA);g.place(S.s+mix(-.2,9,smooth(.42,1,u)),0,mix(1.1,.75,u),cK);const q=smooth(.70,1,u);cA.lerp(G,q);cK.lerp(Lk,q);f=mix(46,gf,u);sh=.015*(1-u)}
  cam.position.copy(cA);cam.position.x+=hh(1.7,3)*sh*2;cam.position.y+=hh(2.1,7)*sh*2;cK.x+=hh(1.3,11)*sh*3;cK.y+=hh(1.9,15)*sh*2;cam.up.set(0,1,0);cam.lookAt(cK);cam.fov=cam.aspect>1?f*.8:f*1.12;cam.updateProjectionMatrix()}
const G_x=()=>R_.g.x;
function end(){W3.sunOv=null;for(const a of ALL)a.show(false);boards.forEach(b=>b.visible=false);cans.forEach(c=>c.visible=false);g.heroVis(true);sub_('');if(R_)R_.f=undefined;cut=-1}
return{T:T_,start,step,camera,end,focus,yard,get cut(){return cut},ALL}}
