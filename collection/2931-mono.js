window.pixelBatch("2931-mono",[
function(){
const earthglobe_mono = (() => {
  // 地球　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const cx = 78, cy = 78, R = 60;
  // Precompute sphere pixel coordinates & static lighting once for fast per-frame rendering
  const pxIdx = [], pxX = [], pxY = [], pxAz = [], pxLat = [], pxLight = [], pxR2 = [], pxSinLat4 = [], pxCosLat16 = [], pxCosLat30 = [], pxSinLat22 = [];
  const mask = new Uint8Array(S * S);

  for (let j = 14; j < S - 14; j++) {
    const y = (j - cy) / R;
    if (Math.abs(y) > 1) continue;
    for (let i = 14; i < S - 14; i++) {
      const x = (i - cx) / R;
      const r2 = x * x + y * y;
      if (r2 > 1) continue;
      const z = Math.sqrt(1 - r2);
      const lat = Math.asin(y < -1 ? -1 : y > 1 ? 1 : y);
      pxIdx.push(j * S + i);
      pxX.push(i); pxY.push(j);
      pxAz.push(Math.atan2(x, z));
      pxLat.push(lat);
      pxLight.push(-0.45 * x - 0.38 * y + 0.8 * z);
      pxR2.push(r2);
      pxSinLat4.push(Math.sin(lat * 4) * 0.45);
      pxCosLat16.push(Math.cos(lat * 1.6 - 0.15));
      pxCosLat30.push(Math.cos(lat * 3.0 - 0.2));
      pxSinLat22.push(Math.sin(lat * 2.2));
      mask[j * S + i] = 1;
    }
  }
  // Precompute crisp 3px black outer outline around globe
  const outlineIdx = [];
  for (let j = 10; j < S - 10; j++) {
    for (let i = 10; i < S - 10; i++) {
      const idx = j * S + i;
      if (mask[idx]) continue;
      const dx = i - cx, dy = j - cy;
      if (dx * dx + dy * dy <= (R + 3.0) * (R + 3.0)) outlineIdx.push(idx);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const rot = -t * Math.PI * 2 / N;
    data.fill(0);
    for (let k = 0; k < outlineIdx.length; k++) data[outlineIdx[k]] = BLACK;

    const count = pxIdx.length;
    for (let k = 0; k < count; k++) {
      const i = pxX[k], j = pxY[k];
      const lat = pxLat[k];
      const lon = pxAz[k] + rot;
      const light = pxLight[k];
      const r2 = pxR2[k];
      const shadeOff = light < 0.22 ? 3.8 : (light > 0.78 ? -2.0 : 0.0);

      // Swirling cloud field
      const clon = lon + pxSinLat4[k];
      const cv = Math.sin(clon * 2.0 + 0.8) * pxCosLat30[k] + 0.45 * Math.sin(clon * 4.0 - lat * 2.0);
      const isCloud = cv > 0.9 && Math.abs(lat) < 1.15;

      // Polar ice caps
      const ice = Math.abs(lat) > 1.24 + 0.08 * Math.sin(lon * 3);

      // Continents
      const landVal = Math.sin(lon + 0.3) * pxCosLat16[k]
        + 0.65 * Math.sin(lon * 2.0 - 1.1 + lat * 0.8)
        + 0.35 * Math.cos(lon * 3.0 + 0.5) * pxSinLat22[k]
        + 0.25 * Math.sin(lat * 4.0 + lon);
      const isLand = landVal > 0.22;
      const coast = isLand && landVal < 0.33;
      const bv = bayer[j & 3][i & 3];

      let black;
      if (ice) {
        black = light < 0.12 && bv < 5;
      } else if (isCloud) {
        black = cv < 0.98 && light < 0.3 ? true : (light < 0.15 && bv < 4);
      } else if (isLand) {
        if (coast) black = true; // crisp antique atlas coastline!
        else {
          const isDesert = Math.abs(lat + 0.1) < 0.42 && Math.sin(lon * 2.0 + 0.7) > 0.25;
          const d = (isDesert ? 1.4 : 3.2) + shadeOff;
          black = bv < d;
        }
      } else {
        // Ocean: engraved horizontal atlas ripple hatching + bright limb highlight
        if (r2 > 0.88 && light > 0.15) black = bv < 2.2;
        else if (j % 4 === 0) black = true;
        else black = bv < (8.2 + shadeOff);
      }
      data[pxIdx[k]] = black ? BLACK : WHITE;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return earthglobe_mono;
},
function(){
const marsplanet_mono = (() => {
  // 火星　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const cx = 78, cy = 78, R = 60;
  const pxIdx = [], pxX = [], pxY = [], pxAz = [], pxLat = [], pxLight = [], pxR2 = [], pxCosLat21 = [];
  const outlineIdx = [];

  for (let j = 10; j < S - 10; j++) {
    for (let i = 10; i < S - 10; i++) {
      const dx = i - cx, dy = j - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 > (R + 3.0) * (R + 3.0)) continue;
      if (d2 > R * R) { outlineIdx.push(j * S + i); continue; }
      const x = dx / R, y = dy / R, r2 = x * x + y * y;
      const z = Math.sqrt(1 - r2);
      const lat = Math.asin(y < -1 ? -1 : y > 1 ? 1 : y);
      pxIdx.push(j * S + i);
      pxX.push(i); pxY.push(j);
      pxAz.push(Math.atan2(x, z));
      pxLat.push(lat);
      pxLight.push(-0.45 * x - 0.35 * y + 0.8 * z);
      pxR2.push(r2);
      pxCosLat21.push(Math.cos(lat * 2.1 + 0.3));
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const rot = -t * Math.PI * 2 / N;
    data.fill(0);
    for (let k = 0; k < outlineIdx.length; k++) data[outlineIdx[k]] = BLACK;

    for (let k = 0; k < pxIdx.length; k++) {
      const i = pxX[k], j = pxY[k];
      const lat = pxLat[k];
      const lon = pxAz[k] + rot;
      const light = pxLight[k];
      const r2 = pxR2[k];
      const bv = bayer[j & 3][i & 3];
      const shadeOff = light < 0.2 ? 4.2 : (light > 0.72 ? -2.4 : 0.0);

      const northCap = lat < -1.16 + 0.08 * Math.sin(lon * 3);
      const rimGlow = r2 > 0.84 && light > 0.08;
      const patch = Math.sin(lon - 0.4) * pxCosLat21[k]
        + 0.5 * Math.cos(lon * 2.0 + 1.2)
        + 0.35 * Math.sin(lon * 3.0 - lat * 2.5);
      const isDark = patch > 0.42;
      const dl = ((lon + 3.14159) % 1.4 + 1.4) % 1.4 - 0.7;
      const cDist = Math.hypot(dl, lat - 0.35);

      let black;
      if (northCap) {
        black = lat > -1.21 && lat < -1.16 ? true : (light < 0.16 && bv < 5);
      } else if (rimGlow) {
        black = r2 > 0.91 && light > 0.35 ? false : bv < 2.2;
      } else if (cDist < 0.17) {
        black = cDist > 0.13 ? true : bv < (dl < 0 ? 11.5 : 4.5);
      } else if (isDark) {
        black = ((i + j) % 4 === 0 && light < 0.55) ? true : bv < (9.8 + shadeOff);
      } else {
        black = bv < (5.2 + shadeOff);
      }
      data[pxIdx[k]] = black ? BLACK : WHITE;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return marsplanet_mono;
},
function(){
const jupiterplanet_mono = (() => {
  // 木星　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const cx = 78, cy = 78, R = 61;
  const pxIdx = [], pxX = [], pxY = [], pxAz = [], pxLat = [], pxLight = [];
  const outlineIdx = [];

  for (let j = 10; j < S - 10; j++) {
    for (let i = 10; i < S - 10; i++) {
      const dx = i - cx, dy = j - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 > (R + 3.0) * (R + 3.0)) continue;
      if (d2 > R * R) { outlineIdx.push(j * S + i); continue; }
      const x = dx / R, y = dy / R, r2 = x * x + y * y;
      const z = Math.sqrt(1 - r2);
      pxIdx.push(j * S + i);
      pxX.push(i); pxY.push(j);
      pxAz.push(Math.atan2(x, z));
      pxLat.push(Math.asin(y < -1 ? -1 : y > 1 ? 1 : y));
      pxLight.push(-0.38 * x - 0.3 * y + 0.85 * z);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const rot = -t * Math.PI * 2 / N;
    data.fill(0);
    for (let k = 0; k < outlineIdx.length; k++) data[outlineIdx[k]] = BLACK;

    for (let k = 0; k < pxIdx.length; k++) {
      const i = pxX[k], j = pxY[k];
      const lat = pxLat[k];
      const lon = pxAz[k] + rot;
      const light = pxLight[k];
      const bv = bayer[j & 3][i & 3];
      const darkOff = light < 0.32 ? 3.5 : (light > 0.78 ? -1.8 : 0.0);

      // Iconic Great Red Spot oval wrapping smoothly around longitude 0
      const dlon = ((lon + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      const spotD = Math.pow(dlon / 0.42, 2) + Math.pow((lat - 0.34) / 0.2, 2);

      let black;
      if (spotD < 1.0) {
        if (spotD > 0.72) black = true;
        else if (spotD > 0.42) black = bv < (4.2 + darkOff * 0.5);
        else if (spotD > 0.22) black = true;
        else black = bv < (9.5 + darkOff);
      } else {
        const wave = 0.045 * Math.sin(lon * 3 + lat * 7) + 0.025 * Math.sin(lon * 5 - lat * 11);
        const bandY = lat + wave;
        if (Math.abs(bandY) > 1.15) {
          black = bv < (10.5 + darkOff);
        } else {
          const idx = Math.floor((bandY + 2.0) * 6.5) % 6;
          if (idx === 0 || idx === 3) black = bv < (0.8 + darkOff);
          else if (idx === 1 || idx === 4) black = (j % 3 === 0) ? true : bv < (5.8 + darkOff);
          else if (idx === 2) black = bv < (10.8 + darkOff);
          else black = bv < (3.4 + darkOff);
        }
      }
      data[pxIdx[k]] = black ? BLACK : WHITE;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return jupiterplanet_mono;
},
function(){
const solarsystem_mono = (() => {
  // 太陽系模型　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    if (r > 0) {
      const r2 = r === 2 ? 5 : r * r;
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) {
          const idx = ro + i;
          if (buf[idx]) { out[idx] = buf[idx]; continue; }
          let hit = false;
          for (let oy = -r; oy <= r && !hit; oy++) {
            const sr = (j + oy) * S;
            for (let ox = -r; ox <= r; ox++) {
              if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
            }
          }
          if (hit) out[idx] = 2;
        }
      }
    } else {
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) if (buf[ro + i]) out[ro + i] = buf[ro + i];
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const cx = 78, cy = 78;
    const tilt = -0.26;
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    out.fill(0);

    const orbitPt = (rx, ry, ang) => {
      const lx = Math.cos(ang) * rx, ly = Math.sin(ang) * ry;
      return [cx + lx * cs - ly * sn, cy + lx * sn + ly * cs, Math.sin(ang)];
    };

    const orbits = [
      { rx: 30, ry: 15, speed: 3, p0: 0.4, rad: 6.8, sh: 9.2 },  // inner blue (darker)
      { rx: 43, ry: 21.5, speed: 2, p0: 2.3, rad: 8.0, sh: 6.5 }, // mid red (banded/hatched)
      { rx: 56, ry: 28, speed: 1, p0: 5.0, rad: 9.2, sh: 2.8 }   // outer yellow (bright)
    ];

    const drawRingHalf = (back) => {
      for (const orb of orbits) {
        for (let k = 0; k < 240; k++) {
          const ang = k * Math.PI * 2 / 240;
          if (back && k % 3 === 0) continue; // dashed back arcs for depth clarity!
          const [px, py, z] = orbitPt(orb.rx, orb.ry, ang);
          if ((back && z < 0) || (!back && z >= 0)) {
            const ix = Math.round(px), iy = Math.round(py);
            setL(ix, iy, 2);
            if (!back) setL(ix, iy + 1, 2);
          }
        }
      }
      commit(0);
    };

    const planets = orbits.map(orb => {
      const [px, py, z] = orbitPt(orb.rx, orb.ry, orb.p0 + ph * orb.speed);
      return { rx: orb.rx, rad: orb.rad, sh: orb.sh, px, py, z };
    });

    const drawPlanet = (p) => {
      ell(p.px, p.py, p.rad, p.rad, (nx, ny, nd, px, py) => {
        const d = Math.hypot(nx + 0.3, ny + 0.3);
        if (d < 0.34) return 1;
        if (d < 0.72) return tone(px, py, p.sh);
        return tone(px, py, p.sh + 4.0);
      });
      commit(2);
    };

    drawRingHalf(true);
    for (const p of planets.filter(x => x.z < 0).sort((a, b) => a.z - b.z)) drawPlanet(p);

    // Central radiant sun with short pulsing engraved rays
    const pulse = 0.5 + 0.5 * Math.sin(ph * 4);
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + ph * 0.5;
      const r0 = 21, r1 = 26 + (k % 2 === 0 ? pulse * 3.8 : 1.0);
      for (let s = r0; s <= r1; s++) {
        setL(Math.round(cx + Math.cos(a) * s), Math.round(cy + Math.sin(a) * s), 2);
      }
    }
    commit(0);
    ell(cx, cy, 19.2, 19.2, (nx, ny, nd, px, py) => {
      if (nd < 0.3) return 1;
      if (nd < 0.65) return tone(px, py, 1.5);
      return tone(px, py, ny > 0.35 || nx > 0.45 ? 8.2 : 4.2);
    });
    commit(2);

    drawRingHalf(false);
    for (const p of planets.filter(x => x.z >= 0).sort((a, b) => a.z - b.z)) drawPlanet(p);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return solarsystem_mono;
},
function(){
const starwheel_mono = (() => {
  // 星座早見盤　12fps・48コマ
  const S = 152, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const stars = [
    [-26, -17, 1], [-11, -28, 0], [9, -24, 1], [24, -11, 0],
    [30, 9, 1], [15, 26, 0], [-6, 30, 1], [-26, 19, 0],
    [-33, 0, 0], [2, -9, 1], [-13, 9, 1], [17, 2, 0],
    [-2, -39, 0], [35, -24, 0], [-35, -26, 0], [26, 30, 0],
    [-22, 37, 0], [4, 17, 0], [-19, -6, 0], [13, -13, 0]
  ];
  const pairs = [
    [0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7],
    [9, 10], [10, 11], [11, 19], [9, 19], [0, 8], [8, 7]
  ];

  const cx = 76, cy = 76, R = 60;
  // Precompute static outer white engraved bezel & oval cutout mask
  const bezel = new Uint8Array(S * S);
  const skyMask = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  for (let j = 6; j < S - 6; j++) {
    const dy = j - cy;
    for (let i = 6; i < S - 6; i++) {
      const dx = i - cx;
      const r = Math.hypot(dx, dy);
      const idx = j * S + i;
      if (r > R + 3.0) continue;
      if (r > R) { bezel[idx] = 2; continue; }
      const ox = dx / 40.5;
      const oy = (dy + 5.5) / 29.5;
      const od = ox * ox + oy * oy;
      if (od <= 1.0) {
        skyMask[idx] = 1;
      } else if (od <= 1.18) {
        bezel[idx] = (od > 1.1 && dy + 5.5 < 0) ? 1 : 2;
      } else {
        const ang = Math.atan2(dy, dx);
        const tick = r > 49 && r < 56 && Math.abs(Math.sin(ang * 12)) < 0.12;
        const innerRing = Math.abs(r - 47.5) < 0.9;
        if (tick || innerRing) bezel[idx] = 2;
        else if (r > 56.5) bezel[idx] = (dx + dy > 0) ? 2 : 1;
        else if (dx + dy < -18) bezel[idx] = 1;
        else if (dx + dy > 26) bezel[idx] = bayer[j & 3][i & 3] < 4.5 ? 2 : 1;
        else bezel[idx] = bayer[j & 3][i & 3] < 1.2 ? 2 : 1;
      }
    }
  }

  function plotSky(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) {
      const idx = iy * S + ix;
      if (skyMask[idx]) out[idx] = v;
    }
  }
  function lineSky(x1, y1, x2, y2) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      plotSky(ix1, iy1, 1);
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const rot = t * Math.PI * 2 / N;
    const cs = Math.cos(rot), sn = Math.sin(rot);
    out.set(bezel);

    // Fill dark engraved night-sky cutout inside oval pane
    for (let j = 38; j < 104; j++) {
      const ro = j * S;
      for (let i = 32; i < 120; i++) {
        if (!skyMask[ro + i]) continue;
        const d = Math.hypot(i - cx, j - cy) / 48;
        const dens = d < 0.45 ? 11.4 : (d < 0.78 ? 13.6 : 15.2);
        out[ro + i] = bayer[j & 3][i & 3] < dens ? 2 : 1;
      }
    }

    // Rotate constellation lines & crisp white stars
    const rp = stars.map(([sx, sy, big]) => [cx + sx * cs - sy * sn, cy + sx * sn + sy * cs, big]);
    for (const [a, b] of pairs) lineSky(rp[a][0], rp[a][1], rp[b][0], rp[b][1]);
    for (const [px, py, big] of rp) {
      plotSky(px, py, 1);
      if (big) {
        for (let d = -2; d <= 2; d++) { plotSky(px + d, py, 1); plotSky(px, py + d, 1); }
        plotSky(px - 1, py - 1, 1); plotSky(px + 1, py - 1, 1);
        plotSky(px - 1, py + 1, 1); plotSky(px + 1, py + 1, 1);
      } else {
        plotSky(px - 1, py, 1); plotSky(px + 1, py, 1);
        plotSky(px, py - 1, 1); plotSky(px, py + 1, 1);
      }
    }

    // Center brass pivot pin
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = dx * dx + dy * dy;
        if (d <= 25) out[(cy + dy) * S + (cx + dx)] = (d > 14) ? 2 : (dx + dy < 0 ? 1 : 2);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return starwheel_mono;
},
function(){
const refractortelescope_mono = (() => {
  // 天体望遠鏡　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const xE = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const yE = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = y0; j <= yE; j++) {
      for (let i = x0; i <= xE; i++) {
        const u = l2 > 0 ? clamp(((i - x1) * bx + (j - y1) * by) / l2, 0, 1) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u);
        if (dx * dx + dy * dy <= rad * rad) {
          const v = typeof fn === "function" ? fn(u, dx, dy, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    if (r > 0) {
      const r2 = r === 2 ? 5 : r * r;
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) {
          const idx = ro + i;
          if (buf[idx]) { out[idx] = buf[idx]; continue; }
          let hit = false;
          for (let oy = -r; oy <= r && !hit; oy++) {
            const sr = (j + oy) * S;
            for (let ox = -r; ox <= r; ox++) {
              if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
            }
          }
          if (hit) out[idx] = 2;
        }
      }
    } else {
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) if (buf[ro + i]) out[ro + i] = buf[ro + i];
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const px = 76, py = 76;
    const ang = -0.58 - 0.14 * (0.5 - 0.5 * Math.cos(ph));
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const nx = -sn, ny = cs;
    out.fill(0);

    // Sturdy black tripod with highlight edges & spreader brace
    cap(px, py + 9, px - 37, 136, 3.8, (u, dx, dy, x, y) => dx < -1 ? tone(x, y, 5.2) : tone(x, y, 13.0));
    cap(px, py + 9, px + 2, 132, 3.4, (u, dx, dy, x, y) => tone(x, y, 13.6));
    cap(px, py + 9, px + 41, 136, 3.8, (u, dx, dy, x, y) => dx < -1 ? tone(x, y, 5.2) : tone(x, y, 13.0));
    cap(px - 17, 106, px + 22, 106, 2.4, (u, dx, dy, x, y) => dy < 0 ? 1 : 2);
    commit(2);

    // Equatorial mount pivot yoke
    ell(px, py, 10.8, 10.8, (lx, ly, nd, x, y) => nd < 0.2 ? 1 : tone(x, y, ly < 0 ? 7.0 : 12.6));
    commit(2);

    // Eyepiece & diagonal elbow
    const ex = px - cs * 52, ey = py - sn * 52;
    cap(ex, ey, ex - cs * 13, ey - sn * 13, 4.8, (u, dx, dy, x, y) => tone(x, y, 12.6));
    cap(ex - cs * 11, ey - sn * 11, ex - cs * 15 - nx * 13, ey - sn * 11 - ny * 13, 4.2, (u, dx, dy, x, y) => tone(x, y, 7.6));
    commit(2);

    // Auxiliary finder scope mounted atop main optical tube
    const fx1 = px - cs * 28 - nx * 17, fy1 = py - sn * 28 - ny * 17;
    const fx2 = px + cs * 6 - nx * 17, fy2 = py + sn * 6 - ny * 17;
    cap(px - cs * 19, py - sn * 19, fx1 + cs * 9, fy1 + sn * 9, 2.8, 2);
    cap(px - cs * 2, py - sn * 2, fx2 - cs * 9, fy2 - sn * 9, 2.8, 2);
    cap(fx1, fy1, fx2, fy2, 4.4, (u, dx, dy, x, y) => dy < -1.0 ? 1 : tone(x, y, dy > 1.6 ? 5.6 : 1.4));
    commit(2);

    // Main slender white optical tube pointing upper-right
    const tx1 = px - cs * 48, ty1 = py - sn * 48;
    const tx2 = px + cs * 45, ty2 = py + sn * 45;
    cap(tx1, ty1, tx2, ty2, 9.0, (u, dx, dy, x, y) => {
      if (dy < -3.6) return 1;
      if (dy > 3.6) return tone(x, y, 6.2);
      if (Math.abs(u - 0.52) < 0.03) return 2; // cradle clamp ring seam
      return tone(x, y, 1.2);
    });
    // Wide flared dew shield hood & glistening objective lens
    const hx1 = px + cs * 39, hy1 = py + sn * 39;
    const hx2 = px + cs * 58, hy2 = py + sn * 58;
    cap(hx1, hy1, hx2, hy2, 11.4, (u, dx, dy, x, y) => {
      if (u < 0.16) return 2;
      if (dy < -4.2) return 1;
      if (dy > 4.2) return tone(x, y, 6.0);
      return tone(x, y, 1.2);
    });
    ell(hx2 + cs * 2.2, hy2 + sn * 2.2, 7.6, 9.8, (lx, ly, nd, x, y) => {
      if (nd > 0.78) return 2;
      if (lx + ly < -0.3) return 1;
      return tone(x, y, lx + ly < 0.35 ? 4.8 : 11.2);
    });
    commit(2);

    // Animated star glint atop objective lens
    const glint = 0.5 + 0.5 * Math.sin(ph * 4);
    if (glint > 0.4) {
      const gx = Math.round(hx2 + cs * 4), gy = Math.round(hy2 + sn * 4);
      const rad = glint > 0.75 ? 7 : 4;
      for (let i = -rad; i <= rad; i++) { setL(gx + i, gy, 1); setL(gx, gy + i, 1); }
      commit(1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return refractortelescope_mono;
},
function(){
const plasmaglobe_mono = (() => {
  // プラズマ球　12fps・48コマ
  const S = 152, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0]; if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1]; if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let ins = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) ins = !ins;
        }
        if (ins) {
          const v = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    if (r > 0) {
      const r2 = r === 2 ? 5 : r * r;
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) {
          const idx = ro + i;
          if (buf[idx]) { out[idx] = buf[idx]; continue; }
          let hit = false;
          for (let oy = -r; oy <= r && !hit; oy++) {
            const sr = (j + oy) * S;
            for (let ox = -r; ox <= r; ox++) {
              if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
            }
          }
          if (hit) out[idx] = 2;
        }
      }
    } else {
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) if (buf[ro + i]) out[ro + i] = buf[ro + i];
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const cx = 76, cy = 61;
    out.fill(0);

    // Stepped black pedestal base with specular rim highlight & blinking LED
    poly([[46, 102], [106, 102], [115, 134], [37, 134]], (vx, vy, px, py) => {
      if (vy < 0.14) return 1;
      if (vx < 0.24 && vy < 0.85) return tone(px, py, 6.2);
      if (vy > 0.72 && vy < 0.78) return 1;
      return tone(px, py, 13.0);
    });
    ell(76, 121, 3.6, 3.6, t % 12 < 6 ? 1 : 2);
    commit(2);

    // Deep dark glass globe so bright white plasma arcs pop dramatically
    ell(cx, cy, 46.5, 46.5, (nx, ny, nd, px, py) => {
      if (nd > 0.91) return (nx + ny < 0.1) ? 1 : tone(px, py, 7.2);
      if (nd < 0.22) return tone(px, py, 11.4);
      return tone(px, py, 14.4);
    });
    commit(2);

    // 7 animated flickering white radial plasma discharge tendrils
    for (let k = 0; k < 7; k++) {
      const seed = k * 2.13 + Math.floor(t / 3) * 0.7;
      const baseAng = k * Math.PI * 2 / 7 + Math.sin(ph + k * 1.4) * 0.55;
      for (let s = 7; s <= 41; s++) {
        const u = s / 41;
        const wiggle = Math.sin(u * 9.0 + seed * 3.1) * 5.2 * Math.sin(u * Math.PI);
        const ax = Math.round(cx + Math.cos(baseAng) * s - Math.sin(baseAng) * wiggle);
        const ay = Math.round(cy + Math.sin(baseAng) * s + Math.cos(baseAng) * wiggle);
        if (Math.hypot(ax - cx, ay - cy) < 43) {
          setL(ax, ay, 1);
          setL(ax + 1, ay, 1);
          if (u < 0.7) setL(ax, ay + 1, 1);
        }
      }
      const tx = Math.round(cx + Math.cos(baseAng) * 41);
      const ty = Math.round(cy + Math.sin(baseAng) * 41);
      ell(tx, ty, 3.0, 3.0, 1);
    }
    commit(0);

    // Stem & central glowing electrode sphere inside glass globe
    poly([[cx - 4, cy + 10], [cx + 4, cy + 10], [cx + 9, 104], [cx - 9, 104]], (vx, vy, px, py) => vx < 0.35 ? tone(px, py, 6.0) : 2);
    ell(cx, cy, 9.6, 9.6, (nx, ny, nd, px, py) => nd < 0.42 ? 1 : (nx + ny < 0 ? tone(px, py, 5.2) : 2));
    commit(0);

    // Crisp glossy glass highlight reflection arc on upper-left
    for (let k = 0; k <= 26; k++) {
      const a = 3.5 + k * 0.04;
      setL(Math.round(cx + Math.cos(a) * 36), Math.round(cy + Math.sin(a) * 36), 1);
      setL(Math.round(cx + Math.cos(a) * 34), Math.round(cy + Math.sin(a) * 34), 1);
    }
    commit(0);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return plasmaglobe_mono;
},
function(){
const teslacoil_mono = (() => {
  // テスラコイル　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = Math.max(0, y0); j <= Math.min(S - 1, y1); j++) {
      for (let i = Math.max(0, x0); i <= Math.min(S - 1, x1); i++) {
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < y0 + rd ? y0 + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const v = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    if (r > 0) {
      const r2 = r === 2 ? 5 : r * r;
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) {
          const idx = ro + i;
          if (buf[idx]) { out[idx] = buf[idx]; continue; }
          let hit = false;
          for (let oy = -r; oy <= r && !hit; oy++) {
            const sr = (j + oy) * S;
            for (let ox = -r; ox <= r; ox++) {
              if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
            }
          }
          if (hit) out[idx] = 2;
        }
      }
    } else {
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) if (buf[ro + i]) out[ro + i] = buf[ro + i];
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const cx = 78;
    out.fill(0);

    // Stepped dark insulated pedestal base
    rbox(41, 119, 74, 17, 4, (vx, vy, px, py) => vy < 0.25 ? tone(px, py, 4.5) : tone(px, py, 12.8));
    rbox(50, 108, 56, 13, 3, (vx, vy, px, py) => vy < 0.28 ? 1 : tone(px, py, 12.4));
    commit(2);

    // Tall copper-wound secondary coil cylinder with crisp horizontal wire grooves & vertical specular sheen
    rbox(63, 54, 30, 56, 2, (vx, vy, px, py) => {
      if (py % 3 === 0) return 2;
      if (vx > 0.18 && vx < 0.4) return 1;
      if (vx > 0.72) return tone(px, py, 11.4);
      return tone(px, py, 6.2);
    });
    commit(2);

    // Neck collar
    rbox(67, 46, 22, 11, 2, (vx, vy, px, py) => vx < 0.35 ? tone(px, py, 4.8) : tone(px, py, 12.6));
    commit(2);

    // Sharp crackling black-haloed white lightning bolts shooting left & right
    const drawBolt = (dir, seed, phaseOff) => {
      const localT = (t + phaseOff) % 12;
      if (localT > 8) return;
      const reach = 23 + ((localT * 6 + Math.floor(seed * 7)) % 10);
      let bx = cx + dir * 28, by = 35;
      for (let s = 1; s <= reach; s++) {
        bx += dir;
        by += Math.round(Math.sin(s * 0.95 + seed + Math.floor(t / 2)) * 2.2);
        if (bx < 12 || bx >= S - 12 || by < 10 || by >= S - 10) break;
        setL(bx, by, 1);
        setL(bx, by - 1, 1);
      }
      if (localT < 5) {
        const fx = cx + dir * 45, fy = 35 + Math.round(Math.sin(seed + t) * 4);
        for (let s = 0; s < 10; s++) {
          setL(fx + dir * s, Math.round(fy + (s % 2 === 0 ? -s * 0.8 : s * 0.4)), 1);
        }
      }
      commit(2);
    };
    drawBolt(-1, 1.4, 0);
    drawBolt(1, 3.8, 5);

    // Gleaming silver donut/toroid discharge electrode atop coil
    ell(cx, 35, 31.5, 13.5, (nx, ny, nd, px, py) => {
      const lit = Math.hypot(nx + 0.25, ny + 0.42);
      if (lit < 0.36) return 1;
      if (lit < 0.72) return tone(px, py, 1.6);
      if (ny > 0.42) return tone(px, py, 8.8);
      return tone(px, py, 4.2);
    });
    ell(cx, 31.5, 10.5, 3.9, (nx, ny, nd, px, py) => ny > 0 ? tone(px, py, 9.2) : tone(px, py, 2.5));
    commit(2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return teslacoil_mono;
},
function(){
const testtuberack_mono = (() => {
  // 試験管ラック　12fps・48コマ
  const S = 152, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  const tubes = [
    { x: 37, lvl: 74, pat: 0 }, // dark horizontal lines
    { x: 63, lvl: 65, pat: 1 }, // airy light Bayer
    { x: 89, lvl: 69, pat: 2 }, // diagonal hatch mid-dark
    { x: 115, lvl: 61, pat: 3 } // rich stipple/crosshatch
  ];

  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = Math.max(0, y0); j <= Math.min(S - 1, y1); j++) {
      for (let i = Math.max(0, x0); i <= Math.min(S - 1, x1); i++) {
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < y0 + rd ? y0 + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const v = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    const r2 = r === 2 ? 5 : r * r;
    for (let j = y0; j <= y1; j++) {
      const ro = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = ro + i;
        if (buf[idx]) { out[idx] = buf[idx]; continue; }
        let hit = false;
        for (let oy = -r; oy <= r && !hit; oy++) {
          const sr = (j + oy) * S;
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    out.fill(0);

    // Wooden rack back pillars & shelf behind tubes
    rbox(15, 54, 9, 74, 2, (vx, vy, px, py) => vx < 0.3 ? tone(px, py, 3.0) : tone(px, py, vx > 0.7 ? 11.4 : 7.6));
    rbox(128, 54, 9, 74, 2, (vx, vy, px, py) => vx < 0.3 ? tone(px, py, 3.0) : tone(px, py, vx > 0.7 ? 11.4 : 7.6));
    rbox(13, 117, 126, 13, 2, (vx, vy, px, py) => vy < 0.25 ? 1 : tone(px, py, vy > 0.72 ? 11.8 : 7.2));
    rbox(17, 54, 118, 9, 2, (vx, vy, px, py) => tone(px, py, 10.6));
    commit(2);

    // 4 crisp glass test tubes with distinct liquid engravings, sequential waves & bubbles
    for (let k = 0; k < 4; k++) {
      const tb = tubes[k];
      const local = ((t - k * 12) + N) % N;
      const waveAmp = local < 18 ? Math.sin(local * Math.PI / 9) * 3.5 : 0;

      rbox(tb.x - 9, 24, 19, 95, 9, (vx, vy, px, py) => {
        const surfY = tb.lvl + Math.round(Math.sin((px - tb.x) * 0.35 + ph * 2) * waveAmp);
        if (py >= surfY) {
          if (py <= surfY + 2) return 1; // crisp bright meniscus rim
          if (py === surfY + 3) return 2;
          if (vx < 0.26 && py % 5 !== 0) return 1; // glass specular highlight through liquid
          if (tb.pat === 0) return (py % 3 === 0) ? 2 : tone(px, py, 9.5);
          if (tb.pat === 1) return tone(px, py, 3.6);
          if (tb.pat === 2) return ((px + py) % 4 === 0) ? 2 : tone(px, py, 11.0);
          return ((px - py + 200) % 4 === 0) ? 2 : tone(px, py, 7.2);
        }
        if (vx < 0.14 || vx > 0.86) return tone(px, py, 4.0);
        return 1;
      });
      // Rising single bubble per tube sequentially
      if (local >= 2 && local <= 22) {
        const u = (local - 2) / 20;
        const bx = tb.x + (u > 0.5 ? 2 : -2);
        const by = 108 - Math.round(u * (108 - tb.lvl - 3));
        if (by >= tb.lvl + 2) {
          for (let oy = -2; oy <= 2; oy++) {
            for (let ox = -2; ox <= 2; ox++) {
              const d = ox * ox + oy * oy;
              if (d <= 5) setL(bx + ox, by + oy, d > 2 ? 2 : 1);
            }
          }
        }
      }
      // Flared glass rim lip
      rbox(tb.x - 11, 22, 23, 6, 2, (vx, vy, px, py) => vy < 0.45 ? 1 : tone(px, py, 5.8));
      commit(2);
    }

    // Front wooden slotted horizontal rails across tubes
    rbox(15, 54, 122, 9, 2, (vx, vy, px, py) => {
      if (vy < 0.28) return 1;
      if (py % 3 === 0 && vy > 0.35) return 2;
      return tone(px, py, vy > 0.75 ? 11.8 : 7.6);
    });
    rbox(15, 117, 122, 13, 2, (vx, vy, px, py) => {
      if (vy < 0.25) return 1;
      if (py % 4 === 0 && vy > 0.3) return 2;
      return tone(px, py, vy > 0.72 ? 12.2 : 8.0);
    });
    commit(2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return testtuberack_mono;
},
function(){
const roundflask_mono = (() => {
  // 丸底フラスコ　12fps・48コマ
  const S = 152, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = Math.max(0, y0); j <= Math.min(S - 1, y1); j++) {
      for (let i = Math.max(0, x0); i <= Math.min(S - 1, x1); i++) {
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < y0 + rd ? y0 + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const v = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    if (r > 0) {
      const r2 = r === 2 ? 5 : r * r;
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) {
          const idx = ro + i;
          if (buf[idx]) { out[idx] = buf[idx]; continue; }
          let hit = false;
          for (let oy = -r; oy <= r && !hit; oy++) {
            const sr = (j + oy) * S;
            for (let ox = -r; ox <= r; ox++) {
              if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
            }
          }
          if (hit) out[idx] = 2;
        }
      }
    } else {
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) if (buf[ro + i]) out[ro + i] = buf[ro + i];
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const cx = 76, cy = 96;
    const slosh = Math.sin(ph) * 0.14;
    out.fill(0);

    // Slender glass neck above round bulb
    rbox(cx - 11, 24, 24, 43, 2, (vx, vy, px, py) => {
      if (vx < 0.2 || vx > 0.8) return tone(px, py, 3.8);
      return 1;
    });
    // Flared top glass rim lip
    rbox(cx - 17, 17, 37, 9, 4, (vx, vy, px, py) => vy < 0.45 ? 1 : tone(px, py, 6.2));
    commit(2);

    // Round spherical glass bulb with engraved sloshing pale-purple liquid
    ell(cx, cy, 42.5, 40.5, (nx, ny, nd, px, py) => {
      const surf = 0.05 + nx * slosh + Math.sin(nx * 5.0 + ph * 2) * 0.04;
      if (nd > 0.86) return (nx + ny < 0.2) ? 1 : tone(px, py, 4.8);
      if (ny > surf) {
        if (ny < surf + 0.07) return 1;
        if (ny < surf + 0.12) return 2;
        if (ny > 0.56 || nx > 0.48) return tone(px, py, 10.6);
        if (nx < -0.2 && ny < 0.4) return tone(px, py, 4.2);
        return tone(px, py, 7.2);
      }
      return 1;
    });

    // Two rising crisp white bubbles
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      if (u > 0.86) continue;
      const p0 = u / 0.86;
      const bx = cx + (k === 0 ? -11 : 11) + Math.round(Math.sin(p0 * Math.PI * 2) * 3.2);
      const by = 122 - Math.round(p0 * 28);
      const br = k === 0 ? 4.8 : 3.8;
      ell(bx, by, br, br, (nx, ny, nd) => nd > 0.6 ? 2 : 1);
    }

    // Crisp curved glass highlight reflection arc on upper-left shoulder
    for (let k = 0; k <= 20; k++) {
      const a = 3.4 + k * 0.045;
      setL(Math.round(cx + Math.cos(a) * 32), Math.round(cy + Math.sin(a) * 30), 1);
      setL(Math.round(cx + Math.cos(a) * 30), Math.round(cy + Math.sin(a) * 28), 1);
      setL(Math.round(cx + Math.cos(a) * 28), Math.round(cy + Math.sin(a) * 26), 1);
    }
    commit(2);

    // Re-open thin inner neck glass transition so neck merges cleanly into bulb
    rbox(cx - 9, 50, 20, 18, 0, (vx, vy, px, py) => vx < 0.25 ? 1 : (vx > 0.82 ? tone(px, py, 3.0) : 1));
    commit(0);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return roundflask_mono;
}
]);
