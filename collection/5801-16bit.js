window.pixelBatch("5801-16bit",[
function(){
const sand_cat_16bit = (() => {
  // 砂漠のスナネコ
  const S = 72, DX = 0, DY = 2;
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
    const FUR = R("a9774a c99a62 e3bd83 f2d7a4 fcebc4");
    const PALE = R("d9bd95 efdcb8 fff3da fffaee");
    const DARK = R("5a3a2a 7d5436 9c6c43");
    const SAND = R("a87a45 c4965a dbb374 ebcb8e");
    const PINK = R("c96a72 ee9a98 ffc0b4");
    const dig = t >= 8 && t < 26;
    const scoop = dig ? Math.floor((t - 8) / 3) % 2 : 0;
    const twitch = (t >= 30 && t < 32) || (t >= 35 && t < 37) ? 2 : 0;
    const hy = dig ? 1 + scoop : Math.round(Math.sin(ph * 2) * 0.6);
    part(() => {
      const sway = Math.round(2 * Math.sin(ph * 2));
      seg(43, 53, 55, 52, 4, 3.5, FUR);
      seg(55, 52, 58 + sway, 43, 3.5, 2.8, FUR);
      clip(() => { seg(55, 48, 61, 49, 1.3, 1.3, DARK[1]); });
      ell(58 + sway, 43, 3, 3, DARK);
    });
    part(() => {
      ell(34, 47, 13, 11, FUR);
      ell(23, 52, 6, 6, FUR);
      ell(45, 52, 6, 6, FUR);
    });
    part(() => { ell(34, 47, 7, 9, PALE); });
    part(() => { ell(34, 59, 27, 4, SAND); ell(20, 58, 9, 3, SAND); ell(49, 58, 10, 3, SAND); });
    const lift = scoop ? 3 : 0;
    part(() => { seg(28, 46, 28, 55 - lift, 3, 3, FUR); ell(28, 56 - lift, 4, 2.6, PALE); });
    part(() => { seg(40, 46, 40, 55 - (dig ? 3 - lift : 0), 3, 3, FUR); ell(40, 56 - (dig ? 3 - lift : 0), 4, 2.6, PALE); });
    for (const s of [-1, 1]) {
      const tw = s > 0 ? twitch : 0;
      part(() => {
        poly([[34 + s * 6, 19 + hy], [34 + s * (27 + tw), 6 + hy + tw], [34 + s * 21, 30 + hy]], FUR);
        poly([[34 + s * 11, 19 + hy], [34 + s * (23 + tw), 11 + hy + tw], [34 + s * 18, 25 + hy]], PINK);
        seg(34 + s * (27 + tw), 6 + hy + tw, 34 + s * (23 + tw), 9 + hy + tw, 1, 1, DARK[0]);
      });
    }
    part(() => {
      ell(34, 29 + hy, 18, 13, FUR);
      poly([[17, 29 + hy], [11, 37 + hy], [22, 38 + hy]], FUR);
      poly([[51, 29 + hy], [57, 37 + hy], [46, 38 + hy]], FUR);
    });
    ell(34, 37 + hy, 9, 5, PALE);
    for (const s of [-1, 1]) {
      const ex = 34 + s * 9, ey = 29 + hy;
      ell(ex, ey - 1, 5.5, 3.5, PALE[1]);
      const blink = t >= 40 && t < 43;
      if (blink) {
        line(ex - 3, ey, ex, ey + 1, LINE); line(ex, ey + 1, ex + 3, ey, LINE);
      } else {
        ell(ex, ey, 3.6, 3.8, LINE);
        ell(ex, ey + 0.5, 2.6, 2.6, R("c4781e e8a52c ffd352"));
        rect(ex - 0.5, ey - 2, 2, 5, LINE);
        rect(ex - 2, ey - 2, 2, 2, "#ffffff");
      }
      line(ex + s * 3, ey + 3, ex + s * 7, ey + 7, DARK[1]);
      line(34 + s * 3, 18 + hy, 34 + s * 3, 21 + hy, DARK[2]);
      line(34 + s * 9, 37 + hy, 34 + s * 19, 35 + hy, "#fffaee");
      line(34 + s * 9, 39 + hy, 34 + s * 18, 41 + hy, "#fffaee");
    }
    line(34, 17 + hy, 34, 22 + hy, DARK[2]);
    rect(32, 34 + hy, 5, 2, PINK[1]); px(34, 36 + hy, PINK[0]);
    line(34, 37 + hy, 34, 38 + hy, DARK[0]);
    line(34, 38 + hy, 32, 40 + hy, DARK[0]); line(34, 38 + hy, 36, 40 + hy, DARK[0]); px(31, 39 + hy, DARK[0]); px(37, 39 + hy, DARK[0]);
    if (dig) {
      for (let k = 0; k < 7; k++) {
        const q = ((t + k * 3) % 9) / 9, s = k % 2 ? 1 : -1;
        const x = 34 + s * (9 + q * (10 + k)), y = 56 - Math.sin(q * Math.PI) * (7 + k);
        glint(x, y, SAND[1]); glint(x + 1, y, SAND[2]); glint(x, y + 1, SAND[0]);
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
return sand_cat_16bit;
},
function(){
const galton_board_16bit = (() => {
  // 玉が降るゴルトン盤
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
    const WOOD = R("6b3a22 8c4f2a ad6b35 cf8d48 e6ad65");
    const BACK = R("cdbf9f e6dabb f5ecd2");
    const METAL = R("596178 8c96ad c3cbdc ffffff");
    const BALL = [R("9e1f33 d93a3f ff7a5c ffd0b0"), R("175a9c 2a86cc 55bdf0 cdefff"), R("a86a0a e0a11c ffd23e fff5b0")];
    part(() => { rect(10, 6, 48, 55, WOOD); poly([[13, 3], [55, 3], [58, 6], [10, 6]], WOOD[3]); });
    part(() => { rect(13, 9, 42, 49, BACK[1]); rect(13, 9, 42, 2, BACK[0]); rect(13, 9, 2, 49, BACK[0]); });
    part(() => {
      poly([[15, 9], [31, 9], [32, 15], [30, 15]], WOOD[3]);
      poly([[53, 9], [37, 9], [36, 15], [38, 15]], WOOD[2]);
    });
    const stock = 9 - Math.floor(t / 6);
    for (let i = 0; i < stock; i++) {
      const x = 27 + (i % 3) * 7 + (i > 5 ? 1 : 0), y = 10 - 0 + Math.floor(i / 3) * -0;
      ell(x - Math.floor(i / 3) * 3, y + Math.floor(i / 3), 1.4, 1.4, BALL[i % 3]);
    }
    for (let row = 0; row < 5; row++) {
      for (let k = 0; k <= row + 1; k++) {
        const x = 34 + (k - (row + 1) / 2) * 6, y = 19 + row * 5;
        px(x, y, METAL[1]); px(x - 1, y, METAL[3]); px(x, y + 1, METAL[0]); px(x - 1, y + 1, METAL[1]);
      }
    }
    const paths = [[1, -1, 1, -1, -1], [-1, 1, 1, -1, 1], [1, 1, -1, 1, -1], [-1, -1, 1, 1, -1], [1, -1, -1, 1, 1], [-1, 1, -1, -1, -1]];
    paths.forEach((path, i) => {
      const q = ((t + i * 8) % 48) / 24;
      if (q >= 1) return;
      const s = q * 6, step = Math.min(5, Math.floor(s)), f = s - step;
      let x = 34;
      for (let k = 0; k < step; k++) x += path[k] * 3;
      if (step > 0 && step <= 5) x += 0;
      const nx = step < 5 ? x + path[step] * 3 * f : x;
      const y = 14 + step * 5 + f * 5 - Math.round(Math.sin(f * Math.PI) * 2);
      ell(nx, y, 1.7, 1.7, BALL[i % 3]);
    });
    const shape = [2, 4, 7, 10, 7, 4, 2];
    const level = t < 40 ? 0.55 + 0.45 * t / 40 : 1 - 0.45 * (t - 40) / 8;
    shape.forEach((h, k) => {
      const x = 14 + k * 6, n = Math.max(1, Math.round(h * level * 1.5));
      for (let y = 0; y < n; y++) {
        const c = BALL[k % 3];
        for (let i = 0; i < 4; i++) px(x + 1 + i, 56 - y, c[y % 3 === 2 ? 0 : i === 1 && y % 3 === 1 ? 3 : i < 2 ? 2 : 1]);
      }
    });
    for (let k = 0; k <= 7; k++) rect(13 + k * 6, 42, 1, 16, METAL[1]);
    part(() => { rect(8, 58, 52, 5, WOOD); });
    if (t % 24 < 6) sparkle(16, 6, 1, "#ffe9a8");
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
return galton_board_16bit;
},
function(){
const life_jacket_16bit = (() => {
  // 橙の救命胴衣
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
    const OR = R("9a3410 c9491a ee6a1f ff8c2e ffb259");
    const BLK = R("17131f 2e2a3c 4a465c");
    const SILV = R("8d9bb0 bcc8d8 e6eef8 ffffff");
    const WATER = R("155a8c 1f7db4 35a5d6 7fd3ec d6f6ff");
    const by = Math.round(2 * Math.sin(ph * 2));
    part(() => {
      poly([[18, 8 + by], [27, 7 + by], [29, 17 + by], [34, 23 + by], [39, 17 + by], [41, 7 + by], [50, 8 + by], [52, 22 + by], [57, 31 + by], [55, 55 + by], [49, 58 + by], [36, 57 + by], [34, 30 + by], [32, 57 + by], [19, 58 + by], [13, 55 + by], [11, 31 + by], [16, 22 + by]], OR);
    });
    poly([[27, 8 + by], [30, 18 + by], [34, 23 + by], [38, 18 + by], [41, 8 + by], [39, 6 + by], [34, 12 + by], [29, 6 + by]], R("7d2a10 a33a14 c2501c"));
    line(34, 24 + by, 34, 56 + by, LINE);
    for (const x of [13, 37]) {
      line(x, 32 + by, x + 18, 32 + by, OR[0]); line(x, 33 + by, x + 18, 33 + by, OR[4]);
      line(x, 44 + by, x + 18, 44 + by, OR[0]); line(x, 45 + by, x + 18, 45 + by, OR[4]);
    }
    line(23, 34 + by, 23, 55 + by, OR[1]); line(45, 34 + by, 45, 55 + by, OR[1]);
    const flash = Math.floor(t / 3) % 16;
    for (const [x, w] of [[18, 9], [42, 9]]) {
      part(() => { rect(x, 19 + by, w, 5, SILV); });
      for (let i = 0; i < 3; i++) if (flash - 1 >= i && flash <= i + 8) line(x + flash - i - 1, 19 + by, x + flash - i - 3, 23 + by, "#ffffff");
    }
    for (const y of [37, 49]) {
      part(() => { rect(12, y + by, 45, 4, BLK[1]); rect(12, y + by, 45, 1, BLK[2]); });
      part(() => { rect(30, y - 1 + by, 9, 6, SILV[1]); rect(31, y + by, 7, 1, SILV[3]); rect(34, y + 1 + by, 1, 3, BLK[0]); });
    }
    const sw = Math.round(1.5 * Math.sin(ph * 2 - 1));
    curve(42, 15 + by, 52 + sw, 22 + by, 47 + sw, 28 + by, BLK[2]);
    part(() => { ell(47 + sw, 31 + by, 3.4, 3.4, R("b07a10 e8ad1c ffd93a fff3a0")); rect(48 + sw, 27 + by, 5, 3, "#ffd93a"); px(47 + sw, 31 + by, BLK[0]); });
    part(() => {
      for (let x = 4; x <= 63; x++) {
        const top = 54 + Math.round(1.7 * Math.sin((x * 0.33) + ph * 3));
        const end = 62 - Math.round(Math.pow(Math.abs(x - 33.5) / 30, 4) * 5);
        for (let y = top; y <= end; y++) px(x, y, y === top ? WATER[4] : y === top + 1 ? WATER[3] : y < top + 4 ? WATER[2] : y < top + 6 ? WATER[1] : WATER[0]);
      }
    });
    for (let k = 0; k < 4; k++) {
      const x = 8 + ((k * 15 + t) % 48);
      line(x, 59 + (k % 2) * 2, x + 3, 59 + (k % 2) * 2, WATER[3]);
    }
    if (t % 16 < 8) sparkle(20, 12 + by, t % 16 < 4 ? 2 : 1, "#fff0c8");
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
return life_jacket_16bit;
},
function(){
const toast_rack_16bit = (() => {
  // 銀のトーストスタンド
  const S = 68, DX = -1, DY = -2;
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
    const CRUST = R("7a3c14 9c5220 bd6d2c d6893c");
    const CRUMB = R("d99b48 eebb68 f9d68e ffe9b4");
    const METAL = R("4d566e 7d889f b4bfd3 e4ecf8 ffffff");
    const WOOD = R("6b3a22 8c4f2a ad6b35 cf8d48");
    let hop = 0;
    if (t < 8) hop = Math.round(8 * Math.sin(Math.PI * (0.5 + t / 16)));
    else if (t < 11) hop = t === 9 ? 2 : 0;
    else if (t >= 36) hop = Math.round(8 * Math.sin(Math.PI * 0.5 * (t - 36) / 12));
    const arch = x => {
      part(() => {
        curve(x, 51, x - 1, 37, x + 3, 37, METAL[3]);
        curve(x + 3, 37, x + 7, 37, x + 6, 51, METAL[1]);
      });
    };
    const toast = (x, y) => {
      part(() => {
        poly([[x + 2, y + 6], [x, y + 4], [x + 1, y + 1], [x + 5, y - 1], [x + 12, y], [x + 16, y + 3], [x + 15, y + 6], [x + 13, y + 7], [x + 9, y + 29], [x - 2, y + 27]], CRUST);
      });
      poly([[x + 3, y + 6], [x + 2, y + 4], [x + 3, y + 2], [x + 6, y + 1], [x + 11, y + 2], [x + 13, y + 4], [x + 11, y + 7], [x + 7, y + 27], [x, y + 25]], CRUMB);
      for (const [a, b] of [[6, 6], [9, 10], [4, 14], [7, 18], [3, 21], [8, 4]]) { px(x + a, y + b, CRUMB[0]); px(x + a + 1, y + b, CRUMB[1]); }
    };
    part(() => { ell(34, 58, 28, 4, WOOD); });
    for (let i = 0; i < 4; i++) toast(11 + i * 11, 22 + (i % 2) * 2 - (i === 2 ? hop : 0));
    for (let i = 0; i < 4; i++) arch(9 + i * 15);
    part(() => { rect(8, 51, 53, 4, METAL); rect(9, 51, 51, 1, METAL[4]); });
    part(() => { ell(11, 56, 2.5, 2.5, METAL); ell(57, 56, 2.5, 2.5, METAL); ell(34, 57, 2.5, 2.5, METAL); });
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48, x = 20 + k * 14, y = 21 - q * 13;
      for (let j = 0; j < 7 - Math.floor(q * 4); j++) {
        const sx = x + Math.round(2 * Math.sin((y + j) * 0.7 + ph * 2));
        glint(sx, y + j, "#c9c3d6"); glint(sx + 1, y + j, "#f4f0fa");
      }
    }
    if (t >= 9 && t < 14) { sparkle(27, 22, 2, "#ffe48a"); sparkle(48, 20, 1, "#ffe48a"); }
    if (t % 24 < 6) sparkle(13, 52, 1, "#dff4ff");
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
return toast_rack_16bit;
},
function(){
const bubble_ward_16bit = (() => {
  // 虹色の泡の護り膜
  const S = 74, DX = 0, DY = 2;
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
    autoLine = false;
    const RAIN = R("ff6f91 ff9e5e ffd95e 9be870 52d9c9 5bb0ff 9a85ff e27cf0");
    const RAIN2 = R("ffc0d0 ffd3b0 fff0b0 d4ffba b4fff2 bfe2ff d5ccff f7c4ff");
    const hits = [[-2.5, 0], [0.35, 16], [-0.7, 32]];
    const dents = hits.map(([a, start]) => {
      const u = (t - start + 48) % 48;
      let d = 0;
      if (u >= 7 && u < 17) d = 5 * Math.exp(-(u - 7) * 0.22) * Math.cos((u - 7) * 0.8);
      return [a, d, u];
    });
    const breathe = Math.sin(ph * 2) * 0.6;
    for (let y = 3; y <= 64; y++) {
      for (let x = 3; x <= 64; x++) {
        const dx = x - 34, dy = y - 34, r = Math.hypot(dx, dy);
        if (r < 14 || r > 29) continue;
        const a = Math.atan2(dy, dx);
        let rad = 24.5 + breathe;
        for (const [ha, d] of dents) {
          let da = Math.atan2(Math.sin(a - ha), Math.cos(a - ha));
          rad -= d * Math.exp(-da * da * 9);
        }
        const e = r - rad;
        const k = ((Math.floor((a / (Math.PI * 2)) * 16 + t / 3 + Math.sin(a * 3 + ph) * 1.2) % 8) + 8) % 8;
        if (e > 0.6 && e <= 1.8) px(x, y, "#453a78");
        else if (e > -1.2 && e <= 0.6) px(x, y, RAIN[k]);
        else if (e > -2.5 && e <= -1.2) px(x, y, RAIN2[k]);
        else if (e > -4.2 && e <= -2.5 && (x + y) % 2 === 0 && Math.sin(a * 2 - ph * 2) > 0.1) px(x, y, RAIN2[(k + 3) % 8]);
      }
    }
    curve(17, 31, 18, 19, 30, 15, "#ffffff");
    curve(18, 31, 20, 21, 29, 17, "#ffffff");
    curve(19, 36, 19, 37, 20, 39, "#ffffff");
    curve(50, 41, 46, 50, 38, 52, "#d9f4ff");
    const pulse = [0, 0, 1, 1, 2, 2, 1, 1][t % 8];
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + ph / 2, len = 10 + (k % 2 ? 0 : 3) + pulse;
      line(34 + Math.cos(a) * 7, 34 + Math.sin(a) * 7, 34 + Math.cos(a) * len, 34 + Math.sin(a) * len, "#ffc94a");
    }
    ell(34, 34, 8 + pulse * 0.5, 8 + pulse * 0.5, "#d98a1e");
    ell(34, 34, 7 + pulse * 0.5, 7 + pulse * 0.5, "#ffcf3f");
    ell(33, 33, 5, 5, "#fff08a");
    ell(32, 32, 2.5, 2.5, "#ffffff");
    for (const [a, d, u] of dents) {
      if (u >= 16) continue;
      const dist = u < 7 ? 31 - u * 0.4 - (u > 4 ? (u - 4) * 0.8 : 0) : 26.5 + (u - 7) * 0.65;
      const x = 34 + Math.cos(a) * dist, y = 34 + Math.sin(a) * dist;
      part(() => { ell(x, y, 2.4, 2.4, "#3a2a5c"); }, "#3a2a5c");
      ell(x, y, 1.6, 1.6, "#b77cff"); px(x - 1, y - 1, "#ffffff");
      const tail = u < 7 ? 1 : -1;
      line(x + Math.cos(a) * 3 * tail, y + Math.sin(a) * 3 * tail, x + Math.cos(a) * 5 * tail, y + Math.sin(a) * 5 * tail, "#8a6ad0");
      if (u >= 7 && u < 11) sparkle(34 + Math.cos(a) * 28, 34 + Math.sin(a) * 28, 2, "#ffb6f0");
    }
    if (t % 24 < 8) sparkle(21, 21, t % 24 < 4 ? 3 : 2, "#eaf8ff");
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
return bubble_ward_16bit;
},
function(){
const red_sprite_16bit = (() => {
  // 雲上の赤いスプライト放電
  const S = 70, DX = 0, DY = 2;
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
    const CLOUD = R("1d1b38 2c2a50 403d6c 585586 7a78a8");
    const LIT = R("39365e 55528a 8c89bc c4c4e8 ffffff");
    const on = t < 30;
    const k = t < 4 ? 0.75 + t / 16 : t < 22 ? 1 : (30 - t) / 8;
    const RED = t < 22 ? R("8a1038 c41c46 f03456 ff7080 ffc4c8") : R("5c0c30 7c1238 a41c44 c83c58 e07080");
    if (on) {
      part(() => {
        const w = 13 + 5 * k;
        for (let i = 0; i < 9; i++) {
          const u = (i - 4) / 4, x0 = 34 + u * w * 0.8;
          const len = (26 - Math.abs(u) * 7 + (i % 2) * 4) * (0.45 + 0.55 * k);
          const x1 = 34 + u * (w + 7) + Math.sin(ph * 6 + i) * 1.4;
          curve(x0, 18 + Math.abs(u) * 3, x0 + u * 2, 30, x1, 20 + len, RED[i % 2 ? 2 : 1]);
          if (i % 2 === 0) {
            curve(x0 + 1, 18 + Math.abs(u) * 3, x0 + u * 2 + 1, 28, x1 + 1, 16 + len, RED[2]);
            line(x0 + u * 2, 27, x0 + u * 2 + (u < 0 ? -4 : 4), 33, RED[1]);
          }
          px(x1, 21 + len, RED[4]); px(x1, 22 + len, RED[3]);
        }
        ell(34, 16, w, 8 * (0.6 + 0.4 * k), (x, y, nx, ny) => {
          const d = nx * nx + ny * ny;
          return ny < -0.45 && d > 0.55 ? RED[3] : d < 0.18 ? RED[4] : d < 0.5 ? RED[3] : d < 0.8 ? RED[2] : RED[1];
        });
        for (let i = -2; i <= 2; i++) {
          line(34 + i * 4, 11 - (2 - Math.abs(i)) * 1.5, 34 + i * 5.5, 5 + Math.abs(i) * 2 - (k > 0.9 ? 1 : 0), RED[2]);
        }
      }, "#4a0a28");
    } else {
      for (let i = 0; i < 6; i++) {
        if ((t + i * 5) % 9 < 4) {
          const x = 20 + i * 6, y = 24 + (i * 7) % 12;
          glint(x, y, "#c41c46"); glint(x, y + 1, "#8a1038");
        }
      }
      sparkle(17, 14, t % 6 < 3 ? 1 : 0, "#8c89bc"); sparkle(52, 22, t % 8 < 4 ? 1 : 0, "#8c89bc");
    }
    const bright = (t >= 3 && t < 9) || (t >= 14 && t < 17) || (t >= 40 && t < 42);
    const C = bright ? LIT : CLOUD;
    const puffs = [[14, 51, 9, 7], [54, 51, 9, 7], [23, 46, 10, 8], [44, 46, 11, 8], [34, 45, 9, 9]];
    for (const [x, y, rx, ry] of puffs) part(() => { ell(x, y, rx, ry, C); }, C[0]);
    part(() => { ell(34, 54, 29, 6, C); ell(22, 53, 10, 6, C); ell(46, 54, 12, 6, C); }, C[1]);
    clip(() => { rect(3, 58, 62, 3, C[0]); });
    if (bright || t < 3) {
      curve(30, 48, 27, 52, 31, 54, "#ffffff"); line(31, 54, 28, 59, "#fff4a0");
    }
    if (t >= 14 && t < 17) { line(47, 52, 44, 56, "#ffffff"); line(44, 56, 48, 60, "#fff4a0"); }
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
return red_sprite_16bit;
},
function(){
const pet_water_fountain_16bit = (() => {
  // ペットの自動給水器
  const S = 68, DX = -1, DY = -4;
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
    const BODY = R("7a86a8 a6b4d0 cbd8ec e9f2fc ffffff");
    const MINT = R("1f6f6c 2e9a90 4ec3b0 8ee0cc c8f6e6");
    const WATER = R("1f76b4 369cd4 63c4ea a5e4f8 e4fbff");
    const PINK = R("b8456a e56a8c ff94ac ffc4d0");
    part(() => { ell(34, 50, 28, 11, BODY); rect(6, 40, 57, 10, (x, y) => tone(BODY, 0.95 - (x - 6) / 70)); });
    part(() => { ell(34, 40, 28, 11, MINT); });
    part(() => { ell(34, 40, 23, 8, WATER[2]); ell(34, 41, 22, 6, WATER[1]); });
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 8) % 24) / 24, rx = 6 + q * 15, ry = 2 + q * 5;
      for (let a = 0; a < 6.28; a += 0.05) {
        const x = 34 + Math.cos(a) * rx, y = 40 + Math.sin(a) * ry;
        if (Math.sin(a * 5 + k) > -0.4) px(x, y, q < 0.5 ? WATER[4] : WATER[3]);
      }
    }
    part(() => { seg(34, 40, 34, 26, 4.5, 3.5, BODY); ell(34, 40, 6, 2.5, BODY); });
    const jets = [[-1, 18, 13], [1, 18, 13], [-1, 10, 16], [1, 10, 16]];
    jets.forEach(([s, w, h], i) => {
      part(() => {
        const drop = i < 2 ? 37 : 42;
        curve(34, 22, 34 + s * w * 0.55, 24 - h, 34 + s * w, drop, WATER[3]);
        curve(34, 23, 34 + s * w * 0.55, 25 - h, 34 + s * (w - 1), drop, WATER[2]);
      }, WATER[0]);
      for (let k = 0; k < 3; k++) {
        const q = ((t + k * 4 + i) % 12) / 12, u = 1 - q;
        const x = u * u * 34 + 2 * u * q * (34 + s * w * 0.55) + q * q * (34 + s * w);
        const y = u * u * 22 + 2 * u * q * (24 - h) + q * q * (i < 2 ? 37 : 42);
        glint(x, y, WATER[4]); glint(x, y + 1, "#ffffff");
      }
    });
    const open = Math.sin(ph * 4) > 0 ? 1 : 0;
    part(() => {
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.5;
        ell(34 + Math.cos(a) * (5 + open), 23 + Math.sin(a) * 3, 3.6, 2.6, PINK);
      }
    });
    part(() => { ell(34, 23, 3, 2, R("c98a12 ffc634 fff08a")); });
    for (let k = 0; k < 3; k++) {
      const y = 18 - ((t + k * 4) % 12) * 0.5;
      glint(34 + (k - 1), y, WATER[3]); glint(34 + (k - 1), y - 1, WATER[4]);
    }
    const glow = Math.floor(t / 6) % 4;
    const PAW = glow === 1 || glow === 2 ? R("ff7a9a ffb0c4 ffe0e8") : PINK;
    part(() => {
      ell(34, 56, 4, 3, PAW);
      ell(28, 53, 1.6, 1.8, PAW); ell(32, 51, 1.6, 1.8, PAW);
      ell(37, 51, 1.6, 1.8, PAW); ell(41, 53, 1.6, 1.8, PAW);
    }, "#8a3a58");
    if (glow === 2) { sparkle(23, 55, 1, "#ff94ac"); sparkle(46, 52, 2, "#ff94ac"); }
    if (t % 16 < 8) sparkle(12, 38, t % 16 < 4 ? 2 : 1, "#d8fff4");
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
return pet_water_fountain_16bit;
},
function(){
const locked_diary_16bit = (() => {
  // 鍵付きの秘密日記帳
  const S = 76, DX = 1, DY = 4;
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
    const PINK = R("9c2c60 c94482 ee64a0 ff8cbc ffb8d6");
    const GOLD = R("8a5412 c0851c eeb42c ffdc5c fff6ae");
    const PAGE = R("c9b896 e8dcc0 f8f0da fffcf0");
    const open = t >= 20 && t < 40;
    const by = Math.round(Math.sin(ph * 2) * 1);
    const key = (x, y, turn) => {
      const w = Math.max(1.2, Math.abs(Math.cos(turn)) * 4.5);
      part(() => {
        seg(x, y, x + 11, y, 1.2, 1.2, GOLD);
        rect(x + 2, y + 1, 2, 3, GOLD[2]); rect(x + 5, y + 1, 2, 2, GOLD[1]);
        ell(x + 14, y, 3.5, w, GOLD);
      });
      if (w > 2.5) ell(x + 14, y, 1.2, w - 2.3, GOLD[0]);
    };
    if (!open) {
      part(() => { poly([[13, 12 + by], [50, 9 + by], [54, 13 + by], [54, 55 + by], [18, 59 + by], [13, 54 + by]], PINK[1]); });
      poly([[17, 54 + by], [50, 51 + by], [53, 54 + by], [53, 56 + by], [19, 58 + by]], PAGE[2]);
      line(20, 56 + by, 52, 54 + by, PAGE[0]);
      part(() => { poly([[13, 11 + by], [49, 8 + by], [49, 51 + by], [13, 55 + by]], PINK); });
      rect(17, 12 + by, 2, 40, PINK[1]); rect(19, 12 + by, 1, 40, PINK[4]);
      for (const [x, y, sx, sy] of [[21, 12, 1, 1], [47, 10, -1, 1], [21, 50, 1, -1], [47, 48, -1, -1]]) {
        poly([[x, y + by], [x + sx * 7, y + by], [x, y + sy * 7 + by]], GOLD);
      }
      part(() => {
        const hx = 33, hy = 24 + by;
        ell(hx - 3, hy, 3.6, 3.4, PINK[4]); ell(hx + 3, hy, 3.6, 3.4, PINK[4]);
        poly([[hx - 7, hy + 1], [hx + 7, hy + 1], [hx, hy + 9]], PINK[4]);
      }, PINK[0]);
      px(29, 22 + by, "#ffffff"); px(30, 22 + by, "#ffffff"); px(29, 23 + by, "#ffffff");
      part(() => { poly([[38, 33 + by], [55, 32 + by], [57, 34 + by], [57, 41 + by], [38, 42 + by]], R("5e1a44 7a2456 9c3470")); });
      part(() => { curve(38, 35 + by, 38, 28 + by, 43, 29 + by, GOLD[3]); curve(43, 29 + by, 47, 29 + by, 46, 36 + by, GOLD[2]); });
      part(() => { rect(36, 35 + by, 13, 11, GOLD); });
      ell(42, 39 + by, 1.6, 1.6, LINE); rect(42, 40 + by, 1, 4, LINE);
      if (t < 8) key(52 - t * 0.6 > 46 ? 52 - t : 46, 40 + by, 0);
      else if (t < 20) key(43, 40 + by, (t - 8) / 12 * Math.PI);
      else key(46, 40 + by, 0);
      if (t >= 17 && t < 20) sparkle(42, 34 + by, 3, GOLD[3]);
    } else {
      const u = t - 20;
      part(() => { poly([[4, 19], [31, 22], [34, 26], [37, 22], [63, 19], [63, 55], [38, 58], [34, 61], [30, 58], [4, 55]], PINK); });
      part(() => { poly([[7, 16], [22, 16], [33, 23], [33, 56], [22, 51], [7, 51]], PAGE); });
      part(() => { poly([[61, 16], [46, 16], [35, 23], [35, 56], [46, 51], [61, 51]], PAGE[2]); });
      for (let y = 24; y < 48; y += 5) {
        curve(11, y, 20, y - 1, 29, y + 4, "#b8a8c8");
        if (y > 30) curve(39, y + 4, 48, y - 1, 57, y, "#b8a8c8");
      }
      ell(46, 25, 2.5, 2.2, PINK[2]); ell(50, 25, 2.5, 2.2, PINK[2]); poly([[43, 26], [53, 26], [48, 31]], PINK[2]);
      part(() => { seg(34, 24, 34, 57, 1, 1, PINK[1]); poly([[32, 55], [36, 55], [37, 63], [34, 60], [31, 63]], PINK[2]); });
      for (let k = 0; k < 7; k++) {
        const q = ((u + k * 3) % 20) / 20, a = -Math.PI * (0.12 + k * 0.125);
        const x = 34 + Math.cos(a) * (8 + q * 22), y = 30 + Math.sin(a) * (6 + q * 20);
        if (q < 0.85) sparkle(x, y, q < 0.5 ? 2 : 1, k % 2 ? "#ffd83c" : "#ff6cb0", "#fff6c0");
      }
      part(() => { ell(34, 14 - Math.min(4, u * 0.5), 3, 3, GOLD); poly([[34, 6 - Math.min(2, u * 0.3)], [37, 14], [34, 17], [31, 14]], GOLD); });
    }
    if (t < 16 && t % 8 < 4) sparkle(56, 14, 2, "#ff8cbc");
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
return locked_diary_16bit;
},
function(){
const street_piano_16bit = (() => {
  // 自由に弾ける街角ピアノ
  const S = 76, DX = 4, DY = 6;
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
    const BODY = R("14605f 1f8884 30b0a4 58d0bc 96ead4");
    const WOOD = R("5e3320 84492a a96534 c88447");
    const KEYS = R("b9bfd2 dfe4f0 ffffff");
    const FL = [R("c42c4e f0526c ff8a98"), R("c97a0c ffb428 ffe070"), R("7a3cb8 a462e0 cc9cff"), R("e8e4f4 ffffff ffffff")];
    part(() => { poly([[6, 56], [61, 56], [63, 61], [4, 61]], WOOD); rect(4, 61, 60, 3, WOOD[0]); });
    part(() => { rect(11, 16, 46, 41, BODY); });
    part(() => { rect(8, 13, 52, 5, BODY); rect(9, 13, 50, 1, BODY[4]); });
    part(() => { rect(15, 20, 38, 14, BODY[1]); rect(16, 21, 36, 12, (x, y) => (x + y > 60 ? BODY[2] : BODY[3])); });
    const flower = (x, y, c) => {
      part(() => {
        for (const [a, b] of [[0, -2.4], [2.4, -0.5], [1.5, 2], [-1.5, 2], [-2.4, -0.5]]) ell(x + a, y + b, 1.6, 1.6, c);
      }, BODY[0]);
      ell(x, y, 1, 1, "#ffe25a");
    };
    flower(22, 26, FL[0]); flower(34, 28, FL[1]); flower(46, 25, FL[2]);
    for (const [x, y] of [[28, 23], [40, 31], [18, 31], [50, 31], [41, 22]]) { px(x, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y + 1, "#ffffff"); px(x + 1, y + 1, KEYS[1]); }
    line(24, 29, 30, 31, "#2a8c4a"); line(38, 25, 42, 27, "#2a8c4a");
    part(() => { rect(6, 36, 56, 11, WOOD); rect(7, 36, 54, 2, WOOD[3]); });
    const pressed = [Math.floor(t / 3) * 5 % 13, (Math.floor(t / 4) * 3 + 7) % 13];
    for (let i = 0; i < 13; i++) {
      const x = 8 + i * 4, d = pressed.includes(i) ? 1 : 0;
      rect(x, 39 + d, 3, 7, d ? "#ffe890" : KEYS[2]);
      rect(x, 45, 3, 1, d ? "#e0a830" : KEYS[0]);
      rect(x + 3, 39, 1, 7, "#5a5470");
    }
    for (const i of [0, 1, 3, 4, 5, 7, 8, 10, 11]) rect(10 + i * 4, 39, 3, 4, LINE);
    part(() => { rect(9, 46, 4, 11, WOOD); rect(55, 46, 4, 11, WOOD); });
    flower(21, 51, FL[1]); flower(47, 51, FL[0]); flower(34, 50, FL[3]);
    for (const [x, y, c] of [[27, 49, 2], [40, 53, 2], [16, 54, 0], [52, 49, 1], [28, 54, 1]]) ell(x, y, 1.2, 1.2, FL[c][2]);
    rect(31, 54, 2, 2, "#ffd45a"); rect(36, 54, 2, 2, "#ffd45a");
    const notes = ["#f0526c", "#ffb428", "#a462e0", "#2a9ce0"];
    for (let k = 0; k < 4; k++) {
      const q = ((t + k * 12) % 48) / 48;
      const x = [14, 27, 43, 53][k] + Math.round(2 * Math.sin(q * 9 + k)), y = 15 - q * 9;
      part(() => {
        ell(x, y, 1.8, 1.4, notes[k]);
        rect(x + 1, y - 7, 2, 7, notes[k]);
        if (k % 2) { rect(x + 3, y - 7, 2, 2, notes[k]); rect(x + 4, y - 5, 1, 2, notes[k]); }
        else { rect(x + 1, y - 7, 6, 2, notes[k]); rect(x + 5, y - 6, 2, 5, notes[k]); ell(x + 4, y - 1, 1.8, 1.4, notes[k]); }
      });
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
return street_piano_16bit;
},
function(){
const chupacabra_16bit = (() => {
  // 赤目のチュパカブラ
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
    const SKIN = R("33463c 4a6350 678268 87a283 a8bf9c");
    const BELLY = R("6f8468 94a884 b6c6a0 d2debc");
    const SPINE = R("3a2448 5c386c 86549a b680c4");
    const CLAW = R("b8ac90 e8dcc0 fffaec");
    const u = t % 24;
    let jump = 0, squash = 0;
    if (u >= 6 && u < 18) jump = Math.round(5 * Math.sin(Math.PI * (u - 6) / 12));
    else if (u >= 3 && u < 6) squash = 2;
    else if (u >= 18 && u < 21) squash = 21 - u;
    const y = -jump + squash, legs = jump > 0 ? 3 : 0, snarl = u >= 18 || u < 2;
    const SH = R("241a30 3a2e48");
    ell(34, 61, 16 - jump * 0.8, 1, SH[1]);
    const spikes = [[14, 22, 6, 18], [12, 31, 5, 30], [14, 41, 7, 42], [54, 22, 61, 18], [56, 31, 63, 30], [54, 41, 60, 42]];
    part(() => {
      for (const [bx, by, tx, ty] of spikes) poly([[bx + (bx < 34 ? 6 : -6), by - 4 + y], [tx, ty - 3 + y], [bx + (bx < 34 ? 5 : -5), by + 4 + y]], SPINE);
      poly([[27, 13 + y], [34, 4 + y], [41, 13 + y]], SPINE);
    });
    part(() => {
      seg(53, 45 + y, 59, 51 + y, 3, 2, SKIN);
      seg(59, 51 + y, 62, 46 + y - legs, 2, 1, SKIN);
    });
    part(() => { ell(34, 43 + y, 14 + squash * 0.5, 12 - squash * 0.5, SKIN); });
    part(() => { ell(34, 46 + y, 8, 8 - squash * 0.5, BELLY); });
    line(29, 44 + y, 39, 44 + y, BELLY[0]); line(30, 48 + y, 38, 48 + y, BELLY[0]);
    for (const s of [-1, 1]) {
      part(() => {
        ell(34 + s * 15, 48 + y - legs, 7 + squash * 0.5, 7, SKIN);
        seg(34 + s * 17, 51 + y - legs, 34 + s * 15, 57 + y - legs * 1.5, 3, 2.5, SKIN);
        ell(34 + s * 16, 58 + y - legs * 1.5, 6, 2.5, SKIN);
      });
      for (let k = -1; k <= 1; k++) { px(34 + s * 16 + k * 4, 59 + y - legs * 1.5, CLAW[2]); px(34 + s * 16 + k * 4, 60 + y - legs * 1.5, CLAW[0]); }
      part(() => {
        const hx = 34 + s * 7, hy = (jump > 0 ? 50 : 54) + y - legs;
        seg(34 + s * 11, 40 + y, hx + s * 1, hy - 4, 3.2, 2.6, SKIN);
        ell(hx, hy - 2, 3.4, 2.8, SKIN);
      });
      const hx = 34 + s * 7, hy = (jump > 0 ? 50 : 54) + y - legs;
      for (let k = -1; k <= 1; k++) { px(hx + k * 2, hy + 1, CLAW[2]); px(hx + k * 2, hy + 2, CLAW[0]); }
    }
    for (const s of [-1, 1]) {
      part(() => {
        poly([[34 + s * 9, 17 + y], [34 + s * 25, 6 + y + (jump > 5 ? 2 : 0)], [34 + s * 17, 25 + y]], SKIN);
        poly([[34 + s * 13, 17 + y], [34 + s * 21, 11 + y + (jump > 5 ? 2 : 0)], [34 + s * 16, 21 + y]], R("7a3a56 a85670 c87888"));
      });
    }
    part(() => { ell(34, 24 + y, 18, 13, SKIN); });
    ell(34, 31 + y, 9, 6, BELLY);
    const glow = u % 8 < 4;
    for (const s of [-1, 1]) {
      const ex = 34 + s * 8.5, ey = 22 + y;
      ell(ex, ey, 6.5, 6, LINE);
      ell(ex, ey, 5, 4.6, R("7c0618 b80e24 ee2430 ff6048"));
      ell(ex - s, ey, glow ? 2 : 1.4, glow ? 3 : 2.4, "#ffb040");
      rect(ex - s - 0.5, ey - 2, 2, 5, "#4a0010");
      rect(ex - 3, ey - 3, 2, 2, "#ffffff");
      line(ex + s * 6, ey - 8, ex - s * 5, ey - 5, SKIN[0]); line(ex + s * 6, ey - 7, ex - s * 4, ey - 5, SKIN[0]);
      if (glow) { glint(ex + s * 7, ey, "#ff4a3a"); glint(ex + s * 8, ey, "#ff4a3a"); }
    }
    px(32, 29 + y, SKIN[0]); px(36, 29 + y, SKIN[0]);
    const mh = snarl ? 4 : 2;
    part(() => { poly([[26, 32 + y], [42, 32 + y], [39, 33 + mh + y], [29, 33 + mh + y]], "#4a0c22"); });
    for (const x of [28, 39]) { rect(x, 32 + y, 2, 3, CLAW[2]); px(x + (x < 34 ? 1 : 0), 35 + y, CLAW[2]); }
    for (const x of [32, 35]) px(x, 32 + y, CLAW[1]);
    if (snarl) ell(34, 36 + y, 3, 1.2, "#e8607c");
    if (u >= 18 && u < 22) {
      for (const s of [-1, 1]) { const d = (u - 18) * 3; glint(34 + s * (20 + d), 59, "#b8a0c8"); glint(34 + s * (21 + d), 58, "#b8a0c8"); glint(34 + s * (19 + d), 57, "#d8c8e4"); }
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
return chupacabra_16bit;
}
]);
