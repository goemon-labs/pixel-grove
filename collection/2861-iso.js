window.pixelBatch("2861-iso",[
function(){
const gamingchair_iso = (() => {
  // ゲーミングチェア　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#16121c", // 1: dark plum-charcoal outline
    "#222634", // 2: black leather deep shadow
    "#363c50", // 3: black leather mid
    "#545c76", // 4: black leather highlight
    "#76809c", // 5: leather rim shine
    "#7a1224", // 6: crimson deep shadow
    "#ce2434", // 7: crimson racing red
    "#fa5c60", // 8: crimson highlight
    "#444c62", // 9: metal cylinder / wheel hub
    "#92a0bc", // 10: metal highlight
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 40, oy = 61;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.86, oy + (u + v) * 0.43 - z, u + v + z * 0.1];
  }

  function boxR(u0, u1, v0, v1, z0, z1, ca, sa, fn) {
    const step = 0.72;
    const put = (u, v, z, f) => {
      const ru = u * ca - v * sa, rv = u * sa + v * ca;
      const [sx, sy, sz] = proj(ru, rv, z);
      dot(Math.round(sx), Math.round(sy), sz, fn(f, u, v, z));
    };
    for (let u = u0; u <= u1; u += step) for (let v = v0; v <= v1; v += step) put(u, v, z1, "top");
    for (let u = u0; u <= u1; u += step) for (let z = z0; z <= z1; z += step) {
      put(u, v1, z, "front");
      put(u, v0, z, "back");
    }
    for (let v = v0; v <= v1; v += step) for (let z = z0; z <= z1; z += step) {
      put(u1, v, z, "right");
      put(u0, v, z, "left");
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const recline = (0.5 - 0.5 * Math.cos(ph)) * 0.18; // gentle backward tilt
    const swivel = Math.sin(ph) * 0.16; // gentle seat swivel
    const ca = Math.cos(swivel), sa = Math.sin(swivel);

    // 1. Five-star caster wheel base (stationary)
    for (let k = 0; k < 5; k++) {
      const ang = (k / 5) * TAU + 0.3;
      const eu = Math.cos(ang) * 16.5;
      const ev = Math.sin(ang) * 16.5;
      for (let i = 0; i <= 20; i++) {
        const f = i / 20;
        const [sx, sy, sz] = proj(eu * f, ev * f, 4.5 - f * 2.5);
        dot(Math.round(sx), Math.round(sy) - 1, sz, 4);
        dot(Math.round(sx), Math.round(sy), sz, 3);
        dot(Math.round(sx), Math.round(sy) + 1, sz, 2);
      }
      // Little caster wheel sphere
      const [wx, wy, wz] = proj(eu, ev, 0.5);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.3) dot(Math.round(wx + dx), Math.round(wy + dy), wz + 1.0, d < 0.9 ? 10 : (dy > 0.4 ? 2 : 3));
        }
      }
    }
    // Central gas-lift cylinder
    for (let z = 3.0; z <= 16.5; z += 0.65) {
      for (let a = 0; a < 18; a++) {
        const ang = (a / 18) * TAU;
        const [sx, sy, sz] = proj(Math.cos(ang) * 2.8, Math.sin(ang) * 2.8, z);
        dot(Math.round(sx), Math.round(sy), sz, Math.cos(ang) < 0 ? 10 : 9);
      }
    }
    // Seat tilt mechanism box
    boxR(-6.5, 6.5, -5.5, 5.5, 14.5, 18.0, ca, sa, (f) => f === "top" ? 4 : 2);

    // 2. Bucket seat cushion with crimson side bolsters
    boxR(-12.5, 12.5, -11.5, 11.5, 17.5, 22.8, ca, sa, (f, u, v, z) => {
      const bolster = Math.abs(u) > 7.6;
      if (f === "top") {
        if (bolster) return u < 0 ? 8 : 7;
        return Math.abs(u) < 4.5 && v > -3 && v < 6 ? 2 : (u < 0 ? 4 : 3);
      }
      if (f === "front") return bolster ? (u < 0 ? 7 : 6) : (z > 21.0 ? 4 : 2);
      if (f === "right") return bolster ? 6 : 2;
      if (f === "left") return bolster ? 7 : 3;
      return 2;
    });
    // Slightly raised seat side bolster ridges
    for (const side of [-1, 1]) {
      boxR(side * 10.5 - 2.3, side * 10.5 + 2.3, -10.5, 10.5, 22.5, 24.4, ca, sa, (f) => {
        if (f === "top") return side < 0 ? 8 : 7;
        return side < 0 ? 7 : 6;
      });
    }

    // 3. T-shaped armrests (left & right)
    for (const side of [-1, 1]) {
      const au = side * 14.2;
      boxR(au - 1.4, au + 1.4, -1.5, 1.5, 19.0, 29.0, ca, sa, (f) => f === "left" ? 4 : (f === "right" ? 2 : 3));
      boxR(au - 2.6, au + 2.6, -5.8, 5.2, 28.8, 31.4, ca, sa, (f) => f === "top" ? 5 : (f === "front" ? 4 : 2));
    }

    // 4. Reclining high bucket backrest with red bolsters & harness cutouts
    const backV0 = -11.5;
    const hMax = 32.0;
    for (let h = 0; h <= hMax; h += 0.65) {
      const uNorm = h / hMax;
      const hw = uNorm < 0.25 ? 10.5 - uNorm * 3.0 :
                 uNorm < 0.65 ? 9.75 + (uNorm - 0.25) * 9.0 :
                 uNorm < 0.85 ? 13.35 - (uNorm - 0.65) * 20.0 :
                                9.35 - (uNorm - 0.85) * 14.0;
      const bv = backV0 - Math.sin(recline + 0.10) * h;
      const bz = 21.5 + Math.cos(recline + 0.10) * h;
      const thick = 3.2;
      for (let t0 = -thick * 0.5; t0 <= thick * 0.5; t0 += 0.75) {
        const isFront = t0 > thick * 0.2;
        const isBack = t0 < -thick * 0.2;
        for (let u = -hw; u <= hw; u += 0.65) {
          if (!isFront && !isBack && Math.abs(u) < hw - 0.8 && h < hMax - 0.9 && h > 0.9) continue;
          const nu = u / Math.max(1, hw);
          let c = 3;
          if (isBack) c = 2;
          else if (Math.abs(nu) > 0.64) c = nu < 0 ? (uNorm > 0.4 ? 8 : 7) : 6;
          else if (uNorm > 0.66 && uNorm < 0.78 && Math.abs(Math.abs(nu) - 0.34) < 0.14) c = 1;
          else if (Math.abs(Math.abs(nu) - 0.62) < 0.08) c = 1;
          else if (uNorm > 0.2 && uNorm < 0.6 && Math.abs((h % 5.0) - 2.5) < 0.45 && Math.abs(nu) < 0.58) c = 2;
          else c = nu < -0.25 ? 4 : (nu > 0.3 ? 2 : 3);
          if (h > hMax - 1.0) c = u < 0 ? 5 : 4;
          const ru = u * ca - (bv + t0) * sa;
          const rv = u * sa + (bv + t0) * ca;
          const [sx, sy, sz] = proj(ru, rv, bz);
          dot(Math.round(sx), Math.round(sy), sz, c);
        }
      }
    }

    // Headrest & lumbar red strapped cushions
    for (const [hC, hw, hh] of [[25.5, 6.4, 3.0], [6.8, 7.2, 2.8]]) {
      const bv = backV0 - Math.sin(recline + 0.10) * hC + 2.6;
      const bz = 21.5 + Math.cos(recline + 0.10) * hC;
      boxR(-hw, hw, bv - 1.4, bv + 1.4, bz - hh, bz + hh, ca, sa, (f, u, v, z) => {
        if (f === "top") return 8;
        if (f === "right" || z < bz - hh + 0.8) return 6;
        return 7;
      });
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gamingchair_iso;
},
function(){
const lowtable_iso = (() => {
  // ローテーブル　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#221612", // 1: dark warm espresso outline
    "#683a1a", // 2: wood deep shadow
    "#9e602c", // 3: wood mid shadow
    "#ce8a44", // 4: wood bright honey
    "#eeb86e", // 5: wood warm highlight
    "#fad698", // 6: wood grain gleam
    "#fffaee", // 7: soft pale white sheen
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 40, oy = 47;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.88, oy + (u + v) * 0.44 - z, u + v + z * 0.1];
  }

  function drawLeg(u0, v0, z0, u1, v1, z1, r0, r1) {
    for (let i = 0; i <= 26; i++) {
      const f = i / 26;
      const cu = u0 + (u1 - u0) * f;
      const cv = v0 + (v1 - v0) * f;
      const cz = z0 + (z1 - z0) * f;
      const r = r0 + (r1 - r0) * f;
      for (let a = 0; a < 14; a++) {
        const ang = (a / 14) * Math.PI * 2;
        const [sx, sy, sz] = proj(cu + Math.cos(ang) * r, cv + Math.sin(ang) * r, cz);
        const c = Math.cos(ang) - Math.sin(ang) < -0.25 ? 4 : (Math.cos(ang) + Math.sin(ang) > 0.35 ? 2 : 3);
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const sheenPos = -36 + ((t + 6) % N) / N * 74;

    // 1. Four slender splayed angled legs (Scandinavian style)
    drawLeg(-15.5, -9.0, 12.0, -19.5, -12.0, -4.5, 2.1, 1.3);
    drawLeg(15.5,  -9.0, 12.0, 19.5,  -12.0, -4.5, 2.1, 1.3);
    drawLeg(-15.5,  9.0, 12.0, -19.5,  12.0, -4.5, 2.2, 1.4);
    drawLeg(15.5,   9.0, 12.0, 19.5,   12.0, -4.5, 2.2, 1.4);

    // Subtle under-frame cross apron rails
    for (let u = -15.5; u <= 15.5; u += 0.8) {
      for (const v of [-8.8, 8.8]) {
        const [sx, sy, sz] = proj(u, v, 11.4);
        dot(Math.round(sx), Math.round(sy), sz, 2);
      }
    }

    // 2. Rounded rectangular honey-wood tabletop (u in [-22, 22], v in [-13.5, 13.5], z in [11.8, 16.0])
    const hu = 22.0, hv = 13.5, rad = 6.5;
    function sdf(u, v) {
      const qu = Math.max(-hu + rad, Math.min(hu - rad, u));
      const qv = Math.max(-hv + rad, Math.min(hv - rad, v));
      return Math.hypot(u - qu, v - qv) - rad;
    }

    for (let z = 11.8; z <= 16.0; z += 0.6) {
      const isTop = z > 15.4;
      for (let v = -hv; v <= hv; v += 0.55) {
        for (let u = -hu; u <= hu; u += 0.55) {
          const d = sdf(u, v);
          if (d > 0) continue;
          if (!isTop && d < -1.0) continue;
          const [sx, sy, sz] = proj(u, v, z);
          let c = 4;
          if (isTop) {
            const nu = (u + hu) / (2 * hu);
            const nv = (v + hv) / (2 * hv);
            const grain = Math.sin(nv * 18.0 + Math.sin(nu * 6.5) * 1.3);
            const knot = Math.hypot((u - 8) * 0.7, (v + 2) * 1.4);
            if (d > -1.05) c = (u + v < 0) ? 6 : 3;
            else if (nv < 0.30) c = grain > 0.25 ? 6 : 5;
            else if (nv < 0.72) c = grain > 0.45 ? 5 : (grain < -0.55 ? 3 : 4);
            else c = grain < -0.25 ? 3 : 4;
            if (knot < 3.4 && knot > 2.0) c = 3;
            if ((Math.abs(v + 3.2) < 0.42 || Math.abs(v - 3.6) < 0.42) && Math.abs(u) < hu - 1.5) c = 3;
            // Slow diagonal pale white sheen gliding across wood top
            const diag = u * 0.85 + v * 0.95 - sheenPos;
            if (Math.abs(diag) < 3.2) c = Math.abs(diag) < 1.5 ? 7 : 6;
            else if (Math.abs(diag - 5.2) < 1.0) c = 6;
          } else {
            // Beveled side apron edge
            c = u > 6 ? 2 : (z < 12.6 ? 2 : 3);
            if (v > hv - 1.2 && u < -6) c = 4;
          }
          dot(Math.round(sx), Math.round(sy), sz, c);
        }
      }
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lowtable_iso;
},
function(){
const cubestorage_iso = (() => {
  // カラーボックス　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#1c2034", // 1: dark slate-indigo outline
    "#7a8ca8", // 2: white shelf deep side shadow
    "#acbcd4", // 3: white shelf mid cool shadow
    "#d8e4f2", // 4: white shelf soft light
    "#f8fbff", // 5: white shelf crisp top highlight
    "#424e66", // 6: inner cabinet deep recess
    "#165c98", // 7: blue bin shadow
    "#34a2e4", // 8: blue bin mid
    "#78d4fc", // 9: blue bin highlight
    "#a46810", // 10: yellow bin shadow
    "#eeb826", // 11: yellow bin mid
    "#ffe46a", // 12: yellow bin highlight
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 41, oy = 57;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.86, oy + (u + v) * 0.43 - z, u + v + z * 0.06];
  }

  function box(u0, u1, v0, v1, z0, z1, fn) {
    const step = 0.65;
    for (let u = u0; u <= u1; u += step) for (let v = v0; v <= v1; v += step) {
      const [sx, sy, sz] = proj(u, v, z1);
      dot(Math.round(sx), Math.round(sy), sz + 0.04, fn("top", u, v, z1));
    }
    for (let u = u0; u <= u1; u += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u, v1, z);
      dot(Math.round(sx), Math.round(sy), sz, fn("front", u, v1, z));
    }
    for (let v = v0; v <= v1; v += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u1, v, z);
      dot(Math.round(sx), Math.round(sy), sz, fn("right", u1, v, z));
    }
  }

  function drawBin(vPull, z0, z1, dk, md, lt) {
    const u0 = -9.6, u1 = 9.6, v0 = -6.0 + vPull, v1 = 10.6 + vPull;
    box(u0, u1, v0, v1, z0, z1, (f, u, v, z) => {
      if (f === "top") {
        if (Math.abs(u) < 8.2 && v > v0 + 1.4 && v < v1 - 1.4) return dk;
        return lt;
      }
      if (f === "front") {
        const weave = (Math.floor(u + z) % 3 === 0) && z > z0 + 1.3 && z < z1 - 1.3;
        if (z > z1 - 1.2 || u < u0 + 1.1) return lt;
        if (z < z0 + 1.2 || u > u1 - 1.1) return dk;
        if (((u * u) / 13.0 + ((z - (z1 - 3.4)) ** 2) / 2.8) <= 1.0) {
          return z > z1 - 3.0 ? 1 : 6;
        }
        return weave && u < 0 ? lt : md;
      }
      return z > z1 - 1.4 ? md : dk;
    });
    if (vPull > 0.6) {
      for (let z = z0; z <= z1; z += 0.7) {
        const [sx, sy, sz] = proj(u1, v1, z);
        dot(Math.round(sx), Math.round(sy), sz + 0.12, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const pull = (0.5 - 0.5 * Math.cos(ph - 0.9)) * 8.5;

    // 1. White 3-tier vertical cabinet shell (height 44 -> crisp 83% occ)
    box(-12.2, 12.2, -9.8, 9.8, 0, 44.0, (f, u, v, z) => {
      if (f === "top") return (u < -10 || v < -8) ? 4 : 5;
      if (f === "right") return (v < -8.0 || z < 2.2) ? 2 : (v > 8.4 ? 4 : 3);
      if (z < 2.2) return 2;
      if (z > 41.8) return 5;
      if (Math.abs(u) > 10.2) return u < 0 ? 5 : 3;
      if ((z > 14.5 && z < 16.8) || (z > 28.0 && z < 30.3)) return 5;
      return 6;
    });
    for (let z = 0; z <= 44; z += 0.7) {
      const [sx, sy, sz] = proj(12.2, 9.8, z);
      dot(Math.round(sx), Math.round(sy), sz + 0.1, 1);
    }

    // 2. Three visible woven fabric storage bins (top blue, middle yellow pulls out!, bottom blue)
    drawBin(0, 30.8, 41.2, 7, 8, 9);
    drawBin(pull, 17.2, 27.6, 10, 11, 12);
    drawBin(0, 2.8, 13.8, 7, 8, 9);

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cubestorage_iso;
},
function(){
const recordshelf_iso = (() => {
  // レコード棚　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#1a1216", // 1: dark espresso-plum outline
    "#3a1e14", // 2: dark walnut shadow
    "#623622", // 3: walnut wood mid
    "#905434", // 4: walnut highlight
    "#ba7a4c", // 5: walnut rim bevel
    "#22181c", // 6: deep cubby interior
    "#941626", // 7: red dark
    "#e2303a", // 8: red bright
    "#ff7670", // 9: red glint
    "#123a8a", // 10: blue dark
    "#2a7ae0", // 11: blue bright
    "#74bcff", // 12: blue glint
    "#a4660e", // 13: yellow dark
    "#f4c22a", // 14: yellow bright
    "#ffee84", // 15: yellow glint
    "#e8e2d4", // 16: vinyl white inner edge / label
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 41, oy = 56;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.86, oy + (u + v) * 0.43 - z, u + v + z * 0.06];
  }

  function box(u0, u1, v0, v1, z0, z1, fn) {
    const step = 0.65;
    for (let u = u0; u <= u1; u += step) for (let v = v0; v <= v1; v += step) {
      const [sx, sy, sz] = proj(u, v, z1);
      dot(Math.round(sx), Math.round(sy), sz + 0.04, fn("top", u, v, z1));
    }
    for (let u = u0; u <= u1; u += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u, v1, z);
      dot(Math.round(sx), Math.round(sy), sz, fn("front", u, v1, z));
    }
    for (let v = v0; v <= v1; v += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u1, v, z);
      dot(Math.round(sx), Math.round(sy), sz, fn("right", u1, v, z));
    }
  }

  function drawSleeve(u, z0, z1, dk, md, lt, pull) {
    const v0 = -4.0 + pull, v1 = 10.6 + pull;
    box(u - 1.6, u + 1.6, v0, v1, z0, z1, (f, pu, pv, pz) => {
      if (f === "front") {
        if (pz > z1 - 1.0 || pu < u - 0.9) return lt;
        if (pz < z0 + 1.0 || pu > u + 0.9) return dk;
        if (Math.abs(pz - (z1 - 3.0)) < 0.9) return 16;
        return md;
      }
      if (f === "right") {
        if (pull > 0.5 && pv > 6.0) {
          if (Math.hypot(pv - 11.2, pz - (z0 + z1) * 0.5) < 2.2) return 16;
        }
        return pz > z1 - 1.0 ? lt : (pv > v1 - 1.0 ? dk : md);
      }
      return lt;
    });
    if (pull > 0.8) {
      for (let z = z0 + 2.0; z <= z1 - 2.0; z += 0.8) {
        const [sx, sy, sz] = proj(u + 1.7, v1 - 4.0, z);
        dot(Math.round(sx), Math.round(sy), sz + 0.2, Math.floor(z) % 3 === 0 ? 4 : 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const pull = (0.5 - 0.5 * Math.cos(ph - 0.9)) * 7.2;

    // 1. Four angled dark walnut mid-century legs
    for (const [lu, lv] of [[-17, -7.5], [17, -7.5], [-17, 7.5], [17, 7.5]]) {
      for (let i = 0; i <= 14; i++) {
        const f = i / 14;
        const [sx, sy, sz] = proj(lu + (lu < 0 ? -1.8 : 1.8) * f, lv, 6.0 - f * 9.0);
        dot(Math.round(sx) - 1, Math.round(sy), sz, 4);
        dot(Math.round(sx), Math.round(sy), sz, 3);
        dot(Math.round(sx) + 1, Math.round(sy), sz, 2);
      }
    }

    // 2. Main dark walnut vinyl shelf carcass
    box(-21, 21, -10, 10, 6.0, 42.0, (f, u, v, z) => {
      if (f === "top") return u < -5 ? 5 : 4;
      if (f === "right") return v < -8 ? 2 : (z > 40 ? 4 : 3);
      // Front (+v) recessed bays
      if (z < 8.6) return 2;
      if (z > 39.4) return 5;
      if (Math.abs(u) > 18.6) return u < 0 ? 4 : 2;
      if (z > 22.8 && z < 25.5) return z > 24.4 ? 5 : 4;
      if (z < 23.0 && Math.abs(u) < 1.3) return u < 0 ? 4 : 3;
      return 6;
    });

    // 3. Lower tier vertical vinyl records
    const lower = [
      [-15.5, 7, 8, 9], [-11.5, 10, 11, 12], [-7.5, 13, 14, 15], [-3.8, 7, 8, 9],
      [4.2, 10, 11, 12], [8.2, 13, 14, 15], [12.2, 7, 8, 9], [16.0, 10, 11, 12],
    ];
    for (const [u, dk, md, lt] of lower) drawSleeve(u, 9.2, 22.2, dk, md, lt, 0);

    // 4. Upper tier vertical vinyl records (featured center red jacket pulls out!)
    const upper = [
      [-15.5, 10, 11, 12], [-11.5, 7, 8, 9], [-7.5, 13, 14, 15], [-3.8, 10, 11, 12],
      [4.2, 13, 14, 15], [8.2, 10, 11, 12], [12.2, 7, 8, 9], [16.0, 13, 14, 15],
    ];
    for (const [u, dk, md, lt] of upper) drawSleeve(u, 26.0, 38.8, dk, md, lt, 0);
    drawSleeve(0.2, 26.0, 38.8, 7, 8, 9, pull);

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return recordshelf_iso;
},
function(){
const neonsign_iso = (() => {
  // ネオンサイン　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#100e1a", // 1: deep night outline
    "#1c1c2c", // 2: black backing board / frame dark
    "#2e3046", // 3: frame mid steel bevel
    "#4c506c", // 4: frame light rim
    "#661a44", // 5: pink dim halo
    "#c02e80", // 6: pink glow ring
    "#ff62b8", // 7: pink bright tube
    "#ffc6e8", // 8: pink hot tube core
    "#124872", // 9: cyan dim halo
    "#2298e0", // 10: cyan glow ring
    "#52daff", // 11: cyan bright tube
    "#d4faff", // 12: cyan hot tube core
    "#ffffff", // 13: pure white peak neon flash
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  // Slight iso tilt angled nicely so both heart & star tubes shine cleanly
  const ox = 40, oy = 42;
  function proj(u, v, z) {
    return [ox + u * 0.90 - v * 0.56, oy + u * 0.28 + v * 0.40 - z, u + v * 1.4 + z * 0.05];
  }

  function heartSDF(px, py) {
    const x = Math.abs(px) / 8.8;
    const y = (py + 2.0) / 8.8;
    const a = x * x + Math.pow(y - Math.sqrt(Math.max(0.001, x)), 2);
    return Math.abs(Math.sqrt(a) - 0.88);
  }

  function starSDF(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI / 2;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg / 2) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
    const d = Math.hypot(px, py);
    const vx = Math.cos(t) * d, vy = Math.sin(t) * d;
    const ex = p2x - p1x, ey = p2y - p1y;
    const len = Math.hypot(ex, ey);
    const f = Math.max(0, Math.min(1, ((vx - p1x) * ex + (vy - p1y) * ey) / (len * len)));
    return Math.hypot(vx - (p1x + ex * f), vy - (p1y + ey * f));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const hGlow = 0.5 + 0.5 * Math.sin(ph);
    const sGlow = 0.5 + 0.5 * Math.sin(ph + Math.PI);

    // 1. Two small top mounting brackets
    for (const bu of [-16, 16]) {
      for (let z = 19.5; z <= 23.0; z += 0.7) {
        for (let du = -1.5; du <= 1.5; du += 0.75) {
          const [sx, sy, sz] = proj(bu + du, 0, z);
          dot(Math.round(sx), Math.round(sy), sz, z > 21.5 ? 4 : 3);
        }
      }
    }

    // 2. Extruded black matte neon signboard box (u in [-30, 30], z in [-19, 19], v in [-3.5, 2.5])
    const U = 30.0, Z = 19.0;
    for (let u = -U; u <= U; u += 0.65) {
      for (let v = -3.8; v <= 2.2; v += 0.65) {
        const [sx, sy, sz] = proj(u, v, Z);
        dot(Math.round(sx), Math.round(sy), sz, u < 0 ? (hGlow > 0.6 ? 7 : 4) : (sGlow > 0.6 ? 11 : 4));
      }
    }
    for (let z = -Z; z <= Z; z += 0.65) {
      for (let v = -3.8; v <= 2.2; v += 0.65) {
        const [sx, sy, sz] = proj(U, v, z);
        dot(Math.round(sx), Math.round(sy), sz, sGlow > 0.6 ? 10 : 3);
      }
    }
    // Front display face
    for (let z = -Z; z <= Z; z += 0.62) {
      for (let u = -U; u <= U; u += 0.62) {
        if (Math.abs(u) > U - 1.2 && Math.abs(z) > Z - 1.2) continue;
        let c = 2;
        const onRim = Math.abs(u) > U - 1.4 || Math.abs(z) > Z - 1.4;
        const onInner = !onRim && (Math.abs(u) > U - 2.6 || Math.abs(z) > Z - 2.6);
        if (onRim) {
          c = (z > 0 || u < 0) ? 4 : 3;
          if (u < 0 && hGlow > 0.55) c = (z > 0 || u < -U + 1.4) ? 7 : 6;
          else if (u >= 0 && sGlow > 0.55) c = (z > 0 || u > U - 1.4) ? 11 : 10;
        } else if (onInner) {
          c = 1;
        } else {
          // Glow pools behind raised glass neon tubes
          const dh = heartSDF(u + 13.5, z + 0.5);
          const ds = starSDF(u - 13.5, -z, 11.4, 5.2);
          if (dh < 0.44 && hGlow > 0.35) c = 5;
          if (dh < 0.25 && hGlow > 0.55) c = 6;
          if (ds < 4.5 && sGlow > 0.35) c = 9;
          if (ds < 2.8 && sGlow > 0.55) c = 10;
        }
        const [sx, sy, sz] = proj(u, 2.2, z);
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }

    // 3. Raised 3D glass neon tubes protruding forward (v = 4.2) for true depth!
    for (let z = -15.5; z <= 15.5; z += 0.58) {
      for (let u = -26.5; u <= 26.5; u += 0.58) {
        const dh = heartSDF(u + 13.5, z + 0.5);
        if (dh < 0.19) {
          const c = hGlow > 0.72 ? (dh < 0.09 ? 13 : 8) : (hGlow > 0.38 ? (dh < 0.09 ? 8 : 7) : (dh < 0.09 ? 7 : 6));
          const [sx, sy, sz] = proj(u, 3.8, z);
          dot(Math.round(sx), Math.round(sy), sz + 0.6, c);
        }
        const ds = starSDF(u - 13.5, -z, 11.4, 5.2);
        if (ds < 1.95) {
          const c = sGlow > 0.72 ? (ds < 0.9 ? 13 : 12) : (sGlow > 0.38 ? (ds < 0.9 ? 12 : 11) : (ds < 0.9 ? 11 : 10));
          const [sx, sy, sz] = proj(u, 3.8, z);
          dot(Math.round(sx), Math.round(sy), sz + 0.6, c);
        }
      }
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return neonsign_iso;
},
function(){
const ambientlamp_iso = (() => {
  // 間接照明　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#22181a", // 1: dark warm espresso outline
    "#68361a", // 2: wood base deep shadow
    "#a45e2a", // 3: wood base mid
    "#e0984e", // 4: wood base warm lit rim
    "#ffce80", // 5: wood rim warm glow bounce
    "#a2a6ba", // 6: frosted cool shadow rim
    "#d4a27e", // 7: warm amber outer rim
    "#f49248", // 8: glowing orange mid
    "#ffc260", // 9: warm golden glow
    "#ffe89c", // 10: bright cream-gold core
    "#fff2df", // 11: luminous soft cream center (readable vs white bg!)
    "#ffffff", // 12: crisp frosted specular glint
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 40, oy = 59;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.86, oy + (u + v) * 0.43 - z, u + v + z * 0.08];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const glow = 0.625 + 0.375 * Math.sin(ph);

    // 1. Low turned wooden cylindrical pedestal base (isometric circle!)
    for (let z = 0; z <= 14.0; z += 0.6) {
      const f = z / 14.0;
      const r = 19.5 - f * 2.2;
      if (z > 13.3) {
        for (let v = -r; v <= r; v += 0.7) {
          for (let u = -r; u <= r; u += 0.7) {
            if (u * u + v * v > r * r) continue;
            const [sx, sy, sz] = proj(u, v, z);
            dot(Math.round(sx), Math.round(sy), sz, glow > 0.5 && Math.hypot(u, v) < r * 0.85 ? 5 : 4);
          }
        }
      } else {
        for (let i = 0; i < 140; i++) {
          const a = (i / 140) * TAU;
          const u = Math.cos(a) * r, v = Math.sin(a) * r;
          const [sx, sy, sz] = proj(u, v, z);
          let c = 3;
          if (Math.abs(z - 7.0) < 0.7 || z < 1.2) c = 2;
          else if (u < -5 && v > 0) c = 4;
          else if (u > 7 || v < -7) c = 2;
          dot(Math.round(sx), Math.round(sy), sz, c);
        }
      }
    }

    // 2. Plump glowing frosted glass orb resting smoothly inside the wooden collar
    const ocx = 40, ocy = 32.5, R = 23.0;
    for (let dy = -Math.ceil(R); dy <= Math.ceil(R); dy++) {
      for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        // Cut bottom cleanly along curved wood collar ellipse
        const collarY = 47.0 - 1.5 + Math.sqrt(Math.max(0, 1 - (dx / 17.5) ** 2)) * 5.2;
        if (ocy + dy > collarY) continue;

        const r = d / R;
        const coreR = Math.hypot(dx, dy + 2.0) / R;
        const power = coreR - glow * 0.28;
        let c = 8;
        if (r > 0.90 && glow < 0.65) c = 6;
        else if (r > 0.88) c = 7;
        else if (power < 0.16) c = glow > 0.72 ? 12 : 11;
        else if (power < 0.34) c = 11;
        else if (power < 0.54) c = 10;
        else if (power < 0.72) c = 9;
        else if (power < 0.86) c = 8;
        else c = glow > 0.45 ? 7 : 6;

        if (power >= 0.52 && power < 0.58 && ((dx + dy) & 1)) c = 9;
        if (power >= 0.70 && power < 0.76 && ((dx + dy) & 1)) c = 8;

        const nx = dx / R, ny = dy / R;
        if (Math.hypot((nx + 0.42) * 1.15, (ny + 0.45) * 1.6) < 0.16) c = 12;
        if (ocy + dy > collarY - 1.6) c = 2;

        const depth = 30.0 + Math.sqrt(Math.max(0, R * R - d * d));
        dot(Math.round(ocx + dx), Math.round(ocy + dy), depth, c);
      }
    }

    if (glow > 0.78) {
      dot(ocx + 9, ocy - 8, 90, 12);
      dot(ocx + 8, ocy - 8, 90, 10); dot(ocx + 10, ocy - 8, 90, 10);
      dot(ocx + 9, ocy - 9, 90, 10); dot(ocx + 9, ocy - 7, 90, 10);
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ambientlamp_iso;
},
function(){
const roundrug_iso = (() => {
  // 丸ラグマット　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#2a1e18", // 1: dark warm brown outline
    "#765236", // 2: concentric brown stripe dark
    "#9c724e", // 3: concentric brown stripe mid
    "#baa890", // 4: cream shadow / woven edge
    "#e0d0b8", // 5: cream mid woven
    "#f4ead6", // 6: cream bright
    "#fffaee", // 7: cream highlight
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 40, oy = 41;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.90, oy + (u + v) * 0.45 - z, u + v + z * 0.08];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const R = 22.8;

    // 1. Cream knotted fringe tassels waving left -> right around the 2:1 iso rug edge!
    const count = 36;
    for (let k = 0; k < count; k++) {
      const ang = (k / count) * TAU;
      const eu = Math.cos(ang) * R;
      const ev = Math.sin(ang) * R;
      const [sx0] = proj(eu, ev, 0);
      const uLR = (sx0 - (ox - 29)) / 58;
      const wave = Math.sin(ph - uLR * 4.5);
      const tu = eu + Math.cos(ang) * 4.1 + wave * 1.2;
      const tv = ev + Math.sin(ang) * 4.1 + wave * 0.8;
      for (let i = 0; i <= 9; i++) {
        const f = i / 9;
        const [sx, sy, sz] = proj(eu + (tu - eu) * f, ev + (tv - ev) * f, Math.sin(f * Math.PI) * 0.8);
        dot(Math.round(sx), Math.round(sy), sz, f > 0.72 ? 4 : (ev < 0 ? 7 : 6));
      }
      const [tx, ty, tz] = proj(tu, tv, 0);
      dot(Math.round(tx), Math.round(ty) + 1, tz, 4);
    }

    // 2. Rug thickness rim (2px height)
    for (let z = -1.6; z <= 0.0; z += 0.8) {
      for (let i = 0; i < 120; i++) {
        const a = (i / 120) * TAU;
        const [sx, sy, sz] = proj(Math.cos(a) * R, Math.sin(a) * R, z);
        dot(Math.round(sx), Math.round(sy), sz - 0.1, 4);
      }
    }

    // 3. Round cream woven rug surface with thin brown concentric rings
    for (let v = -R; v <= R; v += 0.52) {
      for (let u = -R; u <= R; u += 0.52) {
        const d = Math.hypot(u, v);
        if (d > R) continue;
        const r = d / R;
        const [sx, sy, sz] = proj(u, v, 0.4);
        const xi = Math.round(sx), yi = Math.round(sy);
        const weave = ((xi + yi) % 2 === 0 && (xi % 4 < 2));
        let c = 6;
        if (u + v < -10) c = weave ? 7 : 6;
        else if (u + v > 15) c = weave ? 4 : 5;
        else c = weave ? 5 : 6;

        if (Math.abs(r - 0.26) < 0.048 || Math.abs(r - 0.54) < 0.052 || Math.abs(r - 0.82) < 0.055) {
          c = u + v > 6 ? 2 : 3;
        }
        if (Math.abs(r - 0.68) < 0.028 && Math.sin(Math.atan2(v, u) * 16) > 0.35) c = 3;
        if (r < 0.09) c = 3;
        if (r > 0.94) c = 4;
        dot(xi, yi, sz, c);
      }
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return roundrug_iso;
},
function(){
const plantstand_iso = (() => {
  // フラワースタンド　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#141620", // 1: dark outline
    "#282c3a", // 2: black iron frame shadow
    "#484e62", // 3: iron frame mid highlight
    "#768098", // 4: iron gleam
    "#7a321c", // 5: terracotta pot shadow
    "#ba5630", // 6: terracotta pot mid
    "#e88652", // 7: terracotta pot highlight
    "#a4aebe", // 8: cream pot cool shadow
    "#e0e4e8", // 9: cream pot mid
    "#fcfaf4", // 10: cream pot bright
    "#124824", // 11: leaf deep shadow
    "#268638", // 12: leaf emerald mid
    "#52ba4c", // 13: leaf bright green
    "#94e472", // 14: leaf sunlit tip
    "#4a3020", // 15: soil dark brown
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 40, oy = 60;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.86, oy + (u + v) * 0.43 - z, u + v + z * 0.08];
  }

  function rod3D(u0, v0, z0, u1, v1, z1, cLt, cDk) {
    const steps = Math.max(4, Math.ceil(Math.hypot(u1 - u0, v1 - v0, z1 - z0) * 1.3));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const [sx, sy, sz] = proj(u0 + (u1 - u0) * f, v0 + (v1 - v0) * f, z0 + (z1 - z0) * f);
      dot(Math.round(sx), Math.round(sy), sz, cLt);
      dot(Math.round(sx) + 1, Math.round(sy), sz - 0.1, cDk);
    }
  }

  function drawRing(r, z, cLt, cDk) {
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * TAU;
      const u = Math.cos(a) * r, v = Math.sin(a) * r;
      const [sx, sy, sz] = proj(u, v, z);
      dot(Math.round(sx), Math.round(sy), sz, u + v < 0 ? cDk : cLt);
      dot(Math.round(sx), Math.round(sy) + 1, sz, cDk);
    }
  }

  function drawPot3D(zBase, rBot, rTop, h, dk, md, lt) {
    for (let z = 0; z <= h; z += 0.65) {
      const f = z / h;
      const flare = z > h - 2.6 ? 1.4 : 0;
      const r = rBot + (rTop - rBot) * f + flare;
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * TAU;
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        const [sx, sy, sz] = proj(u, v, zBase + z);
        const lit = -Math.cos(a) * 0.6 + Math.sin(a) * 0.6;
        let c = md;
        if (Math.abs(z - (h - 2.8)) < 0.7 || z < 0.9) c = dk;
        else if (lit > 0.35) c = lt;
        else if (lit < -0.25) c = dk;
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }
    // Soil disc on top
    for (let v = -rTop; v <= rTop; v += 0.75) {
      for (let u = -rTop; u <= rTop; u += 0.75) {
        if (u * u + v * v > (rTop - 0.5) ** 2) continue;
        const [sx, sy, sz] = proj(u, v, zBase + h - 0.3);
        dot(Math.round(sx), Math.round(sy), sz + 0.1, 15);
      }
    }
  }

  function drawLeaf3D(zBase, ang, elev, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = 0; i <= len; i += 0.65) {
      const f = i / len;
      const hw = wid * Math.sin(Math.pow(f, 0.72) * Math.PI);
      const r = i * Math.cos(elev);
      const z = zBase + Math.sin(elev) * i - f * f * 3.8;
      const cu = ca * r, cv = sa * r;
      for (let s = -hw; s <= hw; s += 0.65) {
        const [sx, sy, sz] = proj(cu - sa * s, cv + ca * s, z + (1 - Math.abs(s) / Math.max(0.5, hw)) * 0.8);
        let c = 12;
        if (s < -hw * 0.25 && f > 0.22) c = f > 0.58 ? 14 : 13;
        else if (s > hw * 0.35 || f < 0.16) c = 11;
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
      const [vx, vy, vz] = proj(cu, cv, z + 0.9);
      dot(Math.round(vx), Math.round(vy), vz, 11);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const swayTop = Math.sin(ph) * 0.14;
    const swayBot = Math.sin(ph - 0.85) * 0.12;

    // 1. Four slender wrought-iron legs splayed slightly outward
    const legAngles = [0.6, 2.2, 3.7, 5.4];
    for (const a of legAngles) {
      const ca = Math.cos(a), sa = Math.sin(a);
      rod3D(ca * 10.5, sa * 10.5, 34.0, ca * 14.5, sa * 14.5, -2.0, 3, 2);
      const [fx, fy, fz] = proj(ca * 14.5, sa * 14.5, -2.0);
      dot(Math.round(fx), Math.round(fy), fz + 0.2, 4);
      dot(Math.round(fx) + 1, Math.round(fy), fz + 0.2, 2);
    }

    // 2. Lower iron shelf ring + cream pot + swaying leaves
    drawRing(12.2, 13.5, 3, 2);
    drawPot3D(13.8, 5.8, 8.2, 10.0, 8, 9, 10);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + 0.3 + swayBot;
      drawLeaf3D(23.5, a, 0.55, 11.5, 3.4);
    }

    // 3. Upper iron shelf ring + terracotta pot + arching & trailing foliage
    drawRing(11.0, 34.0, 4, 2);
    drawPot3D(34.3, 5.8, 8.5, 10.0, 5, 6, 7);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + swayTop;
      drawLeaf3D(44.0, a, 0.68, 12.8, 3.7);
    }
    // Cute trailing leaf draping over front-right rim
    drawLeaf3D(43.5, 0.6 + swayTop * 1.4, -0.35, 9.8, 2.8);

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return plantstand_iso;
},
function(){
const beanbag_iso = (() => {
  // ビーズクッション　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#1c1e2c", // 1: dark cool charcoal outline
    "#4c546a", // 2: heather gray deep shadow
    "#747e96", // 3: gray mid shadow
    "#9ea8be", // 4: gray soft mid
    "#c6cee0", // 5: gray lit fabric
    "#e8eef8", // 6: gray highlight ridge
    "#626a80", // 7: stitched fabric seam crease
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 40, oy = 52;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.88, oy + (u + v) * 0.44 - z, u + v + z * 0.1];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Soft breathing sink in center hollow while sides puff gently outward!
    const sink = 0.25 + (0.5 - 0.5 * Math.cos(ph)) * 0.75;
    const R = 24.5 + sink * 2.4;

    // 1. Plump 3D rounded fabric beanbag body volume (heightfield cushion in iso)
    for (let v = -R; v <= R; v += 0.55) {
      for (let u = -R; u <= R; u += 0.55) {
        const d2 = (u * u + v * v) / (R * R);
        if (d2 > 1.0) continue;
        const r = Math.sqrt(d2);
        const nu = u / R, nv = v / R;
        // High backrest lobe toward back-right (-u, -v), puffy armrest hips on sides, deep cozy seat dip!
        const baseDome = Math.pow(Math.max(0, 1 - d2 * 0.96), 0.45) * (20.5 - sink * 2.2);
        const backBoost = Math.max(0, -(nu + nv) * 0.55) * 14.5 * (1 - d2 * 0.55);
        const seatDip = Math.exp(-((nu - 0.18) ** 2 + (nv - 0.18) ** 2) * 5.0) * (sink * 7.5 + 3.2);
        const topZ = Math.max(1.5, baseDome + backBoost - seatDip);

        // Draw outer curved flank down to floor near silhouette rim
        const startZ = r > 0.72 ? 0 : topZ;
        for (let z = startZ; z <= topZ; z += 0.85) {
          const [sx, sy, sz] = proj(u, v, z);
          const xi = Math.round(sx), yi = Math.round(sy);
          let c = 4;
          const inPocket = Math.exp(-((nu - 0.15) ** 2 + (nv - 0.15) ** 2) * 4.8);
          if (z < 2.2 || (u + v > 12 && z < 8.5)) c = 2;
          else if (inPocket > 0.34 && z >= topZ - 0.9) c = 2;
          else if (inPocket > 0.18 && z >= topZ - 0.9) c = 3;
          else if (nu > 0.25 || nv < -0.55 && z < 10) c = 3;
          else if (z > 16.5 && nu < 0.15 && nv < 0.25) c = nu < -0.25 ? 6 : 5;
          else if (nu < -0.2 && z > 10.0) c = 5;

          // Subtle knit cloth dither
          if (((xi + yi) % 4 === 0) && c === 4 && (xi % 3 !== 0)) c = 5;
          if (((xi + yi) % 4 === 2) && c === 3 && (yi % 3 !== 0)) c = 2;

          // Stitched panel seams curving radially from center depression
          const ang = Math.atan2(nv - 0.1, nu - 0.1);
          if (r > 0.22 && (Math.abs(Math.sin(ang * 2.0)) < 0.045)) c = 7;

          dot(xi, yi, sz, c);
        }
      }
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return beanbag_iso;
},
function(){
const bunkbed_iso = (() => {
  // 二段ベッド　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#221816", // 1: dark warm wood outline
    "#683e1c", // 2: light pine deep shadow
    "#a46c34", // 3: pine mid
    "#d89e56", // 4: pine bright warm wood
    "#f4ce86", // 5: pine highlight rim
    "#14428a", // 6: blue blanket shadow
    "#2a7eda", // 7: blue blanket mid
    "#62b8fa", // 8: blue blanket highlight
    "#a6bad6", // 9: white sheet cool shadow
    "#e0eaf8", // 10: white mid
    "#ffffff", // 11: crisp white highlight
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  function dot(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (z >= zbuf[idx]) { zbuf[idx] = z; ink[idx] = c; }
  }

  const ox = 40, oy = 54;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.76, oy + (u + v) * 0.38 - z * 0.90, u + v + z * 0.06];
  }

  function box(u0, u1, v0, v1, z0, z1, fn) {
    const step = 0.65;
    for (let u = u0; u <= u1; u += step) for (let v = v0; v <= v1; v += step) {
      const [sx, sy, sz] = proj(u, v, z1);
      dot(Math.round(sx), Math.round(sy), sz + 0.04, fn("top", u, v, z1));
    }
    for (let u = u0; u <= u1; u += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u, v1, z);
      dot(Math.round(sx), Math.round(sy), sz, fn("front", u, v1, z));
    }
    for (let v = v0; v <= v1; v += step) for (let z = z0; z <= z1; z += step) {
      const [sx, sy, sz] = proj(u1, v, z);
      dot(Math.round(sx), Math.round(sy), sz, fn("right", u1, v, z));
    }
  }

  function drawPost(u, v, z0, z1) {
    box(u - 1.5, u + 1.5, v - 1.5, v + 1.5, z0, z1, (f) => f === "top" ? 5 : (f === "front" ? 4 : 2));
    box(u - 1.2, u + 1.2, v - 1.2, v + 1.2, z1, z1 + 1.4, () => 5);
  }

  function drawBedding(zTop, puff) {
    // Crisp white mattress slab
    box(-19.5, 19.5, -10.5, 10.5, zTop - 3.6, zTop, (f) => f === "top" ? 11 : (f === "front" ? 10 : 9));

    // Fluffy white pillow on left (-u)
    for (let v = -8.0; v <= 8.0; v += 0.65) {
      for (let u = -17.5; u <= -8.5; u += 0.65) {
        const nu = (u + 13.0) / 4.5, nv = v / 8.0;
        const d2 = nu * nu + nv * nv;
        if (d2 > 1.0) continue;
        const hz = zTop + Math.sqrt(Math.max(0, 1 - d2)) * (3.2 + puff * 1.1);
        const [sx, sy, sz] = proj(u, v, hz);
        dot(Math.round(sx), Math.round(sy), sz + 0.1, nv > 0.35 || nu > 0.45 ? 9 : (nu < -0.1 ? 11 : 10));
      }
    }
    // Folded white sheet cuff
    box(-9.0, -5.8, -10.2, 10.2, zTop, zTop + 2.4 + puff * 0.7, (f, u) => f === "top" ? 11 : (u < -8 ? 9 : 10));

    // Plump breathing blue quilted duvet covering right 2/3 of bed
    for (let v = -10.4; v <= 10.4; v += 0.65) {
      for (let u = -6.2; u <= 19.2; u += 0.65) {
        const fu = (u + 6.2) / 25.4;
        const fv = Math.abs(v) / 10.4;
        const arch = Math.sin(fu * Math.PI) * (1 - fv * fv * 0.35) * (2.6 + puff * 1.6);
        const hz = zTop + 1.2 + arch;
        const c = fv > 0.85 ? 6 : (Math.sin(fu * 12.0) > 0.65 || arch > 2.2 ? 8 : (fu > 0.85 ? 6 : 7));
        const [sx, sy, sz] = proj(u, v, hz);
        dot(Math.round(sx), Math.round(sy), sz + 0.1, c);
        if (v > 9.6) {
          for (let z = zTop - 0.5; z <= hz; z += 0.8) {
            const [fx, fy, fz] = proj(u, 10.4, z);
            dot(Math.round(fx), Math.round(fy), fz, z < zTop + 0.8 ? 6 : 7);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const puffTop = 0.5 + 0.5 * Math.sin(ph);
    const puffBot = 0.5 + 0.5 * Math.sin(ph - 0.9);

    // 1. Back corner posts & headboard slats
    drawPost(-20.5, -11.5, -3.0, 44.0);
    drawPost(20.5, -11.5, -3.0, 44.0);
    for (const vSide of [-11.5]) {
      for (const zBar of [14, 34]) {
        box(-20.5, 20.5, vSide - 0.8, vSide + 0.8, zBar, zBar + 2.2, () => 2);
      }
    }
    // Lower headboard vertical slats (-u end)
    for (const sv of [-6, 0, 6]) {
      box(-21.0, -19.8, sv - 0.7, sv + 0.7, 7, 17, () => 2);
      box(-21.0, -19.8, sv - 0.7, sv + 0.7, 29, 39, () => 2);
    }

    // 2. Lower bunk wooden rails + mattress + breathing blue duvet
    box(-20.5, 20.5, -11.5, 11.5, 4.0, 7.2, (f) => f === "top" ? 5 : (f === "front" ? 3 : 2));
    drawBedding(10.8, puffBot);

    // 3. Upper bunk wooden rails + mattress + breathing blue duvet
    box(-20.5, 20.5, -11.5, 11.5, 25.5, 28.8, (f) => f === "top" ? 5 : (f === "front" ? 3 : 2));
    drawBedding(32.4, puffTop);

    // 4. Front upper wooden guardrail (leaves gap on right for ladder!)
    box(-19.5, 8.5, 10.6, 12.2, 36.5, 38.6, (f) => f === "top" ? 5 : 4);
    for (let bu = -14.5; bu <= 4.5; bu += 6.2) {
      box(bu - 0.7, bu + 0.7, 10.8, 12.0, 28.5, 36.5, (f) => f === "front" ? 3 : 2);
    }

    // 5. Front tall corner posts
    drawPost(-20.5, 11.5, -3.0, 44.0);
    drawPost(20.5, 11.5, -3.0, 44.0);

    // 6. Right-side wooden climbing ladder leaning crisply on front-right (+u end)!
    for (const lu of [10.0, 18.2]) {
      box(lu - 0.9, lu + 0.9, 11.6, 13.6, -2.5, 38.5, (f) => f === "top" ? 5 : (f === "front" ? 4 : 2));
    }
    for (let rz = 3.0; rz <= 32.0; rz += 7.0) {
      box(10.8, 17.4, 11.8, 13.2, rz, rz + 1.5, (f) => f === "top" ? 5 : 3);
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bunkbed_iso;
}
]);
