window.pixelBatch("2961-iso",[
function(){
const testkit_iso = (() => {
  // 検査キット　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#18162c", // 1 K outline
    "#8a9ab8", // 2 body deep
    "#bac8e2", // 3 body shade
    "#e2ecf8", // 4 white casing
    "#ffffff", // 5 pure white
    "#405072", // 6 recessed rim
    "#d6e0ee", // 7 strip pad
    "#1a62cc", // 8 drop deep
    "#36a2f8", // 9 drop mid
    "#8edeff", // 10 drop bright
    "#e83e4a", // 11 red line vivid
    "#f69ea4", // 12 red line faint
    "#94c6f4"  // 13 absorbed blue tint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 40, oy = 46;
  function proj(u, v, z) {
    return [ox + u * 0.86 - v * 0.86, oy + u * 0.43 + v * 0.43 - z, u + v + z * 0.08];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    let lineLvl = 0;
    if (t >= 18 && t < 38) lineLvl = 2;
    else if (t >= 12 && t < 18) lineLvl = 1;
    else if (t >= 38 && t < 44) lineLvl = 1;
    else if (t === 0) lineLvl = 2;

    let soakLvl = 0;
    if (t >= 10 && t < 34) soakLvl = 2;
    else if (t >= 7 && t < 40) soakLvl = 1;

    // Cassette oriented along -u (lower-left) to +u (upper-right) in 2:1 iso
    const U = 27.5, V = 10.5, H = 6.2;
    for (let u = -U; u <= U; u += 0.42) {
      for (let v = -V; v <= V; v += 0.42) {
        const rx = Math.max(0, Math.abs(u) - (U - 5.2));
        const ry = Math.max(0, Math.abs(v) - (V - 5.2));
        const rd = Math.hypot(rx, ry);
        if (rd > 5.2) continue;

        // Visible vertical thickness walls around cassette edges
        const isEdge = rd > 4.2 || u > U - 0.8 || v > V - 0.8;
        if (isEdge) {
          for (let z = 0; z <= H; z += 0.6) {
            const [sx, sy, sz] = proj(u, v, z);
            let col = (u > 12 || z < 1.8) ? 2 : 3;
            if (z > H - 1.1) col = (u + v > 8) ? 3 : 5;
            // Side grip indent ridges near right end
            if (u > 17 && u < 22 && v > V - 1.0 && Math.floor(u + 30) % 2 === 0) col = 2;
            dot3(sx, sy, sz, col);
          }
        }

        // Top white plastic surface with recessed sample well & result slot
        let col = 4;
        if (rd > 3.6) col = (u > 12 || v > 3) ? 3 : 5;
        else if (u < -U + 2.0 || v < -V + 2.0) col = 5;
        // Subtle grip ridges on top right tail
        if (u > 18 && u < 23 && Math.abs(v) < 6.2 && Math.floor(u + 30) % 2 === 0) col = 3;

        // Sample drop well near left end (u = -15, v = 0)
        const dw = Math.hypot(u + 15, v);
        let zTop = H;
        if (dw < 5.8) {
          if (dw > 4.3) col = (u + 15 + v < 0) ? 2 : 5;
          else if (dw > 3.2) { col = 6; zTop = H - 1.0; }
          else {
            zTop = H - 1.8;
            col = soakLvl === 2 ? 9 : soakLvl === 1 ? 13 : 7;
            if (soakLvl >= 1 && dw < 1.9) col = soakLvl === 2 ? 10 : 13;
          }
        }

        // Recessed rectangular result display slot (u: -4..12.5, v: -4.6..4.6)
        if (u >= -4.2 && u <= 13.0 && Math.abs(v) <= 5.0) {
          if (u < -3.0 || u > 11.8 || Math.abs(v) > 3.8) {
            col = (v < 0 || u < -2.6) ? 6 : 5;
          } else {
            zTop = H - 1.5;
            col = 7;
            const soakU = -3.0 + ((t >= 8 && t <= 22) ? (t - 8) * 1.05 : (t > 22 && t < 38 ? 14.8 : 0));
            if (soakLvl > 0 && u < soakU && u >= -2.9) col = 13;
            // Crisp emerging red test line
            if (u >= 4.2 && u <= 6.2 && Math.abs(v) <= 3.1) {
              if (lineLvl === 2) col = 11;
              else if (lineLvl === 1) col = 12;
            }
          }
        }

        // Recessed directional arrow notch between well & result slot
        if (u >= -8.0 && u <= -5.5 && Math.abs(v) <= (u + 8.0) * 0.72 && Math.abs(v) <= 1.8) {
          col = 3;
        }
        const [sx, sy, sz] = proj(u, v, zTop);
        dot3(sx, sy, sz + 0.1, col);
      }
    }

    // Blue droplet dropping straight into left sample well (-15, 0)
    const [wellX, wellY, wellZ] = proj(-15, 0, H);
    let dropH = -1;
    if (t >= 1 && t <= 11) {
      const u = (t - 1) / 10;
      dropH = 24 * (1 - u * u);
    } else if (t === 0) {
      dropH = 15;
    }
    if (dropH >= 0) {
      const wx = Math.round(wellX), wy = Math.round(wellY - dropH);
      const wz = wellZ + 4.0;
      dot3(wx, wy - 3, wz, 8);
      dot3(wx, wy - 2, wz, 9);
      dot3(wx - 1, wy - 1, wz, 10); dot3(wx, wy - 1, wz, 5); dot3(wx + 1, wy - 1, wz, 8);
      dot3(wx - 2, wy, wz, 9); dot3(wx - 1, wy, wz, 10); dot3(wx, wy, wz, 5); dot3(wx + 1, wy, wz, 9); dot3(wx + 2, wy, wz, 8);
      dot3(wx - 1, wy + 1, wz, 9); dot3(wx, wy + 1, wz, 8); dot3(wx + 1, wy + 1, wz, 8);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return testkit_iso;
},
function(){
const pulseoximeter_iso = (() => {
  // パルスオキシメーター　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#161428", // 1 K outline
    "#8a98b6", // 2 white deep
    "#bac8e2", // 3 white shade
    "#e4ecf8", // 4 white light
    "#ffffff", // 5 pure white
    "#1a569c", // 6 aqua deep
    "#3698e0", // 7 aqua mid
    "#76cefa", // 8 aqua light
    "#b8ecff", // 9 aqua glint
    "#121626", // 10 dark screen bg
    "#222a42", // 11 rubber mouth pad
    "#92182e", // 12 red wave dim
    "#f43444", // 13 red wave bright
    "#ff9294", // 14 red wave spark
    "#4c5672"  // 15 hinge pin
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulseWave(u) {
    if (u > 0.25 && u < 0.36) return 4.2 * Math.sin(((u - 0.25) / 0.11) * Math.PI);
    if (u >= 0.36 && u < 0.42) return -1.8 * ((u - 0.36) / 0.06);
    if (u >= 0.42 && u < 0.56) return 2.1 * Math.sin(((u - 0.42) / 0.14) * Math.PI);
    if (u > 0.72 && u < 0.84) return 3.2 * Math.sin(((u - 0.72) / 0.12) * Math.PI);
    return 0;
  }

  const ox = 40, oy = 44;
  function proj(u, v, z) {
    return [ox + u * 1.00 - v * 1.00, oy + u * 0.50 + v * 0.50 - z * 1.08, u + v + z * 0.06];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const openAmt = 0.5 - 0.5 * Math.cos((t / N) * Math.PI * 2);
    const upperAng = openAmt * 0.18;
    const lowerAng = -openAmt * 0.08;
    const U = 20.5, V = 11.2;

    // 1. Lower white jaw pivoting gently downward around back edge u = -U
    const cosL = Math.cos(lowerAng), sinL = Math.sin(lowerAng);
    function loProj(u, v, z) {
      const du = u + U;
      return proj(-U + du * cosL - z * sinL, v, du * sinL + z * cosL);
    }
    for (let u = -U; u <= U; u += 0.45) {
      for (let v = -V; v <= V; v += 0.45) {
        const rx = Math.max(0, Math.abs(u) - (U - 3.5));
        const ry = Math.max(0, Math.abs(v) - (V - 3.5));
        if (Math.hypot(rx, ry) > 3.5) continue;
        // Bottom-side white jaw shell + dark rubber cushion top
        const [tx, ty, tz] = loProj(u, v, -1.0);
        dot3(tx, ty, tz, (Math.abs(v) < 7.8 && u > -8) ? 11 : 4);
        if (Math.hypot(rx, ry) > 2.6 || u > U - 0.9 || v > V - 0.9) {
          for (let z = -9.5; z <= -1.0; z += 0.55) {
            const [sx, sy, sz] = loProj(u, v, z);
            let col = z < -7.5 ? 2 : z < -5.0 ? 3 : 4;
            if (u > U - 1.2) col = z < -5.5 ? 2 : 3;
            if (z >= -6.2 && z <= -3.0 && u > -10 && u < 16) col = z < -5.0 ? 6 : 7;
            dot3(sx, sy, sz, col);
          }
        }
      }
    }

    // Back metallic hinge joint pin
    for (let v = -V - 0.8; v <= V + 0.8; v += 0.5) {
      const [sx, sy, sz] = proj(-U + 1.5, v, -0.5);
      dot3(sx, sy, sz + 0.4, Math.abs(v) > V ? 15 : 3);
    }

    // 2. Upper aqua-blue/white clip jaw pivoting gently upward around u = -U
    const cosU = Math.cos(upperAng), sinU = Math.sin(upperAng);
    function upProj(u, v, z) {
      const du = u + U;
      return proj(-U + du * cosU - z * sinU, v, du * sinU + z * cosU);
    }
    const spanU = 22.0;
    const headIdx = (Math.floor((t / N) * spanU) + 10) % spanU;
    for (let u = -U; u <= U; u += 0.45) {
      for (let v = -V; v <= V; v += 0.45) {
        const rx = Math.max(0, Math.abs(u) - (U - 3.8));
        const ry = Math.max(0, Math.abs(v) - (V - 3.8));
        if (Math.hypot(rx, ry) > 3.8) continue;

        // Upper rounded aqua-blue shell top surface + dark OLED screen
        const domeLift = 1.6 * (1 - Math.pow(v / V, 2));
        const [sx, sy, sz] = upProj(u, v, 9.0 + domeLift);
        let col = 8;
        if (v < -6.5) col = 9;
        else if (u > 14 || v > 7.5) col = 7;
        // Glossy sheen rim on blue hood
        if (v >= -8.0 && v <= -6.0 && u >= -13 && u <= 4) col = 5;
        // Small circular white power button near front-right end
        const bd = Math.hypot(u - 13.5, v);
        if (bd < 2.8) col = bd < 1.5 ? 5 : 2;
        // Recessed OLED dark display pane on top surface
        if (u >= -14.0 && u <= 8.5 && Math.abs(v) <= 6.8) {
          if (u < -13.0 || u > 7.5 || Math.abs(v) > 5.8) col = 1;
          else {
            col = 10;
            const i = u + 13.0;
            const un = i / spanU;
            const wV = -pulseWave(un);
            const wV2 = -pulseWave((i + 0.5) / spanU);
            const wLo = Math.min(wV, wV2) - 0.8;
            const wHi = Math.max(wV, wV2) + 0.8;
            if (v >= wLo && v <= wHi) {
              const dist = (headIdx - i + spanU) % spanU;
              if (dist <= 2.4) col = 14;
              else if (dist <= 9.0) col = 13;
              else if (dist <= 17.5) col = 12;
            }
          }
        }
        dot3(sx, sy, sz + 0.15, col);

        // Upper jaw vertical sides (aqua upper half, white lower rim + rubber mouth grip)
        if (Math.hypot(rx, ry) > 2.8 || u > U - 0.9 || v > V - 0.9) {
          for (let z = 1.0; z <= 9.0 + domeLift; z += 0.55) {
            const [wx, wy, wz] = upProj(u, v, z);
            let wc = z > 5.0 ? (u > U - 1.4 ? 6 : 7) : (z < 2.2 ? 2 : 4);
            if (z < 2.8 && u > -7 && u < 16 && v > V - 1.5) wc = 11;
            dot3(wx, wy, wz, wc);
          }
        }
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pulseoximeter_iso;
},
function(){
const defibrillator_iso = (() => {
  // AED装置　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#1c121c", // 1 K outline
    "#983e10", // 2 orange deep
    "#d66618", // 3 orange shade
    "#f89224", // 4 orange vivid
    "#ffc65c", // 5 orange hi
    "#126c3e", // 6 green badge deep
    "#26c462", // 7 green heart vivid
    "#8affa8", // 8 green bright glow
    "#ffffff", // 9 pure white pad
    "#dae4f4", // 10 pad shade
    "#92a0be", // 11 pad edge deep
    "#34384a", // 12 dark cable / slot
    "#5e6680", // 13 cable glint
    "#fff6a4"  // 14 bolt bright spark
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 36, oy = 48;
  function proj(u, v, z) {
    return [ox + u * 0.85 - v * 0.85, oy + u * 0.425 + v * 0.425 - z, u + v + z * 0.05];
  }

  const heartBolt = [
    "..gggg...gggg..",
    ".gGGGGg.gGGGGg.",
    "gGGWGGgggGGGGGg",
    "gGGGGGGbGGGGGGg",
    "gGGGGGbBGGGGGGg",
    ".gGGGbBBBGGGGg.",
    "..gGggBBGGGGg..",
    "...gGGbBGGGg...",
    "....gGbBGGg....",
    ".....gGGGg.....",
    "......gGg......",
    ".......g......."
  ];

  function seg3(u0, v0, z0, u1, v1, z1, r) {
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const [sx, sy, sz] = proj(u0 + (u1 - u0) * k, v0 + (v1 - v0) * k, z0 + (z1 - z0) * k);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.hypot(dx, dy) <= r + 0.1) dot3(sx + dx, sy + dy, sz + 0.2, dx < 0 && dy < 0 ? 13 : 12);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const glow = Math.cos(phase) > 0.0;
    const sway = Math.sin(phase) * 2.1;
    const sway2 = Math.sin(phase + 0.8) * 2.1;

    // 1. Two swaying dark electrode cables + white square electrode pads resting beside unit
    const c1 = [[12, -2, 6], [19, -4 + sway * 0.6, 3], [24, -7 + sway * 0.4, -4], [25, -10, -10]];
    for (let i = 0; i < c1.length - 1; i++) seg3(c1[i][0], c1[i][1], c1[i][2], c1[i + 1][0], c1[i + 1][1], c1[i + 1][2], 1.1);
    const c2 = [[12, 5, -4], [19, 8 + sway2 * 0.6, -7], [24, 10 + sway2 * 0.4, -10], [27, 9, -11]];
    for (let i = 0; i < c2.length - 1; i++) seg3(c2[i][0], c2[i][1], c2[i][2], c2[i + 1][0], c2[i + 1][1], c2[i + 1][2], 1.1);

    function drawPad(pu, pv, pz) {
      for (let du = -6.2; du <= 6.2; du += 0.45) {
        for (let dv = -6.2; dv <= 6.2; dv += 0.45) {
          const rx = Math.max(0, Math.abs(du) - 4.2);
          const ry = Math.max(0, Math.abs(dv) - 4.2);
          if (Math.hypot(rx, ry) > 2.0) continue;
          const [sx, sy, sz] = proj(pu + du, pv + dv, pz);
          let col = 9;
          if (Math.hypot(rx, ry) > 1.2) col = (du + dv > 0) ? 11 : 10;
          else if (Math.abs(du) < 3.4 && Math.abs(dv) < 3.4) {
            col = (Math.abs(du) < 1.0 && Math.abs(dv) < 1.0) ? 13 : (Math.abs(du) > 2.6 || Math.abs(dv) > 2.6) ? 10 : 9;
          }
          dot3(sx, sy, sz + 0.15, col);
          if (du > 5.0 || dv > 5.0) {
            const [bx, by, bz] = proj(pu + du, pv + dv, pz - 1.8);
            dot3(bx, by, bz, 11);
          }
        }
      }
    }
    drawPad(26, -12 + sway * 0.25, -10);
    drawPad(29, 7 + sway2 * 0.25, -10.5);

    // 2. Main chunky orange 3D AED housing (u: -14..12, v: -9..9, z: -13..20)
    const U0 = -14, U1 = 12, V0 = -9, V1 = 9, Z0 = -13, Z1 = 20;
    // Top face (z = Z1)
    for (let u = U0; u <= U1; u += 0.45) {
      for (let v = V0; v <= V1; v += 0.45) {
        const [sx, sy, sz] = proj(u, v, Z1);
        let col = 5;
        if (u > U1 - 2 || v > V1 - 1.5) col = 4;
        // Glowing green status dot on top-right shoulder
        if (u > 5 && u < 9.5 && v > 3 && v < 7.2) col = glow ? 8 : 6;
        dot3(sx, sy, sz + 0.1, col);
      }
    }
    // Right shaded side face (u = U1)
    for (let v = V0; v <= V1; v += 0.45) {
      for (let z = Z0; z <= Z1; z += 0.45) {
        const [sx, sy, sz] = proj(U1, v, z);
        const col = z < Z0 + 3 ? 2 : z > Z1 - 2 ? 4 : 3;
        dot3(sx, sy, sz, col);
      }
    }
    // Front-left display face (v = V1) housing white panel + blinking green heart bolt + shock bar
    for (let u = U0; u <= U1; u += 0.45) {
      for (let z = Z0; z <= Z1; z += 0.45) {
        const [sx, sy, sz] = proj(u, V1, z);
        let col = 4;
        if (z < Z0 + 2.8 || u > U1 - 2.0) col = 3;
        else if (u < U0 + 2.0 || z > Z1 - 2.0) col = 5;
        if (Math.abs(z - 12.5) < 0.7) col = 3;
        // Recessed white emblem panel
        if (u >= -10.5 && u <= 8.5 && z >= -5.5 && z <= 10.5) {
          col = (u < -9.5 || z > 9.5) ? 11 : (u > 7.5 || z < -4.5) ? 10 : 9;
          // Crisp green heart with lightning bolt mapped cleanly on front panel
          const hk = Math.round((u + 1.0) / 1.15 + 7);
          const hr = Math.round(5.5 - (z - 2.8) / 1.12);
          if (hr >= 0 && hr < heartBolt.length && hk >= 0 && hk < heartBolt[hr].length) {
            const ch = heartBolt[hr][hk];
            if (ch === "g") col = glow ? 7 : 6;
            else if (ch === "G") col = glow ? 8 : 7;
            else if (ch === "W") col = 9;
            else if (ch === "b") col = glow ? 9 : 10;
            else if (ch === "B") col = glow ? 14 : 9;
          }
        }
        // Bottom shock button bar
        if (u >= -7.0 && u <= 5.0 && z >= -10.6 && z <= -7.6) {
          col = (Math.abs(z + 9.1) > 1.0 || Math.abs(u + 1.0) > 5.0) ? 12 : (glow ? 5 : 3);
        }
        // Small status dot on front shoulder too
        if (u >= 4.5 && u <= 8.0 && z >= 14.0 && z <= 17.5) col = glow ? 8 : 6;
        dot3(sx, sy, sz, col);
      }
    }

    // 3. Sturdy orange carrying handle arching above top deck
    for (let u = -9.5; u <= 7.5; u += 0.45) {
      const topZ = Z1 + (Math.abs(u + 1.0) < 5.5 ? 9.0 : 9.0 - (Math.abs(u + 1.0) - 5.5) * 2.8);
      const botZ = Math.abs(u + 1.0) < 5.5 ? topZ - 3.0 : Z1;
      for (let v = -2.2; v <= 2.2; v += 0.55) {
        for (let z = botZ; z <= topZ; z += 0.55) {
          const [sx, sy, sz] = proj(u, v, z);
          let col = 4;
          if (z > topZ - 1.1) col = 5;
          else if (v > 0.8 || z < botZ + 0.9) col = 2;
          dot3(sx, sy, sz + 0.25, col);
        }
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return defibrillator_iso;
},
function(){
const medicalchart_iso = (() => {
  // カルテバインダー　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#18162a", // 1 K outline
    "#1c5698", // 2 board deep blue
    "#3692da", // 3 board mid blue
    "#6cc6f8", // 4 board bright blue
    "#b0e8ff", // 5 board glint
    "#b0c0da", // 6 paper shadow
    "#e0eaf8", // 7 paper shade
    "#ffffff", // 8 paper pure white
    "#9a162a", // 9 cross dark red
    "#e42a3a", // 10 cross bright red
    "#ff8082", // 11 cross hi
    "#586684", // 12 clip dark silver
    "#94a4c2", // 13 clip mid silver
    "#d8e6f8", // 14 clip light silver
    "#8ea2c2"  // 15 blank ruled lines
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 40, oy = 42;
  function proj(u, v, z) {
    // Tilted clipboard resting diagonally in 2:1 iso view (top clip at back-left -v)
    return [ox + u * 0.85 - v * 0.85, oy + u * 0.425 + v * 0.425 - z, u + v + z * 0.08];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const curlAmt = 5.5 + 3.8 * Math.cos(phase);
    const shineU = -14 + ((t * 1.1) % 30);

    // 1. Light blue rounded clipboard slab (u: -18..18, v: -22..22)
    const U = 18.0, V = 22.0;
    for (let u = -U; u <= U; u += 0.42) {
      for (let v = -V; v <= V; v += 0.42) {
        const rx = Math.max(0, Math.abs(u) - (U - 2.6));
        const ry = Math.max(0, Math.abs(v) - (V - 2.6));
        if (Math.hypot(rx, ry) > 2.6) continue;
        // Board thickness edge
        if (Math.hypot(rx, ry) > 1.8 || u > U - 0.8 || v > V - 0.8) {
          for (let z = -3.0; z <= 0; z += 0.7) {
            const [sx, sy, sz] = proj(u, v, z);
            dot3(sx, sy, sz, z < -1.6 ? 2 : 3);
          }
        }
        let col = 3;
        if (u > U - 2.0 || v > V - 2.0) col = 2;
        else if (u < -U + 2.0 || v < -V + 2.0) col = 4;
        if (u < -U + 1.2 && v < 4) col = 5;
        // Cast shadow under white sheet
        if (u > -13 && u <= 15.2 && v > -16 && v <= 18.8) {
          if (u > 13.8 || v > 17.5) col = 2;
        }
        const [sx, sy, sz] = proj(u, v, 0);
        dot3(sx, sy, sz + 0.05, col);
      }
    }

    // 2. White chart paper sheet with curling front-right corner
    const pU0 = -14.0, pU1 = 14.0, pV0 = -17.5, pV1 = 17.5;
    for (let u = pU0; u <= pU1; u += 0.42) {
      for (let v = pV0; v <= pV1; v += 0.42) {
        const distCorner = (pU1 - u) + (pV1 - v);
        if (distCorner < curlAmt) continue;
        let col = 8;
        if (distCorner < curlAmt + 1.8) col = 6;
        else if (u > pU1 - 1.2 || v > pV1 - 1.2) col = 7;

        // Faint blank horizontal ruled lines (no text!)
        if (u >= -9.5 && u <= 9.5 && distCorner > curlAmt + 2.5) {
          if (Math.abs(v + 0.5) < 0.55 || Math.abs(v - 4.2) < 0.55 || Math.abs(v - 9.0) < 0.55 || Math.abs(v - 13.5) < 0.55) {
            col = 15;
          }
        }
        // Header blank accent bars next to red cross
        if (u >= 2.5 && u <= 10.5 && (Math.abs(v + 10.5) < 0.85 || (u <= 8.5 && Math.abs(v + 7.2) < 0.75))) {
          col = v < -9 ? 15 : 7;
        }
        // Red cross emblem near upper-left of sheet
        if ((u >= -6.8 && u <= -3.2 && v >= -13.5 && v <= -4.5) ||
            (u >= -9.8 && u <= -0.2 && v >= -10.8 && v <= -7.2)) {
          col = 10;
          if (u < -8.6 || v < -12.3) col = 11;
          else if (u > -1.2 || v > -5.5) col = 9;
        }
        const [sx, sy, sz] = proj(u, v, 0.8);
        dot3(sx, sy, sz + 0.15, col);
      }
    }

    // 3. Curled upturned paper corner triangle rising gently into 3D space
    for (let du = 0; du <= curlAmt; du += 0.45) {
      for (let dv = 0; dv <= curlAmt; dv += 0.45) {
        if (du + dv > curlAmt) continue;
        const frac = (curlAmt - (du + dv)) / Math.max(1, curlAmt);
        const foldU = pU1 - curlAmt + du;
        const foldV = pV1 - curlAmt + dv;
        // Reflect slightly back & lift upward along +z
        const zCurl = 0.9 + frac * 5.2;
        const [sx, sy, sz] = proj(foldU - frac * 1.4, foldV - frac * 1.4, zCurl);
        let col = 7;
        if (du + dv > curlAmt - 0.8) col = 6;
        else if (frac > 0.65) col = 8;
        dot3(sx, sy, sz + 0.4, col);
      }
    }

    // 4. Metallic silver top spring clamp bar + arch loop
    for (let u = -9.5; u <= 9.5; u += 0.42) {
      for (let v = -V + 0.5; v <= -V + 6.5; v += 0.42) {
        for (let z = 0.8; z <= 3.6; z += 0.7) {
          if (z < 3.0 && u < 8.5 && v < -V + 5.6) continue;
          const [sx, sy, sz] = proj(u, v, z);
          let col = 13;
          if (z > 2.9 && v < -V + 2.5) col = 14;
          else if (u > 7.8 || v > -V + 5.2) col = 12;
          const sd = u - shineU;
          if (sd > -1.6 && sd < 1.4) col = 8;
          else if (sd >= 1.4 && sd < 3.4) col = 14;
          dot3(sx, sy, sz + 0.6, col);
        }
      }
    }
    // Small arch wire loop sticking past top edge of clipboard
    for (let u = -4.5; u <= 4.5; u += 0.48) {
      const topV = -V - (Math.abs(u) < 2.8 ? 3.5 : 1.5);
      const [sx, sy, sz] = proj(u, topV, 2.2);
      dot3(sx, sy, sz + 0.7, u < 1 ? 14 : 12);
      dot3(sx, sy + 1, sz + 0.6, 12);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return medicalchart_iso;
},
function(){
const otoscope_iso = (() => {
  // 耳鏡　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#161426", // 1 K outline
    "#485270", // 2 silver deep
    "#7e8cac", // 3 silver mid
    "#b6c4e0", // 4 silver light
    "#e4eeff", // 5 silver hi
    "#ffffff", // 6 pure white
    "#222636", // 7 black funnel deep
    "#3c4258", // 8 black funnel mid
    "#626c86", // 9 black funnel rim glint
    "#ffec88", // 10 exam light yellow
    "#fff8c6", // 11 exam light pale core
    "#e8c044", // 12 exam light rim
    "#1aa85c", // 13 switch green
    "#42c478", // 14 switch hi
    "#60b0e4"  // 15 glass lens ring
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 23, oy = 48, aspect = 0.44;
  function iso(rx, ry, z) {
    return [ox + rx * 1.06, oy + ry * aspect - z * 1.06, ry + z * 0.08];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const beamAmt = 0.5 + 0.5 * Math.cos(phase);
    const beamLen = Math.round(beamAmt * 21);

    // 1. Opaque pulsing pale-yellow exam light cone projecting down-right along iso axis
    if (beamLen > 2) {
      for (let d = 1; d <= beamLen; d++) {
        const half = 2.0 + d * 0.40;
        const bx = 25 + d * 0.94;
        const by = 4.0 - d * 0.24;
        for (let dy = -Math.ceil(half); dy <= Math.ceil(half); dy++) {
          const [sx, sy, sz] = iso(bx, by, 26 + dy);
          if (d > beamLen - 4 && ((Math.round(sx) + Math.round(sy)) & 1)) continue;
          const nd = Math.abs(dy) / Math.max(1, half);
          const col = (nd < 0.42 && d < beamLen - 3) ? 11 : nd > 0.78 ? 12 : 10;
          dot3(sx, sy, sz - 0.5, col);
        }
      }
    }

    // 2. Vertical knurled silver handle tilted slightly ergonomically forward
    for (let z = -15; z <= 22; z += 0.42) {
      const lean = (z + 15) * 0.08;
      const r = z < -11 ? 4.8 : 5.6;
      const knurl = (z > -8 && z < 11 && Math.round(z) % 3 === 0);
      for (let j = 0; j < 64; j++) {
        const a = (j / 64) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.2) continue;
        let col = 3;
        if (c > -0.78 && c < -0.45 && z > -10 && z < 19) col = 6;
        else if (c < -0.3) col = 5;
        else if (c < 0.2) col = knurl ? 3 : 4;
        else if (c > 0.55) col = 2;
        if (z < -11.5 && z > -12.6) col = 2;
        if (knurl && c > 0.0) col = 2;
        const [sx, sy, sz] = iso(lean + c * r, s * r, z);
        dot3(sx, sy, sz, col);
      }
    }
    // Rounded silver bottom cap oval
    for (let rx = -4.6; rx <= 4.6; rx += 0.5) {
      for (let ry = -4.6; ry <= 4.6; ry += 0.5) {
        if (Math.hypot(rx, ry) <= 4.6) {
          const [sx, sy, sz] = iso(rx, ry, -15.2);
          dot3(sx, sy, sz, rx < 0 ? 3 : 2);
        }
      }
    }

    // Power switch collar right under head
    for (let z = 12; z <= 17.5; z += 0.45) {
      for (let j = 0; j < 56; j++) {
        const a = (j / 56) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.15) continue;
        let col = c < -0.3 ? 4 : c > 0.4 ? 2 : 3;
        if (c > 0.65 && s > 0.1) col = beamAmt > 0.35 ? (z > 14.5 ? 14 : 13) : 8;
        const [sx, sy, sz] = iso(2.4 + c * 6.5, s * 6.5, z);
        dot3(sx, sy, sz + 0.5, col);
      }
    }

    // 3. Silver neck mount block connecting handle to conical black speculum
    for (let z = 18; z <= 31; z += 0.45) {
      const r = z > 29 ? 5.8 : 6.6;
      for (let j = 0; j < 64; j++) {
        const a = (j / 64) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        let col = c < -0.3 ? 5 : c > 0.5 || z < 19.5 ? 2 : 4;
        const [sx, sy, sz] = iso(3.2 + c * r, s * r, z);
        dot3(sx, sy, sz + 0.6, col);
      }
    }
    // Rear pale-blue magnifying viewing lens mounted on left side of head
    for (let dy = -4.2; dy <= 4.2; dy += 0.45) {
      for (let dz = -4.2; dz <= 4.2; dz += 0.45) {
        const d = Math.hypot(dy, dz);
        if (d > 4.2) continue;
        const [sx, sy, sz] = iso(-4.4, dy, 26 + dz);
        dot3(sx, sy, sz + 0.8, d > 3.2 ? 4 : (dy < -1 && dz > 1) ? 6 : 15);
      }
    }

    // 4. Black tapered conical speculum funnel pointing rightward along iso axis
    for (let d = 0; d <= 18; d += 0.42) {
      const u = d / 18;
      const r = 7.2 * (1 - u * 0.65);
      const bx = 7.0 + d * 0.94;
      const by = 4.0 * u;
      for (let j = 0; j < 56; j++) {
        const a = (j / 56) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        let col = 8;
        if (s > 0.42) col = 9;
        else if (s < -0.42) col = 7;
        // Silver locking collar base ring
        if (d < 2.8) col = s > 0.3 ? 5 : s < -0.3 ? 2 : 4;
        const [sx, sy, sz] = iso(bx, by + c * r, 26 + s * r);
        dot3(sx, sy, sz + 1.0, col);
      }
    }
    // Glowing bulb aperture inside tip facing right
    for (let dz = -2.2; dz <= 2.2; dz += 0.5) {
      const [sx, sy, sz] = iso(24.5, 4.0, 26 + dz);
      dot3(sx, sy, sz + 2.5, beamAmt > 0.3 ? (Math.abs(dz) < 1 ? 6 : 11) : 8);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return otoscope_iso;
},
function(){
const reflexhammer_iso = (() => {
  // 打腱器　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#181222", // 1 K outline
    "#4c5672", // 2 silver deep
    "#8492b2", // 3 silver mid
    "#bccae4", // 4 silver light
    "#e8f0ff", // 5 silver hi
    "#ffffff", // 6 pure white
    "#801426", // 7 red rubber deep
    "#c22234", // 8 red rubber shade
    "#f03844", // 9 red rubber vivid
    "#ff8684"  // 10 red rubber hi
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function swingAngle(t) {
    const u = t / N;
    if (u < 0.22) return -0.07 * Math.sin((u / 0.22) * Math.PI);
    if (u < 0.40) return 0.28 * Math.pow((u - 0.22) / 0.18, 1.4);
    if (u < 0.65) {
      const k = (u - 0.40) / 0.25;
      return 0.28 * Math.cos(k * Math.PI) * (1 - k * 0.45);
    }
    const k = (u - 0.65) / 0.35;
    return -0.10 * Math.sin(k * Math.PI) * (1 - k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const pivX = 24, pivY = 66;
    const ang = 0.28 + swingAngle(t);
    const cosA = Math.cos(ang), sinA = Math.sin(ang);

    // Map local (lx = forward right, ly = along shaft upward, lz = 3D depth) into iso-tilted 3D space
    function toWorld(lx, ly, lz) {
      const rx = lx * cosA + ly * sinA;
      const ry = lx * sinA - ly * cosA;
      return [pivX + (rx + lz * 0.56) * 1.10, pivY + (ry + lz * 0.30) * 1.10, lz];
    }

    // 1. Long slender tapered silver 3D cylinder handle (ly: 0..45)
    for (let ly = 0; ly <= 45; ly += 0.42) {
      const r = ly < 11 ? 3.2 : 2.5 - (ly / 45) * 0.3;
      for (let j = 0; j < 36; j++) {
        const a = (j / 36) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const [sx, sy, sz] = toWorld(ca * r, ly, sa * r);
        const col = ca < -0.45 && sa > 0 ? 6 : ca < -0.1 ? 5 : ca > 0.5 ? 2 : sa > 0 ? 4 : 3;
        dot3(sx, sy, sz, col);
      }
    }
    // Rounded ball end cap at pivot bottom
    for (let dy = -3.8; dy <= 3.8; dy += 0.5) {
      for (let dx = -3.8; dx <= 3.8; dx += 0.5) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.8) {
          const dz = Math.sqrt(3.8 * 3.8 - d * d);
          const [sx, sy, sz] = toWorld(dx, dy, dz);
          dot3(sx, sy, sz + 0.2, dx < -0.8 && dy > -0.5 ? 6 : dx > 1.5 || dy < -1.5 ? 2 : 4);
        }
      }
    }

    // 2. Silver clamping fork gripping rubber percussion head
    for (let ly = 37; ly <= 44; ly += 0.45) {
      const w = 2.4 + ((ly - 37) / 7) * 3.2;
      for (let lx = -w; lx <= w; lx += 0.48) {
        for (let lz = -5.2; lz <= 5.2; lz += 0.9) {
          if (Math.abs(lz) < 3.4) continue;
          const [sx, sy, sz] = toWorld(lx, ly, lz);
          dot3(sx, sy, sz + 0.4, lx < 0 ? 5 : lx > w - 1.5 ? 2 : 4);
        }
      }
    }

    // 3. Thick 3D extruded red triangular rubber percussion head pointing boldly RIGHT!
    for (let lx = -9; lx <= 24; lx += 0.42) {
      const u = (lx + 9) / 33;
      const halfH = 10.2 * (1 - u * 0.85);
      for (let ly = 44.5 - halfH; ly <= 44.5 + halfH; ly += 0.42) {
        const distY = Math.abs(ly - 44.5);
        const backR = Math.max(0, -6.8 - lx);
        const tipR = Math.max(0, lx - 21.0);
        if (Math.hypot(backR, Math.max(0, distY - (halfH - 2.4))) > 2.4) continue;
        if (Math.hypot(tipR, Math.max(0, distY - 1.4)) > 2.6) continue;
        for (let lz = -4.2; lz <= 4.2; lz += 0.95) {
          const [sx, sy, sz] = toWorld(lx, ly, lz);
          let col = 9;
          if (lz < -2.6) col = 7;
          else if (lz > 2.6) {
            if (ly < 41.5 || lx > 18) col = 7;
            else if (ly < 43.8 || u < 0.14) col = 8;
            else if (ly > 48.2) col = 10;
            if (ly >= 48.0 && ly <= 50.0 && lx >= -4 && lx <= 11) col = 10;
            if (lx >= -2 && lx <= 3 && ly >= 49.0 && ly <= 50.2) col = 6;
          } else {
            col = ly > 44.5 ? 10 : 7;
          }
          dot3(sx, sy, sz, col);
        }
      }
    }

    // Center metallic mounting screw pin on front face of rubber head
    for (let dx = -2.6; dx <= 2.6; dx += 0.45) {
      for (let dy = -2.6; dy <= 2.6; dy += 0.45) {
        if (Math.hypot(dx, dy) <= 2.5) {
          const [sx, sy, sz] = toWorld(dx, 44.5 + dy, 4.7);
          dot3(sx, sy, sz + 0.6, Math.hypot(dx + 0.7, dy - 0.7) < 1.1 ? 6 : 3);
        }
      }
    }

    // Crisp motion speed arcs during forward tap peak
    if (t >= 15 && t <= 23) {
      dot3(64, 24, 10, 5); dot3(66, 27, 10, 6);
      dot3(67, 30, 10, 5); dot3(65, 34, 10, 4);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return reflexhammer_iso;
},
function(){
const surgicalgloves_iso = (() => {
  // 医療用ゴム手袋　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#161830", // 1 K outline
    "#306ca8", // 2 glove deep cyan-blue
    "#58a4e0", // 3 glove mid shade
    "#8ed0f8", // 4 glove pale aqua
    "#c2ecff", // 5 glove bright light
    "#ffffff", // 6 pure white sheen
    "#76b8e8"  // 7 cuff inner shade
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 41, oy = 44;
  function proj(u, v, z) {
    // Softly laid out diagonally in 2:1 iso view (cuffs front-left/bottom, fingers upper-right!)
    return [ox + u * 0.88 - v * 0.62, oy + u * 0.25 + v * 0.48 - z, u * 0.1 + v * 1.1 + z * 0.1];
  }

  function capsule3(u0, v0, z0, u1, v1, z1, r, shineU) {
    const steps = Math.max(8, Math.ceil(Math.hypot(u1 - u0, v1 - v0, z1 - z0) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const mu = u0 + (u1 - u0) * k, mv = v0 + (v1 - v0) * k, mz = z0 + (z1 - z0) * k;
      const [sx, sy, sz] = proj(mu, mv, mz);
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const dz = Math.sqrt(Math.max(0, r * r - d * d));
          let col = 4;
          if (dx > r * 0.42 || dy > r * 0.45) col = 2;
          else if (dx > 0.6 || dy > 1.2) col = 3;
          else if (dx < -r * 0.35 || dy < -r * 0.35) col = 5;
          const sd = (mu + mv * 0.5) - shineU;
          if (sd > -2.0 && sd < 1.2 && col >= 4) col = 6;
          else if (sd >= 1.2 && sd < 3.6 && col === 4) col = 5;
          dot3(sx + dx, sy + dy, sz + dz * 0.45, col);
        }
      }
    }
  }

  function drawGlove(cu, cv, side, curl, shineU) {
    // 1. Rolled flared wrist cuff opening toward +v (front-bottom)
    for (let v = cv + 8; v <= cv + 19; v += 0.5) {
      const hw = 8.8 + (v - (cv + 8)) * 0.14;
      const isBead = v > cv + 17.5;
      for (let u = cu - hw; u <= cu + hw; u += 0.5) {
        const nu = (u - cu) / hw;
        const z = (1 - nu * nu) * (isBead ? 3.8 : 2.6);
        const [sx, sy, sz] = proj(u, v, z);
        let col = 4;
        if (isBead) col = v > cv + 18.2 ? 5 : 2;
        else if (nu > 0.55) col = 2;
        else if (nu > 0.18) col = 3;
        else if (nu < -0.52) col = 5;
        if (Math.abs(v - (cv + 14.5)) < 0.7 && Math.abs(nu) < 0.8) col = 7;
        dot3(sx, sy, sz + 0.1, col);
      }
    }
    // Shaded hollow interior cuff edge
    for (let u = cu - 8; u <= cu + 8; u += 0.6) {
      const [sx, sy, sz] = proj(u, cv + 19, 0.5);
      dot3(sx, sy, sz - 0.1, 2);
    }

    // 2. Plump rounded palm body
    capsule3(cu - 2 * side, cv - 2, 1.5, cu + 1.5 * side, cv + 7, 1.5, 8.6, shineU);
    capsule3(cu + 3.5 * side, cv - 1, 1.5, cu + 3.5 * side, cv + 6, 1.5, 6.0, shineU);

    // 3. Four curling fingertips lifting softly upward & inward
    const fingers = [
      [-6.8, -5, -9.2, -21, 2.7, 1.0],
      [-2.2, -6, -3.0, -25, 2.9, 1.2],
      [2.6,  -6, 3.0,  -26, 3.0, 1.3],
      [7.0,  -4, 8.4,  -21.5, 2.8, 1.0]
    ];
    for (const [bu, bv, tu, tv, r, m] of fingers) {
      const cLift = curl * 7.0 * m;
      const cPull = curl * 3.8 * m;
      const u0 = cu + bu * side, v0 = cv + bv;
      const u1 = cu + tu * side - side * curl * 1.4, v1 = cv + tv + cPull;
      const mu = (u0 + u1) * 0.5, mv = (v0 + v1) * 0.5;
      capsule3(u0, v0, 1.5, mu, mv, 1.8 + cLift * 0.55, r, shineU);
      capsule3(mu, mv, 1.8 + cLift * 0.55, u1, v1, 2.2 + cLift, r * 0.88, shineU);
    }
    // Thumb angled inward toward center
    capsule3(cu + 7.5 * side, cv + 4, 1.5, cu + 13.5 * side - side * curl * 1.4, cv - 5 + curl * 2.4, 2.0 + curl * 4.5, 3.0, shineU);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const curl = 0.5 - 0.5 * Math.cos(phase);
    const shineU = -32 + ((t * 1.8) % 72);

    // Pair of pale-aqua medical gloves laid side-by-side in 2:1 iso
    drawGlove(-15.5, 0, -1, curl, shineU);
    drawGlove(15.5, 3, 1, curl * 0.95, shineU - 8);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return surgicalgloves_iso;
},
function(){
const antiseptic_iso = (() => {
  // 消毒液ボトル　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#18162c", // 1 K outline
    "#8898b6", // 2 white bottle deep
    "#bac8e2", // 3 white bottle shade
    "#e2ecf8", // 4 white bottle main
    "#ffffff", // 5 pure white glint
    "#1a62ae", // 6 aqua band deep
    "#38a6ec", // 7 aqua band mid
    "#84d6fc", // 8 aqua band light
    "#9a182c", // 9 red cross deep
    "#e82a3a", // 10 red cross bright
    "#ff8686", // 11 red cross hi
    "#5280b6", // 12 droplet rim
    "#9edeff"  // 13 droplet cyan
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }

  const cx = 36, oy = 47, aspect = 0.44;
  function iso(rx, ry, z) {
    return [cx + rx, oy + ry * aspect - z, ry + z * 0.05];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const press = pulse(t, 4, 12, 20, 30) * 5.2;
    const headZ = 31 - press;

    // 1. Main rounded cylindrical white sanitizer bottle (z: -21..13)
    const R = 15.2;
    for (let z = -21; z <= 13; z += 0.42) {
      let r = R;
      if (z > 9.0) {
        const u = (z - 9.0) / 4.0;
        r = R - 5.5 * u * u;
      } else if (z < -17.5) {
        const u = (-17.5 - z) / 3.5;
        r = R - 2.6 * u * u;
      }
      for (let j = 0; j < 108; j++) {
        const a = (j / 108) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.2 && z < 9) continue;
        let col = 4;
        if (c > 0.65 || z < -18.5) col = 2;
        else if (c > 0.34 || z < -15.5) col = 3;
        else if (c < -0.58) col = 5;

        // Light-blue wrap-around belly band
        if (z >= -12.0 && z <= 3.5 && s > 0.05) {
          col = (z < -10.8 || z > 2.3 || c > 0.60) ? 6 : c < -0.45 ? 8 : 7;
          if (c > -0.75 && c < -0.55 && z > -10.5 && z < 2.2) col = 5;
          // White front badge housing crisp red cross emblem
          if (Math.abs(c) < 0.44 && z >= -9.8 && z <= 1.2 && s > 0.5) {
            col = (c > 0.38 || z < -9.0) ? 3 : 5;
            if ((Math.abs(c) < 0.11 && z >= -7.8 && z <= -0.8) ||
                (Math.abs(c) < 0.25 && z >= -5.6 && z <= -3.0)) {
              col = (z > -1.8 || c < -0.18) ? 11 : (z < -6.8 || c > 0.18) ? 9 : 10;
            }
          }
        }
        // Subtle vertical white reflection glint
        if (c > -0.78 && c < -0.60 && s > 0.2 && z > -16 && z < 8 && (z < -12 || z > 3.5)) col = 5;
        const [sx, sy, sz] = iso(c * r, s * r, z);
        dot3(sx, sy, sz, col);
      }
    }
    // Rounded white top shoulder rim oval
    for (let rx = -9.6; rx <= 9.6; rx += 0.5) {
      for (let ry = -9.6; ry <= 9.6; ry += 0.5) {
        if (Math.hypot(rx, ry) <= 9.6) {
          const [sx, sy, sz] = iso(rx, ry, 13.2);
          dot3(sx, sy, sz + 0.1, rx < 0 ? 5 : 4);
        }
      }
    }

    // 2. Threaded neck collar (z: 13..19)
    for (let z = 13; z <= 19; z += 0.45) {
      for (let j = 0; j < 64; j++) {
        const a = (j / 64) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.15) continue;
        const col = (Math.abs(z - 15.5) < 0.6 || z > 18.2) ? 3 : c < -0.4 ? 5 : c > 0.5 ? 2 : 4;
        const [sx, sy, sz] = iso(c * 6.5, s * 6.5, z);
        dot3(sx, sy, sz + 0.3, col);
      }
    }

    // 3. Vertical pump stem descending into collar
    for (let z = 19; z <= headZ - 1.5; z += 0.45) {
      for (let j = 0; j < 32; j++) {
        const a = (j / 32) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.1) continue;
        const [sx, sy, sz] = iso(c * 2.8, s * 2.8, z);
        dot3(sx, sy, sz + 0.4, c < -0.3 ? 5 : c > 0.4 ? 2 : 4);
      }
    }

    // 4. Pump cap cylinder & right-pointing curved spout nozzle
    for (let z = headZ - 2.0; z <= headZ + 2.5; z += 0.45) {
      for (let j = 0; j < 64; j++) {
        const a = (j / 64) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.15) continue;
        const col = z < headZ - 1.0 ? 2 : c < -0.4 ? 5 : c > 0.5 ? 3 : 4;
        const [sx, sy, sz] = iso(c * 6.8, s * 6.8, z);
        dot3(sx, sy, sz + 0.6, col);
      }
    }
    for (let rx = -6.8; rx <= 6.8; rx += 0.5) {
      for (let ry = -6.8; ry <= 6.8; ry += 0.5) {
        if (Math.hypot(rx, ry) <= 6.8) {
          const [sx, sy, sz] = iso(rx, ry, headZ + 2.6);
          dot3(sx, sy, sz + 0.8, rx > 2 && ry > 2 ? 4 : 5);
        }
      }
    }
    // Right-pointing pump nozzle spout & downward tip
    for (let u = 4.0; u <= 16.5; u += 0.45) {
      for (let ry = -2.2; ry <= 2.2; ry += 0.55) {
        for (let z = headZ - 1.6; z <= headZ + 1.4; z += 0.6) {
          const bend = u > 12.5 ? (u - 12.5) * 0.95 : 0;
          const [sx, sy, sz] = iso(u, ry, z - bend);
          const col = z > headZ + 0.6 ? 5 : ry > 1.2 || z < headZ - 0.8 ? 2 : 4;
          dot3(sx, sy, sz + 0.9, col);
        }
      }
    }

    // 5. Falling clear cyan-white droplet exiting right nozzle tip
    const dropRx = 16.0;
    if (t >= 7 && t <= 36) {
      let dz;
      if (t < 15) dz = headZ - 6.5 - ((t - 7) / 8) * 3.0;
      else if (t < 30) {
        const u = (t - 15) / 15;
        dz = headZ - 9.5 - u * u * 31;
      } else dz = -17.5;
      if (t < 30) {
        const [dx, dy, dzz] = iso(dropRx, 1.0, Math.max(-16.5, dz));
        dot3(dx, dy - 2, dzz + 2, 12);
        dot3(dx, dy - 1, dzz + 2, 13);
        dot3(dx - 1, dy, dzz + 2, 13); dot3(dx, dy, dzz + 2, 5); dot3(dx + 1, dy, dzz + 2, 12);
        dot3(dx - 1, dy + 1, dzz + 2, 5); dot3(dx, dy + 1, dzz + 2, 13); dot3(dx + 1, dy + 1, dzz + 2, 12);
        dot3(dx, dy + 2, dzz + 2, 12);
      } else if (t < 34) {
        const p = t - 30;
        const [dx, dy, dzz] = iso(dropRx, 1.0, -17.0);
        dot3(dx - p, dy, dzz + 2, 13);
        dot3(dx + p, dy, dzz + 2, 12);
        dot3(dx, dy - 1, dzz + 2, 5);
      }
    } else if (t === 0) {
      const [dx, dy, dzz] = iso(dropRx, 1.0, headZ - 9.0);
      dot3(dx, dy - 1, dzz + 2, 13);
      dot3(dx - 1, dy, dzz + 2, 13); dot3(dx, dy, dzz + 2, 5); dot3(dx + 1, dy, dzz + 2, 12);
      dot3(dx, dy + 1, dzz + 2, 12);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return antiseptic_iso;
},
function(){
const icepack_iso = (() => {
  // 氷のう　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#161830", // 1 K outline
    "#14448a", // 2 bag deep blue
    "#2678ce", // 3 bag mid blue
    "#4eaef2", // 4 bag bright blue
    "#9adcff", // 5 polka dot / light
    "#ffffff", // 6 white cap / frost core
    "#d8e4f6", // 7 cap mid shade
    "#9aaccc", // 8 cap deep shade
    "#88aad4", // 9 collar ring
    "#c0d8f4", // 10 collar bright
    "#7ad6ff"  // 11 cold puff aqua
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const polka = [
    [-0.55, 0.25], [-0.15, 0.0], [0.35, 0.22], [0.68, -0.15],
    [-0.65, -0.30], [-0.20, -0.46], [0.25, -0.36], [0.0, 0.44],
    [-0.42, 0.55], [0.46, 0.52], [0.58, -0.48], [-0.45, -0.58]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const squish = 0.5 - 0.5 * Math.cos(phase);
    const rx = 24.5 + squish * 3.0;
    const rz = 19.0 - squish * 2.5;
    const cx = 40, baseY = 66, aspect = 0.44;
    const centerZ = rz;
    const capZ = rz * 2 - 2.5;

    // 1. Plump pleated 3D cloth ice bag resting cleanly on ground plane
    for (let z = 0; z <= rz * 2.0; z += 0.65) {
      const nz = (z - centerZ) / rz;
      if (Math.abs(nz) > 1.0) continue;
      // Fuller softly flattened bottom curvature
      const shape = nz < -0.2 ? Math.pow(Math.abs(nz), 2.35) : nz * nz;
      const rad = rx * Math.sqrt(Math.max(0, 1 - shape));
      if (rad < 1.0) continue;
      const segs = Math.ceil(rad * 3.8) + 20;
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.2 && z < rz * 1.45) continue;
        let col = 3;
        if (nz < -0.55 || c > 0.62) col = 2;
        else if (c < -0.22 && nz > -0.15) col = 4;
        // Radiating gathered cloth pleats descending from neck collar
        const pleat = Math.sin(a * 11.0);
        if (nz > 0.22 && pleat < -0.58) col = 2;
        else if (nz > 0.22 && pleat > 0.72 && c < 0.45) col = 4;
        // Polka dots wrapped across curved 3D fabric
        for (const [pdx, pdy] of polka) {
          if (Math.hypot(c - pdx, nz - pdy) < 0.125) {
            col = (nz < -0.45 || c > 0.55) ? 5 : 6;
          }
        }
        // Soft glossy highlight near upper-left dome
        if (Math.hypot(c + 0.45, nz - 0.35) < 0.09) col = 6;
        dot3(cx + c * rad, baseY + s * rad * aspect - z, s * rad + z * 0.05, col);
      }
    }

    // 2. Metallic gathered neck ring collar (around capZ)
    for (let z = capZ - 1.5; z <= capZ + 2.5; z += 0.65) {
      const r = 12.6 - ((z - (capZ - 1.5)) / 4.0) * 1.8;
      for (let j = 0; j < 56; j++) {
        const a = (j / 56) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.15) continue;
        const col = z > capZ + 1.5 ? 10 : c < -0.3 ? 6 : c > 0.48 || z < capZ - 0.6 ? 2 : 9;
        dot3(cx + c * r, baseY + s * r * aspect - z, s * r + 3.0, col);
      }
    }

    // 3. Ridged white circular screw cap (side wall + flat oval top disc!)
    const capR = 12.2, topZ = capZ + 10.5;
    for (let z = capZ + 2.5; z <= topZ; z += 0.65) {
      for (let j = 0; j < 64; j++) {
        const a = (j / 64) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.18) continue;
        const ridge = Math.cos(a * 20) > 0.45;
        let col = 6;
        if (z < capZ + 3.6) col = 8;
        else if (c > 0.55) col = ridge ? 8 : 7;
        else if (c > 0.12) col = ridge ? 7 : 6;
        else if (ridge && c > -0.6) col = 7;
        dot3(cx + c * capR, baseY + s * capR * aspect - z, s * capR + 4.0, col);
      }
    }
    for (let dx = -capR; dx <= capR; dx += 0.65) {
      for (let dy = -capR; dy <= capR; dy += 0.65) {
        const d = Math.hypot(dx, dy);
        if (d > capR) continue;
        const col = (d > capR - 1.5 && dy > 0) ? 8 : (dx > 4 && dy > 3) ? 7 : 6;
        dot3(cx + dx, baseY + dy * aspect - topZ, dy + 5.0, col);
      }
    }

    // 4. Two delicate opaque cold-mist frost particles floating up on either side
    function puff(px, py, sz) {
      if (sz <= 0) return;
      dot3(px, py, 40, 6);
      if (sz >= 2) {
        dot3(px - 1, py, 40, 11); dot3(px + 1, py, 40, 11);
        dot3(px, py - 1, 40, 11); dot3(px, py + 1, 40, 11);
      }
      if (sz >= 3) {
        dot3(px - 2, py, 40, 5); dot3(px + 2, py, 40, 5);
        dot3(px, py - 2, 40, 6); dot3(px, py + 2, 40, 5);
      }
    }
    const p1 = t / N, p2 = (t / N + 0.5) % 1;
    const s1 = p1 < 0.2 ? 1 : p1 < 0.55 ? 3 : p1 < 0.8 ? 2 : 0;
    const s2 = p2 < 0.2 ? 1 : p2 < 0.55 ? 3 : p2 < 0.8 ? 2 : 0;
    puff(12 + Math.sin(p1 * 6) * 2, 34 - p1 * 18, s1);
    puff(68 + Math.cos(p2 * 6) * 2, 32 - p2 * 18, s2);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return icepack_iso;
},
function(){
const medicinecup_iso = (() => {
  // 投薬カップ　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#1a162a", // 1 K outline
    "#445680", // 2 plastic deep
    "#7690ba", // 3 plastic mid
    "#accaec", // 4 plastic light
    "#d8ecff", // 5 plastic pale
    "#ffffff", // 6 pure white ticks / glint
    "#ba5216", // 7 orange syrup deep
    "#ea8024", // 8 orange syrup mid
    "#ffb248", // 9 orange syrup light
    "#ffe28e"  // 10 orange meniscus
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const tilt = 0.08 * Math.cos(phase);
    const waveTilt = Math.sin(phase) * 2.5;
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    const cx = 40, cy = 44, aspect = 0.43;

    function plotT(lx, ly, lz, col) {
      const rx = lx * cosT - lz * sinT;
      const rz = lx * sinT + lz * cosT;
      dot3(cx + rx, cy + ly * aspect - rz, ly + rz * 0.05, col);
    }

    const botR = 14.5, topR = 23.0, zBot = -20, zTop = 21;
    const liqBase = -1.5;

    function radAt(z) {
      const u = (z - zBot) / (zTop - zBot);
      return botR + (topR - botR) * u;
    }

    // 1. Thick translucent plastic cup walls + pale orange syrup inside
    for (let z = zBot; z <= zTop; z += 0.40) {
      const r = radAt(z);
      const segs = 136;
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const surfZ = liqBase + waveTilt * c * 0.85;
        if (s < -0.15 && z < liqBase + 1) continue;
        let col;
        if (s < -0.15) {
          col = c < -0.15 ? 4 : 3;
        } else if (z <= surfZ && z > zBot + 1.2) {
          if (c > -0.78 && c < -0.58) col = 6;
          else if (c < -0.38) col = 9;
          else if (c > 0.55 || z < zBot + 4.0) col = 7;
          else col = 8;
        } else {
          if (c > -0.78 && c < -0.56) col = 6;
          else if (c > -0.46 && c < -0.36) col = 5;
          else if (c < -0.42) col = 5;
          else if (c > 0.62) col = 2;
          else if (c > 0.30) col = 3;
          else col = 4;
        }
        // Bottom thick plastic base rim
        if (z <= zBot + 2.0 && s > -0.2) col = c > 0.35 ? 2 : c < -0.3 ? 5 : 3;
        // Fine white graduation tick marks curving on front-right wall (no numbers)
        if (s > 0.42 && c > 0.05 && z >= -13 && z <= 14) {
          const zi = Math.round(z + 13);
          const major = zi % 8 === 0;
          if ((zi % 4 === 0) && Math.abs(z - Math.round(z)) < 0.35 && c < (major ? 0.72 : 0.48)) {
            col = 6;
          }
        }
        plotT(c * r, s * r, z, col);
      }
    }

    // 2. Oval swaying orange syrup meniscus surface inside cup!
    const menR = radAt(liqBase) - 1.5;
    for (let rx = -menR; rx <= menR; rx += 0.46) {
      for (let ry = -menR; ry <= menR; ry += 0.46) {
        const d = Math.hypot(rx, ry);
        if (d > menR) continue;
        const mz = liqBase + waveTilt * (rx / menR) * 0.85;
        const col = d > menR - 2.0 ? 10 : rx < -2 ? 9 : 8;
        plotT(rx, ry, mz, col);
      }
    }

    // 3. Flared upper oval plastic lip rim
    for (let r = topR - 1.4; r <= topR + 1.3; r += 0.42) {
      for (let j = 0; j < 136; j++) {
        const a = (j / 136) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const col = s > 0 ? (c < 0.25 ? 6 : 5) : (c < 0 ? 5 : 3);
        plotT(c * r, s * r, zTop + 0.5, col);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return medicinecup_iso;
}
]);
