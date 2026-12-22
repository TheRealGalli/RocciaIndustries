// Coordinates in world space until the last projection. a: xyz + RGB,
// b: piece ID, stable random seed, two material parameters.
window.riVertex = `
precision highp float;
attribute vec4 a,b;
uniform vec2 res, pointer, tilt;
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

void printMaster(){
  float v=a.y/1350.,dy=2.*v-1.,x=(a.x-540.)/mix(615.,515.,mobile);
  float zoom=smoothstep(.04,.5,p);
  float turn=smoothstep(.50,.79,p);
  vec2 center=vec2(res.x*.5,res.y*.5+25.);
  vec2 pos;
  float opacity=b.w,size;
  glyph=b.z;
  if(b.x<.5){
    pos=vec2(box.x+x*(res.x-box.x),(v*1.05-.025)*res.y);
    pos.y+=(box.y-.5*res.y)*(1.-abs(dy));
    pos.x+=box.z*mix(.36,.43,mobile)*(1.-x*.62)+mobile*res.x*.58*smoothstep(.1,.53,-dy);
    float flow=(.07+.9*smoothstep(.06,.46,length(vec2(x,dy))))*(1.-smoothstep(.72,1.,x));
    pos+=flow*8.*vec2(sin(pos.y*.019+t*.67)+sin(pos.x*.034-pos.y*.01-t),cos(pos.x*.022+t*.6)+sin(pos.y*.024+t*.79));
    vec2 delta=pos-pointer;
    pos+=delta*(.46*exp(-dot(delta,delta)/6200.));
    float edge=box.x+box.z*(.405+.14*smoothstep(.04,.31,-dy));
    opacity*=mix(smoothstep(edge-box.z*.06,edge+box.z*.24,pos.x),1.,smoothstep(.32,.54,abs(dy)));
    opacity*=1.-mobile*.96*smoothstep(.32,.54,-dy);
    // Transport the original ink fringe in sync with the boundary of the paper.
    float ripple=sin(turn*pi);
    pos.x+=res.x*(.42*smoothstep(.08,.39,p)-1.51*turn);
    pos.x+=ripple*(.12*res.x*(1.-v)+.038*res.x*sin(9.*v+t*.45));
    pos.y+=ripple*12.*sin(v*18.+t);
    opacity=mix(opacity,b.w,ripple);

    size=clamp((res.y+res.x)*.00155,2.4,6.)*(.87+.75*b.w);
    opacity*=1.-smoothstep(.73,.80,p);
  }else{
    // Track the volute of the armrest. Opening geometry and the close-up
    // use exactly the same glyph index and position in the print matrix.
    float unit=box.z/158.;
    float target=mix(clamp(res.x/120.,8.5,15.),clamp(res.x/48.,7.,12.),mobile);
    float mag=unit*pow(target/unit,zoom);
    vec2 focus=mix(vec2(524.,674.25),vec2(mix(522.,494.,mobile),699.),zoom);
    pos=mix(box.xy,center,zoom)+(a.xy-focus)*mag;
    size=mix(max(2.2,unit*1.94),mag*1.49,zoom);
    opacity*=1.-smoothstep(.58,.8,p);
    pos.x-=turn*res.x*.18;
    pos.y+=turn*.07*res.y*sin(.021*a.x);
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
  float hue=mod(t/2.5,8.);
  float phase=fract(hue);
  vec3 c=brand(floor(hue));
  float wave=.7*a.x+.3*a.y;
  c=mix(c,brand(mod(floor(hue)+1.,8.)),smoothstep(.62+.23*wave,.86+.23*wave,phase));
  float show=smoothstep(.0,.48,entry-.51*(wave+.5));
  vec3 q=a.xyz;
  q.z+=.024*sin(q.y*5.+t)*sin(q.x*4.-t*.7)+.11*(1.-show);
  q.xz=rot(.09*sin(t*.71)+tilt.x*.1)*q.xz;
  q.yz=rot(.055*cos(t*.62)+tilt.y*.08)*q.yz;
  q.xy/=1.-q.z*.38;
  q.y+=(1.-show)*.08;
  vec2 origin=mix(vec2(res.x*.37,res.y*.5),box.xy,entry);
  float glint=pulse(10.*(q.x+q.y*.34+.83*sin(t*.74)));
  if(a.w==0.)c=vec3(.014+.035*glint);
  else c+=.25*glint;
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
void main(){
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
    float spray=mod(age,4.7);
    float press=.022*smoothstep(.32,.6,spray)*(1.-smoothstep(.78,1.22,spray));
    if(id==1.){
      float u=(spray-.53-a.x*.54)/1.83;
      float life=clamp(u,0.,1.);
      float range=(1.-pow(1.-life,2.))*(.28+.28*b.z);
      q=vec3(.01-range,-.254+press+range*(a.y*.54-.14)-.06*life*life,.033+a.z*range*.72);
      q.y+=.035*life*sin(14.*a.y+2.*life+17.*q.x);
      size*=.6+.7*b.w;alpha*=smoothstep(0.,.04,u)*(1.-smoothstep(.22,1.,u));
    }else{
      if(q.y<-.18)q.y+=press;
      if(color.b>color.g+.06 && q.x>-.11 && q.x<.16 && q.y>-.06 && q.y<.3)
        q.y+=.004*sin(t*1.7+q.x*22.+q.y*8.);
      color+=.26*pulse(28.*(q.x+.34*q.y+.55*cos(t*.81)));
    }
  }else if(mode<4.5){jewel(q,color,alpha,size);yaw=0.;pitch=0.;}
  else if(mode<5.5){
    float scan=.5+.5*sin(t*2.15);
    if(id==1.){
      float x=mix(-.246,.128,a.x);
      float y=.005-.43*(x+.10)*(x+.10);
      float peak=pulse((a.x-scan)*6.);
      q=vec3(x,y+(a.y-.5)*(.022+.133*peak),.22*sqrt(1.-pow(abs(x/.355),2.))-.061);
      alpha*=peak*(.3+.7*a.z);
      color=mix(vec3(1.,.10,.0),vec3(1.,.95,.7),pulse((a.y-.5)*8.));
    }else color+=vec3(1.,.41,.11)*.36*pulse((q.x+.25-.4*scan)*31.)*pulse(q.y*8.);
    q*=1.+.077*pow(scan,3.);
    yaw*=1.28;
  }else{sky(q,color,alpha,size);yaw=0.;pitch=0.;}
  q.xz=rot(yaw)*q.xz;q.yz=rot(pitch)*q.yz;
  q.xy/=1.-q.z*.31;
  float arrive=smoothstep(.565,.86,p),leave=smoothstep(1.17,1.68,p);
  float unfold=arrive*(1.-leave)*amount;
  float reveal=smoothstep(.0,.62,unfold-.37*(.49-q.y));
  q.x+=.17*(1.-reveal)*sin(q.y*3.+1.8);
  q.y+=.12*(1.-reveal);
  vec2 origin=mix(box.xy,vec2(res.x*.68,res.y*.5),leave);
  place(origin+q.xy*box.z,size*(.99+.22*q.z),alpha*reveal,color);
}`;
