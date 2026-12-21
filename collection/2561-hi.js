window.pixelBatch("2561-hi",[
function(){
const dragonscale_hi = (() => {
  // 竜の鱗　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeRamp(cols) { return cols.map(hex); }

  const crimson = makeRamp(["#38091b","#5c0f26","#8a142f","#b81834","#de2d3c","#f55656","#ff8d85","#ffc7c2"]);
  const gold = makeRamp(["#572410","#994e16","#d9881a","#ffc523","#ffe566","#fff6ab","#ffffff"]);
  const outD = hex("#1d0e1f"), outM = hex("#471324"), outL = hex("#8a391b");
  const white = hex("#fffefb"), warmW = hex("#fffbd0");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.34), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const faceMask = new Uint8Array(size * size);

  const cx = 82, cy = 82;
  // Tilted diagonal dragon scale shield/diamond silhouette (-36 deg axis)
  const rot = -0.68;
  const cr = Math.cos(rot), sr = Math.sin(rot);

  for (let y = 14; y < 150; y++) {
    for (let x = 14; x < 150; x++) {
      const dx = x - cx, dy = y - cy;
      // Rotate into local vertical leaf/kite frame where v=-1 is top-left root, v=+1 is bottom-right point
      const u = dx * cr - dy * sr;
      const v = dx * sr + dy * cr;
      const vn = v / 64;
      if (vn < -0.96 || vn > 1.0) continue;

      // Plump rounded diamond profile tapering to fierce point at tip (+1) and rounded crown at root (-1)
      const hw = vn < 0
        ? 46 * Math.sqrt(Math.max(0, 1 - Math.pow((vn + 0.1) / 0.88, 2)))
        : 46 * Math.pow(1 - vn, 0.72);
      const dist = Math.abs(u) / Math.max(1, hw);
      if (dist > 1.0) continue;

      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Gleaming raised golden armored rim along scale perimeter
      if (dist > 0.84 || vn > 0.84 || vn < -0.82) {
        occ[i] = 2;
        const rimLit = 0.78 - (u * 0.008) - (vn * 0.25) + (dist > 0.90 ? 0.14 : -0.10);
        baseCol[i] = sample(gold, rimLit, d);
        continue;
      }

      occ[i] = 1;
      faceMask[i] = 1;

      // Central armor keel ridge & fine curved dragon-scale growth striations
      const keel = Math.exp(-Math.pow(u / 7.5, 2));
      const rib = Math.sin((vn * 14.5 + Math.abs(u) * 0.095) * Math.PI);
      const sideGrad = -u / 48;
      let lum = 0.44 + keel * 0.28 + rib * 0.14 + sideGrad * 0.22 - vn * 0.14;
      // Sharp crisp pale crimson ridge highlight down the sunlit side of central keel
      if (u > -6 && u < 1.5 && vn > -0.7 && vn < 0.75) lum += 0.16;
      // Deep shadow along right bevel slope
      if (u > 2) lum -= 0.12;
      baseCol[i] = sample(crimson, lum, d);
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 106 ? outD : (x + y < 130) ? outL : outM;
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : warmW;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.11;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const showSheen = Math.abs(ang) <= 0.07;
    const pos = 86 + ((t * 4.5) % 162);

    for (let py = 12; py < 152; py++) {
      const ry = py - cy, dr = py * size;
      for (let px = 12; px < 152; px++) {
        const rx = px - cx;
        const sx = Math.round(rx * cos + ry * sin + cx);
        const sy = Math.round(-rx * sin + ry * cos + cy);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const si = sy * size + sx;
        let c = sprite[si];
        if (!c) continue;
        if (showSheen && faceMask[si]) {
          const dist = Math.abs((sx + sy * 0.75) - pos);
          if (dist <= 7.0) c = dist < 2.8 ? warmW : gold[4];
        }
        data[dr + px] = c;
      }
    }
    if (t >= 10 && t < 20) {
      const r = Math.round(9 * pulse(t, 10, 14, 15, 20));
      if (r >= 2) shine(56, 46, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dragonscale_hi;
},
function(){
const phoenixfeather_hi = (() => {
  // 不死鳥の羽　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeRamp(cols) { return cols.map(hex); }

  const fire = makeRamp([
    "#3b0a1a","#6e1129","#a31730","#d62735","#f2502c",
    "#f7811f","#ffad29","#ffd64f","#fff29e","#fffef0"
  ]);
  const quill = makeRamp(["#8c3e16","#d97f1a","#ffcf47","#fff7bd","#ffffff"]);
  const outD = hex("#260f1c"), outM = hex("#591826"), outL = hex("#993818");
  const white = hex("#fffefb"), warmW = hex("#fffbd0");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.34), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);

  // Curved phoenix plume rising from bottom-left (34, 140) to upper-right tip (134, 24)
  for (let y = 16; y < 148; y++) {
    for (let x = 22; x < 146; x++) {
      // Parametric distance along curved diagonal axis
      const sx0 = (x - 34) * 0.65 - (y - 140) * 0.76;
      const sy0 = (x - 34) * 0.76 + (y - 140) * 0.65;
      const t = sx0 / 150;
      if (t < -0.02 || t > 1.02) continue;

      // Graceful S-curve bend in plume spine
      const spine = Math.sin(clamp(t, 0, 1) * Math.PI * 1.15) * 9.5;
      const v = sy0 - spine;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Tapered luminous quill shaft extending down to root
      const qw = 2.6 - t * 1.6;
      if (Math.abs(v) <= qw && t >= 0 && t <= 0.92) {
        const qlum = 0.88 - Math.abs(v) / Math.max(1, qw) * 0.30 - t * 0.22;
        occ[y * size + x] = 2;
        baseCol[y * size + x] = sample(quill, qlum, d);
        continue;
      }

      // Feather vanes only bloom from t=0.22..1.0 with notched fiery edges
      if (t < 0.20) continue;
      const ft = (t - 0.20) / 0.80;
      const env = Math.sin(Math.pow(clamp(ft, 0, 1), 0.72) * Math.PI) * 28.0;
      // Distinct flame-like split barbs carved cleanly into outer vane silhouette
      const barbAngle = v > 0 ? (ft * 26 - v * 0.32) : (ft * 26 + v * 0.32);
      const notch = (Math.sin(barbAngle) > 0.78 && Math.abs(v) > env * 0.52) ? 0.24 : 0;
      // Deep central tip split notch just like phoenixfeather_16bit
      if (ft > 0.78 && Math.abs(v) < 3.5 * ((ft - 0.78) / 0.22)) continue;
      const hw = env * (1 - notch);
      if (Math.abs(v) > hw) continue;

      // Golden core near quill blending out to blazing amber -> crimson tip!
      const distOut = Math.abs(v) / Math.max(1, hw);
      const barbStr = Math.sin(barbAngle * 2.2) * 0.08;
      let heat = 0.95 - ft * 0.58 - distOut * 0.24 + barbStr;
      if (v < 0) heat += 0.07; // sunlit upper side
      occ[y * size + x] = 1;
      baseCol[y * size + x] = sample(fire, heat, d);
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 108 ? outD : y < 56 ? outM : outL;
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : warmW;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.09;
    const dy = Math.round(Math.sin(t * Math.PI / 24 + 0.8) * 2.5);
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const px0 = 42, py0 = 128;

    for (let py = 8; py < size - 6; py++) {
      const ry = py - py0 - dy, dr = py * size;
      for (let px = 12; px < size - 8; px++) {
        const rx = px - px0;
        const sx = Math.round(rx * cos + ry * sin + px0);
        const sy = Math.round(-rx * sin + ry * cos + py0);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const c = sprite[sy * size + sx];
        if (c) data[dr + px] = c;
      }
    }

    // Floating golden fire embers drifting upward from crimson tip
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 12) % 48;
      if (k < 28) {
        const p = k / 28;
        const ex = Math.round(120 + i * 6 + Math.sin(p * 6 + i) * 5.0);
        const ey = Math.round(40 - p * 22 + dy);
        const col = p < 0.3 ? fire[8] : p < 0.65 ? fire[7] : fire[5];
        for (let oy = 0; oy < (p < 0.45 ? 3 : 2); oy++) {
          for (let ox = 0; ox < (p < 0.45 ? 3 : 2); ox++) plot(ex + ox, ey + oy, col);
        }
      }
    }

    if (t >= 6 && t < 16) {
      const r = Math.round(7 * pulse(t, 6, 10, 11, 16));
      if (r >= 2) shine(104, 48 + dy, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return phoenixfeather_hi;
},
function(){
const mithrilore_hi = (() => {
  // ミスリル鉱石　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) { return cols.map(hex); }

  const stone = makeRamp(["#1a1929","#28273b","#3d3e57","#585b78","#757a99","#969cb8","#b4bad1"]);
  const mithril = makeRamp(["#384c6e","#5c7ca3","#8bb2d6","#bcdbf5","#e3f4ff","#ffffff"]);
  const outD = hex("#141121"), outM = hex("#222036"), outL = hex("#454866");
  const white = hex("#fffefb"), iceW = hex("#e2f4ff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.34), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const veinMask = new Uint8Array(size * size);
  const cx = 82, cy = 82;

  // Faceted silver-blue mithril metal chunks embedded across the rock face
  const veins = [
    { x: 78, y: 46, rx: 19, ry: 14, ang: -0.2 },
    { x: 48, y: 66, rx: 14, ry: 13, ang: 0.4 },
    { x: 112, y: 78, rx: 17, ry: 14, ang: -0.3 },
    { x: 66, y: 108, rx: 16, ry: 14, ang: 0.25 },
    { x: 104, y: 116, rx: 14, ry: 11, ang: -0.35 }
  ];

  for (let y = 18; y < 146; y++) {
    for (let x = 18; x < 146; x++) {
      const dx = x - cx, dy = y - cy;
      const ang = Math.atan2(dy, dx);
      // Craggy rounded boulder contour
      const rad = 57 + Math.sin(ang * 5 + 0.5) * 4.0 + Math.cos(ang * 7 - 0.8) * 2.5 + (noise(x * 0.08, y * 0.08) - 0.5) * 6;
      const r = Math.hypot(dx * 0.96, dy * 1.02);
      if (r > rad) continue;

      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const nx = dx / rad, ny = dy / rad;
      const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny));
      const n1 = noise(x * 0.07, y * 0.07);
      const n2 = noise(x * 0.18 + 9, y * 0.18 - 4);
      const rockLum = 0.24 + clamp(-nx * 0.45 - ny * 0.52 + nz * 0.55, 0, 1) * 0.52 + (n1 - 0.5) * 0.26 + (n2 - 0.5) * 0.12;
      occ[i] = 1;
      baseCol[i] = sample(stone, rockLum, d);

      // Check embedded faceted mithril nuggets
      for (let v = 0; v < veins.length; v++) {
        const vn = veins[v];
        const vx = x - vn.x, vy = y - vn.y;
        const ca = Math.cos(vn.ang), sa = Math.sin(vn.ang);
        const lu = vx * ca - vy * sa, lv = vx * sa + vy * ca;
        const polyD = Math.max(Math.abs(lu) / vn.rx, Math.abs(lv) / vn.ry, (Math.abs(lu) / vn.rx + Math.abs(lv) / vn.ry) * 0.74);
        if (polyD <= 1.0) {
          if (polyD > 0.88) {
            baseCol[i] = stone[0]; // dark rock socket crevice around metal crystal
          } else {
            occ[i] = 2;
            veinMask[i] = 1;
            // Crisp faceted silver-blue crystal plane shading
            const facet = (lu * 0.6 + lv * 0.8 < -2) ? 0.90 : (lu - lv * 0.7 < 0) ? 0.68 : (lv > 3 ? 0.24 : 0.45);
            const mLum = facet - (polyD > 0.74 ? 0.10 : 0);
            baseCol[i] = sample(mithril, mLum, d);
          }
          break;
        }
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 106 ? outD : y < 54 ? outL : outM;
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : iceW;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  const pts = [[48, 66], [78, 46], [66, 108], [112, 78], [104, 116]];

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Sweeping serene white sheen left -> right across exposed mithril veins
    const pos = 38 + ((t * 2.7) % 126);
    for (let y = 30; y <= 136; y++) {
      const row = y * size;
      for (let x = 28; x <= 136; x++) {
        if (!veinMask[row + x]) continue;
        const dist = Math.abs((x + y * 0.25) - pos);
        if (dist <= 6.2) data[row + x] = dist < 2.6 ? white : iceW;
      }
    }
    // Sequential crisp star glints across each nugget left -> right
    pts.forEach(([sx, sy], idx) => {
      const k = (t - idx * 8 + 48) % 48;
      if (k < 10) {
        const r = Math.round(8 * pulse(k, 0, 4, 5, 10));
        if (r >= 2) shine(sx, sy, r);
      }
    });
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mithrilore_hi;
},
function(){
const orichalcum_hi = (() => {
  // オリハルコン塊　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeRamp(cols) { return cols.map(hex); }

  const ori = makeRamp([
    "#471a18","#75241c","#a83919","#d65c1a","#eb881e","#ffb329","#ffd659","#fff09e","#fffef0"
  ]);
  const iridPink = hex("#ffa8c4"), iridLight = hex("#ffe0eb"), iridCyan = hex("#99f4ff");
  const outD = hex("#260f19"), outM = hex("#591f1c"), outL = hex("#9c491b");
  const white = hex("#fffefb"), pinkW = hex("#ffe0eb");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  const facets = [
    { pts: [[56,28],[88,24],[82,78],[28,66]], lum: 0.84, tint: 1 },
    { pts: [[88,24],[128,44],[138,76],[82,78]], lum: 0.60, tint: 0 },
    { pts: [[64,26],[96,29],[82,56],[52,48]], lum: 0.94, tint: 1 },
    { pts: [[28,66],[82,78],[72,118],[28,96]], lum: 0.44, tint: 0 },
    { pts: [[82,78],[138,76],[124,116],[72,118]], lum: 0.30, tint: 2 },
    { pts: [[28,96],[72,118],[64,138],[38,120]], lum: 0.22, tint: 0 },
    { pts: [[72,118],[124,116],[104,136],[64,138]], lum: 0.14, tint: 2 }
  ];

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const mask = new Uint8Array(size * size);

  for (let y = 18; y < 146; y++) {
    for (let x = 20; x < 146; x++) {
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      for (let f = facets.length - 1; f >= 0; f--) {
        const fc = facets[f];
        if (!inPoly(x, y, fc.pts)) continue;
        occ[i] = f + 1;
        mask[i] = 1;
        let lum = fc.lum + ((82 - x) * 0.002 + (82 - y) * 0.0025);
        // Smooth mystical pearlescent pink/aqua gradient on bevel rims instead of harsh stripes
        if (fc.tint === 1 && y < 38) {
          baseCol[i] = (x < 74) ? iridLight : (x < 88) ? iridPink : ori[7];
        } else if (fc.tint === 2 && x > 106 && y > 118) {
          baseCol[i] = (x + y > 236) ? iridCyan : iridPink;
        } else {
          baseCol[i] = sample(ori, lum, d);
        }
        break;
      }
    }
  }

  for (let y = 20; y < 144; y++) {
    for (let x = 22; x < 144; x++) {
      const i = y * size + x;
      if (!occ[i]) continue;
      if (occ[i - 1] && occ[i - 1] !== occ[i]) baseCol[i] = y < 86 ? iridLight : ori[1];
      if (occ[i - size] && occ[i - size] !== occ[i]) baseCol[i] = y < 88 ? ori[8] : ori[1];
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 108 ? outD : y < 56 ? outL : outM;
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : pinkW;
      plot(px + i, py, c); plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const pos = 52 + ((t * 3.4) % 172);
    for (let y = 24; y < 140; y++) {
      const row = y * size;
      for (let x = 26; x < 140; x++) {
        if (!mask[row + x]) continue;
        const dist = Math.abs((x + y * 0.65) - pos);
        if (dist <= 7.0) data[row + x] = dist < 3.0 ? white : iridPink;
      }
    }
    if (t >= 4 && t < 16) {
      const r = Math.round(9 * pulse(t, 4, 9, 10, 16));
      if (r >= 2) shine(68, 30, r);
    }
    if (t >= 24 && t < 36) {
      const r = Math.round(7 * pulse(t, 24, 29, 30, 36));
      if (r >= 2) shine(120, 56, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return orichalcum_hi;
},
function(){
const magicstone_hi = (() => {
  // 魔石　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeRamp(cols) { return cols.map(hex); }

  const violet = makeRamp(["#180b2e","#2e1454","#4c2280","#6f33ab","#9654d4","#bd82f2","#dfbaff","#f6e8ff"]);
  const mana = makeRamp(["#1d3880","#2661bf","#389cf0","#42dcf5","#99f4ff","#e0ffff","#ffffff"]);
  const outD = hex("#140d24"), outM = hex("#261547"), outL = hex("#58308c");
  const white = hex("#fffefb"), aquaW = hex("#e0ffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  // Faceted hexagonal mana crystal gem matching magicstone_16bit
  const outer = [[82,16],[132,56],[132,108],[82,148],[32,108],[32,56]];
  const cx = 82, cy = 82;

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);

  for (let y = 12; y < 152; y++) {
    for (let x = 28; x < 136; x++) {
      if (!inPoly(x, y, outer)) continue;
      const i = y * size + x;
      const dx = x - cx, dy = y - cy;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      occ[i] = 1;

      // Stepped inner hexagon table facet
      const innerD = Math.max(Math.abs(dx) / 28, Math.abs(dy) / 38 + Math.abs(dx) * 0.011);
      if (innerD <= 1.0) {
        let lum = 0.34 - (dx * 0.005 + dy * 0.004);
        if (innerD > 0.88) lum = dx + dy < 0 ? 0.88 : 0.14;
        baseCol[i] = sample(mana, lum, d);
      } else {
        // Crown stepped facet sectors (deep blue-violet outer bevel planes)
        let lum = 0.45;
        if (dy < -24) {
          lum = dx < 0 ? 0.82 : 0.54;
        } else if (dy > 24) {
          lum = dx < 0 ? 0.30 : 0.16;
        } else {
          lum = dx < 0 ? 0.60 : 0.24;
        }
        // Razor sharp bevel facet seam lines from center to corners
        if (Math.abs(dx) < 1.3 || (Math.abs(Math.abs(dy) - 24) < 1.3 && Math.abs(dx) > 26)) {
          lum += dx + dy < 0 ? 0.20 : -0.14;
        }
        // Crisp bright top-left specular sliver
        if (dx < -16 && dy < -14 && dx + dy * 0.8 > -46 && dx + dy * 0.8 < -36) lum = 0.94;
        baseCol[i] = sample(violet, lum, d);
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 110 ? outD : y < 52 ? outL : outM;
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r, c2) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : c2;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Breathing pale cyan magic glow radiating softly inside crystal core
    const g = 0.5 + 0.5 * Math.sin(t * Math.PI / 24);
    const rx = 14 + g * 8.5, ry = 18 + g * 9.5;
    for (let j = -28; j <= 28; j++) {
      for (let i = -22; i <= 22; i++) {
        const d = (i * i) / (rx * rx) + (j * j) / (ry * ry);
        if (d <= 0.90) {
          const val = clamp(1 - d * 0.92, 0, 1);
          const idx = Math.floor(val * 4 + 2.1);
          plot(cx + i, cy + j, mana[clamp(idx, 0, 6)]);
        }
      }
    }
    if (t >= 8 && t < 22) {
      const r = Math.round(10 * pulse(t, 8, 13, 15, 22));
      if (r >= 2) shine(cx, 24, r, aquaW);
    }
    if (t >= 28 && t < 40) {
      const r = Math.round(7 * pulse(t, 28, 33, 34, 40));
      if (r >= 2) shine(44, 52, r, aquaW);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magicstone_hi;
},
function(){
const starfragment_hi = (() => {
  // 星のかけら　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeRamp(cols) { return cols.map(hex); }

  const starR = makeRamp(["#5c2810","#9e4f16","#db8919","#ffc523","#ffdf59","#fff29e","#fffbd6","#ffffff"]);
  const outD = hex("#2e1816"), outM = hex("#6e3b17"), outL = hex("#b06e1e");
  const white = hex("#fffefb"), warmW = hex("#fffbd0");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  // 5-pointed golden translucent star crystal with the RIGHT-UPPER point cleanly chipped off!
  const cx = 82, cy = 84;
  const starPts = [];
  const rot0 = -Math.PI / 2 - 0.14;
  for (let i = 0; i < 10; i++) {
    const a = rot0 + (i * Math.PI) / 5;
    let r = i % 2 === 0 ? 64 : 26;
    if (i === 2) r = 34; // Chipped off upper-right tip!
    starPts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  // Bevel fracture notch on chipped right-upper tip
  starPts.splice(2, 1, [cx + 26, cy - 28], [cx + 38, cy - 18], [cx + 34, cy - 4]);

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const mask = new Uint8Array(size * size);

  for (let y = 14; y < 152; y++) {
    for (let x = 14; x < 152; x++) {
      if (!inPoly(x, y, starPts)) continue;
      const i = y * size + x;
      const dx = x - cx, dy = y - cy;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const ang = Math.atan2(dy, dx) - rot0;
      const normA = ((ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const sector = Math.floor(normA / (Math.PI / 5)); // 10 triangular beveled facets meeting at center!
      const rad = Math.hypot(dx, dy);

      const sectorLum = [0.96, 0.72, 0.80, 0.50, 0.36, 0.58, 0.44, 0.68, 0.82, 0.90][sector] || 0.70;
      let lum = sectorLum + (1 - rad / 64) * 0.24;
      // Crisp bright bevel ridge from center to tips
      const seam = Math.abs((normA % (Math.PI / 5)) - 0);
      if (seam < 0.04) lum += 0.14;
      // Chipped amber fracture face shimmer on upper-right edge
      if (dx > 20 && dy < 0 && dx + Math.abs(dy) > 40) lum = 0.42 + (d * 0.15);

      occ[i] = 1;
      mask[i] = 1;
      baseCol[i] = sample(starR, lum, d);
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 106 ? outD : y < 56 ? outL : outM;
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : warmW;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  const tips = [[73, 25], [22, 74], [52, 134], [122, 130]];

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 4.2);

    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const sr = sy * size, dr = y * size;
      for (let x = 0; x < size; x++) {
        const c = sprite[sr + x];
        if (c) data[dr + x] = c;
      }
    }

    const pos = 66 + ((t * 3.8) % 162);
    for (let y = 16; y < 150; y++) {
      const py = y + dy;
      if (py < 0 || py >= size) continue;
      const row = y * size, dst = py * size;
      for (let x = 16; x < 150; x++) {
        if (!mask[row + x]) continue;
        const dist = Math.abs((x + y * 0.7) - pos);
        if (dist <= 6.2) data[dst + x] = dist < 2.6 ? white : warmW;
      }
    }

    tips.forEach(([tx, ty], i) => {
      const k = (t - i * 11 + 48) % 48;
      if (k < 10) {
        const r = Math.round(8 * pulse(k, 0, 4, 5, 10));
        if (r >= 2) shine(tx, ty + dy, r);
      }
    });
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return starfragment_hi;
},
function(){
const magicdust_hi = (() => {
  // 魔法の粉　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function makeRamp(cols) { return cols.map(hex); }

  const pink = makeRamp(["#591939","#8f2854","#c7467b","#f2729a","#ffa8c4","#ffe0eb","#fffefb"]);
  const cyan = makeRamp(["#083b54","#0f6685","#1997bd","#38dcf5","#8bf4ff","#e0ffff","#fffefb"]);
  const outD = hex("#1f1126"), outM = hex("#4a1b3d"), outL = hex("#1c5875");
  const white = hex("#fffefb");

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const cx = 82;

  // Crisp neat conical pile of glistening pastel pink & cyan magic powder (no plate!)
  for (let y = 38; y < 138; y++) {
    const k = (y - 38) / 96;
    const hw = 4 + Math.pow(k, 1.02) * 60;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1.0) continue;
      // Softly rounded elliptical mound base bottom
      const baseCurve = 128 + Math.sqrt(Math.max(0, 1 - u * u)) * 10;
      if (y > baseCurve) continue;
      // Slight granular irregularity along cone edge
      const h1 = hash2(x, y);
      const h2 = hash2(x * 3 + 7, y * 5 - 3);
      if (Math.abs(u) > 0.94 && h1 > 0.65) continue;

      const i = y * size + x;
      occ[i] = 1;
      // Illuminated sunlit left cone slope, soft cool-pink/teal shadowed right slope
      const lum = clamp(0.68 - u * 0.34 - k * 0.14 + (h1 - 0.5) * 0.32, 0, 1);
      // Shimmering iridescent blend of pink & cyan granules
      const isCyan = h2 > (0.48 - (y - 80) * 0.002 + u * 0.12);
      const ramp = isCyan ? cyan : pink;
      baseCol[i] = ramp[clamp(Math.floor(lum * 6), 0, 6)];
      // Bright sparkling sugar-crystal glints embedded randomly
      if (h1 > 0.96) baseCol[i] = white;
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 122 ? outD : x > cx + 8 ? outL : outM;
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r, c2) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : c2;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  const twinkles = [
    [62, 92, pink[5]], [92, 82, cyan[5]], [74, 114, pink[6]],
    [108, 112, cyan[6]], [48, 120, pink[5]], [84, 64, cyan[5]], [116, 124, pink[6]]
  ];

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    twinkles.forEach(([sx, sy, c], idx) => {
      const k = (t + idx * 7) % 48;
      if (k < 10) {
        const r = k >= 3 && k <= 6 ? 4 : 2;
        shine(sx, sy, r, c);
      }
    });

    // Subtle magical dust motes drifting lazily up from peak and fading away
    for (let i = 0; i < 6; i++) {
      const k = (t + i * 8) % 48;
      if (k < 34) {
        const p = k / 34;
        const mx = Math.round(cx + Math.sin(p * 6 + i * 2) * (6 + p * 8));
        const my = Math.round(42 - p * 26);
        const col = i % 2 === 0 ? (p < 0.5 ? pink[5] : pink[4]) : (p < 0.5 ? cyan[5] : cyan[4]);
        const sz = p < 0.4 ? 3 : 2;
        for (let oy = 0; oy < sz; oy++) for (let ox = 0; ox < sz; ox++) plot(mx + ox, my + oy, col);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magicdust_hi;
},
function(){
const ethercrystal_hi = (() => {
  // エーテル結晶　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeRamp(cols) { return cols.map(hex); }

  const aqua = makeRamp(["#07314a","#0c5a7a","#138ab0","#20b8db","#47def7","#94f4ff","#dbffff","#ffffff"]);
  const outD = hex("#0e1a2e"), outM = hex("#0e3f5c"), outL = hex("#1e7899");
  const white = hex("#fffefb"), iceW = hex("#e0ffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.28), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const pillarMask = new Uint8Array(size * size);

  function drawPrism(cx, cy, halfW, halfH, ang, maskId) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const tipH = halfH * 0.34;
    for (let y = 12; y < 152; y++) {
      for (let x = 12; x < 152; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca - dy * sa;
        const v = dx * sa + dy * ca;
        if (Math.abs(u) > halfW || Math.abs(v) > halfH) continue;
        // Double-terminated hexagonal prism silhouette
        const topEnd = -halfH + tipH;
        const botEnd = halfH - tipH;
        let maxW = halfW;
        if (v < topEnd) maxW = halfW * ((v + halfH) / tipH);
        else if (v > botEnd) maxW = halfW * ((halfH - v) / tipH);
        if (Math.abs(u) > maxW) continue;

        const i = y * size + x;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        occ[i] = maskId;
        pillarMask[i] = maskId;

        const un = u / Math.max(1, halfW);
        // 3 clear vertical crystal facet planes (bright left, translucent cyan center, deep teal right)
        let lum = un < -0.32 ? 0.80 : un < 0.34 ? 0.52 : 0.26;
        // Chisel bevel termination highlight/shadow shift
        if (v < topEnd) lum += un < 0.1 ? 0.16 : -0.10;
        else if (v > botEnd) lum -= 0.18;
        // Razor-sharp internal translucent crystal edge line
        if (Math.abs(un + 0.32) < 0.08 || Math.abs(un - 0.34) < 0.08 || Math.abs(v - topEnd) < 1.2) {
          lum = un < 0.2 ? 0.94 : 0.16;
        }
        // Subtle vertical gradient from clear sunlit tip to deep cool root
        lum -= (v / halfH) * 0.14;
        baseCol[i] = sample(aqua, lum, d);
      }
    }
  }

  // Three bundled elongated hexagonal crystals (side pillars behind, tall central pillar front!)
  drawPrism(44, 92, 18, 46, -0.24, 2);
  drawPrism(120, 92, 18, 46, 0.24, 3);
  drawPrism(82, 82, 21, 64, 0, 1);

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        // Crisp separating seam between central and side pillars
        const oL = occ[i - 1], oR = occ[i + 1];
        if (occ[i] === 1 && ((oL && oL !== 1) || (oR && oR !== 1))) sprite[i] = outM;
        else sprite[i] = baseCol[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 118 ? outD : y < 50 ? outL : outM;
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : iceW;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // White light wave racing upward: center pillar first, then flanking side pillars!
    const sweep = (id, start) => {
      const k = t - start;
      if (k >= 0 && k < 20) {
        const yBand = 140 - k * 6.5;
        for (let y = Math.max(12, Math.floor(yBand - 7)); y <= Math.min(152, Math.ceil(yBand + 7)); y++) {
          const row = y * size;
          const dist = Math.abs(y - yBand);
          const col = dist < 2.8 ? white : iceW;
          for (let x = 16; x < 148; x++) {
            if (pillarMask[row + x] === id) data[row + x] = col;
          }
        }
      }
    };
    sweep(1, 2);
    sweep(2, 16);
    sweep(3, 16);

    if (t >= 16 && t < 26) {
      const r = Math.round(9 * pulse(t, 16, 20, 21, 26));
      if (r >= 2) shine(82, 22, r);
    }
    if (t >= 30 && t < 40) {
      const r = Math.round(6 * pulse(t, 30, 34, 35, 40));
      if (r >= 2) { shine(33, 49, r); shine(131, 49, r); }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ethercrystal_hi;
},
function(){
const darkcrystal_hi = (() => {
  // 闇の結晶　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeRamp(cols) { return cols.map(hex); }

  const obsidian = makeRamp(["#0f0b1a","#1a142c","#292040","#3d305e","#594582","#8064b0","#b294e0"]);
  const coreV = makeRamp(["#341059","#5c1e94","#8f38d4","#bd69f2","#e3adff","#f8ebff","#ffffff"]);
  const outD = hex("#0d0917"), outM = hex("#1b132e"), outL = hex("#45326e");
  const white = hex("#fffefb"), violetW = hex("#f0d6ff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.28), 0, ramp.length - 1)];
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const cx = 82, cy = 82;

  // Sharp menacing obsidian crystal main blade + jagged flanking shards matching darkcrystal_16bit
  const shardL = [[32,96],[44,58],[58,86],[46,118]];
  const shardR = [[116,52],[136,78],[124,116],[104,92]];
  const mainPoly = [[82,16],[116,46],[124,96],[82,148],[40,96],[48,46]];

  for (let y = 12; y < 152; y++) {
    for (let x = 22; x < 142; x++) {
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const dx = x - cx, dy = y - cy;

      if (inPoly(x, y, shardL)) {
        occ[i] = 2;
        baseCol[i] = sample(obsidian, x < 44 ? 0.62 : 0.24, d);
      } else if (inPoly(x, y, shardR)) {
        occ[i] = 2;
        baseCol[i] = sample(obsidian, x > 122 ? 0.14 : 0.42, d);
      }
      if (inPoly(x, y, mainPoly)) {
        occ[i] = 1;
        let lum = 0.20;
        if (dx < -6 && dy < 12) lum = 0.58 - (dx * 0.004);
        else if (dx >= -6 && dx < 16) lum = 0.34 - (dy * 0.002);
        else lum = 0.14;
        if (dy > 26) lum -= 0.10;
        // Sharp obsidian facet highlights along outer lit blade edges
        if (Math.abs(dx + 16) < 1.3 && Math.abs(dy) < 50) lum = 0.78;
        if (dx + dy * 0.6 < -48) lum += 0.20;
        baseCol[i] = sample(obsidian, lum, d);
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 112 ? outD : y < 56 ? outL : outM;
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : violetW;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Eerie slowly pulsing violet inner magic core
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 24);
    const rx = 12 + glow * 8.0, ry = 17 + glow * 9.5;
    for (let j = -28; j <= 28; j++) {
      for (let i = -22; i <= 22; i++) {
        const d = (i * i) / (rx * rx) + (j * j) / (ry * ry);
        if (d <= 0.90) {
          const val = clamp(1 - d * 0.90, 0, 1);
          const idx = Math.floor(val * 5.2 + 0.8);
          plot(cx + i, cy + j, coreV[clamp(idx, 0, 6)]);
        }
      }
    }
    // Shifting faint violet rim sheen responding to core pulse
    if (glow > 0.35) {
      const rimC = glow > 0.7 ? coreV[4] : coreV[2];
      for (let k = 0; k < 22; k++) {
        plot(48 + Math.round(k * 1.4), 46 - Math.round(k * 1.3), rimC);
        plot(41 + Math.round(k * 0.3), 86 - k, rimC);
      }
    }
    if (glow > 0.78) shine(cx, cy, Math.round(5 + (glow - 0.78) * 18));
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return darkcrystal_hi;
},
function(){
const holybranch_hi = (() => {
  // 聖なる枝　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeRamp(cols) { return cols.map(hex); }

  const bark = makeRamp(["#383e59","#5b668c","#8e9ec2","#bcc8e3","#e3ebf7","#ffffff"]);
  const goldLeaf = makeRamp(["#6e3410","#ad5e16","#e6981c","#ffc82e","#ffeb7a","#fffbd0","#ffffff"]);
  const outD = hex("#1d192b"), outM = hex("#3e415e"), outL = hex("#7d521b");
  const white = hex("#fffefb"), warmW = hex("#fffbd0");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return { dist: Math.hypot(px - (ax + vx * t), py - (ay + vy * t)), t };
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);

  function drawTwig(ax, ay, bx, by, r0, r1) {
    for (let y = Math.floor(Math.min(ay, by) - r0 - 4); y <= Math.ceil(Math.max(ay, by) + r0 + 4); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r0 - 4); x <= Math.ceil(Math.max(ax, bx) + r0 + 4); x++) {
        if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) continue;
        const { dist, t } = sdSeg(x, y, ax, ay, bx, by);
        const r = r0 + (r1 - r0) * t;
        if (dist > r) continue;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        const side = ((x - ax) * -(by - ay) + (y - ay) * (bx - ax)) / (Math.hypot(bx - ax, by - ay) * Math.max(1, r));
        const lum = 0.62 - side * 0.38;
        occ[y * size + x] = 1;
        baseCol[y * size + x] = sample(bark, lum, d);
      }
    }
  }

  // Sacred slender silver-white wooden twig curving gracefully up-right
  drawTwig(26, 138, 62, 102, 5.2, 4.4);
  drawTwig(62, 102, 98, 68, 4.4, 3.6);
  drawTwig(98, 68, 122, 48, 3.6, 2.8);
  // Slender side spur reaching up-left toward golden bud
  drawTwig(68, 94, 48, 52, 3.2, 2.2);

  // Small radiant golden fruit bud on left fork
  for (let j = -10; j <= 10; j++) {
    for (let i = -10; i <= 10; i++) {
      const r = Math.hypot(i, j);
      if (r <= 9.2) {
        const x = 46 + i, y = 48 + j;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        const lum = 0.88 - (i + j) * 0.045 - (r / 9.2) * 0.25;
        occ[y * size + x] = 2;
        baseCol[y * size + x] = sample(goldLeaf, lum, d);
      }
    }
  }

  // Two luminous sculpted golden young leaves blooming from the tip
  function drawLeaf(bx, by, ang, len, wid) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    for (let y = 14; y < 100; y++) {
      for (let x = 76; x < 154; x++) {
        const dx = x - bx, dy = y - by;
        const u = dx * ca - dy * sa;
        const v = dx * sa + dy * ca;
        if (u < 0 || u > len) continue;
        const t = u / len;
        const hw = wid * Math.sin(Math.pow(t, 0.78) * Math.PI);
        if (Math.abs(v) > hw) continue;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        const nv = Math.abs(v) / Math.max(1, hw);
        let lum = 0.76 + (v < 0 ? 0.14 : -0.10) - nv * 0.24 + (1 - t) * 0.10;
        // Central gold midrib vein + delicate angled side veins
        if (Math.abs(v) < 1.1) lum = 0.96;
        else if (Math.abs(((u - Math.abs(v) * 1.1) % 8)) < 1.0 && nv < 0.75) lum += 0.14;
        occ[y * size + x] = 2;
        baseCol[y * size + x] = sample(goldLeaf, lum, d);
      }
    }
  }
  drawLeaf(106, 58, -1.22, 38, 12.5);
  drawLeaf(114, 54, -0.05, 36, 11.5);

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        const isGold = occ[i - 1] === 2 || occ[i + 1] === 2 || occ[i - size] === 2 || occ[i + size] === 2;
        sprite[i] = isGold ? outL : y > 106 ? outD : outM;
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r, c2) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : c2;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.065;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const px0 = 32, py0 = 132;

    for (let py = 8; py < size - 6; py++) {
      const ry = py - py0, dr = py * size;
      for (let px = 8; px < size - 6; px++) {
        const rx = px - px0;
        const sx = Math.round(rx * cos + ry * sin + px0);
        const sy = Math.round(-rx * sin + ry * cos + py0);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const c = sprite[sy * size + sx];
        if (c) data[dr + px] = c;
      }
    }

    if (t >= 2 && t < 16) {
      const r = Math.round(8 * pulse(t, 2, 7, 9, 16));
      if (r >= 2) shine(116, 28, r, white);
    }
    if (t >= 18 && t < 32) {
      const r = Math.round(7 * pulse(t, 18, 23, 25, 32));
      if (r >= 2) shine(136, 52, r, warmW);
    }
    if (t >= 30 && t < 44) {
      const r = Math.round(6 * pulse(t, 30, 35, 37, 44));
      if (r >= 2) shine(45, 44, r, white);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return holybranch_hi;
}
]);
