window.pixelBatch("2881-iso",[
function(){
const aromadiffuser_iso = (() => {
  // アロマディフューザー　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#221c2e", // 1: dark plum-slate outline
    "#a4aec6", // 2: frosted cool shadow rim
    "#d8deee", // 3: frosted off-white mid
    "#f4f6fc", // 4: crisp white dome
    "#ffffff", // 5: pure white gleam / mist crest
    "#da98b6", // 6: soft pink outer glow tint
    "#fab6d2", // 7: sakura pink luminous glow
    "#ffd8e8", // 8: bright pale pink core
    "#724224", // 9: base dark
    "#b0723c", // 10: base mid
    "#e0a262", // 11: base highlight
    "#bacce2", // 12: mist cool shadow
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

    const glow = 0.55 + 0.45 * Math.sin(ph);

    // 1. Slim turned warm wood circular pedestal base
    for (let z = 0; z <= 5.5; z += 0.5) {
      const r = 14.8 - z * 0.1;
      for (let i = 0; i < 120; i++) {
        const a = (i / 120) * TAU;
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        const [sx, sy, sz] = proj(u, v, z);
        const c = (u < -5 && v > 0 && z > 1.2) ? 11 : ((u > 6 || v < -6 || z < 1.2) ? 9 : 10);
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }

    // 2. Plump 3D frosted white glass teardrop dome glowing soft sakura-pink inside!
    const hTot = 30.0;
    for (let z = 5.0; z <= 5.0 + hTot; z += 0.44) {
      const f = (hTot - (z - 5.0)) / hTot;
      const r = f < 0.08 ? 2.9 + f * 18.0 :
                Math.sin(Math.pow(f, 0.72) * Math.PI * 0.86) * 16.8 + (1 - f) * 0.7;
      const segs = Math.max(44, Math.ceil(r * 9.0));
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * TAU;
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        const [sx, sy, sz] = proj(u, v, z);
        const nx = (u - v) / Math.max(1, r * 1.414);
        const distGlow = Math.hypot(nx * 0.9, (f - 0.62) * 1.35);
        const pinkLevel = (1.0 - distGlow) * glow;
        let c = 3;
        if (nx > 0.65 || f > 0.93) c = pinkLevel > 0.35 ? 6 : 2;
        else if (pinkLevel > 0.56) c = 8;
        else if (pinkLevel > 0.32) c = 7;
        else if (pinkLevel > 0.14) c = 6;
        else if (nx < -0.25 && f < 0.72) c = 4;
        else if (nx > 0.42) c = 2;
        if (f > 0.25 && f < 0.72 && Math.abs(nx + 0.50) < 0.16 && v > -4) c = 5;
        if (f < 0.04) c = nx < 0 ? 4 : 2;
        dot(Math.round(sx), Math.round(sy), sz + 0.1, c);
      }
    }
    // Small mist orifice hole on very top nozzle
    const [tx, ty, tz] = proj(0, 0, 5.0 + hTot + 0.4);
    dot(Math.round(tx), Math.round(ty), tz + 1.0, 1);
    dot(Math.round(tx) - 1, Math.round(ty), tz + 1.0, 2);
    dot(Math.round(tx) + 1, Math.round(ty), tz + 1.0, 2);
    const [px0, py0, pz0] = proj(-9.5, 10.6, 9.8);
    dot(Math.round(px0), Math.round(py0), pz0 + 1.5, glow > 0.6 ? 5 : 7);

    // 3. Delicate fine white mist puffs rising upward & dissipating!
    const puffs = 5;
    for (let p = 0; p < puffs; p++) {
      const f = ((t / N) + p / puffs) % 1.0;
      const mz = 5.0 + hTot + 2.2 + f * 14.5;
      const mu = Math.sin(f * 5.2 + ph) * (1.2 + f * 4.2);
      const rad = f < 0.25 ? 1.5 + f * 4.5 : (1.0 - f) * 3.8 + 0.9;
      if (rad < 0.9) continue;
      const [sx, sy, sz] = proj(mu, 0, mz);
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad) {
            dot(Math.round(sx + dx), Math.round(sy + dy), sz + 2.0, dx + dy > 0.8 ? 12 : 5);
          }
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
return aromadiffuser_iso;
},
function(){
const espressomachine_iso = (() => {
  // エスプレッソマシン　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#16161e", // 1: dark outline
    "#525e76", // 2: silver deep shadow
    "#8898b2", // 3: silver mid
    "#c2d2e8", // 4: silver bright
    "#f4faff", // 5: silver specular gleam
    "#222632", // 6: black deep
    "#3a4052", // 7: black mid
    "#5a6278", // 8: black highlight
    "#16863a", // 9: green lamp dim
    "#44e46c", // 10: green lamp bright
    "#c6ffd2", // 11: green lamp hot core
    "#381a10", // 12: espresso deep
    "#6c381e", // 13: espresso crema highlight
    "#d6a662", // 14: gauge cream face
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

  const ox = 42, oy = 59;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.85, oy + (u + v) * 0.425 - z, u + v + z * 0.06];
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

    // 1. Rear vertical stainless/black tower chassis
    box(-14.5, 14.5, -13.0, 2.0, 0, 44.0, (f, u, v, z) => {
      if (f === "top") return (Math.abs(u) > 12.8 || v < -11.2) ? 5 : 4;
      if (f === "right") return v < -11.0 ? 2 : (z > 41.5 ? 4 : 3);
      return u < -4 ? 4 : (u > 7 ? 2 : 3);
    });

    // 2. Gleaming silver perforated drip tray base extending forward (+v)
    box(-14.5, 14.5, 1.5, 14.5, 0, 7.2, (f, u, v, z) => {
      if (f === "top") {
        const slot = (v > 3.5 && v < 12.0 && Math.abs(u) < 11.5) && ((Math.round(u + 20) % 4) < 2) && (Math.round(v) % 3 === 0);
        return slot ? 1 : (v > 12.5 ? 5 : 4);
      }
      if (f === "front") return z > 5.8 ? 5 : (z < 1.4 ? 2 : 3);
      return 2;
    });
    // Rubber feet
    for (const [fu, fv] of [[-12, 12], [12, 12], [12, -10]]) {
      box(fu - 1.5, fu + 1.5, fv - 1.5, fv + 1.5, -1.6, 0, () => 6);
    }

    // 3. Overhanging upper silver control head (front panel facing +v)
    const lampOn = 0.5 + 0.5 * Math.sin(ph * 2);
    const gaugeAng = -2.1 + Math.sin(ph) * 0.25;
    box(-15.0, 15.0, 1.5, 13.0, 27.0, 44.0, (f, u, v, z) => {
      if (f === "top") return (u < -13 || v > 11) ? 5 : 4;
      if (f === "right") return z > 42 ? 4 : (z < 29 ? 2 : 3);
      // Front control panel details
      if (z > 42.2 || u < -13.4) return 5;
      if (z < 28.6 || u > 13.4) return 2;
      if (u > -11 && u < -9 && z > 30 && z < 41) return 5;
      // Glowing green status lamp (left side)
      if (u >= -10.5 && u <= -6.8 && z >= 33.8 && z <= 37.5) {
        if (lampOn > 0.55 && u > -9.6 && u < -7.7 && z > 34.8 && z < 36.6) return 11;
        return lampOn > 0.35 ? 10 : 9;
      }
      // Center analog round pressure dial gauge
      const dg = Math.hypot(u, z - 35.5);
      if (dg <= 4.8) {
        if (dg > 3.6) return 2;
        if (dg > 3.1) return 6;
        // Gauge needle
        const ux = Math.cos(gaugeAng), uz = -Math.sin(gaugeAng);
        const projL = u * ux + (z - 35.5) * uz;
        const perp = Math.abs(u * uz - (z - 35.5) * ux);
        if (projL >= 0 && projL <= 3.0 && perp < 0.7) return 1;
        return 14;
      }
      // Right steam knob
      const dk = Math.hypot(u - 9.2, z - 35.5);
      if (dk <= 3.0) return u - 9.2 + (35.5 - z) < -1 ? 8 : 6;
      return 4;
    });

    // 4. Chrome grouphead + dual brew spouts + angled black portafilter handle!
    box(-5.5, 5.5, 4.0, 12.2, 22.8, 27.2, (f, u, v, z) => f === "front" ? (z > 26 ? 5 : 3) : 2);
    // Dual spouts under grouphead
    box(-3.2, -1.2, 7.0, 9.2, 19.8, 23.0, () => 2);
    box(1.2, 3.2, 7.0, 9.2, 19.8, 23.0, () => 2);
    // Chunky black extraction handle jutting diagonally front-left!
    for (let i = 0; i <= 18; i++) {
      const f = i / 18;
      const hu = -4.0 - f * 11.5;
      const hv = 10.5 + f * 9.5;
      const hz = 24.5 - f * 2.5;
      const r = f > 0.3 ? 2.1 : 1.5;
      const [sx, sy, sz] = proj(hu, hv, hz);
      for (let dy = -r; dy <= r; dy += 0.9) {
        for (let dx = -r; dx <= r; dx += 0.9) {
          if (dx * dx + dy * dy <= r * r) {
            dot(Math.round(sx + dx), Math.round(sy + dy), sz + 1.0, dy < -0.4 ? 8 : (dy > 0.6 ? 6 : 7));
          }
        }
      }
    }
    const [ex, ey, ez] = proj(-15.5, 20.0, 22.0);
    dot(Math.round(ex), Math.round(ey), ez + 1.4, 5);
    dot(Math.round(ex), Math.round(ey + 1), ez + 1.4, 3);

    // 5. Two rich dark-brown espresso drops falling sequentially onto drip tray!
    for (const dr of [{ u: -2.2, start: 0 }, { u: 2.2, start: 22 }]) {
      const local = (t - dr.start + N) % N;
      if (local < 20) {
        const f = local / 20;
        if (f < 0.8) {
          const p = f / 0.8;
          const dz = 19.5 - p * p * 12.2;
          const [sx, sy, sz] = proj(dr.u, 8.2, dz);
          const ix = Math.round(sx), iy = Math.round(sy);
          dot(ix, iy - 1, sz + 0.8, 12);
          dot(ix, iy, sz + 0.8, 12);
          dot(ix + 1, iy, sz + 0.8, 12);
          dot(ix, iy + 1, sz + 0.8, 13);
        } else {
          const [sx, sy, sz] = proj(dr.u, 8.2, 7.6);
          const ix = Math.round(sx), iy = Math.round(sy);
          dot(ix - 2, iy, sz + 0.8, 12);
          dot(ix + 2, iy, sz + 0.8, 12);
          dot(ix, iy - 1, sz + 0.8, 13);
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
return espressomachine_iso;
},
function(){
const hotplate_iso = (() => {
  // ホットプレート　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#1c1216", // 1: dark plum-charcoal outline
    "#7a1220", // 2: red deep shadow
    "#ce2430", // 3: red vivid mid
    "#f85652", // 4: red bright highlight
    "#ffa298", // 5: red pale specular
    "#222430", // 6: griddle deep black
    "#3a3e4e", // 7: griddle mid charcoal
    "#5e6478", // 8: griddle sheen rim
    "#6892b8", // 9: glass dark shadow
    "#9ccee8", // 10: glass sky mid
    "#d6f2ff", // 11: glass ice highlight
    "#ffffff", // 12: white steam / gloss
    "#bacce2", // 13: steam cool shadow
    "#a4b4ce", // 14: brushed silver knob accent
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

  const ox = 40, oy = 50;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.84, oy + (u + v) * 0.42 - z, u + v + z * 0.08];
  }

  function roundBox(hu, hv, rad, z0, z1, fn) {
    function sdf(u, v) {
      const qu = Math.max(-hu + rad, Math.min(hu - rad, u));
      const qv = Math.max(-hv + rad, Math.min(hv - rad, v));
      return Math.hypot(u - qu, v - qv) - rad;
    }
    for (let z = z0; z <= z1; z += 0.65) {
      for (let v = -hv; v <= hv; v += 0.6) {
        for (let u = -hu; u <= hu; u += 0.6) {
          const d = sdf(u, v);
          if (d > 0) continue;
          if (d < -1.1) continue;
          const [sx, sy, sz] = proj(u, v, z);
          dot(Math.round(sx), Math.round(sy), sz, fn("side", u, v, z, d));
        }
      }
    }
    for (let v = -hv; v <= hv; v += 0.6) {
      for (let u = -hu; u <= hu; u += 0.6) {
        const d = sdf(u, v);
        if (d > 0) continue;
        const [sx, sy, sz] = proj(u, v, z1);
        dot(Math.round(sx), Math.round(sy), sz + 0.05, fn("top", u, v, z1, d));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Lid lifts gently (frame 0 nicely slightly open with steam ribbon!)
    const lift = (0.35 + 0.65 * Math.max(0, Math.sin(ph - 0.15))) * 10.5;

    // 1. Matte black side carry handles & rubber feet
    for (const side of [-1, 1]) {
      for (let v = -5.5; v <= 5.5; v += 0.7) {
        const u0 = side * 21.5, u1 = side * 24.5;
        for (let u = Math.min(u0, u1); u <= Math.max(u0, u1); u += 0.7) {
          const [sx, sy, sz] = proj(u, v, 6.2);
          dot(Math.round(sx), Math.round(sy), sz, 8);
          dot(Math.round(sx), Math.round(sy) + 1, sz, 6);
        }
      }
    }

    // 2. Lower glossy red rounded hotplate housing
    roundBox(21.5, 13.5, 4.5, 0, 9.2, (f, u, v, z) => {
      if (f === "top") return u < 0 ? 4 : 3;
      if (v > 12.2 && u > 5.0 && u < 14.5 && z > 2.5 && z < 6.2) {
        if (u > 9.0 && u < 11.2 && z > 3.5 && z < 5.2) return 14;
        return 6;
      }
      if (v > 12.2 && Math.abs(u - 2.0) < 1.0 && Math.abs(z - 4.3) < 1.0) return 5;
      if (z < 1.8 || u > 12) return 2;
      if (u < -8) return 4;
      return 3;
    });

    // 3. Flat black cast-iron cooking griddle plate nestled inside housing
    roundBox(19.0, 11.2, 3.2, 9.2, 11.4, (f, u, v, z, d) => {
      if (f === "top") return d > -1.3 ? 8 : (v < -8 ? 6 : 7);
      return z > 10.6 ? 8 : 6;
    });

    // 4. Curling white steam ribbon escaping from the open gap!
    if (lift > 1.5) {
      const amt = Math.min(1, lift / 7.5);
      for (let i = 0; i < 18; i++) {
        const f = i / 17;
        if (f > amt * 1.15) continue;
        const wz = 11.8 + lift * 0.45 + f * 15.0;
        const wu = -4.0 + Math.sin(f * 6.0 - ph * 3.0) * (1.8 + f * 3.2);
        const rad = f < 0.35 ? 1.5 : 2.1 - f * 0.6;
        const [sx, sy, sz] = proj(wu, 3.0, wz);
        const ri = Math.ceil(rad);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= rad * rad) dot(Math.round(sx + dx), Math.round(sy + dy), sz + 2.0, dx + dy > 0.6 ? 13 : 12);
          }
        }
      }
    }

    // 5. Red domed lid with clear cyan glass viewing pane & arched black handle
    const lz = 11.6 + lift;
    roundBox(19.8, 12.0, 3.8, lz, lz + 4.8, (f, u, v, z) => {
      if (f === "top") {
        // Silver rim framing transparent cyan viewing glass pane
        if (Math.abs(u) <= 13.0 && Math.abs(v) <= 6.2) {
          if (Math.abs(u) > 11.6 || Math.abs(v) > 4.9) return 14;
          let c = 10;
          if (v < -3.6 || u < -10.2) c = 9;
          if (Math.abs(u * 0.7 + v * 1.1 + 2.0) < 2.1) c = 12;
          else if (Math.abs(u * 0.7 + v * 1.1 - 3.6) < 1.1) c = 11;
          return c;
        }
        return u < 2 ? 5 : 4;
      }
      if (z < lz + 1.2 || u > 11) return 2;
      if (u < -8) return 4;
      return 3;
    });
    // Matte black arched central bridge handle atop lid
    for (let u = -7.0; u <= 7.0; u += 0.6) {
      const arch = Math.sin(((u + 7.0) / 14.0) * Math.PI) * 3.8;
      const [sx, sy, sz] = proj(u, 0, lz + 5.2 + arch);
      dot(Math.round(sx), Math.round(sy) - 1, sz + 0.8, 8);
      dot(Math.round(sx), Math.round(sy), sz + 0.8, 7);
      dot(Math.round(sx), Math.round(sy) + 1, sz + 0.8, 6);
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
return hotplate_iso;
},
function(){
const electrictoothbrush_iso = (() => {
  // 電動歯ブラシ　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#161c2e", // 1: dark indigo outline
    "#98aecc", // 2: white shadow edge
    "#d4e2f4", // 3: white mid
    "#f4f9ff", // 4: white bright
    "#ffffff", // 5: pure white gleam / bristles
    "#1460a8", // 6: blue deep shadow
    "#30a6ea", // 7: blue vivid mid
    "#7ed8ff", // 8: blue bright highlight
    "#92f2ff", // 9: LED bright cyan
    "#b6c6dc", // 10: metal neck shaft
    "#72829c", // 11: metal neck shadow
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

  const ox = 40, oy = 62;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.86, oy + (u + v) * 0.43 - z, u + v + z * 0.08];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const buzzing = t < 28;
    const buzzU = buzzing ? Math.sin(t * 2.4) * 2.0 : 0;
    const buzzTilt = buzzing ? Math.sin(t * 2.4) * 0.65 : 0;
    const ledOn = t < 34 ? (Math.sin(ph * 2) > -0.6 ? 1 : 0.4) : 0.25;

    // 1. Compact round white/sky-blue charging dock base
    for (let z = 0; z <= 8.5; z += 0.6) {
      const r = 13.5 - z * 0.15;
      if (z > 7.8) {
        for (let v = -r; v <= r; v += 0.7) for (let u = -r; u <= r; u += 0.7) {
          if (u * u + v * v > r * r) continue;
          const [sx, sy, sz] = proj(u, v, z);
          dot(Math.round(sx), Math.round(sy), sz, u + v < 0 ? 8 : 7);
        }
      } else {
        for (let i = 0; i < 90; i++) {
          const a = (i / 90) * TAU;
          const u = Math.cos(a) * r, v = Math.sin(a) * r;
          const [sx, sy, sz] = proj(u, v, z);
          let c = z > 6.2 ? 7 : 3;
          if (z > 6.2) c = (u < -3 && v > 0) ? 8 : (u > 5 || v < -5 ? 6 : 7);
          else if (u > 5 || v < -5 || z < 1.2) c = 2;
          else if (u < -4 && v > 0) c = 4;
          dot(Math.round(sx), Math.round(sy), sz, c);
        }
      }
    }

    // 2. Slim rounded white & sky-blue upright toothbrush handle
    for (let z = 7.5; z <= 37.5; z += 0.58) {
      const f = (37.5 - z) / 30.0; // 0 neck shoulder -> 1 bottom
      const r = f < 0.14 ? 4.4 + f * 18.0 : 6.9;
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * TAU;
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        const [sx, sy, sz] = proj(u, v, z);
        const frontAngle = Math.atan2(v - u * 0.1, u + v);
        let c = 3;
        if (u > r * 0.45 || v < -r * 0.45) c = 2;
        else if (u < -r * 0.25 && v > 0) c = 4;
        if (u < -r * 0.5 && v > 0 && f > 0.15 && f < 0.85) c = 5;
        // Sky-blue grip panel facing viewer (+v, -u)
        if (f > 0.24 && f < 0.82 && v > r * 0.45 && Math.abs(u + 1.5) < 3.4) {
          c = (f > 0.56 && Math.round(z) % 3 === 0) ? 6 : (u < -2 ? 8 : 7);
        }
        if (f > 0.06 && f <= 0.12) c = u < 0 ? 8 : 6;
        // Power button oval + glowing cyan LED dot!
        if (v > r * 0.7 && Math.abs(u) < 1.8 && Math.abs(z - 25.5) < 2.2) c = 4;
        if (v > r * 0.7 && Math.hypot(u, z - 14.5) <= 2.2) {
          c = ledOn > 0.6 ? (Math.hypot(u, z - 14.5) < 1.1 ? 5 : 9) : 6;
        }
        void frontAngle;
        dot(Math.round(sx), Math.round(sy), sz + 0.1, c);
      }
    }

    // 3. Slender neck stem linking handle to vibrating round brush head
    for (let z = 37.0; z <= 49.0; z += 0.65) {
      const f = (z - 37.0) / 12.0;
      const r = 2.6 - f * 0.7;
      const du = buzzTilt * f;
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * TAU;
        const [sx, sy, sz] = proj(du + Math.cos(a) * r, Math.sin(a) * r, z);
        dot(Math.round(sx), Math.round(sy), sz, Math.cos(a) < 0 ? (z > 44 ? 10 : 4) : (z > 44 ? 11 : 2));
      }
    }

    // 4. Tiny round oscillating bristle brush head vibrating side-to-side!
    const [hx, hy, hz] = proj(buzzU, 0, 52.5);
    const ix = Math.round(hx), iy = Math.round(hy);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.4) continue;
        let c = 3;
        if (d > 3.9) c = dx + dy < 0 ? 4 : 2;
        else if (d < 2.2) c = 7;
        else c = ((Math.round(Math.atan2(dy, dx) * 3) % 2) === 0) ? 5 : 2;
        dot(ix + dx, iy + dy, hz + 2.0 + Math.sqrt(Math.max(0, 30 - d * d)), c);
      }
    }
    if (buzzing) {
      const side = buzzU >= 0 ? 1 : -1;
      dot(ix + side * 8, iy - 2, hz + 3.0, 8);
      dot(ix + side * 9, iy, hz + 3.0, 9);
      dot(ix + side * 8, iy + 2, hz + 3.0, 8);
      dot(ix - side * 8, iy - 1, hz + 3.0, 8);
      dot(ix - side * 8, iy + 1, hz + 3.0, 8);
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
return electrictoothbrush_iso;
},
function(){
const electrickettle_iso = (() => {
  // 電気ケトル　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#181822", // 1: dark outline
    "#94a6c2", // 2: white cool shadow
    "#cedcee", // 3: white mid
    "#f2f7ff", // 4: white bright
    "#ffffff", // 5: pure white gleam / steam crest
    "#222430", // 6: black deep
    "#3c4052", // 7: black mid
    "#60667e", // 8: black highlight
    "#a41824", // 9: red switch dim
    "#f83e3e", // 10: red switch bright
    "#ffc4ba", // 11: red lamp hot center
    "#bacce2", // 12: steam cool shadow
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
    return [ox + (u - v) * 0.85, oy + (u + v) * 0.425 - z, u + v + z * 0.08];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const lampOn = 0.55 + 0.45 * Math.sin(ph * 2);

    // 1. Sleek matte black circular power dock base + glowing RED switch tab
    for (let z = 0; z <= 5.5; z += 0.65) {
      const r = 17.5;
      for (let i = 0; i < 110; i++) {
        const a = (i / 110) * TAU;
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        const [sx, sy, sz] = proj(u, v, z);
        let c = (u < -5 && v > 0 && z > 1.2) ? 8 : ((u > 7 || v < -7 || z < 1.2) ? 6 : 7);
        if (v > 12.0 && u > 4.0 && u < 11.0 && z > 1.2 && z < 4.5) {
          c = lampOn > 0.5 ? (u > 6.5 && u < 8.5 && z > 2.2 && z < 3.5 ? 11 : 10) : 9;
        }
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }

    // 2. Plump rounded glossy white kettle body!
    for (let z = 5.5; z <= 36.0; z += 0.42) {
      const f = (36.0 - z) / 30.5;
      const r = 10.6 + Math.pow(f, 0.72) * 5.8 - (f > 0.88 ? (f - 0.88) * 6.0 : 0);
      const segs = Math.max(72, Math.ceil(r * 9.5));
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * TAU;
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        const [sx, sy, sz] = proj(u, v, z);
        const nx = (u - v) / Math.max(1, r * 1.414);
        let c = 3;
        if (nx > 0.44 || f > 0.90) c = 2;
        else if (nx < -0.25 && f < 0.82) c = 4;
        if (nx > -0.62 && nx < -0.38 && f > 0.14 && f < 0.78 && v > -4) c = 5;
        if (Math.abs(z - 33.0) < 0.65) c = 2;
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }
    // Domed white lid cap + black finial knob on top
    for (let z = 35.8; z <= 39.2; z += 0.6) {
      const f = (z - 35.8) / 3.4;
      const r = 10.0 * Math.sqrt(Math.max(0.1, 1 - f * f * 0.85));
      for (let v = -r; v <= r; v += 0.65) for (let u = -r; u <= r; u += 0.65) {
        if (u * u + v * v > r * r) continue;
        const [sx, sy, sz] = proj(u, v, z);
        dot(Math.round(sx), Math.round(sy), sz + 0.1, u < -2 ? 4 : (u > 4 ? 2 : 3));
      }
    }
    for (let z = 39.0; z <= 42.2; z += 0.65) {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * TAU;
        const [sx, sy, sz] = proj(Math.cos(a) * 2.8, Math.sin(a) * 2.8, z);
        dot(Math.round(sx), Math.round(sy), sz + 0.2, z > 41 && Math.cos(a) < 0 ? 8 : 6);
      }
    }

    // 3. Graceful slender white gooseneck spout curving front-left (-u, +v)
    for (let i = 0; i <= 36; i++) {
      const f = i / 36;
      const su = -10.5 - Math.sin(f * Math.PI * 0.58) * 12.0 - f * 1.2;
      const sv = 8.0 + f * 6.0;
      const sz0 = 8.0 + Math.pow(f, 1.38) * 25.0;
      const rad = 2.7 - f * 1.25;
      const [sx, sy, sz] = proj(su, sv, sz0);
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= rad * rad) {
          dot(Math.round(sx + dx), Math.round(sy + dy), sz + 0.5, dx + dy < -0.3 ? 5 : (dy > 0.5 ? 2 : 3));
        }
      }
    }

    // 4. Curved matte-black ergonomic handle on back-right (+u, -v)
    for (let i = 0; i <= 32; i++) {
      const f = i / 32;
      const hu = 10.5 + Math.sin(f * Math.PI) * 10.5;
      const hv = -7.5 - Math.sin(f * Math.PI) * 5.0;
      const hz = 32.5 - f * 23.5;
      const [sx, sy, sz] = proj(hu, hv, hz);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.4) {
          dot(Math.round(sx + dx), Math.round(sy + dy), sz, dx < -0.4 && dy < 0.4 ? 8 : (dx > 0.6 ? 6 : 7));
        }
      }
    }

    // 5. Two sequential small white steam puffs rising cleanly from gooseneck tip!
    for (const start of [0, 24]) {
      const local = (t - start + N) % N;
      if (local < 22) {
        const f = local / 22;
        const [sx, sy, sz] = proj(-23.5 + Math.sin(f * 4.5) * 2.5 - f * 1.0, 14.0, 36.0 + f * 15.0);
        const rad = f < 0.35 ? 1.5 + f * 3.8 : (1.0 - f) * 3.4 + 0.8;
        const ri = Math.ceil(rad);
        for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad) dot(Math.round(sx + dx), Math.round(sy + dy), sz + 2.0, dx + dy > 0.7 ? 12 : 5);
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
return electrickettle_iso;
},
function(){
const starprojector_iso = (() => {
  // プラネタリウムライト　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#10101c", // 1: deep night outline
    "#222638", // 2: black dome deep shadow
    "#363c56", // 3: dome mid matte charcoal
    "#586080", // 4: dome subtle top sheen
    "#8894b4", // 5: silver rim trim & button
    "#3eb8f6", // 6: cyan dim mote
    "#a4eaff", // 7: cyan bright mote
    "#f4c642", // 8: yellow warm mote
    "#fff2a4", // 9: yellow bright core
    "#ffffff", // 10: pure white star glint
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

  const domeStars = [
    [0.0, 0.25, 7], [0.8, 0.45, 9], [1.6, 0.30, 7], [2.4, 0.55, 9],
    [3.1, 0.22, 10], [3.9, 0.48, 7], [4.7, 0.34, 9], [5.5, 0.58, 7],
    [0.4, 0.72, 9], [1.2, 0.78, 7], [2.1, 0.74, 10], [2.9, 0.80, 7],
    [3.6, 0.70, 9], [4.4, 0.76, 7], [5.2, 0.72, 9], [5.9, 0.78, 10],
    [1.0, 0.14, 10], [2.7, 0.15, 7], [4.3, 0.16, 9], [5.6, 0.18, 7],
  ];

  const motes = [
    { u0: -12, dz: 22, du: -8,  col: 7, off: 0 },
    { u0: -6,  dz: 20, du: -5,  col: 9, off: 12 },
    { u0: 2,   dz: 21, du:  3,  col: 7, off: 24 },
    { u0: 10,  dz: 20, du:  8,  col: 9, off: 36 },
    { u0: -9,  dz: 17, du: -10, col: 9, off: 18 },
    { u0: 8,   dz: 18, du:  10, col: 7, off: 30 },
    { u0: 0,   dz: 22, du: -1,  col: 10, off: 6 },
    { u0: 5,   dz: 19, du:  5,  col: 9, off: 42 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // 1. Chunky matte-black circular base collar with silver rim & buttons
    for (let z = 0; z <= 10.5; z += 0.65) {
      const f = (10.5 - z) / 10.5;
      const r = 18.0 + f * 2.8;
      for (let i = 0; i < 120; i++) {
        const a = (i / 120) * TAU;
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        const [sx, sy, sz] = proj(u, v, z);
        let c = 3;
        if (z > 8.6) c = u + v < 0 ? 5 : 4;
        else if (u > 7 || v < -7 || z < 1.2) c = 2;
        else if (u < -5 && v > 0) c = 4;
        if (v > r * 0.72 && Math.abs(z - 4.2) < 1.0 && Math.abs(u + 4.5) < 1.6) c = Math.abs(u + 4.5) < 0.7 ? 7 : 5;
        if (v > r * 0.72 && Math.abs(z - 4.2) < 1.0 && Math.abs(u - 4.5) < 1.6) c = Math.abs(u - 4.5) < 0.7 ? 9 : 5;
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }

    // 2. Round matte-black rotating star dome!
    const R = 17.5, baseZ = 10.2;
    for (let z = baseZ; z <= baseZ + R; z += 0.46) {
      const dz = z - baseZ;
      const r = Math.sqrt(Math.max(0, R * R - dz * dz));
      const segs = Math.max(48, Math.ceil(r * 8.5));
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * TAU;
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        const [sx, sy, sz] = proj(u, v, z);
        const lit = -u * 0.5 + v * 0.5 + dz * 0.8;
        const c = lit > 10 ? 4 : (lit > 1 ? 3 : 2);
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }
    // Rotating bright star pinhole projections on curved dome surface!
    for (const [lon0, lat, col] of domeStars) {
      const lon = lon0 + ph;
      const rXY = Math.sin(lat * Math.PI * 0.52) * (R + 0.4);
      const u = Math.cos(lon) * rXY;
      const v = Math.sin(lon) * rXY;
      const dz = Math.cos(lat * Math.PI * 0.52) * (R + 0.4);
      const [sx, sy, sz] = proj(u, v, baseZ + dz);
      const ix = Math.round(sx), iy = Math.round(sy);
      if (u + v > -6.0 || dz > 10.0) {
        dot(ix, iy, sz + 0.8, col);
        if (u + v > 4.0) {
          dot(ix - 1, iy, sz + 0.8, col === 9 ? 8 : 6);
          dot(ix + 1, iy, sz + 0.8, col === 9 ? 8 : 6);
          dot(ix, iy - 1, sz + 0.8, 10);
        }
      }
    }

    // 3. Soft pale cyan & yellow projected starlight motes floating upward!
    for (const m of motes) {
      const f = ((t + m.off) % N) / N;
      const [sx, sy, sz] = proj(m.u0 + m.du * f, 0, baseZ + R - 2.0 + m.dz * f);
      const ix = Math.round(sx), iy = Math.round(sy);
      if (iy < 4 || iy > S - 5 || ix < 4 || ix > S - 5) continue;
      dot(ix, iy, 95, f < 0.65 ? m.col : (m.col === 9 ? 8 : 6));
      if (f > 0.18 && f < 0.68) {
        dot(ix - 1, iy, 95, 10);
        dot(ix + 1, iy, 95, m.col === 9 ? 8 : 6);
        dot(ix, iy - 1, 95, m.col);
        dot(ix, iy + 1, 95, m.col === 9 ? 8 : 6);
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
return starprojector_iso;
},
function(){
const wafflemaker_iso = (() => {
  // ワッフルメーカー　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#1c1016", // 1: dark plum-charcoal outline
    "#7a1220", // 2: red deep shadow
    "#ce2430", // 3: red vivid mid
    "#f85854", // 4: red bright highlight
    "#ffa89e", // 5: red pale specular
    "#20222c", // 6: grid deep recess
    "#3a3e4e", // 7: grid raised ridge
    "#5e647a", // 8: grid metallic rim highlight
    "#ffffff", // 9: white steam
    "#bacce2", // 10: steam cool shadow
    "#74e886", // 11: tiny green ready lamp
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
    return [ox + (u - v) * 0.85, oy + (u + v) * 0.425 - z, u + v + z * 0.08];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Frame 0 wide open revealing inner crisscross grid!
    const raw = Math.sin(ph + 0.55);
    const open = Math.max(0, Math.min(1, (raw + 0.35) * 1.1));
    const R = 18.5;

    // 1. Lower round glossy red housing base + feet + front handle latch
    for (const [fu, fv] of [[-12, 12], [12, 12], [12, -12]]) {
      const [sx, sy, sz] = proj(fu, fv, -1.5);
      dot(Math.round(sx), Math.round(sy), sz, 6);
      dot(Math.round(sx) + 1, Math.round(sy), sz, 6);
    }
    for (let z = 0; z <= 8.5; z += 0.65) {
      for (let i = 0; i < 120; i++) {
        const a = (i / 120) * TAU;
        const u = Math.cos(a) * R, v = Math.sin(a) * R;
        const [sx, sy, sz] = proj(u, v, z);
        const c = (z < 1.5 || u > 8 || v < -8) ? 2 : (u < -6 && v > 0 ? 4 : 3);
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }
    // Lower front black handle bar
    for (let u = -7.0; u <= 7.0; u += 0.6) {
      const [sx, sy, sz] = proj(u, R + 2.2, 4.2);
      dot(Math.round(sx), Math.round(sy), sz + 0.5, 7);
      dot(Math.round(sx), Math.round(sy) + 1, sz + 0.5, 6);
    }
    // Lower red rim + black crisscross iron waffle grid plate!
    for (let v = -R; v <= R; v += 0.6) {
      for (let u = -R; u <= R; u += 0.6) {
        const d = Math.hypot(u, v);
        if (d > R) continue;
        let c = 6;
        if (d > R - 3.2) {
          c = u + v < 0 ? 4 : 2;
        } else {
          const gu = Math.abs(Math.round(u + 40)) % 5 === 0;
          const gv = Math.abs(Math.round(v + 40)) % 5 === 0;
          c = (gu || gv) ? (u + v < 0 ? 8 : 7) : 6;
        }
        const [sx, sy, sz] = proj(u, v, 8.6);
        dot(Math.round(sx), Math.round(sy), sz + 0.05, c);
      }
    }

    // 2. White steam puffs rising when open!
    if (open > 0.25) {
      for (const off of [0, 18]) {
        const f = ((t + off) % 36) / 36;
        const [sx, sy, sz] = proj(Math.sin(f * 5.0 + off) * 5.0 + (off ? 3 : -4), 2.0, 11.0 + f * 22.0);
        const rad = 1.6 + Math.sin(f * Math.PI) * 1.8;
        const ri = Math.ceil(rad);
        for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad) dot(Math.round(sx + dx), Math.round(sy + dy), sz + 3.0, dx + dy > 0.8 ? 10 : 9);
        }
      }
    }

    // 3. Hinged upper round red lid rotating around back edge (v = -R)!
    const ang = open * 1.32;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let lv = -R; lv <= R; lv += 0.62) {
      for (let lu = -R; lu <= R; lu += 0.62) {
        const d = Math.hypot(lu, lv);
        if (d > R) continue;
        // Shift hinge to back edge (lv = -R)
        const distH = lv + R;
        const v = -R + distH * ca;
        const z = 9.0 + distH * sa;
        // Outer red dome side/back
        const [sx, sy, sz] = proj(lu, v - sa * 3.0, z + ca * 3.0);
        let cOut = 3;
        if (d < R * 0.45 && lu < 2 && lv < 2) cOut = 5;
        else if (lu < -4) cOut = 4;
        else if (lu > 7) cOut = 2;
        if (open < 0.25 && Math.hypot(lu, lv) < 2.0) cOut = 11; // green ready lamp when shut!
        dot(Math.round(sx), Math.round(sy), sz + (open > 0.3 ? -0.3 : 0.4), cOut);

        // Inner black crisscross waffle iron grid (visible facing viewer when open!)
        if (open > 0.18) {
          const [ix, iy, iz] = proj(lu, v, z);
          let cIn = 6;
          if (d > R - 3.0) cIn = lu < 0 ? 4 : 2;
          else {
            const gu = Math.abs(Math.round(lu + 40)) % 5 === 0;
            const gv = Math.abs(Math.round(lv + 40)) % 5 === 0;
            cIn = (gu || gv) ? (lv < 0 ? 8 : 7) : 6;
          }
          dot(Math.round(ix), Math.round(iy), iz + 0.3, cIn);
        }
      }
    }
    // Small black lid handle tab
    const hDist = R * 2.0 + 2.0;
    const hV = -R + hDist * ca;
    const hZ = 9.0 + hDist * sa + ca * 2.2;
    for (let u = -6.0; u <= 6.0; u += 0.7) {
      const [sx, sy, sz] = proj(u, hV, hZ);
      dot(Math.round(sx), Math.round(sy), sz + 0.8, 8);
      dot(Math.round(sx), Math.round(sy) + 1, sz + 0.8, 6);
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
return wafflemaker_iso;
},
function(){
const garmentsteamer_iso = (() => {
  // 衣類スチーマー　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#161c2e", // 1: dark indigo outline
    "#98aecc", // 2: white cool shadow
    "#d4e2f4", // 3: white mid
    "#f4f9ff", // 4: white bright
    "#ffffff", // 5: pure white gleam / steam crest
    "#1c66b0", // 6: tank deep water shadow
    "#3aa6ec", // 7: tank bright blue water
    "#7ed6ff", // 8: tank water surface / light
    "#c2eeff", // 9: tank upper clear air zone
    "#586882", // 10: nozzle dark slot
    "#a4b8d2", // 11: nozzle brushed silver
    "#c0d0e4", // 12: steam cool shadow
    "#f85656", // 13: tiny indicator dot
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

  const ox = 41, oy = 61;
  function proj(u, v, z) {
    return [ox + (u - v) * 0.85, oy + (u + v) * 0.425 - z, u + v + z * 0.08];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const ts = (t + 14) % N;
    const triggerPress = ts < 26 ? Math.min(1, Math.sin((ts / 26) * Math.PI) * 1.4) : 0;
    const puffAmt = ts >= 2 && ts < 42 ? (ts - 2) / 40 : -1;
    const slosh = Math.sin(ph * 2) * 0.6;

    // 1. White lower base foot platform (stationary)
    for (let z = 0; z <= 5.5; z += 0.65) {
      for (let v = -8.5; v <= 8.5; v += 0.7) {
        for (let u = -4.0; u <= 16.0; u += 0.7) {
          if (Math.hypot((u - 6) / 10, v / 8.5) > 1.0) continue;
          const [sx, sy, sz] = proj(u, v, z);
          dot(Math.round(sx), Math.round(sy), sz, z > 4.5 ? 4 : (u > 11 || z < 1.2 ? 2 : 3));
        }
      }
    }

    // 2. Translucent clear blue cylindrical water tank nestled front-bottom!
    for (let z = 5.0; z <= 21.0; z += 0.6) {
      const f = (z - 5.0) / 16.0;
      const r = 8.4 * (0.88 + Math.sin(f * Math.PI) * 0.12);
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * TAU;
        const u = 6.0 + Math.cos(a) * r, v = Math.sin(a) * r;
        const [sx, sy, sz] = proj(u, v, z);
        const waterline = 0.68 + slosh * Math.cos(a) * 0.08;
        let c = f > waterline ? 9 : 7;
        if (Math.abs(f - waterline) < 0.06) c = 8;
        else if (f < 0.15 || u > 11.5) c = f > waterline ? 8 : 6;
        if (u < 1.5 && u > -1.0 && v > 2.0 && f > 0.1 && f < 0.88) c = 5;
        dot(Math.round(sx), Math.round(sy), sz, c);
      }
    }

    // 3. Sleek white curved rear handle rising behind tank + pressable trigger button!
    for (let i = 0; i <= 32; i++) {
      const f = i / 32;
      const hu = 8.0 + Math.sin(f * Math.PI * 0.72) * 8.2 + f * 1.5;
      const hz = 5.0 + f * 31.0;
      for (let a = 0; a < 24; a++) {
        const ang = (a / 24) * TAU;
        const [sx, sy, sz] = proj(hu + Math.cos(ang) * 4.2, Math.sin(ang) * 4.2, hz);
        dot(Math.round(sx), Math.round(sy), sz, Math.cos(ang) < -0.25 ? 4 : (Math.cos(ang) > 0.35 ? 2 : 3));
      }
    }
    // Trigger button on front side of handle
    for (let z = 22.0; z <= 27.5; z += 0.7) {
      const [sx, sy, sz] = proj(10.5 + triggerPress * 1.8, 0, z);
      dot(Math.round(sx) - 1, Math.round(sy), sz + 0.8, triggerPress > 0.4 ? 13 : 7);
      dot(Math.round(sx), Math.round(sy), sz + 0.8, 6);
    }

    // 4. Angled white upper nozzle head with brushed silver faceplate pointing front-left (-u)!
    for (let u = -8.5; u <= 15.0; u += 0.65) {
      for (let v = -6.2; v <= 6.2; v += 0.65) {
        for (let z = 32.0; z <= 43.0; z += 0.65) {
          if (Math.abs(v) < 5.2 && z > 33.2 && z < 41.8 && u > -7.2 && u < 13.8) continue;
          if (Math.hypot(v / 6.2, (z - 37.5) / 5.5) > 1.05) continue;
          const [sx, sy, sz] = proj(u, v, z);
          let c = 3;
          if (u < -6.8) {
            const slot = (Math.round(z) % 3 === 0) && Math.abs(v) < 3.4;
            c = slot ? 10 : (v > 0 ? 5 : 11);
          } else if (z > 40.5) c = 4;
          else if (z < 34.0 || u > 12.5) c = 2;
          dot(Math.round(sx), Math.round(sy), sz, c);
        }
      }
    }
    // Tiny indicator light dot on top of steamer head
    const [lx, ly, lz] = proj(9.0, 0, 43.2);
    dot(Math.round(lx), Math.round(ly), lz + 1.0, puffAmt >= 0 ? 13 : 6);

    // 5. Lush billowing white steam puffs blasting forward-left (-u)!
    if (puffAmt >= 0) {
      for (let k = 0; k < 4; k++) {
        const f = Math.min(1, Math.max(0, puffAmt * 1.35 - k * 0.16));
        if (f <= 0 || f >= 1) continue;
        const pu = -12.0 - f * 18.0;
        const pz = 37.5 + Math.sin(f * 5.0 + k * 1.9) * (2.5 + f * 4.5) + f * 2.0;
        const rad = f < 0.35 ? 1.8 + f * 7.8 : (1.0 - f) * 4.8 + 1.0;
        const [sx, sy, sz] = proj(pu, 0, pz);
        const ri = Math.ceil(rad);
        for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad) dot(Math.round(sx + dx), Math.round(sy + dy), sz + 2.0, (dx + dy > 0.8 || f > 0.72) ? 12 : 5);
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
return garmentsteamer_iso;
},
function(){
const curlingiron_iso = (() => {
  // ヘアアイロン　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#24121e", // 1: dark berry-plum outline
    "#922a56", // 2: pink deep shadow
    "#d6568a", // 3: pink mid
    "#fa92be", // 4: pink bright highlight
    "#ffd2e8", // 5: pink glossy specular
    "#262430", // 6: ceramic plate dark
    "#4c485c", // 7: ceramic plate sheen
    "#a41622", // 8: red lamp dim
    "#fc3a3e", // 9: red lamp bright
    "#ffcec0", // 10: red lamp hot center
    "#aebed6", // 11: metallic hinge rivet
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
    return [ox + (u - v) * 0.96, oy + (u + v) * 0.48 - z * 1.12, u + v + z * 0.1];
  }

  function drawArm(spread, isUpper) {
    const ang = isUpper ? spread : -spread;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const len = 56.0;
    for (let i = 0; i <= len; i += 0.55) {
      const f = i / len;
      const wid = f > 0.88 ? 4.8 * Math.sqrt(Math.max(0.15, (1 - f) / 0.12)) : 4.6 - f * 0.4;
      const pu = 25.0 - i * ca;
      const pz = 2.0 + i * sa * 1.15;
      for (let v = -4.2; v <= 4.2; v += 0.62) {
        for (let s = -wid; s <= wid; s += 0.65) {
          if (Math.abs(v) < 3.1 && Math.abs(s) < wid - 1.0) continue;
          const innerSide = isUpper ? (s < -wid + 1.8) : (s > wid - 1.8);
          let c = 3;
          if (innerSide && f > 0.34 && f < 0.90) c = Math.abs(f - 0.62) < 0.08 ? 7 : 6;
          else if (s > wid * 0.3) c = f > 0.15 && f < 0.8 ? 5 : 4;
          else if (s < -wid * 0.3 || v < -2.8) c = 2;
          const [sx, sy, sz] = proj(pu + s * sa, v, pz + s * ca);
          dot(Math.round(sx), Math.round(sy), sz, c);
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

    const clamp = Math.pow(Math.max(0, Math.sin(ph)), 2.2);
    const spread = (1.0 - clamp) * 0.30 + 0.06;

    // 1. Two sculpted pastel-pink clamping arms opening & snapping shut!
    drawArm(spread, false);
    drawArm(spread, true);

    // 2. Metallic hinge collar & pivot rivet at back-right end (u=25, v=0, z=2)
    const [hx, hy, hz] = proj(25.0, 0, 2.0);
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.4) {
        const c = d < 2.1 ? ((dx < 0 && dy < 0) ? 5 : 11) : (dx + dy > 2 ? 2 : (dx + dy < -1.5 ? 4 : 3));
        dot(Math.round(hx + dx), Math.round(hy + dy), hz + 3.0, c);
      }
    }

    // 3. Glowing red power indicator lamp on upper handle grip!
    const lampBright = clamp > 0.35;
    const [lx, ly, lz] = proj(25.0 - 14.0 * Math.cos(spread), 4.3, 2.0 + 14.0 * Math.sin(spread) * 1.15);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 1.9) dot(Math.round(lx + dx), Math.round(ly + dy), lz + 2.0, lampBright ? (d < 0.9 ? 10 : 9) : 8);
    }

    // 4. Tiny snap sparkles right when jaws clamp shut!
    if (clamp > 0.80) {
      const [tx, ty] = proj(-32.0, 0, 2.0);
      const ix = Math.round(tx), iy = Math.round(ty);
      dot(ix - 2, iy - 2, 95, 10);
      dot(ix + 1, iy - 3, 95, 9);
      dot(ix - 3, iy + 1, 95, 9);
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
return curlingiron_iso;
},
function(){
const smartspeaker_iso = (() => {
  // スマートスピーカー　12fps・48コマ（アイソメトリック）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const PAL = [
    "#000000",
    "#161824", // 1: dark indigo-charcoal outline
    "#4c546a", // 2: fabric deep shadow
    "#768098", // 3: fabric mid shadow
    "#a2acc2", // 4: fabric light weave
    "#ced6e6", // 5: fabric highlight rim
    "#222634", // 6: top cap dark matte
    "#363c50", // 7: top cap mid
    "#525a72", // 8: top cap faint button mark
    "#145cb0", // 9: blue ring dim idle
    "#2aa8fa", // 10: blue ring vivid cyan-blue
    "#88e0ff", // 11: blue ring bright glow
    "#eafcff", // 12: pure white-cyan peak chase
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
    return [ox + (u - v) * 0.88, oy + (u + v) * 0.44 - z, u + v + z * 0.08];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const pulse = t < 32 ? Math.sin((t / 32) * Math.PI) : 0;
    const R = 19.5, H = 31.5;

    // 1. Cylindrical heather-gray woven fabric body
    for (let z = 0; z <= H; z += 0.45) {
      for (let i = 0; i < 180; i++) {
        const a = (i / 180) * TAU;
        const u = Math.cos(a) * R, v = Math.sin(a) * R;
        const [sx, sy, sz] = proj(u, v, z);
        const xi = Math.round(sx), yi = Math.round(sy);
        const nx = (u - v) / (R * 1.414);
        let c = 3;
        if (z < 2.2) c = 6;
        else if (nx > 0.42 || z < 4.5) c = 2;
        else if (nx < -0.18) c = 4;
        if (nx < -0.52 && nx > -0.75) c = 5;
        if (((xi + yi) & 1) === 0 && (xi % 2 === 0) && z >= 2.2) {
          if (c === 4) c = 3;
          else if (c === 3) c = 2;
        }
        // Subtle blue ambient glow bounce on top edge of gray fabric
        if (z > H - 2.6 && pulse > 0.25) c = nx < 0.2 ? 10 : 9;
        dot(xi, yi, sz, c);
      }
    }

    // 2. Top circular matte-charcoal cap disc + spinning cyan-blue LED ring light!
    for (let v = -R; v <= R; v += 0.55) {
      for (let u = -R; u <= R; u += 0.55) {
        const d = Math.hypot(u, v);
        if (d > R) continue;
        const r = d / R;
        let c = 6;
        if (r >= 0.72 && r <= 0.96) {
          const ang = Math.atan2(v, u);
          const diff = Math.cos(ang - ph);
          if (pulse > 0.65 && diff > -0.2) c = 12;
          else if (diff > 0.55) c = 12;
          else if (diff > 0.12) c = 11;
          else if (diff > -0.35 || pulse > 0.45) c = 10;
          else c = 9;
        } else if (r > 0.96) {
          c = u + v < 0 ? 5 : 2;
        } else {
          if (u < -3 && v < -3) c = 7;
          if (r < 0.16) c = 8;
          if (Math.abs(Math.abs(u / R) - 0.36) < 0.06 && Math.abs(v / R) < 0.08) c = 8;
          if (Math.abs(u / R) < 0.06 && Math.abs(Math.abs(v / R) - 0.36) < 0.08) c = 8;
        }
        const [sx, sy, sz] = proj(u, v, H + 0.4);
        dot(Math.round(sx), Math.round(sy), sz + 0.1, c);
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
return smartspeaker_iso;
}
]);
