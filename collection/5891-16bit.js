window.pixelBatch("5891-16bit",[
function(){
const gogatsu_kabuto_16bit = (() => {
  const S = 76, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    part(() => {
      rect(10, 54, 49, 4, (x, y) => y === 54 ? "M" : x < 24 ? "X" : "V");
      rect(13, 58, 6, 5, "V"); rect(50, 58, 6, 5, "U");
      rect(19, 58, 31, 2, "U");
      line(14, 55, 30, 55, "s");
      for (const x of [20, 34, 48]) { px(x, 56, "o"); px(x + 1, 56, "n"); }
    });
    const iris = (x, s, o) => {
      const sw = Math.round(Math.sin(f * TAU / 24 + o));
      part(() => {
        seg(x, 54, x + sw, 33, 1.2, 1, "GH");
        poly([[x - s * 4, 54], [x - s * 6 + sw, 34], [x - s * 1, 54]], "H");
        poly([[x + s * 1, 54], [x + s * 5 + sw, 39], [x + s * 3, 54]], "G");
      });
      part(() => {
        ell(x + sw - 3, 34, 3, 3.5, "QRY");
        ell(x + sw + 3, 34, 3, 3.5, "QRY");
        ell(x + sw, 29, 2.5, 5, "RYZ");
        px(x + sw, 33, "o"); px(x + sw, 34, "o"); px(x + sw - 3, 33, "p"); px(x + sw + 3, 33, "p");
      });
    };
    iris(9, 1, 0);
    iris(59, -1, 2);
    part(() => {
      for (let k = 2; k >= 0; k--) {
        const y = 38 + k * 5, w = 13 + k * 3;
        part(() => {
          poly([[34 - w, y + 2], [34 - w + 4, y - 2], [34 + w - 4, y - 2], [34 + w, y + 2], [34 + w - 1, y + 5], [34 - w + 1, y + 5]], (x, yy) => yy >= y + 3 ? "o" : x % 4 === 0 ? "c" : x < 30 ? "X" : "V");
        });
      }
    });
    part(() => {
      ell(34, 37, 13, 13, (x, y, d) => y > 39 ? null : (x - 34) % 5 === 0 ? "M" : x < 27 ? "X" : x < 40 ? "V" : "U");
      rect(21, 38, 27, 3, (x) => x < 30 ? "p" : x < 40 ? "o" : "n");
    });
    ell(27, 30, 2, 3, "N");
    part(() => {
      poly([[26, 41], [42, 41], [39, 47], [34, 45], [29, 47]], "a");
      line(28, 42, 40, 42, "c");
    });
    const horn = s => {
      const pts = [[34 + s * 4, 31], [34 + s * 12, 27], [34 + s * 18, 19], [34 + s * 20, 12], [34 + s * 19, 6]];
      part(() => {
        seg(pts[0][0], pts[0][1], pts[1][0], pts[1][1], 2.6, 3.2, "mnop");
        seg(pts[1][0], pts[1][1], pts[2][0], pts[2][1], 3.2, 3.2, "mnop");
        seg(pts[2][0], pts[2][1], pts[3][0], pts[3][1], 3.2, 2.2, "mnop");
        seg(pts[3][0], pts[3][1], pts[4][0], pts[4][1], 2.2, 0.6, "nop");
      });
      const t = ((f + (s > 0 ? 8 : 0)) % 24) / 16;
      if (t < 1) {
        const i = Math.min(3, Math.floor(t * 4)), u = t * 4 - i;
        const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u;
        spark(x, y, 2, "p");
      }
    };
    horn(-1);
    horn(1);
    part(() => {
      ell(34, 29, 6, 6, "mnop");
      ell(34, 29, 3, 3, "abde");
    });
    for (const s of [-1, 1]) {
      part(() => {
        const sw = Math.round(Math.sin(f * TAU / 16 + s));
        curve([[34 + s * 12, 41], [34 + s * 9, 48], [34 + s * 2, 49]], 1, "d");
        seg(34 + s * 6, 49, 34 + s * 7 + sw, 53, 1, 2, "cde");
      });
    }
    part(() => { ell(34, 49, 2.5, 2, "cde"); });
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gogatsu_kabuto_16bit;
},
function(){
const timbales_16bit = (() => {
  const S = 76, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const beat = f % 12;
    const hitL = beat < 3, hitR = beat >= 6 && beat < 9, hitBell = f % 24 >= 15 && f % 24 < 18;
    part(() => {
      seg(34, 40, 34, 58, 1.8, 1.8, "MNOP");
      seg(34, 54, 20, 62, 1.5, 1.5, "MNO");
      seg(34, 54, 48, 62, 1.5, 1.5, "LMN");
      seg(34, 40, 34, 24, 1.2, 1.2, "NOP");
    });
    const drum = (cx, rx, hit) => {
      const cy = 36 + (hit ? 1 : 0);
      part(() => {
        rect(cx - rx, cy, rx * 2 + 1, 12, (x) => {
          const u = (x - cx) / rx;
          return u < -0.75 ? "N" : u < -0.5 ? "P" : u < -0.35 ? "W" : u < 0.1 ? "O" : u < 0.55 ? "N" : u < 0.8 ? "M" : "O";
        });
        ell(cx, cy + 12, rx, 4, (x, y) => y > cy + 12 ? (x < cx - 4 ? "O" : "M") : null);
      });
      line(cx - rx + 1, cy + 8, cx + rx - 1, cy + 8, "P");
      for (const dx of [-rx + 3, 0, rx - 3]) {
        line(cx + dx, cy + 3, cx + dx, cy + 12, "L");
        px(cx + dx, cy + 3, "P"); px(cx + dx, cy + 12, "P");
      }
      part(() => {
        ell(cx, cy, rx + 1, 5.5, "NOPW");
        ell(cx, cy, rx - 1.5, 3.8, (x, y, d) => hit && d > 0.2 && d < 0.5 ? "t" : (x - cx) + (y - cy) * 3 < -4 ? "v" : "u");
      });
    };
    drum(19, 13, hitL);
    drum(50, 12, hitR);
    const bs = hitBell ? (f % 2 ? 1 : -1) : 0;
    part(() => {
      poly([[29 + bs, 14], [39 + bs, 14], [43 + bs, 27], [25 + bs, 27]], (x, y) => x < 31 ? "o" : x < 37 ? "n" : "m");
      line(26 + bs, 26, 42 + bs, 26, "p");
      line(30 + bs, 16, 28 + bs, 24, "p");
    });
    part(() => { rect(32 + bs, 11, 5, 3, "M"); });
    const stick = (bx, by, hx, hy, up, hit) => {
      const x = hx, y = hy - up;
      part(() => { seg(bx, by - Math.round(up * 0.3), x, y, 1.6, 1, "hijJ"); });
      part(() => { ell(x, y, 1.6, 1.6, "jJv"); });
      if (hit) {
        spark(hx, hy + 1, beat % 6 === 0 ? 2 : 3, "p");
        for (const [ox, oy] of [[-6, -3], [6, -3], [-4, -6], [4, -6]]) { dot(hx + ox, hy + oy, "o"); dot(hx + ox * 1.3, hy + oy * 1.3, "o"); }
      }
    };
    const lift = t => t < 3 ? 0 : Math.round(12 * Math.sin((t - 3) / 9 * Math.PI));
    stick(6, 14, 18, 35, lift(beat), hitL);
    stick(63, 14, 50, 35, lift((beat + 6) % 12), hitR);
    if (hitBell) { spark(44, 18, 3, "p"); spark(23, 20, 2, "p"); }
    const ny = 10 - (f % 24) * 0.3;
    if (f % 24 < 16) {
      ell(55, ny + 3, 1.8, 1.4, "D"); line(57, ny + 3, 57, ny - 3, "D"); line(57, ny - 3, 59, ny - 1, "D");
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return timbales_16bit;
},
function(){
const colugo_16bit = (() => {
  const S = 76, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(frame) {
    const f = (frame + 24) % N;
    part(() => {
      rect(4, 5, 10, 57, (x, y) => {
        if ((x === 7 && (y + 3) % 11 < 7) || (x === 11 && y % 9 < 5)) return "f";
        return x < 6 ? "i" : x < 10 ? "h" : "g";
      });
      seg(12, 58, 19, 61, 2.5, 1.5, "fgh");
    });
    part(() => { ell(16, 8, 7, 4, "FGHI"); ell(8, 6, 4, 3, "FGHI"); });
    let spread, cx, cy;
    if (f < 9) { spread = 0; cx = 19; cy = 30; }
    else if (f < 18) { const t = ease(f, 9, 18); spread = t; cx = 19 + 20 * t; cy = 30 - 4 * Math.sin(t * Math.PI) + 2 * t; }
    else if (f < 37) { spread = 1; cx = 39 + 3 * Math.sin((f - 18) * Math.PI / 19); cy = 32 + 4 * ease(f, 18, 37); }
    else { const t = ease(f, 37, 47); spread = 1 - t; cx = 39 - 20 * t; cy = 36 - 6 * t; }
    const w = 8 + 13 * spread, hu = 9 + 8 * spread, hd = 11 + 8 * spread;
    const flap = spread > 0.9 ? Math.round(Math.sin(f * TAU / 8)) : 0;
    const L = [cx - w, cy - hu + 2 - flap], R = [cx + w, cy - hu + 2 - flap];
    const BL = [cx - w + 2, cy + hd - 4 + flap], BR = [cx + w - 2, cy + hd - 4 + flap];
    part(() => {
      curve([[cx, cy + 8], [cx + 2, cy + hd], [cx - 2 + Math.sin(f * 0.5) * 2, cy + hd + 6]], 1.6, "gh");
    });
    part(() => {
      poly([[cx - 4, cy - 9], L, [cx - w * 0.72, cy + 1], BL, [cx - 4, cy + hd - 5], [cx, cy + hd], [cx + 4, cy + hd - 5], BR, [cx + w * 0.72, cy + 1], R, [cx + 4, cy - 9]], (x, y) => {
        const n = hash(Math.floor((x - cx + 40) / 2), Math.floor((y - cy + 40) / 2));
        if (n < 14) return "t";
        if (n < 30) return "g";
        return x < cx - 6 ? "z" : x > cx + 8 ? "g" : "h";
      });
      for (const p of [L, R, BL, BR]) line(cx + (p[0] - cx) * 0.2, cy + (p[1] - cy) * 0.2, p[0], p[1], "j");
    });
    for (const p of [L, R, BL, BR]) {
      part(() => { ell(p[0], p[1], 2.5, 2.3, "zlk"); });
      dot(p[0] + (p[0] < cx ? -1 : 1), p[1] - 2, "v");
    }
    part(() => {
      ell(cx, cy + 3, 6, 10, "ghij");
      ell(cx, cy + 5, 3, 6, "jJJ");
    });
    for (const [ox, oy] of [[-4, 0], [4, 2], [-3, 8], [3, 10]]) px(cx + ox, cy + oy, "u");
    const hy = cy - 11;
    part(() => {
      ell(cx - 7, hy - 4, 3, 3.5, "ghi");
      ell(cx + 7, hy - 4, 3, 3.5, "ghi");
    });
    part(() => { ell(cx, hy, 9, 7.5, "ghijj"); });
    const blink = f >= 30 && f < 32;
    for (const s of [-1, 1]) {
      const ex = Math.round(cx) + s * 4, ey = Math.round(hy);
      if (blink) { line(ex - 2, ey, ex + 2, ey, "K"); continue; }
      ell(ex, ey, 3.2, 3.2, "K");
      ell(ex, ey, 2.3, 2.3, "n");
      ell(ex, ey, 1.4, 1.6, "U");
      px(ex - 1, ey - 1, "W");
    }
    ell(cx, hy + 4, 3, 2.2, "J");
    rect(Math.round(cx) - 1, Math.round(hy) + 3, 3, 1, "K");
    line(cx, hy - 7, cx, hy - 4, "f");
    if (f >= 14 && f < 38) {
      for (let k = 0; k < 3; k++) {
        const x = cx - w - 3 - ((f * 2 + k * 5) % 7), y = cy - 6 + k * 9;
        line(x - 2, y, x + 1, y, "E");
      }
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return colugo_16bit;
},
function(){
const pizza_peel_16bit = (() => {
  const S = 76, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const go = f < 8 ? 0 : f < 20 ? ease(f, 8, 20) : f < 30 ? 1 : 1 - ease(f, 30, 42);
    part(() => {
      ell(46, 33, 18, 22, (x, y) => {
        if (y > 40) return null;
        const row = Math.floor(y / 5), u = (x + (row % 2) * 4) % 8;
        if (y % 5 === 0 || u === 0) return "M";
        return x < 38 ? "O" : x < 54 ? "N" : "M";
      });
      rect(28, 40, 37, 20, (x, y) => {
        const row = Math.floor(y / 5), u = (x + (row % 2) * 5) % 10;
        if (y % 5 === 0 || u === 0) return "g";
        return x < 38 ? "z" : x < 54 ? "y" : "h";
      });
      rect(26, 40, 40, 4, (x, y) => y < 42 ? "O" : "N");
    });
    part(() => { rect(50, 6, 7, 8, (x) => x < 53 ? "h" : "g"); rect(49, 5, 9, 3, "M"); });
    part(() => {
      ell(45, 36, 13, 15, (x, y) => y < 40 ? "U" : null);
    });
    for (let k = 0; k < 6; k++) {
      const x = 36 + k * 4, h = 6 + Math.round(3 * Math.sin(f * TAU / 8 + k * 2.1));
      poly([[x - 3, 40], [x, 40 - h - (k === 2 || k === 3 ? 6 : 0)], [x + 3, 40]], "d");
      poly([[x - 2, 40], [x, 40 - h * 0.6 - (k === 2 || k === 3 ? 3 : 0)], [x + 2, 40]], "r");
      poly([[x - 1, 40], [x, 40 - h * 0.3], [x + 1, 40]], "o");
    }
    const ox = Math.round(go * 22);
    const cx = 21 + ox, cy = 40;
    part(() => { seg(5, 55 - Math.round(go * 6), cx - 8, cy + 3, 2, 2, "ghij"); });
    part(() => { ell(6, 55 - go * 6, 2.8, 2.8, "ghij"); });
    part(() => {
      ell(cx, cy + 2, 13, 6.5, (x, y) => y > cy + 5 ? "h" : x < cx - 4 ? "J" : "j");
    });
    part(() => {
      ell(cx, cy, 11, 5.5, "ijJ");
      ell(cx, cy, 8.5, 4, (x, y) => hash(x - cx, y - cy) < 24 ? "p" : "o");
    });
    for (const [a, b] of [[-5, -1], [0, 1], [5, -1], [1, -2]]) { ell(cx + a, cy + b, 1.6, 1.2, "bcd"); }
    for (const [a, b] of [[-2, -1], [3, 2], [-4, 2], [6, 1]]) { px(cx + a, cy + b, "G"); px(cx + a + 1, cy + b, "H"); }
    if (go > 0.6) {
      for (let x = cx - 10; x <= cx + 11; x += 3) dot(x, cy - 6 - ((x + f) % 3), "w");
      for (let x = 34; x < 58; x += 4) dot(x, 41 + (x + f) % 3, "r");
    } else {
      for (let k = 0; k < 2; k++) {
        const t = (f + k * 6) % 12;
        dot(cx - 4 + k * 8 + Math.sin(t * 0.8), cy - 8 - t, "v");
        dot(cx - 4 + k * 8 + Math.sin(t * 0.8), cy - 9 - t, "t");
      }
    }
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 6) % 24;
      dot(53 + Math.sin(t * 0.5 + k) * 2, 4 + (24 - t) * 0.1, t < 12 ? "t" : "O");
      dot(38 + k * 5, 34 - (t % 12), t % 12 < 6 ? "o" : "r");
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pizza_peel_16bit;
},
function(){
const crepe_maker_16bit = (() => {
  const S = 68, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const spin = ease(f, 6, 30);
    const R = f < 6 ? 8 : 8 + 14 * spin;
    const cook = ease(f, 28, 42);
    part(() => {
      ell(34, 47, 29, 12, "LMNOP");
      rect(5, 40, 59, 8, (x) => x < 14 ? "O" : x < 22 ? "P" : x < 46 ? "O" : x < 56 ? "N" : "M");
    });
    part(() => { ell(34, 56, 4.5, 4, "abcde"); line(34, 53, 34, 56, "v"); });
    ell(18, 55, 1.5, 1.5, f % 12 < 6 ? "e" : "d");
    ell(50, 55, 1.5, 1.5, "I");
    part(() => {
      ell(34, 39, 29, 13, "MNOP");
      ell(34, 39, 26, 11.5, (x, y) => (x - 34) + (y - 39) * 2.5 < -18 ? "X" : "V");
    });
    part(() => {
      ell(34, 39, R, R * 0.43, (x, y, d) => {
        if (d > 0.72) return cook > 0.6 ? "h" : cook > 0.25 ? "i" : "J";
        if (cook > 0.7 && d > 0.5) return "j";
        if (cook > 0.4 && hash(x >> 1, y >> 1) < 16) return "j";
        return (x - 34) + (y - 39) * 2.5 < -8 && cook < 0.3 ? "p" : "J";
      });
    });
    const a = spin * TAU * 3 + 0.6;
    const up = f < 32 ? 0 : f < 40 ? ease(f, 32, 38) : 1 - ease(f, 42, 47);
    const rr = Math.max(9, R - 2);
    const ex = 34 + Math.cos(a) * rr * (1 - up), ey = 39 + Math.sin(a) * rr * 0.43 * (1 - up) - up * 12;
    const mx = 34 + up * 4, my = 37 - up * 14;
    part(() => { seg(mx, my, ex, ey, 1.8, 1.8, "ghij"); });
    part(() => { seg(mx, my - 1, mx + 8, my - 16, 1.8, 2.2, "ghijJ"); });
    if (f >= 6 && f < 30) {
      for (let k = 1; k < 8; k++) {
        const t = a - k * 0.2;
        dot(34 + Math.cos(t) * (R - 1), 39 + Math.sin(t) * (R - 1) * 0.43, "v");
      }
    }
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 8) % 24;
      if (cook < 0.1 && f < 28) continue;
      for (let s = 0; s < 6; s++) {
        const y = 30 - t * 0.8 - s, x = 16 + k * 15 + Math.sin((s + t) * 0.6) * 1.8;
        if (y > 6) dot(x, y, s < 3 ? "P" : "O");
      }
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return crepe_maker_16bit;
},
function(){
const scratch_art_16bit = (() => {
  const S = 76, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(frame) {
    const f = (frame + 35) % N;
    part(() => {
      poly([[10, 11], [56, 6], [61, 56], [15, 62]], "t");
    });
    part(() => {
      poly([[9, 9], [55, 5], [59, 54], [13, 59]], (x, y) => x + y < 40 ? "X" : hash(x, y) < 6 ? "V" : "U");
    });
    const rainbow = (x, y) => {
      const k = Math.floor((x + y * 0.6) / 6) % 7;
      return ["e", "w", "o", "I", "D", "Y", "x"][(k + 7) % 7];
    };
    const path = [];
    const cx = 33, cy = 28;
    for (let i = 0; i <= 150; i++) {
      const a = i / 150 * TAU, r = 7 + 11 * Math.abs(Math.sin(a * 3));
      path.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU; path.push([cx + Math.cos(a) * 4, cy + Math.sin(a) * 4]); }
    for (let i = 0; i <= 26; i++) path.push([cx + Math.sin(i / 26 * 3) * 3, cy + 18 + i * 0.36]);
    for (let i = 0; i <= 24; i++) { const t = i / 24; path.push([cx + 2 + 13 * t, 52 - 8 * t - Math.sin(t * Math.PI) * 4]); }
    for (let i = 0; i <= 24; i++) { const t = 1 - i / 24; path.push([cx + 2 + 13 * t, 52 - 8 * t + Math.sin(t * Math.PI) * 3]); }
    const prog = f < 36 ? f / 36 : 1;
    const n = Math.max(2, Math.floor(path.length * prog));
    const erase = f < 43 ? 0 : (f - 42) / 6;
    for (let i = 0; i < n; i++) {
      const [x, y] = path[i];
      if (hash(i >> 2, 7) < erase * 97) continue;
      const c = rainbow(Math.round(x), Math.round(y));
      px(x, y, c); px(x + 1, y, c); px(x, y + 1, c);
    }
    if (f >= 34 && f < 43) { ell(cx, cy, 2, 2, "p"); spark(15, 18, f % 4 < 2 ? 3 : 2, "p"); spark(50, 44, f % 4 < 2 ? 2 : 3, "p"); }
    let [tx, ty] = path[n - 1];
    const away = f < 36 ? 0 : f < 43 ? ease(f, 36, 41) : 1 - ease(f, 43, 47);
    if (f >= 43) [tx, ty] = path[0];
    tx += away * 8; ty += away * 6;
    const bx = Math.min(58, tx + 15), by = Math.max(9, ty - 17);
    part(() => { seg(tx + 4, ty - 5, bx, by, 2.6, 2.6, "ghijJ"); });
    part(() => { poly([[tx, ty], [tx + 2, ty - 6], [tx + 6, ty - 3]], "J"); line(tx, ty, tx + 1, ty - 1, "f"); });
    if (f < 36) {
      for (let k = 0; k < 7; k++) {
        const t = (f + k * 2) % 9, s = k % 2 ? 1 : -1;
        const x = tx + s * (2 + t * (0.7 + k * 0.12)), y = ty - 3 + t * t * 0.14 - t * 0.6;
        dot(x, y, k % 3 ? "N" : "M"); dot(x + 1, y, "X");
      }
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return scratch_art_16bit;
},
function(){
const tower_parking_16bit = (() => {
  const S = 68, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    part(() => { rect(10, 59, 49, 4, (x, y) => y < 61 ? "N" : "M"); });
    part(() => {
      rect(14, 8, 4, 52, (x) => x < 16 ? "e" : "c");
      rect(51, 8, 4, 52, (x) => x < 53 ? "c" : "b");
      rect(33, 9, 3, 37, (x) => x < 34 ? "O" : "M");
      for (let y = 10; y < 46; y += 12) {
        line(18, y, 33, y + 12, "M");
        line(50, y, 36, y + 12, "M");
        line(18, y + 12, 50, y + 12, "N");
      }
    });
    part(() => {
      poly([[12, 9], [20, 4], [49, 4], [57, 9]], (x) => x < 30 ? "e" : "c");
      rect(12, 9, 46, 2, "P");
    });
    px(34, 5, f % 12 < 6 ? "p" : "o"); px(35, 5, "o");
    const H = 30, P = 2 * H + 34;
    const paints = ["cde", "BCD", "nop", "GHI", "RYZ", "qrw"];
    for (let k = 0; k < 6; k++) {
      let s = (k * P / 6 + f * P / 6 / N) % P;
      const col = paints[((k - Math.floor((k * P / 6 + f * P / 6 / N) / P)) % 6 + 6) % 6];
      let x, y;
      if (s < H) { x = 24; y = 45 - s; }
      else if (s < H + 17) { const a = Math.PI + (s - H) / 17 * Math.PI; x = 34.5 + Math.cos(a) * 10.5; y = 15 + Math.sin(a) * 3; }
      else if (s < 2 * H + 17) { x = 45; y = 15 + (s - H - 17); }
      else { const a = (s - 2 * H - 17) / 17 * Math.PI; x = 34.5 + Math.cos(a) * 10.5; y = 45 + Math.sin(a) * 3; }
      x = Math.round(x); y = Math.round(y);
      part(() => {
        rect(x - 4, y - 4, 9, 3, col[2]);
        rect(x - 6, y - 1, 13, 4, (xx, yy) => yy === y - 1 ? col[2] : xx < x + 2 ? col[1] : col[0]);
        rect(x - 3, y - 3, 3, 2, "E"); rect(x + 1, y - 3, 3, 2, "D");
        px(x - 6, y + 1, "p"); px(x + 6, y + 1, "p");
        rect(x - 5, y + 3, 3, 1, "U"); rect(x + 3, y + 3, 3, 1, "U");
        rect(x - 8, y + 4, 17, 2, (xx, yy) => yy === y + 4 ? "O" : "M");
      });
    }
    const open = f < 8 ? 0 : f < 18 ? ease(f, 8, 18) : f < 34 ? 1 : 1 - ease(f, 34, 44);
    part(() => {
      rect(19, 49, 31, 11, "U");
      if (open > 0.5) {
        rect(29, 52, 11, 3, "o"); rect(26, 55, 17, 3, "n");
        px(27, 56, "p"); px(41, 56, "p");
        rect(28, 58, 3, 2, "V"); rect(38, 58, 3, 2, "V");
        rect(31, 53, 3, 2, "E"); rect(35, 53, 3, 2, "E");
      }
      const h = Math.round(11 * (1 - open * 0.9));
      rect(19, 49, 31, h, (x, y) => (y - 49) % 3 === 2 ? "M" : x < 28 ? "P" : "O");
      rect(19, 48 + h, 31, 1, (x) => x % 6 < 3 ? "o" : "K");
    });
    ell(56, 50, 1.8, 1.8, open > 0.5 ? "I" : "d");
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tower_parking_16bit;
},
function(){
const chicken_leg_hut_16bit = (() => {
  const S = 68, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const ph = f * TAU / 24;
    const liftL = Math.round(Math.max(0, Math.sin(ph)) * 5), liftR = Math.round(Math.max(0, -Math.sin(ph)) * 5);
    const face = f < 24 ? -1 : 1;
    const turning = (f >= 22 && f < 26) || f >= 46 || f < 2;
    const tilt = liftL > 2 ? 1 : liftR > 2 ? -1 : 0;
    const bob = (liftL > 3 || liftR > 3) ? -1 : 0;
    const leg = (x, lift, s) => {
      const fy = 60 - lift;
      part(() => {
        curve([[x, 41], [x + s * 4 + face * 2, 49 - lift * 0.5], [x, fy - 3]], 2.4, "nnop");
        for (const t of [-7, 0, 7]) seg(x, fy - 3, x + (turning ? t * 0.6 : t + face * 2), fy, 2, 1.2, "mnop");
      });
      for (const t of [-7, 0, 7]) {
        const tx = x + (turning ? t * 0.6 : t + face * 2);
        dot(tx + face, fy + 1, "v"); dot(tx + face, fy, "u");
      }
      for (let k = 0; k < 3; k++) px(x + s * (1 + k) + face, 50 - lift * 0.6 + k * 2, "m");
      part(() => { ell(x, 41, 5, 4, "fghi"); });
    };
    leg(24, liftL, -1);
    leg(45, liftR, 1);
    const Y = y => y + bob;
    const sk = y => Math.round((30 - y) / 14 * tilt);
    part(() => {
      for (let k = 0; k < 4; k++) {
        const y = 24 + k * 5, o = sk(y);
        part(() => {
          seg(16 + o, Y(y + 2), 52 + o, Y(y + 2), 2.6, 2.6, "ghij");
          ell(15 + o, Y(y + 2), 2.6, 2.6, "ijJ"); px(15 + o, Y(y + 2), "g");
          ell(53 + o, Y(y + 2), 2.6, 2.6, "ijJ"); px(53 + o, Y(y + 2), "g");
        });
      }
    });
    const o = sk(14);
    part(() => { rect(43 + o, Y(6), 6, 12, (x) => x < 46 + o ? "N" : "M"); rect(42 + o, Y(5), 8, 3, "M"); });
    part(() => {
      poly([[9 + o, Y(25)], [32 + o * 2, Y(6)], [59 + o, Y(23)], [56 + o, Y(26)], [32 + o, Y(13)], [13 + o, Y(28)]], "f");
      poly([[11 + o, Y(25)], [32 + o * 2, Y(8)], [57 + o, Y(23)]], (x, y) => {
        const v = (y - bob) % 4;
        if (v === 0 || (x + (Math.floor((y - bob) / 4) % 2) * 3) % 6 === 0) return "Q";
        return x < 30 ? "Y" : "R";
      });
    });
    const fx = turning ? 0 : face * 4;
    const blink = f % 24 >= 18 && f % 24 < 20;
    for (const s of [-1, 1]) {
      const wx = 34 + s * 8 + fx;
      part(() => {
        ell(wx, Y(28), 5, 5, "fg");
        if (blink) line(wx - 3, Y(28), wx + 3, Y(28), "o");
        else {
          ell(wx, Y(28), 3.6, 3.6, "nop");
          rect(wx + face - (turning ? face : 0), Y(26), 1, 5, "U");
          px(wx - 2, Y(26), "W");
        }
      });
      line(wx - s * 4, Y(22), wx + s * 3, Y(20), "U");
    }
    part(() => {
      rect(30 + fx, Y(35), 9, 9, "U");
      rect(31 + fx, Y(34), 7, 1, "U");
      for (let x = 30; x < 39; x += 3) { px(x + fx, Y(35), "v"); px(x + 1 + fx, Y(43), "v"); }
      rect(33 + fx, Y(40), 3, 3, f % 8 < 4 ? "c" : "d");
    });
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 8) % 24;
      const sx = 46 + o + t * 0.35, sy = 3 + Math.max(0, 6 - t) * 0.3;
      dot(sx, sy, "t"); dot(sx + 1, sy, "s");
    }
    for (const [x, l, ft] of [[24, liftL, f % 24 >= 12 && f % 24 < 16], [45, liftR, f % 24 < 4]]) {
      if (ft && !l) { dot(x - 12, 60, "t"); dot(x - 14, 58, "t"); dot(x + 12, 60, "t"); dot(x + 14, 58, "t"); }
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chicken_leg_hut_16bit;
},
function(){
const ground_marshaller_16bit = (() => {
  const S = 76, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const t = (1 - Math.cos(f * TAU / 24)) / 2;
    const bob = Math.round(t);
    part(() => {
      seg(29, 45, 26, 58, 3.8, 3.2, "ABB");
      seg(39, 45, 42, 58, 3.8, 3.2, "ABB");
    });
    part(() => {
      seg(26, 59, 22, 60, 3, 2.6, "UVX");
      seg(42, 59, 46, 60, 3, 2.6, "UVX");
    });
    part(() => {
      poly([[24, 30 + bob], [28, 27 + bob], [40, 27 + bob], [44, 30 + bob], [42, 47], [26, 47]], (x, y) => {
        if ((y >= 39 && y <= 41)) return x < 36 ? "P" : "O";
        if ((x === 28 || x === 29 || x === 39 || x === 40) && y < 39) return "P";
        return x < 29 ? "o" : x < 39 ? "w" : "r";
      });
      poly([[31, 27 + bob], [37, 27 + bob], [34, 33 + bob]], "A");
      line(34, 33 + bob, 34, 46, "q");
    });
    line(27, 45, 41, 45, "V");
    part(() => { ell(34, 19 + bob, 8, 8, "yzllk"); });
    part(() => {
      ell(34, 15 + bob, 9, 6.5, (x, y) => y > 15 + bob ? null : x < 30 ? "D" : x < 39 ? "C" : "B");
      rect(26, 15 + bob, 17, 2, "B");
    });
    const blink = f >= 40 && f < 42;
    for (const x of [30, 37]) {
      if (blink) line(x, 21 + bob, x + 1, 21 + bob, "K");
      else { rect(x, 19 + bob, 2, 3, "K"); px(x, 19 + bob, "W"); }
    }
    px(28, 23 + bob, "x"); px(29, 23 + bob, "x"); px(39, 23 + bob, "x"); px(40, 23 + bob, "x");
    line(33, 24 + bob, 35, 24 + bob, "b");
    curve([[27, 14 + bob], [30, 9 + bob], [38, 9 + bob], [41, 14 + bob]], 1, "M");
    for (const x of [25, 43]) {
      part(() => { ell(x, 20 + bob, 3.5, 5, "abde"); });
      line(x - 1, 17 + bob, x - 1, 20 + bob, "x");
    }
    const tipsOut = [];
    for (const s of [-1, 1]) {
      const ang = -0.15 + 1.45 * t;
      const sx = 34 + s * 9, sy = 31 + bob;
      const ex = sx + s * 6 * Math.cos(ang * 0.6 - 0.2), ey = sy - 8 * Math.sin(ang * 0.6 - 0.2) + 2;
      const hx = ex + s * 3 * Math.cos(ang + 0.2), hy = ey - 7 * Math.sin(ang + 0.2);
      const wa = ang + 0.75 * t + 0.1;
      const wx = hx + s * Math.cos(wa) * 11, wy = hy - Math.sin(wa) * 15;
      part(() => {
        seg(sx, sy, ex, ey, 3.2, 2.8, "ABCC");
        seg(ex, ey, hx, hy, 2.8, 2.2, "ABCC");
      });
      line(ex - 1, ey, ex + 1, ey, "P");
      part(() => { seg(hx, hy, wx, wy, 2.2, 2.2, "qrwp"); });
      part(() => { ell(hx, hy, 2.8, 2.8, "LMNO"); });
      tipsOut.push([wx, wy, s, hx, hy]);
    }
    for (const [wx, wy, s, hx, hy] of tipsOut) {
      line(hx + (wx - hx) * 0.3, hy + (wy - hy) * 0.3, hx + (wx - hx) * 0.85, hy + (wy - hy) * 0.85, "p");
      const d = f % 4 < 2 ? 3 : 4;
      for (const [ox, oy] of [[s * d, 0], [0, -d], [s * 3, -3]]) dot(wx + ox, wy + oy, "o");
    }
    if (t > 0.92) spark(34, 5, 2, "o");
    line(9, 62, 14, 62, "o"); line(54, 62, 59, 62, "o");
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ground_marshaller_16bit;
},
function(){
const unicorn_horn_16bit = (() => {
  const S = 76, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const tipX = 38, tipY = 6, baseX = 33, baseY = 52;
    const colors = ["x", "p", "T", "E", "Z"];
    part(() => {
      area(tipX - 16, tipY, tipX + 12, baseY + 3, (x, y) => {
        const t = (y - tipY) / (baseY - tipY);
        if (t < 0 || t > 1.05) return null;
        const cx = tipX + (baseX - tipX) * t;
        const half = 0.6 + 9.2 * Math.min(1, t);
        const u = (x - cx) / half;
        if (Math.abs(u) > 1) return null;
        const groove = (((y + (x - cx) * 0.75 + u * u * 2) % 8) + 8) % 8;
        const up = ((y + f * 40 / N * 1) % 40 + 40) % 40;
        const glow = up < 12;
        if (groove < 1.3) return glow ? colors[(Math.floor(y / 4) + Math.floor(f / 4)) % 5] : "s";
        if (glow && groove < 3.4) return u < 0.3 ? "W" : colors[(Math.floor(y / 4) + Math.floor(f / 4)) % 5];
        if (groove > 6.6) return u < -0.3 ? "u" : "t";
        return u < -0.45 ? "W" : u < 0.1 ? "v" : u < 0.55 ? "u" : "t";
      });
    });
    part(() => {
      ell(33, 56, 17, 6, "mnop");
      ell(33, 54, 12, 4, "mnop");
      for (let x = 21; x <= 45; x += 6) { ell(x, 57, 1.6, 1.6, "DEW"); }
    });
    for (const [x, y, r, o] of [[19, 52, 5, 0], [26, 55, 4, 1], [48, 52, 5, 2], [41, 55, 4, 3], [13, 57, 4, 4], [54, 57, 4, 5]]) {
      const dy = Math.round(Math.sin(f * TAU / 24 + o));
      part(() => {
        ell(x, y + dy, r, r * 0.85, "stuvW");
        px(x, y + dy, "Z"); px(x + 1, y + dy - 1, "Z");
      });
    }
    for (let k = 0; k < 8; k++) {
      const t = ((f + k * 6) % 48) / 48;
      const a = t * TAU * 2 + k * 0.8;
      const y = 50 - t * 42;
      const r = 4 + 12 * t + 3;
      const cx = tipX + (baseX - tipX) * ((y - tipY) / (baseY - tipY));
      const x = cx + Math.cos(a) * r;
      const c = colors[k % 5];
      dot(x, y, c); dot(x + 1, y, c);
      if (Math.sin(a) > 0) { dot(x - 1, y + 1, c); dot(x, y - 1, "W"); }
    }
    if (f % 24 < 12) spark(tipX, tipY, f % 6 < 3 ? 4 : 2, "p");
    else spark(tipX, tipY, 2, "Z");
    spark(14, 24, (f + 6) % 24 < 12 ? 3 : 1, "Z");
    spark(54, 35, (f + 18) % 24 < 12 ? 3 : 1, "E");
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return unicorn_horn_16bit;
}
]);
