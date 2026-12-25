window.pixelBatch("4071-16bit",[
function(){
const american_football_16bit = (() => {
// アメフトボール
const S = 68, INK = "#251728";
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const rgb = {};
let G = [], P = [], T = { c: 1, s: 0, ox: 0, oy: 0, tx: 0, ty: 0 };

function shape(x0, y0, x1, y1, fn) {
  let a = 999, b = 999, e = -999, h = -999;
  for (let k = 0; k < 4; k++) {
    const cx = (k & 1 ? x1 : x0) - T.ox, cy = (k & 2 ? y1 : y0) - T.oy;
    const X = T.ox + T.tx + cx * T.c - cy * T.s, Y = T.oy + T.ty + cx * T.s + cy * T.c;
    a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); h = Math.max(h, Y);
  }
  for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(h) + 1); y++) {
    for (let x = Math.max(0, Math.floor(a) - 1); x <= Math.min(S - 1, Math.ceil(e) + 1); x++) {
      const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
      const lx = T.ox + dx * T.c + dy * T.s, ly = T.oy - dx * T.s + dy * T.c;
      if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
      const col = fn(lx, ly);
      if (col) G[y * S + x] = col;
    }
  }
}
function turn(a, ox, oy, tx, ty, fn) {
  const old = T;
  T = { c: Math.cos(a), s: Math.sin(a), ox: ox, oy: oy, tx: tx || 0, ty: ty || 0 };
  fn();
  T = old;
}
function pick(ramp, v) {
  if (typeof ramp === "string") return ramp;
  const k = Math.floor(v * ramp.length);
  return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
}
function rect(x, y, w, h, c) {
  shape(x, y, x + w - 1, y + h - 1, () => c);
}
function part(fn, edge) {
  const base = G;
  G = new Array(S * S).fill("");
  fn();
  const top = G;
  G = base;
  for (let i = 0; i < S * S; i++) {
    if (top[i]) G[i] = top[i];
    else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) G[i] = edge || INK;
  }
}
function glint(x, y, c) { P.push([Math.round(x), Math.round(y), c]); }
function sparkle(x, y, r, c, c2) {
  glint(x, y, c);
  for (let k = 1; k <= r; k++) {
    const col = k === r && c2 ? c2 : c;
    glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
  }
}

function scene(f, ph) {
  const BR = ["#3c140c", "#642410", "#8c3818", "#b45424", "#dc7c3c"];
  const bob = Math.round(Math.sin(ph * 2) * 2);
  const L = 29, W = 17;
  const spin = ph * 2;
  turn(-0.5, 34, 34, 0, bob, () => {
    const half = x => {
      const t = (x - 34) / L;
      return W * Math.pow(Math.max(0, 1 - t * t), 0.82);
    };
    part(() => {
      shape(34 - L, 34 - W, 34 + L, 34 + W, (x, y) => {
        if (Math.abs(x - 34) > L) return null;
        const h = half(x), dy = y - 34;
        if (Math.abs(dy) > h || h < 0.8) return null;
        const ny = dy / h, nx = (x - 34) / L;
        // 端の白帯
        if (Math.abs(Math.abs(x - 34 - ny * ny * 2 * Math.sign(x - 34)) - 17) < 1.8) return pick(["#8c90b4", "#c6cae2", "#eef0fa", "#ffffff"], 0.8 - ny * 0.6);
        let v = -0.2 * nx - 0.55 * ny + 0.58 * Math.sqrt(Math.max(0, 1 - ny * ny));
        // 革の継ぎ目（回転して流れる）
        for (let k = 0; k < 4; k++) {
          const a = spin + k * Math.PI / 2 + Math.PI / 4;
          if (Math.cos(a) > 0.1 && Math.abs(dy - Math.sin(a) * h) < 0.6) return BR[1];
        }
        if ((Math.round(x) * 5 + Math.round(y) * 3) % 13 === 0) v -= 0.18;
        return pick(BR, v + 0.08);
      });
    });
    // 縫い目
    if (Math.cos(spin) > -0.25) {
      const sy = 34 + Math.sin(spin) * 11;
      const thick = Math.max(0.35, Math.cos(spin));
      part(() => {
        rect(23, Math.round(sy), 23, thick > 0.6 ? 2 : 1, "#f4f4fc");
        for (let x = 24; x <= 44; x += 4) rect(x, Math.round(sy - 3.5 * thick), 2, Math.max(2, Math.round(8 * thick)), "#ffffff");
      }, "#4c1c0c");
    }
  });
  // 風を切る線
  for (let i = 0; i < 4; i++) {
    const t = ((f + i * 6) % 24) / 24;
    const base = [[9, 39], [14, 47], [23, 54], [32, 59]][i];
    const x = base[0] + 4 - t * 7, y = base[1] + t * 3.5 + bob * 0.5;
    for (let k = 0; k < 6 - Math.floor(t * 4); k++) glint(x - k, y + Math.round(k * 0.55), k < 2 ? "#ffffff" : "#8cb4e8");
  }
  if (f % 24 < 8) sparkle(13, 13, f % 24 < 4 ? 2 : 3, "#ffffff", "#ffcb3d");
  if ((f + 12) % 24 < 8) sparkle(56, 52, 2, "#ffffff", "#ffcb3d");
}

function put(i, c) {
  let p = rgb[c];
  if (!p) {
    const n = parseInt(c.slice(1), 16);
    p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const d = img.data, o = i * 4;
  d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
}

return function(frame = 0) {
  G = new Array(S * S).fill("");
  P = [];
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  scene(f, f * Math.PI / 24);
  img.data.fill(0);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (G[i]) put(i, G[i]);
      else if ((x > 0 && G[i - 1]) || (x < S - 1 && G[i + 1]) || (y > 0 && G[i - S]) || (y < S - 1 && G[i + S])) put(i, INK);
    }
  }
  for (const q of P) {
    if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return american_football_16bit;
},
function(){
const boccia_ball_16bit = (() => {
// ボッチャボール
const S = 68, INK = "#251728";
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const rgb = {};
let G = [], P = [], T = { c: 1, s: 0, ox: 0, oy: 0, tx: 0, ty: 0 };

function shape(x0, y0, x1, y1, fn) {
  let a = 999, b = 999, e = -999, h = -999;
  for (let k = 0; k < 4; k++) {
    const cx = (k & 1 ? x1 : x0) - T.ox, cy = (k & 2 ? y1 : y0) - T.oy;
    const X = T.ox + T.tx + cx * T.c - cy * T.s, Y = T.oy + T.ty + cx * T.s + cy * T.c;
    a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); h = Math.max(h, Y);
  }
  for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(h) + 1); y++) {
    for (let x = Math.max(0, Math.floor(a) - 1); x <= Math.min(S - 1, Math.ceil(e) + 1); x++) {
      const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
      const lx = T.ox + dx * T.c + dy * T.s, ly = T.oy - dx * T.s + dy * T.c;
      if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
      const col = fn(lx, ly);
      if (col) G[y * S + x] = col;
    }
  }
}
function pick(ramp, v) {
  if (typeof ramp === "string") return ramp;
  const k = Math.floor(v * ramp.length);
  return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
}
function ell(cx, cy, rx, ry, ramp) {
  shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return null;
    return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
  });
}
function dot(x, y, c) {
  const dx = x - T.ox, dy = y - T.oy;
  const X = Math.round(T.ox + T.tx + dx * T.c - dy * T.s), Y = Math.round(T.oy + T.ty + dx * T.s + dy * T.c);
  if (X >= 0 && Y >= 0 && X < S && Y < S) G[Y * S + X] = c;
}
function part(fn, edge) {
  const base = G;
  G = new Array(S * S).fill("");
  fn();
  const top = G;
  G = base;
  for (let i = 0; i < S * S; i++) {
    if (top[i]) G[i] = top[i];
    else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) G[i] = edge || INK;
  }
}
function glint(x, y, c) { P.push([Math.round(x), Math.round(y), c]); }
function sparkle(x, y, r, c, c2) {
  glint(x, y, c);
  for (let k = 1; k <= r; k++) {
    const col = k === r && c2 ? c2 : c;
    glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
  }
}

