(() => {
  "use strict";

  const COLORS = {
    coral: [249, 115, 83],
    gold: [255, 195, 69],
    aqua: [102, 212, 179],
    lavender: [190, 155, 232],
    sky: [116, 184, 242],
    rose: [241, 148, 183],
    lime: [187, 220, 112]
  };
  const ROWS = [0.17, 0.395, 0.62, 0.845];
  const TAU = Math.PI * 2;
  const textureCache = new Map();

  function tint(rgb, amount) {
    return "rgb(" + rgb.map(v => Math.round(amount > 0
      ? v + (255 - v) * amount : v * (1 + amount))).join(",") + ")";
  }

  function disc(ctx, x, y, radius, fill) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function ring(ctx, x, y, radius, color, weight) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  // A cylindrical three-ply cord. A smaller helical pattern inside each ply
  // supplies the fine individual threads. The tile repeats along its length.
  function cordTexture(color) {
    if (textureCache.has(color)) return textureCache.get(color);
    const rgb = COLORS[color] || COLORS.coral;
    const tile = document.createElement("canvas");
    tile.width = 256;
    tile.height = 68;
    const ctx = tile.getContext("2d");
    const image = ctx.createImageData(tile.width, tile.height);
    for (let y = 0; y < tile.height; y++) {
      const side = (y - 33.5) / 32;
      const angle = Math.asin(Math.max(-1, Math.min(1, side)));
      for (let x = 0; x < tile.width; x++) {
        const phase = TAU * x / 64 + 2.8 * angle;
        const twist = (1 + Math.cos(phase)) / 2;
        const edge = 0.947 + 0.052 * Math.cos(phase);
        const alpha = Math.max(0, Math.min(1, (edge - Math.abs(side)) * 22));
        if (!alpha) continue;
        const fibers = Math.sin(phase * 5 + 0.65 * Math.sin(angle * 6));
        const tooth = Math.sin(x * 17.23 + y * 41.73) * 0.017;
        const light = 0.41 + 0.31 * Math.cos(angle + 0.35) + 0.29 * Math.sqrt(twist)
          + 0.085 * Math.sin(phase) + 0.055 * fibers + tooth;
        const glint = Math.max(0, Math.cos(angle + 0.45)) * Math.pow(twist, 2) * 0.23;
        const i = (y * tile.width + x) * 4;
        for (let k = 0; k < 3; k++) {
          image.data[i + k] = rgb[k] * light + (255 - rgb[k]) * glint;
        }
        image.data[i + 3] = alpha * 255;
      }
    }
    ctx.putImageData(image, 0, 0);
    textureCache.set(color, tile);
    return tile;
  }

  function makeSurface(width, height, unit, dpr) {
    const surface = document.createElement("canvas");
    surface.width = Math.round(width * dpr);
    surface.height = Math.round(height * dpr);
    const ctx = surface.getContext("2d");
    ctx.scale(dpr, dpr);
    const light = ctx.createRadialGradient(width * 0.32, height * 0.1, 0,
      width * 0.45, height * 0.34, width * 0.81);
    light.addColorStop(0, "#345850");
    light.addColorStop(0.62, "#294b45");
    light.addColorStop(1, "#1f3d38");
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, width, height);

    const grain = document.createElement("canvas");
    grain.width = grain.height = 96;
    const noise = grain.getContext("2d");
    const pixel = noise.createImageData(96, 96);
    let seed = 137;
    for (let i = 0; i < pixel.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const shade = seed & 128 ? 255 : 0;
      pixel.data[i] = pixel.data[i + 1] = pixel.data[i + 2] = shade;
      pixel.data[i + 3] = 2 + ((seed >>> 20) & 9);
    }
    noise.putImageData(pixel, 0, 0);
    ctx.fillStyle = ctx.createPattern(grain, "repeat");
    ctx.fillRect(0, 0, width, height);

    const pitch = 13 * unit;
    for (let y = (height / 2) % pitch; y < height; y += pitch) {
      for (let x = (width / 2) % pitch; x < width; x += pitch) {
        disc(ctx, x, y + 0.6 * unit, 0.85 * unit, "rgba(209,233,206,.15)");
        disc(ctx, x, y, 0.78 * unit, "rgba(5,29,23,.52)");
      }
    }
    return surface;
  }

  class RopeBoard {
    constructor(canvas, hooks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.hooks = hooks;
      this.state = { ropes: [], selected: null, hint: null };
      this.pointer = null;
      this.hover = null;
      this.keySocket = null;
      this.frame = 0;
      this.listeners = new AbortController();
      const handlers = {
        pointerdown: this.down, pointermove: this.move, pointerup: this.up,
        pointercancel: this.cancelPointer, lostpointercapture: this.cancelPointer,
        pointerleave: this.leave, keydown: this.key, blur: this.blur, focus: this.focus
      };
      for (const [type, handler] of Object.entries(handlers)) {
        canvas.addEventListener(type, handler.bind(this), { signal: this.listeners.signal });
      }
      canvas.style.touchAction = "none";
      if (!canvas.hasAttribute("tabindex")) canvas.tabIndex = 0;
      if (!canvas.hasAttribute("aria-label")) {
        canvas.setAttribute("aria-label", "解绳棋盘。方向键移动焦点，回车选择绳扣或落孔，Esc 取消。");
      }
      this.sizeObserver = new ResizeObserver(() => this.resize());
      this.sizeObserver.observe(canvas);
      this.resize();
    }

    destroy() {
      this.listeners.abort();
      this.sizeObserver.disconnect();
      cancelAnimationFrame(this.frame);
    }

    setState(state) {
      this.state = state;
      this.redraw();
    }

    resize() {
      const bounds = this.canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      if (bounds.width === this.w && bounds.height === this.h && this.dpr === dpr) return;
      this.w = bounds.width;
      this.h = bounds.height;
      this.dpr = dpr;
      this.unit = Math.min(this.w / 405, Math.max(0.64, Math.min(this.w / 700, this.h / 385)));
      this.canvas.width = Math.round(this.w * dpr);
      this.canvas.height = Math.round(this.h * dpr);
      this.surface = makeSurface(this.w, this.h, this.unit, dpr);
      this.redraw();
    }

    redraw() {
      if (!this.frame) {
        this.frame = requestAnimationFrame(() => {
          this.frame = 0;
          if (this.surface) this.paint();
        });
      }
    }

    point(socket) {
      return { x: (0.13 + (socket % 5) * 0.185) * this.w, y: ROWS[Math.floor(socket / 5)] * this.h };
    }

    location(e) {
      const rect = this.canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    near(p) {
      let nearest = null;
      let distance = Math.min(Math.max(21, 27 * this.unit), this.w * 0.09, this.h * 0.11);
      for (let i = 10; i < 20; i++) {
        const hole = this.point(i);
        const d = Math.hypot(p.x - hole.x, p.y - hole.y);
        if (d < distance) {
          nearest = i;
          distance = d;
        }
      }
      return nearest;
    }

    pinAt(socket) {
      const i = this.state.ropes.findIndex(rope => rope.ends[1] === socket);
      return i < 0 ? null : i * 2 + 1;
    }

    down(e) {
      if (!e.isPrimary || e.button !== 0 || this.pointer) return;
      const start = this.location(e);
      const socket = this.near(start);
      const pin = this.pinAt(socket);
      this.keySocket = null;
      this.canvas.focus({ preventScroll: true });
      this.keySocket = null;
      if (pin == null && (socket == null || this.state.selected == null)) {
        this.hooks.cancel();
        this.redraw();
        return;
      }
      e.preventDefault();
      this.pointer = { id: e.pointerId, start, at: start, pin, socket, dragging: false,
        wasSelected: pin != null && pin === this.state.selected };
      if (pin != null && !this.pointer.wasSelected) this.hooks.select(pin);
      this.canvas.setPointerCapture(e.pointerId);
      this.redraw();
    }

    move(e) {
      const p = this.location(e);
      if (this.pointer && this.pointer.id !== e.pointerId) return;
      this.hover = this.near(p);
      if (this.pointer) {
        this.pointer.at = p;
        if (this.pointer.pin != null && Math.hypot(p.x - this.pointer.start.x, p.y - this.pointer.start.y) > 4) {
          this.pointer.dragging = true;
        }
      }
      this.canvas.style.cursor = this.pointer?.dragging ? "grabbing"
        : this.pinAt(this.hover) != null ? "grab" : this.hover != null && this.state.selected != null ? "pointer" : "default";
      this.redraw();
    }

    up(e) {
      const press = this.pointer;
      if (!press || press.id !== e.pointerId) return;
      this.pointer = null;
      if (this.canvas.hasPointerCapture(e.pointerId)) this.canvas.releasePointerCapture(e.pointerId);
      const to = this.near(this.location(e));
      if (press.dragging && to != null && to !== press.socket) {
        this.hooks.drop(press.pin, to);
      } else if (press.pin == null && press.socket === to && this.state.selected != null) {
        this.hooks.drop(this.state.selected, to);
      } else if (press.dragging || press.wasSelected) {
        this.hooks.cancel();
      }
      this.canvas.style.cursor = this.pinAt(to) != null ? "grab" : "default";
      if (e.pointerType !== "mouse") this.hover = null;
      this.redraw();
    }

    cancelPointer(e) {
      if (this.pointer?.id !== e.pointerId) return;
      this.pointer = null;
      this.hover = null;
      this.hooks.cancel();
      this.redraw();
    }

    leave() {
      this.hover = null;
      this.redraw();
    }

    focus() {
      if (!this.pointer) this.keySocket = this.state.ropes[0]?.ends[1] ?? 15;
      this.redraw();
    }

    blur() {
      this.keySocket = null;
      this.redraw();
    }

    key(e) {
      if (e.altKey || e.ctrlKey || e.metaKey || this.pointer) return;
      const current = this.keySocket ?? this.state.ropes[0]?.ends[1] ?? 15;
      switch (e.key) {
        case "ArrowLeft": this.keySocket = current % 5 ? current - 1 : current; break;
        case "ArrowRight": this.keySocket = current % 5 === 4 ? current : current + 1; break;
        case "ArrowUp": this.keySocket = 10 + current % 5; break;
        case "ArrowDown": this.keySocket = 15 + current % 5; break;
        case "Escape": this.hooks.cancel(); break;
        case "Enter":
        case " ": {
          this.keySocket = current;
          const pin = this.pinAt(current);
          if (pin != null && pin === this.state.selected) this.hooks.cancel();
          else if (pin != null) this.hooks.select(pin);
          else if (this.state.selected != null) this.hooks.drop(this.state.selected, current);
          break;
        }
        default: return;
      }
      e.preventDefault();
      this.hover = null;
      this.redraw();
    }

    socket(p, target) {
      const ctx = this.ctx;
      const u = this.unit;
      const edge = ctx.createLinearGradient(0, p.y - 12*u, 0, p.y + 12*u);
      edge.addColorStop(0, "#193630");
      edge.addColorStop(0.48, "#426257");
      edge.addColorStop(1, "#779082");
      disc(ctx, p.x, p.y, 11.4*u, edge);
      const inside = ctx.createLinearGradient(0, p.y - 11*u, 0, p.y + 11*u);
      inside.addColorStop(0, "#0c221f");
      inside.addColorStop(0.5, "#18332e");
      inside.addColorStop(1, "#29453d");
      disc(ctx, p.x, p.y, 9.1*u, inside);
      ring(ctx, p.x, p.y, 8.9*u, "rgba(4,23,19,.76)", 0.9*u);
      if (target) {
        ctx.fillStyle = tint(COLORS[target] || COLORS.coral, -0.08);
        ctx.beginPath();
        ctx.roundRect(p.x - 7*u, p.y + 23*u, 14*u, 3*u, 1.5*u);
        ctx.fill();
      }
    }

    cord(start, end, color, lifted) {
      const ctx = this.ctx;
      const u = this.unit;
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const width = (lifted ? 16 : 14.5) * u;
      // A little slack at each attachment creates a natural hanging S curve.
      const c1 = { x: start.x + 0.09*dx, y: start.y + 0.39*dy };
      const c2 = { x: end.x - 0.09*dx, y: end.y - 0.28*dy };
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, end.x, end.y);
      ctx.lineWidth = width * 0.83;
      ctx.lineCap = "round";
      ctx.strokeStyle = tint(COLORS[color] || COLORS.coral, -0.54);
      ctx.shadowColor = "rgba(4,18,16,.72)";
      ctx.shadowBlur = (lifted ? 8 : 3.5) * u * this.dpr;
      ctx.shadowOffsetX = 1.6 * u * this.dpr;
      ctx.shadowOffsetY = (lifted ? 9 : 4) * u * this.dpr;
      ctx.stroke();
      ctx.restore();

      const tex = cordTexture(color);
      const pixelScale = tex.height / width;
      const steps = Math.max(8, Math.ceil((Math.abs(dx) + Math.abs(dy)) / (7 * u)));
      let prev = start;
      let travelled = 0;
      for (let step = 1; step <= steps; step++) {
        const t = step / steps;
        const s = 1 - t;
        const x = s*s*s*start.x + 3*s*s*t*c1.x + 3*s*t*t*c2.x + t*t*t*end.x;
        const y = s*s*s*start.y + 3*s*s*t*c1.y + 3*s*t*t*c2.y + t*t*t*end.y;
        const vx = x - prev.x, vy = y - prev.y;
        const length = Math.hypot(vx, vy);
        if (length > 0) {
          ctx.save();
          ctx.translate(prev.x, prev.y);
          ctx.rotate(Math.atan2(vy, vx));
          const overlap = 0.65 * u;
          ctx.drawImage(tex, travelled * pixelScale % 64, 0, (length + overlap) * pixelScale, tex.height,
            0, -width / 2, length + overlap, width);
          ctx.restore();
          travelled += length;
        }
        prev = { x, y };
      }
    }

    peg(p, color, fixed) {
      const ctx = this.ctx;
      const u = this.unit;
      const rgb = COLORS[color] || COLORS.coral;
      const r = (fixed ? 14 : 16.5) * u;
      ctx.save();
      ctx.shadowColor = "rgba(5,22,17,.65)";
      ctx.shadowBlur = 3.5 * u * this.dpr;
      ctx.shadowOffsetY = 3.2 * u * this.dpr;
      disc(ctx, p.x, p.y + 1.1*u, r, "#152b25");
      ctx.restore();
      disc(ctx, p.x, p.y, r, tint(rgb, -0.46));
      const face = ctx.createRadialGradient(p.x - r*0.38, p.y - r*0.55, r*0.05, p.x, p.y, r*1.12);
      face.addColorStop(0, tint(rgb, 0.51));
      face.addColorStop(0.42, tint(rgb, 0.16));
      face.addColorStop(0.82, tint(rgb, -0.08));
      face.addColorStop(1, tint(rgb, -0.43));
      disc(ctx, p.x, p.y - 1.5*u, r - 1.5*u, face);
      ring(ctx, p.x, p.y - 1.6*u, r - 2.4*u, tint(rgb, 0.33), 0.85*u);
      const cy = p.y - 1.6*u;
      if (fixed) {
        const metal = ctx.createLinearGradient(0, cy - 6*u, 0, cy + 6*u);
        metal.addColorStop(0, "#ece4c7");
        metal.addColorStop(0.52, "#a9ac98");
        metal.addColorStop(1, "#767f6f");
        disc(ctx, p.x, cy, 6.8*u, "#4a5046");
        disc(ctx, p.x, cy - 0.45*u, 5.6*u, metal);
        ctx.save();
        ctx.translate(p.x, cy);
        ctx.rotate(-0.58);
        ctx.fillStyle = "#586354";
        ctx.fillRect(-3.6*u, -0.9*u, 7.2*u, 1.6*u);
        ctx.restore();
      } else {
        ring(ctx, p.x, cy + u, 8.4*u, tint(rgb, 0.5), 1.05*u);
        ring(ctx, p.x, cy, 8.4*u, tint(rgb, -0.25), 1.1*u);
        for (const offset of [-3.1, 0, 3.1]) {
          disc(ctx, p.x + offset*u, cy + 0.7*u, 0.85*u, tint(rgb, 0.55));
          disc(ctx, p.x + offset*u, cy, 0.8*u, tint(rgb, -0.38));
        }
      }
    }

    paint() {
      const ctx = this.ctx;
      const u = this.unit;
      const { ropes, selected, hint } = this.state;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.drawImage(this.surface, 0, 0, this.w, this.h);
      const targets = new Map(ropes.map(r => [15 + r.ends[0], r.color]));
      for (let i = 0; i < 20; i++) {
        if (i >= 5 && i < 10) continue;
        this.socket(this.point(i), targets.get(i));
      }
      const drag = this.pointer?.dragging ? this.pointer : null;
      const end = (rope, i) => drag && drag.pin === 2*i+1 ? drag.at : this.point(rope.ends[1]);
      const order = ropes.map((_, i) => i);
      if (drag) order.sort((a, b) => Number(2*a+1 === drag.pin) - Number(2*b+1 === drag.pin));
      for (const i of order) {
        const rope = ropes[i];
        this.cord(this.point(rope.ends[0]), end(rope, i), rope.color, drag?.pin === 2*i+1);
      }
      const highlight = (p, color, radius, dashed = false) => {
        ctx.save();
        if (dashed) ctx.setLineDash([3.5*u, 3.5*u]);
        ring(ctx, p.x, p.y, radius*u, color, 1.8*u);
        ctx.restore();
      };
      if (selected != null || hint) {
        const pin = selected ?? hint.pin;
        const rope = ropes[Math.floor(pin / 2)];
        if (rope) highlight(end(rope, Math.floor(pin / 2)), "#f8ead1", 22, true);
      }
      if (hint && hint.to >= 10 && hint.to < 20) {
        const p = this.point(hint.to);
        highlight(p, "#fff0bc", 18.5);
        highlight(p, "rgba(255,240,188,.75)", 23, true);
      }
      if (this.keySocket != null) highlight(this.point(this.keySocket), "#ffebbb", 24, true);
      if (this.hover != null && this.keySocket == null && (selected != null || this.pinAt(this.hover) != null)) {
        highlight(this.point(this.hover), "rgba(245,241,210,.78)", 19);
      }
      for (const i of order) {
        const rope = ropes[i];
        this.peg(this.point(rope.ends[0]), rope.color, true);
        this.peg(end(rope, i), rope.color, false);
      }
    }
  }

  window.RopeBoard = RopeBoard;
})();
