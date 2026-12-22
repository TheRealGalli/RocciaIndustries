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
  const chassisCount=13200;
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
    stencil(riMusic,0,chassisCount,()=>-.034);
    // The single rotating record is drawn separately between chassis and arm.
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
    // Fanteria 01. One continuous filament, with its softer red scatter drawn first.
    // Stable offsets keep individual characters attached to the same part of the curve.
    for(const layer of [1,0]){
      part=layer;
      const n=layer?12500:3800;
      for(let j=0;j<n;j++){
        const u=2*j/(n-1)-1;
        const radius=layer?.035*rand()**2:.0025*rand();
        const phi=tau*rand();
        put(u,radius*Math.cos(phi),radius*Math.sin(phi),layer?0xf00014:0xff2232,rand());
      }
    }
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
    const sword=new Path2D(riMark.slice(riMark.indexOf("M152")));
    ctx.save();ctx.resetTransform();
    const n=155;
    part=0;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=(i+.5)/n,y=(j+.5)/n;
      const letter=ctx.isPointInPath(mark,256*x,256*y,'evenodd');
      put(x-.5,y-.5,letter?.022:0,letter?0:0xffffff,ctx.isPointInPath(sword,256*x,256*y,'evenodd')?1:0,j);
    }
    ctx.restore();
  });
  builders.push(()=>riVinyl(put,rand));
  builders.push(()=>{
    // Two streams around the seat, a quieter layer at floor level and the rising bank.
    for(const layer of [0,1,2]){
      part=layer;
      const n=[6100,12800,18500][layer];
      for(let j=0;j<n;j++)put((j+rand())/n,rand(),rand(),0,rand(),rand());
    }
  });
  // Pair every groove with a real fog glyph once. All three haze layers
  // participate, then sample the side plume evenly, skipping the chair.
  // Keep short runs together so neighbouring specks travel in filaments.
  function pressClouds(){
    const plate=getCloud(9).slice(),side=getCloud(0),haze=getCloud(10);
    const targets={0:new Float32Array(side.length),10:new Float32Array(haze.length)};
    const count=plate.length/8,required=count-haze.length/8;
    let available=0;
    for(let i=4;i<side.length;i+=8)if(!side[i])available++;
    if(required<0 || required>available)throw Error('Insufficient ink for vinyl');
    const run=48,blocks=Math.ceil(count/run);
    const order=Array.from({length:blocks},(_,i)=>i);
    // Shuffle locally so lazy loading another scene cannot change the path.
    let state=491;
    for(let i=blocks-1;i>0;i--){
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      const j=Math.floor((i+1)*state/4294967296);
      [order[i],order[j]]=[order[j],order[i]];
    }
    let block=0,offset=0;
    function bind(dest,i,code){
      const j=8*(run*order[block]+offset);
      plate[j+4]=code;
      for(let k=0;k<8;k++)dest[i+k]=plate[j+k];
      // The material ID (field 6) is nonzero only for assigned points.
      if(++offset===run || j+8===plate.length){offset=0;block++}
    }
    for(let i=0;i<haze.length;i+=8)bind(targets[10],i,3+Math.floor(haze[i+5]*13));
    let balance=0;
    for(let i=0;i<side.length;i+=8){
      if(side[i+4])continue;
      balance+=required;
      if(balance>=available){
        bind(targets[0],i,side[i+6]);
        balance-=available;
      }
    }
    return {plate,targets};
  }
  return {getCloud,pressClouds,glyphs,chassisCount,count:builders.length};
};