function scene(f, ph) {
  const RD = ["#54081c", "#8c1028", "#c01c34", "#e83c44", "#ff7c74"];
  const BL = ["#0c1c54", "#14348c", "#2054c0", "#3c80e8", "#80b8ff"];
  const WH = ["#8890b4", "#bcc4dc", "#e4e8f4", "#ffffff"];
  const ball = (cx, cy, r, ramp, rot) => {
    part(() => {
      ell(cx, cy, r, r, ramp);
      // 革の縫い合わせ
      for (let k = 0; k < 3; k++) {
        const a = rot + k * Math.PI / 3;
        for (let i = -10; i <= 10; i++) {
          const t = i / 10, s = Math.sqrt(1 - t * t) * Math.sin(k * 1.9 + rot) * 0.55;
          const u = t * 0.94, x = cx + (u * Math.cos(a) - s * Math.sin(a)) * r, y = cy + (u * Math.sin(a) + s * Math.cos(a)) * r;
          if (k < 2) dot(x, y, ramp[1]);
        }
      }
      ell(cx - r * 0.36, cy - r * 0.45, r * 0.22, r * 0.16, ramp[ramp.length - 1]);
      dot(cx - r * 0.4, cy - r * 0.48, "#ffffff");
    });
  };
  // 影（床）
  ell(34, 54, 27, 6, "#b8c0d8");
  // 奥の球
  ball(20, 33, 10, BL, 0.6);
  ball(48, 29, 9.5, RD, 2.2);
  ball(51, 43, 9.5, BL, 1.4);
  // 目標球
  const nudge = f >= 20 && f < 26 ? [1, 2, 2, 1, 1, 0][f - 20] : 0;
  ball(36 + nudge, 45, 6.2, WH, 0.3 + nudge * 0.2);
  // 転がる赤球
  const startX = 13, stopX = 21;
  let t = f < 20 ? f / 20 : f < 36 ? 1 : 1 - (f - 36) / 12;
  const e = f < 20 ? 1 - (1 - t) * (1 - t) : t * t * (3 - 2 * t);
  const x = startX + (stopX - startX) * e + 2;
  ball(x, 48, 10, RD, (x - stopX) / 5);
  // 転がりの線
  if (f > 1 && f < 15) {
    for (let k = 0; k < 3; k++) for (let i = 0; i < 4 - k % 2; i++) glint(x - 12 - i, 44 + k * 5, i < 2 ? "#ffffff" : "#ff8c80");
  }
  if (f >= 19 && f < 29) sparkle(30 + (f > 23 ? 1 : 0), 37, f < 22 ? 2 : f < 26 ? 4 : 2, "#ffffff", "#ffcb3d");
  if (f % 24 < 8) sparkle(10, 17, f % 24 < 4 ? 1 : 2, "#ffffff", "#80b8ff");
  if ((f + 12) % 24 < 8) sparkle(60, 17, 2, "#ffffff", "#ffcb3d");
}

function put(i, c) {
  let p = rgb[c];
  if (!p) {
    const n = parseInt(c.slice(1), 16);
    p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const d = img.data, o = i * 4;
  d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
}

return function(frame = 0) {
  G = new Array(S * S).fill("");
  P = [];
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  scene(f, f * Math.PI / 24);
  img.data.fill(0);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (G[i]) put(i, G[i]);
      else if ((x > 0 && G[i - 1]) || (x < S - 1 && G[i + 1]) || (y > 0 && G[i - S]) || (y < S - 1 && G[i + S])) put(i, INK);
    }
  }
  for (const q of P) {
    if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return boccia_ball_16bit;
},
function(){
const climbing_wall_16bit = (() => {
// ボルダリング壁
const S = 68, INK = "#251728";
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const rgb = {};
let G = [], P = [], T = { c: 1, s: 0, ox: 0, oy: 0, tx: 0, ty: 0 };

function shape(x0, y0, x1, y1, fn) {
  let a = 999, b = 999, e = -999, h = -999;
  for (let k = 0; k < 4; k++) {
    const cx = (k & 1 ? x1 : x0) - T.ox, cy = (k & 2 ? y1 : y0) - T.oy;
    const X = T.ox + T.tx + cx * T.c - cy * T.s, Y = T.oy + T.ty + cx * T.s + cy * T.c;
    a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); h = Math.max(h, Y);
  }
  for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(h) + 1); y++) {
    for (let x = Math.max(0, Math.floor(a) - 1); x <= Math.min(S - 1, Math.ceil(e) + 1); x++) {
      const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
      const lx = T.ox + dx * T.c + dy * T.s, ly = T.oy - dx * T.s + dy * T.c;
      if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
      const col = fn(lx, ly);
      if (col) G[y * S + x] = col;
    }
  }
}
function pick(ramp, v) {
  if (typeof ramp === "string") return ramp;
  const k = Math.floor(v * ramp.length);
  return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
}
function ell(cx, cy, rx, ry, ramp) {
  shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return null;
    return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
  });
}
function rect(x, y, w, h, c) {
  shape(x, y, x + w - 1, y + h - 1, () => c);
}
function poly(p, c) {
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
  shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside ? (typeof c === "function" ? c(x, y) : c) : null;
  });
}
function dot(x, y, c) {
  const dx = x - T.ox, dy = y - T.oy;
  const X = Math.round(T.ox + T.tx + dx * T.c - dy * T.s), Y = Math.round(T.oy + T.ty + dx * T.s + dy * T.c);
  if (X >= 0 && Y >= 0 && X < S && Y < S) G[Y * S + X] = c;
}
function part(fn, edge) {
  const base = G;
  G = new Array(S * S).fill("");
  fn();
  const top = G;
  G = base;
  for (let i = 0; i < S * S; i++) {
    if (top[i]) G[i] = top[i];
    else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) G[i] = edge || INK;
  }
}
function glint(x, y, c) { P.push([Math.round(x), Math.round(y), c]); }
function sparkle(x, y, r, c, c2) {
  glint(x, y, c);
  for (let k = 1; k <= r; k++) {
    const col = k === r && c2 ? c2 : c;
    glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
  }
}

