// Il trono e il re dei film di presentazione, costruiti dal vivo.
// Traduzione di trono.h e modello.h: stessa geometria, nessun modello da scaricare.
// La funzione gira anche in un worker, quindi non usa nulla fuori da sé.
window.riTrono = function(q=1,piece='trono'){
const {cos,sin,abs,min,max,exp,hypot,sign,ceil,round}=Math,pow=Math.pow,pi=Math.PI;
const V=(x,y,z=0)=>({x,y,z}),add=(a,b)=>V(a.x+b.x,a.y+b.y,a.z+b.z),mul=(a,k)=>V(a.x*k,a.y*k,a.z*k);
const sp=(t,p)=>p===1?t:sign(t)*pow(abs(t),p),sat=x=>min(1,max(0,x));
let cap=1<<17,n=0,pos=new Int16Array(cap*4),nor=new Float32Array(cap*3),idx=new Uint32Array(1<<20),ni=0;
function vert(p,m){
 if(n===cap){cap*=2;const a=new Int16Array(cap*4),b=new Float32Array(cap*3);a.set(pos);b.set(nor);pos=a;nor=b}
 const k=4*n;pos[k]=round(p.x*128);pos[k+1]=round(p.y*128);pos[k+2]=round(p.z*128);pos[k+3]=m;
 return n++;
}
function face(a,b,c,A,B,C){
 const ex=B.x-A.x,ey=B.y-A.y,ez=B.z-A.z,fx=C.x-A.x,fy=C.y-A.y,fz=C.z-A.z;
 const x=ey*fz-ez*fy,y=ez*fx-ex*fz,z=ex*fy-ey*fx;
 if(x*x+y*y+z*z<1e-12)return;
 if(ni+3>idx.length){const t=new Uint32Array(idx.length*2);t.set(idx);idx=t}
 idx[ni++]=a;idx[ni++]=b;idx[ni++]=c;
 for(const i of [a,b,c]){nor[3*i]+=x;nor[3*i+1]+=y;nor[3*i+2]+=z}
}
function tri(a,b,c,m){face(vert(a,m),vert(b,m),vert(c,m),a,b,c)}
// Le curve fitte si alleggeriscono sul telefono, gli spigoli restano.
const lod=k=>k<8?k:max(7,round(k*q));
class Frame{
 constructor(o,u,v,w){this.o=o;this.u=u;this.v=v;this.w=w}
 at(x,y,z=0){const {o,u,v,w}=this;return V(o.x+u.x*x+v.x*y+w.x*z,o.y+u.y*x+v.y*y+w.y*z,o.z+u.z*x+v.z*y+w.z*z)}
 sub(x,y,z,sx=1,sy=1,sz=1){return new Frame(this.at(x,y,z),mul(this.u,sx),mul(this.v,sy),mul(this.w,sz))}
 patch(nx,ny,mat,fn){
  const start=n,pts=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const p=fn(i/nx,j/ny);pts.push(p);vert(p,mat)}
  const w=nx+1;
  for(let j=1;j<=ny;j++)for(let i=1;i<=nx;i++){
   const d=j*w+i,c=d-1,b=d-w,a=b-1;
   const f=(x,y,z)=>face(start+x,start+y,start+z,pts[x],pts[y],pts[z]);
   if((i+j)%2){f(a,b,d);f(d,c,a)}else{f(a,b,c);f(c,b,d)}
  }
  // Salda la cucitura delle superfici chiuse.
  for(let j=0;j<=ny;j++){
   const a=j*w,b=a+nx,A=pts[a],B=pts[b];
   if(nx>2 && abs(A.x-B.x)+abs(A.y-B.y)+abs(A.z-B.z)<1e-4)for(let k=0;k<3;k++){
    const s=nor[3*(start+a)+k]+nor[3*(start+b)+k];nor[3*(start+a)+k]=nor[3*(start+b)+k]=s;
   }
  }
 }
 oval(x,y,z,a,b,c,mat,n=10,p=1){
  n=lod(n);
  this.patch(n,max(4,n>>1),mat,(i,j)=>{
   const t=2*pi*i,s=pi*(j-.5),r=sp(max(0,cos(s)),p);
   return this.at(x+a*r*sp(cos(t),p),y+b*sp(sin(s),p),z+c*r*sp(sin(t),p));
  });
 }
 sweep(n,m,path,scale,mat,depth=1){
  if(n>1)n=lod(n);m=m>6?max(6,lod(m)):m;
  const vertex=(i,t)=>{
   const a=path(t),p=path(t+.0001),o=path(t-.0001),dx=p.x-o.x,dy=p.y-o.y;
   const r=scale(t),h=r*cos(2*pi*i)/max(1e-7,hypot(dx,dy));
   return this.at(a.x-h*dy,a.y+h*dx,a.z+r*depth*sin(2*pi*i));
  };
  this.patch(m,n,mat,vertex);
  const A=path(0),B=path(1);
  if(abs(B.x-A.x)+abs(B.y-A.y)>.001)for(const end of [0,1]){
   const c=path(end);
   if(scale(end)>.08)for(let j=0;j<m;j++)tri(this.at(c.x,c.y,c.z),vertex(j/m,end),vertex((j+1)/m,end),mat);
  }
 }
 rod(a,b,r,mat,m=8){this.sweep(1,m,t=>V(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t),()=>r,mat)}
 arc(a,b,c,d,r,mat,depth=1,taper=0,n=20){
  this.sweep(n,r>=3?16:8,t=>{
   const s=1-t,i=s*s*s,j=3*s*s*t,k=3*s*t*t,l=t*t*t;
   return V(a.x*i+b.x*j+c.x*k+d.x*l,a.y*i+b.y*j+c.y*k+d.y*l,a.z*i+b.z*j+c.z*k+d.z*l);
  },t=>r*(1-taper+taper*pow(max(0,sin(pi*t)),.66)),mat,depth);
 }
 ring(x,y,z,a,b,r,mat,n=20){this.sweep(n,6,t=>V(x+a*cos(2*pi*t),y+b*sin(2*pi*t),z),()=>r,mat)}
 // Tornio: profilo [raggio, y] dall'alto in basso, girato attorno all'asse.
 lathe(p,mat,n=64,flutes=0,depth=.06){
  this.patch(q<1&&!flutes?lod(n):n,p.length-1,mat,(i,j)=>{
   const [w,y]=p[Math.floor(j*(p.length-1)+.5)],a=2*pi*i,r=w*(flutes?1+depth*cos(flutes*a):1);
   return this.at(r*cos(a),y,r*sin(a));
  });
 }
 box(x,y,z,a,b,c,mat){
  const v=[0,1,2,3,4,5,6,7].map(i=>this.at(x+(i&1?a:-a),y+(i&2?b:-b),z+(i&4?c:-c)));
  for(const f of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]]){tri(v[f[0]],v[f[1]],v[f[2]],mat);tri(v[f[0]],v[f[2]],v[f[3]],mat)}
 }
 gem(x,y,z,r){
  this.oval(x,y,z,r,r,.51*r,4,12);
  this.ring(x,y,z+.28*r,.82*r,.82*r,.14*r,5,14);
  this.oval(x,y,z+.36*r,.62*r,.62*r,.42*r,3,10);
  this.oval(x,y,z+.7*r,.24*r,.24*r,.13*r,1,8);
 }
 curl(x,y,z,r,phase,dir=1,mat=1){
  this.sweep(29,6,(t)=>{let a=phase+dir*2.7*pi*t,h=r*(1-.89*t);return V(x+h*cos(a),y+h*sin(a),z);},
   (t)=>{return r*(.13+.055*t);},mat);
  this.oval(x,y,z+.13*r,.25*r,.25*r,.18*r,5,8);
 }
 kite(x,y,z,rx,ry,h,mat){
  for(const s of [-1,1])for(const t of [-1,1]){
    tri(this.at(x,y,z+h),this.at(x+rx*s,y,z),this.at(x,y+ry*t,z),mat);
    this.rod(V(x+rx*s,y,z),V(x,y+ry*t,z),.45,1,6);
  }
 }
 fleur(){
  // Curled petals and raised ribs, seen from either face.
  for(const s of [-1,1]){
   let a=this.sub(0,0,0,s);
   a.arc(V(0,-4),V(0,-19),V(12,-24),V(10,-12),2.4,4,1.05,.68);
   a.arc(V(1,-6,1),V(1,-18,2),V(11,-23,2),V(10,-12,1),.87,5,1,.6);
   a.arc(V(.5,-4),V(3,-9),V(9,-11),V(5,-16),1.6,1,1,.8,11);
   a.arc(V(0,-10),V(0,-19),V(6,-22),V(0,-33),2.3,1,1,.96);
  }
  this.arc(V(0,0),V(0,-12),V(0,-26),V(0,-32),2.6,4,1.16,.94);
  this.oval(0,-22,2.1,1.24,5.6,1.5,3);
  this.oval(0,-6,0,6.3,1.7,3.8,1,12,.54);this.gem(0,-6,3,2.4);
 }
 apron(){
  this.oval(0,180,-5,52,8.7,6,0,24,.19);
  for(const s of [-1,1]){
   let a=this.sub(0,0,0,s);
   a.arc(V(0,198,-4),V(12,181,-4),V(31,201,-4),V(49,181,-4),6,0,1.05,.16);
   a.arc(V(4,197,1),V(16,177,1),V(36,202,1),V(49,184,1),2.1,4,1,.3);
   a.arc(V(4,197,2.6),V(16,177,2.6),V(36,202,2.6),V(49,184,2.6),.66,5);
   a.arc(V(8,199),V(19,186),V(26,212),V(38,190),1.7,1,1,.38);
   a.curl(22,192,1.9,6.1,-.38);
   a.arc(V(9,194,3),V(13,190,3),V(13,198,3),V(19,197,3),1.4,5,1,.99,10);
  }
  this.kite(0,194,1.4,11,15,4,4);
  this.kite(0,194,-6,11,15,8,0);
  for(const s of [-1,1])for(const t of [-1,1]){
   let a=this.at(11*s,194,1.4),b=this.at(0,194+15*t,1.4),d=mul(this.w,-7.4);
   tri(a,b,add(b,d),0);tri(add(b,d),add(a,d),a,0);
  }
  this.sub(0,195,3.8,1,1,.48).gem(0,0,0,8.9);this.gem(0,206,2,2.8);
  this.oval(0,175,-2,53.6,3.7,5.7,4,24,.31);
  this.rod(V(-52,175,3.45),V(52,175,3.45),.97,1);
  this.rod(V(-51,183,1.2),V(51,183,1.2),1.95,4);
  this.rod(V(-51,183,2.97),V(51,183,2.97),.49,5);
  for(let i=-12;i<=12;i++)this.oval(4*i,179.6,1.66,1.24,1.22,1.12,1,8);
  for(let i=-5;i<=5;i+=2)this.gem(9*i,180,2.35,2.56);
 }
 leg(){
  const Y=[181,185,192,199,207,214,220,224,230,234];
  const X=[2,.5,-1,-1.7,-2,-2.2,-2,-2,-3,-3];
  const R=[12,13,12,8.8,5.9,4.2,4.1,5,9,10];
  this.patch(20,9,0,(t,k)=>{
   let i=Math.floor(k*9+.5);let a=t*2*pi,r=R[i]*(1+.055*cos(10*a));
   return this.at(X[i]+r*cos(a),Y[i],r*sin(a));
  });
  this.oval(-3,234.2,0,11.8,1.65,11.4,4,24,.44);
  this.oval(-3,232.1,0,10.6,1.95,10.7,0,20,.62);
  for(let i=0;i<12;i++){
   let a=pi*i/6;
   this.oval(-3+8*cos(a),231.1,8*sin(a),2.86,3.55,2.86,i%3?4:1,10);
  }
  this.oval(-2,222,0,5.4,1.32,5.4,1,16);
  this.oval(-2,219,0,4.75,.7,4.75,4,12);
  for(const s of [-1,1]){
   let a=s==1?this:new Frame(this.o,this.w,this.v,mul(this.u,-1));
   a.curl(0,192,11.5,7.35,1.94,-1);
   a.arc(V(-10,187,6),V(-10,198,9),V(1,209,6),V(-3,223,3),1.39,1,1,.34);
   a.arc(V(7,193,9),V(7,205,4),V(-1,202,6),V(.7,216,3),2.4,4,1,.98);
   a.gem(-2,225,5,4.68);
  }
 }
 arm(){
  // Rail from the scroll to the rear post.
  let rail=(t)=>{
   let s=1-t;return V(10+96*t,128*s*s*s+3*108*s*s*t+3*152*s*t*t+122*t*t*t,0);
  };
  this.sweep(36,20,(t)=>{return rail(.074+.926*t);},(t)=>{return 6.35+3.1*pow(t,8);},0,1.3);
  let inlay=(h,z,r,m)=>{
   this.sweep(36,8,(t)=>{let b=h<0?.075:.21;return add(rail(b+(1-b)*t),V(0,h,z));},()=>{return r;},m);
  };
  inlay(-4.3,5.7,1.65,4);inlay(-4.3,7, .68,5);
  inlay(4.4,5.7,1.72,4);inlay(4.5,7.15,.62,1);
  inlay(4.4,-5.7,1.23,1);
  inlay(-4.3,-5.7,1.25,4);
  this.sweep(34,12,(t)=>{return add(rail(.070+.864*t),V(0,-5.25,0));},
      (t)=>{return 3.25*pow(max(0,sin(pi*t)),.36);},2,2.1);
  for(let j=0;j<12;j++){let p=rail(.225+.676*j/11);this.gem(p.x,p.y,8.07,1.97);}
  this.gem(104,123,9.85,5.51);
  // Thick carved reverse S with the outer silver thread following its centre.
  for(let i=0;i<3;i++){
   let z=i==0?0:(i==1?6.6:8.1),r=i==0?4.71:(i==1?1.83:.57),d=i==0?1.53:1;
   let m=i==0?0:(i==1?4:5);
   this.arc(V(16,173,z),V(12,160,z),V(32,158,z),V(30,140,z),r,m,d);
   this.arc(V(30,140,z),V(28,119,z),V(8,121,z),V(6,132,z),r,m,d);
   this.arc(V(6,132,z),V(4,146,z),V(25,144,z),V(17,134,z),r*.85,m,d,.06);
  }
  this.oval(17,134,0,4.76,4.95,6.6,4,16);
  this.oval(6,132,0,4.73,4.73,7.17,0,16);
  // Knuckle, acanthus ribs and the row of pearls along the carved grip.
  this.oval(16.6,125.3,0,6.14,5.08,8.95,4,16);
  this.gem(16.6,125.3,8.3,3.21);
  for(let j=0;j<=7;j++){
   let t=.50+j*.068,h=1-t;
   let x=30*h*h*h+84*h*h*t+24*h*t*t+6*t*t*t;
   let y=140*h*h*h+357*h*h*t+363*h*t*t+132*t*t*t;
   this.oval(x-2*t,y-1.6*h,6.67,.88,.88,.95,1,10);
  }
  for(let j=0;j<=5;j++){
   let p=rail(.09+.016*j);
   this.arc(V(p.x-3.1,p.y-4.9,5.92),V(p.x+2,p.y-6.7,6.71),
       V(p.x+3.46,p.y-4.33,6.24),V(p.x+5.6,p.y-4.86,6.27),.8,1,1,.94,9);
  }
  this.gem(30.3,129.1,7.36,2.38);
  this.arc(V(19,124,8),V(25,125,8),V(29,126,6.23),V(32,134,6.42),1.26,1,1,.96,14);
  this.arc(V(26,147,6),V(31,139,6.26),V(23,125,6.66),V(19,127,7),1.19,1,1,.93,16);
  this.oval(17,170,0,9.3,4.44,9.4,0,16,.68);
  this.oval(17,172,0,9.5,1.45,9.7,1,16,.64);
  this.gem(18,165,6.79,4.84);this.gem(29,150,6.76,4.12);this.gem(16,134,6.77,3.54);
  for(const s of [-1,1]){
    let a=this.sub(0,0,0,1,1,s);
    a.arc(V(10,166,2),V(10,159,3),V(23,157,3),V(24,151,1),2.31,4,1,.56);
    a.arc(V(9,166,3),V(9,159,4),V(22,157,4),V(24,151,2),.71,1);
    a.arc(V(26,171,4),V(17,163,4),V(34,157,4),V(33,145,3),2.25,4,1,.82);
  }
  this.oval(4,133,0,3.16,6.35,6.32,4,16);
  let f=new Frame(add(this.o,mul(this.u,1.9)),this.w,this.v,mul(this.u,-1));
  f.kite(0,133,-1,6.12,8.17,2,4);f.gem(0,133,.4,4);
 }
 post(){
  this.oval(0,-73,0,5.9,75,7.2,0,24,.15);
  this.rod(V(0,-146,6.5),V(0,-1,6.5),2.8,4,12);
  for(const s of [-1,1])this.rod(V(3.7*s,-140,6.9),V(3.7*s,-2,6.9),.68,1);
  this.rod(V(0,-143,9.1),V(0,-4,9.1),.58,1);
  for(let j=0;j<=17;j++)this.oval(-5.3,-132+66*j/17,6.36,1.06,1.28,1.23,1,8);
  for(let j=0;j<4;j++){
    let y=-129+23*j;this.kite(0,y,9,3.25,5.26,1,4);this.gem(0,y,9.6,2.44);
  }
  this.oval(0,-146,0,9.51,10.03,9.41,0,20,.78);
  this.gem(0,-147,8.7,6.31);
  this.oval(0,-138,0,8.39,2.28,9.58,4,16,.48);
  this.oval(0,-138,0,8.9,.61,9.88,1,16,.46);
  this.oval(0,-134,0,6.9,1.26,8.71,1,16,.62);
  this.oval(0,-66,0,7.57,1.68,9.81,1,16,.54);
  this.sub(0,-150,0,.81,.81,1.11).fleur();
  let f=new Frame(this.o,this.w,this.v,mul(this.u,-1));
  f.gem(0,-147,8.86,6.54);
  f.sub(0,-150,0,.75,.81,.95).fleur();
  for(const s of [-1,1])f.rod(V(4.65*s,-132,5.48),V(4.65*s,-54,5.48),1.06,4);
  f.rod(V(0,-132,5.95),V(0,-67,5.95),1.1,1);
  for(let j=0;j<4;j++){
   let y=-122+16*j;
   f.kite(0,y,6.24,4.23,7.25,1.32,4);f.gem(0,y,7.39,2.54);
  }
 }
 crown(){
  // Crown with openwork scrolls.
  for(const s of [-1,1]){
   let a=this.sub(0,0,0,s);
   a.arc(V(2,-147,0),V(22,-152,0),V(24,-128,0),V(54,-139,0),5.6,0,1.05);
   a.arc(V(2,-147,6),V(22,-152,6),V(24,-128,6),V(54,-139,6),1.42,1);
   a.arc(V(2,-143,6),V(22,-148,6),V(24,-124,6),V(54,-135,6),.69,5);
   a.arc(V(2,-151,3),V(22,-156,3),V(24,-132,3),V(54,-143,3),1.15,4);
   a.arc(V(2,-150),V(12,-165),V(27,-143),V(44,-151),2.86,4,1.23,.42);
   a.arc(V(2,-150,3),V(12,-165,3),V(27,-143,3),V(44,-151,3),.94,1,1,.55);
   a.curl(37,-150,1,8.6,.01,-1,4);
   a.curl(37,-150,2.2,7.8,.01,-1);
   a.curl(15,-150,4.1,7.62,1.04,-1);
   a.arc(V(18,-153,2),V(24,-155,2),V(24,-164,2),V(17,-165,2),2.8,1,1,.98);
   a.arc(V(22,-153,2),V(23,-154,2),V(29,-162,2),V(31,-160,2),2.15,4,1,.95);
   a.arc(V(6,-155,3),V(14,-159,3),V(9,-163,3),V(14,-169,3),1.8,4,1,.95);
   a.arc(V(44,-141,1),V(52,-150,2),V(40,-154,2),V(46,-162,1),2.46,1,1,.96);
   a.gem(24,-142,6.24,2.84);
  }
  this.oval(0,-144,1,11,11.44,6,0,18);
  this.ring(0,-144,6,10.77,11.26,1.4,1);
  this.kite(0,-144,6.4,9.75,13.55,3.5,4);
  this.gem(0,-144,9,6.8);
  this.sub(0,-150,2.5,1.08,.82,1.23).fleur();
  this.oval(0,-131,7,2.75,3.8,3.56,1,10);
 }
 back(){
  this.oval(0,-63,-.23,51,74,4.75,0,32,.21);
  this.oval(0,-73,6,48.5,64,5.41,2,32,.25);
  // Tufting follows a diamond lattice. Each stud sits inside its own dimple.
  let surface=(x,y)=>{
   let s=min(sat((44.5-abs(x))*.23),sat((60-abs(y+70))*.21));
   let u=x/22+(y+70)/24,v=x/22-(y+70)/24;
   let a=abs(sin(pi*u)),b=abs(sin(pi*v));
   let puff=pow(max(0,a*b),.33);
   let button=exp(-4.1*(a*a+b*b));
   return 11.6+s*(4.42*puff-2.25*button);
  };
  this.patch(lod(128),lod(160),2,(t,k)=>{
   let x=88*t-44,y=120*k-130;
   return this.at(x,y,surface(x,y));
  });
  for(let j=-4;j<=4;j++)for(let i=-3;i<=3;i++)if((i+j)%2==0){
   let x=11*i,y=-70+12*j;
   this.oval(x,y,11.85,2.18,2.18,.88,3,10);
   this.oval(x,y,12.44,1.54,1.54,1.16,1,10);
  }
  for(const s of [-1,1]){
   let a=this.sub(0,0,0,s);
   a.rod(V(44,-129,10),V(44,-12,10),2.44,4);
   a.rod(V(44,-129,12),V(44,-12,12),.93,1);
   a.rod(V(47.33,-130,7.6),V(47.33,-10,7.6),1.74,0);
   for(let i=0;i<28;i++)a.oval(41.8,-127+i*4.12,12.73,.91,1.09,1,5,8);
   a.arc(V(0,-131,9),V(16,-131,9),V(25,-124,9),V(45,-129,9),3.56,4);
   a.arc(V(0,-131,12),V(16,-131,12),V(25,-124,12),V(45,-129,12),1,1);
   a.arc(V(0,-134,9),V(16,-134,9),V(25,-127,9),V(45,-132,9),1.64,1);
   a.gem(44,-128,12.1,3.45);
   a.arc(V(44,-124,12),V(38,-121,13),V(34,-129,13),V(28,-124,13),1.61,1,1,.96,14);
  }
  this.crown();
 }
}
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),world=new Frame(V(0,0,0),X,Y,Z);
if(piece==='re')king();else throne();
function king(){
 const w=world,soft=p=>{
  const o=[],n=p.length;
  for(let i=0;i+1<n;i++)for(let s=0;s<8;s++){
   const a=p[max(0,i-1)],b=p[i],c=p[i+1],d=p[min(n-1,i+2)],t=s/8;
   const f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);
   o.push([max(0,f(0)),f(1)]);
  }
  o.push(p[n-1]);return o;
 };
 w.lathe(soft([[0,44],[13,45],[19,52],[17,60],[12,70],[10.5,84],[11,100],[14,120],[20,138],[27,150]]),0,72);
 w.lathe(soft([[27,150],[31,153],[31,158],[28,161]]),4);
 w.lathe(soft([[28,161],[33,166],[37,174],[38,182]]),0,192,24,.035);
 w.lathe([[38,182],[42,184],[42,188],[45,190],[45,199],[43,200],[0,200]],0,72);
 for(const a of [[20.4,53,1.5],[13.5,68,1.1],[17.5,130,.9],[31.6,155.5,1.5],[42.6,186,1.2],[45.4,195,1.3]])
  w.sweep(72,8,t=>V(a[0]*cos(2*pi*t),a[1],a[0]*sin(2*pi*t)),()=>a[2],1,1);
 for(let i=0;i<24;i++){const k=pi*i/12;w.oval(18.4*cos(k),57,18.4*sin(k),1.3,1.3,1.3,1,8)}
 for(let i=0;i<8;i++){
  const k=pi*i/4,s=sin(k),c=cos(k);
  const g=new Frame(w.at(36.2*s,173,36.2*c),V(c,0,-s),Y,V(s,0,c));
  g.gem(0,0,0,4.6);g.curl(0,-14,-4.5,3.6,.4);
  new Frame(w.at(21*s,25,21*c),mul(V(c,0,-s),.52),mul(V(-.16*s,1,-.16*c),.52),mul(V(s,0,c),.52)).fleur();
 }
 w.lathe(soft([[13,45],[15,38],[19,30],[22,24]]),0,128,16,.03);
 w.oval(0,24,0,17,8,17,2,32);
 w.gem(0,13,0,4);w.oval(0,14,0,4.4,4.4,4.4,1,16);
 w.box(0,0,0,2.1,11,2.1,4);w.box(0,-2,0,7.5,2.1,2.1,4);
 for(const s of [-1,1]){w.oval(7.6*s,-2,0,2.7,2.7,2.5,1,10);w.sub(0,-2,2*s,1,1,s).gem(0,0,0,2.5)}
 w.oval(0,-11.4,0,2.7,2.7,2.5,1,10);
}
function throne(){
let c=cos(.122),s=sin(.122);
const post=new Frame(V(99,177,0),V(c,s,0),V(-s,c,0),Z);
const back=new Frame(post.o,Z,post.v,mul(post.u,-1));
back.back();
world.oval(56,177,0,51,6,57,0,32,.21);
world.oval(51.5,163.6,0,45.61,10.17,53,2,44,.39);
world.oval(51.5,166,0,46.6,1.24,53.79,4,40,.34);
world.oval(51.5,170.39,0,45.42,1.23,53.13,3,36,.37);
for(const dir of [-1,1]){
 const side=new Frame(V(0,0,0),X,Y,mul(Z,dir));
 side.sub(0,0,52.5).arm();
 side.sub(56.5,0,56.5,1,1,.79).apron();
 side.sub(17,0,49).leg();
 side.sub(96,0,49,-1).leg();
 const end=new Frame(V(56.5+dir*51.5,0,0),mul(Z,1.08),Y,mul(X,dir*.72));
 end.apron();
 let p=post.sub(0,0,52.5*dir,1,1,dir);
 p.post();
}
}
const normals=new Int8Array(n*4);
for(let i=0;i<n;i++){
 const x=nor[3*i],y=nor[3*i+1],z=nor[3*i+2],l=127/(hypot(x,y,z)||1);
 normals[4*i]=round(x*l);normals[4*i+1]=round(y*l);normals[4*i+2]=round(z*l);
}
return {pos:pos.slice(0,n*4),nor:normals,idx:idx.slice(0,ni)};
};
