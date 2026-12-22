window.pixelBatch("3211-iso",[
function(){
const callmehand_iso = (() => {
  // シャカサインの手　12fps・48コマ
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
    const sw = Math.sin(f / N * Math.PI * 4) * bump(f, 24, 22, N);
    shadow(40, 68, 17, SHD);
    SC = 1.25;
    mov(0, 0, -5);
    rz(128 * DEG);
    save();
    mov(0, 0, -15);
    ry(sw * 17 * DEG);
    mov(0, 0, 15);
    hand({
      curl: [1, 1, 1, 0],
      sp: [0, 0, 0, -0.75],
      th: [[14, -1.5, -1], [20, -2.5, 3.5]]
    });
    // 丸めた三本指の上に親指の付け根
    restore();
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return callmehand_iso;
},
function(){
const highfive_iso = (() => {
  // ハイタッチの両手　12fps・48コマ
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
    // 0-10: 近づく / 10-16: ぱちん / 以降ゆっくり離れる
    const a = f < 10 ? f / 10 : f < 16 ? 1 : Math.max(0, 1 - (f - 16) / 24);
    const gx = 9.5 + (1 - a * a) * 6;
    shadow(40, 68, 22, SHD);
    SC = 0.94;
    mov(0, 0, -2);
    rz(FRONT);
    rx(-8 * DEG);
    const o = { curl: [0.05, 0.03, 0.03, 0.06], sp: [0.1, 0.04, -0.04, -0.12], th: [[11.5, -2.5, 1], [15, -3.5, 5.5]], w: 8.4 };
    save(); mov(gx, 0, 0); ry(-(8 + 6 * (1 - a)) * DEG); rz(180 * DEG); hand(o); restore();
    save(); mov(-gx, 0, 0); ry((8 + 6 * (1 - a)) * DEG); rz(180 * DEG); mirX(); hand(o); restore();
    if (f >= 10 && f < 30) {
      const t = (f - 10) / 20, p = scr(0, 0, 33);
      const R = 3 + t * 8;
      const sp = [[-1, -0.5], [0, -1], [1, -0.5], [-0.55, -1.05], [0.55, -1.05]];
      for (const d of sp) {
        const x = p[0] + d[0] * R, y = p[1] + d[1] * R * 0.9;
        dot(x, y, "#ffc933");
        if (t < 0.6) dot(x + 1, y, "#fff08a");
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
return highfive_iso;
},
function(){
const muscleflex_iso = (() => {
  // 力こぶの腕　12fps・48コマ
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
    const fl = bump(f, 16, 12, N);
    shadow(40, 68, 22, SHD);
    SC = 1.15;
    mov(0, 0, 2);
    rz(FRONT);
    // 二の腕（右へ伸びる）と肘
    cap(-14, 0, -12, 24, 0, -12, 6.4, 6.0, SK);
    ell(26, 0, -12, 6, 6, 6, SK);
    // 前腕（上へ）
    cap(-14, 0, -12, -14, 0, 8, 6.6, 5.4, SK);
    // 力こぶ
    const bs = 1 + 0.2 * fl;
    ell(5, 0, -1.5 + 0.8 * fl, 10 * bs, 8.6 * bs, 8.8 * bs, SK);
    const hl = scr(1.5, 9 * bs, 4.5 + 1.2 * fl);
    // 握りこぶし（手の甲が手前、少しこちらへ）
    save();
    mov(-14, 0, 18);
    rz(180 * DEG);
    palm(SK, 8.4 - fl * 0.4);
    for (let i = 0; i < 4; i++) finger(FX[i], 6.4, FL[i], FR[i], 0.98 + 0.04 * fl, 0, SK);
    thumb([[8, -6, -1], [-3, -10.6, 1.5]], SK, 2.8);
    restore();
    // 力こぶの頂の照り
    const g = 0.4 + 0.6 * fl;
    ell(2.4, 6.2, 4.4 + fl, 2.4 * g + 0.4, 1.0, 1.6 * g + 0.4, "#fff0da");
    if (fl > 0.5) { ell(0, 7.2, 6, 1.1, 0.7, 1.1, "#ffffff"); }
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return muscleflex_iso;
},
function(){
const blueeye_iso = (() => {
  // きらめく青い目　12fps・48コマ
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
  const SCLERA = ["#b3bcd6", "#dbe1ef", "#f3f6fc", "#ffffff"];
  const LIDLINE = "#3a1f2a";
  const LID = ["#c8765e", "#e89a80", "#f9bd9b", "#ffdcbc"];
  const almond = hx => { const a = Math.abs(hx); return a >= 1 ? 0 : 0.6 * Math.pow(1 - a * a, 0.6); };
  // 目玉（+Y方向＝手前に向く）。lid: 0=全開 1=閉じ。o: {iris, pup, ir, pr, ox, oz, star, skin}
  function eye(cx, cz, A, H, lid, o) {
    const D = A * 0.46, sk = o.skin || LID, ir = o.ir, ox = o.ox || 0, oz = o.oz || 0;
    const n = o.iris.length;
    ell(cx, 0, cz, A, D, H, SCLERA, (hx, hy, hz, k) => {
      if (hy < 0.02) return -1;
      const e = almond(hx), zu = e * (1 - 2 * lid);
      if (hz > zu || hz < -e) return -1;
      if (hz > zu - 0.07 && lid < 0.9) return LIDLINE;
      const px = hx * A - ox, pz = hz * H - oz, d = Math.hypot(px, pz);
      if (d > ir) return;
      const t = d / ir;
      if (o.star) {
        const s = Math.pow(Math.abs(px) / (ir * 0.8), 0.55) + Math.pow(Math.abs(pz) / (ir * 0.8), 0.55);
        if (s < (o.starScale || 1) && t < 0.8) return GOLD[Math.min(3, Math.floor((1 - s) * 5 + (pz < 0 ? 0 : 1)))];
      }
      if (t < o.pr) return o.pup;
      if (t > 0.9) return o.iris[0];
      const m = (-pz / ir + 1) / 2 + (t < 0.72 ? 0.3 : 0);
      return o.iris[Math.max(1, Math.min(n - 1, Math.floor(m * (n - 1) + 0.5)))];
    });
    ell(cx, 0, cz, A * 1.07, D * 1.16, H * 1.1, sk, (hx, hy, hz, k) => {
      if (hy < 0.02) return -1;
      const e = almond(hx * 1.05), zu = e * (1 - 2 * lid);
      if (hz > zu && hz < e + 0.17) return hz < zu + 0.07 ? LIDLINE : undefined;
      if (hz < -e && hz > -e - 0.14) return undefined;
      return -1;
    });
  }
  // まつ毛（上まぶたの縁から外側へ）
  function lashes(cx, cz, A, H, lid, len, hex) {
    if (lid > 0.6) return;
    for (let i = -3; i <= 3; i++) {
      const u = i / 3, hx = u * 0.84, e = almond(hx);
      const z = cz + e * (1 - 2 * lid) * H * 1.1 + 0.6;
      const a = scr(cx + hx * A, A * 0.46 * Math.sqrt(Math.max(0.05, 1 - hx * hx)) * 1.1, z);
      const L = len * (1 - 0.35 * Math.abs(u));
      line(a[0], a[1], a[0] + u * L * 0.95 - 0.2, a[1] - L, hex || INK);
    }
  }
  // 目玉表面の白いきらめき（目玉の中心基準の位置）
  function glint3(cx, cz, A, H, x, z, r, hex) {
    const u = x / A, v = z / H, y = A * 0.46 * Math.sqrt(Math.max(0.02, 1 - u * u - v * v)) + 0.4;
    ell(cx + x, y, cz + z, r, r * 0.55, r * 1.05, hex);
  }

  const N = 48;
  function scene(f) {
    const lid = Math.min(1, bump(f, 31, 4.5, N) * 1.25);
    const tw = bump(f, 14, 9, N);
    shadow(40, 70, 20, SHD);
    SC = 1.12;
    mov(0, 0, 8);
    rz(FRONT);
    rx(-6 * DEG);
    const A = 27, H = 24;
    const o = { iris: ["#12307e", "#2f6fd0", "#5aa6f0", "#a9dcff"], pup: "#101a52", ir: 11, pr: 0.42, ox: 0, oz: -0.5 };
    eye(0, 0, A, H, lid, o);
    if (lid < 0.5) {
      glint3(0, 0, A, H, -4.2, 4.6, 2.5 + 0.9 * tw, "#ffffff");
      glint3(0, 0, A, H, 3.8, -4.2, 1.3, "#ffffff");
      if (tw > 0.35) { const p = scr(-4.2, 9, 4.6); plus(p[0] - 5, p[1] - 5, tw > 0.75 ? 3 : 2, "#ffffff", "#a9dcff"); }
    }
    lashes(0, 0, A, H, lid, 6.5);
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return blueeye_iso;
},
function(){
const winkeye_iso = (() => {
  // ウィンクする両目　12fps・48コマ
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
  const SCLERA = ["#b3bcd6", "#dbe1ef", "#f3f6fc", "#ffffff"];
  const LIDLINE = "#3a1f2a";
  const LID = ["#c8765e", "#e89a80", "#f9bd9b", "#ffdcbc"];
  const almond = hx => { const a = Math.abs(hx); return a >= 1 ? 0 : 0.6 * Math.pow(1 - a * a, 0.6); };
  // 目玉（+Y方向＝手前に向く）。lid: 0=全開 1=閉じ。o: {iris, pup, ir, pr, ox, oz, star, skin}
  function eye(cx, cz, A, H, lid, o) {
    const D = A * 0.46, sk = o.skin || LID, ir = o.ir, ox = o.ox || 0, oz = o.oz || 0;
    const n = o.iris.length;
    ell(cx, 0, cz, A, D, H, SCLERA, (hx, hy, hz, k) => {
      if (hy < 0.02) return -1;
      const e = almond(hx), zu = e * (1 - 2 * lid);
      if (hz > zu || hz < -e) return -1;
      if (hz > zu - 0.07 && lid < 0.9) return LIDLINE;
      const px = hx * A - ox, pz = hz * H - oz, d = Math.hypot(px, pz);
      if (d > ir) return;
      const t = d / ir;
      if (o.star) {
        const s = Math.pow(Math.abs(px) / (ir * 0.8), 0.55) + Math.pow(Math.abs(pz) / (ir * 0.8), 0.55);
        if (s < (o.starScale || 1) && t < 0.8) return GOLD[Math.min(3, Math.floor((1 - s) * 5 + (pz < 0 ? 0 : 1)))];
      }
      if (t < o.pr) return o.pup;
      if (t > 0.9) return o.iris[0];
      const m = (-pz / ir + 1) / 2 + (t < 0.72 ? 0.3 : 0);
      return o.iris[Math.max(1, Math.min(n - 1, Math.floor(m * (n - 1) + 0.5)))];
    });
    ell(cx, 0, cz, A * 1.07, D * 1.16, H * 1.1, sk, (hx, hy, hz, k) => {
      if (hy < 0.02) return -1;
      const e = almond(hx * 1.05), zu = e * (1 - 2 * lid);
      if (hz > zu && hz < e + 0.17) return hz < zu + 0.07 ? LIDLINE : undefined;
      if (hz < -e && hz > -e - 0.14) return undefined;
      return -1;
    });
  }
  // まつ毛（上まぶたの縁から外側へ）
  function lashes(cx, cz, A, H, lid, len, hex) {
    if (lid > 0.6) return;
    for (let i = -3; i <= 3; i++) {
      const u = i / 3, hx = u * 0.84, e = almond(hx);
      const z = cz + e * (1 - 2 * lid) * H * 1.1 + 0.6;
      const a = scr(cx + hx * A, A * 0.46 * Math.sqrt(Math.max(0.05, 1 - hx * hx)) * 1.1, z);
      const L = len * (1 - 0.35 * Math.abs(u));
      line(a[0], a[1], a[0] + u * L * 0.95 - 0.2, a[1] - L, hex || INK);
    }
  }
  // 目玉表面の白いきらめき（目玉の中心基準の位置）
  function glint3(cx, cz, A, H, x, z, r, hex) {
    const u = x / A, v = z / H, y = A * 0.46 * Math.sqrt(Math.max(0.02, 1 - u * u - v * v)) + 0.4;
    ell(cx + x, y, cz + z, r, r * 0.55, r * 1.05, hex);
  }

  const N = 48;
  function scene(f) {
    const lr = f < 24 ? 1 : f < 28 ? 1 - (f - 24) / 4 : f < 34 ? 0 : f < 38 ? (f - 34) / 4 : 1;
    const tw = bump(f, 30, 8, N);
    shadow(40, 66, 22, SHD);
    SC = 1.0;
    mov(0, 0, 4);
    rz(FRONT);
    rx(-6 * DEG);
    const A = 16, H = 22, X = 17;
    const IR = ["#3a1f14", "#6e4226", "#a8703a", "#e0a478"];
    // 左目：開いた茶色の瞳
    eye(-X, 0, A, H, 0, { iris: IR, pup: "#1b0f12", ir: 8.6, pr: 0.42, ox: 0.5, oz: -0.5 });
    glint3(-X, 0, A, H, -2.6, 3.8, 2.1 + 0.8 * tw, "#ffffff");
    glint3(-X, 0, A, H, 3.2, -3.2, 1.1, "#ffffff");
    lashes(-X, 0, A, H, 0, 5.2);
    // 右目：ウィンク（閉じた弓なりのまぶた）
    eye(X, 0, A, H, lr, { iris: IR, pup: "#1b0f12", ir: 8.6, pr: 0.42, ox: 0.5, oz: -0.5 });
    if (lr < 0.5) {
      glint3(X, 0, A, H, -2.6, 3.8, 2.1, "#ffffff");
      glint3(X, 0, A, H, 3.2, -3.2, 1.1, "#ffffff");
      lashes(X, 0, A, H, lr, 5.2);
    } else {
      const pts = [];
      for (let i = -6; i <= 6; i++) { const u = i / 6; pts.push([X + u * A * 0.9, 9.9 - 4.2 * u * u, -2.8 + 6.2 * (1 - u * u), 1.3]); }
      chain(pts, "#3a1f2a");
      for (const u of [-0.75, -0.4, 0, 0.4, 0.75]) { const p = scr(X + u * A * 0.9, 9.6 - 4 * u * u, 3.2 - 6 * u * u); line(p[0], p[1], p[0] + u * 3.2, p[1] - 3.6, INK); }
    }
    if (tw > 0.3) { const p = scr(-X + 6, 9, 8); plus(p[0], p[1] - 3, tw > 0.7 ? 3 : 2, "#ffffff", "#ffe45e"); }
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return winkeye_iso;
},
function(){
const starryeyes_iso = (() => {
  // 星が輝く両目　12fps・48コマ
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
  const SCLERA = ["#b3bcd6", "#dbe1ef", "#f3f6fc", "#ffffff"];
  const LIDLINE = "#3a1f2a";
  const LID = ["#c8765e", "#e89a80", "#f9bd9b", "#ffdcbc"];
  const almond = hx => { const a = Math.abs(hx); return a >= 1 ? 0 : 0.6 * Math.pow(1 - a * a, 0.6); };
  // 目玉（+Y方向＝手前に向く）。lid: 0=全開 1=閉じ。o: {iris, pup, ir, pr, ox, oz, star, skin}
  function eye(cx, cz, A, H, lid, o) {
    const D = A * 0.46, sk = o.skin || LID, ir = o.ir, ox = o.ox || 0, oz = o.oz || 0;
    const n = o.iris.length;
    ell(cx, 0, cz, A, D, H, SCLERA, (hx, hy, hz, k) => {
      if (hy < 0.02) return -1;
      const e = almond(hx), zu = e * (1 - 2 * lid);
      if (hz > zu || hz < -e) return -1;
      if (hz > zu - 0.07 && lid < 0.9) return LIDLINE;
      const px = hx * A - ox, pz = hz * H - oz, d = Math.hypot(px, pz);
      if (d > ir) return;
      const t = d / ir;
      if (o.star) {
        const s = Math.pow(Math.abs(px) / (ir * 0.8), 0.55) + Math.pow(Math.abs(pz) / (ir * 0.8), 0.55);
        if (s < (o.starScale || 1) && t < 0.8) return GOLD[Math.min(3, Math.floor((1 - s) * 5 + (pz < 0 ? 0 : 1)))];
      }
      if (t < o.pr) return o.pup;
      if (t > 0.9) return o.iris[0];
      const m = (-pz / ir + 1) / 2 + (t < 0.72 ? 0.3 : 0);
      return o.iris[Math.max(1, Math.min(n - 1, Math.floor(m * (n - 1) + 0.5)))];
    });
    ell(cx, 0, cz, A * 1.07, D * 1.16, H * 1.1, sk, (hx, hy, hz, k) => {
      if (hy < 0.02) return -1;
      const e = almond(hx * 1.05), zu = e * (1 - 2 * lid);
      if (hz > zu && hz < e + 0.17) return hz < zu + 0.07 ? LIDLINE : undefined;
      if (hz < -e && hz > -e - 0.14) return undefined;
      return -1;
    });
  }
  // まつ毛（上まぶたの縁から外側へ）
  function lashes(cx, cz, A, H, lid, len, hex) {
    if (lid > 0.6) return;
    for (let i = -3; i <= 3; i++) {
      const u = i / 3, hx = u * 0.84, e = almond(hx);
      const z = cz + e * (1 - 2 * lid) * H * 1.1 + 0.6;
      const a = scr(cx + hx * A, A * 0.46 * Math.sqrt(Math.max(0.05, 1 - hx * hx)) * 1.1, z);
      const L = len * (1 - 0.35 * Math.abs(u));
      line(a[0], a[1], a[0] + u * L * 0.95 - 0.2, a[1] - L, hex || INK);
    }
  }
  // 目玉表面の白いきらめき（目玉の中心基準の位置）
  function glint3(cx, cz, A, H, x, z, r, hex) {
    const u = x / A, v = z / H, y = A * 0.46 * Math.sqrt(Math.max(0.02, 1 - u * u - v * v)) + 0.4;
    ell(cx + x, y, cz + z, r, r * 0.55, r * 1.05, hex);
  }

  const N = 48;
  function scene(f) {
    const pu = 1 + 0.18 * Math.sin(f / N * Math.PI * 4);
    const tw = bump(f, 12, 6, N) + bump(f, 36, 6, N);
    shadow(40, 70, 22, SHD);
    SC = 1.0;
    mov(0, 0, 6);
    rz(FRONT);
    rx(-6 * DEG);
    const A = 16, H = 22, X = 17;
    for (const s of [-1, 1]) {
      eye(s * X, 0, A, H, 0, { iris: ["#0c1244", "#1c2f80", "#2a4cb0", "#4a76d8"], pup: "#0c1244", ir: 12.6, pr: 0.05, ox: 0, oz: 0, star: true, starScale: pu });
      glint3(s * X, 0, A, H, -5.6, 6.6, 2.2, "#ffffff");
      glint3(s * X, 0, A, H, 5.4, -6, 1.3, "#ffffff");
      lashes(s * X, 0, A, H, 0, 5.2);
    }
    const p = scr(X - 8, 10, 8);
    if (tw > 0.2) plus(p[0] + 4, p[1] - 8, tw > 0.7 ? 3 : 2, "#ffffff", "#ffe45e");
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return starryeyes_iso;
},
function(){
const tongueout_iso = (() => {
  // あっかんべーの舌　12fps・48コマ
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
    const e = f < 14 ? 1 : f < 24 ? 1 - (f - 14) / 10 * 0.82 : f < 30 ? 0.18 : f < 38 ? 0.18 + (f - 30) / 8 * 0.82 : 1;
    const wig = Math.sin(f / N * Math.PI * 4) * 2.6 * e;
    shadow(40, 70, 20, SHD);
    SC = 1.12;
    mov(0, 0, 10);
    rz(FRONT);
    rx(-12 * DEG);
    const LIP = ["#6a0f25", "#a3162f", "#d52a3a", "#f2494c", "#ff8176"];
    // 口の中
    ell(0, -1.5, 0, 17, 5, 12.5, "#2a0612");
    // 上の歯
    ell(0, 2.2, 7.2, 11, 2.2, 3.4, ["#aab4d0", "#dfe6f4", "#ffffff"]);
    // 唇（輪）
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const r = 3.6 + (s < 0 ? 0.9 : 0);
      ell(c * 18.4, 1.5, s * 13.6, r, r, r, LIP);
    }
    // 舌
    const pts = [[0, -1.5, 3, 7.6], [wig * 0.2, 4 * e + 0.5, -2 * e + 1, 8.4], [wig * 0.55, 8 * e, -7 * e - 1, 8.8], [wig, 11 * e + 1, -11.5 * e - 2, 8.2]];
    chain(pts, ["#b8365f", "#e0587f", "#ff80a0", "#ffb3c6"]);
    const tp = pts[3];
    ell(tp[0] + 0.5, tp[1] + 0.5, tp[2] - 2.2, 6.4, 5.6, 5.4, ["#b8365f", "#e0587f", "#ff80a0", "#ffb3c6"]);
    ell(tp[0] - 1.2, tp[1] + 3.2, tp[2] + 1, 0.9, 1.2, 5.2, "#c4456b");
    ell(0, 4, 8.4, 7, 1.4, 1.0, "#ffb3c6");
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return tongueout_iso;
},
function(){
const curlymustache_iso = (() => {
  // 立派なカイゼルひげ　12fps・48コマ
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
    const tw = bump(f, 14, 5, N) + bump(f, 30, 5, N);
    const bob = Math.sin(f / N * Math.PI * 2) * 0.8;
    shadow(40, 68, 22, SHD);
    SC = 0.98;
    mov(0, 0, 10 + bob);
    rz(FRONT);
    rx(-8 * DEG);
    const HAIR = ["#2a160e", "#4a2a18", "#6e4226", "#9a6a3c", "#c0925a"];
    ell(0, 0, 0, 8, 6.4, 6.6, HAIR);
    for (const s of [-1, 1]) {
      const pts = [[s * 3, 0, -0.5, 5.4], [s * 8, 0.3, -3.2, 5.4], [s * 14, 0.2, -6, 5.2], [s * 19.5, 0, -7.6, 4.6], [s * 24, 0, -6.6, 4.0]];
      // 先端のカール（先がぴくっと跳ねる）
      const cx = 24, cz = 0.4, R0 = 7;
      const end = 4.4 + 0.22 * tw;
      const n = 11;
      for (let i = 1; i <= n; i++) {
        const u = i / n, th = -Math.PI / 2 + u * end, R = R0 * (1 - 0.5 * u);
        pts.push([s * (cx + R * Math.cos(th)), 0, cz + R * Math.sin(th), 4.0 - 2.5 * u]);
      }
      chain(pts, HAIR);
    }
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return curlymustache_iso;
},
function(){
const longbeard_iso = (() => {
  // ふさふさの白ひげ　12fps・48コマ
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
    SC = 1.12;
    mov(0, 0, 14);
    rz(FRONT);
    const W = ["#8d95b3", "#c4cadf", "#e9edf7", "#ffffff"];
    ell(0, -1, 8, 18, 7, 6.5, W);
    // 毛束（中央ほど長く、先は中央へ寄って尖る）
    const locks = [[-15, 27, -3], [-8, 38, 2], [0, 50, 4], [8, 38, 2], [15, 27, -3], [-4, 44, -3], [4, 44, -3]];
    for (const [x0, len, y0] of locks) {
      const sw = (k) => Math.sin(ph + x0 * 0.11 + k * 0.8) * (0.6 + k * 1.0);
      const z0 = 10 - Math.abs(x0) * 0.12;
      chain([[x0, y0, z0, 6.2], [x0 * 0.92 + sw(0.5), y0, z0 - len * 0.35, 6.0], [x0 * 0.68 + sw(1.4), y0, z0 - len * 0.7, 4.2], [x0 * 0.3 + sw(2.4), y0, z0 - len, 1.0]], W);
    }
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return longbeard_iso;
},
function(){
const catmouth_iso = (() => {
  // にっこり猫口　12fps・48コマ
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
    const up = bump(f, 22, 14, N);
    const bob = Math.sin(f / N * Math.PI * 2) * 0.9;
    shadow(40, 68, 20, SHD);
    SC = 1.35;
    mov(0, 0, 3 + bob);
    rz(FRONT);
    rx(-12 * DEG);
    const PK = ["#b8365f", "#e0587f", "#ff80a0", "#ffb3c6"];
    const k = 3.2 * up;
    const P = [[-19, 0, 4.5 + k], [-15, 0.6, -1.2], [-10, 0.6, -4.8], [-5, 0.6, -1.8], [0, 0.3, 3.8 - 0.8 * up], [5, 0.6, -1.8], [10, 0.6, -4.8], [15, 0.6, -1.2], [19, 0, 4.5 + k]];
    const pts = [];
    // なめらかにつなぐ（カトマル・ロム）
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      for (let t = 0; t < 1; t += 0.25) {
        const q = [0, 1, 2].map(c => 0.5 * ((2 * p1[c]) + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t * t * t));
        pts.push([q[0], q[1], q[2], 2.9]);
      }
    }
    pts.push([19, 0, 4.5 + k, 2.9]);
    chain(pts, PK);
    // ちらりとのぞく白い八重歯
    const g = Math.max(0, Math.min(1, (up - 0.25) * 2));
    if (g > 0) ell(-10, 2.6, -7.6 - 1.2 * g, 2.0, 1.6, 1.6 + 3 * g, ["#c9cfdf", "#ffffff"]);
  }

  return function(frame = 0) {
    reset();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return catmouth_iso;
}
]);
