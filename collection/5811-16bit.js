window.pixelBatch("5811-16bit",[
function(){
const midwife_16bit = (() => {
  // 赤子を抱く助産師
  const S = 72, DX = 2, DY = 3;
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
    const ROSE = R("b46078 d8849a f2a8b8 ffc8d2 ffe4e8");
    const SKIN = R("c9825e e8a87c f8c8a0 ffe0c0");
    const HAIR = R("2e1a1c 4a2a24 6c3e2e 8e5a3c");
    const CLOTH = R("aab4d0 cfd8ea eef3fc ffffff");
    const rock = Math.round(2.2 * Math.sin(ph * 2));
    const tilt = Math.round(Math.sin(ph * 2));
    const hx = 33 + Math.round(rock * 0.5);
    part(() => { ell(hx + 1, 7, 7, 4.5, HAIR); });
    part(() => { poly([[24, 33], [43, 33], [47, 43], [52, 59], [15, 59], [20, 43]], ROSE); });
    line(27, 48, 24, 58, ROSE[1]); line(40, 48, 44, 58, ROSE[1]); line(34, 52, 34, 58, ROSE[1]);
    part(() => { ell(26, 60, 5, 2.5, HAIR); ell(42, 60, 5, 2.5, HAIR); });
    part(() => { ell(hx, 20, 14, 13, HAIR); });
    part(() => { ell(hx, 22, 11.5, 11, SKIN); });
    part(() => {
      poly([[hx - 13, 21], [hx - 12, 13], [hx - 5, 8], [hx + 5, 8], [hx + 12, 13], [hx + 13, 21], [hx + 9, 15], [hx + 2, 14], [hx - 1, 17], [hx - 3, 14], [hx - 9, 17]], HAIR);
    }, HAIR[0]);
    curve(hx - 8, 12, hx - 4, 9, hx + 2, 10, HAIR[3]);
    rect(hx - 4, 9, 9, 2, ROSE[3]);
    for (const s of [-1, 1]) {
      const ex = hx + s * 5 + (s < 0 ? 0 : 0);
      curve(ex - 2, 23, ex, 21, ex + 2, 23, LINE);
      rect(ex + s * 2 - 1, 26, 3, 2, "#ff9c96");
      line(ex - 2, 19, ex + 2, 19 - 0, HAIR[2]);
    }
    curve(hx - 2, 28, hx, 30, hx + 2, 28, "#a8404a");
    px(hx, 25, SKIN[1]);
    part(() => { poly([[hx - 5, 33], [hx, 37], [hx + 5, 33]], CLOTH[2]); });
    const bx = 34 + rock, by = 43 + Math.abs(tilt) - 1;
    part(() => { seg(23, 36, 18, 46 + tilt, 4.5, 4, ROSE); });
    part(() => { seg(45, 36, 50, 45 - tilt, 4.5, 4, ROSE); });
    part(() => { ell(bx + 2, by + 3 - tilt, 16, 7.5, CLOTH); poly([[bx + 12, by - 2], [bx + 21, by + 3], [bx + 15, by + 8]], CLOTH); });
    curve(bx - 4, by - 2 - tilt, bx + 4, by + 8, bx + 15, by, CLOTH[0]);
    curve(bx - 1, by + 9 - tilt, bx + 7, by + 4, bx + 17, by + 6, CLOTH[0]);
    part(() => { ell(bx - 11, by - 1 + tilt, 8, 7.5, CLOTH); });
    part(() => { ell(bx - 10, by - 1 + tilt, 5.5, 5.5, R("d88c70 f4b094 ffcab0 ffe2cc")); });
    const fy = by - 1 + tilt;
    line(bx - 13, fy - 1, bx - 11, fy - 1, LINE); line(bx - 9, fy - 1, bx - 7, fy - 1, LINE);
    px(bx - 10, fy + 2, "#b8485a"); px(bx - 13, fy + 1, "#ff9c96"); px(bx - 7, fy + 1, "#ff9c96");
    line(bx - 11, fy - 5, bx - 9, fy - 6, HAIR[2]);
    const wave = [0, 1, 2, 3, 2, 1][Math.floor(t / 4) % 6];
    part(() => { seg(bx - 2, by + 1, bx - 1 + Math.floor(wave / 2), by - 4 - wave, 1.6, 1.6, SKIN); ell(bx - 1 + Math.floor(wave / 2), by - 4 - wave, 2, 2, SKIN); });
    part(() => { seg(18, 46 + tilt, bx - 6, by + 8, 3.6, 3, ROSE); ell(bx - 4, by + 8, 3.5, 2.8, SKIN); });
    part(() => { seg(50, 45 - tilt, bx + 10, by + 8 - tilt, 3.6, 3, ROSE); ell(bx + 8, by + 9 - tilt, 3.5, 2.8, SKIN); });
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48;
      const x = [11, 55, 50][k] + Math.round(2 * Math.sin(q * 7)), y = 36 - q * 24;
      glint(x - 1, y, "#ff7c9c"); glint(x + 1, y, "#ff7c9c"); glint(x, y + 1, "#ff7c9c"); glint(x - 1, y - 1, "#ffb0c4"); glint(x + 1, y - 1, "#ff7c9c"); glint(x, y, "#ffb0c4");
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
return midwife_16bit;
},
function(){
const toyama_medicine_box_16bit = (() => {
  // 置き薬の柳行李
  const S = 74, DX = 0, DY = 5;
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
    const CANE = R("6e431c 946029 bb8438 d9a851 efca78");
    const PAPER = [R("a81e30 dc3a40 ff6c60"), R("1c5c9c 2e86c8 5cb4ee"), R("b87c0c f0ac18 ffd852"), R("2a7840 3ca458 6cd07c"), R("c8c0b0 ece6d8 fffcf2")];
    const u = (t + 18) % 48;
    const lift = u < 8 ? 0 : u < 14 ? Math.round((u - 8) * 1.7) : u < 36 ? 10 : u < 42 ? Math.round((42 - u) * 1.7) : 0;
    const weave = (x0, y0, w, h) => {
      part(() => {
        rect(x0, y0, w, h, (x, y) => {
          const a = Math.floor((x - x0) / 3), b = Math.floor((y - y0) / 2);
          const k = (a + b) % 2 ? 2 : 1;
          const lit = x - x0 < 3 ? 1 : x - x0 > w - 6 ? -1 : 0;
          return CANE[k + lit + ((x - x0) % 3 === 0 ? 0 : 1) - ((y - y0) % 2 ? 1 : 0)] || CANE[0];
        });
      });
      part(() => { rect(x0 - 1, y0, w + 2, 2, CANE[4]); }, CANE[0]);
    };
    weave(9, 49, 44, 13);
    weave(9, 37, 44, 12);
    part(() => { poly([[53, 38], [57, 34], [57, 58], [53, 61]], CANE[0]); });
    const bags = (y) => {
      const list = [[11, 0, 0], [19, -3, 1], [27, 0, 2], [35, -2, 3], [43, 0, 4]];
      for (const [x, dy, c] of list) {
        part(() => { rect(x, y + dy, 8, 13 - dy, PAPER[c]); });
        rect(x + 2, y + dy + 2, 4, 5, c === 4 ? PAPER[0][1] : "#fff6e0");
        line(x + 3, y + dy + 3, x + 4, y + dy + 5, c === 4 ? "#fff6e0" : PAPER[c][0]);
      }
    };
    if (lift > 1) bags(37 - lift + 2);
    part(() => { rect(10, 37, 42, 3, CANE[2]); rect(10, 37, 42, 1, CANE[4]); });
    weave(9, 26 - lift, 44, 11);
    part(() => { poly([[53, 27 - lift], [57, 23 - lift], [57, 33 - lift], [53, 36 - lift]], CANE[0]); });
    part(() => { poly([[13, 21 - lift], [56, 21 - lift], [53, 26 - lift], [9, 26 - lift]], CANE.slice(2)); });
    part(() => { rect(24, 21 - lift, 6, 16, R("3c2450 5a3870 7c54a0")); });
    for (const y of [40, 52]) part(() => { rect(24, y, 6, 8, R("3c2450 5a3870 7c54a0")); });
    part(() => { rect(23, 46, 8, 4, R("a86a0c e8a818 ffe058")); });
    const q = (t % 16) / 16;
    const bh = Math.round(Math.sin(q * Math.PI) * 9), sq = q < 0.1 || q > 0.9 ? 1.5 : 0;
    const bx = 56, by = 17 - bh + sq;
    part(() => {
      ell(bx, by, 7 + sq, 7 - sq, (x, y, nx, ny) => {
        const k = Math.floor((Math.atan(nx / Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny))) + 1.6 + ph) / 0.8) % 4;
        const c = [PAPER[0], PAPER[4], PAPER[1], PAPER[2]][(k + 4) % 4];
        return tone(c, 0.62 - nx * 0.3 - ny * 0.45);
      });
    });
    px(bx - 3, by - 3, "#ffffff"); px(bx - 2, by - 3, "#ffffff");
    rect(bx - 1, by - 7 + sq, 3, 1, "#ffe058");
    if (lift >= 8) { if (t % 8 < 4) sparkle(16, 16, 2, "#ffd852"); else sparkle(38, 12, 2, "#ff8a7a"); }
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
return toyama_medicine_box_16bit;
},
function(){
const soot_brush_16bit = (() => {
  // 煙突すす払いブラシ
  const S = 76, DX = 3, DY = 6;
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
    const ROD = R("6e4420 9a6a30 c49248 e8bc6c");
    const BR = R("120e1a 241e2e 3a3248 5c5270 8a7ea0");
    const SOOT = R("2a2634 433d50 5e576e 7e7690");
    const by = Math.round(7 * Math.sin(ph * 2));
    const cx = 37 + Math.round(2 * Math.sin(ph * 2 - 1)), cy = 25 + by;
    const rot = ph * 2;
    const midx = 17 + Math.round(by * -0.6), midy = 44 + Math.round(by * 0.4);
    part(() => {
      let ax = 8, ay = 61;
      for (let k = 1; k <= 8; k++) {
        const q = k / 8, u = 1 - q;
        const x = u * u * 8 + 2 * u * q * midx + q * q * cx, y = u * u * 61 + 2 * u * q * midy + q * q * cy;
        seg(ax, ay, x, y, 1.6, 1.6, ROD);
        ax = x; ay = y;
      }
    });
    part(() => { seg(7, 62, 11, 56, 2.8, 2.8, R("8a2a1c b84428 e46a3c")); });
    part(() => {
      for (let i = 0; i < 22; i++) {
        const a = rot + i * Math.PI / 11, len = 17 + (i % 2) * 2;
        line(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, cx + Math.cos(a - 0.18) * len, cy + Math.sin(a - 0.18) * len, BR[i % 3 === 0 ? 3 : 1]);
        line(cx + Math.cos(a + 0.1) * 8, cy + Math.sin(a + 0.1) * 8, cx + Math.cos(a - 0.08) * len, cy + Math.sin(a - 0.08) * len, BR[2]);
      }
      ell(cx, cy, 12, 12, BR);
    });
    for (let i = 0; i < 16; i++) {
      const a = rot + i * Math.PI / 8;
      line(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, cx + Math.cos(a - 0.3) * 12, cy + Math.sin(a - 0.3) * 12, i % 2 ? BR[0] : BR[3]);
    }
    curve(cx - 10, cy - 3, cx - 8, cy - 10, cx - 1, cy - 11, BR[4]);
    part(() => { ell(cx, cy, 3, 3, R("6a4410 a8741c e0ac38 ffd870")); });
    const puffs = [[45, 0, 1], [30, 12, 0.8], [52, 24, 0.9], [39, 36, 1.1]];
    for (const [x, off, s] of puffs) {
      const q = ((t + off) % 48) / 48, r = (2 + Math.sin(q * Math.PI) * 3.5) * s;
      const px0 = x + Math.round(3 * Math.sin(q * 5)), py0 = 40 + q * 16;
      part(() => { ell(px0, py0, r, r * 0.8, SOOT); ell(px0 + r * 0.9, py0 + 1, r * 0.7, r * 0.6, SOOT); ell(px0 - r * 0.8, py0 + 1, r * 0.6, r * 0.5, SOOT); }, "#1a1624");
    }
    for (let k = 0; k < 10; k++) {
      const q = ((t * 2 + k * 11) % 48) / 48;
      const x = 24 + (k * 13) % 34, y = 30 + q * 30;
      glint(x, y, SOOT[1]); if (k % 3 === 0) glint(x + 1, y, SOOT[2]);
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
return soot_brush_16bit;
},
function(){
const mosaic_tiles_16bit = (() => {
  // 色とりどりのモザイク片
  const S = 70, DX = 1, DY = 1;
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
    const TEAL = R("0e5a66 14868c 26b4ae 7ee6d8");
    const GOLD = R("8a5a0c c88a14 f4bc2c ffee90");
    const WHITE = R("9ea4bc ccd2e4 f0f3fc ffffff");
    const BLUE = R("123a78 1e5ab0 3a86da 90c4ff");
    const sets = { t: TEAL, g: GOLD, w: WHITE, b: BLUE };
    const art = ["..twt..", ".twwwt.", "twwgwwt", "wwgggww", "twwgwwt", "btwwwtb", ".btwtb."];
    const tile = (x, y, c) => {
      x = Math.round(x); y = Math.round(y);
      part(() => { rect(x, y, 5, 5, c[2]); });
      rect(x, y, 4, 1, c[3]); rect(x, y, 1, 4, c[3]); rect(x + 1, y + 4, 4, 1, c[1]); rect(x + 4, y + 1, 1, 4, c[1]); px(x + 4, y + 4, c[0]);
    };
    const cells = [];
    art.forEach((row, j) => {
      for (let i = 0; i < 7; i++) if (row[i] !== ".") cells.push([i, j, row[i]]);
    });
    const heap = [[5, 57], [11, 58], [17, 56], [23, 58], [29, 57], [35, 58], [41, 56], [47, 58], [53, 57], [58, 58], [9, 53], [20, 52], [32, 53], [44, 52], [52, 53], [15, 50], [38, 50], [27, 49]];
    const cols = [TEAL, GOLD, WHITE, BLUE, TEAL, WHITE];
    heap.forEach(([x, y], i) => tile(x, y - (i % 3 === 0 ? 1 : 0), cols[(i * 5 + 1) % 6]));
    const n = cells.length;
    const flying = [];
    cells.forEach(([i, j, c], k) => {
      const order = (k * 17) % n;
      let p = 1;
      if (t >= 30 && t < 36) p = 1 - Math.max(0, Math.min(1, (t - 30 - order / n * 2) / 4));
      else if (t >= 36 || t < 0) p = Math.max(0, Math.min(1, (t - 36 - order / n * 7) / 5));
      const tx = 14 + i * 6 - (j % 2 ? 0 : 0), ty = 4 + j * 6;
      const h = heap[order % heap.length];
      if (p >= 1) tile(tx, ty, sets[c]);
      else if (p > 0) flying.push([h[0] + (tx - h[0]) * p, h[1] + (ty - h[1]) * p - Math.sin(p * Math.PI) * 4, sets[c]]);
    });
    for (const [x, y, c] of flying) tile(x, y, c);
    if (t < 30) {
      const d = (t * 4) % 120 - 10;
      for (let y = 4; y < 46; y++) {
        const x = 8 + d - (y - 4);
        if (x > 13 && x < 55 && at(x, y) && at(x, y) !== LINE && at(x + 1, y) && at(x + 1, y) !== LINE) { glint(x, y, "#ffffff"); glint(x + 1, y, "#fffce0"); }
      }
      if (t % 12 < 6) sparkle(12, 9, t % 12 < 3 ? 3 : 2, "#ffd84a");
      else sparkle(56, 36, t % 12 < 9 ? 3 : 2, "#4ad8d0");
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
return mosaic_tiles_16bit;
},
function(){
const straddle_carrier_16bit = (() => {
  // 港の門形荷役車
  const S = 74, DX = 2, DY = 4;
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
    const YEL = R("a86a08 d8920c fcbc1c ffdc50 fff098");
    const BLUE = R("153870 1f54a0 2e78cc 56a4ee 9ad0ff");
    const STEEL = R("3a4258 5e6880 8c96ac c0c8da");
    const lift = Math.round(5 * Math.sin(ph));
    const blink = Math.floor(t / 3) % 2 === 0;
    const wheel = (x, y, r) => {
      part(() => { ell(x, y, r, r, R("14101c 2a2636 454054")); });
      ell(x, y, r - 2, r - 2, STEEL);
      const a = ph * 6;
      px(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), LINE); px(x - Math.cos(a) * (r - 2), y - Math.sin(a) * (r - 2), LINE);
      px(x, y, LINE);
    };
    part(() => { rect(18, 14, 4, 38, YEL[0]); rect(48, 14, 4, 38, YEL[0]); rect(17, 11, 36, 4, YEL[1]); });
    wheel(21, 53, 3.5); wheel(50, 53, 3.5);
    const cy = 32 + lift;
    for (const x of [22, 46]) { line(x, 16, x, cy - 3, STEEL[0]); line(x + 1, 16, x + 1, cy - 3, STEEL[3]); }
    part(() => { rect(14, cy - 4, 41, 3, STEEL); rect(14, cy - 3, 3, 5, STEEL[1]); rect(52, cy - 3, 3, 5, STEEL[1]); });
    part(() => { rect(13, cy, 43, 19, BLUE[2]); });
    rect(13, cy, 43, 2, BLUE[4]); rect(13, cy + 17, 43, 2, BLUE[0]);
    for (let x = 17; x < 53; x += 5) { rect(x, cy + 3, 2, 13, BLUE[1]); rect(x + 2, cy + 3, 1, 13, BLUE[3]); }
    for (const x of [13, 54]) rect(x, cy, 2, 19, BLUE[0]);
    part(() => { rect(30, cy + 6, 11, 7, "#f0f4fc"); }, BLUE[0]);
    rect(32, cy + 8, 7, 1, BLUE[1]); rect(32, cy + 10, 5, 1, "#e8602c");
    for (const x of [8, 55]) {
      part(() => { rect(x, 12, 5, 43, YEL); });
      for (let y = 46; y < 54; y++) for (let i = 0; i < 5; i++) if ((y + i) % 4 < 2) px(x + i, y, LINE);
    }
    part(() => { rect(6, 7, 56, 7, YEL); rect(7, 7, 54, 1, YEL[4]); });
    for (let x = 12; x < 40; x += 7) { line(x, 9, x + 3, 12, YEL[1]); line(x + 3, 12, x + 6, 9, YEL[1]); }
    part(() => { rect(45, 4, 14, 12, YEL); });
    rect(47, 6, 10, 6, "#3a6ca8"); rect(47, 6, 10, 2, "#9ad8f8"); line(48, 11, 52, 6, "#e0f8ff");
    part(() => { rect(14, 5, 5, 2, STEEL[1]); ell(16, 4, 2, 2, blink ? "#ff9a1c" : "#b85408"); rect(14, 4, 5, 2, blink ? "#ffb838" : "#d06810"); });
    if (blink) {
      px(15, 3, "#fff6c0");
      for (const [a, b] of [[-4, 0], [-5, 0], [-3, -2], [4, 0], [5, 0], [3, -2]]) glint(16 + a, 4 + b, "#ff9a1c");
    }
    for (const x of [5, 47]) {
      part(() => { rect(x, 53, 16, 4, YEL); });
      wheel(x + 4, 59, 4); wheel(x + 12, 59, 4);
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
return straddle_carrier_16bit;
},
function(){
const roundhouse_shed_16bit = (() => {
  // 扇形の機関車庫
  const S = 76, DX = 2, DY = 5;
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
    const BRICK = R("6c2a22 8e3a2a b25036 d06c46 e89060");
    const ROOF = R("23304a 34486a 4c6690 6e8cb4");
    const STONE = R("7c7488 a8a0b0 d4ced8 f2eef4");
    const LOCO = [R("14121e 282638 42405a 686688"), R("5a1020 8a1c2c bc2c38 e05050"), R("0e3a30 16584a 22806a 40a88c")];
    const lit = Math.floor(t / 12) % 4;
    const brick = (x, y) => {
      const row = Math.floor(y / 3);
      if (y % 3 === 0 || (x + (row % 2) * 3) % 6 === 0) return BRICK[1];
      return (x * 7 + row * 13) % 11 < 2 ? BRICK[4] : x < 22 ? BRICK[3] : x > 46 ? BRICK[2] : BRICK[3];
    };
    part(() => { poly([[4, 30], [21, 22], [21, 56], [4, 52]], brick); });
    part(() => { poly([[63, 30], [46, 22], [46, 56], [63, 52]], (x, y) => (y % 3 === 0 ? BRICK[0] : brick(x, y) === BRICK[1] ? BRICK[1] : BRICK[2])); });
    part(() => { rect(21, 22, 26, 34, brick); });
    part(() => { poly([[2, 28], [21, 17], [21, 23], [3, 32]], ROOF); });
    part(() => { poly([[65, 28], [46, 17], [46, 23], [64, 32]], ROOF.slice(0, 3)); });
    part(() => { poly([[19, 18], [25, 12], [43, 12], [49, 18], [49, 23], [19, 23]], ROOF); });
    for (let x = 24; x < 47; x += 4) line(x, 14, x, 21, ROOF[1]);
    for (const x of [8, 56]) part(() => { rect(x, 17, 4, 9, BRICK.slice(1)); rect(x - 1, 16, 6, 2, STONE[1]); });
    part(() => { rect(32, 6, 5, 8, BRICK.slice(1)); rect(31, 5, 7, 2, STONE[1]); });
    part(() => { ell(34, 18, 3, 3, STONE); });
    px(34, 17, LINE); px(34, 18, LINE); px(35, 18, LINE);
    const doors = [[13, 42, 6, 1], [34, 41, 10, 0], [54, 42, 6, 2]];
    doors.forEach(([cx, top, w, c], i) => {
      part(() => { ell(cx, top - 3, w + 2, w + 1, STONE); rect(cx - w - 2, top - 3, w * 2 + 5, 19, STONE); });
      part(() => { ell(cx, top - 3, w, w - 1, "#1a1226"); rect(cx - w, top - 3, w * 2 + 1, 19, "#1a1226"); });
      const L = LOCO[c], r = w - (i === 1 ? 2 : 1), ly = top + 4;
      part(() => { rect(cx - 2, ly - r - 3, 5, 4, L); });
      part(() => { rect(cx - r, ly + r - 3, r * 2 + 1, 4, LOCO[1]); });
      part(() => { ell(cx, ly, r, r, L); });
      ell(cx, ly, r - 2, r - 2, L[1]);
      if (i === 1) { for (let a = 0; a < 6.28; a += 0.8) px(cx + Math.cos(a) * (r - 1), ly + Math.sin(a) * (r - 1), "#e8c050"); }
      const on = lit === i || lit === 3;
      part(() => { ell(cx, ly - (i === 1 ? 1 : 0), i === 1 ? 3 : 2, i === 1 ? 3 : 2, on ? "#ffe45a" : "#8a8098"); });
      px(cx - 1, ly - 2 + (i === 1 ? 0 : 1), on ? "#ffffff" : "#c8c0d4");
      if (on) {
        const rr = i === 1 ? 5 : 4;
        for (let a = 0; a < 6.28; a += 0.78) glint(cx + Math.cos(a + ph * 2) * rr, ly - 1 + Math.sin(a + ph * 2) * rr, "#ffd23c");
      }
      for (let k = -1; k <= 1; k += 2) line(cx + k * (r - 1), top + 12, cx + k * (r + 1), top + 14, STONE[2]);
    });
    part(() => { rect(3, 56, 62, 3, STONE); });
    for (const cx of [13, 34, 54]) { line(cx - 4, 58, cx - 7, 63, "#8c96ac"); line(cx + 4, 58, cx + 7, 63, "#8c96ac"); line(cx - 5, 61, cx + 5, 61, "#8a5a30"); }
    for (const [x, y, off] of [[34, 5, 0], [10, 15, 8], [58, 15, 16]]) {
      const q = ((t + off) % 24) / 24, r = 2 + q * 2.5;
      part(() => { ell(x + q * 6, y - q * 2 + 1, r, r * 0.8, R("b8bcd0 dce0ee ffffff")); ell(x + q * 6 - r, y - q * 2 + 2, r * 0.6, r * 0.5, R("b8bcd0 dce0ee ffffff")); });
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
return roundhouse_shed_16bit;
},
function(){
const cat_whiskers_16bit = (() => {
  // ぴんと伸びる猫ひげ
  const S = 76, DX = 3, DY = 5;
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
    const FUR = R("a85a20 cc7a2c ee9c40 ffba62 ffd692");
    const WHITE = R("c8b4b0 e8dcd6 fbf5ee ffffff");
    const PINK = R("b84864 e06c80 ff96a0 ffc4c8");
    const tw = t % 12 < 3 && t % 24 < 15 ? 1 : 0;
    part(() => { ell(34, 30, 22, 22, FUR); poly([[16, 20], [19, 5], [30, 12]], FUR); poly([[52, 20], [49, 5], [38, 12]], FUR); });
    poly([[19, 16], [20, 9], [26, 13]], PINK); poly([[49, 16], [48, 9], [42, 13]], PINK);
    line(34, 9, 34, 17, FUR[0]); line(28, 10, 29, 16, FUR[0]); line(40, 10, 39, 16, FUR[0]);
    part(() => { poly([[29, 18], [39, 18], [42, 34], [26, 34]], WHITE); }, FUR[1]);
    for (const s of [-1, 1]) {
      const ex = 34 + s * 11, ey = 22;
      if (t >= 36 && t < 39) line(ex - 4, ey, ex + 4, ey, LINE);
      else {
        part(() => { ell(ex, ey, 4.5, 4, R("4a7a1c 7cb028 b0dc40 e4ff80")); });
        ell(ex, ey, 1.3 + (t % 48 > 20 && t % 48 < 32 ? 1 : 0), 3.2, LINE);
        rect(ex - 2, ey - 2, 2, 2, "#ffffff");
      }
    }
    part(() => { ell(34, 49, 9, 8, WHITE); });
    for (const s of [-1, 1]) part(() => { ell(34 + s * 9, 42 - tw, 11, 9, WHITE); }, "#8a5a50");
    rect(31, 48, 7, 3, WHITE[2]);
    part(() => { poly([[28, 31 - tw], [40, 31 - tw], [41, 34 - tw], [36, 39 - tw], [32, 39 - tw], [27, 34 - tw]], PINK); });
    line(30, 32 - tw, 33, 32 - tw, PINK[3]); px(30, 35 - tw, PINK[0]); px(38, 35 - tw, PINK[0]); px(31, 35 - tw, PINK[0]); px(37, 35 - tw, PINK[0]);
    line(34, 39 - tw, 34, 45, "#8a4a50");
    curve(34, 45, 31, 49, 27, 46, "#8a4a50"); curve(34, 45, 37, 49, 41, 46, "#8a4a50");
    for (const s of [-1, 1]) {
      for (const [a, b] of [[7, -3], [12, -2], [9, 1], [14, 2], [7, 4], [12, 5]]) { px(34 + s * a, 42 + b - tw, "#7a4a48"); }
    }
    for (const s of [-1, 1]) {
      [[39, 29], [44, 43], [49, 57]].forEach(([y0, y1], i) => {
        const bend = 2.5 * Math.sin(ph * 3 - i * 1.4);
        part(() => {
          curve(34 + s * 10, y0 - tw, 34 + s * 22, y0 - 5 + i * 2 + bend * 0.3, 34 + s * 31, y1 + bend, WHITE[3]);
        }, "#6a4048");
      });
      part(() => { curve(34 + s * 10, 17, 34 + s * 14, 8, 34 + s * 22, 8 + Math.round(Math.sin(ph * 2)), WHITE[3]); }, "#4a2c38");
    }
    if (t % 24 < 6) sparkle(60, 24, 2, "#ffd692");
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
return cat_whiskers_16bit;
},
function(){
const snow_angel_16bit = (() => {
  // 雪の上の天使の跡
  const S = 74, DX = 2, DY = 3;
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
    const SNOW = R("a8bcdc c8d8f0 e4eefc f6faff ffffff");
    const DENT = R("6484bc 86a4d4 a8c0e6");
    const RED = R("8c1428 bc2030 e43c3c ff6c58 ffa488");
    const SKIN = R("d8906c f4b890 ffd4b0 ffe8d0");
    const NAVY = R("1c2450 2e3a74 46589c");
    const sw = 0.5 - 0.5 * Math.cos(ph * 3);
    const u = (t + 18) % 48;
    const made = u < 16 ? u / 16 : 1;
    const fade = u >= 42;
    part(() => {
      ell(34, 34, 29, 28, (x, y, nx, ny) => (nx * nx + ny * ny > 0.82 && nx + ny > 0.2 ? SNOW[1] : nx * nx + ny * ny > 0.72 && nx + ny > 0 ? SNOW[2] : (x * 5 + y * 11) % 37 === 0 ? SNOW[4] : SNOW[3]));
      ell(14, 48, 10, 9, SNOW[2]); ell(54, 17, 10, 9, SNOW[3]); ell(52, 52, 10, 9, SNOW[2]); ell(14, 18, 9, 9, SNOW[3]);
    }, "#6c84b4");
    if (!fade) {
      for (const s of [-1, 1]) {
        for (let y = 8; y <= 46; y++) {
          for (let x = 4; x <= 63; x++) {
            const dx = (x - 34) * s, dy = y - 29, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
            if (dx <= 5 || r > 27 || r < 9) continue;
            if (a >= 0.6 - 1.55 * made && a <= 0.6) px(x, y, r > 24.5 ? DENT[0] : (Math.floor(a * 7) % 2 ? DENT[2] : DENT[1]));
          }
        }
      }
      poly([[34, 37], [34 + 8 + 10 * made, 61], [34 - 8 - 10 * made, 61]], DENT[1]);
      curve(34 - 8 - 10 * made, 60, 34, 63, 34 + 8 + 10 * made, 60, DENT[0]);
    }
    const armA = 0.55 - 1.3 * sw, legA = 0.12 + 0.36 * sw;
    for (const s of [-1, 1]) {
      part(() => { seg(34 + s * 4, 43, 34 + s * (4 + Math.sin(legA) * 15), 43 + Math.cos(legA) * 13, 3.6, 3.2, NAVY); });
      part(() => { ell(34 + s * (4 + Math.sin(legA) * 16), 43 + Math.cos(legA) * 14, 3.8, 3.4, R("5a3420 84502c ac703c")); });
      const hx = 34 + s * (7 + Math.cos(armA) * 17), hy = 31 + Math.sin(armA) * 17;
      part(() => { seg(34 + s * 6, 31, hx - s * Math.cos(armA) * 3, hy - Math.sin(armA) * 3, 3.8, 3.2, RED); });
      part(() => { seg(hx - s * Math.cos(armA) * 3, hy - Math.sin(armA) * 3, hx - s * Math.cos(armA) * 2, hy - Math.sin(armA) * 2, 3.4, 3.4, "#fff4dc"); ell(hx, hy, 3, 3, R("14705c 20a078 4cd0a0")); });
    }
    part(() => { poly([[27, 27], [41, 27], [45, 45], [23, 45]], RED); });
    line(34, 31, 34, 44, RED[0]); rect(24, 43, 21, 2, "#fff4dc");
    px(32, 34, "#ffd83c"); px(32, 39, "#ffd83c");
    part(() => { ell(34, 19, 11, 10.5, RED); });
    part(() => { ell(34, 20, 8, 8, "#fff4dc"); });
    part(() => { ell(34, 21, 6.5, 6.5, SKIN); });
    poly([[28, 18], [34, 15], [40, 18], [36, 18], [33, 17], [31, 19]], "#6c3c24");
    if (sw > 0.55) { curve(30, 22, 31, 20, 32, 22, LINE); curve(36, 22, 37, 20, 38, 22, LINE); }
    else { rect(30, 21, 2, 2, LINE); rect(37, 21, 2, 2, LINE); }
    rect(29, 24, 2, 1, "#ff8c88"); rect(38, 24, 2, 1, "#ff8c88");
    line(33, 25, 35, 25, "#a83848"); px(34, 26, "#a83848");
    part(() => { rect(26, 28, 17, 3, R("c88a10 ffc828 fff080")); });
    part(() => { ell(34, 8, 3, 3, R("c8d4ec eef4ff ffffff")); });
    for (let k = 0; k < (fade ? 18 : 7); k++) {
      const x = 8 + (k * 17) % 53, y = 6 + ((k * 23 + t) % 48);
      glint(x, y, "#8cacdc"); if (k % 3 === 0) { glint(x + 1, y, "#ffffff"); glint(x, y + 1, "#8cacdc"); }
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
return snow_angel_16bit;
},
function(){
const loft_bed_16bit = (() => {
  // はしご付きロフトベッド
  const S = 72, DX = 1, DY = 5;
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
    const WOOD = R("a87c5c c8a07c e4c49c f4dcb8 fff0d6");
    const BLUE = R("2c4a8c 3e68b4 5a8cd8 84b0f0 b8d4ff");
    const br = Math.round(1.3 + 1.3 * Math.sin(ph * 2));
    const flick = [0, 0, 1, 0, 1, 1, 0, 0][t % 8];
    part(() => { rect(10, 8, 3, 50, WOOD[1]); rect(55, 8, 3, 50, WOOD[1]); });
    part(() => { rect(17, 46, 25, 3, WOOD); rect(19, 49, 2, 11, WOOD[1]); rect(38, 49, 2, 11, WOOD[1]); });
    part(() => { poly([[22, 35 - flick], [30, 35 - flick], [33, 41 - flick], [19, 41 - flick]], R("c8601c f08c28 ffb844 ffe078")); });
    part(() => { rect(25, 41 - flick, 2, 4 + flick, WOOD[0]); ell(26, 45, 4, 1.5, "#8a92aa"); });
    rect(21, 41 - flick, 11, 1, "#fff6b0");
    for (let k = 0; k < 6; k++) {
      const x = 18 + k * 3;
      if (x < 24 || x > 28) glint(x, 43 + flick + (k % 2), "#ffe078");
    }
    part(() => { rect(32, 43, 8, 3, "#e05860"); rect(33, 40, 7, 3, "#48a870"); });
    px(34, 41, "#fff6e0"); px(34, 44, "#fff6e0");
    part(() => { rect(29, 53, 10, 3, BLUE.slice(1, 4)); rect(30, 56, 2, 5, WOOD[1]); rect(36, 56, 2, 5, WOOD[1]); });
    part(() => { rect(7, 27, 54, 7, WOOD); });
    rect(8, 27, 52, 1, WOOD[4]); line(12, 31, 40, 31, WOOD[1]);
    part(() => { rect(10, 20, 48, 7, R("c4cce0 e4eaf6 ffffff")); });
    part(() => { ell(17, 18, 8, 4.5, R("d8a8b8 f4ccd8 ffe8ee")); });
    part(() => { ell(19, 15, 6, 5.5, R("d8906c f4b890 ffd4b0")); });
    part(() => {
      ell(19, 12, 7, 4, R("4a2a1c 6c3e28 94603c")); ell(14, 15, 3, 5, R("4a2a1c 6c3e28 94603c"));
    });
    line(18, 16, 20, 16, LINE); line(22, 16, 24, 16, LINE); px(17, 18, "#ff9490"); px(23, 18, "#ff9490");
    part(() => {
      poly([[24, 20 - br], [31, 16 - br], [43, 15 - br], [53, 18 - br], [59, 22], [59, 30], [24, 30], [22, 24]], BLUE);
    });
    part(() => { poly([[23, 20 - br], [29, 17 - br], [29, 23 - br], [23, 25]], "#f6f8ff"); });
    for (const [x, y] of [[34, 20], [43, 19], [51, 23], [38, 26], [47, 27]]) {
      const yy = y - (y < 25 ? br : 0);
      px(x, yy, "#ffe880"); px(x - 1, yy, "#ffd040"); px(x + 1, yy, "#ffd040"); px(x, yy - 1, "#ffd040"); px(x, yy + 1, "#ffd040");
    }
    for (const x of [7, 57]) part(() => { rect(x, 6, 5, 55, WOOD); ell(x + 2, 6, 2.5, 2.5, WOOD); });
    part(() => { rect(12, 22, 30, 2, WOOD); rect(20, 24, 2, 4, WOOD); rect(30, 24, 2, 4, WOOD); });
    part(() => { rect(12, 30, 45, 3, WOOD); });
    part(() => { rect(43, 24, 3, 37, WOOD); rect(52, 24, 3, 37, WOOD); });
    for (let y = 36; y < 58; y += 7) part(() => { rect(45, y, 8, 3, WOOD.slice(1, 4)); });
    const u = (t % 24) / 24;
    const zx = 27 + u * 8, zy = 10 - u * 5;
    part(() => { const n = u > 0.5 ? 4 : 3; line(zx, zy - n, zx + n, zy - n, "#8c74e8"); line(zx + n, zy - n, zx, zy, "#8c74e8"); line(zx, zy, zx + n, zy, "#8c74e8"); });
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
return loft_bed_16bit;
},
function(){
const dandelion_coffee_16bit = (() => {
  // たんぽぽの根の珈琲
  const S = 74, DX = 4, DY = 1;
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
    const CER = R("8a6448 ac8460 cca880 e4c8a0 f6e4c4");
    const GLAZE = R("2c5a5c 3c7c78 56a094 84c4b0");
    const COF = R("2a120c 45200e 623018 8c4c24 c08048");
    const LEAF = R("1c5c28 2c8434 4cac40 84d05c");
    const YEL = R("c87c08 f0a810 ffd420 ffee60 fffab0");
    const ROOT = R("6c4428 94643c bc8c58 dcb47c");
    part(() => { ell(30, 59, 24, 4, R("5e3a24 845230 a86c3c c88c50")); });
    part(() => { curve(44, 30, 58, 30, 54, 42, CER[2]); curve(54, 42, 51, 50, 42, 49, CER[2]); curve(44, 31, 56, 31, 53, 42, CER[3]); curve(53, 42, 50, 48, 42, 48, CER[1]); curve(44, 32, 55, 33, 52, 42, CER[1]); curve(52, 42, 49, 47, 42, 47, CER[1]); });
    part(() => {
      poly([[13, 27], [46, 27], [45, 52], [40, 58], [19, 58], [14, 52]], (x, y) => {
        const v = 0.95 - Math.abs(x - 22) / 30;
        return y > 44 ? tone(GLAZE, v) : y === 44 || y === 43 ? CER[1] : (x * 7 + y * 13) % 41 === 0 ? CER[1] : tone(CER, v);
      });
    });
    for (let x = 16; x < 45; x += 6) { ell(x, 48, 1.3, 1.3, CER[4]); }
    part(() => { ell(29.5, 27, 16.5, 5, CER.slice(2)); });
    part(() => { ell(29.5, 27.5, 13.5, 3.5, COF[2]); ell(31, 28.5, 11, 2.2, COF[1]); });
    curve(19, 27, 22, 25, 30, 25, COF[3]);
    px(23 + (t % 12 < 6 ? 0 : 1), 28, COF[4]); px(36, 26, COF[4]); px(35, 26, COF[3]);
    line(17, 32, 17, 41, "#fff8e8"); px(18, 33, "#fff8e8");
    part(() => { poly([[44, 57], [53, 49], [52, 55], [61, 54], [54, 60], [58, 62], [46, 61]], LEAF); });
    line(46, 59, 57, 55, LEAF[0]);
    part(() => { seg(5, 55, 14, 60, 3, 1.8, ROOT); seg(14, 60, 25, 61, 1.8, 0.7, ROOT); seg(10, 58, 9, 63, 1, 0.6, ROOT); seg(16, 60, 20, 57, 1, 0.5, ROOT); });
    line(7, 54, 8, 57, ROOT[0]); line(11, 56, 12, 59, ROOT[0]);
    const sway = Math.round(Math.sin(ph * 2));
    part(() => { curve(50, 58, 58, 52, 54 + sway, 45, LEAF[2]); curve(51, 58, 59, 52, 55 + sway, 45, LEAF[1]); });
    const fx = 53 + sway, fy = 43;
    part(() => {
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8;
        line(fx, fy, fx + Math.cos(a) * 9, fy + Math.sin(a) * 7, i % 2 ? YEL[2] : YEL[1]);
      }
      ell(fx, fy, 6.5, 5, YEL);
    });
    for (let i = 0; i < 9; i++) { const a = i * 0.7; px(fx + Math.cos(a) * 2.6, fy + Math.sin(a) * 2, YEL[0]); }
    px(fx - 1, fy - 2, YEL[4]);
    for (let k = 0; k < 3; k++) {
      const x = 21 + k * 8;
      for (let y = 22; y > 7; y--) {
        const s = x + Math.round(2.2 * Math.sin(y * 0.45 + ph * 2 + k * 2));
        if ((y * 2 + t + k * 9) % 24 < 15 && y > 9 + k % 2 * 3) { glint(s, y, "#b8a8b4"); glint(s + 1, y, "#eee4ec"); }
      }
    }
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48;
      const x = 46 - q * 30 + Math.sin(q * 9 + k) * 5 + k * 3, y = 34 - q * 26;
      for (const [a, b] of [[-2, -1], [2, -1], [0, -3], [-1, -2], [1, -2], [-2, -3], [2, -3]]) glint(x + a, y + b, "#a8b4d4");
      glint(x, y - 1, "#ffffff"); glint(x, y - 2, "#ffffff"); glint(x, y, "#c8ccdc"); glint(x, y + 1, "#8c6c48"); glint(x, y + 2, "#8c6c48");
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
return dandelion_coffee_16bit;
}
]);
