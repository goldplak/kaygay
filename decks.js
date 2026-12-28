/* Kaykay çeşitleri: her kaykayın kendi parçası, izi ve hareketi. Hepsi kodla üretilir, dosya inmez.
   k: hangi efekt. set(k) kaykayı giydirir, step(dt,s) her karede oynatır */
function makeDecks(T,g){
  const{board,hero,scene,C,rmMat,place,at,F,puff,sin,cos,wheels,bodyMesh}=g,PI=Math.PI,R=Math.random,rr=(a,b)=>a+(b-a)*R(),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const M=rmMat({side:T.DoubleSide});
  /* katı parça: renk, pürüz, metal, ışıma köşelere yazılır */
  const solid=(geo,c,r=.5,m=0,gl=0,fn)=>{const p=geo.attributes.position,n=p.count,a=new Float32Array(n*3),b=new Float32Array(n*3),q=C(c);for(let i=0;i<n;i++){const h=fn?fn(p.getX(i),p.getY(i),p.getZ(i)):q;a.set([h.r,h.g,h.b],i*3);b.set([r,m,gl],i*3)}geo.setAttribute('color',new T.BufferAttribute(a,3));geo.setAttribute('rm',new T.BufferAttribute(b,3));const o=new T.Mesh(geo,M);o.castShadow=o.receiveShadow=true;return o};
  const light=(r,gg,b,o=1)=>new T.MeshBasicMaterial({color:new T.Color(r,gg,b),transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide});
  const add=(p,...m)=>{p.add(...m);return p},pos=(m,x,y,z)=>{m.position.set(x,y,z);return m};
  const G={},grp=k=>{const o=new T.Group();o.visible=false;board.add(o);return G[k]=o};
  /* huni biçimli alev: ucu saydam */
  const flame=(r,l,c)=>{const q=new T.CylinderGeometry(r*.12,r,l,12,4,true).rotateX(PI/2).translate(0,0,l/2),p=q.attributes.position,a=new Float32Array(p.count*4);for(let i=0;i<p.count;i++){const t=p.getZ(i)/l,e=(1-t)**1.5;a.set([c[0]*e,c[1]*e*(1-t*.5),c[2]*e,1],i*4)}q.setAttribute('color',new T.BufferAttribute(a,4));const m=light(1,1,1);m.vertexColors=true;return new T.Mesh(q,m)};

  /* uçan kaykay: tekerlek ve demirler yok, altında iki itici */
  const noTruck=(()=>{const a=bodyMesh.geometry,b=a.clone(),p=a.attributes.position,x=a.index.array,o=[];for(let i=0;i<x.length;i+=3)if(Math.min(p.getY(x[i]),p.getY(x[i+1]),p.getY(x[i+2]))>.1)o.push(x[i],x[i+1],x[i+2]);b.setIndex(o);return b})(),withTruck=bodyMesh.geometry;
  const jets=[];{const o=grp('hover');for(const z of[-.26,.26]){
    add(o,pos(solid(new T.CylinderGeometry(.105,.085,.05,20),'#2a3038',.35,.8),0,.082,z),pos(solid(new T.TorusGeometry(.088,.014,8,24).rotateX(PI/2),'#c9d2da',.25,1),0,.06,z));
    const d=pos(new T.Mesh(new T.CircleGeometry(.08,20).rotateX(PI/2),light(.5,2.4,3.4)),0,.054,z);o.add(d);
    const f=flame(.082,.2,[.25,1.3,2]);f.rotation.x=PI/2;f.position.set(0,.05,z);o.add(f);jets.push(f)}
   for(const x of[-.127,.127])o.add(pos(new T.Mesh(new T.BoxGeometry(.012,.014,.62),light(.4,2.2,3.2)),x,.118,0))}
  /* roketli: iki yanda itici, arkadan alev */
  const fires=[];{const o=grp('rocket');for(const s of[-1,1]){const r=new T.Group();r.position.set(s*.185,.118,.16);
    add(r,solid(new T.CylinderGeometry(.045,.045,.34,16).rotateX(PI/2),'#e9e4d8',.35,.25),pos(solid(new T.ConeGeometry(.045,.10,16).rotateX(-PI/2),'#d8321f',.35,.1),0,0,-.22),pos(solid(new T.CylinderGeometry(.052,.034,.055,16).rotateX(-PI/2).rotateY(PI),'#3a3f46',.35,.9),0,0,.195),pos(solid(new T.CylinderGeometry(.047,.047,.03,16).rotateX(PI/2),'#d8321f',.4,.1),0,0,-.06),
      pos(solid(new T.BoxGeometry(.10,.018,.10),'#3a3f46',.4,.8),-s*.065,0,0),pos(solid(new T.BoxGeometry(.05,.008,.09),'#d8321f',.4,.1),s*.06,0,.12));
    const a=flame(.042,.5,[2.6,.75,.12]),b=flame(.024,.3,[3,2.2,1]);a.position.z=b.position.z=.215;add(r,a,b);fires.push(a,b);o.add(r)}}
  /* kanatlı: iki eklemli kanat çırpar */
  const wing=[];{const o=grp('wing');const feather=(l,w,sw)=>{const s=new T.Shape();s.moveTo(0,-w*.5);s.quadraticCurveTo(l*.7,-w*.62+sw*.3,l,sw);s.quadraticCurveTo(l*.75,w*.7+sw*.4,0,w*.5);return new T.ShapeGeometry(s,8).rotateX(PI/2)};
    const part=(n,l0,l1,z0,z1,tip)=>{const p=new T.Group();for(let i=0;i<n;i++){const t=i/(n-1),l=l0+(l1-l0)*t,f=solid(feather(l,.085,.05+.05*t),'#f4efe2',.7,0,0,x=>C(x>l*.72?tip:i%2?'#f4efe2':'#e2dccb'));f.position.set(0,-.004*i,z0+(z1-z0)*t);f.rotation.y=-t*.55;p.add(f)}return p};
    for(const s of[-1,1]){const a=new T.Group(),b=new T.Group();a.position.set(s*.11,.122,-.10);a.scale.x=s;
      a.add(part(5,.34,.24,.0,.26,'#e8b23a'),solid(new T.CapsuleGeometry(.014,.27,4,8).rotateZ(PI/2).translate(.15,0,-.02),'#e8b23a',.3,.8));b.position.set(.29,0,0);b.add(part(5,.44,.26,-.01,.19,'#e8b23a'),solid(new T.CapsuleGeometry(.011,.24,4,8).rotateZ(PI/2).translate(.13,0,-.02),'#e8b23a',.3,.8));a.add(b);o.add(a);wing.push([a,b,s])}}
  /* buz: burunda ve kuyrukta kristaller */
  {const o=grp('ice');for(const[x,y,z,h,rx,rz]of[[-.10,.15,.44,.20,1.0,.5],[.10,.15,.44,.22,1.0,-.5],[0,.17,.50,.26,1.15,0],[-.05,.16,.49,.15,.8,.25],[.06,.16,.48,.16,.75,-.3],[-.13,.13,.12,.12,.4,1.2],[.13,.13,.16,.13,.4,-1.2],[-.13,.13,-.14,.11,-.3,1.25],[.13,.13,-.1,.12,-.3,-1.25],[0,.17,-.5,.14,-1.1,0],[.06,.16,-.48,.10,-1,-.4],[-.06,.16,-.48,.11,-1,.4]]){
    const c=solid(new T.ConeGeometry(h*.17,h,5).toNonIndexed().translate(0,h/2,0),'#a9e6ff',.12,.05,.10);c.geometry.computeVertexNormals();c.position.set(x,y,z);c.rotation.set(rx,0,rz,'ZXY');o.add(c)}}
  /* şimşek: kenarlarda çakan kıvılcım yolları */
  const NB=4,NS=7,bg=new T.BufferGeometry(),bp=new Float32Array(NB*NS*2*3),bi=[];for(let b=0;b<NB;b++)for(let i=0;i<NS-1;i++){const q=(b*NS+i)*2;bi.push(q,q+1,q+2,q+1,q+3,q+2)}bg.setAttribute('position',new T.BufferAttribute(bp,3));bg.setIndex(bi);
  const bolt=new T.Mesh(bg,light(1.6,2.6,4.2));bolt.frustumCulled=false;let bt=0;{const o=grp('bolt');o.add(bolt);for(const z of[-.36,.36])for(const x of[-.13,.13])o.add(pos(solid(new T.CylinderGeometry(.013,.02,.05,8),'#d9dee6',.25,1),x,.135,z),pos(new T.Mesh(new T.SphereGeometry(.016,8,6),light(1.6,2.6,4)),x,.168,z))}
  const zap=()=>{for(let b=0;b<NB;b++){const s=b%2?1:-1,x0=s*.13,z0=-.36,z1=.36,amp=b<2?.05:.09,hid=R()<.25;for(let i=0;i<NS;i++){const t=i/(NS-1),e=sin(t*PI),x=x0+s*e*rr(0,amp),y=.165+e*rr(-.09,.12),z=z0+(z1-z0)*t+e*rr(-.04,.04),w=hid?0:.006;bp.set([x-w,y+w,z,x+w,y-w,z],(b*NS+i)*6)}}bg.attributes.position.needsUpdate=true};

  /* yerdeki ışık havuzu */
  const cv=document.createElement('canvas');cv.width=cv.height=64;{const x=cv.getContext('2d'),q=x.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.4,'#777');q.addColorStop(1,'#000');x.fillStyle=q;x.fillRect(0,0,64,64)}
  const glow=new T.Mesh(new T.PlaneGeometry(.80,1.65).rotateX(-PI/2),Object.assign(light(1,1,1),{map:new T.CanvasTexture(cv)}));glow.visible=false;glow.renderOrder=3;hero.add(glow);

  /* arkadan uzayan şerit */
  const N=15,B=6,rg=new T.BufferGeometry(),rp=new Float32Array(N*B*2*3),rc=new Float32Array(N*B*2*4),ri=[];for(let i=0;i<N-1;i++)for(let b=0;b<B;b++){const q=(i*B+b)*2,n=q+B*2;ri.push(q,q+1,n,q+1,n+1,n)}
  rg.setAttribute('position',new T.BufferAttribute(rp,3));rg.setAttribute('color',new T.BufferAttribute(rc,4));rg.setIndex(ri);
  const rib=new T.Mesh(rg,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}));rib.frustumCulled=false;rib.visible=false;rib.renderOrder=4;scene.add(rib);
  const RAIN=[[1,.06,.05],[1,.36,.03],[1,.85,.05],[.08,.75,.16],[.06,.35,1],[.5,.1,.95]],RB={rainbow:{c:RAIN,w:.34,a:.85,g:1.25},sun:{c:[[1,.45,.05],[1,.62,.10],[1,.85,.3],[1,.85,.3],[1,.62,.10],[1,.45,.05]],w:.20,a:.6,g:1.9},neon:{c:[[.9,.1,1],[.6,.1,1],[0,0,0],[0,0,0],[.6,.1,1],[.9,.1,1]],w:.24,a:.8,g:2.2}};
  const his=[],P=V(),L=V();
  function ribbon(q,s,t){
    place(s.s-.42,s.x,s.h+.10+s.lift,P);at(s.s);L.set(cos(F.h),F.b||0,sin(F.h));
    if(!his.length||his[0].p.distanceTo(P)>4){his.length=0;for(let i=0;i<N;i++){const e={p:V(),l:L.clone()};place(s.s-.42-i*.3,s.x,s.h+.10,e.p);his.push(e)}}
    his[0].p.copy(P);his[0].l.copy(L);if(his[0].p.distanceTo(his[1].p)>.3){const e=his.pop();e.p.copy(P);e.l.copy(L);his.unshift(e)}
    for(let i=0;i<N;i++){const e=his[i],k=i/(N-1),al=q.a*(1-k)**1.4*Math.min(1,i*.5+.4),w=q.w*(1+k*.5),y=sin(t*7-i*.8)*.05*k;for(let b=0;b<B;b++)for(let j=0;j<2;j++){const u=((b+j)/B-.5)*w,o=((i*B+b)*2+j),c=q.c[b];rp[o*3]=e.p.x+e.l.x*u;rp[o*3+1]=e.p.y+e.l.y*u+y;rp[o*3+2]=e.p.z+e.l.z*u;rc[o*4]=c[0]*q.g;rc[o*4+1]=c[1]*q.g;rc[o*4+2]=c[2]*q.g;rc[o*4+3]=c[0]+c[1]+c[2]?al:0}}
    rg.attributes.position.needsUpdate=rg.attributes.color.needsUpdate=true}

  /* savrulan yaprak ve buz kırıkları */
  const NL=26,lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,-.05, .024,.006,0, 0,0,.05, -.024,.006,0]),3));lg.setAttribute('normal',new T.BufferAttribute(new Float32Array([0,1,0,0,1,0,0,1,0,0,1,0]),3));lg.setIndex([0,2,1,0,3,2]);
  const bits=new T.InstancedMesh(lg,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.6}),NL),BL=[],O=new T.Object3D(),K=[];bits.frustumCulled=false;for(let i=0;i<NL;i++){BL.push({l:0,p:V(),v:V(),r:V(),z:1});bits.setColorAt(i,new T.Color(1,1,1))}scene.add(bits);let li=0,la=0;
  const PAL={leaf:['#5c8a2e','#7da23a','#c9862b','#b5512a','#3f6d2a'].map(c=>C(c)),ice:['#c9f1ff','#8fd8ff','#ffffff'].map(c=>C(c))};
  function shed(k,s,dt){la+=dt*(k==='leaf'?20:12);while(la>1){la--;const q=BL[li];place(s.s-.4,s.x+rr(-.14,.14),s.h+.08+rr(0,.10),q.p);at(s.s);const kv=s.v*rr(.74,.92);q.v.set(sin(F.h)*kv+rr(-.8,.8),F.sl*kv+rr(.7,2.1),-cos(F.h)*kv+rr(-.8,.8));q.r.set(R()*6,R()*6,R()*6);q.l=q.m=rr(.7,1.2);q.z=rr(1.1,2);q.k=k;const p=PAL[k];bits.setColorAt(li,p[R()*p.length|0]);bits.instanceColor.needsUpdate=true;li=(li+1)%NL}}

  let k='',HOV=0;const GL={hover:[.10,.75,1.1],neon:[.85,.12,1.2],bolt:[.25,.55,1.1],spark:[1.1,.12,.05],rocket:[.9,.32,.06]};
  function set(n){if(n===k)return;k=n;for(const q in G)G[q].visible=q===k;const h=k==='hover';bodyMesh.geometry=h?noTruck:withTruck;for(const w of wheels)w.visible=!h;his.length=0;la=0}
  function step(dt,s){ // s: yol, yan, yükseklik, hız, zaman, çömelme gücü, havada mı, açık mı
    const t=s.t,on=s.on;HOV+=((k==='hover'?1:0)-HOV)*(1-Math.exp(-dt*6));
    const lift=HOV*(.17+sin(t*2.3)*.028);s.lift=lift;
    const pw=Math.min(1.6,.45+s.v*.014+s.push*.5+(s.boost?.7:0));
    if(k==='hover')jets.forEach((f,i)=>f.scale.set(1,1,.8+.25*sin(t*31+i*2)+pw*.4));
    if(k==='rocket'){fires.forEach((f,i)=>{const q=1+.10*sin(t*47+i*1.7)+.08*sin(t*83+i);f.scale.set(q,q,pw*(1+.16*sin(t*61+i*2.3)))});if(on&&R()<.35){place(s.s-.95-pw*.3,s.x+(R()<.5?-.23:.23),s.h+.14,P);puff(P,1,[.42,.42,.44],.35,.32,.7,s.v*.55,1)}}
    if(k==='wing'){const a=s.air?.42+sin(t*13)*.38:.34+sin(t*4.2)*.17,b=s.air?.10+sin(t*13-1)*.40:.22+sin(t*4.2-1)*.20;for(const[x,y,q]of wing){x.rotation.z=q*a;y.rotation.z=b}}
    if(k==='bolt'){bt-=dt;if(bt<=0){bt=rr(.035,.09);zap()}bolt.material.opacity=.55+.45*R();if(on&&R()<.25){place(s.s-.35,s.x+rr(-.12,.12),s.h+.05,P);puff(P,1,[.8,1.7,3.2],2,.026,2.2,s.v*.7)}}
    if(on){if(k==='leaf'||k==='ice')shed(k,s,dt);
      if(k==='ice'&&R()<.5&&!s.air){place(s.s-.5,s.x+rr(-.12,.12),.05,P);puff(P,1,[.80,.92,1],.5,.26,.5,s.v*.4,1)}
      if(k==='water'&&!s.air){place(s.s-.36,s.x+(R()<.5?-.1:.1),.05,P);puff(P,2,[.12,.62,1.1],1.0,.075,2.1,s.v*.55);if(R()<.35)puff(P,1,[.62,.82,.92],.6,.20,.8,s.v*.45,1)}
      if(k==='spark'&&!s.air&&R()<.7){place(s.s-.36,s.x+(R()<.5?-.1:.1),.04,P);puff(P,1,[3.2,.5,.08],1.1,.03,1.8,s.v*.62)}}
    const q=GL[k];glow.visible=!!q&&s.vis;if(glow.visible){const e=(k==='bolt'?.55+R()*.45:k==='neon'?.8+.2*sin(t*3):1)*Math.max(0,1-s.h*.55)*(k==='rocket'?.6:1);glow.material.color.setRGB(q[0]*e*.7,q[1]*e*.7,q[2]*e*.7);glow.position.y=.035-s.h;glow.position.z=k==='rocket'?.55:0}
    const r=RB[k];rib.visible=!!r&&on;if(rib.visible)ribbon(r,s,t);
    let n=0;for(const b of BL){if(b.l<=0)continue;b.l-=dt;b.v.y-=2.6*dt;b.v.multiplyScalar(1-dt*.35);b.p.addScaledVector(b.v,dt);b.r.x+=dt*7;b.r.z+=dt*5}
    BL.forEach((b,i)=>{O.position.copy(b.p);O.rotation.set(b.r.x,b.r.y,b.r.z);O.scale.setScalar(b.l>0&&s.vis?b.z*Math.min(1,b.l*3):0);O.updateMatrix();bits.setMatrixAt(i,O.matrix)});bits.instanceMatrix.needsUpdate=true;bits.visible=k==='leaf'||k==='ice';
    return lift}
  return{set,step,mat:M,get k(){return k}}}
