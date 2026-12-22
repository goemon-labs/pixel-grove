window.pixelBatch("3351-hi",[
function(){
const hauntedsword_hi = (() => {
  // 呪いの浮遊魔剣  12fps・60コマ
  const S = 164, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.36) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#140c1a"), OUT_L = hex("#342444");
  const IRON = ["#1f1c2d","#2f2a42","#454260","#636386","#8a8db0","#b8bede","#e2e9ff","#ffffff"].map(hex);
  const GOLD = ["#4b2b0a","#784711","#a96c18","#d49828","#f3c648","#ffe684","#fff7cb"].map(hex);
  const GRIP = ["#27111c","#421a28","#632738","#883b50"].map(hex);
  const RUNE = ["#441868","#7e34bc","#be6eff","#f2d2ff"].map(hex);
  const EYE = ["#3f0815","#821024","#ca1e34","#ff3e46","#ff927c","#ffe6d6"].map(hex);
  const WISP = ["#3b165c","#6e2ca8","#aa58ee","#e2b2ff","#ffffff"].map(hex);

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);
  dep.fill(-1e9);

  function put(x, y, z, c, t) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    if (z >= dep[i]) { dep[i] = z; col[i] = c; tag[i] = t; }
  }

  const cx = 82, cy = 83;
  const ang = 0.58;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  function toUV(x, y) {
    const dx = x - cx, dy = y - cy;
    return [dx * sa - dy * ca, dx * ca + dy * sa];
  }

  for (let y = 10; y < S - 10; y++) {
    for (let x = 10; x < S - 10; x++) {
      const [u, v] = toUV(x, y);
      // Larger heroic black-iron greatsword blade (u = -9 .. 72)
      if (u >= -9 && u <= 72) {
        let hw = u < 49 ? 13.8 - (u + 9) * 0.048 : 11.0 * Math.pow(clamp(1 - (u - 49) / 23, 0, 1), 0.72);
        if (Math.abs(u - 26) < 2.4 && v > hw - 3.8) continue;
        if (Math.abs(u - 41) < 2.2 && v < -(hw - 3.5)) continue;
        if (Math.abs(u - 14) < 1.9 && v < -(hw - 2.5)) continue;
        if (Math.abs(v) <= hw && hw > 0.4) {
          const av = Math.abs(v);
          let val;
          if (u > -1 && u < 46 && av < 3.1) {
            val = 0.08 + (av / 3.1) * 0.14;
            const rp = ((u + 2) % 10);
            if (u > 5 && u < 44 && Math.abs(rp - 4.8) < 1.15 && av < 1.9) {
              put(x, y, 2.0, RUNE[av < 0.9 ? 2 : 1], 1);
              continue;
            }
            if (u > 7 && u < 42 && Math.abs(rp - 2.2) < 0.7 && av > 0.4 && av < 2.2) {
              put(x, y, 2.0, RUNE[1], 1);
              continue;
            }
          } else {
            const edgeT = av / hw;
            val = (v < 0 ? 0.56 + (edgeT - 0.2) * 0.52 : 0.26 + (edgeT - 0.2) * 0.36) + (u > 48 ? 0.10 : 0);
            if (edgeT > 0.87) val += v < 0 ? 0.28 : 0.18;
            if (Math.abs(av - 3.6) < 1.0 && u < 47) val += 0.22;
            if (Math.abs(v) < 1.1 && u >= 46) val += 0.30;
            val += Math.sin(u * 0.40 + v * 0.85) * 0.045;
          }
          put(x, y, 1.5 - av * 0.05, rampC(IRON, clamp(val, 0, 1), x, y, 0.34), 1);
        }
      }
      // Leather grip (u = -46 .. -13)
      if (u >= -46 && u <= -13) {
        const gw = 5.0 + (u < -40 ? (u + 46) * 0.1 : 0);
        if (Math.abs(v) <= gw) {
          const wrap = Math.abs(Math.sin(u * 0.52 + v * 0.22));
          let val = 0.28 + (1 - Math.abs(v) / gw) * 0.42 + (v < 0 ? 0.18 : -0.10);
          if (wrap < 0.22) val = 0.06;
          put(x, y, 1.2, rampC(GRIP, clamp(val, 0, 1), x, y, 0.3), 2);
        }
      }
      // Gold hilt collars
      if ((u >= -16 && u <= -12 && Math.abs(v) <= 6.8) || (u >= -30 && u <= -27 && Math.abs(v) <= 5.8) || (u >= -47 && u <= -43 && Math.abs(v) <= 6.5)) {
        put(x, y, 2.2, rampC(GOLD, clamp(0.60 - (v / 6.5) * 0.34 + (u > -14 ? 0.1 : 0), 0, 1), x, y, 0.3), 3);
      }
      // Sweeping bat-wing gold crossguard
      if (u >= -19 && u <= 12 && Math.abs(v) <= 33) {
        const av = Math.abs(v);
        const wingCurve = -8.2 + Math.pow(av / 29, 1.55) * 16.0;
        const thick = av < 10 ? 12.2 - av * 0.18 : 6.9 * Math.pow(clamp(1 - (av - 10) / 23, 0, 1), 0.72) + Math.max(0, Math.sin(av * 0.52) * 1.6);
        const du = u - wingCurve;
        const prong = Math.abs(av - 18) < 2.8 && du > 0 && du < 8.8;
        if (Math.abs(du) <= thick || prong) {
          const edge = Math.abs(du) / Math.max(thick, 1);
          let val = 0.58 + (1 - edge) * 0.28 - (v / 30) * 0.20 + (du > 0 ? 0.14 : -0.14);
          if (Math.abs(du - 1.2) < 1.3 && av > 10 && av < 26) val += 0.24;
          if (edge > 0.80 && du < 0) val -= 0.26;
          put(x, y, 3.0 + (av < 11 ? 0.8 : 0) - edge * 0.4, rampC(GOLD, clamp(val, 0, 1), x, y, 0.34), 4);
        }
      }
      // Ornate gold pommel with violet gem
      const pd = Math.hypot((u + 53.5) * 1.0, v * 1.06);
      if (pd <= 9.5) {
        if (pd <= 4.8) {
          put(x, y, 3.3, rampC(RUNE, clamp(0.80 - pd * 0.14 - (v / 5.5) * 0.12, 0, 1), x, y, 0.3), 5);
        } else {
          put(x, y, 3.0, rampC(GOLD, clamp(0.66 - (pd - 4.8) * 0.08 - (v / 9) * 0.28 + (u > -53 ? 0.12 : -0.12), 0, 1), x, y, 0.3), 4);
        }
      }
      if (u < -61 && u >= -67 && Math.abs(v) <= (u + 67) * 0.60) {
        put(x, y, 2.8, rampC(GOLD, clamp(0.62 - v * 0.1, 0, 1), x, y, 0.25), 4);
      }
    }
  }

  const base = new Uint32Array(S * S);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (col[i]) {
        const t = tag[i], d = dep[i];
        const crease = (tag[i - 1] && tag[i - 1] !== t && dep[i - 1] > d + 0.55) ||
                       (tag[i + 1] && tag[i + 1] !== t && dep[i + 1] > d + 0.55) ||
                       (tag[i - S] && tag[i - S] !== t && dep[i - S] > d + 0.55) ||
                       (tag[i + S] && tag[i + S] !== t && dep[i + S] > d + 0.55);
        base[i] = crease ? OUT_D : col[i];
      } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
        base[i] = (y < 68 && x < 102) ? OUT_L : OUT_D;
      }
    }
  }

  const eyeCx = Math.round(cx + (-7.2) * sa);
  const eyeCy = Math.round(cy - (-7.2) * ca);

  function drawEye(ox, oy, openAmt, glare) {
    const rx = 9.0, ry = 5.8;
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const u = dx * sa - dy * ca;
        const v = dx * ca + dy * sa;
        const dS = Math.hypot(v / (rx + 1.6), u / (ry + 1.6));
        if (dS > 1) continue;
        const px = eyeCx + ox + dx, py = eyeCy + oy + dy;
        if (px < 1 || px >= S - 1 || py < 1 || py >= S - 1) continue;
        if (dS > 0.80) { data[py * S + px] = OUT_D; continue; }
        const lim = ry * openAmt * Math.max(0.05, 1 - (v / rx) * (v / rx) * 0.92);
        if (Math.abs(u) > lim) { data[py * S + px] = u > 0 ? GOLD[2] : GOLD[1]; continue; }
        if (openAmt <= 0.14) { data[py * S + px] = EYE[2]; continue; }
        const ed = Math.hypot(v / rx, u / Math.max(lim, 1));
        if (Math.abs(v) < 1.6 && Math.abs(u) < lim * 0.82) data[py * S + px] = glare ? EYE[5] : EYE[0];
        else if (Math.abs(v) < 3.8 && Math.abs(u) < lim * 0.92) data[py * S + px] = glare ? EYE[4] : EYE[3];
        else data[py * S + px] = EYE[clamp(Math.floor((1 - ed * 0.7) * 4 + (glare ? 1 : 0)), 1, 5)];
        if (v >= -3 && v <= -1 && u >= 1 && u <= 2.6 && openAmt > 0.5) data[py * S + px] = EYE[5];
      }
    }
  }

  // Flickering ghostly violet flame wisp (teardrop flame instead of solid marble)
  function drawWisp(wx, wy, rad, phW, bright) {
    for (let dy = -9; dy <= 5; dy++) {
      const taper = dy < 0 ? Math.max(0, 1 + dy / 9.5) : Math.max(0, 1 - dy / 5.5);
      const drift = dy < 0 ? Math.sin(phW + dy * 0.6) * (-dy * 0.25) : 0;
      const hw = rad * Math.pow(taper, 0.7);
      for (let dx = -6; dx <= 6; dx++) {
        const px = Math.round(wx + dx + drift), py = wy + dy;
        if (px < 5 || px >= S - 5 || py < 5 || py >= S - 5) continue;
        const ad = Math.abs(dx);
        if (ad > hw + 1.0) continue;
        const i = py * S + px;
        if (ad > hw) { if (!data[i]) data[i] = WISP[0]; }
        else {
          const core = ad < hw * 0.42 && dy > -4 && dy < 3;
          data[i] = core ? (bright ? WISP[4] : WISP[3]) : dy < -4 ? WISP[1] : WISP[2];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.fill(0);

    const bobY = Math.round(Math.sin(ph * 2) * 4.8);
    const swayX = Math.round(Math.sin(ph) * 2.4);
    const sweepU = -10 + ((t / N) * 92);
    const runePulse = Math.sin(ph * 4) * 0.5 + 0.5;

    for (let k = 0; k < 3; k++) {
      const a = ph + (k * Math.PI * 2) / 3;
      if (Math.sin(a) >= 0) continue;
      const wx = Math.round(82 + swayX + Math.cos(a) * 38);
      const wy = Math.round(80 + bobY + Math.sin(a) * 18 + Math.sin(a * 2) * 14);
      drawWisp(wx, wy, k === 0 ? 4.4 : 3.4, ph * 4 + k * 2, (t + k * 7) % 18 < 6);
    }

    for (let y = 0; y < S; y++) {
      const dy = y + bobY;
      if (dy < 2 || dy >= S - 2) continue;
      const sr = y * S, dr = dy * S;
      for (let x = 0; x < S; x++) {
        const c = base[sr + x];
        if (!c) continue;
        const dx = x + swayX;
        if (dx < 2 || dx >= S - 2) continue;
        let out = c;
        if (tag[sr + x] === 1) {
          const [u, v] = toUV(x, y);
          if (c === RUNE[2] || c === RUNE[1]) {
            out = runePulse > 0.65 ? RUNE[3] : runePulse > 0.3 ? RUNE[2] : RUNE[1];
          }
          const ds = (u + v * 0.45) - sweepU;
          if (ds > -2.6 && ds < 2.6 && u > 1 && u < 70 && c !== OUT_D && c !== IRON[0]) {
            out = Math.abs(ds) < 1.2 ? IRON[7] : IRON[6];
          }
        }
        data[dr + dx] = out;
      }
    }

    let openAmt = 1.0, glare = false;
    if (t >= 26 && t <= 27) openAmt = 0.42;
    else if (t >= 28 && t <= 30) openAmt = 0.08;
    else if (t >= 31 && t <= 32) { openAmt = 0.52; glare = true; }
    else if (t >= 33 && t <= 39) glare = true;
    drawEye(swayX, bobY, openAmt, glare);

    if (t >= 33 && t <= 37) {
      const sx = eyeCx + swayX, sy = eyeCy + bobY;
      const len = t === 35 ? 6 : 4;
      data[sy * S + sx] = hex("#ffffff");
      for (let k = 1; k <= len; k++) {
        data[sy * S + sx + k] = EYE[5]; data[sy * S + sx - k] = EYE[5];
        data[(sy + k) * S + sx] = EYE[5]; data[(sy - k) * S + sx] = EYE[5];
      }
    }

    for (let k = 0; k < 3; k++) {
      const a = ph + (k * Math.PI * 2) / 3;
      if (Math.sin(a) < 0) continue;
      const wx = Math.round(82 + swayX + Math.cos(a) * 38);
      const wy = Math.round(80 + bobY + Math.sin(a) * 18 + Math.sin(a * 2) * 14);
      drawWisp(wx, wy, k === 0 ? 4.4 : 3.4, ph * 4 + k * 2, (t + k * 7) % 18 < 6);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hauntedsword_hi;
},
function(){
const magmagolem_hi = (() => {
  // 溶岩ゴーレム  12fps・48コマ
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
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const rampC = (r, v, x, y, a = 0.38) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#140b14"), OUT_L = hex("#3a2838");
  const ROCK = ["#1c1724","#2a2335","#3d354c","#554c66","#746985","#988ead","#c2b9d4"].map(hex);
  const LAVA = ["#5e0d0c","#9d1c10","#d83812","#f86f16","#ffb426","#ffdf62","#fff8be"].map(hex);

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);
  const magmaMask = new Uint8Array(S * S);

  function insidePoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }

  function rockPoly(pts, zBase, tId, cx, cy, rx, ry, cracks) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const [px, py] of pts) {
      if (px < minX) minX = px; if (px > maxX) maxX = px;
      if (py < minY) minY = py; if (py > maxY) maxY = py;
    }
    minX = Math.max(4, Math.floor(minX)); maxX = Math.min(S - 5, Math.ceil(maxX));
    minY = Math.max(4, Math.floor(minY)); maxY = Math.min(S - 5, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      const ny = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        if (!insidePoly(x, y, pts)) continue;
        const nx = (x - cx) / rx;
        const nz = Math.sqrt(Math.max(0.05, 1 - Math.min(0.95, nx * nx + ny * ny)));
        const z = zBase + nz * 4.2;
        const i = y * S + x;
        if (z < dep[i]) continue;
        dep[i] = z; tag[i] = tId; magmaMask[i] = 0;

        const n1 = noise(x * 0.14, y * 0.14);
        const facet = Math.floor(n1 * 3.8) / 3.8;
        let v = 0.24 + nz * 0.30 - nx * 0.24 - ny * 0.34 + (facet - 0.5) * 0.30;
        const nearTop = !insidePoly(x, y - 2, pts) || !insidePoly(x - 2, y, pts);
        const nearBot = !insidePoly(x, y + 2, pts) || !insidePoly(x + 2, y, pts);
        if (nearTop && !nearBot) v += 0.28;
        if (nearBot && !nearTop) v -= 0.18;

        let mLevel = 0;
        if (cracks) {
          for (let c = 0; c < cracks.length; c++) {
            const [x1, y1, x2, y2, w] = cracks[c];
            const dx = x2 - x1, dy = y2 - y1;
            const u = clamp(((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1), 0, 1);
            const jx = (hash2(x >> 1, y >> 1) - 0.5) * 2.1;
            const d = Math.hypot(x - (x1 + dx * u) + jx, y - (y1 + dy * u));
            if (d < w) {
              mLevel = Math.max(mLevel, d < w * 0.42 ? 3 : d < w * 0.78 ? 2 : 1);
            } else if (d < w + 2.2) {
              v += 0.08;
            }
          }
        }
        if (mLevel > 0) { magmaMask[i] = mLevel; col[i] = LAVA[mLevel * 2 - 1]; }
        else col[i] = rampC(ROCK, clamp(v, 0, 1), x, y, 0.36);
      }
    }
  }

  // Only precompute static legs/pelvis once, and lazily cache torso heave states (fast init <10ms!)
  const states = new Map();
  function buildState(h) {
    col.fill(0); dep.fill(-1e9); tag.fill(0); magmaMask.fill(0);
    rockPoly([[94,104],[116,105],[124,132],[120,148],[95,148],[90,126]], 1, 1, 106, 128, 18, 24,
      [[98,118,113,128,2.4],[108,129,102,143,1.8]]);
    rockPoly([[49,102],[74,102],[78,128],[73,149],[44,149],[42,126]], 2, 2, 60, 126, 20, 26,
      [[54,116,71,126,2.8],[63,126,56,143,2.0]]);
    rockPoly([[52,90],[108,90],[112,108],[82,115],[49,107]], 2.5, 3, 80, 101, 32, 16,
      [[58,97,101,99,2.8],[78,94,82,111,2.5]]);
    rockPoly([[108,48+h],[133,52+h],[144,79+h],[142,104+h],[122,109+h],[114,91+h],[110,70+h]], 1.2, 4, 126, 76+h, 19, 32,
      [[116,62+h,136,74+h,2.4],[124,78+h,137,96+h,2.2]]);
    rockPoly([[44,44+h],[76,34+h],[108,39+h],[118,62+h],[110,93+h],[52,93+h],[40,66+h]], 4.0, 5, 79, 64+h, 40, 32,
      [[50,55+h,79,68+h,3.2],[79,68+h,108,58+h,3.0],[79,68+h,76,88+h,3.3],[60,79+h,77,72+h,2.2],[80,73+h,99,82+h,2.4]]);
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx / 9.2, dy / 7.8) + (noise((81 + dx) * 0.3, (66 + h + dy) * 0.3) - 0.5) * 0.35;
        if (d < 0.92) {
          const i = (66 + h + dy) * S + (81 + dx);
          if (tag[i] === 5) magmaMask[i] = d < 0.38 ? 3 : d < 0.68 ? 2 : 1;
        }
      }
    }
    rockPoly([[97,29+h],[122,26+h],[138,44+h],[129,63+h],[102,58+h]], 3.2, 6, 117, 45+h, 21, 20,
      [[105,40+h,127,48+h,2.5],[118,32+h,114,55+h,1.8]]);
    rockPoly([[24,33+h],[50,23+h],[69,36+h],[62,62+h],[31,61+h],[20,47+h]], 6.0, 7, 44, 43+h, 25, 21,
      [[30,42+h,58,49+h,2.8],[46,29+h,43,54+h,2.2]]);
    rockPoly([[22,57+h],[54,58+h],[58,86+h],[48,113+h],[22,112+h],[15,90+h],[17,71+h]], 6.5, 8, 36, 86+h, 22, 30,
      [[26,74+h,50,82+h,2.6],[38,83+h,31,105+h,2.4],[25,99+h,46,98+h,2.2]]);
    for (let k = 0; k < 3; k++) {
      const kx = 26 + k * 8;
      for (let dy = 0; dy < 7; dy++) {
        const i = (103 + h + dy) * S + kx;
        if (tag[i] === 8) magmaMask[i] = 2;
      }
    }
    // Jagged volcanic head crest facing right
    rockPoly([[66,22+h],[76,13+h],[87,16+h],[96,12+h],[105,22+h],[107,38+h],[99,49+h],[74,47+h],[64,34+h]], 7.2, 9, 86, 33+h, 22, 18,
      [[73,21+h,82,29+h,1.6]]);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 4; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 4) {
          const i1 = (32 + h + dy) * S + (86 + dx);
          const i2 = (32 + h + dy) * S + (99 + dx - 1);
          if (tag[i1] === 9) magmaMask[i1] = (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) ? 3 : 2;
          if (tag[i2] === 9 && dx <= 2) magmaMask[i2] = (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) ? 3 : 2;
        }
      }
    }
    for (let dx = -9; dx <= 9; dx++) {
      const i = (41 + h + Math.round(Math.sin(dx * 0.5) * 0.8)) * S + (93 + dx);
      if (tag[i] === 9) magmaMask[i] = Math.abs(dx) < 5 ? 3 : 2;
    }

    const baseCol = new Uint32Array(S * S);
    const baseMag = new Uint8Array(S * S);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          baseMag[i] = magmaMask[i];
          let crease = false;
          if (!magmaMask[i]) {
            const t = tag[i], d = dep[i];
            if ((tag[i - 1] && tag[i - 1] !== t && dep[i - 1] > d + 0.8) ||
                (tag[i + 1] && tag[i + 1] !== t && dep[i + 1] > d + 0.8) ||
                (tag[i - S] && tag[i - S] !== t && dep[i - S] > d + 0.8) ||
                (tag[i + S] && tag[i + S] !== t && dep[i + S] > d + 0.8)) crease = true;
          }
          baseCol[i] = crease ? OUT_D : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          baseCol[i] = y < 65 ? OUT_L : OUT_D;
        }
      }
    }
    return { baseCol, baseMag };
  }
  // Pre-warm only neutral state h=0 during init for instant startup
  states.set(0, buildState(0));

  const embers = [
    [34, 24, 0, 18], [116, 20, 16, 14], [76, 18, 30, 12], [134, 62, 8, 16], [18, 60, 22, 14]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const h = clamp(Math.round(Math.sin(ph * 2) * 3.0), -3, 3);
    if (!states.has(h)) states.set(h, buildState(h));
    const pulseWave = Math.sin(ph * 4);
    const shift = pulseWave > 0.35 ? 1 : pulseWave < -0.35 ? -1 : 0;

    const { baseCol, baseMag } = states.get(h);
    for (let i = 0; i < S * S; i++) {
      const m = baseMag[i];
      data[i] = m ? LAVA[clamp(m * 2 - 1 + shift, 0, LAVA.length - 1)] : baseCol[i];
    }

    for (const [bx, by, off, rise] of embers) {
      const u = ((t + off) % 24) / 24;
      const ex = Math.round(bx + Math.sin(u * Math.PI * 4) * 3);
      const ey = Math.round(by - u * rise + h * 0.5);
      if (ex > 9 && ex < S - 9 && ey > 9 && ey < S - 9) {
        data[ey * S + ex] = u < 0.35 ? LAVA[6] : u < 0.7 ? LAVA[4] : LAVA[2];
        if (u < 0.55) { data[ey * S + ex + 1] = LAVA[3]; data[(ey + 1) * S + ex] = LAVA[2]; }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magmagolem_hi;
},
function(){
const iceelemental_hi = (() => {
  // 氷の精霊  12fps・60コマ
  const S = 164, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.34) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#101a34"), OUT_L = hex("#264d88");
  const ICE = ["#1b3f7d","#2a65b4","#4395de","#72c4f6","#ace8ff","#dcf8ff","#ffffff"].map(hex);
  const VIO = hex("#766cd6"), PURE = hex("#ffffff");

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);

  function insidePoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }

  function crystal(pts, z, tId, apexX, apexY, lightShift = 0, violetHint = false) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const [px, py] of pts) {
      if (px < minX) minX = px; if (px > maxX) maxX = px;
      if (py < minY) minY = py; if (py > maxY) maxY = py;
    }
    for (let y = Math.max(8, Math.floor(minY)); y <= Math.min(S - 9, Math.ceil(maxY)); y++) {
      for (let x = Math.max(8, Math.floor(minX)); x <= Math.min(S - 9, Math.ceil(maxX)); x++) {
        if (!insidePoly(x, y, pts)) continue;
        const i = y * S + x;
        const dx = x - apexX, dy = y - apexY;
        const zz = z + Math.max(0, 1 - Math.hypot(dx, dy) / 55) * 2.0;
        if (zz < dep[i]) continue;
        dep[i] = zz; tag[i] = tId;
        const side = dx < 0 ? 0.68 : 0.30;
        const ridge = Math.abs(dx - dy * 0.14) < 1.9 ? 0.34 : 0;
        let v = side + lightShift - dy * 0.008 + ridge;
        if (!insidePoly(x - 2, y, pts) || !insidePoly(x, y - 2, pts)) v += 0.24;
        col[i] = (violetHint && dx > 4 && dy > 2 && ((x + y) % 5 === 0)) ? VIO : rampC(ICE, clamp(v, 0, 1), x, y, 0.30);
      }
    }
  }

  function buildPose(bob, armDy) {
    col.fill(0); dep.fill(-1e9); tag.fill(0);
    const by = bob;
    // Graceful twisting tapered cold-air vortex cone tail (kept safely inside occ ~84%!)
    crystal([[54,84+by],[106,84+by],[84,142+by],[74,139+by]], 1.0, 1, 78, 92+by, -0.06, true);
    crystal([[46,96+by],[62,90+by],[54,119+by]], 1.3, 2, 54, 102+by, 0.12, false);
    crystal([[100,94+by],[116,90+by],[110,115+by]], 0.9, 2, 107, 100+by, -0.10, true);
    // Diagonal smooth frost swirl rib wrapping cone
    crystal([[58,100+by],[98,90+by],[95,97+by],[60,107+by]], 2.1, 3, 76, 98+by, 0.20, false);
    crystal([[66,118+by],[91,110+by],[89,116+by],[68,124+by]], 2.1, 3, 78, 117+by, 0.22, false);

    // Floating sharp crystal arms
    const rdy = -armDy;
    crystal([[104,58+rdy],[125,65+rdy],[136,88+rdy],[122,78+rdy],[107,69+rdy]], 1.2, 4, 120, 69+rdy, -0.04, true);
    crystal([[123,76+rdy],[142,95+rdy],[130,91+rdy]], 1.6, 5, 132, 84+rdy, 0.08, false);
    crystal([[94,50+by],[116,39+by],[112,61+by],[98,65+by]], 2.6, 6, 106, 50+by, -0.02, false);

    // Sculpted diamond crystal torso
    crystal([[55,51+by],[78,43+by],[103,51+by],[108,74+by],[80,95+by],[51,74+by]], 3.2, 7, 78, 66+by, 0.04, true);
    crystal([[71,59+by],[82,53+by],[91,63+by],[81,76+by],[70,66+by]], 4.4, 8, 80, 62+by, 0.36, false);

    // Near left sharp floating ice arm
    crystal([[44,46+by],[65,52+by],[59,67+by],[39,60+by]], 4.2, 9, 52, 51+by, 0.14, false);
    crystal([[36,63+armDy],[56,67+armDy],[43,91+armDy],[26,84+armDy]], 4.8, 10, 40, 74+armDy, 0.12, false);
    crystal([[26,84+armDy],[41,89+armDy],[24,108+armDy],[22,95+armDy]], 5.0, 11, 31, 93+armDy, 0.22, false);

    // Crowned spiky ice head facing right
    crystal([[65,28+by],[82,19+by],[100,29+by],[98,46+by],[82,53+by],[66,44+by]], 5.4, 12, 82, 34+by, 0.08, false);
    crystal([[67,30+by],[61,17+by],[75,25+by]], 5.6, 13, 67, 23+by, 0.18, false);
    crystal([[76,23+by],[81,13+by],[89,23+by]], 5.8, 13, 81, 18+by, 0.26, false);
    crystal([[89,25+by],[100,16+by],[97,31+by]], 5.5, 13, 94, 23+by, 0.02, false);

    // Sharp fierce glowing icy eyes with navy brow creases (facing right!)
    const ey = 36 + by;
    for (let dx = 0; dx < 6; dx++) {
      col[(ey - 1 + (dx > 2 ? 1 : 0)) * S + (78 + dx)] = ICE[0];
      col[(ey + (dx > 2 ? 1 : 0)) * S + (78 + dx)] = PURE;
      col[(ey + 1 + (dx > 2 ? 1 : 0)) * S + (79 + dx)] = ICE[5];
    }
    for (let dx = 0; dx < 5; dx++) {
      col[(ey - 1 + (dx < 2 ? 1 : 0)) * S + (91 + dx)] = ICE[0];
      col[(ey + (dx < 2 ? 1 : 0)) * S + (91 + dx)] = PURE;
      col[(ey + 1 + (dx < 2 ? 1 : 0)) * S + (91 + dx)] = ICE[5];
    }

    const out = new Uint32Array(S * S);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          const tId = tag[i], d = dep[i];
          const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.6) ||
                         (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.6) ||
                         (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.6) ||
                         (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.6);
          out[i] = crease ? ICE[1] : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          out[i] = y < 58 ? OUT_L : OUT_D;
        }
      }
    }
    return out;
  }

  function drawCrystalMote(mx, my, rad) {
    if (mx < 12 || mx >= S - 12 || my < 12 || my >= S - 12) return;
    data[my * S + mx] = PURE;
    for (let k = 1; k <= rad; k++) {
      const c = k <= 2 ? PURE : ICE[4];
      data[my * S + mx + k] = c; data[my * S + mx - k] = c;
      data[(my + k) * S + mx] = c; data[(my - k) * S + mx] = c;
    }
    data[(my - 1) * S + mx - 1] = ICE[5]; data[(my - 1) * S + mx + 1] = ICE[5];
    data[(my + 1) * S + mx - 1] = ICE[4]; data[(my + 1) * S + mx + 1] = ICE[4];
    data[my * S + mx + rad + 1] = OUT_L; data[my * S + mx - rad - 1] = OUT_L;
    data[(my + rad + 1) * S + mx] = OUT_L; data[(my - rad - 1) * S + mx] = OUT_L;
  }

  const cache = new Map();
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 3.0);
    const armDy = Math.round(Math.sin(ph * 2 - 0.8) * 4.5);
    data.fill(0);

    const o1x = Math.round(82 + Math.cos(ph) * 51);
    const o1y = Math.round(70 + bob + Math.sin(ph) * 16);
    const o2x = Math.round(82 + Math.cos(ph + Math.PI) * 48);
    const o2y = Math.round(88 + bob + Math.sin(ph + Math.PI) * 15);
    if (Math.sin(ph) < 0) drawCrystalMote(o1x, o1y, 4);
    if (Math.sin(ph + Math.PI) < 0) drawCrystalMote(o2x, o2y, 3);

    const k = bob + "," + armDy;
    if (!cache.has(k)) cache.set(k, buildPose(bob, armDy));
    const pose = cache.get(k);
    for (let i = 0; i < S * S; i++) if (pose[i]) data[i] = pose[i];

    if (Math.sin(ph) >= 0) drawCrystalMote(o1x, o1y, 4);
    if (Math.sin(ph + Math.PI) >= 0) drawCrystalMote(o2x, o2y, 3);

    if (t % 15 < 4) {
      const sx = 79, sy = 64 + bob;
      data[sy * S + sx] = PURE;
      data[sy * S + sx + 1] = ICE[5]; data[sy * S + sx - 1] = ICE[5];
      data[(sy - 1) * S + sx] = ICE[5]; data[(sy + 1) * S + sx] = ICE[5];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iceelemental_hi;
},
function(){
const fireelemental_hi = (() => {
  // 炎の精霊  12fps・48コマ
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
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.36) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT = hex("#2c0a10"), OUT_L = hex("#581214");
  const FLAME = ["#660e12","#9e1b12","#d63210","#f86812","#ff9b1e","#ffc936","#fff07a","#ffffec"].map(hex);
  const WHITE = hex("#ffffff");
  const MASK = hex("#4c0a10");

  const mask = new Float32Array(S * S);

  function addBlob(cx, cy, rx, ry, power = 1.0) {
    const x0 = Math.max(9, Math.floor(cx - rx - 1)), x1 = Math.min(S - 10, Math.ceil(cx + rx + 1));
    const y0 = Math.max(9, Math.floor(cy - ry - 1)), y1 = Math.min(S - 10, Math.ceil(cy + ry + 1));
    const irx = 1 / (rx * rx), iry = 1 / (ry * ry);
    for (let y = y0; y <= y1; y++) {
      const dy2 = (y - cy) * (y - cy) * iry;
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const d2 = (x - cx) * (x - cx) * irx + dy2;
        if (d2 >= 1) continue;
        const v = (1 - d2) * power;
        if (v > mask[r + x]) mask[r + x] = v;
      }
    }
  }

  function addTongue(bx, by, tx, ty, bw, power = 1.0, waveAmp = 0, ph = 0) {
    const steps = 20;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const wob = Math.sin(u * Math.PI * 2 - ph) * waveAmp * u * (1 - u * 0.2);
      const rad = bw * Math.pow(1 - u, 0.78) + 1.0;
      addBlob(bx + (tx - bx) * u + wob, by + (ty - by) * u, rad, rad * 1.15, power * (1 - u * 0.32));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    mask.fill(0); data.fill(0);

    for (let y = 32; y <= 142; y += 2) {
      const k = (y - 32) / 110;
      const sway = Math.sin(ph * 2 - k * 3.8) * 4.8 * (1 - k * 0.55);
      const lick = Math.cos(ph * 4 - k * 6.2) * 3.5 * (1 - k * 0.45);
      const hw = k < 0.25 ? 18 + k * 68 : k < 0.65 ? 35 - (k - 0.25) * 14 : 29 * (1 - (k - 0.65) / 0.38) + 4;
      addBlob(82 + sway + (k < 0.4 ? 3 : -2) + lick * 0.4, y, Math.max(4, hw), 8.2, 0.96 - Math.abs(k - 0.48) * 0.22);
    }

    addTongue(72, 46, 56 + Math.sin(ph * 2) * 5, 19 + Math.cos(ph * 4) * 3, 14, 0.95, 5, ph * 4);
    addTongue(84, 42, 82 + Math.cos(ph * 2) * 5, 15 + Math.sin(ph * 4) * 3, 16, 1.0, 6, ph * 4 + 1.2);
    addTongue(98, 48, 108 + Math.sin(ph * 2 + 1) * 5, 25 + Math.cos(ph * 4 + 1) * 3, 12, 0.90, 5, ph * 4 + 2.4);
    addTongue(62, 60, 48 + Math.sin(ph * 4) * 4, 34, 10, 0.80, 4, ph * 4 + 3.0);

    const armL = Math.sin(ph * 2) * 5.5;
    addTongue(56, 78, 24, 49 + armL, 12, 0.92, 4, ph * 4 + 0.5);
    addTongue(28, 52 + armL, 20, 35 + armL, 6, 0.80, 3, ph * 4);
    addTongue(33, 50 + armL, 29, 31 + armL, 5, 0.78, 2, ph * 4 + 1.0);
    addTongue(24, 60 + armL, 16, 53 + armL, 5, 0.75, 2, ph * 4 + 2.0);

    const armR = Math.cos(ph * 2) * 5.5;
    addTongue(106, 74, 136, 47 + armR, 12, 0.92, 4, ph * 4 + 1.8);
    addTongue(132, 50 + armR, 142, 33 + armR, 6, 0.80, 3, ph * 4 + 0.7);
    addTongue(126, 47 + armR, 134, 28 + armR, 5, 0.78, 2, ph * 4 + 1.6);

    addTongue(62, 114, 36 + Math.sin(ph * 4) * 4, 92, 8, 0.76, 4, ph * 4 + 2.2);
    addTongue(104, 116, 126 + Math.cos(ph * 4) * 4, 96, 8, 0.76, 4, ph * 4 + 0.9);

    for (let y = 8; y < S - 8; y++) {
      const r = y * S;
      for (let x = 8; x < S - 8; x++) {
        const i = r + x;
        const m = mask[i];
        if (m > 0.14) {
          const innerHeat = m + (y > 50 && y < 120 ? 0.08 : -0.06) + Math.sin(y * 0.24 - ph * 4 + x * 0.11) * 0.06;
          data[i] = rampC(FLAME, clamp((innerHeat - 0.14) / 0.88, 0, 1), x, y, 0.34);
        } else if (mask[i - 1] > 0.14 || mask[i + 1] > 0.14 || mask[i - S] > 0.14 || mask[i + S] > 0.14) {
          data[i] = y < 58 ? OUT_L : OUT;
        }
      }
    }

    // Bold dark-crimson fierce eye sockets separated clearly by glowing flame nose bridge!
    const ey = Math.round(62 + Math.sin(ph * 2) * 1.5);
    function drawEye(ex, ey0, dir) {
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const slope = dir > 0 ? dx * 0.48 : -dx * 0.48;
          const d = Math.abs(dy + slope) * 1.35 + Math.abs(dx) * 0.56;
          if (d < 3.4) data[(ey0 + dy) * S + ex + dx] = d < 2.4 ? WHITE : FLAME[6];
          else if (d < 5.6) data[(ey0 + dy) * S + ex + dx] = MASK;
          else if (d < 6.6) data[(ey0 + dy) * S + ex + dx] = FLAME[1];
        }
      }
    }
    drawEye(75, ey, 1);
    drawEye(99, ey - 1, -1);

    const sparks = [[56, 22, 0], [82, 16, 12], [110, 24, 24], [70, 26, 36], [96, 18, 6]];
    for (const [bx, by, off] of sparks) {
      const u = ((t + off) % 24) / 24;
      const sx = Math.round(bx + Math.sin(u * Math.PI * 4) * 4);
      const sy = Math.round(by - u * 8);
      if (sx > 10 && sx < S - 10 && sy > 10 && sy < S - 10) {
        data[sy * S + sx] = u < 0.45 ? WHITE : FLAME[5];
        if (u < 0.65) { data[sy * S + sx + 1] = FLAME[4]; data[(sy + 1) * S + sx] = FLAME[3]; }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fireelemental_hi;
},
function(){
const stormelemental_hi = (() => {
  // 雷の精霊  12fps・48コマ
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
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.36) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT = hex("#0d0f22"), OUT_L = hex("#263058");
  const CLOUD = ["#151b3a","#202b58","#31427d","#4860a6","#6985cb","#98b6ee","#cfe2ff"].map(hex);
  const BOLT = ["#7e5008","#c98910","#fac824","#ffe966","#fff8aa","#ffffff"].map(hex);

  const tag = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);

  function cloudPuff(cx, cy, rx, ry, shadeBias = 0) {
    const x0 = Math.max(10, Math.floor(cx - rx - 1)), x1 = Math.min(S - 11, Math.ceil(cx + rx + 1));
    const y0 = Math.max(10, Math.floor(cy - ry - 1)), y1 = Math.min(S - 11, Math.ceil(cy + ry + 1));
    const irx = 1 / (rx * rx), iry = 1 / (ry * ry);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      const dy2 = (y - cy) * (y - cy) * iry;
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d2 = dx * dx * irx + dy2;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const v = 0.30 + nz * 0.28 - (dx / rx) * 0.20 - ny * 0.42 + shadeBias;
        const i = r + x;
        tag[i] = 1;
        col[i] = rampC(CLOUD, clamp(v, 0, 1), x, y, 0.36);
      }
    }
  }

  // Sharp angular tapered lightning ribbon (NO sausage ends!)
  function boltPoly(pts, wStart, wEnd, bright) {
    for (let s = 0; s < pts.length - 1; s++) {
      const [x1, y1] = pts[s], [x2, y2] = pts[s + 1];
      const u0 = s / (pts.length - 1), u1 = (s + 1) / (pts.length - 1);
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const minX = Math.max(8, Math.floor(Math.min(x1, x2) - wStart - 2));
      const maxX = Math.min(S - 9, Math.ceil(Math.max(x1, x2) + wStart + 2));
      const minY = Math.max(8, Math.floor(Math.min(y1, y2) - wStart - 2));
      const maxY = Math.min(S - 9, Math.ceil(Math.max(y1, y2) + wStart + 2));
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const t = ((x - x1) * dx + (y - y1) * dy) / (len * len);
          if (t < -0.04 || t > 1.04) continue;
          const dist = Math.abs((x - x1) * nx + (y - y1) * ny);
          const u = u0 + (u1 - u0) * clamp(t, 0, 1);
          const hw = wStart + (wEnd - wStart) * u;
          if (dist > hw + 1.1) continue;
          const i = y * S + x;
          if (dist <= hw * 0.42) data[i] = bright ? BOLT[5] : BOLT[4];
          else if (dist <= hw) { if (data[i] !== BOLT[5]) data[i] = bright ? BOLT[3] : BOLT[2]; }
          else if (!data[i]) data[i] = bright ? BOLT[1] : OUT;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 3.8);
    const pulse = Math.sin(ph * 4) * 2.0;
    const flashL = (t % 12 < 4);
    const flashR = ((t + 6) % 12 < 4);

    tag.fill(0); col.fill(0); data.fill(0);

    for (let y = 96 + bob; y <= 142 + bob; y += 2) {
      const k = (y - (96 + bob)) / 46;
      const sx = 80 + Math.sin(ph * 4 - k * 5.2) * (5 + k * 4);
      cloudPuff(sx, y, 27 * (1 - k * 0.80) + 2, 7.5, -0.18 + (k > 0.5 ? 0.12 : 0));
    }

    cloudPuff(58 - pulse * 0.4, 78 + bob, 26, 22, -0.10);
    cloudPuff(104 + pulse * 0.4, 76 + bob, 27, 22, -0.14);
    cloudPuff(82, 84 + bob, 32 + pulse * 0.3, 24, -0.16);
    cloudPuff(49, 62 + bob, 23 + pulse * 0.4, 21, 0.04);
    cloudPuff(111, 60 + bob, 23 + pulse * 0.3, 20, -0.04);
    cloudPuff(80, 62 + bob, 35 + pulse * 0.3, 27, 0.06);
    cloudPuff(62, 42 + bob, 20, 18, 0.18);
    cloudPuff(98, 43 + bob, 21, 18, 0.10);
    cloudPuff(82, 34 + bob, 24, 19, 0.24);

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) data[i] = col[i];
        else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) data[i] = y < 56 ? OUT_L : OUT;
      }
    }

    // Glowing fierce storm eyes framed sharply on dark face brow!
    const ey = 56 + bob;
    for (let dy = -6; dy <= 5; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        if (Math.hypot(dx / 16, dy / 5.5) < 1) {
          data[(ey + dy) * S + 90 + dx] = CLOUD[0];
        }
      }
    }
    boltPoly([[76, ey - 2], [85, ey + 1]], 2.1, 1.4, true);
    boltPoly([[105, ey - 3], [96, ey]], 2.1, 1.4, true);

    // Crackling lightning arc down funnel belly
    boltPoly([[76, 86 + bob], [84, 96 + bob], [74, 108 + bob], [82, 122 + bob], [78, 134 + bob]], 2.6, 0.8, flashL);

    // Sharp angular jagged lightning arms + electric side twigs!
    const jL = flashL ? 3 : -2;
    boltPoly([[54, 68 + bob], [38, 52 + bob + jL], [44, 46 + bob], [16, 30 + bob - jL]], flashL ? 5.2 : 4.2, 0.8, flashL);
    boltPoly([[38, 52 + bob + jL], [22, 66 + bob + jL], [14, 78 + bob]], 2.8, 0.7, flashL);
    boltPoly([[31, 39 + bob], [29, 25 + bob]], 1.8, 0.5, flashL);

    const jR = flashR ? -3 : 2;
    boltPoly([[108, 66 + bob], [125, 51 + bob + jR], [119, 44 + bob], [146, 29 + bob - jR]], flashR ? 5.2 : 4.2, 0.8, flashR);
    boltPoly([[125, 51 + bob + jR], [140, 65 + bob], [148, 76 + bob + jR]], 2.8, 0.7, flashR);
    boltPoly([[132, 37 + bob], [134, 24 + bob]], 1.8, 0.5, flashR);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stormelemental_hi;
},
function(){
const undine_hi = (() => {
  // 水の精霊ウンディーネ  12fps・60コマ
  const S = 164, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.34) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#101b3a"), OUT_L = hex("#265296");
  const WATER = ["#173e82","#2364b6","#3892de","#60c0f6","#9ee2ff","#d4f6ff","#ffffff"].map(hex);
  const SKIN = ["#4f8dc2","#78bbe4","#a6daf6","#d2f2ff","#f2fcff"].map(hex);
  const PURE = hex("#ffffff");

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);

  function ribbon(pts, w0, w1, z, tId, ramp, foam = true, bias = 0) {
    for (let s = 0; s < pts.length - 1; s++) {
      const [x1, y1] = pts[s], [x2, y2] = pts[s + 1];
      const u0 = s / (pts.length - 1), u1 = (s + 1) / (pts.length - 1);
      const dx = x2 - x1, dy = y2 - y1;
      const l2 = dx * dx + dy * dy || 1;
      const maxW = Math.max(w0 + (w1 - w0) * u0, w0 + (w1 - w0) * u1);
      const minX = Math.max(8, Math.floor(Math.min(x1, x2) - maxW - 1));
      const maxX = Math.min(S - 9, Math.ceil(Math.max(x1, x2) + maxW + 1));
      const minY = Math.max(8, Math.floor(Math.min(y1, y2) - maxW - 1));
      const maxY = Math.min(S - 9, Math.ceil(Math.max(y1, y2) + maxW + 1));
      for (let y = minY; y <= maxY; y++) {
        const r = y * S;
        for (let x = minX; x <= maxX; x++) {
          const f = clamp(((x - x1) * dx + (y - y1) * dy) / l2, 0, 1);
          const cx = x1 + dx * f, cy = y1 + dy * f;
          const u = u0 + (u1 - u0) * f;
          const w = w0 + (w1 - w0) * u;
          const dd2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
          if (dd2 > w * w) continue;
          const d = Math.sqrt(dd2);
          const nz = Math.sqrt(Math.max(0, 1 - dd2 / (w * w)));
          const zz = z + nz * 0.85;
          const i = r + x;
          if (zz < dep[i]) continue;
          dep[i] = zz; tag[i] = tId;
          let v = 0.28 + nz * 0.34 + u * 0.14 - (y - cy) / (w + 1) * 0.24 + bias;
          if (foam && d > w - 1.8 && y < cy) v += 0.30;
          col[i] = rampC(ramp, clamp(v, 0, 1), x, y, 0.28);
        }
      }
    }
  }

  function disc(cx, cy, rx, ry, z, tId, ramp, bias = 0) {
    const x0 = Math.max(8, Math.floor(cx - rx - 1)), x1 = Math.min(S - 9, Math.ceil(cx + rx + 1));
    const y0 = Math.max(8, Math.floor(cy - ry - 1)), y1 = Math.min(S - 9, Math.ceil(cy + ry + 1));
    const irx = 1 / (rx * rx), iry = 1 / (ry * ry);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry, dy2 = (y - cy) * (y - cy) * iry;
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const d2 = (x - cx) * (x - cx) * irx + dy2;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const zz = z + nz * 1.1;
        const i = r + x;
        if (zz < dep[i]) continue;
        dep[i] = zz; tag[i] = tId;
        col[i] = rampC(ramp, clamp(0.38 + nz * 0.30 - (x - cx) / rx * 0.18 - ny * 0.32 + bias, 0, 1), x, y, 0.28);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 4.0);
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    // 1) Silky wide cascading sheet of flowing water hair streaming left!
    for (let y = 26 + bob; y <= 92 + bob; y++) {
      const k = (y - (26 + bob)) / 66;
      const sway = Math.sin(ph * 2 - k * 4.2) * (2.0 + k * 7.5);
      const xR = 86 - k * 24 + sway * 0.3;
      const xL = 62 - Math.pow(k, 0.72) * 39 + sway;
      if (y > 76 + bob) {
        // wispy tapered hair locks
        const lock = Math.sin((xL + xR) * 0.2);
        if (lock < -0.5) continue;
      }
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        if (x < 10 || x >= S - 10) continue;
        const u = (x - xL) / Math.max(1, xR - xL);
        const strand = Math.sin(u * 12 + k * 4.5 - ph * 2 * 0.4) * 0.14;
        const v = 0.32 + strand + (1 - k) * 0.26 + (u < 0.18 ? 0.24 : 0);
        const i = y * S + x;
        dep[i] = 1.2 + u * 0.4; tag[i] = 1;
        col[i] = rampC(WATER, clamp(v, 0, 1), x, y, 0.28);
      }
    }
    // Delicate trailing hair lock tips
    ribbon([[34, 70 + bob], [22, 86 + bob + Math.sin(ph * 2 - 2) * 5]], 4.0, 1.2, 1, WATER, true, 0.14);
    ribbon([[48, 76 + bob], [37, 98 + bob + Math.cos(ph * 2 - 1.5) * 5]], 4.5, 1.2, 1, WATER, true, 0.08);

    // 2) Graceful billowing translucent water dress skirt!
    for (let y = 74 + bob; y <= 140 + bob; y++) {
      const k = (y - (74 + bob)) / 66;
      const sway = Math.sin(ph * 2 - k * 3.6) * (2.5 + k * 6.5);
      const cx = 82 + k * 10 + sway;
      const hw = 10 + Math.pow(k, 0.72) * 35;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        if (x < 10 || x >= S - 10 || y >= S - 8) continue;
        const u = (x - cx) / hw;
        if (k > 0.87 && y > 134 + bob + Math.sin(u * 11 + ph * 2) * 5) continue;
        const folds = Math.sin(u * 7.8 - k * 2.1 + ph) * 0.18;
        const v = 0.34 - u * 0.15 - k * 0.10 + folds + (k > 0.84 ? 0.36 : 0);
        const i = y * S + x;
        const zz = 2.0 + (1 - Math.abs(u)) * 1.1;
        if (zz >= dep[i]) { dep[i] = zz; tag[i] = 2; col[i] = rampC(WATER, clamp(v, 0, 1), x, y, 0.30); }
      }
    }

    // Slender translucent neck, waist & delicate bodice facing right
    ribbon([[82, 48 + bob], [82, 57 + bob]], 3.6, 3.8, 3.1, 4, SKIN, false, 0.16);
    ribbon([[80, 56 + bob], [82, 75 + bob]], 7.5, 6.2, 3.2, 4, SKIN, false, 0.10);
    // Layered aqua corset bodice
    ribbon([[79, 59 + bob], [82, 76 + bob]], 7.8, 9.2, 3.5, 5, WATER, true, 0.08);
    // Graceful raised forward arm & lowered rear ribbon arm
    const aw = Math.sin(ph * 2 - 0.6) * 4.5;
    ribbon([[88, 57 + bob], [106, 51 + bob + aw * 0.5], [122, 38 + bob + aw]], 3.1, 1.8, 3.7, 6, SKIN, false, 0.18);
    ribbon([[75, 59 + bob], [60, 72 + bob - aw * 0.4], [46, 84 + bob - aw]], 3.0, 1.8, 3.8, 6, SKIN, false, 0.06);

    // Sweeping sheer aqua ribbon sash arcing behind & across waist
    const sPts = [];
    for (let i = 0; i <= 5; i++) {
      const u = i / 5;
      sPts.push([56 + u * 70, 78 + bob + Math.sin(u * Math.PI * 1.4 - ph * 2) * 12 + u * 24]);
    }
    ribbon(sPts, 3.6, 1.4, 4.2, 3, WATER, true, 0.22);

    // Refined oval head facing right + sculpted water tiara bangs
    disc(85, 38 + bob, 10.5, 12.2, 4.0, 7, SKIN, 0.14);
    ribbon([[75, 32 + bob], [84, 24 + bob], [96, 32 + bob]], 4.8, 2.8, 4.6, 1, WATER, true, 0.22);
    // Delicate crown pearl droplet
    disc(93, 27 + bob, 2.4, 3.0, 5.0, 8, WATER, 0.42);
    // Serene expressive eye facing right
    const ex = 90, ey = 39 + bob;
    col[ey * S + ex] = OUT_D; col[ey * S + ex + 1] = OUT_D;
    col[(ey + 1) * S + ex] = WATER[3]; col[(ey + 1) * S + ex + 1] = PURE;
    col[(ey - 1) * S + ex + 1] = WATER[1];

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          const tId = tag[i], d = dep[i];
          const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.6) ||
                         (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.6) ||
                         (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.6) ||
                         (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.6);
          data[i] = crease ? WATER[1] : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 58 ? OUT_L : OUT_D;
        }
      }
    }

    const drops = [[125, 32, 0], [134, 52, 15], [38, 120, 30], [122, 118, 45]];
    for (const [dx, dy, off] of drops) {
      const u = ph + off * Math.PI / 30;
      const px = Math.round(dx + Math.cos(u) * 3), py = Math.round(dy + bob + Math.sin(u * 2) * 3);
      if (px > 10 && px < S - 10 && py > 10 && py < S - 10) {
        data[py * S + px] = PURE; data[(py + 1) * S + px] = WATER[4];
        data[py * S + px + 1] = WATER[5]; data[(py - 1) * S + px] = WATER[5];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return undine_hi;
},
function(){
const giantscarab_hi = (() => {
  // 黄金の巨大スカラベ  12fps・48コマ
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
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.34) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#18101a"), OUT_L = hex("#583812");
  const GOLD = ["#472808","#7a4a10","#b37516","#de9f24","#f7c942","#ffeb8c","#ffffff"].map(hex);
  const LAPIS = ["#0a143e","#122670","#1e40a6","#366cdc","#6ca8f8","#cce8ff"].map(hex);
  const LEG = ["#24150c","#3f2412","#663d1b","#966128","#c88e3d"].map(hex);
  const EYE = hex("#f24234"), PURE = hex("#ffffff");

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);

  function seg(x1, y1, x2, y2, w1, w2, z, tId, ramp, shade = 0) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const maxW = Math.max(w1, w2);
    const minX = Math.max(8, Math.floor(Math.min(x1, x2) - maxW - 1));
    const maxX = Math.min(S - 9, Math.ceil(Math.max(x1, x2) + maxW + 1));
    const minY = Math.max(8, Math.floor(Math.min(y1, y2) - maxW - 1));
    const maxY = Math.min(S - 9, Math.ceil(Math.max(y1, y2) + maxW + 1));
    for (let y = minY; y <= maxY; y++) {
      const r = y * S;
      for (let x = minX; x <= maxX; x++) {
        const u = clamp(((x - x1) * dx + (y - y1) * dy) / l2, 0, 1);
        const cx = x1 + dx * u, cy = y1 + dy * u, w = w1 + (w2 - w1) * u;
        const dd2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (dd2 > w * w) continue;
        const nz = Math.sqrt(Math.max(0, 1 - dd2 / (w * w)));
        const zz = z + nz * 0.8;
        if (zz < dep[r + x]) continue;
        dep[r + x] = zz; tag[r + x] = tId;
        col[r + x] = rampC(ramp, clamp(0.28 + nz * 0.34 - (x - cx) / (w + 1) * 0.14 - (y - cy) / (w + 1) * 0.32 + shade, 0, 1), x, y, 0.28);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 8) * 1.6);
    const sweepX = 24 + ((t / N) * 116);
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    // 3 far armored beetle legs
    const anchorsFar = [54, 78, 102];
    for (let i = 0; i < 3; i++) {
      const step = Math.sin(ph * 8 + (i === 1 ? 0 : Math.PI));
      const kx = anchorsFar[i] + 5 + step * 3, ky = 90 + bob - Math.max(0, step) * 4;
      const fx = anchorsFar[i] + 12 + step * 7, fy = 122 - Math.max(0, step) * 5;
      seg(anchorsFar[i], 86 + bob, kx, ky, 4.0, 3.3, 0.6, 1, LEG, -0.06);
      seg(kx, ky, fx, fy, 3.2, 1.8, 0.7, 1, LEG, -0.06);
    }

    // Domed gleaming metallic golden elytra shell with carved royal lapis inlaid wing seams & belly plate!
    for (let y = 42 + bob; y <= 104 + bob; y++) {
      for (let x = 22; x <= 108; x++) {
        const nx = (x - 65) / 43;
        const ny = (y - (78 + bob)) / 34;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1 || y > 96 + bob) continue;
        const nz = Math.sqrt(1 - d2);
        const i = y * S + x;
        dep[i] = 3.0 + nz * 3.0; tag[i] = 2;
        const v = 0.24 + nz * 0.36 - nx * 0.16 - ny * 0.42;
        // Rich Egyptian lapis inlaid band around lower wing hem & chevron arcs (gold dominant!)
        const wingBorder = ny > 0.16 && ny < 0.36 && Math.abs(nx) < 0.90;
        const arc = Math.abs(Math.hypot(nx * 1.1, ny + 0.55) - 0.85) < 0.10;
        const flute = Math.sin(nx * Math.PI * 5.0) * 0.08;
        if (wingBorder || (arc && ny < 0.12)) {
          col[i] = rampC(LAPIS, clamp(v + 0.10, 0, 1), x, y, 0.28);
        } else if (ny >= 0.36) {
          col[i] = rampC(LEG, clamp(v, 0, 1), x, y, 0.28);
        } else {
          col[i] = rampC(GOLD, clamp(v + 0.12 + flute, 0, 1), x, y, 0.28);
        }
      }
    }

    // Gleaming royal lapis & gold pronotum neck shield
    for (let y = 46 + bob; y <= 98 + bob; y++) {
      for (let x = 90; x <= 125; x++) {
        const nx = (x - 106) / 18;
        const ny = (y - (76 + bob)) / 26;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1 || y > 95 + bob) continue;
        const nz = Math.sqrt(1 - d2);
        const i = y * S + x;
        dep[i] = 4.2 + nz * 2.2; tag[i] = 3;
        const collar = Math.abs(nx - 0.1) < 0.26 && ny < 0.22;
        const v = 0.26 + nz * 0.36 - nx * 0.14 - ny * 0.40;
        col[i] = collar ? rampC(LAPIS, clamp(v + 0.10, 0, 1), x, y, 0.26) : rampC(GOLD, clamp(v + 0.14, 0, 1), x, y, 0.26);
      }
    }

    // Armored lapis head + fierce red eye + sweeping curved golden rhino-scarab horn!
    seg(117, 79 + bob, 129, 82 + bob, 9.5, 7.6, 4.8, 4, LAPIS, 0.04);
    const horn = [[126, 78 + bob], [139, 71 + bob], [146, 56 + bob], [142, 41 + bob], [134, 34 + bob]];
    for (let s = 0; s < horn.length - 1; s++) {
      seg(horn[s][0], horn[s][1], horn[s + 1][0], horn[s + 1][1], 5.6 - s * 1.15, 4.4 - s * 1.0, 5.2, 5, GOLD, 0.08);
    }
    seg(129, 85 + bob, 141, 86 + bob, 2.8, 1.2, 4.6, 5, GOLD);
    for (let dy = -2; dy <= 1; dy++) {
      for (let dx = -2; dx <= 1; dx++) {
        const px = 126 + dx, py = 78 + bob + dy;
        col[py * S + px] = (dx === -1 && dy === -1) ? PURE : EYE;
        dep[py * S + px] = 7; tag[py * S + px] = 6;
      }
    }

    // 3 near spiked armored beetle legs
    const anchorsNear = [42, 70, 98];
    for (let i = 0; i < 3; i++) {
      const step = Math.sin(ph * 8 + (i === 1 ? Math.PI : 0));
      const hipX = anchorsNear[i], hipY = 92 + bob;
      const kx = hipX - (i === 0 ? 13 : i === 1 ? 2 : -11) + step * 4;
      const ky = 104 + bob - Math.max(0, step) * 5;
      const fx = hipX - (i === 0 ? 21 : i === 1 ? 4 : -22) + step * 9;
      const fy = 130 - Math.max(0, step) * 6;
      seg(hipX, hipY, kx, ky, 4.8, 3.8, 6.2, 7 + i, GOLD, 0.04);
      seg(kx, ky, fx, fy, 3.6, 2.0, 6.4, 7 + i, LEG, 0.04);
      seg(fx, fy, fx + (i === 2 ? 7 : -6), fy + 2, 1.8, 0.9, 6.5, 7 + i, GOLD);
      // Small knee barb
      seg(kx, ky, kx + (i === 2 ? 5 : -5), ky - 3, 1.6, 0.7, 6.5, 7 + i, GOLD);
    }

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          let out = col[i];
          const tId = tag[i], d = dep[i];
          if ((tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.7) ||
              (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.7) ||
              (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.7) ||
              (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.7)) out = OUT_D;
          if ((tId === 2 || tId === 3) && out !== OUT_D) {
            const ds = (x + (y - 68) * 0.65) - sweepX;
            if (Math.abs(ds) < 3.6 && y < 78 + bob) out = Math.abs(ds) < 1.5 ? PURE : GOLD[5];
          }
          data[i] = out;
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 64 ? OUT_L : OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return giantscarab_hi;
},
function(){
const anubisguard_hi = (() => {
  // 遺跡のジャッカル番人  12fps・48コマ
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
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.34) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#100c18"), OUT_L = hex("#36304c");
  const FUR = ["#181622","#242234","#36324c","#504b6d","#736e95","#9f9bc2"].map(hex);
  const GOLD = ["#5a380c","#8a5b14","#c28a20","#ecc03c","#fae070","#fff6b8","#ffffff"].map(hex);
  const BLUE = ["#0f2054","#18388a","#265cbc","#4c8ee6","#8fc6ff"].map(hex);
  const EYE = hex("#f8c638"), PURE = hex("#ffffff");

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);

  function seg(x1, y1, x2, y2, w1, w2, z, tId, ramp, shade = 0) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const maxW = Math.max(w1, w2);
    const minX = Math.max(8, Math.floor(Math.min(x1, x2) - maxW - 1));
    const maxX = Math.min(S - 9, Math.ceil(Math.max(x1, x2) + maxW + 1));
    const minY = Math.max(8, Math.floor(Math.min(y1, y2) - maxW - 1));
    const maxY = Math.min(S - 9, Math.ceil(Math.max(y1, y2) + maxW + 1));
    for (let y = minY; y <= maxY; y++) {
      const r = y * S;
      for (let x = minX; x <= maxX; x++) {
        const u = clamp(((x - x1) * dx + (y - y1) * dy) / l2, 0, 1);
        const cx = x1 + dx * u, cy = y1 + dy * u, w = w1 + (w2 - w1) * u;
        const dd2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (dd2 > w * w) continue;
        const nz = Math.sqrt(Math.max(0, 1 - dd2 / (w * w)));
        const zz = z + nz * 0.9;
        if (zz < dep[r + x]) continue;
        dep[r + x] = zz; tag[r + x] = tId;
        col[r + x] = rampC(ramp, clamp(0.28 + nz * 0.34 - (x - cx) / (w + 1) * 0.24 - (y - cy) / (w + 1) * 0.20 + shade, 0, 1), x, y, 0.28);
      }
    }
  }

  function insidePoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function poly(pts, z, tId, fn) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    for (let y = Math.max(8, Math.floor(y0)); y <= Math.min(S - 9, Math.ceil(y1)); y++) {
      for (let x = Math.max(8, Math.floor(x0)); x <= Math.min(S - 9, Math.ceil(x1)); x++) {
        if (!insidePoly(x, y, pts)) continue;
        const i = y * S + x;
        if (z < dep[i]) continue;
        dep[i] = z; tag[i] = tId;
        col[i] = fn(x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const br = Math.round(Math.sin(ph * 2) * 2.4);
    const spearFlash = (t >= 34 && t <= 42);
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    // Legs & feet
    seg(62, 108, 59, 144, 8.8, 5.8, 2.0, 1, FUR, -0.05);
    seg(88, 108, 93, 144, 8.8, 5.8, 2.2, 2, FUR, 0.06);
    seg(59, 144, 69, 145, 4.8, 3.8, 2.1, 1, FUR);
    seg(93, 144, 105, 145, 4.8, 3.8, 2.3, 2, FUR);
    seg(59, 134, 59, 140, 7.2, 6.6, 2.8, 3, GOLD);
    seg(92, 134, 93, 140, 7.2, 6.6, 2.9, 3, GOLD);

    // Tall golden spear-staff with winged sun-collar
    seg(114, 146, 114, 42, 3.0, 3.0, 3.8, 4, GOLD, 0.08);
    poly([[103, 46], [114, 40], [125, 46], [114, 50]], 4.2, 4, (x, y) =>
      Math.abs(x - 114) < 3 ? rampC(BLUE, 0.52, x, y, 0.2) : rampC(GOLD, 0.68 - (x - 114) * 0.02, x, y, 0.22));
    poly([[114, 15], [123, 34], [114, 42], [105, 34]], 4.4, 5, (x, y) => {
      if (spearFlash) return Math.abs(x - 114) < 3 && y < 38 ? PURE : GOLD[4];
      return rampC(GOLD, clamp((x < 114 ? 0.74 : 0.34) + (40 - y) * 0.008, 0, 1), x, y, 0.28);
    });

    // Royal blue pleated shendyt kilt + gold sash & belt
    poly([[52, 89 + br * 0.3], [98, 89 + br * 0.3], [104, 122], [50, 122]], 3.0, 6, (x, y) =>
      rampC(BLUE, clamp(0.42 - (x - 76) * 0.008 + Math.sin((x - 76) * 0.55) * 0.14, 0, 1), x, y, 0.28));
    poly([[70, 92 + br * 0.3], [84, 92 + br * 0.3], [86, 126], [68, 126]], 3.4, 7, (x, y) =>
      (Math.abs(x - 77) < 4 && y > 96) ? rampC(BLUE, 0.58 - (y - 96) * 0.005, x, y, 0.25) : rampC(GOLD, clamp(0.62 - (x - 77) * 0.02, 0, 1), x, y, 0.25));
    poly([[51, 86 + br * 0.3], [99, 86 + br * 0.3], [99, 95 + br * 0.3], [51, 95 + br * 0.3]], 3.8, 8, (x, y) =>
      rampC(GOLD, clamp(0.64 - (x - 75) * 0.01 - (y - 90) * 0.04, 0, 1), x, y, 0.28));

    // Muscular obsidian torso + striped gold/lapis usekh broad collar
    poly([[54, 54 + br], [96, 54 + br], [90, 88 + br * 0.3], [60, 88 + br * 0.3]], 3.5, 9, (x, y) =>
      rampC(FUR, clamp(0.36 - (x - 75) * 0.008 + (y < 68 + br ? 0.08 : -0.05), 0, 1), x, y, 0.28));
    poly([[48, 52 + br], [102, 52 + br], [95, 74 + br], [76, 78 + br], [55, 74 + br]], 4.2, 10, (x, y) => {
      const d = Math.hypot((x - 76) * 0.9, (y - (52 + br)) * 1.1);
      return (Math.floor(d / 5.5) % 2 === 1 && d > 11 && d < 24)
        ? rampC(BLUE, clamp(0.56 - (x - 76) * 0.01, 0, 1), x, y, 0.25)
        : rampC(GOLD, clamp(0.66 - (x - 76) * 0.01 - (y - 60 - br) * 0.015, 0, 1), x, y, 0.28);
    });

    // Arms & gold bracers
    seg(54, 60 + br, 46, 82 + br, 7.2, 5.8, 4.0, 11, FUR);
    seg(46, 82 + br, 50, 100 + br, 5.4, 4.6, 4.1, 11, FUR);
    seg(47, 88 + br, 49, 95 + br, 6.2, 5.8, 4.5, 12, GOLD);
    seg(96, 60 + br, 108, 72 + br, 7.0, 5.6, 3.6, 13, FUR, 0.06);
    seg(108, 72 + br, 114, 72 + br, 5.4, 4.6, 4.4, 13, FUR, 0.12);
    seg(109, 71 + br, 113, 72 + br, 5.8, 5.8, 4.6, 14, GOLD);

    // Tall sharp jackal ears + nemes headdress + sleek angular jackal snout facing right!
    poly([[60, 44 + br], [56, 11 + br], [68, 32 + br]], 4.0, 15, (x, y) => rampC(FUR, 0.42 - (x - 62) * 0.02, x, y, 0.25));
    poly([[74, 42 + br], [76, 13 + br], [84, 34 + br]], 3.6, 15, (x, y) => rampC(FUR, 0.56 - (x - 78) * 0.02, x, y, 0.25));
    seg(61, 24 + br, 65, 26 + br, 2.0, 2.0, 4.2, 16, GOLD);
    poly([[55, 36 + br], [72, 34 + br], [72, 58 + br], [50, 58 + br]], 3.4, 17, (x, y) =>
      ((y - br) % 8 < 3) ? rampC(GOLD, 0.62, x, y, 0.2) : rampC(BLUE, 0.46, x, y, 0.2));
    // Sculpted angular obsidian jackal head & tapered muzzle
    poly([[69, 32 + br], [84, 33 + br], [105, 42 + br], [102, 46 + br], [82, 48 + br], [69, 46 + br]], 4.7, 18, (x, y) =>
      rampC(FUR, clamp(0.32 + (46 - (y - br)) * 0.022 - (x - 84) * 0.004, 0, 1), x, y, 0.26));
    // Glowing amber eye
    const ex = 82, ey = 38 + br;
    col[ey * S + ex] = EYE; col[ey * S + ex + 1] = EYE; col[ey * S + ex + 2] = PURE;
    col[(ey + 1) * S + ex + 1] = EYE;
    dep[ey * S + ex] = 7; dep[ey * S + ex + 1] = 7; dep[ey * S + ex + 2] = 7; dep[(ey + 1) * S + ex + 1] = 7;
    tag[ey * S + ex] = 19; tag[ey * S + ex + 1] = 19; tag[ey * S + ex + 2] = 19; tag[(ey + 1) * S + ex + 1] = 19;

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          const tId = tag[i], d = dep[i];
          const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.65) ||
                         (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.65) ||
                         (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.65) ||
                         (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.65);
          data[i] = crease ? OUT_D : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 56 ? OUT_L : OUT_D;
        }
      }
    }

    if (spearFlash) {
      const sx = 114, sy = 25, len = (t >= 37 && t <= 39) ? 10 : 6;
      data[sy * S + sx] = PURE;
      for (let k = 1; k <= len; k++) {
        const c = k <= 4 ? PURE : GOLD[4];
        data[sy * S + sx + k] = c; data[sy * S + sx - k] = c;
        data[(sy + k) * S + sx] = c; data[(sy - k) * S + sx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return anubisguard_hi;
},
function(){
const shadowpanther_hi = (() => {
  // 双尾の漆黒魔豹  12fps・60コマ
  const S = 164, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.34) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#0d0b16"), OUT_L = hex("#322c4c");
  const FUR = ["#151222","#221d38","#342d54","#4f4678","#7268a2","#a298ce"].map(hex);
  const WISP = ["#492678","#7e4ac0","#bc82f4","#f2dcff"].map(hex);
  const EMER = ["#0d4f33","#24b86c","#7affac","#e6fff0"].map(hex);

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);

  function seg(x1, y1, x2, y2, w1, w2, z, tId, ramp = FUR, shade = 0) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const maxW = Math.max(w1, w2);
    const minX = Math.max(8, Math.floor(Math.min(x1, x2) - maxW - 1));
    const maxX = Math.min(S - 9, Math.ceil(Math.max(x1, x2) + maxW + 1));
    const minY = Math.max(8, Math.floor(Math.min(y1, y2) - maxW - 1));
    const maxY = Math.min(S - 9, Math.ceil(Math.max(y1, y2) + maxW + 1));
    for (let y = minY; y <= maxY; y++) {
      const r = y * S;
      for (let x = minX; x <= maxX; x++) {
        const u = clamp(((x - x1) * dx + (y - y1) * dy) / l2, 0, 1);
        const cx = x1 + dx * u, cy = y1 + dy * u, w = w1 + (w2 - w1) * u;
        const dd2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (dd2 > w * w) continue;
        const nz = Math.sqrt(Math.max(0, 1 - dd2 / (w * w)));
        const zz = z + nz * 0.9;
        if (zz < dep[r + x]) continue;
        dep[r + x] = zz; tag[r + x] = tId;
        col[r + x] = rampC(ramp, clamp(0.24 + nz * 0.30 - (x - cx) / (w + 1) * 0.14 - (y - cy) / (w + 1) * 0.38 + shade, 0, 1), x, y, 0.28);
      }
    }
  }

  function drawTail(bx, by, phase, archY, spreadX, tId) {
    let px = bx, py = by;
    for (let s = 1; s <= 9; s++) {
      const u = s / 9;
      const nx = bx - u * spreadX - Math.sin(u * Math.PI * 1.15) * 14 + Math.cos(phase - u * 4.2) * (2.5 + u * 6.5);
      const ny = by - u * archY + Math.sin(phase - u * 4.2) * (2.0 + u * 6.0);
      const isTip = u > 0.72;
      seg(px, py, nx, ny, 4.4 * (1 - u * 0.62), 4.0 * (1 - u * 0.68), 1.6 + (tId === 2 ? 0.3 : 0), tId, isTip ? WISP : FUR, isTip ? 0.26 : 0.05);
      px = nx; py = ny;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const crouch = Math.round((Math.sin(ph * 2) * 0.5 + 0.5) * 4.0);
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    drawTail(52, 86 + crouch, ph * 2, 54, 24, 1);
    drawTail(50, 92 + crouch, ph * 2 + 2.3, 24, 30, 2);

    // Far legs darker for crisp silhouette depth
    seg(56, 98 + crouch, 45, 115 + crouch * 0.5, 8.6, 6.0, 1.4, 3, FUR, -0.18);
    seg(45, 115 + crouch * 0.5, 41, 134, 5.6, 4.2, 1.5, 3, FUR, -0.18);
    seg(41, 134, 52, 136, 4.2, 3.6, 1.5, 3, FUR, -0.14);

    seg(100, 94 + crouch, 112, 115 + crouch * 0.5, 8.0, 5.2, 1.5, 4, FUR, -0.18);
    seg(112, 115 + crouch * 0.5, 120, 135, 5.0, 3.8, 1.5, 4, FUR, -0.16);
    seg(120, 135, 129, 136, 3.8, 3.2, 1.6, 4, FUR, -0.12);

    // Sleek sinuous torso & muscular crouched shoulder ridge
    seg(54, 90 + crouch, 78, 93 + crouch, 16.0, 13.8, 2.8, 5, FUR, 0.04);
    seg(78, 93 + crouch, 105, 87 + crouch, 13.8, 16.8, 3.0, 5, FUR, 0.10);
    seg(100, 81 + crouch, 113, 85 + crouch, 13.0, 11.2, 3.2, 5, FUR, 0.18);

    // Near coiled rear leg & stalking foreleg
    seg(54, 94 + crouch, 67, 114 + crouch * 0.5, 12.2, 7.2, 3.8, 6, FUR, 0.08);
    seg(67, 114 + crouch * 0.5, 59, 134, 6.6, 4.8, 3.9, 6, FUR, 0.06);
    seg(59, 134, 71, 136, 4.8, 3.9, 4.0, 6, FUR, 0.08);

    seg(102, 88 + crouch, 95, 112 + crouch * 0.4, 9.6, 6.0, 4.0, 7, FUR, 0.12);
    seg(95, 112 + crouch * 0.4, 107, 134, 5.8, 4.4, 4.1, 7, FUR, 0.12);
    seg(107, 134, 118, 136, 4.4, 3.6, 4.2, 7, FUR, 0.14);

    // Sculpted angular feline neck, head & sharp muzzle
    seg(108, 84 + crouch, 123, 74 + crouch, 11.2, 9.6, 4.2, 8, FUR, 0.12);
    seg(124, 73 + crouch, 134, 74 + crouch, 10.2, 8.6, 4.8, 9, FUR, 0.16);
    seg(132, 74 + crouch, 145, 78 + crouch, 6.4, 3.6, 4.9, 9, FUR, 0.18);
    seg(132, 81 + crouch, 142, 82 + crouch, 4.0, 2.4, 4.6, 9, FUR, 0.06);
    seg(121, 67 + crouch, 114, 56 + crouch, 4.2, 1.2, 4.9, 9, FUR, 0.20);
    seg(127, 65 + crouch, 123, 55 + crouch, 3.6, 1.0, 4.5, 9, FUR, 0.14);

    const ex = 132, ey = 72 + crouch, flash = (t >= 20 && t <= 28);
    col[ey * S + ex] = EMER[2]; col[ey * S + ex + 1] = flash ? EMER[3] : EMER[2]; col[ey * S + ex + 2] = EMER[1];
    col[(ey - 1) * S + ex] = EMER[1]; col[(ey + 1) * S + ex + 1] = EMER[0];
    dep[ey * S + ex] = 8; dep[ey * S + ex + 1] = 8; dep[ey * S + ex + 2] = 8;
    dep[(ey - 1) * S + ex] = 8; dep[(ey + 1) * S + ex + 1] = 8;
    tag[ey * S + ex] = 10; tag[ey * S + ex + 1] = 10; tag[ey * S + ex + 2] = 10;
    tag[(ey - 1) * S + ex] = 10; tag[(ey + 1) * S + ex + 1] = 10;
    col[(81 + crouch) * S + 141] = hex("#e2e6f5");
    dep[(81 + crouch) * S + 141] = 8; tag[(81 + crouch) * S + 141] = 11;

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          const tId = tag[i], d = dep[i];
          const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.65) ||
                         (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.65) ||
                         (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.65) ||
                         (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.65);
          data[i] = crease ? OUT_D : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 86 ? OUT_L : OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shadowpanther_hi;
},
function(){
const carbuncle_hi = (() => {
  // 紅玉の幻獣カーバンクル  12fps・48コマ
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
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.30) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#26162c"), OUT_L = hex("#60486c");
  const FUR = ["#8f8cae","#b0aecc","#cfd0e8","#eaeaf8","#f8f8ff","#ffffff"].map(hex);
  const PINK = ["#cc7e98","#e8a6ba","#facad8","#ffe6ee"].map(hex);
  const RUBY = ["#5c091c","#941432","#ce1c3e","#fc4a66","#ff8ea2","#ffe6ee"].map(hex);
  const EYE = hex("#281e36"), PURE = hex("#ffffff");

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);

  function seg(x1, y1, x2, y2, w1, w2, z, tId, ramp = FUR, shade = 0) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const maxW = Math.max(w1, w2);
    const minX = Math.max(8, Math.floor(Math.min(x1, x2) - maxW - 1));
    const maxX = Math.min(S - 9, Math.ceil(Math.max(x1, x2) + maxW + 1));
    const minY = Math.max(8, Math.floor(Math.min(y1, y2) - maxW - 1));
    const maxY = Math.min(S - 9, Math.ceil(Math.max(y1, y2) + maxW + 1));
    for (let y = minY; y <= maxY; y++) {
      const r = y * S;
      for (let x = minX; x <= maxX; x++) {
        const u = clamp(((x - x1) * dx + (y - y1) * dy) / l2, 0, 1);
        const cx = x1 + dx * u, cy = y1 + dy * u, w = w1 + (w2 - w1) * u;
        const dd2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (dd2 > w * w) continue;
        const nz = Math.sqrt(Math.max(0, 1 - dd2 / (w * w)));
        const zz = z + nz * 0.9;
        if (zz < dep[r + x]) continue;
        dep[r + x] = zz; tag[r + x] = tId;
        col[r + x] = rampC(ramp, clamp(0.42 + nz * 0.32 - (x - cx) / (w + 1) * 0.14 - (y - cy) / (w + 1) * 0.24 + shade, 0, 1), x, y, 0.28);
      }
    }
  }

  function disc(cx, cy, rx, ry, z, tId, ramp = FUR, shade = 0) {
    const x0 = Math.max(8, Math.floor(cx - rx - 1)), x1 = Math.min(S - 9, Math.ceil(cx + rx + 1));
    const y0 = Math.max(8, Math.floor(cy - ry - 1)), y1 = Math.min(S - 9, Math.ceil(cy + ry + 1));
    const irx = 1 / (rx * rx), iry = 1 / (ry * ry);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry, dy2 = (y - cy) * (y - cy) * iry;
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const d2 = (x - cx) * (x - cx) * irx + dy2;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const zz = z + nz * 1.4;
        if (zz < dep[r + x]) continue;
        dep[r + x] = zz; tag[r + x] = tId;
        col[r + x] = rampC(ramp, clamp(0.38 + nz * 0.34 - (x - cx) / rx * 0.18 - ny * 0.28 + shade, 0, 1), x, y, 0.28);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 2.0);
    const earSway = Math.sin(ph * 2 - 0.5) * 4.5;
    const tailSway = Math.sin(ph * 2 + 0.7) * 5.8;
    const rubyGlow = (Math.sin(ph * 4) > 0.40);
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    // Big lush fluffy white curling tail
    seg(68, 120 + bob, 44 + tailSway * 0.4, 108 + bob, 14, 18, 1.0, 1, FUR, -0.06);
    seg(44 + tailSway * 0.4, 108 + bob, 34 + tailSway, 82 + bob, 18, 16, 1.2, 1, FUR, 0.02);
    seg(34 + tailSway, 82 + bob, 40 + tailSway * 1.1, 65 + bob, 15, 7, 1.3, 1, FUR, 0.10);
    disc(46 + tailSway * 0.8, 72 + bob, 8, 9, 1.4, 1, FUR, 0.12);

    // Far ear
    seg(94, 58 + bob, 106 + earSway * 0.8, 22 + bob, 9.5, 4.0, 2.0, 2, FUR, 0.02);
    seg(96, 52 + bob, 105 + earSway * 0.75, 29 + bob, 4.6, 1.8, 2.2, 2, PINK, 0.06);

    // Plump sitting body + chest ruff
    disc(82, 112 + bob, 27, 29, 2.8, 3, FUR, -0.04);
    disc(96, 98 + bob, 16, 16, 3.3, 3, FUR, 0.10);
    disc(74, 128 + bob, 15, 13, 3.6, 4, FUR, 0.02);
    disc(82, 138, 9, 6, 3.8, 4, FUR, 0.06);
    seg(96, 118 + bob, 101, 136, 7.5, 6.2, 3.9, 5, FUR, 0.08);
    disc(106, 138, 8, 5.5, 4.0, 5, FUR, 0.12);

    // Cute rounded head + cheek tuft + muzzle
    disc(96, 72 + bob, 24, 21, 4.6, 6, FUR, 0.08);
    disc(82, 78 + bob, 10, 9, 4.9, 6, FUR, 0.06);
    disc(114, 77 + bob, 10, 8.5, 4.8, 6, FUR, 0.14);

    // Sweeping near ear with pink interior
    seg(79, 56 + bob, 60 + earSway, 19 + bob, 11.2, 4.2, 5.2, 7, FUR, 0.08);
    seg(80, 51 + bob, 64 + earSway * 0.9, 27 + bob, 5.8, 1.9, 5.5, 7, PINK, 0.08);

    // Cute glossy dark eye & blush & nose
    const ex = 104, ey = 74 + bob;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if ((dx * dx) / 14 + (dy * dy) / 24 <= 1) {
          col[(ey + dy) * S + ex + dx] = EYE;
          dep[(ey + dy) * S + ex + dx] = 7.5;
          tag[(ey + dy) * S + ex + dx] = 8;
        }
      }
    }
    col[(ey - 2) * S + ex + 1] = PURE; col[(ey - 2) * S + ex + 2] = PURE;
    col[(ey - 1) * S + ex + 1] = PURE; col[(ey + 2) * S + ex - 1] = hex("#7a6890");
    col[(80 + bob) * S + 97] = PINK[1]; col[(80 + bob) * S + 98] = PINK[1]; col[(81 + bob) * S + 98] = PINK[2];
    col[(77 + bob) * S + 121] = PINK[0]; col[(77 + bob) * S + 122] = PINK[1];
    dep[(77 + bob) * S + 121] = 8; dep[(77 + bob) * S + 122] = 8; tag[(77 + bob) * S + 121] = 9; tag[(77 + bob) * S + 122] = 9;

    // Larger faceted radiant forehead ruby gem!
    const rx = 108, ry = 59 + bob;
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (Math.abs(dx) / 6.2 + Math.abs(dy) / 9.5 > 1) continue;
        const px = rx + dx, py = ry + dy;
        const i = py * S + px;
        dep[i] = 8.2; tag[i] = 10;
        let v = rubyGlow ? 0.76 : 0.48;
        v += (dx < 0 ? 0.16 : -0.14) + (dy < 0 ? 0.14 : -0.12);
        if (Math.abs(dx) < 2 && dy < -2) v = 1.0;
        col[i] = rampC(RUBY, clamp(v, 0, 1), px, py, 0.20);
      }
    }

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          const tId = tag[i], d = dep[i];
          const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.75) ||
                         (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.75) ||
                         (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.75) ||
                         (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.75);
          data[i] = crease ? (tId === 10 ? RUBY[0] : OUT_L) : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 60 ? OUT_L : OUT_D;
        }
      }
    }

    if (rubyGlow) {
      const len = Math.sin(ph * 4) > 0.8 ? 9 : 6;
      data[ry * S + rx] = PURE;
      for (let k = 1; k <= len; k++) {
        const c = k <= 3 ? PURE : RUBY[4];
        data[ry * S + rx + k] = c; data[ry * S + rx - k] = c;
        data[(ry + k) * S + rx] = c; data[(ry - k) * S + rx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return carbuncle_hi;
}
]);
