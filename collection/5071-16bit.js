window.pixelBatch("5071-16bit",[
function(){
const arrow_rain_16bit = (() => {
  const S = 76;
  const DX = 4, DY = 3;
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
    // 地面
    part(() => {
      ell(34, 57, 29, 6, "1223");
      for (let x = 8; x < 62; x += 5) { dot(x, 57 + (x % 3), "4"); dot(x + 1, 57 + (x % 3), "4"); dot(x + 2, 60 - (x % 2), "1"); }
    });
    const ux = 0.42, uy = 0.91;
    const arrow = (tx, ty, buried, shake, fl) => {
      part(() => {
        const ex = tx - ux * 20 + shake, ey = ty - uy * 20;
        const sx = tx - ux * (buried ? 3 : 0), sy = ty - uy * (buried ? 3 : 0);
        tube(ex, ey, sx, sy, 0.9, 0.9, "345");
        if (!buried) poly([[tx + 2, ty + 3], [tx - 4, ty - 2], [tx - ux * 3, ty - uy * 3], [tx + 3, ty - 4]], "C");
        for (let k = 0; k < 6; k++) {
          const x = ex + ux * k, y = ey + uy * k;
          const w = k === 0 || k === 5 ? 1 : 2.4;
          line(x, y, x - uy * w, y + ux * w, fl);
          line(x, y, x + uy * w, y - ux * w, k % 2 ? "v" : "W");
        }
        dot(ex, ey, "p");
      });
    };
    const list = [[23, 57], [43, 55], [32, 59], [52, 58], [37, 56], [49, 60], [27, 55], [46, 58], [40, 60]]
      .map((q, i) => ({ x: q[0], y: q[1], o: (i * 16 + i / 3 | 0) % 48, c: "chHchdhcH"[i] }));
    const order = list.slice().sort((a, b) => a.y - b.y);
    for (const q of order) {
      const t = (f - q.o + 48 + 12) % 48;
      if (t >= 16 && t < 36) {
        const s = t < 22 ? [2, -2, 1, -1, 1, 0][t - 16] : 0;
        arrow(q.x, q.y, true, s, q.c);
        line(q.x - 3, q.y, q.x + 2, q.y, "1");
      }
    }
    for (const q of order) {
      const t = (f - q.o + 48 + 12) % 48;
      if (t < 16) {
        const d = (16 - t) * 1.9;
        const x = q.x - ux * d, y = q.y - uy * d;
        arrow(x, y, false, 0, q.c);
        for (let k = 0; k < 4; k++) glint(x - ux * (22 + k * 2), y - uy * (22 + k * 2), "D");
      }
    }
    // 土煙
    for (const q of list) {
      const t = (f - q.o + 48 + 12) % 48 - 16;
      if (t >= 0 && t < 8) {
        const r = 3.4 - t * 0.3;
        part(() => {
          ell(q.x - 3 - t * 0.9, q.y - 1 - t * 0.4, r, r, "6789");
          ell(q.x + 3 + t * 0.9, q.y - 1 - t * 0.3, r * 0.9, r * 0.9, "6789");
        });
        if (t < 3) { glint(q.x - 2, q.y - 6 - t, "9"); glint(q.x + 4, q.y - 5 - t, "8"); sparkle(q.x, q.y - 1, 2 - Math.floor(t / 2), "q"); }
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
return arrow_rain_16bit;
},
function(){
const orbiting_rocks_16bit = (() => {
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
  function sparkle(x, y, r, c, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(f) {
    const rotA = f * Math.PI * 2 / 48;
    const tilt = -0.18;
    const orbit = (a) => rot(34 + 25 * Math.cos(a), 34 + 11 * Math.sin(a), 34, 34, tilt);
    const ring = (front) => {
      for (let k = 0; k < 220; k++) {
        const a = k * Math.PI * 2 / 220;
        if ((Math.sin(a) >= 0) !== front) continue;
        const q = orbit(a);
        const lit = ((k - f * 55 / 12) % 55 + 55) % 55 < 8;
        glint(q[0], q[1], lit ? "W" : "q");
        glint(q[0], q[1] + 1, lit ? "q" : "9");
      }
    };
    const rocks = [];
    for (let k = 0; k < 6; k++) {
      const a = rotA + k * Math.PI / 3 + 0.25;
      rocks.push({ k, a, z: Math.sin(a), q: orbit(a) });
    }
    rocks.sort((m, n) => m.z - n.z);
    const rock = (o) => {
      const s = 6 + o.z * 2.2, x = o.q[0], y = o.q[1] + Math.sin(rotA * 3 + o.k * 2);
      const shapes = [
        [[-1, -0.3], [-0.4, -1], [0.6, -0.8], [1, 0.1], [0.5, 0.9], [-0.6, 0.8]],
        [[-0.9, -0.7], [0.2, -1], [1, -0.3], [0.7, 0.7], [-0.2, 1], [-1, 0.3]],
        [[-1, 0], [-0.5, -0.9], [0.4, -1], [0.9, -0.4], [0.8, 0.6], [-0.4, 0.9]]
      ];
      const sh = shapes[o.k % 3].map((p) => [x + p[0] * s * 1.05, y + p[1] * s]);
      const ramp = o.z < -0.3 ? "1223" : "2345";
      part(() => {
        poly(sh, (px, py) => {
          const u = (px - x) / s, v = (py - y) / s;
          if (v < -0.3 - u * 0.3) return ramp[3];
          if (u < -0.15 && v < 0.5) return ramp[2];
          if (u + v > 0.55) return ramp[0];
          return ramp[1];
        });
        line(x - s * 0.15, y - s * 0.3, x + s * 0.2, y + s * 0.5, ramp[0]);
        dot(x - s * 0.4, y - s * 0.6, "9");
      });
      for (let j = 0; j < 4; j++) {
        const t = (f + j * 3 + o.k * 5) % 12;
        const gx = x - 3 + j * 2, gy = y + s + 1 + t * 0.8;
        if (t < 9) glint(gx, gy, t < 4 ? "8" : "7");
      }
    };
    ring(false);
    for (const o of rocks) if (o.z < 0) rock(o);
    // 中心の光
    const pl = Math.sin(f * Math.PI / 6);
    part(() => {
      ell(34, 34, 7.5 + pl * 0.8, 7.5 + pl * 0.8, "opqqW");
    });
    sparkle(34, 34, 3 + Math.round(pl), "q");
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 - rotA / 2;
      const r = 11 + ((f + k * 2) % 6);
      glint(34 + Math.cos(a) * r, 34 + Math.sin(a) * r * 0.9, "p");
    }
    ring(true);
    for (const o of rocks) if (o.z >= 0) rock(o);
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 12) % 48;
      if (t < 10) sparkle([12, 55, 20, 49][k], [15, 19, 53, 55][k], t < 5 ? 2 : 1, "p");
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
return orbiting_rocks_16bit;
},
function(){
const kei_truck_16bit = (() => {
  const S = 72;
  const DX = 1, DY = 2;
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
    const b = [0, 1, 1, 0, 0, -1, 0, 0][f % 8];
    const hop = [0, -2, -4, -5, -4, -2, 0, 1, 0, 0, 0, 0][f % 12];
    // 大根
    const daikon = (x, y) => {
      part(() => {
        tube(x + 4, y - 3, x + 9, y - 9, 1.4, 1.8, "GHIJ");
        tube(x + 4, y - 2, x + 11, y - 3, 1.4, 1.8, "FGHI");
        tube(x + 3, y - 3, x + 5, y - 9, 1.2, 1.6, "HIJ");
      });
      part(() => {
        tube(x - 11, y + 1, x + 3, y - 2, 1.2, 3.6, "stuvW");
        dot(x - 5, y, "t"); dot(x - 1, y - 2, "t"); dot(x - 2, y - 1, "t");
      });
    };
    daikon(48, 34 + b + hop);
    daikon(51, 39 + b + Math.round(hop / 2));
    daikon(43, 40 + b);
    // 車台
    part(() => { rect(10, 49 + b, 52, 4, "B"); rect(10, 49 + b, 52, 1, "C"); });
    // 荷台
    part(() => {
      rect(30, 40 + b, 33, 10, (x, y) => y === 40 + b ? "W" : y < 43 + b ? "v" : y < 48 + b ? "u" : "t");
      rect(32, 44 + b, 29, 1, "s");
      for (const x of [41, 51]) rect(x, 42 + b, 1, 7, "s");
      rect(61, 43 + b, 2, 4, "c");
    });
    // 運転台
    part(() => {
      poly([[6, 34 + b], [10, 19 + b], [14, 16 + b], [29, 16 + b], [29, 50 + b], [6, 50 + b]], (x, y) => y < 19 + b ? "W" : y < 36 + b ? "v" : y < 45 + b ? "u" : "t");
      rect(27, 18 + b, 2, 31, "t");
    });
    // 窓と運転席
    part(() => {
      poly([[10, 32 + b], [13, 20 + b], [24, 20 + b], [24, 32 + b]], (x, y) => (x + y - b) % 13 < 3 && x < 21 ? "W" : y < 26 + b ? "j" : "i");
      rect(20, 29 + b, 3, 3, "g");
    });
    line(15, 34 + b, 25, 34 + b, "s"); line(25, 19 + b, 25, 47 + b, "s"); line(9, 34 + b, 9, 47 + b, "t");
    rect(21, 37 + b, 3, 2, "B");
    part(() => { rect(5, 25 + b, 4, 7, "B"); rect(5, 25 + b, 1, 7, "D"); });
    part(() => { rect(5, 38 + b, 4, 4, "p"); rect(5, 38 + b, 3, 1, "q"); });
    part(() => { rect(4, 46 + b, 8, 4, "C"); rect(4, 46 + b, 8, 1, "E"); });
    // 車輪
    const spin = f * Math.PI / 8;
    for (const x of [18, 51]) {
      part(() => {
        ell(x, 54, 8, 8, "AAAB");
        ell(x, 54, 4.5, 4.5, "BCDE");
        for (let k = 0; k < 4; k++) {
          const a = spin + k * Math.PI / 2;
          dot(x + Math.cos(a) * 3, 54 + Math.sin(a) * 3, "A");
          dot(x + Math.cos(a) * 6.5, 54 + Math.sin(a) * 6.5, "C");
        }
        dot(x, 54, "A");
      });
    }
    // 土ぼこりと風
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 4) % 12;
      if (t < 8) {
        const x = 60 + t * 0.4, y = 61 - k - t * 0.5;
        glint(x, y, "t"); glint(x + 1, y, "s"); glint(x, y - 1, "u");
      }
      const w = (f + k * 5) % 12;
      line(46 + w, 12 + k * 4, 50 + w, 12 + k * 4, "D");
    }
    if (f % 24 < 6) sparkle(13, 18 + b, f % 24 < 3 ? 2 : 1, "j");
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
return kei_truck_16bit;
},
function(){
const rice_transplanter_16bit = (() => {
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
    const b = f % 8 < 4 ? 0 : 1;
    const scroll = f % 12;
    // 水田
    part(() => {
      area(3, 56, 64, 65, (x, y) => {
        if (y > 64 || x < 4 + (y > 62 ? y - 62 : 0) * 2 || x > 63 - (y > 62 ? y - 62 : 0) * 2) return "";
        if (y === 56) return "j";
        if ((x + scroll * 2 + y * 5) % 24 < 6 && y % 3 === 0) return "j";
        return y < 60 ? "i" : y < 63 ? "h" : "3";
      });
    });
    // 植わった苗の列
    const seedling = (x, y, s) => {
      part(() => {
        line(x, y, x, y - 5 * s, "H");
        line(x, y - 1, x - 3 * s, y - 5 * s, "I");
        line(x, y - 1, x + 3 * s, y - 4 * s, "G");
        dot(x, y - 5 * s, "J");
      });
    };
    for (let k = 0; k < 2; k++) {
      const x = 18 - k * 12 - scroll + 0;
      if (x >= 7) seedling(x, 59, 1);
    }
    if (scroll < 11) seedling(30 - scroll, 59, scroll < 3 ? 0.6 : 1);
    // 苗の載る台
    part(() => {
      poly([[6, 30 + b], [13, 25 + b], [28, 41 + b], [22, 47 + b]], (x, y) => x - y > -30 ? "C" : "D");
      line(9, 30 + b, 23, 45 + b, "B");
    });
    for (let k = 0; k < 5; k++) {
      const x = 9 + k * 3.4, y = 27 + k * 3.6 + b - (f % 6 < 3 ? 0 : 1);
      part(() => {
        poly([[x - 2, y], [x + 4, y], [x + 3, y + 3], [x - 1, y + 3]], "2");
        line(x, y, x - 3, y - 7, "I"); line(x + 1, y, x + 1, y - 9, "H"); line(x + 2, y, x + 6, y - 7, "I");
        line(x + 1, y - 1, x - 1, y - 5, "H"); dot(x + 1, y - 9, "J"); dot(x - 3, y - 7, "J");
      });
    }
    // 交互に動く植え付け爪
    for (let k = 0; k < 2; k++) {
      const a = f * Math.PI / 6 + k * Math.PI;
      const tx = 20 + k * 7 + Math.cos(a) * 3, ty = 52 + Math.sin(a) * 5;
      part(() => {
        tube(23 + k * 4, 43 + b, tx, ty - 2, 1.4, 1.2, "ABCD");
        line(tx - 1, ty - 2, tx - 2, ty + 2, "E"); line(tx + 1, ty - 2, tx + 1, ty + 2, "D");
        if (Math.sin(a) > 0) { dot(tx, ty - 1, "I"); dot(tx - 1, ty - 3, "J"); }
      });
      if (Math.sin(a) > 0.8) { glint(tx - 3, 55, "W"); glint(tx + 3, 54, "j"); glint(tx + 4, 56, "W"); }
    }
    // 車体
    part(() => { rect(26, 43 + b, 30, 5, "B"); rect(26, 43 + b, 30, 1, "D"); });
    part(() => {
      poly([[29, 37 + b], [42, 37 + b], [46, 31 + b], [58, 33 + b], [62, 38 + b], [62, 45 + b], [29, 45 + b]], (x, y) => y < 35 + b ? "e" : y < 39 + b ? "d" : y < 43 + b ? "c" : "b");
      rect(48, 39 + b, 9, 1, "a"); rect(48, 41 + b, 9, 1, "a");
      rect(31, 39 + b, 14, 1, "e");
      rect(59, 36 + b, 3, 3, "q");
    });
    // 運転手
    part(() => { rect(30, 33 + b, 5, 5, "A"); rect(29, 29 + b, 2, 8, "B"); });
    part(() => {
      tube(35, 35 + b, 36, 27 + b, 4, 4, "fghi");
      tube(36, 35 + b, 43, 35 + b, 2.4, 2, "123");
    });
    part(() => { ell(37, 20 + b, 4.6, 4.6, "PQRS"); dot(40, 20 + b, "K"); dot(40, 19 + b, "K"); });
    part(() => { ell(37, 16 + b, 8.5, 2.4, "6789"); ell(37, 14 + b, 4, 3, "6789"); rect(34, 15 + b, 7, 1, "c"); });
    part(() => { tube(37, 28 + b, 45, 29 + b, 1.8, 1.4, "fghi"); ell(46, 29 + b, 1.8, 1.8, "PQR"); });
    part(() => { line(46, 26 + b, 48, 33 + b, "D"); line(44, 25 + b, 49, 28 + b, "E"); });
    // 車輪
    const spin = f * Math.PI / 24;
    for (const [x, r] of [[35, 9], [55, 8]]) {
      part(() => {
        for (let k = 0; k < 8; k++) {
          const a = spin * 2 + k * Math.PI / 4;
          ell(x + Math.cos(a) * r, 52 + Math.sin(a) * r, 1.6, 1.6, "AB");
        }
        ell(x, 52, r - 1, r - 1, "AAAB");
        ell(x, 52, r - 4, r - 4, "nopq");
        for (let k = 0; k < 4; k++) {
          const a = spin * 2 + k * Math.PI / 2;
          dot(x + Math.cos(a) * (r - 6), 52 + Math.sin(a) * (r - 6), "m");
        }
      });
    }
    // 水はね
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 2) % 6;
      glint(26 - t, 58 - t * (k % 2 ? 1 : 0.5) - 1, "W");
      glint(45 - t, 59 - t, "j");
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
return rice_transplanter_16bit;
},
function(){
const junk_ship_16bit = (() => {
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
  function rot(x, y, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    return [cx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca];
  }
  function glint(x, y, c) {
    post.push([Math.round(x) + DX, Math.round(y) + DY, c]);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(a * 2) * 1.4);
    const tilt = Math.sin(a * 2 - 1.2) * 0.035;
    const puff = (Math.sin(a * 2 + 0.6) + 1) / 2;
    const P = (x, y) => {
      const q = rot(x, y, 34, 50, tilt);
      return [q[0], q[1] + bob];
    };
    const L = (x0, y0, x1, y1, c) => { const m = P(x0, y0), n = P(x1, y1); line(m[0], m[1], n[0], n[1], c); };
    // 扇形の帆
    const sail = (mx, top, bot, wl, wr) => {
      part(() => { const m = P(mx, top - 3), n = P(mx, 46); tube(m[0], m[1], n[0], n[1], 1.1, 1.3, "123"); });
      const h = bot - top;
      const front = [], rear = [];
      for (let k = 0; k <= 4; k++) {
        const t = k / 4;
        const y = top + h * t;
        rear.push([mx - wl * (0.55 + 0.45 * t), y + (k === 0 ? 3 : 0)]);
        front.push([mx + wr * (0.5 + 0.5 * Math.sin(0.4 + t * 2.1)) + puff * 2 * Math.sin(t * Math.PI), y - (k === 0 ? 4 : 2) * 1]);
      }
      part(() => {
        for (let k = 0; k < 4; k++) {
          const fa = front[k], fb = front[k + 1], ra = rear[k], rb = rear[k + 1];
          const belly = [(fa[0] + fb[0]) / 2 + 1 + puff * 1.6, (fa[1] + fb[1]) / 2];
          const pts = [P(ra[0], ra[1]), P(fa[0], fa[1]), P(belly[0], belly[1]), P(fb[0], fb[1]), P(rb[0], rb[1])];
          const y0 = P(mx, ra[1])[1];
          poly(pts, (x, y) => {
            const d = y - y0 - (x - mx) * (fa[1] - ra[1]) / (wl + wr);
            const u = x - mx;
            if (u > wr * 0.5) return d < h / 8 ? "c" : "b";
            return d < h / 11 ? "e" : d < h / 6 ? "d" : "c";
          });
        }
        for (let k = 0; k <= 4; k++) {
          L(rear[k][0], rear[k][1], front[k][0], front[k][1], "2");
          L(rear[k][0], rear[k][1] + 1, front[k][0], front[k][1] + 1, "5");
        }
      });
    };
    sail(48, 20, 41, 6, 11);
    sail(27, 9, 41, 15, 10);
    // 旗
    const fl = Math.round(Math.sin(a * 4));
    part(() => {
      const q = [P(27, 4), P(17, 5 + fl), P(20, 7 + fl), P(17, 9 + fl), P(27, 8)];
      poly(q, "p");
    });
    // 船体
    part(() => {
      const hull = [P(5, 34), P(13, 37), P(16, 45), P(48, 46), P(64, 40), P(58, 52), P(50, 58), P(19, 58), P(9, 50)];
      poly(hull, (x, y) => {
        const d = y - bob - (x - 34) * tilt;
        if (d < 42) return "4";
        if (d < 46) return "3";
        if (d < 48) return "p";
        if (d < 50) return "c";
        return (Math.floor(d) % 3 === 0) ? "1" : d < 54 ? "3" : "2";
      });
      L(5, 34, 13, 37, "o"); L(5, 35, 13, 38, "q");
      L(16, 45, 48, 46, "5"); L(48, 46, 64, 40, "5");
    });
    // 船尾楼と船首の目
    part(() => {
      poly([P(8, 40), P(14, 40), P(14, 46), P(9, 46)], "9");
      L(11, 40, 11, 46, "2"); L(8, 43, 14, 43, "2");
    });
    part(() => { const q = P(53, 49); ell(q[0], q[1], 2.8, 2.6, "W"); rect(q[0], q[1] - 1, 2, 2, "K"); });
    for (let x = 20; x <= 44; x += 8) { const q = P(x, 52); ell(q[0], q[1], 1.8, 1.8, "1"); dot(q[0], q[1], "p"); }
    // 波
    part(() => {
      area(3, 52, 65, 65, (x, y) => {
        const top = 56 + Math.round(Math.sin((x + f * 1.5) * Math.PI / 9) * 1.8);
        const edge = y > 62 ? (y - 62) * 3 : 0;
        if (y < top || y > 64 || x < 3 + edge || x > 64 - edge) return "";
        if (y === top) return "W";
        if (y === top + 1) return "j";
        return y < 61 ? ((x + y * 4 + f) % 13 < 4 ? "i" : "h") : "g";
      });
    });
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 4) % 12;
      if (t < 7) { glint(58 + t * 0.7, 53 - t + k * 2, "W"); glint(61 - k * 2 + t * 0.3, 54 - t * 0.6, "j"); }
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
return junk_ship_16bit;
},
function(){
const loot_beam_16bit = (() => {
  const S = 76, OFF = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", Q: "#2c2234", R: "#4a3a50", W: "#ffffff",
    a: "#6e1423", b: "#a8202c", c: "#dc3a36", d: "#ff7058",
    e: "#4a2420", f: "#7a4028", g: "#ab6434", h: "#d89452",
    i: "#a5600f", j: "#e0961f", k: "#ffcb3d", l: "#fff09a",
    m: "#1f4f3a", n: "#34793f", o: "#62ac45", p: "#aedb5c",
    q: "#23386e", r: "#2f64b4", s: "#4fa4e4", t: "#a6dcff",
    u: "#3b2466", v: "#6a3ea8", w: "#9a68dc", x: "#cfa6ff",
    y: "#3d3a52", z: "#6c6a86", A: "#a7a8c0", B: "#d9dce8",
    C: "#b8446c", D: "#f07a9c", E: "#ffc0cc",
    F: "#9a5540", G: "#d58a62", H: "#f6b88a", I: "#ffdcb8",
    J: "#c9a46e", L: "#ecd09a", M: "#fff2cc",
    N: "#1e5a66", O: "#2f9a9a", P: "#8ce0d0",
    T: "#34201e", U: "#553228", V: "#7c4c34",
    X: "#f2a81d", Y: "#ffe94a", Z: "#ff8a2a"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const base = new Array(S * S), under = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  let g = base, only = null;

  function px(x, y, c) {
    x = rd(x) + OFF; y = rd(y) + OFF;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (only && (!g[i] || only.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c) {
    x = rd(x); y = rd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(c, nx, ny, d) {
    const n = c.length;
    if (n === 1) return c;
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy) - m; y <= cy + m; y++) {
      for (let x = Math.floor(cx) - m; x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
        if (d <= 1) px(x, y, tone(c, a * ca - b * sa, a * sa + b * ca, d));
      }
    }
  }
  function poly(pts, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (!inside) continue;
        if (typeof c === "function") { px(x, y, c(x, y)); continue; }
        if (c.length === 1) { px(x, y, c); continue; }
        const nx = (2 * x - x0 - x1) / (x1 - x0 || 1), ny = (2 * y - y0 - y1) / (y1 - y0 || 1);
        px(x, y, tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x - x0 - ux * t, dy = y - y0 - uy * t, r = r0 + (r1 - r0) * t;
        const d = (dx * dx + dy * dy) / (r * r);
        if (d <= 1) px(x, y, tone(c, dx / r, dy / r, d));
      }
    }
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    const e = edge || "K";
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function back(fn) { const prev = g; g = under; fn(); g = prev; }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function clipTo(keys, fn) { only = keys; fn(); only = null; }
  function spark(x, y, r, c, c2) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r && r > 1 ? c : c2 || c;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
      px(x, y, "W");
    });
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function steam(x0, yb, h, t, off) {
    back(() => {
      for (let k = 0; k < h; k++) {
        const s = (((k - rd(t * 24 / (2 * PI)) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        px(x, yb - k, "B"); px(x + 1, yb - k, "A");
        if (s > 1 && s < 6) px(x - 1, yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    back(() => {
      for (let y = 9; y <= 54; y++) {
        const w = rd(9 + (y - 9) * 0.07 + 1.5 * sin(y * 0.3 + t * 3));
        for (let dx = -w - 3; dx <= w + 3; dx++) {
          const a = Math.abs(dx), flow = (y + f * 2) % 8;
          let c = "";
          if (a <= 2) c = flow < 3 ? "W" : "l";
          else if (a <= 5) c = flow < 2 && a < 5 ? "l" : "k";
          else if (a <= w - 2) c = (dx * 3 + 60) % 7 < 2 ? "x" : "w";
          else if (a <= w) c = "v";
          else if ((dx + y + f) % 4 === 0 && (y + f) % 2 === 0) c = "v";
          if (y < 14 && a > (y - 8) * 2) c = "";
          if (c) px(34 + dx, y, c);
        }
      }
      ell(34, 57, 24, 6, "u");
      ell(34, 57, 21, 5, "w");
      ell(34, 57, 16, 3.5, "k");
    });
    part(() => {
      ell(34, 51, 13, 10, "efgh");
      poly([[28, 45], [40, 45], [38, 41], [30, 41]], "g");
      poly([[27, 36], [31, 39], [34, 36], [37, 39], [41, 36], [38, 42], [30, 42]], "h");
    });
    part(() => {
      rect(28, 41, 13, 3, "k");
      rect(28, 43, 13, 1, "j");
    });
    part(() => {
      ell(38, 44, 2, 2, "ijkl");
      seg(39, 45, 41 + sin(t * 2), 51, 1, 1, "j");
    });
    part(() => {
      poly([[34, 48], [38, 52], [34, 56], [30, 52]], "v");
      poly([[34, 49], [37, 52], [34, 52]], "x");
      poly([[31, 52], [34, 52], [34, 55]], "w");
    }, "i");
    line(26, 48, 25, 53, "h");
    px(24, 55, "g");
    for (let i = 0; i < 10; i++) {
      const s = (f / 48 + i / 10) % 1;
      const a = s * 4 * PI + i * 1.9;
      const x = 34 + cos(a) * (19 - s * 9), y = 53 - s * 42;
      const col = i % 2 ? "k" : "x", hi = i % 2 ? "l" : "W";
      const draw = () => {
        px(x, y, hi); px(x + 1, y, col); px(x, y + 1, col); px(x - 1, y, col); px(x, y - 1, col);
      };
      if (sin(a) > 0) front(draw); else back(draw);
    }
    const r = [3, 4, 5, 6, 5, 4][Math.floor(f / 4) % 6];
    spark(34, 10, r, "k", "l");
    front(() => {
      px(33, 9, "l"); px(35, 9, "l"); px(33, 11, "l"); px(35, 11, "l");
    });
    if (f % 24 < 12) spark(17, 22, f % 24 < 6 ? 2 : 1, "x", "W");
    else spark(52, 30, f % 24 < 18 ? 2 : 1, "k", "l");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) c = "K";
        }
        if (!c) c = under[i];
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(""); under.fill(""); over.fill("");
    g = base; only = null;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return loot_beam_16bit;
},
function(){
const ammo_magazine_16bit = (() => {
  const S = 76, OFF = 4, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", Q: "#2c2234", R: "#4a3a50", W: "#ffffff",
    a: "#6e1423", b: "#a8202c", c: "#dc3a36", d: "#ff7058",
    e: "#4a2420", f: "#7a4028", g: "#ab6434", h: "#d89452",
    i: "#a5600f", j: "#e0961f", k: "#ffcb3d", l: "#fff09a",
    m: "#1f4f3a", n: "#34793f", o: "#62ac45", p: "#aedb5c",
    q: "#23386e", r: "#2f64b4", s: "#4fa4e4", t: "#a6dcff",
    u: "#3b2466", v: "#6a3ea8", w: "#9a68dc", x: "#cfa6ff",
    y: "#3d3a52", z: "#6c6a86", A: "#a7a8c0", B: "#d9dce8",
    C: "#b8446c", D: "#f07a9c", E: "#ffc0cc",
    F: "#9a5540", G: "#d58a62", H: "#f6b88a", I: "#ffdcb8",
    J: "#c9a46e", L: "#ecd09a", M: "#fff2cc",
    N: "#1e5a66", O: "#2f9a9a", P: "#8ce0d0",
    T: "#34201e", U: "#553228", V: "#7c4c34",
    X: "#f2a81d", Y: "#ffe94a", Z: "#ff8a2a"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const base = new Array(S * S), under = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  let g = base, only = null;

  function px(x, y, c) {
    x = rd(x) + OFF; y = rd(y) + OFF;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (only && (!g[i] || only.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c) {
    x = rd(x); y = rd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(c, nx, ny, d) {
    const n = c.length;
    if (n === 1) return c;
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy) - m; y <= cy + m; y++) {
      for (let x = Math.floor(cx) - m; x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
        if (d <= 1) px(x, y, tone(c, a * ca - b * sa, a * sa + b * ca, d));
      }
    }
  }
  function poly(pts, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (!inside) continue;
        if (typeof c === "function") { px(x, y, c(x, y)); continue; }
        if (c.length === 1) { px(x, y, c); continue; }
        const nx = (2 * x - x0 - x1) / (x1 - x0 || 1), ny = (2 * y - y0 - y1) / (y1 - y0 || 1);
        px(x, y, tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x - x0 - ux * t, dy = y - y0 - uy * t, r = r0 + (r1 - r0) * t;
        const d = (dx * dx + dy * dy) / (r * r);
        if (d <= 1) px(x, y, tone(c, dx / r, dy / r, d));
      }
    }
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    const e = edge || "K";
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function back(fn) { const prev = g; g = under; fn(); g = prev; }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function clipTo(keys, fn) { only = keys; fn(); only = null; }
  function spark(x, y, r, c, c2) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r && r > 1 ? c : c2 || c;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
      px(x, y, "W");
    });
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function steam(x0, yb, h, t, off) {
    back(() => {
      for (let k = 0; k < h; k++) {
        const s = (((k - rd(t * 24 / (2 * PI)) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        px(x, yb - k, "B"); px(x + 1, yb - k, "A");
        if (s > 1 && s < 6) px(x - 1, yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    part(() => {
      poly([[14, 8], [46, 8], [46, 58], [14, 58]], "y");
      rect(17, 11, 27, 46, "q");
      for (let y = 11; y < 57; y++) { px(18, y, "r"); px(19, y, "r"); px(42, y, "R"); }
    });
    part(() => {
      poly([[14, 4], [22, 4], [20, 10], [14, 11]], "zzAB");
      poly([[38, 4], [46, 4], [46, 11], [40, 10]], "yzzA");
    });
    const gone = f < 48 ? Math.min(7, Math.floor(f / 6)) : 0;
    const lift = f >= 48 ? rd(48 * Math.pow(1 - (f - 47) / 13, 2)) : 0;
    for (let n = gone; n < 7; n++) {
      const y = 11 + n * 7 + lift, x = n % 2 ? 21 : 18;
      if (y > 52) continue;
      part(() => {
        rect(x + 2, y, 14, 6, "k");
        rect(x + 2, y, 14, 1, "l");
        rect(x + 2, y + 1, 14, 1, "Y");
        rect(x + 2, y + 4, 14, 1, "j");
        rect(x + 2, y + 5, 14, 1, "i");
        rect(x, y, 2, 6, "j");
        px(x, y, "k"); px(x, y + 1, "l");
        rect(x + 4, y, 1, 6, "i");
        poly([[x + 16, y], [x + 20, y], [x + 24, y + 2], [x + 24, y + 4], [x + 20, y + 6], [x + 16, y + 6]], "g");
        rect(x + 16, y + 1, 5, 1, "H");
        rect(x + 16, y + 2, 7, 1, "h");
        rect(x + 16, y + 5, 4, 1, "f");
      });
    }
    if (f >= 42 && f < 48) {
      const y = 11 + 6 * 7;
      part(() => { rect(18, y + 2, 25, 4, f % 4 < 2 ? "c" : "a"); });
    }
    line(21, 13, 27, 13, "t");
    for (let y = 14; y < 24; y++) px(20, y, "t");
    px(20, 27, "t"); px(20, 28, "s");
    part(() => {
      poly([[11, 58], [49, 58], [51, 64], [9, 64]], "z");
      rect(12, 59, 36, 1, "A");
      rect(13, 62, 34, 1, "y");
    });
    const left = f >= 48 ? (f >= 54 ? 7 : 0) : 7 - gone;
    part(() => { rect(52, 9, 10, 46, "y"); rect(53, 10, 8, 44, "Q"); });
    for (let n = 0; n < 7; n++) {
      const y = 11 + n * 6, on = n >= 7 - left;
      const low = left <= 2;
      rect(54, y, 6, 5, on ? (low ? "c" : "o") : "R");
      if (on) { rect(54, y, 6, 1, low ? "d" : "p"); rect(54, y + 4, 6, 1, low ? "b" : "n"); }
    }
    if (f >= 54) spark(40, 14, 3 - Math.floor((f - 54) / 2), "l", "W");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) c = "K";
        }
        if (!c) c = under[i];
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(""); under.fill(""); over.fill("");
    g = base; only = null;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return ammo_magazine_16bit;
},
function(){
const stave_church_16bit = (() => {
  const S = 76, OFF = 4, N = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", Q: "#2c2234", R: "#4a3a50", W: "#ffffff",
    a: "#6e1423", b: "#a8202c", c: "#dc3a36", d: "#ff7058",
    e: "#4a2420", f: "#7a4028", g: "#ab6434", h: "#d89452",
    i: "#a5600f", j: "#e0961f", k: "#ffcb3d", l: "#fff09a",
    m: "#1f4f3a", n: "#34793f", o: "#62ac45", p: "#aedb5c",
    q: "#23386e", r: "#2f64b4", s: "#4fa4e4", t: "#a6dcff",
    u: "#3b2466", v: "#6a3ea8", w: "#9a68dc", x: "#cfa6ff",
    y: "#3d3a52", z: "#6c6a86", A: "#a7a8c0", B: "#d9dce8",
    C: "#b8446c", D: "#f07a9c", E: "#ffc0cc",
    F: "#9a5540", G: "#d58a62", H: "#f6b88a", I: "#ffdcb8",
    J: "#c9a46e", L: "#ecd09a", M: "#fff2cc",
    N: "#1e5a66", O: "#2f9a9a", P: "#8ce0d0",
    T: "#34201e", U: "#553228", V: "#7c4c34",
    X: "#f2a81d", Y: "#ffe94a", Z: "#ff8a2a"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const base = new Array(S * S), under = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  let g = base, only = null;

  function px(x, y, c) {
    x = rd(x) + OFF; y = rd(y) + OFF;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (only && (!g[i] || only.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c) {
    x = rd(x); y = rd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(c, nx, ny, d) {
    const n = c.length;
    if (n === 1) return c;
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy) - m; y <= cy + m; y++) {
      for (let x = Math.floor(cx) - m; x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
        if (d <= 1) px(x, y, tone(c, a * ca - b * sa, a * sa + b * ca, d));
      }
    }
  }
  function poly(pts, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (!inside) continue;
        if (typeof c === "function") { px(x, y, c(x, y)); continue; }
        if (c.length === 1) { px(x, y, c); continue; }
        const nx = (2 * x - x0 - x1) / (x1 - x0 || 1), ny = (2 * y - y0 - y1) / (y1 - y0 || 1);
        px(x, y, tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x - x0 - ux * t, dy = y - y0 - uy * t, r = r0 + (r1 - r0) * t;
        const d = (dx * dx + dy * dy) / (r * r);
        if (d <= 1) px(x, y, tone(c, dx / r, dy / r, d));
      }
    }
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    const e = edge || "K";
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function back(fn) { const prev = g; g = under; fn(); g = prev; }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function clipTo(keys, fn) { only = keys; fn(); only = null; }
  function spark(x, y, r, c, c2) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r && r > 1 ? c : c2 || c;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
      px(x, y, "W");
    });
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function steam(x0, yb, h, t, off) {
    back(() => {
      for (let k = 0; k < h; k++) {
        const s = (((k - rd(t * 24 / (2 * PI)) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        px(x, yb - k, "B"); px(x + 1, yb - k, "A");
        if (s > 1 && s < 6) px(x - 1, yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    const warm = f % 16 < 8 ? "k" : "Y";
    function roof(cx, top, bot, tw, bw) {
      part(() => {
        poly([[cx - tw, top], [cx + tw, top], [cx + bw, bot], [cx - bw, bot]], (x, y) => {
          const row = (y - top) % 3;
          if (row === 2) return "T";
          if ((x + (Math.floor((y - top) / 3) % 2) * 2) % 4 === 0) return "e";
          return x < cx - 2 ? (row === 0 ? "V" : "U") : "U";
        });
      });
      line(cx - bw + 1, bot - 1, cx - tw, top, "W");
      for (let x = cx - bw + 1; x < cx + bw - 1; x++) if (hash(x, bot) % 5 < 3) px(x, bot - 1, x < cx ? "W" : "B");
      for (let x = cx - tw; x <= cx + tw; x++) px(x, top, x < cx + 2 ? "W" : "B");
    }
    function dragon(x, y, d) {
      part(() => {
        curve(bez([x, y + 3], [x + d * 4, y + 1], [x + d * 5, y - 4], 6), 1.4, 1.1, "g");
        rect(x + d * 5 - 1, y - 6, 3, 3, "g");
        px(x + d * 7, y - 5, "h"); px(x + d * 7, y - 3, "g"); px(x + d * 8, y - 6, "h");
        px(x + d * 4, y - 7, "h"); px(x + d * 3, y - 8, "h");
        px(x + d * 5, y - 5, "Y");
      });
    }
    part(() => {
      rect(33, 8, 3, 8, "V");
      rect(34, 4, 1, 5, "k");
      rect(32, 5, 5, 1, "k");
    });
    part(() => {
      rect(29, 17, 11, 8, "f");
      rect(29, 17, 3, 8, "g");
    });
    roof(34, 12, 19, 1, 10);
    dragon(42, 17, 1);
    dragon(26, 17, -1);
    part(() => {
      rect(24, 28, 21, 9, "f");
      rect(24, 28, 4, 9, "g");
      for (let x = 28; x < 45; x += 4) rect(x, 28, 1, 9, "e");
    });
    part(() => { rect(31, 28, 3, 4, warm); rect(36, 28, 3, 4, warm); });
    roof(34, 21, 29, 4, 16);
    dragon(47, 26, 1);
    dragon(21, 26, -1);
    part(() => {
      rect(14, 43, 41, 18, "f");
      rect(14, 43, 7, 18, "g");
      for (let x = 18; x < 55; x += 4) rect(x, 43, 1, 18, "e");
      rect(14, 58, 41, 3, "U");
    });
    roof(34, 34, 45, 8, 27);
    dragon(57, 41, 1);
    dragon(11, 41, -1);
    part(() => {
      poly([[27, 49], [34, 40], [41, 49]], "U");
      rect(28, 48, 13, 13, "V");
    });
    line(27, 49, 34, 41, "W");
    line(34, 41, 41, 49, "B");
    part(() => {
      ell(34.5, 52, 4, 4, "T");
      rect(31, 52, 8, 9, "T");
      rect(32, 52, 6, 9, "f");
      rect(34, 52, 1, 9, "e");
      px(36, 56, "k");
    });
    for (const x of [18, 24, 45, 51]) {
      part(() => { rect(x - 1, 50, 4, 6, warm); px(x - 1, 50, "V"); px(x + 2, 50, "V"); });
      rect(x - 1, 52, 4, 1, "i");
    }
    part(() => {
      ell(20, 63, 16, 3, "ABW");
      ell(48, 63, 16, 3, "ABW");
      rect(20, 62, 29, 3, "B");
      rect(26, 61, 17, 1, "W");
    });
    for (let i = 0; i < 18; i++) {
      const x = 3 + hash(i, 7) % 61 + rd(1.6 * sin(t * 2 + i));
      const y = 2 + (hash(i, 3) % 64 + f) % 64;
      front(() => {
        px(x, y, "W");
        if (i % 3 === 0) { px(x + 1, y, "t"); px(x, y + 1, "t"); }
      });
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) c = "K";
        }
        if (!c) c = under[i];
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(""); under.fill(""); over.fill("");
    g = base; only = null;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return stave_church_16bit;
},
function(){
const noborigama_16bit = (() => {
  const S = 76, OFF = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", Q: "#2c2234", R: "#4a3a50", W: "#ffffff",
    a: "#6e1423", b: "#a8202c", c: "#dc3a36", d: "#ff7058",
    e: "#4a2420", f: "#7a4028", g: "#ab6434", h: "#d89452",
    i: "#a5600f", j: "#e0961f", k: "#ffcb3d", l: "#fff09a",
    m: "#1f4f3a", n: "#34793f", o: "#62ac45", p: "#aedb5c",
    q: "#23386e", r: "#2f64b4", s: "#4fa4e4", t: "#a6dcff",
    u: "#3b2466", v: "#6a3ea8", w: "#9a68dc", x: "#cfa6ff",
    y: "#3d3a52", z: "#6c6a86", A: "#a7a8c0", B: "#d9dce8",
    C: "#b8446c", D: "#f07a9c", E: "#ffc0cc",
    F: "#9a5540", G: "#d58a62", H: "#f6b88a", I: "#ffdcb8",
    J: "#c9a46e", L: "#ecd09a", M: "#fff2cc",
    N: "#1e5a66", O: "#2f9a9a", P: "#8ce0d0",
    T: "#34201e", U: "#553228", V: "#7c4c34",
    X: "#f2a81d", Y: "#ffe94a", Z: "#ff8a2a"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const base = new Array(S * S), under = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  let g = base, only = null;

  function px(x, y, c) {
    x = rd(x) + OFF; y = rd(y) + OFF;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (only && (!g[i] || only.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c) {
    x = rd(x); y = rd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(c, nx, ny, d) {
    const n = c.length;
    if (n === 1) return c;
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy) - m; y <= cy + m; y++) {
      for (let x = Math.floor(cx) - m; x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
        if (d <= 1) px(x, y, tone(c, a * ca - b * sa, a * sa + b * ca, d));
      }
    }
  }
  function poly(pts, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (!inside) continue;
        if (typeof c === "function") { px(x, y, c(x, y)); continue; }
        if (c.length === 1) { px(x, y, c); continue; }
        const nx = (2 * x - x0 - x1) / (x1 - x0 || 1), ny = (2 * y - y0 - y1) / (y1 - y0 || 1);
        px(x, y, tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x - x0 - ux * t, dy = y - y0 - uy * t, r = r0 + (r1 - r0) * t;
        const d = (dx * dx + dy * dy) / (r * r);
        if (d <= 1) px(x, y, tone(c, dx / r, dy / r, d));
      }
    }
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    const e = edge || "K";
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function back(fn) { const prev = g; g = under; fn(); g = prev; }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function clipTo(keys, fn) { only = keys; fn(); only = null; }
  function spark(x, y, r, c, c2) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r && r > 1 ? c : c2 || c;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
      px(x, y, "W");
    });
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function steam(x0, yb, h, t, off) {
    back(() => {
      for (let k = 0; k < h; k++) {
        const s = (((k - rd(t * 24 / (2 * PI)) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        px(x, yb - k, "B"); px(x + 1, yb - k, "A");
        if (s > 1 && s < 6) px(x - 1, yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    part(() => {
      poly([[3, 56], [18, 49], [34, 42], [50, 33], [65, 29], [65, 63], [3, 63]], (x, y) => {
        const h = hash(x, y) % 17;
        return h === 0 ? "h" : h < 3 ? "f" : h < 5 ? "V" : "g";
      });
    });
    for (let i = 0; i < 9; i++) {
      const x = 5 + i * 7;
      part(() => { ell(x, 61, 3.4, 2.4, "yzA"); });
    }
    part(() => {
      rect(54, 14, 8, 21, "f");
      rect(54, 14, 3, 21, "g");
      for (let y = 17; y < 35; y += 4) rect(54, y, 8, 1, "e");
      rect(53, 12, 10, 3, "V");
      rect(53, 12, 4, 1, "h");
    });
    for (let i = 0; i < 3; i++) {
      const s = (f / 48 + i / 3) % 1;
      const x = 58 - s * 24, y = 9 - s * 2 + sin(s * 6) * 1.5, r = 2.2 + sin(s * PI) * 2.6;
      part(() => { ell(x, y, r, r * 0.85, "zAAB"); });
    }
    const domes = [[48, 34, 9, 11], [37, 40, 10, 12], [26, 46, 10, 12], [14, 53, 11, 13]];
    for (let n = 0; n < domes.length; n++) {
      const [cx, cy, rx, ry] = domes[n];
      const order = 3 - n;
      const lv = 1 + cos(t - order * 1.3);
      const hot = lv > 1.4 ? 2 : lv > 0.6 ? 1 : 0;
      part(() => {
        poly([[cx - rx, cy], [cx - rx + 1, cy - ry * 0.55], [cx - rx * 0.55, cy - ry * 0.9], [cx, cy - ry], [cx + rx * 0.55, cy - ry * 0.9], [cx + rx - 1, cy - ry * 0.55], [cx + rx, cy], [cx + rx, cy + 4], [cx - rx, cy + 5]], (x, y) => {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          const v = -nx * 0.6 - ny * 0.5 + (hash(x, y) % 7 === 0 ? -0.25 : 0);
          return v > 0.65 ? "L" : v > 0.3 ? "h" : v > -0.25 ? "g" : "V";
        });
        line(cx - rx, cy + 1, cx + rx, cy + 1, "f");
      });
      part(() => {
        ell(cx, cy - 2, 4, 5, "e");
        rect(cx - 4, cy - 2, 9, 6, "e");
      });
      const inner = ["a", "c", "Z"][hot], mid = ["b", "Z", "k"][hot], core = ["c", "k", "l"][hot];
      ell(cx, cy - 1, 2.6, 3.6, inner);
      rect(cx - 2, cy, 5, 3, inner);
      const fl = (f + n * 3) % 6 < 3 ? 1 : 0;
      ell(cx - fl + 0.5, cy + 1, 1.8, 2.2 + fl, mid);
      rect(cx - 1 + fl, cy + 1, 2, 2, core);
      if (hot === 2) front(() => { px(cx - 3, cy - 6 - (f % 4), "Z"); px(cx + 3, cy - 7 - ((f + 2) % 4), "k"); });
    }
    part(() => {
      seg(3, 52, 9, 58, 1.6, 1.6, "UVg");
      seg(3, 58, 9, 53, 1.6, 1.6, "UVg");
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) c = "K";
        }
        if (!c) c = under[i];
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(""); under.fill(""); over.fill("");
    g = base; only = null;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return noborigama_16bit;
},
function(){
const roadside_market_16bit = (() => {
  const S = 76, OFF = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", Q: "#2c2234", R: "#4a3a50", W: "#ffffff",
    a: "#6e1423", b: "#a8202c", c: "#dc3a36", d: "#ff7058",
    e: "#4a2420", f: "#7a4028", g: "#ab6434", h: "#d89452",
    i: "#a5600f", j: "#e0961f", k: "#ffcb3d", l: "#fff09a",
    m: "#1f4f3a", n: "#34793f", o: "#62ac45", p: "#aedb5c",
    q: "#23386e", r: "#2f64b4", s: "#4fa4e4", t: "#a6dcff",
    u: "#3b2466", v: "#6a3ea8", w: "#9a68dc", x: "#cfa6ff",
    y: "#3d3a52", z: "#6c6a86", A: "#a7a8c0", B: "#d9dce8",
    C: "#b8446c", D: "#f07a9c", E: "#ffc0cc",
    F: "#9a5540", G: "#d58a62", H: "#f6b88a", I: "#ffdcb8",
    J: "#c9a46e", L: "#ecd09a", M: "#fff2cc",
    N: "#1e5a66", O: "#2f9a9a", P: "#8ce0d0",
    T: "#34201e", U: "#553228", V: "#7c4c34",
    X: "#f2a81d", Y: "#ffe94a", Z: "#ff8a2a"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const base = new Array(S * S), under = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  let g = base, only = null;

  function px(x, y, c) {
    x = rd(x) + OFF; y = rd(y) + OFF;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (only && (!g[i] || only.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c) {
    x = rd(x); y = rd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(c, nx, ny, d) {
    const n = c.length;
    if (n === 1) return c;
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy) - m; y <= cy + m; y++) {
      for (let x = Math.floor(cx) - m; x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
        if (d <= 1) px(x, y, tone(c, a * ca - b * sa, a * sa + b * ca, d));
      }
    }
  }
  function poly(pts, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (!inside) continue;
        if (typeof c === "function") { px(x, y, c(x, y)); continue; }
        if (c.length === 1) { px(x, y, c); continue; }
        const nx = (2 * x - x0 - x1) / (x1 - x0 || 1), ny = (2 * y - y0 - y1) / (y1 - y0 || 1);
        px(x, y, tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x - x0 - ux * t, dy = y - y0 - uy * t, r = r0 + (r1 - r0) * t;
        const d = (dx * dx + dy * dy) / (r * r);
        if (d <= 1) px(x, y, tone(c, dx / r, dy / r, d));
      }
    }
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    const e = edge || "K";
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function back(fn) { const prev = g; g = under; fn(); g = prev; }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function clipTo(keys, fn) { only = keys; fn(); only = null; }
  function spark(x, y, r, c, c2) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r && r > 1 ? c : c2 || c;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
      px(x, y, "W");
    });
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function steam(x0, yb, h, t, off) {
    back(() => {
      for (let k = 0; k < h; k++) {
        const s = (((k - rd(t * 24 / (2 * PI)) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        px(x, yb - k, "B"); px(x + 1, yb - k, "A");
        if (s > 1 && s < 6) px(x - 1, yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    part(() => {
      rect(17, 27, 42, 33, "g");
      for (let x = 17; x < 59; x += 5) rect(x, 27, 1, 33, "f");
      rect(21, 35, 34, 14, "e");
      rect(23, 38, 30, 1, "V");
      rect(23, 45, 30, 1, "V");
    });
    for (let i = 0; i < 6; i++) {
      ell(26 + i * 5, 43, 2, 2, ["abcd", "ijkl", "mnop"][i % 3]);
    }
    part(() => {
      poly([[38, 6], [65, 27], [62, 30], [38, 12], [14, 30], [11, 27]], (x, y) => (x + y * 2) % 6 === 0 ? "a" : x < 38 ? (y % 3 === 0 ? "d" : "c") : (y % 3 === 0 ? "c" : "b"));
    });
    part(() => {
      poly([[38, 12], [57, 27], [19, 27]], (x, y) => y % 4 === 0 ? "J" : x < 32 ? "M" : "L");
    });
    part(() => { ell(38, 21, 6, 5, "JMMW"); });
    part(() => {
      ell(37, 22, 2.5, 3, "ABW");
      seg(39, 19, 41, 17, 1, 1, "o");
      seg(37, 19, 35, 17, 1, 1, "n");
    }, "g");
    part(() => {
      for (let x = 16; x < 60; x++) {
        const green = Math.floor((x - 16) / 5) % 2 === 0;
        const tip = (x - 16) % 5;
        const len = tip === 0 || tip === 4 ? 6 : 7;
        for (let y = 28; y < 28 + len; y++) px(x, y, green ? (y < 30 ? "p" : "o") : (y < 30 ? "W" : "B"));
      }
      rect(16, 33, 44, 1, "n");
    });
    part(() => {
      rect(15, 53, 46, 3, "h");
      rect(15, 55, 46, 1, "g");
      rect(17, 56, 3, 7, "f");
      rect(56, 56, 3, 7, "f");
    });
    const veg = [[22, 0], [34, 1], [46, 2], [56, 3]];
    for (const [x, kind] of veg) {
      part(() => {
        if (kind === 0) {
          ell(x - 3, 47, 3, 3, "abcd"); ell(x + 3, 47, 3, 3, "abcd"); ell(x, 45, 3, 3, "abcd");
          px(x, 42, "o"); px(x - 3, 44, "o"); px(x + 3, 44, "o");
        } else if (kind === 1) {
          ell(x - 2, 46, 4, 4, "nopp"); ell(x + 4, 47, 3, 3, "mnop");
          line(x - 3, 44, x - 1, 48, "p");
        } else if (kind === 2) {
          seg(x - 5, 48, x + 3, 43, 2.2, 0.8, "cZZk");
          seg(x - 2, 49, x + 5, 45, 2.2, 0.8, "cZZk");
          line(x - 6, 48, x - 7, 44, "o"); line(x - 4, 49, x - 6, 47, "n");
        } else {
          seg(x - 2, 47, x + 1, 43, 2.8, 1.8, "uuvw");
          px(x + 2, 42, "o"); px(x + 1, 41, "o");
        }
      });
      part(() => {
        poly([[x - 6, 48], [x + 6, 48], [x + 5, 54], [x - 5, 54]], (i, j) => (i + j) % 3 === 0 ? "f" : j === 48 ? "L" : "J");
      });
    }
    part(() => { rect(4, 9, 2, 54, "A"); rect(4, 9, 1, 54, "B"); rect(4, 10, 12, 1, "A"); });
    part(() => {
      for (let y = 12; y < 46; y++) {
        const d = rd(sin(y * 0.22 - t * 2) * Math.min(1, (y - 11) / 14));
        for (let x = 0; x < 9; x++) {
          let c = cos(y * 0.22 - t * 2) > 0.3 ? "b" : "c";
          if ((y >= 15 && y < 17) || (y >= 41 && y < 43)) c = "W";
          const dx = x - 4, dy = y - 29;
          if (dx * dx + dy * dy < 13) c = "M";
          if ((dx * dx + (dy - 1) * (dy - 1) < 4) || (x === 4 && dy === -2)) c = "n";
          px(7 + x + (x > 2 ? d : 0), y, c);
        }
      }
    });
    px(6, 14, "y"); px(6, 24, "y"); px(6, 34, "y"); px(6, 43, "y");
    const gl = [[20, 45], [34, 43], [47, 44], [55, 43]][Math.floor(f / 12)];
    const s = f % 12;
    if (s < 8) spark(gl[0], gl[1], s < 2 || s > 5 ? 1 : 2, "l", "W");
    part(() => { ell(38, 63, 24, 1.6, "z"); });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) c = "K";
        }
        if (!c) c = under[i];
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(""); under.fill(""); over.fill("");
    g = base; only = null;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return roadside_market_16bit;
}
]);
