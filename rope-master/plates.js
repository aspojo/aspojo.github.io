(function () {
  'use strict';

  const columnCount = 5;
  const rowCount = 4;
  const xOf = hole => hole % columnCount;
  const yOf = hole => Math.floor(hole / columnCount);

  function strip(id, [start, end, holes = [start, end]]) {
    const dx = xOf(end) - xOf(start);
    const dy = yOf(end) - yOf(start);
    const cover = [];
    for (let hole = 0; hole < columnCount * rowCount; hole++) {
      const x = xOf(hole) - xOf(start);
      const y = yOf(hole) - yOf(start);
      const along = x * dx + y * dy;
      if (x * dy === y * dx && along >= 0 && along <= dx * dx + dy * dy) cover.push(hole);
    }
    return { id, start, end, holes, cover };
  }

  function level(title, difficulty, stock, pins, parking) {
    const plates = stock.map((spec, id) => strip(id, spec));
    const sockets = [...new Set([...plates.flatMap(plate => plate.cover), ...parking])].sort((a, b) => a - b);
    return { title, difficulty, board: { plates, pins, sockets } };
  }

  const levels = [
    level('三片搭扣', '入门', [[5, 7], [7, 9], [7, 17]], [5, 7, 9, 17], [3, 16]),
    level('方框锁扣', '入门', [[1, 3], [3, 18], [16, 18], [1, 16]], [1, 3, 16, 18], [5, 14]),
    level('双翼支架', '进阶', [[2, 14], [10, 2], [10, 14, [10, 12, 14]], [2, 12], [10, 17], [17, 14]],
      [2, 10, 12, 14, 17], [0, 4]),
    level('交错栅格', '进阶', [[0, 15, [0, 10, 15]], [2, 17, [2, 12, 17]], [4, 19, [4, 14, 19]],
      [0, 4, [0, 2, 4]], [10, 14, [10, 12, 14]], [15, 19, [15, 17, 19]]],
      [0, 2, 4, 10, 14, 15, 17, 19], [6, 8]),
    level('折角桁架', '挑战', [[0, 3], [3, 18, [3, 13, 18]], [0, 15, [0, 5, 15]], [15, 18],
      [5, 13], [0, 12, [0, 6, 12]], [6, 18, [6, 12, 18]], [12, 14, [12, 13, 14]]],
      [0, 3, 5, 6, 12, 13, 15, 18], [4, 19]),
    level('最后的铆接', '挑战', [[0, 15, [0, 5, 10, 15]], [4, 19, [4, 14, 19]], [0, 4, [0, 2, 4]],
      [15, 19, [15, 17, 18, 19]], [2, 10], [2, 14], [5, 17], [9, 17], [10, 14]],
      [0, 2, 4, 5, 10, 14, 15, 17, 19], [7, 18])
  ];

  function solved(board) {
    return board.plates.length === 0;
  }

  function exposed(board, hole) {
    return board.plates.every(plate => !plate.cover.includes(hole) || plate.holes.includes(hole));
  }

  function canMove(board, pin, to) {
    return Number.isInteger(pin) && pin >= 0 && pin < board.pins.length && board.sockets.includes(to) &&
      !board.pins.includes(to) && exposed(board, to);
  }

  function move(board, pin, to) {
    if (!canMove(board, pin, to)) return board;
    const pins = board.pins.slice();
    pins[pin] = to;
    const plates = board.plates.filter(plate => plate.holes.some(hole => pins.includes(hole)));
    return { ...board, pins, plates };
  }

  // Once a socket is clear of every strip, it stays clear. All such parking spaces
  // play the same role, which keeps the shortest-path search small.
  function choices(board) {
    const supports = new Set(board.plates.flatMap(plate => plate.holes));
    const empty = board.sockets.filter(hole => !board.pins.includes(hole) && exposed(board, hole));
    const parking = empty.find(hole => !supports.has(hole));
    const openings = empty.filter(hole => supports.has(hole));
    const moves = [];
    const parkedPin = board.pins.findIndex(hole => !supports.has(hole));
    board.pins.forEach((hole, pin) => {
      if (supports.has(hole)) {
        if (parking !== undefined) moves.push({ pin, to: parking });
      } else if (pin !== parkedPin) return;
      openings.forEach(to => moves.push({ pin, to }));
    });
    return moves;
  }

  function stateKey(board) {
    let plateMask = 0, pinMask = 0;
    for (const plate of board.plates) {
      plateMask |= 1 << plate.id;
      for (const hole of plate.holes) if (board.pins.includes(hole)) pinMask |= 1 << hole;
    }
    return plateMask + '/' + pinMask;
  }

  function hint(board) {
    if (solved(board)) return null;
    const attachedCount = state => state.pins.filter(hole => state.plates.some(p => p.holes.includes(hole))).length;
    // Every attached screw must move at least once. Start with that lower bound
    // and allow extra moves only if the arrangement requires temporary parking.
    let budget = attachedCount(board);
    while (true) {
      let cutOff = false;
      const seen = new Map();
      function search(current, remaining, first) {
        if (solved(current)) return first;
        const key = stateKey(current);
        if (seen.has(key) && seen.get(key) >= remaining) return null;
        seen.set(key, remaining);
        if (attachedCount(current) > remaining) {
          cutOff = true;
          return null;
        }
        for (const action of choices(current)) {
          const next = move(current, action.pin, action.to);
          const result = search(next, remaining - 1, first || action);
          if (result) return result;
        }
        return null;
      }
      const result = search(board, budget, null);
      if (result || !cutOff) return result;
      budget++;
    }
  }

  window.PlatePuzzles = { levels, solved, hint, canMove, move };

  const tau = Math.PI * 2;
  const metals = [
    ['#ffe3a5', '#d9aa62', '#80532d'],
    ['#e0eae3', '#a1b6ae', '#566d67'],
    ['#ffd1af', '#c98d69', '#7d5140'],
    ['#c9ebe1', '#7ba99b', '#3f6c60']
  ];

  function circle(ctx, x, y, radius, fill) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, tau);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function outline(ctx, point, radius, color, width) {
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius, 0, tau);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  class PlateBoard {
    constructor(canvas, hooks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.hooks = hooks;
      this.state = { board: null, selected: null, hint: null };
      this.pointer = null;
      this.focusSocket = null;
      this.falls = [];
      this.frame = 0;
      this.events = new AbortController();
      this.priorLabel = canvas.getAttribute('aria-label');
      canvas.setAttribute('aria-label', '解螺孔棋盘。方向键移动，回车选择螺丝或空孔，Esc 取消。');
      if (!canvas.hasAttribute('tabindex')) canvas.tabIndex = 0;
      canvas.style.touchAction = 'none';
      const handlers = {
        pointerdown: this.down, pointermove: this.pointerMove, pointerup: this.up,
        pointercancel: this.cancel, lostpointercapture: this.cancel, keydown: this.key,
        focus: () => { this.focusSocket = this.state.board?.pins[0] ?? 0; this.invalidate(); },
        blur: () => { this.focusSocket = null; this.invalidate(); }
      };
      for (const [name, handler] of Object.entries(handlers)) {
        canvas.addEventListener(name, handler.bind(this), { signal: this.events.signal });
      }
      this.observer = new ResizeObserver(() => this.resize());
      this.observer.observe(canvas);
      this.resize();
    }

    destroy() {
      this.events.abort();
      this.observer.disconnect();
      cancelAnimationFrame(this.frame);
      this.canvas.style.cursor = '';
      if (this.priorLabel === null) this.canvas.removeAttribute('aria-label');
      else this.canvas.setAttribute('aria-label', this.priorLabel);
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      this.w = rect.width;
      this.h = rect.height;
      this.unit = Math.min(this.w / 700, this.h / 385);
      this.dpr = Math.min(window.devicePixelRatio || 1, 3);
      this.canvas.width = Math.round(this.w * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      this.invalidate();
    }

    setState(state) {
      const prev = this.state.board;
      if (prev && state.board && prev.sockets === state.board.sockets && prev.plates.length > state.board.plates.length) {
        const lost = prev.plates.filter(p => !state.board.plates.some(q => q.id === p.id));
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          this.falls.push(...lost.map(plate => ({ plate, start: performance.now() })));
        }
      } else if (prev && state.board && (prev.sockets !== state.board.sockets || prev.plates.length < state.board.plates.length)) {
        this.falls = [];
      }
      this.state = state;
      this.invalidate();
    }

    invalidate() {
      if (!this.frame) this.frame = requestAnimationFrame(time => {
        this.frame = 0;
        this.paint(time);
      });
    }

    point(hole) {
      return { x: (0.13 + xOf(hole) * 0.185) * this.w, y: (0.17 + yOf(hole) * 0.225) * this.h };
    }

    local(e) {
      const rect = this.canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    nearest(point) {
      let best = null;
      let radius = Math.min(Math.max(21, this.unit * 27), this.w * 0.09, this.h * 0.11);
      for (const hole of this.state.board?.sockets || []) {
        const p = this.point(hole);
        const distance = Math.hypot(point.x - p.x, point.y - p.y);
        if (distance < radius) { best = hole; radius = distance; }
      }
      return best;
    }

    down(e) {
      if (!e.isPrimary || e.button !== 0 || this.pointer || !this.state.board) return;
      e.preventDefault();
      const at = this.local(e), hole = this.nearest(at);
      const pin = this.state.board.pins.indexOf(hole);
      this.canvas.focus({ preventScroll: true });
      this.focusSocket = null;
      if (hole === null) { this.hooks.cancel(); this.invalidate(); return; }
      this.pointer = { id: e.pointerId, hole, pin, start: at, at, dragged: false, selectedBefore: this.state.selected };
      this.canvas.setPointerCapture(e.pointerId);
      if (pin >= 0 && pin !== this.state.selected) this.hooks.select(pin);
      this.invalidate();
    }

    pointerMove(e) {
      if (!this.state.board || (this.pointer && this.pointer.id !== e.pointerId)) return;
      const at = this.local(e);
      if (this.pointer) {
        this.pointer.at = at;
        if (Math.hypot(at.x - this.pointer.start.x, at.y - this.pointer.start.y) > 4) this.pointer.dragged = true;
        this.invalidate();
      }
      const near = this.nearest(at);
      this.canvas.style.cursor = this.pointer?.dragged ? 'grabbing' : this.state.board.pins.includes(near) ? 'grab' :
        canMove(this.state.board, this.state.selected, near) ? 'pointer' : 'default';
    }

    up(e) {
      const pointer = this.pointer;
      if (!pointer || pointer.id !== e.pointerId) return;
      const target = this.nearest(this.local(e));
      this.pointer = null;
      if (this.canvas.hasPointerCapture(e.pointerId)) this.canvas.releasePointerCapture(e.pointerId);
      if (pointer.pin >= 0 && pointer.dragged) {
        if (target !== null && target !== pointer.hole) this.hooks.drop(pointer.pin, target);
        else this.hooks.cancel();
      } else if (pointer.pin < 0 && target === pointer.hole && this.state.selected != null) {
        this.hooks.drop(this.state.selected, target);
      } else if (pointer.pin >= 0 && pointer.selectedBefore === pointer.pin) this.hooks.cancel();
      this.invalidate();
    }

    cancel(e) {
      if (this.pointer?.id !== e.pointerId) return;
      this.pointer = null;
      this.hooks.cancel();
      this.invalidate();
    }

    key(e) {
      if (!this.state.board || this.pointer || e.altKey || e.metaKey || e.ctrlKey) return;
      const hole = this.focusSocket ?? this.state.board.pins[0];
      switch (e.key) {
        case 'ArrowLeft': this.focusSocket = xOf(hole) > 0 ? hole - 1 : hole; break;
        case 'ArrowRight': this.focusSocket = xOf(hole) < 4 ? hole + 1 : hole; break;
        case 'ArrowUp': this.focusSocket = yOf(hole) > 0 ? hole - 5 : hole; break;
        case 'ArrowDown': this.focusSocket = yOf(hole) < 3 ? hole + 5 : hole; break;
        case 'Escape': this.hooks.cancel(); break;
        case 'Enter':
        case ' ': {
          this.focusSocket = hole;
          const pin = this.state.board.pins.indexOf(hole);
          if (pin >= 0 && pin === this.state.selected) this.hooks.cancel();
          else if (pin >= 0) this.hooks.select(pin);
          else if (this.state.selected != null) this.hooks.drop(this.state.selected, hole);
          break;
        }
        default: return;
      }
      e.preventDefault();
      this.invalidate();
    }

    surface() {
      const ctx = this.ctx, u = this.unit;
      const light = ctx.createRadialGradient(this.w * 0.3, this.h * 0.1, 0, this.w * 0.45, this.h * 0.34, this.w * 0.8);
      light.addColorStop(0, '#345850'); light.addColorStop(0.65, '#294b45'); light.addColorStop(1, '#1f3d38');
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, this.w, this.h);
      const pitch = 13 * u;
      for (let y = (this.h / 2) % pitch; y < this.h; y += pitch) {
        for (let x = (this.w / 2) % pitch; x < this.w; x += pitch) {
          circle(ctx, x, y + u, 0.9 * u, '#48655b');
          circle(ctx, x, y, 0.9 * u, '#26463f');
        }
      }
    }

    socket(p) {
      const ctx = this.ctx, u = this.unit;
      circle(ctx, p.x, p.y + 1.5 * u, 12 * u, '#829a85');
      circle(ctx, p.x, p.y, 12 * u, '#152e28');
      outline(ctx, p, 9 * u, '#58726a', 1.2 * u);
      outline(ctx, p, 6 * u, '#314b41', 1.2 * u);
    }

    bar(plate) {
      const ctx = this.ctx, u = this.unit;
      const a = this.point(plate.start), b = this.point(plate.end);
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      const r = 20 * u, cut = 11 * u;
      const palette = metals[plate.id % metals.length];
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x));
      const shape = new Path2D();
      shape.roundRect(-r, -r, length + 2 * r, r * 2, r);
      const rim = new Path2D(shape);
      const apertures = plate.holes.map(hole => {
        const at = this.point(hole);
        return Math.hypot(at.x - a.x, at.y - a.y);
      });
      apertures.forEach(x => { shape.moveTo(x + cut, 0); shape.arc(x, 0, cut, 0, tau); });
      const shine = ctx.createLinearGradient(0, -r, 0, r);
      shine.addColorStop(0, palette[0]); shine.addColorStop(0.17, palette[1]);
      shine.addColorStop(0.48, palette[0]); shine.addColorStop(0.82, palette[1]); shine.addColorStop(1, palette[2]);
      ctx.fillStyle = shine;
      ctx.shadowOffsetY = 3 * u;
      ctx.shadowBlur = 4 * u;
      ctx.shadowColor = '#0e201ac9';
      ctx.fill(shape, 'evenodd');
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 1.6 * u;
      ctx.strokeStyle = palette[2]; ctx.stroke(rim);
      // Fine parallel machining marks, clipped to the solid part of the strip.
      ctx.clip(shape, 'evenodd');
      ctx.fillStyle = '#ffffff19';
      for (let y = -r + 3 * u; y < r; y += 3.4 * u) ctx.fillRect(-r, y, length + 2 * r, 0.5 * u);
      for (const x of apertures) outline(ctx, { x, y: 0 }, cut + 0.5 * u, palette[2], 2.2 * u);
      ctx.restore();
    }

    screw(p, index, lifted) {
      const ctx = this.ctx, u = this.unit, r = 16 * u;
      const gradient = ctx.createLinearGradient(p.x - r, p.y - r, p.x + r, p.y + r);
      gradient.addColorStop(0, '#fbebbe'); gradient.addColorStop(0.27, '#f6e2ac');
      gradient.addColorStop(0.66, '#b6a071'); gradient.addColorStop(1, '#766044');
      circle(ctx, p.x + (lifted ? 3 : 1) * u, p.y + (lifted ? 8 : 3) * u, r + 2 * u, '#162920c4');
      circle(ctx, p.x, p.y, r, '#514b37');
      circle(ctx, p.x, p.y - 0.8 * u, r - u, gradient);
      outline(ctx, p, r - 3.2 * u, '#fff5d67d', u);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(-0.67 + (index % 4) * 0.37);
      for (let i = 0; i < 2; i++) {
        ctx.fillStyle = '#f7dfad'; ctx.fillRect(-8.7 * u, -1.3 * u, 17.4 * u, 4.5 * u);
        ctx.fillStyle = '#4c4432'; ctx.fillRect(-8.7 * u, -2 * u, 17.4 * u, 3.9 * u);
        ctx.rotate(Math.PI / 2);
      }
      ctx.restore();
    }

    paint(time) {
      if (!this.w || !this.h) return;
      const ctx = this.ctx, u = this.unit, { board, selected, hint } = this.state;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.surface();
      if (!board) return;
      board.sockets.forEach(hole => this.socket(this.point(hole)));
      board.plates.forEach(plate => this.bar(plate));
      this.falls = this.falls.filter(fall => time - fall.start < 360);
      for (const fall of this.falls) {
        const progress = Math.max(0, (time - fall.start) / 360);
        ctx.save();
        ctx.translate(0, progress * progress * this.h);
        ctx.globalAlpha = 1 - progress;
        this.bar(fall.plate);
        ctx.restore();
      }
      if (this.falls.length) this.invalidate();
      if (selected != null) {
        ctx.setLineDash([3 * u, 3 * u]);
        for (const hole of board.sockets) {
          if (canMove(board, selected, hole)) outline(ctx, this.point(hole), 16 * u, '#c0e6bb', u * 1.8);
        }
        ctx.setLineDash([]);
      }
      if (hint && board.pins[hint.pin] != null) {
        const a = this.point(board.pins[hint.pin]), b = this.point(hint.to);
        ctx.setLineDash([6 * u, 6 * u]); ctx.strokeStyle = '#ffe4a8'; ctx.lineWidth = 2.5 * u;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
        outline(ctx, b, 19 * u, '#ffd486', 3 * u);
      }
      const active = this.pointer?.dragged ? this.pointer.pin : -1;
      board.pins.forEach((hole, index) => {
        if (index === active) return;
        const p = this.point(hole);
        this.screw(p, index, false);
        if (index === selected || index === hint?.pin) outline(ctx, p, 20 * u, '#ffe4a8', 2.5 * u);
      });
      if (active >= 0) this.screw(this.pointer.at, active, true);
      if (this.focusSocket != null) {
        ctx.setLineDash([3 * u, 3 * u]);
        outline(ctx, this.point(this.focusSocket), 24 * u, '#fff8d8', 1.7 * u);
        ctx.setLineDash([]);
      }
    }
  }

  window.PlateBoard = PlateBoard;
})();
