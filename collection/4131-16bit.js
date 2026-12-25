window.pixelBatch("4131-16bit",[
function(){
const ryugu_palace_16bit = (() => {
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
  const roof = (y, hw, h) => {
    part(() => {
      const pts = [[34 - hw * 0.55, y], [34 + hw * 0.55, y], [34 + hw * 0.72, y + h * 0.55], [34 + hw + 3, y + h - 4],
        [34 + hw, y + h], [34 - hw, y + h], [34 - hw - 3, y + h - 4], [34 - hw * 0.72, y + h * 0.55]];
      poly(pts, (x, py) => {
        const band = (x + py * 0.5 - f * 1.5 + 96) % 24;
        const stripe = Math.floor(x + 100) % 4;
        let col = stripe === 0 ? "L" : stripe === 1 ? "N" : "M";
        if (band < 4) col = stripe === 0 ? "M" : "O";
        if (py <= y + 1) col = "O";
        return col;
      });
      box(34 - hw, y + h - 1, hw * 2 + 1, 2, "o");
    });
    box(34 - Math.round(hw * 0.55), y - 1, Math.round(hw * 1.1) + 1, 2, "n");
    dot(34 - hw - 3, y + h - 5, "p");
    dot(34 + hw + 3, y + h - 5, "p");
  };
  const wall = (y, hw, h) => {
    part(() => cyl(34 - hw, y, hw * 2 + 1, h, "bcde"));
    for (let x = 34 - hw + 3; x < 34 + hw - 2; x += 7) {
      box(x, y + 2, 4, h - 2, "o");
      box(x + 1, y + 3, 2, h - 3, "p");
    }
  };
  // 土台の岩
  part(() => {
    ell(34, 59, 27, 3.4, "qrwx");
    box(13, 54, 43, 5, "R");
    box(13, 54, 43, 1, "W");
    box(13, 58, 43, 1, "Q");
  });
  wall(42, 18, 12);
  wall(28, 13, 8);
  wall(18, 8, 6);
  roof(36, 24, 9);
  roof(23, 18, 8);
  roof(11, 11, 8);
  part(() => {
    ell(34, 7, 3, 3, "mnop");
    box(32, 9, 5, 2, "n");
  });
  // 門
  part(() => {
    ell(34, 49, 7, 6, "abcd");
    box(27, 49, 15, 9, "c");
  });
  ell(34, 50, 5, 4.5, "A");
  box(29, 50, 11, 8, "A");
  box(33, 47, 3, 11, "B");
  dot(32, 53, "o");
  dot(36, 53, "o");
  // 珊瑚
  for (const [bx, dir, ramp] of [[11, -1, "yzY"], [57, 1, "cfg"]]) {
    part(() => {
      tube([[bx, 60], [bx - dir, 52], [bx + dir, 45], [bx + dir * 2, 40]], 2.6, 1.6, ramp);
      tube([[bx - dir, 53], [bx - dir * 5, 48], [bx - dir * 5, 43]], 1.8, 1.3, ramp);
      tube([[bx, 49], [bx + dir * 4, 45], [bx + dir * 4, 40]], 1.6, 1.2, ramp);
    });
  }
  // 泡
  [[7, 0, 2.2], [59, 17, 1.7], [12, 30, 1.4], [55, 40, 2.2], [52, 8, 1.4]].forEach(([x, off, r], i) => {
    const p = ((f + off) % 48) / 48;
    const bx = x + Math.sin(p * 9 + i) * 1.5, by = 36 - p * 30;
    puff(bx, by, r, "E", "C");
    dot(bx - 0.6, by - 0.6, "W");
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
return ryugu_palace_16bit;
},
function(){
const kago_palanquin_16bit = (() => {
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
  const sw = Math.sin(ph * 2);
  const bob = Math.round(Math.abs(Math.sin(ph * 2)) * 2);
  const a = sw * 0.1;
  const ty = 13 + bob;
  const tassel = (x, y, k) => {
    const d = Math.sin(ph * 2 - 1.2 - k) * 2.5;
    const hop = Math.round(Math.abs(Math.sin(ph * 4 - k)));
    seg(x, y, x + d * 0.5, y + 3 + hop, 0.5, 0.5, "n");
    part(() => {
      ell(x + d * 0.5, y + 4 + hop, 2, 2, "nop");
      poly([[x + d * 0.5 - 1, y + 5 + hop], [x + d * 0.5 + 1, y + 5 + hop], [x + d + 3, y + 12 + hop], [x + d - 3, y + 12 + hop]], (px) => px < x + d * 0.7 ? "e" : "c");
    });
  };
  // 吊り紐と小部屋
  xf(a, 34, ty, 0, 0);
  part(() => {
    poly([[24, ty], [27, ty], [20, 29 + bob], [17, 29 + bob]], "i");
    poly([[41, ty], [44, ty], [51, 29 + bob], [48, 29 + bob]], "h");
  });
  part(() => {
    box(17, 30 + bob, 35, 24, "T");
    box(17, 30 + bob, 3, 24, "S");
    box(48, 30 + bob, 4, 24, "K");
  });
  part(() => {
    poly([[24, 20 + bob], [44, 20 + bob], [52, 25 + bob], [58, 29 + bob], [55, 32 + bob], [13, 32 + bob], [10, 29 + bob], [16, 25 + bob]],
      (x, y) => y < 23 + bob ? "S" : y < 28 + bob ? "U" : "T");
    box(13, 30 + bob, 43, 2, "o");
    box(23, 20 + bob, 23, 2, "n");
  });
  // 御簾
  part(() => box(22, 36 + bob, 25, 14, "o"), "n");
  for (let y = 37; y < 50; y += 2) box(22, y + bob, 25, 1, "k");
  for (let x = 24; x < 46; x += 5) box(x, 36 + bob, 1, 14, "n");
  box(21, 34 + bob, 27, 3, "c");
  box(21, 34 + bob, 27, 1, "e");
  seg(28, 36 + bob, 28, 42 + bob, 0.8, 0.8, "c");
  seg(40, 36 + bob, 40, 42 + bob, 0.8, 0.8, "c");
  ell(28, 43 + bob, 1.8, 1.8, "cde");
  ell(40, 43 + bob, 1.8, 1.8, "cde");
  part(() => {
    box(15, 53 + bob, 39, 4, "T");
    box(15, 53 + bob, 39, 1, "S");
    box(18, 57 + bob, 4, 3, "U");
    box(47, 57 + bob, 4, 3, "T");
  });
  for (const x of [18, 34, 50]) ell(x, 54.5 + bob, 1.2, 1.2, "o");
  dot(19, 32 + bob, "p");
  xf();
  // 担ぎ棒
  part(() => {
    tube([[9, ty - 1], [22, ty - 3], [34, ty - 3], [46, ty - 3], [59, ty - 1]], 3.4, 3.4, "hjk");
  });
  for (const x of [11, 26, 42, 57]) {
    box(x - 1, ty - (x < 13 || x > 55 ? 4 : 6), 3, 7, "n");
    box(x - 1, ty - (x < 13 || x > 55 ? 4 : 6), 1, 7, "p");
  }
  tassel(10, ty + 2, 0);
  tassel(57, ty + 2, 0.8);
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
return kago_palanquin_16bit;
},
function(){
const school_bus_16bit = (() => {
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
  const bob = f % 8 < 4 ? 0 : 1;
  const Y = bob;
  // 車体
  part(() => {
    poly([[17, 17 + Y], [58, 17 + Y], [62, 22 + Y], [62, 49 + Y], [6, 49 + Y], [6, 37 + Y], [10, 33 + Y], [16, 32 + Y]],
      (x, y) => y < 20 + Y ? "p" : y > 45 + Y ? "n" : "o");
  });
  box(18, 17 + Y, 40, 2, "W");
  // 窓
  part(() => box(17, 23 + Y, 9, 12, "C"));
  for (let i = 0; i < 4; i++) part(() => box(29 + i * 8, 23 + Y, 6, 9, "C"));
  for (let i = 0; i < 4; i++) {
    seg(30 + i * 8, 27 + Y, 32 + i * 8, 24 + Y, 0.5, 0.5, "E");
  }
  seg(19, 29 + Y, 23, 25 + Y, 0.7, 0.7, "E");
  // 運転手の座る席と子ども
  for (const [x, c] of [[32, "i"], [48, "h"]]) {
    ell(x, 30 + Y, 2.4, 2.4, "uv");
    box(x - 2, 27 + Y, 5, 2, c);
    dot(x - 1, 30 + Y, "K");
  }
  // 帯
  box(6, 39 + Y, 57, 2, "T");
  box(6, 43 + Y, 57, 2, "T");
  box(21, 36 + Y, 1, 13, "n");
  box(19, 37 + Y, 1, 2, "m");
  // 前面
  part(() => box(6, 41 + Y, 3, 5, "p"));
  part(() => box(5, 47 + Y, 8, 4, "S"));
  part(() => box(55, 47 + Y, 9, 4, "S"));
  box(61, 37 + Y, 2, 5, "d");
  // 屋根の点滅灯
  const on = f % 16 < 8;
  part(() => ell(21, 16 + Y, 2.5, 2.5, on ? "de" : "ab"));
  part(() => ell(54, 16 + Y, 2.5, 2.5, on ? "ab" : "de"));
  if (on) spark(21, 11 + Y, 1, "e", "p");
  else spark(54, 11 + Y, 1, "e", "p");
  // 停止板
  const t = f % 48;
  const open = t < 10 ? 0 : t < 18 ? (t - 10) / 8 : t < 38 ? 1 : t < 46 ? 1 - (t - 38) / 8 : 0;
  const w = 1.2 + 6.3 * open;
  const cx = 42 + w;
  seg(41, 38 + Y, cx, 38 + Y, 1, 1, "S");
  part(() => {
    poly([[cx - w * 0.45, 31 + Y], [cx + w * 0.45, 31 + Y], [cx + w, 35 + Y], [cx + w, 41 + Y], [cx + w * 0.45, 45 + Y], [cx - w * 0.45, 45 + Y], [cx - w, 41 + Y], [cx - w, 35 + Y]], "c");
  });
  if (open > 0.7) {
    box(Math.round(cx - w * 0.65), 37 + Y, Math.round(w * 1.3), 2, "W");
    dot(cx - 1, 33 + Y, f % 8 < 4 ? "p" : "a");
    dot(cx - 1, 43 + Y, f % 8 < 4 ? "a" : "p");
  }
  // 車輪
  for (const x of [17, 50]) {
    part(() => ell(x, 52, 8, 8, "TTU"));
    ell(x, 52, 4.5, 4.5, "VQRW");
    for (let k = 0; k < 3; k++) {
      const a = -ph * 3 + k * Math.PI * 2 / 3;
      seg(x, 52, x + Math.cos(a) * 3.6, 52 + Math.sin(a) * 3.6, 0.6, 0.6, "V");
    }
    ell(x, 52, 1.5, 1.5, "p");
  }
  // 排気
  for (let k = 0; k < 2; k++) {
    const p = ((f + k * 12) % 24) / 24;
    puff(58 + p * 2, 55 - p * 3, 1 + p, "R", "Q");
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
return school_bus_16bit;
},
function(){
const mochi_pounding_set_16bit = (() => {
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
  const t = f % 24;
  const lift = t < 3 ? 0 : t < 15 ? (t - 3) / 12 : t < 20 ? 1 : t < 22 ? 0.55 : 0.1;
  const hit = t < 3 ? [1, 0.8, 0.5][t] : t === 23 ? 0.5 : 0;
  // 臼
  part(() => {
    poly([[11, 45], [57, 45], [55, 51], [50, 55], [54, 62], [14, 62], [18, 55], [13, 51]], (x, y) => {
      const u = (x - 34) / 23;
      const grain = Math.floor(x + Math.sin(y * 0.4) * 2) % 7 === 0;
      let col = u < -0.55 ? "k" : u < -0.1 ? "j" : u < 0.5 ? "j" : "i";
      if (u > -0.55 && u < -0.35) col = "l";
      if (grain) col = col === "i" ? "h" : col === "l" ? "k" : "i";
      return col;
    });
    box(17, 54, 35, 2, "h");
    box(16, 57, 37, 2, "i");
  });
  part(() => ell(34, 45, 23, 7, "klll"));
  ell(34, 45, 18, 5, "h");
  ell(34, 46, 16, 3.6, "i");
  // 餅
  const mw = 13 + hit * 5, mh = 6.5 - hit * 3.2;
  part(() => ell(34, 46 - mh * 0.45, mw, mh, "RRWW"), "Q");
  dot(34 - mw * 0.45, 45 - mh * 0.9, "W");
  if (hit > 0) {
    part(() => {
      ell(34 - mw - 1, 46, 2.5 * hit + 0.8, 1.8, "RWW");
      ell(34 + mw + 1, 46, 2.5 * hit + 0.8, 1.8, "RWW");
    }, "Q");
  }
  // 杵
  const ang = (168 + 32 * lift) * Math.PI / 180;
  const px = 55, py = 30 - lift * 8;
  const hx = px + Math.cos(ang) * 23, hy = py + Math.sin(ang) * 23;
  const nx = -Math.sin(ang), ny = Math.cos(ang);
  part(() => tube([[hx, hy], [px + 5 * Math.cos(ang + Math.PI), py + 5 * Math.sin(ang + Math.PI)]], 2.4, 2.4, "jkl"));
  part(() => {
    tube([[hx - nx * 6, hy - ny * 6], [hx + nx * 6, hy + ny * 6]], 5.4, 5.4, "jkl");
    seg(hx - nx * 4, hy - ny * 4, hx - nx * 3, hy - ny * 3, 5.4, 5.4, "i");
  });
  // 衝撃と湯気
  if (t < 4) {
    const r = t * 2;
    seg(14 - r * 0.5, 39 - r * 0.6, 10 - r * 0.6, 36 - r * 0.8, 0.7, 0.7, "o");
    spark(13 - r, 42 - r, t < 2 ? 2 : 1, "o", "p");
    spark(49 + r, 39 - r * 0.6, 1, "o", "p");
  }
  for (let k = 0; k < 3; k++) {
    const p = ((f + 48 - 2 + k * 3) % 24) / 24;
    if (p < 0.75) puff(14 - k * 2 - p * 3 + (k === 2 ? 45 : 0), 36 - p * 18 + k * 3, 1.2 + Math.sin(p * 4) * 1.6, "W", "Q");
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
return mochi_pounding_set_16bit;
},
function(){
const pasta_machine_16bit = (() => {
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
  const grow = (f % 24) / 24;
  // 上の生地
  part(() => {
    poly([[20, 8], [30, 6], [44, 9], [43, 31], [21, 31]], (x, y) => x < 25 ? "p" : x > 39 ? "n" : "o");
  });
  for (let k = 0; k < 4; k++) {
    const y = 9 + ((f + k * 12) % 48) * 0.42;
    seg(26 + (k % 2) * 7, y, 30 + (k % 2) * 7, y + 1, 0.6, 0.6, "n");
  }
  // 脚と台
  part(() => {
    box(12, 46, 8, 13, "Q");
    box(13, 46, 2, 13, "W");
    box(44, 46, 8, 13, "V");
    box(45, 46, 2, 13, "R");
  });
  part(() => {
    box(8, 58, 16, 4, "Q");
    box(8, 58, 16, 1, "W");
    box(40, 58, 16, 4, "Q");
    box(40, 58, 16, 1, "W");
  });
  // ローラー
  const roller = (y) => part(() => {
    shape(18, y - 5, 46, y + 4, (x, py) => {
      const v = py - y;
      return v < -3 ? "R" : v < -1 ? "W" : v < 2 ? "Q" : "V";
    });
    for (let x = 20; x < 46; x += 6) {
      const o = Math.round(f / 2) % 6;
      box(x + o - 1, y - 1, 1, 3, "R");
    }
  });
  roller(30);
  roller(41);
  box(19, 35, 27, 2, "o");
  box(19, 35, 27, 1, "p");
  // 側板
  for (const x of [10, 45]) {
    part(() => {
      poly([[x + 2, 22], [x + 7, 22], [x + 9, 26], [x + 9, 48], [x, 48], [x, 26]], (px) => px < x + 3 ? "W" : px > x + 6 ? "V" : "R");
    });
    ell(x + 4.5, 30, 2, 2, "VQW");
    ell(x + 4.5, 41, 2, 2, "VQW");
  }
  // 細麺
  for (let i = 0; i < 7; i++) {
    const x = 19 + i * 4;
    const len = 12 + Math.round(5 * Math.sin(grow * Math.PI * 2 + i * 0.9)) - (i % 2) * 2;
    const pts = [];
    for (let j = 0; j <= 6; j++) {
      const y = 45 + len * j / 6;
      pts.push([x + Math.sin(j * 1.3 - ph * 2 + i) * 1.1 * Math.min(1, j / 2), y]);
    }
    part(() => tube(pts, 1.4, 1.2, "nop"), "m");
  }
  box(17, 45, 29, 1, "V");
  // 回るハンドル
  const a = ph * 2;
  const cx = 53, cy = 33;
  const kx = cx + Math.cos(a) * 8, ky = cy + Math.sin(a) * 8;
  part(() => ell(cx, cy, 3.5, 3.5, "VQRW"));
  part(() => tube([[cx, cy], [kx, ky]], 1.8, 1.8, "VRW"));
  part(() => ell(kx, ky, 3.8, 3.8, "KTUS"));
  dot(kx - 1, ky - 2, "R");
  ell(cx, cy, 1.5, 1.5, "n");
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
return pasta_machine_16bit;
},
function(){
const bee_smoker_16bit = (() => {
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
  const sq = Math.pow(Math.max(0, Math.sin(ph * 3)), 1);
  // ふいご
  const bx = 58 - Math.round(sq * 6);
  part(() => {
    poly([[41, 34], [bx, 28], [bx, 55], [41, 57]], (x, y) => {
      const k = Math.floor((x - 41) / Math.max(1.6, (bx - 41) / 5));
      return k % 2 ? "i" : y < 40 ? "k" : "j";
    });
  });
  part(() => {
    poly([[bx, 26], [bx + 4, 26], [bx + 4, 58], [bx, 58]], (x) => x < bx + 2 ? "l" : "j");
  });
  dot(bx + 2, 30, "K");
  dot(bx + 2, 53, "K");
  part(() => box(39, 33, 4, 26, "h"));
  // 本体の筒
  part(() => {
    cyl(17, 29, 24, 30, "VVQRWW");
    ell(29, 58, 12, 3.5, "VQR");
  });
  box(17, 33, 24, 2, "V");
  box(17, 52, 24, 2, "V");
  for (let x = 20; x < 39; x += 4) {
    dot(x, 33, "W");
    dot(x, 52, "W");
  }
  // 熱よけの針金
  for (const x of [20, 27, 34]) seg(x, 37, x, 50, 0.6, 0.6, "S");
  seg(18, 40, 39, 40, 0.5, 0.5, "Q");
  seg(18, 47, 39, 47, 0.5, 0.5, "Q");
  part(() => box(15, 58, 28, 4, "U"));
  box(15, 58, 28, 1, "S");
  // ふた（尖った注ぎ口）
  part(() => {
    poly([[16, 30], [17, 24], [13, 17], [15, 15], [27, 19], [38, 23], [42, 30]], (x, y) => x < 22 ? "W" : x < 31 ? "R" : "Q");
  });
  part(() => box(16, 28, 27, 3, "R"));
  part(() => tube([[14, 16], [11, 13]], 2.6, 2, "VQW"));
  dot(11, 13, "K");
  ell(30, 25, 1.6, 1.6, "nop");
  // 煙の玉
  for (let k = 0; k < 3; k++) {
    const p = ((f + 48 - 4 - k * 16) % 48) / 48;
    const x = 11 + Math.sin(p * Math.PI * 0.9) * 8 + p * p * 24;
    const y = 10 - Math.sin(p * Math.PI) * 2.5 + p * 2;
    const r = 1.5 + Math.sin(Math.min(1, p * 1.2) * Math.PI * 0.75) * 3.4;
    puff(x, y, r, "W", "Q");
    puff(x + r * 0.4, y + r * 0.3, r * 0.4, "R", "R");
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
return bee_smoker_16bit;
},
function(){
const saiun_cloud_16bit = (() => {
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
  const hues = ["Z", "p", "J", "O", "E", "x"];
  const memo = scene.memo || (scene.memo = {});
  const cloud = (blobs, baseY, dx, dy) => {
    const inside = (x, y) => y <= baseY && blobs.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r);
    let map = memo[baseY];
    if (!map) {
      map = memo[baseY] = new Array(68 * 68).fill(0);
      for (let y = 0; y < 68; y++) {
        for (let x = 0; x < 68; x++) {
          if (!inside(x, y)) continue;
          let depth = 8;
          for (let d = 1; d <= 7 && depth === 8; d++) {
            for (let k = 0; k < 12; k++) {
              if (!inside(Math.round(x + d * Math.cos(k * Math.PI / 6)), Math.round(y + d * Math.sin(k * Math.PI / 6)))) { depth = d; break; }
            }
          }
          map[y * 68 + x] = depth;
        }
      }
    }
    shape(0, 0, 67, 67, (x, y) => {
      const lx = x - dx, ly = y - dy;
      const depth = lx >= 0 && ly >= 0 && lx < 68 && ly < 68 ? map[ly * 68 + lx] : 0;
      if (!depth) return null;
      const flow = (x + y * 0.8 - dx) / 7 - f / 8;
      if (depth <= 6) {
        const i = ((Math.floor(flow + depth * 0.5) % 6) + 6) % 6;
        if (depth <= 4) return hues[i];
        return (x + y) % 2 ? hues[i] : "W";
      }
      return ly > baseY - 9 ? "R" : "W";
    });
  };
  const d = Math.round(Math.sin(ph));
  const b = Math.round(Math.sin(ph * 2));
  part(() => cloud([[20, 30, 12], [34, 23, 15], [49, 31, 11], [12, 37, 6.5], [56, 38, 5.5], [35, 36, 14]], 43, d, b), "V");
  // 雲の丸み
  for (const [cx, cy, r] of [[27, 30, 8], [44, 32, 7], [16, 39, 4]]) {
    for (let k = 0; k <= 10; k++) {
      const a = Math.PI * (1.05 + k * 0.07);
      box(Math.round(cx + d + r * Math.cos(a)), Math.round(cy + b + r * Math.sin(a)), 1, 1, "R");
      box(Math.round(cx + d + r * Math.cos(a)), Math.round(cy + b + r * Math.sin(a)) + 1, 1, 1, "Q");
    }
  }
  part(() => cloud([[18, 55, 6], [26, 52, 7], [33, 56, 5], [11, 57, 4]], 58, -d, -b), "V");
  part(() => cloud([[48, 55, 5], [55, 53, 5.5], [60, 56, 3]], 57, -Math.round(d / 2), 0), "V");
  [[8, 14, 0], [57, 13, 8], [44, 49, 16], [60, 24, 4], [6, 48, 12]].forEach(([x, y, o]) => {
    const t = (f + o) % 24;
    if (t < 12) spark(x, y, t < 3 || t > 8 ? 1 : 2, "p", "W");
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
return saiun_cloud_16bit;
},
function(){
const frost_columns_16bit = (() => {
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
  // 黒い土
  part(() => ell(34, 55, 29, 8, "Khii"));
  for (let i = 0; i < 26; i++) box(10 + (i * 17) % 49, 53 + (i * 7) % 8, 2, 1, i % 3 ? "i" : "j");
  const cols = [
    [12, 39, 0, -1], [18, 27, 1, -2], [24, 19, 2, 0], [30, 24, 3, -1], [36, 14, 4, 1], [42, 22, 5, 2], [48, 18, 6, 1], [54, 34, 7, 2],
    [15, 45, 8, 0], [27, 38, 9, 1], [39, 35, 10, -1], [50, 42, 11, 1]
  ];
  cols.forEach(([x, top, k, lean], i) => {
    const grow = Math.round(1.5 * Math.sin(ph - k * 0.5) + 1.5);
    const t = top - grow;
    const shine = Math.floor(f / 4) === k;
    const bottom = i < 8 ? 52 : 57;
    part(() => {
      poly([[x - 2.5, bottom], [x - 2.5 + lean, t], [x + 2.5 + lean, t], [x + 2.5, bottom]], (px, py) => {
        const u = px - x - lean * (bottom - py) / (bottom - t);
        if (shine) return u < 0 ? "W" : "E";
        if (u < -1.2) return "E";
        if (u < -0.2) return "W";
        if (u < 1.3) return (py + k * 3) % 11 < 2 ? "E" : "D";
        return "C";
      });
    }, "B");
    // 上に載る土粒
    part(() => {
      ell(x + lean, t - 1, 3.6, 2.4, "hij");
      ell(x + lean + 2, t - 2, 1.8, 1.5, "ijk");
    });
    dot(x + lean - 1, t - 2, "k");
    if (shine) spark(x + lean - 1, t + 6, 2, "E", "W");
  });
  // 手前の土くれ
  for (const [x, y, r] of [[9, 58, 3.5], [21, 60, 4], [33, 61, 3], [45, 60, 4.5], [58, 57, 3.5]]) {
    part(() => ell(x, y, r, r * 0.7, "hij"));
  }
  spark(7, 22, Math.floor(f / 6) % 3 === 0 ? 2 : 1, "E", "W");
  spark(60, 14, Math.floor(f / 6) % 3 === 1 ? 2 : 1, "E", "W");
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
return frost_columns_16bit;
},
function(){
const endoscope_16bit = (() => {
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
  const bend = Math.sin(ph);
  const tip = [18 + bend * 3, 17 - Math.abs(bend) * 2 + bend * 2];
  const dirA = -2.3 + bend * 0.55;
  const dx = Math.cos(dirA), dy = Math.sin(dirA);
  // 黒い軟性管
  const c1 = bez([44, 50], [38, 63], [10, 64], [11, 45], 14);
  const c2 = bez([11, 45], [12, 28], [tip[0] - dx * 14, tip[1] - dy * 14], [tip[0], tip[1]], 14);
  part(() => tube(c1.concat(c2.slice(1)), 3, 3, "KTS"));
  for (let i = 2; i < 13; i += 2) box(Math.round(c2[i][0]), Math.round(c2[i][1]), 1, 1, "U");
  // 手元の操作部
  part(() => {
    poly([[41, 28], [49, 24], [56, 29], [55, 48], [50, 56], [42, 55], [40, 45]], (x) => x < 43 ? "S" : x < 50 ? "U" : "T");
    tube([[48, 25], [50, 14], [56, 10]], 3, 2.4, "KTS");
  });
  box(43, 31, 2, 20, "S");
  part(() => box(44, 46, 9, 4, "C"));
  box(44, 46, 9, 1, "D");
  // 丸いノブ
  const knob = (x, y, r, a) => {
    part(() => ell(x, y, r, r, "VQRW"));
    for (let k = 0; k < 8; k++) {
      const q = a + k * Math.PI / 4;
      box(Math.round(x + Math.cos(q) * (r - 1)), Math.round(y + Math.sin(q) * (r - 1)), 1, 1, "V");
    }
    part(() => ell(x, y, r * 0.45, r * 0.45, "TUS"));
    seg(x, y, x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, 0.6, 0.6, "c");
  };
  knob(54, 36, 8, bend * 2.2);
  knob(56, 49, 5, -bend * 3);
  part(() => ell(47, 29, 2.4, 2.4, "bde"));
  // 光
  const tx = tip[0] + dx * 5, ty = tip[1] + dy * 5;
  for (let k = -2; k <= 2; k++) {
    const q = dirA + k * 0.36;
    for (let d = 5; d < 11 - Math.abs(k); d++) {
      if ((d + f) % 4 < 2) dot(tip[0] + Math.cos(q) * d, tip[1] + Math.sin(q) * d, d < 9 ? "p" : "o");
    }
  }
  // 先端のレンズ
  part(() => tube([[tip[0] - dx * 4, tip[1] - dy * 4], [tip[0] + dx * 2, tip[1] + dy * 2]], 4.2, 4.2, "VRW"));
  part(() => ell(tx - dx * 2.2, ty - dy * 2.2, 2.8, 2.8, "BCDE"));
  dot(tx - dx * 2.2 - 1, ty - dy * 2.2 - 1, "W");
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
return endoscope_16bit;
},
function(){
const ventilator_machine_16bit = (() => {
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
  const br = (1 - Math.cos(ph * 2)) / 2;
  // 台車の支柱と脚
  part(() => {
    box(38, 40, 8, 17, "Q");
    box(39, 40, 2, 17, "W");
  });
  part(() => {
    poly([[26, 55], [58, 55], [61, 59], [23, 59]], "R");
    box(23, 58, 39, 2, "Q");
  });
  for (const x of [26, 42, 58]) {
    part(() => ell(x, 62, 2.6, 2.6, "KTUS"));
    dot(x, 62, "R");
  }
  // 本体と画面
  part(() => {
    box(27, 7, 34, 30, "R");
    box(28, 6, 32, 1, "R");
    box(28, 7, 31, 2, "W");
    box(57, 9, 4, 28, "Q");
  });
  part(() => box(30, 11, 28, 17, "K"));
  box(31, 12, 26, 15, "A");
  for (let x = 34; x < 56; x += 6) box(x, 12, 1, 15, "T");
  let prev = null;
  for (let i = 0; i < 26; i++) {
    const t = ((i + f) % 24) / 24;
    const y = t < 0.1 ? 20 - t * 60 : t < 0.35 ? 14 + (t - 0.1) * 6 : t < 0.5 ? 16 + (t - 0.35) * 50 : 21;
    const yy = Math.round(y);
    if (prev !== null) box(31 + i, Math.min(prev, yy), 1, Math.abs(yy - prev) + 1, "I");
    prev = yy;
  }
  box(32, 24, 6, 1, "D");
  box(41, 24, 4, 1, "o");
  part(() => ell(33, 32.5, 2.4, 2.4, f % 16 < 8 ? "HIJ" : "FGH"));
  part(() => ell(41, 32.5, 2.4, 2.4, "nop"));
  part(() => ell(52, 32.5, 3.6, 3.6, "VQW"));
  seg(52, 32, 52 + Math.cos(ph) * 2.5, 32 - Math.abs(Math.sin(ph)) * 2.5, 0.5, 0.5, "K");
  // 蛇腹（呼吸で伸び縮み）
  const top = 48 - Math.round(br * 7);
  part(() => {
    for (let y = top; y < 54; y += 1) {
      const n = 5, h = 54 - top;
      const k = Math.floor((y - top) * n * 2 / h) % 2;
      box(k ? 49 : 48, y, k ? 10 : 12, 1, k ? "B" : "C");
    }
    box(47, top - 3, 14, 3, "R");
    box(47, top - 3, 14, 1, "W");
    box(47, 53, 14, 3, "Q");
  });
  box(50, top, 2, 53 - top, "D");
  // 青い蛇腹管
  const hose = bez([28, 33], [10, 30], [2, 52], [16, 55], 22).concat(bez([16, 55], [30, 58], [30, 46], [38, 46], 10).slice(1));
  part(() => tube(hose, 3.4, 3.4, "BCD"));
  for (let i = 2; i < hose.length - 1; i += 2) ell(hose[i][0], hose[i][1], 1.3, 1.3, "B");
  // 透明な送気筒とマスク
  const clear = bez([28, 16], [20, 8], [8, 14], [12, 28], 16);
  part(() => tube(clear, 2.2, 2.2, "DEW"), "C");
  const m = clear[Math.floor((f % 24) / 24 * 16)];
  dot(m[0], m[1], "C");
  part(() => {
    poly([[9, 27], [15, 27], [19, 35], [17, 39], [7, 39], [5, 35]], (x) => x < 11 ? "W" : "E");
    box(8, 37, 9, 3, "N");
  }, "B");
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
return ventilator_machine_16bit;
}
]);
