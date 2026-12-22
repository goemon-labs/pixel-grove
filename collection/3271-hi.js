window.pixelBatch("3271-hi",[
function(){
const pharaoh_hi = (() => {
  // 古代のファラオ　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#0c2a6a","b":"#1c4cb0","c":"#3c7ce0","d":"#7ab0ff","e":"#a8741a","f":"#d89c28","g":"#ffc83c","h":"#fff088","i":"#a8a8c0","j":"#d4d4e6","k":"#f4f4ff","l":"#ffffff","m":"#a82838","n":"#e04858","o":"#ff8890","p":"#5a2a1c","q":"#8a4a30","r":"#2a2a44","s":"#0c0c1c"});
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
    gl.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pharaoh_hi;
},
function(){
const plaguedoctor_hi = (() => {
  // くちばし仮面の医師　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#16161f","b":"#2a2a3e","c":"#44445e","d":"#68688a","e":"#b0b0bc","f":"#d8d8e0","g":"#f4f4f8","h":"#ffffff","i":"#7a5410","j":"#b88420","k":"#e8b830","l":"#fff080","m":"#a8481c","n":"#e07830","o":"#ffa848","p":"#ffe0a0","q":"#3a2418","r":"#5a3c28"});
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
    gl.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return plaguedoctor_hi;
},
function(){
const gondolier_hi = (() => {
  // 運河のゴンドラ漕ぎ　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#a8841c","b":"#d8b038","c":"#f0d060","d":"#fff0a0","e":"#8a1020","f":"#c82030","g":"#f04858","h":"#ff8890","i":"#b4b8d0","j":"#d8dcec","k":"#ffffff","l":"#141c40","m":"#243068","n":"#3a4c96","o":"#5870c4","p":"#5a3418","q":"#8a5628","r":"#b88040","s":"#e0b068","t":"#2a2020","u":"#4a3a30","v":"#6a5444","y":"#e8e0d0"});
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
    gl.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gondolier_hi;
},
function(){
const towncrier_hi = (() => {
  // 街角のふれ役　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#6a0c18","b":"#a01a28","c":"#d03040","d":"#ff6a70","e":"#a8741a","f":"#d8a02c","g":"#ffd04c","h":"#fff090","i":"#a0a4bc","j":"#c8ccdc","k":"#e8ecf6","l":"#ffffff","m":"#b8984c","n":"#d8c070","o":"#f0e0a0","p":"#fff8d0","q":"#0c0c14","r":"#1c1c28","s":"#303042","t":"#4a4a60","u":"#3a2418","v":"#e8e0d0","w":"#7a5a3a"});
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
    gl.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return towncrier_hi;
},
function(){
const spartan_hi = (() => {
  // スパルタの重装歩兵　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#6a4410","b":"#a8741c","c":"#e0a830","d":"#ffd868","e":"#6a0810","f":"#a8101c","g":"#d82434","h":"#ff5a62","i":"#8a90a8","j":"#c4ccdf","k":"#f8fcff","m":"#4a3018","n":"#6a4a28","o":"#9a7040","p":"#c8a068","q":"#2a1c14","r":"#4a3424"});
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
    gl.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return spartan_hi;
},
function(){
const desertnomad_hi = (() => {
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  let T = buf;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function mixc(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  const DARK_T = pack(30, 16, 52), LIGHT_T = pack(255, 247, 220);
  function ramp(base, n, lo, hi) {
    const c = hex(base);
    const mid = Math.round((n - 1) * 0.62);
    const out = [];
    for (let k = 0; k < n; k++) {
      if (k < mid) out.push(mixc(c, DARK_T, ((mid - k) / mid) * lo));
      else if (k > mid) out.push(mixc(c, LIGHT_T, ((k - mid) / (n - 1 - mid)) * hi));
      else out.push(c);
    }
    return out;
  }
  // 素材（暗→明の階調、質感関数、ディザ強度）
  function mat(base, o) {
    o = o || {};
    const n = o.n || 7;
    return { r: ramp(base, n, o.lo || 0.8, o.hi || 0.72), n, tex: o.tex || null, dith: o.dith === undefined ? 0.09 : o.dith, spec: o.spec || 0, bias: o.bias || 0, gain: o.gain || 1 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
  function colr(m, v, x, y) {
    let t = (v - 0.5) * m.gain + 0.5 + m.bias;
    if (m.tex) t += m.tex(x, y);
    t += (BAY[((y & 3) << 2) | (x & 3)] - 0.5) * m.dith;
    if (m.spec) {
      const s = clamp(t, 0, 1);
      t = s * s * (3 - 2 * s);
      if (s > 0.74 && s < 0.82) t = 1.1;
    }
    const k = Math.floor(t * m.n);
    return m.r[k < 0 ? 0 : k >= m.n ? m.n - 1 : k];
  }

  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tx = {
    noise: (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a,
    weave: a => (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? a : -a),
    twill: a => (x, y) => ((((x + y) >> 1) & 1) ? a : -a),
    grain: (s, a) => (x, y) => Math.sin(y * s + vn(x * 0.12, y * 0.4) * 6) * a,
    vgrain: (s, a) => (x, y) => Math.sin(x * s + vn(x * 0.4, y * 0.12) * 6) * a,
    fold: (fx, fy, s, a) => (x, y) => Math.sin((x * fx + y * fy) * s + vn(x * 0.07, y * 0.07) * 5) * a,
    speck: (p, a) => (x, y) => (h2(x, y) > p ? -a : 0),
    scale: a => (x, y) => { const r = (y >> 2) & 1; return (((x + (r ? 2 : 0)) & 3) === 0 || (y & 3) === 0) ? -a : 0; },
    sum: (...fs) => (x, y) => { let s = 0; for (const f of fs) s += f(x, y); return s; }
  };

  // 図形
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry), x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const rmin = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= S) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= S) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        if (o.over && !T[y * S + x]) continue;
        const nz = Math.sqrt(1 - q);
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if ((1 - Math.sqrt(q)) * rmin < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + t * dx - px, ey = ay + t * dy - py;
    return Math.sqrt(ex * ex + ey * ey);
  }
  function poly(p, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dir = o.dir || [0.55, 0.83];
    const g = o.g || [0.86, 0.38];
    let a = 999, b = 999, e = -999, f = -999, pm = 999, pM = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      const pr = q[0] * dir[0] + q[1] * dir[1];
      if (pr < pm) pm = pr; if (pr > pM) pM = pr;
    }
    const n = p.length, rg = pM - pm || 1;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (o.over && !T[y * S + x]) continue;
        let v = g[0] + (g[1] - g[0]) * ((x * dir[0] + y * dir[1] - pm) / rg);
        if (rim > 0) {
          let d = 99;
          for (let i = 0, j = n - 1; i < n; j = i++) {
            const dd = distSeg(x, y, p[i][0], p[i][1], p[j][0], p[j][1]);
            if (dd < d) d = dd;
          }
          if (d < 0.9) v -= rim;
        }
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function tube(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(S - 1, Math.ceil(Math.max(y0, y1) + R)); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(S - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const dd = Math.sqrt(ex * ex + ey * ey);
        if (dd > r) continue;
        if (o.over && !T[y * S + x]) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if (r - dd < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function rectM(x, y, w, h, m, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, o); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glow(x, y, r, c) {
    px(x, y, c);
    for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
  }
  const rot = (x, y, ox, oy, a) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  const rotP = (pts, ox, oy, a) => pts.map(p => rot(p[0], p[1], ox, oy, a));

  // レイヤー管理（静止パーツは初期化時に一度だけ描く）
  const parts = [];
  function stat(fn, off) { parts.push({ s: 1, fn, off }); }
  function dyn(fn) { parts.push({ s: 0, fn }); }
  function post(fn) { parts.push({ s: 0, post: 1, fn }); }
  function bake() {
    for (const p of parts) {
      if (!p.s) continue;
      T = new Uint32Array(S * S);
      p.fn();
      const xs = [], ys = [], cs = [];
      for (let i = 0; i < S * S; i++) if (T[i]) { xs.push(i % S); ys.push((i / S) | 0); cs.push(T[i]); }
      p.xs = Int16Array.from(xs); p.ys = Int16Array.from(ys); p.cs = Uint32Array.from(cs);
    }
    T = buf;
  }
  const outIdx = new Int32Array(S * S), outCol = new Uint32Array(S * S);
  function outline() {
    let n = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const c = buf[i + S] || buf[i + 1] || buf[i - S] || buf[i - 1];
        if (!c) continue;
        outIdx[n] = i;
        outCol[n++] = pack((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.28 + 5, ((c >> 16) & 255) * 0.34 + 16);
      }
    }
    for (let k = 0; k < n; k++) buf[outIdx[k]] = outCol[k];
  }
  const PH = f => (f * Math.PI * 2) / N;
  const sn = (f, k, p) => Math.sin(PH(f) * (k || 1) + (p || 0));
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  // 人体パーツ
  function ribbon(x0, y0, dir, len, h0, h1, amp, ph, m, o) {
    o = o || {};
    const sp = o.sp || 0.3, seg = o.seg || 4;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(2, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * sp));
      const fo = ((Math.floor((i + 3 * Math.sin(ph)) / seg)) & 1) ? -0.1 : 0.05;
      for (let j = 0; j < h; j++) {
        const v = 0.86 - 0.62 * ((j + 0.5) / h) + fo - (i > len - 3 ? 0.14 : 0) - (j === h - 1 ? 0.2 : 0) + (j === 0 ? -0.1 : 0);
        px(x0 + dir * i, yy + j, colr(m, v, x0 + dir * i, yy + j));
      }
    }
  }
  function bootP(ax, g, m, o) {
    o = o || {};
    const L = o.len || 15, sh = o.shaft === undefined ? 12 : o.shaft;
    poly([[ax - 5.2, g - sh], [ax + 4.8, g - sh], [ax + 5.2, g - 6], [ax + L - 4, g - 5.5], [ax + L, g - 3.5], [ax + L + 0.6, g - 1], [ax + L - 1, g], [ax - 5.6, g], [ax - 5.8, g - 4]], m, o.po);
    rectM(ax - 5.6, g - 2, L + 5, 2, mat(o.sole || "#241a24", { n: 4 }), { rim: 0, flat: 1 });
  }
  function legs(o) {
    const x = o.x === undefined ? 80 : o.x, g = o.g || 146, hip = o.hip || 90;
    const knee = (hip + g - 10) / 2;
    const pb = o.pantB || o.pant;
    const bm = o.bootB || o.boot;
    // 奥の脚
    tube(x - 4, hip, x - 6, knee, 6.2, 5, pb);
    tube(x - 6, knee, x - 9, g - 10, 5, 3.9, pb);
    bootP(x - 9, g, bm, { len: o.len || 14, shaft: o.shaft, sole: o.sole });
    // 手前の脚
    tube(x + 1, hip, x + 3, knee, 6.4, 5.2, o.pant);
    tube(x + 3, knee, x + 6, g - 10, 5.2, 4, o.pant);
    bootP(x + 6, g, o.boot, { len: o.len || 15, shaft: o.shaft, sole: o.sole });
  }
  function torso(cx, y0, y1, wT, wB, m, o) {
    poly([[cx - wT / 2 + 3, y0], [cx + wT / 2 - 3, y0], [cx + wT / 2, y0 + 4], [cx + wB / 2, y1], [cx - wB / 2, y1], [cx - wT / 2, y0 + 4]], m, o);
  }
  // 頭・首・顔（右向き 3/4）。skin は肌、eyeC は瞳の色
  function head(cx, cy, skin, o) {
    o = o || {};
    const sd = mat(o.skinBase || "#e8b48f", { bias: -0.12, n: 7 });
    if (o.neck !== false) tube(cx - 3, cy + 7, cx - 3.5, cy + 17, 4.6, 5.2, sd);
    ell(cx, cy, 8.8, 9.8, skin);
    ell(cx + 4, cy + 4, 5.8, 5.6, skin, { rim: 0 });
    ell(cx + 9.4, cy + 2.4, 2, 2, skin, { rim: 0.12 });
    ell(cx - 3.5, cy + 1.5, 2, 3, sd, { rim: 0.15 });
    const dk = o.line || pack(70, 38, 44);
    if (!o.noeye) {
      const ec = o.eyeC || pack(36, 24, 44);
      rect(cx + 3, cy - 1, 2, 3, ec); px(cx + 3, cy - 1, pack(255, 255, 255));
      rect(cx + 7, cy - 1, 2, 3, ec); px(cx + 7, cy - 1, pack(255, 255, 255));
      px(cx + 4, cy + 2, mixc(ec, pack(255, 255, 255), 0.3)); px(cx + 8, cy + 2, mixc(ec, pack(255, 255, 255), 0.3));
      const bc = o.brow || dk;
      line(cx + 2, cy - 3, cx + 5, cy - 3.5, bc); line(cx + 6.5, cy - 3.5, cx + 9, cy - 3, bc);
    }
    px(cx + 11, cy + 3, mixc(skin.r ? skin.r[3] : pack(200, 130, 100), dk, 0.5));
    line(cx + 6, cy + 7, cx + 8.4, cy + 7, mixc(dk, pack(180, 70, 80), 0.4));
    const bl = mixc(skin.r[4], pack(255, 120, 120), 0.35);
    px(cx + 4, cy + 5, bl); px(cx + 5, cy + 5, bl); px(cx + 3, cy + 5, mixc(bl, skin.r[4], 0.5));
  }
  function eyeBlink(cx, cy, skin) {
    rect(cx + 3, cy - 1, 2, 3, skin.r[4]); rect(cx + 7, cy - 1, 2, 3, skin.r[4]);
    line(cx + 3, cy + 1, cx + 5, cy + 1, pack(70, 38, 44)); line(cx + 7, cy + 1, cx + 9, cy + 1, pack(70, 38, 44));
  }
  function limb(sx, sy, ex, ey, hx, hy, sm, skin, o) {
    o = o || {};
    const r0 = o.r0 || 4.6, r1 = o.r1 || 3.8, r2 = o.r2 || 3.2;
    tube(sx, sy, ex, ey, r0, r1, sm);
    tube(ex, ey, hx, hy, r1, r2, o.fore || sm);
    if (o.cuff) tube(hx - (hx - ex) * 0.12, hy - (hy - ey) * 0.12, hx, hy, r2 + 0.9, r2 + 0.9, o.cuff);
    ell(hx + (hx - ex) * 0.1, hy + (hy - ey) * 0.1, o.hr || 3.4, o.hr || 3.4, o.hand || skin);
  }

  const skin = mat("#cd9468", { tex: tx.noise(0.6, 0.04) });
  const white = mat("#f0e8d4", { tex: tx.sum(tx.weave(0.02), tx.fold(1, 0.25, 0.5, 0.05)) });
  const whiteD = mat("#d9cdb2", { tex: tx.sum(tx.weave(0.02), tx.fold(1, 0.25, 0.5, 0.05)), bias: -0.08 });
  const indigo = mat("#2f4c9c", { tex: tx.sum(tx.weave(0.03), tx.fold(0.4, 1, 0.6, 0.04)) });
  const leather = mat("#8c5a30", { tex: tx.noise(0.5, 0.1) });
  const leatherD = mat("#5a371c", { tex: tx.noise(0.5, 0.08) });
  const steel = mat("#b7c2d6", { spec: 1, dith: 0.04 });
  const gold = mat("#dba72f", { spec: 1, dith: 0.05 });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];
  const sway = f => Math.round(2.4 * sn(f, 1, 0.4));

  dyn(f => {
    const oy = bob(f)[1], ph = PH(f) * 2;
    ribbon(73, 33 + oy, -1, 38, 7, 5, 5, ph, indigo, { sp: 0.26 });
    ribbon(73, 40 + oy, -1, 30, 6, 4, 5, ph + 1.2, white, { sp: 0.28 });
  });
  // 腰の曲刀（鞘）
  stat(() => {
    const pts = [[76, 90], [67, 104], [59, 118], [55, 131]];
    for (let i = 0; i < 3; i++) tube(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 3.4 - i * 0.3, 3.1 - i * 0.3, leatherD);
    ell(55, 132, 2.6, 2.6, gold);
    tube(71, 97, 69, 100, 3.8, 3.8, gold, { rim: 0.15 });
    tube(77, 88, 80, 84, 2.4, 2.4, mat("#3b2518"));
    ell(81, 83, 2.6, 2.6, gold);
    poly([[72, 85], [80, 90], [79, 92], [71, 88]], gold);
  }, bob);
  // サンダル
  stat(() => {
    bootP(72, 146, mat("#8a5a30"), { len: 13, shaft: 4 });
    bootP(87, 146, mat("#9a6a38"), { len: 14, shaft: 4 });
  });
  // 奥の腕
  stat(() => {
    tube(72, 62, 67, 80, 5, 4.6, whiteD);
    tube(67, 80, 66, 94, 5, 4, whiteD);
    ell(66, 97, 3.2, 3.4, mat("#b07c54"));
  }, bob);
  // 衣の裾（たなびく）
  dyn(f => {
    const oy = bob(f)[1], sw = sway(f), ph = PH(f);
    const pts = [[68, 86 + oy], [98, 86 + oy], [104, 142]];
    for (let i = 0; i <= 8; i++) pts.push([104 - i * 5.5 + sw * (i / 8), 141 + 2.2 * Math.sin(ph * 2 + i * 0.9)]);
    pts.push([60 + sw, 138]);
    poly(pts, white, { g: [0.95, 0.42], dir: [0.7, 0.7] });
    for (let i = 0; i < 5; i++) line(72 + i * 6, 96 + oy, 66 + i * 7 + sw * 0.6, 136, white.r[1]);
    for (let i = 0; i < 4; i++) line(76 + i * 6, 100 + oy, 74 + i * 6.5 + sw * 0.5, 128, white.r[5]);
    for (let i = 0; i < 38; i++) { const x = Math.round(66 + i + sw), y = Math.round(135 + 2.2 * Math.sin(ph * 2 + (i / 5.5) * 0.9)); px(x, y, indigo.r[4]); px(x, y + 1, indigo.r[2]); }
  });
  // 胴
  stat(() => {
    torso(80, 59, 94, 32, 30, white, { g: [0.95, 0.42] });
    // 肩掛けの藍布
    poly([[67, 62], [77, 59], [98, 82], [92, 90], [74, 86]], indigo, { g: [0.9, 0.4] });
    for (let i = 0; i < 4; i++) line(72 + i * 5, 62 + i * 5, 76 + i * 5, 80 + i * 1.2, indigo.r[2]);
    // 藍の帯と金具
    poly([[65, 84], [97, 84], [98, 93], [65, 94]], indigo, { dir: [0, 1], g: [0.9, 0.42] });
    rectM(84, 85, 8, 8, gold, { rim: 0.2 });
    rect(86, 87, 4, 4, indigo.r[1]);
    // 革の水袋
    ell(96, 106, 7, 11, leather, { rim: 0.22 });
    tube(94, 94, 96, 97, 2.2, 2.2, leatherD);
    rect(93, 91, 5, 3, gold.r[4]);
    line(92, 96, 80, 86, leatherD.r[3]);
    for (let i = 0; i < 5; i++) px(93 + i, 100 + i * 2, leather.r[5]);
  }, bob);
  // 頭・砂除けの布・ターバン
  stat(() => {
    head(84, 42, skin, { neck: true, skinBase: "#cd9468", eyeC: pack(30, 22, 34) });
    poly([[74, 46], [90, 44], [95, 47], [93, 54], [85, 58], [77, 55]], indigo, { dir: [0, 1], g: [0.95, 0.5] });
    line(78, 48, 92, 46, indigo.r[5]);
    line(79, 52, 91, 51, indigo.r[2]);
    ell(83, 31, 12.5, 10, white, { rim: 0.22 });
    poly([[71, 33], [96, 30], [98, 35], [72, 39]], indigo, { g: [0.9, 0.5] });
    poly([[72, 25], [90, 21], [95, 26], [78, 31]], indigo, { g: [0.9, 0.5] });
    for (let i = 0; i < 6; i++) line(75 + i * 3.5, 22 + (i % 2) * 2, 73 + i * 4, 30, white.r[2]);
    ell(83, 27, 3.4, 3, gold, { rim: 0.2 }); ell(83, 27, 1.5, 1.5, mat("#d9302f", { n: 4 }), { rim: 0 });
  }, bob);
  dyn(f => { if (blinkAt(f, 30)) eyeBlink(84, 42 + bob(f)[1], skin); });
  // 手前の腕
  stat(() => {
    tube(90, 62, 96, 80, 6, 5.6, white);
    tube(96, 80, 101, 96, 5.6, 4.2, white);
    tube(99, 92, 101, 97, 4.8, 4.8, indigo);
    ell(102, 99, 3.6, 3.8, skin);
  }, bob);

  bake();
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    T = buf;
    for (const p of parts) {
      if (p.post) continue;
      if (p.s) {
        const o = p.off ? p.off(f) : null, dx = o ? o[0] : 0, dy = o ? o[1] : 0;
        const xs = p.xs, ys = p.ys, cs = p.cs;
        for (let k = 0; k < cs.length; k++) {
          const x = xs[k] + dx, y = ys[k] + dy;
          if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = cs[k];
        }
      } else p.fn(f);
    }
    outline();
    for (const p of parts) if (p.post) p.fn(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desertnomad_hi;
},
function(){
const nobleman_hi = (() => {
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  let T = buf;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function mixc(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  const DARK_T = pack(30, 16, 52), LIGHT_T = pack(255, 247, 220);
  function ramp(base, n, lo, hi) {
    const c = hex(base);
    const mid = Math.round((n - 1) * 0.62);
    const out = [];
    for (let k = 0; k < n; k++) {
      if (k < mid) out.push(mixc(c, DARK_T, ((mid - k) / mid) * lo));
      else if (k > mid) out.push(mixc(c, LIGHT_T, ((k - mid) / (n - 1 - mid)) * hi));
      else out.push(c);
    }
    return out;
  }
  // 素材（暗→明の階調、質感関数、ディザ強度）
  function mat(base, o) {
    o = o || {};
    const n = o.n || 7;
    return { r: ramp(base, n, o.lo || 0.8, o.hi || 0.72), n, tex: o.tex || null, dith: o.dith === undefined ? 0.09 : o.dith, spec: o.spec || 0, bias: o.bias || 0, gain: o.gain || 1 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
  function colr(m, v, x, y) {
    let t = (v - 0.5) * m.gain + 0.5 + m.bias;
    if (m.tex) t += m.tex(x, y);
    t += (BAY[((y & 3) << 2) | (x & 3)] - 0.5) * m.dith;
    if (m.spec) {
      const s = clamp(t, 0, 1);
      t = s * s * (3 - 2 * s);
      if (s > 0.74 && s < 0.82) t = 1.1;
    }
    const k = Math.floor(t * m.n);
    return m.r[k < 0 ? 0 : k >= m.n ? m.n - 1 : k];
  }

  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tx = {
    noise: (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a,
    weave: a => (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? a : -a),
    twill: a => (x, y) => ((((x + y) >> 1) & 1) ? a : -a),
    grain: (s, a) => (x, y) => Math.sin(y * s + vn(x * 0.12, y * 0.4) * 6) * a,
    vgrain: (s, a) => (x, y) => Math.sin(x * s + vn(x * 0.4, y * 0.12) * 6) * a,
    fold: (fx, fy, s, a) => (x, y) => Math.sin((x * fx + y * fy) * s + vn(x * 0.07, y * 0.07) * 5) * a,
    speck: (p, a) => (x, y) => (h2(x, y) > p ? -a : 0),
    scale: a => (x, y) => { const r = (y >> 2) & 1; return (((x + (r ? 2 : 0)) & 3) === 0 || (y & 3) === 0) ? -a : 0; },
    sum: (...fs) => (x, y) => { let s = 0; for (const f of fs) s += f(x, y); return s; }
  };

  // 図形
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry), x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const rmin = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= S) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= S) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        if (o.over && !T[y * S + x]) continue;
        const nz = Math.sqrt(1 - q);
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if ((1 - Math.sqrt(q)) * rmin < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + t * dx - px, ey = ay + t * dy - py;
    return Math.sqrt(ex * ex + ey * ey);
  }
  function poly(p, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dir = o.dir || [0.55, 0.83];
    const g = o.g || [0.86, 0.38];
    let a = 999, b = 999, e = -999, f = -999, pm = 999, pM = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      const pr = q[0] * dir[0] + q[1] * dir[1];
      if (pr < pm) pm = pr; if (pr > pM) pM = pr;
    }
    const n = p.length, rg = pM - pm || 1;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (o.over && !T[y * S + x]) continue;
        let v = g[0] + (g[1] - g[0]) * ((x * dir[0] + y * dir[1] - pm) / rg);
        if (rim > 0) {
          let d = 99;
          for (let i = 0, j = n - 1; i < n; j = i++) {
            const dd = distSeg(x, y, p[i][0], p[i][1], p[j][0], p[j][1]);
            if (dd < d) d = dd;
          }
          if (d < 0.9) v -= rim;
        }
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function tube(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(S - 1, Math.ceil(Math.max(y0, y1) + R)); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(S - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const dd = Math.sqrt(ex * ex + ey * ey);
        if (dd > r) continue;
        if (o.over && !T[y * S + x]) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if (r - dd < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function rectM(x, y, w, h, m, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, o); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glow(x, y, r, c) {
    px(x, y, c);
    for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
  }
  const rot = (x, y, ox, oy, a) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  const rotP = (pts, ox, oy, a) => pts.map(p => rot(p[0], p[1], ox, oy, a));

  // レイヤー管理（静止パーツは初期化時に一度だけ描く）
  const parts = [];
  function stat(fn, off) { parts.push({ s: 1, fn, off }); }
  function dyn(fn) { parts.push({ s: 0, fn }); }
  function post(fn) { parts.push({ s: 0, post: 1, fn }); }
  function bake() {
    for (const p of parts) {
      if (!p.s) continue;
      T = new Uint32Array(S * S);
      p.fn();
      const xs = [], ys = [], cs = [];
      for (let i = 0; i < S * S; i++) if (T[i]) { xs.push(i % S); ys.push((i / S) | 0); cs.push(T[i]); }
      p.xs = Int16Array.from(xs); p.ys = Int16Array.from(ys); p.cs = Uint32Array.from(cs);
    }
    T = buf;
  }
  const outIdx = new Int32Array(S * S), outCol = new Uint32Array(S * S);
  function outline() {
    let n = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const c = buf[i + S] || buf[i + 1] || buf[i - S] || buf[i - 1];
        if (!c) continue;
        outIdx[n] = i;
        outCol[n++] = pack((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.28 + 5, ((c >> 16) & 255) * 0.34 + 16);
      }
    }
    for (let k = 0; k < n; k++) buf[outIdx[k]] = outCol[k];
  }
  const PH = f => (f * Math.PI * 2) / N;
  const sn = (f, k, p) => Math.sin(PH(f) * (k || 1) + (p || 0));
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  // 人体パーツ
  function ribbon(x0, y0, dir, len, h0, h1, amp, ph, m, o) {
    o = o || {};
    const sp = o.sp || 0.3, seg = o.seg || 4;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(2, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * sp));
      const fo = ((Math.floor((i + 3 * Math.sin(ph)) / seg)) & 1) ? -0.1 : 0.05;
      for (let j = 0; j < h; j++) {
        const v = 0.86 - 0.62 * ((j + 0.5) / h) + fo - (i > len - 3 ? 0.14 : 0) - (j === h - 1 ? 0.2 : 0) + (j === 0 ? -0.1 : 0);
        px(x0 + dir * i, yy + j, colr(m, v, x0 + dir * i, yy + j));
      }
    }
  }
  function bootP(ax, g, m, o) {
    o = o || {};
    const L = o.len || 15, sh = o.shaft === undefined ? 12 : o.shaft;
    poly([[ax - 5.2, g - sh], [ax + 4.8, g - sh], [ax + 5.2, g - 6], [ax + L - 4, g - 5.5], [ax + L, g - 3.5], [ax + L + 0.6, g - 1], [ax + L - 1, g], [ax - 5.6, g], [ax - 5.8, g - 4]], m, o.po);
    rectM(ax - 5.6, g - 2, L + 5, 2, mat(o.sole || "#241a24", { n: 4 }), { rim: 0, flat: 1 });
  }
  function legs(o) {
    const x = o.x === undefined ? 80 : o.x, g = o.g || 146, hip = o.hip || 90;
    const knee = (hip + g - 10) / 2;
    const pb = o.pantB || o.pant;
    const bm = o.bootB || o.boot;
    // 奥の脚
    tube(x - 4, hip, x - 6, knee, 6.2, 5, pb);
    tube(x - 6, knee, x - 9, g - 10, 5, 3.9, pb);
    bootP(x - 9, g, bm, { len: o.len || 14, shaft: o.shaft, sole: o.sole });
    // 手前の脚
    tube(x + 1, hip, x + 3, knee, 6.4, 5.2, o.pant);
    tube(x + 3, knee, x + 6, g - 10, 5.2, 4, o.pant);
    bootP(x + 6, g, o.boot, { len: o.len || 15, shaft: o.shaft, sole: o.sole });
  }
  function torso(cx, y0, y1, wT, wB, m, o) {
    poly([[cx - wT / 2 + 3, y0], [cx + wT / 2 - 3, y0], [cx + wT / 2, y0 + 4], [cx + wB / 2, y1], [cx - wB / 2, y1], [cx - wT / 2, y0 + 4]], m, o);
  }
  // 頭・首・顔（右向き 3/4）。skin は肌、eyeC は瞳の色
  function head(cx, cy, skin, o) {
    o = o || {};
    const sd = mat(o.skinBase || "#e8b48f", { bias: -0.12, n: 7 });
    if (o.neck !== false) tube(cx - 3, cy + 7, cx - 3.5, cy + 17, 4.6, 5.2, sd);
    ell(cx, cy, 8.8, 9.8, skin);
    ell(cx + 4, cy + 4, 5.8, 5.6, skin, { rim: 0 });
    ell(cx + 9.4, cy + 2.4, 2, 2, skin, { rim: 0.12 });
    ell(cx - 3.5, cy + 1.5, 2, 3, sd, { rim: 0.15 });
    const dk = o.line || pack(70, 38, 44);
    if (!o.noeye) {
      const ec = o.eyeC || pack(36, 24, 44);
      rect(cx + 3, cy - 1, 2, 3, ec); px(cx + 3, cy - 1, pack(255, 255, 255));
      rect(cx + 7, cy - 1, 2, 3, ec); px(cx + 7, cy - 1, pack(255, 255, 255));
      px(cx + 4, cy + 2, mixc(ec, pack(255, 255, 255), 0.3)); px(cx + 8, cy + 2, mixc(ec, pack(255, 255, 255), 0.3));
      const bc = o.brow || dk;
      line(cx + 2, cy - 3, cx + 5, cy - 3.5, bc); line(cx + 6.5, cy - 3.5, cx + 9, cy - 3, bc);
    }
    px(cx + 11, cy + 3, mixc(skin.r ? skin.r[3] : pack(200, 130, 100), dk, 0.5));
    line(cx + 6, cy + 7, cx + 8.4, cy + 7, mixc(dk, pack(180, 70, 80), 0.4));
    const bl = mixc(skin.r[4], pack(255, 120, 120), 0.35);
    px(cx + 4, cy + 5, bl); px(cx + 5, cy + 5, bl); px(cx + 3, cy + 5, mixc(bl, skin.r[4], 0.5));
  }
  function eyeBlink(cx, cy, skin) {
    rect(cx + 3, cy - 1, 2, 3, skin.r[4]); rect(cx + 7, cy - 1, 2, 3, skin.r[4]);
    line(cx + 3, cy + 1, cx + 5, cy + 1, pack(70, 38, 44)); line(cx + 7, cy + 1, cx + 9, cy + 1, pack(70, 38, 44));
  }
  function limb(sx, sy, ex, ey, hx, hy, sm, skin, o) {
    o = o || {};
    const r0 = o.r0 || 4.6, r1 = o.r1 || 3.8, r2 = o.r2 || 3.2;
    tube(sx, sy, ex, ey, r0, r1, sm);
    tube(ex, ey, hx, hy, r1, r2, o.fore || sm);
    if (o.cuff) tube(hx - (hx - ex) * 0.12, hy - (hy - ey) * 0.12, hx, hy, r2 + 0.9, r2 + 0.9, o.cuff);
    ell(hx + (hx - ex) * 0.1, hy + (hy - ey) * 0.1, o.hr || 3.4, o.hr || 3.4, o.hand || skin);
  }

  const skin = mat("#f0c3a0", { tex: tx.noise(0.6, 0.04) });
  const red = mat("#b4182f", { tex: tx.sum(tx.noise(0.7, 0.05), tx.fold(0.6, 1, 0.5, 0.05)) });
  const redD = mat("#8c1226", { tex: tx.noise(0.6, 0.05) });
  const white = mat("#f7f2e6", { tex: tx.weave(0.02) });
  const gold = mat("#e3b036", { spec: 1, dith: 0.05 });
  const silver = mat("#c9d3e2", { spec: 1, dith: 0.04 });
  const black = mat("#282231", { tex: tx.noise(0.4, 0.06), spec: 0 });
  const hairM = mat("#7a4a28", { tex: tx.noise(0.6, 0.12) });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];
  const sway = f => Math.round(2.2 * sn(f, 1, 0.8));
  const cs = f => Math.round(1.6 * sn(f, 1));

  // 赤い外套（背面）
  dyn(f => {
    const oy = bob(f)[1], sw = sway(f);
    poly([[66, 62 + oy], [78, 60 + oy], [80, 90], [86 + sw, 124], [48 + sw, 126], [56 + sw, 100], [62, 84]], red, { g: [0.85, 0.35] });
    for (let i = 0; i < 4; i++) line(62 + i * 5, 80 + oy, 54 + i * 8 + sw, 122, redD.r[1]);
    rect(48 + sw, 123, 38, 2, redD.r[1]);
  });
  // 白い長靴下と黒い靴
  stat(() => {
    legs({ x: 80, hip: 108, g: 146, pant: white, boot: black, shaft: 8, len: 17 });
    rect(72, 138, 8, 2, gold.r[4]); rect(91, 138, 8, 2, gold.r[4]);
  });
  // 奥の腕
  stat(() => {
    tube(72, 64, 68, 80, 4.8, 4.4, redD);
    tube(68, 80, 68, 94, 4.4, 3.6, redD);
    ell(68, 97, 3.2, 3.4, skin);
    for (let i = 0; i < 5; i++) ell(66 + i * 1.5, 92, 2, 2, white);
  }, bob);
  // ふくらんだ半ズボン
  stat(() => {
    poly([[67, 88], [95, 88], [100, 116], [86, 120], [74, 120], [62, 116]], red, { g: [0.9, 0.4] });
    for (let i = 0; i < 5; i++) line(69 + i * 6, 92, 66 + i * 7.5, 116, redD.r[1]);
    rect(61, 114, 40, 3, redD.r[2]);
    for (let i = 0; i < 6; i++) ell(64 + i * 7, 116, 2.4, 2.4, gold, { rim: 0.1 });
  });
  // 胴（上着）
  stat(() => {
    torso(80, 60, 92, 32, 28, red, { g: [0.92, 0.4] });
    for (let i = 0; i < 6; i++) ell(91.5 - i * 0.2, 66 + i * 4.2, 1.5, 1.5, gold, { rim: 0.1 });
    poly([[66, 84], [96, 84], [97, 90], [66, 91]], mat("#3a2218"), { dir: [0, 1] });
    rectM(83, 84, 8, 7, gold, { rim: 0.2 });
    // 金の刺繍
    for (let i = 0; i < 5; i++) { px(70 + i * 3, 70 + i * 2, gold.r[4]); px(71 + i * 3, 71 + i * 2, gold.r[3]); }
  }, bob);
  // 頭（もみあげと髪）
  stat(() => {
    head(84, 42, skin, { neck: true, skinBase: "#f0c3a0", eyeC: pack(52, 36, 28), brow: pack(90, 54, 30) });
    ell(74, 44, 5.5, 10, hairM);
    ell(76, 36, 8, 8, hairM, { rim: 0.1 });
    for (let i = 0; i < 4; i++) tube(70 + i * 1.2, 46 + i * 2, 68 + i * 1.2, 56 + i * 2, 2.6, 2.2, hairM, { rim: 0.1 });
    line(88, 50, 95, 49, pack(100, 60, 36)); line(88, 51, 94, 50.5, pack(120, 74, 44));
    // フリル襟
    for (let i = 0; i < 7; i++) ell(70 + i * 4, 58, 3.4, 3.6, white, { rim: 0.2 });
    // 帽子
    ell(82, 24, 12.5, 8, red, { rim: 0.2 });
    poly([[69, 30], [97, 28], [98, 33], [70, 36]], redD, { g: [0.85, 0.45] });
    rectM(79, 29, 8, 4, gold, { rim: 0.15 }); rect(81, 30, 4, 2, redD.r[1]);
    ell(82, 22, 9, 3.5, mat("#d4304a"), { rim: 0 });
  }, bob);
  dyn(f => { if (blinkAt(f, 28)) eyeBlink(84, 42 + bob(f)[1], skin); });
  // 白い羽根飾り
  dyn(f => {
    const oy = bob(f)[1], ph = PH(f) * 2;
    ribbon(76, 18 + oy, -1, 30, 9, 4, 5, ph + 0.5, white, { sp: 0.22, seg: 5 });
    ribbon(78, 24 + oy, -1, 22, 7, 3, 4, ph + 1.3, white, { sp: 0.25, seg: 5 });
  });
  // 銀のステッキと手前の腕
  stat(() => {
    tube(90, 64, 96, 78, 5.2, 4.6, red);
    tube(96, 78, 104, 84, 4.6, 3.8, red);
    for (let i = 0; i < 5; i++) ell(100 + i * 1.5, 83 + i * 0.7, 2.8, 2.8, white);
    ell(107, 85, 3.4, 3.5, skin);
  }, bob);
  dyn(f => {
    const c = cs(f), oy = bob(f)[1];
    tube(104 + c, 112, 112 + c, 48 + oy, 1.9, 1.7, silver);
    ell(112 + c, 46 + oy, 4.4, 4.4, gold, { rim: 0.2 });
    ell(112 + c, 46 + oy, 1.6, 1.6, mat("#d9302f", { n: 4 }), { rim: 0 });
    ell(107 + c, 85 + oy, 3.6, 3.6, skin, { rim: 0.2 });
    for (let i = 0; i < 3; i++) px(105 + i * 2 + c, 82 + oy, skin.r[2]);
    px(111 + c, 56 + oy, pack(255, 255, 255)); px(110 + c, 60 + oy, pack(255, 255, 255));
  });

  bake();
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    T = buf;
    for (const p of parts) {
      if (p.post) continue;
      if (p.s) {
        const o = p.off ? p.off(f) : null, dx = o ? o[0] : 0, dy = o ? o[1] : 0;
        const xs = p.xs, ys = p.ys, cs = p.cs;
        for (let k = 0; k < cs.length; k++) {
          const x = xs[k] + dx, y = ys[k] + dy;
          if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = cs[k];
        }
      } else p.fn(f);
    }
    outline();
    for (const p of parts) if (p.post) p.fn(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nobleman_hi;
},
function(){
const noblelady_hi = (() => {
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  let T = buf;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function mixc(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  const DARK_T = pack(30, 16, 52), LIGHT_T = pack(255, 247, 220);
  function ramp(base, n, lo, hi) {
    const c = hex(base);
    const mid = Math.round((n - 1) * 0.62);
    const out = [];
    for (let k = 0; k < n; k++) {
      if (k < mid) out.push(mixc(c, DARK_T, ((mid - k) / mid) * lo));
      else if (k > mid) out.push(mixc(c, LIGHT_T, ((k - mid) / (n - 1 - mid)) * hi));
      else out.push(c);
    }
    return out;
  }
  // 素材（暗→明の階調、質感関数、ディザ強度）
  function mat(base, o) {
    o = o || {};
    const n = o.n || 7;
    return { r: ramp(base, n, o.lo || 0.8, o.hi || 0.72), n, tex: o.tex || null, dith: o.dith === undefined ? 0.09 : o.dith, spec: o.spec || 0, bias: o.bias || 0, gain: o.gain || 1 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
  function colr(m, v, x, y) {
    let t = (v - 0.5) * m.gain + 0.5 + m.bias;
    if (m.tex) t += m.tex(x, y);
    t += (BAY[((y & 3) << 2) | (x & 3)] - 0.5) * m.dith;
    if (m.spec) {
      const s = clamp(t, 0, 1);
      t = s * s * (3 - 2 * s);
      if (s > 0.74 && s < 0.82) t = 1.1;
    }
    const k = Math.floor(t * m.n);
    return m.r[k < 0 ? 0 : k >= m.n ? m.n - 1 : k];
  }

  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tx = {
    noise: (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a,
    weave: a => (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? a : -a),
    twill: a => (x, y) => ((((x + y) >> 1) & 1) ? a : -a),
    grain: (s, a) => (x, y) => Math.sin(y * s + vn(x * 0.12, y * 0.4) * 6) * a,
    vgrain: (s, a) => (x, y) => Math.sin(x * s + vn(x * 0.4, y * 0.12) * 6) * a,
    fold: (fx, fy, s, a) => (x, y) => Math.sin((x * fx + y * fy) * s + vn(x * 0.07, y * 0.07) * 5) * a,
    speck: (p, a) => (x, y) => (h2(x, y) > p ? -a : 0),
    scale: a => (x, y) => { const r = (y >> 2) & 1; return (((x + (r ? 2 : 0)) & 3) === 0 || (y & 3) === 0) ? -a : 0; },
    sum: (...fs) => (x, y) => { let s = 0; for (const f of fs) s += f(x, y); return s; }
  };

  // 図形
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry), x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const rmin = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= S) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= S) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        if (o.over && !T[y * S + x]) continue;
        const nz = Math.sqrt(1 - q);
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if ((1 - Math.sqrt(q)) * rmin < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + t * dx - px, ey = ay + t * dy - py;
    return Math.sqrt(ex * ex + ey * ey);
  }
  function poly(p, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dir = o.dir || [0.55, 0.83];
    const g = o.g || [0.86, 0.38];
    let a = 999, b = 999, e = -999, f = -999, pm = 999, pM = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      const pr = q[0] * dir[0] + q[1] * dir[1];
      if (pr < pm) pm = pr; if (pr > pM) pM = pr;
    }
    const n = p.length, rg = pM - pm || 1;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (o.over && !T[y * S + x]) continue;
        let v = g[0] + (g[1] - g[0]) * ((x * dir[0] + y * dir[1] - pm) / rg);
        if (rim > 0) {
          let d = 99;
          for (let i = 0, j = n - 1; i < n; j = i++) {
            const dd = distSeg(x, y, p[i][0], p[i][1], p[j][0], p[j][1]);
            if (dd < d) d = dd;
          }
          if (d < 0.9) v -= rim;
        }
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function tube(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(S - 1, Math.ceil(Math.max(y0, y1) + R)); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(S - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const dd = Math.sqrt(ex * ex + ey * ey);
        if (dd > r) continue;
        if (o.over && !T[y * S + x]) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if (r - dd < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function rectM(x, y, w, h, m, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, o); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glow(x, y, r, c) {
    px(x, y, c);
    for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
  }
  const rot = (x, y, ox, oy, a) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  const rotP = (pts, ox, oy, a) => pts.map(p => rot(p[0], p[1], ox, oy, a));

  // レイヤー管理（静止パーツは初期化時に一度だけ描く）
  const parts = [];
  function stat(fn, off) { parts.push({ s: 1, fn, off }); }
  function dyn(fn) { parts.push({ s: 0, fn }); }
  function post(fn) { parts.push({ s: 0, post: 1, fn }); }
  function bake() {
    for (const p of parts) {
      if (!p.s) continue;
      T = new Uint32Array(S * S);
      p.fn();
      const xs = [], ys = [], cs = [];
      for (let i = 0; i < S * S; i++) if (T[i]) { xs.push(i % S); ys.push((i / S) | 0); cs.push(T[i]); }
      p.xs = Int16Array.from(xs); p.ys = Int16Array.from(ys); p.cs = Uint32Array.from(cs);
    }
    T = buf;
  }
  const outIdx = new Int32Array(S * S), outCol = new Uint32Array(S * S);
  function outline() {
    let n = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const c = buf[i + S] || buf[i + 1] || buf[i - S] || buf[i - 1];
        if (!c) continue;
        outIdx[n] = i;
        outCol[n++] = pack((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.28 + 5, ((c >> 16) & 255) * 0.34 + 16);
      }
    }
    for (let k = 0; k < n; k++) buf[outIdx[k]] = outCol[k];
  }
  const PH = f => (f * Math.PI * 2) / N;
  const sn = (f, k, p) => Math.sin(PH(f) * (k || 1) + (p || 0));
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  // 人体パーツ
  function ribbon(x0, y0, dir, len, h0, h1, amp, ph, m, o) {
    o = o || {};
    const sp = o.sp || 0.3, seg = o.seg || 4;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(2, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * sp));
      const fo = ((Math.floor((i + 3 * Math.sin(ph)) / seg)) & 1) ? -0.1 : 0.05;
      for (let j = 0; j < h; j++) {
        const v = 0.86 - 0.62 * ((j + 0.5) / h) + fo - (i > len - 3 ? 0.14 : 0) - (j === h - 1 ? 0.2 : 0) + (j === 0 ? -0.1 : 0);
        px(x0 + dir * i, yy + j, colr(m, v, x0 + dir * i, yy + j));
      }
    }
  }
  function bootP(ax, g, m, o) {
    o = o || {};
    const L = o.len || 15, sh = o.shaft === undefined ? 12 : o.shaft;
    poly([[ax - 5.2, g - sh], [ax + 4.8, g - sh], [ax + 5.2, g - 6], [ax + L - 4, g - 5.5], [ax + L, g - 3.5], [ax + L + 0.6, g - 1], [ax + L - 1, g], [ax - 5.6, g], [ax - 5.8, g - 4]], m, o.po);
    rectM(ax - 5.6, g - 2, L + 5, 2, mat(o.sole || "#241a24", { n: 4 }), { rim: 0, flat: 1 });
  }
  function legs(o) {
    const x = o.x === undefined ? 80 : o.x, g = o.g || 146, hip = o.hip || 90;
    const knee = (hip + g - 10) / 2;
    const pb = o.pantB || o.pant;
    const bm = o.bootB || o.boot;
    // 奥の脚
    tube(x - 4, hip, x - 6, knee, 6.2, 5, pb);
    tube(x - 6, knee, x - 9, g - 10, 5, 3.9, pb);
    bootP(x - 9, g, bm, { len: o.len || 14, shaft: o.shaft, sole: o.sole });
    // 手前の脚
    tube(x + 1, hip, x + 3, knee, 6.4, 5.2, o.pant);
    tube(x + 3, knee, x + 6, g - 10, 5.2, 4, o.pant);
    bootP(x + 6, g, o.boot, { len: o.len || 15, shaft: o.shaft, sole: o.sole });
  }
  function torso(cx, y0, y1, wT, wB, m, o) {
    poly([[cx - wT / 2 + 3, y0], [cx + wT / 2 - 3, y0], [cx + wT / 2, y0 + 4], [cx + wB / 2, y1], [cx - wB / 2, y1], [cx - wT / 2, y0 + 4]], m, o);
  }
  // 頭・首・顔（右向き 3/4）。skin は肌、eyeC は瞳の色
  function head(cx, cy, skin, o) {
    o = o || {};
    const sd = mat(o.skinBase || "#e8b48f", { bias: -0.12, n: 7 });
    if (o.neck !== false) tube(cx - 3, cy + 7, cx - 3.5, cy + 17, 4.6, 5.2, sd);
    ell(cx, cy, 8.8, 9.8, skin);
    ell(cx + 4, cy + 4, 5.8, 5.6, skin, { rim: 0 });
    ell(cx + 9.4, cy + 2.4, 2, 2, skin, { rim: 0.12 });
    ell(cx - 3.5, cy + 1.5, 2, 3, sd, { rim: 0.15 });
    const dk = o.line || pack(70, 38, 44);
    if (!o.noeye) {
      const ec = o.eyeC || pack(36, 24, 44);
      rect(cx + 3, cy - 1, 2, 3, ec); px(cx + 3, cy - 1, pack(255, 255, 255));
      rect(cx + 7, cy - 1, 2, 3, ec); px(cx + 7, cy - 1, pack(255, 255, 255));
      px(cx + 4, cy + 2, mixc(ec, pack(255, 255, 255), 0.3)); px(cx + 8, cy + 2, mixc(ec, pack(255, 255, 255), 0.3));
      const bc = o.brow || dk;
      line(cx + 2, cy - 3, cx + 5, cy - 3.5, bc); line(cx + 6.5, cy - 3.5, cx + 9, cy - 3, bc);
    }
    px(cx + 11, cy + 3, mixc(skin.r ? skin.r[3] : pack(200, 130, 100), dk, 0.5));
    line(cx + 6, cy + 7, cx + 8.4, cy + 7, mixc(dk, pack(180, 70, 80), 0.4));
    const bl = mixc(skin.r[4], pack(255, 120, 120), 0.35);
    px(cx + 4, cy + 5, bl); px(cx + 5, cy + 5, bl); px(cx + 3, cy + 5, mixc(bl, skin.r[4], 0.5));
  }
  function eyeBlink(cx, cy, skin) {
    rect(cx + 3, cy - 1, 2, 3, skin.r[4]); rect(cx + 7, cy - 1, 2, 3, skin.r[4]);
    line(cx + 3, cy + 1, cx + 5, cy + 1, pack(70, 38, 44)); line(cx + 7, cy + 1, cx + 9, cy + 1, pack(70, 38, 44));
  }
  function limb(sx, sy, ex, ey, hx, hy, sm, skin, o) {
    o = o || {};
    const r0 = o.r0 || 4.6, r1 = o.r1 || 3.8, r2 = o.r2 || 3.2;
    tube(sx, sy, ex, ey, r0, r1, sm);
    tube(ex, ey, hx, hy, r1, r2, o.fore || sm);
    if (o.cuff) tube(hx - (hx - ex) * 0.12, hy - (hy - ey) * 0.12, hx, hy, r2 + 0.9, r2 + 0.9, o.cuff);
    ell(hx + (hx - ex) * 0.1, hy + (hy - ey) * 0.1, o.hr || 3.4, o.hr || 3.4, o.hand || skin);
  }

  const skin = mat("#f4cfb3", { tex: tx.noise(0.6, 0.035) });
  const blue = mat("#8fb9e6", { tex: tx.sum(tx.fold(1, 0.2, 0.55, 0.05), tx.weave(0.02)) });
  const blueD = mat("#6f9bd2", { tex: tx.fold(1, 0.2, 0.55, 0.05) });
  const lace = mat("#fbf8f0", { tex: tx.weave(0.03) });
  const hairM = mat("#e0a83e", { tex: tx.sum(tx.vgrain(0.8, 0.06), tx.noise(0.5, 0.06)) });
  const gold = mat("#e8b937", { spec: 1, dith: 0.05 });
  const rose = mat("#e8587c", { n: 6 });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];
  const sway = f => Math.round(2 * sn(f, 1, 0));

  // 縦巻き髪（背面）
  dyn(f => {
    const oy = bob(f)[1];
    ell(76, 40 + oy, 9, 12, hairM, { rim: 0.2 });
    for (let k = 0; k < 4; k++) {
      const sx = 69 + k * 3.4 + Math.round(1.4 * sn(f, 1, k * 0.9)), sy = 52 + oy + k * 1.5;
      tube(sx, sy - 4, sx - 1, sy + 8 + k * 2, 3.2, 2.6, hairM);
      ell(sx - 1, sy + 11 + k * 2, 3.8, 3.8, hairM);
    }
  });
  // ドレスの裾（広がる）
  dyn(f => {
    const sw = sway(f), oy = bob(f)[1];
    const pts = [[70, 88 + oy], [92, 88 + oy], [118 - sw, 144]];
    for (let i = 0; i <= 8; i++) pts.push([118 - sw - i * 9, 142 + 1.8 * Math.sin(PH(f) + i * 1.1) + (i % 2 ? 1 : 0)]);
    poly(pts, blue, { g: [0.95, 0.4], dir: [0.5, 0.86] });
    for (let i = 0; i < 7; i++) line(76 + i * 3.5, 96 + oy, 52 + i * 11 - sw, 138, blueD.r[2]);
    for (let i = 0; i < 6; i++) line(80 + i * 3, 100 + oy, 60 + i * 10 - sw, 130, blue.r[5]);
    // レースの段
    for (let i = 0; i < 70; i++) {
      const t = i / 70, x = Math.round(54 + sw * 0.8 + i * 0.99), y0 = Math.round(133 + 1.8 * Math.sin(PH(f) + (i / 8) * 1.1));
      px(x, y0, lace.r[5]); px(x, y0 + 1, lace.r[(i & 2) ? 6 : 4]); if (i % 4 < 2) px(x, y0 + 2, lace.r[3]);
    }
    for (let i = 0; i < 60; i++) px(Math.round(58 + sw * 0.7 + i * 0.97), Math.round(116 + 1.4 * Math.sin(PH(f) + i * 0.4)), lace.r[(i & 2) ? 5 : 3]);
  });
  // 靴先
  stat(() => { ell(84, 145, 6, 2.2, mat("#c98aa0")); ell(98, 145, 6, 2.2, mat("#d89bb0")); });
  // 奥の腕
  stat(() => {
    tube(72, 64, 66, 80, 4, 3.4, blueD);
    tube(66, 80, 66, 94, 3.4, 2.8, skin);
    ell(66, 97, 2.8, 3, skin);
    ell(66, 90, 4.4, 4, lace);
  }, bob);
  // 胴（コルセット）
  stat(() => {
    torso(80, 60, 90, 27, 20, blue, { g: [0.95, 0.45] });
    poly([[72, 64], [88, 62], [90, 70], [74, 70]], lace, { g: [0.95, 0.7] });
    for (let i = 0; i < 6; i++) { px(76 + i * 2.2, 66, lace.r[3]); px(77 + i * 2.2, 67, lace.r[2]); }
    line(70, 74, 88, 74, blueD.r[2]);
    poly([[70, 82], [90, 82], [91, 90], [70, 90]], blueD, { dir: [0, 1] });
    for (let i = 0; i < 5; i++) { px(74 + i * 3, 80, lace.r[5]); }
    ell(84, 84, 3.2, 3.2, rose, { rim: 0.2 });
    ell(84, 84, 1.2, 1.2, rose, { rim: 0 });
    line(78, 70, 78, 82, blue.r[1]);
  }, bob);
  // 頭
  stat(() => {
    head(84, 43, skin, { skinBase: "#f4cfb3", eyeC: pack(70, 60, 120), brow: pack(150, 100, 40) });
    ell(80, 61, 11, 3.6, lace, { rim: 0.2 });
    ell(81, 35, 11.5, 9, hairM, { rim: 0.2 });
    poly([[71, 33], [92, 29], [96, 34], [94, 38], [86, 36], [76, 42], [72, 46]], hairM, { g: [0.95, 0.45], over: 0 });
    ell(94, 33, 2.6, 4, hairM, { rim: 0.15 });
    line(78, 30, 84, 26, hairM.r[6]); line(86, 28, 91, 28, hairM.r[6]);
    // ティアラとバラ
    poly([[76, 28], [78, 24], [81, 27], [84, 22], [87, 27], [90, 24], [92, 29]], gold, { rim: 0.15 });
    ell(80, 24, 3.6, 3, rose, { rim: 0.2 });
    px(80, 24, rose.r[1]);
  }, bob);
  dyn(f => { if (blinkAt(f, 30)) eyeBlink(84, 43 + bob(f)[1], skin); });
  // 手前の腕と扇子
  stat(() => {
    tube(91, 66, 98, 80, 4.6, 4, blue);
    ell(98, 80, 5.4, 4.6, lace);
    tube(98, 80, 102, 64, 3.2, 2.8, skin);
    ell(102, 62, 3.2, 3.4, skin);
  }, bob);
  dyn(f => {
    const oy = bob(f)[1], a = 0.16 * sn(f, 2, 0), cx = 103, cy = 61 + oy;
    const bl = [];
    for (let i = 0; i <= 6; i++) { const ang = -2.45 + a + i * 0.27; bl.push([cx + 19 * Math.cos(ang), cy + 19 * Math.sin(ang)]); }
    poly([[cx, cy], ...bl], lace, { dir: [0.3, 0.9], g: [1, 0.55], rim: 0.12 });
    for (let i = 0; i <= 6; i++) line(cx, cy, bl[i][0], bl[i][1], lace.r[2]);
    for (let i = 0; i < 6; i++) { const m = [(bl[i][0] + bl[i + 1][0]) / 2, (bl[i][1] + bl[i + 1][1]) / 2]; px(m[0], m[1], blue.r[4]); }
    ell(cx, cy, 3.2, 3.2, skin, { rim: 0.2 });
  });

  bake();
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    T = buf;
    for (const p of parts) {
      if (p.post) continue;
      if (p.s) {
        const o = p.off ? p.off(f) : null, dx = o ? o[0] : 0, dy = o ? o[1] : 0;
        const xs = p.xs, ys = p.ys, cs = p.cs;
        for (let k = 0; k < cs.length; k++) {
          const x = xs[k] + dx, y = ys[k] + dy;
          if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = cs[k];
        }
      } else p.fn(f);
    }
    outline();
    for (const p of parts) if (p.post) p.fn(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return noblelady_hi;
},
function(){
const chimneysweep_hi = (() => {
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  let T = buf;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function mixc(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  const DARK_T = pack(30, 16, 52), LIGHT_T = pack(255, 247, 220);
  function ramp(base, n, lo, hi) {
    const c = hex(base);
    const mid = Math.round((n - 1) * 0.62);
    const out = [];
    for (let k = 0; k < n; k++) {
      if (k < mid) out.push(mixc(c, DARK_T, ((mid - k) / mid) * lo));
      else if (k > mid) out.push(mixc(c, LIGHT_T, ((k - mid) / (n - 1 - mid)) * hi));
      else out.push(c);
    }
    return out;
  }
  // 素材（暗→明の階調、質感関数、ディザ強度）
  function mat(base, o) {
    o = o || {};
    const n = o.n || 7;
    return { r: ramp(base, n, o.lo || 0.8, o.hi || 0.72), n, tex: o.tex || null, dith: o.dith === undefined ? 0.09 : o.dith, spec: o.spec || 0, bias: o.bias || 0, gain: o.gain || 1 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
  function colr(m, v, x, y) {
    let t = (v - 0.5) * m.gain + 0.5 + m.bias;
    if (m.tex) t += m.tex(x, y);
    t += (BAY[((y & 3) << 2) | (x & 3)] - 0.5) * m.dith;
    if (m.spec) {
      const s = clamp(t, 0, 1);
      t = s * s * (3 - 2 * s);
      if (s > 0.74 && s < 0.82) t = 1.1;
    }
    const k = Math.floor(t * m.n);
    return m.r[k < 0 ? 0 : k >= m.n ? m.n - 1 : k];
  }

  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tx = {
    noise: (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a,
    weave: a => (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? a : -a),
    twill: a => (x, y) => ((((x + y) >> 1) & 1) ? a : -a),
    grain: (s, a) => (x, y) => Math.sin(y * s + vn(x * 0.12, y * 0.4) * 6) * a,
    vgrain: (s, a) => (x, y) => Math.sin(x * s + vn(x * 0.4, y * 0.12) * 6) * a,
    fold: (fx, fy, s, a) => (x, y) => Math.sin((x * fx + y * fy) * s + vn(x * 0.07, y * 0.07) * 5) * a,
    speck: (p, a) => (x, y) => (h2(x, y) > p ? -a : 0),
    scale: a => (x, y) => { const r = (y >> 2) & 1; return (((x + (r ? 2 : 0)) & 3) === 0 || (y & 3) === 0) ? -a : 0; },
    sum: (...fs) => (x, y) => { let s = 0; for (const f of fs) s += f(x, y); return s; }
  };

  // 図形
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry), x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const rmin = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= S) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= S) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        if (o.over && !T[y * S + x]) continue;
        const nz = Math.sqrt(1 - q);
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if ((1 - Math.sqrt(q)) * rmin < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + t * dx - px, ey = ay + t * dy - py;
    return Math.sqrt(ex * ex + ey * ey);
  }
  function poly(p, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dir = o.dir || [0.55, 0.83];
    const g = o.g || [0.86, 0.38];
    let a = 999, b = 999, e = -999, f = -999, pm = 999, pM = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      const pr = q[0] * dir[0] + q[1] * dir[1];
      if (pr < pm) pm = pr; if (pr > pM) pM = pr;
    }
    const n = p.length, rg = pM - pm || 1;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (o.over && !T[y * S + x]) continue;
        let v = g[0] + (g[1] - g[0]) * ((x * dir[0] + y * dir[1] - pm) / rg);
        if (rim > 0) {
          let d = 99;
          for (let i = 0, j = n - 1; i < n; j = i++) {
            const dd = distSeg(x, y, p[i][0], p[i][1], p[j][0], p[j][1]);
            if (dd < d) d = dd;
          }
          if (d < 0.9) v -= rim;
        }
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function tube(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(S - 1, Math.ceil(Math.max(y0, y1) + R)); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(S - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const dd = Math.sqrt(ex * ex + ey * ey);
        if (dd > r) continue;
        if (o.over && !T[y * S + x]) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if (r - dd < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function rectM(x, y, w, h, m, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, o); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glow(x, y, r, c) {
    px(x, y, c);
    for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
  }
  const rot = (x, y, ox, oy, a) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  const rotP = (pts, ox, oy, a) => pts.map(p => rot(p[0], p[1], ox, oy, a));

  // レイヤー管理（静止パーツは初期化時に一度だけ描く）
  const parts = [];
  function stat(fn, off) { parts.push({ s: 1, fn, off }); }
  function dyn(fn) { parts.push({ s: 0, fn }); }
  function post(fn) { parts.push({ s: 0, post: 1, fn }); }
  function bake() {
    for (const p of parts) {
      if (!p.s) continue;
      T = new Uint32Array(S * S);
      p.fn();
      const xs = [], ys = [], cs = [];
      for (let i = 0; i < S * S; i++) if (T[i]) { xs.push(i % S); ys.push((i / S) | 0); cs.push(T[i]); }
      p.xs = Int16Array.from(xs); p.ys = Int16Array.from(ys); p.cs = Uint32Array.from(cs);
    }
    T = buf;
  }
  const outIdx = new Int32Array(S * S), outCol = new Uint32Array(S * S);
  function outline() {
    let n = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const c = buf[i + S] || buf[i + 1] || buf[i - S] || buf[i - 1];
        if (!c) continue;
        outIdx[n] = i;
        outCol[n++] = pack((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.28 + 5, ((c >> 16) & 255) * 0.34 + 16);
      }
    }
    for (let k = 0; k < n; k++) buf[outIdx[k]] = outCol[k];
  }
  const PH = f => (f * Math.PI * 2) / N;
  const sn = (f, k, p) => Math.sin(PH(f) * (k || 1) + (p || 0));
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  // 人体パーツ
  function ribbon(x0, y0, dir, len, h0, h1, amp, ph, m, o) {
    o = o || {};
    const sp = o.sp || 0.3, seg = o.seg || 4;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(2, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * sp));
      const fo = ((Math.floor((i + 3 * Math.sin(ph)) / seg)) & 1) ? -0.1 : 0.05;
      for (let j = 0; j < h; j++) {
        const v = 0.86 - 0.62 * ((j + 0.5) / h) + fo - (i > len - 3 ? 0.14 : 0) - (j === h - 1 ? 0.2 : 0) + (j === 0 ? -0.1 : 0);
        px(x0 + dir * i, yy + j, colr(m, v, x0 + dir * i, yy + j));
      }
    }
  }
  function bootP(ax, g, m, o) {
    o = o || {};
    const L = o.len || 15, sh = o.shaft === undefined ? 12 : o.shaft;
    poly([[ax - 5.2, g - sh], [ax + 4.8, g - sh], [ax + 5.2, g - 6], [ax + L - 4, g - 5.5], [ax + L, g - 3.5], [ax + L + 0.6, g - 1], [ax + L - 1, g], [ax - 5.6, g], [ax - 5.8, g - 4]], m, o.po);
    rectM(ax - 5.6, g - 2, L + 5, 2, mat(o.sole || "#241a24", { n: 4 }), { rim: 0, flat: 1 });
  }
  function legs(o) {
    const x = o.x === undefined ? 80 : o.x, g = o.g || 146, hip = o.hip || 90;
    const knee = (hip + g - 10) / 2;
    const pb = o.pantB || o.pant;
    const bm = o.bootB || o.boot;
    // 奥の脚
    tube(x - 4, hip, x - 6, knee, 6.2, 5, pb);
    tube(x - 6, knee, x - 9, g - 10, 5, 3.9, pb);
    bootP(x - 9, g, bm, { len: o.len || 14, shaft: o.shaft, sole: o.sole });
    // 手前の脚
    tube(x + 1, hip, x + 3, knee, 6.4, 5.2, o.pant);
    tube(x + 3, knee, x + 6, g - 10, 5.2, 4, o.pant);
    bootP(x + 6, g, o.boot, { len: o.len || 15, shaft: o.shaft, sole: o.sole });
  }
  function torso(cx, y0, y1, wT, wB, m, o) {
    poly([[cx - wT / 2 + 3, y0], [cx + wT / 2 - 3, y0], [cx + wT / 2, y0 + 4], [cx + wB / 2, y1], [cx - wB / 2, y1], [cx - wT / 2, y0 + 4]], m, o);
  }
  // 頭・首・顔（右向き 3/4）。skin は肌、eyeC は瞳の色
  function head(cx, cy, skin, o) {
    o = o || {};
    const sd = mat(o.skinBase || "#e8b48f", { bias: -0.12, n: 7 });
    if (o.neck !== false) tube(cx - 3, cy + 7, cx - 3.5, cy + 17, 4.6, 5.2, sd);
    ell(cx, cy, 8.8, 9.8, skin);
    ell(cx + 4, cy + 4, 5.8, 5.6, skin, { rim: 0 });
    ell(cx + 9.4, cy + 2.4, 2, 2, skin, { rim: 0.12 });
    ell(cx - 3.5, cy + 1.5, 2, 3, sd, { rim: 0.15 });
    const dk = o.line || pack(70, 38, 44);
    if (!o.noeye) {
      const ec = o.eyeC || pack(36, 24, 44);
      rect(cx + 3, cy - 1, 2, 3, ec); px(cx + 3, cy - 1, pack(255, 255, 255));
      rect(cx + 7, cy - 1, 2, 3, ec); px(cx + 7, cy - 1, pack(255, 255, 255));
      px(cx + 4, cy + 2, mixc(ec, pack(255, 255, 255), 0.3)); px(cx + 8, cy + 2, mixc(ec, pack(255, 255, 255), 0.3));
      const bc = o.brow || dk;
      line(cx + 2, cy - 3, cx + 5, cy - 3.5, bc); line(cx + 6.5, cy - 3.5, cx + 9, cy - 3, bc);
    }
    px(cx + 11, cy + 3, mixc(skin.r ? skin.r[3] : pack(200, 130, 100), dk, 0.5));
    line(cx + 6, cy + 7, cx + 8.4, cy + 7, mixc(dk, pack(180, 70, 80), 0.4));
    const bl = mixc(skin.r[4], pack(255, 120, 120), 0.35);
    px(cx + 4, cy + 5, bl); px(cx + 5, cy + 5, bl); px(cx + 3, cy + 5, mixc(bl, skin.r[4], 0.5));
  }
  function eyeBlink(cx, cy, skin) {
    rect(cx + 3, cy - 1, 2, 3, skin.r[4]); rect(cx + 7, cy - 1, 2, 3, skin.r[4]);
    line(cx + 3, cy + 1, cx + 5, cy + 1, pack(70, 38, 44)); line(cx + 7, cy + 1, cx + 9, cy + 1, pack(70, 38, 44));
  }
  function limb(sx, sy, ex, ey, hx, hy, sm, skin, o) {
    o = o || {};
    const r0 = o.r0 || 4.6, r1 = o.r1 || 3.8, r2 = o.r2 || 3.2;
    tube(sx, sy, ex, ey, r0, r1, sm);
    tube(ex, ey, hx, hy, r1, r2, o.fore || sm);
    if (o.cuff) tube(hx - (hx - ex) * 0.12, hy - (hy - ey) * 0.12, hx, hy, r2 + 0.9, r2 + 0.9, o.cuff);
    ell(hx + (hx - ex) * 0.1, hy + (hy - ey) * 0.1, o.hr || 3.4, o.hr || 3.4, o.hand || skin);
  }

  const skin = mat("#e9b48f", { tex: tx.noise(0.6, 0.04) });
  const coatM = mat("#555065", { tex: tx.sum(tx.noise(0.5, 0.07), tx.twill(0.025)) });
  const coatD = mat("#413d50", { tex: tx.noise(0.5, 0.06) });
  const pant = mat("#6d4c37", { tex: tx.sum(tx.noise(0.5, 0.06), tx.twill(0.02)) });
  const boot = mat("#2e2530", { tex: tx.noise(0.4, 0.06) });
  const cap = mat("#33303d", { tex: tx.sum(tx.noise(0.5, 0.06), tx.twill(0.03)) });
  const red = mat("#d4323d", { tex: tx.weave(0.03) });
  const wood = mat("#9b6a3a", { tex: tx.grain(1.2, 0.07) });
  const brist = mat("#2a2630", { n: 6, tex: tx.noise(1.2, 0.2) });
  const soot = mat("#3a3640", { n: 5 });
  const hop = f => [0, 1, 2, 1][Math.floor(f / 3) % 4];
  const bob = f => [0, -hop(f)];
  const swb = f => Math.round(2 * sn(f, 1));

  // 足
  stat(() => legs({ x: 80, hip: 104, g: 146, pant: pant, boot: boot, shaft: 9, len: 16 }));
  // 奥の腕
  stat(() => {
    tube(74, 76, 71, 90, 4.4, 4, coatD);
    tube(71, 90, 72, 102, 4, 3.4, coatD);
    ell(72, 105, 3.2, 3.4, skin);
  }, bob);
  // 胴（すすけた上着）
  stat(() => {
    torso(80, 73, 102, 30, 28, coatM, { g: [0.92, 0.42] });
    poly([[66, 100], [96, 100], [99, 111], [63, 111]], coatM, { dir: [0, 1], g: [0.8, 0.45] });
    poly([[66, 97], [96, 97], [96, 101], [66, 101]], coatD, { dir: [0, 1] });
    rectM(83, 99, 7, 7, mat("#c8962c", { spec: 1, dith: 0.05 }), { rim: 0.2 });
    for (let i = 0; i < 4; i++) ell(90.5, 80 + i * 6, 1.5, 1.5, mat("#b58a30", { spec: 1 }), { rim: 0.1 });
    // 継ぎ当て
    poly([[70, 84], [77, 84], [77, 91], [70, 91]], mat("#6d6788", { tex: tx.twill(0.04) }), { rim: 0.2 });
    for (let i = 0; i < 3; i++) { px(71 + i * 2, 85, coatD.r[2]); px(71 + i * 2, 90, coatD.r[2]); }
    px(84, 90, soot.r[1]); px(85, 91, soot.r[1]); px(86, 90, soot.r[2]); px(75, 97, soot.r[1]); px(88, 96, soot.r[1]);
  }, bob);
  // 頭
  stat(() => {
    head(84, 57, skin, { neck: true, skinBase: "#e9b48f", eyeC: pack(34, 40, 52) });
    // 煤の汚れ
    ell(91, 63, 3, 1.4, soot, { over: 1, rim: 0 }); px(80, 62, soot.r[3]); px(79, 61, soot.r[3]); px(88, 52, soot.r[2]); px(87, 52, soot.r[3]); px(86, 66, soot.r[3]);
    ell(75, 56, 5, 8, mat("#6b4328", { tex: tx.noise(0.6, 0.14) }));
    // ハンチング帽
    ell(82, 46, 12, 8, cap, { rim: 0.2 });
    poly([[70, 48], [96, 46], [96, 51], [70, 53]], cap, { g: [0.7, 0.4] });
    poly([[88, 45], [104, 50], [103, 53], [90, 51]], mat("#26232d", { tex: tx.noise(0.5, 0.05) }), { g: [0.8, 0.45] });
    for (let i = 0; i < 5; i++) line(72 + i * 4, 40 + (i % 2), 78 + i * 3.5, 47, cap.r[2]);
    ell(81, 40, 3, 1.4, cap, { rim: 0, over: 0 });
    ell(82, 39, 1.6, 1.6, cap, { rim: 0.2 });
  }, bob);
  dyn(f => { if (blinkAt(f, 31)) eyeBlink(84, 57 + bob(f)[1], skin); });
  // 赤いスカーフ
  stat(() => {
    ell(80, 73, 10.5, 5, red, { rim: 0.22 });
    poly([[84, 76], [92, 77], [90, 86], [86, 88], [84, 82]], red, { rim: 0.22 });
  }, bob);
  dyn(f => ribbon(72, 74 + bob(f)[1], -1, 14, 6, 4, 3, PH(f), red, { sp: 0.4 }));
  // 丸ブラシ
  dyn(f => {
    const sw = swb(f), oy = bob(f)[1];
    tube(88, 108, 120 + sw, 40, 2.6, 2.1, wood);
    for (let i = 0; i < 3; i++) { const t = 0.2 + i * 0.25; px(88 + (120 + sw - 88) * t + 1, 108 - 68 * t, wood.r[5]); }
    tube(106 + sw * 0.4, 70, 108 + sw * 0.4, 72, 3.4, 3.4, mat("#b58a30", { spec: 1, dith: 0.05 }), { rim: 0.15 });
    const bx = 123 + sw, by = 31;
    ell(bx, by, 12, 12, brist, { rim: 0.2 });
    for (let i = 0; i < 18; i++) {
      const a = i * 0.349 + 0.2, r = 12;
      line(bx + (r - 2) * Math.cos(a), by + (r - 2) * Math.sin(a), bx + (r + 3) * Math.cos(a), by + (r + 3) * Math.sin(a), brist.r[i % 3 + 1]);
    }
    ell(bx - 3, by - 3, 4, 3, brist, { over: 1, rim: 0 });
    rect(bx - 8, by + 10, 12, 2, mat("#b58a30", { spec: 1 }).r[4]);
  });
  // 手前の腕（ブラシの柄を握る）
  dyn(f => {
    const oy = bob(f)[1];
    tube(88, 77 + oy, 97, 90 + oy, 4.8, 4.2, coatM);
    tube(97, 90 + oy, 99, 80 + oy, 4.2, 3.4, coatM);
    ell(100, 78 + oy, 3.8, 3.8, skin);
  });
  // 舞い上がる煤
  post(f => {
    if (f < 40) { const x = 112 + Math.round(2 * sn(f, 1)), y = 70 - f; if (y > 10) { rect(x, y, 2, 2, soot.r[2]); } }
    if (f > 6 && f < 46) { const y = 62 - (f - 6); if (y > 10) rect(96 + Math.round(2 * sn(f, 1, 1)), y, 2, 2, soot.r[1]); }
  });

  bake();
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    T = buf;
    for (const p of parts) {
      if (p.post) continue;
      if (p.s) {
        const o = p.off ? p.off(f) : null, dx = o ? o[0] : 0, dy = o ? o[1] : 0;
        const xs = p.xs, ys = p.ys, cs = p.cs;
        for (let k = 0; k < cs.length; k++) {
          const x = xs[k] + dx, y = ys[k] + dy;
          if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = cs[k];
        }
      } else p.fn(f);
    }
    outline();
    for (const p of parts) if (p.post) p.fn(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chimneysweep_hi;
},
function(){
const lamplighter_hi = (() => {
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  let T = buf;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function mixc(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  const DARK_T = pack(30, 16, 52), LIGHT_T = pack(255, 247, 220);
  function ramp(base, n, lo, hi) {
    const c = hex(base);
    const mid = Math.round((n - 1) * 0.62);
    const out = [];
    for (let k = 0; k < n; k++) {
      if (k < mid) out.push(mixc(c, DARK_T, ((mid - k) / mid) * lo));
      else if (k > mid) out.push(mixc(c, LIGHT_T, ((k - mid) / (n - 1 - mid)) * hi));
      else out.push(c);
    }
    return out;
  }
  // 素材（暗→明の階調、質感関数、ディザ強度）
  function mat(base, o) {
    o = o || {};
    const n = o.n || 7;
    return { r: ramp(base, n, o.lo || 0.8, o.hi || 0.72), n, tex: o.tex || null, dith: o.dith === undefined ? 0.09 : o.dith, spec: o.spec || 0, bias: o.bias || 0, gain: o.gain || 1 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
  function colr(m, v, x, y) {
    let t = (v - 0.5) * m.gain + 0.5 + m.bias;
    if (m.tex) t += m.tex(x, y);
    t += (BAY[((y & 3) << 2) | (x & 3)] - 0.5) * m.dith;
    if (m.spec) {
      const s = clamp(t, 0, 1);
      t = s * s * (3 - 2 * s);
      if (s > 0.74 && s < 0.82) t = 1.1;
    }
    const k = Math.floor(t * m.n);
    return m.r[k < 0 ? 0 : k >= m.n ? m.n - 1 : k];
  }

  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tx = {
    noise: (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a,
    weave: a => (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? a : -a),
    twill: a => (x, y) => ((((x + y) >> 1) & 1) ? a : -a),
    grain: (s, a) => (x, y) => Math.sin(y * s + vn(x * 0.12, y * 0.4) * 6) * a,
    vgrain: (s, a) => (x, y) => Math.sin(x * s + vn(x * 0.4, y * 0.12) * 6) * a,
    fold: (fx, fy, s, a) => (x, y) => Math.sin((x * fx + y * fy) * s + vn(x * 0.07, y * 0.07) * 5) * a,
    speck: (p, a) => (x, y) => (h2(x, y) > p ? -a : 0),
    scale: a => (x, y) => { const r = (y >> 2) & 1; return (((x + (r ? 2 : 0)) & 3) === 0 || (y & 3) === 0) ? -a : 0; },
    sum: (...fs) => (x, y) => { let s = 0; for (const f of fs) s += f(x, y); return s; }
  };

  // 図形
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry), x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const rmin = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= S) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= S) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        if (o.over && !T[y * S + x]) continue;
        const nz = Math.sqrt(1 - q);
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if ((1 - Math.sqrt(q)) * rmin < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + t * dx - px, ey = ay + t * dy - py;
    return Math.sqrt(ex * ex + ey * ey);
  }
  function poly(p, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dir = o.dir || [0.55, 0.83];
    const g = o.g || [0.86, 0.38];
    let a = 999, b = 999, e = -999, f = -999, pm = 999, pM = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
      const pr = q[0] * dir[0] + q[1] * dir[1];
      if (pr < pm) pm = pr; if (pr > pM) pM = pr;
    }
    const n = p.length, rg = pM - pm || 1;
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (o.over && !T[y * S + x]) continue;
        let v = g[0] + (g[1] - g[0]) * ((x * dir[0] + y * dir[1] - pm) / rg);
        if (rim > 0) {
          let d = 99;
          for (let i = 0, j = n - 1; i < n; j = i++) {
            const dd = distSeg(x, y, p[i][0], p[i][1], p[j][0], p[j][1]);
            if (dd < d) d = dd;
          }
          if (d < 0.9) v -= rim;
        }
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function tube(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const rim = o.rim === undefined ? 0.2 : o.rim;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(S - 1, Math.ceil(Math.max(y0, y1) + R)); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(S - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const dd = Math.sqrt(ex * ex + ey * ey);
        if (dd > r) continue;
        if (o.over && !T[y * S + x]) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.2 + 0.62 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
        if (r - dd < 1) v -= rim;
        T[y * S + x] = colr(m, v, x, y);
      }
    }
  }
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function rectM(x, y, w, h, m, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, o); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glow(x, y, r, c) {
    px(x, y, c);
    for (let k = 1; k <= r; k++) { px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c); }
  }
  const rot = (x, y, ox, oy, a) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  const rotP = (pts, ox, oy, a) => pts.map(p => rot(p[0], p[1], ox, oy, a));

  // レイヤー管理（静止パーツは初期化時に一度だけ描く）
  const parts = [];
  function stat(fn, off) { parts.push({ s: 1, fn, off }); }
  function dyn(fn) { parts.push({ s: 0, fn }); }
  function post(fn) { parts.push({ s: 0, post: 1, fn }); }
  function bake() {
    for (const p of parts) {
      if (!p.s) continue;
      T = new Uint32Array(S * S);
      p.fn();
      const xs = [], ys = [], cs = [];
      for (let i = 0; i < S * S; i++) if (T[i]) { xs.push(i % S); ys.push((i / S) | 0); cs.push(T[i]); }
      p.xs = Int16Array.from(xs); p.ys = Int16Array.from(ys); p.cs = Uint32Array.from(cs);
    }
    T = buf;
  }
  const outIdx = new Int32Array(S * S), outCol = new Uint32Array(S * S);
  function outline() {
    let n = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const c = buf[i + S] || buf[i + 1] || buf[i - S] || buf[i - 1];
        if (!c) continue;
        outIdx[n] = i;
        outCol[n++] = pack((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.28 + 5, ((c >> 16) & 255) * 0.34 + 16);
      }
    }
    for (let k = 0; k < n; k++) buf[outIdx[k]] = outCol[k];
  }
  const PH = f => (f * Math.PI * 2) / N;
  const sn = (f, k, p) => Math.sin(PH(f) * (k || 1) + (p || 0));
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  // 人体パーツ
  function ribbon(x0, y0, dir, len, h0, h1, amp, ph, m, o) {
    o = o || {};
    const sp = o.sp || 0.3, seg = o.seg || 4;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(2, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * sp));
      const fo = ((Math.floor((i + 3 * Math.sin(ph)) / seg)) & 1) ? -0.1 : 0.05;
      for (let j = 0; j < h; j++) {
        const v = 0.86 - 0.62 * ((j + 0.5) / h) + fo - (i > len - 3 ? 0.14 : 0) - (j === h - 1 ? 0.2 : 0) + (j === 0 ? -0.1 : 0);
        px(x0 + dir * i, yy + j, colr(m, v, x0 + dir * i, yy + j));
      }
    }
  }
  function bootP(ax, g, m, o) {
    o = o || {};
    const L = o.len || 15, sh = o.shaft === undefined ? 12 : o.shaft;
    poly([[ax - 5.2, g - sh], [ax + 4.8, g - sh], [ax + 5.2, g - 6], [ax + L - 4, g - 5.5], [ax + L, g - 3.5], [ax + L + 0.6, g - 1], [ax + L - 1, g], [ax - 5.6, g], [ax - 5.8, g - 4]], m, o.po);
    rectM(ax - 5.6, g - 2, L + 5, 2, mat(o.sole || "#241a24", { n: 4 }), { rim: 0, flat: 1 });
  }
  function legs(o) {
    const x = o.x === undefined ? 80 : o.x, g = o.g || 146, hip = o.hip || 90;
    const knee = (hip + g - 10) / 2;
    const pb = o.pantB || o.pant;
    const bm = o.bootB || o.boot;
    // 奥の脚
    tube(x - 4, hip, x - 6, knee, 6.2, 5, pb);
    tube(x - 6, knee, x - 9, g - 10, 5, 3.9, pb);
    bootP(x - 9, g, bm, { len: o.len || 14, shaft: o.shaft, sole: o.sole });
    // 手前の脚
    tube(x + 1, hip, x + 3, knee, 6.4, 5.2, o.pant);
    tube(x + 3, knee, x + 6, g - 10, 5.2, 4, o.pant);
    bootP(x + 6, g, o.boot, { len: o.len || 15, shaft: o.shaft, sole: o.sole });
  }
  function torso(cx, y0, y1, wT, wB, m, o) {
    poly([[cx - wT / 2 + 3, y0], [cx + wT / 2 - 3, y0], [cx + wT / 2, y0 + 4], [cx + wB / 2, y1], [cx - wB / 2, y1], [cx - wT / 2, y0 + 4]], m, o);
  }
  // 頭・首・顔（右向き 3/4）。skin は肌、eyeC は瞳の色
  function head(cx, cy, skin, o) {
    o = o || {};
    const sd = mat(o.skinBase || "#e8b48f", { bias: -0.12, n: 7 });
    if (o.neck !== false) tube(cx - 3, cy + 7, cx - 3.5, cy + 17, 4.6, 5.2, sd);
    ell(cx, cy, 8.8, 9.8, skin);
    ell(cx + 4, cy + 4, 5.8, 5.6, skin, { rim: 0 });
    ell(cx + 9.4, cy + 2.4, 2, 2, skin, { rim: 0.12 });
    ell(cx - 3.5, cy + 1.5, 2, 3, sd, { rim: 0.15 });
    const dk = o.line || pack(70, 38, 44);
    if (!o.noeye) {
      const ec = o.eyeC || pack(36, 24, 44);
      rect(cx + 3, cy - 1, 2, 3, ec); px(cx + 3, cy - 1, pack(255, 255, 255));
      rect(cx + 7, cy - 1, 2, 3, ec); px(cx + 7, cy - 1, pack(255, 255, 255));
      px(cx + 4, cy + 2, mixc(ec, pack(255, 255, 255), 0.3)); px(cx + 8, cy + 2, mixc(ec, pack(255, 255, 255), 0.3));
      const bc = o.brow || dk;
      line(cx + 2, cy - 3, cx + 5, cy - 3.5, bc); line(cx + 6.5, cy - 3.5, cx + 9, cy - 3, bc);
    }
    px(cx + 11, cy + 3, mixc(skin.r ? skin.r[3] : pack(200, 130, 100), dk, 0.5));
    line(cx + 6, cy + 7, cx + 8.4, cy + 7, mixc(dk, pack(180, 70, 80), 0.4));
    const bl = mixc(skin.r[4], pack(255, 120, 120), 0.35);
    px(cx + 4, cy + 5, bl); px(cx + 5, cy + 5, bl); px(cx + 3, cy + 5, mixc(bl, skin.r[4], 0.5));
  }
  function eyeBlink(cx, cy, skin) {
    rect(cx + 3, cy - 1, 2, 3, skin.r[4]); rect(cx + 7, cy - 1, 2, 3, skin.r[4]);
    line(cx + 3, cy + 1, cx + 5, cy + 1, pack(70, 38, 44)); line(cx + 7, cy + 1, cx + 9, cy + 1, pack(70, 38, 44));
  }
  function limb(sx, sy, ex, ey, hx, hy, sm, skin, o) {
    o = o || {};
    const r0 = o.r0 || 4.6, r1 = o.r1 || 3.8, r2 = o.r2 || 3.2;
    tube(sx, sy, ex, ey, r0, r1, sm);
    tube(ex, ey, hx, hy, r1, r2, o.fore || sm);
    if (o.cuff) tube(hx - (hx - ex) * 0.12, hy - (hy - ey) * 0.12, hx, hy, r2 + 0.9, r2 + 0.9, o.cuff);
    ell(hx + (hx - ex) * 0.1, hy + (hy - ey) * 0.1, o.hr || 3.4, o.hr || 3.4, o.hand || skin);
  }

  const skin = mat("#e8b290", { tex: tx.noise(0.6, 0.04) });
  const coatM = mat("#5a3a26", { tex: tx.sum(tx.noise(0.5, 0.06), tx.fold(1, 0.15, 0.55, 0.045)) });
  const coatD = mat("#472b1c", { tex: tx.noise(0.5, 0.06) });
  const pant = mat("#34303c", { tex: tx.twill(0.025) });
  const boot = mat("#2b2229", { tex: tx.noise(0.4, 0.06) });
  const hat = mat("#2a2630", { tex: tx.noise(0.4, 0.05), spec: 0 });
  const red = mat("#a9283a", { tex: tx.weave(0.03) });
  const brass = mat("#d9a636", { spec: 1, dith: 0.05 });
  const hairM = mat("#5b3a22", { tex: tx.noise(0.6, 0.12) });
  const bob = f => [0, Math.round(0.9 * sn(f, 1))];
  const py = f => Math.round(2 * sn(f, 1, 0.5));
  const sw = f => Math.round(1.8 * sn(f, 1, 0));

  stat(() => legs({ x: 80, hip: 94, g: 146, pant: pant, boot: boot, shaft: 14, len: 16 }));
  // 奥の腕
  stat(() => {
    tube(72, 63, 68, 80, 4.8, 4.4, coatD);
    tube(68, 80, 68, 95, 4.4, 3.6, coatD);
    ell(68, 98, 3.4, 3.6, mat("#3b2518"));
  }, bob);
  // ロングコートの裾
  dyn(f => {
    const oy = bob(f)[1], s = sw(f);
    poly([[66, 90 + oy], [96, 90 + oy], [102 + s, 126], [92 + s, 128], [81 + s, 126], [70 + s, 128], [60 + s, 126]], coatM, { g: [0.95, 0.45] });
    line(81, 96 + oy, 82 + s, 126, coatD.r[1]);
    line(72, 98 + oy, 68 + s, 126, coatM.r[1]);
    line(91, 98 + oy, 95 + s, 126, coatM.r[1]);
    rect(60 + s, 124, 42, 2, coatD.r[1]);
  });
  // 胴
  stat(() => {
    torso(80, 59, 94, 32, 30, coatM, { g: [0.92, 0.4] });
    poly([[85, 60], [93, 62], [92, 84], [87, 86]], mat("#d9c9a2"), { dir: [0, 1], g: [0.9, 0.6] });
    poly([[88, 60], [96, 63], [93, 72], [86, 66]], coatD);
    poly([[66, 60], [78, 59], [75, 72], [66, 70]], coatD);
    for (let i = 0; i < 4; i++) ell(95.5 - i * 0.4, 70 + i * 5, 1.5, 1.5, brass, { rim: 0.1 });
    poly([[65, 86], [97, 86], [97, 92], [65, 92]], mat("#241a18"), { dir: [0, 1] });
    rectM(84, 85, 8, 8, brass, { rim: 0.2 }); rect(86, 87, 4, 4, coatD.r[1]);
    // 赤いクラバット
    poly([[82, 60], [92, 62], [90, 70], [86, 72], [83, 66]], red, { rim: 0.22 });
  }, bob);
  // 頭・口ひげ・山高帽
  stat(() => {
    head(84, 42, skin, { neck: true, skinBase: "#e8b290", eyeC: pack(50, 36, 30), brow: pack(80, 50, 30) });
    ell(75, 44, 5, 8, hairM);
    poly([[85, 49.5], [94, 49], [95, 51], [88, 52]], hairM, { rim: 0 });
    px(96, 50, hairM.r[3]);
    ell(79, 59, 11, 4.6, coatM, { rim: 0.22 });
    ell(83, 31, 9.5, 8.5, hat, { rim: 0.25 });
    poly([[69, 35], [98, 34], [100, 38], [68, 39]], hat, { g: [0.9, 0.35], rim: 0.25 });
    poly([[71, 33], [96, 33], [96, 36], [71, 36]], red, { dir: [0, 1], g: [0.9, 0.5], rim: 0.1 });
    px(79, 25, pack(180, 176, 200)); px(80, 24, pack(180, 176, 200)); px(78, 26, pack(120, 116, 140));
  }, bob);
  dyn(f => { if (blinkAt(f, 30)) eyeBlink(84, 42 + bob(f)[1], skin); });
  // 点火棒（真鍮）と炎
  dyn(f => {
    const p = py(f), oy = bob(f)[1];
    tube(103, 100 + p, 110, 22 + p, 2, 1.8, brass);
    tube(106, 72 + p, 106.6, 66 + p, 2.7, 2.7, brass, { rim: 0.15 });
    tube(109, 38 + p, 109.5, 33 + p, 2.7, 2.7, brass, { rim: 0.15 });
    ell(110, 20 + p, 3.2, 2.4, mat("#7a5a1c", { spec: 1 }), { rim: 0.2 });
    // 炎
    const fx = 110, fb = 18 + p, h = 12 + (sn(f, 4) > 0.2 ? 1 : 0) + (sn(f, 3, 1) > 0.5 ? 1 : 0);
    const sk = Math.round(1.4 * sn(f, 3, 0.4));
    const o = mat("#e6531c", { n: 5, dith: 0 }), y = mat("#ffb02a", { n: 4, dith: 0 });
    poly([[fx - 5, fb], [fx - 3, fb - h * 0.55], [fx + sk, fb - h], [fx + 3, fb - h * 0.55], [fx + 5, fb], [fx, fb + 2]], o, { dir: [0, -1], g: [0.7, 0.3], rim: 0 });
    poly([[fx - 3.4, fb], [fx - 1.6, fb - h * 0.5], [fx + sk * 0.8, fb - h * 0.8], [fx + 2, fb - h * 0.5], [fx + 3.4, fb]], y, { dir: [0, -1], g: [0.9, 0.5], rim: 0 });
    poly([[fx - 1.6, fb], [fx - 0.8, fb - h * 0.35], [fx + 0.8, fb - h * 0.35], [fx + 1.6, fb]], mat("#fff7c8", { n: 3, dith: 0 }), { rim: 0 });
  });
  // 手前の腕
  dyn(f => {
    const oy = bob(f)[1], p = py(f);
    tube(90, 63 + oy, 98, 78 + oy, 5.4, 4.8, coatM);
    tube(98, 78 + oy, 104, 86 + oy, 4.8, 4, coatM);
    tube(102, 83 + oy, 106, 87 + oy, 4.6, 4.4, mat("#241a18"));
    ell(106, 87 + oy, 3.8, 3.8, skin);
    ell(105, 85 + oy, 3.4, 2.4, mat("#2d2326"), { rim: 0.1 });
  });
  post(f => { const p = py(f); if (f % 6 < 3) px(106 + Math.round(2 * sn(f, 2)), 6 + p, pack(255, 214, 120)); });

  bake();
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    T = buf;
    for (const p of parts) {
      if (p.post) continue;
      if (p.s) {
        const o = p.off ? p.off(f) : null, dx = o ? o[0] : 0, dy = o ? o[1] : 0;
        const xs = p.xs, ys = p.ys, cs = p.cs;
        for (let k = 0; k < cs.length; k++) {
          const x = xs[k] + dx, y = ys[k] + dy;
          if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = cs[k];
        }
      } else p.fn(f);
    }
    outline();
    for (const p of parts) if (p.post) p.fn(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lamplighter_hi;
}
]);
