window.pixelBatch("2431-hi",[
function(){
const goldslime_hi = (() => {
  // 黄金スライム　12fps・48コマ
  const S = 160, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 12) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_GOLD = mkRamp(["#4f270e", "#7d4214", "#b86b18", "#e69c22", "#ffd045", "#ffe985", "#fff9c2", "#ffffff"], 12);
  const OUT_D = hex("#382012"), OUT_M = hex("#6e3b14");
  const EYE_D = hex("#331a0d"), EYE_W = hex("#ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const hop = Math.max(0, Math.sin(a * 2));
    const sx = 1.0 + Math.cos(a * 2) * 0.08 - hop * 0.06;
    const sy = 1.0 - Math.cos(a * 2) * 0.08 + hop * 0.10;
    const cx = 80, baseY = Math.round(132 - hop * 14);
    const rx = 56 * sx, ry = 44 * sy;
    const cy = baseY - ry;
    const gleamX = cx - 44 + ((t / N) * 108);

    const occ = new Uint8Array(S * S);
    const col = new Uint32Array(S * S);

    for (let y = 16; y <= Math.min(S - 4, baseY + 4); y++) {
      for (let x = 12; x < S - 12; x++) {
        const dx = x - cx, dy = y - cy;
        const dropPeak = y < cy ? Math.pow(Math.max(0, 1 - Math.abs(dx) / (rx * 0.36)), 1.6) * 15 * sy : 0;
        const bodyR = Math.hypot(dx / rx, ((dy > 0 ? dy * 1.18 : dy) + dropPeak * 0.25) / ry);
        const inPeak = y < cy - ry * 0.5 && y > cy - ry - 14 * sy && Math.abs(dx) < (y - (cy - ry - 14 * sy)) * 0.72;
        if (bodyR > 1.0 && !inPeak) continue;

        const idx = y * S + x;
        occ[idx] = 1;
        const ny = dy / ry, nx = dx / rx;
        let v = 0.52 - ny * 0.42 - Math.abs(ny - 0.18) * 0.20 - nx * 0.10;
        if (ny > 0.18 && ny < 0.38) v -= 0.22;
        if (ny >= 0.38 && ny < 0.72) v += 0.24;
        const gleamDist = Math.abs((x - gleamX) - (y - cy) * 0.5);
        if (gleamDist < 6.5) v = gleamDist < 3.0 ? 1.0 : Math.max(v, 0.88);
        if (Math.hypot((dx + 22) / 14, (dy + 17) / 7) < 1.0 && dx < 0) v = 1.0;
        const dit = BAYER[y & 3][x & 3] / 16;
        col[idx] = R_GOLD[clamp((v * 11 + (dit - 0.5) * 0.38) | 0, 0, 11)];
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) data[i] = y > cy ? OUT_D : OUT_M;
      }
    }
    // Orbiting bright white sparkle glints!
    for (let k = 0; k < 3; k++) {
      const ang = a + (k * Math.PI * 2) / 3;
      const sxp = Math.round(cx + Math.cos(ang) * 58);
      const syp = Math.round(cy + Math.sin(ang) * 34);
      const big = ((t + k * 8) % 16) < 7 ? 5 : 2;
      for (let d = -big; d <= big; d++) {
        if (sxp + d >= 0 && sxp + d < S && syp >= 0 && syp < S) data[syp * S + sxp + d] = EYE_W;
        if (syp + d >= 0 && syp + d < S && sxp >= 0 && sxp < S) data[(syp + d) * S + sxp] = EYE_W;
      }
    }
    // Glossy dark-amber eyes facing right
    const ey = Math.round(cy + 8 * sy);
    for (const [ex, w] of [[cx + 12, 5.8], [cx + 30, 5.0]]) {
      for (let j = -8; j <= 8; j++) for (let i = -6; i <= 6; i++) {
        if (Math.hypot(i / w, j / 7.8) <= 1.0) {
          const tx = Math.round(ex + i), ty = ey + j;
          if (tx >= 0 && tx < S && ty >= 0 && ty < S) data[ty * S + tx] = Math.hypot(i + 1.5, j + 2.5) < 2.2 ? EYE_W : EYE_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return goldslime_hi;
},
function(){
const mimicbox_hi = (() => {
  // ミミック　12fps・48コマ
  const S = 160, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 9) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_WOOD = mkRamp(["#2e1612", "#4d2419", "#824024", "#b86335", "#e39154", "#f5ba84"], 9);
  const R_IRON = mkRamp(["#232738", "#3e4459", "#6c7591", "#a6b0cc", "#dbe2f2", "#fffef7"], 8);
  const R_TONG = mkRamp(["#3d0f20", "#75172c", "#bd243d", "#e84858", "#ff8a8f"], 8);
  const R_TOOTH = mkRamp(["#8c8999", "#ccc8d9", "#fffef7"], 5);
  const OUT_D = hex("#21131d"), OUT_M = hex("#452119"), MAW = hex("#1a0d1c");
  const EYE_Y = hex("#ffd833"), EYE_W = hex("#fffef0");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };
  function rectOut(x0, y0, w, h, fillFn) {
    for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) {
      const tx = x0 + i, ty = y0 + j;
      if (tx < 0 || tx >= S || ty < 0 || ty >= S) continue;
      if (i === -1 || i === w || j === -1 || j === h) data[ty * S + tx] = OUT_D;
      else data[ty * S + tx] = fillFn(i, j, w, h);
    }
  }
  function tri(x0, y0, x1, y1, x2, y2, c) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1, x2)));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1, y2)));
    const sgn = (ax, ay, bx, by, cx, cy) => (ax - cx) * (by - cy) - (bx - cx) * (ay - cy);
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const d1 = sgn(x, y, x0, y0, x1, y1), d2 = sgn(x, y, x1, y1, x2, y2), d3 = sgn(x, y, x2, y2, x0, y0);
      if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) data[y * S + x] = c;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const chomp = 0.5 + 0.5 * Math.sin(a * 4);
    const lidLift = Math.round(chomp * 24);
    const boxX = 24, boxY = 88, boxW = 104, boxH = 48;

    // Dark gaping interior maw cavity between lid and chest box
    const mawTop = Math.round(70 - lidLift);
    for (let y = mawTop; y <= boxY + 6; y++) {
      for (let x = boxX + 4; x < boxX + boxW - 4; x++) {
        if (x === boxX + 4 || x === boxX + boxW - 5 || y === mawTop) plot(x, y, OUT_D);
        else plot(x, y, MAW);
      }
    }
    // Glowing fierce ambush yellow eyes peering from deep inside maw!
    if (lidLift > 6) {
      const ey = Math.round((mawTop + boxY) * 0.5 - 2);
      for (const ex of [boxX + 40, boxX + 74]) {
        for (let j = -5; j <= 5; j++) for (let i = -7; i <= 7; i++) {
          if (Math.hypot(i / 6.5, j / 4.8) <= 1) plot(ex + i, ey + j, i === 2 && j === -1 ? EYE_W : (i === 1 ? OUT_D : EYE_Y));
        }
      }
    }
    // Sharp white upper fangs hanging down from hinged lid!
    const lidBot = Math.round(74 - lidLift);
    for (let i = 0; i < 6; i++) {
      const fx = boxX + 12 + i * 14;
      tri(fx - 1, lidBot, fx + 11, lidBot, fx + 5, lidBot + 15, OUT_D);
      tri(fx + 1, lidBot, fx + 9, lidBot, fx + 5, lidBot + 12, R_TOOTH[2]);
    }
    // Hinged curved treasure chest lid with wood planks & iron rivet bands!
    const lidH = 34, lidTop = lidBot - lidH;
    rectOut(boxX - 2, lidTop, boxW + 4, lidH, (i, j, w, h) => {
      if (i < 12 || i >= w - 12 || (i > w * 0.44 && i < w * 0.56) || j < 5 || j >= h - 4) {
        const rivet = ((j === 10 || j === h - 9) && (i === 6 || i === w - 7 || i === Math.round(w * 0.5)));
        if (rivet) return R_IRON[7];
        return R_IRON[clamp(((1 - j / h) * 5 + 1.5) | 0, 1, 6)];
      }
      const plank = (j % 11 === 0) ? -1.4 : ((j % 11 < 3) ? 0.6 : 0);
      const grain = (Math.sin((i * 0.15 + j * 0.4)) * 0.4);
      const v = clamp(((1 - j / h) * 0.65 + 0.25) * 8 + plank + grain, 1, 8);
      return R_WOOD[v | 0];
    });
    // Lower sharp ivory fangs rising up from chest rim!
    for (let i = 0; i < 6; i++) {
      const fx = boxX + 10 + i * 15;
      tri(fx - 1, boxY + 2, fx + 11, boxY + 2, fx + 5, boxY - 14, OUT_D);
      tri(fx + 1, boxY + 2, fx + 9, boxY + 2, fx + 5, boxY - 11, R_TOOTH[2]);
    }
    // Lower wooden chest box + heavy iron straps & keyhole lock plate!
    rectOut(boxX, boxY, boxW, boxH, (i, j, w, h) => {
      if (i < 12 || i >= w - 12 || (i > w * 0.43 && i < w * 0.57) || j >= h - 6 || j < 4) {
        // Keyhole lock center!
        const lx = w * 0.5, ly = 14;
        if (Math.hypot(i - lx, j - ly) < 3.6 || (Math.abs(i - lx) < 1.8 && j > ly && j < ly + 7)) return OUT_D;
        const rivet = ((j === 14 || j === h - 14) && (i === 6 || i === w - 7));
        if (rivet) return R_IRON[7];
        return R_IRON[clamp(((1 - j / h) * 4.5 + 1.5) | 0, 1, 6)];
      }
      const plank = (j % 14 === 0) ? -1.4 : ((j % 14 < 3) ? 0.5 : 0);
      const v = clamp(((1 - j / h) * 0.62 + 0.26) * 8 + plank + (BAYER[j & 3][i & 3] / 16 - 0.5) * 0.5, 1, 8);
      return R_WOOD[v | 0];
    });
    // Long curling glistening crimson tongue undulating out (seamless union outline!)
    const tWave = Math.sin(a * 2) * 8;
    const tOcc = new Uint8Array(S * S);
    const tCol = new Uint32Array(S * S);
    for (let s = 0; s <= 52; s++) {
      const u = s / 51;
      const tx = boxX + 58 + u * 52;
      const ty = boxY - 2 + Math.sin(u * Math.PI * 1.1) * 18 + u * (10 + tWave);
      const r = 7.8 * (1 - u * 0.50);
      const ri = Math.ceil(r);
      for (let j = -ri; j <= ri; j++) for (let i = -ri; i <= ri; i++) {
        if (Math.hypot(i, j) > r) continue;
        const px0 = Math.round(tx + i), py0 = Math.round(ty + j);
        if (px0 < 1 || px0 >= S - 1 || py0 < 1 || py0 >= S - 1) continue;
        tOcc[py0 * S + px0] = 1;
        tCol[py0 * S + px0] = (j < -r * 0.35 && Math.abs(i) < r * 0.45) ? R_TONG[6] : (j > r * 0.3 ? R_TONG[2] : R_TONG[4]);
      }
    }
    for (let y = boxY - 12; y < S - 2; y++) for (let x = boxX + 46; x < S - 2; x++) {
      const i = y * S + x;
      if (tOcc[i]) data[i] = tCol[i];
      else if (tOcc[i - 1] || tOcc[i + 1] || tOcc[i - S] || tOcc[i + S]) data[i] = OUT_D;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mimicbox_hi;
},
function(){
const gazer_hi = (() => {
  // 浮遊魔眼　12fps・48コマ
  const S = 160, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 10) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_BODY = mkRamp(["#1a1026", "#381a59", "#612d94", "#8f4ec7", "#c48cf2"], 10);
  const R_RED = mkRamp(["#590b1d", "#8c112b", "#d9263e", "#ff6b72", "#ffb8b8"], 7);
  const R_SCLERA = mkRamp(["#9e9ab5", "#d4cfe6", "#f2effa", "#fffef7"], 6);
  const OUT_D = hex("#1a1026"), EYE_W = hex("#fffef7");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  const tOcc = new Uint8Array(S * S);
  const tCol = new Uint32Array(S * S);
  const tips = [];
  function drawTentacle(sx, sy, ang, len, wave) {
    const steps = 22;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const wv = Math.sin(u * 4.2 + wave) * (6.5 * u);
      const px = sx + Math.cos(ang) * len * u - Math.sin(ang) * wv;
      const py = sy + Math.sin(ang) * len * u + Math.cos(ang) * wv;
      const r = 6.2 * (1 - u * 0.50);
      const ri = Math.ceil(r);
      for (let j = -ri; j <= ri; j++) for (let i = -ri; i <= ri; i++) {
        if (Math.hypot(i, j) > r) continue;
        const tx = Math.round(px + i), ty = Math.round(py + j);
        if (tx < 1 || tx >= S - 1 || ty < 1 || ty >= S - 1) continue;
        tOcc[ty * S + tx] = 1;
        tCol[ty * S + tx] = i + j < -1 ? R_BODY[7] : (i + j > 2 ? R_BODY[3] : R_BODY[5]);
      }
      if (s === steps) tips.push([Math.round(px), Math.round(py)]);
    }
  }

  return function(frame = 0) {
    data.fill(0); tOcc.fill(0); tCol.fill(0); tips.length = 0;
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const cx = 80, cy = Math.round(80 + Math.sin(a) * 5.0);
    const blink = t >= 34 && t <= 38;

    // 6 seamless undulating purple eyestalk tentacles radiating organically!
    const angles = [-2.55, -1.78, -0.92, 0.95, 1.85, 2.55];
    for (let k = 0; k < 6; k++) {
      const ang = angles[k];
      drawTentacle(cx + Math.cos(ang) * 28, cy + Math.sin(ang) * 26, ang, 32, a * 2 + k * 1.15);
    }
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tOcc[i]) data[i] = tCol[i];
        else if (tOcc[i - 1] || tOcc[i + 1] || tOcc[i - S] || tOcc[i + S]) data[i] = OUT_D;
      }
    }
    for (const [ex, ey] of tips) {
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
        const d = Math.hypot(i, j);
        if (d <= 3.6) plot(ex + i, ey + j, d > 2.6 ? OUT_D : (d < 1.5 ? R_RED[3] : EYE_W));
      }
    }
    // Giant fleshy purple sphere orb
    const R = 36;
    for (let j = -R - 1; j <= R + 1; j++) for (let i = -R - 1; i <= R + 1; i++) {
      const d = Math.hypot(i, j);
      if (d > R + 1.0) continue;
      if (d > R - 0.1) { plot(cx + i, cy + j, OUT_D); continue; }
      const light = clamp((-i * 0.45 - j * 0.58) / R + 0.56, 0, 1);
      const dit = BAYER[(cy + j) & 3][(cx + i) & 3] / 16;
      plot(cx + i, cy + j, R_BODY[clamp((light * 9 + (dit - 0.5) * 0.4) | 0, 0, 9)]);
    }
    // Huge central bloodshot eye facing slightly right!
    const ex = cx + 8, ey = cy;
    const erx = 21, ery = 18;
    for (let j = -ery - 2; j <= ery + 2; j++) for (let i = -erx - 2; i <= erx + 2; i++) {
      const d = Math.hypot(i / erx, j / ery);
      if (d > 1.12) continue;
      if (d > 0.95) { plot(ex + i, ey + j, OUT_D); continue; }
      if (blink) {
        plot(ex + i, ey + j, Math.abs(j) < 1.6 ? OUT_D : R_BODY[4]);
      } else {
        const iris = Math.hypot((i - 2) / 10.5, j / 10.5);
        const pupil = Math.hypot((i - 2) / 3.2, j / 7.5);
        if (pupil <= 1.0) plot(ex + i, ey + j, OUT_D);
        else if (iris <= 1.0) plot(ex + i, ey + j, R_RED[clamp(((1 - iris * 0.65) * 6) | 0, 0, 6)]);
        else {
          // Subtle red sclera veins
          const vein = (Math.abs(j - Math.sin(i * 0.4) * 3) < 0.7 && Math.abs(i) > 12);
          plot(ex + i, ey + j, vein ? R_RED[3] : R_SCLERA[clamp(((1 - d * 0.4) * 5) | 0, 0, 5)]);
        }
        // Wet glossy specular highlight dot
        if (Math.hypot(i + 5, j + 6) < 3.6) plot(ex + i, ey + j, EYE_W);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gazer_hi;
},
function(){
const wraith_hi = (() => {
  // レイス　12fps・48コマ
  const S = 160, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 9) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_CLOAK = mkRamp(["#0e0e18", "#1f2230", "#363b52", "#565d7a", "#7f88ab", "#adb6d4"], 9);
  const OUT_D = hex("#0a0a12"), OUT_M = hex("#262b3d");
  const EYE_0 = hex("#185cd4"), EYE_1 = hex("#40b4ff"), EYE_2 = hex("#a8f2ff"), EYE_3 = hex("#ffffff");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const ell = (px, py, cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  };
  function polySDF(px, py, pts) {
    let inside = false, minD2 = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
      if (((by > py) !== (ay > py)) && (px < (ax - bx) * (py - by) / (ay - by + 1e-9) + bx)) inside = !inside;
      const vx = bx - ax, vy = by - ay, t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
      const dx = px - (ax + vx * t), dy = py - (ay + vy * t), d2 = dx * dx + dy * dy;
      if (d2 < minD2) minD2 = d2;
    }
    return (inside ? -1 : 1) * Math.sqrt(minD2);
  }
  const shade = (r, v, d) => r[clamp((v * (r.length - 1) + (d - 0.5) * 0.28) | 0, 0, r.length - 1)];

  function renderPart(x0, y0, x1, y1, sdf, shadeFn) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 14, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw, BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) out[idx] = (y0 + j) < 70 ? OUT_M : OUT_D;
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Sweeping ghostly hooded robe with jagged smoke-shredded hem!
  const robePts = [
    [40, 48], [62, 22], [92, 22], [108, 44], [106, 86], [96, 118],
    [88, 108], [76, 134], [64, 114], [52, 138], [40, 116], [28, 132], [26, 98]
  ];
  const spRobe = renderPart(20, 18, 116, 144, (x, y) => polySDF(x, y, robePts),
    (x, y, d, diff, dit) => {
      // Deep hollow void under pointed cowl
      if (ell(x, y, 92, 52, 14.5, 16.5, 0.1) < 0) return OUT_D;
      const fold = Math.sin((x - 68) * 0.24 + y * 0.04) * 0.20;
      return shade(R_CLOAK, 0.22 + diff * 0.68 + fold - (y > 106 ? 0.18 : 0), dit);
    });

  // Reaching skeletal/wispy phantom sleeve & claw fingers
  const spArm = renderPart(84, 58, 140, 96, (x, y) => smin(polySDF(x, y, [[90, 64], [116, 70], [116, 88], [90, 82]]), ell(x, y, 122, 75, 7.2, 5.2, -0.2), 1.6),
    (x, y, d, diff, dit) => shade(R_CLOAK, (x > 114 ? 0.56 : 0.26) + diff * 0.58, dit));

  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const bob = Math.round(Math.sin(a) * 5.0);
    const wave = Math.sin(a * 2);

    const { x0, y0, w, h, px } = spRobe;
    for (let j = 0; j < h; j++) {
      const ty = y0 + j + bob; if (ty < 0 || ty >= S) continue;
      const shift = Math.round(Math.pow(Math.max(0, (j - 46) / 68), 1.5) * wave * 6.5);
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) {
        const c = px[srow + i]; if (!c) continue;
        // Smoke fade perforation at very bottom tips (100% opaque Bayer!)
        if (j > 96 && ((i + j) & 1) && (j > 106 || ((i + t) & 3) === 0)) continue;
        const tx = x0 + i + shift; if (tx >= 0 && tx < S) data[drow + tx] = c;
      }
    }
    // Reaching sleeve + wispy outstretched fingers
    for (let j = 0; j < spArm.h; j++) {
      const ty = spArm.y0 + j + bob; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * spArm.w;
      for (let i = 0; i < spArm.w; i++) {
        const c = spArm.px[srow + i]; if (!c) continue;
        const tx = spArm.x0 + i; if (tx >= 0 && tx < S) data[drow + tx] = c;
      }
    }
    for (let f = 0; f < 3; f++) {
      for (let k = 0; k < 10; k++) plot(124 + k, 71 + f * 4 + bob + Math.round(k * 0.25), k > 6 ? R_CLOAK[6] : R_CLOAK[8]);
    }
    // Twin piercing glowing cyan eyes inside pitch-black hood void!
    const ey = 51 + bob;
    for (const ex of [86, 98]) {
      for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) {
        const d = Math.hypot(i / 3.8, j / 2.4);
        if (d <= 1.2) plot(ex + i, ey + j, d < 0.42 ? EYE_3 : (d < 0.72 ? EYE_2 : (d < 0.98 ? EYE_1 : EYE_0)));
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wraith_hi;
},
function(){
const banshee_hi = (() => {
  // バンシー　12fps・48コマ
  const S = 160, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 9) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_GOWN = mkRamp(["#3e4d73", "#5a6d9c", "#8ea6d9", "#c2d8f7", "#ebf5ff"], 9);
  const R_HAIR = mkRamp(["#526085", "#7c8cb5", "#b8c8e8", "#e3ecfc", "#ffffff"], 8);
  const OUT_D = hex("#181a2e"), OUT_M = hex("#3b4970");
  const VOID = hex("#191c33"), VOID_M = hex("#2e385e");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const cap = (px, py, ax, ay, bx, by, r0, r1) => {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  };
  const ell = (px, py, cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  };
  function polySDF(px, py, pts) {
    let inside = false, minD2 = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
      if (((by > py) !== (ay > py)) && (px < (ax - bx) * (py - by) / (ay - by + 1e-9) + bx)) inside = !inside;
      const vx = bx - ax, vy = by - ay, t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
      const dx = px - (ax + vx * t), dy = py - (ay + vy * t), d2 = dx * dx + dy * dy;
      if (d2 < minD2) minD2 = d2;
    }
    return (inside ? -1 : 1) * Math.sqrt(minD2);
  }
  const shade = (r, v, d) => r[clamp((v * (r.length - 1) + (d - 0.5) * 0.28) | 0, 0, r.length - 1)];

  function renderPart(x0, y0, x1, y1, sdf, shadeFn) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 13, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw, BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) out[idx] = (y0 + j) < 76 ? OUT_M : OUT_D;
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Wild floating silver-white hair billowing behind her head!
  const hairPts = [[84, 30], [54, 18], [32, 34], [24, 58], [34, 52], [22, 76], [42, 74], [38, 92], [68, 76], [88, 52]];
  const spHair = renderPart(18, 14, 96, 98, (x, y) => polySDF(x, y, hairPts),
    (x, y, d, diff, dit) => shade(R_HAIR, 0.28 + diff * 0.68 + Math.sin((y - x * 0.3) * 0.48) * 0.14, dit));

  // Ethereal trailing tattered pale-blue gown
  const gownPts = [[74, 62], [96, 62], [102, 102], [90, 134], [76, 118], [62, 138], [50, 120], [36, 132], [44, 98], [62, 74]];
  const spGown = renderPart(30, 56, 110, 144, (x, y) => polySDF(x, y, gownPts),
    (x, y, d, diff, dit) => shade(R_GOWN, 0.28 + diff * 0.68 + Math.sin((x - 74) * 0.24) * 0.16, dit));

  // Reaching slender ghostly arm
  const spArm = renderPart(88, 60, 138, 86, (x, y) => smin(cap(x, y, 94, 68, 118, 74, 5.2, 4.0), cap(x, y, 118, 74, 130, 68, 3.8, 2.8), 1.4),
    (x, y, d, diff, dit) => shade(R_GOWN, 0.42 + diff * 0.56, dit));

  // Pale ghostly head & floating bangs
  const spHead = renderPart(70, 26, 112, 66, (x, y) => {
    const cr = ell(x, y, 90, 46, 14.5, 14.5, 0.1);
    const bangs = polySDF(x, y, [[75, 42], [79, 28], [98, 29], [105, 40], [96, 37], [86, 40]]);
    return Math.min(cr, bangs);
  }, (x, y, d, diff, dit) => (y < 38 ? shade(R_HAIR, 0.36 + diff * 0.62, dit) : shade(R_GOWN, 0.48 + diff * 0.50, dit)));

  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const bob = Math.round(Math.sin(a) * 5.0);
    const wave = Math.sin(a * 2);
    const wail = 0.5 + 0.5 * Math.sin(a * 2);

    // Waving billowing hair
    for (let j = 0; j < spHair.h; j++) {
      const ty = spHair.y0 + j + bob; if (ty < 0 || ty >= S) continue;
      const shift = Math.round(Math.sin(a * 2 + j * 0.08) * 3.5);
      const drow = ty * S, srow = j * spHair.w;
      for (let i = 0; i < spHair.w; i++) { const c = spHair.px[srow + i]; if (!c) continue; const tx = spHair.x0 + i + shift; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
    // Waving ethereal gown hem
    for (let j = 0; j < spGown.h; j++) {
      const ty = spGown.y0 + j + bob; if (ty < 0 || ty >= S) continue;
      const shift = Math.round(Math.pow(Math.max(0, (j - 24) / 56), 1.5) * wave * 5.5);
      const drow = ty * S, srow = j * spGown.w;
      for (let i = 0; i < spGown.w; i++) {
        const c = spGown.px[srow + i]; if (!c) continue;
        if (j > 62 && ((i + j) & 1) && (j > 70 || ((i + t) & 3) === 0)) continue;
        const tx = spGown.x0 + i + shift; if (tx >= 0 && tx < S) data[drow + tx] = c;
      }
    }
    for (const sp of [spArm, spHead]) {
      for (let j = 0; j < sp.h; j++) {
        const ty = sp.y0 + j + bob; if (ty < 0 || ty >= S) continue;
        const drow = ty * S, srow = j * sp.w;
        for (let i = 0; i < sp.w; i++) { const c = sp.px[srow + i]; if (!c) continue; const tx = sp.x0 + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
      }
    }
    // Hollow dark eyes & wailing opening mouth!
    const ey = 45 + bob;
    for (const [ex, rx] of [[97, 3.2], [85, 2.8]]) {
      for (let j = -4; j <= 4; j++) for (let i = -3; i <= 3; i++) {
        if (Math.hypot(i / rx, j / 4.2) <= 1.0) plot(ex + i, ey + j, VOID);
      }
    }
    const mh = 2.0 + wail * 4.5;
    for (let j = -Math.ceil(mh); j <= Math.ceil(mh); j++) for (let i = -4; i <= 4; i++) {
      if (Math.hypot(i / 4.0, j / mh) <= 1.0) plot(95 + i, 54 + bob + j, Math.abs(j) < mh * 0.55 ? VOID : VOID_M);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return banshee_hi;
},
function(){
const ghoul_hi = (() => {
  // グール　12fps・48コマ
  const S = 160, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 9) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_SKIN = mkRamp(["#222924", "#3e4a41", "#5f705e", "#86997d", "#b5c7a7"], 9);
  const R_RAG = mkRamp(["#241918", "#3d2d29", "#664a3e", "#946e59"], 7);
  const OUT_D = hex("#181c1a"), OUT_M = hex("#323d34"), OUT_L = hex("#586958");
  const EYE_R = hex("#f03242"), EYE_H = hex("#ff8080"), BONE = hex("#d4d2c7");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const cap = (px, py, ax, ay, bx, by, r0, r1) => {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  };
  const ell = (px, py, cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  };
  const shade = (r, v, d) => r[clamp((v * (r.length - 1) + (d - 0.5) * 0.28) | 0, 0, r.length - 1)];

  function renderPart(x0, y0, x1, y1, sdf, shadeFn) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 13, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw, BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        const bot = occ[idx - w] && !occ[idx + w], top = occ[idx + w] && !occ[idx - w];
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 76 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Far long clawed arm reaching forward
  const spFarArm = renderPart(84, 54, 144, 118, (x, y) => {
    const u = cap(x, y, 96, 62, 112, 82, 5.4, 4.4);
    const f = cap(x, y, 112, 82, 126, 98, 4.4, 3.6);
    const c1 = cap(x, y, 126, 98, 138, 102, 2.2, 0.7);
    const c2 = cap(x, y, 126, 100, 136, 108, 2.2, 0.7);
    return Math.min(smin(u, f, 1.8), c1, c2);
  }, (x, y, d, diff, dit) => x > 128 ? BONE : shade(R_SKIN, 0.14 + diff * 0.56, dit));

  // Gaunt crouched legs
  const spLegs = renderPart(46, 92, 106, 148, (x, y) => {
    const l1 = smin(cap(x, y, 60, 100, 52, 120, 7.6, 5.2), smin(cap(x, y, 52, 120, 58, 138, 5.0, 4.0), ell(x, y, 62, 142, 8.8, 4.2, 0.06), 1.2), 2.0);
    const l2 = smin(cap(x, y, 78, 100, 82, 120, 7.2, 4.8), smin(cap(x, y, 82, 120, 86, 138, 4.6, 3.8), ell(x, y, 92, 142, 8.8, 4.2, 0.06), 1.2), 2.0);
    return Math.min(l1, l2);
  }, (x, y, d, diff, dit) => shade(R_SKIN, 0.20 + diff * 0.64, dit));

  // Hunched gaunt torso with visible rib creases & tattered loincloth rag
  const spTorso = renderPart(44, 48, 106, 118, (x, y) => {
    const ch = ell(x, y, 74, 68, 18.0, 16.5, -0.35);
    const waist = ell(x, y, 66, 90, 13.0, 12.0, 0.1);
    const rag = ell(x, y, 68, 104, 17.5, 11.0, 0.05);
    return smin(smin(ch, waist, 5.0), rag, 2.2);
  }, (x, y, d, diff, dit) => {
    if (y > 92) return shade(R_RAG, 0.24 + diff * 0.64 + Math.sin(x * 0.6) * 0.14, dit);
    if (y > 68 && y < 86 && x > 68 && x < 88 && Math.abs((y - 68) % 5.5) < 1.2) return OUT_D; // visible ribs!
    return shade(R_SKIN, 0.24 + diff * 0.66, dit);
  });

  // Gaunt skull-like forward-craning ghoul head + hair tufts + grinning fangs
  const spHead = renderPart(66, 26, 124, 72, (x, y) => {
    const cr = ell(x, y, 92, 48, 15.8, 13.8, 0.16);
    const jaw = ell(x, y, 100, 58, 10.6, 6.2, 0.1);
    const t1 = cap(x, y, 82, 39, 72, 29, 3.8, 0.8);
    const t2 = cap(x, y, 90, 36, 86, 25, 3.4, 0.8);
    return Math.min(smin(cr, jaw, 2.2), t1, t2);
  }, (x, y, d, diff, dit) => {
    if (y < 38 && x < 92) return shade(R_RAG, 0.24 + diff * 0.60, dit);
    if (y > 54.5 && y < 58.5 && x > 92 && x < 110) {
      if ((x | 0) % 4 === 0) return BONE;
      return OUT_D;
    }
    return shade(R_SKIN, 0.26 + diff * 0.66, dit);
  });

  // Near long clawed swaying arm
  const spNearArm = renderPart(38, 56, 120, 126, (x, y) => {
    const u = cap(x, y, 60, 68, 52, 92, 7.6, 5.8);
    const f = cap(x, y, 52, 92, 76, 104, 5.8, 4.6);
    const c1 = cap(x, y, 76, 104, 92, 108, 2.5, 0.7);
    const c2 = cap(x, y, 76, 106, 89, 114, 2.4, 0.7);
    return Math.min(smin(u, f, 2.0), c1, c2);
  }, (x, y, d, diff, dit) => x > 80 ? BONE : shade(R_SKIN, 0.26 + diff * 0.68, dit));

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = bx + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
  }
  function blitRot(sp, px0, py0, ang, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - px0, cy = y0 + h * 0.5 - py0, r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(px0 + co * cx - si * cy + dx), my = Math.round(py0 + si * cx + co * cy + dy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue; const dyP = ty - (py0 + dy);
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue; const dxP = tx - (px0 + dx);
        const sx = Math.round(co * dxP + si * dyP + px0 - x0), sy = Math.round(-si * dxP + co * dyP + py0 - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const sy = Math.round(Math.sin(a) * 2.5);
    const sw = Math.sin(a * 2) * 0.12;

    blit(spLegs, 0, 0);
    blitRot(spFarArm, 96, 62, -sw, 0, sy);
    blit(spTorso, 0, sy);
    blitRot(spHead, 92, 56, Math.sin(a) * 0.06, 0, sy);
    const ex = 99, ey = 46 + sy;
    for (let j = -1; j <= 1; j++) for (let i = -2; i <= 2; i++) plot(ex + i, ey + j, i === 0 ? EYE_H : EYE_R);
    blitRot(spNearArm, 60, 68, sw, 0, sy);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ghoul_hi;
},
function(){
const skeletonarcher_hi = (() => {
  // 骸骨弓兵　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 9) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_BONE = mkRamp(["#4f506b", "#7e8099", "#b5b8cc", "#e0e3f0", "#fffef7"], 9);
  const R_HOOD = mkRamp(["#152e22", "#234a31", "#387846", "#62b068", "#94d98c"], 8);
  const R_WOOD = mkRamp(["#301914", "#522c1b", "#874c2b", "#c27948"], 6);
  const R_STEEL = mkRamp(["#636d85", "#b0bac9", "#e8eef5"], 5);
  const OUT_D = hex("#1c1824"), OUT_M = hex("#38394f"), OUT_L = hex("#6b6d85");
  const EYE_R = hex("#ff4444"), FLETCH = hex("#e6424a");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const cap = (px, py, ax, ay, bx, by, r0, r1) => {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  };
  const ell = (px, py, cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  };
  function polySDF(px, py, pts) {
    let inside = false, minD2 = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
      if (((by > py) !== (ay > py)) && (px < (ax - bx) * (py - by) / (ay - by + 1e-9) + bx)) inside = !inside;
      const vx = bx - ax, vy = by - ay, t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
      const dx = px - (ax + vx * t), dy = py - (ay + vy * t), d2 = dx * dx + dy * dy;
      if (d2 < minD2) minD2 = d2;
    }
    return (inside ? -1 : 1) * Math.sqrt(minD2);
  }
  const shade = (r, v, d) => r[clamp((v * (r.length - 1) + (d - 0.5) * 0.28) | 0, 0, r.length - 1)];

  function renderPart(x0, y0, x1, y1, sdf, shadeFn) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 12, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw, BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        const bot = occ[idx - w] && !occ[idx + w], top = occ[idx + w] && !occ[idx - w];
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 76 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Tattered forest-green archer cloak
  const spCloak = renderPart(26, 46, 84, 130, (x, y) => polySDF(x, y, [[68, 52], [78, 60], [64, 118], [50, 124], [42, 112], [32, 118], [44, 80]]),
    (x, y, d, diff, dit) => shade(R_HOOD, 0.24 + diff * 0.66 + Math.sin((x - 52) * 0.3) * 0.14, dit));

  // Skeletal legs + pelvis + articulated knee joints
  const spLegs = renderPart(54, 88, 106, 152, (x, y) => {
    const pel = ell(x, y, 76, 98, 13.5, 8.2);
    const l1 = smin(cap(x, y, 68, 102, 64, 140, 4.4, 3.6), ell(x, y, 68, 144, 7.6, 4.0, 0.05), 1.2);
    const l2 = smin(cap(x, y, 84, 102, 88, 140, 4.2, 3.4), ell(x, y, 93, 144, 7.6, 4.0, 0.05), 1.2);
    return Math.min(pel, l1, l2);
  }, (x, y, d, diff, dit) => shade(R_BONE, 0.28 + diff * 0.68, dit));

  // Articulated ivory ribcage & spine
  const spRibs = renderPart(56, 52, 96, 96, (x, y) => {
    const cage = ell(x, y, 76, 70, 13.0, 14.5);
    const sp = cap(x, y, 74, 78, 74, 94, 4.2, 4.2);
    return Math.min(cage, sp);
  }, (x, y, d, diff, dit) => {
    if (y > 60 && y < 82 && Math.abs((y - 60) % 5.5) < 1.8 && x > 66 && x < 87) return OUT_D;
    return shade(R_BONE, 0.30 + diff * 0.68, dit);
  });

  // Far arm holding curved wooden bow
  const spFarArm = renderPart(78, 56, 126, 92, (x, y) => cap(x, y, 84, 66, 114, 72, 4.2, 3.4),
    (x, y, d, diff, dit) => shade(R_BONE, 0.22 + diff * 0.60, dit));

  // Curved wooden longbow
  const spBow = renderPart(98, 28, 134, 118, (x, y) => {
    const arc = Math.min(cap(x, y, 106, 36, 124, 72, 3.2, 3.6), cap(x, y, 124, 72, 106, 108, 3.6, 3.2));
    return arc;
  }, (x, y, d, diff, dit) => shade(R_WOOD, 0.28 + diff * 0.66, dit));

  // Hooded ivory skull head
  const spHead = renderPart(42, 16, 104, 62, (x, y) => {
    const cr = ell(x, y, 78, 38, 13.5, 12.2, 0.08);
    const jaw = ell(x, y, 82, 49, 9.6, 5.5, 0.04);
    const hood = polySDF(x, y, [[48, 42], [62, 22], [88, 22], [94, 32], [74, 30], [66, 46], [56, 52]]);
    return Math.min(smin(cr, jaw, 2.2), hood);
  }, (x, y, d, diff, dit) => {
    if (y < 30 || x < 67) return shade(R_HOOD, 0.28 + diff * 0.66, dit);
    if (Math.hypot((x - 84) / 3.8, (y - 38) / 3.4) < 1.0 || Math.hypot((x - 74) / 3.0, (y - 38) / 3.4) < 1.0) return OUT_D;
    if (y > 47 && y < 52 && x > 76 && x < 90 && (x | 0) % 3 === 0) return OUT_D;
    return shade(R_BONE, 0.30 + diff * 0.68, dit);
  });

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = bx + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
  }
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0;
    for (let i = 0; i <= n; i++) plot(Math.round(x0 + (x1 - x0) * i / (n || 1)), Math.round(y0 + (y1 - y0) * i / (n || 1)), c);
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const drawBack = Math.round((0.5 + 0.5 * Math.sin(a * 2)) * 9.0);
    const nod = Math.round(Math.sin(a) * 1.5);

    blit(spCloak, 0, nod);
    blit(spLegs, 0, 0);
    blit(spFarArm, 0, 0);
    blit(spRibs, 0, 0);
    // Taut bowstring pulling back with hand!
    const pullX = 92 - drawBack, pullY = 72;
    line(106, 37, pullX, pullY, R_BONE[3]);
    line(106, 107, pullX, pullY, R_BONE[3]);
    blit(spBow, 0, 0);
    // Near drawing bone arm & nocked fletched arrow!
    for (let s = 0; s <= 12; s++) {
      const bx = 70 + (pullX - 70) * (s / 12), by = 66 + (pullY - 66) * (s / 12);
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (Math.hypot(i, j) <= 3.3) plot(Math.round(bx + i), Math.round(by + j), Math.hypot(i, j) > 2.4 ? OUT_D : R_BONE[5]);
    }
    line(pullX, pullY, pullX + 46, pullY, R_WOOD[3]);
    line(pullX, pullY - 1, pullX + 46, pullY - 1, OUT_D);
    // Red arrow fletching feathers
    for (let k = 0; k < 8; k++) { plot(pullX + k, pullY - 3, FLETCH); plot(pullX + k, pullY + 2, FLETCH); }
    // Steel arrowhead
    for (let j = -4; j <= 4; j++) for (let i = 0; i <= 8 - Math.abs(j) * 2; i++) plot(pullX + 44 + i, pullY + j, R_STEEL[i > 4 ? 4 : 2]);
    blit(spHead, 0, nod);
    plot(84, 38 + nod, EYE_R); plot(85, 38 + nod, EYE_R);
    plot(74, 38 + nod, EYE_R);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return skeletonarcher_hi;
},
function(){
const skeletonknight_hi = (() => {
  // 骸骨騎士　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 9) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_BONE = mkRamp(["#52536b", "#828399", "#b8bad1", "#e2e4f0", "#fffef7"], 8);
  const R_STEEL = mkRamp(["#2f3242", "#525669", "#82879e", "#bac0d6", "#e6ebf7"], 9);
  const R_CAPE = mkRamp(["#380d18", "#5c1824", "#9e2636", "#d64552", "#f5767a"], 8);
  const R_RUST = mkRamp(["#422119", "#6e3a28", "#9e593b"], 5);
  const OUT_D = hex("#1c1622"), OUT_M = hex("#3a374c"), OUT_L = hex("#6c6f87");
  const EYE_R = hex("#ff2e42"), GOLD = hex("#ffdf5c");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const cap = (px, py, ax, ay, bx, by, r0, r1) => {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  };
  const ell = (px, py, cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  };
  function polySDF(px, py, pts) {
    let inside = false, minD2 = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
      if (((by > py) !== (ay > py)) && (px < (ax - bx) * (py - by) / (ay - by + 1e-9) + bx)) inside = !inside;
      const vx = bx - ax, vy = by - ay, t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
      const dx = px - (ax + vx * t), dy = py - (ay + vy * t), d2 = dx * dx + dy * dy;
      if (d2 < minD2) minD2 = d2;
    }
    return (inside ? -1 : 1) * Math.sqrt(minD2);
  }
  const shade = (r, v, d) => r[clamp((v * (r.length - 1) + (d - 0.5) * 0.28) | 0, 0, r.length - 1)];

  function renderPart(x0, y0, x1, y1, sdf, shadeFn) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 13, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw, BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        const bot = occ[idx - w] && !occ[idx + w], top = occ[idx + w] && !occ[idx - w];
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 76 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Torn crimson cape behind armor
  const spCape = renderPart(20, 48, 86, 134, (x, y) => polySDF(x, y, [[66, 52], [80, 58], [62, 122], [46, 130], [40, 114], [26, 124], [38, 84]]),
    (x, y, d, diff, dit) => shade(R_CAPE, 0.24 + diff * 0.68 + Math.sin((x - 48) * 0.28) * 0.14, dit));

  // Skeletal legs + heavy steel boots
  const spLegs = renderPart(52, 92, 112, 152, (x, y) => {
    const l1 = smin(cap(x, y, 66, 98, 64, 138, 6.2, 5.2), ell(x, y, 68, 143, 9.2, 4.6, 0.05), 1.4);
    const l2 = smin(cap(x, y, 88, 98, 92, 138, 5.8, 5.0), ell(x, y, 97, 143, 9.4, 4.6, 0.05), 1.4);
    return Math.min(l1, l2);
  }, (x, y, d, diff, dit) => y > 118 ? shade(R_STEEL, 0.26 + diff * 0.66, dit) : shade(R_BONE, 0.26 + diff * 0.66, dit));

  // Rusted iron breastplate + visible bone ribs belly gap
  const spTorso = renderPart(56, 50, 104, 100, (x, y) => ell(x, y, 79, 76, 16.5, 19.5),
    (x, y, d, diff, dit) => {
      if (y > 76 && y < 90 && x > 70 && x < 88) {
        return Math.abs((y - 76) % 5) < 1.8 ? OUT_D : shade(R_BONE, 0.34 + diff * 0.62, dit);
      }
      const rust = (Math.sin(x * 0.4 + y * 0.5) > 0.65);
      return shade(rust ? R_RUST : R_STEEL, 0.28 + diff * 0.66, dit);
    });

  // Round iron-rimmed shield with red heraldic cross on far arm!
  const spShield = renderPart(84, 62, 132, 118, (x, y) => ell(x, y, 108, 90, 18.0, 22.0, 0.08),
    (x, y, d, diff, dit) => {
      if (d > -4.8) return shade(R_STEEL, 0.36 + diff * 0.62, dit);
      if (Math.hypot(x - 108, y - 90) < 6.0) return shade(R_STEEL, 0.62 + diff * 0.34, dit);
      if (Math.abs(x - 108) < 3.2 || Math.abs(y - 90) < 3.2) return shade(R_STEEL, 0.48, dit);
      return shade(R_CAPE, 0.28 + diff * 0.64, dit);
    });

  // Skull head in rusted steel open-faced knight helm!
  const spHead = renderPart(58, 18, 104, 60, (x, y) => {
    const sk = ell(x, y, 80, 40, 12.8, 11.8, 0.08);
    const helm = polySDF(x, y, [[64, 42], [65, 24], [82, 20], [98, 28], [98, 36], [76, 33], [70, 46]]);
    return Math.min(sk, helm);
  }, (x, y, d, diff, dit) => {
    if (y < 32 || x < 72) return shade(Math.sin(x * 0.6 + y * 0.4) > 0.7 ? R_RUST : R_STEEL, 0.30 + diff * 0.66, dit);
    if (Math.hypot((x - 86) / 3.6, (y - 40) / 3.4) < 1.0 || Math.hypot((x - 76) / 2.8, (y - 40) / 3.2) < 1.0) return OUT_D;
    if (y > 47 && y < 51 && x > 78 && x < 90 && (x | 0) % 3 === 0) return OUT_D;
    return shade(R_BONE, 0.32 + diff * 0.66, dit);
  });

  // Broad iron sword held in near arm (pivots smoothly up & down!)
  const spSword = renderPart(46, 22, 134, 96, (x, y) => {
    const paul = ell(x, y, 59, 64, 11.2, 9.2, -0.2);
    const arm = cap(x, y, 58, 70, 62, 82, 5.2, 4.4);
    const blade = polySDF(x, y, [[62, 74], [116, 32], [126, 28], [122, 38], [68, 82]]);
    const guard = cap(x, y, 56, 68, 76, 88, 3.2, 3.2);
    return Math.min(smin(paul, arm, 2.0), blade, guard);
  }, (x, y, d, diff, dit) => {
    if (cap(x, y, 56, 68, 76, 88, 3.2, 3.2) < 0.8 && x > 54 && y > 66 && y < 90) return GOLD;
    if (x > 64 && y < 78) {
      const ridge = Math.abs((y - 76) + (x - 66) * 0.78) < 1.6 ? 0.30 : 0;
      return shade(R_STEEL, 0.36 + diff * 0.62 + ridge, dit);
    }
    return shade(R_STEEL, 0.28 + diff * 0.66, dit);
  });

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = bx + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
  }
  function blitRot(sp, px0, py0, ang, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - px0, cy = y0 + h * 0.5 - py0, r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(px0 + co * cx - si * cy + dx), my = Math.round(py0 + si * cx + co * cy + dy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue; const dyP = ty - (py0 + dy);
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue; const dxP = tx - (px0 + dx);
        const sx = Math.round(co * dxP + si * dyP + px0 - x0), sy = Math.round(-si * dxP + co * dyP + py0 - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const wave = Math.sin(a * 2);
    const raise = Math.sin(a) * 0.14;

    const { x0, y0, w, h, px } = spCape;
    for (let j = 0; j < h; j++) {
      const ty = y0 + j; if (ty < 0 || ty >= S) continue;
      const shift = Math.round(Math.pow(Math.max(0, (j - 24) / 62), 1.5) * wave * 4.5);
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = x0 + i + shift; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
    blit(spLegs, 0, 0);
    blit(spTorso, 0, 0);
    blit(spShield, 0, 0);
    blit(spHead, 0, 0);
    const pulse = Math.sin(a * 2) > 0.2 ? GOLD : EYE_R;
    plot(86, 40, EYE_R); plot(87, 40, pulse); plot(76, 40, EYE_R);
    blitRot(spSword, 60, 74, raise);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return skeletonknight_hi;
},
function(){
const goblinsentry_hi = (() => {
  // ゴブリン斥候　12fps・36コマ
  const S = 160, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 9) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_SKIN = mkRamp(["#183622", "#234d28", "#3c8538", "#68bd4d", "#a8e36d"], 9);
  const R_HOOD = mkRamp(["#291614", "#42261b", "#75462b", "#ab6d42"], 7);
  const R_WOOD = mkRamp(["#422918", "#7c502c", "#b57b46"], 5);
  const R_STEEL = mkRamp(["#4d5469", "#757c94", "#b8c0d4", "#ebf0f7"], 6);
  const OUT_D = hex("#1c1d1a"), OUT_M = hex("#2d3d24"), OUT_L = hex("#587a42");
  const EYE_Y = hex("#ffdd33"), EYE_W = hex("#fffef0");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const cap = (px, py, ax, ay, bx, by, r0, r1) => {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  };
  const ell = (px, py, cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  };
  function polySDF(px, py, pts) {
    let inside = false, minD2 = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
      if (((by > py) !== (ay > py)) && (px < (ax - bx) * (py - by) / (ay - by + 1e-9) + bx)) inside = !inside;
      const vx = bx - ax, vy = by - ay, t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
      const dx = px - (ax + vx * t), dy = py - (ay + vy * t), d2 = dx * dx + dy * dy;
      if (d2 < minD2) minD2 = d2;
    }
    return (inside ? -1 : 1) * Math.sqrt(minD2);
  }
  const shade = (r, v, d) => r[clamp((v * (r.length - 1) + (d - 0.5) * 0.28) | 0, 0, r.length - 1)];

  function renderPart(x0, y0, x1, y1, sdf, shadeFn) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 12, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw, BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        const bot = occ[idx - w] && !occ[idx + w], top = occ[idx + w] && !occ[idx - w];
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 76 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  const spLegs = renderPart(46, 98, 108, 148, (x, y) => {
    const l1 = smin(cap(x, y, 62, 106, 56, 124, 7.6, 5.4), smin(cap(x, y, 56, 124, 62, 138, 5.2, 4.2), ell(x, y, 66, 142, 8.6, 4.2, 0.05), 1.2), 2.0);
    const l2 = smin(cap(x, y, 82, 106, 86, 124, 7.4, 5.2), smin(cap(x, y, 86, 124, 88, 138, 5.0, 4.2), ell(x, y, 93, 142, 8.6, 4.2, 0.05), 1.2), 2.0);
    return Math.min(l1, l2);
  }, (x, y, d, diff, dit) => shade(R_SKIN, 0.24 + diff * 0.66, dit));

  const spTorso = renderPart(48, 66, 102, 118, (x, y) => smin(ell(x, y, 74, 86, 16.5, 16.0, 0.14), ell(x, y, 74, 104, 17.5, 11.0), 3.0),
    (x, y, d, diff, dit) => (y > 91 || (y > 70 && y < 94 && Math.abs(x - 78) < 6)) ? shade(R_HOOD, 0.28 + diff * 0.64, dit) : shade(R_SKIN, 0.28 + diff * 0.68, dit));

  // Short wooden spear with gleaming iron spearhead!
  const spSpear = renderPart(46, 62, 146, 112, (x, y) => {
    const shaft = cap(x, y, 54, 102, 124, 78, 2.5, 2.5);
    const head = polySDF(x, y, [[120, 74], [140, 70], [125, 86]]);
    return Math.min(shaft, head);
  }, (x, y, d, diff, dit) => x > 119 ? shade(R_STEEL, 0.36 + diff * 0.62, dit) : shade(R_WOOD, 0.32 + diff * 0.64, dit));

  // Green goblin head + signature HUGE pointed ear + brown leather hood
  const spHead = renderPart(26, 22, 116, 76, (x, y) => {
    const cr = ell(x, y, 78, 52, 18.0, 15.6, 0.1);
    const nose = polySDF(x, y, [[90, 52], [110, 54], [92, 60]]);
    const hood = polySDF(x, y, [[50, 54], [58, 30], [88, 28], [98, 40], [74, 42], [66, 58]]);
    const ear = polySDF(x, y, [[62, 48], [32, 34], [58, 60]]);
    return Math.min(smin(cr, nose, 1.4), hood, ear);
  }, (x, y, d, diff, dit) => {
    if (y < 42 && x > 50 && x < 98 && (y < 38 || x < 68)) return shade(R_HOOD, 0.28 + diff * 0.64, dit);
    if (y > 60 && y < 62 && x > 80 && x < 94) return OUT_D;
    if (x === 88 && y >= 61 && y <= 65) return EYE_W;
    return shade(R_SKIN, 0.28 + diff * 0.68, dit);
  });

  const spNearArm = renderPart(54, 72, 92, 106, (x, y) => smin(cap(x, y, 66, 80, 62, 94, 5.4, 4.4), ell(x, y, 74, 96, 5.8, 4.8), 1.4),
    (x, y, d, diff, dit) => shade(R_SKIN, 0.30 + diff * 0.68, dit));

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = bx + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
  }
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const bounce = Math.round(-Math.abs(Math.sin(a * 2)) * 4.5);
    const blink = t >= 26 && t <= 28;

    blit(spLegs, 0, 0);
    blit(spTorso, 0, bounce);
    blit(spHead, 0, bounce);
    const ex = 88, ey = 51 + bounce;
    if (blink) { for (let i = -3; i <= 3; i++) plot(ex + i, ey + 1, OUT_D); }
    else { for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) if (Math.hypot(i / 3.2, j / 2.4) <= 1) plot(ex + i, ey + j, i === 1 && j === -1 ? EYE_W : (i === 0 ? OUT_D : EYE_Y)); }
    blit(spSpear, 0, bounce + Math.round(Math.sin(a * 2) * 2.0));
    blit(spNearArm, 0, bounce);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return goblinsentry_hi;
},
function(){
const goblinshaman_hi = (() => {
  // ゴブリン呪術師　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 9) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_SKIN = mkRamp(["#183622", "#234d28", "#3c8538", "#68bd4d", "#a8e36d"], 9);
  const R_PURP = mkRamp(["#221036", "#3e1c5c", "#6c2e9c", "#a352e0", "#d494ff"], 8);
  const R_BONE = mkRamp(["#5e5a6b", "#8c8899", "#ccc9d6", "#fffdf5"], 6);
  const R_WOOD = mkRamp(["#301914", "#522d1a", "#8f522e"], 5);
  const R_PLUME = mkRamp(["#6e1424", "#9e1b33", "#e63c4c", "#ff7c7c"], 6);
  const OUT_D = hex("#1d1624"), OUT_M = hex("#32223d"), OUT_L = hex("#614375");
  const FL_0 = hex("#1e70e8"), FL_1 = hex("#62c8ff"), FL_2 = hex("#d4f8ff"), FL_3 = hex("#ffffff");
  const EYE_Y = hex("#ffdd33");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const cap = (px, py, ax, ay, bx, by, r0, r1) => {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  };
  const ell = (px, py, cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  };
  function polySDF(px, py, pts) {
    let inside = false, minD2 = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
      if (((by > py) !== (ay > py)) && (px < (ax - bx) * (py - by) / (ay - by + 1e-9) + bx)) inside = !inside;
      const vx = bx - ax, vy = by - ay, t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
      const dx = px - (ax + vx * t), dy = py - (ay + vy * t), d2 = dx * dx + dy * dy;
      if (d2 < minD2) minD2 = d2;
    }
    return (inside ? -1 : 1) * Math.sqrt(minD2);
  }
  const shade = (r, v, d) => r[clamp((v * (r.length - 1) + (d - 0.5) * 0.28) | 0, 0, r.length - 1)];

  function renderPart(x0, y0, x1, y1, sdf, shadeFn) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 12, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw, BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        const bot = occ[idx - w] && !occ[idx + w], top = occ[idx + w] && !occ[idx - w];
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 76 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  const spLegs = renderPart(46, 98, 102, 150, (x, y) => {
    const l1 = smin(cap(x, y, 60, 106, 58, 138, 6.8, 4.8), ell(x, y, 62, 144, 8.2, 4.2), 1.2);
    const l2 = smin(cap(x, y, 80, 106, 82, 138, 6.4, 4.6), ell(x, y, 87, 144, 8.2, 4.2), 1.2);
    return Math.min(l1, l2);
  }, (x, y, d, diff, dit) => shade(R_SKIN, 0.24 + diff * 0.66, dit));

  const spTorso = renderPart(44, 64, 98, 122, (x, y) => {
    const t = ell(x, y, 71, 86, 16.0, 16.5);
    const skirt = polySDF(x, y, [[52, 92], [90, 92], [94, 118], [72, 114], [48, 118]]);
    return Math.min(t, skirt);
  }, (x, y, d, diff, dit) => {
    if (y > 90) return shade(R_PURP, 0.28 + diff * 0.68, dit);
    if (y > 70 && y < 78) return shade(R_BONE, 0.34 + diff * 0.62, dit);
    return shade(R_SKIN, 0.28 + diff * 0.68, dit);
  });

  // Skull-topped gnarled wooden shaman staff!
  const spStaff = renderPart(104, 24, 140, 150, (x, y) => {
    const shaft = cap(x, y, 122, 52, 120, 144, 3.6, 3.2);
    const skull = ell(x, y, 122, 42, 11.2, 10.2);
    return Math.min(shaft, skull);
  }, (x, y, d, diff, dit) => {
    if (y < 54) {
      if (Math.hypot(x - 118, y - 42) < 3.0 || Math.hypot(x - 126, y - 42) < 3.0) return OUT_D;
      return shade(R_BONE, 0.34 + diff * 0.64, dit);
    }
    return shade(R_WOOD, 0.32 + diff * 0.64, dit);
  });

  // Goblin head + purple bone-horn hood + crimson plume feather!
  const spHead = renderPart(22, 16, 106, 74, (x, y) => {
    const cr = ell(x, y, 72, 50, 17.5, 15.2, 0.08);
    const nose = polySDF(x, y, [[84, 50], [102, 52], [86, 58]]);
    const hood = polySDF(x, y, [[48, 52], [54, 28], [82, 26], [90, 38], [66, 39], [60, 56]]);
    const ear = polySDF(x, y, [[56, 46], [26, 36], [52, 58]]);
    const horn = cap(x, y, 80, 33, 92, 19, 3.6, 0.8);
    const plume = polySDF(x, y, [[58, 30], [42, 16], [52, 32]]);
    return Math.min(smin(cr, nose, 1.4), hood, ear, horn, plume);
  }, (x, y, d, diff, dit) => {
    if (x < 60 && y < 34) return shade(R_PLUME, 0.32 + diff * 0.66, dit);
    if (x > 77 && y < 35) return shade(R_BONE, 0.36 + diff * 0.62, dit);
    if (y < 40 && x > 48 && x < 90 && (y < 36 || x < 62)) return shade(R_PURP, 0.30 + diff * 0.66, dit);
    return shade(R_SKIN, 0.28 + diff * 0.68, dit);
  });

  const spNearArm = renderPart(66, 68, 126, 98, (x, y) => smin(cap(x, y, 74, 78, 96, 86, 5.2, 4.2), cap(x, y, 96, 86, 118, 78, 4.2, 3.8), 1.6),
    (x, y, d, diff, dit) => shade(R_SKIN, 0.30 + diff * 0.68, dit));

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = bx + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
  }
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const bob = Math.round(Math.sin(a) * 2.0);
    const lift = Math.round(-Math.sin(a * 2) * 3.5);
    const glowR = 5.5 + Math.sin(a * 3) * 2.2;

    blit(spLegs, 0, 0);
    blit(spTorso, 0, bob);
    blit(spHead, 0, bob);
    const ex = 82, ey = 49 + bob;
    for (let j = -2; j <= 1; j++) for (let i = -3; i <= 2; i++) plot(ex + i, ey + j, i === 1 && j === -1 ? FL_3 : (i === 0 ? OUT_D : EYE_Y));
    // Pulsing cyan magic aura behind skull staff
    const gx = 122, gy = 38 + lift;
    for (let j = -14; j <= 14; j++) for (let i = -14; i <= 14; i++) {
      const d = Math.hypot(i, j);
      if (d < glowR + 5 && ((i + j + t) & 1 || d < glowR)) plot(gx + i, gy + j, d < glowR * 0.45 ? FL_3 : (d < glowR * 0.8 ? FL_2 : (d < glowR + 2 ? FL_1 : FL_0)));
    }
    blit(spStaff, 0, lift);
    plot(118, 42 + lift, FL_2); plot(126, 42 + lift, FL_2);
    blit(spNearArm, 0, Math.round(lift * 0.5));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return goblinshaman_hi;
}
]);
