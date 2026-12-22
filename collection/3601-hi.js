window.pixelBatch("3601-hi",[
function(){
const plasticmodelkit_hi = (() => {
  // プラモデルのランナー 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.45);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k;
    const bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }

  const BL = R("#11285c", "#1a4294", "#245ec0", "#3882e4", "#64b0fa", "#a8dcff", "#e2f5ff");
  const RD = R("#5a0e20", "#8c1a2e", "#be2838", "#e2424a", "#ff6f6a", "#ffaaa0", "#ffe0da");
  const WH = R("#7a88a8", "#9eabc6", "#c4cee4", "#dce4f4", "#f0f4ff", "#ffffff");
  const YL = R("#7a4a0c", "#b87a14", "#e6aa22", "#ffd03e", "#ffe884", "#fff8cc");
  const GY = R("#22283a", "#3a4460", "#58688c", "#8294b8", "#b4c4de", "#dce6f6");
  const CY = R("#1c6ca8", "#36a4e8", "#7ed4ff", "#d8f4ff");
  const WHITE = C("#ffffff");
  const INK_BL = C("#111b36"), INK_RD = C("#2e101c"), INK_DK = C("#18162c");

  const W = 124, H = 114;
  const src = new Uint32Array(W * H);
  const partMask = new Uint8Array(W * H);
  const partId = new Uint8Array(W * H); // 0=empty, 1=runner, 2=plastic part, 3=metal joint, 4=visor/dark

  function put(x, y, c, id) {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = y * W + x;
    src[i] = c;
    partId[i] = id;
    if (id === 2) partMask[i] = 1;
  }

  function bevelBox(x0, y0, x1, y1, r, ramp, id, opt) {
    opt = opt || {};
    const bvl = opt.bvl || 2.5;
    const seam = opt.seam || 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = cl(x, x0 + r, x1 - r), qy = cl(y, y0 + r, y1 - r);
        const dx = x - qx, dy = y - qy;
        const dr = Math.hypot(dx, dy);
        if (dr > r + 0.2) continue;
        const dl = x - x0, drt = x1 - x, dt = y - y0, db = y1 - y;
        const dEdge = Math.min(dl, drt, dt, db, r - dr + 1.2);
        let v = opt.base !== undefined ? opt.base : 0.62;
        v += (0.5 - (x - x0) / Math.max(1, x1 - x0)) * 0.14;
        v += (0.5 - (y - y0) / Math.max(1, y1 - y0)) * 0.18;
        if (dEdge < bvl) {
          if (dl <= drt && dl <= db && dt <= drt + 1) v += 0.28 * (1 - dEdge / bvl);
          else if (dt < db && dt < drt) v += 0.30 * (1 - dEdge / bvl);
          else v -= 0.34 * (1 - dEdge / bvl);
        }
        if (dEdge < 0.9 && (drt < 1 || db < 1)) v -= 0.14;
        if (seam && (Math.abs(y - seam) < 0.6)) v -= 0.32;
        put(x, y, at(ramp, cl(v, 0, 0.999), x, y), id);
      }
    }
  }

  function polyFill(pts, fn) {
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(W - 1, Math.ceil(x1)); y1 = Math.min(H - 1, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) fn(x, y);
      }
    }
  }

  function runnerBar(x0, y0, x1, y1, r, dimple) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const horiz = (x1 - x0) > (y1 - y0);
        const u = horiz ? (y - y0) / Math.max(1, y1 - y0) : (x - x0) / Math.max(1, x1 - x0);
        let v = 0.78 - Math.abs(u - 0.30) * 1.15;
        if (u > 0.78) v -= 0.14;
        if (u < 0.12) v += 0.10;
        if (dimple && Math.hypot(x - dimple[0], y - dimple[1]) < 2.2) {
          v = Math.hypot(x - dimple[0], y - dimple[1]) < 1.3 ? 0.18 : 0.42;
        }
        if (r) {
          const cx = cl(x, x0 + r, x1 - r), cy = cl(y, y0 + r, y1 - r);
          if (Math.hypot(x - cx, y - cy) > r + 0.1) continue;
        }
        put(x, y, at(BL, cl(v, 0, 0.999), x, y), 1);
      }
    }
  }

  function gate(x0, y0, x1, y1) {
    runnerBar(x0, y0, x1, y1, 0);
  }

  function jointRing(cx, cy, rOut, rIn) {
    for (let y = cy - rOut - 1; y <= cy + rOut + 1; y++) {
      for (let x = cx - rOut - 1; x <= cx + rOut + 1; x++) {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
        if (d > rOut + 0.15) continue;
        if (d < rIn - 0.8) {
          // inner dark hollow socket with hex hint
          const hex = Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dy) * 0.86);
          put(x, y, hex < rIn * 0.52 ? INK_DK : GY[0], 3);
        } else if (d < rIn + 0.6) {
          const lit = (-dx - dy) / (rIn * 1.4);
          put(x, y, at(GY, cl(0.28 + lit * 0.25, 0, 0.999), x, y), 3);
        } else {
          const rim = (d - rIn) / (rOut - rIn);
          const lit = (-dx * 0.65 - dy * 0.75) / rOut;
          let v = 0.56 + lit * 0.34 - Math.abs(rim - 0.48) * 0.42;
          if (rim > 0.86 && lit > 0.25) v += 0.2;
          // 4 subtle machined notches
          const ang = Math.atan2(dy, dx);
          if (Math.abs(Math.sin(ang * 2)) > 0.96 && rim > 0.65) v -= 0.28;
          put(x, y, at(GY, cl(v, 0, 0.999), x, y), 3);
        }
      }
    }
  }

  // 1. Outer molded blue runner frame (rounded corners + cylindrical molding sheen)
  const ft = 9;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const qx = cl(x, 10, W - 11), qy = cl(y, 10, H - 11);
      const outD = Math.hypot(x - qx, y - qy);
      if (outD > 10.2) continue;
      const inDist = Math.min(x, W - 1 - x, y, H - 1 - y);
      const qix = cl(x, 14, W - 15), qiy = cl(y, 14, H - 15);
      const inD = Math.hypot(x - qix, y - qiy);
      if (inDist >= ft && !(x < 14 || x > W - 15 || y < 14 || y > H - 15)) continue;
      if (inDist >= ft && inD > 5.0) continue;
      // Cylindrical profile across frame bar
      let u = Math.min(x, W - 1 - x, y, H - 1 - y) / (ft - 1);
      if (inD <= 5.0 && (x < 14 || x > W - 15 || y < 14 || y > H - 15) && inDist >= ft - 2) u = (5.0 - inD) / 5.0 * 0.4 + 0.6;
      const topLeft = (x < 24 && y < 24) ? 0.16 : 0;
      const botRight = (x > W - 24 && y > H - 24) ? -0.14 : 0;
      let v = 0.78 - Math.abs(u - 0.28) * 1.12 + topLeft + botRight;
      if (outD > 8.6 && x < W / 2 && y < H / 2) v = 0.90;
      if (outD > 8.8 && (x > W / 2 || y > H / 2)) v = 0.20;
      // Top-left runner mold plate badge bump
      if (x >= 18 && x <= 32 && y >= 2 && y <= 7) v = y <= 3 ? 0.86 : y >= 6 ? 0.28 : 0.62;
      // Mold ejector pin dimples
      const pins = [[5, 22], [5, H - 23], [W - 6, 22], [W - 6, H - 23], [26, 4], [W - 27, H - 5]];
      for (const p of pins) {
        const dp = Math.hypot(x - p[0], y - p[1]);
        if (dp < 2.1) v = dp < 1.2 ? 0.18 : 0.44;
      }
      put(x, y, at(BL, cl(v, 0, 0.999), x, y), 1);
    }
  }

  // Inner cross runner bars
  runnerBar(8, 52, W - 9, 58, 0, [42, 55]);
  runnerBar(58, 8, 64, H - 9, 0, [61, 36]);
  // Corner reinforcement gusset tabs
  runnerBar(55, 49, 67, 61, 2, [61, 55]);

  // Connecting gates (top-left head)
  gate(32, 8, 35, 19);
  gate(8, 28, 21, 31);
  gate(46, 28, 59, 31);
  gate(32, 43, 35, 53);

  // Connecting gates (top-right chest)
  gate(88, 8, 91, 19);
  gate(64, 30, 74, 33);
  gate(105, 30, W - 9, 33);
  gate(88, 41, 91, 53);

  // Connecting gates (bottom-left armor + feet)
  gate(8, 72, 18, 75);
  gate(32, 58, 35, 65);
  gate(48, 72, 59, 75);
  gate(22, 86, 25, 93);
  gate(42, 86, 45, 93);
  gate(22, 102, 25, H - 9);
  gate(42, 102, 45, H - 9);

  // Connecting gates (bottom-right shield + joints)
  gate(64, 76, 73, 79);
  gate(94, 58, 97, 67);
  gate(79, 93, 82, H - 9);
  gate(96, 93, 99, H - 9);
  gate(91, 74, 100, 77);
  gate(91, 94, 100, 97);
  gate(108, 74, W - 9, 77);
  gate(108, 94, W - 9, 97);

  // --- Subtle inner outline helper for parts placed inside the blue sprue ---
  function inkPart(x0, y0, x1, y1, inkCol) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const i = y * W + x;
        if (partId[i] >= 2) continue;
        const hasP = (x > 0 && partId[i - 1] >= 2) || (x < W - 1 && partId[i + 1] >= 2) ||
                     (y > 0 && partId[i - W] >= 2) || (y < H - 1 && partId[i + W] >= 2);
        if (hasP && partId[i] !== 1) put(x, y, inkCol, 4);
      }
    }
  }

  // --- PART 1: Top-left White Robot Head with Golden V-fin & Cyan Eyes ---
  // Top helmet dome
  bevelBox(24, 12, 43, 21, 3, WH, 2, { base: 0.72, bvl: 2.5 });
  // Main cheek/helmet block
  bevelBox(18, 17, 49, 44, 3.5, WH, 2, { base: 0.68, bvl: 3.0 });
  // Side ear armor pods
  bevelBox(16, 25, 20, 39, 1.5, WH, 2, { base: 0.50, bvl: 1.5 });
  bevelBox(47, 25, 51, 39, 1.5, WH, 2, { base: 0.44, bvl: 1.5 });
  // Recessed cheek panel lines
  for (let y = 34; y <= 42; y++) { put(24, y, WH[1], 2); put(43, y, WH[1], 2); }
  // Inner dark shadow under brow / visor bay
  bevelBox(22, 26, 45, 32, 1, GY, 4, { base: 0.14, bvl: 1.0 });
  // Glowing cyan twin optics with crisp white core
  for (let y = 28; y <= 30; y++) {
    for (let x = 24; x <= 30; x++) put(x, y, CY[y === 28 ? 2 : 1], 4);
    for (let x = 37; x <= 43; x++) put(x, y, CY[y === 28 ? 2 : 1], 4);
  }
  put(26, 28, CY[3], 4); put(27, 28, CY[3], 4);
  put(39, 28, CY[3], 4); put(40, 28, CY[3], 4);
  // Faceplate mask & twin dark vents
  bevelBox(27, 32, 40, 41, 1.5, WH, 2, { base: 0.64, bvl: 1.8 });
  for (let x = 29; x <= 38; x++) {
    put(x, 36, GY[1], 4);
    put(x, 38, GY[1], 4);
  }
  // Red chin guard & forehead camera crest
  bevelBox(31, 40, 36, 44, 1, RD, 2, { base: 0.56, bvl: 1.2 });
  bevelBox(31, 12, 36, 21, 1, RD, 2, { base: 0.58, bvl: 1.2 });
  put(33, 14, CY[3], 4); put(34, 14, CY[3], 4);
  // Sculpted golden V-fin blade antenna!
  polyFill([[33, 21], [18, 13], [19, 17], [32, 25]], (x, y) => {
    const v = 0.85 - (y - 13) * 0.032 - (x - 18) * 0.01;
    put(x, y, at(YL, cl(v, 0.15, 0.999), x, y), 2);
  });
  polyFill([[34, 21], [49, 13], [48, 17], [35, 25]], (x, y) => {
    const v = 0.72 - (y - 13) * 0.038 - (x - 34) * 0.012;
    put(x, y, at(YL, cl(v, 0.12, 0.999), x, y), 2);
  });
  // Center red jewel gem on V-fin
  bevelBox(31, 19, 36, 24, 1.2, RD, 2, { base: 0.68, bvl: 1.2 });
  put(32, 20, RD[6], 2);

  // --- PART 2: Top-right Red Chest Armor Plate ---
  // White collar flanks
  bevelBox(77, 13, 84, 19, 1.5, WH, 2, { base: 0.68, bvl: 1.5 });
  bevelBox(96, 13, 103, 19, 1.5, WH, 2, { base: 0.60, bvl: 1.5 });
  // Main red beveled torso plate
  bevelBox(71, 18, 108, 43, 3, RD, 2, { base: 0.56, bvl: 3.0 });
  // Upper sloped bevel highlight panels
  for (let x = 74; x <= 105; x++) put(x, 20, RD[4], 2);
  for (let x = 74; x <= 84; x++) put(x, 24, RD[1], 2);
  for (let x = 96; x <= 105; x++) put(x, 24, RD[1], 2);
  // Central blue armored cockpit hatch
  bevelBox(84, 18, 96, 43, 1.8, BL, 2, { base: 0.62, bvl: 2.2 });
  bevelBox(87, 25, 93, 36, 1.2, YL, 2, { base: 0.64, bvl: 1.5 });
  bevelBox(87, 38, 93, 42, 0.8, GY, 4, { base: 0.28, bvl: 1.0 });
  // Left & Right golden chest air vents with dark horizontal slats
  bevelBox(74, 26, 82, 37, 1.2, YL, 2, { base: 0.66, bvl: 1.6 });
  bevelBox(98, 26, 106, 37, 1.2, YL, 2, { base: 0.56, bvl: 1.6 });
  for (let sy = 28; sy <= 35; sy += 2) {
    for (let x = 76; x <= 80; x++) put(x, sy, YL[0], 4);
    for (let x = 100; x <= 104; x++) put(x, sy, YL[0], 4);
  }

  // --- PART 3: Bottom-left White Shoulder/Leg Armor & Red Feet ---
  for (const ox of [14, 34]) {
    bevelBox(ox, 64, ox + 17, 87, 2.5, WH, 2, { base: 0.68, bvl: 2.4, seam: 71 });
    // Sculpted inner vent / thruster slot
    bevelBox(ox + 4, 76, ox + 13, 83, 1.2, GY, 3, { base: 0.42, bvl: 1.4 });
    for (let x = ox + 6; x <= ox + 11; x++) put(x, 79, GY[0], 4);
    // Tiny panel rivets
    put(ox + 3, 67, WH[1], 2); put(ox + 14, 67, WH[1], 2);
  }
  // Two sculpted red armored foot blocks
  for (const ox of [14, 34]) {
    bevelBox(ox, 92, ox + 17, 103, 2, RD, 2, { base: 0.58, bvl: 2.0 });
    for (let x = ox + 2; x <= ox + 15; x++) {
      put(x, 94, RD[5], 2);
      put(x, 98, RD[1], 2);
    }
  }

  // --- PART 4: Bottom-right Red Shield with White Cross + Metal Joint Rings ---
  bevelBox(70, 64, 91, 96, 3, RD, 2, { base: 0.56, bvl: 2.6 });
  // Inner recessed beveled rim
  for (let y = 68; y <= 92; y++) { put(73, y, RD[1], 2); put(88, y, RD[1], 2); }
  for (let x = 73; x <= 88; x++) { put(x, 68, RD[4], 2); put(x, 92, RD[1], 2); }
  // Raised crisp white embossed cross
  bevelBox(78, 71, 83, 89, 1, WH, 2, { base: 0.72, bvl: 1.4 });
  bevelBox(74, 77, 87, 82, 1, WH, 2, { base: 0.72, bvl: 1.4 });
  put(80, 79, YL[3], 2); put(81, 79, YL[4], 2);
  put(80, 80, YL[2], 2); put(81, 80, YL[3], 2);
  // Twin metallic round polycap joints
  jointRing(104, 73, 7.2, 3.0);
  jointRing(104, 94, 7.2, 3.0);

  // Subtle dark chromatic ink lines around plastic parts
  inkPart(15, 11, 52, 45, INK_BL);
  inkPart(70, 12, 109, 44, INK_RD);
  inkPart(13, 63, 52, 104, INK_BL);
  inkPart(69, 63, 92, 97, INK_RD);

  // Add subtle inner bevel rim between blue frame and parts
  const frameBuf = new Uint32Array(S * S);
  const framePart = new Uint8Array(S * S);
  const outBuf = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ang = Math.sin(u * TAU) * 0.085;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const sheenPos = Math.sin(u * TAU) * 86;
    const cx = (W - 1) * 0.5, cy = (H - 1) * 0.5;
    const dxC = 81.5, dyC = 81.5;

    frameBuf.fill(0);
    framePart.fill(0);
    for (let y = 4; y < S - 4; y++) {
      const ry = y - dyC;
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const rx = x - dxC;
        const sx = Math.round(rx * ca + ry * sa + cx);
        const sy = Math.round(-rx * sa + ry * ca + cy);
        if (sx < 0 || sx >= W || sy < 0 || sy >= H) continue;
        const si = sy * W + sx;
        let c = src[si];
        if (!c) continue;
        if (partMask[si]) {
          // Glossy plastic diagonal highlight band gliding across parts!
          const d = Math.abs((sx + sy * 0.85 - 110) - sheenPos);
          if (d < 4.5) c = WHITE;
          else if (d < 9.5) c = mix(c, WHITE, 0.58);
          else if (d < 14.0) c = mix(c, WHITE, 0.24);
        } else if (partId[si] === 1) {
          // Faint subtle sheen along blue runner frame edge too
          const d = Math.abs((sx + sy * 0.85 - 110) - sheenPos);
          if (d < 5.0) c = mix(c, BL[6], 0.35);
        }
        frameBuf[row + x] = c;
        framePart[row + x] = partId[si];
      }
    }

    // Selective chromatic silhouette outline (brighter on top-left, deep ink bottom-right)
    outBuf.set(frameBuf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (frameBuf[i]) continue;
        if (frameBuf[i - 1] || frameBuf[i + 1] || frameBuf[i - S] || frameBuf[i + S]) {
          outBuf[i] = (x + y < S - 12) ? C("#1a3268") : INK_BL;
        }
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plasticmodelkit_hi;
},
function(){
const dollhouse_hi = (() => {
  // ミニチュアドールハウス 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k;
    const bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function grain(x, y, fy, fx) { return 0.5 + 0.5 * Math.sin(y * fy + 4.5 * vn(x * fx, y * fx * 0.4)); }

  const RF = R("#5a121e", "#841c28", "#b22832", "#d83e3e", "#f06256", "#ff907e", "#ffc4b4");
  const WD = R("#381d14", "#5c321e", "#88502e", "#b87644", "#de9e64", "#f4c88c");
  const CR = R("#886e5a", "#ad947c", "#ceb89c", "#e6d4b8", "#f6ead2", "#fff8ea");
  const GL = R("#22486c", "#3a78a8", "#6cb6e6", "#b2e2ff", "#e8f8ff");
  const LM = R("#9a5216", "#de8a24", "#ffbe3c", "#ffe27e", "#fff6c2", "#ffffff");
  const PK = R("#8a2e54", "#be4e7e", "#e87aa8", "#ffb2d0", "#ffe0ec");
  const GN = R("#265632", "#40824a", "#68b068", "#9ed88e");
  const BR = R("#483856", "#6c5a7a", "#9c8caa", "#cdc0d8");
  const INK_D = C("#2a1622"), INK_M = C("#4a2422"), INK_L = C("#6a2c2c");

  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function rect(buf, x0, y0, x1, y1, fn) {
    const isF = typeof fn === "function";
    for (let y = y0; y <= y1; y++) {
      if (y < 2 || y >= S - 2) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 2 || x >= S - 2) continue;
        const c = isF ? fn(x, y) : fn;
        if (c) buf[y * S + x] = c;
      }
    }
  }
  function ell(buf, cx, cy, rx, ry, fn) {
    const isF = typeof fn === "function";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        const c = isF ? fn(x, y, nx, ny, Math.sqrt(1 - d)) : fn;
        if (c) buf[y * S + x] = c;
      }
    }
  }

  function drawOpening(x0, y0, x1, y1) {
    // Wooden outer casing frame + sill
    rect(base, x0 - 2, y0 - 2, x1 + 2, y1 + 2, (x, y) => {
      if (y === y0 - 2 || x === x0 - 2) return WD[4];
      if (y === y1 + 2 || x === x1 + 2) return WD[1];
      return WD[2];
    });
    // Sky-tinted glass pane with diagonal specular sheen
    rect(base, x0, y0, x1, y1, (x, y) => {
      const u = (x - x0) / Math.max(1, x1 - x0);
      const v = (y - y0) / Math.max(1, y1 - y0);
      let k = 0.56 - u * 0.16 - v * 0.14;
      const diag = (u * 0.8 + v * 0.6);
      if (diag > 0.24 && diag < 0.42) k += 0.34;
      if (diag > 0.52 && diag < 0.60) k += 0.20;
      return at(GL, cl(k, 0, 0.999), x, y);
    });
    // Cross mullions
    const xm = (x0 + x1) >> 1, ym = (y0 + y1) >> 1;
    rect(base, xm, y0, xm + 1, y1, (x) => x === xm ? WD[5] : WD[2]);
    rect(base, x0, ym, x1, ym + 1, (x, y) => y === ym ? WD[5] : WD[2]);
    // Wooden protruding sill
    rect(base, x0 - 3, y1 + 2, x1 + 3, y1 + 4, (x, y) => y === y1 + 2 ? WD[5] : y === y1 + 4 ? WD[1] : WD[3]);
  }

  // --- Static Dollhouse Shell & Furniture ---
  // Chimney with brick mortar texture
  rect(base, 108, 24, 122, 54, (x, y) => {
    const row = Math.floor((y - 24) / 5);
    const mortarY = (y - 24) % 5 === 0;
    const mortarX = (x + (row & 1 ? 4 : 0)) % 8 === 0;
    const u = (x - 108) / 14;
    let k = 0.62 - u * 0.36;
    if (mortarY || mortarX) k = 0.15;
    else k += (hash(x >> 2, row) - 0.5) * 0.16;
    return at(RF, cl(k, 0, 0.999), x, y);
  });
  // Chimney cap
  rect(base, 105, 20, 125, 26, (x, y) => {
    const u = (x - 105) / 20, v = (y - 20) / 6;
    return at(RF, cl(0.76 - v * 0.45 - u * 0.2, 0, 0.999), x, y);
  });

  // Outer wooden structural house body
  rect(base, 31, 60, 132, 141, (x, y) => {
    const u = (x - 31) / 101;
    let k = 0.55 - u * 0.24 + (grain(y, x, 0.7, 0.06) - 0.5) * 0.18;
    if (x < 33) k += 0.24;
    if (x > 130) k -= 0.18;
    return at(WD, cl(k, 0, 0.999), x, y);
  });
  // Sturdy wooden plinth baseboard
  rect(base, 26, 138, 137, 146, (x, y) => {
    const v = (y - 138) / 8;
    let k = 0.72 - v * 0.52 + (grain(x, y, 0.85, 0.05) - 0.5) * 0.14;
    if (y === 138) k = 0.92;
    if (y === 146) k = 0.12;
    return at(WD, cl(k, 0, 0.999), x, y);
  });

  // --- Interior Room 1: Top-left Bedroom (x: 39..79, y: 64..96) ---
  rect(base, 39, 64, 79, 96, (x, y) => {
    const stripe = ((x - 39) % 6) < 3 ? 0.06 : -0.04;
    let k = 0.74 + stripe - (y < 69 ? (69 - y) * 0.05 : 0) - (x < 44 ? (44 - x) * 0.04 : 0);
    return at(CR, cl(k, 0.15, 0.999), x, y);
  });
  // Oak floorboards
  rect(base, 39, 93, 79, 96, (x, y) => {
    const plank = (x % 9 === 0) ? -0.18 : 0;
    return at(WD, cl(0.76 - (y - 93) * 0.10 + plank, 0, 0.999), x, y);
  });
  drawOpening(45, 70, 58, 82);
  // Framed tiny art picture
  rect(base, 64, 70, 74, 79, (x, y) => (x === 64 || x === 74 || y === 70 || y === 79) ? WD[1] : (y < 75 ? GL[2] : GN[2]));
  rect(base, 65, 75, 73, 78, GN[1]);
  ell(base, 68, 73, 1.5, 1.5, LM[3]);
  // Cute wooden bed with plump pink quilt & pillow
  rect(base, 54, 87, 77, 94, (x, y) => at(WD, cl(0.55 - (y - 87) * 0.05, 0, 0.999), x, y));
  rect(base, 74, 80, 77, 94, (x, y) => at(WD, cl(0.32 + (x === 74 ? 0.25 : 0), 0, 0.999), x, y));
  rect(base, 54, 88, 56, 94, WD[2]);
  rect(base, 56, 84, 74, 91, (x, y) => {
    const fold = Math.sin((x - 56) * 0.55) * 0.08;
    const v = (y - 84) / 7;
    return at(PK, cl(0.78 - v * 0.36 + fold, 0, 0.999), x, y);
  });
  // Folded white sheet edge & plump pillow
  rect(base, 56, 84, 61, 86, (x, y) => at(CR, cl(0.95 - (y - 84) * 0.14, 0, 0.999), x, y));
  ell(base, 60, 84, 4.5, 2.5, (x, y, nx, ny, nz) => at(CR, cl(0.72 + nz * 0.26 - ny * 0.15, 0, 0.999), x, y));

  // --- Interior Room 3: Bottom-left Living Room (x: 39..79, y: 102..135) ---
  rect(base, 39, 102, 79, 135, (x, y) => {
    const k = 0.72 - (y < 107 ? (107 - y) * 0.05 : 0) - (x < 44 ? (44 - x) * 0.04 : 0) + (hash(x >> 2, y >> 2) - 0.5) * 0.05;
    return at(CR, cl(k, 0.18, 0.999), x, y);
  });
  rect(base, 39, 131, 79, 135, (x, y) => {
    const plank = (x % 9 === 0) ? -0.18 : 0;
    return at(WD, cl(0.74 - (y - 131) * 0.09 + plank, 0, 0.999), x, y);
  });
  // Cozy patterned rug
  rect(base, 45, 131, 73, 133, (x, y) => ((x + y) & 2) ? PK[2] : CR[4]);
  drawOpening(45, 108, 58, 120);
  // Plump tufted pink sofa
  rect(base, 46, 122, 66, 131, (x, y) => {
    const cush = Math.abs((x - 56) % 10) < 1 ? -0.22 : 0;
    const arm = (x < 49 || x > 63) && y > 124 ? 0.14 : 0;
    return at(PK, cl(0.72 - (y - 122) * 0.06 + cush + arm, 0, 0.999), x, y);
  });
  rect(base, 45, 125, 49, 131, PK[2]);
  rect(base, 63, 125, 67, 131, PK[1]);
  rect(base, 49, 127, 63, 128, PK[3]);
  // Tiny wooden side table & miniature pot
  rect(base, 69, 126, 77, 128, (x, y) => at(WD, y === 126 ? 0.90 : 0.45, x, y));
  rect(base, 70, 128, 72, 131, WD[2]);
  rect(base, 74, 128, 76, 131, WD[1]);
  ell(base, 73, 124, 2.2, 2.0, (x, y, nx, ny, nz) => at(GL, cl(0.5 + nz * 0.35 - nx * 0.2, 0, 0.999), x, y));

  // --- Interior Room 4: Bottom-right Kitchen (x: 84..124, y: 102..135) ---
  rect(base, 84, 102, 124, 135, (x, y) => {
    const tile = y > 118 ? (((x % 5 === 0) || (y % 5 === 0)) ? -0.14 : 0.04) : 0;
    const k = 0.78 + tile - (y < 107 ? (107 - y) * 0.05 : 0) - (x > 119 ? (x - 119) * 0.04 : 0);
    return at(CR, cl(k, 0.16, 0.999), x, y);
  });
  // Checkered kitchen floor tiles
  rect(base, 84, 131, 124, 135, (x, y) => {
    const chk = (((x - 84) >> 2) + ((y - 131) >> 1)) & 1;
    return chk ? CR[4] : CR[1];
  });
  drawOpening(107, 108, 119, 120);
  // Kitchen counter & cabinets with brass knobs
  rect(base, 86, 122, 104, 131, (x, y) => {
    if (y === 122) return CR[5];
    if (y === 123) return WD[4];
    const door = (x >= 88 && x <= 94 && y >= 125 && y <= 129) || (x >= 96 && x <= 102 && y >= 125 && y <= 129);
    return door ? WD[4] : WD[2];
  });
  rect(base, 93, 127, 93, 127, LM[3]);
  rect(base, 97, 127, 97, 127, LM[3]);
  // Cute tiny blue kettle on counter
  ell(base, 93, 120, 3.2, 2.5, (x, y, nx, ny, nz) => at(GL, cl(0.45 + nz * 0.4 - nx * 0.25, 0, 0.999), x, y));
  rect(base, 92, 117, 94, 117, GL[4]);
  // Little side dining table
  rect(base, 109, 125, 122, 127, (x, y) => at(WD, y === 125 ? 0.90 : 0.45, x, y));
  rect(base, 110, 127, 112, 131, WD[2]);
  rect(base, 119, 127, 121, 131, WD[1]);

  // --- Center divider walls & floor slab ---
  rect(base, 80, 64, 83, 135, (x) => x === 80 ? WD[4] : x === 83 ? WD[1] : WD[3]);
  rect(base, 31, 97, 132, 101, (x, y) => {
    if (y === 97) return WD[5];
    if (y === 101) return WD[0];
    return WD[3];
  });

  // --- Red Shingled Triangular Roof ---
  for (let ry = 0; ry <= 46; ry++) {
    const y = 16 + ry;
    const half = Math.round(ry * 1.46);
    const x0 = Math.max(18, 81 - half);
    const x1 = Math.min(145, 82 + half);
    for (let x = x0; x <= x1; x++) {
      const course = Math.floor(ry / 8);
      const localY = ry % 8;
      const sx = (x + (course & 1 ? 6 : 0)) % 12;
      const arch = Math.sin((sx / 12) * Math.PI) * 1.6;
      const slopeLit = 0.65 - (x - 81) * 0.004;
      let k = slopeLit + (hash(Math.floor((x + (course & 1 ? 6 : 0)) / 12), course) - 0.5) * 0.16;
      if (localY + arch > 7.2) k -= 0.42;
      else if (localY < 1.3) k += 0.22;
      if (sx === 0) k -= 0.22;
      if (x <= x0 + 3) k = 0.88;
      if (x >= x1 - 3) k = 0.20;
      if (y === 16) k = 0.94;
      base[y * S + x] = at(RF, cl(k, 0, 0.999), x, y);
    }
  }
  // Eaves fascia beam
  rect(base, 18, 60, 145, 64, (x, y) => {
    if (y === 60) return RF[5];
    if (y === 64) return RF[0];
    return RF[2];
  });

  // Cream gable attic triangle + wood bargeboard trim
  for (let ry = 0; ry <= 24; ry++) {
    const y = 34 + ry;
    const half = Math.round(ry * 1.24);
    for (let x = 81 - half; x <= 82 + half; x++) {
      let k = 0.82 - (x > 81 ? 0.14 : 0) - (ry < 4 ? 0.18 : 0) + (grain(y, x, 0.8, 0.05) - 0.5) * 0.08;
      base[y * S + x] = at(CR, cl(k, 0.15, 0.999), x, y);
    }
    for (let t = 0; t < 4; t++) {
      base[y * S + (81 - half - t)] = at(WD, t < 2 ? 0.82 : 0.48, 81 - half - t, y);
      base[y * S + (82 + half + t)] = at(WD, t < 2 ? 0.26 : 0.52, 82 + half + t, y);
    }
  }
  // Round attic glass opening
  ell(base, 81.5, 47.5, 8.2, 8.2, (x, y, nx, ny) => at(WD, cl(0.65 - nx * 0.28 - ny * 0.28, 0, 0.999), x, y));
  ell(base, 81.5, 47.5, 6.2, 6.2, (x, y, nx, ny) => {
    let k = 0.55 - nx * 0.22 - ny * 0.22;
    if (nx + ny > -0.5 && nx + ny < -0.1) k += 0.32;
    return at(GL, cl(k, 0, 0.999), x, y);
  });
  rect(base, 81, 41, 82, 54, WD[3]);
  rect(base, 75, 47, 88, 48, WD[3]);

  // --- Dynamic top-right study room with glowing hanging lamp ---
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const wave = Math.sin((t / N) * TAU) * 0.5 + 0.5;
    const glow = cl((wave - 0.18) / 0.72, 0, 1);
    work.set(base);

    // Top-right room walls dynamically lit by the round hanging lamp!
    const lx = 104, ly = 76;
    for (let y = 64; y <= 96; y++) {
      for (let x = 84; x <= 124; x++) {
        const d = Math.hypot(x - lx, y - ly);
        const falloff = Math.max(0, 1 - d / 27);
        const lit = glow * falloff * falloff * 1.4 + glow * 0.22;
        const stripe = ((x - 84) % 6) < 3 ? 0.04 : -0.04;
        const wallBase = at(CR, cl(0.56 + stripe - (y < 69 ? (69 - y) * 0.05 : 0) - (x > 119 ? (x - 119) * 0.04 : 0), 0.15, 0.999), x, y);
        const warmCol = at(LM, cl(0.28 + falloff * 0.72, 0, 0.999), x, y);
        work[y * S + x] = lit > 0.04 ? mix(wallBase, warmCol, cl(lit, 0, 0.92)) : wallBase;
      }
    }
    // Warmly lit floor planks
    for (let y = 93; y <= 96; y++) {
      for (let x = 84; x <= 124; x++) {
        const d = Math.hypot(x - lx, y - ly);
        const f = Math.max(0, 1 - d / 32) * glow;
        const plank = (x % 9 === 0) ? -0.18 : 0;
        const c0 = at(WD, cl(0.68 - (y - 93) * 0.10 + plank, 0, 0.999), x, y);
        work[y * S + x] = f > 0.05 ? mix(c0, LM[3], f * 0.42) : c0;
      }
    }

    // Bookshelf in top-right room
    rect(work, 86, 75, 95, 92, (x, y) => {
      if (x === 86 || x === 95 || y === 75 || y === 81 || y === 87 || y === 92) return mix(WD[2], LM[2], glow * 0.22);
      if (y > 75 && y < 81) return ((x >> 1) & 1) ? GN[2] : RF[3];
      if (y > 81 && y < 87) return ((x >> 1) & 1) ? GL[1] : LM[2];
      return ((x >> 1) & 1) ? PK[2] : GL[2];
    });
    // Green cozy armchair
    rect(work, 111, 82, 122, 92, (x, y) => {
      const k = 0.68 - (y - 82) * 0.05 - (x - 111) * 0.02 + glow * 0.22;
      const baseC = at(GN, cl(k, 0, 0.999), x, y);
      return glow > 0.2 ? mix(baseC, LM[3], glow * 0.18) : baseC;
    });
    rect(work, 110, 86, 112, 92, GN[1]);
    rect(work, 120, 86, 122, 92, GN[0]);
    rect(work, 112, 88, 120, 89, mix(GN[3], LM[4], glow * 0.35));

    // Lamp cord & brass socket
    rect(work, lx, 64, lx + 1, 71, INK_D);
    rect(work, lx - 2, 70, lx + 3, 72, LM[1]);

    // Soft additive-feel glow halo around the hanging round lamp bulb
    if (glow > 0.12) {
      const hr = 8 + glow * 11;
      for (let y = Math.floor(ly - hr); y <= Math.ceil(ly + hr); y++) {
        for (let x = Math.floor(lx - hr); x <= Math.ceil(lx + hr); x++) {
          if (x < 84 || x > 124 || y < 64 || y > 92) continue;
          const d = Math.hypot(x - lx, y - ly);
          if (d >= hr || d <= 4.5) continue;
          const k = (1 - d / hr) * glow * 0.65;
          work[y * S + x] = mix(work[y * S + x], LM[4], k);
        }
      }
    }
    // Round hanging lamp globe
    ell(work, lx + 0.5, ly, 4.8, 4.8, (x, y, nx, ny, nz) => {
      if (glow > 0.18) {
        const k = cl(0.45 + nz * 0.45 + glow * 0.35, 0, 0.999);
        return at(LM, k, x, y);
      }
      return at(BR, cl(0.32 + nz * 0.45 - nx * 0.2 - ny * 0.2, 0, 0.999), x, y);
    });
    if (glow > 0.55) {
      work[ly * S + lx] = LM[5];
      work[(ly - 1) * S + lx] = LM[5];
    }

    // Selective warm chromatic outline
    out.set(work);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (work[i]) continue;
        if (work[i - 1] || work[i + 1] || work[i - S] || work[i + S]) {
          out[i] = y < 62 ? (x < 82 ? INK_L : INK_M) : INK_D;
        }
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dollhouse_hi;
},
function(){
const mini4wd_hi = (() => {
  // 四駆レーシングトイ 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.42);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }

  const BL = R("#0e286e", "#1846b4", "#246ee0", "#46a2ff", "#88ceff", "#d4f0ff");
  const YL = R("#7a4a08", "#ba7a10", "#eaac1c", "#ffd236", "#ffe87a", "#fffad0");
  const DK = R("#161826", "#262a3e", "#3c4460", "#5a668c", "#8c9ab8", "#ccd6ea", "#ffffff");
  const RD = R("#701220", "#b22230", "#e63c46", "#ff7c78", "#ffc8c2");
  const CY = R("#0d586e", "#168aa0", "#2cc6dc", "#7ef0f8", "#d6fcff");
  const GL = R("#1c2640", "#2e446c", "#5078a8", "#94bce4", "#e4f4ff");
  const WH = C("#ffffff"), INK_D = C("#16162a"), INK_B = C("#122658");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function rect(x0, y0, x1, y1, fn) {
    const isF = typeof fn === "function";
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      if (y < 3 || y >= S - 3) continue;
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        if (x < 3 || x >= S - 3) continue;
        const c = isF ? fn(x, y) : fn;
        if (c) grid[y * S + x] = c;
      }
    }
  }

  function drawWheel(cx, cy, r, phase, far) {
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.15) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        const ang = Math.atan2(dy, dx) + phase;
        const lit = (-dx * 0.5 - dy * 0.85) / r;
        let c;
        if (d > r * 0.72) {
          // Chunky yellow slick rubber tire with crisp rotating tread grooves
          const tread = Math.sin(ang * 10) > 0.25 ? 0.16 : -0.14;
          const rim = d > r * 0.90 ? -0.18 : 0.08;
          c = at(YL, cl((far ? 0.42 : 0.58) + lit * 0.36 + tread + rim, 0, 0.999), x, y);
        } else if (d > r * 0.62) {
          c = DK[0];
        } else if (d > r * 0.26) {
          // 5-spoke metallic alloy rim
          const spoke = Math.abs(Math.sin(ang * 2.5));
          const inSpoke = spoke < 0.34;
          const innerRim = d > r * 0.54;
          if (innerRim) c = at(DK, cl((far ? 0.4 : 0.72) + lit * 0.2, 0, 0.999), x, y);
          else if (inSpoke) c = at(DK, cl((far ? 0.48 : 0.78) + lit * 0.18, 0, 0.999), x, y);
          else c = DK[0];
        } else {
          // Center lock nut
          c = d < r * 0.12 ? (far ? DK[4] : WH) : at(DK, cl(0.55 + lit * 0.3, 0, 0.999), x, y);
        }
        grid[y * S + x] = c;
      }
    }
  }

  function drawRoller(cx, cy, r, phase, far) {
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.15) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        const lit = (-dx * 0.55 - dy * 0.8) / r;
        const ang = Math.atan2(dy, dx) + phase;
        if (d > r * 0.66) {
          const groove = Math.sin(ang * 4) > 0.2 ? 0.18 : -0.10;
          grid[y * S + x] = at(CY, cl((far ? 0.38 : 0.58) + lit * 0.32 + groove, 0, 0.999), x, y);
        } else if (d > r * 0.32) {
          grid[y * S + x] = at(DK, cl(0.52 + lit * 0.25, 0, 0.999), x, y);
        } else {
          grid[y * S + x] = d < r * 0.16 ? WH : DK[5];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * TAU * 3;
    const bounce = Math.round(Math.sin(u * TAU * 4) * 3.0);
    const by = bounce;
    const wy = Math.round(Math.sin(u * TAU * 4 - 0.5) * 1.4);

    grid.fill(0);

    // 1. Far-side wheels & corner guide rollers
    drawWheel(56, 102 + wy, 15, spin, true);
    drawWheel(119, 102 + wy, 15, spin, true);
    drawRoller(26, 91 + by, 8.5, -spin * 1.4, true);
    drawRoller(140, 96 + by, 8.5, spin * 1.4, true);

    // 2. Dark FRP chassis underbody & mounting stays
    rect(24, 92 + by, 138, 108 + by, (x, y) => {
      const v = (y - (92 + by)) / 16;
      const hole = (x % 16 > 5 && x % 16 < 11 && y > 96 + by && y < 103 + by);
      return hole ? DK[0] : at(DK, cl(0.46 - v * 0.36, 0, 0.999), x, y);
    });
    // Silver mounting bolts
    rect(34, 96 + by, 37, 99 + by, DK[5]);
    rect(128, 96 + by, 131, 99 + by, DK[5]);

    // 3. Rear tall swept racing wing spoiler + sculpted red endplates
    for (let y = 48 + by; y <= 82 + by; y++) {
      const sh = Math.round((82 + by - y) * 0.28);
      for (let x = 28 - sh; x <= 48 - sh; x++) {
        const u2 = (x - (28 - sh)) / 20;
        const v2 = (y - (48 + by)) / 34;
        grid[y * S + x] = at(BL, cl(0.62 - v2 * 0.36 + (1 - u2) * 0.16, 0, 0.999), x, y);
      }
    }
    // Main upper airfoil wing blade
    for (let y = 45 + by; y <= 55 + by; y++) {
      const v2 = (y - (45 + by)) / 10;
      for (let x = 15; x <= 47; x++) {
        const k = 0.88 - v2 * 0.58 - (x - 15) * 0.005;
        let c = at(BL, cl(k, 0, 0.999), x, y);
        if (y === 47 + by && x >= 20 && x <= 38) c = WH;
        grid[y * S + x] = c;
      }
    }
    // Wing red endplate tip
    for (let y = 43 + by; y <= 60 + by; y++) {
      for (let x = 13; x <= 19; x++) {
        if (x === 13 && (y < 46 + by || y > 57 + by)) continue;
        const v2 = (y - (43 + by)) / 17;
        grid[y * S + x] = at(RD, cl(0.84 - v2 * 0.55 - (x === 19 ? 0.22 : 0), 0, 0.999), x, y);
      }
    }

    // 4. Sleek right-facing aerodynamic vivid blue body cowl
    for (let x = 30; x <= 139; x++) {
      let yTop;
      if (x < 52) yTop = 66;
      else if (x < 75) yTop = 58 + Math.round((x - 52) * 0.06);
      else if (x < 98) yTop = 59 + Math.round((x - 75) * 0.72);
      else if (x < 126) yTop = 76 + Math.round((x - 98) * 0.36);
      else yTop = 86 + Math.round((x - 126) * 0.64);
      const yBot = 100;
      for (let y = yTop + by; y <= yBot + by; y++) {
        const h = Math.max(1, yBot - yTop);
        const v = (y - (yTop + by)) / h;
        let k = 0.88 - v * 0.72;
        if (v < 0.14) k += 0.12;
        if (x > 122 && v > 0.45) k -= 0.18;
        let c = at(BL, cl(k, 0, 0.999), x, y);

        // Sweeping white & crimson racing flame decals
        const sLine = 86 + by - (130 - x) * 0.16;
        const wave = Math.sin(x * 0.18) * 1.4;
        if (x > 46 && x < 128 && Math.abs(y - (sLine + wave)) < 2.8) {
          c = Math.abs(y - (sLine + wave)) < 1.3 ? WH : DK[5];
        } else if (x > 50 && x < 120 && y >= sLine + wave + 2.8 && y <= sLine + wave + 6.2) {
          c = at(RD, cl(0.76 - (y - (sLine + wave + 2.8)) * 0.14, 0, 0.999), x, y);
        }

        // Smoked tinted cockpit canopy glass with curved horizon sheen
        if (x >= 59 && x <= 95 && y >= yTop + by + 2 && y <= 78 + by) {
          const cx2 = (x - 59) / 36, cy2 = (y - (61 + by)) / 17;
          if (cy2 < 0.92 && cx2 + cy2 * 0.75 < 1.25 && (x > 64 || y > 63 + by)) {
            let gk = 0.25 + (1 - cy2) * 0.45 - cx2 * 0.18;
            if (Math.abs(cx2 * 0.8 + cy2 * 0.6 - 0.36) < 0.11) gk = 0.96;
            else if (Math.abs(cx2 * 0.8 + cy2 * 0.6 - 0.56) < 0.05) gk = 0.72;
            c = at(GL, cl(gk, 0, 0.999), x, y);
          }
        }
        // Bright panel seam across hood & intake slit
        if (x === 98 && y > yTop + by + 2 && y < 95 + by) c = BL[0];
        if (x > 106 && x < 118 && y >= 92 + by && y <= 95 + by) c = DK[0];
        grid[y * S + x] = c;
      }
    }
    // Crisp specular glare streaks across blue cowl hood
    for (let i = 0; i < 16; i++) {
      const gx = 99 + i, gy = 79 + by + Math.round(i * 0.42);
      grid[gy * S + gx] = WH;
      grid[(gy + 1) * S + gx] = BL[5];
    }
    for (let i = 0; i < 9; i++) grid[(69 + by) * S + (36 + i)] = WH;
    // Nose warm LED headlight pod
    rect(126, 87 + by, 134, 93 + by, (x, y) => {
      const d = Math.hypot((x - 130) / 4, (y - (90 + by)) / 3);
      if (d > 1.05) return BL[0];
      return at(YL, cl(1.0 - d * 0.35, 0, 0.999), x, y);
    });
    grid[(89 + by) * S + 131] = WH;
    grid[(89 + by) * S + 130] = WH;

    // 5. Bumper stay extensions to near-side guide rollers
    rect(16, 98 + by, 38, 103 + by, (x, y) => at(DK, y < 100 + by ? 0.72 : 0.36, x, y));
    rect(122, 100 + by, 146, 105 + by, (x, y) => at(DK, y < 102 + by ? 0.72 : 0.36, x, y));

    // 6. Near-side chunky yellow slick racing wheels
    drawWheel(48, 111 + wy, 20, spin, false);
    drawWheel(111, 111 + wy, 20, spin, false);

    // 7. Near-side front & rear anodized teal guide rollers
    drawRoller(19, 105 + by, 8.8, -spin * 1.6, false);
    drawRoller(143, 108 + by, 8.8, spin * 1.6, false);

    // 8. Crisp animated speed streaks trailing behind
    const spOff = (t % 3) * 2;
    rect(11 + spOff, 76 + by, 18 + spOff, 77 + by, (x) => x > 14 + spOff ? WH : BL[4]);
    rect(9 + (spOff ^ 2), 86 + by, 15 + (spOff ^ 2), 87 + by, (x) => x > 12 + (spOff ^ 2) ? CY[4] : CY[2]);
    rect(13 + ((t % 2) * 3), 67 + by, 19 + ((t % 2) * 3), 67 + by, BL[5]);

    // Selective chromatic silhouette outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) {
          out[i] = y < 86 ? INK_B : INK_D;
        }
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini4wd_hi;
},
function(){
const rchelicopter_hi = (() => {
  // ラジコンヘリコプター 12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.42);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }

  const RD = R("#560c1a", "#881426", "#bc1e30", "#dc2e3c", "#f25052", "#ff8e88", "#ffd4d0");
  const WT = R("#7a88a8", "#a6b2cc", "#ccd6ea", "#e8eef8", "#f6f9ff", "#ffffff");
  const GL = R("#142a56", "#224a8a", "#3e82cc", "#7cc2f4", "#c8ecff", "#f2fbff");
  const MT = R("#1e2234", "#363c56", "#586284", "#8a96b8", "#c2cde2", "#edf2fc");
  const YL = R("#945e0c", "#d89a1c", "#ffcf42", "#fff09c");
  const WH = C("#ffffff"), INK_D = C("#1c162a"), INK_R = C("#3e1222");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function rect(x0, y0, x1, y1, fn) {
    const isF = typeof fn === "function";
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      if (y < 3 || y >= S - 3) continue;
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        if (x < 3 || x >= S - 3) continue;
        const c = isF ? fn(x, y) : fn;
        if (c) grid[y * S + x] = c;
      }
    }
  }

  function seg(x0, y0, x1, y1, r, fn) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1), maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1), maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const isF = typeof fn === "function";
    for (let y = minY; y <= maxY; y++) {
      if (y < 3 || y >= S - 3) continue;
      for (let x = minX; x <= maxX; x++) {
        if (x < 3 || x >= S - 3) continue;
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const qx = x - (x0 + t * dx), qy = y - (y0 + t * dy);
        const d = Math.hypot(qx, qy);
        if (d > r) continue;
        const c = isF ? fn(x, y, t, d / r, qy / Math.max(0.5, r)) : fn;
        if (c) grid[y * S + x] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const hy = Math.round(Math.sin(u * TAU) * 8.5);
    const cy = 84 + hy;
    const cx = 94;

    grid.fill(0);

    // 1. Landing skids with curved upturned toe & mounting struts
    seg(76, cy + 20, 80, cy + 34, 2.8, (x, y, tt, dr, ny) => at(MT, cl(0.62 - dr * 0.35 - (x - 76) * 0.04, 0, 0.999), x, y));
    seg(104, cy + 20, 108, cy + 34, 2.8, (x, y, tt, dr) => at(MT, cl(0.58 - dr * 0.35, 0, 0.999), x, y));
    seg(62, cy + 35, 122, cy + 35, 3.0, (x, y, tt, dr, ny) => at(MT, cl(0.66 - ny * 0.45 - dr * 0.15, 0, 0.999), x, y));
    // Upturned front skid tip
    seg(122, cy + 35, 128, cy + 30, 2.6, (x, y, tt, dr, ny) => at(MT, cl(0.72 - ny * 0.4, 0, 0.999), x, y));
    // Endcap bolts
    rect(59, cy + 33, 62, cy + 37, MT[4]);
    rect(75, cy + 33, 82, cy + 36, MT[2]);
    rect(103, cy + 33, 110, cy + 36, MT[2]);

    // 2. Tapered tail boom extending left from fuselage
    for (let x = 22; x <= 74; x++) {
      const f = (x - 22) / 52;
      const top = cy - 2 - Math.round(f * 5.2);
      const bot = cy + 5 + Math.round(f * 1.2);
      for (let y = top; y <= bot; y++) {
        const v = (y - top) / Math.max(1, bot - top);
        const isRedBand = x >= 41 && x <= 49;
        const isDarkSeg = x < 41;
        let k = 0.88 - v * 0.72;
        if (x % 11 === 0) k -= 0.18; // rivet panel seam
        grid[y * S + x] = isRedBand ? at(RD, cl(k, 0, 0.999), x, y) : isDarkSeg ? at(MT, cl(k * 0.9, 0, 0.999), x, y) : at(WT, cl(k, 0, 0.999), x, y);
      }
    }
    // Swept vertical red tail stabilizer fin
    for (let i = 0; i <= 26; i++) {
      const y = cy - 17 + i;
      const xL = 16 + (i < 13 ? Math.round((13 - i) * 0.92) : 0);
      const xR = 30 - Math.round(i * 0.22);
      for (let x = xL; x <= xR; x++) {
        const u2 = (x - xL) / Math.max(1, xR - xL);
        let k = 0.84 - u2 * 0.34 - (i / 26) * 0.34;
        if (i < 2) k = 0.94;
        grid[y * S + x] = at(RD, cl(k, 0, 0.999), x, y);
      }
    }
    // Small red horizontal tailplane winglet
    rect(26, cy - 1, 37, cy + 3, (x, y) => at(RD, y < cy + 1 ? 0.78 : 0.32, x, y));

    // Spinning tail rotor blades (4-state fast crisp blur + yellow safety tips)
    const tp = u * TAU * 9;
    const rx = Math.cos(tp) * 12, ry = Math.sin(tp) * 12;
    seg(21 - rx, cy + 1 - ry, 21 + rx, cy + 1 + ry, 1.8, (x, y, tt) => (tt < 0.18 || tt > 0.82) ? YL[2] : WT[4]);
    seg(21 + ry * 0.9, cy + 1 - rx * 0.9, 21 - ry * 0.9, cy + 1 + rx * 0.9, 1.2, (x, y) => ((x + y) & 1) ? WT[3] : 0);
    // Tail rotor hub
    rect(19, cy - 1, 23, cy + 3, (x, y) => (x === 20 && y === cy) ? YL[3] : MT[4]);

    // 3. Coaxial main rotor mast, swashplate & stabilizer collars
    rect(82, cy - 39, 89, cy - 12, (x, y) => {
      const u2 = (x - 82) / 7;
      return at(MT, cl(0.84 - Math.abs(u2 - 0.32) * 1.15, 0, 0.999), x, y);
    });
    // Machined swashplate & collar rings
    rect(76, cy - 28, 95, cy - 23, (x, y) => at(MT, cl(0.74 - (y - (cy - 28)) * 0.12, 0, 0.999), x, y));
    rect(78, cy - 19, 93, cy - 15, (x, y) => at(MT, cl(0.70 - (y - (cy - 19)) * 0.14, 0, 0.999), x, y));

    // Upper & lower coaxial rotor blades spinning rapidly!
    const rW1 = 22 + Math.round(Math.abs(Math.cos(u * TAU * 6)) * 38);
    const rW2 = 22 + Math.round(Math.abs(Math.sin(u * TAU * 6)) * 38);
    const topY = cy - 40;
    const botY = cy - 31;

    // Motion-streak crisp dithered speed lines (clean rotor disc sheen)
    const streak1 = 56;
    for (let x = 86 - streak1; x <= 86 + streak1; x++) {
      if (Math.abs(x - 86) > rW1 && ((x + t * 4) % 7 < 3)) grid[(topY + 1) * S + x] = GL[4];
      if (Math.abs(x - 86) > rW2 && ((x - t * 4) % 7 < 3)) grid[(botY + 1) * S + x] = WT[4];
    }
    rect(86 - rW1, topY, 86 + rW1, topY + 3, (x, y) => {
      if (Math.abs(x - 86) > rW1 - 7) return at(YL, y === topY ? 0.92 : 0.45, x, y);
      return at(MT, y === topY ? 0.86 : y === topY + 3 ? 0.16 : 0.48, x, y);
    });
    rect(86 - rW2, botY, 86 + rW2, botY + 3, (x, y) => {
      if (Math.abs(x - 86) > rW2 - 7) return at(RD, y === botY ? 0.82 : 0.35, x, y);
      return at(MT, y === botY ? 0.78 : y === botY + 3 ? 0.16 : 0.42, x, y);
    });
    // Stabilizer flybar weights
    rect(83, topY - 6, 88, topY - 1, (x, y) => at(RD, cl(0.84 - (x - 83) * 0.08 - (y - (topY - 6)) * 0.12, 0, 0.999), x, y));
    grid[(topY - 5) * S + 84] = WH;

    // 4. Streamlined teardrop red-and-white fuselage canopy
    for (let dy = -21; dy <= 24; dy++) {
      for (let dx = -36; dx <= 43; dx++) {
        const rx2 = dx < 0 ? 35.5 : 42.5;
        const ry2 = dy < 0 ? 20.5 : 23.5;
        const d = (dx * dx) / (rx2 * rx2) + (dy * dy) / (ry2 * ry2);
        if (d > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const nx = dx / rx2, ny = dy / ry2;
        const light = cl(0.32 + nz * 0.42 - nx * 0.14 - ny * 0.30, 0, 1);

        let c;
        const whiteLine = 5 - dx * 0.17;
        // Diagonal red chevron accent behind canopy
        const inChevron = dx > -23 && dx < -10 && dy > -8 && dy < 16 && (dx + dy * 0.35 > -21 && dx + dy * 0.35 < -11);

        if (dy > whiteLine && !inChevron) {
          c = at(WT, cl(light * 0.95 + (dy > 14 ? -0.14 : 0.06), 0, 0.999), cx + dx, cy + dy);
        } else {
          c = at(RD, cl(light * 0.98 + (dy < -12 ? 0.12 : 0), 0, 0.999), cx + dx, cy + dy);
        }

        // Crisp dark separation pinstripe between red & white
        if (!inChevron && Math.abs(dy - whiteLine) < 0.85 && dx > -16 && dx < 38) c = RD[0];

        // Curved tinted sky-blue cockpit canopy glass on nose!
        const gD = ((dx - 2) * (dx - 2)) / 1550 + ((dy + 2.5) * (dy + 2.5)) / 310;
        if (dx >= 2 && dy >= -17 && dy <= 7 && gD < 1.0) {
          if (gD > 0.86) {
            c = MT[1];
          } else {
            let gk = 0.32 + (1 - gD) * 0.42 - (dy + 4) * 0.025;
            if (dx >= 9 && dx <= 24 && dy >= -13 && dy <= -4 && Math.abs(dx - 16 + (dy + 8) * 1.1) < 3.6) gk = 0.96;
            else if (dx >= 20 && dx <= 31 && dy >= -10 && dy <= -6) gk = 0.80;
            c = at(GL, cl(gk, 0, 0.999), cx + dx, cy + dy);
          }
        }
        // Glossy specular ridge on upper red cowling
        if (dy >= -16 && dy <= -14 && dx >= -14 && dx <= -1) c = mixC(c, WH, dy === -15 ? 0.72 : 0.38);
        // Tiny nose landing light dot
        if (dx >= 34 && dx <= 37 && dy >= 2 && dy <= 5) c = YL[3];
        grid[(cy + dy) * S + (cx + dx)] = c;
      }
    }
    // Side turbine air intake louvers & door panel seam
    rect(76, cy - 3, 86, cy + 5, (x, y) => {
      if (x === 76 || x === 86 || y === cy - 3 || y === cy + 5) return MT[0];
      return ((x - 77) % 3 === 0) ? MT[4] : MT[1];
    });

    // Selective chromatic outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) {
          out[i] = y < cy ? INK_R : INK_D;
        }
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  function mixC(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k;
    const bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
})();
return rchelicopter_hi;
},
function(){
const rcboat_hi = (() => {
  // ラジコンボート 12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.42);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }

  const YL = R("#784808", "#ba7a10", "#e6ab1e", "#ffd43c", "#ffea82", "#fffbd0");
  const DK = R("#141624", "#222638", "#363e56", "#546082", "#7c8ab0", "#b2c0da");
  const MT = R("#485470", "#7684a4", "#a8b6d4", "#dce6f6", "#f8fbff");
  const GL = R("#143666", "#22649e", "#46a2dc", "#8cd4fa", "#dcf4ff", "#ffffff");
  const RD = R("#781220", "#be2634", "#f04648", "#ff9690");
  const WH = C("#ffffff"), INK_D = C("#161528"), INK_Y = C("#4a3214");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bobY = Math.round(Math.sin(u * TAU) * 5.2);
    const tilt = Math.sin(u * TAU + 0.7) * 0.055;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const cx0 = 83, cy0 = 86 + bobY;

    grid.fill(0);
    function put(lx, ly, c) {
      const rx = lx - 83, ry = ly - 86;
      const x = Math.round(cx0 + rx * ca - ry * sa);
      const y = Math.round(cy0 + rx * sa + ry * ca);
      if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) grid[y * S + x] = c;
    }
    function stamp2(lx, ly, c) {
      put(lx, ly, c); put(lx + 1, ly, c); put(lx, ly + 1, c); put(lx + 1, ly + 1, c);
    }

    // 1. Dorsal RC antenna mast with coil spring base & red tip
    for (let i = 0; i <= 34; i++) {
      const ax = 60 - i * 0.34, ay = 64 - i;
      stamp2(ax, ay, i > 26 ? MT[4] : i < 5 ? MT[1] : MT[2]);
    }
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.0) put(48 + dx, 29 + dy, at(RD, cl(0.85 - (dx + dy) * 0.14, 0, 0.999), 48 + dx, 29 + dy));
      }
    }
    put(47, 28, WH);

    // 2. Stern rudder blade & machined silver drive shaft
    for (let y = 84; y <= 105; y++) {
      for (let x = 28; x <= 38; x++) {
        if (x < 30 && y > 99) continue;
        const u2 = (x - 28) / 10;
        put(x, y, at(MT, cl(0.68 - u2 * 0.36 - (y > 99 ? 0.18 : 0), 0, 0.999), x, y));
      }
    }
    for (let x = 22; x <= 32; x++) {
      for (let y = 89; y <= 93; y++) put(x, y, at(MT, y < 91 ? 0.85 : 0.35, x, y));
    }

    // 3. Fast-spinning 3-blade silver stern propeller + splash flick ticks
    const pa = u * TAU * 9;
    for (let b = 0; b < 3; b++) {
      const ang = pa + b * TAU / 3;
      const dx = Math.sin(ang) * 1.4, dy = Math.cos(ang) * 13.5;
      for (let s = 0; s <= 20; s++) {
        const f = s / 20;
        const bx = 22 + dx * f, by = 91 + dy * f;
        const w = 1.6 + Math.sin(f * Math.PI) * 2.4;
        for (let oy = -w; oy <= w; oy++) {
          for (let ox = -w * 0.7; ox <= w * 0.7; ox++) {
            if ((ox * ox) / (w * w * 0.5) + (oy * oy) / (w * w) <= 1) {
              put(bx + ox, by + oy, at(MT, cl(0.75 - Math.abs(Math.sin(ang)) * 0.25 - oy * 0.08, 0, 0.999), Math.round(bx), Math.round(by)));
            }
          }
        }
      }
    }
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 2.8) put(22 + dx, 91 + dy, at(MT, cl(0.88 - (dx + dy) * 0.14, 0, 0.999), 22 + dx, 91 + dy));
      }
    }
    // Animated speed flick sparks behind propeller
    const sp = t % 2;
    stamp2(13, sp ? 84 : 96, WH);
    stamp2(11, sp ? 97 : 83, GL[3]);

    // 4. Sleek yellow & black razor-sharp V-hull (right-facing!)
    for (let x = 34; x <= 148; x++) {
      let yTop, yBot;
      if (x < 62) { yTop = 67; yBot = 101; }
      else if (x < 102) {
        yTop = 67 + (x - 62) * 0.23;
        yBot = 101 - (x - 62) * 0.09;
      } else {
        const k = (x - 102) / 46;
        yTop = 76.2 + k * 9.8;
        yBot = 97.4 - k * 11.4;
      }
      if (yBot < yTop) continue;
      for (let y = Math.floor(yTop); y <= Math.ceil(yBot); y++) {
        const h = Math.max(1, yBot - yTop);
        const v = (y - yTop) / h;
        const splitY = 86 - (x - 42) * 0.085;
        let c;
        if (y >= splitY + 6.5) {
          // Deep obsidian-charcoal lower hull with subtle curved reflection
          const bv = (y - (splitY + 6.5)) / Math.max(1, yBot - (splitY + 6.5));
          c = at(DK, cl(0.54 - bv * 0.42, 0, 0.999), x, y);
        } else if (y >= splitY + 2.2) {
          // Bold crimson waterline stripe
          c = at(RD, cl(0.84 - (y - (splitY + 2.2)) * 0.12, 0, 0.999), x, y);
        } else {
          // Vivid glossy yellow upper deck & hull flank
          let k = 0.88 - v * 0.56;
          if (y < yTop + 2.2) k = 0.95;
          if (x > 122 && y < yTop + 2.5) k = 1.0;
          c = at(YL, cl(k, 0, 0.999), x, y);
          // Diagonal black racing chevron accents mid-hull
          const chev = x - (y - 67) * 0.92;
          if (chev > 56 && chev < 66 && y > 71 && y < 89) c = at(DK, cl(0.45 - v * 0.25, 0, 0.999), x, y);
          if (chev > 73 && chev < 78 && y > 73 && y < 89) c = DK[1];
        }
        // Crisp bow chine highlight
        if (Math.abs(y - yTop) < 1.3 && x > 98) c = x > 128 ? WH : YL[5];
        put(x, y, c);
      }
    }
    // Raised yellow rear engine cowling scoop + dark louver vents
    for (let x = 38; x <= 71; x++) {
      const yTop = x < 54 ? 56 + (54 - x) * 0.42 : 56 + (x - 54) * 0.34;
      for (let y = Math.floor(yTop); y <= 69; y++) {
        const v = (y - yTop) / Math.max(1, 69 - yTop);
        put(x, y, at(YL, cl(0.92 - v * 0.54, 0, 0.999), x, y));
      }
    }
    for (let i = 0; i < 4; i++) {
      for (let y = 63; y <= 66; y++) { put(44 + i * 5, y, DK[0]); put(45 + i * 5, y, DK[2]); }
    }

    // 5. Curved translucent sky-blue acrylic windshield canopy
    for (let x = 62; x <= 98; x++) {
      const yTop = 55 + (x - 62) * 0.52;
      const yBot = 74 + (x - 62) * 0.04;
      for (let y = Math.floor(yTop); y <= Math.ceil(yBot); y++) {
        const v = (y - yTop) / Math.max(1, yBot - yTop);
        if (y - yTop < 1.8 || x <= 64 || yBot - y < 1.2) {
          put(x, y, at(DK, y < yTop + 1.8 ? 0.62 : 0.22, x, y));
        } else {
          let gk = 0.72 - v * 0.42 - (x - 62) * 0.008;
          if (x >= 74 && x <= 84 && Math.abs((x - 74) * 0.9 - (y - yTop)) < 2.2) gk = 0.98;
          else if (x >= 68 && x <= 71 && y < yTop + 6) gk = 0.90;
          put(x, y, at(GL, cl(gk, 0, 0.999), x, y));
        }
      }
    }

    // Chrome stern grab rail
    for (let y = 64; y <= 73; y++) { put(34, y, MT[3]); put(35, y, MT[2]); put(36, y, MT[1]); }
    stamp2(34, 64, WH);

    // Selective chromatic outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) {
          out[i] = y < 80 ? INK_Y : INK_D;
        }
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rcboat_hi;
},
function(){
const rccontroller_hi = (() => {
  // ラジコン送信機 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.44);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k;
    const bb = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const DK = R("#141524", "#222436", "#32364c", "#464e6a", "#626c8e", "#8894b4");
  const MT = R("#384056", "#58627e", "#8490b0", "#b6c2dc", "#e2e8f6", "#ffffff");
  const RD = R("#5a0e1e", "#94182a", "#d82a3a", "#ff5f5a", "#ffb6ae", "#fff0ec");
  const BL = R("#14346c", "#225cb2", "#3e92e4", "#86c8ff");
  const GN = R("#1c6a4a", "#38b478", "#88e6b4");
  const WH = C("#ffffff"), INK = C("#11101e");

  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function rect(buf, x0, y0, x1, y1, fn) {
    const isF = typeof fn === "function";
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      if (y < 2 || y >= S - 2) continue;
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        if (x < 2 || x >= S - 2) continue;
        const c = isF ? fn(x, y) : fn;
        if (c) buf[y * S + x] = c;
      }
    }
  }
  function ell(buf, cx, cy, rx, ry, fn) {
    const isF = typeof fn === "function";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const c = isF ? fn(x, y, nx, ny, Math.sqrt(1 - d)) : fn;
        if (c) buf[y * S + x] = c;
      }
    }
  }
  function seg(buf, x0, y0, x1, y1, r, fn) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1), maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1), maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const qx = x - (x0 + t * dx), qy = y - (y0 + t * dy), d = Math.hypot(qx, qy);
        if (d > r) continue;
        const c = fn(x, y, t, d / r, (qx * -dy + qy * dx) / (Math.sqrt(L2) * r));
        if (c) buf[y * S + x] = c;
      }
    }
  }

  // --- Static Chassis, Antenna & Trim ---
  // Telescoping segmented chrome antenna extending upward
  rect(base, 75, 53, 88, 63, (x, y) => {
    const u = (x - 75) / 13;
    return at(MT, cl(0.76 - Math.abs(u - 0.34) * 1.15 - (y === 53 ? 0.16 : 0), 0, 0.999), x, y);
  });
  const segs = [[77, 42, 86, 54], [79, 30, 84, 43], [80, 18, 83, 31]];
  for (const s of segs) {
    rect(base, s[0], s[1], s[2], s[3], (x, y) => {
      const u = (x - s[0]) / Math.max(1, s[2] - s[0]);
      const collar = y === s[3] - 1 ? -0.25 : 0;
      return at(MT, cl(0.88 - Math.abs(u - 0.32) * 1.3 + collar, 0, 0.999), x, y);
    });
  }
  ell(81.5, 16.5, 4.6, 4.6, (x, y, nx, ny, nz) => at(MT, cl(0.45 + nz * 0.45 - nx * 0.25 - ny * 0.25, 0, 0.999), x, y));
  base[15 * S + 80] = WH;

  // Shoulder grip bumps / trim switches along top
  rect(base, 40, 53, 60, 62, (x, y) => at(DK, cl(0.68 - (y - 53) * 0.06, 0, 0.999), x, y));
  rect(base, 103, 53, 123, 62, (x, y) => at(DK, cl(0.62 - (y - 53) * 0.06, 0, 0.999), x, y));
  rect(base, 44, 52, 56, 54, MT[3]);
  rect(base, 107, 52, 119, 54, MT[2]);

  // Main boxy rounded charcoal ABS transmitter shell
  for (let y = 59; y <= 142; y++) {
    for (let x = 23; x <= 140; x++) {
      const qx = cl(x, 31, 132), qy = cl(y, 67, 134);
      const d = Math.hypot(x - qx, y - qy);
      if (d > 8.2) continue;
      const dEdge = Math.min(x - 23, 140 - x, y - 59, 142 - y, 8.2 - d);
      const noise = (hash(x, y) - 0.5) * 0.06;
      let k = 0.52 - (y - 59) * 0.004 - (x - 23) * 0.001 + noise;
      if (dEdge < 4) {
        if (y < 68 || x < 30) k += 0.28 * (1 - dEdge / 4);
        else k -= 0.26 * (1 - dEdge / 4);
      }
      base[y * S + x] = at(DK, cl(k, 0, 0.999), x, y);
    }
  }
  // Crisp corner specular glint
  rect(base, 29, 61, 35, 62, MT[4]);
  // Screw holes in 4 corners
  for (const [sx, sy] of [[29, 66], [134, 66], [29, 135], [134, 135]]) {
    ell(base, sx, sy, 2.2, 2.2, (x, y, nx, ny) => (Math.abs(nx) < 0.25 || Math.abs(ny) < 0.25) ? INK : MT[2]);
  }

  // Recessed brushed metallic faceplate panel
  rect(base, 32, 68, 131, 132, (x, y) => {
    if (x === 32 || y === 68) return DK[0];
    if (x === 131 || y === 132) return DK[4];
    const brush = (hash(x >> 3, y) - 0.5) * 0.05;
    let k = 0.44 + (1 - (y - 68) / 64) * 0.14 + brush;
    if (y === 69) k = 0.85;
    return at(DK, cl(k, 0, 0.999), x, y);
  });

  // Royal-blue lower accent bar & silver trim line
  rect(base, 38, 118, 125, 125, (x, y) => {
    if (y === 118) return BL[3];
    if (y === 125) return BL[0];
    return at(BL, cl(0.62 - (y - 118) * 0.06, 0, 0.999), x, y);
  });

  // Center speaker grille slots
  for (let i = 0; i < 6; i++) {
    rect(base, 67 + i * 5, 128, 69 + i * 5, 131, INK);
  }

  // Power slide toggle switch below LED
  rect(base, 76, 94, 87, 106, (x, y) => (x === 76 || y === 94 || x === 87 || y === 106) ? INK : DK[1]);
  rect(base, 78, 96, 85, 101, (x, y) => at(MT, cl(0.82 - (y - 96) * 0.10, 0, 0.999), x, y));
  rect(base, 79, 98, 84, 98, DK[2]);

  // Gimbal recessed bezel rings & cross slots + trim slider tracks
  function drawGimbalBase(gx, gy) {
    ell(base, gx, gy, 17.5, 17.5, (x, y, nx, ny) => at(MT, cl(0.62 - nx * 0.25 - ny * 0.25, 0, 0.999), x, y));
    ell(base, gx, gy, 14.5, 14.5, (x, y, nx, ny) => at(DK, cl(0.18 + nx * 0.10 + ny * 0.10, 0, 0.999), x, y));
    // Concentric guide ring texture
    ell(base, gx, gy, 11.5, 11.5, (x, y, nx, ny) => {
      const r = Math.hypot(nx, ny);
      return r > 0.88 ? DK[2] : DK[1];
    });
    // Cross recessed channel
    rect(base, gx - 10, gy - 3, gx + 10, gy + 3, INK);
    rect(base, gx - 3, gy - 10, gx + 3, gy + 10, INK);
    // Horizontal trim fader beneath gimbal
    rect(base, gx - 10, gy + 19, gx + 10, gy + 23, DK[0]);
    rect(base, gx - 3, gy + 19, gx + 3, gy + 23, (x, y) => at(MT, y === gy + 19 ? 0.92 : 0.45, x, y));
    // Vertical trim ticks
    for (let i = -3; i <= 3; i++) rect(base, gx + i * 3, gy + 17, gx + i * 3, gy + 17, DK[4]);
  }
  drawGimbalBase(52, 92);
  drawGimbalBase(111, 92);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const blink = (t % 12);
    const ledGlow = blink < 6 ? Math.max(0.25, 1 - blink * 0.12) : 0;

    // Alternating dual-stick tilt motions matching 16bit
    const lx = Math.sin(u * TAU) * 7.2;
    const ly = Math.cos(u * TAU * 2) * 3.2;
    const rx = -Math.sin(u * TAU + 1.0) * 3.6;
    const ry = Math.sin(u * TAU * 2) * 6.8;

    work.set(base);

    // Central blinking red power LED + crystal bezel & radial glow
    rect(work, 75, 74, 88, 86, DK[0]);
    ell(work, 81.5, 80, 5.2, 5.2, (x, y, nx, ny, nz) => {
      if (ledGlow > 0) return at(RD, cl(0.45 + nz * 0.45 + ledGlow * 0.28, 0, 0.999), x, y);
      return at(RD, cl(0.12 + nz * 0.22 - nx * 0.1 - ny * 0.1, 0, 0.999), x, y);
    });
    if (ledGlow > 0.15) {
      work[78 * S + 80] = WH;
      work[78 * S + 81] = WH;
      for (let y = 69; y <= 91; y++) {
        for (let x = 70; x <= 93; x++) {
          const d = Math.hypot(x - 81.5, y - 80);
          if (d <= 5.2 || d >= 11.5) continue;
          const k = (1 - (d - 5.2) / 6.3) * ledGlow * 0.55;
          work[y * S + x] = mix(work[y * S + x], RD[3], k);
        }
      }
    }

    // Battery gauge LED bars
    rect(work, 70, 109, 75, 113, GN[2]);
    rect(work, 78, 109, 83, 113, BL[3]);
    rect(work, 86, 109, 91, 113, ledGlow > 0.2 ? RD[3] : RD[0]);

    // Animated tilted metal stick shafts & glossy red dome thumb-knobs
    function drawStick(gx, gy, dx, dy) {
      const kx = gx + dx, ky = gy + dy;
      seg(work, gx, gy, kx, ky, 2.8, (x, y, tt, dr, s) => at(MT, cl(0.76 - Math.abs(s + 0.35) * 0.95, 0, 0.999), x, y));
      // Glossy metallic red dome knob with concentric grip grooves
      ell(work, kx, ky, 8.2, 8.2, INK);
      ell(work, kx, ky, 7.0, 7.0, (x, y, nx, ny, nz) => {
        const rr = Math.hypot(nx, ny);
        const ridge = (rr > 0.58 && rr < 0.72) ? -0.14 : 0;
        let k = 0.38 + nz * 0.52 - nx * 0.24 - ny * 0.30 + ridge;
        if (nx > -0.58 && nx < -0.18 && ny > -0.58 && ny < -0.18) k = 0.96;
        return at(RD, cl(k, 0, 0.999), x, y);
      });
    }
    drawStick(52, 92, lx, ly);
    drawStick(111, 92, rx, ry);

    // Outer dark chromatic silhouette outline
    out.set(work);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (work[i]) continue;
        if (work[i - 1] || work[i + 1] || work[i - S] || work[i + S]) out[i] = INK;
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rccontroller_hi;
},
function(){
const rainbowspring_hi = (() => {
  // レインボースプリング 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.42);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function lerp(a, b, k) {
    return (0xff000000 |
      (Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k) << 16) |
      (Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k) << 8) |
      Math.round((a & 255) + ((b & 255) - (a & 255)) * k)) >>> 0;
  }

  // 6 vivid glossy plastic rainbow ramps (dark -> mid -> bright -> specular)
  const RAMPS = [
    R("#4e0c1e", "#8c162e", "#d4283e", "#f4525a", "#ff9a96", "#ffe4e0"), // red
    R("#5a1c08", "#9e3810", "#e66e1e", "#ff9e3e", "#ffcf86", "#fff2d0"), // orange
    R("#5e4008", "#9e7410", "#e2b21c", "#ffdc3c", "#fff08a", "#ffffd8"), // yellow
    R("#0c4020", "#166e3a", "#26b256", "#58dc7c", "#aaf6ba", "#e2ffe6"), // green
    R("#0c2462", "#1646a8", "#2880e4", "#5eb8fc", "#aee0ff", "#e6f6ff"), // blue
    R("#2e105a", "#54229a", "#8846e2", "#bc82fa", "#e0c2ff", "#f6ebff")  // purple
  ];
  const INK = C("#1e122c");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const raw = Math.sin(u * TAU - Math.PI * 0.5) * 0.5 + 0.5;
    const stretch = raw < 0.06 ? 0 : Math.min(1.0, Math.pow(raw, 0.85));

    grid.fill(0);
    const coils = 22;
    const segs = 160;

    // Painter's pass 1: draw back half of all coils (so inner hollow reads cleanly)
    // Painter's pass 2: draw front half of all coils with crisp separation grooves & glossy specular arcs
    for (let pass = 0; pass < 2; pass++) {
      for (let k = 0; k < coils; k++) {
        const f = k / (coils - 1);
        const fRamp = f * 5.0;
        const rIdx = Math.min(4, Math.floor(fRamp));
        const rMix = fRamp - rIdx;

        // Interpolate compact cylinder <-> sweeping rainbow arch
        const cxCyl = 82;
        const cyCyl = 132 - k * 4.55;
        const thCyl = 0;

        const archAng = (f - 0.5) * Math.PI * 0.88;
        const cxArch = 82 + Math.sin(archAng) * 41.0;
        const cyArch = 104 - Math.cos(archAng) * 48.0;
        const thArch = archAng * 0.92;

        const cx = cxCyl + (cxArch - cxCyl) * stretch;
        const cy = cyCyl + (cyArch - cyCyl) * stretch;
        const th = thCyl + (thArch - thCyl) * stretch;
        const ct = Math.cos(th), st = Math.sin(th);

        const rx = 28.5 - stretch * 5.5;
        const ry = 10.5 + stretch * 4.8;
        const thick = 2.6;

        for (let i = 0; i < segs; i++) {
          const a = (i / segs) * TAU;
          const sA = Math.sin(a), cA = Math.cos(a);
          const isFront = sA >= 0;
          if ((pass === 0 && isFront) || (pass === 1 && !isFront)) continue;

          const ex = cA * rx, ey = sA * ry;
          const px0 = cx + ex * ct - ey * st;
          const py0 = cy + ex * st + ey * ct;

          // 3D ribbon shading: glossy specular band sweeps along upper-left curve
          let shade = isFront ? 0.56 + sA * 0.24 - cA * 0.22 : 0.28 + cA * 0.14;
          const spec = Math.exp(-Math.pow((cA + 0.42) * 3.0, 2)) * (isFront ? 0.44 : 0.16);
          const spec2 = Math.exp(-Math.pow((cA - 0.65) * 4.0, 2)) * (isFront ? 0.18 : 0.0);
          shade = cl(shade + spec + spec2, 0.05, 0.999);

          const ix = Math.round(px0), iy = Math.round(py0);
          const cA0 = at(RAMPS[rIdx], shade, ix, iy);
          const cA1 = at(RAMPS[rIdx + 1], shade, ix, iy);
          const col = lerp(cA0, cA1, rMix);

          // Thick flat-tape vertical cross-section for crisp stacked Slinky coils
          for (let oy = -2; oy <= 2; oy++) {
            const bandShade = oy < -1 ? 0.16 : oy > 1 ? -0.22 : 0;
            const cBand = bandShade ? lerp(col, bandShade > 0 ? C("#ffffff") : INK, Math.abs(bandShade)) : col;
            for (let ox = -1; ox <= 1; ox++) {
              if (Math.abs(ox) === 1 && Math.abs(oy) === 2) continue;
              const x = ix + ox, y = iy + oy;
              if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
              grid[y * S + x] = cBand;
            }
          }
          // Crisp dark underside groove for clean coil separation
          if (isFront && k > 0 && sA > 0.2 && iy + 3 < S - 3 && ix >= 3 && ix < S - 3) {
            grid[(iy + 3) * S + ix] = INK;
          }
        }
      }
    }

    // Selective chromatic silhouette outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = INK;
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rainbowspring_hi;
},
function(){
const diabolo_hi = (() => {
  // ディアボロ 12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.4);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }

  const RD = R("#520a18", "#881224", "#be1c2c", "#dc2e3a", "#f25658", "#ff9a96", "#ffe0dc");
  const YL = R("#7a4a0a", "#be8016", "#f2be2c", "#ffe672", "#fffbd4");
  const ST = R("#4c5670", "#7c88a8", "#b2bed8", "#e0e8f6", "#ffffff");
  const DK = R("#141522", "#24283c", "#3a405e", "#5a648a", "#8894b8");
  const WH = C("#ffffff"), INK_D = C("#1c1228"), INK_R = C("#421020");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function seg(x0, y0, x1, y1, rFn, colFn) {
    const rMax = 6;
    const minX = Math.floor(Math.min(x0, x1) - rMax), maxX = Math.ceil(Math.max(x0, x1) + rMax);
    const minY = Math.floor(Math.min(y0, y1) - rMax), maxY = Math.ceil(Math.max(y0, y1) + rMax);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = minY; y <= maxY; y++) {
      if (y < 3 || y >= S - 3) continue;
      for (let x = minX; x <= maxX; x++) {
        if (x < 3 || x >= S - 3) continue;
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const r = rFn(t);
        const qx = x - (x0 + t * dx), qy = y - (y0 + t * dy), d = Math.hypot(qx, qy);
        if (d > r) continue;
        const s = (qx * -dy + qy * dx) / (L * Math.max(0.5, r));
        grid[y * S + x] = colFn(x, y, t, s, d / r);
      }
    }
  }

  function drawStick(x0, y0, x1, y1) {
    seg(x0, y0, x1, y1,
      (t) => t < 0.34 ? 5.0 : t < 0.38 ? 4.4 : 2.9 - t * 0.6,
      (x, y, t, s) => {
        if (t < 0.34) {
          // Ergonomic ribbed matte foam grip handle
          const rib = Math.sin(t * 95) * 0.14;
          return at(DK, cl(0.68 - Math.abs(s + 0.35) * 0.72 + rib, 0, 0.999), x, y);
        }
        if (t < 0.40) {
          // Brushed silver ferrule collar
          return at(ST, cl(0.84 - Math.abs(s + 0.3) * 0.85, 0, 0.999), x, y);
        }
        if (t > 0.93) {
          // Bright metallic eyelet tip
          return at(ST, cl(0.92 - Math.abs(s) * 0.4, 0, 0.999), x, y);
        }
        // Glossy black fiberglass shaft
        return at(DK, cl(0.82 - Math.abs(s + 0.35) * 0.95, 0, 0.999), x, y);
      });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;

    let hop = 0, sag = 22, stickDip = 0;
    if (u < 0.25) {
      const k = u / 0.25;
      hop = 0; sag = 24 - Math.sin(k * Math.PI) * 6; stickDip = Math.round(Math.sin(k * Math.PI) * 4);
    } else if (u < 0.72) {
      const k = (u - 0.25) / 0.47;
      hop = Math.sin(k * Math.PI) * 38;
      sag = 4;
      stickDip = -4;
    } else {
      const k = (u - 0.72) / 0.28;
      hop = 0; sag = 22 + Math.sin(k * Math.PI) * 8; stickDip = Math.round(Math.sin(k * Math.PI) * 4);
    }

    grid.fill(0);

    // 1. Two angled black control sticks (outer bottom-left/right up toward string tips)
    const lx0 = 18, ly0 = 72 + stickDip, lx1 = 48, ly1 = 34 + stickDip;
    const rx0 = 145, ry0 = 72 + stickDip, rx1 = 115, ry1 = 34 + stickDip;
    drawStick(lx0, ly0, lx1, ly1);
    drawStick(rx0, ry0, rx1, ry1);

    // 2. Crisp braided white string connecting stick tips!
    const dcX = 82;
    const baseStringY = 104;
    const midY = baseStringY - 26 + sag;
    if (hop < 0.5) {
      seg(lx1, ly1, dcX, midY + 9, () => 1.55, (x, y, tt, s) => s < 0.15 ? WH : ST[2]);
      seg(rx1, ry1, dcX, midY + 9, () => 1.55, (x, y, tt, s) => s < 0.15 ? WH : ST[2]);
    } else {
      const steps = 100;
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const sx = (1 - f) * (1 - f) * lx1 + 2 * (1 - f) * f * dcX + f * f * rx1;
        const sy = (1 - f) * (1 - f) * ly1 + 2 * (1 - f) * f * (96 - sag) + f * f * ry1;
        const ix = Math.round(sx), iy = Math.round(sy);
        grid[iy * S + ix] = WH;
        grid[(iy + 1) * S + ix] = ST[3];
        grid[(iy + 2) * S + ix] = ST[1];
      }
    }

    // 3. Glossy red hourglass diabolo spinning rapidly!
    const dcY = baseStringY - 4 - hop;
    const spinPhase = (t % 6) / 6;
    const rot = hop > 0.5 ? Math.sin(u * TAU * 2) * 0.10 : 0;
    const cr = Math.cos(rot), sr = Math.sin(rot);

    for (let ly = -28; ly <= 28; ly++) {
      for (let lx = -38; lx <= 38; lx++) {
        const ax = Math.abs(lx);
        // Sculpted hourglass cup profile
        const halfH = ax < 6 ? 7.8 : 7.8 + Math.pow((ax - 6) / 30, 0.80) * 19.2;
        if (Math.abs(ly) > halfH) continue;
        // Slight curved cup lip endcaps
        if (ax > 34) {
          const cap = Math.sqrt(Math.max(0, 1 - Math.pow((ax - 34) / 4, 2)));
          if (Math.abs(ly) > halfH * (0.94 + cap * 0.06)) continue;
        }
        const ny = ly / halfH;
        const nz = Math.sqrt(Math.max(0, 1 - ny * ny));
        let c;
        if (ax < 6.5) {
          // Machined stainless steel axle spool & string groove
          const grv = Math.abs(lx) < 1.8 ? -0.25 : 0;
          const k = 0.42 + nz * 0.52 - ny * 0.25 + grv;
          c = at(ST, cl(k, 0, 0.999), Math.round(dcX + lx), Math.round(dcY + ly));
        } else {
          // Smooth glossy red ABS diabolo cup with curved cylindrical shading
          let k = 0.28 + nz * 0.42 - ny * 0.24;
          if (ax > 32.5) k += (lx < 0 ? 0.10 : -0.14);
          if (ax > 11 && ax < 28 && ny > -0.66 && ny < -0.34) k += 0.22; // specular sheen band
          // Inner edge ambient occlusion near center hub
          if (ax < 10) k -= (10 - ax) * 0.04;
          // Curved outer lip bevel rim
          if (Math.abs(ny) > 0.90 && ax > 30) k -= 0.18;
          c = at(RD, cl(k, 0, 0.999), Math.round(dcX + lx), Math.round(dcY + ly));

          // Animated rotating golden racing stripes!
          const b1 = -0.70 + spinPhase * 1.4;
          const b2 = b1 > 0 ? b1 - 1.4 : b1 + 1.4;
          const onStripe = ax >= 18 && ax <= 24 && (Math.abs(ny - b1) < 0.17 || Math.abs(ny - b2) < 0.17);
          if (onStripe) {
            c = at(YL, cl(0.45 + nz * 0.48 - ny * 0.2, 0, 0.999), Math.round(dcX + lx), Math.round(dcY + ly));
          }
          // Subtle inner gold pinstripe near rim
          if (ax >= 31 && ax <= 33 && Math.abs(ny - b1) < 0.26) {
            c = at(YL, cl(0.5 + nz * 0.4, 0, 0.999), Math.round(dcX + lx), Math.round(dcY + ly));
          }
          // Razor-sharp curved white specular highlight glint
          if (ax >= 12 && ax <= 29 && ny > -0.56 && ny < -0.42 && !onStripe) {
            c = ax > 15 && ax < 24 && ny > -0.52 && ny < -0.46 ? WH : RD[5];
          }
        }
        const x = Math.round(dcX + lx * cr - ly * sr);
        const y = Math.round(dcY + lx * sr + ly * cr);
        if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) grid[y * S + x] = c;
      }
    }

    // Motion flick ticks around the fast-spinning hourglass spool
    const fl = t % 2;
    const tx1 = Math.round(dcX - 42), tx2 = Math.round(dcX + 42);
    for (let k = -3; k <= 3; k++) {
      const y1 = Math.round(dcY + (fl ? -10 : 10) + k);
      const y2 = Math.round(dcY + (fl ? 10 : -10) + k);
      if (tx1 >= 3 && y1 >= 3 && y1 < S - 3) { grid[y1 * S + tx1] = WH; grid[y1 * S + tx1 + 1] = ST[3]; }
      if (tx2 < S - 3 && y2 >= 3 && y2 < S - 3) { grid[y2 * S + tx2] = WH; grid[y2 * S + tx2 - 1] = ST[3]; }
    }

    // Selective chromatic outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) {
          out[i] = (x > 40 && x < 124 && y > dcY - 30) ? INK_R : INK_D;
        }
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return diabolo_hi;
},
function(){
const fidgetspinner_hi = (() => {
  // ハンドスピナー 12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.40);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }

  const BL = R("#0d225c", "#163e9e", "#2264ce", "#3c92f2", "#7cc6ff", "#c8ecff", "#ffffff");
  const ST = R("#22283c", "#424c6a", "#6e7c9e", "#a2b0ce", "#d4def0", "#f4f8ff", "#ffffff");
  const CY = R("#146e8c", "#2ab4dc", "#98ebff");
  const WH = C("#ffffff"), INK = C("#131830");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const baseAng = u * TAU;
    const glintAng = u * TAU * 3;
    const cx = 81.5, cy = 81.5;
    const lobeDist = 40.5;
    const lobeR = 25.2;
    const hubR = 27.0;

    const lx = [0, 0, 0], ly = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const a = baseAng + k * (TAU / 3);
      lx[k] = cx + Math.cos(a) * lobeDist;
      ly[k] = cy + Math.sin(a) * lobeDist;
    }

    grid.fill(0);

    for (let y = 13; y < S - 13; y++) {
      const dy0 = y - cy;
      const dy02 = dy0 * dy0;
      const row = y * S;
      for (let x = 13; x < S - 13; x++) {
        const dx0 = x - cx;
        const hd2 = dx0 * dx0 + dy02;
        if (hd2 > 4624) continue;
        const hd = Math.sqrt(hd2);
        const dHub = hd - hubR;
        let dMinLobe = 999, nearK = 0, ndx = 0, ndy = 0;
        for (let k = 0; k < 3; k++) {
          const pxk = x - lx[k], pyk = y - ly[k];
          const d = Math.sqrt(pxk * pxk + pyk * pyk) - lobeR;
          if (d < dMinLobe) { dMinLobe = d; nearK = k; ndx = pxk; ndy = pyk; }
        }
        const kS = 14.0;
        const diff = dHub - dMinLobe;
        const h = diff < 0 ? (kS + diff) : (kS - diff);
        const hs = h > 0 ? h * h * 0.01785714 : 0;
        const minD = (dHub < dMinLobe ? dHub : dMinLobe) - hs;
        if (minD > 0) continue;

        let c;
        const ld = dMinLobe + lobeR;
        if (ld < 18.2) {
          const bLit = (-ndx * 0.55 - ndy * 0.8) * 0.0625;
          if (ld < 6.4) {
            c = INK;
          } else if (ld < 7.6) {
            c = ST[2];
          } else if (ld < 12.6) {
            const ba = Math.atan2(ndy, ndx) - glintAng * 0.5;
            const ball = Math.cos(ba * 7);
            if (ball > 0.15) {
              const tB = (ld - 10.1) * 0.3846;
              const sph = tB * tB < 1 ? Math.sqrt(1 - tB * tB) : 0;
              c = at(ST, cl(0.45 + sph * 0.42 + bLit * 0.22, 0, 0.999), x, y);
            } else {
              c = ST[0];
            }
          } else if (ld < 16.0) {
            c = at(ST, cl(0.60 + bLit * 0.34, 0, 0.999), x, y);
          } else {
            c = at(BL, cl(0.24 + bLit * 0.24, 0, 0.999), x, y);
          }
        } else if (hd < 19.6) {
          const lit = (-dx0 * 0.6 - dy0 * 0.75) * 0.051;
          if (hd >= 17.0) {
            c = BL[0];
          } else if (hd >= 13.8) {
            c = at(ST, cl(0.58 + lit * 0.34, 0, 0.999), x, y);
          } else if (hd >= 11.4) {
            c = at(ST, cl(0.38 + lit * 0.28, 0, 0.999), x, y);
          } else {
            const nz = Math.sqrt(Math.max(0, 1 - hd2 * 0.00769));
            let k = 0.48 + nz * 0.34 + lit * 0.28 + Math.sin(hd * 1.45) * 0.05;
            if (dx0 < -1.5 && dy0 < -1.5 && hd < 7.0) k = 0.96;
            c = at(ST, cl(k, 0, 0.999), x, y);
          }
        } else {
          const angPix = Math.atan2(dy0, dx0);
          const topLight = (-dx0 * 0.55 - dy0 * 0.78) * 0.0161;
          const dg = Math.cos(angPix - glintAng);
          const dg2 = Math.cos(angPix - glintAng + Math.PI);
          let v = 0.46 + topLight * 0.28 + Math.sin(hd * 0.85) * 0.04;
          if (minD > -3.8) {
            v = 0.52 + topLight * 0.36;
            if (dg > 0.70 || dg2 > 0.92) v = 0.96;
            else if (dg > 0.36 || dg2 > 0.76) v += 0.28;
          } else if (minD > -7.2) {
            v = 0.38 + topLight * 0.24 + Math.sin(hd * 0.85) * 0.04;
            if (dg > 0.84) v = 0.90;
            else if (dg > 0.58) v += 0.22;
          } else if (dg > 0.88) {
            v += 0.28;
          }
          c = at(BL, cl(v, 0, 0.999), x, y);
        }
        grid[row + x] = c;
      }
    }

    // Crisp chasing motion-blur arcs outside each rotating lobe
    for (let k = 0; k < 3; k++) {
      const a0 = baseAng + k * (TAU / 3) - 0.52;
      for (let s = 0; s < 16; s++) {
        const a = a0 - s * 0.042;
        const rArc = 69.5;
        const x = Math.round(cx + Math.cos(a) * rArc);
        const y = Math.round(cy + Math.sin(a) * rArc);
        const col = s < 5 ? WH : s < 10 ? CY[2] : CY[1];
        if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) {
          grid[y * S + x] = col;
          if (s < 10) grid[y * S + (x + (Math.cos(a) > 0 ? -1 : 1))] = col;
        }
      }
    }

    // Selective dark chromatic outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = INK;
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fidgetspinner_hi;
},
function(){
const bubblepoptoy_hi = (() => {
  // ぷちぷちシリコン玩具 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.44);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // 5 vivid soft-touch silicone rainbow bands (deep shadow -> mid -> lit -> highlight)
  const RAMPS = [
    R("#5a0e20", "#9c1e34", "#de3648", "#f6626c", "#ffa2a6", "#ffdede"), // red
    R("#62200a", "#aa4416", "#ea7a22", "#ffa444", "#ffcd8c", "#fff0d6"), // orange
    R("#644408", "#aa7a14", "#ecc222", "#ffdf48", "#fff08e", "#ffffd8"), // yellow
    R("#0c4824", "#187640", "#2ebe60", "#64dc84", "#aef4be", "#e2ffe8"), // green
    R("#0e2864", "#184ea8", "#2c8ae6", "#64bcfe", "#b2e2ff", "#e8f6ff")  // blue
  ];
  const INK = C("#1e162e");
  const rowCounts = [3, 4, 5, 4, 3];
  const cx = 81.5, cy = 79.5;
  const rx = 64.0, ry = 57.5;

  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  // --- Pre-render soft-touch rainbow silicone disc body & static thickness lip ---
  for (let y = 18; y <= 152; y++) {
    for (let x = 14; x <= 150; x++) {
      // 3/4 underside thickness lip
      const dBot = ((x - cx) * (x - cx)) / (rx * rx) + ((y - (cy + 8.5)) * (y - (cy + 8.5))) / (ry * ry);
      if (dBot <= 1.0 && y > cy) {
        const band = cl(Math.floor(((y - 24) / 114) * 5), 0, 4);
        const lit = 0.24 - ((x - cx) / rx) * 0.10;
        base[y * S + x] = at(RAMPS[band], cl(lit, 0, 0.999), x, y);
      }
      // Top circular rainbow silicone disc
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const bandPos = ((y - 22) / 115) * 5;
      const band = cl(Math.floor(bandPos), 0, 4);
      const frac = bandPos - Math.floor(bandPos);
      const micro = (hash(x, y) - 0.5) * 0.04;
      let k;
      if (d > 0.78) {
        // Raised rounded outer silicone bumper rim!
        const tRim = (Math.sqrt(d) - Math.sqrt(0.78)) / (1 - Math.sqrt(0.78));
        const bump = Math.sin(tRim * Math.PI);
        const topLeft = -nx * 0.5 - ny * 0.85;
        k = 0.42 + bump * 0.24 + topLeft * 0.26 + micro;
        if (topLeft > 0.45 && tRim > 0.35 && tRim < 0.65) k += 0.20;
      } else {
        // Flat inner satin silicone surface with crisp divider grooves
        const seam = frac < 0.06 || frac > 0.94;
        k = seam ? 0.20 : (0.50 - nx * 0.08 - ny * 0.10 + micro);
        if (frac >= 0.06 && frac < 0.12) k += 0.12;
        if (frac > 0.88 && frac <= 0.94) k -= 0.14;
        // Subtle recessed inner moat around bumper wall
        if (d > 0.72) k -= 0.16;
      }
      base[y * S + x] = at(RAMPS[band], cl(k, 0, 0.999), x, y);
    }
  }

  function drawBubble(buf, bx, by, band, pop) {
    const r = 9.3;
    const ramp = RAMPS[band];
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const dist = Math.hypot(dx, dy);
        if (dist > r + 1.2) continue;
        const gx = Math.round(bx + dx), gy = Math.round(by + dy);
        const nx = dx / r, ny = dy / r;
        if (dist > r - 0.1) {
          // Outer molded silicone ring crease
          buf[gy * S + gx] = ramp[0];
          continue;
        }
        const nz = Math.sqrt(Math.max(0, 1 - (dist * dist) / (r * r)));
        // Blend surface normal from convex (+nz) through flat (0) to concave (-nz)!
        const curve = 1 - pop * 2.0; // +1 convex, 0 flat, -1 concave
        const lit = 0.46 + curve * (-nx * 0.36 - ny * 0.42) + nz * 0.22 * Math.abs(curve);
        let k = lit;
        if (curve > 0.25) {
          // Plump convex dome glossy highlight spot
          const specD = Math.hypot(nx + 0.34, ny + 0.36);
          if (specD < 0.28) k = 0.96;
          else if (specD < 0.44) k += 0.22;
          if (dist > r - 1.4 && (nx + ny) > 0.2) k -= 0.22;
        } else if (curve < -0.25) {
          // Recessed concave dimple: deep shadow upper-left, bounce light lower-right
          if (dist > r - 1.6) k -= 0.18;
          if (nx + ny > 0.55 && dist > r * 0.45) k += 0.28;
          if (nx + ny < -0.35 && dist < r * 0.65) k -= 0.20;
        }
        buf[gy * S + gx] = at(ramp, cl(k, 0, 0.999), gx, gy);
      }
    }
  }

  // Stamp the 4 static rows directly onto base (row 0, 1, 3, 4)
  const spacing = 21.0;
  for (let r = 0; r < 5; r++) {
    if (r === 2) continue;
    const cnt = rowCounts[r];
    const by = 33.5 + r * 23.0;
    for (let k = 0; k < cnt; k++) {
      const bx = cx + (k - (cnt - 1) * 0.5) * spacing;
      drawBubble(base, bx, by, r, 0);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    work.set(base);

    // Sequential pop wave across the 5 center yellow bubbles (left to right, then spring back!)
    const cnt = rowCounts[2];
    const by = 33.5 + 2 * 23.0;
    for (let k = 0; k < cnt; k++) {
      const start = k * 4;
      const d = (t - start + N) % N;
      let pop = 0;
      if (d < 4) pop = (d + 1) / 4;
      else if (d < 20) pop = 1.0;
      else if (d < 25) pop = 1.0 - (d - 20) / 5;
      const bx = cx + (k - (cnt - 1) * 0.5) * spacing;
      drawBubble(work, bx, by, 2, pop);
    }

    // Selective dark chromatic outline
    out.set(work);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (work[i]) continue;
        if (work[i - 1] || work[i + 1] || work[i - S] || work[i + S]) out[i] = INK;
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bubblepoptoy_hi;
}
]);
