// The five-card fan in RocciaCards' hero. The artwork is drawn directly
// into the particle mask so a standalone copy needs no external images.
window.riCards = ctx => {
  ctx.save();
  ctx.lineJoin = 'round';
  const blue = '#43c6ff', red = '#ff425a', gold = '#ffcf74';
  const white = '#fff', black = '#090909';
  function paint(p, fill, stroke, weight = .7) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(p) }
    if (stroke) { ctx.lineWidth = weight; ctx.strokeStyle = stroke; ctx.stroke(p) }
  }
  function box(x, y, w, h, r, ...ink) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    paint(p, ...ink);
  }
  const shape = (d, ...ink) => paint(new Path2D(d), ...ink);
  const line = (d, color, weight) => shape(d, null, color, weight);
  function stripe(...colors) {
    const g = ctx.createLinearGradient(-24, 0, 24, 0);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    return g;
  }

  function illustration(i, ink) {
    ctx.save();
    ctx.translate(0, -9);
    const frame = new Path2D();
    frame.rect(-22.8, -16.3, 45.6, 32.6);
    ctx.clip(frame);
    // Radiating speed lines with irregular widths, like a comic-book panel.
    for (let j = 0; j < 56; j++) {
      ctx.rotate(Math.PI / 28);
      const r = 6 + (j * 17 % 11);
      shape('M' + r + ' 0L32 -1.6V.5Z', j % 4 ? (j % 3 ? '#666' : ink) : white);
    }
    if (i === 0) {
      // RocciaCards monogram and blade, with a dark keyline.
      ctx.scale(.155, .155);
      ctx.translate(-136, -127);
      const mark = 'M49 159L78 34H135Q178 34 172 72Q168 97 144 103Q156 108 155 125Q154 148 157 159H126Q124 151 125 130Q126 115 110 115H90L80 159Z' +
        'M96 90H120Q138 90 141 75Q143 60 128 60H103Z' +
        'M152 179L209 120L229 110L221 132L165 192L159 186L216 125L156 183Z' +
        'M139 173L144 171L155 190L172 200L170 205L151 195ZM143 192L149 199L134 216L127 209ZM124 210L135 220Q132 226 127 222L122 217Q119 214 124 210Z';
      shape(mark, null, black, 26);
      shape(mark, white);
    } else {
      ctx.translate(Math.sign(i) * 8, 0);
      const motifs = {
        '-2': 'M0 -15L4 -6L14 -9L8 0L15 7L4 6L0 15L-4 6L-14 9L-8 0L-15 -7L-4 -6Z',
        '-1': 'M1 -15L-11 3H-2L-7 15L12 -4H3L10 -15Z',
        '1': 'M0 -16L5 -4L13 0L5 4L0 16L-5 4L-13 0L-5 -4Z',
        '2': 'M-14 -7L-7 -13H7L14 -7L0 14ZM-7 -7L0 6L7 -7Z'
      };
      shape(motifs[i], white, black, 2.2);
    }
    ctx.restore();
  }

  function card(i) {
    const side = Math.abs(i);
    const scale = i ? 1 - .04 * side : 1.12;
    ctx.save();
    ctx.translate(i * 30.5, i ? side * 4.7 - 2 : -7);
    ctx.rotate(i * Math.PI / 22.5);
    ctx.scale(scale, scale);
    const ink = [red, blue, stripe(blue, blue, white, red, red), '#a3e6f8', '#e3e3e3'][i + 2];
    // Heavy black gutters separate overlapping silhouettes once sampled.
    box(-27.3, -38, 54.6, 76, 2.8, black, '#000', 4);
    box(-27.3, -38, 54.6, 76, 2.8, null, i ? '#ccc' : white, 1);
    box(-24.4, -34.5, 48.8, 67, 1.6, '#222', ink, 1.2);
    illustration(i, ink);
    const band = i ? ink : gold;
    for (const y of [-34.6, 7.7]) {
      box(-24.5, y, 49, 7.5, 2.2, band, '#111', .8);
      box(-22.5, y + 2.35, y < 0 ? 25 : 31, 2.8, .5, black);
      for (let j = 0; j < (y < 0 ? 3 : 1); j++)
        box(17.7 - j * 5.3, y + 1.45, 4.6, 4.6, 2.3, black, white, .4);
    }
    // A rules box, a foil stamp and tiny printer's marks.
    box(-23, 15.6, 46, 16, .6, '#333');
    for (const [j, w] of [15, 41, 37, 22].entries()) {
      const y = 17 + j * 3.25;
      box(-21, y, w, 1.35, .3, j ? '#ccc' : white);
    }
    box(11.5, 27, 12, 5.6, 1.3, band, black);
    line('M15 30h1.7m2 0h1.7', black, 1.8);
    line('M-23 35h8m1 0h3m12 0h2m1 0h10m1 0h7', '#aaa', .65);
    ctx.restore();
  }
  // Two flowing ribbons pass behind the fan and catch the lower edges.
  ctx.save();
  ctx.rotate(-.30);
  const cyanSilk = stripe('#088ccc', blue, '#82e1ff', blue, '#0774e6');
  const redSilk = stripe('#cf1743', red, '#ff7981', red, '#b40933');
  shape('M-97 0C-97 -52 55 -72 91 -26C47 -62 -90 -38 -92 0Z', redSilk);
  line('M-96 -8C-78 -57 54 -73 90 -28', red, 1.15);
  shape('M97 0C97 -26 62 -51 34 -50C72 -42 93 -14 91 0Z', cyanSilk);
  ctx.restore();
  [-2, 2, -1, 1, 0].forEach(card);
  ctx.save();
  ctx.rotate(-.30);
  shape('M-97 0C-95 40 -16 58 46 41C-21 54 -91 32 -92 0Z', redSilk);
  shape('M97 0C97 39 15 68 -68 41C9 58 86 31 91 0Z', cyanSilk);
  line('M96 13C78 56 -17 64 -69 43', blue, 1);
  ctx.restore();
  ctx.restore();
};
