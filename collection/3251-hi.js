window.pixelBatch("3251-hi",[
function(){
const butler_hi = (() => {
  // 洋館の執事　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#2b2f45","b":"#434a66","c":"#64708f","d":"#8794b3","e":"#15131f","f":"#2a2634","g":"#463f54","h":"#6a6279","i":"#9a9db0","j":"#c6cad8","k":"#eef1fa","l":"#ffffff","m":"#9aa3c2","n":"#cfd7ee","o":"#eef2ff","p":"#b01f36","q":"#e24a5a"});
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
    const bow = Math.max(0, Math.sin(ph - 0.3));
    const bd = Math.round(2.2 * bow), bw = Math.round(1.2 * bow);
    const shine = Math.max(0, Math.sin(ph * 2 - 1.2));
    // 足元
    tube(31, 43, 30, 59, 3, 2.6, "efgh", "K");
    tube(38, 43, 39, 59, 3, 2.6, "efgh", "K");
    shoe(29, 61, 4.2, 2.2, "efgh");
    shoe(41, 61, 4.6, 2.2, "efgh");
    rect(26, 62, 1, 1, "K");
    xf(0, 0, 0, 0, bd ? 1 : 0);
    // 燕尾（後ろ裾）
    cloth([[28, 40], [22, 52], [24, 54], [33, 50], [36, 43]], "efgh", "K");
    // 奥の腕（背中へ回す）
    tube(29, 28, 27, 36, 2.6, 2.4, "efgh", "K");
    hand(27, 40, 1.8);
    xf(0, 0, 0, bw, bd);
    // 胴
    cloth([[27, 25], [41, 25], [42, 38], [43, 47], [36, 49], [27, 44]], "efgh", "K");
    // シャツと白いチョッキ
    cloth([[33, 25], [41, 25], [41, 35], [36, 41]], "mno", "K");
    poly([[34, 26], [40, 26], [40, 33], [36, 38]], "o");
    dot(38, 31, "m"); dot(38, 35, "m");
    // 襟と蝶ネクタイ
    cloth([[32, 25], [34, 24], [37, 28], [34, 31]], "efgh", "K");
    rect(36, 25, 2, 2, "p"); rect(33, 25, 2, 3, "q"); rect(38, 25, 2, 3, "p"); dot(36, 25, "q");
    // 手前の腕（トレイを捧げる）
    tube(40, 28, 44, 35, 3, 2.7, "efgh", "K");
    tube(44, 35, 48, 35, 2.5, 2.3, "efgh", "K");
    oell(50, 35, 2.4, 2.1, "mno", "K");
    // 銀トレイと蓋
    oell(52, 33.5, 9.5, 1.6, "ijkl", "K");
    oell(52, 28, 6.5, 5.4, "ijkl", "K");
    rect(48, 24, 2, 2, "l"); rect(47, 26, 1, 3, "l");
    oell(52, 21.5, 1.7, 1.7, "ijkl", "K");
    if (shine > 0.35) {
      sparkle(47, 25, shine > 0.8 ? 3 : 2, "l", "l");
      sparkle(60, 33, 1, "l", "l");
    }
    // 頭（一礼）
    const hx = 34 + bw, hy = 14 + bd;
    head(hx, hy, { hair: "abcd", blink, mouth: "flat" });
    cloth([[hx - 9, hy - 1], [hx - 5, hy - 9], [hx + 3, hy - 10], [hx + 10, hy - 4], [hx + 8, hy - 2], [hx + 4, hy - 4], [hx - 1, hy - 3], [hx - 5, hy + 3]], "abcd", "K");
    rect(hx + 3, hy + 6, 3, 1, "d"); // 口ひげ
    rect(hx, hy - 2, 3, 1, "b"); rect(hx + 5, hy - 2, 3, 1, "b"); // 眉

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
return butler_hi;
},
function(){
const housemaid_hi = (() => {
  // 洋館のメイド　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#1c1a28","b":"#2e2b40","c":"#464260","d":"#625d82","e":"#a9afcc","f":"#cfd5ea","g":"#eef1fb","h":"#ffffff","i":"#4a2a22","j":"#6b3d2e","k":"#8f5a3d","l":"#b57a52","m":"#c8456f","n":"#ee6f98","o":"#ff9fbd","p":"#ffd2e1","q":"#8a5a2c","r":"#c58b45"});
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
    const sw = Math.sin(ph * 2);
    const ang = 0.4 * sw;
    legs("fgh", "abcd");
    xf(0, 0, 0, 0, bob);
    // 奥の腕
    arm(29, 28, 27, 35, 28, 41, "abcd");
    // 胴・スカート
    cloth([[27, 25], [41, 25], [42, 38], [27, 38]], "abcd", "K");
    cloth([[28, 36], [41, 36], [46, 59], [22, 59]], "abcd", "K");
    for (let x = 22; x <= 46; x++) dot(x, 59, x % 2 ? "e" : "g");
    for (let x = 23; x <= 45; x++) dot(x, 58, x % 2 ? "h" : "f");
    // 白い襟・エプロン
    cloth([[32, 25], [41, 25], [41, 36], [32, 36]], "efgh", "K");
    cloth([[31, 36], [42, 36], [43, 56], [30, 56]], "efgh", "K");
    for (let x = 29; x <= 44; x++) dot(x, 56, x % 2 ? "h" : "f");
    rect(37, 41, 1, 12, "f"); 
    cloth([[24, 36], [30, 35], [30, 41], [25, 44]], "efgh", "K");
    rect(33, 27, 6, 1, "f"); dot(36, 30, "e"); dot(36, 33, "e");
    rect(31, 24, 4, 2, "h"); rect(34, 24, 5, 2, "g");
    // 手前の腕とはたき
    arm(39, 28, 45, 31, 49, 26, "abcd");
    xf(ang, 49, 26, 0, bob);
    tube(49, 26, 52, 15, 1.1, 1, "qr", "K");
    ell(53, 11, 3.6, 5, "mnop", "K");
    for (let k = -2; k <= 2; k++) tube(53, 11, 53 + k * 2, 6 - Math.abs(k) * 0.6, 0.9, 0.5, "op");
    xf(0, 0, 0, 0, bob);
    hand(49, 26, 1.9);
    // 頭
    const hx = 34, hy = 14 + 0;
    oell(hx - 9, hy - 5, 3.6, 3.6, "ijkl", "K");
    oell(hx - 9, hy + 4, 3.2, 6, "ijkl", "K");
    head(hx, hy, { hair: "ijkl", blink, mouth: "smile" });
    cloth([[hx - 9, hy - 1], [hx - 5, hy - 9], [hx + 3, hy - 10], [hx + 10, hy - 4], [hx + 8, hy - 1], [hx + 4, hy - 3], [hx - 1, hy - 2], [hx - 5, hy + 3]], "ijkl", "K");
    cloth([[hx - 8, hy - 5], [hx - 2, hy - 10], [hx + 5, hy - 9], [hx + 9, hy - 6], [hx + 8, hy - 4], [hx + 3, hy - 7], [hx - 2, hy - 7], [hx - 7, hy - 3]], "efgh", "K");
    dot(hx - 6, hy - 3, "e"); dot(hx - 3, hy - 7, "e"); dot(hx + 2, hy - 8, "e"); dot(hx + 6, hy - 6, "e");
    rect(hx, hy - 2, 3, 1, "j"); rect(hx + 5, hy - 2, 3, 1, "j");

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
return housemaid_hi;
},
function(){
const lifeguard_hi = (() => {
  // 海のライフセーバー　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"e":"#8a1626","f":"#c02636","g":"#e84850","h":"#ff7a78","i":"#c78a10","j":"#eaac1c","k":"#ffd23c","l":"#fff080","u":"#9a5a3a","v":"#c47a4c","w":"#e0975f","x":"#f2b27a","y":"#c9892c","z":"#e8ac3c","A":"#ffd060","B":"#fff0a0","m":"#9aa3b8","n":"#c8d0e0","o":"#f0f4ff"});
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
    const TAN = "uvwx";
    const w = Math.sin(ph * 2);
    const flap = Math.round(w * 1.2);
    legs(TAN, "efgh");
    // 水着の短パン
    cloth([[28, 40], [42, 40], [43, 51], [37, 52], [35, 47], [33, 52], [27, 51]], "ijkl", "K");
    xf(0, 0, 0, 0, bob);
    // 救助浮き具（背中側）
    for (let a = 0; a < 24; a++) {
      const t = a / 24 * Math.PI * 2;
      ell(22 + 6.5 * Math.cos(t), 38 + 8 * Math.sin(t), 2.4, 2.4, (a >> 1) & 1 ? "o" : "fg", "K");
    }
    // 奥の腕（腰に手）
    arm(29, 28, 25, 34, 29, 40, TAN, { ol: "1", hol: "1" });
    // 胴（タンクトップ）
    cloth([[28, 25], [41, 25], [42, 41], [27, 41]], "efgh", "K");
    cloth([[32, 25], [37, 25], [36, 30], [33, 30]], TAN, "1");
    rect(28, 30, 14, 1, "f");
    rect(28, 36, 14, 1, "f");
    // 笛
    seg(35, 28, 37, 33, 0.5, 0.5, "n");
    oell(37, 34, 1.7, 1.4, "mno", "K");
    // 手前の腕（額に手を当てて見渡す）
    tube(39, 28, 48, 24, 2.7, 2.5, TAN, "1");
    tube(48, 24, 43, 11 + flap, 2.5, 2.2, TAN, "1");
    oell(42, 9 + flap, 2.4, 2, "234", "1");
    // 頭
    const hx = 34, hy = 15;
    for (let k = 0; k < 4; k++) {
      const wob = Math.round(Math.sin(ph + k) * 1.2);
      tube(hx - 5 + k * 1, hy - 4, hx - 12 - k * 1.5 + wob, hy - 1 + k * 3, 2.6, 1, "yzAB", "K");
    }
    head(hx, hy, { hair: "yzA", skin: "vwwxx", blink, mouth: "open" });
    cloth([[hx - 9, hy - 1], [hx - 6, hy - 9], [hx + 1, hy - 11], [hx + 10, hy - 6], [hx + 9, hy - 3], [hx + 4, hy - 4], [hx - 1, hy - 5], [hx - 5, hy + 3]], "yzAB", "K");
    rect(hx - 1, hy - 1, 3, 1, "y"); rect(hx + 5, hy - 1, 3, 1, "y");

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
return lifeguard_hi;
},
function(){
const parkranger_hi = (() => {
  // 森林保護官　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#4a2e18","b":"#6e4626","c":"#936038","d":"#b58250","e":"#8a7a45","f":"#ad9b58","g":"#cdbb74","h":"#e8d894","i":"#3c4a2c","j":"#566a3c","k":"#718850","l":"#8fa86a","m":"#1c1c24","n":"#3a3a48","o":"#5c5c70","p":"#9a9ab4","q":"#ffd23c","r":"#d89a14","s":"#5a3a22","t":"#7a5232"});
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
    const lift = 0.5 - 0.5 * Math.cos(ph);
    const e = lift * lift * (3 - 2 * lift);
    const L = (a, b) => a + (b - a) * e;
    legs("ijkl", "abcd");
    xf(0, 0, 0, 0, bob);
    arm(29, 28, 28, 36, 29, 42, "efgh");
    cloth([[27, 25], [41, 25], [42, 43], [27, 43]], "efgh", "K");
    rect(27, 40, 15, 2, "b"); rect(33, 40, 3, 2, "q");
    rect(33, 25, 1, 8, "e");
    poly([[31, 25], [34, 25], [36, 28], [33, 29]], "h");
    oell(30, 32, 1.4, 1.6, "qr", "K");
    // 頭
    const hx = 34, hy = 16;
    head(hx, hy, { hair: "stt", blink: blink && e < 0.1, mouth: "flat" });
    cloth([[hx - 9, hy - 2], [hx - 5, hy - 7], [hx + 8, hy - 7], [hx + 10, hy - 3], [hx + 5, hy - 4], [hx - 4, hy - 3]], "stt", "K");
    oell(hx + 1, hy - 6.5, 14, 3.4, "abcd", "K");
    oell(hx, hy - 10, 7.6, 4.6, "abcd", "K");
    rect(hx - 7, hy - 8, 15, 2, "q");
    rect(hx - 7, hy - 7, 15, 1, "r");
    // 首の紐と双眼鏡
    seg(32, 25, L(36, 41), L(33, 18), 0.5, 0.5, "m");
    const bx = Math.round(L(37, 42)), by = Math.round(L(34, 18));
    arm(39, 28, Math.round(L(43, 47)), Math.round(L(35, 25)), bx + 2, by + 1, "efgh");
    tube(bx - 1, by - 1, bx + 6, by - 1, 2.4, 2.4, "mnop", "K");
    tube(bx - 1, by + 3, bx + 6, by + 3, 2.4, 2.4, "mnop", "K");
    rect(bx + 6, by - 3, 2, 3, "p"); rect(bx + 6, by + 1, 2, 3, "p");
    hand(bx + 2, by + 1, 1.9);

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
return parkranger_hi;
},
function(){
const zookeeper_hi = (() => {
  // 動物園の飼育員　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#1f5a30","b":"#2f8044","c":"#48a85a","d":"#78d080","e":"#b8a07a","f":"#d8c298","g":"#f0e0b8","h":"#fff4d8","i":"#141c40","j":"#243068","k":"#3a4c96","l":"#5c70c0","m":"#2a4a8a","n":"#3a68b4","o":"#5a8ee0","p":"#9cc4ff","q":"#d86a1c","r":"#ff9a38","s":"#ffd078","t":"#c8d4e4","u":"#2a2028","v":"#463840"});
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
    const w = Math.sin(ph * 2);
    const bump = Math.round(Math.max(0, w) * 2);
    legs("efgh", "ijkl");
    xf(0, 0, 0, 0, bob);
    arm(29, 28, 27, 36, 29, 42, "efgh");
    cloth([[27, 25], [41, 25], [42, 43], [27, 43]], "efgh", "K");
    rect(27, 41, 15, 2, "e"); dot(34, 41, "s");
    poly([[31, 25], [34, 25], [37, 28], [33, 30]], "h");
    rect(34, 30, 1, 10, "e");
    rect(36, 32, 4, 3, "e"); rect(36, 32, 4, 1, "g");  // 胸ポケット
    // 手前の腕（バケツを提げる）
    arm(39, 28, 44, 36, 46, 41 - bump, "efgh");
    // バケツ
    const by = 43 - bump;
    // 魚の頭としっぽ
    ell(49, by - 4, 3.2, 2.2, "qrs", "K");
    dot(51, by - 5, "W"); dot(52, by - 5, "K");
    poly([[44, by - 4], [40, by - 9 - (bump ? 1 : 0)], [42, by - 3]], "r");
    cloth([[44, by - 3], [39, by - 8 - (bump ? 1 : 0)], [41, by - 3]], "qrs", "K");
    cloth([[42, by - 1], [57, by - 1], [55, by + 12], [44, by + 12]], "mnop", "K");
    oell(49.5, by - 1, 7.7, 1.8, "mnop", "K");
    rect(44, by + 3, 12, 1, "m"); rect(44, by + 7, 11, 1, "m");
    // 取っ手
    tube(43, by - 1, 49, by - 7, 0.6, 0.6, "t", "K");
    hand(46, 41 - bump, 1.9);
    // 頭
    const hx = 34, hy = 15;
    head(hx, hy, { hair: "uv", blink, mouth: "open" });
    cloth([[hx - 9, hy - 1], [hx - 5, hy - 8], [hx + 6, hy - 8], [hx + 9, hy - 3], [hx + 4, hy - 3], [hx - 1, hy - 2], [hx - 5, hy + 3]], "uv", "K");
    // キャップ
    cloth([[hx - 9, hy - 3], [hx - 7, hy - 11], [hx, hy - 14], [hx + 7, hy - 11], [hx + 9, hy - 5], [hx - 4, hy - 4]], "abcd", "K");
    cloth([[hx + 3, hy - 5], [hx + 14, hy - 4], [hx + 14, hy - 2], [hx + 4, hy - 3]], "abc", "K");
    oell(hx + 1, hy - 8, 2, 2, "W", "K");
    rect(hx - 1, hy - 1, 3, 1, "u"); rect(hx + 5, hy - 1, 3, 1, "u");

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
return zookeeper_hi;
},
function(){
const watchmaker_hi = (() => {
  // 時計職人　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#4a2a14","b":"#6e4020","c":"#945a2c","d":"#b87a42","e":"#b0b4c8","f":"#d0d4e4","g":"#eceffa","h":"#ffffff","i":"#6a6a7a","j":"#9494a6","k":"#bcbccc","l":"#e6e6f2","m":"#7a5410","n":"#b88a1c","o":"#f0c43c","p":"#fff09a","q":"#3a3a58","r":"#52527a","s":"#6e6e9a","t":"#8a8ab8","u":"#80d8f0","v":"#c8f4ff","y":"#2a1c14"});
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
    const jig = Math.round(Math.sin(ph * 4));
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    legs("qrst", "abcd");
    xf(0, 0, 0, 0, bob);
    arm(29, 28, 30, 36, 38, 38, "efgh");
    cloth([[27, 25], [41, 25], [42, 44], [27, 44]], "efgh", "K");
    // 革エプロン
    cloth([[30, 28], [40, 28], [42, 56], [28, 56]], "abcd", "K");
    rect(31, 38, 9, 7, "b"); rect(31, 38, 9, 1, "d"); // 大きなポケット
    rect(32, 31, 1, 1, "o"); rect(38, 31, 1, 1, "o");
    seg(31, 26, 33, 29, 0.5, 0.5, "a"); seg(40, 26, 38, 29, 0.5, 0.5, "a");
    // 懐中時計の鎖
    for (let k = 0; k < 4; k++) dot(41 - k, 35 + (k & 1), "o");
    // 手前の腕（ピンセットと懐中時計）
    arm(39, 28, 44, 34, 47, 34, "efgh");
    rect(48, 33 + jig, 9, 1, "j"); rect(48, 34 + jig, 8, 1, "i");
    rect(56, 33 + jig, 1, 2, "l");
    // 小さな懐中時計
    oell(53, 38 - 1, 4, 4, "mnop", "K");
    oell(53, 37, 2.6, 2.6, "gh", "m");
    dot(53, 35, "K"); dot(53, 36, "K"); dot(54, 37, "K");
    if (glow > 0.8) sparkle(56, 34, 2, "p", "h");
    // 頭
    const hx = 34, hy = 15;
    oell(hx - 8, hy + 2, 3, 4, "ijkl", "K");
    head(hx, hy, { hair: null, blink, mouth: "smile" });
    cloth([[hx - 9, hy], [hx - 7, hy - 8], [hx - 2, hy - 9], [hx - 3, hy - 3], [hx - 5, hy + 4]], "ijkl", "K");
    cloth([[hx - 3, hy - 9], [hx + 4, hy - 10], [hx + 9, hy - 5], [hx + 6, hy - 4], [hx - 1, hy - 5]], "jkl", "K");
    rect(hx + 3, hy + 6, 4, 1, "k"); // 口ひげ
    rect(hx, hy - 2, 3, 1, "i"); rect(hx + 5, hy - 2, 3, 1, "i");
    // 片目ルーペ
    oell(hx + 6.5, hy + 2.5, 4.2, 4.2, "mnop", "K");
    oell(hx + 6.5, hy + 2.5, 2.6, 2.6, "uv", "m");
    dot(hx + 5, hy + 1, "h");
    tube(hx + 3, hy + 6, hx + 2, hy + 12, 0.5, 0.5, "n");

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
return watchmaker_hi;
},
function(){
const tailor_hi = (() => {
  // 洋服の仕立て屋　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#3a2c5c","b":"#54427e","c":"#7260a2","d":"#9484c4","e":"#b8b4c8","f":"#d8d4e6","g":"#eeecf8","h":"#ffffff","i":"#2a2a34","j":"#42424e","k":"#5c5c6c","l":"#7a7a8c","m":"#d8a812","n":"#ffd42c","o":"#ffe872","p":"#fff6b8","q":"#9a1c2c","r":"#d02c3c","s":"#ff6070","t":"#8a90a8","u":"#c0c8dc","v":"#f4f8ff","w":"#6a3a24","x":"#8c5232","y":"#b07446"});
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
    const o = Math.round(2.6 * Math.max(0, Math.sin(ph * 3)));
    const sway = Math.round(Math.sin(ph * 3 - 0.6) * 1.2);
    legs("ijkl", "wxyx");
    xf(0, 0, 0, 0, bob);
    arm(29, 28, 28, 36, 30, 41, "efgh");
    cloth([[27, 25], [41, 25], [42, 44], [27, 44]], "efgh", "K");
    // チョッキ
    cloth([[27, 28], [34, 28], [34, 44], [27, 44]], "abcd", "K");
    cloth([[36, 28], [42, 28], [42, 44], [36, 44]], "abcd", "K");
    for (let k = 0; k < 3; k++) dot(38, 33 + k * 4, "n");
    poly([[33, 25], [36, 25], [36, 30], [34, 30]], "h");
    // 首に掛けた黄色いメジャー
    tube(30, 25, 35, 31, 1.5, 1.5, "mnop", "K");
    tube(40, 25, 36, 31, 1.5, 1.5, "mnop", "K");
    for (let k = 0; k < 4; k++) { dot(31 + k, 26 + k, "m"); dot(39 - k, 26 + k, "m"); }
    tube(35, 31, 35 + sway, 44, 1.6, 1.6, "mnop", "K");
    for (let k = 0; k < 6; k++) dot(35 + Math.round(sway * (k * 2 + 1) / 13), 33 + k * 2, "m");
    // 手前の腕：はさみ
    arm(39, 28, 44, 35, 47, 37, "efgh");
    // 手首の針山
    oell(43, 36, 2.8, 2.4, "qrs", "K");
    dot(42, 35, "u"); dot(44, 34, "v"); dot(44, 37, "u");
    // 裁ちばさみ（開閉）
    const ax = 50, ay = 36;
    tube(ax, ay, ax + 8, ay - 3 - o, 0.9, 0.5, "tuv", "K");
    tube(ax, ay, ax + 8, ay + 3 - Math.round(o / 2), 0.9, 0.5, "tuv", "K");
    oell(ax - 1, ay - 2, 1.5, 1.4, "tu", "K");
    oell(ax - 1, ay + 2, 1.5, 1.4, "tu", "K");
    hand(47, 37, 1.9);
    // 頭
    const hx = 34, hy = 15;
    head(hx, hy, { hair: "wxy", blink, mouth: "smile" });
    cloth([[hx - 9, hy - 1], [hx - 5, hy - 9], [hx + 4, hy - 10], [hx + 10, hy - 4], [hx + 7, hy - 3], [hx + 4, hy - 5], [hx - 2, hy - 3], [hx - 5, hy + 3]], "wxy", "K");
    rect(hx, hy - 2, 3, 1, "w"); rect(hx + 5, hy - 2, 3, 1, "w");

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
return tailor_hi;
},
function(){
const jeweler_hi = (() => {
  // 宝石職人　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#101a3c","b":"#1c2c66","c":"#2c428c","d":"#4a64b4","e":"#b8b4c8","f":"#d8d4e6","g":"#eeecf8","h":"#2a2a3c","i":"#44445c","j":"#64647e","m":"#6a1220","n":"#a81c30","o":"#d83a4c","p":"#ff7482","q":"#1c5ad8","r":"#3c8cff","s":"#82c4ff","t":"#d8f0ff","u":"#8a5a1c","v":"#c88a2c","y":"#ffd060","w":"#3a2418","x":"#5c3c28","z":"#80583a","A":"#c0c8d8","B":"#e8f0ff"});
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
    const near = 0.5 - 0.5 * Math.cos(ph * 2);
    const lx = Math.round(48 - 4 * near), ly = Math.round(30 - 2 * near);
    legs("hij", "wxz");
    xf(0, 0, 0, 0, bob);
    arm(29, 28, 28, 36, 30, 41, "efg");
    cloth([[27, 25], [41, 25], [42, 44], [27, 44]], "efg", "K");
    cloth([[29, 29], [40, 29], [42, 57], [28, 57]], "abcd", "K");
    rect(33, 25, 4, 3, "g"); 
    seg(30, 27, 32, 30, 0.6, 0.6, "a"); seg(39, 27, 37, 30, 0.6, 0.6, "a");
    rect(31, 39, 9, 6, "b"); rect(31, 39, 9, 1, "d");
    dot(35, 35, "y");
    // 左手の小皿と宝石（手前）
    arm(39, 28, 43, 35, 47, 37, "efg");
    oell(49, 37, 6, 1.8, "mnop", "K");
    // 宝石
    poly([[46, 35], [49, 31], [53, 35], [49, 38]], (px, py) => (px + py) % 4 < 2 ? "r" : "q", null);
    poly([[47, 35], [49, 32], [51, 35]], "s");
    dot(48, 34, "t");
    // 右手のルーペ
    arm(39, 27, 45, 25, lx, ly, "efg");
    oell(lx + 1, ly - 3, 4, 4, "uvy", "K");
    oell(lx + 1, ly - 3, 2.6, 2.6, "st", "u");
    dot(lx, ly - 4, "W");
    hand(lx, ly + 1, 1.7);
    if (near > 0.6) sparkle(50, 32, near > 0.95 ? 3 : 2, "t", "W");
    // 頭
    const hx = 34, hy = 15;
    head(hx, hy, { hair: "wxz", blink, mouth: "smile" });
    cloth([[hx - 9, hy - 1], [hx - 5, hy - 9], [hx + 4, hy - 10], [hx + 10, hy - 4], [hx + 7, hy - 3], [hx + 4, hy - 5], [hx - 2, hy - 3], [hx - 5, hy + 3]], "wxz", "K");
    // 丸眼鏡
    oell(hx + 1, hy + 2.5, 3.4, 3.4, "AB", "K");
    oell(hx + 6, hy + 2.5, 3.4, 3.4, "AB", "K");
    rect(hx - 1, hy + 1, 4, 4, "6"); 
    rect(hx + 4, hy + 1, 4, 4, "6");
    eyes(hx - 0, hy + 1, blink);
    dot(hx + 3, hy + 2, "K"); dot(hx + 4, hy + 2, "K");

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
return jeweler_hi;
},
function(){
const sculptor_hi = (() => {
  // 彫刻家　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#3c3e4c","b":"#5c5e72","c":"#8486a0","d":"#acaec8","e":"#2a2a34","f":"#44444e","g":"#62626e","h":"#1c60a8","i":"#3a8ad8","j":"#8cc4f8","k":"#e8f4ff","m":"#6a3c1c","n":"#9a5e2c","o":"#c88a48","p":"#e8b878","q":"#7a8098","r":"#aab0c8","s":"#e4eaf8","t":"#e8d8c0","u":"#c8b8a0","v":"#fffaf0","w":"#1c1620","x":"#34283a","y":"#503e56","z":"#b0a898"});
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
    const r = Math.pow(0.5 + 0.5 * Math.sin(ph * 2 - 1.2), 3);
    const ang = 0.75 - 1.5 * r;
    legs("efg", "xyyg");
    xf(0, 0, 0, 0, bob);
    arm(29, 28, 28, 36, 30, 42, "tuv");
    cloth([[27, 25], [41, 25], [42, 44], [27, 44]], "tuv", "K");
    cloth([[28, 28], [40, 28], [43, 57], [26, 57]], "abcd", "K");
    rect(31, 41, 8, 5, "b"); rect(31, 41, 8, 1, "d");
    for (const q of [[30, 33], [36, 36], [33, 49], [38, 51], [29, 53], [41, 31], [35, 46]]) dot(q[0], q[1], "v");
    seg(30, 26, 32, 29, 0.6, 0.6, "a"); seg(39, 26, 37, 29, 0.6, 0.6, "a");
    // 奥の手でノミを持つ
    arm(37, 29, 42, 36, 47, 36, "tuv");
    tube(47, 35, 57, 38, 1.2, 0.6, "qrs", "K");
    oell(48, 35, 2, 2, "rs", "K");
    hand(46, 36, 1.9);
    // 手前の手で木槌
    arm(39, 28, 43, 28, 45, 25, "tuv");
    xf(ang, 45, 25, 0, bob);
    tube(45, 25, 52, 25, 1.2, 1.2, "mno", "K");
    oell(53, 25, 2.6, 4.6, "mnop", "K");
    xf(0, 0, 0, 0, bob);
    hand(45, 25, 1.9);
    if (r < 0.08) { sparkle(53, 33, 2, "v", "t"); glint(58, 35, "t"); glint(50, 32, "z"); }
    // 頭
    const hx = 34, hy = 15;
    head(hx, hy, { hair: "wxy", blink, mouth: "smile" });
    cloth([[hx - 9, hy - 1], [hx - 5, hy - 9], [hx + 4, hy - 10], [hx + 10, hy - 4], [hx + 8, hy - 3], [hx + 4, hy - 4], [hx - 2, hy - 3], [hx - 5, hy + 3]], "wxy", "K");
    // ねじり鉢巻
    cloth([[hx - 9, hy - 3], [hx + 9, hy - 7], [hx + 10, hy - 4], [hx - 9, hy]], "hijk", "K");
    for (let k = -8; k < 10; k += 4) dot(hx + k, hy - 3 - Math.round(k * 0.2), "k");
    cloth([[hx - 9, hy - 2], [hx - 14, hy + 1], [hx - 12, hy + 4], [hx - 8, hy + 1]], "hij", "K");
    rect(hx, hy - 2, 3, 1, "w"); rect(hx + 5, hy - 2, 3, 1, "w");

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
return sculptor_hi;
},
function(){
const geologist_hi = (() => {
  // 地質学者　12fps・48コマ
  const PAL = Object.assign({
    K: "#251728", W: "#ffffff",
    "1": "#8a4a34", "2": "#c07650", "3": "#eba274", "4": "#ffc9a0", "5": "#ffe3c8",
    "6": "#33202e", "7": "#ff8f86", "8": "#a8363f", "0": "#4a86d8"
  }, {"a":"#7a6030","b":"#a48444","c":"#cca862","d":"#ecd08a","e":"#4a5a2c","f":"#687c3c","g":"#8aa052","h":"#aac070","i":"#5a3c24","j":"#7e5634","k":"#a47848","l":"#caa070","m":"#4a2a7a","n":"#7a4cb8","o":"#a878e8","p":"#e0c4ff","q":"#6a7088","r":"#a4abc4","s":"#e6ecfa","t":"#3a2418","u":"#5a3a28","v":"#7a5238","y":"#8a5a2c"});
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
    const tilt = Math.sin(ph) * 2;
    const tw = (0.5 + 0.5 * Math.sin(ph * 2));
    legs("ijkl", "abcd");
    xf(0, 0, 0, 0, bob);
    // 奥の手の地質ハンマー
    arm(29, 28, 26, 36, 26, 42, "bcd");
    tube(26, 42, 22, 52, 1, 1, "yyc", "K");
    cloth([[16, 49], [27, 49], [27, 54], [16, 54]], "qrs", "K");
    rect(16, 50, 11, 1, "s");
    cloth([[16, 49], [11, 51], [16, 54]], "qrs", "K");
    hand(26, 42, 1.9);
    cloth([[27, 25], [41, 25], [42, 43], [27, 43]], "bcd", "K");
    // ベスト
    cloth([[27, 27], [34, 27], [34, 43], [27, 43]], "efgh", "K");
    cloth([[36, 27], [42, 27], [42, 43], [36, 43]], "efgh", "K");
    rect(28, 34, 5, 4, "f"); rect(28, 34, 5, 1, "h"); rect(37, 34, 4, 4, "f"); rect(37, 34, 4, 1, "h");
    rect(27, 41, 15, 2, "j"); rect(33, 41, 3, 2, "d");
    // 手前の腕（水晶標本を光にかざす）
    arm(39, 28, 46, 29, 48 + Math.round(tilt * 0.5), 23, "bcd");
    const cx = 48 + Math.round(tilt * 0.5), cy = 21;
    cloth([[cx - 3, cy + 2], [cx - 4, cy - 5], [cx - 2, cy - 9], [cx, cy - 5], [cx + 1, cy + 2]], "mnop", "K");
    cloth([[cx, cy + 2], [cx + 1, cy - 8], [cx + 3, cy - 12], [cx + 5, cy - 7], [cx + 5, cy + 2]], "mnop", "K");
    cloth([[cx + 4, cy + 2], [cx + 6, cy - 3], [cx + 9, cy - 1], [cx + 9, cy + 2]], "mnop", "K");
    rect(cx - 2, cy + 1, 11, 3, "i");
    hand(cx + 1, cy + 4, 1.9);
    if (tw > 0.55) sparkle(cx + 3, cy - 8, tw > 0.9 ? 3 : 2, "p", "W");
    // 頭
    const hx = 34, hy = 16;
    head(hx, hy, { hair: "tuv", blink, mouth: "smile" });
    cloth([[hx - 9, hy - 2], [hx - 5, hy - 7], [hx + 8, hy - 7], [hx + 10, hy - 3], [hx + 5, hy - 4], [hx - 4, hy - 3]], "tuv", "K");
    oell(hx + 1, hy - 6.5, 13, 3.2, "abcd", "K");
    oell(hx, hy - 9.5, 7.6, 4.6, "abcd", "K");
    rect(hx - 7, hy - 8, 15, 2, "i"); rect(hx - 7, hy - 8, 15, 1, "j");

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
return geologist_hi;
}
]);
