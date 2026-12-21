window.pixelBatch("2571-iso",[
function(){
const ancientgear_iso = (() => {
  // 古代の歯車　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#4f2419", // 1 bronze deepest
    "#7a3b22", // 2 bronze dark
    "#a85a2d", // 3 bronze mid
    "#d68846", // 4 bronze warm
    "#f5be76", // 5 bronze light
    "#045740", // 6 rune off
    "#0f7291", // 7 rune dim
    "#38dcf5", // 8 rune cyan
    "#99f4ff", // 9 rune bright
    "#e0ffff", // 10 rune pale
    "#fffefb"  // 11 white glow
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

  const teeth = 8;
  const rInner = 6.2, rHub = 10.6, rRimIn = 18.2, rRimOut = 24.4, rTooth = 30.8;
  const halfH = 4.6;

  function inGear(r, a) {
    if (r < rInner) return 0; // hollow center shaft hole
    if (r < rHub) return 1;
    if (r < rRimIn) {
      // 4 sturdy bronze spokes
      const sa = Math.abs(Math.sin(a * 2));
      return sa < 0.34 ? 1 : 0;
    }
    if (r < rRimOut) return 1;
    if (r < rTooth) {
      const sector = ((a * teeth / (Math.PI * 2)) % 1 + 1) % 1;
      const w = 0.42 - ((r - rRimOut) / (rTooth - rRimOut)) * 0.1;
      return (sector < w * 0.5 || sector > 1 - w * 0.5) ? 1 : 0;
    }
    return 0;
  }

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const p = t < 18 ? t / 18 : (t < 24 ? 1 : (t < 42 ? 1 - (t - 24) / 18 : 0));
    const ease = p * p * (3 - 2 * p);
    const rot = ease * (Math.PI * 2 / teeth) * 1.45;
    const glow = (t >= 16 && t < 28) || t >= 42;
    const flash = (t % 4) < 2;

    // Extrude thick 3D bronze gear disk tilted in isometric quarter-view
    for (let ir = 6; ir <= 31; ir += 0.52) {
      const segs = Math.max(48, Math.ceil(ir * 7.8));
      for (let ia = 0; ia < segs; ia++) {
        const wa = (ia / segs) * Math.PI * 2;
        const la = wa - rot;
        if (!inGear(ir, la)) continue;
        const x = Math.cos(wa) * ir;
        const y = Math.sin(wa) * ir;
        const nextR = inGear(ir + 0.65, la);
        const prevR = inGear(ir - 0.65, la);
        const nextA = inGear(ir, la + 0.055);
        const prevA = inGear(ir, la - 0.055);
        const isEdge = !nextR || !prevR || !nextA || !prevA;

        // Top bronze face
        const pt = proj(x, y, halfH);
        const lTop = -Math.cos(wa) * 0.42 - Math.sin(wa) * 0.35 + (ir > rRimOut ? 0.25 : 0);
        let cTop = lTop > 0.35 ? 5 : (lTop > 0.0 ? 4 : (lTop > -0.35 ? 3 : 2));
        // Ancient recessed cyan rune ring embedded on gear rim
        if (ir > 19.6 && ir < 23.0) {
          const rGlyph = ((la * 16 / Math.PI) % 1 + 1) % 1;
          if (Math.abs(ir - 21.3) < 0.7 || rGlyph < 0.24) {
            cTop = glow ? (flash ? 11 : 10) : (rGlyph < 0.24 ? 8 : 7);
          }
        }
        // Dark beveled inner seam around hub and rim
        if (Math.abs(ir - rHub) < 0.7 || Math.abs(ir - rRimIn) < 0.7) cTop = 2;
        dot3(pt[0], pt[1], pt[2], cTop);

        // Extruded vertical side walls along outer & hole edges
        if (isEdge) {
          const sideL = Math.cos(wa) * -0.5 + Math.sin(wa) * 0.45;
          const cSide = sideL > 0.2 ? 3 : (sideL > -0.25 ? 2 : 1);
          for (let iz = 0; iz <= 10; iz++) {
            const z = halfH - (iz / 10) * (halfH * 2);
            const ps = proj(x, y, z);
            dot3(ps[0], ps[1], ps[2], iz > 7 ? 1 : cSide);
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
return ancientgear_iso;
},
function(){
const energycore_iso = (() => {
  // エネルギーコア　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#141021", // 1 frame deepest
    "#241c38", // 2 frame dark
    "#3b2e59", // 3 frame mid
    "#594582", // 4 frame light
    "#886eb8", // 5 frame spec
    "#abc4e5", // 6 bolt metal
    "#daeefe", // 7 bolt bright
    "#1d3880", // 8 core deepest
    "#0f7291", // 9 core dark
    "#18a9c9", // 10 core mid
    "#38dcf5", // 11 core bright
    "#99f4ff", // 12 core light
    "#e0ffff", // 13 core pale
    "#fffefb"  // 14 white core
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

  function drawRing(R, thick, rotX, rotY, rotZ, isBand) {
    const cx = Math.cos(rotX), sx = Math.sin(rotX);
    const cyr = Math.cos(rotY), syr = Math.sin(rotY);
    const cz = Math.cos(rotZ), sz = Math.sin(rotZ);
    for (let ia = 0; ia < 140; ia++) {
      const a = (ia / 140) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let w = -thick; w <= thick; w += 0.65) {
        for (let rOff = -2.2; rOff <= 2.2; rOff += 0.72) {
          let x = ca * (R + rOff), y = sa * (R + rOff), z = w;
          // Rotate X
          let y1 = y * cx - z * sx, z1 = y * sx + z * cx; y = y1; z = z1;
          // Rotate Y
          let x1 = x * cyr + z * syr, z2 = -x * syr + z * cyr; x = x1; z = z2;
          // Rotate Z
          let x2 = x * cz - y * sz, y2 = x * sz + y * cz; x = x2; y = y2;
          const p = proj(x, y, z);
          const l = (x / R) * -0.45 + (y / R) * 0.4 + (z / R) * 0.78;
          let c;
          if (Math.abs(rOff) > 1.3 && Math.abs(w) < 1.2 && ia % 18 < 4) c = l > 0 ? 7 : 6;
          else if (isBand && Math.abs(w) < 0.7) c = l > 0 ? 5 : 4;
          else if (l > 0.58) c = 5;
          else if (l > 0.25) c = 4;
          else if (l > -0.1) c = 3;
          else if (l > -0.42) c = 2;
          else c = 1;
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
    const sw = t * Math.PI / 24;
    const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);

    // 1. Glowing swirling cyan energy core sphere at center
    const coreR = 17.5;
    for (let lat = -1.5; lat <= 1.5; lat += 0.048) {
      const cl = Math.cos(lat), sl = Math.sin(lat);
      const segs = Math.max(14, Math.ceil(coreR * cl * 5.6));
      for (let j = 0; j < segs; j++) {
        const lon = (j / segs) * Math.PI * 2;
        const nx = Math.sin(lon) * cl, ny = Math.cos(lon) * cl, nz = sl;
        const p = proj(nx * coreR, ny * coreR, nz * coreR);
        // Swirling energy plasma bands rotating inside sphere
        const band = Math.sin((lon + sw) * 3 + nz * 4.5);
        const l = nx * -0.35 + ny * 0.45 + nz * 0.72;
        let c;
        if (band > 0.72 && l > 0.1) c = pulse > 0.45 ? 14 : 13;
        else if (l > 0.65) c = 13;
        else if (l > 0.32) c = 12;
        else if (l > 0.0) c = 11;
        else if (l > -0.35) c = 10;
        else if (l > -0.65) c = 9;
        else c = 8;
        dot3(p[0], p[1], p[2], c);
      }
    }
    // Glowing inner plasma cross
    spark(41, 41, Math.round(4 + pulse * 2.5), 14);

    // 2. Three intersecting dark-metal containment cage rings wrapping sphere in 3D
    drawRing(25.8, 3.6, 0, 0, 0, true);             // equatorial heavy band
    drawRing(26.5, 3.2, Math.PI / 2, 0.0, 0.15, false); // meridian 1
    drawRing(26.5, 3.2, Math.PI / 2, 0.0, Math.PI / 2 + 0.15, false); // meridian 2

    // Metallic corner highlight glints cycling around bolts
    const boltPts = [[-19, 17, 13], [19, 17, 13], [19, -17, 13], [-19, -17, 13]];
    const bp = boltPts[Math.floor(t / 12) % 4];
    if ((t % 12) < 8) {
      const sp = proj(bp[0], bp[1], bp[2]);
      spark(Math.round(sp[0]), Math.round(sp[1]), 2, 14);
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
return energycore_iso;
},
function(){
const silveringot_iso = (() => {
  // 銀の延べ棒　12fps・48コマ（アイソメトリック）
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
    "#fffefb"  // 6 pure white glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.68, pitch = 0.56;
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
    const sweep = -26 + ((t + 10) % 48) / 48 * 68;

    const L0 = 29.0, W0 = 14.5; // bottom trapezoid half-dims
    const L1 = 23.0, W1 = 10.2; // top trapezoid half-dims
    const zBot = -9.5, zTop = 9.5;

    // 1. Slanted trapezoidal sides
    for (let iz = 0; iz <= 38; iz++) {
      const v = iz / 38;
      const z = zBot + v * (zTop - zBot);
      const L = L0 + (L1 - L0) * v;
      const W = W0 + (W1 - W0) * v;
      // Front/back long faces
      for (let x = -L; x <= L; x += 0.55) {
        const pF = proj(x, W, z);
        const sF = Math.abs((x + z * 0.65) - sweep);
        dot3(pF[0], pF[1], pF[2], sF < 4.5 ? (sF < 1.8 ? 6 : 5) : (v > 0.85 ? 4 : 3));
        const pB = proj(x, -W, z);
        dot3(pB[0], pB[1], pB[2], 1);
      }
      // Left/right short trapezoidal end faces
      for (let y = -W; y <= W; y += 0.55) {
        const pL = proj(-L, y, z);
        const sL = Math.abs((-L + y * 0.4 + z * 0.65) - sweep);
        dot3(pL[0], pL[1], pL[2], sL < 4.5 ? (sL < 1.8 ? 6 : 5) : (v > 0.85 ? 5 : 4));
        const pR = proj(L, y, z);
        dot3(pR[0], pR[1], pR[2], v < 0.25 ? 1 : 2);
      }
    }

    // 2. Smooth top bullion face with stamped inner hallmark groove
    for (let x = -L1; x <= L1; x += 0.5) {
      for (let y = -W1; y <= W1; y += 0.5) {
        const edgeRim = Math.abs(x) > L1 - 1.2 || Math.abs(y) > W1 - 1.2;
        const stampRim = (Math.abs(Math.abs(x) - 14.5) < 1.1 && Math.abs(y) <= 5.6) ||
                         (Math.abs(Math.abs(y) - 5.2) < 1.1 && Math.abs(x) <= 15.2);
        const emblem = Math.abs(x) + Math.abs(y) * 1.4 < 3.6 && Math.abs(x) + Math.abs(y) * 1.4 > 1.8;
        const p = proj(x, y, zTop);
        let c = x < -4 ? 5 : (x < 10 ? 4 : 3);
        if (edgeRim) c = (x < 0 || y < 0) ? 6 : 4;
        if (stampRim) c = (y < 0 || x < 0) ? 2 : 5;
        if (emblem) c = 2;
        const sT = Math.abs((x + y * 0.65 + zTop * 0.65) - sweep);
        if (sT < 4.8 && !stampRim) c = sT < 2.0 ? 6 : 5;
        dot3(p[0], p[1], p[2], c);
      }
    }

    // Crisp rim corner sparkles
    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 18, 23, 24, 30);
    if (s1 > 0.2) {
      const gp = proj(-L1, W1, zTop);
      spark(Math.round(gp[0]), Math.round(gp[1]), Math.round(3 * s1), 6);
    }
    const s2 = pulse(t, 30, 34, 35, 40);
    if (s2 > 0.2) {
      const gp = proj(L1, -W1, zTop);
      spark(Math.round(gp[0]), Math.round(gp[1]), Math.round(2 * s2), 6);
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
return silveringot_iso;
},
function(){
const ruby_iso = (() => {
  // ルビー　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#4d0f24", // 1 ruby deepest
    "#7a1536", // 2 ruby dark
    "#bd1734", // 3 ruby mid
    "#f33743", // 4 ruby bright
    "#ff7f7d", // 5 ruby light
    "#ffc7c2", // 6 ruby pale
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

  const yaw = -0.35, pitch = 0.62;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    const rx = x * cy + y * sy;
    const ry = -x * sy + y * cy;
    return [40 + rx, 39 + ry * sp - z * cp, ry * cp + z * sp];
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

  const segs = 12;
  const tableR = 16.5, girdleR = 29.0;
  const tableZ = 15.0, girdleZ = 4.5, culetZ = -21.0;
  const table = [], girdle = [];
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    table.push([Math.cos(a) * tableR, Math.sin(a) * tableR, tableZ]);
    girdle.push([Math.cos(a + Math.PI / segs) * girdleR, Math.sin(a + Math.PI / segs) * girdleR, girdleZ]);
  }
  const center = [0, 0, tableZ];
  const culet = [0, 0, culetZ];

  function rasterTri(p0, p1, p2, col, sweep) {
    const a = proj(p0[0], p0[1], p0[2]);
    const b = proj(p1[0], p1[1], p1[2]);
    const c = proj(p2[0], p2[1], p2[2]);
    const minX = Math.max(2, Math.floor(Math.min(a[0], b[0], c[0])));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(a[0], b[0], c[0])));
    const minY = Math.max(2, Math.floor(Math.min(a[1], b[1], c[1])));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(a[1], b[1], c[1])));
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 0.05) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w0 = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area;
        const w1 = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 >= -0.008 && w1 >= -0.008 && w2 >= -0.008) {
          const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
          let cc = col;
          const sd = Math.abs((x + y * 0.72) - sweep);
          if (sd < 4.8 && col >= 3) cc = sd < 1.8 ? 7 : 6;
          dot3(x, y, z, cc);
        }
      }
    }
  }

  function edge(p0, p1, col) {
    const a = proj(p0[0], p0[1], p0[2]);
    const b = proj(p1[0], p1[1], p1[2]);
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      dot3(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s + 0.3, col);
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
    const sweep = 24 + ((t + 12) % 48) / 48 * 78;

    const crCols = [3, 2, 1, 2, 3, 4, 6, 5, 6, 4, 3, 2];
    const pavCols = [2, 1, 1, 1, 2, 3, 4, 3, 4, 3, 2, 1];
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      rasterTri(center, table[i], table[j], i >= 5 && i <= 8 ? 5 : (i >= 3 && i <= 9 ? 4 : 3), sweep);
      rasterTri(table[i], girdle[i], table[j], crCols[i], sweep);
      rasterTri(table[j], girdle[i], girdle[j], (crCols[i] === 6 ? 5 : Math.max(1, crCols[i] - 1)), sweep);
      rasterTri(girdle[i], culet, girdle[j], pavCols[i], sweep);
      edge(table[i], table[j], i >= 5 && i <= 8 ? 7 : 5);
      edge(table[i], girdle[i], i >= 5 && i <= 8 ? 6 : 3);
    }
    // Bright jewel-cut specular core patch inside table
    for (let dx = -5; dx <= 5; dx += 0.7) {
      for (let dy = -5; dy <= 5; dy += 0.7) {
        if (Math.hypot(dx, dy) > 4.2) continue;
        const p = proj(-4.5 + dx, -3.5 + dy, tableZ + 0.1);
        dot3(p[0], p[1], p[2] + 0.2, dx + dy < -1.5 ? 7 : 6);
      }
    }

    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 10, 16, 18, 26);
    if (s1 > 0.2) {
      const sp = proj(13, -14, tableZ);
      spark(Math.round(sp[0]), Math.round(sp[1]), Math.round(3.5 * s1), 7);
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
return ruby_iso;
},
function(){
const sapphire_iso = (() => {
  // サファイア　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#121d4a", // 1 deep indigo
    "#1d3880", // 2 dark blue
    "#2661bf", // 3 royal blue
    "#389cf0", // 4 bright blue
    "#85daff", // 5 sky blue
    "#d4f5ff", // 6 pale ice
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

  const yaw = -0.35, pitch = 0.62;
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

  const segs = 12;
  const tableRx = 15.6, tableRy = 22.8;
  const girdleRx = 27.6, girdleRy = 38.0;
  const tableZ = 17.5, girdleZ = 4.8, culetZ = -23.5;
  const table = [], girdle = [];
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    table.push([Math.cos(a) * tableRx, Math.sin(a) * tableRy, tableZ]);
    girdle.push([Math.cos(a + Math.PI / segs) * girdleRx, Math.sin(a + Math.PI / segs) * girdleRy, girdleZ]);
  }
  const center = [0, 0, tableZ];
  const culet = [0, 0, culetZ];

  function rasterTri(p0, p1, p2, col, wy) {
    const a = proj(p0[0], p0[1], p0[2]);
    const b = proj(p1[0], p1[1], p1[2]);
    const c = proj(p2[0], p2[1], p2[2]);
    const minX = Math.max(2, Math.floor(Math.min(a[0], b[0], c[0])));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(a[0], b[0], c[0])));
    const minY = Math.max(2, Math.floor(Math.min(a[1], b[1], c[1])));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(a[1], b[1], c[1])));
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 0.05) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w0 = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area;
        const w1 = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 >= -0.008 && w1 >= -0.008 && w2 >= -0.008) {
          const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
          let cc = col;
          const d = Math.abs(y - wy);
          if (d < 3.6 && ((x + y) & 1) === 0 && col >= 2) cc = d < 1.5 ? 6 : 5;
          dot3(x, y, z, cc);
        }
      }
    }
  }

  function edge(p0, p1, col) {
    const a = proj(p0[0], p0[1], p0[2]);
    const b = proj(p1[0], p1[1], p1[2]);
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      dot3(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s + 0.3, col);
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
    const wy = 62 - ((t * 1.15) % 52);

    const crCols = [3, 2, 1, 2, 3, 4, 6, 5, 6, 4, 3, 2];
    const pavCols = [2, 1, 1, 1, 2, 3, 4, 3, 4, 3, 2, 1];
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      rasterTri(center, table[i], table[j], i >= 5 && i <= 8 ? 5 : (i >= 3 && i <= 9 ? 4 : 3), wy);
      rasterTri(table[i], girdle[i], table[j], crCols[i], wy);
      rasterTri(table[j], girdle[i], girdle[j], Math.max(1, crCols[i] - 1), wy);
      rasterTri(girdle[i], culet, girdle[j], pavCols[i], wy);
      edge(table[i], table[j], i >= 5 && i <= 8 ? 7 : 5);
      edge(table[i], girdle[i], i >= 5 && i <= 8 ? 6 : 3);
    }
    // Luminous sky-blue inner table core
    for (let dx = -6; dx <= 6; dx += 0.65) {
      for (let dy = -9; dy <= 9; dy += 0.65) {
        if ((dx / 5.5) ** 2 + (dy / 8.5) ** 2 > 1) continue;
        const p = proj(-1.5 + dx, -1.5 + dy, tableZ + 0.1);
        dot3(p[0], p[1], p[2] + 0.2, dx + dy < -2.5 ? 7 : (dx < 2 ? 6 : 5));
      }
    }

    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 18, 24, 26, 32);
    if (s1 > 0.2) {
      const sp = proj(0, -18, tableZ);
      spark(Math.round(sp[0]), Math.round(sp[1]), Math.round(3.5 * s1), 7);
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
return sapphire_iso;
},
function(){
const amethyst_iso = (() => {
  // アメジスト　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#26113d", // 1 deep violet
    "#4a1d75", // 2 dark purple
    "#7a2eb8", // 3 mid purple
    "#ae5beb", // 4 bright purple
    "#dc9eff", // 5 light lilac
    "#f5dcff", // 6 pale lilac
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

  const yaw = -0.38, pitch = 0.44;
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

  // Elongated diamond/lozenge bipyramid with sharp faceted table ridge
  const top = [0, 0, 32.5];
  const bot = [0, 0, -31.5];
  const mid = [
    [-22.5, 0, 1.0],
    [0, -18.5, 1.0],
    [22.5, 0, 1.0],
    [0, 18.5, 1.0]
  ];
  const tableTop = [0, 3.2, 22.0];
  const tableL = [-12.5, 5.2, 1.0];
  const tableR = [12.5, 5.2, 1.0];
  const tableBot = [0, 3.2, -20.0];

  function rasterTri(p0, p1, p2, col, sweep) {
    const a = proj(p0[0], p0[1], p0[2]);
    const b = proj(p1[0], p1[1], p1[2]);
    const c = proj(p2[0], p2[1], p2[2]);
    const minX = Math.max(2, Math.floor(Math.min(a[0], b[0], c[0])));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(a[0], b[0], c[0])));
    const minY = Math.max(2, Math.floor(Math.min(a[1], b[1], c[1])));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(a[1], b[1], c[1])));
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 0.05) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w0 = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area;
        const w1 = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 >= -0.008 && w1 >= -0.008 && w2 >= -0.008) {
          const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
          let cc = col;
          const sd = Math.abs((x + y * 0.72) - sweep);
          if (sd < 4.5 && col >= 2) cc = sd < 1.8 ? 7 : 6;
          dot3(x, y, z, cc);
        }
      }
    }
  }

  function edge(p0, p1, col) {
    const a = proj(p0[0], p0[1], p0[2]);
    const b = proj(p1[0], p1[1], p1[2]);
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      dot3(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s + 0.35, col);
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
    const sweep = 24 + ((t + 10) % 48) / 48 * 78;

    // Back facets
    rasterTri(top, mid[0], mid[1], 5, sweep);
    rasterTri(top, mid[1], mid[2], 3, sweep);
    rasterTri(bot, mid[1], mid[0], 2, sweep);
    rasterTri(bot, mid[2], mid[1], 1, sweep);

    // Outer front bezel facets
    rasterTri(top, mid[3], mid[0], 6, sweep);
    rasterTri(top, mid[2], mid[3], 3, sweep);
    rasterTri(bot, mid[0], mid[3], 3, sweep);
    rasterTri(bot, mid[3], mid[2], 1, sweep);

    // Raised luminous diamond table facets on front
    const fTop = [top[0], mid[3][1] * 0.25, top[2]];
    rasterTri(tableTop, tableL, [0, 8.8, 1.0], 6, sweep);
    rasterTri(tableTop, [0, 8.8, 1.0], tableR, 4, sweep);
    rasterTri(tableBot, [0, 8.8, 1.0], tableL, 5, sweep);
    rasterTri(tableBot, tableR, [0, 8.8, 1.0], 2, sweep);
    // Bevel strips around front diamond
    edge(top, mid[0], 7);
    edge(top, mid[3], 7);
    edge(top, mid[2], 4);
    edge(mid[0], mid[3], 6);
    edge(mid[3], mid[2], 3);
    edge(mid[0], bot, 4);
    edge(mid[3], bot, 3);
    edge(fTop, tableTop, 7);
    edge(tableTop, tableL, 7);
    edge(tableL, tableBot, 5);
    edge(tableTop, tableR, 5);

    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 14, 20, 22, 28);
    if (s1 > 0.2) {
      const tp = proj(top[0], top[1], top[2]);
      spark(Math.round(tp[0]), Math.round(tp[1]), Math.round(3.5 * s1), 7);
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
return amethyst_iso;
},
function(){
const demonhorn_iso = (() => {
  // 魔族の角　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#141021", // 1 black tip
    "#241c38", // 2 charcoal sheen
    "#4d0f24", // 3 crimson deep
    "#7a1536", // 4 crimson dark
    "#bd1734", // 5 crimson mid
    "#f33743", // 6 crimson bright
    "#ff7f7d"  // 7 red glint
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

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const tilt = Math.sin(t * Math.PI / 24) * 0.08;
    const yaw = -0.35 + tilt, pitch = 0.44;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    function proj(x, y, z) {
      const rx = x * cy + y * sy;
      const ry = -x * sy + y * cy;
      return [41 + rx, 44 + ry * sp - z * cp, ry * cp + z * sp];
    }

    const glintU = ((t + 12) % 48) / 48;

    // 3D curved ribbed twisted demon horn sweeping from lower-left thick root to sharp black upper-right tip
    const steps = 130;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const bx = -24 + u * 50 + Math.sin(u * Math.PI * 1.15) * -9.5;
      const by = -4 + Math.sin(u * Math.PI * 1.3) * 10.5;
      const bz = -26 + u * 56 + Math.pow(u, 1.8) * 6.0;
      // Tangent vector approximation for circular cross-section
      const u2 = u + 0.01;
      const bx2 = -24 + u2 * 50 + Math.sin(u2 * Math.PI * 1.15) * -9.5;
      const by2 = -4 + Math.sin(u2 * Math.PI * 1.3) * 10.5;
      const bz2 = -26 + u2 * 56 + Math.pow(u2, 1.8) * 6.0;
      let tx = bx2 - bx, ty = by2 - by, tz = bz2 - bz;
      const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      let ux = -ty, uy = tx, uz = 0;
      const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
      const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux;

      // Transverse ribbed ridges along horn + taper to razor point
      const ridge = u < 0.85 ? (0.85 * Math.sin(u * Math.PI * 22)) : 0;
      const rad = Math.max(0.7, 12.6 * Math.pow(1 - u, 1.05) + ridge);
      const segs = Math.max(14, Math.ceil(rad * 6.2));
      for (let ia = 0; ia < segs; ia++) {
        const a = (ia / segs) * Math.PI * 2;
        const twist = a + u * 7.5;
        const ca = Math.cos(a), sa = Math.sin(a);
        const nx = ux * ca + vx * sa, ny = uy * ca + vy * sa, nz = uz * ca + vz * sa;
        // Subtle helical keel flare
        const keel = Math.max(0, Math.cos(twist * 2)) * 1.2 * (1 - u);
        const px = bx + nx * (rad + keel), py = by + ny * (rad + keel), pz = bz + nz * (rad + keel);
        const p = proj(px, py, pz);
        const l = nx * -0.45 + ny * 0.42 + nz * 0.78 + (Math.sin(u * Math.PI * 22) * 0.14);
        let c;
        if (u > 0.76) {
          c = l > 0.35 ? 2 : 1; // obsidian black sharp tip
        } else if (u > 0.56) {
          c = l > 0.5 ? 4 : (l > 0.05 ? 3 : (l > -0.35 ? 2 : 1));
        } else if (u > 0.3) {
          c = l > 0.55 ? 6 : (l > 0.15 ? 5 : (l > -0.25 ? 4 : 3));
        } else {
          c = l > 0.58 ? 7 : (l > 0.2 ? 6 : (l > -0.18 ? 5 : 4));
        }
        // Dull crimson glint racing along helical twisted ridge
        if (Math.abs(u - glintU) < 0.08 && Math.cos(twist * 2) > 0.85 && ny > 0.0) {
          c = u > 0.72 ? 6 : 7;
        }
        dot3(p[0], p[1], p[2], c);
      }
    }

    // Rough severed dark-red base socket ellipse
    for (let r = 0; r <= 10.5; r += 0.7) {
      for (let ia = 0; ia < 36; ia++) {
        const a = (ia / 36) * Math.PI * 2;
        const p = proj(-24 + Math.cos(a) * r, -4 + Math.sin(a) * r * 0.75, -26);
        dot3(p[0], p[1], p[2] - 0.5, r > 7.8 ? 4 : 3);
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
return demonhorn_iso;
},
function(){
const slimegel_iso = (() => {
  // スライムゼリー　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#0a435c", // 1 cyan darkest
    "#0f7291", // 2 cyan dark
    "#18a9c9", // 3 cyan mid
    "#38dcf5", // 4 cyan bright
    "#99f4ff", // 5 cyan light
    "#e0ffff", // 6 cyan pale
    "#fffefb"  // 7 white bubble/spec
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const pitch = 0.48;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    return [40 + x, 50 + y * sp - z * cp, y * cp + z * sp];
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

  function drawBubble(cx, cy, cz, r) {
    for (let dx = -r; dx <= r; dx += 0.45) {
      for (let dz = -r; dz <= r; dz += 0.45) {
        const d2 = dx * dx + dz * dz;
        if (d2 > r * r) continue;
        const p = proj(cx + dx, cy, cz + dz);
        dot3(p[0], p[1], 75, dx - dz < -0.5 ? 7 : (d2 > r * r * 0.6 ? 5 : 6));
      }
    }
  }

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const w = Math.sin(t * Math.PI / 12);
    const sx = 1.0 + w * 0.07;
    const sz = 1.0 - w * 0.10;

    // 3D glossy translucent droplet-dome slime mound sitting flat on isometric plane
    const height = 40.0 * sz;
    const maxR = 27.5 * sx;
    for (let iz = 0; iz <= 72; iz++) {
      const u = iz / 72; // 0 = base, 1 = droplet apex
      const z = u * height;
      // Plump rounded teardrop silhouette tapering near top peak
      const env = u < 0.25
        ? Math.sqrt(0.75 + u) * 0.99
        : Math.pow(1 - (u - 0.25) / 0.75, 0.72) * (1 - u * 0.08);
      const r = maxR * env;
      const segs = Math.max(12, Math.ceil(r * 6.8));
      for (let ia = 0; ia < segs; ia++) {
        const a = (ia / segs) * Math.PI * 2;
        const nx = Math.cos(a), ny = Math.sin(a);
        const px = nx * r, py = ny * r;
        const p = proj(px, py, z);
        let c;
        // Internal translucent caustic bright pool near lower front belly
        if (u > 0.14 && u < 0.44 && ny > 0.25 && Math.abs(nx) < 0.72) {
          c = u > 0.24 && u < 0.36 ? 5 : 4;
        } else if (u < 0.12) {
          c = ny > 0.3 ? 1 : 2;
        } else {
          const l = nx * -0.48 + ny * 0.38 + u * 0.75;
          if (l > 0.85) c = 5;
          else if (l > 0.56) c = 4;
          else if (l > 0.22) c = 3;
          else if (l > -0.14) c = 2;
          else c = 1;
        }
        // Crisp glossy curved white specular streak on upper-left cheek
        if (u > 0.45 && u < 0.82 && nx < -0.32 && nx > -0.68 && ny > 0.35 && ny < 0.82) {
          c = u > 0.58 && u < 0.74 && nx < -0.42 && nx > -0.58 ? 7 : 6;
        }
        dot3(p[0], p[1], p[2], c);
      }
    }

    // Two internal white floating air bubbles
    const b1z = 16.5 + Math.sin(t * Math.PI / 24) * 2.5;
    const b2z = 10.5 + Math.cos(t * Math.PI / 24) * 2.0;
    drawBubble(-7.5, 22.0, b1z, 3.6);
    drawBubble(8.0, 22.0, b2z, 2.3);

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
return slimegel_iso;
},
function(){
const griffinclaw_iso = (() => {
  // 怪鳥の鉤爪　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#141021", // 1 black tip
    "#241c38", // 2 dark slate
    "#6e5c4a", // 3 horn dark
    "#9c8669", // 4 ivory shadow
    "#cfb893", // 5 ivory mid
    "#eddcb9", // 6 ivory light
    "#fff6e0", // 7 ivory pale
    "#abc4e5", // 8 cool glint
    "#daeefe", // 9 cool bright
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
    const tilt = Math.sin(t * Math.PI / 24) * 0.08;
    const yaw = -0.32 + tilt, pitch = 0.44;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    function proj(x, y, z) {
      const rx = x * cy + y * sy;
      const ry = -x * sy + y * cy;
      return [41 + rx, 40 + ry * sp - z * cp, ry * cp + z * sp];
    }

    const glintU = ((t + 10) % 48) / 48;

    // Sweeping curved predatory talon arc (thick ivory root left -> arched top -> razor black tip lower-right)
    const steps = 130;
    function curvePt(u) {
      const v = 1 - u;
      return [
        v * v * v * -27 + 3 * v * v * u * -12 + 3 * v * u * u * 27 + u * u * u * 26,
        v * v * v * -6 + 3 * v * v * u * 4 + 3 * v * u * u * 10 + u * u * u * 6,
        v * v * v * -15 + 3 * v * v * u * 26 + 3 * v * u * u * 30 + u * u * u * -18
      ];
    }
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const p0 = curvePt(u), p1 = curvePt(u + 0.01);
      let tx = p1[0] - p0[0], ty = p1[1] - p0[1], tz = p1[2] - p0[2];
      const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      let ux = -ty, uy = tx, uz = 0;
      const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
      const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux;

      const rad = Math.max(0.7, 11.4 * Math.pow(1 - u, 1.02));
      const segs = Math.max(14, Math.ceil(rad * 6.0));
      for (let ia = 0; ia < segs; ia++) {
        const a = (ia / segs) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const nx = ux * ca + vx * sa, ny = uy * ca + vy * sa, nz = uz * ca + vz * sa;
        // Slight vertical teardrop cross-section for sharp inner cutting ridge
        const rx = rad * 0.85, rz = rad * 1.18;
        const px = p0[0] + ux * ca * rx + vx * sa * rz;
        const py = p0[1] + uy * ca * rx + vy * sa * rz;
        const pz = p0[2] + uz * ca * rx + vz * sa * rz;
        const p = proj(px, py, pz);
        const l = nx * -0.45 + ny * 0.35 + nz * 0.82;
        let c;
        if (u > 0.72) {
          c = l > 0.48 ? 8 : (l > 0.12 ? 2 : 1);
        } else if (u > 0.46) {
          c = l > 0.55 ? 5 : (l > 0.18 ? 4 : (l > -0.18 ? 3 : 2));
        } else {
          c = l > 0.58 ? 7 : (l > 0.22 ? 6 : (l > -0.15 ? 5 : (l > -0.45 ? 4 : 3)));
        }
        // Glint sliding along sharp concave inner edge
        if (Math.abs(u - glintU) < 0.08 && sa < -0.5) {
          c = Math.abs(u - glintU) < 0.03 ? 10 : 9;
        }
        dot3(p[0], p[1], p[2], c);
      }
    }

    // Hollow-shaded bone socket cap at root
    const rt = curvePt(0);
    for (let r = 0; r <= 9.2; r += 0.65) {
      for (let ia = 0; ia < 32; ia++) {
        const a = (ia / 32) * Math.PI * 2;
        const p = proj(rt[0] + Math.cos(a) * r, rt[1] + Math.sin(a) * r * 0.7, rt[2]);
        dot3(p[0], p[1], p[2] - 0.5, r > 7.2 ? 6 : 3);
      }
    }

    if (t >= 26 && t < 36) {
      const tip = curvePt(1);
      const sp = proj(tip[0], tip[1], tip[2]);
      spark(Math.round(sp[0]), Math.round(sp[1]), Math.round(2 * pulse(t, 26, 30, 31, 36)), 10);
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
return griffinclaw_iso;
},
function(){
const silkthread_iso = (() => {
  // 魔法の絹糸　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#4d281c", // 1 wood darkest
    "#7d4426", // 2 wood dark
    "#b06934", // 3 wood mid
    "#db9a58", // 4 wood warm
    "#f7cf8e", // 5 wood light
    "#5b668c", // 6 silk shadow deep
    "#8996ba", // 7 silk shadow
    "#c3cde6", // 8 silk mid
    "#e6ecf7", // 9 silk light
    "#fffefb", // 10 silk white
    "#ffa8c4", // 11 irid pink
    "#fffbd0", // 12 irid gold
    "#99f4ff"  // 13 irid cyan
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

  function woodShade(nx, ny, nz) {
    const l = nx * -0.45 + ny * 0.4 + nz * 0.8;
    if (l > 0.56) return 5;
    if (l > 0.22) return 4;
    if (l > -0.14) return 3;
    if (l > -0.45) return 2;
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
    const tilt = Math.sin(t * Math.PI / 24) * 0.14;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const yaw = -0.32, pitch = 0.52;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    function proj(lx, ly, lz) {
      // Gentle rocking tilt around horizontal y-axis
      const tx = lx * ct - lz * st;
      const tz = lx * st + lz * ct;
      const rx = tx * cy + ly * sy;
      const ry = -tx * sy + ly * cy;
      return [41 + rx, 41 + ry * sp - tz * cp, ry * cp + tz * sp];
    }

    const iridZ = Math.sin(t * Math.PI / 24) * 14.0;
    const iridCols = [11, 12, 13];

    // 1. Turned wooden bottom flange (-24..-17) & top flange (+17..+24)
    for (const [z0, z1, isTop] of [[-24, -17, false], [17, 24, true]]) {
      for (let iz = 0; iz <= 14; iz++) {
        const v = iz / 14;
        const z = z0 + v * (z1 - z0);
        const r = 21.5 + Math.sin(v * Math.PI) * 1.4;
        for (let ia = 0; ia < 96; ia++) {
          const a = (ia / 96) * Math.PI * 2;
          const nx = Math.cos(a), ny = Math.sin(a);
          const p = proj(nx * r, ny * r, z);
          dot3(p[0], p[1], p[2], woodShade(nx, ny, (v - 0.5) * 0.8));
        }
      }
      if (isTop) {
        for (let r = 0; r <= 21.8; r += 0.6) {
          for (let ia = 0; ia < 72; ia++) {
            const a = (ia / 72) * Math.PI * 2;
            const nx = Math.cos(a), ny = Math.sin(a);
            const p = proj(nx * r, ny * r, z1);
            let c;
            if (r < 6.4) c = 1; // hollow spindle bore
            else if (r < 7.8) c = 2;
            else c = woodShade(nx * 0.4, ny * 0.4, 0.85 - (Math.sin(r * 1.3) * 0.1));
            dot3(p[0], p[1], p[2], c);
          }
        }
      }
    }

    // 2. Plump pearly white silk thread bundle wound between flanges (-17..+17)
    for (let iz = 0; iz <= 64; iz++) {
      const v = iz / 64;
      const z = -17 + v * 34;
      const bulge = 17.8 + Math.sin(v * Math.PI) * 3.0;
      const threadGroove = Math.sin(z * 2.5) * 0.14;
      for (let ia = 0; ia < 104; ia++) {
        const a = (ia / 104) * Math.PI * 2;
        const nx = Math.cos(a), ny = Math.sin(a);
        const p = proj(nx * bulge, ny * bulge, z);
        const l = nx * -0.45 + ny * 0.42 + 0.35 + threadGroove;
        let c = l > 0.65 ? 10 : (l > 0.34 ? 9 : (l > 0.0 ? 8 : (l > -0.34 ? 7 : 6)));
        // Iridescent pastel rainbow shimmer gliding vertically across silk
        const dz = Math.abs(z - iridZ);
        if (dz < 4.5 && l > 0.05) {
          c = iridCols[(Math.floor(dz) + Math.floor(ia / 12)) % 3];
        }
        dot3(p[0], p[1], p[2], c);
      }
    }

    // Loose graceful silk tail curling off lower right side
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const p = proj(18.5 + u * 8.5, 6.0 + Math.sin(u * 4.2) * 3.0, -8.0 - u * 13.0);
      dot3(p[0], p[1], p[2] + 1.0, u < 0.5 ? 10 : 9);
    }

    if (t >= 10 && t < 24) {
      const sp = proj(-12, 16, 4);
      spark(Math.round(sp[0]), Math.round(sp[1]), Math.round(2.5 * pulse(t, 10, 16, 18, 24)), 10);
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
return silkthread_iso;
}
]);
