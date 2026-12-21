window.pixelBatch("2591-iso",[
function(){
const goldtiara_iso = (() => {
  // 黄金のティアラ　12fps・48コマ（アイソメトリック）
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
    "#0f7291", // 8 gem dark
    "#18a9c9", // 9 gem mid
    "#38dcf5", // 10 gem bright
    "#99f4ff", // 11 gem light
    "#e0ffff", // 12 gem pale
    "#5b668c", // 13 pearl deep
    "#c3cde6", // 14 pearl mid
    "#e6ecf7", // 15 pearl light
    "#fffefb"  // 16 white glint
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
    const tilt = Math.sin(t * Math.PI / 24) * 0.1;
    const yaw = -0.36 + tilt, pitch = 0.44;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    function proj(x, y, z) {
      const rx = x * cy + y * sy;
      const ry = -x * sy + y * cy;
      return [41 + rx, 44 + ry * sp - z * cp, ry * cp + z * sp];
    }

    const R = 30.0;
    // 1. Curved open horseshoe gold circlet band wrapping around front-to-back (regal scale)
    for (let ia = 0; ia <= 160; ia++) {
      const a = -2.1 + (ia / 160) * 4.2; // open at back (-y)
      const sa = Math.sin(a), ca = Math.cos(a);
      const peak = Math.max(0, Math.cos(a * 0.92));
      const archWave = Math.abs(Math.cos(a * 2.2)) * 11.2 * peak;
      const crestH = 7.4 + Math.pow(peak, 2.2) * 24.0 + archWave;
      for (let z = -12.5; z <= -12.5 + crestH; z += 0.65) {
        const u = (z + 12.5) / crestH;
        // Solid lower rim band + delicate openwork upper filigree arches
        const isBase = z < -6.8;
        const isArchRim = u > 0.80 || Math.abs(Math.sin(a * 4.2)) < 0.20 || (Math.abs(a) < 0.28 && u > 0.25);
        if (!isBase && !isArchRim) continue;
        for (let th = -1.8; th <= 1.8; th += 0.85) {
          const p = proj(sa * (R + th), ca * (R * 0.88 + th), z);
          let c;
          if (th < -0.5) c = 2;
          else if (u > 0.85 || z > -8.2 && z < -6.8) c = sa < 0.2 ? 7 : 6;
          else c = sa < -0.35 ? 6 : (sa < 0.2 ? 5 : (sa < 0.65 ? 4 : 3));
          dot3(p[0], p[1], p[2], c);
        }
      }
    }

    // 2. Large central faceted cyan teardrop gemstone mounted on front arch
    for (let dx = -7.0; dx <= 7.0; dx += 0.45) {
      for (let dz = -9.0; dz <= 9.0; dz += 0.45) {
        const d2 = (dx / 6.6) ** 2 + (dz / 8.6) ** 2;
        if (d2 > 1.0) continue;
        const p = proj(dx, R * 0.88 + 2.6 + (1 - d2) * 1.6, -1.8 + dz);
        let c;
        if (d2 < 0.25 && dx < 1 && dz > 0) c = 16;
        else if (d2 < 0.45) c = 12;
        else if (dx + dz > -1) c = 10;
        else if (d2 > 0.72) c = 8;
        else c = 9;
        dot3(p[0], p[1], p[2] + 1.0, c);
      }
    }

    // 3. White pearls adorning peak crest & side arches
    const pearls = [
      [0, R * 0.88, 26.8, 4.4],
      [-14.2, R * 0.74, 11.2, 3.6],
      [14.2, R * 0.74, 11.2, 3.6],
      [-24.8, R * 0.44, 1.8, 3.1],
      [24.8, R * 0.44, 1.8, 3.1]
    ];
    for (const [px, py, pz, pr] of pearls) {
      for (let dx = -pr; dx <= pr; dx += 0.5) {
        for (let dz = -pr; dz <= pr; dz += 0.5) {
          const d2 = dx * dx + dz * dz;
          if (d2 > pr * pr) continue;
          const p = proj(px + dx, py + Math.sqrt(Math.max(0, pr * pr - d2)) * 0.7, pz + dz);
          dot3(p[0], p[1], p[2] + 1.5, dx - dz < -1.0 ? 16 : (dx < 0.8 ? 15 : (d2 > pr * pr * 0.65 ? 13 : 14)));
        }
      }
    }

    // Sequential tiara glints
    const pts = [[-12.2, R * 0.74 + 3, 9.5], [0, R * 0.88 + 4, -1.5], [12.2, R * 0.74 + 3, 9.5], [0, R * 0.88 + 4, 22.8]];
    pts.forEach(([sx, sy, sz], i) => {
      const k = (t - i * 10 + 48) % 48;
      if (k < 10) {
        const sp = proj(sx, sy, sz);
        spark(Math.round(sp[0]), Math.round(sp[1]), Math.round(2.5 * pulse(k, 0, 4, 5, 10)), i === 1 ? 12 : 16);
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
return goldtiara_iso;
},
function(){
const royalcrown_iso = (() => {
  // 宝石の王冠　12fps・48コマ（アイソメトリック）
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
    "#7a1536", // 8 velvet/ruby deep
    "#bd1734", // 9 velvet/ruby dark
    "#f33743", // 10 velvet/ruby bright
    "#ff7f7d", // 11 velvet/ruby light
    "#1d3880", // 12 sapphire dark
    "#2661bf", // 13 sapphire mid
    "#389cf0", // 14 sapphire bright
    "#85daff", // 15 sapphire light
    "#241c38", // 16 ermine spot
    "#8996ba", // 17 fur shadow
    "#c3cde6", // 18 fur mid
    "#e6ecf7", // 19 fur light
    "#fffefb"  // 20 white glint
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
    const bob = Math.sin(t * Math.PI / 24) * 1.6;

    // 1. Plush crimson velvet cushion cap puffing inside golden arches
    for (let lat = 0.0; lat <= 1.56; lat += 0.042) {
      const cl = Math.cos(lat), sl = Math.sin(lat);
      const r = 21.8 * cl * (1 + Math.sin(lat) * 0.14);
      const segs = Math.max(12, Math.ceil(r * 6.0));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const nx = Math.cos(a) * cl, ny = Math.sin(a) * cl, nz = sl;
        const lobe = 1.0 + Math.abs(Math.sin(a * 2)) * 0.08;
        const p = proj(nx * 22.8 * lobe, ny * 22.8 * lobe, 1.5 + nz * 20.5 + bob);
        const l = nx * -0.45 + ny * 0.35 + nz * 0.78;
        const c = l > 0.62 ? 11 : (l > 0.25 ? 10 : (l > -0.15 ? 9 : 8));
        dot3(p[0], p[1], p[2], c);
      }
    }

    // 2. Four arched golden crown ribs arching from rim to apex cross
    for (let ri = 0; ri < 4; ri++) {
      const a = ri * Math.PI / 2 + 0.35;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let s = 0; s <= 44; s++) {
        const u = s / 44;
        const ang = u * (Math.PI / 2);
        const r = Math.cos(ang) * 24.5;
        const z = 0.5 + Math.sin(ang) * 22.8 + bob;
        for (let w = -2.6; w <= 2.6; w += 0.7) {
          for (let th = -0.8; th <= 1.2; th += 0.8) {
            const px = ca * (r + th) - sa * w;
            const py = sa * (r + th) + ca * w;
            const p = proj(px, py, z);
            const isPearl = s % 7 === 3 && Math.abs(w) < 1.0 && th > 0.4;
            const c = isPearl ? 20 : (u > 0.7 || ca < 0 ? 6 : (sa > 0.3 ? 5 : 3));
            dot3(p[0], p[1], p[2], c);
          }
        }
      }
    }

    // 3. Top golden orb & cross finial
    for (let dx = -3.6; dx <= 3.6; dx += 0.6) {
      for (let dz = -3.6; dz <= 3.6; dz += 0.6) {
        if (dx * dx + dz * dz > 13) continue;
        const dy = Math.sqrt(Math.max(0, 13.5 - dx * dx - dz * dz));
        const p = proj(dx, dy * 0.7, 25.0 + dz + bob);
        dot3(p[0], p[1], p[2] + 1.5, dx - dz < -1.0 ? 7 : (dx < 1 ? 5 : 3));
      }
    }
    for (let s = -4.5; s <= 4.5; s += 0.6) {
      const p1 = proj(0, 0, 31.8 + s + bob);
      const p2 = proj(s * 0.8, 0, 32.8 + bob);
      dot3(p1[0], p1[1], p1[2] + 2, 6);
      dot3(p1[0] + 1, p1[1], p1[2] + 2, 5);
      dot3(p2[0], p2[1], p2[2] + 2, 6);
      dot3(p2[0], p2[1] - 1, p2[2] + 2, 7);
    }

    // 4. Wide gold circlet band with alternating rubies & sapphires
    for (let iz = 0; iz <= 22; iz++) {
      const v = iz / 22;
      const z = -9.5 + v * 12.2 + bob;
      const rad = 23.8 + v * 2.0;
      for (let ia = 0; ia < 120; ia++) {
        const a = (ia / 120) * Math.PI * 2;
        const nx = Math.cos(a), ny = Math.sin(a);
        const p = proj(nx * rad, ny * rad, z);
        const l = nx * -0.45 + ny * 0.42 + (v > 0.8 ? 0.35 : 0);
        let c = v > 0.85 || v < 0.14 ? (l > 0.2 ? 7 : 5) :
          (l > 0.55 ? 6 : (l > 0.15 ? 5 : (l > -0.2 ? 4 : (l > -0.5 ? 2 : 1))));
        dot3(p[0], p[1], p[2], c);
      }
    }
    for (let gi = 0; gi < 6; gi++) {
      const a = (gi / 6) * Math.PI * 2 + Math.PI / 2 - 0.18;
      const isRuby = (gi & 1) === 0;
      const gx = Math.cos(a) * 26.2, gy = Math.sin(a) * 26.2;
      for (let u = -3.4; u <= 3.4; u += 0.5) {
        for (let v = -3.4; v <= 3.4; v += 0.5) {
          if (u * u + v * v > 11.5) continue;
          const p = proj(gx - Math.sin(a) * u, gy + Math.cos(a) * u, -3.5 + v + bob);
          const hi = u < -0.6 && v > 0.6;
          const c = isRuby ? (hi ? 11 : (u + v > 1 ? 8 : 10)) : (hi ? 15 : (u + v > 1 ? 12 : 14));
          dot3(p[0], p[1], p[2] + 1.8, c);
        }
      }
    }

    // 5. White ermine fur trim band circling lower crown edge
    for (let iz = 0; iz <= 12; iz++) {
      const v = iz / 12;
      const z = -15.2 + v * 6.0 + bob;
      const rad = 24.4 + Math.sin(v * Math.PI) * 1.4;
      for (let ia = 0; ia < 120; ia++) {
        const a = (ia / 120) * Math.PI * 2;
        const nx = Math.cos(a), ny = Math.sin(a);
        const p = proj(nx * rad, ny * rad, z);
        const spot = (ia % 12 === 2) && v > 0.25 && v < 0.72;
        const c = spot ? 16 : (v > 0.62 && nx < 0.2 ? 20 : (ny > 0 ? 19 : 18));
        dot3(p[0], p[1], p[2] + 0.5, v < 0.14 ? 17 : c);
      }
    }

    // Alternating ruby & sapphire sparkles
    const k = t % 24;
    if (k < 10) {
      const rp = proj(Math.cos(Math.PI / 2 - 0.18) * 27.5, Math.sin(Math.PI / 2 - 0.18) * 27.5, -3.2 + bob);
      spark(Math.round(rp[0]), Math.round(rp[1]), Math.round(3 * pulse(k, 0, 4, 5, 10)), 20);
    } else if (k >= 12 && k < 22) {
      const r = Math.round(2 * pulse(k, 12, 16, 17, 22));
      const p1 = proj(Math.cos(Math.PI / 2 - 0.18 + Math.PI / 3) * 27.5, Math.sin(Math.PI / 2 - 0.18 + Math.PI / 3) * 27.5, -3.2 + bob);
      const p2 = proj(Math.cos(Math.PI / 2 - 0.18 - Math.PI / 3) * 27.5, Math.sin(Math.PI / 2 - 0.18 - Math.PI / 3) * 27.5, -3.2 + bob);
      spark(Math.round(p1[0]), Math.round(p1[1]), r, 15);
      spark(Math.round(p2[0]), Math.round(p2[1]), r, 15);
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
return royalcrown_iso;
},
function(){
const pearlearring_iso = (() => {
  // 真珠のイヤリング　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#ad531d", // 1 gold dark
    "#d97a12", // 2 gold mid
    "#f79f2a", // 3 gold warm
    "#ffc523", // 4 gold bright
    "#ffed76", // 5 gold light
    "#fffbd0", // 6 gold pale
    "#8a86a8", // 7 pearl deepest
    "#c3bfd6", // 8 pearl mid
    "#e8e5ef", // 9 pearl light
    "#e6ecf7", // 10 pearl bright
    "#ffe0eb", // 11 nacre pink
    "#e0ffff", // 12 nacre cyan
    "#fffefb"  // 13 white luster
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

    // 1. Small tilted 3D gold hoop clasp at top (centered at z=+20)
    const R = 9.5, rt = 2.6;
    for (let ia = 0; ia < 96; ia++) {
      const a = (ia / 96) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let ib = 0; ib < 24; ib++) {
        const b = (ib / 24) * Math.PI * 2;
        const cb = Math.cos(b), sb = Math.sin(b);
        const rr = R + cb * rt;
        const p = proj(ca * rr, sb * rt, 22.0 + sa * rr);
        const l = ca * cb * -0.45 + sb * 0.4 + sa * cb * 0.78;
        dot3(p[0], p[1], p[2], l > 0.65 ? 6 : (l > 0.35 ? 5 : (l > 0.0 ? 4 : (l > -0.35 ? 3 : 1))));
      }
    }

    function swingPt(lx, ly, lz) {
      return [lx * cs - lz * ss, ly, 12.0 + lx * ss + lz * cs];
    }

    // 2. Sculpted gold bell cap gripping top of swinging pearl
    for (let iz = 0; iz <= 18; iz++) {
      const u = iz / 18;
      const lz = 1.0 - u * 9.5;
      const r = 3.2 + Math.pow(u, 0.7) * 9.5;
      for (let ia = 0; ia < 56; ia++) {
        const a = (ia / 56) * Math.PI * 2;
        const nx = Math.cos(a), ny = Math.sin(a);
        const w = swingPt(nx * r, ny * r, lz);
        const p = proj(w[0], w[1], w[2]);
        const l = nx * -0.45 + ny * 0.4 + (1 - u) * 0.6;
        dot3(p[0], p[1], p[2], l > 0.65 ? 6 : (l > 0.3 ? 5 : (l > -0.05 ? 4 : (l > -0.35 ? 2 : 1))));
      }
    }

    // 3. Large plump lustrous spherical milky-white pearl with shifting iridescent nacre sheen
    const pR = 20.5;
    const sheenX = -0.35 + Math.sin(t * Math.PI / 24) * 0.16;
    for (let lat = -1.5; lat <= 1.25; lat += 0.036) {
      const cl = Math.cos(lat), sl = Math.sin(lat);
      const segs = Math.max(16, Math.ceil(pR * cl * 6.0));
      for (let j = 0; j < segs; j++) {
        const lon = (j / segs) * Math.PI * 2;
        const nx = Math.sin(lon) * cl, ny = Math.cos(lon) * cl, nz = sl;
        const w = swingPt(nx * pR, ny * pR, -22.5 + nz * pR);
        const p = proj(w[0], w[1], w[2]);
        const l = nx * -0.48 + ny * 0.4 + nz * 0.76;
        let c;
        if (l > 0.72) c = 10;
        else if (l > 0.40) c = 9;
        else if (l > 0.02) c = 8;
        else c = 7;
        // Soft iridescent nacre pink-cyan rim bounce on lower-right curve
        if (nz < -0.15 && nz > -0.58 && ny > 0.2 && nx > -0.2) c = 11;
        // Moving soft white glossy specular spot
        const dSpec = Math.hypot(nx - sheenX, nz - 0.38);
        if (ny > 0.15 && dSpec < 0.34) c = dSpec < 0.17 ? 13 : 12;
        dot3(p[0], p[1], p[2], c);
      }
    }

    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 8, 14, 16, 22);
    if (s1 > 0.2) {
      const sp = swingPt(-9, 16, -15);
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
return pearlearring_iso;
},
function(){
const crystalbrooch_iso = (() => {
  // 水晶のブローチ　12fps・48コマ（アイソメトリック）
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
    "#0a435c", // 6 crystal deepest
    "#0f7291", // 7 crystal dark
    "#18a9c9", // 8 crystal mid
    "#38dcf5", // 9 crystal bright
    "#99f4ff", // 10 crystal light
    "#e0ffff", // 11 crystal pale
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

  const yaw = -0.35, pitch = 0.62;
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
    const sweep = -26 + ((t + 10) % 48) / 48 * 72;

    // 1. Thick scalloped silver filigree oval bezel frame
    const rx = 25.0, ry = 31.5;
    for (let ix = -30; ix <= 30; ix += 0.52) {
      for (let iy = -36; iy <= 36; iy += 0.52) {
        const ang = Math.atan2(iy / ry, ix / rx);
        const scallop = 1.0 + 0.13 * Math.cos(ang * 12);
        const d = Math.hypot(ix / (rx * scallop), iy / (ry * scallop));
        const dIn = Math.hypot(ix / 17.5, iy / 23.0);
        if (d > 1.0 || dIn < 0.94) continue;
        const p = proj(ix, iy, 1.5);
        const l = -ix / rx * 0.45 - iy / ry * 0.42 + (d > 0.85 ? -0.15 : 0.25);
        let c = l > 0.5 ? 5 : (l > 0.15 ? 4 : (l > -0.2 ? 3 : (l > -0.5 ? 2 : 1)));
        if (Math.abs((ix + iy * 0.72) - sweep) < 3.6) c = 12;
        dot3(p[0], p[1], p[2], c);
        if (d > 0.94) {
          for (let h = 1; h <= 7; h++) {
            const ps = proj(ix, iy, 1.5 - h * 0.95);
            dot3(ps[0], ps[1], ps[2], h > 4 ? 1 : (iy > 0 ? 2 : 3));
          }
        }
      }
    }

    // 2. Raised faceted oval clear-cyan crystal dome mounted in silver prongs
    for (let ix = -18; ix <= 18; ix += 0.45) {
      for (let iy = -24; iy <= 24; iy += 0.45) {
        const d = Math.hypot(ix / 17.5, iy / 23.0);
        if (d > 1.0) continue;
        const step = d > 0.62;
        const z = step ? 2.5 + (1 - d) * 16.0 : 8.6;
        const p = proj(ix, iy, z);
        const seg = Math.floor(((Math.atan2(iy, ix) + Math.PI) / (Math.PI * 2)) * 8);
        let c;
        if (!step) {
          c = ix + iy < -6 ? 11 : (ix + iy < 8 ? 10 : 9);
          if (ix < -4 && iy < -5) c = 12;
        } else {
          const cols = [10, 11, 9, 8, 6, 7, 8, 9];
          c = cols[seg % 8];
        }
        const sd = Math.abs((ix + iy * 0.72) - sweep);
        if (sd < 3.8) c = sd < 1.6 ? 12 : 11;
        dot3(p[0], p[1], p[2], c);
      }
    }

    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 12, 18, 20, 26);
    if (s1 > 0.2) {
      const sp = proj(0, -24, 6.0);
      spark(Math.round(sp[0]), Math.round(sp[1]), Math.round(3 * s1), 12);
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
return crystalbrooch_iso;
},
function(){
const arcanewatch_iso = (() => {
  // 懐中時計型魔具　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#4f2419", // 1 brass deepest
    "#7a3b22", // 2 brass dark
    "#a85a2d", // 3 brass mid
    "#d68846", // 4 brass warm
    "#f5be76", // 5 brass light
    "#ffc523", // 6 gold hand
    "#ffed76", // 7 gold bright
    "#fffbd0", // 8 gold pale
    "#161730", // 9 dial deep
    "#22284f", // 10 dial navy
    "#18a9c9", // 11 rune dark
    "#38dcf5", // 12 rune cyan
    "#99f4ff", // 13 rune bright
    "#e0ffff", // 14 rune pale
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

  const yaw = -0.35, pitch = 0.56;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    const rx = x * cy + y * sy;
    const ry = -x * sy + y * cy;
    return [41 + rx, 46 + ry * sp - z * cp, ry * cp + z * sp];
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

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);

    const R = 21.5;

    // 1. Hinged domed brass upper lid opened backward (-y, tilted ~78 deg upright)
    const lidPitch = 1.28;
    const cl = Math.cos(lidPitch), sl = Math.sin(lidPitch);
    for (let r = 0; r <= R; r += 0.55) {
      const segs = Math.max(12, Math.ceil(r * 6.8));
      for (let ia = 0; ia < segs; ia++) {
        const a = (ia / segs) * Math.PI * 2;
        const lx = Math.cos(a) * r;
        const ly = Math.sin(a) * r - R;
        const dome = -Math.sqrt(Math.max(0, R * R - r * r)) * 0.24;
        // Tilt lid around rear hinge (0, -R, 0)
        const py = -R + ly * cl - dome * sl;
        const pz = 2.0 + -ly * sl + dome * cl;
        const p = proj(lx, py, pz);
        let c;
        if (r > R - 2.6) c = lx < 0 ? 5 : 3;
        else if (r > R - 4.2) c = 2;
        else c = lx < -4 ? 4 : (pz > 22 ? 5 : 3);
        // Subtle etched star compass inside open lid
        if (r > 7 && r < 14 && (Math.abs(Math.sin(a * 4)) < 0.08)) c = 2;
        dot3(p[0], p[1], p[2], c);
      }
    }

    // Top crown stem & bow loop sticking out above hinge
    for (let z = 39; z <= 44; z += 0.7) {
      for (let d = -2.2; d <= 2.2; d += 0.6) {
        const p = proj(d, -R - 10, z);
        dot3(p[0], p[1], p[2], d < 0 ? 5 : 2);
      }
    }

    // 2. Lower thick turned brass pocket watch case
    for (let iz = 0; iz <= 16; iz++) {
      const v = iz / 16;
      const z = -9.5 + v * 11.5;
      const rad = R + Math.sin(v * Math.PI) * 1.4;
      for (let ia = 0; ia < 110; ia++) {
        const a = (ia / 110) * Math.PI * 2;
        const nx = Math.cos(a), ny = Math.sin(a);
        const p = proj(nx * rad, ny * rad, z);
        const l = nx * -0.45 + ny * 0.42;
        dot3(p[0], p[1], p[2], v < 0.2 ? 1 : (l > 0.35 ? 5 : (l > 0 ? 4 : (l > -0.35 ? 3 : 2))));
      }
    }

    // 3. Recessed deep navy watch face with pulsing cyan arcane magic circle
    for (let r = 0; r <= R; r += 0.48) {
      const segs = Math.max(12, Math.ceil(r * 7.2));
      for (let ia = 0; ia < segs; ia++) {
        const a = (ia / segs) * Math.PI * 2;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        const p = proj(x, y, 2.0);
        let c;
        if (r > R - 2.6) {
          c = x < 0 && y < 0 ? 7 : (x < 0 ? 5 : 3);
        } else {
          c = r < 11 ? 10 : 9;
          // Pulsing arcane circle rings + geometric star inside dial
          const ring1 = Math.abs(r - 15.2) < 0.9;
          const ring2 = Math.abs(r - 9.2) < 0.7;
          const star = r > 5 && r < 15 && Math.abs(Math.sin(a * 3)) < 0.08;
          if (ring1 || ring2 || star) {
            c = glow > 0.55 ? 14 : 12;
          }
          // 12 ticking rune hour marks cycling around perimeter
          if (r > 13.0 && r < 16.8 && Math.abs(Math.sin(a * 6)) < 0.14) {
            const idx = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 12);
            c = (idx + Math.floor(t / 4)) % 3 === 0 ? 15 : (glow > 0.5 ? 13 : 11);
          }
        }
        dot3(p[0], p[1], p[2], c);
      }
    }

    // 4. Smoothly rotating thin gold minute & hour hands
    const mAng = -Math.PI / 2 + t * (Math.PI * 2 / 48);
    const hAng = -Math.PI / 6 + t * (Math.PI * 2 / 48) * 0.25;
    for (let s = 0; s <= 15.0; s += 0.45) {
      const p = proj(Math.cos(mAng) * s, Math.sin(mAng) * s, 2.6);
      dot3(p[0], p[1], p[2] + 0.8, s > 10 ? 8 : 7);
    }
    for (let s = 0; s <= 9.5; s += 0.45) {
      const p = proj(Math.cos(hAng) * s, Math.sin(hAng) * s, 2.7);
      dot3(p[0], p[1], p[2] + 0.9, 6);
    }
    const center = proj(0, 0, 2.9);
    dot3(center[0], center[1], center[2] + 1.5, 15);
    dot3(center[0] + 1, center[1], center[2] + 1.5, 8);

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
return arcanewatch_iso;
},
function(){
const guildbadge_iso = (() => {
  // 冒険者バッジ　12fps・48コマ（アイソメトリック）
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
    "#121d4a", // 8 blue deepest
    "#1d3880", // 9 blue dark
    "#2661bf", // 10 blue mid
    "#389cf0", // 11 blue bright
    "#85daff", // 12 blue light
    "#f33743", // 13 star red
    "#ffc7c2", // 14 star hi
    "#505478", // 15 sword dark
    "#abc4e5", // 16 sword silver
    "#fffefb"  // 17 white glint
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
    const yaw = -0.38 + tilt, pitch = 0.62;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    function proj(x, y, z) {
      const rx = x * cy + y * sy;
      const ry = -x * sy + y * cy;
      return [41 + rx, 40 + ry * sp - z * cp, ry * cp + z * sp];
    }

    const sweep = -28 + ((t + 8) % 48) / 48 * 76;

    // 1. Thick beveled heater-shield badge lying slightly angled in 3/4 view
    function halfWAt(v) {
      // v: 0 = flat top, 1 = pointed bottom
      if (v < 0.36) return 24.5;
      return 24.5 * Math.pow(1 - (v - 0.36) / 0.64, 0.78);
    }

    for (let iv = 0; iv <= 110; iv++) {
      const v = iv / 110;
      const y = -26.5 + v * 56.0;
      const hw = halfWAt(v);
      for (let x = -hw; x <= hw; x += 0.5) {
        const nx = x / Math.max(1, hw);
        const rim = Math.abs(nx) > 0.80 || v < 0.09 || v > 0.90;
        const edge = Math.abs(nx) > 0.94 || v < 0.03 || v > 0.96;
        const p = proj(x, y, 3.5);
        let c;
        if (rim) {
          c = x + y < -6 ? 7 : (x + y < 10 ? 5 : (x > 10 ? 3 : 4));
        } else {
          c = x + y < -12 ? 12 : (x + y < 4 ? 11 : (x + y < 18 ? 10 : 9));
        }
        const sd = Math.abs((x + y * 0.72) - sweep);
        if (sd < 4.5) c = sd < 1.8 ? 17 : (rim ? 7 : 12);
        dot3(p[0], p[1], p[2], c);
        if (edge) {
          for (let h = 1; h <= 8; h++) {
            const ps = proj(x, y, 3.5 - h * 0.95);
            dot3(ps[0], ps[1], ps[2], h > 5 ? 1 : (y > 8 ? 2 : 3));
          }
        }
      }
    }

    // 2. Raised relief crossed silver swords with gold crossguards
    for (const sgn of [-1, 1]) {
      for (let u = -14.5; u <= 15.5; u += 0.45) {
        const sx = u * 0.76 * sgn;
        const sy = 5.5 - u * 0.82;
        const isHandle = u < -7.5;
        const w = isHandle ? 1.4 : (u > 11.5 ? (15.5 - u) * 0.55 : 2.1);
        for (let dw = -w; dw <= w; dw += 0.55) {
          const px = sx + dw * 0.72;
          const py = sy + dw * 0.68 * sgn;
          const p = proj(px, py, 5.2);
          let c = isHandle ? 2 : (dw < 0 ? 17 : 16);
          const sd = Math.abs((px + py * 0.72) - sweep);
          if (!isHandle && sd < 4.5) c = 17;
          dot3(p[0], p[1], p[2] + 0.6, c);
        }
      }
      // Gold crossguard
      const gx = -7.2 * 0.76 * sgn, gy = 5.5 - (-7.2) * 0.82;
      for (let q = -5.0; q <= 5.0; q += 0.55) {
        const p = proj(gx + q * 0.72, gy + q * 0.68 * sgn, 5.5);
        dot3(p[0], p[1], p[2] + 0.8, q < 0 ? 6 : 4);
      }
    }

    // 3. Raised crimson 5-point star near top center
    for (let dx = -5.5; dx <= 5.5; dx += 0.45) {
      for (let dy = -5.5; dy <= 5.5; dy += 0.45) {
        const a = Math.atan2(dy, dx) + Math.PI / 2;
        const rStar = 3.2 + 2.4 * Math.cos(a * 5);
        if (Math.hypot(dx, dy) > rStar) continue;
        const p = proj(dx, -13.5 + dy, 5.5);
        dot3(p[0], p[1], p[2] + 1.0, dx + dy < -1.0 ? 14 : 13);
      }
    }

    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 18, 24, 26, 32);
    if (s1 > 0.2) {
      const sp = proj(0, -13.5, 6.2);
      spark(Math.round(sp[0]), Math.round(sp[1]), Math.round(2.5 * s1), 17);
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
return guildbadge_iso;
},
function(){
const goldbracelet_iso = (() => {
  // 黄金の腕輪　12fps・48コマ（アイソメトリック）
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
    "#4d0f24", // 8 gem dark
    "#f33743", // 9 gem bright
    "#ffc7c2", // 10 gem hi
    "#fffefb"  // 11 white glint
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
    const rot = Math.sin(t * Math.PI / 24) * 0.14;
    const yaw = -0.32 + rot, pitch = 0.56;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    function proj(x, y, z) {
      const rx = x * cy + y * sy;
      const ry = -x * sy + y * cy;
      return [41 + rx, 40 + ry * sp - z * cp, ry * cp + z * sp];
    }

    // 1. Wide thick 3D carved rope-twist gold cuff bangle (open hollow ring tilted slightly)
    const R = 25.0;
    for (let ia = 0; ia < 160; ia++) {
      const a = (ia / 160) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let iz = 0; iz <= 28; iz++) {
        const v = iz / 28; // 0 = bottom edge, 1 = top edge
        const z = -10.5 + v * 21.0;
        const border = v < 0.16 || v > 0.84;
        // Rope twist relief ripples diagonally across outer surface
        const rope = border ? 0 : Math.sin(a * 12 + v * 8.2) * 1.15;
        for (let th = -2.2; th <= 2.2; th += 1.1) {
          const rad = R + th + (th > 0 ? rope : 0);
          const p = proj(ca * rad, sa * rad, z);
          const l = ca * -0.45 + sa * 0.4 + (th > 0 ? rope * 0.25 : -0.35);
          let c;
          if (th < 0) c = ca > 0 ? 3 : 2;
          else if (border) c = v > 0.84 && ca < 0.3 ? 7 : (l > 0.2 ? 6 : 4);
          else c = l > 0.65 ? 7 : (l > 0.34 ? 6 : (l > 0.0 ? 5 : (l > -0.3 ? 4 : (l > -0.58 ? 3 : 2))));
          dot3(p[0], p[1], p[2], c);
        }
      }
    }

    // 2. Small bezel-set crimson ruby mounted on front face of bangle
    const ga = Math.PI / 2 - 0.1;
    const gx = Math.cos(ga) * (R + 3.2), gy = Math.sin(ga) * (R + 3.2);
    for (let u = -4.8; u <= 4.8; u += 0.48) {
      for (let v = -5.6; v <= 5.6; v += 0.48) {
        const d2 = (u / 4.6) ** 2 + (v / 5.4) ** 2;
        if (d2 > 1.3) continue;
        const p = proj(gx - Math.sin(ga) * u, gy + Math.cos(ga) * u, v);
        let c;
        if (d2 > 0.92) c = u - v < 0 ? 7 : 2;
        else if (d2 < 0.3 && u < 0 && v > 0) c = 11;
        else if (u < 0 && v > 0) c = 10;
        else if (d2 > 0.68) c = 8;
        else c = 9;
        dot3(p[0], p[1], p[2] + 1.5, c);
      }
    }

    // Sequential sparkles hopping along rope ridges & central ruby
    const spAngs = [Math.PI / 2 - 0.8, Math.PI / 2 - 0.45, ga, Math.PI / 2 + 0.35, Math.PI / 2 + 0.72];
    spAngs.forEach((sa, i) => {
      const k = (t - i * 9 + 48) % 48;
      if (k < 10) {
        const sp = proj(Math.cos(sa) * (R + 3.5), Math.sin(sa) * (R + 3.5), 1.5);
        spark(Math.round(sp[0]), Math.round(sp[1]), Math.round(2.5 * pulse(k, 0, 4, 5, 10)), i === 2 ? 11 : 7);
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
return goldbracelet_iso;
},
function(){
const anklet_iso = (() => {
  // 鈴のアンクレット　12fps・48コマ（アイソメトリック）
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
    "#fffefb"  // 6 white glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const yaw = -0.35, pitch = 0.56;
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

  function drawBell(bx, by, bz, r) {
    // Little top loop hanging from chain
    for (let ia = 0; ia < 18; ia++) {
      const a = (ia / 18) * Math.PI * 2;
      const p = proj(bx + Math.cos(a) * 2.2, by, bz + r + 2.0 + Math.sin(a) * 2.2);
      dot3(p[0], p[1], p[2] + 0.5, Math.sin(a) > 0 ? 5 : 3);
    }
    // Round silver sleigh bell sphere with central ridge & dark chime slit
    for (let lat = -1.45; lat <= 1.45; lat += 0.08) {
      const cl = Math.cos(lat), sl = Math.sin(lat);
      const segs = Math.max(12, Math.ceil(r * cl * 5.8));
      for (let j = 0; j < segs; j++) {
        const lon = (j / segs) * Math.PI * 2;
        const nx = Math.sin(lon) * cl, ny = Math.cos(lon) * cl, nz = sl;
        const ridge = Math.abs(nz) < 0.14 ? 0.65 : 0;
        const p = proj(bx + nx * (r + ridge), by + ny * (r + ridge), bz + nz * r);
        const l = nx * -0.46 + ny * 0.42 + nz * 0.78;
        let c = l > 0.68 ? 6 : (l > 0.36 ? 5 : (l > 0.05 ? 4 : (l > -0.28 ? 3 : 2)));
        // Equatorial crimp seam & bottom chime slit
        if (Math.abs(nz) < 0.10) c = 2;
        if (ny > 0.25 && nz < -0.28 && (Math.abs(nx) < 0.18 || (Math.abs(nz + 0.55) < 0.14 && Math.abs(nx) < 0.52))) c = 1;
        dot3(p[0], p[1], p[2], c);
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
    const sway = Math.sin(t * Math.PI / 24) * 1.6;

    // 1. Delicate oval linked silver anklet chain sloping gracefully in 3/4 view
    const Rx = 27.0, Ry = 21.0;
    const numLinks = 26;
    for (let li = 0; li < numLinks; li++) {
      const a = (li / numLinks) * Math.PI * 2;
      const cx = Math.cos(a) * Rx;
      const cy0 = Math.sin(a) * Ry;
      const cz = 5.0 + Math.sin(a) * -3.5 + sway * (Math.sin(a) > 0 ? 1 : 0.4);
      const orient = (li & 1) === 0;
      for (let k = 0; k < 16; k++) {
        const ka = (k / 16) * Math.PI * 2;
        const dx = Math.cos(ka) * (orient ? 2.6 : 1.5);
        const dy = Math.sin(ka) * (orient ? 1.5 : 2.3);
        const dz = orient ? Math.sin(ka) * 1.1 : Math.cos(ka) * 2.0;
        const p = proj(cx + dx, cy0 + dy, cz + dz);
        dot3(p[0], p[1], p[2], ka < Math.PI ? 5 : (cx < 0 ? 4 : 2));
      }
    }

    // 2. Three plump round silver sleigh bells bouncing in staggered timing along front arc
    const bellAngs = [Math.PI / 2 - 0.56, Math.PI / 2 + 0.02, Math.PI / 2 + 0.60];
    const phases = [0, 8, 16];
    bellAngs.forEach((ba, i) => {
      const hop = Math.abs(Math.sin((t + phases[i]) * Math.PI / 24)) * 3.8;
      const bx = Math.cos(ba) * Rx;
      const by = Math.sin(ba) * Ry;
      const bz = -10.5 + Math.sin(ba) * -3.5 + sway + hop;
      drawBell(bx, by, bz, 7.6);
      if ((t + phases[i] * 2) % 24 < 7) {
        const sp = proj(bx - 2.6, by + 6.5, bz + 3.0);
        spark(Math.round(sp[0]), Math.round(sp[1]), i === 1 ? 2 : 1, 6);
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
return anklet_iso;
},
function(){
const hairpin_iso = (() => {
  // 蝶のかんざし　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#141021", // 1 stick deepest
    "#241c38", // 2 stick dark
    "#594582", // 3 stick lacquer hi
    "#4d0f24", // 4 wing deepest
    "#7a1536", // 5 wing dark
    "#bd1734", // 6 wing mid
    "#f33743", // 7 wing bright
    "#ff7f7d", // 8 wing light
    "#ffc7c2", // 9 wing pale
    "#883b20", // 10 gold dark
    "#ffc523", // 11 gold mid
    "#ffed76", // 12 gold bright
    "#fffbd0", // 13 gold pale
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

  const yaw = -0.35, pitch = 0.44;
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

  function drawTassel(ax, ay, az, len, swing) {
    // Fine gold cord swinging slightly
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const x = ax + Math.sin(swing) * u * len;
      const z = az - Math.cos(swing) * u * len;
      const p = proj(x, ay, z);
      dot3(p[0], p[1], p[2] + 0.5, i % 3 === 0 ? 12 : 11);
    }
    const ex = ax + Math.sin(swing) * len;
    const ez = az - Math.cos(swing) * len;
    // Gold cap bead
    for (let dx = -2.4; dx <= 2.4; dx += 0.6) {
      for (let dz = -2.0; dz <= 2.0; dz += 0.6) {
        if (dx * dx + dz * dz > 5.8) continue;
        const p = proj(ex + dx, ay + 1.0, ez + dz);
        dot3(p[0], p[1], p[2] + 1.0, dx < 0 ? 13 : 11);
      }
    }
    // Fanning golden silk tassel skirt
    for (let j = 0; j <= 16; j++) {
      const u = j / 16;
      const r = 1.9 + u * 2.4;
      const cx = ex + Math.sin(swing * 1.25) * u * 12.0;
      const cz = ez - 2.0 - Math.cos(swing * 1.25) * u * 11.5;
      for (let ia = 0; ia < 24; ia++) {
        const a = (ia / 24) * Math.PI * 2;
        const p = proj(cx + Math.cos(a) * r, ay + Math.sin(a) * r * 0.7, cz);
        const strand = (ia % 4 === 0);
        dot3(p[0], p[1], p[2], strand ? 10 : (Math.cos(a) < 0 ? 13 : 11));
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
    const flap = 0.25 + 0.50 * (0.5 + 0.5 * Math.sin(t * Math.PI / 12));
    const sw1 = Math.sin(t * Math.PI / 24) * 0.20;
    const sw2 = Math.sin(t * Math.PI / 24 - 0.65) * 0.22;

    // 1. Sleek diagonal lacquered black kanzashi pin stick
    for (let i = 0; i <= 110; i++) {
      const u = i / 110;
      const bx = -28 + u * 52;
      const by = -6 + u * 8;
      const bz = -27 + u * 47;
      const r = 1.0 + u * 1.9;
      for (let ia = 0; ia < 20; ia++) {
        const a = (ia / 20) * Math.PI * 2;
        const p = proj(bx + Math.cos(a) * r, by + Math.sin(a) * r * 0.8, bz + Math.sin(a) * r);
        let c = Math.sin(a) > 0.3 ? 3 : (Math.sin(a) > -0.3 ? 2 : 1);
        if (u > 0.72 && u < 0.80) c = 11; // gold collar inlay ring
        dot3(p[0], p[1], p[2], c);
      }
    }

    // 2. Two swaying golden silk tassels dangling beneath butterfly head
    drawTassel(8.0, 2.5, 4.0, 14.0, sw1);
    drawTassel(16.5, 4.5, 3.0, 18.0, sw2);

    // 3. Vivid crimson butterfly ornament mounted at pin head (12, 2, 17)
    const hx = 11.5, hy = 3.0, hz = 16.5;
    // Gold body thorax
    for (let s = -7.0; s <= 7.0; s += 0.5) {
      for (let d = -1.6; d <= 1.6; d += 0.55) {
        const p = proj(hx + d, hy + 1.5, hz + s);
        dot3(p[0], p[1], p[2] + 1.5, d < 0 ? 13 : 11);
      }
    }
    // Flapping forewings & hindwings
    const cw = Math.cos(flap), sw = Math.sin(flap);
    for (const side of [-1, 1]) {
      // Forewing
      for (let iu = 0; iu <= 28; iu++) {
        const u = iu / 28;
        const wSpan = u * 19.5;
        const hHalf = 7.8 * Math.sin(Math.pow(u, 0.55) * Math.PI * 0.92);
        for (let iv = -14; iv <= 14; iv++) {
          const v = iv / 14;
          const lz = 3.5 + u * 6.5 + v * hHalf;
          const lx = side * wSpan * cw;
          const ly = wSpan * sw * 0.9;
          const p = proj(hx + lx, hy + ly, hz + lz);
          let c;
          if (u > 0.78 || Math.abs(v) > 0.8) c = 5;
          else if (Math.abs(u - 0.52) < 0.14 && Math.abs(v - 0.25) < 0.24) c = 9;
          else if (v > 0.2) c = 8;
          else if (side < 0) c = 7;
          else c = 6;
          if (Math.abs(u - 0.5) < 0.05 && Math.abs(v) < 0.6) c = 4;
          dot3(p[0], p[1], p[2] + 1.0, c);
        }
      }
      // Hindwing
      for (let iu = 0; iu <= 22; iu++) {
        const u = iu / 22;
        const wSpan = u * 13.8;
        const hHalf = 6.2 * Math.sin(Math.pow(u, 0.6) * Math.PI);
        for (let iv = -12; iv <= 12; iv++) {
          const v = iv / 12;
          const lz = -6.5 - u * 4.5 + v * hHalf;
          const p = proj(hx + side * wSpan * cw, hy + wSpan * sw * 0.9, hz + lz);
          const c = u > 0.78 ? 4 : (side < 0 && v > 0 ? 7 : 6);
          dot3(p[0], p[1], p[2] + 0.8, c);
        }
      }
    }

    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 8, 13, 15, 20);
    if (s1 > 0.2) {
      const sp = proj(hx, hy + 2.5, hz + 3.5);
      spark(Math.round(sp[0]), Math.round(sp[1]), Math.round(2.5 * s1), 13);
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
return hairpin_iso;
},
function(){
const royalchalice_iso = (() => {
  // 黄金の秘宝杯　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#201729", // 0 outline
    "#4f2419", // 1 gold groove
    "#7a3b22", // 2 gold deep
    "#883b20", // 3 gold shadow
    "#ad531d", // 4 gold dark
    "#d97a12", // 5 gold mid
    "#f79f2a", // 6 gold warm
    "#ffc523", // 7 gold bright
    "#ffed76", // 8 gold light
    "#fffbd0", // 9 gold pale
    "#7a1536", // 10 ruby dark
    "#bd1734", // 11 ruby mid
    "#f33743", // 12 ruby bright
    "#ff7f7d", // 13 ruby light
    "#1d3880", // 14 sapphire dark
    "#2661bf", // 15 sapphire mid
    "#389cf0", // 16 sapphire bright
    "#85daff", // 17 sapphire light
    "#fffefb"  // 18 white glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 0; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Int16Array(N);
  const zbuf = new Float32Array(N);

  const cx = 41, aspect = 0.42;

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

  function goldCol(nx, ny, nz, inside) {
    const l = nx * -0.52 + ny * -0.54 + nz * 0.66;
    if (inside) {
      return l > 0.35 ? 6 : (l > 0.05 ? 5 : (l > -0.25 ? 2 : 1));
    }
    if (l > 0.72) return 9;
    if (l > 0.46) return 8;
    if (l > 0.16) return 7;
    if (l > -0.12) return 6;
    if (l > -0.38) return 5;
    if (l > -0.60) return 4;
    return 3;
  }

  function outerR(y) {
    if (y < 23) return 24.4 - (23 - y) * 0.35;
    if (y < 41) {
      const s = (y - 23) / 18;
      return 23.2 * Math.sqrt(Math.max(0.14, 1 - s * s * 0.88));
    }
    if (y < 45) return 7.4 - (y - 41) * 0.55;
    if (y < 49) return 5.0;
    if (y < 54) {
      const s = (y - 51.5) / 2.5;
      return 5.0 + 3.6 * Math.sqrt(Math.max(0, 1 - s * s));
    }
    if (y < 58) return 5.2 + (y - 54) * 0.85;
    const s = (y - 58) / 8;
    return 8.6 + s * 12.2 + (y > 64 ? 1.4 : 0);
  }

  function drawJewel(a, y, isRuby) {
    const r = outerR(y) + 0.5;
    const gx = cx + Math.cos(a) * r;
    const gy = y + Math.sin(a) * r * aspect;
    const gz = Math.sin(a) * r + 1.5;
    for (let dy = -5.2; dy <= 5.2; dy += 0.45) {
      for (let dx = -4.2; dx <= 4.2; dx += 0.45) {
        const d2 = (dx / 4.0) ** 2 + (dy / 5.0) ** 2;
        if (d2 > 1.38) continue;
        let c;
        if (d2 > 0.94) c = dx + dy < 0 ? 8 : 3;
        else if (dx < -0.6 && dy < -1.0 && d2 < 0.46) c = isRuby ? 13 : 17;
        else if (dx < 0 && dy < 0) c = isRuby ? 12 : 16;
        else if (d2 > 0.66 || dy > 2.0) c = isRuby ? 10 : 14;
        else c = isRuby ? 11 : 15;
        dot3(gx + dx, gy + dy, gz + (1 - d2), c);
      }
    }
  }

  function spark(x, y, r, c) {
    for (let i = -r; i <= r; i++) {
      dot3(x + i, y, 80, c);
      dot3(x, y + i, 80, c);
    }
  }

  return function(frame = 0) {
    ink.fill(-1);
    zbuf.fill(-1e9);
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const rimGleam = -1.4 + ((t + 10) % 48) / 48 * 2.8;

    // 1. Hollow empty interior of ornate royal chalice
    for (let y = 20; y <= 39; y += 0.5) {
      const r = Math.max(0, outerR(y) - 2.3);
      const segs = Math.max(12, Math.ceil(r * 7));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        dot3(cx + ca * r, y + sa * r * aspect, sa * r * 0.85 - 2.5, goldCol(-ca, -0.35, -sa, true));
      }
    }
    for (let r = 0; r <= 7.5; r += 0.6) {
      for (let j = 0; j < Math.max(6, Math.ceil(r * 6)); j++) {
        const a = (j / Math.max(6, Math.ceil(r * 6))) * Math.PI * 2;
        dot3(cx + Math.cos(a) * r, 38.5 + Math.sin(a) * r * aspect, Math.sin(a) * r * 0.85 - 2.0, 1);
      }
    }

    // 2. Sculpted outer golden cup, engraved bands, stem knop & wide stepped foot
    for (let y = 20; y <= 66; y += 0.45) {
      const r = outerR(y);
      const segs = Math.max(16, Math.ceil(r * 8));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (sa < -0.15 && y > 24) continue;
        const px = cx + ca * r;
        const py = y + sa * r * aspect;
        const pz = sa * r;
        const ny = (y >= 23 && y < 41) ? (y - 23) / 26 : (y >= 58 ? -0.42 : 0);
        let c = goldCol(ca, ny, sa, false);
        // Dark carved relief bands encircling upper bowl & wide foot
        if ((y > 26.0 && y < 27.5) || (y > 60.5 && y < 62.0)) c = 1;
        if (y < 22.5 && sa > 0) c = ca < 0.2 ? 9 : 8;
        if (Math.abs(Math.atan2(sa, ca) - (Math.PI / 2 + rimGleam * 0.72)) < 0.16 && sa > 0 && y < 26) c = 18;
        dot3(px, py, pz, c);
      }
    }

    // Thick rolled top golden rim ring
    for (let r = outerR(20) - 2.3; r <= outerR(20) + 0.5; r += 0.5) {
      const segs = Math.max(24, Math.ceil(r * 8));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        let c = sa > 0 ? (ca < 0.2 ? 9 : 8) : (ca < -0.3 ? 8 : 7);
        if (Math.abs(Math.atan2(sa, ca) - (Math.PI / 2 + rimGleam * 0.65)) < 0.16 && sa > 0) c = 18;
        dot3(cx + ca * r, 20 + sa * r * aspect, sa * r + 0.9, c);
      }
    }

    // 3. Three bezel-set jewels wrapping across front cup belly: blue - red - blue!
    drawJewel(Math.PI / 2 - 0.62, 33.0, false);
    drawJewel(Math.PI / 2, 33.5, true);
    drawJewel(Math.PI / 2 + 0.62, 33.0, false);

    // Subtle sparkle on ruby corner & rim (keeps ruby clearly visible!)
    const s1 = t < 8 ? pulse((t + 4) % 48, 0, 4, 5, 12) : pulse(t, 10, 16, 18, 26);
    if (s1 > 0.2) spark(cx - 3, 40, Math.round(2.5 * s1), 18);
    if (t >= 28 && t < 40) spark(cx - 17, 24, Math.round(2 * pulse(t, 28, 33, 34, 40)), 9);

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
return royalchalice_iso;
}
]);
