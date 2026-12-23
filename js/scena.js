(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const items = [...document.querySelectorAll('li')];
  const sections = [...document.querySelectorAll('section')];
  const count = $('.count'), art = $('.art'), canvas = $('#ombra');
  const sheet=$('#carta'), chair=$('#trono'), signature=$('#firma');
  const intro=$('.intro'), list=$('.projects'), statement=$('.statement');
  const vinyl=$('#vinile'),disc=$('.discLink'),record=$('.record'),guides=$('.construction');
  const tracks=[...document.querySelectorAll('.tracks a')];
  const tour=$('.tour'),motto=$('#regno');
  const stops=items.length-1;
  let band=9,stride=0,exitY=0,endY=0,velocity=0,air=0;
  const prompts=[...document.querySelectorAll('.next,footer')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(max-aspect-ratio:1/1)');
  const clamp = n => Math.min(1,Math.max(0,n));
  const ease = n => (n=clamp(n),n*n*(3-2*n));

  let selected=-1,active=-1,screen=[],height,width,scale,request,scene;
  let mouse=[-100,-100],then=0,clock=0,change=-2,previous=-1;
  let boxes=[],progress=0,target=0,painted=-1,pinned=false;
  const open=$('.apri'),phrase=$('.voce p'),names=[$('#nome'),$('.voce .nome')];

  // Il trono è il palco: ogni progetto ci si siede sopra. Angolo, inclinazione,
  // rollio e scala della camera, poi grandezza e altezza di chi è seduto.
  const POSES=[
    [72,7,0,1, 1.22,7],[108,7,0,1, 1.12,4],[85,4,0,1.04, 1.12,7],[70,6,0,1.02, 1.04,9],
    [106,8,0,1, 1.12,8],[64,3,0,1.02, 1.12,-4],[90,5,0,1, 1.6,-6]
  ];
  const SIDE=[4,2,0,.96],stageCanvas=$('#palco');
  let palco=null,stage={x:0,y:0,s:1},cam=null,view=null,drag=0,dragTo=0,holding=false,grain=1,slow=0,pace=.034;
  function pose(position,entering=1){
    const u=clamp(position/stops)*stops,i=Math.min(stops-1,Math.floor(u)),k=ease((u-i-.16)/.68);
    const mix=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t);
    const on=mix(POSES[i].slice(0,4),POSES[i+1].slice(0,4),k);
    return mix(SIDE,on,ease(entering));
  }
  function seated(index){
    const [,,,,size,lift]=POSES[index],s=view?view.s:stage.s;
    return [stage.x,stage.y+lift*s,100*s*size,100*s*size];
  }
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
    open.href=link.href;
    open.firstElementChild.textContent=new URL(link.href).hostname.replace(/^www\./,'').replace(/^roccia(.)/,(_,c)=>'Roccia'+c.toUpperCase()).replace('RocciaMcp','RocciaMCP');
    open.setAttribute('aria-label',link.getAttribute('aria-label')||'Apri '+link.textContent);
    phrase.textContent=row.dataset.frase;
    const then=index<stops?items[index+1].dataset.nome:'Super King';
    $('.avanti span').textContent=then;$('.avanti').setAttribute('aria-label','Avanti: '+then);
    for(const el of names){
      el.textContent=row.dataset.nome;
      el.classList.remove('stampa');void el.offsetWidth;el.classList.add('stampa');
    }
    change=previous<0?-2:clock;
    blendTime=Math.max(.095,.21/(1+.38*Math.abs(target-progress)));
    invalidate();
  }
  const arrow='<svg aria-hidden="true"><use href="#arrow"/></svg>';
  items.forEach((row,i)=>{
    const a=row.firstElementChild,name=a.textContent;
    const button=document.createElement('button');
    button.setAttribute('aria-label','Mostra '+name);
    button.textContent=row.dataset.nome;
    row.prepend(button);
    a.setAttribute('aria-label','Apri '+name+' · '+row.dataset.caption);
    a.innerHTML=arrow;
    // A row passing under a stationary cursor must never change the turntable.
    button.onclick=()=>seek(i);
    button.onkeydown=e=>{
      if(!/^Arrow(Down|Up|Left|Right)$/.test(e.key))return;
      e.preventDefault();
      const dest=(i+(/Down|Right/.test(e.key)?1:-1)+items.length)%items.length;
      items[dest].firstElementChild.focus({preventScroll:true});
      seek(dest);
    };
  });
  // Explicit choices seek the same scroll track, so the next wheel/touch
  // gesture continues from the chosen project in either direction.
  function seek(index){
    $('.annuncio').textContent='Roccia '+items[index].dataset.nome+'. '+items[index].dataset.frase;
    if(stride){
      scrollTo({top:screen[2]+index*stride,behavior:'instant'});
      progress=target=2+index;velocity=0;
      update(progress);
    }else select(index);
  }
  const step=dir=>seek((selected+dir+items.length)%items.length);
  const onward=$('.avanti');
  onward.onclick=()=>selected<stops?step(1):$('#re').scrollIntoView();
  let start,swiped=false;
  art.addEventListener('touchstart',e=>{
    start=e.touches.length===1?e.touches[0]:null;swiped=false;
  },{passive:true});
  art.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>Math.max(32,Math.abs(dy)*1.6)){const to=selected+(dx<0?1:-1);if(items[to])seek(to);swiped=true}
    start=null;
  },{passive:true});
  art.addEventListener('click',e=>{if(swiped && e.detail)e.preventDefault();swiped=false});
  // Col mouse il trono si gira. Lasciato, torna al suo posto.
  let grip=0;
  art.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse' || e.button || !pinned)return;
    holding=true;swiped=false;grip=e.clientX;art.setPointerCapture(e.pointerId);
  });
  art.addEventListener('pointermove',e=>{
    if(!holding)return;
    const dx=e.clientX-grip;
    if(Math.abs(dx)>6){swiped=true;art.classList.add('presa')}
    dragTo=-38*Math.tanh(dx/320);
  });
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])art.addEventListener(ev,()=>{holding=false;dragTo=0;art.classList.remove('presa')});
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
    // Misura sulla parte visibile: con la barra di Safari la tela è più alta.
    const tall=portrait.matches,h=Math.min(height,sections[0].offsetHeight);
    // Più stretto è lo schermo, più il trono arretra.
    stage=tall ? {x:width*.5,y:0,s:1}
      : {x:width*.735,y:h*.485,s:Math.min(h/308,width/395)};
    stage.h=h;
    if(tall){
      const room=Math.min(sections[0].offsetHeight*.505,width*1.22);
      stage.s=room/244;stage.y=53+108*stage.s;
    }
    tour.style.setProperty('--tx',stage.x+'px');tour.style.setProperty('--ty',stage.y+'px');
    tour.style.setProperty('--ts',stage.s+'px');
    document.body.style.setProperty('--piedi',(stage.y+132*stage.s)+'px');
    sizeStage();
    const fits=sections.every(el=>el.offsetHeight<=innerHeight+1);
    const wasPinned=pinned;
    pinned=!!scene && !canvas.hidden && !reduce.matches && fits;
    // Lo spazio di scroll del volo serve solo se la scena è animata.
    document.documentElement.style.setProperty('--volo',pinned?'':'0px');
    tour.style.setProperty('--steps',fits?stops:0);
    document.body.classList.toggle('pinned',pinned);
    document.body.classList.toggle('ink',pinned);
    // The sticky section moves with the viewport. Its wrapper never moves.
    screen=sections.map((el,i)=>(i===2?tour:el).offsetTop);
    exitY=screen[3]-sections[2].offsetHeight;
    stride=stops?(exitY-screen[2])/stops:0;
    endY=Math.min(screen[4],document.documentElement.scrollHeight-innerHeight);
    boxes=[chair,art,signature,vinyl].map(el=>{
      const r=el.getBoundingClientRect();
      return [r.left+r.width/2,r.top+r.height/2,r.width,r.height];
    });
    active=painted=-1;
    onScroll();
    if(!wasPinned || !pinned){progress=target;velocity=0}
    update(progress);
  }
  function sizeStage(){
    if(!palco)return;
    // La tela copre solo la colonna dove sta la scultura, non tutto lo schermo.
    const w=Math.min(width,Math.ceil(222*stage.s)),h=Math.min(height,Math.ceil(stage.y+(portrait.matches?170:190)*stage.s));
    const d=Math.min(devicePixelRatio||1,2,Math.sqrt(1900000/Math.max(1,w*h)))*grain;
    palco.left=Math.max(0,Math.min(width-w,Math.round(stage.x-w*.5)));palco.w=w;palco.h=h;
    stageCanvas.style.cssText=`left:${palco.left}px;width:${w}px;height:${h}px`;
    palco.resize(Math.round(w*d),Math.round(h*d));palco.d=d;
  }
  function onScroll(){
    const y=scrollY;
    const introPos=clamp(y/screen[1]);
    const discPos=clamp((y-screen[1])/(screen[2]-screen[1]));
    const projectPos=stride ? clamp((y-screen[2])/(exitY-screen[2]))*stops : 0;
    const kingPos=clamp((y-exitY)/Math.max(1,screen[3]-exitY));
    const closing=clamp((y-screen[3])/Math.max(1,endY-screen[3]));
    target=pinned ? clamp((introPos-.015)/.965)+clamp((discPos-.10)/.82)
      +projectPos+clamp((kingPos-.10)/.80)+clamp((closing-.11)/.86) : introPos+discPos+projectPos+kingPos+closing;
    invalidate();
  }
  let spin=0,blendTime=.2;
  // Hold chapter 03 while the scroll position advances through the seven works.
  function page(position){
    return Math.min(2,position)+Math.max(0,position-2-(stride?stops:0));
  }
  // Per i punti il re è ancora il capitolo 2: la galassia gli gira attorno e
  // riparte da lì per comporre la R.
  const chapter=position=>{const q=page(position);return Math.min(2,q)+Math.max(0,q-3)};
  const kingdom=position=>ease((page(position)-2.12)/.70);
  function update(position){
    const p=page(position);
    const index=stride?Math.round(clamp((position-2)/stops)*stops):selected;
    if(p===painted && index===selected)return;
    painted=p;
    select(index);
    const i=Math.round(p),next=(i+1)%sections.length;
    if(active!==i){
      active=i;
      if(i===0)release();
      count.firstElementChild.textContent='0'+(i+1);
      count.setAttribute('aria-label','Vai a '+['Inizio','Superpersona','I miei progetti','Ogni Super regno ha un Super King','Visione'][next]);
      count.href='#'+sections[next].id;
      count.classList.toggle('end',i===4);
      count.classList.toggle('middle',i===2 || i===1);
      count.classList.toggle('corte',i===2);
      sections.forEach((section,j)=>section.inert=pinned && j!==i);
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
    // Sul telefono il disco attraversa lo spazio del testo: si scrive dopo.
    const story=(portrait.matches?ease((p-.915)/.08):ease((p-.81)/.17))*(1-ease((p-1.10)/.30));
    fade(record,story);
    fade(disc,story);
    record.style.translate=pinned?((1-story)*-3)+'vw 0':'';
    const showList=ease((p-1.58)/.30)*(1-ease((p-2.24)/.24));
    const showArt=ease((p-1.68)/.25)*(1-ease((p-2.06)/.19));
    fade(list,showList);
    fade(art,showArt);
    names[0].style.opacity=pinned?showList:0;
    fade(motto,ease((p-2.62)/.26)*(1-ease((p-3.12)/.26)));
    fade(statement,ease((p-3.69)/.22));
    fade(guides,ease((p-3.72)/.21));
    prompts.forEach(link=>fade(link,1-ease(Math.abs(p-sections.indexOf(link.closest('section')))/.24)));
    sheet.style.setProperty('--shore',(115-142*ease((p-.28)/.56))+'%');
  }
  // Una molla smorzata: la velocità non ha mai gradini, né con la rotella né
  // con uno strappo. Nel volo ha un tetto, così le lettere si vedono viaggiare.
  function follow(dt){
    const gap=target-progress,far=Math.abs(gap);
    if(!pinned || far<.0004 && Math.abs(velocity)<.02){progress=target;velocity=0;return}
    const flying=progress<1,touring=progress>=2 && progress<=2+stops;
    const tall=portrait.matches;
    const top=flying ? 1.35-(tall?.85:.73)*ease((progress-.28)/.16)-(tall?.16*ease((progress-.66)/.10):0)+5*Math.max(0,far-.95)
      : (touring?3.2:1.95)+6*Math.max(0,far-.45);
    const soft=flying?.15:.10,w=2/soft,x=w*dt,fade=1/(1+x+.48*x*x+.235*x*x*x);
    const reach=top*soft,lead=Math.min(reach,Math.max(-reach,-gap));
    const push=(velocity+w*lead)*dt;
    velocity=(velocity-w*push)*fade;
    // Even on a slow frame cross at most one project per update.
    const step=Math.min(.94,Math.max(-.94,(lead+push)*fade-lead));
    if(Math.sign(step)===Math.sign(gap) && Math.abs(step)>=far){progress=target;velocity=0}
    else progress+=step;
  }
  function invalidate(){if(!request)request=requestAnimationFrame(frame)}
  function frame(ms){
    request=0;
    if(document.hidden)return;
    const dt=Math.max(.001,Math.min(.085,(ms-then)/1000));
    clock+=dt;then=ms;
    follow(dt);
    const p=chapter(progress);
    air+=dt*(1-ease((p-.40)/.16));
    spin+=dt*2.35*ease((p-1.66)/.28);
    if(spin>Math.PI)spin-=2*Math.PI;
    update(progress);
    if(!scene)return;
    sculptures(page(progress),dt);
    scene(pinned?p:1,pinned?clock:0,pinned?ease((clock-change)/blendTime):1);
    if(pinned)invalidate();
  }

  function kingSpot(){
    if(portrait.matches)return [stage.x,stage.y+8*stage.s,stage.s*1.06];
    const h=stage.h,s=Math.min(h/268,(h-66)/222,width/380);
    return [stage.x,Math.max(h*.52,56+112*s),s];
  }
  function sculptures(p,dt){
    if(!pinned){view=null;return}
    const want=pose(progress-2,(p-1.28)/.62);
    // La camera ha un suo peso: anche un salto dall'indice diventa un movimento.
    const k=cam?1-Math.exp(-dt*7.5):1;
    let motion=0;
    cam=want.map((v,i)=>{
      const from=cam?cam[i]:v,next=from+(v-from)*k;
      if(i===0)motion=Math.abs(next-from)/dt;
      return next;
    });
    drag+=(dragTo-drag)*(1-Math.exp(-dt*(holding?16:6)));
    const mx=mouse[0]<0?0:mouse[0]/width-.5,my=mouse[1]<0?0:mouse[1]/height-.5;
    view={s:stage.s*cam[3]};
    const show=Math.min(ease((p-1.24)/.50),1-ease((p-2.04)/.30));
    if(!palco || !palco.ready)return;
    // Il cambio di grana svuota la tela: si fa prima di disegnare, mai dopo.
    if(slow>36 && grain>.55){grain*=.8;slow=0;sizeStage()}
    const d=palco.d;
    if(p>2.38){
      const rise=Math.min(ease((p-2.38)/.46),1-ease((p-3.06)/.34)),[x,y,s]=kingSpot();
      if(rise<=0){palco.clear();return}
      palco.draw({piece:'re',yaw:-118*(1-ease((p-2.36)/.62))+clock*9+70*ease((p-3.02)/.5)+mx*14,
        pitch:7-9*ease((p-2.4)/.6)+my*4,scale:s*(1.10-.10*ease((p-2.4)/.6))*d,x:(x-palco.left)*d,y:y*d,show:rise,ember:0,time:clock,
        beam:230-((clock*52)%330),cell:Math.max(7,(portrait.matches?8:11)*d)});
      return;
    }
    if(show<=0){palco.clear();return}
    palco.draw({yaw:cam[0]+drag+2.4*Math.sin(clock*.5)-mx*5,pitch:cam[1]+.8*Math.cos(clock*.43)+my*3,roll:cam[2],
      scale:view.s*d,x:(stage.x-palco.left)*d,y:stage.y*d,show,ember:ease((p-1.62)/.3),stir:Math.min(.16,motion/900),
      time:clock,beam:250-((clock*46)%460),cell:Math.max(7,(portrait.matches?8:11)*d)});
    // Se la macchina fatica si assottiglia la grana, mai il movimento.
    // Il passo di base distingue uno schermo a 30 fps da una macchina in affanno.
    pace=Math.min(dt,pace*1.004);
    slow=dt>Math.max(.024,pace*1.6)?slow+1:Math.max(0,slow-.5);
  }

  const {getCloud,pressClouds,glyphs,chassisCount,count:cloudCount}=riClouds();
  // Motion off or WebGL unavailable: typeset stills from the same point sets.
  function duo(c){
    const r=c>>16,g=(c>>8)&255,b=c&255,hi=Math.max(r,g,b),l=Math.round(.33*r+.45*g+.22*b);
    return hi-Math.min(r,g,b)>58?`rgb(${hi},${Math.round(hi*.114)},${Math.round(hi*.153)})`:`rgb(${l},${l},${l})`;
  }
  function compactView(){
    const prints=sections.map((section,i)=>{
      const el=document.createElement('canvas');
      el.className='print';el.setAttribute('aria-hidden','true');
      (i===2?art:section).prepend(el);return el;
    });
    let lastSize='',lastIndex=-1,lastBand=-1;
    refreshStill=()=>{lastIndex=-1;lastSize=''};
    return ()=>{
      prints.forEach((el,i)=>{
        if(lastSize===width+'x'+height && (i!==2 || lastIndex===selected) && (i!==1 || lastBand===band))return;
        const w=el.clientWidth,h=el.clientHeight;
        if(!w||!h)return;
        el.width=w*scale;el.height=h*scale;
        const ctx=el.getContext('2d');
        ctx.scale(scale,scale);
        let side=w,x=w*.5,y=h*.5;
        if(i===2){
          const s=stage.s*POSES[selected][3];view={s};
          if(palco && palco.ready){
            const d=palco.d,[yaw,pitch,roll]=POSES[selected];
            palco.draw({yaw,pitch,roll,scale:s*d,x:(stage.x-palco.left)*d,y:stage.y*d,beam:60,cell:9*d});
            const r=el.getBoundingClientRect(),host=tour.firstElementChild.getBoundingClientRect();
            ctx.drawImage(stageCanvas,host.left-r.left+palco.left,host.top-r.top,palco.w,palco.h);
          }
          const seat=seated(selected);side=seat[2];y+=seat[1]-stage.y;
        }
        if(i!==2){
          const rect=(i===0?chair:i===1?vinyl:signature).getBoundingClientRect();
          side=rect.width;x=rect.left+side*.5;y=rect.top+rect.height*.5;
        }
        ctx.fillStyle='#000';ctx.textAlign='center';ctx.textBaseline='middle';
        if(i===3){
          if(palco && palco.ready){
            const d=palco.d,[x,y,s]=kingSpot();
            palco.draw({piece:'re',yaw:22,pitch:-2,scale:s*d,x:(x-palco.left)*d,y:y*d,ember:0,beam:70,cell:9*d});
            ctx.drawImage(stageCanvas,palco.left,0,palco.w,palco.h);
          }
          return;
        }
        const k=[0,9,selected+1,,8][i],pts=getCloud(k);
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
                  ctx.fillStyle=duo(disc[l+3]);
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
              c=part===1?0xffffff:((c>>8)&255)>128?0xb9b9bd:0x4c4c50;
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
          ctx.fillStyle=i===2?duo(c):'#'+c.toString(16).padStart(6,'0');
          ctx.fillText(glyphs[code],u,v);
        }
      });
      lastSize=width+'x'+height;lastIndex=selected;lastBand=band;
    };
  }
  let refreshStill;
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
    for(const key of ['box','t','air','p','age','dpr','mobile','mode','res','spin','deck','seal','sealAge','recordBox','chapter','realm','band','amount','tilt','hand[0]'])loc[key]=gl.getUniformLocation(program,key);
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
      // Ogni progetto poggia sulla seduta, anche mentre la camera si sposta.
      const spot=seated(index<0 || index>6?0:index);
      if(index===6){
        const k=kingdom(progress),[x,y,s]=kingSpot(),to=[x,y+12*s,228*s,228*s];
        for(let i=0;i<4;i++)spot[i]+=(to[i]-spot[i])*k;
      }
      gl.uniform4fv(loc.deck,spot);
      gl.uniform4fv(loc.box,index<0 || index===9?boxes[0]:index===8?boxes[3]:spot);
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
      gl.uniform1f(loc.t,time);gl.uniform1f(loc.air,air);
      gl.uniform1f(loc.chapter,p);
      gl.uniform1f(loc.realm,(palco?1:0)*kingdom(progress)*(1-ease((p-2.3)/.45)));
      gl.uniform1f(loc.band,band);
      gl.uniform1f(loc.p,p<1?p:Math.max(1,p-1));
      if(p<1){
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
  function raise(){
    try{palco=window.riPalco(stageCanvas,glyphs)}catch(error){console.warn(error);palco=null}
    if(!palco)return;
    sizeStage();
    const mine=palco;
    const begin=()=>mine===palco && palco.build(portrait.matches?.6:.8).then(()=>{refreshStill();invalidate()});
    window.requestIdleCallback?requestIdleCallback(begin,{timeout:900}):setTimeout(begin,250);
  }
  stageCanvas.addEventListener('webglcontextlost',e=>{e.preventDefault();palco=null});
  stageCanvas.addEventListener('webglcontextrestored',raise);
  requestAnimationFrame(raise);
  measure();
  document.fonts.ready.then(measure);
})();
