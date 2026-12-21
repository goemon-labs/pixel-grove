window.pixelBatch("2351-hi",[
function(){
const abtesting_hi = (() => {
  // AB比較テスト　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k);
    const b = Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k);
    return pack(r, g, b);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#12162a"), outM: hex("#223056"), outL: hex("#3d5488"),
    outOD: hex("#3a1b10"), outOM: hex("#663119"), outOL: hex("#944e25"),
    // Blue card theme
    bDeep: hex("#123078"), bDark: hex("#1a4ab0"), bMid: hex("#2568dc"),
    bHi: hex("#4fa0f8"), bSpec: hex("#9dd0ff"),
    bFaceLo: hex("#b7d6fb"), bFaceMid: hex("#dcecff"), bFaceHi: hex("#f4f9ff"),
    bBarD: hex("#6b9cd8"), bBarL: hex("#9bc3f0"),
    // Orange card theme
    oDeep: hex("#7e2c0a"), oDark: hex("#b84712"), oMid: hex("#e86c1c"),
    oHi: hex("#ff9e3d"), oSpec: hex("#ffd18a"),
    oFaceLo: hex("#f8cca0"), oFaceMid: hex("#ffe7cc"), oFaceHi: hex("#fff8ef"),
    oBarD: hex("#d99252"), oBarL: hex("#f2b982"),
    // Metallic fulcrum & beam
    sOutD: hex("#141a2e"), sOutL: hex("#45547a"),
    s0: hex("#212a46"), s1: hex("#364366"), s2: hex("#52648f"),
    s3: hex("#7e93bf"), s4: hex("#b2c4e6"), s5: hex("#e6efff"),
    // Golden winning star
    gOutD: hex("#3b1e08"), gOutL: hex("#874d14"),
    g0: hex("#9e520a"), g1: hex("#d17c12"), g2: hex("#f2a81e"),
    g3: hex("#ffce38"), g4: hex("#ffe67a"), g5: hex("#fffad6"),
    white: hex("#ffffff")
  };

  const bRamp = [P.bDeep, P.bDark, P.bMid, P.bHi, P.bSpec];
  const oRamp = [P.oDeep, P.oDark, P.oMid, P.oHi, P.oSpec];
  const sRamp = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5];
  const gRamp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5];

  function sampleRamp(ramp, v, d) {
    const f = clamp(v + (d - 0.5) * 0.14, 0, 1) * (ramp.length - 1);
    return ramp[Math.round(f)];
  }

  function sdfRoundRect(x, y, hw, hh, r) {
    const qx = Math.max(0, Math.abs(x) - (hw - r));
    const qy = Math.max(0, Math.abs(y) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  function drawCard(cx, cy, ang, isOrange, liftGlow) {
    const hw = 26.5, hh = 35.5, r = 6.5;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const ramp = isOrange ? oRamp : bRamp;
    const faceLo = isOrange ? P.oFaceLo : P.bFaceLo;
    const faceMid = isOrange ? P.oFaceMid : P.bFaceMid;
    const faceHi = isOrange ? P.oFaceHi : P.bFaceHi;
    const barD = isOrange ? P.oBarD : P.bBarD;
    const barL = isOrange ? P.oBarL : P.bBarL;
    const outD = isOrange ? P.outOD : P.outD;
    const outM = isOrange ? P.outOM : P.outM;
    const outL = isOrange ? P.outOL : P.outL;

    const bound = 48;
    const x0 = Math.max(10, Math.floor(cx - bound));
    const x1 = Math.min(size - 11, Math.ceil(cx + bound));
    const y0 = Math.max(10, Math.floor(cy - bound));
    const y1 = Math.min(size - 11, Math.ceil(cy + bound));

    // Cast bevel thickness shadow right beneath rotated card
    const lipOffY = 4.2;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy - lipOffY;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const d = sdfRoundRect(lx, ly, hw, hh, r);
        if (d <= 0.1) {
          data[y * size + x] = d > -1.35 ? outD : ramp[0];
        }
      }
    }

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const d = sdfRoundRect(lx, ly, hw, hh, r);
        if (d > 1.35) continue;

        const idx = y * size + x;
        const dither = bayer[y & 3][x & 3] / 16;

        // Selective colored outline
        if (d > 0.05) {
          data[idx] = (lx + ly < -18) ? outL : (lx + ly > 18 ? outD : outM);
          continue;
        }

        let col;
        const hdrBot = -hh + 15.0;
        if (ly < hdrBot) {
          // Glossy rounded card header strip
          const hv = 0.62 - ((ly + hh) / 15.0) * 0.42 - (lx / hw) * 0.16 + liftGlow * 0.12;
          col = sampleRamp(ramp, hv, dither);
          if (ly < -hh + 2.3) col = mixC(ramp[4], P.white, 0.35 + liftGlow * 0.3);
          else if (ly > hdrBot - 1.6) col = ramp[0];
          // Tiny header indicator pips (no text)
          const p1 = Math.hypot(lx + 16.5, ly + hh - 7.8);
          const p2 = Math.hypot(lx + 9.0, ly + hh - 7.8);
          if (p1 < 2.2 || p2 < 2.2) {
            col = ly < -hh + 7.2 ? P.white : ramp[4];
          }
          // Glossy diagonal streak across header
          const streak = lx + (ly + hh) * 1.4;
          if (streak > 4 && streak < 13 && ly < hdrBot - 2.0) {
            col = mixC(col, P.white, 0.45);
          }
        } else {
          // Soft ceramic card face with Bayer vertical shading
          const fv = clamp((ly - hdrBot) / (hh - hdrBot), 0, 1);
          col = fv < 0.32 ? faceHi : (fv > 0.80 + (dither - 0.5) * 0.18 ? faceLo : faceMid);
          // Subtle inner edge rim lighting
          if (lx < -hw + 2.2) col = P.white;
          else if (lx > hw - 2.4 || ly > hh - 2.8) col = faceLo;
          if (ly > hh - 4.8 && ly <= hh - 2.8) col = mixC(faceLo, ramp[1], 0.35);

          // Media hero preview box (rounded bevel block, no text)
          const md = sdfRoundRect(lx, ly + 4.0, 18.2, 8.6, 2.8);
          if (md <= 0.9) {
            if (md > 0) col = ramp[0];
            else {
              const mv = 0.72 - ((ly + 12.6) / 17.2) * 0.48 - (lx / 18.2) * 0.14;
              col = sampleRamp(ramp, mv, dither);
              // Abstract geometric mountain/sun crest inside hero box
              if (isOrange) {
                const sd = Math.hypot(lx - 7.5, ly + 6.5);
                if (sd < 3.6) col = sd < 2.0 ? P.g5 : P.g3;
              }
              const hill = -0.2 + Math.sin(lx * 0.22 + (isOrange ? 0.5 : -0.4)) * 2.2 + (lx * 0.08);
              if (ly > hill && md < -0.6) col = sampleRamp(ramp, 0.25 + (1 - (ly - hill) / 7) * 0.22, dither);
              if (ly < -11.0) col = mixC(col, P.white, 0.45);
            }
          }

          // Placeholder horizontal rounded UI bars (no letters)
          const b1 = sdfRoundRect(lx + 1.0, ly - 11.2, 17.2, 2.3, 1.5);
          const b2 = sdfRoundRect(lx + 5.8, ly - 19.2, 12.4, 2.3, 1.5);
          const b3 = sdfRoundRect(lx + 8.5, ly - 26.8, 9.7, 2.0, 1.4);
          if (b1 <= 0) col = ly < 10.6 ? barL : barD;
          else if (b2 <= 0) col = ly < 18.6 ? barL : barD;
          else if (b3 <= 0) col = ly < 26.2 ? barL : barD;

          // Subtle orange-winner warm corner sheen on top edge
          if (isOrange && liftGlow > 0.35 && lx + ly < -10) {
            col = mixC(col, P.white, 0.22 * liftGlow);
          }
        }
        data[idx] = col;
      }
    }
  }

  function drawStar(cx, cy, outerR, gleam) {
    const innerR = outerR * 0.46;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * (Math.PI / 5);
      const rad = (i & 1) === 0 ? outerR : innerR;
      pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
    }
    const x0 = Math.max(8, Math.floor(cx - outerR - 4));
    const x1 = Math.min(size - 9, Math.ceil(cx + outerR + 4));
    const y0 = Math.max(8, Math.floor(cy - outerR - 4));
    const y1 = Math.min(size - 9, Math.ceil(cy + outerR + 4));

    function signedDistPoly(px, py) {
      let d2 = Infinity;
      let s = 1;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        const ex = bx - ax, ey = by - ay;
        const wx = px - ax, wy = py - ay;
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1);
        const qx = wx - ex * t, qy = wy - ey * t;
        d2 = Math.min(d2, qx * qx + qy * qy);
        const c1 = py >= ay, c2 = py < by, c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(d2);
    }

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const sd = signedDistPoly(dx, dy);
        if (sd > 1.55) continue;
        const idx = y * size + x;
        if (sd > 0.15) {
          data[idx] = (dx + dy < -3) ? P.gOutL : P.gOutD;
          continue;
        }
        const dither = bayer[y & 3][x & 3] / 16;
        // Faceted radial bevel star shading
        const ang = Math.atan2(dy, dx);
        const sector = Math.sin(ang * 5 + Math.PI * 0.5);
        const centerGlow = clamp(1 - Math.hypot(dx, dy) / outerR, 0, 1);
        let v = 0.52 + centerGlow * 0.34 - (dx * 0.015 + dy * 0.025) + sector * 0.12 + gleam * 0.16;
        let col = sampleRamp(gRamp, v, dither);
        if (sd > -1.3 && dx + dy < -4) col = P.g5;
        else if (sd > -1.4 && dy > 2) col = P.g0;
        if (gleam > 0.55 && centerGlow > 0.55) col = mixC(P.g5, P.white, (gleam - 0.55) * 2.0);
        data[idx] = col;
      }
    }

    // Crisp sparkle rays when star glows brightly
    if (gleam > 0.35) {
      const spLen = Math.round(4 + gleam * 6);
      const sx = Math.round(cx + outerR * 0.88);
      const sy = Math.round(cy - outerR * 0.65);
      for (let i = -spLen; i <= spLen; i++) {
        const c = Math.abs(i) <= Math.ceil(spLen * 0.45) ? P.white : P.g4;
        if (sx + i >= 8 && sx + i < size - 8) data[sy * size + sx + i] = c;
        if (sy + i >= 8 && sy + i < size - 8) data[(sy + i) * size + sx] = c;
      }
      const s2x = Math.round(cx - outerR * 0.82);
      const s2y = Math.round(cy - outerR * 0.42);
      const sp2 = Math.max(2, Math.round(spLen * 0.55));
      for (let i = -sp2; i <= sp2; i++) {
        const c = Math.abs(i) <= 1 ? P.white : P.g4;
        if (s2x + i >= 8 && s2x + i < size - 8) data[s2y * size + s2x + i] = c;
        if (s2y + i >= 8 && s2y + i < size - 8) data[(s2y + i) * size + s2x] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.fill(0);

    const beamAng = -0.105 * Math.cos(ph); // frame=0: left lower, right orange lifted!
    const ca = Math.cos(beamAng), sa = Math.sin(beamAng);

    // 1. Metallic seesaw beam spanning x=30..129
    for (let x = 28; x <= 131; x++) {
      const rx = x - 79.5;
      const by = 123.5 + Math.sin(beamAng) * rx;
      for (let y = Math.floor(by - 6); y <= Math.ceil(by + 6); y++) {
        const dy = y - by;
        const lx = rx * ca + dy * sa;
        const ly = -rx * sa + dy * ca;
        const bd = sdfRoundRect(lx, ly, 48.0, 4.2, 3.0);
        if (bd > 1.35) continue;
        const idx = y * size + x;
        if (bd > 0) {
          data[idx] = ly < 0 ? P.sOutL : P.sOutD;
        } else {
          const dither = bayer[y & 3][x & 3] / 16;
          const v = 0.72 - (ly + 4.2) / 8.4 * 0.65;
          data[idx] = sampleRamp(sRamp, v, dither);
        }
      }
    }

    // 2. Brushed steel triangular fulcrum base (y=122..140)
    const fy0 = 120, fy1 = 140;
    for (let y = fy0; y <= fy1; y++) {
      const f = (y - fy0) / (fy1 - fy0);
      const hw = 4.5 + f * 15.5;
      for (let x = Math.floor(79.5 - hw - 2); x <= Math.ceil(79.5 + hw + 2); x++) {
        const dx = x - 79.5;
        const adx = Math.abs(dx);
        if (adx > hw + 1.4) continue;
        const idx = y * size + x;
        if (adx > hw || y === fy1 || y === fy0) {
          data[idx] = (dx < 0 && y < fy1 - 2) ? P.sOutL : P.sOutD;
          continue;
        }
        const dither = bayer[y & 3][x & 3] / 16;
        const lit = 0.58 - (dx / Math.max(1, hw)) * 0.34 - (y > fy1 - 4 ? 0.32 : 0);
        data[idx] = sampleRamp(sRamp, lit, dither);
      }
    }
    // Fulcrum glossy pivot rivet bolt
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.2) continue;
        const idx = (124 + dy) * size + (79 + dx);
        if (d > 4.0) data[idx] = P.sOutD;
        else if (d < 1.8 && dx <= 0 && dy <= 0) data[idx] = P.white;
        else data[idx] = sampleRamp(sRamp, 0.72 - (dx + dy) * 0.08, 0.5);
      }
    }

    // 3. Left blue card & right orange card rocking gently
    const leftLift = 8.2 * Math.cos(ph);
    const rightLift = -8.2 * Math.cos(ph);
    const winWave = 0.5 + 0.5 * Math.cos(ph);
    drawCard(45.5, 86.5 + leftLift, beamAng * 0.85, false, 0);
    drawCard(113.5, 86.5 + rightLift, beamAng * 0.85, true, winWave);

    // 4. Bouncing golden winning star above orange card
    const bounce = Math.abs(Math.sin(ph * 2)) * 5.2 * winWave;
    const starR = 14.5 + winWave * 3.0;
    const starY = 36.5 + rightLift * 0.65 - bounce;
    drawStar(113.5, starY, starR, winWave);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return abtesting_hi;
},
function(){
const kanbanboard_hi = (() => {
  // カンバンボード　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k);
    const b = Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k);
    return pack(r, g, b);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0c1020"), outM: hex("#1b2546"), outL: hex("#354776"),
    b0: hex("#111834"), b1: hex("#192348"), b2: hex("#212f5e"), b3: hex("#2b3e76"),
    b4: hex("#3c5394"), b5: hex("#5772ba"), b6: hex("#819cd9"),
    laneD: hex("#0d1429"), laneM: hex("#141e3c"), laneL: hex("#1d2b52"), laneRim: hex("#2f4478"),
    shadow: hex("#080c1c"),
    // Lane header accent bars (blue, teal, emerald)
    h0D: hex("#2c5ab0"), h0L: hex("#5fa0f2"),
    h1D: hex("#1e7e7a"), h1L: hex("#50d0c6"),
    h2D: hex("#248a52"), h2L: hex("#5be28c"),
    // Glossy cyan cards
    cOutD: hex("#0b203b"), cOutL: hex("#1b5d99"),
    c0: hex("#12447d"), c1: hex("#1b67b0"), c2: hex("#2790db"), c3: hex("#4ec0f5"),
    c4: hex("#8ae0ff"), c5: hex("#cef5ff"), cBar: hex("#14629c"), white: hex("#ffffff")
  };
  const bRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.b6];
  const cRamp = [P.c0, P.c1, P.c2, P.c3, P.c4, P.c5];

  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  function ease(u) {
    const c = clamp(u, 0, 1);
    return c * c * (3 - 2 * c);
  }

  // Pre-render deep navy 3D kanban board with 3 recessed column lanes
  const baseBuf = new Uint32Array(size * size);
  const bx0 = 14, by0 = 28, bx1 = 145, by1 = 131; // 132px wide -> 82.5% occ!
  const laneXs = [24, 63, 102];
  const laneW = 34;
  const ly0 = 40, ly1 = 117;
  const hCols = [[P.h0D, P.h0L], [P.h1D, P.h1L], [P.h2D, P.h2L]];

  for (let y = by0 - 2; y <= by1 + 2; y++) {
    for (let x = bx0 - 2; x <= bx1 + 2; x++) {
      const d = sdfRR(x, y, bx0, by0, bx1, by1, 13.5);
      if (d > 1.45) continue;
      const idx = y * size + x;
      if (d > 0) {
        baseBuf[idx] = (y < by0 + 18 || x < bx0 + 14) ? P.outL : (y > by1 - 12 || x > bx1 - 10 ? P.outD : P.outM);
        continue;
      }
      const dither = bayer[y & 3][x & 3] / 16;
      // Rich bevel board body
      let v = 0.58 - ((y - by0) / (by1 - by0)) * 0.42 - ((x - bx0) / (bx1 - bx0)) * 0.14;
      let col = bRamp[clamp(Math.round((v + (dither - 0.5) * 0.12) * (bRamp.length - 1)), 0, bRamp.length - 1)];
      if (y >= by1 - 8) col = mixC(P.b0, P.b1, dither > 0.5 ? 0.5 : 0);
      else if (y >= by1 - 10 && x >= bx0 + 10 && x <= bx1 - 10) col = P.b4;
      if (y <= by0 + 2.5) col = P.b5;
      if (y <= by0 + 4.5 && y > by0 + 2.5 && x >= bx0 + 14 && x <= bx1 - 18) col = P.b6;
      if (x <= bx0 + 2.5 && y < by1 - 8) col = P.b4;
      if (x >= bx1 - 2.5 && y > by0 + 8) col = P.b1;
      baseBuf[idx] = col;
    }
  }

  // Three recessed vertical column lanes with bevel rim & colored header accent bars
  for (let i = 0; i < 3; i++) {
    const lx0 = laneXs[i], lx1 = lx0 + laneW - 1;
    const [hd, hl] = hCols[i];
    for (let y = ly0 - 1; y <= ly1 + 1; y++) {
      for (let x = lx0 - 1; x <= lx1 + 1; x++) {
        const d = sdfRR(x, y, lx0, ly0, lx1, ly1, 5.5);
        if (d > 1.0) continue;
        const idx = y * size + x;
        if (d > 0) {
          baseBuf[idx] = y > ly1 - 4 ? P.laneRim : P.outD;
          continue;
        }
        const dither = bayer[y & 3][x & 3] / 16;
        let col = y < ly0 + 5 || x < lx0 + 3 ? P.laneD : (y > ly1 - 12 && dither > 0.45 ? P.laneL : P.laneM);
        // Header colored accent pill bar
        const hdD = sdfRR(x, y, lx0 + 5, ly0 + 5, lx1 - 5, ly0 + 11, 2.8);
        if (hdD <= 0) {
          col = y < ly0 + 7 ? hl : (y > ly0 + 9.5 ? mixC(hd, P.laneD, 0.3) : hd);
          if (y === ly0 + 5 && x > lx0 + 8 && x < lx1 - 8) col = mixC(hl, P.white, 0.45);
        }
        // Subtle dashed drop slot guides inside lanes
        if (i === 1 && y >= 57 && y <= 81 && x >= lx0 + 4 && x <= lx1 - 4) {
          const sd = sdfRR(x, y, lx0 + 4, 57, lx1 - 4, 81, 4.0);
          if (sd <= 0 && sd > -1.3 && ((x + y) & 3) < 2) {
            col = P.laneRim;
          }
        }
        baseBuf[idx] = col;
      }
    }
  }

  function drawCard(x0, y0, lift, glow) {
    const w = 28, h = 23;
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    // Soft cast shadow on board when floating
    if (lift > 0.05) {
      const sy = Math.round(lift * 8 + 4);
      const sx = Math.round(lift * 4 + 2);
      for (let y = y0 + sy; y <= y1 + sy; y++) {
        for (let x = x0 + sx; x <= x1 + sx; x++) {
          if (x < bx0 + 4 || x > bx1 - 4 || y < by0 + 6 || y > by1 - 8) continue;
          const d = sdfRR(x, y, x0 + sx, y0 + sy, x1 + sx, y1 + sy, 4.5);
          if (d <= 0) {
            const idx = y * size + x;
            const dither = bayer[y & 3][x & 3] / 16;
            if (d < -1.5 || dither > 0.38) {
              data[idx] = mixC(data[idx], P.shadow, d < -2 ? 0.72 : 0.48);
            }
          }
        }
      }
    }

    for (let y = y0 - 2; y <= y1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        const d = sdfRR(x, y, x0, y0, x1, y1, 4.5);
        if (d > 1.3) continue;
        const idx = y * size + x;
        if (d > 0) {
          data[idx] = (y < y0 + 8 && x < x1 - 4) ? (glow ? P.c5 : P.cOutL) : P.cOutD;
          continue;
        }
        const dither = bayer[y & 3][x & 3] / 16;
        const v = clamp(0.75 - ((y - y0) / h) * 0.56 - ((x - x0) / w) * 0.14 + (glow ? 0.16 : 0), 0, 1);
        let col = cRamp[clamp(Math.round((v + (dither - 0.5) * 0.12) * (cRamp.length - 1)), 0, cRamp.length - 1)];
        if (y >= y1 - 2.5) col = P.c0;
        else if (y <= y0 + 2) col = glow ? P.white : P.c5;
        else if (x <= x0 + 1.5 && y < y1 - 3) col = glow ? P.white : P.c4;
        // Subtle blank content bar strips (no text)
        const b1 = sdfRR(x, y, x0 + 5, y0 + 8, x1 - 7, y0 + 11, 1.4);
        const b2 = sdfRR(x, y, x0 + 5, y0 + 14, x0 + 15, y0 + 16, 1.0);
        if (b1 <= 0) col = y < y0 + 9.5 ? P.c5 : P.cBar;
        else if (b2 <= 0) col = P.cBar;
        // Crisp glossy dot top-left
        if (Math.hypot(x - (x0 + 5), y - (y0 + 4.5)) < 1.3) col = P.white;
        data[idx] = col;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Frame 0 catches the cyan card floating gracefully from left to center!
    const u = ((t / N) + 0.14) % 1;
    data.set(baseBuf);

    // 2 static cards + 1 moving card = 3 bright cyan cards total
    drawCard(66, 86, 0, false);
    drawCard(105, 59, 0, false);

    let mv = 0, lift = 0;
    if (u < 0.08) { mv = 0; lift = 0; }
    else if (u < 0.36) {
      const p = (u - 0.08) / 0.28;
      mv = ease(p);
      lift = Math.sin(p * Math.PI);
    } else if (u < 0.56) { mv = 1; lift = 0; }
    else if (u < 0.84) {
      const p = (u - 0.56) / 0.28;
      mv = 1 - ease(p);
      lift = Math.sin(p * Math.PI);
    } else { mv = 0; lift = 0; }

    const cx = Math.round(27 + mv * 39);
    const cy = Math.round(60 - mv * 2 - lift * 11);
    drawCard(cx, cy, lift, lift > 0.25);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kanbanboard_hi;
},
function(){
const timelineview_hi = (() => {
  // タイムライン表示　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k);
    const b = Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k);
    return pack(r, g, b);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(u) { const c = clamp(u, 0, 1); return c * c * (3 - 2 * c); }

  const P = {
    outD: hex("#111730"), outL: hex("#324c85"), white: hex("#ffffff"),
    // Blue time axis ramp
    ax: [hex("#133074"), hex("#1c54b4"), hex("#2e7ee6"), hex("#63b4ff"), hex("#c2e8ff")],
    // Band 1 coral-orange
    c: [hex("#7a2210"), hex("#ba3f1c"), hex("#ec6930"), hex("#ff9e66"), hex("#ffe0c4")],
    // Band 2 emerald-green
    g: [hex("#0e4e28"), hex("#198544"), hex("#2cc264"), hex("#6ef096"), hex("#d0ffdc")],
    // Band 3 golden-amber
    a: [hex("#7c4608"), hex("#ba7310"), hex("#f0a61e"), hex("#ffd452"), hex("#fff8cc")]
  };

  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  function drawRampBar(x0, y0, x1, y1, r, ramp, glow, tipFlash) {
    const h = y1 - y0;
    for (let y = Math.floor(y0 - 2); y <= Math.ceil(y1 + 2); y++) {
      for (let x = Math.floor(x0 - 2); x <= Math.ceil(x1 + 2); x++) {
        const d = sdfRR(x, y, x0, y0, x1, y1, r);
        if (d > 1.4) continue;
        const idx = y * size + x;
        if (d > 0) {
          data[idx] = y < (y0 + y1) * 0.5 ? P.outL : P.outD;
          continue;
        }
        const dither = bayer[y & 3][x & 3] / 16;
        const v = clamp(0.76 - ((y - y0) / h) * 0.62 + glow * 0.24, 0, 1);
        let col = ramp[clamp(Math.round((v + (dither - 0.5) * 0.14) * (ramp.length - 1)), 0, ramp.length - 1)];
        if (y <= y0 + 2.2) col = mixC(ramp[4], P.white, 0.3 + glow * 0.65);
        else if (y >= y1 - 2.6) col = ramp[0];
        if (glow > 0.35 && y <= y0 + 5.5) col = mixC(col, P.white, glow * 0.4);
        if (tipFlash && x >= x1 - 6.5) col = mixC(ramp[4], P.white, clamp((x - (x1 - 6.5)) / 5.5, 0, 1));
        data[idx] = col;
      }
    }
  }

  function drawNode(cx, cy, lit) {
    const rad = 10.5;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad + 1.5) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        const idx = py * size + px;
        if (d > rad) {
          data[idx] = (dx + dy < -6) ? P.outL : P.outD;
          continue;
        }
        const nx = dx / rad, ny = dy / rad;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const dither = bayer[py & 3][px & 3] / 16;
        const v = clamp(0.45 - nx * 0.34 - ny * 0.38 + nz * 0.26 + lit * 0.25, 0, 1);
        let col = P.ax[clamp(Math.round((v + (dither - 0.5) * 0.12) * 4), 0, 4)];
        if (d > rad - 2.2) col = (nx + ny > 0.3) ? P.ax[0] : (lit > 0.3 ? P.white : P.ax[3]);
        if (d < 4.2 + lit * 1.4) col = lit > 0.2 ? P.white : P.ax[4];
        if (Math.hypot(nx + 0.36, ny + 0.38) < 0.26) col = P.white;
        data[idx] = col;
      }
    }
  }

  function drawStem(cx, y0, y1, glow) {
    for (let y = y0; y <= y1; y++) {
      for (let dx = -4; dx <= 4; dx++) {
        const idx = y * size + (cx + dx);
        if (Math.abs(dx) === 4) data[idx] = dx < 0 ? P.outL : P.outD;
        else if (dx <= -2) data[idx] = glow > 0.3 ? P.white : P.ax[3];
        else if (dx >= 2) data[idx] = P.ax[0];
        else data[idx] = glow > 0.4 ? P.ax[4] : P.ax[2];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Frame 0 showcases all 3 luminous horizontal bands!
    const u = ((t / N) + 0.68) % 1;
    data.fill(0);

    let p0, p1, p2, g0 = 0, g1 = 0, g2 = 0;
    if (u < 0.24) {
      p0 = ease(u / 0.18); p1 = 0; p2 = 0;
      g0 = p0 > 0.5 ? 0.85 : 0.4;
    } else if (u < 0.46) {
      p0 = 1; p1 = ease((u - 0.24) / 0.18); p2 = 0;
      g1 = p1 > 0.5 ? 0.85 : 0.4;
    } else if (u < 0.66) {
      p0 = 1; p1 = 1; p2 = ease((u - 0.46) / 0.18);
      g2 = p2 > 0.5 ? 0.85 : 0.4;
    } else if (u < 0.84) {
      p0 = 1; p1 = 1; p2 = 1;
      const all = Math.sin(((u - 0.66) / 0.18) * Math.PI);
      g0 = g1 = g2 = all;
    } else {
      const k = 1 - ease((u - 0.84) / 0.16);
      p0 = k; p1 = k; p2 = k;
    }

    // Connecting stems
    if (p0 > 0.04) drawStem(37, 48, 76, g0);
    if (p1 > 0.04) drawStem(80, 84, 108, g1);
    if (p2 > 0.04) drawStem(122, 48, 76, g2);

    // Three staggered horizontal color bands above & below axis
    if (p0 > 0.05) {
      const w0 = Math.max(12, 54 * p0);
      drawRampBar(24, 28, 24 + w0, 50, 7.0, P.c, g0, p0 > 0.08 && p0 < 0.99);
    }
    if (p1 > 0.05) {
      const w1 = Math.max(12, 58 * p1);
      drawRampBar(52, 108, 52 + w1, 130, 7.0, P.g, g1, p1 > 0.08 && p1 < 0.99);
    }
    if (p2 > 0.05) {
      const w2 = Math.max(12, 50 * p2);
      drawRampBar(89, 28, 89 + w2, 50, 7.0, P.a, g2, p2 > 0.08 && p2 < 0.99);
    }

    // Main horizontal blue time axis (x=14..145 -> 132px = 82.5% occ)
    drawRampBar(14, 73, 145, 86, 5.8, P.ax, Math.max(g0, g1, g2) * 0.25, false);

    // Three glossy circular milestone nodes on axis
    drawNode(37, 79.5, g0);
    drawNode(80, 79.5, g1);
    drawNode(122, 79.5, g2);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return timelineview_hi;
},
function(){
const ganttbars_hi = (() => {
  // スケジュール帯　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k);
    const b = Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k);
    return pack(r, g, b);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(u) { const c = clamp(u, 0, 1); return c * c * (3 - 2 * c); }

  const P = {
    outD: hex("#11172c"), outL: hex("#31446e"), white: hex("#ffffff"),
    divD: hex("#5a6c90"), divM: hex("#8fa4c8"), divL: hex("#ccd9ee"),
    b: [hex("#133074"), hex("#1c54b4"), hex("#2e80e6"), hex("#65b6ff"), hex("#c4eaff")],
    g: [hex("#0e4e28"), hex("#198544"), hex("#2ec466"), hex("#72f09a"), hex("#d2ffde")],
    o: [hex("#7e2c0a"), hex("#ba4912"), hex("#ec741e"), hex("#ffab4a"), hex("#ffe6b8")]
  };

  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  // Pre-render subtle vertical schedule guide lines spanning y=18..141 (124px = 77.5% occ)
  const bgBuf = new Uint32Array(size * size);
  const guideXs = [31, 63, 95, 127];
  for (const gx of guideXs) {
    for (let y = 18; y <= 141; y++) {
      for (let dx = -3; dx <= 3; dx++) {
        const idx = y * size + (gx + dx);
        if (y === 18 || y === 141) {
          bgBuf[idx] = Math.abs(dx) <= 2 ? P.outD : 0;
        } else if (dx === -3) bgBuf[idx] = P.outL;
        else if (dx === 3) bgBuf[idx] = P.outD;
        else if (dx === -2 || dx === -1) bgBuf[idx] = P.divL;
        else if (dx === 2) bgBuf[idx] = P.divD;
        else bgBuf[idx] = P.divM;
      }
    }
  }

  function drawBar(x0, y0, w, h, ramp, flash, growing) {
    if (w < 12) return;
    const x1 = x0 + w - 1;
    const y1 = y0 + h - 1;
    // Soft cast shadow onto vertical guide lines beneath bar
    for (let y = y0 + 4; y <= y1 + 5; y++) {
      for (let x = x0 + 2; x <= x1 + 4; x++) {
        const d = sdfRR(x, y, x0 + 2, y0 + 4, x1 + 4, y1 + 5, 6.2);
        if (d <= 0 && data[y * size + x]) {
          data[y * size + x] = mixC(data[y * size + x], P.outD, 0.55);
        }
      }
    }
    for (let y = Math.floor(y0 - 2); y <= Math.ceil(y1 + 2); y++) {
      for (let x = Math.floor(x0 - 2); x <= Math.ceil(x1 + 2); x++) {
        const d = sdfRR(x, y, x0, y0, x1, y1, 6.0);
        if (d > 1.45) continue;
        const idx = y * size + x;
        if (d > 0) {
          data[idx] = y < (y0 + y1) * 0.5 ? P.outL : P.outD;
          continue;
        }
        const dither = bayer[y & 3][x & 3] / 16;
        const v = clamp(0.76 - ((y - y0) / h) * 0.60 + flash * 0.28, 0, 1);
        let col = ramp[clamp(Math.round((v + (dither - 0.5) * 0.14) * 4), 0, 4)];
        if (y <= y0 + 2.5) col = mixC(ramp[4], P.white, 0.35 + flash * 0.6);
        else if (y >= y1 - 3.2) col = ramp[0];
        if (x <= x0 + 2.2 && y < y1 - 3) col = mixC(ramp[3], P.white, 0.25 + flash * 0.4);
        if (x >= x1 - 2.2 && y > y0 + 3) col = ramp[0];
        // Diagonal glossy highlight notch near left end
        if (x - x0 > 6 && x - x0 < 18 && y > y0 + 2 && y < y0 + 8 && Math.abs((x - x0) - (y - y0) * 1.1 - 6) < 2.2) {
          col = mixC(col, P.white, 0.4);
        }
        // Subtle inner progress sheen band on flash
        if (flash > 0.35 && y > y0 + 2 && y < y0 + 9) {
          col = mixC(col, P.white, flash * 0.42);
        }
        // Bright advancing tip flash
        if (growing && x >= x1 - 7.5) {
          col = mixC(ramp[4], P.white, clamp((x - (x1 - 7.5)) / 6.5, 0, 1));
        }
        data[idx] = col;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Start frame=0 at complete glowing state so all 3 bars read crisply!
    const u = ((t / N) + 0.68) % 1;
    data.set(bgBuf);

    let p0, p1, p2, flash = 0;
    if (u < 0.22) { p0 = ease(u / 0.19); p1 = 0; p2 = 0; }
    else if (u < 0.44) { p0 = 1; p1 = ease((u - 0.22) / 0.19); p2 = 0; }
    else if (u < 0.66) { p0 = 1; p1 = 1; p2 = ease((u - 0.44) / 0.19); }
    else if (u < 0.85) { p0 = 1; p1 = 1; p2 = 1; flash = Math.sin(((u - 0.66) / 0.19) * Math.PI); }
    else {
      const k = 1 - ease((u - 0.85) / 0.15);
      p0 = k; p1 = k; p2 = k;
    }

    // Horizontal staggered bars spanning x=18..141 (124px wide -> 77.5% occ)
    if (p0 > 0.08) drawBar(18, 28, Math.max(14, Math.round(76 * p0)), 24, P.b, flash, p0 > 0.08 && p0 < 0.99);
    if (p1 > 0.08) drawBar(42, 68, Math.max(14, Math.round(80 * p1)), 24, P.g, flash, p1 > 0.08 && p1 < 0.99);
    if (p2 > 0.08) drawBar(64, 108, Math.max(14, Math.round(77 * p2)), 24, P.o, flash, p2 > 0.08 && p2 < 0.99);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ganttbars_hi;
},
function(){
const heatmapgrid_hi = (() => {
  // ヒートマップ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Rich heat ramp: pale sky-blue -> yellow-green -> warm orange -> vivid crimson-red
  const STOPS = [
    [106, 194, 252],
    [124, 226, 94],
    [255, 168, 42],
    [234, 58, 56]
  ];

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpRGB(a, b, t) {
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t
    ];
  }
  function sampleHeat(u) {
    const w = ((u % 1) + 1) % 1;
    const s = w * STOPS.length;
    const idx = Math.floor(s) % STOPS.length;
    const next = (idx + 1) % STOPS.length;
    return lerpRGB(STOPS[idx], STOPS[next], s - Math.floor(s));
  }
  function shadeCol(rgb, k, add) {
    return pack(
      clamp(Math.round(rgb[0] * k + add), 0, 255),
      clamp(Math.round(rgb[1] * k + add), 0, 255),
      clamp(Math.round(rgb[2] * k + add), 0, 255)
    );
  }

  function sdfRR(x, y, hw, hh, r) {
    const qx = Math.max(0, Math.abs(x) - (hw - r));
    const qy = Math.max(0, Math.abs(y) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  // Precompute local tile geometry once (3x3 rounded squares, NO outer frame, NO numbers)
  // tile = 38px, gap = 7px -> 3*38 + 2*7 = 128px -> x=16..143 (80.0% occ)
  const tile = 38, gap = 7, start = 16;
  const hw = tile * 0.5 - 0.5, hh = tile * 0.5 - 0.5;
  const tilePixels = [];
  for (let ty = 0; ty < tile; ty++) {
    for (let tx = 0; tx < tile; tx++) {
      const lx = tx - hw, ly = ty - hh;
      const d = sdfRR(lx, ly, hw, hh, 8.2);
      if (d > 0.25) continue;
      // Classify bevel / interior shading weight once!
      const isOut = d > -1.35;
      const outLit = isOut && (lx + ly < -6);
      const isSpec = Math.hypot((lx + 9.2) * 0.72, (ly + 11.2) * 1.35) < 4.5 && !isOut;
      const vGrad = clamp(0.68 - (ty / tile) * 0.52 - (tx / tile) * 0.14, 0, 1);
      const bevel = d > -4.0 && !isOut ? (lx + ly < -4 ? 0.16 : -0.22) : 0;
      const dither = (bayer[ty & 3][tx & 3] / 16 - 0.5) * 0.10;
      tilePixels.push(tx, ty, isOut ? (outLit ? 2 : 1) : (isSpec ? 3 : 0), vGrad + bevel + dither);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    for (let r = 0; r < 3; r++) {
      const y0 = start + r * (tile + gap);
      for (let c = 0; c < 3; c++) {
        const x0 = start + c * (tile + gap);
        const wave = ((r + c) / 4) * 0.72 + (t / N);
        const base = sampleHeat(wave);

        const lut = [
          shadeCol(base, 0.26, 8),   // 0 outD
          shadeCol(base, 0.52, 24),  // 1 outL
          shadeCol(base, 0.70, 0),   // 2 deep
          shadeCol(base, 0.86, 6),   // 3 lo
          shadeCol(base, 1.00, 8),   // 4 mid
          shadeCol(base, 0.96, 36),  // 5 hi
          shadeCol(base, 0.84, 78),  // 6 sheen
          shadeCol(base, 0.65, 118), // 7 spec
        ];

        for (let i = 0; i < tilePixels.length; i += 4) {
          const tx = tilePixels[i], ty = tilePixels[i + 1];
          const kind = tilePixels[i + 2];
          let col;
          if (kind === 1) col = lut[0];
          else if (kind === 2) col = lut[1];
          else if (kind === 3) col = lut[7];
          else {
            const v = tilePixels[i + 3];
            const idx = clamp(Math.floor(v * 5) + 2, 2, 6);
            col = lut[idx];
          }
          data[(y0 + ty) * size + (x0 + tx)] = col;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return heatmapgrid_hi;
},
function(){
const areachart_hi = (() => {
  // 推移エリアグラフ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixRGB(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k)
    );
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const K_OUTD = hex("#131c38");
  const K_OUTL = hex("#364f82");
  const WHITE = hex("#ffffff");
  const AX_HI = hex("#72c4ff");
  const AX_MID = hex("#246cd8");
  const AX_LO = hex("#153580");
  const LN_SPEC = hex("#b4e6ff");
  const LN_HI = hex("#45a8ff");
  const LN_MID = hex("#1f74df");
  const LN_LO = hex("#1444a2");

  const BG_HI = [242, 248, 255];
  const BG_MID = [224, 236, 252];
  const BG_LO = [194, 214, 238];
  const GRID_LN = [184, 204, 230];
  const AQUA_TOP = [48, 178, 252];
  const AQUA_BOT = [120, 216, 252];

  const bx0 = 16, by0 = 22, bx1 = 143, by1 = 136; // 128px wide -> 80.0% occ
  const baseLineY = 120;
  const axX = 28;

  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  // Precompute card mask & base background gradient RGB values
  const mask = new Int8Array(size * size);
  for (let y = by0 - 2; y <= by1 + 2; y++) {
    for (let x = bx0 - 2; x <= bx1 + 2; x++) {
      const d = sdfRR(x, y, bx0, by0, bx1, by1, 11.5);
      if (d > 1.35) continue;
      mask[y * size + x] = d > 0 ? (y < 60 || x < 60 ? 2 : 1) : 3;
    }
  }

  const ys = new Float32Array(size);
  const peakA = 56, peakB = 104;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.fill(0);

    const p1y = 51 - Math.sin(ph) * 10.5;
    const p2y = 58 + Math.sin(ph) * 10.5;
    const g1 = Math.max(0, Math.cos(ph));
    const g2 = Math.max(0, -Math.cos(ph));

    for (let x = 0; x < size; x++) {
      const m1 = Math.exp(-Math.pow((x - peakA) / 21.5, 2)) * (baseLineY - p1y);
      const m2 = Math.exp(-Math.pow((x - peakB) / 22.8, 2)) * (baseLineY - p2y);
      ys[x] = baseLineY - Math.max(m1, m2, m1 * 0.65 + m2 * 0.65);
    }

    for (let y = by0 - 2; y <= by1 + 2; y++) {
      const isGuide = (y === 50 || y === 73 || y === 96);
      const vCard = (y - by0) / (by1 - by0);
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const idx = y * size + x;
        const m = mask[idx];
        if (!m) continue;
        if (m === 1) { data[idx] = K_OUTD; continue; }
        if (m === 2) { data[idx] = K_OUTL; continue; }

        const dither = bayer[y & 3][x & 3] / 16;
        let base = vCard < 0.14 ? BG_HI : (vCard > 0.88 + (dither - 0.5) * 0.08 ? BG_LO : BG_MID);
        if (y >= by1 - 5) base = BG_LO;
        else if (y <= by0 + 2) base = BG_HI;

        if (isGuide && x >= 31 && x <= 134 && (x & 3) < 3) base = GRID_LN;

        let col = pack(base[0], base[1], base[2]);

        // Translucent-look aqua fill rendered with smooth opaque RGB + subtle Bayer dither!
        const cy = ys[x];
        if (x >= axX + 1 && x <= 133 && y >= cy && y <= baseLineY) {
          const dist = y - cy;
          const depthT = clamp((baseLineY - y) / 72, 0, 1);
          const alpha = clamp(0.18 + depthT * 0.54 + (dither - 0.5) * 0.06, 0.12, 0.82);
          const aq = [
            AQUA_BOT[0] + (AQUA_TOP[0] - AQUA_BOT[0]) * depthT,
            AQUA_BOT[1] + (AQUA_TOP[1] - AQUA_BOT[1]) * depthT,
            AQUA_BOT[2] + (AQUA_TOP[2] - AQUA_BOT[2]) * depthT
          ];
          col = mixRGB(base, aq, alpha);
          // Rich beveled blue mountain ridge polyline
          if (dist < 2.2) col = LN_SPEC;
          else if (dist < 5.6) col = LN_HI;
          else if (dist < 8.0) col = LN_MID;
          else if (dist < 9.5) col = LN_LO;
          // Soft sheen stripe below crest
          else if (dist < 15 && dither > 0.45) col = mixRGB(aq, [255, 255, 255], 0.35);
        }

        // Crisp beveled blue L-axis (no numbers!)
        if (x >= axX - 3 && x <= axX + 2 && y >= 34 && y <= baseLineY + 2) {
          col = x === axX - 3 ? AX_HI : (x >= axX + 1 ? AX_LO : AX_MID);
        }
        if (y >= baseLineY - 1 && y <= baseLineY + 4 && x >= axX - 3 && x <= 134) {
          col = y === baseLineY - 1 ? AX_HI : (y >= baseLineY + 3 ? AX_LO : AX_MID);
        }

        data[idx] = col;
      }
    }

    // Two glossy peak nodes pulsing pure white alternately
    const peaks = [
      { x: peakA, y: ys[peakA], g: g1 },
      { x: peakB, y: ys[peakB], g: g2 }
    ];
    for (const pk of peaks) {
      const rx = Math.round(pk.x), ry = Math.round(pk.y);
      const rad = 7.4 + pk.g * 2.2;
      // Soft halo bloom on card pixels
      if (pk.g > 0.15) {
        const hr = Math.ceil(rad + 7);
        for (let dy = -hr; dy <= hr; dy++) {
          for (let dx = -hr; dx <= hr; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > rad && d < rad + 6.5) {
              const px = rx + dx, py = ry + dy;
              if (mask[py * size + px] === 3 && ((px + py) & 1) === 0) {
                data[py * size + px] = LN_SPEC;
              }
            }
          }
        }
      }
      for (let dy = -12; dy <= 12; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad + 1.4) continue;
          const px = rx + dx, py = ry + dy;
          const idx = py * size + px;
          if (d > rad) data[idx] = dx + dy < -2 ? K_OUTL : K_OUTD;
          else if (pk.g > 0.35 && d <= rad - 2.0) data[idx] = WHITE;
          else if (d <= 2.8) data[idx] = WHITE;
          else if (dx < 0 && dy < 0) data[idx] = LN_SPEC;
          else if (dx > 2 || dy > 2) data[idx] = LN_LO;
          else data[idx] = LN_MID;
        }
      }
      // Crisp white 4-point sparkle burst on lit peak
      if (pk.g > 0.45) {
        const sp = Math.round(5 + pk.g * 7);
        for (let i = -sp; i <= sp; i++) {
          const c = Math.abs(i) <= Math.ceil(sp * 0.5) ? WHITE : LN_SPEC;
          if (rx + i >= bx0 + 4 && rx + i <= bx1 - 4) data[ry * size + rx + i] = c;
          if (ry + i >= by0 + 4 && ry + i <= by1 - 4) data[(ry + i) * size + rx] = c;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return areachart_hi;
},
function(){
const scatterchart_hi = (() => {
  // 散布図グラフ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k);
    const b = Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k);
    return pack(r, g, b);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#11172c"), outL: hex("#324c85"), white: hex("#ffffff"),
    ax: [hex("#133074"), hex("#1c54b4"), hex("#2e80e6"), hex("#65b6ff"), hex("#c4eaff")],
    gridD: hex("#7c94b8"), gridL: hex("#b4cae8"),
    b: [hex("#12368e"), hex("#1f5ee0"), hex("#3c92ff"), hex("#8ad0ff"), hex("#d8f2ff")],
    o: [hex("#822c0a"), hex("#c24f14"), hex("#f27e22"), hex("#ffbc5e"), hex("#ffecc4")]
  };

  // Pre-render static beveled L-axis + arrow tips + dotted reference grid (20..139 = 120px = 75% occ)
  const bgBuf = new Uint32Array(size * size);
  for (const gy of [50, 78, 106]) {
    for (let x = 38; x <= 134; x++) {
      if ((x % 8) < 4) {
        bgBuf[gy * size + x] = P.gridL;
        bgBuf[(gy + 1) * size + x] = P.gridD;
      }
    }
  }
  for (const gx of [58, 86, 114]) {
    for (let y = 26; y <= 118; y++) {
      if ((y % 8) < 4) {
        bgBuf[y * size + gx] = P.gridL;
        bgBuf[y * size + (gx + 1)] = P.gridD;
      }
    }
  }

  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  // Vertical Y-axis bar + Horizontal X-axis bar
  for (let y = 18; y <= 140; y++) {
    for (let x = 18; x <= 141; x++) {
      const dV = sdfRR(x, y, 22, 24, 34, 136, 4.5);
      const dH = sdfRR(x, y, 22, 124, 134, 136, 4.5);
      const d = Math.min(dV, dH);
      if (d > 1.45) continue;
      const idx = y * size + x;
      if (d > 0) {
        bgBuf[idx] = (x < 28 || y < 128) ? P.outL : P.outD;
      } else {
        const dither = bayer[y & 3][x & 3] / 16;
        const lv = dV <= dH ? (0.78 - (x - 22) / 12 * 0.68) : (0.78 - (y - 124) / 12 * 0.68);
        bgBuf[idx] = P.ax[clamp(Math.round((lv + (dither - 0.5) * 0.14) * 4), 0, 4)];
      }
    }
  }
  // Crisp axis arrowhead tips (top Y & right X)
  for (let dy = 0; dy <= 10; dy++) {
    const hw = Math.round(dy * 0.85);
    for (let dx = -hw - 1; dx <= hw + 1; dx++) {
      const py = 16 + dy, px = 28 + dx;
      if (Math.abs(dx) === hw + 1) bgBuf[py * size + px] = dx < 0 ? P.outL : P.outD;
      else bgBuf[py * size + px] = dx < 0 ? P.ax[4] : (dx > 2 ? P.ax[0] : P.ax[2]);
    }
  }
  for (let dx = 0; dx <= 10; dx++) {
    const hh = Math.round(dx * 0.85);
    for (let dy = -hh - 1; dy <= hh + 1; dy++) {
      const px = 141 - dx, py = 130 + dy;
      if (Math.abs(dy) === hh + 1) bgBuf[py * size + px] = dy < 0 ? P.outL : P.outD;
      else bgBuf[py * size + px] = dy < 0 ? P.ax[4] : (dy > 2 ? P.ax[0] : P.ax[2]);
    }
  }

  // 6 glossy spheres: 3 blue, 3 orange (matching 16bit positions scaled to 160px)
  const DOTS = [
    { x: 52, y: 106, o: false, p: 0 },
    { x: 73, y: 73,  o: false, p: 2 },
    { x: 108, y: 36, o: false, p: 4 },
    { x: 78, y: 101, o: true,  p: 1 },
    { x: 101, y: 68, o: true,  p: 3 },
    { x: 127, y: 49, o: true,  p: 5 }
  ];

  function drawDot(cx, cy, isOrange, gleam) {
    const ramp = isOrange ? P.o : P.b;
    const rad = 8.4 + gleam * 1.8;
    const ix = Math.round(cx), iy = Math.round(cy);
    const rr = Math.ceil(rad + 2);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad + 1.45) continue;
        const px = ix + dx, py = iy + dy;
        const idx = py * size + px;
        if (d > rad) {
          data[idx] = (dx + dy < -3) ? P.outL : P.outD;
          continue;
        }
        const nx = dx / rad, ny = dy / rad;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const dither = bayer[py & 3][px & 3] / 16;
        const v = clamp(0.42 - nx * 0.36 - ny * 0.42 + nz * 0.30 + gleam * 0.32, 0, 1);
        let col = ramp[clamp(Math.round((v + (dither - 0.5) * 0.14) * 4), 0, 4)];
        if (gleam > 0.55 && d <= rad - 2.6) col = mixC(ramp[4], P.white, gleam);
        if (Math.hypot(nx + 0.36, ny + 0.38) < 0.28) col = P.white;
        if (d > rad - 1.5 && nx + ny > 0.35) col = ramp[0];
        data[idx] = col;
      }
    }
    if (gleam > 0.45) {
      const sp = Math.round(4 + gleam * 4);
      for (let i = -sp; i <= sp; i++) {
        const c = Math.abs(i) <= 2 ? P.white : ramp[4];
        if (ix + i >= 12 && ix + i < size - 12 && Math.abs(i) > Math.floor(rad)) data[iy * size + ix + i] = c;
        if (iy + i >= 12 && iy + i < size - 12 && Math.abs(i) > Math.floor(rad)) data[(iy + i) * size + ix] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(bgBuf);

    const drift = 0.5 - 0.5 * Math.cos(ph);
    for (let i = 0; i < DOTS.length; i++) {
      const dt = DOTS[i];
      const tx = dt.x + (118 - dt.x) * 0.15 * drift;
      const ty = dt.y + (45 - dt.y) * 0.15 * drift;
      let dPhase = Math.abs((t / N) - (dt.p / 6));
      dPhase = Math.min(dPhase, 1 - dPhase);
      const gleam = dPhase < 0.13 ? Math.cos((dPhase / 0.13) * Math.PI * 0.5) : 0;
      drawDot(tx, ty, dt.o, gleam);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return scatterchart_hi;
},
function(){
const roadmapflag_hi = (() => {
  // ロードマップ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k);
    const b = Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k);
    return pack(r, g, b);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#11172c"), outL: hex("#324c85"), white: hex("#ffffff"),
    rd: [hex("#112c6e"), hex("#1c4ea8"), hex("#2e7ee4"), hex("#62b2ff"), hex("#c0e8ff")],
    pole: [hex("#424f6e"), hex("#7888ab"), hex("#b2c4e0"), hex("#e6f0fc")],
    flag: [hex("#6a101c"), hex("#a41b2c"), hex("#dc3242"), hex("#ff6b6e"), hex("#ffc4be")],
    gold: [hex("#885208"), hex("#cb8b14"), hex("#f5c230"), hex("#ffea82"), hex("#fffbd4")]
  };

  // Smooth cubic bezier S-curve from bottom-left (26,129) to top-right (118,60)
  const SAMPLES = 240;
  const pathPts = [];
  const p0 = [26, 129], p1 = [128, 121], p2 = [32, 64], p3 = [118, 60];
  for (let i = 0; i <= SAMPLES; i++) {
    const s = i / SAMPLES, u = 1 - s;
    const x = u * u * u * p0[0] + 3 * u * u * s * p1[0] + 3 * u * s * s * p2[0] + s * s * s * p3[0];
    const y = u * u * u * p0[1] + 3 * u * u * s * p1[1] + 3 * u * s * s * p2[1] + s * s * s * p3[1];
    pathPts.push([x, y]);
  }

  // Pre-render thick 3D beveled blue S-curve road + dashed centerline + 2 golden milestone pins
  const baseBuf = new Uint32Array(size * size);
  const roadR = 9.0;

  function stampBaseDisc(cx, cy, r, fn) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const rr = Math.ceil(r + 1);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const px = ix + dx, py = iy + dy;
          if (px >= 10 && px < size - 10 && py >= 10 && py < size - 10) {
            baseBuf[py * size + px] = fn(px, py, dx, dy, d);
          }
        }
      }
    }
  }

  // Outer shadow border
  for (let i = 0; i <= SAMPLES; i++) {
    stampBaseDisc(pathPts[i][0], pathPts[i][1] + 4.0, roadR + 1.5, () => P.outD);
    stampBaseDisc(pathPts[i][0], pathPts[i][1], roadR + 1.5, (px, py, dx, dy) => dy < -3 ? P.outL : P.outD);
  }
  // 3D deep side wall
  for (let i = 0; i <= SAMPLES; i++) {
    stampBaseDisc(pathPts[i][0], pathPts[i][1] + 3.6, roadR, () => P.rd[0]);
  }
  // Smooth beveled upper road deck
  for (let i = 0; i <= SAMPLES; i++) {
    stampBaseDisc(pathPts[i][0], pathPts[i][1], roadR, (px, py, dx, dy, d) => {
      const dither = bayer[py & 3][px & 3] / 16;
      const v = clamp(0.72 - (dy + roadR) / (roadR * 2) * 0.56, 0, 1);
      return P.rd[clamp(Math.round((v + (dither - 0.5) * 0.14) * 4), 0, 4)];
    });
  }
  // Crisp dashed bright cyan centerline along S-curve
  for (let i = 8; i < SAMPLES - 8; i += 14) {
    for (let k = 0; k < 6; k++) {
      const pt = pathPts[i + k];
      stampBaseDisc(pt[0], pt[1], 1.5, () => P.rd[4]);
    }
  }
  // Two golden circular milestone nodes along the road
  const m1 = pathPts[Math.round(SAMPLES * 0.34)];
  const m2 = pathPts[Math.round(SAMPLES * 0.68)];
  for (const mp of [m1, m2]) {
    stampBaseDisc(mp[0], mp[1] + 1.5, 10.6, () => P.outD);
    stampBaseDisc(mp[0], mp[1], 10.5, (px, py, dx, dy) => dx + dy < -4 ? P.outL : P.outD);
    stampBaseDisc(mp[0], mp[1], 8.6, (px, py, dx, dy, d) => {
      const nx = dx / 8.6, ny = dy / 8.6;
      if (Math.hypot(nx + 0.35, ny + 0.35) < 0.28) return P.white;
      const v = clamp(0.55 - nx * 0.32 - ny * 0.38, 0, 1);
      return P.gold[clamp(Math.round(v * 4), 0, 4)];
    });
  }
  // Endpoint socket ring
  stampBaseDisc(118, 60, 10.0, () => P.outD);
  stampBaseDisc(118, 60, 8.2, (px, py, dx, dy) => {
    const v = clamp(0.58 - (dx + dy) * 0.04, 0, 1);
    return P.pole[clamp(Math.round(v * 3), 0, 3)];
  });

  function drawOrb(cx, cy, r, coreCol, haloCol) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const rr = Math.ceil(r + 2);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 1.0) continue;
        const px = ix + dx, py = iy + dy;
        const idx = py * size + px;
        if (d <= r * 0.62) data[idx] = coreCol;
        else if (d <= r) data[idx] = haloCol;
        else if (((px + py) & 1) === 0) data[idx] = mixC(data[idx], haloCol, 0.55);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.58) % 1;
    data.set(baseBuf);

    // Glowing white orb traveling smoothly along the S-curve road
    const headIdx = Math.min(SAMPLES, Math.floor(u * (SAMPLES + 14)));
    for (let k = 12; k >= 1; k--) {
      const ti = headIdx - k * 4;
      if (ti >= 0 && ti <= SAMPLES) {
        const [tx, ty] = pathPts[ti];
        drawOrb(tx, ty, Math.max(1.8, 6.2 - k * 0.36), k <= 3 ? P.white : P.rd[4], k <= 5 ? P.rd[4] : P.rd[3]);
      }
    }
    const clampedIdx = Math.min(SAMPLES, headIdx);
    const [hx, hy] = pathPts[clampedIdx];
    drawOrb(hx, hy, 7.2, P.white, P.rd[4]);

    // Silver flagpole rising upright from endpoint (118,60) up to y=20 (total height span y=17..142 -> 126px = 78.8% occ)
    const arrive = u > 0.85 ? Math.sin(((u - 0.85) / 0.15) * Math.PI) : 0;
    const poleX = 117;
    for (let y = 20; y <= 60; y++) {
      for (let dx = -3; dx <= 3; dx++) {
        const idx = y * size + (poleX + dx);
        if (Math.abs(dx) === 3) data[idx] = dx < 0 ? P.outL : P.outD;
        else if (dx === -2) data[idx] = P.pole[3];
        else if (dx === -1) data[idx] = P.pole[2];
        else if (dx === 2) data[idx] = P.pole[0];
        else data[idx] = P.pole[1];
      }
    }
    // Golden finial ball atop pole
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.0) continue;
        const idx = (20 + dy) * size + (poleX + dx);
        if (d > 3.8) data[idx] = P.outD;
        else if (dx < 0 && dy < 0) data[idx] = P.white;
        else data[idx] = P.gold[clamp(Math.round((0.6 - (dx + dy) * 0.08) * 4), 0, 4)];
      }
    }

    // Crisp waving red triangular pennant flag pointing right (stays inside x<=146!)
    const wavePh = (t / N) * Math.PI * 4;
    const flagLen = 27;
    for (let dx = 1; dx <= flagLen; dx++) {
      const f = dx / flagLen;
      const wave = Math.sin(wavePh - f * 2.2) * 2.4 * f - arrive * f * 2.2;
      const midY = 33.5 + wave;
      const hh = (1 - f) * 12.2 + 0.6;
      const yTop = Math.round(midY - hh);
      const yBot = Math.round(midY + hh);
      for (let y = yTop - 1; y <= yBot + 1; y++) {
        const idx = y * size + (poleX + dx);
        if (y === yTop - 1 || y === yBot + 1 || dx === flagLen) {
          data[idx] = y < midY ? P.outL : P.outD;
          continue;
        }
        const dither = bayer[y & 3][(poleX + dx) & 3] / 16;
        const fold = Math.sin(wavePh - f * 3.8) * 0.16;
        const v = clamp(0.68 - ((y - yTop) / Math.max(1, yBot - yTop)) * 0.56 + fold + arrive * 0.18, 0, 1);
        let col = P.flag[clamp(Math.round((v + (dither - 0.5) * 0.14) * 4), 0, 4)];
        if (y <= yTop + 1) col = mixC(P.flag[4], P.white, 0.35 * arrive);
        else if (y >= yBot - 1) col = P.flag[0];
        data[idx] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return roadmapflag_hi;
},
function(){
const sprintcycle_hi = (() => {
  // スプリント反復　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0e1630"), outL: hex("#34508c"), white: hex("#ffffff"),
    bl: [hex("#123078"), hex("#1c54b4"), hex("#2e7ee6"), hex("#65b6ff"), hex("#c2e9ff")],
    yl: [hex("#8c4f08"), hex("#ca8312"), hex("#f5b824"), hex("#ffdf54"), hex("#fffad0")]
  };

  // Clockwise loop around (68,77), R=43 -> bottom exits straight right to arrowhead tip ~143 (width ~128px = 80% occ)
  const cx = 68, cy = 77, R = 43;
  const loopPts = [];
  const loopSteps = 144;
  for (let i = 0; i <= loopSteps; i++) {
    const a = Math.PI * 0.5 + (i / loopSteps) * Math.PI * 2;
    loopPts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]);
  }
  const tailSteps = 42;
  for (let i = 1; i <= tailSteps; i++) {
    loopPts.push([cx + (i / tailSteps) * 61, cy + R]);
  }
  const totalPts = loopPts.length;

  // Pre-render thick 3D beveled blue loop + rightward arrow tail + arrowhead
  const baseBuf = new Uint32Array(size * size);
  const tubeR = 9.5;
  function stampBase(px, py, r, fn) {
    const ix = Math.round(px), iy = Math.round(py);
    const rr = Math.ceil(r + 1);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const tx = ix + dx, ty = iy + dy;
          if (tx >= 8 && tx < size - 8 && ty >= 8 && ty < size - 8) {
            baseBuf[ty * size + tx] = fn(tx, ty, dx, dy, d);
          }
        }
      }
    }
  }
  // Shadow border
  for (let i = 0; i < totalPts; i++) {
    stampBase(loopPts[i][0], loopPts[i][1] + 3.8, tubeR + 1.5, () => P.outD);
    stampBase(loopPts[i][0], loopPts[i][1], tubeR + 1.5, (tx, ty, dx, dy) => dy < -3 ? P.outL : P.outD);
  }
  // Arrowhead at (128, cy + R) pointing right
  const ax = 128, ay = cy + R;
  for (let dx = -10; dx <= 17; dx++) {
    const f = (17 - dx) / 27;
    const hh = Math.max(0, Math.round(f * 18.5));
    for (let dy = -hh - 2; dy <= hh + 2; dy++) {
      const tx = Math.round(ax + dx), ty = Math.round(ay + dy);
      if (tx < 8 || tx >= size - 8 || ty < 8 || ty >= size - 8) continue;
      if (Math.abs(dy) > hh) baseBuf[ty * size + tx] = dy < 0 ? P.outL : P.outD;
      else if (dx === -10 && Math.abs(dy) > tubeR) baseBuf[ty * size + tx] = P.outD;
    }
  }
  // 3D deep underside lip
  for (let i = 0; i < totalPts; i++) {
    stampBase(loopPts[i][0], loopPts[i][1] + 3.2, tubeR, () => P.bl[0]);
  }
  // Smooth shaded upper tube
  for (let i = 0; i < totalPts; i++) {
    stampBase(loopPts[i][0], loopPts[i][1], tubeR, (tx, ty, dx, dy, d) => {
      const dither = bayer[ty & 3][tx & 3] / 16;
      const v = clamp(0.76 - (dy + tubeR) / (tubeR * 2) * 0.62, 0, 1);
      return P.bl[clamp(Math.round((v + (dither - 0.5) * 0.14) * 4), 0, 4)];
    });
  }
  // Arrowhead body shading
  for (let dx = -9; dx <= 16; dx++) {
    const f = (16 - dx) / 25;
    const hh = Math.max(0, Math.round(f * 17.0));
    for (let dy = -hh; dy <= hh; dy++) {
      const tx = Math.round(ax + dx), ty = Math.round(ay + dy);
      const dither = bayer[ty & 3][tx & 3] / 16;
      const v = clamp(0.78 - (dy + hh) / Math.max(1, hh * 2) * 0.68, 0, 1);
      let col = P.bl[clamp(Math.round((v + (dither - 0.5) * 0.14) * 4), 0, 4)];
      if (dy <= -hh + 2) col = P.bl[4];
      else if (dy >= hh - 2) col = P.bl[0];
      baseBuf[ty * size + tx] = col;
    }
  }

  // Central yellow lightning bolt SDF polygon precomputed once
  const boltPts = [
    [68, 52], [79, 52], [71, 72], [86, 72],
    [62, 104], [67, 81], [52, 81]
  ];
  function signedPoly(px, py) {
    let d2 = Infinity, s = 1;
    for (let i = 0, j = boltPts.length - 1; i < boltPts.length; j = i++) {
      const ax2 = boltPts[j][0], ay2 = boltPts[j][1];
      const bx2 = boltPts[i][0], by2 = boltPts[i][1];
      const ex = bx2 - ax2, ey = by2 - ay2;
      const wx = px - ax2, wy = py - ay2;
      const k = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1);
      const qx = wx - ex * k, qy = wy - ey * k;
      d2 = Math.min(d2, qx * qx + qy * qy);
      const c1 = py >= ay2, c2 = py < by2, c3 = ex * wy > ey * wx;
      if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
    }
    return s * Math.sqrt(d2);
  }
  const boltPx = [];
  for (let y = 49; y <= 107; y++) {
    for (let x = 49; x <= 89; x++) {
      const sd = signedPoly(x, y);
      if (sd > 1.65) continue;
      boltPx.push(x, y, sd);
    }
  }

  function drawPulseDot(px, py, r, col) {
    const ix = Math.round(px), iy = Math.round(py);
    const rr = Math.ceil(r);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (Math.hypot(dx, dy) <= r) {
          const tx = ix + dx, ty = iy + dy;
          if (tx >= 8 && tx < size - 8 && ty >= 8 && ty < size - 8) {
            const bc = baseBuf[ty * size + tx];
            if (bc && bc !== P.outD && bc !== P.outL) data[ty * size + tx] = col;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.25) % 1;
    data.set(baseBuf);

    // Racing white energy pulse along clockwise loop & straight tail
    const headPos = Math.floor(u * totalPts);
    for (let k = 28; k >= 0; k--) {
      const idx = headPos - k;
      if (idx < 0 || idx >= totalPts) continue;
      const [px, py] = loopPts[idx];
      const rad = k < 6 ? 7.4 : (k < 15 ? 5.6 : 4.0);
      const col = k < 5 ? P.white : (k < 14 ? P.bl[4] : P.bl[3]);
      drawPulseDot(px, py, rad, col);
    }

    // Center yellow lightning bolt flashing when pulse completes loop
    let flash = 0;
    if (u > 0.68 && u < 0.96) flash = Math.sin(((u - 0.68) / 0.28) * Math.PI);

    for (let i = 0; i < boltPx.length; i += 3) {
      const x = boltPx[i], y = boltPx[i + 1], sd = boltPx[i + 2];
      const idx = y * size + x;
      if (sd > 0.15) {
        data[idx] = (x + y < 140) ? P.outL : P.outD;
      } else {
        const dither = bayer[y & 3][x & 3] / 16;
        const v = clamp(0.76 - (y - 52) / 52 * 0.42 - (x - 52) / 34 * 0.20 + flash * 0.34, 0, 1);
        let col = P.yl[clamp(Math.round((v + (dither - 0.5) * 0.12) * 4), 0, 4)];
        if (flash > 0.45 && sd < -2.2) col = mixC(P.yl[4], P.white, flash);
        else if (sd > -1.4 && y < 74) col = P.yl[4];
        else if (sd > -1.4 && y > 82) col = P.yl[0];
        data[idx] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sprintcycle_hi;
},
function(){
const milestonegem_hi = (() => {
  // マイルストーン　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#11172c"), outL: hex("#324c85"), white: hex("#ffffff"),
    bl: [hex("#113076"), hex("#1c56b6"), hex("#2e82ea"), hex("#65b8ff"), hex("#c6ebff")],
    gOutD: hex("#3d2008"), gOutL: hex("#8a5414"),
    g: [hex("#743e0c"), hex("#b87212"), hex("#ecae1e"), hex("#ffdc48"), hex("#fff8c2")]
  };

  function drawCap(cx, cy, lit) {
    const r = 9.5;
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 1.5) continue;
        const idx = (cy + dy) * size + (cx + dx);
        if (d > r) data[idx] = dx + dy < -4 ? P.outL : P.outD;
        else {
          const nx = dx / r, ny = dy / r;
          if (lit && d <= 4.5) data[idx] = P.white;
          else if (Math.hypot(nx + 0.35, ny + 0.35) < 0.28) data[idx] = P.white;
          else {
            const v = clamp(0.55 - nx * 0.3 - ny * 0.38 + (lit ? 0.22 : 0), 0, 1);
            data[idx] = P.bl[clamp(Math.round(v * 4), 0, 4)];
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Frame 0 showcases broad gleaming diamond & fully charged progress line!
    const u = ((t / N) + 0.72) % 1;
    data.fill(0);

    const charge = u < 0.45 ? u / 0.45 : (u < 0.85 ? 1 : Math.max(0, 1 - (u - 0.85) / 0.15));
    const chargeX = 24 + charge * 112;

    // 1. Horizontal blue progress bar (x=24..136, end caps r=9.5 -> span 131px = 81.9% occ)
    for (let y = 71; y <= 88; y++) {
      for (let x = 24; x <= 136; x++) {
        const idx = y * size + x;
        if (y === 71 || y === 72 || y === 87 || y === 88) {
          if (y === 71 || y === 88) { data[idx] = y === 71 ? P.outL : P.outD; continue; }
        }
        const lit = x <= chargeX;
        const nearHead = Math.abs(x - chargeX) < 7.5 && charge > 0.04 && charge < 0.99;
        const dither = bayer[y & 3][x & 3] / 16;
        const v = clamp(0.76 - (y - 72) / 15 * 0.65 + (lit ? 0.22 : 0), 0, 1);
        let col = P.bl[clamp(Math.round((v + (dither - 0.5) * 0.14) * 4), 0, 4)];
        if (nearHead) col = mixC(P.bl[4], P.white, 1 - Math.abs(x - chargeX) / 7.5);
        else if (y === 73) col = lit ? P.white : P.bl[4];
        else if (y >= 85) col = lit ? P.bl[1] : P.bl[0];
        data[idx] = col;
      }
    }
    drawCap(24, 79, charge > 0.02);
    drawCap(136, 79, charge > 0.96);

    // 2. Center 3D faceted golden diamond spinning 360 degrees
    let spinAng = 0, flash = 0;
    if (u >= 0.25 && u <= 0.65) {
      const sp = (u - 0.25) / 0.40;
      spinAng = sp * Math.PI * 2;
      flash = Math.sin(sp * Math.PI);
    } else if (u > 0.65 && u <= 0.82) {
      flash = 0.55 * (1 - (u - 0.65) / 0.17);
    }

    const cx = 79.5, cy = 79.5;
    const hh = 50.0;
    const hw = Math.max(6.5, 39.0 * Math.abs(Math.cos(spinAng)));
    const thickEdge = 6.5 * Math.abs(Math.sin(spinAng));
    const totalW = hw + thickEdge;

    for (let y = Math.floor(cy - hh - 3); y <= Math.ceil(cy + hh + 3); y++) {
      for (let x = Math.floor(cx - totalW - 3); x <= Math.ceil(cx + totalW + 3); x++) {
        const dx = x - cx, dy = y - cy;
        const adx = Math.abs(dx), ady = Math.abs(dy);
        const edgeNorm = adx / totalW + ady / hh;
        if (edgeNorm > 1.04) continue;
        const idx = y * size + x;
        if (edgeNorm > 1.0) {
          data[idx] = (dx + dy < -10) ? P.gOutL : P.gOutD;
          continue;
        }
        const dither = bayer[y & 3][x & 3] / 16;
        const frontNorm = adx / hw + ady / hh;
        let col;
        if (frontNorm > 1.0) {
          // Metallic bronze side thickness revealed during spin
          const sv = clamp(0.32 - (ady / hh) * 0.25, 0, 1);
          col = P.g[clamp(Math.round(sv * 3), 0, 2)];
        } else {
          // Crisp 8-facet cut diamond shading (outer bezel facets + inner flat table!)
          const isTable = frontNorm < 0.52;
          let lv;
          if (isTable) {
            lv = 0.72 - (dx / hw) * 0.18 - (dy / hh) * 0.22;
          } else {
            if (dx <= 0 && dy <= 0) lv = 0.88 - frontNorm * 0.12;
            else if (dx > 0 && dy <= 0) lv = 0.62 - frontNorm * 0.12;
            else if (dx <= 0 && dy > 0) lv = 0.48 - frontNorm * 0.16;
            else lv = 0.26 - frontNorm * 0.14;
          }
          if (Math.abs(frontNorm - 0.52) < 0.045) lv += (dy < 0 ? 0.26 : -0.18);
          lv = clamp(lv + flash * 0.38, 0, 1);
          col = P.g[clamp(Math.round((lv + (dither - 0.5) * 0.12) * 4), 0, 4)];
          if (flash > 0.55 && frontNorm < 0.72) col = mixC(P.g[4], P.white, (flash - 0.55) * 2.1);
          if (frontNorm > 0.91 && dx <= 0 && dy <= 0) col = P.white;
          else if (frontNorm > 0.91 && dx > 0 && dy > 0) col = P.g[0];
          if (flash > 0.28 && dx <= 0 && dy <= 0 && isTable) col = P.white;
        }
        data[idx] = col;
      }
    }

    // Crisp sparkle star hovering top-right when gleaming
    if (flash > 0.32) {
      const sx = 117, sy = 36;
      const sp = Math.round(4 + flash * 8);
      for (let i = -sp; i <= sp; i++) {
        const c = Math.abs(i) <= Math.ceil(sp * 0.5) ? P.white : P.g[3];
        if (sx + i >= 10 && sx + i < size - 10) data[sy * size + sx + i] = c;
        if (sy + i >= 10 && sy + i < size - 10) data[(sy + i) * size + sx] = c;
      }
      data[(sy - 1) * size + sx - 1] = P.g[4];
      data[(sy - 1) * size + sx + 1] = P.g[4];
      data[(sy + 1) * size + sx - 1] = P.g[4];
      data[(sy + 1) * size + sx + 1] = P.g[4];
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return milestonegem_hi;
}
]);
