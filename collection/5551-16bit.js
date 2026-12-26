window.pixelBatch("5551-16bit",[
function(){
const hichiriki_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#5a3320", b: "#8a5a2c", c: "#c08c46", d: "#e6bb6c", e: "#fbe3a0",
    r: "#4a1c22", s: "#7a2e2c", t: "#a94a38", u: "#d37a52", m: "#8d7a4a", n: "#bba866",
    o: "#ded08f", p: "#f7efc0", T: "#2f8f9a", U: "#6fd0cf", V: "#d8fbf4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  let g = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 縦向き円柱の陰影（左上から光）
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, lx => {
      const u = (lx - x + 0.5) / w, v = 1 - Math.abs(u - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [xi, yi] = p[i], [xj, yj] = p[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // まとまりごとに境界線を付けて重ねる
  function grp(fn, line = "K") {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = line;
    }
    g = under;
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, core = c) {
    glint(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    // 音の波
    const cx = 41, cy = 19;
    for (let k = 0; k < 3; k++) {
      const r = 10 + ((f / 2 + k * 6) % 18);
      const col = r < 16 ? "V" : r < 22 ? "U" : "T";
      for (const mid of [-0.25, Math.PI + 0.55]) {
        for (let a = -0.65; a <= 0.65; a += 0.02) {
          const rr = r + 1.3 * Math.sin(a * 9 + ph * 4 + k);
          const x = Math.round(cx + Math.cos(mid + a) * rr), y = Math.round(cy + Math.sin(mid + a) * rr * 0.9);
          if (x < 3 || y < 3 || x > 63 || y > 62) continue;
          dot(x, y, col);
          if (r < 24) dot(x + 1, y, col);
        }
      }
    }
    xf(0.5, 34, 36);
    const v = [0, 1, 0, -1][Math.floor(f / 2) % 4];
    grp(() => {
      // 幅広の葦の舌
      poly([[30, 29], [38, 29], [38.5, 23], [42 + v, 9], [39, 6], [29, 6], [26 - v, 9], [29.5, 23]], (x, y) => {
        if (y < 9) return "p";
        const u = x - 34;
        if (Math.abs(u) < 0.6 && y < 17) return "m";
        return u < -3 ? "p" : u < 0 ? "o" : u < 3 ? "n" : "m";
      });
      rect(29, 19, 11, 3, x => x < 32 ? "c" : x < 36 ? "b" : "a");
      rect(29, 19, 11, 1, "d");
      rect(31, 7, 7, 1, "a");
    });
    grp(() => {
      cyl(28, 28, 13, 35, "abcde");
      for (const y of [28, 36, 47, 58]) {
        cyl(27, y, 15, 5, "rstu");
        rect(27, y + 2, 15, 1, "r");
      }
      for (const y of [33, 43, 53]) {
        ell(34, y, 2, 1.8, "r");
        dot(33, y + 2, "e");
        dot(34, y + 2, "e");
      }
    });
    xf();
    if (f % 24 < 6) sparkle(15, 52, 2, "e", "p");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = ((Math.floor(i / S) + P) * W + (i % S) + P) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hichiriki_16bit;
},
function(){
const sheet_glass_16bit = (() => {
  const S = 68, P = 0, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#59301f", b: "#8c4f28", c: "#c07a38", d: "#e7a955", e: "#ffd488",
    q: "#14606a", r: "#1f8f8c", s: "#5cc6bc", t: "#96dcd6", u: "#bdece6", v: "#e0faf4",
    W: "#ffffff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  let g = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [xi, yi] = p[i], [xj, yj] = p[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // まとまりごとに境界線を付けて重ねる
  function grp(fn, line = "K") {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = line;
    }
    g = under;
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, core = c) {
    glint(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    // 後ろの支柱
    rect(56, 26, 6, 30, x => x < 58 ? "c" : "b");
    rect(55, 24, 8, 4, "d");
    const panes = [[13, "s", "t"], [6.5, "t", "u"], [0, "u", "v"]];
    panes.forEach(([o, base, hi], i) => {
      const lift = Math.round(o * 0.5);
      const bx = 9 + o, by = 55 - lift, tx = 16 + o, ty = 13 - lift;
      const t = (f + 40 - i * 8) % 48;
      grp(() => {
        poly([[bx, by], [bx + 30, by], [tx + 30, ty], [tx, ty]], (x, y) => {
          const w = x + y * 0.8 - (bx + ty * 0.8);
          const s = t * 2.6 - 8;
          if (Math.abs(w - s) < 3) return "W";
          if (Math.abs(w - s - 8) < 1.2) return "W";
          return y < ty + 16 ? hi : base;
        });
        seg(tx, ty, tx + 30, ty, 1.2, 1.2, "s");
        seg(tx + 30, ty, bx + 30, by, 1.4, 1.4, "r");
        seg(tx, ty, bx, by, 1.4, 1.4, "r");
        seg(bx, by, bx + 30, by, 1.4, 1.4, "q");
        seg(tx + 1, ty + 1, bx + 2, by - 6, 0.4, 0.4, "W");
      });
    });
    // 木枠の台
    grp(() => {
      rect(5, 54, 51, 8, (x, y) => y < 56 ? "e" : y < 58 ? "d" : y < 60 ? "c" : "b");
      poly([[56, 54], [63, 48], [63, 55], [56, 62]], "a");
      for (const x of [13, 25, 37, 48]) rect(x, 57, 4, 1, "a");
      dot(9, 59, "e");
      dot(52, 59, "e");
    });
    grp(() => {
      rect(5, 45, 5, 12, x => x < 7 ? "d" : "c");
      rect(4, 43, 7, 4, "e");
      rect(50, 45, 5, 12, x => x < 52 ? "d" : "c");
      rect(49, 43, 7, 4, "e");
    });
    if (f % 16 < 5) sparkle(50, 13, 2, "v", "W");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = ((Math.floor(i / S) + P) * W + (i % S) + P) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sheet_glass_16bit;
},
function(){
const jeepney_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#56607e", b: "#8892b0", c: "#bcc6dc", d: "#e4ecf8", W: "#ffffff",
    R: "#e03442", O: "#ff8a26", Y: "#ffd93a", G: "#3cb85a", B: "#2f7ee0", P: "#9a4fd0",
    q: "#1d3558", r: "#3f6a98", s: "#86bbe0", t: "#2c2438", u: "#544a66", m: "#b8b2c4",
    n: "#e8e4ee"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  let g = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [xi, yi] = p[i], [xj, yj] = p[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // まとまりごとに境界線を付けて重ねる
  function grp(fn, line = "K") {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = line;
    }
    g = under;
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 湯気や煙のかたまり（細い縁取りつき）
  function puff(cx, cy, r, fill, edge) {
    cx = Math.round(cx); cy = Math.round(cy);
    const R = Math.ceil(r);
    for (let y = -R; y <= R; y++) {
      for (let x = -R; x <= R; x++) {
        const d = Math.sqrt(x * x + y * y);
        if (d <= r + 0.3) glint(cx + x, cy + y, d > r - 0.9 ? edge : fill);
      }
    }
  }

  function scene(f) {
    const b = f % 8 < 4 ? 0 : 1;
    // 排気
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 8) % 24) / 24;
      puff(8 - p * 3, 49 - p * 14, 1.5 + p * 1.8, "n", "m");
    }
    // 旗
    const fw = f % 12 < 6 ? 0 : 1;
    seg(52, 33 + b, 52, 12 + b, 0.5, 0.5, "c");
    poly([[52, 12 + b], [60, 14 + b + fw], [52, 18 + b]], "R");
    grp(() => {
      // 客室
      rect(8, 20 + b, 38, 27, (x, y) => y < 34 + b ? "c" : y < 36 + b ? "W" : y < 43 + b ? "c" : "b");
      for (let i = 0; i < 4; i++) {
        const x = 11 + i * 8.5;
        rect(x, 23 + b, 7, 10, (px, py) => py < 25 + b ? "q" : px - x + py - b < 30 ? "s" : "r");
      }
      rect(8, 36 + b, 38, 2, "R");
      rect(8, 38 + b, 38, 2, "Y");
      rect(8, 40 + b, 38, 2, "G");
      rect(8, 42 + b, 38, 2, "B");
      // 屋根
      poly([[6, 21 + b], [9, 15 + b], [44, 15 + b], [49, 21 + b]], (x, y) => y < 17 + b ? "W" : y < 19 + b ? "d" : "c");
      rect(6, 20 + b, 44, 3, x => "ROYGBP"[Math.floor(x / 3) % 6]);
      // 屋根の飾り
      for (let i = 0; i < 4; i++) ell(14 + i * 9, 13 + b, 2.4, 2.4, ["abRO", "abOY", "abGY", "abBd"][i]);
    });
    grp(() => {
      // 前の鼻先
      poly([[45, 30 + b], [58, 32 + b], [61, 36 + b], [62, 47 + b], [45, 47 + b]], (x, y) => y < 34 + b ? "W" : y < 40 + b ? "d" : "b");
      rect(46, 37 + b, 11, 2, "R");
      rect(46, 39 + b, 11, 2, "Y");
      rect(46, 41 + b, 11, 2, "B");
      for (let y = 35; y < 45; y += 2) rect(58, y + b, 4, 1, "a");
      ell(58.5, 34.5 + b, 2.2, 2.2, "OYYW");
      rect(58, 45 + b, 5, 4, "c");
      rect(45, 23 + b, 3, 10, "s");
    });
    // 鼻先の銀の馬
    seg(52, 30 + b, 56, 30 + b, 1.4, 1.4, "d");
    seg(55, 30 + b, 57, 26 + b, 1, 1, "W");
    dot(58, 26 + b, "d");
    // 房飾り
    for (let i = 0; i < 9; i++) {
      const x = 9 + i * 4.5, s = Math.round(Math.sin(f * Math.PI / 8 + i));
      const c = "RYGBPO"[i % 6];
      glint(x, 23 + b, c);
      glint(x, 24 + b, c);
      glint(x + s, 25 + b, c);
      glint(x + s, 26 + b, c);
    }
    // 車輪
    for (const cx of [18, 51]) {
      grp(() => {
        ell(cx, 50, 8, 8, "t");
        ell(cx, 50, 6.5, 6.5, "ttuu");
        ell(cx, 50, 4, 4, "abcdW");
        for (let k = 0; k < 4; k++) {
          const a = f * Math.PI / 8 + k * Math.PI / 2;
          seg(cx, 50, cx + Math.cos(a) * 3.3, 50 + Math.sin(a) * 3.3, 0.5, 0.5, "a");
        }
        ell(cx, 50, 1.3, 1.3, "Y");
      });
    }
    rect(10, 60, 49, 1, "u");
    for (let x = 0; x < 49; x++) if ((x + f * 2) % 12 < 5) dot(10 + x, 60, "m");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = ((Math.floor(i / S) + P) * W + (i % S) + P) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return jeepney_16bit;
},
function(){
const longhouse_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#5c3a1e", b: "#8a5a26", c: "#b98232", d: "#dcab4a", e: "#f4d272",
    h: "#3d2320", i: "#633a28", j: "#8c5634", k: "#b57844", R: "#c8361e", O: "#ff8a20",
    Y: "#ffd040", W: "#fff6c0", s: "#8d8a9e", t: "#c9c7d6", u: "#eeeef6", g: "#3f7a32",
    G: "#6fae3c", H: "#a6d65a", S: "#85849a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  let g = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  // まとまりごとに境界線を付けて重ねる
  function grp(fn, line = "K") {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = line;
    }
    g = under;
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 湯気や煙のかたまり（細い縁取りつき）
  function puff(cx, cy, r, fill, edge) {
    cx = Math.round(cx); cy = Math.round(cy);
    const R = Math.ceil(r);
    for (let y = -R; y <= R; y++) {
      for (let x = -R; x <= R; x++) {
        const d = Math.sqrt(x * x + y * y);
        if (d <= r + 0.3) glint(cx + x, cy + y, d > r - 0.9 ? edge : fill);
      }
    }
  }

  function scene(f) {
    // 地面
    ell(34, 57, 30, 5, "gGGH");
    // 壁
    grp(() => {
      rect(9, 36, 50, 21, (x, y) => {
        const u = (x - 9) % 5;
        return u === 0 ? "h" : u === 1 ? "k" : u < 4 ? "j" : "i";
      });
      rect(9, 40, 50, 2, "h");
      rect(9, 54, 50, 3, x => x % 7 < 1 ? "h" : "s");
      for (const x of [14, 50]) {
        rect(x, 44, 6, 6, "h");
        rect(x + 1, 45, 4, 4, f % 12 < 6 ? "O" : "Y");
        rect(x + 3, 45, 1, 4, "h");
      }
    });
    // 戸口と炉明かり
    grp(() => {
      ell(34, 45, 8, 7, "k");
      rect(26, 45, 17, 12, "j");
      ell(34, 46, 5.5, 5, "h");
      rect(29, 46, 11, 11, "h");
      const fl = [0, 1, 2, 1, 0, 2][Math.floor(f / 3) % 6];
      ell(34, 54, 5, 4 + fl * 0.6, "R");
      ell(34, 55, 3.6, 3 + fl * 0.7, "O");
      ell(34 + (fl - 1), 55, 2, 2 + fl * 0.6, "Y");
      dot(34, 56, "W");
      rect(30, 56, 9, 1, "a");
    });
    // 舟を伏せた形の茅屋根
    grp(() => {
      const top = x => 14 + 12 * Math.pow((x - 34) / 29, 2);
      const bot = x => 36 + 6 * Math.pow((x - 34) / 29, 2);
      shape(5, 14, 63, 42, (x, y) => {
        const t = top(x), b = bot(x);
        if (y < t || y > b) return null;
        if (y < t + 2) return "e";
        const v = (y - t) / (b - t);
        const straw = (Math.round(x) * 3 + Math.round(y - t)) % 7;
        if (y > b - 2) return straw < 3 ? "a" : "b";
        const band = (Math.round(y - t)) % 7;
        if (band === 6) return "a";
        if (straw === 0) return v < 0.5 ? "e" : "d";
        if (straw === 3) return "b";
        return x < 40 ? (v < 0.55 ? "d" : "c") : (v < 0.4 ? "c" : "b");
      });
      for (let x = 10; x < 60; x += 6) seg(x - 1, top(x) - 1, x + 2, top(x) + 2, 0.6, 0.6, "i");
    });
    // 両端の組み木
    grp(() => {
      seg(5, 25, 14, 34, 1.1, 1.1, "j");
      seg(14, 23, 6, 32, 1.1, 1.1, "k");
      seg(63, 25, 54, 34, 1.1, 1.1, "i");
      seg(54, 23, 62, 32, 1.1, 1.1, "j");
    });
    // 煙出しと煙
    grp(() => {
      rect(39, 13, 9, 4, "i");
      rect(41, 14, 5, 2, "h");
    });
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 48;
      puff(43 + p * 10 + Math.sin(p * 7) * 2, 12 - p * 6, 1.6 + Math.sin(p * Math.PI) * 2.2, p < 0.5 ? "u" : "t", "S");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = ((Math.floor(i / S) + P) * W + (i % S) + P) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return longhouse_16bit;
},
function(){
const split_bill_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", W: "#ffffff", p: "#f4f2ec", q: "#d6d2cc", l: "#8d8a9a", a: "#8a5412",
    b: "#d89418", c: "#ffcb30", d: "#fff09a", g: "#1c7a3c", G: "#34b556", H: "#8fe58a",
    r: "#a82c4c", s: "#e2506a", t: "#ff8c94", u: "#1f5a9c", v: "#3a8cd8", w: "#7cc4f4",
    x: "#6a3a9c", y: "#9862cc", z: "#c89cee", f: "#ffd9b4", F: "#eeb088", P: "#ff8a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  let g = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [xi, yi] = p[i], [xj, yj] = p[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // まとまりごとに境界線を付けて重ねる
  function grp(fn, line = "K") {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = line;
    }
    g = under;
  }

  function scene(fr) {
    const t = (fr + 27) % 60;
    const split = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 56 ? 1 : (60 - t) / 4;
    const gap = Math.round(split * 4);
    for (let i = 0; i < 3; i++) {
      const x0 = 22 + i * 8 + (i - 1) * gap;
      grp(() => {
        rect(x0, 5, 8, 21, (x, y) => x > x0 + 6 ? "q" : "p");
        poly([[x0 - 0.5, 25], [x0 + 2, 29], [x0 + 4, 25], [x0 + 6, 29], [x0 + 7.5, 25]], "p");
        rect(x0 + 1, 8, 6, 2, "l");
        rect(x0 + 1, 13, i === 2 ? 4 : 6, 1, "l");
        rect(x0 + 1, 16, i === 0 ? 4 : 5, 1, "l");
        rect(x0 + 1, 20, 6, 1, "l");
        rect(x0 + 2, 22, 4, 2, ["s", "v", "y"][i]);
      }, gap ? "K" : "p");
    }
    const cols = [["r", "s", "t"], ["u", "v", "w"], ["x", "y", "z"]];
    const paid = i => t >= 38 + i * 5 && t < 58;
    for (let i = 0; i < 3; i++) {
      const cx = 13 + i * 21;
      const hop = paid(i) && t < 42 + i * 5 ? -2 : 0;
      grp(() => {
        ell(cx, 62 + hop, 8.5, 9, cols[i].join(""));
      });
      grp(() => {
        ell(cx, 49 + hop, 7, 6.5, "Fffff");
        ell(cx, 44.5 + hop, 6, 3, cols[i].join(""));
      });
      const happy = paid(i);
      for (const s of [-1, 1]) {
        if (happy) {
          dot(cx + s * 3 - 1, 50 + hop, "K");
          dot(cx + s * 3, 49 + hop, "K");
          dot(cx + s * 3 + 1, 50 + hop, "K");
        } else {
          dot(cx + s * 3, 49 + hop, "K");
          dot(cx + s * 3, 50 + hop, "K");
        }
        dot(cx + s * 5, 52 + hop, "P");
      }
      dot(cx, 53 + hop, "r");
    }
    // 硬貨が均等に飛ぶ
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 2; k++) {
        const u = (t - 18 - k * 7) / 13;
        if (u < 0 || u > 1) continue;
        const sx = 26 + i * 8 + (i - 1) * gap, ex = 13 + i * 21;
        const x = Math.round(sx + (ex - sx) * u), y = Math.round(28 + 15 * u - 6 * Math.sin(u * Math.PI));
        const w = [4.2, 3.6, 2.6, 3.6][(t + k) % 4];
        grp(() => {
          ell(x, y, w, 4, "abccd");
          if (w > 2) rect(x, y - 1, 1, 3, "a");
        });
      }
    }
    for (let i = 0; i < 3; i++) {
      if (!paid(i)) continue;
      const cx = 19 + i * 21, cy = 37;
      grp(() => {
        ell(cx, cy, 5.5, 5.5, "gGGH");
        seg(cx - 3, cy, cx - 1, cy + 2, 0.8, 0.8, "W");
        seg(cx - 1, cy + 2, cx + 3, cy - 2, 0.8, 0.8, "W");
      });
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = ((Math.floor(i / S) + P) * W + (i % S) + P) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return split_bill_16bit;
},
function(){
const soap_foam_net_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#143f86", b: "#1f66c0", c: "#3492e8", d: "#6cc0fa", e: "#b6e6ff",
    p: "#c2558a", q: "#ee82a8", r: "#ffabc4", s: "#ffd6e0", u: "#9fb8dc", v: "#d3e4f8",
    w: "#eef6ff", W: "#ffffff", L: "#6a82b4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  let g = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  // まとまりごとに境界線を付けて重ねる
  function grp(fn, line = "K") {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = line;
    }
    g = under;
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 湯気や煙のかたまり（細い縁取りつき）
  function puff(cx, cy, r, fill, edge) {
    cx = Math.round(cx); cy = Math.round(cy);
    const R = Math.ceil(r);
    for (let y = -R; y <= R; y++) {
      for (let x = -R; x <= R; x++) {
        const d = Math.sqrt(x * x + y * y);
        if (d <= r + 0.3) glint(cx + x, cy + y, d > r - 0.9 ? edge : fill);
      }
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const rub = Math.round(5 * Math.sin(ph * 3));
    const net = (cx, cy, rx, ry, front) => {
      shape(cx - rx - 4, cy - ry - 4, cx + rx + 4, cy + ry + 4, (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
        const out = 1.02 + 0.09 * Math.abs(Math.sin(a * 7));
        if (d > out || d < 0.56) return null;
        if (front ? y < cy : y >= cy) return null;
        const mx = Math.round(x + y), my = Math.round(x - y);
        const thread = ((mx % 4) + 4) % 4 === 0 || ((my % 4) + 4) % 4 === 0;
        const lit = nx * -0.5 + ny * -0.6 + (d > 0.8 ? 0.2 : -0.2);
        if (d > out - 0.09) return "d";
        if (thread) return lit > 0.1 ? "e" : "d";
        return lit > 0.3 ? "c" : lit > -0.3 ? "b" : "a";
      });
    };
    grp(() => net(34, 45, 28, 15, false));
    grp(() => ell(34, 45, 17, 8, "aab"));
    grp(() => {
      xf(-0.12 + rub * 0.012, 34, 40, rub, 0);
      ell(34, 41, 12, 7, "pqqrs");
      ell(34, 39, 8, 3.5, "qrrs");
      seg(29, 39, 33, 38, 0.6, 0.6, "s");
    });
    xf();
    grp(() => net(34, 45, 28, 15, true));
    // 育つ泡
    const grow = 0.72 + 0.3 * (0.5 - 0.5 * Math.cos(ph));
    const foam = [[34, 22, 9], [20, 31, 7.5], [48, 30, 8], [27, 18, 6], [42, 17, 6.5], [15, 40, 5],
      [53, 40, 5.5], [23, 51, 4.5], [45, 52, 5], [34, 12, 4.5]];
    foam.forEach(([x, y, r], i) => {
      const rr = r * (grow + 0.05 * Math.sin(ph * 2 + i * 2));
      const yy = Math.round(y + (1 - grow) * (36 - y) * 0.6);
      grp(() => {
        ell(x, yy, rr, rr * 0.9, "uvwWW");
        dot(Math.round(x - rr * 0.4), Math.round(yy - rr * 0.4), "W");
      }, "L");
    });
    // ふわりと飛ぶ泡
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48;
      const x = [10, 57, 52][k] + Math.sin(p * 6) * 2, y = 28 - p * 20;
      puff(x, y, k === 1 ? 3 : 2.2, "w", "c");
      glint(x - 1, y - 1, "W");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = ((Math.floor(i / S) + P) * W + (i % S) + P) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return soap_foam_net_16bit;
},
function(){
const transform_ribbon_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#a8246c", b: "#e8408e", c: "#ff7cb4", d: "#ffc4de", p: "#1c70b0",
    q: "#32acdf", r: "#74dcf8", s: "#ccf6ff", y: "#e89a10", Y: "#ffd63a", Z: "#fff39c",
    W: "#ffffff", V: "#b48cf0"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  let g = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [xi, yi] = p[i], [xj, yj] = p[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // まとまりごとに境界線を付けて重ねる
  function grp(fn, line = "K") {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = line;
    }
    g = under;
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, core = c) {
    glint(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const t = (f + 33) % 48;
    const head = Math.min(1, (t + 10) / 30);
    const tail = t < 38 ? 0 : (t - 38) / 10;
    const next = t < 38 ? 0 : (t - 38) / 30;
    const spin = t * Math.PI / 10;
    const strands = [["a", "b", "c", "d"], ["p", "q", "r", "s"]];
    const at = (u, k) => {
      const a = u * Math.PI * 3.6 + k * Math.PI - spin;
      const R = 23 - 13 * u;
      return [34 + R * Math.sin(a), 58 - 36 * u + 4 * Math.cos(a), Math.cos(a)];
    };
    const draw = front => {
      strands.forEach((col, k) => {
        grp(() => {
          for (let u = 0; u < head; u += 0.012) {
            if (u < tail && u >= next) continue;
            const lo = u < next ? 0 : tail, hi = u < next ? next : head;
            const [x, y, z] = at(u, k);
            if ((z >= 0) !== front) continue;
            const w = 1 + 2.6 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u - lo) / (hi - lo) * 0.85 + 0.08)));
            const c = front ? (z > 0.75 ? col[2] : col[1]) : col[0];
            seg(x, y - w * 0.6, x, y + w * 0.6, 1.2, 1.2, c);
            if (front) {
              dot(Math.round(x), Math.round(y - w * 0.6), col[3]);
            }
          }
        });
      });
    };
    draw(false);
    draw(true);
    // 足元の光輪
    for (let i = 0; i < 40; i++) {
      const a = i * Math.PI / 20 + spin * 0.3;
      if (i % 5 < 3) glint(34 + 22 * Math.cos(a), 60 + 4 * Math.sin(a), i % 10 < 5 ? "c" : "q");
    }
    // 頂点の星
    const b = t < 24 ? 0 : t < 30 ? (t - 24) / 6 : t < 40 ? 1 : Math.max(0, (47 - t) / 7);
    const R = 4 + 8 * b + (t >= 30 && t < 40 && t % 4 < 2 ? 1 : 0);
    if (b > 0.05 || t >= 20) {
      const star = (r, col) => {
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.46 : r;
          pts.push([34 + Math.cos(a) * rr, 16 + Math.sin(a) * rr]);
        }
        poly(pts, col);
      };
      grp(() => {
        star(R, "y");
        star(R * 0.78, "Y");
        star(R * 0.46, "Z");
        ell(33, 15, R * 0.15, R * 0.15, "W");
      });
    }
    if (t >= 28 && t < 46) {
      const r = 8 + (t - 28) * 1.3;
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 + 0.3;
        const x = 34 + Math.cos(a) * r, y = 16 + Math.sin(a) * r * 0.75;
        if (x > 3 && x < 64 && y > 3 && y < 62) sparkle(Math.round(x), Math.round(y), i % 2 ? 1 : 2, ["Y", "c", "q", "V"][i % 4], "Z");
      }
    }
    for (let k = 0; k < 5; k++) {
      const p = ((f + k * 10) % 24) / 24;
      if (p < 0.6) sparkle([10, 57, 14, 54, 49][k], Math.round([44, 36, 22, 52, 14][k] - p * 8), p < 0.3 ? 2 : 1, k % 2 ? "q" : "b", "W");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = ((Math.floor(i / S) + P) * W + (i % S) + P) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return transform_ribbon_16bit;
},
function(){
const puffball_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#8e7c78", b: "#b9a896", c: "#ded0b8", d: "#f4ecd8", e: "#fffcf0",
    g: "#24542c", h: "#3c7e30", i: "#62a638", j: "#98cc4a", k: "#c8ea6c", m: "#8a6a3c",
    n: "#bc9c5c", o: "#dcc486", p: "#f0e0ac", u: "#2f86d8", v: "#7cccf8", W: "#ffffff",
    r: "#6a4a30"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  let g = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [xi, yi] = p[i], [xj, yj] = p[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // まとまりごとに境界線を付けて重ねる
  function grp(fn, line = "K") {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = line;
    }
    g = under;
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 湯気や煙のかたまり（細い縁取りつき）
  function puff(cx, cy, r, fill, edge) {
    cx = Math.round(cx); cy = Math.round(cy);
    const R = Math.ceil(r);
    for (let y = -R; y <= R; y++) {
      for (let x = -R; x <= R; x++) {
        const d = Math.sqrt(x * x + y * y);
        if (d <= r + 0.3) glint(cx + x, cy + y, d > r - 0.9 ? edge : fill);
      }
    }
  }

  function scene(f) {
    const hit = f >= 14 && f < 20 ? [2, 2, 1, 1, -1, 0][f - 14] : 0;
    // 苔の土台
    grp(() => {
      ell(34, 57, 29, 7, "ghij");
      for (const [x, y, r] of [[9, 56, 5], [20, 54, 6], [33, 57, 7], [47, 55, 6], [58, 57, 5], [27, 60, 5], [41, 60, 5]]) {
        ell(x, y, r, r * 0.65, "ghijk");
      }
    });
    const shroom = (x, y, r, sq, hole) => {
      grp(() => {
        ell(x, y + r * 0.75, r * 0.55, r * 0.5, "abcc");
        ell(x, y + sq, r + sq * 0.5, r * 0.94 - sq * 0.6, "abcdde");
        const top = Math.round(y - r * 0.94 + sq * 1.6);
        for (let j = -2; j <= 2; j++) {
          for (let i = -2; i <= 2; i++) {
            const px = x + i * r * 0.36 + (j & 1) * r * 0.18, py = y + j * r * 0.3 + sq;
            const d = Math.hypot(px - x, (py - y) * 1.1);
            if (d < r * 0.82 && py > top + 4) {
              dot(Math.round(px), Math.round(py), "b");
              dot(Math.round(px), Math.round(py) - 1, "e");
            }
          }
        }
        ell(x, top + 2, hole + 1.3, hole * 0.55 + 1, "m");
        ell(x, top + 2, hole, hole * 0.55, "r");
      });
    };
    shroom(15, 46, 9, 0, 2);
    shroom(53, 47, 8.5, 0, 1.8);
    shroom(34, 40, 14, hit, 3.4);
    // 苔の手前
    for (const [x, y, r] of [[17, 58, 4], [30, 60, 4.5], [45, 59, 4.5]]) grp(() => ell(x, y, r, r * 0.6, "hijk"));
    // 落ちる雫
    if (f < 14) {
      const y = 6 + Math.round(f * f * 0.1);
      grp(() => {
        ell(34, y + 2, 2.6, 2.8, "uuvvW");
        poly([[34, y - 4], [36, y + 1], [32, y + 1]], "v");
      });
    } else if (f < 19) {
      const s = f - 13;
      for (const d of [-1, 1]) {
        puff(34 + d * (3 + s * 2), 27 - s * 2 + s * s * 0.3, 1, "v", "u");
      }
    }
    // 胞子の煙
    if (f >= 16) {
      for (let k = 0; k < 7; k++) {
        const p = (f - 16 - k * 3) / 18;
        if (p < 0 || p > 1) continue;
        const x = 34 + Math.sin(k * 2.4) * p * 13, y = 26 - p * 18;
        puff(x, y, 2 + Math.sin(p * Math.PI) * 3, p < 0.5 ? "p" : "o", p < 0.7 ? "n" : "m");
      }
    }
    for (let k = 0; k < 10; k++) {
      const p = ((f + k * 11) % 48) / 48;
      glint(34 + Math.sin(k * 1.7) * (6 + p * 18), 24 - p * 17 + (k % 3) * 3, k % 2 ? "n" : "m");
    }
    for (const x of [15, 53]) {
      const p = ((f + x) % 24) / 24;
      if (p < 0.7) puff(x + p * 3, (x < 30 ? 36 : 37) - p * 9, 1 + p * 1.5, "p", "n");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = ((Math.floor(i / S) + P) * W + (i % S) + P) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return puffball_16bit;
},
function(){
const reload_ring_16bit = (() => {
  const S = 68, P = 0, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#28283e", b: "#44445e", c: "#6a6a88", d: "#c8cce0", e: "#eef2ff",
    W: "#ffffff", g: "#16803c", G: "#34d064", H: "#a8ffb0", m: "#8a4a14", n: "#c8821c",
    o: "#f4bc34", p: "#ffe680", r: "#8c3420", s: "#cc5c2c", t: "#ff9a58"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  let g = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 縦向き円柱の陰影（左上から光）
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, lx => {
      const u = (lx - x + 0.5) / w, v = 1 - Math.abs(u - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [xi, yi] = p[i], [xj, yj] = p[j];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // まとまりごとに境界線を付けて重ねる
  function grp(fn, line = "K") {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = line;
    }
    g = under;
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, core = c) {
    glint(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const t = (f + 20) % 48;
    const fill = Math.min(1, t / 30);
    const done = t >= 30 && t < 46;
    const flash = t === 30 || t === 31;
    // 輪
    shape(5, 5, 63, 63, (x, y) => {
      const dx = x - 34, dy = y - 34, r = Math.hypot(dx, dy);
      if (r > 28.3 || r < 20.5) return null;
      let a = (Math.atan2(dx, -dy) / (Math.PI * 2) + 1) % 1;
      const edge = r > 26.6 ? 0 : r < 22 ? 2 : 1;
      if (done) return flash ? (edge === 2 ? "H" : "W") : edge === 0 ? "H" : edge === 1 ? "G" : "g";
      if (t < 46 && a <= fill) return edge === 0 ? "W" : edge === 1 ? "e" : "d";
      return edge === 0 ? "c" : edge === 1 ? "b" : "a";
    });
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      seg(34 + Math.sin(a) * 26, 34 - Math.cos(a) * 26, 34 + Math.sin(a) * 28, 34 - Math.cos(a) * 28, 0.4, 0.4, done ? "g" : "a");
    }
    grp(() => ell(34, 34, 18, 18, "aaab"));
    // 弾倉の受け
    grp(() => {
      rect(25, 43, 19, 7, (x, y) => y < 45 ? "c" : "b");
      rect(28, 43, 13, 2, "a");
    });
    // 弾
    let lift = -5;
    if (t >= 30 && t < 33) lift = -5 + (t - 29) * 3;
    else if (t >= 33 && t < 46) lift = t === 34 ? 3 : 4;
    grp(() => {
      const y = lift;
      poly([[29, 27 + y], [30, 22 + y], [32, 19 + y], [34, 18 + y], [36, 19 + y], [38, 22 + y], [39, 27 + y]], (x, py) => x < 32 ? "t" : x < 37 ? "s" : "r");
      cyl(29, 27 + y, 11, 16, "mnop");
      rect(29, 27 + y, 11, 2, "n");
      rect(29, 39 + y, 11, 2, "m");
      cyl(28, 41 + y, 13, 3, "mnop");
      seg(31, 30 + y, 31, 37 + y, 0.4, 0.4, "W");
      dot(33, 21 + y, "W");
    });
    grp(() => {
      rect(24, 47, 21, 4, (x, y) => y < 48 ? "d" : "c");
    });
    if (t >= 32 && t < 37) {
      const s = t - 31;
      for (const d of [-1, 1]) {
        seg(34 + d * (11 + s), 45, 34 + d * (13 + s), 45 - s, 0.4, 0.4, "p");
        glint(34 + d * (10 + s), 49, "W");
        glint(34 + d * (11 + s), 50, "p");
      }
    }
    if (done && !flash) {
      if (t % 8 < 5) sparkle(12, 13, 3, "G", "H");
      if (t % 8 > 2) sparkle(56, 55, 2, "G", "H");
    }
    if (!done && t > 1 && t < 30) {
      const a = fill * Math.PI * 2;
      sparkle(Math.round(34 + Math.sin(a) * 24), Math.round(34 - Math.cos(a) * 24), 2, "p", "W");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = ((Math.floor(i / S) + P) * W + (i % S) + P) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return reload_ring_16bit;
},
function(){
const lasso_loop_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#6a4420", b: "#9a6c2c", c: "#c99a44", d: "#e8c470", e: "#fbe8a8",
    g: "#4a2418", h: "#7a3c24", i: "#a85a30", j: "#d08448", s: "#c87a4a", t: "#eca876",
    u: "#ffd0a0", R: "#c02c34", S: "#ee5048", W: "#ffffff", m: "#b9a890"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  let g = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - lx, py = y0 + t * ay - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    });
  }
  // まとまりごとに境界線を付けて重ねる
  function grp(fn, line = "K") {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = line;
    }
    g = under;
  }
  // 輪郭処理の後に載せる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, core = c) {
    glint(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const ph = f * Math.PI / 8;
    let cx = 34, cy = 20, rx = 26, ry = 12;
    if (f < 32) {
      cx += Math.round(2 * Math.cos(ph));
      cy += Math.round(2 * Math.sin(ph));
    } else {
      const u = f - 32;
      const fly = [[36, 23, 24, 12], [39, 27, 21, 13], [42, 31, 18, 13], [45, 34, 15, 12], [47, 36, 11, 9],
        [49, 37, 7, 6], [49, 37, 6, 5], [48, 37, 6, 5], [46, 34, 9, 7], [43, 30, 14, 9], [40, 26, 19, 10], [37, 23, 24, 11]];
      const k = u < 8 ? u : 8 + Math.floor((u - 8) / 2);
      [cx, cy, rx, ry] = fly[Math.min(11, k)];
    }
    const rope = (pts, r, shift) => {
      let len = 0;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        const d = Math.hypot(x1 - x0, y1 - y0);
        seg(x0, y0, x1, y1, r, r, (x, y, px, py, tt) => {
          const v = (((len + tt * d - shift + (y - x) * 0.6) % 6) + 6) % 6;
          return v < 2 ? "e" : v < 4 ? "d" : "b";
        });
        len += d;
      }
    };
    const spin = f < 32 ? ph : ph * 0.5;
    const knot = f < 32 ? spin : Math.PI * 0.8;
    const kx = cx + rx * Math.cos(knot), ky = cy + ry * Math.sin(knot);
    const hx = 17, hy = 46;
    // 手元の束
    grp(() => {
      for (let k = 0; k < 3; k++) {
        const pts = [];
        for (let i = 0; i <= 20; i++) {
          const a = i * Math.PI / 10;
          pts.push([15 + k + (9 - k * 1.5) * Math.cos(a), 54 + k * 2 + (7 - k) * Math.sin(a)]);
        }
        rope(pts, 1.1, f * 0.5);
      }
    });
    grp(() => rope([[hx, hy], [(hx + kx) / 2, (hy + ky) / 2 + 5], [kx, ky]], 1.4, f * 2));
    // 大きな輪
    grp(() => {
      const pts = [];
      for (let i = 0; i <= 48; i++) {
        const a = i * Math.PI / 24;
        pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
      }
      rope(pts, 1.8, f * 2.5);
    });
    grp(() => {
      ell(kx, ky, 3.4, 3, "abcd");
      dot(Math.round(kx) - 1, Math.round(ky) - 1, "e");
    });
    // 革手袋の手
    grp(() => {
      seg(34, 61, 23, 51, 5.5, 4.5, (x, y) => y - x * 0.5 > 41 ? "R" : "S");
      seg(24, 52, 20, 49, 4.6, 4.6, "h");
      ell(17.5, 47, 6.5, 5.5, "ghij");
      for (let k = 0; k < 3; k++) seg(13 + k * 0.5, 44 + k * 3, 18, 45 + k * 3, 1.2, 1.2, "i");
      seg(18, 43, 23, 46, 1.6, 1.4, "j");
    });
    if (f >= 37 && f < 41) {
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.5, r = 9 + (f - 37);
        sparkle(Math.round(49 + Math.cos(a) * r), Math.round(37 + Math.sin(a) * r), 1, "c", "W");
      }
    }
    if (f < 32) {
      for (let k = 0; k < 14; k++) {
        const a = spin - 0.5 - k * 0.06;
        if (k % 5 < 3) glint(cx + (rx + 3) * Math.cos(a), cy + (ry + 4) * Math.sin(a), "m");
      }
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = ((Math.floor(i / S) + P) * W + (i % S) + P) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lasso_loop_16bit;
}
]);
