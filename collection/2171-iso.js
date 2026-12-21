window.pixelBatch("2171-iso",[
function(){
const beluga_iso = (() => {
  // シロイルカ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1c2236", d: "#7694b6", s: "#9ebcda",
    M: "#c8def0", L: "#e8f4fc", W: "#fffffc",
    m: "#a4b2c6", P: "#f4ced4", G: "#ffffff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(x, y, z) {
    return [41 + x * 0.92 - y * 0.44, 48 + x * 0.16 + y * 0.40 - z * 0.92];
  }
  function put(c, x, y, z, depth) {
    const [sx, sy] = toIso(x, y, z);
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function shade(ny, nz, isMelon) {
    if (nz > 0.56) return "W";
    if (nz > 0.22) return isMelon ? "W" : "L";
    if (nz > -0.15) return ny > 0.1 ? "L" : "M";
    if (nz > -0.52) return ny > 0 ? "M" : "s";
    return "d";
  }
  // Fast billboarded 3D sphere sweep (<1.1ms/frame, zero gaps!)
  function cap3d(x0, y0, z0, x1, y1, z1, r0, r1, colFn) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(5, Math.ceil(len * 0.85));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u, cz = z0 + (z1 - z0) * u;
      const r = r0 + (r1 - r0) * u;
      const [sx0, sy0] = toIso(cx, cy, cz);
      const ri = Math.ceil(r + 0.5);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r * r) continue;
          const dzN = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          // Approximate surface normal in world space
          const nx = dx / r * 0.7 - dzN * 0.1;
          const ny = dzN * 0.75 + dy / r * 0.25;
          const nz = -dy / r * 0.82 + dzN * 0.35;
          const xi = Math.round(sx0 + dx), yi = Math.round(sy0 + dy);
          if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) continue;
          const depth = cy * 1.15 + cx * 0.22 + cz * 0.18 + dzN * r * 0.7;
          const idx = yi * size + xi;
          if (depth >= zbuf[idx]) { zbuf[idx] = depth; ink[idx] = colFn(u, nx, ny, nz); }
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const tailBeat = Math.sin(phase) * 7.2;
    const midWave = Math.sin(phase - 0.7) * 2.2;
    const smile = 0.5 + 0.5 * Math.sin(phase - 0.3);
    const bob = Math.sin(phase + 0.4) * 1.1;
    const blink = (t >= 34 && t <= 37);

    const fSwing = Math.sin(phase + 0.9) * 2.0;
    cap3d(5, -7, 3 + bob, -1, -15, -2 + bob - fSwing * 0.35, 3.8, 1.9, (u, nx, ny, nz) => nz > 0.2 ? "M" : "d");

    const tx = -26, tz = 4 + tailBeat + bob;
    cap3d(tx, 0, tz, tx - 8, 10, tz + 1.5, 3.0, 1.6, (u, nx, ny, nz) => nz > 0.3 ? "W" : nz > -0.2 ? "L" : "s");
    cap3d(tx, 0, tz, tx - 8, -10, tz + 1.5, 3.0, 1.6, (u, nx, ny, nz) => nz > 0.3 ? "L" : nz > -0.2 ? "M" : "d");

    const spine = [
      [-26, 0, 4 + tailBeat + bob, 2.5],
      [-18, 0, 6 + tailBeat * 0.55 + midWave * 0.4 + bob, 4.5],
      [-9, 0, 8 + midWave * 0.7 + bob, 7.6],
      [2, 0, 9.5 + bob, 10.2],
      [11, 0, 10.0 + bob, 10.8]
    ];
    for (let s = 0; s < spine.length - 1; s++) {
      const a = spine[s], b = spine[s + 1];
      cap3d(a[0], a[1], a[2], b[0], b[1], b[2], a[3], b[3], (u, nx, ny, nz) => shade(ny, nz, false));
    }

    cap3d(13, 0, 11 + bob, 17, 0, 11 + bob, 10.0, 9.2, (u, nx, ny, nz) => shade(ny, nz, nz > 0.2 && nx > -0.2));
    cap3d(19, 0, 6.2 + bob, 26.5, 0, 5.2 + bob, 4.6, 2.8, (u, nx, ny, nz) => shade(ny, nz, false));
    cap3d(6, 7.5, 3.5 + bob, -2, 16.5, -2.5 + bob + fSwing * 0.5, 4.2, 2.0, (u, nx, ny, nz) => nz > 0.35 ? "W" : nz > 0 ? "L" : nz > -0.45 ? "M" : "d");

    for (let k = -4; k <= 4; k++) put("s", 10 + Math.sin(k * 0.4), 9.6, 8 + k + bob, 22);

    const ml = smile > 0.5 ? 1 : 0;
    put("K", 26, 2.5, 5.0 + bob, 32);
    put("K", 24.5, 3.8, 4.8 + bob, 32);
    put("K", 22.8, 4.6, 5.0 + bob + ml * 0.9, 32);
    put("m", 21.0, 5.2, 5.5 + bob + ml, 32);

    put("P", 18.0, 7.6, 5.5 + bob, 32);
    put("P", 19.2, 7.0, 5.5 + bob, 32);

    const ex = 20.0, ey = 7.4, ez = 10.6 + bob;
    if (blink) {
      put("K", ex - 1, ey + 0.5, ez - 0.5, 35); put("K", ex, ey + 0.5, ez - 0.5, 35); put("K", ex + 1, ey + 0.5, ez - 0.5, 35);
    } else {
      put("G", ex - 0.4, ey + 0.6, ez + 0.6, 36); put("K", ex + 0.6, ey + 0.6, ez + 0.6, 36);
      put("K", ex - 0.4, ey + 0.6, ez - 0.4, 36); put("K", ex + 0.6, ey + 0.6, ez - 0.4, 36);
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
return beluga_iso;
},
function(){
const aardvark_iso = (() => {
  // ツチブタ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#221818", d: "#483630", s: "#6c5248", M: "#947464",
    L: "#b69682", H: "#d6baa4",
    p: "#9a5e58", P: "#ce8a82", R: "#f0b8ae",
    C: "#ded4c2", G: "#ffffff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(x, y, z) {
    return [41 + x * 0.90 - y * 0.44, 57 + x * 0.16 + y * 0.40 - z * 0.93];
  }
  function put(c, x, y, z, depth) {
    const [sx, sy] = toIso(x, y, z);
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  // Fast billboarded 3D sphere sweep (<0.9ms/frame, solid paws/legs with zero holes!)
  function cap3d(x0, y0, z0, x1, y1, z1, r0, r1, colFn, dBias = 0) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(5, Math.ceil(len * 0.95));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u, cz = z0 + (z1 - z0) * u;
      const r = r0 + (r1 - r0) * u;
      const [sx0, sy0] = toIso(cx, cy, cz);
      const ri = Math.ceil(r + 0.4);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r * r) continue;
          const dzN = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const nx = dx / r * 0.7;
          const ny = dzN * 0.75 + dy / r * 0.25;
          const nz = -dy / r * 0.85 + dzN * 0.35;
          const xi = Math.round(sx0 + dx), yi = Math.round(sy0 + dy);
          if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) continue;
          const depth = cy * 1.2 + cx * 0.2 + cz * 0.14 + dzN * r * 0.55 + dBias;
          const idx = yi * size + xi;
          if (depth >= zbuf[idx]) { zbuf[idx] = depth; ink[idx] = colFn(u, nx, ny, nz); }
        }
      }
    }
  }
  function furShade(ny, nz) {
    return nz > 0.56 ? "H" : nz > 0.22 ? "L" : nz > -0.18 ? (ny > 0 ? "M" : "s") : nz > -0.52 ? "s" : "d";
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const breathe = Math.sin(phase) * 0.9;
    const sniff = pulse(t, 6, 16, 26, 38);
    const twitch = pulse(t, 18, 22, 24, 29);
    const tailWag = Math.sin(phase) * 1.8;

    cap3d(-10, -5.5, 13, -11, -5.5, -1, 3.0, 2.1, (u, nx, ny, nz) => u > 0.55 || nz < -0.2 ? "d" : "s", -2);
    cap3d(7, -5.5, 13, 8, -5.5, -1, 2.8, 2.0, (u, nx, ny, nz) => u > 0.55 || nz < -0.2 ? "d" : "s", -2);
    put("C", -9.5, -5.0, -1, 4); put("C", 9.5, -5.0, -1, 4);

    cap3d(-13, 0, 14 + breathe * 0.3, -29, tailWag, 1.0, 5.2, 1.5, (u, nx, ny, nz) => furShade(ny, nz), -1);

    const back = [
      [-12, 0, 15 + breathe * 0.4, 7.6], [-5, 0, 20 + breathe * 0.7, 10.6],
      [4, 0, 19 + breathe * 0.7, 9.6], [11, 0, 16 + breathe * 0.4, 7.2]
    ];
    for (let s = 0; s < back.length - 1; s++) {
      const a = back[s], b = back[s + 1];
      cap3d(a[0], a[1], a[2], b[0], b[1], b[2], a[3], b[3], (u, nx, ny, nz) => furShade(ny, nz));
    }

    cap3d(-9, 6.2, 13.5 + breathe * 0.3, -11.5, 6.5, 6.5, 4.1, 2.8, (u, nx, ny, nz) => furShade(ny, nz), 3);
    cap3d(-11.5, 6.5, 6.5, -11, 6.5, -1.5, 2.7, 2.1, (u, nx, ny, nz) => ny > 0.2 ? "M" : "s", 3);
    cap3d(6.5, 5.8, 13.5 + breathe * 0.3, 8, 6.0, -1.5, 3.3, 2.1, (u, nx, ny, nz) => furShade(ny, nz), 3);
    put("C", -9.5, 7.2, -1.5, 22); put("C", -8.0, 6.8, -2.0, 22);
    put("C", 9.6, 6.6, -1.5, 22); put("C", 11.2, 6.2, -2.0, 22);

    const headDrop = sniff * 3.8;
    const hx = 14.5, hz = 19.5 + breathe * 0.3 - headDrop * 0.4;
    cap3d(9.5, 0, 16.5 + breathe * 0.3, hx, 0, hz, 6.0, 5.2, (u, nx, ny, nz) => furShade(ny, nz), 1);
    cap3d(hx - 2, -3.5, hz + 3.5, hx - 7.5, -5.5, hz + 18.5, 3.0, 1.4, (u, nx, ny) => ny > 0.2 && u > 0.2 && u < 0.85 ? "p" : "s", -1);

    const sAng = 0.25 + sniff * 0.38;
    const tipX = hx + Math.cos(sAng) * 14.8, tipZ = hz - Math.sin(sAng) * 14.8;
    cap3d(hx + 1, 0, hz - 0.5, tipX, 0, tipZ, 4.2, 2.6, (u, nx, ny, nz) => u > 0.82 ? (nz > 0.15 ? "R" : nz < -0.35 ? "p" : "P") : furShade(ny, nz), 2);
    put("p", tipX + 1.5, 0.5, tipZ - 0.3, 24); put("R", tipX + 1.0, 0.8, tipZ + 1.0, 24); put("K", tipX + 0.5, 1.6, tipZ - 0.6, 24);

    const earTilt = -0.38 + twitch * 0.42;
    cap3d(hx - 2.2, 3.8, hz + 3.5, hx - 2.2 + Math.sin(earTilt) * 14, 5.2, hz + 3.5 + Math.cos(earTilt) * 15, 3.3, 1.6, (u, nx, ny, nz) => (nx > 0.15 && u > 0.2 && u < 0.86) ? (u > 0.55 ? "R" : "P") : (nz > 0.2 ? "H" : "M"), 4);

    put("G", hx + 1.5, 4.6, hz + 1.2, 28); put("K", hx + 2.5, 4.6, hz + 1.2, 28);
    put("K", hx + 1.5, 4.6, hz + 0.2, 28); put("K", hx + 2.5, 4.6, hz + 0.2, 28);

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
return aardvark_iso;
},
function(){
const palmcivet_iso = (() => {
  // ハクビシン　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#18121a", d: "#483c34", s: "#6c5c4e", M: "#92806c",
    L: "#b4a28a", H: "#d4c4ac",
    c: "#26202a", C: "#3c3442", G: "#625866",
    w: "#d6dae2", W: "#fffffa", P: "#c27278"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(x, y, z) {
    return [41 + x * 0.92 - y * 0.44, 59 + x * 0.16 + y * 0.40 - z * 0.93];
  }
  function put(c, x, y, z, depth) {
    const [sx, sy] = toIso(x, y, z);
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function cap3d(x0, y0, z0, x1, y1, z1, r0, r1, colFn, dBias = 0) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(8, Math.ceil(len * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u, cz = z0 + (z1 - z0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 > r * r || (r > 1.5 && d2 < (r - 1.4) * (r - 1.4))) continue;
            put(colFn(u, dx / r, dy / r, dz / r), cx + dx, cy + dy, cz + dz, (cy + dy) * 1.2 + (cx + dx) * 0.2 + (cz + dz) * 0.15 + dBias);
          }
        }
      }
    }
  }
  function fur(nz) { return nz > 0.56 ? "H" : nz > 0.2 ? "L" : nz > -0.2 ? "M" : nz > -0.55 ? "s" : "d"; }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.sin(phase) * 0.9;
    const blink = (t >= 30 && t <= 33);

    // 1. Long sleek charcoal-black tail curving gracefully up-left & swaying in 3D
    let px = -12, py = 0, pz = 14;
    for (let i = 1; i <= 22; i++) {
      const u = i / 22;
      const tx = -12 - u * 18.5 + Math.sin(u * Math.PI * 1.4 - phase) * (2.5 * u);
      const ty = Math.cos(u * Math.PI * 1.2 - phase) * (3.2 * u);
      const tz = 14 + u * 20.5 + Math.sin(u * Math.PI * 1.5 - phase) * (2.6 * u);
      const r = 3.3 * (1 - u * 0.5) + 0.5;
      cap3d(px, py, pz, tx, ty, tz, r, r, (s, nx, ny, nz) => nz > 0.35 ? "G" : nz < -0.35 ? "c" : "C", -0.5);
      px = tx; py = ty; pz = tz;
    }

    // 2. Far slim agile legs
    cap3d(-8, -4.0, 12, -8, -4.0, -2, 2.2, 1.4, (u) => u > 0.55 ? "c" : "s", -1);
    cap3d(8, -4.0, 12, 9, -4.0, -2, 2.2, 1.4, (u) => u > 0.55 ? "c" : "s", -1);

    // 3. Sleek elongated gray-brown torso
    const spine = [
      [-11, 0, 14, 5.2], [-3, 0, 16, 6.2], [5, 0, 15.8, 5.9], [12, 0, 16.5, 5.4]
    ];
    for (let s = 0; s < spine.length - 1; s++) {
      const a = spine[s], b = spine[s + 1];
      cap3d(a[0], a[1], a[2], b[0], b[1], b[2], a[3], b[3], (u, nx, ny, nz) => fur(nz));
    }

    // 4. Near slim legs tapering to dark paws
    cap3d(-8.5, 4.2, 12.5, -9, 4.5, -2.5, 2.5, 1.6, (u, nx, ny, nz) => u > 0.58 ? (nz > 0.1 ? "C" : "c") : fur(nz), 2);
    cap3d(7.5, 4.2, 12.5, 8.5, 4.5, -2.5, 2.4, 1.6, (u, nx, ny, nz) => u > 0.58 ? (nz > 0.1 ? "C" : "c") : fur(nz), 2);
    put("c", -7.5, 4.8, -2.5, 15); put("c", 10.0, 4.8, -2.5, 15);

    // 5. Masked charcoal head facing 3/4 right + neck
    const hx = 17.5, hz = 22.8 + bob;
    cap3d(11.5, 0, 17, hx - 2, 0, hz - 1, 4.6, 3.8, (u, nx, ny, nz) => fur(nz), 1);
    // Rounded ears with crisp white rims
    cap3d(hx - 2.5, -3.5, hz + 4.0, hx - 3.5, -4.5, hz + 8.5, 2.3, 1.4, (u, nx) => nx > 0.2 ? "w" : "c", 0);
    cap3d(hx - 2.0, 3.8, hz + 4.0, hx - 2.8, 4.8, hz + 8.5, 2.4, 1.4, (u, nx) => nx > 0.2 ? "W" : "C", 3);

    cap3d(hx - 1.5, 0, hz, hx + 1.5, 0, hz, 5.8, 5.2, (u, nx, ny, nz) => {
      if (ny > 0.35 && nz < -0.15 && nx < 0.2) return nz < -0.5 ? "w" : "W"; // white cheek patch
      return nz > 0.38 ? "G" : nz > -0.1 ? "C" : "c";
    }, 2);
    // Tapered dark muzzle
    cap3d(hx + 3.5, 0, hz - 0.8, hx + 10.5, 0, hz - 2.2, 3.2, 1.7, (u, nx, ny, nz) => nz > 0.2 ? "C" : "c", 2);

    // Iconic bright white central forehead-to-nose stripe ("hakubishin")!
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      const sx = hx - 1 + u * 11.2;
      const sz = hz + 5.2 * (1 - u * 0.9) - (u > 0.45 ? (u - 0.45) * 3.8 : 0);
      put("W", sx, 1.4, sz, 24);
      put("W", sx, 0.3, sz + 0.5, 24);
    }
    // Tiny pink-brown nose tip & eye
    put("P", hx + 10.8, 0.4, hz - 2.2, 26);
    put("P", hx + 10.8, 1.2, hz - 2.2, 26);

    const ex = hx + 3.2, ey = 4.6, ez = hz + 0.4;
    if (blink) {
      put("K", ex - 0.5, ey, ez - 0.5, 26); put("K", ex + 0.5, ey, ez - 0.5, 26);
    } else {
      put("W", ex - 0.3, ey, ez + 0.5, 26); put("K", ex + 0.6, ey, ez + 0.5, 26);
      put("K", ex - 0.3, ey, ez - 0.4, 26); put("K", ex + 0.6, ey, ez - 0.4, 26);
    }

    // 1px dark chromatic outline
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
return palmcivet_iso;
},
function(){
const magpie_iso = (() => {
  // カササギ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#141622", b: "#1c2236", B: "#2e3a58", L: "#4c628a",
    w: "#b0bed2", W: "#dce5f0", Q: "#fffef8",
    t: "#143e4a", T: "#1c6c72", M: "#2ca298", G: "#62d6c2",
    l: "#363844", E: "#ffffff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(x, y, z) {
    return [44 + x * 0.92 - y * 0.44, 58 + x * 0.16 + y * 0.40 - z * 0.92];
  }
  function put(c, x, y, z, depth) {
    const [sx, sy] = toIso(x, y, z);
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function cap3d(x0, y0, z0, x1, y1, z1, r0, r1, colFn, dBias = 0) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(8, Math.ceil(len * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u, cz = z0 + (z1 - z0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 > r * r || (r > 1.5 && d2 < (r - 1.4) * (r - 1.4))) continue;
            put(colFn(u, dx / r, dy / r, dz / r), cx + dx, cy + dy, cz + dz, (cy + dy) * 1.2 + (cx + dx) * 0.2 + (cz + dz) * 0.14 + dBias);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const tailAng = 0.28 + Math.sin(phase) * 0.22;
    const headTilt = pulse(t, 12, 20, 28, 36);
    const bob = Math.sin(phase) * 0.7;

    // 1. Long graduated iridescent teal stepped tail feathers sweeping back-down-left
    const feathers = [[31, 0, 2.7, 1.4], [24, 0.2, 2.4, 1.3], [18, 0.36, 2.1, 1.2]];
    for (let f = 2; f >= 0; f--) {
      const [len, off, r0, r1] = feathers[f];
      const ang = tailAng - off;
      const tx = -9 - Math.cos(ang) * len;
      const tz = 15 + Math.sin(ang) * len * 0.68 - f * 2.5 + bob;
      cap3d(-9, -f * 0.4, 15 + bob, tx, 0, tz, r0, r1, (u, nx, ny, nz) => {
        if (u > 0.85) return "b";
        if (nz > 0.35) return u > 0.3 ? "G" : "M";
        if (nz < -0.35) return "t";
        return u > 0.4 ? "M" : "T";
      }, -1);
    }

    // 2. Two slender dark legs & splayed toes (3D separated, solid!)
    cap3d(2, -3.5, 12, 2, -3.5, -2.5, 1.35, 1.15, () => "b", -1);
    cap3d(2, 3.5, 12, 2, 3.5, -2.5, 1.35, 1.15, () => "l", 2);
    for (const fy of [-3.5, 3.5]) {
      put("b", 0, fy, -2.5, fy > 0 ? 15 : 0);
      put("b", 4, fy, -2.5, fy > 0 ? 15 : 0);
      put("b", 3, fy + 1.5, -2.5, fy > 0 ? 15 : 0);
    }

    // 3. Plump oval body: jet black upper breast/back/rump, crisp white belly
    cap3d(-6, 0, 17 + bob, 4, 0, 19 + bob, 8.2, 9.5, (u, nx, ny, nz) => {
      const isBlack = nz > 0.25 || (u > 0.62 && nz > -0.1) || u < 0.14;
      if (isBlack) return nz > 0.55 ? "B" : "b";
      return nz < -0.45 ? "w" : (u > 0.35 && nz < 0.1) ? "Q" : "W";
    }, 0);

    // 4. Far wing peek + crisp near white shoulder patch sweeping into iridescent teal wing
    cap3d(3, -7.2, 21 + bob, -7, -6.5, 17 + bob, 3.6, 2.2, (u, nx, ny, nz) => u < 0.35 ? "W" : u > 0.82 ? "b" : "T", -1);
    cap3d(3, 7.2, 21.5 + bob, -9, 6.8, 17.5 + bob, 4.3, 2.5, (u, nx, ny, nz) => {
      if (u < 0.36) return nz < -0.35 ? "w" : "Q";
      if (u > 0.82) return "b";
      if (nz > 0.32) return "G";
      if (nz < -0.35) return "t";
      return u < 0.64 ? "M" : "T";
    }, 3);

    // 5. Glossy jet blue-black head tilting inquisitively
    const hx = 9.5 + headTilt * 1.1, hz = 31.0 + headTilt * 1.2 + bob;
    cap3d(4, 0, 23 + bob, hx - 1, 0, hz - 2, 5.2, 4.6, (u, nx, ny, nz) => ny > 0.2 ? "B" : "b", 1);
    cap3d(hx - 1, 0, hz, hx + 1.5, 0, hz, 5.8, 5.2, (u, nx, ny, nz) => nz > 0.45 ? "L" : nz > 0 ? "B" : "b", 2);

    // Sleek straight pointed bill
    cap3d(hx + 5.5, 0, hz - 0.5, hx + 13.0, 0, hz - 1.5 + headTilt * 1.3, 2.2, 0.7, (u, nx, ny, nz) => nz > 0.2 ? "L" : "b", 2);

    // Alert dark eye with crisp white glint
    put("E", hx + 2.5, 4.8, hz + 0.6, 25);
    put("K", hx + 3.5, 4.8, hz + 0.6, 25);
    put("K", hx + 2.5, 4.8, hz - 0.4, 25);
    put("K", hx + 3.5, 4.8, hz - 0.4, 25);

    // 1px dark chromatic outline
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
return magpie_iso;
},
function(){
const canary_iso = (() => {
  // カナリア　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#281a14", d: "#a46c16", D: "#d69c1c", Y: "#f4c62c",
    L: "#ffe45c", C: "#fff8ac",
    w: "#b88c20", W: "#e2ba38",
    p: "#b07052", P: "#e0a076", R: "#fcd4ae",
    M: "#923636", E: "#ffffff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(x, y, z) {
    return [44 + x * 1.24 - y * 0.58, 67 + x * 0.22 + y * 0.52 - z * 1.24];
  }
  function put(c, x, y, z, depth) {
    const [sx, sy] = toIso(x, y, z);
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function cap3d(x0, y0, z0, x1, y1, z1, r0, r1, colFn, dBias = 0) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(8, Math.ceil(len * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u, cz = z0 + (z1 - z0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 > r * r || (r > 1.5 && d2 < (r - 1.4) * (r - 1.4))) continue;
            put(colFn(u, dx / r, dy / r, dz / r), cx + dx, cy + dy, cz + dz, (cy + dy) * 1.2 + (cx + dx) * 0.2 + (cz + dz) * 0.14 + dBias);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const chirp = Math.max(pulse(t, 6, 10, 12, 17), pulse(t, 22, 26, 29, 35));
    const puff = chirp * 2.4 + Math.max(0, Math.sin(phase)) * 0.5;
    const headLift = chirp * 1.5;
    const tailDip = chirp * 2.4 + Math.sin(phase) * 0.9;

    // 1. Slender perched pale-peach legs & delicate toes (solid, no perch/notes)
    cap3d(0, -3.5, 12, 0, -3.5, 0, 1.25, 1.05, () => "p", -1);
    cap3d(0, 3.5, 12, 0, 3.5, 0, 1.25, 1.05, () => "P", 2);
    for (const fy of [-3.5, 3.5]) {
      put("p", -1.8, fy, 0, fy > 0 ? 15 : 0);
      put("P", 2.0, fy, 0, fy > 0 ? 15 : 0);
      put("p", 1.2, fy + 1.4, 0, fy > 0 ? 15 : 0);
    }

    // 2. Slender canary tail extending down-left
    cap3d(-7, 0, 16, -24, 0, 8 - tailDip, 3.6, 1.4, (u, nx, ny, nz) => u > 0.74 ? "d" : nz > 0.35 ? "L" : nz < -0.3 ? "D" : "Y", -1);

    // 3. Plump round yellow body (chest puffs boldly forward when chirping!)
    cap3d(-3, 0, 19, 3.5 + puff * 0.7, 0, 21.5, 10.6, 11.4 + puff * 0.45, (u, nx, ny, nz) => {
      if (nz > 0.55) return "L";
      if (nx > 0.32 && nz > -0.25 && nz < 0.35) return "C";
      if (nz < -0.55) return "d";
      if (nz < -0.18) return "D";
      return "Y";
    }, 0);

    // 4. Folded olive-gold wings on both flanks
    cap3d(0, -9.5, 22, -13, -7.8, 16, 4.4, 1.8, (u, nx, ny, nz) => nz > 0.2 ? "W" : "w", -1);
    cap3d(1, 9.8, 22.5, -13, 8.2, 16.5, 4.8, 2.0, (u, nx, ny, nz) => nz > 0.35 ? "L" : nz < -0.4 ? "d" : u > 0.6 ? "w" : "W", 3);

    // 5. Sweet rounded yellow head facing 3/4 right
    const hx = 6.5, hz = 34.5 + headLift;
    cap3d(3, 0, 27, hx - 1, 0, hz - 2, 6.2, 6.0, (u, nx, ny, nz) => nx > 0.25 ? "C" : "Y", 1);
    cap3d(hx - 1, 0, hz, hx + 1, 0, hz, 7.6, 7.2, (u, nx, ny, nz) => {
      if (nz > 0.52) return "L";
      if (nx > 0.3 && nz > -0.1) return "C";
      if (nz < -0.48) return "D";
      return "Y";
    }, 2);

    // 6. Petite conical beak opening & closing twice
    const open = chirp > 0.3 ? (chirp > 0.7 ? 2.5 : 1.4) : 0;
    cap3d(hx + 6.5, 0, hz + 0.3, hx + 12.2, 0, hz + 0.5 + open * 0.7, 2.0, 0.6, (u) => u < 0.65 ? "R" : "P", 3);
    if (open > 0.5) {
      put("M", hx + 8.0, 0.6, hz - 0.6, 20);
      put("M", hx + 9.2, 0.6, hz - 0.6, 20);
    }
    cap3d(hx + 6.5, 0, hz - 0.8, hx + 11.4, 0, hz - 1.2 - open * 0.8, 1.7, 0.5, () => "p", 3);

    // Crisp glossy eye
    put("E", hx + 3.0, 6.2, hz + 1.8, 26);
    put("K", hx + 4.0, 6.2, hz + 1.8, 26);
    put("K", hx + 3.0, 6.2, hz + 0.8, 26);
    put("K", hx + 4.0, 6.2, hz + 0.8, 26);

    // 1px dark chromatic outline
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
return canary_iso;
},
function(){
const arowana_iso = (() => {
  // アロワナ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#241618",
    g: "#7a4412", G: "#b0721c", M: "#e0a62c", L: "#f8d252", H: "#fff2a2", W: "#fffeda",
    r: "#802016", R: "#b6361e", O: "#e4602c", T: "#fc9852",
    B: "#eedaa8", m: "#621c1e", E: "#ffffff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(x, y, z) {
    return [41 + x * 0.92 - y * 0.44, 44 + x * 0.16 + y * 0.40 - z * 0.92];
  }
  function put(c, x, y, z, depth) {
    const [sx, sy] = toIso(x, y, z);
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jawOpen = pulse(t, 12, 20, 26, 36);
    const sheenX = -20 + (t / N) * 44;

    // 1. Long undulating reddish-orange dorsal & anal fins extending toward tail
    for (let x = -22; x <= -2; x += 0.7) {
      const u = (x + 22) / 20;
      const swayY = Math.sin(phase * 2 - x * 0.28) * (1.8 * (1 - u * 0.45));
      const spineY = Math.sin(phase - x * 0.14) * (1.6 * (1 - u));
      const dH = (1 - u * 0.35) * 6.5;
      for (let k = 0; k <= dH; k += 0.7) {
        const c = k > dH - 1.4 ? "T" : (Math.round(x) % 3 === 0 ? "r" : k > 2.8 ? "O" : "R");
        put(c, x, spineY + swayY * (k / dH), 7.2 + k, spineY + k * 0.1 - 1);
      }
      const aH = (1 - Math.abs(u - 0.35) * 0.55) * 7.2;
      for (let k = 0; k <= aH; k += 0.7) {
        const c = k > aH - 1.4 ? "T" : (Math.round(x) % 3 === 0 ? "r" : k > 3.0 ? "O" : "R");
        put(c, x, spineY + swayY * (k / aH), -7.2 - k, spineY - k * 0.1 - 1);
      }
    }

    // 2. Broad rounded reddish-gold fan tail fin
    const tSw = Math.sin(phase - -22 * 0.14) * 1.6;
    for (let u = 0; u <= 1.0; u += 0.06) {
      const tx = -22 - u * 11;
      const wave = Math.sin(phase * 2 + u * 2.2) * (2.6 * u);
      const hh = 4.5 + u * 6.5;
      for (let dz = -hh; dz <= hh; dz += 0.7) {
        if (Math.hypot(u, dz / (hh + 0.8)) > 1.0) continue;
        const ray = Math.sin(dz * 1.6) > 0.65;
        let c = u > 0.78 ? "T" : ray ? "r" : u > 0.4 ? "O" : "R";
        if (u < 0.28 && Math.abs(dz) < 3.0) c = "M";
        put(c, tx, tSw + wave, dz, tSw + wave - 1);
      }
    }

    // 3. Regal 3D laterally-compressed golden armored torso with large crescent scales
    for (let x = -22; x <= 20; x += 0.65) {
      const u = (x + 22) / 42;
      const spineY = Math.sin(phase - x * 0.14) * (1.6 * (1 - u));
      const hR = 4.2 + Math.sin(Math.pow(u, 0.65) * Math.PI) * 5.6 + (u > 0.75 ? (1 - u) * 3 : 0);
      const wR = 2.6 + Math.sin(Math.pow(u, 0.7) * Math.PI) * 3.4;
      for (let a = 0; a < Math.PI * 2; a += 0.12) {
        const ca = Math.cos(a), sa = Math.sin(a);
        const py = spineY + ca * wR;
        const pz = sa * hR;
        let c = "M";
        if (x < 10) {
          const rY = (pz + 9) / 3.8;
          const rIdx = Math.floor(rY);
          const rX = (x + 22) / 5.0 + (rIdx % 2) * 0.5;
          const fx = rX - Math.floor(rX), fy = rY - rIdx - 0.5;
          const dc = Math.hypot((fx - 0.62) * 1.15, fy);
          if (Math.abs(dc - 0.52) < 0.10 && fx < 0.55) c = "g";
          else if (sa > 0.55) c = "G";
          else if (sa < -0.68) c = "B";
          else if (fx > 0.4 && sa < 0.25) c = "L";
          if (Math.abs(x - sheenX + pz * 0.4) < 3.0 && c !== "g" && sa > -0.4) {
            c = Math.abs(x - sheenX + pz * 0.4) < 1.3 ? "W" : "H";
          }
        } else {
          c = sa > 0.45 ? "L" : sa < -0.6 ? "G" : "M";
          if (Math.abs(x - 10) < 0.8) c = "g";
          if (Math.abs(x - 13) < 0.6 && Math.abs(pz) < 3.8) c = "G";
        }
        put(c, x, py, pz, py * 1.2 + x * 0.2 + pz * 0.12);
      }
    }

    // 4. Upper head & iconic upturned hinged lower jaw + TWO bright orange chin barbels!
    const jawDrop = jawOpen * 4.2;
    for (let u = 0; u <= 1; u += 0.08) {
      const ux = 18 + u * 8.5;
      const ur = 4.2 * (1 - u * 0.55);
      for (let a = 0; a < Math.PI * 2; a += 0.35) {
        put(Math.sin(a) > 0.3 ? "H" : Math.sin(a) < -0.4 ? "G" : "L", ux, Math.cos(a) * ur * 0.85, 2.5 + u * 0.8 + jawOpen * 1.2 + Math.sin(a) * ur * 0.8, 12);
      }
      if (jawOpen > 0.2 && u < 0.7) {
        put("m", ux - 0.5, 1.5, -0.5, 10);
        put("m", ux - 0.5, 0.5, -0.5, 10);
      }
      const lx = 18 + u * 9.5;
      const lr = 3.5 * (1 - u * 0.55);
      const lz = -2.2 + u * 2.8 - jawDrop;
      for (let a = 0; a < Math.PI * 2; a += 0.35) {
        put(Math.sin(a) < -0.3 ? "g" : Math.sin(a) > 0.3 ? "L" : "M", lx, Math.cos(a) * lr * 0.85, lz + Math.sin(a) * lr * 0.8, 12);
      }
    }
    // Two chin barbels extending forward-right
    const bx = 27.5, bz = 0.6 - jawDrop;
    for (let k = 0; k <= 5; k++) {
      put("O", bx + k * 0.9, 1.2, bz + k * 0.4 - jawOpen * 0.5, 18);
      put("T", bx + k * 0.85, -1.2, bz - k * 0.25 - jawOpen * 0.9, 18);
    }

    // Sweeping reddish-gold pectoral fin on near side
    const fSw = Math.sin(phase + 0.8) * 1.4;
    for (let u = 0; u <= 1; u += 0.08) {
      put(u > 0.65 ? "T" : "O", 11 - u * 12, 4.5 + u * 3.5, -3.5 - u * 5 + fSw, 16);
      put("r", 11 - u * 12, 4.3 + u * 3.5, -4.5 - u * 5 + fSw, 15.8);
    }

    // Golden-ringed dark eye
    const ex = 19.5, ey = 4.2, ez = 2.8;
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        put((dx === 0 && dz === 0) ? "E" : (dx === 1 && dz <= 0) ? "K" : "H", ex + dx, ey, ez + dz, 24);
      }
    }

    // 1px dark chromatic outline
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
return arowana_iso;
},
function(){
const bettafish_iso = (() => {
  // ベタ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#16122a",
    b: "#122a6c", B: "#1a52b2", M: "#2c8ae8", L: "#72c6ff", G: "#cef2ff",
    v: "#6234b0", m: "#982a80", r: "#c6224e", R: "#ea3e56", P: "#ff8488",
    E: "#ffffff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(x, y, z) {
    return [44 + x * 1.00 - y * 0.48, 42 + x * 0.17 + y * 0.44 - z * 1.00];
  }
  function put(c, x, y, z, depth) {
    const [sx, sy] = toIso(x, y, z);
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function gradFin(u, ray) {
    if (ray && u > 0.18 && u < 0.90) return u < 0.42 ? "b" : u < 0.68 ? "m" : "r";
    if (u < 0.24) return "B";
    if (u < 0.42) return "M";
    if (u < 0.56) return "v";
    if (u < 0.70) return "m";
    if (u < 0.85) return "r";
    if (u < 0.94) return "R";
    return "P";
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bloom = 0.72 + 0.28 * Math.sin(phase);
    const bob = Math.sin(phase + 0.6) * 1.1;

    // 1. Massive ornate ruffled fan tail fin (blue -> violet -> crimson!)
    const fanHalf = 0.92 + bloom * 0.42;
    const fanLen = 28 + bloom * 3.8;
    for (let ia = -56; ia <= 56; ia++) {
      const f = ia / 56;
      const ang = Math.PI + f * fanHalf;
      const ruffle = Math.sin(f * 15 + phase) * 1.3;
      const maxR = fanLen * (0.86 + 0.14 * Math.cos(f * 1.3)) + ruffle;
      const ray = Math.abs(Math.sin(f * 16)) < 0.14;
      for (let r = 2; r <= maxR; r += 0.8) {
        const u = r / maxR;
        const swayY = Math.sin(phase - u * 2.1 + f * 1.8) * (3.6 * u);
        const fx = 2 + Math.cos(ang) * r;
        const fz = bob + Math.sin(ang) * r;
        put(gradFin(u, ray), fx, swayY, fz, swayY * 1.2 + fx * 0.15 + fz * 0.1);
      }
    }

    // 2. Tall billowing dorsal fin
    for (let i = 0; i <= 32; i++) {
      const s = i / 32;
      const bx = 7 - s * 11, bz = 5 + bob - s * 1.2;
      const ang = 1.78 + s * 0.85;
      const len = 14 + Math.sin(s * Math.PI) * 5.2 + Math.sin(s * 12 + phase) * 1.0;
      const ray = i % 3 === 0;
      for (let r = 0; r <= len; r += 0.8) {
        const u = r / len;
        const swayY = Math.sin(phase - u * 2.0) * (2.6 * u);
        put(gradFin(u, ray), bx + Math.cos(ang) * r, swayY, bz + Math.sin(ang) * r, swayY * 1.2 + bx * 0.15);
      }
    }

    // 3. Sweeping billowing anal fin underneath
    for (let i = 0; i <= 34; i++) {
      const s = i / 34;
      const bx = 8 - s * 13, bz = -5 + bob + s * 1.5;
      const ang = -1.65 - s * 0.82;
      const len = 14.5 + Math.sin(s * Math.PI) * 6.0 + Math.cos(s * 11 - phase) * 1.0;
      const ray = i % 3 === 0;
      for (let r = 0; r <= len; r += 0.8) {
        const u = r / len;
        const swayY = Math.sin(phase - u * 2.3 + 0.5) * (2.8 * u);
        put(gradFin(u, ray), bx + Math.cos(ang) * r, swayY, bz + Math.sin(ang) * r, swayY * 1.2 + bx * 0.15);
      }
    }

    // 4. Two long slender ventral pelvic ribbon fins trailing below chest
    for (let k = 0; k < 2; k++) {
      const ox = 13 - k * 2.5, oy = k === 0 ? 2.4 : -2.4, oz = -4.5 + bob;
      for (let i = 0; i <= 22; i++) {
        const u = i / 22;
        const rx = ox - u * (9 + k * 2) + Math.sin(phase - u * 3.8 + k * 1.1) * (2.8 * u);
        const ry = oy + Math.sin(phase - u * 3 + k) * 1.8 * u;
        const rz = oz - u * (15 - k * 2);
        const c = u < 0.35 ? "M" : u < 0.65 ? "m" : u < 0.88 ? "R" : "P";
        put(c, rx, ry, rz, ry * 1.2 + rx * 0.2 + 2);
        if (u < 0.65) put(u < 0.3 ? "B" : "r", rx + 0.8, ry, rz, ry * 1.2 + rx * 0.2 + 1.8);
      }
    }

    // 5. Compact streamlined iridescent royal-blue 3D body facing 3/4 right
    for (let x = 0; x <= 26; x += 0.65) {
      const u = x / 26;
      const taper = Math.sin(Math.pow(u, 0.75) * Math.PI);
      const hR = 3.2 + taper * 4.8;
      const wR = 2.0 + taper * 3.2;
      for (let a = 0; a < Math.PI * 2; a += 0.16) {
        const py = Math.cos(a) * wR;
        const pz = bob + Math.sin(a) * hR;
        const scale = x < 16 && (Math.round(x) + Math.round(pz) * 2) % 4 === 0;
        let c = Math.sin(a) < -0.52 || x < 3 ? "b" : Math.sin(a) > 0.52 ? "L" : Math.sin(a) > 0.15 ? "M" : "B";
        if (scale && Math.sin(a) > -0.25) c = Math.sin(a) > 0.25 ? "G" : "L";
        if (Math.abs(x - 15.5) < 0.8 && Math.abs(Math.sin(a)) < 0.7) c = "b";
        put(c, x, py, pz, py * 1.2 + x * 0.2 + 5);
      }
    }

    // Translucent blue pectoral side fin + proud eye
    const pSw = Math.sin(phase) * 1.2;
    for (let dy = 0; dy <= 5; dy += 0.8) {
      for (let dz = -2.5; dz <= 2.5; dz += 0.8) {
        if ((dy / 5.2) ** 2 + (dz / 2.6) ** 2 <= 1) {
          put(dy > 3 ? "L" : "M", 12 - dy * 0.7, 3.8 + dy * 0.7 + pSw * 0.4, bob - 1.5 + dz, 14);
        }
      }
    }
    put("E", 20.5, 3.4, bob + 1.5, 22);
    put("K", 21.3, 3.4, bob + 1.5, 22);
    put("K", 20.5, 3.4, bob + 0.6, 22);
    put("K", 21.3, 3.4, bob + 0.6, 22);

    // 1px dark chromatic outline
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
return bettafish_iso;
},
function(){
const nudibranch_iso = (() => {
  // ウミウシ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#161630",
    b: "#102c76", B: "#1a50b2", M: "#2a80e4", L: "#58b2fc",
    y: "#b87a0e", Y: "#e8b618", G: "#ffe444", C: "#fffaa6",
    w: "#d6ecff", W: "#fffffc",
    o: "#ba3e12", O: "#ee741e", T: "#ffb238", H: "#ffe67c"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(x, y, z) {
    return [40 + x * 0.92 - y * 0.44, 48 + x * 0.16 + y * 0.44 - z * 0.92];
  }
  function put(c, x, y, z, depth) {
    const [sx, sy] = toIso(x, y, z);
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function cap3d(x0, y0, z0, x1, y1, z1, r0, r1, colFn, dBias = 0) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(8, Math.ceil(len * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u, cz = z0 + (z1 - z0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 > r * r || d2 < (r - 1.4) * (r - 1.4)) continue;
            put(colFn(u, dx / r, dy / r, dz / r), cx + dx, cy + dy, cz + dz, (cy + dy) * 1.2 + (cx + dx) * 0.2 + (cz + dz) * 0.16 + dBias);
          }
        }
      }
    }
  }

  // White oval spots across dorsal blue dome
  const spots = [
    [-12, 2, 0.7], [-5, 5, 0.85], [3, 4, 0.9], [11, 3, 0.75],
    [-8, -5, 0.75], [0, -6, 0.8], [9, -4, 0.72], [0, 0, 0.95], [16, 0, 0.65]
  ];

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    // 1. Wavy bright golden-yellow mantle skirt rippling ALL around 3D bottom perimeter
    for (let a = 0; a < Math.PI * 2; a += 0.03) {
      const ca = Math.cos(a), sa = Math.sin(a);
      const wave = Math.sin(a * 6.0 - phase) * 2.4;
      const bx = ca * 26.5, by = sa * 14.5;
      for (let r = 0.78; r <= 1.08; r += 0.07) {
        const px = bx * r, py = by * r;
        const pz = wave * ((r - 0.78) / 0.30) + 1.2;
        for (let h = 0; h <= 2.4; h += 0.9) {
          let c = h < 0.8 ? "y" : (wave > 0.7 && h > 1.6) ? "C" : r > 0.96 ? "G" : "Y";
          put(c, px, py, pz + h, py * 1.2 + px * 0.2 + (pz + h) * 0.14);
        }
      }
    }

    // 2. Plump cobalt-blue dome body with crisp white dorsal spots
    for (let x = -23; x <= 23; x += 0.65) {
      const nx = x / 23;
      for (let y = -12.5; y <= 12.5; y += 0.65) {
        const ny = y / 12.5;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const h = Math.sqrt(Math.max(0, 1 - r2)) * 15.5 + 2.5;
        let c = h > 13.5 ? "L" : h > 8.5 ? "M" : h > 5.0 ? "B" : "b";
        for (const [sx, sy, sr] of spots) {
          if (Math.hypot((x - sx) / (sr * 3.1), (y - sy) / (sr * 2.4)) < 1.0) {
            c = Math.hypot((x - sx) / (sr * 3.1), (y - sy) / (sr * 2.4)) > 0.76 ? "w" : "W";
          }
        }
        put(c, x, y, h, y * 1.2 + x * 0.2 + h * 0.2);
      }
    }

    // 3. Rear feathery rosette of orange-gold branchial gill plumes fluttering
    const gx = -13, gz = 14.5;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.sin(phase - i * 0.7) * 0.18;
      const sway = Math.sin(phase - i * 0.6) * 1.5;
      cap3d(gx, 0, gz, gx + Math.cos(a) * 6.5 - 2 + sway, Math.sin(a) * 6.5, gz + 8.5, 1.9, 0.9, (u) => u > 0.72 ? "H" : u > 0.42 ? "T" : "O", 2);
    }

    // 4. Two orange-gold ribbed sensory rhinophore antennae on front-right head
    const sF = Math.sin(phase) * 3.0;
    const sB = Math.sin(phase + 0.8) * 2.6;
    cap3d(16.5, -4.0, 12.0, 20.5 + sB * 0.6, -5.5 + sB * 0.4, 24.5, 2.0, 1.1, (u) => u > 0.7 ? "H" : u > 0.35 ? "O" : "o", 1);
    cap3d(15.5, 4.5, 12.5, 19.0 + sF * 0.7, 6.2 + sF * 0.4, 25.0, 2.2, 1.1, (u) => u > 0.74 ? "H" : Math.sin(u * 18) > 0.45 ? "T" : "O", 4);

    // 1px dark chromatic outline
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
return nudibranch_iso;
},
function(){
const seacucumber_iso = (() => {
  // ナマコ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#221012", d: "#3e1a16", D: "#662a22", M: "#924030",
    L: "#ba5c44", H: "#dc8266", W: "#f8bea6",
    f: "#ac826c", F: "#d6ae94", T: "#f2d4bc"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(x, y, z) {
    return [41 + x * 1.06 - y * 0.50, 49 + x * 0.18 + y * 0.46 - z * 1.06];
  }
  function put(c, x, y, z, depth) {
    const [sx, sy] = toIso(x, y, z);
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }

  const bumps = [
    [0.14, 0.2, 2.2], [0.29, -0.35, 3.0], [0.46, 0.15, 2.5], [0.62, -0.25, 3.0], [0.78, 0.2, 2.2], [0.88, -0.1, 1.9],
    [0.21, 0.72, 2.4], [0.38, 0.65, 2.1], [0.55, 0.74, 2.7], [0.72, 0.65, 2.2], [0.84, 0.58, 1.8],
    [0.32, -0.78, 2.2], [0.52, -0.76, 2.4], [0.70, -0.74, 2.0]
  ];

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const stretch = Math.sin(phase);
    const xL = -25 + (stretch < 0 ? -stretch * 3.0 : 0);
    const xR = 25 + (stretch > 0 ? stretch * 4.5 : -stretch * 0.5);
    const len = xR - xL;

    // 1. Two rows of tiny pale-tan tube feet rippling underneath along 3D base
    for (let i = 0; i < 9; i++) {
      const u = 0.12 + (i / 8) * 0.76;
      const fx = xL + u * len;
      const wv = Math.sin(phase * 2 - i * 0.95);
      for (const side of [-5.2, 5.2]) {
        const fLen = 4.2 - Math.max(0, wv) * 1.1;
        for (let h = 0; h <= fLen; h += 0.8) {
          const cx = fx + wv * 1.3 * (h / fLen);
          put(h > fLen - 1.2 ? "T" : side > 0 ? "F" : "f", cx, side, -h, side * 1.2 + cx * 0.2 - 1);
          put("f", cx + 0.8, side, -h, side * 1.2 + cx * 0.2 - 1.2);
        }
      }
    }

    // 2. Plump thick curved red-brown cylindrical torso (dense end sampling)
    for (let x = Math.round(xL); x <= Math.round(xR); x += 0.45) {
      const u = (x - xL) / Math.max(1, len);
      const endR = Math.pow(Math.max(0.02, Math.sin(u * Math.PI)), 0.34);
      const hump = stretch < 0 ? -stretch * 3.2 * Math.sin(u * Math.PI) : 0;
      const rH = (11.2 + hump) * endR;
      const rW = (10.5) * endR;
      const cz = 8.5 - stretch * 1.2 + Math.sin(u * Math.PI) * (2.8 + hump * 0.4);
      for (let a = 0; a < Math.PI * 2; a += 0.12) {
        const py = Math.cos(a) * rW;
        const pz = cz + Math.sin(a) * rH;
        const sa = Math.sin(a);
        let c = sa < -0.68 ? "f" : sa < -0.35 ? "d" : sa < 0.0 ? "D" : sa > 0.58 ? "L" : "M";
        if (sa > 0.35 && sa < 0.72 && u > 0.12 && u < 0.84) c = Math.sin(u * 11 - phase) > 0.35 ? "H" : "L";
        if (stretch < -0.25 && Math.sin(u * 26) > 0.75 && sa > -0.2 && sa < 0.4) c = "D";
        put(c, x, py, pz, py * 1.2 + x * 0.2 + pz * 0.15);
      }
    }

    // 3. Soft fleshy papillae bumps studding top & flanks
    for (const [bu, bv, br] of bumps) {
      const bx = xL + bu * len;
      const hump = stretch < 0 ? -stretch * 3.2 * Math.sin(bu * Math.PI) : 0;
      const cz = 8.5 - stretch * 1.2 + Math.sin(bu * Math.PI) * (2.8 + hump * 0.4);
      const by = bv * 10.5;
      const bz = cz + Math.sqrt(Math.max(0.05, 1 - bv * bv * 0.8)) * (11.0 + hump);
      const ri = Math.ceil(br);
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy, dz);
            if (d > br) continue;
            const c = dz > br * 0.35 && dy > -0.5 ? (bv < 0.35 ? "W" : "H") : dz > 0 ? "L" : "D";
            put(c, bx + dx, by + dy, bz + dz, (by + dy) * 1.2 + (bx + dx) * 0.2 + (bz + dz) * 0.2 + 1.5);
          }
        }
      }
    }

    // 4. Recessed oral mouth ring facing forward-right tip
    const mx = xR - 1.2, mz = 7.5 - stretch * 1.0;
    for (let a = 0; a < Math.PI * 2; a += 0.5) {
      put("d", mx, Math.cos(a) * 1.8, mz + Math.sin(a) * 1.8, 22);
    }
    put("d", mx, 0, mz, 22);

    // 1px dark chromatic outline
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
return seacucumber_iso;
},
function(){
const waterbug_iso = (() => {
  // タガメ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1c130e", d: "#362416", D: "#523a22", M: "#725230",
    L: "#946e44", T: "#ba9460", H: "#e0c08a",
    e: "#20181c", F: "#a48862", E: "#ffffff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  // High quarter-view iso projection ("上から見る" with crisp carapace thickness)
  function toIso(x, y, z) {
    return [41 + x * 0.90 - y * 0.34, 43 + x * 0.22 + y * 0.72 - z * 0.85];
  }
  function put(c, x, y, z, depth) {
    const [sx, sy] = toIso(x, y, z);
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function cap3d(x0, y0, z0, x1, y1, z1, r0, r1, colFn, dBias = 0) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(8, Math.ceil(len * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u, cz = z0 + (z1 - z0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 > r * r) continue;
            put(colFn(u, dx / r, dy / r, dz / r), cx + dx, cy + dy, cz + dz, (cy + dy) * 0.8 + (cx + dx) * 0.2 + (cz + dz) * 0.5 + dBias);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const kick = Math.sin(phase);
    const snap = pulse(t, 10, 15, 22, 30);
    const lungeX = kick * 1.2;

    // 1. Middle slender walking legs
    for (const side of [-1, 1]) {
      const kx = lungeX + 2.5, ky = side * 16.0;
      cap3d(lungeX, side * 10, 2, kx, ky, 1, 1.8, 1.3, (u, nx, ny, nz) => nz > 0.2 ? "L" : "D", 0);
      cap3d(kx, ky, 1, lungeX - 10, side * 21.5, 0, 1.3, 0.8, (u) => u > 0.7 ? "d" : "M", 0);
    }

    // 2. Broad oar-like feathered hind swimming legs kicking back in unison
    const oar = kick * 0.42;
    for (const side of [-1, 1]) {
      const hx = lungeX - 8, hy = side * 8.5;
      const a1 = side * (2.15 + oar * 0.7);
      const kx = hx + Math.cos(a1) * 10, ky = hy + Math.sin(a1) * 10;
      cap3d(hx, hy, 2, kx, ky, 1, 2.2, 1.8, (u, nx, ny, nz) => nz > 0.2 ? "L" : "D", -0.5);
      const a2 = side * (2.42 + oar * 1.0);
      const fx = kx + Math.cos(a2) * 11, fy = ky + Math.sin(a2) * 11;
      cap3d(kx, ky, 1, fx, fy, 0.5, 2.4, 0.9, (u, nx, ny) => Math.abs(ny) > 0.6 && u > 0.25 ? "F" : "M", -0.5);
    }

    // 3. Large curved sickle-shaped raptorial front grasping legs snapping shut
    const close = snap * 0.46;
    for (const side of [-1, 1]) {
      const sx = lungeX + 10.5, sy = side * 6.0;
      const eAng = side * (0.68 - close * 0.55);
      const ex = sx + Math.cos(eAng) * 11.5, ey = sy + Math.sin(eAng) * 11.5;
      cap3d(sx, sy, 3.0, ex, ey, 2.2, 3.3, 2.6, (u, nx, ny, nz) => nz > 0.3 ? "T" : ny * side > 0.35 ? "d" : "M", 1);
      const mx = ex + Math.cos(side * (0.04 - close * 0.55)) * 6.5;
      const my = ey + Math.sin(side * (0.04 - close * 0.55)) * 6.5;
      const tx = mx + Math.cos(side * (-0.56 - close * 0.62)) * 6.5;
      const ty = my + Math.sin(side * (-0.56 - close * 0.62)) * 6.5;
      cap3d(ex, ey, 2.2, mx, my, 1.8, 1.9, 1.3, () => "L", 1);
      cap3d(mx, my, 1.8, tx, ty, 1.4, 1.3, 0.7, (u) => u > 0.55 ? "d" : "T", 1);
    }

    // 4. Broad flattened 3D shield-like carapace & overlapping hemelytra wings
    for (let x = -21; x <= 10; x += 0.65) {
      const u = (x + 21) / 31;
      const hw = 13.0 * Math.pow(Math.max(0.02, Math.sin(u * Math.PI * 0.88 + 0.12)), 0.55);
      for (let y = -hw; y <= hw; y += 0.65) {
        const v = y / Math.max(1, hw);
        const hTop = 5.4 - v * v * 2.2;
        for (let z = 0; z <= hTop; z += 1.1) {
          let c;
          if (z < hTop - 1.1) {
            c = y > 0 ? "d" : "D";
          } else {
            c = Math.abs(v) > 0.86 ? "T" : Math.abs(v) > 0.72 ? "D" : v < -0.25 ? "L" : v > 0.35 ? "D" : "M";
            if (u > 0.15 && u < 0.72 && Math.abs(y) < 0.75) c = "d";
            if (Math.abs(u - 0.34 - Math.abs(v) * 0.18) < 0.048) c = "d";
            if (u > 0.62 && Math.abs(v) < (u - 0.62) * 1.45) {
              c = Math.abs(Math.abs(v) - (u - 0.62) * 1.45) < 0.095 ? "d" : (v < 0 ? "L" : "M");
            }
            if (u > 0.45 && u < 0.72 && v > -0.58 && v < -0.32) c = "H";
          }
          put(c, lungeX + x, y, z, y * 0.8 + x * 0.2 + z * 0.6);
        }
      }
    }

    // 5. Trapezoidal pronotum armor plate
    for (let x = 6; x <= 15; x += 0.65) {
      const u = (x - 6) / 9;
      const hw = 10.6 - u * 4.0;
      for (let y = -hw; y <= hw; y += 0.65) {
        const v = y / Math.max(1, hw);
        const hTop = 5.6 - v * v * 1.8;
        for (let z = 0; z <= hTop; z += 1.2) {
          let c = z < hTop - 1.1 ? "d" : u < 0.16 ? "d" : Math.abs(v) > 0.84 ? "T" : Math.abs(y) < 0.65 ? "D" : v < -0.25 ? "L" : "M";
          if (z >= hTop - 1.1 && u > 0.35 && u < 0.7 && v > -0.6 && v < -0.3) c = "H";
          put(c, lungeX + x, y, z, y * 0.8 + x * 0.2 + z * 0.6 + 0.5);
        }
      }
    }

    // 6. Small triangular head & glossy bead-like compound eyes
    cap3d(lungeX + 14.5, 0, 3.2, lungeX + 20.5, 0, 2.2, 3.8, 1.3, (u, nx, ny, nz) => nz > 0.2 ? "L" : "D", 2);
    for (const side of [-1, 1]) {
      put("e", lungeX + 16.5, side * 3.6, 4.0, 15);
      put("e", lungeX + 17.5, side * 3.6, 4.0, 15);
      put(side < 0 ? "E" : "e", lungeX + 16.5, side * 2.8, 4.8, 15);
    }
    put("d", lungeX - 22.2, 0, 2.5, 1);

    // 1px dark chromatic outline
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
return waterbug_iso;
}
]);
