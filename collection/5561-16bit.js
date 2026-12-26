window.pixelBatch("5561-16bit",[
function(){
const gharial_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#2c4434", b: "#476248", c: "#6a8660", d: "#92a878", e: "#bccb96",
    y: "#e8e2b0", r: "#8c2c44", s: "#d8607a", W: "#ffffff", Y: "#ffd23a", u: "#1d5c94",
    v: "#2f86c4", w: "#58b4e0", x: "#a4e2f4"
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
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(1.2 * Math.sin(ph));
    const open = f < 12 ? 0 : f < 20 ? (f - 12) / 8 : f < 34 ? 1 : f < 40 ? (40 - f) / 6 : 0;
    // 尾と背中
    grp(() => {
      seg(52, 37 + bob, 61, 30 + bob + Math.sin(ph * 2) * 2, 5, 1.8, "b");
      seg(61, 30 + bob + Math.sin(ph * 2) * 2, 61, 22 + bob + Math.sin(ph * 2) * 3, 1.8, 0.8, "c");
      for (let i = 0; i < 4; i++) {
        const x = 34 + i * 6;
        poly([[x, 34 + bob], [x + 3, 27 + bob + i], [x + 6, 34 + bob]], x < 44 ? "c" : "b");
      }
      ell(44, 40 + bob, 16, 9, "abcde");
      for (let i = 0; i < 9; i++) {
        const x = 35 + (i % 5) * 4.5 + (i > 4 ? 2 : 0), y = (i > 4 ? 39 : 35) + bob;
        rect(x, y, 2, 2, "a");
        dot(x, y - 1, "d");
      }
    });
    const drop = Math.round(open * 9);
    // 下あご
    grp(() => {
      if (open > 0) {
        poly([[38, 36 + bob], [8, 35 + bob], [8, 36 + bob + drop], [38, 42 + bob]], "r");
        seg(34, 39 + bob, 17, 37 + bob + drop * 0.6, 1.4, 0.8, "s");
      }
      seg(39, 41 + bob, 29, 38 + bob + drop * 0.4, 3.5, 1.2, "d");
      seg(29, 38 + bob + drop * 0.4, 8, 37 + bob + drop, 1, 0.9, "d");
      
      for (let x = 9; x < 32; x += 3) {
        const y = 36 + bob + drop * (x < 27 ? (27 - x) / 20 * 0.55 + 0.45 : 0.4) - 1;
        dot(x, Math.round(y), "W");
      }
    });
    // 頭と上あご
    grp(() => {
      seg(41, 35 + bob, 31, 34 + bob, 7, 1.8, (x, y) => y < 33 + bob ? "d" : "c");
      seg(31, 33 + bob, 8, 33 + bob, 1.5, 1.3, (x, y) => y < 33 + bob ? "d" : "c");
      for (let x = 13; x < 30; x += 4) rect(x, 32 + bob, 1, 2, "b");
      for (let x = 10; x < 34; x += 3) dot(x, 35 + bob + (x > 28 ? 1 : 0), "W");
      ell(40, 29 + bob, 4.5, 4, "bcde");
    });
    // こぶ
    grp(() => {
      ell(9, 29 + bob, 5, 4.5, "abcde");
      dot(7, 27 + bob, "y");
      dot(10, 28 + bob, "a");
    });
    grp(() => ell(40, 28.5 + bob, 2.6, 2.6, "Y"));
    if (f % 24 === 9 || f % 24 === 10) {
      rect(38, 28 + bob, 5, 1, "a");
    } else {
      rect(40, 27 + bob, 1, 4, "K");
      dot(39, 27 + bob, "W");
    }
    // 水面
    grp(() => {
      shape(3, 44, 64, 60, (x, y) => {
        const top = 44 + Math.round(Math.sin(x * 0.35 + ph * 2));
        const nx = (x - 33.5) / 31, ny = (y - 46) / 14;
        if (y < top || nx * nx + ny * ny > 1) return null;
        if (y < top + 1.5) return "x";
        const s = Math.sin(x * 0.45 - ph * 3 + y * 1.3);
        if (s > 0.82) return "x";
        return y < top + 5 ? "w" : y < top + 10 ? "v" : "u";
      });
    });
    // こぶの泡
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 48;
      const x = 9 + Math.sin(p * 9 + k) * 3 + p * 6, y = 22 + bob - p * 17, r = 1.2 + (k % 2) + p;
      puff(x, y, r, "x", "v");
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
return gharial_16bit;
},
function(){
const tourniquet_band_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#a85c48", b: "#d8865e", c: "#f4ac7c", d: "#ffcc9c", e: "#ffe4c0",
    p: "#173e8c", q: "#2264cc", r: "#3c92ee", s: "#8cc8ff", W: "#ffffff", v: "#4e7c9c",
    V: "#74a4bc", m: "#565a78", n: "#9aa0bc", o: "#e4e8f4", t: "#2c9c8c", u: "#58c8b0",
    Y: "#ffd83a", R: "#e8505c"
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
    const t = (f + 22) % 48;
    const tight = t < 6 ? 0 : t < 14 ? (t - 6) / 8 : t < 36 ? 1 : 0;
    const swell = t < 12 ? 0 : t < 24 ? (t - 12) / 12 : t < 36 ? 1 : t < 46 ? (46 - t) / 10 : 0;
    const pulse = tight === 1 && f % 8 < 4 ? 0.4 : 0;
    // そで
    grp(() => {
      cyl(3, 23, 1, 1, "p");
      seg(8, 36, 14, 36, 14, 14, (x, y) => y < 28 ? "u" : y < 42 ? "t" : "p");
    });
    // 丸太のような腕と手
    grp(() => {
      const top = x => 24 + Math.max(0, x - 34) * 0.2 + tight * 3 * Math.max(0, 1 - Math.abs(x - 23) / 6) - swell * Math.max(0, 1 - Math.abs(x - 39) / 8);
      const bot = x => 49 - Math.max(0, x - 30) * 0.2 - tight * 3 * Math.max(0, 1 - Math.abs(x - 23) / 6);
      shape(13, 22, 52, 50, (x, y) => {
        const a = top(x), b = bot(x);
        if (y < a || y > b) return null;
        const v = (y - a) / (b - a);
        return v < 0.14 ? "d" : v < 0.32 ? "e" : v < 0.55 ? "d" : v < 0.76 ? "c" : v < 0.9 ? "b" : "a";
      });
    });
    grp(() => {
      ell(55, 37, 8, 8, "abcdde");
      });
    for (let k = 0; k < 4; k++) grp(() => seg(56, 32.5 + k * 3.6, 62 - (k === 3 ? 2 : 0), 33 + k * 3.6, 1.7, 1.6, k < 2 ? "d" : "c"));
    grp(() => seg(49, 32, 57, 28, 2.6, 1.8, "d"));
    // 血管
    const w = 0.4 + swell * 0.8 + pulse * 0.5;
    const path = [[27, 40], [32, 36], [38, 35], [43, 38], [49, 37]];
    const branch = [[38, 35], [42, 31], [47, 31]];
    for (const line of [path, branch]) {
      for (let i = 1; i < line.length; i++) seg(line[i - 1][0], line[i - 1][1], line[i][0], line[i][1], w, w, swell > 0.4 ? "v" : "b");
      if (swell > 0.4) {
        for (let i = 1; i < line.length; i++) seg(line[i - 1][0], line[i - 1][1] - 1, line[i][0], line[i][1] - 1, 0.4, 0.4, "V");
      }
    }
        // 駆血帯
    const g2 = Math.round((1 - tight) * 3);
    const flyoff = t >= 36 && t < 46;
    const lift = t >= 36 ? (t < 40 ? t - 35 : t < 46 ? 4 : 48 - t) : 0;
    grp(() => {
      cyl(19 - g2 * 0.3, 23 + tight * 3 - g2 - lift * 0.3, 9, 28 - tight * 5 + g2 * 2, "pqrsr");
      for (let y = 29; y < 48; y += 5) rect(20, y - lift * 0.3, 8, 1, "q");
    });
    // 留め具と端
    const bx = 23, by = Math.round(23 + tight * 3 - g2 - lift * 1.5);
    grp(() => {
      const sw = Math.round(Math.sin(f * Math.PI / 6) * 2);
      seg(bx + 2, by - 1, bx + 9 + sw + lift, by - 9 + lift * 0.4, 2.4, 1.8, "r");
      seg(bx + 2, by - 2, bx + 9 + sw + lift, by - 10 + lift * 0.4, 0.5, 0.5, "s");
      seg(bx - 2, by - 1, bx - 7 - sw, by - 8 + lift * 0.6, 2.4, 1.8, "q");
    });
    grp(() => {
      if (flyoff) {
        rect(bx - 7 - lift, by - 3, 6, 6, "n");
        rect(bx + 3 + lift, by - 3, 6, 6, "o");
      } else {
        rect(bx - 5, by - 3, 11, 6, (x, y) => y < by - 1 ? "o" : y < by + 1 ? "n" : "m");
        rect(bx - 1, by - 2, 3, 3, "R");
      }
    });
    if (t >= 36 && t < 41) {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.3, r = 7 + (t - 36) * 1.6;
        sparkle(Math.round(bx + Math.cos(a) * r * 1.2), Math.round(by + Math.sin(a) * r * 0.8), 1, "Y", "W");
      }
    }
    if (swell > 0.8) {
      if (f % 12 < 8) sparkle(40, 16, 2, "R", "e");
      if (f % 12 > 3) sparkle(50, 21, 1, "R", "e");
    }
    // 腕の下の支え
    grp(() => {
      ell(35, 56, 20, 5.5, "mnnoW");
      rect(22, 58, 27, 1, "n");
    });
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
return tourniquet_band_16bit;
},
function(){
const branding_iron_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#3c2420", b: "#6a3c22", c: "#9a5c2c", d: "#c8873c", e: "#e8b060",
    f: "#f8d490", m: "#34344c", n: "#5c607c", o: "#9298b4", p: "#cfd4e8", R: "#c42818",
    O: "#ff7018", Y: "#ffc428", Z: "#fff2a0", W: "#ffffff", s: "#dcdae6", t: "#b4b0c4"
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
  function sparkle(x, y, r, c, core = c) {
    glint(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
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

  function scene(fr) {
    const t = (fr + 26) % 60;
    const coal = [15, 48], board = [47, 50];
    let hx, hy, heat;
    const ease = u => u * u * (3 - 2 * u);
    if (t < 16) { [hx, hy] = coal; heat = Math.min(1, t / 12); }
    else if (t < 26) {
      const u = ease((t - 16) / 10);
      hx = coal[0] + (board[0] - coal[0]) * u;
      hy = coal[1] + (44 - coal[1]) * u - 14 * Math.sin(u * Math.PI);
      heat = 1;
    } else if (t < 38) { hx = board[0]; hy = t < 28 ? 47 : board[1]; heat = 1 - (t - 26) / 30; }
    else if (t < 46) { hx = board[0]; hy = board[1] - (t - 37) * 2; heat = 0.55; }
    else {
      const u = ease((t - 46) / 14);
      hx = board[0] + (coal[0] - board[0]) * u;
      hy = 34 + (coal[1] - 34) * u - 6 * Math.sin(u * Math.PI);
      heat = 0.5 - 0.5 * u;
    }
    const mark = t >= 29 ? 1 : t < 14 ? 1 : 0;
    const star = (x, y, r, sy, col) => {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r;
        pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * sy]);
      }
      poly(pts, col);
    };
    // 板
    grp(() => {
      rect(31, 44, 33, 13, (x, y) => {
        const v = Math.sin(x * 0.35 + Math.sin(y * 0.9) * 1.6);
        return y === 44 ? "f" : v > 0.75 ? "d" : "e";
      });
      rect(31, 57, 33, 5, (x, y) => y < 59 ? "c" : "b");
    });
    if (mark) {
      star(47, 51, 8, 0.7, "b");
      star(47, 51, 5, 0.7, "a");
    }
    // 炭火の器
    grp(() => {
      poly([[3, 49], [28, 49], [25, 61], [6, 61]], (x, y) => x < 9 ? "o" : x < 19 ? "n" : "m");
      ell(15.5, 49, 12.5, 4, "m");
      for (const [x, y] of [[8, 49], [13, 47], [19, 47], [23, 49], [11, 51], [18, 51]]) {
        const k = (x + Math.floor(fr / 4)) % 3;
        ell(x, y, 3.4, 2.6, "a");
        rect(x - 1, y - 1, 2, 2, k === 0 ? "R" : k === 1 ? "O" : "Y");
      }
    });
    if (t < 16 || t >= 56) {
      for (let k = 0; k < 5; k++) {
        const p = ((fr + k * 6) % 15) / 15;
        const x = 7 + k * 4.5 + Math.sin(p * 5 + k) * 2;
        grp(() => ell(x, 46 - p * 7, 2 * (1 - p) + 0.6, 4 * (1 - p) + 0.8, p < 0.4 ? "Y" : "O"), "R");
      }
    }
    // 焼きごて
    const col = heat > 0.75 ? ["O", "Y", "Z"] : heat > 0.4 ? ["R", "O", "Y"] : heat > 0.15 ? ["a", "R", "O"] : ["m", "n", "o"];
    const ex = hx + 13, ey = hy - 38;
    grp(() => {
      seg(hx, hy - 3, ex - 3, ey + 9, 1.5, 1.5, "n");
      seg(hx - 1, hy - 4, ex - 4, ey + 9, 0.4, 0.4, "p");
    });
    grp(() => {
      seg(ex - 3.5, ey + 10, ex, ey + 1, 3.2, 3.2, (x, y, px, py, u) => u > 0.9 || u < 0.08 ? "o" : x - hx < 11 - u * 2 ? "d" : "c");
      seg(ex - 4.5, ey + 9, ex - 1.5, ey + 1, 0.5, 0.5, "e");
    });
    grp(() => {
      star(hx, hy, 9, 0.85, col[0]);
      star(hx, hy, 6.4, 0.85, col[1]);
      star(hx, hy, 3.2, 0.85, col[2]);
    });
    // 煙
    if (t >= 28 && t < 56) {
      for (let k = 0; k < 8; k++) {
        const p = (t - 28 - k * 2.2) / 15;
        if (p < 0 || p > 1) continue;
        const side = k % 2 ? 1 : -1;
        puff(47 + side * (8 + p * 5) + Math.sin(p * 6 + k) * 2, 50 - p * 30, 1.5 + Math.sin(p * Math.PI) * 3, p < 0.5 ? "W" : "s", "t");
      }
    }
    if (t >= 27 && t < 31) {
      for (const d of [-1, 1]) sparkle(47 + d * (11 + t - 27), 53 - (t - 27), 1, "O", "Z");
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
return branding_iron_16bit;
},
function(){
const lever_balance_16bit = (() => {
  const S = 68, P = 3, W = S + P * 2, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#6a3c22", b: "#9a5c2c", c: "#c8873c", d: "#e8b060", e: "#fbd890",
    m: "#3c3c58", n: "#686c8c", o: "#a4aac4", p: "#dce0f0", W: "#ffffff", q: "#8a5412",
    r: "#cf8d1e", s: "#ffc83a", t: "#fff09a", G: "#34c85a", H: "#b0ffb8", R: "#e2464c",
    S: "#ff8a7a", B: "#2f62b8", C: "#4c90e4"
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

  function scene(fr) {
    const t = (fr + 6) % 60;
    const ease = u => u * u * (3 - 2 * u);
    const d = t < 14 ? 12 : t < 30 ? 12 + 12 * ease((t - 14) / 16) : t < 48 ? 24 : 24 - 12 * ease((t - 48) / 12);
    let ang = -(24 - d) / 12 * 0.2;
    if (t >= 30 && t < 40) ang += 0.05 * Math.sin((t - 30) * 1.4) * (40 - t) / 10;
    const level = t >= 36 && t < 48;
    const px = 34, py = 21;
    const at = u => [px + u * Math.cos(ang), py + u * Math.sin(ang)];
    // 台
    grp(() => {
      rect(17, 56, 35, 6, (x, y) => y < 58 ? "d" : y < 60 ? "c" : "b");
      poly([[29, 56], [33, 24], [36, 24], [40, 56]], x => x < 33 ? "d" : x < 36 ? "c" : "b");
    });
    // おもり
    const weight = (u, count, cols) => {
      const [x0, y0] = at(u);
      const x = Math.round(x0), y = Math.round(y0);
      const sw = t >= 30 && t < 42 && u > 0 ? Math.round(Math.sin(t - 30) * 1.2) : 0;
      grp(() => {
        seg(x, y + 2, x + sw, y + 14, 0.4, 0.4, "p");
      });
      for (let i = 0; i < count; i++) {
        grp(() => {
          const top = y + 13 + i * 8;
          cyl(x - 6 + sw, top + 1, 13, 7, cols);
          ell(x + sw, top + 1, 6, 1.8, cols[cols.length - 1]);
          dot(x + sw, top + 1, "K");
        });
      }
    };
    weight(-12, 2, "BBCp");
    weight(d, 1, "RRSp");
    // 横棒
    grp(() => {
      const [x0, y0] = at(-29), [x1, y1] = at(29);
      seg(x0, y0, x1, y1, 3, 3, (x, y) => {
        const v = (y - py) - (x - px) * Math.tan(ang);
        return v < -1 ? "e" : v < 1.2 ? "d" : "c";
      });
      for (let u = -24; u <= 24; u += 6) {
        const [x, y] = at(u);
        seg(x, y - 1, x, y + (u % 12 ? 0 : 1.5), 0.4, 0.4, "a");
      }
    });
    grp(() => {
      ell(px, py, 4.5, 4.5, "mnopW");
      dot(px, py, "m");
    });
    // 指針
    grp(() => {
      seg(px + Math.sin(ang) * 5, py - Math.cos(ang) * 5, px + Math.sin(ang * 1.8) * 14, py - Math.cos(ang * 1.8) * 14, 1.4, 0.5, level ? "G" : "R");
    });
    grp(() => {
      poly([[31, 3], [37, 3], [34, 6]], level ? "G" : "s");
    });
    if (level) {
      if (t % 6 < 4) sparkle(22, 9, 2, "G", "H");
      if (t % 6 > 1) sparkle(47, 8, 2, "G", "H");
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
return lever_balance_16bit;
},
function(){
const gakti_coat_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#12205c", b: "#1c3692", c: "#2a52c4", d: "#4a7ae6", e: "#80a8fa",
    r: "#a81c2c", R: "#e63a3a", y: "#d89a14", Y: "#ffd83c", g: "#1e8c4c", m: "#62688a",
    n: "#a4aac6", o: "#dfe4f4", W: "#ffffff", f: "#ffd9b4", w: "#8a5a32", v: "#b98248",
    h: "#6a3e22"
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
    const ph = f * Math.PI * 2 / 48;
    const sw = Math.round(1.4 * Math.sin(ph * 2));
    // 衣桁
    grp(() => {
      rect(32, 54, 4, 6, "w");
      rect(22, 60, 24, 3, (x, y) => y < 61 ? "v" : "h");
    });
    // そで
    for (const s of [-1, 1]) {
      grp(() => {
        seg(34 + s * 10, 27, 34 + s * 22, 45, 5.5, 4, (x, y, px) => px < 34 ? (y < 34 ? "d" : "c") : (y < 34 ? "c" : "b"));
        seg(34 + s * 19.5, 41.5, 34 + s * 20.5, 43, 4.8, 4.8, "R");
        seg(34 + s * 21, 44, 34 + s * 21.5, 45, 4.4, 4.4, "Y");
        ell(34 + s * 23.5, 48.5, 2.8, 2.8, "ffff");
      });
    }
    // 上衣
    const hem = x => Math.round(Math.sin(x * 0.4 + ph) * 0.9);
    grp(() => {
      poly([[24, 22], [44, 22], [46, 38], [54, 56], [14, 56], [22, 38]], (x, y) => {
        const k = (x - 34) / (12 + Math.max(0, y - 38) * 0.45);
        const fold = y > 40 ? Math.sin(k * 9 + Math.sin(ph) * 0.6) : 0;
        if (k < -0.6) return fold > 0.4 ? "e" : "d";
        if (k > 0.6) return fold > 0.4 ? "b" : "a";
        return fold > 0.5 ? "d" : fold < -0.6 ? "b" : "c";
      });
      shape(14, 45, 54, 56, (x, y) => {
        const k = 12 + Math.max(0, y - 38) * 0.45;
        if (Math.abs(x - 34) > k + 0.5) return null;
        const v = y - 47 - hem(x);
        if (v >= 0 && v < 2) return "R";
        if (v >= 2 && v < 4) return "Y";
        if (v >= 5 && v < 8) return (Math.round(x) + Math.round(v)) % 4 < 2 ? "R" : "r";
        if (v >= 8) return "Y";
        return null;
      });
    });
    // 帯
    grp(() => {
      rect(22, 39, 25, 5, (x, y) => y === 39 || y === 43 ? "Y" : (x + y) % 5 < 2 ? "g" : "R");
    });
    // 襟と胸当て
    grp(() => {
      poly([[26, 21], [34, 34], [42, 21], [39, 20], [34, 27], [29, 20]], "R");
      poly([[29, 21], [34, 28], [39, 21]], "Y");
      poly([[31, 21], [34, 25], [37, 21]], "f");
      seg(34, 34, 34, 38, 0.6, 0.6, "R");
    });
    // 首
    grp(() => cyl(31, 17, 7, 5, "hwvv"));
    // 銀の丸飾り
    const lit = Math.floor(f / 6) % 8;
    const discs = [[24, 27, 0], [28, 33, 1], [34, 36, 2], [40, 33, 3], [44, 27, 4]];
    discs.forEach(([x, y, i]) => {
      const s = i % 2 ? sw : -sw;
      grp(() => {
        ell(x, y, 2.2, 2.2, "mnoW");
        dot(x, y, "m");
        ell(x + s, y + 3.5, 1, 1.3, "o");
      });
      if (lit === i) sparkle(x - 1, y - 1, 3, "o", "W");
    });
    // 帽子
    grp(() => {
      poly([[26, 13], [28, 8], [40, 8], [42, 13]], x => x < 32 ? "d" : x < 38 ? "c" : "b");
      for (const [s, col] of [[-1, "c"], [1, "b"]]) {
        poly([[34 + s * 6, 9], [34 + s * 14, 4 + sw * s], [34 + s * 10, 11]], col);
        ell(34 + s * 14, 4.5 + sw * s, 2, 2, "R");
      }
      poly([[30, 8], [34, 4], [38, 8]], "c");
      rect(25, 13, 19, 5, (x, y) => y === 13 ? "Y" : y < 16 ? "R" : y === 16 ? "Y" : "r");
    });
    // 房
    grp(() => {
      ell(34, 4.5, 2.5, 2.2, "rRRY");
      for (let k = -1; k <= 1; k++) seg(43 + k, 15, 46 + k * 2 + sw, 23, 0.7, 0.7, k ? "R" : "Y");
      ell(43, 15, 1.8, 1.8, "Y");
    });
    if (lit > 4) sparkle(lit === 5 ? 12 : lit === 6 ? 56 : 52, lit === 5 ? 20 : lit === 6 ? 16 : 61, 2, "Y", "W");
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
return gakti_coat_16bit;
},
function(){
const taste_buds_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#8c2450", b: "#c23e68", c: "#ea6488", d: "#ff8ea6", e: "#ffb8c4",
    f: "#ffe0e2", l: "#6c3a8c", m: "#9c62b8", n: "#c894dc", o: "#f0c8f4", y: "#d89a14",
    Y: "#ffd830", Z: "#fff6a0", W: "#ffffff", g: "#4a9c2c", G: "#92d838", H: "#dcfc8c"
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
    const ph = f * Math.PI * 2 / 48;
    const u = (f % 24) / 24;
    const sour = f >= 24;
    const touch = u >= 0.5 && u < 0.85;
    // 舌の表面
    grp(() => {
      shape(3, 30, 65, 63, (x, y) => {
        const top = 40 + 3 * Math.abs(Math.sin((x - 3) * 0.22)) - 2;
        const nx = (x - 34) / 31, ny = (y - 40) / 23;
        if (y < top || Math.pow(Math.abs(nx), 3) + Math.pow(Math.abs(ny), 3) > 1) return null;
        if (y < top + 2) return "e";
        const bump = Math.sin(x * 0.7) * Math.sin(y * 0.7 + x * 0.2);
        if (bump > 0.7) return "e";
        const v = y - 40 + Math.abs(x - 34) * 0.2;
        return v < 8 ? "d" : v < 15 ? "c" : v < 21 ? "b" : "a";
      });
      for (const [x, r] of [[9, 5], [59, 5]]) ell(x, 40, r, r, "bcdef");
    });
    // 味蕾の拡大図
    grp(() => {
      ell(34, 43, 17, 15, "f");
    });
    grp(() => {
      ell(34, 43, 15, 13, "b");
      poly([[30, 29], [38, 29], [45, 34], [23, 34]], "b");
    });
    const cells = [[-10, 7, "l"], [-6, 10, "m"], [-2, 12, "n"], [2, 12, "m"], [6, 10, "n"], [10, 7, "l"]];
    cells.forEach(([dx, w, c], i) => {
      grp(() => {
        const hot = touch && (i + Math.floor(f / 2)) % 2 === 0;
        const col = hot ? "o" : c === "l" ? "m" : c === "m" ? "n" : "m";
        seg(34 + dx * 0.25, 32, 34 + dx, 43, 0.8, 2.2, col);
        seg(34 + dx, 43, 34 + dx * 0.35, 54, 2.2, 0.8, col);
        ell(34 + dx * 0.9, 45, 1.3, 2.2, "l");
      });
    });
    // 毛先
    for (let i = 0; i < 5; i++) {
      const x = 28 + i * 3;
      const s = Math.sin(ph * (touch ? 8 : 2) + i * 1.3) * (touch ? 2.4 : 1.3);
      grp(() => {
        seg(x, 31, x + (i - 2) * 0.7 + s, 23 - (i === 2 ? 2 : i % 2), 0.9, 0.7, touch ? "Y" : "e");
        dot(Math.round(x + (i - 2) * 0.7 + s), 22 - (i === 2 ? 2 : i % 2), touch ? "Z" : "f");
      });
    }
    // 甘い星と酸っぱい雫
    const k = Math.min(1, u / 0.5);
    const fade = u < 0.82;
    if (fade) {
      const shrink = u < 0.5 ? 1 : 1 - (u - 0.5) * 1.6;
      if (!sour) {
        const x = 10 + 18 * k, y = 9 + 9 * k - 4 * Math.sin(k * Math.PI);
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5 + k * 1.2 - 1.2, r = (i % 2 ? 4 : 8.5) * shrink;
          pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
        }
        grp(() => {
          poly(pts, "Y");
          ell(x - 1, y - 1, 2.5 * shrink, 2.5 * shrink, "Z");
        });
      } else {
        const x = 58 - 18 * k, y = 10 + 9 * k - 4 * Math.sin(k * Math.PI);
        grp(() => {
          poly([[x, y - 9 * shrink], [x + 5.5 * shrink, y], [x - 5.5 * shrink, y]], "G");
          ell(x, y + 1, 5.6 * shrink, 5.6 * shrink, "gGGH");
          dot(Math.round(x - 2), Math.round(y - 1), "W");
        });
      }
    }
    // 待っている方の味
    if (!sour) sparkle(56, 13 + Math.round(Math.sin(ph * 4)), 3, "G", "H");
    else sparkle(12, 13 + Math.round(Math.sin(ph * 4)), 3, "y", "Z");
    if (touch) {
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + i * Math.PI / 6, r = 11 + (u - 0.5) * 22;
        sparkle(Math.round(34 + Math.cos(a) * r * 1.3), Math.round(25 + Math.sin(a) * r), 1, sour ? "G" : "Y", "W");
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
return taste_buds_16bit;
},
function(){
const ur_game_16bit = (() => {
  const S = 68, P = 1, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#4a2418", b: "#7c3e24", c: "#a85e30", d: "#cc8844", e: "#ecb870",
    s: "#d8c8a8", t: "#f4e8cc", W: "#ffffff", u: "#122a7c", v: "#2450bc", w: "#4c86e8",
    R: "#c03430", y: "#ffd03a", m: "#2e2a44", n: "#57527a", o: "#8c88b0"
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
  function sparkle(x, y, r, c, core = c) {
    glint(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    // 盤の形（中央がくびれた二十の升）
    const cells = [];
    for (let c = 0; c < 8; c++) {
      for (let r = 0; r < 3; r++) {
        if (r !== 1 && (c === 4 || c === 5)) continue;
        cells.push([c, r]);
      }
    }
    const cx = c => 6 + c * 7, cy = r => 11 + r * 8;
    grp(() => {
      for (const [c, r] of cells) {
        rect(cx(c) - 1, cy(r) - 1, 9, 10, "c");
        rect(cx(c) - 1, cy(r) + 9, 9, 4, "b");
        rect(cx(c) - 1, cy(r) + 12, 9, 1, "a");
      }
    });
    for (const [c, r] of cells) {
      const x = cx(c), y = cy(r);
      const rose = (r !== 1 && (c === 0 || c === 6)) || (r === 1 && c === 3);
      rect(x, y, 7, 8, rose ? "v" : "t");
      rect(x, y + 7, 7, 1, rose ? "u" : "s");
      const mx = x + 3, my = y + 3;
      if (rose) {
        for (const [i, j] of [[0, -2], [0, 2], [-2, 0], [2, 0]]) ell(mx + i, my + j, 1.2, 1.2, "t");
        for (const i of [-2, 2]) for (const j of [-2, 2]) dot(mx + i, my + j, "w");
        dot(mx, my, "R");
      } else if ((c + r) % 2) {
        for (const i of [-1, 1]) for (const j of [-1, 1]) {
          rect(mx + i * 2 - 1, my + j * 2, 2, 2, "v");
        }
        dot(mx, my, "R");
      } else {
        ell(mx, my + 0.5, 2.6, 2.6, "u");
        ell(mx, my + 0.5, 1.4, 1.4, "t");
        dot(mx, my, "R");
      }
    }
    // 丸い駒がすっと進む
    const t = f % 48;
    const step = Math.min(4, Math.floor(t / 9));
    const u = step < 4 ? Math.min(1, (t % 9) / 6) : 0;
    const e = u * u * (3 - 2 * u);
    const col = Math.min(7, 1 + step + e);
    const piece = (x, y, ramp, pip) => {
      grp(() => {
        ell(x, y + 1.5, 3.8, 3, ramp[0]);
        ell(x, y, 3.8, 3, ramp);
        dot(Math.round(x), Math.round(y), pip);
      });
    };
    piece(cx(1) + 3, cy(0) + 3, "mmno", "W");
    piece(cx(6) + 3, cy(1) + 3, "sttW", "m");
    const back = t >= 42 ? (t - 42) / 6 : 0;
    const px = back ? cx(5) + 3 + (cx(1) - cx(5)) * back : cx(0) + 3 + col * 7;
    piece(px, cy(back ? 2 : 1) + 3 - Math.sin(u * Math.PI) * 3 - (back ? Math.sin(back * Math.PI) * 5 + (1 - back) * 8 : 0), "mmno", "W");
    // 四面体のさいころ
    for (let i = 0; i < 3; i++) {
      const roll = f % 24 < 14;
      const k = (f + i * 5) % 24;
      const x = 14 + i * 19 + (roll ? Math.round(Math.sin((f % 24) / 14 * Math.PI) * (i - 1) * 2) : 0);
      const hop = roll ? Math.round(Math.abs(Math.sin((f % 24) / 14 * Math.PI * 2)) * (5 - i)) : 0;
      const y = 55 - hop;
      const a = roll ? (f % 24) / 14 * Math.PI * 4 / 3 * (i % 2 ? -1 : 1) : 0;
      const pts = [0, 1, 2].map(j => {
        const th = a - Math.PI / 2 + j * Math.PI * 2 / 3;
        return [x + Math.cos(th) * 8.5, y + Math.sin(th) * 8.5];
      });
      grp(() => {
        const mid = [x, y];
        poly([pts[0], pts[1], mid], "c");
        poly([pts[1], pts[2], mid], "b");
        poly([pts[2], pts[0], mid], "d");
        for (const p of pts) seg(x, y, p[0], p[1], 0.35, 0.35, "e");
        const tip = pts[(i + (roll ? k % 3 : 0)) % 3];
        ell(x + (tip[0] - x) * 0.66, y + (tip[1] - y) * 0.66, 1.7, 1.7, "W");
      });
    }
    if (t % 9 >= 6 && step < 4) sparkle(cx(1 + step + 1) + 3, cy(1) - 1, 2, "y", "W");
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
return ur_game_16bit;
},
function(){
const theater_seats_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#4c0c20", b: "#801428", c: "#b42034", d: "#dc3a48", e: "#f86c70",
    m: "#6a3e10", n: "#b07818", o: "#e8b430", p: "#ffe478", W: "#ffffff", s: "#2a2438",
    t: "#4c4460", u: "#726a8a"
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
    const down = i => {
      const t = (f - i * 10 + 48 + 8) % 48;
      if (t < 6) return t / 6;
      if (t < 8) return t === 6 ? 0.85 : 1;
      if (t < 20) return 1;
      if (t < 25) return 1 - (t - 20) / 5;
      return 0;
    };
    // 床の土台
    grp(() => rect(4, 57, 61, 5, (x, y) => y < 59 ? "u" : "t"));
    for (let i = 0; i < 3; i++) {
      const x = 8 + i * 19, mid = x + 7;
      const d = down(i);
      // 背もたれ
      grp(() => {
        rect(x, 17, 15, 30, (px, py) => px < x + 3 ? "d" : px > x + 11 ? "b" : "c");
        ell(mid, 17, 7.5, 9, "bccde");
        rect(x, 17, 15, 3, px => px < x + 3 ? "d" : px > x + 11 ? "b" : "c");
        for (const bx of [x + 4, x + 10]) {
          for (const by of [18, 27]) {
            dot(bx, by, "a");
            dot(bx - 1, by - 1, "e");
          }
        }
        seg(x + 2, 13, x + 2, 32, 0.4, 0.4, "e");
      });
      grp(() => {
        rect(mid - 2, 46, 5, 12, px => px < mid ? "u" : "t");
        rect(mid - 4, 56, 9, 3, "s");
      });
      // 跳ね上げ座面
      const top = Math.round(29 + d * 9);
      const bottom = Math.round(46 + d * 4);
      const flare = d * 3;
      if (d > 0.5) rect(x + 1, top - 3, 13, 3, "a");
      grp(() => {
        poly([[x + 1, top], [x + 13, top], [x + 14 + flare, bottom], [x - flare, bottom]], (px, py) => {
          if (py < top + 2) return "e";
          if (d > 0.5) return px < mid - 3 ? "e" : px > mid + 3 ? "d" : "e";
          return px < mid - 3 ? "d" : px > mid + 3 ? "b" : "c";
        });
        rect(x - Math.round(flare), bottom, 15 + Math.round(flare) * 2, 5, (px, py) => py < bottom + 1 ? "d" : py < bottom + 3 ? "b" : "a");
      });
    }
    // 真鍮の肘掛け
    for (let k = 0; k < 4; k++) {
      const x = 6 + k * 19;
      grp(() => {
        cyl(x - 1, 37, 4, 22, "mnop");
        rect(x - 3, 58, 8, 3, "n");
      });
      grp(() => {
        cyl(x - 2, 34, 6, 5, "noop");
        rect(x - 2, 34, 6, 2, "p");
        ell(x + 0.5, 34, 3, 2, "noppW");
      });
      if (Math.floor(f / 6) % 8 === k) sparkle(x, 33, 3, "p", "W");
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
return theater_seats_16bit;
},
function(){
const yuanyang_tea_16bit = (() => {
  const S = 68, P = 2, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#0e4a34", b: "#177050", c: "#28986a", d: "#58c490", l: "#c8bca8",
    m: "#e8e0d0", n: "#fbf7ee", W: "#ffffff", q: "#3a1c10", r: "#6a3418", s: "#a8481c",
    t: "#d87830", u: "#c49468", v: "#ecd0a4", x: "#60687e", y: "#9aa4bc", z: "#d8e0f0"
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
    // 受け皿
    grp(() => {
      ell(32, 57, 28, 7.5, "lmmnW");
      ell(32, 56, 20, 4.5, "l");
    });
    // 持ち手
    grp(() => {
      shape(46, 36, 62, 54, (x, y) => {
        const r = Math.hypot((x - 50) / 11, (y - 45) / 9);
        return r <= 1 && r > 0.55 ? (y < 44 ? "n" : "l") : null;
      });
    });
    // 厚手のカップ
    grp(() => {
      shape(13, 36, 51, 59, (x, y) => {
        const v = Math.max(0, y - 36) / 22;
        const half = 19 - 6 * v * v;
        const k = (x - 32) / half;
        if (Math.abs(k) > 1 || y > 55 + 3 * Math.sqrt(1 - k * k)) return null;
        if (y > 46 + 3 * Math.sqrt(1 - k * k) && y < 50 + 3 * Math.sqrt(1 - k * k)) return k < -0.4 ? "d" : k < 0.5 ? "c" : "a";
        return k < -0.7 ? "n" : k < -0.45 ? "W" : k < 0.25 ? "n" : k < 0.7 ? "m" : "l";
      });
    });
    // 緑の縁と渦巻く液面
    grp(() => {
      ell(32, 36, 20.5, 8, "bccdd");
      ell(32, 36, 17, 5.8, "a");
      shape(15, 30, 49, 42, (x, y) => {
        const nx = (x - 32) / 16, ny = (y - 36.5) / 5;
        const r = Math.hypot(nx, ny);
        if (r > 1) return null;
        const a = Math.atan2(ny, nx);
        const w = Math.sin(a * 2 + r * 8 - ph * 3);
        return w > 0.65 ? "v" : w > 0.2 ? "u" : w > -0.4 ? "s" : "r";
      });
    });
    // 二つの注ぎ口
    for (const s of [-1, 1]) {
      grp(() => {
        seg(32 + s * 27, 6, 32 + s * 17, 11, 5.5, 3, (x, y) => y < 8 ? "z" : y < 11 ? "y" : "x");
        seg(32 + s * 17, 11, 32 + s * 13, 14, 2, 1.5, "y");
      });
    }
    // 注がれる流れ
    const stream = (x0, y0, x1, y1, cols, w, k) => {
      grp(() => {
        let px = x0, py = y0;
        for (let i = 1; i <= 16; i++) {
          const u = i / 16;
          const x = x0 + (x1 - x0) * u + Math.sin(u * 9 - ph * 6 + k) * 0.6, y = y0 + (y1 - y0) * u * u;
          seg(px, py, x, y, w, w, () => Math.floor((u * 30 - f + 48) / 3) % 3 ? cols[0] : cols[1]);
          px = x;
          py = y;
        }
      });
    };
    stream(19, 14, 27, 35, "rs", 1.6, 0);
    stream(45, 14, 37, 35, "st", 1.6, 2);
    stream(32, 6, 32, 33, "nv", 1, 4);
    grp(() => {
      ell(32, 4.5, 4, 2.5, "xyz");
    });
    // はねと湯気
    for (const [x, k] of [[27, 0], [37, 8]]) {
      const p = ((f + k) % 12) / 12;
      glint(x - 3 - p * 3, 34 - Math.sin(p * Math.PI) * 4, "v");
      glint(x + 3 + p * 3, 34 - Math.sin(p * Math.PI) * 4, "t");
    }
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 48;
      const side = k % 2 ? 1 : -1;
      puff(32 + side * (16 + Math.sin(p * 7) * 2 + p * 3), 30 - p * 13, 1 + Math.sin(p * Math.PI) * 2.2, "m", "y");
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
return yuanyang_tea_16bit;
},
function(){
const geoboard_16bit = (() => {
  const S = 68, P = 3, W = S + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", a: "#6a4420", b: "#a06c30", c: "#cc9648", d: "#ecc070", e: "#ffdc98",
    m: "#6a6e90", n: "#a8aecc", o: "#e8ecfa", W: "#ffffff", r: "#c81e3c", R: "#ff5a62",
    u: "#1c58c0", U: "#50a4f8", g: "#1c8c44", G: "#58d870", y: "#ffd834"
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
  function sparkle(x, y, r, c, core = c) {
    glint(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    // 板
    grp(() => {
      rect(5, 5, 58, 52, (x, y) => x < 7 || y < 7 ? "e" : Math.sin(y * 0.8 + Math.sin(x * 0.15) * 2) > 0.8 ? "c" : "d");
      rect(5, 57, 58, 6, (x, y) => y < 60 ? "b" : "a");
    });
    const at = i => 10 + i * 12;
    const py = j => 9 + j * 11;
    const band = (pts, dark, light, r) => {
      grp(() => {
        for (let i = 0; i < pts.length; i++) {
          const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
          seg(x0, y0, x1, y1, r, r, dark);
          seg(x0, y0 - 0.6, x1, y1 - 0.6, 0.5, 0.5, light);
        }
      });
    };
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 5; i++) {
        grp(() => {
          rect(at(i) - 1, py(j), 3, 3, "m");
          ell(at(i), py(j), 1.8, 1.8, "noW");
        }, "b");
      }
    }
    // 四隅の小さな輪ゴム
    band([[at(0), py(0)], [at(1), py(0)], [at(0), py(1)]], "u", "U", 1);
    band([[at(3), py(4)], [at(4), py(3)], [at(4), py(4)]], "g", "G", 1);
    // 三角から星へ
    const t = (f + 24) % 48;
    let m;
    if (t < 8) m = 0;
    else if (t < 20) {
      const u = (t - 8) / 12;
      m = 1 - Math.pow(1 - u, 2) * Math.cos(u * Math.PI * 2.5);
    } else if (t < 40) m = 1 + 0.13 * Math.sin((t - 20) * 1.4) * Math.exp(-(t - 20) / 6);
    else m = 1 - (t - 40) / 8;
    const cx = 34, cy = 32;
    const tri = [[34, 10], [57, 50], [11, 50]];
    const star = [], from = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 26;
      star.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      // 同じ角度の三角形の辺上の点
      const dx = Math.cos(a), dy = Math.sin(a);
      let best = 99;
      for (let k = 0; k < 3; k++) {
        const [x0, y0] = tri[k], [x1, y1] = tri[(k + 1) % 3];
        const den = dx * (y1 - y0) - dy * (x1 - x0);
        if (!den) continue;
        const s = ((x0 - cx) * (y1 - y0) - (y0 - cy) * (x1 - x0)) / den;
        const q = ((x0 - cx) * dy - (y0 - cy) * dx) / den;
        if (s > 0 && q >= -0.001 && q <= 1.001 && s < best) best = s;
      }
      from.push([cx + dx * best, cy + dy * best]);
    }
    const pts = star.map((p, i) => [from[i][0] + (p[0] - from[i][0]) * m, from[i][1] + (p[1] - from[i][1]) * m]);
    band(pts, "r", "R", 1.7);
    for (let i = 0; i < 10; i += 2) {
      grp(() => ell(pts[i][0], pts[i][1], 2.3, 2.3, "mnoW"));
    }
    if (t >= 18 && t < 30) {
      sparkle(9, 33, 2 + (t % 4 < 2 ? 1 : 0), "y", "W");
      sparkle(59, 22, 2 + (t % 4 < 2 ? 0 : 1), "y", "W");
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
return geoboard_16bit;
}
]);
