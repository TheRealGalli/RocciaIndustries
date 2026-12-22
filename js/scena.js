(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const items = [...document.querySelectorAll('li')];
  const sections = [...document.querySelectorAll('section')];
  const count = $('.count'), art = $('.art'), canvas = $('#ombra');
  const sheet=$('#carta'), chair=$('#trono'), king=$('#re');
  const intro=$('.intro'), list=$('.projects'), statement=$('.statement');
  const prompts=[...document.querySelectorAll('.next,footer')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(max-aspect-ratio:1/1)');
  const clamp = n => Math.min(1,Math.max(0,n));
  const ease = n => (n=clamp(n),n*n*(3-2*n));
  const helmet = new Image();
  helmet.src=window.elmoRoccia;
  let selected=-1,active=-1,screen=[],height,width,scale,request,scene;
  let mouse=[-100,-100],then=0,clock=0,change=-2;
  let boxes=[],progress=0,target=0,painted=-1,pinned=false;
  function select(index){
    if(index===selected)return;
    selected=index;
    items.forEach((item,i)=>{
      item.classList.toggle('active',i===index);
      item.firstElementChild.setAttribute('aria-pressed',String(i===index));
    });
    const row=items[index],link=row.querySelector('a');
    art.href=link.href;
    art.setAttribute('aria-label','Apri '+link.textContent);
    art.querySelector('span').textContent=row.dataset.caption;
    change=clock;
    invalidate();
  }
  items.forEach((row,i)=>{
    const a=row.firstElementChild;
    const button=document.createElement('button');
    button.setAttribute('aria-label','Mostra il simbolo di '+a.textContent);
    row.prepend(button);
    a.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#arrow"/></svg>');
    row.addEventListener('pointermove',e=>{if(e.pointerType==='mouse' && active===1)select(i)});
    row.addEventListener('focusin',()=>select(i));
    button.onclick=()=>select(i);
  });
  function measure(){
    width=canvas.parentElement.clientWidth; height=canvas.parentElement.clientHeight;
    scale=Math.min(devicePixelRatio||1,2.25,Math.sqrt(5100000/Math.max(1,height*width)));
    if(canvas.width!==Math.round(width*scale))canvas.width=Math.round(width*scale);
    if(canvas.height!==Math.round(height*scale))canvas.height=Math.round(height*scale);
    screen=sections.map(el=>el.offsetTop);
    pinned=!!scene && !canvas.hidden && !reduce.matches && sections.every(el=>el.offsetHeight<=innerHeight+1);
    document.body.classList.toggle('pinned',pinned);
    document.body.classList.toggle('ink',pinned);
    boxes=[chair,art,king].map(el=>{
      const r=el.getBoundingClientRect();
      return [r.left+r.width/2,r.top+r.height/2,r.width,r.height];
    });
    for(const id of ['#indice','#futuro']){
      const title=$(id),r=title.getBoundingClientRect();
      boxes.push([r.left,r.top,parseFloat(getComputedStyle(title).fontSize),r.height]);
    }
    active=painted=-1;
    onScroll();
    progress=target;
    update(progress);
  }
  function onScroll(){
    const pos=clamp(scrollY/screen[1])+clamp((scrollY-screen[1])/(screen[2]-screen[1]));
    // Hold each finished composition long enough to let the user explore it.
    target=pinned ? ease((pos-.045)/.79)+ease((pos-1.17)/.79) : pos;
    invalidate();
  }
  function update(p){
    if(p===painted)return;
    painted=p;
    const i=Math.round(p),next=(i+1)%3;
    if(active!==i){
      active=i;
      count.firstElementChild.textContent='0'+(i+1);
      count.setAttribute('aria-label','Vai a '+['Inizio','I miei progetti','Visione'][next]);
      count.href='#'+sections[next].id;
      count.classList.toggle('end',i===2);
      count.classList.toggle('middle',i===1);
      sections.forEach((section,j)=>section.inert=pinned && j!==i);
    }
    count.style.setProperty('--read',(p+1)/3);
    const fade=(el,v)=>{el.style.opacity=pinned?v:''};
    fade(intro,1-ease((p-.11)/.26));
    fade(list,ease((p-.53)/.22)*(1-ease((p-1.1)/.26)));
    fade(art,ease((p-.73)/.23)*(1-ease((p-1.06)/.19)));
    fade(statement,ease((p-1.51)/.28));
    prompts.forEach((link,j)=>fade(link,1-ease(Math.abs(p-j)/.24)));
    fade(chair,1-ease((p-.045)/.27));
    fade(king,ease((p-1.66)/.29));
    sheet.style.transform='translate3d('+(-114*ease((p-.02)/.71))+'%,0,0)';
    sheet.style.opacity=1-ease((p-.16)/.37);
  }
  function invalidate(){if(!request)request=requestAnimationFrame(frame)}
  function frame(ms){
    request=0;
    if(document.hidden)return;
    const dt=Math.max(.001,Math.min(.085,(ms-then)/1000));
    clock+=dt;then=ms;
    progress=(!pinned||Math.abs(progress-target)<.0004)?target:progress+(target-progress)*(1-Math.exp(-dt*20));
    update(progress);
    if(!scene)return;
    scene(pinned?progress:1,pinned?clock:0,pinned?ease((clock-change)/.54):1);
    if(pinned && (progress<1.965 || progress!==target))invalidate();
  }

  function symbols(n) {
    let seed=812;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const square=document.createElement('canvas');square.width=square.height=720;
    const ctx=square.getContext('2d',{willReadFrequently:true});
    ctx.scale(3.6,3.6);ctx.translate(100,100);
    function gem(){
      const rim=[[-94,-22],[-54,-65],[54,-65],[94,-22],[0,84]];
      const girdle=[rim[0],[-66,-22],[-37,-22],[0,-22],[37,-22],[66,-22],rim[3]];
      const crown=[rim[1],[-32,-65],[0,-65],[32,-65],rim[2]];
      const facet=(a,b,c,lo,hi)=>{
        const grad=ctx.createLinearGradient(...a,...c);
        grad.addColorStop(0,lo);grad.addColorStop(1,hi);
        ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.closePath();
        ctx.fillStyle=grad;ctx.fill();ctx.strokeStyle='#ffedb9';ctx.lineWidth=.62;ctx.stroke()
      };
      for(let i=0;i<6;i++){
        const a=girdle[i],b=girdle[i+1],m=[(a[0]+b[0])/2,-2+Math.abs(i-2.5)*3];
        facet(a,b,m,i%2?'#ffe285':'#7c4807','#231a14');
        facet(a,m,rim[4],i%2?'#271704':'#ffd35b','#86520b');
        facet(b,m,rim[4],i%2?'#ffe99b':'#372a16','#181007');
        facet(a,b,crown[Math.max(0,Math.min(i-1,4))],i%2?'#855700':'#fee2a1','#271909');
      }
      for(let i=0;i<4;i++)facet(crown[i],crown[i+1],girdle[i+2],i===2?'#fff':'#ffbb34','#69420b');
    }
    function tech(){
      ctx.drawImage(helmet,-110,-110,220,220);
      ctx.strokeStyle='#ff4819';ctx.lineWidth=1.5;
      ctx.stroke(new Path2D('M-54 2 Q-6 10 29 -1'));
    }
    function loop(){
      ctx.fillStyle='#fff4bf';
      for(let i=0;i<34;i++){
        const a=(i+.5)*Math.PI/17;
        ctx.beginPath();ctx.arc(88*Math.cos(a),Math.sin(2*a)*39,5.9,0,Math.PI*2);ctx.fill();
      }
    }
    const designs=[window.riMusic,window.riGames,window.riCards,window.riElixir,gem,tech,loop];
    // Integrate light once per pixel, then stratify the samples. Thin strokes
    // survive without a rejection loop on sparse illustrations.
    const cdf=new Float32Array(720*720);
    const order=Uint32Array.from({length:n},(_,i)=>i);
    return designs.map(draw=>{
      ctx.clearRect(-100,-100,200,200);ctx.save();draw(ctx);ctx.restore();
      const pixels=ctx.getImageData(0,0,720,720).data;
      const points=new Float32Array(n*4);
      let total=0;
      for(let i=0,k=0;i<cdf.length;i++,k+=4){
        total+=Math.max(pixels[k],pixels[k+1],pixels[k+2])*pixels[k+3]/65025;
        cdf[i]=total;
      }
      for(let i=n-1;i>0;i--){
        const j=(rand()*(i+1))|0,temp=order[i];order[i]=order[j];order[j]=temp;
      }
      for(let i=0,b=0;i<n;i++){
        const level=(i+rand())/n*total;
        while(b<cdf.length-1 && cdf[b]<=level)b++;
        const j=order[i]*4,k=b*4;
        points[j]=(b%720+rand())/720-.5;points[j+1]=((b/720|0)+rand())/720-.5;
        points[j+2]=(pixels[k]<<16)+(pixels[k+1]<<8)+pixels[k+2];
        points[j+3]=Math.max(pixels[k],pixels[k+1],pixels[k+2])/255;
      }
      return points;
    });
  }
  function fallback(dots){
    if(!dots){canvas.hidden=true;dots=symbols(24000)}
    const image=document.createElement('canvas');
    image.width=image.height=520;
    image.setAttribute("aria-hidden","true");
    const ctx=image.getContext('2d');
    ctx.font='bold 6px monospace';
    art.querySelector("canvas")?.remove();
    art.prepend(image);
    let shown=-1;
    return ()=>{
      if(shown===selected)return;
      shown=selected;
      ctx.clearRect(0,0,520,520);
      const points=dots[shown];
      for(let j=0;j<points.length;j+=points.length>160000?8:4){
        ctx.fillStyle='#'+points[j+2].toString(16).padStart(6,'0');
        ctx.globalAlpha=.84;
        ctx.fillText('x+@#%.:*'[(j/4)%8],258+520*points[j],262+520*points[j+1]);
      }
    };
  }
  function renderer(){
    const gl=canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power'});
    if(!gl)return fallback();
    const program=gl.createProgram();
    function attach(type,src){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader)
    }
    attach(gl.VERTEX_SHADER, `
    precision highp float;
    attribute vec4 paper, start, end, king, typeface;
    uniform vec4 h2,h3;
    uniform vec4 chair, graphic, knight;
    uniform vec2 res, pointer;
    uniform float t, p, choice, dpr, mobile;
    uniform vec2 modes;
    varying vec4 tint;
    varying float glyph;
    vec3 rgb(float c){return mod(floor(c/vec3(65536.,256.,1.)),256.)/255.;}
    vec2 animate(vec4 point, float mode, inout vec3 color){
      vec2 q=point.xy;
      if(mode<0.)return q;
      if(mode<.5){
        vec2 groove=q+vec2(.095,.025);
        float radius=length(groove);
        if(radius<.285 && radius>.087){
          float arc=atan(groove.y,groove.x)-t*1.12;
          color*=.85+.29*pow(abs(cos(arc)),8.);
        }
      }else if(mode<1.5){
        float sail=clamp((200.*q.x+2.-.2*(200.*q.y+72.))/51.,0.,1.);
        if(color.r>color.g+.01 && q.y<-.17){
          float wave=t*3.5-7.5*sail+q.y*5.;
          q.y+=sail*(.020*sin(wave)+.005*sin(1.7*wave+1.));
          q.x+=.006*sail*cos(wave);
          color*=.95+.19*cos(wave);
        }
      }else if(mode<2.5){
        q.y+=.009*sin(t*1.7+q.x*6.);
        q.x+=.004*sin(t+q.y*5.);
      }else if(mode<3.5){
        if(color.b>color.g+.06 && q.x>-.11 && q.x<.16 && q.y>-.06 && q.y<.3)
          q.y+=.004*sin(t*1.7+q.x*22.+q.y*8.);
        color+=.23*exp(-800.*pow(abs(q.x+.34*q.y+.55*cos(t*.81)),2.));
      }else if(mode<4.5){
        color+=.55*exp(-380.*pow(abs(q.x+.58*q.y+.59*cos(t*.86)),2.));
      }else if(mode<5.5){
        if(color.r>color.g+.05)color*=.9+.45*sin(t*2.7+q.x*18.);
      }else{
        float a=t*1.76;
        vec2 trail=vec2(.44*cos(a),.195*sin(2.*a));
        color=mix(color,vec3(.11,.68,1.),1.-smoothstep(.06,.21,length(q-trail)));
      }
      return q;
    }
    void main(){
      float seed=king.z,phase=6.28*seed;
      float A=smoothstep(.22,.96,p),B=smoothstep(1.05,1.91,p);
      float sweep=smoothstep(.02,.73,p);
      float swirl=sin(3.14159*A), turn=sin(3.14159*B);
      float v=paper.y/1350.;
      float x=(paper.x-540.)/mix(615.,515.,mobile);
      vec2 uv=vec2(chair.x+x*(res.x-chair.x),(v*1.05-.025)*res.y);
      float dy=(v-.5)*2.;
      uv.y+= (chair.y-res.y*.5)*(1.-abs(dy));
      // Offset the field without folding the point distribution at the edge.
      float edge=chair.x+chair.z*(.405+.14*smoothstep(.04,.31,-dy));
      uv.x+=chair.z*mix(.36,.43,mobile)*(1.-x*.62);
      uv.x+=mobile*res.x*(.58*smoothstep(.1,.53,-dy));
      float cloudOffset = res.x*1.14*sweep;
      uv.x-=cloudOffset;
      float dust=smoothstep(.018,.21,p)*(1.-smoothstep(.76,1.,p));
      float fly=step(.73,seed)*dust;
      uv.x+=fly*cloudOffset*(.4+seed*.5);
      float w=sin(uv.y*.019+t*.67)+sin(uv.x*.034-uv.y*.01-t);
      float flow=(.07+.9*smoothstep(.06,.46,length(vec2(x,dy))))*(1.-smoothstep(.72,1.0,x));
      uv+=flow*(9.+sweep*63.)*vec2(w,cos(uv.x*.022+t*.6)+sin(uv.y*.024+t*.79));
      vec2 delta=uv-pointer;
      uv+=delta*(.58*exp(-dot(delta,delta)/6200.));
      float clearPaper=mix(smoothstep(edge-chair.z*.06,edge+chair.z*.24,uv.x),1.,smoothstep(.32,.54,abs(dy)));
      float guard=mix(clearPaper,1.,smoothstep(.04,.29,p));
      vec3 colorA=rgb(start.z),colorB=rgb(end.z);
      vec2 qa=start.xy,qb=end.xy;
      if(A>0. && B<1.){
        if(choice<1.)qa=animate(start,modes.x,colorA);
        qb=animate(end,modes.y,colorB);
      }
      vec2 goal=graphic.xy+mix(qa,qb,choice)*graphic.z;
      float shift=sin(choice*3.14159);
      goal+=vec2(cos(phase),sin(phase))*shift*graphic.z*.18;
      goal+=vec2(sin(t+phase),cos(t*.84+phase))*(.11+.42*seed*seed);
      float carved=step(16.,paper.z);
      float lift=smoothstep(.04,.31,p);
      vec2 chairPt=chair.xy+(paper.xy-vec2(524.,674.25))*chair.zw/vec2(158.,262.5);
      chairPt+=lift*lift*vec2(cos(phase)*.3+seed*.04,sin(phase)*.29)*res;
      uv=mix(uv,chairPt,carved);
      vec2 pt=mix(uv,goal,A);
      pt+=swirl*vec2(.23+sin(phase)*.23,cos(phase)*.24)*res;
      vec2 body=knight.xy+king.xy*knight.zw;
      body.x+=king.w*3.*sin(phase*.05+king.y*15.+t*1.35);
      pt=mix(pt,body,B)+turn*vec2(cos(phase)*.25,sin(phase)*.31)*res;
      float weight=paper.w;
      float diameter=clamp((res.y+res.x)*.00155,2.4,6.);
      float size=mix(diameter*(.87+.75*weight),clamp(graphic.z*.0074,1.48,5.6),A);
      size=mix(size,knight.z*.012,B);
      gl_PointSize=dpr*mix(size,1.8*chair.z/158.+2.4*lift,carved*(1.-A));

      vec3 light=mix(colorA,colorB,choice);
      light=sqrt(max(light,vec3(0.)))*.32+.81*light;
      vec3 last=mix(vec3(1.),vec3(1.,.04,.09),king.w);
      float opacity=mix(weight*guard,mix(.65,1.,mix(start.w,end.w,choice)),A);
      opacity*=1.-.48*swirl;
      opacity*=mix(1.,smoothstep(.035,.18,p),carved);
      opacity*=1.-mobile*.94*smoothstep(.32,.54,-dy)*(1.-A);
      tint=vec4(mix(vec3(0.),mix(light,last,B),smoothstep(.24,.52,p)),opacity*(1.-smoothstep(1.68,1.96,p)));
      // Some of the same letters typeset each title before settling into the illustration.
      float title1=smoothstep(.22,.54,p)*(1.-smoothstep(.64,.83,p));
      float title2=smoothstep(1.16,1.56,p)*(1.-smoothstep(1.67,1.84,p));
      float pull=step(.73,seed)*max(title1,title2)*step(520.,res.y);
      vec2 letters=p<1.?h2.xy+typeface.xy*h2.z:h3.xy+typeface.zw*h3.z;
      pt=mix(pt,letters,pull);
      tint=mix(tint,vec4(1.,1.,1.,.94),pull);
      tint.a*=1.-.97*step(.73,seed)*(smoothstep(.61,.65,p)*(1.-smoothstep(.82,.95,p))+smoothstep(1.63,1.68,p)*(1.-smoothstep(1.83,1.94,p)));
      gl_Position=vec4(pt/res*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
      glyph=mix(mod(paper.z,16.),3.+floor(seed*12.),smoothstep(.24,.83,p));
    }`);
    attach(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec4 tint;
    varying float glyph;
    uniform sampler2D letters;
    void main(){
      float alpha=texture2D(letters,vec2((floor(glyph)+gl_PointCoord.x)/16.,gl_PointCoord.y)).a;
      gl_FragColor=vec4(tint.rgb,tint.a*alpha);
    }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const loc={};
    for(const key of ['chair','graphic','knight','h2','h3','t','p','choice','dpr','mobile','modes','res','pointer'])loc[key]=gl.getUniformLocation(program,key);
    const chars=document.createElement('canvas');chars.width=1024;chars.height=64;
    const ctx=chars.getContext('2d');
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ctx.strokeStyle='#fff';
    [...'.:+*#%@=xR08M+!S'].forEach((ch,i)=>{
      ctx.font='bold 55px monospace';ctx.lineWidth=i<2?3:i<7?7:2;
      ctx.strokeText(ch,i*64+32,31);ctx.fillText(ch,i*64+32,31);
    });
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,chars);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    const data=Uint8Array.from(atob(window.inchiostro),c=>c.charCodeAt(0)),n=data.length/6;
    const source=new Float32Array(4*n),dest=new Float32Array(4*n);
    const mask=Uint8Array.from(atob(window.sagoma),ch=>ch.charCodeAt(0));
    for(let i=0;i<n;i++){
      const j=i*6;
      source.set([(data[j]+256*data[j+1])/16,(data[j+2]+256*data[j+3])/16,data[j+4],data[j+5]/255],i*4);
      let x,y,k,v,tries=0;
      do{
        x=Math.random();y=Math.random();k=(160*x|0)+160*(180*y|0);
        v=(mask[k>>2]>>((k%4)*2))&3
      }while(!v && ++tries<64);
      dest.set([x-.5,y-.5,Math.random(),v===2?1:0],i*4)
    }
    function buffer(array){
      const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,array,gl.STATIC_DRAW);return b
    }
    function set(name,b){
      const a=gl.getAttribLocation(program,name);gl.bindBuffer(gl.ARRAY_BUFFER,b);
      gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,0,0)
    }
    set('paper',buffer(source));set('king',buffer(dest));
    const type=new Float32Array(4*n);
    const lettering=document.createElement('canvas');
    lettering.width=880;lettering.height=208;
    const pen=lettering.getContext('2d',{willReadFrequently:true});
    pen.fillStyle='#fff';pen.font='100px Anton, sans-serif';pen.letterSpacing='-2.5px';
    for(const [lines,off] of [[['I MIEI PROGETTI'],0],[['TUTTO PARTE','DA UN DISCO.'],2]]){
      pen.clearRect(0,0,880,208);
      lines.forEach((line,i)=>pen.fillText(line,0,94+101*i));
      const data=pen.getImageData(0,0,880,208).data,inside=[];
      for(let j=3;j<data.length;j+=4)if(data[j]>120)inside.push(j>>2);
      for(let j=0;j<n;j++){
        const cell=inside[Math.floor(Math.random()*inside.length)]||0;
        type[j*4+off]=cell%880/100;type[j*4+off+1]=Math.floor(cell/880)/100
      }
    }
    set('typeface',buffer(type));
    const dots=symbols(n),subjects=dots.map(buffer);
    // A rapid pass over several rows starts each morph from the last
    // displayed cloud, even if the previous drawing had not yet settled.
    const transition=new Float32Array(4*n),intermediate=buffer(transition);
    let oldSelection=-1,from=0,lastMix=1,previousBoxes,cleared=false;
    function resumeMorph(){
      const a=from<0?transition:dots[from],b=dots[oldSelection];
      const f=lastMix,g=1-f,r=Math.sin(f*Math.PI)*.18;
      for(let j=0;j<a.length;j+=4){
        const angle=dest[j+2]*6.28;
        transition[j]=a[j]*g+b[j]*f+Math.cos(angle)*r;
        transition[j+1]=a[j+1]*g+b[j+1]*f+Math.sin(angle)*r;
        const c=a[j+2],d=b[j+2];
        transition[j+2]=(((c>>16)*g+(d>>16)*f)<<16) |
          (((c>>8&255)*g+(d>>8&255)*f)<<8) | ((c&255)*g+(d&255)*f);
        transition[j+3]=a[j+3]*g+b[j+3]*f;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,intermediate);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,transition);
    }
    const compact=fallback(dots);
    gl.clearColor(0,0,0,0);
    return (p,time,f)=>{
      if(!pinned){compact();return}
      if(previousBoxes!==boxes){
        previousBoxes=boxes;
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.uniform4fv(loc.chair,boxes[0]);gl.uniform4fv(loc.graphic,boxes[1]);gl.uniform4fv(loc.knight,boxes[2]);
        gl.uniform4fv(loc.h2,boxes[3]); gl.uniform4fv(loc.h3,boxes[4]);
        gl.uniform2f(loc.res,width,height);
        gl.uniform1f(loc.dpr,scale);gl.uniform1f(loc.mobile,portrait.matches?1:0);
      }
      if(p>1.965){
        if(!cleared)gl.clear(gl.COLOR_BUFFER_BIT);
        cleared=true;
        return;
      }
      cleared=false;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2fv(loc.pointer,mouse);
      if(oldSelection!==selected){
        if(oldSelection>=0 && lastMix<1 && f<1){
          resumeMorph();
          from=-1;
        }else from=oldSelection<0?selected:oldSelection;
        set('start',from<0?intermediate:subjects[from]);set('end',subjects[selected]);
        gl.uniform2f(loc.modes,from,selected);
        oldSelection=selected;
      }
      if(from===selected)f=1;
      lastMix=f;
      gl.uniform1f(loc.t,time);gl.uniform1f(loc.p,p);gl.uniform1f(loc.choice,f);
      gl.drawArrays(gl.POINTS,0,n)
    }
  }
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    document.body.classList.remove('ink');
    scene=fallback();measure();
  });
  select(0);
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',measure);
  addEventListener('pageshow',measure);
  addEventListener('pointermove',e=>{if(!reduce.matches)mouse=[e.clientX,e.clientY]},{passive:true});
  document.addEventListener('pointerleave',()=>mouse=[-100,-100]);
  document.addEventListener('visibilitychange',invalidate);
  reduce.addEventListener('change',measure);
  measure();
  Promise.all([$('#re').decode(),$('#trono').decode(),document.fonts.ready,helmet.decode()]).then(()=>{
    try{scene=renderer()}catch(error){console.warn(error);scene=fallback()}

    measure();
  }).catch(console.warn)
})();
