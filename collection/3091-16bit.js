window.pixelBatch("3091-16bit",[
function(){
const stone_grain_mill_16bit = (() => {
  // 石臼
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#3a3d46", b: "#575b66", c: "#767b87", d: "#9aa0ac", e: "#bcc2cc", f: "#dde1e8", W: "#ffffff",
    q: "#2a2d34", s: "#8a8f9a",
    g: "#2e7a2c", h: "#58b040", i: "#90dc60", j: "#cff59c",
    m: "#5a3a18", n: "#8a5a26", o: "#bc8440", p: "#e0aa5c"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const phi = 1.45 * Math.sin(ph);
    const sp = (lx, ly) => (((lx * 13 + ly * 7) % 11) === 0 ? 1 : (((lx * 5 + ly * 17) % 13) === 0 ? -1 : 0));
    // 下の臼：側面
    shape(6, 33, 62, 62, (lx, ly) => {
      const nx = (lx - 34) / 27;
      if (Math.abs(nx) > 1) return null;
      const ey = 11 * Math.sqrt(1 - nx * nx);
      if (ly < 45 - ey || ly > 55 + ey) return null;
      let k = nx < -0.6 ? 4 : nx < -0.2 ? 3 : nx < 0.3 ? 2 : nx < 0.7 ? 1 : 0;
      if (ly > 53 + ey - 2) k = Math.max(0, k - 1);
      k += sp(lx, ly);
      return "abcdef"[Math.max(0, Math.min(5, k))];
    });
    // 下の臼：上面
    shape(7, 33, 61, 56, (lx, ly) => {
      const nx = (lx - 34) / 27, ny = (ly - 45) / 11;
      if (nx * nx + ny * ny >= 1) return null;
      const lit = -0.5 * nx - 0.5 * ny + 0.55;
      let k = lit > 0.7 ? 5 : lit > 0.5 ? 4 : lit > 0.3 ? 3 : 2;
      k += sp(lx, ly);
      return "abcdef"[Math.max(0, Math.min(5, k))];
    });
    // 上の臼：側面
    shape(10, 26, 58, 52, (lx, ly) => {
      const nx = (lx - 34) / 23.5;
      if (Math.abs(nx) > 1) return null;
      const ey = 9.5 * Math.sqrt(1 - nx * nx);
      if (ly < 34 - ey || ly > 43 + ey) return null;
      let k = nx < -0.6 ? 5 : nx < -0.2 ? 4 : nx < 0.3 ? 3 : nx < 0.7 ? 2 : 1;
      if (ly > 41 + ey - 1.5) k = Math.max(0, k - 1);
      k += sp(lx, ly);
      return "abcdef"[Math.max(0, Math.min(5, k))];
    });
    // 上の臼：上面（放射状の溝）
    shape(11, 24, 57, 44, (lx, ly) => {
      const nx = (lx - 34) / 23, ny = (ly - 34) / 9.5, d2 = nx * nx + ny * ny;
      if (d2 >= 1) return null;
      const d = Math.sqrt(d2);
      if (d > 0.93) return "f";
      const ang = Math.atan2(ny * 1.0, nx) + phi;
      const seg8 = ang / (Math.PI / 4);
      const fr = seg8 - Math.floor(seg8);
      const lit = -0.5 * nx - 0.5 * ny + 0.55;
      let k = lit > 0.7 ? 5 : lit > 0.5 ? 4 : lit > 0.3 ? 3 : 2;
      if (d > 0.22 && d < 0.88 && fr < 0.16) k = Math.max(0, k - 3);
      else if (d > 0.22 && d < 0.88 && fr > 0.14 && fr < 0.24) k = Math.min(5, k + 1);
      if (d < 0.2) return "q";
      if (d < 0.26) return "s";
      k += sp(lx, ly);
      return "abcdef"[Math.max(0, Math.min(5, k))];
    });
    // 隙間のお茶粉
    const gl = 0.5 + 0.5 * Math.sin(ph * 2);
    rect(10, 44, 48, 18, (lx, ly) => {
      const nx = (lx - 34) / 23.5;
      if (Math.abs(nx) > 1) return null;
      const gy = 43 + 9.5 * Math.sqrt(1 - nx * nx);
      if (ly < gy + 0.4 || ly > gy + 2.6) return null;
      const on = ((Math.floor(lx / 3) + f) % 5) < 2;
      return on ? (gl > 0.5 ? "j" : "i") : "h";
    });
    // お茶の粉（中央の穴の縁）
    ell(34, 34, 2.4, 1.1, "gh");
    // 回し棒
    const hx = 34 + 18 * Math.cos(phi - Math.PI / 2 + Math.PI / 2 * 0 + 1.2), hy = 34 + 7.2 * Math.sin(phi + 1.2);
    const bx = Math.round(hx), by = Math.round(hy);
    ell(bx, by + 0.5, 2.6, 1.3, "q");
    seg(bx, by, bx, by - 17, 1.9, 1.6, (lx) => (lx < bx - 0.4 ? "o" : lx < bx + 0.6 ? "n" : "m"));
    ell(bx, by - 17.5, 2.4, 1.5, "mnop");
    dot(bx - 1, by - 18, "p");
    // 御影石のつや
    const sx = 12 + Math.round(((f * 2) % 56));
    if (sx < 56) glint(sx, 31 + Math.round(2 * Math.sin(sx * 0.1)), "W");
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
return stone_grain_mill_16bit;
},
function(){
const konpeito_candy_16bit = (() => {
  // 金平糖
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#b0405f", b: "#dc6a8b", c: "#ff98b2", d: "#ffc6d6", e: "#fff0f4",
    f: "#336fa6", g: "#5f9fd4", h: "#92c8f0", i: "#c4e4fa", j: "#eef9ff",
    l: "#b8801a", m: "#e8b032", n: "#ffd45a", o: "#ffe896", p: "#fff7cc",
    q: "#3f8c48", r: "#6cbc66", s: "#9cdc86", t: "#c8f0b4", u: "#eefae2"
  };
  const N = 48;
  const PINK = "abcde", BLUE = "fghij", YEL = "lmnop", GRN = "qrstu";
  const CANDY = [
    [34, 16, 8, PINK, 0.2], [23, 27, 8, BLUE, 1], [45, 27, 8, YEL, 0.5],
    [14, 39, 8, YEL, 0.8], [34, 38, 8.5, GRN, 0.1], [53, 39, 7.5, PINK, 0.6],
    [25, 50, 8.5, PINK, 0.3], [43, 50, 8.5, BLUE, 0.9]
  ];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    CANDY.forEach((c, i) => {
      const dy = Math.round(1.4 * Math.sin(ph + i * 0.8));
      xf(0, 0, 0, 0, dy);
      const cx = c[0], cy = c[1], r = c[2], ramp = c[3];
      const nb = 9;
      for (let k = 0; k < nb; k++) {
        const a = k * Math.PI * 2 / nb + c[4];
        ell(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8, r * 0.36, r * 0.36, ramp);
      }
      ell(cx, cy, r * 0.86, r * 0.86, ramp);
      // 角の影
      for (let k = 0; k < nb; k++) {
        const a = k * Math.PI * 2 / nb + c[4] + Math.PI / nb;
        dot(Math.round(cx + Math.cos(a) * r * 0.62), Math.round(cy + Math.sin(a) * r * 0.62), ramp[1]);
      }
      xf(0, 0, 0, 0, 0);
      // きらめき
      const t = ((f - i * 6) % 48 + 48) % 48;
      if (t < 6) {
        const sx = Math.round(cx - r * 0.35), sy = Math.round(cy - r * 0.4 + dy);
        sparkle(sx, sy, t < 3 ? 2 : 1, "W", ramp[4]);
      }
    });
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
return konpeito_candy_16bit;
},
function(){
const nerikiri_sweet_16bit = (() => {
  // 練り切り
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#b04a6c", b: "#d4688a", c: "#ee90ac", d: "#f9b8cc", e: "#fdd8e2", f: "#fff0f4",
    s: "#8a3250", t: "#a64262",
    y: "#ffd84a", z: "#d9a01e", Y: "#fff3a0", o: "#ff9a2e"
  };
  const N = 48;
  const CX = 34, CY = 33;
  function petal(dy, side) {
    shape(2, 2, 66, 66, (lx, ly) => {
      const dx = lx - CX, dyy = ly - (CY + dy);
      const r = Math.sqrt(dx * dx + dyy * dyy);
      const th = Math.atan2(dyy, dx);
      const u = 5 * (th + Math.PI / 2) / (Math.PI * 2);
      const fr = u - Math.round(u);
      const R = 21.5 + 7 * (0.5 + 0.5 * Math.cos(fr * Math.PI * 2));
      if (r > R) return null;
      if (Math.abs(fr) < 0.06 && r > R - 6.5) return null;
      if (side) return r > R - 1.2 ? "s" : "t";
      const t = r / R;
      const nx = dx / 28, ny = dyy / 28;
      const lit = -0.3 * nx - 0.35 * ny;
      let k = t < 0.28 ? 5 : t < 0.45 ? 4 : t < 0.62 ? 3 : t < 0.8 ? 2 : t < 0.93 ? 1 : 0;
      if (lit > 0.18) k = Math.min(5, k + 1);
      if (lit < -0.2) k = Math.max(0, k - 1);
      // 花びらの間のくぼみ
      const gap = Math.abs(Math.abs(fr) - 0.5);
      if (gap < 0.028 && r > 5) k = Math.max(0, k - 2);
      // 花びら中央のすじ
      if (Math.abs(fr) < 0.018 && r > 9 && r < R - 6) k = Math.max(0, k - 1);
      return "abcdef"[k];
    });
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 側面（厚み）
    for (let d = 5; d >= 1; d--) petal(d, true);
    petal(0, false);
    // 光沢が花びらを渡る
    const ga = ph - 1.2;
    const gx = CX + 15 * Math.cos(ga), gy = CY + 15 * Math.sin(ga) * 0.95;
    ell(Math.round(gx), Math.round(gy), 3.4, 2.4, "W", "cdef");
    ell(Math.round(gx + Math.cos(ga) * 4), Math.round(gy + Math.sin(ga) * 4), 1.5, 1.2, "W", "cdef");
    // 中央の芯
    const pu = 0.5 + 0.5 * Math.sin(ph * 2);
    ell(CX, CY, 6.5, 6.5, "zzyY");
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + 0.2;
      ell(CX + Math.cos(a) * 5.4, CY + Math.sin(a) * 5.4, 1.5, 1.5, "zyY");
    }
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5 - 0.6;
      dot(Math.round(CX + Math.cos(a) * 2.6), Math.round(CY + Math.sin(a) * 2.6), pu > 0.5 ? "Y" : "o");
    }
    dot(CX - 1, CY - 1, "W");
    if (pu > 0.8) sparkle(CX - 1, CY - 1, 2, "W", "Y");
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
return nerikiri_sweet_16bit;
},
function(){
const osechi_jubako_16bit = (() => {
  // おせちの重箱
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#140e1c", b: "#261b34", c: "#3d2e52", d: "#5c4a7c", e: "#8a78b4",
    g: "#7a5410", h: "#c08a1c", i: "#f2c43a", j: "#ffe88a", k: "#fff8cc", W: "#ffffff",
    r: "#5a0a14", s: "#8a1020", t: "#b81c28",
    A: "#c8841a", B: "#f0b83a", C: "#ffe070", D: "#fff3a8", E: "#8a4a10",
    R: "#a31a24", S: "#e03a3a", T: "#ff7a6a", P: "#fbe8e4", Q: "#ffffff",
    U: "#1a1226", V: "#3a2c58", X: "#7a68a8", Y: "#d8cef0",
    m: "#c8281c", n: "#f05a38", o: "#ffa078", p: "#7a1410", u: "#ffe0c0"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const sh = 0.5 + 0.5 * Math.sin(ph);
    // 手前の壁
    rect(6, 46, 56, 14, (lx, ly) => {
      if (ly === 46) return "j";
      if (ly === 47) return "i";
      if (ly === 48) return "g";
      if (ly === 59) return "g";
      if (ly === 58) return "h";
      const u = lx - 6;
      let k = u < 5 ? 3 : u < 14 ? 2 : u < 44 ? 1 : 0;
      const sw = ((lx + ly * 0.6) - (-10 + 90 * f / N));
      if (Math.abs(sw) < 2) k = Math.min(4, k + 2);
      return "abcde"[k];
    });
    ell(34, 53, 5.2, 4.6, "ghij");
    ell(34, 53, 2.6, 2.4, "b");
    dot(34, 53, "i");
    // 重箱の縁
    rect(6, 8, 56, 39, (lx, ly) => (lx < 8 || lx > 59 || ly < 10 || ly > 44 ? (lx < 7 || lx > 60 || ly < 9 || ly > 45 ? "g" : "i") : null));
    rect(7, 9, 54, 1, "j");
    // 内側の赤漆
    rect(8, 10, 52, 35, (lx, ly) => (ly < 12 ? "a" : lx < 10 ? "c" : (lx + ly) % 7 === 0 ? "c" : "b"));
    // 仕切り
    rect(32, 10, 4, 35, (lx) => (lx === 32 ? "i" : lx === 35 ? "g" : "b"));
    rect(8, 27, 52, 3, (lx, ly) => (ly === 27 ? "i" : ly === 29 ? "g" : "b"));
    // 伊達巻（左上）
    [[20, 14, 4.6], [14, 21, 5.6], [25, 21, 5.6]].forEach((p, i) => {
      const cx = p[0], cy = p[1], r = p[2];
      ell(cx, cy, r, r, "EABCD");
      for (let a = 0; a < 16; a++) {
        const t = a / 16;
        const rr = 0.8 + (r - 1.5) * t, ang = t * 7 + i;
        dot(Math.round(cx + Math.cos(ang) * rr), Math.round(cy + Math.sin(ang) * rr), "E");
      }
      dot(Math.round(cx - r * 0.45), Math.round(cy - r * 0.45), "D");
    });
    // 紅白かまぼこ（右上）
    for (let i = 0; i < 4; i++) {
      const x = 37 + i * 5.5, red = i % 2 === 0;
      poly([[x, 26], [x + 4.5, 26], [x + 4.5, 20], [x + 3.5, 15.5], [x + 1, 15.5], [x, 20]], red ? (lx, ly) => (ly < 18 ? "T" : lx < x + 1.4 ? "S" : "R") : (lx, ly) => (ly < 18 ? "Q" : "P"));
      rect(Math.round(x), 24, 5, 2, red ? "p" : "u");
    }
    // 黒豆（左下）
    const beans = [[13, 37], [19, 35], [25, 38], [15, 41.5], [22, 41.5], [28, 35], [12, 33], [29, 41], [20, 31.5]];
    beans.forEach((b) => {
      ell(b[0], b[1], 3.6, 3.1, "UVVX");
      dot(Math.round(b[0] - 1), Math.round(b[1] - 1), "Y");
    });
    // 海老（右下）
    const col = (t, a, b) => (Math.round(t * 7) % 2 ? a : b);
    seg(40, 41, 45, 34, 3.2, 3.8, (lx, ly, x, y, t) => col(t, "S", "m"));
    seg(45, 34, 53, 33, 3.8, 3.8, (lx, ly, x, y, t) => col(t, "n", "S"));
    seg(53, 33, 57, 39, 3.8, 3.2, (lx, ly, x, y, t) => col(t, "S", "m"));
    seg(57, 39, 54, 43.5, 3.2, 2.2, (lx, ly, x, y, t) => col(t, "m", "S"));
    poly([[54, 43], [50, 44.5], [49, 42.5], [52, 41.5]], "R");
    seg(54, 43.5, 49, 44, 1, 1, "p");
    seg(40, 41, 37, 44, 2, 1.6, "R");
    seg(39, 38, 34, 35, 0.5, 0.4, "o");
    seg(38, 40, 34, 40, 0.5, 0.4, "o");
    dot(40, 39, "W");
    // 照りのきらめき
    const t1 = f % 48;
    if (t1 > 8 && t1 < 18) sparkle(19, 35, t1 < 13 ? 2 : 1, "W", "Y");
    if (t1 > 24 && t1 < 34) sparkle(47, 31, t1 < 29 ? 2 : 1, "W", "o");
    if (t1 > 38 || t1 < 4) sparkle(12, 18, 1, "W", "D");
    glint(8 + Math.round(sh * 50), 9, "k");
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
return osechi_jubako_16bit;
},
function(){
const ozoni_soup_16bit = (() => {
  // お雑煮
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#14101c", b: "#262036", c: "#3e3454", d: "#5e5078", e: "#8a7aa8",
    r: "#5e0c16", s: "#9a1424", t: "#d02a30", u: "#f05a48", v: "#ff8f78",
    g: "#8a5a12", h: "#d0a02a", i: "#ffe27a",
    m: "#b88a30", n: "#e0b850", o: "#f6dc86", p: "#fff2b8",
    W: "#ffffff", x: "#f0eee8", y: "#d8d4cc", z: "#b8b2a6", T: "#a8682a", U: "#c88a44", V: "#e0aa68",
    C: "#c8481a", D: "#f07828", E: "#ffa850",
    G: "#2f7a30", H: "#58b048", J: "#98dc70", S: "#eef4fa", Q: "#c4d4e8"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(1.6 * Math.sin(ph));
    // 椀の胴（黒漆）
    rect(6, 26, 56, 33, (lx, ly) => {
      const t = (ly - 26) / 33;
      const hw = 27.5 * Math.sqrt(Math.max(0, 1 - t * t * 0.88));
      const dx = lx - 34;
      if (Math.abs(dx) > hw || ly > 58) return null;
      const nx = dx / hw;
      let k = nx < -0.65 ? 4 : nx < -0.3 ? 3 : nx < 0.25 ? 2 : nx < 0.7 ? 1 : 0;
      if (ly > 52) k = Math.max(0, k - 1);
      return "abcde"[k];
    });
    // 高台
    rect(24, 57, 20, 4, (lx, ly) => (ly === 57 ? "d" : lx < 28 ? "c" : "b"));
    rect(24, 60, 20, 1, "r");
    // 金の模様
    seg(14, 36, 54, 36, 0.5, 0.5, "g");
    ell(34, 44, 4.2, 4, "ghi");
    ell(34, 44, 1.6, 1.6, "b");
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + Math.PI / 4;
      dot(Math.round(34 + Math.cos(a) * 7), Math.round(44 + Math.sin(a) * 5.5), "h");
    }
    // 口縁と朱の内側
    ell(34, 26, 28.5, 10.3, "bcd");
    ell(34, 26.2, 27, 9.4, "rstu");
    ell(34, 27, 24.6, 7.6, "mnop");
    // 具材
    const S0 = "mnop";
    ell(34, 27 + 0, 22, 6.2, "mmnn", S0);
    // にんじん（花形）
    const cx = 22, cy = 28;
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5 - 1.2;
      ell(cx + Math.cos(a) * 2.6, cy + Math.sin(a) * 2.2, 2.1, 1.9, "CDE", S0 + "Y");
    }
    dot(cx, cy, "E");
    // 三つ葉
    seg(48, 26, 46, 28, 0.5, 0.5, "G", S0);
    ell(44, 26.5, 2.6, 1.6, "GHJ", S0);
    ell(49, 25.5, 2.6, 1.6, "GHJ", S0);
    ell(46.5, 24, 1.6, 2.2, "GHJ", S0);
    // 丸餅
    const mx = 34, my = 25 + bob * 0.5;
    ell(mx, my + 1.5, 9.4, 6.4, "zyxWW");
    ell(mx - 3, my - 0.5, 3.6, 2.4, "TUV", "xWyz");
    ell(mx + 3.5, my + 1.5, 2.6, 1.8, "TUV", "xWyz");
    ell(mx + 1, my + 4, 2, 1.1, "UV", "xWyz");
    dot(mx - 5, my - 2, "W");
    // 椀の縁（手前）
    shape(5, 15, 63, 40, (lx, ly) => {
      const nx = (lx - 34) / 28.5, ny = (ly - 26) / 10.3, d = nx * nx + ny * ny;
      const nx2 = (lx - 34) / 26.8, ny2 = (ly - 26.5) / 9.2, d2 = nx2 * nx2 + ny2 * ny2;
      if (d > 1 || d2 < 1) return null;
      return ny > 0 ? "b" : "u";
    });
    // 湯気
    for (let i = 0; i < 3; i++) {
      const bx = 24 + i * 10;
      for (let y = 18; y >= 4; y--) {
        if ((y + Math.floor(f / 3) + i * 2) % 5 > 3) continue;
        const x = bx + Math.round(2.4 * Math.sin(y * 0.42 - ph * 2 + i * 2.1));
        glint(x, y, y > 11 ? "W" : "S");
        glint(x + 1, y, y > 11 ? "S" : "Q");
      }
    }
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
return ozoni_soup_16bit;
},
function(){
const oshiruko_bowl_16bit = (() => {
  // おしるこ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#4a0a12", b: "#7a1220", c: "#ac1e2c", d: "#d83a3a", e: "#f46a56", f: "#ff9a80",
    g: "#8a5a12", h: "#d0a02a", i: "#ffe27a",
    m: "#3a0e0a", n: "#5e1c12", o: "#84301c", p: "#a8482a", q: "#d07a50",
    W: "#ffffff", x: "#f4f0e8", y: "#d8d2c6", z: "#b4ad9e", T: "#a8682a", U: "#c88a44", V: "#e8b070",
    S: "#fbe9f0", Q: "#e8c8d8", R: "#5a1c28"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(1.8 * Math.sin(ph + 0.5));
    // 椀の胴（朱漆）
    rect(6, 26, 56, 33, (lx, ly) => {
      const t = (ly - 26) / 33;
      const hw = 27.5 * Math.sqrt(Math.max(0, 1 - t * t * 0.88));
      const dx = lx - 34;
      if (Math.abs(dx) > hw || ly > 58) return null;
      const nx = dx / hw;
      let k = nx < -0.65 ? 5 : nx < -0.3 ? 4 : nx < 0.25 ? 3 : nx < 0.7 ? 2 : 1;
      if (ly > 52) k = Math.max(0, k - 1);
      return "abcdef"[k];
    });
    rect(24, 57, 20, 4, (lx, ly) => (ly === 57 ? "d" : lx < 28 ? "c" : "b"));
    rect(24, 60, 20, 1, "a");
    // 金の桜模様
    seg(14, 37, 54, 37, 0.5, 0.5, "g");
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5 - 1.5;
      ell(34 + Math.cos(a) * 3.2, 46 + Math.sin(a) * 3.2, 2.1, 2.1, "hi");
    }
    dot(34, 46, "g");
    // 口縁・汁
    ell(34, 26, 28.5, 10.3, "abc");
    ell(34, 26.2, 27, 9.4, "bcde");
    ell(34, 27, 24.6, 7.6, "mnop");
    // 小豆の粒
    const beans = [[18, 27], [22, 30], [27, 31.5], [41, 31], [46, 28], [49, 26], [16, 25], [43, 24.5], [24, 24]];
    beans.forEach((b, i) => {
      ell(b[0], b[1], 1.8, 1.4, "Rnoq", "mnop");
    });
    // 汁のつや
    ell(26, 24, 4, 1.3, "q", "mnop");
    // 焼き餅（四角）
    const mx = 34, my = 22 + bob * 0.5;
    rect(25, Math.round(my) + 4, 19, 6, (lx, ly) => (ly > my + 8 ? "z" : lx < 27 ? "x" : "y"));
    poly([[28, my], [41, my], [45, my + 5], [24, my + 5]], (lx, ly) => {
      const edge = ly > my + 3.5;
      const patch = ((Math.round(lx * 0.8) + Math.round(ly * 1.2)) % 5 === 0) || (lx > 36 && ly < my + 2.5) || (lx < 30 && ly > my + 1.5);
      if (patch) return edge ? "U" : "V";
      return edge ? "x" : "W";
    });
    ell(Math.round(mx + 3), Math.round(my + 2), 3, 1.6, "TUV", "WxVy");
    ell(Math.round(mx - 5), Math.round(my + 3), 2, 1, "UV", "WxVy");
    rect(25, Math.round(my) + 9, 19, 1, "z", "xy");
    // 椀の縁（手前）
    shape(5, 15, 63, 40, (lx, ly) => {
      const nx = (lx - 34) / 28.5, ny = (ly - 26) / 10.3, d = nx * nx + ny * ny;
      const nx2 = (lx - 34) / 26.8, ny2 = (ly - 26.5) / 9.2, d2 = nx2 * nx2 + ny2 * ny2;
      if (d > 1 || d2 < 1) return null;
      return ny > 0 ? "b" : "e";
    });
    // 湯気
    for (let i = 0; i < 3; i++) {
      const bx = 22 + i * 12;
      for (let y = 17; y >= 4; y--) {
        if ((y + Math.floor(f / 3) + i * 3) % 4 > 2) continue;
        const x = bx + Math.round(3 * Math.sin(y * 0.38 - ph * 2 + i * 1.7));
        glint(x, y, y > 11 ? "S" : "Q");
        glint(x + 1, y, y > 11 ? "W" : "S");
      }
    }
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
return oshiruko_bowl_16bit;
},
function(){
const roasted_sweet_potato_16bit = (() => {
  // 石焼き芋
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#3a0e30", b: "#5e1a4a", c: "#862a66", d: "#a8428a", e: "#c866a8",
    m: "#b8721a", n: "#e49a28", o: "#ffc03c", p: "#ffe070", q: "#fff0a8", W: "#ffffff",
    s: "#ff9a1c", t: "#b85808", S: "#eef4fa", Q: "#c4d4e8", r: "#f6b86a"
  };
  const N = 48;
  function lens(cx, cy, rx, ry, fn) {
    shape(cx - rx - 1, cy - ry - 2, cx + rx + 1, cy + ry + 2, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx;
      if (Math.abs(nx) >= 1) return null;
      const hh = ry * Math.pow(1 - nx * nx, 0.62) * (1 - 0.22 * nx);
      const ny = (ly - cy) / hh;
      if (Math.abs(ny) >= 1) return null;
      return fn(nx, ny, lx, ly);
    });
  }
  function piece(cx, cy, rx, ry, ang, fib) {
    xf(ang, cx, cy, 0, 0);
    // 皮（下側の厚み）
    lens(cx, cy + 4, rx, ry + 0.5, (nx, ny) => {
      const k = ny > 0.5 ? 0 : ny > 0 ? 1 : ny > -0.5 ? 2 : 3;
      return "abcde"[k + (nx < -0.5 ? 1 : 0)];
    });
    // 断面（ほくほくの黄金）
    lens(cx, cy, rx, ry, (nx, ny, lx, ly) => {
      const d = Math.max(Math.abs(nx) * 0.9, Math.abs(ny));
      if (d > 0.86) return ny < 0 ? "d" : "c";
      const lit = -0.3 * nx - 0.5 * ny + 0.45;
      let k = lit > 0.62 ? 5 : lit > 0.42 ? 4 : lit > 0.22 ? 3 : 2;
      if (d > 0.7) k -= 1;
      const streak = (Math.round(ly * 1.1 + 1.4 * Math.sin(lx * 0.4 + fib)) % 3) === 0;
      if (streak && d < 0.7) k -= 1;
      if (Math.abs(ny) < 0.09 && Math.abs(nx) < 0.65) k = 1;
      return "mnopq"[Math.max(0, Math.min(4, k - 1))];
    });
    xf(0, 0, 0, 0, 0);
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    piece(44, 36, 18, 9, 0.25, 2);
    piece(25, 46, 21, 10.5, -0.28, 0);
    // 蜜のつや
    ell(14, 49, 2.6, 1.3, "tsW");
    ell(33, 45, 1.8, 1.1, "sr");
    ell(47, 37, 2.4, 1.2, "tsr");
    // 光るつや
    const t = f % 48;
    const spots = [[17, 44], [31, 42], [46, 33], [53, 36]];
    spots.forEach((p, i) => {
      const tt = (t - i * 10 + 48) % 48;
      if (tt < 8) sparkle(p[0], p[1], tt < 4 ? 2 : 1, "W", "q");
    });
    // 湯気
    const cols = [[16, 38], [29, 36], [42, 30], [53, 31]];
    cols.forEach((c, i) => {
      for (let y = c[1]; y >= 4; y--) {
        if ((y + Math.floor(f / 3) + i * 2) % 5 > 3) continue;
        const w = (c[1] - y) / (c[1] - 4);
        const x = c[0] + Math.round((2.2 + 2 * w) * Math.sin(y * 0.36 - ph * 2 + i * 1.9));
        glint(x, y, w < 0.6 ? "W" : "S");
        glint(x + 1, y, w < 0.6 ? "S" : "Q");
      }
    });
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
return roasted_sweet_potato_16bit;
},
function(){
const nagashi_somen_16bit = (() => {
  // 流しそうめん
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#123d1e", b: "#1f5a2a", c: "#2f8040", d: "#4aa856", e: "#7fd070", f: "#b4eea0", g: "#d8f6c0",
    w: "#0e3a66", x: "#1a5c94", y: "#2f84bc", z: "#68b8e4", W: "#ffffff",
    n: "#dfe8f6", o: "#f8fbff", p: "#b4c4e0", q: "#8a9cc4", r: "#e03a3a"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    xf(0.7, 34, 33, 0, 0);
    // 竹樋（半割り）
    rect(4, 25, 60, 18, (lx, ly) => {
      const u = lx - 4;
      // 切り口
      if (u < 1 || u > 58) return ly < 28 || ly > 38 ? "f" : null;
      // 奥の壁の上端
      if (ly === 25) return "g";
      if (ly === 26) return "f";
      if (ly < 29) return u % 29 < 1 ? "d" : "e";
      // 水路
      if (ly < 38) {
        const wy = ly - 29;
        let k = wy < 1 ? 0 : wy < 3 ? 1 : wy < 6 ? 2 : 3;
        const sw = (((lx - f) % 8) + 8) % 8;
        if (sw < 1 && ly % 2 === 0) k = Math.min(4, k + 2);
        else if (sw === 4 && ly % 3 === 0) k = Math.min(4, k + 1);
        return "wxyzW"[k];
      }
      // 手前の壁
      const wy = ly - 38;
      if (wy === 0) return "g";
      if (u % 29 < 2 && u % 29 >= 0 && u > 2) return u % 29 === 0 ? "f" : "a";
      return wy < 2 ? "e" : wy < 3 ? "d" : wy < 4 ? "c" : "b";
    });
    // そうめん
    for (let i = 0; i < 3; i++) {
      const x = ((f / N + i / 3) % 1) * 72 - 6;
      rect(Math.round(x), 29, 16, 10, (lx, ly) => {
        if (lx < 7 || lx > 61) return null;
        const u = lx - Math.round(x), v = ly - 29;
        const prof = 4.6 - 0.22 * Math.abs(u - 7.5);
        if (Math.abs(v - 4.5) > prof) return null;
        if (u < 1 && (v % 2)) return null;
        if (u > 14 && (v % 2 === 0)) return null;
        if (v >= 7) return "q";
        if (v >= 6) return "p";
        return ((lx * 2 + ly * 5) % 7 === 0) ? "p" : (v < 3 ? "o" : "n");
      });
      rect(Math.round(x) + 6, 28, 2, 12, (lx, ly) => (lx < 7 || lx > 61 ? null : ly % 2 ? "q" : "r"));
    }
    xf(0, 0, 0, 0, 0);
    // 水滴
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      if (t < 12) glint(58 + (i % 2), 53 + Math.round(t * 0.7), t % 2 ? "z" : "W");
    }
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
return nagashi_somen_16bit;
},
function(){
const sukiyaki_pot_16bit = (() => {
  // すき焼き鍋
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#14111a", b: "#262230", c: "#3c364a", d: "#5a5270", e: "#8a80a4", f: "#b8aed0",
    m: "#3a1808", n: "#5e280e", o: "#84401a", p: "#a85c28",
    R: "#a8121c", S: "#d83040", T: "#f06a74", P: "#ffe0e0",
    u: "#d8bd88", v: "#f2e2b4", w: "#fff4d8", x: "#a87030", y: "#7a4818",
    g: "#3c8a3c", h: "#74c460", i: "#b8ec94", j: "#f0ffe0",
    s: "#4a2a14", t: "#7a4a22", l: "#a06a34", q: "#f4e8d0",
    B: "#e8a860", C: "#ffd89a", D: "#fff0c8", W: "#ffffff", Z: "#eef4fa", Y: "#c8d6e8"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 鍋の取っ手
    rect(5, 35, 5, 5, (lx, ly) => (ly === 35 ? "d" : ly === 36 ? "c" : "b"));
    rect(58, 35, 5, 5, (lx, ly) => (ly === 35 ? "d" : ly === 36 ? "c" : "b"));
    // 胴
    ell(34, 40, 25.5, 17, "aabbcd");
    shape(8, 32, 60, 58, (lx, ly) => {
      const nx = (lx - 34) / 25.5;
      const ey = 17 * Math.sqrt(Math.max(0, 1 - nx * nx));
      if (ly < 32 || ly > 40 + ey) return null;
      if (ly < 32 + 0 || Math.abs(nx) > 1) return null;
      if (ly <= 32 + 0) return null;
      let k = nx < -0.6 ? 4 : nx < -0.2 ? 3 : nx < 0.3 ? 2 : nx < 0.7 ? 1 : 0;
      if (ly > 39 + ey - 2) k = Math.max(0, k - 1);
      return "abcdef"[k];
    });
    // 口縁と内側
    ell(34, 32, 26.3, 17.8, "bcdef");
    ell(34, 32.8, 24.2, 15.6, "aab");
    ell(34, 33, 22.8, 14, "mnop");
    const B0 = "mnop";
    // 牛肉
    poly([[13, 29], [24, 24], [31, 27], [29, 32], [18, 34]], (lx, ly) => (((lx * 2 + ly * 3) % 7 < 2) ? "P" : (ly < 28 ? "T" : "S")), B0);
    poly([[17, 35], [29, 32], [33, 36], [25, 40], [16, 39]], (lx, ly) => (((lx * 3 + ly * 2) % 6 < 2) ? "P" : (ly < 36 ? "S" : "R")), B0);
    // 焼き豆腐
    const cube = (x, y) => {
      rect(x, y, 10, 6, (lx, ly) => (lx === x || ly === y ? "w" : "v"), B0 + "v");
      rect(x, y + 6, 10, 5, (lx, ly) => ((lx + ly) % 4 === 0 ? "y" : (ly === y + 6 ? "x" : "u")), B0 + "v");
      rect(x + 1, y + 1, 4, 1, "w", B0 + "v");
    };
    cube(40, 31);
    cube(32, 40);
    // 長ねぎ
    const negi = (x0, y0, x1, y1) => {
      seg(x0, y0, x1, y1, 2.6, 2.6, (lx, ly, x, y, t) => (t < 0.5 ? (ly < (y0 + y1) / 2 - 1 ? "j" : "i") : (ly < (y0 + y1) / 2 - 1 ? "i" : "h")), B0);
      seg(x0 + 1, y0 + 1.6, x1 + 1, y1 + 1.6, 0.5, 0.5, "g", "ghij");
      ell(x1, y1, 2.1, 2.6, "jjw", B0);
    };
    negi(27, 22, 41, 26);
    negi(39, 43, 52, 36);
    negi(46, 25, 55, 32);
    // しいたけ
    const sk = (x, y) => {
      ell(x, y, 5.2, 4.2, "stll", B0);
      seg(x - 3, y - 0.5, x + 3, y + 0.8, 0.5, 0.5, "q", "stl");
      seg(x - 0.5, y - 3, x + 0.5, y + 3, 0.5, 0.5, "q", "stl");
    };
    sk(19, 43);
    sk(52, 44);
    // 煮汁のあわ
    const bub = [[24, 38], [30, 28], [45, 38], [37, 45], [15, 33], [50, 30]];
    bub.forEach((b, i) => {
      const t = (f + i * 9) % 48;
      if (t < 20) {
        const r = 0.6 + t * 0.12;
        if (r < 1.2) dot(b[0], b[1], "C");
        else ell(b[0], b[1], r, r * 0.75, "BCD", B0 + "RSTPuvwxystlqghij");
      } else if (t < 23) {
        glint(b[0] - 2, b[1], "D"); glint(b[0] + 2, b[1], "D"); glint(b[0], b[1] - 2, "C");
      }
    });
    // 湯気
    const cols = [[20, 13], [31, 13], [42, 13], [52, 15]];
    cols.forEach((c, i) => {
      for (let y = c[1]; y >= 4; y--) {
        if ((y + Math.floor(f / 3) + i * 2) % 5 > 3) continue;
        const x = c[0] + Math.round(2.4 * Math.sin(y * 0.45 - ph * 2 + i * 1.7));
        glint(x, y, y > 8 ? "W" : "Z");
        glint(x + 1, y, y > 8 ? "Z" : "Y");
      }
    });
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
return sukiyaki_pot_16bit;
},
function(){
const amazake_cup_16bit = (() => {
  // 甘酒
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#6a3a24", b: "#8e5232", c: "#b06c40", d: "#cf8c58", e: "#e8aa72", f: "#f8c890", g: "#ffe0b8",
    s: "#5a3220",
    m: "#d8c8a8", n: "#ece0c4", o: "#f8f0dc", p: "#fffaec", W: "#ffffff",
    x: "#c8a838", y: "#e8cc58", z: "#fff08a", S: "#eef4fa", Q: "#c4d4e8"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 湯のみの胴
    rect(8, 24, 52, 38, (lx, ly) => {
      const t = (ly - 24) / 30;
      const hw = 22 - 6 * Math.min(1, t) * 1.0;
      const dx = lx - 34;
      if (Math.abs(dx) > hw) return null;
      const bot = 53 + 5.4 * Math.sqrt(Math.max(0, 1 - (dx / hw) * (dx / hw)));
      if (ly > bot) return null;
      const nx = dx / hw;
      let k = nx < -0.7 ? 5 : nx < -0.35 ? 4 : nx < 0.1 ? 3 : nx < 0.5 ? 2 : nx < 0.8 ? 1 : 0;
      if (ly === 33 || ly === 45) k = Math.max(0, k - 1);
      const sp = (lx * lx * 3 + ly * ly * 5 + lx * ly * 7) % 29;
      if (sp === 0) return "s";
      if (sp === 11 || sp === 12) k = Math.min(6, k + 1);
      return "abcdefg"[k];
    });
    // 高台
    rect(21, 55, 26, 4, (lx, ly) => (ly === 55 ? "c" : lx < 27 ? "b" : "a"));
    // 口縁
    ell(34, 24, 22.5, 8.8, "bcdef");
    ell(34, 24.4, 21, 7.6, "aab");
    // 甘酒の液面
    const wob = Math.round(0.8 * Math.sin(ph));
    ell(34, 25, 19.6, 6.4, "mnop");
    // さざ波
    const rr = ((f % 24) / 24) * 0.8 + 0.1;
    shape(14, 17, 54, 33, (lx, ly, x, y) => {
      const nx = (lx - 34 + wob * 0.5) / (19.6 * rr), ny = (ly - 25) / (6.4 * rr);
      const d = Math.sqrt(nx * nx + ny * ny);
      if (d > 1.0 || d < 0.88) return null;
      const c = g[y * S + x];
      return c && "mnop".indexOf(c) >= 0 ? "W" : null;
    });
    ell(26 + wob, 23, 4, 1.1, "W", "mnop");
    // おろし生姜
    const gx = 36 + wob;
    ell(gx, 25.5, 4.6, 2.5, "xyyz", "mnopW");
    ell(gx - 3, 24.5, 2, 1.2, "yz", "mnopW");
    ell(gx + 3.5, 26, 2.2, 1.2, "xyz", "mnopW");
    dot(gx - 1, 24, "z"); dot(gx + 1, 25, "z"); dot(gx + 2, 24, "y");
    // 口縁の手前
    shape(10, 12, 58, 36, (lx, ly) => {
      const nx = (lx - 34) / 22.5, ny = (ly - 24) / 8.8, d = nx * nx + ny * ny;
      const nx2 = (lx - 34) / 21, ny2 = (ly - 24.4) / 7.6, d2 = nx2 * nx2 + ny2 * ny2;
      if (d > 1 || d2 < 1) return null;
      return ny > 0 ? "d" : "g";
    });
    // 湯気
    for (let i = 0; i < 3; i++) {
      const bx = 24 + i * 10;
      for (let y = 18; y >= 4; y--) {
        if ((y + Math.floor(f / 3) + i * 2) % 5 > 3) continue;
        const x = bx + Math.round(2.6 * Math.sin(y * 0.4 - ph * 2 + i * 2.2));
        glint(x, y, y > 11 ? "W" : "S");
        glint(x + 1, y, y > 11 ? "S" : "Q");
      }
    }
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
return amazake_cup_16bit;
}
]);
