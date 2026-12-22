window.pixelBatch("3071-16bit",[
function(){
const haori_jacket_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", a: "#0c2418", b: "#16402a", c: "#225c3c", d: "#347a50", e: "#4e9c6c", f: "#82c89c",
    g: "#4a1020", h: "#7a1c34", i: "#a8304a", j: "#c8506a", z: "#14143a",
    p: "#b0bcd0", q: "#e0e8f4", r: "#ffffff"
  };
  const N = 48;
  const GRN = "abcdef";
  function sleeve(px, py, sd, ang) {
    xf(ang * sd, px, py, 0, 0);
    layer();
    const x0 = sd < 0 ? px - 14 : px - 1, x1 = sd < 0 ? px + 1 : px + 14;
    shape(x0, py - 2, x1, py + 38, (lx, ly) => {
      const t = (lx - x0) / (x1 - x0), yy = ly - py;
      if (yy > 35.5 - 1.5 * (sd < 0 ? 1 - t : t) * 0 ) return null;
      const cr = Math.max(0, 2.6 - Math.min(t, 1 - t) * 14);
      if (yy > 33 - 0 && cr > 0 && yy - 33 > 3 - cr) return null;
      let v = 0.62 + 0.16 * Math.sin(lx * 0.8 + (sd < 0 ? 0 : 2)) - 0.2 * (sd < 0 ? (1 - t) - 0.5 : t - 0.5) * -1 - 0.1 * yy / 36;
      if (yy > 32.6) v = 0.1;
      if (yy < 3 && yy >= 0) v -= 0.1;
      return pick(GRN, v);
    });
    xf0();
  }
  function scene(f) {
    const ph = f * 2 * Math.PI / N;
    const open = 0.09 * (0.5 - 0.5 * Math.cos(ph));
    sleeve(22.5, 14, -1, open);
    sleeve(45.5, 14, 1, open);
    // 身頃
    layer();
    shape(18, 8, 50, 62, (lx, ly) => {
      if (ly < 9 || ly > 59.5) return null;
      const t = (lx - 21) / 26;
      if (t < 0 || t > 1) return null;
      if (ly < 13 && Math.abs(lx - 34) < 6 - (13 - ly) * 0.0) return null;
      let v = 0.6 + 0.2 * Math.sin(lx * 0.75) - 0.22 * (t - 0.5) - 0.1 * (ly - 9) / 50;
      if (ly > 56.5) v = 0.1;
      return pick(GRN, v);
    });
    // 襟（折り返しの裏地）
    layer("a");
    shape(26, 7, 42, 61, (lx, ly) => {
      const d = Math.abs(lx - 34);
      const top = 9 + (d < 6 ? 0 : 0);
      if (ly < top || ly > 59.5) return null;
      if (d < 1.7) return ly > 14 ? "z" : null;
      if (d > 5.7 + (ly < 14 ? (14 - ly) * 0.6 : 0)) return null;
      return pick("ghij", 0.62 - 0.12 * (lx < 34 ? 1 : -1) * (d / 6) - (ly > 56.5 ? 0.35 : 0) + 0.08 * Math.sin(ly * 0.4));
    });
    ell(34, 9.5, 8.6, 2.5, "ghi");
    // 羽織紐
    layer(null);
    const sw = Math.sin(ph);
    const lx0 = 29.6, rx0 = 38.4, cy = 27;
    tube(lx0, cy, 34, cy + 3.4, 1, 1, "pqr");
    tube(34, cy + 3.4, rx0, cy, 1, 1, "pqr");
    tube(lx0, cy + 1, lx0 - 1 + sw * 0.9, cy + 9, 0.8, 0.8, "pq");
    tube(rx0, cy + 1, rx0 + 1 + sw * 0.9, cy + 9, 0.8, 0.8, "pq");
    layer("g");
    ell(lx0, cy, 2.4, 2.4, "pqrr");
    ell(rx0, cy, 2.4, 2.4, "pqrr");
    ell(lx0 - 1 + sw * 0.9, cy + 10.4, 1.7, 2.4, "pqr");
    ell(rx0 + 1 + sw * 0.9, cy + 10.4, 1.7, 2.4, "pqr");
    dot(29, 26, "r"); dot(37, 26, "r");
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
return haori_jacket_16bit;
},
function(){
const zori_sandals_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", a: "#8a7040", b: "#b09a5c", c: "#d4c07c", d: "#ecdca0", e: "#fff4c8",
    f: "#14101c", g: "#2a2234", h: "#433a52",
    i: "#6e0f1e", j: "#a3162a", k: "#d02432", l: "#ec3d3c", m: "#ff7a68", w: "#ffffff"
  };
  const N = 48;
  function zori(cx, cy, lift, u) {
    const W = 9.4, H = 22;
    const warp = (ly) => lift * Math.max(0, Math.min(1, ((cy + 4) - ly) / 22));
    // 底
    layer();
    shape(cx - W - 1, cy - H - 6, cx + W + 1, cy + H + 6, (lx, ly) => {
      const nx = (lx - cx) / W, ny = (ly - 3.2 - cy) / H;
      if (Math.pow(Math.abs(nx), 2.6) + Math.pow(Math.abs(ny), 2.8) >= 1) return null;
      return pick("fgh", 0.5 - 0.2 * nx);
    });
    // 表（畳表）
    layer();
    shape(cx - W - 1, cy - H - 6, cx + W + 1, cy + H + 6, (lx, ly) => {
      const y0 = ly + warp(ly);
      const nx = (lx - cx) / W, ny = (y0 - cy) / H;
      const m = Math.pow(Math.abs(nx), 2.6) + Math.pow(Math.abs(ny), 2.8);
      if (m >= 1) return null;
      if (m > 0.8) return pick("fgh", 0.45 - 0.2 * nx);
      let v = 0.58 - 0.18 * nx - 0.12 * ny;
      if ((Math.floor(y0) & 1) === 0) v -= 0.14;
      if (((Math.floor(lx) + (Math.floor(y0 / 2) & 1) * 2) & 3) === 0) v -= 0.07;
      return pick("abcde", v);
    });
    // 鼻緒
    layer(null);
    const ty = cy - 10 - warp(cy - 10), sy = cy + 2 - warp(cy + 2);
    const s = (u * 1.4) % 1;
    const hi = (t) => (Math.abs(t - s) < 0.16 ? "m" : "l");
    seg(cx, ty, cx - 8, sy, 1.9, 1.8, (lx, ly, x, y, t) => pick(hi(t) === "m" ? "klm" : "jkl", 0.5 + 0.3 * Math.sin(t * 6)));
    seg(cx, ty, cx + 8, sy, 1.9, 1.8, (lx, ly, x, y, t) => pick(hi(t) === "m" ? "klm" : "jkl", 0.5 - 0.3 * Math.sin(t * 6)));
    ell(cx, ty, 2.6, 2.2, "jklm");
    dot(Math.round(cx - 8), Math.round(sy), "i"); dot(Math.round(cx + 8), Math.round(sy), "i");
  }
  function scene(f) {
    const u = f / N;
    const lift = 3.4 * (0.5 - 0.5 * Math.cos(2 * Math.PI * u));
    zori(20, 34, 0, u);
    zori(46, 33, lift, (u + 0.3) % 1);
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
return zori_sandals_16bit;
},
function(){
const tabi_socks_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", a: "#6a7298", b: "#9aa4cc", c: "#c8d0ec", d: "#eef2ff", e: "#ffffff",
    f: "#7a4e10", g: "#c28a1c", h: "#ffcb3d", i: "#fff09a", j: "#4a527a", k: "#343a5c"
  };
  const N = 48;
  const COT = "abcde";
  function sx(nx, ny, p) { return Math.pow(Math.abs(nx), p) + Math.pow(Math.abs(ny), p); }
  function tabi(ox, oy, dk, tt, ph) {
    xf(0, 0, 0, ox, oy);
    // 足首と甲
    layer();
    shape(8, 8, 58, 58, (lx, ly) => {
      const a1 = sx((lx - 21) / 8.8, (ly - 24) / 14.5, 3), a2 = sx((lx - 33) / 22, (ly - 44.5) / 9, 2.4);
      if (a1 >= 1 && a2 >= 1) return null;
      const nx = (lx - 28) / 18, ny = (ly - 34) / 22;
      let v = 0.84 - 0.3 * nx - 0.22 * Math.max(0, ny) - dk;
      if (ly > 52.6) return pick("jk", 0.5);
      if (ly > 51) v -= 0.18;
      if (ly < 13 && ly >= 10) v -= 0.14;
      if (ly < 9.6) return "a";
      return pick(COT, v);
    });
    // 親指と他の指（たわむ）
    xf(0.1 * tt, 42, 45, ox, oy);
    ell(51.6, 42.4, 7.4, 5.6, COT);
    ell(50.6, 48.4, 7.8, 4.4, COT);
    xf(0, 0, 0, ox, oy);
    seg(43, 45.6, 57.5, 45.8, 0.55, 0.55, "a");
    // 縫い目とこはぜ
    layer(null);
    seg(14.4, 10, 14.4, 40, 0.4, 0.4, "a");
    for (let k = 0; k < 3; k++) {
      const gy = 14 + k * 6.6;
      const b = Math.max(0, Math.sin(ph - k * 1.1));
      layer("f");
      rect(15, Math.round(gy), 4, 4, "g");
      rect(16, Math.round(gy) + 1, 2, 2, b > 0.8 ? "i" : "h"); rect(15, Math.round(gy) + 3, 4, 1, "f");
      dot(15, Math.round(gy), "i");
    }
    xf0();
  }
  function scene(f) {
    const ph = f * 2 * Math.PI / N;
    const tt = Math.sin(ph);
    tabi(4, -2, 0.2, Math.sin(ph - 0.7), ph + 2.0);
    tabi(-7, 6, 0, tt, ph);
    for (let k = 0; k < 3; k++) {
      const b = Math.sin(ph - k * 1.1);
      if (b > 0.93) sparkle(-7 + 17 + 0.5, 6 + 16 + k * 6.6 - 1, 2, "e", "i");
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
return tabi_socks_16bit;
},
function(){
const obi_bow_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#4a0a14", g: "#7a1020", h: "#a3162a",
    i: "#7a4e10", j: "#c28a1c", k: "#ffcb3d", l: "#fff09a"
  };
  const N = 48;
  function hana(lx, ly) {
    const j = Math.floor(ly / 6.4), i = Math.floor((lx + (j & 1) * 4.5) / 9);
    const cx = i * 9 - (j & 1) * 4.5 + 4.5, cy = j * 6.4 + 3.2;
    const dx = Math.abs(lx - cx), dy = Math.abs(ly - cy);
    return dx / 3.4 + dy / 2.7 < 1 || (dx < 0.7 && dy < 4.6) || (dy < 0.7 && dx < 5.2);
  }
  function fill(lx, ly, ramp, v, s0) {
    const sh = Math.abs((lx * 0.7 - ly * 0.5) - s0) < 3.4 ? 0.28 : 0;
    if (hana(lx, ly)) return pick("ijkl", v * 1.1 + sh + 0.1);
    return pick(ramp, v + sh * 0.7);
  }
  function wing(sd, ang, s0) {
    xf(ang, 34, 30, 0, 0);
    layer();
    shape(6, 8, 62, 52, (lx, ly) => {
      const d = (Math.abs(lx - 34) - 5) / 22;
      if (d < 0 || d > 1) return null;
      const h = 9 + 7.5 * d;
      const cy = 28 + 1.5 * d;
      const ny = (ly - cy) / h;
      const m = Math.pow(d * 0.5 + 0.5 * Math.pow(d, 3), 1) * 0 + Math.pow(Math.abs(ny), 2.4) + Math.pow(d, 5);
      if (m >= 1) return null;
      let v = 0.5 + 0.35 * (1 - Math.abs(ny)) - 0.2 * ny - 0.12 * d * sd * -1;
      if (Math.abs(ly - (cy + 2.5 - 2 * d)) < 0.55 && d < 0.8) v = 0.05;
      if (d < 0.22) v -= 0.18;
      if (Math.pow(Math.abs(ny), 2.4) + Math.pow(d, 5) > 0.86) v -= 0.16;
      return fill(lx, ly, "abcde", v, s0);
    });
    xf0();
  }
  function scene(f) {
    const u = f / N, ph = f * 2 * Math.PI / N;
    const s0 = -30 + 80 * u;
    // たれ（垂れた帯先）
    for (const sd of [-1, 1]) {
      const w = 1.8 * Math.sin(ph + (sd < 0 ? 0.4 : 2.0));
      layer();
      shape(18, 38, 52, 64, (lx, ly) => {
        const k = (ly - 40) / 21;
        const cx = 34 + sd * (3.2 + 2.6 * k) + w * k;
        const half = 5.6;
        const lim = 61 + 1.6 * sd * (lx - cx) / half * -1;
        if (ly < 40 || ly > lim || Math.abs(lx - cx) > half) return null;
        const v = 0.5 + 0.3 * (1 - Math.abs(lx - cx) / half) - 0.1 * k;
        return fill(lx, ly, "abcde", v, s0);
      });
    }
    wing(-1, 0.06 * Math.sin(ph), s0);
    wing(1, -0.06 * Math.sin(ph), s0);
    // 中央の結び目
    layer("f");
    shape(28, 13, 40, 46, (lx, ly) => {
      const t = (lx - 28) / 12;
      let v = 0.84 - Math.abs(t - 0.32) * 1.3;
      if (ly < 17) v -= 0.12;
      if (ly > 42) v -= 0.15;
      if (ly >= 25 && ly < 30) return pick("ijkl", v + 0.15 + ((Math.floor(lx) + Math.floor(ly)) & 1 ? 0 : 0.1));
      return pick("fgh", v * 0.9);
    });
    rect(29, 24, 10, 1, "f"); rect(29, 30, 10, 1, "f");
    dot(31, 26, "l"); dot(31, 27, "k");
    const b = Math.sin(ph * 2);
    if (b > 0.9) sparkle(34, 27, 2, "W", "l");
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
return obi_bow_16bit;
},
function(){
const kasa_hat_16bit = (() => {
  const S = 68;
  const PAL = {
    K: "#251728", a: "#8a6c30", b: "#b08e46", c: "#d0aa5e", d: "#e8c878", e: "#f8e098", f: "#fff2bc",
    g: "#5a3a18", h: "#7a5226", i: "#a07236",
    j: "#6e0f1e", k: "#a3162a", l: "#d02432", m: "#ec3d3c", n: "#ff7a68"
  };
  const N = 48;
  function scene(f) {
    const ph = f * 2 * Math.PI / N;
    const ta = 0.07 * Math.sin(ph);
    xf(ta, 34, 34, 0, 0);
    layer();
    shape(4, 6, 64, 48, (lx, ly) => {
      if (ly < 9) return null;
      const nx = (lx - 34) / 28;
      if (nx < -1 || nx > 1) return null;
      const bot = 36 + 7.6 * Math.sqrt(1 - nx * nx);
      if (ly > bot) return null;
      const hw = 28 * Math.pow(Math.min(1, (ly - 9) / 27), 1.12);
      if (Math.abs(lx - 34) > hw + 0.4) return null;
      const q = (ly - 9) / (bot - 9);
      const ring = Math.floor(q * 15);
      const u = hw > 1 ? (lx - 34) / hw : 0;
      const cell = (u * 7.5 + (ring & 1) * 0.5);
      const fr = cell - Math.floor(cell);
      const fq = q * 15 - ring;
      let v = 0.66 - 0.3 * u - 0.12 * q + ((ring & 1) ? 0.05 : -0.03);
      if (fq < 0.2) v -= 0.16;
      if (fr < 0.1) v -= 0.1;
      if (bot - ly < 2.2) return pick("ghi", 0.55 - 0.3 * u);
      return pick("abcdef", v);
    });
    // 笠頂
    layer("g");
    ell(34, 11, 2.8, 2.2, "hi");
    const A = tp(13.5, 39), B = tp(54.5, 39);
    xf0();
    // あごひも
    layer("j");
    const sag = 18 + 1.6 * Math.sin(ph * 2), shift = 3 * Math.sin(ph - 0.9);
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const t = k / 12;
      const x = A[0] + (B[0] - A[0]) * t + shift * Math.sin(Math.PI * t) * 1.0;
      const y = A[1] + (B[1] - A[1]) * t + sag * 4 * t * (1 - t) + 4 * Math.sin(Math.PI * t) * 0;
      pts.push([x, y]);
    }
    for (let k = 1; k < pts.length; k++) tube(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], 1.5, 1.5, "jklmn");
    const m = pts[6];
    layer("j");
    ell(m[0], m[1] + 0.5, 2.8, 2.2, "klmn");
    tube(m[0] - 1, m[1] + 2, m[0] - 3 + shift * 0.3, m[1] + 6, 1.3, 1.0, "jklm");
    tube(m[0] + 1, m[1] + 2, m[0] + 3 + shift * 0.3, m[1] + 6, 1.3, 1.0, "jklm");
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
return kasa_hat_16bit;
},
function(){
const tenugui_towel_16bit = (() => {
  // 手ぬぐい
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#7487b8", b: "#a2b3da", c: "#cfdaf0", d: "#edf2fb", W: "#ffffff",
    h: "#0c1c48", i: "#16306e", j: "#2549a0", k: "#3b66bd", l: "#6c94dc"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const A = (y) => { const t = Math.max(0, Math.min(1, (y - 22) / 38)); return 6.5 * t * t * (3 - 2 * t); };
    const ox = (y) => A(y) * Math.sin(y * 0.17 - ph);
    const W0 = 17, W1 = 49;
    rect(0, 5, 68, 58, (lx, ly) => {
      const o = Math.round(ox(ly));
      const u = lx - o;
      if (u < W0 || u > W1) return null;
      const slope = ox(ly + 2) - ox(ly - 2);
      let s = Math.round(2.4 - slope * 0.55);
      s = s < 0 ? 0 : s > 3 ? 3 : s;
      if (ly > 59 && ((u * 5 + ly * 3) % 4 === 0 || (ly > 61 && (u + ly) % 2 === 0))) return null;
      const cu = u - W0, cv = ly - 5;
      const px = ((cu % 11) + 11) % 11, py = ((cv % 11) + 11) % 11;
      const line = px === py || px + py === 10 || px === 5 || py === 5 || Math.abs(px - 5) + Math.abs(py - 5) === 5;
      const edge = u === W0 || u === W1;
      if (ly === 5) return "d";
      if (edge) return "hiij"[s];
      if (line) return "ijjk"[s];
      return "abcd"[s];
    });
    rect(W0 + 1, 6, W1 - W0 - 1, 1, "W");
    sparkle(45, 12, 2, "W", "d");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c]; if (!p) throw new Error("bad color " + JSON.stringify(c) + " at " + x + "," + y);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tenugui_towel_16bit;
},
function(){
const inro_case_16bit = (() => {
  // 印籠
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#150f1e", b: "#2a1d3a", c: "#42325b", d: "#5f4b84", e: "#8d7ab8", f: "#cbbfe8",
    g: "#6e4b0a", h: "#b27f16", i: "#f2b92c", j: "#ffe27a", k: "#fff7cf",
    r: "#85100f", s: "#c92a18", t: "#f45a38", u: "#ffa078", W: "#ffffff"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const sway = (y) => Math.round(3 * Math.sin(ph) * Math.max(0, (24 - y)) / 22);
    const cordRun = (pts, r) => {
      pts.forEach((p, i) => {
        const x = Math.round(p[0] + sway(p[1])), y = Math.round(p[1]);
        ell(x, y, r, r, i % 2 ? "stu" : "rst");
      });
    };
    const arc = [];
    for (let k = 0; k <= 30; k++) {
      const t = Math.PI * (k / 30);
      arc.push([34 - 8 * Math.cos(t), 12.5 - 7.5 * Math.sin(t)]);
    }
    const L = [], R = [];
    for (let y = 12; y <= 22; y += 1) {
      const t = (y - 12) / 10;
      L.push([26 + 7 * t, y]);
      R.push([42 - 7 * t, y]);
    }
    cordRun(L, 1.5); cordRun(R, 1.5); cordRun(arc, 1.5);
    // 結び目の房
    const bx = 34 + sway(22);
    ell(bx, 24, 4.4, 4.2, "rstuj");
    // 胴
    const CY = 41, RY = 18.5, RX = 15;
    rect(0, 22, 68, 40, (lx, ly) => {
      const ny = (ly - CY) / RY;
      if (Math.abs(ny) > 1) return null;
      const hw = RX * Math.sqrt(1 - ny * ny) + 0.4;
      const dx = lx - 34;
      if (Math.abs(dx) > hw) return null;
      const nx = dx / hw;
      for (const by of [31, 41, 51]) {
        if (ly === by) return "j";
        if (ly === by + 1) return "g";
        if (ly === by - 1) return "a";
      }
      const k = nx < -0.6 ? 3 : nx < -0.25 ? 2 : nx < 0.4 ? 1 : 0;
      return "abcd"[k];
    });
    // 金の松（斜めの枝と三つの葉の房）
    const tuft = (cx, cy, s) => {
      for (let a = -2; a <= 2; a++) {
        const ang = -Math.PI / 2 + a * 0.62;
        seg(cx, cy, cx + Math.cos(ang) * s, cy + Math.sin(ang) * s, 0.55, 0.45, a === 0 ? "j" : "i");
      }
      ell(cx, cy, 1.4, 1.4, "hi");
    };
    seg(25, 57, 30, 49, 1.3, 1.1, "h");
    seg(30, 49, 38, 44, 1.1, 0.8, "h");
    seg(38, 44, 43, 38, 0.8, 0.6, "h");
    seg(30, 49, 26, 44, 0.8, 0.5, "h");
    seg(38, 44, 43, 50, 0.7, 0.5, "h");
    tuft(26, 43, 5); tuft(43, 37, 5); tuft(44, 50, 4); tuft(33, 55, 4); tuft(33, 46, 4);
    // つや
    const sweep = -26 + 96 * f / N;
    rect(0, 22, 68, 40, (lx, ly, x, y) => {
      const c = g[y * S + x];
      if (!c || c === "K") return null;
      const d = lx * 1 + ly * 0.75 - sweep;
      if (Math.abs(d) > 1.8) return null;
      const m = { a: "d", b: "e", c: "e", d: "f", g: "i", h: "j", i: "k", j: "k" };
      return m[c] || null;
    }, "abcdghij");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c]; if (!p) throw new Error("bad color " + JSON.stringify(c) + " at " + x + "," + y);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return inro_case_16bit;
},
function(){
const goshuin_book_16bit = (() => {
  // 御朱印帳
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#8c2f55", b: "#c24f78", c: "#ee7ea0", d: "#ff9fbb", e: "#ffc1d3", f: "#ffe0ea", W: "#fffafc",
    p: "#b9b2cf", q: "#dedaec", r: "#f7f4ff", y: "#ffd24a", z: "#d99a1a", R: "#d02c3e", S: "#7a1f3c",
    t: "#fbf3dc", u: "#e0d4b0", v: "#a39574"
  };
  const N = 48;
  const FL = [[24, 9, 0.2], [18, 19, 1], [27, 27, 0.5], [21, 35, 0], [12, 45, 0.8], [26, 44, 0.3], [19, 54, 0.9], [8, 55, 0.4]];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const o = 0.5 - 0.5 * Math.cos(ph);
    const w = 32 - 14 * o;
    const k = (32 - w) * 0.13;
    // 蛇腹のページ
    rect(14, 8, 39, 54, (lx, ly) => {
      const bx = Math.floor((lx - 14) / 6.5), fx = (lx - 14) - bx * 6.5;
      if (ly <= 9 && ((bx & 1) ? ly > 9 - 0 : ly > 8)) return null;
      if (fx < 1 && lx > 14) return "p";
      const edge = lx > 50;
      if (edge) return (ly % 3 === 0) ? "p" : "q";
      return (bx & 1) ? (fx < 3 ? "r" : "q") : (fx < 3 ? "q" : "r");
    });
    // ページの朱印
    rect(34, 22, 8, 8, (lx, ly) => (lx === 34 || lx === 41 || ly === 22 || ly === 29 ? "S" : ((lx + ly) % 3 === 0 ? "W" : "R")));
    rect(22, 42, 6, 1, "p"); rect(22, 46, 9, 1, "p");
    // 背表紙
    rect(10, 6, 5, 57, (lx, ly) => (lx < 12 ? "a" : lx < 14 ? "S" : "a"));
    rect(11, 6, 1, 57, "b");
    for (let y = 10; y < 62; y += 8) rect(10, y, 5, 1, "z");
    // 表紙
    poly([[14, 6], [14 + w, 6 + k], [14 + w, 62 - k], [14, 62]], (lx, ly, x, y) => {
      const u = (lx - 14) / w, U = u * 32, V = ly - 6;
      if (u > 0.94) return "a";
      if (ly < 7 + k * u) return "e";
      if (U >= 5.5 && U <= 14.5 && V >= 5 && V <= 36) {
        if (U < 6.6 || U > 13.4 || V < 6 || V > 35) return "S";
        if (V > 31 && V < 34 && U > 8 && U < 12) return "R";
        return U < 8 ? "u" : "t";
      }
      for (const c of FL) {
        const dx = U - c[0], dy = V - c[1];
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > 4.2) continue;
        const ang = Math.atan2(dy, dx) - c[2];
        const thr = 1.6 + 2.3 * (0.5 + 0.5 * Math.cos(5 * ang));
        if (d < 1.2) return "y";
        if (d < thr) return d < thr - 1.1 ? "W" : "e";
      }
      if (u < 0.08) return "b";
      return ((x + y) & 1) ? "c" : "d";
    });
    rect(15, 7, 1, 54, "e");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c]; if (!p) throw new Error("bad color " + JSON.stringify(c) + " at " + x + "," + y);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return goshuin_book_16bit;
},
function(){
const andon_lamp_16bit = (() => {
  // 行灯
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#2e1a0e", b: "#4a2c16", c: "#6e4524", d: "#946138", e: "#b9844d",
    p: "#d8c28e", q: "#f2dc9c", r: "#ffe9a8", s: "#ffd36e", t: "#ffb349", u: "#ff8c2e",
    R: "#a1141c", S: "#d62a2a", Y: "#fff08a", W: "#ffffff", O: "#ff6a1e", h: "#5a3d28"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const fl = Math.sin(ph * 2 + 0.5) * 0.5 + Math.sin(ph * 3) * 0.3;
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    const cx = 34, cy = 36;
    const X0 = 17, X1 = 51, Y0 = 12, Y1 = 47;
    // 和紙の面
    rect(X0, Y0, X1 - X0 + 1, Y1 - Y0 + 1, (lx, ly) => {
      const dx = (lx - cx), dy = (ly - cy) * 0.8;
      const d = Math.sqrt(dx * dx + dy * dy);
      const r1 = 5 + pulse * 2 + fl, r2 = 11 + pulse * 3 + fl * 1.5, r3 = 18 + pulse * 4, r4 = 26 + pulse * 4;
      if (d < r1) return "r";
      if (d < r2) return "s";
      if (d < r3) return "t";
      if (d < r4) return "p";
      return (lx < X0 + 3) ? "e" : "d";
    });
    const base = [];
    // 障子の格子（桟）
    for (const y of [21, 30, 39]) rect(X0, y, X1 - X0 + 1, 1, "c");
    rect(33, Y0, 2, Y1 - Y0 + 1, "c");
    rect(34, Y0, 1, Y1 - Y0 + 1, "d");
    // 柱
    rect(X0 - 2, Y0 - 1, 4, Y1 - Y0 + 3, (lx) => (lx < X0 - 1 ? "a" : lx < X0 ? "c" : lx < X0 + 1 ? "d" : "b"));
    rect(X1 - 1, Y0 - 1, 4, Y1 - Y0 + 3, (lx) => (lx < X1 ? "d" : lx < X1 + 1 ? "c" : lx < X1 + 2 ? "b" : "a"));
    // 上の枠と屋根
    rect(X0 - 4, Y0 - 3, X1 - X0 + 9, 3, (lx, ly) => (ly === Y0 - 3 ? "e" : ly === Y0 - 2 ? "d" : "b"));
    poly([[X0 - 6, Y0 - 3], [X1 + 6, Y0 - 3], [X1 + 1, 6], [X0 - 1, 6]], (lx, ly) => {
      const t = (ly - 6) / (Y0 - 9);
      return t < 0.25 ? "e" : t < 0.7 ? "d" : "c";
    });
    rect(X0 - 2, 4, X1 - X0 + 5, 2, (lx, ly) => (ly === 4 ? "e" : "d"));
      // 下の枠
    rect(X0 - 4, Y1 + 1, X1 - X0 + 9, 3, (lx, ly) => (ly === Y1 + 1 ? "e" : ly === Y1 + 2 ? "d" : "b"));
    // 引き出し台
    rect(X0 - 2, Y1 + 4, X1 - X0 + 5, 10, (lx, ly) => {
      if (ly === Y1 + 4) return "e";
      if (lx < X0 - 1 || lx > X1 + 1) return "b";
      return ly < Y1 + 7 ? "d" : "c";
    });
    rect(X0 + 5, Y1 + 8, X1 - X0 - 9, 5, (lx, ly) => (ly === Y1 + 8 ? "b" : lx === X0 + 5 ? "d" : "c"));
    ell(34, Y1 + 10.5, 2.4, 1.4, "abc");
    rect(X0 - 2, Y1 + 13, 5, 2, "a");
    rect(X1 - 2, Y1 + 13, 5, 2, "a");
    // ろうそくと炎
    rect(32, 41, 5, 6, (lx, ly) => (lx < 33 ? "S" : lx > 35 ? "R" : "S"));
    rect(32, 40, 5, 1, "W");
    const h = 7 + Math.round(fl * 2 + pulse);
    const sw = Math.round(fl * 1.2);
    for (let j = 0; j < h; j++) {
      const t = j / h;
      const wd = j < 2 ? 1 : Math.round(2.2 * Math.sin(Math.PI * Math.min(1, (j + 1) / (h * 0.6))));
      const x = 34 - Math.round(sw * t * t * 1.5);
      const y = 39 - j;
      const c = t < 0.35 ? "W" : t < 0.65 ? "Y" : "t";
      for (let i = -wd; i <= wd; i++) {
        if (Math.abs(i) === wd && wd > 0) dot(x + i, y, j > h * 0.3 ? "O" : "t");
        else dot(x + i, y, c);
      }
    }
    dot(34, 40, "W");
    glint(34 - sw, 38 - h, "O");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c]; if (!p) throw new Error("bad color " + JSON.stringify(c) + " at " + x + "," + y);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return andon_lamp_16bit;
},
function(){
const fusuma_doors_16bit = (() => {
  // 襖
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#150f1e", b: "#2a2038", c: "#46385e", d: "#6e5c8c",
    g: "#a5822a", h: "#d3a63c", i: "#f3d36a", j: "#fff3b0",
    m: "#e8cc84", n: "#f4e2a2", o: "#fff6cf", p: "#c9a85c", q: "#a38640",
    s: "#1c3a26", t: "#2f5e3c", u: "#4a8a52", v: "#7ab872", w: "#5a3a1c", x: "#8a5a2c",
    y: "#0b0916", z: "#16122a"
  };
  const N = 48;
  let ART = null;
  function buildArt() {
    ART = new Array(58 * 52).fill("");
    const save = g.slice();
    g.fill("");
    // 金の霞の背景（x:0..57, y:0..51 を絵の座標とする。画面上では (5,8) から配置）
    const OXA = 5, OYA = 8;
    rect(OXA, OYA, 58, 52, (lx, ly) => {
      const u = lx - OXA, v = ly - OYA;
      const wv = v + 2.2 * Math.sin(u * 0.22) + 1.4 * Math.sin(u * 0.5 + 1);
      if (wv > 13 && wv < 18) return "o";
      if (wv > 22 && wv < 25) return "n";
      if (wv > 34 && wv < 40) return "o";
      if (wv > 42 && wv < 44) return "n";
      return (u + v) % 7 === 0 ? "p" : "m";
    });
    // 松の幹と枝
    seg(12, 58, 14, 42, 2.4, 2, "w");
    seg(14, 42, 18, 30, 2, 1.3, "w");
    seg(16, 38, 26, 33, 1.3, 0.8, "w");
    seg(15, 44, 6, 38, 1.2, 0.7, "w");
    seg(13, 56, 11, 50, 0.5, 0.5, "x");
    const tuft = (cx, cy, rx, ry) => {
      ell(cx, cy, rx, ry, "stuv");
      for (let i = -2; i <= 2; i++) seg(cx + i * rx * 0.45, cy + ry * 0.7, cx + i * rx * 0.55, cy + ry * 1.3, 0.5, 0.3, "s");
    };
    tuft(19, 28, 7, 3.5); tuft(28, 32, 6, 3); tuft(9, 36, 6, 3); tuft(21, 36, 5, 2.5);
    // 遠景の松
    tuft(48, 40, 5, 2.4);
    seg(48, 42, 48, 50, 0.8, 0.8, "w");
    for (let y = 0; y < 52; y++) for (let x = 0; x < 58; x++) ART[y * 58 + x] = g[(y + OYA) * S + (x + OXA)] || "";
    g.fill("");
    for (let i = 0; i < g.length; i++) g[i] = save[i];
  }
  function scene(f) {
    if (!ART) buildArt();
    const ph = f * Math.PI * 2 / N;
    const s = 0.5 - 0.5 * Math.cos(ph);
    const d = Math.round(13 * Math.min(1, s * 1.35));
    const TOP = 6, BOT = 61, L = 5, R = 62;
    // 奥の暗い空間
    rect(L, TOP, R - L + 1, BOT - TOP + 1, (lx, ly) => (ly > 50 ? "y" : (lx + ly) % 9 === 0 ? "z" : "y"));
    // 奥の襖（左）
    const panel = (x0, x1, art0) => {
      rect(x0, TOP, x1 - x0 + 1, BOT - TOP + 1, (lx, ly, x, y) => {
        const lu = lx - x0, w = x1 - x0;
        if (ly === TOP || lx === x0 || ly === BOT || lx === x1) return "a";
        if (ly === TOP + 1 || lx === x0 + 1) return "d";
        if (ly === BOT - 1 || lx === x1 - 1) return "b";
        if (ly <= TOP + 3 || ly >= BOT - 3 || lu <= 3 || lu >= w - 3) return (ly === TOP + 2 || lu === 2) ? "c" : "b";
        if (ly === TOP + 4 || lu === 4 || lu === w - 4 || ly === BOT - 4) return "g";
        const ax = art0 + lu - 4, ay = ly - TOP - 4;
        if (ay < 0 || ay >= 52 || ax < 0 || ax >= 58) return "m";
        return ART[ay * 58 + ax] || "m";
      });
    };
    panel(L, L + 28, 0);
    // 引手（奥）
    ell(L + 24, 38, 3.2, 3.2, "gghij");
    ell(L + 24, 38, 1.4, 1.4, "b");
    // 手前の襖（右）が左へ滑る
    panel(L + 28 - d, R - d, 28);
    ell(L + 28 - d + 4.5, 38, 3.2, 3.2, "gghij");
    ell(L + 28 - d + 4.5, 38, 1.4, 1.4, "b");
    // 敷居の線
    rect(L, BOT - 1, R - L + 1, 1, "a");
    // 手前の襖の影
    rect(L + 28 - d - 1, TOP + 1, 1, BOT - TOP - 1, "a");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c]; if (!p) throw new Error("bad color " + JSON.stringify(c) + " at " + x + "," + y);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fusuma_doors_16bit;
}
]);
