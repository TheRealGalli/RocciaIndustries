// The shared deck from the SUPERPERSONA turntables on RocciaMusic.com.
window.riMusic = (ctx, layer) => {
  ctx.save();
  ctx.lineJoin = 'round';
  const black = '#000', white = '#fff', green = '#38f45e', tau = Math.PI * 2;
  function paint(p, fill, stroke, weight = .7) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(p) }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = weight; ctx.stroke(p) }
  }
  function box(x, y, w, h, r, ...ink) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    paint(p, ...ink);
  }
  function disc(x, y, r, ...ink) {
    const p = new Path2D();
    p.arc(x, y, r, 0, tau);
    paint(p, ...ink);
  }
  const line = (d, c, w) => paint(new Path2D(d), null, c, w);
  function metal(x, y) {
    const g = ctx.createConicGradient(.2, x, y);
    ['#555',white,'#444','#ccc','#555',white,'#444','#ccc','#555'].forEach((v, i) => g.addColorStop(i / 8, v));
    return g;
  }
  function knob(x, y, r) {
    disc(x, y, r + 1.5, black, '#888');
    disc(x, y, r, metal(x, y), white);
    disc(x, y, r * .43, black);
    line('M' + x + ' ' + (y - r) + 'v' + (r * .54), black, 1.4);
  }

  if(layer===0){
  // Bevelled case and recessed plate.
  box(-96, -74, 192, 154, 5, '#141414', '#999', 1);
  box(-96, -76, 192, 151, 5, '#181818', white, 1.4);
  box(-92, -72, 184, 143, 2, '#212121', '#888');
  line('M-90 77h42m8 0h86m9 0h35', '#777', .45);
  line('M-90 -69h13m121 0h10M-89 68h46m77 0h45', '#777', .6);

  disc(-19,-5,65,black);
  }
  if(layer===1){
  // Strobe dots and the two reflected wedges on the pressed vinyl.
  ctx.save();
  ctx.translate(-19, -5);
  disc(0, 0, 66, black, '#aaa', 1);
  disc(0, 0, 64.5, metal(0,0));
  disc(0, 0, 63.1, black);
  for (let i = 0; i < 180; i++) {
    ctx.rotate(tau / 180);
    ctx.fillStyle = i % 5 ? '#aaa' : white;
    ctx.fillRect(-.63, -62.55, 1.26, 1.45);
  }
  disc(0, 0, 59.6, black, white, 1.05);
  const gloss = ctx.createConicGradient(.69, 0, 0);
  for (let j = 0; j <= 100; j++) {
    const a = j * tau / 100;
    const v = Math.round(78 + 177 * Math.cos(a) ** 14 + 57 * Math.sin(a) ** 22);
    gloss.addColorStop(j / 100, 'rgb(' + [v, v, v] + ')');
  }
  for (let i = 0; i < 39; i++) {
    const r = 21.6 + i * .94;
    const band = i % 8 === 6;
    if (i % 8 === 7) continue;
    disc(0, 0, r, null, band ? '#aaa' : gloss, band ? .45 : .48 + .16 * Math.sin(i * 5));
  }
  disc(0, 0, 58.2, null, '#aaa');
  disc(0, 0, 19.8, null, '#888');
  disc(0, 0, 17.6, '#28bd49', green, 1.2);
  disc(0, 0, 14.8, null, '#063910', .95);
  for (let i = 0; i < 44; i++) {
    ctx.rotate(tau / 44);
    const h = 2.7 + 1.9 * Math.sin(i * 2.2);
    ctx.fillStyle = green;
    ctx.fillRect(-.57, -10 - h * .5, 1.14, h);
  }
  disc(0, 0, 5.2, black);
  disc(0, 0, 2.6, metal(0,0), white);
  ctx.restore();

  }
  if(layer===0){
  // Power, start/stop, speed selectors and pitch fader.
  knob(-81, -58, 7.3);
  knob(-83, 36, 4.4);
  box(-89, 49, 18, 14, 1, '#aaa', white, 1.25);
  line('M-85 56h4m2 0h4', black, 2.6);
  for (const x of [-65, -59, -53, 14, 20, 26]) box(x, 58, 4, 4, .45, x === -65 || x === 20 ? green : '#bbb');
  box(72, 4, 15, 58, 1.1, black, '#ccc', 1);
  line('M79.5 8v50', '#777', 1.2);
  for (let i = 0; i <= 20; i++) {
    const y = 8 + 2.5 * i;
    const w = i % 5 ? 2 : 3.6;
    ctx.fillStyle = i === 10 ? green : '#ddd';
    ctx.fillRect(73.5, y, w, .75);
    ctx.fillRect(85.5 - w, y, w, .75);
  }
  box(73, 33, 13, 7, .5, '#999', white, .9);
  line('M73 36.5h13', black, 3.7);
  line('M73 36.5h13', green, 1.6);
  disc(63, 52, 3.1, green, black, 1);
  line('M37 60h15m3 0h4m-22 3h7', '#bbb', 1);

  // Gimbal bearing, cue lever, counterweight and brushed steel pickup.
  disc(63, -40, 20, black, '#ccc', 1.2);
  disc(63, -40, 17.8, metal(63, -40));
  disc(63, -40, 14.9, '#191919', black, 1.6);
  line('M73 -40h13v23', black, 5);
  line('M73 -40h13v23', '#eee', 1.7);
  box(83.7, -24, 4.6, 9.5, 1, '#888', white);
  ctx.save();
  ctx.translate(63, -40);
  ctx.rotate(.26);
  box(-4, -26, 8, 23, 1, '#bbb', black, 1.5);
  box(-6.3, -28, 12.6, 13, 1.8, '#888', white);
  for (let y = -25; y < -16; y += 3) line('M-6 ' + y + 'h12', black, 1.4);
  box(-13, -4.4, 26, 8.8, 2, '#aaa', white);
  disc(0, 0, 9.8, black, '#bbb', 1);
  disc(0, 0, 7.7, metal(0,0), white);
  disc(0, 0, 4.1, black);
  ctx.restore();
  }
  if(layer===2){
  const arm = 'M63 -40L51 5Q50 10 45 13L28 25';
  line(arm, black, 10.5);
  line(arm, white, 5.3);
  line(arm, '#777', 3.2);
  ctx.translate(-.8, -.4);
  line(arm, white, 1.35);
  ctx.translate(28.8, 25.4);
  ctx.rotate(-.63);
  box(-12, -5.2, 17, 10.4, 1, black, black, 4);
  box(-12, -5.2, 17, 10.4, 1, '#323232', white, 1.3);
  box(-14.6, -3.1, 5.6, 6.2, .5, green);
  line('M-5 -2h6m-6 4h6M-1 5v5h6', white, 1.45);
  }
  ctx.restore();
};
