window.pixelBatch("3121-16bit",[
function(){
const cutting_mat_16bit = (() => {
  // カッティングマット
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#1b2a6b", g: "#2a4aa8", h: "#3f74dc", i: "#6aa5f5", j: "#b4dbff",
    k: "#4a8fb0", l: "#7cc0dc", m: "#a9e0f0", n: "#cff3fa", o: "#f0fdff",
    p: "#14502e", q: "#208048", r: "#34aa5c", s: "#62d080", t: "#a8efb0",
    u: "#8a5a10", v: "#cf9a1a", w: "#f5c93a", x: "#ffe676", y: "#fff7b8",
    A: "#8f3a10", B: "#c85a16", C: "#f08024", D: "#ffa648", E: "#ffd08a",
    F: "#a8325c", G: "#d9578a", H: "#f48ab0", I: "#ffb4cf", J: "#ffdbe8",
    L: "#4a2a7a", M: "#6e44aa", N: "#9468d4", O: "#b894ee", P: "#dcc4ff",
    Q: "#4a2a18", R: "#7a4526", S: "#a8683a", T: "#d09458", U: "#efc48a",
    V: "#b9ab8e", W: "#d9cdb0", X: "#eee4c8", Y: "#f9f2de", Z: "#fffdf4",
    "0": "#14101e", "9": "#2f2a3d", "8": "#4b4560",
    "1": "#3f4457", "2": "#646b82", "3": "#8f98b0", "4": "#b8c1d6", "5": "#dfe6f2", "6": "#ffffff",
    "!": "#2f8f8c", "@": "#5cc2b4", "#": "#9fe6da", "$": "#d2f8f1", "%": "#f4fffd"
  };
  const g = new Array(S * S).fill("");
  const post = [];
  let rgb = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
  const sm = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
  // 0→1 立ち上がり(a-b)、保持(b-c)、立ち下がり(c-d)
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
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
    const q = tp(x, y);
    if (q[0] >= 0 && q[1] >= 0 && q[0] < S && q[1] < S) g[q[1] * S + q[0]] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 明暗プロファイル（左/上が明るい筒）
  function prof(a, b, ramp) {
    const n = ramp.length, d = Math.max(1, b - a);
    return t => {
      const v = 1 - Math.abs((t - a) / d - 0.3) * 1.3;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function shx(a, b, ramp) { const f = prof(a, b, ramp); return lx => f(lx); }
  function shy(a, b, ramp) { const f = prof(a, b, ramp); return (lx, ly) => f(ly); }
  // 球状の陰影つき楕円（ramp は暗→明の文字列、または関数）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 角丸の四角（面取り陰影つき）
  function rr(x0, y0, x1, y1, r, ramp, over) {
    const n = ramp.length, w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const nx = (lx - x0) / w * 2 - 1, ny = (ly - y0) / h * 2 - 1;
      let v = 0.62 - 0.2 * nx - 0.28 * ny;
      const e = Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly);
      if (e < 0.9) v += nx + ny > 0 ? -0.3 : 0.18;
      const k = Math.floor(v * n);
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
  function ln(x0, y0, x1, y1, c, over) { seg(x0, y0, x1, y1, 0.6, 0.6, c, over); }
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
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  function flush() {
    if (!rgb) {
      rgb = {};
      for (const k in PAL) {
        const n = parseInt(PAL[k].slice(1), 16);
        rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
    }
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const q = rgb[c];
          d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, c = rgb[q[2]];
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }


  const N = 48;
  function scene(f, p) {
    const c = -14 + 104 * p;
    const lighter = { q: "r", p: "q", r: "s", "5": "6", "6": "6" };
    // 側面の厚み
    rect(6, 51, 42, 2, "p");
    poly([[59, 17], [59, 19], [48, 53], [48, 51]], "p");
    shape(4, 16, 62, 50, (lx, ly) => {
      const xl = 17 - (ly - 16) * 0.324, u = lx - xl, v = ly - 16;
      if (ly < 16 || ly > 50.4 || u < 0 || u > 42) return null;
      let ch;
      if (u < 1 || u > 41 || v < 1 || v > 33.4) ch = "p";
      else if (Math.floor(u + 0.5) % 6 === 0 || Math.floor(v + 0.5) % 6 === 0) {
        ch = (Math.floor(u + 0.5) % 18 === 0 || Math.floor(v + 0.5) % 18 === 0) ? "6" : "5";
      } else ch = v < 14 ? "q" : v < 28 ? "q" : "p";
      const s = lx + ly * 0.55 - c;
      if (Math.abs(s) < 4 && lighter[ch]) return Math.abs(s) < 1.6 && ch !== "5" && ch !== "6" ? "s" : lighter[ch];
      return ch;
    });
    // 角のハイライト
    dot(17, 17, "6"); dot(18, 17, "5");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return cutting_mat_16bit;
},
function(){
const paper_trimmer_16bit = (() => {
  // 裁断機
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#1b2a6b", g: "#2a4aa8", h: "#3f74dc", i: "#6aa5f5", j: "#b4dbff",
    k: "#4a8fb0", l: "#7cc0dc", m: "#a9e0f0", n: "#cff3fa", o: "#f0fdff",
    p: "#14502e", q: "#208048", r: "#34aa5c", s: "#62d080", t: "#a8efb0",
    u: "#8a5a10", v: "#cf9a1a", w: "#f5c93a", x: "#ffe676", y: "#fff7b8",
    A: "#8f3a10", B: "#c85a16", C: "#f08024", D: "#ffa648", E: "#ffd08a",
    F: "#a8325c", G: "#d9578a", H: "#f48ab0", I: "#ffb4cf", J: "#ffdbe8",
    L: "#4a2a7a", M: "#6e44aa", N: "#9468d4", O: "#b894ee", P: "#dcc4ff",
    Q: "#4a2a18", R: "#7a4526", S: "#a8683a", T: "#d09458", U: "#efc48a",
    V: "#b9ab8e", W: "#d9cdb0", X: "#eee4c8", Y: "#f9f2de", Z: "#fffdf4",
    "0": "#14101e", "9": "#2f2a3d", "8": "#4b4560",
    "1": "#3f4457", "2": "#646b82", "3": "#8f98b0", "4": "#b8c1d6", "5": "#dfe6f2", "6": "#ffffff",
    "!": "#2f8f8c", "@": "#5cc2b4", "#": "#9fe6da", "$": "#d2f8f1", "%": "#f4fffd"
  };
  const g = new Array(S * S).fill("");
  const post = [];
  let rgb = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
  const sm = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
  // 0→1 立ち上がり(a-b)、保持(b-c)、立ち下がり(c-d)
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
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
    const q = tp(x, y);
    if (q[0] >= 0 && q[1] >= 0 && q[0] < S && q[1] < S) g[q[1] * S + q[0]] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 明暗プロファイル（左/上が明るい筒）
  function prof(a, b, ramp) {
    const n = ramp.length, d = Math.max(1, b - a);
    return t => {
      const v = 1 - Math.abs((t - a) / d - 0.3) * 1.3;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function shx(a, b, ramp) { const f = prof(a, b, ramp); return lx => f(lx); }
  function shy(a, b, ramp) { const f = prof(a, b, ramp); return (lx, ly) => f(ly); }
  // 球状の陰影つき楕円（ramp は暗→明の文字列、または関数）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 角丸の四角（面取り陰影つき）
  function rr(x0, y0, x1, y1, r, ramp, over) {
    const n = ramp.length, w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const nx = (lx - x0) / w * 2 - 1, ny = (ly - y0) / h * 2 - 1;
      let v = 0.62 - 0.2 * nx - 0.28 * ny;
      const e = Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly);
      if (e < 0.9) v += nx + ny > 0 ? -0.3 : 0.18;
      const k = Math.floor(v * n);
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
  function ln(x0, y0, x1, y1, c, over) { seg(x0, y0, x1, y1, 0.6, 0.6, c, over); }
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
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  function flush() {
    if (!rgb) {
      rgb = {};
      for (const k in PAL) {
        const n = parseInt(PAL[k].slice(1), 16);
        rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
    }
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const q = rgb[c];
          d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, c = rgb[q[2]];
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }


  const N = 48;
  function scene(f, p) {
    const up = env(p, .08, .26, .38, .55);
    const ov = p > 0.55 && p < 0.7 ? -0.03 * Math.sin(Math.PI * (p - 0.55) / 0.15) : 0;
    const a = -0.32 + 0.32 * up + ov;
    // 台
    rr(6, 48, 56, 55, 2, shy(48, 55, "3455"));
    poly([[11, 36], [51, 36], [56, 48], [6, 48]], (lx, ly) => {
      const k = (lx - 6 + (ly - 48) * 0.0) ;
      if (ly < 37 || ly > 47) return "4";
      if (((ly | 0) === 40) || ((ly | 0) === 44)) return "4";
      for (let i = 0; i < 6; i++) {
        const xb = 8 + i * 9.5, xt = 13 + i * 7.6;
        const xx = xt + (xb - xt) * (ly - 36) / 12;
        if (Math.abs(lx - xx) < 0.6) return "4";
      }
      return "Z";
    });
    // アーム（刃）
    xf(a, 14, 34, 0, 0);
    rect(14, 30, 45, 5, shy(30, 34, "2345"));
    rect(15, 35, 43, 1, "6");
    rect(15, 36, 43, 1, "2");
    rr(50, 26, 60, 38, 3, shx(50, 60, "abcde"));
    rect(52, 28, 1, 8, "e", "bcd");
    ell(14, 33, 3.6, 3.6, "3456");
    dot(14, 33, "1");
    xf(0, 0, 0, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return paper_trimmer_16bit;
},
function(){
const correction_fluid_16bit = (() => {
  // 修正液
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#1b2a6b", g: "#2a4aa8", h: "#3f74dc", i: "#6aa5f5", j: "#b4dbff",
    k: "#4a8fb0", l: "#7cc0dc", m: "#a9e0f0", n: "#cff3fa", o: "#f0fdff",
    p: "#14502e", q: "#208048", r: "#34aa5c", s: "#62d080", t: "#a8efb0",
    u: "#8a5a10", v: "#cf9a1a", w: "#f5c93a", x: "#ffe676", y: "#fff7b8",
    A: "#8f3a10", B: "#c85a16", C: "#f08024", D: "#ffa648", E: "#ffd08a",
    F: "#a8325c", G: "#d9578a", H: "#f48ab0", I: "#ffb4cf", J: "#ffdbe8",
    L: "#4a2a7a", M: "#6e44aa", N: "#9468d4", O: "#b894ee", P: "#dcc4ff",
    Q: "#4a2a18", R: "#7a4526", S: "#a8683a", T: "#d09458", U: "#efc48a",
    V: "#b9ab8e", W: "#d9cdb0", X: "#eee4c8", Y: "#f9f2de", Z: "#fffdf4",
    "0": "#14101e", "9": "#2f2a3d", "8": "#4b4560",
    "1": "#3f4457", "2": "#646b82", "3": "#8f98b0", "4": "#b8c1d6", "5": "#dfe6f2", "6": "#ffffff",
    "!": "#2f8f8c", "@": "#5cc2b4", "#": "#9fe6da", "$": "#d2f8f1", "%": "#f4fffd"
  };
  const g = new Array(S * S).fill("");
  const post = [];
  let rgb = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
  const sm = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
  // 0→1 立ち上がり(a-b)、保持(b-c)、立ち下がり(c-d)
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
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
    const q = tp(x, y);
    if (q[0] >= 0 && q[1] >= 0 && q[0] < S && q[1] < S) g[q[1] * S + q[0]] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 明暗プロファイル（左/上が明るい筒）
  function prof(a, b, ramp) {
    const n = ramp.length, d = Math.max(1, b - a);
    return t => {
      const v = 1 - Math.abs((t - a) / d - 0.3) * 1.3;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function shx(a, b, ramp) { const f = prof(a, b, ramp); return lx => f(lx); }
  function shy(a, b, ramp) { const f = prof(a, b, ramp); return (lx, ly) => f(ly); }
  // 球状の陰影つき楕円（ramp は暗→明の文字列、または関数）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 角丸の四角（面取り陰影つき）
  function rr(x0, y0, x1, y1, r, ramp, over) {
    const n = ramp.length, w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const nx = (lx - x0) / w * 2 - 1, ny = (ly - y0) / h * 2 - 1;
      let v = 0.62 - 0.2 * nx - 0.28 * ny;
      const e = Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly);
      if (e < 0.9) v += nx + ny > 0 ? -0.3 : 0.18;
      const k = Math.floor(v * n);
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
  function ln(x0, y0, x1, y1, c, over) { seg(x0, y0, x1, y1, 0.6, 0.6, c, over); }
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
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  function flush() {
    if (!rgb) {
      rgb = {};
      for (const k in PAL) {
        const n = parseInt(PAL[k].slice(1), 16);
        rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
    }
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const q = rgb[c];
          d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, c = rgb[q[2]];
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }


  const N = 48;
  function scene(f, p) {
    const e = env(p, .12, .3, .6, .78), up = Math.round(8 * e);
    xf(0.18, 34, 40, 0, 0);
    // 本体
    rr(23, 36, 45, 60, 5, shx(23, 45, "34556"));
    rect(23, 43, 23, 4, shx(23, 45, "ghij"));
    rect(25, 44, 1, 2, "j", "hij");
    rr(27, 30, 41, 38, 2, shx(27, 41, "34556"));
    rect(26, 31, 16, 2, shx(26, 41, "ghij"));
    // 塗り先と白い一滴
    if (e > 0.2) {
      rect(33, 22, 3, 10, shx(33, 35, "345"));
      ell(34.5, 21, 2.4, 2.8, "456");
      dot(34, 20, "6");
    }
    // 青い三角キャップ
    poly([[26, 31 - up], [42, 31 - up], [34, 14 - up]], shx(26, 42, "fghij"));
    rect(26, 30 - up, 17, 1, "f", "fghij");
    ln(30, 28 - up, 34, 18 - up, "j", "ghi");
    if (e > 0.5) { const q = tp(34, 20); sparkle(q[0] + 3, q[1] - 2, 2, "6", "5"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return correction_fluid_16bit;
},
function(){
const kneaded_eraser_16bit = (() => {
  // 練り消しゴム
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#1b2a6b", g: "#2a4aa8", h: "#3f74dc", i: "#6aa5f5", j: "#b4dbff",
    k: "#4a8fb0", l: "#7cc0dc", m: "#a9e0f0", n: "#cff3fa", o: "#f0fdff",
    p: "#14502e", q: "#208048", r: "#34aa5c", s: "#62d080", t: "#a8efb0",
    u: "#8a5a10", v: "#cf9a1a", w: "#f5c93a", x: "#ffe676", y: "#fff7b8",
    A: "#8f3a10", B: "#c85a16", C: "#f08024", D: "#ffa648", E: "#ffd08a",
    F: "#a8325c", G: "#d9578a", H: "#f48ab0", I: "#ffb4cf", J: "#ffdbe8",
    L: "#4a2a7a", M: "#6e44aa", N: "#9468d4", O: "#b894ee", P: "#dcc4ff",
    Q: "#4a2a18", R: "#7a4526", S: "#a8683a", T: "#d09458", U: "#efc48a",
    V: "#b9ab8e", W: "#d9cdb0", X: "#eee4c8", Y: "#f9f2de", Z: "#fffdf4",
    "0": "#14101e", "9": "#2f2a3d", "8": "#4b4560",
    "1": "#3f4457", "2": "#646b82", "3": "#8f98b0", "4": "#b8c1d6", "5": "#dfe6f2", "6": "#ffffff",
    "!": "#2f8f8c", "@": "#5cc2b4", "#": "#9fe6da", "$": "#d2f8f1", "%": "#f4fffd"
  };
  const g = new Array(S * S).fill("");
  const post = [];
  let rgb = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
  const sm = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
  // 0→1 立ち上がり(a-b)、保持(b-c)、立ち下がり(c-d)
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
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
    const q = tp(x, y);
    if (q[0] >= 0 && q[1] >= 0 && q[0] < S && q[1] < S) g[q[1] * S + q[0]] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 明暗プロファイル（左/上が明るい筒）
  function prof(a, b, ramp) {
    const n = ramp.length, d = Math.max(1, b - a);
    return t => {
      const v = 1 - Math.abs((t - a) / d - 0.3) * 1.3;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function shx(a, b, ramp) { const f = prof(a, b, ramp); return lx => f(lx); }
  function shy(a, b, ramp) { const f = prof(a, b, ramp); return (lx, ly) => f(ly); }
  // 球状の陰影つき楕円（ramp は暗→明の文字列、または関数）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 角丸の四角（面取り陰影つき）
  function rr(x0, y0, x1, y1, r, ramp, over) {
    const n = ramp.length, w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const nx = (lx - x0) / w * 2 - 1, ny = (ly - y0) / h * 2 - 1;
      let v = 0.62 - 0.2 * nx - 0.28 * ny;
      const e = Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly);
      if (e < 0.9) v += nx + ny > 0 ? -0.3 : 0.18;
      const k = Math.floor(v * n);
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
  function ln(x0, y0, x1, y1, c, over) { seg(x0, y0, x1, y1, 0.6, 0.6, c, over); }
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
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  function flush() {
    if (!rgb) {
      rgb = {};
      for (const k in PAL) {
        const n = parseInt(PAL[k].slice(1), 16);
        rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
    }
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const q = rgb[c];
          d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, c = rgb[q[2]];
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }


  const N = 48;
  const DM = [[-.55, -.35], [.3, .45], [.1, -.55], [-.25, .5], [.65, -.15], [-.7, .25], [.45, -.5], [-.05, .05]];
  function scene(f, p) {
    const s = env(p, .1, .35, .55, .8);
    const hw = 19 + 8 * s, cx = 34, cy = 35;
    const hh = u => 16 - s * 7 * (1 - u * u) + s * 1.5 * u * u;
    shape(4, 15, 64, 56, (lx, ly) => {
      const u = (lx - cx) / hw;
      if (Math.abs(u) > 1) return null;
      const v = (ly - cy) / hh(u);
      const d = Math.pow(Math.abs(u), 4) + Math.pow(Math.abs(v), 4);
      if (d >= 1) return null;
      const w = -0.4 * u - 0.5 * v + 0.75 * Math.sqrt(1 - d);
      const k = Math.floor(w * 5);
      return "34456"[k < 0 ? 0 : k > 4 ? 4 : k];
    });
    for (const q of DM) {
      const x = Math.round(cx + q[0] * hw), y = Math.round(cy + q[1] * hh(q[0]));
      dot(x, y, "2"); dot(x + 1, y, "3"); dot(x - 1, y - 1, "6");
    }
    rect(Math.round(cx - hw * 0.55), Math.round(cy - hh(-0.55) * 0.6), 4, 1, "6", "456");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return kneaded_eraser_16bit;
},
function(){
const crank_sharpener_16bit = (() => {
  // 卓上鉛筆削り
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#1b2a6b", g: "#2a4aa8", h: "#3f74dc", i: "#6aa5f5", j: "#b4dbff",
    k: "#4a8fb0", l: "#7cc0dc", m: "#a9e0f0", n: "#cff3fa", o: "#f0fdff",
    p: "#14502e", q: "#208048", r: "#34aa5c", s: "#62d080", t: "#a8efb0",
    u: "#8a5a10", v: "#cf9a1a", w: "#f5c93a", x: "#ffe676", y: "#fff7b8",
    A: "#8f3a10", B: "#c85a16", C: "#f08024", D: "#ffa648", E: "#ffd08a",
    F: "#a8325c", G: "#d9578a", H: "#f48ab0", I: "#ffb4cf", J: "#ffdbe8",
    L: "#4a2a7a", M: "#6e44aa", N: "#9468d4", O: "#b894ee", P: "#dcc4ff",
    Q: "#4a2a18", R: "#7a4526", S: "#a8683a", T: "#d09458", U: "#efc48a",
    V: "#b9ab8e", W: "#d9cdb0", X: "#eee4c8", Y: "#f9f2de", Z: "#fffdf4",
    "0": "#14101e", "9": "#2f2a3d", "8": "#4b4560",
    "1": "#3f4457", "2": "#646b82", "3": "#8f98b0", "4": "#b8c1d6", "5": "#dfe6f2", "6": "#ffffff",
    "!": "#2f8f8c", "@": "#5cc2b4", "#": "#9fe6da", "$": "#d2f8f1", "%": "#f4fffd"
  };
  const g = new Array(S * S).fill("");
  const post = [];
  let rgb = null;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
  const sm = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
  // 0→1 立ち上がり(a-b)、保持(b-c)、立ち下がり(c-d)
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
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
    const q = tp(x, y);
    if (q[0] >= 0 && q[1] >= 0 && q[0] < S && q[1] < S) g[q[1] * S + q[0]] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 明暗プロファイル（左/上が明るい筒）
  function prof(a, b, ramp) {
    const n = ramp.length, d = Math.max(1, b - a);
    return t => {
      const v = 1 - Math.abs((t - a) / d - 0.3) * 1.3;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function shx(a, b, ramp) { const f = prof(a, b, ramp); return lx => f(lx); }
  function shy(a, b, ramp) { const f = prof(a, b, ramp); return (lx, ly) => f(ly); }
  // 球状の陰影つき楕円（ramp は暗→明の文字列、または関数）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 角丸の四角（面取り陰影つき）
  function rr(x0, y0, x1, y1, r, ramp, over) {
    const n = ramp.length, w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const nx = (lx - x0) / w * 2 - 1, ny = (ly - y0) / h * 2 - 1;
      let v = 0.62 - 0.2 * nx - 0.28 * ny;
      const e = Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly);
      if (e < 0.9) v += nx + ny > 0 ? -0.3 : 0.18;
      const k = Math.floor(v * n);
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
  function ln(x0, y0, x1, y1, c, over) { seg(x0, y0, x1, y1, 0.6, 0.6, c, over); }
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
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  function flush() {
    if (!rgb) {
      rgb = {};
      for (const k in PAL) {
        const n = parseInt(PAL[k].slice(1), 16);
        rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
    }
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const q = rgb[c];
          d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, c = rgb[q[2]];
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }


  const N = 48;
  function scene(f, p) {
    const th = p * Math.PI * 2, jy = Math.round(0.8 * Math.sin(th * 2));
    xf(0, 0, 0, 0, jy);
    // 削りかす受け
    rr(10, 40, 52, 56, 2, shy(40, 56, "klmno"));
    rect(11, 41, 40, 1, "o", "lmno");
    for (const q of [[17, 52, 4], [27, 53, 3], [36, 51, 4], [30, 49, 3], [45, 52, 3], [22, 48, 3]]) ell(q[0], q[1], q[2], 1.5, "STU");
    ln(14, 50, 20, 53, "R"); ln(38, 54, 43, 51, "R");
    rect(9, 56, 44, 2, "9");
    // 本体
    rr(6, 10, 56, 41, 5, "abcde");
    rect(9, 12, 44, 1, "e", "bcd");
    rect(8, 15, 1, 16, "e", "bcd");
    rect(8, 36, 49, 2, "a", "bcd");
    for (const q of [[10, 14], [52, 14], [10, 36], [52, 36]]) { dot(q[0], q[1], "4"); dot(q[0] + 1, q[1], "6"); }
    // 差し込み口
    ell(21, 26, 10, 10, "3456");
    ell(21, 26, 6.5, 6.5, "09");
    ell(22, 27, 4, 4, "0");
    // クランク
    const kx = 44 + 11 * Math.cos(th), ky = 26 + 11 * Math.sin(th);
    seg(44, 26, kx, ky, 1.8, 1.8, "4");
    seg(44, 25, kx, ky - 1, 0.6, 0.6, "6");
    ell(44, 26, 4.5, 4.5, "3456");
    ell(kx, ky, 3.6, 3.6, "2456");
    xf(0, 0, 0, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N, (((frame % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return crank_sharpener_16bit;
},
function(){
const wooden_clipboard_16bit = (() => {
  // 木製バインダー
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a",
    f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0",
    m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62",
    t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a",
    B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a",
    I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const ALL = Object.keys(PAL).join("");
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定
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
        if (c) g[i] = c === "!" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 変換後の座標を返す
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  // 矩形（x, y, 幅, 高さ）
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸矩形（両端の座標を含む）
  function rr(x0, y0, x1, y1, r, c, over) {
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 縦・横・斜めのグラデーション関数
  function gy(y0, y1, ramp) {
    return (lx, ly) => { let k = Math.floor((ly - y0) / (y1 - y0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  function gx(x0, x1, ramp) {
    return (lx, ly) => { let k = Math.floor((lx - x0) / (x1 - x0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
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
  // 1ピクセル幅の直線
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  // 斜めの光の帯：既存の色（over）の上にだけ描く。t は帯の位置、w は幅
  function band(x0, y0, x1, y1, t, w, c, over) {
    shape(x0, y0, x1, y1, (lx, ly) => {
      const u = (lx - x0) + (ly - y0);
      return u >= t && u < t + w ? c : null;
    }, over || ALL);
  }
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  const tri = (ph) => Math.sin(ph);
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };

  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const a = Math.max(0, Math.sin(ph));
    // 木製ボード
    rr(15, 13, 52, 61, 2, (lx, ly) => {
      if (lx < 17.5) return "f";
      if (lx > 49.5 || ly > 59.5) return "c";
      if (lx > 47.5 || ly > 57.5) return "d";
      if (lx < 19.5) return "e";
      if ((lx * 7 + Math.floor(ly / 7) * 5) % 11 === 0) return "d";
      if ((lx * 5 + Math.floor(ly / 11) * 3) % 13 === 0) return "f";
      return "e";
    });
    // 紙の影
    rect(21, 56, 28, 2, "c", "cde");
    // 紙
    const lift = Math.round(a * 3), fl = Math.round(a * 2);
    poly([[20, 16 - lift], [47, 16 - lift], [47 + fl, 56], [20, 56]], (lx, ly) => {
      if (lx > 44.5) return "n";
      if (ly > 52.5) return "n";
      if (lx < 22.5) return "n";
      return "o";
    });
    rect(20, 55, 27 + fl, 1, "m");
    // クリップ土台
    rr(23, 12, 44, 21, 2, gy(12, 21, "jkjjih"));
    rect(24, 20, 20, 1, "g");
    rect(25, 14, 2, 4, "W"); 
    rect(40, 14, 2, 5, "h");
    // クリップのレバー
    xf(-a * 0.36, 34, 14, 0, -Math.round(a));
    rr(27, 4, 41, 14, 3, gy(4, 14, "kkjjih"));
    rr(30, 6, 38, 9, 1, "K");
    rect(31, 7, 6, 1, "h");
    rect(28, 11, 12, 1, "i");
    xf(0, 0, 0, 0, 0);
    ell(34, 17, 2.5, 2.5, "gih");
    if (a > 0.55) sparkle(25, 8, 2, "W");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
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
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wooden_clipboard_16bit;
},
function(){
const staple_remover_16bit = (() => {
  // ホチキス針外し
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a",
    f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0",
    m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62",
    t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a",
    B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a",
    I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const ALL = Object.keys(PAL).join("");
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定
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
        if (c) g[i] = c === "!" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 変換後の座標を返す
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  // 矩形（x, y, 幅, 高さ）
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸矩形（両端の座標を含む）
  function rr(x0, y0, x1, y1, r, c, over) {
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 縦・横・斜めのグラデーション関数
  function gy(y0, y1, ramp) {
    return (lx, ly) => { let k = Math.floor((ly - y0) / (y1 - y0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  function gx(x0, x1, ramp) {
    return (lx, ly) => { let k = Math.floor((lx - x0) / (x1 - x0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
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
  // 1ピクセル幅の直線
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  // 斜めの光の帯：既存の色（over）の上にだけ描く。t は帯の位置、w は幅
  function band(x0, y0, x1, y1, t, w, c, over) {
    shape(x0, y0, x1, y1, (lx, ly) => {
      const u = (lx - x0) + (ly - y0);
      return u >= t && u < t + w ? c : null;
    }, over || ALL);
  }
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  const tri = (ph) => Math.sin(ph);
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };

  const N = 48;
  function scene(f) {
    const u = f / N;
    // 開き具合：開→素早く閉じる→ばねで開く
    let o;
    if (u < 0.35) o = 1;
    else if (u < 0.47) o = 1 - ease((u - 0.35) / 0.12);
    else if (u < 0.58) o = 0;
    else o = ease((u - 0.58) / 0.3);
    const ang = 0.05 + o * 0.2;
    function jaw(sign) {
      const y0 = sign < 0 ? 26 : 35, y1 = y0 + 7;
      xf(sign * ang, 31, 34, 0, 0);
      rr(26, y0, 59, y1, 1, sign < 0 ? gy(y0, y1, "hkjjhg") : gy(y0, y1, "ijkjhg"));
      rect(27, sign < 0 ? y0 + 1 : y0 + 1, 31, 1, "k");
      // 先端の鋭い爪（上下で噛み合う位置）
      if (sign < 0) {
        poly([[46, y1], [52, y1], [49, y1 + 8]], gx(46, 52, "kjh"));
        poly([[55, y1], [61, y1], [58, y1 + 8]], gx(55, 61, "kjh"));
      } else {
        poly([[50, y0], [56, y0], [53, y0 - 8]], gx(50, 56, "kjh"));
        poly([[58, y0], [63, y0], [60.5, y0 - 8]], gx(58, 63, "kjh"));
      }
      xf(0, 0, 0, 0, 0);
    }
    jaw(1);
    jaw(-1);
    // 黒い丸い指当て
    ell(19, 34, 12, 16, "QRSST");
    ell(15, 27, 3, 5, "T");
    rect(12, 24, 2, 3, "W");
    ln(10, 40, 13, 46, "Q"); ln(12, 38, 16, 45, "Q");
    // ピボットのネジ
    ell(31, 34, 3, 3, "ghik");
    rect(30, 34, 3, 1, "g");
    if (o < 0.08) { sparkle(61, 34, 3, "W", "k"); }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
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
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return staple_remover_16bit;
},
function(){
const mini_whiteboard_16bit = (() => {
  // 卓上ホワイトボード
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a",
    f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0",
    m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62",
    t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a",
    B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a",
    I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const ALL = Object.keys(PAL).join("");
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定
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
        if (c) g[i] = c === "!" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 変換後の座標を返す
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  // 矩形（x, y, 幅, 高さ）
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸矩形（両端の座標を含む）
  function rr(x0, y0, x1, y1, r, c, over) {
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 縦・横・斜めのグラデーション関数
  function gy(y0, y1, ramp) {
    return (lx, ly) => { let k = Math.floor((ly - y0) / (y1 - y0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  function gx(x0, x1, ramp) {
    return (lx, ly) => { let k = Math.floor((lx - x0) / (x1 - x0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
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
  // 1ピクセル幅の直線
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  // 斜めの光の帯：既存の色（over）の上にだけ描く。t は帯の位置、w は幅
  function band(x0, y0, x1, y1, t, w, c, over) {
    shape(x0, y0, x1, y1, (lx, ly) => {
      const u = (lx - x0) + (ly - y0);
      return u >= t && u < t + w ? c : null;
    }, over || ALL);
  }
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  const tri = (ph) => Math.sin(ph);
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };

  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 受け皿
    rr(8, 49, 60, 57, 2, gy(49, 57, "jkjihg"));
    // ペン（赤・黒）
    seg(14, 49, 31, 49, 2, 2, (lx, ly) => ly < 48 ? "s" : ly < 50 ? "r" : "q");
    rect(31, 48, 3, 3, "g");
    seg(37, 50, 54, 50, 2, 2, (lx, ly) => ly < 49 ? "T" : ly < 51 ? "S" : "Q");
    rect(34, 49, 3, 3, "h");
    rect(9, 52, 51, 1, "k");
    // 銀の枠
    rr(8, 11, 60, 51, 3, (lx, ly) => (lx < 11 || ly < 14 || lx > 56 || ly > 47) ? (lx < 11 || ly < 14 ? "k" : "h") : "j");
    rr(11, 14, 57, 48, 1, "i");
    // ボード面
    rr(12, 15, 56, 47, 1, (lx, ly) => ly > 44 ? "j" : lx < 14 ? "j" : "k");
    rect(13, 16, 43, 1, "W");
    // 常時ある淡い光沢
    band(12, 15, 56, 47, 14, 2, "W", "kj");
    // 動く光沢
    const t = f / N * 100 - 15;
    band(12, 15, 56, 47, t, 6, "W", "kj");
    band(12, 15, 56, 47, t + 8, 2, "W", "kj");
    // 青い丸磁石
    const mx = 50 + Math.round(1.6 * Math.sin(ph)), my = 22 + Math.round(1.2 * Math.sin(ph + 1.2));
    ell(mx, my + 1, 4, 3.5, "t");
    ell(mx, my, 4, 3.5, "tuvx");
    dot(mx - 1, my - 1, "W");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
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
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mini_whiteboard_16bit;
},
function(){
const origami_paper_16bit = (() => {
  // 折り紙セット
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a",
    f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0",
    m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62",
    t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a",
    B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a",
    I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const ALL = Object.keys(PAL).join("");
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定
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
        if (c) g[i] = c === "!" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 変換後の座標を返す
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  // 矩形（x, y, 幅, 高さ）
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸矩形（両端の座標を含む）
  function rr(x0, y0, x1, y1, r, c, over) {
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 縦・横・斜めのグラデーション関数
  function gy(y0, y1, ramp) {
    return (lx, ly) => { let k = Math.floor((ly - y0) / (y1 - y0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  function gx(x0, x1, ramp) {
    return (lx, ly) => { let k = Math.floor((lx - x0) / (x1 - x0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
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
  // 1ピクセル幅の直線
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  // 斜めの光の帯：既存の色（over）の上にだけ描く。t は帯の位置、w は幅
  function band(x0, y0, x1, y1, t, w, c, over) {
    shape(x0, y0, x1, y1, (lx, ly) => {
      const u = (lx - x0) + (ly - y0);
      return u >= t && u < t + w ? c : null;
    }, over || ALL);
  }
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  const tri = (ph) => Math.sin(ph);
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };

  const N = 48;
  const COL = [["JLM", "L"], ["tuv", "u"], ["yzA", "z"], ["CDE", "D"], ["pqr", "q"]];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const ang = [-0.35, -0.175, 0, 0.175, 0.35];
    for (let i = 0; i < 5; i++) {
      const sw = 0.03 * Math.sin(ph + i * 0.9);
      const a = ang[i] + sw;
      xf(a, 34, 58, 0, 0);
      const ramp = COL[i][0];
      const top = i === 4;
      const c = top ? 4 + Math.round(2 * Math.sin(ph)) : 0;
      const pts = top ? [[21, 16], [47 - c, 16], [47, 16 + c], [47, 43], [21, 43]] : [[21, 16], [47, 16], [47, 43], [21, 43]];
      poly(pts.map(q => [q[0] + (q[0] > 30 ? 1 : -1), q[1] + (q[1] > 30 ? 1 : -1)]), "K");
      poly(pts, (lx, ly) => {
        const v = (lx - 21) * 0.5 + (ly - 16) * 0.9;
        if (ly > 41.5 || lx > 45.5) return ramp[0];
        if (ly < 17.5 || lx < 22.5) return ramp[2];
        return v < 24 ? ramp[1] : ramp[0];
      });
      // 隅の折り筋
      ln(21, 16, 28, 23, ramp[2]);
      if (top) {
        // 反り返った角（裏面は白）
        poly([[47 - c, 16], [47, 16 + c], [47 - c, 16 + c]], (lx, ly) => lx > 47 - c * 0.5 ? "n" : "o");
        ln(47 - c, 16 + c, 47, 16 + c, "m");
      }
    }
    xf(0, 0, 0, 0, 0);
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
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
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return origami_paper_16bit;
},
function(){
const pastel_box_16bit = (() => {
  // パステルセット
  const S = 68;
  const PAL = {
    1: "#6fae2a", 2: "#a6dc4a", 3: "#d6f58a", 4: "#2a8ec8", 5: "#4fb8e8", 6: "#9ee0ff", 7: "#8a2a9a",
    8: "#b455c8", 9: "#e08ae8", K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a",
    d: "#b87a3c", e: "#d9a05a", f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8",
    k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a",
    r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45",
    z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a",
    O: "#8a62d0", P: "#b898f0", Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a",
    V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const ALL = Object.keys(PAL).join("");
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定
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
        if (c) g[i] = c === "!" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 変換後の座標を返す
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  // 矩形（x, y, 幅, 高さ）
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸矩形（両端の座標を含む）
  function rr(x0, y0, x1, y1, r, c, over) {
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 縦・横・斜めのグラデーション関数
  function gy(y0, y1, ramp) {
    return (lx, ly) => { let k = Math.floor((ly - y0) / (y1 - y0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  function gx(x0, x1, ramp) {
    return (lx, ly) => { let k = Math.floor((lx - x0) / (x1 - x0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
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
  // 1ピクセル幅の直線
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  // 斜めの光の帯：既存の色（over）の上にだけ描く。t は帯の位置、w は幅
  function band(x0, y0, x1, y1, t, w, c, over) {
    shape(x0, y0, x1, y1, (lx, ly) => {
      const u = (lx - x0) + (ly - y0);
      return u >= t && u < t + w ? c : null;
    }, over || ALL);
  }
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  const tri = (ph) => Math.sin(ph);
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };

  const N = 48;
  const ST = ["qrs", "GHI", "CDE", "DEF", "123", "yzA", "UVX", "456", "tuv", "NOP", "789", "JLM"];
  function scene(f) {
    const t = f / N * 100 - 12;
    // 箱の本体（明るい木）
    rr(8, 18, 60, 56, 3, (lx, ly) => {
      if (ly < 21) return "f";
      if (lx < 10.5) return "e";
      if (lx > 57.5 || ly > 53.5) return "d";
      return "e";
    });
    // 内側の影
    rect(11, 22, 47, 26, "a");
    rect(11, 22, 47, 3, "K");
    rect(11, 25, 47, 2, "b");
    // パステル12本
    let over = "";
    for (let i = 0; i < 12; i++) {
      const x = 12 + i * 4, c = ST[i];
      over += c;
      rr(x, 26, x + 2, 50, 1, (lx, ly) => (lx < x + 0.5 ? c[2] : lx > x + 1.5 ? c[0] : c[1]));
      rect(x, 26, 1, 1, "W");
    }
    // 手前のふち
    rect(8, 46, 53, 10, (lx, ly) => ly < 47 ? "f" : ly > 53.5 ? "c" : "e");
    rect(9, 47, 51, 1, "d");
    rect(10, 49, 2, 3, "d");
    rect(56, 49, 2, 3, "d");
    band(11, 26, 58, 46, t, 4, "W", over);
    band(11, 26, 58, 46, t + 6, 1, "W", over);
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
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
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pastel_box_16bit;
}
]);
