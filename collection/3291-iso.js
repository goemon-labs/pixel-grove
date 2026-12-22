window.pixelBatch("3291-iso",[
function(){
const bishop_iso = (() => {
  // 高位の司教　12fps・48コマ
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
  const RD = mat("#b3223a"), RD2 = mat("#7a1626"), WH = mat("#f7f3e8"), GD = mat("#f0b429"), GD2 = mat("#ffd95a"), PSK = mat("#ffd2a6");
  function scene(t) {
    SCL = 1.2; CY = 68;
    const T = t / N * TAU, br = sin(T), bl = (t >= 6 && t < 14) ? 1 : 0;
    Fr(0, 0, 11.5, 9.4, 6.4, 9.6, 1.08, RD);
    Fr(0, 0, 3, 9.8, 9.5, 2, 1.08, WH);
    Fr(0, 0, 4.6, 9.7, 9.6, 0.5, 1.08, GD);
    const h = person({ cl: RD, sl: RD, ps: RD2, bt: RD2, sk: PSK, bob: 0.4 * br, blink: bl,
      hL: [5.4, 10, 22], hR: [3.4, -7.8, 18], gl: WH });
    // white stole and gold belt
    Bx(5.8, 0, 21.4, 0.7, 2.6, 8.4, WH);
    Fr(0, 0, 18, 5.6, 5.5, 0.9, 1.2, GD);
    E(0.4, 0, 29.4, 6.2, 7.4, 1.8, WH);
    E(6.2, 0, 22, 0.9, 1.1, 1.1, GD);
    // beard + brows (white)
    E(h[0] + 5.6, h[1], h[2] - 5.4, 3.6, 5.2, 3.8, WH);
    E(h[0] - 1, h[1], h[2] + 1.5, 8.7, 8.6, 6.6, WH);
    E(h[0] + 3.8, h[1], h[2] + 6.4, 5.8, 7.8, 2.2, WH);
    // tall mitre
    Fr(h[0] - 0.4, h[1], h[2] + 12, 7.6, 3.6, 6, 0.95, WH);
    Fr(h[0] - 0.4, h[1], h[2] + 18, 3.4, 0.4, 1.2, 0.95, WH);
    Fr(h[0], h[1], h[2] + 6.2, 8.4, 8.2, 0.8, 1, GD);
    Bx(h[0] + 3.6, h[1], h[2] + 12, 0.6, 1, 4.4, GD);
    Bx(h[0] + 3.6, h[1], h[2] + 13, 0.6, 2.8, 0.9, GD);
    // golden crozier
    Cp(5.4, 10, 1, 5.4, 10, 48, 0.9, GD);
    for (let k = 0; k <= 7; k++) {
      const a = k / 7 * Math.PI * 1.35;
      E(5.4 + 4.4 * (1 - cos(a)) * 0.3 - 0, 10 + 4.4 * sin(a) * 0.0 - 4.4 * (1 - cos(a)) * 0.0, 50 + 4.6 * sin(a), 1, 1, 1, GD);
    }
    E(5.4, 10 - 3, 52.2, 1.3, 1.3, 1.3, GD2);
    if (t % 24 < 12) spk(5.4, 10, 58.5, 0xffa0f0ff);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return bishop_iso;
},
function(){
const vampirehunter_iso = (() => {
  // 魔物ハンター　12fps・48コマ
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
  const BK = mat("#1d1a26"), BK2 = mat("#34303f"), RD = mat("#b3223a"), RD2 = mat("#7a1626"), SV = mat("#d2dae8"), SV2 = mat("#a9b4cb"), LB = mat("#6e3f1c"), GD = mat("#f0b429"), WT = mat("#9ccaff");
  function scene(t) {
    SCL = 1.2; CY = 68;
    const T = t / N * TAU, br = sin(T), w = sin(T * 2);
    const bl = (t >= 4 && t < 7) ? 1 : 0;
    // long coat and red-lined cape flying behind
    Fr(0, 0, 11.4, 9.2, 6.4, 9.4, 1.08, BK);
    tail(-4.6, 0, 26, 4, -2, 0, -4.2, 3.6, T * 2, 0.8, 6.4, 4.8, RD2, BK);
    for (let k = 0; k < 3; k++) E(-6 - k * 2.6, 3 * sin(T * 2 - k * 0.8) * (k + 1) * 0.6, 4 - k * 0.8 + 2.4 * cos(T * 2 - k), 3.6, 4.4, 4.6, k % 2 ? BK : RD);
    const h = person({ cl: BK2, sl: BK, ps: BK, bt: BK, bob: 0.4 * br, blink: bl,
      hL: [6.2, 4.6, 22.2], hR: [11, -1.4, 22.6], gl: LB });
    Fr(0, 0, 17.6, 6.2, 6.1, 0.9, 1.2, LB);
    E(6.4, 0, 19, 1.4, 1.8, 1.6, SV);
    // crossbow
    Bx(9.4, 1.6, 22.2, 6, 0.9, 1.1, SV2);
    Bx(15, 1.6, 22.4, 0.8, 7.6, 0.8, SV);
    Cp(15, 9, 22.4, 8.4, 1.6, 22.6, 0.25, WT);
    Cp(15, -5.8, 22.4, 8.4, 1.6, 22.6, 0.25, WT);
    Cp(9, 1.6, 23.6, 20, 1.6, 23.6, 0.5, SV);
    // holy water vial and silver stake at the belt
    E(-0.4, -9, 16.4, 1.9, 1.9, 2.3, WT);
    Cp(1.2, 9.4, 19, -2.4, 10.4, 11, 0.8, SV);
    // wide brimmed hat
    E(h[0] - 0.4, h[1], h[2] + 8, 8.8, 8.7, 5.4, BK);
    Fr(h[0] + 0.4, h[1], h[2] + 5.8, 12, 11.6, 0.9, 1, BK2);
    Fr(h[0] - 0.4, h[1], h[2] + 7, 9, 8.9, 0.8, 1, RD);
    if (t % 24 < 4) spk(h[0] * 1 + 9, h[1] + 3.4, h[2] + 1.8, 0xffffffff);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return vampirehunter_iso;
},
function(){
const geomancer_iso = (() => {
  // 大地の風水士　12fps・48コマ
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
  const GR = mat("#2f9a5c"), GR2 = mat("#1f6b45"), YL = mat("#f0b429"), YL2 = mat("#ffd95a"), BR = mat("#6e3f1c"), CR = mat("#58c77a"), CR2 = mat("#a5ec9a"), DB = mat("#4a2a14");
  function scene(t) {
    SCL = 1.2; CY = 68;
    const T = t / N * TAU, br = sin(T), bl = (t >= 18 && t < 21) ? 1 : 0;
    const sw = 0.8 * sin(T * 2);
    Fr(sw * 0.3, 0, 11.4, 9.4, 6.4, 9.4, 1.07, GR);
    Fr(sw * 0.4, 0, 2.6, 9.8, 9.6, 0.9, 1.07, YL);
    Fr(sw * 0.35, 0, 7.4, 8.6, 8.2, 0.6, 1.07, YL);
    const h = person({ cl: GR2, sl: GR, ps: GR2, bt: DB, bob: 0.4 * br, blink: bl,
      hL: [5, 10, 21 + 0.5 * br], hR: [1, -8.2, 15] });
    Fr(0, 0, 18, 5.5, 5.4, 0.9, 1.2, YL);
    // big hood with bells
    E(h[0] - 3.4, h[1], h[2] + 1.4, 10, 10.8, 9.8, GR);
    E(h[0] - 1.2, h[1], h[2] + 9.4, 6.8, 7.6, 3.4, GR);
    Fr(h[0] - 0.4, h[1], h[2] - 6.4, 9, 8.8, 1.1, 1, YL);
    for (let k = 0; k < 3; k++) {
      const s = 1.2 * sin(T * 3 + k * 1.6);
      E(h[0] + 3.4 + k * 0.6, h[1] + 8.8 - k * 0.6 + s * 0.5, h[2] - 4.4 - k * 2.6, 1.2, 1.2, 1.5, YL2);
      E(h[0] + 3.4 + k * 0.6, h[1] - 8.8 + k * 0.6 - s * 0.5, h[2] - 4.4 - k * 2.6, 1.2, 1.2, 1.5, YL2);
    }
    // bell staff with rotating crystal
    Cp(5, 10, 1, 5.2, 10, 44, 0.9, BR);
    ring(5.2, 10, 44, [1, 0, 0], [0, 1, 0], 2.8, 6, 0, 0.8, YL2);
    Bx(5.2, 10, 51 + 1.2 * sin(T * 2), 3, 3, 3, CR, [0.6, 0.6, T]);
    Bx(5.2, 10, 51 + 1.2 * sin(T * 2), 1.7, 1.7, 1.7, CR2, [0.6, 0.6, T]);
    for (let k = 0; k < 2; k++) spk(5.2 + 5 * cos(T * 2 + k * 3.14), 10 + 5 * sin(T * 2 + k * 3.14), 52 + k, 0xffb0f0a0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return geomancer_iso;
},
function(){
const phantomthief_iso = (() => {
  // シルクハットの怪盗　12fps・48コマ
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
  const BK = mat("#1d1a26"), BK2 = mat("#34303f"), RD = mat("#de3a45"), RD2 = mat("#7a1626"), WH = mat("#f7f3e8"), GR = mat("#1f6b45");
  function scene(t) {
    SCL = 1.2; CY = 68;
    const T = t / N * TAU, br = sin(T), bl = (t >= 12 && t < 15) ? 1 : 0;
    // big flapping cape
    tail(-5, 0, 28, 4, -2.2, 0, -4.6, 5, T, 0.9, 7.4, 5.4, BK, RD2);
    tail(-5, 6, 27, 3, -1.6, 1.4, -4.4, 3.4, T + 1.2, 0.9, 3.8, 3, RD2, BK);
    tail(-5, -6, 27, 3, -1.6, -1.4, -4.4, 3.4, T + 2.4, 0.9, 3.8, 3, RD2, BK);
    const h = person({ cl: BK2, sl: BK, ps: BK, bt: BK, bob: 0.4 * br, blink: bl, noEyes: true,
      hL: [6.4, 9.2, 24], hR: [1, -8.2, 15], gl: WH });
    E(4.6, 0, 22, 2.2, 4.4, 6.6, WH);
    E(6.6, 0, 26.4, 1.2, 1.6, 1.4, RD);
    E(6.6, 0, 23.6, 0.9, 1.2, 2.2, RD);
    // rose
    Cp(6.4, 9.2, 24, 7.2, 9.4, 32, 0.4, GR);
    E(7.4, 9.4, 33.4, 2.1, 2.1, 1.8, RD);
    E(7.8 + 0.7 * sin(T * 2), 9.4, 34.2, 1.2, 1.2, 1, mat("#ff6a62"));
    // white mask with eye holes
    E(h[0] + 7.4, h[1], h[2] + 0.4, 1.9, 6.6, 3.9, WH);
    for (let k = 0; k < 2; k++) {
      const s = k ? -1 : 1;
      E(h[0] + 8.8, h[1] + s * 3.4, h[2] + 0.8, 1.2, 1.3, bl ? 0.5 : 1.9, INK);
    }
    // tall top hat
    Fr(h[0] - 0.4, h[1], h[2] + 12.6, 6.6, 6.4, 5.4, 1, BK);
    Fr(h[0] - 0.2, h[1], h[2] + 6.8, 10.8, 10.4, 0.7, 1, BK2);
    Fr(h[0] - 0.4, h[1], h[2] + 8.6, 6.8, 6.7, 1, 1, RD);
    E(h[0] - 4, h[1], h[2] - 1.6, 4.2, 7.6, 4.4, BK);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return phantomthief_iso;
},
function(){
const astrologer_iso = (() => {
  // 宮廷の占星術師　12fps・48コマ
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
  const NV = mat("#2a4690"), NV2 = mat("#17285a"), GD = mat("#f0b429"), GD2 = mat("#ffd95a"), TS = mat("#d2dae8"), WH = mat("#f7f3e8");
  const CO = flat("#fff1a0");
  function scene(t) {
    SCL = 1.2; CY = 68;
    const T = t / N * TAU, br = sin(T), bl = (t >= 26 && t < 29) ? 1 : 0;
    const star = (x, y, z) => (((Math.round(x * 0.7) * 5 + Math.round(y * 0.7) * 9 + Math.round(z * 0.8) * 13) % 8 + 8) % 8 === 0) ? mat("#ffd95a") : null;
    const sw = sin(T * 2) * 0.8;
    Fr(sw * 0.3, 0, 11.5, 9.4, 6.3, 9.4, 1.07, NV, null, star);
    Fr(sw * 0.4, 0, 2.6, 9.8, 9.6, 0.9, 1.07, GD);
    tail(-4.4, 0, 27, 3, -1.4, 0, -4.4, 2.2, T * 2, 0.8, 5.4, 4.4, NV2, NV);
    const h = person({ cl: NV2, sl: NV, ps: NV, bt: NV2, bob: 0.4 * br, blink: bl,
      hL: [3.4, 10.6, 25], hR: [4, 7.6, 24.6] });
    Fr(0, 0, 18, 5.5, 5.4, 0.9, 1.2, GD);
    E(0.4, 0, 29.4, 6.4, 7.6, 1.8, GD);
    // grey hair and golden crown
    E(h[0] - 1.2, h[1], h[2] + 2.4, 9, 9, 7, TS);
    E(h[0] + 3.6, h[1], h[2] + 7, 5.6, 7.4, 2.4, TS);
    E(h[0] - 4.8, h[1], h[2] - 3, 4.6, 8, 7, TS);
    Fr(h[0] - 0.2, h[1], h[2] + 8.6, 6.8, 7, 1.4, 1, GD);
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * TAU + 0.3;
      Fr(h[0] - 0.2 + cos(a) * 6.2, h[1] + sin(a) * 6.4, h[2] + 11.4, 1.4, 0.3, 1.8, 1, GD2);
    }
    // armillary sphere
    const cx = 4.4, cy = 13.6, cz = 34 + 1.2 * sin(T * 2);
    E(cx, cy, cz, 1.9, 1.9, 1.9, CO);
    ring(cx, cy, cz, [cos(T), sin(T), 0], [0, 0, 1], 6.6, 16, 0, 0.9, GD2);
    ring(cx, cy, cz, [cos(T + 1.05), sin(T + 1.05), 0], [0, 0, 1], 6.6, 16, 0.4, 0.9, GD);
    ring(cx, cy, cz, [cos(T * 2), sin(T * 2), 0], [-sin(T * 2) * 0.4, cos(T * 2) * 0.4, 0.9], 5, 12, 0, 0.8, GD2);
    spk(cx + 8 * cos(T * 2), cy + 8 * sin(T * 2), cz + 4 * sin(T * 4), 0xffffffff);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return astrologer_iso;
},
function(){
const cardgambler_iso = (() => {
  // トランプの勝負師　12fps・48コマ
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
  const GR = mat("#2f9a5c"), GR2 = mat("#1f6b45"), BK = mat("#1d1a26"), BK2 = mat("#34303f"), RD = mat("#de3a45"), WH = mat("#f7f3e8"), RDF = mat("#e8283a"), BKF = mat("#251728");
  function scene(t) {
    const T = t / N * TAU, br = sin(T), bl = (t >= 2 && t < 5) ? 1 : 0;
    const h = person({ cl: GR, sl: WH, ps: BK, bt: BK2, bob: 0.4 * br + 0.0, blink: bl, sx: 0,
      hL: [7.4, 9.4, 22.4], hR: [1, -8.2, 15] });
    // white shirt front, red tie, belt
    E(4.2, 0, 22.6, 2.6, 3.4, 6, WH);
    Bx(6.6, 0, 22.8, 0.6, 0.9, 3.8, RD);
    Fr(0, 0, 14.6, 5.6, 5.5, 0.9, 1.2, BK2);
    // three-card fan, marks flashing in turn
    for (let k = 0; k < 3; k++) {
      const a = (k - 1) * 0.5, rx = 7.4, ry = 9.4;
      const cy = ry - sin(a) * 4.4 * 0.9, cz = 22.4 + cos(a) * 4.4 + 0.4;
      const ph = ((t + k * 8) % 24) / 24, red = ph < 0.5;
      Bx(rx + 1.4, cy, cz, 0.4, 3.2, 4.4, WH, [a, 0, 0]);
      Bx(rx + 1.9, cy, cz, 0.4, 1.6, 1.8, red ? RDF : BKF, [a, 0, 0]);
      if (ph < 0.08) spk(rx + 3, cy + 2, cz + 3, 0xffffffff);
    }
    // black bowler hat, tilting slightly
    const tilt = 0.06 * sin(T * 2);
    E(h[0] - 0.4, h[1], h[2] + 6.6, 8.8, 8.7, 5.4, BK, [tilt, 0, 0]);
    Fr(h[0] + 0.4, h[1], h[2] + 4.6, 11, 10.6, 0.8, 1, BK2, [tilt, 0, 0]);
    Fr(h[0] - 0.4, h[1], h[2] + 5.8, 9, 8.9, 0.8, 1, RD, [tilt, 0, 0]);
    E(h[0] - 4, h[1], h[2] - 1.6, 4.2, 7.6, 4.4, BK);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return cardgambler_iso;
},
function(){
const exorcist_iso = (() => {
  // 退魔のエクソシスト　12fps・48コマ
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
  const BK = mat("#1d1a26"), BK2 = mat("#34303f"), SV = mat("#d2dae8"), SV2 = mat("#a9b4cb"), WH = mat("#f7f3e8"), BR = mat("#6e3f1c"), RDB = mat("#7a1626"), SS = flat("#ffffff"), HG = mat("#4a2a14");
  function scene(t) {
    SCL = 1.2; CY = 68;
    const T = t / N * TAU, br = sin(T), bl = (t >= 40 && t < 43) ? 1 : 0;
    const sw = 0.8 * sin(T * 2);
    Fr(sw * 0.3, 0, 11.4, 9.2, 6.4, 9.4, 1.08, BK);
    Fr(sw * 0.4, 0, 3, 9.6, 9.4, 0.7, 1.08, SV);
    Bx(6.4 + sw * 0.1, 0, 12, 0.5, 0.8, 8.6, SV2);
    const h = person({ cl: BK2, sl: BK, ps: BK, bt: BK, bob: 0.4 * br, blink: bl,
      hL: [6, 10, 22.4], hR: [7, -8.6, 34], gl: SK });
    E(0.4, 0, 28.8, 6, 7.4, 1.8, SV);
    Fr(0, 0, 18, 5.5, 5.4, 0.9, 1.2, SV2);
    E(5.2, 0, 24, 0.9, 1.1, 1.1, SV);
    // open bible
    Bx(6.2, 10, 21.2, 1.4, 3.4, 4.2, BR, [0, -0.5, 0.2]);
    Bx(6.7, 8.2, 22.4, 0.6, 2.8, 3.6, WH, [0, -0.5, 0.2]);
    Bx(6.7, 11.8, 22.4, 0.6, 2.8, 3.6, WH, [0, -0.5, -0.2]);
    // short black hair
    E(h[0] - 1.2, h[1], h[2] + 2.4, 9, 9, 7, BK);
    E(h[0] + 3.8, h[1], h[2] + 7.2, 5.4, 7.2, 2.2, BK);
    E(h[0] - 4.6, h[1], h[2] - 2, 4.4, 7.8, 6.4, BK);
    // raised silver cross
    const cx = 7.6, cy = -9.4, cz = 40;
    Bx(cx, cy, cz, 0.9, 0.9, 5.2, SV);
    Bx(cx, cy, cz + 1.6, 0.9, 3.2, 0.9, SV);
    E(cx, cy, cz + 1.6, 1.2, 1.2, 1.2, SS);
    // holy halo expanding once
    if (t < 30) {
      const r = 3 + t * 0.34;
      for (let k = 0; k < 14; k++) {
        const a = k / 14 * TAU;
        spk(cx, cy + r * cos(a), cz + 1.6 + r * sin(a), 0xffffffff);
      }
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
return exorcist_iso;
},
function(){
const royalguard_iso = (() => {
  // 王宮の近衛兵　12fps・48コマ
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
  const SV = mat("#d2dae8"), SV2 = mat("#a9b4cb"), RD = mat("#b3223a"), RD2 = mat("#7a1626"), GD = mat("#f0b429"), WH = mat("#f7f3e8"), DB = mat("#4a2a14"), BK = mat("#34303f");
  function scene(t) {
    SCL = 1.2; CY = 68;
    const T = t / N * TAU, bl = (t >= 32 && t < 35) ? 1 : 0;
    const h = person({ tw: 1.1, cl: SV2, sl: SV2, ps: WH, bt: BK, bob: 0, blink: bl,
      hL: [4.6, 10, 21], hR: [1, -8.4, 15], gl: SV });
    // red tabard with gold trim
    Bx(5.8, 0, 19, 0.7, 4.6, 8.6, RD);
    Bx(5.9, 0, 12.4, 0.6, 3.6, 2.6, RD2);
    Fr(0, 0, 17, 6.2, 6.1, 1.1, 1.22, GD);
    E(0.6, 0, 26.2, 5.6, 7.6, 3, SV);
    E(0, 8.4, 27.6, 3.6, 3, 2.6, SV);
    E(0, -8.4, 27.6, 3.6, 3, 2.6, SV);
    // halberd
    Cp(4.6, 10, 1, 5, 10, 50, 0.9, DB);
    Bx(5, 10.4, 46, 0.8, 4.8, 3.2, SV, [0, 0, 0.1]);
    Bx(5, 8, 47, 0.8, 1.2, 1.4, RD);
    Fr(5, 10, 53.4, 1.1, 0.3, 3, 1, SV);
    Fr(5, 10, 24, 1.3, 1.3, 0.8, 1, GD);
    // plumed silver helm
    E(h[0] - 0.2, h[1], h[2] + 2.4, 9.4, 9.2, 7.8, SV);
    E(h[0] + 8.2, h[1], h[2] + 3.4, 1.2, 4.2, 2.8, SV2);
    Bx(h[0] + 8.6, h[1], h[2] + 3.4, 0.5, 0.5, 2, BK);
    Fr(h[0] - 0.2, h[1], h[2] + 3, 9.8, 9.7, 0.7, 1, GD);
    E(h[0] - 2, h[1], h[2] + 10, 2.2, 2.2, 1.8, GD);
    tail(h[0] - 3, h[1], h[2] + 11, 5, -1.9, 0, 0.1, 3.4, T * 2, 0.8, 2.4, 1.4, RD, RD2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return royalguard_iso;
},
function(){
const herbalist_iso = (() => {
  // 森の薬草師　12fps・48コマ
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
  const GR = mat("#2f9a5c"), GR2 = mat("#1f6b45"), GR3 = mat("#58c77a"), BS = mat("#b87a3c"), BS2 = mat("#6e3f1c"), DB = mat("#4a2a14"), YL = mat("#f0b429"), VL = flat("#b8f5b0");
  const GL = flat("#b8f5b0"), GL2 = flat("#f4fff0");
  function scene(t) {
    const T = t / N * TAU, br = sin(T), bl = (t >= 36 && t < 39) ? 1 : 0;
    const sw = 0.7 * sin(T * 2);
    Fr(sw * 0.3, 0, 11.4, 9.4, 6.4, 9.4, 1.07, GR);
    Fr(sw * 0.4, 0, 2.6, 9.8, 9.6, 0.8, 1.07, GR2);
    // woven basket on the back
    const wv = (x, y, z) => ((Math.round(x * 0.9) + Math.round(z * 0.9)) & 1) ? BS2 : null;
    E(-7.4, 0, 21, 4.2, 6.4, 6.6, BS, null, wv);
    E(-8.4, 0, 27, 3, 5, 2, GR3);
    E(-8.6, 2.4, 28.6, 2.2, 1.2, 2.2, GR);
    Cp(-1, 6, 28, -5.6, 4.6, 24, 0.8, BS2);
    Cp(-1, -6, 28, -5.6, -4.6, 24, 0.8, BS2);
    const h = person({ cl: GR2, sl: GR, ps: GR2, bt: DB, bob: 0.4 * br, blink: bl,
      hL: [5.6, 10, 22 + 0.6 * br], hR: [1.4, -8.2, 15] });
    Fr(0, 0, 18, 5.5, 5.4, 0.9, 1.2, BS2);
    // glowing herb bundle
    for (let k = 0; k < 4; k++) {
      const a = (k - 1.5) * 0.28;
      Cp(5.6, 10, 22.6, 5.6 + sin(a) * 2, 10 + a * 6, 28 + cos(a) * 3.4, 0.7, GR3);
      E(5.6 + sin(a) * 2, 10 + a * 6, 29 + cos(a) * 3.4, 1.4, 1.4, 1.6, k % 2 ? GL : GR3);
    }
    // green vial on the belt
    E(5, -6.4, 17, 1.6, 1.6, 2.4, VL);
    Cp(5, -6.4, 19.2, 5, -6.4, 20.4, 0.5, BS2);
    // hood
    E(h[0] - 3.4, h[1], h[2] + 1.8, 10, 10.6, 9.6, GR);
    E(h[0] - 1.2, h[1], h[2] + 9.2, 6.8, 7.4, 3.2, GR);
    Fr(h[0] - 0.4, h[1], h[2] - 6.4, 9, 8.8, 1.1, 1, GR2);
    for (let k = 0; k < 4; k++) {
      const u = ((t + k * 12) % 48) / 48;
      spk(5.6 + 3 * sin(T * 2 + k * 1.7), 10 + 2.6 * cos(T + k * 2), 30 + 14 * u, 0xffa8f0a8);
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
return herbalist_iso;
},
function(){
const skycaptain_iso = (() => {
  // 飛空艇の船長　12fps・48コマ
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
  const LT = mat("#92582a"), LT2 = mat("#6e3f1c"), BS = mat("#f0b429"), RD = mat("#de3a45"), RD2 = mat("#b3223a"), DB = mat("#4a2a14"), LN = mat("#9ccaff"), WH = mat("#f7f3e8");
  function scene(t) {
    SCL = 1.2; CY = 68;
    const T = t / N * TAU, br = sin(T), bl = (t >= 20 && t < 23) ? 1 : 0;
    const sw = 0.8 * sin(T * 2);
    Fr(sw * 0.3, 0, 11.4, 9.4, 6.4, 9.4, 1.07, LT);
    Fr(sw * 0.4, 0, 2.6, 9.8, 9.6, 0.8, 1.07, LT2);
    // buttons and belt
    for (let k = 0; k < 3; k++) E(6.2, 0, 10 + k * 3.4, 0.9, 0.9, 0.9, BS);
    Fr(0, 0, 17.6, 6.2, 6.1, 0.9, 1.2, LT2);
    E(6.4, 0, 17.6, 1, 2.2, 1.6, BS);
    const h = person({ tw: 1.05, cl: LT2, sl: LT, ps: DB, bt: DB, bob: 0.9 * br, blink: bl,
      hL: [6, 9.4, 22.4], hR: [1, -8.4, 15], gl: LT2 });
    // compass in the hand
    Fr(6.4, 9.8, 25, 2.9, 2.9, 0.7, 1, BS, [0.2, 0, 0]);
    Fr(6.4, 9.8, 25.8, 2.1, 2.1, 0.4, 1, WH, [0.2, 0, 0]);
    Cp(6.4 + 1.8 * cos(T * 2), 9.8 + 1.8 * sin(T * 2), 26.3, 6.4 - 1.8 * cos(T * 2), 9.8 - 1.8 * sin(T * 2), 26.3, 0.4, RD);
    // red muffler streaming in the wind
    Fr(0.6, 0, 29.6, 5.4, 5, 1.4, 1.5, RD);
    tail(-3, 1, 28.6, 5, -2.8, 1.4, 1, 5, T * 2, 0.8, 2.8, 1.6, RD, RD2);
    // leather cap with goggles on forehead
    E(h[0] - 0.4, h[1], h[2] + 5.6, 8.9, 8.7, 5.4, LT);
    Fr(h[0] + 0.6, h[1], h[2] + 3.6, 10.2, 9.9, 0.7, 1, LT2);
    Fr(h[0] - 0.4, h[1], h[2] + 7.4, 8.9, 8.8, 0.7, 1, DB);
    for (let k = 0; k < 2; k++) {
      const s = k ? -1 : 1;
      Fr(h[0] + 6.8, h[1] + s * 3.8, h[2] + 7.8, 3.3, 3.3, 1, 1, BS, [0, 1.15, 0]);
      Fr(h[0] + 7.7, h[1] + s * 3.8, h[2] + 8, 2.2, 2.2, 0.7, 1, LN, [0, 1.15, 0]);
    }
    const g = (t % 24) / 24;
    spk(h[0] + 8.2, h[1] + 4.8 - 3 * g, h[2] + 9.6 - 1.2 * g, 0xffffffff);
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
return skycaptain_iso;
}
]);
