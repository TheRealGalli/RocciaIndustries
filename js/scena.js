(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const items = [...document.querySelectorAll('li')];
  const sections = [...document.querySelectorAll('section')];
  const count = $('.count'), art = $('.art'), canvas = $('#ombra');
  const sheet=$('#carta'), chair=$('#trono'), signature=$('#firma');
  const intro=$('.intro'), list=$('.projects'), statement=$('.statement');
  const prompts=[...document.querySelectorAll('.next,footer')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(max-aspect-ratio:1/1)');
  const clamp = n => Math.min(1,Math.max(0,n));
  const ease = n => (n=clamp(n),n*n*(3-2*n));

  let selected=-1,active=-1,screen=[],height,width,scale,request,scene;
  let mouse=[-100,-100],then=0,clock=0,change=-2,previous=-1;
  let trailX=0,trailY=0,pressure=0,heading=[1,0];
  let boxes=[],progress=0,target=0,painted=-1,pinned=false;
  function select(index){
    if(index===selected)return;
    previous=selected;
    selected=index;
    items.forEach((item,i)=>{
      item.classList.toggle('active',i===index);
      item.firstElementChild.setAttribute('aria-pressed',String(i===index));
    });
    const row=items[index],link=row.querySelector('a');
    art.href=link.href;
    art.setAttribute('aria-label','Apri '+link.textContent);
    art.querySelector('span').textContent=row.dataset.caption;
    change=previous<0?-2:clock;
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
    boxes=[chair,art,signature].map(el=>{
      const r=el.getBoundingClientRect();
      return [r.left+r.width/2,r.top+r.height/2,r.width,r.height];
    });
    active=painted=-1;
    onScroll();
    progress=target;
    update(progress);
  }
  function onScroll(){
    const pos=clamp(scrollY/screen[1])+clamp((scrollY-screen[1])/(screen[2]-screen[1]));
    // Hold each finished composition long enough to let the user explore it.
    target=pinned ? clamp((pos-.015)/.965)+clamp((pos-1.12)/.86) : pos;
    invalidate();
  }
  let drift=0;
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
    const fade=(el,v)=>{
      el.style.opacity=pinned?v:'';
      const hidden=pinned && v<.05;
      if(el.inert!==hidden)el.inert=hidden;
    };
    const titleOut=ease((p-.18)/.16);
    fade(intro,1-titleOut);
    intro.style.translate=pinned ? (portrait.matches?'0 '+(-titleOut*3)+'svh':(-titleOut*3)+'vw 0') : '';
    fade(list,ease((p-.76)/.18)*(1-ease((p-1.16)/.27)));
    fade(art,ease((p-.78)/.20)*(1-ease((p-1.06)/.19)));
    fade(statement,ease((p-1.52)/.25));
    prompts.forEach((link,j)=>fade(link,1-ease(Math.abs(p-j)/.24)));
    // Both layers use the same travelling boundary. Leave the far edge white on zoom.
    drift=.39*(portrait.matches?ease((p-.065)/.30):ease((p-.068)/.352))-1.48*ease((p-.45)/.455);
    if(portrait.matches)sheet.style.setProperty('--veil',1-ease((p-.25)/.11));
    sheet.style.transform='translate3d('+(100*drift)+'%,0,0)';
  }
  function invalidate(){if(!request)request=requestAnimationFrame(frame)}
  function frame(ms){
    request=0;
    if(document.hidden)return;
    const dt=Math.max(.001,Math.min(.085,(ms-then)/1000));
    clock+=dt;then=ms;
    const gap=target-progress;
    const maxStep=dt*(progress<.95 && target<=1.05?1.19:3.6);
    progress=(!pinned||Math.abs(gap)<.0004)?target:
      progress+Math.sign(gap)*Math.min(maxStep,Math.abs(gap)*(1-Math.exp(-dt*14)));
    const touching=mouse[0]>=0;
    pressure+=((touching?1:0)-pressure)*(1-Math.exp(-dt*(touching?16:6)));
    if(touching){
      const dx=mouse[0]-trailX,dy=mouse[1]-trailY;
      const dist=Math.hypot(dx,dy);
      if(dist>5)heading=[dx/dist,dy/dist];
      const follow=1-Math.exp(-dt*7);
      trailX+=dx*follow;trailY+=dy*follow;
    }
    update(progress);
    if(!scene)return;
    scene(pinned?progress:1,pinned?clock:0,pinned?ease((clock-change)/.54):1);
    if(pinned)invalidate();
  }

  const {getCloud,glyphs,count:cloudCount}=riClouds();
  // Motion off or WebGL unavailable: typeset stills from the same point sets.
  function compactView(){
    const prints=sections.map((section,i)=>{
      const el=document.createElement('canvas');
      el.className='print';el.setAttribute('aria-hidden','true');
      (i===1?art:section).prepend(el);return el;
    });
    let lastSize='',lastIndex=-1;
    return ()=>{
      prints.forEach((el,i)=>{
        if(lastSize===width+'x'+height && (i!==1 || lastIndex===selected))return;
        const w=el.clientWidth,h=el.clientHeight;
        if(!w||!h)return;
        el.width=w*scale;el.height=h*scale;
        const ctx=el.getContext('2d');
        ctx.scale(scale,scale);
        let side=w,x=w*.5,y=h*.5;
        if(i!==1){
          const rect=(i===0?chair:signature).getBoundingClientRect();
          side=rect.width;x=rect.left+side*.5;y=rect.top+rect.height*.5;
        }
        ctx.fillStyle='#000';ctx.textAlign='center';ctx.textBaseline='middle';
        const k=i===0?0:i===2?8:selected+1,pts=getCloud(k);
        if(!k){
          const grd=ctx.createLinearGradient(w*.75,0,w*.95,0);
          grd.addColorStop(0,'white');grd.addColorStop(1,'black');
          ctx.fillStyle=grd;
          ctx.fillRect(0,portrait.matches?h*.46:0,w,h);
        }
        ctx.font='bold '+Math.max(1.7,side*(k===8?.011:.007))+'px Mono';
        let lastPart=-1;
        for(let j=0;j<pts.length;j+=8){
          let u=pts[j],v=pts[j+1],z=pts[j+2],c=pts[j+3],part=pts[j+4],seed=pts[j+5],alpha=1;
          let code=Math.floor(seed*12)+3;
          if(k===0){
            code=pts[j+6];alpha=pts[j+7];
            if(part!==lastPart){
              lastPart=part;
              ctx.font='bold '+(part?Math.max(1.6,side*.0105):Math.max(3,.0045*h))+'px Mono';
            }
            if(part){
              u=x+(u-524)*side/158;v=y+(v-674.25)*side/158;
            }else{
              u=x+side*.39+(u-540)/590*(w-x);
              v=y+(v/1350-.5)*h;
              if(portrait.matches && v<.46*h)continue;
            }
          }else{
            if(k===1){u*=.77;v*=.77}
            if(k===4 && part===1)continue;
            if(k===5){
              if(part===2)continue;
              u*=.42;v=.18*z-.38*v-.06;
              c=part===1?0xfff9cd:((c>>8)&255)>128?0xd89d32:0x85570c;
            }
            if(k===6 && part)continue;
            if(k===7){
              const theta=u*5.6+Math.floor(z*3)*2.094+v*.49,r=.46*u;
              u=r*Math.cos(theta);v=.6*r*Math.sin(theta)-u*.3;
            }
            u=x+u*side;v=y+v*side;
          }
          ctx.globalAlpha=alpha;
          ctx.fillStyle='#'+c.toString(16).padStart(6,'0');
          ctx.fillText(glyphs[code],u,v);
        }
      });
      lastSize=width+'x'+height;lastIndex=selected;
    };
  }
  const compact=compactView();
  function renderer(){
    const gl=canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power'});
    if(!gl){canvas.hidden=true;return compact}
    const program=gl.createProgram();
    function attach(type,src){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader)
    }
    attach(gl.VERTEX_SHADER,window.riVertex);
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
    for(const key of ['box','t','p','age','dpr','mobile','mode','res','pointer','wake','drift','amount','tilt','hand[0]'])loc[key]=gl.getUniformLocation(program,key);
    const chars=document.createElement('canvas');chars.width=1024;chars.height=64;
    const ctx=chars.getContext('2d');
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ctx.strokeStyle='#fff';
    const atlas=gl.createTexture();
    function typeset(){
      if(canvas.hidden)return;
      ctx.clearRect(0,0,chars.width,chars.height);
      [...glyphs].forEach((ch,i)=>{
        ctx.font='bold 56px Mono,monospace';ctx.lineWidth=i<2?3:i<7?4.4:2;
        ctx.strokeText(ch,i*64+32,31);ctx.fillText(ch,i*64+32,31);
      });
      gl.bindTexture(gl.TEXTURE_2D,atlas);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,chars);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    }
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    typeset();
    if(!document.fonts.check('bold 56px Mono'))document.fonts.load('bold 56px Mono').then(typeset,()=>{});
    const buffers=[];
    function buffer(k){
      if(buffers[k])return buffers[k];
      const points=getCloud(k);
      const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
      gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
      return buffers[k]=buf;
    }
    // Only the master is needed for first paint. Prepare the other buffers between frames.
    let upcoming=1;
    const idle=fn=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:500}):setTimeout(fn,85);
    function warm(){
      if(canvas.hidden || reduce.matches)return;
      buffer(upcoming++);
      if(upcoming<cloudCount)idle(warm);
    }
    requestAnimationFrame(()=>idle(warm));
    const attrs=['a','b'].map(key=>gl.getAttribLocation(program,key));
    attrs.forEach(a=>gl.enableVertexAttribArray(a));
    const hand=new Float32Array(20);
    function deal(age){
      const step=age/1.94;
      const amount=Math.floor(step)+ease((step%1-.46)/.54);
      for(let j=0;j<5;j++){
        // Deal one card across the back while the other four slide
        // through a five-place fan. The front card lifts as it changes hands.
        const slot=(j+amount)%5-2,back=slot>2;
        const u=back?slot-2:0;
        const x=back?2*Math.cos(Math.PI*u):slot;
        const lift=Math.pow(Math.sin(Math.PI*amount),2);
        const z=back?-.8-.48*Math.sin(Math.PI*u):1-.9*Math.abs(x);
        hand[4*j]=x*.145;
        hand[4*j+1]=-.034+.042*Math.abs(x)+.16*Math.sin(Math.PI*u)-.062*lift*Math.max(0,z);
        hand[4*j+2]=x*.155-.17*Math.sin(Math.PI*u);
        hand[4*j+3]=z+.001*j;
      }
      gl.uniform4fv(loc['hand[0]'],hand);
    }
    let previousBoxes,tx=0,ty=0;
    gl.clearColor(0,0,0,0);
    function draw(index,amount,age){
      const k=index+1;
      if(amount<=0)return;
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer(k));
      gl.vertexAttribPointer(attrs[0],4,gl.FLOAT,false,32,0);
      gl.vertexAttribPointer(attrs[1],4,gl.FLOAT,false,32,16);
      gl.uniform1f(loc.mode,index);gl.uniform1f(loc.amount,amount);
      gl.uniform1f(loc.age,age);
      gl.uniform4fv(loc.box,boxes[index<0?0:index===7?2:1]);
      if(index===2)deal(age);
      gl.drawArrays(gl.POINTS,0,getCloud(k).length/8);
    }
    let entered=0,lastProject=-1,oldAge=0;
    return (p,time,f)=>{
      if(!pinned){compact();return}
      if(previousBoxes!==boxes){
        previousBoxes=boxes;
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.uniform2f(loc.res,width,height);
        gl.uniform1f(loc.dpr,scale);gl.uniform1f(loc.mobile,portrait.matches?1:0);
      }
      tx+=.085*((mouse[0]<0?0:mouse[0]/width-.5)-tx);
      ty+=.085*((mouse[1]<0?0:mouse[1]/height-.5)-ty);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(loc.pointer,trailX,trailY,pressure,mouse[0]<0?0:Math.min(1,Math.hypot(mouse[0]-trailX,mouse[1]-trailY)/100));
      gl.uniform4f(loc.wake,mouse[0]>=0?mouse[0]:trailX,mouse[0]>=0?mouse[1]:trailY,...heading);
      gl.uniform1f(loc.drift,drift);
      gl.uniform2f(loc.tilt,tx,ty);
      gl.uniform1f(loc.t,time);gl.uniform1f(loc.p,p);
      if(p<.92)draw(-1,1,time);
      if(p>.63 && p<1.72){
        if(selected!==lastProject){oldAge=time-entered;entered=time;lastProject=selected}
        if(previous>=0 && f<1)draw(previous,1-f,oldAge+time-entered);
        draw(selected,f,time-entered);
      }else lastProject=-1;
      if(p>1.14)draw(7,1,time);
    };
  }
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();canvas.hidden=true;scene=compact;measure();
  });
  select(0);
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',measure);
  addEventListener('pageshow',measure);
  addEventListener('pointermove',e=>{
    if(reduce.matches || e.pointerType==='touch')return;
    if(mouse[0]<0){trailX=e.clientX;trailY=e.clientY;pressure=0}
    mouse=[e.clientX,e.clientY];
  },{passive:true});
  function release(){mouse=[-100,-100]}
  document.addEventListener('pointerleave',release);
  addEventListener('blur',release);
  document.addEventListener('visibilitychange',invalidate);
  reduce.addEventListener('change',measure);
  try{scene=renderer()}catch(error){console.warn(error);canvas.hidden=true;scene=compact}
  measure();
  document.fonts.ready.then(measure);
})();
