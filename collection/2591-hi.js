window.pixelBatch("2591-hi",[
function(){
const goldtiara_hi = (() => {
  // 黄金のティアラ　12fps・48コマ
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
  const cyan = makeRamp(["#0a435c","#127a9c","#28b8db","#7cebff","#d6ffff","#ffffff"]);
  const pearl = makeRamp(["#5b668c","#8f9ec2","#c3cde6","#e6ecf7","#fffefb"]);
  const outD = hex("#261218"), outM = hex("#592914"), outL = hex("#9c5816");
  const white = hex("#fffefb"), aquaW = hex("#e0ffff");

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
  const cx = 82;

  function set(x, y, id, c) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    occ[y * size + x] = id; baseCol[y * size + x] = c;
  }

  // Sweeping curved royal gold band + delicate side scroll arches + central spire arch
  for (let y = 30; y < 130; y++) {
    for (let x = 14; x < 150; x++) {
      const dx = x - cx, ax = Math.abs(dx);
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Sweeping lower headband arch (curving slightly down toward sides)
      const bandCY = 104 + Math.pow(dx / 64, 2) * 14;
      if (ax <= 64 && Math.abs(y - bandCY) <= 6.2) {
        const ny = (y - bandCY) / 6.2;
        set(x, y, 1, sample(gold, 0.78 - Math.abs(ny + 0.2) * 0.52 - dx * 0.004, d));
      }

      // Delicate upper crown scroll arch curves
      const dL = Math.min(sdSeg(x, y, 36, 108, 48, 72), sdSeg(x, y, 48, 72, 66, 86), sdSeg(x, y, 66, 86, 82, 46));
      const dR = Math.min(sdSeg(x, y, 128, 108, 116, 72), sdSeg(x, y, 116, 72, 98, 86), sdSeg(x, y, 98, 86, 82, 46));
      const dOuter = Math.min(sdSeg(x, y, 18, 114, 28, 86), sdSeg(x, y, 28, 86, 46, 98), sdSeg(x, y, 146, 114, 136, 86), sdSeg(x, y, 136, 86, 118, 98));
      const dArc = Math.min(dL, dR, dOuter);
      if (dArc <= 4.2) {
        set(x, y, 1, sample(gold, 0.84 - dArc * 0.14 - dx * 0.002, d));
      }
    }
  }

  // Central large faceted sky-cyan jewel set in gold bezel
  for (let y = 56; y <= 106; y++) {
    for (let x = 62; x <= 102; x++) {
      const gx = (x - cx) / 14, gy = (y - 82) / 18;
      const gr = Math.hypot(gx, gy);
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      if (gr <= 1.25 && gr > 0.96) {
        set(x, y, 1, sample(gold, 0.84 - (gx + gy) * 0.25, d));
      } else if (gr <= 0.96) {
        let lum = gr < 0.52 ? 0.62 - gx * 0.24 - gy * 0.20 : (gy < -0.25 ? 0.88 : gx < -0.25 ? 0.72 : 0.26);
        if (Math.hypot((gx + 0.3), (gy + 0.32)) < 0.26) lum = 0.98;
        set(x, y, 2, sample(cyan, lum, d));
      }
    }
  }

  // Glowing white pearls perched along arches + top apex pearl drop!
  const pearls = [[cx, 40, 8.5], [46, 72, 7.2], [118, 72, 7.2], [28, 86, 5.8], [136, 86, 5.8]];
  for (const [px, py, pr] of pearls) {
    for (let j = -10; j <= 10; j++) for (let i = -10; i <= 10; i++) {
      const r = Math.hypot(i, j);
      if (r <= pr) {
        const lum = 0.94 - (i / pr) * 0.28 - (j / pr) * 0.32 - (r / pr) * 0.22;
        set(px + i, py + j, 3, sample(pearl, lum, 0));
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 110 ? outD : y < 56 ? outL : outM;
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

  const pts = [[46, 72, white], [82, 82, aquaW], [118, 72, white], [82, 40, white]];

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.065;
    const cos = Math.cos(ang), sin = Math.sin(ang);

    for (let py = 20; py < 140; py++) {
      const ry = py - 98, dr = py * size;
      for (let px = 8; px < 156; px++) {
        const rx = px - cx;
        const sx = Math.round(rx * cos + ry * sin + cx);
        const sy = Math.round(-rx * sin + ry * cos + 98);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const c = sprite[sy * size + sx];
        if (c) data[dr + px] = c;
      }
    }
    pts.forEach(([sx, sy, c2], idx) => {
      const k = (t - idx * 10 + 48) % 48;
      if (k < 10) {
        const r = Math.round(8 * pulse(k, 0, 4, 5, 10));
        if (r >= 2) shine(sx, sy, r, c2);
      }
    });
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return goldtiara_hi;
},
function(){
const royalcrown_hi = (() => {
  // 宝石の王冠　12fps・48コマ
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
  const velvet = makeRamp(["#38091b","#660e26","#991532","#c71d38","#e83847","#ff7575"]);
  const ruby = makeRamp(["#450920","#8f1430","#e3263d","#ff8c8c","#ffffff"]);
  const sap = makeRamp(["#0f1d54","#1b42a3","#3391f0","#99e3ff","#ffffff"]);
  const fur = makeRamp(["#5b668c","#9aa6c7","#d4dceb","#f0f4fa","#ffffff"]);
  const outD = hex("#1f121e"), outM = hex("#4f2318"), outL = hex("#915016");
  const white = hex("#fffefb"), iceW = hex("#d4f5ff"), warmW = hex("#fffbd0");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const cx = 82;

  function set(x, y, id, c) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    occ[y * size + x] = id; baseCol[y * size + x] = c;
  }

  // Plump puffed crimson velvet crown cushion (y: 44..106)
  for (let y = 40; y < 108; y++) {
    for (let x = 22; x < 142; x++) {
      const dx = (x - cx) / 56, dy = (y - 84) / 42;
      if (Math.hypot(dx, dy) <= 1.0) {
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        let lum = 0.68 - Math.abs(dx + 0.16) * 0.44 - Math.abs(dy + 0.35) * 0.36;
        // Soft vertical cushion lobes created by golden arch straps
        const lobe = Math.cos(dx * Math.PI * 1.9);
        lum += lobe * 0.14;
        set(x, y, 1, sample(velvet, lum, d));
      }
    }
  }

  // Golden crown cross arches & plump top golden orb finial
  for (let y = 20; y < 108; y++) {
    for (let x = 22; x < 142; x++) {
      const dx = x - cx, d = bayer[y & 3][x & 3] / 16 - 0.5;
      // Top finial sphere & mini pedestal
      const orb = Math.hypot(dx, y - 31);
      if (orb <= 11.2) {
        set(x, y, 2, sample(gold, 0.90 - (dx + y - 31) * 0.04, d));
        continue;
      }
      // Three arched golden meridian ribs hugging velvet dome
      const archL = Math.abs(dx + Math.sin(clamp((y - 40) / 68, 0, 1) * Math.PI * 0.6) * 34);
      const archR = Math.abs(dx - Math.sin(clamp((y - 40) / 68, 0, 1) * Math.PI * 0.6) * 34);
      const archC = Math.abs(dx);
      if (y >= 40 && y <= 104 && Math.hypot(dx / 58, (y - 84) / 44) <= 1.02) {
        if (archC <= 6.2 || archL <= 5.5 || archR <= 5.5) {
          set(x, y, 2, sample(gold, 0.82 - dx * 0.008 - (y - 40) * 0.003, d));
        }
      }
    }
  }

  // Wide embossed gold circlet headband (y: 96..126) studded with ruby & sapphire jewels!
  for (let y = 96; y < 126; y++) {
    for (let x = 24; x < 140; x++) {
      const dx = x - cx;
      const curve = Math.pow(dx / 58, 2) * 5;
      if (Math.abs(dx) <= 58 - (y > 114 ? 0 : (114 - y) * 0.1) && y >= 96 + curve && y <= 122 + curve) {
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        let lum = 0.72 - dx * 0.006 - Math.abs(y - 108 - curve) * 0.03;
        if (y < 101 + curve || y > 118 + curve) lum += (y < 101 + curve ? 0.16 : -0.18);
        set(x, y, 2, sample(gold, lum, d));
      }
    }
  }

  // Studded crown gems (center large ruby, flanking sapphires, outer rubies)
  const gems = [[cx, 111, 9.5, ruby], [cx - 29, 112, 7.6, sap], [cx + 29, 112, 7.6, sap], [cx - 50, 115, 5.2, ruby], [cx + 50, 115, 5.2, ruby]];
  for (const [gx, gy, gr, ramp] of gems) {
    for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) {
      const r = Math.hypot(i, j);
      if (r <= gr + 2.2) {
        if (r > gr) set(gx + i, gy + j, 2, sample(gold, 0.86 - (i + j) * 0.04, 0));
        else {
          let lum = 0.65 - (i + j) * 0.05;
          if (Math.hypot(i + gr * 0.3, j + gr * 0.3) < gr * 0.32) lum = 0.98;
          set(gx + i, gy + j, 3, sample(ramp, lum, 0));
        }
      }
    }
  }

  // Plush white ermine fur rim along bottom base with tiny charcoal tail flecks
  for (let y = 122; y < 142; y++) {
    for (let x = 20; x < 144; x++) {
      const dx = x - cx;
      const topF = 122 + Math.pow(dx / 60, 2) * 5;
      const botF = 136 + Math.pow(dx / 60, 2) * 4 + Math.sin(x * 0.45) * 1.4;
      if (Math.abs(dx) <= 60 && y >= topF && y <= botF) {
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        let lum = 0.88 - ((y - topF) / 16) * 0.42 - dx * 0.004;
        // Classic ermine black spots evenly spaced
        const spot = ((x - 24) % 24);
        if (spot >= 8 && spot <= 11 && y >= topF + 5 && y <= topF + 10) {
          set(x, y, 4, fur[0]);
        } else {
          set(x, y, 4, sample(fur, lum, d));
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
        sprite[i] = y > 122 ? outD : y < 56 ? outL : outM;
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
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 3.2);

    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const sr = sy * size, dr = y * size;
      for (let x = 0; x < size; x++) {
        const c = sprite[sr + x];
        if (c) data[dr + x] = c;
      }
    }

    const k = t % 24;
    if (k < 10) {
      const r = Math.round(9 * pulse(k, 0, 4, 5, 10));
      if (r >= 2) shine(cx, 111 + dy, r, white);
    } else if (k >= 12 && k < 22) {
      const r = Math.round(7 * pulse(k, 12, 16, 17, 22));
      if (r >= 2) { shine(cx - 29, 112 + dy, r, iceW); shine(cx + 29, 112 + dy, r, iceW); }
    }
    if (t >= 34 && t < 44) {
      const r = Math.round(8 * pulse(t, 34, 38, 39, 44));
      if (r >= 2) shine(cx, 28 + dy, r, warmW);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return royalcrown_hi;
},
function(){
const pearlearring_hi = (() => {
  // 真珠のイヤリング　12fps・48コマ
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
  const pearl = makeRamp(["#69638a","#9a95b8","#c3bfd6","#e4e1ed","#f5f2f7","#ffffff"]);
  const blush = hex("#ffe0eb"), aqua = hex("#e0ffff");
  const outD = hex("#1f162b"), outM = hex("#45324a"), outL = hex("#8a6826");
  const white = hex("#fffefb");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.34), 0, ramp.length - 1)];
  }

  // Static delicate golden hoop ring clasp at top
  const hoopOcc = new Uint8Array(size * size);
  const hoopCol = new Uint32Array(size * size);
  const cx = 82;
  for (let y = 14; y < 74; y++) {
    for (let x = 50; x < 114; x++) {
      const dx = x - cx, dy = y - 42;
      const r = Math.hypot(dx, dy);
      if (r >= 15.5 && r <= 24.5) {
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        const rim = Math.sin(((r - 15.5) / 9) * Math.PI);
        const lum = 0.52 + rim * 0.34 - dx * 0.014 - dy * 0.012;
        hoopOcc[y * size + x] = 1;
        hoopCol[y * size + x] = sample(gold, lum, d);
      }
    }
  }
  const hoopSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (hoopOcc[i]) { hoopSprite[i] = hoopCol[i]; continue; }
      if (hoopOcc[i - 1] || hoopOcc[i + 1] || hoopOcc[i - size] || hoopOcc[i + size]) {
        hoopSprite[i] = y > 56 ? outD : outL;
      }
    }
  }

  // Swinging large lustrous pearl sphere + ornate golden bell cap (pivot at 82, 62)
  const pOcc = new Uint8Array(size * size);
  const pCol = new Uint32Array(size * size);

  for (let y = 52; y < 148; y++) {
    for (let x = 36; x < 128; x++) {
      const dx = x - cx;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const i = y * size + x;

      // Golden attachment bail & petal cap hugging top of pearl
      if (y >= 54 && y <= 82) {
        const capW = y < 64 ? 6.5 : 6.5 + Math.pow((y - 64) / 18, 0.85) * 19.5;
        if (Math.abs(dx) <= capW && y <= 78 + Math.cos(dx * 0.25) * 4) {
          pOcc[i] = 2;
          pCol[i] = sample(gold, 0.78 - dx * 0.015 - (y - 54) * 0.012, d);
          continue;
        }
      }

      // Lush round luminous milky pearl sphere (center cy=108, r=36)
      const pdx = dx / 36, pdy = (y - 108) / 36;
      const pr = Math.hypot(pdx, pdy);
      if (pr <= 1.0) {
        const pz = Math.sqrt(Math.max(0.04, 1 - pr * pr));
        const dotL = clamp(-pdx * 0.45 - pdy * 0.48 + pz * 0.72, 0, 1);
        let lum = 0.16 + dotL * 0.78;
        // Soft warm rosy-peach subsurface bounce along bottom-right curve
        if (pdy > 0.35 && pr < 0.86) {
          pOcc[i] = 1;
          pCol[i] = (pdy > 0.52 && pr < 0.78 && Math.abs(pdx - 0.15) < 0.42) ? blush : sample(pearl, lum, d);
        } else {
          if (Math.hypot(pdx + 0.36, pdy + 0.38) < 0.22) lum = 0.99;
          pOcc[i] = 1;
          pCol[i] = sample(pearl, lum, d);
        }
      }
    }
  }

  const pSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (pOcc[i]) { pSprite[i] = pCol[i]; continue; }
      if (pOcc[i - 1] || pOcc[i + 1] || pOcc[i - size] || pOcc[i + size]) {
        pSprite[i] = y > 122 ? outD : y < 82 ? outL : outM;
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
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : aqua;
      plot(px + i, py, c); plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(hoopSprite);
    const t = ((frame % 48) + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.11;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const px0 = 82, py0 = 60;

    for (let py = 48; py < 154; py++) {
      const ry = py - py0, dr = py * size;
      for (let px = 28; px < 136; px++) {
        const rx = px - px0;
        const sx = Math.round(rx * cos + ry * sin + px0);
        const sy = Math.round(-rx * sin + ry * cos + py0);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const c = pSprite[sy * size + sx];
        if (c) data[dr + px] = c;
      }
    }

    // Soft moving pearlescent luster shifting slightly on sphere curve
    const lx = Math.round(70 - Math.sin(ang) * 48 + Math.sin(t * Math.PI / 24) * 6);
    const ly = Math.round(96 + Math.cos(ang) * 48 - 48);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      if (i * i + j * j <= 5) plot(lx + i, ly + j, (i <= 0 && j <= 0) ? white : aqua);
    }
    if (t >= 8 && t < 20) {
      const r = Math.round(9 * pulse(t, 8, 13, 14, 20));
      if (r >= 2) shine(68, 92, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pearlearring_hi;
},
function(){
const crystalbrooch_hi = (() => {
  // 水晶のブローチ　12fps・48コマ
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
  const crystal = makeRamp(["#0a435c","#117696","#20b4d6","#5be3f7","#adf7ff","#e8ffff","#ffffff"]);
  const outD = hex("#181529"), outM = hex("#2e3659"), outL = hex("#6c82ad");
  const white = hex("#fffefb"), aquaW = hex("#e0ffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.28), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const mask = new Uint8Array(size * size);
  const cx = 82, cy = 82;

  // Ornate silver scalloped oval brooch frame surrounding clear faceted aqua crystal!
  for (let y = 12; y < 152; y++) {
    for (let x = 22; x < 142; x++) {
      const dx = (x - cx) / 51, dy = (y - cy) / 64;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      // 12 decorative scalloped silver bead prongs projecting gently around oval bezel
      const petal = Math.pow(Math.abs(Math.cos(ang * 6)), 1.8) * 0.14;
      const dOuter = 0.90 + petal;
      if (r > dOuter) continue;

      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      mask[i] = 1;

      if (r <= 0.68) {
        // Clear luminous faceted aqua oval crystal interior
        occ[i] = 2;
        const octA = ((ang + Math.PI) / (Math.PI / 4));
        const sector = Math.floor(octA) % 8;
        const outerVals = [0.76, 0.90, 0.64, 0.30, 0.18, 0.34, 0.56, 0.44];
        let lum = r <= 0.42
          ? 0.68 - dx * 0.25 - dy * 0.25
          : outerVals[sector];
        if (r <= 0.42 && Math.hypot(dx + 0.16, dy + 0.16) < 0.20) lum = 0.98;
        if (Math.abs(r - 0.42) < 0.03) lum = dx + dy < 0 ? 0.94 : 0.24;
        baseCol[i] = sample(crystal, lum, d);
      } else {
        // Sculpted antique silver oval bezel frame + raised bead crests
        occ[i] = 1;
        const ridge = Math.sin(((r - 0.68) / (dOuter - 0.68)) * Math.PI);
        let lum = 0.56 + ridge * 0.30 - dx * 0.22 - dy * 0.20;
        if (r < 0.72) lum -= 0.24;
        baseCol[i] = sample(silver, lum, d);
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 118 ? outD : y < 48 ? outL : outM;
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
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : aquaW;
      plot(px + i, py, c); plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    const pos = 56 + ((t * 4.2) % 176);
    for (let y = 16; y < 148; y++) {
      const row = y * size;
      for (let x = 24; x < 140; x++) {
        if (!mask[row + x]) continue;
        const dist = Math.abs((x + y * 0.72) - pos);
        if (dist <= 6.2) data[row + x] = dist < 2.6 ? white : aquaW;
      }
    }
    if (t >= 12 && t < 26) {
      const r = Math.round(11 * pulse(t, 12, 18, 19, 26));
      if (r >= 2) shine(cx, 22, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return crystalbrooch_hi;
},
function(){
const arcanewatch_hi = (() => {
  // 懐中時計型魔具　12fps・48コマ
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

  const brass = makeRamp(["#472014","#7a3b18","#b06224","#d98e3b","#f2bc5a","#ffe58a","#fffbd0"]);
  const dialR = makeRamp(["#111226","#191e3d","#242f5c"]);
  const magic = makeRamp(["#106891","#26b0de","#78eaff","#e0ffff","#ffffff"]);
  const outD = hex("#1b111c"), outM = hex("#452518"), outL = hex("#8a5422");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const cx = 82, dcy = 104, lidCY = 46;

  // Open-lid antique brass pocket watch matching arcanewatch_16bit
  for (let y = 14; y < 152; y++) {
    for (let x = 28; x < 136; x++) {
      const dx = x - cx;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const i = y * size + x;

      // Top hinged curved open brass lid (elliptical dome perspective)
      const lidR = Math.hypot(dx / 38, (y - lidCY) / 30);
      if (lidR <= 1.0) {
        occ[i] = 1;
        if (lidR > 0.84) {
          baseCol[i] = sample(brass, 0.72 - dx * 0.008 - (y - lidCY) * 0.01, d);
        } else {
          // Brushed recessed concave inner gold lid
          let lum = 0.42 + dx * 0.006 + (y - lidCY) * 0.008;
          if (Math.hypot(dx + 14, y - lidCY + 8) < 12) lum += 0.24;
          baseCol[i] = sample(brass, lum, d);
        }
        continue;
      }

      // Small golden hinge knuckle connecting lid to watch body
      if (y >= 72 && y <= 82 && Math.abs(dx) <= 13) {
        occ[i] = 1;
        baseCol[i] = sample(brass, 0.82 - dx * 0.025, d);
        continue;
      }

      // Main round pocket watch brass case (center 82, 104, r=46)
      const dr = Math.hypot(dx, y - dcy);
      if (dr <= 46) {
        if (dr >= 36) {
          occ[i] = 1;
          const rim = Math.sin(((dr - 36) / 10) * Math.PI);
          let lum = 0.48 + rim * 0.36 - dx * 0.007 - (y - dcy) * 0.007;
          baseCol[i] = sample(brass, lum, d);
        } else {
          occ[i] = 2;
          // Deep navy arcane watch dial
          let lum = (1 - dr / 36) * 0.65;
          baseCol[i] = sample(dialR, lum, d);
        }
      }
    }
  }

  // Etched fine cyan arcane geometry circles & star hexagram inside dial
  for (let y = dcy - 34; y <= dcy + 34; y++) {
    for (let x = cx - 34; x <= cx + 34; x++) {
      const dx = x - cx, dy = y - dcy, dr = Math.hypot(dx, dy);
      if (dr > 34) continue;
      const i = y * size + x;
      if (Math.abs(dr - 28) < 1.2 || Math.abs(dr - 18) < 1.0) baseCol[i] = magic[1];
      // Subtle bright star spokes inside inner circle
      const ang = Math.atan2(dy, dx);
      if (dr < 28 && dr > 5 && Math.abs(Math.sin(ang * 3)) < 0.08) baseCol[i] = magic[2];
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 122 ? outD : y < 56 ? outL : outM;
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function drawHand(ang, len, col, w) {
    const steps = len * 2;
    for (let s = 0; s <= steps; s++) {
      const dist = s * 0.5;
      const px = Math.round(cx + Math.cos(ang) * dist);
      const py = Math.round(dcy + Math.sin(ang) * dist);
      plot(px, py, col);
      if (w >= 2) { plot(px + 1, py, col); plot(px, py + 1, col); }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Regularly pulsing cyan arcane circle & 12 clock rune pips
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);
    const pipBase = glow > 0.55 ? magic[3] : magic[2];
    for (let i = 0; i < 12; i++) {
      const a = i * (Math.PI / 6);
      const px = Math.round(cx + Math.cos(a) * 28);
      const py = Math.round(dcy + Math.sin(a) * 28);
      const col = ((i + Math.floor(t / 4)) % 3 === 0) ? magic[4] : pipBase;
      for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
        if (ox * ox + oy * oy <= 4) plot(px + ox, py + oy, col);
      }
    }

    // Smoothly rotating ornate golden minute & hour hands
    const mAng = -Math.PI / 2 + t * ((Math.PI * 2) / 48);
    const hAng = -Math.PI / 6 + t * ((Math.PI * 2) / 48) * 0.25;
    drawHand(mAng, 26, brass[5], 1);
    drawHand(hAng, 16, brass[4], 2);
    for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
      if (ox * ox + oy * oy <= 9) plot(cx + ox, dcy + oy, brass[6]);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return arcanewatch_hi;
},
function(){
const guildbadge_hi = (() => {
  // 冒険者バッジ　12fps・48コマ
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

  const gold = makeRamp(["#4a1d12","#823914","#b86016","#e6981c","#ffc82e","#ffeb7a","#fffbd0"]);
  const azure = makeRamp(["#0f1c47","#1b3882","#245ec7","#389cf0","#85daff"]);
  const silver = makeRamp(["#2e3352","#5b668c","#8f9ec2","#c3d4eb","#eef5fc","#ffffff"]);
  const red = makeRamp(["#590d22","#bd1734","#f33743","#ff9494"]);
  const outD = hex("#181326"), outM = hex("#382c1d"), outL = hex("#8a5c1a");
  const white = hex("#fffefb"), iceW = hex("#d4f5ff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.28), 0, ramp.length - 1)];
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return { dist: Math.hypot(px - (ax + vx * t), py - (ay + vy * t)), t };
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
  const mask = new Uint8Array(size * size);
  const cx = 82;

  // Classic red 5-pointed star emblem at top of shield
  const starPts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 14 : 5.8;
    starPts.push([cx + Math.cos(a) * r, 46 + Math.sin(a) * r]);
  }

  for (let y = 18; y < 148; y++) {
    const st = (y - 18) / 130;
    const hw = st < 0.44 ? 54 : 54 * Math.pow(1 - (st - 0.44) / 0.56, 0.85);
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, ax = Math.abs(dx);
      if (ax > hw) continue;
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      mask[i] = 1;

      const isRim = ax > hw - 10.5 || y < 28 || (st > 0.86);
      if (isRim) {
        occ[i] = 1;
        let lum = 0.72 - dx * 0.006 - st * 0.25;
        if (y < 23 || (ax > hw - 4 && dx < 0)) lum += 0.16;
        baseCol[i] = sample(gold, lum, d);
      } else {
        occ[i] = 2;
        // Rich royal azure field with vertical heraldic split shading
        let lum = (dx < 0 ? 0.66 : 0.42) - st * 0.28;
        baseCol[i] = sample(azure, lum, d);
      }
    }
  }

  // Two crisp crossed silver adventurer swords with gold crossguards & pommels
  const swords = [[50, 56, 114, 120], [114, 56, 50, 120]];
  for (const [ax, ay, bx, by] of swords) {
    const dxS = bx - ax, dyS = by - ay, len = Math.hypot(dxS, dyS);
    const nx = -dyS / len, ny = dxS / len;
    const hx = bx - (dxS / len) * 20, hy = by - (dyS / len) * 20;
    for (let y = 48; y < 132; y++) for (let x = 40; x < 124; x++) {
      const { dist, t } = sdSeg(x, y, ax, ay, hx, hy);
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const bladeW = t < 0.12 ? (t / 0.12) * 5.2 : 5.2;
      if (dist <= bladeW) {
        const side = ((x - ax) * nx + (y - ay) * ny) / Math.max(1, bladeW);
        occ[y * size + x] = 3;
        baseCol[y * size + x] = sample(silver, side < 0 ? 0.88 : 0.44, d);
      }
      // Gold hilt guard & pommel
      const gDist = sdSeg(x, y, hx - nx * 10, hy - ny * 10, hx + nx * 10, hy + ny * 10).dist;
      const pDist = sdSeg(x, y, hx, hy, bx, by).dist;
      if (gDist <= 3.0 || pDist <= 2.6 || Math.hypot(x - bx, y - by) <= 4.0) {
        occ[y * size + x] = 1;
        baseCol[y * size + x] = sample(gold, 0.78 - d * 0.2, d);
      }
    }
  }

  // Red heraldic star badge near top center
  for (let y = 30; y <= 62; y++) {
    for (let x = cx - 16; x <= cx + 16; x++) {
      if (inPoly(x, y, starPts)) {
        occ[y * size + x] = 4;
        baseCol[y * size + x] = sample(red, 0.84 - (x - cx + y - 46) * 0.025, 0);
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 118 ? outD : y < 44 ? outL : outM;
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
    const ang = Math.sin(t * Math.PI / 24) * 0.06;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const showSheen = Math.abs(ang) < 0.036;
    const pos = 56 + ((t * 4.2) % 176);

    for (let py = 12; py < size - 8; py++) {
      const ry = py - 82, dr = py * size;
      for (let px = 12; px < size - 8; px++) {
        const rx = px - cx;
        const sx = Math.round(rx * cos + ry * sin + cx);
        const sy = Math.round(-rx * sin + ry * cos + 82);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const si = sy * size + sx;
        let c = sprite[si];
        if (!c) continue;
        if (showSheen && mask[si]) {
          const dist = Math.abs((sx + sy * 0.72) - pos);
          if (dist <= 6.2) c = dist < 2.6 ? white : iceW;
        }
        data[dr + px] = c;
      }
    }
    if (t >= 18 && t < 30) {
      const r = Math.round(8 * pulse(t, 18, 23, 24, 30));
      if (r >= 2) shine(cx, 46, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return guildbadge_hi;
},
function(){
const goldbracelet_hi = (() => {
  // 黄金の腕輪　12fps・48コマ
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
  const ruby = makeRamp(["#450920","#9c1330","#eb2b3e","#ff9494","#ffffff"]);
  const outD = hex("#261119"), outM = hex("#542414"), outL = hex("#995216");
  const white = hex("#fffefb"), warmW = hex("#fffbd0");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const cx = 82, cy = 84;
  const rot = -0.34, ca = Math.cos(-rot), sa = Math.sin(-rot);

  // Oblique wide braided rope-twist golden cuff bracelet with central small crimson ruby!
  for (let y = 26; y < 142; y++) {
    for (let x = 16; x < 148; x++) {
      const dx = x - cx, dy = y - cy;
      const u = dx * ca - dy * sa;
      const v = dx * sa + dy * ca;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const i = y * size + x;

      // Back top inner arc of cuff (v < 0)
      const backOut = Math.hypot(u / 59, (v + 12) / 30);
      const backIn = Math.hypot(u / 46, (v + 6) / 18);
      if (backOut <= 1.0 && backIn >= 1.0 && v < 8) {
        const lum = 0.42 - u * 0.006 - v * 0.008;
        occ[i] = 1; baseCol[i] = sample(gold, lum, d);
      }

      // Front wide thick braided gold rope cuff face (v: -6..42)
      const frontOut = Math.hypot(u / 62, (v - 6) / 34);
      const frontIn = Math.hypot(u / 54, (v + 20) / 28);
      if (frontOut <= 1.0 && v >= -6 && (frontIn >= 1.0 || v > 12)) {
        const ny = (v - 14) / 24;
        // Diagonal twisted braided rope relief grooves wrapping around bangle
        const rope = Math.sin((u * 0.24 + v * 0.28) * Math.PI);
        const ridge = Math.sin((u * 0.24 - v * 0.12) * Math.PI);
        let lum = 0.56 - Math.abs(ny) * 0.34 - u * 0.004 + rope * 0.22 + ridge * 0.08;
        if (ny < -0.58 || ny > 0.72) lum -= 0.16;
        occ[i] = 2; baseCol[i] = sample(gold, lum, d);
      }
    }
  }

  // Gleaming small round ruby gem bezel-set at center front of cuff
  const gx = 86, gy = 98;
  for (let j = -14; j <= 14; j++) for (let i = -14; i <= 14; i++) {
    const r = Math.hypot(i, j);
    if (r <= 12.2) {
      const idx = (gy + j) * size + (gx + i);
      if (r > 9.0) { occ[idx] = 2; baseCol[idx] = sample(gold, 0.86 - (i + j) * 0.04, 0); }
      else {
        let lum = 0.65 - (i + j) * 0.05;
        if (Math.hypot(i + 3, j + 3) < 2.8) lum = 0.98;
        occ[idx] = 3; baseCol[idx] = sample(ruby, lum, 0);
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
  function shine(px, py, r, c2) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : c2;
      plot(px + i, py, c); plot(px, py + i, c);
    }
  }

  const pts = [[46, 102, warmW], [68, 108, warmW], [86, 98, white], [108, 94, warmW], [124, 78, warmW]];

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.08;
    const cos = Math.cos(ang), sin = Math.sin(ang);

    for (let py = 20; py < 146; py++) {
      const ry = py - cy, dr = py * size;
      for (let px = 12; px < 152; px++) {
        const rx = px - cx;
        const sx = Math.round(rx * cos + ry * sin + cx);
        const sy = Math.round(-rx * sin + ry * cos + cy);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const c = sprite[sy * size + sx];
        if (c) data[dr + px] = c;
      }
    }
    pts.forEach(([sx, sy, c2], idx) => {
      const k = (t - idx * 8 + 48) % 48;
      if (k < 9) {
        const r = Math.round(7 * pulse(k, 0, 3, 4, 9));
        if (r >= 2) shine(sx, sy, r, c2);
      }
    });
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return goldbracelet_hi;
},
function(){
const anklet_hi = (() => {
  // 鈴のアンクレット　12fps・48コマ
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
  const outD = hex("#181529"), outM = hex("#2e3659"), outL = hex("#6c82ad");
  const white = hex("#fffefb"), iceW = hex("#daeefe");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }
  function makeSprite(occ, col, yLow) {
    const out = new Uint32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) { out[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          out[i] = y > yLow ? outD : y < 56 ? outL : outM;
        }
      }
    }
    return out;
  }

  // Oblique delicate silver chain ankle loop
  const chOcc = new Uint8Array(size * size);
  const chCol = new Uint32Array(size * size);
  const cx = 82, cy = 72;
  const rx = 56, ry = 31;
  const steps = 110;
  for (let s = 0; s < steps; s++) {
    const a = (s / steps) * Math.PI * 2;
    const lx = Math.round(cx + Math.cos(a) * rx - Math.sin(a) * 10);
    const ly = Math.round(cy + Math.sin(a) * ry - Math.cos(a) * 8);
    const bright = (s % 4) < 2;
    for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
      const r = Math.hypot(ox, oy);
      if (r <= 3.1 && r >= (bright ? 0.0 : 1.0)) {
        const idx = (ly + oy) * size + (lx + ox);
        chOcc[idx] = 1;
        chCol[idx] = sample(silver, bright ? 0.84 - r * 0.14 : 0.45 - r * 0.10, 0);
      }
    }
  }
  const chainSprite = makeSprite(chOcc, chCol, 86);

  // Build reusable round silver jingle bell sprite helper
  function buildBell(bx, by) {
    const occ = new Uint8Array(size * size);
    const col = new Uint32Array(size * size);
    for (let y = by - 22; y <= by + 20; y++) {
      for (let x = bx - 20; x <= bx + 20; x++) {
        const dx = x - bx, dy = y - by;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        // Top hanging ring loop
        const lr = Math.hypot(dx, dy + 17);
        if (lr >= 3.2 && lr <= 6.2) {
          occ[y * size + x] = 1;
          col[y * size + x] = sample(silver, 0.72 - dx * 0.04, d);
          continue;
        }
        // Round plump silver bell sphere with equatorial ridge & dark bottom sound slit!
        const r = Math.hypot(dx, dy);
        if (r <= 15.5) {
          const nz = Math.sqrt(Math.max(0.05, 1 - (r / 15.5) * (r / 15.5)));
          let lum = 0.28 + clamp(-dx * 0.032 - dy * 0.036 + nz * 0.65, 0, 1) * 0.64;
          if (Math.abs(dy - 1) <= 1.2) lum = 0.18; // classic equatorial seam
          if (dy > 4 && Math.abs(dx) <= 6.5 && dy < 9.5) lum = 0.05; // dark sound slot
          if (Math.hypot(dx, dy - 8.5) <= 2.4) lum = 0.05; // center circular slot hole
          if (Math.hypot(dx + 5, dy + 5) <= 3.6) lum = 0.98;
          occ[y * size + x] = 1;
          col[y * size + x] = sample(silver, lum, d);
        }
      }
    }
    return makeSprite(occ, col, by + 10);
  }

  const bell1 = buildBell(52, 114);
  const bell2 = buildBell(84, 120);
  const bell3 = buildBell(116, 108);

  function blit(src, dy) {
    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const sr = sy * size, dr = y * size;
      for (let x = 0; x < size; x++) {
        const c = src[sr + x];
        if (c) data[dr + x] = c;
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
    const t = ((frame % 48) + 48) % 48;
    const sway = Math.round(Math.sin(t * Math.PI / 24) * 2.8);
    const hop = (ph) => Math.round(-Math.abs(Math.sin((t + ph) * Math.PI / 24)) * 5.6);
    const h1 = hop(0), h2 = hop(8), h3 = hop(16);

    blit(chainSprite, sway);
    blit(bell1, sway + h1);
    blit(bell2, sway + h2);
    blit(bell3, sway + h3);

    if (t % 24 < 6) shine(47, 109 + sway + h1, 5);
    if ((t + 16) % 24 < 6) shine(79, 115 + sway + h2, 7);
    if ((t + 8) % 24 < 6) shine(111, 103 + sway + h3, 5);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return anklet_hi;
},
function(){
const hairpin_hi = (() => {
  // 蝶のかんざし　12fps・48コマ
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

  const lacquer = makeRamp(["#110c1c","#1f1730","#352a54","#574780","#8573b0"]);
  const crimson = makeRamp(["#38091b","#660e26","#991532","#cf1e38","#f2434c","#ff8c85","#ffc7c2"]);
  const gold = makeRamp(["#572410","#9e4e16","#e0981b","#ffc82e","#ffeb7a","#fffbd0","#ffffff"]);
  const outD = hex("#181021"), outM = hex("#361529"), outL = hex("#7a2c2b");
  const white = hex("#fffefb"), warmW = hex("#fffbd0");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return { dist: Math.hypot(px - (ax + vx * t), py - (ay + vy * t)), t };
  }
  function makeSprite(occ, col, yLow) {
    const out = new Uint32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) { out[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          out[i] = y > yLow ? outD : y < 56 ? outL : outM;
        }
      }
    }
    return out;
  }

  // Obsidian-black lacquered diagonal hairpin stick
  const stickOcc = new Uint8Array(size * size), stickCol = new Uint32Array(size * size);
  for (let y = 26; y < 148; y++) for (let x = 22; x < 134; x++) {
    const { dist, t } = sdSeg(x, y, 26, 142, 120, 46);
    const r = 1.6 + t * 4.2;
    if (dist <= r) {
      const side = ((x - 26) * -0.71 + (y - 142) * -0.71) / Math.max(1, r);
      stickOcc[y * size + x] = 1;
      stickCol[y * size + x] = sample(lacquer, 0.56 - side * 0.34, 0);
    }
  }
  const stickSprite = makeSprite(stickOcc, stickCol, 108);

  function buildTassel(tx, topY, cordLen) {
    const occ = new Uint8Array(size * size), col = new Uint32Array(size * size);
    const botCord = topY + cordLen;
    for (let y = topY; y <= botCord + 32; y++) {
      for (let x = tx - 10; x <= tx + 10; x++) {
        const dx = x - tx;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        if (y < botCord) {
          if (Math.abs(dx) <= 1.5) { occ[y * size + x] = 1; col[y * size + x] = gold[3]; }
        } else if (y < botCord + 6) {
          if (Math.abs(dx) <= 4.5) { occ[y * size + x] = 1; col[y * size + x] = sample(gold, 0.85 - dx * 0.08, d); }
        } else {
          const k = (y - (botCord + 6)) / 26;
          const hw = 4.5 + k * 4.0;
          if (Math.abs(dx) <= hw && y <= botCord + 30) {
            const silk = Math.cos(dx * 1.4) * 0.16;
            occ[y * size + x] = 1; col[y * size + x] = sample(gold, 0.70 - Math.abs(dx) * 0.04 - k * 0.18 + silk, d);
          }
        }
      }
    }
    return makeSprite(occ, col, botCord + 24);
  }
  const tassel1 = buildTassel(96, 62, 26);
  const tassel2 = buildTassel(118, 62, 36);

  // Graceful sweeping sculpted red butterfly wings (angled tilted forewings & scalloped hindwings)
  function buildButterfly(wingScaleX) {
    const occ = new Uint8Array(size * size), col = new Uint32Array(size * size);
    const bx = 107, by = 48;
    for (let y = 14; y < 86; y++) for (let x = 58; x < 154; x++) {
      const dx = (x - bx) / wingScaleX, dy = y - by;
      const adx = Math.abs(dx);
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Swept-up graceful forewing teardrop rotated ~-32 deg outward
      const fx = adx - 4, fy = dy + 4;
      const cu = Math.cos(0.56), su = Math.sin(0.56);
      const u = fx * cu - fy * su;
      const v = fx * su + fy * cu;
      const fore = u >= 0 && u <= 41 && Math.abs(v) <= 17.5 * Math.sin(Math.pow(clamp(u / 41, 0, 1), 0.72) * Math.PI * 0.96);

      // Rounded delicate hindwing curving down-outward
      const hx = adx - 2, hy = dy - 3;
      const ch = Math.cos(-0.68), sh = Math.sin(-0.68);
      const hu = hx * ch - hy * sh;
      const hv = hx * sh + hy * ch;
      const hind = hu >= 0 && hu <= 27 && Math.abs(hv) <= 13.0 * Math.sin(Math.pow(clamp(hu / 27, 0, 1), 0.68) * Math.PI * 0.96);

      if (fore || hind) {
        const edge = fore ? (1 - Math.abs(v) / Math.max(1, 17.5 * Math.sin(Math.pow(clamp(u / 41, 0, 1), 0.72) * Math.PI * 0.96))) : (1 - Math.abs(hv) / Math.max(1, 13.0 * Math.sin(Math.pow(clamp(hu / 27, 0, 1), 0.68) * Math.PI * 0.96)));
        let lum = 0.72 - (fore ? u / 52 : hu / 42) - (1 - edge) * 0.24 - (dx > 0 ? 0.08 : 0);
        // Subtle darker crimson wing venation lines fanning outward
        if (fore && Math.abs(Math.sin(v * 0.42)) < 0.14 && u > 8 && u < 34) lum -= 0.22;
        if (hind && Math.abs(Math.sin(hv * 0.45)) < 0.14 && hu > 6 && hu < 22) lum -= 0.22;
        // Delicate pale-gold outer wing pearl dot accents
        if (fore && Math.hypot(u - 29, v + 1) < 3.6) {
          occ[y * size + x] = 2; col[y * size + x] = sample(gold, 0.88, d);
        } else if (hind && Math.hypot(hu - 18, hv - 1) < 2.6) {
          occ[y * size + x] = 2; col[y * size + x] = sample(gold, 0.84, d);
        } else {
          occ[y * size + x] = 1; col[y * size + x] = sample(crimson, lum, d);
        }
      }

      // Slender golden body & delicate antennae tips
      if (Math.abs(x - bx) <= 3.2 && Math.abs(dy) <= 15) {
        occ[y * size + x] = 2; col[y * size + x] = sample(gold, 0.86 - Math.abs(x - bx) * 0.09, d);
      }
      if (dy < -13 && dy > -26 && (Math.abs(Math.abs(x - bx) - (-(dy + 13) * 0.65)) < 1.2)) {
        occ[y * size + x] = 2; col[y * size + x] = gold[4];
      }
    }
    return makeSprite(occ, col, 68);
  }
  const bfOpen = buildButterfly(1.0);
  const bfMid = buildButterfly(0.76);

  function blitRot(src, cx, cy, ang) {
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const minY = Math.max(0, cy - 8), maxY = Math.min(size - 1, cy + 78);
    const minX = Math.max(0, cx - 28), maxX = Math.min(size - 1, cx + 28);
    for (let py = minY; py <= maxY; py++) {
      const ry = py - cy, dr = py * size;
      for (let px = minX; px <= maxX; px++) {
        const rx = px - cx;
        const sx = Math.round(rx * cos + ry * sin + cx);
        const sy = Math.round(-rx * sin + ry * cos + cy);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const c = src[sy * size + sx];
        if (c) data[dr + px] = c;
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

  return function(frame = 0) {
    data.fill(0);
    data.set(stickSprite);
    const t = ((frame % 48) + 48) % 48;
    const w = Math.sin(t * Math.PI / 24);
    blitRot(tassel1, 96, 62, w * 0.14);
    blitRot(tassel2, 118, 62, Math.sin(t * Math.PI / 24 - 0.6) * 0.16);
    const bf = Math.sin(t * Math.PI / 12) > 0.4 ? bfMid : bfOpen;
    for (let i = 0; i < size * size; i++) if (bf[i]) data[i] = bf[i];
    if (t >= 8 && t < 20) {
      const r = Math.round(7 * Math.max(0, Math.min(1, (t - 8) / 5, (20 - t) / 6)));
      if (r >= 2) shine(107, 42, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hairpin_hi;
},
function(){
const royalchalice_hi = (() => {
  // 黄金の秘宝杯　12fps・48コマ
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

  const gold = makeRamp([
    "#4d2016","#783614","#a85814","#d68316","#f2b01e","#ffd442","#ffeb80","#fff7bd","#ffffff"
  ]);
  const ruby = makeRamp(["#450920","#7a102f","#b51833","#eb2f42","#ff666b","#ffaba8","#ffffff"]);
  const sap = makeRamp(["#0f1d54","#1b42a3","#3391f0","#99e3ff","#e8fbff","#ffffff"]);
  const outD = hex("#2e1318"), outM = hex("#5c2614"), outL = hex("#8a4616");
  const white = hex("#ffffff"), warmW = hex("#fff6c4");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.34), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const mask = new Uint8Array(size * size);
  const cx = 82;

  // Profile radius of ornate royal golden treasure goblet (y: 22..142)
  function cupRadius(y) {
    if (y < 22 || y > 142) return -1;
    if (y <= 90) {
      const t = (y - 22) / 68;
      if (t < 0.08) return 52 - (0.08 - t) * 42;
      if (t < 0.50) return 49 - Math.pow((t - 0.08) / 0.42, 1.4) * 6;
      return 43 * Math.cos(((t - 0.50) / 0.50) * 1.24) + 1;
    }
    if (y <= 114) {
      const kn = Math.sin(clamp((y - 92) / 16, 0, 1) * Math.PI);
      return 11.5 + kn * 10.5;
    }
    const bt = (y - 114) / 28;
    if (bt < 0.72) return 13 + Math.pow(bt / 0.72, 0.72) * 34;
    return 47 - ((bt - 0.72) / 0.28) * 4;
  }

  for (let y = 16; y < 148; y++) {
    const rad = cupRadius(y);
    if (rad <= 0) continue;
    for (let x = cx - 56; x <= cx + 56; x++) {
      const dx = x - cx, i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Hollow wide golden goblet opening rim (empty interior!)
      const ellTop = Math.hypot(dx / 52, (y - 28) / 12);
      if (y <= 40 && ellTop <= 1.0) {
        occ[i] = 1; mask[i] = 1;
        const inNorm = dx / 48;
        let lum = clamp(0.16 + Math.max(0, inNorm) * 0.48 + (y - 20) * 0.015, 0, 0.72);
        if (ellTop > 0.80) lum = y < 29 ? 0.88 - Math.abs(inNorm) * 0.16 : 0.80 - inNorm * 0.20;
        baseCol[i] = sample(gold, lum, d);
        continue;
      }

      if (Math.abs(dx) > rad) continue;
      if (y > 134) {
        if (Math.hypot(dx / 47, (y - 133) / 10.5) > 1.02) continue;
      }

      occ[i] = 1; mask[i] = 1;
      const un = dx / Math.max(1, rad);
      const nz = Math.sqrt(Math.max(0.05, 1 - un * un));
      const refl = Math.cos((un + 0.36) * 2.9);
      let lum = 0.26 + Math.max(0, refl) * 0.52 + (un > 0.55 ? (un - 0.55) * 0.42 : 0) + nz * 0.16;
      // Rich embossed molding bands & carved rope trim ridges
      if (y >= 39 && y <= 44) lum += (y === 41 || y === 42) ? 0.20 : -0.22;
      if (y >= 88 && y <= 92) lum *= 0.65;
      if (y >= 97 && y <= 106) {
        const ky = (y - 101.5) / 4.5;
        lum += (1 - ky * ky) * 0.24;
      }
      if (y >= 113 && y <= 116) lum *= 0.68;
      if (y >= 126 && y <= 130) lum += 0.18;
      if (y > 135) lum -= 0.24;
      if (y < 60 && un < -0.45 && un > -0.78) lum += 0.16;
      baseCol[i] = sample(gold, lum, d);
    }
  }

  // Three ornate bezel-set treasure jewels studded across the goblet bowl (sapphire, center ruby, sapphire!)
  const jewels = [
    { gx: cx, gy: 64, rx: 12.5, ry: 14.5, ramp: ruby },
    { gx: cx - 30, gy: 63, rx: 8.5, ry: 10.5, ramp: sap },
    { gx: cx + 30, gy: 63, rx: 8.5, ry: 10.5, ramp: sap }
  ];
  for (const j of jewels) {
    for (let y = Math.floor(j.gy - j.ry - 4); y <= Math.ceil(j.gy + j.ry + 4); y++) {
      for (let x = Math.floor(j.gx - j.rx - 4); x <= Math.ceil(j.gx + j.rx + 4); x++) {
        const dx = (x - j.gx) / j.rx, dy = (y - j.gy) / j.ry;
        const dist = Math.hypot(dx, dy);
        if (dist > 1.24) continue;
        const idx = y * size + x;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        if (dist > 1.0) {
          occ[idx] = 2;
          baseCol[idx] = sample(gold, clamp(0.68 - (dx + dy) * 0.30, 0.1, 0.96), d);
        } else {
          occ[idx] = 3;
          let rLum = 0.42 - (dx * 0.32 + dy * 0.28);
          if (dist > 0.72) rLum -= 0.18;
          if (dy > 0.26 && dist < 0.85) rLum += 0.34 * (dy - 0.26);
          if (Math.hypot((dx + 0.32) * 1.4, (dy + 0.36) * 1.1) < 0.30) rLum = 0.98;
          baseCol[idx] = sample(j.ramp, rLum, d);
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
        sprite[i] = y > 122 ? outD : y < 44 ? outL : outM;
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
    if (r >= 4) {
      plot(px - 1, py - 1, warmW); plot(px + 1, py - 1, warmW);
      plot(px - 1, py + 1, warmW); plot(px + 1, py + 1, warmW);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // White luster slowly touring across rim & jewels
    const pos = 66 + ((t * 4.2) % 176);
    for (let y = 20; y < 88; y++) {
      const row = y * size;
      for (let x = 28; x < 136; x++) {
        if (!mask[row + x]) continue;
        const dist = Math.abs((x + y * 0.85) - pos);
        if (dist <= 6.2) data[row + x] = dist < 2.6 ? white : warmW;
      }
    }
    if (t >= 10 && t < 26) {
      const r = Math.round(11 * pulse(t, 10, 16, 18, 26));
      if (r >= 2) shine(cx - 3, 59, r);
    }
    if (t >= 28 && t < 40) {
      const r = Math.round(7 * pulse(t, 28, 33, 34, 40));
      if (r >= 2) shine(44, 34, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return royalchalice_hi;
}
]);
