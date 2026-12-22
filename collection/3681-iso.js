window.pixelBatch("3681-iso",[
function(){
const cardbooster_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 18, 36],     // 1 outline
    [22, 34, 72],     // 2 navy deep
    [38, 60, 122],    // 3 navy mid
    [76, 108, 182],   // 4 navy light
    [186, 134, 24],   // 5 gold deep
    [248, 202, 58],   // 6 gold mid
    [255, 242, 146],  // 7 gold bright
    [255, 255, 255],  // 8 pure white glint
    [252, 118, 168],  // 9 holo pink
    [112, 232, 255],  // 10 holo cyan
    [134, 248, 152],  // 11 holo mint
    [255, 224, 96],   // 12 holo gold
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, fn, bias = 0) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn, bias = 0) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    let peek = 0;
    if (t >= 6 && t <= 16) peek = ((t - 6) / 10) * 10;
    else if (t > 16 && t <= 28) peek = 10;
    else if (t > 28 && t <= 38) peek = (1 - (t - 28) / 10) * 10;

    // Holographic rainbow rare card peeking upward out of top seal!
    if (peek > 0.2) {
      const cols = [9, 10, 11, 12];
      leftFace(-8, 12, 34, 38 + peek, 0, (x, z) => {
        if (z > 36.8 + peek || x < -7.2 || x > 11.2) return 8;
        const band = Math.floor((x + z - t * 0.6) / 3.2) % 4;
        return cols[(band + 4) % 4];
      }, -0.5);
      topFace(-8, 12, -1, 0, 38 + peek, 8, -0.5);
    }

    // Thick plump foil trading card booster pack with serrated gold seals
    const topCut = peek > 2 ? 2 : 0;
    topFace(-14, 14, -3.2, 3.2, 41 - topCut, 7);
    rightFace(-3.2, 3.2, 0, 41 - topCut, 14, (y, z) => (z < 6 || z > 35 - topCut) ? 5 : 2);
    leftFace(-14, 14, 0, 41 - topCut, 3.2, (x, z) => {
      // Serrated zigzag gold crimp edges top & bottom
      if (z > 39.5 - topCut && Math.floor((x + 14) / 2.2) % 2 === 1) return 0;
      if (z < 1.5 && Math.floor((x + 14) / 2.2) % 2 === 1) return 0;
      if (z > 34 - topCut || z < 6) {
        if (Math.abs(z - (34 - topCut)) < 0.7 || Math.abs(z - 6) < 0.7) return 1;
        return (Math.floor(x + 20) & 1) === 0 ? (x < -5 ? 7 : 6) : 5;
      }
      // Center ornate golden diamond emblem
      const manh = Math.abs(x) + Math.abs(z - 20);
      if (manh <= 8.5) {
        if (manh > 7) return 5;
        if (manh > 5.2) return 7;
        if (manh > 2.2) return x - (z - 20) < 0 ? 4 : 2;
        return 8;
      }
      // Side gold pin stripes
      if (Math.abs(x + 11.2) < 0.7) return 6;
      if (Math.abs(x - 11.2) < 0.7) return 5;
      if (peek > 4 && Math.abs(((x + z - t * 1.8) % 28 + 28) % 28) < 2.2) return 8;
      if (Math.abs((x - z) + 12) < 4) return 4;
      return x < -9 ? 4 : x > 9 ? 2 : 3;
    });

    if (peek >= 8) {
      const sp = proj(6, 1, 39 + peek * 0.7);
      plot(sp[0], sp[1], sp[2] + 4, 8);
      plot(sp[0] - 2, sp[1], sp[2] + 4, 12);
      plot(sp[0] + 2, sp[1], sp[2] + 4, 12);
      plot(sp[0], sp[1] - 2, sp[2] + 4, 8);
    }

    flush();
    return canvas;
  };
})();
return cardbooster_iso;
},
function(){
const dominochain_iso = (() => {
  const S = 82;
  const N = 48;
  const cx = 41, cy = 54;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [28, 20, 38],     // 1 outline
    [164, 24, 38],    // 2 red deep
    [232, 52, 62],    // 3 red mid
    [255, 134, 130],  // 4 red light
    [186, 78, 20],    // 5 orange deep
    [244, 134, 34],   // 6 orange mid
    [255, 194, 92],   // 7 orange light
    [194, 142, 20],   // 8 yellow deep
    [252, 212, 48],   // 9 yellow mid
    [255, 244, 146],  // 10 yellow light
    [26, 132, 68],    // 11 green deep
    [54, 190, 96],    // 12 green mid
    [138, 238, 152],  // 13 green light
    [26, 82, 182],    // 14 blue deep
    [58, 146, 246],   // 15 blue mid
    [146, 214, 255],  // 16 blue light
    [255, 255, 255],  // 17 white glint
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function drawDomino3D(bx, by, lean, d, m, l) {
    const cosA = Math.cos(lean), sinA = Math.sin(lean);
    const tx = 2.8, hw = 5.4, h = 23;
    for (let lz = 0; lz <= h; lz += 0.55) {
      for (let ly = -hw; ly <= hw; ly += 0.55) {
        for (let lx = -tx; lx <= 0; lx += 0.65) {
          const isShell = lx === -tx || lx > -0.7 || Math.abs(ly) > hw - 0.8 || lz > h - 0.8;
          if (!isShell) continue;
          const wx = bx + lx * cosA + lz * sinA;
          const wy = by + ly;
          const wz = -lx * sinA + lz * cosA;
          const sp = proj(wx, wy, wz);
          let c = m;
          if (lz > h - 0.8) c = l;
          else if (lx > -0.7) c = d;
          else if (Math.abs(lz - h * 0.5) < 0.85) c = d;
          else if (ly < -hw + 1.1 && lz > h - 3.5) c = 17;
          else if (ly > hw - 0.9) c = d;
          plot(sp[0], sp[1], sp[2], c);
        }
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  const tiles = [
    { x: -18, y: -3, d: 2, m: 3, l: 4, delay: 0 },
    { x: -9, y: 1.5, d: 5, m: 6, l: 7, delay: 4 },
    { x: 0, y: 3, d: 8, m: 9, l: 10, delay: 8 },
    { x: 9, y: 1.5, d: 11, m: 12, l: 13, delay: 12 },
    { x: 18, y: -3, d: 14, m: 15, l: 16, delay: 16 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    for (let i = 0; i < tiles.length; i++) {
      const p = tiles[i];
      const maxLean = i === 4 ? 0.85 : 0.56;
      let lean = 0;
      if (t <= 26) {
        const u = Math.max(0, Math.min(1, (t - p.delay) / 8));
        lean = u * u * maxLean;
      } else {
        const revDelay = (4 - i) * 3;
        const u = Math.max(0, Math.min(1, (t - 26 - revDelay) / 8));
        lean = (1 - u * u) * maxLean;
      }
      drawDomino3D(p.x, p.y, lean, p.d, p.m, p.l);
    }

    flush();
    return canvas;
  };
})();
return dominochain_iso;
},
function(){
const colorcardgame_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 54;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [28, 20, 40],     // 1 outline
    [206, 214, 232],  // 2 white border shade
    [252, 253, 255],  // 3 white border bright
    [164, 24, 38],    // 4 red deep
    [232, 52, 62],    // 5 red mid
    [255, 134, 130],  // 6 red light
    [26, 82, 182],    // 7 blue deep
    [58, 146, 246],   // 8 blue mid
    [146, 214, 255],  // 9 blue light
    [194, 142, 20],   // 10 yellow deep
    [252, 212, 48],   // 11 yellow mid
    [255, 244, 148],  // 12 yellow light
    [26, 134, 68],    // 13 green deep
    [56, 194, 98],    // 14 green mid
    [138, 240, 154],  // 15 green light
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function drawCard3D(wx0, wy0, wz0, ang, deep, mid, light, depthBias) {
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const hw = 11.2, hh = 17.0;
    for (let lz = -hh; lz <= hh; lz += 0.5) {
      for (let lx = -hw; lx <= hw; lx += 0.5) {
        const rx = Math.max(0, Math.abs(lx) - (hw - 2.4));
        const rz = Math.max(0, Math.abs(lz) - (hh - 2.4));
        if (rx * rx + rz * rz > 5.8) continue;
        const px = wx0 + lx * cosA - lz * sinA;
        const pz = wz0 + lx * sinA + lz * cosA;
        let c = 3;
        if (Math.abs(lx) > hw - 1.9 || Math.abs(lz) > hh - 1.9) c = (lx - lz > 8) ? 2 : 3;
        else {
          c = mid;
          if (lx > 6.5 || lz < -11.5) c = deep;
          else if (lx < -7.5 && lz > 11.5) c = light;
          const od = Math.hypot((lx - lz * 0.22) / 6.0, (lz + lx * 0.15) / 8.5);
          if (od < 1.0 && od > 0.72) c = 3;
          else if (od <= 0.72) c = (lx - lz < -3) ? light : mid;
        }
        const sp = proj(px, wy0, pz);
        plot(sp[0], sp[1], sp[2] + depthBias, c);
        if (lx > hw - 0.8) plot(sp[0] + 1, sp[1], sp[2] + depthBias - 0.4, 2);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const sway = Math.sin((t / N) * Math.PI * 2) * 0.04;
    const fan = [
      { x: -17, y: -7, z: 16, a: 0.42 + sway, d: 4, m: 5, l: 6 },
      { x: -8.5, y: -3.5, z: 20, a: 0.20 + sway, d: 13, m: 14, l: 15 },
      { x: 0, y: 0, z: 21, a: 0.0 + sway, d: 10, m: 11, l: 12 },
      { x: 8.5, y: 3.5, z: 20, a: -0.20 + sway, d: 4, m: 5, l: 6 },
      { x: 16, y: 7, z: 17, a: -0.40 + sway, d: 7, m: 8, l: 9 }
    ];

    let blueLift = 0, blueBehind = false, blueShiftX = 0;
    if (t >= 6 && t <= 16) {
      const u = (t - 6) / 10;
      blueLift = Math.sin(u * Math.PI) * 14;
      blueShiftX = -u * 5.0;
    } else if (t > 16 && t <= 28) {
      blueBehind = true;
      blueLift = 4 - Math.abs((t - 22) / 6) * 4;
      blueShiftX = -5.0;
    } else if (t > 28 && t <= 38) {
      const u = (t - 28) / 10;
      blueLift = Math.sin(u * Math.PI) * 11;
      blueShiftX = -(1 - u) * 5.0;
    }

    if (blueBehind) {
      const b = fan[4];
      drawCard3D(b.x + blueShiftX, b.y - 3, b.z + blueLift, b.a + 0.14, b.d, b.m, b.l, 1.5);
    }
    for (let i = 0; i < 4; i++) {
      const c = fan[i];
      drawCard3D(c.x, c.y, c.z, c.a, c.d, c.m, c.l, i * 2.5);
    }
    if (!blueBehind) {
      const b = fan[4];
      drawCard3D(b.x + blueShiftX, b.y, b.z + blueLift, b.a, b.d, b.m, b.l, 13);
    }

    flush();
    return canvas;
  };
})();
return colorcardgame_iso;
},
function(){
const bingocage_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 39, cy = 59;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [24, 18, 34],     // 1 outline
    [40, 42, 60],     // 2 stand deep
    [72, 76, 102],    // 3 stand mid
    [116, 124, 154],  // 4 stand hi
    [146, 158, 184],  // 5 silver cage deep
    [206, 216, 236],  // 6 silver cage mid
    [252, 254, 255],  // 7 pure white glint
    [164, 24, 38],    // 8 red deep
    [234, 52, 62],    // 9 red mid
    [255, 134, 130],  // 10 red light
    [42, 128, 236],   // 11 blue ball
    [252, 210, 52],   // 12 yellow ball
    [54, 194, 98],    // 13 green ball
    [248, 118, 168],  // 14 pink ball
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, c) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, c) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, c) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function segThick(p0, p1, r, c, cHi, bias = 0) {
    const a = proj(p0[0], p0[1], p0[2]), b = proj(p1[0], p1[1], p1[2]);
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.6));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = a[0] + (b[0] - a[0]) * u, sy = a[1] + (b[1] - a[1]) * u, d = a[2] + (b[2] - a[2]) * u + bias;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy > r * r + 0.35) continue;
          plot(sx + dx, sy + dy, d, (cHi && dx + dy < -0.5) ? cHi : c);
        }
      }
    }
  }
  function drawBall(bx, by, bz, c, bias = 0.5) {
    const p = proj(bx, by, bz);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 5) continue;
        plot(p[0] + dx, p[1] + dy, p[2] + bias, (dx === -1 && dy === -1) ? 7 : c);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  const balls = [
    { a: 0.4, r: 8, c: 9 }, { a: 1.5, r: 7, c: 11 }, { a: 2.6, r: 8.5, c: 12 },
    { a: 3.7, r: 7, c: 13 }, { a: 4.8, r: 8, c: 14 }, { a: 5.5, r: 4, c: 11 },
    { a: 0.9, r: 3.5, c: 12 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const cz = 28, R = 14.5;
    const rot = (t / N) * Math.PI * 2;

    // Matte-black metal base stand + side support posts
    box(-16, -9, 0, 16, 9, 4.5, 4, 3, 2);
    box(-16, -2.5, 4.5, -13, 2.5, cz + 1, 4, 3, 2);
    box(13, -2.5, 4.5, 16, 2.5, cz + 1, 4, 3, 2);

    // Silver spherical wire-mesh drum rings (rotating latitude & meridian wire bands)
    for (let i = 0; i < 6; i++) {
      const a = rot + i * (Math.PI / 3);
      for (let s = 0; s < 36; s++) {
        const lat = (s / 36) * Math.PI * 2;
        const px = Math.cos(lat) * Math.cos(a) * R;
        const py = Math.cos(lat) * Math.sin(a) * R;
        const pz = cz + Math.sin(lat) * R;
        const sp = proj(px, py, pz);
        plot(sp[0], sp[1], sp[2], pz > cz + 5 ? 7 : (px + py > 4 ? 5 : 6));
      }
    }
    for (const latZ of [-7, 0, 7]) {
      const rr = Math.sqrt(Math.max(0, R * R - latZ * latZ));
      for (let s = 0; s < 40; s++) {
        const a = (s / 40) * Math.PI * 2;
        const sp = proj(Math.cos(a) * rr, Math.sin(a) * rr, cz + latZ);
        plot(sp[0], sp[1], sp[2], latZ > 0 ? 6 : 5);
      }
    }

    // Colorful tumbling bingo balls inside the spinning wire cage
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      const ba = b.a + rot * (i % 2 === 0 ? 1.5 : 1.0);
      drawBall(Math.cos(ba) * b.r, Math.sin(ba) * 3.5, cz - 2.5 + Math.sin(ba) * b.r * 0.72, b.c, 0.2);
    }

    // Front silver catch chute tray
    box(-7.5, 5, 4.5, 7.5, 11.5, 8.5, 7, 6, 5);
    box(-6.0, 6.2, 6.0, 6.0, 10.5, 8.6, 2, 2, 2);

    // One shiny RED ball tumbles into catch tray & returns
    if (t >= 16 && t <= 39) {
      let rx = 0, rz = 12;
      if (t <= 22) { const u = (t - 16) / 6; rx = u * 3.5; rz = 12 - u * u * 3.5; }
      else if (t <= 32) { rx = 3.5; rz = 8.5; }
      else { const u = (t - 32) / 7; rx = 3.5 - u * 3.5; rz = 8.5 + Math.sin(u * Math.PI) * 3; }
      drawBall(rx, 8.5, rz, 9, 2.5);
    }

    // Right-side silver crank arm with bright RED handle knob
    const crankA = rot + 0.4;
    const base = [16, 0, cz];
    const arm = [18.5, Math.cos(crankA) * 7.5, cz + Math.sin(crankA) * 8.5];
    segThick(base, arm, 1.0, 6, 7, 1.8);
    segThick(arm, [arm[0] + 5.5, arm[1], arm[2]], 1.2, 9, 10, 2.2);

    flush();
    return canvas;
  };
})();
return bingocage_iso;
},
function(){
const dartarcade_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 62;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [18, 16, 30],     // 1 outline
    [34, 38, 56],     // 2 black deep
    [58, 64, 90],     // 3 black mid
    [94, 104, 138],   // 4 cabinet hi
    [24, 114, 224],   // 5 neon blue deep
    [68, 178, 255],   // 6 neon blue bright
    [176, 236, 255],  // 7 neon blue white-hot
    [224, 46, 56],    // 8 target red
    [40, 176, 86],    // 9 target green
    [244, 236, 214],  // 10 target cream
    [28, 30, 44],     // 11 target black
    [252, 214, 58],   // 12 lamp yellow
    [255, 255, 255],  // 13 pure white flash
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, c) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const neon = (t >= 10 && t <= 26 && (t % 2 === 0)) ? 7 : 6;
    const pulseR = t <= 22 ? (t / 22) * 10.5 : -1;

    // Flared lower stand foot + tall sleek vertical cabinet
    box(-14, -10, 0, 14, 10, 4.5, 4, 3, 2);
    box(-12, -8, 4.5, 12, 8, 48, 4,
      (x, z) => {
        // Glowing blue neon side & top edge trim strips
        if (Math.abs(x) > 10.5 || z > 46.5) return neon;
        // 3 top sequential indicator lamps (red, yellow, green)
        if (z > 40.5 && z < 44.5 && Math.abs(x) < 9) {
          const onR = t >= 12 && t <= 32, onY = t >= 18 && t <= 32, onG = t >= 24 && t <= 32;
          if (Math.abs(x + 5.2) < 2) return onR ? (z > 43 ? 13 : 8) : 2;
          if (Math.abs(x) < 2) return onY ? (z > 43 ? 13 : 12) : 2;
          if (Math.abs(x - 5.2) < 2) return onG ? (z > 43 ? 13 : 9) : 2;
          return 1;
        }
        // Circular electronic dartboard target at (0, z=28)
        const d = Math.hypot(x, z - 28);
        if (d <= 9.6) {
          if (d > 8.6) return 1;
          const a = Math.atan2(z - 28, x);
          const seg = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 12) & 1;
          let c;
          if (d < 1.8) c = 8;
          else if (d < 2.9) c = 9;
          else if (Math.abs(d - 5.4) < 0.9 || Math.abs(d - 7.8) < 0.9) c = seg === 0 ? 8 : 9;
          else c = seg === 0 ? 10 : 11;
          if (pulseR >= 0 && Math.abs(d - pulseR) < 1.1) c = pulseR < 4.5 ? 13 : 7;
          return c;
        }
        // Lower control bezel bar with red, yellow, green buttons
        if (z > 13.5 && z < 17.5 && Math.abs(x) < 9) {
          if (x > -7.5 && x < -3.5 && z > 14.5 && z < 16.5) return 8;
          if (x > -2 && x < 2 && z > 14.5 && z < 16.5) return 12;
          if (x > 3.5 && x < 7.5 && z > 14.5 && z < 16.5) return 9;
          return 5;
        }
        if (z < 13 && Math.abs(x) < 9.5) return 2;
        return 3;
      },
      (y, z) => (y > 6.5 ? neon : 2)
    );

    flush();
    return canvas;
  };
})();
return dartarcade_iso;
},
function(){
const gamecartridge_iso = (() => {
  const S = 82;
  const N = 40;
  const cx = 41, cy = 58;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [28, 22, 42],     // 1 outline
    [134, 142, 162],  // 2 gray deep
    [186, 194, 212],  // 3 gray mid
    [232, 238, 248],  // 4 gray light
    [40, 126, 222],   // 5 label blue deep
    [98, 192, 255],   // 6 label blue light
    [238, 108, 34],   // 7 label orange deep
    [255, 178, 66],   // 8 label orange light
    [255, 236, 126],  // 9 label sun yellow
    [186, 134, 24],   // 10 gold pin deep
    [248, 206, 60],   // 11 gold pin mid
    [255, 246, 152],  // 12 gold pin bright
    [255, 255, 255],  // 13 pure white shine
    [38, 42, 62],     // 14 dark pin slot recess
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, c) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const hop = Math.max(0, Math.sin((t / 20) * Math.PI)) * 5.0;
    const sweepX = -15 + (t / N) * 32;

    // Classic gray plastic retro cartridge standing upright with 3D thickness
    topFace(-13.5, 13.5, -4, 4, 38 + hop, 4);
    rightFace(-4, 4, 7.5 + hop, 34.5 + hop, 17, (y, z) => (z < 12 + hop ? 2 : (Math.floor(z - hop) % 4 === 0 && z > 22 + hop ? 2 : 2)));
    leftFace(-17, 17, 2 + hop, 38 + hop, 4, (x, z) => {
      const rz = z - hop;
      if (rz < 7.5 && Math.abs(x) > 13.5) return 0;
      // Top rounded corners
      const rx = Math.max(0, Math.abs(x) - 13.5);
      const rzt = Math.max(0, rz - 34.5);
      if (rx * rx + rzt * rzt > 12.2) return 0;
      // Bottom recessed dark slot with gleaming gold PCB connector teeth
      if (rz >= 2 && rz < 7.5 && Math.abs(x) < 12.5) {
        if (rz > 6.8 || Math.abs(x) > 11.8) return 1;
        if (Math.floor((x + 12) / 1.5) % 2 === 0 && rz > 2.6 && rz < 6.4) {
          if (Math.abs(x - sweepX) < 2.2) return 13;
          if (Math.abs(x - sweepX) < 4.5) return 12;
          return rz < 3.4 ? 10 : 11;
        }
        return 14;
      }
      // Vivid sky-blue & orange sunset/mountain sticker label
      if (Math.abs(x) < 11.2 && rz > 11 && rz < 29) {
        if (Math.abs(x) > 10.4 || rz < 11.8 || rz > 28.2) return 1;
        const wave = 17.5 + Math.sin((x + 10) * 0.25) * 2.2;
        const sun = Math.hypot(x, rz - 19.5);
        let c = rz > 21 ? 6 : 5;
        if (sun < 4.2 && rz > wave - 0.5) c = sun < 2.5 ? 9 : 8;
        if (rz <= wave) c = rz > wave - 1.5 ? 8 : 7;
        if (Math.abs((x + 8) + (rz - 22) - 4) < 1.4) c = 13;
        return c;
      }
      // Molded horizontal top bar recess
      if (Math.abs(x) < 10.5 && rz > 31 && rz < 34.8) return rz > 33.8 ? 2 : 4;
      // Side molded grip ridges
      if (Math.abs(x) > 13.0 && rz > 14 && rz < 30 && Math.floor(rz) % 4 < 1.4) return 2;
      return (rz > 36 || x < -14) ? 4 : (rz < 8 || x > 14) ? 2 : 3;
    });

    flush();
    return canvas;
  };
})();
return gamecartridge_iso;
},
function(){
const gamedisk_iso = (() => {
  const S = 76;
  const N = 40;
  const cx = 38, cy = 54;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [32, 22, 36],     // 1 outline
    [194, 142, 20],   // 2 yellow deep
    [248, 208, 46],   // 3 yellow mid
    [255, 240, 128],  // 4 yellow light
    [138, 148, 174],  // 5 silver hub deep
    [206, 216, 236],  // 6 silver hub mid
    [255, 255, 255],  // 7 pure white glint
    [40, 44, 62],     // 8 disk slot / dark interior
    [224, 172, 28],   // 9 yellow recess groove
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, c) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, fn) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(y, z) : fn;
        if (c) plot(sx, sy, x + y + z, c);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const spin = (t / N) * Math.PI * 2;
    const sweep = -34 + (t / N) * 74;

    // Bright yellow square 3D retro game disk jacket (clipped to rounded edges)
    topFace(-17, 17, -3.5, 3.5, 38, 4);
    rightFace(-3.5, 3.5, 2, 36, 19, (y, z) => (z > 28 && z < 32) ? 0 : 2);
    leftFace(-19, 19, 0, 38, 3.5, (x, z) => {
      if ((z > 36 || z < 2) && Math.abs(x) > 17) return 0;
      if (x > 15.2 && z > 28 && z < 32) return 0;
      // Central circular rotating silver hub
      const dx = x, dz = z - 19;
      const d = Math.hypot(dx, dz);
      if (d <= 10.2) {
        if (d > 9.3) return 1;
        const a = Math.atan2(dz, dx) - spin;
        const wedge = Math.cos(a * 2);
        let c = wedge > 0.45 ? 7 : wedge > -0.2 ? 6 : 5;
        if (Math.abs(dx) < 2.0 && Math.abs(dz) < 2.0) c = 8;
        const rx = dx * Math.cos(-spin) - dz * Math.sin(-spin);
        const rz = dx * Math.sin(-spin) + dz * Math.cos(-spin);
        if (rx > 3.3 && rx < 6.6 && Math.abs(rz) < 2.0) c = 8;
        return c;
      }
      // Small round indicator opening upper right
      const hd = Math.hypot(x - 11.8, z - 30.8);
      if (hd < 2.6) return hd > 1.8 ? 1 : 8;
      // Recessed top bevel groove & bottom strip groove
      if (x > -13.5 && x < 8 && z > 31.5 && z < 35.2) return z > 34.3 ? 9 : 4;
      if (Math.abs(x) < 13.5 && z > 2.8 && z < 6.8) return z > 5.9 ? 9 : 2;
      // Sweeping diagonal white sheen band across yellow shell
      const diag = (x + z) - sweep;
      if (Math.abs(diag) <= 1.8) return 7;
      if (Math.abs(diag) <= 3.6) return 4;
      return (z > 35 || x < -16.2) ? 4 : (z < 2.8 || x > 16.2) ? 2 : 3;
    });

    flush();
    return canvas;
  };
})();
return gamedisk_iso;
},
function(){
const saveslot_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 58;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [20, 18, 36],     // 1 outline
    [22, 34, 82],     // 2 royal blue deep
    [34, 56, 134],    // 3 royal blue mid
    [60, 92, 188],    // 4 royal blue light
    [194, 206, 228],  // 5 border white shade
    [255, 255, 255],  // 6 pure white
    [26, 36, 72],     // 7 bar slot dark
    [68, 92, 148],    // 8 bar slot idle
    [194, 142, 22],   // 9 gold deep
    [252, 212, 56],   // 10 gold mid
    [255, 246, 154],  // 11 gold hi
    [234, 62, 76],    // 12 gem red
    [68, 198, 118],   // 13 gem green
    [82, 182, 255],   // 14 gem cyan
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, c) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn, bias = 0) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, c) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    let sel = 0;
    if (t >= 11 && t < 22) sel = 1;
    else if (t >= 22 && t < 33) sel = 2;
    else if (t >= 33 && t < 38) sel = 1;
    const bobX = (t % 6 < 3) ? 1.1 : 0;

    const slotZs = [29, 19.5, 10];
    const dots = [12, 13, 14];

    // Thick extruded 3D white-bordered RPG save slot UI plaque (rounded corners clipped cleanly!)
    topFace(-19.5, 19.5, -3.6, 3.6, 38, 6);
    rightFace(-3.6, 3.6, 4.5, 34.5, 23, 5);
    leftFace(-23, 23, 1, 38, 3.6, (x, z) => {
      const rx = Math.max(0, Math.abs(x) - 19.5);
      const rz = Math.max(0, Math.abs(z - 19.5) - 15.0);
      if (rx * rx + rz * rz > 12.2) return 0;
      if (Math.abs(x) > 20.2 || z > 35.2 || z < 3.8) {
        return (x > 20.2 || z < 3.8) ? 5 : 6;
      }
      if (Math.abs(x) > 19.2 || z > 34.2 || z < 4.8) return 2;
      // 3 horizontal record slot bars
      for (let i = 0; i < 3; i++) {
        const sz = slotZs[i];
        if (x > -9.5 && x < 17 && z > sz - 3.3 && z < sz + 3.3) {
          const active = (i === sel);
          if (x < -8.6 || x > 16.1 || z < sz - 2.4 || z > sz + 2.4) return 1;
          if (x > -7.2 && x < -3.6 && z > sz - 1.6 && z < sz + 1.6) return dots[i];
          if (x > -1.8 && x < 12.5 && z > sz + 0.1 && z < sz + 1.5) return active ? 6 : 4;
          if (x > -1.8 && x < 7.8 && z > sz - 1.6 && z < sz - 0.5) return active ? 9 : 2;
          return active ? (z > sz + 0.6 ? 11 : z < sz - 1.3 ? 9 : 10) : 8;
        }
      }
      return z > 25 ? 4 : z < 13 ? 2 : 3;
    });

    // Crisp 3D white right-pointing triangle cursor hopping beside active slot
    const cz = slotZs[sel];
    const cx0 = -17.0 + bobX;
    leftFace(cx0, cx0 + 5.2, cz - 3.6, cz + 3.6, 4.6, (x, z) => {
      const span = 3.6 - Math.abs(z - cz);
      if (x - cx0 > span) return 0;
      return z > cz ? 6 : 5;
    }, 1.5);

    flush();
    return canvas;
  };
})();
return saveslot_iso;
},
function(){
const arcadetoken_iso = (() => {
  const S = 82;
  const N = 40;
  const cx = 41, cy = 41;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [28, 24, 42],     // 1 outline
    [110, 120, 146],  // 2 silver deep
    [156, 168, 196],  // 3 silver mid
    [206, 218, 238],  // 4 silver bright
    [244, 248, 255],  // 5 silver spec
    [255, 255, 255],  // 6 pure white flash
    [82, 90, 114],    // 7 engraved shadow
    [255, 242, 152],  // 8 warm sparkle hint
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function inStar(x, y, outerR, innerR) {
    const a = Math.atan2(y, x) + Math.PI / 2;
    const d = Math.hypot(x, y);
    const sector = Math.PI / 5;
    let m = ((a % (2 * sector)) + 2 * sector) % (2 * sector);
    if (m > sector) m = 2 * sector - m;
    const rLimit = (outerR * innerR * Math.sin(sector)) / (innerR * Math.sin(m) + outerR * Math.sin(sector - m));
    return d <= rLimit;
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const R = 21;
    const halfT = 3.2;
    const theta = t <= 28 ? (t / 28) * Math.PI * 2 : 0;
    const cosT = Math.cos(theta), sinT = Math.sin(theta);
    const frontFlash = (t >= 30 && t <= 36);
    const sheenOffset = Math.sin(theta * 2) * 14;

    // 3D thick extruded silver arcade token rotating around vertical Z axis
    for (let lz = -R; lz <= R; lz += 0.65) {
      const maxX = Math.sqrt(Math.max(0, R * R - lz * lz));
      for (let lx = -maxX; lx <= maxX; lx += 0.65) {
        const d = Math.hypot(lx, lz);
        const onRim = d > R - 2.6;
        // Front & back embossed star faces
        for (const side of [-1, 1]) {
          const ly = side * halfT;
          const wx = lx * cosT - ly * sinT;
          const wy = lx * sinT + ly * cosT;
          const sp = proj(wx, wy, lz);
          let c = 4;
          if (onRim) c = (lz - lx > 5) ? 5 : (lx - lz > 8 ? 2 : 3);
          else if (d > R - 3.6) c = 7;
          else if (inStar(lx, -lz, 11.2, 4.8)) {
            if (frontFlash) c = 6;
            else c = (lz - lx > 2) ? 6 : (lx - lz > 4 ? 3 : 5);
          } else if (inStar(lx + 1, -lz + 1, 11.5, 5.0)) c = 7;
          else c = Math.abs((lx - lz) - sheenOffset) < 6 ? 5 : (lx - lz > 6 ? 3 : 4);
          plot(sp[0], sp[1], sp[2], c);
        }
      }
    }
    // Milled silver edge cylinder rim
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const lx = Math.cos(a) * R, lz = Math.sin(a) * R;
      const milled = (i & 1) === 0 ? 2 : 3;
      for (let ly = -halfT; ly <= halfT; ly += 0.7) {
        const wx = lx * cosT - ly * sinT;
        const wy = lx * sinT + ly * cosT;
        const sp = proj(wx, wy, lz);
        plot(sp[0], sp[1], sp[2], lz > 8 ? 4 : milled);
      }
    }

    if (frontFlash) {
      const len = (t === 33 || t === 32) ? 10 : 6;
      const sp = proj(0, halfT + 1, 0);
      for (let i = -len; i <= len; i++) {
        plot(sp[0] + i, sp[1], sp[2] + 15, Math.abs(i) < len * 0.6 ? 6 : 8);
        plot(sp[0], sp[1] + i, sp[2] + 15, Math.abs(i) < len * 0.6 ? 6 : 8);
      }
    }

    flush();
    return canvas;
  };
})();
return arcadetoken_iso;
},
function(){
const insertcoin_iso = (() => {
  const S = 82;
  const N = 44;
  const cx = 41, cy = 56;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [20, 18, 30],     // 1 outline
    [38, 42, 58],     // 2 dark metal deep
    [64, 70, 94],     // 3 dark metal mid
    [104, 112, 142],  // 4 plate bevel hi
    [138, 150, 178],  // 5 silver slot deep
    [206, 218, 236],  // 6 silver slot mid
    [255, 255, 255],  // 7 pure white glint
    [142, 22, 34],    // 8 red button dim
    [214, 42, 52],    // 9 red button lit
    [255, 114, 108],  // 10 red glow bright
    [255, 216, 186],  // 11 red core hot
    [194, 138, 22],   // 12 gold coin deep
    [252, 206, 52],   // 13 gold coin mid
    [255, 246, 150],  // 14 gold coin hi
    [18, 20, 30],     // 15 dark slit hole
  ];
  const P32 = PAL.map(p => (p[0] | (p[1] << 8) | (p[2] << 16) | 0xff000000) >>> 0);
  P32[0] = 0;
  const col = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function proj(x, y, z) { return [cx + (x - y), cy + (x + y) * 0.5 - z, x + y + z]; }
  function plot(sx, sy, d, c) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > S - 3 || iy < 2 || iy > S - 3) return;
    const i = iy * S + ix;
    if (d >= zBuf[i]) { zBuf[i] = d; col[i] = c; }
  }
  function topFace(x0, x1, y0, y1, z, c) {
    const p = [proj(x0, y0, z), proj(x1, y0, z), proj(x0, y1, z), proj(x1, y1, z)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      const b = (sy - cy + z) * 2;
      for (let sx = minX; sx <= maxX; sx++) {
        const a = sx - cx, x = (a + b) * 0.5, y = (b - a) * 0.5;
        if (x < x0 - 0.01 || x > x1 + 0.01 || y < y0 - 0.01 || y > y1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function leftFace(x0, x1, z0, z1, y, fn, bias = 0) {
    const p = [proj(x0, y, z0), proj(x1, y, z0), proj(x0, y, z1), proj(x1, y, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const x = sx - cx + y, z = cy + (x + y) * 0.5 - sy;
        if (x < x0 - 0.01 || x > x1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        const c = typeof fn === "function" ? fn(x, z) : fn;
        if (c) plot(sx, sy, x + y + z + bias, c);
      }
    }
  }
  function rightFace(y0, y1, z0, z1, x, c) {
    const p = [proj(x, y0, z0), proj(x, y1, z0), proj(x, y0, z1), proj(x, y1, z1)];
    const minX = Math.max(2, Math.floor(Math.min(p[0][0], p[1][0], p[2][0], p[3][0])));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0], p[3][0])));
    const minY = Math.max(2, Math.floor(Math.min(p[0][1], p[1][1], p[2][1], p[3][1])));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1], p[3][1])));
    for (let sy = minY; sy <= maxY; sy++) {
      for (let sx = minX; sx <= maxX; sx++) {
        const y = x - (sx - cx), z = cy + (x + y) * 0.5 - sy;
        if (y < y0 - 0.01 || y > y1 + 0.01 || z < z0 - 0.01 || z > z1 + 0.01) continue;
        plot(sx, sy, x + y + z, c);
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight) {
    topFace(x0, x1, y0, y1, z1, cTop);
    leftFace(x0, x1, z0, z1, y1, cLeft);
    rightFace(y0, y1, z0, z1, x1, cRight);
  }
  function flush() {
    out.set(col);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - S] || col[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) u32[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0);
    zBuf.fill(-1e9);

    const pulseS = Math.sin((t / 22) * Math.PI * 2);
    const pulse = pulseS > 0.1 ? 2 : pulseS > -0.4 ? 1 : 0;

    // Brushed dark-metal arcade coin door faceplate
    box(-17, -4, 3, 17, 4, 37, 4,
      (x, z) => {
        if (Math.abs(x) > 15 || z > 35 || z < 5) return (x < -15 || z > 35) ? 4 : 2;
        // 4 corner silver screws
        if ((Math.abs(x + 13.5) < 1 || Math.abs(x - 13.5) < 1) && (Math.abs(z - 33.5) < 1 || Math.abs(z - 6.5) < 1)) return 6;
        if (Math.abs(x) > 12.2 || z > 31.8 || z < 8.2) return (Math.floor(z) % 3 === 0) ? 2 : 3;
        return 2;
      },
      2
    );

    // Protruding glowing RED coin-reject button on left
    box(-10.5, 4, 13.5, -1, 6.2, 26.5, pulse >= 1 ? 10 : 9,
      (x, z) => {
        if (x < -9.5 || x > -2 || z < 14.5 || z > 25.5) return pulse === 2 ? 10 : pulse === 1 ? 9 : 8;
        if (pulse === 2 && x > -7.5 && x < -4 && z > 17.5 && z < 22.5) return 7;
        if (x < -7.5 && z > 22.5) return 7;
        return pulse === 2 ? 11 : pulse === 1 ? 10 : 8;
      },
      8
    );

    // Protruding silver vertical coin slot housing on right
    box(3.5, 4, 10.5, 11, 6.2, 29.5, 7,
      (x, z) => {
        if (Math.abs(x - 7.25) < 1.1 && z > 14 && z < 26) return 15;
        return x < 5.0 ? 7 : x > 9.5 ? 5 : 6;
      },
      5
    );

    // Gold token medal gliding into the vertical silver slot!
    if (t <= 26) {
      const u = t / 26;
      let gy = 18 - u * 12;
      let rx = 4.2;
      if (u >= 0.55) rx = Math.max(0.8, 4.2 * (1 - (u - 0.55) / 0.45));
      if (gy > 5.8) {
        const gp = proj(7.25, gy, 20);
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (Math.hypot(dx / Math.max(1.2, rx * 0.65), dy / 4.8) > 1.0) continue;
            let c = dx + dy < -1 ? 14 : dx + dy > 2 ? 12 : 13;
            if (dx === 0 && dy === -2) c = 7;
            plot(gp[0] + dx, gp[1] + dy, gp[2] + 3, c);
          }
        }
      }
    }

    if (t >= 26 && t <= 32) {
      const sp = proj(7.25, 7.0, 20);
      plot(sp[0], sp[1], sp[2] + 5, 7);
      plot(sp[0] - 2, sp[1], sp[2] + 5, 14);
      plot(sp[0] + 2, sp[1], sp[2] + 5, 14);
      plot(sp[0], sp[1] - 2, sp[2] + 5, 14);
      plot(sp[0], sp[1] + 2, sp[2] + 5, 14);
    }

    flush();
    return canvas;
  };
})();
return insertcoin_iso;
}
]);
