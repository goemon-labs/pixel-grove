window.pixelBatch("3231-16bit",[
function(){
const angelwings_16bit = (() => {
  // 純白の天使の翼
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#6b7fae", "b": "#93a6cc", "c": "#b8c8e6", "d": "#d6e2f6", "e": "#eef4ff", "f": "#ffffff", "g": "#ffe9a8" };

function scene(f) {
  const ph = f * Math.PI * 2 / N;
  const phi = 0.0 + 0.2 * Math.sin(ph - 0.6);
  const fl = (u) => ((u % N) + N) % N;
  function wing(sgn) {
    const sx = 34 + sgn * 2.5, sy = 57, cp = Math.cos(phi), sp = Math.sin(phi);
    const T = (x, y) => [sx + sgn * (x * cp + y * sp), sy + (-x * sp + y * cp)];
    const feather = (bx, by, ang, len, r, tier) => {
      const p = T(bx, by);
      const q = T(bx + len * 0.88 * Math.cos(ang), by + len * 0.88 * Math.sin(ang));
      const cols = tier === 0 ? "edc" : tier === 1 ? "fed" : "fed";
      oseg(p[0], p[1], q[0], q[1], r, 1.0, (lx, ly, X, Y, u, rn) => rn < 0.3 + u * 0.3 ? cols[0] : rn < 0.75 ? cols[1] : cols[2], "a");
    };
    // 外側の長い羽（風切羽）
    const L1 = [22, 27, 31, 32, 31, 28, 24];
    for (let k = 0; k < 7; k++) feather(3, -4, -1.62 + k * 0.145, L1[k], 3.6, 0);
    // 中段の羽
    const L2 = [15, 19, 22, 22, 20, 17];
    for (let k = 0; k < 6; k++) feather(3, -2, -1.5 + k * 0.17, L2[k], 3.4, 1);
    // 付け根の小さな羽（雨覆）
    for (let k = 0; k < 5; k++) feather(3, 0, -1.35 + k * 0.2, 11 - Math.abs(k - 2), 3.2, 2);
  }
  wing(-1);
  wing(1);
  // 舞い落ちる羽
  for (const fe of [{ s: 8, x: 13, y: 30, d: -1 }, { s: 32, x: 55, y: 28, d: 1 }]) {
    const age = fl(f - fe.s);
    if (age > 22) continue;
    const x = fe.x + fe.d * -3 * Math.sin(age * 0.3), y = fe.y + age * 1.3;
    seg(x - 2, y - 1.5, x + 2, y + 1.5, 1.4, 1.0, (lx, ly, X, Y, u, rn) => rn < 0.5 ? "f" : "d");
  }
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return angelwings_16bit;
},
function(){
const batwings_16bit = (() => {
  // 漆黒の悪魔の翼
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#1a0c26", "b": "#33184a", "c": "#4d2468", "d": "#6a3a8a", "e": "#8f58b0", "f": "#d8c4e4", "g": "#f4e8ff" };

  // 骨と翼膜でできた翼（局所座標は肩が原点・外向きが+x・上が-y）
  function bwing(sgn, sx, sy, phi, o) {
    xf(-sgn * phi, sx, sy, 0, 0);
    const P = (p) => [sx + sgn * p[0] * o.sc, sy + p[1] * o.sc];
    const W = P(o.W), E = P(o.E), tips = o.tips.map(P), root = P(o.root);
    const pts = [P([0, -1]), E, W];
    for (let i = 0; i < tips.length; i++) {
      pts.push(tips[i]);
      const nx = i + 1 < tips.length ? tips[i + 1] : root;
      const mx = (tips[i][0] + nx[0]) / 2, my = (tips[i][1] + nx[1]) / 2;
      pts.push([mx + (W[0] - mx) * o.jag, my + (W[1] - my) * o.jag]);
    }
    pts.push(root);
    const L = Math.hypot(tips[0][0] - W[0], tips[0][1] - W[1]) + 12, n = o.mem.length;
    poly(pts, (lx, ly) => {
      const d = Math.hypot(lx - W[0], ly - W[1]) / (L * 1.25);
      let k = Math.floor((1 - d) * n * 0.9 + (o.wave ? o.wave * Math.sin(d * 7 - o.ph + lx * 0.07) : 0));
      return o.mem[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    // 膜のしわ（指の間）
    for (let i = 0; i < tips.length; i++) {
      const nx = i + 1 < tips.length ? tips[i + 1] : root;
      const mx = (tips[i][0] + nx[0]) / 2 + (W[0] - (tips[i][0] + nx[0]) / 2) * (o.jag + 0.12), my = (tips[i][1] + nx[1]) / 2 + (W[1] - (tips[i][1] + nx[1]) / 2) * (o.jag + 0.12);
      seg(W[0], W[1], mx, my, 0.5, 0.5, o.mem[0], o.mem);
    }
    const bone = (lx, ly, X, Y, u, rn, sg) => sg > 0.2 ? o.bone[2] : rn < 0.7 ? o.bone[1] : o.bone[0];
    ol(o.ol, () => {
      seg(sx, sy, E[0], E[1], o.r * 1.1, o.r, bone);
      seg(E[0], E[1], W[0], W[1], o.r, o.r * 0.85, bone);
      for (const t of tips) seg(W[0], W[1], t[0], t[1], o.r * 0.7, 0.9, bone);
    });
    ell(W[0], W[1], o.r + 1, o.r + 1, o.bone);
    // 爪
    const claw = (a, b, len) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      poly([[b[0] - uy * 1.6, b[1] + ux * 1.6], [b[0] + ux * len, b[1] + uy * len], [b[0] + uy * 1.6, b[1] - ux * 1.6]], o.claw);
    };
    for (const t of tips) claw(W, t, 4);
    claw(E, W, 0);
    const up = [W[0] + sgn * 3 * o.sc, W[1] - 8 * o.sc];
    seg(W[0], W[1], up[0], up[1], 1.8, 0.6, o.claw);
    xf(0, 0, 0, 0, 0);
  }
function scene(f) {
  const t = f / N;
  const phi = kf(t, [[0, 0], [0.22, 0.5], [0.4, -0.3], [0.62, 0], [1, 0]]);
  const jag = 0.26 + 0.4 * Math.max(0, -phi) + 0.12 * Math.max(0, phi);
  const o = {
    sc: 0.67, W: [12, -17], E: [5, -12], root: [3, 15],
    tips: [[18, -34], [28, -25], [29, -8], [22, 8]],
    jag, mem: "abcd", bone: "abe", ol: "a", claw: "g", r: 2.1, wave: 0, ph: 0
  };
  bwing(-1, 32.5, 47, phi, o);
  bwing(1, 35.5, 47, phi, o);
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return batwings_16bit;
},
function(){
const fairywings_16bit = (() => {
  // 虹色の妖精の羽
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#86e0f8", "b": "#a2d8ff", "c": "#bccaff", "d": "#d8c2f6", "e": "#f4bce0", "f": "#ffb0cc", "g": "#ffffff", "h": "#e6b030", "i": "#fff0a8" };

function scene(f) {
  const t = f / N, ph = t * Math.PI * 2;
  const phi = 0.4 * (0.5 - 0.5 * Math.cos(2 * ph));
  const cr = (p, n) => {
    const r = [], m = p.length;
    for (let i = 0; i < m; i++) {
      const p0 = p[(i + m - 1) % m], p1 = p[i], p2 = p[(i + 1) % m], p3 = p[(i + 2) % m];
      for (let k = 0; k < n; k++) {
        const u = k / n, u2 = u * u, u3 = u2 * u;
        r.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3)]);
      }
    }
    return r;
  };
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const UP = [[0, 0], [5, -9], [12, -22], [21, -33], [30, -35], [34, -27], [31, -16], [21, -6], [8, 1]];
  const LO = [[0, 0], [11, 1], [22, 5], [29, 14], [25, 24], [15, 24], [6, 14]];
  const sc = 0.72, sx0 = 34, sy = 40;
  function wing(sgn, pts, veins) {
    const sx = sx0 + sgn * 2;
    xf(-sgn * phi, sx, sy, 0, 0);
    const P = (p) => [sx + sgn * p[0] * sc, sy + p[1] * sc];
    poly(cr(pts, 5).map(P), (lx, ly, X, Y) => {
      const v = ((ly - sy) / sc + 35) / 60 * 5 + (sgn * (lx - sx) / sc) * 0.03;
      let k = Math.floor(v + (bay[(Y & 3) * 4 + (X & 3)] / 16 - 0.5) * 1.1);
      return "abcdef"[k < 0 ? 0 : k > 5 ? 5 : k];
    });
    bevel("abcdef", "g", null);
    for (const v of veins) { const a = P(v[0]), b = P(v[1]); seg(a[0], a[1], b[0], b[1], 0.5, 0.5, "h", "abcdef"); }
    xf(0, 0, 0, 0, 0);
  }
  const upV = [[[1, -1], [27, -31]], [[1, -1], [31, -21]], [[1, -1], [17, -9]], [[1, -1], [20, -27]], [[10, -9], [24, -18]]];
  const loV = [[[1, 1], [24, 18]], [[1, 1], [26, 8]], [[1, 1], [12, 20]]];
  wing(-1, LO, loV);
  wing(1, LO, loV);
  wing(-1, UP, upV);
  wing(1, UP, upV);
  // 光の粉
  const sp = [[10, 14, 0], [57, 16, 4], [14, 56, 8], [55, 52, 2], [34, 6, 6], [9, 36, 10], [59, 34, 5]];
  for (const q of sp) {
    const u = ((f + q[2] * 4) % 24);
    if (u < 3) sparkle(q[0], q[1], 2, "g", "g");
    else if (u < 7) { glint(q[0], q[1], "g"); glint(q[0] + 1, q[1], "i"); }
  }
  // 付け根の小さな光
  oell(34, 40, 2.6, 3.2, "hhii");
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fairywings_16bit;
},
function(){
const dragonwings_16bit = (() => {
  // 深紅の竜の翼
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#3a0814", "b": "#66101e", "c": "#92182a", "d": "#be2634", "e": "#e04a48", "f": "#fff6e2", "g": "#ffffff", "h": "#4a2a2a", "i": "#7a4a44", "j": "#b88a76" };

  // 骨と翼膜でできた翼（局所座標は肩が原点・外向きが+x・上が-y）
  function bwing(sgn, sx, sy, phi, o) {
    xf(-sgn * phi, sx, sy, 0, 0);
    const P = (p) => [sx + sgn * p[0] * o.sc, sy + p[1] * o.sc];
    const W = P(o.W), E = P(o.E), tips = o.tips.map(P), root = P(o.root);
    const pts = [P([0, -1]), E, W];
    for (let i = 0; i < tips.length; i++) {
      pts.push(tips[i]);
      const nx = i + 1 < tips.length ? tips[i + 1] : root;
      const mx = (tips[i][0] + nx[0]) / 2, my = (tips[i][1] + nx[1]) / 2;
      pts.push([mx + (W[0] - mx) * o.jag, my + (W[1] - my) * o.jag]);
    }
    pts.push(root);
    const L = Math.hypot(tips[0][0] - W[0], tips[0][1] - W[1]) + 12, n = o.mem.length;
    poly(pts, (lx, ly) => {
      const d = Math.hypot(lx - W[0], ly - W[1]) / (L * 1.25);
      let k = Math.floor((1 - d) * n * 0.9 + (o.wave ? o.wave * Math.sin(d * 7 - o.ph + lx * 0.07) : 0));
      return o.mem[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    // 膜のしわ（指の間）
    for (let i = 0; i < tips.length; i++) {
      const nx = i + 1 < tips.length ? tips[i + 1] : root;
      const mx = (tips[i][0] + nx[0]) / 2 + (W[0] - (tips[i][0] + nx[0]) / 2) * (o.jag + 0.12), my = (tips[i][1] + nx[1]) / 2 + (W[1] - (tips[i][1] + nx[1]) / 2) * (o.jag + 0.12);
      seg(W[0], W[1], mx, my, 0.5, 0.5, o.mem[0], o.mem);
    }
    const bone = (lx, ly, X, Y, u, rn, sg) => sg > 0.2 ? o.bone[2] : rn < 0.7 ? o.bone[1] : o.bone[0];
    ol(o.ol, () => {
      seg(sx, sy, E[0], E[1], o.r * 1.1, o.r, bone);
      seg(E[0], E[1], W[0], W[1], o.r, o.r * 0.85, bone);
      for (const t of tips) seg(W[0], W[1], t[0], t[1], o.r * 0.7, 0.9, bone);
    });
    ell(W[0], W[1], o.r + 1, o.r + 1, o.bone);
    // 爪
    const claw = (a, b, len) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      poly([[b[0] - uy * 1.6, b[1] + ux * 1.6], [b[0] + ux * len, b[1] + uy * len], [b[0] + uy * 1.6, b[1] - ux * 1.6]], o.claw);
    };
    for (const t of tips) claw(W, t, 4);
    claw(E, W, 0);
    const up = [W[0] + sgn * 3 * o.sc, W[1] - 8 * o.sc];
    seg(W[0], W[1], up[0], up[1], 1.8, 0.6, o.claw);
    xf(0, 0, 0, 0, 0);
  }
function scene(f) {
  const t = f / N, ph = t * Math.PI * 2;
  const phi = 0.32 * Math.sin(ph - 0.4) + 0.02;
  const jag = 0.14 + 0.1 * Math.max(0, -phi);
  const o = {
    sc: 0.67, W: [13, -19], E: [4, -13], root: [3, 16],
    tips: [[19, -35], [29, -26], [31, -10], [25, 6]],
    jag, mem: "abcde", bone: "hij", ol: "a", claw: "f", r: 2.6, wave: 1.4, ph
  };
  bwing(-1, 32.5, 47, phi, o);
  bwing(1, 35.5, 47, phi, o);
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return dragonwings_16bit;
},
function(){
const catears_16bit = (() => {
  // ぴくぴく動く猫耳
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#fff0e0", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#3e2214", "b": "#62381f", "c": "#8a5530", "d": "#b07a48", "e": "#d4a068", "m": "#b04864", "n": "#d46a86", "o": "#f090a8", "p": "#ffb8c8" };

function scene(f) {
  const t = f / N;
  const foldR = kf(t, [[0, 0], [0.08, 0], [0.14, 1], [0.24, 1], [0.3, 0], [1, 0]]);
  const tilt = kf(t, [[0, 0], [0.45, 0], [0.6, 1], [0.75, 1], [0.9, 0], [1, 0]]);
  function ear(cx, side, fold) {
    const base = 54;
    const B1 = [cx - 14, base], B2 = [cx + 14, base];
    const T = [cx + side * 3 + side * fold * 9, 12 + fold * 10 + tilt * 3];
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const m1 = mid(B1, T), m2 = mid(B2, T);
    const e1 = bez(B1, [m1[0] - 5, m1[1] + 3], T, 12);
    const e2 = bez(T, [m2[0] + 1, m2[1] + 3], B2, 12);
    const e3 = bez(B2, [cx, base + 8], B1, 6);
    // ふさふさの縁
    e1.forEach((p, i) => { if (i % 2 && i > 1 && i < 11) p[0] -= 1.6; });
    e2.forEach((p, i) => { if (i % 2 && i > 1 && i < 11) p[0] += 1.4; });
    const out = e1.concat(e2, e3);
    poly(out, (lx, ly) => {
      const v = 1 - (lx - (cx - 14)) / 28 * 0.8 + (54 - ly) / 50 * 0.35;
      const k = Math.floor(v * 5);
      return "abcde"[k < 0 ? 0 : k > 4 ? 4 : k];
    });
    bevel("abcde", "e", "a");
    // 内側のピンクと白い毛
    const inner = out.map((p) => [cx + (p[0] - cx) * 0.56 + side * 0.4 + side * fold * 1.5, 53 + (p[1] - 53) * 0.64 + fold * 2]);
    poly(inner, (lx, ly) => {
      const v = (54 - ly) / 38 * 1.2 - Math.abs(lx - cx) / 14 * 0.5 + 0.35;
      const k = Math.floor(v * 4);
      return "mnop"[k < 0 ? 0 : k > 3 ? 3 : k];
    }, "abcde");
    for (const dx of [-5, 0, 5]) seg(cx + dx, 53, cx + dx * 0.6 + side * fold * 3, 44 + Math.abs(dx) * 0.8 + fold * 3, 1.9, 0.5, "q");
    glint(Math.round(cx - 9), 38, "e");
  }
  ear(20, -1, 0);
  ear(48, 1, foldR);
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return catears_16bit;
},
function(){
const bunnyears_16bit = (() => {
  // 揺れるうさぎ耳
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#8e98b8", "b": "#b4bcd6", "c": "#d4daea", "d": "#eceff8", "e": "#ffffff", "m": "#c85878", "n": "#e8809c", "o": "#ffa8bc", "p": "#ffd0da" };

function scene(f) {
  const t = f / N, ph = t * Math.PI * 2;
  const foldL = kf(t, [[0, 0], [0.12, 0], [0.3, 1], [0.42, 1], [0.5, -0.18], [0.56, 0.06], [0.64, 0], [1, 0]]);
  const R0 = [5.5, 6.6, 7.2, 7.4, 7.2, 6.8, 6.2, 5.2, 3.6];
  function ear(bx, a0, fold, side) {
    const P = [[bx, 57]];
    let a = a0, x = bx, y = 57;
    for (let i = 0; i < 8; i++) {
      if (i >= 5) a += side * fold * 0.3;
      else a += side * fold * 0.03;
      x += 6 * Math.sin(a); y -= 6 * Math.cos(a);
      P.push([x, y]);
    }
    chain(P, R0, (lx, ly, X, Y, u, rn, sg) => {
      const v = 0.55 + 0.45 * sg - 0.3 * rn;
      const k = Math.floor(v * 5);
      return "abcde"[k < 0 ? 0 : k > 4 ? 4 : k];
    }, "a");
    const Q = P.slice(1, 8);
    chain(Q, R0.slice(1, 8).map((r) => r * 0.5), (lx, ly, X, Y, u, rn, sg) => {
      const v = 0.85 - 0.6 * rn;
      const k = Math.floor(v * 4);
      return "mnop"[k < 0 ? 0 : k > 3 ? 3 : k];
    }, 0);
    glint(Math.round(P[2][0] - 3), Math.round(P[2][1]), "e");
  }
  ear(27, -0.08 + 0.015 * Math.sin(ph), foldL, -1);
  ear(45, 0.08 + 0.06 * Math.sin(ph * 2 + 0.8) + 0.03 * Math.sin(ph), 0, 1);
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bunnyears_16bit;
},
function(){
const foxtail_16bit = (() => {
  // ふさふさ狐のしっぽ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#7a2a0e", "b": "#b8441a", "c": "#ec6a20", "d": "#ff9034", "e": "#ffbc66", "h": "#b6aac8", "i": "#d8d0e4", "j": "#f2eef8", "k": "#ffffff", "l": "#ffe4bc" };

function scene(f) {
  const ph = f * Math.PI * 2 / N;
  const n = 20, P = [], R = [], Tg = [];
  let x = 22, y = 58, h = -0.6;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const rr0 = (4.2 + 8.4 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.7)) * (1 - 0.2 * Math.pow(u, 4));
    P.push([x, y]); R.push(rr0); Tg.push([Math.sin(h), -Math.cos(h)]);
    h += 0.1 + 0.085 * Math.pow(u, 0.9) * Math.sin(2 * ph - i * 0.3);
    x += 2.4 * Math.sin(h); y -= 2.4 * Math.cos(h);
  }
  // 毛の房を持つ輪郭
  const Lp = [], Rp = [];
  for (let i = 0; i <= n; i++) {
    const t = Tg[i], nl = [t[1], -t[0]];
    nl[0] = -(-t[1]); nl[1] = -t[0];
    const sp = i % 2 ? 3.4 : 0.4;
    Lp.push([P[i][0] + nl[0] * (R[i] + sp) + t[0] * (sp ? 2.6 : 0), P[i][1] + nl[1] * (R[i] + sp) + t[1] * (sp ? 2.6 : 0)]);
    const sp2 = i % 2 ? 0.4 : 3.4;
    Rp.push([P[i][0] - nl[0] * (R[i] + sp2) + t[0] * (sp2 > 1 ? 2.6 : 0), P[i][1] - nl[1] * (R[i] + sp2) + t[1] * (sp2 > 1 ? 2.6 : 0)]);
  }
  const tp = [P[n][0] + Tg[n][0] * (R[n] + 3.5), P[n][1] + Tg[n][1] * (R[n] + 3.5)];
  const t0 = Tg[0];
  const base = [[P[0][0] - t0[0] * R[0] * 1.1, P[0][1] - t0[1] * R[0] * 1.1]];
  const outline = base.concat(Lp, [tp], Rp.slice().reverse());
  poly(outline, (lx, ly) => {
    let bi = 0, bd = 1e9;
    for (let i = 0; i <= n; i++) { const d = (lx - P[i][0]) * (lx - P[i][0]) + (ly - P[i][1]) * (ly - P[i][1]); if (d < bd) { bd = d; bi = i; } }
    const u = bi / n, r = Math.sqrt(bd) / (R[bi] + 2);
    const ox = (lx - P[bi][0]), oy = (ly - P[bi][1]);
    const lit = (-0.6 * ox - 0.8 * oy) / (Math.sqrt(bd) || 1);
    const v = 0.42 + 0.5 * lit * Math.min(1, r * 1.4) - 0.3 * r + 0.1;
    const k = Math.floor(v * 4);
    const zig = 0.04 * Math.sin(lx * 0.9 + ly * 1.4) + 0.03 * Math.sin(lx * 2.1 - ly * 0.7);
    if (u > 0.64 + zig) return "hijk"[k < 0 ? 0 : k > 3 ? 3 : k];
    return "bcde"[k < 0 ? 0 : k > 3 ? 3 : k];
  });
  bevel("bcde", "e", "a");
  bevel("hijk", "k", "h");
  // 毛並みの筋
  for (const sd of [-0.5, 0.45]) {
    for (let i = 3; i < 13; i += 4) {
      const t = Tg[i], nl = [-(-t[1]), -t[0]], t2 = Tg[i + 2];
      const a = [P[i][0] + nl[0] * R[i] * sd, P[i][1] + nl[1] * R[i] * sd], b = [P[i + 2][0] + (-(-t2[1])) * R[i + 2] * sd, P[i + 2][1] + (-t2[0]) * R[i + 2] * sd];
      seg(a[0], a[1], b[0], b[1], 0.5, 0.5, sd < 0 ? "d" : "b", "bcde");
    }
  }
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return foxtail_16bit;
},
function(){
const deviltail_16bit = (() => {
  // 悪魔のハートしっぽ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#7a0a22", "s": "#b8102c", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#1c1030", "b": "#34204f", "c": "#4e3070", "d": "#6c4a92", "e": "#9272bc", "y": "#e8213c", "z": "#ff4f5e", "w": "#ffa0a8" };

function scene(f) {
  const ph = f * Math.PI * 2 / N;
  const n = 26, P = [], R = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    P.push([30 + 13.5 * Math.pow(u, 0.65) * Math.sin(2 * Math.PI * 1.05 * u - ph), 59 - 42 * u]);
    R.push(3.9 - 1.7 * u + (i === 0 ? 0.3 : 0));
  }
  chain(P, R, (lx, ly, X, Y, t, rn, sg) => {
    const v = 0.5 + 0.5 * sg - 0.3 * rn;
    const k = Math.floor(v * 5);
    return "abcde"[k < 0 ? 0 : k > 4 ? 4 : k];
  });
  // 先端のハート
  const e = P[n], hx = e[0], hy = e[1] - 2;
  xf(0.28 * Math.sin(2 * ph), hx, hy + 2, 0, 0);
  ol("K", () => {
    ell(hx - 2.9, hy - 0.8, 3.6, 3.6, "y");
    ell(hx + 2.9, hy - 0.8, 3.6, 3.6, "y");
    poly([[hx - 6.2, hy + 0.4], [hx + 6.2, hy + 0.4], [hx, hy + 7]], "y");
  });
  bevel("y", "z", "s");
  glint(Math.round(hx - 3), Math.round(hy - 2), "w");
  xf(0, 0, 0, 0, 0);
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return deviltail_16bit;
},
function(){
const demonhorns_16bit = (() => {
  // 反り返る悪魔の角
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#1c0a14", "b": "#3e1226", "c": "#6a1c34", "d": "#9a2a42", "e": "#cc4256", "f": "#f0707c", "g": "#ffc0c4" };

function scene(f) {
  const t = f / N, ph = t * Math.PI * 2;
  xf(0.045 * Math.sin(ph), 34, 56, 0, 0);
  const n = 15;
  const sheen = ((t * 1.5 + 0.05) % 1.5) - 0.25;
  function horn(side) {
    const P = [], R = [], turns = [];
    let sum = 0;
    for (let i = 0; i < n; i++) { const tt = 0.02 + 0.07 * Math.pow(i / n, 1.6); turns.push(tt); sum += tt; }
    let a = -0.8, x = 26, y = 56;
    for (let i = 0; i <= n; i++) {
      P.push([side < 0 ? x : 68 - x, y]);
      R.push(1.1 + 6.6 * Math.pow(1 - i / n, 0.9));
      if (i < n) a += turns[i] * 1.05 / sum;
      if (i < n) { x += 2.9 * Math.sin(a); y -= 2.9 * Math.cos(a); }
    }
    chain(P, R, (lx, ly, X, Y, u, rn, sg, i) => {
      let v = 0.68 + 0.4 * sg - 0.25 * rn;
      if (i % 3 === 2) v -= 0.3;
      const pos = (i + u) / n;
      if (Math.abs(pos - sheen) < 0.07 && rn < 0.7) v += 0.45;
      const k = Math.floor(v * 7);
      return "abcdefg"[k < 0 ? 0 : k > 6 ? 6 : k];
    });
  }
  horn(-1);
  horn(1);
  xf(0, 0, 0, 0, 0);
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return demonhorns_16bit;
},
function(){
const catpaw_16bit = (() => {
  // ちょいちょい猫の手
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#8c96b4", "b": "#b4bdd6", "c": "#d4daec", "d": "#eef1fa", "e": "#ffffff", "m": "#b04864", "n": "#d46a86", "o": "#f090a8", "p": "#ffb8c8", "y": "#9a6634", "z": "#c08c58", "w": "#e0b888" };

function scene(f) {
  const t = f / N, ph = t * Math.PI * 2;
  const a = 0.34 * Math.sin(2 * ph);
  // 前腕（根本に向かって少し細い）
  opoly([[36, 3], [49, 7], [44, 28], [24, 27]], (lx, ly) => {
    const v = 1 - (lx - 24) / 25 * 0.85 + (ly < 8 ? 0.1 : 0);
    const k = Math.floor(v * 5);
    return "abcde"[k < 0 ? 0 : k > 4 ? 4 : k];
  }, "a");
  ell(37, 12, 5.5, 5.5, "yzw", "abcde");
  ell(30, 20, 3, 2.4, "yzw", "abcde");
  // 手首の毛のふさ
  ol("a", () => {
    ell(26, 28, 5.2, 4.4, "cde");
    ell(34, 30, 7, 5, "cde");
    ell(42, 28, 5.2, 4.4, "cde");
  });
  // 前足（手首を支点に揺れる）
  xf(a, 34, 30, 0, 0);
  ol("a", () => {
    ell(22.5, 38.5, 5.8, 6, "abcde");
    ell(34, 35.5, 6.2, 6.4, "abcde");
    ell(45.5, 38.5, 5.8, 6, "abcde");
  });
  ol("a", () => ell(34, 46, 14.6, 13, "abcde"));
  ell(25.5, 43, 5.5, 5, "yzw", "abcde");
  ell(44, 51, 3.6, 3, "yzw", "abcde");
  ol("m", () => ell(34, 52.5, 6.2, 4.4, "mnop"));
  ol("m", () => ell(23.5, 46, 2.7, 3.1, "mnop"));
  ol("m", () => ell(29, 40.5, 2.7, 3.2, "mnop"));
  ol("m", () => ell(39, 40.5, 2.7, 3.2, "mnop"));
  ol("m", () => ell(44.5, 46, 2.7, 3.1, "mnop"));
  xf(0, 0, 0, 0, 0);
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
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
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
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
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return catpaw_16bit;
}
]);
