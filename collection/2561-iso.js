window.pixelBatch("2561-iso",[
function(){
const dragonscale_iso = (() => {
  // 竜の鱗　12fps・48コマ（アイソメトリック）
  const size = 80;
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
    "#ffc7c2", // 6 red pale
    "#ad531d", // 7 gold dark
    "#d97a12", // 8 gold mid
    "#f79f2a", // 9 gold warm
    "#ffc523", // 10 gold bright
    "#ffed76", // 11 gold light
    "#fffbd0", // 12 gold pale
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
    const yaw = -0.36 + tilt, pitch = 0.56;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    function proj(x, y, z) {
      const rx = x * cy + y * sy;
      const ry = -x * sy + y * cy;
      return [40 + rx, 40 + ry * sp - z * cp, ry * cp + z * sp];
    }

    const sweep = -26 + ((t + 10) % 48) / 48 * 68;

    // Thick diamond-shield dragon scale lying slightly tilted in quarter view
    // u, v in [-1, 1] diamond coordinates (|u|^1.15 + |v|^1.15 <= 1)
    const scaleX = 28.0, scaleY = 30.0;
    for (let iv = -64; iv <= 64; iv++) {
      const v = iv / 64;
      for (let iu = -64; iu <= 64; iu++) {
        const u = iu / 64;
        // Rounded kite/diamond silhouette pointing toward front-right (-v? No +x,+y)
        const d = Math.abs(u) * (v > 0 ? 1.0 + v * 0.28 : 1.0) + Math.abs(v) * (v > 0 ? 0.92 : 1.15);
        if (d > 1.05) continue;
        // 3D curved dome height + diagonal central ridge
        const ridge = Math.max(0, 1 - Math.abs(u) * 3.0) * 3.8 * (1 - d * 0.5);
        const topZ = (1 - d * d) * 11.5 + ridge;
        const x = u * scaleX, y = v * scaleY;
        const isGoldRim = d > 0.87;
        // Top armored face
        const p = proj(x, y, topZ);
        let c;
        if (isGoldRim) {
          const gl = -u * 0.5 - v * 0.4 + 0.35;
          c = gl > 0.65 ? 12 : (gl > 0.32 ? 11 : (gl > -0.05 ? 10 : (gl > -0.35 ? 9 : 8)));
        } else {
          // Fine dragon scale striations radiating outward from central ridge
          const rib = Math.sin((v * 9.5 + Math.abs(u) * 6.0) * 1.45) * 0.22;
          const centerCrease = Math.abs(u) < 0.055 ? 0.35 : 0;
          const l = -u * 0.52 - v * 0.38 + (1 - d) * 0.42 + rib + centerCrease;
          if (l > 0.88) c = 6;
          else if (l > 0.58) c = 5;
          else if (l > 0.25) c = 4;
          else if (l > -0.10) c = 3;
          else if (l > -0.40) c = 2;
          else c = 1;
          // Strong golden diagonal reflection sweeping across hard scale face
          const sd = Math.abs((x + y * 0.72) - sweep);
          if (sd < 5.5) c = sd < 2.2 ? 12 : 10;
        }
        dot3(p[0], p[1], p[2], c);

        // Thick sculpted gold beveled edge wall visible along outer rim
        if (d > 0.94) {
          for (let h = 1; h <= 7; h++) {
            const ep = proj(x, y, topZ - h * 1.1);
            dot3(ep[0], ep[1], ep[2], h > 5 ? 7 : (u < 0.1 && v < 0.3 ? 10 : 8));
          }
        }
      }
    }

    const spVal = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 10, 14, 16, 22);
    if (spVal > 0.2) {
      const gp = proj(-10, -14, 9.5);
      spark(Math.round(gp[0]), Math.round(gp[1]), Math.round(2.5 * spVal), 13);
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
return dragonscale_iso;
},
function(){
const phoenixfeather_iso = (() => {
  // 不死鳥の羽　12fps・48コマ（アイソメトリック）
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
    "#8a2414", // 5 rust shade
    "#f5761a", // 6 orange
    "#ffaa2e", // 7 amber
    "#ffc523", // 8 gold
    "#ffed76", // 9 light gold
    "#fffbd0", // 10 pale gold
    "#fffefb"  // 11 white
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.32, pitch = 0.50;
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
    const sway = Math.sin(t * Math.PI / 24) * 2.2;
    const bob = Math.sin(t * Math.PI / 24 + 0.8) * 1.6;

    // 3D curved plume arching from bottom-left quill -> top-right tip (generous scale)
    for (let iu = 0; iu <= 150; iu++) {
      const u = iu / 150;
      const sx = -31 + u * 62 + u * u * sway;
      const sy = -7 + Math.sin(u * Math.PI) * 6.0 + u * 12;
      const sz = -29 + u * 60 + Math.sin(u * Math.PI) * 10.0 + bob;

      // Central curved golden-ivory quill shaft (rachis)
      const qR = 2.0 - u * 1.25;
      for (let dq = -qR; dq <= qR; dq += 0.5) {
        const p = proj(sx + dq * 0.6, sy - dq * 0.4, sz + 1.0);
        dot3(p[0], p[1], p[2] + 0.8, u < 0.35 ? 10 : (u < 0.72 ? 9 : 8));
      }

      if (u < 0.18) continue;
      // Arched feathered vanes sloping down left & right of central shaft with organic notches
      const vNorm = (u - 0.18) / 0.82;
      const env = Math.sin(Math.pow(vNorm, 0.72) * Math.PI) * (1 - vNorm * 0.1);
      const notch = (Math.abs(vNorm - 0.42) < 0.032 || Math.abs(vNorm - 0.76) < 0.032) ? 0.55 : 1.0;
      const maxW = 19.2 * env * notch;

      for (let iv = -36; iv <= 36; iv++) {
        const q = iv / 36;
        const w = q * maxW;
        // Barbules angle backward slightly and arch downward
        const bx = sx + w * 0.65 - Math.abs(q) * 2.2;
        const by = sy + w * 0.55;
        const bz = sz - Math.abs(q) * 3.8 + (q < 0 ? 1.0 : -0.6);
        const barbGap = Math.abs(q) > 0.72 && ((Math.round(vNorm * 32 + Math.abs(q) * 5)) % 4 === 0);
        if (barbGap) continue;
        const p = proj(bx, by, bz);
        // Fire gradient: pale gold root -> amber -> orange -> blazing crimson tip
        const g = vNorm + Math.abs(q) * 0.32;
        let c;
        if (g < 0.28) c = q < 0 ? 10 : 9;
        else if (g < 0.48) c = q < 0 ? 9 : 8;
        else if (g < 0.68) c = q < 0 ? 7 : 6;
        else if (g < 0.88) c = q < 0 ? 4 : 3;
        else if (g < 1.08) c = q < 0 ? 3 : 2;
        else c = 1;
        dot3(p[0], p[1], p[2], c);
      }
    }

    // Tiny golden embers drifting up from crimson flame tip
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 12) % 48;
      if (k < 28) {
        const u = k / 28;
        const ex = 21 + Math.sin(u * 6 + i * 1.9) * 3.5 + sway * 0.6;
        const ey = 4 + i * 1.5;
        const ez = 26 + u * 13 + bob;
        const p = proj(ex, ey, ez);
        const ec = u < 0.3 ? 10 : (u < 0.65 ? 8 : 6);
        dot3(p[0], p[1], 88, ec);
        if (u < 0.35) dot3(p[0] + 1, p[1], 88, ec);
      }
    }

    const spVal = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 12, 16, 17, 22);
    if (spVal > 0.2) {
      const gp = proj(10, 4, 15 + bob);
      spark(Math.round(gp[0]), Math.round(gp[1]), Math.round(2.5 * spVal), 11);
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
return phoenixfeather_iso;
},
function(){
const mithrilore_iso = (() => {
  // ミスリル鉱石　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#242333", // 1 rock darkest
    "#38384f", // 2 rock dark
    "#545673", // 3 rock mid
    "#7a7d9c", // 4 rock light
    "#a6abc4", // 5 rock top
    "#505478", // 6 ore shadow
    "#788eb7", // 7 ore dark
    "#b1cde8", // 8 ore mid
    "#e2f2ff", // 9 ore bright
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

  const yaw = -0.52, pitch = 0.48;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    const rx = x * cy + y * sy;
    const ry = -x * sy + y * cy;
    return [40 + rx, 42 + ry * sp - z * cp, ry * cp + z * sp];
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

  // Faceted silver-blue mithril crystal/chunk outcrops sitting cleanly on boulder surface
  const veins = [
    [-19.5, 4.0, 20.0, 8.2],
    [1.0, -3.5, 27.2, 9.0],
    [20.5, 8.5, 11.5, 8.2],
    [-14.0, 23.5, 2.5, 8.4],
    [12.5, 25.0, -6.5, 7.6],
    [-2.0, 23.5, 13.5, 7.4]
  ];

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
    const sweep = -26 + (t / 48) * 58;

    // 1. Chunky dark-grey angular mother boulder
    const R = 28.2;
    for (let lat = -1.45; lat <= 1.56; lat += 0.036) {
      const cl = Math.cos(lat), sl = Math.sin(lat);
      const segs = Math.max(16, Math.ceil(R * cl * 5.8));
      for (let j = 0; j < segs; j++) {
        const lon = (j / segs) * Math.PI * 2;
        const nx0 = Math.sin(lon) * cl, ny0 = Math.cos(lon) * cl, nz0 = sl;
        // Faceted angular rock lumpiness
        const lump = 1.0 + 0.1 * Math.sin(lon * 3 + 0.5) * cl + 0.08 * Math.cos(lat * 4 - lon * 2);
        const flatBot = nz0 < -0.58 ? (-0.58 - nz0) * 0.62 : 0;
        const r = R * (lump - flatBot * 0.4);
        const px = nx0 * r, py = ny0 * r, pz = nz0 * r;
        const p = proj(px, py, pz);
        // Quantized directional shading for crisp rocky planes
        const qnx = Math.round(nx0 * 2.5) / 2.5;
        const qny = Math.round(ny0 * 2.5) / 2.5;
        const qnz = Math.round(nz0 * 2.5) / 2.5;
        const l = qnx * -0.48 + qny * 0.42 + qnz * 0.77;
        let c = l > 0.62 ? 5 : (l > 0.28 ? 4 : (l > -0.08 ? 3 : (l > -0.4 ? 2 : 1)));
        dot3(p[0], p[1], p[2], c);
      }
    }

    // 2. Embedded solid angular faceted silver-blue mithril ore nuggets protruding cleanly
    for (let vi = 0; vi < veins.length; vi++) {
      const [vx, vy, vz, vr] = veins[vi];
      for (let dx = -vr; dx <= vr; dx += 0.5) {
        for (let dy = -vr; dy <= vr; dy += 0.5) {
          for (let dz = -vr; dz <= vr; dz += 0.5) {
            const ad = Math.abs(dx) + Math.abs(dy) + Math.abs(dz);
            if (ad > vr * 1.25 || ad < vr * 0.95) continue;
            const px = vx + dx, py = vy + dy, pz = vz + dz;
            const p = proj(px, py, pz);
            // Crisp planar shading per octant facet of each mithril chunk
            const fx = dx < 0 ? -1 : 1, fy = dy < 0 ? -1 : 1, fz = dz < 0 ? -1 : 1;
            const l = fx * -0.48 + fy * 0.42 + fz * 0.77;
            let c = l > 0.55 ? 9 : (l > 0.05 ? 8 : (l > -0.45 ? 7 : 6));
            if (Math.abs(px - sweep) < 4.5 && c >= 8) c = 10;
            dot3(p[0], p[1], p[2] + 1.5, c);
          }
        }
      }
      // Sequential crisp white glint traveling left -> right across veins
      const k = (t - vi * 8 + 48) % 48;
      if (k < 10) {
        const sp = proj(vx - 1, vy + 2.5, vz + 2.5);
        spark(Math.round(sp[0]), Math.round(sp[1]), Math.round(3 * pulse(k, 0, 4, 5, 10)), 10);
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
return mithrilore_iso;
},
function(){
const orichalcum_iso = (() => {
  // オリハルコン塊　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#4f2419", // 1 deep copper
    "#7a3b22", // 2 dark bronze
    "#a85a2d", // 3 bronze mid
    "#bd1734", // 4 crimson shadow
    "#d97a12", // 5 red gold dark
    "#f5761a", // 6 orange gold
    "#f79f2a", // 7 amber gold
    "#ffc523", // 8 gold bright
    "#ffed76", // 9 pale gold
    "#fffbd0", // 10 cream gold
    "#f2729a", // 11 irid pink dark
    "#ffa8c4", // 12 irid pink mid
    "#ffe0eb", // 13 irid pink light
    "#99f4ff", // 14 irid cyan
    "#fffefb"  // 15 white glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.48, pitch = 0.48;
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

  function rasterTri(p0, p1, p2, col, ridgeGlint) {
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
        if (w0 >= -0.006 && w1 >= -0.006 && w2 >= -0.006) {
          const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
          let cc = col;
          const sd = Math.abs((x + y * 0.65) - ridgeGlint);
          if (sd < 4.5 && col >= 6) cc = sd < 1.8 ? 15 : 13;
          dot3(x, y, z, cc);
        }
      }
    }
  }

  // Faceted rugged nugget vertices (upper cap, mid belt, lower flat base)
  const verts = [
    [-4.6, -2.4, 28], // 0 top peak
    [-22.5, -14, 15.2], [4.6, -21, 18.8], [22.5, -9.5, 14], [21.2, 14, 11.8], [-2.4, 23.5, 13], [-23.5, 9.5, 11.8], // 1..6 upper ring
    [-29.5, -4.6, -3.5], [-7, -28.2, -4.6], [26, -18.8, -2.4], [30.5, 7, -6], [7, 27, -4.6], [-21.2, 20, -7], // 7..12 mid ring
    [-14, -11.8, -24.5], [11.8, -11.8, -24.5], [15.2, 11.8, -23.5], [-11.8, 13, -23.5] // 13..16 base
  ];
  const faces = [
    // Upper crown facets
    [0, 1, 2, 14], [0, 2, 3, 12], [0, 3, 4, 8], [0, 4, 5, 7], [0, 5, 6, 9], [0, 6, 1, 10],
    // Upper -> mid belt
    [1, 7, 8, 9], [1, 8, 2, 8], [2, 8, 9, 6], [2, 9, 3, 5],
    [3, 9, 10, 4], [3, 10, 4, 6], [4, 10, 11, 5], [4, 11, 5, 11],
    [5, 11, 12, 12], [5, 12, 6, 7], [6, 12, 7, 8], [6, 7, 1, 9],
    // Mid -> base facets
    [7, 13, 8, 3], [8, 13, 14, 2], [8, 14, 9, 4], [9, 14, 10, 2],
    [10, 14, 15, 1], [10, 15, 11, 3], [11, 15, 16, 2], [11, 16, 12, 14],
    [12, 16, 13, 2], [12, 13, 7, 3]
  ];

  function edgeLine(p0, p1, col) {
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
    const sweep = 24 + ((t + 10) % 48) / 48 * 76;

    for (const [i0, i1, i2, col] of faces) {
      rasterTri(verts[i0], verts[i1], verts[i2], col, sweep);
    }
    // Crisp glowing iridescent facet ridges
    for (let i = 1; i <= 6; i++) {
      const j = i === 6 ? 1 : i + 1;
      edgeLine(verts[0], verts[i], i === 1 || i === 6 ? 15 : (i === 5 ? 13 : 10));
      edgeLine(verts[i], verts[j], i === 6 || i === 1 ? 13 : 9);
    }

    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 4, 9, 10, 16);
    if (s1 > 0.2) {
      const gp = proj(verts[0][0], verts[0][1], verts[0][2]);
      spark(Math.round(gp[0]), Math.round(gp[1]), Math.round(3 * s1), 15);
    }
    const s2 = pulse(t, 24, 29, 30, 36);
    if (s2 > 0.2) {
      const gp = proj(verts[4][0], verts[4][1], verts[4][2]);
      spark(Math.round(gp[0]), Math.round(gp[1]), Math.round(2 * s2), 13);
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
return orichalcum_iso;
},
function(){
const magicstone_iso = (() => {
  // 魔石　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#121d4a", // 1 deep indigo
    "#26113d", // 2 deep violet
    "#1d3880", // 3 dark blue
    "#4a1d75", // 4 dark purple
    "#2661bf", // 5 mid blue
    "#7a2eb8", // 6 mid purple
    "#ae5beb", // 7 light purple
    "#dc9eff", // 8 pale violet
    "#f5dcff", // 9 lilac spec
    "#389cf0", // 10 glow blue
    "#38dcf5", // 11 glow cyan
    "#99f4ff", // 12 glow bright
    "#e0ffff", // 13 glow pale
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

  function ring(r, z) {
    const out = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.12;
      out.push([Math.cos(a) * r, Math.sin(a) * r * 0.92, z]);
    }
    return out;
  }

  const top = [0, 0, 31.5];
  const up = ring(19.5, 11.5);
  const lo = ring(20.5, -8.5);
  const bot = [0, 0, -29.5];

  function rasterTri(p0, p1, p2, col, glow) {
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
        if (w0 >= -0.006 && w1 >= -0.006 && w2 >= -0.006) {
          const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
          let cc = col;
          // Internal breathing pale cyan mana light radiating from center
          const dx = (x - 40) / (7.5 + glow * 3.8);
          const dy = (y - 40) / (10.5 + glow * 4.5);
          const d2 = dx * dx + dy * dy;
          if (d2 < 0.96) {
            if (d2 < 0.14) cc = 14;
            else if (d2 < 0.34) cc = 13;
            else if (d2 < 0.58) cc = 12;
            else if (d2 < 0.80) cc = 11;
            else cc = 10;
          }
          dot3(x, y, z, cc);
        }
      }
    }
  }

  function edgeLine(p0, p1, col) {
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
    const glow = 0.5 + 0.5 * Math.sin((t + 6) * Math.PI / 24);

    const upCols = [6, 7, 8, 9, 5, 3];
    const mdCols = [2, 4, 5, 7, 6, 1];
    const loCols = [1, 3, 5, 4, 2, 1];
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      rasterTri(top, up[i], up[j], upCols[i], glow);
      rasterTri(up[i], lo[i], lo[j], mdCols[i], glow);
      rasterTri(up[i], lo[j], up[j], mdCols[i], glow);
      rasterTri(lo[i], bot, lo[j], loCols[i], glow);
    }

    // Crisp luminous facet edges
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      edgeLine(top, up[i], i >= 2 && i <= 3 ? 14 : 8);
      edgeLine(up[i], up[j], i >= 2 && i <= 3 ? 12 : 6);
      edgeLine(up[i], lo[i], i === 3 ? 13 : 4);
    }

    // Showcase top corner sparkle
    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 8, 13, 15, 22);
    if (s1 > 0.2) {
      const tp = proj(top[0], top[1], top[2]);
      spark(Math.round(tp[0]), Math.round(tp[1]), Math.round(3.5 * s1), 14);
    }
    const s2 = pulse(t, 28, 33, 34, 40);
    if (s2 > 0.2) {
      const sp = proj(up[3][0], up[3][1], up[3][2]);
      spark(Math.round(sp[0]), Math.round(sp[1]), Math.round(2.5 * s2), 13);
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
return magicstone_iso;
},
function(){
const starfragment_iso = (() => {
  // 星のかけら　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#ad531d", // 1 gold shadow deep
    "#d97a12", // 2 gold shadow
    "#f79f2a", // 3 gold mid
    "#ffc523", // 4 gold bright
    "#ffed76", // 5 gold light
    "#fffbd0", // 6 gold pale
    "#fffefb"  // 7 pure white glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.34, pitch = 0.42;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  // Build 10-vertex 5-pointed star ring with the UPPER-RIGHT point chipped off!
  const ring = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    let r = (i % 2 === 0) ? 33.2 : 14.4;
    if (i === 2) r = 20.5; // chipped upper-right star tip!
    ring.push([Math.cos(a) * r, 0, -Math.sin(a) * r]);
  }
  const frontApex = [0, 11.8, 0];
  const backApex = [0, -11.8, 0];

  function proj(x, y, z, bob) {
    const rx = x * cy + y * sy;
    const ry = -x * sy + y * cy;
    return [40 + rx, 40 + ry * sp - (z + bob) * cp, ry * cp + (z + bob) * sp];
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

  function rasterTri(p0, p1, p2, col, bob, sweep) {
    const a = proj(p0[0], p0[1], p0[2], bob);
    const b = proj(p1[0], p1[1], p1[2], bob);
    const c = proj(p2[0], p2[1], p2[2], bob);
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
        if (w0 >= -0.006 && w1 >= -0.006 && w2 >= -0.006) {
          const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
          let cc = col;
          const d = Math.abs((x + y * 0.7) - sweep);
          if (d < 4.5 && col >= 3) cc = d < 1.8 ? 7 : 6;
          dot3(x, y, z, cc);
        }
      }
    }
  }

  function edgeLine(p0, p1, col, bob) {
    const a = proj(p0[0], p0[1], p0[2], bob);
    const b = proj(p1[0], p1[1], p1[2], bob);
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
    const bob = Math.sin(t * Math.PI / 24) * 2.5;
    const sweep = 24 + ((t + 8) % 48) / 48 * 78;

    // 3D beveled bipyramidal star facets
    const fCols = [6, 5, 3, 2, 1, 2, 3, 4, 5, 6];
    const bCols = [5, 4, 2, 1, 1, 1, 2, 3, 4, 5];
    for (let i = 0; i < 10; i++) {
      const j = (i + 1) % 10;
      // Rotate star vertices tilted slightly backwards for crisp 3/4 view showing thickness
      const pA = [ring[i][0], ring[i][1] + ring[i][2] * 0.25, ring[i][2] * 0.96];
      const pB = [ring[j][0], ring[j][1] + ring[j][2] * 0.25, ring[j][2] * 0.96];
      // Slight chipped notch bevel at vertex 2
      if (i === 1 || i === 2) {
        rasterTri(frontApex, pA, pB, i === 1 ? 7 : 5, bob, sweep);
      } else {
        rasterTri(frontApex, pA, pB, fCols[i], bob, sweep);
      }
      rasterTri(backApex, pB, pA, bCols[i], bob, sweep);
      // Thick crystalline rim edges
      edgeLine(frontApex, pA, i % 2 === 0 ? 7 : 4, bob);
      edgeLine(pA, pB, i < 2 || i >= 8 ? 6 : 2, bob);
    }

    // Sequential twinkling star tips (top tip active near frame 0!)
    const tipIdx = [0, 8, 6, 4];
    tipIdx.forEach((idx, n) => {
      const k = (t - n * 12 + 48) % 48;
      if (k < 12) {
        const tp = proj(ring[idx][0], ring[idx][2] * 0.25, ring[idx][2] * 0.96, bob);
        spark(Math.round(tp[0]), Math.round(tp[1]), Math.round(2.5 * pulse(k, 0, 5, 6, 12)), 7);
      }
    });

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
return starfragment_iso;
},
function(){
const magicdust_iso = (() => {
  // 魔法の粉　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#8a234c", // 1 pink deep
    "#f2729a", // 2 pink mid
    "#ffa8c4", // 3 pink light
    "#ffe0eb", // 4 pink pale
    "#0f7291", // 5 cyan deep
    "#38dcf5", // 6 cyan mid
    "#99f4ff", // 7 cyan light
    "#e0ffff", // 8 cyan pale
    "#fffefb"  // 9 white glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = 0, pitch = 0.44;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    return [40 + x, 46 + y * sp - z * cp, y * cp + z * sp];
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

  // Deterministic pseudo-noise for organic sparkling grain texture
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) ^ 0x5bd1e995;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function spark(x, y, r, c) {
    for (let i = -r; i <= r; i++) {
      dot3(x + i, y, 90, c);
      dot3(x, y + i, 90, c);
    }
  }

  // Precompute conical mound samples for fast per-frame rendering
  const samples = [];
  const baseR = 29.5;
  const height = 39.0;
  for (let iz = 0; iz <= 64; iz++) {
    const u = iz / 64;
    const z = u * height;
    const r = baseR * (1 - u) * (1 + 0.08 * Math.sin(u * Math.PI));
    const segs = Math.max(8, Math.ceil(r * 6.5));
    for (let ia = 0; ia < segs; ia++) {
      const a = (ia / segs) * Math.PI * 2;
      const nx = Math.cos(a), ny = Math.sin(a);
      if (ny < -0.25 && u < 0.7) continue;
      const wobble = (hash(iz, ia) - 0.5) * (1 - u * 0.5) * 2.2;
      const px = nx * (r + wobble);
      const py = ny * (r + wobble);
      const l = nx * -0.52 + ny * 0.35 + 0.35;
      const h = hash(iz * 3 + 7, ia * 5 + 11);
      const isPink = h > 0.45 + (u < 0.25 ? 0.08 : -0.05);
      let c;
      if (l > 0.58) c = isPink ? 4 : 8;
      else if (l > 0.22) c = isPink ? 3 : 7;
      else if (l > -0.18) c = isPink ? 2 : 6;
      else c = isPink ? 1 : 5;
      if (h > 0.94 && l > 0.15) c = 9;
      samples.push([px, py, z, c]);
    }
  }
  // Base elliptical ring grounding edge so mound sits cleanly in iso view
  for (let r = 0; r <= baseR - 1; r += 1.4) {
    for (let ia = 0; ia < 52; ia++) {
      const a = (ia / 52) * Math.PI * 2;
      samples.push([Math.cos(a) * r, Math.sin(a) * r, 0, Math.sin(a) > 0.4 ? 1 : 5]);
    }
  }

  // Scattered loose grains around front foot
  const grains = [
    [-26, 17, 4], [-22, 22, 8], [-11, 27, 3], [5, 29, 7],
    [16, 25, 2], [25, 19, 6], [28, 12, 7], [-18, 25, 9]
  ];

  const twinkles = [
    [-10, 12, 12, 9], [11, 10, 14, 8], [-4, 18, 6, 4], [15, 14, 6, 9],
    [-18, 10, 4, 4], [1, 6, 24, 8], [21, 9, 4, 9], [-6, 4, 30, 9]
  ];

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;

    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      const p = proj(s[0], s[1], s[2]);
      dot3(p[0], p[1], p[2], s[3]);
    }
    for (const [gx, gy, gc] of grains) {
      const p = proj(gx, gy, 0.5);
      dot3(p[0], p[1], p[2], gc);
    }

    // Twinkling surface granules
    for (let i = 0; i < twinkles.length; i++) {
      const [tx, ty, tz, tc] = twinkles[i];
      const k = (t + i * 6) % 48;
      if (k < 10) {
        const p = proj(tx, ty, tz);
        spark(Math.round(p[0]), Math.round(p[1]), k >= 3 && k <= 6 ? 2 : 1, tc);
      }
    }

    // Tiny glowing magic motes floating upward from the cone apex
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 12) % 48;
      if (k < 32) {
        const u = k / 32;
        const mx = Math.sin(u * 6 + i * 1.9) * (3.0 + u * 4.5);
        const mz = height + 3.0 + u * 18.0;
        const p = proj(mx, 0, mz);
        const mc = i % 2 === 0 ? (u < 0.5 ? 4 : 3) : (u < 0.5 ? 8 : 7);
        dot3(p[0], p[1], 88, u < 0.25 ? 9 : mc);
        if (u < 0.35) dot3(p[0] + 1, p[1], 88, mc);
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
return magicdust_iso;
},
function(){
const ethercrystal_iso = (() => {
  // エーテル結晶　12fps・48コマ（アイソメトリック）
  const size = 82;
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
    "#fffefb"  // 7 pure white glint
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
    return [41 + rx, 45 + ry * sp - z * cp, ry * cp + z * sp];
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

  function drawPillar(bx, by, bz, r, shaftH, tipH, tiltX, tiltY, pulseZ) {
    const segs = 6;
    function pt(ang, rad, h) {
      const lx = Math.cos(ang) * rad + tiltX * h;
      const ly = Math.sin(ang) * rad + tiltY * h;
      const lz = h;
      return [bx + lx, by + ly, bz + lz];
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
      if (Math.abs(area) < 0.05) return;
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const w0 = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area;
          const w1 = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area;
          const w2 = 1 - w0 - w1;
          if (w0 >= -0.008 && w1 >= -0.008 && w2 >= -0.008) {
            const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
            const wz = w0 * p0[2] + w1 * p1[2] + w2 * p2[2];
            const d = Math.abs(wz - pulseZ);
            const cc = d < 3.0 ? 7 : (d < 6.0 ? 6 : col);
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

    const baseRing = [], topRing = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2 + 0.25;
      baseRing.push(pt(a, r * 0.85, 0));
      topRing.push(pt(a, r, shaftH));
    }
    const apex = pt(0, 0, shaftH + tipH);
    const botApex = pt(0, 0, -5.0);
    const sideCols = [3, 4, 5, 6, 4, 2];
    const tipCols = [4, 5, 6, 7, 5, 3];
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      rasterTri(baseRing[i], baseRing[j], topRing[j], sideCols[i]);
      rasterTri(baseRing[i], topRing[j], topRing[i], sideCols[i]);
      rasterTri(topRing[i], topRing[j], apex, tipCols[i]);
      rasterTri(botApex, baseRing[j], baseRing[i], 1);
      edge(baseRing[i], topRing[i], i === 2 || i === 3 ? 6 : 2);
      edge(topRing[i], topRing[j], i === 2 || i === 3 ? 7 : 4);
      edge(topRing[i], apex, i === 2 || i === 3 ? 7 : 4);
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

    // White pulse races upward: center first, then left & right flanking pillars
    const pCenter = -18 + ((t + 4) % 48) < 22 ? -18 + ((t + 4) % 48) * 3.1 : -99;
    const pSides = t >= 16 && t < 38 ? -18 + (t - 16) * 2.9 : -99;

    drawPillar(-5.5, -1.5, -17, 7.6, 26, 13, -0.34, -0.05, pSides); // left tilted hex prism
    drawPillar(6.8, 2.5, -16, 7.2, 24, 12, 0.36, 0.14, pSides);     // right tilted hex prism
    drawPillar(0, 0, -18, 9.2, 38, 17, 0.0, 0.0, pCenter);          // tall center hex prism

    if (t >= 14 && t < 24) {
      const sp = proj(0, 0, 37);
      spark(Math.round(sp[0]), Math.round(sp[1]), Math.round(3 * pulse(t, 14, 18, 20, 24)), 7);
    }
    if (t >= 28 && t < 38) {
      const l = proj(-5.5 - 0.34 * 39, -1.5 - 0.05 * 39, 22);
      const r = proj(6.8 + 0.36 * 36, 2.5 + 0.14 * 36, 20);
      spark(Math.round(l[0]), Math.round(l[1]), 2, 7);
      spark(Math.round(r[0]), Math.round(r[1]), 2, 7);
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
return ethercrystal_iso;
},
function(){
const darkcrystal_iso = (() => {
  // 闇の結晶　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#141021", // 1 obsidian deep
    "#241c38", // 2 obsidian dark
    "#3b2e59", // 3 obsidian mid
    "#594582", // 4 obsidian light
    "#886eb8", // 5 obsidian rim
    "#4a1d75", // 6 core dark
    "#7a2eb8", // 7 core mid
    "#ae5beb", // 8 core bright
    "#dc9eff", // 9 core glow
    "#f5dcff", // 10 core hot
    "#fffefb"  // 11 white sparkle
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
    return [40 + rx, 42 + ry * sp - z * cp, ry * cp + z * sp];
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

  function drawShard(bx, by, bz, r, hUp, hDn, tiltX, tiltY, isMain, glow) {
    const segs = 6;
    const ring = [], top = [bx + tiltX * hUp, by + tiltY * hUp, bz + hUp];
    const bot = [bx - tiltX * hDn, by - tiltY * hDn, bz - hDn];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2 + 0.15;
      ring.push([bx + Math.cos(a) * r, by + Math.sin(a) * r * 0.9, bz]);
    }

    function tri(p0, p1, p2, col) {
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
            if (isMain) {
              const dx = (x - 40) / (6.8 + glow * 3.8);
              const dy = (y - 41) / (9.8 + glow * 4.5);
              const d2 = dx * dx + dy * dy;
              if (d2 < 0.96) {
                cc = d2 < 0.16 ? 10 : (d2 < 0.4 ? 9 : (d2 < 0.68 ? 8 : (d2 < 0.85 ? 7 : 6)));
              }
            }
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

    const upCols = [2, 3, 4, 5, 3, 1];
    const dnCols = [1, 2, 3, 3, 2, 1];
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      tri(top, ring[i], ring[j], upCols[i]);
      tri(bot, ring[j], ring[i], dnCols[i]);
      edge(top, ring[i], i === 2 || i === 3 ? (glow > 0.45 ? 9 : 5) : 3);
      edge(ring[i], ring[j], i === 2 || i === 3 ? (glow > 0.5 ? 8 : 5) : 2);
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
    const glow = 0.5 + 0.5 * Math.sin((t + 8) * Math.PI / 24);

    // Side dark obsidian spikes radiating out from central shard
    drawShard(-10.5, -2.0, -4, 7.2, 22, 11, -0.45, -0.1, false, glow);
    drawShard(11.0, 2.5, -5, 6.8, 20, 10, 0.42, 0.12, false, glow);
    drawShard(0, 0, 1, 14.8, 32, 29, 0.0, 0.0, true, glow);

    if (glow > 0.72) {
      spark(40, 41, glow > 0.9 ? 3 : 2, 11);
    }
    if (t >= 6 && t < 16) {
      const tp = proj(0, 0, 33);
      spark(Math.round(tp[0]), Math.round(tp[1]), 2, 9);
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
return darkcrystal_iso;
},
function(){
const holybranch_iso = (() => {
  // 聖なる枝　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#5b668c", // 1 silver wood shadow
    "#c3cde6", // 2 silver wood mid
    "#fffefb", // 3 silver white
    "#d97a12", // 4 gold shadow
    "#f79f2a", // 5 gold mid
    "#ffc523", // 6 gold bright
    "#ffed76", // 7 gold light
    "#fffbd0"  // 8 gold pale
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.35, pitch = 0.44;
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

  function drawTwig(pts, r0, r1) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const g = (s + u) / (pts.length - 1);
        const cx = a[0] + (b[0] - a[0]) * u;
        const cy0 = a[1] + (b[1] - a[1]) * u;
        const cz = a[2] + (b[2] - a[2]) * u;
        const r = r0 + (r1 - r0) * g;
        for (let ia = 0; ia < 20; ia++) {
          const ang = (ia / 20) * Math.PI * 2;
          const p = proj(cx + Math.cos(ang) * r, cy0 + Math.sin(ang) * r * 0.6, cz + Math.sin(ang) * r);
          const l = -Math.cos(ang) * 0.4 + Math.sin(ang) * 0.8;
          dot3(p[0], p[1], p[2], l > 0.35 ? 3 : (l > -0.25 ? 2 : 1));
        }
      }
    }
  }

  function drawLeaf(bx, by, bz, dx, dy, dz, len, wid, sway) {
    const l = Math.hypot(dx, dy, dz) || 1;
    const tx = dx / l, ty = dy / l, tz = dz / l;
    let px = -ty, py = tx, pz = 0;
    const pl = Math.hypot(px, py) || 1; px /= pl; py /= pl;
    const qx = ty * pz - tz * py, qy = tz * px - tx * pz, qz = tx * py - ty * px;
    for (let iu = 0; iu <= 32; iu++) {
      const u = iu / 32;
      const env = Math.sin(Math.pow(u, 0.72) * Math.PI);
      const halfW = wid * env;
      for (let iv = -14; iv <= 14; iv++) {
        const v = iv / 14;
        const w = v * halfW;
        const cup = Math.abs(v) * 1.4;
        const x = bx + tx * u * len + px * w + qx * cup;
        const y = by + ty * u * len + py * w + qy * cup;
        const z = bz + tz * u * len + pz * w + qz * cup + Math.sin(u * Math.PI) * 1.5 + u * sway;
        const p = proj(x, y, z);
        const vein = Math.abs(v) < 0.14;
        let c;
        if (vein) c = u < 0.7 ? 8 : 7;
        else if (v < 0) c = u < 0.6 ? 7 : 6;
        else c = u > 0.75 ? 4 : (v > 0.55 ? 5 : 6);
        dot3(p[0], p[1], p[2], c);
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
    const sway = Math.sin(t * Math.PI / 24) * 2.2;

    // 1. Graceful silver-white curved sacred twig (bold scale)
    const mainPts = [
      [-33, -7, -30],
      [-16, -2, -13],
      [-2, 2, 4 + sway * 0.3],
      [14, 3, 21 + sway * 0.6]
    ];
    const sidePts = [
      [-12, 0, -7],
      [-19, 5, 11 + sway * 0.4],
      [-21, 7, 23 + sway * 0.6]
    ];
    drawTwig(mainPts, 3.2, 1.8);
    drawTwig(sidePts, 2.5, 1.4);

    // Tiny radiant gold bud pearl on side twig
    for (let dx = -5.2; dx <= 5.2; dx += 0.55) {
      for (let dz = -5.2; dz <= 5.2; dz += 0.55) {
        const d2 = dx * dx + dz * dz;
        if (d2 > 27) continue;
        const dy = Math.sqrt(Math.max(0, 27.5 - d2));
        const p = proj(-21 + dx, 7 + dy, 25 + dz + sway * 0.6);
        dot3(p[0], p[1], p[2], dx - dz < -1.8 ? 8 : (dx < 1.2 ? 6 : 4));
      }
    }

    // 2. Two sculpted golden young leaves at the upper-right tip
    drawLeaf(13.5, 3, 20.5 + sway * 0.6, 0.3, -0.35, 0.9, 22.0, 7.8, sway * 0.7);
    drawLeaf(13.5, 3, 20.5 + sway * 0.6, 0.92, 0.35, 0.25, 23.0, 8.0, sway * 0.4);

    // Soft white & gold sparkles
    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 2, 7, 9, 16);
    if (s1 > 0.2) {
      const lp = proj(14, -3, 29 + sway);
      spark(Math.round(lp[0]), Math.round(lp[1]), Math.round(2.5 * s1), 3);
    }
    const s2 = pulse(t, 18, 23, 25, 32);
    if (s2 > 0.2) {
      const lp = proj(25, 6, 18 + sway * 0.7);
      spark(Math.round(lp[0]), Math.round(lp[1]), Math.round(2 * s2), 8);
    }
    const s3 = pulse(t, 30, 35, 37, 44);
    if (s3 > 0.2) {
      const bp = proj(-16, 10, 20 + sway * 0.6);
      spark(Math.round(bp[0]), Math.round(bp[1]), Math.round(2 * s3), 3);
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
return holybranch_iso;
}
]);
