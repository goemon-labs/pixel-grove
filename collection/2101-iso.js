window.pixelBatch("2101-iso",[
function(){
const chainmail_iso = (() => {
  // 鎖かたびら　12fps・40コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", I: "#ffe1ab"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);
  const cx = 40, cy = 43;
  // Quarter-view projection (slight rotation so chest faces down-left, shadow on right)
  const cosY = Math.cos(0.42), sinY = Math.sin(0.42);
  const cosP = Math.cos(0.32), sinP = Math.sin(0.32);

  function plot(x, y, z, col) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  function plot3(px, py, pz, col) {
    // px: right, py: down, pz: toward viewer
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP - rz * sinP;
    const rz2 = py * sinP + rz * cosP;
    plot(Math.round(cx + rx), Math.round(cy + ry), rz2, col);
  }

  function mailShade(nx, ny, nz, ringPhase, u, v, t) {
    // Light from upper-left-front
    const dot = nx * -0.5 + ny * -0.52 + nz * 0.69;
    const glint = Math.abs(v + 12 - t * 1.4 + u * 0.45) < 2.2;
    // Interlocking chain link pattern (staggered small arcs)
    const row = Math.floor(v / 2.6);
    const col = Math.floor((u + (row & 1) * 1.8) / 3.6);
    const fu = ((u + (row & 1) * 1.8) % 3.6 + 3.6) % 3.6;
    const fv = (v % 2.6 + 2.6) % 2.6;
    const isHole = (fu > 1.3 && fu < 2.3 && fv > 0.7 && fv < 1.8);
    const isTop = fv < 1.1;
    const hash = ((row * 7 + col * 13) & 3) === 0;
    if (isHole) return dot > 0.35 ? "B" : dot > 0.05 ? "D" : "K";
    if (glint && isTop && dot > 0.15) return "W";
    if (dot > 0.62) return isTop ? (hash ? "W" : "C") : "A";
    if (dot > 0.34) return isTop ? "A" : "S";
    if (dot > 0.05) return isTop ? "S" : "B";
    if (dot > -0.25) return isTop ? "B" : "D";
    return "D";
  }

  function drawTube(x0, y0, z0, x1, y1, z1, rx, rz, rEnd, steps, angSteps, t, isSleeve, hasCollar, swayFn) {
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const bx = x0 + (x1 - x0) * s;
      const by = y0 + (y1 - y0) * s;
      const bz = z0 + (z1 - z0) * s;
      const rcx = rx + (rEnd - rx) * s;
      const rcz = rz + (rEnd * 0.68 - rz) * s;
      const sway = swayFn ? swayFn(by) : 0;
      for (let j = 0; j < angSteps; j++) {
        const a = (j / angSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        // Short center slit on front/back lower hem of torso
        if (!isSleeve && s > 0.80 && Math.abs(ca) < 0.14 && Math.abs(sa) > 0.85) continue;
        // Slightly flare & scalloped bottom ring edge
        const hemWave = (!isSleeve && s > 0.94) ? Math.sin(j * 0.9) * 0.9 : 0;
        const lx = bx + ca * rcx + sway;
        const ly = by + hemWave;
        const lz = bz + sa * rcz;
        // Surface normal
        let nx = ca * 0.9, ny = isSleeve ? -0.15 : (s < 0.18 ? -0.5 : 0.05), nz = sa * 1.1;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        // Transform normal to camera space
        const rnx = nx * cosY + nz * sinY;
        const rnz = -nx * sinY + nz * cosY;
        const rny = ny * cosP - rnz * sinP;
        const rnz2 = ny * sinP + rnz * cosP;
        if (rnz2 < -0.55) continue;
        // Leather collar ring near top of torso
        let col;
        if (hasCollar && s < 0.13) {
          col = rnz2 < 0 ? "H" : (rnx < -0.15 ? "I" : rnx < 0.25 ? "T" : rnx < 0.6 ? "O" : "J");
          if (s > 0.10) col = "H";
        } else if (!isSleeve && !hasCollar && s > 0.92) {
          // Dark shadow edge inside bottom slit/hem
          col = rnz2 > 0.2 ? (rnx < -0.2 ? "C" : "S") : "D";
        } else {
          const u = isSleeve ? (s * 14 + ca * 3) : (a * 14);
          const v = by;
          col = mailShade(rnx, rny, rnz2, s, u, v, t);
        }
        plot3(lx, ly, lz, col);
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 40;
    const wave = Math.sin((t / 40) * Math.PI * 2);
    const sway = (y) => Math.max(0, y - 4) * 0.14 * wave;

    // Inner dark collar cavity (back wall inside neck opening)
    for (let y = -28; y <= -16; y++) {
      for (let x = -9; x <= 9; x++) {
        const u = x / 9.2, v = (y + 22) / 5.5;
        if (u * u + v * v <= 1.0) {
          plot3(x, y, -5.5 + u * u * 2.5, y < -23 ? "D" : "K");
        }
      }
    }

    // Shoulders & neck base connecting torso smoothly
    for (let j = 0; j < 26; j++) {
      const a = (j / 26) * Math.PI * 2;
      for (let r = 8.5; r <= 18.5; r += 0.9) {
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r * 0.56;
        const y = -22 + (r - 8.5) * 0.48 + (Math.abs(x) > 13 ? 1.5 : 0);
        if (r < 11.4) {
          const col = x < -4 ? "I" : x < 2 ? "T" : x < 7 ? "O" : "J";
          plot3(x, y - 1.2, z, z > 0 && r < 9.5 ? "H" : col);
        } else {
          const col = mailShade(-0.3 + x * 0.02, -0.78, 0.55 + z * 0.02, 0.1, a * 12, y, t);
          plot3(x, y, z, col);
        }
      }
    }

    // Main torso mail cylinder (tapered at waist, flared at skirt hem)
    drawTube(0, -18, 0, 0, 2, 0, 17.5, 10.6, 15.6, 48, 108, t, false, true, sway);
    drawTube(0, 2, 0, 0, 26, 0, 15.6, 9.6, 17.5, 48, 108, t, false, false, sway);

    // Dark interior cavity visible under front/side bottom hem
    for (let a = 0; a < Math.PI * 2; a += 0.08) {
      for (let r = 0; r <= 15.2; r += 1.1) {
        const lx = Math.cos(a) * r + sway(24);
        const lz = Math.sin(a) * r * 0.58;
        plot3(lx, 24.5, lz, r > 12 ? "D" : "K");
      }
    }

    // Left sleeve (brighter, closer to viewer)
    drawTube(-14, -15, 0, -28, -2, 2, 8.2, 7.6, 7.0, 32, 64, t, true, false, (y) => sway(y) * 0.5);
    // Dark cuff hole on left sleeve
    for (let dy = -6.5; dy <= 6.5; dy += 0.7) {
      for (let dz = -5.5; dz <= 5.5; dz += 0.7) {
        if ((dy / 6.2) ** 2 + (dz / 5.0) ** 2 <= 1) {
          plot3(-27.8, -2 + dy * 0.85, 2 + dz * 0.85, dz < -1 ? "D" : "K");
        }
      }
    }

    // Right sleeve (darker, slightly receding)
    drawTube(14, -15, 0, 27, -2, -1, 8.2, 7.4, 6.8, 32, 64, t, true, false, (y) => sway(y) * 0.5);
    for (let dy = -6.0; dy <= 6.0; dy += 0.7) {
      for (let dz = -5.2; dz <= 5.2; dz += 0.7) {
        if ((dy / 5.8) ** 2 + (dz / 4.8) ** 2 <= 1) {
          plot3(26.8, -2 + dy * 0.85, -1 + dz * 0.85, "K");
        }
      }
    }

    // Crisp leather neckline rim highlights + cord tie at front center
    for (let a = -0.25; a <= Math.PI + 0.25; a += 0.06) {
      const lx = Math.cos(a) * 9.5;
      const lz = Math.sin(a) * 5.6;
      const ly = -21.2 + Math.sin(a) * 2.2;
      plot3(lx, ly - 1, lz, lx < -2 ? "I" : lx < 4 ? "T" : "O");
      plot3(lx, ly, lz, lx < -2 ? "T" : lx < 4 ? "O" : "H");
      plot3(lx, ly + 1, lz, "H");
    }
    // Small leather collar tie notch & brass clasp
    for (let y = -19; y <= -13; y++) {
      plot3(-0.5, y, 6.2, y === -16 ? "I" : "H");
      plot3(0.5, y, 6.2, y === -16 ? "T" : "J");
    }

    // Hem band highlight rim
    for (let j = 0; j < 70; j++) {
      const a = (j / 70) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      if (sa <= 0 || (Math.abs(ca) < 0.14 && sa > 0.85)) continue;
      const sx = ca * 17.6 + sway(25);
      const sz = sa * 10.6;
      plot3(sx, 25.5, sz, ca < -0.35 ? "A" : ca < 0.25 ? "S" : "B");
    }

    // Crisp 1px outer silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chainmail_iso;
},
function(){
const morningstar_iso = (() => {
  // モーニングスター　12fps・40コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", j: "#512131",
    H: "#883b20", J: "#ad531d", T: "#f79f2a", G: "#ffc523",
    Y: "#ffed76"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  function norm3(x, y, z) {
    const l = Math.hypot(x, y, z) || 1;
    return [x / l, y / l, z / l];
  }

  // Steel shading from upper-left-front light
  function steelCol(nx, ny, nz) {
    const l = nx * -0.52 + ny * -0.58 + nz * 0.63;
    if (l > 0.72) return "W";
    if (l > 0.48) return "C";
    if (l > 0.24) return "A";
    if (l > -0.02) return "S";
    if (l > -0.32) return "B";
    return "D";
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Local 3D spike directions around the sphere (unit vectors)
  const spikeDirs = [
    norm3(-0.98, -0.15, 0.15),
    norm3(-0.45, -0.88, 0.25),
    norm3(0.32, -0.86, 0.40),
    norm3(0.92, -0.36, 0.18),
    norm3(0.86, 0.42, 0.28),
    norm3(0.18, 0.22, 0.96),
    norm3(-0.45, -0.25, 0.86),
    norm3(0.15, 0.85, 0.45),
    norm3(-0.42, 0.55, 0.72),
    norm3(0.62, -0.18, -0.76),
    norm3(-0.22, -0.68, -0.70),
    norm3(0.55, 0.72, -0.42)
  ];

  function drawSpike(hx, hy, hz, dir, baseR, len, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    // Perpendicular basis
    const tmp = Math.abs(dir[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0];
    let ux = dir[1] * tmp[2] - dir[2] * tmp[1];
    let uy = dir[2] * tmp[0] - dir[0] * tmp[2];
    let uz = dir[0] * tmp[1] - dir[1] * tmp[0];
    const ul = Math.hypot(ux, uy, uz) || 1;
    ux /= ul; uy /= ul; uz /= ul;
    const vx = dir[1] * uz - dir[2] * uy;
    const vy = dir[2] * ux - dir[0] * uz;
    const vz = dir[0] * uy - dir[1] * ux;

    const steps = Math.ceil(len * 2.1);
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const r = baseR * (1 - s);
      const ringN = Math.max(4, Math.ceil(r * 9));
      for (let j = 0; j < ringN; j++) {
        const ang = (j / ringN) * Math.PI * 2;
        const c = Math.cos(ang), sn = Math.sin(ang);
        const lx = dir[0] * (12.2 + s * len) + (ux * c + vx * sn) * r;
        const ly = dir[1] * (12.2 + s * len) + (uy * c + vy * sn) * r;
        const lz = dir[2] * (12.2 + s * len) + (uz * c + vz * sn) * r;
        // Normal points mostly outward radially, tilted back slightly
        let nx = (ux * c + vx * sn) * 0.86 + dir[0] * 0.5;
        let ny = (uy * c + vy * sn) * 0.86 + dir[1] * 0.5;
        let nz = (uz * c + vz * sn) * 0.86 + dir[2] * 0.5;
        [nx, ny, nz] = norm3(nx, ny, nz);
        // Apply lift rotation around screen Z centered on handle pivot
        const rx = lx * ca - ly * sa;
        const ry = lx * sa + ly * ca;
        const rnx = nx * ca - ny * sa;
        const rny = nx * sa + ny * ca;
        dot3(hx + rx, hy + ry, hz + lz, s > 0.88 && rny < 0 ? "W" : steelCol(rnx, rny, nz));
      }
    }
  }

  function shine(x, y, rad, col) {
    for (let i = -rad; i <= rad; i++) {
      dot3(x + i, y, 50, col);
      dot3(x, y + i, 50, col);
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 40;
    const lift = pulse(t, 3, 15, 19, 31);
    const rot = -0.14 * lift;
    const ca = Math.cos(rot), sa = Math.sin(rot);

    // Pivot near bottom-left pommel
    const px = 21, py = 62;
    function toWorld(lx, ly, lz) {
      return [px + lx * ca - ly * sa, py + lx * sa + ly * ca, lz];
    }

    // Shaft axis vector (local coords from pivot (0,0,0) toward head (31,-30,2))
    const hdx = 30, hdy = -30, hdz = 0;
    const axis = norm3(hdx, hdy, hdz);
    const perp = [-axis[1], axis[0], 0]; // perpendicular in XY plane
    const fwd = [0, 0, 1];

    // 1. Gold pommel knob at bottom-left
    for (let z = -6; z <= 6; z += 0.7) {
      for (let y = -6; y <= 6; y += 0.7) {
        for (let x = -6; x <= 6; x += 0.7) {
          const d = Math.hypot(x, y, z);
          if (d > 5.8 || d < 4.5) continue;
          const [wx, wy, wz] = toWorld(x - 1, y + 1, z);
          const l = (x * -0.52 + y * -0.55 + z * 0.65) / d;
          const col = l > 0.62 ? "Y" : l > 0.25 ? "G" : l > -0.15 ? "T" : l > -0.45 ? "J" : "H";
          dot3(wx, wy, wz, col);
        }
      }
    }

    // 2. Leather-wrapped handle + steel collar band (s = 0..0.72)
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const len = s * 28.5;
      const isCollar = s > 0.76;
      const r = isCollar ? 5.6 + (s - 0.76) * 5.0 : 4.2 + s * 0.5;
      // Spiral leather wrap rib
      const wrap = Math.sin(s * Math.PI * 10);
      for (let j = 0; j < 28; j++) {
        const ang = (j / 28) * Math.PI * 2;
        const c = Math.cos(ang), sn = Math.sin(ang);
        const rr = r + (!isCollar && wrap > 0.65 ? 0.35 : 0);
        const lx = axis[0] * len + (perp[0] * c + fwd[0] * sn) * rr;
        const ly = axis[1] * len + (perp[1] * c + fwd[1] * sn) * rr;
        const lz = axis[2] * len + (perp[2] * c + fwd[2] * sn) * rr;
        const nx = perp[0] * c + fwd[0] * sn;
        const ny = perp[1] * c + fwd[1] * sn;
        const nz = perp[2] * c + fwd[2] * sn;
        const [wx, wy, wz] = toWorld(lx, ly, lz);
        const rnx = nx * ca - ny * sa, rny = nx * sa + ny * ca;
        const light = rnx * -0.5 + rny * -0.55 + nz * 0.67;
        let col;
        if (isCollar) {
          col = steelCol(rnx, rny, nz);
        } else if (wrap < -0.72) {
          col = "j";
        } else if (light > 0.52) col = "T";
        else if (light > 0.16) col = "J";
        else if (light > -0.25) col = "H";
        else col = "j";
        dot3(wx, wy, wz, col);
      }
    }

    // 3. Flanged collar ring cap
    for (let j = 0; j < 32; j++) {
      const ang = (j / 32) * Math.PI * 2;
      const c = Math.cos(ang), sn = Math.sin(ang);
      const lx = axis[0] * 21.5 + (perp[0] * c + fwd[0] * sn) * 6.0;
      const ly = axis[1] * 21.5 + (perp[1] * c + fwd[1] * sn) * 6.0;
      const lz = axis[2] * 21.5 + (perp[2] * c + fwd[2] * sn) * 6.0;
      const [wx, wy, wz] = toWorld(lx, ly, lz);
      dot3(wx, wy, wz, c < -0.2 && sn > 0 ? "Y" : c < 0.3 ? "T" : "H");
    }

    // 4. Steel sphere head (center at local (30, -30, 0))
    const headR = 13.0;
    const [hcX, hcY, hcZ] = toWorld(hdx, hdy, hdz);
    for (let dz = -headR; dz <= headR; dz += 0.65) {
      for (let dy = -headR; dy <= headR; dy += 0.65) {
        for (let dx = -headR; dx <= headR; dx += 0.65) {
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > headR * headR || d2 < (headR - 1.7) * (headR - 1.7)) continue;
          const d = Math.sqrt(d2);
          const nx = dx / d, ny = dy / d, nz = dz / d;
          if (nz < -0.35) continue;
          const col = steelCol(nx, ny, nz);
          dot3(hcX + dx, hcY + dy, hcZ + dz, col);
        }
      }
    }

    // 5. Conical 3D spikes radiating outward
    for (const dir of spikeDirs) {
      drawSpike(hcX, hcY, hcZ, dir, 4.3, 12.2, rot);
    }

    // Crisp cross sparkle on top spike when raised
    if (t >= 12 && t < 22) {
      const [sx, sy] = toWorld(hdx - 6, hdy - 21, 5);
      shine(Math.round(sx), Math.round(sy), t >= 15 && t <= 18 ? 3 : 2, "W");
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return morningstar_iso;
},
function(){
const knuckleduster_iso = (() => {
  // メリケンサック　12fps・44コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201729", W: "#fffefb", H: "#883b20", J: "#ad531d",
    O: "#d97a12", G: "#ffc523", Y: "#ffed76"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  // Signed 2D shape of the brass knuckle duster (4 finger rings + arched bottom grip)
  const holes = [
    [-19.5, -2.5, 4.9, 6.2],
    [-6.6, -5.8, 5.0, 6.5],
    [6.6, -5.8, 5.0, 6.5],
    [19.5, -2.5, 4.9, 6.2]
  ];
  function insideShape(x, y) {
    // 4 outer finger rings forming an arch
    let inSolid = false;
    for (let i = 0; i < holes.length; i++) {
      const [hx, hy, hrX, hrY] = holes[i];
      const dx = (x - hx) / (hrX + 4.4);
      const dy = (y - hy) / (hrY + 4.4);
      if (dx * dx + dy * dy <= 1.0) inSolid = true;
      // Outer ring top ridge bump
      const bx = (x - hx) / 4.2, by = (y - (hy - hrY - 3.0)) / 3.2;
      if (bx * bx + by * by <= 1.0) inSolid = true;
    }
    // Connecting arched bridge + thick lower palm grip bar
    if (Math.abs(x) <= 26.5) {
      const arch = -0.021 * x * x;
      if (y >= 4.2 - arch * 0.4 && y <= 14.8 - arch * 0.35) inSolid = true;
      // Bottom rounded palm swell curving gently down-center
      const px = x / 17.0, py = (y - 16.5) / 5.5;
      if (px * px + py * py <= 1.0) inSolid = true;
    }
    // Upper side shoulders connecting palm grip to outer rings
    if (Math.abs(x) > 17 && Math.abs(x) < 28 && y >= 0 && y <= 12) inSolid = true;

    if (!inSolid) return false;
    // Cut out the 4 circular/oval finger holes
    for (let i = 0; i < holes.length; i++) {
      const [hx, hy, hrX, hrY] = holes[i];
      const dx = (x - hx) / hrX;
      const dy = (y - hy) / hrY;
      if (dx * dx + dy * dy <= 1.0) return false;
    }
    // Cut out lower palm arch gap between middle rings and bottom bar
    const gx = x / 12.2, gy = (y - 9.0) / 3.7;
    if (gx * gx + gy * gy <= 1.0 && Math.abs(x) < 12.0 && y > 4.2 && y < 12.4) return false;
    return true;
  }

  // Precompute grid mask + edge distances for bevel
  const gw = 64, gh = 48;
  const mask = new Uint8Array(gw * gh);
  for (let j = 0; j < gh; j++) {
    for (let i = 0; i < gw; i++) {
      mask[j * gw + i] = insideShape(i - 31.5, j - 22.5) ? 1 : 0;
    }
  }
  function isM(i, j) {
    return i >= 0 && i < gw && j >= 0 && j < gh && mask[j * gw + i];
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function shine(x, y, rad, col) {
    for (let i = -rad; i <= rad; i++) {
      dot3(x + i, y, 50, col);
      dot3(x, y + i, 50, col);
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 44;
    const tip = pulse(t, 6, 17, 23, 34);
    // Isometric quarter-view tilted flat-ish brass knuckle duster lying forward slightly
    const yaw = -0.34;
    const pitch = 0.56 + tip * 0.16;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const thick = 11.5;

    const glintX = -24 + ((t - 5) / 22) * 48;

    for (let j = 0; j < gh; j++) {
      for (let i = 0; i < gw; i++) {
        if (!mask[j * gw + i]) continue;
        const lx = i - 31.5;
        const ly = j - 22.5;
        const edge = !isM(i - 1, j) || !isM(i + 1, j) || !isM(i, j - 1) || !isM(i, j + 1);

        // Extruded depth layers (back -> front)
        const dSteps = edge ? thick : 1.0;
        for (let z = edge ? -thick : 0; z <= 0; z += 1.0) {
          const rx = lx * cy + z * sy;
          const rz = -lx * sy + z * cy;
          const ry = ly * cp - rz * sp;
          const rz2 = ly * sp + rz * cp;
          const sx = Math.round(40 + rx * 1.06);
          const sy2 = Math.round(42 + ry * 1.08);
          let col;
          if (z >= -0.1) {
            // Front bright beveled brass face
            const ridge = Math.abs(lx - glintX) < 3.6 && ly < 1;
            const upper = ly < -6;
            const rimLeft = !isM(i - 2, j) || !isM(i, j - 2);
            const rimRight = !isM(i + 2, j) || !isM(i, j + 2);
            if (ridge) col = "W";
            else if (rimLeft && ly < 8) col = "Y";
            else if (rimRight) col = "O";
            else if (upper) col = lx < 8 ? "Y" : "G";
            else if (ly > 12) col = lx < 4 ? "G" : "O";
            else col = lx < 4 ? "G" : "O";
          } else {
            // Side extrusion depth wall (dark right/bottom, warm medium left/top)
            const topSide = !isM(i, j - 1) && isM(i, j + 1);
            const leftSide = !isM(i - 1, j) && isM(i + 1, j);
            if (topSide && z > -thick * 0.45) col = "Y";
            else if (topSide) col = "G";
            else if (leftSide) col = z > -thick * 0.5 ? "O" : "J";
            else col = z > -thick * 0.45 ? "J" : "H";
          }
          dot3(sx, sy2, rz2, col);
        }
      }
    }

    // Crisp specular star glint sweeping over the 4 top knuckle peaks
    if (t > 7 && t < 25) {
      const k = Math.min(3, Math.floor((t - 8) / 4));
      const [hx, hy] = holes[k];
      const lx = hx, ly = hy - 9.2;
      const rx = lx * cy, rz = -lx * sy;
      const ry = ly * cp - rz * sp;
      shine(Math.round(40 + rx * 1.06), Math.round(42 + ry * 1.08), 1 + (t % 2), "W");
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return knuckleduster_iso;
},
function(){
const huntingrifle_iso = (() => {
  // 猟銃　12fps・44コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Draw an extruded/rounded 3D box along the rifle local axis
  // u: along rifle (0 = butt end, 64 = muzzle tip)
  // v: upward perpendicular to barrel
  // w: thickness perpendicular to side (z depth)
  function box(u0, u1, v0, v1, w0, w1, colorFn, xform) {
    const du = Math.max(1, Math.ceil((u1 - u0) * 1.4));
    const dv = Math.max(1, Math.ceil((v1 - v0) * 1.4));
    const dw = Math.max(1, Math.ceil((w1 - w0) * 1.4));
    for (let iu = 0; iu <= du; iu++) {
      const u = u0 + (u1 - u0) * (iu / du);
      for (let iv = 0; iv <= dv; iv++) {
        const v = v0 + (v1 - v0) * (iv / dv);
        for (let iw = 0; iw <= dw; iw++) {
          const w = w0 + (w1 - w0) * (iw / dw);
          const onU = iu === 0 || iu === du;
          const onV = iv === 0 || iv === dv;
          const onW = iw === 0 || iw === dw;
          if (!onU && !onV && !onW) continue;
          const face = iv === dv ? "top" : iv === 0 ? "bot" : iw === dw ? "left" : iw === 0 ? "right" : iu === 0 ? "back" : "front";
          const [sx, sy, sz] = xform(u, v, w);
          dot3(sx, sy, sz, colorFn(face, u, v, w));
        }
      }
    }
  }

  function cyl(u0, u1, vc, wc, r, colorFn, xform) {
    const du = Math.max(1, Math.ceil((u1 - u0) * 1.4));
    const angN = Math.max(12, Math.ceil(r * 10));
    for (let iu = 0; iu <= du; iu++) {
      const u = u0 + (u1 - u0) * (iu / du);
      for (let j = 0; j < angN; j++) {
        const a = (j / angN) * Math.PI * 2;
        const nv = Math.sin(a), nw = Math.cos(a);
        const [sx, sy, sz] = xform(u, vc + nv * r, wc + nw * r);
        dot3(sx, sy, sz, colorFn(nv, nw, u));
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 44;
    const lift = pulse(t, 4, 15, 20, 36);
    const glintU = 26 + ((t - 8) / 14) * 40;
    const hasGlint = t >= 8 && t <= 22;

    // Quarter-view diagonal angle (pointing upper-right, tilted slightly to show top & left sides)
    const pitch = 0.72 + lift * 0.11;
    const yaw = 0.34;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cy = Math.cos(yaw), sy = Math.sin(yaw);

    // Pivot at rear grip area
    function xform(u, v, w) {
      // Shift relative to center
      const lx = u - 33, ly = -v, lz = w;
      // Rotate in screen plane upward-right
      const x1 = lx * cp + ly * sp;
      const y1 = -lx * sp + ly * cp;
      // Slight quarter-view turn around vertical axis so top edge + front side show
      const rx = x1 * cy + lz * sy;
      const rz = -x1 * sy + lz * cy;
      const ry = y1 * 0.90 - rz * 0.32;
      const rz2 = y1 * 0.32 + rz * 0.90;
      return [41 + rx, 44 + ry + Math.round(lift * 1.5), rz2];
    }

    function woodCol(face, u, v, w) {
      const grain = Math.sin(v * 1.5 + u * 0.16) > 0.55;
      if (face === "top") return grain ? "T" : "O";
      if (face === "left") return grain ? "O" : "J";
      if (face === "back") return "B"; // steel butt plate
      return "H";
    }

    // 1. Sculpted wooden buttstock (u: 0..22, sloping downward)
    for (let iu = 0; iu <= 32; iu++) {
      const s = iu / 32;
      const u = s * 22;
      const topV = -7.5 + s * 6.5;
      const botV = -15.5 + s * 10.5;
      const hw = 3.1 - s * 0.6;
      const isButt = iu === 0;
      for (let v = botV; v <= topV; v += 0.65) {
        for (let w = -hw; w <= hw; w += 0.65) {
          const onEdge = v <= botV + 0.7 || v >= topV - 0.7 || w <= -hw + 0.7 || w >= hw - 0.7 || isButt;
          if (!onEdge) continue;
          let col;
          if (isButt) col = v > -10 ? "A" : v > -13 ? "S" : "D";
          else if (v >= topV - 0.7) col = Math.sin(u * 0.3) > 0 ? "T" : "O";
          else if (w >= hw - 0.7) col = Math.sin(v * 1.4 + u * 0.18) > 0.45 ? "O" : "J";
          else col = "H";
          const [sx, sy, sz] = xform(u, v, w);
          dot3(sx, sy, sz, col);
        }
      }
    }

    // 2. Curved wooden grip neck (u: 20..28)
    box(20, 29, -5.0, 0.5, -2.5, 2.5, woodCol, xform);

    // 3. Brass/gold trigger guard loop (under receiver)
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.1) {
      const gu = 27.5 + Math.cos(a) * 4.5;
      const gv = -2.2 + Math.sin(a) * 4.6;
      for (let w = -1.2; w <= 1.2; w += 0.8) {
        const [sx, sy, sz] = xform(gu, gv, w);
        dot3(sx, sy, sz, w > 0 ? "G" : "O");
      }
    }
    // Small trigger inside guard
    for (let d = 0; d <= 3; d += 0.6) {
      const [sx, sy, sz] = xform(26.5 + d * 0.25, -2.5 - d, 0);
      dot3(sx, sy, sz, "D");
    }

    // 4. Steel receiver block with bolt handle & polished top
    box(23, 36, -0.8, 5.2, -3.1, 3.1, (face, u, v, w) => {
      if (hasGlint && Math.abs(u - glintU) < 3.0 && (face === "top" || face === "left")) return "W";
      if (face === "top") return u < 30 ? "C" : "A";
      if (face === "left") return v > 2.2 ? "A" : "S";
      if (face === "right") return "D";
      return "B";
    }, xform);
    // Small round bolt handle sticking out right-side slightly
    box(28, 30, 1.5, 2.9, 2.8, 5.8, (face) => face === "top" ? "C" : "B", xform);

    // 5. Wooden forestock under the long barrel (u: 35..52)
    box(35, 51, -1.6, 2.1, -2.6, 2.6, (face, u, v) => {
      if (face === "top") return "T";
      if (face === "left") return u % 6 < 2 ? "O" : "J";
      return "H";
    }, xform);

    // 6. Long dark-steel barrel (u: 35..73)
    cyl(35, 73, 3.3, 0, 2.35, (nv, nw, u) => {
      if (hasGlint && Math.abs(u - glintU) < 3.2 && nv > 0.1) return "W";
      if (nv > 0.55) return nw > 0 ? "C" : "A";
      if (nw > 0.25) return nv > 0 ? "A" : "S";
      if (nv < -0.5) return "D";
      return "B";
    }, xform);

    // Small metal front band clamping forestock + muzzle bore rim
    cyl(49, 51, 1.8, 0, 3.0, (nv, nw) => nv > 0.3 ? "A" : "D", xform);
    cyl(72.5, 73.5, 3.3, 0, 2.4, (nv, nw) => nv > 0.2 ? "A" : "B", xform);
    for (let a = 0; a < Math.PI * 2; a += 0.3) {
      const [sx, sy, sz] = xform(73.6, 3.3 + Math.sin(a) * 1.1, Math.cos(a) * 1.1);
      dot3(sx, sy, sz, "K");
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return huntingrifle_iso;
},
function(){
const cartridge_iso = (() => {
  // 銃弾　12fps・36コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201729", W: "#fffefb", j: "#512131", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523",
    Y: "#ffed76", I: "#ffe1ab", F: "#fffbd0"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  // Axis profile from bottom base rim (u = -28) to copper ogive tip (u = +32)
  function radiusAt(u) {
    if (u < -26) return 11.4; // bottom rim
    if (u < -23.5) return 8.6; // extractor groove
    if (u < -21.5) return 11.2; // lower brass ridge
    if (u < 6) return 11.2 - ((u + 21.5) / 27.5) * 1.4; // tapered brass body
    if (u < 11) return 9.8 - ((u - 6) / 5) * 2.1; // bottle-neck shoulder
    if (u < 15.5) return 7.7; // brass neck
    if (u < 31.5) {
      const s = (u - 15.5) / 16.0;
      return Math.max(0.4, 7.6 * Math.sqrt(Math.max(0, 1 - s * s * 0.96)));
    }
    return 0;
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 36;
    // Rolling specular band angle around cylinder axis
    const rollAng = (t / 36) * Math.PI * 2;

    // Pointing up-right in crisp quarter-view so circular base rim shows clearly at lower-left
    const ang = -0.68; // XY direction toward upper-right
    const tilt = 0.24; // tilt tip slightly into screen so bottom rim is visible
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const ax = [ca * ct, sa * ct, -st];
    // Orthonormal radial basis
    const u1 = [-sa, ca, 0];
    const u2 = [ca * st, sa * st, ct];

    const cx = 39, cy = 41;

    // Draw outer revolved body
    for (let u = -28; u <= 31.5; u += 0.45) {
      const r = radiusAt(u);
      const isCopper = u >= 15.5;
      const isGroove = u >= -26 && u < -23.5;
      const isRim = u < -26;
      const isNeck = u >= 6 && u < 15.5;
      const segs = Math.max(10, Math.ceil(r * 7.5));
      for (let j = 0; j < segs; j++) {
        const theta = (j / segs) * Math.PI * 2;
        const c = Math.cos(theta), s = Math.sin(theta);
        const px = cx + ax[0] * u + (u1[0] * c + u2[0] * s) * r;
        const py = cy + ax[1] * u + (u1[1] * c + u2[1] * s) * r;
        const pz = ax[2] * u + (u1[2] * c + u2[2] * s) * r;
        const nx = u1[0] * c + u2[0] * s;
        const ny = u1[1] * c + u2[1] * s;
        const nz = u1[2] * c + u2[2] * s;
        const light = nx * -0.5 + ny * -0.55 + nz * 0.67;
        // Rolling highlight wraps around cylinder
        let dAng = Math.abs(((theta - rollAng + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        const band = dAng < 0.34 && light > -0.15;
        let col;
        if (isGroove) {
          col = light > 0.25 ? "J" : light > -0.1 ? "H" : "j";
        } else if (isCopper) {
          if (band) col = dAng < 0.16 ? "W" : "F";
          else if (light > 0.58) col = "I";
          else if (light > 0.30) col = "T";
          else if (light > -0.02) col = "O";
          else if (light > -0.35) col = "J";
          else col = "H";
        } else if (isRim) {
          if (band) col = "W";
          else if (light > 0.45) col = "F";
          else if (light > 0.1) col = "G";
          else if (light > -0.25) col = "O";
          else col = "H";
        } else if (isNeck) {
          if (band) col = dAng < 0.14 ? "W" : "Y";
          else if (light > 0.55) col = "Y";
          else if (light > 0.22) col = "G";
          else if (light > -0.12) col = "O";
          else col = "J";
        } else {
          if (band) col = dAng < 0.16 ? "W" : "F";
          else if (light > 0.62) col = "I";
          else if (light > 0.35) col = "Y";
          else if (light > 0.08) col = "G";
          else if (light > -0.22) col = "O";
          else col = "J";
        }
        dot3(px, py, pz, col);
      }
    }

    // Flat base face with recessed circular primer cap visible in quarter-view
    const baseR = radiusAt(-28);
    for (let ry = -baseR; ry <= baseR; ry += 0.45) {
      for (let rx = -baseR; rx <= baseR; rx += 0.45) {
        const d = Math.hypot(rx, ry);
        if (d > baseR) continue;
        const px = cx + ax[0] * -28 + u1[0] * rx + u2[0] * ry;
        const py = cy + ax[1] * -28 + u1[1] * rx + u2[1] * ry;
        const pz = ax[2] * -28 + u1[2] * rx + u2[2] * ry;
        let col = d > baseR - 1.4 ? "G" : d < 3.4 ? "T" : d < 4.5 ? "H" : "J";
        if (d < 2.2 && rx < 0 && ry < 0) col = "Y";
        dot3(px, py, pz, col);
      }
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cartridge_iso;
},
function(){
const chalice_iso = (() => {
  // 聖杯　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201729", W: "#fffefb", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", H: "#883b20", J: "#ad531d",
    O: "#d97a12", G: "#ffc523", Y: "#ffed76", F: "#fffbd0"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function goldCol(nx, ny, nz, inside) {
    const l = nx * -0.52 + ny * -0.54 + nz * 0.66;
    if (inside) {
      if (l > 0.35) return "G";
      if (l > 0.05) return "O";
      if (l > -0.25) return "J";
      return "H";
    }
    if (l > 0.72) return "F";
    if (l > 0.45) return "Y";
    if (l > 0.16) return "G";
    if (l > -0.14) return "O";
    if (l > -0.42) return "J";
    return "H";
  }

  // Chalice vertical lathe profile from y = 18 (top rim) down to y = 69 (foot bottom)
  function outerR(y) {
    if (y < 21) return 24.5 - (21 - y) * 0.35; // flared rolled lip
    if (y < 41) {
      const s = (y - 21) / 20;
      return 23.4 * Math.sqrt(Math.max(0.12, 1 - s * s * 0.90)); // wide rounded cup bowl
    }
    if (y < 45) return 7.4 - (y - 41) * 0.6; // bowl neck
    if (y < 48) return 5.0; // narrow stem top
    if (y < 54) {
      const s = (y - 51) / 3.0;
      return 5.0 + 3.4 * Math.sqrt(Math.max(0, 1 - s * s)); // stem knop
    }
    if (y < 58) return 5.0 + (y - 54) * 0.8;
    const s = (y - 58) / 11;
    return 8.2 + s * 12.2 + (y > 66 ? 1.5 : 0); // flaring round stepped foot
  }

  function shine(x, y, rad, col) {
    for (let i = -rad; i <= rad; i++) {
      dot3(x + i, y, 60, col);
      dot3(x, y + i, 60, col);
    }
  }

  const cx = 41, aspect = 0.42;

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 48;

    // Sweeping highlight angle on upper lip, ruby sparkle, stem gleam
    const rimGleam = t < 14 ? -1.4 + t * 0.22 : -99;
    const stemGleamY = t > 22 && t < 37 ? 42 + (t - 23) * 1.9 : -99;

    // 1. Hollow inside of the wide golden cup (empty!)
    for (let y = 18; y <= 39; y += 0.5) {
      const r = Math.max(0, outerR(y) - 2.3);
      const segs = Math.max(12, Math.ceil(r * 7));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const px = cx + c * r;
        const py = y + s * r * aspect;
        const pz = s * r * 0.85 - 2.5;
        dot3(px, py, pz, goldCol(-c, -0.35, -s, true));
      }
    }
    // Inner bowl bottom floor
    for (let r = 0; r <= 7.5; r += 0.6) {
      const segs = Math.max(6, Math.ceil(r * 6));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        dot3(cx + Math.cos(a) * r, 38.5 + Math.sin(a) * r * aspect, Math.sin(a) * r * 0.85 - 2.0, "H");
      }
    }

    // 2. Outer golden cup, stem, knop, and round foot
    for (let y = 18; y <= 68; y += 0.45) {
      const r = outerR(y);
      const segs = Math.max(14, Math.ceil(r * 8));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.15 && y > 22) continue;
        const px = cx + c * r;
        const py = y + s * r * aspect;
        const pz = s * r;
        const ny = (y >= 21 && y < 41) ? (y - 21) / 28 : (y >= 58 ? -0.42 : 0);
        let col = goldCol(c, ny, s, false);
        if (y < 20.5 && s > 0) col = c < 0.2 ? "F" : "Y";
        if (y === 68 && s > 0.2) col = "H";
        // Traveling sheen along front rim
        if (y < 23 && Math.abs(Math.atan2(s, c) - (Math.PI / 2 + rimGleam * 0.7)) < 0.16 && s > 0) {
          col = "W";
        }
        // Traveling gleam down stem & foot
        if (y >= 42 && Math.abs(y - stemGleamY) < 2.2 && c > -0.4 && c < 0.35 && s > 0.3) {
          col = "F";
        }
        dot3(px, py, pz, col);
      }
    }

    // Top thick rolled rim ring connecting outer & inner bowl
    for (let r = outerR(18) - 2.3; r <= outerR(18) + 0.5; r += 0.5) {
      const segs = Math.max(24, Math.ceil(r * 8));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const px = cx + c * r;
        const py = 18 + s * r * aspect;
        const pz = s * r + 0.8;
        let col = s > 0 ? (c < 0.2 ? "F" : "Y") : (c < -0.3 ? "Y" : "G");
        if (Math.abs(Math.atan2(s, c) - (Math.PI / 2 + rimGleam * 0.6)) < 0.15 && s > 0) col = "W";
        dot3(px, py, pz, col);
      }
    }

    // 3. Set oval red ruby gem on front-left of the cup bowl
    const gemX = cx - 2.5, gemY = 36.8, gemZ = 24.5;
    for (let dy = -6.0; dy <= 6.0; dy += 0.45) {
      for (let dx = -4.8; dx <= 4.8; dx += 0.45) {
        const u = dx / 4.6, v = dy / 5.8;
        const d2 = u * u + v * v;
        if (d2 > 1.38) continue;
        if (d2 > 0.96) {
          // Gold bezel mount around ruby
          dot3(gemX + dx, gemY + dy, gemZ + 0.2, dx + dy < 0 ? "Y" : "H");
        } else {
          // Faceted ruby crystal
          let col;
          if (dx < -0.6 && dy < -1.0 && d2 < 0.48) col = "P";
          else if (dx < 0 && dy < 0) col = "R";
          else if (d2 > 0.65 || dy > 2.2) col = "M";
          else col = "E";
          if (dx < -1.4 && dy < -2.2 && d2 < 0.55) col = "W";
          dot3(gemX + dx, gemY + dy, gemZ + 1.4 - d2 * 0.8, col);
        }
      }
    }

    // Crisp sparkle on ruby
    if (t > 12 && t < 25) {
      shine(Math.round(gemX - 1.5), Math.round(gemY - 2.2), Math.round(4 * pulse(t, 12, 17, 19, 25)), "W");
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chalice_iso;
},
function(){
const emerald_iso = (() => {
  // エメラルド　12fps・44コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#241628", W: "#fffefa", V: "#03483b", N: "#008a52",
    U: "#20c373", L: "#95ff9c", Q: "#08293b", Z: "#047068",
    X: "#3cef9c", z: "#d4ffdf"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  // Project emerald standing tilted in quarter-view so top table + crown + deep stepped pavilion are clearly visible
  const yaw = -0.45, pitch = 0.62;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    // x: width, y: depth (front-back), z: height (up)
    const rx = x * cy + y * sy;
    const ry = -x * sy + y * cy;
    const sy2 = ry * sp - z * cp;
    const sz = ry * cp + z * sp;
    return [40 + rx, 40 + sy2, sz];
  }

  // Chamfered octagon loop at (hx, hy, cut, z)
  function octLoop(hx, hy, cut, z) {
    return [
      [-hx + cut, -hy, z], [hx - cut, -hy, z],
      [hx, -hy + cut, z], [hx, hy - cut, z],
      [hx - cut, hy, z], [-hx + cut, hy, z],
      [-hx, hy - cut, z], [-hx, -hy + cut, z]
    ];
  }

  function rasterTri(p0, p1, p2, col) {
    const a = proj(p0[0], p0[1], p0[2]);
    const b = proj(p1[0], p1[1], p1[2]);
    const c = proj(p2[0], p2[1], p2[2]);
    const minX = Math.max(2, Math.floor(Math.min(a[0], b[0], c[0])));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(a[0], b[0], c[0])));
    const minY = Math.max(2, Math.floor(Math.min(a[1], b[1], c[1])));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(a[1], b[1], c[1])));
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 0.01) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w0 = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area;
        const w1 = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 >= -0.005 && w1 >= -0.005 && w2 >= -0.005) {
          const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
          dot3(x, y, z, col);
        }
      }
    }
  }

  function rasterQuad(p0, p1, p2, p3, col) {
    rasterTri(p0, p1, p2, col);
    rasterTri(p0, p2, p3, col);
  }

  function shadeNormal(p0, p1, p2) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    const l = nx * -0.48 + ny * 0.45 + nz * 0.75;
    if (l > 0.72) return "L";
    if (l > 0.46) return "X";
    if (l > 0.22) return "U";
    if (l > -0.05) return "N";
    if (l > -0.35) return "Z";
    if (l > -0.62) return "V";
    return "Q";
  }

  // Ring levels: top table, upper crown step, lower crown girdle, pavilion step, bottom culet base
  const rings = [
    octLoop(12.5, 16.5, 4.5, 14),
    octLoop(18.0, 23.0, 6.2, 8),
    octLoop(23.5, 29.0, 7.8, 2),
    octLoop(16.0, 20.5, 5.5, -10),
    octLoop(8.5, 11.0, 3.2, -19)
  ];

  // Crisp facet edge line helper
  function edgeLine(p0, p1, col) {
    const a = proj(p0[0], p0[1], p0[2]);
    const b = proj(p1[0], p1[1], p1[2]);
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      dot3(Math.round(a[0] + (b[0] - a[0]) * s), Math.round(a[1] + (b[1] - a[1]) * s), a[2] + (b[2] - a[2]) * s + 0.3, col);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function shine(x, y, rad, col) {
    for (let i = -rad; i <= rad; i++) {
      dot3(x + i, y, 80, col);
      dot3(x, y + i, 80, col);
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 44;

    // 1. Stepped side facets (crown & pavilion)
    for (let r = 0; r < rings.length - 1; r++) {
      const r0 = rings[r], r1 = rings[r + 1];
      for (let i = 0; i < 8; i++) {
        const j = (i + 1) % 8;
        let col = shadeNormal(r0[i], r0[j], r1[j]);
        // Explicit crisp color separation per facet for jeweler clarity
        if (r === 0 && (i === 7 || i === 0)) col = "W";
        if (r === 0 && i === 6) col = "L";
        if (r === 0 && i === 1) col = "X";
        if (r === 0 && i === 2) col = "N";
        if (r === 0 && i === 3) col = "Z";
        if (r === 0 && i === 4) col = "V";
        if (r === 0 && i === 5) col = "U";
        if (r === 1 && (i === 6 || i === 7)) col = "z";
        if (r === 1 && i === 2) col = "Z";
        if (r === 1 && i === 3) col = "Q";
        if (r >= 2 && (i === 2 || i === 3)) col = "Q";
        if (r >= 2 && (i === 4 || i === 5)) col = "V";
        rasterQuad(r0[i], r0[j], r1[j], r1[i], col);
      }
    }

    // 2. Flat octagonal table top face with internal refracted bands + sweeping glint
    const top = rings[0];
    const center = [0, 0, 14];
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      rasterTri(center, top[i], top[j], i < 3 ? "U" : i < 6 ? "N" : "X");
    }
    // Paint crisp diagonal internal table refraction & animated sheen
    const minTX = -12.5, maxTX = 12.5, minTY = -16.5, maxTY = 16.5;
    for (let ty = minTY; ty <= maxTY; ty += 0.55) {
      for (let tx = minTX; tx <= maxTX; tx += 0.55) {
        if (Math.abs(tx) + Math.abs(ty) > 24.5) continue;
        const p = proj(tx, ty, 14);
        const diag = tx + ty * 0.55;
        let col = diag < -10 ? "z" : diag < -3 ? "X" : diag < 5 ? "U" : diag < 12 ? "N" : "V";
        // Clear diagonal internal facet line
        if (Math.abs(tx + ty * 0.5 - 2) < 1.8) col = "X";
        // Animated sweeping glint bar across table
        if (t >= 3 && t < 21) {
          const sweep = (t - 4) * 2.1 - 15;
          const d = diag - sweep;
          if (d >= 0 && d <= 4.5) col = d < 2.2 ? "W" : "L";
        }
        dot3(Math.round(p[0]), Math.round(p[1]), p[2] + 0.15, col);
      }
    }

    // 3. Crisp highlight edge lines separating crown facets & table rim
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      edgeLine(rings[0][i], rings[0][j], i === 6 || i === 7 || i === 0 ? "W" : "L");
      edgeLine(rings[1][i], rings[1][j], i === 5 || i === 6 || i === 7 ? "L" : "V");
      edgeLine(rings[0][i], rings[1][i], i === 7 || i === 0 ? "W" : "V");
    }

    // Upper-left corner sparkle star
    if (t >= 14 && t < 30) {
      const sp = proj(rings[0][0][0], rings[0][0][1], rings[0][0][2]);
      shine(Math.round(sp[0]) - 2, Math.round(sp[1]) + 2, Math.round(4.5 * pulse(t, 14, 19, 21, 30)), "W");
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return emerald_iso;
},
function(){
const keyhole_iso = (() => {
  // 鍵穴　12fps・40コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201729", W: "#fffefb", j: "#512131", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523",
    Y: "#ffed76", F: "#fffbd0"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  // Pointed oval escutcheon plate outline
  function inPlate(x, y) {
    const ax = Math.abs(x), ay = Math.abs(y);
    if (ay > 30) return false;
    const hw = 21.5 * Math.pow(Math.max(0, 1 - Math.pow(ay / 30, 1.45)), 0.72);
    return ax <= hw;
  }
  function inInnerRim(x, y) {
    const ax = Math.abs(x), ay = Math.abs(y);
    if (ay > 24.5) return false;
    const hw = 16.2 * Math.pow(Math.max(0, 1 - Math.pow(ay / 24.5, 1.45)), 0.72);
    return ax <= hw;
  }
  function inHole(x, y) {
    // Round upper circle + flaring trapezoid slot below
    if ((x * x + (y + 5.2) * (y + 5.2)) <= 56) return true;
    if (y >= -2 && y <= 14.5) {
      const hw = 3.8 + ((y + 2) / 16.5) * 4.5;
      if (Math.abs(x) <= hw) return true;
    }
    return false;
  }

  const yaw = -0.34, pitch = 0.22;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    const rx = x * cy + z * sy;
    const rz = -x * sy + z * cy;
    const ry = y * cp - rz * sp;
    const rz2 = y * sp + rz * cp;
    return [41 + rx, 41 + ry, rz2];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 40;
    const beamX = 14 - t * 0.78;

    // 1. Thick extruded brass escutcheon plate (z from -9 to 0)
    for (let y = -31; y <= 31; y += 0.6) {
      for (let x = -23; x <= 23; x += 0.6) {
        if (!inPlate(x, y)) continue;
        const hole = inHole(x, y);
        if (hole) continue;
        const isEdge = !inPlate(x - 1, y) || !inPlate(x + 1, y) || !inPlate(x, y - 1) || !inPlate(x, y + 1);
        const holeEdge = inHole(x - 1, y) || inHole(x + 1, y) || inHole(x, y - 1) || inHole(x, y + 1);

        // Front beveled face
        const inner = inInnerRim(x, y);
        let fcol;
        if (!inner) {
          // Outer raised brass bevel
          fcol = x + y * 0.6 < -8 ? "Y" : x + y * 0.6 < 4 ? "G" : x + y * 0.6 < 16 ? "O" : "J";
          if (x < -11 && y < -4 && y > -16) fcol = "W";
        } else {
          // Recessed brushed interior panel
          fcol = y < -10 ? "G" : y < 6 ? "O" : "T";
          if (x < -8 && y < 0) fcol = "G";
          if (x > 8) fcol = "H";
        }
        // Dark crisp inner groove separating outer rim and recessed plate
        const rimBorder = inInnerRim(x, y) && (!inInnerRim(x - 1.2, y) || !inInnerRim(x + 1.2, y) || !inInnerRim(x, y - 1.2) || !inInnerRim(x, y + 1.2));
        if (rimBorder) fcol = x + y < 0 ? "H" : "Y";

        // Top & bottom mounting screw rivets
        if (Math.hypot(x, y + 21.5) < 2.2 || Math.hypot(x, y - 21.5) < 2.2) {
          fcol = Math.abs(y + 21.5) < 2.5 ? "F" : "Y";
          if (Math.abs(x) < 0.8 && (Math.abs(y + 21.5) < 1.8 || Math.abs(y - 21.5) < 1.8)) fcol = "H";
        }

        const pF = proj(x, y, 0);
        dot3(Math.round(pF[0]), Math.round(pF[1]), pF[2], fcol);

        // Outer plate extrusion depth wall (gives chunky isometric 3D solidity!)
        if (isEdge) {
          for (let z = -1; z >= -9.5; z -= 0.7) {
            const p = proj(x, y, z);
            const col = x < -4 && y < 4 ? "Y" : x < 4 ? "O" : z > -4 ? "J" : "H";
            dot3(Math.round(p[0]), Math.round(p[1]), p[2], col);
          }
        }
        // Inner keyhole depth wall (brass rim plunging into deep shadow)
        if (holeEdge) {
          for (let z = -0.8; z >= -8.0; z -= 0.7) {
            const p = proj(x, y, z);
            dot3(Math.round(p[0]), Math.round(p[1]), p[2], x > 0 ? "O" : z > -4 ? "H" : "j");
          }
        }
      }
    }

    // 2. Deep dark interior backplate behind keyhole with right-to-left golden slit of light
    for (let y = -16; y <= 16; y += 0.6) {
      for (let x = -11; x <= 11; x += 0.6) {
        if (!inHole(x, y)) continue;
        const p = proj(x, y, -8.5);
        const d = Math.abs(x + y * 0.22 - beamX);
        let col = "K";
        if (Math.abs(beamX) < 12 && d <= 3.6) {
          col = d < 0.9 ? "F" : d < 1.9 ? "G" : d < 2.8 ? "J" : "j";
        }
        dot3(Math.round(p[0]), Math.round(p[1]), p[2], col);
      }
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return keyhole_iso;
},
function(){
const woodenstake_iso = (() => {
  // 木の杭　12fps・36コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#281524", D: "#4c2935", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", T: "#ec9345", I: "#ffd588", F: "#fff1c0"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const ang = -0.74;
  const tilt = 0.42;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  const ax = [ca * ct, sa * ct, st];
  const u1 = [-sa, ca, 0];
  const u2 = [-ca * st, -sa * st, ct];

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 36;
    const strike = pulse(t, 3, 6, 7, 10) + 1.3 * pulse(t, 10, 12, 14, 22);
    const step = 3.2 * strike;

    const cx = 42 - step * 0.68;
    const cy = 38 + step * 0.68;

    // 1. Bark cylindrical body (u from -10 to +34) and carved faceted tip (u from -39 to -10)
    for (let u = -39; u <= 34; u += 0.42) {
      const isTip = u < -9;
      const segs = isTip ? 6 : 44;
      const baseR = isTip ? Math.max(0.2, 12.6 * ((u + 39) / 30)) : 12.6 + Math.sin(u * 0.22) * 0.2;
      for (let j = 0; j < segs; j++) {
        if (isTip) {
          const a0 = (j / 6) * Math.PI * 2 + 0.25;
          const a1 = ((j + 1) / 6) * Math.PI * 2 + 0.25;
          const nAng = (a0 + a1) * 0.5;
          const nx = u1[0] * Math.cos(nAng) + u2[0] * Math.sin(nAng);
          const ny = u1[1] * Math.cos(nAng) + u2[1] * Math.sin(nAng);
          const nz = u1[2] * Math.cos(nAng) + u2[2] * Math.sin(nAng);
          const l = nx * -0.5 + ny * -0.55 + nz * 0.67;
          const col = l > 0.52 ? "F" : l > 0.22 ? "I" : l > -0.1 ? "T" : l > -0.4 ? "O" : "J";
          const fSteps = Math.max(2, Math.ceil(baseR * 1.8));
          for (let f = 0; f <= fSteps; f++) {
            const s = f / fSteps;
            const c = Math.cos(a0) + (Math.cos(a1) - Math.cos(a0)) * s;
            const sn = Math.sin(a0) + (Math.sin(a1) - Math.sin(a0)) * s;
            const px = cx + ax[0] * u + (u1[0] * c + u2[0] * sn) * baseR;
            const py = cy + ax[1] * u + (u1[1] * c + u2[1] * sn) * baseR;
            const pz = ax[2] * u + (u1[2] * c + u2[2] * sn) * baseR;
            dot3(px, py, pz, (f === 0 && l > 0.1) ? "F" : col);
          }
        } else {
          const theta = (j / segs) * Math.PI * 2;
          const c = Math.cos(theta), sn = Math.sin(theta);
          const px = cx + ax[0] * u + (u1[0] * c + u2[0] * sn) * baseR;
          const py = cy + ax[1] * u + (u1[1] * c + u2[1] * sn) * baseR;
          const pz = ax[2] * u + (u1[2] * c + u2[2] * sn) * baseR;
          const nx = u1[0] * c + u2[0] * sn;
          const ny = u1[1] * c + u2[1] * sn;
          const nz = u1[2] * c + u2[2] * sn;
          const l = nx * -0.5 + ny * -0.55 + nz * 0.67;
          // Continuous wood grain ridges
          const bark = Math.sin(theta * 8 + Math.sin(u * 0.12) * 0.5);
          let col;
          if (u < -6.5) col = l > 0.15 ? "I" : "T";
          else if (l > 0.56) col = bark > 0.35 ? "I" : "T";
          else if (l > 0.22) col = bark > 0.4 ? "T" : bark < -0.55 ? "J" : "O";
          else if (l > -0.15) col = bark < -0.6 ? "H" : "J";
          else col = "H";
          dot3(px, py, pz, col);
        }
      }
    }

    // 2. Flat sawn top end face (u = 34) with concentric wood rings
    for (let ry = -12.8; ry <= 12.8; ry += 0.42) {
      for (let rx = -12.8; rx <= 12.8; rx += 0.42) {
        const d = Math.hypot(rx, ry);
        if (d > 12.6) continue;
        const px = cx + ax[0] * 34 + u1[0] * rx + u2[0] * ry;
        const py = cy + ax[1] * 34 + u1[1] * rx + u2[1] * ry;
        const pz = ax[2] * 34 + u1[2] * rx + u2[2] * ry;
        let col;
        if (d > 11.2) col = "H";
        else if (Math.abs(d - 8.0) < 0.7 || Math.abs(d - 4.4) < 0.65) col = "O";
        else if (d < 1.5) col = "J";
        else col = rx + ry < -2 ? "F" : "I";
        dot3(px, py, pz, col);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return woodenstake_iso;
},
function(){
const twentysideddie_iso = (() => {
  // 二十面ダイス　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#191837", D: "#32305b", C: "#def3ff", W: "#ffffff",
    j: "#492134", G: "#ffbf24", Y: "#fff18b", b: "#1252ba",
    c: "#108cf1", f: "#502260", g: "#7439a2", h: "#9556e7",
    i: "#c8a2ff"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  // Exact mathematical icosahedron vertices & 20 triangular faces
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawV = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
  ].map(v => {
    const l = Math.hypot(v[0], v[1], v[2]);
    return [v[0] / l, v[1] / l, v[2] / l];
  });
  const faces = [
    [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],
    [1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
    [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
    [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]
  ];

  // Small golden pip counts per face (1..3 dots, no numbers!)
  const facePips = faces.map((_, idx) => (idx % 3) + 1);

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  function rotVec(v, ax, ay) {
    // Rotate around Y then X
    const cy = Math.cos(ay), sy = Math.sin(ay);
    const x1 = v[0] * cy + v[2] * sy;
    const z1 = -v[0] * sy + v[2] * cy;
    const cx = Math.cos(ax), sx = Math.sin(ax);
    const y2 = v[1] * cx - z1 * sx;
    const z2 = v[1] * sx + z1 * cx;
    return [x1, y2, z2];
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function shadeFace(nx, ny, nz) {
    const l = nx * -0.48 + ny * -0.58 + nz * 0.66;
    if (l > 0.72) return "C";
    if (l > 0.45) return "i";
    if (l > 0.16) return "h";
    if (l > -0.10) return "g";
    if (l > -0.34) return "f";
    if (nx < -0.2) return "c";
    return "b";
  }

  function edgeLine(a, b, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      dot3(Math.round(a[0] + (b[0] - a[0]) * s), Math.round(a[1] + (b[1] - a[1]) * s), a[2] + (b[2] - a[2]) * s + 0.4, col);
    }
  }

  function shine(x, y, rad, col) {
    for (let i = -rad; i <= rad; i++) {
      dot3(x + i, y, 100, col);
      dot3(x, y + i, 100, col);
    }
  }

  const R = 30.0;

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 48;
    const turn = pulse(t, 4, 20, 24, 42);
    // Tumble smoothly around an adjacent face vertex (~72 deg = 2*PI/5)
    const ay = 0.25 + turn * (Math.PI * 0.4);
    const ax = 0.42 + turn * 0.26;
    const up = Math.round(3.5 * Math.sin(turn * Math.PI));

    const verts = rawV.map(v => {
      const r = rotVec(v, ax, ay);
      return [40 + r[0] * R, 42 - up + r[1] * R, r[2] * R];
    });

    for (let fi = 0; fi < faces.length; fi++) {
      const [i0, i1, i2] = faces[fi];
      const a = verts[i0], b = verts[i1], c = verts[i2];
      // Outward normal
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      // Check orientation away from origin
      const mx = (a[0] + b[0] + c[0]) / 3 - 40;
      const my = (a[1] + b[1] + c[1]) / 3 - (42 - up);
      const mz = (a[2] + b[2] + c[2]) / 3;
      if (nx * mx + ny * my + nz * mz < 0) { nx = -nx; ny = -ny; nz = -nz; }
      if (nz < -0.05) continue;

      const fcol = shadeFace(nx, ny, nz);
      const minX = Math.max(2, Math.floor(Math.min(a[0], b[0], c[0])));
      const maxX = Math.min(size - 3, Math.ceil(Math.max(a[0], b[0], c[0])));
      const minY = Math.max(2, Math.floor(Math.min(a[1], b[1], c[1])));
      const maxY = Math.min(size - 3, Math.ceil(Math.max(a[1], b[1], c[1])));
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(area) < 0.01) continue;

      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const w0 = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area;
          const w1 = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area;
          const w2 = 1 - w0 - w1;
          if (w0 >= -0.005 && w1 >= -0.005 && w2 >= -0.005) {
            const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
            // Soft upper-left facet highlight inside top faces
            const edgeProx = Math.min(w0, w1, w2);
            const col = fcol === "C" && edgeProx < 0.14 ? "W" : fcol;
            dot3(x, y, z, col);
          }
        }
      }

      // Crisp interior facet bevel edges
      const ecol = fcol === "C" || fcol === "i" ? "D" : "K";
      edgeLine(a, b, ecol);
      edgeLine(b, c, ecol);
      edgeLine(c, a, ecol);

      // Small golden pip dots on clearly visible front faces
      if (nz > 0.25) {
        const count = facePips[fi];
        const bary = count === 1
          ? [[0.33, 0.33, 0.34]]
          : count === 2
          ? [[0.46, 0.27, 0.27], [0.27, 0.46, 0.27]]
          : [[0.50, 0.25, 0.25], [0.25, 0.50, 0.25], [0.25, 0.25, 0.50]];
        for (const [w0, w1, w2] of bary) {
          const px = w0 * a[0] + w1 * b[0] + w2 * c[0];
          const py = w0 * a[1] + w1 * b[1] + w2 * c[1];
          const pz = w0 * a[2] + w1 * b[2] + w2 * c[2] + 0.8;
          const ix = Math.round(px), iy = Math.round(py);
          dot3(ix, iy, pz + 0.2, "Y");
          dot3(ix + 1, iy, pz, "G");
          dot3(ix, iy + 1, pz, "j");
        }
      }
    }

    // Specular star twinkle on bright upper-left corner
    if (t >= 10 && t < 19) {
      shine(28, 22 - up, t === 15 ? 3 : 2, "W");
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return twentysideddie_iso;
}
]);
