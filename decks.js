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
  const zap=(q=1)=>{for(let b=0;b<NB;b++){const s=b%2?1:-1,x0=s*.13,z0=-.36,z1=.36,amp=b<2?.05:.09,hid=R()<.25;for(let i=0;i<NS;i++){const t=i/(NS-1),e=sin(t*PI),x=x0+s*e*rr(0,amp*q),y=.165+e*rr(-.09,.12),z=z0+(z1-z0)*t+e*rr(-.04,.04),w=hid?0:.006;bp.set([x-w,y+w,z,x+w,y-w,z],(b*NS+i)*6)}}bg.attributes.position.needsUpdate=true};

  /* ---- pahalı kaykaylar ---- */
  const lit=(geo,r,gg,b,o=1)=>new T.Mesh(geo,light(r,gg,b,o)),fin=(pts,d)=>{const s=new T.Shape();pts.forEach((p,i)=>i?s.quadraticCurveTo(p[2]??p[0],p[3]??p[1],p[0],p[1]):s.moveTo(p[0],p[1]));return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2,curveSegments:8}).translate(0,0,-d/2)};
  const A={}; // hareketli parçalar
  /* köpük: arkada iki üfleme halkası, üstte duran baloncuklar */
  const bubM=new T.MeshStandardMaterial({color:'#dff4ff',roughness:.05,metalness:.1,transparent:true,opacity:.42,depthWrite:false});
  {const o=grp('bubble');for(const s of[-1,1])o.add(pos(solid(new T.TorusGeometry(.062,.011,10,28),s>0?'#ff7fc0':'#6fd6ff',.25,.1),s*.095,.235,.47),pos(solid(new T.CylinderGeometry(.009,.009,.07,8),'#ffffff',.3,.1),s*.095,.145,.47));A.bub=[[-.10,.17,.40,.035],[.11,.165,.38,.03],[.0,.175,.49,.045],[.10,.16,-.47,.03],[-.08,.165,-.48,.036]].map(([x,y,z,r])=>{const m=pos(new T.Mesh(new T.SphereGeometry(r,14,10),bubM),x,y,z);o.add(m);return m})}
  /* köpekbalığı: sırt yüzgeci, sallanan kuyruk, yan yüzgeçler, burunda gözler ve dişler */
  {const o=grp('shark'),c='#5f7f96',f=fin([[.13,0],[-.10,.27,.05,.10],[-.12,0,-.04,.12],[.13,0,0,0]],.02);f.rotateY(PI/2);o.add(pos(solid(f,c,.45),0,.12,.40));
    const t=new T.Group();t.position.set(0,.12,.52);const q=fin([[0,-.03],[-.20,.20,-.07,.02],[-.10,.02,-.10,.10],[-.17,-.09,-.10,-.02],[0,-.03,-.06,-.07]],.018);q.rotateY(PI/2);t.add(solid(q,c,.45));o.add(t);A.tail=t;
    for(const s of[-1,1]){const p=fin([[0,.09],[.24,-.10,.15,.07],[0,-.07,.10,-.05],[0,.09,0,0]],.014);p.rotateX(-PI/2);const m=solid(p,c,.45);m.position.set(s*.11,.108,-.05);m.scale.x=s;m.rotation.z=-s*.18;o.add(m,pos(solid(new T.SphereGeometry(.019,10,8),'#0c1218',.1),s*.075,.165,-.43));for(let i=0;i<4;i++)o.add(pos(solid(new T.ConeGeometry(.012,.034,4).rotateX(PI),'#ffffff',.3),s*(.018+i*.024),.095,-.525+i*i*.0055))}}
  /* ritim: iki yanda müzikle oynayan çubuklar */
  {const o=grp('beat');A.bar=[];const cs=[[.1,1.7,.6],[.2,1.8,1.2],[.2,1.1,2],[.7,.4,2.1],[1.7,.3,1.8],[2,.3,.8],[2.1,.9,.2],[2,1.6,.2]];for(const s of[-1,1])for(let i=0;i<8;i++){const m=new T.Mesh(new T.BoxGeometry(.018,1,.05).translate(0,.5,0),new T.MeshBasicMaterial({color:new T.Color(...cs[i].map(x=>Math.pow(x/2,1.6)*1.25)),fog:false}));m.position.set(s*.142,.125,-.30+i*.086);o.add(m);A.bar.push([m,i+(s>0?0:3)])}o.add(pos(solid(new T.BoxGeometry(.03,.02,.74),'#15181d',.3,.6),.142,.115,0),pos(solid(new T.BoxGeometry(.03,.02,.74),'#15181d',.3,.6),-.142,.115,0))}
  /* hayalet: arkadan uçan üç minik hayalet */
  {const o=grp('ghost');A.gho=[];const g=new T.CylinderGeometry(.062,.085,.15,20,5,true).translate(0,-.075,0),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<-.14)p.setY(i,-.15+.022*sin(Math.atan2(p.getX(i),p.getZ(i))*6));
    const w=new T.MeshBasicMaterial({color:new T.Color(.45,1.0,.80),transparent:true,opacity:.6,depthWrite:false,side:T.DoubleSide,fog:false}),e=new T.MeshBasicMaterial({color:0x10222a});
    for(let i=0;i<3;i++){const m=new T.Group();add(m,new T.Mesh(g,w),new T.Mesh(new T.SphereGeometry(.062,20,10,0,PI*2,0,PI/2),w));for(const z of[-1,1])for(const s of[-1,1])m.add(pos(new T.Mesh(new T.SphereGeometry(.013,8,6),e),s*.024,-.008,z*.058));m.scale.setScalar(1.15-.18*i);o.add(m);A.gho.push(m)}}
  /* lav: çatlakları yanan kayalar */
  {const o=grp('lava');A.lava=light(2.6,.62,.06);for(const s of[-1,1]){for(let i=0;i<7;i++){const q=new T.DodecahedronGeometry(.052+.014*((i*7+s)%3)/2,0),m=solid(q,'#2c2320',.9);m.position.set(s*.145,.108+.012*(i%2),-.36+i*.12);m.rotation.set(i,i*2,s);m.scale.set(.75,.8,1.05);o.add(m)}const m=new T.Mesh(new T.BoxGeometry(.030,.05,.80),A.lava);o.add(pos(m,s*.138,.112,0))}
    for(const[x,z,h]of[[0,.50,.17],[-.07,.47,.12],[.075,.47,.13]]){const m=solid(new T.ConeGeometry(.045,h,6),'#2c2320',.9);m.position.set(x,.13+h/2,z);m.rotation.x=.45;o.add(m);const t=new T.Mesh(new T.SphereGeometry(.02,8,6),A.lava);t.position.set(x,.13+h*.95,z+h*.24);o.add(t)}}
  /* pervane: arkada dönen fan */
  {const o=grp('fan'),r=new T.Group();r.position.set(0,.285,.56);add(r,solid(new T.TorusGeometry(.17,.016,10,36),'#e8792a',.35,.3),solid(new T.CylinderGeometry(.03,.03,.09,14).rotateX(PI/2),'#2a3036',.3,.8));for(let i=0;i<3;i++){const b=solid(new T.CylinderGeometry(.006,.006,.34,6),'#8b949c',.3,.9);b.rotation.z=i*PI/3;b.position.z=.05;r.add(b)}
    const f=new T.Group();for(let i=0;i<5;i++){const b=solid(new T.BoxGeometry(.045,.135,.008).translate(0,.085,0),i%2?'#fff6e6':'#ffc52e',.4,.1);const h=new T.Group();b.rotation.y=.55;h.add(b);h.rotation.z=i*PI*.4;f.add(h)}r.add(f);A.fan=f;A.disc=lit(new T.CircleGeometry(.158,28),.5,.7,.8,.0);r.add(A.disc);o.add(r);for(const s of[-1,1]){const l=solid(new T.CylinderGeometry(.011,.011,.17,8),'#2a3036',.3,.8);l.position.set(s*.07,.17,.50);l.rotation.set(.45,0,s*.2);o.add(l)}}
  /* kuyruklu yıldız: arkada parlayan çekirdek ve uzun kuyruk */
  {const o=grp('comet');A.com=new T.Group();A.com.position.set(0,.19,.50);const c1=flame(.085,.95,[.10,.35,1.5]),c2=flame(.045,.6,[.5,.7,1.3]);add(A.com,lit(new T.IcosahedronGeometry(.062,1),1.1,1.1,.8,.9),c1,c2);A.cf=[c1,c2];o.add(A.com);for(const s of[-1,1])o.add(pos(solid(new T.ConeGeometry(.022,.36,8).rotateX(-PI/2),'#dfe8ff',.2,.7),s*.135,.125,.14))}
  /* ejder: burunda baş, sırtta dikenler, zar kanatlar, ağızdan alev */
  {const o=grp('dragon'),g1='#2f7d3a',g2='#1c5228',h=new T.Group();h.position.set(0,.175,-.50);
    add(h,pos(solid(new T.SphereGeometry(.082,18,12).scale(.95,.72,1.1),g1,.55),0,0,0),pos(solid(new T.BoxGeometry(.085,.045,.13,3,2,3),g1,.55),0,-.002,-.105),pos(solid(new T.BoxGeometry(.075,.018,.11),g2,.6),0,-.042,-.09));
    for(const s of[-1,1]){const k=solid(new T.ConeGeometry(.018,.15,8).translate(0,.075,0),'#efe2bf',.4);k.position.set(s*.045,.035,.03);k.rotation.set(1.05,0,-s*.35);h.add(k,pos(lit(new T.SphereGeometry(.014,8,6),2.6,1.5,.1),s*.05,.028,-.055),pos(solid(new T.SphereGeometry(.012,8,6),g2,.5),s*.026,.024,-.165));for(let i=0;i<2;i++)h.add(pos(solid(new T.ConeGeometry(.007,.024,5).rotateX(PI),'#ffffff',.3),s*.034,-.03,-.15+i*.03))}
    A.mouth=flame(.05,.5,[2.4,.8,.1]);A.mouth.rotation.y=PI;A.mouth.position.set(0,-.02,-.16);h.add(A.mouth);A.head=h;o.add(h);
    for(let i=0;i<4;i++){const k=solid(new T.ConeGeometry(.022,.10-.012*i,5),'#efe2bf',.45);k.position.set(0,.175,.36+i*.062);k.rotation.x=.5;o.add(k)}const t=new T.Group();t.position.set(0,.13,.54);t.add(solid(new T.ConeGeometry(.045,.34,8).rotateX(PI/2).translate(0,0,.17),g1,.55),pos(solid(new T.OctahedronGeometry(.05).scale(1,.3,1.3),'#e8b23a',.4,.3),0,0,.36));o.add(t);A.dt=t;
    A.dw=[];const mem=(l,w)=>{const s=new T.Shape();s.moveTo(0,-.05);s.lineTo(l,-.05-.04);s.quadraticCurveTo(l*.86,w*.35,l*.92,w*.72);s.quadraticCurveTo(l*.62,w*.5,l*.5,w);s.quadraticCurveTo(l*.25,w*.62,0,w*.86);return new T.ShapeGeometry(s,6).rotateX(PI/2)};
    for(const s of[-1,1]){const a=new T.Group(),b=new T.Group();a.position.set(s*.11,.125,.02);a.scale.x=s;b.position.x=.26;a.add(solid(mem(.27,.24),'#b3472a',.6),solid(new T.CapsuleGeometry(.013,.24,4,8).rotateZ(PI/2).translate(.13,0,-.07),g2,.5),b);b.add(solid(mem(.36,.22),'#c9592f',.6),solid(new T.CapsuleGeometry(.010,.32,4,8).rotateZ(PI/2).translate(.17,0,-.07),g2,.5));o.add(a);A.dw.push([a,b,s])}}
  /* galaksi: kaykayın çevresinde dönen gezegenler */
  {const o=grp('galaxy');A.pl=[];const c=new T.Group();c.position.y=.20;o.add(c);[['#e0874a',.050,.44],['#5b9be0',.038,.52],['#d9c089',.058,.60],['#b06fd0',.030,.40],['#7fd0a0',.026,.56]].forEach(([k,r,d],i)=>{const m=new T.Group();m.add(solid(new T.SphereGeometry(r,18,14),k,.6,0,.12));if(i===2){const q=solid(new T.TorusGeometry(r*1.75,.010,6,36).scale(1,1,.4),'#f0e2c0',.5);q.rotation.x=1.2;m.add(q)}c.add(m);A.pl.push([m,d,i])});const e=lit(new T.TorusGeometry(.50,.0035,6,72).rotateX(PI/2),.7,.35,1.6,.8);c.add(e);A.gal=c}
  /* efsane: altın halkalar içinde süzülür */
  {const o=grp('legend');A.ring=[];for(const[r,w]of[[.60,.012],[.52,.009],[.68,.007]]){const m=new T.Group();m.add(solid(new T.TorusGeometry(r,w,8,72),'#f0b93a',.18,1,.12));for(let i=0;i<4;i++){const a=i*PI/2;m.add(pos(lit(new T.OctahedronGeometry(w*2.6),2.4,1.8,.7),Math.cos(a)*r,Math.sin(a)*r,0))}m.position.y=.14;o.add(m);A.ring.push(m)}
    for(const s of[-1,1])for(let i=0;i<4;i++){const f=solid(new T.ConeGeometry(.020,.17-.02*i,4).translate(0,.08,0),'#f0b93a',.2,1);f.position.set(s*(.05+i*.025),.13,.46-i*.03);f.rotation.set(.7,0,-s*(.15+i*.28));o.add(f)}
    for(const z of[-.26,.26]){o.add(pos(solid(new T.CylinderGeometry(.095,.07,.04,24),'#f0b93a',.2,1),0,.082,z));const f=flame(.075,.22,[1.9,1.2,.25]);f.rotation.x=PI/2;f.position.set(0,.06,z);o.add(f);jets.push(f)}}

  /* yerdeki ışık havuzu */
  const cv=document.createElement('canvas');cv.width=cv.height=64;{const x=cv.getContext('2d'),q=x.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.4,'#777');q.addColorStop(1,'#000');x.fillStyle=q;x.fillRect(0,0,64,64)}
  const glow=new T.Mesh(new T.PlaneGeometry(.80,1.65).rotateX(-PI/2),Object.assign(light(1,1,1),{map:new T.CanvasTexture(cv)}));glow.visible=false;glow.renderOrder=3;hero.add(glow);

  /* arkadan uzayan şerit */
  const N=18,B=6,rg=new T.BufferGeometry(),rp=new Float32Array(N*B*2*3),rc=new Float32Array(N*B*2*4),ri=[];for(let i=0;i<N-1;i++)for(let b=0;b<B;b++){const q=(i*B+b)*2,n=q+B*2;ri.push(q,q+1,n,q+1,n+1,n)}
  rg.setAttribute('position',new T.BufferAttribute(rp,3));rg.setAttribute('color',new T.BufferAttribute(rc,4));rg.setIndex(ri);
  const rib=new T.Mesh(rg,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}));rib.frustumCulled=false;rib.visible=false;rib.renderOrder=4;scene.add(rib);
  const RAIN=[[1,.06,.05],[1,.36,.03],[1,.85,.05],[.08,.75,.16],[.06,.35,1],[.5,.1,.95]],RB={rainbow:{c:RAIN,w:.34,a:.85,g:1.25},sun:{c:[[1,.45,.05],[1,.62,.10],[1,.85,.3],[1,.85,.3],[1,.62,.10],[1,.45,.05]],w:.20,a:.6,g:1.9},neon:{c:[[.9,.1,1],[.6,.1,1],[0,0,0],[0,0,0],[.6,.1,1],[.9,.1,1]],w:.24,a:.8,g:2.2}};
  const his=[],P=V(),L=V();
  function ribbon(q,s,t,G=.3){
    place(s.s-.42,s.x,s.h+.10+s.lift,P);at(s.s);L.set(cos(F.h),F.b||0,sin(F.h));
    if(!his.length||his[0].p.distanceTo(P)>4){his.length=0;for(let i=0;i<N;i++){const e={p:V(),l:L.clone()};place(s.s-.42-i*G,s.x,s.h+.10,e.p);his.push(e)}}
    his[0].p.copy(P);his[0].l.copy(L);if(his[0].p.distanceTo(his[1].p)>G){const e=his.pop();e.p.copy(P);e.l.copy(L);his.unshift(e)}
    for(let i=0;i<N;i++){const e=his[i],k=i/(N-1),al=q.a*(1-k)**1.4*Math.min(1,i*.5+.4),w=q.w*(1+k*.5),y=sin(t*7-i*.8)*.05*k;for(let b=0;b<B;b++)for(let j=0;j<2;j++){const u=((b+j)/B-.5)*w,o=((i*B+b)*2+j),c=q.c[b];rp[o*3]=e.p.x+e.l.x*u;rp[o*3+1]=e.p.y+e.l.y*u+y;rp[o*3+2]=e.p.z+e.l.z*u;rc[o*4]=c[0]*q.g;rc[o*4+1]=c[1]*q.g;rc[o*4+2]=c[2]*q.g;rc[o*4+3]=c[0]+c[1]+c[2]?al*(q.soft?[.0,.45,.8,1,.8,.45,.0][b+j]:1):0}}
    rg.attributes.position.needsUpdate=rg.attributes.color.needsUpdate=true}

  /* savrulan parçalar: yaprak, buz, baloncuk, yıldız, kor, nota */
  const NL=30,lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,-.05, .024,.006,0, 0,0,.05, -.024,.006,0]),3));lg.setAttribute('normal',new T.BufferAttribute(new Float32Array([0,1,0,0,1,0,0,1,0,0,1,0]),3));lg.setIndex([0,2,1,0,3,2]);
  const shp=f=>{const s=new T.Shape();f(s);return new T.ShapeGeometry(s,5)},starG=shp(s=>{for(let i=0;i<10;i++){const a=i*PI/5,r=i%2?.018:.044;i?s.lineTo(sin(a)*r,cos(a)*r):s.moveTo(0,r)}}),noteG=shp(s=>{s.absellipse(-.012,-.04,.022,.016,0,PI*2);s.moveTo(.004,-.04);s.lineTo(.004,.05);s.lineTo(.04,.03);s.lineTo(.04,.012);s.lineTo(.012,.028);s.lineTo(.012,-.04)});
  const matte=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.6}),glowM=new T.MeshBasicMaterial({side:T.DoubleSide,fog:false,transparent:true,opacity:.95}),hot=a=>a.map(c=>new T.Color(...c));
  const SH={leaf:{g:lg,m:matte,n:20,y:-2.6,c:['#5c8a2e','#7da23a','#c9862b','#b5512a','#3f6d2a'].map(c=>C(c))},ice:{g:lg,m:matte,n:12,y:-2.6,c:['#c9f1ff','#8fd8ff','#ffffff'].map(c=>C(c))},
    bubble:{g:new T.SphereGeometry(.036,12,8),m:bubM,n:11,y:.9,c:hot([[1,.75,.95],[.7,.95,1],[1,1,1]])},beat:{g:noteG,m:glowM,n:7,y:.5,c:hot([[.05,1.1,.3],[1.2,.06,.9],[.06,.35,1.3]])},
    lava:{g:lg,m:glowM,n:16,y:-1,z:.6,c:hot([[2.6,.6,.06],[2.4,1.2,.15],[1.4,.2,.02]])},comet:{g:starG,m:glowM,n:14,y:-.6,c:hot([[1.3,.85,.12],[.12,.4,1.4],[1.1,1.1,1]])},galaxy:{g:starG,m:glowM,n:15,y:0,c:hot([[.6,.12,1.4],[.08,.45,1.4],[1.4,.35,.9]])},
    dragon:{g:lg,m:glowM,n:12,y:-.5,z:.6,c:hot([[2.4,.8,.1],[1,1.8,.2]])},legend:{g:starG,m:glowM,n:18,y:-.3,c:hot([[1.4,.75,.06],[1.3,1.1,.4]])}};
  const bits=new T.InstancedMesh(lg,matte,NL),BL=[],O=new T.Object3D();bits.frustumCulled=false;for(let i=0;i<NL;i++){BL.push({l:0,p:V(),v:V(),r:V(),z:1});bits.setColorAt(i,new T.Color(1,1,1))}scene.add(bits);let li=0,la=0;
  function shed(h,s,dt,E){la+=dt*h.n*(.8+.22*E);while(la>1){la--;const q=BL[li];place(s.s-.4,s.x+rr(-.16,.16),s.h+s.lift+.08+rr(0,.12),q.p);at(s.s);const kv=s.v*rr(.74,.92);q.v.set(sin(F.h)*kv+rr(-.8,.8),F.sl*kv+(h.y<-2?rr(.7,2.1):rr(.1,1)),-cos(F.h)*kv+rr(-.8,.8));q.r.set(R()*6,R()*6,R()*6);q.l=rr(.7,1.2);q.z=rr(1.1,2)*(h.z||1);const p=h.c;bits.setColorAt(li,p[R()*p.length|0]);bits.instanceColor.needsUpdate=true;li=(li+1)%NL}}

  /* ---- hızla büyüyen güç ----
     E: 0..5. 110, 150, 190, 230 ve 270 km/sa'de bir basamak artar; kaykayın fiyatı en çok kaça çıkacağını belirler.
     1: iz ve ışık  2: iz çevresinde dönen şeritler  3: arkada açılan halkalar  4: burunda enerji yayı  5: dört şerit, tam güç */
  const X={'':[[1.6,.35,.15],[1.8,1,.2]],water:[[.15,.8,1.6],[.7,1.3,1.6]],sun:[[2,.9,.15],[2,1.5,.5]],neon:[[1.7,.2,1.9],[.7,.3,2.1]],leaf:[[.35,1.2,.2],[1.3,.9,.2]],spark:[[2,.35,.06],[2,1,.2]],ice:[[.4,1.1,1.8],[1.2,1.5,1.8]],rainbow:[[1.7,.3,1],[.2,1,1.8]],bolt:[[.4,1,2.2],[1.3,1.5,2.2]],wing:[[1.8,1.2,.35],[1.6,1.5,1.2]],rocket:[[2.2,.6,.1],[2.2,1.4,.3]],hover:[[.2,1.2,1.8],[.9,1.6,1.9]],bubble:[[1.7,.5,1.1],[.5,1.2,1.8]],shark:[[.1,.6,1.5],[.7,1.2,1.6]],beat:[[.2,1.6,.7],[1.7,.2,1.4]],ghost:[[.35,1.5,1],[1,1.6,1.5]],lava:[[2.4,.5,.05],[2.2,1.2,.2]],fan:[[.5,1.1,1.5],[1.2,1.5,1.7]],comet:[[.5,.9,2.2],[1.8,1.6,1]],dragon:[[.8,1.8,.15],[2.2,.7,.1]],galaxy:[[1.1,.3,2.2],[.3,.9,2.2]],legend:[[2.2,1.4,.3],[2.2,2,1.2]]};
  const pure={};for(const q in X)pure[q]=X[q].map(c=>{const m=Math.max(...c);return c.map(v=>Math.pow(v/m,1.7)*1.05)});
  const st=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
  /* dönen şeritler */
  const HS=4,hg=new T.BufferGeometry(),hp=new Float32Array(HS*N*2*3),hc=new Float32Array(HS*N*2*4),hx=[];for(let b=0;b<HS;b++)for(let i=0;i<N-1;i++){const q=(b*N+i)*2;hx.push(q,q+1,q+2,q+1,q+3,q+2)}hg.setAttribute('position',new T.BufferAttribute(hp,3));hg.setAttribute('color',new T.BufferAttribute(hc,4));hg.setIndex(hx);const hel=new T.Mesh(hg,rib.material);hel.frustumCulled=false;hel.visible=false;hel.renderOrder=5;scene.add(hel);
  function helix(c,E,t){const m=st(1.4,2.4,E),m2=st(4.1,4.9,E),w=.020+.006*E;for(let b=0;b<HS;b++){const al=b<2?m:m2,q=c[b%2];for(let i=0;i<N;i++){const e=his[i],k=i/(N-1),a=t*8-i*.62+b*PI*(b<2?1:1)+(b>1?PI/2:0),r=.10+(.16+.05*E)*k,x=Math.cos(a)*r,y=Math.max(-.05,Math.sin(a)*r+.06),o=(b*N+i)*2,f=al*.9*(1-k)**1.2*Math.min(1,i*.6);for(let j=0;j<2;j++){const u=x+(j-.5)*w*2,n=o+j;hp[n*3]=e.p.x+e.l.x*u;hp[n*3+1]=e.p.y+y+(j-.5)*w;hp[n*3+2]=e.p.z+e.l.z*u;hc.set([q[0],q[1],q[2],f],n*4)}}}hg.attributes.position.needsUpdate=hg.attributes.color.needsUpdate=true}
  /* açılan halkalar */
  const RN=6,rgm=new T.TorusGeometry(1,.018,6,48),RI=Array.from({length:RN},()=>{const m=new T.Mesh(rgm,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,fog:false}));m.visible=false;scene.add(m);return{m,l:0,v:V()}});let ra=0,rn=0;
  function rings(c,E,s,dt){const on=st(2.5,3.1,E);if(on>0&&s.on){ra+=dt*(1.6+E*.8)*on;if(ra>1){ra=0;const r=RI[rn=(rn+1)%RN];place(s.s-.6,s.x,s.h+s.lift+.22,r.m.position);at(s.s);r.m.rotation.set(0,-F.h,0);r.v.set(sin(F.h),F.sl,-cos(F.h)).multiplyScalar(s.v*.86);r.l=1;r.q=c[rn%2]}}
    for(const r of RI){if(r.l<=0){r.m.visible=false;continue}r.l-=dt*2.4;const k=1-Math.max(0,r.l);r.m.visible=s.vis&&r.l>0;r.m.position.addScaledVector(r.v,dt);r.m.scale.setScalar(.16+.62*Math.sqrt(k));r.m.material.color.setRGB(...r.q);r.m.material.opacity=.75*(1-k)**1.3}}
  /* burundaki enerji yayı */
  const BN=26,bow=(()=>{const g=new T.BufferGeometry(),p=[],c=[],x=[];for(let i=0;i<BN;i++){const u=i/(BN-1)*2-1,a=Math.abs(u),X=u*.42,z=-.72+1.55*a*a,h=.20*(1-a*.55);for(let j=0;j<2;j++){p.push(X*(j?1.12:1),j?.05+h:.03,z+(j?.05:0));const e=(1-a)**.9*(j?.05:1);c.push(e,e,e,1)}if(i<BN-1){const q=i*2;x.push(q,q+1,q+2,q+1,q+3,q+2)}}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,4));g.setIndex(x);const m=light(1,1,1);m.vertexColors=true;const o=new T.Mesh(g,m);o.visible=false;o.frustumCulled=false;hero.add(o);return o})();

  let k='',HOV=0,D={k:'',lv:0},E=0,stage=0;const GL={hover:[.10,.75,1.1],neon:[.85,.12,1.2],bolt:[.25,.55,1.1],spark:[1.1,.12,.05],rocket:[.9,.32,.06],legend:[1.1,.7,.15],lava:[1.2,.28,.03],galaxy:[.5,.15,1.1]};
  const auto={};
  function set(d){D=d;const n=d.k||'';if(n===k)return;k=n;for(const q in G)G[q].visible=q===k;const h=k==='hover'||k==='legend';bodyMesh.geometry=h?noTruck:withTruck;for(const w of wheels)w.visible=!h;his.length=0;la=0;E=stage=0;const q=SH[k];for(const b of BL)b.l=0;if(q){bits.geometry=q.g;bits.material=q.m}}
  const flap=(W,s,t,a0,sp)=>{const a=s.air?.42+sin(t*13)*.38:a0+sin(t*sp)*.17,b=s.air?.10+sin(t*13-1)*.40:.22+sin(t*sp-1)*.20;for(const[x,y,q]of W){x.rotation.z=q*a;y.rotation.z=b}};
  /* tekerlek hizasından tek parçacık */
  const drop=(s,c,v,z,l,dy=.05,o,back=.36)=>{place(s.s-back,s.x+rr(-.12,.12),s.h+s.lift+dy,P);puff(P,1,c,v,z,l,s.v*.6,o)};
  function step(dt,s){ // s: yol, yan, yükseklik, hız, km/sa, zaman, çömelme gücü, havada mı, açık mı
    const t=s.t,on=s.on;HOV+=((k==='hover'||k==='legend'?1:0)-HOV)*(1-Math.exp(-dt*6));
    const lift=HOV*(.17+sin(t*2.3)*.028);s.lift=lift;
    E+=(Math.min(D.lv||0,Math.max(0,(s.km-70)/40))-E)*(1-Math.exp(-dt*2.5));const c=X[k];
    const pw=Math.min(2.1,.45+s.v*.014+s.push*.5+(s.boost?.7:0)+E*.12);
    if(k==='hover'||k==='legend')jets.forEach((f,i)=>f.scale.set(1,1,.8+.25*sin(t*31+i*2)+pw*.4));
    if(k==='rocket'){fires.forEach((f,i)=>{const q=1+E*.10+.10*sin(t*47+i*1.7)+.08*sin(t*83+i);f.scale.set(q,q,pw*(1+.16*sin(t*61+i*2.3)))});if(on&&R()<.35){place(s.s-.95-pw*.3,s.x+(R()<.5?-.23:.23),s.h+.14,P);puff(P,1,[.42,.42,.44],.35,.32,.7,s.v*.55,1)}}
    if(k==='wing')flap(wing,s,t,.34,4.2+E*.5);
    if(k==='bolt'){bt-=dt;if(bt<=0){bt=rr(.035,.09);zap(1+E*.35)}bolt.material.opacity=.55+.45*R();if(on&&R()<.25+E*.1){place(s.s-.35,s.x+rr(-.12,.12),s.h+.05,P);puff(P,1,[.8,1.7,3.2],2,.026,2.2,s.v*.7)}}
    if(k==='bubble')A.bub.forEach((m,i)=>m.scale.setScalar(1+.12*sin(t*3+i*2)));
    if(k==='shark'){A.tail.rotation.y=sin(t*(5+E))*.42;if(on&&!s.air)for(const q of[-1,1])if(R()<.35+E*.12){place(s.s-.2,s.x+q*.16,.05,P);puff(P,1,[.55,.85,1],1.3,.09+.02*E,1.3+E*.25,s.v*.6,1)}}
    if(k==='beat'){const b=Math.pow(Math.max(0,sin(t*7.5)),6);for(const[m,i]of A.bar)m.scale.y=.025+(.05+.025*E)*(.5+.5*sin(t*(6+i%3*2.1)+i*1.9))+.05*b}
    if(k==='ghost')A.gho.forEach((m,i)=>{const a=t*1.8+i*2.1;m.position.set(sin(a)*(.10+.08*i),.36+.10*i+sin(t*3+i)*.035,.62+.20*i+E*.05);m.rotation.set(.25+E*.05,sin(a+1)*.4,sin(a)*.25)});
    if(k==='lava'){const q=.75+.25*sin(t*4)+E*.09;A.lava.color.setRGB(2.4*q,.55*q,.05*q);if(on&&R()<.4+E*.1)drop(s,[3,.7,.08],1.2,.035,1.9)}
    if(k==='fan'){A.fan.rotation.z-=dt*(14+s.km*.14);A.disc.material.opacity=Math.min(.28,s.km*.0011);if(on&&R()<.4)drop(s,[.80,.88,.92],.4,.13,.6,.28,1,.8)}
    if(k==='comet'){A.com.children[0].rotation.y=t*3;A.cf.forEach((f,i)=>{const q=1+.07*sin(t*41+i*2)+E*.05;f.scale.set(q,q,.45+pw*.45+.05*sin(t*53+i))})}
    if(k==='dragon'){flap(A.dw,s,t,.40,4+E*.5);A.dt.rotation.y=sin(t*4)*.35;A.dt.rotation.x=-.25+sin(t*2.6)*.1;A.head.rotation.y=sin(t*1.7)*.16;const f=st(1.5,3,E)*(.8+.2*sin(t*47))+(s.boost?.5:0);A.mouth.visible=f>.02;A.mouth.scale.set(.6+f*.5,.6+f*.5,Math.max(.01,f))}
    if(k==='galaxy'){A.gal.rotation.z=.16*sin(t*.7);for(const[m,d,i]of A.pl){const a=t*(1.3+.35*i+E*.25)+i*1.7;m.position.set(Math.cos(a)*d,.05*sin(a*2+i),Math.sin(a)*d*1.15);m.rotation.y=t*2}}
    if(k==='legend')A.ring.forEach((m,i)=>{const w=1+E*.35;m.rotation.set(PI/2+.32*sin(t*.9*w+i*2.1),.32*Math.cos(t*.8*w+i*2.1),t*w*(i%2?-1:1))});
    if(on){const h=SH[k];if(h)shed(h,s,dt,E);
      if(k==='ice'&&R()<.5&&!s.air){place(s.s-.5,s.x+rr(-.12,.12),.05,P);puff(P,1,[.80,.92,1],.5,.26,.5,s.v*.4,1)}
      if(k==='water'&&!s.air){place(s.s-.36,s.x+(R()<.5?-.1:.1),.05,P);puff(P,2,[.12,.62,1.1],1.0+E*.25,.075,2.1+E*.3,s.v*.55);if(R()<.35)puff(P,1,[.62,.82,.92],.6,.20,.8,s.v*.45,1)}
      if(k==='spark'&&!s.air&&R()<.7){place(s.s-.36,s.x+(R()<.5?-.1:.1),.04,P);puff(P,1+(R()<E*.3?1:0),[3.2,.5,.08],1.1+E*.3,.03,1.8+E*.3,s.v*.62)}
      if(E>.6&&R()<E*.13)drop(s,c[R()<.5?0:1].map(x=>x*1.4),1.1,.03,1.5,.12);
      const n=Math.floor(E+.15);if(n>stage){place(s.s-.3,s.x,s.h+s.lift+.12,P);puff(P,8+n*3,c[1].map(x=>x*1.3),2.4,.045,2.2,s.v*.85)}stage=n}
    const g=GL[k]||c[0],own=GL[k]?1:0,gi=Math.max(own,st(.6,1.4,E)*.40)+E*.07*Math.min(1,E);glow.visible=s.vis&&gi>.02;if(glow.visible){const e=(k==='bolt'?.55+R()*.45:k==='neon'?.8+.2*sin(t*3):1)*Math.max(0,1-s.h*.55)*(k==='rocket'?.6:1)*gi*.7;glow.material.color.setRGB(g[0]*e,g[1]*e,g[2]*e);glow.scale.setScalar(1+E*.09);glow.position.y=.035-s.h;glow.position.z=k==='rocket'?.55:0}
    /* iz: kendi izi olanda hızla genişler, olmayanda birinci basamakta doğar */
    let r=RB[k];if(!r){const q=auto[k]||(auto[k]={c:[0,0,1,1,0,0].map(i=>pure[k][i]),g:1,soft:1});q.w=.07+.032*E;q.a=.8*st(.35,1.4,E);r=q}else r={c:r.c,g:r.g,w:r.w*(1+.16*E),a:Math.min(.95,r.a*(1+.05*E))};
    rib.visible=on&&r.a>.02;hel.visible=on&&E>1.4;if(rib.visible||hel.visible){ribbon(r,s,t,.24+.012*E);if(hel.visible)helix(pure[k],E,t)}
    rings(pure[k],E,s,dt);
    const bo=st(3.3,4.1,E)*(s.air?.5:1);bow.visible=s.vis&&bo>.02;if(bow.visible){const q=bo*(.30+.08*sin(t*37)+.05*sin(t*61));bow.material.color.setRGB(c[0][0]*q,c[0][1]*q,c[0][2]*q);bow.scale.set(1+.03*sin(t*29),1+.16*sin(t*43),1);bow.position.y=lift}
    const h=SH[k];if(h){for(const b of BL){if(b.l<=0)continue;b.l-=dt;b.v.y+=h.y*dt;b.v.multiplyScalar(1-dt*.35);b.p.addScaledVector(b.v,dt);b.r.x+=dt*7;b.r.z+=dt*5}
      BL.forEach((b,i)=>{O.position.copy(b.p);O.rotation.set(b.r.x,b.r.y,b.r.z);O.scale.setScalar(b.l>0&&s.vis?b.z*Math.min(1,b.l*3):0);O.updateMatrix();bits.setMatrixAt(i,O.matrix)});bits.instanceMatrix.needsUpdate=true}bits.visible=!!h;
    return lift}
  return{set,step,mat:M,get k(){return k},get E(){return E}}}
