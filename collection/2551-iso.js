window.pixelBatch("2551-iso",[
function(){
const ninjagarb_iso = (() => {
  // 忍び装束　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 K outline
    "#161730", // 1 D deep navy
    "#22284f", // 2 E dark indigo
    "#323f75", // 3 F mid navy
    "#4b5fa3", // 4 C light indigo
    "#7189cc", // 5 I blue highlight
    "#35314e", // 6 H mail dark
    "#abc4e5", // 7 J mail mid
    "#daeefe", // 8 G mail light
    "#fffefb", // 9 A white glint
    "#4d0f24", // 10 N deep crimson
    "#7a1536", // 11 P dark red
    "#bd1734", // 12 M mid red
    "#f33743", // 13 L bright red
    "#ff7f7d", // 14 R red hi
    "#ffc7c2", // 15 Q red spec
    "#f79f2a"  // 16 O gold stud
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.46, pitch = 0.44;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    const rx = x * cy + y * sy;
    const ry = -x * sy + y * cy;
    return [41 + rx, 44 + ry * sp - z * cp, ry * cp + z * sp];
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

  function shade(nx, ny, nz, ramp) {
    const l = nx * -0.48 + ny * 0.42 + nz * 0.77;
    if (l > 0.56) return ramp[4];
    if (l > 0.24) return ramp[3];
    if (l > -0.1) return ramp[2];
    if (l > -0.42) return ramp[1];
    return ramp[0];
  }

  const navy = [1, 2, 3, 4, 5];
  const red = [10, 11, 12, 13, 14];

  function drawTube(p0, p1, rx0, ry0, rx1, ry1, segsU, segsV, fn) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
    const len = Math.hypot(dx, dy, dz) || 1;
    const tx = dx / len, ty = dy / len, tz = dz / len;
    let ux = -ty, uy = tx, uz = 0;
    if (Math.hypot(ux, uy) < 0.05) { ux = 1; uy = 0; uz = 0; }
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux;
    for (let iv = 0; iv <= segsV; iv++) {
      const v = iv / segsV;
      const bx = p0[0] + dx * v, by = p0[1] + dy * v, bz = p0[2] + dz * v;
      const rx = rx0 + (rx1 - rx0) * v;
      const ry = ry0 + (ry1 - ry0) * v;
      for (let iu = 0; iu < segsU; iu++) {
        const a = (iu / segsU) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const nx = ux * ca + vx * sa;
        const ny = uy * ca + vy * sa;
        const nz = uz * ca + vz * sa;
        const px = bx + ux * ca * rx + vx * sa * ry;
        const py = by + uy * ca * rx + vy * sa * ry;
        const pz = bz + uz * ca * rx + vz * sa * ry;
        const p = proj(px, py, pz);
        dot3(p[0], p[1], p[2], fn(a, v, nx, ny, nz, px, py, pz));
      }
    }
  }

  function drawRibbon(pts, halfW, thick, colFn) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      for (let s = 0; s <= 12; s++) {
        const u = s / 12;
        const t = (i + u) / (pts.length - 1);
        const mx = a[0] + (b[0] - a[0]) * u;
        const my = a[1] + (b[1] - a[1]) * u;
        const mz = a[2] + (b[2] - a[2]) * u;
        const w = halfW * (1 - t * 0.2);
        for (let q = -w; q <= w; q += 0.55) {
          for (let h = -thick; h <= thick; h += 0.65) {
            const p = proj(mx + q * 0.85, my + q * 0.35 + h, mz);
            dot3(p[0], p[1], p[2], colFn(t, q / w, h));
          }
        }
      }
    }
  }

  function spark(x, y, r, c) {
    for (let i = -r; i <= r; i++) {
      dot3(x + i, y, 80, c);
      dot3(x, y + i, 80, c);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const w = Math.sin(t * Math.PI / 24);
    const w2 = Math.cos(t * Math.PI / 24);
    const bob = w * 0.8;
    const sheenPos = -4 + ((t + 6) % 36) * 0.55;

    // 1. Hakama legs (flared dark navy split trousers)
    drawTube([-6.5, 0, -2 + bob], [-9.2, 0.8, -24 + bob], 6.4, 5.2, 8.2, 6.2, 52, 42,
      (a, v, nx, ny, nz) => {
        const pleat = Math.sin(a * 5) > 0.3 ? -0.18 : 0.08;
        return shade(nx + pleat, ny, nz, navy);
      });
    drawTube([6.5, 0, -2 + bob], [9.2, 0.8, -24 + bob], 6.4, 5.2, 8.2, 6.2, 52, 42,
      (a, v, nx, ny, nz) => {
        const pleat = Math.sin(a * 5) > 0.3 ? -0.18 : 0.08;
        return shade(nx + pleat, ny, nz, navy);
      });

    // Dark interior openings at bottom cuffs
    for (const lx of [-9.2, 9.2]) {
      for (let r = 0; r <= 6.2; r += 0.6) {
        for (let a = 0; a < Math.PI * 2; a += 0.16) {
          const p = proj(lx + Math.cos(a) * r, 0.8 + Math.sin(a) * r * 0.72, -24 + bob);
          dot3(p[0], p[1], p[2] - 0.5, 1);
        }
      }
    }

    // 2. Torso gi with shoulder breadth and hollow neck
    for (let iz = 0; iz <= 60; iz++) {
      const v = iz / 60;
      const z = -1 + v * 28 + bob;
      const rx = 10.6 + v * 5.8 - (v > 0.84 ? (v - 0.84) * 26 : 0);
      const ry = 7.4 + v * 2.0 - (v > 0.84 ? (v - 0.84) * 14 : 0);
      for (let iu = 0; iu < 88; iu++) {
        const a = (iu / 88) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const px = ca * rx, py = sa * ry;
        const p = proj(px, py, z);
        let c;
        // Front V-opening revealing silver chainmail & crossed collar
        const frontV = sa > 0.25 && Math.abs(ca) < 0.22 + (v - 0.4) * 0.52 && v > 0.42;
        if (frontV) {
          if (Math.abs(Math.abs(ca) - (0.14 + (v - 0.4) * 0.5)) < 0.13) {
            c = ca < 0 ? 4 : 3;
          } else {
            const checker = ((Math.round(px * 0.9) + Math.round(z * 0.9)) & 1);
            c = checker ? 8 : (z > 15 + bob ? 7 : 6);
            if (Math.abs((px + z * 0.55) - sheenPos) < 2.1 && checker) c = 9;
          }
        } else {
          // Crossed lapel diagonal highlight
          if (sa > 0.3 && Math.abs(px + (v - 0.35) * 12) < 1.5 && v > 0.2 && v < 0.52) c = 5;
          else c = shade(ca, sa, v > 0.85 ? 0.55 : 0.1, navy);
        }
        dot3(p[0], p[1], p[2], c);
      }
    }
    // Hollow dark collar interior
    for (let r = 0; r <= 6.2; r += 0.55) {
      for (let a = 0; a < Math.PI * 2; a += 0.15) {
        const p = proj(Math.cos(a) * r, Math.sin(a) * r * 0.72, 26.2 + bob);
        dot3(p[0], p[1], p[2] + (r > 5.0 ? 0.6 : -0.6), r > 5.0 ? 4 : 1);
      }
    }

    // 3. Diagonal outstretched sleeves + crimson forearm bracers
    const sides = [-1, 1];
    for (const s of sides) {
      const sh = [s * 14.2, 0.2, 21 + bob];
      const el = [s * 24.5, s > 0 ? 2.5 : -0.8, 12.5 + bob];
      const wr = [s * 27.5, s > 0 ? 5.8 : 2.8, 4.5 + bob];
      drawTube(sh, el, 6.2, 5.2, 5.4, 4.6, 40, 32,
        (a, v, nx, ny, nz) => shade(nx, ny, nz, navy));
      drawTube(el, wr, 4.8, 4.4, 4.0, 3.8, 36, 26,
        (a, v, nx, ny, nz) => {
          if (v > 0.16 && v < 0.86) {
            const stud = Math.abs(v - 0.5) < 0.1 && Math.abs(ny - 0.7) < 0.3;
            if (stud) return 16;
            const c = shade(nx, ny, nz, red);
            return c === 14 && v < 0.45 ? 15 : c;
          }
          return 1;
        });
      // Bracer dark cuff rim
      for (let r = 0; r <= 3.6; r += 0.5) {
        for (let a = 0; a < Math.PI * 2; a += 0.25) {
          const p = proj(wr[0] + Math.cos(a) * r * 0.8, wr[1] + Math.sin(a) * r * 0.5, wr[2]);
          dot3(p[0], p[1], p[2] - 0.3, 1);
        }
      }
    }

    // 4. Red obi waist sash + front-left knot
    for (let iz = 0; iz <= 20; iz++) {
      const v = iz / 20;
      const z = -2.8 + v * 6.4 + bob;
      const rx = 11.4 + Math.sin(v * Math.PI) * 0.7;
      const ry = 8.1 + Math.sin(v * Math.PI) * 0.6;
      for (let iu = 0; iu < 84; iu++) {
        const a = (iu / 84) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const p = proj(ca * rx, sa * ry, z);
        const c = (v > 0.44 && v < 0.58 && sa > 0.2) ? 14 : shade(ca, sa, 0.2, red);
        dot3(p[0], p[1], p[2], v > 0.72 && sa > 0.3 && ca < 0 ? 15 : c);
      }
    }
    // Sash knot
    for (let dx = -3.4; dx <= 3.4; dx += 0.5) {
      for (let dz = -2.8; dz <= 2.8; dz += 0.5) {
        const r2 = (dx / 3.4) ** 2 + (dz / 2.8) ** 2;
        if (r2 > 1) continue;
        const dy = Math.sqrt(1 - r2) * 2.5;
        const p = proj(-1.2 + dx, 8.6 + dy, 0.2 + dz + bob);
        dot3(p[0], p[1], p[2], dx + dz < -1.0 ? 15 : (dx < 1.2 ? 13 : 11));
      }
    }

    // 5. Billowing twin red sash tails in wind
    const tailL = [
      [-2.8, 9.0, -1.2 + bob],
      [-7.5 + w * 1.4, 9.8, -8.5 + bob],
      [-13.0 + w * 3.0 + w2 * 0.8, 10.2, -16.5 + bob],
      [-18.0 + w * 4.5 + w2 * 1.2, 10.5, -24.2 + bob]
    ];
    const tailR = [
      [1.2, 8.8, -1.2 + bob],
      [6.2 + w * 1.2, 9.4, -8.2 + bob],
      [11.8 + w * 2.6 + w2 * 0.7, 9.8, -16.2 + bob],
      [16.8 + w * 4.0 + w2 * 1.2, 10.2, -23.8 + bob]
    ];
    drawRibbon(tailL, 2.7, 0.8, (t, q, h) => h < 0 ? 10 : (q < -0.25 ? 14 : (q < 0.45 ? 13 : 12)));
    drawRibbon(tailR, 2.7, 0.8, (t, q, h) => h < 0 ? 10 : (q < -0.25 ? 14 : (q < 0.45 ? 13 : 12)));

    // Chainmail sparkle (visible at frame 0 as showcase glint too!)
    const sp = t >= 42 || t < 8 ? pulse((t + 6) % 48, 0, 5, 6, 14) : pulse(t, 12, 17, 18, 24);
    if (sp > 0.2) {
      const m = proj(-0.5, 8.8, 17.5 + bob);
      spark(Math.round(m[0]), Math.round(m[1]), Math.round(2.5 * sp), 9);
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
return ninjagarb_iso;
},
function(){
const cybervisor_iso = (() => {
  // サイバーバイザー　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#241c38", // 1 deep frame shadow
    "#35314e", // 2 dark slate
    "#505478", // 3 mid slate
    "#788eb7", // 4 silver dark
    "#abc4e5", // 5 silver mid
    "#daeefe", // 6 silver light
    "#fffefb", // 7 white
    "#0f7291", // 8 cyan deep
    "#18a9c9", // 9 cyan mid
    "#38dcf5", // 10 neon cyan
    "#99f4ff", // 11 cyan bright
    "#e0ffff"  // 12 cyan white
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.58, pitch = 0.44;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    const rx = x * cy + y * sy;
    const ry = -x * sy + y * cy;
    return [42 + rx, 40 + ry * sp - z * cp, ry * cp + z * sp];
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
    const bob = Math.sin(t * Math.PI / 24) * 1.4;
    const scanA = -1.08 + ((t + 16) % 48) / 48 * 2.16; // starts bright across front on frame 0

    // Curved wrap-around visor geometry (centered at head cavity origin, open toward -y back)
    const rx = 25.5, ry = 22.0;

    // 1. Back inner dark temple band & arms receding smoothly behind
    for (let s = -1; s <= 1; s += 2) {
      for (let i = 0; i <= 50; i++) {
        const u = i / 50;
        const a = s * (1.28 + u * 0.95);
        const x = Math.sin(a) * (rx - 0.5);
        const y = Math.cos(a) * (ry - 0.5) - u * 10.5;
        const zTop = 5.6 - u * 3.8 + bob;
        const zBot = -1.8 + u * 1.4 + bob;
        for (let z = zBot; z <= zTop; z += 0.65) {
          for (let th = -2.2; th <= 1.2; th += 0.8) {
            const p = proj(x + Math.sin(a) * th, y + Math.cos(a) * th, z);
            const outer = th > 0.2;
            const c = z > zTop - 1.2 ? (outer ? 6 : 4) : (outer ? (u < 0.45 ? 5 : 4) : 2);
            dot3(p[0], p[1], p[2], u > 0.86 ? 1 : c);
          }
        }
      }
    }

    // 2. Curved silver top brow housing (thick 3D rounded arch with inner overhang)
    for (let ia = 0; ia <= 160; ia++) {
      const a = -1.36 + (ia / 160) * 2.72;
      const sa = Math.sin(a), ca = Math.cos(a);
      const rOff = (Math.abs(a) < 0.22 ? 0.8 : 0);
      for (let iz = 0; iz <= 14; iz++) {
        const v = iz / 14;
        const z = 4.5 + v * 6.8 + bob;
        for (let th = -3.8; th <= 1.8; th += 0.65) {
          const x = sa * (rx + th + rOff);
          const y = ca * (ry + th + rOff);
          const p = proj(x, y, z);
          let c;
          if (v > 0.72) c = sa < 0.25 ? 7 : 6;
          else if (th < -1.5) c = v > 0.3 ? 3 : 2;
          else if (Math.abs(a) < 0.16 && v < 0.45) c = 3;
          else c = sa < -0.1 ? 6 : (sa < 0.45 ? 5 : 4);
          if (Math.abs(a + 0.35) < 0.1 && v > 0.2 && v < 0.55 && th > 0) c = 2;
          dot3(p[0], p[1], p[2], c);
        }
      }
    }

    // 3. Curved translucent cyan lens skirt with lower nose cutout
    for (let ia = 0; ia <= 170; ia++) {
      const a = -1.30 + (ia / 170) * 2.60;
      const sa = Math.sin(a), ca = Math.cos(a);
      const noseCut = Math.max(0, 1 - Math.abs(a) / 0.28) * 6.2;
      const sideTaper = Math.max(0, (Math.abs(a) - 0.82) / 0.48) * 8.5;
      const zTop = 5.4 + bob;
      const zBot = -10.8 + noseCut + sideTaper + bob;
      for (let z = zBot; z <= zTop; z += 0.5) {
        const v = (z - zBot) / Math.max(1, zTop - zBot);
        // Slightly inward-angled aerodynamic visor shield
        const tilt = (1 - v) * -1.4;
        const x = sa * (rx + 0.6 + tilt);
        const y = ca * (ry + 0.6 + tilt);
        const p = proj(x, y, z);
        const da = Math.abs(a - scanA);
        let c;
        // Back inner side visible through curves uses deeper cyan
        const innerTint = (z < zBot + 1.5 || z > zTop - 1.0);
        if (innerTint) c = z > zTop - 1.0 ? 11 : 10;
        else if (Math.abs(a + 0.52) < 0.18 && v > 0.28 && v < 0.85) c = v > 0.6 ? 12 : 11;
        else if (sa < -0.25) c = 10;
        else if (sa < 0.35) c = v > 0.55 ? 10 : 9;
        else c = 8;
        // Horizontal tech scan grid faintly etched
        if ((Math.round(z - bob) & 3) === 0 && c === 9) c = 8;
        // Smooth sweeping bright scan light
        if (da < 0.21) c = da < 0.08 ? 7 : 12;
        else if (da < 0.34 && c < 11) c = 11;
        dot3(p[0], p[1], p[2], c);
      }
    }

    // 4. Crisp lower chrome edge highlight & nose bridge pad
    for (let ia = 0; ia <= 140; ia++) {
      const a = -1.24 + (ia / 140) * 2.48;
      const sa = Math.sin(a), ca = Math.cos(a);
      const noseCut = Math.max(0, 1 - Math.abs(a) / 0.28) * 6.2;
      const sideTaper = Math.max(0, (Math.abs(a) - 0.82) / 0.48) * 8.5;
      const zBot = -10.8 + noseCut + sideTaper + bob;
      const p = proj(sa * (rx - 0.8), ca * (ry - 0.8), zBot - 0.3);
      dot3(p[0], p[1], p[2] + 0.6, Math.abs(a) < 0.2 ? 3 : 11);
    }

    // 5. Side silver ear-pod housing + blinking LED
    const podA = -1.26;
    const ledOn = (t % 24) < 12;
    for (let u = -3.8; u <= 3.8; u += 0.55) {
      for (let v = -4.2; v <= 4.2; v += 0.55) {
        if (u * u / 15 + v * v / 18 > 1) continue;
        const a = podA + u * 0.04;
        const x = Math.sin(a) * (rx + 1.8);
        const y = Math.cos(a) * (ry + 1.8);
        const z = 4.2 + v + bob;
        const p = proj(x, y, z);
        let c = v > 1.2 ? 6 : (u < 0 ? 5 : 3);
        if (Math.hypot(u, v) < 1.7) c = ledOn ? 12 : 9;
        dot3(p[0], p[1], p[2] + 1.2, c);
      }
    }

    // Crisp showcase sparkle on front-right lens brow
    if (t < 10 || (t >= 30 && t < 40)) {
      const sp = proj(Math.sin(0.68) * (rx + 1.5), Math.cos(0.68) * (ry + 1.5), 7.8 + bob);
      spark(Math.round(sp[0]), Math.round(sp[1]), t % 10 < 5 ? 2 : 1, 7);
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
return cybervisor_iso;
},
function(){
const spacehelmet_iso = (() => {
  // 宇宙ヘルメット　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#35314e", // 1 dark slate
    "#505478", // 2 mid slate
    "#5b668c", // 3 white shadow deep
    "#8996ba", // 4 white shadow
    "#c3cde6", // 5 white mid
    "#e6ecf7", // 6 white light
    "#fffefb", // 7 pure white
    "#ad531d", // 8 gold dark
    "#d97a12", // 9 gold mid
    "#ffc523", // 10 gold bright
    "#ffed76", // 11 gold light
    "#fffbd0", // 12 gold pale
    "#072e29", // 13 green dark
    "#045740", // 14 green off
    "#22c975", // 15 green mid
    "#6cf09b", // 16 green on
    "#c4ffd6", // 17 green spec
    "#7a1536", // 18 red dark
    "#f33743"  // 19 red stripe
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = 0.56, pitch = 0.38;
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

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const sweep = -0.75 + ((t + 18) % 48) / 48 * 1.95; // bright band on visor at frame 0
    const blink = (t % 24) < 12;

    const R = 25.2;

    // 1. Thick neck seal collar ring at bottom (open hollow ring in 3/4 view)
    for (let iz = 0; iz <= 14; iz++) {
      const v = iz / 14;
      const z = -26.5 + v * 9.0;
      const rad = 18.8 + (1 - v) * 2.4;
      for (let ia = 0; ia < 96; ia++) {
        const a = (ia / 96) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const p = proj(ca * rad, sa * rad, z);
        let c = v > 0.72 ? 5 : (v < 0.25 ? 1 : (ca < -0.15 ? 4 : (sa > 0.2 ? 2 : 1)));
        if (Math.abs(v - 0.5) < 0.14 && ia % 12 < 3) c = 1;
        dot3(p[0], p[1], p[2], c);
      }
    }
    // Dark hollow inside neck ring
    for (let r = 0; r <= 17.5; r += 0.9) {
      for (let ia = 0; ia < 72; ia++) {
        const a = (ia / 72) * Math.PI * 2;
        const p = proj(Math.cos(a) * r, Math.sin(a) * r, -26.4);
        dot3(p[0], p[1], p[2] - 2, 0);
      }
    }

    // 2. Main spherical helmet shell + convex recessed gold reflective visor
    for (let lat = -1.15; lat <= 1.56; lat += 0.032) {
      const cl = Math.cos(lat), sl = Math.sin(lat);
      const rRing = R * cl;
      const segs = Math.max(20, Math.ceil(rRing * 5.8));
      for (let j = 0; j < segs; j++) {
        const lon = (j / segs) * Math.PI * 2;
        const nx = Math.sin(lon) * cl;
        const ny = Math.cos(lon) * cl;
        const nz = sl;
        // Visor aperture facing front (+y)
        const vDist = (nx / 0.72) ** 2 + ((nz - 0.08) / 0.58) ** 2;
        const isVisor = ny > 0.15 && vDist < 0.92;
        const isFrame = ny > 0.1 && vDist >= 0.92 && vDist < 1.15;
        const rr = isVisor ? R + 0.5 : (isFrame ? R + 0.9 : R);
        const px = nx * rr, py = ny * rr, pz = nz * rr + 1.5;
        const p = proj(px, py, pz);
        let c;
        if (isFrame) {
          c = nz > 0.35 ? 4 : (nx < -0.2 ? 2 : 1);
        } else if (isVisor) {
          // Gold reflective visor with spherical light & horizon gradient
          const l = nx * -0.45 + ny * 0.48 + nz * 0.72;
          if (l > 0.74) c = 12;
          else if (l > 0.46) c = 11;
          else if (l > 0.14) c = 10;
          else if (l > -0.18) c = 9;
          else c = 8;
          // Reflected warm horizon dip
          if (nz < -0.22 && nz > -0.34 && c === 9) c = 8;
          // Sweeping white reflection band across visor
          const band = (nx * 0.85 + nz * 0.45) - sweep;
          if (Math.abs(band) < 0.16) c = Math.abs(band) < 0.07 ? 7 : 12;
        } else {
          // Smooth white shell + red mission stripe along lower side
          const l = nx * -0.5 + ny * 0.35 + nz * 0.78;
          if (Math.abs(nz + 0.42) < 0.085 && ny < 0.35 && Math.abs(nx) > 0.45) {
            c = l > 0.0 ? 19 : 18;
          } else if (l > 0.68) c = 7;
          else if (l > 0.42) c = 6;
          else if (l > 0.12) c = 5;
          else if (l > -0.24) c = 4;
          else c = 3;
          // Subtle panel seam across crown
          if (Math.abs(nx) < 0.045 && nz > 0.56) c = 4;
        }
        dot3(p[0], p[1], p[2], c);
      }
    }

    // 3. Left ear comm-pod with green status LED
    for (let u = -6.5; u <= 6.5; u += 0.55) {
      for (let v = -6.5; v <= 6.5; v += 0.55) {
        const d2 = u * u + v * v;
        if (d2 > 42) continue;
        const depth = Math.sqrt(Math.max(0, 1 - d2 / 46)) * 3.8;
        const p = proj(-R - depth + 0.5, u, v + 1.0);
        let c = v > 2 ? 4 : (u < -1 ? 2 : 1);
        if (d2 > 29 && d2 <= 42) c = 2;
        if (u > 0.5 && u < 4.0 && v > -2.5 && v < 2.2) {
          c = blink ? (v > 0.6 ? 17 : 16) : (v > 0.6 ? 15 : 14);
        }
        dot3(p[0], p[1], p[2] + 2, c);
      }
    }
    if (blink && (t % 24) < 5) {
      const lp = proj(-R - 4.0, 2.2, 1.0);
      spark(Math.round(lp[0]), Math.round(lp[1]), 2, 17);
    }

    // Upper visor sparkle
    const sp = pulse(t, 12, 16, 17, 22);
    if (sp > 0.2) {
      const gp = proj(6.0, 22.5, 9.5);
      spark(Math.round(gp[0]), Math.round(gp[1]), Math.round(2.5 * sp), 7);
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
return spacehelmet_iso;
},
function(){
const irongauntlets_iso = (() => {
  // 鉄のガントレット　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#35314e", // 1 steel darkest
    "#505478", // 2 steel dark
    "#788eb7", // 3 steel mid
    "#abc4e5", // 4 steel light
    "#daeefe", // 5 steel bright
    "#fffefb", // 6 white glint
    "#883b20", // 7 gold dark
    "#ad531d", // 8 gold brown
    "#d97a12", // 9 gold mid
    "#ffc523", // 10 gold bright
    "#fffbd0"  // 11 gold pale
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.34, pitch = 0.56;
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

  function steelShade(nx, ny, nz, near, glint) {
    const l = nx * -0.4 + ny * 0.35 + nz * 0.85 + glint;
    if (near) {
      if (l > 0.88) return 6;
      if (l > 0.58) return 5;
      if (l > 0.25) return 4;
      if (l > -0.1) return 3;
      if (l > -0.44) return 2;
      return 1;
    }
    if (l > 0.56) return 4;
    if (l > 0.18) return 3;
    if (l > -0.22) return 2;
    return 1;
  }

  function goldShade(nx, ny, nz) {
    const l = nx * -0.4 + ny * 0.35 + nz * 0.85;
    if (l > 0.62) return 11;
    if (l > 0.24) return 10;
    if (l > -0.12) return 9;
    if (l > -0.42) return 8;
    return 7;
  }

  function drawGauntlet(ox, oy, oz, near, curl, sheenX) {
    // Bold flared conical steel cuff (-26 -> -9)
    for (let ix = 0; ix <= 44; ix++) {
      const u = ix / 44;
      const x = ox - 26 + u * 17;
      const ry = 9.0 - u * 1.6;
      const rz = 7.4 - u * 1.3;
      for (let ia = 0; ia < 64; ia++) {
        const a = (ia / 64) * Math.PI * 2;
        const ny = Math.cos(a), nz = Math.sin(a);
        const px = x, py = oy + ny * ry, pz = oz + nz * rz;
        const p = proj(px, py, pz);
        const isTrim = u > 0.78 || (u > 0.05 && u < 0.19);
        const g = Math.abs(px - sheenX) < 3.5 && near ? 0.55 : 0;
        let c;
        if (u > 0.73 && u <= 0.78) c = 1;
        else if (isTrim) c = goldShade(-0.2, ny, nz);
        else c = steelShade(-0.15, ny, nz, near, g);
        dot3(p[0], p[1], p[2], c);
      }
    }
    // Hollow dark cuff opening facing -x
    for (let r = 0; r <= 7.0; r += 0.65) {
      for (let ia = 0; ia < 44; ia++) {
        const a = (ia / 44) * Math.PI * 2;
        const p = proj(ox - 26, oy + Math.cos(a) * r * 1.15, oz + Math.sin(a) * r * 0.92);
        dot3(p[0], p[1], p[2] - 0.5, 1);
      }
    }

    // 3 overlapping heavy steel backhand plates (-9 -> +10)
    for (let plate = 0; plate < 3; plate++) {
      const x0 = ox - 9 + plate * 6.0;
      for (let ix = 0; ix <= 16; ix++) {
        const u = ix / 16;
        const x = x0 + u * 6.8;
        const ry = 7.8 + plate * 0.4 + (1 - u) * 0.75;
        const rz = 6.3 + (1 - u) * 1.0;
        for (let ia = 0; ia < 60; ia++) {
          const a = (ia / 60) * Math.PI * 2;
          const ny = Math.cos(a), nz = Math.sin(a);
          const p = proj(x, oy + ny * ry, oz + nz * rz);
          const seam = u > 0.84;
          const rivet = u > 0.35 && u < 0.52 && (Math.abs(ny + 0.6) < 0.14 || Math.abs(ny - 0.6) < 0.14) && nz > 0.5;
          const g = Math.abs(x - sheenX) < 3.5 && near ? 0.65 : 0;
          dot3(p[0], p[1], p[2], seam ? 1 : (rivet ? 6 : steelShade(0, ny, nz, near, g)));
        }
      }
    }

    // Sculpted knuckle guard ridge
    for (let ky = -8.6; ky <= 8.6; ky += 0.5) {
      for (let ka = -0.6; ka <= 1.8; ka += 0.11) {
        const p = proj(ox + 10.6 + Math.cos(ka) * 1.7, oy + ky, oz + 3.2 + Math.sin(ka) * 2.5);
        dot3(p[0], p[1], p[2] + 0.7, ka > 0.75 ? (near ? 5 : 4) : (ka < -0.2 ? 1 : (near ? 3 : 2)));
      }
    }

    // 4 chunky articulated armored fingers curling clearly
    const fyArr = [-6.2, -2.1, 2.0, 6.1];
    const flen = [12.2, 13.8, 12.8, 10.4];
    for (let fi = 0; fi < 4; fi++) {
      const fy = oy + fyArr[fi];
      let cx = ox + 10.8, cz = oz + 1.8;
      for (let seg = 0; seg < 3; seg++) {
        const ang = (0.18 + curl * 0.76) * (seg + 0.75);
        const l = flen[fi] / 3;
        const nx = cx + Math.cos(ang) * l;
        const nz = cz - Math.sin(ang) * l;
        for (let s = 0; s <= 12; s++) {
          const u = s / 12;
          const bx = cx + (nx - cx) * u;
          const bz = cz + (nz - cz) * u;
          for (let ia = 0; ia < 26; ia++) {
            const a = (ia / 26) * Math.PI * 2;
            const py = fy + Math.cos(a) * 1.9;
            const pz = bz + Math.sin(a) * 1.75;
            const p = proj(bx, py, pz);
            dot3(p[0], p[1], p[2], s === 11 ? 1 : steelShade(Math.sin(ang), Math.cos(a), Math.sin(a), near, 0));
          }
        }
        cx = nx; cz = nz;
      }
    }

    // Heavy armored thumb
    let tx = ox + 1.5, ty = oy + 7.8, tz = oz - 0.6;
    for (let seg = 0; seg < 2; seg++) {
      const nx = tx + 5.2 - curl * seg * 1.8;
      const ny = ty + 3.4 - curl * seg * 1.6;
      const nz = tz - 1.4 - curl * 1.3;
      for (let s = 0; s <= 14; s++) {
        const u = s / 14;
        const bx = tx + (nx - tx) * u, by = ty + (ny - ty) * u, bz = tz + (nz - tz) * u;
        for (let ia = 0; ia < 24; ia++) {
          const a = (ia / 24) * Math.PI * 2;
          const p = proj(bx, by + Math.cos(a) * 2.25, bz + Math.sin(a) * 2.05);
          dot3(p[0], p[1], p[2], s === 13 ? 1 : steelShade(0.1, Math.cos(a), Math.sin(a), near, 0));
        }
      }
      tx = nx; ty = ny; tz = nz;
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
    const curl = pulse(t, 10, 20, 26, 36);
    const sheenX = -20 + (t / 48) * 50;

    drawGauntlet(-6, -15.0, 12.0, false, 0.14, -99);
    drawGauntlet(6, 12.0, -6.5, true, curl, sheenX);

    if (t >= 18 && t < 30) {
      const sp = proj(16, 12.0, -3.2);
      spark(Math.round(sp[0]), Math.round(sp[1]), Math.round(2.5 * pulse(t, 18, 23, 25, 30)), 6);
    } else if (t < 6) {
      const sp = proj(-11, 12.0, 0.2);
      spark(Math.round(sp[0]), Math.round(sp[1]), 2, 11);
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
return irongauntlets_iso;
},
function(){
const ironboots_iso = (() => {
  // 鉄のブーツ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#26243b", // 1 sole dark
    "#35314e", // 2 steel shadow
    "#505478", // 3 steel dark
    "#788eb7", // 4 steel mid
    "#abc4e5", // 5 steel light
    "#daeefe", // 6 steel bright
    "#fffefb", // 7 glint
    "#361a19", // 8 leather shadow
    "#5c2a1e", // 9 leather dark
    "#8a4224", // 10 leather mid
    "#e08e4a", // 11 leather light
    "#ffc523", // 12 buckle gold
    "#fffbd0"  // 13 buckle glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.45, pitch = 0.45;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    const rx = x * cy + y * sy;
    const ry = -x * sy + y * cy;
    return [40 + rx, 44 + ry * sp - z * cp, ry * cp + z * sp];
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

  function steelShade(nx, ny, nz, near, glint) {
    const l = nx * -0.45 + ny * 0.4 + nz * 0.78 + glint;
    if (near) {
      if (l > 0.85) return 7;
      if (l > 0.6) return 6;
      if (l > 0.28) return 5;
      if (l > -0.08) return 4;
      if (l > -0.42) return 3;
      return 2;
    }
    if (l > 0.55) return 5;
    if (l > 0.18) return 4;
    if (l > -0.25) return 3;
    return 2;
  }

  function drawBoot(ox, oy, oz, near, lift, sheenZ) {
    const ang = -lift * 0.22;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Rotate around heel pivot (-5, 0, -22)
    function xform(lx, ly, lz) {
      const rx = lx + 6, rz = lz + 22;
      const nx = rx * ca - rz * sa - 6;
      const nz = rx * sa + rz * ca - 22;
      return [ox + nx, oy + ly, oz + nz + lift * 2.0];
    }

    // 1. Tall steel greave shin shaft (-16 -> +21)
    for (let iz = 0; iz <= 64; iz++) {
      const v = iz / 64;
      const z = -15 + v * 36;
      const rX = 7.4 + v * 1.4;
      const rY = 7.0 + v * 1.1;
      for (let ia = 0; ia < 60; ia++) {
        const a = (ia / 60) * Math.PI * 2;
        const nx = Math.cos(a), ny = Math.sin(a);
        const q = xform(nx * rX, ny * rY, z);
        const p = proj(q[0], q[1], q[2]);
        let c;
        const strap = (v > 0.68 && v < 0.79) || (v > 0.28 && v < 0.39);
        if (strap) {
          if (ny > 0.5 && Math.abs(nx - 0.18) < 0.36) c = nx > 0.1 && ny > 0.85 ? 13 : 12;
          else c = nx < -0.2 ? 11 : (ny > 0 ? 10 : 8);
        } else if (v > 0.91) {
          c = nx < 0.1 ? (near ? 6 : 5) : 4;
        } else {
          const g = near && Math.abs(z - sheenZ) < 2.8 ? 0.6 : 0;
          c = steelShade(nx, ny, 0.15, near, g);
          if (Math.abs(nx - 0.0) < 0.06 && ny > 0.7) c = 2; // center ridge
        }
        dot3(p[0], p[1], p[2], c);
      }
    }

    // Hollow ankle top interior
    for (let r = 0; r <= 7.6; r += 0.7) {
      for (let ia = 0; ia < 42; ia++) {
        const a = (ia / 42) * Math.PI * 2;
        const q = xform(Math.cos(a) * r * 1.05, Math.sin(a) * r * 0.92, 20.6);
        const p = proj(q[0], q[1], q[2]);
        dot3(p[0], p[1], p[2] - 0.6, r > 6.8 ? 4 : 2);
      }
    }

    // 2. Stepped armored foot + toe sabaton projecting along +x
    for (let ix = 0; ix <= 44; ix++) {
      const u = ix / 44;
      const x = -8.2 + u * 27.5;
      const halfW = 7.4 - Math.pow(Math.max(0, u - 0.55) / 0.45, 1.5) * 4.4;
      const topZ = -12.0 - u * 4.2 + (u < 0.3 ? (0.3 - u) * 14 : 0) - Math.pow(Math.max(0, u - 0.6) / 0.4, 2) * 3.8;
      for (let iy = -halfW; iy <= halfW; iy += 0.6) {
        const ny = iy / Math.max(1, halfW);
        const arch = Math.sqrt(Math.max(0, 1 - ny * ny));
        for (let iz = 0; iz <= 18; iz++) {
          const vz = iz / 18;
          const z = -22.5 + vz * (topZ + 22.5) * (0.45 + 0.55 * arch);
          const q = xform(x, iy, z);
          const p = proj(q[0], q[1], q[2]);
          let c;
          if (z < -19.2) c = 1; // thick dark iron sole
          else if (Math.abs(u - 0.48) < 0.05 || Math.abs(u - 0.72) < 0.05) c = 2;
          else {
            const g = near && Math.abs(x - (sheenZ + 6)) < 2.8 ? 0.5 : 0;
            c = steelShade(u > 0.7 ? 0.7 : 0.25, ny * 0.7, arch, near, g);
          }
          dot3(p[0], p[1], p[2], c);
        }
      }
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
    const lift = pulse(t, 6, 14, 18, 26);
    const sheenZ = 22 - (t / 48) * 44;

    drawBoot(-12.5, -10.5, 4, false, 0, -99);
    drawBoot(6.5, 9.5, -3, true, lift, sheenZ);

    if (t >= 28 && t < 38) {
      const sp = proj(6.5, 17.5, 6.0 + lift * 2);
      spark(Math.round(sp[0]), Math.round(sp[1]), Math.round(2.5 * pulse(t, 28, 32, 34, 38)), 7);
    } else if (t < 8) {
      const sp = proj(8.0, 17.8, 12.0);
      spark(Math.round(sp[0]), Math.round(sp[1]), 2, 13);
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
return ironboots_iso;
},
function(){
const wingedshoes_iso = (() => {
  // 翼の靴　12fps・36コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#5b668c", // 1 white shadow deep
    "#8996ba", // 2 white shadow
    "#c3cde6", // 3 white mid
    "#e6ecf7", // 4 white light
    "#fffefb", // 5 white pure
    "#883b20", // 6 gold dark
    "#ad531d", // 7 gold shade
    "#d97a12", // 8 gold mid
    "#ffc523", // 9 gold bright
    "#ffed76", // 10 gold light
    "#fffbd0"  // 11 gold pale
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.45, pitch = 0.48;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    const rx = x * cy + y * sy;
    const ry = -x * sy + y * cy;
    return [41 + rx, 44 + ry * sp - z * cp, ry * cp + z * sp];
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

  function drawWing(bx, by, bz, side, flap) {
    const ca = Math.cos(flap), sa = Math.sin(flap);
    const lens = [20.5, 16.5, 12.5, 9.0];
    const zOffs = [4.0, 0.8, -2.0, -4.4];
    for (let f = 0; f < 4; f++) {
      const len = lens[f];
      for (let i = 0; i <= 32; i++) {
        const u = i / 32;
        const lx = -u * len;
        const ly = side * (u * 8.0 * ca + 1.4);
        const lz = zOffs[f] + u * (13.0 - f * 2.1) + Math.sin(u * Math.PI) * 2.8 + side * u * 7.2 * sa;
        const halfH = (3.2 - f * 0.2) * (1 - u * 0.5);
        for (let h = -halfH; h <= halfH; h += 0.62) {
          const p = proj(bx + lx, by + ly, bz + lz + h);
          let c = h > halfH * 0.28 ? 5 : (h > -halfH * 0.28 ? 4 : (f >= 2 ? 2 : 3));
          if (u < 0.14 && f <= 2) c = h > 0 ? 10 : 9;
          if (h < -halfH + 0.65 && f > 0) c = 1;
          dot3(p[0], p[1], p[2], c);
        }
      }
    }
  }

  function drawShoe(ox, oy, oz, near, flap) {
    // Wings sprout cleanly from both sides of the HEEL
    drawWing(ox - 8.2, oy - 5.2, oz + 2.8, -1, flap);
    drawWing(ox - 8.2, oy + 5.2, oz + 2.8, 1, flap);

    // Crisp white winged shoe body (-9.5 heel -> +19 toe)
    for (let ix = 0; ix <= 48; ix++) {
      const u = ix / 48;
      const x = -9.5 + u * 28.5;
      const halfW = 6.2 - Math.pow(Math.max(0, u - 0.52) / 0.48, 1.5) * 3.8;
      const h = u < 0.44 ? 14.2 - u * 11.5 : 9.1 - Math.pow((u - 0.44) / 0.56, 1.3) * 5.0;
      for (let iy = -halfW; iy <= halfW; iy += 0.55) {
        const ny = iy / Math.max(1, halfW);
        const arch = Math.sqrt(Math.max(0, 1 - ny * ny));
        for (let iz = 0; iz <= 24; iz++) {
          const vz = iz / 24;
          const z = -9.0 + vz * h * (0.42 + 0.58 * arch);
          const p = proj(ox + x, oy + iy, oz + z);
          let c;
          if (z < -6.6) {
            c = z < -8.0 ? 6 : (ny < -0.1 ? 10 : (iy > 0.5 ? 8 : 9)); // slim gold sole
          } else if (z < -5.8) {
            c = 1; // crisp seam above sole
          } else if (vz > 0.87 && u < 0.42) {
            c = 9; // golden collar trim
          } else {
            const l = (u > 0.72 ? 0.16 : 0) - ny * 0.42 + vz * 0.82;
            if (l > 0.68) c = near ? 5 : 4;
            else if (l > 0.34) c = 4;
            else if (l > 0.02) c = 3;
            else c = 2;
            // Thin gold chevron stripe along mid-side
            if (Math.abs(u - 0.52 - vz * 0.16) < 0.045 && Math.abs(ny) > 0.65 && z > -5.5 && z < -0.5) {
              c = 9;
            }
          }
          dot3(p[0], p[1], p[2], c);
        }
      }
    }

    // Hollow ankle opening with gold collar rim
    for (let r = 0; r <= 5.4; r += 0.65) {
      for (let ia = 0; ia < 36; ia++) {
        const a = (ia / 36) * Math.PI * 2;
        const p = proj(ox - 3.6 + Math.cos(a) * r * 1.15, oy + Math.sin(a) * r * 0.85, oz + 5.0);
        dot3(p[0], p[1], p[2] + (r > 4.4 ? 0.9 : -0.4), r > 4.4 ? 10 : 1);
      }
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
    const t = ((frame % 36) + 36) % 36;
    const bob = Math.sin(t * Math.PI / 18) * 2.2;
    const flap = Math.sin(t * Math.PI / 4.5) * 0.30;

    drawShoe(-8.5, -11.5, 6.5 + bob, false, flap);
    drawShoe(8.5, 9.5, -1.5 + bob, true, -flap * 0.9);

    if (t % 18 < 8) {
      const sp = proj(25, 10, -2 + bob);
      spark(Math.round(sp[0]), Math.round(sp[1]), t % 18 < 4 ? 2 : 1, 11);
    }
    if ((t + 9) % 18 < 7) {
      const sp = proj(-26, -4, 21 + bob);
      spark(Math.round(sp[0]), Math.round(sp[1]), 1, 5);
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
return wingedshoes_iso;
},
function(){
const powerarmor_iso = (() => {
  // パワードスーツ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#35314e", // 1 dark metal
    "#5b668c", // 2 white shadow deep
    "#8996ba", // 3 white shadow
    "#c3cde6", // 4 white mid
    "#e6ecf7", // 5 white light
    "#fffefb", // 6 pure white
    "#121d4a", // 7 navy deep
    "#1d3880", // 8 blue dark
    "#2661bf", // 9 blue mid
    "#389cf0", // 10 blue bright
    "#85daff", // 11 blue light
    "#18a9c9", // 12 core deep
    "#38dcf5", // 13 core cyan
    "#99f4ff", // 14 core bright
    "#e0ffff"  // 15 core white
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.45, pitch = 0.44;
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

  function drawBox(cx0, cy0, cz0, hx, hy, hz, fn) {
    const step = 0.65;
    for (let x = -hx; x <= hx; x += step) {
      for (let y = -hy; y <= hy; y += step) {
        let p = proj(cx0 + x, cy0 + y, cz0 + hz); dot3(p[0], p[1], p[2], fn(x, y, hz, 0, 0, 1));
        p = proj(cx0 + x, cy0 + y, cz0 - hz); dot3(p[0], p[1], p[2], fn(x, y, -hz, 0, 0, -1));
      }
    }
    for (let x = -hx; x <= hx; x += step) {
      for (let z = -hz; z <= hz; z += step) {
        let p = proj(cx0 + x, cy0 + hy, cz0 + z); dot3(p[0], p[1], p[2], fn(x, hy, z, 0, 1, 0));
        p = proj(cx0 + x, cy0 - hy, cz0 + z); dot3(p[0], p[1], p[2], fn(x, -hy, z, 0, -1, 0));
      }
    }
    for (let y = -hy; y <= hy; y += step) {
      for (let z = -hz; z <= hz; z += step) {
        let p = proj(cx0 + hx, cy0 + y, cz0 + z); dot3(p[0], p[1], p[2], fn(hx, y, z, 1, 0, 0));
        p = proj(cx0 - hx, cy0 + y, cz0 + z); dot3(p[0], p[1], p[2], fn(-hx, y, z, -1, 0, 0));
      }
    }
  }

  function whiteArmor(nx, ny, nz, sheen) {
    const l = nx * -0.45 + ny * 0.4 + nz * 0.8 + sheen;
    if (l > 0.82) return 6;
    if (l > 0.48) return 5;
    if (l > 0.16) return 4;
    if (l > -0.18) return 3;
    return 2;
  }

  function blueArmor(nx, ny, nz) {
    const l = nx * -0.45 + ny * 0.4 + nz * 0.8;
    if (l > 0.55) return 11;
    if (l > 0.25) return 10;
    if (l > -0.1) return 9;
    if (l > -0.4) return 8;
    return 7;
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
    const glow = 0.5 + 0.5 * Math.sin((t + 4) * Math.PI / 12);
    const sheenX = -26 + ((t * 1.45) % 60);

    // 1. Massive chest cuirass box (angled white front + blue collar + hollow dark neck)
    drawBox(0, 0, 8.5, 14.5, 9.6, 10.5, (x, y, z, nx, ny, nz) => {
      const sh = Math.abs((x + z * 0.5) - sheenX) < 3.0 ? 0.55 : 0;
      if (nz > 0.5) {
        if (Math.hypot(x, y) < 6.8) return 1; // hollow dark neck socket
        if (y > 2.2) return blueArmor(nx, ny, nz);
        return whiteArmor(nx, ny, nz, sh);
      }
      if (ny > 0.5) {
        if (z > 5.0) return blueArmor(nx, ny, nz);
        if (Math.abs(x) > 10.8 && Math.abs(z - 1) < 2.5) return 10;
        if (Math.hypot(x, z - 0.5) < 7.8 && Math.hypot(x, z - 0.5) > 5.8) return 1;
        return whiteArmor(nx, ny, nz, sh);
      }
      return whiteArmor(nx, ny, nz, sh);
    });

    // 2. Sculpted shoulder pauldrons (huge sci-fi blue-and-white blocks)
    for (const s of [-1, 1]) {
      drawBox(s * 22.8, 0.5, 15.0, 9.0, 9.2, 8.2, (x, y, z, nx, ny, nz) => {
        const sh = Math.abs((s * 22.8 + x + z * 0.5) - sheenX) < 3.0 ? 0.55 : 0;
        if (nz > 0.5) return Math.abs(x) < 4.5 ? whiteArmor(nx, ny, nz, sh) : blueArmor(nx, ny, nz);
        if (Math.abs(z) < 2.2) return blueArmor(nx, ny, nz);
        if (z < -4.2 && ny > 0.5) return 1; // hollow dark arm vent
        return whiteArmor(nx, ny, nz, sh);
      });
      // Outer angled shoulder trim cap
      drawBox(s * 24.5, 0.5, 7.2, 6.8, 7.0, 3.0, (x, y, z, nx, ny, nz) =>
        Math.abs(y) < 3.0 ? blueArmor(nx, ny, nz) : 1);
    }

    // 3. Segmented heavy waist / abdominal plates
    drawBox(0, 0.4, -7.8, 10.2, 7.8, 5.8, (x, y, z, nx, ny, nz) => {
      if (Math.abs(z) < 1.0 || Math.abs(z - 3.6) < 0.7) return 1;
      if (Math.abs(x) > 5.8 && ny > 0.5) return whiteArmor(nx, ny, nz, 0);
      return blueArmor(nx, ny, nz);
    });

    // 4. Pelvis & thigh armor plates
    drawBox(0, 0.2, -16.8, 13.0, 8.2, 3.8, (x, y, z, nx, ny, nz) => {
      if (Math.abs(x) < 3.8 && ny > 0.5) return blueArmor(nx, ny, nz);
      return whiteArmor(nx, ny, nz, 0);
    });
    for (const s of [-1, 1]) {
      drawBox(s * 9.8, 0.5, -23.5, 5.0, 6.2, 4.4, (x, y, z, nx, ny, nz) =>
        Math.abs(x) < 2.0 ? blueArmor(nx, ny, nz) : whiteArmor(nx, ny, nz, 0));
    }

    // 5. Glowing circular chest reactor core protruding slightly on front face
    const cOuter = glow > 0.5 ? 13 : 10;
    const cMid = glow > 0.35 ? 14 : 12;
    const cCore = glow > 0.65 ? 6 : 15;
    for (let dx = -6.2; dx <= 6.2; dx += 0.45) {
      for (let dz = -6.2; dz <= 6.2; dz += 0.45) {
        const d = Math.hypot(dx, dz);
        if (d > 6.2) continue;
        const p = proj(dx, 10.5, 9.0 + dz);
        let c;
        if (d > 4.9) c = dz > 0 ? 4 : 1;
        else if (d > 3.2) c = cOuter;
        else if (d > 1.7) c = cMid;
        else c = cCore;
        dot3(p[0], p[1], p[2] + 1.0, c);
      }
    }
    if (glow > 0.72) {
      const rp = proj(0, 11.2, 9.0);
      spark(Math.round(rp[0]), Math.round(rp[1]), 3, 6);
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
return powerarmor_iso;
},
function(){
const jetpack_iso = (() => {
  // ジェットパック　12fps・36コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#141021", // 1 nozzle dark
    "#241c38", // 2 strap shadow
    "#3b2e59", // 3 strap highlight
    "#35314e", // 4 silver dark
    "#505478", // 5 silver shade
    "#788eb7", // 6 silver mid
    "#abc4e5", // 7 silver light
    "#daeefe", // 8 silver bright
    "#fffefb", // 9 white
    "#4d0f24", // 10 red darkest
    "#7a1536", // 11 red dark
    "#bd1734", // 12 red mid
    "#f33743", // 13 red bright
    "#ff7f7d", // 14 red hi
    "#ffc7c2", // 15 red spec
    "#121d4a", // 16 flame outer
    "#389cf0", // 17 flame mid
    "#38dcf5", // 18 flame cyan
    "#e0ffff"  // 19 flame hot
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.52, pitch = 0.42;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    const rx = x * cy + y * sy;
    const ry = -x * sy + y * cy;
    return [41 + rx, 37 + ry * sp - z * cp, ry * cp + z * sp];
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

  function redShade(nx, ny, nz) {
    const l = nx * -0.45 + ny * 0.45 + nz * 0.76;
    if (l > 0.72) return 15;
    if (l > 0.44) return 14;
    if (l > 0.14) return 13;
    if (l > -0.18) return 12;
    if (l > -0.46) return 11;
    return 10;
  }

  function silverShade(nx, ny, nz) {
    const l = nx * -0.45 + ny * 0.45 + nz * 0.76;
    if (l > 0.74) return 9;
    if (l > 0.48) return 8;
    if (l > 0.18) return 7;
    if (l > -0.15) return 6;
    if (l > -0.44) return 5;
    return 4;
  }

  function drawTank(tx, ty, bob, tall) {
    const r = 9.0;
    // Domed red nose cone + cylindrical body with silver bands + flared nozzle
    for (let iz = 0; iz <= 64; iz++) {
      const z = -15 + iz * 0.62 + bob;
      let rad = r;
      let kind = 0; // 0 silver, 1 red, 2 nozzle
      if (z > 14 + bob) {
        const s = (z - (14 + bob)) / 10.5;
        if (s > 1) continue;
        rad = r * Math.sqrt(Math.max(0, 1 - s * s));
        kind = 1;
      } else if (z > 4 + bob || (z > -8 + bob && z < -2 + bob)) {
        kind = 0;
      } else if (z >= -2 + bob && z <= 4 + bob) {
        kind = 1;
      } else if (z >= -15 + bob && z <= -8 + bob) {
        const q = (-8 + bob - z) / 7;
        rad = 6.2 + q * 3.0;
        kind = 2;
      }
      const segs = Math.max(20, Math.ceil(rad * 6.5));
      for (let ia = 0; ia < segs; ia++) {
        const a = (ia / segs) * Math.PI * 2;
        const nx = Math.cos(a), ny = Math.sin(a);
        const nz = z > 14 + bob ? (z - (14 + bob)) / 10.5 : 0;
        const p = proj(tx + nx * rad, ty + ny * rad, z);
        let c;
        if (kind === 1) c = redShade(nx, ny, nz);
        else if (kind === 0) c = silverShade(nx, ny, 0);
        else c = z < -13.5 + bob ? 1 : (nx < -0.1 ? 3 : 2);
        dot3(p[0], p[1], p[2], c);
      }
    }

    // Blue plasma exhaust plume under nozzle
    const len = tall ? 18.5 : 13.0;
    for (let iz = 0; iz <= 34; iz++) {
      const u = iz / 34;
      const z = -15.5 + bob - u * len;
      const fr = 6.6 * Math.pow(1 - u, 0.72);
      const segs = Math.max(12, Math.ceil(fr * 5.2));
      for (let ia = 0; ia < segs; ia++) {
        const a = (ia / segs) * Math.PI * 2;
        const p = proj(tx + Math.cos(a) * fr, ty + Math.sin(a) * fr, z);
        let c = u < 0.25 ? 19 : (u < 0.56 ? 18 : (u < 0.8 ? 17 : 16));
        if (Math.sin(a) < -0.35 && u > 0.35) c = 16;
        dot3(p[0], p[1], p[2], c);
      }
    }
  }

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 36) + 36) % 36;
    const bob = Math.sin(t * Math.PI / 6) * 0.9 + Math.sin(t * Math.PI / 18) * 1.1;
    const leftTall = (t % 6) < 3;
    const rightTall = ((t + 2) % 6) < 3;

    // 1. Curved black padded backpack straps receding to back-left (-y)
    for (const sx of [-9.5, 9.5]) {
      for (let ia = 0; ia <= 44; ia++) {
        const a = -0.3 + (ia / 44) * Math.PI * 1.15;
        const y = -8.5 - Math.sin(a) * 13.5;
        const z = 4.0 + Math.cos(a) * 14.5 + bob;
        for (let w = -2.3; w <= 2.3; w += 0.7) {
          for (let th = -1.2; th <= 1.2; th += 0.8) {
            const p = proj(sx + w, y + th, z);
            dot3(p[0], p[1], p[2], w < -0.5 ? 3 : 2);
          }
        }
      }
    }

    // 2. Center bridge chassis between twin cylinders with cyan status lamp
    for (let x = -4.5; x <= 4.5; x += 0.65) {
      for (let y = -4.2; y <= 5.2; y += 0.65) {
        for (let z = -3.0; z <= 10.5; z += 0.65) {
          const p = proj(x, y, z + bob);
          let c = silverShade(x / 5, y / 5, z / 10);
          if (y > 4.4 && Math.hypot(x, z - 3.6) < 2.6) {
            c = (t % 12) < 6 ? 19 : 18;
          }
          dot3(p[0], p[1], p[2], c);
        }
      }
    }

    // 3. Twin red & silver thruster pods
    drawTank(-11.2, 0.5, bob, leftTall);
    drawTank(11.2, 0.5, bob, rightTall);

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
return jetpack_iso;
},
function(){
const leathergloves_iso = (() => {
  // 弓手の革手袋　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#361a19", // 1 leather darkest
    "#5c2a1e", // 2 leather dark
    "#8a4224", // 3 leather mid
    "#b86230", // 4 leather warm
    "#e08e4a", // 5 leather light
    "#ffca82", // 6 leather highlight
    "#ad531d", // 7 brass dark
    "#f79f2a", // 8 brass mid
    "#ffc523", // 9 brass bright
    "#ffed76", // 10 brass light
    "#fffbd0", // 11 brass pale
    "#fffefb"  // 12 white glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.34, pitch = 0.56;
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

  function leather(nx, ny, nz, near) {
    const l = nx * -0.4 + ny * 0.3 + nz * 0.86;
    if (near) {
      if (l > 0.62) return 6;
      if (l > 0.30) return 5;
      if (l > -0.02) return 4;
      if (l > -0.34) return 3;
      return 2;
    }
    if (l > 0.42) return 4;
    if (l > 0.04) return 3;
    if (l > -0.34) return 2;
    return 1;
  }

  function drawGlove(ox, oy, oz, near, twitch) {
    // Cuff with dark wrist strap (-25 -> -9)
    for (let ix = 0; ix <= 42; ix++) {
      const u = ix / 42;
      const x = ox - 25 + u * 16;
      const ry = 9.0 - u * 1.1;
      const rz = 6.6 - u * 0.9;
      for (let ia = 0; ia < 60; ia++) {
        const a = (ia / 60) * Math.PI * 2;
        const ny = Math.cos(a), nz = Math.sin(a);
        const p = proj(x, oy + ny * ry, oz + nz * rz);
        let c = leather(-0.1, ny, nz, near);
        if (u > 0.66 && u < 0.92) {
          c = ny < -0.2 ? 3 : 2;
        }
        if (u > 0.62 && u <= 0.66) c = 1;
        dot3(p[0], p[1], p[2], c);
      }
    }
    // Hollow dark wrist cuff opening
    for (let r = 0; r <= 6.8; r += 0.68) {
      for (let ia = 0; ia < 42; ia++) {
        const a = (ia / 42) * Math.PI * 2;
        const p = proj(ox - 25, oy + Math.cos(a) * r * 1.15, oz + Math.sin(a) * r * 0.84);
        dot3(p[0], p[1], p[2] - 0.5, 1);
      }
    }

    // Prominent raised square brass buckle mounted on outer wrist strap
    for (let bx = -2.8; bx <= 2.8; bx += 0.5) {
      for (let by = -2.8; by <= 2.8; by += 0.5) {
        const hole = Math.abs(bx) < 1.25 && Math.abs(by) < 1.25;
        const p = proj(ox - 12.2 + bx, oy + by, oz + 6.8);
        dot3(p[0], p[1], p[2] + 1.0, hole ? (Math.abs(bx) < 0.35 ? 10 : 1) : (bx + by < -1.0 ? 11 : (by < 1.0 ? 9 : 7)));
      }
    }

    // Palm body with stitched back panel (-9 -> +10)
    for (let ix = 0; ix <= 42; ix++) {
      const u = ix / 42;
      const x = ox - 9 + u * 19;
      const ry = 8.6 + Math.sin(u * Math.PI) * 1.1;
      const rz = 5.4;
      for (let ia = 0; ia < 60; ia++) {
        const a = (ia / 60) * Math.PI * 2;
        const ny = Math.cos(a), nz = Math.sin(a);
        const p = proj(x, oy + ny * ry, oz + nz * rz);
        let c = leather(0, ny, nz, near);
        if (nz > 0.78 && Math.abs(ny) < 0.12 && (ix % 4 < 2)) c = 6;
        if (nz > 0.5 && Math.abs(Math.abs(ny) - 0.5) < 0.1 && (ix % 5 === 0)) c = 1;
        if (u > 0.9) c = 1;
        dot3(p[0], p[1], p[2], c);
      }
    }

    // 4 clearly separated chunky fingerless leather tubes (dark open ends!)
    const fyArr = [-6.4, -2.1, 2.2, 6.4];
    for (let fi = 0; fi < 4; fi++) {
      const fy = oy + fyArr[fi];
      const len = fi === 0 ? 10.2 : (fi === 3 ? 7.8 : 9.6);
      const lift = fi === 0 ? twitch * 3.0 : 0;
      for (let ix = 0; ix <= 22; ix++) {
        const u = ix / 22;
        const x = ox + 9.4 + u * len;
        const z = oz + 0.6 + u * lift;
        for (let ia = 0; ia < 28; ia++) {
          const a = (ia / 28) * Math.PI * 2;
          const p = proj(x, fy + Math.cos(a) * 1.95, z + Math.sin(a) * 1.8);
          dot3(p[0], p[1], p[2], u > 0.86 ? 1 : leather(0.1, Math.cos(a), Math.sin(a), near));
        }
      }
      // Dark interior hole at fingerless tip
      for (let r = 0; r <= 1.25; r += 0.5) {
        for (let ia = 0; ia < 16; ia++) {
          const a = (ia / 16) * Math.PI * 2;
          const p = proj(ox + 9.4 + len, fy + Math.cos(a) * r, oz + 0.6 + lift + Math.sin(a) * r);
          dot3(p[0], p[1], p[2] + 0.1, 1);
        }
      }
    }

    // Chunky fingerless thumb angled forward-out
    const txEnd = ox + 11.4 + twitch * 1.6, tyEnd = oy + 12.2 + twitch * 1.8, tzEnd = oz - 0.8 + twitch * 2.2;
    for (let s = 0; s <= 22; s++) {
      const u = s / 22;
      const x = ox + 1.0 + (txEnd - (ox + 1.0)) * u;
      const y = oy + 7.2 + (tyEnd - (oy + 7.2)) * u;
      const z = oz - 0.4 + (tzEnd - (oz - 0.4)) * u;
      for (let ia = 0; ia < 26; ia++) {
        const a = (ia / 26) * Math.PI * 2;
        const p = proj(x, y + Math.cos(a) * 2.2, z + Math.sin(a) * 2.0);
        dot3(p[0], p[1], p[2], u > 0.86 ? 1 : leather(0.1, Math.cos(a), Math.sin(a), near));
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
    const twitch = pulse(t, 12, 20, 26, 34);

    drawGlove(-6.0, -15.5, 13.0, false, 0);
    drawGlove(6.0, 12.5, -7.0, true, twitch);

    if (t >= 26 && t < 38) {
      const sp = proj(-6.5, 12.5, 0.2);
      spark(Math.round(sp[0]), Math.round(sp[1]), Math.round(2.5 * pulse(t, 26, 31, 33, 38)), 12);
    } else if (t < 10) {
      const sp = proj(-18.2, -15.5, 20.0);
      spark(Math.round(sp[0]), Math.round(sp[1]), 2, 11);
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
return leathergloves_iso;
},
function(){
const redcape_iso = (() => {
  // 勇者のマント　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#4d0f24", // 1 red deepest
    "#7a1536", // 2 red dark
    "#bd1734", // 3 red mid
    "#f33743", // 4 red bright
    "#ff7f7d", // 5 red light
    "#883b20", // 6 gold darkest
    "#ad531d", // 7 gold dark
    "#d97a12", // 8 gold mid
    "#ffc523", // 9 gold bright
    "#ffed76", // 10 gold light
    "#fffbd0", // 11 gold pale
    "#fffefb"  // 12 white sparkle
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.45, pitch = 0.44;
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
    const ph = t * Math.PI / 24;

    // 1. Thick draped crimson cloak shell curving around shoulders & billowing back-down
    for (let iv = 0; iv <= 86; iv++) {
      const v = iv / 86; // 0 = neck collar, 1 = flared hem
      const zBase = 24.5 - v * 48.0;
      const sway = v * v * Math.sin(ph - v * 2.4) * 5.2;
      const flare = 12.8 + v * 17.5;
      const depth = 9.0 + v * 11.5;
      for (let ia = 0; ia <= 104; ia++) {
        // Wrap arc leaving a front V-gap so clasp & hollow interior read clearly in 3/4 view
        const a = 0.58 + (ia / 104) * (Math.PI * 2 - 1.16);
        const sa = Math.sin(a), ca = Math.cos(a);
        const fold = Math.sin(a * 4.5 + ph * 0.6) * v * 2.6;
        const x = sa * (flare + fold) + sway;
        const y = ca * (depth + fold * 0.6) - v * 3.8;
        const z = zBase + Math.cos(a * 3.0) * v * 1.4;
        const hemBand = v > 0.85;
        const collar = v < 0.08;
        // Draw cloth thickness (outer bright & inner deep shade)
        for (let th = -1.6; th <= 0.8; th += 0.8) {
          const p = proj(x + sa * th, y + ca * th, z);
          let c;
          if (hemBand) {
            const l = -sa * 0.5 + ca * 0.4 + Math.cos(a * 4.5) * 0.3;
            c = th < 0 ? 7 : (l > 0.45 ? 11 : (l > 0.1 ? 10 : (l > -0.25 ? 9 : 8)));
          } else if (collar) {
            c = th < 0 ? 2 : (sa < 0.2 ? 5 : 4);
          } else if (th < -0.5) {
            // Inside shadow of flowing cloak
            c = Math.sin(a * 4.5) > 0 ? 2 : 1;
          } else {
            const l = -sa * 0.45 + ca * 0.42 + (1 - v) * 0.25 + Math.cos(a * 4.5 + ph * 0.6) * 0.38;
            if (l > 0.62) c = 5;
            else if (l > 0.28) c = 4;
            else if (l > -0.08) c = 3;
            else if (l > -0.4) c = 2;
            else c = 1;
          }
          dot3(p[0], p[1], p[2], c);
        }
      }
    }

    // 2. Round domed gold shoulder clasps + sagging linking cord
    const cL = [-7.8, 7.6, 20.2];
    const cR = [7.8, 7.6, 20.2];
    for (const cp0 of [cL, cR]) {
      for (let dx = -3.8; dx <= 3.8; dx += 0.5) {
        for (let dz = -3.8; dz <= 3.8; dz += 0.5) {
          const d2 = dx * dx + dz * dz;
          if (d2 > 14.5) continue;
          const dy = Math.sqrt(Math.max(0, 15.0 - d2)) * 0.65;
          const p = proj(cp0[0] + dx, cp0[1] + dy, cp0[2] + dz);
          const l = -dx * 0.25 + dz * 0.25 + dy * 0.25;
          const c = l > 1.2 ? 11 : (l > 0.4 ? 10 : (l > -0.3 ? 9 : 7));
          dot3(p[0], p[1], p[2] + 1.5, c);
        }
      }
    }
    for (let i = 0; i <= 28; i++) {
      const u = i / 28;
      const x = cL[0] + (cR[0] - cL[0]) * u;
      const sag = Math.sin(u * Math.PI) * 3.8;
      for (let th = -0.7; th <= 0.7; th += 0.6) {
        const p = proj(x, 8.6, 19.6 - sag + th);
        dot3(p[0], p[1], p[2] + 1.4, th > 0 ? 10 : 8);
      }
    }

    // Clasp sparkles (left clasp sparkling at frame 0 for showcase polish)
    const s1 = t < 8 || t >= 42 ? pulse((t + 6) % 48, 0, 5, 7, 14) : pulse(t, 4, 9, 11, 16);
    if (s1 > 0.2) {
      const p = proj(cL[0] - 0.5, cL[1] + 2.6, cL[2] + 0.5);
      spark(Math.round(p[0]), Math.round(p[1]), Math.round(2.5 * s1), 12);
    }
    const s2 = pulse(t, 20, 25, 27, 32);
    if (s2 > 0.2) {
      const p = proj(cR[0] - 0.5, cR[1] + 2.6, cR[2] + 0.5);
      spark(Math.round(p[0]), Math.round(p[1]), Math.round(2.5 * s2), 12);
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
return redcape_iso;
}
]);
