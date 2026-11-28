(() => {
  'use strict';

  const paths = {
    rope: 'M3 16c4 0 2-10 7-10 6 0 5 12 1 12-5 0-4-9 1-9 4 0 4 6 9 6',
    bolt: 'M8 3h8l5 7-4 8H7l-4-8z M15 7l-6 7',
    volume: 'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
    mute: 'M3 9h4l5-4v14l-5-4H3z M16 9l6 6 M22 9l-6 6',
    help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3 M12 17v.2',
    flag: 'M5 21V3 M5 4q4-3 8 0t7 0v10q-4 3-8 0t-7 0',
    grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    bars: 'M4 19v-4h3v4z M10.5 19v-8h3v8z M17 19V6h3v13z',
    cross: 'M2 6h3c4 0 5 12 10 12h6 M18 15l3 3-3 3 M2 18h3q3 0 5-5 M13 8q1-2 4-2h4 M18 3l3 3-3 3',
    steps: 'M7 3c3-1 5 3 4 6l-1 3-4-1C4 9 4 4 7 3z M5 14l4 1c0 4-4 4-4-1z M17 8c2 0 4 3 3 6l-1 3-4-1c-1-3 0-7 2-8z M15 19l3 1c0 3-3 3-3-1z',
    tools: 'M14 7a5 5 0 0 1 6-5l-3 4 2 2 4-3a6 6 0 0 1-7 7l-8 9a2 2 0 0 1-3-3l9-8z',
    bulb: 'M8 14a7 7 0 1 1 8 0c-1.4 1-1.5 2-1.5 3h-5c0-1 0-2-1.5-3z M9.5 20h5 M11 22h2',
    arrow: 'M4 12h15 M14 6l6 6-6 6',
    undo: 'M9 4L3 10l6 6 M4 10h9a7 7 0 0 1 0 14',
    restart: 'M3 10a9 9 0 1 1 2 8 M3 4v6h6',
    hand: 'M9 12V5a1.7 1.7 0 0 1 3.4 0v5-2a1.5 1.5 0 0 1 3 0v3-1a1.5 1.5 0 0 1 3 0v2a1.5 1.5 0 0 1 3 0v3c0 4-2 7-6 7h-1c-3 0-4-1-6-3l-4-5c-1-2 1-3 2-2l2.6 2z M4 5l1 1 M7 1l.3 2',
    'check-circle': 'M21 12a9 9 0 1 1-3-7 M8 11l4 4 9-10',
    close: 'M6 6l12 12 M18 6L6 18',
    plates: 'M2 8l10-5 10 5-10 5z M2 12l10 5 10-5 M2 16l10 5 10-5',
    next: 'M5 12h14 M13 5l7 7-7 7'
  };

  function icon(holder, name = holder.dataset.icon) {
    holder.dataset.icon = name;
    holder.setAttribute('aria-hidden', 'true');
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 72;
    const ctx = canvas.getContext('2d');
    ctx.scale(3, 3);
    ctx.strokeStyle = getComputedStyle(holder).color;
    ctx.lineWidth = 1.8;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.stroke(new Path2D(paths[name]));
    holder.replaceChildren(canvas);
  }

  function drawBrand() {
    const ctx = document.getElementById('brand-art').getContext('2d');
    ctx.scale(2, 2);
    const knot = new Path2D('M7 25l9-14c4-6 12-1 8 5l-6.5 10c-3.5 5.7-10.8 1.1-7.3-4.4l6.5-10 M14 30l8-13c4-6 12-1 8 5l-5 8c-4 6-12 1.5-8.5-4l6-9 M26 28l8-12');
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = '#fff7dc';
    ctx.lineWidth = 2.2;
    ctx.stroke(knot);
  }

  // Sample the illustrated cord by distance so the yarn twists follow every bend.
  function cordIllustration() {
    const canvas = document.getElementById('hero-art');
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    ctx.lineWidth = .65;
    for (let x = 60; x <= 255; x += 8) {
      for (let y = 12; y <= 93; y += 8) {
        ctx.fillStyle = 'rgba(79,102,84,.17)';
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.strokeStyle = '#84947c88';
    for (const [x, y] of [[44, 22], [250, 85]]) {
      ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y);
      ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 4); ctx.stroke();
    }
    const curves = [
      [13,73, 37,61, 57,89, 77,73], [77,73, 98,59, 99,23, 123,22],
      [123,22, 149,19, 143,55, 161,71], [161,71, 188,99, 221,72, 195,52],
      [195,52, 180,40, 154,34, 138,36], [138,36, 105,37, 114,61, 138,68],
      [138,68, 157,75, 181,64, 194,45], [194,45, 215,15, 231,20, 256,27],
      [256,27, 270,32, 279,29, 289,24]
    ];
    const pts = [];
    let distance = 0;
    for (const c of curves) {
      for (let i = 0; i <= 60; i++) {
        if (i === 0 && pts.length) continue;
        const t = i / 60, a = 1 - t;
        const x = a*a*a*c[0] + 3*a*a*t*c[2] + 3*a*t*t*c[4] + t*t*t*c[6];
        const y = a*a*a*c[1] + 3*a*a*t*c[3] + 3*a*t*t*c[5] + t*t*t*c[7];
        if (pts.length) distance += Math.hypot(x - pts[pts.length-1].x, y - pts[pts.length-1].y);
        pts.push({x,y,distance});
      }
    }
    function paint(from, to) {
      const segment = pts.slice(from, to);
      const line = new Path2D();
      line.moveTo(segment[0].x, segment[0].y);
      segment.slice(1).forEach(p => line.lineTo(p.x,p.y));
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const [w, color] of [[9,'#774630'],[7.1,'#dc8556'],[4.3,'#efac73']]) {
        ctx.lineWidth = w; ctx.strokeStyle = color; ctx.stroke(line);
      }
      let previous = -1;
      for (let i = 1; i < segment.length; i++) {
        const p = segment[i], before = segment[i-1];
        const mark = Math.floor(p.distance / 3.9);
        if (mark === previous) continue;
        previous = mark;
        const a = Math.atan2(p.y-before.y,p.x-before.x);
        ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(a); ctx.lineWidth = .95; ctx.strokeStyle = '#975635';
        ctx.beginPath(); ctx.moveTo(-1.4,3.2); ctx.quadraticCurveTo(-.8,.4,1.8,-3.0); ctx.stroke();
        ctx.restore();
      }
    }
    paint(0, pts.length);
    paint(256, 288);
    paint(392, 425);
    for (const [point, rotation] of [[pts[0],-.39], [pts[pts.length-1],-.45]]) {
      ctx.save(); ctx.translate(point.x,point.y); ctx.rotate(rotation); ctx.fillStyle = '#3b5a4e'; ctx.fillRect(-3,-4.8,7,9.6);
      ctx.fillStyle = '#b1bd93'; ctx.fillRect(-1,-4.4,1,8.8); ctx.fillRect(1,-4.4,.8,8.8); ctx.restore();
    }
  }

  document.querySelectorAll('[data-icon]').forEach(holder => icon(holder));
  drawBrand();
  cordIllustration();
  window.RopeArt = {icon};
})();
