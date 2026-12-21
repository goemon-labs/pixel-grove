window.pixelBatch("2931-hi",[
function(){
const earthglobe_hi = (() => {
  // 地球　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_SEA   = makeRamp(["#0e2861", "#1648a3", "#2275d4", "#4cb1f5", "#a8e3ff"], 12);
  const R_LAND  = makeRamp(["#1a4d2b", "#2d7d3d", "#51b052", "#94d46c", "#c9eb96"], 10);
  const R_DES   = makeRamp(["#7d5c32", "#b88f50", "#e3c07d", "#f5dfab"], 8);
  const R_CLOUD = makeRamp(["#9ab2cc", "#d1e1f2", "#eef5fc", "#ffffff"], 8);
  const OUT_D = hex("#101730"), OUT_L = hex("#4088d6");

  // Precompute spherical projection table for blazing fast frames!
  const cx = 82, cy = 82, R = 64.5;
  const x0 = Math.floor(cx - R - 2), x1 = Math.ceil(cx + R + 2);
  const y0 = Math.floor(cy - R - 2), y1 = Math.ceil(cy + R + 2);
  const inside = [];
  for (let y = y0; y <= y1; y++) {
    const ny = (y - cy) / R;
    if (Math.abs(ny) > 1.03) continue;
    for (let x = x0; x <= x1; x++) {
      const nx = (x - cx) / R;
      const r2 = nx * nx + ny * ny;
      const idx = y * S + x;
      if (r2 > 1.0) continue;
      const z = Math.sqrt(1 - r2);
      const light = clamp(-0.44 * nx - 0.36 * ny + 0.82 * z, 0, 1);
      const lon0 = Math.atan2(nx, z);
      const lat = Math.asin(clamp(ny, -1, 1));
      const rim = r2 > 0.84 && light > 0.08 ? clamp((r2 - 0.84) / 0.16, 0, 1) * light : 0;
      inside.push({ idx, x, y, lon0, lat, light, rim, r2, dit: BAYER[y & 3][x & 3] / 16 });
    }
  }
  const outlineMask = new Uint8Array(S * S);
  const occ = new Uint8Array(S * S);
  for (const p of inside) occ[p.idx] = 1;
  const outlineList = [];
  for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
    const i = y * S + x;
    if (occ[i]) continue;
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
      outlineList.push([i, (x - cx) + (y - cy) < -18 ? OUT_L : OUT_D]);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const rot = -t * Math.PI * 2 / N;
    const cRot = rot * 1.0;

    for (let k = 0; k < inside.length; k++) {
      const p = inside[k];
      const lon = p.lon0 + rot;
      const lat = p.lat;
      const clon = p.lon0 + cRot + Math.sin(lat * 4) * 0.45;
      const cv = Math.sin(clon * 2.0 + 0.8) * Math.cos(lat * 3.0 - 0.2)
               + 0.45 * Math.sin(clon * 4.0 - lat * 2.0)
               + 0.22 * Math.cos(clon * 6.0 + lat * 5.0);
      const ice = Math.abs(lat) > 1.24 + 0.08 * Math.sin(lon * 3) + 0.03 * Math.cos(lon * 6);
      if (ice || (cv > 0.90 && Math.abs(lat) < 1.18)) {
        const edgeFade = ice ? 1.0 : clamp((cv - 0.90) / 0.22, 0.3, 1.0);
        if (ice || p.dit < edgeFade) {
          data[p.idx] = shade(R_CLOUD, clamp(0.18 + p.light * 0.82, 0.08, 1.0), p.dit);
          continue;
        }
      }
      const landVal = Math.sin(lon * 1.0 + 0.3) * Math.cos(lat * 1.6 - 0.15)
                    + 0.65 * Math.sin(lon * 2.0 - 1.1 + lat * 0.8)
                    + 0.35 * Math.cos(lon * 3.0 + 0.5) * Math.sin(lat * 2.2)
                    + 0.25 * Math.sin(lat * 4.0 + lon * 1.0)
                    + 0.14 * Math.cos(lon * 6.0 - lat * 5.0);
      if (landVal > 0.20) {
        const elev = clamp((landVal - 0.20) * 0.7, 0, 0.4);
        const latBand = Math.exp(-Math.pow((lat + 0.08) / 0.34, 2));
        const desertNoise = Math.sin(lon * 2.2 + 0.7 + Math.sin(lat * 3.5) * 0.6) * 0.5 + 0.5;
        const desertBlend = latBand * desertNoise;
        if (desertBlend > 0.58 + (p.dit - 0.5) * 0.18) {
          data[p.idx] = shade(R_DES, clamp(0.14 + p.light * 0.82, 0.06, 0.99), p.dit);
        } else {
          data[p.idx] = shade(R_LAND, clamp(0.14 + p.light * 0.76 + elev * 0.25, 0.06, 0.99), p.dit);
        }
      } else {
        const shallow = landVal > 0.08 ? (landVal - 0.08) * 1.6 : 0;
        const val = clamp(0.08 + p.light * 0.64 + shallow * 0.28 + p.rim * 0.45, 0.04, 0.99);
        data[p.idx] = shade(R_SEA, val, p.dit);
      }
    }
    for (let k = 0; k < outlineList.length; k++) {
      data[outlineList[k][0]] = outlineList[k][1];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return earthglobe_hi;
},
function(){
const marsplanet_hi = (() => {
  // 火星　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_RUST = makeRamp(["#421412", "#75251a", "#ab3d24", "#d66033", "#f08c4f", "#fcbd79", "#ffe5b5"], 14);
  const R_ICE  = makeRamp(["#b0a6a6", "#dfd7d4", "#fffcfa"], 6);
  const OUT_D = hex("#241115"), OUT_L = hex("#b0623c");

  const cx = 82, cy = 82, R = 64.5;
  const x0 = Math.floor(cx - R - 2), x1 = Math.ceil(cx + R + 2);
  const y0 = Math.floor(cy - R - 2), y1 = Math.ceil(cy + R + 2);
  const inside = [], occ = new Uint8Array(S * S);
  for (let y = y0; y <= y1; y++) {
    const ny = (y - cy) / R;
    if (Math.abs(ny) > 1.03) continue;
    for (let x = x0; x <= x1; x++) {
      const nx = (x - cx) / R, r2 = nx * nx + ny * ny;
      if (r2 > 1.0) continue;
      const z = Math.sqrt(1 - r2);
      const light = clamp(-0.44 * nx - 0.34 * ny + 0.82 * z, 0, 1);
      const rim = r2 > 0.80 && light > 0.05 ? clamp((r2 - 0.80) / 0.20, 0, 1) * (0.35 + light * 0.65) : 0;
      const idx = y * S + x; occ[idx] = 1;
      inside.push({ idx, lon0: Math.atan2(nx, z), lat: Math.asin(clamp(ny, -1, 1)), light, rim, dit: BAYER[y & 3][x & 3] / 16 });
    }
  }
  const outlineList = [];
  for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
    const i = y * S + x;
    if (occ[i]) continue;
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
      outlineList.push([i, (x - cx) + (y - cy) < -18 ? OUT_L : OUT_D]);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const rot = -t * Math.PI * 2 / N;
    for (let k = 0; k < inside.length; k++) {
      const p = inside[k];
      const lon = p.lon0 + rot, lat = p.lat;
      if (lat < -1.16 + 0.08 * Math.sin(lon * 3) + 0.03 * Math.cos(lon * 7)) {
        data[p.idx] = shade(R_ICE, clamp(0.2 + p.light * 0.8, 0.1, 1.0), p.dit);
        continue;
      }
      const patch = Math.sin(lon * 1.0 - 0.4) * Math.cos(lat * 2.1 + 0.3)
                  + 0.5 * Math.cos(lon * 2.0 + 1.2)
                  + 0.35 * Math.sin(lon * 3.0 - lat * 2.5)
                  + 0.18 * Math.sin(lon * 6.0 + lat * 5.0);
      const darkBasalt = -clamp((patch - 0.22) * 0.28, 0, 0.24);
      // Subtle shallow Martian craters with lit NW rim + soft SE shade
      const cr1dx = (((lon + 1.1) % 6.28318 + 6.28318) % 6.28318 - 3.14159);
      const cr1dy = lat - 0.28;
      const d1 = Math.hypot(cr1dx, cr1dy);
      const cr2dx = (((lon + 3.4) % 6.28318 + 6.28318) % 6.28318 - 3.14159);
      const cr2dy = lat + 0.22;
      const d2 = Math.hypot(cr2dx, cr2dy);
      let crater = 0;
      if (d1 < 0.18) crater += (d1 > 0.13 ? 0.08 : -0.09) * (cr1dx + cr1dy > 0 ? -1 : 1) * 0.65 - (d1 < 0.13 ? 0.05 : 0);
      if (d2 < 0.13) crater += (d2 > 0.09 ? 0.07 : -0.08) * (cr2dx + cr2dy > 0 ? -1 : 1) * 0.60 - (d2 < 0.09 ? 0.04 : 0);
      const canyon = Math.exp(-Math.pow((lat - 0.05 - Math.sin(lon * 2) * 0.06) / 0.055, 2)) * (Math.sin(lon * 1.4 - 0.2) > 0.4 ? -0.14 : 0);
      const val = clamp(0.10 + p.light * 0.72 + darkBasalt + crater + canyon + p.rim * 0.42, 0.04, 0.99);
      data[p.idx] = shade(R_RUST, val, p.dit);
    }
    for (let k = 0; k < outlineList.length; k++) {
      data[outlineList[k][0]] = outlineList[k][1];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marsplanet_hi;
},
function(){
const jupiterplanet_hi = (() => {
  // 木星　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_BAND = makeRamp(["#42211a", "#78412b", "#ab663d", "#d49866", "#eccca0", "#fff0cf"], 14);
  const R_SPOT = makeRamp(["#691d17", "#a83324", "#dc5838", "#f7915c", "#ffc899"], 10);
  const OUT_D = hex("#261517"), OUT_L = hex("#ad8058");

  const cx = 82, cy = 82, R = 65;
  const x0 = Math.floor(cx - R - 2), x1 = Math.ceil(cx + R + 2);
  const y0 = Math.floor(cy - R - 2), y1 = Math.ceil(cy + R + 2);
  const inside = [], occ = new Uint8Array(S * S);
  for (let y = y0; y <= y1; y++) {
    const ny = (y - cy) / R;
    if (Math.abs(ny) > 1.03) continue;
    for (let x = x0; x <= x1; x++) {
      const nx = (x - cx) / R, r2 = nx * nx + ny * ny;
      if (r2 > 1.0) continue;
      const z = Math.sqrt(1 - r2);
      const light = clamp(-0.36 * nx - 0.28 * ny + 0.88 * z, 0, 1);
      const idx = y * S + x; occ[idx] = 1;
      inside.push({ idx, lon0: Math.atan2(nx, z), lat: Math.asin(clamp(ny, -1, 1)), light, dit: BAYER[y & 3][x & 3] / 16 });
    }
  }
  const outlineList = [];
  for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
    const i = y * S + x;
    if (occ[i]) continue;
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
      outlineList.push([i, (x - cx) + (y - cy) < -18 ? OUT_L : OUT_D]);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const rot = -t * Math.PI * 2 / N;
    for (let k = 0; k < inside.length; k++) {
      const p = inside[k];
      const lon = p.lon0 + rot, lat = p.lat;
      // Great Red Spot centered near front at frame 0 (dlon = lon)
      let dlon = ((lon + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      const sdx = dlon / 0.44, sdy = (lat - 0.34) / 0.21;
      const spotD = sdx * sdx + sdy * sdy;
      if (spotD < 1.0) {
        const swirl = Math.sin(Math.sqrt(spotD) * 14 + Math.atan2(sdy, sdx) * 2) * 0.1;
        const val = clamp((0.28 + (1 - spotD) * 0.62 + swirl) * (0.35 + p.light * 0.72), 0.08, 0.99);
        data[p.idx] = shade(R_SPOT, val, p.dit);
      } else {
        const wave = 0.042 * Math.sin(lon * 3 + lat * 7) + 0.022 * Math.sin(lon * 5 - lat * 12);
        const by = lat + wave;
        const b1 = Math.sin(by * 13.5) * 0.28;
        const b2 = Math.cos(by * 26.0 + Math.sin(lon * 2) * 0.3) * 0.14;
        const polar = Math.abs(by) > 1.08 ? -0.22 : 0;
        const tone = clamp(0.62 + b1 + b2 + polar, 0.18, 0.98);
        data[p.idx] = shade(R_BAND, clamp(tone * (0.28 + p.light * 0.78), 0.06, 0.99), p.dit);
      }
    }
    for (let k = 0; k < outlineList.length; k++) {
      data[outlineList[k][0]] = outlineList[k][1];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return jupiterplanet_hi;
},
function(){
const solarsystem_hi = (() => {
  // 太陽系模型　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_SUN  = makeRamp(["#a63d0c", "#e67e19", "#ffba29", "#ffe866", "#fffbe0", "#ffffff"], 12);
  const R_BLUE = makeRamp(["#112d6e", "#2265d1", "#57b8ff", "#d4f4ff"], 8);
  const R_RED  = makeRamp(["#69141b", "#bd2b30", "#f2614d", "#ffbfb0"], 8);
  const R_YELL = makeRamp(["#7a5410", "#c9921c", "#fbd33c", "#fff5b5"], 8);
  const COL_ORB_B = hex("#3a4c7a"), COL_ORB_F = hex("#7e9ed9");
  const OUT_D = hex("#16142a"), OUT_S = hex("#b85a16");

  const tmp = new Uint32Array(S * S);
  const lyr = new Uint8Array(S * S);
  function clearL() { lyr.fill(0); tmp.fill(0); }
  function commit(outC = OUT_D) {
    for (let y = 2; y < S - 2; y++) {
      const ro = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = ro + x;
        if (lyr[i]) data[i] = tmp[i];
        else if (outC && (lyr[i - 1] || lyr[i + 1] || lyr[i - S] || lyr[i + S])) data[i] = outC;
      }
    }
    clearL();
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const c = fn(nx, ny, nd, x, y, BAYER[y & 3][x & 3] / 16);
          if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
        }
      }
    }
  }

  const cx = 82, cy = 82, tilt = -0.26;
  const cs = Math.cos(tilt), sn = Math.sin(tilt);
  const orbits = [
    { rx: 32, ry: 16, speed: 3, p0: 0.4, rad: 7.4, ramp: R_BLUE },
    { rx: 46, ry: 23, speed: 2, p0: 2.3, rad: 8.6, ramp: R_RED },
    { rx: 60, ry: 30, speed: 1, p0: 5.0, rad: 9.8, ramp: R_YELL }
  ];
  function orbitPt(rx, ry, ang) {
    const lx = Math.cos(ang) * rx, ly = Math.sin(ang) * ry;
    return [cx + lx * cs - ly * sn, cy + lx * sn + ly * cs, Math.sin(ang)];
  }

  return function(frame = 0) {
    data.fill(0);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;

    const drawRingHalf = (back) => {
      const col = back ? COL_ORB_B : COL_ORB_F;
      for (const orb of orbits) {
        for (let k = 0; k < 360; k++) {
          const [px, py, z] = orbitPt(orb.rx, orb.ry, k * Math.PI * 2 / 360);
          if ((back && z < 0) || (!back && z >= 0)) {
            const ix = Math.round(px), iy = Math.round(py);
            data[iy * S + ix] = col;
            if (!back) data[(iy + 1) * S + ix] = COL_ORB_B;
          }
        }
      }
    };

    const planets = orbits.map(orb => {
      const [px, py, z] = orbitPt(orb.rx, orb.ry, orb.p0 + ph * orb.speed);
      return { ...orb, px, py, z };
    });
    const drawPlanet = (p) => {
      ell(p.px, p.py, p.rad, p.rad, (nx, ny, nd, x, y, d) => {
        const nz = Math.sqrt(Math.max(0, 1 - nd));
        const diff = clamp(-0.4 * nx - 0.4 * ny + 0.8 * nz, 0, 1);
        const spec = Math.pow(clamp(-0.32 * nx - 0.35 * ny + 0.85 * nz, 0, 1), 12);
        return shade(p.ramp, clamp(0.14 + diff * 0.72 + spec * 0.38, 0.08, 1.0), d);
      });
      commit(OUT_D);
    };

    // 1. Back orbital rings & planets behind sun
    drawRingHalf(true);
    for (const p of planets.filter(x => x.z < 0).sort((a, b) => a.z - b.z)) drawPlanet(p);

    // 2. Central gleaming golden Sun with pulsing coronal rays
    const pulse = 0.5 + 0.5 * Math.sin(ph * 4);
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + ph * 0.5;
      const rEnd = 27 + (k % 2 === 0 ? pulse * 4.5 : 1.5);
      for (let r = 21; r <= rEnd; r++) {
        const rx = Math.round(cx + Math.cos(a) * r);
        const ry = Math.round(cy + Math.sin(a) * r);
        data[ry * S + rx] = r > rEnd - 3 ? R_SUN[11] : R_SUN[8];
      }
    }
    ell(cx, cy, 20.5, 20.5, (nx, ny, nd, x, y, d) => {
      const gran = Math.sin(nx * 10 + ph * 2) * Math.cos(ny * 10 - ph * 2) * 0.05;
      return shade(R_SUN, clamp(1.0 - nd * 0.78 + gran + pulse * 0.08, 0.14, 1.0), d);
    });
    commit(OUT_S);

    // 3. Front orbital rings & planets in front of sun
    drawRingHalf(false);
    for (const p of planets.filter(x => x.z >= 0).sort((a, b) => a.z - b.z)) drawPlanet(p);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return solarsystem_hi;
},
function(){
const starwheel_hi = (() => {
  // 星座早見盤　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_SKY   = makeRamp(["#0c1438", "#162666", "#254091", "#3e6bc2"], 10);
  const R_BEZEL = makeRamp(["#7d90b5", "#b8c7e0", "#e3ecf7", "#ffffff"], 10);
  const R_BRASS = makeRamp(["#784f12", "#cfa028", "#ffec94", "#ffffff"], 6);
  const COL_LINE = hex("#7a9dd6"), COL_STAR = hex("#ffd44f"), COL_CORE = hex("#fffce0"), OUT_D = hex("#14162c");

  const stars = [
    [-28,-19,1],[-12,-31,0],[9,-26,1],[26,-12,0],[33,9,1],[16,28,0],[-7,33,1],[-28,21,0],
    [-35,0,0],[2,-9,1],[-14,9,1],[19,2,0],[-2,-42,0],[37,-26,0],[-37,-28,0],[28,33,0],
    [-23,40,0],[5,19,0],[-21,-7,0],[14,-14,0]
  ];
  const pairs = [
    [0,1],[1,2],[2,3],[4,5],[5,6],[6,7],[9,10],[10,11],[11,19],[9,19],[0,8],[8,7]
  ];

  // Pre-bake outer white bezel frame & oval aperture mask
  const cx = 82, cy = 82, R = 64.5;
  const bezel = new Uint32Array(S * S);
  const paneMask = new Uint8Array(S * S);
  const occ = new Uint8Array(S * S);
  const skyBg = new Uint32Array(S * S);

  for (let y = 12; y <= S - 13; y++) {
    const dy = y - cy;
    for (let x = 12; x <= S - 13; x++) {
      const dx = x - cx;
      const r = Math.hypot(dx, dy);
      if (r > R) continue;
      const i = y * S + x; occ[i] = 1;
      const ox = dx / 43.5, oy = (dy + 5.8) / 31.8;
      const od = ox * ox + oy * oy;
      const d = BAYER[y & 3][x & 3] / 16;
      if (od <= 1.0) {
        paneMask[i] = 1;
        skyBg[i] = shade(R_SKY, clamp(1.0 - r / 58, 0.08, 0.96), d);
      } else if (od <= 1.16) {
        bezel[i] = (dy + 5.8 < 0) ? R_BEZEL[2] : OUT_D;
      } else {
        const ang = Math.atan2(dy, dx);
        const tick = r > 52.5 && r < 60.0 && Math.abs(Math.sin(ang * 12)) < 0.08;
        const smallTick = r > 55.5 && r < 59.5 && Math.abs(Math.sin(ang * 36)) < 0.1;
        if (tick || smallTick) bezel[i] = R_BEZEL[0];
        else {
          const val = clamp(0.82 - (dx + dy) * 0.0055 - (r > 58 ? 0.18 : 0), 0.18, 0.99);
          bezel[i] = shade(R_BEZEL, val, d);
        }
      }
    }
  }
  const outlineList = [];
  for (let y = 10; y < S - 10; y++) for (let x = 10; x < S - 10; x++) {
    const i = y * S + x;
    if (!occ[i] && (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])) outlineList.push(i);
  }
  const paneList = [];
  for (let i = 0; i < S * S; i++) if (paneMask[i]) paneList.push(i);

  function lineInPane(x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, len = Math.max(1, Math.ceil(Math.hypot(vx, vy)));
    for (let k = 0; k <= len; k++) {
      const px = Math.round(x0 + vx * k / len), py = Math.round(y0 + vy * k / len);
      const i = py * S + px;
      if (paneMask[i]) data[i] = COL_LINE;
    }
  }

  return function(frame = 0) {
    data.set(bezel);
    for (let k = 0; k < paneList.length; k++) {
      const i = paneList[k]; data[i] = skyBg[i];
    }
    const t = ((frame % N) + N) % N;
    const rot = t * Math.PI * 2 / N;
    const cs = Math.cos(rot), sn = Math.sin(rot);

    const rotPts = stars.map(([sx, sy, big]) => [cx + sx * cs - sy * sn, cy + sx * sn + sy * cs, big]);
    for (const [a, b] of pairs) lineInPane(rotPts[a][0], rotPts[a][1], rotPts[b][0], rotPts[b][1]);
    for (const [px, py, big] of rotPts) {
      const ix = Math.round(px), iy = Math.round(py);
      const r = big ? 4 : 2;
      for (let d = -r; d <= r; d++) {
        const col = Math.abs(d) <= 1 ? COL_CORE : COL_STAR;
        const i1 = iy * S + ix + d, i2 = (iy + d) * S + ix;
        if (paneMask[i1]) data[i1] = col;
        if (paneMask[i2]) data[i2] = col;
      }
      if (big) {
        for (const [ox, oy] of [[-1,-1],[1,-1],[-1,1],[1,1]]) {
          const i = (iy + oy) * S + ix + ox;
          if (paneMask[i]) data[i] = COL_STAR;
        }
      }
    }
    // Center brass pivot pin
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const dist = Math.hypot(dx, dy);
      if (dist <= 5.8) {
        const i = (cy + dy) * S + (cx + dx);
        data[i] = dist > 4.6 ? OUT_D : shade(R_BRASS, clamp(0.85 - (dx + dy) * 0.08, 0.12, 1.0), BAYER[(cy + dy) & 3][(cx + dx) & 3] / 16);
      }
    }
    for (let k = 0; k < outlineList.length; k++) data[outlineList[k]] = OUT_D;

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starwheel_hi;
},
function(){
const refractortelescope_hi = (() => {
  // 天体望遠鏡　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_WHITE = makeRamp(["#5d729c", "#95abd1", "#cfdef2", "#f5f9ff", "#ffffff"], 10);
  const R_DARK  = makeRamp(["#171b2b", "#2a3147", "#485270", "#7c88a8"], 8);
  const R_LENS  = makeRamp(["#124296", "#238be0", "#78dbff", "#ffffff"], 8);
  const OUT_D = hex("#141526");

  const tmp = new Uint32Array(S * S);
  const lyr = new Uint8Array(S * S);
  function clearL() { lyr.fill(0); tmp.fill(0); }
  function commit(outC = OUT_D) {
    for (let y = 2; y < S - 2; y++) {
      const ro = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = ro + x;
        if (lyr[i]) data[i] = tmp[i];
        else if (outC && (lyr[i - 1] || lyr[i + 1] || lyr[i - S] || lyr[i + S])) data[i] = outC;
      }
    }
    clearL();
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const c = fn(nx, ny, nd, x, y, BAYER[y & 3][x & 3] / 16);
          if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r, fn) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const bx0 = Math.max(4, Math.floor(Math.min(x0, x1) - r - 1));
    const bx1 = Math.min(S - 5, Math.ceil(Math.max(x0, x1) + r + 1));
    const by0 = Math.max(4, Math.floor(Math.min(y0, y1) - r - 1));
    const by1 = Math.min(S - 5, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
      const dx = x - (x0 + vx * u), dy = y - (y0 + vy * u);
      const dist = Math.hypot(dx, dy);
      if (dist <= r) {
        const c = fn(u, dist / r, dx, dy, x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const px = 80, py = 80;
    const ang = -0.58 - 0.14 * (0.5 - 0.5 * Math.cos(ph));
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const nx = -sn, ny = cs;

    // 1. Sturdy black 3-legged tripod & horizontal spreader brace
    cap(px, py + 9, px - 39, 144, 4.1, (u, r, dx, dy, x, y, d) => shade(R_DARK, 0.72 - dx * 0.14, d));
    cap(px, py + 9, px + 2, 140, 3.6, (u, r, dx, dy, x, y, d) => shade(R_DARK, 0.35 - dx * 0.1, d));
    cap(px, py + 9, px + 43, 144, 4.1, (u, r, dx, dy, x, y, d) => shade(R_DARK, 0.72 - dx * 0.14, d));
    cap(px - 19, 112, px + 23, 112, 2.5, (u, r, dx, dy, x, y, d) => shade(R_DARK, 0.8 - dy * 0.18, d));
    commit(OUT_D);

    // 2. Equatorial mount yoke pivot
    ell(px, py, 11.5, 11.5, (lx, ly, nd, x, y, d) => shade(R_DARK, 0.78 - ly * 0.45, d));
    commit(OUT_D);

    // 3. Eyepiece rear end & elbow diagonal
    const ex = px - cs * 55, ey = py - sn * 55;
    cap(ex, ey, ex - cs * 14, ey - sn * 14, 5.0, (u, r, dx, dy, x, y, d) => shade(R_DARK, 0.65 - dy * 0.1, d));
    cap(ex - cs * 11, ey - sn * 11, ex - cs * 16 - nx * 14, ey - sn * 11 - ny * 14, 4.5, (u, r, dx, dy, x, y, d) => shade(R_DARK, 0.82 - dx * 0.1, d));
    commit(OUT_D);

    // 4. Piggybacked auxiliary finder scope on top
    const fx1 = px - cs * 30 - nx * 18, fy1 = py - sn * 30 - ny * 18;
    const fx2 = px + cs * 7 - nx * 18, fy2 = py + sn * 7 - ny * 18;
    cap(px - cs * 21, py - sn * 21, fx1 + cs * 9, fy1 + sn * 9, 2.8, () => R_DARK[1]);
    cap(px - cs * 2, py - sn * 2, fx2 - cs * 9, fy2 - sn * 9, 2.8, () => R_DARK[1]);
    cap(fx1, fy1, fx2, fy2, 4.6, (u, r, dx, dy, x, y, d) => shade(R_WHITE, clamp(0.85 - dy * 0.14, 0.12, 0.99), d));
    commit(OUT_D);

    // 5. Main slender white optical tube + mounting rings + flared dew shield
    const tx1 = px - cs * 50, ty1 = py - sn * 50;
    const tx2 = px + cs * 48, ty2 = py + sn * 48;
    cap(tx1, ty1, tx2, ty2, 9.4, (u, r, dx, dy, x, y, d) => {
      const ring = Math.abs(u - 0.42) < 0.03 || Math.abs(u - 0.58) < 0.03;
      if (ring) return shade(R_DARK, 0.65 - dy * 0.08, d);
      return shade(R_WHITE, clamp(0.82 - dy * 0.085, 0.12, 0.99), d);
    });
    const hx1 = px + cs * 41, hy1 = py + sn * 41;
    const hx2 = px + cs * 61, hy2 = py + sn * 61;
    cap(hx1, hy1, hx2, hy2, 11.8, (u, r, dx, dy, x, y, d) => {
      if (u < 0.16) return shade(R_DARK, 0.55 - dy * 0.06, d);
      return shade(R_WHITE, clamp(0.82 - dy * 0.075, 0.12, 0.99), d);
    });
    // Coated blue objective lens
    ell(hx2 + cs * 2.2, hy2 + sn * 2.2, 8.2, 10.6, (lx, ly, nd, x, y, d) => shade(R_LENS, clamp(0.55 - (lx + ly) * 0.42, 0.08, 0.98), d));
    commit(OUT_D);

    // 6. Pulsing blue-white lens sparkle glint
    const glint = 0.5 + 0.5 * Math.sin(ph * 4 + 0.7);
    if (glint > 0.35) {
      const gx = Math.round(hx2 + cs * 4), gy = Math.round(hy2 + sn * 4);
      const rad = Math.round(3 + glint * 6);
      for (let d = -rad; d <= rad; d++) {
        const col = Math.abs(d) <= 2 ? R_LENS[7] : R_LENS[4];
        data[gy * S + gx + d] = col;
        data[(gy + d) * S + gx] = col;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return refractortelescope_hi;
},
function(){
const plasmaglobe_hi = (() => {
  // プラズマ球　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_BASE = makeRamp(["#151726", "#25283d", "#454b66", "#7a82a6"], 8);
  const R_VIO  = makeRamp(["#1c1638", "#3a1f6e", "#7e2cd1", "#c85eff", "#ffffff"], 10);
  const R_CYAN = makeRamp(["#1d7acc", "#3dc8ff", "#baf2ff", "#ffffff"], 8);
  const COL_LED_R = hex("#ff3b6b"), COL_LED_V = hex("#c85eff"), OUT_D = hex("#121024");

  const tmp = new Uint32Array(S * S);
  const lyr = new Uint8Array(S * S);
  function clearL() { lyr.fill(0); tmp.fill(0); }
  function commit(outC = OUT_D) {
    for (let y = 2; y < S - 2; y++) {
      const ro = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = ro + x;
        if (lyr[i]) data[i] = tmp[i];
        else if (outC && (lyr[i - 1] || lyr[i + 1] || lyr[i - S] || lyr[i + S])) data[i] = outC;
      }
    }
    clearL();
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const c = fn(nx, ny, nd, x, y, BAYER[y & 3][x & 3] / 16);
          if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
        }
      }
    }
  }
  function poly(pts, fn) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0)); x1 = Math.min(S - 5, Math.ceil(x1));
    y0 = Math.max(4, Math.floor(y0)); y1 = Math.min(S - 5, Math.ceil(y1));
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let ins = false;
      for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
        const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
        if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) ins = !ins;
      }
      if (ins) {
        const c = fn((x - x0) / w, (y - y0) / h, x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
      }
    }
  }

  // Pre-bake static pedestal & dark glass globe
  const cx = 82, cy = 66, gR = 50.5;
  const baseBuf = new Uint32Array(S * S);
  poly([[49, 109], [115, 109], [124, 144], [40, 144]], (u, v, x, y, d) => {
    const lip = v < 0.16 ? 0.25 : 0;
    return shade(R_BASE, clamp(0.68 - Math.abs(u - 0.3) * 0.8 + lip - v * 0.22, 0.08, 0.96), d);
  });
  commit(OUT_D);
  ell(cx, cy, gR, gR, (nx, ny, nd, x, y, d) => {
    if (nd > 0.89) return shade(R_CYAN, nx + ny < 0 ? 0.65 : 0.25, d);
    return shade(R_VIO, clamp(0.28 - nd * 0.26, 0.02, 0.35), d);
  });
  commit(OUT_D);
  baseBuf.set(data);

  return function(frame = 0) {
    data.set(baseBuf);
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;

    // Power LED blink
    const ledC = (t % 12 < 6) ? COL_LED_R : COL_LED_V;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4.5) data[(130 + dy) * S + 82 + dx] = ledC;
    }

    // 7 writhing violet & cyan plasma discharge tendrils inside glass sphere
    for (let k = 0; k < 7; k++) {
      const seed = k * 2.13 + Math.floor(t / 2) * 0.45;
      const baseAng = k * Math.PI * 2 / 7 + Math.sin(ph + k * 1.4) * 0.52;
      const isCyan = (k & 1) === 1;
      const ca = Math.cos(baseAng), sa = Math.sin(baseAng);
      for (let s = 8; s <= 46; s++) {
        const u = s / 46;
        const wiggle = Math.sin(u * 9.5 + seed * 3.1) * 5.8 * Math.sin(u * Math.PI);
        const ax = Math.round(cx + ca * s - sa * wiggle);
        const ay = Math.round(cy + sa * s + ca * wiggle);
        if (Math.hypot(ax - cx, ay - cy) < gR - 2.2) {
          const core = isCyan ? (u > 0.78 ? R_CYAN[7] : R_CYAN[5]) : (u > 0.78 ? R_VIO[9] : R_VIO[7]);
          const glow = isCyan ? R_CYAN[2] : R_VIO[4];
          data[ay * S + ax] = core;
          data[ay * S + ax + 1] = glow;
          data[(ay + 1) * S + ax] = glow;
        }
      }
      // Discharge contact flare on inner glass wall
      const tx = Math.round(cx + ca * 45.5), ty = Math.round(cy + sa * 45.5);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.5) {
          data[(ty + dy) * S + tx + dx] = (dx === 0 && dy === 0) ? R_VIO[9] : (isCyan ? R_CYAN[4] : R_VIO[6]);
        }
      }
    }

    // Electrode stem & glowing central sphere
    for (let y = cy + 9; y <= 112; y++) {
      const hw = 4 + ((y - cy - 9) * 0.14) | 0;
      for (let x = cx - hw; x <= cx + hw; x++) {
        data[y * S + x] = x < cx ? R_BASE[2] : R_BASE[1];
      }
    }
    for (let dy = -10; dy <= 10; dy++) for (let dx = -10; dx <= 10; dx++) {
      const dist = Math.hypot(dx, dy);
      if (dist <= 9.8) {
        data[(cy + dy) * S + cx + dx] = shade(R_VIO, clamp(1.0 - dist / 10.5, 0.3, 1.0), BAYER[(cy + dy) & 3][(cx + dx) & 3] / 16);
      }
    }

    // Crisp curved double glass highlight arcs on upper-left
    for (let k = 0; k <= 26; k++) {
      const a = 3.5 + k * 0.036;
      const hx1 = Math.round(cx + Math.cos(a) * 39), hy1 = Math.round(cy + Math.sin(a) * 39);
      data[hy1 * S + hx1] = R_CYAN[7];
      data[hy1 * S + hx1 + 1] = R_CYAN[7];
      if (k > 5 && k < 21) {
        const hx2 = Math.round(cx + Math.cos(a) * 35), hy2 = Math.round(cy + Math.sin(a) * 35);
        data[hy2 * S + hx2] = R_CYAN[5];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plasmaglobe_hi;
},
function(){
const teslacoil_hi = (() => {
  // テスラコイル　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_BASE = makeRamp(["#1a1d2e", "#2d334d", "#556080", "#8d9ab8"], 8);
  const R_COPP = makeRamp(["#471d0e", "#873918", "#c26127", "#f0994a", "#ffd48c"], 10);
  const R_SILV = makeRamp(["#5d7094", "#9ab0d1", "#dbe7f7", "#ffffff"], 10);
  const R_BOLT = makeRamp(["#1870d4", "#54c8ff", "#d4f7ff", "#ffffff"], 8);
  const OUT_D = hex("#161224"), OUT_B = hex("#1c63c4");

  const tmp = new Uint32Array(S * S);
  const lyr = new Uint8Array(S * S);
  function clearL() { lyr.fill(0); tmp.fill(0); }
  function commit(outC = OUT_D) {
    for (let y = 2; y < S - 2; y++) {
      const ro = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = ro + x;
        if (lyr[i]) data[i] = tmp[i];
        else if (outC && (lyr[i - 1] || lyr[i + 1] || lyr[i - S] || lyr[i + S])) data[i] = outC;
      }
    }
    clearL();
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const c = fn(nx, ny, nd, x, y, BAYER[y & 3][x & 3] / 16);
          if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
        }
      }
    }
  }
  function rbox(x0, y0, w, h, rad, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      const dx = x < x0 + rad ? x0 + rad - x : (x > x1 - rad ? x - (x1 - rad) : 0);
      const dy = y < y0 + rad ? y0 + rad - y : (y > y1 - rad ? y - (y1 - rad) : 0);
      if (dx * dx + dy * dy <= rad * rad + 0.35) {
        const c = fn((x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1), x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
      }
    }
  }

  const cx = 82;
  const baseBuf = new Uint32Array(S * S);
  // Pre-bake base pedestal, copper secondary coil, collar & silver toroid
  rbox(43, 126, 78, 19, 4, (u, v, x, y, d) => shade(R_BASE, 0.72 - v * 0.45 - Math.abs(u - 0.35) * 0.25, d));
  rbox(52, 114, 60, 14, 3, (u, v, x, y, d) => shade(R_BASE, 0.85 - v * 0.5 - Math.abs(u - 0.35) * 0.25, d));
  commit(OUT_D);
  rbox(66, 56, 32, 60, 3, (u, v, x, y, d) => {
    const wire = Math.sin(y * 1.65) * 0.22;
    const cyl = Math.cos((u - 0.34) * Math.PI * 1.15);
    return shade(R_COPP, clamp(0.18 + cyl * 0.65 + wire, 0.06, 0.99), d);
  });
  commit(OUT_D);
  rbox(70, 48, 24, 11, 2, (u, v, x, y, d) => shade(R_BASE, 0.78 - Math.abs(u - 0.3) * 0.8, d));
  commit(OUT_D);
  ell(cx, 37, 33, 14.5, (nx, ny, nd, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nd));
    const diff = clamp(-0.3 * nx - 0.45 * ny + 0.82 * nz, 0, 1);
    const spec = Math.pow(clamp(-0.28 * nx - 0.42 * ny + 0.86 * nz, 0, 1), 10);
    return shade(R_SILV, clamp(0.16 + diff * 0.72 + spec * 0.4, 0.08, 1.0), d);
  });
  ell(cx, 33.5, 11, 4.2, (nx, ny, nd, x, y, d) => shade(R_SILV, 0.32 + ny * 0.28, d));
  commit(OUT_D);
  baseBuf.set(data);

  function drawBolt(dir, seed, t, phaseOff) {
    const localT = (t + phaseOff) % 12;
    if (localT > 8) return;
    const reach = 26 + ((localT * 7 + Math.round(seed * 11)) % 11);
    let bx = cx + dir * 30, by = 37;
    for (let s = 1; s <= reach; s++) {
      bx += dir;
      by += Math.round((Math.sin(s * 0.9 + seed + Math.floor(t / 2)) + Math.cos(s * 2.3 + seed * 1.7 + t * 0.7)) * 2.0);
      if (bx < 10 || bx >= S - 10 || by < 10 || by >= S - 10) break;
      const i = by * S + bx;
      lyr[i] = 1; tmp[i] = R_BOLT[7];
      lyr[i - S] = 1; tmp[i - S] = R_BOLT[4];
      lyr[i + S] = 1; tmp[i + S] = R_BOLT[1];
    }
    if (localT < 6) {
      let fx = cx + dir * 44, fy = 37 + Math.round(Math.sin(seed + t) * 4);
      for (let s = 0; s < 12; s++) {
        fx += dir;
        fy += (s % 2 === 0 ? -1 : 1) * (s < 6 ? 2 : 1);
        if (fx >= 10 && fx < S - 10 && fy >= 10 && fy < S - 10) {
          const i = fy * S + fx;
          lyr[i] = 1; tmp[i] = R_BOLT[5];
        }
      }
    }
    commit(OUT_B);
  }

  return function(frame = 0) {
    data.set(baseBuf);
    clearL();
    const t = ((frame % N) + N) % N;
    drawBolt(-1, 1.4, t, 0);
    drawBolt(1, 3.8, t, 3);
    // Keep toroid edge crisp over bolt root
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return teslacoil_hi;
},
function(){
const testtuberack_hi = (() => {
  // 試験管ラック　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_WOOD  = makeRamp(["#422414", "#704022", "#a86736", "#d99959", "#f2c388"], 10);
  const R_GLASS = makeRamp(["#7f9ec4", "#bfd6ed", "#ebf5ff", "#ffffff"], 8);
  const tubes = [
    { x: 40, lvl: 80, ramp: makeRamp(["#751421", "#bd2634", "#f0484e", "#ff9e94", "#ffe3df"], 10) },
    { x: 68, lvl: 70, ramp: makeRamp(["#7d530e", "#c99219", "#f7cc34", "#ffec94", "#fffce0"], 10) },
    { x: 96, lvl: 75, ramp: makeRamp(["#0f3880", "#1b6fd4", "#3ba8f5", "#99deff", "#e6faff"], 10) },
    { x: 124, lvl: 66, ramp: makeRamp(["#13522b", "#209448", "#48d46c", "#9effb0", "#e6ffeb"], 10) }
  ];
  const OUT_D = hex("#1e141a");

  const tmp = new Uint32Array(S * S);
  const lyr = new Uint8Array(S * S);
  function clearL() { lyr.fill(0); tmp.fill(0); }
  function commit(outC = OUT_D) {
    for (let y = 2; y < S - 2; y++) {
      const ro = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = ro + x;
        if (lyr[i]) data[i] = tmp[i];
        else if (outC && (lyr[i - 1] || lyr[i + 1] || lyr[i - S] || lyr[i + S])) data[i] = outC;
      }
    }
    clearL();
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const c = fn(nx, ny, nd, x, y, BAYER[y & 3][x & 3] / 16);
          if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
        }
      }
    }
  }
  function rbox(x0, y0, w, h, rad, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      const dx = x < x0 + rad ? x0 + rad - x : (x > x1 - rad ? x - (x1 - rad) : 0);
      const dy = y < y0 + rad ? y0 + rad - y : (y > y1 - rad ? y - (y1 - rad) : 0);
      if (dx * dx + dy * dy <= rad * rad + 0.35) {
        const c = fn((x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1), x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;

    // 1. Back wooden rack pillars & shelf
    rbox(16, 58, 9, 80, 2, (u, v, x, y, d) => shade(R_WOOD, 0.85 - u * 0.55 + Math.sin(y * 0.35) * 0.06, d));
    rbox(139, 58, 9, 80, 2, (u, v, x, y, d) => shade(R_WOOD, 0.85 - u * 0.55 + Math.sin(y * 0.35) * 0.06, d));
    rbox(14, 126, 136, 14, 3, (u, v, x, y, d) => shade(R_WOOD, 0.88 - v * 0.58 + Math.sin(x * 0.14) * 0.05, d));
    rbox(18, 58, 128, 9, 2, (u, v, x, y, d) => shade(R_WOOD, 0.28 + v * 0.1, d));
    commit(OUT_D);

    // 2. 4 glass test tubes with red, yellow, blue, green liquids & sequential bubbles
    for (let k = 0; k < 4; k++) {
      const tb = tubes[k];
      const delay = k * 12;
      const local = ((t - delay) + N) % N;
      const waveAmp = local < 22 ? Math.sin(local * Math.PI / 11) * 3.8 : 0.4;

      rbox(tb.x - 10, 26, 21, 102, 10, (u, v, x, y, d) => {
        const surfY = tb.lvl + Math.sin((x - tb.x) * 0.32 + ph * 2) * waveAmp;
        if (y >= surfY) {
          if (y < surfY + 3.2) return shade(tb.ramp, 0.88 - Math.abs(u - 0.35) * 0.35, d);
          const cyl = Math.cos((u - 0.32) * Math.PI * 1.1);
          return shade(tb.ramp, clamp(0.18 + cyl * 0.62 - (v - 0.5) * 0.18, 0.08, 0.96), d);
        }
        const edge = u < 0.16 || u > 0.84;
        if (edge) return shade(R_GLASS, 0.2 + (u < 0.2 ? 0.35 : 0), d);
        return shade(R_GLASS, 0.68 - Math.abs(u - 0.4) * 0.35, d);
      });
      // Rising single bubble per tube
      if (local >= 2 && local <= 24) {
        const u = (local - 2) / 22;
        const bx = tb.x + Math.sin(u * Math.PI * 2) * 3.5;
        const by = 114 - u * (114 - tb.lvl - 3);
        if (by >= tb.lvl) {
          ell(bx, by, 3.0, 3.0, (nx, ny, nd, x, y, d) => ny < 0 ? R_GLASS[7] : tb.ramp[7]);
        }
      }
      // Crisp curved vertical glass specular streak
      for (let py = 33; py <= 116; py++) {
        if (py % 9 < 7) {
          lyr[py * S + tb.x - 5] = 1; tmp[py * S + tb.x - 5] = R_GLASS[7];
          lyr[py * S + tb.x - 4] = 1; tmp[py * S + tb.x - 4] = R_GLASS[7];
        }
      }
      // Flared glass rim lip
      rbox(tb.x - 12, 23, 25, 7, 3, (u, v, x, y, d) => shade(R_GLASS, 0.96 - v * 0.68, d));
      commit(OUT_D);
    }

    // 3. Front wooden upper slotted rail & lower shelf
    rbox(16, 58, 132, 9, 2, (u, v, x, y, d) => shade(R_WOOD, 0.92 - v * 0.56 + Math.sin(x * 0.16) * 0.05, d));
    rbox(16, 126, 132, 14, 3, (u, v, x, y, d) => shade(R_WOOD, 0.92 - v * 0.6 + Math.sin(x * 0.15) * 0.05, d));
    commit(OUT_D);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return testtuberack_hi;
},
function(){
const roundflask_hi = (() => {
  // 丸底フラスコ　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_GLASS = makeRamp(["#6d8fb8", "#a8c7e6", "#d9ecfa", "#f5faff", "#ffffff"], 10);
  const R_LIQ   = makeRamp(["#4f2982", "#7c4ab8", "#ad7ae8", "#d6b8fa", "#f5ebff"], 12);
  const OUT_D = hex("#16162e");

  const tmp = new Uint32Array(S * S);
  const lyr = new Uint8Array(S * S);
  function clearL() { lyr.fill(0); tmp.fill(0); }
  function commit(outC = OUT_D) {
    for (let y = 2; y < S - 2; y++) {
      const ro = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = ro + x;
        if (lyr[i]) data[i] = tmp[i];
        else if (outC && (lyr[i - 1] || lyr[i + 1] || lyr[i - S] || lyr[i + S])) data[i] = outC;
      }
    }
    clearL();
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const c = fn(nx, ny, nd, x, y, BAYER[y & 3][x & 3] / 16);
          if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
        }
      }
    }
  }
  function rbox(x0, y0, w, h, rad, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      const dx = x < x0 + rad ? x0 + rad - x : (x > x1 - rad ? x - (x1 - rad) : 0);
      const dy = y < y0 + rad ? y0 + rad - y : (y > y1 - rad ? y - (y1 - rad) : 0);
      if (dx * dx + dy * dy <= rad * rad + 0.35) {
        const c = fn((x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1), x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const cx = 82, cy = 102;
    const slosh = Math.sin(ph) * 0.14;

    // 1. Slender glass neck & flared lip
    rbox(cx - 12, 24, 25, 48, 3, (u, v, x, y, d) => {
      if (u < 0.18 || u > 0.82) return shade(R_GLASS, u < 0.2 ? 0.55 : 0.15, d);
      if (u < 0.36) return R_GLASS[9];
      return shade(R_GLASS, 0.65 - Math.abs(u - 0.5) * 0.4, d);
    });
    rbox(cx - 19, 17, 39, 10, 4, (u, v, x, y, d) => shade(R_GLASS, 0.96 - v * 0.68, d));
    commit(OUT_D);

    // 2. Plump round glass bulb filled with gentle sloshing pale-violet liquid
    ell(cx, cy, 45.5, 43, (nx, ny, nd, x, y, d) => {
      const surf = 0.05 + nx * slosh + Math.sin(nx * 5.0 + ph * 2) * 0.04;
      if (nd > 0.86) return shade(R_GLASS, nx + ny < 0.2 ? 0.82 : 0.18, d);
      if (ny > surf) {
        if (ny < surf + 0.08) return shade(R_LIQ, 0.94 - Math.abs(nx) * 0.18, d);
        const nz = Math.sqrt(Math.max(0, 1 - nd));
        const diff = clamp(-0.4 * nx - 0.4 * ny + 0.8 * nz, 0, 1);
        const rim = nd > 0.72 && (nx + ny > 0.2) ? 0.18 : 0;
        return shade(R_LIQ, clamp(0.14 + diff * 0.68 + rim, 0.08, 0.96), d);
      }
      return shade(R_GLASS, 0.76 - nd * 0.25, d);
    });
    // Two rising bubbles
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      if (u > 0.86) continue;
      const p0 = u / 0.86;
      const bx = cx + (k === 0 ? -12 : 12) + Math.sin(p0 * Math.PI * 2) * 3.5;
      const by = 132 - p0 * 30;
      const br = k === 0 ? 4.8 : 3.8;
      ell(bx, by, br, br, (nx, ny, nd, x, y, d) => ny < -0.1 && nx < 0.1 ? R_GLASS[9] : R_LIQ[9]);
    }
    // Glossy curved left glass reflection arc
    for (let k = 0; k <= 24; k++) {
      const a = 3.45 + k * 0.042;
      const rx1 = Math.round(cx + Math.cos(a) * 34), ry1 = Math.round(cy + Math.sin(a) * 32);
      lyr[ry1 * S + rx1] = 1; tmp[ry1 * S + rx1] = R_GLASS[9];
      lyr[ry1 * S + rx1 + 1] = 1; tmp[ry1 * S + rx1 + 1] = R_GLASS[9];
      if (k > 4 && k < 20) {
        const rx2 = Math.round(cx + Math.cos(a) * 30), ry2 = Math.round(cy + Math.sin(a) * 28);
        lyr[ry2 * S + rx2] = 1; tmp[ry2 * S + rx2] = R_GLASS[9];
      }
    }
    commit(OUT_D);

    // Smooth open neck-to-bulb interior glass transition
    rbox(cx - 10, 50, 21, 18, 0, (u, v, x, y, d) => u < 0.3 ? R_GLASS[9] : shade(R_GLASS, 0.72 - u * 0.25, d));
    commit(0);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roundflask_hi;
}
]);
