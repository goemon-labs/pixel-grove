window.pixelBatch("1791-hi",[
function(){
const analogstick_hi = (() => {
  // アナログスティック　12fps・64コマ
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
    outD: hex("#12112a"), outM: hex("#232245"), outL: hex("#3b3e6b"),
    m0: hex("#1e1d3b"), m1: hex("#32315a"), m2: hex("#495382"),
    m3: hex("#6679ac"), m4: hex("#8ba4d2"), m5: hex("#b4cef2"),
    m6: hex("#d9ecff"), m7: hex("#f2faff"), m8: hex("#ffffff"),
    r0: hex("#101022"), r1: hex("#1c1c36"), r2: hex("#2c2d4e"), r3: hex("#444770"), r4: hex("#6870a0"),
    b0: hex("#0d1e57"), b1: hex("#113c99"), b2: hex("#1260cc"),
    b3: hex("#158af0"), b4: hex("#33b8ff"), b5: hex("#72ddff"),
    b6: hex("#baf3ff"), b7: hex("#ffffff")
  };
  const metal = [P.m0, P.m1, P.m2, P.m3, P.m4, P.m5, P.m6, P.m7, P.m8];
  const blue = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.b6, P.b7];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 82, cy = 94;
  const rxS = 64, ryS = 44;

  // Pre-render metallic circular socket well
  const socketBuf = new Uint32Array(size * size);
  const sOcc = new Uint8Array(size * size);
  for (let y = 40; y < 148; y++) {
    for (let x = 14; x < 150; x++) {
      const dx = (x - cx) / rxS;
      const dy = (y - cy) / ryS;
      const d = Math.hypot(dx, dy);
      if (d > 1.0) continue;
      const idx = y * size + x;
      sOcc[idx] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
      const ang = Math.atan2(dy, dx);

      if (d > 0.72) {
        // Outer metallic beveled rim
        const t = (d - 0.72) / 0.28;
        const arc = Math.sin(t * Math.PI);
        let val = 0.26 + 0.44 * arc - 0.26 * dy - 0.14 * dx + 0.14 * Math.cos(ang + 2.35) + dither;
        if (t > 0.86) val -= 0.26;
        if (t < 0.10) val -= 0.20;
        // Sharp specular gleam on upper-left and lower-right steel bevel
        if (ang > -2.55 && ang < -1.85 && t > 0.22 && t < 0.62) val += 0.28;
        if (ang > 0.70 && ang < 1.35 && t > 0.20 && t < 0.56) val += 0.16;
        socketBuf[idx] = metal[clamp(Math.floor(val * (metal.length - 1)), 0, metal.length - 1)];
      } else if (d > 0.56) {
        // Steep recessed inner ring wall
        const t = (d - 0.56) / 0.16;
        let val = 0.14 + 0.22 * (1 - t) + 0.16 * dy + dither;
        socketBuf[idx] = metal[clamp(Math.floor(val * (metal.length - 1)), 0, metal.length - 1)];
      } else {
        // Dark deep spherical housing cavity with subtle metallic dome sheen
        const sub = d / 0.56;
        const dome = Math.sqrt(Math.max(0, 1 - sub * sub));
        const val = 0.05 + 0.16 * dome + (dy > 0.06 ? 0.16 * (dy / 0.56) : 0) + dither * 0.5;
        socketBuf[idx] = val > 0.22 ? P.m2 : val > 0.12 ? P.m1 : P.r0;
      }
    }
  }
  const socketSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (sOcc[i]) { socketSprite[i] = socketBuf[i]; continue; }
      if (sOcc[i - 1] || sOcc[i + 1] || sOcc[i - size] || sOcc[i + size]) {
        socketSprite[i] = y > 114 ? P.outD : y < 60 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!socketSprite[i] && y > 114 && sOcc[i - size] && !sOcc[i + size]) socketSprite[i] = P.outD;
    }
  }

  // Pre-render glossy blue concave thumbstick rubber cap
  const pw = 96, ph = 86;
  const pcx = 48, pcy = 40;
  const prx = 44, pry = 34;
  const padBuf = new Uint32Array(pw * ph);
  const pOcc = new Uint8Array(pw * ph);
  for (let j = 4; j < ph - 4; j++) {
    for (let i = 4; i < pw - 4; i++) {
      const dx = (i - pcx) / prx;
      const dy = (j - pcy) / pry;
      const dTop = Math.hypot(dx, dy);
      const dySide = (j - (pcy + 10)) / pry;
      const dBot = Math.hypot(dx, dySide);
      const idx = j * pw + i;
      const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.06;

      if (dTop <= 1.0) {
        pOcc[idx] = 1;
        let val;
        if (dTop > 0.72) {
          // Raised rubber grip bezel
          const rt = (dTop - 0.72) / 0.28;
          val = 0.50 + 0.30 * Math.sin(rt * Math.PI) - 0.20 * dy - 0.14 * dx + dither;
          if (dx < -0.15 && dy < -0.20 && rt > 0.2 && rt < 0.7) val += 0.24;
          if (rt > 0.85) val -= 0.26;
        } else {
          // Subtle concave thumb dish with concentric tactile grip texture!
          const dt = dTop / 0.72;
          const bowl = 0.36 + 0.28 * dt + 0.16 * dy + 0.10 * dx;
          // Tactile concentric ring ridges & micro dimples
          const ridge = Math.sin(dt * Math.PI * 3.0) * 0.07;
          const dimple = (((i + j) & 3) === 0 && dt > 0.25 && dt < 0.88) ? -0.10 : 0;
          val = bowl + ridge + dimple + dither;
          // Glossy cyan highlight crescent on upper-left rim interior
          if (dx < -0.12 && dy < -0.25 && dt > 0.55) val += 0.22;
        }
        padBuf[idx] = blue[clamp(Math.floor(val * (blue.length - 1)), 0, blue.length - 1)];
      } else if (dBot <= 1.0 && j > pcy) {
        pOcc[idx] = 1;
        // Thick vertical rubber skirt along lower front edge
        let val = 0.12 + 0.22 * (1 - dx * dx) - 0.14 * Math.max(0, dx) + dither;
        padBuf[idx] = blue[clamp(Math.floor(val * (blue.length - 1)), 0, blue.length - 1)];
      }
    }
  }
  const padSprite = new Uint32Array(pw * ph);
  for (let j = 1; j < ph - 1; j++) {
    for (let i = 1; i < pw - 1; i++) {
      const idx = j * pw + i;
      if (pOcc[idx]) { padSprite[idx] = padBuf[idx]; continue; }
      if (pOcc[idx - 1] || pOcc[idx + 1] || pOcc[idx - pw] || pOcc[idx + pw]) {
        padSprite[idx] = j > pcy + 20 ? P.outD : P.b0;
      }
    }
  }

  function disk(cx0, cy0, r, col) {
    const xi = Math.round(cx0), yi = Math.round(cy0);
    for (let dy = -r; dy <= r; dy++) {
      const ty = yi + dy;
      if (ty < 0 || ty >= size) continue;
      const sp = Math.floor(Math.sqrt(r * r + r * 0.3 - dy * dy));
      for (let dx = -sp; dx <= sp; dx++) {
        const tx = xi + dx;
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(socketSprite);
    const t = frame % 64;
    const rad = pulse(t, 3, 14, 48, 59);
    const ang = 2 * Math.PI * clamp((t - 14) / 34, 0, 1);
    const ox = Math.round(18 * rad * Math.cos(ang));
    const oy = -15 + Math.round(12 * rad * Math.sin(ang));

    // Black cylindrical rubberized shaft connecting well bottom to blue cap
    const x0 = cx, y0 = cy + 6;
    const x1 = cx + ox, y1 = cy + oy + 8;
    for (let s = 0; s <= 18; s++) {
      const f = s / 18;
      const sx = x0 + (x1 - x0) * f;
      const sy = y0 + (y1 - y0) * f;
      disk(sx, sy, 16, P.outD);
      disk(sx, sy, 13, P.r1);
      disk(sx - 3, sy, 8, P.r2);
      disk(sx - 6, sy, 3, P.r3);
    }

    // Stamp blue cap sprite centered at (cx + ox, cy + oy - 12)
    const bx = Math.round(cx + ox - pcx);
    const by = Math.round(cy + oy - 12 - pcy);
    for (let j = 0; j < ph; j++) {
      const ty = by + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < pw; i++) {
        const col = padSprite[j * pw + i];
        if (!col) continue;
        const tx = bx + i;
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return analogstick_hi;
},
function(){
const leaderboard_hi = (() => {
  // ランキング　12fps・56コマ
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
    outD: hex("#1a1324"), outM: hex("#322940"),
    s0: hex("#2f3252"), s1: hex("#4d597f"), s2: hex("#768cb5"), s3: hex("#abc4e6"), s4: hex("#d9ecff"), s5: hex("#ffffff"),
    g0: hex("#6e2c14"), g1: hex("#a34e18"), g2: hex("#d67c14"), g3: hex("#f7aa24"), g4: hex("#ffcf3c"), g5: hex("#ffea82"), g6: hex("#fffbd4"), g7: hex("#ffffff"),
    b0: hex("#4a1b24"), b1: hex("#7c311b"), b2: hex("#ad521d"), b3: hex("#d9782e"), b4: hex("#f5a65c"), b5: hex("#ffd7a0"), b6: hex("#fff3d4")
  };
  const silverR = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5];
  const goldR = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6, P.g7];
  const bronzeR = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.b6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Pre-render sleek metallic beveled pedestal block (no numbers, crisp 3D gleam!)
  function makeBlock(w, h, ramp, outCol) {
    const buf = new Uint32Array(w * h);
    const r = 6;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        // Rounded top corners, flat sturdy bottom
        let inside = true;
        if (y < r && x < r && Math.hypot(x - r, y - r) > r) inside = false;
        if (y < r && x >= w - r && Math.hypot(x - (w - 1 - r), y - r) > r) inside = false;
        if (!inside) continue;

        const isOut = (x < 2 || x >= w - 2 || y < 2 || y >= h - 2 ||
          (y < r + 2 && x < r && Math.hypot(x - r, y - r) > r - 2) ||
          (y < r + 2 && x >= w - r && Math.hypot(x - (w - 1 - r), y - r) > r - 2));
        if (isOut) { buf[y * w + x] = outCol; continue; }

        const u = (x - 2) / (w - 5);
        const v = (y - 2) / (h - 5);
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
        let val;
        if (y < 10) {
          // Bright top bevel shelf
          val = 0.82 - u * 0.24 - (y - 2) * 0.02 + dither;
        } else {
          // Vertical metallic face with diagonal sheen band
          const sheen = Math.exp(-Math.pow((u * 0.8 + v * 0.35 - 0.42) / 0.16, 2)) * 0.30;
          val = 0.46 + sheen - 0.24 * u - 0.16 * v + dither;
          if (x < 6) val += 0.24; // sharp left catchlight
          if (x >= w - 6) val -= 0.18; // shaded right lip
          if (y >= h - 8) val -= 0.24 * ((y - (h - 8)) / 8); // bottom grounding shadow
        }
        buf[y * w + x] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
      }
    }
    return { w, h, buf };
  }

  // Tall centered Gold (1st), medium left Silver (2nd), shorter right Bronze (3rd)
  const silverBlk = makeBlock(44, 62, silverR, P.outD);
  const goldBlk = makeBlock(48, 80, goldR, P.outD);
  const bronzeBlk = makeBlock(44, 48, bronzeR, P.outD);

  // Pre-render beveled 3D faceted golden star
  const sw = 54, sh = 52;
  const starBuf = new Uint32Array(sw * sh);
  const stOcc = new Uint8Array(sw * sh);
  const scx = 27, scy = 27;
  const pts = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + k * Math.PI / 5;
    const rad = k % 2 === 0 ? 23 : 10.5;
    pts.push([scx + Math.cos(a) * rad, scy + Math.sin(a) * rad]);
  }
  function triArea(ax, ay, bx, by, cx, cy) {
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  }
  function inTri(px, py, a, b, c) {
    const d1 = triArea(px, py, a[0], a[1], b[0], b[1]);
    const d2 = triArea(px, py, b[0], b[1], c[0], c[1]);
    const d3 = triArea(px, py, c[0], c[1], a[0], a[1]);
    return (d1 >= 0 && d2 >= 0 && d3 >= 0) || (d1 <= 0 && d2 <= 0 && d3 <= 0);
  }
  for (let j = 0; j < sh; j++) {
    for (let i = 0; i < sw; i++) {
      for (let k = 0; k < 10; k++) {
        const a = [scx, scy], b = pts[k], c = pts[(k + 1) % 10];
        if (!inTri(i, j, a, b, c)) continue;
        stOcc[j * sw + i] = 1;
        // Facet normal lighting matching classic 3D gold star
        const mx = (b[0] + c[0]) * 0.5 - scx;
        const my = (b[1] + c[1]) * 0.5 - scy;
        const ml = Math.hypot(mx, my) || 1;
        const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.08;
        const distCenter = Math.hypot(i - scx, j - scy) / 23;
        let val = 0.58 + (-mx / ml) * 0.24 + (-my / ml) * 0.26 - distCenter * 0.16 + dither;
        // Crisp bright center ridge highlight
        if (k === 9 || k === 0 || k === 8) val += 0.12;
        if (Math.hypot(i - (scx - 4), j - (scy - 5)) < 4.5) val = 1.0;
        starBuf[j * sw + i] = goldR[clamp(Math.floor(val * (goldR.length - 1)), 0, goldR.length - 1)];
        break;
      }
    }
  }
  const starSprite = new Uint32Array(sw * sh);
  for (let j = 1; j < sh - 1; j++) {
    for (let i = 1; i < sw - 1; i++) {
      const idx = j * sw + i;
      if (stOcc[idx]) { starSprite[idx] = starBuf[idx]; continue; }
      if (stOcc[idx - 1] || stOcc[idx + 1] || stOcc[idx - sw] || stOcc[idx + sw]) {
        starSprite[idx] = j > 32 ? P.outD : P.g0;
      }
    }
  }

  function stampScaledBottom(blk, cx0, baseLine, sy) {
    const dh = Math.max(8, Math.round(blk.h * sy));
    const ox = Math.round(cx0 - blk.w / 2);
    const oy = baseLine - dh;
    for (let y = 0; y < dh; y++) {
      const ty = oy + y;
      if (ty < 0 || ty >= size) continue;
      // Preserve crisp top bevel and bottom border rows when scaling!
      let srcY;
      if (y < 6) srcY = y;
      else if (y >= dh - 4) srcY = blk.h - (dh - y);
      else srcY = 6 + Math.floor((y - 6) * (blk.h - 10) / Math.max(1, dh - 10));
      const sRow = srcY * blk.w;
      const dRow = ty * size;
      for (let x = 0; x < blk.w; x++) {
        const col = blk.buf[sRow + x];
        if (col) data[dRow + ox + x] = col;
      }
    }
  }

  function shine(cx0, cy0, r) {
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) <= Math.ceil(r * 0.5) ? P.g7 : P.g6;
      if (cx0 + i >= 0 && cx0 + i < size) data[cy0 * size + cx0 + i] = col;
      if (cy0 + i >= 0 && cy0 + i < size) data[(cy0 + i) * size + cx0] = col;
    }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const baseLine = 148;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 56;
    const grow = pulse(t, 0, 11, 35, 53);
    const central = pulse(t, 4, 16, 36, 55);

    stampScaledBottom(silverBlk, 37, baseLine, 0.72 + 0.28 * grow);
    stampScaledBottom(bronzeBlk, 127, baseLine, 0.74 + 0.26 * grow);
    stampScaledBottom(goldBlk, 82, baseLine, 0.72 + 0.28 * central);

    const starBaseY = baseLine - Math.round(goldBlk.h * (0.72 + 0.28 * central)) - 31;
    const bounce = Math.round(10 * central + 9 * pulse(t, 10, 16, 17, 22) + 4 * pulse(t, 21, 25, 26, 30));
    const bx = Math.round(82 - sw / 2);
    const by = Math.max(12, starBaseY - bounce);
    for (let j = 0; j < sh; j++) {
      const ty = by + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < sw; i++) {
        const col = starSprite[j * sw + i];
        if (col) data[ty * size + bx + i] = col;
      }
    }
    if (t > 12 && t < 22) {
      const r = Math.min(6, Math.min(t - 12, 22 - t) + 1);
      shine(74, by + 16, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return leaderboard_hi;
},
function(){
const crouch_hi = (() => {
  // しゃがむ　12fps・60コマ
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
    outD: hex("#14132e"), outM: hex("#1e2050"),
    b0: hex("#0e205c"), b1: hex("#10388f"), b2: hex("#1255ba"),
    b3: hex("#1378de"), b4: hex("#1b9ff5"), b5: hex("#4ccbff"),
    b6: hex("#94e8ff"), b7: hex("#d9f8ff"), w: hex("#ffffff"),
    s0: hex("#1e1d3b"), s1: hex("#32305b"), s2: hex("#4c5182")
  };
  const ramp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.b6, P.b7, P.w];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Capsule SDF for smooth 3D shaded glossy blue human silhouette
  function capsule(x, y, ax, ay, bx, by) {
    const pax = x - ax, pay = y - ay;
    const bax = bx - ax, bay = by - ay;
    const denom = bax * bax + bay * bay || 1;
    const h = clamp((pax * bax + pay * bay) / denom, 0, 1);
    const dx = pax - bax * h, dy = pay - bay * h;
    return [Math.hypot(dx, dy), dx, dy];
  }

  // Fast squared-distance capsule drawer (no redundant Math.hypot inside outline pass!)
  function drawCapsule(ax, ay, bx, by, r, darkShift, rimShift) {
    const rOut = r + 2.5;
    const r2 = r * r, rOut2 = rOut * rOut;
    const bax = bx - ax, bay = by - ay;
    const invDenom = 1 / (bax * bax + bay * bay || 1);
    const x0 = Math.max(2, Math.floor(Math.min(ax, bx) - r - 4));
    const x1 = Math.min(size - 3, Math.ceil(Math.max(ax, bx) + r + 4));
    const y0 = Math.max(2, Math.floor(Math.min(ay, by) - r - 4));
    const y1 = Math.min(size - 3, Math.ceil(Math.max(ay, by) + r + 4));
    for (let y = y0; y <= y1; y++) {
      const pay = y - ay;
      const row = y * size;
      const by3 = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        const pax = x - ax;
        let h = (pax * bax + pay * bay) * invDenom;
        if (h < 0) h = 0; else if (h > 1) h = 1;
        const dx = pax - bax * h, dy = pay - bay * h;
        const d2 = dx * dx + dy * dy;
        if (d2 > rOut2) continue;
        if (d2 > r2) { data[row + x] = P.outD; continue; }
        const nx = dx / r, ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let diff = nx * -0.46 + ny * -0.56 + nz * 0.69;
        if (diff < 0) diff = 0; else if (diff > 1) diff = 1;
        let ndh = (nx * -0.34 + ny * -0.48 + nz * 0.81) * 0.996;
        if (ndh < 0) ndh = 0;
        const s2 = ndh * ndh, s4 = s2 * s2, s8 = s4 * s4, spec = s8 * s8;
        const dither = (by3[x & 3] * 0.0625 - 0.5) * 0.06;
        let val = 0.20 + diff * 0.56 + darkShift + spec * 0.28 + dither;
        if (d2 > (r - 1.8) * (r - 1.8) && nx + ny > 0.2) val -= 0.12;
        if (nx < -0.25 && ny < -0.35 && d2 < r2 * 0.72) val += rimShift;
        let idx = (val * 8) | 0;
        if (idx < 0) idx = 0; else if (idx > 8) idx = 8;
        data[row + x] = ramp[idx];
      }
    }
  }

  function drawSphere(cx0, cy0, r, darkShift) {
    const rOut = r + 2.5;
    const r2 = r * r, rOut2 = rOut * rOut;
    const x0 = Math.max(2, Math.floor(cx0 - r - 4));
    const x1 = Math.min(size - 3, Math.ceil(cx0 + r + 4));
    const y0 = Math.max(2, Math.floor(cy0 - r - 4));
    const y1 = Math.min(size - 3, Math.ceil(cy0 + r + 4));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy0, row = y * size, by3 = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx0;
        const d2 = dx * dx + dy * dy;
        if (d2 > rOut2) continue;
        if (d2 > r2) { data[row + x] = P.outD; continue; }
        const nx = dx / r, ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let diff = nx * -0.45 + ny * -0.58 + nz * 0.68;
        if (diff < 0) diff = 0; else if (diff > 1) diff = 1;
        let ndh = (nx * -0.34 + ny * -0.46 + nz * 0.82);
        if (ndh < 0) ndh = 0;
        const s2 = ndh * ndh, s4 = s2 * s2, s8 = s4 * s4, spec = s8 * s8 * s4;
        const dither = (by3[x & 3] * 0.0625 - 0.5) * 0.05;
        let val = 0.22 + diff * 0.56 + darkShift + dither;
        if (spec > 0.70) data[row + x] = P.w;
        else if (spec > 0.46) data[row + x] = P.b7;
        else {
          if (d2 > r2 * 0.70 && nx + ny > 0.25) val -= 0.14;
          let idx = (val * 8) | 0;
          if (idx < 0) idx = 0; else if (idx > 8) idx = 8;
          data[row + x] = ramp[idx];
        }
      }
    }
  }

  function drawFoot(fx, fy, darkShift) {
    const rx = 14, ry = 8.5;
    const x0 = Math.max(2, Math.floor(fx - rx - 3));
    const x1 = Math.min(size - 3, Math.ceil(fx + rx + 6));
    const y0 = Math.max(2, Math.floor(fy - ry - 3));
    const y1 = Math.min(size - 3, Math.ceil(fy + ry + 3));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - (fx + 3)) / (rx + 2.5);
        const dy = (y - fy) / (ry + 2.5);
        if (dx * dx + dy * dy <= 1.0 && y <= fy + 9) data[y * size + x] = P.outD;
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - (fx + 3)) / rx;
        const dy = (y - fy) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1.0 || y > fy + 6) continue;
        if (y > fy + 2) {
          data[y * size + x] = y > fy + 4 ? P.s0 : P.s1;
          continue;
        }
        const nz = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        const val = clamp(0.24 + (dx * -0.4 + dy * -0.6 + nz * 0.7) * 0.56 + darkShift, 0, 1);
        data[y * size + x] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const squat = pulse(t, 3, 18, 31, 47);

    // Facing right: feet planted firmly on the floor
    const cx = 82, fy = 132;
    const hipX = cx - 8 - Math.round(20 * squat);
    const hipY = 89 + Math.round(24 * squat);
    const shX = cx - 1 + Math.round(3 * squat);
    const shY = 58 + Math.round(34 * squat);
    const headX = cx + 5 + Math.round(14 * squat);
    const headY = 38 + Math.round(32 * squat);

    // Back (far/right) leg drawn first, slightly deeper blue for clear depth separation
    const rFootX = cx + 16, rKneeX = cx + 10 + Math.round(22 * squat), rKneeY = 110 + Math.round(2 * squat);
    drawCapsule(rKneeX, rKneeY, rFootX, fy, 7.5, -0.14, 0.04);
    drawCapsule(hipX, hipY, rKneeX, rKneeY, 9.0, -0.14, 0.04);
    drawFoot(rFootX, fy + 2, -0.12);

    // Front (near/left) leg
    const lFootX = cx - 20, lKneeX = cx - 14 + Math.round(24 * squat), lKneeY = 110 + Math.round(2 * squat);
    drawCapsule(lKneeX, lKneeY, lFootX, fy, 8.0, 0.02, 0.08);
    drawCapsule(hipX, hipY, lKneeX, lKneeY, 9.5, 0.02, 0.08);
    drawFoot(lFootX, fy + 3, 0.0);

    // Rounded torso
    drawCapsule(hipX, hipY, shX, shY, 12.5, 0.04, 0.10);

    // Round glossy head (facing right slightly forward)
    drawSphere(headX, headY, 22, 0.05);

    // Bent arm on near side swinging slightly forward for balance as figure squats
    const elX = cx - 14 + Math.round(26 * squat);
    const elY = 72 + Math.round(30 * squat);
    const haX = elX + 24;
    const haY = elY + 7;
    drawCapsule(shX, shY + 2, elX, elY, 7.5, -0.02, 0.08);
    drawCapsule(elX, elY, haX, haY, 7.2, 0.06, 0.10);
    drawSphere(haX, haY, 6.2, 0.08);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return crouch_hi;
},
function(){
const sleepstatus_hi = (() => {
  // 睡眠状態　12fps・48コマ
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
    outD: hex("#261428"), outM: hex("#542622"), outL: hex("#85461f"),
    y0: hex("#6e3018"), y1: hex("#9e4e18"), y2: hex("#cf7315"),
    y3: hex("#f0981b"), y4: hex("#ffbc24"), y5: hex("#ffda4a"),
    y6: hex("#ffed85"), y7: hex("#fff8c2"), y8: hex("#ffffff"),
    blush0: hex("#f57c68"), blush1: hex("#ffa490"),
    mouthD: hex("#421928"), mouthM: hex("#6e2934"), tongue: hex("#ff887b"),
    eye: hex("#211632"), eyeHi: hex("#705060"),
    b0: hex("#0e205e"), b1: hex("#1248aa"), b2: hex("#1878e0"),
    b3: hex("#3eb0ff"), b4: hex("#88e3ff"), b5: hex("#ccf7ff"), b6: hex("#ffffff")
  };
  const yRamp = [P.y0, P.y1, P.y2, P.y3, P.y4, P.y5, P.y6, P.y7, P.y8];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 77, cy = 82, rad = 60;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  for (let y = 14; y < 150; y++) {
    for (let x = 10; x < 146; x++) {
      const dx = (x - cx) / rad, dy = (y - cy) / rad;
      const d = Math.hypot(dx, dy);
      if (d > 1.0) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      const diff = clamp(dx * -0.42 + dy * -0.56 + nz * 0.71, 0, 1);
      const hLen = Math.hypot(-0.34, -0.46, 0.82);
      const ndh = clamp((dx * -0.34 + dy * -0.46 + nz * 0.82) / hLen, 0, 1);
      const spec = Math.pow(ndh, 22);
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;

      let val = 0.20 + diff * 0.62 + (d > 0.85 ? -0.22 * ((d - 0.85) / 0.15) : 0) + dither;
      let col;
      if (spec > 0.72) col = P.y8;
      else if (spec > 0.45) col = P.y7;
      else col = yRamp[clamp(Math.floor(val * (yRamp.length - 1)), 0, yRamp.length - 1)];

      // Rosy soft cheeks
      for (const chx of [cx - 30, cx + 30]) {
        const cd = Math.hypot((x - chx) / 12, (y - (cy + 10)) / 7.5);
        if (cd < 0.72) col = P.blush0;
        else if (cd < 1.0 && (bayer[y & 3][x & 3] & 1)) col = P.blush1;
      }

      // Gently closed curved sleeping eyelids (no text!)
      for (const ex of [cx - 21, cx + 21]) {
        const exD = x - ex;
        if (Math.abs(exD) <= 13) {
          const arcY = (cy - 4) + Math.pow(exD / 13, 2) * -6 + 6;
          const dist = Math.abs(y - arcY);
          if (dist < 2.6) col = P.eye;
          else if (dist < 4.2 && y > arcY) col = P.y2;
        }
      }
      // Cute subtle sleepy smile nose bridge shadow
      const mouthD = Math.hypot((x - cx) / 7.5, (y - (cy + 24)) / 6.5);
      if (mouthD < 1.0) {
        if (mouthD > 0.72) col = P.mouthD;
        else if (y > cy + 25) col = P.tongue;
        else col = P.mouthM;
      }
      baseBuf[idx] = col;
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 114 ? P.outD : y < 52 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 114 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  // Translucent glossy cyan sleep bubble (hanachochin)
  function drawBubble(bx, by, r) {
    const x0 = Math.max(2, Math.floor(bx - r - 3));
    const x1 = Math.min(size - 3, Math.ceil(bx + r + 3));
    const y0 = Math.max(2, Math.floor(by - r - 3));
    const y1 = Math.min(size - 3, Math.ceil(by + r + 3));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - bx) / r, dy = (y - by) / r;
        const d = Math.hypot(dx, dy);
        if (d > 1 + 2.2 / r) continue;
        if (d > 1) { data[y * size + x] = dx + dy > 0.3 ? P.b0 : P.b1; continue; }
        const u = dx, v = dy;
        const spec1 = Math.hypot((u + 0.36) * 1.1, (v + 0.36) * 1.1);
        const rimGlow = Math.hypot(u - 0.35, v - 0.42);
        let col;
        if (spec1 < 0.24) col = P.b6;
        else if (spec1 < 0.40) col = P.b5;
        else if (d > 0.86) col = (u + v > 0.2) ? P.b1 : P.b2;
        else if (rimGlow < 0.42 && d > 0.48) col = P.b5;
        else if (d > 0.65) col = P.b3;
        else col = (u + v < 0.1) ? P.b4 : P.b3;
        data[y * size + x] = col;
      }
    }
    // Delicate specular tail spark
    const sx = Math.round(bx - r * 0.12), sy = Math.round(by - r * 0.56);
    if (sx >= 0 && sx < size && sy >= 0 && sy < size) data[sy * size + sx] = P.b6;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 48;
    const breathe = pulse(t, 0, 15, 19, 39);
    const r = Math.round(14 + 16 * breathe);
    const bx = 87 + Math.round(14 * breathe);
    const by = 88 + Math.round(4 * breathe);

    // Small connecting neck from nostril to sleep bubble
    for (let s = 0; s <= 12; s++) {
      const f = s / 12;
      const nx = Math.round(79 + (bx - 79) * f);
      const ny = Math.round(88 + (by - 88) * f);
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.hypot(dx, dy) > 4.2) continue;
          const px = nx + dx, py = ny + dy;
          if (px >= 0 && px < size && py >= 0 && py < size) {
            data[py * size + px] = Math.hypot(dx, dy) > 2.6 ? P.b1 : dy < 0 ? P.b5 : P.b3;
          }
        }
      }
    }
    drawBubble(bx, by, r);
    // Slightly widen blush peek when inhaling deeply
    if (breathe > 0.55) {
      const my = cy + 26 + Math.round(breathe * 2);
      for (let dx = -4; dx <= 4; dx++) {
        data[my * size + cx + dx] = P.tongue;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sleepstatus_hi;
},
function(){
const vibrate_hi = (() => {
  // バイブレーション　12fps・40コマ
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
    outD: hex("#14132e"), outM: hex("#26284d"),
    m0: hex("#222347"), m1: hex("#383d6b"), m2: hex("#56669c"),
    m3: hex("#7c96c9"), m4: hex("#accafa"), m5: hex("#def3ff"), m6: hex("#ffffff"),
    s0: hex("#0d1c54"), s1: hex("#11409e"), s2: hex("#146cd6"),
    s3: hex("#1fa0fa"), s4: hex("#5ad4ff"), s5: hex("#aaf4ff"), s6: hex("#ffffff"),
    w0: hex("#0e2b75"), w1: hex("#1159bf"), w2: hex("#1d92f5"), w3: hex("#5bd6ff"), w4: hex("#c4f7ff")
  };
  const metal = [P.m0, P.m1, P.m2, P.m3, P.m4, P.m5, P.m6];
  const screen = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5, P.s6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function rrectSDF(x, y, hx, hy, r) {
    const qx = Math.max(Math.abs(x) - (hx - r), 0);
    const qy = Math.max(Math.abs(y) - (hy - r), 0);
    return Math.hypot(qx, qy) + Math.min(Math.max(Math.abs(x) - (hx - r), Math.abs(y) - (hy - r)), 0) - r;
  }

  // Pre-render sleek modern smartphone body
  const pw = 76, ph = 132;
  const pcx = 38, pcy = 66;
  const phoneBuf = new Uint32Array(pw * ph);
  for (let j = 0; j < ph; j++) {
    for (let i = 0; i < pw; i++) {
      const dx = i - pcx, dy = j - pcy;
      const d = rrectSDF(dx, dy, 32, 60, 11);
      if (d > 2.2) continue;
      if (d > 0) { phoneBuf[j * pw + i] = P.outD; continue; }

      const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.06;
      const isScreen = Math.abs(dx) < 25 && dy > -46 && dy < 44;
      if (isScreen) {
        const su = (dx + 25) / 50;
        const sv = (dy + 46) / 90;
        let val = 0.72 - su * 0.34 - sv * 0.38 + dither;
        // Diagonal crisp glass glare stripes
        const g1 = su * 0.8 + sv * 0.55;
        if (g1 > 0.24 && g1 < 0.36) val += 0.38;
        else if (g1 > 0.41 && g1 < 0.46) val += 0.22;
        if (Math.abs(dx) >= 23 || dy <= -44 || dy >= 42) {
          phoneBuf[j * pw + i] = P.s0;
        } else {
          phoneBuf[j * pw + i] = screen[clamp(Math.floor(val * (screen.length - 1)), 0, screen.length - 1)];
        }
      } else {
        // Metallic anodized bevel frame
        const u = (dx + 32) / 64, v = (dy + 60) / 120;
        let val = 0.48 - 0.26 * u - 0.16 * v + dither;
        if (d > -3.5) val += (dx + dy < 0 ? 0.32 : -0.20);
        // Dark screen bezel border
        if (Math.abs(dx) < 27 && dy > -49 && dy < 46) val = 0.08;
        // Subtle top speaker slot
        if (Math.abs(dx) < 9 && dy >= -54 && dy <= -52) val = 0.12;
        // Bottom glossy home indicator bar
        if (Math.abs(dx) < 7 && dy >= 50 && dy <= 53) val = 0.86;
        if (Math.abs(dx) < 9 && dy >= 49 && dy <= 54 && !(Math.abs(dx) < 7 && dy >= 50 && dy <= 53)) val = 0.18;
        phoneBuf[j * pw + i] = metal[clamp(Math.floor(val * (metal.length - 1)), 0, metal.length - 1)];
      }
    }
  }

  // Draw crisp glossy curved vibration arc
  function drawArc(side, dist, halfH, thick, level) {
    const cx0 = 82 + side * dist;
    const cy0 = 82;
    const x0 = Math.max(2, Math.floor(cx0 - 24));
    const x1 = Math.min(size - 3, Math.ceil(cx0 + 24));
    const y0 = Math.max(2, Math.floor(cy0 - halfH - 8));
    const y1 = Math.min(size - 3, Math.ceil(cy0 + halfH + 8));
    const curveR = halfH * 1.45;
    const arcCenterX = cx0 - side * (curveR - 6);
    const maxAng = 0.68;

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const vx = x - arcCenterX, vy = y - cy0;
        const d = Math.hypot(vx, vy);
        const ang = Math.atan2(vy, side > 0 ? vx : -vx);
        if (Math.abs(ang) > maxAng) continue;
        // Rounded capsule endcaps
        const endCapDist = Math.abs(ang) > maxAng - 0.18 ? Math.abs(Math.abs(ang) - (maxAng - 0.18)) * curveR : 0;
        const distLine = Math.hypot(d - curveR, endCapDist);
        if (distLine > thick + 2.2) continue;
        if (distLine > thick) {
          data[y * size + x] = P.outD;
        } else {
          const core = distLine / thick;
          if (core < 0.36 && level > 0.3) data[y * size + x] = P.w4;
          else if (core < 0.56) data[y * size + x] = P.w3;
          else if (vy < -halfH * 0.2) data[y * size + x] = P.w2;
          else data[y * size + x] = P.w1;
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const level = pulse(t, 0, 5, 7, 12) + pulse(t, 14, 19, 22, 27);
    const shake = Math.round(3.5 * level * Math.sin(t * Math.PI * 0.75));
    const spread = Math.round(level * 6);

    for (const side of [-1, 1]) {
      drawArc(side, 38 + Math.round(spread * 0.7), 20, 3.4, level);
      drawArc(side, 51 + Math.round(spread * 1.0), 33, 3.8, level);
    }

    const ox = Math.round(82 + shake - pcx);
    const oy = Math.round(82 - pcy);
    for (let j = 0; j < ph; j++) {
      const ty = oy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < pw; i++) {
        const col = phoneBuf[j * pw + i];
        if (!col) continue;
        const tx = ox + i;
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return vibrate_hi;
},
function(){
const notificationsoff_hi = (() => {
  // 通知オフ　12fps・44コマ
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
    outD: hex("#171530"), outM: hex("#2b2d52"), outL: hex("#495380"),
    s0: hex("#26284a"), s1: hex("#3d4570"), s2: hex("#5a6c9e"),
    s3: hex("#7e98cc"), s4: hex("#a8c6f5"), s5: hex("#d4ebff"), s6: hex("#f0f9ff"), s7: hex("#ffffff"),
    r0: hex("#4d0d27"), r1: hex("#7c1234"), r2: hex("#b0183a"),
    r3: hex("#e32844"), r4: hex("#ff4a59"), r5: hex("#ff8e88"), r6: hex("#ffccc4"), r7: hex("#ffffff")
  };
  const silver = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5, P.s6, P.s7];
  const red = [P.r0, P.r1, P.r2, P.r3, P.r4, P.r5, P.r6, P.r7];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Pre-render rich metallic silver bell matching approved hi.png silhouette & luster
  const bw = 136, bh = 138;
  const bcx = 68, bcy = 68;
  const bellBuf = new Uint32Array(bw * bh);
  const bOcc = new Uint8Array(bw * bh);

  for (let j = 2; j < bh - 2; j++) {
    for (let i = 2; i < bw - 2; i++) {
      const dx = i - bcx;
      const y = j;
      const idx = j * bw + i;
      const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.06;

      // 1. Top ring loop
      const rLoop = Math.hypot(dx, y - 16);
      if (rLoop >= 5.5 && rLoop <= 12.5) {
        bOcc[idx] = 1;
        const val = clamp(0.45 + 0.45 * ((12.5 - rLoop) / 7) - 0.25 * (dx / 12) + dither, 0, 1);
        bellBuf[idx] = silver[clamp(Math.floor(val * (silver.length - 1)), 0, silver.length - 1)];
        continue;
      }
      // 2. Bell dome + flared skirt
      if (y >= 24 && y <= 104) {
        const t = (y - 24) / 80; // 0 = crown, 1 = rim bottom
        let halfW;
        if (t < 0.35) {
          halfW = 10 + 28 * Math.pow(t / 0.35, 0.55);
        } else if (t < 0.78) {
          halfW = 38 + 5 * ((t - 0.35) / 0.43);
        } else {
          // Graceful flared skirt rim
          halfW = 43 + 17 * Math.pow((t - 0.78) / 0.22, 1.35);
        }
        if (Math.abs(dx) <= halfW) {
          bOcc[idx] = 1;
          const u = dx / Math.max(1, halfW); // -1..1
          const nz = Math.sqrt(Math.max(0, 1 - u * u));
          // Vertical specular chrome reflection band left of center + soft dark reflection band right of center
          let val = 0.26 + 0.54 * nz - 0.16 * u + dither;
          if (u > -0.58 && u < -0.18 && t > 0.08 && t < 0.85) val += 0.30;
          if (u > -0.44 && u < -0.32 && t > 0.14 && t < 0.78) val = 1.0;
          if (u > 0.28 && u < 0.65 && t > 0.12 && t < 0.82) val -= 0.18;
          // Raised flared bottom rim lip bevel
          if (t > 0.84) {
            const rt = (t - 0.84) / 0.16;
            val = 0.38 + 0.48 * Math.sin(rt * Math.PI) - 0.18 * u + dither;
            if (u < -0.1 && rt > 0.2 && rt < 0.6) val += 0.22;
            if (rt > 0.82) val -= 0.28;
          }
          // Thin collar step at neck
          if (t < 0.08) val -= 0.14;
          bellBuf[idx] = silver[clamp(Math.floor(val * (silver.length - 1)), 0, silver.length - 1)];
          continue;
        }
      }
      // 3. Underside dark lip cavity
      if (y > 104 && y <= 113) {
        const halfW = 59 - (y - 104) * 1.4;
        if (Math.abs(dx) <= halfW) {
          bOcc[idx] = 1;
          bellBuf[idx] = y > 109 ? P.s0 : P.s1;
          continue;
        }
      }
      // 4. Rounded silver clapper ball
      const cDist = Math.hypot(dx / 15, (y - 115) / 15);
      if (cDist <= 1.0) {
        bOcc[idx] = 1;
        const nx = dx / 15, ny = (y - 115) / 15;
        const nz = Math.sqrt(Math.max(0, 1 - cDist * cDist));
        let val = 0.24 + clamp(nx * -0.45 + ny * -0.5 + nz * 0.72, 0, 1) * 0.68 + dither;
        if (Math.hypot(nx + 0.32, ny + 0.35) < 0.25) val = 1.0;
        bellBuf[idx] = silver[clamp(Math.floor(val * (silver.length - 1)), 0, silver.length - 1)];
      }
    }
  }

  const bellSprite = new Uint32Array(bw * bh);
  for (let j = 1; j < bh - 1; j++) {
    for (let i = 1; i < bw - 1; i++) {
      const idx = j * bw + i;
      if (bOcc[idx]) { bellSprite[idx] = bellBuf[idx]; continue; }
      if (bOcc[idx - 1] || bOcc[idx + 1] || bOcc[idx - bw] || bOcc[idx + bw]) {
        bellSprite[idx] = j > 98 ? P.outD : j < 40 ? P.outL : P.outM;
      }
    }
  }

  // Draw crisp glossy red diagonal mute bar from upper-left to lower-right
  function drawSlash(scale) {
    const halfLen = 58 * scale;
    const thick = 8.5;
    const x0 = Math.max(2, Math.floor(82 - halfLen - 16));
    const x1 = Math.min(size - 3, Math.ceil(82 + halfLen + 16));
    const y0 = Math.max(2, Math.floor(82 - halfLen - 16));
    const y1 = Math.min(size - 3, Math.ceil(82 + halfLen + 16));
    const invS = 1 / Math.SQRT2;

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - 82, dy = y - 82;
        const along = (dx + dy) * invS;
        const perp = (dy - dx) * invS; // negative = upper-right face, positive = lower-left face
        const clampedAlong = clamp(along, -halfLen, halfLen);
        const dist = Math.hypot(along - clampedAlong, perp);
        if (dist > thick + 2.6) continue;
        if (dist > thick) {
          // Subtle inner dark shadow seam over bell + crisp dark burgundy edge
          data[y * size + x] = P.r0;
        } else {
          // Rounded cylindrical bevel glossy red bar
          const n = perp / thick;
          const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
          let val = 0.54 - 0.34 * n + dither;
          if (n > -0.68 && n < -0.22) val += 0.28;
          if (n > -0.52 && n < -0.36 && along < halfLen * 0.7) val = 0.96;
          if (n > 0.62) val -= 0.20;
          // Crisp cap catchlight at upper-left tip
          if (along < -halfLen + 5 && n < 0.1) val += 0.20;
          data[y * size + x] = red[clamp(Math.floor(val * (red.length - 1)), 0, red.length - 1)];
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const ring = t < 12 ? Math.sin(t * Math.PI / 5) * (1 - t / 13) : 0;
    const ang = 0.12 * ring;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 82, pivY = 30;

    // Fast inverse-rotated stamp of bell sprite around pivot
    for (let y = 8; y < 156; y++) {
      const dy = y - pivY;
      for (let x = 8; x < 156; x++) {
        const dx = x - pivX;
        const sx = Math.round(bcx + ca * dx + sa * dy);
        const sy = Math.round(16 + (-sa * dx + ca * dy));
        if (sx < 0 || sx >= bw || sy < 0 || sy >= bh) continue;
        const col = bellSprite[sy * bw + sx];
        if (col) data[y * size + x] = col;
      }
    }

    const block = pulse(t, 2, 13, 31, 42);
    const scale = 0.76 + 0.24 * block;
    drawSlash(scale);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return notificationsoff_hi;
},
function(){
const unlink_hi = (() => {
  // リンク解除　12fps・48コマ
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
    outD: hex("#171530"), outM: hex("#2c2e54"),
    s0: hex("#26284a"), s1: hex("#3d4673"), s2: hex("#5d71a6"),
    s3: hex("#85a0d4"), s4: hex("#b2cff7"), s5: hex("#dbedff"), s6: hex("#ffffff"),
    f0: hex("#6e2914"), f1: hex("#c4551b"), f2: hex("#f78b24"), f3: hex("#ffc945"), f4: hex("#fff7ab")
  };
  const silver = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5, P.s6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Pre-render one diagonally tilted open 3D steel chain link (stadium ring rotated -45 deg, with opening facing toward center)
  function makeLinkSprite(side) {
    // side = +1 (upper-right link, gap at bottom-left), -1 (lower-left link, gap at top-right)
    const w = 96, h = 96, cx = 48, cy = 48;
    const buf = new Uint32Array(w * h);
    const occ = new Uint8Array(w * h);
    const ca = Math.cos(Math.PI / 4), sa = Math.sin(Math.PI / 4);
    const segHalf = 14, ringR = 20, tubeR = 9.2;

    for (let j = 2; j < h - 2; j++) {
      for (let i = 2; i < w - 2; i++) {
        const dx = i - cx, dy = j - cy;
        // Rotate into link local frame where axis points upper-right (+lx)
        const lx = dx * ca - dy * sa;
        const ly = dx * sa + dy * ca;
        // Stadium spine distance
        const sx = clamp(lx, -segHalf, segHalf);
        const vx = lx - sx, vy = ly;
        const distSpine = Math.hypot(vx, vy);
        const dTube = Math.abs(distSpine - ringR);
        if (dTube > tubeR) continue;

        // Cut clean break opening facing the opposite link
        if ((side > 0 && lx < -10 && Math.abs(ly) < 16) || (side < 0 && lx > 10 && Math.abs(ly) < 16)) {
          continue;
        }

        const idx = j * w + i;
        occ[idx] = 1;
        // 3D tube normal
        const sign = distSpine >= ringR ? 1 : -1;
        const sl = distSpine || 1;
        const rnx = (vx / sl) * sign, rny = (vy / sl) * sign;
        // Transform normal back to screen coords
        const gx = rnx * ca + rny * sa;
        const gy = -rnx * sa + rny * ca;
        const nt = (distSpine - ringR) / tubeR;
        const nz = Math.sqrt(Math.max(0, 1 - nt * nt));
        const nx = gx * nt, ny = gy * nt;

        const diff = clamp(nx * -0.45 + ny * -0.58 + nz * 0.68, 0, 1);
        const hLen = Math.hypot(-0.34, -0.48, 0.81);
        const spec = Math.pow(clamp((nx * -0.34 + ny * -0.48 + nz * 0.81) / hLen, 0, 1), 16);
        const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.07;

        let val = 0.22 + diff * 0.56 + spec * 0.36 + dither;
        if (spec > 0.68) val = 1.0;
        buf[idx] = silver[clamp(Math.floor(val * (silver.length - 1)), 0, silver.length - 1)];
      }
    }

    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) {
      for (let i = 1; i < w - 1; i++) {
        const idx = j * w + i;
        if (occ[idx]) { out[idx] = buf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
          out[idx] = j > 58 ? P.outD : P.outM;
        }
      }
    }
    return { w, h, cx, cy, out };
  }

  const linkUR = makeLinkSprite(1);
  const linkBL = makeLinkSprite(-1);

  function stamp(spr, x, y) {
    const ox = Math.round(x - spr.cx), oy = Math.round(y - spr.cy);
    for (let j = 0; j < spr.h; j++) {
      const ty = oy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < spr.w; i++) {
        const col = spr.out[j * spr.w + i];
        if (!col) continue;
        const tx = ox + i;
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }
  }

  function drawSpark(ax, ay, bx, by, thick) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    for (const [r, col] of [[thick + 2.2, P.f0], [thick, P.f2], [thick * 0.45, P.f4]]) {
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const cx0 = ax + (bx - ax) * f, cy0 = ay + (by - ay) * f;
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (Math.hypot(dx, dy) <= r) {
              const px = Math.round(cx0 + dx), py = Math.round(cy0 + dy);
              if (px >= 0 && px < size && py >= 0 && py < size) data[py * size + px] = col;
            }
          }
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const release = pulse(t, 3, 11, 20, 37);
    const gap = Math.round(7 * release);

    stamp(linkUR, 104 + gap, 60 - gap);
    stamp(linkBL, 60 - gap, 104 + gap);

    const burst = pulse(t, 6, 10, 14, 21);
    if (burst > 0.05) {
      // Three snappy orange spark streaks bursting out from the break gap
      for (const [vx, vy] of [[-22, -16], [-12, 16], [16, 20]]) {
        const s0 = 0.45 + burst * 0.15;
        const s1 = 0.68 + burst * 0.72;
        drawSpark(82 + vx * s0, 82 + vy * s0, 82 + vx * s1, 82 + vy * s1, 2.2 + burst * 1.4);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return unlink_hi;
},
function(){
const lasso_hi = (() => {
  // 投げなわ選択　12fps・48コマ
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
    outD: hex("#121636"), outM: hex("#182f7a"),
    b0: hex("#0e2569"), b1: hex("#124ab5"), b2: hex("#1378e6"),
    b3: hex("#2caef7"), b4: hex("#72ddff"), b5: hex("#c4f6ff"), w: hex("#ffffff"),
    s0: hex("#323a63"), s1: hex("#6a80b8"), s2: hex("#b4cef2"), s3: hex("#ffffff")
  };
  const ramp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.w];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Pre-build smooth braided blue lasso rope path matching lasso_16bit (wide upper oval loop + knot bottom-left + tail bottom-right)
  function sampleCatmull(pts, stepsPerSeg) {
    const res = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < stepsPerSeg; k++) {
        const t = k / stepsPerSeg, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    res.push(pts[pts.length - 1]);
    return res;
  }

  const loopPts = sampleCatmull([
    [54, 96], [28, 86], [22, 62], [38, 38], [76, 28], [116, 36], [139, 58], [135, 84], [108, 102], [72, 104], [54, 96]
  ], 18);
  const tailPts = sampleCatmull([
    [58, 99], [68, 122], [96, 134], [126, 128], [134, 114]
  ], 18);

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function stampRope(path, tubeR, twistFreq) {
    // Pass 1: dark base outline
    for (let k = 0; k < path.length; k++) {
      const [px, py] = path[k];
      const rOut = tubeR + 2.4;
      const ri = Math.ceil(rOut);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) <= rOut) {
            const x = Math.round(px + dx), y = Math.round(py + dy);
            if (x >= 1 && x < size - 1 && y >= 1 && y < size - 1) occ[y * size + x] = 1;
          }
        }
      }
    }
    // Pass 2: 3D twisted blue rope surface
    let arcLen = 0;
    for (let k = 0; k < path.length; k++) {
      const [px, py] = path[k];
      if (k > 0) arcLen += Math.hypot(px - path[k - 1][0], py - path[k - 1][1]);
      const pPrev = path[Math.max(0, k - 1)], pNext = path[Math.min(path.length - 1, k + 1)];
      const tx = pNext[0] - pPrev[0], ty = pNext[1] - pPrev[1];
      const tl = Math.hypot(tx, ty) || 1;
      const nxp = -ty / tl, nyp = tx / tl;

      const ri = Math.ceil(tubeR);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > tubeR) continue;
          const x = Math.round(px + dx), y = Math.round(py + dy);
          if (x < 1 || x >= size - 1 || y < 1 || y >= size - 1) continue;
          const nx = dx / tubeR, ny = dy / tubeR;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          const across = (dx * nxp + dy * nyp) / tubeR;
          // Diagonal helical rope braid grooves!
          const twist = Math.sin(arcLen * twistFreq + across * 2.4);
          const diff = clamp(nx * -0.45 + ny * -0.58 + nz * 0.68, 0, 1);
          const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
          let val = 0.18 + diff * 0.58 + twist * 0.14 + dither;
          if (twist < -0.78) val -= 0.12;
          baseBuf[y * size + x] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
        }
      }
    }
  }

  stampRope(tailPts, 6.2, 0.42);
  stampRope(loopPts, 6.8, 0.42);

  // Bulky tied slip-knot collar at lower-left of the loop
  const kx = 59, ky = 98;
  for (let dy = -17; dy <= 17; dy++) {
    for (let dx = -20; dx <= 20; dx++) {
      const ang = -0.35;
      const rx = dx * Math.cos(ang) - dy * Math.sin(ang);
      const ry = dx * Math.sin(ang) + dy * Math.cos(ang);
      const d = Math.hypot(rx / 15.5, ry / 11.5);
      if (d > 1.2) continue;
      const x = kx + dx, y = ky + dy;
      if (x < 1 || x >= size - 1 || y < 1 || y >= size - 1) continue;
      occ[y * size + x] = 1;
      if (d > 1.0) continue;
      const nx = rx / 15.5, ny = ry / 11.5;
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      const wrap = Math.sin(rx * 0.52 + ry * 0.15) * 0.14;
      const diff = clamp(nx * -0.42 + ny * -0.58 + nz * 0.70, 0, 1);
      const val = clamp(0.18 + diff * 0.62 + wrap + (d > 0.85 ? -0.18 : 0), 0, 1);
      baseBuf[y * size + x] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
    }
  }

  // Polished metallic silver aglet tip at end of lasso tail
  const ex = 134, ey = 113;
  for (let dy = -9; dy <= 9; dy++) {
    for (let dx = -9; dx <= 9; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 8.5) continue;
      const x = ex + dx, y = ey + dy;
      occ[y * size + x] = 1;
      if (d > 6.5) continue;
      if (Math.hypot(dx + 2.2, dy + 2.2) < 2.2) baseBuf[y * size + x] = P.s3;
      else if (dx + dy < -1) baseBuf[y * size + x] = P.s2;
      else if (dx + dy < 3) baseBuf[y * size + x] = P.s1;
      else baseBuf[y * size + x] = P.s0;
    }
  }

  // Apply selective dark navy outline where occ && !baseBuf
  const sprite = new Uint32Array(size * size);
  for (let i = 0; i < size * size; i++) {
    if (baseBuf[i]) sprite[i] = baseBuf[i];
    else if (occ[i]) sprite[i] = P.outD;
  }

  // Freeform dashed marching-ants selection path inside the lasso loop
  const selPts = sampleCatmull([
    [48, 72], [44, 58], [58, 45], [82, 42], [112, 48], [123, 63], [112, 80], [82, 86], [56, 83], [48, 72]
  ], 10);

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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 48;
    const reveal = pulse(t, 0, 12, 35, 47);
    const maxIdx = Math.floor(reveal * selPts.length);
    const phase = t % 12;

    for (let k = 0; k < maxIdx; k++) {
      // Marching dashes: 5 on, 7 off
      if (((k + phase) % 12) >= 5) continue;
      const [px, py] = selPts[k];
      disk(px, py, 3, P.b1);
    }
    for (let k = 0; k < maxIdx; k++) {
      if (((k + phase) % 12) >= 5) continue;
      const [px, py] = selPts[k];
      disk(px, py, 1.8, P.w);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lasso_hi;
},
function(){
const indent_hi = (() => {
  // インデント　12fps・44コマ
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
    outD: hex("#171530"), outM: hex("#2b2e54"),
    s0: hex("#26284a"), s1: hex("#3d4673"), s2: hex("#5d71a6"),
    s3: hex("#85a0d4"), s4: hex("#b2cff7"), s5: hex("#dbedff"), s6: hex("#ffffff"),
    b0: hex("#0d1e5c"), b1: hex("#1142a8"), b2: hex("#1374e0"),
    b3: hex("#2ea8f7"), b4: hex("#72ddff"), b5: hex("#c4f6ff"), w: hex("#ffffff")
  };
  const silver = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5, P.s6];
  const blue = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.w];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Helper to draw glossy rounded silver rule bar
  function makeBar(w, h) {
    const buf = new Uint32Array(w * h);
    const r = Math.floor(h / 2);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const cx0 = x < r ? r : x > w - 1 - r ? w - 1 - r : x;
        const cy0 = r;
        const d = Math.hypot(x - cx0, y - cy0);
        if (d > r) continue;
        if (d > r - 2.2) { buf[y * w + x] = P.outD; continue; }
        const u = x / Math.max(1, w - 1);
        const v = (y - 2) / Math.max(1, h - 5);
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
        let val = 0.80 - v * 0.52 - u * 0.14 + dither;
        if (v < 0.24) val += 0.22;
        if (v > 0.78) val -= 0.16;
        buf[y * w + x] = silver[clamp(Math.floor(val * (silver.length - 1)), 0, silver.length - 1)];
      }
    }
    return { w, h, buf };
  }

  const longBar = makeBar(128, 18);

  // Pre-render sleek glossy blue right-pointing chevron arrow triangle
  const aw = 48, ah = 54;
  const arrowBuf = new Uint32Array(aw * ah);
  const aOcc = new Uint8Array(aw * ah);
  const ax = 4, ay1 = 5, ay2 = ah - 6, tipX = aw - 6, tipY = ah / 2 - 0.5;
  function sdTri(px, py) {
    const pts = [[ax, ay1], [tipX, tipY], [ax, ay2]];
    let d = Infinity, inside = 1;
    for (let i = 0; i < 3; i++) {
      const a = pts[i], b = pts[(i + 1) % 3];
      const ex = b[0] - a[0], ey = b[1] - a[1];
      const vx = px - a[0], vy = py - a[1];
      const t = clamp((vx * ex + vy * ey) / (ex * ex + ey * ey), 0, 1);
      d = Math.min(d, Math.hypot(vx - ex * t, vy - ey * t));
      if (ex * vy - ey * vx < 0) inside = -1;
    }
    return inside > 0 ? -d : d;
  }
  for (let j = 0; j < ah; j++) {
    for (let i = 0; i < aw; i++) {
      const d = sdTri(i, j) - 3.0; // rounded corner bevel!
      if (d > 2.4) continue;
      if (d > 0) { arrowBuf[j * aw + i] = P.outD; continue; }
      const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.06;
      const u = i / aw, v = j / ah;
      let val = 0.62 - v * 0.42 + u * 0.14 + dither;
      if (d > -4.0 && v < 0.5) val += 0.28;
      if (d > -3.5 && v >= 0.5) val -= 0.18;
      // Glossy diagonal glint near upper edge
      if (i > 8 && i < 24 && j > 12 && j < 23 && Math.abs((i - 8) * 0.5 - (j - 12)) < 3.0) val = 0.96;
      arrowBuf[j * aw + i] = blue[clamp(Math.floor(val * (blue.length - 1)), 0, blue.length - 1)];
    }
  }

  function stamp(spr, ox, oy) {
    for (let j = 0; j < spr.h; j++) {
      const ty = oy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < spr.w; i++) {
        const col = spr.buf[j * spr.w + i];
        if (!col) continue;
        const tx = ox + i;
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }
  }

  function drawShortBar(xRight, width, oy) {
    const h = 18;
    const xLeft = xRight - width;
    const r = 9;
    for (let j = 0; j < h; j++) {
      const ty = oy + j;
      if (ty < 0 || ty >= size) continue;
      for (let tx = xLeft; tx <= xRight; tx++) {
        const cx0 = tx < xLeft + r ? xLeft + r : tx > xRight - r ? xRight - r : tx;
        const d = Math.hypot(tx - cx0, j - r);
        if (d > r) continue;
        if (d > r - 2.2) { data[ty * size + tx] = P.outD; continue; }
        const u = (tx - xLeft) / Math.max(1, width);
        const v = (j - 2) / (h - 5);
        const dither = (bayer[ty & 3][tx & 3] / 16 - 0.5) * 0.06;
        let val = 0.80 - v * 0.52 - u * 0.14 + dither;
        if (v < 0.24) val += 0.22;
        if (v > 0.78) val -= 0.16;
        data[ty * size + tx] = silver[clamp(Math.floor(val * (silver.length - 1)), 0, silver.length - 1)];
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const push = pulse(t, 4, 15, 19, 34);
    const shift = pulse(t, 6, 17, 23, 36);

    // Top and bottom long silver bars
    stamp(longBar, 18, 22);
    stamp(longBar, 18, 124);

    // Middle indented bars pushing right when triangle pushes in
    const w = Math.round(78 - 22 * shift);
    drawShortBar(146, w, 56);
    drawShortBar(146, w, 90);

    // Glossy blue right-pointing chevron pushing rightward
    const ax0 = 16 + Math.round(18 * push);
    const ay0 = 55;
    for (let j = 0; j < ah; j++) {
      for (let i = 0; i < aw; i++) {
        const col = arrowBuf[j * aw + i];
        if (col) data[(ay0 + j) * size + (ax0 + i)] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return indent_hi;
},
function(){
const tableview_hi = (() => {
  // 表形式　12fps・54コマ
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
    outD: hex("#171530"), outM: hex("#2d3159"),
    f0: hex("#323861"), f1: hex("#506094"), f2: hex("#7e96c7"), f3: hex("#b8d2f2"), f4: hex("#ebf6ff"),
    h0: hex("#0e2569"), h1: hex("#1148ab"), h2: hex("#1478e6"), h3: hex("#2caef7"), h4: hex("#76e0ff"), h5: hex("#d4f7ff"), w: hex("#ffffff"),
    c0: hex("#9eb6db"), c1: hex("#c7daf2"), c2: hex("#e4effc"), c3: hex("#f5faff"),
    g0: hex("#064732"), g1: hex("#088558"), g2: hex("#1ac97a"), g3: hex("#6effb0"), g4: hex("#ccffe0")
  };
  const headerR = [P.h0, P.h1, P.h2, P.h3, P.h4, P.h5, P.w];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function rrectSDF(x, y, hx, hy, r) {
    const qx = Math.max(Math.abs(x) - (hx - r), 0);
    const qy = Math.max(Math.abs(y) - (hy - r), 0);
    return Math.hypot(qx, qy) + Math.min(Math.max(Math.abs(x) - (hx - r), Math.abs(y) - (hy - r)), 0) - r;
  }

  // Table layout: 3 columns x 3 white data rows below sleek glossy blue header row
  const tx0 = 19, ty0 = 26, tw = 126, th = 112;
  const cx = tx0 + tw / 2, cy = ty0 + th / 2;
  const innerX = tx0 + 6, innerW = tw - 12; // 114px -> 38px x 3 cols
  const headerY = ty0 + 6, headerH = 26;
  const gridY = headerY + headerH, gridH = 74; // ~24px x 3 rows
  const colW = 38, rowH = 24;

  const baseBuf = new Uint32Array(size * size);

  for (let y = ty0 - 4; y < ty0 + th + 4; y++) {
    for (let x = tx0 - 4; x < tx0 + tw + 4; x++) {
      const d = rrectSDF(x - cx, y - cy, tw / 2, th / 2, 10);
      if (d > 2.2) continue;
      if (d > 0) { baseBuf[y * size + x] = P.outD; continue; }

      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
      const inInner = x >= innerX && x < innerX + innerW && y >= headerY && y < gridY + rowH * 3;

      if (!inInner) {
        // Sleek brushed metallic bezel frame
        const u = (x - tx0) / tw, v = (y - ty0) / th;
        let col;
        if (y < ty0 + 4) col = P.f4;
        else if (x < tx0 + 4) col = P.f3;
        else if (y > ty0 + th - 5) col = P.f0;
        else if (x > tx0 + tw - 5) col = P.f1;
        else col = u + v < 1.0 ? P.f2 : P.f1;
        baseBuf[y * size + x] = col;
      } else if (y < gridY) {
        // Glossy blue table header row with subtle column divider seams
        const lx = x - innerX;
        const ly = y - headerY;
        const v = ly / headerH;
        const u = lx / innerW;
        let val = 0.72 - v * 0.44 - u * 0.14 + dither;
        if (ly < 4) val += 0.24;
        if (ly > headerH - 4) val -= 0.22;
        if (ly > 5 && ly < 11 && lx > 6 && lx < 36) val += 0.28;
        let col = headerR[clamp(Math.floor(val * (headerR.length - 1)), 0, headerR.length - 1)];
        if ((lx === colW || lx === colW * 2) && ly > 4 && ly < headerH - 4) col = P.h1;
        baseBuf[y * size + x] = col;
      } else {
        // Clean white gridded spreadsheet cells with subtle row zebra & beveled inner gridlines
        const lx = x - innerX;
        const ly = y - gridY;
        const row = Math.floor(ly / rowH);
        const cxCell = lx % colW;
        const cyCell = ly % rowH;
        if (cxCell === 0 || cxCell === 1 || cyCell === 0 || cyCell === 1) {
          baseBuf[y * size + x] = P.c0;
        } else if (cyCell === 2) {
          baseBuf[y * size + x] = P.w;
        } else if (cyCell >= rowH - 2) {
          baseBuf[y * size + x] = P.c1;
        } else if (row === 1) {
          baseBuf[y * size + x] = cyCell < 10 ? P.c3 : P.c2;
        } else {
          baseBuf[y * size + x] = cyCell < 13 ? P.w : P.c3;
        }
      }
    }
  }

  return function(frame = 0) {
    data.set(baseBuf);
    const t = frame % 54;
    // Snake across all 9 cells in 6-frame intervals (matching tableview_16bit!)
    const index = Math.floor(t / 6);
    const i = index % 3, j = Math.floor(index / 3);
    const colIdx = j === 1 ? 2 - i : i;
    const fx = innerX + colIdx * colW;
    const fy = gridY + j * rowH;
    const fw = colW + 2, fh = rowH + 2;

    // Bright glowing emerald selection frame around active cell
    for (let y = fy - 2; y < fy + fh + 2; y++) {
      for (let x = fx - 2; x < fx + fw + 2; x++) {
        const edge = Math.min(x - (fx - 2), (fx + fw + 1) - x, y - (fy - 2), (fy + fh + 1) - y);
        if (edge <= 5) {
          if (edge <= 1) data[y * size + x] = P.g0;
          else if (edge <= 3) data[y * size + x] = (x + y < fx + fy + fw / 2 + fh / 2) ? P.g2 : P.g1;
          else data[y * size + x] = P.g3;
        } else if (edge <= 7) {
          // Soft pale mint inner glow
          data[y * size + x] = P.g4;
        }
      }
    }
    // Crisp specular pulse blink along top of selected cell
    if ((t % 6) < 3) {
      for (let x = fx + 4; x < fx + 18; x++) {
        data[(fy + 3) * size + x] = P.w;
        data[(fy + 4) * size + x] = P.g4;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tableview_hi;
}
]);
