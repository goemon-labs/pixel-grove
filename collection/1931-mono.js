window.pixelBatch("1931-mono",[
function(){
const liver_mono = (() => {
  // 肝臓　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Precompute liver organ sprite (128x96) matching broad right lobe (viewer-left) & slender left lobe (viewer-right)!
  const lw = 128, lh = 98;
  const organ = new Uint8Array(lw * lh);
  for (let y = 2; y < lh - 2; y++) {
    for (let x = 2; x < lw - 2; x++) {
      // Upper rounded dome silhouette spanning x=4..124
      if (x < 4 || x > 124) continue;
      const u = (x - 4) / 120;
      const topY = 20 - Math.sin(Math.pow(u, 0.72) * Math.PI) * 14 + (u > 0.62 ? (u - 0.62) * 28 : 0);
      // Lower diagonal wedge silhouette: plump deep left-side (viewer-left = right lobe), tapering thin up to right tip!
      const botY = 92 - Math.pow(u, 1.15) * 64 + Math.sin(u * Math.PI * 1.6) * 4;
      if (y < topY || y > botY) continue;
      const isEdge = y < topY + 3.0 || y > botY - 3.0 || u < 0.025 || u > 0.975;
      if (isEdge) { organ[y * lw + x] = 2; continue; }

      const b = bayer[y & 3][x & 3];
      // Crisp bright white falciform ligament stripe dividing right & left lobes!
      const ligX = 76 - (y - 16) * 0.14;
      if (Math.abs(x - ligX) < 3.6 && y > topY + 2 && y < botY - 4) {
        organ[y * lw + x] = Math.abs(x - ligX) > 2.4 ? 2 : 1;
        continue;
      }

      // Rich reddish-brown glossy liver halftone with smooth curved highlight!
      const v = (y - topY) / Math.max(8, botY - topY);
      let den = 8.4 + u * 2.2 + v * 3.8;
      if (Math.hypot((x - 34) / 20, (y - 26) / 11) < 1.0) den = 0.0; // crisp specular highlight patch!
      else if (Math.hypot((x - 42) / 28, (y - 34) / 18) < 1.0) den = 4.2;
      if (v > 0.80 && u < 0.65) den = 5.4; // subtle reflected lower belly edge!
      organ[y * lw + x] = b < den ? 2 : 1;
    }
  }

  // Precompute small tucked green pear-shaped gallbladder poking out underneath!
  const gw = 32, gh = 38;
  const bile = new Uint8Array(gw * gh);
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      const r = 8 + (y / gh) * 7.5;
      const d = Math.hypot((x - 16) / r, (y - 20) / 17);
      if (d > 1.02) continue;
      if (d > 0.82) { bile[y * gw + x] = 2; continue; }
      const b = bayer[y & 3][x & 3];
      let den = 3.2 + ((x - 16) / r) * 4.0 + ((y - 20) / 17) * 2.4;
      if (x < 15 && y < 22) den = 0.2;
      bile[y * gw + x] = b < den ? 2 : 1;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 54;
    const breath = (1 - Math.cos(t * Math.PI / 27)) / 2;
    const drop = Math.round(5.5 * breath);

    // 1. Small bright gallbladder tucked beneath liver
    const gx = 52 - Math.round(breath * 2);
    const gy = 82 + drop + Math.round(breath * 2);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const v = bile[j * gw + i];
      if (v) data[(gy + j) * size + (gx + i)] = v === 2 ? BLACK : WHITE;
    }

    // 2. Main liver breathing softly & flexing down along bottom edge!
    const sy = 1 + 0.055 * breath;
    const drawH = Math.round(lh * sy);
    const ox = 14, oy = 26 + Math.round(drop * 0.5);
    for (let j = 0; j < drawH; j++) {
      const py = oy + j;
      if (py < 2 || py >= size - 2) continue;
      const srcY = Math.round(j * (lh - 1) / Math.max(1, drawH - 1));
      for (let i = 0; i < lw; i++) {
        const v = organ[srcY * lw + i];
        if (v) data[py * size + (ox + i)] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return liver_mono;
},
function(){
const kidneys_mono = (() => {
  // 腎臓　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Build crisp bean-shaped kidney sprite! (side: -1 left, +1 right)
  function makeKidney(side) {
    const kw = 52, kh = 84;
    const buf = new Uint8Array(kw * kh);
    for (let y = 2; y < kh - 2; y++) {
      const ny = (y - 42) / 38;
      for (let x = 2; x < kw - 2; x++) {
        const nx = (x - 26) / 22;
        // Indent inward edge facing central hilum to form plump classic bean shape!
        const inward = nx * (-side); // +1 toward center
        const indent = inward > 0 ? Math.exp(-(ny * ny) * 3.8) * 0.44 : 0;
        const d = Math.hypot(nx + side * indent * 0.55, ny) - (1.0 - indent * 0.42);
        if (d > 0.02) continue;
        if (d > -0.14) { buf[y * kw + x] = 2; continue; }
        const b = bayer[y & 3][x & 3];
        let den = 8.4 + nx * 3.4 + ny * 2.8;
        // Bright curved top highlight on plump outer lobe!
        const sx = side < 0 ? -0.25 : -0.18;
        if (Math.hypot((nx - sx) / 0.28, (ny + 0.36) / 0.24) < 1.0) den = 0.0;
        else if (Math.hypot((nx - sx) / 0.44, (ny + 0.30) / 0.38) < 1.0) den = 3.8;
        if (d > -0.26 && ny > 0.35 && inward < 0.2) den = Math.min(den, 4.4);
        buf[y * kw + x] = b < den ? 2 : 1;
      }
    }
    return { buf, kw, kh };
  }

  const leftBean = makeKidney(-1);
  const rightBean = makeKidney(1);

  // Precompute central branching blood vessels (red arteries, blue veins) & pale yellow ureters!
  const vw = 80, vh = 114;
  const vessels = new Uint8Array(vw * vh);
  for (let y = 0; y < vh; y++) {
    for (let x = 0; x < vw; x++) {
      const lx = x - 40;
      const ax = Math.abs(lx);
      const b = bayer[y & 3][x & 3];

      // Upper central red artery fork curving into kidneys (y: 4..42)
      if (y >= 4 && y <= 42) {
        const trunk = ax >= 2 && ax <= 8 && y <= 24;
        const branch = y >= 18 && y <= 34 && Math.abs(y - (22 + (ax - 5) * 0.45)) < 4.5 && ax >= 5 && ax <= 36;
        if (trunk || branch) {
          vessels[y * vw + x] = (ax === 2 || ax === 8 || y < 6 || (branch && Math.abs(y - (22 + (ax - 5) * 0.45)) > 2.6)) ? 2 : (b < 7.2 ? 2 : 1);
          continue;
        }
      }
      // Mid dark blue renal vein fork below artery (y: 28..56)
      if (y >= 28 && y <= 56 && ax <= 34 && Math.abs(y - (42 - (ax - 4) * 0.25)) < 5.0) {
        vessels[y * vw + x] = Math.abs(y - (42 - (ax - 4) * 0.25)) > 3.0 ? 2 : (b < 11.0 ? 2 : 1);
        continue;
      }
      // Pair of slender pale cream ureters descending down below! (y: 42..108)
      if (y >= 42 && y <= 108) {
        const u = (y - 42) / 66;
        const ux = 26 - Math.pow(u, 0.55) * 14;
        const dU = Math.abs(ax - ux);
        if (dU <= 4.6) {
          vessels[y * vw + x] = (dU > 2.6 || y > 106) ? 2 : (b < 1.8 ? 2 : 1);
        }
      }
    }
  }

  function blitStretch(spr, cx, cy, sx, sy) {
    const dw = Math.round(spr.kw * sx);
    const dh = Math.round(spr.kh * sy);
    const ox = Math.round(cx - dw / 2);
    const oy = Math.round(cy - dh / 2);
    for (let j = 0; j < dh; j++) {
      const py = oy + j;
      if (py < 2 || py >= size - 2) continue;
      const srcY = Math.round(j * (spr.kh - 1) / Math.max(1, dh - 1));
      for (let i = 0; i < dw; i++) {
        const px = ox + i;
        if (px < 2 || px >= size - 2) continue;
        const srcX = Math.round(i * (spr.kw - 1) / Math.max(1, dw - 1));
        const v = spr.buf[srcY * spr.kw + srcX];
        if (v) data[py * size + px] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const beat = pulse(t, 5, 12, 14, 20) + 0.65 * pulse(t, 19, 23, 25, 31);

    // 1. Pulsing central arteries, veins & ureters
    blitStretch({ buf: vessels, kw: vw, kh: vh }, 78, 81, 1, 1 + 0.055 * beat);
    // 2. Plump left & right kidney beans swelling subtly in sync with heartbeat!
    blitStretch(leftBean, 44, 62, 1 + 0.08 * beat, 1 + 0.06 * beat);
    blitStretch(rightBean, 112, 62, 1 + 0.08 * beat, 1 + 0.06 * beat);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kidneys_mono;
},
function(){
const nose_mono = (() => {
  // 鼻　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Right-facing sculptural human nose profile! (bridge curving to plump nose tip & flaring nostril wing!)
  const bw = 110, bh = 128;
  const bridge = new Uint8Array(bw * bh);
  for (let y = 4; y < bh - 4; y++) {
    const v = (y - 4) / (bh - 8);
    // Graceful right-facing nose bridge profile curve
    let rightEdge = 36 + v * 58 + Math.sin(v * Math.PI * 0.8) * 14;
    if (v > 0.72) {
      // Rounded tucked underside beneath nose tip!
      const u = (v - 0.72) / 0.28;
      rightEdge -= u * u * 54;
    }
    const leftEdge = 16 + Math.pow(Math.abs(v - 0.52), 1.8) * 28;
    for (let x = 4; x < bw - 4; x++) {
      if (x < leftEdge || x > rightEdge) continue;
      const b = bayer[y & 3][x & 3];
      const edgeR = rightEdge - x;
      const edgeL = x - leftEdge;
      // Solid outline along profile contour, softer fade edge on face attachment side
      if (edgeR < 3.2 || y > bh - 8 || y < 8 || edgeL < 2.8) {
        bridge[y * bw + x] = 2; continue;
      }
      const u = (x - leftEdge) / Math.max(1, rightEdge - leftEdge);
      // Warm sculpted nose skin halftone shading!
      let den = 2.4 + (1 - u) * 3.8 + (v > 0.65 ? (v - 0.65) * 14 : 0);
      // Crisp bright bridge highlight stripe running down toward tip!
      if (u > 0.62 && u < 0.88 && v < 0.72) den = 0.0;
      if (Math.hypot((x - 86) / 14, (y - 84) / 11) < 1.0) den = 0.0; // glossy nose tip!
      // Soft dark underside shadow below nose tip
      if (v > 0.80) den = Math.max(den, 9.2);
      bridge[y * bw + x] = b < den ? 2 : 1;
    }
  }

  // Plump rounded flaring nostril wing + dark curved nostril opening!
  const ww = 66, wh = 52;
  const wing = new Uint8Array(ww * wh);
  for (let y = 2; y < wh - 2; y++) {
    for (let x = 2; x < ww - 2; x++) {
      const d = Math.hypot((x - 32) / 28, (y - 24) / 20);
      if (d > 1.02) continue;
      if (d > 0.86) { wing[y * ww + x] = 2; continue; }
      // Dark curved nostril hole tucked inside lower front half!
      const dHole = Math.hypot((x - 38) / 14, (y - 31) / 8.5);
      if (dHole <= 1.0) {
        wing[y * ww + x] = 2;
        continue;
      }
      const b = bayer[y & 3][x & 3];
      let den = 2.2 + ((y - 10) / 36) * 5.0 + ((32 - x) / 30) * 2.2;
      if (y < 20 && x > 18 && x < 44) den = 0.0; // bright rounded nostril wing crest!
      wing[y * ww + x] = b < den ? 2 : 1;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 42;
    const inhale = pulse(t, 3, 11, 14, 19) + pulse(t, 20, 25, 27, 34);

    // 1. Nose bridge slightly elongating/breathing
    const bH = Math.round(bh * (1 - 0.03 * inhale));
    const bx = 26, by = 16;
    for (let j = 0; j < bH; j++) {
      const srcY = Math.round(j * (bh - 1) / Math.max(1, bH - 1));
      for (let i = 0; i < bw; i++) {
        const v = bridge[srcY * bw + i];
        if (v) data[(by + j) * size + (bx + i)] = v === 2 ? BLACK : WHITE;
      }
    }

    // 2. Plump nostril wing flaring outward twice like taking two breaths!
    const sx = 1 + 0.14 * inhale;
    const sy = 1 + 0.10 * inhale;
    const dw = Math.round(ww * sx), dh = Math.round(wh * sy);
    const wx = Math.round(62 - dw / 2);
    const wy = Math.round(100 - dh / 2 - 2.5 * inhale);
    for (let j = 0; j < dh; j++) {
      const py = wy + j;
      if (py < 2 || py >= size - 2) continue;
      const srcY = Math.round(j * (wh - 1) / Math.max(1, dh - 1));
      for (let i = 0; i < dw; i++) {
        const px = wx + i;
        if (px < 2 || px >= size - 2) continue;
        const srcX = Math.round(i * (ww - 1) / Math.max(1, dw - 1));
        const v = wing[srcY * ww + srcX];
        if (v) data[py * size + px] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return nose_mono;
},
function(){
const lips_mono = (() => {
  // 唇　12fps・46コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const P = 46;

  // Pre-allocated 1D column profile arrays (computed ONCE per frame per column x -> blazing fast!)
  const colUO = new Float32Array(size);
  const colUI = new Float32Array(size);
  const colLI = new Float32Array(size);
  const colLO = new Float32Array(size);
  const colU = new Float32Array(size);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(t, start, peak, release, end) {
    return clamp(Math.min((t - start) / (peak - start), (end - t) / (end - release)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const purse = pulse(t, 0, 7, 9, 15);
    const speak = pulse(t, 12, 20, 23, 34);
    const wScale = 1 - 0.22 * purse - 0.06 * speak;
    const halfW = 62 * wScale;
    const cx = 78;
    const cy = 77;
    const openAmt = speak * 12.5;
    const purseLift = purse * 2.4;

    data.fill(0);

    const xMin = Math.max(10, Math.ceil(cx - halfW));
    const xMax = Math.min(size - 11, Math.floor(cx + halfW));

    // Precompute vertical lip boundary curves once per column x
    let gYMin = size, gYMax = 0;
    for (let x = xMin; x <= xMax; x++) {
      const dx = x - cx;
      const u = Math.abs(dx) / halfW;
      colU[x] = u;
      const u2 = u * u;
      const corner = Math.sqrt(Math.max(0, 1 - u2));
      const c1 = corner;

      // Center smile line curving gently downward then lifting at corners
      const centerLine = cy + 2.0 - 3.6 * (u * corner + u2 * 0.5) + 2.4 * u2 * u2 - (1 - u) * 1.4;
      const openCurve = openAmt * corner * (1 - u2 * 0.55);

      // Lush Cupid's bow upper lip peaks
      const dipArg = u / 0.16;
      const pkArg = (u - 0.29) / 0.23;
      const bowDip = Math.exp(-dipArg * dipArg) * (6.0 + purse * 1.4);
      const peakLift = Math.exp(-pkArg * pkArg) * (15.5 + purse * 3.0);
      const shoulder = Math.sqrt(c1) * c1 * (16.5 + purse * 4.0);
      const uo = centerLine - openCurve - shoulder - peakLift + bowDip - purseLift * c1 * 0.4;

      const tubArg = u / 0.15;
      const tubercle = Math.exp(-tubArg * tubArg) * 3.2;
      const ui = centerLine - openCurve * 0.90 + tubercle * (1 - speak * 0.72);

      // Full glossy rounded lower lip
      const lowerFull = Math.sqrt(c1) * c1 * 0.55 * (44.0 + purse * 5.0) + c1 * 12.5;
      const lo = centerLine + openCurve * 0.94 + lowerFull + purseLift * 0.45 * c1;
      const li = centerLine + openCurve * 0.97 + (1 - u) * 0.5;

      colUO[x] = uo;
      colUI[x] = ui;
      colLI[x] = li;
      colLO[x] = lo;
      if (uo < gYMin) gYMin = uo;
      if (lo > gYMax) gYMax = lo;
    }

    const yStart = Math.max(12, Math.floor(gYMin));
    const yEnd = Math.min(size - 13, Math.ceil(gYMax));

    // Precompute specular ellipse parameters
    const hlLX = cx - 18 * wScale;
    const hlRX = cx + 17 * wScale;
    const sp1X = cx - 13 * wScale;
    const sp2X = cx + 6 * wScale;
    const sp3X = cx - 30 * wScale;
    const invW = 1 / wScale;

    for (let x = xMin; x <= xMax; x++) {
      const dx = x - cx;
      const u = colU[x];
      const uo = colUO[x];
      const ui = colUI[x];
      const li = colLI[x];
      const lo = colLO[x];
      const sideDist = (1 - u) * halfW;
      const tipStroke = u > 0.86 ? 2.2 : 3.0;
      const uSpan = Math.max(2, ui - uo);
      const lSpan = Math.max(2, lo - li);
      const invUSpan = 1 / uSpan;
      const invLSpan = 1 / lSpan;
      const pleatX = Math.sin(dx * (0.38 + purse * 0.10));
      const upperCreaseX = Math.sin(dx * (0.44 + purse * 0.12));

      const xTop = Math.max(yStart, Math.ceil(uo));
      const xBot = Math.min(yEnd, Math.floor(lo));

      for (let y = xTop; y <= xBot; y++) {
        const bVal = bayer[y & 3][x & 3];
        const idx = y * size + x;

        if (y <= ui) {
          // Upper lip
          const distOut = y - uo;
          const distIn = ui - y;
          if (distOut < tipStroke || sideDist < 3.0) {
            data[idx] = BLACK;
            continue;
          }
          if (distIn < (speak > 0.05 ? 2.1 : 2.8)) {
            data[idx] = BLACK;
            continue;
          }
          const v = (y - uo) * invUSpan;
          let dens = 6.2 + (1 - v) * 2.0 + v * 2.0 + u * 2.6;
          if (upperCreaseX > 0.68 && v > 0.24 && v < 0.84 && u < 0.78) dens += 2.2;
          // Crisp Cupid's bow ridge highlights
          const lxH = (x - hlLX) * invW * 0.105;
          const lyH = (v - 0.38) * 4.2;
          const rxH = (x - hlRX) * invW * 0.14;
          const ryH = (v - 0.42) * 5.0;
          if (lxH * lxH + lyH * lyH < 0.78 || rxH * rxH + ryH * ryH < 0.58) {
            dens = 0.0;
          } else if (distOut < tipStroke + 2.6 && u < 0.54) {
            dens -= 3.2;
          }
          if (distIn < 5.0) dens += (5.0 - distIn) * 0.85;
          if (u > 0.74) dens += (u - 0.74) * 14;
          data[idx] = bVal < dens ? BLACK : WHITE;
        } else if (y >= li) {
          // Lower plump glossy lip
          const distOut = lo - y;
          const distIn = y - li;
          if (distOut < 3.2 || sideDist < 3.0) {
            data[idx] = BLACK;
            continue;
          }
          if (distIn < (speak > 0.05 ? 2.0 : 2.5)) {
            data[idx] = BLACK;
            continue;
          }
          const v = (y - li) * invLSpan;
          const vv = Math.max(0, v - 0.32);
          let dens = 2.6 + vv * vv * 16.5 + u * 2.8;
          if (distIn < 4.8 && speak < 0.25) dens += (4.8 - distIn) * 0.55;
          // Subtle curved bounce rim right above lower ink line
          if (distOut >= 3.2 && distOut < 5.5 && u < 0.66) dens = Math.min(dens, 2.0);
          // Fine soft lip pleats
          if (pleatX > 0.75 && v > 0.22 && v < 0.76 && u < 0.74) dens += 2.0;
          // Lush glossy white oval specular highlights on plump lower lip center-left!
          const s1x = (x - sp1X) * invW * 0.068;
          const s1y = (v - 0.40) * 5.2;
          const s2x = (x - sp2X) * invW * 0.14;
          const s2y = (v - 0.46) * 7.0;
          const s3x = (x - sp3X) * invW * 0.20;
          const s3y = (v - 0.35) * 8.5;
          if (s1x * s1x + s1y * s1y < 0.78 || s2x * s2x + s2y * s2y < 0.62 || s3x * s3x + s3y * s3y < 0.55) {
            dens = 0.0;
          }
          if (u > 0.76) dens += (u - 0.76) * 14;
          data[idx] = bVal < dens ? BLACK : WHITE;
        } else if (speak > 0.04 && u < 0.76) {
          // Open mouth showing crisp white upper front teeth
          const mSpan = Math.max(1, li - ui);
          const mv = (y - ui) / mSpan;
          const mU = u / 0.76;
          const teethEdge = 0.44 + (1 - mU * mU) * 0.08;
          if (mv < teethEdge && mU < 0.80 && speak > 0.14) {
            const toothEdgeDist = teethEdge - mv;
            if (toothEdgeDist < 0.08 && speak > 0.30) {
              data[idx] = BLACK;
              continue;
            }
            const adx = Math.abs(dx);
            const onGap = (adx < 0.6 || Math.abs(adx - 10.5 * wScale) < 0.6 || Math.abs(adx - 20.5 * wScale) < 0.6);
            if (onGap && mv > 0.14 && toothEdgeDist < 0.26) {
              data[idx] = BLACK;
            } else if (mv < 0.16 || mU > 0.66) {
              data[idx] = bVal < 4.5 ? BLACK : WHITE;
            } else {
              data[idx] = WHITE;
            }
          } else {
            data[idx] = bVal < (mv > 0.82 ? 11.5 : 15.0) ? BLACK : WHITE;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lips_mono;
},
function(){
const redcell_mono = (() => {
  // 赤血球　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const P = 42;
  const cx = 78, cy = 78;
  // Positive angle lifts upper-right corner ('/' tilt matching redcell_16bit!)
  const ang = 0.38;
  const cosA = Math.cos(ang), sinA = Math.sin(ang);

  // Precompute analytic biconcave profile, normalized slope & nz LUTs indexed by r^2 in [0..1] (zero sqrt in frame loop!)
  const LUT_N = 256;
  const heightLut = new Float32Array(LUT_N + 2);
  const nxScaleLut = new Float32Array(LUT_N + 2);
  const nzLut = new Float32Array(LUT_N + 2);
  for (let i = 0; i <= LUT_N; i++) {
    const r2 = i / LUT_N;
    const u2 = Math.max(0, 1 - r2);
    heightLut[i] = Math.sqrt(u2) * (0.20 + 1.28 * r2 - 0.66 * r2 * r2);
  }
  for (let i = 0; i < LUT_N; i++) {
    const i0 = i > 0 ? i - 1 : 0;
    const i1 = i < LUT_N ? i + 1 : LUT_N;
    const dHdr = ((heightLut[i1] - heightLut[i0]) / ((i1 - i0) / LUT_N)) * 2.15;
    const r2 = i / LUT_N;
    const invL = 1 / Math.sqrt(dHdr * dHdr * r2 + 1.0);
    nxScaleLut[i] = -dHdr * invL;
    nzLut[i] = invL;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const phase = (t * Math.PI * 2) / P;
    const rock = Math.sin(phase);
    const scaleY = 1 - 0.20 * rock;
    const a = 63.0;
    const b = 46.5 * scaleY;
    const invA = 1 / a;
    const invB = 1 / b;

    const c1 = Math.cos(phase), s1 = Math.sin(phase);
    const c2 = Math.cos(-phase * 2), s2 = Math.sin(-phase * 2);

    // Light direction (upper-left front)
    const lx = -0.50, ly = -0.62, lz = 0.60;
    const hxV = lx, hyV = ly, hzV = lz + 1.0;
    const hInv = 1 / Math.sqrt(hxV * hxV + hyV * hyV + hzV * hzV);
    const blx = hxV * hInv, bly = hyV * hInv, blz = hzV * hInv;
    const tiltSlopeY = rock * 0.28;
    const gxSlide = 0.48 - 0.55 * rock;
    const avgAB = 0.5 * (a + b);

    // Precompute rotated light & half-vector in disc local space (saves 2 rotations per pixel!)
    const llx = lx * cosA + ly * sinA;
    const lly = -lx * sinA + ly * cosA;
    const bllx = blx * cosA + bly * sinA;
    const blly = -blx * sinA + bly * cosA;

    data.fill(0);

    // Tight vertical bound around tilted ellipse
    const ySpan = Math.ceil(Math.sqrt(a * a * sinA * sinA + b * b * cosA * cosA) * 1.05);
    const yStart = Math.max(8, cy - ySpan);
    const yEnd = Math.min(size - 9, cy + ySpan);
    const xSpan = Math.ceil(Math.sqrt(a * a * cosA * cosA + b * b * sinA * sinA) * 1.05);
    const xStart = Math.max(8, cx - xSpan);
    const xEnd = Math.min(size - 9, cx + xSpan);

    for (let y = yStart; y <= yEnd; y++) {
      const bRow = bayer[y & 3];
      const rowOff = y * size;
      const py = y - cy;
      let rx = (xStart - cx) * cosA - py * sinA;
      let ry = (xStart - cx) * sinA + py * cosA;
      const outlineW = py > 6 ? 3.2 : 2.7;

      for (let x = xStart; x <= xEnd; x++, rx += cosA, ry += sinA) {
        const nx0 = rx * invA;
        const ny0 = ry * invB;
        const nx02 = nx0 * nx0;
        const ny02 = ny0 * ny0;
        const r2Raw = nx02 + ny02;
        if (r2Raw > 1.11) continue;

        // Fast polynomial wobble (zero atan2/sin/cos)
        const invR2 = r2Raw > 0.04 ? 1 / r2Raw : 0;
        const cos2t = (nx02 - ny02) * invR2;
        const sin2t = (2 * nx0 * ny0) * invR2;
        const cos3t = (nx0 * (nx02 - 3 * ny02)) * invR2;
        const sin3t = (ny0 * (3 * nx02 - ny02)) * invR2;
        const invWob = 1 / (1 + 0.020 * (sin3t * c1 + cos3t * s1) + 0.014 * (cos2t * c2 - sin2t * s2));
        const nx = nx0 * invWob;
        const ny = ny0 * invWob;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;

        const edgeApprox = (1 - r2) * 0.5 * avgAB;
        if (edgeApprox < outlineW) {
          data[rowOff + x] = BLACK;
          continue;
        }

        // Zero-sqrt LUT normal!
        const lutIdx = (r2 * LUT_N) | 0;
        const sc = nxScaleLut[lutIdx];
        const snx = sc * nx;
        const sny = sc * ny + tiltSlopeY;
        const snz = nzLut[lutIdx];
        const ndl = clamp(snx * llx + sny * lly + snz * lz, 0, 1);
        const spec = Math.max(0, snx * bllx + sny * blly + snz * blz);

        let dens = 11.4 - ndl * 9.8;

        // Crisp unmistakable central biconcave dimple well + engraved shadow crescent
        if (r2 < 0.35) {
          const wallDot = nx * (-0.58) + ny * (-0.80);
          dens += (0.35 - r2) * 12.0;
          if (r2 > 0.025 && wallDot > 0.10) dens += wallDot * 5.8;
          else if (r2 > 0.02 && wallDot < -0.25) dens -= 2.4;
        }

        if (r2 > 0.31 && r2 < 0.36 && (snx + sny) < 0.12) dens += 2.8;

        // Broad glossy white highlight arc along upper-left rim
        if (r2 > 0.34 && r2 < 0.80 && nx < 0.12 && ny < 0.10 && spec > 0.88) {
          dens = 0.0;
        } else if (r2 > 0.38 && r2 < 0.74 && nx < -0.20 && ny < -0.05 && ndl > 0.80) {
          dens = Math.min(dens, 1.0);
        }

        if (rock > 0.05) {
          const dxG = nx - gxSlide;
          const dyG = ny - 0.62;
          const gDist = dxG * dxG * 30 + dyG * dyG * 80;
          if (gDist < 1.0) dens = 0.0;
          else if (gDist < 1.55) dens = Math.min(dens, 2.5);
        }

        if (edgeApprox >= outlineW && edgeApprox < outlineW + 3.0 && (snx + sny) > 0.25) {
          dens = Math.min(dens, 2.5);
        }
        if (r2 > 0.74 && py > 12) dens += 2.4;

        data[rowOff + x] = bRow[x & 3] < dens ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return redcell_mono;
},
function(){
const virus_mono = (() => {
  // ウイルス　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const P = 48;
  const cx = 78, cy = 78;
  const coreR = 32;
  const coreR2 = coreR * coreR;

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Pre-bake core sphere geometric normal & rim mask for blazing fast animation!
  const coreGeom = new Int8Array(size * size * 2); // dummy not needed - use direct tight box LUT
  const coreListLen = (coreR * 2 + 1);
  const coreBaseDens = new Float32Array(coreListLen * coreListLen);
  const coreEdge = new Uint8Array(coreListLen * coreListLen); // 0 out, 1 fill, 2 outline
  const lx = -0.52, ly = -0.60, lz = 0.61;
  for (let jy = 0; jy < coreListLen; jy++) {
    const py = jy - coreR;
    for (let jx = 0; jx < coreListLen; jx++) {
      const px = jx - coreR;
      const d2 = px * px + py * py;
      const idx = jy * coreListLen + jx;
      if (d2 > coreR2) continue;
      const d = Math.sqrt(d2);
      const edge = coreR - d;
      if (edge < 3.0) { coreEdge[idx] = 2; continue; }
      coreEdge[idx] = 1;
      const nx = px / coreR;
      const ny = py / coreR;
      const nz = Math.sqrt(Math.max(0.02, 1 - nx * nx - ny * ny));
      const ndl = Math.max(0, nx * lx + ny * ly + nz * lz);
      // Balanced bright-purple capsid tone (~52% black!)
      let dens = 11.4 - ndl * 9.8;
      const hl = (nx + 0.34) * (nx + 0.34) + (ny + 0.36) * (ny + 0.36);
      if (hl < 0.055) dens = 0.0;
      else if (hl < 0.11) dens = Math.min(dens, 1.8);
      if (edge < 5.8 && nx * lx + ny * ly < -0.25) dens = Math.min(dens, 3.2);
      coreBaseDens[idx] = dens;
    }
  }

  // Tightly rasterize one club-shaped spike along oriented span intervals (zero wasted empty pixels!)
  function drawSpike(angle, rootX, rootY) {
    const ux = Math.sin(angle);
    const uy = -Math.cos(angle);
    const vx = -uy;
    const vy = ux;
    const tipS = 31.8;
    const glCenterX = rootX + ux * 22.5 - 3.6;
    const glCenterY = rootY + uy * 22.5 - 3.4;
    const sideDot = vx * lx + vy * ly;
    const sideSign = sideDot >= 0 ? 1 : -1;

    // Step across tight bounding box with fast early rejection in (s, p)
    const bx = rootX + ux * 16;
    const by = rootY + uy * 16;
    const spanX = Math.ceil(Math.abs(ux) * 18 + Math.abs(vx) * 14);
    const spanY = Math.ceil(Math.abs(uy) * 18 + Math.abs(vy) * 14);
    const x0 = Math.max(4, Math.floor(bx - spanX));
    const x1 = Math.min(size - 5, Math.ceil(bx + spanX));
    const y0 = Math.max(4, Math.floor(by - spanY));
    const y1 = Math.min(size - 5, Math.ceil(by + spanY));

    for (let y = y0; y <= y1; y++) {
      const bRow = bayer[y & 3];
      const rowOff = y * size;
      const py = y - rootY;
      const sBase = py * uy;
      const pBase = py * vy;
      const gly = (y - glCenterY) * 0.32;
      const gly2 = gly * gly;

      for (let x = x0; x <= x1; x++) {
        const px = x - rootX;
        const s = px * ux + sBase;
        if (s < -2 || s > tipS + 1) continue;
        const p = px * vx + pBase;
        const ap = p < 0 ? -p : p;
        if (ap > 13.0) continue;

        let isBulb = false;
        let inShape = false;
        let edgeDist = 99;
        const bs = (s - 21.5) * 0.102;
        const bp = p * 0.079;
        const bulbR2 = bs * bs + bp * bp;

        if (bulbR2 <= 1.0) {
          inShape = true;
          isBulb = true;
          edgeDist = (1 - bulbR2) * 5.6;
        }
        if (s >= 0 && s <= 15.5) {
          const halfW = 5.4 - 0.10 * s + (s > 9 ? 0.015 * (s - 9) * (s - 9) : 0);
          if (ap <= halfW) {
            inShape = true;
            const sd = halfW - ap;
            edgeDist = isBulb ? Math.max(edgeDist, Math.min(sd, 5.0)) : sd;
          }
        }
        if (!inShape) continue;

        if (edgeDist < 2.5) {
          data[rowOff + x] = BLACK;
          continue;
        }
        const bVal = bRow[x & 3];
        if (isBulb && s < 14.3 && s > 11.8 && ap < 6.8) {
          data[rowOff + x] = bVal < 12.0 ? BLACK : WHITE;
          continue;
        }

        if (isBulb) {
          const wnx = (bs * ux + bp * vx) * 0.85;
          const wny = (bs * uy + bp * vy) * 0.85;
          const ndl = Math.max(0, wnx * lx + wny * ly + 0.34);
          let dens = 10.6 - ndl * 9.0;
          const glx = (x - glCenterX) * 0.25;
          const gl2 = glx * glx + gly2;
          if (gl2 < 0.85) dens = 0.0;
          else if (gl2 < 1.5) dens = Math.min(dens, 1.8);
          if (edgeDist < 4.2 && wnx * lx + wny * ly < -0.3) dens = Math.min(dens, 3.2);
          data[rowOff + x] = bVal < dens ? BLACK : WHITE;
        } else {
          const litSide = (p * 0.20) * sideSign;
          let dens = 7.4 - litSide * 3.8 + (1 - s * 0.0625) * 1.8;
          if (litSide > 0.15 && litSide < 0.65 && s > 4 && s < 13) dens = Math.min(dens, 2.0);
          data[rowOff + x] = bVal < dens ? BLACK : WHITE;
        }
      }
    }
  }

  function drawNodule(nx, ny, radius) {
    const r2 = radius * radius;
    const innerR2 = (radius - 2.3) * (radius - 2.3);
    const clipR2 = (coreR - 3.6) * (coreR - 3.6);
    const x0 = Math.floor(nx - radius - 1);
    const x1 = Math.ceil(nx + radius + 1);
    const y0 = Math.floor(ny - radius - 1);
    const y1 = Math.ceil(ny + radius + 1);
    for (let y = y0; y <= y1; y++) {
      const bRow = bayer[y & 3];
      const rowOff = y * size;
      const py = y - ny;
      const cdy2 = (y - cy) * (y - cy);
      for (let x = x0; x <= x1; x++) {
        const px = x - nx;
        const d2 = px * px + py * py;
        if (d2 > r2) continue;
        const cdx = x - cx;
        if (cdx * cdx + cdy2 > clipR2) continue;
        if (d2 > innerR2) {
          data[rowOff + x] = BLACK;
          continue;
        }
        const gx = px + radius * 0.28;
        const gy = py + radius * 0.30;
        if (gx * gx + gy * gy < r2 * 0.28) {
          data[rowOff + x] = WHITE;
        } else {
          const dens = 4.2 + (px + py) * 0.72;
          data[rowOff + x] = bRow[x & 3] < dens ? BLACK : WHITE;
        }
      }
    }
  }

  const nodSeeds = [
    [-15, 7, 7.8],
    [2, -12, 7.6],
    [15, 3, 7.4],
    [1, 16, 7.2]
  ];

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const phase = (t * Math.PI * 2) / P;

    data.fill(0);

    // 1. 8 radial club spikes leaning in traveling wave
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * i) / 4;
      const lean = 0.22 * Math.sin(phase * 2 - 2 * a);
      drawSpike(a + lean, cx + 30.5 * Math.sin(a), cy - 30.5 * Math.cos(a));
    }

    // 2. Pre-baked core sphere + shifting granular capsid pattern
    const shiftX = Math.sin(phase) * 7.5;
    const shiftY = Math.cos(phase) * 2.5;
    for (let jy = 0; jy < coreListLen; jy++) {
      const y = cy - coreR + jy;
      const bRow = bayer[y & 3];
      const rowOff = y * size;
      const lutOff = jy * coreListLen;
      const gy = Math.floor((jy - coreR + shiftY) * 0.24) + 100;
      for (let jx = 0; jx < coreListLen; jx++) {
        const idx = lutOff + jx;
        const m = coreEdge[idx];
        if (!m) continue;
        const x = cx - coreR + jx;
        if (m === 2) { data[rowOff + x] = BLACK; continue; }
        const gx = Math.floor((jx - coreR + shiftX) * 0.24) + 100;
        const grain = hash2(gx, gy);
        let dens = coreBaseDens[idx];
        if (dens > 0.1) {
          if (grain > 0.80) dens += 2.1;
          else if (grain < 0.20) dens -= 1.8;
        }
        data[rowOff + x] = bRow[x & 3] < dens ? BLACK : WHITE;
      }
    }

    // 3. Drifting raised front nodules
    for (let i = 0; i < nodSeeds.length; i++) {
      const [bx, by, r] = nodSeeds[i];
      drawNodule(cx + bx + 4.8 * Math.sin(phase), cy + by + 2.6 * Math.sin(i * 1.4 + phase * 2), r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return virus_mono;
},
function(){
const bloodpressure_mono = (() => {
  // 血圧計　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const P = 44;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(t, start, peak, release, end) {
    return clamp(Math.min((t - start) / (peak - start), (end - t) / (end - release)), 0, 1);
  }
  function sdRoundRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    if (qx <= 0 && qy <= 0) return Math.max(qx, qy) - r;
    const ox = qx > 0 ? qx : 0;
    const oy = qy > 0 ? qy : 0;
    return Math.sqrt(ox * ox + oy * oy) - r;
  }
  function distSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return ex * ex + ey * ey;
  }

  // Pre-bake static tubing & monitor base layer
  const tubeLayer = new Uint8Array(size * size);
  const meterLayer = new Uint8Array(size * size);

  const tubePts = [];
  for (let i = 0; i <= 18; i++) {
    const u = i / 18;
    const m = 1 - u;
    tubePts.push([
      m * m * m * 46 + 3 * m * m * u * 46 + 3 * m * u * u * 112 + u * u * u * 112,
      m * m * m * 110 + 3 * m * m * u * 135 + 3 * m * u * u * 135 + u * u * u * 104
    ]);
  }
  for (let y = 100; y <= 142; y++) {
    const bRow = bayer[y & 3];
    for (let x = 36; x <= 122; x++) {
      let minD2 = 9999, bestU = 0;
      for (let i = 0; i < tubePts.length - 1; i++) {
        const d2 = distSegSq(x, y, tubePts[i][0], tubePts[i][1], tubePts[i + 1][0], tubePts[i + 1][1]);
        if (d2 < minD2) { minD2 = d2; bestU = i / 18; }
      }
      if (minD2 <= 38.44) {
        const idx = y * size + x;
        if (minD2 >= 13.7) {
          tubeLayer[idx] = 2;
        } else {
          let dens = 7.4 + (y > 128 ? 1.8 : 0);
          if (y < 126 && bestU > 0.12 && bestU < 0.88 && minD2 < 4.5) dens = 1.0;
          tubeLayer[idx] = bRow[x & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  const mCx = 50, mCy = 72;
  const mCos = Math.cos(-0.05), mSin = Math.sin(-0.05);
  for (let y = 20; y <= 124; y++) {
    const bRow = bayer[y & 3];
    for (let x = 10; x <= 90; x++) {
      const dx = x - mCx, dy = y - mCy;
      const lx = dx * mCos - dy * mSin;
      const ly = dx * mSin + dy * mCos;
      const d = sdRoundRect(lx, ly, 0, 0, 32, 41, 9);
      if (d > 0) continue;
      const idx = y * size + x;
      const bVal = bRow[x & 3];
      if (d > -3.0) { meterLayer[idx] = 2; continue; }

      if (lx > 24.5 || ly > 31.5) {
        let dens = lx > 25.5 && ly > 28 ? 9.0 : 4.8;
        if (lx > 24.5 && lx < 26.2 && ly < 31.5) dens = 11.0;
        if (ly > 31.5 && ly < 33.2) dens = 10.5;
        meterLayer[idx] = bVal < dens ? 2 : 1;
        continue;
      }

      const dScrFrame = sdRoundRect(lx, ly, -1, -11, 20.5, 16.5, 4.5);
      if (dScrFrame <= 0) {
        const dScr = sdRoundRect(lx, ly, -1, -11, 16.5, 12.0, 2.5);
        if (dScr <= 0) {
          let dens = ly < -20.5 ? 15.0 : 13.4;
          meterLayer[idx] = bVal < dens ? 2 : 1;
          continue;
        }
        if (dScrFrame > -2.2) { meterLayer[idx] = 2; continue; }
        let dens = ly > -1 ? 4.2 : 8.2;
        if (ly < -23 && lx < 12) dens = 1.2;
        meterLayer[idx] = bVal < dens ? 2 : 1;
        continue;
      }

      // Glossy raised round start button
      const bx = lx - 4, by = ly - 17;
      const bd2 = bx * bx + by * by;
      if (bd2 <= 108.16) {
        if (bd2 > 60.8) { meterLayer[idx] = 2; continue; }
        let dens = 4.2 + by * 0.65 + bx * 0.25;
        const gx = lx - 1.2, gy = ly - 14.2;
        if (gx * gx + gy * gy < 11.5) dens = 0.0;
        meterLayer[idx] = bVal < dens ? 2 : 1;
        continue;
      }

      const dInd = sdRoundRect(lx, ly, -14.5, 16.5, 5.2, 3.0, 1.5);
      if (dInd <= 0) {
        if (dInd > -1.8) meterLayer[idx] = 2;
        else meterLayer[idx] = bVal < (ly < 16 ? 1.2 : 5.2) ? 2 : 1;
        continue;
      }
      meterLayer[idx] = (ly > 24 && bVal < 1.8) ? 2 : 1;
    }
  }

  // Fast opaque-pixel index lists for static layers -> tiny ultra-fast copy per frame!
  const tubeIdx = [];
  const tubeCol = [];
  const meterIdx = [];
  const meterCol = [];
  for (let y = 100; y <= 142; y++) {
    const rowOff = y * size;
    for (let x = 36; x <= 122; x++) {
      const v = tubeLayer[rowOff + x];
      if (v) { tubeIdx.push(rowOff + x); tubeCol.push(v === 2 ? BLACK : WHITE); }
    }
  }
  for (let y = 20; y <= 124; y++) {
    const rowOff = y * size;
    for (let x = 10; x <= 90; x++) {
      const v = meterLayer[rowOff + x];
      if (v) { meterIdx.push(rowOff + x); meterCol.push(v === 2 ? BLACK : WHITE); }
    }
  }

  // Fast squared-distance dynamic cuff renderer (skips pixels hidden behind monitor!)
  function drawCuff(sx, sy) {
    const cCx = 109, cCy = 66;
    const hw = 25.5 * sx;
    const hh = 39.5 * sy;
    const yTop = cCy - hh;
    const yBot = cCy + hh;
    const topRy = 13.5 * sy;
    const botRy = topRy * 0.85;
    const invHW2 = 1 / (hw * hw);
    const invTRy2 = 1 / (topRy * topRy);
    const invBRy2 = 1 / (botRy * botRy);
    const inHW = hw - 5.2;
    const inTRy = topRy - 4.0;
    const invInHW2 = 1 / (inHW * inHW);
    const invInTRy2 = 1 / (inTRy * inTRy);
    const invHW = 1 / hw;

    const tabCx = cCx + hw - 2.5;
    const tabCy = cCy + 2;
    const tabHW = 8.2 * sx;
    const tabHH = 16.5 * sy;

    const x0 = Math.max(76, Math.floor(cCx - hw - 1));
    const x1 = Math.min(size - 6, Math.ceil(tabCx + tabHW + 1));
    const y0 = Math.max(10, Math.floor(yTop - topRy - 1));
    const y1 = Math.min(size - 8, Math.ceil(yBot + botRy + 1));

    for (let y = y0; y <= y1; y++) {
      const bRow = bayer[y & 3];
      const rowOff = y * size;
      const dyTop = y - yTop;
      const dyBot = y - yBot;
      const tY2 = dyTop * dyTop * invTRy2;
      const bY2 = dyBot * dyBot * invBRy2;
      const inTY2 = dyTop * dyTop * invInTRy2;
      const inTabY = Math.abs(y - tabCy) <= tabHH;
      const tabEdgeY = tabHH - Math.abs(y - tabCy);
      const isWeaveRow = (y & 3) === 0;
      const inCylY = y >= yTop && y <= yBot;
      const behindMeter = y > 34 && y < 110;

      for (let x = behindMeter ? Math.max(x0, 81) : x0; x <= x1; x++) {
        const dx = x - cCx;
        const bVal = bRow[x & 3];

        if (inTabY && x > cCx + hw - 8) {
          const tabEdgeX = tabHW - Math.abs(x - tabCx);
          if (tabEdgeX >= 0 && !(tabEdgeX < 2.2 && tabEdgeY < 2.2)) {
            if (tabEdgeX < 2.6 || tabEdgeY < 2.6) { data[rowOff + x] = BLACK; continue; }
            let dens = 5.4 + (x - (cCx + hw)) * 0.4 + (y > tabCy + 8 ? 3.2 : 0);
            if (x < cCx + hw - 1.5 && y < tabCy + 8) dens = 1.0;
            if (Math.abs(y - (tabCy - 9)) < 1.2 && x > cCx + hw - 6) dens = 12.0;
            data[rowOff + x] = bVal < dens ? BLACK : WHITE;
            continue;
          }
        }

        const dx2 = dx * dx;
        const x2N = dx2 * invHW2;
        const topE = x2N + tY2;
        const botE = x2N + bY2;
        const inCyl = inCylY && Math.abs(dx) <= hw;
        if (!inCyl && topE > 1.0 && botE > 1.0) continue;

        if (y <= yTop + topRy && topE <= 1.0) {
          if (topE > 0.78) { data[rowOff + x] = BLACK; continue; }
          const innerE = dx2 * invInHW2 + inTY2;
          if (innerE <= 1.0) {
            const depthDens = 11.8 + ((yTop - y) / topRy) * 2.6 + (dx > 0 ? 1.5 : -1.0);
            data[rowOff + x] = bVal < depthDens ? BLACK : WHITE;
          } else {
            data[rowOff + x] = bVal < (y < yTop ? 1.2 : 4.0) ? BLACK : WHITE;
          }
          continue;
        }

        const sideDist = hw - Math.abs(dx);
        if (sideDist < 2.9 || (y > yBot && botE > 0.72)) {
          data[rowOff + x] = BLACK;
          continue;
        }

        const u = dx * invHW;
        let dens = 7.2 + u * 3.6 + (y > yBot - 6 ? 2.5 : 0);
        if (u > -0.70 && u < -0.32) dens -= 4.4;
        if (isWeaveRow && sideDist > 4) dens += 1.3;
        if (Math.abs(y - (yBot - 11)) < 1.2 && u < 0.72) dens = 12.5;
        if (Math.abs(y - (yTop + topRy + 3)) < 1.2) dens = 12.5;
        if (y >= yBot - 10 && y < yBot - 8 && u < 0.3) dens = 1.5;
        data[rowOff + x] = bVal < dens ? BLACK : WHITE;
      }
    }
  }

  function plotBold(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 1 && xi < size - 1 && yi >= 1 && yi < size - 1) {
      data[yi * size + xi] = WHITE;
      data[(yi + 1) * size + xi] = WHITE;
      data[(yi - 1) * size + xi] = WHITE;
    }
  }

  const wave = [0, 0, 0, 0.25, 0, -0.55, 1.0, 0.25, -0.25, 0, 0, 0, 0.15, 0, 0, 0];

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const pump = pulse(t, 3, 17, 24, 41);

    data.fill(0);
    for (let i = 0; i < tubeIdx.length; i++) data[tubeIdx[i]] = tubeCol[i];
    drawCuff(1 + 0.13 * pump, 1 + 0.08 * pump);
    for (let i = 0; i < meterIdx.length; i++) data[meterIdx[i]] = meterCol[i];

    // Bold crisp racing ECG wave on screen
    const phaseShift = (t * 16) / 11;
    const amp = 5.2 + 4.8 * pump;
    const scrBaseY = 62;
    let prevY = -1;
    for (let i = 0; i <= 29; i++) {
      const sx = 34 + i;
      const samplePos = (i * 0.55 + phaseShift) % wave.length;
      const idx0 = samplePos | 0;
      const frac = samplePos - idx0;
      const val = wave[idx0] * (1 - frac) + wave[(idx0 + 1) % wave.length] * frac;
      const sy = scrBaseY - val * amp;
      if (prevY >= 0) {
        const steps = Math.max(1, Math.ceil(Math.abs(sy - prevY)));
        for (let s = 0; s <= steps; s++) plotBold(sx, prevY + ((sy - prevY) * s) / steps);
      } else {
        plotBold(sx, sy);
      }
      prevY = sy;
    }

    if (pump > 0.72) {
      for (let k = -4; k <= 4; k++) {
        data[87 * size + (51 + k)] = WHITE;
        data[(87 + k) * size + 51] = WHITE;
      }
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) data[(87 + dy) * size + (51 + dx)] = WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bloodpressure_mono;
},
function(){
const xray_mono = (() => {
  // レントゲン写真　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const P = 48;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sdRoundRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    if (qx <= 0 && qy <= 0) return Math.max(qx, qy) - r;
    const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0;
    return Math.sqrt(ox * ox + oy * oy) - r;
  }

  const boneMap = new Float32Array(size * size);
  const filmMask = new Uint8Array(size * size);
  const filmBase = new Float32Array(size * size);
  const cx = 78, cy = 78;

  for (let y = 12; y <= 144; y++) {
    for (let x = 24; x <= 132; x++) {
      const d = sdRoundRect(x, y, cx, cy, 50, 63, 9);
      if (d > 0) continue;
      const idx = y * size + x;
      if (d > -3.2) {
        filmMask[idx] = 3;
      } else if (d > -9.0) {
        filmMask[idx] = 1;
        filmBase[idx] = y < 22 || x < 34 ? 4.2 : (y > 134 || x > 122 ? 12.6 : 8.4);
      } else {
        filmMask[idx] = 2;
        if (sdRoundRect(x, y, cx, cy, 41, 54, 4) > -2.0) { filmMask[idx] = 3; continue; }
        // Richer dark navy radiographic film & subtle lung lobe contrast so white ribs blaze crisply!
        const lx = (x - 58) / 21, ly = (y - 76) / 36;
        const rx = (x - 98) / 21, ry = (y - 76) / 36;
        const lungL = lx * lx + ly * ly;
        const lungR = rx * rx + ry * ry;
        let dens = 13.0;
        if (lungL < 1.0) dens = 10.2 + lungL * 2.4;
        else if (lungR < 1.0) dens = 10.2 + lungR * 2.4;
        if (y > 107 + Math.abs(x - cx) * 0.22) dens = Math.min(dens, 12.2);
        filmBase[idx] = dens;
      }
    }
  }

  // Fast squared-distance bone capsule painter (dramatically speeds init!)
  function addBone(ax, ay, bx, by, r, strength = 1.0) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const invLen2 = len2 > 0 ? 1 / len2 : 0;
    const pad = r + 1.5;
    const invPad = 1 / pad;
    const maxD2 = (r + 1.8) * (r + 1.8);
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - r - 2));
    const x1 = Math.min(size - 1, Math.ceil(Math.max(ax, bx) + r + 2));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - r - 2));
    const y1 = Math.min(size - 1, Math.ceil(Math.max(ay, by) + r + 2));
    for (let y = y0; y <= y1; y++) {
      const rowOff = y * size;
      for (let x = x0; x <= x1; x++) {
        const u = clamp(((x - ax) * dx + (y - ay) * dy) * invLen2, 0, 1);
        const ex = x - (ax + dx * u), ey = y - (ay + dy * u);
        const d2 = ex * ex + ey * ey;
        if (d2 < maxD2) {
          const val = clamp((1 - Math.sqrt(d2) * invPad) * 1.38 * strength, 0, 1);
          const idx = rowOff + x;
          if (val > boneMap[idx]) boneMap[idx] = val;
        }
      }
    }
  }

  // Crisp segmented spine vertebrae blocks with clean dark gaps!
  for (let vy = 29; vy <= 125; vy += 10.5) {
    const hw = 4.6 + (vy > 92 ? 0.8 : 0);
    addBone(cx - hw, vy, cx + hw, vy, 2.3, 0.98);
    addBone(cx, vy - 0.8, cx, vy + 0.8, 3.6, 1.0);
  }
  // Subtle sternum ridge
  for (let sy = 44; sy <= 90; sy += 6) {
    addBone(cx, sy, cx, sy + 2.5, 2.4, 0.62);
  }

  // Graceful curved clavicles
  for (const s of [-1, 1]) {
    const pts = [[cx + s * 6, 40], [cx + s * 17, 35], [cx + s * 30, 33], [cx + s * 37, 36]];
    for (let i = 0; i < pts.length - 1; i++) addBone(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2.5, 1.0);
  }

  // 7 crisp separated curved arcing rib pairs sweeping gracefully downward at flanks
  const ribSpecs = [
    [47, 22, 8, 56],
    [56, 28, 10, 67],
    [66, 33, 12, 79],
    [76, 34, 13, 91],
    [86, 33, 12, 101],
    [96, 29, 10, 111],
    [106, 22, 8, 118]
  ];
  for (const [y0, wOut, lift, yEnd] of ribSpecs) {
    for (const s of [-1, 1]) {
      let px = cx + s * 6.5, py = y0;
      const steps = 10;
      for (let i = 1; i <= steps; i++) {
        const u = i / steps;
        const arch = Math.sin(u * Math.PI);
        const nx = cx + s * (6.5 + arch * wOut);
        const ny = y0 + u * (yEnd - y0) - arch * lift * 0.42;
        addBone(px, py, nx, ny, 2.0 + 0.4 * (1 - u * 0.4), 0.96 - u * 0.14);
        px = nx; py = ny;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const scanY = 132 - (t / P) * 116;

    data.fill(0);

    for (let y = 12; y <= 144; y++) {
      const bRow = bayer[y & 3];
      const rowOff = y * size;
      const scanDist = Math.abs(y - scanY);
      const scanGlow = scanDist < 12 ? (1 - scanDist / 12) : 0;

      for (let x = 24; x <= 132; x++) {
        const idx = rowOff + x;
        const m = filmMask[idx];
        if (!m) continue;
        if (m === 3) { data[idx] = BLACK; continue; }
        const bVal = bRow[x & 3];
        if (m === 1) {
          let dens = filmBase[idx] - scanGlow * 3.0;
          if (y < 28 && x > 32 && x < 54) dens = Math.min(dens, 1.8);
          data[idx] = bVal < dens ? BLACK : WHITE;
          continue;
        }
        const bone = boneMap[idx];
        if (bone > 0.36) {
          let dens = bone > 0.56 ? 0.0 : (1 - bone) * 6.2 - scanGlow * 4.5;
          data[idx] = bVal < dens ? BLACK : WHITE;
        } else if (bone > 0.14 && scanGlow > 0.35) {
          data[idx] = bVal < (7.0 - scanGlow * 5.8) ? BLACK : WHITE;
        } else {
          let dens = filmBase[idx] - scanGlow * 4.2;
          if (scanDist < 1.3 && x > 36 && x < 120) dens = 1.4;
          data[idx] = bVal < dens ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return xray_mono;
},
function(){
const petridish_mono = (() => {
  // シャーレ　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const P = 54;
  const cx = 78;
  const topY = 58;
  const botY = 96;
  const rx = 63;
  const ry = 29;
  const inRx = rx - 4.4;
  const inRy = ry - 3.6;
  const agarTopY = 72;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(t, start, peak, release, end) {
    return clamp(Math.min((t - start) / (peak - start), (end - t) / (end - release)), 0, 1);
  }

  const base = new Uint8Array(size * size);
  const agarSurface = new Uint8Array(size * size);

  for (let y = 26; y <= 130; y++) {
    const bRow = bayer[y & 3];
    for (let x = 10; x <= 146; x++) {
      const dx = x - cx;
      const idx = y * size + x;
      const bVal = bRow[x & 3];

      const eTop = (dx * dx) / (rx * rx) + ((y - topY) * (y - topY)) / (ry * ry);
      const eInTop = (dx * dx) / (inRx * inRx) + ((y - topY) * (y - topY)) / (inRy * inRy);
      const eBot = (dx * dx) / (rx * rx) + ((y - botY) * (y - botY)) / (ry * ry);
      const eAgar = (dx * dx) / ((rx - 4.8) * (rx - 4.8)) + ((y - agarTopY) * (y - agarTopY)) / ((ry - 4.0) * (ry - 4.0));

      const inWall = Math.abs(dx) <= rx && y >= topY && y <= botY;
      if (!inWall && eTop > 1.0 && eBot > 1.0) continue;

      const sideEdge = Math.abs(dx) > rx - 3.0;
      const topOuterEdge = y <= topY && eTop > 0.905;
      const botOuterEdge = y >= botY && eBot > 0.905;
      if (topOuterEdge || botOuterEdge || (inWall && sideEdge)) {
        base[idx] = 2;
        continue;
      }

      // Upper icy glass rim lip
      if (eTop <= 1.0 && eInTop > 1.0) {
        const isFrontRim = y > topY;
        let dens = isFrontRim ? 2.4 : (dx > -40 && dx < 40 ? 1.2 : 3.2);
        if (eInTop < 1.05 && isFrontRim) dens = 11.5; // crisp inner edge below lip
        base[idx] = bVal < dens ? 2 : 1;
        continue;
      }

      // Clear lower glass base thickness below amber band
      const yAgarBot = botY + 1 + (1 - (dx * dx) / (rx * rx)) * 12;
      if (y > yAgarBot && eBot <= 1.0) {
        let dens = 2.6 + (Math.abs(dx) / rx) * 2.2;
        if (dx > -46 && dx < -18) dens = 0.0;
        if (eBot > 0.80) dens = 7.4;
        base[idx] = bVal < dens ? 2 : 1;
        continue;
      }

      // Bright pale-amber agar top surface ellipse (airy so white-rimmed colonies pop clearly!)
      if (eAgar <= 1.0 && y <= topY + inRy - 1 && eInTop <= 1.0) {
        agarSurface[idx] = 1;
        let dens = 0.3 + Math.sqrt(eAgar) * 1.4;
        if (y < agarTopY - 12) dens += 1.2;
        base[idx] = bVal < dens ? 2 : 1;
        continue;
      }

      // Rich unmistakable golden-amber agar vertical side wall seen through front glass!
      const yFrontRim = topY + inRy - 2 + (1 - (dx * dx) / (rx * rx)) * 3;
      if (y >= yFrontRim && inWall && y <= yAgarBot) {
        const u = dx / rx;
        let dens = 8.4 + Math.abs(u) * 2.2 + ((y - agarTopY) / 30) * 1.8;
        if (y < yFrontRim + 2.0) dens = 12.6;
        if (y > yAgarBot - 2.0) dens = 12.4;
        if (dx > -45 && dx < -31) dens = 0.0;
        else if (dx > -31 && dx < -24) dens = Math.min(dens, 2.5);
        if (dx > 36 && dx < 45) dens = Math.min(dens, 1.5);
        base[idx] = bVal < dens ? 2 : 1;
        continue;
      }

      // Back translucent glass inner wall above agar level
      if (eInTop <= 1.0) {
        let dens = eInTop > 0.90 ? 11.5 : (eInTop > 0.80 ? 4.4 : 1.5);
        if (dx > -48 && dx < -24 && y > topY - 14 && y < agarTopY) dens = 0.0;
        base[idx] = bVal < dens ? 2 : 1;
      }
    }
  }

  // Distinct culture colonies spreading outward & thinning over time
  const colonies = [
    [-16, 68, 0, 1.10],
    [20, 62, 6, 0.90],
    [14, 77, 12, 0.98],
    [-31, 76, 16, 0.78],
    [-2, 56, 20, 0.68],
    [34, 71, 9, 0.64]
  ];

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    for (let c = 0; c < colonies.length; c++) {
      const [ox, oy, delay, sz] = colonies[c];
      const grow = pulse(t, delay, delay + 13, 37, 53);
      const rxC = 5.4 + sz * 5.6 + sz * 11.0 * grow;
      const ryC = rxC * 0.50;
      const ccx = cx + ox;
      const invRx = 1 / rxC;
      const invRy = 1 / ryC;

      const x0 = Math.max(18, Math.floor(ccx - rxC - 1));
      const x1 = Math.min(size - 19, Math.ceil(ccx + rxC + 1));
      const y0 = Math.max(40, Math.floor(oy - ryC - 1));
      const y1 = Math.min(100, Math.ceil(oy + ryC + 1));

      for (let y = y0; y <= y1; y++) {
        const bRow = bayer[y & 3];
        const rowOff = y * size;
        const dyN = (y - oy) * invRy;
        const dyN2 = dyN * dyN;
        for (let x = x0; x <= x1; x++) {
          const idx = rowOff + x;
          if (!agarSurface[idx]) continue;
          const dxN = (x - ccx) * invRx;
          const r2 = dxN * dxN + dyN2;
          if (r2 > 1.0) continue;
          const bVal = bRow[x & 3];
          if (r2 > 0.72) {
            // Crisp colony rim that softens/thins as it spreads wide
            data[idx] = bVal < (12.0 - grow * 4.5) ? BLACK : WHITE;
          } else if (r2 < 0.14) {
            data[idx] = WHITE;
          } else {
            const dens = (1 - grow * 0.55) * (r2 > 0.42 ? 4.4 : 1.6);
            data[idx] = bVal < dens ? BLACK : WHITE;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return petridish_mono;
},
function(){
const spiritlamp_mono = (() => {
  // アルコールランプ　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const P = 36;
  const cx = 78;
  const base = new Uint8Array(size * size);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function bellyHalfW(y) {
    if (y < 68 || y > 139) return -1;
    if (y <= 79) return 12.5 + (y - 68) * 0.45;
    if (y <= 105) {
      const u = (y - 79) / 26;
      return 17.4 + 27.6 * Math.sin(u * Math.PI * 0.5);
    }
    if (y <= 128) {
      const u = (y - 105) / 23;
      return 45.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.36));
    }
    const u = (y - 128) / 11;
    return 36.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.85));
  }

  for (let y = 52; y <= 140; y++) {
    const bRow = bayer[y & 3];
    const rowOff = y * size;
    for (let x = 26; x <= 130; x++) {
      const dx = x - cx;
      const adx = dx < 0 ? -dx : dx;
      const bVal = bRow[x & 3];

      // Wick strip
      if (y >= 52 && y <= 61 && adx <= 4.5) {
        if (adx > 2.2 || y === 52) base[rowOff + x] = 2;
        else base[rowOff + x] = bVal < 5.2 + (dx > 0 ? 4 : 0) ? 2 : 1;
        continue;
      }

      // Ceramic/brass collar
      if (y >= 59 && y <= 73) {
        const cw = y < 66 ? 14.5 : 17.5;
        const cTop = 59 + (adx * adx) / 90;
        const cBot = 73 + (adx * adx) / 95;
        if (adx <= cw && y >= cTop && y <= cBot) {
          if (cw - adx < 2.6 || y - cTop < 2.0 || cBot - y < 2.0) { base[rowOff + x] = 2; continue; }
          if (Math.abs(y - 65.5) < 1.3) { base[rowOff + x] = 2; continue; }
          let dens = 4.0 + (dx / cw) * 4.5 + (y > 66 ? 2.6 : 0);
          if (dx > -10 && dx < -3 && y < 65) dens = 0.0;
          if (dx > -9 && dx < -4 && y >= 66 && y < 71) dens = 1.0;
          base[rowOff + x] = bVal < dens ? 2 : 1;
          continue;
        }
      }

      // Clear glass flask reservoir
      const hw = bellyHalfW(y);
      if (hw <= 0 || adx > hw) continue;
      const sideDist = hw - adx;
      const isOutline = sideDist < 3.0 || (y > 135 && 139 - y < 3.4) || (y <= 73 && sideDist < 3.6);
      if (isOutline) { base[rowOff + x] = 2; continue; }

      if (y >= 131) {
        let dens = 4.5 + Math.abs(dx / hw) * 4.5;
        if (dx > -22 && dx < 16 && y < 135) dens = 1.2;
        base[rowOff + x] = bVal < dens ? 2 : 1;
        continue;
      }

      const span = Math.max(1, hw - 4);
      const q = Math.max(0, 1 - (dx / span) * (dx / span));
      const rootQ = Math.sqrt(q);
      const menY = 98 + 4.8 * rootQ;
      const backMenY = 98 - 4.0 * rootQ;

      if (y < menY - 1.5) {
        // Airy clear upper glass dome (strong contrast against liquid like approved potion bottle!)
        let dens = 0.4 + (adx / hw) * 1.4;
        if (dx > 14) dens += (dx - 14) * 0.14;
        if (Math.abs(y - backMenY) < 1.1 && sideDist > 4) dens = 10.5;
        if (sideDist >= 3.0 && sideDist < 6.8 && dx < 0) dens = 0.0;
        if (sideDist >= 3.2 && sideDist < 5.4 && dx > 0 && y > 82 && y < 96) dens = 1.0;
        if (y < 77) dens += (77 - y) * 1.6;
        base[rowOff + x] = bVal < dens ? 2 : 1;
      } else if (Math.abs(y - menY) <= 1.8) {
        // Bold crisp white meniscus line bordered by dark ink edge
        base[rowOff + x] = (y > menY + 0.4 && bVal < 12.5) ? 2 : 1;
      } else {
        // Rich liquid gradient inside lower belly
        const v = clamp((y - menY) / (131 - menY), 0, 1);
        const u = dx / span;
        let dens = 5.2 + v * 5.8 + Math.max(0, u) * 3.2 + (sideDist < 7 ? 2.4 : 0);
        if (v < 0.22 && u < 0.22) dens = Math.min(dens, 2.2);
        // Glossy curved left reflection ribbon
        if (u > -0.84 && u < -0.60 && v > 0.05 && v < 0.88) dens = 0.0;
        // Curved specular pill on right lower belly
        if (u > 0.40 && u < 0.72 && v > 0.44 && v < 0.78) {
          const rx = (u - 0.56) / 0.14;
          const ry = (v - 0.61) / 0.15;
          if (rx * rx + ry * ry < 1.0) dens = 0.0;
        }
        base[rowOff + x] = bVal < dens ? 2 : 1;
      }
    }
  }

  function plotRect(x0, y0, w, h, col) {
    for (let y = y0; y < y0 + h; y++) {
      if (y < 0 || y >= size) continue;
      for (let x = x0; x < x0 + w; x++) {
        if (x >= 0 && x < size) data[y * size + x] = col;
      }
    }
  }

  // Precompute graceful sharp-tipped teardrop flame width LUTs (128 bins)
  const LUT = 128;
  const flameWLut = new Float32Array(LUT + 1);
  const innerWLut = new Float32Array(LUT + 1);
  for (let i = 0; i <= LUT; i++) {
    const u = i / LUT; // 0 base -> 1 sharp tip
    // Plump rounded lower third tapering sharply into a graceful swaying flame point!
    flameWLut[i] = 14.2 * Math.pow(Math.max(0, 1 - u), 0.72) * Math.sin(Math.min(1, u * 2.2 + 0.14) * Math.PI * 0.5);
    innerWLut[i] = 6.4 * Math.pow(Math.max(0, 1 - u), 0.78) * Math.sin(Math.min(1, u * 2.4 + 0.15) * Math.PI * 0.5);
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const sway = Math.sin((t * Math.PI * 2) / 18);
    const heat = Math.sin((t * Math.PI * 2) / 12);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const flameBot = 58;
    const flameH = 44 + heat * 3.0;
    const flameTop = flameBot - flameH;
    const innerH = 22 + heat * 3.6;
    const innerTop = flameBot - 3 - innerH;

    const y0 = Math.max(8, Math.floor(flameTop));
    const y1 = Math.ceil(flameBot);
    for (let y = y0; y <= y1; y++) {
      const u = clamp((flameBot - y) / flameH, 0, 1);
      const bRow = bayer[y & 3];
      const rowOff = y * size;
      const bendX = sway * u * u * 10.5;
      const halfW = flameWLut[(u * LUT) | 0];
      const centerX = cx + bendX;

      const x0 = Math.max(10, Math.floor(centerX - halfW - 1));
      const x1 = Math.min(size - 11, Math.ceil(centerX + halfW + 1));

      const iu = clamp((flameBot - 3 - y) / innerH, 0, 1);
      const inHalfW = (y >= innerTop && y <= flameBot - 2) ? innerWLut[(iu * LUT) | 0] : -1;
      const inCenterX = cx + sway * iu * iu * 3.5 - sway * 1.1;

      for (let x = x0; x <= x1; x++) {
        const dOut = Math.abs(x - centerX);
        if (dOut > halfW) continue;
        const edgeDist = halfW - dOut;
        if (edgeDist < 2.2 || u > 0.94 || u < 0.04) {
          data[rowOff + x] = BLACK;
          continue;
        }
        if (inHalfW > 0 && Math.abs(x - inCenterX) <= inHalfW) {
          data[rowOff + x] = WHITE;
          continue;
        }
        const rel = dOut / Math.max(1, halfW);
        let dens = 4.6 + rel * 7.4 + (u > 0.72 ? (u - 0.72) * 14 : 0);
        data[rowOff + x] = bRow[x & 3] < dens ? BLACK : WHITE;
      }
    }

    // Echoing shoulder glint responding to flame sway/heat
    const gx = Math.round(52 + sway * 2.5);
    const gLen = 6 + Math.round(heat * 1.5);
    for (let j = 0; j < gLen; j++) {
      plotRect(gx - Math.round(j * 0.65), 84 + j * 2, 5, 3, WHITE);
    }
    plotRect(Math.round(50 + sway * 1.8), 99, 4, 4, WHITE);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spiritlamp_mono;
}
]);
