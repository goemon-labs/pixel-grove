window.pixelBatch("4051-16bit",[
function(){
const wedding_dress_16bit = (() => {
// ウェディングドレス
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
function tube(cx, y0, y1, w0, w1, ramp) {
  const m = Math.max(w0, w1);
  shape(cx - m, y0, cx + m, y1, (x, y) => {
    const t = y1 === y0 ? 0 : Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
    const w = w0 + (w1 - w0) * t, u = (x - cx) / (w || 1);
    if (Math.abs(u) > 1.02) return null;
    return pick(ramp, 1.02 - Math.abs(u + 0.38) * 0.74);
  });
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
  const WH = ["#8e8cb6", "#b7b9d9", "#d9dcef", "#f1f2fb", "#ffffff"];
  const PK = ["#a8486e", "#d8709a", "#f49ab8", "#ffc4d6", "#ffe6ee"];
  const WD = ["#5a3020", "#8a5030", "#b87a48", "#dca46a"];
  // トルソーの台
  tube(34, 55, 60, 2, 2, WD);
  ell(34, 60.5, 11, 2.3, WD);
  const SKIN = ["#8a6450", "#bc9274", "#e2bc98", "#f8dcb8"];
  // 首と肩（布張りのトルソー）
  part(() => { tube(34, 10, 16, 2.5, 3.5, SKIN); ell(34, 9, 3.5, 2.5, WD); });
  part(() => ell(34, 19, 11, 5, SKIN));
  // 裾（下の段から重ねる）
  const tier = (top, bot, w0, w1, sway) => part(() => {
    shape(34 - w1 - 4, top, 34 + w1 + 4, bot + 3, (x, y) => {
      const t = Math.min(1, (y - top) / (bot - top));
      const cx = 34 + sway * t, w = w0 + (w1 - w0) * Math.sin(t * Math.PI / 2);
      const u = (x - cx) / w;
      if (Math.abs(u) > 1) return null;
      if (y > bot + 2.4 * Math.abs(Math.sin((x - cx) * Math.PI / 7))) return null;
      const fold = Math.sin(u * 11) * 0.17 * t;
      return pick(WH, 1.04 - Math.abs(u + 0.35) * 0.66 + fold);
    });
  }, "#6f6a9c");
  const s = [1, 2, 3].map(k => Math.round(Math.sin(ph - k * 0.8) * k * 0.7));
  tier(40, 56, 11, 25, s[2]);
  tier(34, 46, 9, 20, s[1]);
  tier(30, 38, 6, 14, s[0]);
  // 身頃
  part(() => {
    shape(23, 16, 45, 31, (x, y) => {
      const t = Math.max(0, Math.min(1, (y - 18) / 13)), w = 10.5 - 6 * t, u = (x - 34) / w;
      if (Math.abs(u) > 1) return null;
      if (y < 22 - 3.6 * Math.abs(Math.sin((x - 34) * Math.PI / 11))) return null;
      return pick(WH, 1.0 - Math.abs(u + 0.35) * 0.75);
    });
    seg(34, 23, 34, 28, 0.4, 0.4, WH[1]);
    seg(30, 23, 32, 28, 0.4, 0.4, WH[2]);
    seg(38, 23, 36, 28, 0.4, 0.4, WH[1]);
  }, "#5c5588");
  // 腰の大きなリボン
  const fl = Math.round(Math.sin(ph * 2));
  part(() => {
    poly([[32, 33], [28, 45 + fl], [31, 43 + fl], [33, 46 + fl], [35, 33]], PK[1]);
    poly([[34, 33], [36, 47 - fl], [38, 44 - fl], [41, 45 - fl], [36, 33]], PK[2]);
  });
  part(() => {
    ell(27, 31, 6.5, 4, PK);
    ell(41, 31, 6.5, 4, PK);
    seg(24, 31, 30, 32, 0.6, 0.6, PK[1]);
    seg(44, 31, 38, 32, 0.6, 0.6, PK[1]);
  });
  part(() => ell(34, 32, 3.4, 3, PK));
  // 真珠
  const pearls = [[29, 19], [34, 22], [39, 19], [23, 37], [34, 37], [45, 37], [19, 46], [29, 47], [41, 46], [50, 45], [14, 55], [24, 57], [34, 56], [45, 57], [54, 55]];
  pearls.forEach((q, i) => {
    const on = (f + i * 7) % 16;
    const dx = q[1] > 50 ? s[2] : q[1] > 42 ? s[1] : q[1] > 33 ? s[0] : 0;
    glint(q[0] + dx, q[1], on < 4 ? "#ffffff" : "#e6b95c");
    if (on < 2) sparkle(q[0] + dx, q[1], 2, "#ffffff", "#ffd97a");
  });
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
return wedding_dress_16bit;
},
function(){
const santa_costume_16bit = (() => {
// サンタ服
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
function tube(cx, y0, y1, w0, w1, ramp) {
  const m = Math.max(w0, w1);
  shape(cx - m, y0, cx + m, y1, (x, y) => {
    const t = y1 === y0 ? 0 : Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
    const w = w0 + (w1 - w0) * t, u = (x - cx) / (w || 1);
    if (Math.abs(u) > 1.02) return null;
    return pick(ramp, 1.02 - Math.abs(u + 0.38) * 0.74);
  });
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
  const RD = ["#64101f", "#97182a", "#c82432", "#e83c3a", "#ff6a55"];
  const FU = ["#9c9cbe", "#c6cae2", "#e9ecf8", "#ffffff"];
  const BK = ["#17101c", "#2b2233", "#443850", "#6a5c78"];
  const GO = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const fur = (x0, y0, x1, y1, r) => {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / (r * 0.95)));
    for (let i = 0; i <= n; i++) ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, FU);
  };
  // そで
  part(() => { seg(24, 31, 11, 49, 5.5, 5, RD[2]); seg(22, 30, 10, 46, 1.6, 1.4, RD[3]); });
  part(() => { seg(44, 31, 57, 49, 5.5, 5, RD[1]); seg(46, 31, 57, 46, 1.4, 1.2, RD[2]); });
  part(() => fur(8, 49, 15, 53, 3.4), "#77769c");
  part(() => fur(60, 49, 53, 53, 3.4), "#77769c");
  // 胴
  part(() => tube(34, 27, 57, 11, 17, RD));
  part(() => fur(34, 30, 34, 57, 2.6), "#77769c");
  part(() => fur(18, 58, 50, 58, 3.4), "#77769c");
  // ベルト
  part(() => { tube(34, 42, 48, 14.4, 15.6, BK); });
  part(() => {
    rect(29, 41, 11, 9, GO[2]);
    rect(29, 41, 11, 1, GO[3]); rect(29, 41, 1, 9, GO[3]);
    rect(29, 49, 11, 1, GO[1]); rect(39, 41, 1, 9, GO[1]);
    rect(32, 44, 5, 3, BK[1]);
    rect(34, 44, 4, 1, GO[3]);
  });
  // えり
  part(() => { fur(25, 27, 34, 31, 3.2); fur(43, 27, 34, 31, 3.2); }, "#77769c");
  // 帽子
  const bob = Math.round(Math.sin(ph * 2) * 2.2), sw = Math.round(Math.sin(ph) * 2);
  part(() => {
    poly([[23, 20], [26, 11], [32, 6], [40, 5], [47, 8], [52 + sw, 15 + bob], [48 + sw, 16 + bob], [44, 13], [45, 20]], (x, y) => pick(RD, 1.0 - (x - 23) / 34 - (y - 5) / 60 + 0.05));
    seg(36, 9, 43, 9, 0.6, 0.6, RD[1]);
    seg(43, 9, 48 + sw * 0.5, 13 + bob * 0.5, 0.6, 0.6, RD[0]);
  });
  part(() => fur(23, 21, 45, 21, 3.3), "#77769c");
  part(() => ell(52 + sw, 19 + bob, 4.6, 4.6, FU), "#5c5a84");
  const k = f % 24;
  if (k < 8) sparkle(12, 17, k < 4 ? 1 : 2, "#fff6b0", "#ffcb3d");
  else if (k > 11 && k < 20) sparkle(60, 33, k < 16 ? 2 : 1, "#fff6b0", "#ffcb3d");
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
return santa_costume_16bit;
},
function(){
const top_hat_16bit = (() => {
// シルクハット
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
function ell(cx, cy, rx, ry, ramp) {
  shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return null;
    return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
  });
}
function tube(cx, y0, y1, w0, w1, ramp) {
  const m = Math.max(w0, w1);
  shape(cx - m, y0, cx + m, y1, (x, y) => {
    const t = y1 === y0 ? 0 : Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
    const w = w0 + (w1 - w0) * t, u = (x - cx) / (w || 1);
    if (Math.abs(u) > 1.02) return null;
    return pick(ramp, 1.02 - Math.abs(u + 0.38) * 0.74);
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
  const BK = ["#1b1424", "#2a2036", "#3d3150", "#57476e", "#7d6c98"];
  const RD = ["#560a1c", "#84102a", "#ae1a38", "#d43048", "#f25a68"];
  const a = Math.sin(ph) * 0.15, sx = Math.sin(ph);
  turn(a, 34, 38, 0, Math.round(Math.cos(ph * 2) * 1), () => {
    // つば
    ell(34, 51, 27, 8, BK);
    shape(8, 49, 60, 59, (x, y) => {
      const d = Math.hypot((x - 34) / 25.5, (y - 51) / 6.8);
      return d > 0.87 && d < 1 && y > 51 ? "#8d7caa" : null;
    });
    // クラウン
    part(() => {
      tube(34, 16, 50, 18, 15.5, BK);
      ell(34, 50, 15.5, 3.6, BK[1]);
    }, "#0e0a16");
    // 天面
    part(() => { ell(34, 15, 18.5, 4.8, BK); ell(34, 15, 14, 2.8, BK[2]); ell(30, 14, 7, 1.4, BK[3]); }, "#120c1c");
    // リボン帯
    shape(16, 37, 52, 52, (x, y) => {
      const u = (x - 34) / 16.2;
      if (Math.abs(u) > 1) return null;
      const top = 39 + 2.6 * Math.sqrt(1 - u * u), bot = top + 8;
      if (y < top || y > bot) return null;
      if (y < top + 1 || y > bot - 1) return RD[0];
      return pick(RD, 1.02 - Math.abs(u + 0.38) * 0.72);
    });
    // 帯の飾り（回転で横に移る）
    const bx = 34 + Math.round(sx * 10);
    part(() => {
      poly([[bx - 6, 42], [bx, 45], [bx - 6, 49]], RD[3]);
      poly([[bx + 6, 42], [bx, 45], [bx + 6, 49]], RD[2]);
      ell(bx, 45.5, 2.4, 2.8, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]);
    });
    // 光沢が縦に流れる
    const gy = (f % 24) / 24 * 36 + 13;
    for (let y = 20; y < 38; y++) {
      const d = Math.abs(y - gy);
      const x = 23 - Math.round(sx * 1.5);
      dot(x, y, d < 3 ? "#ffffff" : d < 7 ? "#c4b6de" : "#8d7caa");
      dot(x + 1, y, d < 5 ? "#c4b6de" : "#6c5c88");
      dot(x + 3, y, d < 3 ? "#c4b6de" : "#57476e");
      dot(45, y, d < 4 ? "#8d7caa" : "#3d3150");
    }
  });
  if (f % 24 < 8) sparkle(56, 17, f % 24 < 4 ? 2 : 3, "#ffffff", "#b9a8f0");
  if ((f + 12) % 24 < 8) sparkle(9, 33, 2, "#ffffff", "#b9a8f0");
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
return top_hat_16bit;
},
function(){
const stacked_snowman_16bit = (() => {
// 雪だるま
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
function tube(cx, y0, y1, w0, w1, ramp) {
  const m = Math.max(w0, w1);
  shape(cx - m, y0, cx + m, y1, (x, y) => {
    const t = y1 === y0 ? 0 : Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
    const w = w0 + (w1 - w0) * t, u = (x - cx) / (w || 1);
    if (Math.abs(u) > 1.02) return null;
    return pick(ramp, 1.02 - Math.abs(u + 0.38) * 0.74);
  });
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
  const SN = ["#8794c0", "#afbcdf", "#d5dff3", "#f0f5ff", "#ffffff"];
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ee4a3c", "#ff8268"];
  const GR = ["#14533a", "#1f7a48", "#35a857", "#6ed070"];
  const BR = ["#4a2818", "#7a4626", "#a86a38"];
  const wave = Math.sin(ph * 2) * 0.5;
  // 小枝の腕
  const twig = (x0, y0, a, dir) => {
    const x1 = x0 + Math.cos(a) * 14 * dir, y1 = y0 - Math.sin(a) * 14;
    seg(x0, y0, x1, y1, 1.2, 1, BR[1]);
    const mx = x0 + (x1 - x0) * 0.68, my = y0 + (y1 - y0) * 0.68;
    seg(mx, my, mx + Math.cos(a + 0.8) * 5 * dir, my - Math.sin(a + 0.8) * 5, 0.8, 0.7, BR[1]);
    seg(x1, y1, x1 + Math.cos(a - 0.7) * 4 * dir, y1 - Math.sin(a - 0.7) * 4, 0.8, 0.6, BR[2]);
  };
  twig(22, 42, 0.15, -1);
  twig(46, 42, 0.72 + wave * 0.65, 1);
  part(() => ell(34, 49, 17, 13.5, SN), "#4d5684");
  part(() => { ell(34, 44, 1.8, 1.8, "#2c2438"); ell(34, 51, 1.8, 1.8, "#2c2438"); ell(34, 57, 1.6, 1.6, "#2c2438"); });
  const tilt = Math.sin(ph) * 0.17;
  turn(tilt, 34, 36, 0, 0, () => {
    part(() => ell(34, 26, 13, 12, SN), "#4d5684");
    // 目・口・ほっぺ
    const blink = f % 24 > 20;
    for (const x of [28, 39]) {
      if (blink) rect(x - 1, 24, 4, 1, "#2c2438");
      else { rect(x, 22, 2, 4, "#2c2438"); rect(x - 1, 23, 4, 2, "#2c2438"); dot(x, 23, "#ffffff"); }
    }
    ell(25, 29, 2.2, 1.3, "#ffaab4"); ell(43, 29, 2.2, 1.3, "#ffaab4");
    [[29, 31], [31, 33], [34, 34], [37, 33], [39, 31]].forEach(q => rect(q[0], q[1], 2, 1, "#2c2438"));
    part(() => { poly([[33, 26], [46, 29], [33, 31]], "#f47a24"); seg(34, 27, 40, 28, 0.6, 0.5, "#ffab48"); });
    // バケツ帽
    part(() => {
      tube(34, 6, 17, 7.5, 10, RD);
      ell(34, 6.5, 7.5, 1.8, RD[3]);
      tube(34, 16, 18, 11.5, 12, RD);
      rect(27, 12, 14, 2, "#ffcb3d");
    });
  });
  // 首巻き
  const fl = Math.round(Math.sin(ph * 2 - 1) * 1.5);
  part(() => {
    tube(34, 35, 39, 10.5, 12.5, GR);
    for (let x = 26; x < 45; x += 5) rect(x, 36, 2, 3, "#c8e858");
  });
  part(() => {
    poly([[24, 37], [30, 39], [28 + fl, 52], [20 + fl, 50]], GR[2]);
    seg(25, 41, 23 + fl, 49, 0.8, 0.8, GR[3]);
    seg(22 + fl, 47, 28 + fl, 49, 0.7, 0.7, "#c8e858");
  });
  [[8, 10, 0], [58, 8, 20], [61, 55, 34], [6, 57, 10]].forEach(q => {
    const y = q[1] + ((f + q[2]) % 48) / 8;
    sparkle(q[0], Math.round(y) - 2, (f + q[2]) % 16 < 8 ? 1 : 2, "#ffffff", "#9ec4ff");
  });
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
return stacked_snowman_16bit;
},
function(){
const watermelon_splitting_16bit = (() => {
// すいか割り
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
  const GR = ["#0f3d28", "#176034", "#27863c", "#46ac46", "#7ed25a"];
  const ST = ["#08241a", "#0c3320", "#12452a", "#1c5a30"];
  const RD = ["#a3162a", "#d02c3c", "#f0444c", "#ff6e68"];
  const WD = ["#6a3c1e", "#a86a34", "#d89c54", "#f8c87a"];
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  // 敷物
  part(() => {
    poly([[12, 46], [56, 46], [64, 62], [4, 62]], (x, y) => {
      const u = (x - 34) / (22 + (y - 46) * 0.5);
      const s = Math.floor((u + 1) * 4.5);
      if (y > 59) return s % 2 ? "#1c5c9c" : "#b8c8e0";
      return s % 2 ? "#3492d0" : "#eef4ff";
    });
  });
  const rest = [55, 57, 58, 9], up = [61, 36, 47, 6], hit = [60, 24, 31, 27];
  let stick, open = 0;
  if (f < 16) stick = rest;
  else if (f < 22) stick = lerp(rest, up, (f - 15) / 6);
  else if (f < 25) stick = lerp(up, hit, (f - 21) / 3);
  else if (f < 38) { stick = hit; open = Math.min(1, (f - 24) / 3); }
  else { const t = (f - 37) / 11; stick = lerp(hit, rest, t); open = Math.max(0, 1 - t * 1.4); }
  const gap = Math.round(open * 5);
  // すいか（割れると左右に開く）
  const half = (side) => part(() => {
    const cx = 29 + side * gap;
    shape(cx - 16, 27, cx + 16, 58, (x, y) => {
      const nx = (x - cx) / 16, ny = (y - 42) / 15, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const cut = open * (58 - y) * 0.2;
      if (gap && (x - cx) * side < 0) return null;
      if (!gap && ((side < 0 && x > 29) || (side > 0 && x <= 29))) return null;
      const lat = Math.asin(Math.max(-1, Math.min(1, nx / Math.sqrt(1.001 - ny * ny))));
      const zig = Math.sin(ny * 13) * 0.11;
      const stripe = Math.cos((lat + zig) * 7.5) > 0.45;
      const v = -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d);
      if (gap && (x - cx) * side < cut) return null;
      return pick(stripe ? ST : GR, v);
    });
    if (gap) {
      // 赤い果肉の断面
      const x0 = cx + side * 0.5, w = 2 + open * 5;
      poly([[x0, 29], [x0 + side * w * 1.5, 34], [x0 + side * w, 50], [x0, 57]], "#e8f4c0");
      poly([[x0, 31], [x0 + side * (w * 1.5 - 2), 35], [x0 + side * (w - 1.5), 49], [x0, 54]], RD[side < 0 ? 2 : 1]);
      for (const q of [[2, 36], [4, 41], [2, 46], [3, 51]]) {
        if (q[0] < w) rect(Math.round(x0 + side * q[0]) - (side < 0 ? 0 : 0), q[1], 1, 2, "#251728");
      }
    }
  });
  half(-1);
  half(1);
  part(() => { seg(29 - gap, 28, 30 - gap, 24, 1.1, 1, "#7a8c34"); seg(30 - gap, 24, 34 - gap, 23, 0.8, 0.6, "#7a8c34"); });
  // 紅白の目隠し布
  const fl = Math.round(Math.sin(ph * 2));
  part(() => {
    poly([[37, 55], [57, 53], [58, 58], [38, 60]], (x) => Math.floor(x / 4) % 2 ? "#e0303c" : "#fff4ee");
    poly([[55, 54], [63, 49 + fl], [62, 54 + fl]], "#e0303c");
    poly([[55, 56], [64, 57 - fl], [61, 61 - fl]], "#fff4ee");
  });
  // 木の棒
  part(() => {
    seg(stick[0], stick[1], stick[2], stick[3], 2.1, 2.6, WD[2]);
    seg(stick[0] - 0.8, stick[1] - 0.8, stick[2] - 0.8, stick[3], 0.6, 0.8, WD[3]);
    const g = lerp([stick[0], stick[1]], [stick[2], stick[3]], 0.2);
    seg(stick[0], stick[1], g[0], g[1], 2.4, 2.4, "#8c3040");
  });
  if (f >= 24 && f < 32) {
    const r = f - 24;
    for (let i = 0; i < 7; i++) {
      const a = -0.2 - i * 0.46, d = 6 + r * 1.9;
      const x = 30 + Math.cos(a) * d * 1.2, y = 30 + Math.sin(a) * d + r * r * 0.12;
      glint(x, y, i % 2 ? "#ff5a60" : "#fff09a");
      glint(x + 1, y, i % 2 ? "#d02c3c" : "#ffcb3d");
    }
    if (r < 4) sparkle(31, 20, 3 + (r % 2), "#ffffff", "#ffcb3d");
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
return watermelon_splitting_16bit;
},
function(){
const pachinko_machine_16bit = (() => {
// パチンコ台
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
function tube(cx, y0, y1, w0, w1, ramp) {
  const m = Math.max(w0, w1);
  shape(cx - m, y0, cx + m, y1, (x, y) => {
    const t = y1 === y0 ? 0 : Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
    const w = w0 + (w1 - w0) * t, u = (x - cx) / (w || 1);
    if (Math.abs(u) > 1.02) return null;
    return pick(ramp, 1.02 - Math.abs(u + 0.38) * 0.74);
  });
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
  const RD = ["#64101f", "#a3162a", "#d02432", "#ee4a3c", "#ff8268"];
  const GO = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const SV = ["#4c5478", "#8893b6", "#c8d4ec", "#ffffff"];
  const lamp = ["#ff5a8a", "#ffe466", "#5ae0ff", "#8cf06a"];
  // 本体の装飾枠
  tube(34, 14, 61, 23, 23, RD);
  ell(34, 17, 23, 13, RD);
  rect(10, 59, 49, 4, RD[0]);
  // 盤面
  part(() => {
    ell(34, 24, 19, 17, "#1c2a6a");
    rect(15, 24, 39, 23, "#1c2a6a");
    ell(34, 24, 15, 13, "#2a3f8c");
    rect(19, 28, 31, 15, "#2a3f8c");
  }, GO[1]);
  // 釘
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 6; c++) {
      const x = 20 + c * 5 + (r % 2) * 3, y = 14 + r * 5;
      if (r === 0 && (c === 0 || c === 5)) continue;
      if (r === 2 && (c === 1 || c === 4)) continue;
      if (x < 51) { dot(x, y, GO[3]); dot(x, y + 1, GO[0]); }
    }
  }
  // 風車
  for (const [cx, dir] of [[23, 1], [45, -1]]) {
    for (let k = 0; k < 4; k++) {
      const a = dir * f * Math.PI / 12 + k * Math.PI / 2;
      seg(cx, 26, cx + Math.cos(a) * 5, 26 + Math.sin(a) * 5, 0.7, 1.4, lamp[k]);
    }
    ell(cx, 26, 1.6, 1.6, GO[2]);
  }
  // 中央の当たり口
  const on = f % 12 < 6;
  part(() => {
    poly([[26, 36], [29, 36], [30, 40], [38, 40], [39, 36], [42, 36], [40, 44], [28, 44]], GO[on ? 3 : 2]);
    rect(30, 38, 9, 3, on ? "#ffffff" : "#ff5a8a");
  });
  if (on) { sparkle(24, 37, 2, "#fff09a", "#ff9c32"); sparkle(44, 37, 2, "#fff09a", "#ff9c32"); }
  else { sparkle(34, 33, 2, "#ffffff", "#5ae0ff"); }
  // 銀玉
  for (let i = 0; i < 4; i++) {
    const t = ((f + i * 12) % 48) / 48;
    const x = 34 + Math.sin(t * 11 + i * 2.2) * 11 * (1 - t * 0.6);
    const y = 11 + t * 32 - Math.abs(Math.sin(t * Math.PI * 6)) * 2.5;
    part(() => { ell(x, y, 2.1, 2.1, SV); dot(x - 1, y - 1, "#ffffff"); });
  }
  // 受け皿
  part(() => {
    tube(34, 49, 56, 21, 17, GO);
    rect(17, 51, 35, 4, "#3a2438");
  });
  for (let i = 0; i < 8; i++) {
    const x = 20 + i * 4 + (i === 7 ? Math.round(Math.sin(ph * 2)) : 0);
    ell(x, 53, 2, 2, SV); dot(x - 1, 52, "#ffffff");
  }
  // ハンドル
  part(() => {
    ell(55, 56, 6, 6, SV);
    const a = Math.sin(ph) * 0.8 - 0.8;
    seg(55, 56, 55 + Math.cos(a) * 4, 56 + Math.sin(a) * 4, 0.8, 0.8, "#4c5478");
    ell(55, 56, 2, 2, RD[3]);
  });
  // 電飾
  const lights = [[13, 46], [13, 38], [13, 30], [13, 22], [17, 13], [25, 7], [34, 6], [43, 7], [51, 13], [55, 22], [55, 30], [55, 38], [55, 46]];
  lights.forEach((q, i) => {
    const c = lamp[(i + Math.floor(f / 4)) % 4];
    rect(q[0] - 1, q[1], 3, 2, c);
    rect(q[0], q[1] - 1, 1, 4, c);
    dot(q[0], q[1], "#ffffff");
  });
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
return pachinko_machine_16bit;
},
function(){
const popcorn_maker_16bit = (() => {
// ポップコーンメーカー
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
function tube(cx, y0, y1, w0, w1, ramp) {
  const m = Math.max(w0, w1);
  shape(cx - m, y0, cx + m, y1, (x, y) => {
    const t = y1 === y0 ? 0 : Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
    const w = w0 + (w1 - w0) * t, u = (x - cx) / (w || 1);
    if (Math.abs(u) > 1.02) return null;
    return pick(ramp, 1.02 - Math.abs(u + 0.38) * 0.74);
  });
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
  const RD = ["#64101f", "#a3162a", "#d02432", "#ee4a3c", "#ff8268"];
  const GO = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const SV = ["#4c5478", "#8893b6", "#c8d4ec", "#ffffff"];
  const CR = ["#c88a2c", "#f0c860", "#fff0b4", "#fffdf0"];
  // 車輪
  for (const x of [17, 51]) {
    part(() => {
      ell(x, 56, 6, 6, ["#1b1424", "#2a2036", "#443850"]);
      ell(x, 56, 4, 4, GO[1]);
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 4;
        seg(x - Math.cos(a) * 3, 56 - Math.sin(a) * 3, x + Math.cos(a) * 3, 56 + Math.sin(a) * 3, 0.4, 0.4, GO[3]);
      }
      ell(x, 56, 1.5, 1.5, RD[2]);
    });
  }
  // 台座
  part(() => {
    tube(34, 43, 55, 23, 23, RD);
    rect(11, 44, 47, 2, GO[2]);
    rect(11, 53, 47, 1, GO[1]);
    ell(34, 49.5, 5, 3.4, GO);
    ell(34, 49.5, 2.5, 1.8, RD[3]);
  });
  // ガラス箱
  part(() => {
    rect(13, 17, 43, 27, "#d6ecfa");
    rect(16, 19, 37, 24, "#eef8ff");
    rect(13, 17, 3, 27, GO[2]); rect(53, 17, 3, 27, GO[1]);
    rect(14, 17, 1, 27, GO[3]);
  });
  // 釜
  const shake = [0, 1, 0, -1][Math.floor(f / 2) % 4];
  rect(34, 17, 1, 5, SV[0]);
  turn(shake * 0.09, 34, 18, shake, 0, () => {
    part(() => {
      poly([[26, 23], [43, 23], [40, 31], [29, 31]], (x) => pick(SV, 1.05 - Math.abs(x - 31) / 14));
      ell(34.5, 23, 9.5, 2.6, SV[2]);
      ell(34.5, 22.5, 7, 1.5, CR[2]);
      rect(29, 27, 12, 1, SV[0]);
      seg(43, 24, 48, 22, 0.9, 0.9, SV[0]);
    });
  });
  // 積もるポップコーン
  const grow = f < 40 ? f / 40 : (48 - f) / 8;
  const kernel = (x, y, big) => {
    ell(x, y, big, big - 0.3, CR);
    dot(x + 1, y + 1, CR[0]);
  };
  const base = [[19, 41], [24, 41], [29, 41], [34, 41], [39, 41], [44, 41], [49, 41], [22, 38], [46, 38], [27, 39], [42, 39]];
  part(() => { base.forEach(q => kernel(q[0], q[1], 3)); }, "#a8702c");
  const extra = [[32, 37], [37, 37], [20, 35], [49, 35], [25, 35], [44, 35], [34, 34]];
  extra.forEach((q, i) => { if (grow * 8 > i + 0.5) part(() => kernel(q[0], q[1], 2.8), "#a8702c"); });
  // 弾ける粒
  for (let i = 0; i < 5; i++) {
    const t = ((f + i * 10) % 24) / 24;
    const dir = (i % 2 ? 1 : -1) * (4 + (i * 5) % 11);
    const x = 34 + dir * t * 1.1, y = 22 - Math.sin(t * Math.PI * 0.75) * 6 + t * t * 16;
    part(() => kernel(x, Math.max(20, y), 2.3), "#a8702c");
  }
  // ガラスの反射
  for (let y = 20; y < 34; y++) { dot(50 - Math.floor((y - 20) / 2), y, "#ffffff"); if (y < 27) dot(20 - Math.floor((y - 20) / 2), y, "#ffffff"); }
  // 屋根
  part(() => {
    shape(10, 6, 58, 17, (x, y) => {
      const t = (y - 6) / 11, w = 12 + 13 * Math.sqrt(Math.max(0, t));
      const u = (x - 34) / w;
      if (Math.abs(u) > 1) return null;
      const s = Math.floor((u + 1) * 4.5) % 2;
      const v = 1.02 - Math.abs(u + 0.35) * 0.7;
      return s ? pick(["#c8a878", "#f4dcb0", "#fff4d8"], v) : pick(RD, v);
    });
    rect(9, 16, 51, 3, GO[2]);
    for (let x = 12; x < 58; x += 6) ell(x, 19, 2.6, 2.2, RD[2]);
  });
  part(() => ell(34, 7, 2.5, 2.5, GO));
  if (f % 24 < 8) sparkle(60, 26, f % 24 < 4 ? 1 : 2, "#ffffff", "#ffcb3d");
  if ((f + 12) % 24 < 8) sparkle(7, 34, 2, "#ffffff", "#ffcb3d");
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
return popcorn_maker_16bit;
},
function(){
const cotton_candy_machine_16bit = (() => {
// わたあめ機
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
function tube(cx, y0, y1, w0, w1, ramp) {
  const m = Math.max(w0, w1);
  shape(cx - m, y0, cx + m, y1, (x, y) => {
    const t = y1 === y0 ? 0 : Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
    const w = w0 + (w1 - w0) * t, u = (x - cx) / (w || 1);
    if (Math.abs(u) > 1.02) return null;
    return pick(ramp, 1.02 - Math.abs(u + 0.38) * 0.74);
  });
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
  const BL = ["#1c5c8c", "#2c86bc", "#4cb4e0", "#86d8f4", "#d0f4ff"];
  const SV = ["#4c5478", "#8893b6", "#c8d4ec", "#ffffff"];
  const PK = ["#b83c74", "#e8629c", "#ff90bc", "#ffbcd6", "#ffe8f2"];
  const WD = ["#8a5030", "#d89c54", "#f8c87a"];
  // 台座
  part(() => {
    tube(34, 47, 61, 19, 22, BL);
    tube(34, 58, 62, 23, 23, BL.slice(0, 3));
    rect(22, 52, 14, 6, "#eef4ff");
    ell(26, 55, 1.8, 1.8, f % 24 < 12 ? "#ff5a6a" : "#8a1c2c");
    ell(32, 55, 1.8, 1.8, "#ffcb3d");
    ell(45, 55, 3, 3, SV);
  });
  // 受け皿
  part(() => {
    shape(6, 44, 62, 54, (x, y) => {
      const u = (x - 34) / 28;
      if (Math.abs(u) > 1 || y > 44 + 10 * Math.sqrt(1 - u * u)) return null;
      return pick(BL, 1.02 - Math.abs(u + 0.4) * 0.66);
    });
    ell(34, 44, 28, 7.5, BL[3]);
    ell(34, 44.5, 25, 5.8, BL[1]);
    ell(34, 46, 22, 4, BL[2]);
  });
  // 飛び交う糸
  for (let i = 0; i < 14; i++) {
    const a = ph * 3 + i * Math.PI / 7;
    const r = 13 + (i * 5) % 9;
    const x = 34 + Math.cos(a) * r, y = 44 + Math.sin(a) * r * 0.22;
    dot(x, y, PK[3]); dot(x - Math.sin(a) * 1.6, y + Math.cos(a) * 0.6, PK[2]);
  }
  // 回る銀の釜
  part(() => {
    tube(34, 40, 46, 8, 8, SV);
    ell(34, 40, 8, 2.6, SV[2]);
    ell(34, 40, 4, 1.3, SV[0]);
    for (let k = 0; k < 6; k++) {
      const a = ph * 4 + k * Math.PI / 3;
      if (Math.sin(a) > 0) rect(Math.round(34 + Math.cos(a) * 7), 42, 1, 3, SV[0]);
    }
  });
  // 割り箸と綿
  const grow = 0.5 - 0.5 * Math.cos(ph);
  const sway = Math.round(Math.sin(ph * 2) * 1.5);
  seg(34 + sway, 24, 45 - sway, 41, 1.2, 1.2, WD[1]);
  const R = 8.5 + grow * 3;
  const cx = 32 + sway, cy = 20 - grow;
  part(() => {
    for (let k = 0; k < 9; k++) {
      const a = k * Math.PI * 2 / 9 + ph;
      ell(cx + Math.cos(a) * R * 0.85, cy + Math.sin(a) * R * 0.66, R * 0.5, R * 0.46, PK);
    }
  }, "#8c2c5c");
  ell(cx, cy, R * 0.95, R * 0.8, PK);
  for (let i = 0; i < 26; i++) {
    const t = i / 26, a = t * Math.PI * 5 + ph * 2;
    const x = cx + Math.cos(a) * R * t, y = cy + Math.sin(a) * R * t * 0.75;
    dot(x, y, PK[4]); dot(x + 1, y + 1, PK[1]);
  }
  if (f % 16 < 8) sparkle(10, 18, f % 16 < 4 ? 1 : 2, "#ffffff", "#ff90bc");
  if ((f + 8) % 16 < 8) sparkle(55, 12, 2, "#ffffff", "#ff90bc");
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
return cotton_candy_machine_16bit;
},
function(){
const wine_cellar_fridge_16bit = (() => {
// ワインセラー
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
function tube(cx, y0, y1, w0, w1, ramp) {
  const m = Math.max(w0, w1);
  shape(cx - m, y0, cx + m, y1, (x, y) => {
    const t = y1 === y0 ? 0 : Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
    const w = w0 + (w1 - w0) * t, u = (x - cx) / (w || 1);
    if (Math.abs(u) > 1.02) return null;
    return pick(ramp, 1.02 - Math.abs(u + 0.38) * 0.74);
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
  const BK = ["#1b1424", "#2a2036", "#3d3150", "#57476e"];
  const SV = ["#4c5478", "#8893b6", "#c8d4ec", "#ffffff"];
  const WD = ["#5a3018", "#8a5028", "#b87a3c", "#e0a85c"];
  const glow = 0.5 + 0.5 * Math.sin(ph * 2);
  const AM = glow > 0.66 ? ["#8a4a14", "#c87a1c", "#f4a830", "#ffd060"]
    : glow > 0.33 ? ["#70380f", "#a86016", "#d88a22", "#f8b840"]
    : ["#5a2c0c", "#884a12", "#b46c1a", "#dc9428"];
  // 脚
  rect(15, 60, 6, 3, BK[1]); rect(47, 60, 6, 3, BK[1]);
  // 本体
  tube(34, 6, 60, 22, 22, BK);
  rect(12, 4, 45, 3, BK[2]);
  rect(13, 4, 30, 1, BK[3]);
  // 操作部
  rect(25, 8, 19, 5, "#0c1c24");
  for (let i = 0; i < 4; i++) rect(28 + i * 4, 10, 2, 2, i <= Math.floor(f / 12) ? "#5af0e0" : "#1c5058");
  // 扉の中
  part(() => {
    shape(16, 16, 52, 55, (x, y) => {
      const d = Math.hypot((x - 34) / 22, (y - 17) / 34);
      return pick(AM, 1.05 - d);
    });
    rect(24, 16, 21, 2, glow > 0.5 ? "#fff4c0" : "#ffd878");
  }, SV[1]);
  // 棚と寝かせた瓶
  const G1 = ["#0c2c20", "#154a30", "#23703f", "#4ca860"];
  const R1 = ["#34081a", "#5e1028", "#8c1c38", "#c8405a"];
  [27, 39, 52].forEach((sy, r) => {
    for (let c = 0; c < 4; c++) {
      const x = 21 + c * 8.7, col = (r + c) % 3 === 1 ? R1 : G1;
      part(() => {
        ell(x, sy - 4, 3.9, 3.9, col);
        if ((r + c) % 2) { ell(x, sy - 4, 1.8, 1.8, "#e8b840"); dot(x, sy - 4, "#fff09a"); }
        else { ell(x, sy - 4, 1.6, 1.6, col[0]); }
        dot(x - 2, sy - 6, "#e8ffe8");
      }, "#1c0c14");
    }
    part(() => { rect(16, sy, 37, 3, WD[2]); rect(16, sy, 37, 1, WD[3]); rect(16, sy + 2, 37, 1, WD[1]); }, "#3a1c0c");
  });
  // ガラスの光
  const off = (f / 48) * 76 - 18;
  for (let y = 16; y < 56; y++) {
    for (const k of [0, 1, 5]) {
      const x = Math.round(off + 30 - (y - 16) * 0.6 + k);
      if (x >= 16 && x <= 52 && (x + y) % 2 === 0) dot(x, y, k === 5 ? "#ffe8a0" : "#fff6d8");
    }
  }
  // 取っ手
  part(() => { rect(52, 26, 3, 18, SV[2]); rect(52, 26, 1, 18, SV[3]); rect(52, 43, 3, 1, SV[0]); });
  if (f % 24 < 8) sparkle(8, 14, f % 24 < 4 ? 1 : 2, "#fff6b0", "#ffcb3d");
  if ((f + 12) % 24 < 8) sparkle(61, 44, 2, "#fff6b0", "#ffcb3d");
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
return wine_cellar_fridge_16bit;
},
function(){
const mango_lassi_16bit = (() => {
// マンゴーラッシー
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
  const MG = ["#c86a10", "#ee8c14", "#ffac24", "#ffca48", "#ffe27c"];
  const GL = ["#6888b4", "#9cc0e4", "#d4ecfc", "#ffffff"];
  const LF = ["#14533a", "#238a48", "#4cbc54", "#92e470"];
  const WD = ["#6a3c1e", "#a86a34", "#d89c54"];
  // コースター
  part(() => { ell(34, 59, 22, 3.8, WD); ell(34, 58.5, 18, 2.4, WD[2]); });
  const half = y => y < 24 ? 16 - (y - 18) * 0.25 : y < 40 ? 14.5 + (y - 24) * 0.19 : y < 52 ? 17.5 - Math.pow((y - 40) / 12, 2) * 2.5 : 15 - Math.pow((y - 52) / 8, 2) * 5;
  // グラスと中身
  part(() => {
    shape(14, 18, 54, 60, (x, y) => {
      const w = half(y), u = (x - 34) / w;
      if (Math.abs(u) > 1) return null;
      const surf = 25 + Math.sin(x * 0.35 + ph * 2) * 1.3;
      const v = 1.02 - Math.abs(u + 0.38) * 0.72;
      if (Math.abs(u) > 0.88 || y > 57) return pick(GL, v);
      if (y < surf) return pick(GL.slice(1), v - 0.1);
      if (y < surf + 2) return MG[4];
      return pick(MG, v + Math.sin((x - 34) * 0.2 + y * 0.32 + ph) * 0.07);
    });
  }, "#3c3458");
  // 果肉の混ざった粒
  [[27, 36], [39, 45], [31, 50], [42, 33]].forEach((q, i) => {
    const dy = Math.round(Math.sin(ph + i * 1.7) * 1.5);
    rect(q[0], q[1] + dy, 2, 2, MG[4]); dot(q[0] + 2, q[1] + dy + 1, MG[1]);
  });
  // 光沢
  for (let y = 28; y < 52; y++) { dot(23, y, "#fff6c8"); if (y < 46) dot(24, y, "#ffe27c"); }
  ell(34, 18, 16.5, 2.6, GL[2]);
  ell(34, 18.5, 13.5, 1.5, GL[1]);
  // 角切りマンゴー
  const bob = Math.round(Math.sin(ph * 2));
  const cube = (x, y) => part(() => {
    poly([[x, y], [x + 5, y - 3], [x + 10, y], [x + 5, y + 3]], MG[4]);
    poly([[x, y], [x + 5, y + 3], [x + 5, y + 9], [x, y + 6]], MG[2]);
    poly([[x + 5, y + 3], [x + 10, y], [x + 10, y + 6], [x + 5, y + 9]], MG[1]);
  }, "#8a3c08");
  cube(34, 13 + bob);
  cube(24, 16 - bob);
  // ミントの葉
  const s = Math.sin(ph) * 1.2;
  const leaf = (x0, y0, x1, y1) => part(() => {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = -(y1 - y0) * 0.33, ny = (x1 - x0) * 0.33;
    poly([[x0, y0], [mx + nx, my + ny], [x1, y1], [mx - nx, my - ny]], LF[2]);
    poly([[x0, y0], [mx - nx, my - ny], [x1, y1]], LF[1]);
    seg(x0, y0, x1, y1, 0.4, 0.4, LF[3]);
  }, "#0c3020");
  leaf(34, 15, 21 + s, 8);
  leaf(35, 14, 37 + s, 6);
  leaf(36, 16, 49 + s, 10);
  // 水滴
  [[20, 30, 0], [46, 28, 16], [43, 42, 32]].forEach(q => {
    const t = (f + q[2]) % 48;
    const y = q[1] + Math.floor(t / 4);
    rect(q[0], y, 2, 2, GL[2]); dot(q[0], y, "#ffffff"); dot(q[0], y - 1, GL[2]); dot(q[0] + 1, y + 2, "#c86a10");
  });
  if (f % 24 < 8) sparkle(57, 22, f % 24 < 4 ? 1 : 2, "#ffffff", "#ffcb3d");
  if ((f + 12) % 24 < 8) sparkle(11, 42, 2, "#ffffff", "#ffcb3d");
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
return mango_lassi_16bit;
}
]);
