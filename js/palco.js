// Il palco: il trono in tre dimensioni, inciso a caratteri, in bianco e nero.
// Sta in una tela sua, dietro ai punti dei progetti e davanti al nome gigante.
window.riPalco = function(canvas,glyphs){
  'use strict';
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,powerPreference:'high-performance'});
  if(!gl)return null;
  // Punto di ciascun pezzo che resta fermo sullo schermo: la seduta, il fusto.
  const HOLD={trono:[56,104,0],re:[0,95,0]};
  const G=`#version 300 es
  precision highp float;`;
  const sculpt=link(G+`
  layout(location=0) in vec4 a;layout(location=1) in vec4 b;
  uniform vec3 eye,right,down,front;uniform vec4 lens;uniform vec2 clip;
  out vec3 pos,nor;flat out int mat;
  void main(){
    pos=a.xyz/128.;nor=b.xyz;mat=int(a.w+.5);
    vec3 d=pos-eye;float z=dot(d,front);
    gl_Position=vec4(dot(d,right)*lens.x+z*lens.z,-dot(d,down)*lens.y+z*lens.w,
      (z*(clip.y+clip.x)-2.*clip.x*clip.y)/(clip.y-clip.x),z);
  }`,G+`
  precision highp sampler2D;
  in vec3 pos,nor;flat in int mat;
  uniform vec3 eye,right,down,front,seat;uniform float t,beam,ember,px;
  uniform sampler2D letters;
  out vec4 o;
  const float base[6]=float[6](.075,.36,.055,.015,.13,.55);
  const float diff[6]=float[6](.30,.60,.30,.10,.44,.50);
  const float shine[6]=float[6](.90,.92,.20,.95,.80,1.);
  float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float sq(float x){return x*x;}
  void main(){
    vec3 v=normalize(pos-eye),n=normalize(nor);
    if(dot(n,v)>0.)n=-n;
    float facing=-dot(n,v);
    vec3 key=normalize(-right*.72-down*.80-front*.46);
    vec3 rimL=normalize(right*.86-down*.42+front*.60);
    vec3 rimR=normalize(-right*.95-down*.05+front*.55);
    float k=max(dot(n,key),0.),s=max(dot(n,normalize(key-v)),0.);
    float ev=sq(1.-facing);
    float val=base[mat]+diff[mat]*(.92*k+.10*facing-.05);
    float gloss=pow(s,18.);
    float back=max(dot(n,rimL),0.),side=max(dot(n,rimR),0.);
    // Una lama di luce percorre il legno, dal basso verso la corona.
    float band=pos.y*.92-pos.z*.42+pos.x*.2;
    float sweep=exp(-sq((band-beam)*.052));
    val+=shine[mat]*(.62*gloss+.26*pow(s,70.)+.30*ev*(.3+back)+.55*sq(back)*(.25+ev)+.24*sq(side)*(.2+ev)+.20*sweep*(.35+k));
    // Caratteri incisi, fermi sul materiale mentre la camera gira.
    vec3 q=abs(n);vec2 uv=q.x>=q.y&&q.x>=q.z?pos.zy:q.y>=q.z?pos.zx:pos.xy;
    uv*=vec2(.825,.565);vec2 dx=dFdx(uv),dy=dFdy(uv),id=floor(uv),f=(uv-id-.5)*vec2(.82,1.)+.5;
    float h=floor(3.+13.*hash(id+7.));
    float ink=textureGrad(letters,vec2((h+f.x)/16.,f.y),dx/vec2(16.,1.),dy/vec2(16.,1.)).a;
    val*=mix(.80,1.30,ink);val+=ink*.028;
    // Chi siede fa ombra sul capitonné e scalda di rosso l'argento vicino.
    vec3 d=pos-seat;float r=length(d*vec3(.55,1.,1.));
    float hood=exp(-sq(sq(r/54.)));
    val*=1.-.86*hood*ember;
    float under=exp(-(sq(pos.x-48.)+sq(pos.z))/760.)*smoothstep(-.35,-.8,n.y)*smoothstep(138.,150.,pos.y)*(1.-smoothstep(158.,166.,pos.y));
    val*=1.-.82*under*ember;
    float red=ember*exp(-sq(r/50.))*(.0+.44*max(dot(n,normalize(seat-vec3(26.,0.,0.)-pos)),0.))*sq(shine[mat])*(.35+.65*ev+gloss);
    o=vec4(clamp(val,.0,1.),clamp(red,0.,1.),0.,1.);
  }`);
  const develop=link(G+`
  const vec2 P[3]=vec2[3](vec2(-1.),vec2(3.,-1.),vec2(-1.,3.));
  void main(){gl_Position=vec4(P[gl_VertexID],0.,1.);}`,G+`
  precision highp sampler2D;
  uniform sampler2D image,depth,letters;uniform vec2 size,clip;
  uniform float show,cell,stir,t,floorY,fade;
  out vec4 o;
  float iz(ivec2 p){
    float d=texelFetch(depth,clamp(p,ivec2(0),ivec2(size)-1),0).r*2.-1.;
    return ((clip.y+clip.x)-d*(clip.y-clip.x))/(2.*clip.x*clip.y);
  }
  float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  void main(){
    ivec2 p=ivec2(gl_FragCoord.xy);
    vec4 c=texelFetch(image,p,0);
    float z=iz(p),far=1./clip.y,val=c.r,ao=0.,edge=0.;
    int s=max(1,int(cell*.13)),l=max(3,int(cell*.62));
    if(c.a>.0){
      for(int i=0;i<4;i++){
        ivec2 d=i==0?ivec2(1,0):i==1?ivec2(-1,0):i==2?ivec2(0,1):ivec2(0,-1);
        float e=iz(p+d*s)-z;
        edge+=e<-z*.013?1.:0.;
        ao+=clamp((iz(p+d*2*s)-z)/(z*.011)-.15,0.,1.)+clamp((iz(p+d*l)-z)/(z*.027)-.12,0.,1.);
      }
      // Sul nero il contorno si accende, al contrario che sulla carta.
      val=val*(1.-.092*ao)-.02*ao+.052*edge*(.4+val);
    }
    // Il trono si stampa carattere per carattere, dai piedi alla corona.
    vec2 g=vec2(cell*.62,cell),id=floor(gl_FragCoord.xy/g),mid=(id+.5)*g;
    float seed=hash(id+3.),up=clamp(mid.y/size.y,0.,1.);
    float when=show*1.75-up*.55-seed*.42;
    float solid=smoothstep(.40,.62,when),type=step(0.,when)*(1.-solid);
    float loose=step(1.-stir,hash(id+floor(t*9.)*.37+11.))*solid;
    vec3 white=vec3(.955,.965,1.),fire=vec3(.93,.106,.141);
    vec3 col=white*pow(clamp(val*1.06,0.,1.),1.16)+fire*c.g*1.15;
    float alpha=c.a*solid*(1.-loose);
    if(type+loose>0.){
      vec4 m=texelFetch(image,ivec2(mid),0);
      float lum=clamp(m.r*1.7,0.,1.);
      vec2 f=(gl_FragCoord.xy-mid)/g*vec2(.70,1.)+.5;
      float k=floor(clamp(1.+lum*9.+floor(seed*3.),1.,14.));
      float ink=textureLod(letters,vec2((k+f.x)/16.,1.-f.y),log2(64./cell)).a*m.a;
      float w=max(type,loose);
      col=mix(col,white*(.30+.75*lum),w*step(.001,1.-alpha));
      alpha=max(alpha,ink*w);
      if(loose>0.)alpha=max(alpha,c.a*.35);
    }
    alpha*=fade;
    o=vec4(clamp(col,0.,1.)*alpha,alpha);
  }`);
  function link(vs,fs){
    const p=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
    for(let i=0;i<n;i++){const {name}=gl.getActiveUniform(p,i);u[name]=gl.getUniformLocation(p,name)}
    return {p,u};
  }
  const letters=gl.createTexture();
  function typeset(){
    const c=document.createElement('canvas');c.width=1024;c.height=64;
    const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';
    x.font='bold 58px Mono,monospace';
    [...glyphs].forEach((ch,i)=>x.fillText(ch,i*64+32,33));
    gl.bindTexture(gl.TEXTURE_2D,letters);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  }
  typeset();
  document.fonts.load('bold 58px Mono').then(typeset,()=>{});

  // La costruzione corre in un worker. Se non si può, si fa qui, una volta sola.
  const pieces={};let ready=null;
  function store(name,{pos,nor,idx}){
    const vao=gl.createVertexArray();gl.bindVertexArray(vao);
    const put=(target,data)=>{gl.bindBuffer(target,gl.createBuffer());gl.bufferData(target,data,gl.STATIC_DRAW)};
    put(gl.ARRAY_BUFFER,pos);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.SHORT,false,8,0);
    put(gl.ARRAY_BUFFER,nor);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,true,4,0);
    put(gl.ELEMENT_ARRAY_BUFFER,idx);gl.bindVertexArray(null);
    pieces[name]={vao,count:idx.length};
  }
  function build(quality){
    return ready??=new Promise(done=>{
      const here=()=>{for(const k in HOLD)if(!pieces[k])store(k,window.riTrono(quality,k));done()};
      try{
        const url=URL.createObjectURL(new Blob([`const window={};window.riTrono=${window.riTrono};onmessage=e=>{for(const k of e.data.names){const m=window.riTrono(e.data.quality,k);postMessage({k,m},[m.pos.buffer,m.nor.buffer,m.idx.buffer])}}`],{type:'text/javascript'}));
        const w=new Worker(url);
        const end=()=>{w.terminate();URL.revokeObjectURL(url)};
        let left=Object.keys(HOLD).length;
        w.onmessage=e=>{store(e.data.k,e.data.m);if(!--left){end();done()}};
        w.onerror=()=>{end();here()};
        w.postMessage({quality,names:Object.keys(HOLD)});
      }catch{here()}
    });
  }

  let W=0,H=0,ms,plain,color,zbuf;
  function resize(w,h){
    if(w===W&&h===H)return;
    W=canvas.width=w;H=canvas.height=h;
    for(const x of [ms?.f,plain])if(x)gl.deleteFramebuffer(x);
    for(const x of [color,zbuf])if(x)gl.deleteTexture(x);
    for(const x of [ms?.c,ms?.z])if(x)gl.deleteRenderbuffer(x);
    const tex=(internal,format,type)=>{
      const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texStorage2D(gl.TEXTURE_2D,1,internal,W,H);
      for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
      return t;
    };
    color=tex(gl.RGBA8);zbuf=tex(gl.DEPTH_COMPONENT24);
    plain=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,plain);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,zbuf,0);
    ms={f:gl.createFramebuffer(),c:gl.createRenderbuffer(),z:gl.createRenderbuffer()};
    const samples=Math.min(W*H>1500000?2:4,gl.getParameter(gl.MAX_SAMPLES));
    gl.bindFramebuffer(gl.FRAMEBUFFER,ms.f);
    gl.bindRenderbuffer(gl.RENDERBUFFER,ms.c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,gl.RGBA8,W,H);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,ms.c);
    gl.bindRenderbuffer(gl.RENDERBUFFER,ms.z);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,gl.DEPTH_COMPONENT24,W,H);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,ms.z);
  }
  let blank=true;
  function clear(){
    if(blank)return;blank=true;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  }
  const RAD=Math.PI/180;
  // La seduta cade sempre in (x,y): i progetti ci si appoggiano da soli.
  function draw({piece='trono',yaw,pitch,roll=0,scale,x,y,dist=560,show=1,ember=1,stir=0,time=0,beam=-400,fade=1,cell=11}){
    const mesh=pieces[piece],SEAT=HOLD[piece];
    if(!mesh||show<=0||fade<=0){clear();return}
    blank=false;
    const a=yaw*RAD,b=pitch*RAD,l=roll*RAD,{sin,cos}=Math;
    const f=[sin(a)*cos(b),sin(b),-cos(a)*cos(b)],R=[cos(a),0,sin(a)];
    const D=[R[1]*f[2]-R[2]*f[1],R[2]*f[0]-R[0]*f[2],R[0]*f[1]-R[1]*f[0]];
    const r=R.map((v,i)=>v*cos(l)+D[i]*sin(l)),d=D.map((v,i)=>v*cos(l)-R[i]*sin(l));
    const eye=SEAT.map((v,i)=>v-f[i]*dist),near=dist-210,far=dist+210,focal=dist*scale;
    gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);
    gl.bindFramebuffer(gl.FRAMEBUFFER,ms.f);gl.clearColor(0,0,0,0);gl.clearDepth(1);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(sculpt.p);
    let u=sculpt.u;
    gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.right,r);gl.uniform3fv(u.down,d);gl.uniform3fv(u.front,f);gl.uniform3fv(u.seat,SEAT);
    gl.uniform4f(u.lens,2*focal/W,2*focal/H,2*x/W-1,1-2*y/H);gl.uniform2f(u.clip,near,far);
    gl.uniform1f(u.t,time);gl.uniform1f(u.beam,beam);gl.uniform1f(u.ember,ember);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,letters);gl.uniform1i(u.letters,0);
    gl.bindVertexArray(mesh.vao);gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_INT,0);gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,plain);
    gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);
    gl.useProgram(develop.p);u=develop.u;
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,color);
    gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,zbuf);
    gl.uniform1i(u.letters,0);gl.uniform1i(u.image,1);gl.uniform1i(u.depth,2);
    gl.uniform2f(u.size,W,H);gl.uniform2f(u.clip,near,far);
    gl.uniform1f(u.show,show);gl.uniform1f(u.cell,cell);gl.uniform1f(u.stir,stir);gl.uniform1f(u.t,time);gl.uniform1f(u.fade,fade);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.activeTexture(gl.TEXTURE0);
  }
  return {build,resize,draw,clear,get ready(){return !!pieces.trono}};
};
