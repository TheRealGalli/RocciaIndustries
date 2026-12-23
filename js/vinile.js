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
      put(x,y,.002,white?0x42ff67:rim?0x2ccc52:0x06240f,white?-4:-3,rim?.55:1);
    }
  }
  cut(.009,44,.002,-1,.8,0xaaaaaa);
};

window.riVinylGL = `
// Shared projection. The spindle, record and pickup stay registered in 3D.
vec2 machine(vec3 q){
  q*=.77;
  q.xz=rot(.155*sin(t*.8)+tilt.x*.23)*q.xz;
  q.yz=rot(.088*cos(t*.76)+tilt.y*.15-.26)*q.yz;
  return deck.xy+q.xy*deck.z/(1.-q.z*.31);
}
void turntable(){
  vec3 q=a.xyz;
  if(b.x==2.){
    vec2 pivot=vec2(.315,-.2);
    float contact=smoothstep(1.76,1.98,chapter);
    float arm=mix(-.56,.079*(1.-cos(.89*t)),contact);
    q.xy=pivot+rot(arm)*(q.xy-pivot);
    q.z+=.048*(1.-contact);
  }
  float arrive=smoothstep(1.21,1.66,chapter);
  float reveal=smoothstep(.0,.64,arrive-.33*(.5-q.y));
  q.y+=.36*(1.-arrive);
  q.z-=.18*(1.-arrive);
  glyph=2.+floor(b.y*14.);
  place(machine(q),clamp(deck.z*.00623,1.28,5.),.96*amount*reveal,duo(rgb(a.w)));
}
// Sul telefono il disco nasce in basso a sinistra, più grande, passa da destra
// e sale al suo posto solo alla fine. Rende il centro e la grandezza.
vec3 journey(float c){
  float u=smoothstep(.73,.985,c),v=1.-u;
  vec2 way=res*(v*v*v*vec2(.34,.72)+3.*v*v*u*vec2(.84,.87)+3.*v*u*u*vec2(.79,.32));
  return vec3(way+u*u*u*recordBox.xy,mix(1.34,1.,u));
}
void vinyl(vec4 point,vec4 finish,vec2 source,float diameter,float alpha){
  float track=finish.z,depth=finish.w,seed=finish.y;
  float r=length(point.xy);
  float land=smoothstep(1.10,1.83,chapter);
  float settle=smoothstep(1.44,1.83,chapter);
  // The cut rotates beneath the light. The label settles into reading position.
  float angle=spin+(track<=-3.?.065*sin(t*.78)*(1.-land):.53*sin(t));
  vec3 q=point.xyz;
  float flying=1.-step(1.,chapter),fall=1.,ribbon=1.,phase=1.,near=0.;
  vec3 hub=vec3(recordBox.xy,1.);
  if(flying>.5){
    // Il volo. Ogni lettera lascia la nebbia, entra nel vortice attorno al
    // disco e scende sul suo posto: prima l'etichetta, poi un solco dopo
    // l'altro fino al bordo. Tutto dipende dallo scroll, nei due versi.
    phase=chapter-.045*seed-.045*clamp(.74-source.x/res.x,0.,1.);
    ribbon=smoothstep(.43-.02*mobile,.65-.06*mobile,phase);
    float start=mix(.555,.515,mobile)+mix(.30,.28,mobile)*min(1.,r/.469)+.025*seed;
    fall=smoothstep(start,start+.105,chapter);
    float sweep=smoothstep(start-.13,start+.105,chapter);
    float home=atan(point.y,point.x);
    vec2 d=source-mix(recordBox.xy,res*vec2(.45,.58),mobile);
    float from=atan(d.y,d.x);
    // Si gira sempre nello stesso senso: meno di un giro fino al solco.
    float gap=mod(from-home,2.*pi)-2.*pi;
    float around=home+gap*(1.-sweep)-.95*(1.-ribbon);
    float hash=fract(seed*57.31);
    near=smoothstep(.90,1.,hash)*(1.-fall);
    float wave=.68*sin(3.*from+t*.52+seed*2.)+.32*sin(7.*from-t*.71);
    // Il vortice si stringe man mano che i solchi si riempiono.
    float ring=(.485+.16*hash+.042*wave)*(1.-.14*smoothstep(.66,.92,phase));
    vec2 reach=vec2(ring);
    if(mobile>.5){
      // Le lettere ancora in volo inseguono il disco: la scia riempie lo schermo.
      hub=journey(chapter-(.03+.10*hash)*(1.-fall));
      float open=1.-smoothstep(.60,.90,phase);
      reach*=mix(vec2(1.),res*vec2(.50,.40)/(recordBox.z*hub.z*.565),open);
      hub.xy=mix(hub.xy,res*vec2(.5,.54),.62*open*(1.-fall));
    }
    q.xy=mix(reach,vec2(r),fall)*vec2(cos(around),sin(around));
    q.z+=(1.-fall)*(.10*sin(2.*from+t*.6)+.26*(hash-.4)+.42*near)+.10*sin(pi*fall);
  }
  q.xy=rot(angle+.32*sin(land*pi))*q.xy;
  float slant=.58+.24*sin(t*.67)+tilt.x*.43;
  vec2 rad=rot(slant)*normalize(q.xy);
  float beam=pow(abs(rad.x),19.);
  float sheen=pow(abs(rad.y),9.);
  float foil=.13+.87*beam+.47*sheen;
  vec3 ink=rgb(point.w);
  float size=max(1.38,recordBox.z*.0066);
  float opacity=.96;
  if(track>0.){
    float fleck=.75+.25*seed;
    ink=vec3(.94,.965,1.)*depth*fleck*(.105+foil);
    float highlight=pulse((track-band)*2.1)*(1.-smoothstep(1.1,1.5,chapter));
    float playhead=pow(max(0.,dot(rad,vec2(cos(t*1.84),sin(t*1.84)))),18.);
    ink=mix(ink,vec3(.17,1.,.32)*(.72+.36*depth)+playhead*vec3(.34,.48,.30),highlight);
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
  // Salendo sul trono il verde del disco diventa il rosso della pagina.
  ink=mix(ink,duo(ink),smoothstep(1.25,1.62,chapter));
  // The press lifts, passes above the rim, then descends on the spindle.
  vec3 mounted=vec3(vec2(-.095,-.025)+q.xy*(.310/.469),.009+q.z);
  mounted.z+=.16*(1.-settle);
  vec2 spindle=machine(mounted);
  q.yz=rot(-.26+.09*sin(t*.66)+tilt.y*.27)*q.yz;
  q.xz=rot(.14*cos(t*.64)-tilt.x*.28)*q.xz;
  vec2 pos=mix(hub.xy+q.xy*recordBox.z*hub.z/(1.-q.z*.29),spindle,land);
  pos.y-=deck.z*.159*sin(land*pi);

  size=mix(size*hub.z,max(1.14,deck.z*.00395),land);
  if(flying>.5){
    pos=mix(source,pos,ribbon);
    float light=.30+.55*seed+.15*sin(t*1.35+point.x*19.+point.y*7.);
    vec3 green=mix(vec3(.045,.65,.205),vec3(.35,1.,.51),light*light)*light;
    green=mix(green,vec3(.62,1.,.70),.75*near);
    // Toccando il solco la lettera ha un lampo, poi prende l'argento del disco.
    ink=mix(smoothstep(.39,.54,phase)*green,ink,smoothstep(.62,1.,fall));
    ink+=vec3(.20,.62,.30)*pulse((fall-.82)*8.)*(1.-smoothstep(.86,1.,fall))*(.35+.65*seed);
    size=mix(diameter*mix(1.,mix(1.12,.92,mobile)+1.7*near,ribbon),size,fall);
    opacity=mix(alpha,opacity,ribbon);
  }
  place(pos,size,opacity*amount,ink);
}
`;
