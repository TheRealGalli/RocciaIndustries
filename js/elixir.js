// Corona, Roccia Elixir. Coordinates follow the 895 × 1120 product photograph
// and its separate 255 × 296 sword pump in RocciaElixir/img/strati.
window.riElixir = (ctx,part) => {
  ctx.save();
  ctx.fillStyle = '#000';
  ctx.fillRect(-100,-100,200,200);
  ctx.scale(.2,.2);
  ctx.translate(-447,-566);
  ctx.lineJoin = ctx.lineCap = 'round';
  const white='#fff', black='#000';
  function paint(d,fill,edge,width=3) {
    const p = typeof d==='string' ? new Path2D(d) : d;
    if(fill){ctx.fillStyle=fill;ctx.fill(p)}
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke(p)}
  }
  const line=(d,w=3,c=white)=>paint(d,null,c,w);
  function oval(x,y,rx,ry,fill,edge,w) {
    const p=new Path2D();
    p.ellipse(x,y,rx,ry,0,0,2*Math.PI);
    paint(p,fill,edge,w);
  }
  function shade(g,colors) {
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  const across=(a,b,...c)=>shade(ctx.createLinearGradient(a,0,b,0),c);
  const down=(a,b,...c)=>shade(ctx.createLinearGradient(0,a,0,b),c);
  const glow=(x,y,r,...c)=>shade(ctx.createRadialGradient(x,y,0,x,y,r),c);

  const silver=(a,b)=>across(a,b,'#fafafa','#60606a','#17171b','#55555a','#f7f5ff','#494952');
  if(part===0){
    // The record reflects the lamp in pairs of opposed wedges.
    const grooves=ctx.createConicGradient(0,447,928);
    for(let i=0;i<=120;i++){
      const a=2*Math.PI*i/120;
      const v=Math.round(33+178*Math.pow(Math.cos(a*2+.38),12)+36*Math.pow(Math.sin(a*4),4));
      grooves.addColorStop(i/120,'rgb('+[v,v,v].join(',')+')');
    }
    oval(447,935,324,91,'#111','#aaa',3);
    oval(447,928,324,91,grooves,'#eee',4);
    for(let r=320;r>166;r-=4)oval(447,928,r,r*.281,null,r%16?'#000a':'#000e',r%16?1.4:3);
    for(const r of [183,217,264,310])oval(447,928,r,r*.281,null,'#aaa',1.8);
    oval(447,928,149,39,across(298,596,'#170739','#6d38e7','#f2aaff','#772eff','#a678ff'),'#bc9fff');
    line('M132 946 Q169 990 293 1005 M612 1005 Q718 988 757 955',3.5);
    line('M397 1011Q460 1018 519 1010',4,'#9154fb');

    // Rock outline, cuts and top plane.
    const rock='M235 502L263 437 281 420 309 409 396 401 519 394 566 396 580 404 615 409 623 414 644 449 660 524 659 596 646 650 658 740 654 770 658 825 640 885 613 921 528 936 484 938 461 949 391 956 324 950 296 944 266 919 237 850 240 793 236 751 250 691 246 644 234 585 237 556Z';
    paint(rock,across(234,660,'#606068','#24212e','#080614','#141020','#080510','#323137'),'#eee',5);
    paint('M263 437L281 420 309 409 519 394 566 396 580 404 615 409 623 414 593 429 495 439 407 448 299 442Z',
      across(262,624,'#666','#ededed','#424242','#0a0a0d','#494859','#f0efff','#53535b'),'#ddd');
    paint('M281 479L299 442 381 447 392 481 344 557 310 565Z',down(443,558,'#5d6168','#12131b','#3817aa','#7541fc'),'#666');
    paint('M235 502L263 437 281 420 299 442 281 479 255 495Z','#80808b','#ddd');
    paint('M235 502L253 498 281 479 310 564 309 608 296 668 276 690 250 691 246 644 234 585 237 556Z',
      down(479,690,'#e1e3ee','#85838e','#45454c','#211a38','#474452'),'#aaa');
    paint('M236 751L250 691 277 695 296 680 310 723 320 868 296 928 265 919 237 850 240 793Z',
      across(236,320,'#aaa','#36323b','#1b1924','#4d436b','#121114'),'#888');
    paint('M593 429L623 414 644 449 660 524 627 494Z','#7c7887','#ddd');
    paint('M631 500L660 524 659 596 637 669 655 741 634 718 616 675Z',down(500,735,'#25242e','#767482','#222129','#aaa'),'#aaa');
    paint('M610 790L634 718 655 741 651 826 611 920 568 906Z','#27232f','#666');
    paint('M348 862L484 846 461 945 391 954Z',down(868,949,'#15141c','#514c60','#16131c','#8d819d'),'#aaa');
    paint('M498 853L610 808 563 901 527 933Z',down(843,924,'#56515e','#24212b','#07060a'),'#92909c');
    line('M251 501L261 669 273 689 M239 748L264 703 280 704 306 675 M266 703Q250 844 298 866L344 874 M311 563L348 555 388 484 420 472 M374 917L461 904 M391 940L456 930 M512 901L562 895 M612 919L635 856 645 836 M633 672L651 707 M627 494L649 511 660 528',3.8,'#bbb');
    line('M236 502L251 499 280 479 M286 435L347 444 M390 475L421 468 M533 437L590 430 M606 429L633 467 M247 721L264 702 280 703 290 691 M404 942L456 934',4.5);

    // Violet glass. Keep the right panel dark for the sword monogram.
    const glass='M353 571L386 500Q389 485 415 481L575 456Q615 450 622 501L611 789Q604 834 556 845L393 873Q348 876 348 828Z';
    paint(glass,glow(444,765,276,'#ffd7ff','#b56bff','#6828ff','#351698','#130e32','#171420','#252231'),'#9180b9',3.3);
    paint('M376 515L388 494Q395 486 415 481L575 456Q615 450 622 501L594 480 517 502 449 510Z',
      down(458,516,'#bdbbc8','#45424e','#9578db','#30116e'),'#8270be');
    paint('M311 705L329 679 350 665 366 720 345 807 323 820Z',glow(345,741,76,'#b289ff','#6343f4','#1d0b4b','#070511'),'#453393');
    line('M376 510Q410 519 484 505T614 487 M389 860Q457 857 561 835 M575 822Q602 801 602 732L610 518',6,'#8042ef');
    line('M390 864Q467 858 556 840',5,'#ffbaff');
    line('M445 513Q453 658 403 846',12,'#342172');
    line('M450 513Q458 658 408 846 M396 505L454 498 M578 512L571 598',3.5,'#a478ff');
    line('M397 493L456 483 M504 474L578 458Q601 456 612 480 M559 474Q576 471 596 483 M369 869L399 875 475 863',4,'#eee');

    // Deep fissure with a bevel catching the light on its left bank.
    const seam='M469 446L492 480 484 514 492 550 474 587 472 616 454 656 473 709 470 756 493 791 495 861 487 899 493 926 M453 656L411 649 389 634 354 628 320 664 303 666';
    line(seam,23,'#23184d');
    line(seam,15,'#07040e');
    line('M463 448L480 480 474 515 482 546 463 586 460 617 442 649 M352 640L389 645 406 660 441 667 461 713 458 762 481 795 483 845 M503 861L510 893 528 933 M348 638L321 677 307 697',5,'#a880ff');
    line('M353 640L390 644 409 660 440 667 457 704 M460 750L459 762 480 790 M479 484L474 517 M479 859L471 899 458 941',3.5);
    line('M310 564L315 607 352 631 M338 636L315 620 302 667 M305 670L324 707 345 684 M316 870L346 866 374 916 388 954 M320 872L298 927',5,'#77747f');
    paint('M518 661L532 577 565 573Q589 571 587 596Q586 617 566 625L573 641 562 654 549 629 540 630 534 659Z M543 614L558 612Q568 611 570 598Q572 587 562 589L547 590Z',white);
    paint('M563 661L598 620 607 615 601 627 569 666Z M551 676L558 667 563 672 556 681Z',white);
    line('M558 658L573 672',5);
    oval(553,681,3.8,3.8,white);
    ctx.save();
    ctx.translate(501,709);ctx.rotate(-.128);
    ctx.fillStyle=white;ctx.font='bold 14px sans-serif';ctx.fillText('ROCCIA ELIXIR',0,0,110);
    ctx.restore();

    // Knurled sprayer collar.
    oval(447,416,87,17,silver(360,534),'#ccc');
    paint('M360 386H534V415C534 437 360 437 360 415Z',silver(360,534),'#aaa');
    for(let i=0;i<36;i++){
      const u=i*Math.PI/35;
      const x=447+85*Math.cos(u),y=390+16*Math.sin(u);
      line('M'+x+' '+y+'v8',2,'#08080c');
    }
    line('M360 400C360 423 534 423 534 400',4,black);
    oval(447,386,87,18,'#32323c',white,4);
    for(const r of [78,54,49,35])oval(447,386,r,r*.20,r===35?black:null,'#eee',2.5);

  }else{
    // Sword hilt, central nozzle and spiral grip.
    ctx.translate(320,90);
    paint('M97 225H157V294Q128 299 97 294Z',silver(97,157),'#ccc');
    paint('M102 240L126 245 126 282Q125 255 102 249Z','#121214');
    paint('M91 50Q105 67 104 82L100 210H153L151 78Q151 63 165 49Z',silver(100,153),'#ddd',4);
    for(let i=0;i<5;i++){
      const y=77+i*23;
      line('M103 '+y+'q30 -2 48 -11',7,black);
      line('M104 '+(y+4)+'q30 -2 47 -11',2.8,'#bbb');
    }
    paint('M94 44Q98 18 128 20Q159 20 163 44Z',glow(141,25,48,white,'#8e8d92','#18181b'),'#eee',4);
    paint('M90 41Q127 46 165 41V54Q129 59 90 54Z',silver(90,165),'#eee');
    paint('M22 204Q61 212 99 202L153 200Q189 201 222 192Q234 191 230 222Q195 211 157 226L136 238Q105 223 73 227L25 236Q15 234 22 204Z',down(199,235,'#efeff6','#716f7c','#2d2b37','#656473'),'#eee',4);
    line('M32 208L30 234 M159 206Q193 205 220 197',4);
    const {x,y}=riElixir.nozzle;
    ctx.translate(x-320,y-90);
    oval(0,0,13,14,'#252231','#f2eaff',2.8);
    oval(0,0,7,8,black,'#ccaaff',2);
    oval(1,0,2.7,3.2,'#b986ff');
  }
  ctx.restore();
};
// Source pixels in Roccia Elixir's 895 × 1120 bottle, shared with the spray shader.
window.riElixir.nozzle = {x:456, y:310};
