/* models.js içindeki paketleri Three.js geometrisine çevirir */
const unb=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
const toLin=new Float32Array(256).map((_,i)=>{const c=i/255;return c<.04045?c/12.92:((c+.055)/1.055)**2.4});
function modelGeo(d){
  const g=new THREE.BufferGeometry(),q=unb(d.p,Uint16Array),p=new Float32Array(q.length),c=unb(d.c,Uint8Array),col=new Float32Array(c.length);
  for(let i=0;i<q.length;i++){p[i]=q[i]*d.sc+d.lo[i%3];col[i]=toLin[c[i]]}
  const B=(a,n,k)=>new THREE.BufferAttribute(a,n,k);
  g.setAttribute('position',B(p,3));g.setAttribute('normal',B(unb(d.nm,Int8Array),3,true));g.setAttribute('color',B(col,3));g.setAttribute('rm',B(unb(d.m,Uint8Array),3,true));
  if(d.si){g.setAttribute('skinIndex',B(unb(d.si,Uint8Array),4));const w=Float32Array.from(unb(d.sw,Uint8Array));for(let i=0;i<w.length;i+=4){const t=w[i]+w[i+1]+w[i+2]+w[i+3]||1;for(let j=0;j<4;j++)w[i+j]/=t}g.setAttribute('skinWeight',B(w,4)) /* toplam tam 1 olmalı, yoksa yüzey tırtıklanır */}
  g.setIndex(B(unb(d.i,Uint16Array),1));return g}
/* Tünel ışığı: tünel kutusunun içindeki her nokta dış ışığı bırakır, yanan lambalara göre aydınlanır.
   tA giriş, tD ileri, tR sağ, tU yukarı (kamera uzayında), tLen uzunluk, tLead yanan lambaların ulaştığı yer, tE pozlama dengesi */
const TUN={tA:{value:new THREE.Vector3()},tD:{value:new THREE.Vector3()},tR:{value:new THREE.Vector3()},tU:{value:new THREE.Vector3()},tH:{value:new THREE.Vector3()},tLen:{value:0},tLead:{value:0},tE:{value:1},tP:{value:0}};
{const S=THREE.ShaderChunk;
S.fog_pars_vertex=S.fog_pars_vertex.replace('varying float vFogDepth;','varying float vFogDepth;varying vec3 vTp;');
S.fog_vertex=S.fog_vertex.replace('vFogDepth = - mvPosition.z;','vFogDepth = - mvPosition.z;vTp=mvPosition.xyz;');
S.fog_pars_fragment=S.fog_pars_fragment.replace('varying float vFogDepth;','varying float vFogDepth;varying vec3 vTp;uniform vec3 tA,tD,tR,tU,tH;uniform float tLen,tLead,tE,tP;');
S.fog_fragment=`#ifdef USE_FOG
#ifdef STANDARD
vec3 tun=vec3(0.);float tm=0.;
if(tLen>0.){vec3 q=vTp-tA;float t=dot(q,tD),h=dot(q,tU);
 if(t>0.&&t<tLen&&abs(dot(q,tR))<5.64&&h<6.75&&h>-2.){
  tm=smoothstep(0.,15.,t)*smoothstep(0.,9.,tLen-t);float on=1.-smoothstep(tLead-7.,tLead+5.,t),up=dot(normal,tU);
  float pool=.66+.34*cos(6.2832*(t+1.)/8.);
  tun=diffuseColor.rgb*(vec3(1.,.84,.62)*on*(.30+.40*(up+1.))*mix(1.,pool,.35+.65*step(.5,abs(up)))*1.25+.012+.13*exp(-abs(t-tP)*.2));
  if(up>.7){vec3 d=vTp-tH;tun*=1.-.62*exp(-dot(d,d)*2.4);}
  tun+=reflectedLight.indirectSpecular*metalnessFactor*(.12+on*1.3)*vec3(1.,.85,.65)+totalEmissiveRadiance*max(on,.05);tun*=tE;}}
#endif
`+S.fog_fragment.replace('#ifdef USE_FOG','')+`
`;
// karışım, sisten sonra
const i=S.fog_fragment.lastIndexOf('#endif');S.fog_fragment=S.fog_fragment.slice(0,i)+'#ifdef STANDARD\ngl_FragColor.rgb=mix(gl_FragColor.rgb,mix(tun,fogColor,fogFactor*(1.-smoothstep(-6.,4.,tP))),tm);\n#endif\n#endif\n'}
/* pürüz, metal ve ışıma değerini köşeden okuyan gerçekçi malzeme */
function rmMat(o={},glow={value:1},conc){ // conc: beton dokusu
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,...o});
  m.customProgramCacheKey=()=>'rm'+!!conc;
  m.onBeforeCompile=s=>{s.uniforms.uGlow=glow;Object.assign(s.uniforms,TUN);s.uniforms.cT={value:conc};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 rm;varying vec3 vRm;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRm=rm;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRm;uniform float uGlow;')
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness*vRm.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*vRm.y;')
     .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vRm.z*uGlow;')};
  if(conc){const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);
    s.vertexShader=s.vertexShader.replace('vRm=rm;','vRm=rm;cP=position;cN=abs(normal);').replace('varying vec3 vRm;','varying vec3 vRm,cP,cN;');
    s.fragmentShader=s.fragmentShader.replace('varying vec3 vRm;','varying vec3 vRm,cP,cN;uniform sampler2D cT;').replace('#include <map_fragment>','vec2 cu=cN.y>.6?cP.xz:cN.x>cN.z?cP.zy:cP.xy;vec3 ca=texture2D(cT,cu*.23).rgb,cb=texture2D(cT,cu*vec2(.09,.035)+.4).rgb;diffuseColor.rgb*=mix(1.,(.55+.9*ca.r)*(.35+1.3*cb.r)*mix(.6,1.,cb.b),1.-vRm.y);')}}
  return m}