function scene(f, ph) {
  const WD = ["#8c5c38", "#b07c4c", "#d09c68", "#e8bc88"];
  const cols = {
    r: ["#7c0c20", "#c01c30", "#f0404a", "#ffa0a0"],
    y: ["#8a5412", "#cf8d1e", "#ffd83c", "#fff6a8"],
    g: ["#0c4c2c", "#1c8444", "#3cc45c", "#a0f4a0"],
    b: ["#14307c", "#2458c0", "#3c94f4", "#a8d8ff"]
  };
  // 支柱
  part(() => { rect(8, 10, 5, 48, "#5c6488"); rect(55, 10, 5, 48, "#444c6c"); });
  // 傾いた板壁
  part(() => {
    poly([[17, 4], [51, 4], [59, 55], [9, 55]], (x, y) => {
      const u = (x - 34) / (17 + (y - 4) * 0.157);
      const seam = Math.abs(u + 0.34) < 0.03 || Math.abs(u - 0.34) < 0.03 || y === 21 || y === 38;
      if (seam) return WD[0];
      const grain = (Math.round(x) * 7 + Math.round(y) * 11) % 29 === 0;
      if (grain) return WD[1];
      return y < 21 ? WD[1 + (u < -0.34 ? 2 : u < 0.34 ? 1 : 0)] : y < 38 ? WD[u < -0.34 ? 3 : u < 0.34 ? 2 : 1] : WD[u < -0.34 ? 3 : u < 0.34 ? 3 : 2];
    });
    for (const q of [[20, 8], [34, 8], [48, 8], [15, 34], [52, 34], [23, 26], [42, 18], [31, 44], [48, 50]]) dot(q[0], q[1], "#5c3818");
  });
  // ホールド（下から順に光る）
  const holds = [[18, 49, "g", 0], [30, 43, "y", 1], [22, 35, "r", 2], [35, 28, "b", 3], [27, 19, "y", 4], [40, 13, "g", 5], [34, 8, "r", 6], [46, 47, "b", -1], [47, 33, "r", -1], [20, 14, "b", -1], [48, 21, "y", -1], [38, 50, "r", -1]];
  const step = Math.floor(f / 6);
  holds.forEach(q => {
    const c = cols[q[2]], lit = q[3] === step, x = q[0], y = q[1];
    part(() => {
      if (q[3] % 2 === 0) poly([[x - 4, y], [x - 1, y - 3], [x + 3, y - 2], [x + 4, y + 1], [x + 1, y + 3], [x - 3, y + 2]], c[lit ? 2 : 1]);
      else ell(x, y, 4.2, 2.8, c[lit ? 2 : 1]);
      ell(x - 1, y - 0.8, 2.2, 1.2, c[lit ? 3 : 2]);
      dot(x + 1, y + 1, c[0]);
    }, lit ? "#ffffff" : "#3c2010");
    if (lit) sparkle(x + 4, y - 3, f % 6 < 3 ? 2 : 3, "#ffffff", c[2]);
  });
  // マット
  part(() => {
    rect(5, 55, 59, 7, "#2458c0");
    rect(5, 55, 59, 2, "#3c94f4");
    rect(5, 60, 59, 2, "#14307c");
    for (let x = 19; x < 60; x += 15) rect(x, 55, 1, 7, "#14307c");
  });
  // チョークの粉
  for (let i = 0; i < 14; i++) {
    const t = ((f + i * 11) % 24) / 24;
    const src = holds[step < 7 ? step : 6];
    const a = i * 2.4;
    const x = src[0] + Math.cos(a) * (3 + t * 9), y = src[1] + Math.sin(a) * (2 + t * 5) + t * 4;
    if (t < 0.75) { glint(x, y, "#ffffff"); if (t < 0.35) glint(x + 1, y, "#eef2ff"); }
  }
  for (let i = 0; i < 3; i++) {
    const t = ((f + i * 16) % 48) / 48;
    const r = 1.2 + Math.sin(t * Math.PI) * 1.8;
    part(() => ell([13, 54, 30][i] + t * 3, 53 - t * 9, r, r * 0.75, "#ffffff"), "#b0b8d4");
  }
}

function put(i, c) {
  let p = rgb[c];
  if (!p) {
    const n = parseInt(c.slice(1), 16);
    p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const d = img.data, o = i * 4;
  d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
}

return function(frame = 0) {
  G = new Array(S * S).fill("");
  P = [];
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  scene(f, f * Math.PI / 24);
  img.data.fill(0);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (G[i]) put(i, G[i]);
      else if ((x > 0 && G[i - 1]) || (x < S - 1 && G[i + 1]) || (y > 0 && G[i - S]) || (y < S - 1 && G[i + S])) put(i, INK);
    }
  }
  for (const q of P) {
    if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return climbing_wall_16bit;
},
function(){
const judo_uniform_16bit = (() => {
// 柔道着と黒帯
const S = 68, INK = "#251728";
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const rgb = {};
let G = [], P = [], T = { c: 1, s: 0, ox: 0, oy: 0, tx: 0, ty: 0 };

function shape(x0, y0, x1, y1, fn) {
  let a = 999, b = 999, e = -999, h = -999;
  for (let k = 0; k < 4; k++) {
    const cx = (k & 1 ? x1 : x0) - T.ox, cy = (k & 2 ? y1 : y0) - T.oy;
    const X = T.ox + T.tx + cx * T.c - cy * T.s, Y = T.oy + T.ty + cx * T.s + cy * T.c;
    a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); h = Math.max(h, Y);
  }
  for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(h) + 1); y++) {
    for (let x = Math.max(0, Math.floor(a) - 1); x <= Math.min(S - 1, Math.ceil(e) + 1); x++) {
      const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
      const lx = T.ox + dx * T.c + dy * T.s, ly = T.oy - dx * T.s + dy * T.c;
      if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
      const col = fn(lx, ly);
      if (col) G[y * S + x] = col;
    }
  }
}
function pick(ramp, v) {
  if (typeof ramp === "string") return ramp;
  const k = Math.floor(v * ramp.length);
  return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
}
function seg(x0, y0, x1, y1, r0, r1, c) {
  const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
  shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
    let t = ((x - x0) * ax + (y - y0) * ay) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
    return px * px + py * py <= r * r ? c : null;
  });
}
function poly(p, c) {
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
  shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside ? (typeof c === "function" ? c(x, y) : c) : null;
  });
}
function dot(x, y, c) {
  const dx = x - T.ox, dy = y - T.oy;
  const X = Math.round(T.ox + T.tx + dx * T.c - dy * T.s), Y = Math.round(T.oy + T.ty + dx * T.s + dy * T.c);
  if (X >= 0 && Y >= 0 && X < S && Y < S) G[Y * S + X] = c;
}
function part(fn, edge) {
  const base = G;
  G = new Array(S * S).fill("");
  fn();
  const top = G;
  G = base;
  for (let i = 0; i < S * S; i++) {
    if (top[i]) G[i] = top[i];
    else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) G[i] = edge || INK;
  }
}
function glint(x, y, c) { P.push([Math.round(x), Math.round(y), c]); }
function sparkle(x, y, r, c, c2) {
  glint(x, y, c);
  for (let k = 1; k <= r; k++) {
    const col = k === r && c2 ? c2 : c;
    glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
  }
}

