/* Kaykaycının iskeleti: eklem yerlerini hesaplar. Model de bu duruşa göre Blender'da yapıldı. */
const RIG=(()=>{
const v=(x=0,y=0,z=0)=>[x,y,z],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),
 dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],nor=a=>mul(a,1/(len(a)||1)),
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,t)=>a+(b-a)*t;
function ik(a,c,l1,l2,pole){ // iki kemikli bacak / kol
  let d=sub(c,a),L=len(d);const M=(l1+l2)*.995;if(L>M){c=add(a,d,M/L);d=sub(c,a);L=M}
  const n=mul(d,1/L),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=nor(sub(pole,mul(n,dot(pole,n))));
  return[add(add(a,n,x),p,h),c]}
/* c: çömelme 0-1, l: sağa sola yatış, air: havada 0-1, t: zaman */
/* el: {F:{d:yön,a:güç}} ön el bir yöne uzanır, {B:{p:omuza göre yer,a:güç}} arka el kalkan tutar */
/* ağırlık merkezi: gövde, baş, kol ve bacakların insandaki ağırlık payları */
const MASS=[['hip','neck',.5,.50],['head','head',0,.08],['hF','knF',.45,.10],['hB','knB',.45,.10],['knF','anF',.45,.045],['knB','anB',.45,.045],['anF','anF',0,.015],['anB','anB',0,.015],['sF','elF',.5,.028],['sB','elB',.5,.028],['elF','wrF',.6,.022],['elB','wrB',.6,.022]];
const com=J=>{const o=[0,0,0];for(const[a,b,t,m]of MASS)for(let i=0;i<3;i++)o[i]+=m*mix(J[a][i],J[b][i],t);return o};
/* denge: ağırlık merkezi tahtanın ortasına gelene kadar kalça ileri geri kayar; insan da böyle dengelenir */
function solve(c,l=0,air=0,t=0,el={}){
  if(!el.bal)return pose(c,l,air,t,el);
  let hx=0,hz=0,J;for(let i=0;i<4;i++){J=pose(c,l,air,t,el,hx,hz);const m=com(J);hx-=(m[0]-.012)*1.15;hz-=(clampz(m[2])) }
  return pose(c,l,air,t,el,hx*el.bal,hz*el.bal)}
const clampz=z=>z>.10?z-.10:z<-.12?z+.12:0;
function pose(c,l=0,air=0,t=0,el={},hx=0,hz=0){
  const J={},s=Math.sin,lift=air*.17;
  J.anF=v(0,.205+lift,-.30);J.anB=v(-.01,.205+lift,.30);if(el.kick){const k=el.kick;for(let i=0;i<3;i++)J.anB[i]=mix(J.anB[i],k.p[i],k.a)} // sinematikte ayakla itiş
  J.hip=v(-.05-c*.17+hx,.205+mix(.80,.50,c)+lift*.55+s(t*7)*.006,.03+hz);
  /* el.bend: dönüşte gövdenin eli yere değecek kadar o yana inmesi, el.tk: hız çömelmesinde göğsün ön dize kapanması */
  const bend=el.bend||0,tk=el.tk||0,ta=(.10+c*.55)*(1-.45*tk)*(1-.75*Math.abs(Math.min(bend,0))/.44),tz=-.05-c*.10-.80*tk;                       // gövdenin öne eğimi
  const sp=nor(v(s(ta)-l*.22+bend,Math.cos(ta),tz));
  J.neck=add(J.hip,sp,.50);
  const ya=.42-l*.35+.45*tk,ax=v(-Math.sin(ya),0,-Math.cos(ya));  // omuz çizgisi, göğüs biraz yola dönük
  J.face=v(Math.cos(ya),0,-Math.sin(ya));
  J.head=add(add(J.neck,sp,.11),v(.0167,.061,-.0252)); // baş gövdenin eğimini izler
  J.look=nor(v(.16,-.06,-1));if(el.F){const d=el.F.d,k=(el.F.look||0)*.55;J.look=nor(v(mix(.16,d[0],k),mix(-.06,d[1]*.5,k),-1))}
  const hy=.12,ha=v(-Math.sin(hy),0,-Math.cos(hy));J.hface=v(Math.cos(hy),0,-Math.sin(hy));
  for(const[q,z]of[['F',1],['B',-1]]){
    const h=add(add(J.hip,ha,z*.09),v(0,-.03,0));J['h'+q]=h;
    J['kn'+q]=ik(h,J['an'+q],.41,.40,v(1,.1,-z*.42))[0];
    const sh=add(add(J.neck,ax,z*.175),sp,-.065);J['s'+q]=sh;
    const out=mix(.27,.44,air)+Math.abs(l)*.08,up=mix(-.33+l*z*.22,.20,air)+s(t*4+z)*.012;
    const tg=v(.13-l*.12,up,-z*out),e=el[q];let pole=v(-.75,-.7,-z*.1);
    if(e&&e.a>0){const g=e.p;for(let i=0;i<3;i++)tg[i]=mix(tg[i],g[i],e.a);pole=v(mix(-.75,-.25,e.a),-.8,mix(-z*.1,.25,e.a))}
    const r=ik(sh,add(sh,tg),.27,.25,pole);
    J['el'+q]=r[0];J['wr'+q]=r[1];
  }
  J.ftF=nor(v(.80,0,-.55));J.ftB=nor(v(1,0,-.06-(el.kick?el.kick.a*1.6:0)));
  return J}
/* kemikler: başlangıç, bitiş, yan yön */
const list=J=>[[J.hip,J.neck,J.hface],[J.hip,J.neck,J.face],[J.head,add(J.head,v(0,1,0)),J.look],
 [J.hF,J.knF,v(1,0,-.4)],[J.knF,J.anF,v(1,0,-.4)],[J.anF,add(J.anF,v(0,1,0)),J.ftF],
 [J.hB,J.knB,v(1,0,.4)],[J.knB,J.anB,v(1,0,.4)],[J.anB,add(J.anB,v(0,1,0)),J.ftB],
 [J.sF,J.elF,v(1,0,-.2)],[J.elF,J.wrF,v(1,.3,-.2)],[J.sB,J.elB,v(1,0,.2)],[J.elB,J.wrB,v(1,.3,.2)]];
/* her kemik için 4x4 matris (sütun sıralı) */
const frames=J=>list(J).map(([a,b,r])=>{const y=nor(sub(b,a)),z=nor(cross(r,y)),x=cross(y,z);return[...x,0,...y,0,...z,0,...a,1]});
return{solve,ik,com,list,frames,REST:.4}})();
if(typeof module!=='undefined')module.exports=RIG;
