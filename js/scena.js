(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const items = [...document.querySelectorAll('li')];
  const sections = [...document.querySelectorAll('section')];
  const count = $('.count'), art = $('.art'), canvas = $('#ombra');
  const sheet=$('#carta'), chair=$('#trono'), signature=$('#firma');
  const intro=$('.intro'), list=$('.projects'), statement=$('.statement');
  const vinyl=$('#vinile'),disc=$('.discLink'),record=$('.record'),guides=$('.construction');
  const controls=$('.switcher'),tracks=[...document.querySelectorAll('.tracks a')];
  const tour=$('.tour'),advance=$('#progetti .next');
  const stops=items.length-1;
  let band=9,stride=0,exitY=0,endY=0;
  const prompts=[...document.querySelectorAll('.next,footer')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(max-aspect-ratio:1/1)');
  const clamp = n => Math.min(1,Math.max(0,n));
  const ease = n => (n=clamp(n),n*n*(3-2*n));

  let selected=-1,active=-1,screen=[],height,width,scale,request,scene;
  let mouse=[-100,-100],then=0,clock=0,change=-2,previous=-1;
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
    art.setAttribute('aria-label','Apri '+row.firstElementChild.textContent+' · '+row.dataset.caption);
    art.style.setProperty('--c',row.style.getPropertyValue('--c'));
    art.querySelector('span').textContent=row.dataset.caption;
    change=previous<0?-2:clock;
    blendTime=Math.max(.095,.21/(1+.38*Math.abs(target-progress)));
    invalidate();
  }
  const arrow='<svg aria-hidden="true"><use href="#arrow"/></svg>';
  items.forEach((row,i)=>{
    const a=row.firstElementChild,name=a.textContent;
    const button=document.createElement('button');
    button.setAttribute('aria-label','Mostra '+name);
    button.textContent=name;
    row.prepend(button);
    a.setAttribute('aria-label','Apri '+name+' · '+row.dataset.caption);
    a.innerHTML=arrow;
    // A row passing under a stationary cursor must never change the turntable.
    button.onclick=()=>seek(i);
    button.onkeydown=e=>{
      if(!['ArrowDown','ArrowUp'].includes(e.key))return;
      e.preventDefault();
      const dest=(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;
      items[dest].firstElementChild.focus({preventScroll:true});
      seek(dest);
    };
  });
  // Explicit choices seek the same scroll track, so the next wheel/touch
  // gesture continues from the chosen project in either direction.
  function seek(index){
    if(stride){
      scrollTo({top:screen[2]+index*stride,behavior:'instant'});
      progress=target=2+index;
      update(progress);
    }else select(index);
  }
  const step=dir=>seek((selected+dir+items.length)%items.length);
  for(const link of [advance,count]){
    link.addEventListener('click',event=>{
      if(active!==2 || !stride || selected===stops)return;
      event.preventDefault();
      step(1);
    });
  }
  controls.firstElementChild.onclick=()=>step(-1);
  controls.lastElementChild.onclick=()=>step(1);
  let start,swiped=false;
  art.addEventListener('touchstart',e=>{
    start=e.touches.length===1?e.touches[0]:null;swiped=false;
  },{passive:true});
  art.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>Math.max(32,Math.abs(dy)*1.6)){step(dx<0?1:-1);swiped=true}
    start=null;
  },{passive:true});
  art.addEventListener('click',e=>{if(swiped && e.detail)e.preventDefault();swiped=false});
  function highlight(track){
    band=Number(track.dataset.band);
    tracks.forEach(el=>el.classList.toggle('chosen',el===track));
    invalidate();
  }
  for(const a of tracks){
    a.insertAdjacentHTML('beforeend',arrow);
    for(const ev of ['focus','pointerenter','click'])a.addEventListener(ev,()=>highlight(a));
  }
  highlight(tracks[0]);
  function measure(){
    width=canvas.parentElement.clientWidth; height=canvas.parentElement.clientHeight;
    scale=Math.min(devicePixelRatio||1,2.25,Math.sqrt(5100000/Math.max(1,height*width)));
    if(canvas.width!==Math.round(width*scale))canvas.width=Math.round(width*scale);
    if(canvas.height!==Math.round(height*scale))canvas.height=Math.round(height*scale);
    const fits=sections.every(el=>el.offsetHeight<=innerHeight+1);
    const wasPinned=pinned;
    pinned=!!scene && !canvas.hidden && !reduce.matches && fits;
    tour.style.setProperty('--steps',fits?stops:0);
    document.body.classList.toggle('pinned',pinned);
    document.body.classList.toggle('ink',pinned);
    // The sticky section moves with the viewport. Its wrapper never moves.
    screen=sections.map((el,i)=>(i===2?tour:el).offsetTop);
    exitY=screen[3]-sections[2].offsetHeight;
    stride=stops?(exitY-screen[2])/stops:0;
    endY=Math.min(screen[3],document.documentElement.scrollHeight-innerHeight);
    boxes=[chair,art,signature,vinyl].map(el=>{
      const r=el.getBoundingClientRect();
      return [r.left+r.width/2,r.top+r.height/2,r.width,r.height];
    });
    active=painted=-1;
    onScroll();
    if(!wasPinned || !pinned)progress=target;
    update(progress);
  }
  function onScroll(){
    const y=scrollY;
    const introPos=clamp(y/screen[1]);
    const discPos=clamp((y-screen[1])/(screen[2]-screen[1]));
    const projectPos=stride ? clamp((y-screen[2])/(exitY-screen[2]))*stops : 0;
    const closing=clamp((y-exitY)/Math.max(1,endY-exitY));
    target=pinned ? clamp((introPos-.015)/.965)+clamp((discPos-.10)/.82)
      +projectPos+clamp((closing-.11)/.86) : introPos+discPos+projectPos+closing;
    invalidate();
  }
  let spin=0,blendTime=.2;
  // Hold chapter 03 while the scroll position advances through the seven works.
  function chapter(position){
    return Math.min(2,position)+Math.max(0,position-2-(stride?stops:0));
  }
  function update(position){
    const p=chapter(position);
    const index=stride?Math.round(clamp((position-2)/stops)*stops):selected;
    if(p===painted && index===selected)return;
    painted=p;
    select(index);
    const i=Math.round(p),next=(i+1)%sections.length;
    if(active!==i){
      active=i;
      if(i===0)release();
      count.firstElementChild.textContent='0'+(i+1);
      count.setAttribute('aria-label','Vai a '+['Inizio','Superpersona','I miei progetti','Visione'][next]);
      count.href='#'+sections[next].id;
      count.classList.toggle('end',i===3);
      count.classList.toggle('middle',i===2 || i===1);
      sections.forEach((section,j)=>section.inert=pinned && j!==i);
    }
    if(i===2){
      const more=stride && selected<stops;
      const label=more?items[selected+1].firstElementChild.textContent:'Visione';
      if(advance.lastChild.nodeValue!==label)advance.lastChild.nodeValue=label;
      const dest=more?'#progetti':'#visione';
      if(advance.getAttribute('href')!==dest)advance.setAttribute('href',dest);
      if(count.getAttribute('href')!==dest)count.setAttribute('href',dest);
      if(count.getAttribute('aria-label')!=='Vai a '+label)count.setAttribute('aria-label','Vai a '+label);
    }
    count.style.setProperty('--read',(p+1)/sections.length);
    const fade=(el,v)=>{
      el.style.opacity=pinned?v:'';
      const hidden=pinned && v<.05;
      if(el.inert!==hidden)el.inert=hidden;
    };
    const titleOut=ease((p-.18)/.16);
    fade(intro,1-titleOut);
    intro.style.translate=pinned ? (portrait.matches?'0 '+(-titleOut*3)+'svh':(-titleOut*3)+'vw 0') : '';
    const story=ease((p-.76)/.19)*(1-ease((p-1.10)/.30));
    fade(record,story);
    fade(disc,story);
    record.style.translate=pinned?((1-story)*-3)+'vw 0':'';
    const showList=ease((p-1.58)/.30)*(1-ease((p-2.16)/.27));
    const showArt=ease((p-1.68)/.25)*(1-ease((p-2.06)/.19));
    fade(list,showList);
    list.style.setProperty('--enter',pinned?showList:1);
    fade(art,showArt);fade(controls,showArt);
    fade(statement,ease((p-2.69)/.22));
    fade(guides,ease((p-2.72)/.21));
    prompts.forEach((link,j)=>fade(link,1-ease(Math.abs(p-j)/.24)));
    sheet.style.setProperty('--shore',(115-142*ease((p-.28)/.56))+'%');
  }
  function invalidate(){if(!request)request=requestAnimationFrame(frame)}
  function frame(ms){
    request=0;
    if(document.hidden)return;
    const dt=Math.max(.001,Math.min(.085,(ms-then)/1000));
    clock+=dt;then=ms;
    const gap=target-progress;
    // Keep fine wheel motion damped and catch up proportionally on a fling.
    // Even on a slow frame cross at most one project per update.
    const touring=progress>=2 && progress<=2+stops;
    const speed=(touring?3.2:1.95)+6*Math.max(0,Math.abs(gap)-.45);
    const maxStep=Math.min(.94,dt*speed);
    progress=(!pinned||Math.abs(gap)<.0004)?target:
      progress+Math.sign(gap)*Math.min(maxStep,Math.abs(gap)*(1-Math.exp(-dt*25)));
    const p=chapter(progress);
    spin+=dt*2.35*ease((p-1.66)/.28);
    if(spin>Math.PI)spin-=2*Math.PI;
    update(progress);
    if(!scene)return;
    scene(pinned?p:1,pinned?clock:0,pinned?ease((clock-change)/blendTime):1);
    if(pinned)invalidate();
  }

  const {getCloud,pressClouds,glyphs,chassisCount,count:cloudCount}=riClouds();
  // Motion off or WebGL unavailable: typeset stills from the same point sets.
  function compactView(){
    const prints=sections.map((section,i)=>{
      const el=document.createElement('canvas');
      el.className='print';el.setAttribute('aria-hidden','true');
      (i===2?art:section).prepend(el);return el;
    });
    let lastSize='',lastIndex=-1,lastBand=-1;
    return ()=>{
      prints.forEach((el,i)=>{
        if(lastSize===width+'x'+height && (i!==2 || lastIndex===selected) && (i!==1 || lastBand===band))return;
        const w=el.clientWidth,h=el.clientHeight;
        if(!w||!h)return;
        el.width=w*scale;el.height=h*scale;
        const ctx=el.getContext('2d');
        ctx.scale(scale,scale);
        let side=w,x=w*.5,y=h*.5;
        if(i!==2){
          const rect=(i===0?chair:i===1?vinyl:signature).getBoundingClientRect();
          side=rect.width;x=rect.left+side*.5;y=rect.top+rect.height*.5;
        }
        ctx.fillStyle='#000';ctx.textAlign='center';ctx.textBaseline='middle';
        const k=[0,9,selected+1,8][i],pts=getCloud(k);
        if(!k){
          const grd=ctx.createLinearGradient(w*.75,0,w*.95,0);
          grd.addColorStop(0,'white');grd.addColorStop(1,'black');
          ctx.fillStyle=grd;
          ctx.fillRect(0,0,w,h);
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
              if(portrait.matches && v<.32*h)continue;
            }
          }else{
            if(k===1){
              // In the static view the same pressing sits beneath the pickup.
              if(part===2 && lastPart!==2){
                lastPart=2;
                const disc=getCloud(9);
                ctx.save();ctx.font='bold '+Math.max(1.25,side*.004)+'px Mono';
                for(let l=0;l<disc.length;l+=8){
                  ctx.fillStyle='#'+disc[l+3].toString(16).padStart(6,'0');
                  ctx.fillText(glyphs[3+Math.floor(disc[l+5]*13)],x+side*.77*(-.095+disc[l]*.310/.469),y+side*.77*(-.025+disc[l+1]*.310/.469));
                }
                ctx.restore();
              }
              u*=.77;v*=.77
            }
            if(k===4 && part===1)continue;
            if(k===5){
              if(part===2)continue;
              u*=.42;v=.18*z-.38*v-.06;
              c=part===1?0xfff9cd:((c>>8)&255)>128?0xd89d32:0x85570c;
            }
            if(k===6){
              // A still waveform from the same filament for reduced motion and canvas.
              const edge=1-u*u;
              alpha=Math.min(1,edge/.052)*(part?.21:1);
              v=z+.165*edge*Math.sin(5.5*u);
              u=.445*u+pts[j+1];
            }
            if(k===8)c=c?0x141414:0xffffff;
            if(k===9 && pts[j+6]===band)c=0x38d953;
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
      lastSize=width+'x'+height;lastIndex=selected;lastBand=band;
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
    for(const key of ['box','t','p','age','dpr','mobile','mode','res','spin','deck','seal','sealAge','recordBox','chapter','band','amount','tilt','hand[0]'])loc[key]=gl.getUniformLocation(program,key);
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
    const targetBuffers=[];
    const destinationsForInk=['discPoint','discFinish'].map(key=>gl.getAttribLocation(program,key));
    function upload(points){
      const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
      gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
      return buf;
    }
    function buffer(k){
      if(buffers[k])return buffers[k];
      if(k===9){
        const {plate,targets}=pressClouds();
        for(const layer of [0,10])targetBuffers[layer]=upload(targets[layer]);
        return buffers[k]=upload(plate);
      }
      return buffers[k]=upload(getCloud(k));
    }
    // Only the master is needed for first paint. Prepare the other buffers between frames.
    const queue=[9,...Array.from({length:cloudCount-2},(_,i)=>i+1).filter(k=>k!==9)];
    const idle=fn=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:500}):setTimeout(fn,85);
    function warm(){
      if(canvas.hidden || reduce.matches)return;
      buffer(queue.shift());
      if(queue.length)idle(warm);
    }
    requestAnimationFrame(()=>idle(warm));
    const attrs=['a','b'].map(key=>gl.getAttribLocation(program,key));
    attrs.forEach(a=>gl.enableVertexAttribArray(a));
    // Pair each die cell with one permanent star. Excess stars trail away.
    const mark=gl.getAttribLocation(program,'mark');
    let destinations;
    function assignStars(){
      if(!destinations){
        const die=getCloud(8), count=getCloud(7).length/8;
        const out=new Float32Array(count*4);
        for(let i=0;i<count;i++){
          const j=i*8%die.length;
          out.set(die.subarray(j,j+3),4*i);
          out[4*i+3]=i*8>=die.length?3:die[j+3]?2:die[j+6];
        }
        destinations=gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER,destinations);
        gl.bufferData(gl.ARRAY_BUFFER,out,gl.STATIC_DRAW);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,destinations);
      gl.enableVertexAttribArray(mark);
      gl.vertexAttribPointer(mark,4,gl.FLOAT,false,16,0);
    }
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
    function draw(index,amount,age,first=0,n){
      const k=index+1;
      if(amount<=0)return;
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer(k));
      gl.vertexAttribPointer(attrs[0],4,gl.FLOAT,false,32,0);
      gl.vertexAttribPointer(attrs[1],4,gl.FLOAT,false,32,16);
      gl.uniform1f(loc.mode,index);gl.uniform1f(loc.amount,amount);
      gl.uniform1f(loc.age,age);
      gl.uniform4fv(loc.box,boxes[index<0 || index===9?0:index===8?3:1]);
      if(index===2)deal(age);
      if(index===6)assignStars();
      const pressing=index===9 || index===-1;
      if(pressing && targetBuffers[k]){
        gl.bindBuffer(gl.ARRAY_BUFFER,targetBuffers[k]);
        for(let i=0;i<2;i++){
          gl.enableVertexAttribArray(destinationsForInk[i]);
          gl.vertexAttribPointer(destinationsForInk[i],4,gl.FLOAT,false,32,i*16);
        }
      }
      gl.drawArrays(gl.POINTS,first,n??getCloud(k).length/8);
      if(index===6)gl.disableVertexAttribArray(mark);
      if(pressing)for(const attr of destinationsForInk)gl.disableVertexAttribArray(attr);
    }
    function project(index,opacity,age){
      if(opacity<=0)return;
      if(index===0){
        // Draw in physical order, including during a backwards scroll.
        const base=chassisCount;
        draw(0,opacity,age,0,base);
        draw(8,opacity,age);
        draw(0,opacity,age,base,getCloud(1).length/8-base);
      }else draw(index,opacity,age);
    }
    let entered=0,lastProject=-1,oldAge=0,signedAt=null;
    return (p,time,f)=>{
      if(!pinned){compact();return}
      if(previousBoxes!==boxes){
        previousBoxes=boxes;
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.uniform4fv(loc.deck,boxes[1]);
        gl.uniform4fv(loc.seal,boxes[2]);
        gl.uniform4fv(loc.recordBox,boxes[3]);
        gl.uniform2f(loc.res,width,height);
        gl.uniform1f(loc.dpr,scale);gl.uniform1f(loc.mobile,portrait.matches?1:0);
      }
      tx+=.085*((mouse[0]<0?0:mouse[0]/width-.5)-tx);
      ty+=.085*((mouse[1]<0?0:mouse[1]/height-.5)-ty);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(loc.spin,spin*ease((p-1.1)/.56));
      if(p<2.25)signedAt=null;
      else if(signedAt===null)signedAt=time;
      gl.uniform1f(loc.sealAge,signedAt===null?0:time-signedAt);
      gl.uniform2f(loc.tilt,tx,ty);
      gl.uniform1f(loc.t,time);
      gl.uniform1f(loc.chapter,p);
      gl.uniform1f(loc.band,band);
      gl.uniform1f(loc.p,p<1?p:Math.max(1,p-1));
      if(p<.97){
        if(p>.34)buffer(9);
        draw(-1,1,time);draw(9,1,time);
      }else if(p<1.1)draw(8,1,time);
      if(p>=1.1){
        const bridge=ease((p-2.08)/.28);
        if(selected!==lastProject){oldAge=time-entered;entered=time;lastProject=selected}
        const age=time-entered;
        // Returning from another project brings the player back before it lifts.
        const mix=ease((p-1.43)/.34);
        const current=mix*f*(1-bridge),last=mix*(1-f)*(1-bridge);
        const deck=1-mix+(selected===0?current:0)+(previous===0?last:0);
        if(deck>0)project(0,deck,age);
        if(previous>0 && previous!==6 && last>0)project(previous,last,oldAge+age);
        if(selected>0 && selected!==6 && current>0)project(selected,current,age);
        const stars=bridge+(selected===6?current:0)+(previous===6?last:0);
        if(stars>0)draw(6,stars,selected===6?age:previous===6 && last>0?oldAge+age:0);
      }else lastProject=-1;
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
    if(active===0 || reduce.matches || e.pointerType==='touch')return;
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
