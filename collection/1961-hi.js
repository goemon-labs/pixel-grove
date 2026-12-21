window.pixelBatch("1961-hi",[
function(){
const lynx_hi = (() => {
  // オオヤマネコ　12fps・48コマ
  const W = 164, H = 164;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const out = new Uint32Array(img.data.buffer);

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
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy + 1e-6), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }
  function distTap(px, py, ax, ay, bx, by, ra, rb) {
    const s = distSeg(px, py, ax, ay, bx, by);
    return { d: s.d - (ra + (rb - ra) * s.t), t: s.t };
  }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function bayer(x, y) {
    const m = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    return m[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
  }

  const P = {
    outD: hex("#231526"), outM: hex("#3b2334"), outL: hex("#5e3429"),
    fur: [
      hex("#52261a"), hex("#723420"), hex("#964525"), hex("#b85a2c"),
      hex("#d67439"), hex("#eb934c"), hex("#f5b166"), hex("#fccb84"), hex("#ffe2a8")
    ],
    crm: [
      hex("#8c6045"), hex("#b0815e"), hex("#d1a57b"), hex("#e8c59d"),
      hex("#f5dfbc"), hex("#fcf0d6"), hex("#fffaf0")
    ],
    blk: [hex("#201526"), hex("#302138"), hex("#47344f"), hex("#624d6b")],
    pnk: [hex("#8f3840"), hex("#be5658"), hex("#e47f7c"), hex("#f9aba4")],
    eye: [hex("#4d2f16"), hex("#996520"), hex("#d9a230"), hex("#f5cf58"), hex("#fff09c")],
    nose: [hex("#5c242b"), hex("#9c4146"), hex("#d96a6a"), hex("#f79894"), hex("#ffc8c4")],
    white: hex("#fffef8"), pupil: hex("#180f1f")
  };
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * ramp.length + d * 0.44), 0, ramp.length - 1)];
  }
  function makeLayer() { return { col: new Uint32Array(W * H), mat: new Uint8Array(W * H) }; }
  function addOutline(layer, isInner) {
    const { col, mat } = layer;
    const oc = new Uint32Array(col), om = new Uint8Array(mat);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (mat[i]) continue;
        if (mat[i - 1] || mat[i + 1] || mat[i - W] || mat[i + W]) {
          om[i] = 9;
          oc[i] = isInner || y > 112 ? P.outD : (y < 48 ? P.outL : P.outM);
        }
      }
    }
    layer.col = oc; layer.mat = om;
  }

  // Organic varied lynx spots (different sizes & orientations)
  const spots = [
    [38,80,4.5,3.0],[46,74,2.8,2.2],[54,84,4.0,2.8],[63,74,3.4,2.6],[73,82,2.7,2.2],
    [82,74,3.3,2.5],[48,93,2.9,2.3],[60,92,3.8,2.5],[71,90,2.6,2.1],[40,94,3.5,2.7],
    [41,109,3.2,2.3],[38,121,2.5,2.0],[44,129,2.2,1.8],[87,96,2.8,2.2],[90,111,2.6,2.0],
    [93,125,2.3,1.8],[77,98,2.4,1.9],[66,99,2.3,1.8],[52,79,2.4,1.9],[79,88,2.6,2.0]
  ];
  function spotMask(x, y, wx, wy) {
    let best = 0;
    for (let i = 0; i < spots.length; i++) {
      const s = spots[i];
      const dx = (x + wx - s[0]) / s[2];
      const dy = (y + wy - s[1]) / s[3];
      const q = dx * dx + dy * dy;
      if (q < 1.1) {
        const m = 1 - q / 1.1;
        if (m > best) best = m;
      }
    }
    return best;
  }

  // 1. Far legs + short black-tipped bobtail
  const bgLayer = makeLayer();
  for (let y = 64; y < 146; y++) {
    for (let x = 14; x < 122; x++) {
      const tl = distTap(x, y, 37, 77, 22, 92, 6.2, 5.4);
      const fh1 = distTap(x, y, 54, 86, 48, 111, 10.2, 7.0);
      const fh2 = distTap(x, y, 48, 111, 55, 134, 6.8, 5.0);
      const fhp = distTap(x, y, 55, 135, 64, 135, 5.2, 4.4);
      const ff1 = distTap(x, y, 95, 86, 99, 114, 8.2, 5.8);
      const ff2 = distTap(x, y, 99, 114, 104, 134, 5.6, 4.8);
      const ffp = distTap(x, y, 104, 135, 112, 135, 5.0, 4.4);

      const dH = smin(fh1.d, smin(fh2.d, fhp.d, 2.5), 3);
      const dF = smin(ff1.d, smin(ff2.d, ffp.d, 2.5), 3);
      if (tl.d > 0 && dH > 0 && dF > 0) continue;
      const idx = y * W + x;
      const dither = bayer(x, y);
      const n = snoise(x * 0.25, y * 0.25);

      if (tl.d <= Math.min(dH, dF)) {
        const fur = (snoise(x * 0.4, y * 0.4) - 0.5) * 0.14;
        const v = clamp(0.46 - (x - 26) * 0.014 - (y - 84) * 0.015 + fur, 0.05, 0.9);
        bgLayer.col[idx] = tl.t > 0.34 + fur ? pick(P.blk, v * 0.85, dither) : pick(P.fur, v * 0.72, dither);
      } else {
        let v = 0.28 + (n - 0.5) * 0.14 - Math.max(0, y - 96) * 0.002;
        if (y > 130) v += 0.14;
        if (dF < dH && x > 103) v += 0.10;
        bgLayer.col[idx] = pick(y > 132 ? P.crm : P.fur, clamp(v, 0.06, 0.62), dither);
      }
      bgLayer.mat[idx] = 1;
    }
  }
  addOutline(bgLayer, true);

  // 2. Soft muscular torso, arched shoulder, big fluffy snowshoe paws, soft organic chest/belly fur transitions!
  const bodyLayer = makeLayer();
  for (let y = 52; y < 146; y++) {
    for (let x = 24; x < 126; x++) {
      const rump = distTap(x, y, 42, 83, 55, 79, 15.0, 15.8);
      const mid  = distTap(x, y, 55, 80, 82, 79, 15.8, 17.6);
      const shld = distTap(x, y, 82, 79, 98, 76, 17.6, 15.8);
      const neck = distTap(x, y, 93, 74, 102, 65, 14.8, 12.6);
      let dBody = smin(smin(rump.d, mid.d, 5), smin(shld.d, neck.d, 5), 5);
      // Natural fluffy belly fur tufts (very soft, organic!)
      const furEdge = (snoise(x * 0.36, y * 0.36) - 0.5) * 1.4;
      if (y > 88) dBody += Math.sin(x * 0.52) * 0.7 + furEdge * 0.7;
      if (x > 94 && y > 72 && y < 96) dBody -= 2.4 * Math.sin(clamp((y - 72) / 24, 0, 1) * Math.PI) + furEdge * 0.6;

      // Strong hind leg with curved hock & plush paw
      const nh1 = distTap(x, y, 42, 87, 36, 111, 13.0, 8.2);
      const nh2 = distTap(x, y, 36, 111, 41, 133, 8.0, 6.2);
      const nhp = distTap(x, y, 41, 135, 51, 135, 6.5, 5.7);
      const dHind = smin(nh1.d, smin(nh2.d, nhp.d, 3), 4);

      // Sturdy front leg + big round snowshoe paw
      const nf1 = distTap(x, y, 86, 84, 88, 113, 10.6, 6.8);
      const nf2 = distTap(x, y, 88, 113, 91, 135, 6.7, 5.6);
      const nfp = distTap(x, y, 91, 136, 101, 136, 6.3, 5.7);
      const dFront = smin(nf1.d, smin(nf2.d, nfp.d, 3), 3.5);

      if (dBody > 0 && dHind > 0 && dFront > 0) continue;
      const idx = y * W + x;
      const dither = bayer(x, y);
      const n1 = snoise(x * 0.16, y * 0.16);
      const hair = snoise(x * 0.24 + y * 0.14, y * 0.56 - x * 0.18);

      const isHind = dHind < 0.7 && (y > 92 || (dHind < dBody + 1.5 && x < 54 && y > 84));
      const isFront = dFront < 0.7 && (y > 94 || (dFront < dBody + 1.5 && x > 76 && x < 98 && y > 88));
      const isPaw = y > 130;

      // Soft curved transitions instead of boxy straight lines!
      const furShift = (hair - 0.5) * 4.5 + (n1 - 0.5) * 3.0;
      const chestCurve = 89 - Math.sin(clamp((y - 68) / 34, 0, 1) * Math.PI) * 7 + furShift * 0.7;
      const bellyCurve = 90 - Math.sin(clamp((x - 50) / 40, 0, 1) * Math.PI) * 5 + furShift * 0.6;
      const isChest = !isFront && y > 68 && y < 103 && x > chestCurve;
      const isBelly = !isHind && !isFront && x > 48 && x < 92 && y > bellyCurve;

      let lit = 0.62 - (y - 70) * 0.011 - (x - 66) * 0.004 + (hair - 0.5) * 0.22 + (n1 - 0.5) * 0.14;
      if (y < 71 && x > 40 && x < 96) lit += 0.15;
      if (isHind && x < 43 && y < 108) lit += 0.15;
      if (isFront && x > 82 && x < 92 && y < 108) lit += 0.14;
      if (isBelly && y > 96) lit -= 0.15;

      // Soft brown crease separating near legs from torso
      if ((Math.abs(dHind) < 0.9 && x > 48 && y > 91 && y < 114) ||
          (Math.abs(dFront) < 0.9 && x < 81 && y > 90 && y < 115)) {
        bodyLayer.col[idx] = P.outM;
        bodyLayer.mat[idx] = 4;
        continue;
      }
      if (isPaw && y > 135 && (x === 46 || x === 50 || x === 96 || x === 100)) {
        bodyLayer.col[idx] = P.outM;
        bodyLayer.mat[idx] = 4;
        continue;
      }

      if (isChest || isBelly || (isPaw && y > 132)) {
        const sp = spotMask(x, y, (n1 - 0.5) * 2.5, (hair - 0.5) * 1.6);
        if (sp > 0.58 && !isPaw && !isChest) {
          bodyLayer.col[idx] = pick(P.fur, clamp(lit * 0.42, 0.05, 0.45), dither);
        } else {
          bodyLayer.col[idx] = pick(P.crm, clamp(lit + (isChest ? 0.24 : 0.16), 0.22, 0.99), dither);
        }
      } else {
        const sp = spotMask(x, y, (n1 - 0.5) * 2.5, (hair - 0.5) * 1.6);
        if (sp > 0.46) {
          bodyLayer.col[idx] = pick(sp > 0.72 ? P.blk : P.fur, clamp(lit * (sp > 0.72 ? 0.58 : 0.22), 0.05, 0.55), dither);
        } else {
          bodyLayer.col[idx] = pick(P.fur, clamp(lit, 0.10, 0.96), dither);
        }
      }
      bodyLayer.mat[idx] = 3;
    }
  }
  addOutline(bodyLayer, false);

  // 3. Head + smoothly flared white cheek ruff (no detached dark streaks!)
  const headLayer = makeLayer();
  const hx = 107, hy = 58;
  for (let y = 30; y < 96; y++) {
    for (let x = 74; x < 146; x++) {
      const dx = x - hx, dy = y - hy;
      const skull = Math.hypot(dx / 16.8, (dy + 3) / 14.8) - 1;
      const muzzle = distTap(x, y, 114, 62, 126, 65, 9.4, 6.4).d / 7.6;
      const jaw = distTap(x, y, 108, 69, 122, 71, 6.2, 4.4).d / 6.0;
      const dFace = smin(skull, smin(muzzle, jaw, 0.35), 0.35);

      // Soft scalloped fluffy lynx cheek ruff fanning out smoothly!
      const ruffL = distTap(x, y, 101, 59, 83, 70, 9.5, 4.6 + Math.sin(y * 0.72) * 1.4).d;
      const ruffL2 = distTap(x, y, 102, 65, 87, 79, 8.6, 4.4 + Math.cos(y * 0.8) * 1.2).d;
      const ruffR = distTap(x, y, 116, 63, 129, 71, 6.8, 3.4 + Math.sin(y * 0.85) * 1.0).d;
      const ruffChin = distTap(x, y, 101, 70, 115, 79, 8.5, 5.2).d;
      const dRuff = Math.min(Math.min(ruffL, ruffL2), Math.min(ruffR, ruffChin));
      if (dFace > 0 && dRuff > 0) continue;

      const idx = y * W + x;
      const dither = bayer(x, y);
      const n = snoise(x * 0.28, y * 0.28);
      const fg = snoise(x * 0.45 - y * 0.2, y * 0.45 + x * 0.2);

      const isRuff = dRuff <= 0 && (dFace > -0.15 || dy > 6);
      if (isRuff) {
        let rLit = 0.82 - dy * 0.015 - Math.abs(dx) * 0.008 + (fg - 0.5) * 0.14;
        if (dy > 15) rLit -= 0.15;
        // Soft natural lynx cheek-ruff dark markings tucked cleanly inside ruff!
        const sA = Math.abs((x - 95) - (y - 68) * 0.72);
        const sB = Math.abs((x - 102) - (y - 72) * 0.52);
        if ((sA < 1.1 && y > 65 && y < 74 && x > 86) || (sB < 0.9 && y > 71 && y < 77 && x > 92)) {
          headLayer.col[idx] = pick(P.blk, 0.35, dither);
        } else {
          headLayer.col[idx] = pick(P.crm, clamp(rLit, 0.22, 0.99), dither);
        }
      } else {
        let fLit = 0.65 - dy * 0.02 - dx * 0.008 + (fg - 0.5) * 0.16 + (n - 0.5) * 0.08;
        const isMuzzle = (dx > 10 && dy > 2) || (Math.hypot(dx - 16, dy - 6) < 6.8);
        const isChin = (dy > 11 && dx > 4);
        const isBridge = (dx > 7 && dx < 19 && dy > -5 && dy < 4);
        if (isMuzzle || isChin) {
          let mLit = 0.84 - Math.max(0, dy - 7) * 0.04;
          if (dx > 14 && dx < 22 && dy > 5 && dy < 10 && (x % 3 === 0) && (y % 2 === 0)) mLit -= 0.3;
          headLayer.col[idx] = pick(P.crm, clamp(mLit, 0.25, 0.99), dither);
        } else {
          // Subtle tabby forehead M-stripes + delicate eyeliner!
          const fStripe = (dy < -2 && dy > -14 && dx > -7 && dx < 13 && Math.abs(Math.sin((dx + dy * 0.2) * 0.65)) > 0.80);
          const eyeLine = (dy > 1.5 && dy < 5.2 && dx < 0 && dx > -8 && Math.abs(dy - (2.4 - dx * 0.25)) < 1.0);
          if (eyeLine || (fStripe && n > 0.3)) {
            headLayer.col[idx] = pick(P.blk, 0.38, dither);
          } else if (isBridge) {
            headLayer.col[idx] = pick(P.fur, clamp(fLit + 0.16, 0.3, 0.98), dither);
          } else {
            headLayer.col[idx] = pick(P.fur, clamp(fLit, 0.14, 0.95), dither);
          }
        }
      }
      headLayer.mat[idx] = 5;
    }
  }
  function pset(layer, x, y, c, m = 6) {
    x = x | 0; y = y | 0;
    if (x >= 0 && x < W && y >= 0 && y < H) { layer.col[y * W + x] = c; layer.mat[y * W + x] = m; }
  }
  for (let y = 61; y <= 67; y++) {
    for (let x = 121; x <= 129; x++) {
      const ny = y - 64, nx = x - 125;
      if (Math.abs(nx) <= (3.6 - ny * 0.72) && ny >= -2.5 && ny <= 2.6) {
        let v = 0.64 - ny * 0.14 - nx * 0.08;
        if (nx === -1 && ny === -1) v = 0.95;
        if (ny === 1 && (nx === -2 || nx === 2)) v = 0.08;
        pset(headLayer, x, y, pick(P.nose, clamp(v, 0, 1), 0), 6);
      }
    }
  }
  [[124,67],[123,68],[122,69],[121,69],[120,69],[119,68],[118,68],[125,68],[126,68]].forEach(([x,y]) => pset(headLayer, x, y, P.outD, 6));
  addOutline(headLayer, false);
  [[126,68],[128,68],[130,67],[132,67],[134,66]].forEach(([x,y]) => pset(headLayer, x, y, P.white, 7));
  [[125,70],[128,70],[131,70],[133,71],[135,72]].forEach(([x,y]) => pset(headLayer, x, y, P.white, 7));

  function buildEar(tiltRight) {
    const ew = 44, eh = 48, cx = 22, cy = 38;
    const col = new Uint32Array(ew * eh), mat = new Uint8Array(ew * eh);
    const sgn = tiltRight ? 1 : -1;
    for (let j = 0; j < eh; j++) {
      for (let i = 0; i < ew; i++) {
        const lx = i - cx, ly = j - cy;
        const u = -ly / 23;
        if (u >= -0.08 && u <= 1.05) {
          const centerX = sgn * u * 4.2;
          const halfW = (1 - u * 0.85) * 8.4;
          if (Math.abs(lx - centerX) <= halfW) {
            const idx = j * ew + i;
            const rel = (lx - centerX) / Math.max(0.5, halfW);
            const isInner = (tiltRight ? rel < 0.35 : rel > -0.35) && u > 0.08 && u < 0.78 && Math.abs(rel) < 0.68;
            if (u > 0.79) col[idx] = pick(P.blk, 0.28, bayer(i, j));
            else if (isInner) {
              const edgeHair = (tiltRight ? rel < -0.25 : rel > 0.25) && ((i + j) & 1) === 0;
              col[idx] = edgeHair ? pick(P.crm, 0.8, 0) : pick(P.pnk, 0.45 + (1 - u) * 0.35 - Math.abs(rel) * 0.35, bayer(i, j));
            } else {
              col[idx] = pick(P.fur, clamp(0.58 - Math.abs(rel) * 0.24 + (tiltRight ? -0.08 : 0.08) + u * 0.1, 0.1, 0.9), bayer(i, j));
            }
            mat[idx] = 1;
          }
        }
        const tuftU = (-ly - 20) / 14;
        if (tuftU >= 0 && tuftU <= 1.0) {
          const tcx = sgn * (4.0 + tuftU * 2.4 - tuftU * tuftU * 1.2);
          const thw = (1 - tuftU * 0.82) * 2.4;
          if (Math.abs(lx - tcx) <= thw) {
            const idx = j * ew + i;
            col[idx] = tuftU < 0.45 ? P.blk[2] : (tuftU < 0.8 ? P.blk[1] : P.blk[0]);
            mat[idx] = 2;
          }
        }
      }
    }
    const oc = new Uint32Array(col), om = new Uint8Array(mat);
    for (let j = 1; j < eh - 1; j++) {
      for (let i = 1; i < ew - 1; i++) {
        const idx = j * ew + i;
        if (!mat[idx] && (mat[idx - 1] || mat[idx + 1] || mat[idx - ew] || mat[idx + ew])) {
          om[idx] = 3; oc[idx] = P.outD;
        }
      }
    }
    return { w: ew, h: eh, cx, cy, col: oc, mat: om };
  }
  const nearEar = buildEar(false);
  const farEar = buildEar(true);

  const baseBack = new Uint32Array(W * H);
  for (let i = 0; i < W * H; i++) baseBack[i] = bodyLayer.mat[i] ? bodyLayer.col[i] : bgLayer.col[i];

  function blitRotated(dst, sp, px, py, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const r = Math.ceil(Math.hypot(sp.w, sp.h) * 0.65);
    const x0 = Math.max(0, Math.floor(px - r)), x1 = Math.min(W - 1, Math.ceil(px + r));
    const y0 = Math.max(0, Math.floor(py - r)), y1 = Math.min(H - 1, Math.ceil(py + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - py;
      for (let x = x0; x <= x1; x++) {
        const dx = x - px;
        const sx = Math.round(dx * c + dy * s + sp.cx);
        const sy = Math.round(-dx * s + dy * c + sp.cy);
        if (sx >= 0 && sx < sp.w && sy >= 0 && sy < sp.h) {
          const si = sy * sp.w + sx;
          if (sp.mat[si]) dst[y * W + x] = sp.col[si];
        }
      }
    }
  }

  function drawEye(dst, cx, cy, rx, ry, closed, half) {
    if (closed) {
      for (let dx = -rx; dx <= rx; dx++) {
        const y = cy + Math.round((1 - (dx * dx) / (rx * rx + 0.5)) * 1.2);
        dst[y * W + cx + dx] = P.outD;
        dst[(y + 1) * W + cx + dx] = P.outD;
      }
      return;
    }
    const er = half ? Math.max(1, ry - 2) : ry;
    for (let dy = -er - 1; dy <= er + 1; dy++) {
      for (let dx = -rx - 1; dx <= rx + 1; dx++) {
        const q = (dx * dx) / (rx * rx + 0.1) + (dy * dy) / (er * er + 0.1);
        if (q > 1.38) continue;
        const x = cx + dx, y = cy + dy;
        if (q > 0.92 || dy <= -er) dst[y * W + x] = P.outD;
        else if (dx === -1 && dy === -1) dst[y * W + x] = P.white;
        else if (dx === 0 && dy === -1 && rx > 3) dst[y * W + x] = P.white;
        else if (Math.abs(dx - 0.5) < (rx > 3 ? 1.8 : 1.2) && Math.abs(dy) < er * 0.88) dst[y * W + x] = P.pupil;
        else dst[y * W + x] = pick(P.eye, clamp(0.48 + dy * 0.16 + (dx > 0 ? 0.1 : 0), 0.1, 0.98), 0);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = frame % 48;
    const twitch = pulse(t, 3, 8, 9, 13) - 0.62 * pulse(t, 12, 15, 16, 22);
    out.set(baseBack);
    blitRotated(out, farEar, 114, 48, 0.14 * twitch);
    for (let y = 28; y < 98; y++) {
      const r = y * W;
      for (let x = 72; x < 148; x++) if (headLayer.mat[r + x]) out[r + x] = headLayer.col[r + x];
    }
    blitRotated(out, nearEar, 97, 48, -0.22 * twitch);
    const closed = (t >= 15 && t <= 17);
    const half = (t === 14 || t === 18);
    drawEye(out, 110, 57, 5, 5, closed, half);
    drawEye(out, 124, 57, 3, 5, closed, half);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lynx_hi;
},
function(){
const waterbuffalo_hi = (() => {
  // スイギュウ　12fps・54コマ
  const W = 164, H = 164;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const out = new Uint32Array(img.data.buffer);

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
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy + 1e-6), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }
  function distTap(px, py, ax, ay, bx, by, ra, rb) {
    const s = distSeg(px, py, ax, ay, bx, by);
    return { d: s.d - (ra + (rb - ra) * s.t), t: s.t };
  }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function bayer(x, y) {
    const m = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    return m[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
  }

  const P = {
    outD: hex("#1d1828"), outM: hex("#2b2638"), outL: hex("#454259"),
    hide: [
      hex("#232030"), hex("#322f43"), hex("#434157"), hex("#57566e"),
      hex("#6d6e87"), hex("#8789a3"), hex("#a4a6bf"), hex("#c3c7de")
    ],
    horn: [
      hex("#48485c"), hex("#63657b"), hex("#82859d"), hex("#a4a8bf"),
      hex("#c5cce0"), hex("#e2eaf5"), hex("#f5f9ff"), hex("#ffffff")
    ],
    ear: [hex("#52323a"), hex("#7a4a50"), hex("#a46869"), hex("#c78a88")],
    nose: [hex("#453340"), hex("#6e5664"), hex("#967d8b"), hex("#bd9fb0"), hex("#e0c6d3")],
    hoof: [hex("#1a1724"), hex("#2e2c3d"), hex("#4d4e63"), hex("#747791")],
    white: hex("#fffef6"), eyeDark: hex("#15101c")
  };
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * ramp.length + d * 0.44), 0, ramp.length - 1)];
  }
  function makeLayer() { return { col: new Uint32Array(W * H), mat: new Uint8Array(W * H) }; }
  function addOutline(layer, isInner) {
    const { col, mat } = layer;
    const oc = new Uint32Array(col), om = new Uint8Array(mat);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (mat[i]) continue;
        if (mat[i - 1] || mat[i + 1] || mat[i - W] || mat[i + W]) {
          om[i] = 9;
          oc[i] = isInner || y > 108 ? P.outD : (y < 62 ? P.outL : P.outM);
        }
      }
    }
    layer.col = oc; layer.mat = om;
  }

  // 1. Tail sprite tucked cleanly beside rounded rump (attach at world (33, 74))
  const tw = 30, th = 68;
  const tailCol = new Uint32Array(tw * th), tailMat = new Uint8Array(tw * th);
  for (let j = 0; j < th; j++) {
    for (let i = 0; i < tw; i++) {
      const lx = i - 22, ly = j - 6;
      const cord = distTap(lx, ly, 0, 0, -6, 42, 2.5, 1.8);
      const t1 = distTap(lx, ly, -6, 40, -9, 53, 2.8, 4.6);
      const t2 = distTap(lx, ly, -9, 51, -10, 58, 4.2, 1.3);
      if (smin(cord.d, smin(t1.d, t2.d, 2), 2) > 0) continue;
      const id = j * tw + i;
      const isT = ly > 39;
      tailCol[id] = pick(P.hide, clamp((isT ? 0.22 : 0.42) - lx * 0.025, 0.05, 0.72), bayer(i, j));
      tailMat[id] = 1;
    }
  }
  const tOC = new Uint32Array(tailCol), tOM = new Uint8Array(tailMat);
  for (let j = 1; j < th - 1; j++) {
    for (let i = 1; i < tw - 1; i++) {
      const id = j * tw + i;
      if (!tailMat[id] && (tailMat[id - 1] || tailMat[id + 1] || tailMat[id - tw] || tailMat[id + tw])) {
        tOM[id] = 2; tOC[id] = P.outD;
      }
    }
  }

  // 2. Rounded sturdy buffalo barrel body + curved muscular haunches + tapered legs + cloven hooves (OCC ~83%!)
  const farLegs = makeLayer();
  const bodyLayer = makeLayer();
  for (let y = 44; y < 142; y++) {
    for (let x = 24; x < 126; x++) {
      // Far legs
      const fh1 = distTap(x, y, 54, 92, 54, 118, 9.5, 6.2);
      const fh2 = distTap(x, y, 54, 118, 56, 130, 5.8, 5.2);
      const fhp = distTap(x, y, 56, 131, 61, 133, 5.8, 5.0);
      const ff1 = distTap(x, y, 99, 92, 101, 118, 9.0, 6.0);
      const ff2 = distTap(x, y, 101, 118, 103, 130, 5.6, 5.2);
      const ffp = distTap(x, y, 103, 131, 109, 133, 5.8, 5.0);
      if (Math.min(smin(fh1.d, smin(fh2.d, fhp.d, 2), 2.5), smin(ff1.d, smin(ff2.d, ffp.d, 2), 2.5)) <= 0) {
        const idx = y * W + x;
        farLegs.col[idx] = pick(y > 127 ? P.hoof : P.hide, y > 127 ? 0.28 : 0.20 + (x > 98 ? 0.1 : 0), bayer(x, y));
        farLegs.mat[idx] = 1;
      }

      // Smooth rounded barrel torso with rounded rump & sturdy shoulder hump!
      const rump = Math.hypot((x - 45) / 18.0, (y - 79) / 20.5) - 1;
      const mid  = Math.hypot((x - 69) / 25.0, (y - 80) / 21.5) - 1;
      const shld = Math.hypot((x - 90) / 21.5, (y - 76) / 23.5) - 1;
      const neck = distTap(x, y, 93, 74, 110, 75, 18.0, 15.0).d / 16.0;
      const dTorso = smin(smin(rump, mid, 0.35), smin(shld, neck, 0.35), 0.35) * 18;

      // Near muscular rounded hind & front legs tapering cleanly to fetlocks & wide hooves
      const nh1 = distTap(x, y, 43, 86, 40, 109, 12.6, 7.6);
      const nh2 = distTap(x, y, 40, 109, 43, 129, 7.2, 5.4);
      const nhp = distTap(x, y, 43, 132, 50, 134, 6.2, 5.6);
      const dHind = smin(nh1.d, smin(nh2.d, nhp.d, 2.5), 3.5);

      const nf1 = distTap(x, y, 87, 86, 87, 111, 11.4, 7.2);
      const nf2 = distTap(x, y, 87, 111, 89, 129, 6.8, 5.4);
      const nfp = distTap(x, y, 89, 132, 97, 134, 6.2, 5.6);
      const dFront = smin(nf1.d, smin(nf2.d, nfp.d, 2.5), 3.5);

      if (dTorso > 0 && dHind > 0 && dFront > 0) continue;
      const idx = y * W + x;
      const dither = bayer(x, y);
      const n = snoise(x * 0.14, y * 0.14);

      const isHoof = y > 128;
      const isHind = dHind < 0.7 && (y > 96 || (dHind < dTorso + 1.5 && x < 54 && y > 84));
      const isFront = dFront < 0.7 && (y > 96 || (dFront < dTorso + 1.5 && x > 78 && x < 98 && y > 86));

      let lit = 0.56 - (y - 68) * 0.016 - (x - 66) * 0.004 + (n - 0.5) * 0.16;
      if (y < 64 && x > 52 && x < 98) lit += 0.18; // rounded dorsal highlight
      if (y > 90 && !isHind && !isFront) lit -= 0.24;
      if (isHind && x < 44 && y < 110) lit += 0.15;
      if (isFront && x > 82 && x < 92 && y < 110) lit += 0.12;
      if (x > 96 && y > 62 && y < 90 && Math.sin((x - 94) * 0.52) > 0.58) lit -= 0.14;

      if ((Math.abs(dHind) < 1.0 && x > 48 && y > 90 && y < 112) ||
          (Math.abs(dFront) < 1.0 && x < 79 && y > 90 && y < 114)) {
        bodyLayer.col[idx] = P.outD;
      } else if (isHoof) {
        if ((x === 47 || x === 93) && y > 132) bodyLayer.col[idx] = P.outD;
        else bodyLayer.col[idx] = pick(P.hoof, clamp(0.46 - (y - 128) * 0.06, 0.1, 0.85), dither);
      } else {
        bodyLayer.col[idx] = pick(P.hide, clamp(lit, 0.06, 0.94), dither);
      }
      bodyLayer.mat[idx] = 1;
    }
  }
  addOutline(farLegs, true);
  addOutline(bodyLayer, false);

  const baseBack = new Uint32Array(W * H);
  for (let i = 0; i < W * H; i++) baseBack[i] = bodyLayer.mat[i] ? bodyLayer.col[i] : farLegs.col[i];

  // 3. Fast pre-sampled crescent horns + broad head + wet muzzle! (init < 20ms!)
  const hw = 104, hh = 92, hcx = 38, hcy = 58;
  const hCol = new Uint32Array(hw * hh), hMat = new Uint8Array(hw * hh);

  // Pre-sample horn spline points ONCE for ultra-fast rendering!
  function sampleCurve(fn, count) {
    const arr = [];
    for (let k = 0; k <= count; k++) arr.push(fn(k / count));
    return arr;
  }
  const farHorn = sampleCurve((t) => ({
    x: 15 + 32 * t - 5 * t * t - 4 * Math.pow(t, 3),
    y: -11 - 4 * t - 26 * Math.pow(t, 2.0),
    r: 6.2 * (1 - 0.74 * t)
  }), 14);
  const nearHorn = sampleCurve((t) => ({
    x: 8 - 35 * t + 6 * t * t + 6 * Math.pow(t, 3),
    y: -11 + 3 * t - 34 * Math.pow(t, 1.9),
    r: 7.4 * (1 - 0.76 * t)
  }), 14);

  function stampHorn(pts, isNear) {
    for (let k = 0; k < pts.length - 1; k++) {
      const a = pts[k], b = pts[k + 1];
      const rad = Math.max(a.r, b.r) + 1.5;
      const x0 = Math.max(0, Math.floor(Math.min(a.x, b.x) - rad + hcx));
      const x1 = Math.min(hw - 1, Math.ceil(Math.max(a.x, b.x) + rad + hcx));
      const y0 = Math.max(0, Math.floor(Math.min(a.y, b.y) - rad + hcy));
      const y1 = Math.min(hh - 1, Math.ceil(Math.max(a.y, b.y) + rad + hcy));
      const tx = b.x - a.x, ty = b.y - a.y, len = Math.hypot(tx, ty) || 1;
      for (let j = y0; j <= y1; j++) {
        const ly = j - hcy;
        for (let i = x0; i <= x1; i++) {
          const lx = i - hcx;
          const s = distSeg(lx, ly, a.x, a.y, b.x, b.y);
          const r = a.r + (b.r - a.r) * s.t;
          if (s.d <= r) {
            const t = (k + s.t) / (pts.length - 1);
            const side = ((lx - a.x) * (-ty) + (ly - a.y) * tx) / len / Math.max(0.5, r);
            const rib = Math.sin(t * 42) * 0.16;
            const lit = clamp((isNear ? 0.74 : 0.62) - side * (isNear ? 0.25 : -0.15) + rib - (t < 0.1 ? 0.18 : 0), 0.12, 0.99);
            const id = j * hw + i;
            hCol[id] = (t < 0.05 && s.d > r - 1.2) ? P.outD : pick(P.horn, lit, bayer(i, j));
            hMat[id] = isNear ? 6 : 2;
          }
        }
      }
    }
  }
  // Far crescent horn sweeping right & curving upward
  stampHorn(farHorn, false);

  // Drooping buffalo ear + rounded massive head + broad wet nose pad
  for (let j = 28; j < hh; j++) {
    for (let i = 14; i < hw; i++) {
      const lx = i - hcx, ly = j - hcy;
      const id = j * hw + i;
      const dither = bayer(i, j);
      const n = snoise(i * 0.22, j * 0.22);

      const ear = distTap(lx, ly, 4, -5, -13, 0, 5.0, 3.6);
      if (ear.d <= 0) {
        const isIn = ly > -3.5 && ly < 1.2 && lx < 1 && lx > -10;
        hCol[id] = isIn ? pick(P.ear, clamp(0.62 - Math.abs(ly + 1) * 0.12, 0.18, 0.94), dither)
                        : pick(P.hide, clamp(0.36 - ly * 0.03, 0.08, 0.72), dither);
        hMat[id] = 3;
      }

      const skull = Math.hypot((lx - 13) / 16.5, (ly + 2) / 13.8) - 1;
      const cheek = distTap(lx, ly, 8, -1, 24, 8, 13.0, 10.6).d / 11.5;
      const muzzle = distTap(lx, ly, 21, 7, 33, 14, 11.2, 10.0).d / 10.5;
      const dHead = smin(skull, smin(cheek, muzzle, 0.28), 0.3);
      if (dHead <= 0) {
        const isMuzzle = (lx > 23 && ly > 4) || Math.hypot(lx - 31, ly - 14) < 8.8;
        let lit = 0.54 - ly * 0.018 - (lx - 13) * 0.01 + (n - 0.5) * 0.14;
        if (ly < -8 && lx > 4 && lx < 22) lit += 0.18;
        if (ly > 13 && !isMuzzle) lit -= 0.20;
        if (isMuzzle) {
          let mLit = 0.62 - (ly - 10) * 0.035 + (n - 0.5) * 0.08;
          if (Math.hypot(lx - 31, ly - 9) < 3.4) mLit += 0.26;
          if (Math.hypot(lx - 30, ly - 14) < 2.1 || Math.hypot(lx - 38, ly - 14) < 1.9) hCol[id] = P.outD;
          else if (ly > 18 && lx > 27 && lx < 38 && Math.abs(ly - 20) < 0.8) hCol[id] = P.outD;
          else hCol[id] = pick(P.nose, clamp(mLit, 0.15, 0.96), dither);
        } else {
          if (Math.abs(ear.d) < 1.1 && lx < 6 && ly > -8 && ly < 4) hCol[id] = P.outD;
          else hCol[id] = pick(P.hide, clamp(lit, 0.08, 0.92), dither);
        }
        hMat[id] = 4;
      }

      const ex = lx - 21, ey = ly + 1;
      const eQ = (ex * ex) / 10 + (ey * ey) / 7;
      if (eQ <= 1.2 && hMat[id] === 4) {
        if (eQ > 0.72 || ey <= -2) hCol[id] = P.outD;
        else if (ex === -1 && ey === -1) hCol[id] = P.white;
        else if (Math.abs(ex) < 2 && ey >= -1) hCol[id] = P.eyeDark;
        else hCol[id] = P.white;
        hMat[id] = 5;
      }
    }
  }
  // Near sweeping crescent horn over forehead root!
  stampHorn(nearHorn, true);

  const hOC = new Uint32Array(hCol), hOM = new Uint8Array(hMat);
  for (let j = 1; j < hh - 1; j++) {
    for (let i = 1; i < hw - 1; i++) {
      const id = j * hw + i;
      if (!hMat[id] && (hMat[id - 1] || hMat[id + 1] || hMat[id - hw] || hMat[id + hw])) {
        hOM[id] = 9; hOC[id] = j > hcy + 14 ? P.outD : P.outM;
      }
    }
  }

  function blitRotated(dst, col, mat, sw, sh, cx, cy, px, py, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const r = Math.ceil(Math.hypot(sw, sh) * 0.68);
    const x0 = Math.max(0, Math.floor(px - r)), x1 = Math.min(W - 1, Math.ceil(px + r));
    const y0 = Math.max(0, Math.floor(py - r)), y1 = Math.min(H - 1, Math.ceil(py + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - py;
      for (let x = x0; x <= x1; x++) {
        const dx = x - px;
        const sx = Math.round(dx * c + dy * s + cx);
        const sy = Math.round(-dx * s + dy * c + cy);
        if (sx >= 0 && sx < sw && sy >= 0 && sy < sh) {
          const si = sy * sw + sx;
          if (mat[si]) dst[y * W + x] = col[si];
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = frame % 54;
    const nod = pulse(t, 4, 19, 25, 44);
    const sway = Math.sin(t * Math.PI / 27);
    out.set(baseBack);

    // Bending tail swaying smoothly from rounded rump
    for (let j = 0; j < th; j++) {
      const ly = j - 6;
      const dxShift = Math.round(Math.max(0, ly) * sway * 0.14);
      const wy = 74 + ly;
      if (wy < 0 || wy >= H) continue;
      const sRow = j * tw, dRow = wy * W;
      for (let i = 0; i < tw; i++) {
        if (!tOM[sRow + i]) continue;
        const wx = 32 + (i - 22) + dxShift;
        if (wx >= 0 && wx < W) out[dRow + wx] = tOC[sRow + i];
      }
    }

    for (let i = 0; i < W * H; i++) if (bodyLayer.mat[i]) out[i] = bodyLayer.col[i];
    blitRotated(out, hOC, hOM, hw, hh, hcx, hcy, 100, 74 + Math.round(3 * nod), 0.13 * nod);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waterbuffalo_hi;
},
function(){
const proboscismonkey_hi = (() => {
  // テングザル　12fps・48コマ
  const W = 164, H = 164;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const out = new Uint32Array(img.data.buffer);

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
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy + 1e-6), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }
  function distTap(px, py, ax, ay, bx, by, ra, rb) {
    const s = distSeg(px, py, ax, ay, bx, by);
    return { d: s.d - (ra + (rb - ra) * s.t), t: s.t };
  }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function bayer(x, y) {
    const m = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    return m[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
  }

  const P = {
    outD: hex("#241628"), outM: hex("#3d222e"), outL: hex("#633123"),
    fur: [
      hex("#522316"), hex("#74311b"), hex("#984220"), hex("#be5628"),
      hex("#dd7035"), hex("#ef9049"), hex("#f9b26a"), hex("#ffd396")
    ],
    crm: [
      hex("#8e6c56"), hex("#b28d6e"), hex("#cfa984"), hex("#e6c49e"),
      hex("#f4dab8"), hex("#fcecd2"), hex("#fff8ea")
    ],
    skin: [
      hex("#8c3730"), hex("#b54d3d"), hex("#db6951"), hex("#f18a69"),
      hex("#fca984"), hex("#ffc7a6"), hex("#ffe3cc"), hex("#fff5ea")
    ],
    tail: [
      hex("#735644"), hex("#9a775c"), hex("#bc9777"), hex("#d8b590"),
      hex("#ecd0ab"), hex("#f9e6c7")
    ],
    white: hex("#fffef6"), eyeDark: hex("#1a1020"), iris: hex("#6b3c24")
  };
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * ramp.length + d * 0.44), 0, ramp.length - 1)];
  }
  function makeLayer() { return { col: new Uint32Array(W * H), mat: new Uint8Array(W * H) }; }
  function addOutline(layer, bottomHeavy) {
    const { col, mat } = layer;
    const oc = new Uint32Array(col), om = new Uint8Array(mat);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (mat[i]) continue;
        if (mat[i - 1] || mat[i + 1] || mat[i - W] || mat[i + W]) {
          om[i] = 9;
          oc[i] = bottomHeavy || y > 112 ? P.outD : (y < 42 ? P.outL : P.outM);
        }
      }
    }
    layer.col = oc; layer.mat = om;
  }

  // 1. Long graceful cream-tan tail looping smoothly left (no branch!)
  const bgLayer = makeLayer();
  const tailPts = [
    [60,127,6.0],[44,133,5.5],[29,130,5.0],[20,118,4.6],[19,102,4.3],
    [25,88,4.0],[37,85,3.7],[46,92,3.4],[47,102,2.9],[40,106,2.3]
  ];
  for (let y = 76; y < 144; y++) {
    for (let x = 12; x < 72; x++) {
      let bestD = 999;
      for (let k = 0; k < tailPts.length - 1; k++) {
        const a = tailPts[k], b = tailPts[k + 1];
        const s = distTap(x, y, a[0], a[1], b[0], b[1], a[2], b[2]);
        if (s.d < bestD) bestD = s.d;
      }
      if (bestD > 0) continue;
      const idx = y * W + x;
      const n = snoise(x * 0.25, y * 0.25);
      const lit = clamp(0.66 + bestD * 0.08 - (y - 95) * 0.008 + (n - 0.5) * 0.14, 0.12, 0.96);
      bgLayer.col[idx] = pick(P.tail, lit, bayer(x, y));
      bgLayer.mat[idx] = 1;
    }
  }
  addOutline(bgLayer, true);

  // 2. Seated hind leg + feet with cute separated toes
  const legLayer = makeLayer();
  for (let y = 84; y < 146; y++) {
    for (let x = 44; x < 140; x++) {
      const ff = distTap(x, y, 108, 130, 127, 135, 6.2, 4.9);
      const hip = distTap(x, y, 62, 118, 76, 102, 14.5, 13.5);
      const knee = distTap(x, y, 76, 102, 92, 108, 13.0, 10.2);
      const shin = distTap(x, y, 91, 109, 97, 131, 9.5, 6.5);
      const foot = distTap(x, y, 95, 133, 115, 136, 6.4, 5.2);
      const dNear = smin(smin(hip.d, knee.d, 3), smin(shin.d, foot.d, 3), 3);
      if (dNear > 0 && ff.d > 0) continue;
      const idx = y * W + x;
      const dither = bayer(x, y);
      const n = snoise(x * 0.25, y * 0.25);

      if (dNear <= ff.d) {
        const isFoot = (x > 99 && y > 128);
        let lit = 0.56 - (y - 102) * 0.015 - (x - 76) * 0.008 + (n - 0.5) * 0.16;
        if (y < 100 && x > 68 && x < 92) lit += 0.18;
        if (y > 128 && x < 98) lit -= 0.18;
        if (isFoot) {
          if (y > 134 && (x === 109 || x === 113 || x === 117)) legLayer.col[idx] = P.outD;
          else legLayer.col[idx] = pick(P.crm, clamp(lit + 0.12, 0.2, 0.86), dither);
        } else {
          legLayer.col[idx] = pick(P.fur, clamp(lit, 0.08, 0.90), dither);
        }
        legLayer.mat[idx] = 2;
      } else {
        legLayer.col[idx] = pick(P.crm, clamp(0.34 - (y - 130) * 0.04, 0.12, 0.52), dither);
        legLayer.mat[idx] = 1;
      }
    }
  }
  addOutline(legLayer, true);

  // 3. Plump creamy potbelly + russet back/shoulders + resting arm (NO boxed scarf!)
  const bw = 78, bh = 78, bcx = 38, bcy = 62;
  const bCol = new Uint32Array(bw * bh), bMat = new Uint8Array(bw * bh);
  for (let j = 0; j < bh; j++) {
    for (let i = 0; i < bw; i++) {
      const lx = i - bcx, ly = j - bcy;
      const back = distTap(lx, ly, -11, -8, -3, -46, 17.5, 14.8);
      const belly = Math.hypot((lx - 5) / 21.5, (ly + 19) / 22.5) - 1;
      const chest = Math.hypot((lx - 4) / 17.5, (ly + 39) / 15.5) - 1;
      const d = smin(back.d, smin(belly * 14, chest * 12, 4), 5);
      const arm = distTap(lx, ly, -6, -38, 12, -17, 8.2, 6.2);
      const hand = distTap(lx, ly, 12, -17, 23, -13, 5.8, 4.5);
      const dArm = smin(arm.d, hand.d, 2);
      if (d > 0 && dArm > 0) continue;

      const id = j * bw + i;
      const dither = bayer(i, j);
      const n = snoise(i * 0.24, j * 0.24);
      const furG = snoise(i * 0.45, j * 0.22);

      if (dArm <= 0 && (d > -2 || lx < 6 || ly > -21)) {
        const isHand = lx > 15;
        let lit = 0.56 - (ly + 30) * 0.015 + (furG - 0.5) * 0.16;
        if (Math.abs(dArm) < 1.0 && d < 0 && ly < -20 && lx > -4) bCol[id] = P.outM;
        else if (isHand && ly > -12 && (lx === 20 || lx === 23)) bCol[id] = P.outD;
        else bCol[id] = pick(isHand ? P.crm : P.fur, clamp(lit + (isHand ? 0.16 : 0), 0.12, 0.92), dither);
        bMat[id] = 3;
      } else {
        // Organic curved transition between russet back and fluffy pale cream potbelly!
        const splitX = -2 + Math.sin(ly * 0.12) * 3.0 + (furG - 0.5) * 3.5;
        const isBelly = lx > splitX && ly > -50 && ly < 2;
        if (isBelly) {
          const q = Math.hypot((lx - 7) / 18, (ly + 23) / 22);
          const lit = 0.88 - q * 0.34 - (ly > -6 ? 0.18 : 0) + (n - 0.5) * 0.1;
          bCol[id] = pick(P.crm, clamp(lit, 0.18, 0.99), dither);
        } else {
          const lit = 0.58 - (ly + 24) * 0.013 - lx * 0.008 + (furG - 0.5) * 0.16;
          bCol[id] = pick(P.fur, clamp(lit, 0.10, 0.90), dither);
        }
        bMat[id] = 2;
      }
    }
  }
  const bOC = new Uint32Array(bCol), bOM = new Uint8Array(bMat);
  for (let j = 1; j < bh - 1; j++) {
    for (let i = 1; i < bw - 1; i++) {
      const id = j * bw + i;
      if (!bMat[id] && (bMat[id - 1] || bMat[id + 1] || bMat[id - bw] || bMat[id + bw])) {
        bOM[id] = 9; bOC[id] = j > 52 ? P.outD : P.outM;
      }
    }
  }

  // 4. Round endearing monkey head with soft scalloped cream chin fluff (NO bandage bar!) + peach face mask!
  const headLayer = makeLayer();
  const hx = 92, hy = 48;
  for (let y = 18; y < 86; y++) {
    for (let x = 60; x < 126; x++) {
      const dx = x - hx, dy = y - hy;
      const skull = Math.hypot(dx / 19.5, (dy + 2) / 19.0) - 1;
      const ear = Math.hypot((dx + 18) / 5.4, (dy - 1) / 6.4) - 1;
      if (skull > 0 && ear > 0) continue;

      const idx = y * W + x;
      const dither = bayer(x, y);
      const n = snoise(x * 0.28, y * 0.28);
      const furEdge = Math.sin(x * 0.7) * 0.9 + (n - 0.5) * 1.4;

      if (ear <= 0 && skull > -0.1) {
        const isIn = Math.hypot((dx + 18) / 3, (dy - 1) / 3.8) < 1;
        headLayer.col[idx] = isIn ? pick(P.skin, 0.48, dither) : pick(P.fur, 0.36, dither);
        headLayer.mat[idx] = 2;
      } else {
        // Soft natural face mask + fluffy pale cream chin beard integrated smoothly into the rounded head!
        const faceMask = Math.hypot((dx - 6.5) / 13.0, (dy - 1.5) / 13.5) - 1;
        const isBeard = (dy > 11.5 + furEdge && dx > -10 && dx < 14);
        if (isBeard) {
          headLayer.col[idx] = pick(P.crm, clamp(0.84 - (dy - 12) * 0.045 + (n - 0.5) * 0.1, 0.24, 0.98), dither);
          headLayer.mat[idx] = 3;
        } else if (faceMask <= 0 && dy > -9) {
          let fLit = 0.70 - dy * 0.014 - Math.abs(dx - 8) * 0.014 + (n - 0.5) * 0.06;
          if (dy < -4 && dy > -8) fLit -= 0.15;
          if (dy > 9 && dy < 11.5 && dx > 3 && dx < 16 && Math.abs(dy - (10.2 + (dx - 10) * 0.08)) < 0.7) {
            headLayer.col[idx] = P.outM;
          } else {
            headLayer.col[idx] = pick(P.skin, clamp(fLit, 0.22, 0.96), dither);
          }
          headLayer.mat[idx] = 4;
        } else {
          // Warm reddish-orange monkey cap hair with crown highlight
          let cLit = 0.58 - dy * 0.022 - dx * 0.012 + (n - 0.5) * 0.16;
          if (dy < -11 && dx < 5) cLit += 0.18;
          headLayer.col[idx] = pick(P.fur, clamp(cLit, 0.10, 0.94), dither);
          headLayer.mat[idx] = 2;
        }
      }
    }
  }
  addOutline(headLayer, false);

  // 5. Iconic bulbous pendulous nose sprite blending smoothly into brow bridge!
  const nw = 44, nh = 48, ncx = 10, ncy = 10;
  const nCol = new Uint32Array(nw * nh), nMat = new Uint8Array(nw * nh);
  for (let j = 0; j < nh; j++) {
    for (let i = 0; i < nw; i++) {
      const lx = i - ncx, ly = j - ncy;
      const bridge = distTap(lx, ly, 0, -1, 11, 10, 5.2, 7.6);
      const bulb = Math.hypot((lx - 13) / 9.4, (ly - 17) / 11.6) - 1;
      if (smin(bridge.d, bulb * 9.5, 4) > 0) continue;
      const id = j * nw + i;
      const dither = bayer(i, j);
      const q = Math.hypot((lx - 10) / 8.5, (ly - 12) / 12.0);
      let lit = 0.88 - q * 0.42 - Math.max(0, ly - 17) * 0.045;
      if (Math.hypot(lx - 9, ly - 9) < 3.8) lit += 0.22;
      if (Math.hypot(lx - 10, ly - 23) < 2.1) nCol[id] = P.skin[0];
      else nCol[id] = pick(P.skin, clamp(lit, 0.16, 0.99), dither);
      nMat[id] = 1;
    }
  }
  const nOC = new Uint32Array(nCol), nOM = new Uint8Array(nMat);
  for (let j = 1; j < nh - 1; j++) {
    for (let i = 1; i < nw - 1; i++) {
      const id = j * nw + i;
      if (!nMat[id] && (nMat[id - 1] || nMat[id + 1] || nMat[id - nw] || nMat[id + nw])) {
        if (i < ncx + 4 && j < ncy + 4) continue; // blends softly into face between eyes
        nOM[id] = 2; nOC[id] = j > ncy + 16 ? P.outD : P.outM;
      }
    }
  }

  function blitStretch(dst, col, mat, sw, sh, cx, cy, px, py, sx, sy) {
    const dw = Math.round(sw * sx), dh = Math.round(sh * sy);
    const x0 = Math.round(px - cx * sx), y0 = Math.round(py - cy * sy);
    for (let j = 0; j < dh; j++) {
      const syi = Math.min(sh - 1, Math.floor(j / sy));
      const wy = y0 + j;
      if (wy < 0 || wy >= H) continue;
      const sRow = syi * sw, dRow = wy * W;
      for (let i = 0; i < dw; i++) {
        const sxi = Math.min(sw - 1, Math.floor(i / sx));
        if (!mat[sRow + sxi]) continue;
        const wx = x0 + i;
        if (wx >= 0 && wx < W) dst[dRow + wx] = col[sRow + sxi];
      }
    }
  }

  function blitRot(dst, col, mat, sw, sh, cx, cy, px, py, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const r = Math.ceil(Math.hypot(sw, sh) * 0.72);
    const x0 = Math.max(0, Math.floor(px - r)), x1 = Math.min(W - 1, Math.ceil(px + r));
    const y0 = Math.max(0, Math.floor(py - r)), y1 = Math.min(H - 1, Math.ceil(py + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - py;
      for (let x = x0; x <= x1; x++) {
        const dx = x - px;
        const sx = Math.round(dx * c + dy * s + cx);
        const sy = Math.round(-dx * s + dy * c + cy);
        if (sx >= 0 && sx < sw && sy >= 0 && sy < sh) {
          const si = sy * sw + sx;
          if (mat[si]) dst[y * W + x] = col[si];
        }
      }
    }
  }

  function drawEye(dst, cx, cy, closed, half) {
    if (closed) {
      for (let dx = -3; dx <= 3; dx++) {
        const y = cy + (Math.abs(dx) < 2 ? 1 : 0);
        dst[y * W + cx + dx] = P.outD;
      }
      return;
    }
    const ry = half ? 1 : 4;
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const q = (dx * dx) / 10 + (dy * dy) / (ry * ry + 0.5);
        if (q > 1.15) continue;
        const x = cx + dx, y = cy + dy;
        if (q > 0.85 || dy <= -ry) dst[y * W + x] = P.outD;
        else if (dx === -1 && dy === -1) dst[y * W + x] = P.white;
        else if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) dst[y * W + x] = P.eyeDark;
        else dst[y * W + x] = dy > 1 ? P.iris : P.white;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = frame % 48;
    const breath = pulse(t, 0, 18, 23, 43);
    const up = Math.round(3 * breath);
    out.set(bgLayer.col);

    blitStretch(out, bOC, bOM, bw, bh, bcx, bcy, 80, 122, 1 + 0.07 * breath, 1 + 0.085 * breath);
    for (let y = 84; y < 146; y++) {
      const r = y * W;
      for (let x = 44; x < 140; x++) if (legLayer.mat[r + x]) out[r + x] = legLayer.col[r + x];
    }

    const dyHead = -up;
    for (let y = 16; y < 90; y++) {
      const wy = y + dyHead;
      if (wy < 0 || wy >= H) continue;
      const sRow = y * W, dRow = wy * W;
      for (let x = 58; x < 130; x++) if (headLayer.mat[sRow + x]) out[dRow + x] = headLayer.col[sRow + x];
    }

    const closed = (t >= 18 && t <= 20);
    const half = (t === 17 || t === 21);
    drawEye(out, 95, 44 + dyHead, closed, half);
    drawEye(out, 110, 44 + dyHead, closed, half);

    blitRot(out, nOC, nOM, nw, nh, ncx, ncy, 102, 46 + dyHead, 0.14 * Math.sin(t * Math.PI / 12));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return proboscismonkey_hi;
},
function(){
const mandarinduck_hi = (() => {
  // オシドリ　12fps・44コマ (redesigned plump graceful silhouette!)
  const W = 164, H = 164;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const out = new Uint32Array(img.data.buffer);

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
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy + 1e-6), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }
  function distTap(px, py, ax, ay, bx, by, ra, rb) {
    const s = distSeg(px, py, ax, ay, bx, by);
    return { d: s.d - (ra + (rb - ra) * s.t), t: s.t };
  }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function bayer(x, y) {
    const m = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    return m[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
  }

  const P = {
    outD: hex("#211428"), outM: hex("#3b2139"),
    green: [
      hex("#0d2836"), hex("#12454c"), hex("#0e6b62"), hex("#139370"),
      hex("#39bc81"), hex("#78e0a1")
    ],
    maroon: [
      hex("#3d0f27"), hex("#631533"), hex("#8c1e41"), hex("#b52d52"), hex("#d64b67")
    ],
    bill: [hex("#6e1427"), hex("#a81e31"), hex("#dc343f"), hex("#f55e5a"), hex("#ff9688")],
    sail: [
      hex("#6b2b15"), hex("#9c3d19"), hex("#cd551e"), hex("#eb7c28"),
      hex("#faa537"), hex("#ffcb4f"), hex("#ffe87e"), hex("#fff6bd")
    ],
    buff: [hex("#8a6a4b"), hex("#b39069"), hex("#d4b488"), hex("#ecd3a8"), hex("#fbf0d4")],
    slate: [hex("#1c2536"), hex("#2c3c54"), hex("#445a75"), hex("#6b85a1"), hex("#9eb8cf")],
    white: [hex("#a9bed6"), hex("#cfe0f0"), hex("#eaf3fa"), hex("#fffef8")],
    leg: [hex("#8a3417"), hex("#c2521d"), hex("#eb822a"), hex("#ffb540"), hex("#ffdc72")],
    pupil: hex("#17101f")
  };
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * ramp.length + d * 0.42), 0, ramp.length - 1)];
  }
  function makeLayer() { return { col: new Uint32Array(W * H), mat: new Uint8Array(W * H) }; }
  function addOutline(layer, darkAll) {
    const { col, mat } = layer;
    const oc = new Uint32Array(col), om = new Uint8Array(mat);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (mat[i]) continue;
        if (mat[i - 1] || mat[i + 1] || mat[i - W] || mat[i + W]) {
          om[i] = 9;
          oc[i] = darkAll || y > 110 ? P.outD : P.outM;
        }
      }
    }
    layer.col = oc; layer.mat = om;
  }

  // 1. Cute SHORT orange webbed duck feet (duck sits low & plump!)
  const feetLayer = makeLayer();
  for (let y = 114; y < 146; y++) {
    for (let x = 52; x < 120; x++) {
      const lL = distTap(x, y, 70, 118, 68, 134, 3.8, 3.0);
      const tL1 = distTap(x, y, 68, 134, 60, 139, 3.0, 2.0);
      const tL2 = distTap(x, y, 68, 134, 80, 140, 3.2, 2.1);
      const dL = smin(lL.d, Math.min(tL1.d, tL2.d), 2.0);
      const webL = y > 134 && y < 140 && x > 62 && x < 78;

      const lR = distTap(x, y, 92, 118, 95, 134, 4.0, 3.1);
      const tR1 = distTap(x, y, 95, 134, 87, 139, 3.0, 2.0);
      const tR2 = distTap(x, y, 95, 134, 108, 140, 3.4, 2.2);
      const dR = smin(lR.d, Math.min(tR1.d, tR2.d), 2.0);
      const webR = y > 134 && y < 140 && x > 89 && x < 106;

      if (dL > 0 && dR > 0 && !webL && !webR) continue;
      const idx = y * W + x;
      const isBack = dL < dR || webL;
      feetLayer.col[idx] = pick(P.leg, clamp(0.68 - (y - 120) * 0.015 + (isBack ? -0.16 : 0.08), 0.1, 0.96), bayer(x, y));
      feetLayer.mat[idx] = 1;
    }
  }
  addOutline(feetLayer, true);

  // 2. Plump graceful duck boat-shaped body (rounded maroon breast, twin curved white-black bars, soft cream flanks!)
  const bodyLayer = makeLayer();
  for (let y = 58; y < 130; y++) {
    for (let x = 14; x < 126; x++) {
      // Smoothly tapered upturned tail
      const tail1 = distTap(x, y, 42, 96, 17, 78, 11.5, 2.2);
      const tail2 = distTap(x, y, 44, 100, 22, 90, 10.0, 2.5);
      // Plump rounded boat silhouette!
      const hull = Math.hypot((x - 71) / 39.0, (y - 98) / 25.5) - 1;
      const breast = Math.hypot((x - 95) / 22.0, (y - 92) / 23.5) - 1;
      const dBody = smin(hull * 18, breast * 15, 6);
      if (dBody > 0 && Math.min(tail1.d, tail2.d) > 0) continue;

      const idx = y * W + x;
      const dither = bayer(x, y);
      const n = snoise(x * 0.25, y * 0.25);

      if (Math.min(tail1.d, tail2.d) <= 0 && x < 42 && y < 104) {
        const barb = Math.sin((y + x * 0.6) * 1.1) * 0.1;
        bodyLayer.col[idx] = pick(P.green, clamp(0.46 - (y - 80) * 0.015 + barb, 0.08, 0.85), dither);
        bodyLayer.mat[idx] = 1;
        continue;
      }

      // Curved natural feather regions following rounded breast contour!
      const arc = Math.pow((y - 92) / 24, 2) * 8;
      const barCoord = x - (84 + arc);
      const isBelly = y > 109 + Math.sin((x - 72) * 0.05) * 2.5 && x > 44 && x < 102;
      const isWing = y < 86 + (72 - x) * 0.12 && x > 30 && x < 84;
      const isBreast = barCoord > 5;
      const isBars = barCoord >= -3.5 && barCoord <= 5 && y > 72 && y < 110;

      if (isBelly) {
        bodyLayer.col[idx] = pick(P.white, clamp(0.88 - (y - 109) * 0.05, 0.22, 0.99), dither);
      } else if (isBars) {
        // Signature twin curved black & white vertical breast bars!
        if ((barCoord > -2.0 && barCoord < 0.1) || (barCoord > 2.2 && barCoord < 4.2)) {
          bodyLayer.col[idx] = pick(P.white, 0.94, dither);
        } else {
          bodyLayer.col[idx] = P.outD;
        }
      } else if (isBreast) {
        const q = Math.hypot((x - 95) / 20, (y - 86) / 22);
        bodyLayer.col[idx] = pick(P.maroon, clamp(0.76 - q * 0.42 + (n - 0.5) * 0.08, 0.12, 0.98), dither);
      } else if (isWing) {
        // Sleek blue-green iridescent wing with bright white edge trim!
        if (Math.abs(y - (84 + (72 - x) * 0.12)) < 1.8 && x > 42 && x < 76) {
          bodyLayer.col[idx] = pick(P.white, 0.88, dither);
        } else {
          bodyLayer.col[idx] = pick(P.slate, clamp(0.56 - (y - 68) * 0.02 + Math.sin(x * 0.35 + y * 0.2) * 0.08, 0.12, 0.92), dither);
        }
      } else {
        // Curved golden-buff vermiculated flank feathers
        const wave = Math.sin(x * 0.62 + Math.pow((y - 95) / 14, 2) * 2.5);
        if (wave > 0.76 && y > 86 && y < 107) {
          bodyLayer.col[idx] = pick(P.sail, 0.44, dither);
        } else {
          bodyLayer.col[idx] = pick(P.buff, clamp(0.80 - (y - 86) * 0.02 + (n - 0.5) * 0.08, 0.22, 0.98), dither);
        }
      }
      bodyLayer.mat[idx] = 2;
    }
  }
  addOutline(bodyLayer, false);

  // 3. Sweeping yacht-sail ornamental wing feather (帆羽) rising smoothly from back (pivot 64, 86)
  const sw = 52, sh = 56, scx = 32, scy = 48;
  const sCol = new Uint32Array(sw * sh), sMat = new Uint8Array(sw * sh);
  for (let j = 0; j < sh; j++) {
    for (let i = 0; i < sw; i++) {
      const lx = i - scx, ly = j - scy;
      if (ly > 4 || ly < -41) continue;
      const u = clamp(-ly / 41, 0, 1);
      // Graceful curved fan sail tapering gracefully at top apex!
      const leftEdge = -22 * Math.sin(u * 1.15) - 5;
      const rightEdge = 10 - u * 28 + 7 * Math.sin(u * Math.PI);
      if (lx >= leftEdge && lx <= rightEdge) {
        const id = j * sw + i;
        const rel = (lx - leftEdge) / Math.max(1, rightEdge - leftEdge);
        if (rel < 0.14 || u > 0.91) sCol[id] = P.slate[0];
        else if (Math.abs(rel - 0.54) < 0.045 && u < 0.86) sCol[id] = P.white[3];
        else {
          const barb = Math.sin((lx * 0.45 + ly * 0.72) * 1.1) * 0.09;
          sCol[id] = pick(P.sail, clamp(0.45 + rel * 0.44 + u * 0.18 + barb, 0.16, 0.99), bayer(i, j));
        }
        sMat[id] = 1;
      }
    }
  }
  const sOC = new Uint32Array(sCol), sOM = new Uint8Array(sMat);
  for (let j = 1; j < sh - 1; j++) {
    for (let i = 1; i < sw - 1; i++) {
      const id = j * sw + i;
      if (!sMat[id] && (sMat[id - 1] || sMat[id + 1] || sMat[id - sw] || sMat[id + sw])) {
        sOM[id] = 2; sOC[id] = P.outD;
      }
    }
  }

  // 4. Redesigned graceful duck head: rounded glossy emerald crown flowing to crest, tapered white eye-stripe, feathered orange ruff!
  const headLayer = makeLayer();
  const hcx = 99, hcy = 50;
  for (let y = 20; y < 94; y++) {
    for (let x = 60; x < 146; x++) {
      const dx = x - hcx, dy = y - hcy;
      const crown = Math.hypot(dx / 17.0, (dy + 2) / 16.0) - 1;
      // Sleek tapered crest sweeping back gracefully (NO blocky hat!)
      const crest = distTap(x, y, 95, 39, 64, 52, 11.2, 2.0).d;
      // Neck flowing organically down into maroon breast
      const neck = distTap(x, y, 96, 56, 94, 80, 14.5, 17.0).d;
      // Feathered serrated orange cheek hackles fanning down-left!
      const ruff1 = distTap(x, y, 102, 54, 79, 68, 10.0, 2.8 + Math.sin(y * 0.95) * 1.4).d;
      const ruff2 = distTap(x, y, 99, 59, 83, 76, 9.6, 3.0 + Math.cos(y * 0.9) * 1.2).d;
      const ruff3 = distTap(x, y, 96, 63, 88, 82, 8.8, 3.2).d;
      const dRuff = Math.min(ruff1, Math.min(ruff2, ruff3));
      // Glossy coral-red duck bill
      const billU = distTap(x, y, 113, 48, 134, 53, 5.8, 2.6);
      const billL = distTap(x, y, 113, 53, 131, 55, 3.8, 1.9);
      const dBill = smin(billU.d, billL.d, 1.8);

      const dHead = smin(crown * 14, Math.min(crest, neck), 4.5);
      if (dHead > 0 && dRuff > 0 && dBill > 0) continue;

      const idx = y * W + x;
      const dither = bayer(x, y);
      const n = snoise(x * 0.25, y * 0.25);

      if (dBill <= 0 && dx > 12) {
        const isNail = x > 129 && y < 55;
        if (Math.abs(y - (52.4 + (x - 113) * 0.11)) < 0.7) headLayer.col[idx] = P.outD;
        else if (isNail) headLayer.col[idx] = pick(P.white, 0.95, dither);
        else headLayer.col[idx] = pick(P.bill, clamp(0.76 - (y - 48) * 0.08, 0.18, 0.99), dither);
        headLayer.mat[idx] = 5;
      } else if (dRuff <= 0 && (dy > 5 || (dx < -4 && dy > -1))) {
        const barb = Math.sin((dx * 0.35 + dy * 0.85) * 1.15) * 0.16;
        headLayer.col[idx] = pick(P.sail, clamp(0.68 - (dy - 5) * 0.015 + barb + (n - 0.5) * 0.08, 0.14, 0.99), dither);
        headLayer.mat[idx] = 4;
      } else {
        // Tapered gracefully curving white brow ribbon!
        const browY = 44 + Math.max(0, 99 - x) * 0.22 + Math.pow(Math.max(0, 92 - x) * 0.07, 2);
        const browHalf = 5.4 * clamp((x - 66) / 34, 0.22, 1.0);
        const isBrow = Math.abs(y - browY) < browHalf && x > 69 && x < 115;
        const isCheekW = x > 98 && x < 116 && y > 46 && y < 56;
        if (isBrow || isCheekW) {
          headLayer.col[idx] = pick(P.white, clamp(0.92 - Math.max(0, y - browY) * 0.05 - (x < 80 ? 0.18 : 0), 0.28, 0.99), dither);
        } else {
          // Glossy iridescent emerald crown & deep teal nape
          const gLit = y < browY - 2 ? 0.64 - (y - 34) * 0.025 + Math.sin(dx * 0.25) * 0.1 : 0.32 + (n - 0.5) * 0.12;
          headLayer.col[idx] = pick(P.green, clamp(gLit, 0.10, 0.96), dither);
        }
        headLayer.mat[idx] = 3;
      }
    }
  }
  addOutline(headLayer, false);
  // Bright dark duck eye with golden ring + crisp highlight
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const q = Math.hypot(dx, dy);
      if (q > 4.2) continue;
      const x = 107 + dx, y = 46 + dy;
      if (dx === -1 && dy === -1) headLayer.col[y * W + x] = P.white[3];
      else if (q < 2.6) headLayer.col[y * W + x] = P.pupil;
      else headLayer.col[y * W + x] = P.sail[5];
      headLayer.mat[y * W + x] = 6;
    }
  }

  const baseBack = new Uint32Array(W * H);
  for (let i = 0; i < W * H; i++) baseBack[i] = bodyLayer.mat[i] ? bodyLayer.col[i] : feetLayer.col[i];

  function blitRot(dst, col, mat, sw, sh, cx, cy, px, py, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const r = Math.ceil(Math.hypot(sw, sh) * 0.72);
    const x0 = Math.max(0, Math.floor(px - r)), x1 = Math.min(W - 1, Math.ceil(px + r));
    const y0 = Math.max(0, Math.floor(py - r)), y1 = Math.min(H - 1, Math.ceil(py + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - py;
      for (let x = x0; x <= x1; x++) {
        const dx = x - px;
        const sx = Math.round(dx * c + dy * s + cx);
        const sy = Math.round(-dx * s + dy * c + cy);
        if (sx >= 0 && sx < sw && sy >= 0 && sy < sh) {
          const si = sy * sw + sx;
          if (mat[si]) dst[y * W + x] = col[si];
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = frame % 44;
    const nod = pulse(t, 4, 14, 17, 33);
    const fan = pulse(t, 9, 19, 23, 40);
    out.set(baseBack);

    blitRot(out, sOC, sOM, sw, sh, scx, scy, 64, 88, -0.26 * fan);

    const dxH = -Math.round(5 * nod);
    const dyH = Math.round(3 * nod);
    for (let y = 18; y < 96; y++) {
      const wy = y + dyH;
      if (wy < 0 || wy >= H) continue;
      const sRow = y * W, dRow = wy * W;
      for (let x = 58; x < 148; x++) {
        if (!headLayer.mat[sRow + x]) continue;
        const wx = x + dxH;
        if (wx >= 0 && wx < W) out[dRow + wx] = headLayer.col[sRow + x];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mandarinduck_hi;
},
function(){
const mackerel_hi = (() => {
  // サバ　12fps・24コマ (refined wavy tiger stripes, brighter metallic turquoise & larger eye!)
  const W = 164, H = 164;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const out = new Uint32Array(img.data.buffer);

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
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy + 1e-6), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }
  function distTap(px, py, ax, ay, bx, by, ra, rb) {
    const s = distSeg(px, py, ax, ay, bx, by);
    return { d: s.d - (ra + (rb - ra) * s.t), t: s.t };
  }
  function bayer(x, y) {
    const m = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    return m[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
  }

  const P = {
    outD: hex("#121f36"), outM: hex("#18324f"),
    back: [
      hex("#0e243b"), hex("#123959"), hex("#0b5e70"), hex("#0a858a"),
      hex("#1cb3a5"), hex("#4ee0c4"), hex("#96f5de")
    ],
    silver: [
      hex("#4e607e"), hex("#7489ab"), hex("#9ab0cf"), hex("#c1d2e8"),
      hex("#e1ecf7"), hex("#f3f8fd"), hex("#ffffff")
    ],
    fin: [hex("#213854"), hex("#3a5d7c"), hex("#658aa8"), hex("#9bc0d6"), hex("#d2ebf5")],
    gold: [hex("#a37c2a"), hex("#e3be45"), hex("#ffeb85")],
    stripe: hex("#122640"), pupil: hex("#0e1320"), white: hex("#ffffff")
  };
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * ramp.length + d * 0.44), 0, ramp.length - 1)];
  }
  function makeLayer() { return { col: new Uint32Array(W * H), mat: new Uint8Array(W * H) }; }
  function addOutline(layer) {
    const { col, mat } = layer;
    const oc = new Uint32Array(col), om = new Uint8Array(mat);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (mat[i]) continue;
        if (mat[i - 1] || mat[i + 1] || mat[i - W] || mat[i + W]) {
          om[i] = 9; oc[i] = y > 92 ? P.outD : P.outM;
        }
      }
    }
    layer.col = oc; layer.mat = om;
  }

  // Forked sharp caudal fin sprite
  const tw = 40, th = 62, tcx = 36, tcy = 31;
  const tCol = new Uint32Array(tw * th), tMat = new Uint8Array(tw * th);
  for (let j = 0; j < th; j++) {
    for (let i = 0; i < tw; i++) {
      const lx = i - tcx, ly = j - tcy;
      const up = distTap(lx, ly, 0, 0, -26, -24, 5.2, 1.4);
      const lo = distTap(lx, ly, 0, 0, -26, 24, 5.2, 1.4);
      const midNotch = (lx > -12 && lx <= 0 && Math.abs(ly) < Math.abs(lx) * 0.72 + 2);
      if (up.d > 0 && lo.d > 0 && !midNotch) continue;
      const id = j * tw + i;
      const ray = Math.sin((Math.atan2(ly, -lx) * 28)) * 0.14;
      tCol[id] = pick(P.back, clamp(0.48 + ray + (lx > -10 ? 0.15 : -0.05) - (ly > 0 ? 0.12 : 0), 0.1, 0.94), bayer(i, j));
      tMat[id] = 1;
    }
  }
  const tOC = new Uint32Array(tCol), tOM = new Uint8Array(tMat);
  for (let j = 1; j < th - 1; j++) {
    for (let i = 1; i < tw - 1; i++) {
      const id = j * tw + i;
      if (!tMat[id] && (tMat[id - 1] || tMat[id + 1] || tMat[id - tw] || tMat[id + tw])) {
        tOM[id] = 2; tOC[id] = P.outD;
      }
    }
  }

  // Main sleek body with iconic continuous wavy oblique mackerel tiger stripes!
  const fishLayer = makeLayer();
  const cy = 82;
  for (let y = 38; y < 126; y++) {
    for (let x = 36; x < 156; x++) {
      const u = (x - 40) / 106;
      const idx = y * W + x;
      const dither = bayer(x, y);
      const n = snoise(x * 0.22, y * 0.22);

      // Slightly rounder authentic mackerel snout (no needle tip!)
      let halfH = 0;
      if (u >= 0 && u <= 1.0) {
        halfH = 23.6 * Math.sin(Math.pow(u, 0.72) * Math.PI) * (0.24 + 0.76 * Math.pow(Math.sin(u * Math.PI), 0.22));
        if (u < 0.08) halfH = Math.max(halfH, 3.8 + u * 20);
        if (u > 0.92) halfH = Math.max(halfH, 4.2 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.92) / 0.08, 2))));
      }
      const dy = y - cy;
      const inBody = (u >= 0 && u <= 1.0 && Math.abs(dy) <= halfH);

      const d1 = (x > 84 && x < 104 && dy < -halfH + 2 && dy > -halfH - (1 - Math.abs(x - 95) / 10) * 16 - (96 - x) * 0.45);
      const d2 = (x > 64 && x < 79 && dy < -halfH + 2 && dy > -halfH - Math.max(0, 10 - (75 - x) * 0.45));
      const af = (x > 64 && x < 79 && dy > halfH - 2 && dy < halfH + Math.max(0, 9 - (75 - x) * 0.42));
      let finlet = false;
      for (const fx of [46, 51, 56, 61]) {
        if (Math.abs(x - fx) <= 1.3 && Math.abs(dy) > halfH - 1 && Math.abs(dy) < halfH + 3.4) finlet = true;
      }
      const pf = (x > 94 && x < 107 && dy > halfH - 2 && dy < halfH + Math.max(0, 9 - (103 - x) * 0.4));
      if (!inBody && !d1 && !d2 && !af && !finlet && !pf) continue;

      if (!inBody) {
        const ray = Math.sin(x * 0.95 + y * 0.35) * 0.14;
        fishLayer.col[idx] = pick(P.fin, clamp(0.56 + ray - (dy > 0 ? 0.15 : 0), 0.16, 0.95), dither);
        fishLayer.mat[idx] = 1;
        continue;
      }

      const ny = dy / Math.max(1, halfH);
      const bandBorder = 0.0 + Math.sin(u * 10) * 0.025;
      const isBack = ny < bandBorder;
      const isHead = x > 117;

      if (isBack) {
        // Signature sleek oblique wavy tiger stripes descending from spine!
        const phase = (x + dy * 0.65 + Math.sin(y * 0.32) * 3.0 + Math.sin(x * 0.08) * 2.0) * 0.62;
        const isStripe = (!isHead && Math.sin(phase) > 0.46) || (x > 117 && x < 134 && ny < -0.58 && Math.sin(phase) > 0.55);
        const bLit = clamp(0.74 - Math.abs(ny + 0.45) * 0.62 + (n - 0.5) * 0.06, 0.14, 0.98);
        fishLayer.col[idx] = isStripe ? P.stripe : pick(P.back, bLit, dither);
      } else {
        const scale = Math.sin(x * 1.25) * Math.sin(y * 1.15) * 0.035;
        let sLit = 0.90 - Math.pow(ny - 0.16, 2) * 0.92 + scale;
        if (ny > 0.72) sLit -= (ny - 0.72) * 0.85;
        if (Math.abs(ny - bandBorder) < 0.08) sLit += 0.12;
        fishLayer.col[idx] = pick(P.silver, clamp(sLit, 0.14, 0.99), dither);
      }
      if (x > 134 && Math.abs(dy - (x - 134) * 0.15) < 0.85) fishLayer.col[idx] = P.outD;
      const pec = distTap(x, y, 111, 86, 95, 93, 4.0, 1.3);
      if (pec.d <= 0) fishLayer.col[idx] = pick(P.fin, clamp(0.68 - (y - 86) * 0.04, 0.28, 0.96), dither);
      fishLayer.mat[idx] = 2;
    }
  }
  addOutline(fishLayer);

  // Larger expressive mackerel eye with golden ring & double white gleam!
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      const q = Math.hypot(dx, dy);
      if (q > 6.8) continue;
      const x = 130 + dx, y = 78 + dy;
      if (q > 5.7) fishLayer.col[y * W + x] = P.outD;
      else if (q > 4.2) fishLayer.col[y * W + x] = pick(P.gold, 0.72 - dy * 0.09, 0);
      else if ((dx === -1 || dx === -2) && dy === -2) fishLayer.col[y * W + x] = P.white;
      else if (dx === -2 && dy === -1) fishLayer.col[y * W + x] = P.white;
      else fishLayer.col[y * W + x] = P.pupil;
    }
  }

  // Gill cover sprite
  const gw = 16, gh = 28;
  const gCol = new Uint32Array(gw * gh), gMat = new Uint8Array(gw * gh);
  for (let j = 0; j < gh; j++) {
    const dy = j - 14;
    const curveX = 11 - (dy * dy) / 26;
    for (let i = 0; i < gw; i++) {
      if (Math.abs(i - curveX) <= 1.8 && Math.abs(dy) < 12.5) {
        const id = j * gw + i;
        gCol[id] = i < curveX - 0.6 ? P.outM : (dy < 0 ? P.back[3] : P.silver[5]);
        gMat[id] = 1;
      }
    }
  }

  function blitRot(dst, col, mat, sw, sh, cx, cy, px, py, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const r = Math.ceil(Math.hypot(sw, sh) * 0.72);
    const x0 = Math.max(0, Math.floor(px - r)), x1 = Math.min(W - 1, Math.ceil(px + r));
    const y0 = Math.max(0, Math.floor(py - r)), y1 = Math.min(H - 1, Math.ceil(py + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - py;
      for (let x = x0; x <= x1; x++) {
        const dx = x - px;
        const sx = Math.round(dx * c + dy * s + cx);
        const sy = Math.round(-dx * s + dy * c + cy);
        if (sx >= 0 && sx < sw && sy >= 0 && sy < sh) {
          const si = sy * sw + sx;
          if (mat[si]) dst[y * W + x] = col[si];
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = frame % 24;
    const stroke = Math.sin(t * Math.PI / 6);
    const driftX = Math.round(2 * Math.sin(t * Math.PI / 12));
    const driftY = -Math.round(2 * Math.sin(t * Math.PI / 12));
    out.fill(0);

    blitRot(out, tOC, tOM, tw, th, tcx, tcy, 44 + driftX, 82 + driftY, stroke * 0.30);

    for (let y = 36; y < 128; y++) {
      const wy = y + driftY;
      if (wy < 0 || wy >= H) continue;
      const sRow = y * W, dRow = wy * W;
      for (let x = 34; x < 158; x++) {
        if (!fishLayer.mat[sRow + x]) continue;
        const wx = x + driftX;
        if (wx >= 0 && wx < W) out[dRow + wx] = fishLayer.col[sRow + x];
      }
    }

    const gillOpen = Math.round(3 * pulse(t, 1, 7, 10, 19));
    for (let j = 0; j < gh; j++) {
      const wy = 84 + (j - 14) + driftY;
      if (wy < 0 || wy >= H) continue;
      const sRow = j * gw, dRow = wy * W;
      for (let i = 0; i < gw; i++) {
        if (!gMat[sRow + i]) continue;
        const wx = 112 + i - gillOpen + driftX;
        if (wx >= 0 && wx < W) {
          if (gillOpen >= 2 && i < 10 && j > 10 && j < 20) out[dRow + wx + 1] = P.outD;
          out[dRow + wx] = gCol[sRow + i];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mackerel_hi;
},
function(){
const angelfish_hi = (() => {
  // エンゼルフィッシュ　12fps・40コマ (seamless rippling fins & continuous black stripes!)
  const W = 164, H = 164;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const out = new Uint32Array(img.data.buffer);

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
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy + 1e-6), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }
  function distTap(px, py, ax, ay, bx, by, ra, rb) {
    const s = distSeg(px, py, ax, ay, bx, by);
    return { d: s.d - (ra + (rb - ra) * s.t), t: s.t };
  }
  function bayer(x, y) {
    const m = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    return m[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
  }

  const P = {
    outD: hex("#1e1829"), outM: hex("#312c47"),
    silver: [
      hex("#4a4c66"), hex("#69708f"), hex("#8c9bb8"), hex("#b4c6de"),
      hex("#d8e6f5"), hex("#eef5fc"), hex("#ffffff")
    ],
    bar: [hex("#1a1524"), hex("#252036"), hex("#37324f"), hex("#4d4769")],
    gold: [hex("#8f5222"), hex("#c7782c"), hex("#f0a83a"), hex("#ffd466"), hex("#fff0a8")],
    fin: [hex("#383952"), hex("#5a627d"), hex("#8694b0"), hex("#b5c6de"), hex("#dfecf8")],
    eyeRed: [hex("#6b1b28"), hex("#c42f3e"), hex("#ff6666")],
    pupil: hex("#120d1a"), white: hex("#ffffff")
  };
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * ramp.length + d * 0.44), 0, ramp.length - 1)];
  }
  function makeLayer() { return { col: new Uint32Array(W * H), mat: new Uint8Array(W * H) }; }
  function addOutline(layer) {
    const { col, mat } = layer;
    const oc = new Uint32Array(col), om = new Uint8Array(mat);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (mat[i]) continue;
        if (mat[i - 1] || mat[i + 1] || mat[i - W] || mat[i + W]) {
          om[i] = 9; oc[i] = P.outD;
        }
      }
    }
    layer.col = oc; layer.mat = om;
  }

  // Caudal fin sprite
  const tw = 38, th = 64, tcx = 34, tcy = 32;
  const tCol = new Uint32Array(tw * th), tMat = new Uint8Array(tw * th);
  for (let j = 0; j < th; j++) {
    for (let i = 0; i < tw; i++) {
      const lx = i - tcx, ly = j - tcy;
      if (lx > 2 || lx < -29) continue;
      const u = -lx / 28;
      const halfSpan = 8 + 15 * Math.pow(u, 0.85) + 4 * Math.pow(u, 3);
      if (Math.abs(ly) <= halfSpan && lx >= -24 + 5 * (1 - Math.abs(ly) / Math.max(1, halfSpan))) {
        const id = j * tw + i;
        const ray = Math.sin(Math.atan2(ly, -lx) * 32) * 0.14;
        const band = (lx > -11 && lx < -4) ? -0.18 : 0;
        tCol[id] = pick(P.fin, clamp(0.62 + ray + band - u * 0.25, 0.12, 0.95), bayer(i, j));
        tMat[id] = 1;
      }
    }
  }
  const tOC = new Uint32Array(tCol), tOM = new Uint8Array(tMat);
  for (let j = 1; j < th - 1; j++) {
    for (let i = 1; i < tw - 1; i++) {
      const id = j * tw + i;
      if (!tMat[id] && (tMat[id - 1] || tMat[id + 1] || tMat[id - tw] || tMat[id + tw])) {
        tOM[id] = 2; tOC[id] = P.outD;
      }
    }
  }

  // Unified stripe curve function so body stripes flow SEAMLESSLY into dorsal & anal fins!
  function stripeMatch(x, y) {
    const dy = y - 80;
    const curve = Math.pow(Math.abs(dy) / 36, 1.55) * -9.5;
    if (Math.abs(x - (62 + curve * 0.7)) < 3.4) return true;
    if (Math.abs(x - (79 + curve * 0.95)) < 4.9) return true;
    if (Math.abs(x - (97 + curve * 0.75)) < 4.5) return true;
    if (Math.abs(dy) < 35 && Math.abs(x - (115 + curve * 0.45)) < 3.4) return true;
    return false;
  }

  // Tall graceful dorsal & anal fins anchored deeply into torso (zero seams or tears!)
  const finLayer = makeLayer();
  for (let y = 14; y < 78; y++) {
    const u = clamp((68 - y) / 52, 0, 1);
    const xRight = 104 - 56 * Math.pow(u, 0.76) - 3 * Math.sin(u * Math.PI);
    const xLeft = 60 - 16 * Math.pow(u, 1.35) + 3 * Math.sin(u * 2.0);
    for (let x = Math.floor(xLeft); x <= Math.ceil(xRight); x++) {
      if (x < 0 || x >= W) continue;
      const idx = y * W + x;
      const ray = Math.sin((x - 52) * 0.65 + y * 0.25) * 0.14;
      const isBar = stripeMatch(x, y);
      if (isBar) finLayer.col[idx] = pick(P.bar, clamp(0.45 + ray * 0.45, 0.08, 0.85), bayer(x, y));
      else if (x > xRight - 6 && u > 0.1 && u < 0.72) finLayer.col[idx] = pick(P.gold, clamp(0.68 + ray, 0.22, 0.96), bayer(x, y));
      else finLayer.col[idx] = pick(P.fin, clamp(0.68 + ray - u * 0.22, 0.18, 0.96), bayer(x, y));
      finLayer.mat[idx] = 1;
    }
  }
  for (let y = 84; y < 149; y++) {
    const u = clamp((y - 94) / 53, 0, 1);
    const xRight = 100 - 52 * Math.pow(u, 0.78) - 3 * Math.sin(u * Math.PI);
    const xLeft = 60 - 16 * Math.pow(u, 1.35) + 3 * Math.sin(u * 2.0);
    for (let x = Math.floor(xLeft); x <= Math.ceil(xRight); x++) {
      if (x < 0 || x >= W) continue;
      const idx = y * W + x;
      const ray = Math.sin((x - 52) * 0.65 - y * 0.25) * 0.14;
      const isBar = stripeMatch(x, y);
      finLayer.col[idx] = isBar
        ? pick(P.bar, clamp(0.40 + ray * 0.45, 0.06, 0.78), bayer(x, y))
        : pick(P.fin, clamp(0.58 + ray - u * 0.24, 0.12, 0.92), bayer(x, y));
      finLayer.mat[idx] = 1;
    }
  }
  addOutline(finLayer);

  // Pearly silver diamond body
  const fishLayer = makeLayer();
  const bx = 92, by = 80;
  for (let y = 40; y < 120; y++) {
    for (let x = 48; x < 140; x++) {
      const dx = x - bx, dy = y - by;
      const diamond = Math.pow(Math.abs(dx / 36.0), 1.15) + Math.pow(Math.abs(dy / 33.0), 1.25);
      const snout = distTap(x, y, 114, 78, 134, 80, 9.0, 2.2).d;
      if (diamond > 1.0 && snout > 0) continue;

      const idx = y * W + x;
      const dither = bayer(x, y);
      const n = snoise(x * 0.25, y * 0.25);
      const isBar = stripeMatch(x, y);
      const isCrown = (dy < -13 && x > 86 && x < 120 && !isBar);

      let lit = 0.88 - Math.hypot((dx - 6) / 34, (dy + 10) / 30) * 0.46 + (n - 0.5) * 0.07;
      lit += Math.sin((x + y) * 0.9) * Math.sin((x - y) * 0.9) * 0.03;

      if (isBar) fishLayer.col[idx] = pick(P.bar, clamp(lit * 0.72, 0.05, 0.82), dither);
      else if (isCrown) fishLayer.col[idx] = pick(P.gold, clamp(lit * 0.92, 0.22, 0.98), dither);
      else fishLayer.col[idx] = pick(P.silver, clamp(lit, 0.14, 0.99), dither);

      if (x > 125 && Math.abs(dy - (x - 125) * 0.15) < 0.7) fishLayer.col[idx] = P.outD;
      if (x > 106 && x < 112 && Math.abs(dy - 4) < 10 && Math.abs(x - (109 - dy * dy * 0.03)) < 0.8) fishLayer.col[idx] = P.outM;
      const pec = distTap(x, y, 106, 86, 89, 92, 4.5, 1.4);
      if (pec.d <= 0) fishLayer.col[idx] = pick(P.fin, clamp(0.75 + Math.sin((x + y) * 1.1) * 0.12, 0.28, 0.98), dither);
      fishLayer.mat[idx] = 2;
    }
  }
  addOutline(fishLayer);

  // Larger sparkling red-amber ringed eye!
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      const q = Math.hypot(dx, dy);
      if (q > 5.6) continue;
      const x = 115 + dx, y = 76 + dy;
      if (q > 4.6) fishLayer.col[y * W + x] = P.outD;
      else if (q > 3.1) fishLayer.col[y * W + x] = pick(P.eyeRed, 0.72 - dy * 0.1, 0);
      else if ((dx === -1 || dx === -2) && dy === -1) fishLayer.col[y * W + x] = P.white;
      else fishLayer.col[y * W + x] = P.pupil;
    }
  }

  function blitRot(dst, col, mat, sw, sh, cx, cy, px, py, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const r = Math.ceil(Math.hypot(sw, sh) * 0.72);
    const x0 = Math.max(0, Math.floor(px - r)), x1 = Math.min(W - 1, Math.ceil(px + r));
    const y0 = Math.max(0, Math.floor(py - r)), y1 = Math.min(H - 1, Math.ceil(py + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - py;
      for (let x = x0; x <= x1; x++) {
        const dx = x - px;
        const sx = Math.round(dx * c + dy * s + cx);
        const sy = Math.round(-dx * s + dy * c + cy);
        if (sx >= 0 && sx < sw && sy >= 0 && sy < sh) {
          const si = sy * sw + sx;
          if (mat[si]) dst[y * W + x] = col[si];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 40;
    const wave = Math.sin(t * Math.PI / 20);
    const bob = -Math.round(3 * wave);
    out.fill(0);

    blitRot(out, tOC, tOM, tw, th, tcx, tcy, 58, 80 + bob, 0.19 * Math.sin(t * Math.PI / 10));

    // Smooth rippling starting gently from outside body margin (dist > 34) -> ZERO seam break!
    for (let y = 12; y < 152; y++) {
      const dist = Math.max(0, Math.abs(y - 80) - 34);
      const dxShift = Math.round(0.16 * dist * wave);
      const wy = y + bob;
      if (wy < 0 || wy >= H) continue;
      const sRow = y * W, dRow = wy * W;
      for (let x = 26; x < 120; x++) {
        if (!finLayer.mat[sRow + x]) continue;
        const wx = x + dxShift;
        if (wx >= 0 && wx < W) out[dRow + wx] = finLayer.col[sRow + x];
      }
    }

    // Two clearly separated graceful trailing pelvic filaments!
    for (let f = 0; f < 2; f++) {
      const ox = f === 0 ? 103 : 114;
      const oy = f === 0 ? 106 : 102;
      const len = f === 0 ? 44 : 40;
      const xSpread = f === 0 ? -34 : -22;
      for (let k = 0; k <= len; k++) {
        const u = k / len;
        const sway = Math.sin(t * Math.PI / 20 - u * 2.2 + f * 0.7) * (u * 5.0);
        const px = Math.round(ox + Math.pow(u, 1.3) * xSpread + sway);
        const py = Math.round(oy + u * 38 + bob);
        if (px >= 1 && px < W - 1 && py >= 1 && py < H - 1) {
          out[py * W + px] = P.outD;
          out[py * W + px - 1] = u < 0.35 ? P.silver[5] : P.silver[3];
          if (u < 0.55) out[(py + 1) * W + px] = P.outD;
        }
      }
    }

    for (let y = 38; y < 122; y++) {
      const wy = y + bob;
      if (wy < 0 || wy >= H) continue;
      const sRow = y * W, dRow = wy * W;
      for (let x = 44; x < 142; x++) if (fishLayer.mat[sRow + x]) out[dRow + x] = fishLayer.col[sRow + x];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return angelfish_hi;
},
function(){
const gurnard_hi = (() => {
  // ホウボウ　12fps・48コマ (enlarged vibrant butterfly pectoral fan fin + sharper armored head & eye!)
  const W = 164, H = 164;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const out = new Uint32Array(img.data.buffer);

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
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function bayer(x, y) {
    const m = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    return m[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
  }

  const P = {
    outD: hex("#2b1420"), outM: hex("#4d1d24"), outBlue: hex("#0d2240"),
    red: [
      hex("#521621"), hex("#821e26"), hex("#ba2f23"), hex("#e34624"),
      hex("#f76b3b"), hex("#ff9663"), hex("#ffc499")
    ],
    head: [
      hex("#662b1c"), hex("#964223"), hex("#c7622e"), hex("#e68c45"),
      hex("#f7b96a"), hex("#ffe09e")
    ],
    belly: [hex("#94624c"), hex("#c99679"), hex("#ebd0b8"), hex("#fff2e2")],
    green: [
      hex("#0d332a"), hex("#125c42"), hex("#1a874d"), hex("#40be58"),
      hex("#86e366"), hex("#cff790")
    ],
    blue: [hex("#103269"), hex("#1668cf"), hex("#2ea8ff"), hex("#7de0ff")],
    turq: [hex("#0a6e7d"), hex("#16bcc4"), hex("#63faf0")],
    gold: [hex("#a36b1c"), hex("#e8ad32"), hex("#ffe36b")],
    pupil: hex("#170d1c"), white: hex("#fffef6")
  };
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * ramp.length + d * 0.44), 0, ramp.length - 1)];
  }
  function makeLayer() { return { col: new Uint32Array(W * H), mat: new Uint8Array(W * H) }; }
  function addOutline(layer, colDark) {
    const { col, mat } = layer;
    const oc = new Uint32Array(col), om = new Uint8Array(mat);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (mat[i]) continue;
        if (mat[i - 1] || mat[i + 1] || mat[i - W] || mat[i + W]) {
          om[i] = 9; oc[i] = colDark;
        }
      }
    }
    layer.col = oc; layer.mat = om;
  }

  // Main slender crimson body + armored angular head + sharp dorsal fins + tail
  const fishLayer = makeLayer();
  for (let y = 32; y < 126; y++) {
    for (let x = 10; x < 156; x++) {
      const idx = y * W + x;
      const dither = bayer(x, y);
      const n = snoise(x * 0.24, y * 0.24);

      let inTail = false;
      if (x >= 14 && x <= 38) {
        const u = (38 - x) / 24;
        const half = 5.5 + u * 16.0;
        if (Math.abs(y - 76) <= half && x >= 15 + 3 * (1 - Math.abs(y - 76) / half)) inTail = true;
      }

      let inBody = false, topY = 0, botY = 0;
      if (x >= 35 && x <= 148) {
        const u = (x - 35) / 113;
        topY = 71 - 21 * Math.pow(Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.5), 0.72)
                  - (u > 0.68 ? 6 * Math.sin((u - 0.68) / 0.32 * Math.PI) : 0);
        if (u > 0.85) topY += Math.pow((u - 0.85) / 0.15, 1.3) * 26;
        botY = 80 + 18 * Math.pow(u, 0.56) * (1 - 0.18 * Math.pow(Math.max(0, u - 0.75) / 0.25, 2));
        if (u > 0.94) botY -= (u - 0.94) / 0.06 * 8;
        if (y >= topY && y <= botY) inBody = true;
      }

      const d1 = (x > 82 && x < 105 && y < topY + 2 && y > topY - Math.max(0, 18 - Math.abs(x - 95) * 1.45) + (x % 4 === 0 ? 3 : 0));
      const d2 = (x > 46 && x < 82 && y < topY + 2 && y > topY - (10 + Math.sin((x - 46) / 36 * Math.PI) * 5));
      const anal = (x > 50 && x < 86 && y > botY - 2 && y < botY + (6 + Math.sin((x - 50) / 36 * Math.PI) * 4));
      if (!inTail && !inBody && !d1 && !d2 && !anal) continue;

      if (inTail) {
        const ray = Math.sin((y - 76) * 1.1) * 0.14;
        fishLayer.col[idx] = pick(P.red, clamp(0.50 + ray + (x - 14) / 40, 0.1, 0.94), dither);
        fishLayer.mat[idx] = 1;
        continue;
      }
      if (!inBody) {
        const spine = (x % 4 === 0) ? 0.24 : -0.04;
        fishLayer.col[idx] = pick(P.head, clamp(0.54 + spine + (y > 85 ? -0.15 : 0.08), 0.12, 0.95), dither);
        fishLayer.mat[idx] = 1;
        continue;
      }

      const ny = (y - topY) / Math.max(1, botY - topY);
      const isHead = x > 106 + (ny - 0.5) * 10;
      if (ny > 0.74) {
        fishLayer.col[idx] = pick(P.belly, clamp(0.88 - (ny - 0.74) * 1.45, 0.18, 0.99), dither);
      } else if (isHead) {
        const ridge = Math.sin((x - y * 0.45) * 0.45) * 0.10;
        let hLit = 0.68 - ny * 0.42 + ridge + (n - 0.5) * 0.10;
        fishLayer.col[idx] = pick(ny < 0.30 && x > 118 ? P.head : P.red, clamp(hLit, 0.14, 0.98), dither);
        if (x > 128 && y > 80 && Math.abs(y - (84 + (x - 128) * 0.18)) < 0.85) fishLayer.col[idx] = P.outM;
      } else {
        const scale = Math.sin(x * 1.1) * Math.sin(y * 1.1) * 0.035;
        let rLit = 0.72 - Math.abs(ny - 0.32) * 0.72 + scale + (n - 0.5) * 0.1;
        if (Math.abs(ny - 0.54) < 0.06) rLit += 0.22;
        fishLayer.col[idx] = pick(P.red, clamp(rLit, 0.14, 0.98), dither);
      }
      // Subtle curved gill border line (no harsh vertical stripe!)
      if (Math.abs(x - (107 + Math.sin((ny - 0.5) * 3.1) * 5)) < 0.8 && ny > 0.16 && ny < 0.74) {
        fishLayer.col[idx] = P.outM;
      }
      fishLayer.mat[idx] = 2;
    }
  }
  addOutline(fishLayer, P.outD);

  // Big bright golden-rimmed eye!
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      const q = Math.hypot(dx, dy);
      if (q > 6.8) continue;
      const x = 125 + dx, y = 63 + dy;
      if (q > 5.7) fishLayer.col[y * W + x] = P.outD;
      else if (q > 3.9) fishLayer.col[y * W + x] = pick(P.gold, 0.78 - dy * 0.1, 0);
      else if ((dx === -1 || dx === -2) && dy === -2) fishLayer.col[y * W + x] = P.white;
      else if (dx === -2 && dy === -1) fishLayer.col[y * W + x] = P.white;
      else fishLayer.col[y * W + x] = P.pupil;
    }
  }

  // HUGE jewel-like emerald-green butterfly pectoral fan fin with bright electric blue rim & turquoise spots!
  const fw = 88, fh = 72, fcx = 80, fcy = 8;
  const fCol = new Uint32Array(fw * fh), fMat = new Uint8Array(fw * fh);
  const spots = [
    [-22, 16, 4.0],[-38, 19, 3.8],[-54, 24, 3.4],[-18, 30, 3.6],[-34, 33, 4.2],
    [-50, 38, 3.6],[-24, 46, 3.4],[-40, 49, 3.2],[-64, 33, 3.0],[-12, 18, 2.8],
    [-66, 20, 2.5],[-48, 12, 2.6]
  ];
  for (let j = 0; j < fh; j++) {
    for (let i = 0; i < fw; i++) {
      const lx = i - fcx, ly = j - fcy;
      if (lx > 4 || ly < -4) continue;
      const r = Math.hypot(lx, ly * 1.04);
      const ang = Math.atan2(ly, -lx);
      if (ang < -0.04 || ang > 1.38) continue;
      const maxR = 76 * Math.sin(clamp((ang + 0.15) / 1.56, 0, 1) * Math.PI * 0.86) + 4 * Math.sin(ang * 14);
      if (r > maxR || r < 2) continue;
      const id = j * fw + i;
      const relR = r / Math.max(1, maxR);
      const ray = Math.sin(ang * 16) * 0.14;
      const dither = bayer(i, j);
      if (relR > 0.84) {
        fCol[id] = pick(P.blue, clamp(0.46 + (1 - relR) * 3.0 + ray, 0.14, 0.99), dither);
      } else {
        let inSpot = 0;
        for (let k = 0; k < spots.length; k++) {
          const sp = spots[k];
          const d = Math.hypot(lx - sp[0], ly - sp[1]);
          if (d < sp[2]) inSpot = Math.max(inSpot, 1 - d / sp[2]);
        }
        if (inSpot > 0.16) fCol[id] = pick(P.turq, clamp(0.48 + inSpot * 0.52, 0.18, 0.99), dither);
        else fCol[id] = pick(P.green, clamp(0.46 + ray + (1 - relR) * 0.28 + (ang < 0.5 ? 0.12 : -0.1), 0.12, 0.98), dither);
      }
      fMat[id] = 1;
    }
  }
  const fOC = new Uint32Array(fCol), fOM = new Uint8Array(fMat);
  for (let j = 1; j < fh - 1; j++) {
    for (let i = 1; i < fw - 1; i++) {
      const id = j * fw + i;
      if (!fMat[id] && (fMat[id - 1] || fMat[id + 1] || fMat[id - fw] || fMat[id + fw])) {
        fOM[id] = 2; fOC[id] = P.outBlue;
      }
    }
  }

  function blitStretch(dst, col, mat, sw, sh, cx, cy, px, py, sx, sy) {
    const dw = Math.round(sw * sx), dh = Math.round(sh * sy);
    const x0 = Math.round(px - cx * sx), y0 = Math.round(py - cy * sy);
    for (let j = 0; j < dh; j++) {
      const syi = Math.min(sh - 1, Math.floor(j / sy));
      const wy = y0 + j;
      if (wy < 0 || wy >= H) continue;
      const sRow = syi * sw, dRow = wy * W;
      for (let i = 0; i < dw; i++) {
        const sxi = Math.min(sw - 1, Math.floor(i / sx));
        if (!mat[sRow + sxi]) continue;
        const wx = x0 + i;
        if (wx >= 0 && wx < W) dst[dRow + wx] = col[sRow + sxi];
      }
    }
  }

  function drawLeg(dst, ax, ay, kx, ky, fx, fy) {
    const steps = 16;
    for (let pass = 0; pass < 2; pass++) {
      for (const [x1, y1, x2, y2, rad] of [[ax, ay, kx, ky, 4.0], [kx, ky, fx, fy, 3.2]]) {
        for (let k = 0; k <= steps; k++) {
          const t = k / steps;
          const x = Math.round(x1 + (x2 - x1) * t);
          const y = Math.round(y1 + (y2 - y1) * t);
          if (pass === 0) {
            for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
              if (ox * ox + oy * oy <= rad) dst[(y + oy) * W + x + ox] = P.outD;
            }
          } else {
            dst[y * W + x] = P.head[3];
            dst[y * W + x + 1] = P.head[4];
          }
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = frame % 48;
    const flare = pulse(t, 1, 17, 23, 44);
    const bob = Math.round(3 * Math.sin(t * Math.PI / 24));
    out.fill(0);

    const spread = Math.round(flare * 6);
    drawLeg(out, 102, 92 + bob, 98 - spread * 0.5, 108 + bob, 92 - spread, 122 + bob);
    drawLeg(out, 108, 92 + bob, 109, 109 + bob, 105 - Math.round(spread * 0.3), 124 + bob);
    drawLeg(out, 114, 92 + bob, 120 + spread * 0.4, 107 + bob, 119 + spread, 120 + bob);

    for (let y = 30; y < 128; y++) {
      const wy = y + bob;
      if (wy < 0 || wy >= H) continue;
      const sRow = y * W, dRow = wy * W;
      for (let x = 8; x < 158; x++) if (fishLayer.mat[sRow + x]) out[dRow + x] = fishLayer.col[sRow + x];
    }

    // Even when closed (f0), fan stays dramatically legible & vibrant, then blooms wide open!
    blitStretch(out, fOC, fOM, fw, fh, fcx, fcy, 104, 75 + bob, 0.85 + 0.17 * flare, 0.64 + 0.36 * flare);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gurnard_hi;
},
function(){
const moray_hi = (() => {
  // ウツボ　12fps・44コマ (graceful muscular S-curve, fast init, mottled leopard markings!)
  const W = 164, H = 164;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const out = new Uint32Array(img.data.buffer);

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
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy + 1e-6), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }
  function bayer(x, y) {
    const m = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    return m[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
  }

  const P = {
    outD: hex("#211220"), outM: hex("#3c1f29"),
    gold: [
      hex("#5c3214"), hex("#874c1c"), hex("#b56c24"), hex("#d9922c"),
      hex("#f2b83e"), hex("#ffda69"), hex("#fff09c")
    ],
    spot: [hex("#24121f"), hex("#3a1e26"), hex("#572f25")],
    fin: [hex("#7a551c"), hex("#b38429"), hex("#deb43e"), hex("#f5db68")],
    throat: [hex("#3d0f20"), hex("#6b1730"), hex("#9c2742"), hex("#c7425b")],
    eyeGold: [hex("#8f6218"), hex("#e3b034"), hex("#fff08a")],
    white: hex("#fffef8"), toothShade: hex("#c4d4e0"), pupil: hex("#170d18")
  };
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * ramp.length + d * 0.44), 0, ramp.length - 1)];
  }
  function makeLayer() { return { col: new Uint32Array(W * H), mat: new Uint8Array(W * H) }; }

  // Graceful classic HORIZONTAL S-curve moray (matching moray_16bit: tail dips left-up, belly loops down-mid, neck rises right!)
  const spinePts = [];
  const N = 16; // fewer segments + fast bbox stamp -> init ~12ms!
  for (let i = 0; i <= N; i++) {
    const u = i / N; // 0 = tail tip, 1 = neck/head
    const x = 18 + u * 96;
    const y = 84 - 16 * Math.sin(u * Math.PI * 2.0 + 0.35) - (u - 0.5) * 14;
    const r = 3.8 + 13.8 * Math.pow(u, 0.55) * (1 - 0.05 * u);
    spinePts.push([x, y, r]);
  }

  // Stamp spine distance field directly into a compact array (only pixels near the eel!)
  const distBuf = new Float32Array(W * H); distBuf.fill(999);
  const sideBuf = new Float32Array(W * H);
  const uBuf = new Float32Array(W * H);
  for (let k = 0; k < N; k++) {
    const a = spinePts[k], b = spinePts[k + 1];
    const pad = Math.max(a[2], b[2]) + 7;
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) - pad));
    const x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0]) + pad));
    const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) - pad));
    const y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1]) + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const s = distSeg(x, y, a[0], a[1], b[0], b[1]);
        const r = a[2] + (b[2] - a[2]) * s.t;
        const d = s.d - r;
        const id = y * W + x;
        if (d < distBuf[id]) {
          distBuf[id] = d;
          uBuf[id] = (k + s.t) / N;
          const sy = a[1] + (b[1] - a[1]) * s.t;
          sideBuf[id] = (y - sy) / r;
        }
      }
    }
  }

  const bLayer = makeLayer();
  for (let y = 30; y < 142; y++) {
    for (let x = 10; x < 128; x++) {
      const id = y * W + x;
      const bd = distBuf[id];
      if (bd > 6.5) continue;
      const bs = sideBuf[id];
      const bu = uBuf[id];
      const isFin = bd > 0 && bd < 6.0 && bs < -0.45 && bu > 0.02 && bu < 0.96;
      if (bd > 0 && !isFin) continue;
      const dither = bayer(x, y);
      const n1 = snoise(x * 0.12, y * 0.12);
      const n2 = snoise(x * 0.25 + 4.3, y * 0.25 - 1.9);
      // Organic dual-tone mottled moray blotches (dark brown halo + near-black core!)
      const pattern = Math.sin(x * 0.22 + n1 * 4.2) * Math.cos(y * 0.24 - n2 * 3.6);
      const mVal = pattern + (n1 - 0.5) * 0.45;
      if (isFin) {
        const fLit = clamp(0.66 - bd * 0.04 + (n2 - 0.5) * 0.14, 0.14, 0.96);
        bLayer.col[id] = mVal > 0.45 ? P.spot[1] : pick(P.fin, fLit, dither);
        bLayer.mat[id] = 1;
      } else {
        let lit = 0.72 - bs * 0.38 + (n1 - 0.5) * 0.12;
        if (bs > 0.6) lit -= 0.18;
        if (mVal > 0.58 && bs < 0.5) bLayer.col[id] = P.spot[0];
        else if (mVal > 0.34 && bs < 0.58) bLayer.col[id] = P.spot[2];
        else bLayer.col[id] = pick(P.gold, clamp(lit, 0.16, 0.98), dither);
        bLayer.mat[id] = 2;
      }
    }
  }
  const bOC = new Uint32Array(bLayer.col), bOM = new Uint8Array(bLayer.mat);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (!bLayer.mat[i] && (bLayer.mat[i - 1] || bLayer.mat[i + 1] || bLayer.mat[i - W] || bLayer.mat[i + W])) {
        bOM[i] = 9; bOC[i] = y > 96 ? P.outD : P.outM;
      }
    }
  }

  // Head upper cranium & snout with tubular nostrils and razor white fangs!
  const upperHead = makeLayer();
  for (let y = 40; y < 86; y++) {
    for (let x = 96; x < 152; x++) {
      const cranium = distSeg(x, y, 108, 66, 129, 66);
      const snout = distSeg(x, y, 125, 65, 146, 68);
      const d = Math.min(cranium.d - (14.5 - 3.2 * cranium.t), snout.d - (10.2 - 5.2 * snout.t));
      const jawY = 70 + (x - 120) * 0.12;
      if (d > 0 || (x > 116 && y > jawY)) continue;
      const idx = y * W + x;
      const n1 = snoise(x * 0.22, y * 0.22);
      const mVal = Math.sin(x * 0.3 + n1 * 3.0) * Math.cos(y * 0.28);
      let lit = 0.72 - (y - 56) * 0.032 + (n1 - 0.5) * 0.12;
      upperHead.col[idx] = mVal > 0.45 ? P.spot[1] : pick(P.gold, clamp(lit, 0.14, 0.98), bayer(x, y));
      upperHead.mat[idx] = 3;
    }
  }
  [[143,62],[144,62],[144,63]].forEach(([x,y]) => { upperHead.col[y*W+x] = P.gold[5]; upperHead.mat[y*W+x] = 3; });
  for (let i = 0; i < 4; i++) {
    const tx = [125, 131, 137, 142][i];
    const baseY = Math.round(70 + (tx - 120) * 0.12);
    const len = i % 2 === 0 ? 7 : 5;
    for (let k = 0; k < len; k++) {
      const y = baseY + k;
      upperHead.col[y * W + tx] = k < 2 ? P.toothShade : P.white; upperHead.mat[y * W + tx] = 4;
      if (k < 3) { upperHead.col[y * W + tx + 1] = P.white; upperHead.mat[y * W + tx + 1] = 4; }
    }
  }
  const uOC = new Uint32Array(upperHead.col), uOM = new Uint8Array(upperHead.mat);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (!upperHead.mat[i] && (upperHead.mat[i - 1] || upperHead.mat[i + 1] || upperHead.mat[i - W] || upperHead.mat[i + W])) {
        uOM[i] = 9; uOC[i] = P.outD;
      }
    }
  }
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const q = Math.hypot(dx, dy);
      if (q > 4.2) continue;
      const x = 131 + dx, y = 61 + dy;
      if (q > 3.4) uOC[y * W + x] = P.outD;
      else if (q > 2.2) uOC[y * W + x] = pick(P.eyeGold, 0.72 - dy * 0.1, 0);
      else if (dx === -1 && dy === -1) uOC[y * W + x] = P.white;
      else uOC[y * W + x] = P.pupil;
      uOM[y * W + x] = 5;
    }
  }

  // Lower jaw sprite pivoting at (113, 72)
  const jw = 48, jh = 26, jcx = 8, jcy = 8;
  const jCol = new Uint32Array(jw * jh), jMat = new Uint8Array(jw * jh);
  for (let j = 0; j < jh; j++) {
    for (let i = 0; i < jw; i++) {
      const lx = i - jcx, ly = j - jcy;
      const bar = distSeg(lx, ly, -2, 2, 30, 5);
      if (bar.d <= 6.2 - 2.6 * bar.t && ly >= -0.5) {
        const id = j * jw + i;
        jCol[id] = ly > 5 ? pick(P.gold, 0.36, bayer(i, j)) : pick(P.gold, 0.64 - ly * 0.04, bayer(i, j));
        jMat[id] = 1;
      }
    }
  }
  for (const tx of [14, 20, 26, 31]) {
    const len = tx === 20 || tx === 31 ? 6 : 4;
    for (let k = 1; k <= len; k++) {
      const ty = 9 - k;
      if (ty >= 0) {
        jCol[ty * jw + tx] = P.white; jMat[ty * jw + tx] = 2;
        if (k < 3) { jCol[ty * jw + tx + 1] = P.toothShade; jMat[ty * jw + tx + 1] = 2; }
      }
    }
  }
  const jOC = new Uint32Array(jCol), jOM = new Uint8Array(jMat);
  for (let j = 1; j < jh - 1; j++) {
    for (let i = 1; i < jw - 1; i++) {
      const id = j * jw + i;
      if (!jMat[id] && (jMat[id - 1] || jMat[id + 1] || jMat[id - jw] || jMat[id + jw])) {
        jOM[id] = 9; jOC[id] = P.outD;
      }
    }
  }

  function blitRot(dst, col, mat, sw, sh, cx, cy, px, py, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const r = Math.ceil(Math.hypot(sw, sh) * 0.78);
    const x0 = Math.max(0, Math.floor(px - r)), x1 = Math.min(W - 1, Math.ceil(px + r));
    const y0 = Math.max(0, Math.floor(py - r)), y1 = Math.min(H - 1, Math.ceil(py + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - py;
      for (let x = x0; x <= x1; x++) {
        const dx = x - px;
        const sx = Math.round(dx * c + dy * s + cx);
        const sy = Math.round(-dx * s + dy * c + cy);
        if (sx >= 0 && sx < sw && sy >= 0 && sy < sh) {
          const si = sy * sw + sx;
          if (mat[si]) dst[y * W + x] = col[si];
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = frame % 44;
    const gape = pulse(t, 4, 15, 18, 33);
    out.fill(0);

    for (let x = 8; x < 128; x++) {
      const tailFactor = Math.max(0, (112 - x) / 96);
      const dyShift = Math.round(tailFactor * 7.0 * Math.sin(t * Math.PI / 22 + x * 0.055));
      for (let y = 28; y < 144; y++) {
        const si = y * W + x;
        if (!bOM[si]) continue;
        const wy = y + dyShift;
        if (wy >= 0 && wy < H) out[wy * W + x] = bOC[si];
      }
    }

    const jawAng = 0.04 + 0.56 * gape;
    if (gape > 0.06) {
      const maxOpenY = 72 + Math.round(17 * gape);
      for (let y = 68; y <= maxOpenY; y++) {
        const u = (y - 68) / Math.max(1, maxOpenY - 68);
        const xEnd = 138 - u * 16;
        for (let x = 114; x <= xEnd; x++) {
          const depth = (138 - x) / 24;
          out[y * W + x] = pick(P.throat, clamp(0.84 - depth * 0.55 - Math.abs(u - 0.5) * 0.35, 0.06, 0.95), bayer(x, y));
        }
      }
    }

    blitRot(out, jOC, jOM, jw, jh, jcx, jcy, 113, 72, jawAng);

    for (let y = 38; y < 88; y++) {
      const sRow = y * W;
      for (let x = 94; x < 154; x++) if (uOM[sRow + x]) out[sRow + x] = uOC[sRow + x];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moray_hi;
},
function(){
const newt_hi = (() => {
  // イモリ　12fps・44コマ (deeper charcoal-slate skin, wide flat finned tail, vivid red-orange belly!)
  const W = 164, H = 164;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const out = new Uint32Array(img.data.buffer);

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
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy + 1e-6), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }
  function distTap(px, py, ax, ay, bx, by, ra, rb) {
    const s = distSeg(px, py, ax, ay, bx, by);
    return { d: s.d - (ra + (rb - ra) * s.t), t: s.t };
  }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function bayer(x, y) {
    const m = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    return m[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
  }

  // Deeper rich wet charcoal-slate back matching newt_16bit + blazing red-orange belly!
  const P = {
    outD: hex("#1a1324"),
    skin: [
      hex("#1f1a2b"), hex("#2c273a"), hex("#3c384f"), hex("#514d66"),
      hex("#6d6b85"), hex("#9698b3"), hex("#ced3e8"), hex("#ffffff")
    ],
    belly: [
      hex("#7a1724"), hex("#bf2b1b"), hex("#f54e1d"), hex("#ff7f3d"),
      hex("#ffb066"), hex("#ffd899")
    ],
    gold: [hex("#9c6b1c"), hex("#e6ad32"), hex("#ffe36b")],
    pupil: hex("#140d1c"), white: hex("#ffffff")
  };
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * ramp.length + d * 0.44), 0, ramp.length - 1)];
  }
  function makeLayer() { return { col: new Uint32Array(W * H), mat: new Uint8Array(W * H) }; }
  function addOutline(layer) {
    const { col, mat } = layer;
    const oc = new Uint32Array(col), om = new Uint8Array(mat);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (mat[i]) continue;
        if (mat[i - 1] || mat[i + 1] || mat[i - W] || mat[i + W]) {
          om[i] = 9; oc[i] = P.outD;
        }
      }
    }
    layer.col = oc; layer.mat = om;
  }

  // Wide laterally-flattened swimming tail blade (fin crest broadens smoothly in mid-tail!)
  const tailLayer = makeLayer();
  const tailPts = [
    [68,88,8.8],[52,87,10.2],[36,80,10.4],[22,68,8.0],[14,54,4.8],[14,44,2.0]
  ];
  for (let y = 38; y < 106; y++) {
    for (let x = 8; x < 76; x++) {
      let bestD = 999, bestT = 0, bestDy = 0;
      for (let k = 0; k < tailPts.length - 1; k++) {
        const a = tailPts[k], b = tailPts[k + 1];
        const s = distTap(x, y, a[0], a[1], b[0], b[1], a[2], b[2]);
        if (s.d < bestD) {
          bestD = s.d; bestT = (k + s.t) / (tailPts.length - 1);
          bestDy = y - (a[1] + (b[1] - a[1]) * s.t);
        }
      }
      if (bestD > 0) continue;
      const idx = y * W + x;
      const dither = bayer(x, y);
      const isBellyEdge = bestDy > 3.8 && bestT < 0.72;
      if (isBellyEdge) {
        tailLayer.col[idx] = pick(P.belly, clamp(0.68 - (bestDy - 3.8) * 0.08, 0.16, 0.94), dither);
      } else {
        let v = 0.36 - bestDy * 0.042 + (bestD < -2 ? 0.12 : 0);
        if (bestDy < -3.5 && bestDy > -6.5) v += 0.28;
        tailLayer.col[idx] = pick(P.skin, clamp(v, 0.06, 0.92), dither);
      }
      tailLayer.mat[idx] = 1;
    }
  }
  addOutline(tailLayer);

  const farLayer = makeLayer();
  function stampFoot(layer, ax, ay, kx, ky, wx, wy, toes, bright) {
    for (let y = Math.floor(Math.min(ay, wy) - 14); y <= Math.ceil(Math.max(ay, wy) + 16); y++) {
      for (let x = Math.floor(Math.min(ax, wx) - 14); x <= Math.ceil(Math.max(ax, wx) + 18); x++) {
        if (x < 0 || x >= W || y < 0 || y >= H) continue;
        const u1 = distTap(x, y, ax, ay, kx, ky, 5.2, 4.4);
        const u2 = distTap(x, y, kx, ky, wx, wy, 4.4, 3.8);
        let d = smin(u1.d, u2.d, 2);
        for (const [tx, ty] of toes) d = Math.min(d, distTap(x, y, wx, wy, wx + tx, wy + ty, 2.2, 2.4).d);
        if (d > 0) continue;
        const idx = y * W + x;
        const v = clamp((bright ? 0.44 : 0.18) - (y - ky) * 0.015 + (d < -1.5 ? 0.12 : 0), 0.04, 0.78);
        layer.col[idx] = pick(P.skin, v, bayer(x, y));
        layer.mat[idx] = bright ? 3 : 1;
      }
    }
  }
  stampFoot(farLayer, 62, 92, 54, 102, 46, 107, [[-7,-1],[-7,4],[-2,7],[4,7]], false);
  stampFoot(farLayer, 104, 92, 114, 102, 124, 107, [[8,-1],[8,4],[3,7],[-3,7]], false);
  addOutline(farLayer);

  const bodyLayer = makeLayer();
  for (let y = 64; y < 112; y++) {
    for (let x = 54; x < 120; x++) {
      const mid = distTap(x, y, 64, 88, 106, 86, 10.5, 11.2);
      const belly = Math.hypot((x - 86) / 28.0, (y - 90) / 14.5) - 1;
      if (smin(mid.d, belly * 10, 4) > 0) continue;
      const idx = y * W + x;
      const dither = bayer(x, y);
      const n = snoise(x * 0.22, y * 0.22);
      const isBelly = y > 90 + Math.sin((x - 82) * 0.12) * 1.5;
      if (isBelly) {
        const speck = snoise(x * 0.42, y * 0.42) > 0.78 && y > 94 && y < 101;
        bodyLayer.col[idx] = speck ? P.skin[0] : pick(P.belly, clamp(0.86 - (y - 91) * 0.045 + (n - 0.5) * 0.06, 0.18, 0.99), dither);
      } else {
        let sLit = 0.40 - (y - 76) * 0.032 + (n - 0.5) * 0.10;
        if (Math.abs(y - (79 + (x - 85) * 0.03)) < 1.8 && x > 66 && x < 105) sLit += 0.42;
        bodyLayer.col[idx] = pick(P.skin, clamp(sLit, 0.06, 0.99), dither);
      }
      bodyLayer.mat[idx] = 2;
    }
  }
  addOutline(bodyLayer);

  const nearLegs = makeLayer();
  stampFoot(nearLegs, 65, 92, 58, 108, 52, 114, [[-8,1],[-6,6],[0,8],[6,6]], true);
  stampFoot(nearLegs, 101, 91, 108, 108, 116, 114, [[9,-1],[9,4],[4,7],[-2,7]], true);
  addOutline(nearLegs);

  // Cute glossy rounded head + larger bright golden-ringed amphibian eye!
  const hw = 54, hh = 42, hcx = 10, hcy = 22;
  const hCol = new Uint32Array(hw * hh), hMat = new Uint8Array(hw * hh);
  for (let j = 0; j < hh; j++) {
    for (let i = 0; i < hw; i++) {
      const lx = i - hcx, ly = j - hcy;
      const neck = distTap(lx, ly, -4, 0, 12, -2, 10.5, 11.4);
      const snout = distTap(lx, ly, 12, -2, 32, 0, 11.0, 6.4);
      if (smin(neck.d, snout.d, 3) > 0) continue;
      const id = j * hw + i;
      if (ly > 4.0) hCol[id] = pick(P.belly, clamp(0.84 - (ly - 4.0) * 0.08, 0.22, 0.96), bayer(i, j));
      else {
        let sLit = 0.42 - (ly + 4) * 0.042;
        if (Math.hypot(lx - 17, ly + 8) < 4.5) sLit += 0.40;
        hCol[id] = pick(P.skin, clamp(sLit, 0.06, 0.99), bayer(i, j));
      }
      if (lx > 16 && Math.abs(ly - (3.5 - (lx - 16) * 0.08)) < 0.7) hCol[id] = P.outD;
      if (lx === 32 && ly === -2) hCol[id] = P.outD;
      hMat[id] = 1;
    }
  }
  const hOC = new Uint32Array(hCol), hOM = new Uint8Array(hMat);
  for (let j = 1; j < hh - 1; j++) {
    for (let i = 1; i < hw - 1; i++) {
      const id = j * hw + i;
      if (!hMat[id] && (hMat[id - 1] || hMat[id + 1] || hMat[id - hw] || hMat[id + hw])) {
        hOM[id] = 9; hOC[id] = P.outD;
      }
    }
  }
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      const q = Math.hypot(dx, dy);
      if (q > 5.0) continue;
      const id = (hcy - 7 + dy) * hw + (hcx + 20 + dx);
      if (q > 4.0) hOC[id] = P.outD;
      else if (q > 2.6) hOC[id] = pick(P.gold, 0.78 - dy * 0.1, 0);
      else if ((dx === -1 || dx === -2) && dy === -1) hOC[id] = P.white;
      else hOC[id] = P.pupil;
      hOM[id] = 3;
    }
  }

  function blitRot(dst, col, mat, sw, sh, cx, cy, px, py, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const r = Math.ceil(Math.hypot(sw, sh) * 0.78);
    const x0 = Math.max(0, Math.floor(px - r)), x1 = Math.min(W - 1, Math.ceil(px + r));
    const y0 = Math.max(0, Math.floor(py - r)), y1 = Math.min(H - 1, Math.ceil(py + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - py;
      for (let x = x0; x <= x1; x++) {
        const dx = x - px;
        const sx = Math.round(dx * c + dy * s + cx);
        const sy = Math.round(-dx * s + dy * c + cy);
        if (sx >= 0 && sx < sw && sy >= 0 && sy < sh) {
          const si = sy * sw + sx;
          if (mat[si]) dst[y * W + x] = col[si];
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = frame % 44;
    const lift = pulse(t, 3, 13, 20, 34);
    out.fill(0);

    for (let x = 6; x < 76; x++) {
      const u = clamp((66 - x) / 52, 0, 1);
      const dyShift = Math.round(u * u * 7.5 * Math.sin(t * Math.PI / 22));
      for (let y = 36; y < 108; y++) {
        const si = y * W + x;
        if (!tailLayer.mat[si]) continue;
        const wy = y + dyShift;
        if (wy >= 0 && wy < H) out[wy * W + x] = tailLayer.col[si];
      }
    }

    for (let i = 0; i < W * H; i++) {
      if (farLayer.mat[i]) out[i] = farLayer.col[i];
      if (bodyLayer.mat[i]) out[i] = bodyLayer.col[i];
    }
    blitRot(out, hOC, hOM, hw, hh, hcx, hcy, 106, 86, -0.14 * lift);
    for (let i = 0; i < W * H; i++) if (nearLegs.mat[i]) out[i] = nearLegs.col[i];

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return newt_hi;
},
function(){
const divingbeetle_hi = (() => {
  // ゲンゴロウ　12fps・36コマ (deep mirror-glossy dark green shell, golden rim, broad furry paddles, OCC ~84%!)
  const W = 164, H = 164;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy + 1e-6), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }
  function distTap(px, py, ax, ay, bx, by, ra, rb) {
    const s = distSeg(px, py, ax, ay, bx, by);
    return { d: s.d - (ra + (rb - ra) * s.t), t: s.t };
  }
  function bayer(x, y) {
    const m = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    return m[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
  }

  // Deep glossy black-emerald elytra matching divingbeetle_16bit (NO washed-out mint!)
  const P = {
    outD: hex("#15111f"),
    green: [
      hex("#071c1b"), hex("#0b2c27"), hex("#104437"), hex("#18614a"),
      hex("#2b8c66"), hex("#54bd8c"), hex("#a8ebc6"), hex("#f5fff9")
    ],
    gold: [
      hex("#7a4a16"), hex("#bd7c1e"), hex("#e8ad2e"), hex("#ffd44f"),
      hex("#ffeb85"), hex("#fff8c7")
    ],
    leg: [hex("#2e1e24"), hex("#4f332c"), hex("#784f34"), hex("#a87542"), hex("#d4a05e")],
    hair: [hex("#3d4959"), hex("#65768a"), hex("#96abb8")],
    eye: hex("#110d1a"), white: hex("#ffffff")
  };
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * ramp.length + d * 0.42), 0, ramp.length - 1)];
  }
  function makeLayer() { return { col: new Uint32Array(W * H), mat: new Uint8Array(W * H) }; }
  function addOutline(layer) {
    const { col, mat } = layer;
    const oc = new Uint32Array(col), om = new Uint8Array(mat);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (mat[i]) continue;
        if (mat[i - 1] || mat[i + 1] || mat[i - W] || mat[i + W]) {
          om[i] = 9; oc[i] = P.outD;
        }
      }
    }
    layer.col = oc; layer.mat = om;
  }

  // Rich glossy oval carapace
  const shell = makeLayer();
  const bx = 84, by = 82;
  for (let y = 44; y < 120; y++) {
    for (let x = 36; x < 138; x++) {
      const dx = x - bx, dy = y - by;
      const nx = dx / 44.0, ny = dy / 31.0;
      const widthMod = 1.0 - Math.max(0, nx) * 0.14;
      const dOval = Math.hypot(nx, ny / widthMod) - 1;
      if (dOval > 0) continue;

      const idx = y * W + x;
      const dither = bayer(x, y);
      const isHead = (x > 110 && Math.abs(dy) < 16);
      const isPronotum = !isHead && (x > 96 && x <= 114);
      const distRim = -dOval;

      const isYellowRim = (!isHead && distRim < 0.145) || (isPronotum && (x > 110 || x < 98.5));
      if (isYellowRim) {
        const yLit = clamp(0.76 - dy * 0.012 - (dx > 20 ? 0.1 : 0), 0.14, 0.98);
        shell.col[idx] = pick(P.gold, yLit, dither);
      } else if (isHead) {
        let hLit = 0.36 - dy * 0.02 + (x > 120 ? 0.1 : 0);
        if (Math.hypot(x - 117, dy + 4) < 3.4) hLit = 0.85;
        shell.col[idx] = pick(P.green, clamp(hLit, 0.06, 0.95), dither);
      } else {
        // Deep glossy mirror-lacquered dark emerald elytra (rich contrast, NOT pale mint!)
        const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const light = clamp(0.18 + z * 0.34 - nx * 0.16 - ny * 0.22, 0.04, 0.72);
        const spec1 = Math.hypot((nx + 0.32) / 0.25, (ny + 0.44) / 0.10) < 1.0;
        const spec2 = Math.hypot((nx - 0.10) / 0.14, (ny + 0.48) / 0.07) < 1.0;
        const specDot = Math.hypot(nx + 0.50, ny + 0.32) < 0.07;
        const seam = Math.abs(dy) < 0.95 && !isPronotum;
        // Very subtle dark engraved longitudinal grooves (NOT bright watermelon stripes!)
        const stria = !isPronotum && distRim > 0.22 && (Math.abs(dy - 9) < 0.6 || Math.abs(dy + 9) < 0.6 || Math.abs(dy - 18) < 0.6 || Math.abs(dy + 18) < 0.6);
        if (seam || (Math.abs(x - 97) < 0.9 && !isHead)) shell.col[idx] = P.outD;
        else if (specDot) shell.col[idx] = P.white;
        else if (spec1 || spec2) shell.col[idx] = P.green[6];
        else if (stria) shell.col[idx] = P.green[0];
        else shell.col[idx] = pick(P.green, light, dither);
      }
      shell.mat[idx] = 2;
    }
  }
  addOutline(shell);
  for (const sgn of [-1, 1]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if ((dx * dx) / 9 + (dy * dy) / 14 > 1.0) continue;
        const x = 117 + dx, y = by + sgn * 14 + dy;
        shell.col[y * W + x] = (dx === -1 && dy === -1) ? P.white : P.eye;
        shell.mat[y * W + x] = 3;
      }
    }
  }

  // Front & mid walking legs + delicate curved antennae
  const limbs = makeLayer();
  function drawSegLeg(pts, thick) {
    for (let pass = 0; pass < 2; pass++) {
      for (let k = 0; k < pts.length - 1; k++) {
        const [ax, ay] = pts[k], [bx2, by2] = pts[k + 1];
        const steps = Math.max(8, Math.ceil(Math.hypot(bx2 - ax, by2 - ay)));
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const x = Math.round(ax + (bx2 - ax) * t);
          const y = Math.round(ay + (by2 - ay) * t);
          const r = pass === 0 ? thick + 1 : Math.max(0.8, thick - 0.3);
          for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
            for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
              if (ox * ox + oy * oy <= r * r) {
                const px = x + ox, py = y + oy;
                if (px >= 0 && px < W && py >= 0 && py < H) {
                  limbs.col[py * W + px] = pass === 0 ? P.outD : pick(P.leg, 0.45 + (oy < 0 ? 0.25 : 0) - k * 0.08, 0);
                  limbs.mat[py * W + px] = 1;
                }
              }
            }
          }
        }
      }
    }
  }
  for (const sgn of [-1, 1]) {
    drawSegLeg([[105, by + sgn * 24], [116, by + sgn * 36], [128, by + sgn * 38]], 2.2);
    drawSegLeg([[92,  by + sgn * 28], [100, by + sgn * 43], [114, by + sgn * 47]], 2.5);
    for (let k = 0; k <= 24; k++) {
      const u = k / 24;
      const ax = Math.round(122 + u * 21);
      const ay = Math.round(by + sgn * (10 + Math.pow(u, 1.3) * 15));
      if (ax >= 0 && ax < W && ay >= 0 && ay < H) {
        limbs.col[ay * W + ax] = k % 4 === 0 ? P.leg[2] : P.leg[4];
        limbs.mat[ay * W + ax] = 2;
        if (ay + sgn >= 0 && ay + sgn < H) {
          limbs.col[(ay + sgn) * W + ax] = P.outD;
          limbs.mat[(ay + sgn) * W + ax] = 2;
        }
      }
    }
  }

  // Broad feathered oar-shaped swimming hind legs sized to fit cleanly inside 85% OCC!
  function buildPaddle(sgn) {
    const pw = 58, ph = 46, pcx = 46, pcy = sgn < 0 ? 38 : 8;
    const col = new Uint32Array(pw * ph), mat = new Uint8Array(pw * ph);
    for (let j = 0; j < ph; j++) {
      for (let i = 0; i < pw; i++) {
        const lx = i - pcx, ly = (j - pcy) * sgn;
        const femur = distTap(lx, ly, 0, 0, -14, 10, 4.8, 4.0);
        const blade = distTap(lx, ly, -14, 10, -34, 21, 5.2, 7.6);
        const tip   = distTap(lx, ly, -34, 21, -41, 24, 6.8, 2.2);
        const d = Math.min(femur.d, Math.min(blade.d, tip.d));
        if (d <= 0) {
          const id = j * pw + i;
          const isBlade = lx < -13;
          const lit = clamp(0.60 - Math.abs(d) * 0.04 + (ly < 12 ? 0.1 : -0.1), 0.1, 0.88);
          col[id] = isBlade ? pick(P.green, lit * 0.52, bayer(i, j)) : pick(P.leg, lit, bayer(i, j));
          mat[id] = 1;
        }
      }
    }
    // Dense delicate feathered swimming hairs lining the rear edge of the wide oar!
    for (let k = 0; k <= 18; k++) {
      const u = k / 18;
      const bx0 = -13 - u * 25;
      const by0 = 12 + u * 12;
      const hLen = 6 + 4 * Math.sin(u * Math.PI);
      for (let h = 1; h <= hLen; h++) {
        const hx = Math.round(bx0 + h * 0.28) + pcx;
        const hy = Math.round(by0 + h * 0.96) * sgn + pcy;
        if (hx >= 0 && hx < pw && hy >= 0 && hy < ph) {
          const id = hy * pw + hx;
          if (!mat[id]) {
            col[id] = h < 4 ? P.hair[0] : P.hair[2];
            mat[id] = 2;
          }
        }
      }
    }
    const oc = new Uint32Array(col), om = new Uint8Array(mat);
    for (let j = 1; j < ph - 1; j++) {
      for (let i = 1; i < pw - 1; i++) {
        const id = j * pw + i;
        if (!mat[id] && (mat[id - 1] === 1 || mat[id + 1] === 1 || mat[id - pw] === 1 || mat[id + pw] === 1)) {
          om[id] = 3; oc[id] = P.outD;
        }
      }
    }
    return { w: pw, h: ph, cx: pcx, cy: pcy, col: oc, mat: om };
  }
  const topPaddle = buildPaddle(-1);
  const botPaddle = buildPaddle(1);

  function blitRot(dst, sp, px, py, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const r = Math.ceil(Math.hypot(sp.w, sp.h) * 0.85);
    const x0 = Math.max(0, Math.floor(px - r)), x1 = Math.min(W - 1, Math.ceil(px + r));
    const y0 = Math.max(0, Math.floor(py - r)), y1 = Math.min(H - 1, Math.ceil(py + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - py;
      for (let x = x0; x <= x1; x++) {
        const dx = x - px;
        const sx = Math.round(dx * c + dy * s + sp.cx);
        const sy = Math.round(-dx * s + dy * c + sp.cy);
        if (sx >= 0 && sx < sp.w && sy >= 0 && sy < sp.h) {
          const si = sy * sp.w + sx;
          if (sp.mat[si]) dst[y * W + x] = sp.col[si];
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = frame % 36;
    const swim = pulse(t, 3, 12, 15, 31);
    const driftX = Math.round(5 * swim);
    out.fill(0);

    // Symmetrical paddle sweep kept compact inside canvas (~84% OCC!)
    const sweep = -0.25 + 0.72 * swim;
    blitRot(out, topPaddle, 72 + driftX, by - 21, -sweep);
    blitRot(out, botPaddle, 72 + driftX, by + 21,  sweep);

    for (let y = 26; y < 140; y++) {
      const sRow = y * W;
      for (let x = 32; x < 152; x++) {
        const c = shell.mat[sRow + x] ? shell.col[sRow + x] : (limbs.mat[sRow + x] ? limbs.col[sRow + x] : 0);
        if (!c) continue;
        const wx = x + driftX;
        if (wx >= 0 && wx < W) out[sRow + wx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return divingbeetle_hi;
}
]);
