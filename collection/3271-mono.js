window.pixelBatch("3271-mono",[
function(){
const pharaoh_mono = (() => {
  const BX = 4, BY = 6;
  // 1bit 12fps 48コマ
  const Z = 156, K = 1.957, MX = 4, MY = 4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = Z;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(Z, Z);
  const d32 = new Uint32Array(img.data.buffer);
  const fm = new Uint8Array(Z * Z), t1 = new Uint8Array(Z * Z), t2 = new Uint8Array(Z * Z), t3 = new Uint8Array(Z * Z), t4 = new Uint8Array(Z * Z), gm = new Uint8Array(Z * Z);
  const g = new Uint8Array(Z * Z);
  const post = [];
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#0c2a6a","b":"#1c4cb0","c":"#3c7ce0","d":"#7ab0ff","e":"#a8741a","f":"#d89c28","g":"#ffc83c","h":"#fff088","i":"#a8a8c0","j":"#d4d4e6","k":"#f4f4ff","l":"#ffffff","m":"#a82838","n":"#e04858","o":"#ff8890","p":"#5a2a1c","q":"#8a4a30","r":"#2a2a44","s":"#0c0c1c"});
  const N = 48;
  const SKIN = "12345";
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TONE = new Float32Array(128).fill(0.5);
  for (const k in rgb) {
    const p = rgb[k], lum = (0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]) / 255;
    const v = (lum - 0.1) / 0.82;
    TONE[k.charCodeAt(0)] = v < 0 ? 0 : v > 1 ? 1 : v;
  }
  TONE[75] = 0; TONE[87] = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = BX, TY = BY;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + BX; TY = (ty || 0) + BY;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(MX + (a + 0.5) * K) - 1), xb = Math.min(Z - 1, Math.ceil(MX + (e + 0.5) * K) + 1);
    const ya = Math.max(0, Math.floor(MY + (b + 0.5) * K) - 1), yb = Math.min(Z - 1, Math.ceil(MY + (f + 0.5) * K) + 1);
    for (let y = ya; y <= yb; y++) {
      const ddy = (y + 0.5 - MY) / K - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const ddx = (x + 0.5 - MX) / K - 0.5 - OX - TX;
        const lx = OX + ddx * CA + ddy * SA, ly = OY - ddx * SA + ddy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * Z + x;
        if (over && (!g[i] || over.indexOf(String.fromCharCode(g[i])) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c.charCodeAt(0);
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    const x0 = Math.round(MX + X * K), x1 = Math.round(MX + (X + 1) * K);
    const y0 = Math.round(MY + Y * K), y1 = Math.round(MY + (Y + 1) * K);
    const cc = c.charCodeAt(0);
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
      if (xx >= 0 && yy >= 0 && xx < Z && yy < Z) g[yy * Z + xx] = cc;
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function oell(cx, cy, rx, ry, ramp, ol, over) {
    if (ol) ell(cx, cy, rx + 1, ry + 1, ol, over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 筒状の陰影つき線分（手足・棒など）。ol があれば輪郭色で縁取る
  function tube(x0, y0, x1, y1, r0, r1, ramp, ol, over) {
    if (ol) seg(x0, y0, x1, y1, r0 + 1, r1 + 1, ol, over);
    const n = ramp.length, dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const px = x0 + t * dx, py = y0 + t * dy, r = (r0 + (r1 - r0) * t) || 1;
      const d = ((lx - px) * nx + (ly - py) * ny) / r;
      const k = Math.floor((0.5 + 0.42 * d) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 陰影つき多角形（左上から光が当たる）
  function cloth(p, ramp, ol, over) {
    if (ol) for (const o of [[-1, 0], [1, 0], [0, -1], [0, 1]]) poly(p.map(q => [q[0] + o[0], q[1] + o[1]]), ol, over);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const n = ramp.length;
    poly(p, (lx, ly) => {
      const u = (lx - a) / ((e - a) || 1), v = (ly - b) / ((f - b) || 1);
      const k = Math.floor((1.08 - 0.72 * u - 0.28 * v) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function glint(x, y, c) { post.push([x + BX, y + BY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  // 手・靴・顔
  function hand(x, y, r) { oell(x, y, r || 1.8, r || 1.8, "234", "1"); }
  function shoe(x, y, w, h, ramp, ol) { oell(x, y, w, h, ramp, ol || "K"); }
  const SK = "334445";
  function eyes(cx, cy, blink) {
    for (const ex of [cx, cx + 5]) {
      if (blink) { rect(ex, cy + 2, 3, 1, "6"); continue; }
      rect(ex, cy, 3, 4, "6");
      dot(ex, cy + 1, "W"); dot(ex + 1, cy + 2, "0"); dot(ex + 1, cy + 3, "0"); dot(ex + 2, cy + 3, "0");
    }
  }
  function mouth(cx, cy, kind) {
    if (kind === "open") { rect(cx + 3, cy, 3, 2, "8"); dot(cx + 4, cy + 1, "7"); }
    else if (kind === "flat") rect(cx + 3, cy, 3, 1, "8");
    else if (kind === "o") rect(cx + 3, cy, 2, 2, "8");
    else { dot(cx + 2, cy, "8"); dot(cx + 3, cy + 1, "8"); dot(cx + 4, cy + 1, "8"); dot(cx + 5, cy, "8"); }
  }
  function blush(cx, cy) { rect(cx - 1, cy, 2, 1, "7"); rect(cx + 6, cy, 2, 1, "7"); }
  // 頭（hx,hy は頭の中心）。o.hair が無ければ後ろ髪の玉は描かない
  function head(hx, hy, o) {
    o = o || {};
    if (o.hair) oell(hx - 1, hy - 1, 9.6, 9.2, o.hair, "K");
    oell(hx + 1, hy + 1.5, 8.8, 8.2, o.skin || SK, "1");
    const fx = o.front ? hx - 2 : hx;
    eyes(fx, hy + 1, o.blink);
    blush(fx, hy + 6);
    mouth(fx, hy + 7, o.mouth);
  }

  // 標準の脚と靴（d は手前の足の前後ずらし）
  function legs(pr, sr, d, h) {
    d = d || 0; h = h || 0;
    tube(31, 43, 30 - d, 59 - h, 3, 2.6, pr, "K");
    tube(38, 43, 39 + d, 59, 3, 2.6, pr, "K");
    shoe(29 - d, 61 - h, 4.2, 2.2, sr);
    shoe(41 + d, 61, 4.6, 2.2, sr);
  }
  // 腕（肩→肘→手）。o: ol 輪郭, hand 手の色, hol 手の輪郭, r 太さ, hr 手の大きさ
  function arm(sx, sy, ex, ey, hx, hy, ramp, o) {
    o = o || {};
    const r = o.r || 2.7;
    tube(sx, sy, ex, ey, r + 0.2, r, ramp, o.ol || "K");
    tube(ex, ey, hx, hy, r, r - 0.3, ramp, o.ol || "K");
    oell(hx, hy, o.hr || 1.9, o.hr || 1.9, o.hand || "234", o.hol || "1");
  }

  function dil(src, dst, r, horiz) {
    for (let y = 0; y < Z; y++) {
      for (let x = 0; x < Z; x++) {
        let v = 0;
        if (horiz) { const a = x - r < 0 ? 0 : x - r, b = x + r > Z - 1 ? Z - 1 : x + r; for (let k = a; k <= b; k++) if (src[y * Z + k]) { v = 1; break; } }
        else { const a = y - r < 0 ? 0 : y - r, b = y + r > Z - 1 ? Z - 1 : y + r; for (let k = a; k <= b; k++) if (src[k * Z + x]) { v = 1; break; } }
        dst[y * Z + x] = v;
      }
    }
  }
  function flush() {
    const NZ = Z * Z;
    for (let i = 0; i < NZ; i++) fm[i] = g[i] ? 1 : 0;
    const r = Math.max(1, Math.round(K));
    dil(fm, t1, r, true); dil(fm, t2, r, false);
    dil(fm, t3, r - 1, true); dil(t3, t4, r - 1, false);
    for (let y = 0; y < Z; y++) {
      const ro = (y & 7) * 8;
      for (let x = 0; x < Z; x++) {
        const i = y * Z + x, c = g[i];
        if (c) d32[i] = TONE[c] > THR[ro + (x & 7)] ? WHITE : BLACK;
        else d32[i] = (t1[i] | t2[i] | t4[i]) ? BLACK : 0;
      }
    }
    gm.fill(0);
    for (const q of post) {
      const x0 = Math.round(MX + q[0] * K), x1 = Math.round(MX + (q[0] + 1) * K);
      const y0 = Math.round(MY + q[1] * K), y1 = Math.round(MY + (q[1] + 1) * K);
      const lit = TONE[q[2].charCodeAt(0)] > 0.5 ? 1 : 2;
      for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
        if (xx >= 2 && yy >= 2 && xx < Z - 2 && yy < Z - 2) gm[yy * Z + xx] = lit;
      }
    }
    for (let i = 0; i < NZ; i++) {
      if (gm[i] !== 1) continue;
      const x = i % Z, y = (i / Z) | 0;
      for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) {
        const j = yy * Z + xx;
        if (!gm[j]) d32[j] = BLACK;
      }
    }
    for (let i = 0; i < NZ; i++) if (gm[i]) d32[i] = gm[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(0.5 + 0.5 * Math.sin(ph));
    const blink = f === 30 || f === 31;
    const tw = Math.sin(ph * 2) > 0.3;
    const cs = 0;
    legs("3445", "efgh");
    xf(0, 0, 0, 0, bob);
    // 白い腰布
    cloth([[27, 41], [41, 41], [44, 58], [24, 58]], "ijkl", "K");
    for (let k = 0; k < 6; k++) rect(27 + k * 3, 46, 1, 11, "i");
    rect(27, 40, 15, 3, "e"); rect(27, 40, 15, 1, "h"); oell(34, 41, 2.2, 2, "mno", "K");
    for (let x = 24; x <= 44; x++) dot(x, 58, x & 1 ? "g" : "f");
    // 胴
    cloth([[28, 25], [40, 25], [41, 41], [27, 41]], "3445", "1");
    rect(33, 34, 3, 1, "2");
    // 広襟
    for (let k = 0; k < 4; k++) {
      const cols = ["bcd", "efgh", "abc", "fgh"][k];
      cloth([[26 + k * 0.5, 26 + k * 1.6], [42 - k * 0.5, 26 + k * 1.6], [40 - k * 0.7, 30 + k * 1.8], [28 + k * 0.7, 30 + k * 1.8]], cols, "K");
    }
    oell(34, 33, 2, 2, "mno", "K");
    // 腕を胸の前で交差：王笏
    tube(29, 28, 27, 36, 2.4, 2.2, "3445", "1");
    tube(39, 28, 41, 36, 2.4, 2.2, "3445", "1");
    tube(27, 38, 43, 30, 0.9, 0.9, "efgh", "K");
    tube(41, 38, 25, 30, 0.9, 0.9, "efgh", "K");
    for (let k = 0; k < 4; k++) { dot(24 + k, 29 + Math.round(k * 0.3), "c"); dot(44 - k, 29 + Math.round(k * 0.3), "c"); }
    tube(25, 30, 21, 31, 1.6, 1.2, "fgh", "K");
    cloth([[42, 29], [47, 31], [46, 37], [42, 34]], "abc", "K");
    oell(28, 38, 1.9, 1.9, "234", "1"); oell(40, 38, 1.9, 1.9, "234", "1");
    // 頭
    const hx = 34, hy = 15;
    head(hx, hy, { hair: null, blink, mouth: "flat", front: true });
    rect(hx - 4, hy + 2, 2, 1, "s"); rect(hx - 3, hy + 3, 1, 1, "s");
    rect(hx + 6, hy + 2, 2, 1, "s");
    // 付け髭
    // ネメス（青と金の縞頭巾）
    const stripe = (lx, ly) => ((Math.floor(ly) >> 1) & 1) ? "c" : "g";
    poly([[hx - 12, hy - 6], [hx - 6, hy - 11], [hx + 8, hy - 11], [hx + 14, hy - 6], [hx + 12, hy + 3], [hx + 14, hy + 15], [hx + 8, hy + 16], [hx + 7, hy + 2], [hx + 6, hy - 4], [hx - 4, hy - 4], [hx - 7, hy + 2], [hx - 7, hy + 16], [hx - 13, hy + 15], [hx - 11, hy + 3]], stripe);
    for (const o of [[-1, 0], [1, 0], [0, -1], [0, 1]]) poly([[hx - 12 + o[0], hy - 6], [hx - 6, hy - 11 + o[1]]], "K");
    rect(hx - 6, hy - 6, 14, 2, "g"); rect(hx - 6, hy - 6, 14, 1, "h");
    // 額のコブラ
    oell(hx + 1, hy - 5, 1.4, 1.7, f % 12 < 6 ? "mno" : "nop", "K");
    for (let k = 0; k < 3; k++) if ((f + k * 5) % 16 < 3) dot(30 + k * 4, 28 + (k & 1) * 2, "l");
    if (tw) sparkle(hx + 1, hy - 14, 2, "h", "l");

  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pharaoh_mono;
},
function(){
const plaguedoctor_mono = (() => {
  const BX = 4, BY = 6;
  // 1bit 12fps 48コマ
  const Z = 156, K = 1.899, MX = -4, MY = 6;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = Z;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(Z, Z);
  const d32 = new Uint32Array(img.data.buffer);
  const fm = new Uint8Array(Z * Z), t1 = new Uint8Array(Z * Z), t2 = new Uint8Array(Z * Z), t3 = new Uint8Array(Z * Z), t4 = new Uint8Array(Z * Z), gm = new Uint8Array(Z * Z);
  const g = new Uint8Array(Z * Z);
  const post = [];
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#16161f","b":"#2a2a3e","c":"#44445e","d":"#68688a","e":"#b0b0bc","f":"#d8d8e0","g":"#f4f4f8","h":"#ffffff","i":"#7a5410","j":"#b88420","k":"#e8b830","l":"#fff080","m":"#a8481c","n":"#e07830","o":"#ffa848","p":"#ffe0a0","q":"#3a2418","r":"#5a3c28"});
  const N = 48;
  const SKIN = "12345";
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TONE = new Float32Array(128).fill(0.5);
  for (const k in rgb) {
    const p = rgb[k], lum = (0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]) / 255;
    const v = (lum - 0.1) / 0.82;
    TONE[k.charCodeAt(0)] = v < 0 ? 0 : v > 1 ? 1 : v;
  }
  TONE[75] = 0; TONE[87] = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = BX, TY = BY;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + BX; TY = (ty || 0) + BY;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(MX + (a + 0.5) * K) - 1), xb = Math.min(Z - 1, Math.ceil(MX + (e + 0.5) * K) + 1);
    const ya = Math.max(0, Math.floor(MY + (b + 0.5) * K) - 1), yb = Math.min(Z - 1, Math.ceil(MY + (f + 0.5) * K) + 1);
    for (let y = ya; y <= yb; y++) {
      const ddy = (y + 0.5 - MY) / K - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const ddx = (x + 0.5 - MX) / K - 0.5 - OX - TX;
        const lx = OX + ddx * CA + ddy * SA, ly = OY - ddx * SA + ddy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * Z + x;
        if (over && (!g[i] || over.indexOf(String.fromCharCode(g[i])) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c.charCodeAt(0);
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    const x0 = Math.round(MX + X * K), x1 = Math.round(MX + (X + 1) * K);
    const y0 = Math.round(MY + Y * K), y1 = Math.round(MY + (Y + 1) * K);
    const cc = c.charCodeAt(0);
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
      if (xx >= 0 && yy >= 0 && xx < Z && yy < Z) g[yy * Z + xx] = cc;
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function oell(cx, cy, rx, ry, ramp, ol, over) {
    if (ol) ell(cx, cy, rx + 1, ry + 1, ol, over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 筒状の陰影つき線分（手足・棒など）。ol があれば輪郭色で縁取る
  function tube(x0, y0, x1, y1, r0, r1, ramp, ol, over) {
    if (ol) seg(x0, y0, x1, y1, r0 + 1, r1 + 1, ol, over);
    const n = ramp.length, dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const px = x0 + t * dx, py = y0 + t * dy, r = (r0 + (r1 - r0) * t) || 1;
      const d = ((lx - px) * nx + (ly - py) * ny) / r;
      const k = Math.floor((0.5 + 0.42 * d) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 陰影つき多角形（左上から光が当たる）
  function cloth(p, ramp, ol, over) {
    if (ol) for (const o of [[-1, 0], [1, 0], [0, -1], [0, 1]]) poly(p.map(q => [q[0] + o[0], q[1] + o[1]]), ol, over);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const n = ramp.length;
    poly(p, (lx, ly) => {
      const u = (lx - a) / ((e - a) || 1), v = (ly - b) / ((f - b) || 1);
      const k = Math.floor((1.08 - 0.72 * u - 0.28 * v) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function glint(x, y, c) { post.push([x + BX, y + BY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  // 手・靴・顔
  function hand(x, y, r) { oell(x, y, r || 1.8, r || 1.8, "234", "1"); }
  function shoe(x, y, w, h, ramp, ol) { oell(x, y, w, h, ramp, ol || "K"); }
  const SK = "334445";
  function eyes(cx, cy, blink) {
    for (const ex of [cx, cx + 5]) {
      if (blink) { rect(ex, cy + 2, 3, 1, "6"); continue; }
      rect(ex, cy, 3, 4, "6");
      dot(ex, cy + 1, "W"); dot(ex + 1, cy + 2, "0"); dot(ex + 1, cy + 3, "0"); dot(ex + 2, cy + 3, "0");
    }
  }
  function mouth(cx, cy, kind) {
    if (kind === "open") { rect(cx + 3, cy, 3, 2, "8"); dot(cx + 4, cy + 1, "7"); }
    else if (kind === "flat") rect(cx + 3, cy, 3, 1, "8");
    else if (kind === "o") rect(cx + 3, cy, 2, 2, "8");
    else { dot(cx + 2, cy, "8"); dot(cx + 3, cy + 1, "8"); dot(cx + 4, cy + 1, "8"); dot(cx + 5, cy, "8"); }
  }
  function blush(cx, cy) { rect(cx - 1, cy, 2, 1, "7"); rect(cx + 6, cy, 2, 1, "7"); }
  // 頭（hx,hy は頭の中心）。o.hair が無ければ後ろ髪の玉は描かない
  function head(hx, hy, o) {
    o = o || {};
    if (o.hair) oell(hx - 1, hy - 1, 9.6, 9.2, o.hair, "K");
    oell(hx + 1, hy + 1.5, 8.8, 8.2, o.skin || SK, "1");
    const fx = o.front ? hx - 2 : hx;
    eyes(fx, hy + 1, o.blink);
    blush(fx, hy + 6);
    mouth(fx, hy + 7, o.mouth);
  }

  // 標準の脚と靴（d は手前の足の前後ずらし）
  function legs(pr, sr, d, h) {
    d = d || 0; h = h || 0;
    tube(31, 43, 30 - d, 59 - h, 3, 2.6, pr, "K");
    tube(38, 43, 39 + d, 59, 3, 2.6, pr, "K");
    shoe(29 - d, 61 - h, 4.2, 2.2, sr);
    shoe(41 + d, 61, 4.6, 2.2, sr);
  }
  // 腕（肩→肘→手）。o: ol 輪郭, hand 手の色, hol 手の輪郭, r 太さ, hr 手の大きさ
  function arm(sx, sy, ex, ey, hx, hy, ramp, o) {
    o = o || {};
    const r = o.r || 2.7;
    tube(sx, sy, ex, ey, r + 0.2, r, ramp, o.ol || "K");
    tube(ex, ey, hx, hy, r, r - 0.3, ramp, o.ol || "K");
    oell(hx, hy, o.hr || 1.9, o.hr || 1.9, o.hand || "234", o.hol || "1");
  }

  function dil(src, dst, r, horiz) {
    for (let y = 0; y < Z; y++) {
      for (let x = 0; x < Z; x++) {
        let v = 0;
        if (horiz) { const a = x - r < 0 ? 0 : x - r, b = x + r > Z - 1 ? Z - 1 : x + r; for (let k = a; k <= b; k++) if (src[y * Z + k]) { v = 1; break; } }
        else { const a = y - r < 0 ? 0 : y - r, b = y + r > Z - 1 ? Z - 1 : y + r; for (let k = a; k <= b; k++) if (src[k * Z + x]) { v = 1; break; } }
        dst[y * Z + x] = v;
      }
    }
  }
  function flush() {
    const NZ = Z * Z;
    for (let i = 0; i < NZ; i++) fm[i] = g[i] ? 1 : 0;
    const r = Math.max(1, Math.round(K));
    dil(fm, t1, r, true); dil(fm, t2, r, false);
    dil(fm, t3, r - 1, true); dil(t3, t4, r - 1, false);
    for (let y = 0; y < Z; y++) {
      const ro = (y & 7) * 8;
      for (let x = 0; x < Z; x++) {
        const i = y * Z + x, c = g[i];
        if (c) d32[i] = TONE[c] > THR[ro + (x & 7)] ? WHITE : BLACK;
        else d32[i] = (t1[i] | t2[i] | t4[i]) ? BLACK : 0;
      }
    }
    gm.fill(0);
    for (const q of post) {
      const x0 = Math.round(MX + q[0] * K), x1 = Math.round(MX + (q[0] + 1) * K);
      const y0 = Math.round(MY + q[1] * K), y1 = Math.round(MY + (q[1] + 1) * K);
      const lit = TONE[q[2].charCodeAt(0)] > 0.5 ? 1 : 2;
      for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
        if (xx >= 2 && yy >= 2 && xx < Z - 2 && yy < Z - 2) gm[yy * Z + xx] = lit;
      }
    }
    for (let i = 0; i < NZ; i++) {
      if (gm[i] !== 1) continue;
      const x = i % Z, y = (i / Z) | 0;
      for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) {
        const j = yy * Z + xx;
        if (!gm[j]) d32[j] = BLACK;
      }
    }
    for (let i = 0; i < NZ; i++) if (gm[i]) d32[i] = gm[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(0.5 + 0.5 * Math.sin(ph));
    const blink = f === 30 || f === 31;
    const tap = Math.max(0, Math.sin(ph * 2));
    const lift = Math.round(tap * 3);
    const hem = Math.round(Math.sin(ph) * 1.2);
    legs("abcc", "abcd");
    xf(0, 0, 0, 0, bob);
    // 長い黒コート
    cloth([[27, 25], [41, 25], [45, 56], [23, 56]], "abcd", "K");
    for (let k = 0; k < 5; k++) rect(25 + k * 4 + (k > 2 ? hem : 0), 40, 1, 15, "b");
    rect(33, 27, 2, 28, "a");
    for (const y of [30, 36, 42, 48]) dot(32, y, "k");
    rect(27, 38, 16, 2, "q"); dot(35, 38, "l");
    // マント（肩）
    cloth([[25, 25], [43, 25], [45, 33], [23, 33]], "bcd", "K");
    // 奥の腕
    arm(29, 28, 27, 36, 28, 43, "bcd", { hand: "abc", hol: "K" });
    // 杖を持つ手前の腕
    arm(40, 28, 45, 35, 47, 41 - lift, "bcd", { hand: "bcd", hol: "K" });
    tube(47, 41 - lift, 47, 63 - 1 - lift, 0.9, 0.9, "ijk", "K");
    oell(47, 38 - lift, 1.9, 1.9, "jkl", "K");
    if (tap < 0.02) { glint(44, 61, "h"); glint(50, 61, "h"); }
    // 頭
    const hx = 34, hy = 15;
    oell(hx, hy, 8.4, 8.2, "abcd", "K");
    // 白いくちばしマスク
    cloth([[hx + 1, hy - 4], [hx + 9, hy - 3], [hx + 23, hy + 8], [hx + 9, hy + 11], [hx + 1, hy + 9]], "efgh", "K");
    cloth([[hx + 9, hy + 2], [hx + 23, hy + 8], [hx + 9, hy + 11]], "efg", "K");
    rect(hx + 3, hy + 4, 12, 1, "e"); rect(hx + 4, hy + 8, 6, 1, "e");
    rect(hx - 2, hy - 1, 5, 1, "q");
    // ガラスの目
    oell(hx + 4, hy + 1, 3.4, 3.4, "jkl", "K");
    oell(hx + 4, hy + 1, 2.4, 2.4, "mnop", "j");
    dot(hx + 3, hy, "h"); dot(hx + 5, hy + 2, "p");
    if (blink) rect(hx + 2, hy, 5, 3, "a");
    // 帽子
    oell(hx + 1, hy - 7, 14, 3.4, "abcd", "K");
    oell(hx, hy - 11, 7, 5, "abcd", "K");
    rect(hx - 7, hy - 9, 14, 2, "q");
    rect(hx - 6, hy - 14, 3, 1, "d");

  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return plaguedoctor_mono;
},
function(){
const gondolier_mono = (() => {
  const BX = 4, BY = 6;
  // 1bit 12fps 48コマ
  const Z = 156, K = 2.02, MX = -11, MY = -1;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = Z;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(Z, Z);
  const d32 = new Uint32Array(img.data.buffer);
  const fm = new Uint8Array(Z * Z), t1 = new Uint8Array(Z * Z), t2 = new Uint8Array(Z * Z), t3 = new Uint8Array(Z * Z), t4 = new Uint8Array(Z * Z), gm = new Uint8Array(Z * Z);
  const g = new Uint8Array(Z * Z);
  const post = [];
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#a8841c","b":"#d8b038","c":"#f0d060","d":"#fff0a0","e":"#8a1020","f":"#c82030","g":"#f04858","h":"#ff8890","i":"#b4b8d0","j":"#d8dcec","k":"#ffffff","l":"#141c40","m":"#243068","n":"#3a4c96","o":"#5870c4","p":"#5a3418","q":"#8a5628","r":"#b88040","s":"#e0b068","t":"#2a2020","u":"#4a3a30","v":"#6a5444","y":"#e8e0d0"});
  const N = 48;
  const SKIN = "12345";
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TONE = new Float32Array(128).fill(0.5);
  for (const k in rgb) {
    const p = rgb[k], lum = (0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]) / 255;
    const v = (lum - 0.1) / 0.82;
    TONE[k.charCodeAt(0)] = v < 0 ? 0 : v > 1 ? 1 : v;
  }
  TONE[75] = 0; TONE[87] = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = BX, TY = BY;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + BX; TY = (ty || 0) + BY;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(MX + (a + 0.5) * K) - 1), xb = Math.min(Z - 1, Math.ceil(MX + (e + 0.5) * K) + 1);
    const ya = Math.max(0, Math.floor(MY + (b + 0.5) * K) - 1), yb = Math.min(Z - 1, Math.ceil(MY + (f + 0.5) * K) + 1);
    for (let y = ya; y <= yb; y++) {
      const ddy = (y + 0.5 - MY) / K - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const ddx = (x + 0.5 - MX) / K - 0.5 - OX - TX;
        const lx = OX + ddx * CA + ddy * SA, ly = OY - ddx * SA + ddy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * Z + x;
        if (over && (!g[i] || over.indexOf(String.fromCharCode(g[i])) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c.charCodeAt(0);
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    const x0 = Math.round(MX + X * K), x1 = Math.round(MX + (X + 1) * K);
    const y0 = Math.round(MY + Y * K), y1 = Math.round(MY + (Y + 1) * K);
    const cc = c.charCodeAt(0);
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
      if (xx >= 0 && yy >= 0 && xx < Z && yy < Z) g[yy * Z + xx] = cc;
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function oell(cx, cy, rx, ry, ramp, ol, over) {
    if (ol) ell(cx, cy, rx + 1, ry + 1, ol, over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 筒状の陰影つき線分（手足・棒など）。ol があれば輪郭色で縁取る
  function tube(x0, y0, x1, y1, r0, r1, ramp, ol, over) {
    if (ol) seg(x0, y0, x1, y1, r0 + 1, r1 + 1, ol, over);
    const n = ramp.length, dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const px = x0 + t * dx, py = y0 + t * dy, r = (r0 + (r1 - r0) * t) || 1;
      const d = ((lx - px) * nx + (ly - py) * ny) / r;
      const k = Math.floor((0.5 + 0.42 * d) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 陰影つき多角形（左上から光が当たる）
  function cloth(p, ramp, ol, over) {
    if (ol) for (const o of [[-1, 0], [1, 0], [0, -1], [0, 1]]) poly(p.map(q => [q[0] + o[0], q[1] + o[1]]), ol, over);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const n = ramp.length;
    poly(p, (lx, ly) => {
      const u = (lx - a) / ((e - a) || 1), v = (ly - b) / ((f - b) || 1);
      const k = Math.floor((1.08 - 0.72 * u - 0.28 * v) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function glint(x, y, c) { post.push([x + BX, y + BY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  // 手・靴・顔
  function hand(x, y, r) { oell(x, y, r || 1.8, r || 1.8, "234", "1"); }
  function shoe(x, y, w, h, ramp, ol) { oell(x, y, w, h, ramp, ol || "K"); }
  const SK = "334445";
  function eyes(cx, cy, blink) {
    for (const ex of [cx, cx + 5]) {
      if (blink) { rect(ex, cy + 2, 3, 1, "6"); continue; }
      rect(ex, cy, 3, 4, "6");
      dot(ex, cy + 1, "W"); dot(ex + 1, cy + 2, "0"); dot(ex + 1, cy + 3, "0"); dot(ex + 2, cy + 3, "0");
    }
  }
  function mouth(cx, cy, kind) {
    if (kind === "open") { rect(cx + 3, cy, 3, 2, "8"); dot(cx + 4, cy + 1, "7"); }
    else if (kind === "flat") rect(cx + 3, cy, 3, 1, "8");
    else if (kind === "o") rect(cx + 3, cy, 2, 2, "8");
    else { dot(cx + 2, cy, "8"); dot(cx + 3, cy + 1, "8"); dot(cx + 4, cy + 1, "8"); dot(cx + 5, cy, "8"); }
  }
  function blush(cx, cy) { rect(cx - 1, cy, 2, 1, "7"); rect(cx + 6, cy, 2, 1, "7"); }
  // 頭（hx,hy は頭の中心）。o.hair が無ければ後ろ髪の玉は描かない
  function head(hx, hy, o) {
    o = o || {};
    if (o.hair) oell(hx - 1, hy - 1, 9.6, 9.2, o.hair, "K");
    oell(hx + 1, hy + 1.5, 8.8, 8.2, o.skin || SK, "1");
    const fx = o.front ? hx - 2 : hx;
    eyes(fx, hy + 1, o.blink);
    blush(fx, hy + 6);
    mouth(fx, hy + 7, o.mouth);
  }

  // 標準の脚と靴（d は手前の足の前後ずらし）
  function legs(pr, sr, d, h) {
    d = d || 0; h = h || 0;
    tube(31, 43, 30 - d, 59 - h, 3, 2.6, pr, "K");
    tube(38, 43, 39 + d, 59, 3, 2.6, pr, "K");
    shoe(29 - d, 61 - h, 4.2, 2.2, sr);
    shoe(41 + d, 61, 4.6, 2.2, sr);
  }
  // 腕（肩→肘→手）。o: ol 輪郭, hand 手の色, hol 手の輪郭, r 太さ, hr 手の大きさ
  function arm(sx, sy, ex, ey, hx, hy, ramp, o) {
    o = o || {};
    const r = o.r || 2.7;
    tube(sx, sy, ex, ey, r + 0.2, r, ramp, o.ol || "K");
    tube(ex, ey, hx, hy, r, r - 0.3, ramp, o.ol || "K");
    oell(hx, hy, o.hr || 1.9, o.hr || 1.9, o.hand || "234", o.hol || "1");
  }

  function dil(src, dst, r, horiz) {
    for (let y = 0; y < Z; y++) {
      for (let x = 0; x < Z; x++) {
        let v = 0;
        if (horiz) { const a = x - r < 0 ? 0 : x - r, b = x + r > Z - 1 ? Z - 1 : x + r; for (let k = a; k <= b; k++) if (src[y * Z + k]) { v = 1; break; } }
        else { const a = y - r < 0 ? 0 : y - r, b = y + r > Z - 1 ? Z - 1 : y + r; for (let k = a; k <= b; k++) if (src[k * Z + x]) { v = 1; break; } }
        dst[y * Z + x] = v;
      }
    }
  }
  function flush() {
    const NZ = Z * Z;
    for (let i = 0; i < NZ; i++) fm[i] = g[i] ? 1 : 0;
    const r = Math.max(1, Math.round(K));
    dil(fm, t1, r, true); dil(fm, t2, r, false);
    dil(fm, t3, r - 1, true); dil(t3, t4, r - 1, false);
    for (let y = 0; y < Z; y++) {
      const ro = (y & 7) * 8;
      for (let x = 0; x < Z; x++) {
        const i = y * Z + x, c = g[i];
        if (c) d32[i] = TONE[c] > THR[ro + (x & 7)] ? WHITE : BLACK;
        else d32[i] = (t1[i] | t2[i] | t4[i]) ? BLACK : 0;
      }
    }
    gm.fill(0);
    for (const q of post) {
      const x0 = Math.round(MX + q[0] * K), x1 = Math.round(MX + (q[0] + 1) * K);
      const y0 = Math.round(MY + q[1] * K), y1 = Math.round(MY + (q[1] + 1) * K);
      const lit = TONE[q[2].charCodeAt(0)] > 0.5 ? 1 : 2;
      for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
        if (xx >= 2 && yy >= 2 && xx < Z - 2 && yy < Z - 2) gm[yy * Z + xx] = lit;
      }
    }
    for (let i = 0; i < NZ; i++) {
      if (gm[i] !== 1) continue;
      const x = i % Z, y = (i / Z) | 0;
      for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) {
        const j = yy * Z + xx;
        if (!gm[j]) d32[j] = BLACK;
      }
    }
    for (let i = 0; i < NZ; i++) if (gm[i]) d32[i] = gm[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(0.5 + 0.5 * Math.sin(ph));
    const blink = f === 30 || f === 31;
    const row = Math.sin(ph);
    const ang = 0.26 * row;
    legs("lmno", "tuvv");
    xf(0, 0, 0, 0, bob);
    arm(29, 28, 28, 36, 33, 41, "fgh");
    // 横縞のシャツ
    cloth([[27, 25], [41, 25], [42, 44], [27, 44]], "efgh", "K");
    poly([[27, 25], [41, 25], [42, 44], [27, 44]], (lx, ly) => (Math.floor(ly) % 4 < 2 ? "k" : null), "efgh");
    poly([[27, 25], [41, 25], [42, 44], [27, 44]], (lx, ly) => (Math.floor(ly) % 4 < 2 && lx > 36 ? "i" : null), "k");
    rect(27, 41, 15, 3, "m"); rect(34, 41, 3, 3, "c");
    // 赤いスカーフ
    cloth([[31, 24], [38, 24], [37, 28], [32, 28]], "efgh", "K");
    cloth([[36, 27], [40, 29], [38, 33], [35, 30]], "efgh", "K");
    // 櫂（ゆったり前後）
    xf(ang, 42, 36, 0, bob);
    tube(52, 10, 31, 59, 1.5, 1.5, "pqr", "K");
    cloth([[26, 52], [35, 55], [33, 62], [24, 59]], "qrs", "K");
    rect(27, 54, 8, 1, "f"); rect(26, 57, 7, 1, "k");
    oell(52, 9, 2, 2, "qrs", "K");
    xf(0, 0, 0, 0, bob);
    // 手前の腕で櫂を握る
    arm(39, 28, 46, 31, 47, 27 + Math.round(row * 1.5), "fgh");
    hand(46, 30, 1.9);
    arm(36, 29, 41, 40, 38, 42, "fgh");
    // 頭
    const hx = 34, hy = 16;
    head(hx, hy, { hair: "tuv", blink, mouth: "open" });
    cloth([[hx - 9, hy - 1], [hx - 5, hy - 7], [hx + 8, hy - 7], [hx + 10, hy - 3], [hx + 5, hy - 4], [hx - 4, hy - 3]], "tuv", "K");
    // 麦わら帽子と赤リボン
    oell(hx + 1, hy - 6.5, 13.4, 3.2, "abcd", "K");
    oell(hx, hy - 9.5, 7.2, 4, "abcd", "K");
    rect(hx - 7, hy - 8, 15, 2, "f"); rect(hx - 7, hy - 8, 15, 1, "h");
    seg(hx - 7, hy - 7, hx - 12, hy - 4 + Math.round(row), 1, 0.5, "g", null);

  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gondolier_mono;
},
function(){
const towncrier_mono = (() => {
  const BX = 4, BY = 6;
  // 1bit 12fps 48コマ
  const Z = 156, K = 2.004, MX = -13, MY = 0;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = Z;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(Z, Z);
  const d32 = new Uint32Array(img.data.buffer);
  const fm = new Uint8Array(Z * Z), t1 = new Uint8Array(Z * Z), t2 = new Uint8Array(Z * Z), t3 = new Uint8Array(Z * Z), t4 = new Uint8Array(Z * Z), gm = new Uint8Array(Z * Z);
  const g = new Uint8Array(Z * Z);
  const post = [];
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#6a0c18","b":"#a01a28","c":"#d03040","d":"#ff6a70","e":"#a8741a","f":"#d8a02c","g":"#ffd04c","h":"#fff090","i":"#a0a4bc","j":"#c8ccdc","k":"#e8ecf6","l":"#ffffff","m":"#b8984c","n":"#d8c070","o":"#f0e0a0","p":"#fff8d0","q":"#0c0c14","r":"#1c1c28","s":"#303042","t":"#4a4a60","u":"#3a2418","v":"#e8e0d0","w":"#7a5a3a"});
  const N = 48;
  const SKIN = "12345";
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TONE = new Float32Array(128).fill(0.5);
  for (const k in rgb) {
    const p = rgb[k], lum = (0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]) / 255;
    const v = (lum - 0.1) / 0.82;
    TONE[k.charCodeAt(0)] = v < 0 ? 0 : v > 1 ? 1 : v;
  }
  TONE[75] = 0; TONE[87] = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = BX, TY = BY;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + BX; TY = (ty || 0) + BY;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(MX + (a + 0.5) * K) - 1), xb = Math.min(Z - 1, Math.ceil(MX + (e + 0.5) * K) + 1);
    const ya = Math.max(0, Math.floor(MY + (b + 0.5) * K) - 1), yb = Math.min(Z - 1, Math.ceil(MY + (f + 0.5) * K) + 1);
    for (let y = ya; y <= yb; y++) {
      const ddy = (y + 0.5 - MY) / K - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const ddx = (x + 0.5 - MX) / K - 0.5 - OX - TX;
        const lx = OX + ddx * CA + ddy * SA, ly = OY - ddx * SA + ddy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * Z + x;
        if (over && (!g[i] || over.indexOf(String.fromCharCode(g[i])) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c.charCodeAt(0);
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    const x0 = Math.round(MX + X * K), x1 = Math.round(MX + (X + 1) * K);
    const y0 = Math.round(MY + Y * K), y1 = Math.round(MY + (Y + 1) * K);
    const cc = c.charCodeAt(0);
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
      if (xx >= 0 && yy >= 0 && xx < Z && yy < Z) g[yy * Z + xx] = cc;
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function oell(cx, cy, rx, ry, ramp, ol, over) {
    if (ol) ell(cx, cy, rx + 1, ry + 1, ol, over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 筒状の陰影つき線分（手足・棒など）。ol があれば輪郭色で縁取る
  function tube(x0, y0, x1, y1, r0, r1, ramp, ol, over) {
    if (ol) seg(x0, y0, x1, y1, r0 + 1, r1 + 1, ol, over);
    const n = ramp.length, dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const px = x0 + t * dx, py = y0 + t * dy, r = (r0 + (r1 - r0) * t) || 1;
      const d = ((lx - px) * nx + (ly - py) * ny) / r;
      const k = Math.floor((0.5 + 0.42 * d) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 陰影つき多角形（左上から光が当たる）
  function cloth(p, ramp, ol, over) {
    if (ol) for (const o of [[-1, 0], [1, 0], [0, -1], [0, 1]]) poly(p.map(q => [q[0] + o[0], q[1] + o[1]]), ol, over);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const n = ramp.length;
    poly(p, (lx, ly) => {
      const u = (lx - a) / ((e - a) || 1), v = (ly - b) / ((f - b) || 1);
      const k = Math.floor((1.08 - 0.72 * u - 0.28 * v) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function glint(x, y, c) { post.push([x + BX, y + BY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  // 手・靴・顔
  function hand(x, y, r) { oell(x, y, r || 1.8, r || 1.8, "234", "1"); }
  function shoe(x, y, w, h, ramp, ol) { oell(x, y, w, h, ramp, ol || "K"); }
  const SK = "334445";
  function eyes(cx, cy, blink) {
    for (const ex of [cx, cx + 5]) {
      if (blink) { rect(ex, cy + 2, 3, 1, "6"); continue; }
      rect(ex, cy, 3, 4, "6");
      dot(ex, cy + 1, "W"); dot(ex + 1, cy + 2, "0"); dot(ex + 1, cy + 3, "0"); dot(ex + 2, cy + 3, "0");
    }
  }
  function mouth(cx, cy, kind) {
    if (kind === "open") { rect(cx + 3, cy, 3, 2, "8"); dot(cx + 4, cy + 1, "7"); }
    else if (kind === "flat") rect(cx + 3, cy, 3, 1, "8");
    else if (kind === "o") rect(cx + 3, cy, 2, 2, "8");
    else { dot(cx + 2, cy, "8"); dot(cx + 3, cy + 1, "8"); dot(cx + 4, cy + 1, "8"); dot(cx + 5, cy, "8"); }
  }
  function blush(cx, cy) { rect(cx - 1, cy, 2, 1, "7"); rect(cx + 6, cy, 2, 1, "7"); }
  // 頭（hx,hy は頭の中心）。o.hair が無ければ後ろ髪の玉は描かない
  function head(hx, hy, o) {
    o = o || {};
    if (o.hair) oell(hx - 1, hy - 1, 9.6, 9.2, o.hair, "K");
    oell(hx + 1, hy + 1.5, 8.8, 8.2, o.skin || SK, "1");
    const fx = o.front ? hx - 2 : hx;
    eyes(fx, hy + 1, o.blink);
    blush(fx, hy + 6);
    mouth(fx, hy + 7, o.mouth);
  }

  // 標準の脚と靴（d は手前の足の前後ずらし）
  function legs(pr, sr, d, h) {
    d = d || 0; h = h || 0;
    tube(31, 43, 30 - d, 59 - h, 3, 2.6, pr, "K");
    tube(38, 43, 39 + d, 59, 3, 2.6, pr, "K");
    shoe(29 - d, 61 - h, 4.2, 2.2, sr);
    shoe(41 + d, 61, 4.6, 2.2, sr);
  }
  // 腕（肩→肘→手）。o: ol 輪郭, hand 手の色, hol 手の輪郭, r 太さ, hr 手の大きさ
  function arm(sx, sy, ex, ey, hx, hy, ramp, o) {
    o = o || {};
    const r = o.r || 2.7;
    tube(sx, sy, ex, ey, r + 0.2, r, ramp, o.ol || "K");
    tube(ex, ey, hx, hy, r, r - 0.3, ramp, o.ol || "K");
    oell(hx, hy, o.hr || 1.9, o.hr || 1.9, o.hand || "234", o.hol || "1");
  }

  function dil(src, dst, r, horiz) {
    for (let y = 0; y < Z; y++) {
      for (let x = 0; x < Z; x++) {
        let v = 0;
        if (horiz) { const a = x - r < 0 ? 0 : x - r, b = x + r > Z - 1 ? Z - 1 : x + r; for (let k = a; k <= b; k++) if (src[y * Z + k]) { v = 1; break; } }
        else { const a = y - r < 0 ? 0 : y - r, b = y + r > Z - 1 ? Z - 1 : y + r; for (let k = a; k <= b; k++) if (src[k * Z + x]) { v = 1; break; } }
        dst[y * Z + x] = v;
      }
    }
  }
  function flush() {
    const NZ = Z * Z;
    for (let i = 0; i < NZ; i++) fm[i] = g[i] ? 1 : 0;
    const r = Math.max(1, Math.round(K));
    dil(fm, t1, r, true); dil(fm, t2, r, false);
    dil(fm, t3, r - 1, true); dil(t3, t4, r - 1, false);
    for (let y = 0; y < Z; y++) {
      const ro = (y & 7) * 8;
      for (let x = 0; x < Z; x++) {
        const i = y * Z + x, c = g[i];
        if (c) d32[i] = TONE[c] > THR[ro + (x & 7)] ? WHITE : BLACK;
        else d32[i] = (t1[i] | t2[i] | t4[i]) ? BLACK : 0;
      }
    }
    gm.fill(0);
    for (const q of post) {
      const x0 = Math.round(MX + q[0] * K), x1 = Math.round(MX + (q[0] + 1) * K);
      const y0 = Math.round(MY + q[1] * K), y1 = Math.round(MY + (q[1] + 1) * K);
      const lit = TONE[q[2].charCodeAt(0)] > 0.5 ? 1 : 2;
      for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
        if (xx >= 2 && yy >= 2 && xx < Z - 2 && yy < Z - 2) gm[yy * Z + xx] = lit;
      }
    }
    for (let i = 0; i < NZ; i++) {
      if (gm[i] !== 1) continue;
      const x = i % Z, y = (i / Z) | 0;
      for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) {
        const j = yy * Z + xx;
        if (!gm[j]) d32[j] = BLACK;
      }
    }
    for (let i = 0; i < NZ; i++) if (gm[i]) d32[i] = gm[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(0.5 + 0.5 * Math.sin(ph));
    const blink = f === 30 || f === 31;
    const ring = Math.sin(ph * 4);
    const ang = 0.55 * ring;
    const flut = Math.round(Math.sin(ph * 2));
    legs("qrst", "qrst");
    xf(0, 0, 0, 0, bob);
    // ロングコート
    cloth([[27, 25], [41, 25], [45, 55], [23, 55]], "abcd", "K");
    rect(33, 27, 2, 28, "a");
    for (const y of [30, 35, 40, 45, 50]) { dot(31, y, "g"); dot(37, y, "g"); }
    rect(24, 53, 20, 2, "g"); rect(24, 53, 20, 1, "h");
    rect(27, 38, 15, 2, "r"); rect(33, 38, 3, 2, "g");
    // 白いクラバット
    cloth([[31, 25], [38, 25], [37, 32], [32, 32]], "ijkl", "K");
    // 奥の腕と巻物
    arm(30, 28, 31, 36, 39, 39, "abcd");
    cloth([[37, 36 + flut], [51, 36 + flut], [51, 52], [37, 52 - flut]], "mnop", "K");
    for (let k = 0; k < 4; k++) rect(39, 40 + k * 3, 10 - (k & 1) * 3, 1, "w");
    rect(37, 34, 15, 3, "n"); rect(37, 34, 15, 1, "p");
    hand(38, 38, 1.9);
    // 手前の腕と真鍮の手鐘
    arm(39, 28, 46, 25, 48, 21, "abcd");
    xf(ang, 48, 21, 0, bob);
    tube(48, 21, 48, 14, 1, 1, "efg", "K");
    cloth([[43, 13], [53, 13], [56, 6], [40, 6]], "efgh", "K");
    cloth([[43, 7], [53, 7], [51, 2], [45, 2]], "efgh", "K");
    rect(44, 3, 2, 8, "h");
    oell(48, 14, 1.4, 1.4, "gh", "K");
    xf(0, 0, 0, 0, bob);
    hand(48, 21, 1.9);
    if (Math.abs(ring) > 0.9) { glint(58, 8, "h"); glint(59, 5, "h"); glint(37, 8, "h"); glint(36, 5, "h"); }
    // 頭
    const hx = 34, hy = 17;
    oell(hx - 8, hy, 3.4, 3.4, "ijkl", "K"); oell(hx - 8, hy + 5, 3, 3, "ijkl", "K");
    head(hx, hy, { hair: "ijkl", blink, mouth: "open" });
    cloth([[hx - 9, hy - 1], [hx - 5, hy - 7], [hx + 8, hy - 7], [hx + 10, hy - 3], [hx + 5, hy - 4], [hx - 4, hy - 3]], "ijkl", "K");
    // 三角帽
    cloth([[hx - 14, hy - 5], [hx - 1, hy - 14], [hx + 14, hy - 5], [hx + 6, hy - 8], [hx - 6, hy - 8]], "qrst", "K");
    for (let k = 0; k < 24; k++) dot(hx - 13 + k + (k > 21 ? -1 : 0), hy - 5 - Math.round(Math.min(k, 26 - k) * 0.4), "g");
    oell(hx - 1, hy - 10, 1.6, 1.6, "gh", "K");
    rect(hx - 1, hy - 2, 3, 1, "i"); rect(hx + 5, hy - 2, 3, 1, "i");

  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return towncrier_mono;
},
function(){
const spartan_mono = (() => {
  const BX = 4, BY = 6;
  // 1bit 12fps 48コマ
  const Z = 156, K = 1.941, MX = -5, MY = 5;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = Z;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(Z, Z);
  const d32 = new Uint32Array(img.data.buffer);
  const fm = new Uint8Array(Z * Z), t1 = new Uint8Array(Z * Z), t2 = new Uint8Array(Z * Z), t3 = new Uint8Array(Z * Z), t4 = new Uint8Array(Z * Z), gm = new Uint8Array(Z * Z);
  const g = new Uint8Array(Z * Z);
  const post = [];
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#6a4410","b":"#a8741c","c":"#e0a830","d":"#ffd868","e":"#6a0810","f":"#a8101c","g":"#d82434","h":"#ff5a62","i":"#8a90a8","j":"#c4ccdf","k":"#f8fcff","m":"#4a3018","n":"#6a4a28","o":"#9a7040","p":"#c8a068","q":"#2a1c14","r":"#4a3424"});
  const N = 48;
  const SKIN = "12345";
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TONE = new Float32Array(128).fill(0.5);
  for (const k in rgb) {
    const p = rgb[k], lum = (0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]) / 255;
    const v = (lum - 0.1) / 0.82;
    TONE[k.charCodeAt(0)] = v < 0 ? 0 : v > 1 ? 1 : v;
  }
  TONE[75] = 0; TONE[87] = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = BX, TY = BY;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + BX; TY = (ty || 0) + BY;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(MX + (a + 0.5) * K) - 1), xb = Math.min(Z - 1, Math.ceil(MX + (e + 0.5) * K) + 1);
    const ya = Math.max(0, Math.floor(MY + (b + 0.5) * K) - 1), yb = Math.min(Z - 1, Math.ceil(MY + (f + 0.5) * K) + 1);
    for (let y = ya; y <= yb; y++) {
      const ddy = (y + 0.5 - MY) / K - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const ddx = (x + 0.5 - MX) / K - 0.5 - OX - TX;
        const lx = OX + ddx * CA + ddy * SA, ly = OY - ddx * SA + ddy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * Z + x;
        if (over && (!g[i] || over.indexOf(String.fromCharCode(g[i])) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c.charCodeAt(0);
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    const x0 = Math.round(MX + X * K), x1 = Math.round(MX + (X + 1) * K);
    const y0 = Math.round(MY + Y * K), y1 = Math.round(MY + (Y + 1) * K);
    const cc = c.charCodeAt(0);
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
      if (xx >= 0 && yy >= 0 && xx < Z && yy < Z) g[yy * Z + xx] = cc;
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function oell(cx, cy, rx, ry, ramp, ol, over) {
    if (ol) ell(cx, cy, rx + 1, ry + 1, ol, over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 筒状の陰影つき線分（手足・棒など）。ol があれば輪郭色で縁取る
  function tube(x0, y0, x1, y1, r0, r1, ramp, ol, over) {
    if (ol) seg(x0, y0, x1, y1, r0 + 1, r1 + 1, ol, over);
    const n = ramp.length, dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const px = x0 + t * dx, py = y0 + t * dy, r = (r0 + (r1 - r0) * t) || 1;
      const d = ((lx - px) * nx + (ly - py) * ny) / r;
      const k = Math.floor((0.5 + 0.42 * d) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 陰影つき多角形（左上から光が当たる）
  function cloth(p, ramp, ol, over) {
    if (ol) for (const o of [[-1, 0], [1, 0], [0, -1], [0, 1]]) poly(p.map(q => [q[0] + o[0], q[1] + o[1]]), ol, over);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const n = ramp.length;
    poly(p, (lx, ly) => {
      const u = (lx - a) / ((e - a) || 1), v = (ly - b) / ((f - b) || 1);
      const k = Math.floor((1.08 - 0.72 * u - 0.28 * v) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function glint(x, y, c) { post.push([x + BX, y + BY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  // 手・靴・顔
  function hand(x, y, r) { oell(x, y, r || 1.8, r || 1.8, "234", "1"); }
  function shoe(x, y, w, h, ramp, ol) { oell(x, y, w, h, ramp, ol || "K"); }
  const SK = "334445";
  function eyes(cx, cy, blink) {
    for (const ex of [cx, cx + 5]) {
      if (blink) { rect(ex, cy + 2, 3, 1, "6"); continue; }
      rect(ex, cy, 3, 4, "6");
      dot(ex, cy + 1, "W"); dot(ex + 1, cy + 2, "0"); dot(ex + 1, cy + 3, "0"); dot(ex + 2, cy + 3, "0");
    }
  }
  function mouth(cx, cy, kind) {
    if (kind === "open") { rect(cx + 3, cy, 3, 2, "8"); dot(cx + 4, cy + 1, "7"); }
    else if (kind === "flat") rect(cx + 3, cy, 3, 1, "8");
    else if (kind === "o") rect(cx + 3, cy, 2, 2, "8");
    else { dot(cx + 2, cy, "8"); dot(cx + 3, cy + 1, "8"); dot(cx + 4, cy + 1, "8"); dot(cx + 5, cy, "8"); }
  }
  function blush(cx, cy) { rect(cx - 1, cy, 2, 1, "7"); rect(cx + 6, cy, 2, 1, "7"); }
  // 頭（hx,hy は頭の中心）。o.hair が無ければ後ろ髪の玉は描かない
  function head(hx, hy, o) {
    o = o || {};
    if (o.hair) oell(hx - 1, hy - 1, 9.6, 9.2, o.hair, "K");
    oell(hx + 1, hy + 1.5, 8.8, 8.2, o.skin || SK, "1");
    const fx = o.front ? hx - 2 : hx;
    eyes(fx, hy + 1, o.blink);
    blush(fx, hy + 6);
    mouth(fx, hy + 7, o.mouth);
  }

  // 標準の脚と靴（d は手前の足の前後ずらし）
  function legs(pr, sr, d, h) {
    d = d || 0; h = h || 0;
    tube(31, 43, 30 - d, 59 - h, 3, 2.6, pr, "K");
    tube(38, 43, 39 + d, 59, 3, 2.6, pr, "K");
    shoe(29 - d, 61 - h, 4.2, 2.2, sr);
    shoe(41 + d, 61, 4.6, 2.2, sr);
  }
  // 腕（肩→肘→手）。o: ol 輪郭, hand 手の色, hol 手の輪郭, r 太さ, hr 手の大きさ
  function arm(sx, sy, ex, ey, hx, hy, ramp, o) {
    o = o || {};
    const r = o.r || 2.7;
    tube(sx, sy, ex, ey, r + 0.2, r, ramp, o.ol || "K");
    tube(ex, ey, hx, hy, r, r - 0.3, ramp, o.ol || "K");
    oell(hx, hy, o.hr || 1.9, o.hr || 1.9, o.hand || "234", o.hol || "1");
  }

  function dil(src, dst, r, horiz) {
    for (let y = 0; y < Z; y++) {
      for (let x = 0; x < Z; x++) {
        let v = 0;
        if (horiz) { const a = x - r < 0 ? 0 : x - r, b = x + r > Z - 1 ? Z - 1 : x + r; for (let k = a; k <= b; k++) if (src[y * Z + k]) { v = 1; break; } }
        else { const a = y - r < 0 ? 0 : y - r, b = y + r > Z - 1 ? Z - 1 : y + r; for (let k = a; k <= b; k++) if (src[k * Z + x]) { v = 1; break; } }
        dst[y * Z + x] = v;
      }
    }
  }
  function flush() {
    const NZ = Z * Z;
    for (let i = 0; i < NZ; i++) fm[i] = g[i] ? 1 : 0;
    const r = Math.max(1, Math.round(K));
    dil(fm, t1, r, true); dil(fm, t2, r, false);
    dil(fm, t3, r - 1, true); dil(t3, t4, r - 1, false);
    for (let y = 0; y < Z; y++) {
      const ro = (y & 7) * 8;
      for (let x = 0; x < Z; x++) {
        const i = y * Z + x, c = g[i];
        if (c) d32[i] = TONE[c] > THR[ro + (x & 7)] ? WHITE : BLACK;
        else d32[i] = (t1[i] | t2[i] | t4[i]) ? BLACK : 0;
      }
    }
    gm.fill(0);
    for (const q of post) {
      const x0 = Math.round(MX + q[0] * K), x1 = Math.round(MX + (q[0] + 1) * K);
      const y0 = Math.round(MY + q[1] * K), y1 = Math.round(MY + (q[1] + 1) * K);
      const lit = TONE[q[2].charCodeAt(0)] > 0.5 ? 1 : 2;
      for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
        if (xx >= 2 && yy >= 2 && xx < Z - 2 && yy < Z - 2) gm[yy * Z + xx] = lit;
      }
    }
    for (let i = 0; i < NZ; i++) {
      if (gm[i] !== 1) continue;
      const x = i % Z, y = (i / Z) | 0;
      for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) {
        const j = yy * Z + xx;
        if (!gm[j]) d32[j] = BLACK;
      }
    }
    for (let i = 0; i < NZ; i++) if (gm[i]) d32[i] = gm[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(0.5 + 0.5 * Math.sin(ph));
    const blink = f === 30 || f === 31;
    const br = Math.round(0.5 + 0.5 * Math.sin(ph));
    const fl = Math.round(Math.sin(ph - 0.8) * 1.5);
    const gl = Math.sin(ph) > 0.75;
    // 深紅のマント（後ろ）
    cloth([[28, 26], [24 + fl, 38], [20 + fl * 2, 54], [34, 55], [38, 27]], "efgh", "K");
    legs("3445", "mno");
    cloth([[27, 52], [34, 52], [34, 58], [28, 58]], "abcd", "K");
    cloth([[36, 52], [43, 52], [43, 58], [37, 58]], "abcd", "K");
    xf(0, 0, 0, 0, br);
    // 槍（手前）
    tube(56, 3, 56, 61, 1.2, 1.2, "mno", "K");
    cloth([[53, 12], [56, 1], [59, 12], [56, 15]], "ijk", "K");
    rect(56, 4, 1, 8, "k");
    rect(54, 14, 5, 2, "c");
    // 胴と深紅の腰布
    cloth([[28, 26], [41, 26], [42, 42], [28, 42]], "abcd", "K");
    rect(29, 31, 12, 1, "a"); rect(29, 36, 12, 1, "a");
    cloth([[28, 41], [42, 41], [45, 54], [25, 54]], "efgh", "K");
    for (let k = 0; k < 5; k++) rect(29 + k * 3, 45, 1, 8, "e");
    rect(28, 40, 14, 2, "n");
    // 腕：槍を握る
    arm(40, 28, 47, 32, 55, 34, "3445", { ol: "1" });
    // 大きな青銅の円盾
    oell(35, 42, 12, 12, "abcd", "K");
    oell(35, 42, 9, 9, "bcd", "a");
    oell(35, 42, 3.4, 3.4, "cdd", "a");
    for (const a of [0, 1, 2, 3, 4, 5]) { const t = a * Math.PI / 3; dot(Math.round(35 + 6 * Math.cos(t)), Math.round(42 + 6 * Math.sin(t)), "a"); }
    rect(33, 38, 5, 1, "a"); rect(34, 37, 3, 1, "a"); rect(33, 46, 5, 1, "a");
    if (gl) sparkle(28, 35, 2, "k", "k");
    // 頭
    const hx = 34, hy = 16;
    head(hx, hy, { hair: "qrr", blink, mouth: "flat" });
    cloth([[hx - 9, hy - 3], [hx - 7, hy - 10], [hx, hy - 12], [hx + 8, hy - 9], [hx + 10, hy - 3], [hx + 6, hy - 5], [hx - 3, hy - 4]], "abcd", "K");
    cloth([[hx - 9, hy - 2], [hx - 10, hy + 6], [hx - 6, hy + 7], [hx - 5, hy - 2]], "abcd", "K");
    cloth([[hx + 9, hy - 2], [hx + 12, hy - 2], [hx + 11, hy + 4], [hx + 9, hy + 4]], "abcd", "K");
    // 縦飾り（鶏冠）
    for (let k = 0; k < 6; k++) {
      const wv = Math.round(Math.sin(ph * 2 - k * 0.4) * 0.7);
      tube(hx + 5 - k * 2.2, hy - 11, hx + 5 - k * 2.2 - wv, hy - 15, 1.5, 1.2, "efgh", "K");
    }
    rect(hx, hy - 2, 3, 1, "q"); rect(hx + 5, hy - 2, 3, 1, "q");

  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return spartan_mono;
},
function(){
const desertnomad_mono = (() => {
  // 砂漠の遊牧民 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.23; OX = 16; OY = 5;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  const ramps = {};
  function tn(ch) {
    if (ch === "B" || ch === "K") return B;
    if (ch === "W") return W;
    return (ch.charCodeAt(0) - 48) / 9;
  }
  function ramp(s) {
    if (typeof s === "number") return [s];
    return ramps[s] || (ramps[s] = s.split("").map(tn));
  }
  function rs(a, v) {
    const n = a.length;
    if (n === 1) return a[0];
    v = clamp(v, 0, 0.9999);
    let step = false;
    for (let k = 0; k < n; k++) if (a[k] < 0) step = true;
    if (step) return a[Math.floor(v * n)];
    const p = v * (n - 1), k = Math.floor(p), f = p - k;
    return a[k] + (a[k + 1] - a[k]) * f;
  }
  // fn(lx, ly, px, py) -> tone | B | W | null
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(1, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function", e = 0.5 / K + 0.05;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / K, ly = (y + 0.5 - OY) / K;
        if (lx < x0 - e || lx > x1 + e || ly < y0 - e || ly > y1 + e) continue;
        const i = y * S + x;
        if (o.clip && (T[i] < 0 || A[i] === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
          for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!msk[i]) continue;
      const v = vbuf[i];
      if (rimf[i] || v === B) { T[i] = 0; A[i] = 1; }
      else if (v === W) { T[i] = 1; A[i] = 2; }
      else { T[i] = v < 0 ? 0 : v > 1 ? 1 : v; A[i] = 0; }
      msk[i] = 0; rimf[i] = 0;
    }
  }
  const RIM = 2;
  const op = (o, d) => (o && typeof o === "object" ? (o.rim === undefined ? Object.assign({ rim: d }, o) : o) : { rim: d });
  const cf = (c, lx, ly, x, y) => (typeof c === "function" ? c(lx, ly, x, y) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const a = ramp(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (a.length === 1) return a[0];
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return rs(a, (v + 0.6) / 1.7);
    }, op(o, RIM));
  }
  function rect(x, y, w, h, c, o) {
    const a = typeof c === "function" ? c : ramp(c)[0];
    shape(x, y, x + w, y + h, a, op(o, 0));
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const g = typeof c === "function" ? c : ramp(c)[0];
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof g === "function" ? g(lx, ly, x, y) : g) : null;
    }, op(o, RIM));
  }
  // diagonal gradient polygon (upper-left bright)
  function polyS(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const r = ramp(c);
    poly(p, (lx, ly) => rs(r, 1 - (0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1))), o);
  }
  function torso(x0, y0, x1, y1, c, o) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], c, o);
  }
  function rr(x0, y0, x1, y1, r, c, o) {
    const a = ramp(c);
    shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      return a.length === 1 ? a[0] : rs(a, 1 - (ly - y0) / (y1 - y0 || 1));
    }, op(o, RIM));
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = typeof c === "function" ? c : ramp(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof a === "function") return a(lx, ly, x, y, t);
      if (a.length === 1) return a[0];
      // shade across the thickness (light from upper-left)
      const len = Math.sqrt(L2);
      let nx = ddy / len, ny = -ddx / len;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const s = (-px * nx - py * ny) / (r || 1);
      return rs(a, 0.5 - 0.5 * clamp(s, -1, 1));
    }, op(o, RIM));
  }
  const tube = seg;
  // thin line
  function ln(x0, y0, x1, y1, c, w) {
    const r = w || 0.5;
    seg(x0, y0, x1, y1, r, r, c, { rim: 0 });
  }
  function dot(x, y, c) { shape(x, y, x + 1, y + 1, ramp(c)[0], { rim: 0 }); }
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, c, stripe) {
    const r = ramp(c), top = [], bot = [];
    for (let i = 0; i <= len; i += 1) {
      const t = i / len, h = Math.max(1, h0 + (h1 - h0) * t);
      const yy = y0 + amp * t * Math.sin(ph - i * 0.45);
      top.push([x0 + dir * i, yy]); bot.push([x0 + dir * i, yy + h]);
    }
    const p = top.concat(bot.reverse());
    poly(p, (lx, ly) => {
      const i = Math.abs(lx - x0);
      const fold = stripe ? ((Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) ? 0.22 : 0) : 0;
      const k = Math.min(len, Math.max(0, Math.round(i)));
      const yt = top[k][1];
      return rs(r, 1 - (ly - yt) / (bot[len - k][1] - yt || 1) - fold);
    });
  }
  // elliptical ring (outer rx,ry; thickness t)
  function ring(cx, cy, rx, ry, t, c) {
    const a = ramp(c)[0];
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return a;
    }, { rim: 0 });
  }
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1.2, 2.4, 0.8, B); return; }
    rect(x, y, 2.2, 3, B);
    rect(x + 0.2, y + 0.2, 0.9, 0.9, W);
  }
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) ell(cx + 4.6, cy + 5.4, 1.5, 1, 0.5, { rim: 0 });
    rect(cx + 7.6, cy + 5.2, 1.1, 1, B);
    rect(cx + 6.4, cy + 6.3, 1.4, 0.9, B);
  }
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  function begin() { T.fill(-1); A.fill(0); }
  function flush() {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x, v = T[i];
        if (v < 0) {
          px32[i] = (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) ? BLACK : 0;
          continue;
        }
        const ink = A[i];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle (design coords, r = arm px)
  function spark(cx, cy, r) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
  }
  // small bright speck with a black frame (px radius)
  function speck(cx, cy, r) {
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= (r + 1) * (r + 1) + 1) mark(X + i, Y + j, d <= r * r + 1 ? WHITE : BLACK);
    }
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  
  function scene(f) {

    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const wv = sway1(f, 0);
    // 風にたなびくターバンの端布
    streamer(26, 12 + b, -1, 17, 5, 3, 3, ph, "1234", true);
    // 衣の裾（左へたなびく）
    const hem = Math.round(2 * wv);
    polyS([[26, 40 + b], [42, 40 + b], [46, 61], [21 + hem, 61]], "689W");
    rect(22 + hem, 59, 24 - hem, 2, "3");
    for (let i = 0; i < 4; i++) ln(28 + i * 4, 46, 26 + i * 4 + (i > 1 ? 1 : 0) + hem, 59, "3");
    // 足
    ell(31, 60, 3.4, 2.5, "234");
    ell(40, 60, 4.2, 2.5, "234");
    // 腰の曲刀
    tube(30, 42 + b, 21, 53, 1.6, 1.2, "6789");
    rect(29, 40 + b, 4, 2, "B");
    rr(27, 41 + b, 31, 44 + b, 1, "34");
    // 胴
    torso(25, 26 + b, 43, 44, "789W");
    // 藍の帯
    rect(25, 41 + b, 19, 4, "B");
    rect(25, 41 + b, 19, 1.2, "5", { rim: 0 });
    rect(36, 42 + b, 3, 3, "W", { rim: 0 });
    // 革の水袋
    ell(41, 48, 3.5, 5, "2345");
    rect(40, 42 + b, 2, 3, "1");
    // 肩掛けの藍布
    polyS([[26, 28 + b], [34, 28 + b], [42, 40 + b], [37, 41 + b]], "1234");
    // 前腕
    tube(38, 32 + b, 41, 41 + b, 2.6, 2.2, "789");
    ell(41, 42 + b, 2, 2, "789");
    // 頭
    ell(34, 16 + b, 10, 10, "789");
    // 砂除けの布（口元）
    rect(28, 21 + b, 18, 7, (lx, ly) => ly < 22.5 ? 0.45 : 0.25, { clip: true, rim: 0 });
    poly([[30, 21 + b], [45, 21 + b], [45, 23 + b], [36, 25 + b]], "5", { clip: true, rim: 0 });
    rect(28, 21 + b, 18, 0.9, "B", { clip: true });
    face(34, 16 + b, blinkAt(f, 30), false);
    // ターバン
    ell(34, 10 + b, 11, 7, "2345");
    rect(24, 13 + b, 21, 3, (lx, ly) => ly < 14.5 ? 0.62 : 0.3, { rim: 2 });
    for (let i = 0; i < 5; i++) ln(26 + i * 4, 6 + b, 24 + i * 4, 13 + b, "B");
    rect(33, 9 + b, 4, 3, "W");
    // 手前のたなびく端
    streamer(25, 15 + b, -1, 12, 4, 2, 2, ph + 1.4, "1234", true);
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    
    return present();
  };
})();
return desertnomad_mono;
},
function(){
const nobleman_mono = (() => {
  // 中世の貴族紳士 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.20; OX = 9; OY = 8;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  const ramps = {};
  function tn(ch) {
    if (ch === "B" || ch === "K") return B;
    if (ch === "W") return W;
    return (ch.charCodeAt(0) - 48) / 9;
  }
  function ramp(s) {
    if (typeof s === "number") return [s];
    return ramps[s] || (ramps[s] = s.split("").map(tn));
  }
  function rs(a, v) {
    const n = a.length;
    if (n === 1) return a[0];
    v = clamp(v, 0, 0.9999);
    let step = false;
    for (let k = 0; k < n; k++) if (a[k] < 0) step = true;
    if (step) return a[Math.floor(v * n)];
    const p = v * (n - 1), k = Math.floor(p), f = p - k;
    return a[k] + (a[k + 1] - a[k]) * f;
  }
  // fn(lx, ly, px, py) -> tone | B | W | null
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(1, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function", e = 0.5 / K + 0.05;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / K, ly = (y + 0.5 - OY) / K;
        if (lx < x0 - e || lx > x1 + e || ly < y0 - e || ly > y1 + e) continue;
        const i = y * S + x;
        if (o.clip && (T[i] < 0 || A[i] === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
          for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!msk[i]) continue;
      const v = vbuf[i];
      if (rimf[i] || v === B) { T[i] = 0; A[i] = 1; }
      else if (v === W) { T[i] = 1; A[i] = 2; }
      else { T[i] = v < 0 ? 0 : v > 1 ? 1 : v; A[i] = 0; }
      msk[i] = 0; rimf[i] = 0;
    }
  }
  const RIM = 2;
  const op = (o, d) => (o && typeof o === "object" ? (o.rim === undefined ? Object.assign({ rim: d }, o) : o) : { rim: d });
  const cf = (c, lx, ly, x, y) => (typeof c === "function" ? c(lx, ly, x, y) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const a = ramp(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (a.length === 1) return a[0];
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return rs(a, (v + 0.6) / 1.7);
    }, op(o, RIM));
  }
  function rect(x, y, w, h, c, o) {
    const a = typeof c === "function" ? c : ramp(c)[0];
    shape(x, y, x + w, y + h, a, op(o, 0));
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const g = typeof c === "function" ? c : ramp(c)[0];
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof g === "function" ? g(lx, ly, x, y) : g) : null;
    }, op(o, RIM));
  }
  // diagonal gradient polygon (upper-left bright)
  function polyS(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const r = ramp(c);
    poly(p, (lx, ly) => rs(r, 1 - (0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1))), o);
  }
  function torso(x0, y0, x1, y1, c, o) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], c, o);
  }
  function rr(x0, y0, x1, y1, r, c, o) {
    const a = ramp(c);
    shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      return a.length === 1 ? a[0] : rs(a, 1 - (ly - y0) / (y1 - y0 || 1));
    }, op(o, RIM));
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = typeof c === "function" ? c : ramp(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof a === "function") return a(lx, ly, x, y, t);
      if (a.length === 1) return a[0];
      // shade across the thickness (light from upper-left)
      const len = Math.sqrt(L2);
      let nx = ddy / len, ny = -ddx / len;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const s = (-px * nx - py * ny) / (r || 1);
      return rs(a, 0.5 - 0.5 * clamp(s, -1, 1));
    }, op(o, RIM));
  }
  const tube = seg;
  // thin line
  function ln(x0, y0, x1, y1, c, w) {
    const r = w || 0.5;
    seg(x0, y0, x1, y1, r, r, c, { rim: 0 });
  }
  function dot(x, y, c) { shape(x, y, x + 1, y + 1, ramp(c)[0], { rim: 0 }); }
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, c, stripe) {
    const r = ramp(c), top = [], bot = [];
    for (let i = 0; i <= len; i += 1) {
      const t = i / len, h = Math.max(1, h0 + (h1 - h0) * t);
      const yy = y0 + amp * t * Math.sin(ph - i * 0.45);
      top.push([x0 + dir * i, yy]); bot.push([x0 + dir * i, yy + h]);
    }
    const p = top.concat(bot.reverse());
    poly(p, (lx, ly) => {
      const i = Math.abs(lx - x0);
      const fold = stripe ? ((Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) ? 0.22 : 0) : 0;
      const k = Math.min(len, Math.max(0, Math.round(i)));
      const yt = top[k][1];
      return rs(r, 1 - (ly - yt) / (bot[len - k][1] - yt || 1) - fold);
    });
  }
  // elliptical ring (outer rx,ry; thickness t)
  function ring(cx, cy, rx, ry, t, c) {
    const a = ramp(c)[0];
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return a;
    }, { rim: 0 });
  }
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1.2, 2.4, 0.8, B); return; }
    rect(x, y, 2.2, 3, B);
    rect(x + 0.2, y + 0.2, 0.9, 0.9, W);
  }
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) ell(cx + 4.6, cy + 5.4, 1.5, 1, 0.5, { rim: 0 });
    rect(cx + 7.6, cy + 5.2, 1.1, 1, B);
    rect(cx + 6.4, cy + 6.3, 1.4, 0.9, B);
  }
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  function begin() { T.fill(-1); A.fill(0); }
  function flush() {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x, v = T[i];
        if (v < 0) {
          px32[i] = (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) ? BLACK : 0;
          continue;
        }
        const ink = A[i];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle (design coords, r = arm px)
  function spark(cx, cy, r) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
  }
  // small bright speck with a black frame (px radius)
  function speck(cx, cy, r) {
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= (r + 1) * (r + 1) + 1) mark(X + i, Y + j, d <= r * r + 1 ? WHITE : BLACK);
    }
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  
  function scene(f) {

    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const cs = Math.round(Math.sin(ph) * 1.2);
    const fl = Math.round(1.5 * sway1(f, 0.8));
    // 赤い外套（背面）
    polyS([[27, 28 + b], [42, 28 + b], [43, 50], [47 + fl, 59], [20 + fl, 59], [23, 50]], "2345");
    rect(21 + fl, 57, 26, 2, "2");
    for (let i = 0; i < 5; i++) ln(26 + i * 4, 40, 23 + i * 5 + fl * 0.6, 57, "B");
    // 脚（白い長靴下・黒い靴）
    tube(30, 44, 30, 56, 2.8, 2.6, "789");
    tube(37, 44, 37, 56, 2.8, 2.6, "789");
    ell(30, 59, 3.4, 3, "012");
    ell(39, 59, 4.4, 3, "012");
    rect(29, 57, 3, 1, "9"); rect(38, 57, 3, 1, "9");
    // ふくらんだ半ズボン
    polyS([[26, 40 + b], [42, 40 + b], [44, 50], [24, 50]], "2345");
    rect(24, 49, 20, 1.6, "B");
    // 胴（上着）
    torso(25, 26 + b, 43, 42, "2345");
    for (let i = 0; i < 4; i++) rect(36.5, 29.5 + b + i * 3, 1.6, 1.6, "W", { rim: 0 });
    rect(25, 41 + b, 19, 2, "B");
    rect(33, 41 + b, 3, 2, "W");
    // 銀のステッキ
    tube(43 + cs, 43, 46 + cs, 21, 1.4, 1.3, "6789");
    ell(46 + cs, 19, 2.6, 2.6, "5799");
    // 前腕
    tube(38, 31 + b, 43 + cs, 38 + b, 2.7, 2.3, "2345");
    ell(43 + cs, 38 + b, 2.2, 2.2, "789");
    // 頭
    ell(34, 16 + b, 10, 10, "789");
    // 髪（もみあげと後ろ髪）
    ell(27, 16 + b, 4, 8, "123", { clip: true });
    rect(26, 20 + b, 3, 4, "2", { clip: true });
    face(34, 16 + b, blinkAt(f, 28));
    rect(37, 21 + b, 4, 1, "B");
    // フリル襟
    for (let i = 0; i < 6; i++) ell(27 + i * 3, 27 + b, 2.4, 2.4, "89W");
    // 羽飾りのついた赤いベルベット帽
    ell(34, 7 + b, 10, 5, "2345");
    rect(24, 9 + b, 22, 3, "B");
    rect(24, 10.4 + b, 22, 1.2, "5", { rim: 0 });
    rect(30, 9 + b, 6, 2, "W");
    // 白い羽（ゆれる）
    streamer(28, 6 + b, -1, 15, 4, 2, 3, ph + 0.5, "89W");
    streamer(30, 4 + b, -1, 11, 3, 1, 3, ph + 1.2, "9WW");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    
    return present();
  };
})();
return nobleman_mono;
},
function(){
const noblelady_mono = (() => {
  // 中世の貴婦人 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.27; OX = 0; OY = 5;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  const ramps = {};
  function tn(ch) {
    if (ch === "B" || ch === "K") return B;
    if (ch === "W") return W;
    return (ch.charCodeAt(0) - 48) / 9;
  }
  function ramp(s) {
    if (typeof s === "number") return [s];
    return ramps[s] || (ramps[s] = s.split("").map(tn));
  }
  function rs(a, v) {
    const n = a.length;
    if (n === 1) return a[0];
    v = clamp(v, 0, 0.9999);
    let step = false;
    for (let k = 0; k < n; k++) if (a[k] < 0) step = true;
    if (step) return a[Math.floor(v * n)];
    const p = v * (n - 1), k = Math.floor(p), f = p - k;
    return a[k] + (a[k + 1] - a[k]) * f;
  }
  // fn(lx, ly, px, py) -> tone | B | W | null
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(1, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function", e = 0.5 / K + 0.05;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / K, ly = (y + 0.5 - OY) / K;
        if (lx < x0 - e || lx > x1 + e || ly < y0 - e || ly > y1 + e) continue;
        const i = y * S + x;
        if (o.clip && (T[i] < 0 || A[i] === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
          for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!msk[i]) continue;
      const v = vbuf[i];
      if (rimf[i] || v === B) { T[i] = 0; A[i] = 1; }
      else if (v === W) { T[i] = 1; A[i] = 2; }
      else { T[i] = v < 0 ? 0 : v > 1 ? 1 : v; A[i] = 0; }
      msk[i] = 0; rimf[i] = 0;
    }
  }
  const RIM = 2;
  const op = (o, d) => (o && typeof o === "object" ? (o.rim === undefined ? Object.assign({ rim: d }, o) : o) : { rim: d });
  const cf = (c, lx, ly, x, y) => (typeof c === "function" ? c(lx, ly, x, y) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const a = ramp(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (a.length === 1) return a[0];
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return rs(a, (v + 0.6) / 1.7);
    }, op(o, RIM));
  }
  function rect(x, y, w, h, c, o) {
    const a = typeof c === "function" ? c : ramp(c)[0];
    shape(x, y, x + w, y + h, a, op(o, 0));
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const g = typeof c === "function" ? c : ramp(c)[0];
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof g === "function" ? g(lx, ly, x, y) : g) : null;
    }, op(o, RIM));
  }
  // diagonal gradient polygon (upper-left bright)
  function polyS(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const r = ramp(c);
    poly(p, (lx, ly) => rs(r, 1 - (0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1))), o);
  }
  function torso(x0, y0, x1, y1, c, o) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], c, o);
  }
  function rr(x0, y0, x1, y1, r, c, o) {
    const a = ramp(c);
    shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      return a.length === 1 ? a[0] : rs(a, 1 - (ly - y0) / (y1 - y0 || 1));
    }, op(o, RIM));
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = typeof c === "function" ? c : ramp(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof a === "function") return a(lx, ly, x, y, t);
      if (a.length === 1) return a[0];
      // shade across the thickness (light from upper-left)
      const len = Math.sqrt(L2);
      let nx = ddy / len, ny = -ddx / len;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const s = (-px * nx - py * ny) / (r || 1);
      return rs(a, 0.5 - 0.5 * clamp(s, -1, 1));
    }, op(o, RIM));
  }
  const tube = seg;
  // thin line
  function ln(x0, y0, x1, y1, c, w) {
    const r = w || 0.5;
    seg(x0, y0, x1, y1, r, r, c, { rim: 0 });
  }
  function dot(x, y, c) { shape(x, y, x + 1, y + 1, ramp(c)[0], { rim: 0 }); }
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, c, stripe) {
    const r = ramp(c), top = [], bot = [];
    for (let i = 0; i <= len; i += 1) {
      const t = i / len, h = Math.max(1, h0 + (h1 - h0) * t);
      const yy = y0 + amp * t * Math.sin(ph - i * 0.45);
      top.push([x0 + dir * i, yy]); bot.push([x0 + dir * i, yy + h]);
    }
    const p = top.concat(bot.reverse());
    poly(p, (lx, ly) => {
      const i = Math.abs(lx - x0);
      const fold = stripe ? ((Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) ? 0.22 : 0) : 0;
      const k = Math.min(len, Math.max(0, Math.round(i)));
      const yt = top[k][1];
      return rs(r, 1 - (ly - yt) / (bot[len - k][1] - yt || 1) - fold);
    });
  }
  // elliptical ring (outer rx,ry; thickness t)
  function ring(cx, cy, rx, ry, t, c) {
    const a = ramp(c)[0];
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return a;
    }, { rim: 0 });
  }
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1.2, 2.4, 0.8, B); return; }
    rect(x, y, 2.2, 3, B);
    rect(x + 0.2, y + 0.2, 0.9, 0.9, W);
  }
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) ell(cx + 4.6, cy + 5.4, 1.5, 1, 0.5, { rim: 0 });
    rect(cx + 7.6, cy + 5.2, 1.1, 1, B);
    rect(cx + 6.4, cy + 6.3, 1.4, 0.9, B);
  }
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  function begin() { T.fill(-1); A.fill(0); }
  function flush() {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x, v = T[i];
        if (v < 0) {
          px32[i] = (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) ? BLACK : 0;
          continue;
        }
        const ink = A[i];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle (design coords, r = arm px)
  function spark(cx, cy, r) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
  }
  // small bright speck with a black frame (px radius)
  function speck(cx, cy, r) {
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= (r + 1) * (r + 1) + 1) mark(X + i, Y + j, d <= r * r + 1 ? WHITE : BLACK);
    }
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  
  function scene(f) {

    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const fl = Math.round(1.4 * sway1(f, 0));
    const fan = sway1(f, 0.4);
    // 縦巻き髪（背面）
    ell(28, 14 + b, 8, 9, "468");
    for (let k = 0; k < 3; k++) {
      const sx = 25 + k * 3 + Math.round(1.2 * sway1(f, k));
      tube(sx, 18 + b, sx - 1, 28 + b + k * 2, 2.2, 1.8, "468");
      ell(sx - 1, 30 + b + k * 2, 2.6, 2.6, "3579");
    }
    // ドレス（広がる裾）
    polyS([[27, 34 + b], [41, 34 + b], [53 + fl, 61], [15 - fl, 61]], "3568");
    for (let i = 0; i < 5; i++) ln(29 + i * 3, 38, 22 + i * 6 - fl, 59, "1");
    rect(16 - fl, 58, 37 + 2 * fl, 3, "9", { rim: 2 });
    for (let i = 0; i < 12; i++) rect(16 - fl + i * 3, 60, 1.6, 1, "B", { rim: 0 });
    rect(17 - fl, 56, 35 + 2 * fl, 1, "W", { rim: 0 });
    ell(34, 59, 2, 1, "W", { rim: 0 });
    // 胴（コルセット）
    torso(26, 26 + b, 42, 38, "5799");
    rect(26, 34 + b, 17, 2, "B");
    ell(34, 35 + b, 2, 2, "W");
    for (let i = 0; i < 5; i++) dot(28 + i * 3, 29 + b, "B");
    // 前腕と扇子
    tube(38, 30 + b, 43, 26 + b, 2.4, 2, "789");
    const fy = Math.round(1.5 * fan);
    poly([[43, 25 + b], [51, 14 + b + fy], [54, 20 + b + fy], [52, 27 + b], [47, 30 + b]], (lx, ly) => (Math.floor((lx + ly) / 3) & 1) ? 1 : 0.82, { rim: 2 });
    ln(43, 25 + b, 51, 14 + b + fy, "B"); ln(43, 25 + b, 54, 20 + b + fy, "B"); ln(43, 25 + b, 52, 27 + b, "B");
    ell(43, 25 + b, 2, 2, "789");
    // 頭
    ell(34, 16 + b, 10, 10, "789");
    face(34, 16 + b, blinkAt(f, 30));
    // 髪（前髪）と飾り
    ell(33, 10 + b, 11, 8, "4689", { clip: true });
    rect(25, 16 + b, 4, 6, "4", { clip: true });
    ell(34, 5 + b, 2.4, 1.8, "W");
    rect(32, 6 + b, 5, 2, "B");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    
    return present();
  };
})();
return noblelady_mono;
},
function(){
const chimneysweep_mono = (() => {
  // 煙突掃除の少年 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.20; OX = -10; OY = 8;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  const ramps = {};
  function tn(ch) {
    if (ch === "B" || ch === "K") return B;
    if (ch === "W") return W;
    return (ch.charCodeAt(0) - 48) / 9;
  }
  function ramp(s) {
    if (typeof s === "number") return [s];
    return ramps[s] || (ramps[s] = s.split("").map(tn));
  }
  function rs(a, v) {
    const n = a.length;
    if (n === 1) return a[0];
    v = clamp(v, 0, 0.9999);
    let step = false;
    for (let k = 0; k < n; k++) if (a[k] < 0) step = true;
    if (step) return a[Math.floor(v * n)];
    const p = v * (n - 1), k = Math.floor(p), f = p - k;
    return a[k] + (a[k + 1] - a[k]) * f;
  }
  // fn(lx, ly, px, py) -> tone | B | W | null
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(1, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function", e = 0.5 / K + 0.05;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / K, ly = (y + 0.5 - OY) / K;
        if (lx < x0 - e || lx > x1 + e || ly < y0 - e || ly > y1 + e) continue;
        const i = y * S + x;
        if (o.clip && (T[i] < 0 || A[i] === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
          for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!msk[i]) continue;
      const v = vbuf[i];
      if (rimf[i] || v === B) { T[i] = 0; A[i] = 1; }
      else if (v === W) { T[i] = 1; A[i] = 2; }
      else { T[i] = v < 0 ? 0 : v > 1 ? 1 : v; A[i] = 0; }
      msk[i] = 0; rimf[i] = 0;
    }
  }
  const RIM = 2;
  const op = (o, d) => (o && typeof o === "object" ? (o.rim === undefined ? Object.assign({ rim: d }, o) : o) : { rim: d });
  const cf = (c, lx, ly, x, y) => (typeof c === "function" ? c(lx, ly, x, y) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const a = ramp(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (a.length === 1) return a[0];
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return rs(a, (v + 0.6) / 1.7);
    }, op(o, RIM));
  }
  function rect(x, y, w, h, c, o) {
    const a = typeof c === "function" ? c : ramp(c)[0];
    shape(x, y, x + w, y + h, a, op(o, 0));
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const g = typeof c === "function" ? c : ramp(c)[0];
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof g === "function" ? g(lx, ly, x, y) : g) : null;
    }, op(o, RIM));
  }
  // diagonal gradient polygon (upper-left bright)
  function polyS(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const r = ramp(c);
    poly(p, (lx, ly) => rs(r, 1 - (0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1))), o);
  }
  function torso(x0, y0, x1, y1, c, o) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], c, o);
  }
  function rr(x0, y0, x1, y1, r, c, o) {
    const a = ramp(c);
    shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      return a.length === 1 ? a[0] : rs(a, 1 - (ly - y0) / (y1 - y0 || 1));
    }, op(o, RIM));
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = typeof c === "function" ? c : ramp(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof a === "function") return a(lx, ly, x, y, t);
      if (a.length === 1) return a[0];
      // shade across the thickness (light from upper-left)
      const len = Math.sqrt(L2);
      let nx = ddy / len, ny = -ddx / len;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const s = (-px * nx - py * ny) / (r || 1);
      return rs(a, 0.5 - 0.5 * clamp(s, -1, 1));
    }, op(o, RIM));
  }
  const tube = seg;
  // thin line
  function ln(x0, y0, x1, y1, c, w) {
    const r = w || 0.5;
    seg(x0, y0, x1, y1, r, r, c, { rim: 0 });
  }
  function dot(x, y, c) { shape(x, y, x + 1, y + 1, ramp(c)[0], { rim: 0 }); }
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, c, stripe) {
    const r = ramp(c), top = [], bot = [];
    for (let i = 0; i <= len; i += 1) {
      const t = i / len, h = Math.max(1, h0 + (h1 - h0) * t);
      const yy = y0 + amp * t * Math.sin(ph - i * 0.45);
      top.push([x0 + dir * i, yy]); bot.push([x0 + dir * i, yy + h]);
    }
    const p = top.concat(bot.reverse());
    poly(p, (lx, ly) => {
      const i = Math.abs(lx - x0);
      const fold = stripe ? ((Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) ? 0.22 : 0) : 0;
      const k = Math.min(len, Math.max(0, Math.round(i)));
      const yt = top[k][1];
      return rs(r, 1 - (ly - yt) / (bot[len - k][1] - yt || 1) - fold);
    });
  }
  // elliptical ring (outer rx,ry; thickness t)
  function ring(cx, cy, rx, ry, t, c) {
    const a = ramp(c)[0];
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return a;
    }, { rim: 0 });
  }
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1.2, 2.4, 0.8, B); return; }
    rect(x, y, 2.2, 3, B);
    rect(x + 0.2, y + 0.2, 0.9, 0.9, W);
  }
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) ell(cx + 4.6, cy + 5.4, 1.5, 1, 0.5, { rim: 0 });
    rect(cx + 7.6, cy + 5.2, 1.1, 1, B);
    rect(cx + 6.4, cy + 6.3, 1.4, 0.9, B);
  }
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  function begin() { T.fill(-1); A.fill(0); }
  function flush() {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x, v = T[i];
        if (v < 0) {
          px32[i] = (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) ? BLACK : 0;
          continue;
        }
        const ink = A[i];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle (design coords, r = arm px)
  function spark(cx, cy, r) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
  }
  // small bright speck with a black frame (px radius)
  function speck(cx, cy, r) {
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= (r + 1) * (r + 1) + 1) mark(X + i, Y + j, d <= r * r + 1 ? WHITE : BLACK);
    }
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  
  function scene(f) {

    const ph = f * Math.PI * 2 / N;
    const hop = [0, 1, 2, 1][Math.floor(f / 3) % 4];
    const b = hop > 0 ? 1 : 0;
    const by = -hop;
    const sw = Math.round(1.5 * sway1(f, 0));
    // 丸ブラシの柄
    tube(38, 44 + by, 50 + sw, 14 + by, 1.3, 1.1, "234");
    // 丸ブラシ（毛）
    ell(51 + sw, 10 + by, 5.5, 5.5, "0123");
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + 0.3;
      dot(Math.round(51 + sw + 6 * Math.cos(a)), Math.round(10 + by + 6 * Math.sin(a)), "B");
    }
    rect(47 + sw, 14 + by, 7, 1.4, "W");
    // 足（弾む）
    tube(31, 44, 30, 56, 3, 2.8, "123");
    tube(37, 44, 38, 56, 3, 2.8, "123");
    ell(30, 59, 3.6, 3, "0123");
    ell(39, 59, 4.4, 3, "0123");
    // 胴（すすけた上着）
    torso(25, 27 + by, 43, 45, "2345");
    rect(25, 42 + by, 19, 3, "B");
    rect(33, 43 + by, 3, 2, "W");
    dot(30, 35, "B"); dot(38, 38, "B"); dot(28, 40, "B");
    // 赤いスカーフ
    streamer(27, 28 + by, -1, 8, 3, 2, 2, ph, "3456");
    rr(26, 26 + by, 42, 29 + by, 1, "46");
    // 前腕（ブラシを押さえる）
    tube(38, 32 + by, 41, 36 + by, 2.6, 2.3, "2345");
    ell(41, 37 + by, 2.2, 2.2, "789");
    // 頭
    ell(34, 17 + by, 10, 10, "789");
    // 煤の汚れ
    rect(39, 22 + by, 3, 1, "3", { clip: true });
    dot(36, 23 + by, "4"); dot(30, 20 + by, "4");
    face(34, 17 + by, blinkAt(f, 31));
    // ハンチング帽
    ell(33, 10 + by, 11, 6, "0123");
    rect(24, 11 + by, 22, 3, "B");
    poly([[34, 13 + by], [47, 13 + by], [47, 15 + by], [34, 15 + by]], "B");
    poly([[36, 9 + by], [46, 12 + by], [37, 12 + by]], "5", { rim: 0 });
    // 舞い上がる煤
    const t = f % 48;
    if (t < 36) {
      const yy = 20 - Math.floor(t / 3);
      rect(55 + Math.round(1.2 * sway1(f, 0)), yy < 4 ? 4 : yy, 2, 2, "B", { rim: 0 });
    }
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    
    return present();
  };
})();
return chimneysweep_mono;
},
function(){
const lamplighter_mono = (() => {
  // 街灯の点灯夫 1bit 12fps 48コマ
  const S = 156, N = 48;
  let K = 2.2, OX = 3, OY = 3;
  K = 2.06; OX = 3; OY = 16;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const T = new Float32Array(NN), A = new Uint8Array(NN);
  const msk = new Uint8Array(NN), rimf = new Uint8Array(NN), vbuf = new Float32Array(NN);
  const discCache = {};
  function disc(r) {
    if (discCache[r]) return discCache[r];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[r] = o);
  }
  const ramps = {};
  function tn(ch) {
    if (ch === "B" || ch === "K") return B;
    if (ch === "W") return W;
    return (ch.charCodeAt(0) - 48) / 9;
  }
  function ramp(s) {
    if (typeof s === "number") return [s];
    return ramps[s] || (ramps[s] = s.split("").map(tn));
  }
  function rs(a, v) {
    const n = a.length;
    if (n === 1) return a[0];
    v = clamp(v, 0, 0.9999);
    let step = false;
    for (let k = 0; k < n; k++) if (a[k] < 0) step = true;
    if (step) return a[Math.floor(v * n)];
    const p = v * (n - 1), k = Math.floor(p), f = p - k;
    return a[k] + (a[k + 1] - a[k]) * f;
  }
  // fn(lx, ly, px, py) -> tone | B | W | null
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 2, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(1, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 2, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const fnc = typeof fn === "function", e = 0.5 / K + 0.05;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / K, ly = (y + 0.5 - OY) / K;
        if (lx < x0 - e || lx > x1 + e || ly < y0 - e || ly > y1 + e) continue;
        const i = y * S + x;
        if (o.clip && (T[i] < 0 || A[i] === 1)) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v === null || v === undefined) continue;
        msk[i] = 1; vbuf[i] = v;
      }
    }
    const rim = o.rim || 0;
    if (rim > 1) {
      const dsc = disc(rim - 0.8);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) {
          for (let k = 0; k < dsc.length; k++) { const j = i + dsc[k]; if (msk[j]) rimf[j] = 1; }
        }
      }
    } else if (rim === 1) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i] && (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S])) rimf[i] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!msk[i]) continue;
      const v = vbuf[i];
      if (rimf[i] || v === B) { T[i] = 0; A[i] = 1; }
      else if (v === W) { T[i] = 1; A[i] = 2; }
      else { T[i] = v < 0 ? 0 : v > 1 ? 1 : v; A[i] = 0; }
      msk[i] = 0; rimf[i] = 0;
    }
  }
  const RIM = 2;
  const op = (o, d) => (o && typeof o === "object" ? (o.rim === undefined ? Object.assign({ rim: d }, o) : o) : { rim: d });
  const cf = (c, lx, ly, x, y) => (typeof c === "function" ? c(lx, ly, x, y) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const a = ramp(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (a.length === 1) return a[0];
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return rs(a, (v + 0.6) / 1.7);
    }, op(o, RIM));
  }
  function rect(x, y, w, h, c, o) {
    const a = typeof c === "function" ? c : ramp(c)[0];
    shape(x, y, x + w, y + h, a, op(o, 0));
  }
  function poly(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const g = typeof c === "function" ? c : ramp(c)[0];
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof g === "function" ? g(lx, ly, x, y) : g) : null;
    }, op(o, RIM));
  }
  // diagonal gradient polygon (upper-left bright)
  function polyS(p, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const r = ramp(c);
    poly(p, (lx, ly) => rs(r, 1 - (0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1))), o);
  }
  function torso(x0, y0, x1, y1, c, o) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], c, o);
  }
  function rr(x0, y0, x1, y1, r, c, o) {
    const a = ramp(c);
    shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.2) return null;
      return a.length === 1 ? a[0] : rs(a, 1 - (ly - y0) / (y1 - y0 || 1));
    }, op(o, RIM));
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const a = typeof c === "function" ? c : ramp(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof a === "function") return a(lx, ly, x, y, t);
      if (a.length === 1) return a[0];
      // shade across the thickness (light from upper-left)
      const len = Math.sqrt(L2);
      let nx = ddy / len, ny = -ddx / len;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const s = (-px * nx - py * ny) / (r || 1);
      return rs(a, 0.5 - 0.5 * clamp(s, -1, 1));
    }, op(o, RIM));
  }
  const tube = seg;
  // thin line
  function ln(x0, y0, x1, y1, c, w) {
    const r = w || 0.5;
    seg(x0, y0, x1, y1, r, r, c, { rim: 0 });
  }
  function dot(x, y, c) { shape(x, y, x + 1, y + 1, ramp(c)[0], { rim: 0 }); }
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, c, stripe) {
    const r = ramp(c), top = [], bot = [];
    for (let i = 0; i <= len; i += 1) {
      const t = i / len, h = Math.max(1, h0 + (h1 - h0) * t);
      const yy = y0 + amp * t * Math.sin(ph - i * 0.45);
      top.push([x0 + dir * i, yy]); bot.push([x0 + dir * i, yy + h]);
    }
    const p = top.concat(bot.reverse());
    poly(p, (lx, ly) => {
      const i = Math.abs(lx - x0);
      const fold = stripe ? ((Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) ? 0.22 : 0) : 0;
      const k = Math.min(len, Math.max(0, Math.round(i)));
      const yt = top[k][1];
      return rs(r, 1 - (ly - yt) / (bot[len - k][1] - yt || 1) - fold);
    });
  }
  // elliptical ring (outer rx,ry; thickness t)
  function ring(cx, cy, rx, ry, t, c) {
    const a = ramp(c)[0];
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return a;
    }, { rim: 0 });
  }
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1.2, 2.4, 0.8, B); return; }
    rect(x, y, 2.2, 3, B);
    rect(x + 0.2, y + 0.2, 0.9, 0.9, W);
  }
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) ell(cx + 4.6, cy + 5.4, 1.5, 1, 0.5, { rim: 0 });
    rect(cx + 7.6, cy + 5.2, 1.1, 1, B);
    rect(cx + 6.4, cy + 6.3, 1.4, 0.9, B);
  }
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  function begin() { T.fill(-1); A.fill(0); }
  function flush() {
    for (let y = 0; y < S; y++) {
      const ro = y * S, ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = ro + x, v = T[i];
        if (v < 0) {
          px32[i] = (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0)) ? BLACK : 0;
          continue;
        }
        const ink = A[i];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = v > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  // sparkle (design coords, r = arm px)
  function spark(cx, cy, r) {
    if (r < 1) return;
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let i = -r - 1; i <= r + 1; i++) {
      mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
      mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
    }
    mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
    for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
  }
  // small bright speck with a black frame (px radius)
  function speck(cx, cy, r) {
    const X = Math.round(OX + cx * K), Y = Math.round(OY + cy * K);
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= (r + 1) * (r + 1) + 1) mark(X + i, Y + j, d <= r * r + 1 ? WHITE : BLACK);
    }
  }
  function present() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  
  function scene(f) {

    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const py = Math.round(1.5 * Math.sin(ph));
    const fl = Math.round(1.2 * sway1(f, 0));
    const pu = [0, 1, 2, 1, 0, 1, 1, 2][Math.floor(f / 2) % 8];
    // 点火棒（真鍮）
    tube(46, 58, 47, 10 + py, 1.3, 1.2, "5799");
    rect(44, 36 + b, 5, 2, "B");
    // 炎
    const fh = 3 + (pu > 1 ? 1 : 0), fs2 = Math.round(Math.sin(ph * 2) * 0.8);
    poly([[47 + fs2, 8 + py - fh * 2 - 1], [50.2, 8 + py - fh], [49.4, 8 + py - 1], [47, 8 + py + 0.6], [44.8, 8 + py - 1], [44.2, 8 + py - fh]], "W");
    ell(47, 8 + py - fh + 0.4, 1.1, fh * 0.5, 0.45, { rim: 0 });
    // 脚
    tube(30, 50, 30, 56, 3, 2.8, "012");
    tube(37, 50, 37, 56, 3, 2.8, "012");
    ell(30, 59, 3.6, 3, "012");
    ell(39, 59, 4.4, 3, "012");
    // ロングコート
    polyS([[26, 38 + b], [42, 38 + b], [44, 58], [24 + fl, 58]], "2345");
    ln(34, 46, 34, 58, "B");
    rect(24 + fl, 56, 20 - fl, 2, "B");
    torso(25, 26 + b, 43, 42, "2345");
    rect(25, 40 + b, 19, 2, "B");
    rect(33, 40 + b, 3, 2, "W");
    for (let i = 0; i < 3; i++) dot(37, 30 + b + i * 3, "W");
    rect(35, 27 + b, 1.4, 12, "B");
    // 前腕（棒を握る）
    tube(38, 31 + b, 45, 37 + b, 2.7, 2.4, "2345");
    ell(46, 37 + b, 2.2, 2.2, "789");
    // 頭
    ell(34, 17 + b, 10, 10, "789");
    face(34, 17 + b, blinkAt(f, 30));
    rect(38, 22 + b, 4, 1.4, "3", { clip: true });
    rect(25, 18 + b, 3, 5, "2", { clip: true });
    // 襟巻き
    rect(26, 26 + b, 17, 2, "W");
    // 山高帽
    ell(34, 8 + b, 8.5, 6.5, "0123");
    rect(23, 12 + b, 24, 2, "B");
    rect(26, 9.6 + b, 16, 1.6, "W", { rim: 0 });
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f);
    flush();
    
    return present();
  };
})();
return lamplighter_mono;
}
]);
