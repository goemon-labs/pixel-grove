window.pixelBatch("2871-iso",[
function(){
const kotatsu_iso = (() => {
  // こたつ　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#201216", // 1: dark warm plum-espresso outline
    "#683618", // 2: wood deep shadow
    "#a4602a", // 3: wood mid
    "#d89448", // 4: wood bright oak
    "#f4c276", // 5: wood rim highlight
    "#6a121e", // 6: crimson deep shadow / dark stripe
    "#ba2430", // 7: red mid cloth
    "#ee4c48", // 8: red bright highlight
    "#f2d080", // 9: warm cream-gold plaid thin line
    "#441420", // 10: deep burgundy plaid cross
    "#d64e12", // 11: heater deep orange
    "#ff9a2a", // 12: heater bright amber
    "#ffe276", // 13: heater luminous gold core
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
    return [ox + (u - v) * 0.72, oy + (u + v) * 0.36 - z * 0.88, u + v + z * 0.08];
  }

  function tartanColor(a, b, fV, foldShade, sideDark, glow, nearHem) {
    const ia = Math.round(a + 60);
    const ib = Math.round(b + 60);
    const sa = (ia % 8) < 2;
    const sb = (ib % 8) < 2;
    const ta = (ia % 8) === 4;
    const tb = (ib % 8) === 4;
    let c = 7;
    if (nearHem && glow > 0.45) c = 12;
    else if (fV > 0.80 && glow > 0.5) c = 11;
    else if (foldShade < -0.45 || sideDark) c = 6;
    else if (foldShade > 0.45 && !sideDark) c = 8;
    if (sa && sb) c = 10;
    else if (sa || sb) c = (!sideDark && foldShade > 0.45) ? 7 : 6;
    if (ta || tb) c = (sideDark || fV > 0.82) ? 7 : 9;
    if (nearHem && glow > 0.42) c = 12;
    return c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const glow = 0.55 + 0.45 * Math.sin(ph);
    const wave = Math.sin(ph);

    // 1. Warm amber heater glow peeking under front skirts (+v and +u)
    for (let u = -16; u <= 16; u += 0.7) {
      for (let v = 14; v <= 23.5 + glow * 2.2; v += 0.7) {
        const d = Math.hypot(u / 16, (v - 15) / (8 + glow * 2));
        if (d > 0.95) continue;
        const c = d < 0.3 + glow * 0.14 ? 13 : (d < 0.6 + glow * 0.15 ? 12 : 11);
        const [sx, sy, sz] = proj(u, v, 0.2);
        dot(Math.round(sx), Math.round(sy), sz - 0.5, c);
      }
    }
    for (let v = -15; v <= 15; v += 0.7) {
      for (let u = 14; u <= 22.0 + glow * 1.8; u += 0.7) {
        const d = Math.hypot(v / 15, (u - 15) / (7 + glow * 1.8));
        if (d > 0.92) continue;
        const c = d < 0.32 + glow * 0.1 ? 13 : (d < 0.62 + glow * 0.14 ? 12 : 11);
        const [sx, sy, sz] = proj(u, v, 0.2);
        dot(Math.round(sx), Math.round(sy), sz - 0.5, c);
      }
    }

    // 2. Plump draped red plaid kotatsu futon blanket (4 billowing skirts!)
    const R = 17.5;
    for (let z = 1.5; z <= 15.5; z += 0.62) {
      const fV = 1 - (z - 1.5) / 14.0; // 0 top tuck -> 1 flared bottom hem
      const spread = R + Math.pow(fV, 0.78) * 6.8;
      // Front (+v) skirt
      for (let u = -spread; u <= spread; u += 0.6) {
        const nu = u / spread;
        const fold = Math.sin(nu * 7.5 + wave * 0.6) * 1.4;
        const hemZ = 2.0 + (1 - Math.abs(nu) * 0.4) * (1.2 + fold * 0.55) + wave * 0.35 * Math.sin(nu * 4);
        if (z < hemZ) continue;
        const bulge = fold * fV * 0.9;
        const [sx, sy, sz] = proj(u, spread + bulge, z);
        const c = tartanColor(u * (1 - fV * 0.16), 15.5 - z, fV, Math.cos(nu * 7.5 + wave * 0.6), false, glow, z < hemZ + 1.2);
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
      // Right (+u) skirt
      for (let v = -spread; v <= spread; v += 0.6) {
        const nv = v / spread;
        const fold = Math.sin(nv * 7.5 - wave * 0.5) * 1.3;
        const hemZ = 2.0 + (1 - Math.abs(nv) * 0.4) * (1.2 + fold * 0.5);
        if (z < hemZ) continue;
        const bulge = fold * fV * 0.9;
        const [sx, sy, sz] = proj(spread + bulge, v, z);
        const c = tartanColor(v * (1 - fV * 0.16), 15.5 - z, fV, Math.cos(nv * 7.5 - wave * 0.5), true, glow, z < hemZ + 1.1);
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }
    // Rounded futon shoulder cushion tuck right under tabletop
    for (let v = -18.5; v <= 18.5; v += 0.7) {
      for (let u = -18.5; u <= 18.5; u += 0.7) {
        if (Math.abs(u) < 15.0 && Math.abs(v) < 15.0) continue;
        const [sx, sy, sz] = proj(u, v, 15.2);
        dot(Math.round(sx), Math.round(sy), sz, tartanColor(u, v, 0.05, 0.6, u > 12, glow, false));
      }
    }

    // 3. Thick square oak tabletop resting neatly atop the red plaid futon
    const T = 16.5;
    for (let u = -T; u <= T; u += 0.6) {
      for (let v = -T; v <= T; v += 0.6) {
        const [sx, sy, sz] = proj(u, v, 19.2);
        const nu = (u + T) / (2 * T), nv = (v + T) / (2 * T);
        const grain = Math.sin(nv * 14.0 + Math.sin(nu * 5.0) * 0.9);
        let c = 4;
        if (u < -T + 1.1 || v < -T + 1.1) c = 5;
        else if (u > T - 1.1 || v > T - 1.1) c = 3;
        else if (Math.abs(v + 5.5) < 0.45 || Math.abs(v - 5.5) < 0.45) c = 3;
        else if (nv < 0.28 && nu < 0.68) c = grain > 0 ? 5 : 4;
        else if (grain < -0.55 || nu > 0.78) c = 3;
        else if (grain > 0.6 && nu < 0.55) c = 5;
        dot(Math.round(sx), Math.round(sy), sz + 0.2, c);
      }
    }
    // Thick oak front/right beveled apron slabs
    for (let z = 16.0; z <= 19.2; z += 0.65) {
      for (let u = -T; u <= T; u += 0.65) {
        const [sx, sy, sz] = proj(u, T, z);
        dot(Math.round(sx), Math.round(sy), sz + 0.1, z > 18.4 ? 5 : (z < 16.8 ? 2 : 3));
      }
      for (let v = -T; v <= T; v += 0.65) {
        const [sx, sy, sz] = proj(T, v, z);
        dot(Math.round(sx), Math.round(sy), sz + 0.1, z < 17.0 ? 2 : 2);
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
return kotatsu_iso;
},
function(){
const standmirror_iso = (() => {
  // 姿見ミラー　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#1c1822", // 1: dark warm charcoal outline
    "#62381c", // 2: wood frame deep shadow
    "#9e602e", // 3: wood frame mid
    "#d8964e", // 4: wood frame bright
    "#f4c880", // 5: wood highlight rim
    "#729ec6", // 6: glass cool shadow edge
    "#a6d0ee", // 7: glass mid sky tint
    "#ceecfc", // 8: glass pale ice
    "#ffffff", // 9: sliding white glossy reflection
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

  const ox = 40, oy = 63;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.86, oy + (u + v) * 0.43 - z, u + v + z * 0.08];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const bandPos = -14 + ((t + 6) % N) / N * 78;
    const tilt = 0.22;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const U = 12.2, H = 52.0;

    // 1. Rear angled wooden kickstand strut + tie chain bar (kept strictly behind tilted mirror!)
    for (let i = 0; i <= 32; i++) {
      const f = i / 32;
      const v = -8.5 - f * 11.5;
      const z = 34.0 * (1 - f);
      for (const du of [-1.2, 0, 1.2]) {
        const [sx, sy, sz] = proj(du, v, z);
        dot(Math.round(sx), Math.round(sy), sz - 2.5, du < 0 ? 3 : 2);
      }
    }
    for (let i = 0; i <= 12; i++) {
      const f = i / 12;
      const [sx, sy, sz] = proj(0, -6.5 - f * 10.0, 11.0);
      dot(Math.round(sx), Math.round(sy), sz - 3.0, 2);
    }

    // 2. Slim wood-framed full-length mirror (front face, explicit pass)
    for (let h = 0; h <= H; h += 0.65) {
      for (let u = -U; u <= U; u += 0.65) {
        if ((h < 1.2 || h > H - 1.2) && Math.abs(u) > U - 1.3) continue;
        const [sx, sy, sz] = proj(u, 2.0 - h * st, h * ct);
        const isFrame = Math.abs(u) >= U - 2.6 || h <= 2.6 || h >= H - 2.6;
        let c = 7;
        if (isFrame) {
          c = (u < -U + 2.2 || h >= H - 2.0) ? (h >= H - 1.0 ? 5 : 4) : ((u > U - 2.2 || h <= 2.0) ? 2 : 3);
          if (Math.abs(u) >= U - 2.7 && (h <= 2.8 || h >= H - 2.8)) c = 2;
        } else {
          const nu = u / (U - 2.6);
          const nh = (H - h) / H;
          if (u <= -U + 3.6 || h >= H - 4.0) c = 6;
          else if (nu < -0.15 && nh < 0.65) c = 8;
          else if (nh > 0.72) c = 6;
          if (Math.abs((H - h - 12) + u * 0.8) < 1.2 && H - h < 20) c = 8;
          const diag = (H - h) + u * 0.95 - bandPos;
          if (Math.abs(diag) < 3.6) c = Math.abs(diag) < 1.8 ? 9 : 8;
          else if (Math.abs(diag - 6.0) < 1.1) c = 9;
        }
        dot(Math.round(sx), Math.round(sy), sz + 0.1, c);
      }
    }
    // Right wooden side depth slab
    for (let v = -1.6; v <= 2.0; v += 0.65) {
      for (let h = 1.0; h <= H - 1.0; h += 0.65) {
        const [sx, sy, sz] = proj(U, v - h * st, h * ct);
        dot(Math.round(sx), Math.round(sy), sz, v < 0 ? 2 : 3);
      }
    }
    // Top wood frame cap
    for (let v = -1.6; v <= 2.0; v += 0.65) {
      for (let u = -U + 1.0; u <= U - 1.0; u += 0.65) {
        const [sx, sy, sz] = proj(u, v - H * st, H * ct);
        dot(Math.round(sx), Math.round(sy), sz, 5);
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
return standmirror_iso;
},
function(){
const nightstand_iso = (() => {
  // ナイトテーブル　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#201412", // 1: dark warm espresso outline
    "#5c3218", // 2: wood deep shadow
    "#945628", // 3: wood mid
    "#c68040", // 4: wood bright warm honey
    "#eab26c", // 5: wood rim highlight
    "#301c14", // 6: deep dark interior recess
    "#f0c65c", // 7: brass round knob highlight
    "#ba862a", // 8: brass knob shadow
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

  const ox = 40, oy = 56;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.88, oy + (u + v) * 0.44 - z, u + v + z * 0.08];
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const open = (0.5 - 0.5 * Math.cos(ph - 0.85)) * 8.5;

    // 1. Four sturdy short wooden legs
    for (const [lu, lv] of [[-12.5, -10.5], [12.5, -10.5], [-12.5, 10.5], [12.5, 10.5]]) {
      box(lu - 2.0, lu + 2.0, lv - 2.0, lv + 2.0, -3.5, 8.0, (f) => f === "top" ? 4 : (f === "front" ? 3 : 2));
    }

    // 2. Main wooden nightstand carcass (lower open shelf cubby + upper drawer bay)
    box(-15.0, 15.0, -13.0, 13.0, 7.5, 36.0, (f, u, v, z) => {
      if (f === "right") return (v < -10.5 || z < 10.5) ? 2 : 3;
      if (f === "top") return 4;
      if (z < 10.2) return 2;
      if (Math.abs(u) > 12.2) return u < 0 ? 4 : 2;
      if (z > 21.6 && z < 24.4) return z > 23.2 ? 5 : 4;
      if (z > 33.8) return 4;
      return 6; // dark interior recesses
    });
    // Bottom open shelf visible wood plank ledge
    box(-12.2, 12.2, -10.0, 12.6, 10.0, 11.4, (f) => f === "top" ? 3 : 2);

    // 3. Overhanging beveled wooden tabletop slab
    box(-16.8, 16.8, -14.8, 14.8, 35.8, 39.0, (f, u, v, z) => {
      if (f === "top") {
        if (u < -15.2 || v < -13.2) return 5;
        if (Math.abs((Math.round(v) % 6)) === 0) return 5;
        return 4;
      }
      if (f === "front") return z > 38.0 ? 5 : (z < 36.6 ? 2 : 4);
      return 2;
    });

    // 4. Sliding upper wooden drawer + round brass knob!
    const dv0 = -2.0 + open, dv1 = 13.8 + open;
    box(-11.8, 11.8, dv0, dv1, 24.8, 33.4, (f, u, v, z) => {
      if (f === "top") return (Math.abs(u) < 10.2 && v < dv1 - 1.4) ? 6 : 5;
      if (f === "front") return (z > 32.4 || u < -10.6) ? 5 : ((z < 25.8 || u > 10.6) ? 2 : 4);
      return z > 32.0 ? 5 : 3;
    });
    if (open > 0.6) {
      for (let z = 24.8; z <= 33.4; z += 0.7) {
        const [sx, sy, sz] = proj(11.8, dv1, z);
        dot(Math.round(sx), Math.round(sy), sz + 0.12, 1);
      }
    }
    // Cute round brass drawer knob
    const [kx, ky, kz] = proj(0, dv1 + 1.2, 29.1);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.4) {
          dot(Math.round(kx + dx), Math.round(ky + dy), kz + 1.5, (dx < 0 && dy < 0) ? 7 : (dx > 0.5 || dy > 0.5 ? 2 : 8));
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
return nightstand_iso;
},
function(){
const tvstand_iso = (() => {
  // テレビ台　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#1c1618", // 1: dark warm charcoal outline
    "#583018", // 2: wood deep shadow
    "#905426", // 3: wood mid
    "#c28040", // 4: wood bright warm oak
    "#e8b26c", // 5: wood rim highlight
    "#261c1c", // 6: deep dark interior
    "#567c9e", // 7: glass dark edge / inner shadow
    "#92c2e4", // 8: glass mid sky cyan
    "#ceecfc", // 9: glass bright pale blue
    "#ffffff", // 10: white glass sheen
    "#b0c0d6", // 11: brushed silver pull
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
    return [ox + (u - v) * 0.85, oy + (u + v) * 0.425 - z, u + v + z * 0.08];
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const sheen = -16 + ((t + 10) % N) / N * 44;
    const open = (0.5 - 0.5 * Math.cos(ph - 0.9)) * 5.2;

    // 1. Four short splayed dark wooden legs
    for (const [lu, lv] of [[-21, -8], [21, -8], [-21, 8], [21, 8]]) {
      for (let i = 0; i <= 12; i++) {
        const f = i / 12;
        const [sx, sy, sz] = proj(lu + (lu < 0 ? -1.8 : 1.8) * f, lv, 1.0 - f * 7.5);
        dot(Math.round(sx) - 1, Math.round(sy), sz, 3);
        dot(Math.round(sx), Math.round(sy), sz, 2);
        dot(Math.round(sx) + 1, Math.round(sy), sz, 2);
      }
    }

    // 2. Wide low oak TV board carcass
    box(-25.0, 25.0, -10.5, 10.5, 1.0, 17.5, (f, u, v, z) => {
      if (f === "top") return (u < -23 || v < -8.5) ? 5 : 4;
      if (f === "right") return v < -8.5 ? 2 : 3;
      if (z < 2.8) return 2;
      if (z > 15.6) return 5;
      if (Math.abs(u) > 23.0) return u < 0 ? 4 : 2;
      // Right cavity dark interior for sliding drawer
      if (u > 8.6) return 6;
      return 3;
    });

    // 3. Left wooden drawer (closed) with silver horizontal pull
    box(-22.8, -8.8, 9.8, 11.4, 3.0, 15.2, (f, u, v, z) => {
      if (f === "front") {
        if (z > 14.3 || u < -21.8) return 5;
        if (z < 3.9 || u > -9.8) return 2;
        if (u > -18.2 && u < -13.4 && z > 8.4 && z < 9.9) return z < 9.0 ? 2 : 11;
        return 4;
      }
      return f === "top" ? 5 : 2;
    });

    // 4. Center clear glass cabinet door with inner shelf & sweeping diagonal white sheen
    for (let z = 3.0; z <= 15.2; z += 0.62) {
      for (let u = -7.6; u <= 7.6; u += 0.62) {
        const [sx, sy, sz] = proj(u, 11.2, z);
        let c = 8;
        if (Math.abs(u) > 6.8 || z < 3.8 || z > 14.4) c = 1;
        else if (z > 13.6 || u < -6.2) c = 7;
        else if (Math.abs(z - 9.0) < 0.5) c = 7;
        else if (Math.abs(z - 8.2) < 0.5) c = 9;
        else if (z < 8.2) c = 7;
        const diag = (u + 8) * 0.8 + (15 - z) * 0.7 - sheen;
        if (c !== 1 && Math.abs(diag) < 2.2) c = 10;
        else if (c !== 1 && Math.abs(diag - 4.4) < 0.9) c = 9;
        if (u > 5.0 && u < 6.4 && z > 8.0 && z < 10.2) c = 10;
        dot(Math.round(sx), Math.round(sy), sz + 0.15, c);
      }
    }

    // 5. Right wooden drawer gently sliding forward (+v)!
    box(8.8, 22.8, 3.0 + open, 11.4 + open, 3.0, 15.2, (f, u, v, z) => {
      if (f === "top") return (u > 9.8 && u < 21.8 && v < 10.2 + open) ? 6 : 5;
      if (f === "front") {
        if (z > 14.3 || u < 9.8) return 5;
        if (z < 3.9 || u > 21.8) return 2;
        if (u > 13.4 && u < 18.2 && z > 8.4 && z < 9.9) return z < 9.0 ? 2 : 11;
        return 4;
      }
      return z > 14.0 ? 5 : 3;
    });
    if (open > 0.6) {
      for (let z = 3.0; z <= 15.2; z += 0.7) {
        const [sx, sy, sz] = proj(22.8, 11.4 + open, z);
        dot(Math.round(sx), Math.round(sy), sz + 0.12, 1);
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
return tvstand_iso;
},
function(){
const barstool_iso = (() => {
  // カウンターチェア　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#181622", // 1: dark plum-slate outline
    "#44526c", // 2: chrome dark shadow
    "#8094b2", // 3: chrome mid steel
    "#c2d4ec", // 4: chrome light
    "#ffffff", // 5: pure white gleam
    "#7e1024", // 6: red deep shadow
    "#ce2230", // 7: red vivid mid
    "#fc5656", // 8: red glossy highlight
    "#ffa8a2", // 9: red pale specular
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const rot = (0.5 - 0.5 * Math.cos(ph)) * Math.PI;
    const glintZ = ((t % N) / N) * 44.0 + 3.0;

    // 1. Wide domed circular silver pedestal base
    for (let z = 0; z <= 5.0; z += 0.55) {
      const f = z / 5.0;
      const r = 16.5 * (1 - f * 0.25);
      for (let i = 0; i < 120; i++) {
        const a = (i / 120) * TAU;
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        const [sx, sy, sz] = proj(u, v, z);
        let c = 3;
        if (z < 1.0 || u > 7 || v < -7) c = 2;
        else if (u < -4 && v > 0) c = 4;
        if (Math.abs(u + 6) < 2.2 && z > 1.5 && v > 0) c = 5;
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }
    for (let v = -12.4; v <= 12.4; v += 0.7) {
      for (let u = -12.4; u <= 12.4; u += 0.7) {
        if (u * u + v * v > 154) continue;
        const [sx, sy, sz] = proj(u, v, 5.0);
        dot(Math.round(sx), Math.round(sy), sz, u + v < 0 ? 4 : 3);
      }
    }

    // 2. Central gleaming chrome vertical pole
    for (let z = 3.5; z <= 41.0; z += 0.6) {
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * TAU;
        const u = Math.cos(a) * 2.8, v = Math.sin(a) * 2.8;
        const [sx, sy, sz] = proj(u, v, z);
        let c = 3;
        if (u < -0.5 && v > 0) c = 4;
        else if (u > 1.0 || v < -1.0) c = 2;
        if (Math.abs(z - glintZ) < 3.0 && u < 0.8 && v > 0) c = 5;
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }
    // Under-seat collar flange
    for (let z = 37.5; z <= 40.5; z += 0.7) {
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * TAU;
        const [sx, sy, sz] = proj(Math.cos(a) * 5.8, Math.sin(a) * 5.8, z);
        dot(Math.round(sx), Math.round(sy), sz, 2);
      }
    }

    // 3. Circular chrome footrest ring + cross support spokes (z = 16.5)
    for (let k = 0; k < 2; k++) {
      for (let s = -13.5; s <= 13.5; s += 0.7) {
        const u = k === 0 ? s : 0;
        const v = k === 1 ? s : 0;
        const [sx, sy, sz] = proj(u, v, 16.5);
        dot(Math.round(sx), Math.round(sy), sz, 3);
        dot(Math.round(sx), Math.round(sy) + 1, sz, 2);
      }
    }
    for (let i = 0; i < 128; i++) {
      const a = (i / 128) * TAU;
      const u = Math.cos(a) * 14.0, v = Math.sin(a) * 14.0;
      const [sx, sy, sz] = proj(u, v, 16.5);
      const c = (u < -3 && v > 0) ? 5 : ((u < 0 && v > -3) ? 4 : (u > 6 || v < -6 ? 2 : 3));
      dot(Math.round(sx), Math.round(sy) - 1, sz, c);
      dot(Math.round(sx), Math.round(sy), sz, c);
      dot(Math.round(sx), Math.round(sy) + 1, sz, 2);
    }

    // 4. Plump glossy cherry-red vinyl round seat cushion slowly rotating half a turn!
    const R = 17.5, seatZ = 40.5, seatH = 7.2;
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let z = 0; z <= seatH; z += 0.65) {
      const f = z / seatH;
      const r = R + Math.sin(f * Math.PI) * 1.1;
      for (let i = 0; i < 100; i++) {
        const a = (i / 100) * TAU;
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        const [sx, sy, sz] = proj(u, v, seatZ + z);
        const rib = Math.sin((a + rot) * 4.0);
        let c = 7;
        if (z < 1.2 || u > 7 || v < -7) c = 6;
        else if (u < -6 && v > 0) c = 8;
        if (Math.abs(rib) < 0.14) c = 6;
        if (Math.abs(z - 4.2) < 0.7 && Math.abs(Math.cos(a + rot)) > 0.96) c = 5;
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }
    // Glossy domed top face with rotating cross-stitch seams
    for (let v = -R; v <= R; v += 0.58) {
      for (let u = -R; u <= R; u += 0.58) {
        const d2 = (u * u + v * v) / (R * R);
        if (d2 > 1.0) continue;
        const dome = Math.sqrt(Math.max(0, 1 - d2)) * 2.4;
        const [sx, sy, sz] = proj(u, v, seatZ + seatH + dome);
        const nu = u / R, nv = v / R;
        const ru = nu * ca + nv * sa;
        const rv = -nu * sa + nv * ca;
        let c = 7;
        if (d2 > 0.84 && nu + nv > 0.2) c = 6;
        else if (nu < -0.15 && nv > -0.3) c = 8;
        else if (nu > 0.45 || nv < -0.45) c = 6;
        if (Math.abs(ru) < 0.05 || Math.abs(rv) < 0.05) c = 6;
        if (Math.hypot(nu + 0.34, nv - 0.34) < 0.22) c = 9;
        if (d2 > 0.86 && nu + nv < -0.25) c = 9;
        dot(Math.round(sx), Math.round(sy), sz + 0.2, c);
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
return barstool_iso;
},
function(){
const displaycase_iso = (() => {
  // コレクションケース　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#181c2c", // 1: dark indigo-charcoal outline
    "#30364a", // 2: metal cap/base dark
    "#58627e", // 3: metal cap/base mid
    "#8a98b6", // 4: metal highlight rim
    "#6286ae", // 5: glass dark edge / back pillar
    "#92c0e4", // 6: glass inner cool depth tint
    "#c0e2f8", // 7: glass mid clear pane
    "#e0f4ff", // 8: glass bright pale rim / shelf top
    "#ffffff", // 9: diagonal white reflection band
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

  const ox = 40, oy = 57;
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const sheen = -32 + ((t + 12) % N) / N * 74;
    const U = 12.2, V = 10.6;

    // 1. Tiny dark feet under bottom plinth
    for (const [fu, fv] of [[-9, -7], [9, -7], [-9, 7], [9, 7]]) {
      box(fu - 1.5, fu + 1.5, fv - 1.5, fv + 1.5, -2.5, 0, () => 2);
    }

    // 2. Bottom dark charcoal plinth base
    box(-U, U, -V, V, 0, 3.6, (f) => f === "top" ? 4 : (f === "front" ? 3 : 2));

    // 3. Back interior glass volume tint & visible back vertical corner rods
    for (let z = 3.6; z <= 42.0; z += 0.7) {
      for (let u = -U + 1; u <= U - 1; u += 0.75) {
        const [sx, sy, sz] = proj(u, -V, z);
        dot(Math.round(sx), Math.round(sy), sz - 0.5, 7);
      }
      for (let v = -V + 1; v <= V - 1; v += 0.75) {
        const [sx, sy, sz] = proj(-U, v, z);
        dot(Math.round(sx), Math.round(sy), sz - 0.5, 6);
      }
      const [bx, by, bz] = proj(-U, -V, z);
      dot(Math.round(bx), Math.round(by), bz, 5);
    }

    // 4. Three clear horizontal glass shelf boards inside the display case!
    for (const szH of [13.5, 23.0, 32.5]) {
      box(-U + 0.8, U - 0.8, -V + 0.8, V - 0.8, szH, szH + 1.0, (f, u, v) => {
        if (f === "top") return (Math.abs(u) > U - 2.0 || Math.abs(v) > V - 2.0) ? 8 : 7;
        return 5;
      });
      // Metal corner shelf support pegs
      for (const [pu, pv] of [[-U + 1.2, V - 1.2], [U - 1.2, V - 1.2], [U - 1.2, -V + 1.2]]) {
        const [sx, sy, sz] = proj(pu, pv, szH - 0.4);
        dot(Math.round(sx), Math.round(sy), sz + 0.4, 3);
      }
    }

    // 5. Front & right clear glass panes with sliding diagonal white reflection band!
    for (let z = 3.6; z <= 42.0; z += 0.65) {
      for (let u = -U; u <= U; u += 0.65) {
        const isFrame = Math.abs(u) > U - 1.2;
        const diag = (u + U) * 0.78 + (42 - z) * 0.58 - sheen;
        let c = 0;
        if (isFrame) c = u < 0 ? 4 : 2;
        else if (Math.abs(diag) < 2.6) c = Math.abs(diag) < 1.3 ? 9 : 8;
        else if (Math.abs(diag - 5.2) < 1.0) c = 8;
        else if (u > U - 4.0 && u < U - 2.6 && z > 20 && z < 26) c = 3; // tiny door handle
        if (c) {
          const [sx, sy, sz] = proj(u, V, z);
          dot(Math.round(sx), Math.round(sy), sz + 0.6, c);
        }
      }
      for (let v = -V; v <= V; v += 0.65) {
        const isFrame = Math.abs(v) > V - 1.2;
        if (isFrame) {
          const [sx, sy, sz] = proj(U, v, z);
          dot(Math.round(sx), Math.round(sy), sz + 0.6, v < 0 ? 2 : 3);
        }
      }
    }

    // 6. Top dark charcoal cap
    box(-U, U, -V, V, 42.0, 45.2, (f) => f === "top" ? 4 : (f === "front" ? 3 : 2));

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
return displaycase_iso;
},
function(){
const pegboard_iso = (() => {
  // 有孔ボード　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#221816", // 1: dark warm espresso outline
    "#7a4a22", // 2: birch wood deep shadow / side
    "#ba7e44", // 3: birch wood mid
    "#e2ae6c", // 4: birch wood bright face
    "#f8d498", // 5: birch highlight bevel
    "#3e2a1c", // 6: crisp peg hole dark recess
    "#4c5c76", // 7: silver deep shadow
    "#94a8c6", // 8: silver mid
    "#d6e4f6", // 9: silver bright
    "#ffffff", // 10: metallic crisp glint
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

  const ox = 40, oy = 42;
  function proj(u, v, z) {
    return [ox + u * 0.90 - v * 0.62, oy + u * 0.28 + v * 0.42 - z, u + v * 1.4 + z * 0.05];
  }

  function drawHook3D(hu, hz, sway, glint) {
    // Silver mounting collar pegged into hole
    for (let dz = -1.2; dz <= 1.2; dz += 0.8) {
      for (let du = -1.2; du <= 1.2; du += 0.8) {
        const [sx, sy, sz] = proj(hu + du, 2.8, hz + dz);
        dot(Math.round(sx), Math.round(sy), sz + 0.5, du < 0 || dz > 0 ? 9 : 7);
      }
    }
    // Protruding curved J-hook swinging gently
    const len = 9.5;
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      const du = Math.sin(sway) * len * f;
      const dz = -Math.cos(sway) * len * f;
      const dv = 3.2 + f * 3.8;
      const [sx, sy, sz] = proj(hu + du, dv, hz + dz);
      dot(Math.round(sx), Math.round(sy), sz + 0.8, glint && i > 4 && i < 10 ? 10 : 8);
      dot(Math.round(sx) + 1, Math.round(sy), sz + 0.7, 7);
    }
    const tipU = hu + Math.sin(sway) * len;
    const tipZ = hz - Math.cos(sway) * len;
    for (let a = 0; a <= Math.PI * 0.9; a += 0.28) {
      const [sx, sy, sz] = proj(tipU + (1 - Math.cos(a)) * 2.2, 7.0 + Math.sin(a) * 1.2, tipZ - Math.sin(a) * 1.6);
      dot(Math.round(sx), Math.round(sy), sz + 0.9, glint && a > 1.0 && a < 2.1 ? 10 : 9);
      dot(Math.round(sx), Math.round(sy) + 1, sz + 0.8, 7);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const U = 24.5, Z = 23.0;
    // 1. Thick right & top wood panel depth slab
    for (let z = -Z; z <= Z; z += 0.65) {
      for (let v = -2.2; v <= 2.2; v += 0.65) {
        const [sx, sy, sz] = proj(U, v, z);
        dot(Math.round(sx), Math.round(sy), sz, v < 0 ? 2 : 3);
      }
    }
    for (let u = -U; u <= U; u += 0.65) {
      for (let v = -2.2; v <= 2.2; v += 0.65) {
        const [sx, sy, sz] = proj(u, v, Z);
        dot(Math.round(sx), Math.round(sy), sz, 5);
      }
    }

    // 2. Front birch pegboard panel face + evenly spaced peg holes!
    for (let z = -Z; z <= Z; z += 0.62) {
      for (let u = -U; u <= U; u += 0.62) {
        if (Math.abs(u) > U - 1.2 && Math.abs(z) > Z - 1.2) continue;
        let c = 4;
        const grain = Math.sin(u * 0.35 + Math.sin(z * 0.14) * 1.1);
        if (u < -U + 1.1 || z > Z - 1.1) c = 5;
        else if (u > U - 1.1 || z < -Z + 1.1) c = 3;
        else if (grain > 0.72 && u < 10) c = 5;
        const [sx, sy, sz] = proj(u, 2.2, z);
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }
    for (let pz = -Z + 6; pz <= Z - 6; pz += 7.5) {
      for (let pu = -U + 6; pu <= U - 6; pu += 7.5) {
        const [sx, sy, sz] = proj(pu, 2.4, pz);
        const ix = Math.round(sx), iy = Math.round(sy);
        dot(ix, iy, sz + 0.1, 6);
        dot(ix + 1, iy, sz + 0.1, 6);
        dot(ix, iy + 1, sz + 0.1, 6);
        dot(ix + 1, iy + 1, sz + 0.1, 6);
        dot(ix, iy + 2, sz + 0.1, 5);
      }
    }

    // 3. Two swinging silver metal J-hooks with sparkling glint
    drawHook3D(-10.5, 9.0, Math.sin(ph) * 0.16, Math.sin(ph + 0.5) > 0.58);
    drawHook3D(10.5, 9.0, Math.sin(ph - 1.1) * 0.16, Math.sin(ph - 1.6) > 0.58);

    // 4. Protruding birch wooden mini ledge shelf on lower center + two silver L-brackets!
    for (const bu of [-10.0, 10.0]) {
      for (let dz = 0; dz <= 6.5; dz += 0.7) {
        const [sx, sy, sz] = proj(bu, 2.6, -10.5 - dz);
        dot(Math.round(sx), Math.round(sy), sz + 0.5, 8);
        dot(Math.round(sx) + 1, Math.round(sy), sz + 0.4, 7);
      }
      for (let dv = 2.6; dv <= 8.6; dv += 0.7) {
        const [sx, sy, sz] = proj(bu, dv, -10.5);
        dot(Math.round(sx), Math.round(sy), sz + 0.5, 9);
      }
    }
    for (let u = -15.5; u <= 15.5; u += 0.65) {
      for (let v = 2.2; v <= 10.0; v += 0.65) {
        const [sx, sy, sz] = proj(u, v, -7.8);
        dot(Math.round(sx), Math.round(sy), sz + 0.6, v > 8.6 || u < -14 ? 5 : 4);
      }
      for (let z = -10.2; z <= -7.8; z += 0.65) {
        const [sx, sy, sz] = proj(u, 10.0, z);
        dot(Math.round(sx), Math.round(sy), sz + 0.6, z > -8.6 ? 4 : 2);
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
return pegboard_iso;
},
function(){
const shoerack_iso = (() => {
  // 靴箱　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#201612", // 1: dark warm espresso outline
    "#683a1a", // 2: light oak deep shadow
    "#a46630", // 3: light oak mid
    "#d89852", // 4: light oak bright face
    "#f4ca86", // 5: oak top bevel highlight
    "#301e16", // 6: dark interior cavity
    "#bacae0", // 7: small silver handle bright
    "#62728a", // 8: silver handle shadow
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
    return [ox + (u - v) * 0.85, oy + (u + v) * 0.425 - z, u + v + z * 0.08];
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Right hinged wooden door swings open smoothly toward front-left (+v)!
    const open = (0.5 - 0.5 * Math.cos(ph - 1.35)) * 1.1;

    // 1. Recessed wooden plinth base
    box(-19.5, 19.5, -10.5, 10.5, -3.0, 2.0, () => 2);

    // 2. Main low entryway shoe cabinet carcass
    box(-21.0, 21.0, -12.0, 12.0, 2.0, 31.0, (f, u, v, z) => {
      if (f === "right") return (v < -10 || z < 4) ? 2 : 3;
      if (f === "top") return 4;
      if (z < 4.0) return 2;
      if (z > 29.0) return 5;
      if (Math.abs(u) > 18.8) return u < 0 ? 4 : 2;
      if (u > 0.6) return 6; // right dark interior cavity!
      return 3;
    });
    // Interior horizontal shelves peeking inside right bay
    for (const szH of [12.0, 20.5]) {
      box(1.0, 18.6, -10.0, 11.4, szH, szH + 1.4, (f) => f === "top" ? 4 : 2);
    }

    // 3. Overhanging top wooden slab
    box(-22.2, 22.2, -13.2, 13.2, 30.8, 33.4, (f, u, v, z) => {
      if (f === "top") return (u < -20 || v < -11) ? 5 : 4;
      return f === "front" && z > 32.4 ? 5 : 2;
    });

    // 4. Left hinged door (closed) with shaker lines & silver handle
    box(-18.6, -0.4, 11.4, 13.0, 4.2, 28.8, (f, u, v, z) => {
      if (f === "front") {
        if (z > 27.8 || u < -17.6) return 5;
        if (z < 5.2 || u > -1.4) return 2;
        if (Math.abs(u + 15.2) < 0.5 || Math.abs(u + 3.8) < 0.5) return 3;
        if (u > -4.6 && u < -2.6 && z > 14.5 && z < 19.2) return z < 15.6 ? 8 : 7;
        return 4;
      }
      return 2;
    });

    // 5. Right hinged wooden door swinging smoothly open from hinge at (u = 18.8, v = 12.6)!
    const hingeU = 18.8, hingeV = 12.6;
    const doorW = 18.2;
    const ca = Math.cos(open), sa = Math.sin(open);
    for (let s = 0; s <= doorW; s += 0.6) {
      for (let z = 4.2; z <= 28.8; z += 0.6) {
        const u = hingeU - s * ca;
        const v = hingeV + s * sa;
        const [sx, sy, sz] = proj(u, v, z);
        let c = 4;
        if (z > 27.8 || s > doorW - 1.0) c = 5;
        else if (z < 5.2 || s < 1.0) c = 2;
        else if (open > 0.25 && s > doorW * 0.55) c = 5;
        if (s > doorW - 4.4 && s < doorW - 2.6 && z > 14.5 && z < 19.2) c = z < 15.6 ? 8 : 7;
        dot(Math.round(sx), Math.round(sy), sz + 0.5, c);
        if (s > doorW - 0.8 || z > 28.2 || z < 4.8) {
          dot(Math.round(sx), Math.round(sy) + 1, sz + 0.4, 2);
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
return shoerack_iso;
},
function(){
const clothesrack_iso = (() => {
  // ハンガーラック　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#12141e", // 1: dark outline
    "#262a38", // 2: matte black iron pipe shadow
    "#444c62", // 3: iron pipe mid
    "#727e98", // 4: iron pipe highlight
    "#7a421e", // 5: wood hanger shadow
    "#bc763a", // 6: wood hanger mid
    "#eaae66", // 7: wood hanger highlight
    "#9caeca", // 8: silver mid
    "#e8f2ff", // 9: silver glint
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

  const ox = 40, oy = 57;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.74, oy + (u + v) * 0.37 - z * 0.88, u + v + z * 0.08];
  }

  function pipe(u0, v0, z0, u1, v1, z1, cLt, cDk) {
    const steps = Math.max(4, Math.ceil(Math.hypot(u1 - u0, v1 - v0, z1 - z0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const [sx, sy, sz] = proj(u0 + (u1 - u0) * f, v0 + (v1 - v0) * f, z0 + (z1 - z0) * f);
      dot(Math.round(sx), Math.round(sy), sz, cLt);
      dot(Math.round(sx) + 1, Math.round(sy), sz - 0.1, cDk);
      dot(Math.round(sx), Math.round(sy) + 1, sz - 0.1, cDk);
    }
  }

  function drawCaster(u, v) {
    const [cx, cy, cz] = proj(u, v, -1.5);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.2) dot(Math.round(cx + dx), Math.round(cy + dy), cz + 0.5, d < 0.9 ? 8 : (dy > 0.4 ? 2 : 3));
      }
    }
    dot(Math.round(cx), Math.round(cy) - 2, cz + 0.6, 4);
  }

  function drawHanger(hu, sway) {
    const ca = Math.cos(sway), sa = Math.sin(sway);
    const pt = (lu, lz) => [hu + lu * ca - lz * sa, 0, 44.5 + lu * sa + lz * ca];
    // Curved silver hook hooked onto top hanging rod
    const [hx, hy, hz] = proj(hu, 0, 45.8);
    dot(Math.round(hx), Math.round(hy), hz + 1.0, 9);
    dot(Math.round(hx + 1), Math.round(hy), hz + 1.0, 8);
    pipe(hu, 0, 44.5, ...pt(0, -4.8), 8, 8);
    // Triangular wooden hanger shoulders + bottom bar
    const apex = pt(0, -4.8);
    const endL = pt(-8.0, -12.0);
    const endR = pt(8.0, -12.0);
    pipe(...apex, ...endL, 7, 5);
    pipe(...apex, ...endR, 6, 5);
    pipe(...endL, ...endR, 5, 5);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const U = 19.5, V = 9.0;
    // 1. Four rolling caster wheels
    for (const u of [-U, U]) for (const v of [-V, V]) drawCaster(u, v);

    // 2. Lower black iron rectangular frame & wire mesh grid shelf (z = 4.5)
    pipe(-U, -V, 4.5, U, -V, 4.5, 3, 2);
    pipe(-U, V, 4.5, U, V, 4.5, 3, 2);
    pipe(-U, -V, 4.5, -U, V, 4.5, 3, 2);
    pipe(U, -V, 4.5, U, V, 4.5, 3, 2);
    for (let u = -U + 6; u < U; u += 6.5) pipe(u, -V, 4.5, u, V, 4.5, 2, 2);
    for (let v = -V + 4.5; v < V; v += 4.5) pipe(-U, v, 4.5, U, v, 4.5, 2, 2);

    // 3. Vertical iron pipe A-frame uprights converging neatly onto top hanging rod
    for (const u of [-U, U]) {
      pipe(u, -V, 0.5, u, 0, 44.5, 3, 2);
      pipe(u, V, 0.5, u, 0, 44.5, 4, 2);
    }

    // 4. Two empty warm wooden hangers swinging gently side-to-side!
    drawHanger(-8.5, Math.sin(ph) * 0.19);
    drawHanger(8.5, Math.sin(ph - 0.85) * 0.19);

    // 5. Top gleaming iron hanging rod + end cap finials
    pipe(-U - 3.0, 0, 45.0, U + 3.0, 0, 45.0, 4, 2);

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
return clothesrack_iso;
},
function(){
const stoolottoman_iso = (() => {
  // オットマン　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#161818", // 1: dark forest-charcoal outline
    "#103826", // 2: deep emerald shadow / dimple
    "#1c5c3e", // 3: emerald mid shadow
    "#308658", // 4: rich forest green mid
    "#52ae76", // 5: velvet lit ridge
    "#88d69e", // 6: soft velvet sheen
    "#583016", // 7: wood leg shadow
    "#925628", // 8: wood leg mid
    "#cc8842", // 9: wood leg highlight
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
    return [ox + (u - v) * 0.88, oy + (u + v) * 0.44 - z, u + v + z * 0.08];
  }

  function drawLeg(u0, v0, du, dv) {
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      const r = 2.4 - f * 0.8;
      const cu = u0 + du * f, cv = v0 + dv * f, cz = 1.5 - f * 10.5;
      for (let a = 0; a < 14; a++) {
        const ang = (a / 14) * TAU;
        const [sx, sy, sz] = proj(cu + Math.cos(ang) * r, cv + Math.sin(ang) * r, cz);
        const c = (Math.cos(ang) - Math.sin(ang) < -0.25) ? 9 : ((Math.cos(ang) + Math.sin(ang) > 0.35) ? 7 : 8);
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const sink = 0.5 - 0.5 * Math.cos(ph);

    // 1. Four short sturdy angled honey-walnut wooden legs
    drawLeg(-14, -14, -2.0, -2.0);
    drawLeg(14, -14, 2.0, -2.0);
    drawLeg(-14, 14, -2.0, 2.0);
    drawLeg(14, 14, 2.0, 2.0);

    // 2. Square rounded deep-green velvet upholstered ottoman body
    const H = 17.5;
    for (let z = 0; z <= 13.0; z += 0.65) {
      const f = z / 13.0;
      const bulge = Math.sin(f * Math.PI) * (1.2 + sink * 0.9);
      const R = 17.5 + bulge;
      // Front (+v) & right (+u) faces
      for (let s = -R; s <= R; s += 0.6) {
        const corner = Math.abs(s) > R - 2.0 && z < 1.8;
        if (corner) continue;
        // Front (+v)
        const [fx, fy, fz] = proj(s, R, z);
        let fc = z < 1.8 ? 7 : (f < 0.2 ? 2 : (s < -4 ? 4 : (s > 8 ? 2 : 3)));
        if (fc === 4 && ((Math.round(fx + fy) % 3) === 0)) fc = 5;
        dot(Math.round(fx), Math.round(fy), fz, fc);
        // Right (+u)
        const [rx, ry, rz] = proj(R, s, z);
        let rc = z < 1.8 ? 7 : 2;
        if (rc === 2 && ((Math.round(rx + ry) % 4) === 0)) rc = 3;
        dot(Math.round(rx), Math.round(ry), rz, rc);
      }
    }

    // 3. Tufted square-rounded seat cushion top with sunken center button!
    const R = 18.2 + sink * 0.7;
    for (let v = -R; v <= R; v += 0.55) {
      for (let u = -R; u <= R; u += 0.55) {
        const nu = u / R, nv = v / R;
        const sd = Math.pow(Math.abs(nu), 3.0) + Math.pow(Math.abs(nv), 3.0);
        if (sd > 1.0) continue;
        const distC = Math.hypot(nu, nv);
        const dimple = Math.exp(-distC * distC * 12.0) * (0.45 + sink * 0.55);
        const puff = Math.pow(Math.max(0, 1 - sd * 0.92), 0.35) * 4.5 - dimple * 3.8;
        const [sx, sy, sz] = proj(u, v, 13.0 + puff);
        const xi = Math.round(sx), yi = Math.round(sy);
        let c = 4;
        if (dimple > 0.48) c = 2;
        else if (dimple > 0.24) c = 3;
        else if (nu < -0.18 && nv < 0.25 && sd < 0.78) c = 5;
        else if (nv > 0.55 || nu > 0.55) c = 3;
        else if (nv < -0.5 && nu < 0.1) c = 6;
        // 4 diagonal tufted fabric creases radiating from center button
        if (Math.abs(Math.abs(nu) - Math.abs(nv)) < 0.08 && distC > 0.15 && distC < 0.80) {
          c = (nu < 0 && nv < 0) ? 3 : 2;
        }
        if (((xi * 3 + yi * 5) % 11 === 0) && c === 4 && sink > 0.4) c = 5;
        dot(xi, yi, sz + 0.1, c);
      }
    }
    // Center sunken dark fabric button
    const [bx, by, bz] = proj(0, 0, H - 0.6 - sink * 2.5);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.2) dot(Math.round(bx + dx), Math.round(by + dy), bz + 1.5, (dx < 0 && dy < 0) ? 4 : 1);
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
return stoolottoman_iso;
}
]);