function scene(f, ph) {
  const WH = ["#9094b8", "#bcc0da", "#dee0ee", "#f4f4fa", "#ffffff"];
  const BK = ["#100c18", "#241e30", "#3c3450", "#5c5474"];
  // 下の折りたたみ（ズボン）
  part(() => {
    poly([[8, 45], [60, 45], [62, 57], [59, 60], [9, 60], [6, 57]], (x, y) => pick(WH, 0.94 - (x - 6) / 130 - Math.max(0, y - 54) * 0.05));
    seg(8, 52, 60, 52, 0.4, 0.4, WH[1]);
    seg(10, 56, 58, 56, 0.4, 0.4, WH[1]);
  }, "#4c5078");
  // 上着
  part(() => {
    poly([[14, 17], [54, 17], [60, 47], [8, 47]], (x, y) => {
      const weave = (Math.round(x) + Math.round(y)) % 4 === 0 && Math.round(y) % 2 === 0 ? -0.16 : 0;
      return pick(WH, 0.98 - (x - 8) / 115 + weave);
    });
    seg(15, 24, 12, 45, 0.4, 0.4, WH[1]);
    seg(53, 24, 56, 45, 0.4, 0.4, WH[0]);
  }, "#4c5078");
  // えり
  part(() => { poly([[29, 16], [39, 16], [34, 28]], WH[1]); });
  part(() => { poly([[41, 15], [47, 17], [27, 43], [21, 42]], WH[3]); seg(42, 18, 24, 41, 0.4, 0.4, WH[1]); seg(45, 18, 27, 41, 0.4, 0.4, WH[2]); }, "#5c5c84");
  part(() => { poly([[21, 17], [27, 15], [47, 42], [41, 43]], WH[4]); seg(23, 18, 42, 41, 0.4, 0.4, WH[1]); seg(26, 17, 45, 41, 0.4, 0.4, WH[2]); }, "#5c5c84");
  // 黒帯
  part(() => {
    poly([[9, 38], [59, 38], [60, 47], [8, 47]], (x, y) => y < 40 ? BK[3] : y > 45 ? BK[0] : BK[1]);
    for (let x = 12; x < 58; x += 4) { dot(x, 41, BK[2]); dot(x + 2, 44, BK[2]); }
  });
  // 帯の端（ゆれる）
  const a = Math.round(Math.sin(ph * 2) * 2.5), b = Math.round(Math.sin(ph * 2 - 1.3) * 2.5);
  part(() => {
    poly([[31, 44], [36, 45], [27 + a, 59], [19 + a, 56]], BK[1]);
    seg(31, 46, 22 + a, 56, 0.6, 0.6, BK[3]);
    seg(21 + a, 54, 28 + a, 57, 1, 1, "#e8b838");
  }, "#000000");
  part(() => {
    poly([[33, 45], [38, 44], [50 + b, 56], [42 + b, 59]], BK[2]);
    seg(37, 46, 47 + b, 56, 0.6, 0.6, BK[3]);
    seg(41 + b, 57, 48 + b, 54, 1, 1, "#c8c8d8");
  }, "#000000");
  part(() => {
    poly([[28, 38], [39, 36], [42, 46], [30, 48]], BK[2]);
    seg(30, 40, 40, 44, 0.9, 0.9, BK[1]);
    seg(30, 39, 38, 38, 0.6, 0.6, BK[3]);
    seg(31, 46, 39, 40, 1.4, 1.4, BK[1]);
    seg(31, 44, 37, 39, 0.5, 0.5, BK[3]);
  }, "#000000");
  // 気合の光
  const burst = (x, y, off) => {
    const t = (f + off) % 24;
    if (t >= 14) return;
    const r = 2 + t * 0.3;
    for (let i = 0; i < 6; i++) {
      const g = i * Math.PI / 3 + off;
      for (let k = 0; k < (t < 8 ? 3 : 2); k++) glint(x + Math.cos(g) * (r + k), y + Math.sin(g) * (r + k), k ? "#ffcb3d" : "#ff8c20");
    }
    if (t < 8) sparkle(x, y, t < 4 ? 2 : 1, "#fffbd0", "#ffcb3d");
  };
  burst(13, 13, 0);
  burst(55, 12, 12);
  burst(35, 10, 6);
}

function put(i, c) {
  let p = rgb[c];
  if (!p) {
    const n = parseInt(c.slice(1), 16);
    p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const d = img.data, o = i * 4;
  d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
}

return function(frame = 0) {
  G = new Array(S * S).fill("");
  P = [];
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  scene(f, f * Math.PI / 24);
  img.data.fill(0);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (G[i]) put(i, G[i]);
      else if ((x > 0 && G[i - 1]) || (x < S - 1 && G[i + 1]) || (y > 0 && G[i - S]) || (y < S - 1 && G[i + S])) put(i, INK);
    }
  }
  for (const q of P) {
    if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return judo_uniform_16bit;
},
function(){
const flower_clock_16bit = (() => {
// 花時計
const S = 68, INK = "#251728";
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const rgb = {};
let G = [], P = [], T = { c: 1, s: 0, ox: 0, oy: 0, tx: 0, ty: 0 };

function shape(x0, y0, x1, y1, fn) {
  let a = 999, b = 999, e = -999, h = -999;
  for (let k = 0; k < 4; k++) {
    const cx = (k & 1 ? x1 : x0) - T.ox, cy = (k & 2 ? y1 : y0) - T.oy;
    const X = T.ox + T.tx + cx * T.c - cy * T.s, Y = T.oy + T.ty + cx * T.s + cy * T.c;
    a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); h = Math.max(h, Y);
  }
  for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(h) + 1); y++) {
    for (let x = Math.max(0, Math.floor(a) - 1); x <= Math.min(S - 1, Math.ceil(e) + 1); x++) {
      const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
      const lx = T.ox + dx * T.c + dy * T.s, ly = T.oy - dx * T.s + dy * T.c;
      if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
      const col = fn(lx, ly);
      if (col) G[y * S + x] = col;
    }
  }
}
function pick(ramp, v) {
  if (typeof ramp === "string") return ramp;
  const k = Math.floor(v * ramp.length);
  return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
}
function ell(cx, cy, rx, ry, ramp) {
  shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return null;
    return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
  });
}
function rect(x, y, w, h, c) {
  shape(x, y, x + w - 1, y + h - 1, () => c);
}
function seg(x0, y0, x1, y1, r0, r1, c) {
  const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
  shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
    let t = ((x - x0) * ax + (y - y0) * ay) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
    return px * px + py * py <= r * r ? c : null;
  });
}
function poly(p, c) {
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
  shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside ? (typeof c === "function" ? c(x, y) : c) : null;
  });
}
function dot(x, y, c) {
  const dx = x - T.ox, dy = y - T.oy;
  const X = Math.round(T.ox + T.tx + dx * T.c - dy * T.s), Y = Math.round(T.oy + T.ty + dx * T.s + dy * T.c);
  if (X >= 0 && Y >= 0 && X < S && Y < S) G[Y * S + X] = c;
}
function part(fn, edge) {
  const base = G;
  G = new Array(S * S).fill("");
  fn();
  const top = G;
  G = base;
  for (let i = 0; i < S * S; i++) {
    if (top[i]) G[i] = top[i];
    else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) G[i] = edge || INK;
  }
}
function glint(x, y, c) { P.push([Math.round(x), Math.round(y), c]); }
function sparkle(x, y, r, c, c2) {
  glint(x, y, c);
  for (let k = 1; k <= r; k++) {
    const col = k === r && c2 ? c2 : c;
    glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
  }
}

