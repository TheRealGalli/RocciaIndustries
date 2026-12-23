// Coordinates in world space until the last projection. a: xyz + RGB,
// b: piece ID, stable random seed, two material parameters.
window.riVertex = `
precision highp float;
attribute vec4 a,b;
uniform vec2 res, tilt;
uniform float spin,chapter,band,sealAge,realm;
uniform vec4 deck,seal;
attribute vec4 mark,discPoint,discFinish;
uniform vec4 recordBox;
uniform vec4 box, hand[5];
// air è il tempo della nebbia: si ferma quando le lettere prendono il volo,
// così nessuna salta da un punto all'altro a metà strada.
uniform float p,t,air,age,dpr,mobile,mode,amount;
varying vec4 tint;
varying float glyph;
const float pi=3.14159265;
vec3 rgb(float c){return mod(floor(c/vec3(65536.,256.,1.)),256.)/255.;}
mat2 rot(float v){float c=cos(v),s=sin(v);return mat2(c,s,-s,c);}
// Una regola sola: argento, e tutto ciò che ha colore diventa rosso Roccia.
vec3 duo(vec3 c){
  float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b));
  return mix(vec3(dot(c,vec3(.33,.45,.22))),vec3(1.,.114,.153)*hi,smoothstep(.12,.34,hi-lo));
}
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
  float clock=air*.48+depth*(.64+.16*sin(.68*air));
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

void vinyl(vec4 point,vec4 finish,vec2 source,float diameter,float alpha);
void liftInk(vec2 pos,float size,float alpha){
  if(chapter<=.38 || discFinish.z==0.){
    place(pos,size,alpha*(1.-smoothstep(.59,.77,chapter)),vec3(0.));
    return;
  }
  vinyl(discPoint,discFinish,pos,size,alpha);
}

// The backrest and feet never leave their printed coordinates. Air comes
// in from the right, falls down the back and curls out along the floor.
void haze(){
  float u=a.x, seed=b.y, depth=a.z, h=res.y, w=res.x;
  vec2 foot=box.xy+box.z*vec2(.34,.817);
  float sweep=smoothstep(.035,.38,p);
  // Let the wave curl inward before it can escape above the viewport.
  float rise=smoothstep(.28,.84,min(p,.54));
  float roll=air*.52+depth*1.7;
  float width=min(w,h);
  float size=clamp(.0046*width,2.4,5.6)*(.65+.76*depth);
  float alpha=0.;
  vec2 pos;
  if(b.x<.5){
    // Parametric fall with slow recirculation behind the backrest.
    float life=fract(u+air*(.078+.024*depth));
    float bend=smoothstep(.0,.45,life);
    float fall=life*life;
    float spread=.044+.11*fall+.13*(1.-bend);
    vec2 axis=mix(box.xy+vec2(.48,-.29)*box.z,foot,fall);
    pos=axis+box.z*vec2(.23*(1.-fall)+.37*(1.-bend),-.15*(1.-bend));
    pos.x+=box.z*(spread*(a.y+b.z-1.)+.052*sin(11.*life+roll)-.15*sweep);
    pos.y+=box.z*(.13*(b.w-.5)+.07*sin(8.*life+roll));
    alpha=(.32+.52*sweep)*smoothstep(.0,.16,life)*(1.-smoothstep(.82,1.,life));
  }else if(b.x<1.5){
    float life=fract(u+air*(.046+.036*depth));
    float side=step(.73,b.w);
    float reach=mix(foot.x,w-foot.x,side)+.05*w;
    float travel=pow(life,1.26);
    float x=travel*reach*(2.*side-1.);
    float spread=smoothstep(.0,.42,life);
    float level=mix(foot.y,h*(.97-.095*depth),spread);
    level+=width*.035*sin(6.*life-roll)*spread;
    vec2 q=vec2(x/width,(a.y+b.z-1.)*(.073+.105*spread+.07*sweep));
    float phase=13.*q.x+roll;
    q.y+=spread*(.025*sin(phase)+.014*cos(phase*1.73-2.*roll)+.011*sin(phase*3.+roll));
    q.x+=spread*.032*sin(q.y*32.+roll+phase*.28);
    q=eddy(q,vec2(-.22+.04*sin(roll),-.04),.088,1.8);
    q=eddy(q,vec2(-.50+.06*cos(roll),-.03),.11,-1.62);
    pos=vec2(foot.x,level)+width*q;
    float reachFade=1.-smoothstep(.17,1.,life);
    alpha=smoothstep(.0,.15,life)*(.14+.33*reachFade+.44*sweep);
    // Keep the entry link legible until the visitor starts scrolling.
    float clearLink=1.-smoothstep(.0,.14,p);
    float lane=1.-smoothstep(.30,.60,pos.x/w);
    alpha*=1.-.91*lane*clearLink*smoothstep(.8,.88,pos.y/h);
    alpha*=mix(.52,1.,smoothstep(.0,.28,p))+.13*sin(17.*life-roll);
    alpha*=1.-smoothstep(.87,1.,life);
    size*=1.+.42*spread;
  }else{
    // Character cloud ahead of the black floor. Delayed waves travel
    // outwards from the contact point, merging behind the leading edge.
    float x=u*1.10-.05;
    float lead=abs(x-foot.x/w);
    float clock=roll*1.4+rise*6.;
    float wave=.049*sin(x*12.+clock)+.022*cos(x*21.-clock)+.012*sin(x*43.+roll);
    float shore=1.15-1.42*rise;
    vec2 q=vec2((x-.5)*w/width,(a.y+b.w-1.)*.15);
    q.y+=.018*sin(19.*q.x+roll+q.y*13.);
    q.x+=.029*sin(q.y*30.+clock+q.x*6.);
    q=eddy(q,vec2(.12-.22*rise,-.04),.14,2.);
    q=eddy(q,vec2(-.26+.13*rise,-.025),.113,-1.95);
    pos=vec2(.5*w,(shore+wave+.11*(lead-.33))*h)+width*q;
    alpha=smoothstep(.02,.19,rise)*(.36+.60*seed);
    size*=1.3;
  }
  glyph=3.+floor(seed*13.);
  liftInk(pos,size,alpha);
}
void printMaster(){
  vec2 pos;
  float size,opacity=b.w;
  glyph=b.z;
  if(b.x<.5){
    float v=a.y/1350.,dy=2.*v-1.,x=(a.x-540.)/mix(615.,515.,mobile);
    float side=min(res.x,res.y);
    float contact=smoothstep(.015,.265,p);
    float surge=smoothstep(.20,.62,p);
    pos=vec2(box.x+x*(res.x-box.x),(v*1.19-.095)*res.y);
    pos.y+=(box.y-.5*res.y)*(1.-abs(dy));
    float veil=mobile*(1.-smoothstep(.20,.43,p));
    pos.x+=box.z*mix(.36,.43,mobile)*(1.-x*.62)+veil*res.x*.58*smoothstep(.1,.53,-dy);
    vec2 q=(pos-vec2(mix(.82,.77,mobile)*res.x,.5*res.y))/side;
    float skin=smoothstep(.04,.44,b.y-.5);
    float tether=length((pos-box.xy-vec2(.5*box.z,0.))/side);
    pos+=side*(current(q,b.y-.5,surge)-q)*(.72-.57*skin)*smoothstep(.025,.25,tether);
    float edge=box.x+box.z*(.39+.14*smoothstep(.04,.31,-dy));
    pos.x-=side*(.09*contact+.14*surge)*(1.-skin);
    opacity*=mix(smoothstep(edge-box.z*.06,edge+box.z*.24,pos.x),1.,max(smoothstep(.32,.54,abs(dy)),contact));
    opacity*=1.-veil*.96*smoothstep(.32,.54,-dy);
    pos.x+=res.x*skin*(.05+.016*cos(air*.81+23.*v));
    size=clamp((res.y+res.x)*.00155,2.4,6.)*(.92+.75*b.w)*(.99+.35*skin+.36*surge);
  }else{
    float unit=box.z/158.;
    pos=box.xy+(a.xy-vec2(524.,674.25))*unit;
    size=max(2.2,unit*1.94);
  }
  liftInk(pos,size,opacity);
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
// Each star owns a specific point of the die. No second logo appears
// under the stars. Their orbits wind down as the pigment changes.
void constellation(vec3 q,vec3 color,float alpha,float size){
  float x=smoothstep(2.26,2.91,chapter);
  float flight=smoothstep(.0,1.,x);
  float r=length(q.xy);
  float gather=smoothstep(.0,.79,x-.18*(.45*a.x+.55*b.y));
  float heat=sin(pi*gather);
  float hue=mod(sealAge/2.5,8.);
  float phase=fract(hue);
  float wave=.7*mark.x+.3*mark.y;
  vec3 pigment=mix(brand(floor(hue)),brand(mod(floor(hue)+1.,8.)),
    smoothstep(.62+.23*wave,.86+.23*wave,phase));
  vec3 stamp=mark.xyz;
  stamp.z+=.024*sin(stamp.y*5.+t)*sin(stamp.x*4.-t*.7);
  stamp.xz=rot(.09*sin(t*.71)+tilt.x*.1)*stamp.xz;
  stamp.yz=rot(.055*cos(t*.62)+tilt.y*.08)*stamp.yz;
  stamp.xy/=1.-stamp.z*.38;
  float glint=pulse(10.*(stamp.x+stamp.y*.34+.83*sin(t*.74)));
  // White monogram and blade on black. The project colours catch the rim.
  float rim=smoothstep(.479,.497,max(abs(mark.x),abs(mark.y)));
  if(mark.w<.5)pigment=vec3(.98+.02*glint);
  else if(mark.w<1.5){
    float shine=pulse((stamp.x-stamp.y+1.35-mod(sealAge,5.)*1.17)*5.);
    pigment=vec3(.89+.11*shine);
  }else pigment=vec3(.036+.045*glint)+pigment*(.035+.45*rim)*(.55+.45*glint);
  vec2 orbit=rot((1.45+3.*r)*gather)*q.xy/(1.-q.z*.31);
  vec2 center=mix(deck.xy,seal.xy,flight);
  center.y-=heat*.058*res.y*(1.-mobile);
  vec2 pos=center+mix(orbit*deck.z,stamp.xy*seal.z,gather);
  pos+=heat*seal.z*.085*vec2(cos(b.y*6.28),sin(b.y*6.28));
  float dye=smoothstep(.06,.91,gather+.09*wave);
  color=mix(color,vec3(1.,.16,.17),.40*heat);
  color=mix(color,pigment,dye);
  size=mix(size*(.99+.22*q.z),max(1.6,seal.z*.0122),gather);
  alpha=mix(alpha,1.,gather);
  if(mark.w>2.5)alpha*=1.-smoothstep(.26,.94,gather);
  glyph=mix(glyph,3.+floor(b.y*13.),gather);
  place(pos,size,alpha*amount,color);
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
    vec3 cold=mix(vec3(.07),vec3(.97),l);
    color=mix(cold,vec3(1.,.114,.153)*(.35+.75*l),smoothstep(.80,.93,refract));
    if(b.x>.5){color=mix(color,vec3(1.),.85);size*=.75;alpha*=.84;}
    size*=mix(1.22,.55,set);
  }else{
    alpha*=smoothstep(b.z*.84,b.z*.84+.12,grow);
    q*=vec3(.107,-.107,.107);
    q.xy*=.85+.15*grow;
    float shine=pulse(14.*(q.x+.32*q.y+.29*cos(t*2.7)));
    color=mix(vec3(.18),vec3(.86),.55+.45*b.w)+shine*vec3(.5,.6,.81);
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
  color=mix(vec3(1.18*dot(color,vec3(.34,.42,.24))+.10),vec3(1.,.114,.153),step(a.z,.17));
  color=mix(vec3(1.),color,smoothstep(.04,.40,r));
  // Attorno al re la galassia si stende in un anello e gli passa anche dietro.
  float R=.50+.50*a.x,turn=theta+t*.30/R;
  vec3 ring=vec3(cos(turn)*R,.035*h,sin(turn)*R)*.47;
  ring.yz=rot(-.30-.12*tilt.y)*ring.yz;
  float hide=1.-step(ring.z,0.)*step(abs(ring.x),.062)*smoothstep(.7,1.,realm);
  ring.xy=rot(-.17+.05*sin(t*.4))*ring.xy;
  q=mix(q,ring,realm);
  alpha*=.57+.32*sin(t*2.+b.y*135.);
  size*=.58+.6*b.y;
  if(b.z>.994){size*=2.6;glyph=2.;color=vec3(1.);alpha=.92;}
  alpha*=hide;
  size*=1.-.34*realm;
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
  if(mode>8.5){haze();return;}
  if(mode>7.5){glyph=b.x;vinyl(a,b,vec2(0.),0.,0.);return;}
  if(mode<-.5){printMaster();return;}

  float id=b.x,seed=b.y;
  vec3 q=a.xyz,color=rgb(a.w);
  float size=clamp(box.z*.0076,1.43,6.),alpha=.96;
  glyph=2.+floor(seed*14.);
  float yaw=.155*sin(t*.8)+tilt.x*.23;
  float pitch=.088*cos(t*.76)+tilt.y*.15;
  if(mode<.5){turntable();return;}
  if(mode<1.5){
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
  }else{
    sky(q,color,alpha,size);
    constellation(q,color,alpha,size);
    return;
  }
  if(mode<3.5)color=duo(color);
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
