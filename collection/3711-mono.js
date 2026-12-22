window.pixelBatch("3711-mono",[
function(){
const mandolin_mono = (() => {
  // マンドリン 12fps・24コマ
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;

  const cx = 78, cy = 78, ang = -PI / 4;
  const ca = cos(ang), sa = sin(ang);
  const toUV = (x, y, dz = 0) => {
    const dx = x - cx, dy = y - cy - dz;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  };
  const bodyRad = u => {
    if (u < -61 || u > 6) return -1;
    const k = Math.max(0, Math.min(1, (u + 61) / 67));
    return 32.5 * sin(Math.pow(k, 0.72) * PI * 0.92 + 0.14);
  };

  const mask = new Uint8Array(S * S), col = new Uint8Array(S * S);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const [u0, v0] = toUV(x, y, 0);
      const [ub, vb] = toUV(x, y, 7);
      const r0 = bodyRad(u0), rb = bodyRad(ub);
      let c = 0;
      if (r0 > 0 && Math.abs(v0) <= r0) {
        const dr = Math.abs(v0) / r0;
        const dc = Math.hypot((u0 + 33) / 21, v0 / 21);
        if (dr > 0.87) c = 1; // crisp ivory binding trim
        else if (dc < 0.44) c = bay(x, y) < 2.2 ? 2 : 1; // sunlit sunburst center
        else if (dc < 0.76) c = bay(x, y) < 5.5 ? 2 : 1;
        else if (v0 > 13 || u0 < -52) c = bay(x, y) < 11.5 ? 2 : 1;
        else c = bay(x, y) < 8.5 ? 2 : 1;
      } else if (rb > 0 && Math.abs(vb) <= rb) {
        // Bowl-back striped depth
        c = ((R((vb + 40) * 0.45)) % 2 === 0) ? 2 : (bay(x, y) < 11 ? 2 : 1);
      }
      // Narrow dark ebony neck & frets
      if (u0 >= 0 && u0 <= 50) {
        const hw = 6.5 - (u0 / 50) * 0.9;
        if (Math.abs(v0) <= hw + 1.4) {
          if (Math.abs(v0) > hw) c = 1;
          else {
            const isFret = Math.abs(u0 % 7.5) < 0.7 && u0 > 2 && u0 < 48;
            c = isFret ? 1 : (bay(x, y) < 12.5 ? 2 : 1);
          }
        }
      }
      // Ornate headstock
      if (u0 >= 50 && u0 <= 69) {
        const hw = u0 > 64 ? 5.6 : 7.6;
        if (Math.abs(v0) <= hw) {
          c = v0 < -3.5 ? 1 : (v0 > 3.5 ? (bay(x, y) < 10 ? 2 : 1) : (bay(x, y) < 5 ? 2 : 1));
        }
      }
      if (c) { mask[y * S + x] = 1; col[y * S + x] = c; }
    }
  }
  // 8 tuning pegs (4 per side)
  for (let i = 0; i < 4; i++) {
    const pu = 53 + i * 4.2;
    for (const side of [-1, 1]) {
      for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
        const [u, v] = toUV(x, y, 0);
        if (Math.abs(u - pu) <= 1.3 && Math.abs(v - side * 10.2) <= 2.3) {
          mask[y * S + x] = 1;
          col[y * S + x] = side * v > 10.5 ? 1 : (bay(x, y) < 6 ? 2 : 1);
        }
      }
    }
  }

  for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
    const i = y * S + x;
    if (!mask[i]) continue;
    let edge = false;
    for (let oy = -3; oy <= 3 && !edge; oy++)
      for (let ox = -3; ox <= 3; ox++)
        if (ox * ox + oy * oy <= 9 && !mask[(y + oy) * S + (x + ox)]) { edge = true; break; }
    base[i] = edge ? 2 : col[i];
  }

  function dLoc(u, v, c) {
    const x = R(cx + u * ca - v * sa), y = R(cy + u * sa + v * ca);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base);
    const sheenPos = -64 + (t / N) * 94;

    // Travelling diagonal white sheen across rounded body belly
    for (let y = 40; y < S - 10; y++) {
      for (let x = 10; x < 108; x++) {
        const [u, v] = toUV(x, y, 0);
        const r = bodyRad(u);
        if (r > 0 && Math.abs(v) < r * 0.85 && Math.abs((u - v * 0.55) - sheenPos) < 3.6) {
          if (cur[y * S + x]) cur[y * S + x] = 1;
        }
      }
    }

    // Tortoiseshell mottled pickguard on lower side
    for (let u = -45; u <= -5; u += 0.5) {
      for (let v = 4; v <= 23; v += 0.5) {
        const d = ((u + 26) ** 2) / 410 + ((v - 13) ** 2) / 92;
        if (d <= 1) {
          if (d > 0.82) dLoc(u, v, 2);
          else {
            const speck = ((R(u) * 7 + R(v) * 13) & 7);
            dLoc(u, v, speck === 0 ? 1 : speck < 3 ? (bay(R(u + 80), R(v + 80)) < 6 ? 2 : 1) : 2);
          }
        }
      }
    }

    // Oval dark soundhole with crisp ivory rosette ring
    for (let du = -10; du <= 10; du += 0.5) {
      for (let dv = -13; dv <= 13; dv += 0.5) {
        const d = Math.hypot(du / 7.5, dv / 10.5);
        if (d <= 0.70) dLoc(-16 + du, dv, 2);
        else if (d <= 0.96) dLoc(-16 + du, dv, 1);
        else if (d <= 1.08) dLoc(-16 + du, dv, 2);
      }
    }

    // Tailpiece & ivory bridge
    for (let u = -58; u <= -49; u += 0.5)
      for (let v = -8; v <= 8; v += 0.5)
        dLoc(u, v, (u < -57 || u > -50 || Math.abs(v) > 7) ? 2 : (v < -1 ? 1 : (bay(R(u + 80), R(v + 80)) < 5 ? 2 : 1)));
    for (let v = -12; v <= 12; v += 0.5) {
      dLoc(-39, v, 2); dLoc(-38, v, 1); dLoc(-37, v, 1); dLoc(-36, v, 2);
    }

    // 4 paired vibrating courses (8 fine strings)
    for (let s = 0; s < 4; s++) {
      const bv = -4.2 + s * 2.8;
      const amp = sin((t / N) * PI * 10 + s * 1.7) * 1.3;
      for (let u = -50; u <= 51; u += 0.5) {
        const env = (u > -38 && u < 4) ? sin(((u + 38) / 42) * PI) : 0;
        const vv = bv + amp * env;
        const sp = env > 0.5 && ((t + s * 3) % 6 < 2);
        dLoc(u, vv - 0.5, sp ? 1 : 2);
        dLoc(u, vv + 0.5, 1);
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mandolin_mono;
},
function(){
const sitar_mono = (() => {
  // シタール 12fps・30コマ
  const S = 156, N = 30;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;

  const cx = 78, cy = 79, ang = -PI / 4;
  const ca = cos(ang), sa = sin(ang);
  const toUV = (x, y, dz = 0) => {
    const dx = x - cx, dy = y - cy - dz;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  };

  const mask = new Uint8Array(S * S), col = new Uint8Array(S * S);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const [u0, v0] = toUV(x, y, 0);
      const [ub, vb] = toUV(x, y, 5);
      let c = 0;
      // Large round gourd resonator tumba
      const dg = Math.hypot((u0 + 36) / 28.5, v0 / 27.5);
      const dgb = Math.hypot((ub + 36) / 28.5, vb / 27.5);
      if (dg <= 1.0) {
        if (v0 < -15 && u0 > -48 && u0 < -24) c = 1;
        else if (dg > 0.89 && v0 > 6) c = bay(x, y) < 12 ? 2 : 1;
        else if (v0 > 13 || u0 < -52) c = bay(x, y) < 11 ? 2 : 1;
        else if (v0 < -8 && u0 > -50) c = bay(x, y) < 3.5 ? 2 : 1;
        else c = bay(x, y) < 7 ? 2 : 1;
      } else if (dgb <= 1.0) {
        c = 2;
      }
      // Small upper decorative gourd near neck top
      if (Math.hypot((u0 - 54) / 8.5, (v0 - 9.5) / 9.5) <= 1.0) {
        c = v0 < 12 ? (bay(x, y) < 3.5 ? 2 : 1) : (bay(x, y) < 10 ? 2 : 1);
      }
      // Long slender ornate neck dandi
      if (u0 >= -10 && u0 <= 64) {
        const hw = 6.8 - ((u0 + 10) / 74) * 0.8;
        if (Math.abs(v0) <= hw) {
          if (Math.abs(v0) > hw - 1.5) c = 1;
          else if (Math.abs((u0 + 8) % 6.4) < 0.7 && u0 > -6 && u0 < 60) c = 1;
          else c = bay(x, y) < (v0 > 1.5 ? 11 : 6.5) ? 2 : 1;
        }
      }
      // Lotus-like carved ivory finial at tip
      if (u0 > 63 && u0 <= 72) {
        const hw = Math.max(0.8, 5.8 - (u0 - 63) * 0.9);
        if (Math.abs(v0) <= hw) c = 1;
      }
      if (c) { mask[y * S + x] = 1; col[y * S + x] = c; }
    }
  }
  // Large lateral sitar tuning pegs + small sympathetic pegs
  const bigPegs = [37, 46, 55, 62];
  for (let i = 0; i < bigPegs.length; i++) {
    const pu = bigPegs[i], side = i % 2 === 0 ? -1 : 1;
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const [u, v] = toUV(x, y, 0);
      const stem = Math.abs(u - pu) <= 1.3 && v * side >= 5.5 && v * side <= 16.5;
      const knob = Math.hypot((u - pu) / 3.0, (v - side * 17.5) / 2.3) <= 1;
      if (stem || knob) {
        mask[y * S + x] = 1;
        col[y * S + x] = knob ? (u < pu + 0.5 ? 1 : (bay(x, y) < 5 ? 2 : 1)) : (bay(x, y) < 9 ? 2 : 1);
      }
    }
  }
  for (let i = 0; i < 6; i++) {
    const pu = -2 + i * 5.8;
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const [u, v] = toUV(x, y, 0);
      if (Math.abs(u - pu) <= 1.1 && v >= 6.8 && v <= 11.2) {
        mask[y * S + x] = 1;
        col[y * S + x] = v > 9.6 ? 1 : 2;
      }
    }
  }

  for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
    const i = y * S + x;
    if (!mask[i]) continue;
    let edge = false;
    for (let oy = -3; oy <= 3 && !edge; oy++)
      for (let ox = -3; ox <= 3; ox++)
        if (ox * ox + oy * oy <= 9 && !mask[(y + oy) * S + (x + ox)]) { edge = true; break; }
    base[i] = edge ? 2 : col[i];
  }

  function dLoc(u, v, c) {
    const x = R(cx + u * ca - v * sa), y = R(cy + u * sa + v * ca);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base);
    const wavePos = ((t / N) * PI * 2) - PI;

    // Ornate inlay ring with travelling bright highlight wave around gourd face
    for (let du = -26; du <= 26; du += 0.5) {
      for (let dv = -25; dv <= 25; dv += 0.5) {
        const d = Math.hypot(du / 28.5, dv / 27.5);
        if (d >= 0.72 && d <= 0.85) {
          const theta = Math.atan2(dv, du);
          const diff = Math.abs(Math.atan2(sin(theta - wavePos), cos(theta - wavePos)));
          let c = (R((theta + 4) * 5) % 2 === 0) ? 1 : 2;
          if (diff < 0.55) c = 1;
          dLoc(-36 + du, dv, c);
        } else if (d >= 0.34 && d <= 0.43) {
          dLoc(-36 + du, dv, ((R(du + dv)) & 2) === 0 ? 1 : 2);
        }
      }
    }

    // Jawari ivory bridge
    for (let v = -8; v <= 8; v += 0.5) {
      dLoc(-41, v, 2); dLoc(-40, v, 1); dLoc(-39, v, 1); dLoc(-38, v, 2);
    }

    // 3 shimmering long silver main strings
    for (let s = 0; s < 3; s++) {
      const bv = -2.8 + s * 2.8;
      const amp = sin((t / N) * PI * 10 + s * 1.9) * 1.3;
      for (let u = -40; u <= 60; u += 0.5) {
        const env = (u > -38 && u < 58) ? sin(((u + 38) / 96) * PI) : 0;
        const vv = bv + amp * env;
        dLoc(u, vv - 0.7, 2);
        dLoc(u, vv + 0.7, 2);
        dLoc(u, vv, 1);
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sitar_mono;
},
function(){
const balalaika_mono = (() => {
  // バラライカ 12fps・24コマ
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;

  const cx = 78, cy = 80, ang = -PI / 4;
  const ca = cos(ang), sa = sin(ang);
  const toUV = (x, y, dz = 0) => {
    const dx = x - cx, dy = y - cy - dz;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  };
  const inTri = (u, v) => {
    if (u < -57 || u > 8) return 0;
    const k = (u + 57) / 65;
    const hv = Math.max(4.4, (1 - k) * 38.5);
    if (u < -53 && Math.abs(v) > hv - 2.5) return 0;
    return Math.abs(v) <= hv ? hv : 0;
  };

  const mask = new Uint8Array(S * S), col = new Uint8Array(S * S);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const [u0, v0] = toUV(x, y, 0);
      const [ub, vb] = toUV(x, y, 7);
      const hv0 = inTri(u0, v0), hvb = inTri(ub, vb);
      let c = 0;
      if (hv0) {
        const onEdge = Math.abs(v0) > hv0 - 2.8 || u0 < -53.8;
        if (onEdge) c = bay(x, y) < 10 ? 2 : 1;
        else if (u0 < -40) c = bay(x, y) < 12.5 ? 2 : 1; // dark lower apron
        else {
          const grain = ((R(v0 + 60)) % 9 === 0) ? 2.5 : 0;
          const shade = v0 < -12 ? 1.5 : v0 > 12 ? 6.2 : 3.2;
          c = bay(x, y) < shade + grain ? 2 : 1;
        }
      } else if (hvb) {
        c = 2;
      }
      // Slender dark neck
      if (u0 >= 4 && u0 <= 53) {
        if (Math.abs(v0) <= 4.4) {
          const isFret = Math.abs((u0 - 4) % 7.5) < 0.7 && u0 < 51;
          c = isFret ? 1 : (bay(x, y) < (v0 > 1 ? 13 : 9.5) ? 2 : 1);
        }
      }
      // Flared triangular headstock
      if (u0 >= 53 && u0 <= 69) {
        const hw = 4.4 + ((u0 - 53) / 16) * 4.4;
        if (Math.abs(v0) <= hw) c = v0 < -2 ? 1 : (v0 > 3 ? (bay(x, y) < 10 ? 2 : 1) : (bay(x, y) < 4 ? 2 : 1));
      }
      if (c) { mask[y * S + x] = 1; col[y * S + x] = c; }
    }
  }
  // 3 tuning pegs
  for (const [pu, pv] of [[58, -10.5], [64.5, -11.5], [61.5, 11.2]]) {
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const [u, v] = toUV(x, y, 0);
      if (Math.hypot(u - pu, v - pv) <= 2.6) {
        mask[y * S + x] = 1;
        col[y * S + x] = 1;
      }
    }
  }

  for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
    const i = y * S + x;
    if (!mask[i]) continue;
    let edge = false;
    for (let oy = -3; oy <= 3 && !edge; oy++)
      for (let ox = -3; ox <= 3; ox++)
        if (ox * ox + oy * oy <= 9 && !mask[(y + oy) * S + (x + ox)]) { edge = true; break; }
    base[i] = edge ? 2 : col[i];
  }

  function dLoc(u, v, c) {
    const x = R(cx + u * ca - v * sa), y = R(cy + u * sa + v * ca);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base);

    // Small round soundhole near center of triangle with crisp ornate ring
    for (let du = -9; du <= 9; du += 0.5) for (let dv = -9; dv <= 9; dv += 0.5) {
      const d = Math.hypot(du, dv);
      if (d <= 4.8) dLoc(-21 + du, dv, 2);
      else if (d <= 7.2) dLoc(-21 + du, dv, ((R(du + 20) + R(dv + 20)) & 1) ? 1 : (bay(R(du + 50), R(dv + 50)) < 7 ? 2 : 1));
      else if (d <= 8.5) dLoc(-21 + du, dv, 2);
    }
    // Bridge bar
    for (let v = -8.5; v <= 8.5; v += 0.5) {
      dLoc(-39, v, 2); dLoc(-38, v, 1); dLoc(-37, v, 1); dLoc(-36, v, 2);
    }

    // 3 plucked strings vibrating sequentially
    for (let s = 0; s < 3; s++) {
      const bv = -2.4 + s * 2.4;
      const local = (t - s * 6 + N) % N;
      const pluck = local < 7;
      const amp = pluck ? sin(local * 2.4) * (1 - local / 7) * 3.0 : 0;
      for (let u = -38; u <= 54; u += 0.5) {
        const env = (u > -36 && u < 50) ? sin(((u + 36) / 86) * PI) : 0;
        const vv = bv + amp * env;
        dLoc(u, vv - 0.7, 2);
        dLoc(u, vv + 0.7, 2);
        dLoc(u, vv, 1);
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return balalaika_mono;
},
function(){
const lute_mono = (() => {
  // 吟遊詩人のリュート 12fps・24コマ
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;

  const cx = 78, cy = 80, ang = -0.68;
  const ca = cos(ang), sa = sin(ang);
  const toUV = (x, y, dz = 0) => {
    const dx = x - cx, dy = y - cy - dz;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  };
  const bodyMaxV = u => {
    if (u < -60 || u > 9) return -1;
    const k = (u + 60) / 69;
    return 32.8 * sin(Math.pow(k, 0.72) * PI * 0.9 + 0.16);
  };

  const mask = new Uint8Array(S * S), col = new Uint8Array(S * S);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const [u0, v0] = toUV(x, y, 0);
      const [ub, vb] = toUV(x, y, 9);
      const m0 = bodyMaxV(u0), mb = bodyMaxV(ub);
      let c = 0;
      if (m0 > 0 && Math.abs(v0) <= m0) {
        const dr = Math.abs(v0) / m0;
        if (dr > 0.89) c = v0 < 0 ? 1 : (bay(x, y) < 12 ? 2 : 1);
        else if (v0 < -14 && u0 > -44 && u0 < -16) c = 1;
        else if (v0 < -6 && u0 > -52) c = bay(x, y) < 3.5 ? 2 : 1;
        else if (v0 > 13 || u0 < -50) c = bay(x, y) < 10.5 ? 2 : 1;
        else c = bay(x, y) < 6.5 ? 2 : 1;
      } else if (mb > 0 && Math.abs(vb) <= mb) {
        // Striped rounded lute bowl ribs on back
        const rib = (R((vb + 40) * 0.35)) % 2 === 0;
        c = rib ? 2 : (bay(x, y) < 9 ? 2 : 1);
      }
      // Wide flat neck + tied gut frets
      if (u0 >= 4 && u0 <= 47) {
        const hw = 7.6 - ((u0 - 4) / 43) * 0.8;
        if (Math.abs(v0) <= hw) {
          if (Math.abs(v0) > hw - 1.5) c = 2;
          else if (Math.abs((u0 - 4) % 6.8) < 0.7 && u0 > 6 && u0 < 45) c = 1;
          else c = bay(x, y) < (v0 > 2 ? 12 : 8.5) ? 2 : 1;
        }
      }
      if (c) { mask[y * S + x] = 1; col[y * S + x] = c; }
    }
  }
  // Backward-bent iconic lute pegbox
  for (let step = 0; step <= 24; step += 0.4) {
    const pu = 47 + step * 0.75, pv = step * 0.92;
    const hw = 5.6 - step * 0.16;
    for (let w = -hw; w <= hw; w += 0.5) {
      const lx = R(cx + (pu + w * 0.7) * ca - (pv - w * 0.7) * sa);
      const ly = R(cy + (pu + w * 0.7) * sa + (pv - w * 0.7) * ca);
      if (lx >= 3 && ly >= 3 && lx < S - 3 && ly < S - 3) {
        mask[ly * S + lx] = 1;
        col[ly * S + lx] = w < -2 ? 1 : (w > 2 ? 2 : (bay(lx, ly) < 7 ? 2 : 1));
      }
    }
  }
  // Lateral tuning pegs along angled pegbox
  for (let i = 0; i < 4; i++) {
    const pu = 51 + i * 4.3, pv = 4.6 + i * 5.2;
    for (const s of [-1, 1]) {
      for (let k = 0; k <= 6.5; k += 0.5) {
        const lx = R(cx + (pu + s * k * 0.72) * ca - (pv - s * k * 0.48) * sa);
        const ly = R(cy + (pu + s * k * 0.72) * sa + (pv - s * k * 0.48) * ca);
        if (lx >= 3 && ly >= 3 && lx < S - 3 && ly < S - 3) {
          mask[ly * S + lx] = 1;
          col[ly * S + lx] = k > 4.5 ? 1 : 2;
        }
      }
    }
  }

  for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
    const i = y * S + x;
    if (!mask[i]) continue;
    let edge = false;
    for (let oy = -3; oy <= 3 && !edge; oy++)
      for (let ox = -3; ox <= 3; ox++)
        if (ox * ox + oy * oy <= 9 && !mask[(y + oy) * S + (x + ox)]) { edge = true; break; }
    base[i] = edge ? 2 : col[i];
  }

  function dLoc(u, v, c) {
    const x = R(cx + u * ca - v * sa), y = R(cy + u * sa + v * ca);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base);
    const pulse = 0.5 + 0.5 * sin((t / N) * PI * 2);

    // Ornate carved pierced rosette soundhole with breathing glow
    for (let du = -12; du <= 12; du += 0.5) for (let dv = -12; dv <= 12; dv += 0.5) {
      const d = Math.hypot(du, dv);
      if (d <= 9.6) {
        if (d > 7.2) dLoc(-17 + du, dv, pulse > 0.5 ? 1 : (bay(R(du + 40), R(dv + 40)) < 5 ? 2 : 1));
        else {
          const lace = ((R(du + 20) + R(dv + 20)) % 3 === 0) && (Math.abs(du) < 6.8 || Math.abs(dv) < 6.8);
          dLoc(-17 + du, dv, lace ? 1 : 2);
        }
      } else if (d <= 11.2) dLoc(-17 + du, dv, 2);
    }

    // Bridge bar
    for (let v = -11; v <= 11; v += 0.5) {
      dLoc(-42, v, 2); dLoc(-41, v, 1); dLoc(-40, v, 1); dLoc(-39, v, 2);
    }

    // 4 gently waving paired strings
    for (let s = 0; s < 4; s++) {
      const bv = -4.0 + s * 2.65;
      const amp = sin((t / N) * PI * 2 - s * 0.9) * 1.5;
      for (let u = -41; u <= 47; u += 0.5) {
        const env = (u > -39 && u < 45) ? sin(((u + 39) / 84) * PI) : 0;
        const vv = bv + amp * env;
        dLoc(u, vv - 0.6, 2);
        dLoc(u, vv + 0.6, 2);
        dLoc(u, vv, 1);
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lute_mono;
},
function(){
const erhu_mono = (() => {
  // 二胡 12fps・32コマ
  const S = 156, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const cur = new Uint8Array(S * S);
  let L = cur;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, PI = Math.PI, sin = Math.sin;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.fill(0); L = cur;

    const bowShift = R(sin((t / N) * PI * 2) * 16);
    const bodyTilt = R(sin((t / N) * PI * 2) * 2);
    const sx = 52 + bodyTilt;

    // Ebony pedestal base
    put(rr(sx - 13, 129, 27, 8, 2), D(13), 2);
    fr(sx - 9, 131, 18, 1, 1);

    // Upright ebony neck + finial
    put(rect(sx - 3, 16, 9, 114), (x, y) => x <= sx - 1 ? D(7)(x, y) : D(13)(x, y), 2);
    fr(sx - 1, 19, 1, 105, 1);
    put(rr(sx - 5, 13, 12, 8, 3), (x, y) => y < 16 ? 1 : D(11)(x, y), 2);

    // Two long ebony tuning pegs protruding left
    for (const py of [28, 43]) {
      put(rect(sx - 25, py, 24, 6), (x, y) => y < py + 2 ? 1 : D(12)(x, y), 2);
      put(rr(sx - 30, py - 2, 7, 10, 2), (x, y) => x < sx - 27 ? 1 : D(11)(x, y), 2);
    }

    // Silk qianjin binding loop (high-contrast white band)
    put(rect(sx - 5, 65, 13, 5), 1, 2);
    fr(sx - 2, 67, 7, 1, 2);

    // Hexagonal resonator back shell depth
    const hexBack = mk(sx - 22, 94, sx + 30, 134, (x, y) => {
      const dy = y - 114;
      if (Math.abs(dy) > 19) return false;
      const hw = Math.abs(dy) > 9 ? 21 - (Math.abs(dy) - 9) * 1.1 : 21;
      return x >= sx - hw && x <= sx + hw + 8;
    });
    put(hexBack, D(13), 3);

    // Front hexagonal snakeskin face with diamond scale pattern!
    const hexFront = mk(sx - 20, 96, sx + 20, 132, (x, y) => {
      const dy = y - 114;
      if (Math.abs(dy) > 17) return false;
      const hw = Math.abs(dy) > 8.5 ? 19 - (Math.abs(dy) - 8.5) * 1.08 : 19;
      return Math.abs(x - sx) <= hw;
    });
    put(hexFront, (x, y) => {
      const dx = x - sx, dy = y - 114;
      const scalePat = (Math.abs(dx + dy) % 7 === 0) || (Math.abs(dx - dy) % 7 === 0);
      if (scalePat) return 2;
      if (dx < -4 && dy < -2) return 1;
      return bay(x, y) < 3.2 ? 2 : 1;
    }, 3);
    // Tiny wood bridge at center
    put(rect(sx - 3, 112, 7, 6), 2, 1);
    px(sx, 114, 1);

    // Two taut vertical silver strings
    for (let y = 30; y <= 113; y++) {
      px(sx + 5, y, 2); px(sx + 6, y, 1);
      px(sx + 9, y, 2); px(sx + 10, y, 1);
    }

    // Long curved bamboo bow extending right + bright white horsehair ribbon
    const bx0 = 38 + bowShift, bx1 = 115 + bowShift;
    for (let x = bx0; x <= bx1; x++) {
      const k = (x - bx0) / Math.max(1, bx1 - bx0);
      const arch = R(sin(k * PI) * 8);
      const by = 89 - arch;
      fr(x, by - 3, 1, 7, 2);
      fr(x, by - 1, 1, 2, 1);
      if (bay(x, by + 1) < 9) px(x, by + 1, 2);
    }
    // White horsehair ribbon
    fr(bx0, 91, bx1 - bx0, 6, 2);
    fr(bx0 + 1, 93, bx1 - bx0 - 2, 2, 1);
    // Frog grip on right end & tip tie on left end
    put(rr(bx1 - 7, 87, 9, 10, 2), D(12), 2);
    fr(bx1 - 4, 89, 3, 2, 1);
    put(rr(bx0 - 2, 88, 5, 8, 1), 1, 2);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return erhu_mono;
},
function(){
const oboe_mono = (() => {
  // オーボエ 12fps・28コマ
  const S = 156, N = 28;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;

  const cx = 78, cy = 78, ang = -PI / 4;
  const ca = cos(ang), sa = sin(ang);
  const toUV = (x, y) => {
    const dx = x - cx, dy = y - cy;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  };
  const bodyHW = u => {
    if (u < -63 || u > 58) return -1;
    let hw = 7.8 - ((u + 63) / 121) * 2.4;
    if (u < -42) {
      const k = (-42 - u) / 21;
      hw = 7.6 + k * k * 9.0;
    }
    return hw;
  };

  const mask = new Uint8Array(S * S), col = new Uint8Array(S * S);
  for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
    const [u, v] = toUV(x, y);
    const hw = bodyHW(u);
    let c = 0;
    if (hw > 0 && Math.abs(v) <= hw) {
      if (Math.abs(u + 42) < 1.9 || Math.abs(u + 4) < 1.9 || Math.abs(u - 51) < 1.9) {
        c = v < -1 ? 1 : (v > 3 ? (bay(x, y) < 8 ? 2 : 1) : (bay(x, y) < 3 ? 2 : 1));
      } else if (u < -60) {
        c = Math.abs(v) > hw * 0.72 ? 1 : 2;
      } else {
        // Dark grenadilla wood with crisp upper highlight edge
        if (v < -hw + 2.8) c = 1;
        else if (v > hw - 3.0) c = 2;
        else c = bay(x, y) < 12.2 ? 2 : 1;
      }
    }
    // Red cork wrap + silver staple
    if (u >= 58 && u <= 65 && Math.abs(v) <= 3.6) c = u < 61 ? (bay(x, y) < 7 ? 2 : 1) : 1;
    // Double cane reed tip
    if (u > 65 && u <= 73 && Math.abs(v) <= 3.4 + (u - 65) * 0.45) c = v < 0 ? 1 : (bay(x, y) < 4 ? 2 : 1);
    // Silver rod rail along side
    if (u >= -40 && u <= 48 && Math.abs(v + 9.2) <= 1.2) c = 1;
    if (c) { mask[y * S + x] = 1; col[y * S + x] = c; }
  }

  for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
    const i = y * S + x;
    if (!mask[i]) continue;
    let edge = false;
    for (let oy = -3; oy <= 3 && !edge; oy++)
      for (let ox = -3; ox <= 3; ox++)
        if (ox * ox + oy * oy <= 9 && !mask[(y + oy) * S + (x + ox)]) { edge = true; break; }
    base[i] = edge ? 2 : col[i];
  }

  function dLoc(u, v, c) {
    const x = R(cx + u * ca - v * sa), y = R(cy + u * sa + v * ca);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base);
    const sheenU = -58 + (t / N) * 120;

    // Travelling white specular glint gliding up black woodwind body
    for (let u = sheenU - 7; u <= sheenU + 7; u += 0.5) {
      const hw = bodyHW(u);
      if (hw > 0) for (let v = -hw + 2.2; v <= -hw + 5.0; v += 0.5) dLoc(u, v, 1);
    }

    // 7 delicate silver keys opening and closing top-to-bottom
    const activeKey = Math.floor((t / N) * 7);
    for (let i = 0; i < 7; i++) {
      const ku = 39 - i * 12.4;
      const open = i === activeKey || (i === (activeKey + 6) % 7 && (t % 4 < 2));
      const vShift = open ? -3.0 : 0;
      for (let du = -4.2; du <= 4.2; du += 0.5) for (let dv = -3.8; dv <= 3.8; dv += 0.5) {
        const d2 = du * du + dv * dv;
        if (d2 <= 16) dLoc(ku + du, -3.2 + dv + vShift, d2 > 9 ? 2 : (open || dv < 0 ? 1 : (bay(R(ku + du + 80), R(dv + 80)) < 6 ? 2 : 1)));
      }
      if (i >= 4) {
        for (let du = -2; du <= 2.5; du += 0.5) dLoc(ku + du, 8.2, i === activeKey ? 1 : 2);
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oboe_mono;
},
function(){
const bassoon_mono = (() => {
  // ファゴット 12fps・32コマ
  const S = 156, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
  let L = base;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, PI = Math.PI, sin = Math.sin;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  // U-shaped silver boot cap at bottom
  put(mk(53, 118, 90, 141, (x, y) => {
    const dx = x - 71, dy = y - 125;
    if (dy > 4) return Math.hypot(dx / 16.5, (dy - 4) / 11) <= 1.0;
    return Math.abs(dx) <= 16.5 && dy >= -6;
  }), (x, y) => x < 64 ? 1 : (x > 79 || y > 132 ? D(9)(x, y) : D(3)(x, y)), 3);

  // Left taller bell joint wooden tube
  const leftTube = mk(51, 24, 76, 127, (x, y) => {
    const lean = (y - 76) * -0.06;
    return x >= 55 + lean && x <= 70 + lean;
  });
  put(leftTube, (x, y) => {
    const lean = (y - 76) * -0.06;
    if (Math.abs(y - 51) < 2.5 || Math.abs(y - 89) < 2.5) return 1;
    if (x < 59 + lean) return D(2)(x, y);
    if (x > 66 + lean) return D(11)(x, y);
    return D(7)(x, y);
  }, 3);

  // Iconic ivory bell ring cap at top
  put(rr(50, 18, 22, 10, 2), (x, y) => y < 22 ? 1 : D(4)(x, y), 2);
  fr(55, 20, 12, 2, 2);

  // Right shorter wing tube paired tightly alongside
  const rightTube = mk(68, 45, 92, 127, (x, y) => {
    const lean = (y - 76) * -0.06;
    return x >= 72 + lean && x <= 87 + lean;
  });
  put(rightTube, (x, y) => {
    const lean = (y - 76) * -0.06;
    if (Math.abs(y - 72) < 2.5 || Math.abs(y - 101) < 2.5) return 1;
    if (x < 76 + lean) return D(2)(x, y);
    if (x > 83 + lean) return D(11)(x, y);
    return D(7)(x, y);
  }, 3);

  // Curved silver S-shaped bocal mouthpiece curving up & right
  for (let i = 0; i <= 44; i++) {
    const p = i / 44;
    const bx = R(80 + p * 36);
    const by = R(46 - sin(p * PI * 0.85) * 19 - p * 6);
    put(rect(bx - 2, by - 3, 5, 7), 2, 0);
  }
  for (let i = 0; i <= 44; i++) {
    const p = i / 44;
    const bx = R(80 + p * 36);
    const by = R(46 - sin(p * PI * 0.85) * 19 - p * 6);
    px(bx, by - 1, 1); px(bx, by, 1);
  }
  // Double cane reed at bocal tip
  put(rr(115, 36, 10, 7, 1), (x, y) => y < 39 ? 1 : D(4)(x, y), 2);

  // Vertical linkage rods
  fr(70, 52, 2, 64, 2);
  fr(87, 58, 2, 56, 2);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;

    // 6 silver keys animating sequentially
    const active = Math.floor((t / N) * 6);
    const keyYs = [57, 68, 79, 90, 100, 111];
    for (let i = 0; i < 6; i++) {
      const ky = keyYs[i];
      const moved = i === active;
      const kx = (i % 2 === 0 ? 67 : 83) + (moved ? 3 : 0);
      put(rr(kx, ky, 7, 6, 2), moved ? 1 : D(5), 1);
    }

    // Soft tone particles drifting up from ivory bell rim
    for (let p = 0; p < 3; p++) {
      const prog = ((t / N) + p * 0.33) % 1;
      const gx = R(60 + sin(prog * PI * 2 + p) * 9);
      const gy = R(15 - prog * 9);
      if (gy >= 5) {
        fr(gx - 1, gy - 1, 4, 4, 2);
        fr(gx, gy, 2, 2, 1);
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bassoon_mono;
},
function(){
const piccolo_mono = (() => {
  // ピッコロ 12fps・24コマ
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
  let L = base;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  // Horizontal ebony piccolo tube (slight taper rightward)
  const body = mk(20, 64, 141, 96, (x, y) => {
    const taper = x > 78 ? Math.floor((x - 78) / 30) : 0;
    const y0 = 67 + taper, y1 = 92 - (taper > 0 ? 2 : 0);
    return y >= y0 && y <= y1;
  });
  put(body, (x, y) => {
    const taper = x > 78 ? Math.floor((x - 78) / 30) : 0;
    const y0 = 67 + taper, y1 = 92 - (taper > 0 ? 2 : 0);
    if (y <= y0 + 3) return 1;
    if (y <= y0 + 7) return D(5)(x, y);
    if (y >= y1 - 5) return 2;
    return D(12.2)(x, y);
  }, 3);

  // Silver headjoint end cap on left
  put(rr(11, 66, 12, 27, 4), (x, y) => y < 74 ? 1 : (y > 84 ? D(8)(x, y) : D(2.5)(x, y)), 3);
  // Embouchure lip hole on left headjoint
  put(rr(34, 67, 16, 7, 3), 2, 1);
  fr(36, 65, 12, 2, 1);

  // Middle & right silver tenon rings
  put(rect(60, 65, 8, 29), (x, y) => y < 73 ? 1 : (y > 85 ? D(8)(x, y) : D(2.5)(x, y)), 2);
  put(rect(134, 69, 9, 23), (x, y) => y < 75 ? 1 : (y > 84 ? D(8)(x, y) : D(2.5)(x, y)), 2);

  // Silver rod bar along top of key mechanism
  put(rect(68, 62, 64, 5), 1, 2);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;
    const sheenX = 22 + R((t / N) * 112);

    // Crisp traveling white sheen gleam along upper tube edge
    for (let x = sheenX - 8; x <= sheenX + 8; x++) {
      if (x < 24 || x > 133) continue;
      const taper = x > 78 ? Math.floor((x - 78) / 30) : 0;
      const y0 = 67 + taper;
      if (Math.abs(x - sheenX) < 5) fr(x, y0 + 2, 1, 6, 1);
      else fr(x, y0 + 3, 1, 3, 1);
    }

    // 7 round silver keys popping lightly up & down sequentially
    const active = Math.floor((t / N) * 7);
    for (let i = 0; i < 7; i++) {
      const kx = 72 + i * 9;
      const up = (i === active || i === (active + 3) % 7);
      const ky = 77 - (up ? 4 : 0);
      fr(kx - 1, 66, 3, 9, 2); px(kx, 67, 1);
      put(ell(kx, ky, 4, 4), (x, y) => up ? 1 : (y > ky + 1 ? D(6)(x, y) : 1), 2);
    }

    // Crisp sparkling star glint above upper rim
    if (sheenX > 26 && sheenX < 130) {
      const sy = 56;
      for (let i = -5; i <= 5; i++) {
        px(sheenX + i, sy - 1, 2); px(sheenX + i, sy + 1, 2);
        px(sheenX - 1, sy + i, 2); px(sheenX + 1, sy + i, 2);
      }
      for (let i = -4; i <= 4; i++) {
        px(sheenX + i, sy, 1); px(sheenX, sy + i, 1);
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return piccolo_mono;
},
function(){
const bagpipes_mono = (() => {
  // バグパイプ 12fps・32コマ
  const S = 156, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
  let L = base;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const R = Math.round, PI = Math.PI, sin = Math.sin;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  function drawDrone(bx, by, tx, ty, hw0) {
    const steps = 90;
    // First pass mask for crisp thick outline
    const minX = Math.min(bx, tx) - hw0 - 4, maxX = Math.max(bx, tx) + hw0 + 4;
    const minY = Math.min(by, ty) - 4, maxY = Math.max(by, ty) + 4;
    const dm = mk(minX, minY, maxX, maxY, (x, y) => {
      const dx = tx - bx, dy = ty - by, l2 = dx * dx + dy * dy;
      const s = ((x - bx) * dx + (y - by) * dy) / l2;
      if (s < 0 || s > 1) return false;
      const px0 = bx + dx * s, py0 = by + dy * s;
      const hw = hw0 + (s > 0.85 ? 2.5 : 0);
      return Math.hypot(x - px0, y - py0) <= hw;
    });
    put(dm, (x, y) => {
      const dx = tx - bx, dy = ty - by, l2 = dx * dx + dy * dy;
      const s = ((x - bx) * dx + (y - by) * dy) / l2;
      const px0 = bx + dx * s;
      if (Math.abs(s - 0.12) < 0.04 || Math.abs(s - 0.52) < 0.04 || Math.abs(s - 0.88) < 0.04 || s > 0.94) return 1;
      return x < px0 - 1 ? 1 : (bay(x, y) < 12.2 ? 2 : 1);
    }, 3);
    void steps;
  }

  // Three tall black drone pipes rising upward
  drawDrone(52, 78, 30, 17, 6.2);
  drawDrone(67, 74, 63, 26, 5.2);
  drawDrone(82, 76, 100, 30, 5.2);

  // Curved silk connecting cord across drone pipes
  for (let x = 35; x <= 95; x++) {
    const cyCord = R(46 + sin(((x - 35) / 60) * PI) * 7);
    fr(x, cyCord - 2, 1, 5, 2);
    px(x, cyCord, 1);
  }

  // Hanging melody chanter pipe going down-right
  drawDrone(106, 98, 134, 128, 5.0);
  // Blowpipe rising on right side
  drawDrone(108, 86, 132, 65, 3.8);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;

    // Breathing tartan plaid air bag inflating & deflating smoothly
    const puff = sin((t / N) * PI * 2);
    const bagCx = 78, bagCy = 100;
    const rx = 38 + puff * 4.8;
    const ry = 26 + puff * 5.6;
    const bag = mk(bagCx - 48, bagCy - 36, bagCx + 48, bagCy + 36, (x, y) => {
      const dx = x - bagCx, dy = y - bagCy;
      const sx = dx / (rx + (dx > 0 ? 3.5 : 0));
      const sy = dy / (ry + (dx < -9 ? 2.5 : 0) - (dx > 13 ? dx * 0.25 : 0));
      return sx * sx + sy * sy <= 1.0;
    });
    put(bag, (x, y) => {
      const dx = x - bagCx, dy = y - bagCy;
      // Crisp 1-bit Scottish tartan plaid checkering
      const gx = ((dx + 96) % 16), gy = ((dy + 96) % 16);
      const isG = (gx < 6) !== (gy < 6);
      const isGG = gx < 6 && gy < 6;
      const isLine = gx === 11 || gy === 11;
      let d;
      if (isLine) d = 0.5;
      else if (isGG) d = 12.5;
      else if (isG) d = 8.0;
      else d = 4.0;
      if (dy > 11) d += 3.5;
      else if (dy < -9 && dx < 8) d -= 2.5;
      return bay(x, y) < d ? 2 : 1;
    }, 3);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bagpipes_mono;
},
function(){
const sousaphone_mono = (() => {
  // スーザフォン 12fps・32コマ
  const S = 156, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
  let L = base;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  // Thick coiled circular brass hoop wrapping lower body
  const loopCx = 78, loopCy = 93;
  const hoop = mk(28, 50, 128, 138, (x, y) => {
    const d = Math.hypot((x - loopCx) / 39, (y - loopCy) / 35);
    const outer = 1.0 + (x < 72 ? 0.08 : -0.02);
    return d >= 0.50 && d <= outer;
  });
  put(hoop, (x, y) => {
    const d = Math.hypot((x - loopCx) / 39, (y - loopCy) / 35);
    const outer = 1.0 + (x < 72 ? 0.08 : -0.02);
    const tn = (d - (0.50 + outer) * 0.5) / ((outer - 0.50) * 0.5);
    if (tn > 0.52 || y > 118) return D(10)(x, y);
    if (Math.abs(tn + 0.52) < 0.24 && x < 54) return 1;
    if (tn < -0.35 && y < 102) return D(1.8)(x, y);
    return D(5)(x, y);
  }, 3);

  // Center valve cluster & curved leadpipe inside lower hoop
  for (const vx of [74, 83, 92]) {
    put(rect(vx, 92, 7, 25), (x, y) => y < 99 ? 1 : (y > 111 ? D(10)(x, y) : D(4.5)(x, y)), 2);
    put(rect(vx + 1, 88, 5, 5), 1, 1);
  }
  // Curved mouthpiece leadpipe exiting right
  for (let i = 0; i <= 28; i++) {
    const mx = R(98 + i * 1.15);
    const my = R(103 - sin(i * 0.14) * 6);
    fr(mx - 1, my - 2, 3, 6, 2);
    px(mx, my, 1);
  }
  put(rect(129, 96, 6, 5), 1, 2);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;

    const sway = R(sin((t / N) * PI * 2) * 2.5);
    const glintAng = (t / N) * PI * 2;
    const bellCx = 76 + sway, bellCy = 49;
    const rx = 38, ry = 33;

    // Huge forward-facing golden sousaphone bell soaring above the hoop
    const bell = mk(bellCx - rx - 3, bellCy - ry - 3, bellCx + rx + 3, bellCy + ry + 3, (x, y) =>
      Math.hypot((x - bellCx) / rx, (y - bellCy) / ry) <= 1.0);
    put(bell, (x, y) => {
      const dx = x - bellCx, dy = y - bellCy;
      const d = Math.hypot(dx / rx, dy / ry);
      const a = Math.atan2(dy, dx);
      if (d > 0.85) return (dy < -4 && dx < 12) ? 1 : ((dy > 10 || dx > 14) ? D(10)(x, y) : D(3)(x, y));
      if (d < 0.28) return 2; // deep dark bell throat
      if (d < 0.45) return D(12)(x, y);
      // Circulating glossy white reflection sweeping gracefully inside bell
      const diff = Math.abs(Math.atan2(sin(a - glintAng), cos(a - glintAng)));
      const diff2 = Math.abs(Math.atan2(sin(a - glintAng - PI), cos(a - glintAng - PI)));
      if (diff < 0.26 && d > 0.50 && d < 0.83) return 1;
      if (diff < 0.42 && d > 0.47 && d < 0.85) return D(1.8)(x, y);
      if (diff2 < 0.22 && d > 0.54 && d < 0.80) return D(2.2)(x, y);
      return (dx < 0 && dy < 4) ? D(3.5)(x, y) : ((dx > 10 || dy > 10) ? D(9.5)(x, y) : D(6)(x, y));
    }, 3);
    // Crisp inner rim ring accent
    for (let a = 0; a < 96; a++) {
      const ra = a * PI * 2 / 96;
      const rx0 = R(bellCx + cos(ra) * rx * 0.84), ry0 = R(bellCy + sin(ra) * ry * 0.84);
      if (sin(ra) > 0.2) px(rx0, ry0, 2);
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sousaphone_mono;
}
]);
