window.pixelBatch("3651-iso",[
function(){
const hooparcade_iso = (() => {
  const S = 84;
  const N = 36;
  const cx = 42, cy = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [30, 22, 46],     // 1 outline
    [138, 24, 42],    // 2 red deep
    [214, 44, 54],    // 3 red mid
    [255, 114, 108],  // 4 red light
    [40, 48, 84],     // 5 navy deep
    [62, 76, 124],    // 6 navy mid
    [98, 118, 172],   // 7 navy light
    [164, 174, 196],  // 8 board cool shade
    [224, 230, 242],  // 9 board white mid
    [255, 255, 255],  // 10 pure white / net / glint
    [186, 84, 20],    // 11 orange deep
    [244, 134, 34],   // 12 orange mid
    [255, 194, 88],   // 13 orange highlight
    [92, 102, 134],   // 14 cage wire
    [255, 236, 124],  // 15 bulb glow gold
    [22, 26, 44],     // 16 interior shadow
    [194, 204, 222],  // 17 net shade
    [76, 52, 68],     // 18 chute dark
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;

  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) {
    return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z];
  }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn, bias = 0) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx;
        const x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn, bias = 0) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y;
        const z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn, bias = 0) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx);
        const z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function tri3D(p0, p1, p2, fn) {
    const a = proj(p0[0], p0[1], p0[2]), b = proj(p1[0], p1[1], p1[2]), c = proj(p2[0], p2[1], p2[2]);
    const minX = Math.max(2, Math.floor(Math.min(a[0], b[0], c[0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(a[0], b[0], c[0])));
    const minY = Math.max(2, Math.floor(Math.min(a[1], b[1], c[1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(a[1], b[1], c[1])));
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 0.01) return;
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const w0 = ((b[0] - sx) * (c[1] - sy) - (b[1] - sy) * (c[0] - sx)) / area;
        const w1 = ((c[0] - sx) * (a[1] - sy) - (c[1] - sy) * (a[0] - sx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
        const d = w0 * a[2] + w1 * b[2] + w2 * c[2];
        const colv = typeof fn === "function" ? fn(w0, w1, w2) : fn;
        if (colv) plot(sx, sy, d, colv);
      }
    }
  }
  function quad3D(p0, p1, p2, p3, c) {
    tri3D(p0, p1, p2, c);
    tri3D(p0, p2, p3, c);
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function seg3D(p0, p1, c, bias = 0) {
    const a = proj(p0[0], p0[1], p0[2]), b = proj(p1[0], p1[1], p1[2]);
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      plot(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + bias, c);
    }
  }
  function drawBall(bx, by, bz, r, bias = 0) {
    const p = proj(bx, by, bz);
    for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
      for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r + 0.5) continue;
        const nz = Math.sqrt(Math.max(0, r * r - d2)) / r;
        let c = 12;
        if (dx + dy < -r * 0.4) c = 13;
        else if (dx + dy > r * 0.4 || d2 > r * r - 1.8) c = 11;
        if (dx === -1 && dy === -1) c = 10;
        if (Math.abs(dy) < 0.6 && Math.abs(dx) < r * 0.9) c = 11;
        if (Math.abs(dx) < 0.6 && Math.abs(dy) < r * 0.9) c = 11;
        plot(p[0] + dx, p[1] + dy, p[2] + nz * r + bias, c);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    // Lower cabinet base (facing +y front-left)
    box(-13, -15, 0, 13, 15, 16, 16,
      (x, z) => {
        if (x < -10 || x > 10) return z > 13 ? 4 : 3;
        if (z >= 10 && z <= 13) return 18;
        if (z >= 7 && z <= 9) return 3;
        if (z >= 2 && z <= 3) return 3;
        return z < 6 ? 5 : 6;
      },
      (y, z) => {
        if (y > 12 || y < -12) return 2;
        if (z >= 12 && z <= 14) return 3;
        if (z >= 2 && z <= 4) return 3;
        return 5;
      }
    );

    // Slanted blue/dark ball return deck resting inside lower cabinet
    quad3D([-11, 14, 15], [11, 14, 15], [11, -13, 21], [-11, -13, 21],
      (w0, w1, w2) => w2 > 0.72 ? 5 : w1 > 0.68 ? 16 : 6);
    // Front return bumper lip
    box(-13, 13, 15, 13, 15, 18, 9, 7, 5);

    // Side red upright pillars rising at back (y: -15..-11)
    box(-13, -15, 16, -10, -10, 39, 4, 3, 2);
    box(10, -15, 16, 13, -10, 39, 4, 3, 2);
    // Rear dark backing wall & red cabinet back
    box(-13, -15, 16, 13, -13, 41, 4, 16, 2);

    // Angled side cage walls & steel wire mesh rails
    quad3D([-13, 14, 18], [-12, 14, 18], [-12, -11, 35], [-13, -11, 35], 3);
    quad3D([12, 14, 18], [13, 14, 18], [13, -11, 35], [12, -11, 35], 2);
    for (let i = 0; i < 4; i++) {
      const zL = 20 + i * 3.5;
      seg3D([-12.5, 11 - i * 2, 18], [-12.5, -10, zL + 6], 14, 0.3);
      seg3D([12.5, 11 - i * 2, 18], [12.5, -10, zL + 6], 14, 0.3);
    }
    seg3D([-12.5, 14, 18], [-12.5, 14, 24], 14, 0.4);
    seg3D([12.5, 14, 18], [12.5, 14, 24], 14, 0.4);
    seg3D([-12.5, 14, 24], [-12.5, -11, 37], 14, 0.4);
    seg3D([12.5, 14, 24], [12.5, -11, 37], 14, 0.4);

    // Top red marquee arch header with chasing gold bulbs
    box(-13, -15, 39, 13, -9, 44, 4,
      (x, z) => {
        if (z === 43.5 || z === 39.5) return 2;
        if (z >= 40.5 && z <= 42.5) {
          for (let i = 0; i < 5; i++) {
            const bx = -9 + i * 4.5;
            if (Math.abs(x - bx) < 1.1) {
              const lit = ((Math.floor(t / 3) + i) % 5 === 0) || (t >= 18 && t <= 22 && i % 2 === 0);
              return lit ? (z > 41.6 ? 10 : 15) : 8;
            }
          }
        }
        return 3;
      },
      2
    );

    // White backboard with red border & target square facing +y
    box(-10, -13, 25, 10, -11, 38, 10,
      (x, z) => {
        if (Math.abs(x) > 8.6 || z < 26.2 || z > 36.8) return 3;
        if (Math.abs(x) < 3.4 && z > 28 && z < 33.4) {
          return (Math.abs(x) > 2.3 || z < 29.1 || z > 32.3) ? 3 : 9;
        }
        return z > 34.5 ? 10 : z < 27.5 ? 8 : 9;
      },
      8
    );

    // Ball trajectory (matches 16bit cycle N=36)
    let bx = -5, by = 11, bz = 18;
    let netSway = 0, netFlare = 0;
    if (t <= 15) {
      const u = t / 15;
      bx = -5 + u * 5;
      by = 11 - u * 17.5;
      bz = 18 + u * 10 + 4 * u * (1 - u) * 18;
    } else if (t <= 23) {
      const u = (t - 15) / 8;
      bx = Math.sin(u * Math.PI) * 0.6;
      by = -6.5 + u * 1.5;
      bz = 28 - u * 11;
      netFlare = Math.sin(u * Math.PI) * 1.4;
      netSway = Math.sin(u * Math.PI * 2.2) * 1.5;
    } else {
      const u = (t - 23) / 13;
      bx = -u * 5;
      by = -5 + u * 16;
      bz = 17 + (1 - u) * 2 + Math.abs(Math.sin(u * Math.PI * 2)) * 1.8;
      netSway = Math.exp(-u * 3.5) * Math.sin(u * Math.PI * 4) * 1.4;
    }

    // Red hoop rim projecting forward at (0, -6.5, 26.5)
    const rimX = 0, rimY = -6.5, rimZ = 26.5, rimR = 4.6;
    for (let i = 0; i < 24; i++) {
      const a0 = (i / 24) * Math.PI * 2, a1 = ((i + 1) / 24) * Math.PI * 2;
      const p0 = [rimX + Math.cos(a0) * rimR, rimY + Math.sin(a0) * rimR, rimZ];
      const p1 = [rimX + Math.cos(a1) * rimR, rimY + Math.sin(a1) * rimR, rimZ];
      const front = Math.sin(a0) > 0;
      seg3D(p0, p1, front ? (Math.cos(a0) < 0 ? 4 : 3) : 2, front ? 0.5 : -0.2);
    }
    // Mount bracket connecting rim to backboard
    box(-2, -11, 25.5, 2, -10, 27.5, 4, 3, 2);

    // Swaying white net hanging below hoop
    for (let s = 0; s < 8; s++) {
      const a = (s / 8) * Math.PI * 2;
      const top = [rimX + Math.cos(a) * (rimR - 0.5), rimY + Math.sin(a) * (rimR - 0.5), rimZ - 0.4];
      const botR = rimR * (0.55 + netFlare * 0.22);
      const bot = [rimX + Math.cos(a) * botR + netSway, rimY + Math.sin(a) * botR, rimZ - 7.5];
      seg3D(top, bot, s % 2 === 0 ? 10 : 17, 0.25);
      const a2 = ((s + 1) / 8) * Math.PI * 2;
      const mid1 = [rimX + Math.cos(a) * (rimR * 0.78 + netFlare * 0.8) + netSway * 0.5, rimY + Math.sin(a) * (rimR * 0.78), rimZ - 4];
      const mid2 = [rimX + Math.cos(a2) * (rimR * 0.78 + netFlare * 0.8) + netSway * 0.5, rimY + Math.sin(a2) * (rimR * 0.78), rimZ - 4];
      seg3D(mid1, mid2, 17, 0.25);
    }

    // Score sparkle above hoop on swish
    if (t >= 16 && t <= 20) {
      const sp = proj(0, -10.5, 34.5);
      plot(sp[0], sp[1], sp[2] + 3, 10);
      plot(sp[0] - 2, sp[1], sp[2] + 3, 15);
      plot(sp[0] + 2, sp[1], sp[2] + 3, 15);
      plot(sp[0], sp[1] - 2, sp[2] + 3, 15);
    }

    // Orange basketball in 3D space
    drawBall(bx, by, bz, 3.6, 0.4);

    flush();
    return canvas;
  };
})();
return hooparcade_iso;
},
function(){
const photobooth_iso = (() => {
  const S = 82;
  const N = 36;
  const cx = 41, cy = 58;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [38, 24, 48],     // 1 outline
    [194, 96, 128],   // 2 pink deep
    [244, 150, 178],  // 3 pink mid
    [255, 204, 218],  // 4 pink light
    [255, 238, 244],  // 5 pink highlight
    [176, 184, 208],  // 6 booth cream-blue shade
    [224, 230, 244],  // 7 booth white mid
    [250, 252, 255],  // 8 pure bright white
    [138, 152, 186],  // 9 curtain deep fold
    [196, 208, 232],  // 10 curtain mid fold
    [238, 244, 255],  // 11 curtain bright fold
    [38, 42, 68],     // 12 dark interior
    [76, 86, 126],    // 13 interior lit shade
    [255, 244, 184],  // 14 bulb warm glow
    [116, 182, 232],  // 15 screen cyan tint
    [186, 232, 255],  // 16 flash cyan-white
    [120, 74, 102],   // 17 base plinth dark
    [255, 130, 162],  // 18 rose stripe
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;

  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn, bias = 0) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx;
        const x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn, bias = 0) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y;
        const z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn, bias = 0) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx);
        const z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function tri3D(p0, p1, p2, c) {
    const a = proj(p0[0], p0[1], p0[2]), b = proj(p1[0], p1[1], p1[2]), d0 = proj(p2[0], p2[1], p2[2]);
    const minX = Math.max(2, Math.floor(Math.min(a[0], b[0], d0[0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(a[0], b[0], d0[0])));
    const minY = Math.max(2, Math.floor(Math.min(a[1], b[1], d0[1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(a[1], b[1], d0[1])));
    const area = (b[0] - a[0]) * (d0[1] - a[1]) - (b[1] - a[1]) * (d0[0] - a[0]);
    if (Math.abs(area) < 0.01) return;
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const w0 = ((b[0] - sx) * (d0[1] - sy) - (b[1] - sy) * (d0[0] - sx)) / area;
        const w1 = ((d0[0] - sx) * (a[1] - sy) - (d0[1] - sy) * (a[0] - sx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
        plot(sx, sy, w0 * a[2] + w1 * b[2] + w2 * d0[2], c);
      }
    }
  }
  function quad3D(p0, p1, p2, p3, c) { tri3D(p0, p1, p2, c); tri3D(p0, p2, p3, c); }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const flash1 = (t >= 9 && t <= 12) ? (t === 10 || t === 11 ? 2 : 1) : 0;
    const flash2 = (t >= 19 && t <= 22) ? (t === 20 || t === 21 ? 2 : 1) : 0;
    const flash = Math.max(flash1, flash2);
    const hemSway = Math.sin((t * Math.PI * 2) / N) * 1.4 + (flash === 2 ? -0.9 : 0);

    // Base plinth
    box(-18, -11, 0, 18, 12, 3, 6, 17, 1);

    // Main booth cabinet body (front-left = +y)
    box(-17, -10, 3, 17, 11, 30, 4,
      (x, z) => {
        if (x < -1) {
          // Left exterior print/display panel
          if (z > 27) return 18;
          if (x > -14.5 && x < -4 && z > 15 && z < 25) {
            if (x > -13 && x < -5.5 && z > 16.5 && z < 23.5) {
              if (z > 22 && x < -6.5) return 16;
              if (x < -11.5 && z > 21) return 8;
              return 15;
            }
            return 4;
          }
          if (z > 10 && z < 13 && x > -12 && x < -9.5) return z > 12 ? 5 : 2;
          if (z > 10 && z < 13 && x > -8 && x < -5.5) return z > 12 ? 8 : 15;
          if (x > -13.5 && x < -4.5 && z > 4.5 && z < 8.5) return z > 6.5 ? 12 : 6;
          return x < -15.5 ? 6 : 7;
        }
        if (x >= -1 && x <= 0.5) return 3;
        if (x > 15) return 2;
        if (z > 27.5) return 6;
        // Dark interior booth behind curtain gap
        if (flash === 2) return (x > 6 && x < 14 && z > 8 && z < 25) ? 8 : 16;
        if (flash === 1) return (x > 7 && x < 13 && z > 10 && z < 23) ? 16 : 13;
        if (z > 23) return 13;
        if (z < 9 && x > 8 && x < 13) return 13;
        return 12;
      },
      (y, z) => {
        if (z > 27) return 18;
        if (Math.abs(y) < 3.5 && z > 6 && z < 25) return 2;
        return y > 8 ? 3 : 2;
      }
    );

    // Front curtain rod + swaying pleated white curtain inside doorway (x: 0.5..15, y: 11.1)
    leftFace(0.5, 15, 26.8, 28, 11.2, 8, 0.3);
    leftFace(0.5, 15, 3.2, 27, 11.3, (x, z) => {
      const k = (27 - z) / 24;
      const sway = hemSway * k * k;
      const rightEdge = 10.2 - k * 1.1 + sway;
      const leftTuck = 13.8 - sway * 0.4;
      if (x <= rightEdge) {
        const pleat = Math.floor((x + sway * 0.4) * 0.9) & 3;
        let c = pleat === 0 ? 9 : pleat === 3 ? 11 : 10;
        if (flash === 2 && x > rightEdge - 3) c = 8;
        else if (flash === 1 && x > rightEdge - 1.5) c = 11;
        if (z < 4.5) c = 9;
        if (x > rightEdge - 0.7) c = 1;
        return c;
      }
      if (x >= leftTuck) {
        if (x < leftTuck + 0.7) return 1;
        return x < leftTuck + 1.5 ? (flash > 0 ? 8 : 11) : 10;
      }
      return 0;
    }, 0.35);

    // Pink trim band beneath arch roof
    box(-18, -11, 29, 18, 12, 31.5, 5, (x, z) => z > 30.2 ? 4 : 18, 2);

    // Curved pastel pink ribbed barrel-vault arch roof along y!
    const segs = 12;
    for (let i = 0; i < segs; i++) {
      const a0 = Math.PI - (i / segs) * Math.PI;
      const a1 = Math.PI - ((i + 1) / segs) * Math.PI;
      const x0 = Math.cos(a0) * 18, z0 = 31.5 + Math.sin(a0) * 10.5;
      const x1 = Math.cos(a1) * 18, z1 = 31.5 + Math.sin(a1) * 10.5;
      const rib = (i % 2 === 0);
      let c = rib ? 4 : 3;
      if (Math.sin((a0 + a1) * 0.5) > 0.85) c = rib ? 5 : 4;
      if (Math.cos((a0 + a1) * 0.5) > 0.55) c = 2;
      quad3D([x0, -11, z0], [x1, -11, z1], [x1, 12, z1], [x0, 12, z0], c);
      // Front arch endcap
      tri3D([0, 12, 31.5], [x0, 12, z0], [x1, 12, z1], 4);
    }

    // Marquee bulbs along the front arch rim
    for (let i = 0; i < 6; i++) {
      const a = Math.PI - 0.35 - (i / 5) * (Math.PI - 0.7);
      const bx = Math.cos(a) * 14.5;
      const bz = 32.5 + Math.sin(a) * 8.2;
      const p = proj(bx, 12.2, bz);
      const lit = flash > 0 || ((Math.floor(t / 4) + i) % 3 === 0);
      plot(p[0], p[1], p[2] + 1, lit ? 14 : 2);
      if (lit) plot(p[0], p[1] - 1, p[2] + 1, 8);
    }

    // Camera flash starburst peeking out of the doorway gap
    if (flash > 0) {
      const fp = proj(11.5, 11.8, 17);
      for (let d = -3; d <= 3; d++) {
        plot(fp[0] + d, fp[1], fp[2] + 2, 8);
        plot(fp[0], fp[1] + d, fp[2] + 2, 8);
      }
      if (flash === 2) {
        plot(fp[0] - 2, fp[1] - 2, fp[2] + 2, 16);
        plot(fp[0] + 2, fp[1] - 2, fp[2] + 2, 16);
        plot(fp[0] - 2, fp[1] + 2, fp[2] + 2, 16);
        plot(fp[0] + 2, fp[1] + 2, fp[2] + 2, 16);
        plot(fp[0] + 5, fp[1] - 1, fp[2] + 2, 8);
        plot(fp[0] + 5, fp[1] + 2, fp[2] + 2, 16);
      }
    }

    flush();
    return canvas;
  };
})();
return photobooth_iso;
},
function(){
const prizewheel_iso = (() => {
  const S = 82;
  const N = 30;
  const cx = 41, cy = 62;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [30, 22, 46],     // 1 outline
    [164, 172, 198],  // 2 white stand deep
    [214, 222, 240],  // 3 white stand mid
    [252, 253, 255],  // 4 pure white
    [206, 38, 52],    // 5 red wedge
    [244, 88, 92],    // 6 red light
    [242, 194, 34],   // 7 yellow wedge
    [255, 238, 122],  // 8 yellow light
    [40, 172, 88],    // 9 green wedge
    [110, 224, 134],  // 10 green light
    [42, 122, 224],   // 11 blue wedge
    [114, 188, 255],  // 12 blue light
    [142, 68, 198],   // 13 purple wedge
    [202, 132, 244],  // 14 purple light
    [186, 122, 28],   // 15 brass deep
    [246, 188, 56],   // 16 brass mid
    [255, 234, 140],  // 17 brass hi
    [138, 22, 36],    // 18 pointer red deep
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, c) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn, bias = 0) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, c) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function segThick(p0, p1, r, c, cHi) {
    const a = proj(p0[0], p0[1], p0[2]), b = proj(p1[0], p1[1], p1[2]);
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.6));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = a[0] + (b[0] - a[0]) * u, sy = a[1] + (b[1] - a[1]) * u, d = a[2] + (b[2] - a[2]) * u;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy > r * r + 0.3) continue;
          plot(sx + dx, sy + dy, d, (cHi && dx + dy < -0.5) ? cHi : c);
        }
      }
    }
  }
  function tri3D(p0, p1, p2, c, bias = 0) {
    const a = proj(p0[0], p0[1], p0[2]), b = proj(p1[0], p1[1], p1[2]), d0 = proj(p2[0], p2[1], p2[2]);
    const minX = Math.max(2, Math.floor(Math.min(a[0], b[0], d0[0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(a[0], b[0], d0[0])));
    const minY = Math.max(2, Math.floor(Math.min(a[1], b[1], d0[1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(a[1], b[1], d0[1])));
    const area = (b[0] - a[0]) * (d0[1] - a[1]) - (b[1] - a[1]) * (d0[0] - a[0]);
    if (Math.abs(area) < 0.01) return;
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const w0 = ((b[0] - sx) * (d0[1] - sy) - (b[1] - sy) * (d0[0] - sx)) / area;
        const w1 = ((d0[0] - sx) * (a[1] - sy) - (d0[1] - sy) * (a[0] - sx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
        plot(sx, sy, w0 * a[2] + w1 * b[2] + w2 * d0[2] + bias, c);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  const wedgeBase = [5, 7, 9, 11, 13];
  const wedgeLight = [6, 8, 10, 12, 14];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const wR = 19, wz = 28, wyF = 3, wyB = -2;
    const angleOff = (t / N) * Math.PI * 2;

    // Wide sturdy white base platform + cross legs
    box(-17, -10, 0, 17, 10, 3.5, 4, 3, 2);
    // Diagonal white A-frame legs behind wheel
    segThick([0, -4, wz], [-14, -7, 3.5], 2, 3, 4);
    segThick([0, -4, wz], [14, -7, 3.5], 2, 2, 3);
    segThick([0, -4, wz], [-14, 7, 3.5], 2, 3, 4);
    segThick([0, -4, wz], [14, 7, 3.5], 2, 2, 3);
    box(-3, -6, 3, 3, 0, 49, 4, 3, 2);

    // 3D cylindrical brass drum rim side wall
    const steps = 64;
    for (let i = 0; i < steps; i++) {
      const a0 = (i / steps) * Math.PI * 2;
      const a1 = ((i + 1) / steps) * Math.PI * 2;
      const x0 = Math.cos(a0) * wR, z0 = wz + Math.sin(a0) * wR;
      const x1 = Math.cos(a1) * wR, z1 = wz + Math.sin(a1) * wR;
      if (Math.cos(a0) + Math.sin(a0) < -0.9) continue;
      const rimC = Math.sin(a0) > 0.45 ? 17 : Math.cos(a0) > 0.35 ? 15 : 16;
      tri3D([x0, wyB, z0], [x1, wyB, z1], [x1, wyF, z1], rimC);
      tri3D([x0, wyB, z0], [x1, wyF, z1], [x0, wyF, z0], rimC);
    }

    // Front wheel face on plane y = wyF with 10 rotating colorful radial wedges
    leftFace(-wR, wR, wz - wR, wz + wR, wyF, (x, z) => {
      const dx = x, dz = z - wz;
      const d = Math.hypot(dx, dz);
      if (d > wR + 0.1) return 0;
      if (d >= wR - 2.1) return (dx + dz > 6) ? 17 : (dx + dz < -6 ? 15 : 16);
      if (d >= wR - 2.9) return 1;
      const rawA = Math.atan2(-dz, dx) - angleOff;
      const a = ((rawA % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const wFloat = (a / (Math.PI * 2)) * 10;
      const idx = Math.floor(wFloat) % 10;
      const frac = wFloat - Math.floor(wFloat);
      if (Math.min(frac, 1 - frac) * d * (Math.PI * 2 / 10) < 0.55 && d > 4.5) return 1;
      const ci = idx % 5;
      return (d < wR - 4 && (dz > 2 || frac < 0.35)) ? wedgeLight[ci] : wedgeBase[ci];
    }, 0.2);

    // 10 rotating silver pegs protruding from the brass rim
    for (let k = 0; k < 10; k++) {
      const a = angleOff + k * (Math.PI * 2 / 10);
      const p = proj(Math.cos(a) * (wR - 1.2), wyF + 0.8, wz - Math.sin(a) * (wR - 1.2));
      plot(p[0], p[1], p[2] + 0.8, 4);
      plot(p[0] + 1, p[1], p[2] + 0.7, 2);
    }

    // Center raised golden hub cap
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dz);
        if (d > 4.1) continue;
        const p = proj(dx, wyF + 1.5, wz + dz);
        let c = d > 3.2 ? 1 : (dz - dx > 1.5 ? 17 : dx - dz > 1.5 ? 15 : 16);
        if (dx === -1 && dz === 1) c = 4;
        plot(p[0], p[1], p[2] + 1.2, c);
      }
    }

    // Top red triangular flapper pointer flicked by pegs every 3 frames
    const flick = (t % 3 === 0) ? 2.6 : (t % 3 === 1 ? 1.2 : 0);
    box(-2, wyF - 1.5, wz + wR + 0.5, 2, wyF + 1.5, wz + wR + 3.5, 4, 3, 2);
    tri3D([-3, wyF + 2.2, wz + wR + 2.5], [3, wyF + 2.2, wz + wR + 2.5], [flick, wyF + 2.2, wz + wR - 5], 5, 2.5);
    tri3D([0, wyF + 2.3, wz + wR + 2.5], [3, wyF + 2.3, wz + wR + 2.5], [flick, wyF + 2.3, wz + wR - 5], 18, 2.6);
    const rivet = proj(0, wyF + 2.5, wz + wR + 1.8);
    plot(rivet[0], rivet[1], rivet[2] + 3, 17);
    plot(rivet[0] - 1, rivet[1], rivet[2] + 3, 4);

    flush();
    return canvas;
  };
})();
return prizewheel_iso;
},
function(){
const garapon_iso = (() => {
  const S = 82;
  const N = 48;
  const cx = 38, cy = 59;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [34, 22, 34],     // 1 outline
    [110, 62, 32],    // 2 wood deep
    [164, 98, 48],    // 3 wood mid
    [214, 148, 82],   // 4 wood light
    [244, 198, 128],  // 5 wood highlight
    [82, 46, 26],     // 6 walnut dark trim
    [146, 158, 184],  // 7 silver deep
    [206, 214, 232],  // 8 silver mid
    [252, 254, 255],  // 9 pure white glint
    [186, 134, 34],   // 10 brass deep
    [246, 194, 62],   // 11 brass mid
    [255, 236, 146],  // 12 brass highlight
    [162, 24, 38],    // 13 red ball deep
    [234, 48, 56],    // 14 red ball mid
    [255, 132, 128],  // 15 red ball highlight
    [54, 34, 24],     // 16 slot hole interior
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn, bias = 0) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn, bias = 0) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, c) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function tri3D(p0, p1, p2, c, bias = 0) {
    const a = proj(p0[0], p0[1], p0[2]), b = proj(p1[0], p1[1], p1[2]), d0 = proj(p2[0], p2[1], p2[2]);
    const minX = Math.max(2, Math.floor(Math.min(a[0], b[0], d0[0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(a[0], b[0], d0[0])));
    const minY = Math.max(2, Math.floor(Math.min(a[1], b[1], d0[1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(a[1], b[1], d0[1])));
    const area = (b[0] - a[0]) * (d0[1] - a[1]) - (b[1] - a[1]) * (d0[0] - a[0]);
    if (Math.abs(area) < 0.01) return;
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const w0 = ((b[0] - sx) * (d0[1] - sy) - (b[1] - sy) * (d0[0] - sx)) / area;
        const w1 = ((d0[0] - sx) * (a[1] - sy) - (d0[1] - sy) * (a[0] - sx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
        plot(sx, sy, w0 * a[2] + w1 * b[2] + w2 * d0[2] + bias, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function segThick(p0, p1, r, c, cHi, bias = 0) {
    const a = proj(p0[0], p0[1], p0[2]), b = proj(p1[0], p1[1], p1[2]);
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.8));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = a[0] + (b[0] - a[0]) * u, sy = a[1] + (b[1] - a[1]) * u, d = a[2] + (b[2] - a[2]) * u + bias;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy > r * r + 0.3) continue;
          plot(sx + dx, sy + dy, d, (cHi && dx + dy < -0.5) ? cHi : c);
        }
      }
    }
  }
  function drawRedBall(bx, by, bz, r) {
    const p = proj(bx, by, bz);
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r + 0.3) continue;
        const nz = Math.sqrt(Math.max(0, r * r - d2)) / r;
        let c = dx + dy > 1.2 ? 13 : dx + dy < -1 ? 15 : 14;
        if (dx === -1 && dy === -1) c = 9;
        plot(p[0] + dx, p[1] + dy, p[2] + nz * r + 1.2, c);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const rot = t <= 27 ? (t / 27) * Math.PI * 2 : 0;
    const dzDrum = 28, dR = 14.5, dY0 = -6.5, dY1 = 5.5;

    // Base wooden tray platform with recessed brass-rimmed catch basin
    box(-18, -11, 0, 18, 12, 6,
      (x, y) => {
        if (x > -8 && x < 10 && y > 3.5 && y < 10.5) return y < 5 ? 6 : 16;
        if (x > -17 && x < 17 && y > -10 && y < 11) return 4;
        return 5;
      },
      (x, z) => {
        if (z > 4.5) return 5;
        if (x > -8 && x < 10 && z > 2.5 && z < 4.5) return 10;
        return z < 1.5 ? 2 : 3;
      },
      2
    );

    // Sturdy rear & right-side wooden support uprights
    box(-15, -6, 6, -11, 0, 29, 4, 3, 2);
    box(11, -3, 6, 15, 2, 30, 4, 3, 2);
    // Front wooden chute funnel below drum
    box(-3, 2, 6, 3, 7, 14, 6, 16, 2);

    // Hexagonal rotating wooden drum (axis along Y, front hex face facing +y!)
    const hexF = [], hexB = [];
    for (let i = 0; i < 6; i++) {
      const a = rot + (i * Math.PI) / 3;
      hexF.push([Math.cos(a) * dR, dY1, dzDrum + Math.sin(a) * dR]);
      hexB.push([Math.cos(a) * dR, dY0, dzDrum + Math.sin(a) * dR]);
    }
    for (let i = 0; i < 6; i++) {
      const ni = (i + 1) % 6;
      const aMid = rot + ((i + 0.5) * Math.PI) / 3;
      const nx = Math.cos(aMid), nz = Math.sin(aMid);
      const sideC = nz > 0.45 ? 5 : nz > -0.2 ? (nx > 0 ? 3 : 4) : 6;
      tri3D(hexF[i], hexF[ni], hexB[ni], sideC);
      tri3D(hexF[i], hexB[ni], hexB[i], sideC);
      // Crisp walnut seam between barrel facets
      segThick(hexF[i], hexB[i], 0, 6, 6, 0.55);
      // Front face facet lighting (distinct wood wedges!)
      const faceC = (i % 2 === 0) ? (nz > 0 ? 5 : 4) : (nx > 0 ? 2 : 3);
      tri3D([0, dY1, dzDrum], hexF[i], hexF[ni], faceC, 0.15);
      // Walnut border line along each front hex edge
      segThick(hexF[i], hexF[ni], 0, 6, 6, 0.85);
      // Corner brass stud
      const sp = proj(hexF[i][0] * 0.8, dY1 + 0.3, dzDrum + (hexF[i][2] - dzDrum) * 0.8);
      plot(sp[0], sp[1], sp[2] + 1.2, 12);
    }
    // Rotating drop spout hole on drum front rim
    const holeA = rot - Math.PI / 2;
    const hp = proj(Math.cos(holeA) * (dR - 4.8), dY1 + 0.5, dzDrum + Math.sin(holeA) * (dR - 4.8));
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) plot(hp[0] + dx, hp[1] + dy, hp[2] + 1.5, 16);
    }
    // Center brass axle hub
    const hub = proj(0, dY1 + 0.9, dzDrum);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 11) continue;
        plot(hub[0] + dx, hub[1] + dy, hub[2] + 2.0, d2 > 7 ? 1 : (dx + dy < -1 ? 12 : dx + dy > 1 ? 10 : 11));
      }
    }

    // Front wooden A-frame post on left supporting axle (narrow so hex face reads clearly)
    box(-10.5, 5.8, 6, -7.5, 8.5, 25, 4, 3, 2);

    // Silver rotating crank handle with red knob extending cleanly off right side (+x)
    const crankA = rot + 0.4;
    const base = [14.5, -0.5, dzDrum];
    const arm = [17.0, -0.5 + Math.cos(crankA) * 7.5, dzDrum + Math.sin(crankA) * 8.5];
    segThick(base, arm, 1.1, 8, 9, 1.8);
    segThick(arm, [arm[0] + 6.5, arm[1], arm[2]], 1.2, 14, 15, 2.2);

    // Red lottery ball rolling from chute into front wooden catch basin
    if (t >= 26 && t <= 45) {
      let bx = 0, by = 7, bz = 11;
      if (t <= 32) {
        const u = (t - 26) / 6;
        bx = u * 3;
        by = 6 + u * 2;
        bz = 11 - u * u * 3;
      } else if (t <= 38) {
        const u = (t - 32) / 6;
        bx = 3 + u * 4;
        by = 8;
        bz = 8 + Math.sin(u * Math.PI) * 3.5;
      } else if (t <= 42) {
        bx = 7; by = 8; bz = 8;
      } else {
        const u = (t - 42) / 3;
        bx = 7 - u * 7;
        by = 8 - u * 1.5;
        bz = 8 + Math.sin(u * Math.PI) * 2.5;
      }
      drawRedBall(bx, by, bz, 3.0);
    }

    flush();
    return canvas;
  };
})();
return garapon_iso;
},
function(){
const shootinggallery_iso = (() => {
  const S = 82;
  const N = 40;
  const cx = 41, cy = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [32, 20, 36],     // 1 outline
    [102, 56, 30],    // 2 wood deep
    [164, 98, 48],    // 3 wood mid
    [214, 146, 80],   // 4 wood light
    [244, 198, 132],  // 5 wood highlight
    [162, 24, 38],    // 6 red deep
    [232, 46, 56],    // 7 red mid
    [255, 118, 118],  // 8 red light
    [206, 214, 234],  // 9 white shade
    [252, 253, 255],  // 10 pure white
    [26, 78, 164],    // 11 blue deep
    [54, 138, 232],   // 12 blue mid
    [138, 206, 255],  // 13 blue light
    [214, 158, 28],   // 14 gold deep
    [252, 214, 70],   // 15 gold mid
    [255, 244, 156],  // 16 gold highlight
    [34, 30, 56],     // 17 interior dark back
    [52, 46, 82],     // 18 interior back plank
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn, bias = 0) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn, bias = 0) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function tri3D(p0, p1, p2, c) {
    const a = proj(p0[0], p0[1], p0[2]), b = proj(p1[0], p1[1], p1[2]), d0 = proj(p2[0], p2[1], p2[2]);
    const minX = Math.max(2, Math.floor(Math.min(a[0], b[0], d0[0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(a[0], b[0], d0[0])));
    const minY = Math.max(2, Math.floor(Math.min(a[1], b[1], d0[1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(a[1], b[1], d0[1])));
    const area = (b[0] - a[0]) * (d0[1] - a[1]) - (b[1] - a[1]) * (d0[0] - a[0]);
    if (Math.abs(area) < 0.01) return;
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const w0 = ((b[0] - sx) * (d0[1] - sy) - (b[1] - sy) * (d0[0] - sx)) / area;
        const w1 = ((d0[0] - sx) * (a[1] - sy) - (d0[1] - sy) * (a[0] - sx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
        plot(sx, sy, w0 * a[2] + w1 * b[2] + w2 * d0[2], c);
      }
    }
  }
  function quad3D(p0, p1, p2, p3, c) { tri3D(p0, p1, p2, c); tri3D(p0, p2, p3, c); }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function drawGiftBox(bx, by, bz, cDeep, cMid, cLight) {
    box(bx - 3.2, by - 3.2, bz, bx + 3.2, by + 3.2, bz + 8,
      (x, y) => (Math.abs(x - bx) < 0.9 || Math.abs(y - by) < 0.9) ? 16 : cLight,
      (x, z) => (Math.abs(x - bx) < 0.9 || Math.abs(z - bz - 4.2) < 0.9) ? 15 : cMid,
      (y, z) => (Math.abs(y - by) < 0.9 || Math.abs(z - bz - 4.2) < 0.9) ? 14 : cDeep
    );
    const bp = proj(bx, by, bz + 9);
    plot(bp[0] - 1, bp[1], bp[2] + 0.8, 16);
    plot(bp[0] + 1, bp[1], bp[2] + 0.8, 15);
  }
  function drawCan(bx, by, bz, cDeep, cMid, cLight, tilt = 0) {
    const r = 3.1, h = 9;
    // Rotate around base edge toward -y as it gets knocked backward
    const cosA = Math.cos(tilt * 1.45), sinA = Math.sin(tilt * 1.45);
    const steps = 16;
    for (let s = 0; s <= steps; s++) {
      const hh = (s / steps) * h;
      const cy0 = by - hh * sinA;
      const cz0 = bz + hh * cosA;
      const isBand = (s >= 6 && s <= 9);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const px = bx + Math.cos(a) * r;
        const py = cy0 + Math.sin(a) * r * cosA;
        const pz = cz0 + Math.sin(a) * r * sinA;
        const p = proj(px, py, pz);
        let c = isBand ? (Math.cos(a) > 0.3 ? 9 : 10) : (Math.cos(a) < -0.25 ? cLight : Math.cos(a) > 0.3 ? cDeep : cMid);
        plot(p[0], p[1], p[2] + 0.4, c);
      }
    }
    // Silver top lid cap
    const ty = by - h * sinA, tz = bz + h * cosA;
    for (let dy = -2.8; dy <= 2.8; dy += 0.6) {
      for (let dx = -2.8; dx <= 2.8; dx += 0.6) {
        if (dx * dx + dy * dy > 7.8) continue;
        const p = proj(bx + dx, ty + dy * cosA, tz + dy * sinA);
        plot(p[0], p[1], p[2] + 0.6, dx < 0 ? 10 : 9);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    // Booth dark planked back wall + wooden side pillars + base counter
    box(-18, -9, 0, 18, 9, 4, 5, 3, 2);
    box(-18, -9, 4, 18, -6, 36, 4,
      (x, z) => (Math.floor(z) % 5 === 0 ? 1 : (Math.floor(z) % 2 === 0 ? 17 : 18)),
      2
    );
    box(-18, -9, 4, -15, 7, 36, 5, 4, 2);
    box(15, -9, 4, 18, 7, 36, 5, 3, 2);

    // Two protruding wooden target shelves
    box(-16, -6, 5, 16, 7, 7, 5, 4, 2);
    box(-16, -6, 18, 16, 7, 20, 5, 4, 2);

    // Hero target knockback animation (central red can on upper shelf)
    let tilt = 0, wob = 0, showPop = false;
    if (t >= 8 && t <= 12) { tilt = (t - 8) / 4; showPop = t <= 10; }
    else if (t > 12 && t <= 22) {
      tilt = 1 - Math.abs(Math.sin(((t - 12) * Math.PI) / 5)) * 0.22 * Math.exp(-(t - 12) * 0.22);
      wob = Math.sin((t - 12) * 2.4) * 0.6;
    } else if (t > 22 && t <= 30) {
      const u = (t - 22) / 8;
      tilt = (1 - u) * (1 - u);
    } else if (t === 7) wob = -0.6;

    // Upper shelf prizes: blue box (L), HERO red can (C), gold box (R)
    drawGiftBox(-10, 2.2, 20, 11, 12, 13);
    drawCan(wob, 2.8, 20, 6, 7, 8, tilt);
    drawGiftBox(10, 2.2, 20, 14, 15, 16);

    // Lower shelf prizes: red can (L), blue box (C), gold can (R)
    drawCan(-10, 2.2, 7, 6, 7, 8, 0);
    drawGiftBox(0, 2.2, 7, 11, 12, 13);
    drawCan(10, 2.2, 7, 14, 15, 16, 0);

    // Striped red & white scalloped awning overhanging front (high enough to reveal upper prizes)
    const nStripes = 8;
    const sw = 38 / nStripes;
    for (let i = 0; i < nStripes; i++) {
      const x0 = -19 + i * sw, x1 = x0 + sw;
      const isRed = (i % 2 === 0);
      quad3D([x0, -9, 41], [x1, -9, 41], [x1, 10, 35], [x0, 10, 35], isRed ? 8 : 10);
      // Hanging scalloped front flap
      quad3D([x0, 10, 35], [x1, 10, 35], [x1, 10, 32.8], [x0, 10, 32.8], isRed ? 7 : 9);
      const xm = (x0 + x1) * 0.5;
      tri3D([x0 + 0.5, 10, 32.8], [x1 - 0.5, 10, 32.8], [xm, 10, 31.4], isRed ? 6 : 9);
    }
    // Awning right side triangular endcap
    tri3D([19, -9, 41], [19, 10, 35], [19, -9, 35], 6);

    // Crisp white hit spark on knockback
    if (showPop) {
      const sp = proj(0, 4, 28);
      plot(sp[0], sp[1], sp[2] + 3, 10);
      plot(sp[0] - 2, sp[1], sp[2] + 3, 16);
      plot(sp[0] + 2, sp[1], sp[2] + 3, 16);
      plot(sp[0], sp[1] - 2, sp[2] + 3, 16);
      plot(sp[0], sp[1] + 2, sp[2] + 3, 16);
    }

    flush();
    return canvas;
  };
})();
return shootinggallery_iso;
},
function(){
const skee_ball_iso = (() => {
  const S = 82;
  const N = 48;
  const cx = 41, cy = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [32, 22, 42],     // 1 outline
    [136, 22, 38],    // 2 red deep
    [214, 46, 56],    // 3 red mid
    [255, 116, 110],  // 4 red highlight
    [122, 74, 34],    // 5 wood deep
    [182, 122, 58],   // 6 wood mid
    [226, 168, 92],   // 7 wood light
    [248, 212, 144],  // 8 wood sheen
    [40, 124, 214],   // 9 ring blue
    [248, 214, 62],   // 10 ring yellow
    [48, 178, 98],    // 11 ring green
    [186, 198, 220],  // 12 white ball shade
    [252, 253, 255],  // 13 pure white ball
    [40, 34, 58],     // 14 hole dark
    [255, 242, 138],  // 15 glow gold
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn, bias = 0) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn, bias = 0) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function tri3D(p0, p1, p2, fn, bias = 0) {
    const a = proj(p0[0], p0[1], p0[2]), b = proj(p1[0], p1[1], p1[2]), d0 = proj(p2[0], p2[1], p2[2]);
    const minX = Math.max(2, Math.floor(Math.min(a[0], b[0], d0[0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(a[0], b[0], d0[0])));
    const minY = Math.max(2, Math.floor(Math.min(a[1], b[1], d0[1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(a[1], b[1], d0[1])));
    const area = (b[0] - a[0]) * (d0[1] - a[1]) - (b[1] - a[1]) * (d0[0] - a[0]);
    if (Math.abs(area) < 0.01) return;
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const w0 = ((b[0] - sx) * (d0[1] - sy) - (b[1] - sy) * (d0[0] - sx)) / area;
        const w1 = ((d0[0] - sx) * (a[1] - sy) - (d0[1] - sy) * (a[0] - sx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
        const c = typeof fn === "function" ? fn(w0, w1, w2) : fn;
        if (c) plot(sx, sy, w0 * a[2] + w1 * b[2] + w2 * d0[2] + bias, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function drawWhiteBall(bx, by, bz, r = 2.8) {
    const p = proj(bx, by, bz);
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r + 0.3) continue;
        const nz = Math.sqrt(Math.max(0, r * r - d2)) / r;
        let c = dx + dy > 1.2 ? 12 : 13;
        plot(p[0] + dx, p[1] + dy, p[2] + nz * r + 1.5, c);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const scoreGlow = (t >= 23 && t <= 31);

    // Long wooden alley cabinet body running from front-left (y=+21) up-right to target hood (y=-21)
    box(-10, -21, 0, 10, 21, 6,
      (x, y) => {
        if (Math.abs(x) > 8.2) return 4;
        if (y < -4 && y > -8) return 8; // jump lip sheen
        return (Math.floor(x + 20) & 1) === 0 ? 7 : 6;
      },
      (x, z) => (Math.abs(x) < 6 && z > 1.5 && z < 4) ? 14 : (z > 4.5 ? 4 : 3),
      (y, z) => z > 4.8 ? 3 : 2
    );

    // Raised red side bumper rails along the alley
    box(-10.5, -10, 6, -8, 21, 9.5, 4, 3, 2);
    box(8, -10, 6, 10.5, 21, 9.5, 4, 3, 2);

    // Tall rear red target housing backplate & side cheeks (leaving front slanted target wide open!)
    box(-12, -22, 0, 12, -19, 25, 4, 3, 2);
    // Low side wedge walls flanking slanted scoring board
    box(-12, -19, 0, -10, -8, 13, 4, 3, 2);
    box(10, -19, 0, 12, -8, 13, 4, 3, 2);
    tri3D([-12, -19, 25], [-12, -19, 13], [-12, -8, 13], 3);
    tri3D([12, -19, 25], [12, -19, 13], [12, -8, 13], 2);

    // Slanted target scoring board facing +y & +z with concentric rings!
    const p0 = [-10, -8.5, 6.5], p1 = [10, -8.5, 6.5], p3 = [-10, -19, 23.5];
    const samples = 56;
    for (let j = 0; j <= samples; j++) {
      const v = j / samples;
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const wx = p0[0] + (p1[0] - p0[0]) * u;
        const wy = p0[1] + (p3[1] - p0[1]) * v;
        const wz = p0[2] + (p3[2] - p0[2]) * v;
        const rx = (u - 0.5) * 2.05;
        const ry = (v - 0.5) * 2.05;
        const r = Math.hypot(rx, ry);
        let c = 6;
        if (r > 0.94) c = 5;
        else if (r > 0.78) c = 9;
        else if (r > 0.60) c = 11;
        else if (r > 0.43) c = 10;
        else if (r > 0.24) c = 3;
        else c = 14;
        if (Math.abs(r - 0.78) < 0.04 || Math.abs(r - 0.60) < 0.04 || Math.abs(r - 0.43) < 0.04 || Math.abs(r - 0.24) < 0.04) c = 1;
        if (scoreGlow && r > 0.25 && r < 0.42 && ((i + j + t) & 2) === 0) c = 15;
        const sp = proj(wx, wy, wz);
        plot(sp[0], sp[1], sp[2] + 1.0, c);
      }
    }

    // White ball animation (rolls up alley -> leaps into center red bullseye -> returns!)
    let bx = 0, by = 16, bz = 8.6, show = true;
    if (t <= 16) {
      const u = t / 16;
      by = 16 - u * 23;
      bz = 8.6;
    } else if (t <= 26) {
      const u = (t - 16) / 10;
      by = -7 - u * 7.6;
      bz = 8.6 + u * 6.8 + Math.sin(u * Math.PI) * 9.5;
    } else if (t <= 32) {
      const u = (t - 26) / 6;
      if (u < 0.35) { by = -14.6; bz = 15.4; }
      else show = false;
      if (t % 2 === 0) {
        const sp = proj(0, -14.5, 19);
        plot(sp[0], sp[1], sp[2] + 3, 13);
        plot(sp[0] - 2, sp[1], sp[2] + 3, 15);
        plot(sp[0] + 2, sp[1], sp[2] + 3, 15);
      }
    } else {
      const u = (t - 32) / 15;
      bx = 4.2;
      by = -6 + u * 22;
      bz = 8.5 + Math.abs(Math.sin(u * Math.PI * 2)) * 2.0;
    }
    if (show) drawWhiteBall(bx, by, bz, t > 22 && t < 30 ? 2.1 : 2.8);

    flush();
    return canvas;
  };
})();
return skee_ball_iso;
},
function(){
const balloondartbooth_iso = (() => {
  const S = 82;
  const N = 36;
  const cx = 41, cy = 58;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [24, 18, 38],     // 1 outline
    [26, 36, 74],     // 2 navy deep
    [40, 56, 108],    // 3 navy mid
    [60, 82, 144],    // 4 navy light
    [118, 68, 34],    // 5 wood deep
    [176, 108, 52],   // 6 wood mid
    [226, 162, 90],   // 7 wood light
    [172, 24, 42],    // 8 red deep
    [238, 54, 66],    // 9 red mid
    [255, 132, 132],  // 10 red light
    [206, 152, 20],   // 11 yellow deep
    [252, 212, 46],   // 12 yellow mid
    [255, 242, 132],  // 13 yellow light
    [28, 128, 198],   // 14 sky blue deep
    [68, 186, 248],   // 15 sky blue mid
    [154, 228, 255],  // 16 sky blue light
    [194, 74, 124],   // 17 pink deep
    [250, 132, 178],  // 18 pink mid
    [255, 196, 220],  // 19 pink light
    [255, 255, 255],  // 20 white specular / pop
    [248, 202, 76],   // 21 brass tack
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, c) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn, bias = 0) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, c) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function drawBalloon(bx, by, bz, scale, deep, mid, light) {
    const r = 4.2 * scale;
    if (r < 1.1) return;
    const p = proj(bx, by + r * 0.65, bz);
    for (let dy = -Math.ceil(r * 1.15); dy <= Math.ceil(r * 1.15) + 1; dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const ex = dx / r, ey = dy / (r * 1.12);
        const d2 = ex * ex + ey * ey;
        if (d2 > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d2));
        let c = mid;
        if (ex + ey > 0.45 || (d2 > 0.72 && ey > 0)) c = deep;
        else if (ex + ey < -0.35) c = light;
        if (Math.hypot(ex + 0.35, ey + 0.35) < 0.28) c = 20;
        plot(p[0] + dx, p[1] + dy, p[2] + nz * r + 1.0, c);
      }
    }
    if (scale > 0.45) {
      plot(p[0], p[1] + Math.round(r * 1.12) + 1, p[2] + 0.5, deep);
      plot(p[0] - 1, p[1] + Math.round(r * 1.12) + 1, p[2] + 0.5, mid);
    }
  }
  function drawPop(bx, by, bz, age) {
    const p = proj(bx, by + 2.5, bz);
    const rad = age === 0 ? 7 : age === 1 ? 9 : 6;
    if (age <= 1) {
      for (let i = 0; i < 8; i++) {
        const a = i * (Math.PI / 4) + age * 0.15;
        const len = i % 2 === 0 ? rad : rad * 0.6;
        for (let s = 0; s <= len; s++) {
          plot(p[0] + Math.cos(a) * s, p[1] + Math.sin(a) * s, p[2] + 4, s < len * 0.65 ? 20 : 13);
        }
      }
    }
    const dist = 3.5 + age * 1.8;
    const angles = [0.4, 1.3, 2.3, 3.6, 4.9, 5.7];
    for (let i = 0; i < angles.length; i++) {
      const a = angles[i];
      plot(p[0] + Math.cos(a) * dist, p[1] + Math.sin(a) * dist + age * 0.5, p[2] + 4, i % 2 === 0 ? 12 : 13);
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  const colors = [
    [8, 9, 10], [14, 15, 16], [17, 18, 19],
    [17, 18, 19], [11, 12, 13], [8, 9, 10],
    [14, 15, 16], [8, 9, 10], [17, 18, 19]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    // Thick wooden festival target stand base feet
    box(-19, -8, 0, -14, 8, 2.5, 7, 6, 5);
    box(14, -8, 0, 19, 8, 2.5, 7, 6, 5);
    box(-21, -5, 2.5, 21, 5, 42, 7,
      (x, z) => {
        if (Math.abs(x) < 17.5 && z > 6 && z < 38.5) {
          if (Math.abs(x) > 16.5 || z < 7 || z > 37.5) return 1;
          if (Math.floor(z) % 10 === 0) return 2;
          if (z > 35 || x < -14.5) return 4;
          if (z < 9 || x > 14.5) return 2;
          return 3;
        }
        // Corner brass tacks
        if ((Math.abs(x - (-19)) < 1 && Math.abs(z - 40) < 1) ||
            (Math.abs(x - 19) < 1 && Math.abs(z - 40) < 1) ||
            (Math.abs(x - (-19)) < 1 && Math.abs(z - 4.5) < 1) ||
            (Math.abs(x - 19) < 1 && Math.abs(z - 4.5) < 1)) return 21;
        return (z > 39 || x < -18) ? 7 : 6;
      },
      5
    );

    // Center yellow balloon pop cycle (matches 16bit N=36)
    let centerScale = 1.0, popAge = -1;
    if (t >= 7 && t <= 11) centerScale = 1.0 + (t - 7) * 0.06;
    else if (t >= 12 && t <= 17) { centerScale = 0; popAge = t - 12; }
    else if (t >= 18 && t <= 22) { centerScale = 0; }
    else if (t >= 23 && t <= 29) {
      const u = (t - 23) / 6;
      centerScale = 0.25 + u * 0.82 - (u > 0.7 ? (u - 0.7) * 0.22 : 0);
    }

    const xs = [-11, 0, 11];
    const zs = [32, 22, 12];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const idx = r * 3 + c;
        const [d, m, l] = colors[idx];
        const bob = Math.sin((t / N) * Math.PI * 2 + idx * 0.8) * 0.55;
        if (idx === 4) {
          const pp = proj(0, 5.2, 22);
          plot(pp[0], pp[1], pp[2] + 0.5, 1);
          if (centerScale > 0) drawBalloon(xs[c], 5.2, zs[r] + bob, centerScale, d, m, l);
          else if (popAge >= 0) drawPop(xs[c], 5.2, zs[r], popAge);
        } else {
          drawBalloon(xs[c], 5.2, zs[r] + bob, 0.94, d, m, l);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return balloondartbooth_iso;
},
function(){
const teacupride_iso = (() => {
  const S = 82;
  const N = 36;
  const cx = 41, cy = 54;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [36, 22, 46],     // 1 outline
    [164, 174, 198],  // 2 white shade
    [224, 230, 244],  // 3 white mid
    [255, 255, 255],  // 4 pure white
    [194, 72, 120],   // 5 pink deep
    [248, 126, 172],  // 6 pink mid
    [255, 194, 218],  // 7 pink light
    [194, 134, 24],   // 8 gold deep
    [248, 206, 52],   // 9 yellow mid
    [255, 242, 140],  // 10 yellow bright
    [76, 98, 168],    // 11 turntable deep
    [122, 152, 222],  // 12 turntable mid
    [186, 212, 255],  // 13 turntable light
    [138, 148, 174],  // 14 inner bowl deep
    [206, 212, 228],  // 15 inner bowl mid
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function diskZ(rad, z, fn, bias = 0) {
    const pMinY = Math.max(2, Math.floor(cy - rad - z - 2));
    const pMaxY = Math.min(S - 3, Math.ceil(cy + rad - z + 2));
    const pMinX = Math.max(2, Math.floor(cx - rad * 2 - 2));
    const pMaxX = Math.min(S - 3, Math.ceil(cx + rad * 2 + 2));
    for (let sy = pMinY; sy <= pMaxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = pMinX; sx <= pMaxX; sx++) {
        const a = sx - cx;
        const x = (a + b) * 0.5, y = (b - a) * 0.5;
        const r = Math.hypot(x, y);
        if (r > rad) continue;
        const c = fn(x, y, r);
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const spin = (t / N) * Math.PI * 2;
    const tilt = Math.sin(spin * 2) * 1.4;

    // Solid circular rotating blue turntable platform (screen-space ellipse fill, zero pinholes!)
    const baseR = 22.5, aspect = 0.5;
    for (let sy = cy - 12; sy <= cy + 16; sy++) {
      for (let sx = cx - 32; sx <= cx + 32; sx++) {
        const dx = (sx - cx) / 31.5;
        const dyTop = (sy - (cy - 4)) / (31.5 * aspect);
        const dyBot = (sy - (cy + 1)) / (31.5 * aspect);
        const dTop = dx * dx + dyTop * dyTop;
        const dBot = dx * dx + dyBot * dyBot;
        if (dTop <= 1.0) {
          let c = 12;
          if (dTop > 0.80) c = 9;
          else if (dTop > 0.68) c = 11;
          else if (dTop < 0.48) c = 13;
          plot(sx, sy, -50 + sy * 0.2, c);
        } else if (dBot <= 1.0 || (Math.abs(dx) <= 1.0 && sy >= cy - 4 && sy <= cy + 1)) {
          plot(sx, sy, -55 + sy * 0.2, dx > 0.35 ? 11 : 12);
        }
      }
    }

    // Glowing rim lights revolving on turntable border
    for (let i = 0; i < 6; i++) {
      const a = spin + i * (Math.PI / 3);
      if (Math.sin(a) > -0.25) {
        const lx = cx + Math.cos(a) * 28.5;
        const ly = cy - 2 + Math.sin(a) * 13.5;
        plot(lx, ly, -30 + ly * 0.2, i % 2 === 0 ? 10 : 7);
        plot(lx, ly - 1, -30 + ly * 0.2, 4);
      }
    }

    // Rotating handle behind cup if sin(hA) < 0
    const hA = spin + 0.35;
    const hCos = Math.cos(hA), hSin = Math.sin(hA);
    function drawHandle(depthBias) {
      const hx = cx + hCos * 23.5 + tilt * 0.3;
      const hy = cy - 17 + hSin * 6;
      const side = hCos >= 0 ? 1 : -1;
      for (let a = -Math.PI * 0.48; a <= Math.PI * 0.48; a += 0.1) {
        const ox = hx + Math.cos(a) * 7.2 * side;
        const oy = hy + Math.sin(a) * 8.5;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy > 3.2) continue;
            plot(ox + dx, oy + dy, depthBias, dy < 0 ? 7 : 6);
          }
        }
      }
    }
    if (hSin < 0) drawHandle(-10);

    // Solid plump porcelain teacup body (dense screen-space scanline fill, zero pinholes!)
    const cupTopY = cy - 29 + tilt * 0.3;
    const cupBotY = cy - 2;
    for (let sy = Math.round(cupTopY); sy <= cupBotY; sy++) {
      const v = (sy - cupTopY) / (cupBotY - cupTopY);
      const hw = 25.0 * Math.sqrt(Math.max(0.24, 1 - Math.pow(v, 1.85) * 0.60));
      const shiftX = tilt * (0.5 - v);
      const curBot = sy === cupBotY;
      for (let sx = Math.round(cx - hw + shiftX); sx <= Math.round(cx + hw + shiftX); sx++) {
        const nx = (sx - (cx + shiftX)) / Math.max(1, hw);
        let c = 3;
        if (nx < -0.35) c = 4;
        else if (nx > 0.45) c = 2;
        if (v > 0.86 || curBot) c = nx > 0.25 ? 5 : 6;
        else if (v < 0.09) c = nx > 0.35 ? 8 : 9;
        // Scrolling pink 5-petal flowers wrapped continuously around cup!
        const theta = Math.asin(Math.max(-1, Math.min(1, nx))) + spin;
        const wrap = (((theta / (Math.PI * 2)) * 5) % 1 + 1) % 1;
        if (v > 0.24 && v < 0.72) {
          const fu = (wrap - 0.5) * 2.2;
          const fv = (v - 0.48) / 0.22;
          const fd = Math.hypot(fu, fv);
          if (fd < 0.27) c = 9;
          else if (fd < 0.72) {
            const pAng = Math.atan2(fv, fu);
            if (fd < 0.54 + 0.16 * Math.cos(pAng * 5)) c = nx > 0.4 ? 5 : 6;
          }
          if (Math.abs(wrap - 0.05) < 0.06 && Math.abs(v - 0.52) < 0.06) c = 7;
        }
        plot(sx, sy, 10 + v * 5, c);
      }
    }

    // Hollow curved porcelain interior bowl opening at top rim
    const cupCx = cx + tilt * 0.45;
    const rimY = Math.round(cupTopY) + 1;
    for (let sy = rimY - 12; sy <= rimY + 12; sy++) {
      for (let sx = Math.round(cupCx - 25); sx <= Math.round(cupCx + 25); sx++) {
        const dx = (sx - cupCx) / 24.5;
        const dy = (sy - rimY) / 10.5;
        const d = dx * dx + dy * dy;
        if (d > 1.0) continue;
        if (d > 0.78) plot(sx, sy, 22, dy < 0 ? 10 : 9);
        else if (d > 0.67) plot(sx, sy, 22, 1);
        else plot(sx, sy, 20, dy < 0 ? 14 : 15);
      }
    }

    // Center steering pole + spinning 3-spoke yellow wheel on top
    for (let sy = rimY - 12; sy <= rimY + 1; sy++) {
      plot(cupCx - 1, sy, 28, 14);
      plot(cupCx, sy, 28, 15);
      plot(cupCx + 1, sy, 28, 14);
    }
    const wy = rimY - 12;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx / 9.2, dy / 4.2);
        if (d <= 1.0 && d >= 0.48) plot(cupCx + dx, wy + dy, 30, dy < 0 ? 10 : 9);
      }
    }
    for (let s = 0; s < 3; s++) {
      const sa = spin * 2 + s * (Math.PI * 2 / 3);
      for (let k = 0; k <= 1; k += 0.14) {
        plot(cupCx + Math.cos(sa) * 8.5 * k, wy + Math.sin(sa) * 3.8 * k, 31, k < 0.25 ? 10 : 8);
      }
    }

    if (hSin >= 0) drawHandle(35);

    // Revolving rim sparkle glint
    const spA = spin + 1.1;
    if (Math.sin(spA) > -0.25) {
      const spx = Math.round(cupCx + Math.cos(spA) * 23);
      const spy = Math.round(rimY + Math.sin(spA) * 9.5);
      plot(spx, spy, 40, 4);
      plot(spx - 1, spy, 40, 10); plot(spx + 1, spy, 40, 10);
      plot(spx, spy - 1, 40, 10); plot(spx, spy + 1, 40, 10);
    }

    flush();
    return canvas;
  };
})();
return teacupride_iso;
},
function(){
const pirateshipride_iso = (() => {
  const S = 82;
  const N = 48;
  const cx = 41, cy = 59;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [32, 20, 38],     // 1 outline
    [134, 24, 38],    // 2 red tower deep
    [214, 46, 56],    // 3 red tower mid
    [255, 118, 110],  // 4 red tower light
    [94, 48, 24],     // 5 hull wood deep
    [152, 86, 40],    // 6 hull wood mid
    [206, 136, 68],   // 7 hull wood light
    [194, 134, 26],   // 8 gold trim deep
    [252, 204, 62],   // 9 gold trim mid
    [255, 242, 146],  // 10 gold highlight
    [164, 174, 198],  // 11 steel arm deep
    [224, 232, 246],  // 12 steel arm light
    [60, 68, 96],     // 13 base slate deep
    [96, 108, 146],   // 14 base slate mid
    [255, 255, 255],  // 15 pure white glint
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, c) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, c) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, c) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function segThick(p0, p1, r, c, cHi, bias = 0) {
    const a = proj(p0[0], p0[1], p0[2]), b = proj(p1[0], p1[1], p1[2]);
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.8));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = a[0] + (b[0] - a[0]) * u, sy = a[1] + (b[1] - a[1]) * u, d = a[2] + (b[2] - a[2]) * u + bias;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy > r * r + 0.35) continue;
          plot(sx + dx, sy + dy, d, (cHi && dx + dy < -0.5) ? cHi : c);
        }
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const theta = 0.58 * Math.sin((t / N) * Math.PI * 2);
    const cosT = Math.cos(theta), sinT = Math.sin(theta);
    const pivZ = 40, L = 24;

    // Ground slate base platform
    box(-19, -11, 0, 19, 11, 3.5, 14, 13, 1);

    // Rear red A-frame tower legs
    segThick([0, -7, pivZ], [-15, -9, 3.5], 1.5, 2, 3);
    segThick([0, -7, pivZ], [15, -9, 3.5], 1.5, 2, 3);
    // Front red A-frame tower legs (lighter)
    segThick([0, 7, pivZ], [-15, 9, 3.5], 1.2, 3, 4, -30);
    segThick([0, 7, pivZ], [15, 9, 3.5], 1.2, 3, 4, -30);
    // Top axle crossbar joining both red towers
    segThick([0, -7.5, pivZ], [0, 7.5, pivZ], 2, 3, 4, 2);

    // Golden wheel hub caps on top axle
    for (const hy of [-7.5, 7.5]) {
      const hp = proj(0, hy, pivZ);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy > 10) continue;
          plot(hp[0] + dx, hp[1] + dy, hp[2] + (hy > 0 ? 4 : -1), dx + dy < -1 ? 10 : 9);
        }
      }
      plot(hp[0] - 1, hp[1] - 1, hp[2] + (hy > 0 ? 4.5 : -0.5), 15);
    }

    function rotShip(lx, ly, lz) {
      return [lx * cosT - lz * sinT, ly, pivZ + lx * sinT + lz * cosT];
    }

    // Steel suspension arm bars hanging down from top hub to ship deck
    for (const sy of [-4.5, 4.5]) {
      segThick([0, sy, pivZ], rotShip(-7, sy, -L + 3), 0.7, 11, 12, 0.5);
      segThick([0, sy, pivZ], rotShip(7, sy, -L + 3), 0.7, 11, 12, 0.5);
    }

    // Chunky 3D wooden Viking pirate ship hull rotated around Y axis at (0, 0, pivZ)!
    for (let lx = -18; lx <= 18; lx += 0.65) {
      const ax = Math.abs(lx);
      let topZ = -L + 4;
      if (ax > 9) topZ += Math.pow((ax - 9) / 9, 1.35) * 9.5;
      const botZ = -L - 6.5 + Math.pow(ax / 18, 1.8) * 14.5;
      if (topZ <= botZ) continue;
      const halfY = Math.max(0.8, 5.2 * (1 - Math.pow(ax / 19.5, 2.2)));
      for (let lz = botZ; lz <= topZ; lz += 0.65) {
        const isRail = lz > topZ - 1.6;
        const isKeel = lz < botZ + 1.5;
        const isFinial = ax > 14.8;
        const isPlank = Math.abs(lz + L) % 2.8 < 0.45;
        const isShield = ax < 12 && Math.abs(lz + L - 0.5) < 1.2 && Math.abs((ax % 5) - 2.5) < 1.1;
        for (let ly = -halfY; ly <= halfY; ly += 0.85) {
          const isEdge = Math.abs(ly) > halfY - 1.0 || lz > topZ - 1.0 || lz < botZ + 1.0;
          if (!isEdge) continue;
          const pt = rotShip(lx, ly, lz);
          const sp = proj(pt[0], pt[1], pt[2]);
          let c = 6;
          if (isFinial && ax > 15.8) c = lz > topZ - 2.5 ? 10 : 9;
          else if (isRail && lz > topZ - 1.1) c = lx < 0 ? 10 : 9;
          else if (isKeel || isPlank) c = 5;
          else if (isShield && ly > 0.5) c = 9;
          else if (lz > topZ - 2.0 && Math.abs(ly) < halfY - 0.8) c = 7;
          else c = ly < 0 ? 5 : 6;
          plot(sp[0], sp[1], sp[2] + 1, c);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return pirateshipride_iso;
},
function(){
const droptower_iso = (() => {
  const S = 82;
  const N = 48;
  const cx = 41, cy = 62;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [28, 22, 46],     // 1 outline
    [164, 174, 198],  // 2 white lattice shade
    [224, 232, 246],  // 3 white lattice mid
    [255, 255, 255],  // 4 pure white
    [142, 22, 38],    // 5 red deep
    [224, 46, 56],    // 6 red mid
    [255, 120, 114],  // 7 red light
    [194, 134, 22],   // 8 yellow seat deep
    [252, 206, 46],   // 9 yellow seat mid
    [255, 242, 136],  // 10 yellow seat hi
    [42, 52, 86],     // 11 core rail dark
    [76, 92, 138],    // 12 core rail mid
    [136, 154, 196],  // 13 steel base hi
    [122, 212, 255],  // 14 wind streak
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, c) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function seg3D(p0, p1, c, bias = 0) {
    const a = proj(p0[0], p0[1], p0[2]), b = proj(p1[0], p1[1], p1[2]);
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      plot(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + bias, c);
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    // Pedestal base platform
    box(-14, -14, 0, 14, 14, 3.5, 13, 12, 11);
    box(-10, -10, 3.5, 10, 10, 6.5, 13, (x, z) => (z > 4.5 ? 6 : 12), 5);

    // Inner steel core rail column
    box(-2.5, -2.5, 6.5, 2.5, 2.5, 45, 12, 12, 11);

    // Red-and-white alternating lattice tower rails + X cross-bracing
    const r = 5.2, bays = 6, zStart = 6.5, bayH = 6.2;
    for (let b = 0; b < bays; b++) {
      const z0 = zStart + b * bayH, z1 = z0 + bayH;
      const isRed = (b % 2 === 0);
      const cHi = isRed ? 7 : 4, cMid = isRed ? 6 : 3, cDeep = isRed ? 5 : 2;
      // 4 vertical corner struts
      seg3D([-r, r, z0], [-r, r, z1], cHi, 0.5);
      seg3D([r, r, z0], [r, r, z1], cMid, 0.5);
      seg3D([r, -r, z0], [r, -r, z1], cDeep, 0.5);
      seg3D([-r, -r, z0], [-r, -r, z1], cMid, -0.5);
      // Horizontal bay ring
      seg3D([-r, r, z1], [r, r, z1], cHi, 0.6);
      seg3D([r, r, z1], [r, -r, z1], cDeep, 0.6);
      // X cross-bracing on left-front (+y) and right-front (+x) faces
      seg3D([-r, r, z0], [r, r, z1], cMid, 0.3);
      seg3D([r, r, z0], [-r, r, z1], cMid, 0.3);
      seg3D([r, r, z0], [r, -r, z1], cDeep, 0.3);
      seg3D([r, -r, z0], [r, r, z1], cDeep, 0.3);
    }

    // Striped red & white domed crown cap + spire beacon
    for (let z = 44; z <= 50; z += 0.6) {
      const u = (z - 44) / 6;
      const cr = 7.8 * (1 - u * 0.72);
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        const stripe = Math.floor((a / (Math.PI * 2)) * 8) & 1;
        const sp = proj(Math.cos(a) * cr, Math.sin(a) * cr, z);
        plot(sp[0], sp[1], sp[2] + 0.5, stripe === 0 ? (z > 47 ? 7 : 6) : (z > 47 ? 4 : 3));
      }
    }
    seg3D([0, 0, 50], [0, 0, 53.5], 10, 0.8);
    const holdTop = (t >= 24 && t <= 31);
    if (holdTop && (t % 2 === 0)) {
      const bp = proj(0, 0, 54);
      plot(bp[0], bp[1], bp[2] + 2, 4);
      plot(bp[0] - 2, bp[1] + 1, bp[2] + 2, 4);
      plot(bp[0] + 2, bp[1] + 1, bp[2] + 2, 4);
    }

    // Seat ring vertical motion (matches 16bit cycle N=48)
    const botZ = 10, topZ = 39;
    let rz = botZ, dropping = false;
    if (t <= 23) rz = botZ + (t / 23) * (topZ - botZ);
    else if (t <= 31) rz = topZ;
    else if (t <= 38) {
      const u = (t - 32) / 6;
      rz = topZ - u * u * (topZ - botZ);
      dropping = u > 0.25;
    } else {
      const u = (t - 38) / 9;
      rz = botZ + Math.sin(u * Math.PI) * 3.5 * (1 - u);
    }

    // Cyan speed wind streaks flashing during rapid free-fall
    if (dropping) {
      seg3D([-12, 6, rz + 3], [-12, 6, Math.min(44, rz + 12)], 14, 1);
      seg3D([12, -6, rz + 3], [12, -6, Math.min(44, rz + 12)], 14, 1);
      seg3D([6, 12, rz + 2], [6, 12, Math.min(44, rz + 9)], 4, 1);
    }

    // Yellow circular passenger seat ring wrapping the lattice column!
    const ringR = 13.5, innerR = 7.0;
    for (let z = rz; z <= rz + 3.6; z += 0.7) {
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const sp = proj(Math.cos(a) * ringR, Math.sin(a) * ringR, z);
        const shade = Math.cos(a) - Math.sin(a);
        let c = z > rz + 2.8 ? 10 : shade > 0.35 ? 8 : 9;
        plot(sp[0], sp[1], sp[2], c);
      }
    }
    for (let rad = innerR; rad <= ringR; rad += 0.65) {
      const segs = Math.round(rad * 4.5);
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const sp = proj(Math.cos(a) * rad, Math.sin(a) * rad, rz + 3.6);
        plot(sp[0], sp[1], sp[2] + 0.1, rad > ringR - 1.5 ? 10 : 9);
      }
    }
    // 8 small vertical red safety seats arranged around ring
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const sx = Math.cos(a) * 11.2, sy = Math.sin(a) * 11.2;
      const sp = proj(sx, sy, rz + 5.2);
      for (let dz = -2; dz <= 2; dz++) {
        plot(sp[0], sp[1] + dz, sp[2] + 0.8, dz < -1 ? 7 : 6);
        plot(sp[0] + 1, sp[1] + dz, sp[2] + 0.7, 5);
      }
    }

    flush();
    return canvas;
  };
})();
return droptower_iso;
}
]);
