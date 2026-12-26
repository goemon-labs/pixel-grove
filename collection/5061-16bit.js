window.pixelBatch("5061-16bit",[
function(){
const finger_puppets_16bit = (() => {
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
    const bowOf = (i) => {
      const t = (f - i * 12 + 48) % 48;
      return t < 12 ? Math.round(Math.sin(t / 12 * Math.PI) * 6) : 0;
    };
    const hopOf = (i) => {
      const t = (f - i * 12 + 48) % 48;
      return t >= 12 && t < 18 ? [1, 3, 4, 4, 3, 1][t - 12] : 0;
    };
    // 手のひらと指
    part(() => {
      tube(14, 42, 17, 56, 5.5, 6, "PQRS");
      tube(34, 40, 34, 55, 5.5, 6, "PQRS");
      tube(54, 42, 51, 56, 5.5, 6, "PQRS");
      ell(34, 61, 23, 4.5, "PQRS");
    });
    line(22, 52, 26, 59, "P"); line(46, 52, 42, 59, "P");
    const specs = [
      { x: 13, ramp: "stuvW", i: 0, kind: 0 },
      { x: 34, ramp: "12345", i: 1, kind: 1 },
      { x: 54, ramp: "FGHIJ", i: 2, kind: 2 }
    ];
    for (const sp of specs) {
      const bow = bowOf(sp.i), hop = hopOf(sp.i);
      const x = sp.x, top = 29 - hop + bow;
      part(() => {
        poly([[x - 6, 34 - hop + Math.floor(bow / 2)], [x + 6, 34 - hop + Math.floor(bow / 2)], [x + 8, 49 - hop], [x - 8, 49 - hop]],
          (px) => tone(sp.ramp, (px - x) / 10, -0.1));
        for (let k = -6; k <= 6; k += 3) dot(x + k, 47 - hop, sp.kind === 1 ? "8" : sp.kind === 0 ? "y" : "p");
      });
      if (sp.kind === 0) {
        part(() => {
          const droop = Math.floor(bow * 0.7);
          ell(x - 4, top - 13 + droop, 3, 9, "stuvW", -0.2);
          ell(x + 4, top - 13 + droop, 3, 9, "stuvW", 0.2);
          ell(x - 4, top - 13 + droop, 1.1, 6, "y", -0.2);
          ell(x + 4, top - 13 + droop, 1.1, 6, "y", 0.2);
        });
      } else if (sp.kind === 1) {
        part(() => {
          ell(x - 7, top - 8, 4, 4, sp.ramp); ell(x + 7, top - 8, 4, 4, sp.ramp);
          ell(x - 7, top - 8, 1.8, 1.8, "5"); ell(x + 7, top - 8, 1.8, 1.8, "5");
        });
      } else {
        part(() => { ell(x - 5, top - 8, 4.5, 4.5, sp.ramp); ell(x + 5, top - 8, 4.5, 4.5, sp.ramp); });
      }
      part(() => { ell(x, top, 9.5, 8.5, sp.ramp); });
      const ey = top - 1 + Math.floor(bow / 3);
      const shut = bow >= 4;
      if (sp.kind === 2) {
        for (const ex of [x - 5, x + 5]) {
          ell(ex, top - 8, 2.4, 2.4, "W");
          if (shut) rect(ex - 1, top - 8, 3, 1, "K"); else { rect(ex - 1, top - 9, 2, 3, "K"); dot(ex - 1, top - 9, "W"); }
        }
        line(x - 4, ey + 2, x - 2, ey + 4, "K"); line(x - 2, ey + 4, x + 2, ey + 4, "K"); line(x + 2, ey + 4, x + 4, ey + 2, "K");
      } else {
        for (const ex of [x - 4, x + 3]) {
          if (shut) rect(ex - 1, ey, 3, 1, "K"); else { rect(ex, ey - 1, 2, 3, "K"); dot(ex, ey - 1, "W"); }
        }
        if (sp.kind === 1) { ell(x, ey + 4, 4, 3, "789"); rect(x - 1, ey + 2, 3, 2, "K"); dot(x, ey + 5, "1"); }
        else { rect(x - 1, ey + 2, 2, 2, "x"); dot(x - 2, ey + 4, "s"); dot(x + 1, ey + 4, "s"); }
      }
      rect(x - 8, ey + 3, 2, 2, "y"); rect(x + 6, ey + 3, 2, 2, "y");
      if (hop >= 3) sparkle(x + 8, top - 13, 2, "p");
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
return finger_puppets_16bit;
},
function(){
const yabusame_16bit = (() => {
  const S = 76;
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
    const gph = f * Math.PI * 2 / 12;
    const bob = Math.round(Math.sin(gph * 1) * 1.4);
    const shot = f >= 20 && f < 44;
    const broke = f >= 24 && f < 42;
    // 的
    part(() => { rect(62, 31, 3, 36, "3"); rect(62, 31, 1, 36, "5"); });
    if (!broke) {
      part(() => {
        poly([[57, 23], [63, 17], [69, 23], [63, 30]], (x, y) => x + y < 87 ? "9" : "8");
        ell(63, 23.5, 2.6, 2.6, "c");
        dot(63, 23, "K");
      });
    } else {
      const k = f - 24;
      const dx = Math.min(5, k), dy = Math.round(k * k * 0.09);
      part(() => { poly([[58 - dx, 22 - dx + dy], [63 - dx, 17 - dx + dy], [62 - dx, 29 - dx + dy]], "9"); dot(61 - dx, 23 - dx + dy, "c"); });
      part(() => { poly([[65 + Math.min(1, k), 16 + dy], [69, 23 + dy], [64 + Math.min(1, k), 29 + dy]], "7"); dot(65, 23 + dy, "c"); });
      if (k < 5) sparkle(62, 22, 5 - k, "q");
    }
    const hy = 48 + bob;
    const leg = (rx, ry, ph, ramp) => {
      const a = Math.sin(ph) * 0.85;
      const lift = Math.max(0, Math.cos(ph));
      const kx = rx + Math.sin(a) * 8, ky = ry + Math.cos(a) * 6;
      const fx = kx + Math.sin(a - lift * 1.3) * 8, fy = Math.min(65, ky + Math.cos(a - lift * 1.3) * 8);
      part(() => {
        tube(rx, ry, kx, ky, 3.2, 1.8, ramp);
        tube(kx, ky, fx, fy, 1.6, 1.4, ramp);
        ell(fx, fy + 1, 2.2, 1.8, "AB");
      });
    };
    leg(17, hy + 3, gph + 1.2, "1123");
    leg(36, hy + 3, gph + 4.2, "1123");
    // 尾
    part(() => {
      const w = Math.sin(gph) * 3;
      curve([14, hy - 4], [3, hy - 9], [5, hy + 8 + w], 3.5, 2, "1122");
    });
    // 胴と首
    part(() => {
      ell(25, hy, 15, 8.5, "12344");
      ell(16, hy - 1, 8, 8, "12344");
      tube(34, hy - 2, 46, hy - 14, 6.5, 4, "12344");
    });
    part(() => {
      tube(46, hy - 15, 54, hy - 8, 4.2, 2.8, "12345");
      poly([[43, hy - 18], [44, hy - 24], [48, hy - 18]], "3");
      dot(48, hy - 14, "K"); dot(48, hy - 15, "W");
      dot(55, hy - 7, "1");
    });
    // たてがみ
    part(() => { curve([44, hy - 19], [34, hy - 17], [33, hy - 6], 2.2, 2.2, "112"); });
    line(47, hy - 17, 53, hy - 10, "c");
    leg(19, hy + 3, gph, "1234");
    leg(34, hy + 3, gph + 3, "1234");
    // 鞍
    part(() => { poly([[19, hy - 9], [31, hy - 9], [32, hy - 1], [18, hy - 1]], (x, y) => y > hy - 3 ? "o" : "c"); });
    // 射手の脚（行縢）
    part(() => {
      tube(24, hy - 11, 31, hy - 5, 4, 3, "6789");
      tube(31, hy - 5, 30, hy + 4, 2.6, 2.2, "6789");
      ell(31, hy + 5, 3, 2, "AB");
      dot(26, hy - 10, "2"); dot(29, hy - 7, "2"); dot(30, hy - 2, "2");
    });
    // 胴
    const ry = hy - 20;
    part(() => {
      poly([[20, ry - 4], [30, ry - 4], [29, ry + 11], [20, ry + 11]], (x) => x < 23 ? "H" : x < 27 ? "G" : "F");
      rect(20, ry + 7, 10, 2, "p");
    });
    part(() => { tube(21, ry - 1, 14, ry + 8, 1.2, 1.2, "234"); rect(12, ry - 7, 2, 10, "v"); rect(16, ry - 8, 2, 11, "E"); });
    // 頭と綾藺笠
    part(() => { ell(27, ry - 9, 5, 5, "QRS"); dot(30, ry - 9, "K"); dot(30, ry - 10, "K"); });
    part(() => {
      ell(26, ry - 14, 10, 2.8, "6789");
      ell(26, ry - 16, 5, 3, "6789");
      rect(22, ry - 14, 9, 1, "c");
    });
    // 弓と弦
    const ax = 40, ay = ry - 2;
    part(() => { curve([36, ay - 18], [50, ay - 3], [36, ay + 15], 1.3, 1.3, "1cd"); });
    const nock = shot ? 37 : 26;
    line(36, ay - 18, nock, ay, "v");
    line(nock, ay, 36, ay + 15, "v");
    // 腕
    part(() => { tube(27, ry - 2, 42, ay + 1, 2.8, 2.2, "FGHI"); ell(43, ay + 1, 2, 2, "QRS"); });
    part(() => {
      if (shot) { tube(23, ry - 1, 17, ry - 3, 2.8, 2, "FGHI"); ell(16, ry - 3, 1.8, 1.8, "QRS"); }
      else { tube(22, ry, 24, ay + 2, 2.6, 2, "FGHI"); ell(26, ay + 1, 2, 2, "QRS"); }
    });
    // 矢
    const arrow = (x, y) => {
      part(() => {
        line(x, y, x + 17, y, "9");
        poly([[x + 16, y - 2], [x + 20, y], [x + 16, y + 3]], "D");
        rect(x, y - 1, 4, 1, "v"); rect(x, y + 1, 4, 1, "c");
      });
    };
    if (!shot) arrow(27, ay);
    else if (f < 24) {
      const k = (f - 19) / 5;
      const x = Math.round(27 + 21 * k), y = Math.round(ay + (23 - ay) * k);
      arrow(x, y);
      for (let j = 1; j < 9; j++) glint(x - j, y, "q");
    }
    // 土煙
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 3) % 12;
      if (t < 8) {
        const x = 14 - t + (k % 2) * 3, y = 65 - (k % 3) - Math.floor(t / 3);
        glint(x, y, "8"); glint(x + 1, y, "7"); glint(x, y - 1, "9");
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
return yabusame_16bit;
},
function(){
const kemari_16bit = (() => {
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
  function ease(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const t = f / 48;
    const hgt = 4 * t * (1 - t);
    const bx = Math.round(44 + Math.sin(t * Math.PI * 2) * 5);
    const by = Math.round(39 - hgt * 25);
    const kick = f >= 40 ? ease((f - 40) / 8) : f < 12 ? 1 - ease((f - 2) / 10) : 0;
    // 軸足
    part(() => {
      poly([[7, 30], [18, 30], [19, 45], [17, 55], [9, 55], [5, 45]], (x) => x < 9 ? "I" : x < 13 ? "H" : x < 16 ? "G" : "F");
    });
    part(() => { rect(10, 55, 6, 4, "v"); rect(10, 55, 6, 1, "p"); });
    part(() => { ell(15, 60, 7, 2.8, "AABC"); });
    // 蹴り足（裾をしぼった袴）
    const fx = 29 + kick * 7, fy = 57 - kick * 5;
    part(() => {
      tube(15, 34, 23 + kick * 3, 46 - kick * 2, 6, 7.5, "fghij");
      tube(23 + kick * 3, 46 - kick * 2, fx - 4, fy - 3, 7.5, 3, "fghij");
      for (const q of [[19, 39], [23, 46], [18, 45]]) { dot(q[0] + kick * 2, q[1] - kick, "q"); dot(q[0] + 1 + kick * 2, q[1] - kick, "p"); }
    });
    part(() => { tube(fx - 3, fy - 2, fx, fy, 2.6, 2.4, "stuvW"); });
    part(() => { line(fx - 5, fy - 2, fx - 2, fy - 5, "p"); line(fx - 4, fy - 1, fx - 1, fy - 4, "o"); });
    part(() => {
      tube(fx, fy + 1, fx + 7, fy, 3, 2.6, "AABC");
      tube(fx + 7, fy, fx + 9, fy - 3, 2.2, 1.4, "AABC");
      dot(fx + 2, fy - 1, "D"); dot(fx + 3, fy - 1, "D");
    });
    // 装束の裾と帯
    part(() => {
      poly([[5, 17], [18, 17], [23, 35], [14, 33], [4, 36]], (x, y) => x < 9 ? "e" : x < 13 ? "d" : x < 18 ? "c" : "b");
      for (const q of [[9, 22], [15, 26], [8, 29]]) { dot(q[0], q[1], "q"); dot(q[0] - 1, q[1] + 1, "p"); dot(q[0] + 1, q[1] + 1, "p"); dot(q[0], q[1] + 2, "p"); }
    });
    part(() => { rect(6, 30, 15, 3, "o"); rect(6, 30, 15, 1, "q"); });
    // 鹿革の鞠
    const spin = f * Math.PI / 12;
    const squash = f < 3 || f > 46 ? 1 : 0;
    part(() => {
      ell(bx, by - 3, 10, 7 - squash, "stuvW");
      ell(bx, by + 4, 10, 7 - squash, "stuvW");
    });
    part(() => {
      for (let x = -9; x <= 9; x++) {
        const y = Math.round(by + Math.sqrt(Math.max(0, 1 - x * x / 100)) * 1.6);
        const stitch = ((Math.floor(Math.asin(x / 9.6) * 6 + spin * 3)) % 3 + 3) % 3;
        dot(bx + x, y - 1, stitch ? "7" : "9");
        dot(bx + x, y, stitch ? "3" : "8");
      }
    });
    for (let k = 0; k < 3; k++) {
      const u = Math.sin(spin + k * 2.1) * 7;
      if (Math.cos(spin + k * 2.1) > 0) { dot(bx + u, by - 6, "t"); dot(bx + u, by - 5, "t"); dot(bx + u * 0.9, by + 6, "s"); }
    }
    ell(bx - 4, by - 6, 2.2, 1.6, "W", -0.5);
    // 勢いの線
    if (f > 2 && f < 18) {
      for (const d of [-6, 0, 6]) line(bx + d, by + 14, bx + d, by + 16 + (d === 0 ? 3 : 0), "E");
    }
    if (f >= 30 && f < 44) {
      for (const d of [-6, 0, 6]) line(bx + d, by - 14, bx + d, by - 12, "E");
    }
    if (f < 6) sparkle(bx + 8, by + 13, 3 - Math.floor(f / 2), "p");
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
return kemari_16bit;
},
function(){
const dragon_boat_16bit = (() => {
  const S = 76;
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
    const t = (f % 12) / 12, a = t * Math.PI * 2;
    const bob = Math.round(Math.sin(a - 1) * 1);
    const y = 49 + bob;
    const lean = Math.round(Math.cos(a) * 2);
    // 太鼓手
    const beat = f % 12 < 3;
    // 尾
    part(() => {
      curve([13, y + 4], [3, y], [5, y - 16], 3.5, 1.8, "FGHI");
      poly([[5, y - 14], [3, y - 24], [7, y - 19], [11, y - 23], [9, y - 14]], "d");
    });
    // 漕ぎ手
    for (let i = 0; i < 4; i++) {
      const x = 25 + i * 8;
      part(() => {
        tube(x, y - 2, x + lean, y - 10, 3.4, 3.4, i % 2 ? "abcde" : "fghij");
        ell(x + lean, y - 16, 3.6, 3.6, "PQRS");
        poly([[x + lean - 4, y - 17], [x + lean + 4, y - 17], [x + lean + 3, y - 20], [x + lean - 3, y - 20]], "v");
        rect(x + lean - 4, y - 18, 9, 1, "c");
        dot(x + lean + 2, y - 15, "K");
      });
    }
    // 太鼓と打ち手
    part(() => {
      tube(14, y - 3, 14, y - 11, 3.4, 3.4, "mnop");
      ell(14, y - 17, 3.6, 3.6, "PQRS");
      rect(10, y - 20, 9, 2, "c");
      dot(16, y - 16, "K");
    });
    part(() => { ell(20, y - 6, 4.5, 5, "abcde"); rect(16, y - 11, 9, 2, "v"); rect(16, y - 2, 9, 1, "p"); });
    part(() => {
      const ey = beat ? y - 12 : y - 19;
      tube(15, y - 9, 20, ey, 1.6, 1.4, "PQRS");
      tube(20, ey, 23, ey - (beat ? -1 : 3), 0.9, 0.9, "345");
    });
    if (beat) { sparkle(23, y - 13, 2, "p"); }
    // 舟体
    part(() => {
      poly([[8, y - 2], [58, y - 3], [63, y], [56, y + 9], [15, y + 9]], (px, py) => {
        const d = py - y;
        if (d < 0) return "p";
        if (d < 1) return "o";
        if (d < 6) return (px + d * ((px % 8) < 4 ? 1 : -1)) % 4 === 0 ? "b" : d < 3 ? "d" : "c";
        return d < 8 ? "G" : "F";
      });
    });
    // 龍の頭
    part(() => {
      tube(57, y - 1, 58, y - 13, 4.2, 3.6, "FGHIJ");
      tube(56, y - 18, 55, y - 25, 1.4, 0.8, "mnpq");
      tube(60, y - 18, 61, y - 26, 1.4, 0.8, "mnpq");
    });
    part(() => {
      ell(59, y - 15, 6.5, 5.5, "FGHIJ");
      tube(60, y - 14, 66, y - 14, 3.4, 2.6, "FGHIJ");
      poly([[59, y - 11], [67, y - 11], [65, y - 7], [59, y - 8]], "H");
      rect(60, y - 11, 8, 1, "a");
      dot(62, y - 11, "W"); dot(65, y - 11, "W");
      ell(59, y - 17, 2.4, 2.2, "W"); rect(59, y - 17, 2, 2, "K");
      dot(67, y - 16, "K");
      line(55, y - 11, 53, y - 7, "c"); line(56, y - 10, 55, y - 5, "d");
    });
    line(65, y - 13, 68, y - 19 + Math.round(Math.sin(a)), "p");
    // 櫂
    const reach = Math.cos(a) * 5, lift = Math.max(0, -Math.sin(a)) * 6;
    for (let i = 0; i < 4; i++) {
      const x = 25 + i * 8;
      part(() => {
        const ex = x + reach + 1, ey = y + 11 - lift;
        tube(x + lean + 1, y - 9, ex, ey - 2, 0.9, 0.9, "345");
        tube(ex, ey - 3, ex - reach * 0.2, ey + 1, 1.8, 2.2, "4589");
        ell(x + lean + 1 + (ex - x) * 0.25, y - 6, 1.6, 1.6, "QRS");
      });
    }
    // 水面としぶき
    part(() => {
      area(5, 58, 66, 66, (px, py) => {
        const top = 59 + Math.round(Math.sin((px + f * 2) * Math.PI / 12) * 1.2);
        if (py < top || py > 65 || px < 5 + (py - 61) * (py > 61 ? 2 : 0) || px > 66 - Math.max(0, py - 61) * 2) return "";
        if (py === top) return "j";
        return py < top + 3 ? ((px + py * 3 + f) % 11 < 3 ? "j" : "i") : "h";
      });
    });
    if (lift < 2) {
      for (let i = 0; i < 4; i++) {
        const x = 25 + i * 8 + Math.round(reach);
        const s = (f % 4) + 1;
        glint(x - s, 58 - s, "W"); glint(x + s + 1, 58 - s, "j"); glint(x - 1, 57 - s, "j"); glint(x + 2, 58 - s * 2 + 1, "W");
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
return dragon_boat_16bit;
},
function(){
const high_jump_16bit = (() => {
  const S = 74;
  const DX = 2, DY = 0;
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
  function rot(x, y, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    return [cx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca];
  }
  function glint(x, y, c) {
    post.push([Math.round(x) + DX, Math.round(y) + DY, c]);
  }

  function scene(f) {
    const p = (f + 20) % 48;
    let cx, cy, ang, alpha = 1, sink = 0;
    if (p < 12) {
      const t = p / 12;
      cx = 15 + t * 5; cy = 41 - t * 10; ang = -0.9 + t * 0.5;
    } else if (p < 30) {
      const t = (p - 12) / 18;
      cx = 20 + t * 22; cy = 31 - Math.sin(t * Math.PI) * 14 + t * 4; ang = -0.4 + t * 0.9;
    } else if (p < 36) {
      const t = (p - 30) / 6;
      cx = 42 + t * 2; cy = 35 + t * t * 12; ang = 0.5 - t * 0.3;
    } else {
      cx = 44; cy = 47; ang = 0.2;
      if (p >= 44) { alpha = 0; }
    }
    if (p >= 35 && p < 44) sink = [3, 5, 4, 3, 2, 2, 1, 1, 1][p - 35];
    const wob = p >= 24 && p < 40 ? Math.round(Math.sin(p * 1.9) * (40 - p) / 9) : 0;
    // 青いマット
    part(() => {
      area(8, 44, 62, 62, (x, y) => {
        const top = 45 + Math.round(sink * Math.max(0, 1 - Math.abs(x - 43) / 17));
        if (y < top || y > 62 || x < 8 || x > 62) return "";
        if (y < top + 5) return y === top ? "j" : "i";
        if (y === top + 5) return "f";
        return x % 14 === 0 ? "f" : x > 52 ? "g" : "h";
      });
      rect(14, 56, 16, 2, "v"); rect(14, 58, 16, 1, "t");
    });
    // 支柱
    for (const x of [7, 61]) {
      part(() => {
        rect(x - 1, 24, 3, 39, "D"); rect(x - 1, 24, 1, 39, "E"); rect(x + 1, 24, 1, 39, "C");
        rect(x - 3, 62, 7, 3, "B");
        rect(x - 1, 33, 3, 3, "c");
      });
    }
    // 横棒
    part(() => {
      for (let x = 8; x <= 60; x++) {
        const y = 35 + Math.round(wob * Math.sin((x - 8) / 52 * Math.PI) * 1.4);
        const red = Math.floor((x - 8) / 7) % 2 === 0;
        dot(x, y - 1, red ? "e" : "W");
        dot(x, y, red ? "c" : "u");
      }
    });
    // 選手
    if (alpha) {
      const P = (u, v) => rot(cx + u, cy + v, cx, cy, ang);
      const limb = (a, b, r0, r1, ramp) => { const m = P(a[0], a[1]), n = P(b[0], b[1]); tube(m[0], m[1], n[0], n[1], r0, r1, ramp); };
      const kick = p >= 24 && p < 36 ? Math.min(6, p - 24) : 0;
      part(() => {
        limb([-3, -1], [-11, 1 - kick], 3, 2.4, "PQR");
        limb([-11, 1 - kick], [-13, 11 - kick * 2], 2.2, 1.6, "PQR");
        limb([-13, 11 - kick * 2], [-17, 12 - kick * 2], 1.8, 1.8, "abc");
      });
      part(() => {
        limb([-1, 0], [-9, 4 - kick], 3.2, 2.6, "QRS");
        limb([-9, 4 - kick], [-9, 14 - kick * 2], 2.4, 1.7, "QRS");
        limb([-9, 14 - kick * 2], [-13, 16 - kick * 2], 2, 2, "cde");
      });
      part(() => {
        limb([1, -2], [10, 2], 4.2, 4.6, "mnopq");
        limb([-2, -1], [1, -2], 4.2, 4.2, "fghi");
      });
      const h = P(17, 7);
      part(() => {
        ell(h[0], h[1], 4.6, 4.6, "PQRS");
      });
      const k = P(18, 8);
      part(() => { ell(k[0], k[1] + 1, 4.2, 3.6, "123"); });
      const eye = P(16, 5);
      dot(eye[0], eye[1], "K");
      part(() => { limb([10, 1], [12, 10], 2, 1.6, "QRS"); limb([12, 10], [9, 14], 1.6, 1.4, "QRS"); });
    }
    if (p >= 14 && p < 28) {
      for (let k = 1; k < 7; k++) glint(cx - 14 - k * 2, cy - 2 + k * 2, k % 2 ? "j" : "E");
    }
    if (p >= 35 && p < 41) {
      for (const d of [-1, 1]) { glint(43 + d * (13 + p - 35), 42, "E"); glint(43 + d * (15 + p - 35), 40, "j"); }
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
return high_jump_16bit;
},
function(){
const molten_glass_16bit = (() => {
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
    const a = f * Math.PI * 2 / 24;
    const stretch = (1 - Math.cos(f * Math.PI * 2 / 48)) / 2;
    const cx = 43, cy = 33;
    // 鉄の竿
    part(() => {
      tube(7, 9, 36, 29, 2.2, 2.2, "ABCDE");
      tube(32, 26, 36, 29, 3.4, 3.4, "ABCD");
      tube(8, 10, 17, 16, 3.4, 3.4, "12345");
      for (let k = 0; k < 4; k++) line(10 + k * 2.4, 14 + k * 1.7, 13 + k * 2.4, 9 + k * 1.7, "1");
    });
    line(27, 21, 33, 25, "M");
    // ガラス玉と雫
    part(() => {
      const rx = 14 + Math.sin(a) * 1.2, ry = 13 - Math.sin(a) * 1.2;
      ell(cx, cy, rx, ry, "LMNOq");
      const len = 4 + stretch * 16;
      const dx = cx + 3 + Math.round(Math.sin(a) * 1.4);
      const tip = cy + 9 + len;
      tube(cx + 2, cy + 6, dx, tip, 6, 1.4, "LMNOq");
      ell(dx, tip, 2.4 + stretch, 2.8 + stretch * 0.6, "LMNOq");
      // 回転で流れる筋
      for (let s = 0; s < 3; s++) {
        const ph = a + s * Math.PI * 2 / 3;
        if (Math.cos(ph) > -0.2) {
          for (let v = -9; v <= 9; v++) {
            const w = Math.sqrt(1 - v * v / 110);
            const x = cx + Math.sin(ph) * rx * 0.82 * w + v * 0.18;
            dot(x, cy + v, v < -2 ? "q" : v < 4 ? "O" : "N");
          }
        }
      }
      ell(cx - 6, cy - 6, 3.4, 2.4, "W", -0.6);
      dot(cx - 9, cy - 1, "W"); dot(cx - 9, cy, "q");
      dot(dx - 1, tip - 1, "W");
      remap((c, x, y) => (Math.hypot(x - cx - 2, y - cy - 2) < 4 + Math.sin(a * 2) && c === "N") ? "O" : c);
    });
    // 熱の粒
    for (let k = 0; k < 7; k++) {
      const t = (f + k * 7) % 24;
      const x = cx + [-18, 17, -10, 14, 4, -16, 19][k] + Math.round(Math.sin(t * 0.5 + k));
      const y = [44, 40, 20, 24, 19, 32, 52][k] - t * 0.5;
      if (t < 16) { glint(x, y, t < 8 ? "O" : "M"); if (t < 6) glint(x, y - 1, "q"); }
    }
    if (f % 16 < 6) sparkle(cx + 7, cy - 8, f % 16 < 3 ? 3 : 1, "q");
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
return molten_glass_16bit;
},
function(){
const indigo_balls_16bit = (() => {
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
    // 竹ざる
    part(() => { ell(34, 47, 29, 15, "26789"); });
    part(() => {
      ell(34, 45, 25, 11, "7");
      remap((c, x, y) => {
        const u = (x + y * 2) % 8, v = (x - y * 2 + 200) % 8;
        if (u < 2) return "8";
        if (v < 2) return "6";
        return (Math.floor(x / 4) + Math.floor(y / 2)) % 2 ? "7" : "8";
      });
      for (let x = 10; x < 58; x++) {
        const y = 45 - Math.sqrt(Math.max(0, 1 - (x - 34) * (x - 34) / 625)) * 10;
        dot(x, y, "6"); dot(x, y + 1, "6");
      }
    });
    for (let k = 0; k < 40; k++) {
      const an = k * Math.PI / 20;
      const x = 34 + 27 * Math.cos(an), y = 46 + 13 * Math.sin(an);
      dot(x, y, k % 2 ? "9" : "6"); dot(x + 1, y, k % 2 ? "8" : "2");
    }
    const ball = (x, y, r) => {
      part(() => {
        ell(x, y, r, r, "Affgh");
        remap((c, px, py) => {
          const n = (px * 37 + py * 91 + px * py * 7) % 23;
          if (n === 0 && c !== "A") return "h";
          if (n === 5) return "A";
          return c;
        });
        dot(x - r * 0.45, y - r * 0.5, "i"); dot(x - r * 0.45 + 1, y - r * 0.5, "i");
      });
    };
    ball(34, 23, 8);
    ball(23, 31, 8.5);
    ball(45, 31, 8.5);
    ball(15, 42, 8);
    ball(34, 37, 9);
    ball(24, 46, 8.5);
    // 崩れる玉
    const t = (f + 40) % 48;
    if (t < 14 || t >= 46) {
      ball(46, 44, 9.5);
      if (t >= 8 && t < 14) {
        line(46, 35, 44, 40, "K"); line(44, 40, 48, 44, "K"); line(48, 44, 45, 51, "K");
        if (t >= 11) { line(44, 40, 39, 42, "K"); line(48, 44, 53, 45, "K"); }
      }
    } else {
      const k = Math.min(5, t - 13);
      const chunk = (x, y, r) => {
        part(() => {
          poly([[x - r, y + 1], [x - r * 0.4, y - r], [x + r * 0.8, y - r * 0.6], [x + r, y + r * 0.6], [x, y + r]], (px, py) => (px - x) + (py - y) < -2 ? "h" : (px - x) + (py - y) < 3 ? "g" : "f");
          dot(x - 1, y - 1, "i");
        });
      };
      chunk(43 - k * 0.6, 44 + k * 0.6, 6);
      chunk(52 + k * 0.6, 45 + k, 5);
      chunk(48, 40 + k * 1.4, 4.5);
      // 青い粉
      part(() => {
        ell(48 + k * 0.4, 54, 2 + k * 1.7, 1 + k * 0.45, "ghij");
        remap((c, x, y) => (x * 7 + y * 13 + x * y) % 4 === 0 ? "" : (x * 13 + y * 7) % 5 === 0 ? "j" : (x * 5 + y * 11) % 3 === 0 ? "h" : "g");
      });
    }
    if (t >= 13 && t < 30) {
      for (let k = 0; k < 14; k++) {
        const s = t - 13;
        const x = 48 + ((k * 7) % 17 - 8) * (0.4 + s * 0.09);
        const y = 42 + s * (0.5 + (k % 4) * 0.25) - (k % 3) * 2;
        if (y < 58) glint(x, y, k % 3 ? "i" : "j");
      }
    }
    // 水滴
    const d = (f + 4) % 24;
    const dx = 16;
    if (d < 12) {
      const y = Math.round(5 + d * d * 0.21);
      const col = y > 26 ? "hij" : "ijW";
      part(() => {
        ell(dx, y + 2, 2.8, 2.8, col);
        poly([[dx - 2, y + 1], [dx, y - 4], [dx + 3, y + 1]], col[1]);
        dot(dx - 1, y + 1, "W");
      });
    } else if (d < 20) {
      const s = d - 12;
      for (const q of [[-1, -1], [1, -1], [-1.6, -0.3], [1.6, -0.3], [0, -1.6]]) {
        const x = dx + q[0] * (2 + s), y = 36 + q[1] * (2 + s) + s * s * 0.15;
        glint(x, y, "h"); glint(x + 1, y, "i"); glint(x, y - 1, "j");
      }
      ell(dx, 37, 2 + s * 0.6, 1 + s * 0.25, "g");
      ell(dx, 37, 1 + s * 0.4, 0.8 + s * 0.15, "h");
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
return indigo_balls_16bit;
},
function(){
const binchotan_16bit = (() => {
  const S = 72;
  const DX = 2, DY = 1;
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
    const glow = (Math.sin(f * Math.PI / 12) + 1) / 2;
    const stick = (x0, y0, x1, y1, r, seed) => {
      part(() => {
        tube(x0, y0, x1, y1, r, r, "AAABC");
        remap((c, x, y) => {
          const n = (Math.floor((x + seed) / 3) * 17 + Math.floor((y + seed) / 2) * 29) % 13;
          const m = (x * 31 + y * 57 + seed) % 7;
          if (n < 3 && m < 4) return c === "A" ? "C" : m < 2 ? "E" : "D";
          if (n === 7 && m < 2) return "K";
          return c;
        });
        const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
        for (let d = 2; d < len - 3; d++) {
          dot(x0 + ux * d + uy * r * 0.45, y0 + uy * d - ux * r * 0.45, d % 9 < 6 ? "C" : "B");
        }
      });
      // 断面
      part(() => {
        const ang = Math.atan2(y1 - y0, x1 - x0);
        ell(x1, y1, r * 0.68, r + 0.3, "D", ang);
        ell(x1, y1, r * 0.68 - 1.3, r - 1.2, "B", ang);
        ell(x1 - 0.5, y1 - 0.5, r * 0.68 - 2.2, r - 2.4, "A", ang);
        for (let k = 0; k < 5; k++) {
          const a = k * 1.3 + seed;
          line(x1 + Math.cos(a) * 1.5, y1 + Math.sin(a) * 2, x1 + Math.cos(a) * r * 0.45, y1 + Math.sin(a) * (r - 2), "C");
        }
        const h = glow;
        ell(x1, y1, 1.6 + h, 2.2 + h, "c", ang);
        ell(x1, y1, 0.9 + h * 0.6, 1.3 + h * 0.6, h > 0.55 ? "N" : "M", ang);
        if (h > 0.75) dot(x1, y1, "q");
        for (let k = -3; k <= -1; k++) dot(x1 + k * 0.6, y1 - r + 1.5 - k * 0.2, "W");
      });
    };
    stick(11, 34, 47, 28, 7, 3);
    stick(56, 48, 22, 40, 7, 11);
    stick(12, 46, 46, 55, 7, 5);
    stick(22, 16, 54, 37, 7, 9);
    // ひび割れの赤熱
    const hot = glow > 0.5 ? "M" : "c";
    line(18, 49, 21, 52, hot); line(21, 52, 25, 51, hot);
    line(33, 23, 35, 26, hot); line(35, 26, 39, 27, hot);
    // 火の粉
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 8) % 24;
      const x = [46, 23, 54, 40, 14, 33][k] + Math.round(Math.sin(t * 0.45 + k * 2) * 2);
      const y = [52, 35, 31, 17, 27, 14][k] - t * 0.55;
      if (t < 14) { glint(x, y, t < 5 ? "q" : t < 10 ? "N" : "c"); if (t < 8) glint(x, y + 1, "M"); }
    }
    if ((f + 6) % 24 < 6) sparkle(17, 29, f % 24 < 21 ? 2 : 1, "E");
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
return binchotan_16bit;
},
function(){
const earplugs_16bit = (() => {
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
  function ease(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const sq = f < 16 ? Math.sin(f / 16 * Math.PI) : 0;
    const bounce = f >= 16 && f < 22 ? [-2, -1, 1, 0, -1, 0][f - 16] : 0;
    let close = 0;
    if (f >= 22 && f < 30) close = ease((f - 22) / 8);
    else if (f >= 30 && f < 40) close = 1;
    else if (f >= 40) close = 1 - ease((f - 40) / 8);
    // 影
    ell(43, 60, 19, 2.5, "s");
    const bx = 43, by = 45;
    const lidY = Math.round(by - 17 + close * 15);
    const lidRy = 6 + Math.abs(close - 0.5) * 8;
    // 奥に立つふた
    if (close < 0.5) {
      part(() => {
        ell(bx, lidY, 18, lidRy + 1, "ghij");
        ell(bx, lidY, 15, lidRy - 1.5, "stuv");
        ell(bx, lidY, 10, Math.max(1, lidRy - 4), "tuvW");
      });
    }
    // 丸い小箱
    part(() => {
      area(bx - 19, by, bx + 19, by + 16, (x, y) => {
        const u = (x - bx) / 18;
        if (Math.abs(u) > 1) return "";
        const e = Math.sqrt(1 - u * u);
        if (y > by + 7 + e * 7) return "";
        return tone("fghij", u * 0.9, -0.15);
      });
      ell(bx, by, 18, 7, "j");
      ell(bx, by + 0.5, 15, 5.2, "g");
      ell(bx, by + 1.5, 14, 4, "f");
    });
    line(bx - 12, by + 10, bx - 7, by + 12, "j");
    if (close >= 0.5) {
      part(() => {
        area(bx - 19, lidY - 8, bx + 19, lidY + 11, (x, y) => {
          const u = (x - bx) / 18.5;
          if (Math.abs(u) > 1) return "";
          const e = Math.sqrt(1 - u * u);
          if (y < lidY - e * lidRy || y > lidY + 3 + e * lidRy) return "";
          if (y <= lidY + e * lidRy) return tone("ghij", u * 0.7, (y - lidY) / 14 - 0.3);
          return tone("fgh", u * 0.9, -0.1);
        });
        ell(bx - 6, lidY - 3, 5, 1.5, "v", -0.15);
      });
    }
    // スポンジの耳栓
    const plug = (x, y, ang, k) => {
      part(() => {
        const r = 7.2 - k * 2.8, len = 15 + k * 4;
        const ux = Math.cos(ang), uy = Math.sin(ang);
        const x0 = x - ux * len / 2, y0 = y - uy * len / 2, x1 = x + ux * len / 2, y1 = y + uy * len / 2;
        tube(x0, y0, x1, y1, r * 1.1, r * 0.8, "LMNOq");
        remap((c, px, py) => {
          const n = (px * 29 + py * 53 + px * py * 3) % 19;
          if (n === 0 && c !== "L") return "L";
          if (n === 4 && c === "N") return "O";
          return c;
        });
      });
    };
    plug(15, 24 + bounce, -1.15, sq);
    plug(20, 47 + bounce, -0.55, sq);
    if (sq > 0.3) {
      for (const d of [-1, 1]) {
        line(15 + d * 11, 22, 15 + d * 8, 23, "A");
        line(15 + d * 11, 28, 15 + d * 8, 27, "A");
      }
    }
    if (f >= 18 && f < 24) { sparkle(24, 13, f < 21 ? 3 : 1, "p"); }
    if (f >= 30 && f < 36) { sparkle(56, 33, f < 33 ? 3 : 1, "p"); }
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
return earplugs_16bit;
},
function(){
const fly_swatter_16bit = (() => {
  const S = 76;
  const DX = 4, DY = 4;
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
  function ease(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const up = -1.95, down = -3.12;
    let a, hit = false;
    if (f < 14) a = up + Math.sin(f / 14 * Math.PI) * 0.12;
    else if (f < 20) a = up + 0.25 * ease((f - 14) / 6);
    else if (f < 24) a = up + 0.25 + (down - up - 0.25) * [0.25, 0.6, 1, 1][f - 20];
    else if (f < 32) { a = down + (f % 2 && f < 27 ? 0.05 : 0); }
    else a = down + (up - down) * ease((f - 32) / 14);
    if (f >= 46) a = up;
    if (f >= 22 && f < 27) hit = true;
    const px = 55, py = 51;
    const ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
    const P = (d, s) => [px + ux * d + vx * s, py + uy * d + vy * s];
    // 長い柄
    part(() => {
      const m = P(24, 0), e = P(-6, 0);
      tube(px, py, m[0], m[1], 1.6, 1.3, "ABCDE");
      tube(e[0], e[1], px, py, 3.4, 2.6, "FGHIJ");
    });
    // 網の平板
    part(() => {
      poly([P(22, -5), P(26, -10), P(44, -10), P(46, -8), P(46, 8), P(44, 10), P(26, 10), P(22, 5)], (x, y) => {
        const d = (x - px) * ux + (y - py) * uy, s = (x - px) * vx + (y - py) * vy;
        if (d < 26 || d > 43 || Math.abs(s) > 7.4) return s < -3 ? "I" : s < 4 ? "H" : "G";
        const i = Math.round(d) % 4, j = (Math.round(s) + 40) % 4;
        return i === 0 || j === 0 ? (s < 0 ? "I" : "H") : "F";
      });
    });
    // 蠅
    let fx = 15, fy = 49;
    if (f >= 18 && f < 24) { const t = ease((f - 18) / 5); fx = 15 - t * 4; fy = 49 - t * 37; }
    else if (f >= 24 && f < 34) { fx = 11 + Math.sin(f * 0.9) * 3; fy = 12 + Math.cos(f * 1.3) * 2; }
    else if (f >= 34) { const t = ease((f - 34) / 14); fx = 11 + t * 4 + Math.sin(t * Math.PI * 3) * 6; fy = 12 + t * 37; }
    else { fx = 15 + Math.round(Math.sin(f * Math.PI / 7) * 3); fy = 49 + Math.round(Math.sin(f * Math.PI / 3.5) * 2); }
    fx = Math.round(fx); fy = Math.round(fy);
    part(() => {
      const w = f % 2 ? -0.9 : -0.3;
      ell(fx - 4, fy - 3 + (f % 2), 3.6, 2, "tuvW", w * -0.8);
      ell(fx + 3, fy - 4 + (f % 2), 3.6, 2, "tuvW", w);
    });
    part(() => {
      ell(fx, fy, 3.6, 3, "AABC");
      ell(fx - 3, fy - 1, 2.2, 2.2, "AB");
      dot(fx - 4, fy - 2, "d"); dot(fx - 2, fy - 2, "d");
      dot(fx + 1, fy - 1, "C");
    });
    // 逃げ跡
    if (f >= 20 && f < 28) {
      for (let k = 0; k < 9; k++) if (k % 3 !== 2) glint(14 - Math.round(Math.sin(k / 9 * Math.PI) * 5), fy + 8 + k * 3, "C");
    }
    // 衝撃
    if (hit) {
      const r = f - 21;
      for (const q of [[-1, -1], [0, -1.2], [-1.3, 0.1], [-0.8, 0.8]]) {
        line(15 + q[0] * (7 + r * 0.5), 49 + q[1] * (7 + r * 0.5), 15 + q[0] * (9 + r * 0.5), 49 + q[1] * (9 + r * 0.5), "p");
      }
      sparkle(14, 50, 6 - r, "q");
    }
    // 振りの残像
    if (f >= 21 && f < 24) {
      for (let k = 0; k < 14; k++) {
        const q = a + 0.15 + k * 0.05;
        glint(px + Math.cos(q) * 44, py + Math.sin(q) * 44, "J");
        glint(px + Math.cos(q) * 31, py + Math.sin(q) * 31, "I");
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
return fly_swatter_16bit;
}
]);
