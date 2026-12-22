window.pixelBatch("3281-iso",[
function(){
const elfspiritist_iso = (() => {
  // エルフの精霊術師　12fps・48コマ
  const S = 80, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(NN), cb = new Uint32Array(NN), db = new Uint32Array(NN), ib = new Int16Array(NN);
  const OUT = 0xff24141c;
  // 2:1 isometric camera (yaw 45, pitch 30). x = forward(right-down), y = left, z = up
  const RX = 0.70711, RY = -0.70711;
  const VX = 0.61237, VY = 0.61237, VZ = 0.5;
  const UX = -0.35355, UY = -0.35355, UZ = 0.86603;
  const LX = 0.102, LY = 0.530, LZ = 0.841;
  let SCL = 1.28, CX = 40, CY = 70;
  const prims = [], sparks = [];

  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function mix(a, b, k) { return a + (b - a) * k; }
  const matCache = {};
  function mat(hex) {
    if (matCache[hex]) return matCache[hex];
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const c = (f, sh, sk, wh) => pack(
      Math.min(255, mix(r * f, sh[0], sk) * (1 - wh) + 255 * wh),
      Math.min(255, mix(g * f, sh[1], sk) * (1 - wh) + 246 * wh),
      Math.min(255, mix(b * f, sh[2], sk) * (1 - wh) + 224 * wh));
    const dk = [28, 22, 58];
    return matCache[hex] = [c(0.55, dk, 0.22, 0), c(0.78, dk, 0.06, 0), c(1, dk, 0, 0), c(1.1, dk, 0, 0.3)];
  }
  function flat(hex) {
    const n = parseInt(hex.slice(1), 16), v = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    return [v, v, v, v];
  }
  function rot(ax, ay, az) {
    const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
    return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const YC = Math.cos(0.4), YS = Math.sin(0.4);
  function add(t, x, y, z, m, sx, sy, sz, p0, p1, p2, mt, pat) {
    const q = [YC * m[0] - YS * m[3], YC * m[1] - YS * m[4], YC * m[2] - YS * m[5], YS * m[0] + YC * m[3], YS * m[1] + YC * m[4], YS * m[2] + YC * m[5], m[6], m[7], m[8]];
    prims.push({ t, x: YC * x - YS * y, y: YS * x + YC * y, z, m: q, sx, sy, sz, p0, p1, p2, mt, pat, id: prims.length + 1 });
  }
  function E(x, y, z, rx, ry, rz, mt, r, pat) { add(0, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, rx, ry, rz, 0, 0, 0, mt, pat); }
  function Bx(x, y, z, hx, hy, hz, mt, r, pat) { add(1, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, hx, hy, hz, 0, 0, 0, mt, pat); }
  function Cp(x0, y0, z0, x1, y1, z1, r, mt, pat) {
    let ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(az) > 0.95) { hx = 1; hz = 0; }
    let ux = hy * az - hz * ay, uy = hz * ax - hx * az, uz = hx * ay - hy * ax;
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    add(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, [ux, vx, ax, uy, vy, ay, uz, vz, az], 1, 1, 1, L / 2, r, 0, mt, pat);
  }
  // frustum along local z: r0 bottom radius, r1 top radius, h half height, ky y/x ratio
  function Fr(x, y, z, r0, r1, h, ky, mt, r, pat) {
    add(3, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, 1, ky, 1, r0, r1, h, mt, pat);
  }
  function spk(x, y, z, c) {
    const xx = YC * x - YS * y; y = YS * x + YC * y; x = xx;
    sparks.push([Math.round(CX + SCL * (x * RX + y * RY)), Math.round(CY - SCL * (x * UX + y * UY + z * UZ)), c]);
  }

  let HW = 0, HX = 0, HY = 0, HZ = 0;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    const t = p.t;
    if (t === 0) {
      const a = dx * dx + dy * dy + dz * dz, b = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - 1;
      const D = b * b - a * c;
      if (D <= 0) return false;
      HW = (-b + Math.sqrt(D)) / a; HX = ox + HW * dx; HY = oy + HW * dy; HZ = oz + HW * dz;
      return true;
    }
    if (t === 1) {
      let lo = -1e9, hi = 1e9, ax = 0, sg = 1;
      if (Math.abs(dx) < 1e-9) { if (Math.abs(ox) > 1) return false; } else {
        let a = (-1 - ox) / dx, b = (1 - ox) / dx; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 0; sg = dx > 0 ? 1 : -1; }
      }
      if (Math.abs(dy) < 1e-9) { if (Math.abs(oy) > 1) return false; } else {
        let a = (-1 - oy) / dy, b = (1 - oy) / dy; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 1; sg = dy > 0 ? 1 : -1; }
      }
      if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > 1) return false; } else {
        let a = (-1 - oz) / dz, b = (1 - oz) / dz; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 2; sg = dz > 0 ? 1 : -1; }
      }
      if (lo > hi) return false;
      HW = hi; HX = ax === 0 ? sg : 0; HY = ax === 1 ? sg : 0; HZ = ax === 2 ? sg : 0;
      return true;
    }
    if (t === 2) {
      const hl = p.p0, r = p.p1;
      let best = -1e18, nx = 0, ny = 0, nz = 0;
      const A = dx * dx + dy * dy;
      if (A > 1e-9) {
        const b = ox * dx + oy * dy, c = ox * ox + oy * oy - r * r, D = b * b - A * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / A, z = oz + w * dz;
          if (z >= -hl && z <= hl) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = 0; }
        }
      }
      for (let k = 0; k < 2; k++) {
        const s = k ? -hl : hl, ez = oz - s;
        const a = A + dz * dz, b = ox * dx + oy * dy + ez * dz, c = ox * ox + oy * oy + ez * ez - r * r, D = b * b - a * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / a, z = oz + w * dz;
          if ((k ? z <= -hl : z >= hl) && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = z - s; }
        }
      }
      if (best < -1e17) return false;
      HW = best; HX = nx; HY = ny; HZ = nz;
      return true;
    }
    // frustum
    const r0 = p.p0, r1 = p.p1, h = p.p2, rm = (r0 + r1) / 2, dr = (r1 - r0) / (2 * h);
    let best = -1e18, nx = 0, ny = 0, nz = 0;
    {
      const A = dx * dx + dy * dy - dr * dr * dz * dz, rr = rm + dr * oz;
      const B = ox * dx + oy * dy - dr * dz * rr, C = ox * ox + oy * oy - rr * rr;
      let w1 = 0, w2 = 0, n = 0;
      if (Math.abs(A) < 1e-9) { if (Math.abs(B) > 1e-9) { w1 = -C / (2 * B); n = 1; } } else {
        const D = B * B - A * C;
        if (D > 0) { const q = Math.sqrt(D); w1 = (-B + q) / A; w2 = (-B - q) / A; n = 2; }
      }
      for (let k = 0; k < n; k++) {
        const w = k ? w2 : w1, z = oz + w * dz, rz = rm + dr * z;
        if (z >= -h && z <= h && rz >= 0 && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = -dr * rz; }
      }
    }
    if (Math.abs(dz) > 1e-9) {
      for (let k = 0; k < 2; k++) {
        const zz = k ? -h : h, w = (zz - oz) / dz, x = ox + w * dx, y = oy + w * dy, rc = k ? r0 : r1;
        if (x * x + y * y <= rc * rc && w > best) { best = w; nx = 0; ny = 0; nz = k ? -1 : 1; }
      }
    }
    if (best < -1e17) return false;
    HW = best; HX = nx; HY = ny; HZ = nz;
    return true;
  }

  function render() {
    zb.fill(-1e9); cb.fill(0); db.fill(0); ib.fill(0);
    const inv = 1 / SCL;
    for (const p of prims) {
      const m = p.m, ex = p.sx, ey = p.sy, ez = p.sz;
      // local half extents of bounding box
      let hx, hy, hz;
      if (p.t === 2) { hx = hy = p.p1; hz = p.p0 + p.p1; }
      else if (p.t === 3) { hx = Math.max(p.p0, p.p1); hy = hx * ey; hz = p.p2; }
      else { hx = ex; hy = ey; hz = ez; }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const a = k & 1 ? hx : -hx, b = k & 2 ? hy : -hy, c = k & 4 ? hz : -hz;
        const wx = m[0] * a + m[1] * b + m[2] * c, wy = m[3] * a + m[4] * b + m[5] * c, wz = m[6] * a + m[7] * b + m[8] * c;
        const sx = CX + SCL * ((p.x + wx) * RX + (p.y + wy) * RY), sy = CY - SCL * ((p.x + wx) * UX + (p.y + wy) * UY + (p.z + wz) * UZ);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      x0 = Math.max(0, Math.floor(x0) - 1); x1 = Math.min(S - 1, Math.ceil(x1) + 1);
      y0 = Math.max(0, Math.floor(y0) - 1); y1 = Math.min(S - 1, Math.ceil(y1) + 1);
      // local-space ray setup (scaled space)
      const tx = (a, b, c) => [(m[0] * a + m[3] * b + m[6] * c) / ex, (m[1] * a + m[4] * b + m[7] * c) / ey, (m[2] * a + m[5] * b + m[8] * c) / ez];
      const l0 = tx(-p.x, -p.y, -p.z), lu = tx(RX, RY, 0), lv = tx(UX, UY, UZ), ld = tx(VX, VY, VZ);
      const ramp = p.mt;
      for (let py = y0; py <= y1; py++) {
        const v = (CY - py - 0.5) * inv;
        for (let px = x0; px <= x1; px++) {
          const u = (px + 0.5 - CX) * inv;
          const ox = l0[0] + u * lu[0] + v * lv[0], oy = l0[1] + u * lu[1] + v * lv[1], oz = l0[2] + u * lu[2] + v * lv[2];
          if (!hit(p, ox, oy, oz, ld[0], ld[1], ld[2])) continue;
          const i = py * S + px;
          if (HW <= zb[i]) continue;
          // normal: scaled-space normal / scale -> world
          let nx = HX / ex, ny = HY / ey, nz = HZ / ez;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          const nl = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          const q = 0.28 + 0.72 * (nl > 0 ? nl : 0);
          let rp = ramp;
          if (p.pat) {
            const o2 = p.pat(u * RX + v * UX + HW * VX, u * RY + v * UY + HW * VY, v * UZ + HW * VZ);
            if (o2) rp = o2;
          }
          zb[i] = HW; cb[i] = rp[q < 0.34 ? 0 : q < 0.6 ? 1 : q < 0.9 ? 2 : 3]; db[i] = rp[0]; ib[i] = p.id;
        }
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (cb[i]) {
          let c = cb[i];
          const z = zb[i], id = ib[i];
          if ((x > 0 && cb[i - 1] && ib[i - 1] !== id && zb[i - 1] - z > 3.5) || (x < S - 1 && cb[i + 1] && ib[i + 1] !== id && zb[i + 1] - z > 3.5) ||
              (y > 0 && cb[i - S] && ib[i - S] !== id && zb[i - S] - z > 3.5) || (y < S - 1 && cb[i + S] && ib[i + S] !== id && zb[i + S] - z > 3.5)) c = db[i];
          data[i] = c;
        } else if ((x > 0 && cb[i - 1]) || (x < S - 1 && cb[i + 1]) || (y > 0 && cb[i - S]) || (y < S - 1 && cb[i + S])) data[i] = OUT;
        else data[i] = 0;
      }
    }
    for (const s of sparks) if (s[0] > 0 && s[0] < S - 1 && s[1] > 0 && s[1] < S - 1) data[s[1] * S + s[0]] = s[2];
    ctx.putImageData(img, 0, 0);
  }

  // humanoid rig (facing +x). returns head centre and joint info
  const SK = mat("#eba87e"), INK = flat("#251728");
  function person(o) {
    const drop = o.drop || 0, dz = (o.bob || 0) - drop, tw = o.tw || 1, hs = o.hs || 1, hipz = 13 - drop;
    const sk = o.sk || SK, cl = o.cl, sl = o.sl || cl, gl = o.gl || sk;
    const sx = o.sx || 0, sy = o.sy || 0; // upper body lean offset
    if (!o.noLegs) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1, st = k ? (o.stR || 0) : (o.stL || 0), lf = k ? (o.lfR || 0) : (o.lfL || 0);
        Cp(0.3, s * 3.4, hipz, 0.5 + st, s * 3.6, 3.2 + lf, 2.5, o.ps);
        E(2.2 + st, s * 3.6, 2.1 + lf, 4.6, 2.9, 2.3, o.bt);
      }
    }
    if (!o.noTorso) E(sx, sy, 21 + dz, 5.4 * tw, 6.6 * tw, 7.5, cl);
    const hL = o.hL || [0.6, 8.4, 14.5 + dz], hR = o.hR || [0.6, -8.4, 14.5 + dz];
    const shz = 26 + dz;
    if (!o.noArms) {
      Cp(sx, 6.6 * tw + sy, shz, hL[0], hL[1], hL[2], 2.2, sl);
      Cp(sx, -6.6 * tw + sy, shz, hR[0], hR[1], hR[2], 2.2, sl);
      E(hL[0], hL[1], hL[2], 2.4, 2.4, 2.4, gl);
      E(hR[0], hR[1], hR[2], 2.4, 2.4, 2.4, gl);
    }
    const hx = 0.8 + sx, hy = sy, hz = 36.8 + dz;
    E(hx, hy, hz, 8.2 * hs, 8 * hs, 7.8 * hs, sk);
    const bl = o.blink || 0;
    if (!o.noEyes) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1;
        E(hx + 7.7 * hs, hy + s * 3.4 * hs, hz + 0.6, 1.2, 1.2, bl ? 0.5 : 2, INK);
      }
    }
    if (!o.noEyes) E(hx + 8.3 * hs, hy, hz - 1.4, 1.4, 1.4, 1.4, sk);
    return [hx, hy, hz];
  }
  const sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  // wavy trailing strip (scarf / feather / tail)
  function tail(x, y, z, n, dx, dy, dz, amp, T, ph, r0, r1, m0, m1) {
    let px = x, py = y, pz = z;
    for (let k = 0; k < n; k++) {
      const p = T - k * ph, g = (k + 1) / n;
      const nx = px + dx, ny = py + dy + amp * g * sin(p), nz = pz + dz + amp * 0.6 * g * cos(p);
      Cp(px, py, pz, nx, ny, nz, r0 + (r1 - r0) * g, k % 2 ? (m1 || m0) : m0);
      px = nx; py = ny; pz = nz;
    }
  }
  // ring of small balls in a plane spanned by unit vectors u and v
  function ring(cx, cy, cz, u, v, r, n, ph, rad, mt) {
    for (let k = 0; k < n; k++) {
      const a = ph + k / n * TAU, c = cos(a) * r, s = sin(a) * r;
      E(cx + u[0] * c + v[0] * s, cy + u[1] * c + v[1] * s, cz + u[2] * c + v[2] * s, rad, rad, rad, mt);
    }
  }

  const N = 48;
  const GR = mat("#2f9a5c"), GR2 = mat("#1f6b45"), GD = mat("#f0b429"), SL = mat("#d2dae8"), SL2 = mat("#a9b4cb"), PSK = mat("#ffd2a6"), WG = mat("#f4f7fc");
  const SP = flat("#b8f5b0"), SP2 = flat("#f4fff0");
  function scene(t) {
    const T = t / N * TAU, br = sin(T), bl = (t >= 10 && t < 13) ? 1 : 0;
    Fr(0, 0, 11.5, 9.2, 6.2, 9.4, 1.06, GR);
    Fr(0, 0, 2.6, 9.6, 9.4, 0.9, 1.06, GD);
    Fr(0, 0, 9, 8, 7.6, 0.6, 1.06, GD);
    const pulse = 0.5 + 0.5 * sin(T * 2);
    const h = person({ noLegs: false, cl: GR2, sl: GR, ps: GR, bt: mat("#f0b429"), sk: PSK, bob: 0.4 * br, blink: bl,
      hL: [6, 8.6, 25 + 0.8 * br], hR: [1, -8.2, 15] });
    Fr(0.6, 0, 18, 5.4, 5.3, 0.9, 1.2, GD);
    // flowing silver hair
    E(h[0] - 1.2, h[1], h[2] + 2.4, 9, 9, 7, SL);
    E(h[0] + 3.6, h[1], h[2] + 7, 5.6, 7.4, 2.4, SL);
    E(h[0] - 4.6, h[1], h[2] - 4, 5, 8, 8, SL);
    tail(h[0] - 7, h[1] + 3, h[2] - 8, 4, -0.8, 0, -4.4, 2.6, T, 0.7, 3, 1.8, SL, SL2);
    tail(h[0] - 7, h[1] - 3, h[2] - 8, 4, -0.8, 0, -4.4, 2.6, T + 1.5, 0.7, 3, 1.8, SL2, SL);
    // long pointed ears
    Cp(h[0] - 0.5, h[1] + 7.6, h[2] + 0.5, h[0] - 4.8, h[1] + 13, h[2] + 4.6, 1.5, PSK);
    Cp(h[0] - 0.5, h[1] - 7.6, h[2] + 0.5, h[0] - 4.8, h[1] - 13, h[2] + 4.6, 1.5, PSK);
    // spirit light above the palm
    const r = 2.6 + 0.9 * pulse;
    E(6.4, 9.6, 31 + 0.8 * br, r, r, r, SP);
    E(6.4, 9.6, 31 + 0.8 * br, r * 0.5, r * 0.5, r * 0.5, SP2);
    for (let k = 0; k < 3; k++) {
      const a = T * 2 + k * 2.1;
      spk(6.4 + 5.6 * cos(a), 9.6 + 5.6 * sin(a), 31 + 3 * sin(a * 1.5), 0xffb0f5b8);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return elfspiritist_iso;
},
function(){
const dwarfwarrior_iso = (() => {
  // ドワーフの戦斧使い　12fps・48コマ
  const S = 80, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(NN), cb = new Uint32Array(NN), db = new Uint32Array(NN), ib = new Int16Array(NN);
  const OUT = 0xff24141c;
  // 2:1 isometric camera (yaw 45, pitch 30). x = forward(right-down), y = left, z = up
  const RX = 0.70711, RY = -0.70711;
  const VX = 0.61237, VY = 0.61237, VZ = 0.5;
  const UX = -0.35355, UY = -0.35355, UZ = 0.86603;
  const LX = 0.102, LY = 0.530, LZ = 0.841;
  let SCL = 1.28, CX = 40, CY = 70;
  const prims = [], sparks = [];

  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function mix(a, b, k) { return a + (b - a) * k; }
  const matCache = {};
  function mat(hex) {
    if (matCache[hex]) return matCache[hex];
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const c = (f, sh, sk, wh) => pack(
      Math.min(255, mix(r * f, sh[0], sk) * (1 - wh) + 255 * wh),
      Math.min(255, mix(g * f, sh[1], sk) * (1 - wh) + 246 * wh),
      Math.min(255, mix(b * f, sh[2], sk) * (1 - wh) + 224 * wh));
    const dk = [28, 22, 58];
    return matCache[hex] = [c(0.55, dk, 0.22, 0), c(0.78, dk, 0.06, 0), c(1, dk, 0, 0), c(1.1, dk, 0, 0.3)];
  }
  function flat(hex) {
    const n = parseInt(hex.slice(1), 16), v = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    return [v, v, v, v];
  }
  function rot(ax, ay, az) {
    const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
    return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const YC = Math.cos(0.4), YS = Math.sin(0.4);
  function add(t, x, y, z, m, sx, sy, sz, p0, p1, p2, mt, pat) {
    const q = [YC * m[0] - YS * m[3], YC * m[1] - YS * m[4], YC * m[2] - YS * m[5], YS * m[0] + YC * m[3], YS * m[1] + YC * m[4], YS * m[2] + YC * m[5], m[6], m[7], m[8]];
    prims.push({ t, x: YC * x - YS * y, y: YS * x + YC * y, z, m: q, sx, sy, sz, p0, p1, p2, mt, pat, id: prims.length + 1 });
  }
  function E(x, y, z, rx, ry, rz, mt, r, pat) { add(0, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, rx, ry, rz, 0, 0, 0, mt, pat); }
  function Bx(x, y, z, hx, hy, hz, mt, r, pat) { add(1, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, hx, hy, hz, 0, 0, 0, mt, pat); }
  function Cp(x0, y0, z0, x1, y1, z1, r, mt, pat) {
    let ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(az) > 0.95) { hx = 1; hz = 0; }
    let ux = hy * az - hz * ay, uy = hz * ax - hx * az, uz = hx * ay - hy * ax;
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    add(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, [ux, vx, ax, uy, vy, ay, uz, vz, az], 1, 1, 1, L / 2, r, 0, mt, pat);
  }
  // frustum along local z: r0 bottom radius, r1 top radius, h half height, ky y/x ratio
  function Fr(x, y, z, r0, r1, h, ky, mt, r, pat) {
    add(3, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, 1, ky, 1, r0, r1, h, mt, pat);
  }
  function spk(x, y, z, c) {
    const xx = YC * x - YS * y; y = YS * x + YC * y; x = xx;
    sparks.push([Math.round(CX + SCL * (x * RX + y * RY)), Math.round(CY - SCL * (x * UX + y * UY + z * UZ)), c]);
  }

  let HW = 0, HX = 0, HY = 0, HZ = 0;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    const t = p.t;
    if (t === 0) {
      const a = dx * dx + dy * dy + dz * dz, b = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - 1;
      const D = b * b - a * c;
      if (D <= 0) return false;
      HW = (-b + Math.sqrt(D)) / a; HX = ox + HW * dx; HY = oy + HW * dy; HZ = oz + HW * dz;
      return true;
    }
    if (t === 1) {
      let lo = -1e9, hi = 1e9, ax = 0, sg = 1;
      if (Math.abs(dx) < 1e-9) { if (Math.abs(ox) > 1) return false; } else {
        let a = (-1 - ox) / dx, b = (1 - ox) / dx; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 0; sg = dx > 0 ? 1 : -1; }
      }
      if (Math.abs(dy) < 1e-9) { if (Math.abs(oy) > 1) return false; } else {
        let a = (-1 - oy) / dy, b = (1 - oy) / dy; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 1; sg = dy > 0 ? 1 : -1; }
      }
      if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > 1) return false; } else {
        let a = (-1 - oz) / dz, b = (1 - oz) / dz; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 2; sg = dz > 0 ? 1 : -1; }
      }
      if (lo > hi) return false;
      HW = hi; HX = ax === 0 ? sg : 0; HY = ax === 1 ? sg : 0; HZ = ax === 2 ? sg : 0;
      return true;
    }
    if (t === 2) {
      const hl = p.p0, r = p.p1;
      let best = -1e18, nx = 0, ny = 0, nz = 0;
      const A = dx * dx + dy * dy;
      if (A > 1e-9) {
        const b = ox * dx + oy * dy, c = ox * ox + oy * oy - r * r, D = b * b - A * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / A, z = oz + w * dz;
          if (z >= -hl && z <= hl) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = 0; }
        }
      }
      for (let k = 0; k < 2; k++) {
        const s = k ? -hl : hl, ez = oz - s;
        const a = A + dz * dz, b = ox * dx + oy * dy + ez * dz, c = ox * ox + oy * oy + ez * ez - r * r, D = b * b - a * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / a, z = oz + w * dz;
          if ((k ? z <= -hl : z >= hl) && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = z - s; }
        }
      }
      if (best < -1e17) return false;
      HW = best; HX = nx; HY = ny; HZ = nz;
      return true;
    }
    // frustum
    const r0 = p.p0, r1 = p.p1, h = p.p2, rm = (r0 + r1) / 2, dr = (r1 - r0) / (2 * h);
    let best = -1e18, nx = 0, ny = 0, nz = 0;
    {
      const A = dx * dx + dy * dy - dr * dr * dz * dz, rr = rm + dr * oz;
      const B = ox * dx + oy * dy - dr * dz * rr, C = ox * ox + oy * oy - rr * rr;
      let w1 = 0, w2 = 0, n = 0;
      if (Math.abs(A) < 1e-9) { if (Math.abs(B) > 1e-9) { w1 = -C / (2 * B); n = 1; } } else {
        const D = B * B - A * C;
        if (D > 0) { const q = Math.sqrt(D); w1 = (-B + q) / A; w2 = (-B - q) / A; n = 2; }
      }
      for (let k = 0; k < n; k++) {
        const w = k ? w2 : w1, z = oz + w * dz, rz = rm + dr * z;
        if (z >= -h && z <= h && rz >= 0 && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = -dr * rz; }
      }
    }
    if (Math.abs(dz) > 1e-9) {
      for (let k = 0; k < 2; k++) {
        const zz = k ? -h : h, w = (zz - oz) / dz, x = ox + w * dx, y = oy + w * dy, rc = k ? r0 : r1;
        if (x * x + y * y <= rc * rc && w > best) { best = w; nx = 0; ny = 0; nz = k ? -1 : 1; }
      }
    }
    if (best < -1e17) return false;
    HW = best; HX = nx; HY = ny; HZ = nz;
    return true;
  }

  function render() {
    zb.fill(-1e9); cb.fill(0); db.fill(0); ib.fill(0);
    const inv = 1 / SCL;
    for (const p of prims) {
      const m = p.m, ex = p.sx, ey = p.sy, ez = p.sz;
      // local half extents of bounding box
      let hx, hy, hz;
      if (p.t === 2) { hx = hy = p.p1; hz = p.p0 + p.p1; }
      else if (p.t === 3) { hx = Math.max(p.p0, p.p1); hy = hx * ey; hz = p.p2; }
      else { hx = ex; hy = ey; hz = ez; }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const a = k & 1 ? hx : -hx, b = k & 2 ? hy : -hy, c = k & 4 ? hz : -hz;
        const wx = m[0] * a + m[1] * b + m[2] * c, wy = m[3] * a + m[4] * b + m[5] * c, wz = m[6] * a + m[7] * b + m[8] * c;
        const sx = CX + SCL * ((p.x + wx) * RX + (p.y + wy) * RY), sy = CY - SCL * ((p.x + wx) * UX + (p.y + wy) * UY + (p.z + wz) * UZ);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      x0 = Math.max(0, Math.floor(x0) - 1); x1 = Math.min(S - 1, Math.ceil(x1) + 1);
      y0 = Math.max(0, Math.floor(y0) - 1); y1 = Math.min(S - 1, Math.ceil(y1) + 1);
      // local-space ray setup (scaled space)
      const tx = (a, b, c) => [(m[0] * a + m[3] * b + m[6] * c) / ex, (m[1] * a + m[4] * b + m[7] * c) / ey, (m[2] * a + m[5] * b + m[8] * c) / ez];
      const l0 = tx(-p.x, -p.y, -p.z), lu = tx(RX, RY, 0), lv = tx(UX, UY, UZ), ld = tx(VX, VY, VZ);
      const ramp = p.mt;
      for (let py = y0; py <= y1; py++) {
        const v = (CY - py - 0.5) * inv;
        for (let px = x0; px <= x1; px++) {
          const u = (px + 0.5 - CX) * inv;
          const ox = l0[0] + u * lu[0] + v * lv[0], oy = l0[1] + u * lu[1] + v * lv[1], oz = l0[2] + u * lu[2] + v * lv[2];
          if (!hit(p, ox, oy, oz, ld[0], ld[1], ld[2])) continue;
          const i = py * S + px;
          if (HW <= zb[i]) continue;
          // normal: scaled-space normal / scale -> world
          let nx = HX / ex, ny = HY / ey, nz = HZ / ez;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          const nl = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          const q = 0.28 + 0.72 * (nl > 0 ? nl : 0);
          let rp = ramp;
          if (p.pat) {
            const o2 = p.pat(u * RX + v * UX + HW * VX, u * RY + v * UY + HW * VY, v * UZ + HW * VZ);
            if (o2) rp = o2;
          }
          zb[i] = HW; cb[i] = rp[q < 0.34 ? 0 : q < 0.6 ? 1 : q < 0.9 ? 2 : 3]; db[i] = rp[0]; ib[i] = p.id;
        }
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (cb[i]) {
          let c = cb[i];
          const z = zb[i], id = ib[i];
          if ((x > 0 && cb[i - 1] && ib[i - 1] !== id && zb[i - 1] - z > 3.5) || (x < S - 1 && cb[i + 1] && ib[i + 1] !== id && zb[i + 1] - z > 3.5) ||
              (y > 0 && cb[i - S] && ib[i - S] !== id && zb[i - S] - z > 3.5) || (y < S - 1 && cb[i + S] && ib[i + S] !== id && zb[i + S] - z > 3.5)) c = db[i];
          data[i] = c;
        } else if ((x > 0 && cb[i - 1]) || (x < S - 1 && cb[i + 1]) || (y > 0 && cb[i - S]) || (y < S - 1 && cb[i + S])) data[i] = OUT;
        else data[i] = 0;
      }
    }
    for (const s of sparks) if (s[0] > 0 && s[0] < S - 1 && s[1] > 0 && s[1] < S - 1) data[s[1] * S + s[0]] = s[2];
    ctx.putImageData(img, 0, 0);
  }

  // humanoid rig (facing +x). returns head centre and joint info
  const SK = mat("#eba87e"), INK = flat("#251728");
  function person(o) {
    const drop = o.drop || 0, dz = (o.bob || 0) - drop, tw = o.tw || 1, hs = o.hs || 1, hipz = 13 - drop;
    const sk = o.sk || SK, cl = o.cl, sl = o.sl || cl, gl = o.gl || sk;
    const sx = o.sx || 0, sy = o.sy || 0; // upper body lean offset
    if (!o.noLegs) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1, st = k ? (o.stR || 0) : (o.stL || 0), lf = k ? (o.lfR || 0) : (o.lfL || 0);
        Cp(0.3, s * 3.4, hipz, 0.5 + st, s * 3.6, 3.2 + lf, 2.5, o.ps);
        E(2.2 + st, s * 3.6, 2.1 + lf, 4.6, 2.9, 2.3, o.bt);
      }
    }
    if (!o.noTorso) E(sx, sy, 21 + dz, 5.4 * tw, 6.6 * tw, 7.5, cl);
    const hL = o.hL || [0.6, 8.4, 14.5 + dz], hR = o.hR || [0.6, -8.4, 14.5 + dz];
    const shz = 26 + dz;
    if (!o.noArms) {
      Cp(sx, 6.6 * tw + sy, shz, hL[0], hL[1], hL[2], 2.2, sl);
      Cp(sx, -6.6 * tw + sy, shz, hR[0], hR[1], hR[2], 2.2, sl);
      E(hL[0], hL[1], hL[2], 2.4, 2.4, 2.4, gl);
      E(hR[0], hR[1], hR[2], 2.4, 2.4, 2.4, gl);
    }
    const hx = 0.8 + sx, hy = sy, hz = 36.8 + dz;
    E(hx, hy, hz, 8.2 * hs, 8 * hs, 7.8 * hs, sk);
    const bl = o.blink || 0;
    if (!o.noEyes) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1;
        E(hx + 7.7 * hs, hy + s * 3.4 * hs, hz + 0.6, 1.2, 1.2, bl ? 0.5 : 2, INK);
      }
    }
    if (!o.noEyes) E(hx + 8.3 * hs, hy, hz - 1.4, 1.4, 1.4, 1.4, sk);
    return [hx, hy, hz];
  }
  const sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  // wavy trailing strip (scarf / feather / tail)
  function tail(x, y, z, n, dx, dy, dz, amp, T, ph, r0, r1, m0, m1) {
    let px = x, py = y, pz = z;
    for (let k = 0; k < n; k++) {
      const p = T - k * ph, g = (k + 1) / n;
      const nx = px + dx, ny = py + dy + amp * g * sin(p), nz = pz + dz + amp * 0.6 * g * cos(p);
      Cp(px, py, pz, nx, ny, nz, r0 + (r1 - r0) * g, k % 2 ? (m1 || m0) : m0);
      px = nx; py = ny; pz = nz;
    }
  }
  // ring of small balls in a plane spanned by unit vectors u and v
  function ring(cx, cy, cz, u, v, r, n, ph, rad, mt) {
    for (let k = 0; k < n; k++) {
      const a = ph + k / n * TAU, c = cos(a) * r, s = sin(a) * r;
      E(cx + u[0] * c + v[0] * s, cy + u[1] * c + v[1] * s, cz + u[2] * c + v[2] * s, rad, rad, rad, mt);
    }
  }

  const N = 48;
  const IR = mat("#7a86a3"), IR2 = mat("#4b5470"), BD = mat("#c25a14"), BD2 = mat("#ee8a2a"), LT = mat("#6e3f1c"), GD = mat("#f0b429"), BL = mat("#a9b4cb"), PN = mat("#34303f"), HD = mat("#b87a3c");
  function scene(t) {
    const T = t / N * TAU, br = sin(T), bl = (t >= 38 && t < 41) ? 1 : 0;
    const gl = (x, y, z) => ((x + y + z * 0.5 + t * 1.2) % 12 < 2) ? mat("#ffffff") : null;
    const h = person({ drop: 3.5, tw: 1.5, hs: 1.12, cl: IR2, sl: LT, ps: PN, bt: LT, bob: 0.7 * br, blink: bl,
      hL: [3, 9.4, 18], hR: [2.4, -8, 16] });
    // belt and buckle
    Fr(0, 0, 14.6, 8.4, 8.2, 1.3, 1.25, LT);
    E(6.6, 0, 14.6, 1.6, 2.6, 1.8, GD);
    // axe on the shoulder
    Cp(3, 9.4, 17, -4, 5, 44, 1.3, HD);
    Bx(-5.2, 4.4, 45.5, 1.1, 6.4, 5.4, BL, [0, 0.3, 0], gl);
    Bx(-5.2, 4.4, 50.4, 0.9, 1.2, 1, IR);
    // big braided beard
    E(h[0] + 4.6, h[1], h[2] - 6.2, 5.4, 7.8, 7.2, BD);
    E(h[0] + 7.2, h[1], h[2] - 3.6, 2.8, 6.2, 2.2, BD2);
    E(h[0] + 8.4, h[1] - 3.4, h[2] - 1.2, 1.6, 2.6, 1.3, BD2);
    E(h[0] + 8.4, h[1] + 3.4, h[2] - 1.2, 1.6, 2.6, 1.3, BD2);
    for (let k = 0; k < 2; k++) {
      const s = k ? -1 : 1;
      Cp(h[0] + 5, h[1] + s * 4.6, h[2] - 8, h[0] + 6.2, h[1] + s * 4.6, h[2] - 15, 1.7, BD);
      E(h[0] + 6.4, h[1] + s * 4.6, h[2] - 15.5, 1.7, 1.7, 1.7, GD);
    }
    // iron helmet
    E(h[0] - 0.4, h[1], h[2] + 6.4, 9.6, 9.4, 5.2, IR);
    Fr(h[0] + 0.6, h[1], h[2] + 3.2, 10.2, 10, 0.9, 1, IR2);
    Bx(h[0] + 8.4, h[1], h[2] + 1.6, 0.9, 1.1, 2.6, IR2);
    E(h[0] - 0.4, h[1], h[2] + 10.4, 1.5, 1.5, 1.5, GD);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return dwarfwarrior_iso;
},
function(){
const beastkin_iso = (() => {
  // 狼耳の獣人戦士　12fps・48コマ
  const S = 80, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(NN), cb = new Uint32Array(NN), db = new Uint32Array(NN), ib = new Int16Array(NN);
  const OUT = 0xff24141c;
  // 2:1 isometric camera (yaw 45, pitch 30). x = forward(right-down), y = left, z = up
  const RX = 0.70711, RY = -0.70711;
  const VX = 0.61237, VY = 0.61237, VZ = 0.5;
  const UX = -0.35355, UY = -0.35355, UZ = 0.86603;
  const LX = 0.102, LY = 0.530, LZ = 0.841;
  let SCL = 1.28, CX = 40, CY = 70;
  const prims = [], sparks = [];

  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function mix(a, b, k) { return a + (b - a) * k; }
  const matCache = {};
  function mat(hex) {
    if (matCache[hex]) return matCache[hex];
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const c = (f, sh, sk, wh) => pack(
      Math.min(255, mix(r * f, sh[0], sk) * (1 - wh) + 255 * wh),
      Math.min(255, mix(g * f, sh[1], sk) * (1 - wh) + 246 * wh),
      Math.min(255, mix(b * f, sh[2], sk) * (1 - wh) + 224 * wh));
    const dk = [28, 22, 58];
    return matCache[hex] = [c(0.55, dk, 0.22, 0), c(0.78, dk, 0.06, 0), c(1, dk, 0, 0), c(1.1, dk, 0, 0.3)];
  }
  function flat(hex) {
    const n = parseInt(hex.slice(1), 16), v = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    return [v, v, v, v];
  }
  function rot(ax, ay, az) {
    const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
    return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const YC = Math.cos(0.4), YS = Math.sin(0.4);
  function add(t, x, y, z, m, sx, sy, sz, p0, p1, p2, mt, pat) {
    const q = [YC * m[0] - YS * m[3], YC * m[1] - YS * m[4], YC * m[2] - YS * m[5], YS * m[0] + YC * m[3], YS * m[1] + YC * m[4], YS * m[2] + YC * m[5], m[6], m[7], m[8]];
    prims.push({ t, x: YC * x - YS * y, y: YS * x + YC * y, z, m: q, sx, sy, sz, p0, p1, p2, mt, pat, id: prims.length + 1 });
  }
  function E(x, y, z, rx, ry, rz, mt, r, pat) { add(0, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, rx, ry, rz, 0, 0, 0, mt, pat); }
  function Bx(x, y, z, hx, hy, hz, mt, r, pat) { add(1, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, hx, hy, hz, 0, 0, 0, mt, pat); }
  function Cp(x0, y0, z0, x1, y1, z1, r, mt, pat) {
    let ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(az) > 0.95) { hx = 1; hz = 0; }
    let ux = hy * az - hz * ay, uy = hz * ax - hx * az, uz = hx * ay - hy * ax;
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    add(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, [ux, vx, ax, uy, vy, ay, uz, vz, az], 1, 1, 1, L / 2, r, 0, mt, pat);
  }
  // frustum along local z: r0 bottom radius, r1 top radius, h half height, ky y/x ratio
  function Fr(x, y, z, r0, r1, h, ky, mt, r, pat) {
    add(3, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, 1, ky, 1, r0, r1, h, mt, pat);
  }
  function spk(x, y, z, c) {
    const xx = YC * x - YS * y; y = YS * x + YC * y; x = xx;
    sparks.push([Math.round(CX + SCL * (x * RX + y * RY)), Math.round(CY - SCL * (x * UX + y * UY + z * UZ)), c]);
  }

  let HW = 0, HX = 0, HY = 0, HZ = 0;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    const t = p.t;
    if (t === 0) {
      const a = dx * dx + dy * dy + dz * dz, b = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - 1;
      const D = b * b - a * c;
      if (D <= 0) return false;
      HW = (-b + Math.sqrt(D)) / a; HX = ox + HW * dx; HY = oy + HW * dy; HZ = oz + HW * dz;
      return true;
    }
    if (t === 1) {
      let lo = -1e9, hi = 1e9, ax = 0, sg = 1;
      if (Math.abs(dx) < 1e-9) { if (Math.abs(ox) > 1) return false; } else {
        let a = (-1 - ox) / dx, b = (1 - ox) / dx; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 0; sg = dx > 0 ? 1 : -1; }
      }
      if (Math.abs(dy) < 1e-9) { if (Math.abs(oy) > 1) return false; } else {
        let a = (-1 - oy) / dy, b = (1 - oy) / dy; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 1; sg = dy > 0 ? 1 : -1; }
      }
      if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > 1) return false; } else {
        let a = (-1 - oz) / dz, b = (1 - oz) / dz; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 2; sg = dz > 0 ? 1 : -1; }
      }
      if (lo > hi) return false;
      HW = hi; HX = ax === 0 ? sg : 0; HY = ax === 1 ? sg : 0; HZ = ax === 2 ? sg : 0;
      return true;
    }
    if (t === 2) {
      const hl = p.p0, r = p.p1;
      let best = -1e18, nx = 0, ny = 0, nz = 0;
      const A = dx * dx + dy * dy;
      if (A > 1e-9) {
        const b = ox * dx + oy * dy, c = ox * ox + oy * oy - r * r, D = b * b - A * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / A, z = oz + w * dz;
          if (z >= -hl && z <= hl) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = 0; }
        }
      }
      for (let k = 0; k < 2; k++) {
        const s = k ? -hl : hl, ez = oz - s;
        const a = A + dz * dz, b = ox * dx + oy * dy + ez * dz, c = ox * ox + oy * oy + ez * ez - r * r, D = b * b - a * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / a, z = oz + w * dz;
          if ((k ? z <= -hl : z >= hl) && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = z - s; }
        }
      }
      if (best < -1e17) return false;
      HW = best; HX = nx; HY = ny; HZ = nz;
      return true;
    }
    // frustum
    const r0 = p.p0, r1 = p.p1, h = p.p2, rm = (r0 + r1) / 2, dr = (r1 - r0) / (2 * h);
    let best = -1e18, nx = 0, ny = 0, nz = 0;
    {
      const A = dx * dx + dy * dy - dr * dr * dz * dz, rr = rm + dr * oz;
      const B = ox * dx + oy * dy - dr * dz * rr, C = ox * ox + oy * oy - rr * rr;
      let w1 = 0, w2 = 0, n = 0;
      if (Math.abs(A) < 1e-9) { if (Math.abs(B) > 1e-9) { w1 = -C / (2 * B); n = 1; } } else {
        const D = B * B - A * C;
        if (D > 0) { const q = Math.sqrt(D); w1 = (-B + q) / A; w2 = (-B - q) / A; n = 2; }
      }
      for (let k = 0; k < n; k++) {
        const w = k ? w2 : w1, z = oz + w * dz, rz = rm + dr * z;
        if (z >= -h && z <= h && rz >= 0 && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = -dr * rz; }
      }
    }
    if (Math.abs(dz) > 1e-9) {
      for (let k = 0; k < 2; k++) {
        const zz = k ? -h : h, w = (zz - oz) / dz, x = ox + w * dx, y = oy + w * dy, rc = k ? r0 : r1;
        if (x * x + y * y <= rc * rc && w > best) { best = w; nx = 0; ny = 0; nz = k ? -1 : 1; }
      }
    }
    if (best < -1e17) return false;
    HW = best; HX = nx; HY = ny; HZ = nz;
    return true;
  }

  function render() {
    zb.fill(-1e9); cb.fill(0); db.fill(0); ib.fill(0);
    const inv = 1 / SCL;
    for (const p of prims) {
      const m = p.m, ex = p.sx, ey = p.sy, ez = p.sz;
      // local half extents of bounding box
      let hx, hy, hz;
      if (p.t === 2) { hx = hy = p.p1; hz = p.p0 + p.p1; }
      else if (p.t === 3) { hx = Math.max(p.p0, p.p1); hy = hx * ey; hz = p.p2; }
      else { hx = ex; hy = ey; hz = ez; }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const a = k & 1 ? hx : -hx, b = k & 2 ? hy : -hy, c = k & 4 ? hz : -hz;
        const wx = m[0] * a + m[1] * b + m[2] * c, wy = m[3] * a + m[4] * b + m[5] * c, wz = m[6] * a + m[7] * b + m[8] * c;
        const sx = CX + SCL * ((p.x + wx) * RX + (p.y + wy) * RY), sy = CY - SCL * ((p.x + wx) * UX + (p.y + wy) * UY + (p.z + wz) * UZ);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      x0 = Math.max(0, Math.floor(x0) - 1); x1 = Math.min(S - 1, Math.ceil(x1) + 1);
      y0 = Math.max(0, Math.floor(y0) - 1); y1 = Math.min(S - 1, Math.ceil(y1) + 1);
      // local-space ray setup (scaled space)
      const tx = (a, b, c) => [(m[0] * a + m[3] * b + m[6] * c) / ex, (m[1] * a + m[4] * b + m[7] * c) / ey, (m[2] * a + m[5] * b + m[8] * c) / ez];
      const l0 = tx(-p.x, -p.y, -p.z), lu = tx(RX, RY, 0), lv = tx(UX, UY, UZ), ld = tx(VX, VY, VZ);
      const ramp = p.mt;
      for (let py = y0; py <= y1; py++) {
        const v = (CY - py - 0.5) * inv;
        for (let px = x0; px <= x1; px++) {
          const u = (px + 0.5 - CX) * inv;
          const ox = l0[0] + u * lu[0] + v * lv[0], oy = l0[1] + u * lu[1] + v * lv[1], oz = l0[2] + u * lu[2] + v * lv[2];
          if (!hit(p, ox, oy, oz, ld[0], ld[1], ld[2])) continue;
          const i = py * S + px;
          if (HW <= zb[i]) continue;
          // normal: scaled-space normal / scale -> world
          let nx = HX / ex, ny = HY / ey, nz = HZ / ez;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          const nl = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          const q = 0.28 + 0.72 * (nl > 0 ? nl : 0);
          let rp = ramp;
          if (p.pat) {
            const o2 = p.pat(u * RX + v * UX + HW * VX, u * RY + v * UY + HW * VY, v * UZ + HW * VZ);
            if (o2) rp = o2;
          }
          zb[i] = HW; cb[i] = rp[q < 0.34 ? 0 : q < 0.6 ? 1 : q < 0.9 ? 2 : 3]; db[i] = rp[0]; ib[i] = p.id;
        }
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (cb[i]) {
          let c = cb[i];
          const z = zb[i], id = ib[i];
          if ((x > 0 && cb[i - 1] && ib[i - 1] !== id && zb[i - 1] - z > 3.5) || (x < S - 1 && cb[i + 1] && ib[i + 1] !== id && zb[i + 1] - z > 3.5) ||
              (y > 0 && cb[i - S] && ib[i - S] !== id && zb[i - S] - z > 3.5) || (y < S - 1 && cb[i + S] && ib[i + S] !== id && zb[i + S] - z > 3.5)) c = db[i];
          data[i] = c;
        } else if ((x > 0 && cb[i - 1]) || (x < S - 1 && cb[i + 1]) || (y > 0 && cb[i - S]) || (y < S - 1 && cb[i + S])) data[i] = OUT;
        else data[i] = 0;
      }
    }
    for (const s of sparks) if (s[0] > 0 && s[0] < S - 1 && s[1] > 0 && s[1] < S - 1) data[s[1] * S + s[0]] = s[2];
    ctx.putImageData(img, 0, 0);
  }

  // humanoid rig (facing +x). returns head centre and joint info
  const SK = mat("#eba87e"), INK = flat("#251728");
  function person(o) {
    const drop = o.drop || 0, dz = (o.bob || 0) - drop, tw = o.tw || 1, hs = o.hs || 1, hipz = 13 - drop;
    const sk = o.sk || SK, cl = o.cl, sl = o.sl || cl, gl = o.gl || sk;
    const sx = o.sx || 0, sy = o.sy || 0; // upper body lean offset
    if (!o.noLegs) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1, st = k ? (o.stR || 0) : (o.stL || 0), lf = k ? (o.lfR || 0) : (o.lfL || 0);
        Cp(0.3, s * 3.4, hipz, 0.5 + st, s * 3.6, 3.2 + lf, 2.5, o.ps);
        E(2.2 + st, s * 3.6, 2.1 + lf, 4.6, 2.9, 2.3, o.bt);
      }
    }
    if (!o.noTorso) E(sx, sy, 21 + dz, 5.4 * tw, 6.6 * tw, 7.5, cl);
    const hL = o.hL || [0.6, 8.4, 14.5 + dz], hR = o.hR || [0.6, -8.4, 14.5 + dz];
    const shz = 26 + dz;
    if (!o.noArms) {
      Cp(sx, 6.6 * tw + sy, shz, hL[0], hL[1], hL[2], 2.2, sl);
      Cp(sx, -6.6 * tw + sy, shz, hR[0], hR[1], hR[2], 2.2, sl);
      E(hL[0], hL[1], hL[2], 2.4, 2.4, 2.4, gl);
      E(hR[0], hR[1], hR[2], 2.4, 2.4, 2.4, gl);
    }
    const hx = 0.8 + sx, hy = sy, hz = 36.8 + dz;
    E(hx, hy, hz, 8.2 * hs, 8 * hs, 7.8 * hs, sk);
    const bl = o.blink || 0;
    if (!o.noEyes) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1;
        E(hx + 7.7 * hs, hy + s * 3.4 * hs, hz + 0.6, 1.2, 1.2, bl ? 0.5 : 2, INK);
      }
    }
    if (!o.noEyes) E(hx + 8.3 * hs, hy, hz - 1.4, 1.4, 1.4, 1.4, sk);
    return [hx, hy, hz];
  }
  const sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  // wavy trailing strip (scarf / feather / tail)
  function tail(x, y, z, n, dx, dy, dz, amp, T, ph, r0, r1, m0, m1) {
    let px = x, py = y, pz = z;
    for (let k = 0; k < n; k++) {
      const p = T - k * ph, g = (k + 1) / n;
      const nx = px + dx, ny = py + dy + amp * g * sin(p), nz = pz + dz + amp * 0.6 * g * cos(p);
      Cp(px, py, pz, nx, ny, nz, r0 + (r1 - r0) * g, k % 2 ? (m1 || m0) : m0);
      px = nx; py = ny; pz = nz;
    }
  }
  // ring of small balls in a plane spanned by unit vectors u and v
  function ring(cx, cy, cz, u, v, r, n, ph, rad, mt) {
    for (let k = 0; k < n; k++) {
      const a = ph + k / n * TAU, c = cos(a) * r, s = sin(a) * r;
      E(cx + u[0] * c + v[0] * s, cy + u[1] * c + v[1] * s, cz + u[2] * c + v[2] * s, rad, rad, rad, mt);
    }
  }

  const N = 48;
  const GY = mat("#a9b4cb"), GY2 = mat("#7a86a3"), WH = mat("#f4f7fc"), BR = mat("#92582a"), LB = mat("#b87a3c"), DK = mat("#4a2a14"), PK = mat("#de9ab0");
  function scene(t) {
    const T = t / N * TAU, ab = Math.abs(sin(T)), bl = (t >= 22 && t < 25) ? 1 : 0;
    const bounce = 1.4 * (1 - ab), pump = sin(T * 2);
    const h = person({ drop: bounce, cl: BR, sl: BR, ps: DK, bt: LB, bob: 0, blink: bl, ll: 1,
      stL: 1.5, stR: -1.2, lfL: 0, lfR: 0,
      hL: [9.4, 4.4, 25 + 0.8 * pump], hR: [10.4, -3.2, 23 - 0.8 * pump] });
    // fists: white bandages
    E(9.4, 4.4, 25 + 0.8 * pump, 3.5, 3.4, 3.4, WH);
    E(10.4, -3.2, 23 - 0.8 * pump, 3.5, 3.4, 3.4, WH);
    // straps
    Fr(0, 0, 19, 5.5, 5.4, 0.8, 1.22, LB);
    Cp(3, 5, 28, -1, -5, 16, 0.9, LB);
    // wolf ears and grey hair
    E(h[0] - 1.2, h[1], h[2] + 2.4, 9, 9, 7, GY);
    E(h[0] + 3.6, h[1], h[2] + 7, 5.6, 7.4, 2.4, GY);
    Fr(h[0] - 1.8, h[1] + 5.4, h[2] + 9.6, 3.6, 0.5, 3.6, 1, GY, [0, 0.2, 0]);
    Fr(h[0] - 1.8, h[1] - 5.4, h[2] + 9.6, 3.6, 0.5, 3.6, 1, GY, [0, -0.2, 0]);
    Fr(h[0] - 0.8, h[1] + 5.4, h[2] + 9, 1.8, 0.3, 2.4, 1, PK, [0, 0.2, 0]);
    // bushy tail
    tail(-5, 0, 14 - bounce, 4, -2.6, 0, 0.6, 3.6, T * 2, 0.9, 3.6, 2.4, GY2, GY);
    E(-16.5, 4.6 * sin(T * 2 - 3.6) , 17 - bounce + 1.6 * cos(T * 2 - 3.6), 2.6, 2.6, 2.6, WH);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return beastkin_iso;
},
function(){
const dragonknight_iso = (() => {
  // 深紅の竜騎士　12fps・48コマ
  const S = 80, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(NN), cb = new Uint32Array(NN), db = new Uint32Array(NN), ib = new Int16Array(NN);
  const OUT = 0xff24141c;
  // 2:1 isometric camera (yaw 45, pitch 30). x = forward(right-down), y = left, z = up
  const RX = 0.70711, RY = -0.70711;
  const VX = 0.61237, VY = 0.61237, VZ = 0.5;
  const UX = -0.35355, UY = -0.35355, UZ = 0.86603;
  const LX = 0.102, LY = 0.530, LZ = 0.841;
  let SCL = 1.28, CX = 40, CY = 70;
  const prims = [], sparks = [];

  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function mix(a, b, k) { return a + (b - a) * k; }
  const matCache = {};
  function mat(hex) {
    if (matCache[hex]) return matCache[hex];
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const c = (f, sh, sk, wh) => pack(
      Math.min(255, mix(r * f, sh[0], sk) * (1 - wh) + 255 * wh),
      Math.min(255, mix(g * f, sh[1], sk) * (1 - wh) + 246 * wh),
      Math.min(255, mix(b * f, sh[2], sk) * (1 - wh) + 224 * wh));
    const dk = [28, 22, 58];
    return matCache[hex] = [c(0.55, dk, 0.22, 0), c(0.78, dk, 0.06, 0), c(1, dk, 0, 0), c(1.1, dk, 0, 0.3)];
  }
  function flat(hex) {
    const n = parseInt(hex.slice(1), 16), v = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    return [v, v, v, v];
  }
  function rot(ax, ay, az) {
    const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
    return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const YC = Math.cos(0.4), YS = Math.sin(0.4);
  function add(t, x, y, z, m, sx, sy, sz, p0, p1, p2, mt, pat) {
    const q = [YC * m[0] - YS * m[3], YC * m[1] - YS * m[4], YC * m[2] - YS * m[5], YS * m[0] + YC * m[3], YS * m[1] + YC * m[4], YS * m[2] + YC * m[5], m[6], m[7], m[8]];
    prims.push({ t, x: YC * x - YS * y, y: YS * x + YC * y, z, m: q, sx, sy, sz, p0, p1, p2, mt, pat, id: prims.length + 1 });
  }
  function E(x, y, z, rx, ry, rz, mt, r, pat) { add(0, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, rx, ry, rz, 0, 0, 0, mt, pat); }
  function Bx(x, y, z, hx, hy, hz, mt, r, pat) { add(1, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, hx, hy, hz, 0, 0, 0, mt, pat); }
  function Cp(x0, y0, z0, x1, y1, z1, r, mt, pat) {
    let ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(az) > 0.95) { hx = 1; hz = 0; }
    let ux = hy * az - hz * ay, uy = hz * ax - hx * az, uz = hx * ay - hy * ax;
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    add(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, [ux, vx, ax, uy, vy, ay, uz, vz, az], 1, 1, 1, L / 2, r, 0, mt, pat);
  }
  // frustum along local z: r0 bottom radius, r1 top radius, h half height, ky y/x ratio
  function Fr(x, y, z, r0, r1, h, ky, mt, r, pat) {
    add(3, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, 1, ky, 1, r0, r1, h, mt, pat);
  }
  function spk(x, y, z, c) {
    const xx = YC * x - YS * y; y = YS * x + YC * y; x = xx;
    sparks.push([Math.round(CX + SCL * (x * RX + y * RY)), Math.round(CY - SCL * (x * UX + y * UY + z * UZ)), c]);
  }

  let HW = 0, HX = 0, HY = 0, HZ = 0;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    const t = p.t;
    if (t === 0) {
      const a = dx * dx + dy * dy + dz * dz, b = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - 1;
      const D = b * b - a * c;
      if (D <= 0) return false;
      HW = (-b + Math.sqrt(D)) / a; HX = ox + HW * dx; HY = oy + HW * dy; HZ = oz + HW * dz;
      return true;
    }
    if (t === 1) {
      let lo = -1e9, hi = 1e9, ax = 0, sg = 1;
      if (Math.abs(dx) < 1e-9) { if (Math.abs(ox) > 1) return false; } else {
        let a = (-1 - ox) / dx, b = (1 - ox) / dx; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 0; sg = dx > 0 ? 1 : -1; }
      }
      if (Math.abs(dy) < 1e-9) { if (Math.abs(oy) > 1) return false; } else {
        let a = (-1 - oy) / dy, b = (1 - oy) / dy; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 1; sg = dy > 0 ? 1 : -1; }
      }
      if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > 1) return false; } else {
        let a = (-1 - oz) / dz, b = (1 - oz) / dz; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 2; sg = dz > 0 ? 1 : -1; }
      }
      if (lo > hi) return false;
      HW = hi; HX = ax === 0 ? sg : 0; HY = ax === 1 ? sg : 0; HZ = ax === 2 ? sg : 0;
      return true;
    }
    if (t === 2) {
      const hl = p.p0, r = p.p1;
      let best = -1e18, nx = 0, ny = 0, nz = 0;
      const A = dx * dx + dy * dy;
      if (A > 1e-9) {
        const b = ox * dx + oy * dy, c = ox * ox + oy * oy - r * r, D = b * b - A * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / A, z = oz + w * dz;
          if (z >= -hl && z <= hl) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = 0; }
        }
      }
      for (let k = 0; k < 2; k++) {
        const s = k ? -hl : hl, ez = oz - s;
        const a = A + dz * dz, b = ox * dx + oy * dy + ez * dz, c = ox * ox + oy * oy + ez * ez - r * r, D = b * b - a * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / a, z = oz + w * dz;
          if ((k ? z <= -hl : z >= hl) && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = z - s; }
        }
      }
      if (best < -1e17) return false;
      HW = best; HX = nx; HY = ny; HZ = nz;
      return true;
    }
    // frustum
    const r0 = p.p0, r1 = p.p1, h = p.p2, rm = (r0 + r1) / 2, dr = (r1 - r0) / (2 * h);
    let best = -1e18, nx = 0, ny = 0, nz = 0;
    {
      const A = dx * dx + dy * dy - dr * dr * dz * dz, rr = rm + dr * oz;
      const B = ox * dx + oy * dy - dr * dz * rr, C = ox * ox + oy * oy - rr * rr;
      let w1 = 0, w2 = 0, n = 0;
      if (Math.abs(A) < 1e-9) { if (Math.abs(B) > 1e-9) { w1 = -C / (2 * B); n = 1; } } else {
        const D = B * B - A * C;
        if (D > 0) { const q = Math.sqrt(D); w1 = (-B + q) / A; w2 = (-B - q) / A; n = 2; }
      }
      for (let k = 0; k < n; k++) {
        const w = k ? w2 : w1, z = oz + w * dz, rz = rm + dr * z;
        if (z >= -h && z <= h && rz >= 0 && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = -dr * rz; }
      }
    }
    if (Math.abs(dz) > 1e-9) {
      for (let k = 0; k < 2; k++) {
        const zz = k ? -h : h, w = (zz - oz) / dz, x = ox + w * dx, y = oy + w * dy, rc = k ? r0 : r1;
        if (x * x + y * y <= rc * rc && w > best) { best = w; nx = 0; ny = 0; nz = k ? -1 : 1; }
      }
    }
    if (best < -1e17) return false;
    HW = best; HX = nx; HY = ny; HZ = nz;
    return true;
  }

  function render() {
    zb.fill(-1e9); cb.fill(0); db.fill(0); ib.fill(0);
    const inv = 1 / SCL;
    for (const p of prims) {
      const m = p.m, ex = p.sx, ey = p.sy, ez = p.sz;
      // local half extents of bounding box
      let hx, hy, hz;
      if (p.t === 2) { hx = hy = p.p1; hz = p.p0 + p.p1; }
      else if (p.t === 3) { hx = Math.max(p.p0, p.p1); hy = hx * ey; hz = p.p2; }
      else { hx = ex; hy = ey; hz = ez; }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const a = k & 1 ? hx : -hx, b = k & 2 ? hy : -hy, c = k & 4 ? hz : -hz;
        const wx = m[0] * a + m[1] * b + m[2] * c, wy = m[3] * a + m[4] * b + m[5] * c, wz = m[6] * a + m[7] * b + m[8] * c;
        const sx = CX + SCL * ((p.x + wx) * RX + (p.y + wy) * RY), sy = CY - SCL * ((p.x + wx) * UX + (p.y + wy) * UY + (p.z + wz) * UZ);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      x0 = Math.max(0, Math.floor(x0) - 1); x1 = Math.min(S - 1, Math.ceil(x1) + 1);
      y0 = Math.max(0, Math.floor(y0) - 1); y1 = Math.min(S - 1, Math.ceil(y1) + 1);
      // local-space ray setup (scaled space)
      const tx = (a, b, c) => [(m[0] * a + m[3] * b + m[6] * c) / ex, (m[1] * a + m[4] * b + m[7] * c) / ey, (m[2] * a + m[5] * b + m[8] * c) / ez];
      const l0 = tx(-p.x, -p.y, -p.z), lu = tx(RX, RY, 0), lv = tx(UX, UY, UZ), ld = tx(VX, VY, VZ);
      const ramp = p.mt;
      for (let py = y0; py <= y1; py++) {
        const v = (CY - py - 0.5) * inv;
        for (let px = x0; px <= x1; px++) {
          const u = (px + 0.5 - CX) * inv;
          const ox = l0[0] + u * lu[0] + v * lv[0], oy = l0[1] + u * lu[1] + v * lv[1], oz = l0[2] + u * lu[2] + v * lv[2];
          if (!hit(p, ox, oy, oz, ld[0], ld[1], ld[2])) continue;
          const i = py * S + px;
          if (HW <= zb[i]) continue;
          // normal: scaled-space normal / scale -> world
          let nx = HX / ex, ny = HY / ey, nz = HZ / ez;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          const nl = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          const q = 0.28 + 0.72 * (nl > 0 ? nl : 0);
          let rp = ramp;
          if (p.pat) {
            const o2 = p.pat(u * RX + v * UX + HW * VX, u * RY + v * UY + HW * VY, v * UZ + HW * VZ);
            if (o2) rp = o2;
          }
          zb[i] = HW; cb[i] = rp[q < 0.34 ? 0 : q < 0.6 ? 1 : q < 0.9 ? 2 : 3]; db[i] = rp[0]; ib[i] = p.id;
        }
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (cb[i]) {
          let c = cb[i];
          const z = zb[i], id = ib[i];
          if ((x > 0 && cb[i - 1] && ib[i - 1] !== id && zb[i - 1] - z > 3.5) || (x < S - 1 && cb[i + 1] && ib[i + 1] !== id && zb[i + 1] - z > 3.5) ||
              (y > 0 && cb[i - S] && ib[i - S] !== id && zb[i - S] - z > 3.5) || (y < S - 1 && cb[i + S] && ib[i + S] !== id && zb[i + S] - z > 3.5)) c = db[i];
          data[i] = c;
        } else if ((x > 0 && cb[i - 1]) || (x < S - 1 && cb[i + 1]) || (y > 0 && cb[i - S]) || (y < S - 1 && cb[i + S])) data[i] = OUT;
        else data[i] = 0;
      }
    }
    for (const s of sparks) if (s[0] > 0 && s[0] < S - 1 && s[1] > 0 && s[1] < S - 1) data[s[1] * S + s[0]] = s[2];
    ctx.putImageData(img, 0, 0);
  }

  // humanoid rig (facing +x). returns head centre and joint info
  const SK = mat("#eba87e"), INK = flat("#251728");
  function person(o) {
    const drop = o.drop || 0, dz = (o.bob || 0) - drop, tw = o.tw || 1, hs = o.hs || 1, hipz = 13 - drop;
    const sk = o.sk || SK, cl = o.cl, sl = o.sl || cl, gl = o.gl || sk;
    const sx = o.sx || 0, sy = o.sy || 0; // upper body lean offset
    if (!o.noLegs) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1, st = k ? (o.stR || 0) : (o.stL || 0), lf = k ? (o.lfR || 0) : (o.lfL || 0);
        Cp(0.3, s * 3.4, hipz, 0.5 + st, s * 3.6, 3.2 + lf, 2.5, o.ps);
        E(2.2 + st, s * 3.6, 2.1 + lf, 4.6, 2.9, 2.3, o.bt);
      }
    }
    if (!o.noTorso) E(sx, sy, 21 + dz, 5.4 * tw, 6.6 * tw, 7.5, cl);
    const hL = o.hL || [0.6, 8.4, 14.5 + dz], hR = o.hR || [0.6, -8.4, 14.5 + dz];
    const shz = 26 + dz;
    if (!o.noArms) {
      Cp(sx, 6.6 * tw + sy, shz, hL[0], hL[1], hL[2], 2.2, sl);
      Cp(sx, -6.6 * tw + sy, shz, hR[0], hR[1], hR[2], 2.2, sl);
      E(hL[0], hL[1], hL[2], 2.4, 2.4, 2.4, gl);
      E(hR[0], hR[1], hR[2], 2.4, 2.4, 2.4, gl);
    }
    const hx = 0.8 + sx, hy = sy, hz = 36.8 + dz;
    E(hx, hy, hz, 8.2 * hs, 8 * hs, 7.8 * hs, sk);
    const bl = o.blink || 0;
    if (!o.noEyes) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1;
        E(hx + 7.7 * hs, hy + s * 3.4 * hs, hz + 0.6, 1.2, 1.2, bl ? 0.5 : 2, INK);
      }
    }
    if (!o.noEyes) E(hx + 8.3 * hs, hy, hz - 1.4, 1.4, 1.4, 1.4, sk);
    return [hx, hy, hz];
  }
  const sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  // wavy trailing strip (scarf / feather / tail)
  function tail(x, y, z, n, dx, dy, dz, amp, T, ph, r0, r1, m0, m1) {
    let px = x, py = y, pz = z;
    for (let k = 0; k < n; k++) {
      const p = T - k * ph, g = (k + 1) / n;
      const nx = px + dx, ny = py + dy + amp * g * sin(p), nz = pz + dz + amp * 0.6 * g * cos(p);
      Cp(px, py, pz, nx, ny, nz, r0 + (r1 - r0) * g, k % 2 ? (m1 || m0) : m0);
      px = nx; py = ny; pz = nz;
    }
  }
  // ring of small balls in a plane spanned by unit vectors u and v
  function ring(cx, cy, cz, u, v, r, n, ph, rad, mt) {
    for (let k = 0; k < n; k++) {
      const a = ph + k / n * TAU, c = cos(a) * r, s = sin(a) * r;
      E(cx + u[0] * c + v[0] * s, cy + u[1] * c + v[1] * s, cz + u[2] * c + v[2] * s, rad, rad, rad, mt);
    }
  }

  const N = 48;
  const RD = mat("#b3223a"), RD2 = mat("#7a1626"), GD = mat("#f0b429"), BK = mat("#1d1a26"), SV = mat("#a9b4cb"), KK = flat("#ffd95a"), DR = mat("#34303f");
  function scene(t) {
    SCL = 1.2; CY = 68;
    const T = t / N * TAU, br = sin(T);
    const h = person({ tw: 1.15, cl: RD, sl: RD2, ps: RD2, bt: BK, sk: DR, bob: 0.5 * br, noEyes: true,
      hL: [5, 9.6, 21], hR: [1, -8.6, 16], gl: RD2 });
    // scale armour belt and pauldrons
    Fr(0, 0, 17.6, 6.7, 6.6, 1.3, 1.25, GD);
    E(0, 8.4, 27.6, 3.6, 3, 2.6, RD);
    E(0, -8.4, 27.6, 3.6, 3, 2.6, RD);
    E(0.6, 0, 25, 5.8, 7.4, 3.4, RD2);
    for (let k = 0; k < 3; k++) E(5 + k * 0.2, (k - 1) * 3.2, 23 + (k % 2) * 2.2, 1.1, 1.1, 1.1, GD);
    // black cape
    const w = sin(T * 2);
    Bx(-6.6 - 0.8 * w, 0, 18.5, 1.2, 7.4, 10, BK, [0, 0.12 + 0.05 * w, 0]);
    tail(-8, 0, 9, 3, -1.8, 0, -1.2, 2.6, T * 2, 0.9, 6.2, 5, BK, RD2);
    // helmet with dragon wings
    E(h[0] - 0.2, h[1], h[2] + 1.2, 9.4, 9.2, 8.8, RD);
    E(h[0] + 8.3, h[1], h[2] + 0.4, 1.2, 6.4, 1.2, BK);
    E(h[0] + 8.6, h[1] + 3.2, h[2] + 0.5, 1, 1, 1, KK);
    E(h[0] + 8.6, h[1] - 3.2, h[2] + 0.5, 1, 1, 1, KK);
    Fr(h[0] - 0.4, h[1], h[2] + 9, 3.6, 3, 2.4, 1, GD);
    for (let k = 0; k < 2; k++) {
      const s = k ? -1 : 1, fl = 0.08 * sin(T * 2 + k);
      Bx(h[0] - 2.4, h[1] + s * 11.4, h[2] + 7.4, 0.8, 3.4, 4.6, RD2, [0, 0, s * 0.35 + fl]);
      Bx(h[0] - 2.4, h[1] + s * 11.8, h[2] + 11.4, 0.8, 2.2, 2.4, GD, [0, 0, s * 0.35 + fl]);
    }
    // dragon lance
    Cp(4.4, 9.6, 2, 6, 9.6, 50, 1.1, BK);
    Cp(6, 9.6, 50, 6.4, 9.6, 58, 0.9, SV);
    Fr(6.4, 9.6, 54, 2.2, 0.4, 3.4, 1, SV);
    Fr(5.6, 9.6, 28, 2.4, 2.4, 0.8, 1, GD);
    if (t % 24 < 5) spk(6.4, 9.6, 60 + (t % 24) * 0.0, 0xffffffff);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return dragonknight_iso;
},
function(){
const darkknight_iso = (() => {
  // 漆黒の暗黒騎士　12fps・48コマ
  const S = 80, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(NN), cb = new Uint32Array(NN), db = new Uint32Array(NN), ib = new Int16Array(NN);
  const OUT = 0xff24141c;
  // 2:1 isometric camera (yaw 45, pitch 30). x = forward(right-down), y = left, z = up
  const RX = 0.70711, RY = -0.70711;
  const VX = 0.61237, VY = 0.61237, VZ = 0.5;
  const UX = -0.35355, UY = -0.35355, UZ = 0.86603;
  const LX = 0.102, LY = 0.530, LZ = 0.841;
  let SCL = 1.28, CX = 40, CY = 70;
  const prims = [], sparks = [];

  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function mix(a, b, k) { return a + (b - a) * k; }
  const matCache = {};
  function mat(hex) {
    if (matCache[hex]) return matCache[hex];
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const c = (f, sh, sk, wh) => pack(
      Math.min(255, mix(r * f, sh[0], sk) * (1 - wh) + 255 * wh),
      Math.min(255, mix(g * f, sh[1], sk) * (1 - wh) + 246 * wh),
      Math.min(255, mix(b * f, sh[2], sk) * (1 - wh) + 224 * wh));
    const dk = [28, 22, 58];
    return matCache[hex] = [c(0.55, dk, 0.22, 0), c(0.78, dk, 0.06, 0), c(1, dk, 0, 0), c(1.1, dk, 0, 0.3)];
  }
  function flat(hex) {
    const n = parseInt(hex.slice(1), 16), v = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    return [v, v, v, v];
  }
  function rot(ax, ay, az) {
    const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
    return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const YC = Math.cos(0.4), YS = Math.sin(0.4);
  function add(t, x, y, z, m, sx, sy, sz, p0, p1, p2, mt, pat) {
    const q = [YC * m[0] - YS * m[3], YC * m[1] - YS * m[4], YC * m[2] - YS * m[5], YS * m[0] + YC * m[3], YS * m[1] + YC * m[4], YS * m[2] + YC * m[5], m[6], m[7], m[8]];
    prims.push({ t, x: YC * x - YS * y, y: YS * x + YC * y, z, m: q, sx, sy, sz, p0, p1, p2, mt, pat, id: prims.length + 1 });
  }
  function E(x, y, z, rx, ry, rz, mt, r, pat) { add(0, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, rx, ry, rz, 0, 0, 0, mt, pat); }
  function Bx(x, y, z, hx, hy, hz, mt, r, pat) { add(1, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, hx, hy, hz, 0, 0, 0, mt, pat); }
  function Cp(x0, y0, z0, x1, y1, z1, r, mt, pat) {
    let ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(az) > 0.95) { hx = 1; hz = 0; }
    let ux = hy * az - hz * ay, uy = hz * ax - hx * az, uz = hx * ay - hy * ax;
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    add(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, [ux, vx, ax, uy, vy, ay, uz, vz, az], 1, 1, 1, L / 2, r, 0, mt, pat);
  }
  // frustum along local z: r0 bottom radius, r1 top radius, h half height, ky y/x ratio
  function Fr(x, y, z, r0, r1, h, ky, mt, r, pat) {
    add(3, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, 1, ky, 1, r0, r1, h, mt, pat);
  }
  function spk(x, y, z, c) {
    const xx = YC * x - YS * y; y = YS * x + YC * y; x = xx;
    sparks.push([Math.round(CX + SCL * (x * RX + y * RY)), Math.round(CY - SCL * (x * UX + y * UY + z * UZ)), c]);
  }

  let HW = 0, HX = 0, HY = 0, HZ = 0;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    const t = p.t;
    if (t === 0) {
      const a = dx * dx + dy * dy + dz * dz, b = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - 1;
      const D = b * b - a * c;
      if (D <= 0) return false;
      HW = (-b + Math.sqrt(D)) / a; HX = ox + HW * dx; HY = oy + HW * dy; HZ = oz + HW * dz;
      return true;
    }
    if (t === 1) {
      let lo = -1e9, hi = 1e9, ax = 0, sg = 1;
      if (Math.abs(dx) < 1e-9) { if (Math.abs(ox) > 1) return false; } else {
        let a = (-1 - ox) / dx, b = (1 - ox) / dx; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 0; sg = dx > 0 ? 1 : -1; }
      }
      if (Math.abs(dy) < 1e-9) { if (Math.abs(oy) > 1) return false; } else {
        let a = (-1 - oy) / dy, b = (1 - oy) / dy; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 1; sg = dy > 0 ? 1 : -1; }
      }
      if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > 1) return false; } else {
        let a = (-1 - oz) / dz, b = (1 - oz) / dz; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 2; sg = dz > 0 ? 1 : -1; }
      }
      if (lo > hi) return false;
      HW = hi; HX = ax === 0 ? sg : 0; HY = ax === 1 ? sg : 0; HZ = ax === 2 ? sg : 0;
      return true;
    }
    if (t === 2) {
      const hl = p.p0, r = p.p1;
      let best = -1e18, nx = 0, ny = 0, nz = 0;
      const A = dx * dx + dy * dy;
      if (A > 1e-9) {
        const b = ox * dx + oy * dy, c = ox * ox + oy * oy - r * r, D = b * b - A * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / A, z = oz + w * dz;
          if (z >= -hl && z <= hl) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = 0; }
        }
      }
      for (let k = 0; k < 2; k++) {
        const s = k ? -hl : hl, ez = oz - s;
        const a = A + dz * dz, b = ox * dx + oy * dy + ez * dz, c = ox * ox + oy * oy + ez * ez - r * r, D = b * b - a * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / a, z = oz + w * dz;
          if ((k ? z <= -hl : z >= hl) && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = z - s; }
        }
      }
      if (best < -1e17) return false;
      HW = best; HX = nx; HY = ny; HZ = nz;
      return true;
    }
    // frustum
    const r0 = p.p0, r1 = p.p1, h = p.p2, rm = (r0 + r1) / 2, dr = (r1 - r0) / (2 * h);
    let best = -1e18, nx = 0, ny = 0, nz = 0;
    {
      const A = dx * dx + dy * dy - dr * dr * dz * dz, rr = rm + dr * oz;
      const B = ox * dx + oy * dy - dr * dz * rr, C = ox * ox + oy * oy - rr * rr;
      let w1 = 0, w2 = 0, n = 0;
      if (Math.abs(A) < 1e-9) { if (Math.abs(B) > 1e-9) { w1 = -C / (2 * B); n = 1; } } else {
        const D = B * B - A * C;
        if (D > 0) { const q = Math.sqrt(D); w1 = (-B + q) / A; w2 = (-B - q) / A; n = 2; }
      }
      for (let k = 0; k < n; k++) {
        const w = k ? w2 : w1, z = oz + w * dz, rz = rm + dr * z;
        if (z >= -h && z <= h && rz >= 0 && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = -dr * rz; }
      }
    }
    if (Math.abs(dz) > 1e-9) {
      for (let k = 0; k < 2; k++) {
        const zz = k ? -h : h, w = (zz - oz) / dz, x = ox + w * dx, y = oy + w * dy, rc = k ? r0 : r1;
        if (x * x + y * y <= rc * rc && w > best) { best = w; nx = 0; ny = 0; nz = k ? -1 : 1; }
      }
    }
    if (best < -1e17) return false;
    HW = best; HX = nx; HY = ny; HZ = nz;
    return true;
  }

  function render() {
    zb.fill(-1e9); cb.fill(0); db.fill(0); ib.fill(0);
    const inv = 1 / SCL;
    for (const p of prims) {
      const m = p.m, ex = p.sx, ey = p.sy, ez = p.sz;
      // local half extents of bounding box
      let hx, hy, hz;
      if (p.t === 2) { hx = hy = p.p1; hz = p.p0 + p.p1; }
      else if (p.t === 3) { hx = Math.max(p.p0, p.p1); hy = hx * ey; hz = p.p2; }
      else { hx = ex; hy = ey; hz = ez; }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const a = k & 1 ? hx : -hx, b = k & 2 ? hy : -hy, c = k & 4 ? hz : -hz;
        const wx = m[0] * a + m[1] * b + m[2] * c, wy = m[3] * a + m[4] * b + m[5] * c, wz = m[6] * a + m[7] * b + m[8] * c;
        const sx = CX + SCL * ((p.x + wx) * RX + (p.y + wy) * RY), sy = CY - SCL * ((p.x + wx) * UX + (p.y + wy) * UY + (p.z + wz) * UZ);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      x0 = Math.max(0, Math.floor(x0) - 1); x1 = Math.min(S - 1, Math.ceil(x1) + 1);
      y0 = Math.max(0, Math.floor(y0) - 1); y1 = Math.min(S - 1, Math.ceil(y1) + 1);
      // local-space ray setup (scaled space)
      const tx = (a, b, c) => [(m[0] * a + m[3] * b + m[6] * c) / ex, (m[1] * a + m[4] * b + m[7] * c) / ey, (m[2] * a + m[5] * b + m[8] * c) / ez];
      const l0 = tx(-p.x, -p.y, -p.z), lu = tx(RX, RY, 0), lv = tx(UX, UY, UZ), ld = tx(VX, VY, VZ);
      const ramp = p.mt;
      for (let py = y0; py <= y1; py++) {
        const v = (CY - py - 0.5) * inv;
        for (let px = x0; px <= x1; px++) {
          const u = (px + 0.5 - CX) * inv;
          const ox = l0[0] + u * lu[0] + v * lv[0], oy = l0[1] + u * lu[1] + v * lv[1], oz = l0[2] + u * lu[2] + v * lv[2];
          if (!hit(p, ox, oy, oz, ld[0], ld[1], ld[2])) continue;
          const i = py * S + px;
          if (HW <= zb[i]) continue;
          // normal: scaled-space normal / scale -> world
          let nx = HX / ex, ny = HY / ey, nz = HZ / ez;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          const nl = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          const q = 0.28 + 0.72 * (nl > 0 ? nl : 0);
          let rp = ramp;
          if (p.pat) {
            const o2 = p.pat(u * RX + v * UX + HW * VX, u * RY + v * UY + HW * VY, v * UZ + HW * VZ);
            if (o2) rp = o2;
          }
          zb[i] = HW; cb[i] = rp[q < 0.34 ? 0 : q < 0.6 ? 1 : q < 0.9 ? 2 : 3]; db[i] = rp[0]; ib[i] = p.id;
        }
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (cb[i]) {
          let c = cb[i];
          const z = zb[i], id = ib[i];
          if ((x > 0 && cb[i - 1] && ib[i - 1] !== id && zb[i - 1] - z > 3.5) || (x < S - 1 && cb[i + 1] && ib[i + 1] !== id && zb[i + 1] - z > 3.5) ||
              (y > 0 && cb[i - S] && ib[i - S] !== id && zb[i - S] - z > 3.5) || (y < S - 1 && cb[i + S] && ib[i + S] !== id && zb[i + S] - z > 3.5)) c = db[i];
          data[i] = c;
        } else if ((x > 0 && cb[i - 1]) || (x < S - 1 && cb[i + 1]) || (y > 0 && cb[i - S]) || (y < S - 1 && cb[i + S])) data[i] = OUT;
        else data[i] = 0;
      }
    }
    for (const s of sparks) if (s[0] > 0 && s[0] < S - 1 && s[1] > 0 && s[1] < S - 1) data[s[1] * S + s[0]] = s[2];
    ctx.putImageData(img, 0, 0);
  }

  // humanoid rig (facing +x). returns head centre and joint info
  const SK = mat("#eba87e"), INK = flat("#251728");
  function person(o) {
    const drop = o.drop || 0, dz = (o.bob || 0) - drop, tw = o.tw || 1, hs = o.hs || 1, hipz = 13 - drop;
    const sk = o.sk || SK, cl = o.cl, sl = o.sl || cl, gl = o.gl || sk;
    const sx = o.sx || 0, sy = o.sy || 0; // upper body lean offset
    if (!o.noLegs) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1, st = k ? (o.stR || 0) : (o.stL || 0), lf = k ? (o.lfR || 0) : (o.lfL || 0);
        Cp(0.3, s * 3.4, hipz, 0.5 + st, s * 3.6, 3.2 + lf, 2.5, o.ps);
        E(2.2 + st, s * 3.6, 2.1 + lf, 4.6, 2.9, 2.3, o.bt);
      }
    }
    if (!o.noTorso) E(sx, sy, 21 + dz, 5.4 * tw, 6.6 * tw, 7.5, cl);
    const hL = o.hL || [0.6, 8.4, 14.5 + dz], hR = o.hR || [0.6, -8.4, 14.5 + dz];
    const shz = 26 + dz;
    if (!o.noArms) {
      Cp(sx, 6.6 * tw + sy, shz, hL[0], hL[1], hL[2], 2.2, sl);
      Cp(sx, -6.6 * tw + sy, shz, hR[0], hR[1], hR[2], 2.2, sl);
      E(hL[0], hL[1], hL[2], 2.4, 2.4, 2.4, gl);
      E(hR[0], hR[1], hR[2], 2.4, 2.4, 2.4, gl);
    }
    const hx = 0.8 + sx, hy = sy, hz = 36.8 + dz;
    E(hx, hy, hz, 8.2 * hs, 8 * hs, 7.8 * hs, sk);
    const bl = o.blink || 0;
    if (!o.noEyes) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1;
        E(hx + 7.7 * hs, hy + s * 3.4 * hs, hz + 0.6, 1.2, 1.2, bl ? 0.5 : 2, INK);
      }
    }
    if (!o.noEyes) E(hx + 8.3 * hs, hy, hz - 1.4, 1.4, 1.4, 1.4, sk);
    return [hx, hy, hz];
  }
  const sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  // wavy trailing strip (scarf / feather / tail)
  function tail(x, y, z, n, dx, dy, dz, amp, T, ph, r0, r1, m0, m1) {
    let px = x, py = y, pz = z;
    for (let k = 0; k < n; k++) {
      const p = T - k * ph, g = (k + 1) / n;
      const nx = px + dx, ny = py + dy + amp * g * sin(p), nz = pz + dz + amp * 0.6 * g * cos(p);
      Cp(px, py, pz, nx, ny, nz, r0 + (r1 - r0) * g, k % 2 ? (m1 || m0) : m0);
      px = nx; py = ny; pz = nz;
    }
  }
  // ring of small balls in a plane spanned by unit vectors u and v
  function ring(cx, cy, cz, u, v, r, n, ph, rad, mt) {
    for (let k = 0; k < n; k++) {
      const a = ph + k / n * TAU, c = cos(a) * r, s = sin(a) * r;
      E(cx + u[0] * c + v[0] * s, cy + u[1] * c + v[1] * s, cz + u[2] * c + v[2] * s, rad, rad, rad, mt);
    }
  }

  const N = 48;
  const BK = mat("#34303f"), BK2 = mat("#1d1a26"), BK3 = mat("#55506a"), PU = flat("#b898f0"), PU2 = flat("#8a62d0"), PG = mat("#8a62d0");
  function scene(t) {
    SCL = 1.2; CY = 68;
    const T = t / N * TAU, br = sin(T);
    const h = person({ tw: 1.15, cl: BK, sl: BK2, ps: BK2, bt: BK, sk: BK2, bob: 0.9 * br, noEyes: true, gl: BK2,
      hL: [4.6, 10, 22.5 + 0.9 * br], hR: [2.4, -8.6, 17] });
    E(0.8, 0, 22.6 + 0.9 * br, 5.9, 7.6, 3.6, BK3);
    Fr(0, 0, 17.2, 6.4, 6.3, 1.4, 1.3, BK3);
    E(5.8, 0, 17.4, 1.1, 2.2, 1.9, PG);
    // spikes: shoulders and chest
    for (let k = 0; k < 2; k++) {
      const s = k ? -1 : 1;
      E(0, s * 8.6, 28 + 0.9 * br, 3.8, 3.2, 2.8, BK3);
      Fr(0, s * 8.8, 31.6 + 0.9 * br, 2.2, 0.2, 2.8, 1, BK3);
      Fr(1, s * 10.4, 29.6 + 0.9 * br, 1.8, 0.2, 2.4, 1, BK3, [s * 0.9, 0, 0]);
    }
    for (let k = 0; k < 3; k++) Fr(6.2, (k - 1) * 3.4, 24.2 + 0.9 * br - (k % 2), 1.3, 0.2, 2, 1, BK3, [0, Math.PI / 2, 0]);
    // cape
    tail(-5, 0, 27, 4, -1, 0, -4.2, 2.4, T * 2, 0.8, 5.8, 4.6, BK2, BK);
    // pointed full helm
    E(h[0] - 0.2, h[1], h[2] + 1, 9.4, 9.2, 8.8, BK);
    Fr(h[0] - 0.2, h[1], h[2] + 12, 5, 0.3, 5, 1, BK);
    E(h[0] + 8.4, h[1], h[2] + 0.6, 1.2, 5.8, 1.1, PU);
    for (let k = 0; k < 2; k++) {
      const s = k ? -1 : 1;
      Fr(h[0] - 1, h[1] + s * 9.4, h[2] + 6, 2.2, 0.2, 5, 1, BK3, [s * -0.7, 0, 0]);
    }
    // great sword over the shoulder with dark aura
    Cp(4.6, 10, 20, -2, 7, 33, 1.4, BK2);
    Bx(3.6, 9.6, 23.4, 3.6, 0.9, 0.9, BK3, [0, 0, 0.2]);
    Cp(-2, 7, 33, -9, 3.5, 54, 2.1, BK3);
    Cp(-2.6, 6.2, 35, -9.4, 2.9, 55, 0.7, PU);
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      spk(-2 - 7 * u + 3 * sin(T * 3 + k), 6.5 - 3 * u + 3 * cos(T * 2 + k), 34 + 20 * u, 0xffd098b8);
      spk(-2 - 7 * u + 3 * sin(T * 3 + k) + 1, 6.5 - 3 * u + 3 * cos(T * 2 + k), 34 + 20 * u, 0xff8a62d0);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return darkknight_iso;
},
function(){
const valkyrie_iso = (() => {
  // 戦乙女ヴァルキリー　12fps・48コマ
  const S = 80, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(NN), cb = new Uint32Array(NN), db = new Uint32Array(NN), ib = new Int16Array(NN);
  const OUT = 0xff24141c;
  // 2:1 isometric camera (yaw 45, pitch 30). x = forward(right-down), y = left, z = up
  const RX = 0.70711, RY = -0.70711;
  const VX = 0.61237, VY = 0.61237, VZ = 0.5;
  const UX = -0.35355, UY = -0.35355, UZ = 0.86603;
  const LX = 0.102, LY = 0.530, LZ = 0.841;
  let SCL = 1.28, CX = 40, CY = 70;
  const prims = [], sparks = [];

  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function mix(a, b, k) { return a + (b - a) * k; }
  const matCache = {};
  function mat(hex) {
    if (matCache[hex]) return matCache[hex];
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const c = (f, sh, sk, wh) => pack(
      Math.min(255, mix(r * f, sh[0], sk) * (1 - wh) + 255 * wh),
      Math.min(255, mix(g * f, sh[1], sk) * (1 - wh) + 246 * wh),
      Math.min(255, mix(b * f, sh[2], sk) * (1 - wh) + 224 * wh));
    const dk = [28, 22, 58];
    return matCache[hex] = [c(0.55, dk, 0.22, 0), c(0.78, dk, 0.06, 0), c(1, dk, 0, 0), c(1.1, dk, 0, 0.3)];
  }
  function flat(hex) {
    const n = parseInt(hex.slice(1), 16), v = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    return [v, v, v, v];
  }
  function rot(ax, ay, az) {
    const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
    return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const YC = Math.cos(0.4), YS = Math.sin(0.4);
  function add(t, x, y, z, m, sx, sy, sz, p0, p1, p2, mt, pat) {
    const q = [YC * m[0] - YS * m[3], YC * m[1] - YS * m[4], YC * m[2] - YS * m[5], YS * m[0] + YC * m[3], YS * m[1] + YC * m[4], YS * m[2] + YC * m[5], m[6], m[7], m[8]];
    prims.push({ t, x: YC * x - YS * y, y: YS * x + YC * y, z, m: q, sx, sy, sz, p0, p1, p2, mt, pat, id: prims.length + 1 });
  }
  function E(x, y, z, rx, ry, rz, mt, r, pat) { add(0, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, rx, ry, rz, 0, 0, 0, mt, pat); }
  function Bx(x, y, z, hx, hy, hz, mt, r, pat) { add(1, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, hx, hy, hz, 0, 0, 0, mt, pat); }
  function Cp(x0, y0, z0, x1, y1, z1, r, mt, pat) {
    let ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(az) > 0.95) { hx = 1; hz = 0; }
    let ux = hy * az - hz * ay, uy = hz * ax - hx * az, uz = hx * ay - hy * ax;
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    add(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, [ux, vx, ax, uy, vy, ay, uz, vz, az], 1, 1, 1, L / 2, r, 0, mt, pat);
  }
  // frustum along local z: r0 bottom radius, r1 top radius, h half height, ky y/x ratio
  function Fr(x, y, z, r0, r1, h, ky, mt, r, pat) {
    add(3, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, 1, ky, 1, r0, r1, h, mt, pat);
  }
  function spk(x, y, z, c) {
    const xx = YC * x - YS * y; y = YS * x + YC * y; x = xx;
    sparks.push([Math.round(CX + SCL * (x * RX + y * RY)), Math.round(CY - SCL * (x * UX + y * UY + z * UZ)), c]);
  }

  let HW = 0, HX = 0, HY = 0, HZ = 0;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    const t = p.t;
    if (t === 0) {
      const a = dx * dx + dy * dy + dz * dz, b = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - 1;
      const D = b * b - a * c;
      if (D <= 0) return false;
      HW = (-b + Math.sqrt(D)) / a; HX = ox + HW * dx; HY = oy + HW * dy; HZ = oz + HW * dz;
      return true;
    }
    if (t === 1) {
      let lo = -1e9, hi = 1e9, ax = 0, sg = 1;
      if (Math.abs(dx) < 1e-9) { if (Math.abs(ox) > 1) return false; } else {
        let a = (-1 - ox) / dx, b = (1 - ox) / dx; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 0; sg = dx > 0 ? 1 : -1; }
      }
      if (Math.abs(dy) < 1e-9) { if (Math.abs(oy) > 1) return false; } else {
        let a = (-1 - oy) / dy, b = (1 - oy) / dy; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 1; sg = dy > 0 ? 1 : -1; }
      }
      if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > 1) return false; } else {
        let a = (-1 - oz) / dz, b = (1 - oz) / dz; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 2; sg = dz > 0 ? 1 : -1; }
      }
      if (lo > hi) return false;
      HW = hi; HX = ax === 0 ? sg : 0; HY = ax === 1 ? sg : 0; HZ = ax === 2 ? sg : 0;
      return true;
    }
    if (t === 2) {
      const hl = p.p0, r = p.p1;
      let best = -1e18, nx = 0, ny = 0, nz = 0;
      const A = dx * dx + dy * dy;
      if (A > 1e-9) {
        const b = ox * dx + oy * dy, c = ox * ox + oy * oy - r * r, D = b * b - A * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / A, z = oz + w * dz;
          if (z >= -hl && z <= hl) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = 0; }
        }
      }
      for (let k = 0; k < 2; k++) {
        const s = k ? -hl : hl, ez = oz - s;
        const a = A + dz * dz, b = ox * dx + oy * dy + ez * dz, c = ox * ox + oy * oy + ez * ez - r * r, D = b * b - a * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / a, z = oz + w * dz;
          if ((k ? z <= -hl : z >= hl) && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = z - s; }
        }
      }
      if (best < -1e17) return false;
      HW = best; HX = nx; HY = ny; HZ = nz;
      return true;
    }
    // frustum
    const r0 = p.p0, r1 = p.p1, h = p.p2, rm = (r0 + r1) / 2, dr = (r1 - r0) / (2 * h);
    let best = -1e18, nx = 0, ny = 0, nz = 0;
    {
      const A = dx * dx + dy * dy - dr * dr * dz * dz, rr = rm + dr * oz;
      const B = ox * dx + oy * dy - dr * dz * rr, C = ox * ox + oy * oy - rr * rr;
      let w1 = 0, w2 = 0, n = 0;
      if (Math.abs(A) < 1e-9) { if (Math.abs(B) > 1e-9) { w1 = -C / (2 * B); n = 1; } } else {
        const D = B * B - A * C;
        if (D > 0) { const q = Math.sqrt(D); w1 = (-B + q) / A; w2 = (-B - q) / A; n = 2; }
      }
      for (let k = 0; k < n; k++) {
        const w = k ? w2 : w1, z = oz + w * dz, rz = rm + dr * z;
        if (z >= -h && z <= h && rz >= 0 && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = -dr * rz; }
      }
    }
    if (Math.abs(dz) > 1e-9) {
      for (let k = 0; k < 2; k++) {
        const zz = k ? -h : h, w = (zz - oz) / dz, x = ox + w * dx, y = oy + w * dy, rc = k ? r0 : r1;
        if (x * x + y * y <= rc * rc && w > best) { best = w; nx = 0; ny = 0; nz = k ? -1 : 1; }
      }
    }
    if (best < -1e17) return false;
    HW = best; HX = nx; HY = ny; HZ = nz;
    return true;
  }

  function render() {
    zb.fill(-1e9); cb.fill(0); db.fill(0); ib.fill(0);
    const inv = 1 / SCL;
    for (const p of prims) {
      const m = p.m, ex = p.sx, ey = p.sy, ez = p.sz;
      // local half extents of bounding box
      let hx, hy, hz;
      if (p.t === 2) { hx = hy = p.p1; hz = p.p0 + p.p1; }
      else if (p.t === 3) { hx = Math.max(p.p0, p.p1); hy = hx * ey; hz = p.p2; }
      else { hx = ex; hy = ey; hz = ez; }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const a = k & 1 ? hx : -hx, b = k & 2 ? hy : -hy, c = k & 4 ? hz : -hz;
        const wx = m[0] * a + m[1] * b + m[2] * c, wy = m[3] * a + m[4] * b + m[5] * c, wz = m[6] * a + m[7] * b + m[8] * c;
        const sx = CX + SCL * ((p.x + wx) * RX + (p.y + wy) * RY), sy = CY - SCL * ((p.x + wx) * UX + (p.y + wy) * UY + (p.z + wz) * UZ);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      x0 = Math.max(0, Math.floor(x0) - 1); x1 = Math.min(S - 1, Math.ceil(x1) + 1);
      y0 = Math.max(0, Math.floor(y0) - 1); y1 = Math.min(S - 1, Math.ceil(y1) + 1);
      // local-space ray setup (scaled space)
      const tx = (a, b, c) => [(m[0] * a + m[3] * b + m[6] * c) / ex, (m[1] * a + m[4] * b + m[7] * c) / ey, (m[2] * a + m[5] * b + m[8] * c) / ez];
      const l0 = tx(-p.x, -p.y, -p.z), lu = tx(RX, RY, 0), lv = tx(UX, UY, UZ), ld = tx(VX, VY, VZ);
      const ramp = p.mt;
      for (let py = y0; py <= y1; py++) {
        const v = (CY - py - 0.5) * inv;
        for (let px = x0; px <= x1; px++) {
          const u = (px + 0.5 - CX) * inv;
          const ox = l0[0] + u * lu[0] + v * lv[0], oy = l0[1] + u * lu[1] + v * lv[1], oz = l0[2] + u * lu[2] + v * lv[2];
          if (!hit(p, ox, oy, oz, ld[0], ld[1], ld[2])) continue;
          const i = py * S + px;
          if (HW <= zb[i]) continue;
          // normal: scaled-space normal / scale -> world
          let nx = HX / ex, ny = HY / ey, nz = HZ / ez;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          const nl = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          const q = 0.28 + 0.72 * (nl > 0 ? nl : 0);
          let rp = ramp;
          if (p.pat) {
            const o2 = p.pat(u * RX + v * UX + HW * VX, u * RY + v * UY + HW * VY, v * UZ + HW * VZ);
            if (o2) rp = o2;
          }
          zb[i] = HW; cb[i] = rp[q < 0.34 ? 0 : q < 0.6 ? 1 : q < 0.9 ? 2 : 3]; db[i] = rp[0]; ib[i] = p.id;
        }
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (cb[i]) {
          let c = cb[i];
          const z = zb[i], id = ib[i];
          if ((x > 0 && cb[i - 1] && ib[i - 1] !== id && zb[i - 1] - z > 3.5) || (x < S - 1 && cb[i + 1] && ib[i + 1] !== id && zb[i + 1] - z > 3.5) ||
              (y > 0 && cb[i - S] && ib[i - S] !== id && zb[i - S] - z > 3.5) || (y < S - 1 && cb[i + S] && ib[i + S] !== id && zb[i + S] - z > 3.5)) c = db[i];
          data[i] = c;
        } else if ((x > 0 && cb[i - 1]) || (x < S - 1 && cb[i + 1]) || (y > 0 && cb[i - S]) || (y < S - 1 && cb[i + S])) data[i] = OUT;
        else data[i] = 0;
      }
    }
    for (const s of sparks) if (s[0] > 0 && s[0] < S - 1 && s[1] > 0 && s[1] < S - 1) data[s[1] * S + s[0]] = s[2];
    ctx.putImageData(img, 0, 0);
  }

  // humanoid rig (facing +x). returns head centre and joint info
  const SK = mat("#eba87e"), INK = flat("#251728");
  function person(o) {
    const drop = o.drop || 0, dz = (o.bob || 0) - drop, tw = o.tw || 1, hs = o.hs || 1, hipz = 13 - drop;
    const sk = o.sk || SK, cl = o.cl, sl = o.sl || cl, gl = o.gl || sk;
    const sx = o.sx || 0, sy = o.sy || 0; // upper body lean offset
    if (!o.noLegs) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1, st = k ? (o.stR || 0) : (o.stL || 0), lf = k ? (o.lfR || 0) : (o.lfL || 0);
        Cp(0.3, s * 3.4, hipz, 0.5 + st, s * 3.6, 3.2 + lf, 2.5, o.ps);
        E(2.2 + st, s * 3.6, 2.1 + lf, 4.6, 2.9, 2.3, o.bt);
      }
    }
    if (!o.noTorso) E(sx, sy, 21 + dz, 5.4 * tw, 6.6 * tw, 7.5, cl);
    const hL = o.hL || [0.6, 8.4, 14.5 + dz], hR = o.hR || [0.6, -8.4, 14.5 + dz];
    const shz = 26 + dz;
    if (!o.noArms) {
      Cp(sx, 6.6 * tw + sy, shz, hL[0], hL[1], hL[2], 2.2, sl);
      Cp(sx, -6.6 * tw + sy, shz, hR[0], hR[1], hR[2], 2.2, sl);
      E(hL[0], hL[1], hL[2], 2.4, 2.4, 2.4, gl);
      E(hR[0], hR[1], hR[2], 2.4, 2.4, 2.4, gl);
    }
    const hx = 0.8 + sx, hy = sy, hz = 36.8 + dz;
    E(hx, hy, hz, 8.2 * hs, 8 * hs, 7.8 * hs, sk);
    const bl = o.blink || 0;
    if (!o.noEyes) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1;
        E(hx + 7.7 * hs, hy + s * 3.4 * hs, hz + 0.6, 1.2, 1.2, bl ? 0.5 : 2, INK);
      }
    }
    if (!o.noEyes) E(hx + 8.3 * hs, hy, hz - 1.4, 1.4, 1.4, 1.4, sk);
    return [hx, hy, hz];
  }
  const sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  // wavy trailing strip (scarf / feather / tail)
  function tail(x, y, z, n, dx, dy, dz, amp, T, ph, r0, r1, m0, m1) {
    let px = x, py = y, pz = z;
    for (let k = 0; k < n; k++) {
      const p = T - k * ph, g = (k + 1) / n;
      const nx = px + dx, ny = py + dy + amp * g * sin(p), nz = pz + dz + amp * 0.6 * g * cos(p);
      Cp(px, py, pz, nx, ny, nz, r0 + (r1 - r0) * g, k % 2 ? (m1 || m0) : m0);
      px = nx; py = ny; pz = nz;
    }
  }
  // ring of small balls in a plane spanned by unit vectors u and v
  function ring(cx, cy, cz, u, v, r, n, ph, rad, mt) {
    for (let k = 0; k < n; k++) {
      const a = ph + k / n * TAU, c = cos(a) * r, s = sin(a) * r;
      E(cx + u[0] * c + v[0] * s, cy + u[1] * c + v[1] * s, cz + u[2] * c + v[2] * s, rad, rad, rad, mt);
    }
  }

  const N = 48;
  const SV = mat("#d2dae8"), SV2 = mat("#a9b4cb"), WC = mat("#f4f7fc"), BL = mat("#7aa6e8"), BL2 = mat("#476cc0"), GD = mat("#f0b429"), HR = mat("#ffd95a"), PL = mat("#f0f7ff");
  const GL = flat("#ffffff"), GL2 = flat("#cfeaff");
  function scene(t) {
    SCL = 1.2; CY = 68;
    const T = t / N * TAU, br = sin(T), bl = (t >= 14 && t < 17) ? 1 : 0;
    // cloak streaming behind
    tail(-5, 0, 27, 4, -1.2, 0, -5, 2.8, T * 2, 0.8, 6.6, 5, WC, PL);
    const h = person({ cl: BL, sl: SV2, ps: BL2, bt: SV, bob: 0.5 * br, blink: bl,
      hL: [4.4, 11, 20], hR: [8.4, -4.4, 20.5 + 0.5 * br], gl: SV });
    E(0.8, 0, 22 + 0.5 * br, 5.8, 7.4, 4.2, SV2);
    Fr(0, 0, 17.4, 6.3, 6.2, 1.4, 1.22, GD);
    Fr(0, 0, 11, 7.4, 8.6, 3.6, 1.15, BL);
    // round shield on the left arm
    Fr(5.2, 11.4, 21, 6.6, 6.2, 1, 1, SV, [0, Math.PI / 2, 0]);
    E(6.4, 11.4, 21, 2, 2, 2, GD);
    // long glowing spear
    Cp(8.6, -4.4, 2, 9.4, -4.4, 52, 1, SV2);
    Fr(9.4, -4.4, 56, 2, 0.3, 4.4, 1, GL);
    E(9.4, -4.4, 53.6, 2, 2, 1, GD);
    if (t % 16 < 8) spk(9.4, -4.4, 61 + 0, 0xffffffff);
    // winged helm
    E(h[0] - 0.2, h[1], h[2] + 3.6, 9.2, 9.1, 6, SV);
    E(h[0] + 0.4, h[1], h[2] + 1.8, 9.8, 9.6, 1, SV2);
    E(h[0] - 6, h[1], h[2] - 4, 4, 8.4, 7.4, HR);
    for (let k = 0; k < 2; k++) {
      const s = k ? -1 : 1, fl = 0.12 * sin(T * 2 + k);
      Bx(h[0] - 1, h[1] + s * 10.6, h[2] + 7.2, 0.7, 5.2, 3.4, WC, [0, 0, s * 0.3 + fl]);
      Bx(h[0] - 1, h[1] + s * 14, h[2] + 9.6, 0.6, 3.4, 2.4, PL, [0, 0, s * 0.3 + fl]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return valkyrie_iso;
},
function(){
const spellblade_iso = (() => {
  // 蒼の魔法剣士　12fps・48コマ
  const S = 80, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(NN), cb = new Uint32Array(NN), db = new Uint32Array(NN), ib = new Int16Array(NN);
  const OUT = 0xff24141c;
  // 2:1 isometric camera (yaw 45, pitch 30). x = forward(right-down), y = left, z = up
  const RX = 0.70711, RY = -0.70711;
  const VX = 0.61237, VY = 0.61237, VZ = 0.5;
  const UX = -0.35355, UY = -0.35355, UZ = 0.86603;
  const LX = 0.102, LY = 0.530, LZ = 0.841;
  let SCL = 1.28, CX = 40, CY = 70;
  const prims = [], sparks = [];

  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function mix(a, b, k) { return a + (b - a) * k; }
  const matCache = {};
  function mat(hex) {
    if (matCache[hex]) return matCache[hex];
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const c = (f, sh, sk, wh) => pack(
      Math.min(255, mix(r * f, sh[0], sk) * (1 - wh) + 255 * wh),
      Math.min(255, mix(g * f, sh[1], sk) * (1 - wh) + 246 * wh),
      Math.min(255, mix(b * f, sh[2], sk) * (1 - wh) + 224 * wh));
    const dk = [28, 22, 58];
    return matCache[hex] = [c(0.55, dk, 0.22, 0), c(0.78, dk, 0.06, 0), c(1, dk, 0, 0), c(1.1, dk, 0, 0.3)];
  }
  function flat(hex) {
    const n = parseInt(hex.slice(1), 16), v = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    return [v, v, v, v];
  }
  function rot(ax, ay, az) {
    const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
    return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const YC = Math.cos(0.4), YS = Math.sin(0.4);
  function add(t, x, y, z, m, sx, sy, sz, p0, p1, p2, mt, pat) {
    const q = [YC * m[0] - YS * m[3], YC * m[1] - YS * m[4], YC * m[2] - YS * m[5], YS * m[0] + YC * m[3], YS * m[1] + YC * m[4], YS * m[2] + YC * m[5], m[6], m[7], m[8]];
    prims.push({ t, x: YC * x - YS * y, y: YS * x + YC * y, z, m: q, sx, sy, sz, p0, p1, p2, mt, pat, id: prims.length + 1 });
  }
  function E(x, y, z, rx, ry, rz, mt, r, pat) { add(0, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, rx, ry, rz, 0, 0, 0, mt, pat); }
  function Bx(x, y, z, hx, hy, hz, mt, r, pat) { add(1, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, hx, hy, hz, 0, 0, 0, mt, pat); }
  function Cp(x0, y0, z0, x1, y1, z1, r, mt, pat) {
    let ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(az) > 0.95) { hx = 1; hz = 0; }
    let ux = hy * az - hz * ay, uy = hz * ax - hx * az, uz = hx * ay - hy * ax;
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    add(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, [ux, vx, ax, uy, vy, ay, uz, vz, az], 1, 1, 1, L / 2, r, 0, mt, pat);
  }
  // frustum along local z: r0 bottom radius, r1 top radius, h half height, ky y/x ratio
  function Fr(x, y, z, r0, r1, h, ky, mt, r, pat) {
    add(3, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, 1, ky, 1, r0, r1, h, mt, pat);
  }
  function spk(x, y, z, c) {
    const xx = YC * x - YS * y; y = YS * x + YC * y; x = xx;
    sparks.push([Math.round(CX + SCL * (x * RX + y * RY)), Math.round(CY - SCL * (x * UX + y * UY + z * UZ)), c]);
  }

  let HW = 0, HX = 0, HY = 0, HZ = 0;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    const t = p.t;
    if (t === 0) {
      const a = dx * dx + dy * dy + dz * dz, b = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - 1;
      const D = b * b - a * c;
      if (D <= 0) return false;
      HW = (-b + Math.sqrt(D)) / a; HX = ox + HW * dx; HY = oy + HW * dy; HZ = oz + HW * dz;
      return true;
    }
    if (t === 1) {
      let lo = -1e9, hi = 1e9, ax = 0, sg = 1;
      if (Math.abs(dx) < 1e-9) { if (Math.abs(ox) > 1) return false; } else {
        let a = (-1 - ox) / dx, b = (1 - ox) / dx; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 0; sg = dx > 0 ? 1 : -1; }
      }
      if (Math.abs(dy) < 1e-9) { if (Math.abs(oy) > 1) return false; } else {
        let a = (-1 - oy) / dy, b = (1 - oy) / dy; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 1; sg = dy > 0 ? 1 : -1; }
      }
      if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > 1) return false; } else {
        let a = (-1 - oz) / dz, b = (1 - oz) / dz; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 2; sg = dz > 0 ? 1 : -1; }
      }
      if (lo > hi) return false;
      HW = hi; HX = ax === 0 ? sg : 0; HY = ax === 1 ? sg : 0; HZ = ax === 2 ? sg : 0;
      return true;
    }
    if (t === 2) {
      const hl = p.p0, r = p.p1;
      let best = -1e18, nx = 0, ny = 0, nz = 0;
      const A = dx * dx + dy * dy;
      if (A > 1e-9) {
        const b = ox * dx + oy * dy, c = ox * ox + oy * oy - r * r, D = b * b - A * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / A, z = oz + w * dz;
          if (z >= -hl && z <= hl) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = 0; }
        }
      }
      for (let k = 0; k < 2; k++) {
        const s = k ? -hl : hl, ez = oz - s;
        const a = A + dz * dz, b = ox * dx + oy * dy + ez * dz, c = ox * ox + oy * oy + ez * ez - r * r, D = b * b - a * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / a, z = oz + w * dz;
          if ((k ? z <= -hl : z >= hl) && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = z - s; }
        }
      }
      if (best < -1e17) return false;
      HW = best; HX = nx; HY = ny; HZ = nz;
      return true;
    }
    // frustum
    const r0 = p.p0, r1 = p.p1, h = p.p2, rm = (r0 + r1) / 2, dr = (r1 - r0) / (2 * h);
    let best = -1e18, nx = 0, ny = 0, nz = 0;
    {
      const A = dx * dx + dy * dy - dr * dr * dz * dz, rr = rm + dr * oz;
      const B = ox * dx + oy * dy - dr * dz * rr, C = ox * ox + oy * oy - rr * rr;
      let w1 = 0, w2 = 0, n = 0;
      if (Math.abs(A) < 1e-9) { if (Math.abs(B) > 1e-9) { w1 = -C / (2 * B); n = 1; } } else {
        const D = B * B - A * C;
        if (D > 0) { const q = Math.sqrt(D); w1 = (-B + q) / A; w2 = (-B - q) / A; n = 2; }
      }
      for (let k = 0; k < n; k++) {
        const w = k ? w2 : w1, z = oz + w * dz, rz = rm + dr * z;
        if (z >= -h && z <= h && rz >= 0 && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = -dr * rz; }
      }
    }
    if (Math.abs(dz) > 1e-9) {
      for (let k = 0; k < 2; k++) {
        const zz = k ? -h : h, w = (zz - oz) / dz, x = ox + w * dx, y = oy + w * dy, rc = k ? r0 : r1;
        if (x * x + y * y <= rc * rc && w > best) { best = w; nx = 0; ny = 0; nz = k ? -1 : 1; }
      }
    }
    if (best < -1e17) return false;
    HW = best; HX = nx; HY = ny; HZ = nz;
    return true;
  }

  function render() {
    zb.fill(-1e9); cb.fill(0); db.fill(0); ib.fill(0);
    const inv = 1 / SCL;
    for (const p of prims) {
      const m = p.m, ex = p.sx, ey = p.sy, ez = p.sz;
      // local half extents of bounding box
      let hx, hy, hz;
      if (p.t === 2) { hx = hy = p.p1; hz = p.p0 + p.p1; }
      else if (p.t === 3) { hx = Math.max(p.p0, p.p1); hy = hx * ey; hz = p.p2; }
      else { hx = ex; hy = ey; hz = ez; }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const a = k & 1 ? hx : -hx, b = k & 2 ? hy : -hy, c = k & 4 ? hz : -hz;
        const wx = m[0] * a + m[1] * b + m[2] * c, wy = m[3] * a + m[4] * b + m[5] * c, wz = m[6] * a + m[7] * b + m[8] * c;
        const sx = CX + SCL * ((p.x + wx) * RX + (p.y + wy) * RY), sy = CY - SCL * ((p.x + wx) * UX + (p.y + wy) * UY + (p.z + wz) * UZ);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      x0 = Math.max(0, Math.floor(x0) - 1); x1 = Math.min(S - 1, Math.ceil(x1) + 1);
      y0 = Math.max(0, Math.floor(y0) - 1); y1 = Math.min(S - 1, Math.ceil(y1) + 1);
      // local-space ray setup (scaled space)
      const tx = (a, b, c) => [(m[0] * a + m[3] * b + m[6] * c) / ex, (m[1] * a + m[4] * b + m[7] * c) / ey, (m[2] * a + m[5] * b + m[8] * c) / ez];
      const l0 = tx(-p.x, -p.y, -p.z), lu = tx(RX, RY, 0), lv = tx(UX, UY, UZ), ld = tx(VX, VY, VZ);
      const ramp = p.mt;
      for (let py = y0; py <= y1; py++) {
        const v = (CY - py - 0.5) * inv;
        for (let px = x0; px <= x1; px++) {
          const u = (px + 0.5 - CX) * inv;
          const ox = l0[0] + u * lu[0] + v * lv[0], oy = l0[1] + u * lu[1] + v * lv[1], oz = l0[2] + u * lu[2] + v * lv[2];
          if (!hit(p, ox, oy, oz, ld[0], ld[1], ld[2])) continue;
          const i = py * S + px;
          if (HW <= zb[i]) continue;
          // normal: scaled-space normal / scale -> world
          let nx = HX / ex, ny = HY / ey, nz = HZ / ez;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          const nl = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          const q = 0.28 + 0.72 * (nl > 0 ? nl : 0);
          let rp = ramp;
          if (p.pat) {
            const o2 = p.pat(u * RX + v * UX + HW * VX, u * RY + v * UY + HW * VY, v * UZ + HW * VZ);
            if (o2) rp = o2;
          }
          zb[i] = HW; cb[i] = rp[q < 0.34 ? 0 : q < 0.6 ? 1 : q < 0.9 ? 2 : 3]; db[i] = rp[0]; ib[i] = p.id;
        }
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (cb[i]) {
          let c = cb[i];
          const z = zb[i], id = ib[i];
          if ((x > 0 && cb[i - 1] && ib[i - 1] !== id && zb[i - 1] - z > 3.5) || (x < S - 1 && cb[i + 1] && ib[i + 1] !== id && zb[i + 1] - z > 3.5) ||
              (y > 0 && cb[i - S] && ib[i - S] !== id && zb[i - S] - z > 3.5) || (y < S - 1 && cb[i + S] && ib[i + S] !== id && zb[i + S] - z > 3.5)) c = db[i];
          data[i] = c;
        } else if ((x > 0 && cb[i - 1]) || (x < S - 1 && cb[i + 1]) || (y > 0 && cb[i - S]) || (y < S - 1 && cb[i + S])) data[i] = OUT;
        else data[i] = 0;
      }
    }
    for (const s of sparks) if (s[0] > 0 && s[0] < S - 1 && s[1] > 0 && s[1] < S - 1) data[s[1] * S + s[0]] = s[2];
    ctx.putImageData(img, 0, 0);
  }

  // humanoid rig (facing +x). returns head centre and joint info
  const SK = mat("#eba87e"), INK = flat("#251728");
  function person(o) {
    const drop = o.drop || 0, dz = (o.bob || 0) - drop, tw = o.tw || 1, hs = o.hs || 1, hipz = 13 - drop;
    const sk = o.sk || SK, cl = o.cl, sl = o.sl || cl, gl = o.gl || sk;
    const sx = o.sx || 0, sy = o.sy || 0; // upper body lean offset
    if (!o.noLegs) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1, st = k ? (o.stR || 0) : (o.stL || 0), lf = k ? (o.lfR || 0) : (o.lfL || 0);
        Cp(0.3, s * 3.4, hipz, 0.5 + st, s * 3.6, 3.2 + lf, 2.5, o.ps);
        E(2.2 + st, s * 3.6, 2.1 + lf, 4.6, 2.9, 2.3, o.bt);
      }
    }
    if (!o.noTorso) E(sx, sy, 21 + dz, 5.4 * tw, 6.6 * tw, 7.5, cl);
    const hL = o.hL || [0.6, 8.4, 14.5 + dz], hR = o.hR || [0.6, -8.4, 14.5 + dz];
    const shz = 26 + dz;
    if (!o.noArms) {
      Cp(sx, 6.6 * tw + sy, shz, hL[0], hL[1], hL[2], 2.2, sl);
      Cp(sx, -6.6 * tw + sy, shz, hR[0], hR[1], hR[2], 2.2, sl);
      E(hL[0], hL[1], hL[2], 2.4, 2.4, 2.4, gl);
      E(hR[0], hR[1], hR[2], 2.4, 2.4, 2.4, gl);
    }
    const hx = 0.8 + sx, hy = sy, hz = 36.8 + dz;
    E(hx, hy, hz, 8.2 * hs, 8 * hs, 7.8 * hs, sk);
    const bl = o.blink || 0;
    if (!o.noEyes) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1;
        E(hx + 7.7 * hs, hy + s * 3.4 * hs, hz + 0.6, 1.2, 1.2, bl ? 0.5 : 2, INK);
      }
    }
    if (!o.noEyes) E(hx + 8.3 * hs, hy, hz - 1.4, 1.4, 1.4, 1.4, sk);
    return [hx, hy, hz];
  }
  const sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  // wavy trailing strip (scarf / feather / tail)
  function tail(x, y, z, n, dx, dy, dz, amp, T, ph, r0, r1, m0, m1) {
    let px = x, py = y, pz = z;
    for (let k = 0; k < n; k++) {
      const p = T - k * ph, g = (k + 1) / n;
      const nx = px + dx, ny = py + dy + amp * g * sin(p), nz = pz + dz + amp * 0.6 * g * cos(p);
      Cp(px, py, pz, nx, ny, nz, r0 + (r1 - r0) * g, k % 2 ? (m1 || m0) : m0);
      px = nx; py = ny; pz = nz;
    }
  }
  // ring of small balls in a plane spanned by unit vectors u and v
  function ring(cx, cy, cz, u, v, r, n, ph, rad, mt) {
    for (let k = 0; k < n; k++) {
      const a = ph + k / n * TAU, c = cos(a) * r, s = sin(a) * r;
      E(cx + u[0] * c + v[0] * s, cy + u[1] * c + v[1] * s, cz + u[2] * c + v[2] * s, rad, rad, rad, mt);
    }
  }

  const N = 48;
  const NV = mat("#2a4690"), NV2 = mat("#17285a"), SV = mat("#d2dae8"), SV2 = mat("#a9b4cb"), BH = mat("#2f6bd0"), BR = mat("#6e3f1c"), GD = mat("#f0b429");
  const BG = flat("#9ccaff"), BG2 = flat("#ffffff");
  function scene(t) {
    CX = 33;
    const T = t / N * TAU, br = sin(T), bl = (t >= 8 && t < 11) ? 1 : 0;
    const ex = 1.5 * sin(T);
    const h = person({ drop: 2, cl: SV2, sl: SV, ps: NV2, bt: BR, bob: 0.5 * br, blink: bl,
      stL: 4.4, stR: -3, lfR: 0.6, sx: 1, hL: [2, 9, 18], hR: [10.5 + ex * 0.3, -2, 25] , gl: SV });
    Fr(0, 0, 17.2, 6, 5.9, 1.2, 1.2, BR);
    E(2.6, 0, 22, 3.8, 6.6, 3, SV);
    // half cape flipping on the left side
    Bx(-4.4 - 0.6 * sin(T * 2), 8.6, 22, 1, 4.4, 8.4, NV, [0, 0.2 + 0.1 * sin(T * 2), 0]);
    tail(-4.4, 8.6, 14, 3, -1.8, 0.5, -1, 2.8, T * 2, 0.8, 4.4, 3, NV, NV2);
    // blue hair and headband
    E(h[0] - 1.2, h[1], h[2] + 2.4, 9, 9, 7, BH);
    E(h[0] + 3.6, h[1], h[2] + 7, 5.6, 7.4, 2.4, BH);
    E(h[0] - 5, h[1], h[2] - 2, 4.4, 7.4, 6, BH);
    Fr(h[0], h[1], h[2] + 3.2, 9.2, 9.1, 0.8, 1, SV);
    tail(h[0] - 8, h[1], h[2] + 3, 3, -2, 0, -0.6, 2.2, T * 2, 0.9, 1.6, 1, NV);
    // rapier thrust forward, light running along it
    const bx = 10.5 + ex * 0.3;
    Cp(bx, -2, 25, bx + 22, -2, 26, 0.8, BG);
    Cp(bx + 1, -2, 25, bx + 21, -2, 26, 0.3, BG2);
    Bx(bx + 1.4, -2, 25.2, 0.7, 3.4, 0.7, GD);
    for (let k = 0; k < 3; k++) {
      const u = ((t * 2 + k * 16) % 48) / 48;
      spk(bx + 3 + 21 * u, -2, 27.6 + u, 0xffffffff);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return spellblade_iso;
},
function(){
const chronomancer_iso = (() => {
  // 時空の魔導士　12fps・60コマ
  const S = 80, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(NN), cb = new Uint32Array(NN), db = new Uint32Array(NN), ib = new Int16Array(NN);
  const OUT = 0xff24141c;
  // 2:1 isometric camera (yaw 45, pitch 30). x = forward(right-down), y = left, z = up
  const RX = 0.70711, RY = -0.70711;
  const VX = 0.61237, VY = 0.61237, VZ = 0.5;
  const UX = -0.35355, UY = -0.35355, UZ = 0.86603;
  const LX = 0.102, LY = 0.530, LZ = 0.841;
  let SCL = 1.28, CX = 40, CY = 70;
  const prims = [], sparks = [];

  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function mix(a, b, k) { return a + (b - a) * k; }
  const matCache = {};
  function mat(hex) {
    if (matCache[hex]) return matCache[hex];
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const c = (f, sh, sk, wh) => pack(
      Math.min(255, mix(r * f, sh[0], sk) * (1 - wh) + 255 * wh),
      Math.min(255, mix(g * f, sh[1], sk) * (1 - wh) + 246 * wh),
      Math.min(255, mix(b * f, sh[2], sk) * (1 - wh) + 224 * wh));
    const dk = [28, 22, 58];
    return matCache[hex] = [c(0.55, dk, 0.22, 0), c(0.78, dk, 0.06, 0), c(1, dk, 0, 0), c(1.1, dk, 0, 0.3)];
  }
  function flat(hex) {
    const n = parseInt(hex.slice(1), 16), v = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    return [v, v, v, v];
  }
  function rot(ax, ay, az) {
    const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
    return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const YC = Math.cos(0.4), YS = Math.sin(0.4);
  function add(t, x, y, z, m, sx, sy, sz, p0, p1, p2, mt, pat) {
    const q = [YC * m[0] - YS * m[3], YC * m[1] - YS * m[4], YC * m[2] - YS * m[5], YS * m[0] + YC * m[3], YS * m[1] + YC * m[4], YS * m[2] + YC * m[5], m[6], m[7], m[8]];
    prims.push({ t, x: YC * x - YS * y, y: YS * x + YC * y, z, m: q, sx, sy, sz, p0, p1, p2, mt, pat, id: prims.length + 1 });
  }
  function E(x, y, z, rx, ry, rz, mt, r, pat) { add(0, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, rx, ry, rz, 0, 0, 0, mt, pat); }
  function Bx(x, y, z, hx, hy, hz, mt, r, pat) { add(1, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, hx, hy, hz, 0, 0, 0, mt, pat); }
  function Cp(x0, y0, z0, x1, y1, z1, r, mt, pat) {
    let ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(az) > 0.95) { hx = 1; hz = 0; }
    let ux = hy * az - hz * ay, uy = hz * ax - hx * az, uz = hx * ay - hy * ax;
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    add(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, [ux, vx, ax, uy, vy, ay, uz, vz, az], 1, 1, 1, L / 2, r, 0, mt, pat);
  }
  // frustum along local z: r0 bottom radius, r1 top radius, h half height, ky y/x ratio
  function Fr(x, y, z, r0, r1, h, ky, mt, r, pat) {
    add(3, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, 1, ky, 1, r0, r1, h, mt, pat);
  }
  function spk(x, y, z, c) {
    const xx = YC * x - YS * y; y = YS * x + YC * y; x = xx;
    sparks.push([Math.round(CX + SCL * (x * RX + y * RY)), Math.round(CY - SCL * (x * UX + y * UY + z * UZ)), c]);
  }

  let HW = 0, HX = 0, HY = 0, HZ = 0;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    const t = p.t;
    if (t === 0) {
      const a = dx * dx + dy * dy + dz * dz, b = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - 1;
      const D = b * b - a * c;
      if (D <= 0) return false;
      HW = (-b + Math.sqrt(D)) / a; HX = ox + HW * dx; HY = oy + HW * dy; HZ = oz + HW * dz;
      return true;
    }
    if (t === 1) {
      let lo = -1e9, hi = 1e9, ax = 0, sg = 1;
      if (Math.abs(dx) < 1e-9) { if (Math.abs(ox) > 1) return false; } else {
        let a = (-1 - ox) / dx, b = (1 - ox) / dx; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 0; sg = dx > 0 ? 1 : -1; }
      }
      if (Math.abs(dy) < 1e-9) { if (Math.abs(oy) > 1) return false; } else {
        let a = (-1 - oy) / dy, b = (1 - oy) / dy; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 1; sg = dy > 0 ? 1 : -1; }
      }
      if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > 1) return false; } else {
        let a = (-1 - oz) / dz, b = (1 - oz) / dz; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 2; sg = dz > 0 ? 1 : -1; }
      }
      if (lo > hi) return false;
      HW = hi; HX = ax === 0 ? sg : 0; HY = ax === 1 ? sg : 0; HZ = ax === 2 ? sg : 0;
      return true;
    }
    if (t === 2) {
      const hl = p.p0, r = p.p1;
      let best = -1e18, nx = 0, ny = 0, nz = 0;
      const A = dx * dx + dy * dy;
      if (A > 1e-9) {
        const b = ox * dx + oy * dy, c = ox * ox + oy * oy - r * r, D = b * b - A * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / A, z = oz + w * dz;
          if (z >= -hl && z <= hl) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = 0; }
        }
      }
      for (let k = 0; k < 2; k++) {
        const s = k ? -hl : hl, ez = oz - s;
        const a = A + dz * dz, b = ox * dx + oy * dy + ez * dz, c = ox * ox + oy * oy + ez * ez - r * r, D = b * b - a * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / a, z = oz + w * dz;
          if ((k ? z <= -hl : z >= hl) && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = z - s; }
        }
      }
      if (best < -1e17) return false;
      HW = best; HX = nx; HY = ny; HZ = nz;
      return true;
    }
    // frustum
    const r0 = p.p0, r1 = p.p1, h = p.p2, rm = (r0 + r1) / 2, dr = (r1 - r0) / (2 * h);
    let best = -1e18, nx = 0, ny = 0, nz = 0;
    {
      const A = dx * dx + dy * dy - dr * dr * dz * dz, rr = rm + dr * oz;
      const B = ox * dx + oy * dy - dr * dz * rr, C = ox * ox + oy * oy - rr * rr;
      let w1 = 0, w2 = 0, n = 0;
      if (Math.abs(A) < 1e-9) { if (Math.abs(B) > 1e-9) { w1 = -C / (2 * B); n = 1; } } else {
        const D = B * B - A * C;
        if (D > 0) { const q = Math.sqrt(D); w1 = (-B + q) / A; w2 = (-B - q) / A; n = 2; }
      }
      for (let k = 0; k < n; k++) {
        const w = k ? w2 : w1, z = oz + w * dz, rz = rm + dr * z;
        if (z >= -h && z <= h && rz >= 0 && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = -dr * rz; }
      }
    }
    if (Math.abs(dz) > 1e-9) {
      for (let k = 0; k < 2; k++) {
        const zz = k ? -h : h, w = (zz - oz) / dz, x = ox + w * dx, y = oy + w * dy, rc = k ? r0 : r1;
        if (x * x + y * y <= rc * rc && w > best) { best = w; nx = 0; ny = 0; nz = k ? -1 : 1; }
      }
    }
    if (best < -1e17) return false;
    HW = best; HX = nx; HY = ny; HZ = nz;
    return true;
  }

  function render() {
    zb.fill(-1e9); cb.fill(0); db.fill(0); ib.fill(0);
    const inv = 1 / SCL;
    for (const p of prims) {
      const m = p.m, ex = p.sx, ey = p.sy, ez = p.sz;
      // local half extents of bounding box
      let hx, hy, hz;
      if (p.t === 2) { hx = hy = p.p1; hz = p.p0 + p.p1; }
      else if (p.t === 3) { hx = Math.max(p.p0, p.p1); hy = hx * ey; hz = p.p2; }
      else { hx = ex; hy = ey; hz = ez; }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const a = k & 1 ? hx : -hx, b = k & 2 ? hy : -hy, c = k & 4 ? hz : -hz;
        const wx = m[0] * a + m[1] * b + m[2] * c, wy = m[3] * a + m[4] * b + m[5] * c, wz = m[6] * a + m[7] * b + m[8] * c;
        const sx = CX + SCL * ((p.x + wx) * RX + (p.y + wy) * RY), sy = CY - SCL * ((p.x + wx) * UX + (p.y + wy) * UY + (p.z + wz) * UZ);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      x0 = Math.max(0, Math.floor(x0) - 1); x1 = Math.min(S - 1, Math.ceil(x1) + 1);
      y0 = Math.max(0, Math.floor(y0) - 1); y1 = Math.min(S - 1, Math.ceil(y1) + 1);
      // local-space ray setup (scaled space)
      const tx = (a, b, c) => [(m[0] * a + m[3] * b + m[6] * c) / ex, (m[1] * a + m[4] * b + m[7] * c) / ey, (m[2] * a + m[5] * b + m[8] * c) / ez];
      const l0 = tx(-p.x, -p.y, -p.z), lu = tx(RX, RY, 0), lv = tx(UX, UY, UZ), ld = tx(VX, VY, VZ);
      const ramp = p.mt;
      for (let py = y0; py <= y1; py++) {
        const v = (CY - py - 0.5) * inv;
        for (let px = x0; px <= x1; px++) {
          const u = (px + 0.5 - CX) * inv;
          const ox = l0[0] + u * lu[0] + v * lv[0], oy = l0[1] + u * lu[1] + v * lv[1], oz = l0[2] + u * lu[2] + v * lv[2];
          if (!hit(p, ox, oy, oz, ld[0], ld[1], ld[2])) continue;
          const i = py * S + px;
          if (HW <= zb[i]) continue;
          // normal: scaled-space normal / scale -> world
          let nx = HX / ex, ny = HY / ey, nz = HZ / ez;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          const nl = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          const q = 0.28 + 0.72 * (nl > 0 ? nl : 0);
          let rp = ramp;
          if (p.pat) {
            const o2 = p.pat(u * RX + v * UX + HW * VX, u * RY + v * UY + HW * VY, v * UZ + HW * VZ);
            if (o2) rp = o2;
          }
          zb[i] = HW; cb[i] = rp[q < 0.34 ? 0 : q < 0.6 ? 1 : q < 0.9 ? 2 : 3]; db[i] = rp[0]; ib[i] = p.id;
        }
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (cb[i]) {
          let c = cb[i];
          const z = zb[i], id = ib[i];
          if ((x > 0 && cb[i - 1] && ib[i - 1] !== id && zb[i - 1] - z > 3.5) || (x < S - 1 && cb[i + 1] && ib[i + 1] !== id && zb[i + 1] - z > 3.5) ||
              (y > 0 && cb[i - S] && ib[i - S] !== id && zb[i - S] - z > 3.5) || (y < S - 1 && cb[i + S] && ib[i + S] !== id && zb[i + S] - z > 3.5)) c = db[i];
          data[i] = c;
        } else if ((x > 0 && cb[i - 1]) || (x < S - 1 && cb[i + 1]) || (y > 0 && cb[i - S]) || (y < S - 1 && cb[i + S])) data[i] = OUT;
        else data[i] = 0;
      }
    }
    for (const s of sparks) if (s[0] > 0 && s[0] < S - 1 && s[1] > 0 && s[1] < S - 1) data[s[1] * S + s[0]] = s[2];
    ctx.putImageData(img, 0, 0);
  }

  // humanoid rig (facing +x). returns head centre and joint info
  const SK = mat("#eba87e"), INK = flat("#251728");
  function person(o) {
    const drop = o.drop || 0, dz = (o.bob || 0) - drop, tw = o.tw || 1, hs = o.hs || 1, hipz = 13 - drop;
    const sk = o.sk || SK, cl = o.cl, sl = o.sl || cl, gl = o.gl || sk;
    const sx = o.sx || 0, sy = o.sy || 0; // upper body lean offset
    if (!o.noLegs) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1, st = k ? (o.stR || 0) : (o.stL || 0), lf = k ? (o.lfR || 0) : (o.lfL || 0);
        Cp(0.3, s * 3.4, hipz, 0.5 + st, s * 3.6, 3.2 + lf, 2.5, o.ps);
        E(2.2 + st, s * 3.6, 2.1 + lf, 4.6, 2.9, 2.3, o.bt);
      }
    }
    if (!o.noTorso) E(sx, sy, 21 + dz, 5.4 * tw, 6.6 * tw, 7.5, cl);
    const hL = o.hL || [0.6, 8.4, 14.5 + dz], hR = o.hR || [0.6, -8.4, 14.5 + dz];
    const shz = 26 + dz;
    if (!o.noArms) {
      Cp(sx, 6.6 * tw + sy, shz, hL[0], hL[1], hL[2], 2.2, sl);
      Cp(sx, -6.6 * tw + sy, shz, hR[0], hR[1], hR[2], 2.2, sl);
      E(hL[0], hL[1], hL[2], 2.4, 2.4, 2.4, gl);
      E(hR[0], hR[1], hR[2], 2.4, 2.4, 2.4, gl);
    }
    const hx = 0.8 + sx, hy = sy, hz = 36.8 + dz;
    E(hx, hy, hz, 8.2 * hs, 8 * hs, 7.8 * hs, sk);
    const bl = o.blink || 0;
    if (!o.noEyes) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1;
        E(hx + 7.7 * hs, hy + s * 3.4 * hs, hz + 0.6, 1.2, 1.2, bl ? 0.5 : 2, INK);
      }
    }
    if (!o.noEyes) E(hx + 8.3 * hs, hy, hz - 1.4, 1.4, 1.4, 1.4, sk);
    return [hx, hy, hz];
  }
  const sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  // wavy trailing strip (scarf / feather / tail)
  function tail(x, y, z, n, dx, dy, dz, amp, T, ph, r0, r1, m0, m1) {
    let px = x, py = y, pz = z;
    for (let k = 0; k < n; k++) {
      const p = T - k * ph, g = (k + 1) / n;
      const nx = px + dx, ny = py + dy + amp * g * sin(p), nz = pz + dz + amp * 0.6 * g * cos(p);
      Cp(px, py, pz, nx, ny, nz, r0 + (r1 - r0) * g, k % 2 ? (m1 || m0) : m0);
      px = nx; py = ny; pz = nz;
    }
  }
  // ring of small balls in a plane spanned by unit vectors u and v
  function ring(cx, cy, cz, u, v, r, n, ph, rad, mt) {
    for (let k = 0; k < n; k++) {
      const a = ph + k / n * TAU, c = cos(a) * r, s = sin(a) * r;
      E(cx + u[0] * c + v[0] * s, cy + u[1] * c + v[1] * s, cz + u[2] * c + v[2] * s, rad, rad, rad, mt);
    }
  }

  const N = 60;
  const NV = mat("#2a4690"), NV2 = mat("#17285a"), GD = mat("#f0b429"), WH = mat("#f4f7fc"), SN = flat("#ffd95a"), GS = mat("#9ccaff"), SN2 = flat("#fff1a0"), TS = mat("#d2dae8");
  function scene(t) {
    const T = t / N * TAU, br = sin(T), bl = (t >= 44 && t < 47) ? 1 : 0;
    const star = (x, y, z) => (((Math.round(x * 0.7) * 5 + Math.round(y * 0.7) * 9 + Math.round(z * 0.8) * 13) % 9 + 9) % 9 === 0) ? mat("#ffd95a") : null;
    const sw = sin(T * 2) * 0.8;
    Fr(sw * 0.3, 0, 11.5, 9, 6.2, 9.4, 1.07, NV, null, star);
    Fr(sw * 0.4, 0, 2.6, 9.4, 9.2, 0.9, 1.07, GD);
    const h = person({ cl: NV2, sl: NV, ps: NV, bt: NV2, bob: 0.4 * br, blink: bl,
      hL: [3, 10, 26 + 0.8 * br], hR: [1, -8.2, 15] });
    Fr(0, 0, 18, 5.4, 5.3, 1, 1.2, GD);
    // white hair
    E(h[0] - 1.2, h[1], h[2] + 2.4, 9, 9, 7, TS);
    E(h[0] + 3.6, h[1], h[2] + 7, 5.6, 7.4, 2.4, TS);
    E(h[0] - 4.8, h[1], h[2] - 3, 4.6, 8, 7, TS);
    // pointed wizard cap tilt
    Fr(h[0] - 0.5, h[1], h[2] + 12, 6, 0.6, 5.6, 1, NV);
    Fr(h[0], h[1], h[2] + 7, 9.4, 9, 0.9, 1, NV2);
    // monocle
    ring(h[0] + 8.5, h[1] + 3.4, h[2] + 0.6, [0, 1, 0], [0, 0, 1], 2.9, 8, 0, 0.55, GD);
    Cp(h[0] + 8.5, h[1] + 3.4, h[2] - 2.3, h[0] + 6, h[1] + 7, h[2] - 9, 0.4, GD);
    // floating golden hourglass
    const fy = 1.6 * sin(T), hx = 3.6, hy = 13, hz = 35.6 + fy;
    Fr(hx, hy, hz + 3.6, 3.3, 0.9, 3.2, 1, GS);
    Fr(hx, hy, hz - 3.6, 0.9, 3.3, 3.2, 1, GS);
    Fr(hx, hy, hz + 7.2, 4, 4, 0.7, 1, GD);
    Fr(hx, hy, hz - 7.2, 4, 4, 0.7, 1, GD);
    const sd = (t % 30) / 30;
    E(hx, hy, hz - 5.6 + 0.9 * sd, 2.2 * (0.4 + sd * 0.6), 2.2 * (0.4 + sd * 0.6), 1.4 * (0.4 + sd * 0.6), SN);
    E(hx, hy, hz + 4.6, 2.4 * (1.1 - sd * 0.6), 2.4 * (1.1 - sd * 0.6), 1.6, SN);
    Cp(hx, hy, hz + 3, hx, hy, hz - 3, 0.3, SN2);
    spk(hx + 6 * cos(T * 2), hy + 6 * sin(T * 2), hz + 2 * sin(T * 4), 0xff5ad9ff);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return chronomancer_iso;
},
function(){
const beasttamer_iso = (() => {
  // 幼竜連れの魔獣使い　12fps・48コマ
  const S = 80, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(NN), cb = new Uint32Array(NN), db = new Uint32Array(NN), ib = new Int16Array(NN);
  const OUT = 0xff24141c;
  // 2:1 isometric camera (yaw 45, pitch 30). x = forward(right-down), y = left, z = up
  const RX = 0.70711, RY = -0.70711;
  const VX = 0.61237, VY = 0.61237, VZ = 0.5;
  const UX = -0.35355, UY = -0.35355, UZ = 0.86603;
  const LX = 0.102, LY = 0.530, LZ = 0.841;
  let SCL = 1.28, CX = 40, CY = 70;
  const prims = [], sparks = [];

  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function mix(a, b, k) { return a + (b - a) * k; }
  const matCache = {};
  function mat(hex) {
    if (matCache[hex]) return matCache[hex];
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const c = (f, sh, sk, wh) => pack(
      Math.min(255, mix(r * f, sh[0], sk) * (1 - wh) + 255 * wh),
      Math.min(255, mix(g * f, sh[1], sk) * (1 - wh) + 246 * wh),
      Math.min(255, mix(b * f, sh[2], sk) * (1 - wh) + 224 * wh));
    const dk = [28, 22, 58];
    return matCache[hex] = [c(0.55, dk, 0.22, 0), c(0.78, dk, 0.06, 0), c(1, dk, 0, 0), c(1.1, dk, 0, 0.3)];
  }
  function flat(hex) {
    const n = parseInt(hex.slice(1), 16), v = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    return [v, v, v, v];
  }
  function rot(ax, ay, az) {
    const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
    return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const YC = Math.cos(0.4), YS = Math.sin(0.4);
  function add(t, x, y, z, m, sx, sy, sz, p0, p1, p2, mt, pat) {
    const q = [YC * m[0] - YS * m[3], YC * m[1] - YS * m[4], YC * m[2] - YS * m[5], YS * m[0] + YC * m[3], YS * m[1] + YC * m[4], YS * m[2] + YC * m[5], m[6], m[7], m[8]];
    prims.push({ t, x: YC * x - YS * y, y: YS * x + YC * y, z, m: q, sx, sy, sz, p0, p1, p2, mt, pat, id: prims.length + 1 });
  }
  function E(x, y, z, rx, ry, rz, mt, r, pat) { add(0, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, rx, ry, rz, 0, 0, 0, mt, pat); }
  function Bx(x, y, z, hx, hy, hz, mt, r, pat) { add(1, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, hx, hy, hz, 0, 0, 0, mt, pat); }
  function Cp(x0, y0, z0, x1, y1, z1, r, mt, pat) {
    let ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(az) > 0.95) { hx = 1; hz = 0; }
    let ux = hy * az - hz * ay, uy = hz * ax - hx * az, uz = hx * ay - hy * ax;
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    add(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, [ux, vx, ax, uy, vy, ay, uz, vz, az], 1, 1, 1, L / 2, r, 0, mt, pat);
  }
  // frustum along local z: r0 bottom radius, r1 top radius, h half height, ky y/x ratio
  function Fr(x, y, z, r0, r1, h, ky, mt, r, pat) {
    add(3, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, 1, ky, 1, r0, r1, h, mt, pat);
  }
  function spk(x, y, z, c) {
    const xx = YC * x - YS * y; y = YS * x + YC * y; x = xx;
    sparks.push([Math.round(CX + SCL * (x * RX + y * RY)), Math.round(CY - SCL * (x * UX + y * UY + z * UZ)), c]);
  }

  let HW = 0, HX = 0, HY = 0, HZ = 0;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    const t = p.t;
    if (t === 0) {
      const a = dx * dx + dy * dy + dz * dz, b = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - 1;
      const D = b * b - a * c;
      if (D <= 0) return false;
      HW = (-b + Math.sqrt(D)) / a; HX = ox + HW * dx; HY = oy + HW * dy; HZ = oz + HW * dz;
      return true;
    }
    if (t === 1) {
      let lo = -1e9, hi = 1e9, ax = 0, sg = 1;
      if (Math.abs(dx) < 1e-9) { if (Math.abs(ox) > 1) return false; } else {
        let a = (-1 - ox) / dx, b = (1 - ox) / dx; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 0; sg = dx > 0 ? 1 : -1; }
      }
      if (Math.abs(dy) < 1e-9) { if (Math.abs(oy) > 1) return false; } else {
        let a = (-1 - oy) / dy, b = (1 - oy) / dy; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 1; sg = dy > 0 ? 1 : -1; }
      }
      if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > 1) return false; } else {
        let a = (-1 - oz) / dz, b = (1 - oz) / dz; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 2; sg = dz > 0 ? 1 : -1; }
      }
      if (lo > hi) return false;
      HW = hi; HX = ax === 0 ? sg : 0; HY = ax === 1 ? sg : 0; HZ = ax === 2 ? sg : 0;
      return true;
    }
    if (t === 2) {
      const hl = p.p0, r = p.p1;
      let best = -1e18, nx = 0, ny = 0, nz = 0;
      const A = dx * dx + dy * dy;
      if (A > 1e-9) {
        const b = ox * dx + oy * dy, c = ox * ox + oy * oy - r * r, D = b * b - A * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / A, z = oz + w * dz;
          if (z >= -hl && z <= hl) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = 0; }
        }
      }
      for (let k = 0; k < 2; k++) {
        const s = k ? -hl : hl, ez = oz - s;
        const a = A + dz * dz, b = ox * dx + oy * dy + ez * dz, c = ox * ox + oy * oy + ez * ez - r * r, D = b * b - a * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / a, z = oz + w * dz;
          if ((k ? z <= -hl : z >= hl) && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = z - s; }
        }
      }
      if (best < -1e17) return false;
      HW = best; HX = nx; HY = ny; HZ = nz;
      return true;
    }
    // frustum
    const r0 = p.p0, r1 = p.p1, h = p.p2, rm = (r0 + r1) / 2, dr = (r1 - r0) / (2 * h);
    let best = -1e18, nx = 0, ny = 0, nz = 0;
    {
      const A = dx * dx + dy * dy - dr * dr * dz * dz, rr = rm + dr * oz;
      const B = ox * dx + oy * dy - dr * dz * rr, C = ox * ox + oy * oy - rr * rr;
      let w1 = 0, w2 = 0, n = 0;
      if (Math.abs(A) < 1e-9) { if (Math.abs(B) > 1e-9) { w1 = -C / (2 * B); n = 1; } } else {
        const D = B * B - A * C;
        if (D > 0) { const q = Math.sqrt(D); w1 = (-B + q) / A; w2 = (-B - q) / A; n = 2; }
      }
      for (let k = 0; k < n; k++) {
        const w = k ? w2 : w1, z = oz + w * dz, rz = rm + dr * z;
        if (z >= -h && z <= h && rz >= 0 && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = -dr * rz; }
      }
    }
    if (Math.abs(dz) > 1e-9) {
      for (let k = 0; k < 2; k++) {
        const zz = k ? -h : h, w = (zz - oz) / dz, x = ox + w * dx, y = oy + w * dy, rc = k ? r0 : r1;
        if (x * x + y * y <= rc * rc && w > best) { best = w; nx = 0; ny = 0; nz = k ? -1 : 1; }
      }
    }
    if (best < -1e17) return false;
    HW = best; HX = nx; HY = ny; HZ = nz;
    return true;
  }

  function render() {
    zb.fill(-1e9); cb.fill(0); db.fill(0); ib.fill(0);
    const inv = 1 / SCL;
    for (const p of prims) {
      const m = p.m, ex = p.sx, ey = p.sy, ez = p.sz;
      // local half extents of bounding box
      let hx, hy, hz;
      if (p.t === 2) { hx = hy = p.p1; hz = p.p0 + p.p1; }
      else if (p.t === 3) { hx = Math.max(p.p0, p.p1); hy = hx * ey; hz = p.p2; }
      else { hx = ex; hy = ey; hz = ez; }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const a = k & 1 ? hx : -hx, b = k & 2 ? hy : -hy, c = k & 4 ? hz : -hz;
        const wx = m[0] * a + m[1] * b + m[2] * c, wy = m[3] * a + m[4] * b + m[5] * c, wz = m[6] * a + m[7] * b + m[8] * c;
        const sx = CX + SCL * ((p.x + wx) * RX + (p.y + wy) * RY), sy = CY - SCL * ((p.x + wx) * UX + (p.y + wy) * UY + (p.z + wz) * UZ);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      x0 = Math.max(0, Math.floor(x0) - 1); x1 = Math.min(S - 1, Math.ceil(x1) + 1);
      y0 = Math.max(0, Math.floor(y0) - 1); y1 = Math.min(S - 1, Math.ceil(y1) + 1);
      // local-space ray setup (scaled space)
      const tx = (a, b, c) => [(m[0] * a + m[3] * b + m[6] * c) / ex, (m[1] * a + m[4] * b + m[7] * c) / ey, (m[2] * a + m[5] * b + m[8] * c) / ez];
      const l0 = tx(-p.x, -p.y, -p.z), lu = tx(RX, RY, 0), lv = tx(UX, UY, UZ), ld = tx(VX, VY, VZ);
      const ramp = p.mt;
      for (let py = y0; py <= y1; py++) {
        const v = (CY - py - 0.5) * inv;
        for (let px = x0; px <= x1; px++) {
          const u = (px + 0.5 - CX) * inv;
          const ox = l0[0] + u * lu[0] + v * lv[0], oy = l0[1] + u * lu[1] + v * lv[1], oz = l0[2] + u * lu[2] + v * lv[2];
          if (!hit(p, ox, oy, oz, ld[0], ld[1], ld[2])) continue;
          const i = py * S + px;
          if (HW <= zb[i]) continue;
          // normal: scaled-space normal / scale -> world
          let nx = HX / ex, ny = HY / ey, nz = HZ / ez;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          const nl = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          const q = 0.28 + 0.72 * (nl > 0 ? nl : 0);
          let rp = ramp;
          if (p.pat) {
            const o2 = p.pat(u * RX + v * UX + HW * VX, u * RY + v * UY + HW * VY, v * UZ + HW * VZ);
            if (o2) rp = o2;
          }
          zb[i] = HW; cb[i] = rp[q < 0.34 ? 0 : q < 0.6 ? 1 : q < 0.9 ? 2 : 3]; db[i] = rp[0]; ib[i] = p.id;
        }
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (cb[i]) {
          let c = cb[i];
          const z = zb[i], id = ib[i];
          if ((x > 0 && cb[i - 1] && ib[i - 1] !== id && zb[i - 1] - z > 3.5) || (x < S - 1 && cb[i + 1] && ib[i + 1] !== id && zb[i + 1] - z > 3.5) ||
              (y > 0 && cb[i - S] && ib[i - S] !== id && zb[i - S] - z > 3.5) || (y < S - 1 && cb[i + S] && ib[i + S] !== id && zb[i + S] - z > 3.5)) c = db[i];
          data[i] = c;
        } else if ((x > 0 && cb[i - 1]) || (x < S - 1 && cb[i + 1]) || (y > 0 && cb[i - S]) || (y < S - 1 && cb[i + S])) data[i] = OUT;
        else data[i] = 0;
      }
    }
    for (const s of sparks) if (s[0] > 0 && s[0] < S - 1 && s[1] > 0 && s[1] < S - 1) data[s[1] * S + s[0]] = s[2];
    ctx.putImageData(img, 0, 0);
  }

  // humanoid rig (facing +x). returns head centre and joint info
  const SK = mat("#eba87e"), INK = flat("#251728");
  function person(o) {
    const drop = o.drop || 0, dz = (o.bob || 0) - drop, tw = o.tw || 1, hs = o.hs || 1, hipz = 13 - drop;
    const sk = o.sk || SK, cl = o.cl, sl = o.sl || cl, gl = o.gl || sk;
    const sx = o.sx || 0, sy = o.sy || 0; // upper body lean offset
    if (!o.noLegs) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1, st = k ? (o.stR || 0) : (o.stL || 0), lf = k ? (o.lfR || 0) : (o.lfL || 0);
        Cp(0.3, s * 3.4, hipz, 0.5 + st, s * 3.6, 3.2 + lf, 2.5, o.ps);
        E(2.2 + st, s * 3.6, 2.1 + lf, 4.6, 2.9, 2.3, o.bt);
      }
    }
    if (!o.noTorso) E(sx, sy, 21 + dz, 5.4 * tw, 6.6 * tw, 7.5, cl);
    const hL = o.hL || [0.6, 8.4, 14.5 + dz], hR = o.hR || [0.6, -8.4, 14.5 + dz];
    const shz = 26 + dz;
    if (!o.noArms) {
      Cp(sx, 6.6 * tw + sy, shz, hL[0], hL[1], hL[2], 2.2, sl);
      Cp(sx, -6.6 * tw + sy, shz, hR[0], hR[1], hR[2], 2.2, sl);
      E(hL[0], hL[1], hL[2], 2.4, 2.4, 2.4, gl);
      E(hR[0], hR[1], hR[2], 2.4, 2.4, 2.4, gl);
    }
    const hx = 0.8 + sx, hy = sy, hz = 36.8 + dz;
    E(hx, hy, hz, 8.2 * hs, 8 * hs, 7.8 * hs, sk);
    const bl = o.blink || 0;
    if (!o.noEyes) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1;
        E(hx + 7.7 * hs, hy + s * 3.4 * hs, hz + 0.6, 1.2, 1.2, bl ? 0.5 : 2, INK);
      }
    }
    if (!o.noEyes) E(hx + 8.3 * hs, hy, hz - 1.4, 1.4, 1.4, 1.4, sk);
    return [hx, hy, hz];
  }
  const sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  // wavy trailing strip (scarf / feather / tail)
  function tail(x, y, z, n, dx, dy, dz, amp, T, ph, r0, r1, m0, m1) {
    let px = x, py = y, pz = z;
    for (let k = 0; k < n; k++) {
      const p = T - k * ph, g = (k + 1) / n;
      const nx = px + dx, ny = py + dy + amp * g * sin(p), nz = pz + dz + amp * 0.6 * g * cos(p);
      Cp(px, py, pz, nx, ny, nz, r0 + (r1 - r0) * g, k % 2 ? (m1 || m0) : m0);
      px = nx; py = ny; pz = nz;
    }
  }
  // ring of small balls in a plane spanned by unit vectors u and v
  function ring(cx, cy, cz, u, v, r, n, ph, rad, mt) {
    for (let k = 0; k < n; k++) {
      const a = ph + k / n * TAU, c = cos(a) * r, s = sin(a) * r;
      E(cx + u[0] * c + v[0] * s, cy + u[1] * c + v[1] * s, cz + u[2] * c + v[2] * s, rad, rad, rad, mt);
    }
  }

  const N = 48;
  const GR = mat("#2f9a5c"), GR2 = mat("#1f6b45"), RD = mat("#de3a45"), BR = mat("#6e3f1c"), LB = mat("#b87a3c"), BU = mat("#5a9cf0"), BU2 = mat("#2f6bd0"), YL = mat("#ffd95a"), DB = mat("#4a2a14"), WH = mat("#f7f3e8");
  function scene(t) {
    const T = t / N * TAU, br = sin(T), bl = (t >= 28 && t < 31) ? 1 : 0;
    const fl = sin(T * 4);
    const h = person({ cl: GR, sl: GR, ps: DB, bt: BR, bob: 0.4 * br, blink: bl,
      hL: [3, 9, 20], hR: [2, -8.2, 16] });
    Fr(0, 0, 18, 5.6, 5.5, 1, 1.22, BR);
    E(2.6, 0, 18, 1.2, 2.6, 1.3, YL);
    // coiled whip on belt
    ring(3, 8.6, 17, [1, 0, 0], [0, 0, 1], 3.2, 8, 0, 1.2, LB);
    ring(3, 9.6, 17, [1, 0, 0], [0, 0, 1], 2.4, 7, 0.4, 1.1, BR);
    // red scarf with tail
    Fr(0.6, 0, 29.6, 5.2, 4.8, 1.2, 1.5, RD);
    tail(-3, 0, 28, 3, -2.2, 0, -1.6, 1.6, T * 2, 0.9, 1.8, 1.1, RD);
    // green cap
    E(h[0] - 0.4, h[1], h[2] + 5.4, 8.9, 8.7, 5, GR);
    Fr(h[0] + 0.6, h[1], h[2] + 3.4, 10.6, 10.2, 0.8, 1, GR2);
    E(h[0] - 4, h[1], h[2] - 1.6, 4.2, 7.6, 4.4, DB);
    // baby blue dragon on the left shoulder
    const bz = 1.1 * sin(T * 2);
    E(0.4, 11, 31.4 + bz, 3.8, 3.2, 3.2, BU);
    E(2.4, 11, 30.8 + bz, 1.8, 2.4, 2.2, YL);
    E(3.8, 11.4, 35.2 + bz, 2.8, 2.6, 2.6, BU);
    E(5.6, 11.4, 34.8 + bz, 1.6, 1.6, 1.2, BU2);
    E(5.2, 10.2, 36 + bz, 0.6, 0.6, 0.6, INK);
    Cp(3.8, 11.4, 37.8 + bz, 3.4, 11.4, 39.8 + bz, 0.5, YL);
    tail(-2.4, 11, 31 + bz, 3, -2, 0.6, -0.8, 1.4, T * 2, 0.9, 1.4, 0.6, BU2);
    for (let k = 0; k < 2; k++) {
      const s = k ? -1 : 1;
      E(0, 11 + s * 5.6, 34.6 + bz + fl * 1.6, 1.2, 4.2, 3, BU2, [s * (0.3 + 0.35 * fl), 0, 0]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return beasttamer_iso;
},
function(){
const artificer_iso = (() => {
  // 魔導具の技師　12fps・48コマ
  const S = 80, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(NN), cb = new Uint32Array(NN), db = new Uint32Array(NN), ib = new Int16Array(NN);
  const OUT = 0xff24141c;
  // 2:1 isometric camera (yaw 45, pitch 30). x = forward(right-down), y = left, z = up
  const RX = 0.70711, RY = -0.70711;
  const VX = 0.61237, VY = 0.61237, VZ = 0.5;
  const UX = -0.35355, UY = -0.35355, UZ = 0.86603;
  const LX = 0.102, LY = 0.530, LZ = 0.841;
  let SCL = 1.28, CX = 40, CY = 70;
  const prims = [], sparks = [];

  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function mix(a, b, k) { return a + (b - a) * k; }
  const matCache = {};
  function mat(hex) {
    if (matCache[hex]) return matCache[hex];
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const c = (f, sh, sk, wh) => pack(
      Math.min(255, mix(r * f, sh[0], sk) * (1 - wh) + 255 * wh),
      Math.min(255, mix(g * f, sh[1], sk) * (1 - wh) + 246 * wh),
      Math.min(255, mix(b * f, sh[2], sk) * (1 - wh) + 224 * wh));
    const dk = [28, 22, 58];
    return matCache[hex] = [c(0.55, dk, 0.22, 0), c(0.78, dk, 0.06, 0), c(1, dk, 0, 0), c(1.1, dk, 0, 0.3)];
  }
  function flat(hex) {
    const n = parseInt(hex.slice(1), 16), v = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    return [v, v, v, v];
  }
  function rot(ax, ay, az) {
    const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
    return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const YC = Math.cos(0.4), YS = Math.sin(0.4);
  function add(t, x, y, z, m, sx, sy, sz, p0, p1, p2, mt, pat) {
    const q = [YC * m[0] - YS * m[3], YC * m[1] - YS * m[4], YC * m[2] - YS * m[5], YS * m[0] + YC * m[3], YS * m[1] + YC * m[4], YS * m[2] + YC * m[5], m[6], m[7], m[8]];
    prims.push({ t, x: YC * x - YS * y, y: YS * x + YC * y, z, m: q, sx, sy, sz, p0, p1, p2, mt, pat, id: prims.length + 1 });
  }
  function E(x, y, z, rx, ry, rz, mt, r, pat) { add(0, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, rx, ry, rz, 0, 0, 0, mt, pat); }
  function Bx(x, y, z, hx, hy, hz, mt, r, pat) { add(1, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, hx, hy, hz, 0, 0, 0, mt, pat); }
  function Cp(x0, y0, z0, x1, y1, z1, r, mt, pat) {
    let ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(az) > 0.95) { hx = 1; hz = 0; }
    let ux = hy * az - hz * ay, uy = hz * ax - hx * az, uz = hx * ay - hy * ax;
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    add(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, [ux, vx, ax, uy, vy, ay, uz, vz, az], 1, 1, 1, L / 2, r, 0, mt, pat);
  }
  // frustum along local z: r0 bottom radius, r1 top radius, h half height, ky y/x ratio
  function Fr(x, y, z, r0, r1, h, ky, mt, r, pat) {
    add(3, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, 1, ky, 1, r0, r1, h, mt, pat);
  }
  function spk(x, y, z, c) {
    const xx = YC * x - YS * y; y = YS * x + YC * y; x = xx;
    sparks.push([Math.round(CX + SCL * (x * RX + y * RY)), Math.round(CY - SCL * (x * UX + y * UY + z * UZ)), c]);
  }

  let HW = 0, HX = 0, HY = 0, HZ = 0;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    const t = p.t;
    if (t === 0) {
      const a = dx * dx + dy * dy + dz * dz, b = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - 1;
      const D = b * b - a * c;
      if (D <= 0) return false;
      HW = (-b + Math.sqrt(D)) / a; HX = ox + HW * dx; HY = oy + HW * dy; HZ = oz + HW * dz;
      return true;
    }
    if (t === 1) {
      let lo = -1e9, hi = 1e9, ax = 0, sg = 1;
      if (Math.abs(dx) < 1e-9) { if (Math.abs(ox) > 1) return false; } else {
        let a = (-1 - ox) / dx, b = (1 - ox) / dx; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 0; sg = dx > 0 ? 1 : -1; }
      }
      if (Math.abs(dy) < 1e-9) { if (Math.abs(oy) > 1) return false; } else {
        let a = (-1 - oy) / dy, b = (1 - oy) / dy; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 1; sg = dy > 0 ? 1 : -1; }
      }
      if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > 1) return false; } else {
        let a = (-1 - oz) / dz, b = (1 - oz) / dz; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 2; sg = dz > 0 ? 1 : -1; }
      }
      if (lo > hi) return false;
      HW = hi; HX = ax === 0 ? sg : 0; HY = ax === 1 ? sg : 0; HZ = ax === 2 ? sg : 0;
      return true;
    }
    if (t === 2) {
      const hl = p.p0, r = p.p1;
      let best = -1e18, nx = 0, ny = 0, nz = 0;
      const A = dx * dx + dy * dy;
      if (A > 1e-9) {
        const b = ox * dx + oy * dy, c = ox * ox + oy * oy - r * r, D = b * b - A * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / A, z = oz + w * dz;
          if (z >= -hl && z <= hl) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = 0; }
        }
      }
      for (let k = 0; k < 2; k++) {
        const s = k ? -hl : hl, ez = oz - s;
        const a = A + dz * dz, b = ox * dx + oy * dy + ez * dz, c = ox * ox + oy * oy + ez * ez - r * r, D = b * b - a * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / a, z = oz + w * dz;
          if ((k ? z <= -hl : z >= hl) && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = z - s; }
        }
      }
      if (best < -1e17) return false;
      HW = best; HX = nx; HY = ny; HZ = nz;
      return true;
    }
    // frustum
    const r0 = p.p0, r1 = p.p1, h = p.p2, rm = (r0 + r1) / 2, dr = (r1 - r0) / (2 * h);
    let best = -1e18, nx = 0, ny = 0, nz = 0;
    {
      const A = dx * dx + dy * dy - dr * dr * dz * dz, rr = rm + dr * oz;
      const B = ox * dx + oy * dy - dr * dz * rr, C = ox * ox + oy * oy - rr * rr;
      let w1 = 0, w2 = 0, n = 0;
      if (Math.abs(A) < 1e-9) { if (Math.abs(B) > 1e-9) { w1 = -C / (2 * B); n = 1; } } else {
        const D = B * B - A * C;
        if (D > 0) { const q = Math.sqrt(D); w1 = (-B + q) / A; w2 = (-B - q) / A; n = 2; }
      }
      for (let k = 0; k < n; k++) {
        const w = k ? w2 : w1, z = oz + w * dz, rz = rm + dr * z;
        if (z >= -h && z <= h && rz >= 0 && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = -dr * rz; }
      }
    }
    if (Math.abs(dz) > 1e-9) {
      for (let k = 0; k < 2; k++) {
        const zz = k ? -h : h, w = (zz - oz) / dz, x = ox + w * dx, y = oy + w * dy, rc = k ? r0 : r1;
        if (x * x + y * y <= rc * rc && w > best) { best = w; nx = 0; ny = 0; nz = k ? -1 : 1; }
      }
    }
    if (best < -1e17) return false;
    HW = best; HX = nx; HY = ny; HZ = nz;
    return true;
  }

  function render() {
    zb.fill(-1e9); cb.fill(0); db.fill(0); ib.fill(0);
    const inv = 1 / SCL;
    for (const p of prims) {
      const m = p.m, ex = p.sx, ey = p.sy, ez = p.sz;
      // local half extents of bounding box
      let hx, hy, hz;
      if (p.t === 2) { hx = hy = p.p1; hz = p.p0 + p.p1; }
      else if (p.t === 3) { hx = Math.max(p.p0, p.p1); hy = hx * ey; hz = p.p2; }
      else { hx = ex; hy = ey; hz = ez; }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const a = k & 1 ? hx : -hx, b = k & 2 ? hy : -hy, c = k & 4 ? hz : -hz;
        const wx = m[0] * a + m[1] * b + m[2] * c, wy = m[3] * a + m[4] * b + m[5] * c, wz = m[6] * a + m[7] * b + m[8] * c;
        const sx = CX + SCL * ((p.x + wx) * RX + (p.y + wy) * RY), sy = CY - SCL * ((p.x + wx) * UX + (p.y + wy) * UY + (p.z + wz) * UZ);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      x0 = Math.max(0, Math.floor(x0) - 1); x1 = Math.min(S - 1, Math.ceil(x1) + 1);
      y0 = Math.max(0, Math.floor(y0) - 1); y1 = Math.min(S - 1, Math.ceil(y1) + 1);
      // local-space ray setup (scaled space)
      const tx = (a, b, c) => [(m[0] * a + m[3] * b + m[6] * c) / ex, (m[1] * a + m[4] * b + m[7] * c) / ey, (m[2] * a + m[5] * b + m[8] * c) / ez];
      const l0 = tx(-p.x, -p.y, -p.z), lu = tx(RX, RY, 0), lv = tx(UX, UY, UZ), ld = tx(VX, VY, VZ);
      const ramp = p.mt;
      for (let py = y0; py <= y1; py++) {
        const v = (CY - py - 0.5) * inv;
        for (let px = x0; px <= x1; px++) {
          const u = (px + 0.5 - CX) * inv;
          const ox = l0[0] + u * lu[0] + v * lv[0], oy = l0[1] + u * lu[1] + v * lv[1], oz = l0[2] + u * lu[2] + v * lv[2];
          if (!hit(p, ox, oy, oz, ld[0], ld[1], ld[2])) continue;
          const i = py * S + px;
          if (HW <= zb[i]) continue;
          // normal: scaled-space normal / scale -> world
          let nx = HX / ex, ny = HY / ey, nz = HZ / ez;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          const nl = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          const q = 0.28 + 0.72 * (nl > 0 ? nl : 0);
          let rp = ramp;
          if (p.pat) {
            const o2 = p.pat(u * RX + v * UX + HW * VX, u * RY + v * UY + HW * VY, v * UZ + HW * VZ);
            if (o2) rp = o2;
          }
          zb[i] = HW; cb[i] = rp[q < 0.34 ? 0 : q < 0.6 ? 1 : q < 0.9 ? 2 : 3]; db[i] = rp[0]; ib[i] = p.id;
        }
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (cb[i]) {
          let c = cb[i];
          const z = zb[i], id = ib[i];
          if ((x > 0 && cb[i - 1] && ib[i - 1] !== id && zb[i - 1] - z > 3.5) || (x < S - 1 && cb[i + 1] && ib[i + 1] !== id && zb[i + 1] - z > 3.5) ||
              (y > 0 && cb[i - S] && ib[i - S] !== id && zb[i - S] - z > 3.5) || (y < S - 1 && cb[i + S] && ib[i + S] !== id && zb[i + S] - z > 3.5)) c = db[i];
          data[i] = c;
        } else if ((x > 0 && cb[i - 1]) || (x < S - 1 && cb[i + 1]) || (y > 0 && cb[i - S]) || (y < S - 1 && cb[i + S])) data[i] = OUT;
        else data[i] = 0;
      }
    }
    for (const s of sparks) if (s[0] > 0 && s[0] < S - 1 && s[1] > 0 && s[1] < S - 1) data[s[1] * S + s[0]] = s[2];
    ctx.putImageData(img, 0, 0);
  }

  // humanoid rig (facing +x). returns head centre and joint info
  const SK = mat("#eba87e"), INK = flat("#251728");
  function person(o) {
    const drop = o.drop || 0, dz = (o.bob || 0) - drop, tw = o.tw || 1, hs = o.hs || 1, hipz = 13 - drop;
    const sk = o.sk || SK, cl = o.cl, sl = o.sl || cl, gl = o.gl || sk;
    const sx = o.sx || 0, sy = o.sy || 0; // upper body lean offset
    if (!o.noLegs) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1, st = k ? (o.stR || 0) : (o.stL || 0), lf = k ? (o.lfR || 0) : (o.lfL || 0);
        Cp(0.3, s * 3.4, hipz, 0.5 + st, s * 3.6, 3.2 + lf, 2.5, o.ps);
        E(2.2 + st, s * 3.6, 2.1 + lf, 4.6, 2.9, 2.3, o.bt);
      }
    }
    if (!o.noTorso) E(sx, sy, 21 + dz, 5.4 * tw, 6.6 * tw, 7.5, cl);
    const hL = o.hL || [0.6, 8.4, 14.5 + dz], hR = o.hR || [0.6, -8.4, 14.5 + dz];
    const shz = 26 + dz;
    if (!o.noArms) {
      Cp(sx, 6.6 * tw + sy, shz, hL[0], hL[1], hL[2], 2.2, sl);
      Cp(sx, -6.6 * tw + sy, shz, hR[0], hR[1], hR[2], 2.2, sl);
      E(hL[0], hL[1], hL[2], 2.4, 2.4, 2.4, gl);
      E(hR[0], hR[1], hR[2], 2.4, 2.4, 2.4, gl);
    }
    const hx = 0.8 + sx, hy = sy, hz = 36.8 + dz;
    E(hx, hy, hz, 8.2 * hs, 8 * hs, 7.8 * hs, sk);
    const bl = o.blink || 0;
    if (!o.noEyes) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1;
        E(hx + 7.7 * hs, hy + s * 3.4 * hs, hz + 0.6, 1.2, 1.2, bl ? 0.5 : 2, INK);
      }
    }
    if (!o.noEyes) E(hx + 8.3 * hs, hy, hz - 1.4, 1.4, 1.4, 1.4, sk);
    return [hx, hy, hz];
  }
  const sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  // wavy trailing strip (scarf / feather / tail)
  function tail(x, y, z, n, dx, dy, dz, amp, T, ph, r0, r1, m0, m1) {
    let px = x, py = y, pz = z;
    for (let k = 0; k < n; k++) {
      const p = T - k * ph, g = (k + 1) / n;
      const nx = px + dx, ny = py + dy + amp * g * sin(p), nz = pz + dz + amp * 0.6 * g * cos(p);
      Cp(px, py, pz, nx, ny, nz, r0 + (r1 - r0) * g, k % 2 ? (m1 || m0) : m0);
      px = nx; py = ny; pz = nz;
    }
  }
  // ring of small balls in a plane spanned by unit vectors u and v
  function ring(cx, cy, cz, u, v, r, n, ph, rad, mt) {
    for (let k = 0; k < n; k++) {
      const a = ph + k / n * TAU, c = cos(a) * r, s = sin(a) * r;
      E(cx + u[0] * c + v[0] * s, cy + u[1] * c + v[1] * s, cz + u[2] * c + v[2] * s, rad, rad, rad, mt);
    }
  }

  const N = 48;
  const LT = mat("#92582a"), LT2 = mat("#6e3f1c"), BS = mat("#f0b429"), SH = mat("#e6e0d0"), SV = mat("#a9b4cb"), SV2 = mat("#7a86a3"), DB = mat("#4a2a14"), LN = mat("#9ccaff");
  const GM = [flat("#2f6bd0"), flat("#5a9cf0"), flat("#9ccaff"), flat("#e8f6ff")];
  function scene(t) {
    SCL = 1.2; CY = 68;
    const T = t / N * TAU, br = sin(T), bl = (t >= 40 && t < 43) ? 1 : 0;
    const pulse = 0.5 + 0.5 * sin(T * 2);
    const h = person({ cl: SH, sl: SH, ps: LT2, bt: DB, bob: 0.4 * br, blink: bl,
      hL: [5.6, 12, 18], hR: [1, -8.2, 15], gl: LT2 });
    // tool apron
    Bx(5.2, 0, 19.4, 0.9, 5.4, 7.4, LT2);
    Bx(5.9, -2.6, 15.6, 0.6, 1.8, 1.6, LT);
    Bx(5.9, 2.8, 15.6, 0.6, 1.8, 1.6, LT);
    Fr(0, 0, 12.6, 6.4, 6.3, 0.9, 1.2, BS);
    // wrench with pulsing blue gem
    Cp(5.6, 13, 10, 6.6, 13, 30, 1.4, SV2);
    Bx(6.8, 13, 32.4, 2.6, 2, 2.4, SV);
    Bx(6.8, 13, 36, 3, 2, 1, SV);
    const gp = Math.floor(pulse * 3.99), gr = 1.5 + 0.9 * pulse;
    E(6.8, 13, 34.4, gr, gr, gr, GM[gp]);
    // brass goggles on the cap
    E(h[0] - 0.4, h[1], h[2] + 5.4, 8.9, 8.7, 5, LT);
    Fr(h[0] + 0.6, h[1], h[2] + 3.4, 10.4, 10, 0.8, 1, LT2);
    Fr(h[0] - 0.4, h[1], h[2] + 7.2, 9, 8.8, 0.8, 1, DB);
    for (let k = 0; k < 2; k++) {
      const s = k ? -1 : 1;
      Fr(h[0] + 7.6, h[1] + s * 3.8, h[2] + 7.4, 3.4, 3.4, 1, 1, BS, [0, 1.25, 0]);
      Fr(h[0] + 8.5, h[1] + s * 3.8, h[2] + 7.6, 2.3, 2.3, 0.7, 1, LN, [0, 1.25, 0]);
    }
    const g = (t % 24) / 24;
    spk(h[0] + 8.8, h[1] + 4.8 - 3 * g, h[2] + 9 - 1.4 * g, 0xffffffff);
    E(h[0] - 4, h[1], h[2] - 1.6, 4.2, 7.6, 4.4, LT2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return artificer_iso;
}
]);
