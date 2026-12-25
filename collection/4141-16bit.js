window.pixelBatch("4141-16bit",[
function(){
const moxa_cupping_16bit = (() => {
  const S = 68, N = 48;
  const PAL = {
    K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", s: "#b9806a", t: "#dea286",
    u: "#f8c8a4", v: "#ffe6cc", V: "#6f6f92", Q: "#a3aac6", R: "#d3d9ec", W: "#ffffff",
    A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", F: "#14402f",
    G: "#1f7a4a", H: "#3cb45a", I: "#8fdc6a", J: "#d6f5a0", L: "#12555f", M: "#1d8a8a",
    N: "#38c0ac", O: "#9cecd4", h: "#4a2a1e", i: "#7a4428", j: "#a8653a", k: "#d08f52",
    l: "#f0bf7e", q: "#3c1f5c", r: "#6a35a0", w: "#9a5cd0", x: "#cc96f0", y: "#b03a68",
    z: "#e8649a", Y: "#ff9cc0", Z: "#ffd0e0", T: "#2e2a3e", U: "#48445e", S: "#6c6886",
    f: "#e0621c", g: "#ff9c32"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を1ドットずつ塗る。fn が色キーを返した所だけ描く
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xb = Math.min(S - 1, Math.ceil(c) + 1), yb = Math.min(S - 1, Math.ceil(d) + 1);
    for (let y = Math.max(0, Math.floor(b) - 1); y <= yb; y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, w, h, col) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, () => col);
  }
  // 縦向き円柱の陰影
  function cyl(x0, y0, w, h, ramp) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, (x) => {
      const u = (x - x0 + 0.5) / w * 2 - 1;
      return pick(ramp, 0.15 + 0.85 * Math.max(0, 1 - (u + 0.35) * (u + 0.35)));
    });
  }
  // 太さが変わる線。col は色キーか (t, 側面位置) を受ける関数
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(t, (px + py) / (r || 1)) : col;
    });
  }
  // 陰影つきの管（3色: 暗・中・明）
  function tube(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], a, b,
        (t, s) => s < -0.35 ? ramp[2] : s > 0.45 ? ramp[0] : ramp[1]);
    }
  }
  function bez(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const f = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      out.push([f(0), f(1)]);
    }
    return out;
  }
  function poly(p, col) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, line) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = line || "K";
    }
  }
  // 輪郭の外に描く効果（湯気・きらめきなど）
  function dot(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function spark(x, y, r, col, core) {
    dot(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.6) dot(x, y, fill);
        else if (d <= r + 0.5) dot(x, y, edge);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, col) => {
      const p = rgb[col], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) { set(i, g[i]); continue; }
        let near = false;
        for (let j = -1; j <= 1 && !near; j++) {
          for (let k = -1; k <= 1; k++) {
            const X = x + k, Y = y + j;
            if (X >= 0 && Y >= 0 && X < S && Y < S && g[Y * S + X]) { near = true; break; }
          }
        }
        if (near) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  // 肌色の台
  part(() => {
    ell(34, 54, 29, 9, "stuuv");
    box(5, 50, 59, 4, "u");
  });
  part(() => ell(34, 49, 29, 8, "tuuvv"));
  const moxa = (x, y, k) => {
    part(() => {
      cyl(x - 6, y - 5, 13, 7, "jkklv");
      ell(x, y + 1.5, 6.5, 2.6, "jkl");
    });
    part(() => ell(x, y - 5, 6.5, 2.4, "klv"));
    box(x - 5, y - 1, 11, 1, "c");
    const glow = (Math.sin(ph * 3 + k * 2.1) + 1) / 2;
    part(() => {
      poly([[x - 5, y - 5], [x - 3, y - 11], [x, y - 17], [x + 3, y - 11], [x + 5, y - 5], [x, y - 4]], (px, py) => (Math.floor(px * 3 + py * 5) % 7 < 2 ? "h" : px < x - 1 ? "k" : px < x + 2 ? "j" : "i"));
    });
    part(() => ell(x, y - 15, 2.8, 2.8, glow > 0.5 ? "dfgop" : "abcde"));
    if (glow > 0.6) {
      dot(x - 4, y - 16, "g");
      dot(x + 4, y - 16, "g");
      dot(x, y - 20, "o");
    }
    // くねる細い煙
    const len = y - 22;
    for (let j = 0; j < len - 3; j++) {
      const yy = y - 20 - j;
      if (yy < 4) break;
      const sx = x + Math.sin(j * 0.33 - ph * 2 + k) * Math.min(3.5, j * 0.3);
      const thick = j < len * 0.65 || (j + f) % 3 !== 0;
      if (thick) {
        dot(sx - 1, yy, "Q");
        dot(sx, yy, "W");
        dot(sx + 1, yy, j < len * 0.4 ? "R" : "Q");
      }
    }
  };
  moxa(34, 45, 1);
  moxa(17, 53, 0);
  moxa(51, 53, 2);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return moxa_cupping_16bit;
},
function(){
const knee_brace_16bit = (() => {
  const S = 68, N = 48;
  const PAL = {
    K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", s: "#b9806a", t: "#dea286",
    u: "#f8c8a4", v: "#ffe6cc", V: "#6f6f92", Q: "#a3aac6", R: "#d3d9ec", W: "#ffffff",
    A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", F: "#14402f",
    G: "#1f7a4a", H: "#3cb45a", I: "#8fdc6a", J: "#d6f5a0", L: "#12555f", M: "#1d8a8a",
    N: "#38c0ac", O: "#9cecd4", h: "#4a2a1e", i: "#7a4428", j: "#a8653a", k: "#d08f52",
    l: "#f0bf7e", q: "#3c1f5c", r: "#6a35a0", w: "#9a5cd0", x: "#cc96f0", y: "#b03a68",
    z: "#e8649a", Y: "#ff9cc0", Z: "#ffd0e0", T: "#2e2a3e", U: "#48445e", S: "#6c6886",
    f: "#e0621c", g: "#ff9c32"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を1ドットずつ塗る。fn が色キーを返した所だけ描く
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xb = Math.min(S - 1, Math.ceil(c) + 1), yb = Math.min(S - 1, Math.ceil(d) + 1);
    for (let y = Math.max(0, Math.floor(b) - 1); y <= yb; y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, w, h, col) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, () => col);
  }
  // 縦向き円柱の陰影
  function cyl(x0, y0, w, h, ramp) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, (x) => {
      const u = (x - x0 + 0.5) / w * 2 - 1;
      return pick(ramp, 0.15 + 0.85 * Math.max(0, 1 - (u + 0.35) * (u + 0.35)));
    });
  }
  // 太さが変わる線。col は色キーか (t, 側面位置) を受ける関数
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(t, (px + py) / (r || 1)) : col;
    });
  }
  // 陰影つきの管（3色: 暗・中・明）
  function tube(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], a, b,
        (t, s) => s < -0.35 ? ramp[2] : s > 0.45 ? ramp[0] : ramp[1]);
    }
  }
  function bez(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const f = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      out.push([f(0), f(1)]);
    }
    return out;
  }
  function poly(p, col) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, line) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = line || "K";
    }
  }
  // 輪郭の外に描く効果（湯気・きらめきなど）
  function dot(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function spark(x, y, r, col, core) {
    dot(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.6) dot(x, y, fill);
        else if (d <= r + 0.5) dot(x, y, edge);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, col) => {
      const p = rgb[col], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) { set(i, g[i]); continue; }
        let near = false;
        for (let j = -1; j <= 1 && !near; j++) {
          for (let k = -1; k <= 1; k++) {
            const X = x + k, Y = y + j;
            if (X >= 0 && Y >= 0 && X < S && Y < S && g[Y * S + X]) { near = true; break; }
          }
        }
        if (near) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const squeeze = Math.pow(Math.max(0, Math.sin(ph * 2)), 2);
  const n = Math.round(squeeze * 2);
  const half = (y) => {
    const base = y < 34 ? 19 - 5 * Math.sin((y - 9) / 25 * Math.PI / 2) : 14 + 2.5 * Math.sin((y - 34) / 26 * Math.PI) - (y - 34) * 0.05;
    const d = Math.min(Math.abs(y - 19), Math.abs(y - 49));
    return base - (d < 7 ? squeeze * 2.5 * (1 - d / 7) : 0);
  };
  const curve = (x, w) => Math.round(3 * (1 - Math.min(1, ((x - 34) / w) ** 2)));
  // 筒形の布地（上下の縁は丸く反る）
  part(() => {
    const pts = [];
    for (let y = 8; y <= 59; y += 3) pts.push([34 - half(y), y]);
    for (let x = -12; x <= 12; x += 4) pts.push([34 + x, 59 + curve(34 + x, 16)]);
    for (let y = 59; y >= 8; y -= 3) pts.push([34 + half(y), y]);
    for (let x = 16; x >= -16; x -= 4) pts.push([34 + x, 7 + curve(34 + x, 19)]);
    poly(pts, (x, y) => {
      const u = (x - 34) / half(Math.max(8, Math.min(59, y)));
      if (u < -0.82) return "S";
      if (u < -0.45) return "C";
      if (u < -0.36) return "B";
      if (u > 0.82) return "A";
      if (u > 0.45) return "B";
      if (u > 0.36) return "A";
      return (Math.floor(x) + Math.floor(y)) % 4 === 0 ? "U" : "T";
    });
  });
  // 履き口の縫い目
  for (let x = 18; x <= 50; x++) {
    box(x, 9 + curve(x, 19), 1, 2, x % 3 ? "S" : "U");
    if (x > 20 && x < 48) box(x, 57 + curve(x, 16), 1, 1, x % 3 ? "S" : "U");
  }
  // 膝皿の丸い開口
  part(() => ell(34, 34, 11, 11.5, "BCCD"));
  part(() => ell(34, 34, 6.8, 7.3, "stuuv"));
  ell(32, 32, 2, 2, "v");
  for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8;
    box(Math.round(34 + Math.cos(a) * 9), Math.round(34 + Math.sin(a) * 9.4), 1, 1, "E");
  }
  // 巻き付く固定帯
  for (const y of [17, 47]) {
    const w = Math.round(half(y + 3)) + 2;
    const band = (x0, x1, top, mid, low) => {
      for (let x = x0; x <= x1; x++) {
        const c = y + curve(x, w);
        box(x, c - 2, 1, 2, top);
        box(x, c, 1, 3, mid);
        box(x, c + 3, 1, 1, low);
      }
    };
    part(() => band(34 - w, 34 + w, "S", "U", "T"));
    part(() => band(37 + n, 46, "V", "T", "T"));
    for (let x = 39 + n; x < 46; x += 2) box(x, y + curve(x, w) + (x % 4 ? 0 : 2), 1, 1, "S");
    part(() => band(24 - n, 27 - n, "W", "Q", "V"));
  }
  // 安心の緑の光
  const r = squeeze > 0.85 ? 3 : squeeze > 0.45 ? 2 : 1;
  const tw = Math.floor(f / 4) % 2;
  spark(9, 33, r - (squeeze > 0.45 ? 0 : tw), "H", "J");
  spark(59, 27, Math.max(0, r - 1), "H", "J");
  spark(57, 41, squeeze > 0.45 ? r : tw, "I", "W");
  spark(10, 47, Math.max(0, r - 1), "I", "W");
  if (squeeze > 0.45) spark(11, 11, r - 1, "I", "J");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return knee_brace_16bit;
},
function(){
const eyeball_section_16bit = (() => {
  const S = 68, N = 48;
  const PAL = {
    K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", s: "#b9806a", t: "#dea286",
    u: "#f8c8a4", v: "#ffe6cc", V: "#6f6f92", Q: "#a3aac6", R: "#d3d9ec", W: "#ffffff",
    A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", F: "#14402f",
    G: "#1f7a4a", H: "#3cb45a", I: "#8fdc6a", J: "#d6f5a0", L: "#12555f", M: "#1d8a8a",
    N: "#38c0ac", O: "#9cecd4", h: "#4a2a1e", i: "#7a4428", j: "#a8653a", k: "#d08f52",
    l: "#f0bf7e", q: "#3c1f5c", r: "#6a35a0", w: "#9a5cd0", x: "#cc96f0", y: "#b03a68",
    z: "#e8649a", Y: "#ff9cc0", Z: "#ffd0e0", T: "#2e2a3e", U: "#48445e", S: "#6c6886",
    f: "#e0621c", g: "#ff9c32"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を1ドットずつ塗る。fn が色キーを返した所だけ描く
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xb = Math.min(S - 1, Math.ceil(c) + 1), yb = Math.min(S - 1, Math.ceil(d) + 1);
    for (let y = Math.max(0, Math.floor(b) - 1); y <= yb; y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, w, h, col) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, () => col);
  }
  // 縦向き円柱の陰影
  function cyl(x0, y0, w, h, ramp) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, (x) => {
      const u = (x - x0 + 0.5) / w * 2 - 1;
      return pick(ramp, 0.15 + 0.85 * Math.max(0, 1 - (u + 0.35) * (u + 0.35)));
    });
  }
  // 太さが変わる線。col は色キーか (t, 側面位置) を受ける関数
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(t, (px + py) / (r || 1)) : col;
    });
  }
  // 陰影つきの管（3色: 暗・中・明）
  function tube(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], a, b,
        (t, s) => s < -0.35 ? ramp[2] : s > 0.45 ? ramp[0] : ramp[1]);
    }
  }
  function bez(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const f = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      out.push([f(0), f(1)]);
    }
    return out;
  }
  function poly(p, col) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, line) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = line || "K";
    }
  }
  // 輪郭の外に描く効果（湯気・きらめきなど）
  function dot(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function spark(x, y, r, col, core) {
    dot(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.6) dot(x, y, fill);
        else if (d <= r + 0.5) dot(x, y, edge);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, col) => {
      const p = rgb[col], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) { set(i, g[i]); continue; }
        let near = false;
        for (let j = -1; j <= 1 && !near; j++) {
          for (let k = -1; k <= 1; k++) {
            const X = x + k, Y = y + j;
            if (X >= 0 && Y >= 0 && X < S && Y < S && g[Y * S + X]) { near = true; break; }
          }
        }
        if (near) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const p = (1 - Math.cos(ph)) / 2;
  const pr = 2.4 + p * 3;
  // 視神経
  part(() => tube([[48, 42], [54, 46], [58, 47]], 5, 4, "nop"));
  seg(52, 45, 58, 46, 0.6, 0.6, "c");
  seg(52, 48, 58, 49, 0.5, 0.5, "b");
  // 眼球
  part(() => ell(32, 33, 26, 26, "QRRWWW"));
  // 赤い血管
  const vein = (pts) => {
    for (let i = 0; i < pts.length - 1; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 0.8 - i * 0.12, 0.7 - i * 0.12, "d");
  };
  vein([[24, 8], [27, 14], [24, 18], [27, 21]]);
  vein([[27, 14], [32, 16]]);
  vein([[9, 47], [15, 46], [20, 49], [23, 47]]);
  vein([[15, 46], [16, 52]]);
  vein([[29, 58], [28, 52], [32, 50]]);
  vein([[7, 27], [11, 24], [12, 19]]);
  // 虹彩と瞳孔
  part(() => ell(19, 33, 11, 13, "ABCD"));
  for (let k = 0; k < 14; k++) {
    const a = k * Math.PI / 7;
    seg(19 + Math.cos(a) * 6, 33 + Math.sin(a) * 7, 19 + Math.cos(a) * 9.5, 33 + Math.sin(a) * 11.5, 0.4, 0.4, k % 2 ? "D" : "B");
  }
  ell(19, 33, pr * 0.9 + 0.8, pr * 1.1 + 0.8, "A");
  ell(19, 33, pr * 0.9, pr * 1.1, "K");
  box(14, 26, 3, 3, "W");
  box(22, 39, 2, 2, "E");
  // 切り開いた断面
  part(() => ell(43, 33, 13.5, 23, "R"));
  ell(43, 33, 12, 21.5, "d");
  ell(43, 33, 10.5, 20, "n");
  ell(43, 33, 9, 18.5, "e");
  ell(43, 33, 8, 17.5, "Z");
  ell(45, 36, 5, 11, "v");
  // 水晶体と毛様体
  seg(35, 25, 38, 21, 1.4, 1.4, "i");
  seg(35, 41, 38, 45, 1.4, 1.4, "i");
  part(() => ell(37, 33, 4.5, 8.5 - p * 1.2, "CDEW"), "C");
  dot(36, 29, "W");
  // 網膜の血管
  vein([[51, 39], [48, 35], [49, 28], [46, 24]]);
  vein([[50, 41], [45, 45], [43, 49]]);
  vein([[49, 28], [46, 30]]);
  ell(50, 40, 2, 2.6, "o");
  // 視線の光
  if (f % 24 < 12) spark(56, 11, f % 24 < 6 ? 2 : 1, "D", "W");
  else spark(7, 57, f % 24 < 18 ? 2 : 1, "D", "W");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return eyeball_section_16bit;
},
function(){
const waving_hand_16bit = (() => {
  const S = 68, N = 48;
  const PAL = {
    K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", s: "#b9806a", t: "#dea286",
    u: "#f8c8a4", v: "#ffe6cc", V: "#6f6f92", Q: "#a3aac6", R: "#d3d9ec", W: "#ffffff",
    A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", F: "#14402f",
    G: "#1f7a4a", H: "#3cb45a", I: "#8fdc6a", J: "#d6f5a0", L: "#12555f", M: "#1d8a8a",
    N: "#38c0ac", O: "#9cecd4", h: "#4a2a1e", i: "#7a4428", j: "#a8653a", k: "#d08f52",
    l: "#f0bf7e", q: "#3c1f5c", r: "#6a35a0", w: "#9a5cd0", x: "#cc96f0", y: "#b03a68",
    z: "#e8649a", Y: "#ff9cc0", Z: "#ffd0e0", T: "#2e2a3e", U: "#48445e", S: "#6c6886",
    f: "#e0621c", g: "#ff9c32"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を1ドットずつ塗る。fn が色キーを返した所だけ描く
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xb = Math.min(S - 1, Math.ceil(c) + 1), yb = Math.min(S - 1, Math.ceil(d) + 1);
    for (let y = Math.max(0, Math.floor(b) - 1); y <= yb; y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, w, h, col) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, () => col);
  }
  // 縦向き円柱の陰影
  function cyl(x0, y0, w, h, ramp) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, (x) => {
      const u = (x - x0 + 0.5) / w * 2 - 1;
      return pick(ramp, 0.15 + 0.85 * Math.max(0, 1 - (u + 0.35) * (u + 0.35)));
    });
  }
  // 太さが変わる線。col は色キーか (t, 側面位置) を受ける関数
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(t, (px + py) / (r || 1)) : col;
    });
  }
  // 陰影つきの管（3色: 暗・中・明）
  function tube(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], a, b,
        (t, s) => s < -0.35 ? ramp[2] : s > 0.45 ? ramp[0] : ramp[1]);
    }
  }
  function bez(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const f = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      out.push([f(0), f(1)]);
    }
    return out;
  }
  function poly(p, col) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, line) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = line || "K";
    }
  }
  // 輪郭の外に描く効果（湯気・きらめきなど）
  function dot(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function spark(x, y, r, col, core) {
    dot(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.6) dot(x, y, fill);
        else if (d <= r + 0.5) dot(x, y, edge);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, col) => {
      const p = rgb[col], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) { set(i, g[i]); continue; }
        let near = false;
        for (let j = -1; j <= 1 && !near; j++) {
          for (let k = -1; k <= 1; k++) {
            const X = x + k, Y = y + j;
            if (X >= 0 && Y >= 0 && X < S && Y < S && g[Y * S + X]) { near = true; break; }
          }
        }
        if (near) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const s = Math.sin(ph * 2);
  xf(s * 0.3, 34, 53);
  part(() => {
    // 指
    const finger = (x0, y0, x1, y1, r) => part(() => tube([[x0, y0], [x1, y1]], r + 0.4, r, "tuv"), "s");
    finger(26, 34, 21, 17, 3.6);
    finger(32, 32, 31, 11, 3.8);
    finger(38, 32, 41, 13, 3.7);
    finger(43, 35, 50, 21, 3.2);
    part(() => tube([[27, 46], [18, 40], [14, 32]], 5, 3.6, "tuv"), "s");
    ell(34, 39, 12.5, 12, "tuuv");
    box(27, 44, 15, 8, "u");
  });
  seg(28, 41, 34, 46, 0.6, 0.6, "t");
  seg(31, 36, 41, 39, 0.6, 0.6, "t");
  for (const [x, y] of [[21, 18], [31, 12], [41, 14], [49, 22]]) ell(x, y, 1.6, 2, "Zv");
  // 青い袖口
  part(() => poly([[24, 53], [44, 53], [47, 61], [21, 61]], (x) => x < 27 ? "D" : x < 39 ? "C" : "B"));
  part(() => {
    box(23, 49, 23, 6, "C");
    box(23, 49, 23, 1, "D");
    box(23, 54, 23, 1, "B");
  });
  part(() => ell(40, 52, 1.6, 1.6, "nop"));
  xf();
  // 動きの弧線
  const arc = (cx, cy, r, a0, a1) => {
    for (let a = a0; a <= a1; a += 0.05) {
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      dot(x, y, "C");
      dot(x + 1, y, "B");
    }
  };
  if (s < -0.25) {
    arc(34, 46, 28, -0.75, -0.2);
    arc(34, 46, 24, -0.62, -0.32);
  } else if (s > 0.25) {
    arc(34, 46, 28, Math.PI + 0.2, Math.PI + 0.75);
    arc(34, 46, 24, Math.PI + 0.32, Math.PI + 0.62);
  } else {
    arc(34, 46, 28, -0.6, -0.35);
    arc(34, 46, 28, Math.PI + 0.35, Math.PI + 0.6);
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return waving_hand_16bit;
},
function(){
const mermaid_tail_16bit = (() => {
  const S = 68, N = 48;
  const PAL = {
    K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", s: "#b9806a", t: "#dea286",
    u: "#f8c8a4", v: "#ffe6cc", V: "#6f6f92", Q: "#a3aac6", R: "#d3d9ec", W: "#ffffff",
    A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", F: "#14402f",
    G: "#1f7a4a", H: "#3cb45a", I: "#8fdc6a", J: "#d6f5a0", L: "#12555f", M: "#1d8a8a",
    N: "#38c0ac", O: "#9cecd4", h: "#4a2a1e", i: "#7a4428", j: "#a8653a", k: "#d08f52",
    l: "#f0bf7e", q: "#3c1f5c", r: "#6a35a0", w: "#9a5cd0", x: "#cc96f0", y: "#b03a68",
    z: "#e8649a", Y: "#ff9cc0", Z: "#ffd0e0", T: "#2e2a3e", U: "#48445e", S: "#6c6886",
    f: "#e0621c", g: "#ff9c32"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を1ドットずつ塗る。fn が色キーを返した所だけ描く
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xb = Math.min(S - 1, Math.ceil(c) + 1), yb = Math.min(S - 1, Math.ceil(d) + 1);
    for (let y = Math.max(0, Math.floor(b) - 1); y <= yb; y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, w, h, col) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, () => col);
  }
  // 縦向き円柱の陰影
  function cyl(x0, y0, w, h, ramp) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, (x) => {
      const u = (x - x0 + 0.5) / w * 2 - 1;
      return pick(ramp, 0.15 + 0.85 * Math.max(0, 1 - (u + 0.35) * (u + 0.35)));
    });
  }
  // 太さが変わる線。col は色キーか (t, 側面位置) を受ける関数
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(t, (px + py) / (r || 1)) : col;
    });
  }
  // 陰影つきの管（3色: 暗・中・明）
  function tube(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], a, b,
        (t, s) => s < -0.35 ? ramp[2] : s > 0.45 ? ramp[0] : ramp[1]);
    }
  }
  function bez(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const f = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      out.push([f(0), f(1)]);
    }
    return out;
  }
  function poly(p, col) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, line) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = line || "K";
    }
  }
  // 輪郭の外に描く効果（湯気・きらめきなど）
  function dot(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function spark(x, y, r, col, core) {
    dot(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.6) dot(x, y, fill);
        else if (d <= r + 0.5) dot(x, y, edge);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, col) => {
      const p = rgb[col], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) { set(i, g[i]); continue; }
        let near = false;
        for (let j = -1; j <= 1 && !near; j++) {
          for (let k = -1; k <= 1; k++) {
            const X = x + k, Y = y + j;
            if (X >= 0 && Y >= 0 && X < S && Y < S && g[Y * S + X]) { near = true; break; }
          }
        }
        if (near) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const s = Math.sin(ph * 2);
  const jx = 32 + s * 3, jy = 24 + Math.abs(s) * 2;
  // 扇形の尾びれ（左右に大きく開く）
  const fin = (dir, k) => {
    const flap = Math.sin(ph * 2 - k) * 2.5;
    const X = (d) => jx + dir * d;
    part(() => {
      const edge = [[X(2), jy - 3], [X(9), jy - 12 + flap * 0.3], [X(17), jy - 17 + flap * 0.7], [X(25), jy - 17 + flap],
        [X(24), jy - 11 + flap], [X(24), jy - 7 + flap], [X(20), jy - 4 + flap * 0.7], [X(20), jy + flap * 0.5],
        [X(13), jy + 1], [X(10), jy + 5], [X(2), jy + 3]];
      poly(edge, (x, y) => {
        const d = Math.hypot(x - jx, y - jy);
        const ang = Math.atan2(y - jy, Math.abs(x - jx));
        if (d > 6 && Math.abs(((ang * 5 + 30) % 1) - 0.5) > 0.38) return "M";
        return d > 19 ? ((x + y) % 2 ? "O" : "E") : d > 12 ? "O" : "N";
      });
    }, "L");
  };
  fin(-1, 0);
  fin(1, 0.7);
  // 尾
  const spine = bez([39, 52], [52, 42], [26 + s * 2, 38], [jx, jy], 20);
  const rad = (i) => 9.6 - i * 0.32;
  part(() => {
    for (let i = 0; i < 20; i++) {
      seg(spine[i][0], spine[i][1], spine[i + 1][0], spine[i + 1][1], rad(i), rad(i + 1), (t, side) => side < -0.6 ? "O" : side < -0.1 ? "N" : side < 0.5 ? "M" : "L");
    }
  });
  // 鱗
  for (let i = 1; i < 18; i += 2) {
    const r = rad(i);
    const ax = spine[i + 1][0] - spine[i][0], ay = spine[i + 1][1] - spine[i][1], L = Math.hypot(ax, ay) || 1;
    const nx = -ay / L, ny = ax / L;
    for (let k = -r + 2 + (i % 4 === 1 ? 0 : 2); k < r - 1; k += 4) {
      const x = spine[i][0] + nx * k, y = spine[i][1] + ny * k;
      const px = ax / L, py = ay / L;
      seg(x - nx * 1.6, y - ny * 1.6, x - px * 1.4, y - py * 1.4, 0.5, 0.5, "L");
      seg(x - px * 1.4, y - py * 1.4, x + nx * 1.6, y + ny * 1.6, 0.5, 0.5, "L");
      box(Math.round(x), Math.round(y), 1, 1, "O");
    }
  }
  part(() => ell(jx, jy, 3.4, 3, "MNO"), "L");
  // 水面
  part(() => ell(35, 56, 28, 6.5, "BCCD"), "A");
  ell(39, 54, 13, 2.6, "B");
  // 尾の付け根の泡
  [[31, 54, 2.4], [35, 55, 3], [40, 55.5, 3.2], [45, 55, 2.8], [48, 54, 2]].forEach(([x, y, r], i) => {
    part(() => ell(x, y + ((Math.floor(f / 4) + i) % 2), r, r * 0.7, "EWW"), "D");
  });
  for (let k = 0; k < 3; k++) {
    const w = 8 + ((f + k * 16) % 48) * 0.4;
    for (let a = 0.15; a < Math.PI - 0.15; a += 0.07) {
      const x = 38 + Math.cos(a) * w * 1.3, y = 55 + Math.sin(a) * w * 0.28;
      if (((x - 35) / 27) ** 2 + ((y - 56) / 6) ** 2 < 1) box(Math.round(x), Math.round(y), 1, 1, "E");
    }
  }
  for (let x = 27; x < 53; x += 3) dot(x + (f % 12 < 6 ? 0 : 1), 55 + (x % 2), "W");
  // 水滴
  [[50, 52, 9, -20, 0], [27, 53, -12, -16, 8], [47, 52, 10, -11, 16], [28, 53, -13, -9, 30], [52, 52, 5, -15, 36]].forEach(([x, y, vx, vy, off]) => {
    const t = ((f + off) % 24) / 24;
    const dx = x + vx * t, dy = y + vy * 4 * t * (1 - t) * 0.9;
    puff(dx, dy, t < 0.7 ? 1.6 : 1, "E", "C");
  });
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return mermaid_tail_16bit;
},
function(){
const tardigrade_16bit = (() => {
  const S = 68, N = 48;
  const PAL = {
    K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", s: "#b9806a", t: "#dea286",
    u: "#f8c8a4", v: "#ffe6cc", V: "#6f6f92", Q: "#a3aac6", R: "#d3d9ec", W: "#ffffff",
    A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", F: "#14402f",
    G: "#1f7a4a", H: "#3cb45a", I: "#8fdc6a", J: "#d6f5a0", L: "#12555f", M: "#1d8a8a",
    N: "#38c0ac", O: "#9cecd4", h: "#4a2a1e", i: "#7a4428", j: "#a8653a", k: "#d08f52",
    l: "#f0bf7e", q: "#3c1f5c", r: "#6a35a0", w: "#9a5cd0", x: "#cc96f0", y: "#b03a68",
    z: "#e8649a", Y: "#ff9cc0", Z: "#ffd0e0", T: "#2e2a3e", U: "#48445e", S: "#6c6886",
    f: "#e0621c", g: "#ff9c32"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を1ドットずつ塗る。fn が色キーを返した所だけ描く
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xb = Math.min(S - 1, Math.ceil(c) + 1), yb = Math.min(S - 1, Math.ceil(d) + 1);
    for (let y = Math.max(0, Math.floor(b) - 1); y <= yb; y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, w, h, col) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, () => col);
  }
  // 縦向き円柱の陰影
  function cyl(x0, y0, w, h, ramp) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, (x) => {
      const u = (x - x0 + 0.5) / w * 2 - 1;
      return pick(ramp, 0.15 + 0.85 * Math.max(0, 1 - (u + 0.35) * (u + 0.35)));
    });
  }
  // 太さが変わる線。col は色キーか (t, 側面位置) を受ける関数
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(t, (px + py) / (r || 1)) : col;
    });
  }
  // 陰影つきの管（3色: 暗・中・明）
  function tube(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], a, b,
        (t, s) => s < -0.35 ? ramp[2] : s > 0.45 ? ramp[0] : ramp[1]);
    }
  }
  function bez(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const f = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      out.push([f(0), f(1)]);
    }
    return out;
  }
  function poly(p, col) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, line) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = line || "K";
    }
  }
  // 輪郭の外に描く効果（湯気・きらめきなど）
  function dot(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function spark(x, y, r, col, core) {
    dot(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.6) dot(x, y, fill);
        else if (d <= r + 0.5) dot(x, y, edge);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, col) => {
      const p = rgb[col], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) { set(i, g[i]); continue; }
        let near = false;
        for (let j = -1; j <= 1 && !near; j++) {
          for (let k = -1; k <= 1; k++) {
            const X = x + k, Y = y + j;
            if (X >= 0 && Y >= 0 && X < S && Y < S && g[Y * S + X]) { near = true; break; }
          }
        }
        if (near) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const bob = Math.round(Math.sin(ph * 4) * 0.8);
  const leg = (x, y, k, ramp) => {
    const a = ph * 2 + k * Math.PI / 2;
    const sx = Math.sin(a) * 3, up = Math.max(0, Math.cos(a)) * 3;
    part(() => {
      tube([[x, y], [x + sx, y + 9 - up]], 4.6, 3, ramp);
    });
    for (let c = -2; c <= 2; c += 2) seg(x + sx + c, y + 11 - up, x + sx + c - 1, y + 13 - up, 0.5, 0.5, "R");
  };
  // 奥の脚
  [[22, 42], [33, 43], [44, 42], [54, 38]].forEach(([x, y], i) => leg(x, y - 1, i + 2, "BBC"));
  // 胴体
  part(() => {
    ell(36, 31 + bob, 23, 16, "BCDDE");
    ell(52, 34 + bob, 10, 11, "BCDD");
  });
  part(() => ell(18, 33 + bob, 11, 11.5, "CDDE"));
  for (const [x, h] of [[29, 14], [39, 15], [49, 12]]) {
    for (let a = -1.15; a <= 1.2; a += 0.05) {
      const px = Math.round(x + Math.cos(a) * 4), py = Math.round(31 + bob + Math.sin(a) * h);
      box(px, py, 1, 1, "C");
      box(px + 1, py, 1, 1, "E");
    }
  }
  ell(30, 22 + bob, 6, 3, "E");
  ell(28, 21 + bob, 2.5, 1.4, "W");
  // 口の筒
  part(() => ell(8.5, 36 + bob, 4.5, 4.8, "CDE"));
  part(() => ell(7, 36 + bob, 2, 2.4, "yz"));
  // 目とほっぺ
  if (f >= 36 && f < 39) {
    seg(14, 29 + bob, 18, 29 + bob, 0.6, 0.6, "K");
  } else {
    part(() => ell(16, 29 + bob, 2.4, 2.8, "K"));
    box(15, 27 + bob, 1, 2, "W");
  }
  ell(20, 36 + bob, 3, 1.8, "Y");
  // 手前の脚
  [[19, 43], [30, 45], [41, 45], [52, 42]].forEach(([x, y], i) => leg(x, y, i, "CDE"));
  // 緑の藻
  part(() => {
    ell(34, 60, 27, 3.4, "FGHI");
    for (const [x, y, r] of [[9, 59, 4.5], [17, 60, 3.5], [27, 61, 3], [46, 61, 3.5], [55, 59, 4.5], [58, 60, 3]]) ell(x, y, r, r * 0.75, "FGHI");
  });
  for (let i = 0; i < 16; i++) box(8 + (i * 13) % 53, 58 + (i * 5) % 5, 1, 1, i % 2 ? "J" : "F");
  for (const [x, k] of [[9, 0], [58, 2]]) {
    const sw = Math.sin(ph * 2 + k) * 2;
    part(() => tube([[x, 57], [x + sw * 0.4, 50], [x + sw, 45]], 1.8, 1, "GHI"));
    part(() => ell(x + sw, 44, 2, 2, "HIJ"));
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return tardigrade_16bit;
},
function(){
const periodic_tiles_16bit = (() => {
  const S = 68, N = 48;
  const PAL = {
    K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", s: "#b9806a", t: "#dea286",
    u: "#f8c8a4", v: "#ffe6cc", V: "#6f6f92", Q: "#a3aac6", R: "#d3d9ec", W: "#ffffff",
    A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", F: "#14402f",
    G: "#1f7a4a", H: "#3cb45a", I: "#8fdc6a", J: "#d6f5a0", L: "#12555f", M: "#1d8a8a",
    N: "#38c0ac", O: "#9cecd4", h: "#4a2a1e", i: "#7a4428", j: "#a8653a", k: "#d08f52",
    l: "#f0bf7e", q: "#3c1f5c", r: "#6a35a0", w: "#9a5cd0", x: "#cc96f0", y: "#b03a68",
    z: "#e8649a", Y: "#ff9cc0", Z: "#ffd0e0", T: "#2e2a3e", U: "#48445e", S: "#6c6886",
    f: "#e0621c", g: "#ff9c32"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を1ドットずつ塗る。fn が色キーを返した所だけ描く
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xb = Math.min(S - 1, Math.ceil(c) + 1), yb = Math.min(S - 1, Math.ceil(d) + 1);
    for (let y = Math.max(0, Math.floor(b) - 1); y <= yb; y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, w, h, col) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, () => col);
  }
  // 縦向き円柱の陰影
  function cyl(x0, y0, w, h, ramp) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, (x) => {
      const u = (x - x0 + 0.5) / w * 2 - 1;
      return pick(ramp, 0.15 + 0.85 * Math.max(0, 1 - (u + 0.35) * (u + 0.35)));
    });
  }
  // 太さが変わる線。col は色キーか (t, 側面位置) を受ける関数
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(t, (px + py) / (r || 1)) : col;
    });
  }
  // 陰影つきの管（3色: 暗・中・明）
  function tube(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], a, b,
        (t, s) => s < -0.35 ? ramp[2] : s > 0.45 ? ramp[0] : ramp[1]);
    }
  }
  function bez(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const f = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      out.push([f(0), f(1)]);
    }
    return out;
  }
  function poly(p, col) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, line) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = line || "K";
    }
  }
  // 輪郭の外に描く効果（湯気・きらめきなど）
  function dot(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function spark(x, y, r, col, core) {
    dot(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.6) dot(x, y, fill);
        else if (d <= r + 0.5) dot(x, y, edge);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, col) => {
      const p = rgb[col], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) { set(i, g[i]); continue; }
        let near = false;
        for (let j = -1; j <= 1 && !near; j++) {
          for (let k = -1; k <= 1; k++) {
            const X = x + k, Y = y + j;
            if (X >= 0 && Y >= 0 && X < S && Y < S && g[Y * S + X]) { near = true; break; }
          }
        }
        if (near) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const items = [
    // 左下から順に光る: x, y, 色
    { x: 5, y: 45, ramp: "mnop" },
    { x: 25, y: 45, ramp: "VQRW" },
    { x: 45, y: 45, ramp: "LMNO" },
    { x: 25, y: 27, ramp: "abde" },
    { x: 45, y: 27, ramp: "qrwx" },
    { x: 45, y: 9, ramp: "ABCD" }
  ];
  const active = Math.floor(f / 8) % 6;
  items.forEach((it, i) => {
    const on = i === active;
    const up = on ? Math.round(1 + Math.sin((f % 8) / 8 * Math.PI) * 2) : 0;
    const x = it.x, y = it.y - up, r = it.ramp;
    part(() => {
      poly([[x, y + 3], [x + 3, y], [x + 16, y], [x + 16, y + 13], [x + 13, y + 16], [x, y + 16]], r[0]);
      poly([[x, y + 3], [x + 3, y], [x + 16, y], [x + 13, y + 3]], r[3]);
      box(x, y + 3, 14, 14, r[2]);
      box(x + 2, y + 5, 10, 10, on ? "W" : "E");
      box(x + 2, y + 5, 10, 2, on ? "p" : "R");
    });
    const cx = x + 7, cy = y + 10;
    if (i === 0) {
      part(() => {
        poly([[cx - 4, cy + 3], [cx - 3, cy - 1], [cx, cy - 3], [cx + 4, cy], [cx + 3, cy + 3]], "o");
        ell(cx - 1, cy, 2.5, 2.5, "nop");
      }, "m");
    } else if (i === 1) {
      part(() => {
        poly([[cx - 4, cy - 1], [cx - 1, cy - 4], [cx + 4, cy - 2], [cx + 1, cy + 1]], "R");
        poly([[cx - 4, cy - 1], [cx + 1, cy + 1], [cx + 1, cy + 4], [cx - 4, cy + 2]], "Q");
        poly([[cx + 1, cy + 1], [cx + 4, cy - 2], [cx + 4, cy + 1], [cx + 1, cy + 4]], "V");
      }, "S");
    } else if (i === 2) {
      // 気体の管
      part(() => cyl(cx - 3, cy - 3, 7, 7, "MNOE"), "L");
      box(cx - 2, cy - 4, 5, 2, "S");
      for (let k = 0; k < 3; k++) box(cx - 2 + k * 2, cy + 2 - ((Math.floor(f / 3) + k * 2) % 5), 1, 1, "W");
    } else if (i === 3) {
      for (let k = 0; k < 3; k++) {
        part(() => ell(cx, cy - 2 + k * 2.5, 4.2, 1.6, "ijk"), "h");
      }
    } else if (i === 4) {
      part(() => {
        poly([[cx - 4, cy + 4], [cx - 3, cy - 2], [cx - 1, cy + 4]], "o");
        poly([[cx - 1, cy + 4], [cx + 1, cy - 4], [cx + 3, cy + 4]], "p");
        poly([[cx + 2, cy + 4], [cx + 4, cy - 1], [cx + 5, cy + 4]], "n");
      }, "m");
    } else {
      part(() => {
        ell(cx - 1, cy + 1, 3.5, 3.2, "VQRW");
        ell(cx + 3, cy - 2 + Math.round(Math.sin(ph * 3)), 1.6, 1.6, "VQW");
      }, "A");
      dot(cx - 2, cy, "W");
    }
    if (on) {
      spark(x + 1, y - 1, 2, "p", "W");
      spark(x + 16, y + 15, 1, "p", "W");
    }
  });
  const t = Math.floor(f / 6) % 2;
  spark(12, 14, 1 + t, "o", "p");
  spark(23, 22, t, "o", "p");
  spark(8, 30, 1 - t, "D", "W");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return periodic_tiles_16bit;
},
function(){
const separatory_funnel_16bit = (() => {
  const S = 68, N = 48;
  const PAL = {
    K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", s: "#b9806a", t: "#dea286",
    u: "#f8c8a4", v: "#ffe6cc", V: "#6f6f92", Q: "#a3aac6", R: "#d3d9ec", W: "#ffffff",
    A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", F: "#14402f",
    G: "#1f7a4a", H: "#3cb45a", I: "#8fdc6a", J: "#d6f5a0", L: "#12555f", M: "#1d8a8a",
    N: "#38c0ac", O: "#9cecd4", h: "#4a2a1e", i: "#7a4428", j: "#a8653a", k: "#d08f52",
    l: "#f0bf7e", q: "#3c1f5c", r: "#6a35a0", w: "#9a5cd0", x: "#cc96f0", y: "#b03a68",
    z: "#e8649a", Y: "#ff9cc0", Z: "#ffd0e0", T: "#2e2a3e", U: "#48445e", S: "#6c6886",
    f: "#e0621c", g: "#ff9c32"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を1ドットずつ塗る。fn が色キーを返した所だけ描く
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xb = Math.min(S - 1, Math.ceil(c) + 1), yb = Math.min(S - 1, Math.ceil(d) + 1);
    for (let y = Math.max(0, Math.floor(b) - 1); y <= yb; y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, w, h, col) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, () => col);
  }
  // 縦向き円柱の陰影
  function cyl(x0, y0, w, h, ramp) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, (x) => {
      const u = (x - x0 + 0.5) / w * 2 - 1;
      return pick(ramp, 0.15 + 0.85 * Math.max(0, 1 - (u + 0.35) * (u + 0.35)));
    });
  }
  // 太さが変わる線。col は色キーか (t, 側面位置) を受ける関数
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(t, (px + py) / (r || 1)) : col;
    });
  }
  // 陰影つきの管（3色: 暗・中・明）
  function tube(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], a, b,
        (t, s) => s < -0.35 ? ramp[2] : s > 0.45 ? ramp[0] : ramp[1]);
    }
  }
  function bez(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const f = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      out.push([f(0), f(1)]);
    }
    return out;
  }
  function poly(p, col) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, line) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = line || "K";
    }
  }
  // 輪郭の外に描く効果（湯気・きらめきなど）
  function dot(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function spark(x, y, r, col, core) {
    dot(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.6) dot(x, y, fill);
        else if (d <= r + 0.5) dot(x, y, edge);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, col) => {
      const p = rgb[col], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) { set(i, g[i]); continue; }
        let near = false;
        for (let j = -1; j <= 1 && !near; j++) {
          for (let k = -1; k <= 1; k++) {
            const X = x + k, Y = y + j;
            if (X >= 0 && Y >= 0 && X < S && Y < S && g[Y * S + X]) { near = true; break; }
          }
        }
        if (near) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  // 支持台
  part(() => {
    cyl(54, 7, 4, 52, "VQW");
    box(47, 58, 15, 4, "U");
    box(47, 58, 15, 1, "S");
  });
  // ビーカー
  part(() => {
    poly([[17, 46], [45, 46], [43, 48], [43, 61], [19, 61], [19, 48]], "E");
  }, "C");
  const level = 56 - Math.round((f / 48) * 2);
  box(20, level, 23, 61 - level, "C");
  box(20, level, 23, 1, "D");
  box(20, 59, 23, 2, "B");
  box(40, level + 1, 3, 60 - level, "B");
  box(21, 49, 2, 11, "W");
  for (let y = 50; y < 56; y += 3) box(37, y, 6, 1, "V");
  box(18, 46, 27, 1, "W");
  // 脚の管
  part(() => box(29, 39, 6, 9, "E"), "C");
  box(31, 39, 2, 9, "D");
  // ガラス本体
  const inside = [[27, 9], [37, 9], [43, 11], [47, 16], [47, 21], [43, 27], [35, 37], [29, 37], [21, 27], [17, 21], [17, 16], [21, 11]];
  part(() => {
    poly(inside, (x, y) => {
      const u = (x - 32) / 15;
      const wave = Math.round(Math.sin(x * 0.5 + ph * 2) * 0.7);
      if (y < 14) return u > 0.6 ? "D" : "E";
      if (y < 24 + wave) return y < 16 + wave ? "p" : u < -0.6 ? "p" : u > 0.55 ? "n" : "o";
      if (y < 25 + wave) return "W";
      return u < -0.45 ? "D" : u > 0.35 ? "B" : "C";
    });
  }, "C");
  // 泡と光沢
  seg(21, 16, 21, 21, 1, 1, "W");
  seg(22, 23, 26, 28, 0.8, 0.8, "E");
  box(21, 13, 3, 2, "W");
  for (let k = 0; k < 3; k++) {
    const p = ((f + k * 16) % 48) / 48;
    box(30 + k * 4 + Math.round(Math.sin(p * 8)), 34 - Math.round(p * 7), 1, 1, "E");
  }
  // 首と栓
  part(() => box(28, 6, 9, 4, "E"), "C");
  part(() => {
    poly([[29, 5], [36, 5], [35, 7], [30, 7]], "Q");
    box(28, 4, 9, 2, "R");
  });
  // 支持の輪
  part(() => {
    box(44, 19, 12, 3, "S");
    box(16, 20, 4, 3, "S");
    box(52, 17, 7, 7, "U");
  });
  box(53, 18, 2, 2, "R");
  // 活栓
  part(() => ell(32, 41, 5, 3.2, "VQRW"));
  part(() => {
    box(20, 40, 10, 3, "c");
    ell(20, 41.5, 2.8, 3.8, "bde");
  });
  // 落ちるしずく
  const t = f % 12;
  const y = 49 + Math.round(t * t * 0.09);
  if (y < level - 1) {
    part(() => {
      ell(32, y + 1, 2, 2.2, "BCD");
      box(32, y - 2, 1, 2, "C");
    }, "A");
  }
  if (t >= 8) {
    const r = t - 6;
    dot(32 - r, level - 1, "D");
    dot(32 + r, level - 1, "D");
    dot(32 - r + 1, level - 2, "E");
    dot(32 + r - 1, level - 2, "E");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return separatory_funnel_16bit;
},
function(){
const stevenson_screen_16bit = (() => {
  const S = 68, N = 48;
  const PAL = {
    K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", s: "#b9806a", t: "#dea286",
    u: "#f8c8a4", v: "#ffe6cc", V: "#6f6f92", Q: "#a3aac6", R: "#d3d9ec", W: "#ffffff",
    A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", F: "#14402f",
    G: "#1f7a4a", H: "#3cb45a", I: "#8fdc6a", J: "#d6f5a0", L: "#12555f", M: "#1d8a8a",
    N: "#38c0ac", O: "#9cecd4", h: "#4a2a1e", i: "#7a4428", j: "#a8653a", k: "#d08f52",
    l: "#f0bf7e", q: "#3c1f5c", r: "#6a35a0", w: "#9a5cd0", x: "#cc96f0", y: "#b03a68",
    z: "#e8649a", Y: "#ff9cc0", Z: "#ffd0e0", T: "#2e2a3e", U: "#48445e", S: "#6c6886",
    f: "#e0621c", g: "#ff9c32"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を1ドットずつ塗る。fn が色キーを返した所だけ描く
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xb = Math.min(S - 1, Math.ceil(c) + 1), yb = Math.min(S - 1, Math.ceil(d) + 1);
    for (let y = Math.max(0, Math.floor(b) - 1); y <= yb; y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, w, h, col) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, () => col);
  }
  // 縦向き円柱の陰影
  function cyl(x0, y0, w, h, ramp) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, (x) => {
      const u = (x - x0 + 0.5) / w * 2 - 1;
      return pick(ramp, 0.15 + 0.85 * Math.max(0, 1 - (u + 0.35) * (u + 0.35)));
    });
  }
  // 太さが変わる線。col は色キーか (t, 側面位置) を受ける関数
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(t, (px + py) / (r || 1)) : col;
    });
  }
  // 陰影つきの管（3色: 暗・中・明）
  function tube(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], a, b,
        (t, s) => s < -0.35 ? ramp[2] : s > 0.45 ? ramp[0] : ramp[1]);
    }
  }
  function bez(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const f = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      out.push([f(0), f(1)]);
    }
    return out;
  }
  function poly(p, col) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, line) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = line || "K";
    }
  }
  // 輪郭の外に描く効果（湯気・きらめきなど）
  function dot(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function spark(x, y, r, col, core) {
    dot(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.6) dot(x, y, fill);
        else if (d <= r + 0.5) dot(x, y, edge);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, col) => {
      const p = rgb[col], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) { set(i, g[i]); continue; }
        let near = false;
        for (let j = -1; j <= 1 && !near; j++) {
          for (let k = -1; k <= 1; k++) {
            const X = x + k, Y = y + j;
            if (X >= 0 && Y >= 0 && X < S && Y < S && g[Y * S + X]) { near = true; break; }
          }
        }
        if (near) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  // 四本脚と筋交い
  part(() => {
    box(23, 42, 3, 15, "Q");
    box(39, 42, 3, 15, "Q");
  });
  seg(20, 45, 45, 57, 0.8, 0.8, "Q");
  seg(45, 45, 20, 57, 0.8, 0.8, "Q");
  part(() => {
    box(18, 41, 4, 21, "W");
    box(20, 41, 2, 21, "R");
    box(43, 41, 4, 21, "W");
    box(45, 41, 4 - 2, 21, "Q");
  });
  // よろい板の箱
  part(() => {
    box(16, 17, 33, 26, "W");
    box(44, 17, 5, 26, "R");
  });
  for (let y = 20; y < 39; y += 4) {
    box(18, y, 29, 1, "R");
    box(18, y + 1, 29, 1, "V");
  }
  box(16, 17, 2, 26, "R");
  part(() => box(15, 40, 35, 4, "R"));
  box(15, 40, 35, 1, "W");
  // 扉の隙間と温度計
  part(() => box(26, 20, 13, 20, "T"));
  box(26, 20, 13, 2, "K");
  for (const [x, base, k] of [[29, 27, 0], [35, 30, 2]]) {
    box(x - 1, 22, 3, 13, "W");
    ell(x, 36, 2.2, 2.2, "cde");
    const h = base + Math.round(Math.sin(ph + k) * 2);
    box(x, h, 1, 36 - h, "d");
    for (let y = 24; y < 34; y += 3) box(x + 1, y, 1, 1, "V");
  }
  // 屋根
  part(() => {
    poly([[19, 9], [46, 9], [54, 16], [11, 16]], (x, y) => y < 11 ? "W" : x > 42 ? "Q" : "R");
    box(11, 15, 44, 3, "W");
    box(11, 17, 44, 1, "Q");
  });
  box(22, 12, 21, 1, "W");
  // 草
  part(() => {
    ell(33, 61, 25, 2.6, "GHI");
    for (const x of [10, 15, 28, 33, 39, 51, 56]) {
      const sw = Math.round(Math.sin(ph * 2 + x));
      poly([[x - 2, 61], [x - 2 + sw, 55], [x, 59], [x + 2 + sw, 54], [x + 3, 61]], "H");
    }
  });
  // 蝶
  const fly = (x, y, k, wing, light) => {
    const w = [1, 0.85, 0.65, 0.85][Math.floor(f / 3 + k) % 4];
    x = Math.round(x);
    y = Math.round(y);
    part(() => {
      for (const d of [-1, 1]) {
        poly([[x, y], [x + d * 2 * w, y - 5], [x + d * 5 * w, y - 5], [x + d * 5 * w, y - 1], [x, y + 1]], wing);
        poly([[x, y + 1], [x + d * 4 * w, y + 1], [x + d * 4 * w, y + 3], [x + d * 2 * w, y + 5]], light);
      }
    });
    box(x - Math.round(3 * w), y - 3, 1, 1, "W");
    box(x + Math.round(3 * w), y - 3, 1, 1, "W");
    box(x, y - 2, 1, 6, "K");
    dot(x - 1, y - 4, "K");
    dot(x + 1, y - 4, "K");
    dot(x - 2, y - 5, "K");
    dot(x + 2, y - 5, "K");
  };
  fly(10 + Math.sin(ph), 30 + Math.sin(ph * 2) * 7, 0, "g", "o");
  fly(56 + Math.sin(ph + 2), 29 - Math.sin(ph * 2) * 8, 2, "C", "D");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return stevenson_screen_16bit;
},
function(){
const korean_hanbok_16bit = (() => {
  const S = 68, N = 48;
  const PAL = {
    K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", s: "#b9806a", t: "#dea286",
    u: "#f8c8a4", v: "#ffe6cc", V: "#6f6f92", Q: "#a3aac6", R: "#d3d9ec", W: "#ffffff",
    A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", F: "#14402f",
    G: "#1f7a4a", H: "#3cb45a", I: "#8fdc6a", J: "#d6f5a0", L: "#12555f", M: "#1d8a8a",
    N: "#38c0ac", O: "#9cecd4", h: "#4a2a1e", i: "#7a4428", j: "#a8653a", k: "#d08f52",
    l: "#f0bf7e", q: "#3c1f5c", r: "#6a35a0", w: "#9a5cd0", x: "#cc96f0", y: "#b03a68",
    z: "#e8649a", Y: "#ff9cc0", Z: "#ffd0e0", T: "#2e2a3e", U: "#48445e", S: "#6c6886",
    f: "#e0621c", g: "#ff9c32"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を1ドットずつ塗る。fn が色キーを返した所だけ描く
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xb = Math.min(S - 1, Math.ceil(c) + 1), yb = Math.min(S - 1, Math.ceil(d) + 1);
    for (let y = Math.max(0, Math.floor(b) - 1); y <= yb; y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, w, h, col) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, () => col);
  }
  // 縦向き円柱の陰影
  function cyl(x0, y0, w, h, ramp) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, (x) => {
      const u = (x - x0 + 0.5) / w * 2 - 1;
      return pick(ramp, 0.15 + 0.85 * Math.max(0, 1 - (u + 0.35) * (u + 0.35)));
    });
  }
  // 太さが変わる線。col は色キーか (t, 側面位置) を受ける関数
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(t, (px + py) / (r || 1)) : col;
    });
  }
  // 陰影つきの管（3色: 暗・中・明）
  function tube(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], a, b,
        (t, s) => s < -0.35 ? ramp[2] : s > 0.45 ? ramp[0] : ramp[1]);
    }
  }
  function bez(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const f = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      out.push([f(0), f(1)]);
    }
    return out;
  }
  function poly(p, col) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, line) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = line || "K";
    }
  }
  // 輪郭の外に描く効果（湯気・きらめきなど）
  function dot(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function spark(x, y, r, col, core) {
    dot(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.6) dot(x, y, fill);
        else if (d <= r + 0.5) dot(x, y, edge);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, col) => {
      const p = rgb[col], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) { set(i, g[i]); continue; }
        let near = false;
        for (let j = -1; j <= 1 && !near; j++) {
          for (let k = -1; k <= 1; k++) {
            const X = x + k, Y = y + j;
            if (X >= 0 && Y >= 0 && X < S && Y < S && g[Y * S + X]) { near = true; break; }
          }
        }
        if (near) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const sw = Math.sin(ph);
  const hem = (x) => Math.sin(x * 0.33 - ph * 2) * 1.4;
  const half = (y) => 10 + 17 * Math.sin(Math.min(1, (y - 22) / 34) * Math.PI / 2) + (y > 45 ? sw * 0.6 : 0);
  // 裳（チマ）
  part(() => {
    const pts = [];
    for (let y = 22; y <= 58; y += 4) pts.push([34 - half(y) + (y > 40 ? sw * 1.2 : 0), y]);
    for (let x = 6; x <= 62; x += 4) pts.push([Math.max(34 - half(59), Math.min(34 + half(59), x)) + sw * 1.2, 60 + hem(x)]);
    for (let y = 58; y >= 22; y -= 4) pts.push([34 + half(y) + (y > 40 ? sw * 1.2 : 0), y]);
    poly(pts, (x, y) => {
      const u = (x - 34 - (y > 40 ? sw * 1.2 : 0)) / half(Math.min(58, Math.max(22, y)));
      const fold = Math.sin(u * 11 + Math.sin(ph * 2) * 0.5);
      if (y < 27) return "M";
      if (y > 54 + hem(x) && y < 56 + hem(x)) return "p";
      if (fold < -0.6) return u > 0.3 ? "L" : "M";
      if (fold > 0.65 && u < 0.5) return "O";
      return u > 0.55 ? "M" : "N";
    });
  });
  // 胸の帯
  part(() => box(23, 26, 23, 3, "R"));
  // 袖（下が丸くふくらむ）
  const sleeve = (dir) => {
    const X = (d) => 34 + dir * d;
    const lift = Math.round(Math.sin(ph * 2 + (dir > 0 ? 0 : 1)) * 0.8);
    part(() => {
      poly([[X(7), 9], [X(16), 11], [X(27), 17 + lift], [X(27), 25 + lift], [X(22), 29 + lift], [X(14), 26], [X(8), 21]],
        (x, y) => y < 14 ? "Z" : y > 24 ? "z" : "Y");
    }, "y");
    // 色を重ねた袖口
    part(() => poly([[X(23), 14 + lift], [X(26), 17 + lift], [X(27), 25 + lift], [X(23), 28 + lift]], "c"), "y");
    seg(X(24), 15 + lift, X(25), 27 + lift, 0.6, 0.6, "o");
    seg(X(22), 15 + lift, X(22), 27 + lift, 0.6, 0.6, "W");
  };
  sleeve(-1);
  sleeve(1);
  // 上衣（チョゴリ）
  part(() => {
    poly([[27, 7], [41, 7], [47, 11], [45, 25], [34, 27], [23, 25], [21, 11]], (x, y) => x < 27 ? "Z" : x > 42 ? "z" : "Y");
  }, "y");
  // 襟と同襟
  part(() => {
    poly([[27, 7], [31, 7], [38, 18], [34, 21]], "c");
    poly([[41, 7], [37, 7], [31, 17], [35, 19]], "c");
  }, "y");
  seg(30, 7, 36, 18, 1, 1, "W");
  seg(38, 7, 33, 16, 1, 1, "W");
  poly([[31, 6], [37, 6], [34, 11]], "v");
  // 長い結び紐
  const ribbon = (dx, len, k, col, hi) => {
    const s = Math.sin(ph * 2 - k);
    const pts = bez([37, 21], [37 + dx, 28], [36 + dx + s * 3, 38], [38 + dx + s * 3.5, len], 10);
    part(() => tube(pts, 1.6, 2.8, col + col + hi), "a");
  };
  ribbon(1, 49, 0, "c", "e");
  ribbon(7, 44, 1.2, "d", "e");
  part(() => {
    ell(33, 20, 3.8, 2.4, "cde");
    ell(37.5, 22, 2.6, 2.6, "cde");
  }, "a");
  // 裾の小花
  for (const [x, y] of [[17, 48], [27, 51], [47, 50], [52, 46], [22, 40]]) {
    const ox = Math.round(sw * 1.2);
    box(x + ox - 1, y, 3, 1, "Z");
    box(x + ox, y - 1, 1, 3, "Z");
    box(x + ox, y, 1, 1, "o");
  }
  if (f % 24 < 10) spark(10, 40, f % 24 < 3 || f % 24 > 6 ? 1 : 2, "p", "W");
  if ((f + 12) % 24 < 10) spark(58, 36, 1, "p", "W");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return korean_hanbok_16bit;
}
]);
