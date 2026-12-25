window.pixelBatch("4061-16bit",[
function(){
const moroccan_mint_tea_16bit = (() => {
// モロッコミントティー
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

function scene(f, ph) {
  const SV = ["#4c5478", "#7c88ac", "#aebcd8", "#dce6f8", "#ffffff"];
  const GO = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const TL = ["#0c4c5c", "#12788a", "#22a8ac", "#6ce0d0"];
  const TEA = ["#8a3c08", "#c4660c", "#ee9418", "#ffbc3c"];
  const LF = ["#14533a", "#238a48", "#4cbc54", "#92e470"];
  // 銀の盆
  part(() => { ell(34, 58, 27, 5, SV); ell(34, 57, 23, 3.2, SV[2]); ell(34, 57.5, 20, 2.3, SV[1]); });
  // ポット
  const tip = Math.round(Math.sin(ph) * 1.2);
  turn(0.24 + Math.sin(ph) * 0.04, 18, 21, 0, tip, () => {
    part(() => { // 取っ手
      seg(10, 16, 6, 19, 1.8, 1.8, SV[1]); seg(6, 19, 7, 27, 1.8, 1.8, SV[1]); seg(7, 27, 11, 29, 1.8, 1.8, SV[1]);
    });
    part(() => { seg(25, 26, 31, 20, 2.6, 1.8, SV[2]); seg(31, 20, 37, 17, 1.8, 1.2, SV[2]); seg(27, 23, 34, 17.5, 0.5, 0.5, SV[4]); });
    part(() => {
      ell(18, 24, 11, 10, SV);
      tube(18, 31, 35, 6, 8, SV);
      rect(8, 23, 21, 2, GO[2]); rect(8, 25, 21, 1, GO[0]);
      for (let x = 11; x < 27; x += 4) dot(x, 23, GO[3]);
    });
    part(() => { tube(18, 9, 16, 2, 8, SV); ell(18, 8, 2.4, 2.4, GO); });
  });
  // 注がれる茶
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    pts.push([36.5 + 9 * t, 22 + tip + t * t * 18 - 1.5 * t]);
  }
  part(() => { for (let i = 0; i < 20; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.2, 1.4, TEA[2]); }, "#5c2404");
  for (let i = 0; i < 20; i++) if ((i - f) % 5 === 0 || (i - f) % 5 === -5) { dot(pts[i][0], pts[i][1], "#fff09a"); dot(pts[i][0], pts[i][1] + 1, TEA[3]); }
  // ガラス杯
  part(() => {
    tube(45, 37, 56, 11, 8.5, ["#6888b4", "#9cc0e4", "#d4ecfc", "#ffffff"]);
    shape(34, 41, 56, 54, (x, y) => {
      const w = 9.6 - (y - 41) * 0.16, u = (x - 45) / w;
      if (Math.abs(u) > 1) return null;
      return pick(TEA, 1.05 - Math.abs(u + 0.35) * 0.7);
    });
    // 色ガラスと金模様
    tube(45, 48, 55, 10, 9, TL);
    rect(35, 47, 21, 1, GO[2]); rect(36, 54, 19, 1, GO[1]);
    for (let x = 38; x <= 53; x += 5) {
      dot(x, 49, GO[3]); rect(x - 1, 50, 3, 1, GO[2]); rect(x - 2, 51, 5, 1, GO[2]); rect(x - 1, 52, 3, 1, GO[1]); dot(x, 53, GO[1]);
      dot(x, 51, "#e8405a");
    }
    ell(45, 57, 7.5, 1.8, GO);
  }, "#3c3458");
  ell(45, 37, 11.5, 2.4, GO[2]);
  ell(45, 37.5, 9.5, 1.3, TEA[1]);
  // ミント
  const s = Math.sin(ph * 2) * 0.8;
  const leaf = (x0, y0, x1, y1) => part(() => {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = -(y1 - y0) * 0.38, ny = (x1 - x0) * 0.38;
    poly([[x0, y0], [mx + nx, my + ny], [x1, y1], [mx - nx, my - ny]], LF[2]);
    seg(x0, y0, x1, y1, 0.4, 0.4, LF[3]);
  }, "#0c3020");
  leaf(49, 40, 58 + s, 30);
  leaf(50, 41, 60, 38 + s);
  leaf(40, 44, 36 + s, 40);
  // 泡
  for (let i = 0; i < 9; i++) {
    const t = (f + i * 7) % 24;
    const x = 39 + (i * 5) % 13, y = 40 - (t < 12 ? 1 : 0) - (i % 2);
    if (t < 18) { dot(x, y, "#fff4c8"); if (i % 3 === 0 && t < 12) { dot(x + 1, y, "#ffffff"); dot(x, y - 1, "#fff4c8"); } }
  }
  for (let y = 39; y < 46; y++) dot(37, y, "#ffffff");
  // 湯気
  for (let i = 0; i < 2; i++) {
    const t = ((f + i * 24) % 48) / 48;
    const x = 52 + i * 6 + Math.sin(t * 9) * 2, y = 30 - t * 18;
    seg(x, y, x + Math.sin(t * 9 + 1) * 1.5, y - 3, 0.6, 0.6, "#f4f0ff");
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
return moroccan_mint_tea_16bit;
},
function(){
const vanilla_milkshake_16bit = (() => {
// ミルクシェイク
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
  const CR = ["#c8965c", "#e8bc7c", "#f8dca0", "#fff0c4", "#fffbe8"];
  const WH = ["#c6c4dc", "#e6e6f4", "#fbfaff", "#ffffff"];
  const GL = ["#5878a8", "#8cb4dc", "#c8e4f8", "#ffffff"];
  const RD = ["#64101f", "#a3162a", "#e0283c", "#ff5a5c", "#ffa0a0"];
  // 足と台
  part(() => { ell(34, 58.5, 15, 3, GL); ell(34, 57.5, 9, 1.4, GL[2]); });
  part(() => { tube(34, 49, 57, 3, 3, GL); ell(34, 53, 4.6, 2.2, GL); });
  // 縞ストロー
  part(() => {
    for (let i = 0; i < 24; i++) {
      const t = i / 24;
      seg(39 + t * 14, 29 - t * 23, 39 + (t + 0.045) * 14, 29 - (t + 0.045) * 23, 2, 2, Math.floor(i / 3) % 2 ? "#fff4f4" : "#e8405a");
    }
  });
  // グラス
  part(() => {
    shape(18, 25, 50, 50, (x, y) => {
      const t = (y - 25) / 25;
      const w = 15.5 - 9.5 * Math.pow(t, 2.2) - 1.2 * Math.sin(t * Math.PI);
      const u = (x - 34) / w;
      if (Math.abs(u) > 1) return null;
      const flute = Math.cos(Math.asin(Math.max(-1, Math.min(1, u))) * 9);
      const v = 1.03 - Math.abs(u + 0.36) * 0.66 + flute * 0.1;
      if (Math.abs(u) > 0.89 || y > 47) return pick(GL, v);
      if (flute < -0.82) return pick(CR.slice(0, 4), v);
      return pick(CR, v);
    });
  }, "#3c3458");
  for (let y = 30; y < 43; y++) dot(23 + Math.floor((y - 30) / 5), y, "#ffffff");
  // 縁
  part(() => tube(34, 23, 26, 17, 16.5, GL), "#3c3458");
  // ホイップ
  part(() => ell(34, 22, 14.5, 4.2, WH), "#77769c");
  part(() => ell(33, 18.5, 11.5, 4.2, WH), "#77769c");
  part(() => ell(34.5, 15, 8, 3.8, WH), "#77769c");
  part(() => ell(33, 12.5, 4.5, 2.8, WH), "#77769c");
  // 流れるしずく
  const d = (f % 48) / 48;
  seg(21, 25, 21, 27 + d * 7, 1.2, 1.4, CR[3]);
  // さくらんぼ
  const jig = Math.sin(ph * 3) * 1.4;
  seg(30 + jig, 9, 36, 5 + Math.abs(jig) * 0.5, 0.7, 0.6, "#4a7c28");
  part(() => { ell(29 + jig, 11, 4.8, 4.4, RD); rect(Math.round(27 + jig), 9, 2, 2, RD[4]); dot(27 + jig, 9, "#ffffff"); });
  if (f % 24 < 8) sparkle(11, 17, f % 24 < 4 ? 1 : 2, "#ffffff", "#ffcb3d");
  if ((f + 12) % 24 < 8) sparkle(56, 36, 2, "#ffffff", "#ff90bc");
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
return vanilla_milkshake_16bit;
},
function(){
const blooming_tea_16bit = (() => {
// 工芸茶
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
  const GL = ["#5878a8", "#8cb4dc", "#c8e4f8", "#ffffff"];
  const GD = ["#b86c10", "#d88c18", "#eeac2c", "#f8c84c", "#ffe080"];
  const LF = ["#143c24", "#24602c", "#3c8838", "#70b048"];
  const RD = ["#8c1430", "#c8243c", "#f04c50", "#ff8c80"];
  const WH = ["#c8b8c8", "#ecdce8", "#fff4f8", "#ffffff"];
  const open = 0.5 - 0.5 * Math.cos(ph);
  // 取っ手と注ぎ口
  part(() => { seg(48, 27, 59, 28, 2.2, 2.2, GL[2]); seg(59, 28, 60, 42, 2.2, 2.2, GL[2]); seg(60, 42, 50, 49, 2.2, 2.2, GL[1]); });
  part(() => { seg(17, 45, 9, 36, 3.6, 2.4, GL[2]); seg(9, 36, 6, 29, 2.4, 1.5, GL[2]); });
  // 台
  part(() => tube(33, 55, 60, 15, 17, ["#5a3018", "#8a5028", "#b87a3c"]));
  // ポット
  part(() => {
    shape(11, 17, 55, 57, (x, y) => {
      const nx = (x - 33) / 21.5, ny = (y - 37) / 20;
      const d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (d > 0.84) return pick(GL, 0.75 - 0.4 * nx - 0.45 * ny);
      const surf = 25 + Math.sin(x * 0.4 + ph * 2) * 0.7;
      if (y < surf) return "#e4f2fc";
      if (y < surf + 1.5) return "#fff4b0";
      return pick(GD, 1.05 - Math.hypot(x - 29, y - 34) / 25);
    });
  }, "#3c3458");
  // 茶葉の玉
  part(() => {
    ell(33, 49, 8, 5.5, LF);
    for (let i = 0; i < 6; i++) seg(33, 50, 22 + i * 4.4, 45 + Math.abs(i - 2.5) * 1.8, 1.2, 0.5, LF[2 + (i % 2)]);
  }, "#3a2c08");
  // 花びら
  const sway = Math.sin(ph * 2) * 0.8;
  const petal = (a, len, wid, ramp) => part(() => {
    const bx = 33, by = 46;
    const ex = bx + Math.sin(a) * len + sway, ey = by - Math.cos(a) * len;
    const mx = (bx + ex) / 2, my = (by + ey) / 2, nx = Math.cos(a) * wid, ny = Math.sin(a) * wid;
    poly([[bx, by], [mx - nx, my - ny], [ex - nx * 0.35, ey - ny * 0.35], [ex, ey], [ex + nx * 0.35, ey + ny * 0.35], [mx + nx, my + ny]], ramp[2]);
    seg(bx, by, mx, my, 1, 0.8, ramp[1]);
    seg(mx, my, ex, ey, 0.5, 0.5, ramp[3]);
  }, "#701028");
  const spread = 0.35 + open * 0.85;
  petal(-spread * 1.25, 13 + open * 2, 3.6, RD);
  petal(spread * 1.25, 13 + open * 2, 3.6, RD);
  petal(-spread * 0.6, 14 + open * 2, 3.6, RD);
  petal(spread * 0.6, 14 + open * 2, 3.6, RD);
  petal(0, 14 + open * 2, 3.4, RD);
  petal(-spread * 0.85, 9, 2.8, WH);
  petal(spread * 0.85, 9, 2.8, WH);
  petal(0, 10, 2.8, WH);
  part(() => { ell(33 + sway * 0.4, 43, 3, 2.6, ["#c87808", "#f0a818", "#ffd840", "#fff8a0"]); }, "#8c3c10");
  // 泡
  for (let i = 0; i < 6; i++) {
    const t = ((f + i * 8) % 24) / 24;
    const x = 19 + (i * 11) % 29 + Math.sin(t * 7 + i), y = 46 - t * 18 - (i % 3) * 2;
    dot(x, y, "#fffbe0");
    if (i % 2) { dot(x + 1, y, "#fff4b0"); dot(x, y + 1, "#fff4b0"); }
  }
  // ガラスの光
  for (let y = 27; y < 43; y++) { const x = 33 - 18 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 37) / 18, 2))); dot(x, y, "#ffffff"); if (y > 30 && y < 39) dot(x + 1, y, "#fff8d0"); }
  // ふた
  part(() => { ell(33, 18, 12.5, 3.2, GL); ell(33, 16, 8, 2.8, GL); });
  part(() => ell(33, 11.5, 3.8, 3.4, GL));
  if (f % 24 < 8) sparkle(52, 14, f % 24 < 4 ? 1 : 2, "#ffffff", "#ffcb3d");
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
return blooming_tea_16bit;
},
function(){
const christmas_tree_16bit = (() => {
// クリスマスツリー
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
  const PN = ["#08301e", "#0e4a2a", "#186a34", "#2a8c3e", "#50b04c"];
  const WD = ["#4a2814", "#7a4622", "#a86a34"];
  const RD = ["#7c0c20", "#c01c30", "#f0404a", "#ffa0a0"];
  const GO = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  part(() => tube(34, 50, 57, 5, 5, WD));
  part(() => { tube(34, 56, 62, 12, 9, RD); rect(21, 55, 27, 3, RD[2]); rect(21, 55, 27, 1, RD[3]); rect(32, 56, 5, 6, GO[2]); });
  const layer = (top, bot, hw) => part(() => {
    shape(34 - hw, top, 34 + hw, bot + 3, (x, y) => {
      const t = (y - top) / (bot - top);
      const w = hw * Math.pow(Math.max(0, Math.min(1, t)), 0.92) + 1;
      const u = (x - 34) / w;
      if (Math.abs(x - 34) > w) return null;
      if (y > bot + 3 * Math.abs(Math.sin((x - 34) * Math.PI / 8)) - 1) return null;
      const needle = ((x * 3 + y * 5) % 11 < 3 ? 0.14 : 0) - ((x * 5 + y * 3) % 13 < 3 ? 0.12 : 0);
      return pick(PN, 0.92 - Math.abs(u + 0.4) * 0.5 - Math.max(0, t - 0.7) * 0.8 + needle);
    });
  }, "#041c10");
  layer(32, 51, 27);
  layer(21, 38, 21);
  layer(9, 25, 15);
  // 飾り玉
  [[23, 46, 0], [44, 48, 1], [35, 41, 1], [52, 51, 0], [14, 51, 1], [27, 33, 1], [42, 34, 0], [31, 21, 0], [40, 22, 1]].forEach(q => {
    const c = q[2] ? GO : RD;
    part(() => { ell(q[0], q[1], 2.7, 2.7, c); }, "#04180c");
    dot(q[0] - 1, q[1] - 1, "#ffffff");
  });
  // 電飾
  const cols = ["#ff5a6a", "#ffe466", "#5ae0ff", "#ff8cf0", "#b0ff6a"];
  const strings = [[24, 21, 45, 17, 2], [18, 34, 51, 28, 4], [11, 48, 57, 40, 5]];
  let n = 0;
  strings.forEach(s => {
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const x = Math.round(s[0] + (s[2] - s[0]) * t), y = Math.round(s[1] + (s[3] - s[1]) * t + Math.sin(t * Math.PI) * s[4]);
      dot(x, y + 1, "#c8a848");
      if (i % 2 === 0) {
        const c = cols[(n + Math.floor(f / 6)) % 5];
        rect(x, y, 2, 2, c); dot(x, y, "#ffffff");
        if ((f + n * 5) % 16 < 4) { glint(x - 1, y, c); glint(x + 2, y + 1, c); glint(x, y - 1, c); glint(x + 1, y + 2, c); }
        n++;
      }
    }
  });
  // 頂の星
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.4 : 8;
    pts.push([34 + Math.cos(a) * r, 11 + Math.sin(a) * r]);
  }
  part(() => { poly(pts, "#ffcb3d"); ell(34, 11, 3.2, 3.2, GO.slice(1)); dot(33, 10, "#ffffff"); });
  const k = f % 16;
  if (k < 8) sparkle(k < 4 ? 41 : 26, k < 4 ? 5 : 7, 2, "#fff9d0", "#ffcb3d");
  [[8, 17, 0], [59, 22, 16], [8, 37, 32]].forEach(q => { if ((f + q[2]) % 48 < 16) sparkle(q[0], q[1], (f + q[2]) % 16 < 8 ? 1 : 2, "#ffffff", "#9ec4ff"); });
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
return christmas_tree_16bit;
},
function(){
const maneki_neko_16bit = (() => {
// 招き猫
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
  const WH = ["#a898b0", "#d0c4d4", "#efe8f0", "#fffaf4", "#ffffff"];
  const OR = ["#a04810", "#d86c18", "#f89428", "#ffbc58"];
  const BK = ["#1c1424", "#32283e", "#4c4058"];
  const RD = ["#7c0c20", "#c01c30", "#f0404a", "#ff8c80"];
  const GO = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const clipEll = (cx, cy, rx, ry, col, hx, hy, hr, hs) => shape(hx - hr, hy - hs, hx + hr, hy + hs, (x, y) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, c = (x - hx) / hr, d = (y - hy) / hs;
    return a * a + b * b <= 0.96 && c * c + d * d <= 1 ? col : null;
  });
  // 座布団
  part(() => { ell(34, 58, 26, 5.5, RD); ell(34, 56.5, 21, 2.8, RD[2]); });
  for (const x of [10, 58]) part(() => ell(x, 59, 2.6, 2.6, GO));
  // しっぽ
  part(() => { seg(48, 52, 57, 47, 3.6, 3.2, OR[2]); seg(57, 47, 56, 40, 3.2, 2.6, OR[2]); seg(56, 41, 56, 40, 2.6, 2.6, BK[1]); });
  // 胴
  part(() => {
    ell(35, 45, 16, 13, WH);
    clipEll(35, 45, 16, 13, OR[2], 48, 42, 8, 8);
    clipEll(35, 45, 16, 13, BK[1], 50, 52, 6, 6);
  });
  part(() => ell(25, 54, 6, 4, WH), "#6c5c78");
  part(() => ell(46, 54, 6, 4, WH), "#6c5c78");
  for (const x of [23, 26, 44, 47]) rect(x, 56, 1, 2, "#8c7c98");
  // 耳
  part(() => { poly([[20, 19], [21, 5], [32, 12]], OR[2]); poly([[23, 14], [23, 9], [28, 12]], "#ff9aa0"); });
  part(() => { poly([[50, 19], [49, 5], [38, 12]], BK[1]); poly([[47, 14], [47, 9], [42, 12]], "#ff9aa0"); });
  // 頭
  part(() => {
    ell(35, 22, 17, 14, WH);
    clipEll(35, 22, 17, 14, OR[2], 22, 12, 11, 9);
    clipEll(35, 22, 17, 14, BK[1], 49, 12, 9, 8);
  });
  // 顔
  for (const x of [28, 42]) {
    seg(x - 3, 23, x, 20.5, 0.7, 0.7, "#251728");
    seg(x, 20.5, x + 3, 23, 0.7, 0.7, "#251728");
  }
  ell(25, 27, 2.8, 1.6, "#ffaab4"); ell(45, 27, 2.8, 1.6, "#ffaab4");
  rect(34, 25, 3, 2, "#e8607c");
  [[35, 27], [34, 28], [33, 29], [32, 28], [36, 28], [37, 29], [38, 28]].forEach(q => dot(q[0], q[1], "#251728"));
  for (const dir of [-1, 1]) {
    seg(35 + dir * 11, 26, 35 + dir * 20, 24, 0.4, 0.4, "#6c5c78");
    seg(35 + dir * 11, 28, 35 + dir * 20, 29, 0.4, 0.4, "#6c5c78");
  }
  // 首輪と鈴
  const sw = Math.sin(ph * 4) * 1.6;
  part(() => tube(35, 34, 37, 12.5, 13.5, RD));
  // 小判
  part(() => {
    ell(37, 47, 7, 9, GO);
    ell(37, 47, 5, 7, GO[2]);
    for (const y of [43, 46, 49, 52]) rect(34, y, 7, 1, GO[0]);
    rect(37, 43, 1, 9, GO[0]);
  });
  part(() => { ell(35 + sw, 39, 3.6, 3.6, GO); rect(Math.round(33 + sw), 40, 5, 1, GO[0]); dot(35 + sw, 41, GO[0]); dot(34 + sw, 37, "#ffffff"); });
  part(() => ell(46, 47, 5, 3.8, WH), "#6c5c78");
  // 招く手
  const beck = 0.5 - 0.5 * Math.cos(ph * 4);
  turn(-beck * 0.34, 21, 42, 0, 0, () => {
    part(() => { seg(23, 43, 15, 33, 4.8, 4.4, WH[3]); seg(15, 33, 14, 24, 4.4, 4.6, WH[3]); ell(14, 23, 5.5, 5.5, WH); seg(12, 34, 17, 41, 1.6, 1.6, OR[2]); }, "#4c3c58");
    ell(14, 25, 2.6, 2, "#ff9aa0");
    for (const x of [11, 14, 17]) rect(x, 20, 1, 2, "#e87c90");
  });
  if (f % 24 < 8) sparkle(58, 13, f % 24 < 4 ? 2 : 3, "#fff6b0", "#ffcb3d");
  if ((f + 12) % 24 < 8) sparkle(8, 49, 2, "#fff6b0", "#ffcb3d");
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
return maneki_neko_16bit;
},
function(){
const jack_o_lantern_16bit = (() => {
// ジャックランタン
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
  const PU = ["#6c2408", "#a84008", "#d8600c", "#f88418", "#ffac38"];
  const GR = ["#143c1c", "#2a6428", "#4c9434", "#86c444"];
  const fl = Math.sin(ph * 3) * 0.6 + Math.sin(ph * 7) * 0.4;
  const inner = fl > 0.25 ? ["#ffc828", "#ffe860", "#fffcd0"] : fl > -0.3 ? ["#ffa418", "#ffd438", "#fff49c"] : ["#f07c10", "#ffb020", "#ffe060"];
  // 茎
  part(() => { seg(34, 19, 33, 11, 4, 3, GR[2]); seg(33, 11, 39, 7, 3, 2.4, GR[2]); seg(32.5, 17, 32, 11, 0.8, 0.8, GR[3]); seg(36, 18, 35.5, 12, 0.8, 0.8, GR[1]); });
  // かぼちゃ（ふくらみを重ねる）
  part(() => ell(19, 39, 13, 19, PU), "#5c1c04");
  part(() => ell(49, 39, 13, 19, PU.slice(0, 4)), "#5c1c04");
  part(() => ell(26, 39.5, 12.5, 21, PU), "#7c2c08");
  part(() => ell(42, 39.5, 12.5, 21, PU), "#7c2c08");
  part(() => ell(34, 40, 11.5, 22, PU), "#8c3408");
  // 葉とつる
  const s = Math.sin(ph) * 1.2;
  part(() => { poly([[38, 17], [45, 10 + s], [53, 13 + s], [47, 19]], GR[2]); seg(39, 17, 49, 13 + s, 0.5, 0.5, GR[3]); }, "#082410");
  // 顔
  const glow = (cx, cy) => (x, y) => {
    const d = Math.hypot(x - cx, (y - cy) * 1.2);
    return d < 4 ? inner[2] : d < 9 ? inner[1] : inner[0];
  };
  const eye = (cx) => part(() => poly([[cx - 7, 35], [cx, 25], [cx + 7, 35]], glow(cx, 34)), "#5c1c04");
  eye(23);
  eye(45);
  part(() => poly([[31, 40], [34, 36], [37, 40]], glow(34, 39)), "#5c1c04");
  part(() => poly([[13, 41], [18, 44], [21, 42], [24, 47], [29, 45], [32, 46], [36, 46], [39, 45], [44, 47], [47, 42], [50, 44], [55, 41], [51, 51], [44, 56], [41, 52], [37, 57], [31, 57], [27, 52], [24, 56], [17, 51]], glow(34, 52)), "#5c1c04");
  // 中の炎
  const h = 6 + fl * 2.2, sx = Math.sin(ph * 4) * 1.2;
  poly([[31, 55], [30, 52], [34 + sx, 54 - h], [38, 52], [37, 55]], "#ff8c18");
  poly([[32.5, 55], [34 + sx * 0.6, 56 - h], [35.5, 55]], "#fffcd0");
  // 火の粉
  [[7, 24, 0], [61, 20, 16], [60, 56, 32], [8, 56, 40]].forEach(q => {
    const t = (f + q[2]) % 24;
    if (t < 16) sparkle(q[0], q[1] - Math.floor(t / 4), t < 8 ? 1 : 2, "#fff09a", "#ff9c32");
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
return jack_o_lantern_16bit;
},
function(){
const mirror_ball_16bit = (() => {
// ミラーボール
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
  const SV = ["#2c3054", "#4c5478", "#707ca4", "#98a8cc", "#c4d4f0", "#ffffff"];
  const tint = { 1: ["#701c34", "#b02c48", "#f04c60", "#ff98a0"], 2: ["#123070", "#2458b8", "#3c94f4", "#98d0ff"] };
  // 鎖と金具
  for (let y = 4; y < 14; y += 5) {
    part(() => { ell(34, y + 1.5, 2.4, 3, "#98a8cc"); });
    rect(34, y, 1, 3, "#2c3054");
  }
  part(() => tube(34, 13, 17, 5, 6, ["#4c5478", "#8893b6", "#c8d4ec", "#ffffff"]));
  // 球
  const R = 22, cx = 34, cy = 38;
  const rot = f / 48 * 4;
  part(() => {
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const nx = (x - cx) / R, ny = (y - cy) / R, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const lat = Math.asin(ny);
      const lon = Math.asin(Math.max(-1, Math.min(1, nx / Math.sqrt(Math.max(0.0001, 1 - ny * ny)))));
      const u = lon / (Math.PI / 8) - rot + 16, v = lat / (Math.PI / 12) + 6.5;
      const i = Math.floor(u), j = Math.floor(v);
      const fu = u - i, fv = v - j;
      const m = i % 4, h = (m * 7 + j * 5 + ((m * j) % 3)) % 9;
      let light = -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d);
      const cosl = Math.cos(lat) * Math.cos(lon);
      if (fv < 0.17 || (fu < 0.14 && cosl > 0.15)) return "#242844";
      light += (h % 4 - 1.5) * 0.14;
      const col = (i + j * 2) % 4 === 0 && h % 2 === 0 ? (j % 2 ? 1 : 2) : 0;
      if (col) return pick(tint[col], light + 0.1);
      if (h === 4 && light > 0.3) return "#ffffff";
      return pick(SV, light);
    });
  });
  // 反射光の筋
  const beams = [[7, 20, "#ff5a70", 0], [61, 25, "#5ac8ff", 8], [8, 56, "#ffffff", 16], [60, 56, "#ff8cf0", 4], [55, 9, "#fff09a", 12], [13, 8, "#5affc0", 20]];
  beams.forEach(b => {
    const t = (f + b[3]) % 24;
    if (t < 14) sparkle(b[0], b[1], t < 4 || t > 9 ? 2 : 3, "#ffffff", b[2]);
    else dot(b[0], b[1], b[2]);
  });
  const k = f % 16;
  if (k < 8) sparkle(25, 29, k < 4 ? 3 : 5, "#ffffff", "#c4d4f0");
  else sparkle(44, 47, k < 12 ? 3 : 2, "#ffffff", "#ff98a0");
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
return mirror_ball_16bit;
},
function(){
const royal_throne_16bit = (() => {
// 玉座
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
  const GO = ["#6c3c0c", "#a46814", "#d8981c", "#ffc834", "#ffe878", "#fffbd0"];
  const RD = ["#4c0818", "#7c0c24", "#ac1830", "#d42c3c", "#f45050"];
  // 背もたれ
  part(() => {
    ell(34, 23, 17, 12, GO.slice(0, 5));
    tube(34, 23, 41, 17, 17, GO.slice(0, 5));
  });
  part(() => {
    ell(34, 23, 12, 8, RD);
    tube(34, 23, 40, 12, 12, RD);
  }, "#6c3c0c");
  for (const q of [[29, 22], [39, 22], [34, 27], [29, 32], [39, 32]]) { rect(q[0], q[1], 2, 2, RD[0]); dot(q[0], q[1], RD[4]); }
  // 肩の飾り玉
  for (const x of [16, 52]) part(() => ell(x, 20, 4, 4, GO));
  // 頂の冠飾り
  part(() => { poly([[25, 13], [25, 5], [30, 9], [34, 3], [38, 9], [43, 5], [43, 13]], GO[3]); rect(26, 11, 17, 2, GO[2]); });
  part(() => ell(34, 11, 3.4, 3.4, ["#0c3c80", "#1c6cd0", "#48b0ff", "#c8f0ff"]));
  dot(33, 10, "#ffffff");
  // 座面
  part(() => {
    poly([[18, 39], [50, 39], [54, 45], [14, 45]], (x, y) => y < 41 ? RD[4] : pick(RD, 0.95 - Math.abs(x - 28) / 40));
    rect(14, 45, 41, 4, GO[3]); rect(14, 45, 41, 1, GO[5]); rect(14, 48, 41, 1, GO[1]);
    for (let x = 18; x < 52; x += 6) rect(x, 46, 2, 2, "#d42c3c");
  });
  // 前垂れ
  part(() => { poly([[24, 49], [44, 49], [40, 54], [34, 57], [28, 54]], RD[2]); seg(28, 54, 34, 57, 0.8, 0.8, GO[3]); seg(34, 57, 40, 54, 0.8, 0.8, GO[2]); ell(34, 52, 2.4, 2.4, GO); });
  // 脚（獅子の足）
  for (const x of [17, 51]) {
    part(() => { tube(x, 48, 57, 4, 2.8, GO.slice(0, 5)); ell(x, 59, 6, 3, GO); });
    for (const k of [-3, 0, 3]) rect(x + k, 60, 1, 2, GO[0]);
  }
  // 肘掛け
  for (const d of [-1, 1]) {
    const x = 34 + d * 20;
    part(() => tube(x, 33, 45, 2.6, 2.6, GO.slice(0, 5)));
    part(() => {
      seg(34 + d * 15, 31, x + d * 2, 32, 3, 3.4, d < 0 ? GO[3] : GO[2]);
      ell(x + d * 3, 33, 4.6, 4.2, GO);
    });
    ell(x + d * 3, 32.5, 1.6, 1.4, GO[1]);
    for (const k of [-2, 0, 2]) rect(x + d * 3 + k, 35, 1, 2, GO[0]);
  }
  // 金縁を走る光
  const path = [];
  for (let i = 0; i <= 14; i++) path.push([34 - 15, 40 - i * 1.2]);
  for (let i = 1; i < 24; i++) { const a = Math.PI + i * Math.PI / 24; path.push([34 + Math.cos(a) * 15, 23 + Math.sin(a) * 10.3]); }
  for (let i = 0; i <= 14; i++) path.push([34 + 15, 23 + i * 1.2]);
  const head = Math.floor(f / 48 * (path.length + 8));
  for (let i = 0; i < 7; i++) {
    const p = path[head - i];
    if (p) { dot(p[0], p[1], i < 3 ? "#ffffff" : "#fffbd0"); if (i < 4) dot(p[0] + 1, p[1], "#fffbd0"); }
  }
  if (f % 24 < 10) sparkle(34, 11, f % 24 < 5 ? 3 : 5, "#ffffff", "#98e0ff");
  if ((f + 12) % 24 < 8) sparkle(57, 12, 2, "#ffffff", "#ffcb3d");
  if ((f + 4) % 24 < 8) sparkle(8, 22, 2, "#ffffff", "#ffcb3d");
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
return royal_throne_16bit;
},
function(){
const cat_tower_16bit = (() => {
// キャットタワー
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
  const BG = ["#8c6448", "#b88c64", "#dcb488", "#f4d8ac", "#fff0d0"];
  const RP = ["#8c5c24", "#bc8838", "#e0b05c", "#f8d488"];
  const BL = ["#1c4c60", "#2c7488", "#44a0a8", "#74ccc4"];
  const post = (x, y0, y1) => part(() => {
    tube(x, y0, y1, 4, 4, RP);
    for (let y = y0 + 1; y < y1; y += 3) for (let i = -4; i <= 4; i++) dot(x + i, y + (i > 0 ? 1 : 0), RP[0]);
  });
  const board = (cx, y, hw) => part(() => {
    tube(cx, y, y + 3, hw, hw, BG.slice(0, 4));
    ell(cx, y, hw, 2.8, BG[3]);
    ell(cx - 1, y - 0.3, hw - 3, 1.6, BL[3]);
  });
  // 土台
  board(34, 58, 27);
  post(22, 34, 57);
  post(48, 14, 57);
  // 上段のベッド
  board(48, 14, 13);
  part(() => { shape(36, 7, 60, 14, (x, y) => Math.abs(x - 48) <= 12 && y >= 8 + Math.sqrt(Math.max(0, 1 - Math.pow((x - 48) / 12, 2))) * 4 ? pick(BL, 0.95 - Math.abs(x - 43) / 22) : null); });
  // 中段の台
  board(48, 38, 12);
  // 箱型の隠れ家
  part(() => {
    rect(9, 18, 27, 18, BG[2]);
    rect(9, 18, 4, 18, BG[3]); rect(30, 18, 6, 18, BG[1]);
    rect(9, 34, 27, 2, BG[1]);
    for (let y = 20; y < 34; y += 4) for (let x = 15 + (y % 8) / 4; x < 30; x += 5) dot(x, y, BG[1]);
  });
  part(() => { poly([[6, 19], [12, 12], [34, 12], [39, 19]], BL[2]); rect(12, 12, 23, 2, BL[3]); rect(6, 18, 34, 2, BL[1]); });
  part(() => { ell(22, 27, 8, 7.5, "#1c1020"); }, BL[1]);
  // 穴の中の目
  const blink = f % 48 > 43 || (f % 48 > 20 && f % 48 < 23);
  const look = Math.round(Math.sin(ph));
  for (const x of [17, 24]) {
    if (blink) rect(x, 26, 4, 1, "#e8c830");
    else { rect(x, 24, 4, 4, "#ffe440"); rect(x + 1, 23, 2, 6, "#ffe440"); rect(x + 1 + look, 24, 1, 4, "#1c1020"); dot(x + 2 + look, 24, "#ffffff"); }
  }
  dot(22, 30, "#ff8ca0"); dot(21, 30, "#ff8ca0");
  // 吊り下げた毛玉
  const a = Math.sin(ph * 2) * 0.55;
  const bx = 41 + Math.sin(a) * 9, by = 43 + Math.cos(a) * 7;
  seg(41, 41, bx, by, 0.5, 0.5, "#6c5c78");
  part(() => {
    ell(bx, by + 3, 4.2, 4.2, ["#a81c48", "#e0386c", "#ff6c98", "#ffb0c8"]);
    for (let i = 0; i < 8; i++) { const k = i * Math.PI / 4; dot(bx + Math.cos(k) * 4.6, by + 3 + Math.sin(k) * 4.6, "#ff6c98"); }
  });
  // 台の肉球マーク
  const paw = (x, y) => { ell(x, y + 1, 1.6, 1.2, "#e07888"); dot(x - 2, y - 1, "#e07888"); dot(x, y - 2, "#e07888"); dot(x + 2, y - 1, "#e07888"); };
  paw(36, 52);
  if (f % 24 < 8) sparkle(60, 26, f % 24 < 4 ? 1 : 2, "#fff6b0", "#ffcb3d");
  if ((f + 12) % 24 < 8) sparkle(11, 48, 2, "#fff6b0", "#ffcb3d");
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
return cat_tower_16bit;
},
function(){
const irori_hearth_16bit = (() => {
// 囲炉裏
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

function scene(f, ph) {
  const WD = ["#140c10", "#2c1c1c", "#4c3028", "#74483a", "#a46c50"];
  const AS = ["#7c747c", "#a49ca0", "#c8c0bc", "#e4dcd4"];
  const IR = ["#14121c", "#282838", "#40445c", "#686e8c", "#a0a8c4"];
  // 自在鉤
  part(() => { rect(32, 5, 4, 15, "#b88448"); rect(32, 5, 1, 15, "#e8b870"); rect(32, 8, 4, 1, "#6c4420"); rect(32, 14, 4, 1, "#6c4420"); });
  part(() => { ell(34, 17, 8, 2.6, WD.slice(2)); poly([[41, 17], [47, 14], [46, 20]], WD[3]); dot(29, 16, "#f8e0b0"); });
  // 木枠
  part(() => {
    poly([[12, 40], [56, 40], [62, 56], [6, 56]], (x, y) => pick(WD, 0.78 - (x - 3) / 140 + (Math.sin(y * 2.3 + x * 0.12) > 0.6 ? 0.14 : 0)));
    rect(6, 56, 57, 5, WD[2]); rect(6, 56, 57, 1, WD[4]); rect(6, 60, 57, 1, WD[0]);
  });
  // 灰
  part(() => {
    poly([[16, 43], [52, 43], [57, 54], [11, 54]], (x, y) => {
      const n = (x * 7 + y * 13) % 17;
      return AS[n < 3 ? 0 : n < 6 ? 2 : y < 45 ? 0 : 1];
    });
  }, "#140c10");
  // 炭と火
  const coals = [[27, 50], [34, 48], [41, 50], [31, 52], [38, 53], [46, 51], [23, 52]];
  coals.forEach((q, i) => {
    const heat = 0.5 + 0.5 * Math.sin(ph * 3 + i * 2.1);
    part(() => {
      ell(q[0], q[1], 4, 2.6, ["#2c1014", "#4c1c1c", "#6c2c24"]);
      ell(q[0], q[1] - 0.3, 2.4, 1.4, heat > 0.6 ? "#ffb020" : heat > 0.3 ? "#ff6418" : "#c82c14");
      if (heat > 0.75) rect(q[0] - 1, q[1] - 1, 2, 1, "#fff09a");
    }, "#2c0c0c");
  });
  for (let i = 0; i < 4; i++) {
    const bx = 28 + i * 4.6, h = 4 + Math.sin(ph * 4 + i * 1.7) * 2.2;
    poly([[bx - 2.2, 49], [bx + Math.sin(ph * 3 + i) * 1.2, 49 - h - 1], [bx + 2.2, 49]], "#ff6c18");
    poly([[bx - 1, 49], [bx, 49 - h * 0.6], [bx + 1, 49]], "#ffe050");
  }
  // 鉄鍋
  part(() => { seg(23, 29, 34, 20, 0.8, 0.8, IR[3]); seg(34, 20, 45, 29, 0.8, 0.8, IR[2]); });
  part(() => {
    shape(20, 29, 48, 42, (x, y) => {
      const nx = (x - 34) / 14, ny = (y - 30) / 12, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(IR, -0.4 * nx - 0.35 * ny + 0.6 * Math.sqrt(1 - d));
    });
    rect(19, 29, 31, 2, IR[3]); rect(19, 29, 31, 1, IR[4]);
  });
  part(() => { ell(34, 28, 12, 3, WD.slice(1)); rect(30, 24, 9, 2, WD[4]); rect(32, 26, 1, 1, WD[3]); rect(36, 26, 1, 1, WD[3]); });
  // 串の魚
  const fish = (x0, y0, d) => {
    seg(x0, y0 + 13, x0 + d * 4, y0 - 5, 0.8, 0.8, "#f4cc80");
    part(() => {
      const ax = x0 + d * 0.8, ay = y0 + 9, bx = x0 + d * 3.4, by = y0 - 2;
      seg(ax, ay, (ax + bx) / 2, (ay + by) / 2, 1.2, 3.6, "#c87828");
      seg((ax + bx) / 2, (ay + by) / 2, bx, by, 3.6, 1.8, "#c87828");
      poly([[ax - 3, ay + 3], [ax, ay - 2], [ax + 3, ay + 3]], "#8c4818");
      seg(ax - 1, ay - 3, bx - 1.5, by, 0.8, 0.8, "#f4b050");
      for (const t of [0.3, 0.55]) seg(ax + (bx - ax) * t - 2, ay + (by - ay) * t, ax + (bx - ax) * t + 2, ay + (by - ay) * t + 1, 0.4, 0.4, "#7c3810");
      dot(bx, by, "#251728");
    }, "#3c1c08");
  };
  fish(12, 40, 1);
  fish(56, 40, -1);
  // 湯気
  for (let i = 0; i < 3; i++) {
    const t = ((f + i * 16) % 48) / 48;
    const side = i % 2 ? 1 : -1;
    const x = 34 + side * (10 + t * 6) + Math.sin(t * 8 + i) * 2, y = 25 - t * 17;
    const r = 1 + Math.sin(t * Math.PI) * 2;
    part(() => { ell(x, y, r, r * 0.8, "#f4f0fc"); ell(x + r * 0.7, y - r * 0.6, r * 0.7, r * 0.6, "#ffffff"); }, "#a8a0c0");
  }
  // 火の粉
  for (let i = 0; i < 4; i++) {
    const t = ((f + i * 12) % 24) / 24;
    glint(20 + i * 9 + Math.sin(t * 9 + i) * 2, 47 - t * 13, t < 0.5 ? "#fff09a" : "#ff8c20");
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
return irori_hearth_16bit;
}
]);
