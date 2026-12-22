window.pixelBatch("3021-hi",[
function(){
const otoshidama_pouch_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const NP = S * S;
  const baseBuf = new Uint32Array(NP), baseTag = new Uint8Array(NP);
  const frontBuf = new Uint32Array(NP);
  const curBuf = new Uint32Array(NP), curTag = new Uint8Array(NP);
  let buf = baseBuf, tg = baseTag;
  let K = 2.3, OX0 = 3.8, OY0 = 3.8;
  let TAG = 0, GRAIN = 0, TEX = null;
  const post = [];
  const PAL = {}, PRGB = {};
  const RAMPS = {};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(o) {
    for (const k in o) {
      PAL[k] = hex(o[k]);
      const n = parseInt(o[k].slice(1), 16);
      PRGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  function rgb32(r, g, b) {
    return (0xff000000 | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.55 + vn(x * 2.1 + 5, y * 2.1 - 3) * 0.3 + vn(x * 4.3 - 7, y * 4.3 + 2) * 0.15; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(str, n) {
    const key = str + "/" + n;
    if (RAMPS[key]) return RAMPS[key];
    const m = str.length, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = m === 1 ? 0 : i / (n - 1) * (m - 1);
      const a = Math.min(m - 2 < 0 ? 0 : m - 2, Math.floor(p)), t = m === 1 ? 0 : p - a;
      const c0 = PRGB[str[a]], c1 = PRGB[str[Math.min(m - 1, a + 1)]];
      r[i] = rgb32(c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t);
    }
    RAMPS[key] = r;
    return r;
  }
  // 暗→明のパレット文字列から、段数の多いなめらかな階調＋ディザで色を選ぶ
  function RP(str, v, x, y, n) {
    n = n || 14;
    const r = mkRamp(str, n);
    let i = Math.floor(v * (n - 1) + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function col(c) { return typeof c === "string" ? PAL[c] : c; }
  function grain(g) { GRAIN = g; }
  function tex(fn) { TEX = fn; }
  function tag(t) { TAG = t; }
  function view(k, ox, oy) { K = k; OX0 = ox; OY0 = oy; }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function w2x(wx) { return (wx + 0.5) * K + OX0 - 0.5; }
  function w2y(wy) { return (wy + 0.5) * K + OY0 - 0.5; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(w2x(a - 0.5))), xb = Math.min(S - 2, Math.ceil(w2x(e + 0.5)));
    const ya = Math.max(1, Math.floor(w2y(b - 0.5))), yb = Math.min(S - 2, Math.ceil(w2y(f + 0.5)));
    const inv = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const wy = (y + 0.5 - OY0) * inv - 0.5;
      for (let x = xa; x <= xb; x++) {
        const wx = (x + 0.5 - OX0) * inv - 0.5;
        const dx = wx - OX - TX, dy = wy - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && over.indexOf(tg[i]) < 0) continue;
        const c = fn(lx, ly, x, y);
        if (c) { buf[i] = col(c); tg[i] = TAG; }
      }
    }
  }
  function tv(v, lx, ly, x, y) {
    if (GRAIN) v += (hs(x, y) - 0.5) * GRAIN;
    if (TEX) v += TEX(lx, ly, x, y);
    return v;
  }
  function dot(x, y, c) { shape(x - 0.5, y - 0.5, x + 0.5, y + 0.5, () => c); }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp.length === 1) return ramp;
      return RP(ramp, tv(-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d), lx, ly, x, y), x, y);
    }, over);
  }
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y, lx, ly);
    }, over);
  }
  // 縦向きの円柱（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const t = (lx - x + 0.5) / w;
      return RP(ramp, tv(1 - Math.abs(t - 0.32) * 1.5, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  function rrect(x, y, w, h, r, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      return RP(ramp, tv(0.62 - 0.3 * nx - 0.36 * ny, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  // 太さが変わる線／チューブ。c が文字列で2文字以上ならチューブ状に陰影、1文字ならベタ、関数ならそのまま
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    const px = -ddy / L, py = ddx / L;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      const dd = qx * qx + qy * qy;
      if (dd > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (c.length === 1) return c;
      const sn = (-(qx * px + qy * py)) / (r || 1);
      const lit = (-0.6 * px - 0.75 * py) * sn + 0.5 * Math.sqrt(Math.max(0, 1 - sn * sn));
      return RP(c, tv(0.18 + lit * 1.05, lx, ly, x, y), x, y);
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
  // 輪郭の外側にも載るきらめき（ハイビット用の細い十字）
  function glint(x, y, c) { post.push([x, y, c, 0]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(w2x(x)), Y = Math.round(w2y(y)), L = Math.round(r * K * 0.9);
    post.push([X, Y, c2 || c, 1]);
    post.push([X + 1, Y, c2 || c, 1]); post.push([X, Y + 1, c2 || c, 1]); post.push([X + 1, Y + 1, c2 || c, 1]);
    for (let k = 1; k <= L; k++) {
      const cc = k > L * 0.6 ? c : (c2 || c);
      post.push([X - k, Y, cc, 1]); post.push([X + 1 + k, Y, cc, 1]);
      post.push([X, Y - k, cc, 1]); post.push([X, Y + 1 + k, cc, 1]);
    }
  }
  // 画面座標（ピクセル単位）の細かい点
  function px(X, Y, c) { post.push([Math.round(X), Math.round(Y), c, 1]); }

  // 事前に描いておいた部品（レイヤー）を、ずらして重ねる
  function layer() { return { b: new Uint32Array(NP), t: new Uint8Array(NP), idx: null }; }
  function into(L) { if (L) { buf = L.b; tg = L.t; } else { buf = baseBuf; tg = baseTag; } }
  function blit(L, dx, dy) {
    if (!L.idx) { L.idx = []; for (let i = 0; i < NP; i++) if (L.b[i]) L.idx.push(i); }
    const ix = L.idx;
    for (let k = 0; k < ix.length; k++) {
      const i = ix[k], x = i % S + dx, y = ((i / S) | 0) + dy;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const j = y * S + x;
      curBuf[j] = L.b[i]; curTag[j] = L.t[i];
    }
  }

  // 細い線（針・煙・糸用）。wpx は画素幅（1か2）、c は色または fn(t,X,Y)
  function thin(x0, y0, x1, y1, wpx, c, over) {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.ceil(L * K * 1.3));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const X = Math.round(w2x(x0 + (x1 - x0) * t) - (wpx > 1 ? 0.5 : 0)), Y = Math.round(w2y(y0 + (y1 - y0) * t) - (wpx > 1 ? 0.5 : 0));
      const cc = col(typeof c === "function" ? c(t, X, Y) : c);
      if (!cc) continue;
      for (let dy = 0; dy < wpx; dy++) for (let dx = 0; dx < wpx; dx++) {
        const xx = X + dx, yy = Y + dy;
        if (xx < 1 || yy < 1 || xx > S - 2 || yy > S - 2) continue;
        const j = yy * S + xx;
        if (over && over.indexOf(tg[j]) < 0) continue;
        buf[j] = cc; tg[j] = TAG;
      }
    }
  }

  function flush() {
    const b = curBuf;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = b[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          const n = (b[i - 1] && curTag[i - 1] !== 250) ? b[i - 1] : (b[i + 1] && curTag[i + 1] !== 250) ? b[i + 1] : (b[i - S] && curTag[i - S] !== 250) ? b[i - S] : (b[i + S] && curTag[i + S] !== 250) ? b[i + S] : 0;
          if (n) {
            const r = n & 255, g = (n >> 8) & 255, bl = (n >> 16) & 255;
            c = rgb32(r * 0.26 + 22, g * 0.2 + 12, bl * 0.26 + 30);
          }
        }
        out32[i] = c;
      }
    }
    for (const q of post) {
      let x = q[0], y = q[1];
      if (q[3] === 0) { x = Math.round(w2x(x)); y = Math.round(w2y(y)); }
      if (x < 4 || y < 4 || x > S - 5 || y > S - 5) continue;
      out32[y * S + x] = col(q[2]);
      if (q[3] === 0) { out32[y * S + x + 1] = col(q[2]); out32[(y + 1) * S + x] = col(q[2]); out32[(y + 1) * S + x + 1] = col(q[2]); }
    }
    ctx.putImageData(img, 0, 0);
  }

  pal({
    a: "#3e060e", b: "#800f20", c: "#b81a2a", d: "#e63040", e: "#ff6c5c", f: "#ffb8a4",
    g: "#680c1a",
    h: "#c88618", i: "#ffcb3d", j: "#fff2a4",
    w: "#c4cade", x: "#eef2fb", y: "#ffffff", z: "#98a2be"
  });
  view(2.5, -3.5, -3.5);
  const N = 48;
  const X0 = 18, X1 = 50;
  const R = 4.2;
  function wave(lx, ly) {
    // 青海波（重なる扇の金線）
    const rj0 = Math.floor(ly / (R * 0.5));
    for (let rj = rj0 + 2; rj >= rj0 - 1; rj--) {
      const cy = rj * R * 0.5, off = (rj & 1) * R * 0.5;
      const ci = Math.round((lx - off) / R);
      for (let c = ci - 1; c <= ci + 1; c++) {
        const cx = c * R + off;
        const dd = Math.hypot(lx - cx, ly - cy);
        if (dd < R) {
          const q = dd / R;
          if ((q > 0.9) || (q > 0.62 && q < 0.7) || (q > 0.34 && q < 0.4)) return 1;
          return 0;
        }
      }
    }
    return 0;
  }
  function statics() {
    // 袋の本体
    tag(1);
    shape(X0, 7, X1, 61, (lx, ly, x, y) => {
      const t = (lx - X0) / (X1 - X0);
      let v = 0.8 - 0.42 * t - (ly - 7) / 54 * 0.22;
      v += (vn(lx * 3, ly * 0.9) - 0.5) * 0.1 + (vn(lx * 0.8, ly * 3.2) - 0.5) * 0.08;
      if (lx < X0 + 1.2) v += 0.1;
      if (lx > X1 - 1.4) v -= 0.14;
      if (ly > 24 && ly < 57 && lx > X0 + 1.5 && lx < X1 - 1.5 && wave(lx, ly - 24) === 1) return RP("hi", 0.55 + (hs(x, y) - 0.5) * 0.3, x, y);
      return RP("gbcde", cl(v, 0, 1), x, y);
    });
    // 下の折り返し
    poly([[X0, 61], [34, 50], [X1, 61]], (lx, ly, x, y) => {
      const t = (lx - X0) / (X1 - X0);
      return RP("gbcd", cl(0.75 - t * 0.4 + (ly - 50) * 0.01 + (vn(lx * 3, ly * 3) - 0.5) * 0.08, 0, 1), x, y);
    });
    seg(X0, 61, 34, 50, 0.3, 0.3, "e");
    seg(X1, 61, 34, 50, 0.3, 0.3, "a");
    seg(X0 + 0.4, 7.4, X0 + 0.4, 60.4, 0.25, 0.25, "e", [1]);
  }
  function dynamics(f) {
    const ph = f * Math.PI * 2 / N;
    let o;
    if (f < 14) o = 0; else if (f < 22) o = Math.sin((f - 14) / 8 * Math.PI / 2); else if (f < 28) o = 1; else if (f < 38) o = Math.cos((f - 28) / 10 * Math.PI / 2); else o = 0;
    const tipY = 27 - 7 * o;
    tag(2);
    // ふた裏
    poly([[X0, 7], [X1, 7], [34, 27]], (lx, ly, x, y) => RP("abg", 0.35 + (ly - 7) * 0.012 - Math.abs(lx - 34) * 0.01, x, y));
    // ふた（三角）
    poly([[X0, 7], [X1, 7], [34, tipY]], (lx, ly, x, y) => {
      const t = (lx - X0) / (X1 - X0);
      let v = 0.98 - 0.42 * t - (ly - 7) / (tipY - 7 + 1) * 0.12;
      v += (vn(lx * 3, ly * 0.9) - 0.5) * 0.1 + (vn(lx * 0.8, ly * 3.2) - 0.5) * 0.08;
      return RP("gbcdef", cl(v, 0, 1), x, y);
    });
    seg(X0 + 0.8, 8, 34, tipY - 0.8, 0.3, 0.3, "f", [2]);
    seg(X1 - 0.8, 8, 34, tipY - 0.8, 0.3, 0.3, "b", [2]);
    rect(X0, 7, X1 - X0 + 1, 1, "f", [2]);
    // 水引の蝶結び（紅白）
    const by = tipY + 1;
    tag(3);
    const loop = (cx, sg) => {
      ellf(cx, by, 6.8, 4.8, (nx, ny, d, x, y) => d > 0.46 ? (d > 0.74 ? RP("zwxy", 0.7 + (-nx - ny) * 0.2, x, y) : RP("bcde", 0.5 + (-nx - ny) * 0.25, x, y)) : null);
    };
    loop(27.6, -1); loop(40.4, 1);
    // 垂れる水引
    const sw = Math.sin(ph) * 0.8;
    seg(33, by + 1, 28, by + 9.5, 1.0, 0.8, "bcde");
    seg(35, by + 1, 40 + sw, by + 9.5, 1.0, 0.8, "zwxy");
    seg(32, by + 1, 26, by + 8.4, 0.55, 0.5, "xy");
    seg(36, by + 1, 42.5 + sw, by + 8.4, 0.55, 0.5, "bcd");
    // 結び目
    ell(34, by, 2.8, 2.7, "bcdef");
    ell(33, by - 1.2, 0.9, 0.7, "f", [3]);
    const t = (f - 6 + 48) % 48;
    if (t < 6) sparkle(32.4, by - 2.4, t < 3 ? 2.6 : 1.6, "j", "i");
  }


  function reset() { TAG = 0; GRAIN = 0; TEX = null; xf(0, 0, 0, 0, 0); }
  reset();
  buf = baseBuf; tg = baseTag;
  statics();
  reset();
  const frontIdx = [];
  if (typeof fronts === "function") {
    buf = frontBuf; tg = new Uint8Array(NP);
    fronts();
    reset();
    for (let i = 0; i < NP; i++) if (frontBuf[i]) frontIdx.push(i);
  }

  const baseIdx = [];
  for (let i = 0; i < NP; i++) if (baseBuf[i]) baseIdx.push(i);

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf = curBuf; tg = curTag;
    post.length = 0;
    if (typeof backs === "function") {
      curBuf.fill(0); curTag.fill(0);
      reset();
      backs(f);
      for (let k = 0; k < baseIdx.length; k++) { const i = baseIdx[k]; curBuf[i] = baseBuf[i]; curTag[i] = baseTag[i]; }
    } else {
      curBuf.set(baseBuf); curTag.set(baseTag);
    }
    reset();
    dynamics(f);
    for (let k = 0; k < frontIdx.length; k++) curBuf[frontIdx[k]] = frontBuf[frontIdx[k]];
    flush();
    return canvas;
  };
})();
return otoshidama_pouch_hi;
},
function(){
const hagoita_paddle_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const NP = S * S;
  const baseBuf = new Uint32Array(NP), baseTag = new Uint8Array(NP);
  const frontBuf = new Uint32Array(NP);
  const curBuf = new Uint32Array(NP), curTag = new Uint8Array(NP);
  let buf = baseBuf, tg = baseTag;
  let K = 2.3, OX0 = 3.8, OY0 = 3.8;
  let TAG = 0, GRAIN = 0, TEX = null;
  const post = [];
  const PAL = {}, PRGB = {};
  const RAMPS = {};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(o) {
    for (const k in o) {
      PAL[k] = hex(o[k]);
      const n = parseInt(o[k].slice(1), 16);
      PRGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  function rgb32(r, g, b) {
    return (0xff000000 | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.55 + vn(x * 2.1 + 5, y * 2.1 - 3) * 0.3 + vn(x * 4.3 - 7, y * 4.3 + 2) * 0.15; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(str, n) {
    const key = str + "/" + n;
    if (RAMPS[key]) return RAMPS[key];
    const m = str.length, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = m === 1 ? 0 : i / (n - 1) * (m - 1);
      const a = Math.min(m - 2 < 0 ? 0 : m - 2, Math.floor(p)), t = m === 1 ? 0 : p - a;
      const c0 = PRGB[str[a]], c1 = PRGB[str[Math.min(m - 1, a + 1)]];
      r[i] = rgb32(c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t);
    }
    RAMPS[key] = r;
    return r;
  }
  // 暗→明のパレット文字列から、段数の多いなめらかな階調＋ディザで色を選ぶ
  function RP(str, v, x, y, n) {
    n = n || 14;
    const r = mkRamp(str, n);
    let i = Math.floor(v * (n - 1) + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function col(c) { return typeof c === "string" ? PAL[c] : c; }
  function grain(g) { GRAIN = g; }
  function tex(fn) { TEX = fn; }
  function tag(t) { TAG = t; }
  function view(k, ox, oy) { K = k; OX0 = ox; OY0 = oy; }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function w2x(wx) { return (wx + 0.5) * K + OX0 - 0.5; }
  function w2y(wy) { return (wy + 0.5) * K + OY0 - 0.5; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(w2x(a - 0.5))), xb = Math.min(S - 2, Math.ceil(w2x(e + 0.5)));
    const ya = Math.max(1, Math.floor(w2y(b - 0.5))), yb = Math.min(S - 2, Math.ceil(w2y(f + 0.5)));
    const inv = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const wy = (y + 0.5 - OY0) * inv - 0.5;
      for (let x = xa; x <= xb; x++) {
        const wx = (x + 0.5 - OX0) * inv - 0.5;
        const dx = wx - OX - TX, dy = wy - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && over.indexOf(tg[i]) < 0) continue;
        const c = fn(lx, ly, x, y);
        if (c) { buf[i] = col(c); tg[i] = TAG; }
      }
    }
  }
  function tv(v, lx, ly, x, y) {
    if (GRAIN) v += (hs(x, y) - 0.5) * GRAIN;
    if (TEX) v += TEX(lx, ly, x, y);
    return v;
  }
  function dot(x, y, c) { shape(x - 0.5, y - 0.5, x + 0.5, y + 0.5, () => c); }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp.length === 1) return ramp;
      return RP(ramp, tv(-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d), lx, ly, x, y), x, y);
    }, over);
  }
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y, lx, ly);
    }, over);
  }
  // 縦向きの円柱（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const t = (lx - x + 0.5) / w;
      return RP(ramp, tv(1 - Math.abs(t - 0.32) * 1.5, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  function rrect(x, y, w, h, r, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      return RP(ramp, tv(0.62 - 0.3 * nx - 0.36 * ny, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  // 太さが変わる線／チューブ。c が文字列で2文字以上ならチューブ状に陰影、1文字ならベタ、関数ならそのまま
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    const px = -ddy / L, py = ddx / L;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      const dd = qx * qx + qy * qy;
      if (dd > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (c.length === 1) return c;
      const sn = (-(qx * px + qy * py)) / (r || 1);
      const lit = (-0.6 * px - 0.75 * py) * sn + 0.5 * Math.sqrt(Math.max(0, 1 - sn * sn));
      return RP(c, tv(0.18 + lit * 1.05, lx, ly, x, y), x, y);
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
  // 輪郭の外側にも載るきらめき（ハイビット用の細い十字）
  function glint(x, y, c) { post.push([x, y, c, 0]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(w2x(x)), Y = Math.round(w2y(y)), L = Math.round(r * K * 0.9);
    post.push([X, Y, c2 || c, 1]);
    post.push([X + 1, Y, c2 || c, 1]); post.push([X, Y + 1, c2 || c, 1]); post.push([X + 1, Y + 1, c2 || c, 1]);
    for (let k = 1; k <= L; k++) {
      const cc = k > L * 0.6 ? c : (c2 || c);
      post.push([X - k, Y, cc, 1]); post.push([X + 1 + k, Y, cc, 1]);
      post.push([X, Y - k, cc, 1]); post.push([X, Y + 1 + k, cc, 1]);
    }
  }
  // 画面座標（ピクセル単位）の細かい点
  function px(X, Y, c) { post.push([Math.round(X), Math.round(Y), c, 1]); }

  // 事前に描いておいた部品（レイヤー）を、ずらして重ねる
  function layer() { return { b: new Uint32Array(NP), t: new Uint8Array(NP), idx: null }; }
  function into(L) { if (L) { buf = L.b; tg = L.t; } else { buf = baseBuf; tg = baseTag; } }
  function blit(L, dx, dy) {
    if (!L.idx) { L.idx = []; for (let i = 0; i < NP; i++) if (L.b[i]) L.idx.push(i); }
    const ix = L.idx;
    for (let k = 0; k < ix.length; k++) {
      const i = ix[k], x = i % S + dx, y = ((i / S) | 0) + dy;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const j = y * S + x;
      curBuf[j] = L.b[i]; curTag[j] = L.t[i];
    }
  }

  // 細い線（針・煙・糸用）。wpx は画素幅（1か2）、c は色または fn(t,X,Y)
  function thin(x0, y0, x1, y1, wpx, c, over) {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.ceil(L * K * 1.3));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const X = Math.round(w2x(x0 + (x1 - x0) * t) - (wpx > 1 ? 0.5 : 0)), Y = Math.round(w2y(y0 + (y1 - y0) * t) - (wpx > 1 ? 0.5 : 0));
      const cc = col(typeof c === "function" ? c(t, X, Y) : c);
      if (!cc) continue;
      for (let dy = 0; dy < wpx; dy++) for (let dx = 0; dx < wpx; dx++) {
        const xx = X + dx, yy = Y + dy;
        if (xx < 1 || yy < 1 || xx > S - 2 || yy > S - 2) continue;
        const j = yy * S + xx;
        if (over && over.indexOf(tg[j]) < 0) continue;
        buf[j] = cc; tg[j] = TAG;
      }
    }
  }

  function flush() {
    const b = curBuf;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = b[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          const n = (b[i - 1] && curTag[i - 1] !== 250) ? b[i - 1] : (b[i + 1] && curTag[i + 1] !== 250) ? b[i + 1] : (b[i - S] && curTag[i - S] !== 250) ? b[i - S] : (b[i + S] && curTag[i + S] !== 250) ? b[i + S] : 0;
          if (n) {
            const r = n & 255, g = (n >> 8) & 255, bl = (n >> 16) & 255;
            c = rgb32(r * 0.26 + 22, g * 0.2 + 12, bl * 0.26 + 30);
          }
        }
        out32[i] = c;
      }
    }
    for (const q of post) {
      let x = q[0], y = q[1];
      if (q[3] === 0) { x = Math.round(w2x(x)); y = Math.round(w2y(y)); }
      if (x < 4 || y < 4 || x > S - 5 || y > S - 5) continue;
      out32[y * S + x] = col(q[2]);
      if (q[3] === 0) { out32[y * S + x + 1] = col(q[2]); out32[(y + 1) * S + x] = col(q[2]); out32[(y + 1) * S + x + 1] = col(q[2]); }
    }
    ctx.putImageData(img, 0, 0);
  }

  pal({
    a: "#56080f", b: "#880f20", c: "#bc1a2c", d: "#e83040", e: "#ff6c5c", f: "#ffbaa4",
    h: "#82500e", i: "#cc8a1c", j: "#ffcb3d", k: "#fff2a0",
    l: "#bc3478", m: "#ee6aa4", n: "#ffa6ca", o: "#ffe4f0",
    p: "#1a5428", q: "#2e8a3c", r: "#5cc058",
    s: "#58300f", t: "#865028", u: "#bc7c3e", v: "#e8ac6c",
    W: "#fffbd0", Y: "#f08aa8", Z: "#fbc2d6", B: "#2a1a2e", C: "#4e3e56"
  });
  view(2.4, 3.0, 6.0);
  const N = 48;
  const padL = layer();
  function ease(t) { return t * t * (3 - 2 * t); }
  function statics() {
    into(padL);
    xf(0.2, 28, 58, 0, 2);
    tag(1);
    // 柄
    tex((lx, ly) => (vn(lx * 0.5, ly * 2.2) - 0.5) * 0.18);
    cyl(25, 46, 7, 14, "stuv");
    rect(25, 58, 7, 2, "s");
    tex(null);
    // 羽子板の面
    tag(2);
    shape(9, 4, 47, 50, (lx, ly, x, y) => {
      const qx = Math.abs(lx - 28) - 14, qy = Math.abs(ly - 27) - 16;
      const d = Math.sqrt(Math.max(qx, 0) ** 2 + Math.max(qy, 0) ** 2) + Math.min(Math.max(qx, qy), 0) - 5;
      if (d > 0.3) return null;
      if (d > -2.2) {
        const g = Math.sin((lx + ly) * 1.2) * 0.08 + (vn(lx * 3, ly * 0.5) - 0.5) * 0.1;
        return RP("hijk", cl(0.78 - (lx + ly - 40) * 0.006 + g - (d > -0.6 ? 0.12 : 0), 0, 1), x, y);
      }
      if (d > -3.2) return RP("ab", 0.5 + (d + 3.2) * -0.2, x, y);
      let v = 0.5 - 0.012 * (lx - 28) - 0.012 * (ly - 27) + (vn(lx * 2.4, ly * 2.4) - 0.5) * 0.1;
      // 地模様（金の小花）
      const r = Math.floor((ly - 8) / 5), off = (r & 1) * 3;
      const gx = ((lx - off) % 6 + 6) % 6, gy = ((ly - 8) % 5 + 5) % 5;
      if (Math.hypot(gx - 3, gy - 2.5) < 0.7) return RP("ij", 0.5, x, y);
      return RP("abcde", cl(v, 0, 1), x, y);
    });
    // 牡丹の押し絵（ふくらんだ花）
    tag(3);
    const cx = 28, cy = 24;
    for (let k = 0; k < 8; k++) {
      const an = k / 8 * Math.PI * 2 + 0.2;
      const px2 = cx + Math.cos(an) * 6.6, py2 = cy + Math.sin(an) * 5.8;
      ell(px2, py2, 4.8, 4.4, "lmno");
      seg(px2 - Math.cos(an) * 1.5, py2 - Math.sin(an) * 1.5, px2 + Math.cos(an) * 2.5, py2 + Math.sin(an) * 2.5, 0.2, 0.2, "l", [3]);
    }
    for (let k = 0; k < 6; k++) {
      const an = k / 6 * Math.PI * 2;
      ell(cx + Math.cos(an) * 3.4, cy + Math.sin(an) * 3.0, 3.6, 3.3, "lmnoo");
    }
    ell(cx, cy, 3.0, 2.7, "mnoo");
    ell(cx, cy, 2.2, 2.0, "ijkW");
    for (let k = 0; k < 8; k++) {
      const an = k / 8 * Math.PI * 2;
      seg(cx + Math.cos(an) * 1.0, cy + Math.sin(an) * 1.0, cx + Math.cos(an) * 2.3, cy + Math.sin(an) * 2.1, 0.2, 0.2, "h");
    }
    // 葉
    tag(4);
    poly([[15, 37], [22, 31], [25, 36], [18, 41]], (lx, ly, x, y) => RP("pqr", 0.85 - (lx + ly - 52) * 0.05 - Math.abs((ly - 36) + (lx - 20)) * 0.05, x, y));
    poly([[41, 37], [34, 31], [31, 36], [38, 41]], (lx, ly, x, y) => RP("pqr", 0.55 + (lx + ly - 68) * -0.04 - Math.abs((ly - 36) - (lx - 36)) * 0.05, x, y));
    seg(17, 39.6, 23.4, 33, 0.22, 0.22, "p", [4]);
    seg(39, 39.6, 32.6, 33, 0.22, 0.22, "p", [4]);
    // 面のつや
    seg(14, 12, 14, 30, 0.7, 0.5, "f", [2]);
    seg(17, 9, 24, 8, 0.6, 0.4, "f", [2]);
    xf(0, 0, 0, 0, 0);
    into(null);
  }
  function dynamics(f) {
    let lift = 0;
    if (f >= 4 && f < 8) lift = ease((f - 4) / 4) * 4;
    else if (f >= 8 && f < 16) lift = 4 * (1 - ease((f - 8) / 8));
    blit(padL, 0, -Math.round(lift * 0.7 * 2.4));
    // 羽根の位置
    let sy, sx;
    if (f < 8) sy = 30;
    else if (f < 26) { const t = (f - 8) / 18; sy = 30 - 15 * Math.sin(t * Math.PI / 2); }
    else if (f < 44) { const t = (f - 26) / 18; sy = 15 + 15 * t * t; }
    else sy = 30;
    sx = 56 + Math.sin((f - 8) / 36 * Math.PI) * 2;
    // 追い羽根（黒い玉＋桃色の羽根）
    tag(5);
    const bx = sx, by = sy;
    for (const [dx, dy, c] of [[-4, -5, "Z"], [-1, -8, "Y"], [2, -5, "Z"], [4, -7, "Y"], [-2, -6, "Y"]]) {
      seg(bx, by - 1, bx + dx, by + dy - 2, 1.15, 0.65, (lx, ly, x, y, t) => t > 0.7 ? RP("nZY", 0.5 + (hs(x, y) - 0.5) * 0.3, x, y) : (((x + y) & 3) === 0 ? "n" : c));
    }
    seg(bx - 2, by - 3, bx - 3, by - 7, 0.3, 0.3, "o");
    ell(bx, by, 3.7, 3.5, "BCCC");
    ell(bx - 1.2, by - 1.3, 0.9, 0.7, "n", [5]);
    if (f >= 8 && f < 12) sparkle(bx - 6, by + 6, 2.4, "W", "k");
  }


  function reset() { TAG = 0; GRAIN = 0; TEX = null; xf(0, 0, 0, 0, 0); }
  reset();
  buf = baseBuf; tg = baseTag;
  statics();
  reset();
  const frontIdx = [];
  if (typeof fronts === "function") {
    buf = frontBuf; tg = new Uint8Array(NP);
    fronts();
    reset();
    for (let i = 0; i < NP; i++) if (frontBuf[i]) frontIdx.push(i);
  }

  const baseIdx = [];
  for (let i = 0; i < NP; i++) if (baseBuf[i]) baseIdx.push(i);

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf = curBuf; tg = curTag;
    post.length = 0;
    if (typeof backs === "function") {
      curBuf.fill(0); curTag.fill(0);
      reset();
      backs(f);
      for (let k = 0; k < baseIdx.length; k++) { const i = baseIdx[k]; curBuf[i] = baseBuf[i]; curTag[i] = baseTag[i]; }
    } else {
      curBuf.set(baseBuf); curTag.set(baseTag);
    }
    reset();
    dynamics(f);
    for (let k = 0; k < frontIdx.length; k++) curBuf[frontIdx[k]] = frontBuf[frontIdx[k]];
    flush();
    return canvas;
  };
})();
return hagoita_paddle_hi;
},
function(){
const setsubun_masu_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const NP = S * S;
  const baseBuf = new Uint32Array(NP), baseTag = new Uint8Array(NP);
  const frontBuf = new Uint32Array(NP);
  const curBuf = new Uint32Array(NP), curTag = new Uint8Array(NP);
  let buf = baseBuf, tg = baseTag;
  let K = 2.3, OX0 = 3.8, OY0 = 3.8;
  let TAG = 0, GRAIN = 0, TEX = null;
  const post = [];
  const PAL = {}, PRGB = {};
  const RAMPS = {};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(o) {
    for (const k in o) {
      PAL[k] = hex(o[k]);
      const n = parseInt(o[k].slice(1), 16);
      PRGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  function rgb32(r, g, b) {
    return (0xff000000 | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.55 + vn(x * 2.1 + 5, y * 2.1 - 3) * 0.3 + vn(x * 4.3 - 7, y * 4.3 + 2) * 0.15; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(str, n) {
    const key = str + "/" + n;
    if (RAMPS[key]) return RAMPS[key];
    const m = str.length, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = m === 1 ? 0 : i / (n - 1) * (m - 1);
      const a = Math.min(m - 2 < 0 ? 0 : m - 2, Math.floor(p)), t = m === 1 ? 0 : p - a;
      const c0 = PRGB[str[a]], c1 = PRGB[str[Math.min(m - 1, a + 1)]];
      r[i] = rgb32(c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t);
    }
    RAMPS[key] = r;
    return r;
  }
  // 暗→明のパレット文字列から、段数の多いなめらかな階調＋ディザで色を選ぶ
  function RP(str, v, x, y, n) {
    n = n || 14;
    const r = mkRamp(str, n);
    let i = Math.floor(v * (n - 1) + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function col(c) { return typeof c === "string" ? PAL[c] : c; }
  function grain(g) { GRAIN = g; }
  function tex(fn) { TEX = fn; }
  function tag(t) { TAG = t; }
  function view(k, ox, oy) { K = k; OX0 = ox; OY0 = oy; }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function w2x(wx) { return (wx + 0.5) * K + OX0 - 0.5; }
  function w2y(wy) { return (wy + 0.5) * K + OY0 - 0.5; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(w2x(a - 0.5))), xb = Math.min(S - 2, Math.ceil(w2x(e + 0.5)));
    const ya = Math.max(1, Math.floor(w2y(b - 0.5))), yb = Math.min(S - 2, Math.ceil(w2y(f + 0.5)));
    const inv = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const wy = (y + 0.5 - OY0) * inv - 0.5;
      for (let x = xa; x <= xb; x++) {
        const wx = (x + 0.5 - OX0) * inv - 0.5;
        const dx = wx - OX - TX, dy = wy - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && over.indexOf(tg[i]) < 0) continue;
        const c = fn(lx, ly, x, y);
        if (c) { buf[i] = col(c); tg[i] = TAG; }
      }
    }
  }
  function tv(v, lx, ly, x, y) {
    if (GRAIN) v += (hs(x, y) - 0.5) * GRAIN;
    if (TEX) v += TEX(lx, ly, x, y);
    return v;
  }
  function dot(x, y, c) { shape(x - 0.5, y - 0.5, x + 0.5, y + 0.5, () => c); }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp.length === 1) return ramp;
      return RP(ramp, tv(-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d), lx, ly, x, y), x, y);
    }, over);
  }
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y, lx, ly);
    }, over);
  }
  // 縦向きの円柱（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const t = (lx - x + 0.5) / w;
      return RP(ramp, tv(1 - Math.abs(t - 0.32) * 1.5, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  function rrect(x, y, w, h, r, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      return RP(ramp, tv(0.62 - 0.3 * nx - 0.36 * ny, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  // 太さが変わる線／チューブ。c が文字列で2文字以上ならチューブ状に陰影、1文字ならベタ、関数ならそのまま
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    const px = -ddy / L, py = ddx / L;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      const dd = qx * qx + qy * qy;
      if (dd > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (c.length === 1) return c;
      const sn = (-(qx * px + qy * py)) / (r || 1);
      const lit = (-0.6 * px - 0.75 * py) * sn + 0.5 * Math.sqrt(Math.max(0, 1 - sn * sn));
      return RP(c, tv(0.18 + lit * 1.05, lx, ly, x, y), x, y);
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
  // 輪郭の外側にも載るきらめき（ハイビット用の細い十字）
  function glint(x, y, c) { post.push([x, y, c, 0]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(w2x(x)), Y = Math.round(w2y(y)), L = Math.round(r * K * 0.9);
    post.push([X, Y, c2 || c, 1]);
    post.push([X + 1, Y, c2 || c, 1]); post.push([X, Y + 1, c2 || c, 1]); post.push([X + 1, Y + 1, c2 || c, 1]);
    for (let k = 1; k <= L; k++) {
      const cc = k > L * 0.6 ? c : (c2 || c);
      post.push([X - k, Y, cc, 1]); post.push([X + 1 + k, Y, cc, 1]);
      post.push([X, Y - k, cc, 1]); post.push([X, Y + 1 + k, cc, 1]);
    }
  }
  // 画面座標（ピクセル単位）の細かい点
  function px(X, Y, c) { post.push([Math.round(X), Math.round(Y), c, 1]); }

  // 事前に描いておいた部品（レイヤー）を、ずらして重ねる
  function layer() { return { b: new Uint32Array(NP), t: new Uint8Array(NP), idx: null }; }
  function into(L) { if (L) { buf = L.b; tg = L.t; } else { buf = baseBuf; tg = baseTag; } }
  function blit(L, dx, dy) {
    if (!L.idx) { L.idx = []; for (let i = 0; i < NP; i++) if (L.b[i]) L.idx.push(i); }
    const ix = L.idx;
    for (let k = 0; k < ix.length; k++) {
      const i = ix[k], x = i % S + dx, y = ((i / S) | 0) + dy;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const j = y * S + x;
      curBuf[j] = L.b[i]; curTag[j] = L.t[i];
    }
  }

  // 細い線（針・煙・糸用）。wpx は画素幅（1か2）、c は色または fn(t,X,Y)
  function thin(x0, y0, x1, y1, wpx, c, over) {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.ceil(L * K * 1.3));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const X = Math.round(w2x(x0 + (x1 - x0) * t) - (wpx > 1 ? 0.5 : 0)), Y = Math.round(w2y(y0 + (y1 - y0) * t) - (wpx > 1 ? 0.5 : 0));
      const cc = col(typeof c === "function" ? c(t, X, Y) : c);
      if (!cc) continue;
      for (let dy = 0; dy < wpx; dy++) for (let dx = 0; dx < wpx; dx++) {
        const xx = X + dx, yy = Y + dy;
        if (xx < 1 || yy < 1 || xx > S - 2 || yy > S - 2) continue;
        const j = yy * S + xx;
        if (over && over.indexOf(tg[j]) < 0) continue;
        buf[j] = cc; tg[j] = TAG;
      }
    }
  }

  function flush() {
    const b = curBuf;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = b[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          const n = (b[i - 1] && curTag[i - 1] !== 250) ? b[i - 1] : (b[i + 1] && curTag[i + 1] !== 250) ? b[i + 1] : (b[i - S] && curTag[i - S] !== 250) ? b[i - S] : (b[i + S] && curTag[i + S] !== 250) ? b[i + S] : 0;
          if (n) {
            const r = n & 255, g = (n >> 8) & 255, bl = (n >> 16) & 255;
            c = rgb32(r * 0.26 + 22, g * 0.2 + 12, bl * 0.26 + 30);
          }
        }
        out32[i] = c;
      }
    }
    for (const q of post) {
      let x = q[0], y = q[1];
      if (q[3] === 0) { x = Math.round(w2x(x)); y = Math.round(w2y(y)); }
      if (x < 4 || y < 4 || x > S - 5 || y > S - 5) continue;
      out32[y * S + x] = col(q[2]);
      if (q[3] === 0) { out32[y * S + x + 1] = col(q[2]); out32[(y + 1) * S + x] = col(q[2]); out32[(y + 1) * S + x + 1] = col(q[2]); }
    }
    ctx.putImageData(img, 0, 0);
  }

  pal({
    a: "#744a14", b: "#a87a2e", c: "#d8ac5e", d: "#f2d08e", e: "#fdecc2", f: "#84581c", g: "#523410",
    h: "#5e340a", i: "#a05c14", j: "#d89630", k: "#f6ca5e", l: "#fff2ae"
  });
  view(2.35, -9.0, 12.0);
  const N = 48;
  const BEANS = [];
  (function () {
    for (let gy = 0; gy < 11; gy++) {
      for (let gx = 0; gx < 15; gx++) {
        const x = 16.5 + gx * 2.85 + (gy % 2) * 1.4 + (hs(gx, gy) - 0.5) * 0.9;
        const y = 12.5 + gy * 2.1 + (hs(gy, gx + 5) - 0.5) * 0.8;
        const nx = (x - 37) / 22, ny = (y - 30) / 19;
        if (ny > 0.36 || nx * nx + ny * ny > 0.92) continue;
        BEANS.push([x, y, (hs(gx + 3, gy + 9) - 0.5) * 1.5]);
      }
    }
  })();
  function bean(x, y, a) {
    xf(a, x, y, 0, 0);
    tag(3);
    ell(x, y, 3.0, 2.45, "h");
    ell(x, y, 2.62, 2.08, "hhijjk");
    ell(x - 0.6, y - 0.6, 1.2, 0.7, "kl", [3]);
    seg(x + 0.2, y + 0.9, x + 1.8, y + 0.7, 0.22, 0.22, "h", [3]);
    xf(0, 0, 0, 0, 0);
  }
  function statics() {
    // 升の内側（奥の壁）
    tag(1);
    tex((lx, ly) => (vn(lx * 0.5, ly * 3) - 0.5) * 0.12);
    poly([[13, 35], [55, 35], [64, 27], [22, 27]], (lx, ly, x, y) => RP("cde", cl(0.75 + (ly - 27) * -0.02 + (lx - 34) * 0.004, 0, 1), x, y));
    tex(null);
    poly([[16, 34.4], [53, 34.4], [60.4, 28.4], [24, 28.4]], (lx, ly, x, y) => RP("gf", 0.3 + (ly - 28) * 0.04, x, y));
    poly([[16, 34.4], [24, 28.4], [24, 31], [17, 35]], (lx, ly, x, y) => RP("fa", 0.5, x, y));
    // 豆の山
    ellf(37, 30, 21.5, 19, (nx, ny, d) => ny < 0.4 ? "h" : null);
    for (const [x, y, a] of BEANS) bean(x, y, a);
  }
  function dynamics(f) {
    // 跳ねる豆
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 15) % 45) / 45;
      if (t > 0.55) continue;
      const u = t / 0.55;
      const h = Math.sin(u * Math.PI) * [13, 11, 14][k];
      const x = [27, 38, 48][k] + Math.sin(u * 3 + k) * 1;
      bean(x, [21, 17, 20][k] - h, u * 2 + k);
    }
    if (f % 24 > 18) sparkle(29, 15, 1.8, "l", "l");
  }
  function fronts() {
    // 正面
    tag(4);
    grain(0.03);
    tex((lx, ly) => (vn(lx * 0.35, ly * 2.4) - 0.5) * 0.2 + Math.sin(ly * 2.1 + vn(lx * 0.4, ly) * 6) * 0.04);
    shape(12, 33, 55, 59.5, (lx, ly, x, y) => {
      if (lx > 54.6 || ly < 34 || ly > 58.6) return null;
      if (ly < 38) return ly < 36 ? RP("de", 0.9 + (lx - 33) * 0.001, x, y) : RP("cd", 0.8, x, y);
      const t = (lx - 12) / 43;
      let v = 0.78 - (ly - 38) / 21 * 0.4 + (t < 0.12 ? 0.1 : 0) - (t > 0.9 ? 0.15 : 0);
      return RP("abcde", tv(v, lx, ly, x, y), x, y);
    });
    // 右側面
    shape(54, 26, 65, 62, (lx, ly, x, y) => {
      if (lx < 54.5) return null;
      const top = 36 - (lx - 54.5) * 1.0, bot = 58.8 - (lx - 54.5) * 1.0;
      if (ly < top || ly > bot) return null;
      return RP("fabc", tv(ly < top + 3 ? 0.7 : 0.32 - (ly - top) * 0.005, lx, ly, x, y), x, y);
    });
    tex(null); grain(0);
    // 上の縁（手前）
    rect(12, 34, 43, 2, "e");
    rect(12, 36, 43, 1, "d");
    rect(12, 58, 43, 1, "a");
    seg(33, 39.5, 33, 58, 0.22, 0.22, "a", [4]);
    seg(33.7, 39.5, 33.7, 58, 0.15, 0.15, "d", [4]);
    seg(13, 46.4, 54, 46.4, 0.2, 0.2, "a", [4]);
    seg(13, 47.1, 54, 47.1, 0.14, 0.14, "d", [4]);
    // 木目の節
    ellf(22, 52, 2.6, 1.3, (nx, ny, d, x, y) => d > 0.55 ? RP("ab", 0.4, x, y) : RP("bc", 0.5, x, y), [4]);
    ellf(45, 42, 2.2, 1.2, (nx, ny, d, x, y) => d > 0.55 ? RP("ab", 0.4, x, y) : RP("bc", 0.5, x, y), [4]);
    seg(12.5, 34, 12.5, 58.5, 0.2, 0.2, "e");
    seg(54.2, 34.5, 54.2, 58.5, 0.22, 0.22, "a");
    seg(55, 35, 63, 27, 0.5, 0.5, "d");
  }


  function reset() { TAG = 0; GRAIN = 0; TEX = null; xf(0, 0, 0, 0, 0); }
  reset();
  buf = baseBuf; tg = baseTag;
  statics();
  reset();
  const frontIdx = [];
  if (typeof fronts === "function") {
    buf = frontBuf; tg = new Uint8Array(NP);
    fronts();
    reset();
    for (let i = 0; i < NP; i++) if (frontBuf[i]) frontIdx.push(i);
  }

  const baseIdx = [];
  for (let i = 0; i < NP; i++) if (baseBuf[i]) baseIdx.push(i);

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf = curBuf; tg = curTag;
    post.length = 0;
    if (typeof backs === "function") {
      curBuf.fill(0); curTag.fill(0);
      reset();
      backs(f);
      for (let k = 0; k < baseIdx.length; k++) { const i = baseIdx[k]; curBuf[i] = baseBuf[i]; curTag[i] = baseTag[i]; }
    } else {
      curBuf.set(baseBuf); curTag.set(baseTag);
    }
    reset();
    dynamics(f);
    for (let k = 0; k < frontIdx.length; k++) curBuf[frontIdx[k]] = frontBuf[frontIdx[k]];
    flush();
    return canvas;
  };
})();
return setsubun_masu_hi;
},
function(){
const hina_doll_pair_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const NP = S * S;
  const baseBuf = new Uint32Array(NP), baseTag = new Uint8Array(NP);
  const frontBuf = new Uint32Array(NP);
  const curBuf = new Uint32Array(NP), curTag = new Uint8Array(NP);
  let buf = baseBuf, tg = baseTag;
  let K = 2.3, OX0 = 3.8, OY0 = 3.8;
  let TAG = 0, GRAIN = 0, TEX = null;
  const post = [];
  const PAL = {}, PRGB = {};
  const RAMPS = {};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(o) {
    for (const k in o) {
      PAL[k] = hex(o[k]);
      const n = parseInt(o[k].slice(1), 16);
      PRGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  function rgb32(r, g, b) {
    return (0xff000000 | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.55 + vn(x * 2.1 + 5, y * 2.1 - 3) * 0.3 + vn(x * 4.3 - 7, y * 4.3 + 2) * 0.15; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(str, n) {
    const key = str + "/" + n;
    if (RAMPS[key]) return RAMPS[key];
    const m = str.length, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = m === 1 ? 0 : i / (n - 1) * (m - 1);
      const a = Math.min(m - 2 < 0 ? 0 : m - 2, Math.floor(p)), t = m === 1 ? 0 : p - a;
      const c0 = PRGB[str[a]], c1 = PRGB[str[Math.min(m - 1, a + 1)]];
      r[i] = rgb32(c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t);
    }
    RAMPS[key] = r;
    return r;
  }
  // 暗→明のパレット文字列から、段数の多いなめらかな階調＋ディザで色を選ぶ
  function RP(str, v, x, y, n) {
    n = n || 14;
    const r = mkRamp(str, n);
    let i = Math.floor(v * (n - 1) + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function col(c) { return typeof c === "string" ? PAL[c] : c; }
  function grain(g) { GRAIN = g; }
  function tex(fn) { TEX = fn; }
  function tag(t) { TAG = t; }
  function view(k, ox, oy) { K = k; OX0 = ox; OY0 = oy; }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function w2x(wx) { return (wx + 0.5) * K + OX0 - 0.5; }
  function w2y(wy) { return (wy + 0.5) * K + OY0 - 0.5; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(w2x(a - 0.5))), xb = Math.min(S - 2, Math.ceil(w2x(e + 0.5)));
    const ya = Math.max(1, Math.floor(w2y(b - 0.5))), yb = Math.min(S - 2, Math.ceil(w2y(f + 0.5)));
    const inv = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const wy = (y + 0.5 - OY0) * inv - 0.5;
      for (let x = xa; x <= xb; x++) {
        const wx = (x + 0.5 - OX0) * inv - 0.5;
        const dx = wx - OX - TX, dy = wy - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && over.indexOf(tg[i]) < 0) continue;
        const c = fn(lx, ly, x, y);
        if (c) { buf[i] = col(c); tg[i] = TAG; }
      }
    }
  }
  function tv(v, lx, ly, x, y) {
    if (GRAIN) v += (hs(x, y) - 0.5) * GRAIN;
    if (TEX) v += TEX(lx, ly, x, y);
    return v;
  }
  function dot(x, y, c) { shape(x - 0.5, y - 0.5, x + 0.5, y + 0.5, () => c); }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp.length === 1) return ramp;
      return RP(ramp, tv(-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d), lx, ly, x, y), x, y);
    }, over);
  }
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y, lx, ly);
    }, over);
  }
  // 縦向きの円柱（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const t = (lx - x + 0.5) / w;
      return RP(ramp, tv(1 - Math.abs(t - 0.32) * 1.5, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  function rrect(x, y, w, h, r, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      return RP(ramp, tv(0.62 - 0.3 * nx - 0.36 * ny, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  // 太さが変わる線／チューブ。c が文字列で2文字以上ならチューブ状に陰影、1文字ならベタ、関数ならそのまま
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    const px = -ddy / L, py = ddx / L;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      const dd = qx * qx + qy * qy;
      if (dd > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (c.length === 1) return c;
      const sn = (-(qx * px + qy * py)) / (r || 1);
      const lit = (-0.6 * px - 0.75 * py) * sn + 0.5 * Math.sqrt(Math.max(0, 1 - sn * sn));
      return RP(c, tv(0.18 + lit * 1.05, lx, ly, x, y), x, y);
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
  // 輪郭の外側にも載るきらめき（ハイビット用の細い十字）
  function glint(x, y, c) { post.push([x, y, c, 0]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(w2x(x)), Y = Math.round(w2y(y)), L = Math.round(r * K * 0.9);
    post.push([X, Y, c2 || c, 1]);
    post.push([X + 1, Y, c2 || c, 1]); post.push([X, Y + 1, c2 || c, 1]); post.push([X + 1, Y + 1, c2 || c, 1]);
    for (let k = 1; k <= L; k++) {
      const cc = k > L * 0.6 ? c : (c2 || c);
      post.push([X - k, Y, cc, 1]); post.push([X + 1 + k, Y, cc, 1]);
      post.push([X, Y - k, cc, 1]); post.push([X, Y + 1 + k, cc, 1]);
    }
  }
  // 画面座標（ピクセル単位）の細かい点
  function px(X, Y, c) { post.push([Math.round(X), Math.round(Y), c, 1]); }

  // 事前に描いておいた部品（レイヤー）を、ずらして重ねる
  function layer() { return { b: new Uint32Array(NP), t: new Uint8Array(NP), idx: null }; }
  function into(L) { if (L) { buf = L.b; tg = L.t; } else { buf = baseBuf; tg = baseTag; } }
  function blit(L, dx, dy) {
    if (!L.idx) { L.idx = []; for (let i = 0; i < NP; i++) if (L.b[i]) L.idx.push(i); }
    const ix = L.idx;
    for (let k = 0; k < ix.length; k++) {
      const i = ix[k], x = i % S + dx, y = ((i / S) | 0) + dy;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const j = y * S + x;
      curBuf[j] = L.b[i]; curTag[j] = L.t[i];
    }
  }

  // 細い線（針・煙・糸用）。wpx は画素幅（1か2）、c は色または fn(t,X,Y)
  function thin(x0, y0, x1, y1, wpx, c, over) {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.ceil(L * K * 1.3));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const X = Math.round(w2x(x0 + (x1 - x0) * t) - (wpx > 1 ? 0.5 : 0)), Y = Math.round(w2y(y0 + (y1 - y0) * t) - (wpx > 1 ? 0.5 : 0));
      const cc = col(typeof c === "function" ? c(t, X, Y) : c);
      if (!cc) continue;
      for (let dy = 0; dy < wpx; dy++) for (let dx = 0; dx < wpx; dx++) {
        const xx = X + dx, yy = Y + dy;
        if (xx < 1 || yy < 1 || xx > S - 2 || yy > S - 2) continue;
        const j = yy * S + xx;
        if (over && over.indexOf(tg[j]) < 0) continue;
        buf[j] = cc; tg[j] = TAG;
      }
    }
  }

  function flush() {
    const b = curBuf;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = b[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          const n = (b[i - 1] && curTag[i - 1] !== 250) ? b[i - 1] : (b[i + 1] && curTag[i + 1] !== 250) ? b[i + 1] : (b[i - S] && curTag[i - S] !== 250) ? b[i - S] : (b[i + S] && curTag[i + S] !== 250) ? b[i + S] : 0;
          if (n) {
            const r = n & 255, g = (n >> 8) & 255, bl = (n >> 16) & 255;
            c = rgb32(r * 0.26 + 22, g * 0.2 + 12, bl * 0.26 + 30);
          }
        }
        out32[i] = c;
      }
    }
    for (const q of post) {
      let x = q[0], y = q[1];
      if (q[3] === 0) { x = Math.round(w2x(x)); y = Math.round(w2y(y)); }
      if (x < 4 || y < 4 || x > S - 5 || y > S - 5) continue;
      out32[y * S + x] = col(q[2]);
      if (q[3] === 0) { out32[y * S + x + 1] = col(q[2]); out32[(y + 1) * S + x] = col(q[2]); out32[(y + 1) * S + x + 1] = col(q[2]); }
    }
    ctx.putImageData(img, 0, 0);
  }

  pal({
    a: "#580810", b: "#8c1022", c: "#c01c2c", d: "#e8303a", e: "#ff6c5c",
    h: "#82500e", i: "#cc8a1c", j: "#ffcb3d", k: "#fff2a2",
    s: "#c8a68c", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    x: "#ff9a8a", B: "#12101a", C: "#2a2240", D: "#483c66", E: "#6c608e", F: "#8a80b0",
    w: "#ffffff", y: "#e8e4f2", z: "#b4acd0",
    p: "#d85a8a", q: "#ff9ac0", r: "#ffd0e2", g: "#2a7446", G: "#7ac68a", K: "#241528"
  });
  view(2.2, 6.2, 12.3);
  const N = 48;
  const Rx = 47, Ex = 21;
  function fabric(lx, ly) { return Math.sin(lx * 4.2) * Math.sin(ly * 4.2) * 0.03 + (vn(lx * 2, ly * 2) - 0.5) * 0.06; }
  function robe(cx, ramp, hw) {
    poly([[cx - 5, 21], [cx + 5, 21], [cx + hw, 40], [cx + hw + 1, 52], [cx - hw - 1, 52], [cx - hw, 40]], (lx, ly, x, y) => {
      const t = (lx - (cx - hw)) / (2 * hw);
      const v = 0.98 - Math.abs(t - 0.3) * 1.25 + (ly < 30 ? 0.05 : 0) - Math.max(0, ly - 47) * 0.02;
      return RP(ramp, cl(v + fabric(lx, ly), 0, 1), x, y);
    });
  }
  function diamonds(cx, hw, c, over) {
    shape(cx - hw, 36, cx + hw + 1, 52, (lx, ly, x, y) => {
      const gx = ((lx - cx) % 5 + 5) % 5, gy = ((ly - 36) % 5 + 5) % 5;
      const dm = Math.abs(gx - 2.5) + Math.abs(gy - 2.5);
      return dm < 1.05 ? RP(c, 0.55 + (-(gx - 2.5) - (gy - 2.5)) * 0.1, x, y) : null;
    }, over);
  }
  function face(cx, cy, rx, ry) {
    tag(5);
    ell(cx, cy, rx, ry, "sttuuv");
    ell(cx - 3.1, cy + 2.3, 1.6, 1.0, "x", [5]);
    ell(cx + 3.1, cy + 2.3, 1.6, 1.0, "x", [5]);
    for (const s of [-1, 1]) {
      ell(cx + s * 2.2, cy + 0.7, 0.85, 0.65, "KKB");
      dot(cx + s * 2.2 - 0.25, cy + 0.35, "w");
      seg(cx + s * 2.2 - s * 1.5, cy - 1.6, cx + s * 2.2 + s * 1.4, cy - 1.9, 0.3, 0.22, "B");
    }
    ell(cx, cy + 3.6, 0.9, 0.5, "pq");
    seg(cx, cy + 1.7, cx - 0.2, cy + 2.4, 0.15, 0.15, "s");
  }
  function statics() {
    // 赤い毛氈の台
    tag(1);
    shape(4, 48.5, 64, 61, (lx, ly, x, y) => {
      if (ly > 60.8 || lx < 4.6 || lx > 63.4) return null;
      if (ly < 49.6) return RP("hijk", 0.8 + (lx - 34) * 0.002 - (ly - 48.5) * 0.3, x, y);
      if (ly < 51.6) return RP("hijk", 0.45 + (ly < 50.4 ? 0.3 : 0), x, y);
      let v = ly < 54 ? 0.82 : ly < 58 ? 0.55 : 0.25;
      v += (vn(lx * 3, ly * 3) - 0.5) * 0.12 + (hs(x, y) - 0.5) * 0.1;
      return RP("abcde", cl(v, 0, 1), x, y);
    });
    seg(5, 56, 63, 56, 0.28, 0.28, "i", [1]);
    seg(5, 56.7, 63, 56.7, 0.15, 0.15, "h", [1]);
    // お雛様（右）
    tag(2);
    robe(Rx, "abcde", 11);
    // 裾の重ね（十二単の色）
    shape(Rx - 12, 47, Rx + 12, 52, (lx, ly, x, y) => ly < 48.2 ? RP("wy", 0.7, x, y) : ly < 49.6 ? RP("pqr", 0.6, x, y) : ly < 51 ? RP("ij", 0.5, x, y) : null, [2]);
    diamonds(Rx - 1, 10, "ijk", [2]);
    // 襟（重ね）
    const cols = ["wy", "rp", "pq", "ij", "de"];
    for (let k = 0; k < 5; k++) {
      seg(Rx - 4.6, 21.8 + k * 1.3, Rx, 26.4 + k * 1.3, 0.7, 0.7, cols[k]);
      seg(Rx + 4.6, 21.8 + k * 1.3, Rx, 26.4 + k * 1.3, 0.7, 0.7, cols[k]);
    }
    // 袖
    tag(3);
    poly([[Rx - 10, 28], [Rx - 15, 36], [Rx - 17, 50], [Rx - 8, 50], [Rx - 7, 36]], (lx, ly, x, y) => {
      if (ly > 49) return RP("ij", 0.6, x, y);
      if (ly > 47.4) return RP("wy", 0.8, x, y);
      if (ly > 45.8) return RP("pqr", 0.6, x, y);
      return RP("abcde", cl(0.85 - (lx - (Rx - 17)) * 0.035 - (ly - 28) * 0.005 + fabric(lx, ly), 0, 1), x, y);
    });
    poly([[Rx + 10, 28], [Rx + 15, 36], [Rx + 17, 50], [Rx + 8, 50], [Rx + 7, 36]], (lx, ly, x, y) => {
      if (ly > 49) return RP("hi", 0.6, x, y);
      if (ly > 47.4) return RP("zy", 0.7, x, y);
      if (ly > 45.8) return RP("pq", 0.4, x, y);
      return RP("abcd", cl(0.7 - (lx - (Rx + 7)) * 0.04 - (ly - 28) * 0.004 + fabric(lx, ly), 0, 1), x, y);
    });
    diamonds(Rx + 12.5, 3, "ij", [3]);
    // 頭
    tag(4);
    ell(Rx, 14, 8.8, 9.4, "BBCCD");
    seg(Rx - 5.4, 8.6, Rx - 1, 6.8, 0.5, 0.3, "E", [4]);
    seg(Rx - 9, 14, Rx - 10, 28, 1.7, 1.1, "BCD");
    seg(Rx + 9, 14, Rx + 10, 28, 1.7, 1.1, "BCD");
    face(Rx, 15.4, 5.8, 6.1);
    // 冠（金）
    tag(6);
    poly([[Rx - 6.4, 8.4], [Rx + 6.4, 8.4], [Rx + 7.4, 6], [Rx + 3.4, 4.6], [Rx, 6], [Rx - 3.4, 4.6], [Rx - 7.4, 6]], (lx, ly, x, y) => RP("hijk", cl(0.95 - (ly - 4.6) * 0.16 - (lx - Rx) * 0.02, 0, 1), x, y));
    seg(Rx - 6.4, 8.8, Rx + 6.4, 8.8, 0.3, 0.3, "h");
    ell(Rx, 6.4, 1.2, 1.1, "pqr", [6]);
    dot(Rx - 3.6, 6.6, "G"); dot(Rx + 3.6, 6.6, "G");
    // お内裏様（左）
    tag(2);
    robe(Ex, "BCDEF", 10);
    for (let k = 0; k < 4; k++) seg(Ex - 6 + k * 4, 40, Ex - 7 + k * 4.4, 51.5, 0.18, 0.18, "B", [2]);
    diamonds(Ex, 9, "DE", [2]);
    // 白い下襟
    poly([[Ex - 4.6, 21.6], [Ex, 28.4], [Ex + 4.6, 21.6], [Ex + 2.4, 21.6], [Ex, 25], [Ex - 2.4, 21.6]], (lx, ly, x, y) => RP("zyww", 0.9 - (ly - 21) * 0.06, x, y));
    seg(Ex - 4.6, 22, Ex, 28.4, 0.22, 0.22, "z", [2]);
    // 袖
    tag(3);
    poly([[Ex - 9, 28], [Ex - 15, 36], [Ex - 17, 50], [Ex - 8, 50], [Ex - 6, 36]], (lx, ly, x, y) => {
      if (ly > 48) return RP("zyw", 0.8, x, y);
      return RP("BCDEF", cl(0.78 - (lx - (Ex - 17)) * 0.04 - (ly - 28) * 0.004 + fabric(lx, ly), 0, 1), x, y);
    });
    poly([[Ex + 9, 28], [Ex + 15, 36], [Ex + 17, 50], [Ex + 8, 50], [Ex + 6, 36]], (lx, ly, x, y) => {
      if (ly > 48) return RP("zy", 0.5, x, y);
      return RP("BCDE", cl(0.58 - (lx - (Ex + 6)) * 0.03 - (ly - 28) * 0.004 + fabric(lx, ly), 0, 1), x, y);
    });
    seg(Ex - 16, 48.6, Ex - 8.6, 48.6, 0.3, 0.3, "j", [3]);
    seg(Ex + 8.6, 48.6, Ex + 16, 48.6, 0.3, 0.3, "i", [3]);
    // 頭と烏帽子
    tag(5);
    ell(Ex, 15.6, 6.4, 6.6, "sttuuv");
    face(Ex, 15.8, 6.2, 6.4);
    seg(Ex - 5.4, 12, Ex - 2, 11.3, 0.5, 0.35, "B", [5]);
    seg(Ex + 5.4, 12, Ex + 2, 11.3, 0.5, 0.35, "B", [5]);
    tag(4);
    poly([[Ex - 7, 12], [Ex - 6, 7], [Ex - 2, 3.6], [Ex + 6, 4.6], [Ex + 8, 12], [Ex + 6, 12], [Ex, 10], [Ex - 6, 12]], (lx, ly, x, y) => RP("BCDEF", cl(0.85 - (lx - (Ex - 7)) * 0.05 - (ly - 4) * 0.02 + fabric(lx, ly), 0, 1), x, y));
    seg(Ex - 5, 7.2, Ex + 4, 5.8, 0.35, 0.3, "E", [4]);
    seg(Ex - 7, 12.3, Ex + 7, 12.3, 0.4, 0.4, "hij");
  }
  function fan(x, y, a, sp) {
    shape(x - 9, y - 9, x + 9, y + 9, (lx, ly, xx, yy) => {
      const dx = lx - x, dy = ly - y, d = Math.hypot(dx, dy);
      if (d > 8.2 || d < 0.6) return null;
      let da = Math.atan2(dy, dx) - a;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      if (Math.abs(da) > sp) return null;
      if (d > 6.7) return RP("hijk", 0.7 - (d - 6.7) * 0.25 + (da < 0 ? 0.1 : 0), xx, yy);
      const pn = (da + sp) / (2 * sp) * 5;
      const fr = pn - Math.floor(pn);
      if (fr < 0.06 || fr > 0.94) return RP("hi", 0.5, xx, yy);
      const alt = Math.floor(pn) % 2;
      return alt ? RP("cde", 0.35 + (8 - d) * 0.03, xx, yy) : RP("bcd", 0.45 + (8 - d) * 0.03, xx, yy);
    });
    ell(x, y + 0.4, 1.3, 1.0, "stu");
  }
  function dynamics(f) {
    const ph = f * Math.PI * 2 / N;
    const sw = Math.sin(ph);
    // 冠の飾り（揺れる）
    tag(6);
    for (const s of [-1, 1]) {
      const bx = Rx + s * 8, ex = bx + s * 1 + sw * 1.0 * s;
      seg(bx, 8, ex, 17, 0.4, 0.4, "hij");
      ell(ex, 18.2, 1.7, 1.7, "ijkk");
      ell(ex, 21, 1.0, 1.0, "pqr");
    }
    // 手元の小さな扇
    const fa = -Math.PI / 2 + sw * 0.12;
    tag(7);
    fan(Rx - 1, 40, fa, 0.75);
    fan(Ex + 1, 41, fa, 0.75);
    // 金の縁取りの光
    const gx = 6 + f * 58 / 48;
    thin(gx - 2, 49.7, gx + 2, 49.7, 2, "k");
    if (f % 24 < 3) sparkle(Rx, 3.2, 1.9, "k", "j");
  }


  function reset() { TAG = 0; GRAIN = 0; TEX = null; xf(0, 0, 0, 0, 0); }
  reset();
  buf = baseBuf; tg = baseTag;
  statics();
  reset();
  const frontIdx = [];
  if (typeof fronts === "function") {
    buf = frontBuf; tg = new Uint8Array(NP);
    fronts();
    reset();
    for (let i = 0; i < NP; i++) if (frontBuf[i]) frontIdx.push(i);
  }

  const baseIdx = [];
  for (let i = 0; i < NP; i++) if (baseBuf[i]) baseIdx.push(i);

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf = curBuf; tg = curTag;
    post.length = 0;
    if (typeof backs === "function") {
      curBuf.fill(0); curTag.fill(0);
      reset();
      backs(f);
      for (let k = 0; k < baseIdx.length; k++) { const i = baseIdx[k]; curBuf[i] = baseBuf[i]; curTag[i] = baseTag[i]; }
    } else {
      curBuf.set(baseBuf); curTag.set(baseTag);
    }
    reset();
    dynamics(f);
    for (let k = 0; k < frontIdx.length; k++) curBuf[frontIdx[k]] = frontBuf[frontIdx[k]];
    flush();
    return canvas;
  };
})();
return hina_doll_pair_hi;
},
function(){
const hina_bonbori_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const NP = S * S;
  const baseBuf = new Uint32Array(NP), baseTag = new Uint8Array(NP);
  const frontBuf = new Uint32Array(NP);
  const curBuf = new Uint32Array(NP), curTag = new Uint8Array(NP);
  let buf = baseBuf, tg = baseTag;
  let K = 2.3, OX0 = 3.8, OY0 = 3.8;
  let TAG = 0, GRAIN = 0, TEX = null;
  const post = [];
  const PAL = {}, PRGB = {};
  const RAMPS = {};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(o) {
    for (const k in o) {
      PAL[k] = hex(o[k]);
      const n = parseInt(o[k].slice(1), 16);
      PRGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  function rgb32(r, g, b) {
    return (0xff000000 | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.55 + vn(x * 2.1 + 5, y * 2.1 - 3) * 0.3 + vn(x * 4.3 - 7, y * 4.3 + 2) * 0.15; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(str, n) {
    const key = str + "/" + n;
    if (RAMPS[key]) return RAMPS[key];
    const m = str.length, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = m === 1 ? 0 : i / (n - 1) * (m - 1);
      const a = Math.min(m - 2 < 0 ? 0 : m - 2, Math.floor(p)), t = m === 1 ? 0 : p - a;
      const c0 = PRGB[str[a]], c1 = PRGB[str[Math.min(m - 1, a + 1)]];
      r[i] = rgb32(c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t);
    }
    RAMPS[key] = r;
    return r;
  }
  // 暗→明のパレット文字列から、段数の多いなめらかな階調＋ディザで色を選ぶ
  function RP(str, v, x, y, n) {
    n = n || 14;
    const r = mkRamp(str, n);
    let i = Math.floor(v * (n - 1) + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function col(c) { return typeof c === "string" ? PAL[c] : c; }
  function grain(g) { GRAIN = g; }
  function tex(fn) { TEX = fn; }
  function tag(t) { TAG = t; }
  function view(k, ox, oy) { K = k; OX0 = ox; OY0 = oy; }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function w2x(wx) { return (wx + 0.5) * K + OX0 - 0.5; }
  function w2y(wy) { return (wy + 0.5) * K + OY0 - 0.5; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(w2x(a - 0.5))), xb = Math.min(S - 2, Math.ceil(w2x(e + 0.5)));
    const ya = Math.max(1, Math.floor(w2y(b - 0.5))), yb = Math.min(S - 2, Math.ceil(w2y(f + 0.5)));
    const inv = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const wy = (y + 0.5 - OY0) * inv - 0.5;
      for (let x = xa; x <= xb; x++) {
        const wx = (x + 0.5 - OX0) * inv - 0.5;
        const dx = wx - OX - TX, dy = wy - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && over.indexOf(tg[i]) < 0) continue;
        const c = fn(lx, ly, x, y);
        if (c) { buf[i] = col(c); tg[i] = TAG; }
      }
    }
  }
  function tv(v, lx, ly, x, y) {
    if (GRAIN) v += (hs(x, y) - 0.5) * GRAIN;
    if (TEX) v += TEX(lx, ly, x, y);
    return v;
  }
  function dot(x, y, c) { shape(x - 0.5, y - 0.5, x + 0.5, y + 0.5, () => c); }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp.length === 1) return ramp;
      return RP(ramp, tv(-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d), lx, ly, x, y), x, y);
    }, over);
  }
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y, lx, ly);
    }, over);
  }
  // 縦向きの円柱（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const t = (lx - x + 0.5) / w;
      return RP(ramp, tv(1 - Math.abs(t - 0.32) * 1.5, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  function rrect(x, y, w, h, r, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      return RP(ramp, tv(0.62 - 0.3 * nx - 0.36 * ny, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  // 太さが変わる線／チューブ。c が文字列で2文字以上ならチューブ状に陰影、1文字ならベタ、関数ならそのまま
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    const px = -ddy / L, py = ddx / L;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      const dd = qx * qx + qy * qy;
      if (dd > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (c.length === 1) return c;
      const sn = (-(qx * px + qy * py)) / (r || 1);
      const lit = (-0.6 * px - 0.75 * py) * sn + 0.5 * Math.sqrt(Math.max(0, 1 - sn * sn));
      return RP(c, tv(0.18 + lit * 1.05, lx, ly, x, y), x, y);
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
  // 輪郭の外側にも載るきらめき（ハイビット用の細い十字）
  function glint(x, y, c) { post.push([x, y, c, 0]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(w2x(x)), Y = Math.round(w2y(y)), L = Math.round(r * K * 0.9);
    post.push([X, Y, c2 || c, 1]);
    post.push([X + 1, Y, c2 || c, 1]); post.push([X, Y + 1, c2 || c, 1]); post.push([X + 1, Y + 1, c2 || c, 1]);
    for (let k = 1; k <= L; k++) {
      const cc = k > L * 0.6 ? c : (c2 || c);
      post.push([X - k, Y, cc, 1]); post.push([X + 1 + k, Y, cc, 1]);
      post.push([X, Y - k, cc, 1]); post.push([X, Y + 1 + k, cc, 1]);
    }
  }
  // 画面座標（ピクセル単位）の細かい点
  function px(X, Y, c) { post.push([Math.round(X), Math.round(Y), c, 1]); }

  // 事前に描いておいた部品（レイヤー）を、ずらして重ねる
  function layer() { return { b: new Uint32Array(NP), t: new Uint8Array(NP), idx: null }; }
  function into(L) { if (L) { buf = L.b; tg = L.t; } else { buf = baseBuf; tg = baseTag; } }
  function blit(L, dx, dy) {
    if (!L.idx) { L.idx = []; for (let i = 0; i < NP; i++) if (L.b[i]) L.idx.push(i); }
    const ix = L.idx;
    for (let k = 0; k < ix.length; k++) {
      const i = ix[k], x = i % S + dx, y = ((i / S) | 0) + dy;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const j = y * S + x;
      curBuf[j] = L.b[i]; curTag[j] = L.t[i];
    }
  }

  // 細い線（針・煙・糸用）。wpx は画素幅（1か2）、c は色または fn(t,X,Y)
  function thin(x0, y0, x1, y1, wpx, c, over) {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.ceil(L * K * 1.3));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const X = Math.round(w2x(x0 + (x1 - x0) * t) - (wpx > 1 ? 0.5 : 0)), Y = Math.round(w2y(y0 + (y1 - y0) * t) - (wpx > 1 ? 0.5 : 0));
      const cc = col(typeof c === "function" ? c(t, X, Y) : c);
      if (!cc) continue;
      for (let dy = 0; dy < wpx; dy++) for (let dx = 0; dx < wpx; dx++) {
        const xx = X + dx, yy = Y + dy;
        if (xx < 1 || yy < 1 || xx > S - 2 || yy > S - 2) continue;
        const j = yy * S + xx;
        if (over && over.indexOf(tg[j]) < 0) continue;
        buf[j] = cc; tg[j] = TAG;
      }
    }
  }

  function flush() {
    const b = curBuf;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = b[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          const n = (b[i - 1] && curTag[i - 1] !== 250) ? b[i - 1] : (b[i + 1] && curTag[i + 1] !== 250) ? b[i + 1] : (b[i - S] && curTag[i - S] !== 250) ? b[i - S] : (b[i + S] && curTag[i + S] !== 250) ? b[i + S] : 0;
          if (n) {
            const r = n & 255, g = (n >> 8) & 255, bl = (n >> 16) & 255;
            c = rgb32(r * 0.26 + 22, g * 0.2 + 12, bl * 0.26 + 30);
          }
        }
        out32[i] = c;
      }
    }
    for (const q of post) {
      let x = q[0], y = q[1];
      if (q[3] === 0) { x = Math.round(w2x(x)); y = Math.round(w2y(y)); }
      if (x < 4 || y < 4 || x > S - 5 || y > S - 5) continue;
      out32[y * S + x] = col(q[2]);
      if (q[3] === 0) { out32[y * S + x + 1] = col(q[2]); out32[(y + 1) * S + x] = col(q[2]); out32[(y + 1) * S + x + 1] = col(q[2]); }
    }
    ctx.putImageData(img, 0, 0);
  }

  pal({
    a: "#3a1a10", b: "#c8481c", c: "#f27a22", d: "#ffa83a", e: "#ffd466", f: "#fff0a8", g: "#fffbe6",
    l: "#5a1a10", m: "#a8281c", n: "#e03a34", o: "#ff7a66",
    p: "#1c1620", q: "#3a3040", r: "#5c4e70",
    y: "#fff6c8", z: "#ffc860", U: "#ffffff"
  });
  view(2.45, 0.5, 3.3);
  const N = 48;
  const LX = 18, RX = 50, YT = 16, YB = 44;
  function statics() {
    tag(1);
    // 脚（黒い細脚）
    seg(24, 47, 15, 61, 1.5, 1.1, "pqr");
    seg(44, 47, 53, 61, 1.5, 1.1, "pqr");
    seg(34, 47, 34, 61, 1.6, 1.2, "pqr");
    seg(21, 55, 47, 55, 0.7, 0.7, "pqr");
    ell(14, 61, 2.6, 1.3, "pqr"); ell(53, 61, 2.6, 1.3, "pqr"); ell(34, 61, 2.6, 1.3, "pqr");
    // 台座の皿
    ell(34, 46, 19.5, 3.8, "pqrr");
    seg(15, 45.2, 53, 45.2, 0.2, 0.2, "r", [1]);
    seg(18, 46.8, 50, 46.8, 0.15, 0.15, "p", [1]);
  }
  function dynamics(f) {
    const ph = f * Math.PI * 2 / N;
    const pulse = 0.5 + 0.5 * Math.sin(ph - Math.PI / 2);
    const amp = pulse * 0.26;
    // 火袋（和紙）
    tag(2);
    shape(LX, YT, RX, YB, (lx, ly, x, y) => {
      const u = (lx - 34) / 16, dy = (ly - 30) / 14;
      let v = 1.02 - Math.sqrt(u * u * 0.95 + dy * dy * 0.55) + amp;
      v += (vn(lx * 3.2, ly * 3.2) - 0.5) * 0.07 + (hs(x, y) - 0.5) * 0.05;
      if (lx < 26 || lx > 42) v -= 0.08;
      return RP("bcdefg", cl(v, 0, 1), x, y);
    });
    // 炎のシルエット
    const fl = 1 + pulse * 1.4;
    ellf(34, 33, 2.5 + pulse * 0.6, 5.6 + fl, (nx, ny, d, x, y) => d < 0.4 ? "U" : RP("gfe", 0.7 - d * 0.3, x, y), [2]);
    // 骨組み
    for (const bx of [26, 42]) seg(bx, YT, bx, YB, 0.4, 0.4, "a", [2]);
    for (const bx of [18, 50]) seg(bx, YT, bx, YB, 0.45, 0.45, "l", [2]);
    // 周りの光のにじみ（細かい粒）
    if (pulse > 0.15) {
      const x0 = Math.floor(w2x(LX - 7)), x1 = Math.ceil(w2x(RX + 7)), y0 = Math.floor(w2y(YT - 5)), y1 = Math.ceil(w2y(YB + 5));
      for (let y = Math.max(1, y0); y <= Math.min(S - 2, y1); y++) {
        for (let x = Math.max(1, x0); x <= Math.min(S - 2, x1); x++) {
          const i = y * S + x;
          if (buf[i]) continue;
          const wx = (x + 0.5 - OX0) / K - 0.5, wy = (y + 0.5 - OY0) / K - 0.5;
          const dx = Math.max(Math.abs(wx - 34) - 9, 0), dy = Math.max(Math.abs(wy - 30) - 7, 0);
          const d = Math.max(0, Math.hypot(dx, dy) - 7);
          if (d > 6.5 || wy > 46) continue;
          const dens = pulse * (1 - d / 6.5) * 0.5;
          if (BAY[(y & 3) * 4 + (x & 3)] / 16 < dens) { buf[i] = col(d < 2.2 ? "f" : "y"); tg[i] = 250; }
        }
      }
    }
  }
  function fronts() {
    tag(3);
    // 上下の赤い帯
    const band = (y0) => {
      shape(LX - 1, y0, RX + 1, y0 + 2.6, (lx, ly, x, y) => RP("lmno", 0.9 - (ly - y0) / 2.6 * 0.85 + (vn(lx * 3, ly * 3) - 0.5) * 0.06, x, y));
    };
    band(14); band(42);
    seg(LX - 1, 14.3, RX + 1, 14.3, 0.18, 0.18, "o");
    // 笠（二段）
    tag(4);
    poly([[LX - 2, 14], [RX + 2, 14], [RX - 3, 9], [LX + 3, 9]], (lx, ly, x, y) => RP("lmno", cl(0.9 - (lx - 18) / 36 * 0.7 - (ly - 9) * 0.03 + (vn(lx * 3, ly * 3) - 0.5) * 0.06, 0, 1), x, y));
    poly([[LX + 3, 9], [RX - 3, 9], [RX - 8, 6], [LX + 8, 6]], (lx, ly, x, y) => RP("lmno", cl(0.8 - (lx - 21) / 30 * 0.6 + (vn(lx * 3, ly * 3) - 0.5) * 0.06, 0, 1), x, y));
    seg(LX + 5, 10, 30, 7, 0.35, 0.35, "o", [4]);
    ell(34, 5, 1.9, 1.9, "lmno");
    ell(33.4, 4.4, 0.7, 0.5, "o", [4]);
  }


  function reset() { TAG = 0; GRAIN = 0; TEX = null; xf(0, 0, 0, 0, 0); }
  reset();
  buf = baseBuf; tg = baseTag;
  statics();
  reset();
  const frontIdx = [];
  if (typeof fronts === "function") {
    buf = frontBuf; tg = new Uint8Array(NP);
    fronts();
    reset();
    for (let i = 0; i < NP; i++) if (frontBuf[i]) frontIdx.push(i);
  }

  const baseIdx = [];
  for (let i = 0; i < NP; i++) if (baseBuf[i]) baseIdx.push(i);

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf = curBuf; tg = curTag;
    post.length = 0;
    if (typeof backs === "function") {
      curBuf.fill(0); curTag.fill(0);
      reset();
      backs(f);
      for (let k = 0; k < baseIdx.length; k++) { const i = baseIdx[k]; curBuf[i] = baseBuf[i]; curTag[i] = baseTag[i]; }
    } else {
      curBuf.set(baseBuf); curTag.set(baseTag);
    }
    reset();
    dynamics(f);
    for (let k = 0; k < frontIdx.length; k++) curBuf[frontIdx[k]] = frontBuf[frontIdx[k]];
    flush();
    return canvas;
  };
})();
return hina_bonbori_hi;
},
function(){
const koinobori_hi = (() => {
  // 鯉のぼり　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], pxl = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.38; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  const FB = { d: fb, gl: new Uint8Array(size * size) };
  let SS = 1, OYY = 0;
  function setScale(s, oy) { SS = s; OYY = oy || 0; }
  function wxy(x, y) { return [34 + (x - 34) * SS, 34 + (y - 34) * SS + OYY]; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((34 + (x0 - 34) * SS) * Z)), xb = Math.min(size - 2, Math.ceil((34 + (x1 - 34) * SS) * Z));
    const ya = Math.max(1, Math.floor((34 + (y0 - 34) * SS + OYY) * Z)), yb = Math.min(size - 2, Math.ceil((34 + (y1 - 34) * SS + OYY) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn(34 + ((x + 0.5) / Z - 34) / SS, 34 + ((y + 0.5) / Z - OYY - 34) / SS, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 筒（円柱）を点で描く。ramp=暗→明、tex(x,y,lx,ly)=明るさの補正
  function tube(L, x0, y0, x1, y1, r0, r1, rc, tex, dd) {
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(t, s, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.06 : dd));
  }
  // 球・楕円体を点で描く
  function ball(L, cx, cy, rx, ry, rc, tex, dd) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(nx, ny, nz, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.07 : dd));
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)・拡縮(sx,sy)して重ねる。cx,cyは回転の支点(設計座標)
  function blit(L, a, cx, cy, tx, ty, band, bw, sxs, sys) {
    cx *= Z; cy *= Z;
    sxs = sxs || 1; sys = sys || 1;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sxs, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sys;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + (dx * ca + dy * sa) / sxs), sy = Math.floor(cy + (-dx * sa + dy * ca) / sys);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 1 || dy >= size - 1) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 1 || dx >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 列ごとに縦へずらして重ねる（波打ちや吹き流し用）。dyFn(元の列)→ずらす画素数
  function blitCols(L, dyFn, tx, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const dx = sx + tx, sh = dyFn(sx);
      if (dx < 1 || dx >= size - 1) continue;
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const si = sy * size + sx, c = L.d[si], dy = sy + sh;
        if (!c || dy < 1 || dy >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  // 輪郭の外に直接置く点（湯気・煙・火花など）。設計座標で指定
  function pp(lx, ly, c) { pxl.push([Math.round(lx * Z), Math.round(ly * Z), c]); }
  // やわらかい煙のかたまり。rc は暗→明
  function puff(lx, ly, r, rc, k) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (d > 0.55 && B4[y & 3][x & 3] / 16 < (d - 0.55) * 1.6) continue;
        pxl.push([x, y, pick(rc, lt(nx, ny, Math.sqrt(1 - d)) * (k === undefined ? 1 : k), x, y, 0.1)]);
      }
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const q of pxl) put(q[0], q[1], q[2]);
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }
  function frameBegin() { fb.fill(0); post.length = 0; pxl.length = 0; }
  const sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cGold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const cMetal = ramp(["#23253a", "#4d5168", "#8a90a8", "#c6cbdc", "#f6f8ff"], 12);
  const cWood = ramp(["#2a1408", "#5a3118", "#8c5a2b", "#bd8548", "#e3b26f", "#f8dfa8"], 14);
  const cRed = ramp(["#260410", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff7a62", "#ffc2ae"], 14);
  const cWhite = ramp(["#8d8aa6", "#bdbbd2", "#e6e4f2", "#fbfaff", "#ffffff"], 10);
  const cBlack = ramp(["#07050c", "#15101e", "#262033", "#3d3550", "#5f5778", "#9890b0"], 12);
  const cInk = hex("#120a1c");
  // 木目：lx,ly から 0〜1 の縞を返す
  function grain(lx, ly, f, w) { return Math.sin(ly * f + fbm(lx * 0.3, ly * 0.8) * (w || 6)) * 0.5 + 0.5; }
  // 輪郭なしの発光する玉（火・光）。rc は暗→明。中心ほど明るい
  function pball(lx, ly, r, rc) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        pxl.push([x, y, pick(rc, 1 - Math.sqrt(d) * 0.95 - (ny > 0 ? ny * 0.06 : 0), x, y, 0.09)]);
      }
    }
  }
  // 画素座標の線。cs は 始点→終点 の色の並び
  function pline(x0, y0, x1, y1, cs) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pxl.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), cs[Math.min(cs.length - 1, Math.floor(t * cs.length))]]);
    }
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  // 回転させた多角形。fn には回転前の座標が渡される
  function rpoly(L, p, cx, cy, a, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    poly(L, p.map((q) => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]), (wx, wy, x, y) => {
      const dx = wx - cx, dy = wy - cy;
      return fn(cx + dx * ca + dy * sa, cy - dx * sa + dy * ca, x, y);
    });
  }
  function clearL(L) { L.d.fill(0); L.gl.fill(0); }

  const N = 48;
  const inkC = cInk, eyeW = ramp(["#aeb2c8", "#eef0fa", "#ffffff"], 5);

  function carpLayer(x0, yc, Ln, hw, body, belly, fin, off) {
    const Lr = mk();
    const hwAt = (t) => hw * (t < 0.06 ? 0.84 + t * 2.6 : 1 - 0.8 * sm(0.2, 0.9, t));
    // 尾びれ
    const bx = x0 + Ln * 0.9;
    poly(Lr, [[bx - 2, yc - 1.4], [bx + 6.5, yc - 6.4], [bx + 4.2, yc], [bx + 6.5, yc + 6.4], [bx - 2, yc + 1.4]], (lx, ly, x, y) => {
      const dx = lx - (bx - 2), dy = ly - yc, ang = Math.atan2(dy, dx), d = Math.hypot(dx, dy);
      let v = 0.32 + d * 0.05 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.1;
      if (Math.abs(Math.sin(ang * 9 + 0.3)) < 0.22) v -= 0.17;
      GK = 2;
      return pick(fin, v, x, y, 0.08);
    });
    // 背びれ
    const dx0 = x0 + Ln * 0.3;
    poly(Lr, [[dx0, yc - hw * 0.9], [dx0 + 3, yc - hw - 4], [dx0 + 11, yc - hw - 1.4], [dx0 + 11, yc - hw * 0.5]], (lx, ly, x, y) => {
      const d = Math.hypot(lx - dx0, ly - (yc - hw));
      let v = 0.3 + d * 0.035;
      if (Math.abs(Math.sin(Math.atan2(ly - (yc - hw + 1), lx - dx0) * 10)) < 0.2) v -= 0.14;
      return pick(fin, v, x, y, 0.08);
    });
    // 胴体
    area(Lr, x0, yc - hw - 1, x0 + Ln * 0.93, yc + hw + 1, (lx, ly, x, y) => {
      const t = (lx - x0) / Ln;
      if (t < 0) return 0;
      const h = hwAt(t), rel = (ly - yc) / h;
      if (rel <= -1 || rel >= 1) return 0;
      const nz = Math.sqrt(1 - rel * rel);
      let v = lt(-0.1 - t * 0.2, rel, nz) * 0.95 + (fbm(x * 0.12, y * 0.12) - 0.5) * 0.06;
      const sc = 1.75, row = Math.floor((ly - yc) / (sc * 0.62)), px = lx / sc + (row & 1) * 0.5;
      const fx = px - Math.floor(px), fy = (ly - yc) / (sc * 0.62) - row;
      const e = Math.hypot(fx - 0.5, fy * 0.8 - 0.1);
      if (t > 0.13 && t < 0.88) { if (e > 0.5) v -= 0.17; else if (e < 0.26 && fy < 0.45) v += 0.09; }
      GK = 1;
      if (rel > 0.42 + 0.06 * Math.sin(lx * 0.8)) return pick(belly, 0.35 + 0.5 * (1 - rel) + (v - 0.5) * 0.4, x, y, 0.07);
      return pick(body, v, x, y, 0.07);
    });
    // えら
    cap(Lr, x0 + 10.6, yc - hw * 0.72, x0 + 9.2, yc + hw * 0.55, 0.6, 0.6, (nx, ny, nz, t, s, lx, ly, x, y) => pick(body, 0.12 + 0.1 * s, x, y));
    // 胸びれ
    poly(Lr, [[x0 + 12, yc + hw * 0.3], [x0 + 18, yc + hw * 0.7 + 2.6], [x0 + 13.5, yc + hw * 0.3 + 3.8]], (lx, ly, x, y) => {
      const d = Math.hypot(lx - x0 - 12, ly - yc - hw * 0.3);
      return pick(fin, 0.3 + d * 0.06 + (Math.abs(Math.sin(Math.atan2(ly - yc - hw * 0.3, lx - x0 - 12) * 12)) < 0.2 ? -0.12 : 0), x, y, 0.08);
    });
    // 目
    const ex = x0 + 5, ey = yc - hw * 0.22;
    ball(Lr, ex, ey, 2.7, 2.7, cGold, () => 0.05);
    ball(Lr, ex, ey, 2.1, 2.1, eyeW, (nx, ny, nz) => 0);
    ell(Lr, ex + 0.35, ey + 0.2, 1.35, 1.4, (nx, ny, nz) => (nx < -0.3 && ny < -0.3 ? eyeW[2] : inkC));
    // 口の輪
    ball(Lr, x0 - 0.2, yc, 1.9, hw * 1.0, cGold, (nx, ny) => 0.1 - Math.abs(ny) * 0.1);
    ell(Lr, x0 + 0.5, yc, 0.9, hw * 0.82, () => inkC);
    return fin_(Lr);
  }
  function fin_(L) { return fin(L); }

  const carps = [
    carpLayer(15, 24, 44, 5.6, ramp(["#05040a", "#100d18", "#1d1a2a", "#2e2a42", "#4d4968", "#8a88a6"], 14), ramp(["#7c7894", "#aeabc4", "#dcdaea", "#f4f3fa"], 8), ramp(["#171424", "#3a3550", "#6e6a88", "#a4a2bc"], 10), 0),
    carpLayer(15, 37, 42, 5.0, ramp(["#4a0612", "#7d0f22", "#b3182b", "#dc2c37", "#f4564a", "#ff9680"], 14), ramp(["#d8a28c", "#f4cdb8", "#ffe9da", "#fff7ee"], 8), ramp(["#7a0f22", "#c0202f", "#f0503f", "#ff9a80"], 10), 0.35),
    carpLayer(15, 50, 40, 4.4, ramp(["#0a1636", "#14275e", "#1f4496", "#3169c8", "#5e97ee", "#a6ccff"], 14), ramp(["#7ea2cf", "#b4d0ee", "#e2f0fc", "#f8fcff"], 8), ramp(["#102252", "#2250a8", "#5a92e6", "#a0c8ff"], 10), 0.7)
  ];
  const carpInfo = [[15, 24, 44, 0], [15, 37, 42, 0.35], [15, 50, 40, 0.7]];

  // 竿
  const pole = mk();
  tube(pole, 10.5, 11, 10.5, 60.5, 1.7, 1.7, cMetal, (t, s, lx, ly, x, y) => (h2(x >> 1, y) - 0.5) * 0.05);
  for (const ky of [20, 34, 48]) tube(pole, 8.7, ky, 12.3, ky, 0.7, 0.7, cGold, () => 0);
  area(pole, 7, 60, 14, 63, (lx, ly, x, y) => {
    const d = rr(lx, ly, 7, 60.2, 14, 62.8, 1.0);
    if (d > 0) return 0;
    return pick(cMetal, 0.75 - (ly - 60) * 0.25 - (lx - 7) * 0.02, x, y, 0.07);
  });
  // 吊り環
  for (const c of carpInfo) tube(pole, 12, c[1], 14.6, c[1], 0.55, 0.55, cGold, () => 0);
  fin(pole);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    blit(pole, 0, 0, 0, 0, 0);
    for (let k = 0; k < 3; k++) {
      const [x0, yc, Ln, off] = carpInfo[k];
      blitCols(carps[k], (sx) => {
        const u = cl(((sx + 0.5) / Z - x0) / Ln, 0, 1.2);
        return Math.round(Z * 3.4 * Math.pow(u, 1.15) * Math.sin(u * 7.0 - ph + off));
      }, 0, undefined, undefined);
    }
    // 矢車
    const hx = 10.5, hy = 10.2;
    for (let k = 0; k < 8; k++) {
      const a = ph + k * Math.PI / 4, b = a + 0.62, rc = k & 1 ? cGold : cMetal;
      const ax = hx + 6.8 * Math.cos(a), ay = hy + 6.8 * Math.sin(a), bx = hx + 6.8 * Math.cos(b), by = hy + 6.8 * Math.sin(b);
      poly(FB, [[hx, hy], [ax, ay], [bx, by]], (lx, ly, x, y) => {
        const d = Math.hypot(lx - hx, ly - hy) / 6.8, side = ((lx - hx) * (ay - hy) - (ly - hy) * (ax - hx)) / (6.8 * 6.8 * 0.6);
        return pick(rc, 0.25 + d * 0.35 + cl(side, -0.3, 0.3) * 0.7 + (k & 1 ? 0.05 : 0), x, y, 0.08);
      });
    }
    ball(FB, hx, hy, 2.4, 2.4, cGold, () => 0.08);
    ell(FB, hx - 0.7, hy - 0.8, 0.7, 0.6, () => cGold[11]);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return koinobori_hi;
},
function(){
const origami_kabuto_hi = (() => {
  // 折り紙のかぶと　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], pxl = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.38; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  const FB = { d: fb, gl: new Uint8Array(size * size) };
  let SS = 1, OYY = 0;
  function setScale(s, oy) { SS = s; OYY = oy || 0; }
  function wxy(x, y) { return [34 + (x - 34) * SS, 34 + (y - 34) * SS + OYY]; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((34 + (x0 - 34) * SS) * Z)), xb = Math.min(size - 2, Math.ceil((34 + (x1 - 34) * SS) * Z));
    const ya = Math.max(1, Math.floor((34 + (y0 - 34) * SS + OYY) * Z)), yb = Math.min(size - 2, Math.ceil((34 + (y1 - 34) * SS + OYY) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn(34 + ((x + 0.5) / Z - 34) / SS, 34 + ((y + 0.5) / Z - OYY - 34) / SS, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 筒（円柱）を点で描く。ramp=暗→明、tex(x,y,lx,ly)=明るさの補正
  function tube(L, x0, y0, x1, y1, r0, r1, rc, tex, dd) {
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(t, s, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.06 : dd));
  }
  // 球・楕円体を点で描く
  function ball(L, cx, cy, rx, ry, rc, tex, dd) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(nx, ny, nz, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.07 : dd));
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)・拡縮(sx,sy)して重ねる。cx,cyは回転の支点(設計座標)
  function blit(L, a, cx, cy, tx, ty, band, bw, sxs, sys) {
    cx *= Z; cy *= Z;
    sxs = sxs || 1; sys = sys || 1;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sxs, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sys;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + (dx * ca + dy * sa) / sxs), sy = Math.floor(cy + (-dx * sa + dy * ca) / sys);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 1 || dy >= size - 1) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 1 || dx >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 列ごとに縦へずらして重ねる（波打ちや吹き流し用）。dyFn(元の列)→ずらす画素数
  function blitCols(L, dyFn, tx, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const dx = sx + tx, sh = dyFn(sx);
      if (dx < 1 || dx >= size - 1) continue;
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const si = sy * size + sx, c = L.d[si], dy = sy + sh;
        if (!c || dy < 1 || dy >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  // 輪郭の外に直接置く点（湯気・煙・火花など）。設計座標で指定
  function pp(lx, ly, c) { pxl.push([Math.round(lx * Z), Math.round(ly * Z), c]); }
  // やわらかい煙のかたまり。rc は暗→明
  function puff(lx, ly, r, rc, k) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (d > 0.55 && B4[y & 3][x & 3] / 16 < (d - 0.55) * 1.6) continue;
        pxl.push([x, y, pick(rc, lt(nx, ny, Math.sqrt(1 - d)) * (k === undefined ? 1 : k), x, y, 0.1)]);
      }
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const q of pxl) put(q[0], q[1], q[2]);
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }
  function frameBegin() { fb.fill(0); post.length = 0; pxl.length = 0; }
  const sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cGold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const cMetal = ramp(["#23253a", "#4d5168", "#8a90a8", "#c6cbdc", "#f6f8ff"], 12);
  const cWood = ramp(["#2a1408", "#5a3118", "#8c5a2b", "#bd8548", "#e3b26f", "#f8dfa8"], 14);
  const cRed = ramp(["#260410", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff7a62", "#ffc2ae"], 14);
  const cWhite = ramp(["#8d8aa6", "#bdbbd2", "#e6e4f2", "#fbfaff", "#ffffff"], 10);
  const cBlack = ramp(["#07050c", "#15101e", "#262033", "#3d3550", "#5f5778", "#9890b0"], 12);
  const cInk = hex("#120a1c");
  // 木目：lx,ly から 0〜1 の縞を返す
  function grain(lx, ly, f, w) { return Math.sin(ly * f + fbm(lx * 0.3, ly * 0.8) * (w || 6)) * 0.5 + 0.5; }
  // 輪郭なしの発光する玉（火・光）。rc は暗→明。中心ほど明るい
  function pball(lx, ly, r, rc) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        pxl.push([x, y, pick(rc, 1 - Math.sqrt(d) * 0.95 - (ny > 0 ? ny * 0.06 : 0), x, y, 0.09)]);
      }
    }
  }
  // 画素座標の線。cs は 始点→終点 の色の並び
  function pline(x0, y0, x1, y1, cs) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pxl.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), cs[Math.min(cs.length - 1, Math.floor(t * cs.length))]]);
    }
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  // 回転させた多角形。fn には回転前の座標が渡される
  function rpoly(L, p, cx, cy, a, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    poly(L, p.map((q) => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]), (wx, wy, x, y) => {
      const dx = wx - cx, dy = wy - cy;
      return fn(cx + dx * ca + dy * sa, cy - dx * sa + dy * ca, x, y);
    });
  }
  function clearL(L) { L.d.fill(0); L.gl.fill(0); }

  const N = 48;
  const navy = ramp(["#050a1e", "#0e1a46", "#1a3680", "#2c5cbc", "#5890ea", "#aacdff"], 16);
  const gold = cGold;
  const fib = (lx, ly) => (vn(lx * 5, ly * 0.7) - 0.5) * 0.05 + (h2(lx * 9, ly * 9) - 0.5) * 0.02;
  const K = mk();
  // 左右の角（折り紙の角）
  poly(K, [[7, 47], [12, 9], [27, 40]], (lx, ly, x, y) => {
    const lit = (lx - 12) * 21 < (ly - 9) * 8;
    return pick(navy, (lit ? 0.7 : 0.46) + (1 - (ly - 9) / 38) * 0.1 + fib(lx, ly), x, y, 0.07);
  });
  poly(K, [[61, 47], [56, 9], [41, 40]], (lx, ly, x, y) => {
    const lit = (lx - 56) * 21 > -(ly - 9) * 8;
    return pick(navy, (lit ? 0.36 : 0.52) + (1 - (ly - 9) / 38) * 0.08 + fib(lx, ly), x, y, 0.07);
  });
  tube(K, 12, 9, 7, 47, 0.6, 0.6, gold, () => 0.05); tube(K, 56, 9, 61, 47, 0.6, 0.6, gold, () => -0.12);
  // 兜の鉢（三角のドーム）
  poly(K, [[11, 47], [34, 15], [57, 47]], (lx, ly, x, y) => {
    const left = lx < 34;
    let v = left ? 0.8 - (ly - 15) * 0.012 : 0.3 + (ly - 15) * 0.0 + (1 - (ly - 15) / 32) * 0.12;
    // 二次の折り目の面
    const f1 = left ? (lx < 34 - (ly - 15) * 0.6 ? -0.1 : 0.05) : (lx > 34 + (ly - 15) * 0.45 ? -0.04 : 0.07);
    return pick(navy, v + f1 + fib(lx, ly), x, y, 0.07);
  });
  tube(K, 34, 15, 34, 46, 0.34, 0.34, navy, () => -0.55);
  tube(K, 34, 15, 20, 46, 0.3, 0.3, navy, () => -0.45); tube(K, 34, 15, 48, 46, 0.3, 0.3, navy, () => -0.55);
  tube(K, 33.4, 16, 19.4, 46, 0.18, 0.18, navy, () => 0.3);
  tube(K, 34, 15, 11, 47, 0.7, 0.7, gold, (t, s) => 0.08 - s * 0.1 + (GK = 1, 0));
  tube(K, 34, 15, 57, 47, 0.7, 0.7, gold, (t, s) => -0.14 - s * 0.1 + (GK = 1, 0));
  // 金の前立て
  poly(K, [[34, 26], [38.5, 33], [34, 41], [29.5, 33]], (lx, ly, x, y) => {
    GK = 1;
    const left = lx < 34, up = ly < 33;
    return pick(gold, (left ? 0.78 : 0.5) + (up ? 0.06 : -0.06) + (vn(lx * 6, ly * 6) - 0.5) * 0.05, x, y, 0.06);
  });
  tube(K, 34, 26, 34, 41, 0.22, 0.22, gold, () => -0.35); tube(K, 29.5, 33, 38.5, 33, 0.2, 0.2, gold, () => -0.3);
  // 下の折り返し（金の帯）
  poly(K, [[5, 50], [10, 44], [58, 44], [63, 50], [57, 57], [11, 57]], (lx, ly, x, y) => {
    GK = 1;
    let v = 0.98 - (ly - 44) * 0.065;
    if (lx < 34) v += 0.05;
    if (ly < 45.2) v += 0.06;
    if (ly > 55.4) v -= 0.2;
    if (Math.abs(ly - 50 - (lx < 34 ? (34 - lx) * 0.0 : 0)) < 0.35) v -= 0.18;
    return pick(gold, v + (vn(lx * 4, ly * 5) - 0.5) * 0.05, x, y, 0.06);
  });
  tube(K, 34, 44, 34, 57, 0.3, 0.3, gold, () => -0.45);
  tube(K, 10, 44, 11, 57, 0.25, 0.25, gold, () => -0.3); tube(K, 58, 44, 57, 57, 0.25, 0.25, gold, () => -0.4);
  fin(K);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const sw = 0.05 * Math.sin(ph), by = Math.round(0.7 * Z * Math.sin(ph * 2));
    blit(K, sw, 34, 57, 0, by);
    // 中央の折り目に沿って白い光がすっと走る
    const p = t / 40;
    if (p < 1) {
      const gy = 43 - p * 27;
      for (let j = 0; j < 16; j++) {
        const py = Math.round(gy * Z) + j, wy = py / Z;
        if (wy < 15.5 || wy > 46) continue;
        const half = Math.max(0.4, (wy - 15) / 31 * 3.2) * Z * 0.5 * (j < 4 ? 0.7 : 1);
        const px0 = Math.round(34 * Z - (py - 57 * Z) * sw);
        for (let dx = -Math.floor(half); dx <= Math.floor(half); dx++) {
          const i = (py + by) * size + px0 + dx;
          if (!fb[i]) continue;
          fb[i] = j < 4 ? hex("#ffffff") : j < 9 ? hex("#cfe6ff") : hex("#8fbaf4");
        }
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return origami_kabuto_hi;
},
function(){
const teruteru_bozu_hi = (() => {
  // てるてる坊主　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], pxl = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.38; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  const FB = { d: fb, gl: new Uint8Array(size * size) };
  let SS = 1, OYY = 0;
  function setScale(s, oy) { SS = s; OYY = oy || 0; }
  function wxy(x, y) { return [34 + (x - 34) * SS, 34 + (y - 34) * SS + OYY]; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((34 + (x0 - 34) * SS) * Z)), xb = Math.min(size - 2, Math.ceil((34 + (x1 - 34) * SS) * Z));
    const ya = Math.max(1, Math.floor((34 + (y0 - 34) * SS + OYY) * Z)), yb = Math.min(size - 2, Math.ceil((34 + (y1 - 34) * SS + OYY) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn(34 + ((x + 0.5) / Z - 34) / SS, 34 + ((y + 0.5) / Z - OYY - 34) / SS, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 筒（円柱）を点で描く。ramp=暗→明、tex(x,y,lx,ly)=明るさの補正
  function tube(L, x0, y0, x1, y1, r0, r1, rc, tex, dd) {
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(t, s, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.06 : dd));
  }
  // 球・楕円体を点で描く
  function ball(L, cx, cy, rx, ry, rc, tex, dd) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(nx, ny, nz, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.07 : dd));
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)・拡縮(sx,sy)して重ねる。cx,cyは回転の支点(設計座標)
  function blit(L, a, cx, cy, tx, ty, band, bw, sxs, sys) {
    cx *= Z; cy *= Z;
    sxs = sxs || 1; sys = sys || 1;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sxs, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sys;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + (dx * ca + dy * sa) / sxs), sy = Math.floor(cy + (-dx * sa + dy * ca) / sys);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 1 || dy >= size - 1) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 1 || dx >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 列ごとに縦へずらして重ねる（波打ちや吹き流し用）。dyFn(元の列)→ずらす画素数
  function blitCols(L, dyFn, tx, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const dx = sx + tx, sh = dyFn(sx);
      if (dx < 1 || dx >= size - 1) continue;
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const si = sy * size + sx, c = L.d[si], dy = sy + sh;
        if (!c || dy < 1 || dy >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  // 輪郭の外に直接置く点（湯気・煙・火花など）。設計座標で指定
  function pp(lx, ly, c) { pxl.push([Math.round(lx * Z), Math.round(ly * Z), c]); }
  // やわらかい煙のかたまり。rc は暗→明
  function puff(lx, ly, r, rc, k) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (d > 0.55 && B4[y & 3][x & 3] / 16 < (d - 0.55) * 1.6) continue;
        pxl.push([x, y, pick(rc, lt(nx, ny, Math.sqrt(1 - d)) * (k === undefined ? 1 : k), x, y, 0.1)]);
      }
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const q of pxl) put(q[0], q[1], q[2]);
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }
  function frameBegin() { fb.fill(0); post.length = 0; pxl.length = 0; }
  const sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cGold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const cMetal = ramp(["#23253a", "#4d5168", "#8a90a8", "#c6cbdc", "#f6f8ff"], 12);
  const cWood = ramp(["#2a1408", "#5a3118", "#8c5a2b", "#bd8548", "#e3b26f", "#f8dfa8"], 14);
  const cRed = ramp(["#260410", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff7a62", "#ffc2ae"], 14);
  const cWhite = ramp(["#8d8aa6", "#bdbbd2", "#e6e4f2", "#fbfaff", "#ffffff"], 10);
  const cBlack = ramp(["#07050c", "#15101e", "#262033", "#3d3550", "#5f5778", "#9890b0"], 12);
  const cInk = hex("#120a1c");
  // 木目：lx,ly から 0〜1 の縞を返す
  function grain(lx, ly, f, w) { return Math.sin(ly * f + fbm(lx * 0.3, ly * 0.8) * (w || 6)) * 0.5 + 0.5; }
  // 輪郭なしの発光する玉（火・光）。rc は暗→明。中心ほど明るい
  function pball(lx, ly, r, rc) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        pxl.push([x, y, pick(rc, 1 - Math.sqrt(d) * 0.95 - (ny > 0 ? ny * 0.06 : 0), x, y, 0.09)]);
      }
    }
  }
  // 画素座標の線。cs は 始点→終点 の色の並び
  function pline(x0, y0, x1, y1, cs) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pxl.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), cs[Math.min(cs.length - 1, Math.floor(t * cs.length))]]);
    }
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  // 回転させた多角形。fn には回転前の座標が渡される
  function rpoly(L, p, cx, cy, a, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    poly(L, p.map((q) => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]), (wx, wy, x, y) => {
      const dx = wx - cx, dy = wy - cy;
      return fn(cx + dx * ca + dy * sa, cy - dx * sa + dy * ca, x, y);
    });
  }
  function clearL(L) { L.d.fill(0); L.gl.fill(0); }

  const N = 48;
  const cloth = ramp(["#7b7894", "#a9a7c4", "#d3d1e6", "#f1f0fb", "#ffffff"], 14);
  const cord = ramp(["#5a3118", "#8c5a2b", "#bd8548", "#f1cf92"], 8);
  const px = 34, py = 5;
  // 頭・リボン・吊りひも（ひとかたまりで揺れる）
  const H = mk();
  tube(H, 34, 6, 34, 15, 0.6, 0.6, cord, (t, s, lx, ly, x, y) => ((Math.floor(ly * 2.2) & 1) ? 0.08 : -0.08));
  ball(H, 34, 5, 1.9, 1.9, cord, () => 0);
  ell(H, 34, 5, 0.9, 0.9, () => cord[0]);
  // 頭
  ball(H, 34, 24, 11, 10.5, cloth, (nx, ny, nz, lx, ly, x, y) => (fbm(x * 0.15, y * 0.15) - 0.5) * 0.09 + (h2(x, y) - 0.5) * 0.025);
  // 頭のしわ（首元のたるみ）
  tube(H, 27, 31, 30, 33.2, 0.35, 0.3, cloth, () => -0.3);
  tube(H, 41, 31, 38, 33.2, 0.35, 0.3, cloth, () => -0.3);
  // ほっぺ・目・口
  for (const cx of [25.2, 42.8]) ball(H, cx, 28, 2.5, 1.6, ramp(["#ffb0a4", "#ff8f86"], 4), () => 0);
  for (const ex of [29, 39]) {
    ell(H, ex, 25.6, 1.45, 1.9, (nx, ny, nz) => cInk);
    ell(H, ex - 0.45, 24.8, 0.5, 0.55, () => cWhite[4]);
  }
  tube(H, 31.6, 30, 34, 31.3, 0.32, 0.32, cBlack, () => -0.2); tube(H, 34, 31.3, 36.4, 30, 0.32, 0.32, cBlack, () => -0.2);
  // 赤いリボン
  ball(H, 34, 35, 8.6, 2.8, cRed, (nx, ny) => (Math.abs(Math.sin((nx * 8.6) * 1.2)) < 0.12 ? -0.1 : 0));
  poly(H, [[34, 36], [24, 32], [24.5, 41], [33, 38]], (lx, ly, x, y) => pick(cRed, 0.35 + (lx - 24) * 0.03 + (ly < 36 ? 0.05 : -0.05), x, y, 0.07));
  poly(H, [[34, 36], [44, 32], [43.5, 41], [35, 38]], (lx, ly, x, y) => pick(cRed, 0.7 - (lx - 34) * 0.04 + (ly < 36 ? 0.05 : -0.05), x, y, 0.07));
  tube(H, 33, 38, 29, 48, 1.1, 0.7, cRed, () => -0.05); tube(H, 35, 38, 40, 47, 1.1, 0.7, cRed, () => -0.2);
  ball(H, 34, 36.5, 2.2, 2.2, cRed, () => 0.05);
  fin(H);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const ang = 0.13 * Math.sin(ph), ca = Math.cos(ang), sa = Math.sin(ang);
    const swayL = 1.3 * Math.sin(ph * 2 + 1.0), swayR = 1.3 * Math.sin(ph * 2 + 3.2);
    const R = (x, y) => { const dx = x - px, dy = y - py; return [px + dx * ca - dy * sa, py + dx * sa + dy * ca]; };
    // すそ（ひらひら）
    const pts = [[28, 34], [22 + swayL * 0.5, 44], [15 + swayL, 55]];
    for (let k = 0; k <= 38; k++) {
      const hx = 15.5 + k;
      const lobe = 2.4 * Math.abs(Math.sin(k * 0.55 + 0.4)), wave = 1.4 * Math.sin(k * 0.42 - ph * 2);
      pts.push([hx + (k < 19 ? swayL : swayR) * 0.4, 55.2 + lobe + wave]);
    }
    pts.push([53 + swayR, 55], [46 + swayR * 0.5, 44], [40, 34]);
    poly(FB, pts.map((p) => R(p[0], p[1])), (wx, wy, x, y) => {
      const dx = wx - px, dy = wy - py, lx = px + dx * ca + dy * sa, ly = py - dx * sa + dy * ca;
      const fold = Math.cos((lx - 34) * 0.62 + 0.5 * Math.sin(ly * 0.2));
      let v = 0.5 + 0.28 * fold - (ly - 34) * 0.0035;
      if (lx > 40) v -= 0.1; if (lx < 26) v += 0.04;
      if (ly < 40) v -= 0.2 * (40 - ly) / 6;
      v += (fbm(x * 0.1, y * 0.18) - 0.5) * 0.08 + (h2(x, y) - 0.5) * 0.02;
      // ひだの谷
      for (const fx of [-11, -4, 4, 11]) {
        const lineX = 34 + fx * 0.35 + (ly - 40) / 15 * fx * 1.2 * 0.5;
        if (Math.abs(lx - lineX) < 0.35 && ly > 39) v -= 0.16;
      }
      return pick(cloth, v, x, y, 0.07);
    });
    blit(H, ang, px, py, 0, 0);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return teruteru_bozu_hi;
},
function(){
const tanabata_bamboo_hi = (() => {
  // 七夕の笹飾り　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], pxl = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.38; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  const FB = { d: fb, gl: new Uint8Array(size * size) };
  let SS = 1, OYY = 0;
  function setScale(s, oy) { SS = s; OYY = oy || 0; }
  function wxy(x, y) { return [34 + (x - 34) * SS, 34 + (y - 34) * SS + OYY]; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((34 + (x0 - 34) * SS) * Z)), xb = Math.min(size - 2, Math.ceil((34 + (x1 - 34) * SS) * Z));
    const ya = Math.max(1, Math.floor((34 + (y0 - 34) * SS + OYY) * Z)), yb = Math.min(size - 2, Math.ceil((34 + (y1 - 34) * SS + OYY) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn(34 + ((x + 0.5) / Z - 34) / SS, 34 + ((y + 0.5) / Z - OYY - 34) / SS, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 筒（円柱）を点で描く。ramp=暗→明、tex(x,y,lx,ly)=明るさの補正
  function tube(L, x0, y0, x1, y1, r0, r1, rc, tex, dd) {
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(t, s, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.06 : dd));
  }
  // 球・楕円体を点で描く
  function ball(L, cx, cy, rx, ry, rc, tex, dd) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(nx, ny, nz, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.07 : dd));
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)・拡縮(sx,sy)して重ねる。cx,cyは回転の支点(設計座標)
  function blit(L, a, cx, cy, tx, ty, band, bw, sxs, sys) {
    cx *= Z; cy *= Z;
    sxs = sxs || 1; sys = sys || 1;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sxs, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sys;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + (dx * ca + dy * sa) / sxs), sy = Math.floor(cy + (-dx * sa + dy * ca) / sys);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 1 || dy >= size - 1) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 1 || dx >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 列ごとに縦へずらして重ねる（波打ちや吹き流し用）。dyFn(元の列)→ずらす画素数
  function blitCols(L, dyFn, tx, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const dx = sx + tx, sh = dyFn(sx);
      if (dx < 1 || dx >= size - 1) continue;
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const si = sy * size + sx, c = L.d[si], dy = sy + sh;
        if (!c || dy < 1 || dy >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  // 輪郭の外に直接置く点（湯気・煙・火花など）。設計座標で指定
  function pp(lx, ly, c) { pxl.push([Math.round(lx * Z), Math.round(ly * Z), c]); }
  // やわらかい煙のかたまり。rc は暗→明
  function puff(lx, ly, r, rc, k) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (d > 0.55 && B4[y & 3][x & 3] / 16 < (d - 0.55) * 1.6) continue;
        pxl.push([x, y, pick(rc, lt(nx, ny, Math.sqrt(1 - d)) * (k === undefined ? 1 : k), x, y, 0.1)]);
      }
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const q of pxl) put(q[0], q[1], q[2]);
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }
  function frameBegin() { fb.fill(0); post.length = 0; pxl.length = 0; }
  const sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cGold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const cMetal = ramp(["#23253a", "#4d5168", "#8a90a8", "#c6cbdc", "#f6f8ff"], 12);
  const cWood = ramp(["#2a1408", "#5a3118", "#8c5a2b", "#bd8548", "#e3b26f", "#f8dfa8"], 14);
  const cRed = ramp(["#260410", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff7a62", "#ffc2ae"], 14);
  const cWhite = ramp(["#8d8aa6", "#bdbbd2", "#e6e4f2", "#fbfaff", "#ffffff"], 10);
  const cBlack = ramp(["#07050c", "#15101e", "#262033", "#3d3550", "#5f5778", "#9890b0"], 12);
  const cInk = hex("#120a1c");
  // 木目：lx,ly から 0〜1 の縞を返す
  function grain(lx, ly, f, w) { return Math.sin(ly * f + fbm(lx * 0.3, ly * 0.8) * (w || 6)) * 0.5 + 0.5; }
  // 輪郭なしの発光する玉（火・光）。rc は暗→明。中心ほど明るい
  function pball(lx, ly, r, rc) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        pxl.push([x, y, pick(rc, 1 - Math.sqrt(d) * 0.95 - (ny > 0 ? ny * 0.06 : 0), x, y, 0.09)]);
      }
    }
  }
  // 画素座標の線。cs は 始点→終点 の色の並び
  function pline(x0, y0, x1, y1, cs) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pxl.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), cs[Math.min(cs.length - 1, Math.floor(t * cs.length))]]);
    }
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  // 回転させた多角形。fn には回転前の座標が渡される
  function rpoly(L, p, cx, cy, a, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    poly(L, p.map((q) => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]), (wx, wy, x, y) => {
      const dx = wx - cx, dy = wy - cy;
      return fn(cx + dx * ca + dy * sa, cy - dx * sa + dy * ca, x, y);
    });
  }
  function clearL(L) { L.d.fill(0); L.gl.fill(0); }

  const N = 48;
  const bam = ramp(["#06240f", "#14501f", "#2a8a36", "#5cc454", "#a8ee8c", "#e2ffc8"], 14);
  const leafR = ramp(["#0a2e14", "#1a6a2a", "#34a43e", "#72d462", "#baf29a"], 12);
  const papers = [
    ramp(["#5a0c1e", "#a3162a", "#d83a40", "#ff7a68", "#ffc8b8"], 10),
    ramp(["#7a5400", "#c99a00", "#f5c800", "#ffe84a", "#fff7a0"], 10),
    ramp(["#0c4a6e", "#1d78a8", "#3cb0dc", "#7edcf4", "#c8f4ff"], 10),
    ramp(["#6a1e44", "#b5456f", "#e56a96", "#ff9ec0", "#ffd8e6"], 10)
  ];
  // 竹の幹
  const S = mk();
  const stalk = (x0, y0, x1, y1, r) => {
    cap(S, x0, y0, x1, y1, r, r, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.95 + (grain(ly, lx, 5, 3) - 0.5) * 0.06 + (h2(x >> 1, y) - 0.5) * 0.03;
      return pick(bam, v, x, y, 0.07);
    });
  };
  stalk(15, 61, 25, 14, 2.6);
  for (let k = 0; k < 4; k++) {
    const ny = 56 - k * 11, nx = 15 + (61 - ny) / 47 * 10;
    tube(S, nx - 3.1, ny, nx + 3.1, ny, 0.8, 0.8, bam, () => -0.28);
    tube(S, nx - 2.4, ny - 0.9, nx + 1.6, ny - 0.9, 0.45, 0.45, bam, () => 0.35);
  }
  tube(S, 23, 27, 48, 21, 1.2, 0.8, bam, () => -0.04); tube(S, 20, 44, 50, 40, 1.2, 0.8, bam, () => -0.04);
  fin(S);
  // 短冊（上から吊るして揺れる）
  function stripLayer(ax, ay, len, rc, ornament) {
    const L = mk();
    tube(L, ax, ay, ax, ay + 4, 0.35, 0.35, cGold, () => 0);
    rect(L, ax - 3, ay + 4, ax + 4, ay + 4 + len, (lx, ly, x, y) => {
      let v = 0.62 - (lx - ax + 3) * 0.045 - (ly - ay - 4) * 0.004 + (vn(lx * 4, ly * 0.8) - 0.5) * 0.08;
      if (ly < ay + 5.2) v += 0.14;
      if (ly > ay + 2 + len) v -= 0.2;
      for (const oy of ornament) if (Math.abs(ly - ay - oy) < 0.35 && lx > ax - 2 && lx < ax + 3) v -= 0.3;
      return pick(rc, v, x, y, 0.07);
    });
    ball(L, ax, ay + 5, 1.1, 0.9, cGold, () => 0.05);
    return fin(L);
  }
  const strips = [
    [stripLayer(32, 25, 16, papers[0], [8, 11]), 32, 25, 0],
    [stripLayer(43, 22, 16, papers[1], [8, 11]), 43, 22, 1.6],
    [stripLayer(28, 43, 15, papers[2], [8, 11]), 28, 43, 3.2],
    [stripLayer(40, 41, 15, papers[3], [8, 11]), 40, 41, 4.7]
  ];
  function leaf(x, y, a, len, wid, wob, ph) {
    a += wob * Math.sin(ph + x * 0.3);
    const ca = Math.cos(a), sa = Math.sin(a), mx = x + ca * len * 0.42, my = y + sa * len * 0.42, nx = -sa * wid, ny = ca * wid;
    poly(FB, [[x, y], [mx + nx, my + ny], [x + ca * len, y + sa * len], [mx - nx, my - ny]], (lx, ly, xx, yy) => {
      const side = (lx - x) * sa - (ly - y) * ca, along = ((lx - x) * ca + (ly - y) * sa) / len;
      if (Math.abs(side) < 0.4) return pick(leafR, 0.95, xx, yy, 0.05);
      return pick(leafR, (side > 0 ? 0.42 : 0.66) + along * 0.1 + (fbm(xx * 0.2, yy * 0.2) - 0.5) * 0.08, xx, yy, 0.07);
    });
  }
  function render(t) {
    const ph = t * Math.PI * 2 / N;
    blit(S, 0, 0, 0, 0, 0);
    leaf(48, 21, -0.5, 11, 2.1, 0.12, ph); leaf(48, 21, 0.2, 11, 2.1, 0.1, ph); leaf(48, 21, -1.1, 9, 1.9, 0.1, ph);
    leaf(50, 40, -0.4, 10, 2.1, 0.12, ph); leaf(50, 40, 0.3, 10, 2.1, 0.1, ph); leaf(50, 40, 1.0, 9, 1.9, 0.1, ph);
    leaf(25, 14, -2.2, 11, 2.1, 0.1, ph); leaf(25, 14, -0.9, 12, 2.1, 0.1, ph); leaf(25, 14, -1.6, 10, 1.9, 0.08, ph);
    leaf(22, 30, -2.7, 10, 1.9, 0.1, ph); leaf(18, 52, -2.7, 11, 2, 0.1, ph); leaf(17, 56, 2.8, 10, 2, 0.1, ph);
    for (const [L, ax, ay, sw] of strips) blit(L, 0.17 * Math.sin(ph + sw), ax, ay, 0, 0);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return tanabata_bamboo_hi;
},
function(){
const kayaributa_hi = (() => {
  // 蚊遣り豚　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], pxl = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.38; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  const FB = { d: fb, gl: new Uint8Array(size * size) };
  let SS = 1, OYY = 0;
  function setScale(s, oy) { SS = s; OYY = oy || 0; }
  function wxy(x, y) { return [34 + (x - 34) * SS, 34 + (y - 34) * SS + OYY]; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((34 + (x0 - 34) * SS) * Z)), xb = Math.min(size - 2, Math.ceil((34 + (x1 - 34) * SS) * Z));
    const ya = Math.max(1, Math.floor((34 + (y0 - 34) * SS + OYY) * Z)), yb = Math.min(size - 2, Math.ceil((34 + (y1 - 34) * SS + OYY) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn(34 + ((x + 0.5) / Z - 34) / SS, 34 + ((y + 0.5) / Z - OYY - 34) / SS, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 筒（円柱）を点で描く。ramp=暗→明、tex(x,y,lx,ly)=明るさの補正
  function tube(L, x0, y0, x1, y1, r0, r1, rc, tex, dd) {
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(t, s, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.06 : dd));
  }
  // 球・楕円体を点で描く
  function ball(L, cx, cy, rx, ry, rc, tex, dd) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(nx, ny, nz, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.07 : dd));
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)・拡縮(sx,sy)して重ねる。cx,cyは回転の支点(設計座標)
  function blit(L, a, cx, cy, tx, ty, band, bw, sxs, sys) {
    cx *= Z; cy *= Z;
    sxs = sxs || 1; sys = sys || 1;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sxs, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sys;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + (dx * ca + dy * sa) / sxs), sy = Math.floor(cy + (-dx * sa + dy * ca) / sys);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 1 || dy >= size - 1) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 1 || dx >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 列ごとに縦へずらして重ねる（波打ちや吹き流し用）。dyFn(元の列)→ずらす画素数
  function blitCols(L, dyFn, tx, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const dx = sx + tx, sh = dyFn(sx);
      if (dx < 1 || dx >= size - 1) continue;
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const si = sy * size + sx, c = L.d[si], dy = sy + sh;
        if (!c || dy < 1 || dy >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  // 輪郭の外に直接置く点（湯気・煙・火花など）。設計座標で指定
  function pp(lx, ly, c) { pxl.push([Math.round(lx * Z), Math.round(ly * Z), c]); }
  // やわらかい煙のかたまり。rc は暗→明
  function puff(lx, ly, r, rc, k) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (d > 0.55 && B4[y & 3][x & 3] / 16 < (d - 0.55) * 1.6) continue;
        pxl.push([x, y, pick(rc, lt(nx, ny, Math.sqrt(1 - d)) * (k === undefined ? 1 : k), x, y, 0.1)]);
      }
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const q of pxl) put(q[0], q[1], q[2]);
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }
  function frameBegin() { fb.fill(0); post.length = 0; pxl.length = 0; }
  const sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cGold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const cMetal = ramp(["#23253a", "#4d5168", "#8a90a8", "#c6cbdc", "#f6f8ff"], 12);
  const cWood = ramp(["#2a1408", "#5a3118", "#8c5a2b", "#bd8548", "#e3b26f", "#f8dfa8"], 14);
  const cRed = ramp(["#260410", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff7a62", "#ffc2ae"], 14);
  const cWhite = ramp(["#8d8aa6", "#bdbbd2", "#e6e4f2", "#fbfaff", "#ffffff"], 10);
  const cBlack = ramp(["#07050c", "#15101e", "#262033", "#3d3550", "#5f5778", "#9890b0"], 12);
  const cInk = hex("#120a1c");
  // 木目：lx,ly から 0〜1 の縞を返す
  function grain(lx, ly, f, w) { return Math.sin(ly * f + fbm(lx * 0.3, ly * 0.8) * (w || 6)) * 0.5 + 0.5; }
  // 輪郭なしの発光する玉（火・光）。rc は暗→明。中心ほど明るい
  function pball(lx, ly, r, rc) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        pxl.push([x, y, pick(rc, 1 - Math.sqrt(d) * 0.95 - (ny > 0 ? ny * 0.06 : 0), x, y, 0.09)]);
      }
    }
  }
  // 画素座標の線。cs は 始点→終点 の色の並び
  function pline(x0, y0, x1, y1, cs) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pxl.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), cs[Math.min(cs.length - 1, Math.floor(t * cs.length))]]);
    }
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  // 回転させた多角形。fn には回転前の座標が渡される
  function rpoly(L, p, cx, cy, a, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    poly(L, p.map((q) => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]), (wx, wy, x, y) => {
      const dx = wx - cx, dy = wy - cy;
      return fn(cx + dx * ca + dy * sa, cy - dx * sa + dy * ca, x, y);
    });
  }
  function clearL(L) { L.d.fill(0); L.gl.fill(0); }

  const N = 48;
  const glaze = ramp(["#7a7a98", "#a8aac4", "#d2d4e6", "#eef0fa", "#fbfcff", "#ffffff"], 16);
  const blueG = ramp(["#0a2a5a", "#16609a", "#2a98c8", "#62c8ea", "#a8e8fa"], 10);
  const pinkE = ramp(["#c47a86", "#ff9aa8", "#ffc4cc"], 4);
  const coil = ramp(["#0a2c12", "#1a6a2a", "#34a44a", "#6cd06a"], 8);
  const crack = (x, y) => (h2(x >> 3, y >> 3) > 0.9 && h2(x * 5, y) > 0.7 ? -0.05 : 0);
  const gT = (nx, ny, nz, lx, ly, x, y) => (fbm(x * 0.1, y * 0.1) - 0.5) * 0.05 + crack(x, y) + (h2(x, y) - 0.5) * 0.015;
  const P = mk();
  // しっぽ（くるん）
  tube(P, 55, 45, 60, 42, 1.3, 1.3, glaze, () => -0.12); tube(P, 60, 42, 60, 36, 1.3, 1.3, glaze, () => -0.1);
  tube(P, 60, 36, 56, 35, 1.3, 1.3, glaze, () => -0.2); tube(P, 56, 35, 56, 39, 1.1, 1.1, glaze, () => -0.25);
  // 足
  ball(P, 48, 58, 5.5, 4.6, glaze, gT); ball(P, 38, 60, 5.2, 3.8, glaze, (a, b, c, d, e, x, y) => gT(a, b, c, d, e, x, y) - 0.12);
  ball(P, 26, 59, 6, 4.4, glaze, gT); ball(P, 15, 58, 5.5, 4.2, glaze, gT);
  // 胴
  ball(P, 38, 43, 21.5, 16.5, glaze, gT);
  // ふたの合わせ目
  area(P, 20, 40, 57, 45, (lx, ly, x, y) => {
    const nx = (lx - 38) / 21.5, ny = (ly - 43) / 16.5; if (nx * nx + ny * ny > 0.97) return 0;
    if (Math.abs(ly - 42.5) < 0.5) return pick(glaze, 0.28, x, y, 0.05);
    if (ly > 42.9 && ly < 44.2) return pick(glaze, 0.9, x, y, 0.05);
    return 0;
  });
  // 青い絵付け（花と蔓）
  for (let k = 0; k < 5; k++) {
    const a = k * Math.PI * 2 / 5 - 1.2;
    ball(P, 45 + Math.cos(a) * 3.2, 51 + Math.sin(a) * 3.2, 1.8, 1.8, blueG, () => 0);
  }
  ball(P, 45, 51, 1.3, 1.3, cGold, () => 0);
  for (const [fx, fy] of [[31, 49], [55, 40]]) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; ball(P, fx + Math.cos(a) * 1.7, fy + Math.sin(a) * 1.7, 1.0, 1.0, blueG, () => -0.05); }
  tube(P, 36, 52, 41, 54, 0.45, 0.45, blueG, () => -0.1); tube(P, 49, 55, 53, 52, 0.45, 0.45, blueG, () => -0.1);
  // 耳
  poly(P, [[15, 30], [18, 20], [28, 26]], (lx, ly, x, y) => pick(glaze, 0.6 + (lx < 21 ? 0.12 : -0.05) + (ly - 20) * -0.01, x, y, 0.06));
  poly(P, [[18, 27.5], [19.5, 22.5], [24.5, 26]], (lx, ly, x, y) => pick(pinkE, 0.5, x, y, 0.06));
  poly(P, [[31, 26], [38, 19], [41, 29]], (lx, ly, x, y) => pick(glaze, 0.68 + (lx < 35 ? 0.1 : -0.1), x, y, 0.06));
  poly(P, [[33.5, 26], [37.5, 21.5], [38.5, 27]], (lx, ly, x, y) => pick(pinkE, 0.5, x, y, 0.06));
  // 頭
  ball(P, 22, 39, 13.5, 12.5, glaze, gT);
  // 鼻づら
  ball(P, 11, 44, 7.4, 7.4, glaze, gT);
  ell(P, 10, 44.5, 4.6, 4.8, () => cInk);
  ell(P, 10.2, 44.6, 3.5, 3.7, (nx, ny, nz, lx, ly, x, y) => pick(coil, 0.15 + (1 - nz) * 0.2, x, y, 0.06));
  // 中の渦巻き蚊取り線香
  for (const [cx, cy, rr_] of [[10.2, 44.6, 2.3], [10.2, 44.6, 1.2]]) ring(P, cx, cy, rr_, rr_ * 1.05, 0.4, (nx, ny, nz, lx, ly, x, y) => pick(coil, 0.55 + ny * -0.2, x, y, 0.06));
  ball(P, 10.2, 44.6, 0.6, 0.6, coil, () => 0.2);
  // 目・ほっぺ
  ball(P, 23, 35.5, 2.5, 3, cBlack, () => 0);
  ell(P, 22.2, 34.2, 0.9, 1.0, () => cWhite[4]); ell(P, 23.8, 36.6, 0.4, 0.4, () => cWhite[3]);
  ball(P, 18, 43, 2.6, 1.7, pinkE, () => 0.1); ball(P, 31, 41, 2.4, 1.6, pinkE, () => 0.1);
  tube(P, 19, 30, 27, 29.5, 0.6, 0.6, glaze, () => -0.2);
  fin(P);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    blit(P, 0, 0, 0, 0, 0);
    // 煙（口の上から細くたなびく）
    for (let i = 0; i < 7; i++) {
      const p = (((t / N * 2 + i / 3.5) % 1) + 1) % 1;
      const y = 37 - p * 31;
      const x = 9 + 3.4 * Math.sin(p * 9 + i * 0.4) * (0.4 + p);
      const r = 1.1 + p * 1.7;
      if (p < 0.92) puff(x, y, r, p < 0.6 ? ramp(["#9ea4bc", "#d0d4e4", "#f4f6fc"], 6) : ramp(["#d0d4e4", "#f4f6fc", "#ffffff"], 6), 1.1);
    }
    // 先端の火
    const em = Math.sin(ph * 3) > 0;
    pball(10.2, 40.2, 1.2, em ? ramp(["#ff8a24", "#ffd25a", "#fff6c0"], 6) : ramp(["#d8480e", "#ff8a24", "#ffc94a"], 6));
    const tw = Math.max(0, Math.round(1.5 + 1.9 * Math.sin(ph * 2)));
    if (tw >= 1) spark(38 * Z, 20 * Z, tw * 2, hex("#fff7a0"), hex("#ffffff"));
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return kayaributa_hi;
}
]);
