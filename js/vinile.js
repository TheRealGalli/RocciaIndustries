// SUPERPERSONA. The same coordinates also typeset a still in the canvas fallback.
// b.z is the track (1–24, outside in) or material ID. b.w holds the cut depth.
window.riVinyl = function(put,rand){
  const tau=Math.PI*2;
  const gray=value=>Math.min(255,Math.round(value))*0x010101;
  function cut(r,n,z,material,depth,color,scatter=0,offset=0){
    for(let i=0;i<n;i++){
      const angle=(i+offset+.22*rand())*tau/n;
      const radius=r+scatter*(rand()-.5);
      const c=typeof color==='function'?color(angle,i):color;
      put(radius*Math.cos(angle),radius*Math.sin(angle),z,c,material,depth);
    }
  }

  // Pressed edge, paired strobe marks and run-out.
  cut(.469,1220,-.013,-1,.3,0x53545b);
  cut(.465,1180,-.003,-1,.94,0xeeeeee);
  cut(.454,1080,0,-2,.92,(a,i)=>i%9<4?0xbbbbc0:0x15151b);
  cut(.449,1080,0,-2,.61,(a,i)=>i%9<4?0x77777b:0x101018);
  cut(.441,1080,0,-1,.68,0x999999);
  cut(.163,430,0,-1,.38,0x555559);
  cut(.157,430,0,-1,.8,0xdddddd);

  for(let track=1;track<=24;track++){
    const r=.431-(track-1)*.01135;
    const density=Math.round(tau*r*376);
    const strength=.72+.28*rand();
    for(let j=0;j<2;j++){
      const depth=strength*(j?.47:1);
      cut(r-j*.0048,density,0,track,depth,a=>{
        const flare=Math.pow(Math.abs(Math.cos(a+.73)),17);
        const sheen=Math.pow(Math.abs(Math.sin(a+.73)),8);
        return gray((62+flare*182+sheen*110)*depth);
      },.0016,j*.5);
    }
  }

  // Pigment on the paper label and the R / sword die.
  const mark=new Path2D(window.riMark);
  const ctx=document.createElement('canvas').getContext('2d');
  for(let i=-53;i<=53;i++){
    for(let j=-53;j<=53;j++){
      const x=j*.00286,y=i*.00286;
      const radius=Math.hypot(x,y);
      if(radius>.151 || radius<.009)continue;
      const white=ctx.isPointInPath(mark,109+x*955,134+y*955,'evenodd');
      const rim=Math.abs(radius-.141)<.0017;
      put(x,y,.002,white?0xfffbf3:rim?0x93000b:0xff1523,white?-4:-3,rim?.55:1);
    }
  }
  cut(.009,44,.002,-1,.8,0xaaaaaa);
};

window.riVinylGL = `
void vinyl(){
  float track=b.z,depth=b.w,seed=b.y;
  float r=length(a.xy);
  float load=smoothstep(track<=-3.?.585:.645,.97,chapter);
  float depart=smoothstep(1.15,1.72,chapter);
  float travel=1.-smoothstep(.0,.79,load-.21*(r+seed*.5));
  float spin=t*.53;
  // The cut rotates beneath the light. The label settles into reading position.
  float angle=track<=-3.?.065*sin(t*.78):spin;
  vec3 q=a.xyz;
  q.xy=rot(angle+depart*depart*3.4-travel*(2.5+seed*1.6+r*3.))*q.xy;
  q.xy*=1.+travel*(.75+seed*.58);
  q.y+=travel*(.17*sin(seed*19.+r*28.)-.07);
  float slant=.58+.24*sin(t*.67)+tilt.x*.43;
  vec2 rad=rot(slant)*normalize(q.xy);
  float beam=pow(abs(rad.x),19.);
  float sheen=pow(abs(rad.y),9.);
  float foil=.13+.87*beam+.47*sheen;
  vec3 ink=rgb(a.w);
  float size=max(1.38,box.z*.0066);
  float opacity=.96;
  if(track>0.){
    float fleck=.75+.25*seed;
    ink=vec3(.94,.965,1.)*depth*fleck*(.105+foil);
    float highlight=pulse((track-band)*2.1);
    float playhead=pow(max(0.,dot(rad,vec2(cos(t*1.84),sin(t*1.84)))),18.);
    ink=mix(ink,vec3(1.,.026,.067)*(.72+.36*depth)+playhead*vec3(.34,.48,.30),highlight);
    size*=1.+highlight*(.38+.35*playhead);
  }else if(track<=-3.){
    ink*=depth*(.87+.13*seed+.07*sin(8.*q.x-4.*q.y+t));
    size*=.95;
  }else if(track==-2.){
    ink*=.39+foil;
    size*=.93;
  }else{
    ink=vec3(.94,.96,1.)*(.46+foil)*depth;
  }
  q.yz=rot(-.26+.09*sin(t*.66)+tilt.y*.27+.46*travel-.79*depart)*q.yz;
  q.xz=rot(.14*cos(t*.64)-tilt.x*.28+.35*travel)*q.xz;
  q.xy*=(1.-.60*depart)/(1.-q.z*.29);
  glyph=3.+floor(seed*13.);
  opacity*=smoothstep(.0,.43,load-.20*seed)*(1.-smoothstep(.33+.19*seed,1.,depart));
  place(box.xy+q.xy*box.z,size,opacity,ink);
}
`;
