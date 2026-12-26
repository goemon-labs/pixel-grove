window.pixelBatch("5821-16bit",[
function(){
const pecking_hens_16bit = (() => {
  // つつきニワトリの板
  const S = 76, DX = 2, DY = -3;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const LINE = "#251728";
  let g = new Array(S * S).fill("");
  let clipOn = false, autoLine = true;
  const post = [];
  const rgb = {};
  const R = s => s.split(" ").map(h => "#" + h);

  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + DX; y = Math.round(y) + DY;
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35), d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string") px(x, y, c);
        else if (typeof c === "function") px(x, y, c(x, y, nx, ny));
        else px(x, y, tone(c, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.25));
      }
    }
  }
  function fill(x0, y0, x1, y1, c, test) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        if (typeof c === "string") px(x, y, c);
        else if (typeof c === "function") px(x, y, c(x, y));
        else px(x, y, tone(c, 1.02 - (x - x0) / w * 0.5 - (y - y0) / h * 0.5));
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    fill(x, y, x + w - 1, y + h - 1, c, () => true);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), c, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > sy) !== (b[1] > sy) && sx < (b[0] - a[0]) * (sy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.3) continue;
        if (typeof c === "string") px(x, y, c);
        else if (typeof c === "function") px(x, y, c(x, y, t));
        else px(x, y, tone(c, 0.56 - (0.6 * ox + 0.8 * oy) / (2 * r + 0.5)));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function curve(x0, y0, x1, y1, x2, y2, c) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const bx = u * u * x0 + 2 * u * t * x1 + t * t * x2, by = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      line(ax, ay, bx, by, c);
      ax = bx; ay = by;
    }
  }
  function part(draw, edge) {
    const base = g, was = clipOn;
    g = new Array(S * S).fill("");
    clipOn = false;
    draw();
    const top = g;
    g = base;
    clipOn = was;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge || LINE;
    }
  }
  function clip(draw) {
    clipOn = true;
    draw();
    clipOn = false;
  }
  function glint(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function at(x, y) { return g[(y + DY) * S + x + DX]; }
  function sparkle(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function put(x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && autoLine && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = LINE;
        if (c) put(x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, ph) {
    const WOOD = R("7a4420 9c5c2c c07c3c dca058 f0c47c");
    const HEN = [R("b89c88 dcc8b4 f4e8d8 fffaf0"), R("8a3c1c b45824 d87c30 f4a448"), R("a87818 d8a420 fcc830 ffe870")];
    const RED = R("a81c28 e03838 ff7060");
    const a = ph * 2;
    const bx = 33 + Math.cos(a) * 11, by = 56 + Math.sin(a) * 3;
    part(() => { seg(55, 42, 63, 49, 3.4, 3.4, WOOD); ell(62, 49, 2.6, 2.6, WOOD); });
    part(() => { ell(33, 43, 29, 10, WOOD.slice(0, 3)); rect(4, 40, 59, 3, WOOD[1]); });
    part(() => { ell(33, 39, 29, 10, WOOD.slice(2)); });
    curve(10, 42, 22, 47, 40, 46, WOOD[2]); curve(16, 33, 30, 30, 50, 33, WOOD[2]);
    const hens = [[35, 33, 1, 0], [50, 42, -1, 1], [16, 42, 1, 2]];
    const peck = hens.map((h, i) => Math.max(0, Math.cos(a - i * Math.PI * 2 / 3)));
    for (const x of [14, 33, 52]) line(x, x === 33 ? 52 : 50, bx, by, "#8a6a48");
    for (const [cx, cy] of [[31, 41], [34, 43], [37, 40], [29, 44], [33, 46]]) { px(cx, cy, "#ffe058"); px(cx + 1, cy, "#c88a18"); }
    hens.forEach(([x, y, d, c], i) => {
      const P = HEN[c], p = peck[i] > 0.55 ? (peck[i] - 0.55) / 0.45 : 0;
      ell(x, y + 4, 8, 1.8, WOOD[1]);
      part(() => { poly([[x - d * 4, y - 3], [x - d * 11, y - 11 - p * 3], [x - d * 10, y - 4], [x - d * 12, y - 2], [x - d * 5, y + 2]], P.slice(0, 3)); });
      part(() => { ell(x - d * 1, y - 2, 7, 5.5, P); });
      part(() => { ell(x - d * 2, y - 2, 4, 2.6, P.slice(0, 3)); });
      const hx = x + d * (5 + p * 4), hy = y - 11 + p * 11;
      part(() => { seg(x + d * 3, y - 3, hx, hy, 2.8, 2.4, P); ell(hx, hy, 3.8, 3.6, P); });
      part(() => { ell(hx - d, hy - 4.5, 1.3, 1.3, RED); ell(hx + d, hy - 4, 1, 1, RED); });
      part(() => { poly([[hx + d * 3, hy - 1], [hx + d * 7, hy + 1 + p], [hx + d * 3, hy + 2]], "#ffa818"); });
      px(hx + d, hy - 1, LINE); px(hx + d, hy, LINE); px(hx + d * 2, hy + 3, RED[1]);
      line(x - 1, y + 3, x - 1, y + 5, "#c87010"); line(x + 2, y + 3, x + 2, y + 5, "#c87010");
      if (p > 0.85) sparkle(x + d * 14, y + 4, 1, "#ffe058");
    });
    part(() => { ell(bx, by, 6, 6, R("8c1c24 c02c30 ec4a40 ff8468 ffc0a0")); });
    px(bx - 2, by - 3, "#ffffff"); px(bx - 1, by - 3, "#ffffff"); px(bx - 2, by - 2, "#ffffff");
    rect(bx - 1, by - 7, 3, 2, WOOD[3]);
    for (let k = 1; k <= 3; k++) glint(33 + Math.cos(a - k * 0.35) * 11 - Math.sin(a - k * 0.35) * 0, 62 + Math.sin(a - k * 0.35), "#c8a888");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    autoLine = true;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return pecking_hens_16bit;
},
function(){
const jai_alai_16bit = (() => {
  // 曲がった籠のハイアライ
  const S = 74, DX = 3, DY = 3;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const LINE = "#251728";
  let g = new Array(S * S).fill("");
  let clipOn = false, autoLine = true;
  const post = [];
  const rgb = {};
  const R = s => s.split(" ").map(h => "#" + h);

  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + DX; y = Math.round(y) + DY;
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35), d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string") px(x, y, c);
        else if (typeof c === "function") px(x, y, c(x, y, nx, ny));
        else px(x, y, tone(c, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.25));
      }
    }
  }
  function fill(x0, y0, x1, y1, c, test) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        if (typeof c === "string") px(x, y, c);
        else if (typeof c === "function") px(x, y, c(x, y));
        else px(x, y, tone(c, 1.02 - (x - x0) / w * 0.5 - (y - y0) / h * 0.5));
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    fill(x, y, x + w - 1, y + h - 1, c, () => true);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), c, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > sy) !== (b[1] > sy) && sx < (b[0] - a[0]) * (sy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.3) continue;
        if (typeof c === "string") px(x, y, c);
        else if (typeof c === "function") px(x, y, c(x, y, t));
        else px(x, y, tone(c, 0.56 - (0.6 * ox + 0.8 * oy) / (2 * r + 0.5)));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function curve(x0, y0, x1, y1, x2, y2, c) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const bx = u * u * x0 + 2 * u * t * x1 + t * t * x2, by = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      line(ax, ay, bx, by, c);
      ax = bx; ay = by;
    }
  }
  function part(draw, edge) {
    const base = g, was = clipOn;
    g = new Array(S * S).fill("");
    clipOn = false;
    draw();
    const top = g;
    g = base;
    clipOn = was;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge || LINE;
    }
  }
  function clip(draw) {
    clipOn = true;
    draw();
    clipOn = false;
  }
  function glint(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function at(x, y) { return g[(y + DY) * S + x + DX]; }
  function sparkle(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function put(x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && autoLine && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = LINE;
        if (c) put(x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, ph) {
    const WALL = R("1c5444 287058 388c6c 50a880");
    const SKIN = R("a86844 cc8c60 e8ac7c f8c898");
    const SHIRT = R("b0b8d0 d4dcec f4f8ff ffffff");
    const RED = R("8c1828 c02834 e84848 ff7c6c");
    const CANE = R("6c3c14 985c1c c4842c e8ac48 ffd478");
    const u = t % 16;
    const fly = u < 8 ? u / 8 : (16 - u) / 8;
    const swing = u < 2 ? 1 : u < 4 ? 0.6 : u > 13 ? (u - 13) / 3 * -0.6 : 0;
    part(() => { poly([[53, 5], [59, 5], [63, 9], [63, 59], [53, 59]], WALL); });
    rect(59, 8, 4, 50, WALL[0]);
    rect(53, 40, 6, 2, "#f4f8ff"); rect(53, 16, 6, 1, WALL[3]); rect(53, 5, 6, 2, WALL[3]);
    part(() => { rect(3, 60, 61, 3, R("a87048 cc9460 e8b880")); });
    const lx = Math.round(swing * 2);
    part(() => { seg(17 + lx, 44, 10, 57, 3.6, 2.8, SHIRT); });
    part(() => { seg(22 + lx, 44, 28, 57, 3.6, 2.8, SHIRT); });
    part(() => { ell(9, 59, 4.5, 2.2, "#f4f8ff"); ell(30, 59, 4.5, 2.2, "#f4f8ff"); });
    part(() => { seg(17 + lx, 33, 8, 39 - swing * 4, 3, 2.4, SKIN); });
    part(() => { poly([[14 + lx, 28], [25 + lx, 28], [26 + lx, 44], [14 + lx, 44]], RED); });
    rect(14 + lx, 41, 13, 3, SHIRT[2]);
    line(16 + lx, 30, 23 + lx, 40, SHIRT[2]); line(17 + lx, 30, 24 + lx, 40, SHIRT[1]);
    part(() => { ell(20 + lx, 19, 8, 8, SKIN); });
    part(() => { ell(20 + lx, 13, 9, 4, R("8c1828 c02834 e84848 ff7c6c")); rect(23 + lx, 15, 8, 2, "#c02834"); });
    part(() => { poly([[11 + lx, 17], [14 + lx, 17], [13 + lx, 24]], "#4a2818"); });
    rect(23 + lx, 19, 2, 3, LINE); px(23 + lx, 19, "#ffffff"); line(22 + lx, 17, 25 + lx, 18, "#4a2818");
    line(24 + lx, 24, 26 + lx, 24, "#8c3830");
    const sx = 24 + lx, sy = 32;
    const ang = swing > 0 ? -0.35 - swing * 0.75 : -0.35 - swing * 1.2;
    const ex = sx + Math.cos(ang * 0.6 + 0.3) * 9, ey = sy + Math.sin(ang * 0.6 + 0.3) * 9;
    part(() => { seg(sx, sy, ex, ey, 3.2, 2.6, SKIN); });
    part(() => { seg(sx, sy, sx + (ex - sx) * 0.4, sy + (ey - sy) * 0.4, 3.6, 3.4, RED); });
    const c = Math.cos(ang), s = Math.sin(ang);
    const rot = (a, b) => [ex + a * c - b * s, ey + a * s + b * c];
    part(() => {
      poly([rot(-3, -3), rot(5, -2), rot(11, -3), rot(17, -8), rot(19, -13), rot(21, -7), rot(17, 0), rot(10, 4), rot(1, 3), rot(-3, 2)], CANE);
    });
    for (let k = 0; k < 5; k++) {
      const p = rot(2 + k * 3.4, 2 - k * 0.6), q = rot(4 + k * 3.4, -2 - k * 1.4);
      line(p[0], p[1], q[0], q[1], CANE[1]);
    }
    const tip = rot(14, -2);
    const bx = u < 1 || u > 15 ? tip[0] : tip[0] + (50 - tip[0]) * fly;
    const by = u < 8 ? tip[1] + (24 - tip[1]) * fly : 24 + (tip[1] - 24) * (1 - fly) - Math.sin((1 - fly) * Math.PI) * 8;
    const dir = u < 8 ? -1 : 1;
    for (let k = 1; k <= 3; k++) {
      if (u > 1 && u !== 8) { glint(bx + dir * (k * 3 + 1), by + (u < 8 ? k : -k * 0.4), "#c8b890"); glint(bx + dir * (k * 3), by + (u < 8 ? k : -k * 0.4), "#e8dcb8"); }
    }
    part(() => { ell(bx, by, 2.6, 2.6, R("a89c7c d8ccac fffae8 ffffff")); });
    if (u >= 8 && u < 11) {
      for (let k = 0; k < 6; k++) {
        const a = Math.PI * 0.5 + k * Math.PI / 5, d = 4 + (u - 8) * 2;
        glint(52 + Math.cos(a) * d, 24 + Math.sin(a) * d, "#ffe058"); glint(52 + Math.cos(a) * (d + 1), 24 + Math.sin(a) * (d + 1), "#ffb428");
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    autoLine = true;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return jai_alai_16bit;
},
function(){
const kulfi_16bit = (() => {
  // 棒つき濃厚クルフィ
  const S = 74, DX = 1, DY = 2;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const LINE = "#251728";
  let g = new Array(S * S).fill("");
  let clipOn = false, autoLine = true;
  const post = [];
  const rgb = {};
  const R = s => s.split(" ").map(h => "#" + h);

  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + DX; y = Math.round(y) + DY;
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35), d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string") px(x, y, c);
        else if (typeof c === "function") px(x, y, c(x, y, nx, ny));
        else px(x, y, tone(c, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.25));
      }
    }
  }
  function fill(x0, y0, x1, y1, c, test) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        if (typeof c === "string") px(x, y, c);
        else if (typeof c === "function") px(x, y, c(x, y));
        else px(x, y, tone(c, 1.02 - (x - x0) / w * 0.5 - (y - y0) / h * 0.5));
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    fill(x, y, x + w - 1, y + h - 1, c, () => true);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), c, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > sy) !== (b[1] > sy) && sx < (b[0] - a[0]) * (sy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.3) continue;
        if (typeof c === "string") px(x, y, c);
        else if (typeof c === "function") px(x, y, c(x, y, t));
        else px(x, y, tone(c, 0.56 - (0.6 * ox + 0.8 * oy) / (2 * r + 0.5)));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function curve(x0, y0, x1, y1, x2, y2, c) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const bx = u * u * x0 + 2 * u * t * x1 + t * t * x2, by = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      line(ax, ay, bx, by, c);
      ax = bx; ay = by;
    }
  }
  function part(draw, edge) {
    const base = g, was = clipOn;
    g = new Array(S * S).fill("");
    clipOn = false;
    draw();
    const top = g;
    g = base;
    clipOn = was;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge || LINE;
    }
  }
  function clip(draw) {
    clipOn = true;
    draw();
    clipOn = false;
  }
  function glint(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function at(x, y) { return g[(y + DY) * S + x + DX]; }
  function sparkle(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function put(x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && autoLine && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = LINE;
        if (c) put(x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, ph) {
    const ICE = R("c89848 e4bc68 f4d688 ffeaac fff8d4");
    const PIST = R("3c6c1c 5c9428 8cc040 bce468");
    const STICK = R("8c5c30 b88448 dcac6c f4d094");
    const COLD = R("78b4e4 b4e0fc ffffff");
    const by = Math.round(Math.sin(ph * 2));
    part(() => { seg(27, 48 + by, 20, 61 + by, 3, 3, STICK); });
    part(() => {
      poly([[38, 5 + by], [41, 6 + by], [46, 16 + by], [50, 29 + by], [50, 42 + by], [44, 50 + by], [34, 52 + by], [23, 48 + by], [20, 43 + by], [24, 30 + by], [30, 16 + by], [35, 7 + by]], (x, y) => {
        const mid = 37 - (y - 30) * 0.08;
        const v = 0.82 - (x - mid) / 26 - (y - 28) / 130;
        return tone(ICE, v);
      });
    });
    curve(34, 14 + by, 29, 24 + by, 26, 39 + by, ICE[4]); curve(35, 14 + by, 30, 24 + by, 27, 39 + by, ICE[4]);
    curve(40, 17 + by, 45, 30 + by, 45, 40 + by, ICE[1]);
    part(() => { ell(34, 48 + by, 13, 3, ICE.slice(1)); }, ICE[0]);
    const nuts = [[37, 9, 2], [33, 17, 1], [42, 20, 2], [36, 25, 1], [29, 31, 2], [44, 32, 1], [38, 36, 2], [32, 41, 1], [46, 42, 2], [27, 43, 1], [40, 46, 1], [39, 14, 1]];
    for (const [x, y, s] of nuts) {
      rect(x, y + by, s + 1, s, PIST[2]); px(x, y + by, PIST[3]); px(x + s, y + s - 1 + by, PIST[0]); px(x + 1, y + s + by, ICE[1]);
    }
    for (const [x, y] of [[31, 23], [40, 29], [25, 38], [35, 33], [43, 25]]) { px(x, y + by, "#d87028"); px(x + 1, y + by, "#f0a040"); }
    const u = t % 48;
    const slide = u < 24 ? u / 24 : 1;
    const dx = 25 - slide * 0, dyy = 37 + slide * 8 + by;
    if (u < 30) {
      part(() => { curve(25, 37 + by, 22, 41 + by, 23, dyy, ICE[3]); ell(23, dyy + 1, 1.5 + slide, 2 + slide, ICE.slice(2)); }, ICE[0]);
      px(22, dyy, "#ffffff");
    } else {
      curve(25, 37 + by, 22, 41 + by, 23, 45 + by, ICE[3]);
      const q = (u - 30) / 12;
      if (q < 1) {
        const y = 47 + q * q * 13;
        part(() => { ell(22, y, 2, 2.4, ICE.slice(2)); poly([[20, y - 1], [22, y - 5], [24, y - 1]], ICE[3]); }, ICE[0]);
      } else {
        part(() => { ell(22, 61, 4 + (u - 42) * 0.3, 1.2, ICE[3]); }, ICE[0]);
      }
    }
    for (let k = 0; k < 4; k++) {
      const q = ((t + k * 12) % 48) / 48;
      const side = k % 2 ? 1 : -1;
      const x = 35 + side * (19 + Math.sin(q * Math.PI) * 3), y = 50 - q * 30;
      const len = 4 + Math.round(Math.sin(q * Math.PI) * 7);
      for (let j = 0; j < len; j++) {
        const sx = x + Math.round(2.2 * Math.sin((y - j) * 0.55 + k));
        glint(sx, y - j, COLD[0]); glint(sx + 1, y - j, j % 3 ? COLD[1] : "#5c9cd0");
      }
    }
    if (t % 24 < 8) sparkle(15, 18, t % 24 < 4 ? 3 : 2, "#8cd0ff");
    if ((t + 12) % 24 < 8) sparkle(53, 13, 2, "#8cd0ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    autoLine = true;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return kulfi_16bit;
},
function(){
const clouded_leopard_16bit = (() => {
  // 雲模様のウンピョウ
  const S = 76, DX = 4, DY = 0;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const LINE = "#251728";
  let g = new Array(S * S).fill("");
  let clipOn = false, autoLine = true;
  const post = [];
  const rgb = {};
  const R = s => s.split(" ").map(h => "#" + h);

  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + DX; y = Math.round(y) + DY;
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35), d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string") px(x, y, c);
        else if (typeof c === "function") px(x, y, c(x, y, nx, ny));
        else px(x, y, tone(c, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.25));
      }
    }
  }
  function fill(x0, y0, x1, y1, c, test) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        if (typeof c === "string") px(x, y, c);
        else if (typeof c === "function") px(x, y, c(x, y));
        else px(x, y, tone(c, 1.02 - (x - x0) / w * 0.5 - (y - y0) / h * 0.5));
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    fill(x, y, x + w - 1, y + h - 1, c, () => true);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), c, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > sy) !== (b[1] > sy) && sx < (b[0] - a[0]) * (sy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.3) continue;
        if (typeof c === "string") px(x, y, c);
        else if (typeof c === "function") px(x, y, c(x, y, t));
        else px(x, y, tone(c, 0.56 - (0.6 * ox + 0.8 * oy) / (2 * r + 0.5)));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function curve(x0, y0, x1, y1, x2, y2, c) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const bx = u * u * x0 + 2 * u * t * x1 + t * t * x2, by = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      line(ax, ay, bx, by, c);
      ax = bx; ay = by;
    }
  }
  function part(draw, edge) {
    const base = g, was = clipOn;
    g = new Array(S * S).fill("");
    clipOn = false;
    draw();
    const top = g;
    g = base;
    clipOn = was;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge || LINE;
    }
  }
  function clip(draw) {
    clipOn = true;
    draw();
    clipOn = false;
  }
  function glint(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function at(x, y) { return g[(y + DY) * S + x + DX]; }
  function sparkle(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function put(x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && autoLine && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = LINE;
        if (c) put(x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, ph) {
    const FUR = R("8c6030 ac8044 cca45c e4c47c f4dca0");
    const SPOT = R("7c5028 98683a");
    const INK = "#3a2420";
    const PALE = R("d0bc98 eadcbc fcf4dc");
    const BARK = R("4a2c1c 6c4428 8c5c34 ac7c48");
    const LEAF = R("1c5c30 2c8438 50ac44 90d460");
    const sway = Math.sin(ph * 2);
    const breathe = Math.round(0.6 + 0.6 * Math.sin(ph * 3));
    const yawn = t >= 18 && t < 34 ? Math.min(1, Math.min(t - 17, 34 - t) / 5) : 0;
    part(() => { seg(4, 47, 63, 44, 4.5, 3.8, BARK); seg(12, 47, 7, 58, 2.4, 1.2, BARK); seg(56, 44, 62, 35, 2, 1, BARK); });
    line(10, 48, 24, 48, BARK[0]); line(30, 46, 40, 46, BARK[0]); line(48, 46, 58, 45, BARK[0]); line(8, 45, 18, 44, BARK[3]);
    for (const [x, y, s] of [[7, 59, 1], [62, 34, -1], [59, 51, 1]]) {
      part(() => { ell(x, y - 1, 3.5, 2.2, LEAF); ell(x + s * 2, y + 2, 2.5, 1.8, LEAF); });
    }
    const spot = (x, y, rx, ry) => {
      ell(x, y, rx, ry, INK);
      ell(x - 0.8, y - 0.3, rx - 1.2, ry - 1, SPOT[1]);
      px(x + rx, y - ry, FUR[3]);
    };
    part(() => { ell(36, 33 - breathe * 0.5, 18, 11 + breathe * 0.5, FUR); ell(48, 36, 10, 9, FUR); });
    clip(() => {
      spot(37, 26 - breathe, 4.5, 3.5); spot(47, 27 - breathe, 4.5, 4); spot(55, 35, 3.5, 4.5); spot(40, 35, 4.5, 3.5); spot(49, 41, 4, 3); spot(31, 33, 2.5, 2.5);
      ell(33, 43, 14, 3, PALE[1]);
    });
    part(() => {
      let ax = 53, ay = 37;
      for (let k = 1; k <= 7; k++) {
        const q = k / 7;
        const x = 53 + Math.sin(q * 2.4) * 6 + sway * 5 * q * q, y = 37 + q * 23 - q * q * 1;
        seg(ax, ay, x, y, 3.8, 3.8, FUR);
        ax = x; ay = y;
      }
    });
    clip(() => {
      for (const q of [0.3, 0.5, 0.68, 0.85]) {
        const x = 53 + Math.sin(q * 2.4) * 6 + sway * 5 * q * q, y = 37 + q * 22;
        seg(x - 4, y - 1, x + 4, y + 1, 1.3, 1.3, INK);
      }
      ell(53 + Math.sin(2.4) * 6 + sway * 5, 60, 4, 3.5, INK);
    });
    part(() => { seg(44, 39, 36, 45, 4.5, 3.5, FUR); ell(35, 45, 4.5, 3, PALE); });
    const hx = 19, hy = 30 - Math.round(yawn * 2);
    for (const s of [-1, 1]) {
      part(() => { ell(hx + s * 10, hy - 10, 4.5, 4.5, FUR); });
      ell(hx + s * 10, hy - 10, 2.4, 2.4, INK);
      px(hx + s * 10, hy - 10, "#d89090");
    }
    part(() => { ell(hx, hy, 13.5, 11.5, FUR); });
    line(hx - 2, hy - 11, hx - 3, hy - 6, INK); line(hx + 2, hy - 11, hx + 3, hy - 6, INK); line(hx, hy - 10, hx, hy - 8, INK);
    line(hx - 13, hy + 1, hx - 8, hy + 2, INK); line(hx + 13, hy + 1, hx + 8, hy + 2, INK);
    line(hx - 12, hy + 4, hx - 9, hy + 5, INK); line(hx + 12, hy + 4, hx + 9, hy + 5, INK);
    ell(hx, hy + 5, 7, 4.5 + yawn, PALE);
    for (const s of [-1, 1]) {
      const ex = hx + s * 5.5, ey = hy - 1;
      ell(ex, ey, 3.5, 3, PALE[1]);
      if (yawn > 0.3 || (t >= 42 && t < 45)) { curve(ex - 2, ey, ex, ey + 2, ex + 2, ey, LINE); }
      else {
        ell(ex, ey, 2.5, 2.5, LINE);
        ell(ex, ey, 1.7, 1.7, "#e8b428");
        rect(ex - 0.5, ey - 1, 1, 3, LINE);
        px(ex - 1, ey - 1, "#ffffff");
      }
    }
    rect(hx - 2, hy + 2, 5, 2, "#d46c74"); px(hx, hy + 4, "#8c3c48");
    if (yawn > 0) {
      const mh = 1 + yawn * 3.5;
      part(() => { ell(hx, hy + 6 + yawn * 2, 3 + yawn * 2, mh, "#6c1c34"); });
      ell(hx, hy + 7 + yawn * 3, 2 + yawn, mh * 0.35, "#f0748c");
      if (yawn > 0.5) { for (const s of [-1, 1]) { px(hx + s * 3, hy + 5, "#ffffff"); px(hx + s * 3, hy + 6, "#ffffff"); px(hx + s * 2, hy + 9 + yawn, "#ffffff"); } }
    } else {
      curve(hx - 3, hy + 6, hx - 1, hy + 7, hx, hy + 5, INK); curve(hx + 3, hy + 6, hx + 1, hy + 7, hx, hy + 5, INK);
    }
    for (const s of [-1, 1]) { line(hx + s * 6, hy + 4, hx + s * 16, hy + 2, "#fffaf0"); line(hx + s * 6, hy + 6, hx + s * 15, hy + 7, "#fffaf0"); }
    part(() => { seg(27, 39, 20, 45, 4, 3.5, FUR); ell(19, 45, 4.5, 3, PALE); });
    px(17, 46, INK); px(20, 46, INK); px(33, 46, INK); px(36, 46, INK);
    if (yawn > 0.6) { glint(36, 16, "#8ca8e0"); glint(37, 15, "#8ca8e0"); sparkle(39, 12, 1, "#8ca8e0", "#c8dcff"); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    autoLine = true;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return clouded_leopard_16bit;
},
function(){
const weapon_wheel_16bit = (() => {
  // 武器の円形選択盤
  const S = 72, DX = 2, DY = 2;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const LINE = "#251728";
  let g = new Array(S * S).fill("");
  let clipOn = false, autoLine = true;
  const post = [];
  const rgb = {};
  const R = s => s.split(" ").map(h => "#" + h);

  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + DX; y = Math.round(y) + DY;
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35), d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string") px(x, y, c);
        else if (typeof c === "function") px(x, y, c(x, y, nx, ny));
        else px(x, y, tone(c, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.25));
      }
    }
  }
  function fill(x0, y0, x1, y1, c, test) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        if (typeof c === "string") px(x, y, c);
        else if (typeof c === "function") px(x, y, c(x, y));
        else px(x, y, tone(c, 1.02 - (x - x0) / w * 0.5 - (y - y0) / h * 0.5));
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    fill(x, y, x + w - 1, y + h - 1, c, () => true);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), c, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > sy) !== (b[1] > sy) && sx < (b[0] - a[0]) * (sy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.3) continue;
        if (typeof c === "string") px(x, y, c);
        else if (typeof c === "function") px(x, y, c(x, y, t));
        else px(x, y, tone(c, 0.56 - (0.6 * ox + 0.8 * oy) / (2 * r + 0.5)));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function curve(x0, y0, x1, y1, x2, y2, c) {
    let ax = x0, ay = y0;
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const bx = u * u * x0 + 2 * u * t * x1 + t * t * x2, by = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      line(ax, ay, bx, by, c);
      ax = bx; ay = by;
    }
  }
  function part(draw, edge) {
    const base = g, was = clipOn;
    g = new Array(S * S).fill("");
    clipOn = false;
    draw();
    const top = g;
    g = base;
    clipOn = was;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge || LINE;
    }
  }
  function clip(draw) {
    clipOn = true;
    draw();
    clipOn = false;
  }
  function glint(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function at(x, y) { return g[(y + DY) * S + x + DX]; }
  function sparkle(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function put(x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && autoLine && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = LINE;
        if (c) put(x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, ph) {
    const BASE = R("23284c 323a68 465088 5c68a8");
    const HOT = R("b86c08 e89c14 ffc830 ffe880");
    const GOLD = R("8a5412 c0851c eeb42c ffdc5c fff6ae");
    const STEEL = R("6c7890 a4b0c8 dce4f4 ffffff");
    const WOOD = R("6c3818 985424 c47c38 e4a458");
    const sel = Math.floor(t / 12) % 4;
    const u = t % 12;
    const pop = u < 1 ? 1 : u < 2 ? 3 : u < 10 ? 2 : 1;
    const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const icon = [
      (x, y) => {
        part(() => { poly([[x + 6, y - 7], [x + 7, y - 6], [x + 6, y - 3], [x - 1, y + 4], [x - 4, y + 1], [x + 3, y - 6]], STEEL); });
        line(x + 5, y - 5, x - 1, y + 1, "#ffffff");
        part(() => { seg(x - 6, y - 1, x + 1, y + 6, 1.3, 1.3, GOLD); seg(x - 3, y + 3, x - 6, y + 6, 1.2, 1.2, WOOD); ell(x - 6, y + 6, 1.5, 1.5, GOLD); });
      },
      (x, y) => {
        part(() => { curve(x - 3, y - 8, x + 9, y, x - 3, y + 8, WOOD[2]); curve(x - 3, y - 7, x + 7, y, x - 3, y + 7, WOOD[3]); curve(x - 2, y - 8, x + 10, y, x - 2, y + 8, WOOD[1]); });
        line(x - 3, y - 8, x - 3, y + 8, "#f4f8ff");
        part(() => { line(x - 7, y, x + 5, y, STEEL[2]); poly([[x + 4, y - 2], [x + 8, y], [x + 4, y + 3]], STEEL[2]); rect(x - 7, y - 2, 2, 2, "#ff6c60"); rect(x - 7, y + 1, 2, 2, "#ff6c60"); });
      },
      (x, y) => {
        part(() => { seg(x - 8, y + 4, x + 1, y - 1, 1.4, 1.4, WOOD); });
        part(() => { curve(x, y - 1, x - 1, y - 7, x + 4, y - 7, GOLD[3]); curve(x + 2, y + 2, x + 9, y + 2, x + 9, y - 4, GOLD[2]); });
        part(() => { ell(x + 4, y - 2, 4, 4, R("5a2cb0 8c54e8 c49cff f4e8ff")); });
        px(x + 3, y - 4, "#ffffff"); px(x + 2, y - 3, "#ffffff");
      },
      (x, y) => {
        part(() => { ell(x - 1, y + 2, 6, 6, R("14101e 2a2638 46415c 6c6888")); });
        px(x - 4, y - 1, "#ffffff"); px(x - 3, y - 1, "#c8c4e0"); px(x - 4, y, "#c8c4e0");
        part(() => { rect(x + 1, y - 5, 4, 3, STEEL); });
        curve(x + 3, y - 6, x + 4, y - 9, x + 6, y - 8, WOOD[3]);
        sparkle(x + 6, y - 8, t % 4 < 2 ? 2 : 1, "#ff8c18", "#fff6a0");
      }
    ];
    const sector = (i) => {
      const on = i === sel;
      const [dx, dy] = dirs[i];
      const ox = on ? dx * pop : 0, oy = on ? dy * pop : 0;
      const C = on ? HOT : BASE;
      part(() => {
        for (let y = 4; y <= 63; y++) {
          for (let x = 4; x <= 63; x++) {
            const ax = x - ox - 34, ay = y - oy - 34, r = Math.hypot(ax, ay);
            const along = ax * dx + ay * dy, across = Math.abs(ax * dy - ay * dx);
            if (r > 27 || r < 7 || along - across < 1) continue;
            const rim = r > 24.5;
            const light = (ax + ay) / 54;
            px(x, y, rim ? tone(GOLD, 0.6 - light * 0.8) : r > 23.3 ? C[0] : tone(C, 0.6 - light * 0.6 + (r > 21 ? 0.2 : 0)));
          }
        }
      });
      icon[i](34 + dx * 17 + ox, 34 + dy * 17 + oy);
      if (on && u > 1) sparkle(34 + dx * 22 + ox + dy * 10, 34 + dy * 22 + oy - dx * 10, u % 4 < 2 ? 2 : 1, "#fff09a");
    };
    for (let i = 0; i < 4; i++) if (i !== sel) sector(i);
    sector(sel);
    part(() => { ell(34, 34, 7.5, 7.5, GOLD); });
    part(() => { ell(34, 34, 4.5, 4.5, R("1c5c9c 2a86cc 55bdf0 cdefff")); });
    px(32, 32, "#ffffff"); px(33, 32, "#ffffff");
    const [dx, dy] = dirs[sel];
    part(() => { poly([[34 + dx * 10, 34 + dy * 10], [34 + dx * 6 + dy * 3, 34 + dy * 6 - dx * 3], [34 + dx * 6 - dy * 3, 34 + dy * 6 + dx * 3]], "#fff6ae"); });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    autoLine = true;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return weapon_wheel_16bit;
},
function(){
const ornate_scabbard_16bit = (() => {
  // 宝石を散らした剣の鞘
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#5c0f24", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c",
    f: "#6e3a12", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a",
    l: "#3e2018", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a",
    q: "#17204e", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff",
    v: "#123826", w: "#1e5c34", x: "#33883c", y: "#5fb84a", z: "#a8e26a",
    A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff",
    G: "#9c5438", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4",
    L: "#37185c", M: "#5c2c96", N: "#8e4ed0", O: "#c490ff",
    P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8",
    T: "#c85418", U: "#f5841f", V: "#ffb452",
    X: "#e8708c", Y: "#ffb0bc", Z: "#7ff0ff"
  };
  const RGB = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c);
  }
  // shaded ellipse; ramp goes dark to light, a single letter paints flat
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor((v * 0.85 + 0.12) * n), 0, n - 1)];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      const mx = (x - cx) / Math.max(0.5, rx - th), my = (y - cy) / Math.max(0.5, ry - th);
      return mx * mx + my * my >= 1 ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // thick segment; a ramp string is shaded like a rod, a callback gets (x, y, t, side)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.15) return null;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (typeof c === "function") return c(x, y, t, side);
      if (c.length === 1) return c;
      return c[clamp(Math.floor((0.55 + 0.5 * side) * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function path(pts, c) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c);
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    area(a, b, e, h, (x, y) => {
      const lx = x + 0.01, ly = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // upright cylinder shading
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, x0 = Math.round(x);
    rect(x, y, w, h, (px0) => {
      const u = (px0 - x0 + 0.5) / Math.round(w);
      return ramp[clamp(Math.floor(Math.max(0, Math.cos((u - 0.32) * 2.2)) * n), 0, n - 1)];
    });
  }
  // separate part with its own outline, optionally rotated and moved
  function layer(fn, o) {
    o = o || {};
    const base = g, tmp = new Array(S * S).fill("");
    g = tmp; fn(); g = base;
    const a = o.a || 0, tx = o.tx || 0, ty = o.ty || 0;
    let out = tmp;
    if (a || tx || ty) {
      out = new Array(S * S).fill("");
      const ca = Math.cos(a), sa = Math.sin(a), ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const dx = x - ox - tx, dy = y - oy - ty;
          const sx = Math.round(ox + dx * ca + dy * sa), sy = Math.round(oy - dx * sa + dy * ca);
          if (sx >= 0 && sy >= 0 && sx < S && sy < S) out[y * S + x] = tmp[sy * S + sx];
        }
      }
    }
    const oc = o.oc === undefined ? "K" : o.oc;
    if (oc) {
      for (let i = 0; i < S * S; i++) {
        if (!out[i] && base[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) base[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (out[i]) base[i] = out[i];
  }
  // pixels laid over the finished outline (particles and glints)
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    dot(x, y, core || "F");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core || "F";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const x0 = 47, y0 = 12, x1 = 14, y1 = 56;
    const at = (t, s) => [lerp(x0, x1, t) + 0.8 * s, lerp(y0, y1, t) + 0.6 * s];
    seg(x0, y0, x1, y1, 6, 4.2, "qrrsst");
    // gold arabesque winding along the sheath
    for (let k = 0; k <= 100; k++) {
      const t = 0.1 + 0.74 * k / 100, w = 2.8 * Math.sin(t * 38);
      const p = at(t, w);
      px(p[0], p[1], w < 0 ? "j" : "h");
      if (k % 13 === 6) { const q = at(t, -w * 0.9); px(q[0], q[1], "i"); px(q[0] + 1, q[1], "g"); }
    }
    const band = (t, len, r) => layer(() => {
      const a = at(t, 0), b = at(t + len, 0);
      seg(a[0], a[1], b[0], b[1], r, r, "fghij");
    });
    band(0.0, 0.06, 6.5);
    band(0.4, 0.04, 6);
    band(0.9, 0.1, 4.6);
    layer(() => { ell(50, 9, 5.5, 4, "ghij"); ell(50.5, 8.5, 2.5, 1.5, "K"); });
    // gems light up in turn
    const lit = Math.floor(f / 12) % 4;
    const gems = [0.16, 0.29, 0.57, 0.73];
    gems.forEach((t, k) => {
      const p = at(t, 0);
      layer(() => { ell(p[0], p[1], 3, 3, k === lit ? "cdee" : "abcd"); px(p[0] - 1, p[1] - 1, "Y"); }, { oc: "i" });
      if (k === lit) spark(Math.round(p[0]) - 1, Math.round(p[1]) - 1, f % 12 > 3 && f % 12 < 9 ? 3 : 2, "j");
    });
    // cord and swaying tassel
    const sw = Math.sin(f / N * TAU) * 3;
    const k = at(0.42, 1);
    layer(() => {
      seg(k[0], k[1], k[0] + 9, k[1] + 5, 1.4, 1.4, "TUV");
      seg(k[0] + 9, k[1] + 5, k[0] + 12 + sw * 0.5, k[1] + 15, 1.4, 1.4, "TUV");
      seg(k[0], k[1], k[0] + 4 + sw * 0.3, k[1] + 12, 1.2, 1.2, "TUV");
    });
    layer(() => { ell(k[0], k[1], 3, 3, "bcde"); });
    const tx = k[0] + 12 + sw * 0.5, ty = k[1] + 16;
    layer(() => {
      poly([[tx - 2, ty], [tx + 3, ty], [tx + 6 + sw, ty + 13], [tx - 5 + sw, ty + 13]], (x, y) => {
        const u = x - tx - sw * (y - ty) / 13;
        return (Math.round(u) & 1) ? "c" : u < 0 ? "e" : "d";
      });
      ell(tx + 0.5, ty, 3, 2.5, "ghij");
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    flush();
    return canvas;
  };
})();
return ornate_scabbard_16bit;
},
function(){
const emergency_stop_16bit = (() => {
  // 赤い非常停止ボタン
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#5c0f24", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c",
    f: "#6e3a12", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a",
    l: "#3e2018", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a",
    q: "#17204e", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff",
    v: "#123826", w: "#1e5c34", x: "#33883c", y: "#5fb84a", z: "#a8e26a",
    A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff",
    G: "#9c5438", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4",
    L: "#37185c", M: "#5c2c96", N: "#8e4ed0", O: "#c490ff",
    P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8",
    T: "#c85418", U: "#f5841f", V: "#ffb452",
    X: "#e8708c", Y: "#ffb0bc", Z: "#7ff0ff"
  };
  const RGB = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c);
  }
  // shaded ellipse; ramp goes dark to light, a single letter paints flat
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor((v * 0.85 + 0.12) * n), 0, n - 1)];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      const mx = (x - cx) / Math.max(0.5, rx - th), my = (y - cy) / Math.max(0.5, ry - th);
      return mx * mx + my * my >= 1 ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // thick segment; a ramp string is shaded like a rod, a callback gets (x, y, t, side)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.15) return null;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (typeof c === "function") return c(x, y, t, side);
      if (c.length === 1) return c;
      return c[clamp(Math.floor((0.55 + 0.5 * side) * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function path(pts, c) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c);
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    area(a, b, e, h, (x, y) => {
      const lx = x + 0.01, ly = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // upright cylinder shading
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, x0 = Math.round(x);
    rect(x, y, w, h, (px0) => {
      const u = (px0 - x0 + 0.5) / Math.round(w);
      return ramp[clamp(Math.floor(Math.max(0, Math.cos((u - 0.32) * 2.2)) * n), 0, n - 1)];
    });
  }
  // separate part with its own outline, optionally rotated and moved
  function layer(fn, o) {
    o = o || {};
    const base = g, tmp = new Array(S * S).fill("");
    g = tmp; fn(); g = base;
    const a = o.a || 0, tx = o.tx || 0, ty = o.ty || 0;
    let out = tmp;
    if (a || tx || ty) {
      out = new Array(S * S).fill("");
      const ca = Math.cos(a), sa = Math.sin(a), ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const dx = x - ox - tx, dy = y - oy - ty;
          const sx = Math.round(ox + dx * ca + dy * sa), sy = Math.round(oy - dx * sa + dy * ca);
          if (sx >= 0 && sy >= 0 && sx < S && sy < S) out[y * S + x] = tmp[sy * S + sx];
        }
      }
    }
    const oc = o.oc === undefined ? "K" : o.oc;
    if (oc) {
      for (let i = 0; i < S * S; i++) {
        if (!out[i] && base[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) base[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (out[i]) base[i] = out[i];
  }
  // pixels laid over the finished outline (particles and glints)
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    dot(x, y, core || "F");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core || "F";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    let dy = 0;
    if (f >= 8 && f < 12) dy = Math.round(7 * ease(span(f, 7, 11)));
    else if (f >= 12 && f < 34) dy = 7;
    else if (f === 34) dy = 3;
    else if (f === 35) dy = -2;
    else if (f === 36) dy = -3;
    else if (f === 37) dy = -2;
    else if (f === 38) dy = 1;
    const held = f >= 11 && f < 34;
    // yellow housing
    poly([[13, 35], [54, 35], [60, 47], [7, 47]], (x, y) => y < 39 ? "i" : "j");
    rect(7, 47, 54, 14, (x, y) => x < 11 ? "j" : x > 54 ? "g" : y > 57 ? "g" : y < 49 ? "i" : (x + y) % 2 && y > 53 ? "h" : "i");
    rect(7, 47, 54, 1, "f");
    for (const s of [[12, 51], [55, 51], [12, 57], [55, 57]]) {
      ell(s[0], s[1], 2, 2, "ABCD");
      px(s[0], s[1], "K");
    }
    // hazard stripes
    layer(() => rect(19, 51, 30, 6, (x, y) => mod(x + y, 8) < 4 ? "A" : "j"));
    // collar with warning light
    const glow = held && (f % 6 < 3);
    layer(() => {
      ell(34, 41, 23, 7.5, "ABCD");
      ring(34, 41, 21, 6.5, 2.6, held ? (glow ? "e" : "d") : "a");
    });
    layer(() => cyl(27, 28 + dy, 15, 13 - dy, "ABCDE"));
    layer(() => {
      const cy = 21 + dy;
      ell(34, cy + 5, 18, 7, "aabbc");
      ell(34, cy, 18, 11, "abcdde");
      ell(26, cy - 5, 5, 2.5, "e");
      px(23, cy - 5, "Y"); px(24, cy - 6, "Y"); px(25, cy - 6, "F");
      // turning arrows
      const turn = f >= 24 && f < 34 ? ease(span(f, 24, 33)) * (TAU / 2) : 0;
      for (let k = 0; k < 2; k++) {
        const base = turn + k * TAU / 2 + 0.3;
        for (let a = 0; a <= 1.5; a += 0.07) px(34 + 11 * Math.cos(base + a), cy + 5.5 * Math.sin(base + a), "S");
        const ex = 34 + 11 * Math.cos(base + 1.5), ey = cy + 5.5 * Math.sin(base + 1.5);
        rect(ex - 1, ey - 1, 3, 3, "S");
      }
    });
    if (held) {
      const r = f % 6 < 3 ? 0 : 2;
      for (const [x, y, ux, uy] of [[11, 37, -1, 0], [57, 37, 1, 0], [13, 30, -1, -1], [55, 30, 1, -1]]) {
        for (let k = 0; k < 4; k++) {
          const qx = x + ux * (k + r - 2), qy = y + uy * (k + r - 2);
          dot(qx, qy, "d"); dot(qx, qy + 1, "c");
        }
      }
    }
    if (f >= 35 && f < 42) {
      const r = f - 34;
      for (const [x, y, ux] of [[13, 16, -1], [55, 16, 1]]) spark(x + ux * (r >> 1), y - (r >> 1), r < 4 ? 3 : 2, "i");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    flush();
    return canvas;
  };
})();
return emergency_stop_16bit;
},
function(){
const snowy_bus_stop_16bit = (() => {
  // 雪夜の待合小屋
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#5c0f24", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c",
    f: "#6e3a12", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a",
    l: "#3e2018", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a",
    q: "#17204e", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff",
    v: "#123826", w: "#1e5c34", x: "#33883c", y: "#5fb84a", z: "#a8e26a",
    A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff",
    G: "#9c5438", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4",
    L: "#37185c", M: "#5c2c96", N: "#8e4ed0", O: "#c490ff",
    P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8",
    T: "#c85418", U: "#f5841f", V: "#ffb452",
    X: "#e8708c", Y: "#ffb0bc", Z: "#7ff0ff"
  };
  const RGB = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c);
  }
  // shaded ellipse; ramp goes dark to light, a single letter paints flat
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor((v * 0.85 + 0.12) * n), 0, n - 1)];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      const mx = (x - cx) / Math.max(0.5, rx - th), my = (y - cy) / Math.max(0.5, ry - th);
      return mx * mx + my * my >= 1 ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // thick segment; a ramp string is shaded like a rod, a callback gets (x, y, t, side)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.15) return null;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (typeof c === "function") return c(x, y, t, side);
      if (c.length === 1) return c;
      return c[clamp(Math.floor((0.55 + 0.5 * side) * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function path(pts, c) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c);
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    area(a, b, e, h, (x, y) => {
      const lx = x + 0.01, ly = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // upright cylinder shading
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, x0 = Math.round(x);
    rect(x, y, w, h, (px0) => {
      const u = (px0 - x0 + 0.5) / Math.round(w);
      return ramp[clamp(Math.floor(Math.max(0, Math.cos((u - 0.32) * 2.2)) * n), 0, n - 1)];
    });
  }
  // separate part with its own outline, optionally rotated and moved
  function layer(fn, o) {
    o = o || {};
    const base = g, tmp = new Array(S * S).fill("");
    g = tmp; fn(); g = base;
    const a = o.a || 0, tx = o.tx || 0, ty = o.ty || 0;
    let out = tmp;
    if (a || tx || ty) {
      out = new Array(S * S).fill("");
      const ca = Math.cos(a), sa = Math.sin(a), ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const dx = x - ox - tx, dy = y - oy - ty;
          const sx = Math.round(ox + dx * ca + dy * sa), sy = Math.round(oy - dx * sa + dy * ca);
          if (sx >= 0 && sy >= 0 && sx < S && sy < S) out[y * S + x] = tmp[sy * S + sx];
        }
      }
    }
    const oc = o.oc === undefined ? "K" : o.oc;
    if (oc) {
      for (let i = 0; i < S * S; i++) {
        if (!out[i] && base[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) base[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (out[i]) base[i] = out[i];
  }
  // pixels laid over the finished outline (particles and glints)
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    dot(x, y, core || "F");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core || "F";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f / N;
    // snow mound
    ell(34, 56, 28, 6, "CDEEF");
    // shelter walls
    rect(11, 24, 32, 30, (x) => mod(x, 5) === 0 ? "l" : mod(x, 5) === 1 ? "o" : "n");
    rect(11, 24, 32, 4, "m");
    // back opening with distant headlights
    rect(17, 30, 20, 13, "m");
    rect(18, 31, 18, 11, (x, y) => y > 38 ? "r" : "q");
    const near = f / N;
    const cx = Math.round(30 - 4 * near), cy = Math.round(36 + 3 * near), gap = Math.round(1 + 5 * near);
    for (const sx of [cx - gap, cx + gap]) {
      if (near < 0.3) px(sx, cy, "j");
      else if (near < 0.65) { ell(sx, cy, 1.5, 1.5, "i"); px(sx, cy, "F"); }
      else { ell(sx, cy, 2.3, 2.3, "i"); ell(sx, cy, 1, 1, "F"); px(sx - 3, cy, "j"); px(sx + 3, cy, "j"); }
    }
    rect(26, 31, 1, 11, "m");
    // posts and bench
    layer(() => { cyl(9, 24, 4, 32, "lmnop"); cyl(41, 24, 4, 32, "lmnop"); });
    layer(() => {
      rect(14, 46, 26, 4, (x, y) => y === 46 ? "p" : y === 49 ? "m" : "o");
      rect(16, 50, 3, 6, "m"); rect(35, 50, 3, 6, "m");
    });
    // roof with snow load
    const thick = Math.round(1.5 * Math.sin(t * TAU - 1.2));
    layer(() => {
      poly([[5, 27], [13, 17], [41, 17], [49, 27]], (x, y) => y > 24 ? "a" : mod(x, 4) === 0 ? "b" : "c");
      rect(5, 26, 45, 2, "l");
    });
    layer(() => {
      poly([[7, 23], [13, 15 - thick], [41, 15 - thick], [47, 23]], (x, y) => y < 18 ? "F" : y > 21 ? "D" : "E");
      ell(19, 16 - thick, 8, 4, "DEFF");
      ell(33, 16 - thick, 10, 4.5, "DEFF");
      for (let x = 10; x <= 44; x += 7) ell(x, 23, 4, 2, "DEEF");
    });
    // lamp
    layer(() => { cyl(54, 22, 3, 34, "ABCD"); rect(52, 54, 7, 3, "B"); });
    layer(() => {
      rect(51, 15, 9, 9, (x, y) => x < 54 ? "i" : x > 56 ? "h" : "j");
      rect(55, 15, 1, 9, "g");
      poly([[48, 16], [55, 10], [63, 16]], "A");
      rect(52, 24, 7, 2, "B");
    });
    layer(() => ell(55, 12, 5, 2, "DEF"));
    const fl = f % 16 < 8 ? 0 : 1;
    dot(48, 19, "i"); dot(62, 19, "i"); dot(49 - fl, 24, "j"); dot(61 + fl, 24, "j"); dot(55, 28 + fl, "j");
    // large falling flakes
    for (let k = 0; k < 13; k++) {
      const y = 6 + mod(k * 17 + f * (k % 3 === 0 ? 2 : 1), 48);
      const x = 6 + mod(k * 23, 55) + Math.round(1.6 * Math.sin(t * TAU + k));
      dot(x, y, "F");
      if (k % 2 === 0) { dot(x - 1, y, "u"); dot(x + 1, y, "u"); dot(x, y - 1, "u"); dot(x, y + 1, "t"); }
      else { dot(x + 1, y, "u"); dot(x, y + 1, "u"); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    flush();
    return canvas;
  };
})();
return snowy_bus_stop_16bit;
},
function(){
const rolling_log_16bit = (() => {
  // くるくる回る丸太足場
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#5c0f24", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c",
    f: "#6e3a12", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a",
    l: "#3e2018", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a",
    q: "#17204e", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff",
    v: "#123826", w: "#1e5c34", x: "#33883c", y: "#5fb84a", z: "#a8e26a",
    A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff",
    G: "#9c5438", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4",
    L: "#37185c", M: "#5c2c96", N: "#8e4ed0", O: "#c490ff",
    P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8",
    T: "#c85418", U: "#f5841f", V: "#ffb452",
    X: "#e8708c", Y: "#ffb0bc", Z: "#7ff0ff"
  };
  const RGB = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c);
  }
  // shaded ellipse; ramp goes dark to light, a single letter paints flat
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor((v * 0.85 + 0.12) * n), 0, n - 1)];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      const mx = (x - cx) / Math.max(0.5, rx - th), my = (y - cy) / Math.max(0.5, ry - th);
      return mx * mx + my * my >= 1 ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // thick segment; a ramp string is shaded like a rod, a callback gets (x, y, t, side)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.15) return null;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (typeof c === "function") return c(x, y, t, side);
      if (c.length === 1) return c;
      return c[clamp(Math.floor((0.55 + 0.5 * side) * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function path(pts, c) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c);
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    area(a, b, e, h, (x, y) => {
      const lx = x + 0.01, ly = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // upright cylinder shading
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, x0 = Math.round(x);
    rect(x, y, w, h, (px0) => {
      const u = (px0 - x0 + 0.5) / Math.round(w);
      return ramp[clamp(Math.floor(Math.max(0, Math.cos((u - 0.32) * 2.2)) * n), 0, n - 1)];
    });
  }
  // separate part with its own outline, optionally rotated and moved
  function layer(fn, o) {
    o = o || {};
    const base = g, tmp = new Array(S * S).fill("");
    g = tmp; fn(); g = base;
    const a = o.a || 0, tx = o.tx || 0, ty = o.ty || 0;
    let out = tmp;
    if (a || tx || ty) {
      out = new Array(S * S).fill("");
      const ca = Math.cos(a), sa = Math.sin(a), ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const dx = x - ox - tx, dy = y - oy - ty;
          const sx = Math.round(ox + dx * ca + dy * sa), sy = Math.round(oy - dx * sa + dy * ca);
          if (sx >= 0 && sy >= 0 && sx < S && sy < S) out[y * S + x] = tmp[sy * S + sx];
        }
      }
    }
    const oc = o.oc === undefined ? "K" : o.oc;
    if (oc) {
      for (let i = 0; i < S * S; i++) {
        if (!out[i] && base[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) base[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (out[i]) base[i] = out[i];
  }
  // pixels laid over the finished outline (particles and glints)
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    dot(x, y, core || "F");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core || "F";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f / N;
    const roll = t * TAU;
    const bob = Math.round(Math.sin(t * TAU * 2));
    // water
    ell(34, 48, 27, 12, "rsst");
    for (let k = 0; k < 9; k++) {
      const x = 9 + mod(k * 19 + f, 46), y = 44 + (k * 5) % 13;
      if (Math.pow((x + 2 - 34) / 27, 2) + Math.pow((y - 48) / 11, 2) < 1) { line(x, y, x + 3, y, "u"); px(x + 4, y + 1, "t"); }
    }
    layer(() => {
      const cy = 31 + bob, r = 14;
      // bark, grooves travel around the trunk
      rect(16, cy - r, 40, r * 2 + 1, (x, y) => {
        const v = clamp((y - cy) / r, -1, 1), th = Math.asin(v);
        const jag = Math.sin(x * 0.55) * 0.16 + Math.sin(x * 0.23 + 2) * 0.12;
        const u = mod((th - roll + jag) / (TAU / 10), 1);
        let sh = v < -0.65 ? 3 : v < -0.15 ? 4 : v < 0.35 ? 3 : v < 0.72 ? 2 : 1;
        if (u < 0.24) sh = Math.max(0, sh - 2);
        else if (u < 0.42) sh = Math.min(4, sh + 1);
        return "lmnop"[sh];
      });
      ell(56, cy, 5, 14, "lmnn");
      // knot riding the rotation
      const kt = mod(roll + 1, TAU);
      if (Math.cos(kt) > 0.2) {
        ell(40, cy + Math.sin(kt) * 11, 3.5, 2.6 * Math.cos(kt), "m");
        ell(40, cy + Math.sin(kt) * 11, 1.5, 1.2, "l");
      }
      // moss tuft
      if (Math.cos(roll + 3.6) > 0.3) ell(27, cy + Math.sin(roll + 3.6) * 11, 3.5, 2 * Math.cos(roll + 3.6), "xyz");
    });
    layer(() => {
      const cy = 31 + bob;
      ell(16, cy, 9, 14.5, "m");
      ell(16, cy, 7.5, 12.5, "p");
      ring(16, cy, 6, 10, 1.3, "o");
      ring(16, cy, 3.5, 6, 1.2, "n");
      ell(16, cy, 1.2, 2, "m");
      for (let k = 0; k < 3; k++) {
        const a = roll + k * TAU / 3;
        line(16 + Math.cos(a) * 1.5, cy + Math.sin(a) * 2.5, 16 + Math.cos(a) * (k ? 4.5 : 7), cy + Math.sin(a) * (k ? 8 : 12), "n");
      }
      px(12, cy - 8, "S"); px(11, cy - 7, "S"); px(11, cy - 6, "S");
    });
    // water line lapping over the trunk
    layer(() => {
      for (let x = 9; x <= 59; x++) {
        const h = Math.round(Math.sin(x * 0.45 + roll * 2) * 1.3);
        const top = 43 + h + bob;
        rect(x, top, 1, 6 - h, (qx, y) => y === top ? "F" : y === top + 1 ? "u" : "t");
      }
    }, { oc: "r" });
    for (let k = 0; k < 10; k++) {
      const p = mod(f + k * 5, 16) / 16;
      const side = k % 2 ? 1 : -1;
      const x = 34 + side * (18 + (k % 5) * 1.2 + p * 4);
      const y = 43 - Math.sin(p * Math.PI) * (7 + (k % 3) * 4);
      dot(x, y, "u"); dot(x, y - 1, "F"); if (k % 3 === 0) { dot(x + 1, y, "t"); dot(x, y + 1, "t"); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    flush();
    return canvas;
  };
})();
return rolling_log_16bit;
},
function(){
const garden_gnome_16bit = (() => {
  // 庭の小人の置き物
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#5c0f24", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c",
    f: "#6e3a12", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a",
    l: "#3e2018", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a",
    q: "#17204e", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff",
    v: "#123826", w: "#1e5c34", x: "#33883c", y: "#5fb84a", z: "#a8e26a",
    A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff",
    G: "#9c5438", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4",
    L: "#37185c", M: "#5c2c96", N: "#8e4ed0", O: "#c490ff",
    P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8",
    T: "#c85418", U: "#f5841f", V: "#ffb452",
    X: "#e8708c", Y: "#ffb0bc", Z: "#7ff0ff"
  };
  const RGB = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c);
  }
  // shaded ellipse; ramp goes dark to light, a single letter paints flat
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor((v * 0.85 + 0.12) * n), 0, n - 1)];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      const mx = (x - cx) / Math.max(0.5, rx - th), my = (y - cy) / Math.max(0.5, ry - th);
      return mx * mx + my * my >= 1 ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // thick segment; a ramp string is shaded like a rod, a callback gets (x, y, t, side)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.15) return null;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (typeof c === "function") return c(x, y, t, side);
      if (c.length === 1) return c;
      return c[clamp(Math.floor((0.55 + 0.5 * side) * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function path(pts, c) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c);
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    area(a, b, e, h, (x, y) => {
      const lx = x + 0.01, ly = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // upright cylinder shading
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, x0 = Math.round(x);
    rect(x, y, w, h, (px0) => {
      const u = (px0 - x0 + 0.5) / Math.round(w);
      return ramp[clamp(Math.floor(Math.max(0, Math.cos((u - 0.32) * 2.2)) * n), 0, n - 1)];
    });
  }
  // separate part with its own outline, optionally rotated and moved
  function layer(fn, o) {
    o = o || {};
    const base = g, tmp = new Array(S * S).fill("");
    g = tmp; fn(); g = base;
    const a = o.a || 0, tx = o.tx || 0, ty = o.ty || 0;
    let out = tmp;
    if (a || tx || ty) {
      out = new Array(S * S).fill("");
      const ca = Math.cos(a), sa = Math.sin(a), ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const dx = x - ox - tx, dy = y - oy - ty;
          const sx = Math.round(ox + dx * ca + dy * sa), sy = Math.round(oy - dx * sa + dy * ca);
          if (sx >= 0 && sy >= 0 && sx < S && sy < S) out[y * S + x] = tmp[sy * S + sx];
        }
      }
    }
    const oc = o.oc === undefined ? "K" : o.oc;
    if (oc) {
      for (let i = 0; i < S * S; i++) {
        if (!out[i] && base[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) base[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (out[i]) base[i] = out[i];
  }
  // pixels laid over the finished outline (particles and glints)
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    dot(x, y, core || "F");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core || "F";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f / N;
    const tilt = 0.2 * ease(span(f, 6, 14)) - 0.2 * ease(span(f, 28, 36));
    // stone base
    ell(32, 57, 21, 5, "ABCD");
    // boots
    layer(() => { ell(24, 54, 8, 4.5, "lmno"); ell(40, 54, 8, 4.5, "lmno"); });
    // coat
    layer(() => {
      poly([[22, 33], [43, 33], [48, 53], [17, 53]], (x) => x < 23 ? "t" : x < 34 ? "s" : x < 43 ? "r" : "q");
      rect(19, 47, 28, 3, "m");
      rect(29, 46, 6, 5, "i"); rect(31, 48, 2, 1, "f");
    });
    layer(() => { seg(22, 36, 17, 45, 4, 3.5, "rst"); });
    layer(() => ell(17, 46, 3.2, 3.2, "HIJ"));
    // head, hat and beard tilt together
    layer(() => {
      layer(() => ell(32, 27, 11, 9, "HIIJ"));
      layer(() => {
        poly([[20, 27], [24, 31], [32, 29], [40, 31], [44, 27], [43, 37], [37, 43], [32, 48], [27, 43], [21, 37]], (x, y) => {
          if (mod(x * 2 + (y >> 1), 7) === 0 && y > 33) return "D";
          return x < 30 ? "F" : x < 39 ? "E" : "D";
        });
      });
      layer(() => { ell(28, 31, 4.5, 2.5, "DEFF"); ell(36, 31, 4.5, 2.5, "DEFF"); }, { oc: "C" });
      layer(() => ell(32, 28.5, 3.2, 2.8, "HXY"));
      const blink = f % 48 === 40 || f % 48 === 41;
      for (const ex of [27, 36]) {
        if (blink) rect(ex, 25, 3, 1, "K");
        else { rect(ex, 23, 2, 3, "K"); px(ex, 23, "F"); }
        rect(ex - 1, 21, 4, 1, "E");
      }
      px(24, 28, "X"); px(25, 28, "X"); px(39, 28, "X"); px(40, 28, "X");
      layer(() => {
        poly([[19, 22], [25, 13], [31, 6], [37, 4], [43, 8], [38, 9], [41, 15], [45, 22]], (x, y) => {
          const u = x - 32 + (y - 14) * 0.25;
          return u < -5 ? "e" : u < 0 ? "d" : u < 7 ? "c" : "b";
        });
        ell(32, 21, 13.5, 2.8, "abcd");
        line(25, 17, 29, 11, "e"); px(30, 10, "Y");
      });
    }, { a: tilt, ox: 32, oy: 33 });
    // raised arm with lamp
    layer(() => seg(42, 36, 49, 39, 4, 3.5, "rst"));
    const glow = 0.5 + 0.5 * Math.sin(t * TAU * 3);
    layer(() => {
      line(48, 37, 54, 34, "B"); line(54, 34, 58, 38, "B");
      poly([[48, 40], [53, 35], [59, 40]], "g");
      rect(49, 40, 10, 11, (x, y) => x === 49 || x === 58 || x === 53 ? "g" : glow > 0.6 ? (x < 56 && y < 49 ? "F" : "j") : glow > 0.25 ? "j" : "i");
      rect(48, 50, 12, 3, "h");
      ell(54, 45.5, 2, 3, glow > 0.4 ? "F" : "j");
    });
    layer(() => ell(48, 39, 3, 3, "HIJ"));
    if (glow > 0.55) {
      for (const [x, y] of [[62, 45], [45, 45], [61, 34], [61, 56], [47, 57]]) dot(x, y, "i");
      spark(60, 33, 2, "i", "j");
    }
    if (f >= 16 && f < 28) spark(14, 14 + ((f >> 2) & 1), f % 4 < 2 ? 3 : 2, "i");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    flush();
    return canvas;
  };
})();
return garden_gnome_16bit;
}
]);
