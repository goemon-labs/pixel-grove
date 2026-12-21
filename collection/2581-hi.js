window.pixelBatch("2581-hi",[
function(){
const worldtreeleaf_hi = (() => {
  // 世界樹の葉　12fps・48コマ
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

  const leafR = makeRamp(["#053328","#085c42","#0d8f56","#22c975","#5ee894","#a6f7c2","#e0ffeb"]);
  const gold = makeRamp(["#8c4314","#d68516","#ffc523","#ffed76","#fffbd0","#ffffff"]);
  const stemR = makeRamp(["#452216","#783e1f","#ad622c"]);
  const outD = hex("#0f1f1d"), outM = hex("#0a4a37"), outL = hex("#1b8252");
  const white = hex("#fffefb"), warmW = hex("#fffbd0");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const veinMask = new Uint8Array(size * size);

  // Leaf blade angled up-right from stem (26,138) to crisp tip (138,26)
  const bx = 38, by = 126;
  const ca = Math.cos(0.785), sa = Math.sin(0.785); // rotate into local leaf space

  for (let y = 14; y < 150; y++) {
    for (let x = 14; x < 150; x++) {
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Short wooden petiole stem curving at bottom-left
      const ds = sdSeg(x, y, 22, 140, 44, 120);
      if (ds <= 4.2 && y >= 118) {
        occ[i] = 3;
        baseCol[i] = sample(stemR, 0.72 - ds * 0.14, d);
        continue;
      }

      const dx = x - bx, dy = y - by;
      const u = dx * ca - dy * sa;
      const v = dx * sa + dy * ca;
      if (u < 0 || u > 136) continue;
      const t = u / 136;
      // Graceful plump oval leaf tapering smoothly to curved sacred tip
      const hw = 46 * Math.sin(Math.pow(t, 0.72) * Math.PI);
      if (Math.abs(v) > hw) continue;

      const nv = Math.abs(v) / Math.max(1, hw);
      occ[i] = 1;
      // Sunlit emerald upper half, rich deep jade lower half
      let lum = 0.58 + (v < 0 ? 0.16 : -0.14) - nv * 0.22 + (1 - t) * 0.08;
      if (nv > 0.86) lum -= 0.14;
      // Fine subtle organic leaf blade ripple
      lum += Math.sin((u - Math.abs(v) * 0.8) * 0.22) * 0.05;

      // Check luminous golden central midrib & symmetrical branching side veins!
      const midW = 3.2 * (1 - t * 0.65);
      let isVein = Math.abs(v) <= midW;
      if (!isVein && t > 0.12 && t < 0.86) {
        for (let k = 0; k < 5; k++) {
          const vu = 20 + k * 21;
          const vLen = hw * 0.82;
          const du = u - vu;
          const dv = Math.abs(v);
          const vLine = Math.abs(dv * 0.82 - du * 0.96);
          if (du > 0 && dv < vLen && vLine < 1.8 - t * 0.6) { isVein = true; break; }
        }
      }
      if (isVein) {
        occ[i] = 2; veinMask[i] = 1;
        baseCol[i] = sample(gold, 0.74 - Math.abs(v) * 0.008 + (1 - t) * 0.10, d);
      } else {
        baseCol[i] = sample(leafR, lum, d);
      }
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
      plot(px + i, py, c); plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.055;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const px0 = 32, py0 = 132;
    const pos = 12 + ((t * 3.8) % 136);
    const showPulse = Math.abs(ang) < 0.036;

    for (let py = 8; py < size - 6; py++) {
      const ry = py - py0, dr = py * size;
      for (let px = 8; px < size - 6; px++) {
        const rx = px - px0;
        const sx = Math.round(rx * cos + ry * sin + px0);
        const sy = Math.round(-rx * sin + ry * cos + py0);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const si = sy * size + sx;
        let c = sprite[si];
        if (!c) continue;
        if (showPulse && veinMask[si] && Math.abs((sx - sy) + 82 - pos) < 10) {
          c = white;
        }
        data[dr + px] = c;
      }
    }
    if (t >= 26 && t < 38) {
      const r = Math.round(8 * pulse(t, 26, 31, 32, 38));
      if (r >= 2) shine(128, 34, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return worldtreeleaf_hi;
},
function(){
const moonstone_hi = (() => {
  // 月長石　12fps・48コマ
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

  const pearl = makeRamp(["#4e567a","#7c89ad","#aab8d9","#ced8eb","#e6ecf7","#f6f8fd","#ffffff"]);
  const moonBlue = makeRamp(["#85daff","#b8edff","#e0ffff","#ffffff"]);
  const outD = hex("#1b1a30"), outM = hex("#383d5e"), outL = hex("#7a88b0");
  const white = hex("#fffefb"), iceW = hex("#e0ffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.34), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const mask = new Uint8Array(size * size);
  const cx = 82, cy = 82;

  // Smoothly polished oval milky-white cabochon moonstone matching moonstone_16bit
  for (let y = 14; y < 150; y++) {
    for (let x = 28; x < 136; x++) {
      const dx = (x - cx) / 48, dy = (y - cy) / 62;
      const r = Math.hypot(dx, dy);
      if (r > 1.0) continue;
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const dz = Math.sqrt(Math.max(0.04, 1 - r * r));
      const light = clamp(-dx * 0.45 - dy * 0.48 + dz * 0.72, 0, 1);
      let lum = 0.24 + light * 0.70;
      // Soft icy blue bounce reflection along lower edge
      if (dy > 0.55 && r < 0.90) lum += 0.14;
      occ[i] = 1; mask[i] = 1;
      baseCol[i] = sample(pearl, lum, d);
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 110 ? outD : (x + y < 130) ? outL : outM;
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
      plot(px + i, py, c); plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Mystical adularescent blue-white moonlight band gliding smoothly across cabochon face
    const bx = cx + Math.sin(t * Math.PI / 24) * 19.5;
    for (let y = 24; y < 140; y++) {
      const row = y * size;
      const distY = Math.abs(y - cy) / 56;
      const scale = 1.0 - distY * 0.38 + 0.1;
      for (let x = 32; x < 132; x++) {
        if (!mask[row + x]) continue;
        const d = Math.abs((x - bx) + (y - cy) * 0.25) / scale;
        if (d < 5.5) data[row + x] = moonBlue[3];
        else if (d < 11.5 && ((x + y) & 1) === 0) data[row + x] = moonBlue[2];
        else if (d < 18.0 && ((x + y) % 3) === 0) data[row + x] = moonBlue[0];
      }
    }
    if (t >= 10 && t < 24) {
      const r = Math.round(9 * pulse(t, 10, 16, 17, 24));
      if (r >= 2) shine(62, 48, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return moonstone_hi;
},
function(){
const sunstone_hi = (() => {
  // 太陽石　12fps・48コマ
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
  function makeRamp(cols) { return cols.map(hex); }

  const sunR = makeRamp(["#5e1612","#992e16","#cf5517","#f2821b","#ffae24","#ffd447","#fff099","#fffef0"]);
  const outD = hex("#2e1014"), outM = hex("#6e2414"), outL = hex("#b85818");
  const white = hex("#fffefb"), warmW = hex("#fffbd0");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const cx = 82, cy = 82;

  // Smooth round cabochon glowing orange & gold sunstone matching sunstone_16bit
  for (let y = 18; y < 146; y++) {
    for (let x = 18; x < 146; x++) {
      const dx = (x - cx) / 59, dy = (y - cy) / 59;
      const r = Math.hypot(dx, dy);
      if (r > 1.0) continue;
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const dz = Math.sqrt(Math.max(0.04, 1 - r * r));
      const dotL = clamp(-dx * 0.48 - dy * 0.48 + dz * 0.72, 0, 1);
      let lum = 0.24 + dotL * 0.62 + (1 - r) * 0.16;
      // Smooth curved upper-left specular highlight arc
      const sp = Math.hypot((dx + 0.36) * 1.1, (dy + 0.38) * 1.0);
      if (sp < 0.16) lum = 0.98;
      // Embedded subtle golden aventurescence flakes inside stone
      if (hash2(x * 3, y * 3) > 0.97 && r < 0.88) lum = Math.min(1, lum + 0.36);
      occ[i] = 1;
      baseCol[i] = sample(sunR, lum, d);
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

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : warmW;
      plot(px + i, py, c); plot(px, py + i, c);
    }
  }

  const flecks = [
    [58, 66], [76, 48], [100, 60], [112, 86], [92, 108], [62, 106], [46, 86], [106, 102]
  ];

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Warm breathing solar glow core inside stone
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 24);
    const maxR = 14 + glow * 11;
    for (let j = -26; j <= 26; j++) {
      for (let i = -26; i <= 26; i++) {
        const d = Math.hypot(i, j);
        if (d <= maxR) {
          const c = d < maxR * 0.35 ? sunR[6] : d < maxR * 0.68 ? sunR[5] : sunR[4];
          plot(cx + i, cy + j, c);
        }
      }
    }

    // Sequentially twinkling golden dust flakes inside sunstone
    flecks.forEach(([fx, fy], idx) => {
      const k = (t + idx * 6) % 48;
      if (k < 10) {
        const r = k >= 3 && k <= 6 ? 4 : 2;
        shine(fx, fy, r);
      }
    });
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sunstone_hi;
},
function(){
const circuitcell_hi = (() => {
  // 量子チップ　12fps・48コマ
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

  const pcb = makeRamp(["#111226","#1b2042","#283363","#3c4d8a"]);
  const frameM = makeRamp(["#1d1e33","#343854","#555e82","#8795bd","#c3d4eb"]);
  const gold = makeRamp(["#9e5214","#e0981b","#ffc82e","#fff29e","#ffffff"]);
  const cyan = makeRamp(["#0f6d91","#22bee0","#7defff","#e0ffff","#ffffff"]);
  const outD = hex("#110e1f"), outM = hex("#202445"), outL = hex("#45548a");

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
  function sdSeg(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
  }

  // Oblique hexagonal dark navy PCB circuit board matching circuitcell_16bit
  const cx = 82, cy = 80;
  const hexTop = [[46,32],[118,32],[148,80],[118,128],[46,128],[16,80]];
  const hexEdge = [[16,80],[46,128],[118,128],[148,80],[148,92],[118,140],[46,140],[16,92]];

  const traces = [
    [[82,80],[30,80]], [[82,80],[134,80]],
    [[64,62],[52,42],[44,42]], [[100,62],[112,42],[120,42]],
    [[64,98],[52,118],[44,118]], [[100,98],[112,118],[120,118]]
  ];
  const pads = [[44,42],[120,42],[30,80],[134,80],[44,118],[120,118]];

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const traceMask = new Uint8Array(size * size);

  for (let y = 26; y < 146; y++) {
    for (let x = 12; x < 152; x++) {
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      if (inPoly(x, y, hexEdge)) {
        occ[i] = 1;
        baseCol[i] = sample(pcb, 0.14 + (x < 60 ? 0.14 : 0), d);
      }
      if (inPoly(x, y, hexTop)) {
        occ[i] = 2;
        let lum = 0.58 - (x - 16) * 0.002 - (y - 32) * 0.003;
        // Subtle bevel inner edge highlight on upper-left PCB chamfer
        if (y < 36 || (x + y < 100)) lum += 0.25;
        baseCol[i] = sample(pcb, lum, d);

        // Golden copper circuit traces radiating outward from central socket
        let onTrace = false;
        for (const poly of traces) {
          for (let s = 0; s < poly.length - 1; s++) {
            if (sdSeg(x, y, poly[s][0], poly[s][1], poly[s + 1][0], poly[s + 1][1]) <= 2.3) {
              onTrace = true; break;
            }
          }
          if (onTrace) break;
        }
        // Golden terminal contact squares at ends
        for (const [px, py] of pads) {
          if (Math.abs(x - px) <= 6 && Math.abs(y - py) <= 5) {
            onTrace = true; break;
          }
        }
        if (onTrace) {
          traceMask[i] = 1;
          baseCol[i] = gold[1];
        }

        // Central recessed brushed silver CPU socket framing cyan quantum core
        if (Math.abs(x - cx) <= 27 && Math.abs(y - cy) <= 22) {
          const inner = Math.abs(x - cx) <= 20 && Math.abs(y - cy) <= 15;
          if (!inner) {
            const lumS = (x < cx || y < cy) ? 0.85 : 0.36;
            baseCol[i] = sample(frameM, lumS, d);
            traceMask[i] = 0;
          } else {
            occ[i] = 3; traceMask[i] = 0;
            baseCol[i] = cyan[1];
          }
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
        sprite[i] = y > 114 ? outD : y < 56 ? outL : outM;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Luminous white-gold energy pulses traveling outward along gold traces
    const rPulse = (t * 2.6) % 58;
    for (let y = 34; y < 128; y++) {
      const row = y * size;
      for (let x = 20; x < 144; x++) {
        if (!traceMask[row + x]) continue;
        const d = Math.hypot(x - cx, (y - cy) * 1.15);
        if (Math.abs(d - rPulse) < 4.5) data[row + x] = gold[4];
        else if (Math.abs(d - rPulse) < 9.0) data[row + x] = gold[3];
      }
    }

    // Pulsing square cyan quantum core inside silver bezel socket
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);
    const outer = glow > 0.5 ? cyan[2] : cyan[1];
    const inner = glow > 0.65 ? cyan[4] : cyan[3];
    for (let j = -14; j <= 14; j++) {
      const row = (cy + j) * size;
      for (let i = -19; i <= 19; i++) {
        data[row + cx + i] = (Math.abs(i) <= 10 && Math.abs(j) <= 7) ? inner : outer;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return circuitcell_hi;
},
function(){
const titaniumalloy_hi = (() => {
  // チタン合金板　12fps・48コマ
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

  const alloy = makeRamp(["#1f283d","#324363","#4b6287","#7091b8","#9abade","#c4dcf2","#e2f2ff","#ffffff"]);
  const outD = hex("#141929"), outM = hex("#26334d"), outL = hex("#587599");
  const white = hex("#fffefb"), iceW = hex("#e2f2ff");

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

  // Angled beveled metallic armor plate with crisp hexagonal honeycomb emboss pattern & 4 bolt holes
  const platePoly = [[36,36],[112,24],[138,108],[64,138],[24,112]];
  const edgePoly = [[24,112],[64,138],[138,108],[138,118],[64,148],[24,122]];
  const bolts = [[46,52],[106,40],[42,106],[122,100]];

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const mask = new Uint8Array(size * size);

  function hexDist(x, y, sc) {
    const px = x / sc, py = y / sc;
    const s3 = 1.7320508;
    const q = (2 / 3) * px, r = (-1 / 3) * px + (s3 / 3) * py;
    const qi = Math.round(q), ri = Math.round(r);
    const fx = (q - qi), fy = (r - ri);
    const cx = fx * 1.5, cy = fx * (s3 / 2) + fy * s3;
    return Math.hypot(cx, cy);
  }

  for (let y = 18; y < 152; y++) {
    for (let x = 18; x < 146; x++) {
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      if (inPoly(x, y, edgePoly)) {
        occ[i] = 1;
        baseCol[i] = sample(alloy, 0.16 + (x < 64 ? 0.14 : 0), d);
      }
      if (inPoly(x, y, platePoly)) {
        occ[i] = 2; mask[i] = 1;
        // Hexagonal precision aerospace honeycomb cell relief
        const hx = Math.sin(x * 0.32) * Math.cos(y * 0.18);
        const cell = hexDist(x, y, 10.5);
        let lum = 0.66 - (x - 24) * 0.0022 - (y - 24) * 0.0024;
        if (cell > 0.66 && cell < 0.86) lum -= 0.24; // sharp etched hex groove seam
        else if (cell >= 0.86) lum += 0.18;
        else lum += hx * 0.04;
        // Beveled sunlit top-left chamfer border
        if (y < 36 || x < 34) lum += 0.14;
        // Corner circular drilled bolt holes
        for (const [bx, by] of bolts) {
          const br = Math.hypot(x - bx, y - by);
          if (br <= 5.2) {
            lum = 0.08;
            break;
          } else if (br <= 8.2) {
            lum = (x - bx + y - by < 0) ? 0.24 : 0.86;
            break;
          }
        }
        baseCol[i] = sample(alloy, lum, d);
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 114 ? outD : y < 56 ? outL : outM;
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
      plot(px + i, py, c); plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.065;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const showSheen = Math.abs(ang) < 0.036;
    const pos = 66 + ((t * 4.2) % 162);

    for (let py = 12; py < size - 8; py++) {
      const ry = py - 84, dr = py * size;
      for (let px = 12; px < size - 8; px++) {
        const rx = px - 82;
        const sx = Math.round(rx * cos + ry * sin + 82);
        const sy = Math.round(-rx * sin + ry * cos + 84);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const si = sy * size + sx;
        let c = sprite[si];
        if (!c) continue;
        if (showSheen && mask[si]) {
          const dist = Math.abs((sx + sy * 0.72) - pos);
          if (dist <= 6.8) c = dist < 2.8 ? white : iceW;
        }
        data[dr + px] = c;
      }
    }
    if (t >= 18 && t < 28) {
      const r = Math.round(7 * pulse(t, 18, 22, 23, 28));
      if (r >= 2) shine(44, 38, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return titaniumalloy_hi;
},
function(){
const rubyring_hi = (() => {
  // ルビーの指輪　12fps・48コマ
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

  const gold = makeRamp(["#4a1d12","#823914","#b86016","#e6981c","#ffc82e","#ffeb7a","#fffbd0","#ffffff"]);
  const ruby = makeRamp(["#38061a","#660c26","#9c1330","#d41e39","#f54c54","#ff8f8c","#ffc7c4","#ffffff"]);
  const outD = hex("#261119"), outM = hex("#592316"), outL = hex("#9c4e18");
  const white = hex("#fffefb"), warmW = hex("#fffbd0");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const cx = 82, cy = 94;

  // Classic oblique thick gold band + prong-set square crimson ruby matching rubyring_16bit
  for (let y = 20; y < 148; y++) {
    for (let x = 24; x < 140; x++) {
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Golden torus ring band (centered at cx=82, cy=94)
      const dx = (x - cx) / 50, dy = (y - cy) / 42;
      const rOut = Math.hypot(dx, dy);
      const rIn = Math.hypot((x - cx) / 33, (y - cy + 2) / 26);
      if (rOut <= 1.0 && rIn >= 1.0) {
        const bevel = Math.sin(((rOut - 0.66) / 0.34) * Math.PI);
        let lum = 0.42 + bevel * 0.38 - dx * 0.24 - dy * 0.20;
        // Crisp warm golden shine crest on lower-left front band
        if (dx < -0.25 && dy > 0.2 && dy < 0.72) lum += 0.22;
        if (dy < -0.35) lum -= 0.14;
        occ[i] = 1; baseCol[i] = sample(gold, lum, d);
      }

      // Square/cushion-cut prong-set ruby crown at top (cx=82, cy=48)
      const gx = x - cx, gy = y - 48;
      // Golden bezel pedestal under stone
      if (Math.abs(gx) <= 28 && gy >= 10 && gy <= 20) {
        const lum = 0.72 - gx * 0.015 - (gy - 10) * 0.03;
        occ[i] = 2; baseCol[i] = sample(gold, lum, d);
      }
      // Faceted rectangular crimson ruby gem
      const gDist = Math.max(Math.abs(gx) / 23, Math.abs(gy) / 20);
      if (gDist <= 1.0 && Math.abs(gx) + Math.abs(gy) <= 38) {
        occ[i] = 3;
        const inner = gDist <= 0.58;
        let lum = inner ? 0.62 - gx * 0.012 - gy * 0.012 : (gy < -10 ? 0.85 : gx < -10 ? 0.72 : gx > 10 ? 0.22 : 0.36);
        if (inner && gx < -4 && gy < -4) lum = 0.94;
        if (Math.abs(gDist - 0.58) < 0.06) lum = gx + gy < 0 ? 0.92 : 0.18;
        baseCol[i] = sample(ruby, lum, d);
      }
      // 4 crisp golden claw prongs clasping ruby corners
      for (const [px, py] of [[cx - 21, 33], [cx + 21, 33], [cx - 21, 61], [cx + 21, 61]]) {
        if (Math.hypot(x - px, y - py) <= 4.6) {
          occ[i] = 2;
          baseCol[i] = sample(gold, 0.86 - (x - px) * 0.08 - (y - py) * 0.08, d);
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
        sprite[i] = y > 118 ? outD : y < 56 ? outL : outM;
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
      plot(px + i, py, c); plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = -0.14 + Math.sin(t * Math.PI / 24) * 0.08;
    const cos = Math.cos(ang), sin = Math.sin(ang);

    for (let py = 12; py < size - 8; py++) {
      const ry = py - 88, dr = py * size;
      for (let px = 12; px < size - 8; px++) {
        const rx = px - cx;
        const sx = Math.round(rx * cos + ry * sin + cx);
        const sy = Math.round(-rx * sin + ry * cos + 88);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const c = sprite[sy * size + sx];
        if (c) data[dr + px] = c;
      }
    }
    if (t >= 6 && t < 20) {
      const r = Math.round(10 * pulse(t, 6, 11, 13, 20));
      if (r >= 2) shine(70, 42, r, white);
    }
    if (t >= 26 && t < 38) {
      const r = Math.round(7 * pulse(t, 26, 31, 32, 38));
      if (r >= 2) shine(54, 120, r, warmW);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rubyring_hi;
},
function(){
const sapphirering_hi = (() => {
  // サファイアの指輪　12fps・48コマ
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

  const silver = makeRamp(["#1f2036","#383e5e","#5b6891","#899cc4","#bccce8","#e4eefc","#ffffff"]);
  const sap = makeRamp(["#0c1642","#162d73","#1f4db5","#2978e6","#4fb0ff","#9ee3ff","#e8fbff","#ffffff"]);
  const outD = hex("#181529"), outM = hex("#2e3354"), outL = hex("#687aa6");
  const white = hex("#fffefb"), iceW = hex("#d4f5ff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const cx = 82, cy = 94;

  // Slender silver ring band + central royal-blue sapphire flanked by 2 sparkling white side stones!
  for (let y = 18; y < 148; y++) {
    for (let x = 22; x < 142; x++) {
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Slender brushed silver ring band
      const dx = (x - cx) / 50, dy = (y - cy) / 42;
      const rOut = Math.hypot(dx, dy);
      const rIn = Math.hypot((x - cx) / 36, (y - cy + 1) / 30);
      if (rOut <= 1.0 && rIn >= 1.0) {
        let lum = 0.62 - dx * 0.28 - dy * 0.22;
        if (dx < -0.25 && dy > 0.2 && dy < 0.72) lum += 0.22;
        if (rOut > 0.90 || rIn < 1.08) lum -= 0.14;
        occ[i] = 1; baseCol[i] = sample(silver, lum, d);
      }

      // Tiny sparkling white accent diamonds flanking sapphire left & right
      for (const sx of [cx - 32, cx + 32]) {
        const sr = Math.hypot((x - sx) / 9.5, (y - 60) / 9.5);
        if (sr <= 1.0) {
          occ[i] = 2;
          baseCol[i] = sample(silver, 0.92 - sr * 0.35 - (x - sx) * 0.03, d);
        } else if (sr <= 1.24) {
          occ[i] = 1;
          baseCol[i] = sample(silver, 0.56 - (x - sx) * 0.04, d);
        }
      }

      // Central prong-set deep royal-blue oval sapphire
      const gx = (x - cx) / 22, gy = (y - 47) / 24;
      const gr = Math.hypot(gx, gy);
      if (gr <= 1.0) {
        occ[i] = 3;
        let lum = gr <= 0.56
          ? 0.62 - gx * 0.26 - gy * 0.24
          : (gy < -0.3 ? 0.86 : gx < -0.3 ? 0.72 : gx > 0.3 ? 0.22 : 0.38);
        if (gr <= 0.30 && gx < 0 && gy < 0) lum = 0.98;
        if (Math.abs(gr - 0.56) < 0.05) lum = gx + gy < 0 ? 0.92 : 0.20;
        baseCol[i] = sample(sap, lum, d);
      } else if (gr <= 1.14 && gy > 0.35) {
        occ[i] = 1;
        baseCol[i] = sample(silver, 0.68 - gx * 0.25, d);
      }
      // Delicate silver claw prongs
      for (const [px, py] of [[cx - 17, 30], [cx + 17, 30], [cx - 17, 63], [cx + 17, 63]]) {
        if (Math.hypot(x - px, y - py) <= 3.8) {
          occ[i] = 1; baseCol[i] = sample(silver, 0.88 - (x - px) * 0.08, d);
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
        sprite[i] = y > 118 ? outD : y < 56 ? outL : outM;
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
      plot(px + i, py, c); plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = 0.12 + Math.sin(t * Math.PI / 24) * 0.085;
    const cos = Math.cos(ang), sin = Math.sin(ang);

    for (let py = 12; py < size - 8; py++) {
      const ry = py - 88, dr = py * size;
      for (let px = 12; px < size - 8; px++) {
        const rx = px - cx;
        const sx = Math.round(rx * cos + ry * sin + cx);
        const sy = Math.round(-rx * sin + ry * cos + 88);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const c = sprite[sy * size + sx];
        if (c) data[dr + px] = c;
      }
    }
    if (t >= 10 && t < 24) {
      const r = Math.round(10 * pulse(t, 10, 16, 17, 24));
      if (r >= 2) shine(94, 34, r, white);
    }
    if (t >= 28 && t < 38) shine(48, 60, 4, white);
    if (t >= 34 && t < 44) shine(114, 62, 4, iceW);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sapphirering_hi;
},
function(){
const emeraldring_hi = (() => {
  // エメラルドの指輪　12fps・48コマ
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

  const gold = makeRamp(["#4a1d12","#823914","#b86016","#e6981c","#ffc82e","#ffeb7a","#fffbd0","#ffffff"]);
  const em = makeRamp(["#052b26","#065740","#078a52","#1ec46e","#5ee896","#a6f7c2","#e0ffeb","#ffffff"]);
  const outD = hex("#181f24"), outM = hex("#453314"), outL = hex("#8a6216");
  const white = hex("#fffefb"), warmW = hex("#fffbd0");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const gemMask = new Uint8Array(size * size);
  const cx = 82, cy = 94;

  // Ornate arabesque engraved golden band + vibrant rectangular emerald-cut gem matching emeraldring_16bit
  for (let y = 18; y < 148; y++) {
    for (let x = 22; x < 142; x++) {
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      const dx = (x - cx) / 51, dy = (y - cy) / 42;
      const rOut = Math.hypot(dx, dy);
      const rIn = Math.hypot((x - cx) / 33, (y - cy + 2) / 26);
      if (rOut <= 1.0 && rIn >= 1.0) {
        const bevel = Math.sin(((rOut - 0.65) / 0.35) * Math.PI);
        // Delicate carved arabesque scroll relief along the golden ring shoulders
        const scroll = Math.sin(Math.atan2(dy, dx) * 14) * Math.cos(rOut * 22);
        let lum = 0.44 + bevel * 0.36 - dx * 0.24 - dy * 0.20 + (scroll > 0.38 ? -0.18 : scroll < -0.5 ? 0.14 : 0);
        if (dx < -0.25 && dy > 0.2 && dy < 0.72) lum += 0.20;
        occ[i] = 1; baseCol[i] = sample(gold, lum, d);
      }

      // Golden bezel pedestal under emerald
      const gx = x - cx, gy = y - 47;
      if (Math.abs(gx) <= 29 && gy >= 10 && gy <= 20) {
        occ[i] = 2; baseCol[i] = sample(gold, 0.72 - gx * 0.014 - (gy - 10) * 0.03, d);
      }

      // Chamfered rectangular emerald-cut gem!
      const gBox = Math.max(Math.abs(gx) / 25, Math.abs(gy) / 19);
      const gCh = (Math.abs(gx) + Math.abs(gy)) / 36;
      if (gBox <= 1.0 && gCh <= 1.0) {
        occ[i] = 3; gemMask[i] = 1;
        const inner = Math.max(Math.abs(gx) / 15, Math.abs(gy) / 11);
        let lum = inner <= 1.0
          ? 0.64 - gx * 0.012 - gy * 0.014
          : (gy < -10 ? 0.84 : gx < -14 ? 0.76 : gx > 14 ? 0.24 : 0.36);
        if (inner <= 1.0 && gx < -4 && gy < -3) lum = 0.94;
        if (Math.abs(inner - 1.0) < 0.08) lum = gx + gy < 0 ? 0.92 : 0.20;
        baseCol[i] = sample(em, lum, d);
      }
      // 4 crisp golden corner claws
      for (const [px, py] of [[cx - 21, 32], [cx + 21, 32], [cx - 21, 60], [cx + 21, 60]]) {
        if (Math.hypot(x - px, y - py) <= 4.4) {
          occ[i] = 2; baseCol[i] = sample(gold, 0.88 - (x - px) * 0.08, d);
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
        sprite[i] = y > 118 ? outD : y < 56 ? outL : outM;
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
      plot(px + i, py, c); plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = -0.10 + Math.sin(t * Math.PI / 24) * 0.08;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const showSheen = Math.abs(ang + 0.10) < 0.045;
    const pos = 74 + ((t * 3.6) % 146);

    for (let py = 12; py < size - 8; py++) {
      const ry = py - 88, dr = py * size;
      for (let px = 12; px < size - 8; px++) {
        const rx = px - cx;
        const sx = Math.round(rx * cos + ry * sin + cx);
        const sy = Math.round(-rx * sin + ry * cos + 88);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const si = sy * size + sx;
        let c = sprite[si];
        if (!c) continue;
        if (showSheen && gemMask[si] && Math.abs((sx + sy * 0.72) - pos) < 4.5) c = white;
        data[dr + px] = c;
      }
    }
    if (t >= 20 && t < 32) {
      const r = Math.round(7 * pulse(t, 20, 25, 26, 32));
      if (r >= 2) shine(82, 128, r, warmW);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return emeraldring_hi;
},
function(){
const guardamulet_hi = (() => {
  // 守護のアミュレット　12fps・48コマ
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

  const silver = makeRamp(["#1d1f36","#353957","#59648a","#8596bd","#b5c7e3","#e1edf7","#ffffff"]);
  const blueGem = makeRamp(["#0f1d54","#1b3d96","#2c72db","#4db8ff","#a3e8ff","#ffffff"]);
  const outD = hex("#181529"), outM = hex("#2c3252"), outL = hex("#6576a1");
  const white = hex("#fffefb"), iceW = hex("#d4f5ff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
  }

  // Static slender silver chain V-drape
  const chainOcc = new Uint8Array(size * size);
  const chainCol = new Uint32Array(size * size);
  for (let y = 14; y < 74; y++) {
    for (let x = 44; x < 120; x++) {
      const dL = sdSeg(x, y, 48, 18, 82, 68);
      const dR = sdSeg(x, y, 116, 18, 82, 68);
      const d = Math.min(dL, dR);
      if (d <= 2.6) {
        const link = ((y + x) % 6) < 3;
        chainOcc[y * size + x] = 1;
        chainCol[y * size + x] = link ? silver[5] : silver[2];
      }
    }
  }
  const chainSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (chainOcc[i]) { chainSprite[i] = chainCol[i]; continue; }
      if (chainOcc[i - 1] || chainOcc[i + 1] || chainOcc[i - size] || chainOcc[i + size]) chainSprite[i] = outM;
    }
  }

  // Swinging winged shield silver medallion (pivot at x=82, y=68)
  const medOcc = new Uint8Array(size * size);
  const medCol = new Uint32Array(size * size);
  const cx = 82;

  for (let y = 60; y < 148; y++) {
    for (let x = 18; x < 146; x++) {
      const dx = x - cx, ax = Math.abs(dx);
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const i = y * size + x;

      // Hanging bail loop connecting shield to chain
      if (y >= 62 && y <= 76 && Math.hypot(dx / 6.5, (y - 69) / 7) <= 1.0) {
        medOcc[i] = 1; medCol[i] = sample(silver, 0.72 - dx * 0.04, d);
        continue;
      }

      // Curved swept-up sculpted angel wings flanking both sides of shield
      if (ax >= 22 && ax <= 64 && y >= 68 && y <= 108) {
        const wt = (ax - 22) / 42;
        const arch = 88 - Math.pow(wt, 0.72) * 16;
        const wy = y - arch;
        const wingHW = 13.5 * (1 - wt * 0.45);
        const notch = wt > 0.35 && Math.sin(wy * 0.55) > 0.58 ? 4 : 0;
        if (Math.abs(wy) <= wingHW && ax <= 64 - notch) {
          let lum = 0.84 - (wy + wingHW) * 0.025 - (dx > 0 ? 0.12 : 0);
          if (Math.abs(wy + 3.5) < 1.1 || Math.abs(wy - 3.5) < 1.1) lum -= 0.24;
          medOcc[i] = 2; medCol[i] = sample(silver, lum, d);
        }
      }

      // Classic heraldic pointed shield body (y: 74..144)
      if (y >= 74 && y <= 144) {
        const st = (y - 74) / 70;
        const hw = st < 0.42 ? 29 - Math.abs(st - 0.2) * 4 : 28 * Math.pow(1 - (st - 0.42) / 0.58, 0.85);
        if (ax <= hw) {
          const edge = ax > hw - 5.2 || y < 79;
          let lum = edge
            ? 0.82 - dx * 0.01 - st * 0.25
            : 0.52 - dx * 0.014 - st * 0.22;
          // Raised shield center bezel around glowing blue stone
          const gr = Math.hypot(dx / 12, (y - 102) / 14);
          if (gr <= 1.22 && gr > 0.92) {
            medOcc[i] = 1; medCol[i] = sample(silver, 0.86 - (dx + y - 102) * 0.02, d);
          } else if (gr <= 0.92) {
            medOcc[i] = 3; medCol[i] = sample(blueGem, 0.56 - gr * 0.3, d);
          } else {
            medOcc[i] = 1; medCol[i] = sample(silver, lum, d);
          }
        }
      }
    }
  }

  const medSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (medOcc[i]) { medSprite[i] = medCol[i]; continue; }
      if (medOcc[i - 1] || medOcc[i + 1] || medOcc[i - size] || medOcc[i + size]) {
        medSprite[i] = y > 120 ? outD : y < 86 ? outL : outM;
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : iceW;
      plot(px + i, py, c); plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(chainSprite);
    const t = ((frame % 48) + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.085;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const px0 = 82, py0 = 68;

    for (let py = 58; py < 152; py++) {
      const ry = py - py0, dr = py * size;
      for (let px = 14; px < 150; px++) {
        const rx = px - px0;
        const sx = Math.round(rx * cos + ry * sin + px0);
        const sy = Math.round(-rx * sin + ry * cos + py0);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const c = medSprite[sy * size + sx];
        if (c) data[dr + px] = c;
      }
    }

    // Soft pulsing blue magic stone core rotating cleanly with pendulum swing
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);
    const gx = Math.round(px0 - Math.sin(ang) * 34);
    const gy = Math.round(py0 + Math.cos(ang) * 34);
    if (glow > 0.35) {
      const r = Math.round(4 + glow * 5);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) plot(gx + i, gy + j, d < r * 0.42 ? white : d < r * 0.72 ? blueGem[4] : blueGem[3]);
      }
    }
    if (glow > 0.85) shine(gx, gy, 9);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return guardamulet_hi;
},
function(){
const magicpendant_hi = (() => {
  // 魔法のペンダント　12fps・48コマ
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

  const gold = makeRamp(["#4a1d12","#823914","#b86016","#e6981c","#ffc82e","#ffeb7a","#fffbd0","#ffffff"]);
  const ame = makeRamp(["#260e40","#4c1c7a","#7c33b8","#ad5beb","#d99eff","#f5dcff","#ffffff"]);
  const outD = hex("#1d0f29"), outM = hex("#45213d"), outL = hex("#8a581c");
  const white = hex("#fffefb"), warmW = hex("#fffbd0");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
  }

  // Static slender gold chain V-drape
  const chainOcc = new Uint8Array(size * size);
  const chainCol = new Uint32Array(size * size);
  for (let y = 14; y < 74; y++) {
    for (let x = 44; x < 120; x++) {
      const dL = sdSeg(x, y, 48, 18, 82, 66);
      const dR = sdSeg(x, y, 116, 18, 82, 66);
      const d = Math.min(dL, dR);
      if (d <= 2.5) {
        chainOcc[y * size + x] = 1;
        chainCol[y * size + x] = ((y + x) % 6 < 3) ? gold[5] : gold[2];
      }
    }
  }
  const chainSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (chainOcc[i]) { chainSprite[i] = chainCol[i]; continue; }
      if (chainOcc[i - 1] || chainOcc[i + 1] || chainOcc[i - size] || chainOcc[i + size]) chainSprite[i] = outM;
    }
  }

  // Swinging teardrop violet amethyst pendant in golden bezel + tiny top star bail clasp
  const pendOcc = new Uint8Array(size * size);
  const pendCol = new Uint32Array(size * size);
  const cx = 82;

  for (let y = 58; y < 150; y++) {
    for (let x = 42; x < 122; x++) {
      const dx = x - cx;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const i = y * size + x;

      // Golden star clasp at top bail (cx=82, cy=69)
      const sdx = dx, sdy = y - 69;
      if (Math.hypot(sdx, sdy) <= 10.5) {
        const star = Math.abs(sdx) < 3.4 || Math.abs(sdy) < 3.4 || (Math.abs(sdx) + Math.abs(sdy)) < 8.5;
        if (star) {
          pendOcc[i] = 2; pendCol[i] = sample(gold, 0.88 - Math.hypot(sdx, sdy) * 0.04, d);
          continue;
        }
      }

      // Faceted pear/teardrop amethyst gem wrapped cleanly in thin golden bezel frame
      if (y >= 74 && y <= 146) {
        const k = (y - 74) / 72;
        const hwOut = k < 0.68 ? 5 + Math.pow(k / 0.68, 0.82) * 32 : 37 * Math.sqrt(Math.max(0, 1 - Math.pow((k - 0.68) / 0.32, 2)));
        const adx = Math.abs(dx);
        if (adx <= hwOut) {
          const bezel = adx > hwOut - 5.2 || k < 0.08 || k > 0.92;
          if (bezel) {
            pendOcc[i] = 2;
            pendCol[i] = sample(gold, 0.78 - dx * 0.012 - k * 0.25, d);
          } else {
            pendOcc[i] = 1;
            const un = dx / Math.max(1, hwOut - 5);
            let lum = 0.58 - un * 0.28 - (k - 0.5) * 0.26;
            // Crisp upper-left white specular facet reflection
            if (Math.hypot((un + 0.32) * 1.4, (k - 0.44) * 1.5) < 0.34) lum = 0.96;
            else if (Math.abs(un) < 0.45 && k > 0.45 && k < 0.78) lum += 0.14;
            pendCol[i] = sample(ame, lum, d);
          }
        }
      }
    }
  }

  const pendSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (pendOcc[i]) { pendSprite[i] = pendCol[i]; continue; }
      if (pendOcc[i - 1] || pendOcc[i + 1] || pendOcc[i - size] || pendOcc[i + size]) {
        pendSprite[i] = y > 120 ? outD : y < 86 ? outL : outM;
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
      plot(px + i, py, c); plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(chainSprite);
    const t = ((frame % 48) + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.10;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const px0 = 82, py0 = 66;

    for (let py = 56; py < 152; py++) {
      const ry = py - py0, dr = py * size;
      for (let px = 32; px < 132; px++) {
        const rx = px - px0;
        const sx = Math.round(rx * cos + ry * sin + px0);
        const sy = Math.round(-rx * sin + ry * cos + py0);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const c = pendSprite[sy * size + sx];
        if (c) data[dr + px] = c;
      }
    }

    // Luminous violet crystal heartbeat glow inside teardrop
    const gx = Math.round(px0 - Math.sin(ang) * 44);
    const gy = Math.round(py0 + Math.cos(ang) * 44);
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 16);
    if (glow > 0.42) {
      const r = Math.round(4 + glow * 5);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) plot(gx + i, gy + j, d < r * 0.42 ? white : ame[5]);
      }
    }
    if (t >= 8 && t < 20) {
      const r = Math.round(7 * pulse(t, 8, 13, 14, 20));
      if (r >= 2) shine(82, 69, r, warmW);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magicpendant_hi;
}
]);
