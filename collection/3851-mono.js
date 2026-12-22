window.pixelBatch("3851-mono",[
function(){
const pothos_vine_mono = (() => {
  // ポトス 1bit 12fps 48コマ
  const S = 156, K = 2.12, OX = 6, OY = 7, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) { L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1; }
  let cur = mkLayer();
  function use(L) { cur = L; }
  const discCache = {};
  function disc(r) {
    const k = Math.round(r * 10);
    if (discCache[k]) return discCache[k];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[k] = o);
  }
  const msk = new Uint8Array(NN), vbuf = new Float32Array(NN);
  function paint(x0, y0, x1, y1, fn, outTh) {
    const L = cur, t = L.t, at = L.a;
    const xa = Math.max(3, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 4, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(3, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 4, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const lx = (x - OX) / K;
        const v = fn(lx, ly, x, y);
        if (v === null || v === undefined) continue;
        const i = y * S + x;
        msk[i] = 1; vbuf[i] = v; hit.push(i);
      }
    }
    if (!hit.length) return;
    if (outTh > 0) {
      const dsc = disc(outTh);
      for (let h = 0; h < hit.length; h++) {
        const i = hit[h];
        if (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S]) {
          for (let k = 0; k < dsc.length; k++) {
            const j = i + dsc[k];
            if (!msk[j] && j >= S && j < NN - S) {
              const jx = j % S;
              if (jx >= 2 && jx <= S - 3) {
                t[j] = 0; at[j] = 1;
                if (jx < L.x0) L.x0 = jx; if (jx > L.x1) L.x1 = jx;
                const jy = (j / S) | 0;
                if (jy < L.y0) L.y0 = jy; if (jy > L.y1) L.y1 = jy;
              }
            }
          }
        }
      }
    }
    for (let h = 0; h < hit.length; h++) {
      const i = hit[h], v = vbuf[i];
      if (v === B) { t[i] = 0; at[i] = 1; }
      else if (v === W) { t[i] = 1; at[i] = 2; }
      else { t[i] = clamp(v, 0, 1); at[i] = 0; }
      msk[i] = 0;
    }
    if (xa < L.x0) L.x0 = xa; if (xb > L.x1) L.x1 = xb;
    if (ya < L.y0) L.y0 = ya; if (yb > L.y1) L.y1 = yb;
  }
  function outRim(L, th) {
    const t = L.t, at = L.a, dsc = disc(th), edge = [];
    const xa = Math.max(2, L.x0), xb = Math.min(S - 3, L.x1);
    const ya = Math.max(2, L.y0), yb = Math.min(S - 3, L.y1);
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = xa; x <= xb; x++) {
        const i = ro + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) edge.push(i);
      }
    }
    for (let h = 0; h < edge.length; h++) {
      const i = edge[h];
      for (let k = 0; k < dsc.length; k++) {
        const j = i + dsc[k];
        if (j >= S * 2 && j < NN - S * 2 && t[j] < 0) {
          const jx = j % S, jy = (j / S) | 0;
          if (jx >= 2 && jx <= S - 3) {
            t[j] = 0; at[j] = 1;
            if (jx < L.x0) L.x0 = jx; if (jx > L.x1) L.x1 = jx;
            if (jy < L.y0) L.y0 = jy; if (jy > L.y1) L.y1 = jy;
          }
        }
      }
    }
  }
  function drawHeartLeaf(cx, cy, size, ang, vp, sheen) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = size * 1.48;
    paint(cx - rad, cy - rad, cx + rad, cy + rad, (lx, ly) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / size;
      const v = (-dx * sa + dy * ca) / size;
      const t = u + 0.35;
      if (t < 0 || t > 1.42) return null;
      if (t < 0.42) {
        const av = Math.abs(v), q = (av - 0.32) / 0.36;
        if (q * q + ((t - 0.30) / 0.30) ** 2 > 1.0) return null;
        if (av < 0.08 && t < 0.16) return null;
      } else {
        const s = (t - 0.42) / 1.0;
        if (Math.abs(v) > 0.68 * Math.pow(1 - s, 0.78)) return null;
      }
      // Mid-rich botanical leaf tone with crisp white marbled variegation
      let tone = 0.48 - 0.16 * (u - 0.25) - 0.14 * (dy / size);
      if (v > 0.32 || u > 0.75) tone -= 0.18;
      if (dx < -size * 0.12 && dy < -size * 0.08) tone += 0.16;
      const av = Math.abs(v);
      // Central vein + subtle curved side veins
      if (av < 0.055 && t > 0.2 && t < 1.2) tone = t < 0.72 ? 0.92 : B;
      else if (av < 0.11 && t > 0.24 && t < 1.05 && Math.abs(((t - 0.22) % 0.26) - 0.04) < 0.045) tone -= 0.22;
      const patch = Math.sin(u * 4.5 + vp * 1.7) * Math.cos(v * 5.2 - vp * 2.1);
      if (patch > 0.56 && v < 0.28) return W;
      if (patch > 0.34 && t > 0.22 && t < 1.26) tone = Math.max(tone, 0.84);
      if (sheen && Math.abs((u - 0.22) + v * 0.7) < 0.15 && t > 0.22 && t < 0.96) return W;
      if (u < 0.26 && v < -0.15 && v > -0.45 && t > 0.2) tone = Math.max(tone, 0.9);
      return tone;
    }, 2.0);
  }
  function drawVine(pts) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      paint(Math.min(x0, x1) - 1.5, Math.min(y0, y1) - 1.5, Math.max(x0, x1) + 1.5, Math.max(y0, y1) + 1.5, (lx, ly) => {
        const f = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
        const px = x0 + dx * f - lx, py = y0 + dy * f - ly;
        if (px * px + py * py > 1.05) return null;
        return py > 0.2 ? 0.2 : 0.58;
      }, 1.8);
    }
  }
  const potL = mkLayer();
  use(potL);
  // White ceramic pot with smooth shading & crisp ink rim
  paint(21, 16, 47, 39.5, (lx, ly) => {
    if (ly < 17 || ly > 38.5) return null;
    const t = (ly - 17) / 21.5;
    const hw = 11.2 - t * 3.2;
    const dx = lx - 34;
    if (Math.abs(dx) > hw) return null;
    if (ly > 36.8 && Math.abs(dx) > hw - 1.3 * (ly - 36.8)) return null;
    const nx = dx / hw;
    let tone = 0.96 - 0.56 * Math.pow(clamp((nx + 0.55) / 1.55, 0, 1), 1.35);
    if (ly < 19.6) tone -= 0.22;
    if (ly > 35.2) tone -= 0.14;
    if (nx < -0.25 && nx > -0.68 && ly > 20 && ly < 34) return W;
    if (Math.abs(ly - 29.5) < 0.45 && nx < 0.55) tone -= 0.18;
    return tone;
  }, 0);
  paint(21, 12.5, 47, 19, (lx, ly) => {
    if (ly < 13 || ly > 18.2) return null;
    const hw = (ly < 14 || ly > 17.2) ? 11.3 : 12.4;
    const dx = lx - 34;
    if (Math.abs(dx) > hw) return null;
    const nx = dx / hw;
    let tone = 0.97 - 0.52 * clamp((nx + 0.5) / 1.5, 0, 1);
    if (ly > 16.9) tone = 0.26;
    else if (ly < 14.9 && nx < -0.1) return W;
    return tone;
  }, 0);
  paint(23, 10.5, 45, 14, (lx, ly) => {
    if (ly < 11 || ly > 13.5) return null;
    const hw = ly < 11.9 ? 8.3 : 10.4;
    if (Math.abs(lx - 34) > hw) return null;
    return ((Math.floor(lx) + Math.floor(ly)) % 3 === 0 || ly < 11.7) ? 0.34 : 0.12;
  }, 0);
  outRim(potL, 2.3);
  // Crisp inner rim divider line below pot lip
  paint(22, 17.8, 46, 18.6, (lx, ly) => Math.abs(lx - 34) <= 11.4 ? B : null, 0);

  const dyn = mkLayer();
  function stampLayer(L) {
    const lt = L.t, la = L.a;
    for (let y = L.y0; y <= L.y1; y++) {
      const ro = y * S;
      for (let x = L.x0; x <= L.x1; x++) {
        const i = ro + x, v = lt[i];
        if (v < 0) continue;
        if (la[i] === 1) px32[i] = BLACK;
        else if (la[i] === 2) px32[i] = WHITE;
        else px32[i] = v > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swL = Math.sin(ph) * 2.1;
    const swR = Math.sin(ph - 0.7) * 2.1;
    const swC = Math.sin(ph + 0.5) * 1.1;
    const shIdx = Math.floor((t / N) * 8);
    px32.fill(0);
    wipe(dyn); use(dyn);
    drawHeartLeaf(28 + swC * 0.4, 11, 6.2, -2.0 + swC * 0.04, 1, shIdx === 1);
    drawHeartLeaf(41 + swC * 0.4, 11, 6.2, -1.1 + swC * 0.04, 2, shIdx === 2);
    stampLayer(dyn);
    stampLayer(potL);
    wipe(dyn); use(dyn);
    drawVine([[25, 16], [19 + swL * 0.25, 22], [14 + swL * 0.5, 31], [12 + swL * 0.8, 41], [14 + swL, 50], [18 + swL * 1.1, 56]]);
    drawVine([[43, 16], [49 + swR * 0.25, 22], [54 + swR * 0.5, 32], [55 + swR * 0.8, 42], [52 + swR, 51], [48 + swR * 1.1, 57]]);
    drawVine([[34, 16], [33 + swC * 0.4, 25], [34 + swC * 0.8, 34], [33 + swC, 42]]);
    drawHeartLeaf(18 + swL * 0.3, 24, 6.8, 2.35 + swL * 0.05, 3, shIdx === 3);
    drawHeartLeaf(12 + swL * 0.65, 35, 7.0, 1.95 + swL * 0.06, 4, shIdx === 4);
    drawHeartLeaf(15 + swL * 0.9, 45, 6.5, 1.4 + swL * 0.07, 5, false);
    drawHeartLeaf(19 + swL * 1.15, 55, 6.0, 1.15 + swL * 0.08, 6, shIdx === 5);
    drawHeartLeaf(50 + swR * 0.3, 24, 6.8, 0.78 + swR * 0.05, 7, shIdx === 2);
    drawHeartLeaf(56 + swR * 0.65, 35, 7.0, 1.18 + swR * 0.06, 8, shIdx === 6);
    drawHeartLeaf(52 + swR * 0.9, 46, 6.5, 1.72 + swR * 0.07, 9, false);
    drawHeartLeaf(47 + swR * 1.15, 56, 6.0, 1.98 + swR * 0.08, 10, shIdx === 7);
    drawHeartLeaf(27 + swC * 0.3, 18, 6.8, 2.15 + swC * 0.04, 11, false);
    drawHeartLeaf(41 + swC * 0.3, 18, 6.8, 0.95 + swC * 0.04, 12, false);
    drawHeartLeaf(34 + swC * 0.25, 12, 7.2, -1.57 + swC * 0.03, 13, shIdx === 0);
    drawHeartLeaf(34 + swC * 0.55, 29, 6.4, 1.62 + swC * 0.05, 14, shIdx === 4);
    drawHeartLeaf(33 + swC, 42, 6.0, 1.52 + swC * 0.07, 15, false);
    stampLayer(dyn);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pothos_vine_mono;
},
function(){
const fiddle_leaf_fig_mono = (() => {
  // ウンベラータ 1bit 12fps 48コマ
  const S = 156, K = 2.25, OX = 1, OY = 4, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) { L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1; }
  const discCache = {};
  function disc(r) {
    const k = Math.round(r * 10);
    if (discCache[k]) return discCache[k];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[k] = o);
  }
  const msk = new Uint8Array(NN), vbuf = new Float32Array(NN);
  function paint(L, x0, y0, x1, y1, fn, outTh) {
    const t = L.t, at = L.a;
    const xa = Math.max(3, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 4, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(3, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 4, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const lx = (x - OX) / K;
        const v = fn(lx, ly);
        if (v === null || v === undefined) continue;
        const i = y * S + x;
        msk[i] = 1; vbuf[i] = v; hit.push(i);
      }
    }
    if (!hit.length) return;
    if (outTh > 0) {
      const dsc = disc(outTh);
      for (let h = 0; h < hit.length; h++) {
        const i = hit[h];
        if (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S]) {
          for (let k = 0; k < dsc.length; k++) {
            const j = i + dsc[k];
            if (!msk[j] && j >= S * 2 && j < NN - S * 2) {
              const jx = j % S, jy = (j / S) | 0;
              if (jx >= 2 && jx <= S - 3) {
                t[j] = 0; at[j] = 1;
                if (jx < L.x0) L.x0 = jx; if (jx > L.x1) L.x1 = jx;
                if (jy < L.y0) L.y0 = jy; if (jy > L.y1) L.y1 = jy;
              }
            }
          }
        }
      }
    }
    for (let h = 0; h < hit.length; h++) {
      const i = hit[h], v = vbuf[i];
      if (v === B) { t[i] = 0; at[i] = 1; }
      else if (v === W) { t[i] = 1; at[i] = 2; }
      else { t[i] = clamp(v, 0, 1); at[i] = 0; }
      msk[i] = 0;
    }
    if (xa < L.x0) L.x0 = xa; if (xb > L.x1) L.x1 = xb;
    if (ya < L.y0) L.y0 = ya; if (yb > L.y1) L.y1 = yb;
  }
  function outRim(L, th) {
    const t = L.t, at = L.a, dsc = disc(th), edge = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) {
      for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
        const i = y * S + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) edge.push(i);
      }
    }
    for (let h = 0; h < edge.length; h++) {
      const i = edge[h];
      for (let k = 0; k < dsc.length; k++) {
        const j = i + dsc[k];
        if (j >= S * 2 && j < NN - S * 2 && t[j] < 0) {
          const jx = j % S, jy = (j / S) | 0;
          if (jx >= 2 && jx <= S - 3) {
            t[j] = 0; at[j] = 1;
            if (jx < L.x0) L.x0 = jx; if (jx > L.x1) L.x1 = jx;
            if (jy < L.y0) L.y0 = jy; if (jy > L.y1) L.y1 = jy;
          }
        }
      }
    }
  }
  function makeLeafLayer(cx, cy, size, ang) {
    const L = mkLayer();
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = size * 1.48;
    const tMap = new Float32Array(NN).fill(-1);
    paint(L, cx - rad, cy - rad, cx + rad, cy + rad, (lx, ly) => {
      const dx = lx - cx, dy = ly - cy;
      const u = (dx * ca + dy * sa) / size;
      const v = (-dx * sa + dy * ca) / size;
      const tt = u + 0.44;
      if (tt < 0 || tt > 1.38) return null;
      if (tt < 0.48) {
        const av = Math.abs(v), q = (av - 0.38) / 0.44;
        if (q * q + ((tt - 0.38) / 0.38) ** 2 > 1.0) return null;
        if (av < 0.08 && tt < 0.16) return null;
      } else {
        const s = (tt - 0.48) / 0.9;
        if (Math.abs(v) > 0.82 * Math.pow(1 - s, 0.72)) return null;
      }
      const x = Math.round(OX + lx * K), y = Math.round(OY + ly * K);
      const px = x, py = y;
      let tone = 0.72 - 0.22 * (dy / size) - 0.12 * (dx / size);
      if (dx < -size * 0.15 && dy < -size * 0.12) tone += 0.16;
      if (dy > size * 0.56 || (u > 0.72 && v > 0.15)) tone -= 0.2;
      const av = Math.abs(v);
      const mainV = av < 0.065 && tt > 0.16 && tt < 1.24;
      const sideV = tt > 0.28 && tt < 1.08 && Math.abs(av - ((tt - 0.22) % 0.27) * 1.85) < 0.055;
      const idx = py * S + px;
      if (idx >= 0 && idx < NN) {
        if (mainV) tMap[idx] = tt / 1.3 + 10;
        else if (sideV) tMap[idx] = tt / 1.3 + 20;
        else tMap[idx] = tt / 1.3;
      }
      if (mainV) return 0.95;
      if (sideV) return 0.22;
      return tone;
    }, 2.1);
    return { L, tMap };
  }
  // Trunk with organic woodcut bark lines
  const trunkL = mkLayer();
  paint(trunkL, 18, 20, 50, 61, (lx, ly) => {
    if (ly < 26 || ly > 59.5) return null;
    if (ly > 56.8) {
      const dx = lx - 31;
      const rh = 58.6 - Math.abs(dx) * 0.24;
      if (Math.abs(dx) <= 5.6 && ly >= rh - 1.1 && ly <= rh + 1.5) {
        return dx > 1.3 ? 0.25 : dx < -2 ? 0.65 : 0.44;
      }
    }
    const tt = (58 - ly) / 32;
    const cx = 33 + Math.sin(tt * Math.PI * 1.25 - 0.55) * 4.8;
    const r = ly > 54 ? 2.6 + (ly - 54) * 0.42 : (2.25 - tt * 0.55);
    const dx = lx - cx;
    if (Math.abs(dx) > r) return null;
    const nx = dx / r;
    let tone = 0.54 - 0.34 * nx;
    if (nx < -0.58 && (Math.floor(ly * 1.2) % 3 === 0)) tone = 0.85;
    if (Math.abs(Math.sin(ly * 0.9 + nx * 2)) < 0.14 && nx > -0.2) tone -= 0.26;
    return tone;
  }, 0);
  const branches = [[[32, 42], [24, 37], [19, 34]], [[36, 36], [44, 32], [49, 29]], [[35, 28], [29, 21]], [[37, 29], [44, 22]]];
  for (const segs of branches) {
    for (let i = 0; i < segs.length - 1; i++) {
      const [x0, y0] = segs[i], [x1, y1] = segs[i + 1];
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      paint(trunkL, Math.min(x0, x1) - 1.5, Math.min(y0, y1) - 1.5, Math.max(x0, x1) + 1.5, Math.max(y0, y1) + 1.5, (lx, ly) => {
        const f = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
        const px = x0 + dx * f - lx, py = y0 + dy * f - ly;
        if (px * px + py * py > 0.95) return null;
        return py > 0.15 ? 0.22 : 0.62;
      }, 0);
    }
  }
  outRim(trunkL, 2.2);

  const leavesBack = [
    makeLeafLayer(25, 22, 10.6, -2.18),
    makeLeafLayer(44, 21, 10.2, -0.78),
    makeLeafLayer(34, 17, 10.8, -1.52),
  ];
  const leavesFront = [
    makeLeafLayer(19, 34, 9.8, 2.75),
    makeLeafLayer(49, 31, 10.0, 0.28),
    makeLeafLayer(29, 30, 8.8, 1.95),
    makeLeafLayer(41, 39, 8.5, 0.72),
  ];
  const dOffBack = [[-1.1, -0.2], [1.1, -0.06], [0, 0]];
  const dOffFront = [[0, -0.28], [-1.1, 0.06], [1.1, -0.14], [0, 0.14]];

  function drawLeaf(obj, dyPx, sheenPos) {
    const L = obj.L, lt = L.t, la = L.a, tm = obj.tMap;
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dyPx;
      if (Y < 2 || Y >= S - 2) continue;
      const ro = y * S, dro = Y * S;
      for (let x = L.x0; x <= L.x1; x++) {
        const i = ro + x, v = lt[i];
        if (v < 0) continue;
        const j = dro + x;
        if (la[i] === 1) { px32[j] = BLACK; continue; }
        let tv = v;
        const m = tm[i];
        if (m >= 10 && m < 20) {
          const dS = Math.abs((m - 10) - sheenPos);
          if (dS < 0.16) { px32[j] = WHITE; continue; }
          if (dS < 0.30) tv = 0.96;
        } else if (m >= 20) {
          const dS = Math.abs((m - 20) - sheenPos);
          if (dS < 0.15) { px32[j] = WHITE; continue; }
          if (dS < 0.28) tv = 0.85;
        } else if (m >= 0 && Math.abs(m - sheenPos) < 0.09) {
          tv = Math.min(1, tv + 0.32);
        }
        px32[j] = tv > THR[((Y & 7) << 3) | (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  function stampLayer(L) {
    const lt = L.t, la = L.a;
    for (let y = L.y0; y <= L.y1; y++) {
      const ro = y * S;
      for (let x = L.x0; x <= L.x1; x++) {
        const i = ro + x, v = lt[i];
        if (v < 0) continue;
        if (la[i] === 1) px32[i] = BLACK;
        else if (la[i] === 2) px32[i] = WHITE;
        else px32[i] = v > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const dy = [Math.round(Math.sin(ph) * 2.5), Math.round(Math.sin(ph - 1.1) * 2.5), Math.round(Math.sin(ph + 1.1) * 2.5)];
    const shW = (t / N) * 1.8 - 0.3;
    px32.fill(0);
    drawLeaf(leavesBack[0], dy[1], shW - 0.2);
    drawLeaf(leavesBack[1], dy[2], shW - 0.06);
    drawLeaf(leavesBack[2], dy[0], shW);
    stampLayer(trunkL);
    drawLeaf(leavesFront[0], dy[0], shW - 0.28);
    drawLeaf(leavesFront[1], dy[1], shW + 0.06);
    drawLeaf(leavesFront[2], dy[2], shW - 0.14);
    drawLeaf(leavesFront[3], dy[0], shW + 0.14);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fiddle_leaf_fig_mono;
},
function(){
const pachira_tree_mono = (() => {
  // パキラ 1bit 12fps 48コマ
  const S = 156, K = 2.12, OX = 6, OY = 6, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  function disc(r) {
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return o;
  }
  const dOut = disc(2.0);
  function outRim(L) {
    const t = L.t, at = L.a, edge = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) {
      const ro = y * S;
      for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
        const i = ro + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) edge.push(i);
      }
    }
    for (let h = 0; h < edge.length; h++) {
      const i = edge[h];
      for (let k = 0; k < dOut.length; k++) {
        const j = i + dOut[k];
        if (j >= S * 2 && j < NN - S * 2 && t[j] < 0) {
          const jx = j % S, jy = (j / S) | 0;
          if (jx >= 2 && jx <= S - 3) {
            t[j] = 0; at[j] = 1;
            if (jx < L.x0) L.x0 = jx; if (jx > L.x1) L.x1 = jx;
            if (jy < L.y0) L.y0 = jy; if (jy > L.y1) L.y1 = jy;
          }
        }
      }
    }
  }
  // Pre-bake braided pachira trunk
  const trunkL = mkLayer();
  const yStart = Math.round(OY + 31 * K), yEnd = Math.round(OY + 59.5 * K);
  for (let py = yEnd; py >= yStart; py--) {
    const ly = (py - OY) / K;
    const tt = clamp((59 - ly) / 28, 0, 1);
    const amp = 4.6 - tt * 1.4, freq = Math.PI * 3.1;
    const strands = [0, 1, 2].map(idx => {
      const a = tt * freq + idx * (Math.PI * 2 / 3);
      return { x: 34 + Math.sin(a) * amp, z: Math.cos(a) };
    });
    strands.sort((a, b) => a.z - b.z);
    for (const st of strands) {
      const r = ly > 55 ? 2.7 + (ly - 55) * 0.25 : 2.3;
      const cxPx = OX + st.x * K, rPx = r * K, brPx = (r + 0.95) * K;
      const xa = Math.max(3, Math.floor(cxPx - brPx)), xb = Math.min(S - 4, Math.ceil(cxPx + brPx));
      for (let px = xa; px <= xb; px++) {
        const ad = Math.abs(px - cxPx), i = py * S + px;
        if (ad <= rPx) {
          const nx = (px - cxPx) / rPx;
          let tone = st.z < -0.15 ? 0.22 : (0.56 - 0.34 * nx);
          if (st.z >= -0.15 && nx < -0.55) tone = st.z > 0.35 ? 0.88 : 0.72;
          if (py % 9 === 0 && nx > 0) tone -= 0.14;
          trunkL.t[i] = clamp(tone, 0, 1); trunkL.a[i] = 0;
        } else if (ad <= brPx) {
          trunkL.t[i] = 0; trunkL.a[i] = 1;
        }
        if (px < trunkL.x0) trunkL.x0 = px; if (px > trunkL.x1) trunkL.x1 = px;
      }
    }
    if (py < trunkL.y0) trunkL.y0 = py; if (py > trunkL.y1) trunkL.y1 = py;
  }
  outRim(trunkL);
  // Pre-bake collar at top of braid
  for (let py = Math.round(OY + 25.5 * K); py <= Math.round(OY + 31.5 * K); py++) {
    for (let px = Math.round(OX + 30.8 * K); px <= Math.round(OX + 37.2 * K); px++) {
      const lx = (px - OX) / K, i = py * S + px;
      trunkL.t[i] = lx < 33 ? 0.7 : lx > 35 ? 0.25 : 0.48; trunkL.a[i] = 0;
      if (px < trunkL.x0) trunkL.x0 = px; if (px > trunkL.x1) trunkL.x1 = px;
    }
  }
  // Pre-bake each palmate cluster (normal + sheen versions) for instant rotated compositing
  function buildCluster(cx0, cy0, baseAng, size, shine) {
    const L = mkLayer();
    const ox = OX + cx0 * K, oy = OY + cy0 * K;
    const x0 = 34, y0 = 28, dx = cx0 - x0, dy = cy0 - y0, L2 = dx * dx + dy * dy || 1;
    // Petiole
    const sx0 = Math.round(OX + Math.min(x0, cx0) * K) - 4, sx1 = Math.round(OX + Math.max(x0, cx0) * K) + 4;
    const sy0 = Math.round(OY + Math.min(y0, cy0) * K) - 4, sy1 = Math.round(OY + Math.max(y0, cy0) * K) + 4;
    const stL = mkLayer();
    for (let y = sy0; y <= sy1; y++) {
      const ly = (y - OY) / K;
      for (let x = sx0; x <= sx1; x++) {
        const lx = (x - OX) / K;
        const f = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
        const qx = x0 + dx * f - lx, qy = y0 + dy * f - ly;
        if (qx * qx + qy * qy <= 0.85) {
          const i = y * S + x;
          stL.t[i] = qy > 0.1 ? 0.25 : 0.55; stL.a[i] = 0;
          if (x < stL.x0) stL.x0 = x; if (x > stL.x1) stL.x1 = x;
          if (y < stL.y0) stL.y0 = y; if (y > stL.y1) stL.y1 = y;
        }
      }
    }
    outRim(stL);
    const spread = [-1.22, -0.62, 0.0, 0.62, 1.22];
    const lens = [0.76, 0.94, 1.08, 0.94, 0.76];
    for (let li = 0; li < 5; li++) {
      const len = size * lens[li], wid = size * 0.22, ang = baseAng + spread[li];
      const ca = Math.cos(ang), sa = Math.sin(ang), rad = (len + wid + 1) * K;
      const lf = mkLayer();
      const xa = Math.max(3, Math.floor(ox - rad)), xb = Math.min(S - 4, Math.ceil(ox + rad));
      const ya = Math.max(3, Math.floor(oy - rad)), yb = Math.min(S - 4, Math.ceil(oy + rad));
      for (let y = ya; y <= yb; y++) {
        const dly = (y - OY) / K - cy0;
        for (let x = xa; x <= xb; x++) {
          const dlx = (x - OX) / K - cx0;
          const u = dlx * ca + dly * sa, v = -dlx * sa + dly * ca;
          if (u < 0 || u > len) continue;
          const tt = u / len, hw = wid * Math.sin(Math.pow(tt, 0.72) * Math.PI);
          if (Math.abs(v) > hw) continue;
          let tone = 0.56 - 0.18 * (v / Math.max(0.5, hw));
          if (tt > 0.84 || (dly > 1 && v > 0.1)) tone -= 0.2;
          if (Math.abs(v) < 0.36 && tt > 0.14 && tt < 0.84) tone = 0.9;
          let ink = 0;
          if (shine && (li === 1 || li === 2) && tt > 0.24 && tt < 0.64 && v < 0.12 && v > -hw * 0.55) { tone = 1; ink = 2; }
          const i = y * S + x;
          lf.t[i] = clamp(tone, 0, 1); lf.a[i] = ink;
          if (x < lf.x0) lf.x0 = x; if (x > lf.x1) lf.x1 = x;
          if (y < lf.y0) lf.y0 = y; if (y > lf.y1) lf.y1 = y;
        }
      }
      outRim(lf);
      for (let y = lf.y0; y <= lf.y1; y++) {
        const ro = y * S;
        for (let x = lf.x0; x <= lf.x1; x++) {
          const i = ro + x;
          if (lf.t[i] >= 0) {
            L.t[i] = lf.t[i]; L.a[i] = lf.a[i];
            if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
            if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
          }
        }
      }
    }
    // Center dot
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4) {
      const i = (Math.round(oy) + dy) * S + (Math.round(ox) + dx);
      L.t[i] = 1; L.a[i] = 2;
    }
    return { L, stL, ox, oy };
  }
  const defs = [
    [25, 21, -2.05, 13.5],
    [43, 21, -1.08, 13.5],
    [18, 30, 2.75, 12.8],
    [50, 30, 0.38, 12.8],
    [34, 23, -1.57, 14.5],
  ];
  const clusters = defs.map(d => [buildCluster(...d, false), buildCluster(...d, true)]);

  function stampStatic(L, dxPx, dyPx) {
    const lt = L.t, la = L.a;
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dyPx;
      if (Y < 2 || Y >= S - 2) continue;
      const ro = y * S, dro = Y * S;
      for (let x = L.x0; x <= L.x1; x++) {
        const i = ro + x, v = lt[i];
        if (v < 0) continue;
        const X = x + dxPx;
        if (X < 2 || X >= S - 2) continue;
        const j = dro + X;
        if (la[i] === 1) px32[j] = BLACK;
        else if (la[i] === 2) px32[j] = WHITE;
        else px32[j] = v > THR[((Y & 7) << 3) | (X & 7)] ? WHITE : BLACK;
      }
    }
  }
  function stampRot(L, ang, px0, py0, dxPx, dyPx) {
    const lt = L.t, la = L.a, ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - px0, cy = (k & 2 ? L.y1 : L.y0) - py0;
      const X = px0 + dxPx + cx * ca - cy * sa, Y = py0 + dyPx + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(e));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(f));
    for (let Y = ya; Y <= yb; Y++) {
      const ry = Y - py0 - dyPx, dro = Y * S, ty = (Y & 7) << 3;
      for (let X = xa; X <= xb; X++) {
        const rx = X - px0 - dxPx;
        const sx = Math.round(px0 + rx * ca + ry * sa);
        const sy = Math.round(py0 - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i];
        if (v < 0) continue;
        const j = dro + X;
        if (la[i] === 1) px32[j] = BLACK;
        else if (la[i] === 2) px32[j] = WHITE;
        else px32[j] = v > THR[ty | (X & 7)] ? WHITE : BLACK;
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swL = Math.sin(ph) * 1.4, swR = Math.sin(ph - 0.8) * 1.4, swT = Math.sin(ph + 0.6) * 1.1;
    const sh = Math.floor((t / N) * 6);
    px32.fill(0);
    const c0 = clusters[0][sh === 1 ? 1 : 0], c1 = clusters[1][sh === 4 ? 1 : 0];
    stampStatic(c0.stL, Math.round(swL * 0.5 * K), 0);
    stampRot(c0.L, swL * 0.08, c0.ox, c0.oy, Math.round(swL * 0.5 * K), 0);
    stampStatic(c1.stL, Math.round(swR * 0.5 * K), 0);
    stampRot(c1.L, swR * 0.08, c1.ox, c1.oy, Math.round(swR * 0.5 * K), 0);
    stampStatic(trunkL, 0, 0);
    const c2 = clusters[2][sh === 2 ? 1 : 0], c3 = clusters[3][sh === 5 ? 1 : 0], c4 = clusters[4][sh === 0 ? 1 : 0];
    stampStatic(c2.stL, Math.round(swL * 0.8 * K), Math.round(Math.abs(swL) * 0.4 * K));
    stampRot(c2.L, swL * 0.08, c2.ox, c2.oy, Math.round(swL * 0.8 * K), Math.round(Math.abs(swL) * 0.4 * K));
    stampStatic(c3.stL, Math.round(swR * 0.8 * K), Math.round(Math.abs(swR) * 0.4 * K));
    stampRot(c3.L, swR * 0.08, c3.ox, c3.oy, Math.round(swR * 0.8 * K), Math.round(Math.abs(swR) * 0.4 * K));
    stampStatic(c4.stL, Math.round(swT * 0.6 * K), 0);
    stampRot(c4.L, swT * 0.08, c4.ox, c4.oy, Math.round(swT * 0.6 * K), 0);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pachira_tree_mono;
},
function(){
const staghorn_fern_mono = (() => {
  // ビカクシダ 1bit 12fps 48コマ
  const S = 156, K = 2.15, OX = 5, OY = 5, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bTone = new Float32Array(NN).fill(-1);
  const bInk = new Uint8Array(NN);
  const dOut = (() => {
    const o = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4.4) o.push(dy * S + dx);
    return o;
  })();
  // Pre-bake plaque + shield fronds into static pixel array
  const staticPx = new Uint32Array(NN);
  function putB(x, y, v, ink) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    const i = y * S + x; bTone[i] = v; bInk[i] = ink;
  }
  function rimB(out) {
    const e = [];
    for (let y = 3; y < S - 3; y++) {
      const ro = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = ro + x;
        if (bTone[i] >= 0 && (bTone[i - 1] < 0 || bTone[i + 1] < 0 || bTone[i - S] < 0 || bTone[i + S] < 0)) e.push(i);
      }
    }
    for (let h = 0; h < e.length; h++) {
      const i = e[h];
      for (let k = 0; k < out.length; k++) {
        const j = i + out[k];
        if (bTone[j] < 0) { bTone[j] = 0; bInk[j] = 1; }
      }
    }
    for (let i = 0; i < NN; i++) {
      if (bTone[i] < 0) continue;
      const x = i % S, y = (i / S) | 0;
      staticPx[i] = bInk[i] === 1 ? BLACK : bInk[i] === 2 ? WHITE : (bTone[i] > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK);
      bTone[i] = -1; bInk[i] = 0;
    }
  }
  for (let y = Math.round(OY + 9 * K); y <= Math.round(OY + 47 * K); y++) {
    const ly = (y - OY) / K;
    for (let x = Math.round(OX + 18 * K); x <= Math.round(OX + 50 * K); x++) {
      const lx = (x - OX) / K;
      const dx = Math.max(0, Math.abs(lx - 34) - 12), dy = Math.max(0, Math.abs(ly - 28) - 15);
      if (dx * dx + dy * dy > 10.5) continue;
      if (Math.hypot(lx - 34, ly - 13.2) < 1.15) { putB(x, y, 0, 1); continue; }
      if (Math.hypot(lx - 34, ly - 12.1) < 0.7) { putB(x, y, 1, 2); continue; }
      let tone = 0.28;
      if (lx > 45 || ly > 43) tone = 0.14;
      else if (ly <= 12) tone = 0.62;
      else if (lx <= 22) tone = 0.48;
      const gr = Math.sin(lx * 1.65 + Math.sin(ly * 0.28) * 1.9);
      if (gr > 0.68) tone += 0.18; else if (gr < -0.78) tone -= 0.12;
      putB(x, y, clamp(tone, 0, 1), 0);
    }
  }
  rimB(dOut);
  for (const [cx, cy, rx, ry, bt] of [[30, 27, 10.5, 11.5, 0.52], [39, 27, 10.2, 11.0, 0.42], [34, 30, 9.2, 8.8, 0.66]]) {
    for (let y = Math.round(OY + (cy - ry - 2) * K); y <= Math.round(OY + (cy + ry + 2) * K); y++) {
      const ly = (y - OY) / K, dy = ly - cy;
      for (let x = Math.round(OX + (cx - rx - 2) * K); x <= Math.round(OX + (cx + rx + 2) * K); x++) {
        const lx = (x - OX) / K, dx = lx - cx;
        const ang = Math.atan2(dy, dx);
        const sc = 1 + (dy < 0 ? 0.08 * Math.sin(ang * 5) : 0);
        const d = Math.hypot(dx / (rx * sc), dy / (ry * sc));
        if (d > 1.0) continue;
        let tone = bt;
        if (d > 0.76 && dy > 0) tone -= 0.2;
        else if (d < 0.72 && dx < 0 && dy < 0) tone += 0.18;
        if (d > 0.18 && d < 0.92 && Math.abs(Math.sin(ang * 4)) < 0.11) tone -= 0.26;
        putB(x, y, clamp(tone, 0, 1), 0);
      }
    }
    rimB(dOut);
  }
  // Fast centerline-stamped antler fronds with crisp black outlines + frosty sheen
  const fMark = new Uint8Array(NN);
  function stampBranch(pts, w0, w1, sheenT) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const steps = 18;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps, gT = (i + f) / n;
        const cx = OX + (ax + (bx - ax) * f) * K;
        const cy = OY + (ay + (by - ay) * f) * K;
        const r = (w0 + (w1 - w0) * gT) * K;
        const rO = r + 2.0, ir = Math.ceil(rO);
        const r2 = r * r, rO2 = rO * rO;
        const dS = Math.abs(gT - sheenT);
        const isHi = dS < 0.09, isMid = dS < 0.20;
        const icx = Math.round(cx), icy = Math.round(cy);
        for (let dy = -ir; dy <= ir; dy++) {
          const Y = icy + dy;
          if (Y < 2 || Y >= S - 2) continue;
          const ro = Y * S, ddy = Y - cy;
          for (let dx = -ir; dx <= ir; dx++) {
            const X = icx + dx;
            if (X < 2 || X >= S - 2) continue;
            const ddx = X - cx, d2 = ddx * ddx + ddy * ddy;
            if (d2 > rO2) continue;
            const idx = ro + X;
            if (d2 <= r2) {
              let c;
              if (isHi) c = WHITE;
              else {
                let tone = 0.72 - 0.18 * (ddx / r) - 0.2 * (ddy / r);
                if (ddx > r * 0.35 || ddy > r * 0.45) tone = 0.36;
                if (isMid && tone < 0.9) tone = 0.9;
                c = tone > THR[((Y & 7) << 3) | (X & 7)] ? WHITE : BLACK;
              }
              px32[idx] = c;
              fMark[idx] = 2;
            } else if (fMark[idx] === 0) {
              px32[idx] = BLACK;
              fMark[idx] = 1;
            }
          }
        }
      }
    }
  }
  function flushMark() { fMark.fill(0); }
  function drawAntler(side, sw, sheenT) {
    const s1 = sw * 1.1, s2 = sw * 1.8;
    stampBranch([[34 + side * 3, 30], [34 + side * 10, 34], [34 + side * 16 + s1 * 0.5, 43], [34 + side * 17 + s1, 52]], 3.1, 2.2, sheenT);
    stampBranch([[34 + side * 16 + s1 * 0.5, 43], [34 + side * 21 + s2 * 0.7, 50], [34 + side * 24 + s2, 57]], 2.2, 1.4, sheenT);
    stampBranch([[34 + side * 16 + s1 * 0.5, 43], [34 + side * 12 + s2 * 0.6, 51], [34 + side * 10 + s2 * 0.9, 59]], 2.1, 1.3, sheenT);
    stampBranch([[34 + side * 10, 34], [34 + side * 19 + s1 * 0.6, 36], [34 + side * 25 + s1, 40]], 2.0, 1.2, sheenT);
    flushMark();
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swL = Math.sin(ph) * 1.4, swR = Math.sin(ph - 0.9) * 1.4, swC = Math.sin(ph + 0.5) * 1.1;
    const sheenT = (t / N) * 1.5 - 0.25;
    px32.set(staticPx);
    stampBranch([[34, 31], [33 + swC * 0.5, 40], [31 + swC, 50], [29 + swC * 1.2, 57]], 2.8, 1.5, sheenT);
    stampBranch([[33 + swC * 0.5, 41], [38 + swC * 0.8, 49], [40 + swC * 1.1, 56]], 2.1, 1.3, sheenT);
    flushMark();
    drawAntler(-1, swL, sheenT - 0.1);
    drawAntler(1, swR, sheenT + 0.1);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return staghorn_fern_mono;
},
function(){
const lithops_plant_mono = (() => {
  // リトープス 1bit 12fps 48コマ
  const S = 156, K = 2.48, OX = -4, OY = -3, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) { L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1; }
  const discCache = {};
  function disc(r) {
    const k = Math.round(r * 10);
    if (discCache[k]) return discCache[k];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[k] = o);
  }
  const msk = new Uint8Array(NN), vbuf = new Float32Array(NN);
  function paint(L, x0, y0, x1, y1, fn, outTh) {
    const t = L.t, at = L.a;
    const xa = Math.max(3, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 4, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(3, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 4, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const lx = (x - OX) / K;
        const v = fn(lx, ly);
        if (v === null || v === undefined) continue;
        const i = y * S + x;
        msk[i] = 1; vbuf[i] = v; hit.push(i);
      }
    }
    if (!hit.length) return;
    if (outTh > 0) {
      const dsc = disc(outTh);
      for (let h = 0; h < hit.length; h++) {
        const i = hit[h];
        if (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S]) {
          for (let k = 0; k < dsc.length; k++) {
            const j = i + dsc[k];
            if (!msk[j] && j >= S * 2 && j < NN - S * 2) {
              const jx = j % S, jy = (j / S) | 0;
              if (jx >= 2 && jx <= S - 3) {
                t[j] = 0; at[j] = 1;
                if (jx < L.x0) L.x0 = jx; if (jx > L.x1) L.x1 = jx;
                if (jy < L.y0) L.y0 = jy; if (jy > L.y1) L.y1 = jy;
              }
            }
          }
        }
      }
    }
    for (let h = 0; h < hit.length; h++) {
      const i = hit[h], v = vbuf[i];
      if (v === B) { t[i] = 0; at[i] = 1; }
      else if (v === W) { t[i] = 1; at[i] = 2; }
      else { t[i] = clamp(v, 0, 1); at[i] = 0; }
      msk[i] = 0;
    }
    if (xa < L.x0) L.x0 = xa; if (xb > L.x1) L.x1 = xb;
    if (ya < L.y0) L.y0 = ya; if (yb > L.y1) L.y1 = yb;
  }
  function drawPebble(L, cx, cy, rx, h, baseTone, gap, seed) {
    paint(L, cx - rx - 1, cy - 9, cx + rx + 1, cy + h + 1, (lx, ly) => {
      const dx = lx - cx, dy = ly - cy;
      // Flat mottled oval top face
      const topD = Math.hypot(dx / rx, (dy + 1) / 6.8);
      if (topD <= 1.0) {
        if (Math.abs(dx) <= gap) return Math.abs(dx) < 0.55 ? B : 0.12;
        const mottle = Math.sin(dx * 0.85 + seed) * Math.cos(dy * 1.15 - dx * 0.35);
        let tone = baseTone + 0.22;
        if (mottle > 0.38) tone -= 0.3;
        else if (dy < -1 && dx < 0 && mottle < -0.1) tone += 0.18;
        else if (topD > 0.82) tone -= 0.16;
        return tone;
      }
      // Plump tapered stone-like body
      if (dy < 0 || dy > h) return null;
      const tt = dy / h;
      const ws = tt < 0.72 ? 1.0 - tt * 0.14 : Math.max(0.45, 0.90 - (tt - 0.72) * 1.45);
      const hw = rx * ws;
      if (Math.abs(dx) > hw) return null;
      const nx = dx / hw;
      if (Math.abs(dx) < 0.48 && dy < 10.5) return dy < 5.5 ? B : 0.14;
      let tone = baseTone - 0.24 * nx - 0.18 * Math.max(0, tt - 0.5);
      if (nx < -0.45 && tt < 0.55) tone += 0.16;
      return tone;
    }, 2.3);
  }
  const pebblesL = mkLayer();
  drawPebble(pebblesL, 43, 35, 13, 18, 0.42, 0.9, 7);   // darker red-brown pebble right
  drawPebble(pebblesL, 25, 38, 14, 19, 0.64, 1.0, 2);   // lighter grey-green pebble left

  const dyn = mkLayer();
  function drawDaisy(cx, cy, openAmt) {
    // Calyx stem
    paint(dyn, cx - 2, cy + 2, cx + 2, cy + 10, (lx, ly) => {
      if (ly < cy + 2.5 || ly > cy + 9.5 || Math.abs(lx - cx + 0.3) > 1.1) return null;
      return lx < cx - 0.2 ? 0.65 : 0.25;
    }, 1.8);
    // 16 bright radiating daisy petals
    const nP = 16;
    const len = 3.8 + openAmt * 8.2;
    const maxR = len + 3;
    for (let i = 0; i < nP; i++) {
      const a = (i / nP) * Math.PI * 2;
      const dxD = Math.cos(a), dyD = Math.sin(a) * (0.62 + openAmt * 0.22) - (1 - openAmt) * 0.55;
      const x1 = cx + dxD * len, y1 = cy + dyD * len - 0.3 * (1 - openAmt);
      paint(dyn, Math.min(cx, x1) - 2, Math.min(cy, y1) - 2, Math.max(cx, x1) + 2, Math.max(cy, y1) + 2, (lx, ly) => {
        const vx = x1 - cx, vy = y1 - cy, L2 = vx * vx + vy * vy || 1;
        const f = clamp(((lx - cx) * vx + (ly - cy) * vy) / L2, 0, 1);
        const curveY = Math.sin(f * Math.PI) * 1.4 * (1 - openAmt);
        const px = cx + vx * f - lx, py = cy + vy * f - curveY - ly;
        const w = (f > 0.18 && f < 0.92) ? 1.15 : 0.72;
        if (px * px + py * py > w * w) return null;
        if (f > 0.6) return W;
        return (f < 0.28 || (i % 2 === 1 && dyD > 0.2)) ? 0.56 : 0.88;
      }, 1.5);
    }
    // Crisp stippled center disk
    const cr = 2.4 + openAmt * 1.4;
    paint(dyn, cx - cr - 1, cy - cr - 1, cx + cr + 1, cy + cr + 1, (lx, ly) => {
      const d = Math.hypot((lx - cx) / cr, (ly - cy) / (cr * 0.78));
      if (d > 1.0) return null;
      if (d < 0.55 && ly < cy + 0.5) return W;
      return ly < cy ? 0.76 : 0.38;
    }, 1.8);
    void maxR;
  }
  function stampLayer(L) {
    const lt = L.t, la = L.a;
    for (let y = L.y0; y <= L.y1; y++) {
      const ro = y * S;
      for (let x = L.x0; x <= L.x1; x++) {
        const i = ro + x, v = lt[i];
        if (v < 0) continue;
        if (la[i] === 1) px32[i] = BLACK;
        else if (la[i] === 2) px32[i] = WHITE;
        else px32[i] = v > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const openAmt = 0.28 + 0.72 * (0.5 - 0.5 * Math.cos(ph));
    px32.fill(0);
    stampLayer(pebblesL);
    wipe(dyn);
    drawDaisy(25, 28 - openAmt * 6, openAmt);
    stampLayer(dyn);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lithops_plant_mono;
},
function(){
const string_of_pearls_mono = (() => {
  // グリーンネックレス 1bit 12fps 48コマ
  const S = 156, K = 2.15, OX = 5, OY = 6, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) { L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1; }
  const discCache = {};
  function disc(r) {
    const k = Math.round(r * 10);
    if (discCache[k]) return discCache[k];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[k] = o);
  }
  const msk = new Uint8Array(NN), vbuf = new Float32Array(NN);
  function paint(L, x0, y0, x1, y1, fn, outTh) {
    const t = L.t, at = L.a;
    const xa = Math.max(3, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 4, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(3, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 4, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const lx = (x - OX) / K;
        const v = fn(lx, ly);
        if (v === null || v === undefined) continue;
        const i = y * S + x;
        msk[i] = 1; vbuf[i] = v; hit.push(i);
      }
    }
    if (!hit.length) return;
    if (outTh > 0) {
      const dsc = disc(outTh);
      for (let h = 0; h < hit.length; h++) {
        const i = hit[h];
        if (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S]) {
          for (let k = 0; k < dsc.length; k++) {
            const j = i + dsc[k];
            if (!msk[j] && j >= S * 2 && j < NN - S * 2) {
              const jx = j % S, jy = (j / S) | 0;
              if (jx >= 2 && jx <= S - 3) {
                t[j] = 0; at[j] = 1;
                if (jx < L.x0) L.x0 = jx; if (jx > L.x1) L.x1 = jx;
                if (jy < L.y0) L.y0 = jy; if (jy > L.y1) L.y1 = jy;
              }
            }
          }
        }
      }
    }
    for (let h = 0; h < hit.length; h++) {
      const i = hit[h], v = vbuf[i];
      if (v === B) { t[i] = 0; at[i] = 1; }
      else if (v === W) { t[i] = 1; at[i] = 2; }
      else { t[i] = clamp(v, 0, 1); at[i] = 0; }
      msk[i] = 0;
    }
    if (xa < L.x0) L.x0 = xa; if (xb > L.x1) L.x1 = xb;
    if (ya < L.y0) L.y0 = ya; if (yb > L.y1) L.y1 = yb;
  }
  const dyn = mkLayer();
  function drawPearl(cx, cy, r, gloss) {
    paint(dyn, cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (lx, ly) => {
      const dx = lx - cx, dy = ly - cy, d = Math.hypot(dx, dy);
      if (d > r) return null;
      const nx = dx / r, ny = dy / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let tone = 0.25 + 0.65 * clamp(-0.48 * nx - 0.52 * ny + 0.62 * nz, 0, 1);
      if (nx + ny > 0.78) tone = 0.12;
      if (gloss && Math.hypot(nx + 0.34, ny + 0.34) < 0.34) return W;
      if (Math.hypot(nx + 0.32, ny + 0.32) < 0.24) return W;
      return tone;
    }, 2.15);
  }
  function drawStrand(xTop, yTop, curveX, swayPh, lenCount, stepY, rBase, glossIdx) {
    const pts = [];
    for (let i = 0; i < lenCount; i++) {
      const f = i / (lenCount - 1);
      pts.push([xTop + Math.sin(f * Math.PI * 0.85) * curveX + Math.sin(swayPh) * (f * f * 5.8), yTop + i * stepY]);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      paint(dyn, Math.min(x0, x1) - 1, Math.min(y0, y1) - 1, Math.max(x0, x1) + 1, Math.max(y0, y1) + 1, (lx, ly) => {
        const f = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
        const px = x0 + dx * f - lx, py = y0 + dy * f - ly;
        return px * px + py * py <= 0.42 ? B : null;
      }, 0.9);
    }
    for (let i = 0; i < pts.length; i++) {
      const [bx, by] = pts[i];
      const r = rBase - (i === pts.length - 1 ? 1.0 : i === pts.length - 2 ? 0.35 : 0);
      const side = i === 0 ? 0 : (i % 2 === 0 ? -1.4 : 1.4);
      drawPearl(bx + side, by, r, (i + glossIdx) % 3 === 0);
    }
  }
  const topCluster = [[25, 16, 4.0], [43, 16, 4.0], [29, 12, 4.3], [39, 12, 4.3], [34, 11, 4.6], [34, 16, 4.2]];
  function stampLayer(L) {
    const lt = L.t, la = L.a;
    for (let y = L.y0; y <= L.y1; y++) {
      const ro = y * S;
      for (let x = L.x0; x <= L.x1; x++) {
        const i = ro + x, v = lt[i];
        if (v < 0) continue;
        if (la[i] === 1) px32[i] = BLACK;
        else if (la[i] === 2) px32[i] = WHITE;
        else px32[i] = v > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const gIdx = Math.floor((t / N) * 8);
    px32.fill(0);
    wipe(dyn);
    drawStrand(27, 15, -9.5, ph - 0.5, 6, 6.8, 4.4, gIdx);
    drawStrand(41, 15, 9.5, ph + 0.5, 7, 6.5, 4.4, gIdx + 2);
    drawStrand(34, 15, 2.5, ph, 8, 6.1, 4.6, gIdx + 1);
    for (let i = 0; i < topCluster.length; i++) {
      const [pxX, pyY, pr] = topCluster[i];
      drawPearl(pxX, pyY, pr, (i + gIdx) % 3 === 0);
    }
    stampLayer(dyn);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return string_of_pearls_mono;
},
function(){
const air_plant_mono = (() => {
  // エアプランツ 1bit 12fps 48コマ
  const S = 156, K = 2.26, OX = 4, OY = 4, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  // Pre-bake rootless bulb base
  const bulbPx = [];
  for (let y = Math.round(OY + 38 * K); y <= Math.round(OY + 55 * K); y++) {
    const ly = (y - OY) / K, dy = ly - 46;
    for (let x = Math.round(OX + 24 * K); x <= Math.round(OX + 42 * K); x++) {
      const lx = (x - OX) / K, dx = lx - 33;
      if (dy < -6 || dy > 7) continue;
      const w = dy > 2 ? 6.5 - (dy - 2) * 1.15 : 6.0 + dy * 0.35;
      if (Math.abs(dx) > w + 0.9) continue;
      if (Math.abs(dx) > w || dy < -5.1 || dy > 6.1) {
        bulbPx.push([y * S + x, BLACK]);
      } else {
        let tone = dy > 3 ? (dx < -1 ? 0.56 : 0.24) : (dx > 2 ? 0.26 : dx < 0 ? 0.8 : 0.52);
        bulbPx.push([y * S + x, tone > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK]);
      }
    }
  }
  const fMark = new Uint8Array(NN);
  const touched = new Int32Array(12000);
  function drawCurvedLeaf(bx, by, len, startAng, curl, wBase, sheenPos, lightLeaf) {
    let tLen = 0;
    const steps = 36;
    let x = bx, y = by;
    const segLen = len / steps;
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const a = startAng + curl * f * f;
      const nx = -Math.sin(a), ny = Math.cos(a);
      const w = (wBase * Math.pow(1 - f, 0.85) + 0.35) * K;
      const wO = w + 2.0;
      const cx = OX + x * K, cy = OY + y * K;
      const dS = Math.abs(f - sheenPos);
      const iw = Math.ceil(wO);
      for (let s = -iw; s <= iw; s++) {
        const as = Math.abs(s);
        const X = Math.round(cx + nx * s), Y = Math.round(cy + ny * s);
        if (X < 2 || X >= S - 2 || Y < 2 || Y >= S - 2) continue;
        // Fill 2x2 around spine sample for gap-free raster
        for (let oy = 0; oy <= 1; oy++) for (let ox = 0; ox <= 1; ox++) {
          const px = X + ox, py = Y + oy;
          if (px >= S - 2 || py >= S - 2) continue;
          const idx = py * S + px;
          if (as <= w) {
            let c;
            if (f > 0.87 || (dS < 0.08 && s <= 0)) c = WHITE;
            else {
              let tone = lightLeaf ? 0.64 : 0.48;
              if (s > w * 0.35 || f < 0.16) tone = 0.25;
              else if (f > 0.62) tone = 0.84;
              else if (s < -w * 0.25) tone = 0.72;
              if (dS < 0.20) tone = Math.max(tone, 0.88);
              c = tone > THR[((py & 7) << 3) | (px & 7)] ? WHITE : BLACK;
            }
            px32[idx] = c;
            if (!fMark[idx]) touched[tLen++] = idx;
            fMark[idx] = 2;
          } else if (!fMark[idx]) {
            px32[idx] = BLACK;
            fMark[idx] = 1;
            touched[tLen++] = idx;
          }
        }
      }
      x += Math.cos(a) * segLen;
      y += Math.sin(a) * segLen;
    }
    for (let i = 0; i < tLen; i++) fMark[touched[i]] = 0;
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const br = Math.sin(ph) * 0.11;
    const sh = (t / N) * 1.4 - 0.15;
    px32.fill(0);
    drawCurvedLeaf(31, 44, 24, -2.05 - br * 0.5, -0.50, 2.9, sh - 0.2, false);
    drawCurvedLeaf(35, 44, 24, -1.08 + br * 0.5, 0.50, 2.9, sh - 0.1, false);
    drawCurvedLeaf(33, 44, 26, -1.58, 0.16 * Math.sin(ph), 3.3, sh, true);
    drawCurvedLeaf(29, 45, 22, -2.75 - br, -0.90 - br, 2.8, sh - 0.25, true);
    drawCurvedLeaf(37, 45, 22, -0.40 + br, 0.90 + br, 2.8, sh - 0.05, true);
    drawCurvedLeaf(29, 47, 19, 2.95 + br * 0.7, -0.70, 2.5, sh + 0.15, false);
    drawCurvedLeaf(37, 47, 19, 0.20 - br * 0.7, 0.70, 2.5, sh + 0.15, false);
    for (let i = 0; i < bulbPx.length; i++) px32[bulbPx[i][0]] = bulbPx[i][1];
    drawCurvedLeaf(30, 45, 22, -2.35 - br * 0.75, -0.80 - br * 0.45, 2.8, sh - 0.15, true);
    drawCurvedLeaf(36, 45, 22, -0.80 + br * 0.75, 0.80 + br * 0.45, 2.8, sh + 0.05, true);
    drawCurvedLeaf(32, 45, 18, -1.85 - br * 0.4, -0.48, 2.6, sh - 0.05, true);
    drawCurvedLeaf(34, 45, 18, -1.30 + br * 0.4, 0.48, 2.6, sh + 0.12, true);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return air_plant_mono;
},
function(){
const baobab_tree_mono = (() => {
  // バオバブの木 1bit 12fps 48コマ
  const S = 156, K = 2.18, OX = 4, OY = 5, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) { L.t.fill(-1); L.a.fill(0); L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1; }
  const discCache = {};
  function disc(r) {
    const k = Math.round(r * 10);
    if (discCache[k]) return discCache[k];
    const o = [], rr = r * r + 0.01, n = Math.ceil(r);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx * dx + dy * dy <= rr) o.push(dy * S + dx);
    return (discCache[k] = o);
  }
  const msk = new Uint8Array(NN), vbuf = new Float32Array(NN);
  function paint(L, x0, y0, x1, y1, fn, outTh) {
    const t = L.t, at = L.a;
    const xa = Math.max(3, Math.floor(OX + x0 * K) - 1), xb = Math.min(S - 4, Math.ceil(OX + x1 * K) + 1);
    const ya = Math.max(3, Math.floor(OY + y0 * K) - 1), yb = Math.min(S - 4, Math.ceil(OY + y1 * K) + 1);
    if (xb < xa || yb < ya) return;
    const hit = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const lx = (x - OX) / K;
        const v = fn(lx, ly);
        if (v === null || v === undefined) continue;
        const i = y * S + x;
        msk[i] = 1; vbuf[i] = v; hit.push(i);
      }
    }
    if (!hit.length) return;
    if (outTh > 0) {
      const dsc = disc(outTh);
      for (let h = 0; h < hit.length; h++) {
        const i = hit[h];
        if (!msk[i - 1] || !msk[i + 1] || !msk[i - S] || !msk[i + S]) {
          for (let k = 0; k < dsc.length; k++) {
            const j = i + dsc[k];
            if (!msk[j] && j >= S * 2 && j < NN - S * 2) {
              const jx = j % S, jy = (j / S) | 0;
              if (jx >= 2 && jx <= S - 3) {
                t[j] = 0; at[j] = 1;
                if (jx < L.x0) L.x0 = jx; if (jx > L.x1) L.x1 = jx;
                if (jy < L.y0) L.y0 = jy; if (jy > L.y1) L.y1 = jy;
              }
            }
          }
        }
      }
    }
    for (let h = 0; h < hit.length; h++) {
      const i = hit[h], v = vbuf[i];
      if (v === B) { t[i] = 0; at[i] = 1; }
      else if (v === W) { t[i] = 1; at[i] = 2; }
      else { t[i] = clamp(v, 0, 1); at[i] = 0; }
      msk[i] = 0;
    }
    if (xa < L.x0) L.x0 = xa; if (xb > L.x1) L.x1 = xb;
    if (ya < L.y0) L.y0 = ya; if (yb > L.y1) L.y1 = yb;
  }
  function outRim(L, th) {
    const t = L.t, at = L.a, dsc = disc(th), edge = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) {
      for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
        const i = y * S + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) edge.push(i);
      }
    }
    for (let h = 0; h < edge.length; h++) {
      const i = edge[h];
      for (let k = 0; k < dsc.length; k++) {
        const j = i + dsc[k];
        if (j >= S * 2 && j < NN - S * 2 && t[j] < 0) {
          const jx = j % S, jy = (j / S) | 0;
          if (jx >= 2 && jx <= S - 3) {
            t[j] = 0; at[j] = 1;
            if (jx < L.x0) L.x0 = jx; if (jx > L.x1) L.x1 = jx;
            if (jy < L.y0) L.y0 = jy; if (jy > L.y1) L.y1 = jy;
          }
        }
      }
    }
  }
  const trunkL = mkLayer();
  paint(trunkL, 19, 25, 49, 61, (lx, ly) => {
    if (ly < 26 || ly > 60) return null;
    const tt = (60 - ly) / 34;
    const flare = tt < 0.16 ? (0.16 - tt) * 20 : 0;
    const hw = 10.5 - tt * 2.2 + Math.sin(tt * Math.PI * 0.9) * 1.6 + flare;
    const dx = lx - 34;
    if (Math.abs(dx) > hw) return null;
    if (ly > 59 && Math.abs(dx) > hw * 0.88) return null;
    const nx = dx / hw;
    let tone = 0.44 - 0.30 * nx;
    if (nx < -0.58 && ly > 30 && ly < 56) tone = 0.72;
    if (ly > 58) tone -= 0.18;
    // Woodcut vertical furrowed bark grooves
    if (Math.abs(Math.abs(dx) - 3.0) < 0.38 && ly > 29 && ly < 55) return B;
    if (Math.abs(dx + 0.8) < 0.32 && ly > 34 && ly < 51 && (Math.floor(ly) % 2 === 0)) return B;
    if (Math.abs(dx - 6.2) < 0.35 && ly > 36 && ly < 54) return B;
    if (Math.abs(dx + 6.4) < 0.35 && ly > 38 && ly < 56 && Math.sin(ly * 0.6) > -0.2) return 0.25;
    return tone;
  }, 0);
  const branches = [
    [[27, 29], [20, 24], [15, 21]], [[22, 26], [20, 18]],
    [[31, 27], [28, 18], [26, 15]], [[35, 27], [38, 17], [40, 15]],
    [[41, 29], [48, 24], [53, 21]], [[46, 26], [48, 18]],
  ];
  for (const segs of branches) {
    for (let i = 0; i < segs.length - 1; i++) {
      const [x0, y0] = segs[i], [x1, y1] = segs[i + 1];
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      paint(trunkL, Math.min(x0, x1) - 3, Math.min(y0, y1) - 3, Math.max(x0, x1) + 3, Math.max(y0, y1) + 3, (lx, ly) => {
        const f = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
        const r = 2.6 - ((i + f) / segs.length) * 1.45;
        const px = lx - (x0 + dx * f), py = ly - (y0 + dy * f);
        if (px * px + py * py > r * r) return null;
        return py < 0 && px < 0 ? 0.68 : py > 0.3 ? 0.2 : 0.44;
      }, 0);
    }
  }
  outRim(trunkL, 2.3);

  function addPuff(L, cx, cy, rx, ry) {
    paint(L, cx - rx - 2, cy - ry - 2, cx + rx + 2, cy + ry + 2, (lx, ly) => {
      const dx = lx - cx, dy = ly - cy;
      const bump = 1 + 0.14 * Math.sin(Math.atan2(dy, dx) * 5 + cx * 0.4);
      const d = Math.hypot(dx / (rx * bump), dy / (ry * bump));
      if (d > 1.0) return null;
      let tone = 0.62;
      if (dy > ry * 0.32 || (dx > rx * 0.32 && dy > 0)) tone = 0.3;
      else if (dy < -ry * 0.42 && dx < rx * 0.25) tone = 0.94;
      else if (dy < -ry * 0.12) tone = 0.8;
      if (d > 0.72 && dy > 0) tone -= 0.15;
      return tone;
    }, 0);
  }
  const backL = mkLayer();
  addPuff(backL, 23, 14, 8.5, 5.5);
  addPuff(backL, 45, 14, 8.5, 5.5);
  addPuff(backL, 34, 12, 10.5, 5.8);
  outRim(backL, 2.2);

  const frontL = mkLayer();
  addPuff(frontL, 17, 20, 6.8, 4.6);
  addPuff(frontL, 51, 20, 6.8, 4.6);
  addPuff(frontL, 26, 17, 6.8, 4.4);
  addPuff(frontL, 42, 17, 6.8, 4.4);
  addPuff(frontL, 34, 15, 7.6, 4.5);
  outRim(frontL, 2.2);

  const blossomL = mkLayer();
  paint(blossomL, 43, 24, 51, 32, (lx, ly) => {
    const dx = lx - 47, dy = ly - 28;
    if (Math.abs(dx) < 0.45 && dy >= -3.5 && dy <= -1) return B;
    if (Math.hypot(dx, dy - 0.8) < 0.9) return 0.52;
    const d = Math.hypot(dx / 2.6, dy / 1.8);
    if (d <= 1.0 && dy > -1.3) return dy > 0.9 ? 0.72 : W;
    return null;
  }, 1.8);

  function stampLayer(L, oxPx) {
    const lt = L.t, la = L.a;
    for (let y = L.y0; y <= L.y1; y++) {
      const ro = y * S;
      for (let x = L.x0; x <= L.x1; x++) {
        const i = ro + x, v = lt[i];
        if (v < 0) continue;
        const X = x + oxPx;
        if (X < 2 || X >= S - 2) continue;
        const j = ro + X;
        if (la[i] === 1) px32[j] = BLACK;
        else if (la[i] === 2) px32[j] = WHITE;
        else px32[j] = v > THR[((y & 7) << 3) | (X & 7)] ? WHITE : BLACK;
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sw1 = Math.round(Math.sin(ph) * 2.8);
    const swB = Math.round(Math.sin(ph - 0.6) * 3.0);
    px32.fill(0);
    stampLayer(backL, sw1);
    stampLayer(trunkL, 0);
    stampLayer(frontL, sw1);
    stampLayer(blossomL, swB);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return baobab_tree_mono;
},
function(){
const agave_plant_mono = (() => {
  // アガベ 1bit 12fps 48コマ
  const S = 156, K = 2.3, OX = 2, OY = 3, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const fMark = new Uint8Array(NN);
  const touched = new Int32Array(12000);
  function drawSword(bx, by, len, wid, ang, curve, sheenPos, young) {
    let tLen = 0;
    const steps = 38;
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const a = ang + curve * f * f;
      const cx = OX + (bx + Math.cos(a) * len * f) * K;
      const cy = OY + (by + Math.sin(a) * len * f) * K;
      const nx = -Math.sin(a), ny = Math.cos(a);
      const hw = wid * (f < 0.28 ? 0.72 + f : Math.pow(1 - (f - 0.28) / 0.72, 0.85)) * K;
      const hwO = hw + 2.0, iw = Math.ceil(hwO);
      const dS = Math.abs(f - sheenPos);
      for (let s = -iw; s <= iw; s++) {
        const as = Math.abs(s);
        const X = Math.round(cx + nx * s), Y = Math.round(cy + ny * s);
        for (let oy = 0; oy <= 1; oy++) for (let ox = 0; ox <= 1; ox++) {
          const px = X + ox, py = Y + oy;
          if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) continue;
          const idx = py * S + px;
          if (as <= hw) {
            let c;
            if (f > 0.89) c = BLACK;
            else if (dS < 0.08 && s <= hw * 0.2) c = WHITE;
            else {
              let tone = 0.42;
              if (s > hw * 0.35 || f < 0.14) tone = 0.18;
              else if (s < -hw * 0.2) tone = 0.65;
              else if (as < 1.3 && f > 0.2 && f < 0.78) tone = young ? 0.82 : 0.62;
              if (dS < 0.18 && s < 0) tone = Math.max(tone, 0.86);
              c = tone > THR[((py & 7) << 3) | (px & 7)] ? WHITE : BLACK;
            }
            px32[idx] = c;
            if (!fMark[idx]) touched[tLen++] = idx;
            fMark[idx] = 2;
          } else if (!fMark[idx]) {
            px32[idx] = BLACK;
            fMark[idx] = 1;
            touched[tLen++] = idx;
          }
        }
      }
      if (k > 5 && k < steps - 4 && k % 7 === 0 && hw >= 4.0) {
        for (const side of [-1, 1]) {
          const tx = Math.round(cx + nx * side * (hw + 2.0));
          const ty = Math.round(cy + ny * side * (hw + 2.0));
          for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
            const jx = tx + dx, jy = ty + dy;
            if (jx < 2 || jx >= S - 2 || jy < 2 || jy >= S - 2) continue;
            const d2 = dx * dx + dy * dy, j = jy * S + jx;
            if (d2 <= 1.2) { px32[j] = WHITE; if (!fMark[j]) touched[tLen++] = j; fMark[j] = 2; }
            else if (d2 <= 4.1 && !fMark[j]) { px32[j] = BLACK; fMark[j] = 1; touched[tLen++] = j; }
          }
        }
      }
    }
    for (let i = 0; i < tLen; i++) fMark[touched[i]] = 0;
  }
  const bx = 33, by = 49;
  const basePx = [];
  for (let y = Math.round(OY + by * K); y <= Math.round(OY + (by + 6.2) * K); y++) {
    const dy = (y - OY) / K - by;
    const hw = 10 - dy * 1.4;
    for (let x = Math.round(OX + (bx - hw - 1) * K); x <= Math.round(OX + (bx + hw + 1) * K); x++) {
      const dx = (x - OX) / K - bx;
      if (Math.abs(dx) > hw + 0.9 || dy > 5.8) continue;
      if (Math.abs(dx) > hw || dy > 4.9) basePx.push([y * S + x, BLACK]);
      else {
        const tone = dy > 3 || dx > 3 ? 0.18 : 0.38;
        basePx.push([y * S + x, tone > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK]);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const rise = (0.5 - 0.5 * Math.cos(ph)) * 2.2;
    const sh = (t / N) * 1.6 - 0.3;
    px32.fill(0);
    drawSword(bx - 2, by, 23, 5.0, -2.92, 0.08, sh - 0.25, false);
    drawSword(bx + 2, by, 23, 5.0, -0.22, -0.08, sh - 0.2, false);
    drawSword(bx - 3, by - 1, 23, 5.2, -2.42, -0.10, sh - 0.15, false);
    drawSword(bx + 3, by - 1, 23, 5.2, -0.72, 0.10, sh - 0.1, false);
    drawSword(bx - 2, by - 2, 26, 5.0, -1.96, -0.06, sh - 0.05, true);
    drawSword(bx + 2, by - 2, 26, 5.0, -1.18, 0.06, sh + 0.02, true);
    drawSword(bx, by - 3 - rise, 28 + rise * 0.5, 4.8, -1.57, 0.0, sh, true);
    drawSword(bx - 3, by + 1, 18, 5.0, -2.62, -0.16, sh + 0.05, false);
    drawSword(bx + 3, by + 1, 18, 5.0, -0.52, 0.16, sh + 0.08, false);
    drawSword(bx, by + 2, 14, 5.5, -1.57, 0.0, sh + 0.15, false);
    for (let i = 0; i < basePx.length; i++) px32[basePx[i][0]] = basePx[i][1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return agave_plant_mono;
},
function(){
const rafflesia_flower_mono = (() => {
  // ラフレシア 1bit 12fps 48コマ
  const S = 156, K = 2.22, OX = 3, OY = 3, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const cx = 34, cy = 36;
  const spots = [];
  for (let p = 0; p < 5; p++) {
    const arr = [];
    for (let k = 0; k < 7; k++) arr.push([0.24 + ((k * 0.13 + p * 0.05) % 0.62), Math.sin(k * 2.4 + p * 1.9) * 0.48, k % 3 === 0 ? 1.9 : 1.25]);
    spots.push(arr);
  }
  // Pre-bake 5 lush fleshy petals with white wart spots + crisp ink borders
  const angles = [
    [0, -Math.PI * 0.5],
    [1, -Math.PI * 0.5 - 1.26],
    [2, -Math.PI * 0.5 + 1.26],
    [3, -Math.PI * 0.5 - 2.52],
    [4, -Math.PI * 0.5 + 2.52],
  ];
  const petalList = angles.map(([pIdx, ang]) => {
    const len = 25.5, wid = 16.2, ySq = 0.86;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tBuf = new Float32Array(NN).fill(-1);
    const aBuf = new Uint8Array(NN);
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    const xa = Math.max(4, Math.floor(OX + (cx - 31) * K)), xb = Math.min(S - 5, Math.ceil(OX + (cx + 31) * K));
    const ya = Math.max(4, Math.floor(OY + (cy - 27) * K)), yb = Math.min(S - 5, Math.ceil(OY + (cy + 27) * K));
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K, sy = (ly - cy) / ySq;
      for (let x = xa; x <= xb; x++) {
        const lx = (x - OX) / K, sx = lx - cx;
        const u = (sx * ca + sy * sa) / len, v = (-sx * sa + sy * ca) / wid;
        if (u < 0.05 || u > 1.0) continue;
        const tt = (u - 0.05) / 0.95;
        const hw = Math.sin(Math.pow(tt, 0.56) * Math.PI * 0.96) * 0.98;
        if (Math.abs(v) > hw) continue;
        let tone = 0.44, ink = 0;
        if (ly - cy > 6 || (u > 0.7 && v > 0.15) || u < 0.26) tone = 0.24;
        else if (ly - cy < -4 && Math.abs(v) < 0.55) tone = 0.72;
        else if (u > 0.2 && u < 0.72 && ly - cy < 4) tone = 0.58;
        if (hw - Math.abs(v) < 0.09 && ly - cy < 0) tone = Math.max(tone, 0.8);
        for (const [su, sv, sr] of spots[pIdx]) {
          const d = Math.hypot((u - su) * len, (v - sv) * wid);
          if (d <= sr) { tone = d < sr * 0.68 ? 1 : 0.78; ink = d < sr * 0.68 ? 2 : 0; break; }
        }
        const i = y * S + x;
        tBuf[i] = tone; aBuf[i] = ink;
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    const edge = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (tBuf[i] >= 0 && (tBuf[i - 1] < 0 || tBuf[i + 1] < 0 || tBuf[i - S] < 0 || tBuf[i + S] < 0)) edge.push(i);
    }
    const pix = [];
    const seen = new Uint8Array(NN);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (tBuf[i] >= 0) {
        const c = aBuf[i] === 2 ? WHITE : (tBuf[i] > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK);
        pix.push([x, y, c]); seen[i] = 2;
      }
    }
    for (let h = 0; h < edge.length; h++) {
      const ex = edge[h] % S, ey = (edge[h] / S) | 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 4.4) continue;
        const nx = ex + dx, ny = ey + dy;
        const j = ny * S + nx;
        if (nx >= 2 && nx < S - 2 && ny >= 2 && ny < S - 2 && !seen[j]) {
          pix.push([nx, ny, BLACK]); seen[j] = 1;
        }
      }
    }
    // Sort ink before interior? Actually keep ink+interior in one list stamped in order
    const out = [], inn = [];
    for (const p of pix) (p[2] === BLACK && seen[p[1] * S + p[0]] === 1 ? out : inn).push(p);
    return { ca, sa, out, inn };
  });
  // Pre-bake central diaphragm collar
  const collar = [];
  for (let y = Math.round(OY + (cy - 13) * K); y <= Math.round(OY + (cy + 13) * K); y++) {
    const ly = (y - OY) / K, dy = ly - cy;
    for (let x = Math.round(OX + (cx - 16) * K); x <= Math.round(OX + (cx + 16) * K); x++) {
      const lx = (x - OX) / K, dx = lx - cx;
      const d = Math.hypot(dx / 13.0, dy / 10.4);
      if (d > 1.16) continue;
      let c;
      if (d > 1.0) c = BLACK;
      else if (d <= 0.43) c = BLACK;
      else if (d <= 0.59) c = (0.1 > THR[((y & 7) << 3) | (x & 7)]) ? WHITE : BLACK;
      else if (d > 0.72 && d < 0.90 && ((Math.round(dx * 3) + Math.round(dy * 5)) & 7) === 0) c = WHITE;
      else {
        const tone = d > 0.78 ? (dy > 1 ? 0.24 : 0.8) : (dy > 0 ? 0.16 : 0.34);
        c = tone > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK;
      }
      collar.push([y * S + x, c]);
    }
  }
  function drawSpore(cxp, cyp, r) {
    const rO = r + 1.8, ir = Math.ceil(rO), ix = Math.round(cxp), iy = Math.round(cyp);
    for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > rO) continue;
      const X = ix + dx, Y = iy + dy;
      if (X >= 2 && X < S - 2 && Y >= 2 && Y < S - 2) px32[Y * S + X] = d <= r ? WHITE : BLACK;
    }
  }
  const sporeDefs = [[31, 0.0], [36, 0.35], [33, 0.70]];
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const openShift = Math.sin(ph) * 3.8;
    px32.fill(0);
    for (let p = 0; p < 5; p++) {
      const pt = petalList[p];
      const ox = Math.round(pt.ca * openShift), oy = Math.round(pt.sa * openShift * 0.86);
      for (let i = 0; i < pt.out.length; i++) {
        const [x, y, c] = pt.out[i], X = x + ox, Y = y + oy;
        if (X >= 2 && X < S - 2 && Y >= 2 && Y < S - 2) px32[Y * S + X] = c;
      }
      for (let i = 0; i < pt.inn.length; i++) {
        const [x, y, c] = pt.inn[i], X = x + ox, Y = y + oy;
        if (X >= 2 && X < S - 2 && Y >= 2 && Y < S - 2) px32[Y * S + X] = c;
      }
    }
    for (let i = 0; i < collar.length; i++) px32[collar[i][0]] = collar[i][1];
    for (const [x0, off] of sporeDefs) {
      const f = ((t / N) + off) % 1;
      const sx = OX + (x0 + Math.sin(f * Math.PI * 4) * 2.2) * K;
      const sy = OY + (33 - f * 20) * K;
      if (sy >= 14 && sy <= OY + 34 * K) drawSpore(sx, sy, (f > 0.15 && f < 0.6) ? 2.4 : 1.7);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rafflesia_flower_mono;
}
]);
