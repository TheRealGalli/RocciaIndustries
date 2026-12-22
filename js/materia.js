window.riMark = 'M49 159L78 34H135Q178 34 172 72Q168 97 144 103Q156 108 155 125Q154 148 157 159H126Q124 151 125 130Q126 115 110 115H90L80 159Z' +
        'M96 90H120Q138 90 141 75Q143 60 128 60H103Z' +
        'M152 179L209 120L229 110L221 132L165 192L159 186L216 125L156 183Z' +
        'M139 173L144 171L155 190L172 200L170 205L151 195ZM143 192L149 199L134 216L127 209ZM124 210L135 220Q132 226 127 222L122 217Q119 214 124 210Z';

// Each point stores its 3D position, packed RGB, part, seed and two local coordinates.
// Vector paths are stencils for the initial distribution only. No picture textures.
window.riClouds = function(){
  const paper=atob(window.inchiostro), glyphs='.:+*#%@=xR08M+!S';
  let seed=812;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const tau=Math.PI*2;
  const square=document.createElement('canvas'),side=520;
  square.width=square.height=side;
  const ctx=square.getContext('2d',{willReadFrequently:true});
  ctx.scale(side/200,side/200);ctx.translate(100,100);
  const cdf=new Float32Array(side*side);
  const clouds=[],builders=[];
  let points=[],part=0;
  function put(x,y,z,c,u=0,v=0){points.push(x,y,z,c,part,rand(),u,v)}
  // Create each project independently so the first frame only needs the throne.
  function getCloud(k){
    if(!clouds[k]){
      seed=812+k*137;part=0;
      builders[k]();
      clouds[k]=Float32Array.from(points);
      points=[];
    }
    return clouds[k];
  }
  function stencil(draw,id,count,depth=()=>0){
    part=id;
    ctx.clearRect(-100,-100,200,200);ctx.save();draw(ctx,id);ctx.restore();
    const pix=ctx.getImageData(0,0,side,side).data;
    let sum=0;
    for(let i=0,k=0;i<cdf.length;i++,k+=4){
      sum+=Math.max(pix[k],pix[k+1],pix[k+2])*pix[k+3]/65025;
      cdf[i]=sum;
    }
    for(let i=0,b=0;i<count;i++){
      const target=(i+rand())/count*sum;
      while(b<cdf.length-1 && cdf[b]<=target)b++;
      const x=(b%side+rand())/side-.5,y=((b/side|0)+rand())/side-.5,k=4*b;
      const c=(pix[k]<<16)+(pix[k+1]<<8)+pix[k+2];
      put(x,y,depth(x,y,c),c);
    }
  }

  builders.push(()=>{
    // Original press coordinates (1/16 of a unit), including all 11,200 throne characters.
    const byte=i=>paper.charCodeAt(i);
    for(let i=0;i<paper.length;i+=6){
      part=byte(i+4)>=16?1:0;
      put((byte(i)+256*byte(i+1))/16,(byte(i+2)+256*byte(i+3))/16,0,0,byte(i+4)%16,byte(i+5)/255);
    }
  });
  builders.push(()=>{
    stencil(riMusic,0,13200,()=>-.034);
    stencil(riMusic,1,28500,()=>.008);
    stencil(riMusic,2,3300,()=>.042);
  });
  builders.push(()=>{
    stencil(riGames,0,42000,(x,y,c)=>{
      const ridge=Math.max(0,1-Math.abs(2.2*x)-Math.abs(1.7*y-.29));
      return y<-.17?-.035:.10*ridge+.036*((c&255)/255-.5)+.035*y;
    });
  });
  builders.push(()=>{
    for(const id of [-2,2,-1,1,0])stencil(riCards,id,9100);
    stencil(riCards,3,8300);
  });
  builders.push(()=>{
    stencil(riElixir,0,36400,(x,y)=>y<-.14?.01:y>.37?0:.095*Math.sqrt(Math.max(0,1-20*x*x)));
    stencil(riElixir,2,5600,()=>.01);
    part=1;
    for(let j=0;j<4700;j++)put(rand(),(rand()+rand()-1),rand()-.5,j%5?0xaa82ff:0xffe6ff,rand(),rand());
  });
  builders.push(()=>{
    // Sample the real Karats facets and edges, carrying their normals into the shader.
    const {VX,VY,VZ,NX,NY,NZ,FACCE,pendant}=riKarats();
    const encode=n=>Math.round((n+1)*127.5);
    for(let h=0;h<FACCE.length;h++){
      const {v}=FACCE[h],normal=(encode(NX[h])<<16)+(encode(NY[h])<<8)+encode(NZ[h]);
      const a=v[0];
      const emit=(a,b,c,u,w)=>put(VX[a]*(1-u-w)+VX[b]*u+VX[c]*w,VY[a]*(1-u-w)+VY[b]*u+VY[c]*w,VZ[a]*(1-u-w)+VZ[b]*u+VZ[c]*w,normal,h,v.length);
      part=0;
      for(let j=1;j<v.length-1;j++){
        const b=v[j],c=v[j+1];
        const u=VX[b]-VX[a],r=VY[b]-VY[a],s=VZ[b]-VZ[a];
        const f=VX[c]-VX[a],g=VY[c]-VY[a],k=VZ[c]-VZ[a];
        const n=Math.ceil(Math.hypot(r*k-s*g,s*f-u*k,u*g-r*f)*2940);
        for(let i=0;i<n;i++){
          const d=Math.sqrt(rand()),e=rand();
          emit(a,b,c,d*(1-e),d*e)
        }
      }
      part=1;
      for(let j=0;j<v.length;j++){
        const b=v[j],c=v[(j+1)%v.length];
        const count=Math.ceil(Math.hypot(VX[b]-VX[c],VY[b]-VY[c],VZ[b]-VZ[c])*177);
        for(let m=0;m<count;m++)emit(b,c,c,m/count,0)
      }
    }
    part=2;
    for(let j=0;j<pendant.n;j++){
      const s=pendant.s,k=6*j,r=pendant.sp[j]*.56;
      const dx=s[k+3]-s[k],dy=s[k+4]-s[k+1],len=Math.hypot(dx,dy)||1;
      for(let l=0;l<9;l++){
        const d=rand(),a=tau*rand(),side=r*Math.cos(a);
        put(s[k]+d*dx+side*dy/len,s[k+1]+d*dy-side*dx/len,s[k+2]+d*(s[k+5]-s[k+2])+r*Math.sin(a),0xffcf53,pendant.nas[j]+.14*d,Math.sin(a));
      }
    }
  });
  builders.push(()=>{
    // Fanteria 01. Shell, glass, optical sensors, vents and a separate sweep.
    function visor(g){
      g.lineJoin='round';
      const line=(d,fill,stroke='#ccc',w=.7)=>{
        const p=new Path2D(d);
        if(fill){g.fillStyle=fill;g.fill(p)}
        if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke(p)}
      };
      const metal=g.createLinearGradient(-63,-50,60,21);
      ['#444c5b','#c4d2e0','#393f4e','#191e29','#788697','#343c46'].forEach((c,i)=>metal.addColorStop(i/5,c));
      line('M-65 -15Q-62 -84 -8 -88Q54 -93 65 -29Q76 18 42 46L-1 84Q-30 94 -48 80L-60 44Z',metal,'#fff',1.35);
      line('M-44 -71L-37 -56L-16 -57L8 -69L17 -82M8 -69L26 -57L17 -25M26 -57L45 -65M29 -22Q51 -59 63 -23',null,'#05080b',1.9);
      line('M-62 -22L-43 -17L-24 -17L-15 -24L15 -27Q37 -27 40 -17L37 5L0 25L-17 32L-32 24H-46L-55 29L-61 20Z','#060710','#c1ccda',2);
      line('M-59 -18L-54 -17L-52 20L-56 22ZM27 -23L35 -20L31 7L22 11Z','#636372',null);
      line('M-57 32L-45 27L-34 27L-18 36L-7 32L-22 72L-45 68Z','#232936','#858997');
      line('M-43 70L-19 76L7 56L24 25L39 16L25 49L-8 77L-26 83L-38 78L-45 79Z','#151923','#a3acb7');
      for(let j=0;j<5;j++)line('M'+(3+j*2)+' '+(54-j*5)+'l13 -9',null,'#acb7be',1.25);
      for(const [x,y,r] of [[53,-3,15],[53,-3,11],[53,-3,5],[-40,-32,4],[-28,-40,4],[-17,-33,4]]){
        g.beginPath();g.ellipse(x,y,r,x>0?1.82*r:r,0,0,tau);
        g.fillStyle=x>0?metal:'#02040a';g.fill();g.strokeStyle='#bacad9';g.lineWidth=.85;g.stroke();
        g.fillStyle='white';g.fillRect(x-2,y-2,1.8,1.8)
      }
      line('M-52 -2 Q-15 5 26 -6',null,'#ff4014',1.5)
    }
    stencil(visor,0,42000,(x,y)=>.22*Math.sqrt(Math.max(0,1-(x/.355)**2-(y/.46)**2))-.065);
    part=1;
    for(let i=0;i<4400;i++)put(rand(),rand(),rand(),0xff6a2a);
  });
  builders.push(()=>{
    // Star coordinates are invariant across transformations. Their orbits change.
    const inks=[0x86bfff,0xff975f,0xffdd78,0xd69aff,0xff829f,0x66dcbe,0xa3ecff,0xfface4];
    part=0;
    for(let i=0;i<34500;i++)put(rand(),rand(),rand(),inks[i%8],rand(),rand());
  });
  builders.push(()=>{
    // The R and sword are cut from a regular field of type.
    const mark=new Path2D(riMark);
    ctx.resetTransform();
    const n=155;
    part=0;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=(i+.5)/n,y=(j+.5)/n;
      const letter=ctx.isPointInPath(mark,256*x,256*y,'evenodd');
      put(x-.5,y-.5,letter?.022:0,letter?0:0xffffff,i,j);
    }
  });
  return {getCloud,glyphs,count:builders.length};
};
