window.pixelBatch("1871-hi",[
function(){
const fruitjelly_hi = (() => {
  // ゼリー　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#3b0e24"), outM: hex("#6e1032"), outL: hex("#9e183c"),
    r0: hex("#6b0b2d"), r1: hex("#990e36"), r2: hex("#cc123c"),
    r3: hex("#f02446"), r4: hex("#ff4a62"), r5: hex("#ff7f90"),
    r6: hex("#ffb5bd"), r7: hex("#ffe0df"), w: hex("#fffef9"),
    gold: hex("#ffd59c"), ruby: hex("#ff597a")
  };
  const ramp = [P.r0, P.r1, P.r2, P.r3, P.r4, P.r5, P.r6, P.r7, P.w];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 82;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // Scalloped fluted red fruit jelly mold (flat glossy top, wavy vertical pleats flaring gently down to scalloped base!)
  const yTop = 36, yBot = 132;
  const lobes = 7;

  for (let y = yTop; y <= yBot; y++) {
    const vt = (y - yTop) / (yBot - yTop); // 0 = top rim, 1 = bottom base
    const baseHW = 37 + vt * 22; // flares gracefully outward
    const yHalfEl = 13 + vt * 6;
    const pleatAmp = 2.5 + vt * 3.8;

    for (let x = 16; x <= 148; x++) {
      const dx = x - cx;
      // Top flat dome face
      if (y < yTop + 26) {
        const uTop = dx / (37 + Math.max(0, y - yTop) * 0.15);
        const vTop = (y - (yTop + 13)) / 13;
        const angT = Math.atan2(vTop, uTop);
        const rTop = Math.hypot(uTop, vTop) / (1 + 0.05 * Math.cos(angT * lobes));
        if (rTop <= 1.0) {
          const idx = y * size + x;
          occ[idx] = 1;
          const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
          // Translucent glossy top cap with bright caustic glow from inside!
          let val = 0.62 - uTop * 0.16 - vTop * 0.14 + dither;
          if (rTop > 0.85) val -= 0.16;
          if (rTop < 0.72 && uTop < 0.25 && vTop < 0.25) val += 0.16;
          baseBuf[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
          continue;
        }
      }
      // Scalloped fluted body side walls + curved bottom apron
      if (y >= yTop + 13) {
        const maxBottomY = yBot - 16 + Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(dx) / 60), 2))) * 16;
        if (y > maxBottomY) continue;
        const u = dx / baseHW;
        if (Math.abs(u) > 1.02) continue;
        const idx = y * size + x;
        occ[idx] = 1;

        const theta = Math.asin(clamp(u, -1, 1)); // -PI/2..PI/2
        const flute = Math.cos(theta * 7.0); // crisp vertical wavy jelly-mold pleats!
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;

        // Translucent ruby jelly physics: darker rich edges + glowing warm ruby/pink lower-center caustic!
        const rimDark = Math.pow(Math.abs(u), 2.0) * 0.30;
        const caustic = Math.exp(-Math.pow((u - 0.08) / 0.52, 2)) * Math.exp(-Math.pow((vt - 0.72) / 0.26, 2)) * 0.32;
        const band = flute * 0.30;
        let val = 0.44 + band - rimDark + caustic + dither;
        if (vt > 0.84) val -= 0.14 * ((vt - 0.84) / 0.16);
        let col = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];

        // Crisp translucent vertical glass-like glossy ribbons along left & inner pleats
        if (u > -0.68 && u < -0.52 && vt > 0.14 && vt < 0.78) col = P.r7;
        else if (u > -0.50 && u < -0.44 && vt > 0.22 && vt < 0.72) col = P.gold;
        else if (flute > 0.75 && u > -0.1 && u < 0.5 && vt > 0.15 && vt < 0.65 && (bayer[y & 3][x & 3] & 1)) col = P.ruby;

        baseBuf[idx] = col;
      }
    }
  }

  // Selective outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 118 ? P.outD : y < 52 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 118 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 56;
    const a = t * Math.PI / 28;
    const wobble = 0.65 + 0.35 * Math.cos(a);
    const shiftAt = (y) => Math.max(0, 126 - y) * 0.085 * wobble * Math.sin(3 * a + y * 0.04);

    for (let y = 0; y < size; y++) {
      const dx = Math.round(shiftAt(y));
      const srcRow = y * size, dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const col = sprite[srcRow + x];
        if (!col) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < size) data[dstRow + tx] = col;
      }
    }

    // Delayed glossy white shine oval drifting smoothly across the flat top surface
    const gShift = Math.round(shiftAt(46) + 5.0 * Math.cos(3 * a));
    const gx = 68 + gShift, gy = 46;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        if ((dx * dx) / 144 + (dy * dy) / 9 <= 1.0) {
          data[(gy + dy) * size + (gx + dx)] = dy < 1 ? P.w : P.r7;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return fruitjelly_hi;
},
function(){
const applepie_hi = (() => {
  // アップルパイ　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#321622"), outM: hex("#63291c"), outL: hex("#944620"),
    c0: hex("#592216"), c1: hex("#853618"), c2: hex("#b5501a"),
    c3: hex("#de761f"), c4: hex("#f59e2d"), c5: hex("#ffc44a"),
    c6: hex("#ffe385"), c7: hex("#fff4c4"),
    a0: hex("#6e2912"), a1: hex("#a84814"), a2: hex("#d9781a"),
    a3: hex("#f7ad28"), a4: hex("#ffe15e"), a5: hex("#fff6b3"),
    s0: hex("#c4b2a5"), s1: hex("#e8dcd0"), s2: hex("#fffef5")
  };
  const crustR = [P.c0, P.c1, P.c2, P.c3, P.c4, P.c5, P.c6, P.c7];
  const appleR = [P.a0, P.a1, P.a2, P.a3, P.a4, P.a5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Triangle pie wedge pointing right (matching applepie_16bit!)
  // Top lattice vertices: back-top (60, 34), back-bottom (22, 86), tip-right (146, 86)
  // Front cut wall: drops down to (26, 114) ... (144, 102)
  function cross(ax, ay, bx, by) { return ax * by - ay * bx; }
  function inTri(px, py, a, b, c) {
    const c1 = cross(b[0] - a[0], b[1] - a[1], px - a[0], py - a[1]);
    const c2 = cross(c[0] - b[0], c[1] - b[1], px - b[0], py - b[1]);
    const c3 = cross(a[0] - c[0], a[1] - c[1], px - c[0], py - c[1]);
    return (c1 >= 0 && c2 >= 0 && c3 >= 0) || (c1 <= 0 && c2 <= 0 && c3 <= 0);
  }

  const T_TOP = [58, 36];
  const T_LEFT = [24, 86];
  const T_TIP = [146, 94];
  const F_LEFT = [26, 114];
  const F_TIP = [142, 108];

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  for (let y = 26; y <= 130; y++) {
    for (let x = 14; x <= 152; x++) {
      const idx = y * size + x;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;

      // 1. Thick fluted outer crust back-left edge
      const backDX = T_TOP[0] - T_LEFT[0], backDY = T_TOP[1] - T_LEFT[1];
      const bLen = Math.hypot(backDX, backDY);
      const tBack = clamp(((x - T_LEFT[0]) * backDX + (y - T_LEFT[1]) * backDY) / (bLen * bLen), 0, 1);
      const bx = T_LEFT[0] + backDX * tBack, by = T_LEFT[1] + backDY * tBack;
      const distBack = Math.hypot(x - bx, y - by);
      const crimp = Math.sin(tBack * Math.PI * 5.0) * 3.0;
      if (distBack < 11.5 + crimp && x < bx + 8) {
        occ[idx] = 1;
        const h = Math.sin(clamp(distBack / 11.5, 0, 1) * Math.PI * 0.5);
        const val = clamp(0.32 + 0.54 * (1 - h) + 0.14 * Math.sin(tBack * Math.PI * 5.0) + dither, 0, 1);
        baseBuf[idx] = crustR[clamp(Math.floor(val * (crustR.length - 1)), 0, crustR.length - 1)];
        continue;
      }

      // 2. Top woven golden lattice pastry surface
      if (inTri(x, y, T_TOP, T_LEFT, T_TIP)) {
        occ[idx] = 1;
        const u = (x - 24) / 122;
        const v = (y - 36) / 58;
        // Diagonal lattice strip coordinates
        const p1 = ((x * 0.72 + y * 0.72) % 24);
        const p2 = (((x - y) * 0.72 + 200) % 24);
        const on1 = p1 < 11;
        const on2 = p2 < 11;
        const stripI = Math.floor((x * 0.72 + y * 0.72) / 24);
        const stripJ = Math.floor(((x - y) * 0.72 + 200) / 24);
        const over1 = ((stripI + stripJ) & 1) === 0;

        if (on1 || on2) {
          let sPos;
          if (on1 && on2) sPos = over1 ? p1 / 11 : p2 / 11;
          else sPos = on1 ? p1 / 11 : p2 / 11;
          const arch = Math.sin(sPos * Math.PI);
          let val = 0.34 + 0.54 * arch - u * 0.10 + dither;
          // Under-crossing shadow where one ribbon passes beneath another
          if (on1 && on2 && ((over1 && p2 < 3) || (!over1 && p1 < 3))) val -= 0.14;
          if (arch > 0.85 && (hash2(x, y) > 0.35)) val += 0.08; // sugar/eggwash flake shine
          baseBuf[idx] = crustR[clamp(Math.floor(val * (crustR.length - 1)), 0, crustR.length - 1)];
        } else {
          // Warm dark glossy stewed apple filling visible inside lattice holes!
          const nv = (p1 - 11) / 13;
          let aval = 0.16 + 0.44 * Math.sin(nv * Math.PI) + dither;
          if (hash2(x >> 1, y >> 1) > 0.78) aval += 0.24;
          baseBuf[idx] = appleR[clamp(Math.floor(aval * (appleR.length - 1)), 0, appleR.length - 1)];
        }
        continue;
      }

      // 3. Front cut slice face showing layered flaky crust + juicy stewed cinnamon apple slices!
      const topY = T_LEFT[1] + (T_TIP[1] - T_LEFT[1]) * clamp((x - T_LEFT[0]) / (T_TIP[0] - T_LEFT[0]), 0, 1);
      const botY = F_LEFT[1] + (F_TIP[1] - F_LEFT[1]) * clamp((x - F_LEFT[0]) / (F_TIP[0] - F_LEFT[0]), 0, 1) + Math.sin(clamp((x - 26) / 116, 0, 1) * Math.PI) * 9;
      if (x >= F_LEFT[0] && x <= F_TIP[0] && y >= topY && y <= botY) {
        occ[idx] = 1;
        const vt = (y - topY) / Math.max(1, botY - topY);
        const ut = (x - F_LEFT[0]) / (F_TIP[0] - F_LEFT[0]);

        if (vt < 0.20) {
          // Top pastry lid edge
          const val = clamp(0.46 + 0.32 * (1 - vt / 0.20) + dither, 0, 1);
          baseBuf[idx] = crustR[clamp(Math.floor(val * (crustR.length - 1)), 0, crustR.length - 1)];
        } else if (vt > 0.74) {
          // Flaky golden bottom pastry base crust
          const fl = (hash2(x >> 1, y) - 0.5) * 0.16;
          const val = clamp(0.56 - (vt - 0.74) * 1.4 + fl + dither, 0, 1);
          baseBuf[idx] = crustR[clamp(Math.floor(val * (crustR.length - 1)), 0, crustR.length - 1)];
        } else {
          // Layered glossy caramelized apple slices inside!
          const layer = Math.sin(ut * Math.PI * 6.0 + Math.sin(vt * 8.0) * 0.8);
          const appleShine = Math.sin(vt * Math.PI * 3.0);
          let val = 0.42 + 0.28 * layer + 0.18 * appleShine + dither;
          if (hash2(x, y) > 0.90 && appleShine > 0.3) val = 0.96; // syrupy gleam!
          baseBuf[idx] = appleR[clamp(Math.floor(val * (appleR.length - 1)), 0, appleR.length - 1)];
        }
      }
    }
  }

  // Selective outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 108 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 108 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  function disk(cx0, cy0, r, col) {
    const xi = Math.round(cx0), yi = Math.round(cy0);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.hypot(dx, dy) <= r + 0.2) {
          const px = xi + dx, py = yi + dy;
          if (px >= 0 && px < size && py >= 0 && py < size) data[py * size + px] = col;
        }
      }
    }
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 68;
    // Two wispy white steam curls drifting out through the lattice gaps
    for (const [bx, baseY, lag] of [[68, 56, 0], [96, 68, 22]]) {
      const age = (t + lag) % 34;
      if (age > 26) continue;
      const h = Math.round(22 * Math.sin(age * Math.PI / 27));
      for (let j = 0; j < h; j++) {
        const y = baseY - Math.round(age * 1.0) - j;
        const x = bx + Math.round(Math.sin((j - age * 0.8) * 0.24) * 3.5);
        disk(x + 1, y + 1, j < h * 0.5 ? 2 : 1, P.s0);
        disk(x, y, j < h * 0.45 ? 2 : 1, age > 18 ? P.s1 : P.s2);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return applepie_hi;
},
function(){
const peas_hi = (() => {
  // グリーンピース　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#151c20"), outM: hex("#133b28"), outL: hex("#1d5c33"),
    g0: hex("#0e3826"), g1: hex("#155c32"), g2: hex("#228738"),
    g3: hex("#4eb334"), g4: hex("#8fd944"), g5: hex("#ccf26b"),
    g6: hex("#f0faa0"), w: hex("#fffef2")
  };
  const ramp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6, P.w];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Diagonal curved pea pod angled lower-left to upper-right (matching peas_16bit!)
  // Helper builds crisp shaded half-shell buffer
  function makeShell(isUpper) {
    const w = 152, h = 104;
    const buf = new Uint32Array(w * h);
    const occ = new Uint8Array(w * h);
    const ang = -0.34;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    for (let j = 2; j < h - 2; j++) {
      for (let i = 2; i < w - 2; i++) {
        const dx = i - 76, dy = j - 52;
        const s = (dx * ca - dy * sa) / 68;
        const p = (dx * sa + dy * ca);
        if (Math.abs(s) > 1.0) continue;
        const bow = (1 - s * s) * (isUpper ? -12 : 14);
        const halfT = 21 * Math.sin(Math.pow((s + 1) * 0.5, 0.92) * Math.PI);
        if (halfT < 1.2) continue;

        const dist = isUpper ? ((bow + 4) - p) : (p - (bow - 6));
        if (dist < 0 || dist > halfT) continue;

        const idx = j * w + i;
        occ[idx] = 1;
        const vt = dist / halfT; // 0 = rim opening, 1 = rounded outer spine
        const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.06;
        let val;
        if (vt < 0.22) {
          // Pale crisp inner flesh lip of split pod
          val = 0.72 + 0.14 * (1 - vt / 0.22) + dither;
        } else {
          // Rounded glossy green outer pod with longitudinal crease sheen
          val = 0.62 - (vt - 0.22) * (isUpper ? 0.30 : 0.62) - s * 0.12 + dither;
          if (!isUpper && vt > 0.36 && vt < 0.56 && Math.abs(s) < 0.75) val += 0.22;
          if (isUpper && vt > 0.40 && vt < 0.62 && Math.abs(s) < 0.78) val += 0.20;
          if (vt > 0.85) val -= 0.18;
        }
        buf[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
      }
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) {
      for (let i = 1; i < w - 1; i++) {
        const idx = j * w + i;
        if (occ[idx]) { out[idx] = buf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
          out[idx] = j > 54 ? P.outD : P.outM;
        }
      }
    }
    return { w, h, out };
  }

  const upperShell = makeShell(true);
  const lowerShell = makeShell(false);

  // Pre-render glossy spherical green pea
  const pw = 40, ph = 40, pc = 20, pr = 16.5;
  const peaBuf = new Uint32Array(pw * ph);
  for (let j = 0; j < ph; j++) {
    for (let i = 0; i < pw; i++) {
      const dx = (i - pc) / pr, dy = (j - pc) / pr;
      const d = Math.hypot(dx, dy);
      if (d > 1 + 1.8 / pr) continue;
      if (d > 1) { peaBuf[j * pw + i] = P.outM; continue; }
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      const diff = clamp(dx * -0.46 + dy * -0.58 + nz * 0.68, 0, 1);
      const hLen = Math.hypot(-0.34, -0.48, 0.81);
      const spec = Math.pow(clamp((dx * -0.34 + dy * -0.48 + nz * 0.81) / hLen, 0, 1), 18);
      const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.05;
      if (spec > 0.72) peaBuf[j * pw + i] = P.w;
      else if (spec > 0.48) peaBuf[j * pw + i] = P.g6;
      else {
        const val = clamp(0.18 + diff * 0.68 + (d > 0.84 ? -0.18 : 0) + dither, 0, 1);
        peaBuf[j * pw + i] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
      }
    }
  }

  function stampPea(cx0, cy0) {
    const ox = Math.round(cx0 - pc), oy = Math.round(cy0 - pc);
    for (let j = 0; j < ph; j++) {
      const ty = oy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < pw; i++) {
        const col = peaBuf[j * pw + i];
        if (!col) continue;
        const tx = ox + i;
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const open = pulse(t, 4, 25, 41, 64);

    // 1. Upper pod lid hinged at upper-right corner (opens upward)
    const ang = 0.14 * open + 0.02;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 136, pivY = 58;
    for (let y = 8; y < 130; y++) {
      const dy = y - pivY;
      for (let x = 8; x < 158; x++) {
        const dx = x - pivX;
        const sx = Math.round(128 + ca * dx + sa * dy);
        const sy = Math.round(44 + (-sa * dx + ca * dy));
        if (sx < 0 || sx >= upperShell.w || sy < 0 || sy >= upperShell.h) continue;
        const col = upperShell.out[sy * upperShell.w + sx];
        if (col) data[y * size + x] = col;
      }
    }

    // 2. Four plump green peas rising sequentially in a curved row!
    for (let j = 0; j < 4; j++) {
      const up = pulse(t - j * 4, 6, 18, 26, 47);
      const px = 40 + j * 24.5;
      const py = 95 - j * 9 - Math.round(up * 8 + open * 3);
      stampPea(px, py);
    }

    // 3. Lower pod shell cradling the bottom halves of the peas
    const lox = 6, loy = 43;
    for (let j = 0; j < lowerShell.h; j++) {
      const ty = loy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < lowerShell.w; i++) {
        const col = lowerShell.out[j * lowerShell.w + i];
        if (!col) continue;
        const tx = lox + i;
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return peas_hi;
},
function(){
const beetroot_hi = (() => {
  // ビーツ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#260d1f"), outM: hex("#4d1332"), outL: hex("#1a4d2c"),
    r0: hex("#3b0820"), r1: hex("#5e0d32"), r2: hex("#871442"),
    r3: hex("#b01c4f"), r4: hex("#d63161"), r5: hex("#f25a7c"),
    r6: hex("#ff99a8"), r7: hex("#ffd6d9"),
    g0: hex("#0e3824"), g1: hex("#156134"), g2: hex("#268f3c"),
    g3: hex("#52bd42"), g4: hex("#94e04e"), g5: hex("#c9f584"),
    v0: hex("#6e1038"), v1: hex("#b5224c"), v2: hex("#f04d73")
  };
  const rRamp = [P.r0, P.r1, P.r2, P.r3, P.r4, P.r5, P.r6, P.r7];
  const gRamp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 1. Pre-render three leafy green beetroot leaves with vivid crimson central stems & branching veins
  const lw = 112, lh = 86;
  const leafBuf = new Uint32Array(lw * lh);
  const leafOcc = new Uint8Array(lw * lh);

  function paintLeaf(ax, ay, bx, by, maxW, flipCurve) {
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;

    for (let j = 2; j < lh - 2; j++) {
      for (let i = 2; i < lw - 2; i++) {
        const vx = i - ax, vy = j - ay;
        const along = vx * ux + vy * uy;
        const across = vx * nx + vy * ny - Math.sin((along / len) * Math.PI) * flipCurve;
        const t = along / len;
        if (t < -0.05 || t > 1.05) continue;
        // Stem region
        if (t < 0.25 && Math.abs(across) < 2.8) {
          const idx = j * lw + i;
          leafOcc[idx] = 1;
          leafBuf[idx] = across < 0 ? P.v2 : across < 1.2 ? P.v1 : P.v0;
          continue;
        }
        // Plump scalloped oval leaf blade
        if (t >= 0.14 && t <= 1.02) {
          const u = (t - 0.14) / 0.88;
          const wave = 1 + 0.08 * Math.sin(u * Math.PI * 5.0);
          const halfW = maxW * Math.pow(Math.sin(u * Math.PI), 0.72) * wave;
          if (Math.abs(across) > halfW) continue;
          const idx = j * lw + i;
          leafOcc[idx] = 1;
          const vt = Math.abs(across) / Math.max(1, halfW);
          const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.08;
          let val = 0.74 - vt * 0.42 - (across > 0 ? 0.14 : 0) + (1 - u) * 0.10 + dither;
          if (vt > 0.85) val -= 0.14;
          let col = gRamp[clamp(Math.floor(val * (gRamp.length - 1)), 0, gRamp.length - 1)];
          // Vivid crimson central midrib + delicate angled veins
          const ribW = 2.4 * (1 - u * 0.65);
          if (Math.abs(across) < ribW) {
            col = across < 0 ? P.v2 : P.v1;
          } else {
            const veinPhase = Math.abs(((u * 4.5 - vt * 1.4) + 10) % 1 - 0.5);
            if (veinPhase < 0.07 && vt < 0.78) col = P.v1;
          }
          leafBuf[idx] = col;
        }
      }
    }
  }
  paintLeaf(56, 78, 12, 24, 17, 6);
  paintLeaf(56, 78, 100, 32, 18, -5);
  paintLeaf(56, 78, 56, 8, 20, 3);

  const leafSprite = new Uint32Array(lw * lh);
  for (let j = 1; j < lh - 1; j++) {
    for (let i = 1; i < lw - 1; i++) {
      const idx = j * lw + i;
      if (leafOcc[idx]) { leafSprite[idx] = leafBuf[idx]; continue; }
      if (leafOcc[idx - 1] || leafOcc[idx + 1] || leafOcc[idx - lw] || leafOcc[idx + lw]) {
        leafSprite[idx] = j > 58 ? P.outM : P.outL;
      }
    }
  }

  // 2. Pre-render plump deep-magenta rounded beetroot bulb + curved tapering taproot tail
  const rw = 88, rh = 92;
  const rcx = 44, rcy = 34;
  const rootBuf = new Uint32Array(rw * rh);
  const rootOcc = new Uint8Array(rw * rh);

  for (let j = 2; j < rh - 2; j++) {
    for (let i = 2; i < rw - 2; i++) {
      const dx = i - rcx, dy = j - rcy;
      const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.06;
      // Round slightly top-flattened bulb
      const by = dy < 0 ? dy / 28 : dy / 34;
      const bx = dx / 36;
      const d = Math.hypot(bx, by);
      let hit = d <= 1.0;
      let isTail = false;

      // Curved tapering taproot tail descending from bottom of bulb
      if (!hit && dy >= 24 && dy <= 54) {
        const tt = (dy - 24) / 30;
        const tailX = Math.sin(tt * Math.PI * 0.7) * 5.0;
        const tailW = 9.0 * Math.pow(1 - tt, 1.35) + 1.0;
        if (Math.abs(dx - tailX) <= tailW) { hit = true; isTail = true; }
      }
      if (!hit) continue;
      const idx = j * rw + i;
      rootOcc[idx] = 1;

      if (isTail) {
        const tt = (dy - 24) / 30;
        const tailX = Math.sin(tt * Math.PI * 0.7) * 5.0;
        const val = clamp(0.45 - (dx - tailX) * 0.06 - tt * 0.25 + dither, 0, 1);
        rootBuf[idx] = rRamp[clamp(Math.floor(val * (rRamp.length - 1)), 0, rRamp.length - 1)];
      } else {
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        const diff = clamp(bx * -0.46 + by * -0.56 + nz * 0.69, 0, 1);
        const hLen = Math.hypot(-0.34, -0.46, 0.82);
        const spec = Math.pow(clamp((bx * -0.34 + by * -0.46 + nz * 0.82) / hLen, 0, 1), 16);
        // Subtle earthy horizontal ring striations (clean, no dirt!)
        const ring = Math.sin(by * 12.0 + bx * 1.5) * 0.045;
        let val = 0.16 + diff * 0.68 + ring + dither;
        if (spec > 0.70) rootBuf[idx] = P.r7;
        else if (spec > 0.45) rootBuf[idx] = P.r6;
        else {
          if (d > 0.85 && bx + by > 0.2) val -= 0.16;
          rootBuf[idx] = rRamp[clamp(Math.floor(val * (rRamp.length - 1)), 0, rRamp.length - 1)];
        }
      }
    }
  }
  const rootSprite = new Uint32Array(rw * rh);
  for (let j = 1; j < rh - 1; j++) {
    for (let i = 1; i < rw - 1; i++) {
      const idx = j * rw + i;
      if (rootOcc[idx]) { rootSprite[idx] = rootBuf[idx]; continue; }
      if (rootOcc[idx - 1] || rootOcc[idx + 1] || rootOcc[idx - rw] || rootOcc[idx + rw]) {
        rootSprite[idx] = j > 58 ? P.outD : P.outM;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const roll = Math.sin(a) * 0.075;

    // 1. Leaves sway with gentle lag from the top stem base
    const lox = 26, loy = 10;
    for (let j = 0; j < lh; j++) {
      const y = loy + j;
      const sway = Math.round((84 - j) * roll * 0.9 + Math.sin(a - 1.1 + j * 0.04) * Math.max(0, 76 - j) * 0.09);
      for (let i = 0; i < lw; i++) {
        const col = leafSprite[j * lw + i];
        if (!col) continue;
        const tx = lox + i + sway;
        if (tx >= 0 && tx < size && y >= 0 && y < size) data[y * size + tx] = col;
      }
    }

    // 2. Round crimson bulb tilts gently around stem joint
    const ca = Math.cos(roll), sa = Math.sin(roll);
    const pivX = 82, pivY = 92;
    for (let y = 50; y < 156; y++) {
      const dy = y - pivY;
      for (let x = 28; x < 136; x++) {
        const dx = x - pivX;
        const sx = Math.round(rcx + ca * dx + sa * dy);
        const sy = Math.round(rcy - 4 + (-sa * dx + ca * dy));
        if (sx < 0 || sx >= rw || sy < 0 || sy >= rh) continue;
        const col = rootSprite[sy * rw + sx];
        if (col) data[y * size + x] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return beetroot_hi;
},
function(){
const shimeji_hi = (() => {
  // しめじ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#26151c"), outM: hex("#4d2922"), outL: hex("#73422b"),
    c0: hex("#4d2419"), c1: hex("#733922"), c2: hex("#995532"),
    c3: hex("#bf784c"), c4: hex("#dca475"), c5: hex("#f2cfa1"), c6: hex("#fff0cf"),
    s0: hex("#7d685e"), s1: hex("#a89382"), s2: hex("#cbb59e"),
    s3: hex("#e5d4be"), s4: hex("#f7eee0"), s5: hex("#fffdf5")
  };
  const capR = [P.c0, P.c1, P.c2, P.c3, P.c4, P.c5, P.c6];
  const stR = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Build one complete high-bit shimeji mushroom (curved white fibrous stalk + dappled brown dome cap!)
  function makeMushroom(capRx, capRy, stemTopX, stemTopY, stemBotX, stemBotY, stemW, flipSpots) {
    const w = 88, h = 116;
    const cx0 = 44, cy0 = 32;
    const buf = new Uint32Array(w * h);
    const occ = new Uint8Array(w * h);

    // 1. Curved fibrous white stalk
    for (let s = 0; s <= 100; s++) {
      const f = s / 100;
      const mx = stemTopX + (stemBotX - stemTopX) * f + Math.sin(f * Math.PI) * (stemBotX > stemTopX ? -6 : 6);
      const my = stemTopY + (stemBotY - stemTopY) * f;
      const r = stemW * (0.85 + 0.35 * Math.sin(f * Math.PI * 0.7));
      const x0 = Math.max(2, Math.floor(mx - r)), x1 = Math.min(w - 3, Math.ceil(mx + r));
      const y0 = Math.max(2, Math.floor(my - 2)), y1 = Math.min(h - 3, Math.ceil(my + 2));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const u = (x - mx) / r;
          if (Math.abs(u) > 1.0) continue;
          const idx = y * w + x;
          occ[idx] = 1;
          const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
          const fiber = (hash2(x, y >> 2) - 0.5) * 0.08;
          let val = 0.70 - u * 0.28 - (f < 0.14 ? 0.32 * (1 - f / 0.14) : 0) + fiber + dither;
          if (Math.abs(u) > 0.78) val -= 0.16;
          buf[idx] = stR[clamp(Math.floor(val * (stR.length - 1)), 0, stR.length - 1)];
        }
      }
    }

    // 2. Underside creamy gill rim
    for (let y = cy0 + 2; y <= cy0 + 18; y++) {
      for (let x = cx0 - capRx + 3; x <= cx0 + capRx - 3; x++) {
        const dx = (x - cx0) / (capRx - 2);
        const dy = (y - (cy0 + 8)) / 8;
        if (dx * dx + dy * dy <= 1.0) {
          const idx = y * w + x;
          occ[idx] = 1;
          const gill = (Math.abs(Math.sin(dx * 16.0)) < 0.35) ? 0.35 : 0.78;
          buf[idx] = stR[clamp(Math.floor(gill * 4), 0, 3)];
        }
      }
    }

    // 3. Glossy mottled brown dome cap (characteristic buna-shimeji marbling!)
    const spots = [
      [-0.36, -0.32, 0.22], [0.22, -0.26, 0.18], [-0.08, 0.02, 0.15],
      [0.44, -0.02, 0.14], [-0.46, 0.08, 0.12]
    ];
    for (let y = cy0 - capRy; y <= cy0 + 12; y++) {
      for (let x = cx0 - capRx; x <= cx0 + capRx; x++) {
        const dx = (x - cx0) / capRx;
        const dy = (y - (cy0 + 4)) / capRy;
        if (y > cy0 + 5 && dy > 0.25) continue;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        const idx = y * w + x;
        occ[idx] = 1;
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        const diff = clamp(dx * -0.42 + dy * -0.56 + nz * 0.71, 0, 1);
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
        let val = 0.22 + diff * 0.62 + (d > 0.85 ? -0.18 : 0) + dither;
        // Characteristic pale brown shimeji mottling spots
        for (const [sx, sy, sr] of spots) {
          const sd = Math.hypot(dx - sx * flipSpots, dy - sy);
          if (sd < sr) val += 0.20 * (1 - sd / sr);
        }
        buf[idx] = capR[clamp(Math.floor(val * (capR.length - 1)), 0, capR.length - 1)];
      }
    }

    const sprite = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) {
      for (let i = 1; i < w - 1; i++) {
        const idx = j * w + i;
        if (occ[idx]) { sprite[idx] = buf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
          sprite[idx] = j > 60 ? P.outD : j < 26 ? P.outL : P.outM;
        }
      }
    }
    return { w, h, sprite, pivX: stemBotX, pivY: stemBotY };
  }

  const mRear = makeMushroom(26, 22, 44, 38, 46, 102, 8.5, 1);
  const mRightRear = makeMushroom(20, 17, 44, 38, 30, 96, 7.0, -1);
  const mLeft = makeMushroom(23, 19, 44, 38, 56, 98, 7.5, -1);
  const mRight = makeMushroom(21, 18, 44, 38, 32, 92, 7.0, 1);
  const mFront = makeMushroom(25, 21, 44, 38, 46, 96, 8.0, 1);

  function stampRot(m, worldPivX, worldPivY, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const x0 = Math.max(2, Math.floor(worldPivX - 58));
    const x1 = Math.min(size - 3, Math.ceil(worldPivX + 58));
    const y0 = Math.max(2, Math.floor(worldPivY - 102));
    const y1 = Math.min(size - 3, Math.ceil(worldPivY + 18));
    for (let y = y0; y <= y1; y++) {
      const dy = y - worldPivY;
      for (let x = x0; x <= x1; x++) {
        const dx = x - worldPivX;
        const sx = Math.round(m.pivX + ca * dx + sa * dy);
        const sy = Math.round(m.pivY + (-sa * dx + ca * dy));
        if (sx < 0 || sx >= m.w || sy < 0 || sy >= m.h) continue;
        const col = m.sprite[sy * m.w + sx];
        if (col) data[y * size + x] = col;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    // Joined at the fleshy white cluster base, outer stalks sway gently outward in turn!
    stampRot(mRear, 76, 134, 0);
    stampRot(mRightRear, 98, 132, -0.05 - 0.14 * pulse(t, 12, 32, 36, 58));
    stampRot(mLeft, 66, 136, -0.14 * pulse(t, 2, 22, 26, 49) - 0.08);
    stampRot(mRight, 94, 138, 0.16 * pulse(t, 10, 29, 34, 56) + 0.08);
    stampRot(mFront, 78, 140, 0.08 * pulse(t, 18, 37, 41, 64));

    // Rounded connected white cluster base pad
    for (let dy = -9; dy <= 10; dy++) {
      for (let dx = -24; dx <= 24; dx++) {
        const d = Math.hypot(dx / 22, dy / 9);
        if (d > 1.0) continue;
        const px = 80 + dx, py = 136 + dy;
        if (d > 0.88) data[py * size + px] = P.outD;
        else if (dy > 4) data[py * size + px] = P.s1;
        else if (dx < -4 && dy < 2) data[py * size + px] = P.s4;
        else data[py * size + px] = P.s3;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shimeji_hi;
},
function(){
const cornflakes_hi = (() => {
  // コーンフレーク　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#1b162a"), outM: hex("#233369"),
    b0: hex("#182552"), b1: hex("#1e469e"), b2: hex("#1e78d9"), b3: hex("#4ec4ff"), b4: hex("#b0f2ff"), w: hex("#fffcf5"),
    m0: hex("#afc3e2"), m1: hex("#dceaf8"), m2: hex("#f2f7fc"), m3: hex("#fffcf5"),
    f0: hex("#7c3814"), f1: hex("#ad5516"), f2: hex("#d9781a"), f3: hex("#f7a424"), f4: hex("#ffcf42"), f5: hex("#fff08a")
  };
  const bowlR = [P.b0, P.b1, P.b2, P.b3, P.b4, P.w];
  const flR = [P.f0, P.f1, P.f2, P.f3, P.f4, P.f5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 82, rimCy = 68, rx = 64, ry = 25;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // 1. Glossy blue ceramic deep bowl filled with creamy white milk
  for (let y = 38; y <= 134; y++) {
    for (let x = 14; x <= 150; x++) {
      const idx = y * size + x;
      const dx = x - cx;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;

      // Top rim ellipse
      const rimD = Math.hypot(dx / rx, (y - rimCy) / ry);
      const innerD = Math.hypot(dx / (rx - 6), (y - (rimCy + 2)) / (ry - 5));
      if (rimD <= 1.0 && y <= rimCy + 25) {
        occ[idx] = 1;
        if (innerD <= 1.0) {
          // Creamy white milk pool inside bowl
          const u = dx / (rx - 6), v = (y - (rimCy + 2)) / (ry - 5);
          if (innerD > 0.88 && v < 0.25) baseBuf[idx] = P.m0;
          else if (v < -0.55) baseBuf[idx] = P.m1;
          else if (innerD > 0.82) baseBuf[idx] = P.m2;
          else baseBuf[idx] = P.m3;
        } else {
          // Glossy blue rim lip with bright top specular arc
          const u = dx / rx;
          let val = 0.72 - u * 0.20 + (y < rimCy ? 0.14 : -0.18) + dither;
          if (dx < -14 && y < rimCy - 14) val = 1.0;
          baseBuf[idx] = bowlR[clamp(Math.floor(val * (bowlR.length - 1)), 0, bowlR.length - 1)];
        }
        continue;
      }
      // Deep rounded blue exterior belly & small ceramic foot ring
      if (y > rimCy) {
        const vt = (y - rimCy) / 60;
        if (vt <= 0.94) {
          const hw = rx * Math.sqrt(Math.max(0, 1 - Math.pow(vt * 0.97, 2.0)));
          if (Math.abs(dx) <= hw && y > rimCy + Math.sqrt(Math.max(0, 1 - Math.min(1, (dx / rx) * (dx / rx)))) * ry * 0.85) {
            occ[idx] = 1;
            const u = dx / Math.max(1, hw);
            const nz = Math.sqrt(Math.max(0, 1 - u * u));
            let val = 0.26 + 0.42 * nz - u * 0.22 - vt * 0.22 + dither;
            // Ceramic specular stripe on left shoulder
            if (u > -0.74 && u < -0.50 && vt > 0.16 && vt < 0.68) val += 0.36;
            if (u > -0.68 && u < -0.58 && vt > 0.22 && vt < 0.56) val = 1.0;
            // Subtle pale horizontal band ring decoration
            if (vt > 0.76 && vt < 0.83) val = 0.16;
            baseBuf[idx] = bowlR[clamp(Math.floor(val * (bowlR.length - 1)), 0, bowlR.length - 1)];
          }
        } else if (y <= 132) {
          // Foot ring
          const ft = (y - (rimCy + 56.4)) / 7.6;
          const hw = 27 - ft * 2;
          if (Math.abs(dx) <= hw) {
            occ[idx] = 1;
            baseBuf[idx] = (dx < -4 && ft < 0.6) ? P.b2 : P.b0;
          }
        }
      }
    }
  }

  // Helper to paint an irregularly curled crispy golden cornflake chip
  function drawFlake(target, fx, fy, rxF, ryF, ang, tilt, withOutline) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const r = Math.ceil(Math.max(rxF, ryF)) + 3;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const lx = (dx * ca + dy * sa) / rxF;
        const ly = (-dx * sa + dy * ca) / ryF;
        const a = Math.atan2(ly, lx);
        const edge = 1.0 + 0.16 * Math.sin(a * 3.0 + fx) + 0.10 * Math.cos(a * 5.0 + fy);
        const d = Math.hypot(lx, ly) / edge;
        const px = Math.round(fx + dx), py = Math.round(fy + dy);
        if (px < 1 || px >= size - 1 || py < 1 || py >= size - 1) continue;
        if (d > 1.0) {
          if (withOutline && d <= 1.22) target[py * size + px] = P.f0;
          continue;
        }
        // Subtle curled crisp wafer sheen & tiny toasted blisters
        const curl = Math.sin(lx * 2.2 + tilt) * 0.22;
        const blist = (hash2(px >> 1, py >> 1) - 0.5) * 0.14;
        const val = clamp(0.62 - ly * 0.28 + curl + blist - (d > 0.85 ? 0.20 : 0), 0, 1);
        target[py * size + px] = flR[clamp(Math.floor(val * (flR.length - 1)), 0, flR.length - 1)];
      }
    }
  }

  // Layered mound of golden curled cornflakes floating across the white milk pool
  const staticFlakes = [
    [60, 56, 13, 8, -0.3, 0.4], [96, 55, 14, 8, 0.25, -0.2], [78, 53, 12, 7, 0.05, 0.8],
    [48, 63, 12, 7, 0.42, 0.2], [112, 62, 13, 7, -0.35, -0.6], [70, 62, 14, 8, -0.18, 0.5],
    [92, 64, 14, 8, 0.30, 0.1], [58, 70, 13, 8, -0.22, -0.4], [104, 70, 13, 8, 0.18, 0.6],
    [82, 69, 13, 8, 0.48, -0.3], [46, 70, 10, 6, -0.5, 0.2], [118, 70, 10, 6, 0.5, -0.2],
    [86, 58, 11, 7, -0.45, 0.7], [65, 68, 10, 6, 0.6, 0.4]
  ];
  for (const [fx, fy, frx, fry, fa, ft] of staticFlakes) {
    drawFlake(baseBuf, fx, fy, frx, fry, fa, ft, true);
  }

  // Selective bowl outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 ? P.outD : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 110 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 60;
    const sink = pulse(t, 8, 20, 24, 42);
    // Front cornflake dips slightly into the milk
    const fx = 72, fy = 74 + Math.round(sink * 4);
    drawFlake(data, fx, fy, 13, 8, sink * 0.28 - 0.12, 0.3, true);

    // Expanding milky ripple arc across surface
    const spread = pulse(t, 16, 34, 36, 51);
    if (spread > 0.05) {
      const rw = Math.round(22 * spread);
      const rh = Math.round(6 * spread);
      for (let i = -rw; i <= rw; i++) {
        const y = Math.round(79 + Math.sqrt(Math.max(0, 1 - (i * i) / (rw * rw))) * rh);
        const px = fx + i;
        if (px >= 28 && px < 136 && y >= 50 && y < 88) {
          data[y * size + px] = P.m0;
          data[(y - 1) * size + px] = P.m3;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cornflakes_hi;
},
function(){
const yogurt_hi = (() => {
  // ヨーグルト　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#1f1626"), outM: hex("#3f4463"),
    w0: hex("#94a4c4"), w1: hex("#c4d2eb"), w2: hex("#e4edfa"), w3: hex("#f5f8fc"), w4: hex("#fffcf8"),
    b0: hex("#182c61"), b1: hex("#1b52ab"), b2: hex("#1a8de0"), b3: hex("#63d2ff"), b4: hex("#c4f4ff"),
    f0: hex("#383e59"), f1: hex("#667394"), f2: hex("#9eb0cf"), f3: hex("#d4e4f7"), f4: hex("#ffffff")
  };
  const whiteR = [P.w0, P.w1, P.w2, P.w3, P.w4];
  const blueR = [P.b0, P.b1, P.b2, P.b3, P.b4];
  const foilR = [P.f0, P.f1, P.f2, P.f3, P.f4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 82;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // 1. White & blue dairy yogurt cup (tapered wide rim down to narrower flat base, NO text!)
  for (let y = 44; y <= 140; y++) {
    for (let x = 22; x <= 142; x++) {
      const idx = y * size + x;
      const dx = x - cx;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;

      // Top rim oval opening
      const rimD = Math.hypot(dx / 55, (y - 60) / 18);
      const innerD = Math.hypot(dx / 47, (y - 61) / 13);
      if (y <= 78 && rimD <= 1.0) {
        occ[idx] = 1;
        if (innerD <= 1.0) {
          // Creamy smooth white yogurt surface pool
          const u = dx / 47, v = (y - 61) / 13;
          let val = 0.88 - Math.hypot(u, v) * 0.22 - u * 0.14 + dither;
          if (v < -0.55) val -= 0.18; // recessed wall shadow
          baseBuf[idx] = whiteR[clamp(Math.floor(val * (whiteR.length - 1)), 0, whiteR.length - 1)];
        } else {
          // Thick rounded white plastic lip
          const u = dx / 55;
          let val = 0.72 - u * 0.24 + (y < 60 ? 0.16 : -0.14) + dither;
          baseBuf[idx] = whiteR[clamp(Math.floor(val * (whiteR.length - 1)), 0, whiteR.length - 1)];
        }
        continue;
      }

      if (y > 68 && y <= 138) {
        const vt = (y - 68) / 70;
        const hw = 52 - vt * 13; // classic tapered yogurt tub
        const botCurve = y > 128 ? 10 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(dx) / Math.max(1, hw)), 2))) : 10;
        if (Math.abs(dx) <= hw && y <= 128 + botCurve) {
          occ[idx] = 1;
          const u = dx / hw;
          const nz = Math.sqrt(Math.max(0, 1 - u * u));
          // Decorative curved sky-blue wave band on lower half (no text!)
          const waveY = 98 + Math.sin(u * 2.4 + 0.6) * 7.5;
          const inBlue = y >= waveY && y < 130;
          const inWaveEdge = y >= waveY - 3 && y < waveY;
          if (inWaveEdge) {
            baseBuf[idx] = u < 0 ? P.b3 : P.b2;
          } else if (inBlue) {
            let val = 0.34 + 0.42 * nz - u * 0.24 - vt * 0.14 + dither;
            if (u > -0.72 && u < -0.48 && y < 126) val += 0.30;
            if (y > 124) val -= 0.18;
            baseBuf[idx] = blueR[clamp(Math.floor(val * (blueR.length - 1)), 0, blueR.length - 1)];
          } else {
            let val = 0.50 + 0.38 * nz - u * 0.22 + dither;
            if (u > -0.70 && u < -0.42) val = 1.0;
            if (y < 76) val -= 0.22 * ((76 - y) / 8); // overhang shadow under lip
            baseBuf[idx] = whiteR[clamp(Math.floor(val * (whiteR.length - 1)), 0, whiteR.length - 1)];
          }
        }
      }
    }
  }

  // Selective cup outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 112 ? P.outD : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 120 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  // Pre-render peeled metallic silver foil lid (hinged along the back rim, peeling up on the left-front!)
  const lw = 114, lh = 52;
  const lidBuf = new Uint32Array(lw * lh);
  const lidOcc = new Uint8Array(lw * lh);
  for (let j = 2; j < lh - 2; j++) {
    for (let i = 2; i < lw - 2; i++) {
      const dx = (i - 57) / 53;
      const dy = (j - 30) / 22;
      // Folded back lid slightly curled upward on left side
      const curl = dx < -0.1 ? Math.pow((-dx - 0.1) / 0.9, 1.5) * -10 : 0;
      const d = Math.hypot(dx, (j - (30 + curl)) / 18);
      if (d > 1.0) continue;
      // Pull-tab sticking out slightly to upper-left
      const idx = j * lw + i;
      lidOcc[idx] = 1;
      const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.06;
      const diag = dx * 0.7 + dy * 0.5;
      let val = 0.54 + 0.34 * Math.cos(diag * 3.4) - dy * 0.18 + dither;
      if (Math.abs(diag + 0.25) < 0.18) val = 1.0;
      if (d > 0.88) val -= 0.22;
      lidBuf[idx] = foilR[clamp(Math.floor(val * (foilR.length - 1)), 0, foilR.length - 1)];
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 72;
    const peel = pulse(t, 4, 27, 34, 59);

    // Wobbling creamy yogurt peak rising smoothly in the center!
    const wobbleX = Math.sin((t - 6) * Math.PI / 18) * 5.0;
    for (let j = 0; j < 26; j++) {
      const f = j / 25; // 0 = sharp peak tip, 1 = wide creamy base
      const hw = Math.round(2.5 + Math.pow(f, 0.85) * 24);
      const y = 41 + j;
      const sxShift = Math.round((1 - f) * (1 - f) * wobbleX);
      for (let dx = -hw - 1; dx <= hw + 1; dx++) {
        const px = cx + sxShift + dx;
        if (Math.abs(dx) > hw) {
          if (f < 0.85) data[y * size + px] = P.w0;
        } else {
          const u = dx / hw;
          data[y * size + px] = u < -0.2 ? P.w4 : u < 0.45 ? P.w3 : P.w1;
        }
      }
    }

    // Peeled metallic foil lid hinged at rear-right edge (stretches upward smoothly!)
    const sx = 1.0 - 0.04 * peel;
    const sy = 0.56 + 0.46 * peel;
    const dw = Math.round(lw * sx), dh = Math.round(lh * sy);
    const ox = Math.round(cx - dw / 2);
    const oy = 56 - dh; // hinged along y=56
    for (let j = 0; j < dh; j++) {
      const sj = Math.min(lh - 1, Math.floor(j * lh / dh));
      const ty = oy + j;
      if (ty < 2 || ty >= size - 2) continue;
      for (let i = 0; i < dw; i++) {
        const si = Math.min(lw - 1, Math.floor(i * lw / dw));
        const tx = ox + i;
        if (tx < 2 || tx >= size - 2) continue;
        const idx = sj * lw + si;
        if (lidOcc[idx]) {
          data[ty * size + tx] = lidBuf[idx];
        } else if (
          (si > 0 && lidOcc[idx - 1]) || (si < lw - 1 && lidOcc[idx + 1]) ||
          (sj > 0 && lidOcc[idx - lw]) || (sj < lh - 1 && lidOcc[idx + lw])
        ) {
          data[ty * size + tx] = P.outM;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yogurt_hi;
},
function(){
const bubbletea_hi = (() => {
  // タピオカミルクティー　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#211624"), outM: hex("#45324a"),
    g0: hex("#4d4c6e"), g1: hex("#7c8ab0"), g2: hex("#b0c4e0"), g3: hex("#e0efff"), w: hex("#fffcf5"),
    t0: hex("#6e3a28"), t1: hex("#995c3b"), t2: hex("#bd8052"), t3: hex("#dba16c"), t4: hex("#f2c794"), t5: hex("#ffe3b8"),
    p0: hex("#2c1340"), p1: hex("#54218a"), p2: hex("#8547d9"), p3: hex("#be8cff"), p4: hex("#ead6ff"),
    ps0: hex("#593a47"), ps1: hex("#7c5368"), ps2: hex("#b3848e"),
    b0: hex("#1a101f"), b1: hex("#331f30"), b2: hex("#5e3e52"), b3: hex("#a88592")
  };
  const teaR = [P.t0, P.t1, P.t2, P.t3, P.t4, P.t5];
  const purpR = [P.p0, P.p1, P.p2, P.p3, P.p4];
  const glassR = [P.g0, P.g1, P.g2, P.g3, P.w];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 80;
  const cupTopY = 58, cupBotY = 144;
  const cupHW = (y) => 43 - ((y - cupTopY) / (cupBotY - cupTopY)) * 10;

  // Draw crisp glossy black tapioca pearl with lavender-cream specular dot
  function drawPearl(px, py, r, insideStraw) {
    const xi = Math.round(px), yi = Math.round(py);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.3) continue;
        const tx = xi + dx, ty = yi + dy;
        if (tx < 0 || tx >= size || ty < 0 || ty >= size) continue;
        if (d > r - 1.2) data[ty * size + tx] = insideStraw ? P.ps0 : P.b0;
        else if (Math.hypot(dx + r * 0.32, dy + r * 0.34) < r * 0.28) data[ty * size + tx] = insideStraw ? P.p3 : P.b3;
        else if (dx + dy < 0) data[ty * size + tx] = insideStraw ? P.ps2 : P.b2;
        else data[ty * size + tx] = insideStraw ? P.ps1 : P.b1;
      }
    }
  }

  // Thick diagonal purple straw extending from deep inside cup up to the upper-right!
  const stAx = 82, stAy = 128;
  const stBx = 114, stBy = 22;
  const stR = 7.5;
  function strawGeom(x, y) {
    const vx = stBx - stAx, vy = stBy - stAy;
    const l2 = vx * vx + vy * vy;
    const h = clamp(((x - stAx) * vx + (y - stAy) * vy) / l2, 0, 1);
    const px = stAx + vx * h, py = stAy + vy * h;
    const dx = x - px, dy = y - py;
    const nx = -vy / Math.sqrt(l2), ny = vx / Math.sqrt(l2);
    const across = (dx * nx + dy * ny) / stR;
    return { dist: Math.hypot(dx, dy), across, h, px, py };
  }

  const pearls = [
    [58, 130, 8], [73, 132, 8], [89, 132, 8], [103, 129, 8],
    [65, 120, 8], [81, 122, 8], [96, 121, 8],
    [73, 113, 7], [89, 114, 7]
  ];

  // Static cup silhouette mask for crisp outline
  const occ = new Uint8Array(size * size);
  for (let y = cupTopY - 12; y <= cupBotY; y++) {
    for (let x = 28; x <= 132; x++) {
      const dx = x - cx;
      if (y < cupTopY + 4) {
        if (Math.hypot(dx / 45, (y - (cupTopY - 2)) / 10) <= 1.0) occ[y * size + x] = 1;
      } else {
        const hw = cupHW(y);
        if (Math.abs(dx) <= hw) occ[y * size + x] = 1;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const waveAmp = Math.sin(a * 3) * 2.4;
    const waveY = (x) => 70 + ((x - cx) / 40) * waveAmp;

    // 1. Render cup body + milk tea liquid + glass highlights
    const outBuf = new Uint32Array(size * size);
    const cupOcc = new Uint8Array(size * size);
    for (let y = cupTopY - 10; y <= cupBotY; y++) {
      for (let x = 28; x <= 132; x++) {
        const dx = x - cx;
        const idx = y * size + x;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;

        // Back plastic rim
        const rimD = Math.hypot(dx / 45, (y - (cupTopY - 2)) / 10);
        if (y < cupTopY + 4 && rimD <= 1.0) {
          cupOcc[idx] = 1;
          const innerD = Math.hypot(dx / 39, (y - (cupTopY - 2)) / 6.5);
          if (innerD <= 1.0) {
            outBuf[idx] = P.g2;
          } else {
            const val = 0.68 - (dx / 45) * 0.22 + (y < cupTopY - 2 ? 0.14 : -0.14) + dither;
            outBuf[idx] = glassR[clamp(Math.floor(val * (glassR.length - 1)), 0, glassR.length - 1)];
          }
          continue;
        }
        if (y < cupTopY + 4) continue;
        const hw = cupHW(y);
        if (Math.abs(dx) > hw) continue;
        cupOcc[idx] = 1;
        const u = dx / hw;
        const sy = waveY(x);

        if (y > cupBotY - 6) {
          // Clear thick plastic cup base
          const val = 0.52 + 0.28 * (1 - u * u) - (y - (cupBotY - 6)) * 0.04;
          outBuf[idx] = glassR[clamp(Math.floor(val * (glassR.length - 1)), 0, glassR.length - 1)];
        } else if (Math.abs(u) > 0.88) {
          outBuf[idx] = u < -0.88 ? P.g3 : P.g1;
        } else if (y < sy) {
          // Clear air gap above milk tea
          let val = 0.62 - Math.abs(u) * 0.20 + dither;
          if (u > -0.78 && u < -0.58) val = 1.0;
          outBuf[idx] = glassR[clamp(Math.floor(val * (glassR.length - 1)), 0, glassR.length - 1)];
        } else {
          // Smooth creamy light-brown milk tea!
          const depth = (y - sy) / Math.max(1, cupBotY - sy);
          let val = 0.72 - Math.pow(Math.abs(u), 1.8) * 0.30 - depth * 0.26 + dither;
          if (y - sy < 3.5) val = 0.96; // creamy top meniscus
          if (y > 118) val -= 0.14;
          outBuf[idx] = teaR[clamp(Math.floor(val * (teaR.length - 1)), 0, teaR.length - 1)];
        }
      }
    }

    // Apply cup outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (cupOcc[i]) { data[i] = outBuf[i]; continue; }
        if (cupOcc[i - 1] || cupOcc[i + 1] || cupOcc[i - size] || cupOcc[i + size]) {
          data[i] = y > 130 ? P.outD : P.outM;
        }
      }
    }

    // 2. Purple straw (bright opaque above cup lip, softly milk-tea-tinted submerged inside cup!)
    for (let y = 16; y <= 132; y++) {
      for (let x = 70; x <= 126; x++) {
        const g = strawGeom(x, y);
        if (g.dist > stR + 2.0) continue;
        // Cut crisp elliptical opening at top of straw
        const submerged = y > waveY(x);
        if (g.dist > stR) {
          data[y * size + x] = submerged ? P.ps0 : P.outD;
          continue;
        }
        const u = g.across; // -1..1
        if (submerged) {
          data[y * size + x] = u < -0.25 ? P.ps2 : u < 0.45 ? P.ps1 : P.ps0;
        } else {
          let val = 0.48 - 0.36 * u + 0.18 * (1 - Math.abs(u));
          if (u > -0.60 && u < -0.26) val = 0.96;
          data[y * size + x] = purpR[clamp(Math.floor(val * (purpR.length - 1)), 0, purpR.length - 1)];
        }
      }
    }
    // Crisp dark elliptical straw mouth at top-right tip
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        if ((dx * dx) / 46 + (dy * dy) / 14 <= 1.0) {
          data[(stBy + dy) * size + (stBx + dx)] = (dx * dx) / 28 + (dy * dy) / 6 <= 1.0 ? P.p0 : P.p3;
        }
      }
    }

    // 3. Rising tapioca pearls sucked one by one up the purple straw!
    for (let j = 0; j < 2; j++) {
      const u = ((t + j * 36) % 72) / 72;
      const sx = stAx + (stBx - stAx) * u;
      const sy = stAy + (stBy - stAy) * u;
      drawPearl(sx, sy, 5, true);
    }

    // 4. Pile of plump shiny black tapioca pearls settled at the bottom
    for (const [px, py, r] of pearls) {
      drawPearl(px, py, r, false);
    }

    // 5. Crisp clear-plastic vertical reflection bars drawn over everything inside cup
    for (let y = cupTopY + 12; y <= cupBotY - 12; y++) {
      const hw = cupHW(y);
      const lx1 = Math.round(cx - hw * 0.78);
      const lx2 = Math.round(cx - hw * 0.62);
      const rx1 = Math.round(cx + hw * 0.68);
      for (let x = lx1; x <= lx2; x++) data[y * size + x] = P.w;
      data[y * size + rx1] = P.g3;
      data[y * size + rx1 + 1] = P.g3;
    }

    // 6. Front rim lip bar sealing top of cup over straw
    for (let y = cupTopY - 1; y <= cupTopY + 7; y++) {
      for (let x = cx - 44; x <= cx + 44; x++) {
        const dx = (x - cx) / 44;
        const dy = (y - (cupTopY + 2)) / 6;
        if (dx * dx + dy * dy <= 1.0 && y >= cupTopY) {
          if (y === cupTopY + 7 || Math.abs(dx) > 0.96) data[y * size + x] = P.outM;
          else if (y < cupTopY + 3 && dx < 0.2) data[y * size + x] = P.w;
          else data[y * size + x] = P.g2;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bubbletea_hi;
},
function(){
const cola_hi = (() => {
  // コーラ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#211420"), outM: hex("#453145"),
    g0: hex("#4a3b52"), g1: hex("#857a94"), g2: hex("#bcc2d9"), g3: hex("#e4eeff"), w: hex("#fffdf5"),
    c0: hex("#330e19"), c1: hex("#571819"), c2: hex("#82281a"),
    c3: hex("#b5481f"), c4: hex("#e37626"), c5: hex("#f5a649"),
    f0: hex("#d9a977"), f1: hex("#f0d3a5"), f2: hex("#fae9c8"), f3: hex("#fffaf0"), f4: hex("#ffffff")
  };
  const colaR = [P.c0, P.c1, P.c2, P.c3, P.c4, P.c5];
  const glassR = [P.g0, P.g1, P.g2, P.g3, P.w];
  const foamR = [P.f0, P.f1, P.f2, P.f3, P.f4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 82;
  const rx = 46;
  const topY = 30, botY = 142;

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  for (let y = 18; y <= botY; y++) {
    for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
      const dx = x - cx;
      const idx = y * size + x;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;

      // Top glass rim oval
      const rimD = Math.hypot(dx / rx, (y - topY) / 11);
      if (y <= topY + 12 && rimD <= 1.0) {
        occ[idx] = 1;
        const innerD = Math.hypot(dx / (rx - 5), (y - topY) / 8);
        if (innerD <= 1.0) baseBuf[idx] = P.f2;
        else {
          const val = 0.65 - (dx / rx) * 0.20 + (y < topY ? 0.16 : -0.14);
          baseBuf[idx] = glassR[clamp(Math.floor(val * (glassR.length - 1)), 0, glassR.length - 1)];
        }
        continue;
      }
      if (y < topY + 6) continue;

      // Straight-sided tall glass curving slightly at bottom corners
      const corner = y > botY - 12 ? Math.pow((y - (botY - 12)) / 12, 2.0) * 6 : 0;
      const hw = rx - corner;
      if (Math.abs(dx) > hw) continue;
      occ[idx] = 1;
      const u = dx / Math.max(1, hw);

      if (y > botY - 14) {
        // Thick luminous clear glass base
        let val = 0.58 + 0.30 * (1 - u * u) - (y - (botY - 14)) * 0.03 + dither;
        if (u > -0.68 && u < 0.05 && y < botY - 7) val = 1.0;
        baseBuf[idx] = glassR[clamp(Math.floor(val * (glassR.length - 1)), 0, glassR.length - 1)];
      } else if (Math.abs(u) > 0.87) {
        // Clear side glass thickness
        let val = u < 0 ? 0.78 : 0.56;
        if (Math.abs(u) > 0.94) val = 0.28;
        baseBuf[idx] = glassR[clamp(Math.floor(val * (glassR.length - 1)), 0, glassR.length - 1)];
      } else {
        // Rich dark cola core glowing translucent amber along the side edges!
        const edgeGlow = Math.pow(Math.abs(u) / 0.87, 2.2) * 0.62;
        const depth = (y - (topY + 12)) / (botY - 14 - (topY + 12));
        let val = 0.22 + edgeGlow + (1 - depth) * 0.14 + dither;
        // Subtle warm backlit center bloom
        if (Math.abs(u) < 0.45 && y > 62 && y < 118) val += 0.10 * (1 - Math.abs(u) / 0.45);
        baseBuf[idx] = colaR[clamp(Math.floor(val * (colaR.length - 1)), 0, colaR.length - 1)];
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 124 ? P.outD : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 124 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 60;

    // 1. Rising effervescent fizz bubbles inside the dark amber cola!
    for (let i = 0; i < 20; i++) {
      const age = (t + i * 9) % 30;
      const spd = (i % 3 === 0) ? 2.8 : 2.1;
      const by = 124 - Math.round(age * spd);
      const bx = cx + ((i * 19) % 66) - 33 + Math.round(Math.sin((age + i) * 0.45) * 2.0);
      if (by < 50 || by > 124) continue;
      const r = (i % 4 === 0) ? 2 : 1;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.hypot(dx, dy) > r + 0.1) continue;
          const px = bx + dx, py = by + dy;
          if (px >= cx - 39 && px <= cx + 39) {
            data[py * size + px] = (dx <= 0 && dy <= 0) ? P.f4 : P.c5;
          }
        }
      }
    }

    // 2. Wavy creamy pale-tan carbonation foam collar crowning the cola
    for (let x = cx - 40; x <= cx + 40; x++) {
      const u = (x - cx) / 40;
      const wave = Math.sin(x * 0.18 + t * Math.PI / 10) * 1.6;
      const topF = Math.round(28 + Math.sqrt(Math.max(0, 1 - u * u)) * -4 + wave * 0.5);
      const botF = Math.round(48 + wave + Math.sin(x * 0.42) * 2.0);
      for (let y = topF; y <= botF; y++) {
        if (y < 23 || y > 58) continue;
        const vt = (y - topF) / Math.max(1, botF - topF);
        const grain = hash2(x >> 1, y >> 1);
        let val = 0.88 - vt * 0.58 + (grain - 0.5) * 0.24;
        if (vt > 0.82) val = 0.08;
        data[y * size + x] = foamR[clamp(Math.floor(val * (foamR.length - 1)), 0, foamR.length - 1)];
      }
    }

    // 3. Crisp specular glass reflection ribbons running down left and right sides
    for (let y = 36; y <= 130; y++) {
      for (let x = cx - 39; x <= cx - 33; x++) data[y * size + x] = P.w;
      data[y * size + cx - 29] = P.g3;
      data[y * size + cx + 34] = P.g3;
      data[y * size + cx + 35] = P.g3;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cola_hi;
},
function(){
const blacktea_hi = (() => {
  // 紅茶　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#261822"), outM: hex("#544d69"), outL: hex("#8589ab"),
    p0: hex("#524d6e"), p1: hex("#858db0"), p2: hex("#bcc4de"), p3: hex("#e4eaf5"), p4: hex("#f7f9fc"), w: hex("#fffdf2"),
    t0: hex("#571618"), t1: hex("#8a2612"), t2: hex("#bd440b"), t3: hex("#e6761c"), t4: hex("#ffbc54"), t5: hex("#ffebb0"),
    s0: hex("#c4b2a8"), s1: hex("#ebd9cb"), s2: hex("#fffaf0")
  };
  const porcR = [P.p0, P.p1, P.p2, P.p3, P.p4, P.w];
  const teaR = [P.t0, P.t1, P.t2, P.t3, P.t4, P.t5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 70, rimCy = 66, rx = 50, ry = 19;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // 1. Delicate white porcelain loop handle on the right side
  for (let y = 62; y <= 120; y++) {
    for (let x = 108; x <= 148; x++) {
      const dx = (x - 118) / 26;
      const dy = (y - 90) / 23;
      const d = Math.hypot(dx, dy);
      if (d < 0.56 || d > 1.0) continue;
      if (x < 114) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const t = (d - 0.56) / 0.44;
      const val = clamp(0.45 + 0.42 * Math.sin(t * Math.PI) - dy * 0.24 - dx * 0.14, 0, 1);
      baseBuf[idx] = porcR[clamp(Math.floor(val * (porcR.length - 1)), 0, porcR.length - 1)];
    }
  }

  // 2. Thin white porcelain teacup filled with glowing translucent amber-red black tea
  for (let y = 44; y <= 136; y++) {
    for (let x = 14; x <= 126; x++) {
      const dx = x - cx;
      const idx = y * size + x;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;

      // Top rim ellipse
      const rimD = Math.hypot(dx / rx, (y - rimCy) / ry);
      const innerD = Math.hypot(dx / (rx - 4), (y - (rimCy + 1)) / (ry - 3));
      if (y <= rimCy + ry && rimD <= 1.0) {
        occ[idx] = 1;
        if (innerD <= 1.0) {
          // Clear glowing reddish-amber tea pool
          const u = dx / (rx - 4), v = (y - (rimCy + 1)) / (ry - 3);
          const coreGlow = Math.exp(-Math.pow((u - 0.15) / 0.62, 2) - Math.pow((v - 0.12) / 0.58, 2));
          let val = 0.22 + coreGlow * 0.58 + dither;
          if (innerD > 0.85 && v < 0.2) val = 0.06; // deep tea meniscus shadow along back porcelain wall
          if (u < -0.35 && v < -0.15) val += 0.18;
          baseBuf[idx] = teaR[clamp(Math.floor(val * (teaR.length - 1)), 0, teaR.length - 1)];
        } else {
          // Delicate thin white porcelain lip
          baseBuf[idx] = y < rimCy ? P.w : P.p3;
        }
        continue;
      }

      // Rounded porcelain bowl belly curving gracefully into small foot ring
      if (y > rimCy) {
        const vt = (y - rimCy) / 60;
        if (vt <= 0.96) {
          const hw = rx * Math.pow(Math.max(0, 1 - Math.pow(vt * 0.97, 2.0)), 0.62);
          if (Math.abs(dx) <= hw && y > rimCy + Math.sqrt(Math.max(0, 1 - Math.min(1, (dx / rx) * (dx / rx)))) * ry * 0.88) {
            occ[idx] = 1;
            const u = dx / Math.max(1, hw);
            const nz = Math.sqrt(Math.max(0, 1 - u * u));
            let val = 0.36 + 0.52 * nz - u * 0.26 - vt * 0.22 + dither;
            if (u > -0.72 && u < -0.44 && vt > 0.14 && vt < 0.68) val = 1.0;
            if (vt > 0.84) val -= 0.18;
            baseBuf[idx] = porcR[clamp(Math.floor(val * (porcR.length - 1)), 0, porcR.length - 1)];
          }
        } else if (y <= 134) {
          // Small raised porcelain foot base
          const ft = (y - 123.6) / 10.4;
          const hw = 25 - ft * 2;
          if (Math.abs(dx) <= hw) {
            occ[idx] = 1;
            let val = 0.44 - (dx / hw) * 0.28 + (ft < 0.3 ? -0.18 : 0.14);
            baseBuf[idx] = porcR[clamp(Math.floor(val * (porcR.length - 1)), 0, porcR.length - 1)];
          }
        }
      }
    }
  }

  // Selective outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 118 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 118 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  function disk(cx0, cy0, r, col) {
    const xi = Math.round(cx0), yi = Math.round(cy0);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.hypot(dx, dy) <= r + 0.2) {
          const px = xi + dx, py = yi + dy;
          if (px >= 0 && px < size && py >= 0 && py < size) data[py * size + px] = col;
        }
      }
    }
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 72;
    const shift = Math.round(6 * Math.sin(t * Math.PI / 36));

    // Gentle glowing amber surface wavelets drifting inside the teacup
    const arcs = [[-16, -2, 12, P.t5], [4, 4, 15, P.t4], [-8, 8, 10, P.t3]];
    for (const [ax, ay, len, col] of arcs) {
      for (let dx = -len; dx <= len; dx++) {
        const px = cx + ax + dx + shift;
        const py = rimCy + ay + Math.round(Math.sin(t * Math.PI / 18 + dx * 0.28) * 1.4);
        data[py * size + px] = col;
      }
    }

    // Two delicate wisps of steam unfurling upward from the hot black tea
    for (let i = 0; i < 2; i++) {
      const age = (t + i * 18) % 36;
      const bx = cx - 18 + i * 28;
      for (let j = 0; j < 28; j++) {
        const h = age - j * 0.9;
        if (h < 1 || h > 28) continue;
        const px = bx + Math.round(Math.sin(h * 0.22 - t * Math.PI / 18) * 5.0);
        const py = 54 - Math.round(h * 1.35);
        if (py < 14) continue;
        disk(px + 1, py + 1, h < 20 ? 2 : 1, P.s0);
        disk(px, py, h < 18 ? 2 : 1, h > 20 ? P.s1 : P.s2);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return blacktea_hi;
}
]);
