window.pixelBatch("5361-16bit",[
function(){
const ski_moguls_16bit = (() => {
  const S = 76;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const scroll = f * 2;
    const air = f >= 32;
    const bumpAt = x => 3.6 * Math.cos((x + scroll) * TAU / 16);
    const surf = x => Math.round(49 + (x - 35) * 0.28 - bumpAt(x));
    part(() => {
      for (let x = 4; x <= 66; x++) {
        const s = surf(x), slopeUp = bumpAt(x + 2) - bumpAt(x);
        const bottom = Math.min(68, 64 + Math.round((x - 4) / 10));
        for (let y = s; y <= bottom; y++) {
          const d = y - s;
          let c = d < 2 ? "#ffffff" : slopeUp > 1.2 && d < 8 ? "#b4cdf0" : slopeUp < -1.2 && d < 6 ? "#f4faff" : "#dceafd";
          if (d > 11) c = (x + y) % 3 === 0 ? "#8fa9dc" : "#b4cdf0";
          if (y > bottom - 3) c = "#8fa9dc";
          if ((x + scroll + y * 5) % 23 === 0 && d > 2) c = "#ffffff";
          px(x, y, c);
        }
      }
    });
    const bend = air ? 0 : Math.round(3 + 3 * Math.cos((35 + scroll) * TAU / 16));
    const u = (f - 32) / 16;
    const lift = air ? Math.round(Math.sin(u * Math.PI) * 6) : 0;
    const ground = surf(35) - lift;
    const foot = ground - 3;
    const spread = air ? Math.sin(u * Math.PI) : 0;
    const hipX = 33, hipY = foot - 12 + bend;
    const shX = 36, shY = hipY - 9;
    const PANT = ["#1c2246", "#2e3870", "#4656a0"];
    const JK = ["#9c1830", "#d02432", "#f04a3c", "#ff8466"];
    const skis = [];
    if (spread > 0.25) {
      const a = spread;
      skis.push([35 - 11 * a - 9, foot - 4 * a - 5 * a, 35 - 11 * a + 9, foot - 4 * a + 7 * a]);
      skis.push([35 + 11 * a - 9, foot - 4 * a + 4 * a, 35 + 11 * a + 9, foot - 4 * a - 8 * a]);
    } else {
      skis.push([22, foot - 1, 48, foot + 4]);
      skis.push([25, foot + 1, 51, foot + 6]);
    }
    const feet = spread > 0.25 ? [[35 - 11 * spread, foot - 4 * spread], [35 + 11 * spread, foot - 4 * spread]] : [[34, foot], [38, foot + 2]];
    part(() => { cap(shX - 3, shY + 3, shX - 10, shY + 8, 1.8, 1.8, JK.slice(0, 3)); line(shX - 10, shY + 8, shX - 17 - spread * 3, shY + 17 - spread * 6, "#59607a"); ell(shX - 16 - spread * 3, shY + 15 - spread * 6, 2, 1, "#ffd93d"); });
    feet.forEach(([fx, fy], i) => {
      part(() => {
        const kx = spread > 0.25 ? (hipX + fx) / 2 + (i ? 3 : -3) : hipX + 4 + bend * 0.7 + i * 2;
        const ky = spread > 0.25 ? (hipY + fy) / 2 : (hipY + fy) / 2 + 1;
        cap(hipX + i * 2, hipY, kx, ky, 3, 2.6, PANT);
        cap(kx, ky, fx, fy - 2, 2.6, 2.2, PANT);
        rect(fx - 2, fy - 3, 5, 3, "#eef2fa");
      });
    });
    skis.forEach(([x0, y0, x1, y1], i) => part(() => {
      cap(x0, y0, x1, y1, 1.4, 1.4, (x, y, q) => q < 0.15 || q > 0.85 ? "#ffd93d" : i ? "#2bb8b0" : "#3fd8c8");
      line(x1, y1, x1 + 2, y1 - 2, "#ffd93d");
    }));
    part(() => {
      cap(hipX + 1, hipY - 1, shX, shY + 2, 4.5, 5.5, JK);
      line(shX - 3, shY + 4, shX + 3, shY + 5, "#ffd93d");
    });
    const hx = shX + 2, hy = shY - 6;
    part(() => {
      ell(hx, hy, 6, 6, ["#132a6b", "#1d47a8", "#2b6fe0", "#4f9cff", "#9fd2ff"]);
      rect(hx - 1, hy + 1, 7, 5, "#ffd1a8");
      rect(hx - 1, hy - 1, 8, 3, "#2a1c30");
      rect(hx + 1, hy - 1, 5, 2, "#ff9a2a"); px(hx + 2, hy - 1, "#fff29a");
      px(hx + 3, hy + 4, "#b0533c");
    });
    part(() => { cap(shX + 3, shY + 3, shX + 10, shY + 7 - spread * 7, 2, 2, JK); ell(shX + 11, shY + 8 - spread * 8, 2, 2, "#2a1c30"); line(shX + 11, shY + 8 - spread * 8, shX + 6 + spread * 13, shY + 20 - spread * 17, "#59607a"); }, K);
    if (!air || u > 0.9) {
      for (let i = 0; i < 9; i++) {
        const q = ((f + i * 5) % 8) / 8;
        const x = 24 - q * 14 - (i % 3) * 2, y = surf(26) - 2 - Math.sin(q * Math.PI) * (3 + i % 4 * 2);
        px(x, y, "#ffffff"); if (q < 0.6) { px(x + 1, y, "#dceafd"); px(x, y + 1, "#b4cdf0"); }
      }
    } else if (u > 0.3 && u < 0.7) {
      spark(10, 22, 3, "#ffd93d"); spark(61, 14, 2, "#7fd8e8");
    }
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return ski_moguls_16bit;
},
function(){
const muay_thai_headband_16bit = (() => {
  const S = 76;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * TAU / 48;
    const bob = Math.round(3 * Math.sin(t * 2));
    const THREAD = [["#8c1c2c", "#d0292f", "#ff6a58"], ["#b8b0c8", "#f0ecf6", "#ffffff"], ["#14336e", "#2257b8", "#4f8cf0"], ["#b8770c", "#f5b81c", "#ffe45a"]];
    const ring = (cx, cy, rx, ry, r, cols, front) => {
      for (let i = 0; i < 72; i++) {
        const a = i / 72 * TAU, s = Math.sin(a);
        if ((s >= 0) !== front) continue;
        const x = cx + Math.cos(a) * rx, y = cy + s * ry;
        const col = cols[Math.floor((i + 2) / 6) % cols.length];
        ell(x, y, r, r, col);
      }
    };
    const tassel = (x, y, sway, col, len) => part(() => {
      for (let k = -3; k <= 3; k++) {
        line(x, y, x + k * 1.2 + sway, y + len - Math.abs(k) * 0.6, col[k < -1 ? 2 : k > 1 ? 0 : 1]);
      }
      ell(x, y + 1, 2.4, 2, ["#b8770c", "#f5b81c", "#ffe45a"]);
    });
    const cy = 24 + bob;
    const sw = Math.sin(t * 2 - 1.2) * 2.5;
    for (let i = 0; i < 2; i++) {
      const flick = 0.65 + 0.35 * Math.sin(t * 4 + i * 2);
      for (let k = 0; k < 9; k++) {
        const a = -Math.PI + (k + 0.5) / 9 * Math.PI + i * 0.17;
        const r0 = 27 + i * 3, r1 = r0 + 3 * flick;
        if (i === 0 && k % 2 === Math.floor(f / 6) % 2) line(34 + Math.cos(a) * r0, cy + 3 + Math.sin(a) * r0 * 0.68, 34 + Math.cos(a) * r1, cy + 3 + Math.sin(a) * r1 * 0.68, "#ffc93c");
      }
    }
    part(() => {
      cap(50, cy - 2, 58, cy + 5, 3, 2.4, THREAD[0]);
      cap(58, cy + 5, 62 + sw * 0.4, cy + 14, 2.4, 2, THREAD[2]);
    });
    tassel(62 + Math.round(sw * 0.4), cy + 15, sw, THREAD[0], 10);
    part(() => ring(32, cy, 22, 10, 3.3, THREAD, false));
    part(() => {
      ring(32, cy, 22, 10, 3.6, THREAD, true);
      for (let i = 3; i < 36; i += 6) {
        const a = i / 72 * TAU;
        line(32 + Math.cos(a) * 22 - 1, cy + Math.sin(a) * 10 - 3, 32 + Math.cos(a) * 22 + 1, cy + Math.sin(a) * 10 + 3, "#ffe45a");
      }
    });
    part(() => { ell(52, cy - 1, 3.5, 4, ["#b8770c", "#f5b81c", "#ffe45a"]); });
    const band = (cx, col, phase) => {
      const yy = 52 + Math.round(Math.sin(t * 2 + phase));
      const cols = [col, col, THREAD[3]];
      part(() => ring(cx, yy, 10, 4.5, 2.4, cols, false));
      part(() => ring(cx, yy, 10, 4.5, 2.8, cols, true));
      const s2 = Math.sin(t * 2 + phase - 1) * 2;
      tassel(cx + (cx < 35 ? -9 : 9), yy + 2, s2, col, 11);
    };
    band(19, THREAD[0], 1.5);
    band(47, THREAD[2], 3.5);
    const k = Math.floor(f / 4) % 4;
    const p = [[9, 12], [58, 8], [33, 44], [14, 36]][k];
    spark(p[0], p[1], f % 4 === 1 || f % 4 === 2 ? 3 : 1, "#ffe45a");
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return muay_thai_headband_16bit;
},
function(){
const breakdance_16bit = (() => {
  const S = 76;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f * TAU / 24;
    const c = Math.cos(a), s = Math.sin(a);
    const PANT = ["#1c2a5a", "#2b4696", "#3f6ad0", "#6f9cf0"];
    const PANT2 = ["#141c3e", "#1f3068", "#2b4696"];
    const SHIRT = ["#a85c08", "#e0901c", "#ffb830", "#ffdc70"];
    const SKINR = ["#a85a48", "#d88a64", "#f5b488", "#ffd6ae"];
    part(() => { ell(35, 62, 26, 4, "#8a86a8"); ell(35, 62, 18, 2.5, "#6c688c"); }, null);
    const hip = [35 + 2 * s, 41 + c];
    const sh = [35 + 10 * c, 52 + 3 * s];
    const head = [35 + 18 * c, 52 + 4 * s];
    const spread = 22 + 2 * Math.cos(2 * a);
    const footA = [35 - spread, 21 + 9 * s], footB = [35 + spread, 21 - 9 * s];
    const leg = (foot, front, dir) => part(() => {
      const kx = (hip[0] + foot[0]) / 2 + dir, ky = (hip[1] + foot[1]) / 2 - 1;
      const r = front ? PANT : PANT2;
      cap(hip[0], hip[1], kx, ky, 4.6, 3.8, r);
      cap(kx, ky, foot[0], foot[1], 3.8, 2.8, r);
      const tx = (foot[0] - kx), ty = (foot[1] - ky), n = Math.hypot(tx, ty);
      cap(foot[0] + tx / n * 1, foot[1] + ty / n * 1, foot[0] + tx / n * 4 - ty / n * 3 * dir, foot[1] + ty / n * 4 + tx / n * 3 * dir, 3.2, 2.6, ["#b8b0c8", "#e8e4f0", "#ffffff"]);
      line(foot[0] - 1, foot[1], foot[0] + 1, foot[1] + 1, "#d0292f");
    });
    const arm = (dir) => part(() => {
      const hx = sh[0] - 9 * s * dir, hy = Math.min(62, sh[1] + 7 + 2 * c * dir);
      cap(sh[0], sh[1], (sh[0] + hx) / 2 - 2 * dir, (sh[1] + hy) / 2, 2.8, 2.4, SHIRT);
      cap((sh[0] + hx) / 2 - 2 * dir, (sh[1] + hy) / 2, hx, hy, 2.2, 1.9, SKINR);
      ell(hx, hy, 2.4, 2, SKINR);
    });
    for (let k = 0; k < 2; k++) {
      const foot = k ? footB : footA;
      for (let j = 0; j < 22; j++) {
        const b = a + k * Math.PI - j * 0.085;
        const rx = 27, x = 35 - Math.cos(k ? b + Math.PI : b) * rx * (k ? -1 : 1);
        const y = 21 + (k ? -9 : 9) * Math.sin(b - k * Math.PI) - 7;
        if (j > 2) {
          px(x, y, j < 12 ? "#1f8fd0" : "#59c8f0");
          if (j < 12) px(x, y + 1, "#8fdcff");
        }
      }
      for (let j = 0; j < 7; j++) {
        px(foot[0] - 3 + j, foot[1] + 9 + Math.abs(j - 3) * -0.6, j % 2 ? "#59c8f0" : "#a8e4ff");
      }
    }
    const aFront = s > 0;
    if (s < 0) { arm(1); }
    leg(aFront ? footB : footA, false, aFront ? 1 : -1);
    const headBehind = s < -0.3;
    const drawHead = () => {
      const [x, y] = head;
      part(() => {
        ell(x, y, 7, 6.5, SKINR);
        const face = s > -0.3;
        if (face) {
          const fx = Math.round(x - c * 1);
          rect(fx - 3, y + 1, 2, 2, K); rect(fx + 2, y + 1, 2, 2, K);
          line(fx - 1, y + 4, fx + 1, y + 4, "#8c3a38");
        }
      });
      part(() => {
        ell(x, y - 3, 7.5, 4.5, ["#8c1c2c", "#d0292f", "#f04a3c", "#ff8466"]);
        rect(x - 7, y - 2, 15, 2, "#a4172f");
        const bx = c >= 0 ? 1 : -1;
        cap(x + bx * 5, y - 1, x + bx * 10, y - 1, 1.4, 1, "#d0292f");
        px(x, y - 6, "#ffffff");
      });
    };
    if (headBehind) drawHead();
    part(() => {
      cap(hip[0], hip[1] + 2, sh[0], sh[1], 5.5, 7, SHIRT);
      ell(hip[0], hip[1], 6, 5, PANT);
      line((hip[0] + sh[0]) / 2 - 2, (hip[1] + sh[1]) / 2 + 1, (hip[0] + sh[0]) / 2 + 2, (hip[1] + sh[1]) / 2 + 1, "#fff6c8");
    });
    leg(aFront ? footA : footB, true, aFront ? -1 : 1);
    if (!headBehind) drawHead();
    if (s >= 0) arm(1);
    arm(-1);
    if (f % 12 < 6) { spark(10, 46, f % 12 < 3 ? 2 : 1, "#ffd93d"); spark(61, 40, f % 12 < 3 ? 1 : 2, "#ffd93d"); }
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return breakdance_16bit;
},
function(){
const horse_racing_16bit = (() => {
  const S = 76;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * TAU / 12;
    const HORSE = ["#4a1c18", "#7a2e1c", "#a84a20", "#cc6e2a", "#ec9a48"];
    const FAR = ["#3a1618", "#5a2218", "#7a2e1c"];
    const MANE = ["#24101a", "#3e1a1e", "#63302a"];
    const bob = Math.round(1.6 * Math.sin(t));
    const leg = (hx, hy, phase, hind, ramp) => part(() => {
      const s = Math.sin(t + phase), c = Math.cos(t + phase);
      const a1 = s * 0.85 + (hind ? -0.1 : 0.15);
      const kx = hx + Math.sin(a1) * 11, ky = hy + Math.cos(a1) * 10;
      const bend = Math.max(0, c) * 1.3;
      const a2 = hind ? a1 + 0.45 - bend * 0.2 - Math.max(0, -s) * 0.3 : a1 - bend;
      const fx = kx + Math.sin(a2) * 10, fy = ky + Math.cos(a2) * 9;
      cap(hx, hy, kx, ky, 4, 2, ramp);
      cap(kx, ky, fx, fy, 1.8, 1.6, ramp);
      cap(fx, fy, fx + Math.sin(a2) * 2, fy + Math.cos(a2) * 2, 2.1, 2.4, ["#241824", "#3c2c38", "#5a4652"]);
    });
    const tail = part.bind(null, () => {
      for (let k = 0; k < 5; k++) {
        const w = Math.sin(t - k * 0.6) * 2.5;
        cap(16, 33 + bob + k * 0.7, 11, 33 + bob + k * 2 + w * 0.5, 2.4, 2, MANE);
        cap(11, 33 + bob + k * 2 + w * 0.5, 6 + k * 0.8, 35 + bob + k * 3 + w, 2, 0.6, MANE);
      }
    });
    tail();
    leg(22, 43 + bob, 2.4, true, FAR);
    leg(45, 43 + bob, 5.3, false, FAR);
    part(() => {
      ell(25, 39 + bob, 12, 10, HORSE);
      ell(41, 40 + bob, 11, 9.5, HORSE);
      cap(25, 38 + bob, 42, 39 + bob, 8.5, 8.5, HORSE);
    });
    const hb = Math.round(1.5 * Math.sin(t + 1));
    part(() => {
      cap(44, 37 + bob, 55, 25 + hb, 7.5, 4.5, HORSE);
      poly([[53, 21 + hb], [59, 20 + hb], [69, 31 + hb], [68, 35 + hb], [64, 36 + hb], [57, 30 + hb], [52, 29 + hb]], (x, y) => tone(HORSE, 0.95 - (y - 20 - hb) / 20));
      poly([[53, 22 + hb], [53, 15 + hb], [58, 21 + hb]], HORSE[2]);
      line(58, 22 + hb, 62, 26 + hb, "#fff0d8"); line(59, 22 + hb, 66, 30 + hb, "#fff0d8");
      rect(58, 25 + hb, 2, 2, K); px(58, 25 + hb, "#ffffff");
      px(67, 33 + hb, "#24101a");
      line(60, 33 + hb, 64, 28 + hb, "#2a1c30");
    });
    part(() => {
      for (let k = 0; k < 6; k++) {
        const x = 54 - k * 2.6, y = 21 + k * 3 + hb * (1 - k / 6) + bob * (k / 6);
        cap(x, y, x - 6, y - 1 + Math.sin(t - k) * 2, 2, 0.6, MANE);
      }
      cap(55, 20 + hb, 60, 22 + hb, 1.5, 1, MANE);
    });
    leg(21, 44 + bob, 3.1, true, HORSE.slice(0, 4));
    leg(45, 44 + bob, 0, false, HORSE.slice(0, 4));
    const jb = Math.round(1.2 * Math.sin(t - 1.2)) + bob;
    part(() => {
      rect(29, 30 + bob, 14, 9, (x, y) => y > 36 + bob ? "#c3cbdc" : "#ffffff");
      rect(34, 32 + bob, 4, 5, "#d0292f");
      line(35, 33 + bob, 35, 35 + bob, "#ffffff");
    });
    part(() => {
      cap(29, 24 + jb, 40, 29 + jb, 3.2, 2.8, ["#c3cbdc", "#eef2fa", "#ffffff"]);
      cap(40, 29 + jb, 36, 37 + jb, 2.4, 2, ["#24101a", "#3e2a3a", "#6a5068"]);
      line(35, 38 + jb, 39, 38 + jb, "#f0bd3c");
    });
    part(() => {
      cap(29, 23 + jb, 41, 17 + jb, 5, 5, (x, y) => {
        const stripe = Math.floor((x + y) / 4) % 2 === 0;
        return stripe ? (y < 19 + jb ? "#4fd0e0" : "#1f9cc0") : (y < 19 + jb ? "#ff6fa8" : "#d8327a");
      });
    });
    part(() => {
      ell(46, 12 + jb, 5, 5, ["#ffcb3d", "#ffe27a", "#fff6c0"]);
      ell(46, 10 + jb, 5.5, 3.6, ["#8c1c2c", "#d0292f", "#ff6a58"]);
      rect(45, 13 + jb, 7, 4, "#ffd1a8");
      px(49, 14 + jb, K); px(49, 13 + jb, K);
      rect(48, 12 + jb, 4, 1, "#2a1c30");
    });
    part(() => {
      cap(39, 19 + jb, 47, 23 + jb, 2.6, 2, ["#1f9cc0", "#4fd0e0", "#a0f0f8"]);
      cap(47, 23 + jb, 52, 25 + jb, 1.6, 1.6, ["#d88a64", "#ffd1a8"]);
    });
    line(52, 25 + jb, 62, 32 + hb, "#2a1c30");
    for (let i = 0; i < 14; i++) {
      const p = ((f + i * 5) % 12) / 12;
      const x = 27 - p * 16 - (i % 4) * 2, y = 65 - Math.sin(p * Math.PI) * (3 + (i % 5) * 2);
      const col = i % 3 === 0 ? "#6e4628" : i % 3 === 1 ? "#a8703c" : "#d0a064";
      px(x, y, col); px(x + 1, y, col);
      if (p < 0.5) { px(x, y + 1, col); px(x + 1, y + 1, "#6e4628"); }
    }
    for (let i = 0; i < 6; i++) {
      const x = 62 - ((f * 3 + i * 10) % 56);
      line(x, 68, x + 4, 68, "#8a6a4a");
    }
    if (f % 12 < 6) { line(6, 20, 16, 20, "#7fb0e0"); line(9, 25, 20, 25, "#a8ccee"); }
    else { line(5, 18, 13, 18, "#a8ccee"); line(8, 27, 17, 27, "#7fb0e0"); }
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return horse_racing_16bit;
},
function(){
const granite_block_16bit = (() => {
  const S = 74;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const speck = (x, y, base, dark, light, mid) => {
      let n = (Math.imul(x * 374761 + y * 668265 + 12345, 1274126177) >>> 9) % 17;
      if (n < 2) return dark;
      if (n === 2 || n === 3) return mid;
      if (n === 4 || n === 5) return light;
      return base;
    };
    const sweep = -10 + f * 2.3;
    part(() => {
      poly([[5, 24], [22, 9], [66, 11], [49, 27]], (x, y) => {
        const d = x + y * 0.8 - sweep - 12;
        if (d > 0 && d < 7 || d > 10 && d < 13) return speck(x, y, "#f4f4f8", "#9a98a8", "#ffffff", "#e4d4d8");
        return speck(x, y, "#c9c9d2", "#4a4858", "#f4f2f6", "#b89a9e");
      });
    });
    part(() => {
      poly([[5, 25], [48, 28], [48, 62], [6, 58]], (x, y) => {
        const d = x + y * 0.8 - sweep - 12;
        if (d > 0 && d < 7 || d > 10 && d < 13) return speck(x, y, "#cfcfda", "#6c6a7c", "#ffffff", "#c8acb4");
        return speck(x, y, "#9c9bab", "#34324a", "#dcdae4", "#8c747e");
      });
    });
    const rough = [[50, 28], [57, 22], [61, 22], [66, 13], [68, 25], [65, 33], [68, 42], [64, 49], [66, 55], [58, 56], [55, 61], [49, 63]];
    part(() => {
      poly(rough, (x, y) => speck(x, y, "#706e84", "#2e2c42", "#a5a2b6", "#5c5064"));
      const facet = (pts, base, light) => poly(pts, (x, y) => speck(x, y, base, "#2e2c42", light, base));
      facet([[50, 29], [59, 25], [57, 39], [50, 44]], "#8a889e", "#bcbacc");
      facet([[59, 25], [66, 16], [66, 30], [57, 39]], "#5a586e", "#807e94");
      facet([[50, 45], [60, 41], [55, 53], [50, 52]], "#504c64", "#7a768c");
      facet([[60, 41], [66, 43], [63, 50], [55, 54]], "#807a90", "#aca8bc");
      line(50, 44, 57, 39, "#c4c2d4"); line(57, 39, 59, 25, "#c4c2d4"); line(57, 39, 66, 31, "#3a3850");
      line(60, 41, 55, 53, "#383650"); line(50, 53, 57, 58, "#9a96aa");
    });
    line(6, 25, 48, 28, "#eeecf4");
    line(48, 29, 48, 61, "#c8c6d6");
    line(49, 27, 65, 12, "#e4e2ec");
    for (const [x, y, p] of [[18, 16, 0], [40, 40, 16], [15, 48, 32]]) {
      const k = (f + p) % 48;
      if (k < 9) spark(x + Math.floor(k / 3), y, k < 3 || k > 5 ? 2 : 4, "#fff6c8");
    }
    part(() => {
      ell(9, 64, 3.5, 2.5, ["#4a4858", "#77758a", "#c9c9d2"]);
      ell(60, 65, 4, 2.6, ["#4a4858", "#77758a", "#c9c9d2"]);
      ell(66, 62, 2, 1.6, ["#4a4858", "#9c9bab"]);
    });
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return granite_block_16bit;
},
function(){
const labradorite_16bit = (() => {
  const S = 74;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * TAU / 48;
    const outline = [[18, 9], [32, 5], [49, 8], [61, 18], [66, 33], [62, 50], [52, 62], [35, 66], [18, 61], [8, 49], [5, 33], [9, 18]];
    const DARK = ["#1c1e2c", "#2c3040", "#404656", "#596072", "#7b8496"];
    const HUES = [["#14505c", "#1c8a90", "#2fc8b8", "#a0fff0"], ["#14386e", "#1e62b8", "#3aa0f0", "#b4e4ff"], ["#1f5a36", "#2f9c58", "#7ee06a", "#e8ffb0"], ["#6e5212", "#b8861c", "#f0c83c", "#fff6b0"]];
    part(() => {
      poly(outline, (x, y) => {
        const nx = (x - 35) / 31, ny = (y - 35) / 31, d = Math.min(1, nx * nx + ny * ny);
        const vein = Math.sin(x * 0.35 + y * 0.18 + Math.sin(y * 0.3) * 2);
        let base = tone(DARK, -0.35 * nx - 0.45 * ny + 0.55 * Math.sqrt(1 - d) + (vein > 0.82 ? 0.15 : 0));
        const u = (x * 0.8 - y * 0.6), v = (x * 0.6 + y * 0.8);
        const zone = (px0, py0, rx, ry, phase, hue) => {
          const ox = x - px0 - Math.cos(t + phase) * 3, oy = y - py0 - Math.sin(t + phase) * 2;
          const a = ox * 0.77 - oy * 0.64, b = ox * 0.64 + oy * 0.77;
          const edge = Math.sin(v * 0.9 + u * 0.15) * 0.18;
          const k = 1 - Math.hypot(a / rx, b / ry) + edge;
          const power = 0.55 + 0.45 * Math.sin(t + phase);
          if (k <= 0 || power < 0.15) return null;
          const flake = Math.sin(u * 1.1 + Math.sin(v * 0.5) * 2) * 0.12;
          const lv = k * 0.9 + power * 0.55 + flake - 0.25;
          if (lv < 0.2) return (x + y) % 2 === 0 ? hue[0] : null;
          return hue[lv < 0.45 ? 0 : lv < 0.7 ? 1 : lv < 1.0 ? 2 : 3];
        };
        return zone(28, 27, 22, 10, 0, HUES[Math.floor((f + 6) / 24) % 2]) ||
          zone(44, 45, 18, 9, 2.4, HUES[1 - Math.floor((f + 6) / 24) % 2]) ||
          zone(48, 23, 11, 6, 4.2, HUES[2]) ||
          zone(22, 49, 12, 6, 3.5, HUES[3]) || base;
      });
    });
    line(19, 11, 30, 7, "#c8d0e0"); line(11, 20, 17, 12, "#c8d0e0"); line(8, 30, 10, 22, "#96a0b4");
    line(14, 22, 18, 16, "#ffffff"); px(20, 14, "#ffffff"); px(13, 25, "#ffffff");
    line(52, 58, 60, 49, "#596072");
    for (const [x, y, p] of [[26, 24, 0], [46, 46, 20], [50, 20, 34]]) {
      const k = (f + p) % 48;
      if (k < 12) spark(x, y, k < 3 || k > 8 ? 2 : 4, "#c8fff6");
    }
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return labradorite_16bit;
},
function(){
const zoukin_16bit = (() => {
  const S = 74;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * TAU / 48;
    const SK = ["#a85a48", "#d88a64", "#f5b488", "#ffd6ae"];
    const CL = ["#8a8cae", "#b8bcd8", "#dfe3f2", "#f8f9ff"];
    const flat = f >= 30 && f < 46;
    part(() => {
      ell(35, 60, 29, 7, ["#3c5a78", "#5a7e9c", "#86aec8"]);
      ell(35, 59, 26, 5, (x, y) => Math.sin(x / 3 + y - t * 3) > 0.75 ? "#c8f0ff" : y < 58 ? "#2f7fb4" : "#4aa4d4");
      poly([[6, 61], [12, 65], [24, 67], [46, 67], [58, 65], [64, 61], [62, 68], [8, 68]], (x) => tone(["#2c4058", "#4a6884", "#6e94ae", "#a8cce0"], 1 - (x - 6) / 60));
    });
    const hand = (x, y, s, rot) => {
      part(() => { cap(x - s * 3, y + 1 + rot, x - s * 6, y + 3 + rot * 2, 4.4, 4.6, ["#1f4a6e", "#2f74a4", "#59a8d8"]); });
      part(() => {
        ell(x, y + rot, 5.5, 6, SK);
        cap(x - s * 5, y + 1 + rot, x, y + rot, 3.8, 5, SK);
      });
      for (let i = 0; i < 4; i++) part(() => { cap(x - 1 + s * 1, y - 4.5 + i * 3 + rot, x + s * 5, y - 4 + i * 3 + rot, 1.5, 1.5, SK); }, "#8c3a38");
      part(() => { cap(x - s * 3, y - 5 + rot, x + s * 2, y - 7 + rot, 2, 1.6, SK); }, "#8c3a38");
    };
    if (!flat) {
      const tw = f < 30 ? f * 0.9 : 0;
      const rot = f < 30 ? Math.round(2 * Math.sin(t * 4)) : 0;
      part(() => {
        area(12, 15, 58, 43, (x, y) => {
          const q = (x - 12) / 46;
          const mid = 29 + Math.sin(q * Math.PI) * 4 + rot * (1 - 2 * q);
          const hw = 8 - Math.sin(q * Math.PI) * 2 + Math.sin(x / 2.6 + tw * 0.7) * 1.2;
          const d = (y - mid) / hw;
          if (Math.abs(d) > 1) return null;
          const twist = (((x * 0.9 + (y - mid) * 1.3 + tw * 2) % 11) + 11) % 11;
          if (twist < 1.3) return CL[0];
          if (twist < 3) return CL[1];
          let c = tone(CL.slice(1), 0.75 - d * 0.55);
          if (Math.floor(twist) % 4 === 0 && x % 2 === 0) c = "#3a5aa8";
          return c;
        });
      });
      hand(16, 29, 1, rot);
      hand(54, 29, -1, -rot);
      for (let i = 0; i < 9; i++) {
        const p = ((f + i * 7) % 16) / 16;
        const x = 24 + (i * 11) % 24, y = 40 + p * p * 18;
        part(() => { ell(x, y + 1, 1.4, 1.6, "#59c8f0"); px(x, y - 1, "#59c8f0"); px(x, y, "#d8f8ff"); }, "#1f5a8c");
      }
      if (f % 8 < 4) { line(26, 14, 24, 10, "#59a8d8"); line(35, 13, 35, 9, "#59a8d8"); line(44, 14, 46, 10, "#59a8d8"); }
    } else {
      const k = f - 30;
      const snap = [3, -2, 1, -1][k] || 0;
      part(() => {
        area(13, 13, 57, 50, (x, y) => {
          const wave = Math.sin((x - 13) / 44 * Math.PI) * (snap + Math.sin(x / 5 - k) * 0.7);
          const v = y - 17 - wave;
          if (v < 0 || v > 28 || x < 14 || x > 56) return null;
          const u = x - 14, w = Math.round(v);
          if (u < 2 || u > 40 || w < 2 || w > 26) return CL[1];
          if ((w % 7 === 3 && u % 3 !== 0) || (u % 7 === 0 && w % 3 !== 0)) return "#3a5aa8";
          if ((u % 14 === 3 || u % 14 === 4) && w % 7 === 6) return "#d0292f";
          return tone(CL.slice(1), 0.95 - u / 70 - w / 80);
        });
      });
      hand(16, 25, 1, 0);
      hand(54, 25, -1, 0);
      if (k < 8) {
        spark(12, 10, k < 4 ? 3 : 2, "#ffd93d"); spark(58, 9, k < 4 ? 2 : 3, "#ffd93d");
        for (let i = 0; i < 6; i++) {
          const x = 18 + i * 7, y = 47 + k * 1.3 + (i % 2) * 3;
          px(x, y, "#59c8f0"); px(x, y + 1, "#1f8fd0");
        }
      } else spark(49, 22, k % 4 < 2 ? 3 : 2, "#fff29a");
    }
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return zoukin_16bit;
},
function(){
const sleep_mask_16bit = (() => {
  const S = 74;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * TAU / 48;
    const bob = Math.round(1.5 * Math.sin(t));
    const NAVY = ["#131a44", "#1f2a66", "#2e3d8c", "#4556b0", "#6c7ed4"];
    const cy = 43 + bob;
    part(() => {
      const strap = (x, y) => y < 22 + bob ? "#8a94d8" : "#5560a8";
      let prev = null;
      for (let i = 0; i <= 24; i++) {
        const a = Math.PI + i / 24 * Math.PI;
        const p = [35 + Math.cos(a) * 29, cy - 2 + Math.sin(a) * 22];
        if (prev) cap(prev[0], prev[1], p[0], p[1], 1.6, 1.6, strap);
        prev = p;
      }
    });
    const lobes = (x, y, m) => {
      const a = ((x - 20) / (17 - m)) ** 2 + ((y - cy) / (14 - m)) ** 2;
      const b = ((x - 50) / (17 - m)) ** 2 + ((y - cy) / (14 - m)) ** 2;
      const bridge = x > 24 && x < 46 && y > cy - 11 + m && y < cy + 6 - m - Math.max(0, 5 - Math.abs(x - 35) * 0.8);
      return a <= 1 || b <= 1 || bridge;
    };
    part(() => {
      area(2, cy - 15, 68, cy + 15, (x, y) => {
        if (!lobes(x, y, 0)) return null;
        if (!lobes(x, y, 1.6)) return y < cy ? "#b4a0e8" : "#7c68b8";
        const lx = x < 35 ? 20 : 50;
        const nx = (x - lx) / 17, ny = (y - cy) / 14, d = Math.min(1, nx * nx + ny * ny);
        if (!lobes(x, y, 3) && (x + y) % 3 === 0) return "#c8b8f0";
        return tone(NAVY, -0.3 * nx - 0.5 * ny + 0.62 * Math.sqrt(1 - d) + 0.05);
      });
    });
    for (const ex of [20, 50]) {
      for (let x = -7; x <= 7; x++) {
        const y = cy + 1 + Math.round(3.5 * (1 - (x / 7) ** 2));
        px(ex + x, y, "#fff6d8"); px(ex + x, y - 1, "#d8c8f8");
      }
      for (const x of [-6, -3, 0, 3, 6]) {
        const y = cy + 1 + Math.round(3.5 * (1 - (x / 7) ** 2));
        line(ex + x, y + 1, ex + x + Math.sign(x) * 2, y + 4, "#fff6d8");
      }
      px(ex - 9, cy + 4, "#e878a8"); px(ex - 8, cy + 4, "#e878a8"); px(ex + 8, cy + 4, "#e878a8"); px(ex + 9, cy + 4, "#e878a8");
    }
    const mx = 35 + Math.round(2 * Math.sin(t)), my = cy - 6;
    area(mx - 6, my - 6, mx + 6, my + 6, (x, y) => {
      if (Math.hypot(x - mx, y - my) > 5.3 || Math.hypot(x - mx - 3, y - my + 2) < 4.4) return null;
      return x < mx - 2 ? "#ffffff" : y > my + 2 ? "#e8d490" : "#fff6c0";
    });
    for (const [x, y, p] of [[12, -6, 0], [22, -9, 12], [47, -8, 24], [58, -5, 36]]) {
      const on = Math.sin(t * 2 + p) > 0.3;
      px(x, cy + y, on ? "#ffffff" : "#8c9ae8");
      if (on) { px(x - 1, cy + y, "#8c9ae8"); px(x + 1, cy + y, "#8c9ae8"); px(x, cy + y - 1, "#8c9ae8"); px(x, cy + y + 1, "#8c9ae8"); }
    }
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const r = 2 + p * 3.5, x = 42 + p * 18 + Math.sin(p * TAU) * 3, y = 32 - p * 22;
      part(() => {
        area(x - r, y - r, x + r, y + r, (a, b) => {
          const d = Math.hypot(a - x, b - y);
          return d <= r && d > r - 1.5 ? (b < y ? "#b8ecff" : "#6cb8f0") : null;
        });
        px(x - r * 0.4, y - r * 0.4, "#ffffff");
      }, "#38407c");
    }
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sleep_mask_16bit;
},
function(){
const pedometer_16bit = (() => {
  const S = 76;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * TAU / 48;
    const steps = Math.floor(f / 6);
    const swing = Math.sin(f * TAU / 12);
    const BODY = ["#1a5c6e", "#24889a", "#36b4bc", "#62d8d4", "#b0f4ea"];
    part(() => {
      rect(27, 2, 17, 12, (x, y) => tone(["#59607a", "#8e97b0", "#c3cbdc", "#eef2fa"], 0.9 - (x - 27) / 22));
      rect(31, 5, 9, 4, "#3c4258");
    });
    part(() => {
      ell(35, 38, 28, 29, BODY);
    });
    part(() => { rect(60, 30, 5, 7, "#ff8a3c"); rect(60, 30, 5, 2, "#ffb86a"); });
    part(() => {
      rect(17, 17, 37, 23, "#c3cbdc");
      rect(19, 19, 33, 19, (x, y) => (x + y > 45 && x + y < 52) || (x + y > 55 && x + y < 57) ? "#d8f4b8" : "#bfe49c");
      rect(19, 19, 33, 2, "#8cb474");
    }, "#132a3c");
    const LEFT = [
      ".###..",
      "#####.",
      "#####.",
      "#####.",
      ".###..",
      "......",
      ".###..",
      ".###.."
    ];
    const INK = "#1f3a2c";
    const step = steps % 2;
    art(22, 22 - (step ? 0 : 1), LEFT, { "#": step ? "#5a7a54" : INK });
    art(29, 22 - (step ? 1 : 0), LEFT, { "#": step ? INK : "#5a7a54" });
    for (let i = 0; i < 4; i++) {
      const h = 2 + ((i + steps) % 4) * 2;
      rect(38 + i * 3, 30 - h, 2, h, INK);
    }
    for (let i = 0; i < 8; i++) {
      const on = i <= steps % 8;
      rect(21 + i * 4, 32, 3, 4, on ? (i > 5 ? "#e0601c" : "#2a6a3a") : "#9cc484");
      px(22 + i * 4, 37, INK);
    }
    part(() => {
      ell(35, 53, 14, 10.5, "#c3cbdc");
      ell(35, 53, 12, 8.8, (x, y) => (x - 35) + (y - 53) < -9 ? "#4a6a84" : "#24384e");
    }, "#132a3c");
    const a = swing * 0.75;
    const bx = 35 + Math.sin(a) * 9, by = 47 + Math.cos(a) * 9;
    for (let i = -4; i <= 4; i++) px(35 + Math.sin(i * 0.19) * 12, 47 + Math.cos(i * 0.19) * 12, "#7fa0b8");
    line(35, 47, bx, by, "#eef2fa");
    line(36, 47, bx + 1, by, "#8e97b0");
    part(() => ell(bx, by, 3.6, 3.6, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]), "#132a3c");
    part(() => ell(35, 46, 2, 2, ["#8e97b0", "#eef2fa"]), "#132a3c");
    line(12, 30, 14, 24, "#d8fff8"); line(14, 23, 19, 17, "#d8fff8"); px(11, 33, "#ffffff"); px(11, 34, "#ffffff");
    if (Math.abs(swing) > 0.85) {
      const s = swing > 0 ? 1 : -1;
      line(35 + s * 16, 52, 35 + s * 18, 56, "#fff29a");
      line(35 + s * 18, 49, 35 + s * 21, 51, "#fff29a");
    }
    for (let i = 0; i < 2; i++) {
      if ((steps + i) % 2) spark(i ? 64 : 6, i ? 16 : 56, f % 6 < 3 ? 3 : 2, "#ffd93d");
    }
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return pedometer_16bit;
},
function(){
const gravity_orb_16bit = (() => {
  const S = 74;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * TAU / 48;
    const cx = 35, cy = 35;
    const pulse = Math.sin(t * 4);
    const ring = (front) => {
      for (let i = 0; i < 160; i++) {
        const a = i / 160 * TAU;
        if ((Math.sin(a) >= 0) !== front) continue;
        const warp = 1 + 0.07 * Math.sin(a * 3 + t * 4);
        const tilt = -0.35;
        const ex = Math.cos(a) * 27 * warp, ey = Math.sin(a) * 9 * warp;
        const x = cx + ex * Math.cos(tilt) - ey * Math.sin(tilt), y = cy + ex * Math.sin(tilt) + ey * Math.cos(tilt);
        const k = (((i / 160 - f / 24) % 0.5) + 0.5) % 0.5 * 2;
        const col = k > 0.8 ? "#ffffff" : k > 0.55 ? "#ff9cf0" : k > 0.3 ? "#c45cf0" : "#6c38b8";
        rect(x, y, k > 0.45 ? 2 : 1, k > 0.7 ? 2 : 1, col);
      }
    };
    for (let i = 0; i < 40; i++) {
      const p = ((i / 40 + f / 48) % 1);
      const a = i % 4 * TAU / 4 + p * 4.5 + i * 0.03;
      const r = 31 - p * 17;
      px(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.95, p > 0.6 ? "#d884ff" : "#7a4ac0");
    }
    area(cx - 20, cy - 20, cx + 20, cy + 20, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      if (d > 16.5 + pulse) return null;
      if (d > 15) return "#e47cff";
      if (d > 13.5) return "#8c34c8";
      return null;
    });
    part(() => ring(false), null);
    part(() => {
      ell(cx, cy, 13.5, 13.5, (x, y) => {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
        const swirl = Math.sin(Math.atan2(dy, dx) * 2 + d * 0.7 - t * 4);
        if (d < 3.5) return "#05020c";
        if (d > 11.5) return swirl > 0 ? "#6c28a8" : "#4a1a7c";
        return swirl > 0.6 ? "#4a1a7c" : swirl > -0.2 ? "#27104a" : "#130828";
      });
      line(cx - 8, cy - 7, cx - 5, cy - 10, "#e0b8ff"); px(cx - 9, cy - 4, "#b080e8");
    });
    ring(true);
    for (let i = 0; i < 9; i++) {
      const p = ((i * 0.444 + f / 48) % 1);
      const a = i * TAU / 9 * 4 + p * p * 4;
      const r = 29 * (1 - p * p * 0.93);
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      const size = p < 0.55 ? 1 : p < 0.8 ? 0.75 : 0.45;
      if (p > 0.93) { spark(x, y, 2, "#e47cff"); continue; }
      part(() => {
        if (i % 2) {
          const u = Math.cos(a + 2), v = Math.sin(a + 2);
          cap(x - u * 3 * size, y - v * 3 * size, x, y, 0.6, 3 * size, ["#2f7a38", "#56b447", "#a4e45c"]);
          cap(x, y, x + u * 3 * size, y + v * 3 * size, 3 * size, 0.5, ["#2f7a38", "#56b447", "#a4e45c"]);
          line(x - u * 3 * size, y - v * 3 * size, x + u * 2 * size, y + v * 2 * size, "#d8f890");
        } else {
          ell(x, y, 3.6 * size, 3 * size, ["#4c3c48", "#776270", "#a8929a", "#dcccc8"]);
        }
      });
    }
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return gravity_orb_16bit;
}
]);
