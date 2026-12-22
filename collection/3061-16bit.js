window.pixelBatch("3061-16bit",[
function(){
const fukuwarai_board_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", N: "#251728",
    a: "#c8b4b8", b: "#e4d4d4", c: "#f6ecec", d: "#fffafa",
    h: "#14101c", i: "#2a2234", j: "#433a52", k: "#6a5a80",
    r: "#a01830", s: "#d82c44", t: "#ff5a68", u: "#ffa0a8",
    v: "#e8a8a0", R: "#c82030", T: "#ff6a70", G: "#ffcb3d", g: "#c28a1c", W: "#ffffff"
  };
  const N = 48;
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function brow(cx, cy, dx, dy, rot, flip) {
    xf(rot, cx, cy, dx, dy);
    layer(null);
    const s = flip ? -1 : 1;
    tube(cx - 5.5 * s, cy + 1.6, cx - 2 * s, cy - 0.6, 1.1, 1.5, "NNN");
    tube(cx - 2 * s, cy - 0.6, cx + 2.5 * s, cy - 1, 1.5, 1.4, "NNN");
    tube(cx + 2.5 * s, cy - 1, cx + 6 * s, cy + 1.2, 1.4, 0.8, "NNN");
    xf0();
  }
  function eye(cx, cy, dx, dy) {
    xf(0, cx, cy, dx, dy);
    layer(null);
    seg(cx - 3.4, cy + 0.8, cx, cy - 1.2, 0.7, 0.9, "N");
    seg(cx, cy - 1.2, cx + 3.4, cy + 0.8, 0.9, 0.7, "N");
    xf0();
  }
  function scene(f) {
    const ph = f * 2 * Math.PI / N;
    const a = sm(0.5 - 0.75 * Math.cos(ph));
    // 髪
    layer();
    ell(34, 23, 23, 18, "hijk");
    ell(12.5, 33, 5, 8.5, "hijk");
    ell(55.5, 33, 5, 8.5, "hijk");
    dot(11, 28, "k"); dot(12, 27, "k"); dot(54, 27, "k");
    // 顔
    layer("h");
    ell(34, 37, 20.5, 22, "abcd");
    layer(null);
    seg(34, 5, 34, 14, 0.8, 0.8, "h");
    seg(27, 8, 22, 14, 0.5, 0.5, "k");
    seg(41, 8, 46, 14, 0.5, 0.5, "k");
    seg(30, 7, 27, 9.5, 0.5, 0.5, "k");
    ell(54, 26.5, 1.8, 1.8, "tsr");
    dot(53, 26, "u");
    // 福笑いのパーツ
    brow(25, 24.5, -3.2 * a, -4.2 * a, 0.5 * a, false);
    brow(43, 24.5, 1.5 * a, 3 * a, -0.4 * a, true);
    eye(26.5, 31.5, 1.6 * a, 0.5 * a);
    eye(41.5, 31.5, 0, -1 * a);
    layer("K");
    ell(21 - 3.4 * a, 41 + 3 * a, 5.4, 4.8, "rstu");
    layer("K");
    ell(47 + 2.4 * a, 41 - 4.2 * a, 5.4, 4.8, "rstu");
    layer(null);
    ell(34 + 1.6 * a, 39 - 1.6 * a, 2.4, 1.9, "vc");
    dot(Math.round(33 + 1.6 * a), Math.round(40 - 1.6 * a), "R");
    dot(Math.round(35 + 1.6 * a), Math.round(40 - 1.6 * a), "R");
    layer("K");
    const mx = 34 + 2.2 * a, my = 48 + 1.2 * a;
    ell(mx, my, 4.2, 2.5, "RTT");
    seg(mx - 3, my - 0.4, mx + 3, my - 0.4, 0.4, 0.4, "r");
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
return fukuwarai_board_16bit;
},
function(){
const kintsugi_bowl_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#0a1030", b: "#14204e", c: "#1f3470", d: "#2f4c96", e: "#4a6ec0", f: "#9ab4ee",
    g: "#8a6a48", h: "#b08c62", i: "#d4b080", j: "#ecd2a4",
    l: "#c28a1c", m: "#ffcb3d", n: "#fff09a", k: "#7a4e10",
    o: "#060a1c", p: "#0e1636", q: "#18244e"
  };
  const N = 48;
  const BODY = "abcdef";
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  const MAIN = [[41, 19.5], [38, 26], [42.5, 31], [37, 38], [40.5, 44], [35, 50.5]];
  const BR1 = [[38, 26], [31.5, 29], [29.5, 35.5]];
  const BR2 = [[37, 38], [30.5, 42], [27.5, 47]];
  function hwAt(y) { const t = (y - 17) / 34; return 24.5 * Math.sqrt(1 - Math.pow((t < 0 ? 0 : t) * 0.88, 2)); }
  function xAt(y) {
    for (let i = 1; i < MAIN.length; i++) {
      const a = MAIN[i - 1], b = MAIN[i];
      if (y >= a[1] && y <= b[1]) return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]);
    }
    return 38;
  }
  function scene(f) {
    const u = f / N;
    const p = u < 0.06 ? 0 : u < 0.72 ? (u - 0.06) / 0.66 : 1.2;
    const yl = 52 - 36 * p;
    // 器の胴
    layer();
    shape(8, 12, 60, 60, (lx, ly) => {
      if (ly < 17 || ly > 51.5) return null;
      const hw = hwAt(ly);
      const t = (lx - (34 - hw)) / (2 * hw);
      if (t < 0 || t > 1) return null;
      let v = 1 - Math.abs(t - 0.3) * 1.55;
      if (t > 0.17 && t < 0.25 && ly > 22 && ly < 40) v = 1.0;
      if (ly < 21) v -= 0.1;
      if (ly > 47) v -= 0.15;
      if (hash(Math.floor(lx / 2), Math.floor(ly / 3)) > 0.93) v -= 0.12;
      return pick(BODY, v * 0.86);
    });
    // 口縁と内側
    layer("a");
    ell(34, 17, 24.8, 4.8, "cdef");
    ell(34, 17.5, 22.8, 3.4, "opq");
    ell(34, 16.6, 21.4, 2.2, "pq");
    // 高台
    layer("a");
    shape(22, 50, 46, 58, (lx, ly) => {
      if (ly > 57.2 && Math.abs(lx - 34) > 8.5) return null;
      const t = (lx - 23) / 22;
      if (t < 0 || t > 1) return null;
      return pick("ghij", 1 - Math.abs(t - 0.3) * 1.6 - (ly > 55 ? 0.15 : 0));
    });
    rect(23, 50, 22, 1, "b");
    // 金継ぎのひび
    layer(null);
    const gold = (lx, ly, x, y) => {
      const d = Math.abs(ly - yl);
      if (d < 1.4) return "W";
      if (d < 3.6) return "n";
      return hash(x, y) > 0.55 ? "m" : "l";
    };
    for (const path of [MAIN, BR1, BR2]) {
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1], b = path[i];
        seg(a[0], a[1], b[0], b[1], path === MAIN ? 1.35 : 1.0, path === MAIN ? 1.35 : 0.9, gold, BODY);
      }
    }
    if (yl > 21 && yl < 51) sparkle(xAt(yl), yl, 2, "n", "W");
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
return kintsugi_bowl_16bit;
},
function(){
const edo_kiriko_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", z: "#16204a",
    a: "#aac4e8", b: "#cfe0f6", c: "#e8f2ff", d: "#ffffff",
    e: "#0a1440", f: "#14266e", g: "#1f3d9a", h: "#3563c8", i: "#6a96ec",
    j: "#b8d4ff", k: "#ffffff", l: "#8ab4f0"
  };
  const N = 48;
  const IND = "efghi";
  const CLR = "abcd";
  function hwAt(y) { return 19 - 3.2 * (y - 15) / 42; }
  const STAR = [];
  for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8, r = k & 1 ? 3.4 : 9;
    STAR.push([34 + Math.cos(a) * r, 46 + Math.sin(a) * r]);
  }
  function scene(f) {
    const u = f / N;
    const s0 = u < 0.08 ? -40 : u < 0.72 ? -26 + 64 * (u - 0.08) / 0.64 : 60;
    layer();
    shape(12, 12, 56, 62, (lx, ly) => {
      if (ly < 15) return null;
      const hw = hwAt(ly);
      const nx = (lx - 34) / hw;
      if (nx < -1 || nx > 1) return null;
      if (ly > 57 + 3.4 * Math.sqrt(1 - nx * nx)) return null;
      const arc = Math.asin(nx * 0.97) * hw * 1.2;
      const band = Math.abs((lx - 0.9 * ly) - s0) < 3.2 ? 0.36 : 0;
      let v = 1 - Math.abs(nx + 0.4) * 0.75 + band;
      if (ly < 25) {
        // 透明なガラス部分
        if (nx > -0.88 && nx < -0.7) v += 0.3;
        return pick(CLR, v * 0.9 + 0.1);
      }
      if (ly < 28) {
        return ((Math.floor(lx) + Math.floor(ly)) & 1) || ly > 26.5 ? pick(IND, v * 0.8) : pick(CLR, v * 0.9 + 0.1);
      }
      if (ly > 51) return pick(CLR, v * 0.9 + 0.1 - (ly < 52 ? 0.25 : 0));
      // 矢来（斜め格子）
      const a1 = (arc + ly + 400) % 7, a2 = (arc - ly + 400) % 7;
      if (a1 < 1 || a2 < 1) return band > 0 ? "k" : pick("ijl", v * 1.0);
      if (Math.abs(ly - 38) < 0.6) return band > 0 ? "k" : "l";
      return pick(IND, v * 0.9 - (nx > 0.55 ? 0.1 : 0));
    });
    // 口縁
    layer("e");
    ell(34, 15.2, 19.2, 3.6, "cdd");
    ell(34, 15.8, 17.2, 2.4, "bcb");
    // 星のカット
    layer(null);
    poly(STAR, (lx, ly) => {
      const d = Math.abs((lx - 0.9 * ly) - s0);
      if (d < 3.2) return "k";
      return (lx + ly) % 4 < 1.5 ? "j" : "l";
    });
    ell(34, 46, 1.6, 1.6, "g");
    if (Math.abs((34 - 0.9 * 46) - s0) < 5) sparkle(34, 46, 3, "k", "j");
    // 小さなダイヤ
    for (const [cx, cy] of [[24, 33], [44, 33], [24, 33 + 0], [34, 33]]) {
      const lit = Math.abs((cx - 0.9 * cy) - s0) < 4.5;
      poly([[cx, cy - 2.4], [cx + 2.4, cy], [cx, cy + 2.4], [cx - 2.4, cy]], lit ? "k" : "j");
    }
    if (Math.abs((44 - 0.9 * 33) - s0) < 4.5) sparkle(44, 33, 2, "k", "j");
    if (Math.abs((24 - 0.9 * 33) - s0) < 4.5) sparkle(24, 33, 2, "k", "j");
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
return edo_kiriko_16bit;
},
function(){
const lacquer_bowl_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#0c0910", b: "#181320", c: "#2a2234", d: "#433a52", e: "#6a5c7e", f: "#a8a0c0",
    g: "#6a0e18", h: "#a8182a", i: "#d82e38", j: "#ff5a50",
    k: "#7a4e10", l: "#c28a1c", m: "#ffcb3d", n: "#fff09a"
  };
  const N = 48;
  const LAC = "abcdef";
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function scene(f) {
    const u = f / N;
    const L = u < 0.12 ? 0 : u < 0.38 ? 5 * sm((u - 0.12) / 0.26) : u < 0.56 ? 5 : u < 0.8 ? 5 * (1 - sm((u - 0.56) / 0.24)) : 0;
    const ly0 = 33;
    // 高台
    layer();
    shape(24, 52, 44, 61, (lx, ly) => {
      const t = (lx - 25) / 18;
      if (t < 0 || t > 1) return null;
      if (ly > 59.4 && (t < 0.04 || t > 0.96)) return null;
      return pick(LAC, 1 - Math.abs(t - 0.3) * 1.5 - 0.1);
    });
    rect(25, 52, 18, 1, "l");
    // 椀の胴
    layer();
    shape(8, 30, 60, 60, (lx, ly) => {
      const nx = (lx - 34) / 24, ny = (ly - ly0) / 24.5;
      if (ly < ly0 || nx * nx + ny * ny >= 1) return null;
      return pick(LAC, sph(nx * 0.95, ny * 0.95 - 0.28) * 0.72);
    });
    // 内側の朱
    layer("a");
    ell(34, ly0, 24.2, 5, "bcd");
    ell(34, ly0 + 0.4, 22, 3.8, "ghij");
    ell(34, ly0 - 0.6, 20.6, 2.2, "gh");
    // ふた
    const cy = ly0 - L;
    layer("a");
    shape(8, 12, 60, 44, (lx, ly) => {
      const nx = (lx - 34) / 24;
      let inside = false, v = 0;
      if (ly <= cy) {
        const ny = (ly - cy) / 13;
        if (nx * nx + ny * ny < 1) { inside = true; v = sph(nx * 0.95, ny * 0.95 + 0.12) * 0.74; }
      } else {
        const ny = (ly - cy) / 4.8;
        if (nx * nx + ny * ny < 1) { inside = true; v = sph(nx * 0.9, ny * 0.5 - 0.05) * 0.55; }
      }
      if (!inside) return null;
      const lip = ly > cy - 1.4 + 1.2 * 0 && ly <= cy + 5.4 && (nx * nx + ((ly - cy) / 4.8) * ((ly - cy) / 4.8)) > 0.55;
      if (ly > cy - 0.8 && ly < cy + 1.4 && Math.abs(nx) < 0.98) return pick("klmn", 0.5 + (v - 0.5) * 0.6 + 0.12);
      return pick(LAC, v);
    });
    // つまみ
    layer("a");
    ell(34, cy - 13.4, 7.8, 2.8, "bcde");
    ell(34, cy - 13.6, 5, 1.5, "a");
    rect(29, Math.round(cy - 14), 10, 1, "l", "bcde");
    // 金の紅葉
    layer(null);
    const mx = 34, my = cy - 6.4;
    shape(mx - 9, my - 9, mx + 9, my + 10, (lx, ly) => {
      const dx = lx - mx, dy = ly - my, r = Math.sqrt(dx * dx + dy * dy), an = Math.atan2(dy, dx);
      const c = Math.cos(2.5 * (an + Math.PI / 2));
      const R = 7.8 * (0.34 + 0.66 * Math.pow(Math.abs(c), 0.7));
      if (dy > 0 && Math.abs(dx) < 0.8 && r < 9.2) return "l";
      if (r >= R) return null;
      if (Math.abs(Math.sin(2.5 * (an + Math.PI / 2))) < 0.12 && r > 1.2) return "k";
      return pick("klmn", 0.55 - 0.5 * (dy / 8) - 0.35 * (dx / 8) + 0.2);
    });
    // 艶
    layer(null);
    ell(18, ly0 + 11, 1.8, 5.5, "e", LAC);
    ell(22, cy - 9, 3.4, 1.6, "e", LAC);
    rect(15, Math.round(cy - 10), 2, 2, "f", LAC);
    if (L > 3) sparkle(56 - 4, ly0 - 1, 1, "n", "m");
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
return lacquer_bowl_16bit;
},
function(){
const tetsubin_kettle_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", a: "#0e0e14", b: "#1a1a22", c: "#2a2a36", d: "#3e3e4c", e: "#58586a", f: "#7c7c92", g: "#a8a8bc",
    h: "#7a4e10", i: "#c28a1c", j: "#ffcb3d", k: "#fff09a", s: "#f4f7fc", t: "#c4d0de"
  };
  const N = 48;
  const IRON = "abcdefg";
  function puff(x, y, r) {
    const R = Math.ceil(r);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        if (dx * dx + dy * dy <= r * r) glint(x + dx, y + dy, dx + dy > r * 0.45 ? "t" : "s");
      }
    }
  }
  function scene(f) {
    const u = f / N;
    // つる
    layer();
    let px = 13.5, py = 32;
    for (let k = 1; k <= 30; k++) {
      const a = Math.PI + Math.PI * k / 30;
      const nx = 34 + 21 * Math.cos(a), ny = 32 + 26 * Math.sin(a);
      tube(px, py, nx, ny, 1.7, 1.7, "bcdefg");
      px = nx; py = ny;
    }
    // 注ぎ口
    layer();
    tube(15, 48, 9.5, 43.5, 5, 4.2, "abcdef");
    tube(9.5, 43.5, 6.5, 36, 4.2, 3.2, "abcdef");
    tube(6.5, 36, 8.2, 29.5, 3.2, 2.6, "abcdef");
    layer();
    ell(8.2, 29, 2.8, 1.5, "a");
    // 胴（あられ模様）
    layer();
    shape(10, 18, 58, 62, (lx, ly) => {
      const nx = (lx - 34) / 22, ny = (ly - 40) / 18.8;
      if (nx * nx + ny * ny >= 1) return null;
      const row = Math.floor(ly / 2.8);
      const bx = (lx + (row & 1) * 1.6) / 3.2, by = ly / 2.8;
      const fx = bx - Math.floor(bx) - 0.5, fy = by - Math.floor(by) - 0.5;
      let b = 0;
      if (fx + fy < -0.36) b = 1; else if (fx + fy > 0.3) b = -1;
      const v = sph(nx, ny) * 0.68;
      let k = Math.floor(v * 7) + b;
      return IRON[k < 0 ? 0 : k > 6 ? 6 : k];
    });
    // ふた
    layer();
    ell(34, 23.2, 11, 4.4, "bcdef");
    layer();
    ell(34, 17.6, 3.4, 3.2, "hijk");
    rect(30, 22, 9, 1, "d", "bcdef");
    // 取っ手の付け根
    layer();
    ell(13.5, 33, 3, 3.6, "bcde");
    ell(54.5, 33, 3, 3.6, "bcde");
    // つや
    layer(null);
    ell(21, 36, 1.6, 6, "g", "cdef");
    dot(25, 27, "g"); dot(26, 27, "f");
    // 湯気
    for (let k = 0; k < 6; k++) {
      const a = (u * 1 + k / 6) % 1;
      const r = 2.7 * Math.sin(Math.PI * a) + 0.4;
      puff(Math.round(8.2 + 2.8 * Math.sin(a * 6 + k * 1.3)), Math.round(26.5 - 19 * a), r);
    }
    for (let k = 0; k < 3; k++) {
      const a = (u * 1 + k / 3 + 0.2) % 1;
      const r = 1.8 * Math.sin(Math.PI * a) + 0.2;
      puff(Math.round(40 + 2 * Math.sin(a * 5 + k)), Math.round(15 - 7 * a), r);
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
return tetsubin_kettle_16bit;
},
function(){
const chasen_whisk_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", a: "#6a4a26", b: "#92683a", c: "#bc9060", d: "#dcb884", e: "#f2d8a6", f: "#fff0cc",
    g: "#3e2814", h: "#2a2a34", i: "#5a3c20"
  };
  const N = 48;
  const T = 14;
  function rad(s) { return 4.4 + 11.6 * Math.sin(Math.PI * Math.pow(s, 0.82)); }
  function yy(s) { return 27 + 33 * s + (s > 0.88 ? -8 * (s - 0.88) : 0); }
  function scene(f) {
    const ph = f * 2 * Math.PI / N;
    const spin = 4 * (2 * Math.PI / T) * (f / N);
    const flex = 1 + 0.07 * Math.sin(2 * ph);
    // 持ち手
    layer();
    cyl(29, 6, 39, 27, "abcdef");
    ell(34, 6.4, 5.2, 1.8, "def");
    rect(29, 18, 11, 2, "b", "abcdef");
    rect(29, 17, 11, 1, "e", "abcdef");
    // 穂先の芯
    layer();
    shape(14, 26, 54, 63, (lx, ly) => {
      if (ly < 27 || ly > 59) return null;
      const s = (ly - 27) / 33;
      const hw = rad(s) * flex * 0.58;
      const t = (lx - (34 - hw)) / (2 * hw);
      if (t < 0 || t > 1) return null;
      return pick("gia", 0.8 - Math.abs(t - 0.3) * 1.2);
    });
    // 奥側の穂
    layer(null);
    const order = [];
    for (let k = 0; k < T; k++) order.push([k, Math.cos(2 * Math.PI * k / T + spin)]);
    order.sort((p, q) => p[1] - q[1]);
    for (const [k, z] of order) {
      const a = 2 * Math.PI * k / T + spin;
      const sn = Math.sin(a);
      const ramp = z < 0 ? "abc" : "cdef";
      let px = 34 + rad(0) * sn, py = yy(0);
      for (let i = 1; i <= 14; i++) {
        const s = i / 14;
        const nx = 34 + rad(s) * flex * sn * (1 + 0.02 * Math.sin(2 * ph + s * 3)), ny = yy(s);
        const lite = z < 0 ? 0.2 : 0.35 + 0.35 * (-sn) + 0.18 * z;
        const c = pick(ramp, lite + (i % 4 === 0 ? -0.1 : 0));
        seg(px, py, nx, ny, 1.25, 1.15, c);
        px = nx; py = ny;
      }
    }
    // 結い糸
    layer(null);
    rect(27, 26, 14, 2, "h");
    rect(28, 28, 12, 1, "g");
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
return chasen_whisk_16bit;
},
function(){
const natsume_caddy_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#0c0910", b: "#181320", c: "#2a2234", d: "#433a52", e: "#6a5c7e", f: "#a8a0c0",
    g: "#7a4e10", h: "#c28a1c", i: "#ffcb3d", j: "#fff09a", k: "#2a1a14", l: "#44302a"
  };
  const N = 48;
  const LAC = "abcdef";
  const CY = 36, HW = 19.5, HH = 22.5, CUT = 29;
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function inside(lx, ly) {
    const nx = (lx - 34) / HW, ny = (ly - CY) / HH;
    return Math.pow(Math.abs(nx), 3.4) + Math.pow(Math.abs(ny), 3.4) < 1;
  }
  function cloud(cx, cy, sc, ox, oy) {
    const cs = [[cx - 3.2 * sc, cy + 1.2 * sc, 2.7 * sc], [cx, cy - 0.6 * sc, 3.4 * sc], [cx + 3.4 * sc, cy + 1 * sc, 2.5 * sc], [cx + 0.6 * sc, cy + 2.6 * sc, 2.6 * sc]];
    shape(cx - 8 * sc, cy - 6 * sc, cx + 9 * sc, cy + 7 * sc, (lx, ly) => {
      let m = 99, o = false;
      for (const c of cs) {
        const d = Math.sqrt((lx - c[0]) * (lx - c[0]) + (ly - c[1]) * (ly - c[1])) - c[2];
        if (d < m) m = d;
      }
      if (m < 0 && m > -1.1) return (lx + ly) % 5 < 2 ? "j" : "i";
      if (m <= -1.1 && m > -2.6 && hash(Math.floor(lx), Math.floor(ly)) > 0.8) return "h";
      return null;
    }, LAC);
  }
  function scene(f) {
    const u = f / N;
    const L = u < 0.14 ? 0 : u < 0.36 ? 5 * sm((u - 0.14) / 0.22) : u < 0.56 ? 5 : u < 0.8 ? 5 * (1 - sm((u - 0.56) / 0.24)) : 0;
    // 受け口
    if (L > 0.3) {
      layer();
      rect(18, Math.round(CUT - L - 1), 32, Math.ceil(L) + 3, (lx) => pick("kl", 1 - Math.abs((lx - 22) / 30)));
      rect(18, Math.round(CUT - L - 1), 32, 1, "g");
    }
    // 身
    layer();
    shape(12, 10, 56, 62, (lx, ly) => {
      if (ly < CUT || !inside(lx, ly)) return null;
      const nx = (lx - 34) / HW, ny = (ly - CY) / HH;
      return pick(LAC, sph(nx * 0.95, ny * 0.95) * 0.72);
    });
    // ふた
    layer("a");
    shape(12, 4, 56, 40, (lx, ly) => {
      const sy = ly + L;
      if (sy >= CUT - 0.5 || !inside(lx, sy)) return null;
      const nx = (lx - 34) / HW, ny = (sy - CY) / HH;
      if (sy > CUT - 2.6) return pick("ghij", 0.5 + 0.3 * (L / 5) + (1 - Math.abs((lx - 24) / 30)) * 0.22);
      return pick(LAC, sph(nx * 0.95, ny * 0.95) * 0.72);
    });
    // 金の雲と金粉
    layer(null);
    cloud(27, 46, 1.25);
    cloud(43, 40, 1.05);
    shape(12, 10, 56, 62, (lx, ly, x, y) => hash(x * 3, y * 7) > 0.955 ? (hash(y, x) > 0.5 ? "i" : "h") : null, LAC);
    cloud(27, 20 - L, 0.9);
    ell(20.5, 41, 1.5, 8, "e", LAC);
    rect(20, Math.round(19 - L), 2, 3, "f", LAC);
    if (L > 2.5) sparkle(50, Math.round(CUT - L - 1), 2, "j", "i");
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
return natsume_caddy_16bit;
},
function(){
const furoshiki_wrap_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", a: "#0a1238", b: "#142058", c: "#1e3380", d: "#2c4aa8", e: "#4466cc", f: "#7a98e8",
    p: "#b8d0ff", q: "#ffffff", r: "#6ad0a0"
  };
  const N = 48;
  const IND = "abcdef";
  function ink(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const k = g[y * S + x];
    if (k && IND.indexOf(k) >= 0) g[y * S + x] = c;
  }
  function swirl(cx, cy, s, c) {
    for (let t = 0; t < 9; t++) {
      const an = t * 0.95 + 0.4, r = (0.5 + 0.34 * t) * s;
      ink(cx + Math.cos(an) * r, cy + Math.sin(an) * r, c);
    }
    ink(cx + 5 * s, cy + 1 * s, c); ink(cx + 6 * s, cy, c); ink(cx + 5 * s, cy - 1 * s, c);
    ink(cx - 4 * s, cy + 3 * s, "r"); ink(cx - 5 * s, cy + 4 * s, "r");
  }
  function scene(f) {
    const ph = f * 2 * Math.PI / N;
    // 上のしぼり
    layer();
    shape(12, 16, 56, 38, (lx, ly) => {
      const nx = (lx - 34) / 20.5, ny = (ly - 37) / 19;
      if (ly > 37 || nx * nx + ny * ny >= 1) return null;
      const ang = Math.atan2(lx - 34, ly - 19.5);
      const fold = Math.sin(ang * 9);
      let v = 0.55 + 0.22 * fold - 0.2 * (ly - 19) / 18 - 0.12 * nx + 0.08 * Math.sin(lx * 0.35 - ph);
      if (fold < -0.93) v = 0.05;
      return pick(IND, v);
    });
    // 箱を包んだ布
    layer();
    shape(10, 32, 58, 62, (lx, ly) => {
      const nx = (lx - 34) / 21, ny = (ly - 45.5) / 13.5;
      if (Math.pow(Math.abs(nx), 5) + Math.pow(Math.abs(ny), 5) >= 1) return null;
      let v = 0.62 - 0.18 * ny - 0.16 * nx + 0.1 * Math.sin(lx * 0.3 - ph) + 0.1 * Math.sin(ly * 0.5 + lx * 0.1);
      if (Math.abs(nx) > 0.88) v -= 0.12;
      if (ly < 34) v -= 0.25;
      if (Math.abs(lx - 22) < 0.5 && ly > 36) v = 0.1;
      if (Math.abs(lx - 46) < 0.5 && ly > 36) v = 0.1;
      return pick(IND, v);
    });
    // 唐草
    layer(null);
    for (const [cx, cy] of [[20, 42], [34, 47], [48, 42], [27, 54], [41, 54]]) swirl(cx, cy, 1.5, "p");
    for (const [cx, cy] of [[25, 28], [43, 28], [34, 33]]) swirl(cx, cy, 1.1, "p");
    // 結び目
    layer();
    ell(34, 19.5, 5.4, 4.2, "bcdef");
    seg(31, 19.8, 37, 18.8, 0.5, 0.5, "a");
    // 端の揺れ
    for (const sd of [-1, 1]) {
      const w1 = 1.6 * Math.sin(ph + (sd < 0 ? 0.4 : 2.3));
      const w2 = 3.2 * Math.sin(ph + (sd < 0 ? 1.2 : 3.1));
      const b = [34 + sd * 3, 18], m = [34 + sd * 9 + w1, 11 - 0.5 * w1], t = [34 + sd * 14 + w2, 6.5 + 0.6 * Math.abs(w2)];
      layer();
      tube(b[0], b[1], m[0], m[1], 3, 2.6, "bcdef");
      tube(m[0], m[1], t[0], t[1], 2.6, 1.7, "bcdef");
      ink(m[0], m[1], "p"); ink(t[0] - sd, t[1] + 1, "p");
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
return furoshiki_wrap_16bit;
},
function(){
const wagasa_umbrella_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#a88c64", g: "#d0b488", h: "#ecd8ac", i: "#f8ecc8", j: "#fffaf0",
    k: "#4a2a14", l: "#5a3a1a", m: "#8a5a2a", n: "#b8844a", o: "#dcae6e", p: "#f4d8a0"
  };
  const N = 48;
  const P = 16;
  function scene(f) {
    const u = f / N;
    const spin = (2 * Math.PI / 8) * u;
    // 柄
    layer();
    tube(34, 38, 34, 61, 2.6, 2.4, "lmnop");
    rect(31, 58, 7, 2, "l", "lmnop");
    // 傘
    layer();
    shape(6, 6, 62, 58, (lx, ly) => {
      const nx = (lx - 34) / 27, ny = (ly - 31.5) / 23;
      const r2 = nx * nx + ny * ny;
      if (r2 >= 1) return null;
      const r = Math.sqrt(r2), an = Math.atan2(ny, nx);
      const a = an - spin;
      const sec = a / (2 * Math.PI) * P;
      const idx = ((Math.floor(sec) % P) + P) % P;
      const fr = sec - Math.floor(sec);
      const red = (idx & 1) === 0;
      let v = 0.8 - 0.5 * r - 0.3 * nx - 0.3 * ny + 0.14 * Math.sin(fr * Math.PI);
      const da = Math.abs(((an - 2 * Math.PI * u + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
      if (da < 0.7) v += 0.22 * (1 - da / 0.7);
      if (r > 0.9) v -= 0.12;
      if ((fr < 0.07 || fr > 0.93) && r > 0.13) v -= 0.4;
      return pick(red ? "abcde" : "fghij", v);
    });
    // 骨の先
    layer(null);
    for (let k = 0; k < P; k++) {
      const a = (k + 0.5) / P * 2 * Math.PI + spin - 0;
      const x = 34 + Math.cos(a) * 25.4, y = 31.5 + Math.sin(a) * 21.6;
      dot(Math.round(x), Math.round(y), "l");
    }
    // 轆轤
    layer("k");
    ell(34, 31.5, 6.2, 5.2, "lmnop");
    ell(34, 31.5, 2.8, 2.3, "kl");
    dot(33, 30, "p"); dot(32, 29, "p");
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
return wagasa_umbrella_16bit;
},
function(){
const hakama_skirt_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", a: "#10183a", b: "#1b2a5c", c: "#2a3f84", d: "#3f5aaa", e: "#6a86d0", f: "#9cb4ee",
    g: "#9aa4c0", h: "#d0d8ec", i: "#ffffff"
  };
  const N = 48;
  const NAV = "abcdef";
  function scene(f) {
    const ph = f * 2 * Math.PI / N;
    const sway = (y) => 1.7 * Math.sin(ph - (y - 14) * 0.11) * Math.min(1, (y - 14) / 44);
    // 本体
    layer();
    shape(6, 12, 62, 64, (lx, ly) => {
      if (ly < 14) return null;
      const t = (ly - 14) / 45;
      const hw = 11.5 + 12.6 * Math.pow(t, 1.12);
      const sw = sway(ly);
      const dx = lx - 34 - sw;
      if (Math.abs(dx) > hw) return null;
      const hem = 58 + 1.9 * Math.sin(lx * 0.38 - ph);
      if (ly > hem) return null;
      // 股の割れ目
      const gap = (ly - 41) * 0.34;
      if (ly > 41 && Math.abs(dx) < gap) return Math.abs(dx) < gap - 1.2 ? "a" : "b";
      const phs = dx / 3.7 + 100;
      const fr = phs - Math.floor(phs);
      const tri = fr < 0.5 ? fr * 2 : (1 - fr) * 2;
      let v = 0.3 + 0.5 * tri + 0.18 * t - 0.12 * (dx / 24);
      if (fr < 0.09) v = 0.06;
      if (ly > hem - 1.6) v -= 0.1;
      return pick(NAV, v);
    });
    // 腰板・帯
    layer();
    shape(21, 8, 47, 17, (lx, ly) => {
      const nx = (lx - 34) / 13, ny = (ly - 12.5) / 4.5;
      if (Math.pow(Math.abs(nx), 4) + Math.pow(Math.abs(ny), 4) >= 1) return null;
      return pick(NAV, 0.62 - 0.35 * ny - 0.2 * nx + ((Math.floor(lx) & 3) === 0 ? -0.08 : 0));
    });
    rect(22, 15, 24, 1, "a", NAV);
    // 腰ひも
    layer(null);
    const s1 = sway(40), s2 = sway(30);
    tube(32.5, 15, 28 + s2 * 0.6, 29, 1.3, 1.2, "ghi");
    tube(28 + s2 * 0.6, 29, 27 + s1, 46, 1.2, 1.5, "ghi");
    tube(35.5, 15, 40 + s2 * 0.6, 29, 1.3, 1.2, "ghi");
    tube(40 + s2 * 0.6, 29, 41 + s1, 42, 1.2, 1.5, "ghi");
    layer("g");
    ell(34, 14, 4, 2.6, "ghi");
    dot(33, 13, "i");
    dot(27 + Math.round(s1), 47, "g"); dot(41 + Math.round(s1), 43, "g");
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
return hakama_skirt_16bit;
}
]);
