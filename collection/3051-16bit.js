window.pixelBatch("3051-16bit",[
function(){
const shakuhachi_flute_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", a: "#3e220e", b: "#6a3d17", c: "#9a6226", d: "#c98f3f", e: "#ebbd6c", f: "#fbe3a0",
    i: "#24100a", W: "#fffaf0", w: "#d9c9a8", g: "#fff7c8", r: "#8c2a1a"
  };
  const N = 48;
  const BAM = "abcdef";
  const NODES = [22, 32, 43, 53];
  function scene(f) {
    const ph = f * 2 * Math.PI / N;
    xf(0.07 * Math.sin(ph), 34, 58, 0, 0);
    layer();
    // 竹の筒
    shape(20, 6, 48, 62, (lx, ly) => {
      if (ly < 9 || ly > 56) return null;
      let hw = 5.5 + (ly - 8) * 0.04, nd = 9;
      for (const n of NODES) nd = Math.min(nd, Math.abs(ly - n));
      if (nd < 2) hw += 0.7;
      const t = (lx - (34 - hw)) / (2 * hw);
      if (t < 0 || t > 1) return null;
      let v = 1 - Math.abs(t - 0.33) * 1.75;
      if (hash(Math.floor(lx), Math.floor(ly / 5)) > 0.86) v -= 0.17;
      for (const n of NODES) {
        const dy = ly - n;
        if (dy > -1.6 && dy < -0.3) return "a";
        if (dy >= -0.3 && dy < 0.9) return pick("bcd", v + 0.05);
        if (dy >= 0.9 && dy < 1.6) v -= 0.2;
      }
      return pick(BAM, v);
    });
    // 根元の丸み
    ell(35, 54, 10.5, 6.6, BAM);
    ell(37.6, 58.8, 5.4, 2, "i");
    dot(30, 52, "b"); dot(31, 55, "b"); dot(39, 51, "a"); dot(38, 56, "b"); dot(29, 57, "a");
    // 指穴
    for (const hy of [16.5, 27, 37.5, 48]) {
      ell(34.7, hy, 2.5, 2.1, "ed");
      ell(34.7, hy - 0.4, 2.1, 1.6, "i");
    }
    // 歌口
    layer("a");
    ell(34, 9.6, 6.2, 3.1, "cdef");
    ell(34.4, 9.9, 4.3, 1.9, "i");
    poly([[28.6, 8.6], [32.2, 9.4], [30.2, 12.2], [28.4, 11.4]], "W");
    dot(29, 9, "w"); dot(29, 10, "w");
    // 歌口付近のほのかな光
    const r = Math.max(0, Math.round(1.6 + 1.6 * Math.sin(ph)));
    const q = tp(30, 8);
    sparkle(q[0], q[1] - 1, r, "f", "g");
  }

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const pid = new Array(S * S).fill(0);
  const lo = [null];
  const post = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, cur = 0;

  function layer(oc) { lo.push(oc === undefined ? "K" : oc); cur = lo.length - 1; }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function xf0() { xf(0, 0, 0, 0, 0); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function sph(nx, ny) {
    const d = nx * nx + ny * ny;
    return -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d);
  }
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) { g[i] = c; if (!over) pid[i] = cur; }
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) { g[Y * S + X] = c; pid[Y * S + X] = cur; }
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
      return pick(ramp, sph(nx, ny));
    }, over);
  }
  function cyl(x0, y0, x1, y1, ramp, over, lt) {
    shape(x0, y0, x1, y1, (lx) => {
      const t = (lx - x0 + 0.5) / (x1 - x0 + 1);
      return pick(ramp, 1 - Math.abs(t - (lt == null ? 0.33 : lt)) * 1.7);
    }, over);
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
  function tube(x0, y0, x1, y1, r0, r1, ramp, over) {
    const ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = ddy / L, ny = -ddx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const r = r0 + (r1 - r0) * t || 1;
      const sd = ((lx - (x0 + t * ddx)) * nx + (ly - (y0 + t * ddy)) * ny) / r;
      return pick(ramp, 0.58 + 0.45 * sd);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }

  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) {
          const a = pid[i];
          let best = a;
          if (x > 0 && g[i - 1] && pid[i - 1] > best && lo[pid[i - 1]]) best = pid[i - 1];
          if (x < S - 1 && g[i + 1] && pid[i + 1] > best && lo[pid[i + 1]]) best = pid[i + 1];
          if (y > 0 && g[i - S] && pid[i - S] > best && lo[pid[i - S]]) best = pid[i - S];
          if (y < S - 1 && g[i + S] && pid[i + S] > best && lo[pid[i + S]]) best = pid[i + S];
          if (best > a) out[i] = lo[best];
        } else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = "K";
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const o = i * 4, c = out[i];
      if (c) {
        const p = rgb[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 3 || q[1] > S - 3) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    pid.fill(0);
    lo.length = 1;
    cur = 0;
    post.length = 0;
    xf0();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return shakuhachi_flute_16bit;
},
function(){
const biwa_lute_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", a: "#3a1a12", b: "#61301a", c: "#8c4a24", d: "#b56a32", e: "#d99454", f: "#f3c27a",
    n: "#2a1a1c", o: "#4a2c2a", p: "#6e4440", q: "#98645a",
    h: "#8a5a34", i: "#a8743f", j: "#c8935a", k: "#e6b985",
    v: "#a89a78", w: "#d8cba8", x: "#f3ead0", y: "#fffaf0", s: "#e9eef7", t: "#aab4c8"
  };
  const N = 48;
  const PROF = [[19, 2], [22, 7], [28, 10.5], [36, 13.5], [46, 16.5], [54, 16], [60, 12], [63, 6], [64.5, 0]];
  function rx(y, k) {
    for (let i = 1; i < PROF.length; i++) {
      if (y <= PROF[i][0]) {
        const a = PROF[i - 1], b = PROF[i];
        return (a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0])) - k;
      }
    }
    return -1;
  }
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function scene(f) {
    const u = f / N;
    xf(0.72, 34, 38, -2, -1);
    // 曲がった頭部と棹
    layer();
    seg(34, 13, 34, 8.5, 3.3, 3.3, "ncpq");
    layer("K");
    seg(34, 8.5, 25, 6.8, 2.9, 2.6, (lx, ly, x, y, t) => pick("noppq", 0.9 - Math.abs(ly - 7.6) * 0.25));
    dot(27, 10, "y"); dot(30, 11, "y"); dot(27, 11, "w"); dot(30, 12, "w");
    layer("K");
    cyl(30, 11, 38, 34, "nopq");
    for (const fy of [18, 23, 28]) {
      rect(29, fy, 10, 2, "p");
      rect(29, fy + 2, 10, 1, "n");
      rect(30, fy, 3, 1, "k");
    }
    // 胴
    layer("K");
    shape(14, 18, 54, 66, (lx, ly) => {
      const r = rx(ly, 0);
      if (r <= 0) return null;
      const nx = (lx - 34) / r;
      if (nx < -1 || nx > 1) return null;
      return pick("abcdef", sph(nx * 0.95, (ly - 44) / 24));
    });
    // 腹板
    layer("a");
    shape(14, 18, 54, 66, (lx, ly) => {
      const r = rx(ly, 2.6) ;
      if (r <= 0 || ly < 24) return null;
      const nx = (lx - 34) / r;
      if (nx < -1 || nx > 1) return null;
      return pick("hijk", 0.55 + sph(nx * 0.9, (ly - 44) / 26) * 0.5 + (hash(Math.floor(lx / 2), Math.floor(ly)) > 0.9 ? -0.15 : 0));
    });
    // 半月の音穴
    layer("K");
    poly([[24, 38], [27.5, 36], [29, 39], [28, 44], [25, 45], [26.6, 41]], "a");
    poly([[44, 38], [40.5, 36], [39, 39], [40, 44], [43, 45], [41.4, 41]], "a");
    // 撥皮・転手の飾り
    rect(28, 55, 12, 3, "x");
    rect(28, 58, 12, 1, "v");
    rect(30, 55, 2, 1, "y");
    // 弦
    const t0 = 14 / N;
    const amp = u > t0 ? 2.6 * Math.exp(-(u - t0) * 7.5) : 0;
    xf(0.72, 34, 38, -2, -1);
    for (let k = 0; k < 4; k++) {
      const sx = 31.2 + k * 1.2, ex = 29.8 + k * 2.8;
      const off = amp * Math.sin((f - 14) * (2.3 + k * 0.35) + k) * (k % 2 ? -1 : 1);
      const mx = (sx + ex) / 2 + off;
      layer(null);
      seg(sx, 20, mx, 40, 0.42, 0.42, k % 2 ? "s" : "y");
      seg(mx, 40, ex, 56, 0.42, 0.42, k % 2 ? "s" : "y");
    }
    // 撥
    const ss = u < 0.08 ? 0 : u < 0.3 ? sm((u - 0.08) / 0.22) : 1;
    const rr = u < 0.3 ? 0 : u < 0.46 ? sm((u - 0.3) / 0.16) : 1;
    const px = 47 - 20 * ss * (1 - rr) - 0 , py = 44 + 3 * ss * (1 - rr) - 11 * Math.sin(Math.PI * rr) * (u >= 0.3 ? 1 : 0);
    layer("K");
    poly([[px - 4, py + 1], [px + 3, py - 7], [px + 11, py - 8], [px + 14, py - 1], [px + 12, py + 7], [px + 4, py + 8]],
      (lx, ly) => pick("vwxy", 0.45 + (lx - px) * -0.02 + (py - ly) * 0.03 + 0.4 * (lx < px + 2 ? 1 : 0.3)));
    seg(px + 4, py + 1, px + 12, py + 3, 0.5, 0.5, "v");
    seg(px - 3, py + 0.5, px + 3, py - 3, 0.5, 0.5, "y");
    // 撥の端のきらめき
  }

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const pid = new Array(S * S).fill(0);
  const lo = [null];
  const post = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, cur = 0;

  function layer(oc) { lo.push(oc === undefined ? "K" : oc); cur = lo.length - 1; }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function xf0() { xf(0, 0, 0, 0, 0); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function sph(nx, ny) {
    const d = nx * nx + ny * ny;
    return -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d);
  }
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) { g[i] = c; if (!over) pid[i] = cur; }
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) { g[Y * S + X] = c; pid[Y * S + X] = cur; }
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
      return pick(ramp, sph(nx, ny));
    }, over);
  }
  function cyl(x0, y0, x1, y1, ramp, over, lt) {
    shape(x0, y0, x1, y1, (lx) => {
      const t = (lx - x0 + 0.5) / (x1 - x0 + 1);
      return pick(ramp, 1 - Math.abs(t - (lt == null ? 0.33 : lt)) * 1.7);
    }, over);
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
  function tube(x0, y0, x1, y1, r0, r1, ramp, over) {
    const ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = ddy / L, ny = -ddx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const r = r0 + (r1 - r0) * t || 1;
      const sd = ((lx - (x0 + t * ddx)) * nx + (ly - (y0 + t * ddy)) * ny) / r;
      return pick(ramp, 0.58 + 0.45 * sd);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }

  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) {
          const a = pid[i];
          let best = a;
          if (x > 0 && g[i - 1] && pid[i - 1] > best && lo[pid[i - 1]]) best = pid[i - 1];
          if (x < S - 1 && g[i + 1] && pid[i + 1] > best && lo[pid[i + 1]]) best = pid[i + 1];
          if (y > 0 && g[i - S] && pid[i - S] > best && lo[pid[i - S]]) best = pid[i - S];
          if (y < S - 1 && g[i + S] && pid[i + S] > best && lo[pid[i + S]]) best = pid[i + S];
          if (best > a) out[i] = lo[best];
        } else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = "K";
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const o = i * 4, c = out[i];
      if (c) {
        const p = rgb[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 3 || q[1] > S - 3) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    pid.fill(0);
    lo.length = 1;
    cur = 0;
    post.length = 0;
    xf0();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return biwa_lute_16bit;
},
function(){
const akabeko_toy_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", a: "#5e0e18", b: "#8c1422", c: "#c01e2c", d: "#e8383a", e: "#ff6a58",
    n: "#2e2034", m: "#4a3a52", w: "#b8b0c0", x: "#e6e0ec", y: "#ffffff", p: "#ffb0a0", o: "#e8d8a0"
  };
  const N = 48;
  const RED = "abcde";
  function spot(cx, cy, r) {
    ell(cx, cy, r, r, "xy", RED + "n");
    ell(cx + 0.3, cy + 0.3, r * 0.5, r * 0.5, "n", "xy");
    dot(cx - 1, cy - 1, "y");
  }
  function scene(f) {
    const ph = f * 2 * Math.PI / N;
    const th = 0.3 * (0.5 - 0.5 * Math.cos(2 * ph));
    // 奥の足
    layer();
    cyl(21, 43, 26, 58, "abcd");
    rect(21, 56, 6, 3, "n");
    cyl(38, 43, 43, 58, "abcd");
    rect(38, 56, 6, 3, "n");
    // 尻尾
    const tw = 0.18 * Math.sin(ph);
    xf(tw, 14, 36, 0, 0);
    layer();
    seg(14, 36, 9, 31, 1.5, 1.2, "n");
    ell(7, 28.5, 2.6, 3.4, "nm");
    xf0();
    // 胴体
    layer();
    ell(30, 38, 18, 12, RED);
    // 手前の足
    layer();
    cyl(14, 44, 20, 58, "abcde");
    rect(14, 56, 7, 3, "n");
    cyl(32, 44, 38, 58, "abcde");
    rect(32, 56, 7, 3, "n");
    rect(14, 52, 7, 1, "y"); rect(32, 52, 7, 1, "y");
    // 胴の模様
    layer(null);
    spot(22, 35, 3.6);
    spot(32, 42, 3.4);
    spot(25, 46, 2.4);
    spot(33, 32, 2.6);
    // つや
    ell(19, 30, 2.4, 4, "e", "bcde");
    dot(23, 28, "p"); dot(24, 28, "p");
    // 首
    layer();
    tube(37, 37, 45, 32, 6.5, 5.5, "abcde");
    // 首ふりの頭
    xf(th, 43, 33, 0, 0);
    layer();
    ell(50, 33, 9, 8.2, RED);
    ell(58, 37, 4.4, 3.6, "cde");
    ell(60.6, 36.4, 1.4, 1.3, "n");
    dot(57, 40, "n"); dot(58, 40, "n");
    // 耳と角
    layer();
    ell(43.5, 27.5, 3.4, 2.2, "bcd");
    tube(48, 26, 46, 20, 2.3, 1.2, "wxy");
    dot(45, 19, "n"); dot(46, 19, "n");
    tube(53, 25.5, 56, 20, 2.1, 1.1, "wxy");
    dot(56, 19, "n"); dot(57, 19, "n");
    // 目
    layer(null);
    ell(53, 31, 2.6, 2.8, "xy");
    ell(53.6, 31.4, 1.4, 1.7, "n");
    dot(53, 30, "y");
    seg(50.6, 28, 55.6, 27.4, 0.7, 0.7, "n");
    spot(48, 27, 1.8);
    ell(48, 38.5, 2.5, 1.4, "p", RED);
    xf0();
  }

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const pid = new Array(S * S).fill(0);
  const lo = [null];
  const post = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, cur = 0;

  function layer(oc) { lo.push(oc === undefined ? "K" : oc); cur = lo.length - 1; }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function xf0() { xf(0, 0, 0, 0, 0); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function sph(nx, ny) {
    const d = nx * nx + ny * ny;
    return -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d);
  }
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) { g[i] = c; if (!over) pid[i] = cur; }
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) { g[Y * S + X] = c; pid[Y * S + X] = cur; }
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
      return pick(ramp, sph(nx, ny));
    }, over);
  }
  function cyl(x0, y0, x1, y1, ramp, over, lt) {
    shape(x0, y0, x1, y1, (lx) => {
      const t = (lx - x0 + 0.5) / (x1 - x0 + 1);
      return pick(ramp, 1 - Math.abs(t - (lt == null ? 0.33 : lt)) * 1.7);
    }, over);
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
  function tube(x0, y0, x1, y1, r0, r1, ramp, over) {
    const ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = ddy / L, ny = -ddx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const r = r0 + (r1 - r0) * t || 1;
      const sd = ((lx - (x0 + t * ddx)) * nx + (ly - (y0 + t * ddy)) * ny) / r;
      return pick(ramp, 0.58 + 0.45 * sd);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }

  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) {
          const a = pid[i];
          let best = a;
          if (x > 0 && g[i - 1] && pid[i - 1] > best && lo[pid[i - 1]]) best = pid[i - 1];
          if (x < S - 1 && g[i + 1] && pid[i + 1] > best && lo[pid[i + 1]]) best = pid[i + 1];
          if (y > 0 && g[i - S] && pid[i - S] > best && lo[pid[i - S]]) best = pid[i - S];
          if (y < S - 1 && g[i + S] && pid[i + S] > best && lo[pid[i + S]]) best = pid[i + S];
          if (best > a) out[i] = lo[best];
        } else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = "K";
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const o = i * 4, c = out[i];
      if (c) {
        const p = rgb[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 3 || q[1] > S - 3) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    pid.fill(0);
    lo.length = 1;
    cur = 0;
    post.length = 0;
    xf0();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return akabeko_toy_16bit;
},
function(){
const kokeshi_doll_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", h: "#14101c", i: "#2a2234", j: "#433a52", k: "#6a5a80",
    s: "#d9a785", t: "#ecc7a2", u: "#f9ddbd", v: "#fff0d8", q: "#ff9a98",
    a: "#a8743a", b: "#c99a58", c: "#e6bd7c", d: "#f8dca4", e: "#fff2d2",
    r: "#8c1020", R: "#c82030", T: "#f04a50", U: "#ffc0b4",
    g: "#1c5a38", G: "#2e8a52", H: "#5cc080", y: "#ffcb3d", Y: "#fff09a", Z: "#c28a1c"
  };
  const N = 48;
  const WOOD = "abcde";
  function hwAt(ly) { return 6.6 + 1.7 * Math.sin(Math.PI * Math.min(1, (ly - 27) / 38)); }
  function scene(f) {
    const ph = f * 2 * Math.PI / N;
    xf(0.075 * Math.sin(ph), 34, 62, 0, 0);
    // 首と胴
    layer();
    rect(31, 25, 7, 5, "stu");
    layer();
    shape(24, 27, 44, 64, (lx, ly) => {
      if (ly < 28 || ly > 62) return null;
      const hw = hwAt(ly);
      const t = (lx - (34 - hw)) / (2 * hw);
      if (t < 0 || t > 1) return null;
      const v = 1 - Math.abs(t - 0.32) * 1.7;
      if (ly < 31) return pick("rRT", v);
      if (ly >= 48 && ly < 51.5) return pick("gGH", v);
      if (ly >= 47 && ly < 48) return pick("ZyY", v);
      if (ly >= 51.5 && ly < 52.5) return pick("ZyY", v);
      if (ly >= 57.5 && ly < 60) return pick("rRT", v);
      return pick(WOOD, v);
    });
    ell(34, 62, hwAt(62) , 1.9, "abc", "ab");
    // 菊の花
    layer(null);
    seg(27.5, 43.5, 30.5, 40.5, 1.2, 0.8, "G");
    seg(40.5, 43.5, 37.5, 40.5, 1.2, 0.8, "g");
    seg(28, 34, 31, 36.5, 1, 0.7, "g");
    seg(40, 34, 37, 36.5, 1, 0.7, "G");
    const act = Math.floor(f / 4) % 10;
    for (let k = 0; k < 10; k++) {
      const an = k * Math.PI / 5;
      ell(34 + Math.cos(an) * 3.9, 39 + Math.sin(an) * 3.9, 2.4, 2.4, k === act ? "TU" : "rRT");
    }
    ell(34, 39, 2.6, 2.6, "Zyy");
    dot(33, 38, "Y");
    // 頭
    layer();
    ell(34, 16, 12, 11.5, "hijk");
    layer("h");
    ell(34, 19.5, 9.2, 8.4, "stuv");
    layer("h");
    ell(24.6, 20.5, 3.4, 7, "hijk");
    ell(43.4, 20.5, 3.4, 7, "hijk");
    shape(22, 6, 46, 20, (lx, ly) => {
      const nx = (lx - 34) / 12, ny = (ly - 16) / 11.5;
      if (nx * nx + ny * ny >= 1) return null;
      if (ly > 15.2 + 1.3 * Math.cos((lx - 34) * 0.95) + Math.abs(lx - 34) * 0.2) return null;
      return pick("hijk", sph(nx, ny));
    });
    dot(31, 8, "k"); dot(32, 8, "k"); dot(30, 9, "k");
    // 顔
    layer(null);
    seg(28.4, 20.6, 31.4, 20.6, 0.55, 0.55, "h");
    seg(36.6, 20.6, 39.6, 20.6, 0.55, 0.55, "h");
    dot(28, 21, "h"); dot(40, 21, "h");
    dot(34, 22, "s");
    dot(33, 25, "R"); dot(34, 25, "R"); dot(35, 25, "R"); dot(34, 26, "r");
    ell(28.6, 23.6, 1.8, 1.2, "q"); ell(39.4, 23.6, 1.8, 1.2, "q");
    xf0();
  }

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const pid = new Array(S * S).fill(0);
  const lo = [null];
  const post = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, cur = 0;

  function layer(oc) { lo.push(oc === undefined ? "K" : oc); cur = lo.length - 1; }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function xf0() { xf(0, 0, 0, 0, 0); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function sph(nx, ny) {
    const d = nx * nx + ny * ny;
    return -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d);
  }
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) { g[i] = c; if (!over) pid[i] = cur; }
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) { g[Y * S + X] = c; pid[Y * S + X] = cur; }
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
      return pick(ramp, sph(nx, ny));
    }, over);
  }
  function cyl(x0, y0, x1, y1, ramp, over, lt) {
    shape(x0, y0, x1, y1, (lx) => {
      const t = (lx - x0 + 0.5) / (x1 - x0 + 1);
      return pick(ramp, 1 - Math.abs(t - (lt == null ? 0.33 : lt)) * 1.7);
    }, over);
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
  function tube(x0, y0, x1, y1, r0, r1, ramp, over) {
    const ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = ddy / L, ny = -ddx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const r = r0 + (r1 - r0) * t || 1;
      const sd = ((lx - (x0 + t * ddx)) * nx + (ly - (y0 + t * ddy)) * ny) / r;
      return pick(ramp, 0.58 + 0.45 * sd);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }

  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) {
          const a = pid[i];
          let best = a;
          if (x > 0 && g[i - 1] && pid[i - 1] > best && lo[pid[i - 1]]) best = pid[i - 1];
          if (x < S - 1 && g[i + 1] && pid[i + 1] > best && lo[pid[i + 1]]) best = pid[i + 1];
          if (y > 0 && g[i - S] && pid[i - S] > best && lo[pid[i - S]]) best = pid[i - S];
          if (y < S - 1 && g[i + S] && pid[i + S] > best && lo[pid[i + S]]) best = pid[i + S];
          if (best > a) out[i] = lo[best];
        } else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = "K";
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const o = i * 4, c = out[i];
      if (c) {
        const p = rgb[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 3 || q[1] > S - 3) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    pid.fill(0);
    lo.length = 1;
    cur = 0;
    post.length = 0;
    xf0();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kokeshi_doll_16bit;
},
function(){
const temari_ball_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728",
    A: "#0e1a3e", B: "#1b2f6a", C: "#2d4a96", D: "#4a6cc0",
    E: "#6a0e1e", F: "#a8182c", G: "#d82c3c", H: "#ff5a58",
    I: "#7a4e10", J: "#c28a1c", L: "#ffcb3d", M: "#fff09a",
    P: "#8892b8", Q: "#c0c8e4", R: "#f0f4ff", T: "#ffffff"
  };
  const N = 48;
  const R0 = 25, CX = 34, CY = 34, TILT = 0.5;
  const CEN = [];
  for (let k = 0; k < 6; k++) {
    for (const la of [0.62, -0.62]) {
      const lo2 = Math.PI / 6 + k * Math.PI / 3;
      CEN.push([Math.cos(la) * Math.cos(lo2), Math.sin(la), Math.cos(la) * Math.sin(lo2)]);
    }
  }
  function scene(f) {
    const ph = f * 2 * Math.PI / N;
    const ca = Math.cos(ph), sa = Math.sin(ph), ct = Math.cos(TILT), st = Math.sin(TILT);
    layer();
    shape(CX - R0, CY - R0, CX + R0, CY + R0, (lx, ly) => {
      const nx = (lx - CX) / R0, ny = (ly - CY) / R0, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      const nz = Math.sqrt(1 - d);
      const y1 = ny * ct - nz * st, z1 = ny * st + nz * ct;
      const qx = nx * ca + z1 * sa, qy = y1, qz = -nx * sa + z1 * ca;
      let col = 0;      // 0 紺 1 白 2 赤 3 金 4 白点
      const ay = Math.abs(qy);
      if (ay < 0.1) col = 3; else if (ay < 0.16) col = 2; else if (ay < 0.195) col = 1;
      for (let k = 0; k < 3; k++) {
        const th = k * Math.PI / 3;
        const dd = Math.abs(qx * Math.cos(th) + qz * Math.sin(th));
        if (dd < 0.07) col = 3;
        else if (dd < 0.115 && col < 2) col = 2;
        else if (dd < 0.15 && col < 1) col = 1;
      }
      if (ay > 0.955) col = ay > 0.985 ? 4 : 3;
      for (const c of CEN) {
        const dp = qx * c[0] + qy * c[1] + qz * c[2];
        if (dp > 0.994) { col = 4; break; }
        if (dp > 0.972) { col = 3; break; }
        if (dp > 0.945 && col === 0) { col = 2; break; }
      }
      const v = sph(nx, ny);
      const ramp = col === 0 ? "ABCD" : col === 1 ? "PQRT" : col === 2 ? "EFGH" : col === 3 ? "IJLM" : "PQRT";
      return pick(ramp, v * 1.05 + (col === 0 && ay < 0.5 && ((Math.floor(lx) + Math.floor(ly)) & 1) ? -0.03 : 0.0));
    });
    // 金糸のきらめき
    layer(null);
    for (let i = 0; i < CEN.length; i++) {
      const c = CEN[i];
      const x1 = c[0] * ca - c[2] * sa, z1 = c[0] * sa + c[2] * ca, y1 = c[1];
      const ny = y1 * ct + z1 * st, nz = -y1 * st + z1 * ct;
      if (nz < 0.35) continue;
      const b = 0.5 + 0.5 * Math.sin(ph * 2 + i * 2.1);
      if (b > 0.9) sparkle(CX + x1 * R0, CY + ny * R0, 2, "M", "T");
      else if (b > 0.8) glint(CX + x1 * R0, CY + ny * R0, "M");
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const pid = new Array(S * S).fill(0);
  const lo = [null];
  const post = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, cur = 0;

  function layer(oc) { lo.push(oc === undefined ? "K" : oc); cur = lo.length - 1; }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function xf0() { xf(0, 0, 0, 0, 0); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function sph(nx, ny) {
    const d = nx * nx + ny * ny;
    return -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d);
  }
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) { g[i] = c; if (!over) pid[i] = cur; }
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) { g[Y * S + X] = c; pid[Y * S + X] = cur; }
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
      return pick(ramp, sph(nx, ny));
    }, over);
  }
  function cyl(x0, y0, x1, y1, ramp, over, lt) {
    shape(x0, y0, x1, y1, (lx) => {
      const t = (lx - x0 + 0.5) / (x1 - x0 + 1);
      return pick(ramp, 1 - Math.abs(t - (lt == null ? 0.33 : lt)) * 1.7);
    }, over);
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
  function tube(x0, y0, x1, y1, r0, r1, ramp, over) {
    const ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = ddy / L, ny = -ddx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const r = r0 + (r1 - r0) * t || 1;
      const sd = ((lx - (x0 + t * ddx)) * nx + (ly - (y0 + t * ddy)) * ny) / r;
      return pick(ramp, 0.58 + 0.45 * sd);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }

  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) {
          const a = pid[i];
          let best = a;
          if (x > 0 && g[i - 1] && pid[i - 1] > best && lo[pid[i - 1]]) best = pid[i - 1];
          if (x < S - 1 && g[i + 1] && pid[i + 1] > best && lo[pid[i + 1]]) best = pid[i + 1];
          if (y > 0 && g[i - S] && pid[i - S] > best && lo[pid[i - S]]) best = pid[i - S];
          if (y < S - 1 && g[i + S] && pid[i + S] > best && lo[pid[i + S]]) best = pid[i + S];
          if (best > a) out[i] = lo[best];
        } else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = "K";
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const o = i * 4, c = out[i];
      if (c) {
        const p = rgb[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 3 || q[1] > S - 3) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    pid.fill(0);
    lo.length = 1;
    cur = 0;
    post.length = 0;
    xf0();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return temari_ball_16bit;
},
function(){
const daruma_otoshi_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", N: "#2e2034", W: "#ffffff", G: "#ffcb3d",
    a: "#1c5a38", b: "#2e8a52", c: "#5cc080", d: "#a0e8b0",
    e: "#a8741a", f: "#d9a028", g: "#ffcb3d", h: "#fff09a",
    i: "#1c3a8a", j: "#2d5cc0", k: "#5c8ae8", l: "#a0c0ff",
    m: "#a8421a", n: "#e0702a", o: "#ff9a3c", p: "#ffcc80",
    q: "#6e0f1e", r: "#a3162a", s: "#d02432", t: "#ec3d3c", u: "#ff6a58",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de", y: "#fffaf2",
    A: "#5a3216", B: "#8a5a2a", C: "#b8844a", D: "#dcae6e", E: "#f4d8a0", P: "#ff9a8a"
  };
  const N = 48;
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function disc(cx, cy, w, h, ramp) {
    const hw = w / 2, hh = h / 2;
    shape(cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly) => {
      const nx = (lx - cx) / hw, ny = (ly - cy) / hh;
      if (Math.pow(Math.abs(nx), 4) + Math.pow(Math.abs(ny), 4) >= 1) return null;
      return pick(ramp, 0.5 - 0.5 * ny - 0.14 * nx - 0.12 * nx * nx);
    });
    rect(Math.round(cx - hw + 3), Math.round(cy - hh + 1), 5, 1, ramp[ramp.length - 1], ramp);
  }
  function scene(f) {
    const u = f / N;
    const ma = u < 0.3 ? 0.85 * (1 - sm(u / 0.3)) : u < 0.6 ? 0.85 * sm((u - 0.3) / 0.3) : 0.85;
    let dxb = 0;
    if (u >= 0.27 && u < 0.31) dxb = -8 * sm((u - 0.27) / 0.04);
    else if (u >= 0.31 && u < 0.62) dxb = -8 * (1 - sm((u - 0.31) / 0.31));
    const dy = 2.4 * Math.abs(dxb) / 8;
    layer();
    disc(23, 57, 24, 8, "abcd");
    layer();
    disc(23, 49, 22, 8, "efgh");
    layer();
    disc(23 + dxb, 41, 22, 8, "ijkl");
    layer();
    disc(23, 33 + dy, 22, 8, "mnop");
    // だるまの頭
    layer();
    const hy = 21 + dy;
    ell(23, hy, 10.8, 10.2, "qrstu");
    layer("q");
    ell(23, hy + 1, 7.8, 6.8, "vwxy");
    layer(null);
    seg(18, hy - 3.6, 21.4, hy - 5.2, 0.9, 0.9, "N");
    seg(28, hy - 3.6, 24.6, hy - 5.2, 0.9, 0.9, "N");
    ell(19.6, hy - 0.5, 2.2, 2, "N");
    ell(26.4, hy - 0.5, 2.2, 2, "N");
    dot(19, hy - 1, "W"); dot(26, hy - 1, "W");
    seg(22, hy + 3.4, 18.6, hy + 4.4, 0.8, 0.5, "N");
    seg(24, hy + 3.4, 27.4, hy + 4.4, 0.8, 0.5, "N");
    ell(16.8, hy + 2.6, 1.6, 1, "P"); ell(29.2, hy + 2.6, 1.6, 1, "P");
    // 小槌
    xf(ma, 56, 41, 0, 0);
    layer();
    tube(41, 41, 56.5, 41, 1.9, 2.1, "BCDE");
    layer();
    cyl(34, 33, 41, 49, "ABCDE");
    rect(34, 33, 8, 1, "A"); rect(34, 48, 8, 1, "A");
    rect(34, 36, 8, 1, "B"); rect(34, 45, 8, 1, "B");
    xf0();
    if (u >= 0.28 && u < 0.36) sparkle(36, 41, u < 0.32 ? 3 : 2, "W", "h");
  }

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const pid = new Array(S * S).fill(0);
  const lo = [null];
  const post = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, cur = 0;

  function layer(oc) { lo.push(oc === undefined ? "K" : oc); cur = lo.length - 1; }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function xf0() { xf(0, 0, 0, 0, 0); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function sph(nx, ny) {
    const d = nx * nx + ny * ny;
    return -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d);
  }
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) { g[i] = c; if (!over) pid[i] = cur; }
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) { g[Y * S + X] = c; pid[Y * S + X] = cur; }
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
      return pick(ramp, sph(nx, ny));
    }, over);
  }
  function cyl(x0, y0, x1, y1, ramp, over, lt) {
    shape(x0, y0, x1, y1, (lx) => {
      const t = (lx - x0 + 0.5) / (x1 - x0 + 1);
      return pick(ramp, 1 - Math.abs(t - (lt == null ? 0.33 : lt)) * 1.7);
    }, over);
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
  function tube(x0, y0, x1, y1, r0, r1, ramp, over) {
    const ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = ddy / L, ny = -ddx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const r = r0 + (r1 - r0) * t || 1;
      const sd = ((lx - (x0 + t * ddx)) * nx + (ly - (y0 + t * ddy)) * ny) / r;
      return pick(ramp, 0.58 + 0.45 * sd);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }

  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) {
          const a = pid[i];
          let best = a;
          if (x > 0 && g[i - 1] && pid[i - 1] > best && lo[pid[i - 1]]) best = pid[i - 1];
          if (x < S - 1 && g[i + 1] && pid[i + 1] > best && lo[pid[i + 1]]) best = pid[i + 1];
          if (y > 0 && g[i - S] && pid[i - S] > best && lo[pid[i - S]]) best = pid[i - S];
          if (y < S - 1 && g[i + S] && pid[i + S] > best && lo[pid[i + S]]) best = pid[i + S];
          if (best > a) out[i] = lo[best];
        } else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = "K";
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const o = i * 4, c = out[i];
      if (c) {
        const p = rgb[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 3 || q[1] > S - 3) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    pid.fill(0);
    lo.length = 1;
    cur = 0;
    post.length = 0;
    xf0();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return daruma_otoshi_16bit;
},
function(){
const paper_balloon_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", S: "#3a2430", W: "#fff6e8", w: "#d8c8b0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a68",
    f: "#a8741a", g: "#d9a028", h: "#ffcb3d", i: "#ffe066", j: "#fff6b0",
    k: "#1c3a8a", l: "#2d5cc0", m: "#4a82e8", n: "#7aaaff", o: "#b8d4ff",
    p: "#1c5a38", q: "#2e8a52", r: "#4cb870", s: "#78e090", t: "#b0f4c0"
  };
  const N = 48;
  const RAMPS = ["abcde", "fghij", "klmno", "pqrst"];
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function balloon(cx, cy, rx, ry) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      if (Math.pow(Math.abs(nx), 2.4) + Math.pow(Math.abs(ny), 2.4) >= 1) return null;
      const q = nx / Math.sqrt(Math.max(0.2, 1 - ny * ny * 0.75));
      const lon = Math.asin(q < -1 ? -1 : q > 1 ? 1 : q) + 0.55;
      const pos = (lon + Math.PI / 2) / (Math.PI / 4.2);
      const idx = Math.floor(pos), fr = pos - idx;
      if (fr < 0.05 || fr > 0.95) return "S";
      const v = sph(nx * 0.8, ny * 0.8) * 0.85 + 0.1 + 0.18 * Math.sin(fr * Math.PI);
      return pick(RAMPS[((idx % 4) + 4) % 4], v);
    });
  }
  function scene(f) {
    const u = f / N;
    let hop = 0, s = 0;
    if (u < 0.6) hop = 11 * Math.sin(Math.PI * u / 0.6);
    else if (u < 0.76) s = Math.sin(Math.PI * (u - 0.6) / 0.16);
    else if (u < 0.9) s = -0.4 * Math.sin(Math.PI * (u - 0.76) / 0.14);
    const rx = 24 * (1 + 0.15 * s), ry = 20.5 * (1 - 0.2 * s);
    const cy = 57 - ry - hop;
    layer();
    balloon(34, cy, rx, ry);
    // 上下のくぼみ
    layer(null);
    ell(34, cy - ry + 1.8, 3.6, 1.4, "S");
    rect(33, Math.round(cy - ry + 1), 2, 1, "W");
    ell(34, cy + ry - 1.8, 3.6, 1.4, "S");
    rect(33, Math.round(cy + ry - 2), 2, 1, "w");
    // つや
    ell(23, cy - 8, 2.4, 4.4, "W", "ejotf");
    dot(27, Math.round(cy - 13), "W");
    // 着地のしわ
    if (s > 0.25) {
      const by = cy + ry;
      seg(34 - 11, by - 4, 34 - 7, by - 2.4, 0.5, 0.5, "S");
      seg(34 + 11, by - 4, 34 + 7, by - 2.4, 0.5, 0.5, "S");
      seg(34 - 4, by - 1.6, 34 + 4, by - 1.4, 0.4, 0.4, "S");
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const pid = new Array(S * S).fill(0);
  const lo = [null];
  const post = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, cur = 0;

  function layer(oc) { lo.push(oc === undefined ? "K" : oc); cur = lo.length - 1; }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function xf0() { xf(0, 0, 0, 0, 0); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function sph(nx, ny) {
    const d = nx * nx + ny * ny;
    return -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d);
  }
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) { g[i] = c; if (!over) pid[i] = cur; }
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) { g[Y * S + X] = c; pid[Y * S + X] = cur; }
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
      return pick(ramp, sph(nx, ny));
    }, over);
  }
  function cyl(x0, y0, x1, y1, ramp, over, lt) {
    shape(x0, y0, x1, y1, (lx) => {
      const t = (lx - x0 + 0.5) / (x1 - x0 + 1);
      return pick(ramp, 1 - Math.abs(t - (lt == null ? 0.33 : lt)) * 1.7);
    }, over);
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
  function tube(x0, y0, x1, y1, r0, r1, ramp, over) {
    const ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = ddy / L, ny = -ddx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const r = r0 + (r1 - r0) * t || 1;
      const sd = ((lx - (x0 + t * ddx)) * nx + (ly - (y0 + t * ddy)) * ny) / r;
      return pick(ramp, 0.58 + 0.45 * sd);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }

  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) {
          const a = pid[i];
          let best = a;
          if (x > 0 && g[i - 1] && pid[i - 1] > best && lo[pid[i - 1]]) best = pid[i - 1];
          if (x < S - 1 && g[i + 1] && pid[i + 1] > best && lo[pid[i + 1]]) best = pid[i + 1];
          if (y > 0 && g[i - S] && pid[i - S] > best && lo[pid[i - S]]) best = pid[i - S];
          if (y < S - 1 && g[i + S] && pid[i + S] > best && lo[pid[i + S]]) best = pid[i + S];
          if (best > a) out[i] = lo[best];
        } else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = "K";
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const o = i * 4, c = out[i];
      if (c) {
        const p = rgb[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 3 || q[1] > S - 3) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    pid.fill(0);
    lo.length = 1;
    cur = 0;
    post.length = 0;
    xf0();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return paper_balloon_16bit;
},
function(){
const fukimodoshi_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#d8d0e0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#1c5a38", g: "#2e8a52", h: "#4cb870", i: "#8fe0a0", j: "#d0ffd8",
    k: "#a8741a", l: "#d9a028", m: "#ffcb3d", n: "#ffe066", o: "#fff6b0"
  };
  const N = 48;
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function scene(f) {
    const u = f / N;
    const e = u < 0.1 ? 0 : u < 0.3 ? sm((u - 0.1) / 0.2) : u < 0.5 ? 1 : u < 0.8 ? 1 - sm((u - 0.5) / 0.3) : 0;
    const ls = 22 * e, rc = 13 - 4.5 * e;
    const xe = 22 + ls;
    // 巻いた紙筒（まっすぐ伸びた部分）
    if (ls > 0.5) {
      layer();
      shape(20, 28, xe + 2, 40, (lx, ly) => {
        const ny = (ly - 34) / 4.6;
        if (ny < -1 || ny > 1 || lx > xe + 1) return null;
        const w = (lx - 21) + (ly - 34) * 1.1 + 200;
        const fr = (w / 3.6) % 1;
        const idx = Math.floor(w / 3.6) & 1;
        if (fr < 0.14) return idx ? "f" : "k";
        const v = 0.58 - 0.5 * ny;
        return pick(idx ? "ghij" : "lmno", v);
      });
    }
    // 先端の渦巻き
    layer();
    const ccx = xe + rc * 0.75, ccy = 34;
    const spin = e * 1.2;
    shape(ccx - rc, ccy - rc, ccx + rc, ccy + rc, (lx, ly) => {
      const dx = lx - ccx, dy = ly - ccy, r = Math.sqrt(dx * dx + dy * dy);
      if (r >= rc) return null;
      if (r < 1.6) return "k";
      const an = Math.atan2(dy, dx);
      const w = (r / rc) * 2.3 + an / (2 * Math.PI) + spin;
      const fr = w - Math.floor(w);
      const idx = Math.floor(w * 2) & 1;
      const fr2 = (w * 2) - Math.floor(w * 2);
      const v = sph(dx / rc * 0.8, dy / rc * 0.8) * 0.8 + 0.08;
      if (fr2 < 0.24) return idx ? "k" : "f";
      return pick(idx ? "lmno" : "ghij", v);
    });
    // 吹き口
    layer();
    tube(8, 34, 22, 34, 3, 5.2, "abcde");
    layer();
    ell(7.5, 34, 2.2, 3.4, "wW");
    rect(20, 29, 3, 10, "w");
    rect(20, 29, 1, 10, "W");
  }

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const pid = new Array(S * S).fill(0);
  const lo = [null];
  const post = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, cur = 0;

  function layer(oc) { lo.push(oc === undefined ? "K" : oc); cur = lo.length - 1; }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function xf0() { xf(0, 0, 0, 0, 0); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function sph(nx, ny) {
    const d = nx * nx + ny * ny;
    return -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d);
  }
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) { g[i] = c; if (!over) pid[i] = cur; }
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) { g[Y * S + X] = c; pid[Y * S + X] = cur; }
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
      return pick(ramp, sph(nx, ny));
    }, over);
  }
  function cyl(x0, y0, x1, y1, ramp, over, lt) {
    shape(x0, y0, x1, y1, (lx) => {
      const t = (lx - x0 + 0.5) / (x1 - x0 + 1);
      return pick(ramp, 1 - Math.abs(t - (lt == null ? 0.33 : lt)) * 1.7);
    }, over);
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
  function tube(x0, y0, x1, y1, r0, r1, ramp, over) {
    const ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = ddy / L, ny = -ddx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const r = r0 + (r1 - r0) * t || 1;
      const sd = ((lx - (x0 + t * ddx)) * nx + (ly - (y0 + t * ddy)) * ny) / r;
      return pick(ramp, 0.58 + 0.45 * sd);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }

  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) {
          const a = pid[i];
          let best = a;
          if (x > 0 && g[i - 1] && pid[i - 1] > best && lo[pid[i - 1]]) best = pid[i - 1];
          if (x < S - 1 && g[i + 1] && pid[i + 1] > best && lo[pid[i + 1]]) best = pid[i + 1];
          if (y > 0 && g[i - S] && pid[i - S] > best && lo[pid[i - S]]) best = pid[i - S];
          if (y < S - 1 && g[i + S] && pid[i + S] > best && lo[pid[i + S]]) best = pid[i + S];
          if (best > a) out[i] = lo[best];
        } else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = "K";
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const o = i * 4, c = out[i];
      if (c) {
        const p = rgb[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 3 || q[1] > S - 3) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    pid.fill(0);
    lo.length = 1;
    cur = 0;
    post.length = 0;
    xf0();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fukimodoshi_16bit;
},
function(){
const otedama_bags_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#5e0e18", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a68",
    f: "#3a1a5a", g: "#5e2e8c", h: "#8650b8", i: "#b080e0", j: "#d8b0ff",
    k: "#14306a", l: "#245aa8", m: "#3c82d8", n: "#6cb0f4", o: "#b0dcff",
    p: "#ffcb3d", q: "#fff09a", r: "#c28a1c"
  };
  const N = 48;
  const RAMPS = ["abcde", "fghij", "klmno"];
  function bag(cx, cy, ang, kind) {
    const ramp = RAMPS[kind];
    xf(ang, cx, cy, 0, 0);
    layer();
    shape(cx - 14, cy - 12, cx + 14, cy + 12, (lx, ly) => {
      const nx = (lx - cx) / 12.5, ny = (ly - cy) / 9.5, m = Math.pow(Math.abs(nx), 3) + Math.pow(Math.abs(ny), 3);
      if (m >= 1) return null;
      let v = 0.42 + 0.5 * (1 - m) - 0.2 * nx - 0.28 * ny;
      if (m > 0.68 && m < 0.78) return ramp[0];
      if (m >= 0.78) v += 0.08;
      const x = Math.floor(lx - cx + 40), y = Math.floor(ly - cy + 40);
      if (kind === 0 && ((x + (y >> 1 & 1) * 2) % 4 === 0) && (y % 3 === 0) && m < 0.62) return v > 0.5 ? "q" : "p";
      if (kind === 1 && m < 0.62 && ((x + y) % 5 === 0 || (x - y + 80) % 5 === 0)) return v > 0.5 ? "W" : "j";
      if (kind === 2 && m < 0.62 && ((x + y) % 6 < 2)) return v > 0.5 ? "o" : "n";
      return pick(ramp, v);
    });
    layer(null);
    dot(Math.round(cx), Math.round(cy), ramp[0]);
    dot(Math.round(cx) - 1, Math.round(cy), ramp[1]); dot(Math.round(cx) + 1, Math.round(cy), ramp[1]);
    dot(Math.round(cx), Math.round(cy) - 1, ramp[1]); dot(Math.round(cx), Math.round(cy) + 1, ramp[1]);
    xf0();
  }
  function scene(f) {
    const ph = f * 2 * Math.PI / N;
    const bags = [];
    for (let i = 0; i < 3; i++) {
      const th = ph + i * 2 * Math.PI / 3;
      bags.push({ x: 34 + 15 * Math.cos(th), y: 36 + 9 * Math.sin(th), a: 0.3 * Math.sin(th * 2 + i), k: i, d: Math.sin(th) });
    }
    bags.sort((p, q) => p.d - q.d);
    for (const b of bags) bag(b.x, b.y, b.a, b.k);
  }

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const pid = new Array(S * S).fill(0);
  const lo = [null];
  const post = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, cur = 0;

  function layer(oc) { lo.push(oc === undefined ? "K" : oc); cur = lo.length - 1; }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function xf0() { xf(0, 0, 0, 0, 0); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function sph(nx, ny) {
    const d = nx * nx + ny * ny;
    return -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d);
  }
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) { g[i] = c; if (!over) pid[i] = cur; }
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) { g[Y * S + X] = c; pid[Y * S + X] = cur; }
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
      return pick(ramp, sph(nx, ny));
    }, over);
  }
  function cyl(x0, y0, x1, y1, ramp, over, lt) {
    shape(x0, y0, x1, y1, (lx) => {
      const t = (lx - x0 + 0.5) / (x1 - x0 + 1);
      return pick(ramp, 1 - Math.abs(t - (lt == null ? 0.33 : lt)) * 1.7);
    }, over);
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
  function tube(x0, y0, x1, y1, r0, r1, ramp, over) {
    const ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = ddy / L, ny = -ddx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const r = r0 + (r1 - r0) * t || 1;
      const sd = ((lx - (x0 + t * ddx)) * nx + (ly - (y0 + t * ddy)) * ny) / r;
      return pick(ramp, 0.58 + 0.45 * sd);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }

  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) {
          const a = pid[i];
          let best = a;
          if (x > 0 && g[i - 1] && pid[i - 1] > best && lo[pid[i - 1]]) best = pid[i - 1];
          if (x < S - 1 && g[i + 1] && pid[i + 1] > best && lo[pid[i + 1]]) best = pid[i + 1];
          if (y > 0 && g[i - S] && pid[i - S] > best && lo[pid[i - S]]) best = pid[i - S];
          if (y < S - 1 && g[i + S] && pid[i + S] > best && lo[pid[i + S]]) best = pid[i + S];
          if (best > a) out[i] = lo[best];
        } else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = "K";
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const o = i * 4, c = out[i];
      if (c) {
        const p = rgb[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 3 || q[1] > S - 3) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    pid.fill(0);
    lo.length = 1;
    cur = 0;
    post.length = 0;
    xf0();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return otedama_bags_16bit;
},
function(){
const menko_discs_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#5e0e18", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a",
    j: "#0e1a3e", k: "#1b2f6a", l: "#2d4a96", m: "#4a6cc0",
    y: "#6a4a30", z: "#c8b890"
  };
  const N = 48;
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function faceA(nx, ny) {
    const r = Math.sqrt(nx * nx + ny * ny), an = Math.atan2(ny, nx);
    const lit = 0.55 - 0.22 * ny - 0.18 * nx;
    if (r > 0.86) return pick("jklm", lit + (Math.floor((an + 3.2) * 4) % 2 ? 0.05 : 0.0));
    if (r > 0.76) return pick("fghi", lit + 0.1);
    if (r < 0.14) return pick("jkl", lit);
    if (r < 0.32) return pick("fghi", lit + 0.1);
    const sec = Math.floor((an + Math.PI) / (2 * Math.PI) * 16);
    if (r < 0.4) return pick("abc", lit);
    return pick((sec & 1) ? "abcd" : "bcde", lit + (r > 0.64 ? -0.1 : 0));
  }
  function faceB(nx, ny) {
    const r = Math.sqrt(nx * nx + ny * ny), an = Math.atan2(ny, nx);
    const lit = 0.55 - 0.22 * ny - 0.18 * nx;
    if (r > 0.86) return pick("abcd", lit);
    if (r > 0.76) return pick("fghi", lit + 0.1);
    const rs = 0.7 * (0.38 + 0.62 * Math.pow(Math.abs(Math.cos(2.5 * (an + Math.PI / 2))), 1.6));
    if (r < 0.2) return pick("abcd", lit);
    if (r < rs) return pick("fghi", lit + 0.1);
    return pick("jklm", lit);
  }
  function menko(cx, cy, R, c, side) {
    const ry = Math.max(R * Math.abs(c), 2.2);
    ell(cx, cy + 2.4, R, ry, "yz");
    rect(Math.round(cx - R), Math.round(cy), Math.round(R * 2) + 1, 3, (lx, ly) => {
      const nx = (lx - cx) / R;
      return nx * nx < 0.96 ? "z" : "y";
    }, "yz");
    shape(cx - R, cy - ry, cx + R, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / R, ny = (ly - cy) / ry;
      if (nx * nx + ny * ny >= 1) return null;
      return side ? faceB(nx, ny) : faceA(nx, ny);
    });
  }
  function scene(f) {
    const u = f / N;
    // 奥の1枚（動かない）
    layer();
    menko(25, 41, 17.5, 1, 1);
    // 手前の1枚が裏返る
    let phi = 0, hop = 0;
    if (u >= 0.05 && u < 0.45) { const t = (u - 0.05) / 0.4; phi = Math.PI * sm(t); hop = 9 * Math.sin(Math.PI * t); }
    else if (u >= 0.45 && u < 0.55) phi = Math.PI;
    else if (u >= 0.55 && u < 0.95) { const t = (u - 0.55) / 0.4; phi = Math.PI + Math.PI * sm(t); hop = 9 * Math.sin(Math.PI * t); }
    else if (u >= 0.95) phi = 2 * Math.PI;
    const c = Math.cos(phi);
    layer();
    menko(42, 31 - hop, 17.5, c, c < 0 ? 1 : 0);
  }

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const pid = new Array(S * S).fill(0);
  const lo = [null];
  const post = [];
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, cur = 0;

  function layer(oc) { lo.push(oc === undefined ? "K" : oc); cur = lo.length - 1; }
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function xf0() { xf(0, 0, 0, 0, 0); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function sph(nx, ny) {
    const d = nx * nx + ny * ny;
    return -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(d >= 1 ? 0 : 1 - d);
  }
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) { g[i] = c; if (!over) pid[i] = cur; }
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) { g[Y * S + X] = c; pid[Y * S + X] = cur; }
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
      return pick(ramp, sph(nx, ny));
    }, over);
  }
  function cyl(x0, y0, x1, y1, ramp, over, lt) {
    shape(x0, y0, x1, y1, (lx) => {
      const t = (lx - x0 + 0.5) / (x1 - x0 + 1);
      return pick(ramp, 1 - Math.abs(t - (lt == null ? 0.33 : lt)) * 1.7);
    }, over);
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
  function tube(x0, y0, x1, y1, r0, r1, ramp, over) {
    const ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = ddy / L, ny = -ddx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const r = r0 + (r1 - r0) * t || 1;
      const sd = ((lx - (x0 + t * ddx)) * nx + (ly - (y0 + t * ddy)) * ny) / r;
      return pick(ramp, 0.58 + 0.45 * sd);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }

  function flush() {
    const d = img.data;
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) {
          const a = pid[i];
          let best = a;
          if (x > 0 && g[i - 1] && pid[i - 1] > best && lo[pid[i - 1]]) best = pid[i - 1];
          if (x < S - 1 && g[i + 1] && pid[i + 1] > best && lo[pid[i + 1]]) best = pid[i + 1];
          if (y > 0 && g[i - S] && pid[i - S] > best && lo[pid[i - S]]) best = pid[i - S];
          if (y < S - 1 && g[i + S] && pid[i + S] > best && lo[pid[i + S]]) best = pid[i + S];
          if (best > a) out[i] = lo[best];
        } else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = "K";
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const o = i * 4, c = out[i];
      if (c) {
        const p = rgb[c];
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    for (const q of post) {
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 3 || q[1] > S - 3) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    pid.fill(0);
    lo.length = 1;
    cur = 0;
    post.length = 0;
    xf0();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return menko_discs_16bit;
}
]);