function scene(f, ph) {
  const SO = ["#4c2c1c", "#70442c", "#946040"];
  const ST = ["#6c7090", "#9498b4", "#c0c4d8", "#e4e8f4"];
  const LF = ["#0c4020", "#1c6c30", "#34983c", "#68c44c"];
  const cx = 34, cy = 37, rx = 27, ry = 20;
  // 土台（斜面の縁石）
  part(() => {
    ell(cx, cy + 5, rx + 1, ry, ST.slice(0, 3));
    rect(cx - rx - 1, cy, rx * 2 + 3, 6, ST[1]);
    for (let x = 10; x < 60; x += 8) rect(x, 52 - Math.round(Math.pow((x - 34) / 14, 2) * 1.6), 1, 8, ST[0]);
  });
  part(() => { ell(cx, cy, rx + 1, ry + 1, ST); ell(cx, cy, rx - 1.5, ry - 1.5, SO[1]); ell(cx, cy, rx - 3, ry - 3, LF[1]); });
  const flower = (a, fr, ramp, r) => {
    const x = cx + Math.cos(a) * (rx - 4) * fr, y = cy + Math.sin(a) * (ry - 4) * fr;
    ell(x, y, r, r * 0.8, ramp[1]);
    ell(x - 0.4, y - 0.5, r * 0.62, r * 0.5, ramp[2]);
    dot(x, y, ramp[0]);
  };
  const RD = ["#ffe060", "#b81830", "#f4484c"];
  const YE = ["#d86c10", "#e8a818", "#ffe048"];
  const PU = ["#fff09a", "#6c2c9c", "#a85cd8"];
  for (let i = 0; i < 24; i++) flower(i * Math.PI / 12, 0.93, RD, 3.4);
  for (let i = 0; i < 18; i++) flower(i * Math.PI / 9 + 0.15, 0.66, YE, 3);
  for (let i = 0; i < 11; i++) flower(i * Math.PI * 2 / 11, 0.36, PU, 3);
  // 緑の目盛り
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    const x = cx + Math.cos(a) * (rx - 7), y = cy + Math.sin(a) * (ry - 6);
    part(() => { rect(Math.round(x) - 1, Math.round(y) - 1, 3, 3, LF[3]); dot(x + 1, y + 1, LF[2]); }, LF[0]);
  }
  // 針
  const hand = (a, len, r, col) => part(() => seg(cx, cy, cx + Math.sin(a) * rx * len, cy - Math.cos(a) * ry * len, r, 0.6, col), "#251728");
  hand(-Math.PI / 3, 0.46, 1.8, "#ffffff");
  hand(Math.PI / 3, 0.68, 1.4, "#f4f4fc");
  hand(ph, 0.8, 0.8, "#ffffff");
  part(() => { ell(cx, cy, 3.2, 2.8, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]); });
  // 蝶
  const bx = Math.round(34 + Math.sin(ph + 1) * 19), by = Math.round(14 + Math.sin(ph * 2) * 3);
  const flap = [1, 0.75, 0.4, 0.75][Math.floor(f / 2) % 4];
  part(() => {
    for (const d of [-1, 1]) {
      poly([[bx, by], [bx + d * 9 * flap, by - 7], [bx + d * 10 * flap, by - 2], [bx + d * 2, by + 1]], "#38b8f0");
      poly([[bx, by + 1], [bx + d * 7 * flap, by + 2], [bx + d * 5 * flap, by + 6], [bx + d * 1, by + 4]], "#2480d0");
      ell(bx + d * 6 * flap, by - 3.5, 1.8 * flap, 1.6, "#c8f4ff");
    }
  }, "#102050");
  part(() => { seg(bx, by - 2, bx, by + 4, 1, 1, "#3c2c4c"); });
  dot(bx - 2, by - 5, "#251728"); dot(bx - 1, by - 4, "#251728"); dot(bx + 2, by - 5, "#251728"); dot(bx + 1, by - 4, "#251728");
  if (f % 24 < 8) sparkle(8, 20, f % 24 < 4 ? 1 : 2, "#ffffff", "#ffcb3d");
  if ((f + 12) % 24 < 8) sparkle(59, 57, 2, "#ffffff", "#ffcb3d");
}

