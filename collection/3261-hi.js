window.pixelBatch("3261-hi",[
function(){
const weathercaster_hi = (() => {
  // お天気キャスター　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#2c5a8a","b":"#3c82b8","c":"#62aee0","d":"#a0d8f8","e":"#b8c0d8","f":"#d8def0","g":"#ffffff","h":"#a8202c","i":"#e04050","j":"#ff7882","k":"#2a3a5a","l":"#44587e","m":"#6a80a8","n":"#e8a010","o":"#ffd23c","p":"#fff08a","q":"#7a5a3a","r":"#a88058","s":"#3a2418","t":"#5e3c28","u":"#84583a","v":"#dde8f4","w":"#9ab0c8"});
  const N = 48;
  const MAT = {};
  const S = 164, Z = S / 76, BX = 4, BY = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const gl = new Uint8Array(S * S);
  const post = [];
  const SK = "334445";

  function pack(r, gg, b) { return (0xff000000 | (r & 255) | ((gg & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const LC = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    LC[k] = pack(n >> 16, n >> 8, n);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 暗→明の文字列を滑らかな段階色に展開する
  const KR = 20, RC = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function ramp(s, op) {
    const key = s + "|" + (op || "");
    let r = RC[key];
    if (r) return r;
    const n = s.length, c = new Uint32Array(KR), id = new Uint8Array(KR);
    for (let i = 0; i < KR; i++) {
      const f = n > 1 ? (i / (KR - 1)) * (n - 1) : 0;
      const k = Math.min(Math.max(n - 2, 0), f | 0);
      c[i] = n > 1 ? mix(LC[s[k]], LC[s[k + 1]], f - k) : LC[s[0]];
      id[i] = s.charCodeAt(Math.round(f));
    }
    let mat = MAT[s];
    if (!mat) mat = /^[0-9]+$/.test(s) ? "skin" : (op === "cloth" || op === "tube") ? "cloth" : "soft";
    return (RC[key] = { c, id, mat });
  }
  let GID = 0;
  function pk(r, t, x, y, d) {
    let k = Math.floor((t + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * (d || 0.07)) * (KR - 1) + 0.5);
    k = k < 0 ? 0 : k >= KR ? KR - 1 : k;
    GID = r.id[k];
    return r.c[k];
  }
  // 素材ごとの質感（布の織り目・髪の流れ・金属の筋など）
  function tone(m, t, lx, ly) {
    if (m === "cloth") {
      t += (vn(lx * 0.33 + 3, ly * 0.33 + 1) - 0.5) * 0.16;
      if (Math.abs(vn(lx * 0.21 + 9, ly * 0.27 + 5) - 0.5) < 0.026) t -= 0.12;
      t += ((Math.floor(lx * 1.1) + Math.floor(ly * 1.1)) & 1) ? 0.02 : -0.02;
    } else if (m === "hair") {
      t += (vn(lx * 1.25, ly * 0.2) - 0.5) * 0.36;
    } else if (m === "metal") {
      t = (t - 0.5) * 1.3 + 0.5 + (vn(lx * 0.12, ly * 1.7) - 0.5) * 0.12;
    } else if (m === "skin") {
      t += (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.05;
    } else if (m === "wood") {
      t += Math.sin((ly + 2.6 * vn(lx * 0.18, ly * 0.2)) * 2.3) * 0.07 + (vn(lx * 0.15, ly * 1.5) - 0.5) * 0.1;
    } else if (m === "leather") {
      t += (vn(lx * 0.9, ly * 0.9) - 0.5) * 0.14;
    } else if (m === "stone") {
      t += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.22 + (h2(Math.floor(lx * 1.4), Math.floor(ly * 1.4)) - 0.5) * 0.08;
    } else if (m === "fur") {
      t += (vn(lx * 0.8, ly * 0.9) - 0.5) * 0.32;
    } else if (m === "gloss") {
      t += (vn(lx * 0.3, ly * 0.3) - 0.5) * 0.04;
    } else {
      t += (vn(lx * 0.45, ly * 0.45) - 0.5) * 0.07;
    }
    return t;
  }

  // ── 描画命令の結果を使い回す（同じ形・同じ位置なら再計算しない）
  const cache = new Map();
  let rec = null, CA = 1, SA = 0, OX = 0, OY = 0, TX = BX, TY = BY, TK = "";
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + BX; TY = (ty || 0) + BY;
    TK = CA + "," + SA + "," + OX + "," + OY + "," + TX + "," + TY;
  }
  const OVT = {};
  function ovt(s) {
    let t = OVT[s];
    if (!t) { t = OVT[s] = new Uint8Array(128); for (let i = 0; i < s.length; i++) t[s.charCodeAt(i)] = 1; }
    return t;
  }
  function run(key, raster, over) {
    let e = key ? cache.get(key) : null;
    if (!e) {
      rec = [[], [], []];
      raster();
      e = { i: Int32Array.from(rec[0]), c: Uint32Array.from(rec[1]), d: Uint8Array.from(rec[2]) };
      rec = null;
      if (key) cache.set(key, e);
    }
    const I = e.i, C = e.c, D = e.d, n = I.length;
    if (!over) {
      for (let k = 0; k < n; k++) { const j = I[k]; g[j] = C[k]; gl[j] = D[k]; }
    } else {
      const T = ovt(over);
      for (let k = 0; k < n; k++) { const j = I[k]; if (T[gl[j]]) { g[j] = C[k]; gl[j] = D[k]; } }
    }
  }
  function conv(c) {
    if (typeof c === "string") { GID = c.charCodeAt(0); return LC[c] || 0; }
    return c || 0;
  }
  // 局所座標の矩形内を画素ごとに塗る。fn(lx,ly,px,py,x,y) は色(文字か数値)を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z - 0.5) - 1), xb = Math.min(S - 1, Math.ceil((e + 1) * Z - 0.5) + 1);
    const ya = Math.max(0, Math.floor(b * Z - 0.5) - 1), yb = Math.min(S - 1, Math.ceil((f + 1) * Z - 0.5) + 1);
    const lx0 = x0 - 0.5, lx1 = x1 + 0.5, ly0 = y0 - 0.5, ly1 = y1 + 0.5;
    const R0 = rec[0], R1 = rec[1], R2 = rec[2];
    for (let y = ya; y <= yb; y++) {
      const py = (y + 0.5) / Z - 0.5, dy = py - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const px = (x + 0.5) / Z - 0.5, dx = px - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < lx0 || lx > lx1 || ly < ly0 || ly > ly1) continue;
        GID = 0;
        const c = conv(fn(lx, ly, px, py, x, y));
        if (c) { R0.push(y * S + x); R1.push(c); R2.push(GID); }
      }
    }
  }
  function fk(c) { return typeof c === "function" ? null : c; }
  function rect(x, y, w, h, c, over) {
    const key = fk(c) !== null && typeof c === "string" ? "r" + TK + [x, y, w, h, c] : null;
    run(key, () => shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c), over);
  }
  function dot(x, y, c) { rect(x, y, 1, 1, c); }
  function cellN(lx, ly, cx, cy, rx, ry) {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
    return nx * nx + ny * ny;
  }
  // 球状の陰影つき楕円
  function ellRaw(cx, cy, rx, ry, rp, x0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof rp === "string") return LC[rp];
      const nz = Math.sqrt(1 - d);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * nz;
      let t = 0.07 + 0.98 * v;
      const rim = nx * 0.6 + ny * 0.8;
      if (rim > 0.45 && nz < 0.5) t += (rim - 0.45) * 0.34;
      return pk(rp, tone(rp.mat, t, lx, ly), x, y);
    });
  }
  function ell(cx, cy, rx, ry, rs, over) {
    const key = typeof rs === "string" ? "e" + TK + [cx, cy, rx, ry, rs] : null;
    run(key, () => ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell")), over);
  }
  function oell(cx, cy, rx, ry, rs, ol, over) {
    const key = typeof rs === "string" ? "o" + TK + [cx, cy, rx, ry, rs, ol] : null;
    run(key, () => {
      if (ol) ellRaw(cx, cy, rx + OLW, ry + OLW, ol);
      ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell"));
    }, over);
  }
  const OLW = 0.55;
  function segRaw(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof c === "function" ? c(lx, ly, px, py, t) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const key = typeof c === "string" ? "s" + TK + [x0, y0, x1, y1, r0, r1, c] : null;
    run(key, () => segRaw(x0, y0, x1, y1, r0, r1, c), over);
  }
  function tubeRaw(x0, y0, x1, y1, r0, r1, rp) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    segRaw(x0, y0, x1, y1, r0, r1, (lx, ly, px, py, t) => {
      const cx = x0 + t * dx, cy = y0 + t * dy, r = (r0 + (r1 - r0) * t) || 1;
      const d = ((lx - cx) * nx + (ly - cy) * ny) / r;
      let v = 0.5 + 0.46 * d - 0.12 * d * d;
      if (d < -0.72) v += (-0.72 - d) * 0.3;
      const X = Math.round(px * Z), Y = Math.round(py * Z);
      return pk(rp, tone(rp.mat, v, lx, ly), X, Y);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, rs, ol, over) {
    const key = "t" + TK + [x0, y0, x1, y1, r0, r1, rs, ol];
    run(key, () => {
      if (ol) segRaw(x0, y0, x1, y1, r0 + OLW, r1 + OLW, ol);
      tubeRaw(x0, y0, x1, y1, r0, r1, ramp(rs, "tube"));
    }, over);
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polyRaw(p, c, pad) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a - pad, b - pad, e + pad, f + pad, (lx, ly, px, py, x, y) =>
      inPoly(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, px, py, x, y) : c) : 0);
  }
  function poly(p, c, over) {
    const key = typeof c === "string" ? "p" + TK + JSON.stringify(p) + c : null;
    run(key, () => polyRaw(p, c, 0), over);
  }
  const OFS8 = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
  // 陰影つき多角形（左上から光が当たる布）
  function cloth(p, rs, ol, over) {
    const key = "c" + TK + JSON.stringify(p) + rs + ol;
    run(key, () => {
      if (ol) for (const o of OFS8) polyRaw(p.map(q => [q[0] + o[0] * OLW, q[1] + o[1] * OLW]), ol, 0);
      let a = 999, b = 999, e = -999, f = -999;
      for (const q of p) {
        if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      }
      const rp = ramp(rs, "cloth");
      polyRaw(p, (lx, ly, px, py, x, y) => {
        const u = (lx - a) / ((e - a) || 1), v = (ly - b) / ((f - b) || 1);
        return pk(rp, tone(rp.mat, 1.06 - 0.72 * u - 0.3 * v, lx, ly), x, y);
      }, 0);
    }, over);
  }

  function glint(x, y, c) { post.push([x + BX, y + BY, 0, c, c]); }
  function sparkle(x, y, r, c, c2) { post.push([x + BX, y + BY, r, c, c2 || c]); }

  // ── 顔・手・足など共通パーツ
  function hand(x, y, r) { oell(x, y, r || 1.8, r || 1.8, "234", "1"); }
  function shoe(x, y, w, h, rs, ol) { oell(x, y, w, h, rs, ol || "K"); }
  function eyes(cx, cy, blink) {
    for (const ex of [cx, cx + 5]) {
      if (blink) {
        seg(ex - 0.1, cy + 2.2, ex + 1, cy + 2.8, 0.4, 0.4, "6");
        seg(ex + 1, cy + 2.8, ex + 2.1, cy + 2.2, 0.4, 0.4, "6");
        continue;
      }
      const ex0 = ex + 1, ey0 = cy + 1.6;
      run("E" + TK + [ex, cy], () => {
        shape(ex0 - 2, ey0 - 2.6, ex0 + 2, ey0 + 2.6, (lx, ly, px, py, x, y) => {
          const nx = (lx - ex0) / 1.6, ny = (ly - ey0) / 2.2, d = nx * nx + ny * ny;
          if (d >= 1) return 0;
          GID = 54;
          let c = LC["6"];
          if (ny > -0.45) {
            const k = cl((ny + 0.45) / 1.2, 0, 1);
            c = mix(mix(LC["6"], LC["0"], 0.55), mix(LC["0"], LC["W"], 0.35), k);
            if (d > 0.62) c = mix(c, LC["6"], 0.55);
          }
          const hx = nx + 0.38, hy = ny + 0.5;
          if (hx * hx * 1.6 + hy * hy < 0.2) { GID = 87; return LC["W"]; }
          const sx = nx - 0.35, sy = ny - 0.62;
          if (sx * sx * 2 + sy * sy < 0.06) { GID = 87; return mix(LC["W"], LC["0"], 0.4); }
          return c;
        });
      });
    }
  }
  function mouth(cx, cy, kind) {
    if (kind === "open") {
      ell(cx + 4.5, cy + 0.6, 1.55, 1.15, "87");
      ell(cx + 4.4, cy + 1.2, 0.8, 0.5, "7");
    } else if (kind === "flat") {
      seg(cx + 3, cy + 0.4, cx + 6, cy + 0.4, 0.45, 0.45, "8");
    } else if (kind === "o") {
      ell(cx + 4, cy + 0.6, 0.9, 1.05, "87");
    } else {
      seg(cx + 2, cy - 0.1, cx + 3.2, cy + 1, 0.42, 0.42, "8");
      seg(cx + 3.2, cy + 1, cx + 4.8, cy + 1, 0.42, 0.42, "8");
      seg(cx + 4.8, cy + 1, cx + 6, cy - 0.1, 0.42, 0.42, "8");
    }
  }
  function blush(cx, cy) {
    for (const bx of [cx - 0.2, cx + 6.8]) {
      run("B" + TK + [bx, cy], () => shape(bx - 2, cy - 1.5, bx + 2, cy + 1.5, (lx, ly, px, py, x, y) => {
        const nx = (lx - bx) / 1.7, ny = (ly - cy - 0.2) / 0.95, d = nx * nx + ny * ny;
        if (d >= 1) return 0;
        GID = 55;
        return (1 - d) * 1.1 > B4[((y & 3) << 2) | (x & 3)] / 16 ? LC["7"] : 0;
      }));
    }
  }
  function head(hx, hy, o) {
    o = o || {};
    if (o.hair) oell(hx - 1, hy - 1, 9.6, 9.2, o.hair, "K");
    oell(hx + 1, hy + 1.5, 8.8, 8.2, o.skin || SK, "1");
    const fx = o.front ? hx - 2 : hx;
    eyes(fx, hy + 1, o.blink);
    blush(fx, hy + 6);
    mouth(fx, hy + 7, o.mouth);
  }
  function legs(pr, sr, d, h) {
    d = d || 0; h = h || 0;
    tube(31, 43, 30 - d, 59 - h, 3, 2.6, pr, "K");
    tube(38, 43, 39 + d, 59, 3, 2.6, pr, "K");
    shoe(29 - d, 61 - h, 4.2, 2.2, sr);
    shoe(41 + d, 61, 4.6, 2.2, sr);
  }
  function arm(sx, sy, ex, ey, hx, hy, rs, o) {
    o = o || {};
    const r = o.r || 2.7;
    tube(sx, sy, ex, ey, r + 0.2, r, rs, o.ol || "K");
    tube(ex, ey, hx, hy, r, r - 0.3, rs, o.ol || "K");
    oell(hx, hy, o.hr || 1.9, o.hr || 1.9, o.hand || "234", o.hol || "1");
  }

  function ink(c, k) { return pack(24 + (c & 255) * k, 14 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) { data[i] = c; continue; }
        let n = g[i - S];
        if (n) { data[i] = ink(n, 0.26); continue; }
        n = g[i - 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + S]; if (n) { data[i] = ink(n, 0.36); continue; }
        data[i] = 0;
      }
    }
    for (const q of post) {
      const X = Math.round((q[0] + 0.5) * Z - 0.5), Y = Math.round((q[1] + 0.5) * Z - 0.5), r = q[2], c1 = LC[q[3]], c2 = LC[q[4]];
      if (r === 0) {
        plot(X, Y, c1); plot(X + 1, Y, c1); plot(X, Y + 1, c1); plot(X + 1, Y + 1, c1);
        continue;
      }
      const L = Math.round(r * Z * 1.15) + 1;
      plot(X, Y, c2); plot(X + 1, Y, c2); plot(X, Y + 1, c2); plot(X + 1, Y + 1, c2);
      for (let k = 1; k <= L; k++) {
        const c = k <= 2 ? c2 : c1;
        plot(X - k, Y, c); plot(X + 1 + k, Y, c); plot(X, Y - k, c); plot(X, Y + 1 + k, c);
        if (k <= L / 2) { plot(X + 1 + k, Y + 1, c); plot(X - k, Y + 1, c); plot(X + 1, Y - k, c); plot(X + 1, Y + 1 + k, c); }
      }
      plot(X - 1, Y - 1, c1); plot(X + 2, Y - 1, c1); plot(X - 1, Y + 2, c1); plot(X + 2, Y + 2, c1);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(0.5 + 0.5 * Math.sin(ph));
    const blink = f === 30 || f === 31;
    const tap = Math.pow(0.5 + 0.5 * Math.sin(ph * 4), 2);
    const ang = -0.55 + 0.32 * tap;
    legs("klm", "stuu");
    xf(0, 0, 0, 0, bob);
    // 奥の手：太陽の札
    arm(29, 28, 25, 33, 22, 33, "abcd");
    tube(22, 34, 21, 42, 0.8, 0.8, "qrr", "K");
    cloth([[10, 20], [26, 20], [26, 34], [10, 34]], "vvvg", "K");
    oell(18, 27, 3.6, 3.6, "nop", "K");
    for (const a of [0, 1, 2, 3, 4, 5, 6, 7]) {
      const t = a * Math.PI / 4;
      dot(Math.round(18 + 5.6 * Math.cos(t)), Math.round(27 + 5.6 * Math.sin(t)), "o");
    }
    dot(17, 26, "p"); 
    hand(22, 33, 1.9);
    cloth([[27, 25], [41, 25], [42, 44], [27, 44]], "abcd", "K");
    cloth([[33, 25], [38, 25], [37, 31], [35, 33]], "efg", "K");
    cloth([[28, 25], [33, 25], [36, 36], [32, 36], [28, 31]], "abcd", "K");
    cloth([[41, 25], [38, 25], [35, 36], [39, 37], [42, 32]], "abcd", "K");
    cloth([[34, 28], [37, 28], [37, 31], [35, 39], [34, 31]], "hij", "K");
    dot(40, 38, "o"); dot(30, 41, "b");
    // 手前の手：指し棒
    arm(39, 28, 44, 33, 47, 30, "abcd");
    xf(ang, 47, 30, 0, bob);
    tube(47, 30, 60, 30, 0.7, 0.7, "kll", "K");
    rect(57, 29, 5, 2, "j"); rect(61, 29, 1, 2, "h");
    xf(0, 0, 0, 0, bob);
    hand(47, 30, 1.9);
    // 頭
    const hx = 34, hy = 15;
    head(hx, hy, { hair: "stu", blink, mouth: "open" });
    cloth([[hx - 9, hy - 1], [hx - 5, hy - 9], [hx + 4, hy - 10], [hx + 10, hy - 4], [hx + 7, hy - 3], [hx + 3, hy - 6], [hx - 2, hy - 4], [hx - 5, hy + 3]], "stu", "K");
    rect(hx, hy - 2, 3, 1, "s"); rect(hx + 5, hy - 2, 3, 1, "s");

  }

  return function(frame = 0) {
    g.fill(0);
    gl.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return weathercaster_hi;
},
function(){
const referee_hi = (() => {
  // スポーツ審判員　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#16141c","b":"#2c2a36","c":"#4a4858","d":"#6c6a7c","e":"#b4b8cc","f":"#d8dcec","g":"#ffffff","h":"#c89a0c","i":"#ffd21c","j":"#fff070","k":"#ffffa8","m":"#8a90a8","n":"#c0c8dc","o":"#f4f8ff","s":"#1c1620","t":"#34283a","u":"#503e56"});
  const N = 48;
  const MAT = {};
  const S = 164, Z = S / 76, BX = 4, BY = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const gl = new Uint8Array(S * S);
  const post = [];
  const SK = "334445";

  function pack(r, gg, b) { return (0xff000000 | (r & 255) | ((gg & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const LC = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    LC[k] = pack(n >> 16, n >> 8, n);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 暗→明の文字列を滑らかな段階色に展開する
  const KR = 20, RC = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function ramp(s, op) {
    const key = s + "|" + (op || "");
    let r = RC[key];
    if (r) return r;
    const n = s.length, c = new Uint32Array(KR), id = new Uint8Array(KR);
    for (let i = 0; i < KR; i++) {
      const f = n > 1 ? (i / (KR - 1)) * (n - 1) : 0;
      const k = Math.min(Math.max(n - 2, 0), f | 0);
      c[i] = n > 1 ? mix(LC[s[k]], LC[s[k + 1]], f - k) : LC[s[0]];
      id[i] = s.charCodeAt(Math.round(f));
    }
    let mat = MAT[s];
    if (!mat) mat = /^[0-9]+$/.test(s) ? "skin" : (op === "cloth" || op === "tube") ? "cloth" : "soft";
    return (RC[key] = { c, id, mat });
  }
  let GID = 0;
  function pk(r, t, x, y, d) {
    let k = Math.floor((t + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * (d || 0.07)) * (KR - 1) + 0.5);
    k = k < 0 ? 0 : k >= KR ? KR - 1 : k;
    GID = r.id[k];
    return r.c[k];
  }
  // 素材ごとの質感（布の織り目・髪の流れ・金属の筋など）
  function tone(m, t, lx, ly) {
    if (m === "cloth") {
      t += (vn(lx * 0.33 + 3, ly * 0.33 + 1) - 0.5) * 0.16;
      if (Math.abs(vn(lx * 0.21 + 9, ly * 0.27 + 5) - 0.5) < 0.026) t -= 0.12;
      t += ((Math.floor(lx * 1.1) + Math.floor(ly * 1.1)) & 1) ? 0.02 : -0.02;
    } else if (m === "hair") {
      t += (vn(lx * 1.25, ly * 0.2) - 0.5) * 0.36;
    } else if (m === "metal") {
      t = (t - 0.5) * 1.3 + 0.5 + (vn(lx * 0.12, ly * 1.7) - 0.5) * 0.12;
    } else if (m === "skin") {
      t += (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.05;
    } else if (m === "wood") {
      t += Math.sin((ly + 2.6 * vn(lx * 0.18, ly * 0.2)) * 2.3) * 0.07 + (vn(lx * 0.15, ly * 1.5) - 0.5) * 0.1;
    } else if (m === "leather") {
      t += (vn(lx * 0.9, ly * 0.9) - 0.5) * 0.14;
    } else if (m === "stone") {
      t += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.22 + (h2(Math.floor(lx * 1.4), Math.floor(ly * 1.4)) - 0.5) * 0.08;
    } else if (m === "fur") {
      t += (vn(lx * 0.8, ly * 0.9) - 0.5) * 0.32;
    } else if (m === "gloss") {
      t += (vn(lx * 0.3, ly * 0.3) - 0.5) * 0.04;
    } else {
      t += (vn(lx * 0.45, ly * 0.45) - 0.5) * 0.07;
    }
    return t;
  }

  // ── 描画命令の結果を使い回す（同じ形・同じ位置なら再計算しない）
  const cache = new Map();
  let rec = null, CA = 1, SA = 0, OX = 0, OY = 0, TX = BX, TY = BY, TK = "";
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + BX; TY = (ty || 0) + BY;
    TK = CA + "," + SA + "," + OX + "," + OY + "," + TX + "," + TY;
  }
  const OVT = {};
  function ovt(s) {
    let t = OVT[s];
    if (!t) { t = OVT[s] = new Uint8Array(128); for (let i = 0; i < s.length; i++) t[s.charCodeAt(i)] = 1; }
    return t;
  }
  function run(key, raster, over) {
    let e = key ? cache.get(key) : null;
    if (!e) {
      rec = [[], [], []];
      raster();
      e = { i: Int32Array.from(rec[0]), c: Uint32Array.from(rec[1]), d: Uint8Array.from(rec[2]) };
      rec = null;
      if (key) cache.set(key, e);
    }
    const I = e.i, C = e.c, D = e.d, n = I.length;
    if (!over) {
      for (let k = 0; k < n; k++) { const j = I[k]; g[j] = C[k]; gl[j] = D[k]; }
    } else {
      const T = ovt(over);
      for (let k = 0; k < n; k++) { const j = I[k]; if (T[gl[j]]) { g[j] = C[k]; gl[j] = D[k]; } }
    }
  }
  function conv(c) {
    if (typeof c === "string") { GID = c.charCodeAt(0); return LC[c] || 0; }
    return c || 0;
  }
  // 局所座標の矩形内を画素ごとに塗る。fn(lx,ly,px,py,x,y) は色(文字か数値)を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z - 0.5) - 1), xb = Math.min(S - 1, Math.ceil((e + 1) * Z - 0.5) + 1);
    const ya = Math.max(0, Math.floor(b * Z - 0.5) - 1), yb = Math.min(S - 1, Math.ceil((f + 1) * Z - 0.5) + 1);
    const lx0 = x0 - 0.5, lx1 = x1 + 0.5, ly0 = y0 - 0.5, ly1 = y1 + 0.5;
    const R0 = rec[0], R1 = rec[1], R2 = rec[2];
    for (let y = ya; y <= yb; y++) {
      const py = (y + 0.5) / Z - 0.5, dy = py - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const px = (x + 0.5) / Z - 0.5, dx = px - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < lx0 || lx > lx1 || ly < ly0 || ly > ly1) continue;
        GID = 0;
        const c = conv(fn(lx, ly, px, py, x, y));
        if (c) { R0.push(y * S + x); R1.push(c); R2.push(GID); }
      }
    }
  }
  function fk(c) { return typeof c === "function" ? null : c; }
  function rect(x, y, w, h, c, over) {
    const key = fk(c) !== null && typeof c === "string" ? "r" + TK + [x, y, w, h, c] : null;
    run(key, () => shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c), over);
  }
  function dot(x, y, c) { rect(x, y, 1, 1, c); }
  function cellN(lx, ly, cx, cy, rx, ry) {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
    return nx * nx + ny * ny;
  }
  // 球状の陰影つき楕円
  function ellRaw(cx, cy, rx, ry, rp, x0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof rp === "string") return LC[rp];
      const nz = Math.sqrt(1 - d);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * nz;
      let t = 0.07 + 0.98 * v;
      const rim = nx * 0.6 + ny * 0.8;
      if (rim > 0.45 && nz < 0.5) t += (rim - 0.45) * 0.34;
      return pk(rp, tone(rp.mat, t, lx, ly), x, y);
    });
  }
  function ell(cx, cy, rx, ry, rs, over) {
    const key = typeof rs === "string" ? "e" + TK + [cx, cy, rx, ry, rs] : null;
    run(key, () => ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell")), over);
  }
  function oell(cx, cy, rx, ry, rs, ol, over) {
    const key = typeof rs === "string" ? "o" + TK + [cx, cy, rx, ry, rs, ol] : null;
    run(key, () => {
      if (ol) ellRaw(cx, cy, rx + OLW, ry + OLW, ol);
      ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell"));
    }, over);
  }
  const OLW = 0.55;
  function segRaw(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof c === "function" ? c(lx, ly, px, py, t) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const key = typeof c === "string" ? "s" + TK + [x0, y0, x1, y1, r0, r1, c] : null;
    run(key, () => segRaw(x0, y0, x1, y1, r0, r1, c), over);
  }
  function tubeRaw(x0, y0, x1, y1, r0, r1, rp) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    segRaw(x0, y0, x1, y1, r0, r1, (lx, ly, px, py, t) => {
      const cx = x0 + t * dx, cy = y0 + t * dy, r = (r0 + (r1 - r0) * t) || 1;
      const d = ((lx - cx) * nx + (ly - cy) * ny) / r;
      let v = 0.5 + 0.46 * d - 0.12 * d * d;
      if (d < -0.72) v += (-0.72 - d) * 0.3;
      const X = Math.round(px * Z), Y = Math.round(py * Z);
      return pk(rp, tone(rp.mat, v, lx, ly), X, Y);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, rs, ol, over) {
    const key = "t" + TK + [x0, y0, x1, y1, r0, r1, rs, ol];
    run(key, () => {
      if (ol) segRaw(x0, y0, x1, y1, r0 + OLW, r1 + OLW, ol);
      tubeRaw(x0, y0, x1, y1, r0, r1, ramp(rs, "tube"));
    }, over);
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polyRaw(p, c, pad) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a - pad, b - pad, e + pad, f + pad, (lx, ly, px, py, x, y) =>
      inPoly(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, px, py, x, y) : c) : 0);
  }
  function poly(p, c, over) {
    const key = typeof c === "string" ? "p" + TK + JSON.stringify(p) + c : null;
    run(key, () => polyRaw(p, c, 0), over);
  }
  const OFS8 = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
  // 陰影つき多角形（左上から光が当たる布）
  function cloth(p, rs, ol, over) {
    const key = "c" + TK + JSON.stringify(p) + rs + ol;
    run(key, () => {
      if (ol) for (const o of OFS8) polyRaw(p.map(q => [q[0] + o[0] * OLW, q[1] + o[1] * OLW]), ol, 0);
      let a = 999, b = 999, e = -999, f = -999;
      for (const q of p) {
        if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      }
      const rp = ramp(rs, "cloth");
      polyRaw(p, (lx, ly, px, py, x, y) => {
        const u = (lx - a) / ((e - a) || 1), v = (ly - b) / ((f - b) || 1);
        return pk(rp, tone(rp.mat, 1.06 - 0.72 * u - 0.3 * v, lx, ly), x, y);
      }, 0);
    }, over);
  }

  function glint(x, y, c) { post.push([x + BX, y + BY, 0, c, c]); }
  function sparkle(x, y, r, c, c2) { post.push([x + BX, y + BY, r, c, c2 || c]); }

  // ── 顔・手・足など共通パーツ
  function hand(x, y, r) { oell(x, y, r || 1.8, r || 1.8, "234", "1"); }
  function shoe(x, y, w, h, rs, ol) { oell(x, y, w, h, rs, ol || "K"); }
  function eyes(cx, cy, blink) {
    for (const ex of [cx, cx + 5]) {
      if (blink) {
        seg(ex - 0.1, cy + 2.2, ex + 1, cy + 2.8, 0.4, 0.4, "6");
        seg(ex + 1, cy + 2.8, ex + 2.1, cy + 2.2, 0.4, 0.4, "6");
        continue;
      }
      const ex0 = ex + 1, ey0 = cy + 1.6;
      run("E" + TK + [ex, cy], () => {
        shape(ex0 - 2, ey0 - 2.6, ex0 + 2, ey0 + 2.6, (lx, ly, px, py, x, y) => {
          const nx = (lx - ex0) / 1.6, ny = (ly - ey0) / 2.2, d = nx * nx + ny * ny;
          if (d >= 1) return 0;
          GID = 54;
          let c = LC["6"];
          if (ny > -0.45) {
            const k = cl((ny + 0.45) / 1.2, 0, 1);
            c = mix(mix(LC["6"], LC["0"], 0.55), mix(LC["0"], LC["W"], 0.35), k);
            if (d > 0.62) c = mix(c, LC["6"], 0.55);
          }
          const hx = nx + 0.38, hy = ny + 0.5;
          if (hx * hx * 1.6 + hy * hy < 0.2) { GID = 87; return LC["W"]; }
          const sx = nx - 0.35, sy = ny - 0.62;
          if (sx * sx * 2 + sy * sy < 0.06) { GID = 87; return mix(LC["W"], LC["0"], 0.4); }
          return c;
        });
      });
    }
  }
  function mouth(cx, cy, kind) {
    if (kind === "open") {
      ell(cx + 4.5, cy + 0.6, 1.55, 1.15, "87");
      ell(cx + 4.4, cy + 1.2, 0.8, 0.5, "7");
    } else if (kind === "flat") {
      seg(cx + 3, cy + 0.4, cx + 6, cy + 0.4, 0.45, 0.45, "8");
    } else if (kind === "o") {
      ell(cx + 4, cy + 0.6, 0.9, 1.05, "87");
    } else {
      seg(cx + 2, cy - 0.1, cx + 3.2, cy + 1, 0.42, 0.42, "8");
      seg(cx + 3.2, cy + 1, cx + 4.8, cy + 1, 0.42, 0.42, "8");
      seg(cx + 4.8, cy + 1, cx + 6, cy - 0.1, 0.42, 0.42, "8");
    }
  }
  function blush(cx, cy) {
    for (const bx of [cx - 0.2, cx + 6.8]) {
      run("B" + TK + [bx, cy], () => shape(bx - 2, cy - 1.5, bx + 2, cy + 1.5, (lx, ly, px, py, x, y) => {
        const nx = (lx - bx) / 1.7, ny = (ly - cy - 0.2) / 0.95, d = nx * nx + ny * ny;
        if (d >= 1) return 0;
        GID = 55;
        return (1 - d) * 1.1 > B4[((y & 3) << 2) | (x & 3)] / 16 ? LC["7"] : 0;
      }));
    }
  }
  function head(hx, hy, o) {
    o = o || {};
    if (o.hair) oell(hx - 1, hy - 1, 9.6, 9.2, o.hair, "K");
    oell(hx + 1, hy + 1.5, 8.8, 8.2, o.skin || SK, "1");
    const fx = o.front ? hx - 2 : hx;
    eyes(fx, hy + 1, o.blink);
    blush(fx, hy + 6);
    mouth(fx, hy + 7, o.mouth);
  }
  function legs(pr, sr, d, h) {
    d = d || 0; h = h || 0;
    tube(31, 43, 30 - d, 59 - h, 3, 2.6, pr, "K");
    tube(38, 43, 39 + d, 59, 3, 2.6, pr, "K");
    shoe(29 - d, 61 - h, 4.2, 2.2, sr);
    shoe(41 + d, 61, 4.6, 2.2, sr);
  }
  function arm(sx, sy, ex, ey, hx, hy, rs, o) {
    o = o || {};
    const r = o.r || 2.7;
    tube(sx, sy, ex, ey, r + 0.2, r, rs, o.ol || "K");
    tube(ex, ey, hx, hy, r, r - 0.3, rs, o.ol || "K");
    oell(hx, hy, o.hr || 1.9, o.hr || 1.9, o.hand || "234", o.hol || "1");
  }

  function ink(c, k) { return pack(24 + (c & 255) * k, 14 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) { data[i] = c; continue; }
        let n = g[i - S];
        if (n) { data[i] = ink(n, 0.26); continue; }
        n = g[i - 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + S]; if (n) { data[i] = ink(n, 0.36); continue; }
        data[i] = 0;
      }
    }
    for (const q of post) {
      const X = Math.round((q[0] + 0.5) * Z - 0.5), Y = Math.round((q[1] + 0.5) * Z - 0.5), r = q[2], c1 = LC[q[3]], c2 = LC[q[4]];
      if (r === 0) {
        plot(X, Y, c1); plot(X + 1, Y, c1); plot(X, Y + 1, c1); plot(X + 1, Y + 1, c1);
        continue;
      }
      const L = Math.round(r * Z * 1.15) + 1;
      plot(X, Y, c2); plot(X + 1, Y, c2); plot(X, Y + 1, c2); plot(X + 1, Y + 1, c2);
      for (let k = 1; k <= L; k++) {
        const c = k <= 2 ? c2 : c1;
        plot(X - k, Y, c); plot(X + 1 + k, Y, c); plot(X, Y - k, c); plot(X, Y + 1 + k, c);
        if (k <= L / 2) { plot(X + 1 + k, Y + 1, c); plot(X - k, Y + 1, c); plot(X + 1, Y - k, c); plot(X + 1, Y + 1 + k, c); }
      }
      plot(X - 1, Y - 1, c1); plot(X + 2, Y - 1, c1); plot(X - 1, Y + 2, c1); plot(X + 2, Y + 2, c1);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(0.5 + 0.5 * Math.sin(ph));
    const blink = f === 30 || f === 31;
    const up = Math.round(2 * Math.max(0, Math.sin(ph * 3)));
    const swing = Math.round(Math.sin(ph * 3 - 1));
    legs("abcc", "abcd");
    rect(28, 54, 5, 5, "g"); rect(37, 54, 5, 5, "g");
    legs("abcc", "abcd");
    xf(0, 0, 0, 0, bob);
    arm(29, 28, 28, 36, 30, 42, "efg");
    cloth([[27, 25], [41, 25], [42, 44], [27, 44]], "efg", "K");
    poly([[27, 25], [41, 25], [42, 44], [27, 44]], (lx, ly, x) => (x % 4 < 2 ? "a" : "g"), "efg");
    rect(27, 41, 15, 3, "b");
    // 襟と笛
    poly([[31, 24], [37, 24], [35, 29]], "g");
    seg(32, 25, 36, 32, 0.4, 0.4, "m");
    oell(36, 33 + swing, 2.2, 1.8, "mno", "K");
    // 腕：イエローカードを高く掲げる
    arm(39, 28, 46, 22, 49, 13 - up, "efg");
    cloth([[45, 3 - up + 4], [53, 3 - up + 4], [53, 13 - up], [45, 13 - up]], "hijk", "K");
    rect(46, 5 - up + 4, 1, 6, "k");
    hand(49, 13 - up, 1.9);
    // 頭
    const hx = 34, hy = 15;
    head(hx, hy, { hair: "stu", blink, mouth: "flat" });
    cloth([[hx - 9, hy - 1], [hx - 5, hy - 9], [hx + 4, hy - 10], [hx + 10, hy - 4], [hx + 7, hy - 3], [hx + 3, hy - 6], [hx - 2, hy - 4], [hx - 5, hy + 3]], "stu", "K");
    rect(hx, hy - 2, 3, 1, "s"); rect(hx + 5, hy - 2, 3, 1, "s");

  }

  return function(frame = 0) {
    g.fill(0);
    gl.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return referee_hi;
},
function(){
const figureskater_hi = (() => {
  // フィギュアスケーター　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#2c7ab8","b":"#4aa4e0","c":"#82ccf4","d":"#c8f0ff","e":"#b4b8d0","f":"#dce0f0","g":"#ffffff","h":"#6a7088","i":"#a4abc4","j":"#e6ecfa","s":"#5a2c1c","t":"#84462c","u":"#aa6a40","v":"#ffd8a0","m":"#ffe878","n":"#ffffff"});
  const N = 48;
  const MAT = {};
  const S = 164, Z = S / 76, BX = 4, BY = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const gl = new Uint8Array(S * S);
  const post = [];
  const SK = "334445";

  function pack(r, gg, b) { return (0xff000000 | (r & 255) | ((gg & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const LC = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    LC[k] = pack(n >> 16, n >> 8, n);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 暗→明の文字列を滑らかな段階色に展開する
  const KR = 20, RC = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function ramp(s, op) {
    const key = s + "|" + (op || "");
    let r = RC[key];
    if (r) return r;
    const n = s.length, c = new Uint32Array(KR), id = new Uint8Array(KR);
    for (let i = 0; i < KR; i++) {
      const f = n > 1 ? (i / (KR - 1)) * (n - 1) : 0;
      const k = Math.min(Math.max(n - 2, 0), f | 0);
      c[i] = n > 1 ? mix(LC[s[k]], LC[s[k + 1]], f - k) : LC[s[0]];
      id[i] = s.charCodeAt(Math.round(f));
    }
    let mat = MAT[s];
    if (!mat) mat = /^[0-9]+$/.test(s) ? "skin" : (op === "cloth" || op === "tube") ? "cloth" : "soft";
    return (RC[key] = { c, id, mat });
  }
  let GID = 0;
  function pk(r, t, x, y, d) {
    let k = Math.floor((t + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * (d || 0.07)) * (KR - 1) + 0.5);
    k = k < 0 ? 0 : k >= KR ? KR - 1 : k;
    GID = r.id[k];
    return r.c[k];
  }
  // 素材ごとの質感（布の織り目・髪の流れ・金属の筋など）
  function tone(m, t, lx, ly) {
    if (m === "cloth") {
      t += (vn(lx * 0.33 + 3, ly * 0.33 + 1) - 0.5) * 0.16;
      if (Math.abs(vn(lx * 0.21 + 9, ly * 0.27 + 5) - 0.5) < 0.026) t -= 0.12;
      t += ((Math.floor(lx * 1.1) + Math.floor(ly * 1.1)) & 1) ? 0.02 : -0.02;
    } else if (m === "hair") {
      t += (vn(lx * 1.25, ly * 0.2) - 0.5) * 0.36;
    } else if (m === "metal") {
      t = (t - 0.5) * 1.3 + 0.5 + (vn(lx * 0.12, ly * 1.7) - 0.5) * 0.12;
    } else if (m === "skin") {
      t += (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.05;
    } else if (m === "wood") {
      t += Math.sin((ly + 2.6 * vn(lx * 0.18, ly * 0.2)) * 2.3) * 0.07 + (vn(lx * 0.15, ly * 1.5) - 0.5) * 0.1;
    } else if (m === "leather") {
      t += (vn(lx * 0.9, ly * 0.9) - 0.5) * 0.14;
    } else if (m === "stone") {
      t += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.22 + (h2(Math.floor(lx * 1.4), Math.floor(ly * 1.4)) - 0.5) * 0.08;
    } else if (m === "fur") {
      t += (vn(lx * 0.8, ly * 0.9) - 0.5) * 0.32;
    } else if (m === "gloss") {
      t += (vn(lx * 0.3, ly * 0.3) - 0.5) * 0.04;
    } else {
      t += (vn(lx * 0.45, ly * 0.45) - 0.5) * 0.07;
    }
    return t;
  }

  // ── 描画命令の結果を使い回す（同じ形・同じ位置なら再計算しない）
  const cache = new Map();
  let rec = null, CA = 1, SA = 0, OX = 0, OY = 0, TX = BX, TY = BY, TK = "";
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + BX; TY = (ty || 0) + BY;
    TK = CA + "," + SA + "," + OX + "," + OY + "," + TX + "," + TY;
  }
  const OVT = {};
  function ovt(s) {
    let t = OVT[s];
    if (!t) { t = OVT[s] = new Uint8Array(128); for (let i = 0; i < s.length; i++) t[s.charCodeAt(i)] = 1; }
    return t;
  }
  function run(key, raster, over) {
    let e = key ? cache.get(key) : null;
    if (!e) {
      rec = [[], [], []];
      raster();
      e = { i: Int32Array.from(rec[0]), c: Uint32Array.from(rec[1]), d: Uint8Array.from(rec[2]) };
      rec = null;
      if (key) cache.set(key, e);
    }
    const I = e.i, C = e.c, D = e.d, n = I.length;
    if (!over) {
      for (let k = 0; k < n; k++) { const j = I[k]; g[j] = C[k]; gl[j] = D[k]; }
    } else {
      const T = ovt(over);
      for (let k = 0; k < n; k++) { const j = I[k]; if (T[gl[j]]) { g[j] = C[k]; gl[j] = D[k]; } }
    }
  }
  function conv(c) {
    if (typeof c === "string") { GID = c.charCodeAt(0); return LC[c] || 0; }
    return c || 0;
  }
  // 局所座標の矩形内を画素ごとに塗る。fn(lx,ly,px,py,x,y) は色(文字か数値)を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z - 0.5) - 1), xb = Math.min(S - 1, Math.ceil((e + 1) * Z - 0.5) + 1);
    const ya = Math.max(0, Math.floor(b * Z - 0.5) - 1), yb = Math.min(S - 1, Math.ceil((f + 1) * Z - 0.5) + 1);
    const lx0 = x0 - 0.5, lx1 = x1 + 0.5, ly0 = y0 - 0.5, ly1 = y1 + 0.5;
    const R0 = rec[0], R1 = rec[1], R2 = rec[2];
    for (let y = ya; y <= yb; y++) {
      const py = (y + 0.5) / Z - 0.5, dy = py - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const px = (x + 0.5) / Z - 0.5, dx = px - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < lx0 || lx > lx1 || ly < ly0 || ly > ly1) continue;
        GID = 0;
        const c = conv(fn(lx, ly, px, py, x, y));
        if (c) { R0.push(y * S + x); R1.push(c); R2.push(GID); }
      }
    }
  }
  function fk(c) { return typeof c === "function" ? null : c; }
  function rect(x, y, w, h, c, over) {
    const key = fk(c) !== null && typeof c === "string" ? "r" + TK + [x, y, w, h, c] : null;
    run(key, () => shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c), over);
  }
  function dot(x, y, c) { rect(x, y, 1, 1, c); }
  function cellN(lx, ly, cx, cy, rx, ry) {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
    return nx * nx + ny * ny;
  }
  // 球状の陰影つき楕円
  function ellRaw(cx, cy, rx, ry, rp, x0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof rp === "string") return LC[rp];
      const nz = Math.sqrt(1 - d);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * nz;
      let t = 0.07 + 0.98 * v;
      const rim = nx * 0.6 + ny * 0.8;
      if (rim > 0.45 && nz < 0.5) t += (rim - 0.45) * 0.34;
      return pk(rp, tone(rp.mat, t, lx, ly), x, y);
    });
  }
  function ell(cx, cy, rx, ry, rs, over) {
    const key = typeof rs === "string" ? "e" + TK + [cx, cy, rx, ry, rs] : null;
    run(key, () => ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell")), over);
  }
  function oell(cx, cy, rx, ry, rs, ol, over) {
    const key = typeof rs === "string" ? "o" + TK + [cx, cy, rx, ry, rs, ol] : null;
    run(key, () => {
      if (ol) ellRaw(cx, cy, rx + OLW, ry + OLW, ol);
      ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell"));
    }, over);
  }
  const OLW = 0.55;
  function segRaw(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof c === "function" ? c(lx, ly, px, py, t) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const key = typeof c === "string" ? "s" + TK + [x0, y0, x1, y1, r0, r1, c] : null;
    run(key, () => segRaw(x0, y0, x1, y1, r0, r1, c), over);
  }
  function tubeRaw(x0, y0, x1, y1, r0, r1, rp) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    segRaw(x0, y0, x1, y1, r0, r1, (lx, ly, px, py, t) => {
      const cx = x0 + t * dx, cy = y0 + t * dy, r = (r0 + (r1 - r0) * t) || 1;
      const d = ((lx - cx) * nx + (ly - cy) * ny) / r;
      let v = 0.5 + 0.46 * d - 0.12 * d * d;
      if (d < -0.72) v += (-0.72 - d) * 0.3;
      const X = Math.round(px * Z), Y = Math.round(py * Z);
      return pk(rp, tone(rp.mat, v, lx, ly), X, Y);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, rs, ol, over) {
    const key = "t" + TK + [x0, y0, x1, y1, r0, r1, rs, ol];
    run(key, () => {
      if (ol) segRaw(x0, y0, x1, y1, r0 + OLW, r1 + OLW, ol);
      tubeRaw(x0, y0, x1, y1, r0, r1, ramp(rs, "tube"));
    }, over);
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polyRaw(p, c, pad) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a - pad, b - pad, e + pad, f + pad, (lx, ly, px, py, x, y) =>
      inPoly(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, px, py, x, y) : c) : 0);
  }
  function poly(p, c, over) {
    const key = typeof c === "string" ? "p" + TK + JSON.stringify(p) + c : null;
    run(key, () => polyRaw(p, c, 0), over);
  }
  const OFS8 = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
  // 陰影つき多角形（左上から光が当たる布）
  function cloth(p, rs, ol, over) {
    const key = "c" + TK + JSON.stringify(p) + rs + ol;
    run(key, () => {
      if (ol) for (const o of OFS8) polyRaw(p.map(q => [q[0] + o[0] * OLW, q[1] + o[1] * OLW]), ol, 0);
      let a = 999, b = 999, e = -999, f = -999;
      for (const q of p) {
        if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      }
      const rp = ramp(rs, "cloth");
      polyRaw(p, (lx, ly, px, py, x, y) => {
        const u = (lx - a) / ((e - a) || 1), v = (ly - b) / ((f - b) || 1);
        return pk(rp, tone(rp.mat, 1.06 - 0.72 * u - 0.3 * v, lx, ly), x, y);
      }, 0);
    }, over);
  }

  function glint(x, y, c) { post.push([x + BX, y + BY, 0, c, c]); }
  function sparkle(x, y, r, c, c2) { post.push([x + BX, y + BY, r, c, c2 || c]); }

  // ── 顔・手・足など共通パーツ
  function hand(x, y, r) { oell(x, y, r || 1.8, r || 1.8, "234", "1"); }
  function shoe(x, y, w, h, rs, ol) { oell(x, y, w, h, rs, ol || "K"); }
  function eyes(cx, cy, blink) {
    for (const ex of [cx, cx + 5]) {
      if (blink) {
        seg(ex - 0.1, cy + 2.2, ex + 1, cy + 2.8, 0.4, 0.4, "6");
        seg(ex + 1, cy + 2.8, ex + 2.1, cy + 2.2, 0.4, 0.4, "6");
        continue;
      }
      const ex0 = ex + 1, ey0 = cy + 1.6;
      run("E" + TK + [ex, cy], () => {
        shape(ex0 - 2, ey0 - 2.6, ex0 + 2, ey0 + 2.6, (lx, ly, px, py, x, y) => {
          const nx = (lx - ex0) / 1.6, ny = (ly - ey0) / 2.2, d = nx * nx + ny * ny;
          if (d >= 1) return 0;
          GID = 54;
          let c = LC["6"];
          if (ny > -0.45) {
            const k = cl((ny + 0.45) / 1.2, 0, 1);
            c = mix(mix(LC["6"], LC["0"], 0.55), mix(LC["0"], LC["W"], 0.35), k);
            if (d > 0.62) c = mix(c, LC["6"], 0.55);
          }
          const hx = nx + 0.38, hy = ny + 0.5;
          if (hx * hx * 1.6 + hy * hy < 0.2) { GID = 87; return LC["W"]; }
          const sx = nx - 0.35, sy = ny - 0.62;
          if (sx * sx * 2 + sy * sy < 0.06) { GID = 87; return mix(LC["W"], LC["0"], 0.4); }
          return c;
        });
      });
    }
  }
  function mouth(cx, cy, kind) {
    if (kind === "open") {
      ell(cx + 4.5, cy + 0.6, 1.55, 1.15, "87");
      ell(cx + 4.4, cy + 1.2, 0.8, 0.5, "7");
    } else if (kind === "flat") {
      seg(cx + 3, cy + 0.4, cx + 6, cy + 0.4, 0.45, 0.45, "8");
    } else if (kind === "o") {
      ell(cx + 4, cy + 0.6, 0.9, 1.05, "87");
    } else {
      seg(cx + 2, cy - 0.1, cx + 3.2, cy + 1, 0.42, 0.42, "8");
      seg(cx + 3.2, cy + 1, cx + 4.8, cy + 1, 0.42, 0.42, "8");
      seg(cx + 4.8, cy + 1, cx + 6, cy - 0.1, 0.42, 0.42, "8");
    }
  }
  function blush(cx, cy) {
    for (const bx of [cx - 0.2, cx + 6.8]) {
      run("B" + TK + [bx, cy], () => shape(bx - 2, cy - 1.5, bx + 2, cy + 1.5, (lx, ly, px, py, x, y) => {
        const nx = (lx - bx) / 1.7, ny = (ly - cy - 0.2) / 0.95, d = nx * nx + ny * ny;
        if (d >= 1) return 0;
        GID = 55;
        return (1 - d) * 1.1 > B4[((y & 3) << 2) | (x & 3)] / 16 ? LC["7"] : 0;
      }));
    }
  }
  function head(hx, hy, o) {
    o = o || {};
    if (o.hair) oell(hx - 1, hy - 1, 9.6, 9.2, o.hair, "K");
    oell(hx + 1, hy + 1.5, 8.8, 8.2, o.skin || SK, "1");
    const fx = o.front ? hx - 2 : hx;
    eyes(fx, hy + 1, o.blink);
    blush(fx, hy + 6);
    mouth(fx, hy + 7, o.mouth);
  }
  function legs(pr, sr, d, h) {
    d = d || 0; h = h || 0;
    tube(31, 43, 30 - d, 59 - h, 3, 2.6, pr, "K");
    tube(38, 43, 39 + d, 59, 3, 2.6, pr, "K");
    shoe(29 - d, 61 - h, 4.2, 2.2, sr);
    shoe(41 + d, 61, 4.6, 2.2, sr);
  }
  function arm(sx, sy, ex, ey, hx, hy, rs, o) {
    o = o || {};
    const r = o.r || 2.7;
    tube(sx, sy, ex, ey, r + 0.2, r, rs, o.ol || "K");
    tube(ex, ey, hx, hy, r, r - 0.3, rs, o.ol || "K");
    oell(hx, hy, o.hr || 1.9, o.hr || 1.9, o.hand || "234", o.hol || "1");
  }

  function ink(c, k) { return pack(24 + (c & 255) * k, 14 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) { data[i] = c; continue; }
        let n = g[i - S];
        if (n) { data[i] = ink(n, 0.26); continue; }
        n = g[i - 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + S]; if (n) { data[i] = ink(n, 0.36); continue; }
        data[i] = 0;
      }
    }
    for (const q of post) {
      const X = Math.round((q[0] + 0.5) * Z - 0.5), Y = Math.round((q[1] + 0.5) * Z - 0.5), r = q[2], c1 = LC[q[3]], c2 = LC[q[4]];
      if (r === 0) {
        plot(X, Y, c1); plot(X + 1, Y, c1); plot(X, Y + 1, c1); plot(X + 1, Y + 1, c1);
        continue;
      }
      const L = Math.round(r * Z * 1.15) + 1;
      plot(X, Y, c2); plot(X + 1, Y, c2); plot(X, Y + 1, c2); plot(X + 1, Y + 1, c2);
      for (let k = 1; k <= L; k++) {
        const c = k <= 2 ? c2 : c1;
        plot(X - k, Y, c); plot(X + 1 + k, Y, c); plot(X, Y - k, c); plot(X, Y + 1 + k, c);
        if (k <= L / 2) { plot(X + 1 + k, Y + 1, c); plot(X - k, Y + 1, c); plot(X + 1, Y - k, c); plot(X + 1, Y + 1 + k, c); }
      }
      plot(X - 1, Y - 1, c1); plot(X + 2, Y - 1, c1); plot(X - 1, Y + 2, c1); plot(X + 2, Y + 2, c1);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(0.5 + 0.5 * Math.sin(ph));
    const blink = f === 30 || f === 31;
    const arms = Math.sin(ph) * 1.6;
    const legUp = Math.round(Math.sin(ph) * 1.5);
    const sp = (a) => Math.sin(ph * 2 + a) > 0.5;
    xf(0, 0, 0, 0, bob);
    // 後ろへ伸ばした脚（弧を描いて高く上げる）
    tube(31, 41, 21, 41 - legUp, 3, 2.4, "vvwx".replace(/w/g, "4").replace(/x/g, "5").replace(/v/g, "3"), "1");
    tube(21, 41 - legUp, 12, 35 - legUp, 2.4, 1.9, "3445", "1");
    cloth([[8, 31 - legUp], [16, 34 - legUp], [14, 40 - legUp], [8, 38 - legUp]], "efg", "K");
    tube(9, 40 - legUp, 3 + 2, 29 - legUp, 0.6, 0.4, "hij", "K");
    // 後ろの腕
    tube(31, 28, 22, 24 + Math.round(arms), 2.4, 2, "3445", "1");
    tube(22, 24 + Math.round(arms), 13, 18 + Math.round(arms), 2, 1.7, "3445", "1");
    hand(12, 17 + Math.round(arms), 1.7);
    // 軸足
    tube(36, 42, 38, 59, 3, 2.6, "3445", "1");
    cloth([[33, 55], [43, 55], [44, 60], [33, 60]], "efg", "K");
    cloth([[31, 61], [48, 61], [48, 63], [31, 63]], "hij", "K");
    rect(31, 63, 18, 1, "K");
    // 胴とスカート
    cloth([[30, 26], [41, 25], [42, 40], [31, 41]], "abcd", "K");
    cloth([[29, 39], [43, 38], [51, 47], [24, 48], [26, 43]], "abcd", "K");
    for (let x = 25; x <= 50; x++) dot(x, 47 + (x < 30 || x > 44 ? 0 : -1), x % 2 ? "d" : "c");
    // 衣装のきらめき
    if (sp(0)) { dot(34, 31, "n"); dot(38, 43, "n"); }
    if (sp(2)) { dot(31, 36, "m"); dot(46, 45, "n"); dot(28, 45, "m"); }
    if (sp(4)) { dot(37, 28, "n"); dot(40, 40, "m"); dot(36, 46, "n"); }
    sparkle(26 + (f >> 2) % 5, 49, 1, "n", "n");
    // 手前の腕（前方へしなやかに）
    tube(39, 28, 48, 25 - Math.round(arms), 2.4, 2, "3445", "1");
    tube(48, 25 - Math.round(arms), 57, 21 - Math.round(arms), 2, 1.7, "3445", "1");
    hand(58, 20 - Math.round(arms), 1.7);
    // 頭
    const hx = 37, hy = 15;
    oell(hx - 10, hy - 3, 3.2, 3.2, "stu", "K");
    head(hx, hy, { hair: "stu", blink, mouth: "smile" });
    cloth([[hx - 9, hy - 1], [hx - 5, hy - 9], [hx + 4, hy - 10], [hx + 10, hy - 4], [hx + 7, hy - 3], [hx + 3, hy - 6], [hx - 2, hy - 4], [hx - 5, hy + 3]], "stu", "K");
    dot(hx - 10, hy - 6, "m");
    rect(hx, hy - 2, 3, 1, "s"); rect(hx + 5, hy - 2, 3, 1, "s");

  }

  return function(frame = 0) {
    g.fill(0);
    gl.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return figureskater_hi;
},
function(){
const skier_hi = (() => {
  // アルペンスキーヤー　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#8a1020","b":"#c41e30","c":"#ee4450","d":"#ff8080","e":"#1a1e34","f":"#2c3252","g":"#465080","h":"#1c50b8","i":"#3c82f0","j":"#8cc8ff","k":"#d8f0ff","m":"#9aa4c0","n":"#d0d8f0","o":"#ffffff","p":"#5a3a22","q":"#8a5a38","r":"#b88a5a","s":"#3a3a48","t":"#6a6a80","u":"#a0a0b8","y":"#ff9a28"});
  const N = 48;
  const MAT = {};
  const S = 164, Z = S / 76, BX = 4, BY = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const gl = new Uint8Array(S * S);
  const post = [];
  const SK = "334445";

  function pack(r, gg, b) { return (0xff000000 | (r & 255) | ((gg & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const LC = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    LC[k] = pack(n >> 16, n >> 8, n);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 暗→明の文字列を滑らかな段階色に展開する
  const KR = 20, RC = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function ramp(s, op) {
    const key = s + "|" + (op || "");
    let r = RC[key];
    if (r) return r;
    const n = s.length, c = new Uint32Array(KR), id = new Uint8Array(KR);
    for (let i = 0; i < KR; i++) {
      const f = n > 1 ? (i / (KR - 1)) * (n - 1) : 0;
      const k = Math.min(Math.max(n - 2, 0), f | 0);
      c[i] = n > 1 ? mix(LC[s[k]], LC[s[k + 1]], f - k) : LC[s[0]];
      id[i] = s.charCodeAt(Math.round(f));
    }
    let mat = MAT[s];
    if (!mat) mat = /^[0-9]+$/.test(s) ? "skin" : (op === "cloth" || op === "tube") ? "cloth" : "soft";
    return (RC[key] = { c, id, mat });
  }
  let GID = 0;
  function pk(r, t, x, y, d) {
    let k = Math.floor((t + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * (d || 0.07)) * (KR - 1) + 0.5);
    k = k < 0 ? 0 : k >= KR ? KR - 1 : k;
    GID = r.id[k];
    return r.c[k];
  }
  // 素材ごとの質感（布の織り目・髪の流れ・金属の筋など）
  function tone(m, t, lx, ly) {
    if (m === "cloth") {
      t += (vn(lx * 0.33 + 3, ly * 0.33 + 1) - 0.5) * 0.16;
      if (Math.abs(vn(lx * 0.21 + 9, ly * 0.27 + 5) - 0.5) < 0.026) t -= 0.12;
      t += ((Math.floor(lx * 1.1) + Math.floor(ly * 1.1)) & 1) ? 0.02 : -0.02;
    } else if (m === "hair") {
      t += (vn(lx * 1.25, ly * 0.2) - 0.5) * 0.36;
    } else if (m === "metal") {
      t = (t - 0.5) * 1.3 + 0.5 + (vn(lx * 0.12, ly * 1.7) - 0.5) * 0.12;
    } else if (m === "skin") {
      t += (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.05;
    } else if (m === "wood") {
      t += Math.sin((ly + 2.6 * vn(lx * 0.18, ly * 0.2)) * 2.3) * 0.07 + (vn(lx * 0.15, ly * 1.5) - 0.5) * 0.1;
    } else if (m === "leather") {
      t += (vn(lx * 0.9, ly * 0.9) - 0.5) * 0.14;
    } else if (m === "stone") {
      t += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.22 + (h2(Math.floor(lx * 1.4), Math.floor(ly * 1.4)) - 0.5) * 0.08;
    } else if (m === "fur") {
      t += (vn(lx * 0.8, ly * 0.9) - 0.5) * 0.32;
    } else if (m === "gloss") {
      t += (vn(lx * 0.3, ly * 0.3) - 0.5) * 0.04;
    } else {
      t += (vn(lx * 0.45, ly * 0.45) - 0.5) * 0.07;
    }
    return t;
  }

  // ── 描画命令の結果を使い回す（同じ形・同じ位置なら再計算しない）
  const cache = new Map();
  let rec = null, CA = 1, SA = 0, OX = 0, OY = 0, TX = BX, TY = BY, TK = "";
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + BX; TY = (ty || 0) + BY;
    TK = CA + "," + SA + "," + OX + "," + OY + "," + TX + "," + TY;
  }
  const OVT = {};
  function ovt(s) {
    let t = OVT[s];
    if (!t) { t = OVT[s] = new Uint8Array(128); for (let i = 0; i < s.length; i++) t[s.charCodeAt(i)] = 1; }
    return t;
  }
  function run(key, raster, over) {
    let e = key ? cache.get(key) : null;
    if (!e) {
      rec = [[], [], []];
      raster();
      e = { i: Int32Array.from(rec[0]), c: Uint32Array.from(rec[1]), d: Uint8Array.from(rec[2]) };
      rec = null;
      if (key) cache.set(key, e);
    }
    const I = e.i, C = e.c, D = e.d, n = I.length;
    if (!over) {
      for (let k = 0; k < n; k++) { const j = I[k]; g[j] = C[k]; gl[j] = D[k]; }
    } else {
      const T = ovt(over);
      for (let k = 0; k < n; k++) { const j = I[k]; if (T[gl[j]]) { g[j] = C[k]; gl[j] = D[k]; } }
    }
  }
  function conv(c) {
    if (typeof c === "string") { GID = c.charCodeAt(0); return LC[c] || 0; }
    return c || 0;
  }
  // 局所座標の矩形内を画素ごとに塗る。fn(lx,ly,px,py,x,y) は色(文字か数値)を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z - 0.5) - 1), xb = Math.min(S - 1, Math.ceil((e + 1) * Z - 0.5) + 1);
    const ya = Math.max(0, Math.floor(b * Z - 0.5) - 1), yb = Math.min(S - 1, Math.ceil((f + 1) * Z - 0.5) + 1);
    const lx0 = x0 - 0.5, lx1 = x1 + 0.5, ly0 = y0 - 0.5, ly1 = y1 + 0.5;
    const R0 = rec[0], R1 = rec[1], R2 = rec[2];
    for (let y = ya; y <= yb; y++) {
      const py = (y + 0.5) / Z - 0.5, dy = py - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const px = (x + 0.5) / Z - 0.5, dx = px - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < lx0 || lx > lx1 || ly < ly0 || ly > ly1) continue;
        GID = 0;
        const c = conv(fn(lx, ly, px, py, x, y));
        if (c) { R0.push(y * S + x); R1.push(c); R2.push(GID); }
      }
    }
  }
  function fk(c) { return typeof c === "function" ? null : c; }
  function rect(x, y, w, h, c, over) {
    const key = fk(c) !== null && typeof c === "string" ? "r" + TK + [x, y, w, h, c] : null;
    run(key, () => shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c), over);
  }
  function dot(x, y, c) { rect(x, y, 1, 1, c); }
  function cellN(lx, ly, cx, cy, rx, ry) {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
    return nx * nx + ny * ny;
  }
  // 球状の陰影つき楕円
  function ellRaw(cx, cy, rx, ry, rp, x0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof rp === "string") return LC[rp];
      const nz = Math.sqrt(1 - d);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * nz;
      let t = 0.07 + 0.98 * v;
      const rim = nx * 0.6 + ny * 0.8;
      if (rim > 0.45 && nz < 0.5) t += (rim - 0.45) * 0.34;
      return pk(rp, tone(rp.mat, t, lx, ly), x, y);
    });
  }
  function ell(cx, cy, rx, ry, rs, over) {
    const key = typeof rs === "string" ? "e" + TK + [cx, cy, rx, ry, rs] : null;
    run(key, () => ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell")), over);
  }
  function oell(cx, cy, rx, ry, rs, ol, over) {
    const key = typeof rs === "string" ? "o" + TK + [cx, cy, rx, ry, rs, ol] : null;
    run(key, () => {
      if (ol) ellRaw(cx, cy, rx + OLW, ry + OLW, ol);
      ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell"));
    }, over);
  }
  const OLW = 0.55;
  function segRaw(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof c === "function" ? c(lx, ly, px, py, t) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const key = typeof c === "string" ? "s" + TK + [x0, y0, x1, y1, r0, r1, c] : null;
    run(key, () => segRaw(x0, y0, x1, y1, r0, r1, c), over);
  }
  function tubeRaw(x0, y0, x1, y1, r0, r1, rp) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    segRaw(x0, y0, x1, y1, r0, r1, (lx, ly, px, py, t) => {
      const cx = x0 + t * dx, cy = y0 + t * dy, r = (r0 + (r1 - r0) * t) || 1;
      const d = ((lx - cx) * nx + (ly - cy) * ny) / r;
      let v = 0.5 + 0.46 * d - 0.12 * d * d;
      if (d < -0.72) v += (-0.72 - d) * 0.3;
      const X = Math.round(px * Z), Y = Math.round(py * Z);
      return pk(rp, tone(rp.mat, v, lx, ly), X, Y);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, rs, ol, over) {
    const key = "t" + TK + [x0, y0, x1, y1, r0, r1, rs, ol];
    run(key, () => {
      if (ol) segRaw(x0, y0, x1, y1, r0 + OLW, r1 + OLW, ol);
      tubeRaw(x0, y0, x1, y1, r0, r1, ramp(rs, "tube"));
    }, over);
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polyRaw(p, c, pad) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a - pad, b - pad, e + pad, f + pad, (lx, ly, px, py, x, y) =>
      inPoly(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, px, py, x, y) : c) : 0);
  }
  function poly(p, c, over) {
    const key = typeof c === "string" ? "p" + TK + JSON.stringify(p) + c : null;
    run(key, () => polyRaw(p, c, 0), over);
  }
  const OFS8 = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
  // 陰影つき多角形（左上から光が当たる布）
  function cloth(p, rs, ol, over) {
    const key = "c" + TK + JSON.stringify(p) + rs + ol;
    run(key, () => {
      if (ol) for (const o of OFS8) polyRaw(p.map(q => [q[0] + o[0] * OLW, q[1] + o[1] * OLW]), ol, 0);
      let a = 999, b = 999, e = -999, f = -999;
      for (const q of p) {
        if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      }
      const rp = ramp(rs, "cloth");
      polyRaw(p, (lx, ly, px, py, x, y) => {
        const u = (lx - a) / ((e - a) || 1), v = (ly - b) / ((f - b) || 1);
        return pk(rp, tone(rp.mat, 1.06 - 0.72 * u - 0.3 * v, lx, ly), x, y);
      }, 0);
    }, over);
  }

  function glint(x, y, c) { post.push([x + BX, y + BY, 0, c, c]); }
  function sparkle(x, y, r, c, c2) { post.push([x + BX, y + BY, r, c, c2 || c]); }

  // ── 顔・手・足など共通パーツ
  function hand(x, y, r) { oell(x, y, r || 1.8, r || 1.8, "234", "1"); }
  function shoe(x, y, w, h, rs, ol) { oell(x, y, w, h, rs, ol || "K"); }
  function eyes(cx, cy, blink) {
    for (const ex of [cx, cx + 5]) {
      if (blink) {
        seg(ex - 0.1, cy + 2.2, ex + 1, cy + 2.8, 0.4, 0.4, "6");
        seg(ex + 1, cy + 2.8, ex + 2.1, cy + 2.2, 0.4, 0.4, "6");
        continue;
      }
      const ex0 = ex + 1, ey0 = cy + 1.6;
      run("E" + TK + [ex, cy], () => {
        shape(ex0 - 2, ey0 - 2.6, ex0 + 2, ey0 + 2.6, (lx, ly, px, py, x, y) => {
          const nx = (lx - ex0) / 1.6, ny = (ly - ey0) / 2.2, d = nx * nx + ny * ny;
          if (d >= 1) return 0;
          GID = 54;
          let c = LC["6"];
          if (ny > -0.45) {
            const k = cl((ny + 0.45) / 1.2, 0, 1);
            c = mix(mix(LC["6"], LC["0"], 0.55), mix(LC["0"], LC["W"], 0.35), k);
            if (d > 0.62) c = mix(c, LC["6"], 0.55);
          }
          const hx = nx + 0.38, hy = ny + 0.5;
          if (hx * hx * 1.6 + hy * hy < 0.2) { GID = 87; return LC["W"]; }
          const sx = nx - 0.35, sy = ny - 0.62;
          if (sx * sx * 2 + sy * sy < 0.06) { GID = 87; return mix(LC["W"], LC["0"], 0.4); }
          return c;
        });
      });
    }
  }
  function mouth(cx, cy, kind) {
    if (kind === "open") {
      ell(cx + 4.5, cy + 0.6, 1.55, 1.15, "87");
      ell(cx + 4.4, cy + 1.2, 0.8, 0.5, "7");
    } else if (kind === "flat") {
      seg(cx + 3, cy + 0.4, cx + 6, cy + 0.4, 0.45, 0.45, "8");
    } else if (kind === "o") {
      ell(cx + 4, cy + 0.6, 0.9, 1.05, "87");
    } else {
      seg(cx + 2, cy - 0.1, cx + 3.2, cy + 1, 0.42, 0.42, "8");
      seg(cx + 3.2, cy + 1, cx + 4.8, cy + 1, 0.42, 0.42, "8");
      seg(cx + 4.8, cy + 1, cx + 6, cy - 0.1, 0.42, 0.42, "8");
    }
  }
  function blush(cx, cy) {
    for (const bx of [cx - 0.2, cx + 6.8]) {
      run("B" + TK + [bx, cy], () => shape(bx - 2, cy - 1.5, bx + 2, cy + 1.5, (lx, ly, px, py, x, y) => {
        const nx = (lx - bx) / 1.7, ny = (ly - cy - 0.2) / 0.95, d = nx * nx + ny * ny;
        if (d >= 1) return 0;
        GID = 55;
        return (1 - d) * 1.1 > B4[((y & 3) << 2) | (x & 3)] / 16 ? LC["7"] : 0;
      }));
    }
  }
  function head(hx, hy, o) {
    o = o || {};
    if (o.hair) oell(hx - 1, hy - 1, 9.6, 9.2, o.hair, "K");
    oell(hx + 1, hy + 1.5, 8.8, 8.2, o.skin || SK, "1");
    const fx = o.front ? hx - 2 : hx;
    eyes(fx, hy + 1, o.blink);
    blush(fx, hy + 6);
    mouth(fx, hy + 7, o.mouth);
  }
  function legs(pr, sr, d, h) {
    d = d || 0; h = h || 0;
    tube(31, 43, 30 - d, 59 - h, 3, 2.6, pr, "K");
    tube(38, 43, 39 + d, 59, 3, 2.6, pr, "K");
    shoe(29 - d, 61 - h, 4.2, 2.2, sr);
    shoe(41 + d, 61, 4.6, 2.2, sr);
  }
  function arm(sx, sy, ex, ey, hx, hy, rs, o) {
    o = o || {};
    const r = o.r || 2.7;
    tube(sx, sy, ex, ey, r + 0.2, r, rs, o.ol || "K");
    tube(ex, ey, hx, hy, r, r - 0.3, rs, o.ol || "K");
    oell(hx, hy, o.hr || 1.9, o.hr || 1.9, o.hand || "234", o.hol || "1");
  }

  function ink(c, k) { return pack(24 + (c & 255) * k, 14 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) { data[i] = c; continue; }
        let n = g[i - S];
        if (n) { data[i] = ink(n, 0.26); continue; }
        n = g[i - 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + S]; if (n) { data[i] = ink(n, 0.36); continue; }
        data[i] = 0;
      }
    }
    for (const q of post) {
      const X = Math.round((q[0] + 0.5) * Z - 0.5), Y = Math.round((q[1] + 0.5) * Z - 0.5), r = q[2], c1 = LC[q[3]], c2 = LC[q[4]];
      if (r === 0) {
        plot(X, Y, c1); plot(X + 1, Y, c1); plot(X, Y + 1, c1); plot(X + 1, Y + 1, c1);
        continue;
      }
      const L = Math.round(r * Z * 1.15) + 1;
      plot(X, Y, c2); plot(X + 1, Y, c2); plot(X, Y + 1, c2); plot(X + 1, Y + 1, c2);
      for (let k = 1; k <= L; k++) {
        const c = k <= 2 ? c2 : c1;
        plot(X - k, Y, c); plot(X + 1 + k, Y, c); plot(X, Y - k, c); plot(X, Y + 1 + k, c);
        if (k <= L / 2) { plot(X + 1 + k, Y + 1, c); plot(X - k, Y + 1, c); plot(X + 1, Y - k, c); plot(X + 1, Y + 1 + k, c); }
      }
      plot(X - 1, Y - 1, c1); plot(X + 2, Y - 1, c1); plot(X - 1, Y + 2, c1); plot(X + 2, Y + 2, c1);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(0.5 + 0.5 * Math.sin(ph));
    const blink = f === 30 || f === 31;
    const b = Math.round(1.5 + 1.5 * Math.sin(ph * 2));
    const pj = Math.round(Math.sin(ph * 2 + 1));
    // ストック（奥）
    tube(43, 43 + b, 20, 59 + pj, 0.7, 0.7, "stu", "K");
    oell(21, 59 + pj, 1.6, 1.6, "tu", "K");
    // スキー板
    cloth([[10, 59], [58, 59], [62, 56], [63, 58], [60, 62], [10, 62]], "mno", "K");
    rect(12, 60, 46, 1, "n"); rect(24, 61, 24, 1, "m");
    // 脚（膝を曲げた構え）
    tube(30, 43 + b, 38, 51 + b / 2, 3.2, 2.8, "efg", "K");
    tube(38, 51 + b / 2, 33, 57, 2.8, 2.6, "efg", "K");
    cloth([[28, 55], [41, 55], [43, 60], [28, 60]], "efg", "K");
    tube(35, 43 + b, 44, 51 + b / 2, 3.2, 2.8, "efg", "K");
    tube(44, 51 + b / 2, 40, 57, 2.8, 2.6, "efg", "K");
    cloth([[35, 55], [48, 55], [50, 60], [36, 60]], "efg", "K");
    xf(0, 0, 0, 0, b);
    // 奥の腕とストック
    arm(35, 31, 43, 36, 46, 41, "abcd", { ol: "K" });
    // 前傾した胴
    cloth([[29, 28], [42, 27], [44, 42], [28, 44]], "abcd", "K");
    rect(29, 36, 15, 2, "d"); rect(29, 37, 15, 1, "c");
    rect(28, 42, 16, 2, "f");
    // 手前の腕
    tube(45, 41 - b, 23, 56 - b + pj, 0.7, 0.7, "stu", "K");
    oell(24, 57 - b + pj, 1.6, 1.6, "tu", "K");
    arm(37, 30, 45, 35, 48, 40, "abcd");
    // 頭（ヘルメットとゴーグル）
    const hx = 36, hy = 17;
    oell(hx, hy, 9.4, 9, "abcd", "K");
    oell(hx + 3, hy + 3.5, 6.5, 5.6, "3445", "1");
    cloth([[hx - 1, hy - 2], [hx + 10, hy - 3], [hx + 11, hy + 3], [hx - 1, hy + 3]], "hijk", "K");
    rect(hx + 1, hy - 1, 9, 1, "k"); dot(hx + 3, hy, "o");
    eyes(hx + 3, hy + 5, blink);
    rect(hx + 3, hy + 10, 4, 1, "8");
    rect(hx - 9, hy - 1, 6, 2, "h");
    oell(hx - 1, hy - 7, 3, 2, "cd", "K");
    sparkle(hx + 9, hy - 7, f % 24 < 3 ? 2 : 1, "o", "o");

  }

  return function(frame = 0) {
    g.fill(0);
    gl.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return skier_hi;
},
function(){
const acrobat_hi = (() => {
  // サーカス軽業師　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#34146a","b":"#5a28a0","c":"#7e46c8","d":"#aa78f0","e":"#a8741a","f":"#d89c28","g":"#ffc83c","h":"#fff088","i":"#7a2c1c","j":"#b0482c","k":"#d8704a","l":"#f8a074","m":"#ff5a8a","n":"#ffd0e0"});
  const N = 48;
  const MAT = {};
  const S = 164, Z = S / 76, BX = 4, BY = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const gl = new Uint8Array(S * S);
  const post = [];
  const SK = "334445";

  function pack(r, gg, b) { return (0xff000000 | (r & 255) | ((gg & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const LC = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    LC[k] = pack(n >> 16, n >> 8, n);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 暗→明の文字列を滑らかな段階色に展開する
  const KR = 20, RC = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function ramp(s, op) {
    const key = s + "|" + (op || "");
    let r = RC[key];
    if (r) return r;
    const n = s.length, c = new Uint32Array(KR), id = new Uint8Array(KR);
    for (let i = 0; i < KR; i++) {
      const f = n > 1 ? (i / (KR - 1)) * (n - 1) : 0;
      const k = Math.min(Math.max(n - 2, 0), f | 0);
      c[i] = n > 1 ? mix(LC[s[k]], LC[s[k + 1]], f - k) : LC[s[0]];
      id[i] = s.charCodeAt(Math.round(f));
    }
    let mat = MAT[s];
    if (!mat) mat = /^[0-9]+$/.test(s) ? "skin" : (op === "cloth" || op === "tube") ? "cloth" : "soft";
    return (RC[key] = { c, id, mat });
  }
  let GID = 0;
  function pk(r, t, x, y, d) {
    let k = Math.floor((t + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * (d || 0.07)) * (KR - 1) + 0.5);
    k = k < 0 ? 0 : k >= KR ? KR - 1 : k;
    GID = r.id[k];
    return r.c[k];
  }
  // 素材ごとの質感（布の織り目・髪の流れ・金属の筋など）
  function tone(m, t, lx, ly) {
    if (m === "cloth") {
      t += (vn(lx * 0.33 + 3, ly * 0.33 + 1) - 0.5) * 0.16;
      if (Math.abs(vn(lx * 0.21 + 9, ly * 0.27 + 5) - 0.5) < 0.026) t -= 0.12;
      t += ((Math.floor(lx * 1.1) + Math.floor(ly * 1.1)) & 1) ? 0.02 : -0.02;
    } else if (m === "hair") {
      t += (vn(lx * 1.25, ly * 0.2) - 0.5) * 0.36;
    } else if (m === "metal") {
      t = (t - 0.5) * 1.3 + 0.5 + (vn(lx * 0.12, ly * 1.7) - 0.5) * 0.12;
    } else if (m === "skin") {
      t += (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.05;
    } else if (m === "wood") {
      t += Math.sin((ly + 2.6 * vn(lx * 0.18, ly * 0.2)) * 2.3) * 0.07 + (vn(lx * 0.15, ly * 1.5) - 0.5) * 0.1;
    } else if (m === "leather") {
      t += (vn(lx * 0.9, ly * 0.9) - 0.5) * 0.14;
    } else if (m === "stone") {
      t += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.22 + (h2(Math.floor(lx * 1.4), Math.floor(ly * 1.4)) - 0.5) * 0.08;
    } else if (m === "fur") {
      t += (vn(lx * 0.8, ly * 0.9) - 0.5) * 0.32;
    } else if (m === "gloss") {
      t += (vn(lx * 0.3, ly * 0.3) - 0.5) * 0.04;
    } else {
      t += (vn(lx * 0.45, ly * 0.45) - 0.5) * 0.07;
    }
    return t;
  }

  // ── 描画命令の結果を使い回す（同じ形・同じ位置なら再計算しない）
  const cache = new Map();
  let rec = null, CA = 1, SA = 0, OX = 0, OY = 0, TX = BX, TY = BY, TK = "";
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + BX; TY = (ty || 0) + BY;
    TK = CA + "," + SA + "," + OX + "," + OY + "," + TX + "," + TY;
  }
  const OVT = {};
  function ovt(s) {
    let t = OVT[s];
    if (!t) { t = OVT[s] = new Uint8Array(128); for (let i = 0; i < s.length; i++) t[s.charCodeAt(i)] = 1; }
    return t;
  }
  function run(key, raster, over) {
    let e = key ? cache.get(key) : null;
    if (!e) {
      rec = [[], [], []];
      raster();
      e = { i: Int32Array.from(rec[0]), c: Uint32Array.from(rec[1]), d: Uint8Array.from(rec[2]) };
      rec = null;
      if (key) cache.set(key, e);
    }
    const I = e.i, C = e.c, D = e.d, n = I.length;
    if (!over) {
      for (let k = 0; k < n; k++) { const j = I[k]; g[j] = C[k]; gl[j] = D[k]; }
    } else {
      const T = ovt(over);
      for (let k = 0; k < n; k++) { const j = I[k]; if (T[gl[j]]) { g[j] = C[k]; gl[j] = D[k]; } }
    }
  }
  function conv(c) {
    if (typeof c === "string") { GID = c.charCodeAt(0); return LC[c] || 0; }
    return c || 0;
  }
  // 局所座標の矩形内を画素ごとに塗る。fn(lx,ly,px,py,x,y) は色(文字か数値)を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z - 0.5) - 1), xb = Math.min(S - 1, Math.ceil((e + 1) * Z - 0.5) + 1);
    const ya = Math.max(0, Math.floor(b * Z - 0.5) - 1), yb = Math.min(S - 1, Math.ceil((f + 1) * Z - 0.5) + 1);
    const lx0 = x0 - 0.5, lx1 = x1 + 0.5, ly0 = y0 - 0.5, ly1 = y1 + 0.5;
    const R0 = rec[0], R1 = rec[1], R2 = rec[2];
    for (let y = ya; y <= yb; y++) {
      const py = (y + 0.5) / Z - 0.5, dy = py - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const px = (x + 0.5) / Z - 0.5, dx = px - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < lx0 || lx > lx1 || ly < ly0 || ly > ly1) continue;
        GID = 0;
        const c = conv(fn(lx, ly, px, py, x, y));
        if (c) { R0.push(y * S + x); R1.push(c); R2.push(GID); }
      }
    }
  }
  function fk(c) { return typeof c === "function" ? null : c; }
  function rect(x, y, w, h, c, over) {
    const key = fk(c) !== null && typeof c === "string" ? "r" + TK + [x, y, w, h, c] : null;
    run(key, () => shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c), over);
  }
  function dot(x, y, c) { rect(x, y, 1, 1, c); }
  function cellN(lx, ly, cx, cy, rx, ry) {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
    return nx * nx + ny * ny;
  }
  // 球状の陰影つき楕円
  function ellRaw(cx, cy, rx, ry, rp, x0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof rp === "string") return LC[rp];
      const nz = Math.sqrt(1 - d);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * nz;
      let t = 0.07 + 0.98 * v;
      const rim = nx * 0.6 + ny * 0.8;
      if (rim > 0.45 && nz < 0.5) t += (rim - 0.45) * 0.34;
      return pk(rp, tone(rp.mat, t, lx, ly), x, y);
    });
  }
  function ell(cx, cy, rx, ry, rs, over) {
    const key = typeof rs === "string" ? "e" + TK + [cx, cy, rx, ry, rs] : null;
    run(key, () => ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell")), over);
  }
  function oell(cx, cy, rx, ry, rs, ol, over) {
    const key = typeof rs === "string" ? "o" + TK + [cx, cy, rx, ry, rs, ol] : null;
    run(key, () => {
      if (ol) ellRaw(cx, cy, rx + OLW, ry + OLW, ol);
      ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell"));
    }, over);
  }
  const OLW = 0.55;
  function segRaw(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof c === "function" ? c(lx, ly, px, py, t) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const key = typeof c === "string" ? "s" + TK + [x0, y0, x1, y1, r0, r1, c] : null;
    run(key, () => segRaw(x0, y0, x1, y1, r0, r1, c), over);
  }
  function tubeRaw(x0, y0, x1, y1, r0, r1, rp) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    segRaw(x0, y0, x1, y1, r0, r1, (lx, ly, px, py, t) => {
      const cx = x0 + t * dx, cy = y0 + t * dy, r = (r0 + (r1 - r0) * t) || 1;
      const d = ((lx - cx) * nx + (ly - cy) * ny) / r;
      let v = 0.5 + 0.46 * d - 0.12 * d * d;
      if (d < -0.72) v += (-0.72 - d) * 0.3;
      const X = Math.round(px * Z), Y = Math.round(py * Z);
      return pk(rp, tone(rp.mat, v, lx, ly), X, Y);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, rs, ol, over) {
    const key = "t" + TK + [x0, y0, x1, y1, r0, r1, rs, ol];
    run(key, () => {
      if (ol) segRaw(x0, y0, x1, y1, r0 + OLW, r1 + OLW, ol);
      tubeRaw(x0, y0, x1, y1, r0, r1, ramp(rs, "tube"));
    }, over);
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polyRaw(p, c, pad) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a - pad, b - pad, e + pad, f + pad, (lx, ly, px, py, x, y) =>
      inPoly(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, px, py, x, y) : c) : 0);
  }
  function poly(p, c, over) {
    const key = typeof c === "string" ? "p" + TK + JSON.stringify(p) + c : null;
    run(key, () => polyRaw(p, c, 0), over);
  }
  const OFS8 = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
  // 陰影つき多角形（左上から光が当たる布）
  function cloth(p, rs, ol, over) {
    const key = "c" + TK + JSON.stringify(p) + rs + ol;
    run(key, () => {
      if (ol) for (const o of OFS8) polyRaw(p.map(q => [q[0] + o[0] * OLW, q[1] + o[1] * OLW]), ol, 0);
      let a = 999, b = 999, e = -999, f = -999;
      for (const q of p) {
        if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      }
      const rp = ramp(rs, "cloth");
      polyRaw(p, (lx, ly, px, py, x, y) => {
        const u = (lx - a) / ((e - a) || 1), v = (ly - b) / ((f - b) || 1);
        return pk(rp, tone(rp.mat, 1.06 - 0.72 * u - 0.3 * v, lx, ly), x, y);
      }, 0);
    }, over);
  }

  function glint(x, y, c) { post.push([x + BX, y + BY, 0, c, c]); }
  function sparkle(x, y, r, c, c2) { post.push([x + BX, y + BY, r, c, c2 || c]); }

  // ── 顔・手・足など共通パーツ
  function hand(x, y, r) { oell(x, y, r || 1.8, r || 1.8, "234", "1"); }
  function shoe(x, y, w, h, rs, ol) { oell(x, y, w, h, rs, ol || "K"); }
  function eyes(cx, cy, blink) {
    for (const ex of [cx, cx + 5]) {
      if (blink) {
        seg(ex - 0.1, cy + 2.2, ex + 1, cy + 2.8, 0.4, 0.4, "6");
        seg(ex + 1, cy + 2.8, ex + 2.1, cy + 2.2, 0.4, 0.4, "6");
        continue;
      }
      const ex0 = ex + 1, ey0 = cy + 1.6;
      run("E" + TK + [ex, cy], () => {
        shape(ex0 - 2, ey0 - 2.6, ex0 + 2, ey0 + 2.6, (lx, ly, px, py, x, y) => {
          const nx = (lx - ex0) / 1.6, ny = (ly - ey0) / 2.2, d = nx * nx + ny * ny;
          if (d >= 1) return 0;
          GID = 54;
          let c = LC["6"];
          if (ny > -0.45) {
            const k = cl((ny + 0.45) / 1.2, 0, 1);
            c = mix(mix(LC["6"], LC["0"], 0.55), mix(LC["0"], LC["W"], 0.35), k);
            if (d > 0.62) c = mix(c, LC["6"], 0.55);
          }
          const hx = nx + 0.38, hy = ny + 0.5;
          if (hx * hx * 1.6 + hy * hy < 0.2) { GID = 87; return LC["W"]; }
          const sx = nx - 0.35, sy = ny - 0.62;
          if (sx * sx * 2 + sy * sy < 0.06) { GID = 87; return mix(LC["W"], LC["0"], 0.4); }
          return c;
        });
      });
    }
  }
  function mouth(cx, cy, kind) {
    if (kind === "open") {
      ell(cx + 4.5, cy + 0.6, 1.55, 1.15, "87");
      ell(cx + 4.4, cy + 1.2, 0.8, 0.5, "7");
    } else if (kind === "flat") {
      seg(cx + 3, cy + 0.4, cx + 6, cy + 0.4, 0.45, 0.45, "8");
    } else if (kind === "o") {
      ell(cx + 4, cy + 0.6, 0.9, 1.05, "87");
    } else {
      seg(cx + 2, cy - 0.1, cx + 3.2, cy + 1, 0.42, 0.42, "8");
      seg(cx + 3.2, cy + 1, cx + 4.8, cy + 1, 0.42, 0.42, "8");
      seg(cx + 4.8, cy + 1, cx + 6, cy - 0.1, 0.42, 0.42, "8");
    }
  }
  function blush(cx, cy) {
    for (const bx of [cx - 0.2, cx + 6.8]) {
      run("B" + TK + [bx, cy], () => shape(bx - 2, cy - 1.5, bx + 2, cy + 1.5, (lx, ly, px, py, x, y) => {
        const nx = (lx - bx) / 1.7, ny = (ly - cy - 0.2) / 0.95, d = nx * nx + ny * ny;
        if (d >= 1) return 0;
        GID = 55;
        return (1 - d) * 1.1 > B4[((y & 3) << 2) | (x & 3)] / 16 ? LC["7"] : 0;
      }));
    }
  }
  function head(hx, hy, o) {
    o = o || {};
    if (o.hair) oell(hx - 1, hy - 1, 9.6, 9.2, o.hair, "K");
    oell(hx + 1, hy + 1.5, 8.8, 8.2, o.skin || SK, "1");
    const fx = o.front ? hx - 2 : hx;
    eyes(fx, hy + 1, o.blink);
    blush(fx, hy + 6);
    mouth(fx, hy + 7, o.mouth);
  }
  function legs(pr, sr, d, h) {
    d = d || 0; h = h || 0;
    tube(31, 43, 30 - d, 59 - h, 3, 2.6, pr, "K");
    tube(38, 43, 39 + d, 59, 3, 2.6, pr, "K");
    shoe(29 - d, 61 - h, 4.2, 2.2, sr);
    shoe(41 + d, 61, 4.6, 2.2, sr);
  }
  function arm(sx, sy, ex, ey, hx, hy, rs, o) {
    o = o || {};
    const r = o.r || 2.7;
    tube(sx, sy, ex, ey, r + 0.2, r, rs, o.ol || "K");
    tube(ex, ey, hx, hy, r, r - 0.3, rs, o.ol || "K");
    oell(hx, hy, o.hr || 1.9, o.hr || 1.9, o.hand || "234", o.hol || "1");
  }

  function ink(c, k) { return pack(24 + (c & 255) * k, 14 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) { data[i] = c; continue; }
        let n = g[i - S];
        if (n) { data[i] = ink(n, 0.26); continue; }
        n = g[i - 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + S]; if (n) { data[i] = ink(n, 0.36); continue; }
        data[i] = 0;
      }
    }
    for (const q of post) {
      const X = Math.round((q[0] + 0.5) * Z - 0.5), Y = Math.round((q[1] + 0.5) * Z - 0.5), r = q[2], c1 = LC[q[3]], c2 = LC[q[4]];
      if (r === 0) {
        plot(X, Y, c1); plot(X + 1, Y, c1); plot(X, Y + 1, c1); plot(X + 1, Y + 1, c1);
        continue;
      }
      const L = Math.round(r * Z * 1.15) + 1;
      plot(X, Y, c2); plot(X + 1, Y, c2); plot(X, Y + 1, c2); plot(X + 1, Y + 1, c2);
      for (let k = 1; k <= L; k++) {
        const c = k <= 2 ? c2 : c1;
        plot(X - k, Y, c); plot(X + 1 + k, Y, c); plot(X, Y - k, c); plot(X, Y + 1 + k, c);
        if (k <= L / 2) { plot(X + 1 + k, Y + 1, c); plot(X - k, Y + 1, c); plot(X + 1, Y - k, c); plot(X + 1, Y + 1 + k, c); }
      }
      plot(X - 1, Y - 1, c1); plot(X + 2, Y - 1, c1); plot(X - 1, Y + 2, c1); plot(X + 2, Y + 2, c1);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(0.5 + 0.5 * Math.sin(ph));
    const blink = f === 30 || f === 31;
    const rise = Math.round(1.5 + 1.5 * Math.sin(ph));
    const tw = (k) => Math.sin(ph * 2 + k) > 0.4;
    const sw = Math.round(Math.sin(ph) * 1.5);
    const w2 = Math.round(Math.sin(ph * 2));
    xf(0, 0, 0, 0, -rise);
    // つま先立ちの脚
    tube(31, 43, 30, 56, 3, 2.4, "3445", "1");
    tube(37, 43, 38, 56, 3, 2.4, "3445", "1");
    cloth([[28, 53], [33, 53], [32, 60 + rise], [29, 60 + rise]], "efgh", "K");
    cloth([[35, 53], [40, 53], [39, 60 + rise], [36, 60 + rise]], "efgh", "K");
    xf(0, 0, 0, 0, 0);
    rect(27, 61, 5, 2, "K"); rect(36, 61, 5, 2, "K");
    xf(0, 0, 0, 0, -rise);
    // 足首のリボン
    seg(30, 55, 25, 57 + w2, 0.7, 0.4, "g"); seg(38, 55, 43, 57 - w2, 0.7, 0.4, "g");
    // 腕を大きく広げる
    tube(28, 27, 19, 22 - sw, 2.5, 2.1, "3445", "1");
    tube(19, 22 - sw, 11, 16 - sw, 2.1, 1.8, "3445", "1");
    hand(10, 15 - sw, 1.8);
    tube(40, 27, 49, 22 - sw, 2.5, 2.1, "3445", "1");
    tube(49, 22 - sw, 57, 16 - sw, 2.1, 1.8, "3445", "1");
    hand(58, 15 - sw, 1.8);
    seg(12, 18 - sw, 7, 22 - sw + w2, 0.6, 0.4, "m"); seg(56, 18 - sw, 61, 22 - sw - w2, 0.6, 0.4, "m");
    // レオタード
    cloth([[28, 25], [40, 25], [41, 38], [38, 45], [30, 45], [27, 38]], "abcd", "K");
    cloth([[30, 41], [38, 41], [39, 47], [29, 47]], "abcd", "K");
    rect(28, 36, 13, 2, "f"); rect(28, 36, 13, 1, "g");
    // 星柄
    const star = (x, y, c) => { dot(x, y, c); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); };
    star(31, 30, tw(0) ? "h" : "g"); star(37, 31, tw(2) ? "h" : "g"); star(34, 41, tw(4) ? "h" : "g");
    rect(32, 25, 5, 1, "g");
    // 頭
    const hx = 34, hy = 15;
    oell(hx - 8, hy + 3, 3.4, 4.6, "ijkl", "K");
    oell(hx + 8, hy - 8, 3, 3, "ijkl", "K");
    oell(hx + 10, hy - 5, 2.4, 2.4, "ijkl", "K");
    head(hx, hy, { hair: "ijkl", blink, mouth: "open", front: true });
    cloth([[hx - 9, hy - 1], [hx - 5, hy - 9], [hx + 4, hy - 10], [hx + 10, hy - 4], [hx + 7, hy - 3], [hx + 3, hy - 6], [hx - 2, hy - 4], [hx - 5, hy + 3]], "ijkl", "K");
    rect(hx - 2, hy - 2, 3, 1, "i"); rect(hx + 3, hy - 2, 3, 1, "i");
    star(hx + 4, hy - 8, "g");
    if (tw(1)) sparkle(hx + 15, hy - 11, 2, "h", "g");

  }

  return function(frame = 0) {
    g.fill(0);
    gl.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return acrobat_hi;
},
function(){
const miner_hi = (() => {
  // 炭鉱の鉱夫　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#c88a0c","b":"#f0b81c","c":"#ffd84a","d":"#fff290","e":"#141c40","f":"#243068","g":"#3a4c96","h":"#5870c4","i":"#8a1c28","j":"#c4303c","k":"#ee5a60","m":"#4a5068","n":"#7a8098","o":"#a8b0c8","p":"#e0e8f8","q":"#5a3818","r":"#8a5a2c","s":"#b88448","t":"#2a1c14","u":"#4a3020","v":"#6a4a30","w":"#fffbd0","x":"#ffe04a","y":"#ffa800","z":"#3a3030"});
  const N = 48;
  const MAT = {};
  const S = 164, Z = S / 76, BX = 4, BY = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const gl = new Uint8Array(S * S);
  const post = [];
  const SK = "334445";

  function pack(r, gg, b) { return (0xff000000 | (r & 255) | ((gg & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const LC = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    LC[k] = pack(n >> 16, n >> 8, n);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 暗→明の文字列を滑らかな段階色に展開する
  const KR = 20, RC = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function ramp(s, op) {
    const key = s + "|" + (op || "");
    let r = RC[key];
    if (r) return r;
    const n = s.length, c = new Uint32Array(KR), id = new Uint8Array(KR);
    for (let i = 0; i < KR; i++) {
      const f = n > 1 ? (i / (KR - 1)) * (n - 1) : 0;
      const k = Math.min(Math.max(n - 2, 0), f | 0);
      c[i] = n > 1 ? mix(LC[s[k]], LC[s[k + 1]], f - k) : LC[s[0]];
      id[i] = s.charCodeAt(Math.round(f));
    }
    let mat = MAT[s];
    if (!mat) mat = /^[0-9]+$/.test(s) ? "skin" : (op === "cloth" || op === "tube") ? "cloth" : "soft";
    return (RC[key] = { c, id, mat });
  }
  let GID = 0;
  function pk(r, t, x, y, d) {
    let k = Math.floor((t + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * (d || 0.07)) * (KR - 1) + 0.5);
    k = k < 0 ? 0 : k >= KR ? KR - 1 : k;
    GID = r.id[k];
    return r.c[k];
  }
  // 素材ごとの質感（布の織り目・髪の流れ・金属の筋など）
  function tone(m, t, lx, ly) {
    if (m === "cloth") {
      t += (vn(lx * 0.33 + 3, ly * 0.33 + 1) - 0.5) * 0.16;
      if (Math.abs(vn(lx * 0.21 + 9, ly * 0.27 + 5) - 0.5) < 0.026) t -= 0.12;
      t += ((Math.floor(lx * 1.1) + Math.floor(ly * 1.1)) & 1) ? 0.02 : -0.02;
    } else if (m === "hair") {
      t += (vn(lx * 1.25, ly * 0.2) - 0.5) * 0.36;
    } else if (m === "metal") {
      t = (t - 0.5) * 1.3 + 0.5 + (vn(lx * 0.12, ly * 1.7) - 0.5) * 0.12;
    } else if (m === "skin") {
      t += (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.05;
    } else if (m === "wood") {
      t += Math.sin((ly + 2.6 * vn(lx * 0.18, ly * 0.2)) * 2.3) * 0.07 + (vn(lx * 0.15, ly * 1.5) - 0.5) * 0.1;
    } else if (m === "leather") {
      t += (vn(lx * 0.9, ly * 0.9) - 0.5) * 0.14;
    } else if (m === "stone") {
      t += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.22 + (h2(Math.floor(lx * 1.4), Math.floor(ly * 1.4)) - 0.5) * 0.08;
    } else if (m === "fur") {
      t += (vn(lx * 0.8, ly * 0.9) - 0.5) * 0.32;
    } else if (m === "gloss") {
      t += (vn(lx * 0.3, ly * 0.3) - 0.5) * 0.04;
    } else {
      t += (vn(lx * 0.45, ly * 0.45) - 0.5) * 0.07;
    }
    return t;
  }

  // ── 描画命令の結果を使い回す（同じ形・同じ位置なら再計算しない）
  const cache = new Map();
  let rec = null, CA = 1, SA = 0, OX = 0, OY = 0, TX = BX, TY = BY, TK = "";
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + BX; TY = (ty || 0) + BY;
    TK = CA + "," + SA + "," + OX + "," + OY + "," + TX + "," + TY;
  }
  const OVT = {};
  function ovt(s) {
    let t = OVT[s];
    if (!t) { t = OVT[s] = new Uint8Array(128); for (let i = 0; i < s.length; i++) t[s.charCodeAt(i)] = 1; }
    return t;
  }
  function run(key, raster, over) {
    let e = key ? cache.get(key) : null;
    if (!e) {
      rec = [[], [], []];
      raster();
      e = { i: Int32Array.from(rec[0]), c: Uint32Array.from(rec[1]), d: Uint8Array.from(rec[2]) };
      rec = null;
      if (key) cache.set(key, e);
    }
    const I = e.i, C = e.c, D = e.d, n = I.length;
    if (!over) {
      for (let k = 0; k < n; k++) { const j = I[k]; g[j] = C[k]; gl[j] = D[k]; }
    } else {
      const T = ovt(over);
      for (let k = 0; k < n; k++) { const j = I[k]; if (T[gl[j]]) { g[j] = C[k]; gl[j] = D[k]; } }
    }
  }
  function conv(c) {
    if (typeof c === "string") { GID = c.charCodeAt(0); return LC[c] || 0; }
    return c || 0;
  }
  // 局所座標の矩形内を画素ごとに塗る。fn(lx,ly,px,py,x,y) は色(文字か数値)を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z - 0.5) - 1), xb = Math.min(S - 1, Math.ceil((e + 1) * Z - 0.5) + 1);
    const ya = Math.max(0, Math.floor(b * Z - 0.5) - 1), yb = Math.min(S - 1, Math.ceil((f + 1) * Z - 0.5) + 1);
    const lx0 = x0 - 0.5, lx1 = x1 + 0.5, ly0 = y0 - 0.5, ly1 = y1 + 0.5;
    const R0 = rec[0], R1 = rec[1], R2 = rec[2];
    for (let y = ya; y <= yb; y++) {
      const py = (y + 0.5) / Z - 0.5, dy = py - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const px = (x + 0.5) / Z - 0.5, dx = px - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < lx0 || lx > lx1 || ly < ly0 || ly > ly1) continue;
        GID = 0;
        const c = conv(fn(lx, ly, px, py, x, y));
        if (c) { R0.push(y * S + x); R1.push(c); R2.push(GID); }
      }
    }
  }
  function fk(c) { return typeof c === "function" ? null : c; }
  function rect(x, y, w, h, c, over) {
    const key = fk(c) !== null && typeof c === "string" ? "r" + TK + [x, y, w, h, c] : null;
    run(key, () => shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c), over);
  }
  function dot(x, y, c) { rect(x, y, 1, 1, c); }
  function cellN(lx, ly, cx, cy, rx, ry) {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
    return nx * nx + ny * ny;
  }
  // 球状の陰影つき楕円
  function ellRaw(cx, cy, rx, ry, rp, x0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof rp === "string") return LC[rp];
      const nz = Math.sqrt(1 - d);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * nz;
      let t = 0.07 + 0.98 * v;
      const rim = nx * 0.6 + ny * 0.8;
      if (rim > 0.45 && nz < 0.5) t += (rim - 0.45) * 0.34;
      return pk(rp, tone(rp.mat, t, lx, ly), x, y);
    });
  }
  function ell(cx, cy, rx, ry, rs, over) {
    const key = typeof rs === "string" ? "e" + TK + [cx, cy, rx, ry, rs] : null;
    run(key, () => ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell")), over);
  }
  function oell(cx, cy, rx, ry, rs, ol, over) {
    const key = typeof rs === "string" ? "o" + TK + [cx, cy, rx, ry, rs, ol] : null;
    run(key, () => {
      if (ol) ellRaw(cx, cy, rx + OLW, ry + OLW, ol);
      ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell"));
    }, over);
  }
  const OLW = 0.55;
  function segRaw(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof c === "function" ? c(lx, ly, px, py, t) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const key = typeof c === "string" ? "s" + TK + [x0, y0, x1, y1, r0, r1, c] : null;
    run(key, () => segRaw(x0, y0, x1, y1, r0, r1, c), over);
  }
  function tubeRaw(x0, y0, x1, y1, r0, r1, rp) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    segRaw(x0, y0, x1, y1, r0, r1, (lx, ly, px, py, t) => {
      const cx = x0 + t * dx, cy = y0 + t * dy, r = (r0 + (r1 - r0) * t) || 1;
      const d = ((lx - cx) * nx + (ly - cy) * ny) / r;
      let v = 0.5 + 0.46 * d - 0.12 * d * d;
      if (d < -0.72) v += (-0.72 - d) * 0.3;
      const X = Math.round(px * Z), Y = Math.round(py * Z);
      return pk(rp, tone(rp.mat, v, lx, ly), X, Y);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, rs, ol, over) {
    const key = "t" + TK + [x0, y0, x1, y1, r0, r1, rs, ol];
    run(key, () => {
      if (ol) segRaw(x0, y0, x1, y1, r0 + OLW, r1 + OLW, ol);
      tubeRaw(x0, y0, x1, y1, r0, r1, ramp(rs, "tube"));
    }, over);
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polyRaw(p, c, pad) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a - pad, b - pad, e + pad, f + pad, (lx, ly, px, py, x, y) =>
      inPoly(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, px, py, x, y) : c) : 0);
  }
  function poly(p, c, over) {
    const key = typeof c === "string" ? "p" + TK + JSON.stringify(p) + c : null;
    run(key, () => polyRaw(p, c, 0), over);
  }
  const OFS8 = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
  // 陰影つき多角形（左上から光が当たる布）
  function cloth(p, rs, ol, over) {
    const key = "c" + TK + JSON.stringify(p) + rs + ol;
    run(key, () => {
      if (ol) for (const o of OFS8) polyRaw(p.map(q => [q[0] + o[0] * OLW, q[1] + o[1] * OLW]), ol, 0);
      let a = 999, b = 999, e = -999, f = -999;
      for (const q of p) {
        if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      }
      const rp = ramp(rs, "cloth");
      polyRaw(p, (lx, ly, px, py, x, y) => {
        const u = (lx - a) / ((e - a) || 1), v = (ly - b) / ((f - b) || 1);
        return pk(rp, tone(rp.mat, 1.06 - 0.72 * u - 0.3 * v, lx, ly), x, y);
      }, 0);
    }, over);
  }

  function glint(x, y, c) { post.push([x + BX, y + BY, 0, c, c]); }
  function sparkle(x, y, r, c, c2) { post.push([x + BX, y + BY, r, c, c2 || c]); }

  // ── 顔・手・足など共通パーツ
  function hand(x, y, r) { oell(x, y, r || 1.8, r || 1.8, "234", "1"); }
  function shoe(x, y, w, h, rs, ol) { oell(x, y, w, h, rs, ol || "K"); }
  function eyes(cx, cy, blink) {
    for (const ex of [cx, cx + 5]) {
      if (blink) {
        seg(ex - 0.1, cy + 2.2, ex + 1, cy + 2.8, 0.4, 0.4, "6");
        seg(ex + 1, cy + 2.8, ex + 2.1, cy + 2.2, 0.4, 0.4, "6");
        continue;
      }
      const ex0 = ex + 1, ey0 = cy + 1.6;
      run("E" + TK + [ex, cy], () => {
        shape(ex0 - 2, ey0 - 2.6, ex0 + 2, ey0 + 2.6, (lx, ly, px, py, x, y) => {
          const nx = (lx - ex0) / 1.6, ny = (ly - ey0) / 2.2, d = nx * nx + ny * ny;
          if (d >= 1) return 0;
          GID = 54;
          let c = LC["6"];
          if (ny > -0.45) {
            const k = cl((ny + 0.45) / 1.2, 0, 1);
            c = mix(mix(LC["6"], LC["0"], 0.55), mix(LC["0"], LC["W"], 0.35), k);
            if (d > 0.62) c = mix(c, LC["6"], 0.55);
          }
          const hx = nx + 0.38, hy = ny + 0.5;
          if (hx * hx * 1.6 + hy * hy < 0.2) { GID = 87; return LC["W"]; }
          const sx = nx - 0.35, sy = ny - 0.62;
          if (sx * sx * 2 + sy * sy < 0.06) { GID = 87; return mix(LC["W"], LC["0"], 0.4); }
          return c;
        });
      });
    }
  }
  function mouth(cx, cy, kind) {
    if (kind === "open") {
      ell(cx + 4.5, cy + 0.6, 1.55, 1.15, "87");
      ell(cx + 4.4, cy + 1.2, 0.8, 0.5, "7");
    } else if (kind === "flat") {
      seg(cx + 3, cy + 0.4, cx + 6, cy + 0.4, 0.45, 0.45, "8");
    } else if (kind === "o") {
      ell(cx + 4, cy + 0.6, 0.9, 1.05, "87");
    } else {
      seg(cx + 2, cy - 0.1, cx + 3.2, cy + 1, 0.42, 0.42, "8");
      seg(cx + 3.2, cy + 1, cx + 4.8, cy + 1, 0.42, 0.42, "8");
      seg(cx + 4.8, cy + 1, cx + 6, cy - 0.1, 0.42, 0.42, "8");
    }
  }
  function blush(cx, cy) {
    for (const bx of [cx - 0.2, cx + 6.8]) {
      run("B" + TK + [bx, cy], () => shape(bx - 2, cy - 1.5, bx + 2, cy + 1.5, (lx, ly, px, py, x, y) => {
        const nx = (lx - bx) / 1.7, ny = (ly - cy - 0.2) / 0.95, d = nx * nx + ny * ny;
        if (d >= 1) return 0;
        GID = 55;
        return (1 - d) * 1.1 > B4[((y & 3) << 2) | (x & 3)] / 16 ? LC["7"] : 0;
      }));
    }
  }
  function head(hx, hy, o) {
    o = o || {};
    if (o.hair) oell(hx - 1, hy - 1, 9.6, 9.2, o.hair, "K");
    oell(hx + 1, hy + 1.5, 8.8, 8.2, o.skin || SK, "1");
    const fx = o.front ? hx - 2 : hx;
    eyes(fx, hy + 1, o.blink);
    blush(fx, hy + 6);
    mouth(fx, hy + 7, o.mouth);
  }
  function legs(pr, sr, d, h) {
    d = d || 0; h = h || 0;
    tube(31, 43, 30 - d, 59 - h, 3, 2.6, pr, "K");
    tube(38, 43, 39 + d, 59, 3, 2.6, pr, "K");
    shoe(29 - d, 61 - h, 4.2, 2.2, sr);
    shoe(41 + d, 61, 4.6, 2.2, sr);
  }
  function arm(sx, sy, ex, ey, hx, hy, rs, o) {
    o = o || {};
    const r = o.r || 2.7;
    tube(sx, sy, ex, ey, r + 0.2, r, rs, o.ol || "K");
    tube(ex, ey, hx, hy, r, r - 0.3, rs, o.ol || "K");
    oell(hx, hy, o.hr || 1.9, o.hr || 1.9, o.hand || "234", o.hol || "1");
  }

  function ink(c, k) { return pack(24 + (c & 255) * k, 14 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) { data[i] = c; continue; }
        let n = g[i - S];
        if (n) { data[i] = ink(n, 0.26); continue; }
        n = g[i - 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + S]; if (n) { data[i] = ink(n, 0.36); continue; }
        data[i] = 0;
      }
    }
    for (const q of post) {
      const X = Math.round((q[0] + 0.5) * Z - 0.5), Y = Math.round((q[1] + 0.5) * Z - 0.5), r = q[2], c1 = LC[q[3]], c2 = LC[q[4]];
      if (r === 0) {
        plot(X, Y, c1); plot(X + 1, Y, c1); plot(X, Y + 1, c1); plot(X + 1, Y + 1, c1);
        continue;
      }
      const L = Math.round(r * Z * 1.15) + 1;
      plot(X, Y, c2); plot(X + 1, Y, c2); plot(X, Y + 1, c2); plot(X + 1, Y + 1, c2);
      for (let k = 1; k <= L; k++) {
        const c = k <= 2 ? c2 : c1;
        plot(X - k, Y, c); plot(X + 1 + k, Y, c); plot(X, Y - k, c); plot(X, Y + 1 + k, c);
        if (k <= L / 2) { plot(X + 1 + k, Y + 1, c); plot(X - k, Y + 1, c); plot(X + 1, Y - k, c); plot(X + 1, Y + 1 + k, c); }
      }
      plot(X - 1, Y - 1, c1); plot(X + 2, Y - 1, c1); plot(X - 1, Y + 2, c1); plot(X + 2, Y + 2, c1);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(0.5 + 0.5 * Math.sin(ph));
    const blink = f === 30 || f === 31;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const lamp = pulse > 0.66 ? "w" : pulse > 0.33 ? "x" : "y";
    const sw = Math.sin(ph) * 0.05;
    legs("efgh", "tuv");
    // 肩に担いだつるはし（体の後ろ）
    xf(sw, 38, 34, 0, bob);
    tube(41, 43, 24, 11, 1.4, 1.4, "qrs", "K");
    cloth([[12, 15], [20, 7], [30, 7], [37, 12], [31, 11], [25, 11], [18, 14], [14, 19]], "mnop", "K");
    cloth([[28, 9], [31, 10], [30, 14], [27, 13]], "mnop", "K");
    xf(0, 0, 0, 0, bob);
    arm(29, 28, 28, 36, 30, 42, "ijk");
    cloth([[27, 25], [41, 25], [42, 44], [27, 44]], "ijk", "K");
    // つなぎ
    cloth([[28, 33], [40, 33], [42, 48], [27, 48]], "efgh", "K");
    cloth([[31, 26], [34, 26], [34, 34], [31, 34]], "efgh", "K");
    cloth([[36, 26], [39, 26], [39, 34], [36, 34]], "efgh", "K");
    rect(31, 38, 8, 4, "f"); rect(31, 38, 8, 1, "h");
    dot(32, 32, "x"); dot(37, 32, "x");
    // 手前の腕
    arm(39, 28, 43, 34, 39, 35, "ijk");
    hand(38, 34, 2);
    // 頭
    const hx = 34, hy = 16;
    head(hx, hy, { hair: "tuv", blink, mouth: "open" });
    rect(hx + 1, hy + 4, 3, 2, "z"); rect(hx + 7, hy + 6, 2, 2, "z"); rect(hx - 2, hy + 7, 2, 1, "z");
    cloth([[hx - 9, hy - 1], [hx - 5, hy - 7], [hx + 8, hy - 7], [hx + 10, hy - 3], [hx + 5, hy - 4], [hx - 4, hy - 3]], "tuv", "K");
    // ヘルメットとヘッドランプ
    oell(hx, hy - 7, 9.6, 5.6, "abcd", "K");
    oell(hx + 1, hy - 4, 10.4, 1.9, "abc", "K");
    rect(hx - 6, hy - 11, 3, 1, "d");
    oell(hx + 8, hy - 7, 3.4, 3.4, "yxw", "K");
    oell(hx + 8, hy - 7, 2, 2, lamp, "K");
    if (pulse > 0.4) { glint(hx + 13, hy - 7, "x"); glint(hx + 14, hy - 7, "w"); glint(hx + 13, hy - 10, "x"); glint(hx + 12, hy - 4, "x"); }
    if (pulse > 0.8) { glint(hx + 15, hy - 8, "x"); glint(hx + 8, hy - 13, "x"); }

  }

  return function(frame = 0) {
    g.fill(0);
    gl.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return miner_hi;
},
function(){
const guitarist_hi = (() => {
  // ロックギタリスト　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#101018","b":"#22222e","c":"#3c3c4e","d":"#5c5c72","e":"#7a0c1c","f":"#b81c30","g":"#ec3c4c","h":"#ff8a8a","i":"#1c2850","j":"#2c3c78","k":"#4458a8","l":"#6c84d8","m":"#8a90a8","n":"#c0c8dc","o":"#f4f8ff","p":"#2a2a34","q":"#4a4a58","r":"#6a6a7c","s":"#e8c070","t":"#fff0b0","u":"#5a3820","v":"#c8a060"});
  const N = 48;
  const MAT = {};
  const S = 164, Z = S / 76, BX = 4, BY = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const gl = new Uint8Array(S * S);
  const post = [];
  const SK = "334445";

  function pack(r, gg, b) { return (0xff000000 | (r & 255) | ((gg & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const LC = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    LC[k] = pack(n >> 16, n >> 8, n);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 暗→明の文字列を滑らかな段階色に展開する
  const KR = 20, RC = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function ramp(s, op) {
    const key = s + "|" + (op || "");
    let r = RC[key];
    if (r) return r;
    const n = s.length, c = new Uint32Array(KR), id = new Uint8Array(KR);
    for (let i = 0; i < KR; i++) {
      const f = n > 1 ? (i / (KR - 1)) * (n - 1) : 0;
      const k = Math.min(Math.max(n - 2, 0), f | 0);
      c[i] = n > 1 ? mix(LC[s[k]], LC[s[k + 1]], f - k) : LC[s[0]];
      id[i] = s.charCodeAt(Math.round(f));
    }
    let mat = MAT[s];
    if (!mat) mat = /^[0-9]+$/.test(s) ? "skin" : (op === "cloth" || op === "tube") ? "cloth" : "soft";
    return (RC[key] = { c, id, mat });
  }
  let GID = 0;
  function pk(r, t, x, y, d) {
    let k = Math.floor((t + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * (d || 0.07)) * (KR - 1) + 0.5);
    k = k < 0 ? 0 : k >= KR ? KR - 1 : k;
    GID = r.id[k];
    return r.c[k];
  }
  // 素材ごとの質感（布の織り目・髪の流れ・金属の筋など）
  function tone(m, t, lx, ly) {
    if (m === "cloth") {
      t += (vn(lx * 0.33 + 3, ly * 0.33 + 1) - 0.5) * 0.16;
      if (Math.abs(vn(lx * 0.21 + 9, ly * 0.27 + 5) - 0.5) < 0.026) t -= 0.12;
      t += ((Math.floor(lx * 1.1) + Math.floor(ly * 1.1)) & 1) ? 0.02 : -0.02;
    } else if (m === "hair") {
      t += (vn(lx * 1.25, ly * 0.2) - 0.5) * 0.36;
    } else if (m === "metal") {
      t = (t - 0.5) * 1.3 + 0.5 + (vn(lx * 0.12, ly * 1.7) - 0.5) * 0.12;
    } else if (m === "skin") {
      t += (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.05;
    } else if (m === "wood") {
      t += Math.sin((ly + 2.6 * vn(lx * 0.18, ly * 0.2)) * 2.3) * 0.07 + (vn(lx * 0.15, ly * 1.5) - 0.5) * 0.1;
    } else if (m === "leather") {
      t += (vn(lx * 0.9, ly * 0.9) - 0.5) * 0.14;
    } else if (m === "stone") {
      t += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.22 + (h2(Math.floor(lx * 1.4), Math.floor(ly * 1.4)) - 0.5) * 0.08;
    } else if (m === "fur") {
      t += (vn(lx * 0.8, ly * 0.9) - 0.5) * 0.32;
    } else if (m === "gloss") {
      t += (vn(lx * 0.3, ly * 0.3) - 0.5) * 0.04;
    } else {
      t += (vn(lx * 0.45, ly * 0.45) - 0.5) * 0.07;
    }
    return t;
  }

  // ── 描画命令の結果を使い回す（同じ形・同じ位置なら再計算しない）
  const cache = new Map();
  let rec = null, CA = 1, SA = 0, OX = 0, OY = 0, TX = BX, TY = BY, TK = "";
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + BX; TY = (ty || 0) + BY;
    TK = CA + "," + SA + "," + OX + "," + OY + "," + TX + "," + TY;
  }
  const OVT = {};
  function ovt(s) {
    let t = OVT[s];
    if (!t) { t = OVT[s] = new Uint8Array(128); for (let i = 0; i < s.length; i++) t[s.charCodeAt(i)] = 1; }
    return t;
  }
  function run(key, raster, over) {
    let e = key ? cache.get(key) : null;
    if (!e) {
      rec = [[], [], []];
      raster();
      e = { i: Int32Array.from(rec[0]), c: Uint32Array.from(rec[1]), d: Uint8Array.from(rec[2]) };
      rec = null;
      if (key) cache.set(key, e);
    }
    const I = e.i, C = e.c, D = e.d, n = I.length;
    if (!over) {
      for (let k = 0; k < n; k++) { const j = I[k]; g[j] = C[k]; gl[j] = D[k]; }
    } else {
      const T = ovt(over);
      for (let k = 0; k < n; k++) { const j = I[k]; if (T[gl[j]]) { g[j] = C[k]; gl[j] = D[k]; } }
    }
  }
  function conv(c) {
    if (typeof c === "string") { GID = c.charCodeAt(0); return LC[c] || 0; }
    return c || 0;
  }
  // 局所座標の矩形内を画素ごとに塗る。fn(lx,ly,px,py,x,y) は色(文字か数値)を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z - 0.5) - 1), xb = Math.min(S - 1, Math.ceil((e + 1) * Z - 0.5) + 1);
    const ya = Math.max(0, Math.floor(b * Z - 0.5) - 1), yb = Math.min(S - 1, Math.ceil((f + 1) * Z - 0.5) + 1);
    const lx0 = x0 - 0.5, lx1 = x1 + 0.5, ly0 = y0 - 0.5, ly1 = y1 + 0.5;
    const R0 = rec[0], R1 = rec[1], R2 = rec[2];
    for (let y = ya; y <= yb; y++) {
      const py = (y + 0.5) / Z - 0.5, dy = py - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const px = (x + 0.5) / Z - 0.5, dx = px - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < lx0 || lx > lx1 || ly < ly0 || ly > ly1) continue;
        GID = 0;
        const c = conv(fn(lx, ly, px, py, x, y));
        if (c) { R0.push(y * S + x); R1.push(c); R2.push(GID); }
      }
    }
  }
  function fk(c) { return typeof c === "function" ? null : c; }
  function rect(x, y, w, h, c, over) {
    const key = fk(c) !== null && typeof c === "string" ? "r" + TK + [x, y, w, h, c] : null;
    run(key, () => shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c), over);
  }
  function dot(x, y, c) { rect(x, y, 1, 1, c); }
  function cellN(lx, ly, cx, cy, rx, ry) {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
    return nx * nx + ny * ny;
  }
  // 球状の陰影つき楕円
  function ellRaw(cx, cy, rx, ry, rp, x0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof rp === "string") return LC[rp];
      const nz = Math.sqrt(1 - d);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * nz;
      let t = 0.07 + 0.98 * v;
      const rim = nx * 0.6 + ny * 0.8;
      if (rim > 0.45 && nz < 0.5) t += (rim - 0.45) * 0.34;
      return pk(rp, tone(rp.mat, t, lx, ly), x, y);
    });
  }
  function ell(cx, cy, rx, ry, rs, over) {
    const key = typeof rs === "string" ? "e" + TK + [cx, cy, rx, ry, rs] : null;
    run(key, () => ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell")), over);
  }
  function oell(cx, cy, rx, ry, rs, ol, over) {
    const key = typeof rs === "string" ? "o" + TK + [cx, cy, rx, ry, rs, ol] : null;
    run(key, () => {
      if (ol) ellRaw(cx, cy, rx + OLW, ry + OLW, ol);
      ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell"));
    }, over);
  }
  const OLW = 0.55;
  function segRaw(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof c === "function" ? c(lx, ly, px, py, t) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const key = typeof c === "string" ? "s" + TK + [x0, y0, x1, y1, r0, r1, c] : null;
    run(key, () => segRaw(x0, y0, x1, y1, r0, r1, c), over);
  }
  function tubeRaw(x0, y0, x1, y1, r0, r1, rp) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    segRaw(x0, y0, x1, y1, r0, r1, (lx, ly, px, py, t) => {
      const cx = x0 + t * dx, cy = y0 + t * dy, r = (r0 + (r1 - r0) * t) || 1;
      const d = ((lx - cx) * nx + (ly - cy) * ny) / r;
      let v = 0.5 + 0.46 * d - 0.12 * d * d;
      if (d < -0.72) v += (-0.72 - d) * 0.3;
      const X = Math.round(px * Z), Y = Math.round(py * Z);
      return pk(rp, tone(rp.mat, v, lx, ly), X, Y);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, rs, ol, over) {
    const key = "t" + TK + [x0, y0, x1, y1, r0, r1, rs, ol];
    run(key, () => {
      if (ol) segRaw(x0, y0, x1, y1, r0 + OLW, r1 + OLW, ol);
      tubeRaw(x0, y0, x1, y1, r0, r1, ramp(rs, "tube"));
    }, over);
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polyRaw(p, c, pad) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a - pad, b - pad, e + pad, f + pad, (lx, ly, px, py, x, y) =>
      inPoly(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, px, py, x, y) : c) : 0);
  }
  function poly(p, c, over) {
    const key = typeof c === "string" ? "p" + TK + JSON.stringify(p) + c : null;
    run(key, () => polyRaw(p, c, 0), over);
  }
  const OFS8 = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
  // 陰影つき多角形（左上から光が当たる布）
  function cloth(p, rs, ol, over) {
    const key = "c" + TK + JSON.stringify(p) + rs + ol;
    run(key, () => {
      if (ol) for (const o of OFS8) polyRaw(p.map(q => [q[0] + o[0] * OLW, q[1] + o[1] * OLW]), ol, 0);
      let a = 999, b = 999, e = -999, f = -999;
      for (const q of p) {
        if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      }
      const rp = ramp(rs, "cloth");
      polyRaw(p, (lx, ly, px, py, x, y) => {
        const u = (lx - a) / ((e - a) || 1), v = (ly - b) / ((f - b) || 1);
        return pk(rp, tone(rp.mat, 1.06 - 0.72 * u - 0.3 * v, lx, ly), x, y);
      }, 0);
    }, over);
  }

  function glint(x, y, c) { post.push([x + BX, y + BY, 0, c, c]); }
  function sparkle(x, y, r, c, c2) { post.push([x + BX, y + BY, r, c, c2 || c]); }

  // ── 顔・手・足など共通パーツ
  function hand(x, y, r) { oell(x, y, r || 1.8, r || 1.8, "234", "1"); }
  function shoe(x, y, w, h, rs, ol) { oell(x, y, w, h, rs, ol || "K"); }
  function eyes(cx, cy, blink) {
    for (const ex of [cx, cx + 5]) {
      if (blink) {
        seg(ex - 0.1, cy + 2.2, ex + 1, cy + 2.8, 0.4, 0.4, "6");
        seg(ex + 1, cy + 2.8, ex + 2.1, cy + 2.2, 0.4, 0.4, "6");
        continue;
      }
      const ex0 = ex + 1, ey0 = cy + 1.6;
      run("E" + TK + [ex, cy], () => {
        shape(ex0 - 2, ey0 - 2.6, ex0 + 2, ey0 + 2.6, (lx, ly, px, py, x, y) => {
          const nx = (lx - ex0) / 1.6, ny = (ly - ey0) / 2.2, d = nx * nx + ny * ny;
          if (d >= 1) return 0;
          GID = 54;
          let c = LC["6"];
          if (ny > -0.45) {
            const k = cl((ny + 0.45) / 1.2, 0, 1);
            c = mix(mix(LC["6"], LC["0"], 0.55), mix(LC["0"], LC["W"], 0.35), k);
            if (d > 0.62) c = mix(c, LC["6"], 0.55);
          }
          const hx = nx + 0.38, hy = ny + 0.5;
          if (hx * hx * 1.6 + hy * hy < 0.2) { GID = 87; return LC["W"]; }
          const sx = nx - 0.35, sy = ny - 0.62;
          if (sx * sx * 2 + sy * sy < 0.06) { GID = 87; return mix(LC["W"], LC["0"], 0.4); }
          return c;
        });
      });
    }
  }
  function mouth(cx, cy, kind) {
    if (kind === "open") {
      ell(cx + 4.5, cy + 0.6, 1.55, 1.15, "87");
      ell(cx + 4.4, cy + 1.2, 0.8, 0.5, "7");
    } else if (kind === "flat") {
      seg(cx + 3, cy + 0.4, cx + 6, cy + 0.4, 0.45, 0.45, "8");
    } else if (kind === "o") {
      ell(cx + 4, cy + 0.6, 0.9, 1.05, "87");
    } else {
      seg(cx + 2, cy - 0.1, cx + 3.2, cy + 1, 0.42, 0.42, "8");
      seg(cx + 3.2, cy + 1, cx + 4.8, cy + 1, 0.42, 0.42, "8");
      seg(cx + 4.8, cy + 1, cx + 6, cy - 0.1, 0.42, 0.42, "8");
    }
  }
  function blush(cx, cy) {
    for (const bx of [cx - 0.2, cx + 6.8]) {
      run("B" + TK + [bx, cy], () => shape(bx - 2, cy - 1.5, bx + 2, cy + 1.5, (lx, ly, px, py, x, y) => {
        const nx = (lx - bx) / 1.7, ny = (ly - cy - 0.2) / 0.95, d = nx * nx + ny * ny;
        if (d >= 1) return 0;
        GID = 55;
        return (1 - d) * 1.1 > B4[((y & 3) << 2) | (x & 3)] / 16 ? LC["7"] : 0;
      }));
    }
  }
  function head(hx, hy, o) {
    o = o || {};
    if (o.hair) oell(hx - 1, hy - 1, 9.6, 9.2, o.hair, "K");
    oell(hx + 1, hy + 1.5, 8.8, 8.2, o.skin || SK, "1");
    const fx = o.front ? hx - 2 : hx;
    eyes(fx, hy + 1, o.blink);
    blush(fx, hy + 6);
    mouth(fx, hy + 7, o.mouth);
  }
  function legs(pr, sr, d, h) {
    d = d || 0; h = h || 0;
    tube(31, 43, 30 - d, 59 - h, 3, 2.6, pr, "K");
    tube(38, 43, 39 + d, 59, 3, 2.6, pr, "K");
    shoe(29 - d, 61 - h, 4.2, 2.2, sr);
    shoe(41 + d, 61, 4.6, 2.2, sr);
  }
  function arm(sx, sy, ex, ey, hx, hy, rs, o) {
    o = o || {};
    const r = o.r || 2.7;
    tube(sx, sy, ex, ey, r + 0.2, r, rs, o.ol || "K");
    tube(ex, ey, hx, hy, r, r - 0.3, rs, o.ol || "K");
    oell(hx, hy, o.hr || 1.9, o.hr || 1.9, o.hand || "234", o.hol || "1");
  }

  function ink(c, k) { return pack(24 + (c & 255) * k, 14 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) { data[i] = c; continue; }
        let n = g[i - S];
        if (n) { data[i] = ink(n, 0.26); continue; }
        n = g[i - 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + S]; if (n) { data[i] = ink(n, 0.36); continue; }
        data[i] = 0;
      }
    }
    for (const q of post) {
      const X = Math.round((q[0] + 0.5) * Z - 0.5), Y = Math.round((q[1] + 0.5) * Z - 0.5), r = q[2], c1 = LC[q[3]], c2 = LC[q[4]];
      if (r === 0) {
        plot(X, Y, c1); plot(X + 1, Y, c1); plot(X, Y + 1, c1); plot(X + 1, Y + 1, c1);
        continue;
      }
      const L = Math.round(r * Z * 1.15) + 1;
      plot(X, Y, c2); plot(X + 1, Y, c2); plot(X, Y + 1, c2); plot(X + 1, Y + 1, c2);
      for (let k = 1; k <= L; k++) {
        const c = k <= 2 ? c2 : c1;
        plot(X - k, Y, c); plot(X + 1 + k, Y, c); plot(X, Y - k, c); plot(X, Y + 1 + k, c);
        if (k <= L / 2) { plot(X + 1 + k, Y + 1, c); plot(X - k, Y + 1, c); plot(X + 1, Y - k, c); plot(X + 1, Y + 1 + k, c); }
      }
      plot(X - 1, Y - 1, c1); plot(X + 2, Y - 1, c1); plot(X - 1, Y + 2, c1); plot(X + 2, Y + 2, c1);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(0.5 + 0.5 * Math.sin(ph));
    const blink = f === 30 || f === 31;
    const beat = Math.round(0.5 + 0.5 * Math.sin(ph * 4));
    const sk = Math.round(Math.sin(ph * 4 + 1.6) * 2.2);
    const hair = Math.round(Math.sin(ph * 4 - 0.8) * 1.2);
    legs("ijkl", "abcd", beat, 0);
    xf(0, 0, 0, 0, beat);
    arm(29, 28, 28, 36, 31, 41, "abcd");
    cloth([[27, 25], [41, 25], [42, 44], [27, 44]], "abcd", "K");
    cloth([[30, 25], [37, 25], [35, 33], [32, 33]], "p", "K");
    rect(33, 26, 3, 7, "q");
    for (const q of [[28, 28], [30, 35], [39, 31], [40, 39], [28, 41]]) dot(q[0], q[1], "n");
    rect(27, 42, 15, 2, "u"); dot(35, 42, "s");
    // ギター
    tube(41, 45, 57, 35, 1.5, 1.3, "uuv", "K");
    cloth([[55, 31], [61, 32], [60, 37], [55, 36]], "efgh", "K");
    oell(48, 43, 4.5, 6.5, "efgh", "K");
    oell(37, 43, 5.5, 5, "efgh", "K");
    oell(41, 41, 7, 7.5, "efgh", "K");
    rect(38, 42, 7, 2, "m"); rect(36, 44, 8, 1, "r");
    oell(41, 46, 1.8, 1.8, "ij", "K");
    for (let k = 0; k < 3; k++) { dot(46 + k * 3, 42 - k * 2, "o"); }
    tube(41, 45, 57, 35, 0.5, 0.5, "mno");
    // 肩ひも
    seg(36, 25, 31, 40, 0.8, 0.8, "u", "abcd");
    // 手前の腕（ストローク）
    arm(39, 28, 44, 35 - (sk > 0 ? 1 : 0), 45, 40 + sk, "abcd");
    // 奥の腕（ネック）
    arm(38, 30, 46, 37, 50, 36, "abcd");
    // 頭
    const hx = 34, hy = 15;
    for (let k = 0; k < 5; k++) tube(hx - 3 + k * 3, hy - 6, hx - 7 + k * 4 + (k < 2 ? hair : 0), hy - 14 - (k & 1) * 2, 2.6, 0.5, "pqr", "K");
    head(hx, hy, { hair: "pqr", blink, mouth: "open" });
    cloth([[hx - 9, hy - 1], [hx - 6, hy - 8], [hx + 3, hy - 9], [hx + 10, hy - 4], [hx + 8, hy - 3], [hx + 4, hy - 6], [hx - 1, hy - 3], [hx - 5, hy + 3]], "pqr", "K");
    rect(hx, hy - 2, 3, 1, "p"); rect(hx + 5, hy - 2, 3, 1, "p");
    if (beat) { glint(58, 40, "t"); glint(60, 42, "s"); }

  }

  return function(frame = 0) {
    g.fill(0);
    gl.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return guitarist_hi;
},
function(){
const weddingbride_hi = (() => {
  // 純白の花嫁　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#a8b0d4","b":"#d0d8f0","c":"#eef2fc","d":"#ffffff","e":"#c8d4f0","f":"#e8eefc","m":"#d83c78","n":"#f46c9c","o":"#ff9cc0","p":"#ffd0e0","q":"#2c6a38","r":"#48a458","s":"#4a2a20","t":"#6e4030","u":"#945a40","v":"#b87a58","y":"#ffd860","z":"#fff6c0"});
  const N = 48;
  const MAT = {};
  const S = 164, Z = S / 76, BX = 4, BY = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const gl = new Uint8Array(S * S);
  const post = [];
  const SK = "334445";

  function pack(r, gg, b) { return (0xff000000 | (r & 255) | ((gg & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const LC = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    LC[k] = pack(n >> 16, n >> 8, n);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 暗→明の文字列を滑らかな段階色に展開する
  const KR = 20, RC = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function ramp(s, op) {
    const key = s + "|" + (op || "");
    let r = RC[key];
    if (r) return r;
    const n = s.length, c = new Uint32Array(KR), id = new Uint8Array(KR);
    for (let i = 0; i < KR; i++) {
      const f = n > 1 ? (i / (KR - 1)) * (n - 1) : 0;
      const k = Math.min(Math.max(n - 2, 0), f | 0);
      c[i] = n > 1 ? mix(LC[s[k]], LC[s[k + 1]], f - k) : LC[s[0]];
      id[i] = s.charCodeAt(Math.round(f));
    }
    let mat = MAT[s];
    if (!mat) mat = /^[0-9]+$/.test(s) ? "skin" : (op === "cloth" || op === "tube") ? "cloth" : "soft";
    return (RC[key] = { c, id, mat });
  }
  let GID = 0;
  function pk(r, t, x, y, d) {
    let k = Math.floor((t + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * (d || 0.07)) * (KR - 1) + 0.5);
    k = k < 0 ? 0 : k >= KR ? KR - 1 : k;
    GID = r.id[k];
    return r.c[k];
  }
  // 素材ごとの質感（布の織り目・髪の流れ・金属の筋など）
  function tone(m, t, lx, ly) {
    if (m === "cloth") {
      t += (vn(lx * 0.33 + 3, ly * 0.33 + 1) - 0.5) * 0.16;
      if (Math.abs(vn(lx * 0.21 + 9, ly * 0.27 + 5) - 0.5) < 0.026) t -= 0.12;
      t += ((Math.floor(lx * 1.1) + Math.floor(ly * 1.1)) & 1) ? 0.02 : -0.02;
    } else if (m === "hair") {
      t += (vn(lx * 1.25, ly * 0.2) - 0.5) * 0.36;
    } else if (m === "metal") {
      t = (t - 0.5) * 1.3 + 0.5 + (vn(lx * 0.12, ly * 1.7) - 0.5) * 0.12;
    } else if (m === "skin") {
      t += (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.05;
    } else if (m === "wood") {
      t += Math.sin((ly + 2.6 * vn(lx * 0.18, ly * 0.2)) * 2.3) * 0.07 + (vn(lx * 0.15, ly * 1.5) - 0.5) * 0.1;
    } else if (m === "leather") {
      t += (vn(lx * 0.9, ly * 0.9) - 0.5) * 0.14;
    } else if (m === "stone") {
      t += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.22 + (h2(Math.floor(lx * 1.4), Math.floor(ly * 1.4)) - 0.5) * 0.08;
    } else if (m === "fur") {
      t += (vn(lx * 0.8, ly * 0.9) - 0.5) * 0.32;
    } else if (m === "gloss") {
      t += (vn(lx * 0.3, ly * 0.3) - 0.5) * 0.04;
    } else {
      t += (vn(lx * 0.45, ly * 0.45) - 0.5) * 0.07;
    }
    return t;
  }

  // ── 描画命令の結果を使い回す（同じ形・同じ位置なら再計算しない）
  const cache = new Map();
  let rec = null, CA = 1, SA = 0, OX = 0, OY = 0, TX = BX, TY = BY, TK = "";
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + BX; TY = (ty || 0) + BY;
    TK = CA + "," + SA + "," + OX + "," + OY + "," + TX + "," + TY;
  }
  const OVT = {};
  function ovt(s) {
    let t = OVT[s];
    if (!t) { t = OVT[s] = new Uint8Array(128); for (let i = 0; i < s.length; i++) t[s.charCodeAt(i)] = 1; }
    return t;
  }
  function run(key, raster, over) {
    let e = key ? cache.get(key) : null;
    if (!e) {
      rec = [[], [], []];
      raster();
      e = { i: Int32Array.from(rec[0]), c: Uint32Array.from(rec[1]), d: Uint8Array.from(rec[2]) };
      rec = null;
      if (key) cache.set(key, e);
    }
    const I = e.i, C = e.c, D = e.d, n = I.length;
    if (!over) {
      for (let k = 0; k < n; k++) { const j = I[k]; g[j] = C[k]; gl[j] = D[k]; }
    } else {
      const T = ovt(over);
      for (let k = 0; k < n; k++) { const j = I[k]; if (T[gl[j]]) { g[j] = C[k]; gl[j] = D[k]; } }
    }
  }
  function conv(c) {
    if (typeof c === "string") { GID = c.charCodeAt(0); return LC[c] || 0; }
    return c || 0;
  }
  // 局所座標の矩形内を画素ごとに塗る。fn(lx,ly,px,py,x,y) は色(文字か数値)を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z - 0.5) - 1), xb = Math.min(S - 1, Math.ceil((e + 1) * Z - 0.5) + 1);
    const ya = Math.max(0, Math.floor(b * Z - 0.5) - 1), yb = Math.min(S - 1, Math.ceil((f + 1) * Z - 0.5) + 1);
    const lx0 = x0 - 0.5, lx1 = x1 + 0.5, ly0 = y0 - 0.5, ly1 = y1 + 0.5;
    const R0 = rec[0], R1 = rec[1], R2 = rec[2];
    for (let y = ya; y <= yb; y++) {
      const py = (y + 0.5) / Z - 0.5, dy = py - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const px = (x + 0.5) / Z - 0.5, dx = px - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < lx0 || lx > lx1 || ly < ly0 || ly > ly1) continue;
        GID = 0;
        const c = conv(fn(lx, ly, px, py, x, y));
        if (c) { R0.push(y * S + x); R1.push(c); R2.push(GID); }
      }
    }
  }
  function fk(c) { return typeof c === "function" ? null : c; }
  function rect(x, y, w, h, c, over) {
    const key = fk(c) !== null && typeof c === "string" ? "r" + TK + [x, y, w, h, c] : null;
    run(key, () => shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c), over);
  }
  function dot(x, y, c) { rect(x, y, 1, 1, c); }
  function cellN(lx, ly, cx, cy, rx, ry) {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
    return nx * nx + ny * ny;
  }
  // 球状の陰影つき楕円
  function ellRaw(cx, cy, rx, ry, rp, x0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof rp === "string") return LC[rp];
      const nz = Math.sqrt(1 - d);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * nz;
      let t = 0.07 + 0.98 * v;
      const rim = nx * 0.6 + ny * 0.8;
      if (rim > 0.45 && nz < 0.5) t += (rim - 0.45) * 0.34;
      return pk(rp, tone(rp.mat, t, lx, ly), x, y);
    });
  }
  function ell(cx, cy, rx, ry, rs, over) {
    const key = typeof rs === "string" ? "e" + TK + [cx, cy, rx, ry, rs] : null;
    run(key, () => ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell")), over);
  }
  function oell(cx, cy, rx, ry, rs, ol, over) {
    const key = typeof rs === "string" ? "o" + TK + [cx, cy, rx, ry, rs, ol] : null;
    run(key, () => {
      if (ol) ellRaw(cx, cy, rx + OLW, ry + OLW, ol);
      ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell"));
    }, over);
  }
  const OLW = 0.55;
  function segRaw(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof c === "function" ? c(lx, ly, px, py, t) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const key = typeof c === "string" ? "s" + TK + [x0, y0, x1, y1, r0, r1, c] : null;
    run(key, () => segRaw(x0, y0, x1, y1, r0, r1, c), over);
  }
  function tubeRaw(x0, y0, x1, y1, r0, r1, rp) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    segRaw(x0, y0, x1, y1, r0, r1, (lx, ly, px, py, t) => {
      const cx = x0 + t * dx, cy = y0 + t * dy, r = (r0 + (r1 - r0) * t) || 1;
      const d = ((lx - cx) * nx + (ly - cy) * ny) / r;
      let v = 0.5 + 0.46 * d - 0.12 * d * d;
      if (d < -0.72) v += (-0.72 - d) * 0.3;
      const X = Math.round(px * Z), Y = Math.round(py * Z);
      return pk(rp, tone(rp.mat, v, lx, ly), X, Y);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, rs, ol, over) {
    const key = "t" + TK + [x0, y0, x1, y1, r0, r1, rs, ol];
    run(key, () => {
      if (ol) segRaw(x0, y0, x1, y1, r0 + OLW, r1 + OLW, ol);
      tubeRaw(x0, y0, x1, y1, r0, r1, ramp(rs, "tube"));
    }, over);
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polyRaw(p, c, pad) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a - pad, b - pad, e + pad, f + pad, (lx, ly, px, py, x, y) =>
      inPoly(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, px, py, x, y) : c) : 0);
  }
  function poly(p, c, over) {
    const key = typeof c === "string" ? "p" + TK + JSON.stringify(p) + c : null;
    run(key, () => polyRaw(p, c, 0), over);
  }
  const OFS8 = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
  // 陰影つき多角形（左上から光が当たる布）
  function cloth(p, rs, ol, over) {
    const key = "c" + TK + JSON.stringify(p) + rs + ol;
    run(key, () => {
      if (ol) for (const o of OFS8) polyRaw(p.map(q => [q[0] + o[0] * OLW, q[1] + o[1] * OLW]), ol, 0);
      let a = 999, b = 999, e = -999, f = -999;
      for (const q of p) {
        if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      }
      const rp = ramp(rs, "cloth");
      polyRaw(p, (lx, ly, px, py, x, y) => {
        const u = (lx - a) / ((e - a) || 1), v = (ly - b) / ((f - b) || 1);
        return pk(rp, tone(rp.mat, 1.06 - 0.72 * u - 0.3 * v, lx, ly), x, y);
      }, 0);
    }, over);
  }

  function glint(x, y, c) { post.push([x + BX, y + BY, 0, c, c]); }
  function sparkle(x, y, r, c, c2) { post.push([x + BX, y + BY, r, c, c2 || c]); }

  // ── 顔・手・足など共通パーツ
  function hand(x, y, r) { oell(x, y, r || 1.8, r || 1.8, "234", "1"); }
  function shoe(x, y, w, h, rs, ol) { oell(x, y, w, h, rs, ol || "K"); }
  function eyes(cx, cy, blink) {
    for (const ex of [cx, cx + 5]) {
      if (blink) {
        seg(ex - 0.1, cy + 2.2, ex + 1, cy + 2.8, 0.4, 0.4, "6");
        seg(ex + 1, cy + 2.8, ex + 2.1, cy + 2.2, 0.4, 0.4, "6");
        continue;
      }
      const ex0 = ex + 1, ey0 = cy + 1.6;
      run("E" + TK + [ex, cy], () => {
        shape(ex0 - 2, ey0 - 2.6, ex0 + 2, ey0 + 2.6, (lx, ly, px, py, x, y) => {
          const nx = (lx - ex0) / 1.6, ny = (ly - ey0) / 2.2, d = nx * nx + ny * ny;
          if (d >= 1) return 0;
          GID = 54;
          let c = LC["6"];
          if (ny > -0.45) {
            const k = cl((ny + 0.45) / 1.2, 0, 1);
            c = mix(mix(LC["6"], LC["0"], 0.55), mix(LC["0"], LC["W"], 0.35), k);
            if (d > 0.62) c = mix(c, LC["6"], 0.55);
          }
          const hx = nx + 0.38, hy = ny + 0.5;
          if (hx * hx * 1.6 + hy * hy < 0.2) { GID = 87; return LC["W"]; }
          const sx = nx - 0.35, sy = ny - 0.62;
          if (sx * sx * 2 + sy * sy < 0.06) { GID = 87; return mix(LC["W"], LC["0"], 0.4); }
          return c;
        });
      });
    }
  }
  function mouth(cx, cy, kind) {
    if (kind === "open") {
      ell(cx + 4.5, cy + 0.6, 1.55, 1.15, "87");
      ell(cx + 4.4, cy + 1.2, 0.8, 0.5, "7");
    } else if (kind === "flat") {
      seg(cx + 3, cy + 0.4, cx + 6, cy + 0.4, 0.45, 0.45, "8");
    } else if (kind === "o") {
      ell(cx + 4, cy + 0.6, 0.9, 1.05, "87");
    } else {
      seg(cx + 2, cy - 0.1, cx + 3.2, cy + 1, 0.42, 0.42, "8");
      seg(cx + 3.2, cy + 1, cx + 4.8, cy + 1, 0.42, 0.42, "8");
      seg(cx + 4.8, cy + 1, cx + 6, cy - 0.1, 0.42, 0.42, "8");
    }
  }
  function blush(cx, cy) {
    for (const bx of [cx - 0.2, cx + 6.8]) {
      run("B" + TK + [bx, cy], () => shape(bx - 2, cy - 1.5, bx + 2, cy + 1.5, (lx, ly, px, py, x, y) => {
        const nx = (lx - bx) / 1.7, ny = (ly - cy - 0.2) / 0.95, d = nx * nx + ny * ny;
        if (d >= 1) return 0;
        GID = 55;
        return (1 - d) * 1.1 > B4[((y & 3) << 2) | (x & 3)] / 16 ? LC["7"] : 0;
      }));
    }
  }
  function head(hx, hy, o) {
    o = o || {};
    if (o.hair) oell(hx - 1, hy - 1, 9.6, 9.2, o.hair, "K");
    oell(hx + 1, hy + 1.5, 8.8, 8.2, o.skin || SK, "1");
    const fx = o.front ? hx - 2 : hx;
    eyes(fx, hy + 1, o.blink);
    blush(fx, hy + 6);
    mouth(fx, hy + 7, o.mouth);
  }
  function legs(pr, sr, d, h) {
    d = d || 0; h = h || 0;
    tube(31, 43, 30 - d, 59 - h, 3, 2.6, pr, "K");
    tube(38, 43, 39 + d, 59, 3, 2.6, pr, "K");
    shoe(29 - d, 61 - h, 4.2, 2.2, sr);
    shoe(41 + d, 61, 4.6, 2.2, sr);
  }
  function arm(sx, sy, ex, ey, hx, hy, rs, o) {
    o = o || {};
    const r = o.r || 2.7;
    tube(sx, sy, ex, ey, r + 0.2, r, rs, o.ol || "K");
    tube(ex, ey, hx, hy, r, r - 0.3, rs, o.ol || "K");
    oell(hx, hy, o.hr || 1.9, o.hr || 1.9, o.hand || "234", o.hol || "1");
  }

  function ink(c, k) { return pack(24 + (c & 255) * k, 14 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) { data[i] = c; continue; }
        let n = g[i - S];
        if (n) { data[i] = ink(n, 0.26); continue; }
        n = g[i - 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + S]; if (n) { data[i] = ink(n, 0.36); continue; }
        data[i] = 0;
      }
    }
    for (const q of post) {
      const X = Math.round((q[0] + 0.5) * Z - 0.5), Y = Math.round((q[1] + 0.5) * Z - 0.5), r = q[2], c1 = LC[q[3]], c2 = LC[q[4]];
      if (r === 0) {
        plot(X, Y, c1); plot(X + 1, Y, c1); plot(X, Y + 1, c1); plot(X + 1, Y + 1, c1);
        continue;
      }
      const L = Math.round(r * Z * 1.15) + 1;
      plot(X, Y, c2); plot(X + 1, Y, c2); plot(X, Y + 1, c2); plot(X + 1, Y + 1, c2);
      for (let k = 1; k <= L; k++) {
        const c = k <= 2 ? c2 : c1;
        plot(X - k, Y, c); plot(X + 1 + k, Y, c); plot(X, Y - k, c); plot(X, Y + 1 + k, c);
        if (k <= L / 2) { plot(X + 1 + k, Y + 1, c); plot(X - k, Y + 1, c); plot(X + 1, Y - k, c); plot(X + 1, Y + 1 + k, c); }
      }
      plot(X - 1, Y - 1, c1); plot(X + 2, Y - 1, c1); plot(X - 1, Y + 2, c1); plot(X + 2, Y + 2, c1);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(0.5 + 0.5 * Math.sin(ph));
    const blink = f === 30 || f === 31;
    const sway = (y) => Math.round(Math.sin(ph - y * 0.12) * (y - 14) * 0.09);
    const tw = Math.sin(ph * 2) > 0.5;
    // ロングベール（後ろ）
    for (let y = 14; y <= 55; y++) {
      const half = Math.round(9 + (y - 14) * 0.2), cx = 34 + sway(y);
      for (let x = cx - half; x <= cx + half; x++) {
        const edge = x === cx - half || x === cx + half;
        dot(x, y, edge ? "e" : ((x + y) & 1 ? "f" : "e"));
      }
    }
    for (let x = 0; x < 20; x++) dot(25 + x + sway(55) - 3, 56, x & 1 ? "d" : "b");
    xf(0, 0, 0, 0, bob);
    // ドレス
    cloth([[28, 36], [40, 36], [52, 58], [16, 58]], "abcd", "K");
    for (let k = 0; k < 6; k++) { const x = 21 + k * 5; rect(x, 48, 1, 9, "b"); rect(x + 1, 50, 1, 7, "a"); }
    for (let x = 16; x <= 52; x++) dot(x, 58, x % 3 ? "d" : "b");
    cloth([[28, 25], [40, 25], [41, 38], [27, 38]], "bcd", "K");
    cloth([[30, 24], [38, 24], [37, 28], [31, 28]], "3445", "1");
    rect(27, 36, 15, 2, "a");
    oell(34, 37, 2.2, 2, "mno", "K");
    // 腕とブーケ
    tube(28, 28, 27, 36, 2.3, 2, "bcd", "K");
    tube(40, 28, 41, 36, 2.3, 2, "bcd", "K");
    oell(31, 40, 1.8, 1.8, "234", "1");
    oell(38, 40, 1.8, 1.8, "234", "1");
    const bb = Math.round(Math.sin(ph) * 0.8);
    for (const q of [[-5, 1], [5, 1], [0, 3]]) tube(34 + q[0] * 0.3, 42 + bb, 34 + q[0], 48 + bb + q[1], 1, 1, "q", "K");
    for (const q of [[-4, -1, "mno"], [4, -1, "nop"], [0, -4, "nop"], [-2, 2, "mno"], [3, 2, "mno"], [0, 0, "op"]]) oell(34 + q[0], 41 + bb + q[1], 2.9, 2.9, q[2], "m");
    // 頭
    const hx = 34, hy = 15;
    oell(hx + 1, hy - 8, 6, 4, "stuv", "K");
    head(hx, hy, { hair: "stuv", blink, mouth: "smile", front: true });
    cloth([[hx - 9, hy], [hx - 7, hy - 8], [hx, hy - 10], [hx + 9, hy - 7], [hx + 10, hy], [hx + 7, hy - 4], [hx + 2, hy - 5], [hx - 3, hy - 3], [hx - 7, hy + 4]], "stuv", "K");
    rect(hx - 2, hy - 2, 3, 1, "t"); rect(hx + 3, hy - 2, 3, 1, "t");
    // ティアラ
    for (let k = -4; k <= 6; k += 2) dot(hx + k, hy - 8 - (k % 4 === 0 ? 1 : 0), "y");
    dot(hx + 1, hy - 10, "z");
    if (tw) sparkle(hx + 1, hy - 12, 1, "z", "z");

  }

  return function(frame = 0) {
    g.fill(0);
    gl.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return weddingbride_hi;
},
function(){
const viking_hi = (() => {
  // 北欧のヴァイキング　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#4a5268","b":"#7a8298","c":"#aab2c8","d":"#dce4f4","e":"#b8a888","f":"#d8ccaa","g":"#f4ecd0","h":"#fffff0","i":"#7a1c10","j":"#b03418","k":"#e0602a","l":"#ff9248","m":"#5a4030","n":"#7e5c44","o":"#a88060","p":"#d8b890","q":"#2a3a5a","r":"#44587e","s":"#6a80a8","t":"#3a2a20","u":"#5a4030","v":"#7a5a40","w":"#8a5a2c","x":"#b88448","y":"#e0b068","z":"#c42030"});
  const N = 48;
  const MAT = {};
  const S = 164, Z = S / 76, BX = 4, BY = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const gl = new Uint8Array(S * S);
  const post = [];
  const SK = "334445";

  function pack(r, gg, b) { return (0xff000000 | (r & 255) | ((gg & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const LC = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    LC[k] = pack(n >> 16, n >> 8, n);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 暗→明の文字列を滑らかな段階色に展開する
  const KR = 20, RC = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function ramp(s, op) {
    const key = s + "|" + (op || "");
    let r = RC[key];
    if (r) return r;
    const n = s.length, c = new Uint32Array(KR), id = new Uint8Array(KR);
    for (let i = 0; i < KR; i++) {
      const f = n > 1 ? (i / (KR - 1)) * (n - 1) : 0;
      const k = Math.min(Math.max(n - 2, 0), f | 0);
      c[i] = n > 1 ? mix(LC[s[k]], LC[s[k + 1]], f - k) : LC[s[0]];
      id[i] = s.charCodeAt(Math.round(f));
    }
    let mat = MAT[s];
    if (!mat) mat = /^[0-9]+$/.test(s) ? "skin" : (op === "cloth" || op === "tube") ? "cloth" : "soft";
    return (RC[key] = { c, id, mat });
  }
  let GID = 0;
  function pk(r, t, x, y, d) {
    let k = Math.floor((t + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * (d || 0.07)) * (KR - 1) + 0.5);
    k = k < 0 ? 0 : k >= KR ? KR - 1 : k;
    GID = r.id[k];
    return r.c[k];
  }
  // 素材ごとの質感（布の織り目・髪の流れ・金属の筋など）
  function tone(m, t, lx, ly) {
    if (m === "cloth") {
      t += (vn(lx * 0.33 + 3, ly * 0.33 + 1) - 0.5) * 0.16;
      if (Math.abs(vn(lx * 0.21 + 9, ly * 0.27 + 5) - 0.5) < 0.026) t -= 0.12;
      t += ((Math.floor(lx * 1.1) + Math.floor(ly * 1.1)) & 1) ? 0.02 : -0.02;
    } else if (m === "hair") {
      t += (vn(lx * 1.25, ly * 0.2) - 0.5) * 0.36;
    } else if (m === "metal") {
      t = (t - 0.5) * 1.3 + 0.5 + (vn(lx * 0.12, ly * 1.7) - 0.5) * 0.12;
    } else if (m === "skin") {
      t += (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.05;
    } else if (m === "wood") {
      t += Math.sin((ly + 2.6 * vn(lx * 0.18, ly * 0.2)) * 2.3) * 0.07 + (vn(lx * 0.15, ly * 1.5) - 0.5) * 0.1;
    } else if (m === "leather") {
      t += (vn(lx * 0.9, ly * 0.9) - 0.5) * 0.14;
    } else if (m === "stone") {
      t += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.22 + (h2(Math.floor(lx * 1.4), Math.floor(ly * 1.4)) - 0.5) * 0.08;
    } else if (m === "fur") {
      t += (vn(lx * 0.8, ly * 0.9) - 0.5) * 0.32;
    } else if (m === "gloss") {
      t += (vn(lx * 0.3, ly * 0.3) - 0.5) * 0.04;
    } else {
      t += (vn(lx * 0.45, ly * 0.45) - 0.5) * 0.07;
    }
    return t;
  }

  // ── 描画命令の結果を使い回す（同じ形・同じ位置なら再計算しない）
  const cache = new Map();
  let rec = null, CA = 1, SA = 0, OX = 0, OY = 0, TX = BX, TY = BY, TK = "";
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + BX; TY = (ty || 0) + BY;
    TK = CA + "," + SA + "," + OX + "," + OY + "," + TX + "," + TY;
  }
  const OVT = {};
  function ovt(s) {
    let t = OVT[s];
    if (!t) { t = OVT[s] = new Uint8Array(128); for (let i = 0; i < s.length; i++) t[s.charCodeAt(i)] = 1; }
    return t;
  }
  function run(key, raster, over) {
    let e = key ? cache.get(key) : null;
    if (!e) {
      rec = [[], [], []];
      raster();
      e = { i: Int32Array.from(rec[0]), c: Uint32Array.from(rec[1]), d: Uint8Array.from(rec[2]) };
      rec = null;
      if (key) cache.set(key, e);
    }
    const I = e.i, C = e.c, D = e.d, n = I.length;
    if (!over) {
      for (let k = 0; k < n; k++) { const j = I[k]; g[j] = C[k]; gl[j] = D[k]; }
    } else {
      const T = ovt(over);
      for (let k = 0; k < n; k++) { const j = I[k]; if (T[gl[j]]) { g[j] = C[k]; gl[j] = D[k]; } }
    }
  }
  function conv(c) {
    if (typeof c === "string") { GID = c.charCodeAt(0); return LC[c] || 0; }
    return c || 0;
  }
  // 局所座標の矩形内を画素ごとに塗る。fn(lx,ly,px,py,x,y) は色(文字か数値)を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z - 0.5) - 1), xb = Math.min(S - 1, Math.ceil((e + 1) * Z - 0.5) + 1);
    const ya = Math.max(0, Math.floor(b * Z - 0.5) - 1), yb = Math.min(S - 1, Math.ceil((f + 1) * Z - 0.5) + 1);
    const lx0 = x0 - 0.5, lx1 = x1 + 0.5, ly0 = y0 - 0.5, ly1 = y1 + 0.5;
    const R0 = rec[0], R1 = rec[1], R2 = rec[2];
    for (let y = ya; y <= yb; y++) {
      const py = (y + 0.5) / Z - 0.5, dy = py - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const px = (x + 0.5) / Z - 0.5, dx = px - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < lx0 || lx > lx1 || ly < ly0 || ly > ly1) continue;
        GID = 0;
        const c = conv(fn(lx, ly, px, py, x, y));
        if (c) { R0.push(y * S + x); R1.push(c); R2.push(GID); }
      }
    }
  }
  function fk(c) { return typeof c === "function" ? null : c; }
  function rect(x, y, w, h, c, over) {
    const key = fk(c) !== null && typeof c === "string" ? "r" + TK + [x, y, w, h, c] : null;
    run(key, () => shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c), over);
  }
  function dot(x, y, c) { rect(x, y, 1, 1, c); }
  function cellN(lx, ly, cx, cy, rx, ry) {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
    return nx * nx + ny * ny;
  }
  // 球状の陰影つき楕円
  function ellRaw(cx, cy, rx, ry, rp, x0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof rp === "string") return LC[rp];
      const nz = Math.sqrt(1 - d);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * nz;
      let t = 0.07 + 0.98 * v;
      const rim = nx * 0.6 + ny * 0.8;
      if (rim > 0.45 && nz < 0.5) t += (rim - 0.45) * 0.34;
      return pk(rp, tone(rp.mat, t, lx, ly), x, y);
    });
  }
  function ell(cx, cy, rx, ry, rs, over) {
    const key = typeof rs === "string" ? "e" + TK + [cx, cy, rx, ry, rs] : null;
    run(key, () => ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell")), over);
  }
  function oell(cx, cy, rx, ry, rs, ol, over) {
    const key = typeof rs === "string" ? "o" + TK + [cx, cy, rx, ry, rs, ol] : null;
    run(key, () => {
      if (ol) ellRaw(cx, cy, rx + OLW, ry + OLW, ol);
      ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell"));
    }, over);
  }
  const OLW = 0.55;
  function segRaw(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof c === "function" ? c(lx, ly, px, py, t) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const key = typeof c === "string" ? "s" + TK + [x0, y0, x1, y1, r0, r1, c] : null;
    run(key, () => segRaw(x0, y0, x1, y1, r0, r1, c), over);
  }
  function tubeRaw(x0, y0, x1, y1, r0, r1, rp) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    segRaw(x0, y0, x1, y1, r0, r1, (lx, ly, px, py, t) => {
      const cx = x0 + t * dx, cy = y0 + t * dy, r = (r0 + (r1 - r0) * t) || 1;
      const d = ((lx - cx) * nx + (ly - cy) * ny) / r;
      let v = 0.5 + 0.46 * d - 0.12 * d * d;
      if (d < -0.72) v += (-0.72 - d) * 0.3;
      const X = Math.round(px * Z), Y = Math.round(py * Z);
      return pk(rp, tone(rp.mat, v, lx, ly), X, Y);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, rs, ol, over) {
    const key = "t" + TK + [x0, y0, x1, y1, r0, r1, rs, ol];
    run(key, () => {
      if (ol) segRaw(x0, y0, x1, y1, r0 + OLW, r1 + OLW, ol);
      tubeRaw(x0, y0, x1, y1, r0, r1, ramp(rs, "tube"));
    }, over);
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polyRaw(p, c, pad) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a - pad, b - pad, e + pad, f + pad, (lx, ly, px, py, x, y) =>
      inPoly(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, px, py, x, y) : c) : 0);
  }
  function poly(p, c, over) {
    const key = typeof c === "string" ? "p" + TK + JSON.stringify(p) + c : null;
    run(key, () => polyRaw(p, c, 0), over);
  }
  const OFS8 = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
  // 陰影つき多角形（左上から光が当たる布）
  function cloth(p, rs, ol, over) {
    const key = "c" + TK + JSON.stringify(p) + rs + ol;
    run(key, () => {
      if (ol) for (const o of OFS8) polyRaw(p.map(q => [q[0] + o[0] * OLW, q[1] + o[1] * OLW]), ol, 0);
      let a = 999, b = 999, e = -999, f = -999;
      for (const q of p) {
        if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      }
      const rp = ramp(rs, "cloth");
      polyRaw(p, (lx, ly, px, py, x, y) => {
        const u = (lx - a) / ((e - a) || 1), v = (ly - b) / ((f - b) || 1);
        return pk(rp, tone(rp.mat, 1.06 - 0.72 * u - 0.3 * v, lx, ly), x, y);
      }, 0);
    }, over);
  }

  function glint(x, y, c) { post.push([x + BX, y + BY, 0, c, c]); }
  function sparkle(x, y, r, c, c2) { post.push([x + BX, y + BY, r, c, c2 || c]); }

  // ── 顔・手・足など共通パーツ
  function hand(x, y, r) { oell(x, y, r || 1.8, r || 1.8, "234", "1"); }
  function shoe(x, y, w, h, rs, ol) { oell(x, y, w, h, rs, ol || "K"); }
  function eyes(cx, cy, blink) {
    for (const ex of [cx, cx + 5]) {
      if (blink) {
        seg(ex - 0.1, cy + 2.2, ex + 1, cy + 2.8, 0.4, 0.4, "6");
        seg(ex + 1, cy + 2.8, ex + 2.1, cy + 2.2, 0.4, 0.4, "6");
        continue;
      }
      const ex0 = ex + 1, ey0 = cy + 1.6;
      run("E" + TK + [ex, cy], () => {
        shape(ex0 - 2, ey0 - 2.6, ex0 + 2, ey0 + 2.6, (lx, ly, px, py, x, y) => {
          const nx = (lx - ex0) / 1.6, ny = (ly - ey0) / 2.2, d = nx * nx + ny * ny;
          if (d >= 1) return 0;
          GID = 54;
          let c = LC["6"];
          if (ny > -0.45) {
            const k = cl((ny + 0.45) / 1.2, 0, 1);
            c = mix(mix(LC["6"], LC["0"], 0.55), mix(LC["0"], LC["W"], 0.35), k);
            if (d > 0.62) c = mix(c, LC["6"], 0.55);
          }
          const hx = nx + 0.38, hy = ny + 0.5;
          if (hx * hx * 1.6 + hy * hy < 0.2) { GID = 87; return LC["W"]; }
          const sx = nx - 0.35, sy = ny - 0.62;
          if (sx * sx * 2 + sy * sy < 0.06) { GID = 87; return mix(LC["W"], LC["0"], 0.4); }
          return c;
        });
      });
    }
  }
  function mouth(cx, cy, kind) {
    if (kind === "open") {
      ell(cx + 4.5, cy + 0.6, 1.55, 1.15, "87");
      ell(cx + 4.4, cy + 1.2, 0.8, 0.5, "7");
    } else if (kind === "flat") {
      seg(cx + 3, cy + 0.4, cx + 6, cy + 0.4, 0.45, 0.45, "8");
    } else if (kind === "o") {
      ell(cx + 4, cy + 0.6, 0.9, 1.05, "87");
    } else {
      seg(cx + 2, cy - 0.1, cx + 3.2, cy + 1, 0.42, 0.42, "8");
      seg(cx + 3.2, cy + 1, cx + 4.8, cy + 1, 0.42, 0.42, "8");
      seg(cx + 4.8, cy + 1, cx + 6, cy - 0.1, 0.42, 0.42, "8");
    }
  }
  function blush(cx, cy) {
    for (const bx of [cx - 0.2, cx + 6.8]) {
      run("B" + TK + [bx, cy], () => shape(bx - 2, cy - 1.5, bx + 2, cy + 1.5, (lx, ly, px, py, x, y) => {
        const nx = (lx - bx) / 1.7, ny = (ly - cy - 0.2) / 0.95, d = nx * nx + ny * ny;
        if (d >= 1) return 0;
        GID = 55;
        return (1 - d) * 1.1 > B4[((y & 3) << 2) | (x & 3)] / 16 ? LC["7"] : 0;
      }));
    }
  }
  function head(hx, hy, o) {
    o = o || {};
    if (o.hair) oell(hx - 1, hy - 1, 9.6, 9.2, o.hair, "K");
    oell(hx + 1, hy + 1.5, 8.8, 8.2, o.skin || SK, "1");
    const fx = o.front ? hx - 2 : hx;
    eyes(fx, hy + 1, o.blink);
    blush(fx, hy + 6);
    mouth(fx, hy + 7, o.mouth);
  }
  function legs(pr, sr, d, h) {
    d = d || 0; h = h || 0;
    tube(31, 43, 30 - d, 59 - h, 3, 2.6, pr, "K");
    tube(38, 43, 39 + d, 59, 3, 2.6, pr, "K");
    shoe(29 - d, 61 - h, 4.2, 2.2, sr);
    shoe(41 + d, 61, 4.6, 2.2, sr);
  }
  function arm(sx, sy, ex, ey, hx, hy, rs, o) {
    o = o || {};
    const r = o.r || 2.7;
    tube(sx, sy, ex, ey, r + 0.2, r, rs, o.ol || "K");
    tube(ex, ey, hx, hy, r, r - 0.3, rs, o.ol || "K");
    oell(hx, hy, o.hr || 1.9, o.hr || 1.9, o.hand || "234", o.hol || "1");
  }

  function ink(c, k) { return pack(24 + (c & 255) * k, 14 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) { data[i] = c; continue; }
        let n = g[i - S];
        if (n) { data[i] = ink(n, 0.26); continue; }
        n = g[i - 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + S]; if (n) { data[i] = ink(n, 0.36); continue; }
        data[i] = 0;
      }
    }
    for (const q of post) {
      const X = Math.round((q[0] + 0.5) * Z - 0.5), Y = Math.round((q[1] + 0.5) * Z - 0.5), r = q[2], c1 = LC[q[3]], c2 = LC[q[4]];
      if (r === 0) {
        plot(X, Y, c1); plot(X + 1, Y, c1); plot(X, Y + 1, c1); plot(X + 1, Y + 1, c1);
        continue;
      }
      const L = Math.round(r * Z * 1.15) + 1;
      plot(X, Y, c2); plot(X + 1, Y, c2); plot(X, Y + 1, c2); plot(X + 1, Y + 1, c2);
      for (let k = 1; k <= L; k++) {
        const c = k <= 2 ? c2 : c1;
        plot(X - k, Y, c); plot(X + 1 + k, Y, c); plot(X, Y - k, c); plot(X, Y + 1 + k, c);
        if (k <= L / 2) { plot(X + 1 + k, Y + 1, c); plot(X - k, Y + 1, c); plot(X + 1, Y - k, c); plot(X + 1, Y + 1 + k, c); }
      }
      plot(X - 1, Y - 1, c1); plot(X + 2, Y - 1, c1); plot(X - 1, Y + 2, c1); plot(X + 2, Y + 2, c1);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(0.5 + 0.5 * Math.sin(ph));
    const blink = f === 30 || f === 31;
    const lift = Math.round(2.5 * Math.max(0, Math.sin(ph * 2)));
    const cape = Math.round(Math.sin(ph * 2 - 0.8));
    legs("tuvv", "tuvv");
    // 丸盾（奥）
    xf(0, 0, 0, 0, bob);
    oell(21, 38, 10.6, 10.6, "wxy", "K");
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; seg(21, 38, 21 + 9 * Math.cos(a), 38 + 9 * Math.sin(a), 0.5, 0.5, k & 1 ? "z" : "h"); }
    oell(21, 38, 3, 3, "bcd", "K");
    arm(29, 29, 25, 37, 24, 40, "qrs");
    // 毛皮マント
    cloth([[27, 27], [41, 27], [44, 48 + cape], [24, 48 - cape]], "mnop", "K");
    // 胴
    cloth([[28, 26], [41, 26], [42, 44], [28, 44]], "qrs", "K");
    rect(28, 40, 14, 3, "u"); rect(33, 40, 4, 3, "y");
    // 毛皮の肩
    oell(30, 27, 5.5, 3.4, "mnop", "K"); oell(40, 27, 5, 3.2, "mnop", "K");
    for (let k = 0; k < 6; k++) dot(26 + k * 3, 30 + (k & 1), "m");
    // 手斧を掲げる腕
    arm(40, 28, 47, 30, 52, 26 - lift, "qrs");
    tube(52, 33 - lift, 52, 14 - lift, 1.2, 1.2, "wxy", "K");
    cloth([[53, 12 - lift], [58, 12 - lift], [58, 22 - lift], [53, 20 - lift]], "bcd", "K");
    cloth([[53, 12 - lift], [48, 11 - lift], [48, 23 - lift], [53, 20 - lift]], "bcd", "K");
    rect(50, 14 - lift, 1, 5, "d");
    hand(52, 26 - lift, 2);
    // 頭
    const hx = 34, hy = 16;
    head(hx, hy, { hair: "ijkl", blink, mouth: "flat" });
    // ひげ
    cloth([[hx - 8, hy + 3], [hx + 9, hy + 4], [hx + 8, hy + 9], [hx + 3, hy + 13], [hx - 3, hy + 12], [hx - 8, hy + 8]], "ijkl", "K");
    rect(hx + 3, hy + 6, 4, 1, "i");
    for (let k = 0; k < 3; k++) oell(hx + 2, hy + 14 + k * 2.4, 1.8, 1.8, "jkl", "K");
    // 目
    eyes(hx, hy + 1, blink);
    rect(hx - 1, hy - 1, 4, 1, "i"); rect(hx + 5, hy - 1, 4, 1, "i");
    // 兜と角
    oell(hx, hy - 6, 9.4, 5.6, "abcd", "K");
    rect(hx - 9, hy - 4, 19, 2, "b"); rect(hx - 9, hy - 4, 19, 1, "c");
    cloth([[hx - 8, hy - 7], [hx - 14, hy - 8], [hx - 15, hy - 14], [hx - 12, hy - 11], [hx - 7, hy - 10]], "efgh", "K");
    cloth([[hx + 8, hy - 7], [hx + 14, hy - 8], [hx + 15, hy - 14], [hx + 12, hy - 11], [hx + 7, hy - 10]], "efgh", "K");
    rect(hx - 1, hy - 11, 2, 3, "d");

  }

  return function(frame = 0) {
    g.fill(0);
    gl.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return viking_hi;
},
function(){
const gladiator_hi = (() => {
  // 闘技場の剣闘士　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#5a3418","b":"#8a5428","c":"#b87c40","d":"#dca868","e":"#6a4410","f":"#a8741c","g":"#e0a830","h":"#ffd868","i":"#8a1018","j":"#c42030","k":"#ee4a50","l":"#ff8888","m":"#8a90a8","n":"#c4ccdf","o":"#f8fcff","p":"#2a1c14","q":"#4a3020","r":"#6a4a30"});
  const N = 48;
  const MAT = {};
  const S = 164, Z = S / 76, BX = 4, BY = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const gl = new Uint8Array(S * S);
  const post = [];
  const SK = "334445";

  function pack(r, gg, b) { return (0xff000000 | (r & 255) | ((gg & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const LC = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    LC[k] = pack(n >> 16, n >> 8, n);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 暗→明の文字列を滑らかな段階色に展開する
  const KR = 20, RC = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function ramp(s, op) {
    const key = s + "|" + (op || "");
    let r = RC[key];
    if (r) return r;
    const n = s.length, c = new Uint32Array(KR), id = new Uint8Array(KR);
    for (let i = 0; i < KR; i++) {
      const f = n > 1 ? (i / (KR - 1)) * (n - 1) : 0;
      const k = Math.min(Math.max(n - 2, 0), f | 0);
      c[i] = n > 1 ? mix(LC[s[k]], LC[s[k + 1]], f - k) : LC[s[0]];
      id[i] = s.charCodeAt(Math.round(f));
    }
    let mat = MAT[s];
    if (!mat) mat = /^[0-9]+$/.test(s) ? "skin" : (op === "cloth" || op === "tube") ? "cloth" : "soft";
    return (RC[key] = { c, id, mat });
  }
  let GID = 0;
  function pk(r, t, x, y, d) {
    let k = Math.floor((t + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * (d || 0.07)) * (KR - 1) + 0.5);
    k = k < 0 ? 0 : k >= KR ? KR - 1 : k;
    GID = r.id[k];
    return r.c[k];
  }
  // 素材ごとの質感（布の織り目・髪の流れ・金属の筋など）
  function tone(m, t, lx, ly) {
    if (m === "cloth") {
      t += (vn(lx * 0.33 + 3, ly * 0.33 + 1) - 0.5) * 0.16;
      if (Math.abs(vn(lx * 0.21 + 9, ly * 0.27 + 5) - 0.5) < 0.026) t -= 0.12;
      t += ((Math.floor(lx * 1.1) + Math.floor(ly * 1.1)) & 1) ? 0.02 : -0.02;
    } else if (m === "hair") {
      t += (vn(lx * 1.25, ly * 0.2) - 0.5) * 0.36;
    } else if (m === "metal") {
      t = (t - 0.5) * 1.3 + 0.5 + (vn(lx * 0.12, ly * 1.7) - 0.5) * 0.12;
    } else if (m === "skin") {
      t += (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.05;
    } else if (m === "wood") {
      t += Math.sin((ly + 2.6 * vn(lx * 0.18, ly * 0.2)) * 2.3) * 0.07 + (vn(lx * 0.15, ly * 1.5) - 0.5) * 0.1;
    } else if (m === "leather") {
      t += (vn(lx * 0.9, ly * 0.9) - 0.5) * 0.14;
    } else if (m === "stone") {
      t += (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.22 + (h2(Math.floor(lx * 1.4), Math.floor(ly * 1.4)) - 0.5) * 0.08;
    } else if (m === "fur") {
      t += (vn(lx * 0.8, ly * 0.9) - 0.5) * 0.32;
    } else if (m === "gloss") {
      t += (vn(lx * 0.3, ly * 0.3) - 0.5) * 0.04;
    } else {
      t += (vn(lx * 0.45, ly * 0.45) - 0.5) * 0.07;
    }
    return t;
  }

  // ── 描画命令の結果を使い回す（同じ形・同じ位置なら再計算しない）
  const cache = new Map();
  let rec = null, CA = 1, SA = 0, OX = 0, OY = 0, TX = BX, TY = BY, TK = "";
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + BX; TY = (ty || 0) + BY;
    TK = CA + "," + SA + "," + OX + "," + OY + "," + TX + "," + TY;
  }
  const OVT = {};
  function ovt(s) {
    let t = OVT[s];
    if (!t) { t = OVT[s] = new Uint8Array(128); for (let i = 0; i < s.length; i++) t[s.charCodeAt(i)] = 1; }
    return t;
  }
  function run(key, raster, over) {
    let e = key ? cache.get(key) : null;
    if (!e) {
      rec = [[], [], []];
      raster();
      e = { i: Int32Array.from(rec[0]), c: Uint32Array.from(rec[1]), d: Uint8Array.from(rec[2]) };
      rec = null;
      if (key) cache.set(key, e);
    }
    const I = e.i, C = e.c, D = e.d, n = I.length;
    if (!over) {
      for (let k = 0; k < n; k++) { const j = I[k]; g[j] = C[k]; gl[j] = D[k]; }
    } else {
      const T = ovt(over);
      for (let k = 0; k < n; k++) { const j = I[k]; if (T[gl[j]]) { g[j] = C[k]; gl[j] = D[k]; } }
    }
  }
  function conv(c) {
    if (typeof c === "string") { GID = c.charCodeAt(0); return LC[c] || 0; }
    return c || 0;
  }
  // 局所座標の矩形内を画素ごとに塗る。fn(lx,ly,px,py,x,y) は色(文字か数値)を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z - 0.5) - 1), xb = Math.min(S - 1, Math.ceil((e + 1) * Z - 0.5) + 1);
    const ya = Math.max(0, Math.floor(b * Z - 0.5) - 1), yb = Math.min(S - 1, Math.ceil((f + 1) * Z - 0.5) + 1);
    const lx0 = x0 - 0.5, lx1 = x1 + 0.5, ly0 = y0 - 0.5, ly1 = y1 + 0.5;
    const R0 = rec[0], R1 = rec[1], R2 = rec[2];
    for (let y = ya; y <= yb; y++) {
      const py = (y + 0.5) / Z - 0.5, dy = py - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const px = (x + 0.5) / Z - 0.5, dx = px - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < lx0 || lx > lx1 || ly < ly0 || ly > ly1) continue;
        GID = 0;
        const c = conv(fn(lx, ly, px, py, x, y));
        if (c) { R0.push(y * S + x); R1.push(c); R2.push(GID); }
      }
    }
  }
  function fk(c) { return typeof c === "function" ? null : c; }
  function rect(x, y, w, h, c, over) {
    const key = fk(c) !== null && typeof c === "string" ? "r" + TK + [x, y, w, h, c] : null;
    run(key, () => shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c), over);
  }
  function dot(x, y, c) { rect(x, y, 1, 1, c); }
  function cellN(lx, ly, cx, cy, rx, ry) {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
    return nx * nx + ny * ny;
  }
  // 球状の陰影つき楕円
  function ellRaw(cx, cy, rx, ry, rp, x0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof rp === "string") return LC[rp];
      const nz = Math.sqrt(1 - d);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * nz;
      let t = 0.07 + 0.98 * v;
      const rim = nx * 0.6 + ny * 0.8;
      if (rim > 0.45 && nz < 0.5) t += (rim - 0.45) * 0.34;
      return pk(rp, tone(rp.mat, t, lx, ly), x, y);
    });
  }
  function ell(cx, cy, rx, ry, rs, over) {
    const key = typeof rs === "string" ? "e" + TK + [cx, cy, rx, ry, rs] : null;
    run(key, () => ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell")), over);
  }
  function oell(cx, cy, rx, ry, rs, ol, over) {
    const key = typeof rs === "string" ? "o" + TK + [cx, cy, rx, ry, rs, ol] : null;
    run(key, () => {
      if (ol) ellRaw(cx, cy, rx + OLW, ry + OLW, ol);
      ellRaw(cx, cy, rx, ry, rs.length === 1 ? rs : ramp(rs, "ell"));
    }, over);
  }
  const OLW = 0.55;
  function segRaw(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof c === "function" ? c(lx, ly, px, py, t) : c;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const key = typeof c === "string" ? "s" + TK + [x0, y0, x1, y1, r0, r1, c] : null;
    run(key, () => segRaw(x0, y0, x1, y1, r0, r1, c), over);
  }
  function tubeRaw(x0, y0, x1, y1, r0, r1, rp) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    segRaw(x0, y0, x1, y1, r0, r1, (lx, ly, px, py, t) => {
      const cx = x0 + t * dx, cy = y0 + t * dy, r = (r0 + (r1 - r0) * t) || 1;
      const d = ((lx - cx) * nx + (ly - cy) * ny) / r;
      let v = 0.5 + 0.46 * d - 0.12 * d * d;
      if (d < -0.72) v += (-0.72 - d) * 0.3;
      const X = Math.round(px * Z), Y = Math.round(py * Z);
      return pk(rp, tone(rp.mat, v, lx, ly), X, Y);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, rs, ol, over) {
    const key = "t" + TK + [x0, y0, x1, y1, r0, r1, rs, ol];
    run(key, () => {
      if (ol) segRaw(x0, y0, x1, y1, r0 + OLW, r1 + OLW, ol);
      tubeRaw(x0, y0, x1, y1, r0, r1, ramp(rs, "tube"));
    }, over);
  }
  function inPoly(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polyRaw(p, c, pad) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a - pad, b - pad, e + pad, f + pad, (lx, ly, px, py, x, y) =>
      inPoly(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, px, py, x, y) : c) : 0);
  }
  function poly(p, c, over) {
    const key = typeof c === "string" ? "p" + TK + JSON.stringify(p) + c : null;
    run(key, () => polyRaw(p, c, 0), over);
  }
  const OFS8 = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
  // 陰影つき多角形（左上から光が当たる布）
  function cloth(p, rs, ol, over) {
    const key = "c" + TK + JSON.stringify(p) + rs + ol;
    run(key, () => {
      if (ol) for (const o of OFS8) polyRaw(p.map(q => [q[0] + o[0] * OLW, q[1] + o[1] * OLW]), ol, 0);
      let a = 999, b = 999, e = -999, f = -999;
      for (const q of p) {
        if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      }
      const rp = ramp(rs, "cloth");
      polyRaw(p, (lx, ly, px, py, x, y) => {
        const u = (lx - a) / ((e - a) || 1), v = (ly - b) / ((f - b) || 1);
        return pk(rp, tone(rp.mat, 1.06 - 0.72 * u - 0.3 * v, lx, ly), x, y);
      }, 0);
    }, over);
  }

  function glint(x, y, c) { post.push([x + BX, y + BY, 0, c, c]); }
  function sparkle(x, y, r, c, c2) { post.push([x + BX, y + BY, r, c, c2 || c]); }

  // ── 顔・手・足など共通パーツ
  function hand(x, y, r) { oell(x, y, r || 1.8, r || 1.8, "234", "1"); }
  function shoe(x, y, w, h, rs, ol) { oell(x, y, w, h, rs, ol || "K"); }
  function eyes(cx, cy, blink) {
    for (const ex of [cx, cx + 5]) {
      if (blink) {
        seg(ex - 0.1, cy + 2.2, ex + 1, cy + 2.8, 0.4, 0.4, "6");
        seg(ex + 1, cy + 2.8, ex + 2.1, cy + 2.2, 0.4, 0.4, "6");
        continue;
      }
      const ex0 = ex + 1, ey0 = cy + 1.6;
      run("E" + TK + [ex, cy], () => {
        shape(ex0 - 2, ey0 - 2.6, ex0 + 2, ey0 + 2.6, (lx, ly, px, py, x, y) => {
          const nx = (lx - ex0) / 1.6, ny = (ly - ey0) / 2.2, d = nx * nx + ny * ny;
          if (d >= 1) return 0;
          GID = 54;
          let c = LC["6"];
          if (ny > -0.45) {
            const k = cl((ny + 0.45) / 1.2, 0, 1);
            c = mix(mix(LC["6"], LC["0"], 0.55), mix(LC["0"], LC["W"], 0.35), k);
            if (d > 0.62) c = mix(c, LC["6"], 0.55);
          }
          const hx = nx + 0.38, hy = ny + 0.5;
          if (hx * hx * 1.6 + hy * hy < 0.2) { GID = 87; return LC["W"]; }
          const sx = nx - 0.35, sy = ny - 0.62;
          if (sx * sx * 2 + sy * sy < 0.06) { GID = 87; return mix(LC["W"], LC["0"], 0.4); }
          return c;
        });
      });
    }
  }
  function mouth(cx, cy, kind) {
    if (kind === "open") {
      ell(cx + 4.5, cy + 0.6, 1.55, 1.15, "87");
      ell(cx + 4.4, cy + 1.2, 0.8, 0.5, "7");
    } else if (kind === "flat") {
      seg(cx + 3, cy + 0.4, cx + 6, cy + 0.4, 0.45, 0.45, "8");
    } else if (kind === "o") {
      ell(cx + 4, cy + 0.6, 0.9, 1.05, "87");
    } else {
      seg(cx + 2, cy - 0.1, cx + 3.2, cy + 1, 0.42, 0.42, "8");
      seg(cx + 3.2, cy + 1, cx + 4.8, cy + 1, 0.42, 0.42, "8");
      seg(cx + 4.8, cy + 1, cx + 6, cy - 0.1, 0.42, 0.42, "8");
    }
  }
  function blush(cx, cy) {
    for (const bx of [cx - 0.2, cx + 6.8]) {
      run("B" + TK + [bx, cy], () => shape(bx - 2, cy - 1.5, bx + 2, cy + 1.5, (lx, ly, px, py, x, y) => {
        const nx = (lx - bx) / 1.7, ny = (ly - cy - 0.2) / 0.95, d = nx * nx + ny * ny;
        if (d >= 1) return 0;
        GID = 55;
        return (1 - d) * 1.1 > B4[((y & 3) << 2) | (x & 3)] / 16 ? LC["7"] : 0;
      }));
    }
  }
  function head(hx, hy, o) {
    o = o || {};
    if (o.hair) oell(hx - 1, hy - 1, 9.6, 9.2, o.hair, "K");
    oell(hx + 1, hy + 1.5, 8.8, 8.2, o.skin || SK, "1");
    const fx = o.front ? hx - 2 : hx;
    eyes(fx, hy + 1, o.blink);
    blush(fx, hy + 6);
    mouth(fx, hy + 7, o.mouth);
  }
  function legs(pr, sr, d, h) {
    d = d || 0; h = h || 0;
    tube(31, 43, 30 - d, 59 - h, 3, 2.6, pr, "K");
    tube(38, 43, 39 + d, 59, 3, 2.6, pr, "K");
    shoe(29 - d, 61 - h, 4.2, 2.2, sr);
    shoe(41 + d, 61, 4.6, 2.2, sr);
  }
  function arm(sx, sy, ex, ey, hx, hy, rs, o) {
    o = o || {};
    const r = o.r || 2.7;
    tube(sx, sy, ex, ey, r + 0.2, r, rs, o.ol || "K");
    tube(ex, ey, hx, hy, r, r - 0.3, rs, o.ol || "K");
    oell(hx, hy, o.hr || 1.9, o.hr || 1.9, o.hand || "234", o.hol || "1");
  }

  function ink(c, k) { return pack(24 + (c & 255) * k, 14 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) { data[i] = c; continue; }
        let n = g[i - S];
        if (n) { data[i] = ink(n, 0.26); continue; }
        n = g[i - 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + 1]; if (n) { data[i] = ink(n, 0.3); continue; }
        n = g[i + S]; if (n) { data[i] = ink(n, 0.36); continue; }
        data[i] = 0;
      }
    }
    for (const q of post) {
      const X = Math.round((q[0] + 0.5) * Z - 0.5), Y = Math.round((q[1] + 0.5) * Z - 0.5), r = q[2], c1 = LC[q[3]], c2 = LC[q[4]];
      if (r === 0) {
        plot(X, Y, c1); plot(X + 1, Y, c1); plot(X, Y + 1, c1); plot(X + 1, Y + 1, c1);
        continue;
      }
      const L = Math.round(r * Z * 1.15) + 1;
      plot(X, Y, c2); plot(X + 1, Y, c2); plot(X, Y + 1, c2); plot(X + 1, Y + 1, c2);
      for (let k = 1; k <= L; k++) {
        const c = k <= 2 ? c2 : c1;
        plot(X - k, Y, c); plot(X + 1 + k, Y, c); plot(X, Y - k, c); plot(X, Y + 1 + k, c);
        if (k <= L / 2) { plot(X + 1 + k, Y + 1, c); plot(X - k, Y + 1, c); plot(X + 1, Y - k, c); plot(X + 1, Y + 1 + k, c); }
      }
      plot(X - 1, Y - 1, c1); plot(X + 2, Y - 1, c1); plot(X - 1, Y + 2, c1); plot(X + 2, Y + 2, c1);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(0.5 + 0.5 * Math.sin(ph));
    const blink = f === 30 || f === 31;
    const br = Math.round(0.5 + 0.5 * Math.sin(ph));
    const gl = Math.sin(ph) > 0.7;
    // 脚（広い構え）
    tube(30, 44, 24, 52, 3.4, 3, "3445", "1");
    tube(24, 52, 24, 59, 3, 2.6, "3445", "1");
    cloth([[21, 52], [28, 52], [28, 58], [21, 58]], "efgh", "K");
    cloth([[20, 59], [31, 59], [32, 62], [19, 62]], "abc", "K");
    tube(38, 44, 45, 51, 3.4, 3, "3445", "1");
    tube(45, 51, 43, 59, 3, 2.6, "3445", "1");
    cloth([[40, 52], [48, 52], [47, 58], [40, 58]], "efgh", "K");
    cloth([[39, 59], [51, 59], [52, 62], [40, 62]], "abc", "K");
    xf(0, 0, 0, 0, br);
    arm(29, 29, 25, 37, 27, 43, "3445", { ol: "1" });
    // 胴（裸の上半身）と革の腰当て
    cloth([[28, 26], [41, 26], [40, 42], [29, 42]], "3445", "1");
    rect(34, 29, 1, 9, "2"); rect(31, 36, 7, 1, "2"); rect(31, 32, 3, 1, "3"); rect(36, 32, 3, 1, "3");
    cloth([[28, 40], [41, 40], [44, 54], [25, 54]], "abcd", "K");
    for (let k = 0; k < 5; k++) rect(29 + k * 3, 44, 1, 9, "a");
    rect(28, 39, 14, 3, "b"); rect(34, 39, 3, 3, "h");
    // 肩の装甲
    oell(40, 27, 5.5, 4, "efgh", "K");
    rect(36, 25, 3, 1, "h");
    // 盾（手前の腕）
    arm(31, 28, 28, 36, 26, 40, "3445", { ol: "1" });
    oell(23, 40, 9.4, 9.4, "efgh", "K");
    oell(23, 40, 6.4, 6.4, "fgh", "e");
    oell(23, 40, 2.4, 2.4, "ghh", "e");
    // 短剣の腕
    arm(39, 29, 46, 36, 50, 38, "3445", { ol: "1" });
    cloth([[50, 36], [60, 34], [62, 36], [60, 38], [50, 39]], "mno", "K");
    rect(52, 37, 8, 1, "o");
    rect(48, 34, 3, 6, "g");
    if (gl) sparkle(61, 35, 3, "o", "o");
    // 頭
    const hx = 34, hy = 15 + 0;
    head(hx, hy, { hair: "pqr", blink, mouth: "flat" });
    cloth([[hx - 9, hy - 3], [hx - 7, hy - 10], [hx, hy - 12], [hx + 8, hy - 9], [hx + 10, hy - 3], [hx + 6, hy - 5], [hx - 3, hy - 4]], "efgh", "K");
    cloth([[hx - 9, hy - 2], [hx - 10, hy + 5], [hx - 6, hy + 6], [hx - 5, hy - 2]], "efgh", "K");
    // 鶏冠
    for (let k = 0; k < 7; k++) {
      const wv = Math.round(Math.sin(ph * 2 - k * 0.5));
      tube(hx - 7 + k * 2.4, hy - 11 - Math.min(k, 6 - k) * 0.7, hx - 8 + k * 2.4 - wv, hy - 15 - Math.min(k, 6 - k) * 0.5, 1.7, 1.5, "ijkl", "K");
    }
    rect(hx, hy - 2, 3, 1, "q"); rect(hx + 5, hy - 2, 3, 1, "q");

  }

  return function(frame = 0) {
    g.fill(0);
    gl.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gladiator_hi;
}
]);
