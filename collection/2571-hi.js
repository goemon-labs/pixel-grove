window.pixelBatch("2571-hi",[
function(){
const ancientgear_hi = (() => {
  // 古代の歯車　12fps・48コマ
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

  const bronze = makeRamp(["#381a14","#5c2c1a","#874422","#b36732","#d98e4c","#f2bc79","#ffe3ab"]);
  const rune = makeRamp(["#073d47","#0f7291","#2ac4de","#8cf4ff","#e0ffff","#ffffff"]);
  const outD = hex("#1f1218"), outM = hex("#452418"), outL = hex("#7d4c26");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.34), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const runeMask = new Uint8Array(size * size);
  const cx = 82, cy = 82;

  for (let y = 12; y < 152; y++) {
    for (let x = 12; x < 152; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      // 8 sturdy beveled antique bronze gear teeth
      const toothWave = Math.cos(ang * 8);
      const outerR = toothWave > 0.32 ? 66 : toothWave > 0.08 ? 54 + (toothWave - 0.08) * 50 : 54;
      if (r > outerR) continue;
      // Central hollow axle hole
      if (r < 17) continue;
      // 4 carved cutout windows between sturdy cross spokes
      if (r >= 24 && r <= 39) {
        const spoke = Math.abs(Math.sin(ang * 2));
        if (spoke > 0.36) continue;
      }

      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      let lum = 0.52 - (dx * 0.004 + dy * 0.005);
      // Raised beveled outer rim ring & recessed rune channel
      if (r > 52) lum += (toothWave > 0.5 ? 0.14 : -0.10);
      else if (r >= 41 && r <= 50) {
        lum -= 0.18;
        // Carved glowing cyan ancient rune ring dashes & glyphs
        const seg = ((ang + Math.PI) / (Math.PI * 2)) * 24;
        const sf = seg - Math.floor(seg);
        if (r >= 43.5 && r <= 47.5 && sf > 0.22 && sf < 0.78) {
          occ[i] = 2;
          runeMask[i] = 1;
          baseCol[i] = rune[2];
          continue;
        }
      } else if (r >= 39 && r < 41) lum += 0.20;
      else if (r >= 17 && r < 23) lum += 0.12 - (r < 19 ? 0.32 : 0);
      // Subtle verdigris patina flecks on antique recesses
      const patina = Math.sin(x * 0.35 + y * 0.25) * Math.cos(x * 0.18 - y * 0.31);
      if (patina > 0.88 && r < 54 && r > 22) {
        occ[i] = 1; baseCol[i] = rune[0]; continue;
      }

      occ[i] = 1;
      baseCol[i] = sample(bronze, lum, d);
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

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const p = t < 18 ? t / 18 : t < 24 ? 1 : t < 42 ? 1 - (t - 24) / 18 : 0;
    const ease = p * p * (3 - 2 * p);
    const ang = ease * 0.62;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const runeGlow = (t >= 18 && t < 28) || t >= 40;
    const rCol = runeGlow ? ((t % 4 < 2) ? rune[5] : rune[3]) : rune[2];

    for (let py = 10; py < 154; py++) {
      const ry = py - cy, dr = py * size;
      for (let px = 10; px < 154; px++) {
        const rx = px - cx;
        const sx = Math.round(rx * cos + ry * sin + cx);
        const sy = Math.round(-rx * sin + ry * cos + cy);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const si = sy * size + sx;
        const c = sprite[si];
        if (!c) continue;
        data[dr + px] = runeMask[si] ? rCol : c;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ancientgear_hi;
},
function(){
const energycore_hi = (() => {
  // エネルギーコア　12fps・48コマ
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

  const cageR = makeRamp(["#131021","#241e3b","#3b3559","#59537d","#7f7ba6","#aec0db","#e3effa"]);
  const cyan = makeRamp(["#0f2d73","#1464a3","#1ca0cf","#38dcf5","#8ff4ff","#e0ffff","#ffffff"]);
  const outD = hex("#110d1c"), outM = hex("#26213d"), outL = hex("#58527d");
  const white = hex("#fffefb"), aquaW = hex("#e0ffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }

  const cageOcc = new Uint8Array(size * size);
  const cageCol = new Uint32Array(size * size);
  const cx = 82, cy = 82;

  for (let y = 14; y < 150; y++) {
    for (let x = 14; x < 150; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > 63 || r < 24) continue;
      const ang = Math.atan2(dy, dx);
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      // Outer thick containment ring (r: 48..63) + 4 curved inward clamp brackets
      const onRing = r >= 48;
      const onClamp = r >= 27 && r < 49 && (Math.abs(Math.sin(ang)) < 0.28 || Math.abs(Math.cos(ang)) < 0.28);
      // Only leave horizontal thick left/right clamps + top/bottom diagonal tabs matching energycore_16bit
      const isLeftRight = r >= 28 && r < 49 && Math.abs(dy) <= 13;
      const isTopBot = r >= 44 && Math.abs(dx) <= 14;
      if (!onRing && !isLeftRight && !isTopBot) continue;

      const i = y * size + x;
      let lum = 0.50 - (dx * 0.005 + dy * 0.006);
      if (onRing) {
        if (r > 58) lum -= 0.18;
        else if (r >= 50 && r <= 54) lum += 0.20;
        // Corner metal bracket plates
        if (Math.abs(Math.abs(dx) - Math.abs(dy)) < 14 && r > 49) lum += 0.10;
      } else if (isLeftRight) {
        lum = 0.52 - dy * 0.02 - (Math.abs(dx) < 34 ? 0.14 : -0.10);
      }
      cageOcc[i] = 1;
      cageCol[i] = sample(cageR, lum, d);
    }
  }

  const cageSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (cageOcc[i]) { cageSprite[i] = cageCol[i]; continue; }
      if (cageOcc[i - 1] || cageOcc[i + 1] || cageOcc[i - size] || cageOcc[i + size]) {
        cageSprite[i] = y > 110 ? outD : y < 52 ? outL : outM;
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

  const corners = [[42, 42], [122, 42], [122, 122], [42, 122]];

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const g = 1 + 0.12 * Math.sin(t * Math.PI / 12);

    // Base glowing plasma sphere inside the open cage gap
    for (let j = -48; j <= 48; j++) {
      for (let i = -48; i <= 48; i++) {
        const r = Math.hypot(i, j);
        if (r <= 49) {
          const val = clamp((1 - r / 48) * 0.88 + (g - 1) * 0.65, 0, 1);
          const idx = Math.floor(val * 6);
          plot(cx + i, cy + j, cyan[clamp(idx, 0, 6)]);
        }
      }
    }

    // Rotating swirling energy ribbons inside sphere
    const a0 = t * Math.PI / 24;
    for (let arm = 0; arm < 3; arm++) {
      const baseA = a0 + arm * ((Math.PI * 2) / 3);
      for (let s = 4; s <= 38; s += 2) {
        const sw = baseA + s * 0.085;
        const px = Math.round(cx + Math.cos(sw) * s);
        const py = Math.round(cy + Math.sin(sw) * s);
        const col = s < 16 ? white : s < 28 ? aquaW : cyan[4];
        plot(px, py, col); plot(px + 1, py, col); plot(px, py + 1, col);
      }
    }
    shine(cx, cy, Math.round(12 * g), aquaW);

    // Layer spherical metallic containment cage over energy sphere
    for (let i = 0; i < size * size; i++) {
      if (cageSprite[i]) data[i] = cageSprite[i];
    }

    // Rotating metallic corner specular sparks
    const [gx, gy] = corners[Math.floor(t / 12) % 4];
    if ((t % 12) < 8) {
      const r = Math.round(7 * pulse(t % 12, 0, 3, 4, 8));
      if (r >= 2) shine(gx, gy, r, white);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return energycore_hi;
},
function(){
const silveringot_hi = (() => {
  // 銀の延べ棒　12fps・48コマ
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

  const silver = makeRamp(["#1f2036","#353957","#525e82","#788ab0","#a6bbd9","#cfe2f5","#edf6ff","#ffffff"]);
  const outD = hex("#181529"), outM = hex("#2e3352"), outL = hex("#65769e");
  const white = hex("#fffefb"), iceW = hex("#e3f3ff");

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

  // Oblique trapezoidal silver bullion bar matching silveringot_16bit orientation
  const topFace = [[94,40],[130,60],[64,104],[28,84]];
  const frontFace = [[28,84],[64,104],[54,126],[18,104]];
  const rightFace = [[64,104],[130,60],[146,84],[54,126]];

  // Recessed minting stamp inner rectangle on top face
  const stamp = [[88,52],[112,66],[70,94],[46,80]];

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const mask = new Uint8Array(size * size);

  for (let y = 32; y < 134; y++) {
    for (let x = 14; x < 152; x++) {
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      if (inPoly(x, y, topFace)) {
        occ[i] = 1; mask[i] = 1;
        let lum = 0.80 - (x - 28) * 0.0012 - (y - 40) * 0.0015;
        // Subtle brushed horizontal silver lines
        lum += Math.sin((x + y * 1.4) * 0.35) * 0.03;
        // Crisp inset rectangular stamp bezel on top face
        if (inPoly(x, y, stamp)) {
          const insetInner = inPoly(x, y, [[90,56],[107,66],[70,90],[53,80]]);
          if (!insetInner) lum = 0.42;
          else {
            lum = 0.72 + Math.sin(x * 0.25) * 0.04;
            // Delicate emblem star line inside bullion stamp
            if (Math.hypot((x - 79) / 7, (y - 73) / 4) < 0.7) lum = 0.90;
          }
        }
        baseCol[i] = sample(silver, lum, d);
      } else if (inPoly(x, y, frontFace)) {
        occ[i] = 2; mask[i] = 1;
        const lum = 0.54 - (y - 84) * 0.008 + (x - 18) * 0.0015;
        baseCol[i] = sample(silver, lum, d);
      } else if (inPoly(x, y, rightFace)) {
        occ[i] = 3; mask[i] = 1;
        const lum = 0.26 - (y - 60) * 0.002 + (130 - x) * 0.001;
        baseCol[i] = sample(silver, lum, d);
      }
    }
  }

  // Razor-sharp gleaming chamfer bevel edges between faces
  for (let y = 34; y < 132; y++) {
    for (let x = 16; x < 150; x++) {
      const i = y * size + x;
      if (!occ[i]) continue;
      if (occ[i] === 1 && (occ[i + size] === 2 || occ[i + size] === 3 || occ[i + 1] === 3)) baseCol[i] = white;
      else if (occ[i] === 2 && occ[i + 1] === 3) baseCol[i] = silver[6];
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 106 ? outD : y < 60 ? outL : outM;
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

    // White light band sliding smoothly up front slope across top face
    const pos = 180 - ((t * 3.8) % 162);
    for (let y = 36; y < 130; y++) {
      const row = y * size;
      for (let x = 16; x < 148; x++) {
        if (!mask[row + x]) continue;
        const dist = Math.abs((x + y * 0.85) - pos);
        if (dist <= 6.8) data[row + x] = dist < 2.8 ? white : iceW;
      }
    }
    if (t >= 18 && t < 30) {
      const r = Math.round(9 * pulse(t, 18, 23, 24, 30));
      if (r >= 2) shine(64, 102, r);
    }
    if (t >= 30 && t < 40) {
      const r = Math.round(7 * pulse(t, 30, 34, 35, 40));
      if (r >= 2) shine(96, 44, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return silveringot_hi;
},
function(){
const ruby_hi = (() => {
  // ルビー　12fps・48コマ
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

  const rubyR = makeRamp([
    "#330618","#5c0b24","#8a122e","#bd1734","#e3293f","#f5565b","#ff8c8c","#ffc7c4","#fff5f2"
  ]);
  const outD = hex("#210917"), outM = hex("#4d0e24"), outL = hex("#99263a");
  const white = hex("#fffefb"), pinkW = hex("#ffd6d1");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.28), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const mask = new Uint8Array(size * size);
  const cx = 82, cy = 82;

  // Classic round brilliant multi-faceted crimson ruby matching ruby_16bit
  for (let y = 16; y < 148; y++) {
    for (let x = 16; x < 148; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > 61) continue;
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const ang = Math.atan2(dy, dx);
      const octA = ((ang + Math.PI) / (Math.PI / 4));
      const sector = Math.floor(octA) % 8;
      const sFrac = octA - Math.floor(octA);
      occ[i] = 1; mask[i] = 1;

      if (r <= 34) {
        // Clear luminous octagonal table with subtle internal pavilion star facets
        const star = Math.abs(Math.sin(ang * 4));
        let lum = 0.56 - (dx * 0.004 + dy * 0.004) + (star > 0.72 ? 0.08 : -0.05);
        // Bottom-right caustic glow bounce inside crystal
        if (dy > 10 && r < 30) lum += 0.14;
        // Bold crisp upper-left white specular reflection spot
        const sp = Math.hypot((dx + 12) * 1.1, (dy + 13) * 0.9);
        if (sp < 10) lum = 0.98;
        else if (sp < 16) lum += 0.22;
        if (r > 32) lum = dx + dy < 0 ? 0.92 : 0.20;
        baseCol[i] = sample(rubyR, lum, d);
      } else {
        // 8 crisp crown bezel & kite facets contrasting dark wine vs glowing scarlet
        const outerVals = [0.76, 0.88, 0.62, 0.28, 0.14, 0.30, 0.54, 0.42];
        const midVals   = [0.46, 0.66, 0.82, 0.52, 0.36, 0.18, 0.24, 0.70];
        let lum = r < 48 ? midVals[sector] : outerVals[sector];
        if (r > 47 && r < 49) lum += (dx + dy < 0 ? 0.18 : -0.18);
        if (sFrac < 0.045 || sFrac > 0.955) lum = dx + dy < 0 ? 0.88 : 0.16;
        baseCol[i] = sample(rubyR, lum, d);
      }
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
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : pinkW;
      plot(px + i, py, c); plot(px, py + i, c);
    }
    if (r >= 5) {
      plot(px - 1, py - 1, pinkW); plot(px + 1, py - 1, pinkW);
      plot(px - 1, py + 1, pinkW); plot(px + 1, py + 1, pinkW);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const pos = 66 + ((t * 4.1) % 162);
    for (let y = 20; y < 144; y++) {
      const row = y * size;
      for (let x = 20; x < 144; x++) {
        if (!mask[row + x]) continue;
        const dist = Math.abs((x + y * 0.72) - pos);
        if (dist <= 6.2) data[row + x] = dist < 2.5 ? white : pinkW;
      }
    }
    if (t >= 10 && t < 26) {
      const r = Math.round(12 * pulse(t, 10, 16, 18, 26));
      if (r >= 2) shine(120, 38, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ruby_hi;
},
function(){
const sapphire_hi = (() => {
  // サファイア　12fps・48コマ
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

  const sap = makeRamp([
    "#0a1336","#142866","#1d44a3","#2668d4","#389cf0","#75d1ff","#bdf0ff","#e8fbff","#ffffff"
  ]);
  const outD = hex("#0f1229"), outM = hex("#182b61"), outL = hex("#2f68ad");
  const white = hex("#fffefb"), iceW = hex("#d4f5ff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.28), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const mask = new Uint8Array(size * size);
  const cx = 82, cy = 82;

  // Vertical oval multi-faceted royal sapphire matching sapphire_16bit
  for (let y = 14; y < 150; y++) {
    for (let x = 26; x < 138; x++) {
      const dx = (x - cx) / 48, dy = (y - cy) / 62;
      const r = Math.hypot(dx, dy);
      if (r > 1.0) continue;
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const ang = Math.atan2(dy, dx);
      const octA = ((ang + Math.PI) / (Math.PI / 4));
      const sector = Math.floor(octA) % 8;
      const sFrac = octA - Math.floor(octA);
      occ[i] = 1; mask[i] = 1;

      if (r <= 0.56) {
        let lum = 0.58 - (dx * 0.28 + dy * 0.22);
        // Bright translucent ice-blue pavilion center bounce
        if (dy > 0.14 && r < 0.48) lum += 0.22;
        // Bold upper-left specular reflection highlight
        const sp = Math.hypot((dx + 0.18) * 1.15, (dy + 0.22) * 0.9);
        if (sp < 0.20) lum = 0.98;
        else if (sp < 0.30) lum += 0.20;
        if (r > 0.52) lum = dx + dy < 0 ? 0.90 : 0.22;
        baseCol[i] = sample(sap, lum, d);
      } else {
        const outerVals = [0.74, 0.88, 0.62, 0.28, 0.14, 0.26, 0.52, 0.40];
        const midVals   = [0.46, 0.66, 0.80, 0.50, 0.34, 0.18, 0.24, 0.68];
        let lum = r < 0.78 ? midVals[sector] : outerVals[sector];
        if (Math.abs(r - 0.78) < 0.025) lum += dx + dy < 0 ? 0.16 : -0.16;
        if (sFrac < 0.045 || sFrac > 0.955) lum = dx + dy < 0 ? 0.88 : 0.16;
        baseCol[i] = sample(sap, lum, d);
      }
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

    // Soft upward light wave shimmering from bottom to top of sapphire
    const wy = (((122 - t * 2.8) % 116) + 116) % 116 + 24;
    for (let y = Math.max(18, Math.floor(wy - 6)); y <= Math.min(146, Math.ceil(wy + 6)); y++) {
      const row = y * size, dist = Math.abs(y - wy);
      for (let x = 30; x < 134; x++) {
        if (mask[row + x] && ((x + y) & 1) === 0) {
          data[row + x] = dist < 2.6 ? iceW : sap[5];
        }
      }
    }
    if (t >= 18 && t < 32) {
      const r = Math.round(11 * pulse(t, 18, 24, 25, 32));
      if (r >= 2) shine(cx, 26, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sapphire_hi;
},
function(){
const amethyst_hi = (() => {
  // アメジスト　12fps・48コマ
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

  const ame = makeRamp([
    "#1c0c30","#351559","#572187","#7d33b8","#a656de","#cb8af5","#e8c4ff","#f9edff","#ffffff"
  ]);
  const outD = hex("#180d29"), outM = hex("#3a195e"), outL = hex("#7d40a8");
  const white = hex("#fffefb"), lavW = hex("#f5dcff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.28), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const mask = new Uint8Array(size * size);
  const cx = 82, cy = 82;

  // Crisp tall diamond/rhombus multi-faceted amethyst matching amethyst_16bit
  for (let y = 14; y < 150; y++) {
    for (let x = 22; x < 142; x++) {
      const dx = x - cx, dy = y - cy;
      const dDiam = Math.abs(dx) / 51 + Math.abs(dy) / 64;
      if (dDiam > 1.0) continue;
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      occ[i] = 1; mask[i] = 1;

      if (dDiam <= 0.56) {
        // Luminous inner rhombus table with crisp upper-left light plane
        let lum = 0.62 - dx * 0.006 - dy * 0.005;
        if (dx < -3 && dy < -3) lum = 0.88;
        else if (dx > 8 && dy > 10) lum = 0.44;
        if (dDiam > 0.52) lum = dx + dy < 0 ? 0.94 : 0.24;
        baseCol[i] = sample(ame, lum, d);
      } else {
        // 4 bold faceted triangular crown planes (bright TL, mid TR, shaded BL, deep BR)
        let lum = 0.40;
        if (dx <= 0 && dy <= 0) lum = 0.84;
        else if (dx > 0 && dy <= 0) lum = 0.56;
        else if (dx <= 0 && dy > 0) lum = 0.34;
        else lum = 0.16;
        // Thin bevel facet creases along cardinal axes
        if (Math.abs(dx) < 1.3 || Math.abs(dy) < 1.3) lum = dx + dy < 0 ? 0.96 : 0.14;
        baseCol[i] = sample(ame, lum, d);
      }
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
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : lavW;
      plot(px + i, py, c); plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const pos = 68 + ((t * 4.1) % 162);
    for (let y = 18; y < 146; y++) {
      const row = y * size;
      for (let x = 26; x < 138; x++) {
        if (!mask[row + x]) continue;
        const dist = Math.abs((x + y * 0.75) - pos);
        if (dist <= 6.2) data[row + x] = dist < 2.6 ? white : lavW;
      }
    }
    if (t >= 14 && t < 28) {
      const r = Math.round(10 * pulse(t, 14, 19, 21, 28));
      if (r >= 2) shine(cx, 22, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return amethyst_hi;
},
function(){
const demonhorn_hi = (() => {
  // 魔族の角　12fps・48コマ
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

  const hornR = makeRamp(["#110c1c","#1f152e","#361124","#5e142a","#8f1c32","#c7293c","#f55659"]);
  const outD = hex("#110a17"), outM = hex("#2c0e21"), outL = hex("#591c2b");
  const glintA = hex("#ff8f8c"), glintB = hex("#f33743");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }

  // Dramatic curving twisted demon horn from bottom-left (44,128) arching up-right to sharp obsidian tip (136,28)
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
  }
  const samples = [];
  for (let i = 0; i <= 120; i++) {
    const t = i / 120;
    const bx = bez(44, 24, 114, 134, t);
    const by = bez(130, 62, 68, 26, t);
    const r = Math.max(1.2, 24 * Math.pow(1 - t, 0.88));
    samples.push({ x: bx, y: by, r, t });
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);

  for (let y = 16; y < 152; y++) {
    for (let x = 16; x < 150; x++) {
      let bestD = 999, bestS = null, bestNx = 0, bestNy = 0;
      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        const dx = x - s.x, dy = y - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= s.r && dist / s.r < bestD) {
          bestD = dist / s.r;
          bestS = s;
          bestNx = dx / s.r;
          bestNy = dy / s.r;
        }
      }
      if (!bestS) continue;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      // Dark crimson base smoothly darkening into glossy obsidian black tip!
      const tipDark = Math.pow(bestS.t, 0.92);
      // Twisted transverse keratin growth ribs along barrel
      const rib = Math.sin((bestS.t * 16.5 + bestNx * 0.45) * Math.PI * 2);
      const ridgeShade = -bestNx * 0.32 - bestNy * 0.36;
      let lum = (0.76 - tipDark * 0.72) + ridgeShade * 0.28 + rib * 0.14;
      if (bestD > 0.82 && bestNx > 0) lum -= 0.16;
      occ[y * size + x] = 1;
      baseCol[y * size + x] = sample(hornR, lum, d);
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 106 ? outD : y < 56 ? outM : outL;
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.065;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const px0 = 52, py0 = 122;

    for (let py = 10; py < size - 6; py++) {
      const ry = py - py0, dr = py * size;
      for (let px = 10; px < size - 6; px++) {
        const rx = px - px0;
        const sx = Math.round(rx * cos + ry * sin + px0);
        const sy = Math.round(-rx * sin + ry * cos + py0);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const c = sprite[sy * size + sx];
        if (c) data[dr + px] = c;
      }
    }

    // Dull crimson glint crawling up the twisted outer curve ridge
    const s = (t * 0.9) % 44;
    if (s < 32 && Math.abs(ang) < 0.04) {
      const p = s / 32;
      const idx = Math.floor(p * 110);
      const sp = samples[idx];
      if (sp) {
        const gx = Math.round(sp.x - sp.r * 0.35), gy = Math.round(sp.y - sp.r * 0.35);
        for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
          if (ox * ox + oy * oy <= 4) plot(gx + ox, gy + oy, ox === 0 && oy === 0 ? glintA : glintB);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return demonhorn_hi;
},
function(){
const slimegel_hi = (() => {
  // スライムゼリー　12fps・48コマ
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

  const gelR = makeRamp(["#083b54","#0d6485","#1592b8","#22bee0","#47e0f7","#99f4ff","#e0ffff","#ffffff"]);
  const outD = hex("#101b2e"), outM = hex("#0f4966"), outL = hex("#268bb0");
  const white = hex("#fffefb"), aquaW = hex("#e0ffff"), aquaM = hex("#99f4ff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const cx = 82;

  // Plump glossy translucent cyan teardrop slime gel mound matching slimegel_16bit
  for (let y = 30; y < 140; y++) {
    const k = (y - 30) / 106;
    // Rounded teardrop dome swelling wide near base then curving smoothly underneath
    const hw = k < 0.72
      ? 4 + Math.pow(k / 0.72, 0.88) * 58
      : 62 * Math.sqrt(Math.max(0, 1 - Math.pow((k - 0.72) / 0.28, 2)));
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / Math.max(1, hw);
      if (Math.abs(u) > 1.0) continue;
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      occ[i] = 1;

      let lum = 0.44 - u * 0.22 - k * 0.14;
      // Internal bright luminous cyan caustic bounce glowing through translucent belly near base
      if (k > 0.62 && k < 0.90 && Math.abs(u) < 0.78) {
        lum += Math.sin(((k - 0.62) / 0.28) * Math.PI) * 0.34;
      }
      // Glossy curved upper-left highlight streak
      const hlDist = Math.hypot((u + 0.44) * 1.4, (k - 0.34) * 1.3);
      if (hlDist < 0.14) lum = 0.98;
      else if (hlDist < 0.24) lum += 0.24;
      // Sharp crisp top tip highlight
      if (k < 0.14 && u < 0.1) lum += 0.22;
      // Darker translucent jelly rim thickness on right & bottom edge
      if (u > 0.78 || k > 0.88) lum -= 0.18;
      baseCol[i] = sample(gelR, lum, d);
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

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function drawBubble(bx, by, r) {
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) {
          plot(bx + i, by + j, (i < 0 && j < 0) || d < r * 0.45 ? white : d < r * 0.82 ? aquaW : aquaM);
        }
      }
    }
  }

  const baseY = 136;

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const s = Math.sin(t * Math.PI / 12);
    const sx = 1.0 + s * 0.06;
    const sy = 1.0 - s * 0.07;

    for (let py = 18; py < 148; py++) {
      const ly = Math.round(baseY + (py - baseY) / sy);
      if (ly < 0 || ly >= size) continue;
      const sr = ly * size, dr = py * size;
      for (let px = 12; px < 152; px++) {
        const lx = Math.round(cx + (px - cx) / sx);
        if (lx >= 0 && lx < size) {
          const c = sprite[sr + lx];
          if (c) data[dr + px] = c;
        }
      }
    }
    const b1y = 92 + Math.round(Math.sin(t * Math.PI / 24) * 4.5);
    const b2y = 108 + Math.round(Math.cos(t * Math.PI / 24) * 3.5);
    drawBubble(68, b1y, 5);
    drawBubble(98, b2y, 4);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return slimegel_hi;
},
function(){
const griffinclaw_hi = (() => {
  // 怪鳥の鉤爪　12fps・48コマ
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

  // Smooth ivory bone root -> warm keratin taupe -> razor obsidian tip!
  const clawR = makeRamp(["#110f1f","#241e38","#423845","#6e5c4a","#9c8669","#cfb893","#eddcb9","#fff6e0","#ffffff"]);
  const outD = hex("#110d1c"), outM = hex("#2e2429"), outL = hex("#7d694f");
  const white = hex("#fffefb"), iceW = hex("#daeefe");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.28), 0, ramp.length - 1)];
  }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
  }

  const samples = [];
  for (let i = 0; i <= 120; i++) {
    const t = i / 120;
    const bx = bez(34, 42, 128, 134, t);
    const by = bez(108, 22, 26, 124, t);
    const r = Math.max(1.2, 25 * Math.pow(1 - t, 0.85));
    samples.push({ x: bx, y: by, r, t });
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);

  for (let y = 26; y < 140; y++) {
    for (let x = 14; x < 152; x++) {
      let bestD = 999, bestS = null, bestNx = 0, bestNy = 0;
      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        const dx = x - s.x, dy = y - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= s.r && dist / s.r < bestD) {
          bestD = dist / s.r;
          bestS = s;
          bestNx = dx / s.r;
          bestNy = dy / s.r;
        }
      }
      if (!bestS) continue;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      // Ivory-cream base grading steadily to menacing glossy obsidian tip
      const baseLit = 0.88 - Math.pow(bestS.t, 1.05) * 0.82;
      const shade = -bestNy * 0.24 - bestNx * 0.14;
      let lum = baseLit + shade * 0.24;
      // Crisp longitudinal keratin flute ridges along curved talon
      lum += Math.sin((bestD * 2.2 + bestS.t * 0.5) * Math.PI) * 0.04;
      // Crisp bright razor sheen hugging inner curve
      if (bestD > 0.72 && bestNy > 0.25 && bestS.t > 0.35 && bestS.t < 0.88) lum += 0.22;
      // Flat bevelled keratin base cut socket at bottom-left root
      if (bestS.t < 0.05) {
        const ring = Math.hypot((x - 34) / 21, (y - 108) / 14);
        lum = ring < 0.65 ? 0.34 : 0.72;
      }
      occ[y * size + x] = 1;
      baseCol[y * size + x] = sample(clawR, lum, d);
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = x > 106 ? outD : y < 56 ? outL : outM;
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
    const ang = Math.sin(t * Math.PI / 24) * 0.075;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const px0 = 42, py0 = 106;

    for (let py = 12; py < size - 8; py++) {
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

    if (t < 28 && Math.abs(ang) < 0.04) {
      const p = t / 28, idx = Math.floor(p * 116);
      const sp = samples[idx];
      if (sp) {
        const gx = Math.round(sp.x), gy = Math.round(sp.y + sp.r * 0.6);
        for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
          if (ox * ox + oy * oy <= 4) plot(gx + ox, gy + oy, ox === 0 && oy === 0 ? white : iceW);
        }
      }
    }
    if (t >= 26 && t < 36) {
      const r = Math.round(8 * pulse(t, 26, 30, 31, 36));
      if (r >= 2) shine(132, 120, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return griffinclaw_hi;
},
function(){
const silkthread_hi = (() => {
  // 魔法の絹糸　12fps・48コマ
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

  const wood = makeRamp(["#381d17","#592f1e","#854829","#b36938","#db9a58","#f7cf8e","#ffe8bd"]);
  const silk = makeRamp(["#4e597a","#7c8cb5","#aebedb","#d4def2","#edf2fa","#fffefb"]);
  const irid = [hex("#ffa8c4"), hex("#fffbd0"), hex("#99f4ff")];
  const outD = hex("#1f121b"), outM = hex("#45261c"), outL = hex("#875938");
  const white = hex("#fffefb");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.30), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const silkMask = new Uint8Array(size * size);
  const cx = 82;

  // Classic wooden bobbin spool bundled thick with lustrous pearl-white silk thread
  for (let y = 26; y < 140; y++) {
    for (let x = 34; x < 130; x++) {
      const dx = x - cx;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const i = y * size + x;

      // Bottom oak wooden flange disc (y: 112..136)
      if (y >= 110 && y <= 138) {
        const ell = Math.hypot(dx / 45, (y - 118) / 14);
        const botRim = Math.hypot(dx / 45, (y - 124) / 14);
        if (ell <= 1.0 || (y >= 118 && botRim <= 1.0)) {
          let lum = 0.66 - dx * 0.008 - (y - 112) * 0.014;
          if (botRim > 0.85 && y > 120) lum -= 0.18;
          occ[i] = 1; baseCol[i] = sample(wood, lum, d);
          continue;
        }
      }
      // Plump wound pearl-white silk bundle cylinder (y: 44..116)
      if (y >= 46 && y <= 116) {
        const bulge = Math.sin(((y - 46) / 70) * Math.PI) * 5.0;
        const hw = 32 + bulge;
        if (Math.abs(dx) <= hw) {
          const un = dx / hw;
          // Fine silky horizontal thread wind ridges
          const groove = Math.sin(y * 1.45 + Math.sin(dx * 0.08) * 0.4) * 0.12;
          let lum = 0.68 - Math.abs(un + 0.34) * 0.62 + groove;
          // Deep shadow tucked under upper wooden flange
          if (y < 56) lum -= (56 - y) * 0.032;
          occ[i] = 2; silkMask[i] = 1;
          baseCol[i] = sample(silk, lum, d);
          continue;
        }
      }
      // Top wooden flange disc with dark spindle hole
      const topEll = Math.hypot(dx / 45, (y - 40) / 14);
      const topRim = Math.hypot(dx / 45, (y - 46) / 14);
      if (topEll <= 1.0 || (y >= 40 && y <= 46 && topRim <= 1.0)) {
        const hole = Math.hypot(dx / 12, (y - 38) / 4.5);
        if (hole <= 1.0) {
          occ[i] = 1; baseCol[i] = wood[0];
        } else {
          let lum = 0.72 - dx * 0.008 - (y - 34) * 0.018;
          if (topEll > 0.88 && y > 40) lum -= 0.22;
          occ[i] = 1; baseCol[i] = sample(wood, lum, d);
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
        sprite[i] = y > 112 ? outD : y < 50 ? outL : outM;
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
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : irid[1];
      plot(px + i, py, c); plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = -0.22 + Math.sin(t * Math.PI / 24) * 0.10;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const bandY = 82 + Math.sin(t * Math.PI / 24) * 24;
    const showBand = Math.abs(ang + 0.22) < 0.085;

    for (let py = 12; py < size - 12; py++) {
      const ry = py - 82, dr = py * size;
      for (let px = 12; px < size - 12; px++) {
        const rx = px - cx;
        const sx = Math.round(rx * cos + ry * sin + cx);
        const sy = Math.round(-rx * sin + ry * cos + 82);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const si = sy * size + sx;
        let c = sprite[si];
        if (!c) continue;
        if (showBand && silkMask[si]) {
          const d = Math.abs(sy - bandY);
          if (d <= 6.2 && ((sx + sy) & 1) === 0) {
            c = irid[(Math.floor(d * 0.5) + Math.floor(sx / 14)) % 3];
          }
        }
        data[dr + px] = c;
      }
    }
    if (t >= 12 && t < 24) {
      const r = Math.round(7 * pulse(t, 12, 17, 18, 24));
      if (r >= 2) shine(64, 68, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return silkthread_hi;
}
]);