function put(i, c) {
  let p = rgb[c];
  if (!p) {
    const n = parseInt(c.slice(1), 16);
    p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const d = img.data, o = i * 4;
  d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
}

return function(frame = 0) {
  G = new Array(S * S).fill("");
  P = [];
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  scene(f, f * Math.PI / 24);
  img.data.fill(0);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (G[i]) put(i, G[i]);
      else if ((x > 0 && G[i - 1]) || (x < S - 1 && G[i + 1]) || (y > 0 && G[i - S]) || (y < S - 1 && G[i + S])) put(i, INK);
    }
  }
  for (const q of P) {
    if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return flower_clock_16bit;
},
function(){
const photo_cutout_board_16bit = (() => {
  // 顔はめ看板
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#4a2a1c", g: "#7a4526", h: "#a9683a", i: "#d29658", s: "#6fc0ee", t: "#b6e6fb", u: "#3f5fa8", y: "#6788cc", q: "#f0b08a", r: "#ffd8b4", j: "#2b2440", k: "#4d4270", x: "#ff93a0" };
  const RGB = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let cur = g, CL = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function put(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S && (!CL || CL(x, y))) cur[y * S + x] = c;
  }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    for (let y = Math.floor(b) - 1; y <= Math.ceil(f) + 1; y++) {
      for (let x = Math.floor(a) - 1; x <= Math.ceil(e) + 1; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = typeof c === "function" ? c(lx, ly, x, y) : c;
        if (v) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = Math.max(0, Math.min(1, ((lx - x0) * ux + (ly - y0) * uy) / L));
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    });
  }
  function poly(q, c) {
    const xs = q.map((s) => s[0]), ys = q.map((s) => s[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const [xi, yi] = q[i], [xj, yj] = q[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    });
  }
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    put(Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA), c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge) {
    const base = cur, top = new Array(S * S).fill("");
    cur = top;
    draw();
    cur = base;
    const k = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (k && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = k;
    }
  }

  function scene(f) {
      const t = f / N;
      // 支え脚
      seg(18, 58, 14, 66, 2.2, 2.2, "g");
      seg(54, 58, 58, 66, 2.2, 2.2, "g");
      // 木枠
      part(() => {
        rect(10, 6, 53, 55, "h");
        rect(10, 6, 53, 1, "i");
        rect(10, 6, 1, 55, "i");
        rect(10, 59, 53, 2, "g");
        rect(61, 7, 2, 54, "g");
        rect(11, 34, 3, 1, "g");
        rect(59, 22, 3, 1, "g");
      });
      // 絵の面
      part(() => {
        rect(14, 10, 45, 47, (x, y) => y < 22 ? "s" : y < 44 ? "t" : "v");
        ell(51, 17, 5, 5, "bcde");
        poly([[14, 41], [23, 18], [29, 18], [41, 41]], (x, y) => y < 25 + ((x >> 1) % 2) * 2 ? "w" : x < 25 ? "y" : "u");
        poly([[38, 44], [50, 32], [59, 40], [59, 44]], "y");
        rect(14, 44, 45, 13, (x, y) => (x + y * 3) % 11 === 0 ? "V" : "v");
      });
      // 舞姫の着物と髪
      part(() => {
        poly([[28, 40], [45, 40], [55, 57], [18, 57]], (x) => x < 29 ? "d" : x > 45 ? "b" : "c");
        for (const [x, y] of [[24, 52], [31, 55], [47, 50], [43, 55], [26, 46], [49, 55]]) {
          px(x, y, "p"); px(x - 1, y, "w"); px(x + 1, y, "w"); px(x, y - 1, "w"); px(x, y + 1, "w");
        }
        poly([[31, 40], [36, 47], [42, 40]], "w");
        rect(28, 46, 17, 5, (x, y) => y === 46 ? "p" : y > 49 ? "n" : "o");
        line(28, 48, 44, 48, "d");
      });
      part(() => {
        ell(36, 27, 16, 15, "jjjk");
        ell(36, 14, 9, 6, "jjkk");
      });
      part(() => {
        for (const [x, y] of [[48, 19], [51, 24], [45, 15]]) { ell(x, y, 3, 3, "x"); px(x, y, "p"); }
        rect(20, 19, 9, 2, "o");
        for (let k = 0; k < 4; k++) rect(21 + k * 2, 21, 1, 3 + (k % 2) * 2, "p");
      });
      // 扇
      part(() => {
        poly([[55, 44], [47, 34], [55, 31], [61, 36]], "o");
        line(55, 44, 50, 34, "n");
        line(55, 44, 55, 32, "n");
        line(55, 44, 60, 36, "n");
        ell(55, 44, 2, 2, "qr");
      });
      // 丸い穴
      part(() => ell(36, 29, 11.5, 11.5, "g"));
      part(() => ell(36, 29, 10, 10, "f"));
      // 覗く顔
      const up = t < 0.12 ? 0 : t < 0.3 ? (t - 0.12) / 0.18 : t < 0.75 ? 1 : t < 0.92 ? 1 - (t - 0.75) / 0.17 : 0;
      const v = (t + 0.45) % 1;
      const k = v < 0.12 ? 0 : v < 0.3 ? (v - 0.12) / 0.18 : v < 0.75 ? 1 : v < 0.92 ? 1 - (v - 0.75) / 0.17 : 0;
      const dy = Math.round((1 - k) * 20);
      const smile = up >= 0 && k > 0.99 && v > 0.4;
      CL = (x, y) => (x - 36) * (x - 36) + (y - 29) * (y - 29) < 94;
      part(() => {
        ell(36, 30 + dy, 8.5, 9, "qrrr");
        ell(36, 22 + dy, 9.5, 4.5, "ghhi");
        if (smile) {
          for (const ex of [32, 40]) { px(ex - 1, 29 + dy, "K"); px(ex, 28 + dy, "K"); px(ex + 1, 29 + dy, "K"); }
          rect(34, 33 + dy, 5, 1, "a"); rect(35, 34 + dy, 3, 1, "d");
        } else {
          rect(31, 28 + dy, 2, 3, "K"); rect(39, 28 + dy, 2, 3, "K");
          px(31, 28 + dy, "w"); px(39, 28 + dy, "w");
          rect(35, 34 + dy, 3, 1, "a");
        }
        rect(29, 32 + dy, 3, 1, "x"); rect(41, 32 + dy, 3, 1, "x");
      });
      CL = null;
    }

  function dotOut(o, k) {
    const d = img.data, q = RGB[k];
    d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    cur = g;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) dotOut(i * 4, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) dotOut(i * 4, "K");
    }
    for (const [x, y, c] of post) dotOut((y * S + x) * 4, c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return photo_cutout_board_16bit;
},
function(){
const fire_watchtower_16bit = (() => {
  // 火の見櫓
  const S = 72, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#4a1f1c", g: "#7d3226", h: "#b34a2e", i: "#de7040", r: "#33405c", s: "#4f6288", t: "#7f98bd", q: "#2f4a44", u: "#57776a", y: "#9a9aa8" };
  const RGB = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let cur = g, CL = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function put(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S && (!CL || CL(x, y))) cur[y * S + x] = c;
  }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    for (let y = Math.floor(b) - 1; y <= Math.ceil(f) + 1; y++) {
      for (let x = Math.floor(a) - 1; x <= Math.ceil(e) + 1; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = typeof c === "function" ? c(lx, ly, x, y) : c;
        if (v) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = Math.max(0, Math.min(1, ((lx - x0) * ux + (ly - y0) * uy) / L));
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    });
  }
  function poly(q, c) {
    const xs = q.map((s) => s[0]), ys = q.map((s) => s[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const [xi, yi] = q[i], [xj, yj] = q[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    });
  }
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    put(Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA), c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge) {
    const base = cur, top = new Array(S * S).fill("");
    cur = top;
    draw();
    cur = base;
    const k = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (k && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = k;
    }
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && (!CL || CL(x, y))) post.push([x, y, c]);
  }

  function scene(f) {
      const ph = f / N * Math.PI * 2;
      // 土台
      part(() => {
        rect(16, 63, 41, 3, (x, y) => y === 63 ? "y" : "r");
      });
      // 鉄骨の脚と筋交い
      const lx = (y) => 30 - (y - 25) * 0.23, rx = (y) => 42 + (y - 25) * 0.23;
      part(() => {
        for (const [y0, y1] of [[28, 39], [39, 51], [51, 63]]) {
          line(lx(y0), y0, rx(y1), y1, "g");
          line(rx(y0), y0, lx(y1), y1, "h");
          line(lx(y1), y1, rx(y1), y1, "g");
        }
        line(36, 27, 36, 63, "f");
        for (let y = 30; y < 63; y += 4) line(35, y, 37, y, "g");
      }, "f");
      part(() => {
        seg(lx(25), 25, lx(63), 63, 1.4, 1.6, (x, y) => x < lx(y) ? "i" : "h");
        seg(rx(25), 25, rx(63), 63, 1.4, 1.6, (x, y) => x < rx(y) ? "h" : "g");
      });
      // 屋根の柱
      part(() => {
        rect(27, 11, 2, 13, "h");
        rect(44, 11, 2, 13, "g");
      });
      // 半鐘
      const sw = 0.55 * Math.sin(ph * 2);
      part(() => {
        xf(sw, 36, 10);
        rect(35, 10, 2, 3, "y");
        poly([[32, 14], [34, 12], [38, 12], [40, 14], [41, 21], [31, 21]], (x) => x < 34 ? "t" : x < 37 ? "s" : "r");
        rect(30, 21, 13, 2, (x) => x < 36 ? "n" : "m");
        rect(32, 16, 9, 1, "n");
        px(34, 14, "w"); px(33, 16, "p"); px(33, 17, "w");
        ell(36, 24, 1.6, 1.6, "mn");
        xf();
      });
      // 手すりの台
      part(() => {
        rect(24, 25, 25, 3, (x, y) => y === 25 ? "i" : "g");
        for (let x = 25; x <= 47; x += 4) rect(x, 21, 1, 4, "h");
        rect(24, 21, 25, 1, "i");
      });
      // 小屋根
      part(() => {
        poly([[21, 12], [33, 5], [39, 5], [51, 12]], (x, y) => (x + (y > 8 ? 1 : 0)) % 4 === 0 ? "r" : x < 34 ? "t" : "s");
        rect(21, 11, 31, 2, "r");
        ell(36, 5.5, 2.2, 1.6, "mnop");
      });
      // 打ち鳴らす音の弧
      for (let k = 0; k < 3; k++) {
        const u = ((f / 12) + k / 3) % 1;
        const rad = 10 + u * 15;
        for (let a = -0.55; a <= 0.56; a += 0.06) {
          const x = Math.cos(a) * rad, y = 18 + Math.sin(a) * rad;
          for (const s of [-1, 1]) {
            fx(36 + s * x, y, u < 0.45 ? "o" : "n");
            if (u < 0.6) fx(36 + s * (x + 1), y, u < 0.3 ? "p" : "o");
          }
        }
      }
    }

  function dotOut(o, k) {
    const d = img.data, q = RGB[k];
    d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    cur = g;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) dotOut(i * 4, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) dotOut(i * 4, "K");
    }
    for (const [x, y, c] of post) dotOut((y * S + x) * 4, c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fire_watchtower_16bit;
},
function(){
const denden_drum_16bit = (() => {
  // でんでん太鼓
  const S = 72, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#5a2f1c", g: "#8c4f28", h: "#bd7a3c", i: "#e6ad66", s: "#dcc39e", t: "#f4e3bf", j: "#3b2c48" };
  const RGB = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let cur = g, CL = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function put(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S && (!CL || CL(x, y))) cur[y * S + x] = c;
  }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    for (let y = Math.floor(b) - 1; y <= Math.ceil(f) + 1; y++) {
      for (let x = Math.floor(a) - 1; x <= Math.ceil(e) + 1; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = typeof c === "function" ? c(lx, ly, x, y) : c;
        if (v) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function cyl(x, y, w, h, ramp) {
    const tone = [0.45, 0.75, 1, 0.7, 0.5, 0.25, 0];
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const i = Math.max(0, Math.min(6, Math.floor((lx - x + 0.5) / w * 7)));
      return ramp[Math.round(tone[i] * (ramp.length - 1))];
    });
  }
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    put(Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA), c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge) {
    const base = cur, top = new Array(S * S).fill("");
    cur = top;
    draw();
    cur = base;
    const k = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (k && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = k;
    }
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && (!CL || CL(x, y))) post.push([x, y, c]);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
      const ph = f / N * Math.PI * 2;
      const swing = Math.sin(ph);
      const half = 14 - 3 * Math.abs(Math.cos(ph));
      // 柄
      part(() => {
        cyl(33, 38, 7, 28, "abcde");
        for (let y = 40; y < 62; y++) for (let x = 33; x < 40; x++) if ((y + x - f + 240) % 8 < 2) px(x, y, x < 36 ? "o" : "n");
        rect(32, 38, 9, 3, (x) => x < 36 ? "o" : "n");
        rect(32, 62, 9, 4, (x, y) => y === 62 ? "o" : "n");
      });
      // 上の飾り
      part(() => ell(36, 9, 3.5, 3.5, "bcde"));
      // 太鼓の胴と皮
      const turn = Math.round(2 * Math.cos(ph));
      part(() => {
        ell(36 - turn, 25, half + 2, 15, "fggh");
      });
      part(() => {
        ell(36, 25, half + 1, 15, "ghhi");
      });
      part(() => ell(36, 25, half - 2, 11.5, "sttv"), "m");
      // 三つ巴
      for (let k = 0; k < 3; k++) {
        const a = k * Math.PI * 2 / 3 - ph;
        const sx = (half - 2) / 12;
        ell(36 + Math.cos(a) * 3.4 * sx, 25 + Math.sin(a) * 3.4, 2.9 * sx, 2.9, "c");
        for (let s = 1; s <= 6; s++) {
          const b = a - s * 0.22;
          px(36 + Math.cos(b) * (3.6 + s * 0.45) * sx, 25 + Math.sin(b) * (3.6 + s * 0.45), "c");
        }
      }
      for (let k = 0; k < 10; k++) {
        const a = k * Math.PI / 5 + 0.3;
        px(36 + Math.cos(a) * (half - 0.5), 25 + Math.sin(a) * 13, "p");
      }
      // 紐と玉
      for (const side of [-1, 1]) {
        const hit = Math.max(0, swing * -side);
        const out = 1 - hit;
        const bx = 36 + side * (6 + out * 20), by = 29 + out * 8 - Math.sin(out * Math.PI) * 6;
        const ax = 36 + side * (half + 1), ay = 23;
        const mx = (ax + bx) / 2 + side * 2 * hit, my = (ay + by) / 2 - 5 * hit + 3 * out;
        line(ax, ay, mx, my, "d");
        line(mx, my, bx, by, "d");
        part(() => {
          ell(bx, by, 4.2, 4.2, "abcde");
          px(bx - 1, by - 2, "w");
        });
        part(() => ell(ax, ay, 1.8, 1.8, "no"));
        if (hit > 0.92) {
          spark(36 + side * 12, 32, 3, "o", "w");
          fx(36 + side * 17, 39, "o"); fx(36 + side * 18, 40, "o");
          fx(36 + side * 12, 40, "o"); fx(36 + side * 12, 41, "o");
        }
      }
      // 回る勢いの線
      const q = (f % 12) / 12;
      for (let a = 0; a < 1.6; a += 0.12) {
        const b = a + q * Math.PI;
        fx(36 + Math.cos(b) * 10, 52 + Math.sin(b) * 3, a > 0.9 ? "i" : "h");
      }
    }

  function dotOut(o, k) {
    const d = img.data, q = RGB[k];
    d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    cur = g;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) dotOut(i * 4, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) dotOut(i * 4, "K");
    }
    for (const [x, y, c] of post) dotOut((y * S + x) * 4, c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return denden_drum_16bit;
},
function(){
const pompom_boat_16bit = (() => {
  // ポンポン船
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#1d3a7a", g: "#2c62b8", h: "#4a93e0", i: "#8cc6f6", q: "#2f8fc4", r: "#5cc3e6", s: "#a6e6f4", t: "#8a93a8", u: "#c3cbdb", y: "#e8edf5" };
  const RGB = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let cur = g, CL = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function put(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S && (!CL || CL(x, y))) cur[y * S + x] = c;
  }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    for (let y = Math.floor(b) - 1; y <= Math.ceil(f) + 1; y++) {
      for (let x = Math.floor(a) - 1; x <= Math.ceil(e) + 1; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = typeof c === "function" ? c(lx, ly, x, y) : c;
        if (v) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function cyl(x, y, w, h, ramp) {
    const tone = [0.45, 0.75, 1, 0.7, 0.5, 0.25, 0];
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const i = Math.max(0, Math.min(6, Math.floor((lx - x + 0.5) / w * 7)));
      return ramp[Math.round(tone[i] * (ramp.length - 1))];
    });
  }
  function poly(q, c) {
    const xs = q.map((s) => s[0]), ys = q.map((s) => s[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const [xi, yi] = q[i], [xj, yj] = q[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    });
  }
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    put(Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA), c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge) {
    const base = cur, top = new Array(S * S).fill("");
    cur = top;
    draw();
    cur = base;
    const k = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (k && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = k;
    }
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && (!CL || CL(x, y))) post.push([x, y, c]);
  }

  function scene(f) {
      const ph = f / N * Math.PI * 2;
      const dy = Math.round(1.6 * Math.sin(ph * 2));
      const tilt = 0.035 * Math.sin(ph * 2 + 1.2);
      xf(tilt, 38, 48, 0, dy);
      // 煙突
      part(() => {
        cyl(30, 21, 8, 16, "abcde");
        rect(29, 20, 10, 3, (x) => x < 33 ? "o" : "n");
        rect(30, 27, 8, 2, "v");
      });
      // 船室
      part(() => {
        rect(22, 34, 22, 11, (x) => x > 39 ? "V" : "v");
        for (const x of [27, 37]) { ell(x, 39, 3, 3, "n"); ell(x, 39, 2, 2, "ghi"); px(x - 1, 38, "w"); }
      });
      part(() => poly([[19, 34], [23, 31], [43, 31], [47, 34]], (x, y) => y < 33 ? "d" : "b"));
      // ろうそく
      part(() => {
        cyl(49, 38, 4, 7, "Vvw");
        rect(47, 44, 8, 2, "n");
      });
      const fl = [0, 1, 0, -1][Math.floor(f / 3) % 4];
      part(() => {
        poly([[48, 37], [49, 33], [51 + fl * 0.8, 29], [53, 34], [52, 37]], "n");
        ell(51, 35, 1.6, 2.6, "o");
        px(51, 36, "p");
      });
      // 船体
      part(() => {
        poly([[11, 44], [56, 44], [65, 41], [57, 56], [18, 56]], (x, y) => y < 49 ? (x < 26 ? "i" : x < 50 ? "h" : "g") : x < 28 ? "d" : x < 48 ? "c" : "b");
        rect(12, 44, 46, 1, "i");
        rect(14, 49, 47, 2, "o");
        rect(19, 54, 39, 2, "a");
        for (let x = 20; x <= 50; x += 10) px(x, 47, "y");
        line(18, 52, 30, 52, "e");
      });
      xf();
      // 水
      part(() => {
        const top = (x) => 57 + Math.round(1.4 * Math.sin(x * 0.42 + ph * 4));
        rect(5, 52, 62, 14, (x, y) => {
          const s = top(x);
          if (y < s) return null;
          if (y > 63 && (x < 8 || x > 63)) return null;
          if (y < s + 2) return "s";
          if (y > 62) return "q";
          return (x + f + y * 5) % 16 < 4 && y % 3 === 0 ? "s" : "r";
        });
      }, "f");
      // 泡
      for (let k = 0; k < 7; k++) {
        const u = (f / 24 + k / 7) % 1;
        const x = 18 - u * 13, y = 56 - Math.sin(u * Math.PI) * (3 + (k % 3)) + u * 4;
        fx(x, y, "w");
        if (u < 0.6) { fx(x + 1, y, "w"); fx(x, y + 1, "s"); fx(x + 1, y + 1, "w"); }
      }
      for (let x = 58; x < 66; x += 2) fx(x, 56 - ((x + f) % 4 < 2 ? 1 : 0), "w");
      // 輪の煙
      for (let k = 0; k < 3; k++) {
        const u = (f / N * 2 + k / 3) % 1;
        const cx = 34 - u * 20, cy = 18 + dy * (1 - u) - u * 9;
        const rx = 2.5 + u * 4, ry = 1.5 + u * 2.2;
        for (let a = 0; a < 6.28; a += 0.25) {
          const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
          fx(x, y, a < 3.14 ? "t" : "u");
          if (u < 0.6) fx(x, y - 1, a < 3.14 ? "u" : "y");
        }
      }
    }

  function dotOut(o, k) {
    const d = img.data, q = RGB[k];
    d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    cur = g;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) dotOut(i * 4, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) dotOut(i * 4, "K");
    }
    for (const [x, y, c] of post) dotOut((y * S + x) * 4, c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pompom_boat_16bit;
},
function(){
const paper_tiger_bobble_16bit = (() => {
  // 張り子の虎
  const S = 72, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { K: "#251728", w: "#ffffff", v: "#fff3dc", V: "#e3cbb0", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#8a4a0e", g: "#d8860f", h: "#f7b21c", i: "#ffd94a", j: "#fff0a0", x: "#ff9a8a", y: "#3a2440" };
  const RGB = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let cur = g, CL = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function put(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S && (!CL || CL(x, y))) cur[y * S + x] = c;
  }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    for (let y = Math.floor(b) - 1; y <= Math.ceil(f) + 1; y++) {
      for (let x = Math.floor(a) - 1; x <= Math.ceil(e) + 1; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = typeof c === "function" ? c(lx, ly, x, y) : c;
        if (v) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function cyl(x, y, w, h, ramp) {
    const tone = [0.45, 0.75, 1, 0.7, 0.5, 0.25, 0];
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const i = Math.max(0, Math.min(6, Math.floor((lx - x + 0.5) / w * 7)));
      return ramp[Math.round(tone[i] * (ramp.length - 1))];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = Math.max(0, Math.min(1, ((lx - x0) * ux + (ly - y0) * uy) / L));
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    });
  }
  function poly(q, c) {
    const xs = q.map((s) => s[0]), ys = q.map((s) => s[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const [xi, yi] = q[i], [xj, yj] = q[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    });
  }
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    put(Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA), c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge) {
    const base = cur, top = new Array(S * S).fill("");
    cur = top;
    draw();
    cur = base;
    const k = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (k && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = k;
    }
  }

  function scene(f) {
      const ph = f / N * Math.PI * 2;
      const hx = Math.round(3.6 * Math.sin(ph * 2)), hy = Math.round(2.4 * Math.sin(ph * 4));
      const ha = 0.13 * Math.sin(ph * 2 + 0.8);
      // 尾
      const tw = Math.sin(ph * 2) * 1.5;
      part(() => {
        seg(15, 42, 10, 34, 3, 2.8, "h");
        seg(10, 34, 11 + tw, 24, 2.8, 2.4, "h");
        seg(11 + tw, 24, 16 + tw, 21, 2.4, 1.8, "y");
        for (const [x, y] of [[12, 38], [9, 31]]) seg(x - 2, y - 1, x + 3, y - 2, 0.9, 0.9, "y");
      });
      // 奥の脚
      part(() => {
        cyl(19, 49, 7, 15, "fgg");
        cyl(41, 49, 7, 15, "fgg");
      });
      // 胴
      part(() => {
        ell(30, 43, 19, 12, "ghhij");
        for (const x of [17, 24, 31, 38]) {
          poly([[x - 2, 30], [x + 3, 30], [x + 1, 39], [x - 1, 43]], (lx, ly) => {
            const nx = (lx - 30) / 19, ny = (ly - 43) / 12;
            return nx * nx + ny * ny < 1 ? "y" : null;
          });
        }
        ell(32, 51, 10, 3.5, "Vv");
      });
      // 手前の脚
      part(() => {
        for (const x of [12, 33]) {
          cyl(x, 47, 9, 18, "ghij");
          rect(x + 1, 53, 6, 2, "y");
          rect(x, 61, 9, 4, (lx) => lx < x + 5 ? "v" : "V");
          px(x + 3, 63, "y"); px(x + 3, 64, "y"); px(x + 6, 63, "y"); px(x + 6, 64, "y");
        }
      });
      // 首振りの頭
      xf(ha, 47, 40, hx, hy);
      part(() => {
        for (const [x, s] of [[37, -1], [57, 1]]) {
          ell(x, 18, 5.5, 5.5, "ghij");
          ell(x - s * 0.5, 19, 2.8, 2.8, "cx");
        }
      });
      part(() => {
        ell(47, 30, 15, 14, "ghhiij");
        seg(47, 16, 47, 23, 1.6, 0.6, "y");
        seg(42, 17, 43, 21, 1.1, 0.5, "y");
        seg(52, 17, 51, 21, 1.1, 0.5, "y");
        for (const s of [-1, 1]) {
          seg(47 + s * 15, 26, 47 + s * 9, 28, 1.4, 0.5, "y");
          seg(47 + s * 15, 32, 47 + s * 10, 33, 1.4, 0.5, "y");
        }
      });
      part(() => {
        ell(43, 36, 5.5, 4.5, "Vvvw");
        ell(51, 36, 5.5, 4.5, "Vvvw");
      }, "f");
      part(() => {
        poly([[42, 37], [52, 37], [50, 42], [47, 43], [44, 42]], "c");
        rect(45, 40, 5, 2, "x");
        px(43, 38, "w"); px(51, 38, "w"); px(43, 39, "w"); px(51, 39, "w");
      });
      part(() => {
        poly([[44, 31], [51, 31], [47, 35]], "b");
        px(46, 32, "x");
      });
      for (const x of [41, 53]) {
        ell(x, 27, 3.6, 3.8, "w");
        ell(x + Math.round(Math.sin(ph * 2)), 27.5, 2.2, 2.6, "K");
        px(x - 1 + Math.round(Math.sin(ph * 2)), 26, "w");
        line(x - 4, 22, x + 3, 22 + (x < 47 ? 1 : -1), "y");
      }
      for (const s of [-1, 1]) {
        line(47 + s * 8, 35, 47 + s * 15, 33, "w");
        line(47 + s * 8, 37, 47 + s * 15, 38, "w");
      }
      xf();
      // 首の赤い紐
      part(() => {
        seg(38, 44, 47, 47, 1.6, 1.6, "c");
        ell(44, 49, 2.8, 2.8, "mnop");
      });
    }

  function dotOut(o, k) {
    const d = img.data, q = RGB[k];
    d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    cur = g;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    img.data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) dotOut(i * 4, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) dotOut(i * 4, "K");
    }
    for (const [x, y, c] of post) dotOut((y * S + x) * 4, c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_tiger_bobble_16bit;
}
]);
