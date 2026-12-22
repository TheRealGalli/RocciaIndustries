// Coordinates in world space until the last projection. a: xyz + RGB,
// b: piece ID, stable random seed, two material parameters.
window.riVertex = `
precision highp float;
attribute vec4 a,b;
uniform vec2 res, tilt;
uniform float drift,chapter,band;
uniform vec4 box, hand[5];
uniform float p,t,age,dpr,mobile,mode,amount;
varying vec4 tint;
varying float glyph;
const float pi=3.14159265;
vec3 rgb(float c){return mod(floor(c/vec3(65536.,256.,1.)),256.)/255.;}
mat2 rot(float v){float c=cos(v),s=sin(v);return mat2(c,s,-s,c);}
float pulse(float d){return exp(-d*d);}
void place(vec2 pos,float diameter,float alpha,vec3 color){
  gl_PointSize=dpr*diameter;
  tint=vec4(clamp(color,0.,1.),clamp(alpha,0.,1.));
  gl_Position=alpha<.004?vec4(3.,3.,0.,1.):vec4(pos/res*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}

// Advect the ink through two lifting layers. Rotating around each eddy
// preserves local area, so successive folds stretch the plume into filaments.
vec2 eddy(vec2 q,vec2 origin,float radius,float strength){
  vec2 d=(q-origin)/radius;
  return origin+radius*rot(strength*exp(-dot(d,d)))*d;
}
vec2 current(vec2 q,float depth,float surge){
  float clock=t*.48+depth*(.64+.16*sin(.68*t));
  float lift=q.y+clock*.13;
  // Alternating shear and curl. Work in square coordinates to keep the rolls
  // round at all aspect ratios, including portrait screens.
  q.x+=.053*sin(10.*lift+2.3*q.x)+.024*sin(17.*lift+clock+4.*q.x);
  q.y+=.031*cos(13.*q.x+clock*1.6+lift*3.);
  vec2 upper=vec2(.01+.062*cos(clock*1.1),-.25+.073*sin(clock));
  vec2 lower=vec2(.055+.055*sin(clock*.9),.29+.089*cos(clock*.92));
  q=eddy(q,upper,.163,2.4+.88*sin(1.7*clock));
  q=eddy(q,lower,.186,-2.14+.92*cos(1.5*clock));
  q=eddy(q,vec2(.02+.14*cos(clock),.06*sin(clock)),.15+surge*.074,2.85*surge);
  q.x+=.012*sin(31.*q.y+9.*q.x+clock*2.);
  q.y+=.011*sin(39.*q.x-15.*q.y-clock*2.7);
  return q;
}

void printMaster(){
  float v=a.y/1350.,dy=2.*v-1.,x=(a.x-540.)/mix(615.,515.,mobile);
  float zoom=smoothstep(.035,.485,p);
  float turn=smoothstep(.45,.905,p);
  float surge=sin(turn*pi);
  float side=min(res.x,res.y);
  float depth=b.y-.5;
  float front=mix(.82,.77,mobile)+drift;
  vec2 center=vec2(res.x*.5,res.y*.5+25.);
  vec2 pos;
  float opacity=b.w,size;
  glyph=b.z;
  if(b.x<.5){
    pos=vec2(box.x+x*(res.x-box.x),(v*1.19-.095)*res.y);
    pos.y+=(box.y-.5*res.y)*(1.-abs(dy))*(1.-smoothstep(.26,.41,p));
    float veil=mobile*(1.-smoothstep(.25,.36,p));
    pos.x+=box.z*mix(.36,.43,mobile)*(1.-x*.62)+veil*res.x*.58*smoothstep(.1,.53,-dy);

    vec2 root=vec2(box.x+box.z*.50,box.y);
    float tether=length((pos-root)/side);
    float freedom=mix(smoothstep(.025,.25,tether),1.,smoothstep(.20,.48,p));
    vec2 q=(pos-vec2((front-drift)*res.x,.5*res.y))/side;
    // The ink is tied to the chair at rest. The advancing tide frees the
    // foremost layer, which rolls over the lettering before the body arrives.
    // A quieter layer fills the lee of each vortex. Preserve a little of
    // the master density there so the paper never shows through as a stripe.
    float skin=smoothstep(.04,.44,depth);
    vec2 shift=(current(q,depth,surge)-q)*(1.-.84*skin)*(1.-.64*smoothstep(.30,.49,abs(q.y)));
    pos+=side*shift*freedom*(.72+.43*surge);
    float edge=box.x+box.z*(.405+.14*smoothstep(.04,.31,-dy));
    opacity*=mix(smoothstep(edge-box.z*.06,edge+box.z*.24,pos.x),1.,smoothstep(.32,.54,abs(dy)));
    opacity*=1.-veil*.96*smoothstep(.32,.54,-dy);
    opacity=mix(opacity,b.w,smoothstep(.25,.53,p));
    // Keep an airy seam between the back and the rising plume on narrow phones.
    opacity*=1.-veil*(1.-smoothstep(edge-.025*side,edge+.04*side,pos.x));
    float curl=sin(9.*v+t*.45+4.*shift.y);
    pos.x+=res.x*(drift-surge*(.070+.061*curl+.094*depth)*(1.-skin));
    pos.x+=res.x*skin*(.05+.016*cos(t*.81+23.*v));
    pos.x-=side*(1.-skin)*.095*smoothstep(.30,.49,p)*(1.-turn);
    pos.y+=surge*side*.045*sin(v*18.+t*.73+depth);
    size=clamp((res.y+res.x)*.00155,2.4,6.)*(.92+.75*b.w)*(.99+.35*skin+.36*surge+.23*smoothstep(.32,.54,abs(q.y)));
    opacity*=1.-smoothstep(.855,.92,p);
  }else{
    // Track the volute of the armrest. Opening geometry and the close-up
    // use exactly the same glyph index and position in the print matrix.
    float unit=box.z/158.;
    float target=mix(clamp(res.x/120.,8.5,15.),clamp(res.x/48.,7.,12.),mobile);
    float mag=unit*pow(target/unit,zoom);
    vec2 focus=mix(vec2(524.,674.25),vec2(mix(522.,494.,mobile),699.),zoom);
    // Give the title room during the first half of the zoom.
    float settle=smoothstep(.225,.485,p);
    vec2 offset=mix(vec2(.095*res.x,0.),vec2(0.,.115*res.y),mobile);
    pos=mix(box.xy+offset*smoothstep(.05,.29,p),center,settle)+(a.xy-focus)*mag;
    size=max(2.2,mag*mix(1.94,1.49,zoom));
    if(p>.45){
      vec2 q=(pos-vec2(front*res.x,.5*res.y))/side;
      float caught=smoothstep(-.32,.08,q.x+.067*sin(9.*q.y+t*.45)+.10*depth);
      float lift=surge*caught;
      pos+=side*lift*(current(q,depth,surge)-q-vec2(.15+.07*depth,.1*depth));
      size=mix(size,3.+b.y,lift);
      opacity*=1.-smoothstep(.66,.87,p);
    }
  }
  place(pos,size,opacity,vec3(0.));
}
vec3 brand(float i){
  if(i<1.)return vec3(1.);
  if(i<2.)return vec3(.14,.81,.30);
  if(i<3.)return vec3(1.,.15,.16);
  if(i<4.)return vec3(.20,.68,1.);
  if(i<5.)return vec3(.67,.41,1.);
  if(i<6.)return vec3(1.,.81,.18);
  if(i<7.)return vec3(1.,.44,.09);
  return vec3(1.,.93,.71);
}
void signature(){
  float entry=smoothstep(1.16,1.83,p);
  float hue=mod(age/2.5,8.);
  float phase=fract(hue);
  vec3 c=brand(floor(hue));
  float wave=.7*a.x+.3*a.y;
  c=mix(c,brand(mod(floor(hue)+1.,8.)),smoothstep(.62+.23*wave,.86+.23*wave,phase));
  float show=smoothstep(.0,.48,entry-.51*(wave+.5));
  vec3 q=a.xyz;
  float build=1.-smoothstep(.15,.985,entry);
  float row=(b.w-77.)/77.;
  q.x+=build*(.28*sin(18.*row)+.24*row);
  q.y*=1.-build*.89;
  q.z+=.024*sin(q.y*5.+t)*sin(q.x*4.-t*.7)+.11*(1.-show);
  q.xz=rot(.09*sin(t*.71)+tilt.x*.1)*q.xz;
  q.yz=rot(.055*cos(t*.62)+tilt.y*.08)*q.yz;
  q.xy/=1.-q.z*.38;
  q.y+=(1.-show)*.08;
  vec2 origin=mix(vec2(res.x*.37,res.y*.5),box.xy,entry);
  float glint=pulse(10.*(q.x+q.y*.34+.83*sin(t*.74)));
  if(a.w==0.)c=vec3(.014+.035*glint);
  else c+=.25*glint;
  // Trace only the sword when the signature settles.
  if(b.z>.5){
    float slash=mod(age,5.);
    float shine=pulse((q.x-q.y+1.35-slash*1.17)*5.);
    c+=shine*vec3(1.,.15,.12);
  }
  glyph=3.+floor(b.y*13.);
  place(origin+box.z*q.xy,max(1.6,box.z*.0122),show,c);
}
vec3 cut(vec3 q,float spin,float tip){
  q.xz=rot(spin)*q.xz;
  q.yz=rot(tip)*q.yz;
  return q;
}
void jewel(inout vec3 q,inout vec3 color,inout float alpha,inout float size){
  float cycle=mod(age,13.);
  float set=smoothstep(3.,6.,cycle)*(1.-smoothstep(10.,12.8,cycle));
  float grow=smoothstep(4.5,7.3,cycle)*(1.-smoothstep(9.7,11.55,cycle));
  float swing=.24*sin(t*1.6)+tilt.x*.27;
  if(b.x<1.5){
    float spin=t*.68+tilt.x*.64;
    float tip=mix(.244+.14*sin(t*.97)+tilt.y*.28,1.50,set);
    vec3 n=cut(color*2.-1.,spin,tip);
    q.y+=.21*(1.-set);
    q=cut(q,spin,tip);
    q*=mix(.418,.134,set);
    q.y=-q.y;
    if(n.z<0.)alpha*=.095;
    float light=dot(n,normalize(vec3(-.42,.78,.55)));
    float fire=pow(max(0.,dot(n,normalize(vec3(.50,-.25,.85)))),12.);
    float refract=.5+.5*cos(dot(n,vec3(6.,9.,8.))+b.z*.51);
    float l=clamp(.04+.69*max(light,0.)+.45*refract+.92*fire,0.,1.);
    if(b.z==0.)l=.42+.31*cos(atan(q.y,q.x)*8.+t);
    vec3 cold=mix(vec3(.06,.09,.16),vec3(.93,.98,1.),l);
    vec3 gold=mix(vec3(.15,.077,.01),vec3(1.32,.93,.27),l)+smoothstep(.68,.95,l)*vec3(.0,.2,.6);
    color=mix(cold,gold,.5+.5*sin(age*.86-.36));
    if(b.x>.5){color=mix(color,vec3(1.,.98,.86),.85);size*=.75;alpha*=.84;}
    size*=mix(1.22,.55,set);
  }else{
    alpha*=smoothstep(b.z*.84,b.z*.84+.12,grow);
    q*=vec3(.107,-.107,.107);
    q.xy*=.85+.15*grow;
    float shine=pulse(14.*(q.x+.32*q.y+.29*cos(t*2.7)));
    color=mix(vec3(.31,.14,.035),vec3(1.,.78,.31),.55+.45*b.w)+shine*vec3(.5,.6,.81);
    size*=.77;
  }
  q.xz=rot(set*swing)*q.xz;
  q.xy=rot(.07*sin(t)*set)*q.xy;
}
void sky(inout vec3 q,inout vec3 color,inout float alpha,inout float size){
  float st=mod(age/5.6,3.);
  vec3 f=vec3(1.-smoothstep(.47,1.,st)+smoothstep(2.47,3.,st),
    smoothstep(.47,1.,st)-smoothstep(1.47,2.,st),smoothstep(1.47,2.,st)-smoothstep(2.47,3.,st));
  float r=pow(a.x,.72), theta=a.y*2.*pi;
  float h=(a.z+b.z+b.w-1.5);
  float fuzz=theta*.075+pow(b.y,5.)*theta;
  float phase=5.6*r+floor(a.z*3.)*2.*pi/3.+fuzz+t*.26;
  vec3 spiral=vec3(r*cos(phase),.083*h,r*sin(phase));
  float signum=step(.5,b.y)*2.-1.;
  float twist=phase*signum-t*.51;
  vec3 binary=vec3(.48*r*cos(twist)+.48*signum,.13*h+.13*signum,.48*r*sin(twist));
  binary.xz=rot(t*.24)*binary.xz;
  float wave=sin(5.*theta+3.*r-t*1.4);
  vec3 halo=vec3(cos(theta)*(.32+.64*r),wave*.23+.065*h,sin(theta)*(.32+.64*r));
  q=(spiral*f.x+binary*f.y+halo*f.z)*.47;
  q.yz=rot(.65+.16*sin(.62*t)+.23*tilt.y)*q.yz;
  q.xy=rot(-.39+.32*sin(t*.35)+.25*tilt.x)*q.xy;
  vec3 dust=mix(vec3(.94,.42,.12),vec3(.29,.64,1.),.5+.46*sin(phase-5.6*r-t*.26));
  color=mix(dust*f.x+mix(vec3(.22,.7,1.),vec3(1.,.28,.6),step(0.,signum))*f.y+
    mix(vec3(.42,.26,1.),vec3(.27,1.,.89),.5+.5*wave)*f.z,color,.28);
  color=mix(vec3(1.,.95,.76),color,smoothstep(.04,.46,r));
  alpha*=.57+.32*sin(t*2.+b.y*135.);
  size*=.58+.6*b.y;
  if(b.z>.994){size*=2.6;glyph=2.;color=vec3(1.);alpha=.92;}
}
// A single eight-second phrase. The scan sweeps across the filament,
// winds it into a coil, then releases it into a travelling wave.
void signalLine(inout vec3 q,inout vec3 color,inout float alpha,inout float size){
  float u=a.x;
  float edge=max(0.,1.-u*u);
  float phase=2.*pi*fract(age/8.);
  float beat=.5+.5*cos(16.*phase);
  float coil=smoothstep(.35,.94,cos(phase-2.48));
  float dance=smoothstep(-.16,.83,cos(phase-4.45));
  float scan=-.84*cos(2.*phase);
  float d=u-scan;
  float focus=pulse(d*5.7);
  float winding=6.9*u-3.*phase;
  float wave=5.5*u-6.*phase+.46*sin(2.*phase);
  float sweep=focus*sin(25.*d)*(.091+.032*beat);
  float groove=.158*sin(wave)+.038*sin(2.*wave+phase);
  float quiet=.012*sin(4.*u+2.*phase);
  float y=mix(quiet+sweep,groove+.17*sweep,dance);
  y=mix(y,.178*cos(winding),coil);
  q=vec3(.445*u-.155*edge*coil*sin(winding),
         y*edge+.022*sin(3.*phase)*dance,
         .103*edge*(coil*sin(winding)+dance*cos(wave)));
  float spark=focus*(1.-.55*coil);
  float halo=1.+1.45*spark+.42*beat;
  q.xy+=a.yz*(.40+.60*edge)*halo;
  if(b.x>.5){
    color=vec3(.98,.006,.046);
    alpha*=.12+.19*b.z+.24*spark;
    size*=.66+.56*b.y;
  }else{
    color=vec3(1.,.04+.26*spark,.085+.15*spark);
    size*=.84+.32*spark;
  }
  alpha*=smoothstep(0.,.052,edge);
}
${window.riVinylGL}
void main(){
  if(mode>7.5){vinyl();return;}
  if(mode<-.5){printMaster();return;}
  if(mode>6.5){signature();return;}
  float id=b.x,seed=b.y;
  vec3 q=a.xyz,color=rgb(a.w);
  float size=clamp(box.z*.0076,1.43,6.),alpha=.96;
  glyph=2.+floor(seed*14.);
  float yaw=.155*sin(t*.8)+tilt.x*.23;
  float pitch=.088*cos(t*.76)+tilt.y*.15;
  if(mode<.5){
    if(id==1.){
      vec2 hub=vec2(-.095,-.025);
      q.xy=hub+rot(t*3.49)*(q.xy-hub);
      color*=.81+.4*pow(abs(cos(atan(q.y-hub.y,q.x-hub.x)-.53)),8.);
    }else if(id==2.){
      vec2 pivot=vec2(.315,-.2);
      q.xy=pivot+rot(.079*(1.-cos(.89*t)))*(q.xy-pivot);
    }
    q*=.77;pitch-=.26;size*=.82;
  }else if(mode<1.5){
    float sail=clamp((200.*q.x+2.-.2*(200.*q.y+72.))/51.,0.,1.);
    if(color.r>color.g+.01 && q.y<-.17){
      float wave=t*3.5-7.5*sail+q.y*5.;
      q.y+=sail*(.020*sin(wave)+.005*sin(1.7*wave+1.));
      q.x+=.006*sail*cos(wave);
      q.z+=.026*sail*cos(wave);
      color*=.95+.19*cos(wave);
    }
    float rise=smoothstep(.0,.66,age+.23*q.y);
    q.y+=.24*(1.-rise);alpha*=rise;
  }else if(mode<2.5){
    if(id<2.5){
      vec2 home=vec2(id*.1525,id==0.?-.035:abs(id)*.0235-.01);
      vec2 local=rot(-id*pi/22.5)*(q.xy-home)/(id==0.?1.12:1.-.04*abs(id));
      vec4 pose=hand[int(id+2.)];
      q.xy=pose.xy+rot(pose.z)*local*(1.+pose.w*.15);
      q.z=pose.w*.115;
      for(int j=0;j<5;j++){
        vec4 front=hand[j];
        vec2 d=abs(rot(-front.z)*(q.xy-front.xy));
        if(front.w>pose.w+.0001 && all(lessThan(d,vec2(.137,.191)*(1.+front.w*.15))))alpha=0.;
      }
      color*=.88+.20*pose.w;size*=.92;
    }else{
      q.y+=.015*sin(8.*q.x+2.2*t);
      q.z=.18*sin(atan(q.y,q.x)+.30);
      if(q.z<0.){
        for(int j=0;j<5;j++){
          vec4 front=hand[j];
          vec2 d=abs(rot(-front.z)*(q.xy-front.xy));
          if(all(lessThan(d,vec2(.137,.191)*(1.+front.w*.15))))alpha=0.;
        }
      }
    }
    yaw*=.33;pitch*=.4;
  }else if(mode<3.5){
    // Depress only the sword. The stem telescopes inside the stationary collar.
    float spray=mod(age,3.8);
    float press=.016*smoothstep(.55,.69,spray)*(1.-smoothstep(.88,1.20,spray));
    yaw*=.28;pitch*=.24;
    if(id==1.){
      // A brief emission followed by drag, billowing vapour and settling droplets.
      // Each particle retains the height of the nozzle at its own time of release.
      float birth=.61+a.x*.235;
      float dt=max(0.,spray-birth);
      float fall=b.w*b.w*b.w;
      float spread=1.-exp(-dt*2.);
      float travel=(.20+.145*b.z)*(1.-exp(-dt*(4.4-1.6*fall)));
      float roll=dt*3.+a.z*4.+b.z*5.;
      // Same coordinate transform as the hilt stencil, including vertical pump travel.
      vec2 outlet=vec2(${(riElixir.nozzle.x-447)/1000},${(riElixir.nozzle.y-566)/1000});
      outlet.y+=.016*smoothstep(.55,.69,birth);
      q=vec3(outlet+vec2(travel,travel*(-.15+.34*a.y)),.01+a.z*travel*.42);
      q.xy+=spread*vec2(.019*sin(roll)+.014*dt,.035*cos(roll*1.3)+.052*a.y);
      q.y+=dt*dt*(.041*fall-.015);
      float life=dt/(1.25+.8*b.y);
      size*=.45+.49*fall+.44*spread;
      alpha*=smoothstep(0.,.018,dt)*(1.-smoothstep(.09,1.,life))*(.92-.53*spread);
      color=mix(vec3(.84,.60,1.),color,smoothstep(.0,.13,dt));
    }else if(id==2.){
      q.y+=press;
      alpha*=1.-smoothstep(-.183,-.176,q.y);
    }else{
      if(color.b>color.g+.06 && q.x>-.11 && q.x<.16 && q.y>-.06 && q.y<.3)
        q.y+=.004*sin(t*1.7+q.x*22.+q.y*8.);
      color+=.26*pulse(28.*(q.x+.34*q.y+.55*cos(t*.81)));
    }
  }else if(mode<4.5){jewel(q,color,alpha,size);yaw=0.;pitch=0.;}
  else if(mode<5.5){
    signalLine(q,color,alpha,size);
    yaw=0.;pitch=0.;
  }else{sky(q,color,alpha,size);yaw=0.;pitch=0.;}
  q.xz=rot(yaw)*q.xz;q.yz=rot(pitch)*q.yz;
  q.xy/=1.-q.z*.31;
  float arrive=smoothstep(.64,.94,p),leave=smoothstep(1.17,1.68,p);
  float unfold=arrive*(1.-leave)*amount;
  float reveal=smoothstep(.0,.62,unfold-.37*(.49-q.y));
  q.x+=.17*(1.-reveal)*sin(q.y*3.+1.8);
  q.y+=.12*(1.-reveal);
  vec2 origin=mix(box.xy,vec2(res.x*.68,res.y*.5),leave);
  place(origin+q.xy*box.z,size*(.99+.22*q.z),alpha*reveal,color);
}`;
