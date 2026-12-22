window.pixelBatch("3221-iso",[
function(){
const teardrop_iso = (() => {
  // こぼれる大粒の涙　12fps・48コマ
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(S * S), col = new Uint32Array(S * S), edc = new Uint32Array(S * S);
  const mark = new Uint8Array(S * S);
  const cache = {};
  function C(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }
  const INK = "#251728";
  // 2:1 アイソメ視点（仰角30度・方位45度）
  const q = Math.SQRT1_2, se = 0.5, ce = Math.sqrt(0.75);
  const VR = [q, -q, 0], VU = [-se * q, -se * q, ce], VW = [ce * q, ce * q, se];
  const OX = 40, OY = 46;
  const LW = (() => {
    const l = [-0.5, 0.65, 0.57], k = Math.hypot(l[0], l[1], l[2]);
    return [0, 1, 2].map(i => (l[0] * VR[i] + l[1] * VU[i] + l[2] * VW[i]) / k);
  })();
  let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0], SC = 1;
  const stk = [];
  const post = [], post2 = [];
  function reset() { M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; T = [0, 0, 0]; SC = 1; stk.length = 0; post.length = 0; post2.length = 0; zb.fill(-1e9); col.fill(0); }
  function save() { stk.push([M, T]); }
  function restore() { const s = stk.pop(); M = s[0]; T = s[1]; }
  function tf(x, y, z) {
    x *= SC; y *= SC; z *= SC;
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function mov(x, y, z) { T = tf(x, y, z); }
  function mm(a, b) {
    const r = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]);
    return r;
  }
  function rx(a) { const c = Math.cos(a), s = Math.sin(a); M = mm(M, [1, 0, 0, 0, c, -s, 0, s, c]); }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); M = mm(M, [c, 0, s, 0, 1, 0, -s, 0, c]); }
  function mirX() { M = mm(M, [-1, 0, 0, 0, 1, 0, 0, 0, 1]); }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); M = mm(M, [c, -s, 0, s, c, 0, 0, 0, 1]); }
  const DEG = Math.PI / 180;
  const FRONT = -45 * DEG;
  function scr(x, y, z) {
    const c = tf(x, y, z);
    return [OX + c[0] * VR[0] + c[1] * VR[1] + c[2] * VR[2], OY - (c[0] * VU[0] + c[1] * VU[1] + c[2] * VU[2])];
  }
  // 楕円体（回転・拡大はスタック変換）。paint(単位球上の座標x,y,z, 階調k) → 色文字列 / -1(描かない) / 未定義(既定色)
  function ell(cx, cy, cz, ax, ay, az, ramp, paint) {
    const c = tf(cx, cy, cz), m = M;
    ax *= SC; ay *= SC; az *= SC;
    const mt = v => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
    const A = mt(VR), B = mt(VU), D = mt(VW), L = mt(c);
    const i0 = 1 / ax, i1 = 1 / ay, i2 = 1 / az;
    const d0 = D[0] * i0, d1 = D[1] * i1, d2 = D[2] * i2, aa = d0 * d0 + d1 * d1 + d2 * d2;
    const csx = OX + c[0] * VR[0] + c[1] * VR[1] + c[2] * VR[2];
    const csy = OY - (c[0] * VU[0] + c[1] * VU[1] + c[2] * VU[2]);
    const rad = Math.max(ax, ay, az) + 1;
    const n = typeof ramp === "string" ? 1 : ramp.length;
    const x0 = Math.max(0, Math.floor(csx - rad)), x1 = Math.min(S - 1, Math.ceil(csx + rad));
    const y0 = Math.max(0, Math.floor(csy - rad)), y1 = Math.min(S - 1, Math.ceil(csy + rad));
    const e0 = n === 1 ? ramp : ramp[0];
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.5 - OY;
      for (let px = x0; px <= x1; px++) {
        const sx = px + 0.5 - OX;
        const o0 = (A[0] * sx - B[0] * sy - L[0]) * i0;
        const o1 = (A[1] * sx - B[1] * sy - L[1]) * i1;
        const o2 = (A[2] * sx - B[2] * sy - L[2]) * i2;
        const b = o0 * d0 + o1 * d1 + o2 * d2;
        const disc = b * b - aa * (o0 * o0 + o1 * o1 + o2 * o2 - 1);
        if (disc < 0) continue;
        const t = (-b + Math.sqrt(disc)) / aa;
        const i = py * S + px;
        if (t <= zb[i]) continue;
        const h0 = o0 + t * d0, h1 = o1 + t * d1, h2 = o2 + t * d2;
        const n0 = h0 * i0, n1 = h1 * i1, n2 = h2 * i2;
        const w0 = m[0] * n0 + m[1] * n1 + m[2] * n2, w1 = m[3] * n0 + m[4] * n1 + m[5] * n2, w2 = m[6] * n0 + m[7] * n1 + m[8] * n2;
        const v = (w0 * LW[0] + w1 * LW[1] + w2 * LW[2]) / Math.hypot(w0, w1, w2);
        let u = (v + 0.25) / 1.15;
        u = u < 0 ? 0 : u > 0.999 ? 0.999 : u;
        const k = Math.floor(u * n);
        let hex = n === 1 ? ramp : ramp[k];
        if (paint) {
          const r = paint(h0, h1, h2, k);
          if (r === -1) continue;
          if (r) hex = r;
        }
        zb[i] = t; col[i] = C(hex); edc[i] = C(e0);
      }
    }
  }
  // 太さが変わる棒（球をつないで作る）
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, paint) {
    const L = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const n = Math.max(1, Math.ceil(L / (Math.min(r0, r1) * 0.25)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, r, r, ramp, paint);
    }
  }
  // 点列をなめらかにつなぐ（[x,y,z,r] の配列）
  function chain(pts, ramp, paint) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      cap(a[0], a[1], a[2], b[0], b[1], b[2], a[3], b[3], ramp, paint);
    }
  }
  // 床の影（画面上の楕円、2:1）
  function shadow(sx, sy, rx, hex) {
    const ry = rx / 2;
    for (let y = Math.ceil(sy - ry); y <= Math.floor(sy + ry); y++) {
      const v = (y - sy) / ry, span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(sx - span); x <= Math.floor(sx + span); x++) {
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        const i = y * S + x;
        if (zb[i] < -1e8 + 1 && col[i] === 0) { col[i] = C(hex); edc[i] = C(hex); zb[i] = -1e8; }
      }
    }
  }
  // 手前に重ねる1ドット
  function dot(x, y, hex) { post.push([Math.round(x), Math.round(y), hex]); }
  function plus(x, y, r, hex, hex2) {
    dot(x, y, hex2 || hex);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? hex : (hex2 || hex);
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function line(x0, y0, x1, y1, hex) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0 || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, hex);
  }
  // 地面の輪（2:1の楕円・点線）
  function ring(sx, sy, rx, hex, gap) {
    const n = Math.ceil(rx * 7);
    for (let i = 0; i < n; i++) {
      if (gap && i % gap === gap - 1) continue;
      const a = i / n * Math.PI * 2;
      post2.push([Math.round(sx + Math.cos(a) * rx), Math.round(sy + Math.sin(a) * rx * 0.5), hex]);
    }
  }
  // 立体ハート（正面は-Y側）。s は拡大率
  function heart3(s, ramp) {
    const o = SC; SC = o * s;
    for (const k of [-1, 1]) {
      save();
      mov(k * 5.6, 0, 1.5);
      ry(k * 36 * DEG);
      ell(0, 0, 0, 8.4, 7.6, 14.5, ramp);
      restore();
    }
    SC = o;
  }
  const bump = (f, c, w, N) => {
    let d = Math.abs(f - c); d = Math.min(d, N - d) / w;
    return d < 1 ? Math.pow(Math.cos(d * Math.PI / 2), 2) : 0;
  };
  const SK = ["#8a4a3c", "#b86c54", "#e0957a", "#f7b996", "#ffd9b8"];
  const DKN = ["#5a2e26", "#7d4430", "#a2603f", "#c6825a", "#e0a478"];
  const RED = ["#6a0f25", "#a3162f", "#d52a3a", "#f2494c", "#ff8176"];
  const GOLD = ["#94560f", "#d98c1a", "#ffc933", "#fff08a"];
  const BLUE = ["#1e3f8f", "#2f6fd0", "#5aa6f0", "#a9dcff"];
  const SHD = "#9a8fb0";
  function finish() {
    for (let i = 0; i < S * S; i++) out[i] = col[i];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!col[i] || zb[i] < -1e8 + 1) continue;
        const z = zb[i];
        if ((x > 0 && col[i - 1] && zb[i - 1] - z > 6) || (x < S - 1 && col[i + 1] && zb[i + 1] - z > 6) ||
            (y > 0 && col[i - S] && zb[i - S] - z > 6) || (y < S - 1 && col[i + S] && zb[i + S] - z > 6)) out[i] = edc[i];
      }
    }
    for (const p of post) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      out[p[1] * S + p[0]] = C(p[2]);
    }
    mark.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) mark[i] = 1;
      }
    }
    const ink = C(INK);
    for (let i = 0; i < S * S; i++) if (mark[i]) out[i] = ink;
    for (const p of post2) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      if (!out[p[1] * S + p[0]]) out[p[1] * S + p[0]] = C(p[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f) {
    // 縦に伸びる → 下へ落ちる → 元の位置へ戻る → 小さく震える
    const fall = f < 6 ? 0 : f < 22 ? Math.pow((f - 6) / 16, 1.6) : f < 32 ? 1 - Math.pow((f - 22) / 10, 0.7) : 0;
    const str = f < 6 ? 0.2 * f / 6 : f < 22 ? 0.2 + 0.1 * fall : f < 32 ? 0.3 * (1 - (f - 22) / 10) : 0;
    const tre = f >= 32 ? Math.sin((f - 32) * 1.7) * 0.07 * (1 - (f - 32) / 16) : 0;
    shadow(40, 68, 14 - fall * 4, SHD);
    SC = 1.5;
    mov(0, 0, 2 - fall * 7);
    rz(FRONT);
    const TR = ["#3f7fcf", "#76b6ee", "#b6defb", "#e8f7ff"];
    const sz = 1 + str + tre, sr = 1 - 0.5 * (str + tre);
    ell(0, 0, 0, 10 * (1 + 0.5 * (str + tre) * -1), 10 * sr, 10 * sz, TR);
    chain([[0, 0, 7 * sz, 6.2 * sr], [0, 0, 13 * sz, 3.4 * sr], [0, 0, 19 * sz, 1.4 * sr], [0, 0, 22.5 * sz, 0.5]], TR);
    ell(-4.6, 9.2, 2.2 * sz, 1.5, 1.3, 4.0 * sz, "#ffffff");
    ell(-2.0, 9.6, 8.5 * sz, 0.9, 0.9, 0.9, "#ffffff");
    ell(3.8, 9.1, -4.5 * sz, 1.1, 1.0, 1.1, "#d8f1ff");
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return teardrop_iso;
},
function(){
const sweatdrop_iso = (() => {
  // 焦りの汗しずく　12fps・48コマ
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(S * S), col = new Uint32Array(S * S), edc = new Uint32Array(S * S);
  const mark = new Uint8Array(S * S);
  const cache = {};
  function C(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }
  const INK = "#251728";
  // 2:1 アイソメ視点（仰角30度・方位45度）
  const q = Math.SQRT1_2, se = 0.5, ce = Math.sqrt(0.75);
  const VR = [q, -q, 0], VU = [-se * q, -se * q, ce], VW = [ce * q, ce * q, se];
  const OX = 40, OY = 46;
  const LW = (() => {
    const l = [-0.5, 0.65, 0.57], k = Math.hypot(l[0], l[1], l[2]);
    return [0, 1, 2].map(i => (l[0] * VR[i] + l[1] * VU[i] + l[2] * VW[i]) / k);
  })();
  let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0], SC = 1;
  const stk = [];
  const post = [], post2 = [];
  function reset() { M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; T = [0, 0, 0]; SC = 1; stk.length = 0; post.length = 0; post2.length = 0; zb.fill(-1e9); col.fill(0); }
  function save() { stk.push([M, T]); }
  function restore() { const s = stk.pop(); M = s[0]; T = s[1]; }
  function tf(x, y, z) {
    x *= SC; y *= SC; z *= SC;
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function mov(x, y, z) { T = tf(x, y, z); }
  function mm(a, b) {
    const r = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]);
    return r;
  }
  function rx(a) { const c = Math.cos(a), s = Math.sin(a); M = mm(M, [1, 0, 0, 0, c, -s, 0, s, c]); }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); M = mm(M, [c, 0, s, 0, 1, 0, -s, 0, c]); }
  function mirX() { M = mm(M, [-1, 0, 0, 0, 1, 0, 0, 0, 1]); }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); M = mm(M, [c, -s, 0, s, c, 0, 0, 0, 1]); }
  const DEG = Math.PI / 180;
  const FRONT = -45 * DEG;
  function scr(x, y, z) {
    const c = tf(x, y, z);
    return [OX + c[0] * VR[0] + c[1] * VR[1] + c[2] * VR[2], OY - (c[0] * VU[0] + c[1] * VU[1] + c[2] * VU[2])];
  }
  // 楕円体（回転・拡大はスタック変換）。paint(単位球上の座標x,y,z, 階調k) → 色文字列 / -1(描かない) / 未定義(既定色)
  function ell(cx, cy, cz, ax, ay, az, ramp, paint) {
    const c = tf(cx, cy, cz), m = M;
    ax *= SC; ay *= SC; az *= SC;
    const mt = v => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
    const A = mt(VR), B = mt(VU), D = mt(VW), L = mt(c);
    const i0 = 1 / ax, i1 = 1 / ay, i2 = 1 / az;
    const d0 = D[0] * i0, d1 = D[1] * i1, d2 = D[2] * i2, aa = d0 * d0 + d1 * d1 + d2 * d2;
    const csx = OX + c[0] * VR[0] + c[1] * VR[1] + c[2] * VR[2];
    const csy = OY - (c[0] * VU[0] + c[1] * VU[1] + c[2] * VU[2]);
    const rad = Math.max(ax, ay, az) + 1;
    const n = typeof ramp === "string" ? 1 : ramp.length;
    const x0 = Math.max(0, Math.floor(csx - rad)), x1 = Math.min(S - 1, Math.ceil(csx + rad));
    const y0 = Math.max(0, Math.floor(csy - rad)), y1 = Math.min(S - 1, Math.ceil(csy + rad));
    const e0 = n === 1 ? ramp : ramp[0];
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.5 - OY;
      for (let px = x0; px <= x1; px++) {
        const sx = px + 0.5 - OX;
        const o0 = (A[0] * sx - B[0] * sy - L[0]) * i0;
        const o1 = (A[1] * sx - B[1] * sy - L[1]) * i1;
        const o2 = (A[2] * sx - B[2] * sy - L[2]) * i2;
        const b = o0 * d0 + o1 * d1 + o2 * d2;
        const disc = b * b - aa * (o0 * o0 + o1 * o1 + o2 * o2 - 1);
        if (disc < 0) continue;
        const t = (-b + Math.sqrt(disc)) / aa;
        const i = py * S + px;
        if (t <= zb[i]) continue;
        const h0 = o0 + t * d0, h1 = o1 + t * d1, h2 = o2 + t * d2;
        const n0 = h0 * i0, n1 = h1 * i1, n2 = h2 * i2;
        const w0 = m[0] * n0 + m[1] * n1 + m[2] * n2, w1 = m[3] * n0 + m[4] * n1 + m[5] * n2, w2 = m[6] * n0 + m[7] * n1 + m[8] * n2;
        const v = (w0 * LW[0] + w1 * LW[1] + w2 * LW[2]) / Math.hypot(w0, w1, w2);
        let u = (v + 0.25) / 1.15;
        u = u < 0 ? 0 : u > 0.999 ? 0.999 : u;
        const k = Math.floor(u * n);
        let hex = n === 1 ? ramp : ramp[k];
        if (paint) {
          const r = paint(h0, h1, h2, k);
          if (r === -1) continue;
          if (r) hex = r;
        }
        zb[i] = t; col[i] = C(hex); edc[i] = C(e0);
      }
    }
  }
  // 太さが変わる棒（球をつないで作る）
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, paint) {
    const L = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const n = Math.max(1, Math.ceil(L / (Math.min(r0, r1) * 0.25)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, r, r, ramp, paint);
    }
  }
  // 点列をなめらかにつなぐ（[x,y,z,r] の配列）
  function chain(pts, ramp, paint) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      cap(a[0], a[1], a[2], b[0], b[1], b[2], a[3], b[3], ramp, paint);
    }
  }
  // 床の影（画面上の楕円、2:1）
  function shadow(sx, sy, rx, hex) {
    const ry = rx / 2;
    for (let y = Math.ceil(sy - ry); y <= Math.floor(sy + ry); y++) {
      const v = (y - sy) / ry, span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(sx - span); x <= Math.floor(sx + span); x++) {
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        const i = y * S + x;
        if (zb[i] < -1e8 + 1 && col[i] === 0) { col[i] = C(hex); edc[i] = C(hex); zb[i] = -1e8; }
      }
    }
  }
  // 手前に重ねる1ドット
  function dot(x, y, hex) { post.push([Math.round(x), Math.round(y), hex]); }
  function plus(x, y, r, hex, hex2) {
    dot(x, y, hex2 || hex);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? hex : (hex2 || hex);
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function line(x0, y0, x1, y1, hex) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0 || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, hex);
  }
  // 地面の輪（2:1の楕円・点線）
  function ring(sx, sy, rx, hex, gap) {
    const n = Math.ceil(rx * 7);
    for (let i = 0; i < n; i++) {
      if (gap && i % gap === gap - 1) continue;
      const a = i / n * Math.PI * 2;
      post2.push([Math.round(sx + Math.cos(a) * rx), Math.round(sy + Math.sin(a) * rx * 0.5), hex]);
    }
  }
  // 立体ハート（正面は-Y側）。s は拡大率
  function heart3(s, ramp) {
    const o = SC; SC = o * s;
    for (const k of [-1, 1]) {
      save();
      mov(k * 5.6, 0, 1.5);
      ry(k * 36 * DEG);
      ell(0, 0, 0, 8.4, 7.6, 14.5, ramp);
      restore();
    }
    SC = o;
  }
  const bump = (f, c, w, N) => {
    let d = Math.abs(f - c); d = Math.min(d, N - d) / w;
    return d < 1 ? Math.pow(Math.cos(d * Math.PI / 2), 2) : 0;
  };
  const SK = ["#8a4a3c", "#b86c54", "#e0957a", "#f7b996", "#ffd9b8"];
  const DKN = ["#5a2e26", "#7d4430", "#a2603f", "#c6825a", "#e0a478"];
  const RED = ["#6a0f25", "#a3162f", "#d52a3a", "#f2494c", "#ff8176"];
  const GOLD = ["#94560f", "#d98c1a", "#ffc933", "#fff08a"];
  const BLUE = ["#1e3f8f", "#2f6fd0", "#5aa6f0", "#a9dcff"];
  const SHD = "#9a8fb0";
  function finish() {
    for (let i = 0; i < S * S; i++) out[i] = col[i];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!col[i] || zb[i] < -1e8 + 1) continue;
        const z = zb[i];
        if ((x > 0 && col[i - 1] && zb[i - 1] - z > 6) || (x < S - 1 && col[i + 1] && zb[i + 1] - z > 6) ||
            (y > 0 && col[i - S] && zb[i - S] - z > 6) || (y < S - 1 && col[i + S] && zb[i + S] - z > 6)) out[i] = edc[i];
      }
    }
    for (const p of post) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      out[p[1] * S + p[0]] = C(p[2]);
    }
    mark.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) mark[i] = 1;
      }
    }
    const ink = C(INK);
    for (let i = 0; i < S * S; i++) if (mark[i]) out[i] = ink;
    for (const p of post2) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      if (!out[p[1] * S + p[0]]) out[p[1] * S + p[0]] = C(p[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f) {
    // 上端が伸びて滑り落ち、元の丸い水滴に戻って揺れる
    const sl = f < 4 ? 0 : f < 22 ? Math.pow((f - 4) / 18, 1.7) : 0;
    const back = f >= 22 && f < 30 ? (f - 22) / 8 : 0;
    const pos = sl * (1 - back) - (f >= 22 && f < 30 ? 0.12 * Math.sin(back * Math.PI) : 0);
    const str = 0.34 * sl * (1 - back);
    const tre = f >= 30 ? Math.sin((f - 30) * 1.9) * 0.08 * (1 - (f - 30) / 18) : 0;
    shadow(40, 68, 13, SHD);
    SC = 1.45;
    mov(0, 0, 4 - pos * 13);
    rz(FRONT);
    const SW = ["#1b5fc2", "#3d93f2", "#8ccdff", "#dff4ff"];
    const sz = 1 + str + tre, sr = 1 - 0.4 * (str + tre);
    ell(0, 0, 0, 8.4 * sr, 8.4 * sr, 9.6 * sz, SW);
    chain([[0, 0, 5 * sz, 5.4 * sr], [0, 0, 12 * sz, 3.4 * sr], [0, 0, 18.5 * sz, 1.5 * sr], [0, 0, 22 * sz, 0.5]], SW);
    ell(-3.6, 7.6, 1.2 * sz, 1.0, 1.1, 5.4 * sz, "#ffffff");
    ell(-1.8, 8, 9.4 * sz, 0.8, 0.8, 1.2, "#ffffff");
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return sweatdrop_iso;
},
function(){
const ponytail_iso = (() => {
  // 揺れるポニーテール　12fps・48コマ
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(S * S), col = new Uint32Array(S * S), edc = new Uint32Array(S * S);
  const mark = new Uint8Array(S * S);
  const cache = {};
  function C(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }
  const INK = "#251728";
  // 2:1 アイソメ視点（仰角30度・方位45度）
  const q = Math.SQRT1_2, se = 0.5, ce = Math.sqrt(0.75);
  const VR = [q, -q, 0], VU = [-se * q, -se * q, ce], VW = [ce * q, ce * q, se];
  const OX = 40, OY = 46;
  const LW = (() => {
    const l = [-0.5, 0.65, 0.57], k = Math.hypot(l[0], l[1], l[2]);
    return [0, 1, 2].map(i => (l[0] * VR[i] + l[1] * VU[i] + l[2] * VW[i]) / k);
  })();
  let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0], SC = 1;
  const stk = [];
  const post = [], post2 = [];
  function reset() { M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; T = [0, 0, 0]; SC = 1; stk.length = 0; post.length = 0; post2.length = 0; zb.fill(-1e9); col.fill(0); }
  function save() { stk.push([M, T]); }
  function restore() { const s = stk.pop(); M = s[0]; T = s[1]; }
  function tf(x, y, z) {
    x *= SC; y *= SC; z *= SC;
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function mov(x, y, z) { T = tf(x, y, z); }
  function mm(a, b) {
    const r = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]);
    return r;
  }
  function rx(a) { const c = Math.cos(a), s = Math.sin(a); M = mm(M, [1, 0, 0, 0, c, -s, 0, s, c]); }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); M = mm(M, [c, 0, s, 0, 1, 0, -s, 0, c]); }
  function mirX() { M = mm(M, [-1, 0, 0, 0, 1, 0, 0, 0, 1]); }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); M = mm(M, [c, -s, 0, s, c, 0, 0, 0, 1]); }
  const DEG = Math.PI / 180;
  const FRONT = -45 * DEG;
  function scr(x, y, z) {
    const c = tf(x, y, z);
    return [OX + c[0] * VR[0] + c[1] * VR[1] + c[2] * VR[2], OY - (c[0] * VU[0] + c[1] * VU[1] + c[2] * VU[2])];
  }
  // 楕円体（回転・拡大はスタック変換）。paint(単位球上の座標x,y,z, 階調k) → 色文字列 / -1(描かない) / 未定義(既定色)
  function ell(cx, cy, cz, ax, ay, az, ramp, paint) {
    const c = tf(cx, cy, cz), m = M;
    ax *= SC; ay *= SC; az *= SC;
    const mt = v => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
    const A = mt(VR), B = mt(VU), D = mt(VW), L = mt(c);
    const i0 = 1 / ax, i1 = 1 / ay, i2 = 1 / az;
    const d0 = D[0] * i0, d1 = D[1] * i1, d2 = D[2] * i2, aa = d0 * d0 + d1 * d1 + d2 * d2;
    const csx = OX + c[0] * VR[0] + c[1] * VR[1] + c[2] * VR[2];
    const csy = OY - (c[0] * VU[0] + c[1] * VU[1] + c[2] * VU[2]);
    const rad = Math.max(ax, ay, az) + 1;
    const n = typeof ramp === "string" ? 1 : ramp.length;
    const x0 = Math.max(0, Math.floor(csx - rad)), x1 = Math.min(S - 1, Math.ceil(csx + rad));
    const y0 = Math.max(0, Math.floor(csy - rad)), y1 = Math.min(S - 1, Math.ceil(csy + rad));
    const e0 = n === 1 ? ramp : ramp[0];
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.5 - OY;
      for (let px = x0; px <= x1; px++) {
        const sx = px + 0.5 - OX;
        const o0 = (A[0] * sx - B[0] * sy - L[0]) * i0;
        const o1 = (A[1] * sx - B[1] * sy - L[1]) * i1;
        const o2 = (A[2] * sx - B[2] * sy - L[2]) * i2;
        const b = o0 * d0 + o1 * d1 + o2 * d2;
        const disc = b * b - aa * (o0 * o0 + o1 * o1 + o2 * o2 - 1);
        if (disc < 0) continue;
        const t = (-b + Math.sqrt(disc)) / aa;
        const i = py * S + px;
        if (t <= zb[i]) continue;
        const h0 = o0 + t * d0, h1 = o1 + t * d1, h2 = o2 + t * d2;
        const n0 = h0 * i0, n1 = h1 * i1, n2 = h2 * i2;
        const w0 = m[0] * n0 + m[1] * n1 + m[2] * n2, w1 = m[3] * n0 + m[4] * n1 + m[5] * n2, w2 = m[6] * n0 + m[7] * n1 + m[8] * n2;
        const v = (w0 * LW[0] + w1 * LW[1] + w2 * LW[2]) / Math.hypot(w0, w1, w2);
        let u = (v + 0.25) / 1.15;
        u = u < 0 ? 0 : u > 0.999 ? 0.999 : u;
        const k = Math.floor(u * n);
        let hex = n === 1 ? ramp : ramp[k];
        if (paint) {
          const r = paint(h0, h1, h2, k);
          if (r === -1) continue;
          if (r) hex = r;
        }
        zb[i] = t; col[i] = C(hex); edc[i] = C(e0);
      }
    }
  }
  // 太さが変わる棒（球をつないで作る）
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, paint) {
    const L = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const n = Math.max(1, Math.ceil(L / (Math.min(r0, r1) * 0.25)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, r, r, ramp, paint);
    }
  }
  // 点列をなめらかにつなぐ（[x,y,z,r] の配列）
  function chain(pts, ramp, paint) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      cap(a[0], a[1], a[2], b[0], b[1], b[2], a[3], b[3], ramp, paint);
    }
  }
  // 床の影（画面上の楕円、2:1）
  function shadow(sx, sy, rx, hex) {
    const ry = rx / 2;
    for (let y = Math.ceil(sy - ry); y <= Math.floor(sy + ry); y++) {
      const v = (y - sy) / ry, span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(sx - span); x <= Math.floor(sx + span); x++) {
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        const i = y * S + x;
        if (zb[i] < -1e8 + 1 && col[i] === 0) { col[i] = C(hex); edc[i] = C(hex); zb[i] = -1e8; }
      }
    }
  }
  // 手前に重ねる1ドット
  function dot(x, y, hex) { post.push([Math.round(x), Math.round(y), hex]); }
  function plus(x, y, r, hex, hex2) {
    dot(x, y, hex2 || hex);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? hex : (hex2 || hex);
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function line(x0, y0, x1, y1, hex) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0 || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, hex);
  }
  // 地面の輪（2:1の楕円・点線）
  function ring(sx, sy, rx, hex, gap) {
    const n = Math.ceil(rx * 7);
    for (let i = 0; i < n; i++) {
      if (gap && i % gap === gap - 1) continue;
      const a = i / n * Math.PI * 2;
      post2.push([Math.round(sx + Math.cos(a) * rx), Math.round(sy + Math.sin(a) * rx * 0.5), hex]);
    }
  }
  // 立体ハート（正面は-Y側）。s は拡大率
  function heart3(s, ramp) {
    const o = SC; SC = o * s;
    for (const k of [-1, 1]) {
      save();
      mov(k * 5.6, 0, 1.5);
      ry(k * 36 * DEG);
      ell(0, 0, 0, 8.4, 7.6, 14.5, ramp);
      restore();
    }
    SC = o;
  }
  const bump = (f, c, w, N) => {
    let d = Math.abs(f - c); d = Math.min(d, N - d) / w;
    return d < 1 ? Math.pow(Math.cos(d * Math.PI / 2), 2) : 0;
  };
  const SK = ["#8a4a3c", "#b86c54", "#e0957a", "#f7b996", "#ffd9b8"];
  const DKN = ["#5a2e26", "#7d4430", "#a2603f", "#c6825a", "#e0a478"];
  const RED = ["#6a0f25", "#a3162f", "#d52a3a", "#f2494c", "#ff8176"];
  const GOLD = ["#94560f", "#d98c1a", "#ffc933", "#fff08a"];
  const BLUE = ["#1e3f8f", "#2f6fd0", "#5aa6f0", "#a9dcff"];
  const SHD = "#9a8fb0";
  function finish() {
    for (let i = 0; i < S * S; i++) out[i] = col[i];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!col[i] || zb[i] < -1e8 + 1) continue;
        const z = zb[i];
        if ((x > 0 && col[i - 1] && zb[i - 1] - z > 6) || (x < S - 1 && col[i + 1] && zb[i + 1] - z > 6) ||
            (y > 0 && col[i - S] && zb[i - S] - z > 6) || (y < S - 1 && col[i + S] && zb[i + S] - z > 6)) out[i] = edc[i];
      }
    }
    for (const p of post) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      out[p[1] * S + p[0]] = C(p[2]);
    }
    mark.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) mark[i] = 1;
      }
    }
    const ink = C(INK);
    for (let i = 0; i < S * S; i++) if (mark[i]) out[i] = ink;
    for (const p of post2) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      if (!out[p[1] * S + p[0]]) out[p[1] * S + p[0]] = C(p[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f) {
    const ph = f / N * Math.PI * 2;
    shadow(40, 70, 17, SHD);
    SC = 1.1;
    mov(0, 0, 6);
    rz(FRONT);
    const H = ["#4a2418", "#7a3f24", "#a8603a", "#d6925c", "#f4c28a"];
    const wv = u => Math.sin(ph * 2 - u * 6.5) * (0.4 + 3.0 * u);
    const dir = [30, -43], L = Math.hypot(dir[0], dir[1]), d = [dir[0] / L, dir[1] / L], p = [-d[1], d[0]];
    // 太い毛束を3本、奥行きをずらして重ねる（毛先は少し分かれる）
    for (const [lat0, dep, len, r0] of [[-4.2, 3.6, 0.9, 3.5], [4.2, -3.6, 0.96, 3.5], [0, 0, 1, 4.4]]) {
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8, bulge = Math.sin(Math.min(1, u * 1.08) * Math.PI * 0.85);
        const lat = lat0 * (0.25 + 0.9 * bulge) + wv(u);
        pts.push([-12 + d[0] * L * u * len + p[0] * lat, dep * (0.4 + bulge * 0.6), 17 + d[1] * L * u * len + p[1] * lat, Math.max(1.0, r0 * (0.55 + 0.75 * bulge) * (1 - 0.55 * u * u * u))]);
      }
      chain(pts, H);
    }
    // 艶（移ろうハイライト）
    for (let k = 0; k < 2; k++) {
      const u = ((f / N + k * 0.5) % 1) * 0.7 + 0.12;
      const q = scr(-12 + d[0] * L * u + wv(u) * p[0] - 2.5, 7, 17 + d[1] * L * u + wv(u) * p[1] + 4.5);
      line(q[0], q[1], q[0] + 1, q[1] + 4, "#ffe3b8");
    }
    // 赤いリボンと結び目
    const R = ["#6a0f25", "#a3162f", "#d52a3a", "#f2494c", "#ff8176"];
    ell(-11, 0, 17, 5.4, 5.4, 4.8, R);
    const bw = Math.sin(ph) * 1.2;
    ell(-17.5, 1.5, 21 + bw, 6.4, 2.4, 3.4, R);
    ell(-8, 1.5, 25 - bw, 6.4, 2.4, 3.4, R);
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return ponytail_iso;
},
function(){
const beatingheart_iso = (() => {
  // 鼓動するポップハート　12fps・48コマ
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(S * S), col = new Uint32Array(S * S), edc = new Uint32Array(S * S);
  const mark = new Uint8Array(S * S);
  const cache = {};
  function C(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }
  const INK = "#251728";
  // 2:1 アイソメ視点（仰角30度・方位45度）
  const q = Math.SQRT1_2, se = 0.5, ce = Math.sqrt(0.75);
  const VR = [q, -q, 0], VU = [-se * q, -se * q, ce], VW = [ce * q, ce * q, se];
  const OX = 40, OY = 46;
  const LW = (() => {
    const l = [-0.5, 0.65, 0.57], k = Math.hypot(l[0], l[1], l[2]);
    return [0, 1, 2].map(i => (l[0] * VR[i] + l[1] * VU[i] + l[2] * VW[i]) / k);
  })();
  let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0], SC = 1;
  const stk = [];
  const post = [], post2 = [];
  function reset() { M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; T = [0, 0, 0]; SC = 1; stk.length = 0; post.length = 0; post2.length = 0; zb.fill(-1e9); col.fill(0); }
  function save() { stk.push([M, T]); }
  function restore() { const s = stk.pop(); M = s[0]; T = s[1]; }
  function tf(x, y, z) {
    x *= SC; y *= SC; z *= SC;
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function mov(x, y, z) { T = tf(x, y, z); }
  function mm(a, b) {
    const r = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]);
    return r;
  }
  function rx(a) { const c = Math.cos(a), s = Math.sin(a); M = mm(M, [1, 0, 0, 0, c, -s, 0, s, c]); }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); M = mm(M, [c, 0, s, 0, 1, 0, -s, 0, c]); }
  function mirX() { M = mm(M, [-1, 0, 0, 0, 1, 0, 0, 0, 1]); }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); M = mm(M, [c, -s, 0, s, c, 0, 0, 0, 1]); }
  const DEG = Math.PI / 180;
  const FRONT = -45 * DEG;
  function scr(x, y, z) {
    const c = tf(x, y, z);
    return [OX + c[0] * VR[0] + c[1] * VR[1] + c[2] * VR[2], OY - (c[0] * VU[0] + c[1] * VU[1] + c[2] * VU[2])];
  }
  // 楕円体（回転・拡大はスタック変換）。paint(単位球上の座標x,y,z, 階調k) → 色文字列 / -1(描かない) / 未定義(既定色)
  function ell(cx, cy, cz, ax, ay, az, ramp, paint) {
    const c = tf(cx, cy, cz), m = M;
    ax *= SC; ay *= SC; az *= SC;
    const mt = v => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
    const A = mt(VR), B = mt(VU), D = mt(VW), L = mt(c);
    const i0 = 1 / ax, i1 = 1 / ay, i2 = 1 / az;
    const d0 = D[0] * i0, d1 = D[1] * i1, d2 = D[2] * i2, aa = d0 * d0 + d1 * d1 + d2 * d2;
    const csx = OX + c[0] * VR[0] + c[1] * VR[1] + c[2] * VR[2];
    const csy = OY - (c[0] * VU[0] + c[1] * VU[1] + c[2] * VU[2]);
    const rad = Math.max(ax, ay, az) + 1;
    const n = typeof ramp === "string" ? 1 : ramp.length;
    const x0 = Math.max(0, Math.floor(csx - rad)), x1 = Math.min(S - 1, Math.ceil(csx + rad));
    const y0 = Math.max(0, Math.floor(csy - rad)), y1 = Math.min(S - 1, Math.ceil(csy + rad));
    const e0 = n === 1 ? ramp : ramp[0];
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.5 - OY;
      for (let px = x0; px <= x1; px++) {
        const sx = px + 0.5 - OX;
        const o0 = (A[0] * sx - B[0] * sy - L[0]) * i0;
        const o1 = (A[1] * sx - B[1] * sy - L[1]) * i1;
        const o2 = (A[2] * sx - B[2] * sy - L[2]) * i2;
        const b = o0 * d0 + o1 * d1 + o2 * d2;
        const disc = b * b - aa * (o0 * o0 + o1 * o1 + o2 * o2 - 1);
        if (disc < 0) continue;
        const t = (-b + Math.sqrt(disc)) / aa;
        const i = py * S + px;
        if (t <= zb[i]) continue;
        const h0 = o0 + t * d0, h1 = o1 + t * d1, h2 = o2 + t * d2;
        const n0 = h0 * i0, n1 = h1 * i1, n2 = h2 * i2;
        const w0 = m[0] * n0 + m[1] * n1 + m[2] * n2, w1 = m[3] * n0 + m[4] * n1 + m[5] * n2, w2 = m[6] * n0 + m[7] * n1 + m[8] * n2;
        const v = (w0 * LW[0] + w1 * LW[1] + w2 * LW[2]) / Math.hypot(w0, w1, w2);
        let u = (v + 0.25) / 1.15;
        u = u < 0 ? 0 : u > 0.999 ? 0.999 : u;
        const k = Math.floor(u * n);
        let hex = n === 1 ? ramp : ramp[k];
        if (paint) {
          const r = paint(h0, h1, h2, k);
          if (r === -1) continue;
          if (r) hex = r;
        }
        zb[i] = t; col[i] = C(hex); edc[i] = C(e0);
      }
    }
  }
  // 太さが変わる棒（球をつないで作る）
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, paint) {
    const L = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const n = Math.max(1, Math.ceil(L / (Math.min(r0, r1) * 0.25)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, r, r, ramp, paint);
    }
  }
  // 点列をなめらかにつなぐ（[x,y,z,r] の配列）
  function chain(pts, ramp, paint) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      cap(a[0], a[1], a[2], b[0], b[1], b[2], a[3], b[3], ramp, paint);
    }
  }
  // 床の影（画面上の楕円、2:1）
  function shadow(sx, sy, rx, hex) {
    const ry = rx / 2;
    for (let y = Math.ceil(sy - ry); y <= Math.floor(sy + ry); y++) {
      const v = (y - sy) / ry, span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(sx - span); x <= Math.floor(sx + span); x++) {
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        const i = y * S + x;
        if (zb[i] < -1e8 + 1 && col[i] === 0) { col[i] = C(hex); edc[i] = C(hex); zb[i] = -1e8; }
      }
    }
  }
  // 手前に重ねる1ドット
  function dot(x, y, hex) { post.push([Math.round(x), Math.round(y), hex]); }
  function plus(x, y, r, hex, hex2) {
    dot(x, y, hex2 || hex);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? hex : (hex2 || hex);
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function line(x0, y0, x1, y1, hex) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0 || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, hex);
  }
  // 地面の輪（2:1の楕円・点線）
  function ring(sx, sy, rx, hex, gap) {
    const n = Math.ceil(rx * 7);
    for (let i = 0; i < n; i++) {
      if (gap && i % gap === gap - 1) continue;
      const a = i / n * Math.PI * 2;
      post2.push([Math.round(sx + Math.cos(a) * rx), Math.round(sy + Math.sin(a) * rx * 0.5), hex]);
    }
  }
  // 立体ハート（正面は-Y側）。s は拡大率
  function heart3(s, ramp) {
    const o = SC; SC = o * s;
    for (const k of [-1, 1]) {
      save();
      mov(k * 5.6, 0, 1.5);
      ry(k * 36 * DEG);
      ell(0, 0, 0, 8.4, 7.6, 14.5, ramp);
      restore();
    }
    SC = o;
  }
  const bump = (f, c, w, N) => {
    let d = Math.abs(f - c); d = Math.min(d, N - d) / w;
    return d < 1 ? Math.pow(Math.cos(d * Math.PI / 2), 2) : 0;
  };
  const SK = ["#8a4a3c", "#b86c54", "#e0957a", "#f7b996", "#ffd9b8"];
  const DKN = ["#5a2e26", "#7d4430", "#a2603f", "#c6825a", "#e0a478"];
  const RED = ["#6a0f25", "#a3162f", "#d52a3a", "#f2494c", "#ff8176"];
  const GOLD = ["#94560f", "#d98c1a", "#ffc933", "#fff08a"];
  const BLUE = ["#1e3f8f", "#2f6fd0", "#5aa6f0", "#a9dcff"];
  const SHD = "#9a8fb0";
  function finish() {
    for (let i = 0; i < S * S; i++) out[i] = col[i];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!col[i] || zb[i] < -1e8 + 1) continue;
        const z = zb[i];
        if ((x > 0 && col[i - 1] && zb[i - 1] - z > 6) || (x < S - 1 && col[i + 1] && zb[i + 1] - z > 6) ||
            (y > 0 && col[i - S] && zb[i - S] - z > 6) || (y < S - 1 && col[i + S] && zb[i + S] - z > 6)) out[i] = edc[i];
      }
    }
    for (const p of post) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      out[p[1] * S + p[0]] = C(p[2]);
    }
    mark.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) mark[i] = 1;
      }
    }
    const ink = C(INK);
    for (let i = 0; i < S * S; i++) if (mark[i]) out[i] = ink;
    for (const p of post2) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      if (!out[p[1] * S + p[0]]) out[p[1] * S + p[0]] = C(p[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f) {
    const b = bump(f, 6, 6, N) + bump(f, 16, 5, N) * 0.6;
    const bob = Math.sin(f / N * Math.PI * 2) * 0.8;
    shadow(40, 62, 20 * (1 - 0.04 * b), SHD);
    // 脈動輪（地面に広がる）
    for (const st of [6, 16]) {
      const t = ((f - st + N) % N) / 20;
      if (t < 1) ring(40, 62, 21 + t * 12, t < 0.55 ? "#ff9ba0" : "#ffc7c9", t > 0.6 ? 2 : 0);
    }
    SC = 1.38 * (1 + 0.1 * b);
    mov(0, 0, 4 + bob);
    rz(135 * DEG);
    heart3(1, RED);
    ell(-10, -5.2, 9.5, 2.6, 1.3, 3.6, "#ffd9d2");
    ell(-4, -6.2, 11.5, 1.2, 0.8, 1.2, "#ffffff");
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return beatingheart_iso;
},
function(){
const ribcage_iso = (() => {
  // あばら骨の胸郭　12fps・48コマ
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(S * S), col = new Uint32Array(S * S), edc = new Uint32Array(S * S);
  const mark = new Uint8Array(S * S);
  const cache = {};
  function C(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }
  const INK = "#251728";
  // 2:1 アイソメ視点（仰角30度・方位45度）
  const q = Math.SQRT1_2, se = 0.5, ce = Math.sqrt(0.75);
  const VR = [q, -q, 0], VU = [-se * q, -se * q, ce], VW = [ce * q, ce * q, se];
  const OX = 40, OY = 46;
  const LW = (() => {
    const l = [-0.5, 0.65, 0.57], k = Math.hypot(l[0], l[1], l[2]);
    return [0, 1, 2].map(i => (l[0] * VR[i] + l[1] * VU[i] + l[2] * VW[i]) / k);
  })();
  let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0], SC = 1;
  const stk = [];
  const post = [], post2 = [];
  function reset() { M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; T = [0, 0, 0]; SC = 1; stk.length = 0; post.length = 0; post2.length = 0; zb.fill(-1e9); col.fill(0); }
  function save() { stk.push([M, T]); }
  function restore() { const s = stk.pop(); M = s[0]; T = s[1]; }
  function tf(x, y, z) {
    x *= SC; y *= SC; z *= SC;
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function mov(x, y, z) { T = tf(x, y, z); }
  function mm(a, b) {
    const r = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]);
    return r;
  }
  function rx(a) { const c = Math.cos(a), s = Math.sin(a); M = mm(M, [1, 0, 0, 0, c, -s, 0, s, c]); }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); M = mm(M, [c, 0, s, 0, 1, 0, -s, 0, c]); }
  function mirX() { M = mm(M, [-1, 0, 0, 0, 1, 0, 0, 0, 1]); }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); M = mm(M, [c, -s, 0, s, c, 0, 0, 0, 1]); }
  const DEG = Math.PI / 180;
  const FRONT = -45 * DEG;
  function scr(x, y, z) {
    const c = tf(x, y, z);
    return [OX + c[0] * VR[0] + c[1] * VR[1] + c[2] * VR[2], OY - (c[0] * VU[0] + c[1] * VU[1] + c[2] * VU[2])];
  }
  // 楕円体（回転・拡大はスタック変換）。paint(単位球上の座標x,y,z, 階調k) → 色文字列 / -1(描かない) / 未定義(既定色)
  function ell(cx, cy, cz, ax, ay, az, ramp, paint) {
    const c = tf(cx, cy, cz), m = M;
    ax *= SC; ay *= SC; az *= SC;
    const mt = v => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
    const A = mt(VR), B = mt(VU), D = mt(VW), L = mt(c);
    const i0 = 1 / ax, i1 = 1 / ay, i2 = 1 / az;
    const d0 = D[0] * i0, d1 = D[1] * i1, d2 = D[2] * i2, aa = d0 * d0 + d1 * d1 + d2 * d2;
    const csx = OX + c[0] * VR[0] + c[1] * VR[1] + c[2] * VR[2];
    const csy = OY - (c[0] * VU[0] + c[1] * VU[1] + c[2] * VU[2]);
    const rad = Math.max(ax, ay, az) + 1;
    const n = typeof ramp === "string" ? 1 : ramp.length;
    const x0 = Math.max(0, Math.floor(csx - rad)), x1 = Math.min(S - 1, Math.ceil(csx + rad));
    const y0 = Math.max(0, Math.floor(csy - rad)), y1 = Math.min(S - 1, Math.ceil(csy + rad));
    const e0 = n === 1 ? ramp : ramp[0];
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.5 - OY;
      for (let px = x0; px <= x1; px++) {
        const sx = px + 0.5 - OX;
        const o0 = (A[0] * sx - B[0] * sy - L[0]) * i0;
        const o1 = (A[1] * sx - B[1] * sy - L[1]) * i1;
        const o2 = (A[2] * sx - B[2] * sy - L[2]) * i2;
        const b = o0 * d0 + o1 * d1 + o2 * d2;
        const disc = b * b - aa * (o0 * o0 + o1 * o1 + o2 * o2 - 1);
        if (disc < 0) continue;
        const t = (-b + Math.sqrt(disc)) / aa;
        const i = py * S + px;
        if (t <= zb[i]) continue;
        const h0 = o0 + t * d0, h1 = o1 + t * d1, h2 = o2 + t * d2;
        const n0 = h0 * i0, n1 = h1 * i1, n2 = h2 * i2;
        const w0 = m[0] * n0 + m[1] * n1 + m[2] * n2, w1 = m[3] * n0 + m[4] * n1 + m[5] * n2, w2 = m[6] * n0 + m[7] * n1 + m[8] * n2;
        const v = (w0 * LW[0] + w1 * LW[1] + w2 * LW[2]) / Math.hypot(w0, w1, w2);
        let u = (v + 0.25) / 1.15;
        u = u < 0 ? 0 : u > 0.999 ? 0.999 : u;
        const k = Math.floor(u * n);
        let hex = n === 1 ? ramp : ramp[k];
        if (paint) {
          const r = paint(h0, h1, h2, k);
          if (r === -1) continue;
          if (r) hex = r;
        }
        zb[i] = t; col[i] = C(hex); edc[i] = C(e0);
      }
    }
  }
  // 太さが変わる棒（球をつないで作る）
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, paint) {
    const L = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const n = Math.max(1, Math.ceil(L / (Math.min(r0, r1) * 0.25)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, r, r, ramp, paint);
    }
  }
  // 点列をなめらかにつなぐ（[x,y,z,r] の配列）
  function chain(pts, ramp, paint) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      cap(a[0], a[1], a[2], b[0], b[1], b[2], a[3], b[3], ramp, paint);
    }
  }
  // 床の影（画面上の楕円、2:1）
  function shadow(sx, sy, rx, hex) {
    const ry = rx / 2;
    for (let y = Math.ceil(sy - ry); y <= Math.floor(sy + ry); y++) {
      const v = (y - sy) / ry, span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(sx - span); x <= Math.floor(sx + span); x++) {
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        const i = y * S + x;
        if (zb[i] < -1e8 + 1 && col[i] === 0) { col[i] = C(hex); edc[i] = C(hex); zb[i] = -1e8; }
      }
    }
  }
  // 手前に重ねる1ドット
  function dot(x, y, hex) { post.push([Math.round(x), Math.round(y), hex]); }
  function plus(x, y, r, hex, hex2) {
    dot(x, y, hex2 || hex);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? hex : (hex2 || hex);
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function line(x0, y0, x1, y1, hex) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0 || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, hex);
  }
  // 地面の輪（2:1の楕円・点線）
  function ring(sx, sy, rx, hex, gap) {
    const n = Math.ceil(rx * 7);
    for (let i = 0; i < n; i++) {
      if (gap && i % gap === gap - 1) continue;
      const a = i / n * Math.PI * 2;
      post2.push([Math.round(sx + Math.cos(a) * rx), Math.round(sy + Math.sin(a) * rx * 0.5), hex]);
    }
  }
  // 立体ハート（正面は-Y側）。s は拡大率
  function heart3(s, ramp) {
    const o = SC; SC = o * s;
    for (const k of [-1, 1]) {
      save();
      mov(k * 5.6, 0, 1.5);
      ry(k * 36 * DEG);
      ell(0, 0, 0, 8.4, 7.6, 14.5, ramp);
      restore();
    }
    SC = o;
  }
  const bump = (f, c, w, N) => {
    let d = Math.abs(f - c); d = Math.min(d, N - d) / w;
    return d < 1 ? Math.pow(Math.cos(d * Math.PI / 2), 2) : 0;
  };
  const SK = ["#8a4a3c", "#b86c54", "#e0957a", "#f7b996", "#ffd9b8"];
  const DKN = ["#5a2e26", "#7d4430", "#a2603f", "#c6825a", "#e0a478"];
  const RED = ["#6a0f25", "#a3162f", "#d52a3a", "#f2494c", "#ff8176"];
  const GOLD = ["#94560f", "#d98c1a", "#ffc933", "#fff08a"];
  const BLUE = ["#1e3f8f", "#2f6fd0", "#5aa6f0", "#a9dcff"];
  const SHD = "#9a8fb0";
  function finish() {
    for (let i = 0; i < S * S; i++) out[i] = col[i];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!col[i] || zb[i] < -1e8 + 1) continue;
        const z = zb[i];
        if ((x > 0 && col[i - 1] && zb[i - 1] - z > 6) || (x < S - 1 && col[i + 1] && zb[i + 1] - z > 6) ||
            (y > 0 && col[i - S] && zb[i - S] - z > 6) || (y < S - 1 && col[i + S] && zb[i + S] - z > 6)) out[i] = edc[i];
      }
    }
    for (const p of post) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      out[p[1] * S + p[0]] = C(p[2]);
    }
    mark.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) mark[i] = 1;
      }
    }
    const ink = C(INK);
    for (let i = 0; i < S * S; i++) if (mark[i]) out[i] = ink;
    for (const p of post2) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      if (!out[p[1] * S + p[0]]) out[p[1] * S + p[0]] = C(p[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f) {
    const br = bump(f, 20, 18, N);
    shadow(40, 70, 18, SHD);
    SC = 1.26;
    mov(0, 0, 8);
    rz(FRONT);
    rx(-6 * DEG);
    const BN = ["#8f7a5a", "#bfa87c", "#e4d3a6", "#fffbea"];
    const RX = [12.5, 14.5, 16, 16.8, 16, 13.5], RY = [5.5, 7.5, 8.8, 9.6, 9.2, 7.6];
    // 胸骨
    cap(0, 7.5, 17, 0, 9.6, -10, 2.6, 2.4, BN);
    ell(0, 7.2, 17.5, 5.2, 2.6, 2.2, BN);
    ell(0, 9.8, -12, 2.3, 1.8, 3.2, BN);
    for (let k = 0; k < 6; k++) {
      const zk = 14 - k * 5.6, rx = RX[k] * (1 + 0.16 * br), ry = RY[k] * (1 + 0.05 * br);
      for (const s of [-1, 1]) {
        const pts = [];
        for (let i = 0; i <= 11; i++) {
          const ph = 0.22 + i / 11 * 2.1;
          const x = s * rx * Math.sin(ph) * 0.98 + s * 1.2 * Math.cos(ph);
          const y = ry * Math.cos(ph) + 0.4;
          const z = zk - 3.2 * Math.cos(ph) + 0.3 * ph;
          pts.push([x, y, z, 1.75 - 0.2 * Math.abs(Math.cos(ph - 0.6))]);
        }
        chain(pts, BN);
      }
    }
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return ribcage_iso;
},
function(){
const spinebone_iso = (() => {
  // 連なる背骨　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 64;
K = 1;
const bone = ramp("#efe3c8", 0.5), boneHi = ramp("#fffaea", 0.45), disc = ramp("#b8a584", 0.5);

function build(t, S) {
  const p = t / N;
  const n = 7;
  for (let i = 0; i < n; i++) {
    // 波は上（i=6）から下（i=0）へ流れる
    const u = Math.min(1, Math.max(0, p * 1.45 - (n - 1 - i) * 0.085));
    const w = Math.sin(Math.PI * u);
    const off = 5.2 * Math.sin(2 * Math.PI * u) * w;
    const off2 = 3.2 * Math.sin(2 * Math.PI * u + 1.2) * w;
    const z0 = 3 + i * 7.6;
    const r = 5.6 - i * 0.22;
    const ox = off, oy = off2 * 0.7;
    S.cyl(ox, oy, z0, z0 + 5.2, r, r, bone, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? boneHi : bone));
    // 椎骨のあいだの椎間板
    if (i < n - 1) S.cyl(ox + (off * 0.0), oy, z0 + 5.2, z0 + 7.6, r - 1.6, r - 1.6, disc);
    // 横に張り出す突起と、後ろへ伸びる棘突起
    for (const sg of [-1, 1]) S.ell(ox + 0.5, oy + sg * (r + 1.8), z0 + 2.6, 2.2, 3.6, 1.7, bone);
    S.ell(ox - r - 1.6, oy, z0 + 2.8, 3.4, 1.6, 2.0, bone);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return spinebone_iso;
},
function(){
const skeletonhand_iso = (() => {
  // ガイコツの手　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

// 2点を結ぶ丸棒
function rod(S, A, B, rA, rB, mat, pat) { // A（太さ rA）から B（太さ rB）へ伸びる丸棒
  const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], len = Math.hypot(dx, dy, dz);
  if (len < 0.01) return;
  const ax = dy, ay = -dx, sn = Math.hypot(ax, ay) / len, cs = -dz / len;
  const M = sn < 1e-6 ? (cs > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(ax, ay, 0, Math.atan2(sn, cs));
  S.xf(M, A);
  S.cyl(A[0], A[1], A[2] - len, A[2], rB, rA, mat, pat);
  S.xf(null);
}

const OX = 38, OY = 68;
K = 1.45;
const bone = ramp("#eee0c2", 0.5), boneHi = ramp("#fffaea", 0.45), joint = ramp("#f8eed6", 0.5);

function build(t, S) {
  const p = t / N, ph = p * Math.PI * 2;
  const sway = 0.09 * Math.sin(ph);
  const wz = 7; // 手首の高さ
  const rot = (x, z) => { // 手首を支点に前後へ小さく傾ける
    const c = Math.cos(sway), s = Math.sin(sway), dz = z - wz;
    return [x * c + dz * s, wz + dz * c - x * s];
  };
  const bump = (u) => (u > 0 && u < 1 ? Math.pow(Math.sin(Math.PI * u), 1.3) : 0);
  // 骨1本：(x,z)から角度angの向きへ長さlen。戻り値は先端の(x,z)
  const seg = (x, y, z, len, r, ang, mat, y2) => {
    const A = rot(x, z), a = ang + sway;
    const B = [A[0] + len * Math.sin(a), A[1] + len * Math.cos(a)];
    rod(S, [A[0], y, A[1]], [B[0], y2 === undefined ? y : y2, B[1]], r, r * 0.88, mat);
    return [x + len * Math.sin(ang), z + len * Math.cos(ang)];
  };
  const knob = (x, y, z, r) => { const [rx, rz] = rot(x, z); S.ell(rx, y, rz, r, r * 1.05, r, joint); };
  // 前腕の骨の断面（手首の先）
  rod(S, [-1, 2.8, wz - 1], [-1, 2.8, 0.5], 1.7, 1.9, bone);
  rod(S, [-1, -3, wz - 1], [-1, -3, 0.5], 1.4, 1.6, bone);
  S.ell(-1, 2.8, 0.7, 2.2, 2.2, 1.0, joint);
  S.ell(-1, -3, 0.7, 1.9, 1.9, 0.9, joint);
  // 手根骨
  for (const [x, y, z, r] of [[0, -3.8, 8.2, 1.9], [0, -0.6, 8.4, 2.0], [0, 2.6, 8.2, 1.9], [0.3, -2, 10.4, 1.8], [0.3, 1.4, 10.6, 1.8]]) knob(x, y, z, r);
  const fingers = [
    { y: -6, l: [7.8, 5.2, 4.2] },
    { y: -2, l: [8.8, 6, 4.6] },
    { y: 2, l: [8.4, 5.6, 4.4] },
    { y: 6, l: [7.2, 4.8, 3.8] }
  ];
  fingers.forEach((f, i) => {
    const c = bump(((p * 1.25 - 0.1 - (3 - i) * 0.07) % 1 + 1) % 1 * 1.6);
    // 手のひらの骨（中手骨）：手首から扇状に広がる
    let x = 0, z = 10.8;
    let e = seg(0, f.y * 0.55, 10.8, 8.8, 1.0, 0.02, bone, f.y);
    x = e[0]; z = e[1]; knob(x, f.y, z, 1.55);
    const a1 = 0.04 + 0.95 * c;
    e = seg(x, f.y, z, f.l[0], 1.05, a1, bone);
    x = e[0]; z = e[1]; knob(x, f.y, z, 1.4);
    const a2 = a1 + 0.1 + 0.95 * c;
    e = seg(x, f.y, z, f.l[1], 0.95, a2, bone);
    x = e[0]; z = e[1]; knob(x, f.y, z, 1.25);
    const a3 = a2 + 0.08 + 0.65 * c;
    e = seg(x, f.y, z, f.l[2], 0.85, a3, boneHi);
    x = e[0]; z = e[1]; knob(x, f.y, z, 1.05);
  });
  // 親指（手前側へ張り出す）
  const cth = bump(((p * 1.25 - 0.1 - 0.28) % 1 + 1) % 1 * 1.6);
  let e = seg(0.4, 2, 9.4, 6.4, 1.2, 0.0, bone, 7.4);
  let x = e[0], z = e[1];
  knob(x, 7.4, z, 1.7);
  e = seg(x, 7.4, z, 5.6, 1.05, 0.5 + 0.35 * cth, bone);
  x = e[0]; z = e[1]; knob(x, 7.4, z, 1.4);
  e = seg(x, 7.4, z, 4, 0.9, 0.7 + 0.6 * cth, boneHi);
  x = e[0]; z = e[1]; knob(x, 7.4, z, 1.1);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return skeletonhand_iso;
},
function(){
const barefootprint_iso = (() => {
  // 裸足の足跡　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 43;
K = 1.1;
function mixRamp(a, b, k) {
  const A = rgb(a), B = rgb(b), c = mix(A, B, k);
  const h = "#" + c.map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
  return ramp(h, 0.5);
}

function build(t, S) {
  const p = t / N;
  const bump = (u) => (u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0);
  // 左足 → 右足の順に濃く現れ、そのあと一緒に薄れる
  const kL = Math.min(1, Math.max(0, (p - 0.05) / 0.12)) * (1 - Math.min(1, Math.max(0, (p - 0.62) / 0.3)));
  const kR = Math.min(1, Math.max(0, (p - 0.3) / 0.12)) * (1 - Math.min(1, Math.max(0, (p - 0.66) / 0.3)));
  const pale = "#ead9b0", deep = "#a8793a";
  const rampL = mixRamp(pale, deep, kL), rampR = mixRamp(pale, deep, kR);
  const foot = (cx, cy, side, rp) => {
    // 足は画面の上向き。side=+1 で右向き、-1 で左向きの親指
    S.xf(Rz(-3 * Math.PI / 4), [0, 0, 0], [cx, cy, 0]);
    const s = side;
    const lift = 3.4;
    S.ell(-14, -s * 0.4, 0.4, 7.2, 6.6, lift, rp);
    S.ell(-3, -s * 2.2, 0.4, 9.4, 5.8, lift, rp);
    S.ell(6, 0, 0.4, 7.8, 8.4, lift, rp);
    const toes = [[16.6, s * 5.0, 3.6], [18.2, s * 0.8, 2.7], [16.8, -s * 2.8, 2.5], [14.6, -s * 5.8, 2.2], [11.8, -s * 8.2, 1.9]];
    for (const [x, y, r] of toes) S.ell(x, y, 0.4, r, r, lift - 0.4, rp);
    S.xf(null);
  };
  foot(-3, 13, 1, rampL);
  foot(14, -2, -1, rampR);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return barefootprint_iso;
},
function(){
const handprint_iso = (() => {
  // 鮮やかな手形　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const OX = 37, OY = 58;
K = 1.3;
const red = ramp("#e8402e", 0.5), redHi = ramp("#ff7a4a", 0.5);

function ellPts(cx, cy, rx, ry, n) {
  const o = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
  return o;
}

function build(t, S) {
  const p = t / N;
  // ぽんと押されて広がり、ゆっくり元に戻る
  const u = (p * 1.0) % 1;
  const press = u < 0.16 ? Math.sin(u / 0.16 * Math.PI / 2) : u < 0.6 ? Math.cos((u - 0.16) / 0.44 * Math.PI / 2) : 0;
  const sc = 1 + 0.09 * press;
  const th = 4.2 - 1.6 * press;
  const mt = red;
  S.xf(Rz(-3 * Math.PI / 4), [0, 0, 0], [0, 0, 0]);
  const A = (v) => v * sc;
  // てのひら
  S.vpr(0, th, ellPts(A(-3), 0, A(10), A(11.5), 16), mt);
  // 指（根もとから先へ。先端は半円）
  const fing = [[6, -8.6, 12, 2.3, 0], [8, -2.9, 15, 2.4, 0], [8, 2.9, 14, 2.4, 0], [6, 8.6, 11, 2.2, 0]];
  for (const [x0, y0, len, w, tilt] of fing) {
    const x1 = x0 + len, ya = A(y0) * 1.0;
    S.vpr(0, th, [[A(x0), ya - A(w)], [A(x1), ya - A(w)], [A(x1), ya + A(w)], [A(x0), ya + A(w)]], mt);
    S.cyl(A(x1), ya, 0, th, A(w), A(w), mt);
  }
  // 親指（広がる向きへ斜めに）
  const ang = 1.15, c = Math.cos(ang), s = Math.sin(ang);
  const bx = A(-5), by = A(9), len = A(9), w = A(3.1);
  const ex = bx + c * len, ey = by + s * len;
  S.vpr(0, th, [[bx + s * w, by - c * w], [ex + s * w, ey - c * w], [ex - s * w, ey + c * w], [bx - s * w, by + c * w]], mt);
  S.cyl(ex, ey, 0, th, w, w, mt);
  S.xf(null);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return handprint_iso;
},
function(){
const angervein_iso = (() => {
  // ぴくぴく怒りマーク　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 60;
K = 1;
const red = ramp("#e2262a", 0.6), redHi = ramp("#ff5a3c", 0.5);

function build(t, S) {
  const p = t / N;
  const bump = (u, w) => { const d = Math.abs(u - 0.5); return d < w ? Math.cos(d / w * Math.PI / 2) : 0; };
  // 二度、鋭くぴくぴく膨らむ
  const pul = Math.pow(bump((p * 1) % 1, 0.5), 1) * 0 + Math.pow(Math.max(0, Math.sin(p * Math.PI * 4 - 0.4)), 6) * (p < 0.55 ? 1 : 0);
  const gap = 3.5 + 3.5 * pul, size = 1 + 0.08 * pul;
  S.xf(YAW, [0, 0, 0], [0, 0, 20]);
  // 四つの弧：中心をはさんで向かい合う「かぎ形」を、薄い立体の板で作る
  const kx = 1 / 1.4142;
  const arc = (sx, sz) => {
    const pts = [];
    const R1 = 19.5 * size, R0 = 9 * size, a0 = 0.04, a1 = Math.PI / 2 - 0.04;
    const n = 7;
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([sx * (gap + (R1 * Math.cos(a)) - 0) * 0, 0]); }
    // 外側の弧→内側の弧（凸ではないので、小さな凸片をつないで描く）
    for (let i = 0; i < n; i++) {
      const aa = a0 + (a1 - a0) * i / n, bb = a0 + (a1 - a0) * (i + 1) / n;
      const q = (R, a) => [sx * (gap + R * Math.cos(a)) * kx, sz * (gap + R * Math.sin(a))];
      const P = [q(R1, aa), q(R1, bb), q(R0, bb), q(R0, aa)];
      let area = 0;
      for (let j = 0; j < 4; j++) { const a = P[j], b = P[(j + 1) % 4]; area += a[0] * b[1] - b[0] * a[1]; }
      if (area < 0) P.reverse();
      S.fpr(-2.6, 2.6, P, i % 2 ? red : redHi);
    }
  };
  arc(1, 1); arc(-1, 1); arc(1, -1); arc(-1, -1);
  S.xf(null);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return angervein_iso;
}
]);
