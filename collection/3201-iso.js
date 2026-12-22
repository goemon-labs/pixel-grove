window.pixelBatch("3201-iso",[
function(){
const clenchedfist_iso = (() => {
  // 握りこぶし　12fps・48コマ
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
  // 手のモデル：指先が+Z、手のひら側が-Y、親指が+X側
  const BEND = [1.4, 1.7, 1.1];
  const FX = [6.3, 2.1, -2.1, -6.3], FL = [16, 18, 16.5, 13], FR = [2.25, 2.35, 2.25, 2.0];
  function finger(x, z0, len, r, curl, sp, sk, tipHex) {
    const c = typeof curl === "number" ? [curl, curl, curl] : curl;
    const seg = [len * 0.43, len * 0.33, len * 0.24];
    let px = x, py = 0, pz = z0, phi = 0, rr = r;
    const joints = [[px, py, pz]];
    for (let j = 0; j < 3; j++) {
      phi += c[j] * BEND[j];
      const dx = Math.sin(sp) * Math.cos(phi), dy = -Math.sin(phi), dz = Math.cos(sp) * Math.cos(phi);
      const nx = px + dx * seg[j], ny = py + dy * seg[j], nz = pz + dz * seg[j];
      const nr = r * (1 - 0.09 * (j + 1));
      cap(px, py, pz, nx, ny, nz, rr, nr, sk);
      px = nx; py = ny; pz = nz; rr = nr;
      joints.push([px, py, pz]);
    }
    if (tipHex) ell(px, py, pz, rr * 0.7, rr * 0.7, rr * 0.7, tipHex);
    return joints;
  }
  // thumb: [[x,y,z],[x,y,z]] 付け根からの2関節位置（絶対座標）
  function thumb(pts, sk, r) {
    const b = [7.2, -0.6, -2.5];
    const rr = r || 2.7;
    cap(b[0], b[1], b[2], pts[0][0], pts[0][1], pts[0][2], rr, rr * 0.92, sk);
    cap(pts[0][0], pts[0][1], pts[0][2], pts[1][0], pts[1][1], pts[1][2], rr * 0.92, rr * 0.78, sk);
  }
  function palm(sk, w, wl) {
    ell(0, 0, 0, w || 8.6, 3.5, 7.6, sk);
    ell(0, 0.2, -7, 6.2, 3.2, 5.5, sk);
    cap(0, 0.3, -9, 0, 0.5, -(wl || 16), 4.6, 4.0, sk);
  }
  // o: {curl:[4], sp:[4], th:[[..],[..]], sk, w}
  function hand(o) {
    const sk = o.sk || SK, curl = o.curl || [0, 0, 0, 0], sp = o.sp || [0, 0, 0, 0];
    palm(sk, o.w);
    const tips = [];
    for (let i = 0; i < 4; i++) tips.push(finger(FX[i], 6.4, FL[i], FR[i], curl[i], sp[i], sk));
    thumb(o.th || [[13, -1, 3], [16, -1.5, 8.5]], sk, o.tr);
    return tips;
  }

  const N = 48;
  function scene(f) {
    const sq = bump(f, 14, 10, N);
    const sh = Math.sin(f / N * Math.PI * 4) * 5 * bump(f, 14, 13, N);
    shadow(40, 66, 17, SHD);
    SC = 1.95;
    mov(0, 0, 8);
    rz((125 + sh) * DEG);
    rx(-10 * DEG);
    palm(SK, 8.6 - sq * 0.5);
    for (let i = 0; i < 4; i++) finger(FX[i], 6.4, FL[i], FR[i], 0.96 + 0.06 * sq, 0, SK);
    // 親指：握った指の前を横切る
    cap(7.4, -0.6, -2.5, 7.4, -9.6, -0.5, 2.9, 2.8, SK);
    cap(7.4, -9.6, -0.5, -4, -10.8, 1.2, 2.8, 2.5, SK);
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return clenchedfist_iso;
},
function(){
const okhand_iso = (() => {
  // OKサインの手　12fps・48コマ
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
  // 手のモデル：指先が+Z、手のひら側が-Y、親指が+X側
  const BEND = [1.4, 1.7, 1.1];
  const FX = [6.3, 2.1, -2.1, -6.3], FL = [16, 18, 16.5, 13], FR = [2.25, 2.35, 2.25, 2.0];
  function finger(x, z0, len, r, curl, sp, sk, tipHex) {
    const c = typeof curl === "number" ? [curl, curl, curl] : curl;
    const seg = [len * 0.43, len * 0.33, len * 0.24];
    let px = x, py = 0, pz = z0, phi = 0, rr = r;
    const joints = [[px, py, pz]];
    for (let j = 0; j < 3; j++) {
      phi += c[j] * BEND[j];
      const dx = Math.sin(sp) * Math.cos(phi), dy = -Math.sin(phi), dz = Math.cos(sp) * Math.cos(phi);
      const nx = px + dx * seg[j], ny = py + dy * seg[j], nz = pz + dz * seg[j];
      const nr = r * (1 - 0.09 * (j + 1));
      cap(px, py, pz, nx, ny, nz, rr, nr, sk);
      px = nx; py = ny; pz = nz; rr = nr;
      joints.push([px, py, pz]);
    }
    if (tipHex) ell(px, py, pz, rr * 0.7, rr * 0.7, rr * 0.7, tipHex);
    return joints;
  }
  // thumb: [[x,y,z],[x,y,z]] 付け根からの2関節位置（絶対座標）
  function thumb(pts, sk, r) {
    const b = [7.2, -0.6, -2.5];
    const rr = r || 2.7;
    cap(b[0], b[1], b[2], pts[0][0], pts[0][1], pts[0][2], rr, rr * 0.92, sk);
    cap(pts[0][0], pts[0][1], pts[0][2], pts[1][0], pts[1][1], pts[1][2], rr * 0.92, rr * 0.78, sk);
  }
  function palm(sk, w, wl) {
    ell(0, 0, 0, w || 8.6, 3.5, 7.6, sk);
    ell(0, 0.2, -7, 6.2, 3.2, 5.5, sk);
    cap(0, 0.3, -9, 0, 0.5, -(wl || 16), 4.6, 4.0, sk);
  }
  // o: {curl:[4], sp:[4], th:[[..],[..]], sk, w}
  function hand(o) {
    const sk = o.sk || SK, curl = o.curl || [0, 0, 0, 0], sp = o.sp || [0, 0, 0, 0];
    palm(sk, o.w);
    const tips = [];
    for (let i = 0; i < 4; i++) tips.push(finger(FX[i], 6.4, FL[i], FR[i], curl[i], sp[i], sk));
    thumb(o.th || [[13, -1, 3], [16, -1.5, 8.5]], sk, o.tr);
    return tips;
  }

  const N = 48;
  function scene(f) {
    const tight = bump(f, 14, 9, N);
    const w = t => Math.sin((f / N - t) * Math.PI * 4) * bump(f, 24, 22, N);
    shadow(40, 68, 17, SHD);
    SC = 1.35;
    mov(0, 0, -4);
    rz(72 * DEG);
    rx(-4 * DEG);
    palm(SK);
    // 人差し指と親指で作る丸い輪（締まると小さくなる）
    const k = 1 - 0.1 * tight;
    const cy = -6.2, cz = 3.4;
    const P = (y, z) => [7.0, cy + (y - cy) * k, cz + (z - cz) * k];
    const a = P(-5.4, 10.6), b = P(-11.6, 8), c = P(-12.8, 2.4), d = P(-9.4, -2.2);
    chain([[6.3, 0, 6.4, 2.3], [a[0], a[1], a[2], 2.3], [b[0], b[1], b[2], 2.2], [c[0], c[1], c[2], 2.1], [d[0], d[1], d[2], 2.0]], SK);
    const e = P(-5.5, -6), g = P(-10.2, -4.4);
    chain([[7.2, -0.6, -2.5, 2.8], [e[0] + 1, e[1], e[2], 2.7], [g[0], g[1], g[2], 2.3], [d[0], d[1], d[2] - 0.5, 2.1]], SK);
    // 立てた三本指が弾むように揺れる
    for (let i = 1; i < 4; i++) {
      const s = w(0.07 * i);
      finger(FX[i], 6.4, FL[i], FR[i], [0.1 + 0.28 * s * s, 0.1 + 0.2 * Math.max(0, s), 0.05], [0.0, 0.0, 0.0][i - 1] + [-0.02, -0.12, -0.26][i - 1] + 0.1 * s, SK);
    }
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return okhand_iso;
},
function(){
const rocksign_iso = (() => {
  // ロックサインの手　12fps・48コマ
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
  // 手のモデル：指先が+Z、手のひら側が-Y、親指が+X側
  const BEND = [1.4, 1.7, 1.1];
  const FX = [6.3, 2.1, -2.1, -6.3], FL = [16, 18, 16.5, 13], FR = [2.25, 2.35, 2.25, 2.0];
  function finger(x, z0, len, r, curl, sp, sk, tipHex) {
    const c = typeof curl === "number" ? [curl, curl, curl] : curl;
    const seg = [len * 0.43, len * 0.33, len * 0.24];
    let px = x, py = 0, pz = z0, phi = 0, rr = r;
    const joints = [[px, py, pz]];
    for (let j = 0; j < 3; j++) {
      phi += c[j] * BEND[j];
      const dx = Math.sin(sp) * Math.cos(phi), dy = -Math.sin(phi), dz = Math.cos(sp) * Math.cos(phi);
      const nx = px + dx * seg[j], ny = py + dy * seg[j], nz = pz + dz * seg[j];
      const nr = r * (1 - 0.09 * (j + 1));
      cap(px, py, pz, nx, ny, nz, rr, nr, sk);
      px = nx; py = ny; pz = nz; rr = nr;
      joints.push([px, py, pz]);
    }
    if (tipHex) ell(px, py, pz, rr * 0.7, rr * 0.7, rr * 0.7, tipHex);
    return joints;
  }
  // thumb: [[x,y,z],[x,y,z]] 付け根からの2関節位置（絶対座標）
  function thumb(pts, sk, r) {
    const b = [7.2, -0.6, -2.5];
    const rr = r || 2.7;
    cap(b[0], b[1], b[2], pts[0][0], pts[0][1], pts[0][2], rr, rr * 0.92, sk);
    cap(pts[0][0], pts[0][1], pts[0][2], pts[1][0], pts[1][1], pts[1][2], rr * 0.92, rr * 0.78, sk);
  }
  function palm(sk, w, wl) {
    ell(0, 0, 0, w || 8.6, 3.5, 7.6, sk);
    ell(0, 0.2, -7, 6.2, 3.2, 5.5, sk);
    cap(0, 0.3, -9, 0, 0.5, -(wl || 16), 4.6, 4.0, sk);
  }
  // o: {curl:[4], sp:[4], th:[[..],[..]], sk, w}
  function hand(o) {
    const sk = o.sk || SK, curl = o.curl || [0, 0, 0, 0], sp = o.sp || [0, 0, 0, 0];
    palm(sk, o.w);
    const tips = [];
    for (let i = 0; i < 4; i++) tips.push(finger(FX[i], 6.4, FL[i], FR[i], curl[i], sp[i], sk));
    thumb(o.th || [[13, -1, 3], [16, -1.5, 8.5]], sk, o.tr);
    return tips;
  }

  const N = 48;
  function scene(f) {
    const sw = Math.sin(f / N * Math.PI * 4);
    shadow(40, 68, 17, SHD);
    SC = 1.28;
    mov(0, 0, -5);
    rz(125 * DEG);
    // 手首を支点に前後へ揺れる
    save();
    mov(0, 0, -15);
    rx(sw * 16 * DEG);
    mov(0, 0, 15);
    hand({
      curl: [0, 1, 1, 0],
      sp: [0.12, 0, 0, -0.16],
      th: [[8.6, -6.6, -1], [-1.6, -10, 3.4]]
    });
    restore();
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return rocksign_iso;
},
function(){
const prayhands_iso = (() => {
  // 祈りの合わせ手　12fps・48コマ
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
  // 手のモデル：指先が+Z、手のひら側が-Y、親指が+X側
  const BEND = [1.4, 1.7, 1.1];
  const FX = [6.3, 2.1, -2.1, -6.3], FL = [16, 18, 16.5, 13], FR = [2.25, 2.35, 2.25, 2.0];
  function finger(x, z0, len, r, curl, sp, sk, tipHex) {
    const c = typeof curl === "number" ? [curl, curl, curl] : curl;
    const seg = [len * 0.43, len * 0.33, len * 0.24];
    let px = x, py = 0, pz = z0, phi = 0, rr = r;
    const joints = [[px, py, pz]];
    for (let j = 0; j < 3; j++) {
      phi += c[j] * BEND[j];
      const dx = Math.sin(sp) * Math.cos(phi), dy = -Math.sin(phi), dz = Math.cos(sp) * Math.cos(phi);
      const nx = px + dx * seg[j], ny = py + dy * seg[j], nz = pz + dz * seg[j];
      const nr = r * (1 - 0.09 * (j + 1));
      cap(px, py, pz, nx, ny, nz, rr, nr, sk);
      px = nx; py = ny; pz = nz; rr = nr;
      joints.push([px, py, pz]);
    }
    if (tipHex) ell(px, py, pz, rr * 0.7, rr * 0.7, rr * 0.7, tipHex);
    return joints;
  }
  // thumb: [[x,y,z],[x,y,z]] 付け根からの2関節位置（絶対座標）
  function thumb(pts, sk, r) {
    const b = [7.2, -0.6, -2.5];
    const rr = r || 2.7;
    cap(b[0], b[1], b[2], pts[0][0], pts[0][1], pts[0][2], rr, rr * 0.92, sk);
    cap(pts[0][0], pts[0][1], pts[0][2], pts[1][0], pts[1][1], pts[1][2], rr * 0.92, rr * 0.78, sk);
  }
  function palm(sk, w, wl) {
    ell(0, 0, 0, w || 8.6, 3.5, 7.6, sk);
    ell(0, 0.2, -7, 6.2, 3.2, 5.5, sk);
    cap(0, 0.3, -9, 0, 0.5, -(wl || 16), 4.6, 4.0, sk);
  }
  // o: {curl:[4], sp:[4], th:[[..],[..]], sk, w}
  function hand(o) {
    const sk = o.sk || SK, curl = o.curl || [0, 0, 0, 0], sp = o.sp || [0, 0, 0, 0];
    palm(sk, o.w);
    const tips = [];
    for (let i = 0; i < 4; i++) tips.push(finger(FX[i], 6.4, FL[i], FR[i], curl[i], sp[i], sk));
    thumb(o.th || [[13, -1, 3], [16, -1.5, 8.5]], sk, o.tr);
    return tips;
  }

  const N = 48;
  function scene(f) {
    const bob = Math.sin(f / N * Math.PI * 2) * 2.2;
    shadow(40, 68, 15, SHD);
    SC = 1.3;
    mov(0, 0, -4 + bob);
    rz(72 * DEG);
    rx(-6 * DEG);
    const o = { curl: [0.04, 0.04, 0.04, 0.04], sp: [0.02, 0, 0, -0.02], th: [[8.6, -1.4, 1], [8.4, -2.2, 6.5]], w: 8 };
    save(); mov(0, 3.6, 0); hand(o); restore();
    save(); rz(180 * DEG); mov(0, 3.6, 0); hand(o); restore();
    const g = bump(f, 28, 10, N);
    if (g > 0.05) {
      const p = scr(0, -1, 31);
      plus(p[0], p[1] - 2, g > 0.6 ? 4 : 2, "#ffffff", "#e8f0ff");
    }
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return prayhands_iso;
},
function(){
const fingerheart_iso = (() => {
  // 指ハート　12fps・48コマ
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
  // 手のモデル：指先が+Z、手のひら側が-Y、親指が+X側
  const BEND = [1.4, 1.7, 1.1];
  const FX = [6.3, 2.1, -2.1, -6.3], FL = [16, 18, 16.5, 13], FR = [2.25, 2.35, 2.25, 2.0];
  function finger(x, z0, len, r, curl, sp, sk, tipHex) {
    const c = typeof curl === "number" ? [curl, curl, curl] : curl;
    const seg = [len * 0.43, len * 0.33, len * 0.24];
    let px = x, py = 0, pz = z0, phi = 0, rr = r;
    const joints = [[px, py, pz]];
    for (let j = 0; j < 3; j++) {
      phi += c[j] * BEND[j];
      const dx = Math.sin(sp) * Math.cos(phi), dy = -Math.sin(phi), dz = Math.cos(sp) * Math.cos(phi);
      const nx = px + dx * seg[j], ny = py + dy * seg[j], nz = pz + dz * seg[j];
      const nr = r * (1 - 0.09 * (j + 1));
      cap(px, py, pz, nx, ny, nz, rr, nr, sk);
      px = nx; py = ny; pz = nz; rr = nr;
      joints.push([px, py, pz]);
    }
    if (tipHex) ell(px, py, pz, rr * 0.7, rr * 0.7, rr * 0.7, tipHex);
    return joints;
  }
  // thumb: [[x,y,z],[x,y,z]] 付け根からの2関節位置（絶対座標）
  function thumb(pts, sk, r) {
    const b = [7.2, -0.6, -2.5];
    const rr = r || 2.7;
    cap(b[0], b[1], b[2], pts[0][0], pts[0][1], pts[0][2], rr, rr * 0.92, sk);
    cap(pts[0][0], pts[0][1], pts[0][2], pts[1][0], pts[1][1], pts[1][2], rr * 0.92, rr * 0.78, sk);
  }
  function palm(sk, w, wl) {
    ell(0, 0, 0, w || 8.6, 3.5, 7.6, sk);
    ell(0, 0.2, -7, 6.2, 3.2, 5.5, sk);
    cap(0, 0.3, -9, 0, 0.5, -(wl || 16), 4.6, 4.0, sk);
  }
  // o: {curl:[4], sp:[4], th:[[..],[..]], sk, w}
  function hand(o) {
    const sk = o.sk || SK, curl = o.curl || [0, 0, 0, 0], sp = o.sp || [0, 0, 0, 0];
    palm(sk, o.w);
    const tips = [];
    for (let i = 0; i < 4; i++) tips.push(finger(FX[i], 6.4, FL[i], FR[i], curl[i], sp[i], sk));
    thumb(o.th || [[13, -1, 3], [16, -1.5, 8.5]], sk, o.tr);
    return tips;
  }

  const N = 48;
  function scene(f) {
    const rub = Math.sin(f / N * Math.PI * 4) * 0.5;
    const pop = bump(f, 16, 12, N);
    shadow(40, 68, 15, SHD);
    SC = 1.25;
    mov(0, 0, -4);
    rz(122 * DEG);
    rx(-6 * DEG);
    palm(SK);
    finger(FX[0], 6.4, 17, FR[0], [0.15, 0.45 + 0.04 * rub, 0.5], 0, SK);
    finger(FX[1], 6.4, FL[1], FR[1], 1, 0, SK);
    finger(FX[2], 6.4, FL[2], FR[2], 1, 0, SK);
    finger(FX[3], 6.4, FL[3], FR[3], 1, 0, SK);
    thumb([[9, -6.4, 1], [6.2 + rub * 0.8, -9.2, 11.5]], SK, 2.7);
    // 指先の上に浮かぶ小さな赤いハート
    save();
    mov(6, -9, 21 + 3 * pop + rub * 0.3);
    rz(0);
    heart3(0.62 + 0.14 * pop, RED);
    restore();
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return fingerheart_iso;
},
function(){
const pinkypromise_iso = (() => {
  // 指切りげんまん　12fps・48コマ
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
    const sw = Math.sin(f / N * Math.PI * 4);
    shadow(40, 68, 20, SHD);
    SC = 1.2;
    mov(0, 0, 4 + sw * 2.0);
    rz(FRONT);
    ry(-sw * 5 * DEG);
    // 握りこぶし（指の節が手前に並び、親指が上に立つ）
    const fist = (s, sk) => {
      ell(0, 0, 0, 9.2, 7.8, 9.0, sk);
      for (const z of [5.6, 0.6, -4.4]) cap(s * -5.2, 6.2, z, s * 5.8, 6.2, z, 2.9, 2.9, sk);
      cap(s * 0.5, 4.2, 6, s * 0.2, 4.6, 19, 3.0, 2.6, sk);
      ell(s * 0.2, 4.6, 19.6, 2.8, 2.4, 2.6, sk);
    };
    save(); mov(-12.5, 0, 3); fist(1, SK); restore();
    save(); mov(12.5, 0, 3); fist(-1, DKN); restore();
    // 下で絡み合う小指
    const hk = sw * 0.8;
    chain([[-7.5, 6.8, -4.4, 2.4], [-2.8, 7.4, -8.6, 2.3], [1.8, 7.6, -9.4, 2.2], [5.0, 7.4, -6.4, 2.1], [5.2, 7.0, -2.8 + hk, 1.9]], SK);
    chain([[7.5, 3.6, -4.4, 2.4], [2.8, 3.4, -6.4, 2.3], [-1.8, 3.4, -5.6, 2.2], [-4.8, 3.6, -2.8, 2.1], [-5.2, 4.0, 0.6 - hk, 1.9]], DKN);
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return pinkypromise_iso;
},
function(){
const fingersnap_iso = (() => {
  // 指パッチン　12fps・48コマ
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
  // 手のモデル：指先が+Z、手のひら側が-Y、親指が+X側
  const BEND = [1.4, 1.7, 1.1];
  const FX = [6.3, 2.1, -2.1, -6.3], FL = [16, 18, 16.5, 13], FR = [2.25, 2.35, 2.25, 2.0];
  function finger(x, z0, len, r, curl, sp, sk, tipHex) {
    const c = typeof curl === "number" ? [curl, curl, curl] : curl;
    const seg = [len * 0.43, len * 0.33, len * 0.24];
    let px = x, py = 0, pz = z0, phi = 0, rr = r;
    const joints = [[px, py, pz]];
    for (let j = 0; j < 3; j++) {
      phi += c[j] * BEND[j];
      const dx = Math.sin(sp) * Math.cos(phi), dy = -Math.sin(phi), dz = Math.cos(sp) * Math.cos(phi);
      const nx = px + dx * seg[j], ny = py + dy * seg[j], nz = pz + dz * seg[j];
      const nr = r * (1 - 0.09 * (j + 1));
      cap(px, py, pz, nx, ny, nz, rr, nr, sk);
      px = nx; py = ny; pz = nz; rr = nr;
      joints.push([px, py, pz]);
    }
    if (tipHex) ell(px, py, pz, rr * 0.7, rr * 0.7, rr * 0.7, tipHex);
    return joints;
  }
  // thumb: [[x,y,z],[x,y,z]] 付け根からの2関節位置（絶対座標）
  function thumb(pts, sk, r) {
    const b = [7.2, -0.6, -2.5];
    const rr = r || 2.7;
    cap(b[0], b[1], b[2], pts[0][0], pts[0][1], pts[0][2], rr, rr * 0.92, sk);
    cap(pts[0][0], pts[0][1], pts[0][2], pts[1][0], pts[1][1], pts[1][2], rr * 0.92, rr * 0.78, sk);
  }
  function palm(sk, w, wl) {
    ell(0, 0, 0, w || 8.6, 3.5, 7.6, sk);
    ell(0, 0.2, -7, 6.2, 3.2, 5.5, sk);
    cap(0, 0.3, -9, 0, 0.5, -(wl || 16), 4.6, 4.0, sk);
  }
  // o: {curl:[4], sp:[4], th:[[..],[..]], sk, w}
  function hand(o) {
    const sk = o.sk || SK, curl = o.curl || [0, 0, 0, 0], sp = o.sp || [0, 0, 0, 0];
    palm(sk, o.w);
    const tips = [];
    for (let i = 0; i < 4; i++) tips.push(finger(FX[i], 6.4, FL[i], FR[i], curl[i], sp[i], sk));
    thumb(o.th || [[13, -1, 3], [16, -1.5, 8.5]], sk, o.tr);
    return tips;
  }

  const N = 48;
  function scene(f) {
    // 0-22 押し合い、23 で弾く、その後ゆっくり戻る
    const snap = f < 22 ? 0 : f < 26 ? 1 : Math.max(0, 1 - (f - 26) / 14);
    const press = f < 22 ? Math.min(1, f / 14) : 0;
    shadow(40, 68, 16, SHD);
    SC = 1.75;
    mov(0, 0, 3);
    rz(112 * DEG);
    rx(-8 * DEG);
    const m = [1.0 - 0.7 * snap, 0.9 - 0.5 * snap, 0.55 - 0.3 * snap];
    palm(SK);
    finger(FX[0], 6.4, FL[0], FR[0], [0.35, 0.5, 0.2], 0.02, SK);
    finger(FX[1], 6.4, FL[1], FR[1], m, 0, SK);
    finger(FX[2], 6.4, FL[2], FR[2], 1, 0, SK);
    finger(FX[3], 6.4, FL[3], FR[3], 1, 0, SK);
    const tx = 2.2 + 3.5 * snap;
    thumb([[9, -4.6, -3.2], [tx + 1.2, -7.2 - snap, -2.2 + snap]], SK, 2.8);
    if (f >= 23 && f < 40) {
      const t = (f - 23) / 16;
      const a = scr(2.1, -6, 0 + 4);
      const R = 4 + t * 12;
      const dirs = [[-0.9, -0.5], [0.1, -1], [0.9, -0.55], [-0.5, 0.2]];
      for (const d of dirs.slice(0, 3)) {
        const x = a[0] + d[0] * R, y = a[1] + d[1] * R;
        if (t < 0.8) { dot(x, y, "#ffc933"); dot(x + 1, y, "#fff08a"); }
        else dot(x, y, "#ffc933");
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
return fingersnap_iso;
},
function(){
const fistbump_iso = (() => {
  // グータッチの拳　12fps・48コマ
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
  // 手のモデル：指先が+Z、手のひら側が-Y、親指が+X側
  const BEND = [1.4, 1.7, 1.1];
  const FX = [6.3, 2.1, -2.1, -6.3], FL = [16, 18, 16.5, 13], FR = [2.25, 2.35, 2.25, 2.0];
  function finger(x, z0, len, r, curl, sp, sk, tipHex) {
    const c = typeof curl === "number" ? [curl, curl, curl] : curl;
    const seg = [len * 0.43, len * 0.33, len * 0.24];
    let px = x, py = 0, pz = z0, phi = 0, rr = r;
    const joints = [[px, py, pz]];
    for (let j = 0; j < 3; j++) {
      phi += c[j] * BEND[j];
      const dx = Math.sin(sp) * Math.cos(phi), dy = -Math.sin(phi), dz = Math.cos(sp) * Math.cos(phi);
      const nx = px + dx * seg[j], ny = py + dy * seg[j], nz = pz + dz * seg[j];
      const nr = r * (1 - 0.09 * (j + 1));
      cap(px, py, pz, nx, ny, nz, rr, nr, sk);
      px = nx; py = ny; pz = nz; rr = nr;
      joints.push([px, py, pz]);
    }
    if (tipHex) ell(px, py, pz, rr * 0.7, rr * 0.7, rr * 0.7, tipHex);
    return joints;
  }
  // thumb: [[x,y,z],[x,y,z]] 付け根からの2関節位置（絶対座標）
  function thumb(pts, sk, r) {
    const b = [7.2, -0.6, -2.5];
    const rr = r || 2.7;
    cap(b[0], b[1], b[2], pts[0][0], pts[0][1], pts[0][2], rr, rr * 0.92, sk);
    cap(pts[0][0], pts[0][1], pts[0][2], pts[1][0], pts[1][1], pts[1][2], rr * 0.92, rr * 0.78, sk);
  }
  function palm(sk, w, wl) {
    ell(0, 0, 0, w || 8.6, 3.5, 7.6, sk);
    ell(0, 0.2, -7, 6.2, 3.2, 5.5, sk);
    cap(0, 0.3, -9, 0, 0.5, -(wl || 16), 4.6, 4.0, sk);
  }
  // o: {curl:[4], sp:[4], th:[[..],[..]], sk, w}
  function hand(o) {
    const sk = o.sk || SK, curl = o.curl || [0, 0, 0, 0], sp = o.sp || [0, 0, 0, 0];
    palm(sk, o.w);
    const tips = [];
    for (let i = 0; i < 4; i++) tips.push(finger(FX[i], 6.4, FL[i], FR[i], curl[i], sp[i], sk));
    thumb(o.th || [[13, -1, 3], [16, -1.5, 8.5]], sk, o.tr);
    return tips;
  }

  const N = 48;
  function scene(f) {
    const a = f < 12 ? f / 12 : f < 18 ? 1 : Math.max(0, 1 - (f - 18) / 22);
    const gx = 0.4 + (1 - a * a) * 6.5;
    const sq = f >= 12 && f < 18 ? 1 : 0;
    shadow(40, 66, 20, SHD);
    SC = 1.04;
    mov(0, 0, 4);
    rz(FRONT);
    // 手の甲を手前にした握りこぶし（ゲンコツ側が中央を向く）
    const fist = (sk) => {
      palm(sk, 8.6, 11);
      for (let i = 0; i < 4; i++) finger(FX[i], 6.4, FL[i], FR[i], 1, 0, sk);
      thumb([[8, -6, -1], [-2, -10.6, 1.5]], sk, 2.8);
    };
    save(); mov(-gx + sq * 0.6, 0, 0); ry(90 * DEG); mov(0, 0, -10.5); fist(SK); restore();
    save(); mov(gx - sq * 0.6, 0, 0); ry(-90 * DEG); mov(0, 0, -10.5); fist(DKN); restore();
    if (f >= 12 && f < 28) {
      const t = (f - 12) / 16, p = scr(0, 0, 5);
      const R = 6 + t * 10, L = 3 * (1 - t) + 1;
      for (const d of [[0, -1], [0, 1], [-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]]) {
        line(p[0] + d[0] * R, p[1] + d[1] * R * 0.8, p[0] + d[0] * (R + L), p[1] + d[1] * (R + L) * 0.8, "#ffffff");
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
return fistbump_iso;
},
function(){
const handheart_iso = (() => {
  // 両手のハート　12fps・48コマ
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
    const pu = bump(f, 14, 12, N) + 0.7 * bump(f, 30, 8, N);
    shadow(40, 68, 15 + pu * 2, SHD);
    SC = 1.55 * (1 + 0.05 * pu);
    mov(0, 0, 14);
    rz(135 * DEG);
    rx(-10 * DEG);
    const pt = (t, s) => [s * 16 * Math.pow(Math.sin(t), 3), 0, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) - 5.5];
    for (const s of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const t = 0.1 + (Math.PI - 0.2) * i / 14, p = pt(t, s);
        pts.push([p[0], 0, p[2], 3.0 + 0.5 * Math.sin(i / 14 * Math.PI) + 0.5 * Math.pow(Math.sin(i / 14 * Math.PI * 4.5), 2)]);
      }
      chain(pts, SK);
      // 指の節（ゆびの付け根の影の線）と爪
      const n1 = pt(0.08, s);
      ell(n1[0] * 0.98, -1.8, n1[2] + 0.4, 1.7, 1.0, 1.4, SK[4]);
    }
    // 下で重なる親指の先
    cap(-2.8, -1.5, -22.6, 2.6, -2.2, -19, 3.4, 3.2, SK);
    cap(2.8, -1.5, -22.6, -2.6, -2.2, -19, 3.4, 3.2, SK);
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return handheart_iso;
},
function(){
const crossedfinger_iso = (() => {
  // 幸運のクロス指　12fps・48コマ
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
  // 手のモデル：指先が+Z、手のひら側が-Y、親指が+X側
  const BEND = [1.4, 1.7, 1.1];
  const FX = [6.3, 2.1, -2.1, -6.3], FL = [16, 18, 16.5, 13], FR = [2.25, 2.35, 2.25, 2.0];
  function finger(x, z0, len, r, curl, sp, sk, tipHex) {
    const c = typeof curl === "number" ? [curl, curl, curl] : curl;
    const seg = [len * 0.43, len * 0.33, len * 0.24];
    let px = x, py = 0, pz = z0, phi = 0, rr = r;
    const joints = [[px, py, pz]];
    for (let j = 0; j < 3; j++) {
      phi += c[j] * BEND[j];
      const dx = Math.sin(sp) * Math.cos(phi), dy = -Math.sin(phi), dz = Math.cos(sp) * Math.cos(phi);
      const nx = px + dx * seg[j], ny = py + dy * seg[j], nz = pz + dz * seg[j];
      const nr = r * (1 - 0.09 * (j + 1));
      cap(px, py, pz, nx, ny, nz, rr, nr, sk);
      px = nx; py = ny; pz = nz; rr = nr;
      joints.push([px, py, pz]);
    }
    if (tipHex) ell(px, py, pz, rr * 0.7, rr * 0.7, rr * 0.7, tipHex);
    return joints;
  }
  // thumb: [[x,y,z],[x,y,z]] 付け根からの2関節位置（絶対座標）
  function thumb(pts, sk, r) {
    const b = [7.2, -0.6, -2.5];
    const rr = r || 2.7;
    cap(b[0], b[1], b[2], pts[0][0], pts[0][1], pts[0][2], rr, rr * 0.92, sk);
    cap(pts[0][0], pts[0][1], pts[0][2], pts[1][0], pts[1][1], pts[1][2], rr * 0.92, rr * 0.78, sk);
  }
  function palm(sk, w, wl) {
    ell(0, 0, 0, w || 8.6, 3.5, 7.6, sk);
    ell(0, 0.2, -7, 6.2, 3.2, 5.5, sk);
    cap(0, 0.3, -9, 0, 0.5, -(wl || 16), 4.6, 4.0, sk);
  }
  // o: {curl:[4], sp:[4], th:[[..],[..]], sk, w}
  function hand(o) {
    const sk = o.sk || SK, curl = o.curl || [0, 0, 0, 0], sp = o.sp || [0, 0, 0, 0];
    palm(sk, o.w);
    const tips = [];
    for (let i = 0; i < 4; i++) tips.push(finger(FX[i], 6.4, FL[i], FR[i], curl[i], sp[i], sk));
    thumb(o.th || [[13, -1, 3], [16, -1.5, 8.5]], sk, o.tr);
    return tips;
  }

  const N = 48;
  function scene(f) {
    const j = Math.sin(f / N * Math.PI * 4) * 0.5;
    shadow(40, 68, 17, SHD);
    SC = 1.2;
    mov(0, 0, -6);
    rz(125 * DEG);
    palm(SK);
    // 人差し指はまっすぐ、中指がその前でくるりと交差
    finger(FX[0], 6.4, 18, FR[0], 0, 0.02, SK);
    chain([[2.1, 0, 6.4, 2.35], [2.6, -2.5, 12.5, 2.3], [5.2, -3.7, 17.5, 2.2], [8.2, -3.4, 21, 2.05], [9.2, -2.4, 24.5 + j * 0.5, 1.9]], SK);
    finger(FX[2], 6.4, FL[2], FR[2], 1, 0, SK);
    finger(FX[3], 6.4, FL[3], FR[3], 1, 0, SK);
    thumb([[8, -6.5, -1], [-0.5, -10.6, 2.6]], SK, 2.7);
    const tip = scr(9.2, -2.4, 24.5);
    const t = bump(f, 26, 14, N);
    if (t > 0.05) plus(tip[0] + 4, tip[1] - 6, t > 0.6 ? 3 : 2, "#ffc933", "#fff08a");
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return crossedfinger_iso;
}
]);
