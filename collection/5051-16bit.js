window.pixelBatch("5051-16bit",[
function(){
const shachihoko_16bit = (() => {
  const S = 68;
  const DX = 0, DY = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#7a4a12", n: "#b87a18", o: "#e8aa28", p: "#ffd447", q: "#fff3a6",
    s: "#9a8fa8", t: "#c9c1d4", u: "#e9e4ee", v: "#fbf7f2", W: "#ffffff",
    1: "#4a241c", 2: "#733828", 3: "#a0542c", 4: "#c97c3c", 5: "#e8ae66",
    6: "#9c6b30", 7: "#c8964a", 8: "#e6bd6c", 9: "#f8e09a",
    f: "#1d2a5e", g: "#2b4590", h: "#3a6cc4", i: "#5aa0e8", j: "#a8dcff",
    F: "#17452e", G: "#227242", H: "#3aa34e", I: "#74cc5c", J: "#c0ee8c",
    L: "#b4441a", M: "#e86a1c", N: "#ff9a2a", O: "#ffc44a",
    P: "#b86a52", Q: "#e09a74", R: "#ffc49a", S: "#ffe0bc",
    x: "#d8577a", y: "#ff8fa8", z: "#ffc4d0",
    A: "#2f2a3c", B: "#4c4860", C: "#747290", D: "#a3a5bc", E: "#d2d8e6"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let mirror = false;

  function flush() {
    const data = img.data;
    data.fill(0);
    const set = (x, y, c) => {
      const o = (y * S + (mirror ? S - 1 - x : x)) * 4, v = rgb[c];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) set(x, y, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) set(x, y, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function dot(x, y, c) {
    x = Math.round(x) + DX; y = Math.round(y) + DY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0) + DX), xb = Math.min(S - 1, Math.ceil(x1) + DX);
    const ya = Math.max(0, Math.floor(y0) + DY), yb = Math.min(S - 1, Math.ceil(y1) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x - DX, y - DY);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, nx, ny) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor((v + 0.12) * n * 0.92);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), r = Math.max(rx, ry);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v > 1) return "";
      return tone(ramp, u * ca - v * sa, u * sa + v * ca);
    });
  }
  function path(pts, ramp) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of pts) {
      x0 = Math.min(x0, q[0] - q[2]); y0 = Math.min(y0, q[1] - q[2]);
      x1 = Math.max(x1, q[0] + q[2]); y1 = Math.max(y1, q[1] + q[2]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (const q of pts) {
        const u = (x - q[0]) / q[2], v = (y - q[1]) / q[2], d = u * u + v * v;
        if (d < best) { best = d; nx = u; ny = v; }
      }
      return best <= 1 ? tone(ramp, nx, ny) : "";
    });
  }
  function bez(a, b, c, t) {
    const s = 1 - t;
    return [s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, r0, r1, ramp) {
    const pts = [];
    for (let k = 0; k <= 60; k++) {
      const q = bez(a, b, c, k / 60);
      pts.push([q[0], q[1], r0 + (r1 - r0) * k / 60]);
    }
    path(pts, ramp);
  }
  function poly(p, c) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const py = y + 0.01, px = x + 0.01;
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : "";
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function remap(fn) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y * S + x];
        if (c) g[y * S + x] = fn(c, x - DX, y - DY);
      }
    }
  }
  function part(fn) {
    const below = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = below;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x) + DX, Math.round(y) + DY, c]);
  }
  function sparkle(x, y, r, c, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(f) {
    const w = Math.sin(f * Math.PI / 12);
    const sway = Math.round(2 * w);
    // 尾びれ（天へ反る）
    part(() => {
      const bx = 45, by = 21;
      poly([[bx - 2, by + 2], [bx - 16 + sway, by - 7], [bx - 14 + sway, by - 16], [bx - 7 + sway, by - 9], [bx - 1 + sway, by - 17],
        [bx + 5 + sway, by - 9], [bx + 13 + sway, by - 14], [bx + 13 + sway, by - 5], [bx + 3, by + 3]], (x, y) => y < by - 9 ? "p" : y < by - 3 ? "o" : "n");
      line(bx - 1, by, bx - 12 + sway, by - 12, "q");
      line(bx, by, bx - 1 + sway, by - 14, "q");
      line(bx + 1, by, bx + 11 + sway, by - 11, "q");
    });
    // 背びれ
    part(() => {
      for (const q of [[52, 45], [56, 37], [54, 28]]) poly([[q[0] - 4, q[1] - 4], [q[0] + 5, q[1] - 4], [q[0] - 1, q[1] + 4]], "n");
    });
    // 胴（反り上がる魚体）
    part(() => {
      curve([24, 44], [65, 56], [45, 21], 11, 4.5, "mnopq");
      remap((c, x, y) => {
        const sx = ((x + (Math.floor(y / 4) % 2) * 3) % 6 + 6) % 6, sy = y % 4;
        let v = "mnopq".indexOf(c);
        if ((sy === 3 && sx > 0 && sx < 5) || (sy === 2 && (sx === 0 || sx === 5))) v -= 1;
        else if (sy === 0 && (sx === 2 || sx === 3)) v += 1;
        const band = ((x - y * 1.2 + 100 - f * 2) % 48 + 48) % 48;
        if (band < 5) v += 2;
        return "mnopq"[Math.max(0, Math.min(4, v))];
      });
    });
    // 屋根の瓦台
    part(() => {
      rect(9, 56, 50, 5, "B");
      rect(9, 56, 50, 1, "D");
      for (let x = 11; x < 58; x += 8) ell(x + 2, 60, 3.6, 3, "ABCD");
    });
    // 胸びれ
    part(() => {
      poly([[31, 47], [44, 45 + sway], [42, 50], [46, 54 + sway], [35, 55]], (x, y) => y < 50 ? "p" : "o");
      line(33, 49, 42, 47, "q");
      line(34, 51, 43, 53, "n");
    });
    // 虎の頭
    part(() => {
      ell(13, 30, 4, 5, "nopq", -0.4);
      ell(31, 30, 4, 5, "mnop", 0.4);
      ell(13, 31, 1.6, 2.4, "L");
      ell(31, 31, 1.6, 2.4, "L");
    });
    part(() => {
      ell(22, 42, 14, 12, "mnopq");
      line(21, 31, 21, 35, "m"); line(22, 31, 22, 35, "m");
      line(17, 32, 18, 35, "m"); line(26, 32, 25, 35, "m");
      line(8, 43, 11, 44, "m"); line(34, 43, 33, 44, "m");
      // 鼻先と口
      ell(18, 47, 9, 5, "opqq");
      poly([[10, 49], [27, 49], [24, 54], [14, 54]], "a");
      rect(14, 52, 9, 2, "c");
      for (const x of [12, 16, 21, 25]) { dot(x, 49, "W"); dot(x, 50, "v"); }
      dot(16, 53, "W"); dot(22, 53, "W");
      rect(16, 43, 5, 3, "2"); rect(17, 43, 3, 1, "3");
    });
    // 目と眉
    for (const x of [15, 26]) {
      ell(x, 39, 3.6, 3.2, "K");
      ell(x, 39, 2.6, 2.2, "W");
      rect(x - 1, 38, 2, 3, "K");
      dot(x - 1, 38, "W");
      line(x - 4, 34, x, 35, "1"); line(x, 35, x + 3, 34, "1");
    }
    // ひげ
    const wh = Math.round(w);
    line(12, 47, 5, 45 + wh, "q"); line(5, 45 + wh, 4, 41 + wh, "p");
    line(25, 47, 33, 46 - wh, "q"); line(33, 46 - wh, 36, 42 - wh, "p");
    if (f % 16 < 6) sparkle(50, 34, f % 16 < 3 ? 2 : 1, "q");
    if ((f + 8) % 16 < 6) sparkle(16, 35, 1, "q");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    mirror = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return shachihoko_16bit;
},
function(){
const menorah_16bit = (() => {
  const S = 68;
  const DX = 0, DY = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#7a4a12", n: "#b87a18", o: "#e8aa28", p: "#ffd447", q: "#fff3a6",
    s: "#9a8fa8", t: "#c9c1d4", u: "#e9e4ee", v: "#fbf7f2", W: "#ffffff",
    1: "#4a241c", 2: "#733828", 3: "#a0542c", 4: "#c97c3c", 5: "#e8ae66",
    6: "#9c6b30", 7: "#c8964a", 8: "#e6bd6c", 9: "#f8e09a",
    f: "#1d2a5e", g: "#2b4590", h: "#3a6cc4", i: "#5aa0e8", j: "#a8dcff",
    F: "#17452e", G: "#227242", H: "#3aa34e", I: "#74cc5c", J: "#c0ee8c",
    L: "#b4441a", M: "#e86a1c", N: "#ff9a2a", O: "#ffc44a",
    P: "#b86a52", Q: "#e09a74", R: "#ffc49a", S: "#ffe0bc",
    x: "#d8577a", y: "#ff8fa8", z: "#ffc4d0",
    A: "#2f2a3c", B: "#4c4860", C: "#747290", D: "#a3a5bc", E: "#d2d8e6"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let mirror = false;

  function flush() {
    const data = img.data;
    data.fill(0);
    const set = (x, y, c) => {
      const o = (y * S + (mirror ? S - 1 - x : x)) * 4, v = rgb[c];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) set(x, y, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) set(x, y, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function dot(x, y, c) {
    x = Math.round(x) + DX; y = Math.round(y) + DY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0) + DX), xb = Math.min(S - 1, Math.ceil(x1) + DX);
    const ya = Math.max(0, Math.floor(y0) + DY), yb = Math.min(S - 1, Math.ceil(y1) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x - DX, y - DY);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, nx, ny) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor((v + 0.12) * n * 0.92);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), r = Math.max(rx, ry);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v > 1) return "";
      return tone(ramp, u * ca - v * sa, u * sa + v * ca);
    });
  }
  function path(pts, ramp) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of pts) {
      x0 = Math.min(x0, q[0] - q[2]); y0 = Math.min(y0, q[1] - q[2]);
      x1 = Math.max(x1, q[0] + q[2]); y1 = Math.max(y1, q[1] + q[2]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (const q of pts) {
        const u = (x - q[0]) / q[2], v = (y - q[1]) / q[2], d = u * u + v * v;
        if (d < best) { best = d; nx = u; ny = v; }
      }
      return best <= 1 ? tone(ramp, nx, ny) : "";
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r0 + (r1 - r0) * t]);
    }
    path(pts, ramp);
  }
  function poly(p, c) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const py = y + 0.01, px = x + 0.01;
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : "";
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const below = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = below;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x) + DX, Math.round(y) + DY, c]);
  }
  function sparkle(x, y, r, c, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(f) {
    const p = (f + 30) % 48;
    // 台座
    part(() => {
      tube(34, 26, 34, 55, 2.6, 2.6, "mnopq");
      ell(34, 58, 17, 4.5, "mnopq");
      ell(34, 54, 10, 3.5, "mnopq");
      ell(34, 49, 4.5, 3, "mnopq");
      ell(34, 40, 4, 3, "mnopq");
    });
    // 左右の腕
    for (const r of [25, 17, 9]) {
      part(() => {
        const pts = [];
        for (let k = 0; k <= 80; k++) {
          const a = Math.PI * k / 80;
          pts.push([34 + r * Math.cos(a), 26 + r * 0.9 * Math.sin(a), 1.8]);
        }
        path(pts, "nopq");
      });
    }
    part(() => { tube(34, 26, 34, 47, 2.2, 2.2, "mnopq"); });
    const xs = [34, 25, 43, 17, 51, 9, 59];
    const starts = [2, 8, 8, 14, 14, 20, 20];
    for (let i = 0; i < 7; i++) {
      const x = xs[i];
      part(() => {
        rect(x - 1, 18, 3, 8, "v"); rect(x + 1, 18, 1, 8, "t");
        rect(x - 2, 24, 5, 3, "o"); rect(x - 2, 24, 5, 1, "q"); rect(x + 1, 25, 2, 2, "n");
      });
      dot(x, 17, "A");
      const age = p - starts[i];
      if (age >= 0 && p < 46) {
        const h = age < 3 ? 2 + age : 5 + ((f + i * 5) % 6 < 3 ? 1 : 0);
        const lean = [0, 1, 0, -1][Math.floor((f + i * 3) / 3) % 4];
        part(() => {
          ell(x, 15, 2.4, 2.4, "M");
          poly([[x - 2, 15], [x + lean, 16 - h - 2], [x + 3, 15]], "M");
          ell(x, 15, 1.4, 2, "O");
          line(x, 15, x + lean, 13 - Math.floor(h / 3), "p");
          dot(x, 15, "q"); dot(x, 16, "W");
        });
        if (age < 3) sparkle(x, 13, 3 - age, "q");
      }
    }
    if (f % 24 < 6) sparkle(27, 57, f % 24 < 3 ? 2 : 1, "q");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    mirror = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return menorah_16bit;
},
function(){
const himmeli_16bit = (() => {
  const S = 72;
  const DX = 2, DY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#7a4a12", n: "#b87a18", o: "#e8aa28", p: "#ffd447", q: "#fff3a6",
    s: "#9a8fa8", t: "#c9c1d4", u: "#e9e4ee", v: "#fbf7f2", W: "#ffffff",
    1: "#4a241c", 2: "#733828", 3: "#a0542c", 4: "#c97c3c", 5: "#e8ae66",
    6: "#9c6b30", 7: "#c8964a", 8: "#e6bd6c", 9: "#f8e09a",
    f: "#1d2a5e", g: "#2b4590", h: "#3a6cc4", i: "#5aa0e8", j: "#a8dcff",
    F: "#17452e", G: "#227242", H: "#3aa34e", I: "#74cc5c", J: "#c0ee8c",
    L: "#b4441a", M: "#e86a1c", N: "#ff9a2a", O: "#ffc44a",
    P: "#b86a52", Q: "#e09a74", R: "#ffc49a", S: "#ffe0bc",
    x: "#d8577a", y: "#ff8fa8", z: "#ffc4d0",
    A: "#2f2a3c", B: "#4c4860", C: "#747290", D: "#a3a5bc", E: "#d2d8e6"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let mirror = false;

  function flush() {
    const data = img.data;
    data.fill(0);
    const set = (x, y, c) => {
      const o = (y * S + (mirror ? S - 1 - x : x)) * 4, v = rgb[c];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) set(x, y, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) set(x, y, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function dot(x, y, c) {
    x = Math.round(x) + DX; y = Math.round(y) + DY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0) + DX), xb = Math.min(S - 1, Math.ceil(x1) + DX);
    const ya = Math.max(0, Math.floor(y0) + DY), yb = Math.min(S - 1, Math.ceil(y1) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x - DX, y - DY);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, nx, ny) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor((v + 0.12) * n * 0.92);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), r = Math.max(rx, ry);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v > 1) return "";
      return tone(ramp, u * ca - v * sa, u * sa + v * ca);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const below = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = below;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x) + DX, Math.round(y) + DY, c]);
  }
  function sparkle(x, y, r, c, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(f) {
    const a = f * Math.PI / 48 + 0.35;
    const sway = Math.sin(f * Math.PI / 24);
    function octa(cx, top, mid, bot, r, turn) {
      const q = [];
      for (let k = 0; k < 4; k++) {
        const t = turn + k * Math.PI / 2;
        q.push([cx + r * Math.cos(t), mid + r * 0.26 * Math.sin(t), Math.sin(t)]);
      }
      const edges = [];
      for (let k = 0; k < 4; k++) {
        const u = q[k], w = q[(k + 1) % 4];
        edges.push([[cx, top], u, u[2]], [u, [cx, bot], u[2]], [u, w, (u[2] + w[2]) / 2]);
      }
      edges.sort((m, n) => m[2] - n[2]);
      edges.forEach((e, i) => {
        const u = e[0], w = e[1], front = e[2] > -0.05;
        const paint = () => {
          line(u[0], u[1], w[0], w[1], front ? "8" : "6");
          if (r > 12) line(u[0] + 1, u[1], w[0] + 1, w[1], front ? "7" : "2");
          if (front) {
            const t = ((f + i * 7) % 24) / 24;
            const x = u[0] + (w[0] - u[0]) * t, y = u[1] + (w[1] - u[1]) * t;
            dot(x, y, "q");
            dot(x + (w[0] - u[0]) * 0.07, y + (w[1] - u[1]) * 0.07, "9");
          }
        };
        if (front) part(paint); else paint();
      });
      for (const u of [[cx, top], [cx, bot], ...q]) {
        dot(u[0], u[1], "p");
        dot(u[0] + 1, u[1], "o");
      }
    }
    const s = Math.round(sway);
    line(34, 3, 34, 10, "c");
    ell(34, 4, 2, 2, "bcde");
    // 内側の小さな八面体
    line(34, 9, 34, 17, "c");
    octa(34, 17, 27, 37, 10, -a * 2);
    octa(34, 9, 27, 45, 24, a);
    // 下がる飾り
    for (const k of [0, 2]) {
      const t = a + k * Math.PI / 2;
      const x = 34 + 24 * Math.cos(t), y = 27 + 24 * 0.26 * Math.sin(t);
      line(x, y + 1, x + s, y + 8, "c");
      octa(x + s, y + 8, y + 13, y + 18, 5, a * 2);
    }
    line(34, 45, 34 + s, 49, "c");
    octa(34 + s, 49, 55, 62, 9, -a);
    if (f % 16 < 6) sparkle(34, 9, f % 16 < 3 ? 2 : 1, "q");
    if ((f + 8) % 16 < 6) sparkle(34 + s, 62, 1, "q");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    mirror = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return himmeli_16bit;
},
function(){
const vibraphone_16bit = (() => {
  const S = 72;
  const DX = 2, DY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#7a4a12", n: "#b87a18", o: "#e8aa28", p: "#ffd447", q: "#fff3a6",
    s: "#9a8fa8", t: "#c9c1d4", u: "#e9e4ee", v: "#fbf7f2", W: "#ffffff",
    1: "#4a241c", 2: "#733828", 3: "#a0542c", 4: "#c97c3c", 5: "#e8ae66",
    6: "#9c6b30", 7: "#c8964a", 8: "#e6bd6c", 9: "#f8e09a",
    f: "#1d2a5e", g: "#2b4590", h: "#3a6cc4", i: "#5aa0e8", j: "#a8dcff",
    F: "#17452e", G: "#227242", H: "#3aa34e", I: "#74cc5c", J: "#c0ee8c",
    L: "#b4441a", M: "#e86a1c", N: "#ff9a2a", O: "#ffc44a",
    P: "#b86a52", Q: "#e09a74", R: "#ffc49a", S: "#ffe0bc",
    x: "#d8577a", y: "#ff8fa8", z: "#ffc4d0",
    A: "#2f2a3c", B: "#4c4860", C: "#747290", D: "#a3a5bc", E: "#d2d8e6"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let mirror = false;

  function flush() {
    const data = img.data;
    data.fill(0);
    const set = (x, y, c) => {
      const o = (y * S + (mirror ? S - 1 - x : x)) * 4, v = rgb[c];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) set(x, y, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) set(x, y, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function dot(x, y, c) {
    x = Math.round(x) + DX; y = Math.round(y) + DY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0) + DX), xb = Math.min(S - 1, Math.ceil(x1) + DX);
    const ya = Math.max(0, Math.floor(y0) + DY), yb = Math.min(S - 1, Math.ceil(y1) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x - DX, y - DY);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, nx, ny) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor((v + 0.12) * n * 0.92);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), r = Math.max(rx, ry);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v > 1) return "";
      return tone(ramp, u * ca - v * sa, u * sa + v * ca);
    });
  }
  function path(pts, ramp) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of pts) {
      x0 = Math.min(x0, q[0] - q[2]); y0 = Math.min(y0, q[1] - q[2]);
      x1 = Math.max(x1, q[0] + q[2]); y1 = Math.max(y1, q[1] + q[2]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (const q of pts) {
        const u = (x - q[0]) / q[2], v = (y - q[1]) / q[2], d = u * u + v * v;
        if (d < best) { best = d; nx = u; ny = v; }
      }
      return best <= 1 ? tone(ramp, nx, ny) : "";
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r0 + (r1 - r0) * t]);
    }
    path(pts, ramp);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function part(fn) {
    const below = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = below;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x) + DX, Math.round(y) + DY, c]);
  }
  function sparkle(x, y, r, c, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function ease(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const order = [1, 5, 2, 6, 0, 4, 3, 7];
    const step = Math.floor(f / 6), t = f % 6;
    const hit = order[step % 8];
    // 脚と枠
    part(() => {
      tube(9, 36, 7, 58, 1.8, 1.8, "ABCDE");
      tube(59, 34, 61, 58, 1.8, 1.8, "ABCDE");
      tube(8, 54, 60, 54, 1.2, 1.2, "ABCD");
      ell(8, 60, 3, 3, "ABC"); ell(60, 60, 3, 3, "ABC");
      dot(7, 59, "E"); dot(59, 59, "E");
    });
    // 共鳴管
    for (let i = 0; i < 8; i++) {
      part(() => {
        const x = 10 + i * 6, len = 52 - i * 2;
        rect(x, 40, 5, len - 40, (px) => px === x ? "o" : px === x + 1 ? "q" : px < x + 4 ? "n" : "m");
        rect(x + 1, len, 3, 1, "n");
      });
    }
    part(() => { rect(7, 39, 55, 4, "3"); rect(7, 39, 55, 1, "5"); rect(7, 42, 55, 1, "2"); });
    // 音板
    for (let i = 0; i < 8; i++) {
      part(() => {
        const x = 9 + i * 6.3 | 0, top = 24 + Math.floor(i * 0.7);
        const glow = i === hit && t < 5;
        const h = 41 - top - Math.floor(i * 0.3);
        rect(x, top, 5, h, (px, py) => {
          if (glow) return px === x ? "W" : px === x + 4 ? "i" : (py - top) % 5 === t % 5 ? "W" : "j";
          return px === x ? "W" : px === x + 4 ? "C" : px === x + 3 ? "D" : "E";
        });
        dot(x + 2, top + 2, "B"); dot(x + 2, top + h - 3, "B");
      });
    }
    const bx = (9 + hit * 6.3 | 0) + 2;
    if (t < 5) {
      const r = 4 + t * 2;
      for (let k = -5; k <= 5; k++) {
        const an = -Math.PI / 2 + k * 0.17;
        glint(bx + r * Math.cos(an), 29 + r * Math.sin(an), t < 2 ? "W" : "j");
      }
      if (t < 2) sparkle(bx, 29, 3, "q");
    }
    // 撥
    for (let side = 0; side < 2; side++) {
      const mine = step % 2 === side;
      const now = order[(mine ? step : step + 1) % 8];
      const prev = order[(mine ? step + 6 : step + 7) % 8];
      const m = mine ? 1 : ease(t / 5);
      const x = (9 + prev * 6.3) + (now - prev) * 6.3 * m + 2;
      const lift = mine ? [0, 3, 7, 10, 11, 11][t] : [11, 12, 11, 9, 6, 3][t];
      const hy = 30 - lift;
      const hx = side ? 57 : 11;
      part(() => {
        tube(hx, 6, x, hy, 1, 1, "345");
        ell(x, hy, 3.4, 3.4, side ? "fghij" : "abcde");
        ell(hx, 6, 2, 2, "12345");
      });
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    mirror = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return vibraphone_16bit;
},
function(){
const kora_harp_16bit = (() => {
  const S = 72;
  const DX = 2, DY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#7a4a12", n: "#b87a18", o: "#e8aa28", p: "#ffd447", q: "#fff3a6",
    s: "#9a8fa8", t: "#c9c1d4", u: "#e9e4ee", v: "#fbf7f2", W: "#ffffff",
    1: "#4a241c", 2: "#733828", 3: "#a0542c", 4: "#c97c3c", 5: "#e8ae66",
    6: "#9c6b30", 7: "#c8964a", 8: "#e6bd6c", 9: "#f8e09a",
    f: "#1d2a5e", g: "#2b4590", h: "#3a6cc4", i: "#5aa0e8", j: "#a8dcff",
    F: "#17452e", G: "#227242", H: "#3aa34e", I: "#74cc5c", J: "#c0ee8c",
    L: "#b4441a", M: "#e86a1c", N: "#ff9a2a", O: "#ffc44a",
    P: "#b86a52", Q: "#e09a74", R: "#ffc49a", S: "#ffe0bc",
    x: "#d8577a", y: "#ff8fa8", z: "#ffc4d0",
    A: "#2f2a3c", B: "#4c4860", C: "#747290", D: "#a3a5bc", E: "#d2d8e6"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let mirror = false;

  function flush() {
    const data = img.data;
    data.fill(0);
    const set = (x, y, c) => {
      const o = (y * S + (mirror ? S - 1 - x : x)) * 4, v = rgb[c];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) set(x, y, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) set(x, y, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function dot(x, y, c) {
    x = Math.round(x) + DX; y = Math.round(y) + DY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0) + DX), xb = Math.min(S - 1, Math.ceil(x1) + DX);
    const ya = Math.max(0, Math.floor(y0) + DY), yb = Math.min(S - 1, Math.ceil(y1) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x - DX, y - DY);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, nx, ny) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor((v + 0.12) * n * 0.92);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), r = Math.max(rx, ry);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v > 1) return "";
      return tone(ramp, u * ca - v * sa, u * sa + v * ca);
    });
  }
  function path(pts, ramp) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of pts) {
      x0 = Math.min(x0, q[0] - q[2]); y0 = Math.min(y0, q[1] - q[2]);
      x1 = Math.max(x1, q[0] + q[2]); y1 = Math.max(y1, q[1] + q[2]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (const q of pts) {
        const u = (x - q[0]) / q[2], v = (y - q[1]) / q[2], d = u * u + v * v;
        if (d < best) { best = d; nx = u; ny = v; }
      }
      return best <= 1 ? tone(ramp, nx, ny) : "";
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r0 + (r1 - r0) * t]);
    }
    path(pts, ramp);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const below = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = below;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x) + DX, Math.round(y) + DY, c]);
  }
  function sparkle(x, y, r, c, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(f) {
    const step = Math.floor(f / 4) % 8, t = f % 4;
    const order = [0, 4, 1, 5, 2, 6, 3, 7];
    const act = order[step];
    // 持ち手
    part(() => {
      tube(17, 22, 20, 46, 2, 2, "12345");
      tube(51, 22, 48, 46, 2, 2, "12345");
      ell(17, 22, 2.8, 2.8, "2345"); ell(51, 22, 2.8, 2.8, "2345");
    });
    // 瓢箪の胴
    part(() => {
      ell(34, 46, 22, 17, "12345");
    });
    part(() => {
      ell(34, 45, 17, 13.5, "6789");
      for (const q of [[25, 40], [43, 52], [41, 38], [24, 50]]) { dot(q[0], q[1], "7"); dot(q[0] + 1, q[1], "7"); }
      ell(43, 46, 3, 3, "1");
    });
    for (let k = 0; k < 22; k++) {
      const a = k * Math.PI * 2 / 22;
      const x = 34 + 19 * Math.cos(a), y = 45.5 + 15 * Math.sin(a);
      dot(x, y, "q"); dot(x + 1, y + 1, "m");
    }
    // 棹
    part(() => {
      tube(34, 6, 34, 34, 2.2, 2.6, "12345");
      ell(34, 6, 3.4, 3.4, "2345");
      for (let y = 10; y < 30; y += 4) { rect(31, y, 7, 2, "c"); rect(31, y, 3, 1, "e"); }
    });
    // 駒
    part(() => { rect(30, 40, 9, 16, "3"); rect(30, 40, 2, 16, "5"); rect(37, 40, 2, 16, "2"); });
    // 二列の弦
    for (let i = 0; i < 8; i++) {
      const side = i < 4 ? -1 : 1, n = i % 4;
      const x0 = 34 + side * 3, y0 = 9 + n * 5;
      const x1 = 34 + side * (15 - n * 3.4), y1 = 42 + n * 3;
      const on = i === act;
      const mx = (x0 + x1) / 2 + (on ? (t % 2 ? 1 : -1) : 0), my = (y0 + y1) / 2;
      const col = on ? "q" : side < 0 ? "v" : "E";
      line(x0, y0, mx, my, col);
      line(mx, my, x1, y1, col);
      dot(x1, y1, "m"); dot(x1, y1 + 1, "1");
      dot(x0, y0, "p");
      if (on) sparkle(Math.round(mx), Math.round(my), t < 2 ? 2 : 1, "p");
    }
    // こぼれる金色の音の粒
    for (let k = 0; k < 6; k++) {
      const s = (step + 8 - k) % 8, age = k * 4 + t;
      const i = order[s], side = i < 4 ? -1 : 1;
      const x = 34 + side * (10 + age * 0.7) + Math.round(Math.sin(age * 0.6));
      const y = 16 + (i % 4) * 5 + age * 0.9;
      if (age > 1 && age < 22) {
        glint(x, y, "p"); glint(x + 1, y, "o"); glint(x, y - 1, "q"); glint(x + 1, y - 1, "p");
        glint(x - 1, y, "K"); glint(x + 2, y, "K"); glint(x, y + 1, "K"); glint(x, y - 2, "K");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    mirror = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return kora_harp_16bit;
},
function(){
const duduk_16bit = (() => {
  const S = 68;
  const DX = 0, DY = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#7a4a12", n: "#b87a18", o: "#e8aa28", p: "#ffd447", q: "#fff3a6",
    s: "#9a8fa8", t: "#c9c1d4", u: "#e9e4ee", v: "#fbf7f2", W: "#ffffff",
    1: "#4a241c", 2: "#733828", 3: "#a0542c", 4: "#c97c3c", 5: "#e8ae66",
    6: "#9c6b30", 7: "#c8964a", 8: "#e6bd6c", 9: "#f8e09a",
    f: "#1d2a5e", g: "#2b4590", h: "#3a6cc4", i: "#5aa0e8", j: "#a8dcff",
    F: "#17452e", G: "#227242", H: "#3aa34e", I: "#74cc5c", J: "#c0ee8c",
    L: "#b4441a", M: "#e86a1c", N: "#ff9a2a", O: "#ffc44a",
    P: "#b86a52", Q: "#e09a74", R: "#ffc49a", S: "#ffe0bc",
    x: "#d8577a", y: "#ff8fa8", z: "#ffc4d0",
    A: "#2f2a3c", B: "#4c4860", C: "#747290", D: "#a3a5bc", E: "#d2d8e6"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let mirror = false;

  function flush() {
    const data = img.data;
    data.fill(0);
    const set = (x, y, c) => {
      const o = (y * S + (mirror ? S - 1 - x : x)) * 4, v = rgb[c];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) set(x, y, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) set(x, y, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function dot(x, y, c) {
    x = Math.round(x) + DX; y = Math.round(y) + DY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0) + DX), xb = Math.min(S - 1, Math.ceil(x1) + DX);
    const ya = Math.max(0, Math.floor(y0) + DY), yb = Math.min(S - 1, Math.ceil(y1) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x - DX, y - DY);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, nx, ny) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor((v + 0.12) * n * 0.92);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function path(pts, ramp) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of pts) {
      x0 = Math.min(x0, q[0] - q[2]); y0 = Math.min(y0, q[1] - q[2]);
      x1 = Math.max(x1, q[0] + q[2]); y1 = Math.max(y1, q[1] + q[2]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (const q of pts) {
        const u = (x - q[0]) / q[2], v = (y - q[1]) / q[2], d = u * u + v * v;
        if (d < best) { best = d; nx = u; ny = v; }
      }
      return best <= 1 ? tone(ramp, nx, ny) : "";
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r0 + (r1 - r0) * t]);
    }
    path(pts, ramp);
  }
  function poly(p, c) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const py = y + 0.01, px = x + 0.01;
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : "";
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function remap(fn) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y * S + x];
        if (c) g[y * S + x] = fn(c, x - DX, y - DY);
      }
    }
  }
  function part(fn) {
    const below = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = below;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x) + DX, Math.round(y) + DY, c]);
  }

  function scene(f) {
    const ux = 0.7071, uy = 0.7071;
    // 管
    part(() => {
      tube(20, 20, 56, 56, 4.6, 4.6, "12345");
      remap((c, x, y) => ((x - y + 40) % 5 === 0 && (x + y) % 9 < 5 && c !== "1") ? "2" : c);
    });
    // 管の飾り輪と先端
    for (const d of [1, 49]) {
      part(() => {
        const x = 20 + ux * d, y = 20 + uy * d;
        tube(x - 3.4, y + 3.4, x + 3.4, y - 3.4, 1.7, 1.7, "mnopq");
      });
    }
    // 葦の吹き口
    part(() => {
      poly([[5, 13], [13, 5], [16, 9], [21, 17], [17, 21], [9, 16]], (x, y) => x - y > 0 ? "7" : x - y > -5 ? "8" : "9");
      line(8, 11, 17, 19, "6"); line(11, 8, 19, 17, "6");
      line(6, 12, 12, 6, "6");
    });
    part(() => { tube(12, 17, 17, 12, 1.4, 1.4, "234"); });
    // 指穴
    const step = Math.floor(f / 3) % 16;
    const closed = step <= 7 ? step : 15 - step;
    for (let k = 0; k < 7; k++) {
      const d = 12 + k * 5.6;
      const x = Math.round(20 + ux * d), y = Math.round(20 + uy * d);
      if (k < closed) {
        part(() => {
          tube(x, y, x - 3, y + 3, 1.7, 2, "PQRS");
          dot(x - 1, y - 1, "S");
        });
      } else {
        rect(x - 1, y - 1, 3, 3, "K");
        dot(x, y, "1"); dot(x + 1, y + 2, "5");
      }
    }
    // やわらかな音の波
    for (let w = 0; w < 3; w++) {
      const r = 5 + ((f + w * 8) % 24) * 0.95;
      const col = ["i", "h", "y"][w];
      for (let k = -30; k <= 30; k++) {
        const an = -Math.PI / 4 + k * 0.026;
        const rr = r + Math.sin(k * 0.45 + f * 0.5) * 1.1;
        const x = 33 + rr * Math.cos(an) + 1, y = 33 + rr * Math.sin(an) - 1;
        glint(x, y, col);
        glint(x - 1, y + 1, r < 18 ? "j" : col);
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    mirror = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return duduk_16bit;
},
function(){
const slide_whistle_16bit = (() => {
  const S = 72;
  const DX = 2, DY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#7a4a12", n: "#b87a18", o: "#e8aa28", p: "#ffd447", q: "#fff3a6",
    s: "#9a8fa8", t: "#c9c1d4", u: "#e9e4ee", v: "#fbf7f2", W: "#ffffff",
    1: "#4a241c", 2: "#733828", 3: "#a0542c", 4: "#c97c3c", 5: "#e8ae66",
    6: "#9c6b30", 7: "#c8964a", 8: "#e6bd6c", 9: "#f8e09a",
    f: "#1d2a5e", g: "#2b4590", h: "#3a6cc4", i: "#5aa0e8", j: "#a8dcff",
    F: "#17452e", G: "#227242", H: "#3aa34e", I: "#74cc5c", J: "#c0ee8c",
    L: "#b4441a", M: "#e86a1c", N: "#ff9a2a", O: "#ffc44a",
    P: "#b86a52", Q: "#e09a74", R: "#ffc49a", S: "#ffe0bc",
    x: "#d8577a", y: "#ff8fa8", z: "#ffc4d0",
    A: "#2f2a3c", B: "#4c4860", C: "#747290", D: "#a3a5bc", E: "#d2d8e6"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let mirror = false;

  function flush() {
    const data = img.data;
    data.fill(0);
    const set = (x, y, c) => {
      const o = (y * S + (mirror ? S - 1 - x : x)) * 4, v = rgb[c];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) set(x, y, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) set(x, y, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function dot(x, y, c) {
    x = Math.round(x) + DX; y = Math.round(y) + DY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0) + DX), xb = Math.min(S - 1, Math.ceil(x1) + DX);
    const ya = Math.max(0, Math.floor(y0) + DY), yb = Math.min(S - 1, Math.ceil(y1) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x - DX, y - DY);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, nx, ny) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor((v + 0.12) * n * 0.92);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), r = Math.max(rx, ry);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v > 1) return "";
      return tone(ramp, u * ca - v * sa, u * sa + v * ca);
    });
  }
  function path(pts, ramp) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of pts) {
      x0 = Math.min(x0, q[0] - q[2]); y0 = Math.min(y0, q[1] - q[2]);
      x1 = Math.max(x1, q[0] + q[2]); y1 = Math.max(y1, q[1] + q[2]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (const q of pts) {
        const u = (x - q[0]) / q[2], v = (y - q[1]) / q[2], d = u * u + v * v;
        if (d < best) { best = d; nx = u; ny = v; }
      }
      return best <= 1 ? tone(ramp, nx, ny) : "";
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r0 + (r1 - r0) * t]);
    }
    path(pts, ramp);
  }
  function poly(p, c) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const py = y + 0.01, px = x + 0.01;
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : "";
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const below = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = below;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x) + DX, Math.round(y) + DY, c]);
  }
  function sparkle(x, y, r, c, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(f) {
    const t = f / 48;
    const pull = (1 - Math.cos(t * Math.PI * 4)) / 2;
    const end = Math.round(49 + pull * 11);
    // 引き棒
    part(() => {
      tube(38, 42, end, 42, 1.8, 1.8, "BCDEW");
    });
    part(() => {
      const pts = [];
      for (let k = 0; k <= 40; k++) {
        const a = k * Math.PI * 2 / 40;
        pts.push([end + 2 + 2.6 * Math.cos(a), 42 + 4.6 * Math.sin(a), 1.4]);
      }
      path(pts, "CDEW");
    });
    // 赤い筒
    part(() => {
      rect(14, 35, 28, 15, (x, y) => "edddcccccbbbbaa"[y - 35]);
      rect(17, 37, 22, 1, "e");
    });
    part(() => { rect(39, 33, 5, 19, (x, y) => y < 37 ? "W" : y < 43 ? "E" : y < 48 ? "D" : "C"); });
    part(() => { rect(24, 34, 3, 17, (x, y) => y < 39 ? "q" : y < 46 ? "p" : "n"); });
    // 歌口
    part(() => {
      poly([[5, 40], [14, 35], [14, 50], [5, 46]], (x, y) => y < 40 ? "B" : y < 45 ? "A" : "K");
      rect(6, 40, 8, 1, "C");
      rect(12, 35, 3, 15, (x, y) => y < 40 ? "E" : y < 46 ? "D" : "C");
    });
    part(() => { poly([[29, 35], [35, 35], [35, 39], [32, 39]], "1"); line(29, 35, 34, 35, "K"); });
    // 音符（棒を引くと下がり、押すと上がる）
    const ny = 12 + Math.round(pull * 13);
    const note = (x, y, col, hi) => {
      part(() => {
        ell(x, y + 7, 3.2, 2.6, col, -0.3);
        rect(x + 2, y - 2, 2, 9, col[1]);
        poly([[x + 3, y - 2], [x + 9, y + 1], [x + 8, y + 5], [x + 4, y + 2]], col[1]);
        dot(x - 1, y + 6, hi);
      });
    };
    note(18, ny, "fghi", "j");
    note(35, ny - 4 + Math.round(Math.sin(f * Math.PI / 6)), "abcd", "e");
    note(51, ny + 1, "FGHI", "J");
    // 出口の風
    for (let k = 0; k < 3; k++) {
      const d = (f + k * 4) % 12;
      glint(10 + d * 0.3, 32 - d * 0.8, "j");
      glint(11 + d * 0.3, 32 - d * 0.8, "i");
    }
    if (f % 12 < 6) sparkle(20, 37, 1, "z");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    mirror = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return slide_whistle_16bit;
},
function(){
const tippe_top_16bit = (() => {
  const S = 68;
  const DX = 0, DY = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#7a4a12", n: "#b87a18", o: "#e8aa28", p: "#ffd447", q: "#fff3a6",
    s: "#9a8fa8", t: "#c9c1d4", u: "#e9e4ee", v: "#fbf7f2", W: "#ffffff",
    1: "#4a241c", 2: "#733828", 3: "#a0542c", 4: "#c97c3c", 5: "#e8ae66",
    6: "#9c6b30", 7: "#c8964a", 8: "#e6bd6c", 9: "#f8e09a",
    f: "#1d2a5e", g: "#2b4590", h: "#3a6cc4", i: "#5aa0e8", j: "#a8dcff",
    F: "#17452e", G: "#227242", H: "#3aa34e", I: "#74cc5c", J: "#c0ee8c",
    L: "#b4441a", M: "#e86a1c", N: "#ff9a2a", O: "#ffc44a",
    P: "#b86a52", Q: "#e09a74", R: "#ffc49a", S: "#ffe0bc",
    x: "#d8577a", y: "#ff8fa8", z: "#ffc4d0",
    A: "#2f2a3c", B: "#4c4860", C: "#747290", D: "#a3a5bc", E: "#d2d8e6"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let mirror = false;

  function flush() {
    const data = img.data;
    data.fill(0);
    const set = (x, y, c) => {
      const o = (y * S + (mirror ? S - 1 - x : x)) * 4, v = rgb[c];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) set(x, y, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) set(x, y, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function dot(x, y, c) {
    x = Math.round(x) + DX; y = Math.round(y) + DY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0) + DX), xb = Math.min(S - 1, Math.ceil(x1) + DX);
    const ya = Math.max(0, Math.floor(y0) + DY), yb = Math.min(S - 1, Math.ceil(y1) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x - DX, y - DY);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, nx, ny) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor((v + 0.12) * n * 0.92);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), r = Math.max(rx, ry);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v > 1) return "";
      return tone(ramp, u * ca - v * sa, u * sa + v * ca);
    });
  }
  function path(pts, ramp) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of pts) {
      x0 = Math.min(x0, q[0] - q[2]); y0 = Math.min(y0, q[1] - q[2]);
      x1 = Math.max(x1, q[0] + q[2]); y1 = Math.max(y1, q[1] + q[2]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (const q of pts) {
        const u = (x - q[0]) / q[2], v = (y - q[1]) / q[2], d = u * u + v * v;
        if (d < best) { best = d; nx = u; ny = v; }
      }
      return best <= 1 ? tone(ramp, nx, ny) : "";
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r0 + (r1 - r0) * t]);
    }
    path(pts, ramp);
  }
  function part(fn) {
    const below = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = below;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x) + DX, Math.round(y) + DY, c]);
  }
  function sparkle(x, y, r, c, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function ease(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    let k;
    if (f < 12) k = 0;
    else if (f < 22) k = ease((f - 12) / 10);
    else if (f < 36) k = 1;
    else if (f < 46) k = 1 - ease((f - 36) / 10);
    else k = 0;
    const th = k * Math.PI;
    const wob = (k === 0 || k === 1) ? Math.sin(f * Math.PI / 3) * 0.07 : 0;
    const ang = th + wob;
    const ax = Math.sin(ang), ay = -Math.cos(ang);
    const cx = 34 + Math.round(wob * 14), cy = Math.round(38 - 8 * k - Math.sin(th) * 2);
    // 影
    ell(34, 61, 12 + Math.round(5 * (1 - k)), 2, "B");
    // 軸
    part(() => {
      tube(cx + ax * 8, cy + ay * 8, cx + ax * 23, cy + ay * 23, 3.4, 3.2, "23459");
      ell(cx + ax * 23, cy + ay * 23, 3.6, 3.6, "23459");
    });
    // 丸い胴
    part(() => {
      area(cx - 20, cy - 20, cx + 20, cy + 20, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const u = dx * ax + dy * ay, v = dx * -ay + dy * ax;
        if (u > 11 || dx * dx + dy * dy > 19 * 19) return "";
        const nx = dx / 19.5, ny = dy / 19.5;
        const lon = Math.asin(Math.max(-1, Math.min(1, v / Math.max(1, Math.sqrt(361 - u * u)))));
        const sector = ((Math.floor((lon + f * Math.PI / 12) / (Math.PI / 4)) % 2) + 2) % 2;
        let red;
        if (u > 7) red = true;
        else if (u > 2) red = false;
        else if (u > -5) red = true;
        else if (u > -12) red = sector === 0;
        else red = false;
        if (u > -1.5 && u < -0.5) return tone("mnopq", nx, ny);
        return tone(red ? "abcde" : "stuvW", nx, ny);
      });
    });
    // つや
    ell(cx - 9, cy - 9, 3, 2, "W", -0.7);
    dot(cx - 11, cy - 4, "W");
    // 回転の筋
    const spin = f * Math.PI / 8;
    for (let s = 0; s < 3; s++) {
      const a0 = spin + s * Math.PI * 2 / 3;
      for (let j = 0; j < 12; j++) {
        const a = a0 + j * 0.09;
        const x = cx + 26 * Math.cos(a), y = cy + 3 + 9 * Math.sin(a) + s * 4 - 4;
        if (Math.hypot(x - cx, y - cy) > 20.5) glint(x, y, j > 7 ? "i" : "j");
      }
    }
    if (f >= 23 && f < 31) sparkle(52, 15, f < 27 ? 3 : 1, "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    mirror = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return tippe_top_16bit;
},
function(){
const karakuri_tea_doll_16bit = (() => {
  const S = 72;
  const DX = 2, DY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#7a4a12", n: "#b87a18", o: "#e8aa28", p: "#ffd447", q: "#fff3a6",
    s: "#9a8fa8", t: "#c9c1d4", u: "#e9e4ee", v: "#fbf7f2", W: "#ffffff",
    1: "#4a241c", 2: "#733828", 3: "#a0542c", 4: "#c97c3c", 5: "#e8ae66",
    6: "#9c6b30", 7: "#c8964a", 8: "#e6bd6c", 9: "#f8e09a",
    f: "#1d2a5e", g: "#2b4590", h: "#3a6cc4", i: "#5aa0e8", j: "#a8dcff",
    F: "#17452e", G: "#227242", H: "#3aa34e", I: "#74cc5c", J: "#c0ee8c",
    L: "#b4441a", M: "#e86a1c", N: "#ff9a2a", O: "#ffc44a",
    P: "#b86a52", Q: "#e09a74", R: "#ffc49a", S: "#ffe0bc",
    x: "#d8577a", y: "#ff8fa8", z: "#ffc4d0",
    A: "#2f2a3c", B: "#4c4860", C: "#747290", D: "#a3a5bc", E: "#d2d8e6"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let mirror = false;

  function flush() {
    const data = img.data;
    data.fill(0);
    const set = (x, y, c) => {
      const o = (y * S + (mirror ? S - 1 - x : x)) * 4, v = rgb[c];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) set(x, y, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) set(x, y, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function dot(x, y, c) {
    x = Math.round(x) + DX; y = Math.round(y) + DY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0) + DX), xb = Math.min(S - 1, Math.ceil(x1) + DX);
    const ya = Math.max(0, Math.floor(y0) + DY), yb = Math.min(S - 1, Math.ceil(y1) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x - DX, y - DY);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, nx, ny) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor((v + 0.12) * n * 0.92);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), r = Math.max(rx, ry);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v > 1) return "";
      return tone(ramp, u * ca - v * sa, u * sa + v * ca);
    });
  }
  function path(pts, ramp) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of pts) {
      x0 = Math.min(x0, q[0] - q[2]); y0 = Math.min(y0, q[1] - q[2]);
      x1 = Math.max(x1, q[0] + q[2]); y1 = Math.max(y1, q[1] + q[2]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (const q of pts) {
        const u = (x - q[0]) / q[2], v = (y - q[1]) / q[2], d = u * u + v * v;
        if (d < best) { best = d; nx = u; ny = v; }
      }
      return best <= 1 ? tone(ramp, nx, ny) : "";
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r0 + (r1 - r0) * t]);
    }
    path(pts, ramp);
  }
  function poly(p, c) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const py = y + 0.01, px = x + 0.01;
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : "";
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const below = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = below;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x) + DX, Math.round(y) + DY, c]);
  }

  function scene(f) {
    const half = f % 24, back = f >= 24;
    mirror = back;
    const walking = half < 16;
    const x = walking ? Math.round(half / 16 * 6) - 3 : 3;
    const bow = walking ? 0 : [1, 3, 5, 6, 6, 5, 3, 1][half - 16];
    const stp = walking ? [0, 1, 2, 1, 0, -1, -2, -1][half % 8] : 0;
    const bob = walking && half % 4 >= 2 ? 1 : 0;
    const ox = 30 + x;
    // 足
    part(() => { ell(ox - 6 - stp, 59, 5, 2.6, "stuvW"); ell(ox + 6 + stp, 60, 5.5, 2.6, "stuvW"); });
    // 袴と胴
    part(() => {
      poly([[ox - 9, 41], [ox + 9, 41], [ox + 14, 58], [ox - 14, 58]], (px) => {
        const u = px - ox;
        return (u + 30) % 6 === 0 ? "f" : u < -6 ? "i" : u < 4 ? "h" : "g";
      });
    });
    const bx = ox + Math.floor(bow / 2), by = bob + Math.floor(bow / 2);
    part(() => {
      poly([[bx - 9, 28 + by], [bx + 8, 28 + by], [bx + 11, 44], [bx - 10, 44]], (px) => px - bx < -4 ? "d" : px - bx < 4 ? "c" : "b");
      poly([[bx - 2, 29 + by], [bx + 4, 29 + by], [bx + 2, 36 + by]], "v");
      for (const q of [[-6, 33], [-7, 38], [6, 37]]) { dot(bx + q[0], q[1] + by, "p"); dot(bx + q[0] + 1, q[1] + by, "q"); }
    });
    part(() => { rect(bx - 10, 41, 21, 4, "o"); rect(bx - 10, 41, 21, 1, "q"); rect(bx - 10, 44, 21, 1, "n"); });
    // 頭
    const hx = ox + 1 + bow, hy = 18 + bob + bow;
    part(() => {
      ell(hx - 1, hy - 1, 13, 12.5, "AABC");
      ell(hx - 2, hy - 13, 3.5, 3.5, "AABC");
    });
    part(() => {
      ell(hx + 3, hy + 2, 9.5, 9, "QRSSv");
    });
    part(() => {
      poly([[hx - 8, hy - 8], [hx + 10, hy - 8], [hx + 12, hy - 3], [hx + 9, hy - 4], [hx + 3, hy - 3], [hx - 3, hy - 4], [hx - 8, hy + 1]], "A");
      ell(hx - 7, hy + 3, 3.5, 7, "AAB");
    });
    line(hx - 6, hy - 9, hx + 2, hy - 10, "C");
    rect(hx - 4, hy - 13, 4, 1, "c");
    const blink = walking ? f % 16 === 9 : bow >= 5;
    for (const ex of [hx + 1, hx + 8]) {
      if (blink) { rect(ex - 1, hy + 2, 3, 1, "K"); }
      else { rect(ex, hy, 2, 4, "K"); dot(ex, hy, "W"); }
    }
    rect(hx - 1, hy + 5, 2, 2, "y"); rect(hx + 9, hy + 5, 2, 2, "y");
    dot(hx + 4, hy + 7, "c"); dot(hx + 5, hy + 7, "c");
    // 盆と茶碗
    const ty = 39 + by;
    part(() => {
      tube(bx - 2, 32 + by, bx + 10, ty - 1, 3.6, 3, "abcd");
    });
    part(() => { rect(bx + 6, ty, 20, 3, "2"); rect(bx + 6, ty, 20, 1, "4"); rect(bx + 6, ty - 1, 2, 2, "3"); rect(bx + 24, ty - 1, 2, 2, "3"); });
    part(() => {
      poly([[bx + 12, ty - 8], [bx + 23, ty - 8], [bx + 21, ty - 1], [bx + 14, ty - 1]], (px) => px < bx + 15 ? "J" : px < bx + 20 ? "H" : "G");
      rect(bx + 13, ty - 8, 9, 1, "v");
      rect(bx + 14, ty - 7, 7, 1, "8");
    });
    part(() => { ell(bx + 10, ty, 3, 2.4, "PQRS"); });
    // 湯気
    for (let s = 0; s < 2; s++) {
      for (let k = 0; k < 8; k++) {
        const y = ty - 10 - k;
        if ((k + f + s * 4) % 8 < 6) glint(bx + 15 + s * 5 + Math.round(Math.sin((k + f) * 0.7 + s * 2) * 1.4), y, "E");
      }
    }
    // 足元の動き
    if (walking && half % 4 < 2) { line(ox - 22, 60, ox - 18, 60, "D"); line(ox - 20, 56, ox - 17, 56, "D"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    mirror = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return karakuri_tea_doll_16bit;
},
function(){
const sarubobo_16bit = (() => {
  const S = 72;
  const DX = 2, DY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#7a4a12", n: "#b87a18", o: "#e8aa28", p: "#ffd447", q: "#fff3a6",
    s: "#9a8fa8", t: "#c9c1d4", u: "#e9e4ee", v: "#fbf7f2", W: "#ffffff",
    1: "#4a241c", 2: "#733828", 3: "#a0542c", 4: "#c97c3c", 5: "#e8ae66",
    6: "#9c6b30", 7: "#c8964a", 8: "#e6bd6c", 9: "#f8e09a",
    f: "#1d2a5e", g: "#2b4590", h: "#3a6cc4", i: "#5aa0e8", j: "#a8dcff",
    F: "#17452e", G: "#227242", H: "#3aa34e", I: "#74cc5c", J: "#c0ee8c",
    L: "#b4441a", M: "#e86a1c", N: "#ff9a2a", O: "#ffc44a",
    P: "#b86a52", Q: "#e09a74", R: "#ffc49a", S: "#ffe0bc",
    x: "#d8577a", y: "#ff8fa8", z: "#ffc4d0",
    A: "#2f2a3c", B: "#4c4860", C: "#747290", D: "#a3a5bc", E: "#d2d8e6"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let mirror = false;

  function flush() {
    const data = img.data;
    data.fill(0);
    const set = (x, y, c) => {
      const o = (y * S + (mirror ? S - 1 - x : x)) * 4, v = rgb[c];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) set(x, y, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) set(x, y, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function dot(x, y, c) {
    x = Math.round(x) + DX; y = Math.round(y) + DY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0) + DX), xb = Math.min(S - 1, Math.ceil(x1) + DX);
    const ya = Math.max(0, Math.floor(y0) + DY), yb = Math.min(S - 1, Math.ceil(y1) + DY);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x - DX, y - DY);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, nx, ny) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = Math.floor((v + 0.12) * n * 0.92);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), r = Math.max(rx, ry);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v > 1) return "";
      return tone(ramp, u * ca - v * sa, u * sa + v * ca);
    });
  }
  function path(pts, ramp) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of pts) {
      x0 = Math.min(x0, q[0] - q[2]); y0 = Math.min(y0, q[1] - q[2]);
      x1 = Math.max(x1, q[0] + q[2]); y1 = Math.max(y1, q[1] + q[2]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (const q of pts) {
        const u = (x - q[0]) / q[2], v = (y - q[1]) / q[2], d = u * u + v * v;
        if (d < best) { best = d; nx = u; ny = v; }
      }
      return best <= 1 ? tone(ramp, nx, ny) : "";
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r0 + (r1 - r0) * t]);
    }
    path(pts, ramp);
  }
  function poly(p, c) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const py = y + 0.01, px = x + 0.01;
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : "";
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const below = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = below;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x) + DX, Math.round(y) + DY, c]);
  }
  function sparkle(x, y, r, c, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(f) {
    const yaw = f * Math.PI * 2 / 48;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const front = c > -0.05;
    const wd = 0.55 + 0.45 * Math.abs(c);
    const sw = Math.sin(f * Math.PI / 12) * 2.5;
    const ox = 34 + Math.round(sw);
    const X = (u) => ox + u * wd;
    // 紐
    line(34, 3, ox, 13, "p");
    line(35, 3, ox + 1, 13, "n");
    ell(34, 4, 2.2, 2.2, "mnop");
    // 手足
    for (const side of [-1, 1]) {
      part(() => {
        tube(X(side * 7), 37, X(side * 22), 29, 5, 2.6, "abcde");
        ell(X(side * 22), 29, 2.6, 2.6, "bcde");
      });
      part(() => {
        tube(X(side * 7), 48, X(side * 18), 59, 5.6, 3, "abcde");
        ell(X(side * 18), 59, 3, 3, "bcde");
      });
    }
    // 胴
    part(() => { ell(ox, 43, 12 * wd + 1, 12, "abcde"); });
    // 腹掛け／背中の結び
    if (front) {
      const m = ox + s * 6;
      part(() => {
        poly([[m - 6 * wd, 36], [m + 6 * wd, 36], [m + 10 * wd, 49], [m, 56], [m - 10 * wd, 49]], (x, y) => x - m < -3 ? "B" : y > 50 ? "K" : "A");
      });
      line(m - 6 * wd, 38, m, 36, "C");
      for (let k = -2; k <= 2; k++) dot(m + k, 46 + (k === 0 ? 0 : 0), "p");
      line(m, 43, m, 49, "p");
      dot(m - 1, 45, "q"); dot(m + 1, 47, "o");
    } else {
      const m = ox - s * 6;
      line(X(-11), 40, X(11), 40, "A");
      line(X(-11), 41, X(11), 41, "B");
      part(() => {
        ell(m - 3, 40, 3.4, 2.4, "ABC"); ell(m + 3, 40, 3.4, 2.4, "ABC");
        tube(m - 1, 42, m - 5, 49, 1.3, 1.3, "AB"); tube(m + 1, 42, m + 5, 49, 1.3, 1.3, "AB");
      });
    }
    // 頭（顔はない）
    part(() => { ell(ox, 23, 14 * (0.85 + 0.15 * Math.abs(c)), 12.5, "abcde"); });
    // 頭巾
    part(() => {
      const w = 15 * (0.85 + 0.15 * Math.abs(c));
      area(ox - 17, 8, ox + 17, 32, (x, y) => {
        const nx = (x - ox) / w, ny = (y - 22) / 13;
        if (nx * nx + ny * ny > 1) return "";
        if (front) {
          const fx = (x - ox - s * 6) / (w * 0.78), fy = (y - 26) / 10;
          if (fx * fx + fy * fy < 1) return "";
        }
        return tone("KAABC", nx, ny);
      });
    });
    const k = ox + (front ? s * 4 : -s * 4);
    part(() => {
      poly([[k - 5, 11], [k, 13], [k + 5, 11], [k + 2, 15], [k - 2, 15]], "c");
      ell(k, 13, 2, 2, "bcde");
    });
    if (front) {
      const fx = ox + Math.round(s * 6);
      ell(fx - 5 * wd, 22, 2, 1.5, "e");
    }
    if (f % 24 < 6) sparkle(13, 16, f % 24 < 3 ? 2 : 1, "p");
    if ((f + 12) % 24 < 6) sparkle(55, 47, f % 24 < 15 ? 2 : 1, "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    mirror = false;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sarubobo_16bit;
}
]);
