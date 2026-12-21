window.pixelBatch("2581-iso",[
function(){
const worldtreeleaf_iso = (() => {
  // 世界樹の葉　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#045740", // 1 green deepest
    "#008f54", // 2 green dark
    "#22c975", // 3 green mid
    "#6cf09b", // 4 green bright
    "#c4ffd6", // 5 green pale
    "#ad531d", // 6 stem brown
    "#ffc523", // 7 vein gold
    "#ffed76", // 8 vein bright
    "#fffbd0", // 9 vein glow
    "#fffefb"  // 10 white glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  // Broad quarter-view angle so full lush heart-shaped emerald leaf & golden veins clearly show!
  const yaw = -0.22, pitch = 0.72;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    const rx = x * cy + y * sy;
    const ry = -x * sy + y * cy;
    return [41 + rx, 41 + ry * sp - z * cp, ry * cp + z * sp];
  }

  function dot3(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) {
      zbuf[i] = z;
      ink[i] = c;
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  function spark(x, y, r, c) {
    for (let i = -r; i <= r; i++) {
      dot3(x + i, y, 90, c);
      dot3(x, y + i, 90, c);
    }
  }

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const flex = Math.sin(t * Math.PI / 24) * 3.0;
    const veinU = ((t + 8) % 48) / 48;

    // Short brown stem angled down-left
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const sx = -29 + u * 10, sy = 25 - u * 9, sz = -6 + u * 5;
      for (let d = -1.8; d <= 1.8; d += 0.65) {
        const p = proj(sx + d * 0.7, sy + d * 0.7, sz);
        dot3(p[0], p[1], p[2], d < 0 ? 7 : 6);
      }
    }

    // Lush broad cupped 3D World Tree leaf opening diagonally lower-left -> upper-right
    const L = 58.0;
    for (let iu = 0; iu <= 120; iu++) {
      const u = iu / 120;
      const env = Math.sin(Math.pow(u, 0.66) * Math.PI) * (1 - u * 0.08);
      const maxW = 28.0 * env;
      for (let iv = -48; iv <= 48; iv++) {
        const v = iv / 48;
        const w = v * maxW;
        const cup = Math.abs(v) * 5.2;
        const arch = Math.sin(u * Math.PI) * 5.5 + u * u * flex;
        const lx = -20 + u * L * 0.74 + w * 0.66;
        const ly = 18 - u * L * 0.66 + w * 0.74;
        const lz = -1 + u * 11.0 + arch + cup - Math.abs(v) * 2.2;
        const p = proj(lx, ly, lz);

        // Glowing golden midrib & graceful branching lateral veins
        const centerVein = Math.abs(v) < (0.08 - u * 0.035);
        const branchWave = ((u * 4.2) % 1) * 0.9;
        const sideBranch = Math.abs(Math.abs(v) - branchWave) < 0.085 && u > 0.14 && u < 0.85 && Math.abs(v) > 0.09;
        const isVein = centerVein || sideBranch;

        let c;
        if (isVein) {
          const dv = Math.abs(u - veinU);
          c = dv < 0.09 ? 10 : (dv < 0.2 ? 9 : (centerVein ? 8 : 7));
        } else {
          const l = -v * 0.50 + (1 - u) * 0.20 + Math.sin(u * Math.PI) * 0.3;
          if (l > 0.56) c = 5;
          else if (l > 0.22) c = 4;
          else if (l > -0.10) c = 3;
          else if (l > -0.42) c = 2;
          else c = 1;
        }
        dot3(p[0], p[1], p[2], c);
        if (Math.abs(v) > 0.93) {
          for (let h = 1; h <= 3; h++) {
            const pu = proj(lx, ly, lz - h * 1.1);
            dot3(pu[0], pu[1], pu[2], 1);
          }
        }
      }
    }

    const spVal = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 26, 31, 33, 38);
    if (spVal > 0.2) {
      const tip = proj(-20 + L * 0.74, 18 - L * 0.66, 10 + flex);
      spark(Math.round(tip[0]), Math.round(tip[1]), Math.round(2.5 * spVal), 10);
    }

    // 1px dark silhouette outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const c = ink[i] >= 0 ? ink[i] :
          (ink[i - 1] >= 0 || ink[i + 1] >= 0 || ink[i - size] >= 0 || ink[i + size] >= 0 ? 0 : -1);
        if (c >= 0) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return worldtreeleaf_iso;
},
function(){
const moonstone_iso = (() => {
  // 月長石　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#5b668c", // 1 milky deep
    "#8996ba", // 2 milky dark
    "#c3cde6", // 3 milky mid
    "#e6ecf7", // 4 milky light
    "#fffefb", // 5 white pure
    "#85daff", // 6 moon glow outer
    "#99f4ff", // 7 moon glow mid
    "#d4f5ff", // 8 moon glow light
    "#e0ffff"  // 9 moon glow bright
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.38, pitch = 0.50;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    const rx = x * cy + y * sy;
    const ry = -x * sy + y * cy;
    return [40 + rx, 41 + ry * sp - z * cp, ry * cp + z * sp];
  }

  function dot3(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) {
      zbuf[i] = z;
      ink[i] = c;
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  function spark(x, y, r, c) {
    for (let i = -r; i <= r; i++) {
      dot3(x + i, y, 90, c);
      dot3(x, y + i, 90, c);
    }
  }

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const bandX = Math.sin(t * Math.PI / 24) * 0.42;

    // Smooth plump polished milky-white oval cabochon ellipsoid (bold scale)
    const Rx = 28.5, Ry = 34.5, Rz = 22.8;
    for (let lat = -1.35; lat <= 1.56; lat += 0.030) {
      const cl = Math.cos(lat), sl = Math.sin(lat);
      const segs = Math.max(16, Math.ceil(Ry * cl * 6.4));
      for (let j = 0; j < segs; j++) {
        const lon = (j / segs) * Math.PI * 2;
        const nx = Math.sin(lon) * cl;
        const ny = Math.cos(lon) * cl;
        const nz = sl;
        // Flat polished base slightly tucked underneath
        const flatten = nz < -0.4 ? -0.4 - (nz + 0.4) * 0.35 : nz;
        const px = nx * Rx, py = ny * Ry, pz = flatten * Rz;
        const p = proj(px, py, pz);

        const l = nx * -0.46 + ny * 0.36 + nz * 0.80;
        let c;
        if (l > 0.72) c = 5;
        else if (l > 0.42) c = 4;
        else if (l > 0.08) c = 3;
        else if (l > -0.28) c = 2;
        else c = 1;

        // Adularescence blue-white moonlight shimmer gliding smoothly across upper dome
        if (nz > -0.15) {
          const d = Math.abs((nx - bandX) + ny * 0.25);
          if (d < 0.14) c = 5;
          else if (d < 0.28) c = 7;
          else if (d < 0.44) c = 6;
          else if (d < 0.56 && (j + Math.round(lat * 30)) % 2 === 0) c = 8;
        }
        dot3(p[0], p[1], p[2], c);
      }
    }

    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 10, 16, 18, 24);
    if (s1 > 0.2) {
      const gp = proj(-10, -8, 17);
      spark(Math.round(gp[0]), Math.round(gp[1]), Math.round(2.5 * s1), 5);
    }

    // 1px dark silhouette outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const c = ink[i] >= 0 ? ink[i] :
          (ink[i - 1] >= 0 || ink[i + 1] >= 0 || ink[i - size] >= 0 || ink[i + size] >= 0 ? 0 : -1);
        if (c >= 0) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return moonstone_iso;
},
function(){
const sunstone_iso = (() => {
  // 太陽石　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#8a2414", // 1 deep ember
    "#c94716", // 2 orange deep
    "#f5761a", // 3 orange bright
    "#ffaa2e", // 4 amber
    "#ffc523", // 5 gold
    "#ffed76", // 6 gold light
    "#fffbd0", // 7 core pale
    "#fffefb"  // 8 white sparkle
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.35, pitch = 0.48;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    const rx = x * cy + y * sy;
    const ry = -x * sy + y * cy;
    return [40 + rx, 40 + ry * sp - z * cp, ry * cp + z * sp];
  }

  function dot3(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) {
      zbuf[i] = z;
      ink[i] = c;
    }
  }

  function spark(x, y, r, c) {
    for (let i = -r; i <= r; i++) {
      dot3(x + i, y, 90, c);
      dot3(x, y + i, 90, c);
    }
  }

  const flecks = [
    [-11, 14, 12], [6, 17, 13], [14, 11, 3], [-15, 11, -3],
    [-4, 21, -7], [10, 15, -8], [-2, 11, 18], [16, 4, 10]
  ];

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const glow = 0.5 + 0.5 * Math.sin((t + 6) * Math.PI / 24);

    // Smooth plump glowing amber-gold solar cabochon orb
    const R = 29.0;
    for (let lat = -1.48; lat <= 1.56; lat += 0.032) {
      const cl = Math.cos(lat), sl = Math.sin(lat);
      const segs = Math.max(16, Math.ceil(R * cl * 6.2));
      for (let j = 0; j < segs; j++) {
        const lon = (j / segs) * Math.PI * 2;
        const nx = Math.sin(lon) * cl;
        const ny = Math.cos(lon) * cl;
        const nz = sl;
        const flatten = nz < -0.58 ? -0.58 - (nz + 0.58) * 0.45 : nz;
        const p = proj(nx * R, ny * R, flatten * R * 0.90);

        // Warm spherical shading + pulsing inner solar core
        const l = nx * -0.45 + ny * 0.40 + nz * 0.78;
        const distCenter = Math.hypot(p[0] - 39, p[1] - 39) / (8.5 + glow * 5.2);
        let c;
        if (distCenter < 0.42) c = 7;
        else if (distCenter < 0.78) c = 6;
        else if (distCenter < 1.12) c = 5;
        else if (l > 0.55) c = 4;
        else if (l > 0.16) c = 3;
        else if (l > -0.24) c = 2;
        else c = 1;
        // Glossy curved upper-left highlight arc
        if (nx < -0.28 && nx > -0.58 && ny > 0.15 && nz > 0.42 && nz < 0.76) c = 8;
        dot3(p[0], p[1], p[2], c);
      }
    }

    // Sequential sparkling golden fire flecks inside the stone
    for (let i = 0; i < flecks.length; i++) {
      const [fx, fy, fz] = flecks[i];
      const k = (t + i * 6) % 48;
      if (k < 10) {
        const sp = proj(fx, fy, fz);
        spark(Math.round(sp[0]), Math.round(sp[1]), k >= 3 && k <= 6 ? 2 : 1, 8);
      }
    }

    // 1px dark silhouette outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const c = ink[i] >= 0 ? ink[i] :
          (ink[i - 1] >= 0 || ink[i + 1] >= 0 || ink[i - size] >= 0 || ink[i + size] >= 0 ? 0 : -1);
        if (c >= 0) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sunstone_iso;
},
function(){
const circuitcell_iso = (() => {
  // 量子チップ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#161730", // 1 pcb darkest
    "#22284f", // 2 pcb dark
    "#323f75", // 3 pcb top
    "#241c38", // 4 edge shadow
    "#d97a12", // 5 gold dark
    "#ffc523", // 6 gold mid
    "#ffed76", // 7 gold bright
    "#fffbd0", // 8 gold pulse
    "#35314e", // 9 housing dark
    "#abc4e5", // 10 housing silver
    "#38dcf5", // 11 core cyan
    "#99f4ff", // 12 core bright
    "#e0ffff", // 13 core pale
    "#fffefb"  // 14 white pulse
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.35, pitch = 0.72;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    const rx = x * cy + y * sy;
    const ry = -x * sy + y * cy;
    return [41 + rx, 40 + ry * sp - z * cp, ry * cp + z * sp];
  }

  function dot3(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) {
      zbuf[i] = z;
      ink[i] = c;
    }
  }

  const R = 31.5;
  function inHex(x, y) {
    const ax = Math.abs(x), ay = Math.abs(y);
    return ay <= R * 0.866 && (ax * 0.866 + ay * 0.5) <= R * 0.866;
  }

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const pulseR = ((t * 1.1) % 28);
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);

    // 1. Thick extruded deep-navy hexagonal circuit board substrate
    for (let x = -32; x <= 32; x += 0.55) {
      for (let y = -28; y <= 28; y += 0.55) {
        if (!inHex(x, y)) continue;
        const rim = !inHex(x + 0.9, y) || !inHex(x - 0.9, y) || !inHex(x, y + 0.9) || !inHex(x, y - 0.9);
        const p = proj(x, y, 3.0);
        let c = x + y < -8 ? 3 : (x + y < 14 ? 2 : 1);
        if (rim) c = x < 0 && y < 0 ? 10 : 5;
        // 6 radial golden circuit traces radiating from chip core outward to hex corners
        const ang = Math.atan2(y, x);
        const dist = Math.hypot(x, y);
        const spoke = Math.abs(Math.sin(ang * 3)) < 0.08 && dist > 10 && dist < 24;
        const pad = Math.abs(dist - 23.2) < 2.2 && Math.abs(Math.sin(ang * 3)) < 0.22;
        if (spoke || pad) {
          const dp = Math.abs(dist - pulseR);
          c = dp < 2.8 ? 14 : (dp < 5.0 ? 8 : (pad ? 7 : 6));
        }
        dot3(p[0], p[1], p[2], c);
        if (rim) {
          for (let h = 1; h <= 9; h++) {
            const ps = proj(x, y, 3.0 - h * 0.95);
            dot3(ps[0], ps[1], ps[2], h > 6 ? 4 : (y > 10 ? 1 : 2));
          }
        }
      }
    }

    // 2. Raised silver-beveled square central quantum core socket + glowing cyan heart
    for (let x = -11.5; x <= 11.5; x += 0.55) {
      for (let y = -11.5; y <= 11.5; y += 0.55) {
        const ax = Math.abs(x), ay = Math.abs(y);
        const isWall = ax > 10.6 || ay > 10.6;
        const p = proj(x, y, 6.2);
        let c;
        if (ax > 7.8 || ay > 7.8) {
          c = x + y < -2 ? 10 : 9;
        } else if (ax > 4.2 || ay > 4.2) {
          c = glow > 0.5 ? 12 : 11;
        } else {
          c = glow > 0.6 ? 14 : 13;
        }
        dot3(p[0], p[1], p[2], c);
        if (isWall) {
          for (let z = 3.0; z <= 6.2; z += 0.8) {
            const ps = proj(x, y, z);
            dot3(ps[0], ps[1], ps[2], x < 0 ? 10 : 9);
          }
        }
      }
    }

    // 1px dark silhouette outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const c = ink[i] >= 0 ? ink[i] :
          (ink[i - 1] >= 0 || ink[i + 1] >= 0 || ink[i - size] >= 0 || ink[i + size] >= 0 ? 0 : -1);
        if (c >= 0) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return circuitcell_iso;
},
function(){
const titaniumalloy_iso = (() => {
  // チタン合金板　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#2e3c59", // 1 alloy darkest
    "#4b6287", // 2 alloy dark
    "#7695bd", // 3 alloy mid
    "#abc4e5", // 4 alloy light
    "#b1cde8", // 5 alloy sheen
    "#e2f2ff", // 6 alloy bright
    "#fffefb"  // 7 white glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) {
      zbuf[i] = z;
      ink[i] = c;
    }
  }

  function hexDist(x, y) {
    const sx = 9.0, sy = 7.8;
    const gy = Math.round(y / sy);
    const gx = Math.round((x - (gy & 1 ? sx * 0.5 : 0)) / sx);
    const cx = gx * sx + (gy & 1 ? sx * 0.5 : 0);
    const cy0 = gy * sy;
    const dx = Math.abs(x - cx), dy = Math.abs(y - cy0);
    return Math.max(dx * 0.866 + dy * 0.5, dy) / 4.2;
  }

  const hx = 24.5, hy = 23.5, hz = 4.6;
  const holes = [[-17.5, -16.5], [17.5, -16.5], [17.5, 16.5], [-17.5, 16.5]];

  function insidePlate(x, y) {
    if (Math.abs(x) > hx || Math.abs(y) > hy) return false;
    if (Math.abs(x) + Math.abs(y) > hx + hy - 6.0) return false;
    for (const [bx, by] of holes) {
      if (Math.hypot(x - bx, y - by) < 2.9) return false;
    }
    return true;
  }

  // Precompute geometry samples once during init for ultra-fast frames!
  const pts = [];
  for (let x = -hx; x <= hx; x += 0.72) {
    for (let y = -hy; y <= hy; y += 0.72) {
      if (!insidePlate(x, y)) continue;
      const edge = !insidePlate(x + 1.0, y) || !insidePlate(x - 1.0, y) ||
                   !insidePlate(x, y + 1.0) || !insidePlate(x, y - 1.0);
      const hd = hexDist(x, y);
      const bevel = Math.abs(x) > hx - 2.2 || Math.abs(y) > hy - 2.2;
      let c;
      if (bevel) c = x + y < 0 ? 6 : 2;
      else if (hd > 0.86) c = 2;
      else if (hd > 0.72) c = 5;
      else c = x + y < -10 ? 5 : (x + y < 12 ? 4 : 3);
      pts.push(x, y, hz, c, hd <= 0.86 ? 1 : 0);
      if (edge) {
        for (let iz = 1; iz <= 6; iz++) {
          const z = hz - (iz / 6) * (hz * 2);
          pts.push(x, y, z, iz > 4 ? 1 : (y > 10 ? 2 : 3), 0);
        }
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  function spark(x, y, r, c) {
    for (let i = -r; i <= r; i++) {
      dot3(x + i, y, 90, c);
      dot3(x, y + i, 90, c);
    }
  }

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const tilt = Math.sin(t * Math.PI / 24) * 0.08;
    const yaw = -0.62 + tilt, pitch = 0.62;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const sweep = -28 + ((t + 10) % 48) / 48 * 76;

    for (let i = 0; i < pts.length; i += 5) {
      const x = pts[i], y = pts[i + 1], z = pts[i + 2];
      let c = pts[i + 3];
      if (pts[i + 4]) {
        const sd = Math.abs((x + y * 0.7) - sweep);
        if (sd < 4.8) c = sd < 1.8 ? 7 : 6;
      }
      const rx = x * cy + y * sy;
      const ry = -x * sy + y * cy;
      dot3(41 + rx, 40 + ry * sp - z * cp, ry * cp + z * sp, c);
    }

    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 18, 23, 24, 30);
    if (s1 > 0.2) {
      const x = -15, y = -18, z = hz;
      const rx = x * cy + y * sy;
      const ry = -x * sy + y * cy;
      spark(Math.round(41 + rx), Math.round(40 + ry * sp - z * cp), Math.round(2.5 * s1), 7);
    }

    // 1px dark silhouette outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const c = ink[i] >= 0 ? ink[i] :
          (ink[i - 1] >= 0 || ink[i + 1] >= 0 || ink[i - size] >= 0 || ink[i + size] >= 0 ? 0 : -1);
        if (c >= 0) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return titaniumalloy_iso;
},
function(){
const rubyring_iso = (() => {
  // ルビーの指輪　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#883b20", // 1 gold deepest
    "#ad531d", // 2 gold dark
    "#d97a12", // 3 gold mid
    "#f79f2a", // 4 gold warm
    "#ffc523", // 5 gold bright
    "#ffed76", // 6 gold light
    "#fffbd0", // 7 gold pale
    "#4d0f24", // 8 ruby deepest
    "#7a1536", // 9 ruby dark
    "#bd1734", // 10 ruby mid
    "#f33743", // 11 ruby bright
    "#ff7f7d", // 12 ruby light
    "#fffefb"  // 13 white glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) {
      zbuf[i] = z;
      ink[i] = c;
    }
  }

  function gold(nx, ny, nz) {
    const l = nx * -0.45 + ny * 0.4 + nz * 0.8;
    if (l > 0.72) return 7;
    if (l > 0.44) return 6;
    if (l > 0.14) return 5;
    if (l > -0.14) return 4;
    if (l > -0.42) return 3;
    if (l > -0.68) return 2;
    return 1;
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  function spark(x, y, r, c) {
    for (let i = -r; i <= r; i++) {
      dot3(x + i, y, 90, c);
      dot3(x, y + i, 90, c);
    }
  }

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const tilt = Math.sin(t * Math.PI / 24) * 0.12;
    const yaw = -0.42 + tilt, pitch = 0.48;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    function proj(x, y, z) {
      const rx = x * cy + y * sy;
      const ry = -x * sy + y * cy;
      return [41 + rx, 45 + ry * sp - z * cp, ry * cp + z * sp];
    }

    // 1. Standing 3D torus gold band (axis along y, slightly wider near crown top)
    const R = 21.0;
    for (let ia = 0; ia < 140; ia++) {
      const a = (ia / 140) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const rTube = 3.8 + Math.max(0, sa) * 1.4;
      const wBand = 5.4 + Math.max(0, sa) * 2.0;
      for (let ib = 0; ib < 28; ib++) {
        const b = (ib / 28) * Math.PI * 2;
        const cb = Math.cos(b), sb = Math.sin(b);
        const rr = R + cb * rTube;
        const px = ca * rr;
        const py = sb * wBand;
        const pz = sa * rr;
        const p = proj(px, py, pz);
        dot3(p[0], p[1], p[2], gold(ca * cb, sb, sa * cb));
      }
    }

    // 2. Square prong-set crimson ruby gemstone atop ring crown (z = +24)
    const gz = 26.5;
    for (let x = -8.6; x <= 8.6; x += 0.5) {
      for (let y = -8.0; y <= 8.0; y += 0.5) {
        const ax = Math.abs(x), ay = Math.abs(y);
        const bevel = ax > 5.0 || ay > 4.6;
        const h = bevel ? 6.5 - Math.max(ax - 5.0, ay - 4.6) * 0.9 : 6.8;
        const p = proj(x, y, gz + h);
        let c;
        if (!bevel) {
          c = x + y < -2.2 ? 12 : (x + y < 2.2 ? 11 : 10);
          if (x < -1.8 && y < -1.4 && ax < 4.0) c = 13;
        } else {
          c = x < 0 && y < 0 ? 12 : (y > 4 ? 8 : (x > 4 ? 9 : 10));
        }
        dot3(p[0], p[1], p[2], c);
        // Side pavilion tapering into gold basket
        if (ax > 7.8 || ay > 7.2) {
          for (let iz = 0; iz <= 9; iz++) {
            const v = iz / 9;
            const ps = proj(x * (1 - v * 0.35), y * (1 - v * 0.35), gz + 3.2 - v * 6.4);
            dot3(ps[0], ps[1], ps[2], v > 0.5 ? 2 : (x < 0 ? 10 : 8));
          }
        }
      }
    }
    // 4 delicate golden prongs cradling the corners of the square ruby
    for (const [px0, py0] of [[-8.6, -8.0], [8.6, -8.0], [8.6, 8.0], [-8.6, 8.0]]) {
      for (let z = gz - 3.5; z <= gz + 5.8; z += 0.65) {
        for (let d = -1.2; d <= 1.2; d += 0.6) {
          const p = proj(px0 * 0.98 + d, py0 * 0.98, z);
          dot3(p[0], p[1], p[2] + 0.8, z > gz + 3.0 ? 7 : 5);
        }
      }
    }

    // Showcase sparkles on ruby & lower band
    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 6, 12, 14, 20);
    if (s1 > 0.2) {
      const gp = proj(-6.2, -5.5, gz + 6.5);
      spark(Math.round(gp[0]), Math.round(gp[1]), Math.round(3 * s1), 13);
    }
    const s2 = pulse(t, 26, 31, 33, 38);
    if (s2 > 0.2) {
      const bp = proj(-16, 4.5, -14);
      spark(Math.round(bp[0]), Math.round(bp[1]), Math.round(2 * s2), 7);
    }

    // 1px dark silhouette outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const c = ink[i] >= 0 ? ink[i] :
          (ink[i - 1] >= 0 || ink[i + 1] >= 0 || ink[i - size] >= 0 || ink[i + size] >= 0 ? 0 : -1);
        if (c >= 0) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rubyring_iso;
},
function(){
const sapphirering_iso = (() => {
  // サファイアの指輪　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#35314e", // 1 silver darkest
    "#505478", // 2 silver dark
    "#788eb7", // 3 silver mid
    "#abc4e5", // 4 silver light
    "#daeefe", // 5 silver bright
    "#121d4a", // 6 sapphire deepest
    "#1d3880", // 7 sapphire dark
    "#2661bf", // 8 sapphire mid
    "#389cf0", // 9 sapphire bright
    "#85daff", // 10 sapphire light
    "#d4f5ff", // 11 sapphire pale
    "#fffefb"  // 12 white diamond / glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) {
      zbuf[i] = z;
      ink[i] = c;
    }
  }

  function silver(nx, ny, nz) {
    const l = nx * -0.45 + ny * 0.4 + nz * 0.8;
    if (l > 0.72) return 12;
    if (l > 0.42) return 5;
    if (l > 0.12) return 4;
    if (l > -0.18) return 3;
    if (l > -0.46) return 2;
    return 1;
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  function spark(x, y, r, c) {
    for (let i = -r; i <= r; i++) {
      dot3(x + i, y, 90, c);
      dot3(x, y + i, 90, c);
    }
  }

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const sway = Math.sin(t * Math.PI / 24) * 0.12;
    const yaw = 0.42 + sway, pitch = 0.48;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    function proj(x, y, z) {
      const rx = x * cy + y * sy;
      const ry = -x * sy + y * cy;
      return [41 + rx, 45 + ry * sp - z * cp, ry * cp + z * sp];
    }

    // 1. Slender polished 3D silver ring band
    const R = 21.5;
    for (let ia = 0; ia < 140; ia++) {
      const a = (ia / 140) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const rTube = 3.0 + Math.max(0, sa) * 0.8;
      const wBand = 4.2 + Math.max(0, sa) * 1.1;
      for (let ib = 0; ib < 24; ib++) {
        const b = (ib / 24) * Math.PI * 2;
        const cb = Math.cos(b), sb = Math.sin(b);
        const rr = R + cb * rTube;
        const p = proj(ca * rr, sb * wBand, sa * rr);
        dot3(p[0], p[1], p[2], silver(ca * cb, sb, sa * cb));
      }
    }

    // 2. Central deep-blue oval faceted sapphire + silver bezel base
    const gz = 26.8;
    for (let dx = -8.6; dx <= 8.6; dx += 0.5) {
      for (let dy = -7.6; dy <= 7.6; dy += 0.5) {
        const d2 = (dx / 8.2) ** 2 + (dy / 7.2) ** 2;
        if (d2 > 1.25) continue;
        const isBezel = d2 > 0.94;
        const h = isBezel ? 2.5 : (7.0 - d2 * 3.8);
        const p = proj(dx, dy, gz + h);
        let c;
        if (isBezel) c = dx < 0 ? 5 : 2;
        else if (d2 < 0.38) c = dx + dy < -2 ? 12 : (dx < 0 ? 11 : 10);
        else if (dx < 0 && dy < 0) c = 9;
        else if (dy > 3.5 || dx > 4.2) c = 6;
        else c = 8;
        dot3(p[0], p[1], p[2], c);
        if (d2 > 0.85 && d2 <= 1.25) {
          for (let iz = 0; iz <= 6; iz++) {
            const ps = proj(dx * 0.92, dy * 0.92, gz + 2.2 - iz * 0.9);
            dot3(ps[0], ps[1], ps[2], dx < 0 ? 4 : 2);
          }
        }
      }
    }

    // 3. Pair of tiny sparkling white diamond accent stones flanking sapphire
    for (const sx of [-11.8, 11.8]) {
      for (let dx = -3.4; dx <= 3.4; dx += 0.45) {
        for (let dy = -3.4; dy <= 3.4; dy += 0.45) {
          const d2 = dx * dx + dy * dy;
          if (d2 > 11.6) continue;
          const p = proj(sx + dx, dy, gz - 2.6 + (1 - d2 / 12) * 3.2);
          dot3(p[0], p[1], p[2] + 0.5, d2 < 4.5 ? 12 : (dx + dy < 0 ? 5 : 4));
        }
      }
    }

    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 10, 16, 18, 24);
    if (s1 > 0.2) {
      const gp = proj(4, -3, gz + 6.5);
      spark(Math.round(gp[0]), Math.round(gp[1]), Math.round(3 * s1), 12);
    }
    if (t >= 28 && t < 38) {
      const lp = proj(-11.8, 0, gz - 0.5);
      spark(Math.round(lp[0]), Math.round(lp[1]), 2, 12);
    }
    if (t >= 34 && t < 44) {
      const rp = proj(11.8, 0, gz - 0.5);
      spark(Math.round(rp[0]), Math.round(rp[1]), 2, 11);
    }

    // 1px dark silhouette outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const c = ink[i] >= 0 ? ink[i] :
          (ink[i - 1] >= 0 || ink[i + 1] >= 0 || ink[i - size] >= 0 || ink[i + size] >= 0 ? 0 : -1);
        if (c >= 0) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sapphirering_iso;
},
function(){
const emeraldring_iso = (() => {
  // エメラルドの指輪　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#883b20", // 1 gold deepest
    "#ad531d", // 2 gold dark
    "#d97a12", // 3 gold mid
    "#f79f2a", // 4 gold warm
    "#ffc523", // 5 gold bright
    "#ffed76", // 6 gold light
    "#fffbd0", // 7 gold pale
    "#072e29", // 8 emerald deepest
    "#045740", // 9 emerald dark
    "#008f54", // 10 emerald mid
    "#22c975", // 11 emerald bright
    "#6cf09b", // 12 emerald light
    "#c4ffd6", // 13 emerald pale
    "#fffefb"  // 14 white glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) {
      zbuf[i] = z;
      ink[i] = c;
    }
  }

  function gold(nx, ny, nz, relief) {
    const l = nx * -0.45 + ny * 0.4 + nz * 0.8 + relief;
    if (l > 0.74) return 7;
    if (l > 0.44) return 6;
    if (l > 0.14) return 5;
    if (l > -0.14) return 4;
    if (l > -0.42) return 3;
    if (l > -0.68) return 2;
    return 1;
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  function spark(x, y, r, c) {
    for (let i = -r; i <= r; i++) {
      dot3(x + i, y, 90, c);
      dot3(x, y + i, 90, c);
    }
  }

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const tilt = Math.sin(t * Math.PI / 24) * 0.11;
    const yaw = -0.38 + tilt, pitch = 0.48;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    function proj(x, y, z) {
      const rx = x * cy + y * sy;
      const ry = -x * sy + y * cy;
      return [41 + rx, 45 + ry * sp - z * cp, ry * cp + z * sp];
    }

    const sweep = -18 + ((t + 10) % 48) / 48 * 42;

    // 1. Wide carved arabesque-scroll gold band
    const R = 21.0;
    for (let ia = 0; ia < 144; ia++) {
      const a = (ia / 144) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const rTube = 4.0 + Math.max(0, sa) * 1.4;
      const wBand = 6.2 + Math.max(0, sa) * 1.8;
      for (let ib = 0; ib < 30; ib++) {
        const b = (ib / 30) * Math.PI * 2;
        const cb = Math.cos(b), sb = Math.sin(b);
        const rr = R + cb * rTube;
        const p = proj(ca * rr, sb * wBand, sa * rr);
        // Arabesque vine relief pattern carved into outer surface
        const scroll = cb > 0.35 && Math.abs(Math.sin(a * 6 + sb * 2.4)) < 0.28 ? -0.35 : 0;
        const sh = Math.abs(ca * rr - sweep) < 3.0 ? 0.35 : 0;
        dot3(p[0], p[1], p[2], gold(ca * cb, sb, sa * cb, scroll + sh));
      }
    }

    // 2. Rectangular emerald-cut vivid green gemstone in stepped gold collet mount
    const gz = 26.8;
    for (let x = -10.8; x <= 10.8; x += 0.5) {
      for (let y = -7.6; y <= 7.6; y += 0.5) {
        const ax = Math.abs(x), ay = Math.abs(y);
        if (ax + ay > 15.6) continue; // chamfered emerald-cut corners!
        const isStep = ax > 6.8 || ay > 4.6;
        const h = isStep ? 5.8 - Math.max(ax - 6.8, ay - 4.6) * 0.7 : 6.4;
        const p = proj(x, y, gz + h);
        let c;
        if (!isStep) {
          c = x + y < -2.2 ? 12 : (x + y < 3.0 ? 11 : 10);
          if (x < -1.5 && y < -1.2) c = 13;
        } else {
          c = x < 0 && y < 0 ? 13 : (y > 4.5 ? 8 : (x > 6.5 ? 9 : 11));
        }
        if (Math.abs((x + y * 0.6) - sweep) < 2.2) c = 14;
        dot3(p[0], p[1], p[2], c);
        if (ax > 9.8 || ay > 6.8 || ax + ay > 14.5) {
          for (let iz = 0; iz <= 8; iz++) {
            const v = iz / 8;
            const ps = proj(x * (1 - v * 0.25), y * (1 - v * 0.25), gz + 3.0 - v * 6.0);
            dot3(ps[0], ps[1], ps[2], v > 0.45 ? 3 : (x < 0 ? 6 : 2));
          }
        }
      }
    }

    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 16, 22, 24, 30);
    if (s1 > 0.2) {
      const gp = proj(-7.2, -4.5, gz + 6.2);
      spark(Math.round(gp[0]), Math.round(gp[1]), Math.round(2.5 * s1), 14);
    }

    // 1px dark silhouette outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const c = ink[i] >= 0 ? ink[i] :
          (ink[i - 1] >= 0 || ink[i + 1] >= 0 || ink[i - size] >= 0 || ink[i + size] >= 0 ? 0 : -1);
        if (c >= 0) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return emeraldring_iso;
},
function(){
const guardamulet_iso = (() => {
  // 守護のアミュレット　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#35314e", // 1 silver darkest
    "#505478", // 2 silver dark
    "#788eb7", // 3 silver mid
    "#8996ba", // 4 wing mid
    "#abc4e5", // 5 silver light
    "#c3cde6", // 6 wing light
    "#daeefe", // 7 silver bright
    "#121d4a", // 8 gem deepest
    "#1d3880", // 9 gem dark
    "#2661bf", // 10 gem mid
    "#389cf0", // 11 gem bright
    "#85daff", // 12 gem light
    "#d4f5ff", // 13 gem pale
    "#fffefb"  // 14 white glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.35, pitch = 0.42;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    const rx = x * cy + y * sy;
    const ry = -x * sy + y * cy;
    return [41 + rx, 40 + ry * sp - z * cp, ry * cp + z * sp];
  }

  function dot3(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) {
      zbuf[i] = z;
      ink[i] = c;
    }
  }

  function spark(x, y, r, c) {
    for (let i = -r; i <= r; i++) {
      dot3(x + i, y, 90, c);
      dot3(x, y + i, 90, c);
    }
  }

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const swing = Math.sin(t * Math.PI / 24) * 0.14;
    const cs = Math.cos(swing), ss = Math.sin(swing);
    const glow = 0.5 + 0.5 * Math.sin((t + 4) * Math.PI / 12);

    // 1. Draped thin silver necklace chain loop arching down to bail at (0, 0, 12)
    for (let i = 0; i <= 88; i++) {
      const a = (i / 88) * Math.PI * 2;
      const cx = Math.sin(a) * 16.5;
      const cy0 = -Math.cos(a) * 4.5 + 1.2;
      const cz = 22.0 + Math.cos(a) * 11.5;
      // Front V dip meets bail ring at (0, 0, 11)
      const dip = Math.cos(a) < 0 ? Math.pow(-Math.cos(a), 1.4) * -6.0 : 0;
      const rLink = ((i & 3) < 2) ? 1.5 : 1.05;
      for (let d = -rLink; d <= rLink; d += 0.65) {
        const p = proj(cx + d * 0.6, cy0 + (Math.cos(a) < 0 ? 1.2 : -1.0), cz + dip);
        dot3(p[0], p[1], p[2], d < 0 ? 7 : 3);
      }
    }

    // Pivot swing helper around bail point (0, 0, 10)
    function swingPt(lx, ly, lz) {
      const rx = lx * cs - lz * ss;
      const rz = lx * ss + lz * cs;
      return [rx, ly, 10.0 + rz];
    }

    // Bail ring
    for (let ia = 0; ia < 24; ia++) {
      const a = (ia / 24) * Math.PI * 2;
      const p0 = swingPt(Math.cos(a) * 2.5, Math.sin(a) * 1.4, Math.sin(a) * 2.8);
      const p = proj(p0[0], p0[1], p0[2]);
      dot3(p[0], p[1], p[2] + 1.0, Math.sin(a) > 0 ? 7 : 3);
    }

    // 2. Sculpted thick 3D silver shield medallion (local lz: -2 -> -33)
    for (let iz = 0; iz <= 64; iz++) {
      const u = iz / 64; // 0 = top rim, 1 = bottom tip
      const lz = -1.5 - u * 31.5;
      const halfW = u < 0.35
        ? 14.8 + Math.sin(u * Math.PI / 0.7) * 1.5
        : 16.3 * Math.pow(1 - (u - 0.35) / 0.65, 0.85);
      for (let lx = -halfW; lx <= halfW; lx += 0.55) {
        const nx = lx / Math.max(1, halfW);
        const isRim = Math.abs(nx) > 0.80 || u < 0.10 || u > 0.90;
        const thick = isRim ? 3.2 : 2.2;
        for (let ly = -thick; ly <= thick; ly += 0.8) {
          const w = swingPt(lx, ly, lz);
          const p = proj(w[0], w[1], w[2]);
          let c;
          if (ly < 0) c = 1;
          else if (isRim) c = nx < 0.15 ? 7 : (u > 0.75 ? 3 : 5);
          else c = nx < -0.15 ? 3 : 2;
          dot3(p[0], p[1], p[2], c);
        }
      }
    }

    // 3. Carved guardian miniature silver wings flanking upper shield shoulders
    for (const side of [-1, 1]) {
      for (let f = 0; f < 3; f++) {
        const len = 14.0 - f * 2.8;
        for (let i = 0; i <= 24; i++) {
          const u = i / 24;
          const lx = side * (13.0 + u * len);
          const lz = -7.5 - f * 3.8 + u * (5.2 - f * 1.2);
          for (let h = -1.8; h <= 1.8; h += 0.65) {
            const w = swingPt(lx, 0.5 - u * 1.4, lz + h);
            const p = proj(w[0], w[1], w[2]);
            dot3(p[0], p[1], p[2], h > 0.4 ? (side < 0 ? 7 : 6) : (h < -1.0 ? 2 : 4));
          }
        }
      }
    }

    // 4. Pulsing recessed blue oval mana stone at shield center
    for (let dx = -6.0; dx <= 6.0; dx += 0.48) {
      for (let dz = -8.2; dz <= 8.2; dz += 0.48) {
        const d2 = (dx / 5.8) ** 2 + (dz / 8.0) ** 2;
        if (d2 > 1.0) continue;
        const w = swingPt(dx, 3.6 + (1 - d2) * 1.8, -14.5 + dz);
        const p = proj(w[0], w[1], w[2]);
        let c;
        if (d2 < 0.22 && glow > 0.55) c = 14;
        else if (d2 < 0.45) c = glow > 0.45 ? 13 : 12;
        else if (dx + dz < -1.0) c = 11;
        else if (d2 > 0.72) c = 8;
        else c = 10;
        dot3(p[0], p[1], p[2] + 0.5, c);
      }
    }
    if (glow > 0.8) {
      const gw = swingPt(0, 5.5, -14.5);
      const gp = proj(gw[0], gw[1], gw[2]);
      spark(Math.round(gp[0]), Math.round(gp[1]), 3, 14);
    }

    // 1px dark silhouette outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const c = ink[i] >= 0 ? ink[i] :
          (ink[i - 1] >= 0 || ink[i + 1] >= 0 || ink[i - size] >= 0 || ink[i + size] >= 0 ? 0 : -1);
        if (c >= 0) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return guardamulet_iso;
},
function(){
const magicpendant_iso = (() => {
  // 魔法のペンダント　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#883b20", // 1 gold deepest
    "#ad531d", // 2 gold dark
    "#d97a12", // 3 gold mid
    "#f79f2a", // 4 gold warm
    "#ffc523", // 5 gold bright
    "#ffed76", // 6 gold light
    "#fffbd0", // 7 gold pale
    "#4a1d75", // 8 amethyst deepest
    "#7a2eb8", // 9 amethyst dark
    "#ae5beb", // 10 amethyst mid
    "#dc9eff", // 11 amethyst light
    "#f5dcff", // 12 amethyst pale
    "#fffefb"  // 13 white glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.35, pitch = 0.42;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    const rx = x * cy + y * sy;
    const ry = -x * sy + y * cy;
    return [41 + rx, 40 + ry * sp - z * cp, ry * cp + z * sp];
  }

  function dot3(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) {
      zbuf[i] = z;
      ink[i] = c;
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  function spark(x, y, r, c) {
    for (let i = -r; i <= r; i++) {
      dot3(x + i, y, 90, c);
      dot3(x, y + i, 90, c);
    }
  }

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const swing = Math.sin(t * Math.PI / 24) * 0.16;
    const cs = Math.cos(swing), ss = Math.sin(swing);
    const glow = 0.5 + 0.5 * Math.sin((t + 6) * Math.PI / 16);

    // 1. Thin draped gold chain arching smoothly down to clasp
    for (let i = 0; i <= 88; i++) {
      const a = (i / 88) * Math.PI * 2;
      const cx = Math.sin(a) * 16.0;
      const cy0 = -Math.cos(a) * 4.5 + 1.0;
      const cz = 22.0 + Math.cos(a) * 11.2;
      const dip = Math.cos(a) < 0 ? Math.pow(-Math.cos(a), 1.4) * -6.0 : 0;
      const rLink = ((i & 3) < 2) ? 1.45 : 1.0;
      for (let d = -rLink; d <= rLink; d += 0.65) {
        const p = proj(cx + d * 0.6, cy0 + (Math.cos(a) < 0 ? 1.2 : -1.0), cz + dip);
        dot3(p[0], p[1], p[2], d < 0 ? 6 : 3);
      }
    }

    function swingPt(lx, ly, lz) {
      return [lx * cs - lz * ss, ly, 10.0 + lx * ss + lz * cs];
    }

    // 2. Tiny 4-pointed golden star clasp atop teardrop pendant
    for (let s = -5.2; s <= 5.2; s += 0.45) {
      const p1 = swingPt(s, 2.2, -1.5);
      const p2 = swingPt(0, 2.2, -1.5 + s);
      const d1 = proj(p1[0], p1[1], p1[2]), d2 = proj(p2[0], p2[1], p2[2]);
      dot3(d1[0], d1[1], d1[2] + 1.5, Math.abs(s) < 2 ? 7 : 5);
      dot3(d2[0], d2[1], d2[2] + 1.5, Math.abs(s) < 2 ? 7 : 5);
    }

    // 3. Plump faceted teardrop amethyst embraced by golden bezel rim
    for (let iz = 0; iz <= 64; iz++) {
      const u = iz / 64; // 0 = pointed top, 1 = plump bottom
      const lz = -4.0 - u * 28.5;
      const rGem = 13.6 * Math.pow(u, 0.62) * Math.sin(Math.pow(1 - u, 0.58) * Math.PI * 0.55) * 1.18;
      if (rGem < 0.4) continue;
      for (let ia = 0; ia < 68; ia++) {
        const a = (ia / 68) * Math.PI * 2;
        const nx = Math.cos(a), ny = Math.sin(a);
        const isBezel = Math.abs(ny) < 0.25;
        const w = swingPt(nx * rGem, ny * rGem * 0.62, lz);
        const p = proj(w[0], w[1], w[2]);
        let c;
        if (isBezel) {
          c = nx < 0 ? 6 : (u > 0.7 ? 2 : 4);
        } else {
          const l = nx * -0.45 + ny * 0.42 + (1 - u) * 0.55;
          if (ny < 0) c = 8;
          else if (l > 0.72) c = glow > 0.5 ? 13 : 12;
          else if (l > 0.42) c = 11;
          else if (l > 0.12) c = 10;
          else if (l > -0.22) c = 9;
          else c = 8;
          // Luminous inner heart pulse
          if (ny > 0.5 && Math.abs(nx) < 0.45 && u > 0.42 && u < 0.75) {
            c = glow > 0.55 ? 13 : 12;
          }
        }
        dot3(p[0], p[1], p[2], c);
      }
    }
    // Lower golden finial tip bead
    const tip = swingPt(0, 0, -33.8);
    for (let dx = -2.2; dx <= 2.2; dx += 0.55) {
      for (let dz = -2.2; dz <= 2.2; dz += 0.55) {
        if (dx * dx + dz * dz > 5) continue;
        const p = proj(tip[0] + dx, tip[1] + 1.5, tip[2] + dz);
        dot3(p[0], p[1], p[2], dx < 0 ? 6 : 3);
      }
    }

    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 8, 13, 14, 20);
    if (s1 > 0.2) {
      const sp = swingPt(0, 3.2, -1.5);
      const p = proj(sp[0], sp[1], sp[2]);
      spark(Math.round(p[0]), Math.round(p[1]), Math.round(2.5 * s1), 13);
    }

    // 1px dark silhouette outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const c = ink[i] >= 0 ? ink[i] :
          (ink[i - 1] >= 0 || ink[i + 1] >= 0 || ink[i - size] >= 0 || ink[i + size] >= 0 ? 0 : -1);
        if (c >= 0) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magicpendant_iso;
}
]);
