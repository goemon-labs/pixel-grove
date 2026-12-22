window.pixelBatch("3871-mono",[
function(){
const veiled_lady_fungus_mono = (() => {
  // キヌガサタケ 1bit 12fps 48コマ
  const S = 156, K = 2.24, OX = 2, OY = 4, N = 48;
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
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  const dOut = (() => {
    const o = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4.3) o.push(dy * S + dx);
    return o;
  })();
  function outRim(L) {
    const t = L.t, at = L.a, e = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
      const i = y * S + x;
      if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) e.push(i);
    }
    for (let h = 0; h < e.length; h++) {
      const i = e[h];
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
  // Pre-bake stout white stalk + volva base
  const stalkL = mkLayer();
  for (let y = Math.round(OY + 24 * K); y <= Math.round(OY + 60 * K); y++) {
    const ly = (y - OY) / K, hw = ly > 54 ? 4.8 - (ly - 54) * 0.45 : 3.9;
    for (let x = Math.round(OX + (34 - hw) * K); x <= Math.round(OX + (34 + hw) * K); x++) {
      const dx = (x - OX) / K - 34, i = y * S + x;
      stalkL.t[i] = dx > 1.5 ? 0.62 : dx < -1.0 ? 1.0 : 0.86;
      stalkL.a[i] = dx < -1.0 ? 2 : 0;
      if (x < stalkL.x0) stalkL.x0 = x; if (x > stalkL.x1) stalkL.x1 = x;
      if (y < stalkL.y0) stalkL.y0 = y; if (y > stalkL.y1) stalkL.y1 = y;
    }
  }
  for (let dy = -Math.round(3.5 * K); dy <= Math.round(3.5 * K); dy++) {
    const ly = dy / K, hw = (6.2 - Math.abs(ly) * 0.9) * K;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
      const x = Math.round(OX + 34 * K + dx), y = Math.round(OY + 57 * K + dy), i = y * S + x;
      stalkL.t[i] = (ly > 1 || dx > 2 * K) ? 0.62 : dx < -2 * K ? 1 : 0.86;
      stalkL.a[i] = dx < -2 * K ? 2 : 0;
      if (x < stalkL.x0) stalkL.x0 = x; if (x > stalkL.x1) stalkL.x1 = x;
      if (y < stalkL.y0) stalkL.y0 = y; if (y > stalkL.y1) stalkL.y1 = y;
    }
  }
  outRim(stalkL);
  // Pre-bake dark olive-green conical cap with white apex ring
  const capL = mkLayer();
  for (let y = Math.round(OY + 10 * K); y <= Math.round(OY + 26 * K); y++) {
    const f = ((y - OY) / K - 10) / 16;
    const hw = (f < 0.16 ? 3.2 + f * 14 : 5.4 + Math.sin((f - 0.16) * Math.PI * 0.6) * 4.8) * K;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
      const nx = dx / Math.max(1, hw), x = Math.round(OX + 34 * K + dx), i = y * S + x;
      let tone = 0.34, ink = 0;
      if (nx > 0.42 || f > 0.86) tone = 0.14;
      else if (((dx * 3 + y * 5) & 7) === 0) tone = 0.16;
      else if (nx < -0.22 && f > 0.18 && f < 0.7) tone = 0.62;
      if (f < 0.08) { tone = Math.abs(nx) < 0.25 ? 0.12 : 1; ink = Math.abs(nx) < 0.25 ? 0 : 2; }
      capL.t[i] = tone; capL.a[i] = ink;
      if (x < capL.x0) capL.x0 = x; if (x > capL.x1) capL.x1 = x;
      if (y < capL.y0) capL.y0 = y; if (y > capL.y1) capL.y1 = y;
    }
  }
  outRim(capL);
  function stamp(L) {
    const lt = L.t, la = L.a;
    for (let y = L.y0; y <= L.y1; y++) {
      const ro = y * S, ty = (y & 7) << 3;
      for (let x = L.x0; x <= L.x1; x++) {
        const i = ro + x, v = lt[i];
        if (v < 0) continue;
        px32[i] = la[i] === 1 ? BLACK : la[i] === 2 ? WHITE : (v > THR[ty | (x & 7)] ? WHITE : BLACK);
      }
    }
  }
  // Lace veil drawn directly with true open diamond holes + crisp black edges
  const fMark = new Uint8Array(NN);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.2;
    const sheenY = 26 + (t / N) * 30;
    px32.fill(0);
    stamp(stalkL);
    fMark.fill(0);
    const y0 = Math.round(OY + 25 * K), y1 = Math.round(OY + 51.5 * K);
    for (let y = y0; y <= y1; y++) {
      const ly = (y - OY) / K, f = (ly - 25) / 26;
      const hw = (6.5 + Math.pow(f, 0.78) * 16.5) * K;
      const sx = OX + (34 + sway * f * f) * K;
      const sheen = Math.abs(ly - sheenY) < 4.5;
      const ihw = Math.ceil(hw);
      for (let dx = -ihw; dx <= ihw; dx++) {
        const nx = dx / hw;
        const scY = Math.round(y + Math.cos(nx * Math.PI * 5) * (f > 0.85 ? 1.5 * K : 0));
        if (scY >= Math.round(OY + 52 * K) || scY < 2 || scY >= S - 2) continue;
        const X = Math.round(sx + dx);
        if (X < 2 || X >= S - 2) continue;
        const period = 13;
        const u = ((dx + scY) % period + period) % period;
        const v = ((dx - scY) % period + period) % period;
        const isStrand = u < 3 || v < 3 || f > 0.93 || Math.abs(dx) >= hw - 2.6;
        if (isStrand) {
          const isInnerWhite = u === 1 || v === 1 || f > 0.955 || Math.abs(dx) >= hw - 1.5;
          const idx = scY * S + X;
          if (isInnerWhite) {
            const c = (sheen || nx < -0.15) ? WHITE : (nx > 0.48 ? ((0.72 > THR[((scY & 7) << 3) | (X & 7)]) ? WHITE : BLACK) : WHITE);
            px32[idx] = c;
          } else {
            px32[idx] = BLACK;
          }
          fMark[idx] = 1;
        }
      }
    }
    stamp(capL);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veiled_lady_fungus_mono;
},
function(){
const morel_mushroom_mono = (() => {
  // アミガサタケ 1bit 12fps 48コマ
  const S = 156, K = 2.34, OX = 1, OY = 3, N = 48;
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
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  const dOut = (() => {
    const o = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4.3) o.push(dy * S + dx);
    return o;
  })();
  function outRim(L) {
    const t = L.t, at = L.a, e = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
      const i = y * S + x;
      if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) e.push(i);
    }
    for (let h = 0; h < e.length; h++) {
      const i = e[h];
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
  const cells = [];
  for (let row = 0; row < 6; row++) {
    const u = 0.14 + row * 0.145;
    const cols = row === 0 ? 1 : row === 1 ? 2 : row === 2 ? 3 : 4;
    for (let col = 0; col < cols; col++) {
      cells.push([u, cols === 1 ? 0 : ((col / (cols - 1)) * 2 - 1) * 0.7]);
    }
  }
  // Pre-bake creamy white stalk
  const stalkL = mkLayer();
  const sRowShift = new Float32Array(S);
  for (let y = Math.round(OY + 36 * K); y <= Math.round(OY + 58 * K); y++) {
    const ly = (y - OY) / K, f = (58 - ly) / 22;
    sRowShift[y] = f * 0.4;
    const hw = (f < 0.25 ? 8.2 - f * 4.5 : 7.0 - f * 0.5) * K;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
      if (ly > 57.2 && Math.abs(dx) > hw * 0.75) continue;
      const nx = dx / hw, x = Math.round(OX + 33 * K + dx), i = y * S + x;
      let tone = 0.84, ink = 0;
      if (nx > 0.42 || ly > 56) tone = 0.54;
      else if (nx < -0.25) { tone = 1; ink = 2; }
      if (ly > 38.2 && ly < 40.0 && dx > -4 * K) tone = 0.42;
      stalkL.t[i] = tone; stalkL.a[i] = ink;
      if (x < stalkL.x0) stalkL.x0 = x; if (x > stalkL.x1) stalkL.x1 = x;
      if (y < stalkL.y0) stalkL.y0 = y; if (y > stalkL.y1) stalkL.y1 = y;
    }
  }
  outRim(stalkL);
  // Pre-bake Voronoi honeycombed conical cap + ridge flags for animated sheen
  const capL = mkLayer();
  const cRowShift = new Float32Array(S);
  const ridgeFlag = new Uint8Array(NN);
  for (let y = Math.round(OY + 8 * K); y <= Math.round(OY + 40 * K); y++) {
    const ly = (y - OY) / K, f = (ly - 8) / 32;
    cRowShift[y] = 0.4 + (1 - f) * 0.85;
    const hw = (f < 0.68 ? 2.5 + Math.pow(f / 0.68, 0.72) * 11.2 : 13.7 - Math.pow((f - 0.68) / 0.32, 1.3) * 3.5) * K;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
      const nx = dx / Math.max(1, hw);
      let d1 = 99, d2 = 99;
      for (let ci = 0; ci < cells.length; ci++) {
        const dist = Math.hypot((f - cells[ci][0]) * 3.2, (nx - cells[ci][1]) * 1.45);
        if (dist < d1) { d2 = d1; d1 = dist; }
        else if (dist < d2) d2 = dist;
      }
      const edge = d2 - d1;
      const x = Math.round(OX + 33 * K + dx), i = y * S + x;
      let tone = 0.08, ink = 0;
      if (edge < 0.24) {
        tone = nx > 0.45 ? 0.42 : nx < -0.25 ? 0.92 : 0.7;
        if (nx < 0.35) ridgeFlag[i] = 1;
      } else if (edge < 0.38) tone = 0.28;
      else { tone = 0.06; ink = 1; }
      if (f > 0.92) { tone = 0.3; ink = 0; }
      capL.t[i] = tone; capL.a[i] = ink;
      if (x < capL.x0) capL.x0 = x; if (x > capL.x1) capL.x1 = x;
      if (y < capL.y0) capL.y0 = y; if (y > capL.y1) capL.y1 = y;
    }
  }
  outRim(capL);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bend = Math.sin(ph) * 2.2 * K;
    const sheenY = OY + (40 - (t / N) * 38) * K;
    px32.fill(0);
    for (let y = stalkL.y0; y <= stalkL.y1; y++) {
      const ox = Math.round(bend * sRowShift[y]), ro = y * S, ty = (y & 7) << 3;
      for (let x = stalkL.x0; x <= stalkL.x1; x++) {
        const i = ro + x, v = stalkL.t[i];
        if (v < 0) continue;
        const X = x + ox;
        if (X >= 2 && X < S - 2) px32[ro + X] = stalkL.a[i] === 1 ? BLACK : stalkL.a[i] === 2 ? WHITE : (v > THR[ty | (X & 7)] ? WHITE : BLACK);
      }
    }
    for (let y = capL.y0; y <= capL.y1; y++) {
      const ox = Math.round(bend * cRowShift[y]), ro = y * S, ty = (y & 7) << 3;
      const inSheen = Math.abs(y - sheenY) < 4.2 * K;
      for (let x = capL.x0; x <= capL.x1; x++) {
        const i = ro + x, v = capL.t[i];
        if (v < 0) continue;
        const X = x + ox;
        if (X < 2 || X >= S - 2) continue;
        if (inSheen && ridgeFlag[i]) px32[ro + X] = WHITE;
        else px32[ro + X] = capL.a[i] === 1 ? BLACK : (v > THR[ty | (X & 7)] ? WHITE : BLACK);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return morel_mushroom_mono;
},
function(){
const blue_entoloma_mono = (() => {
  // ソライロタケ 1bit 12fps 48コマ
  const S = 156, K = 2.34, OX = 1, OY = 3, N = 48;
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
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  const dOut = (() => {
    const o = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4.3) o.push(dy * S + dx);
    return o;
  })();
  function outRim(L) {
    const t = L.t, at = L.a, e = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
      const i = y * S + x;
      if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) e.push(i);
    }
    for (let h = 0; h < e.length; h++) {
      const i = e[h];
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
  function makeShroom(cx, capY, capH, capW, stemH, lean) {
    const stL = mkLayer(), stRowF = new Float32Array(S);
    const botY = capY + capH + stemH;
    for (let y = Math.round(OY + (capY + capH - 2) * K); y <= Math.round(OY + botY * K); y++) {
      const f = (botY - (y - OY) / K) / (stemH + 2);
      stRowF[y] = f;
      const sx = OX + (cx + lean * f) * K;
      const hw = (f < 0.14 ? 2.8 : 2.1) * K;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / hw, x = Math.round(sx + dx), i = y * S + x;
        let tone = nx < -0.2 ? 0.8 : nx > 0.35 ? 0.28 : 0.56;
        if (Math.abs(nx + 0.22) < 0.28 && f > 0.25 && f < 0.78) tone = 0.94;
        stL.t[i] = tone; stL.a[i] = 0;
        if (x < stL.x0) stL.x0 = x; if (x > stL.x1) stL.x1 = x;
        if (y < stL.y0) stL.y0 = y; if (y > stL.y1) stL.y1 = y;
      }
    }
    outRim(stL);
    const cL = mkLayer(), diagMap = new Float32Array(NN).fill(-9);
    const tx = OX + (cx + lean) * K;
    for (let dy = 0; dy <= Math.round(3 * K); dy++) {
      const hw = capW * (1 - (dy / K) * 0.18) * K, y = Math.round(OY + (capY + capH - 1) * K + dy);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const x = Math.round(tx + dx), i = y * S + x;
        cL.t[i] = dy / K > 1.2 ? 0.22 : 0.42; cL.a[i] = 0;
        if (x < cL.x0) cL.x0 = x; if (x > cL.x1) cL.x1 = x;
        if (y < cL.y0) cL.y0 = y; if (y > cL.y1) cL.y1 = y;
      }
    }
    for (let dy = 0; dy <= Math.round(capH * K); dy++) {
      const f = (dy / K) / capH;
      const hw = (f < 0.15 ? 1.5 + f * 12 : 3.3 + Math.pow((f - 0.15) / 0.85, 0.78) * (capW - 3.3)) * K;
      const y = Math.round(OY + capY * K + dy);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / Math.max(1, hw), x = Math.round(tx + dx), i = y * S + x;
        let tone = 0.62;
        if (nx > 0.45 || f > 0.88) tone = 0.28;
        else if (nx < -0.15) tone = 0.8;
        if (nx < -0.35 && f > 0.22 && f < 0.78) tone = 0.94;
        cL.t[i] = tone; cL.a[i] = 0;
        if (nx < 0.4) diagMap[i] = f * 0.7 + (nx + 1) * 0.35;
        if (x < cL.x0) cL.x0 = x; if (x > cL.x1) cL.x1 = x;
        if (y < cL.y0) cL.y0 = y; if (y > cL.y1) cL.y1 = y;
      }
    }
    outRim(cL);
    return { stL, stRowF, cL, diagMap };
  }
  const sRight = makeShroom(44, 24, 15, 11.5, 19, 3.0);
  const sLeft = makeShroom(25, 10, 19, 14.5, 29, -2.5);
  function drawShroom(s, swPx, shPos) {
    for (let y = s.stL.y0; y <= s.stL.y1; y++) {
      const ox = Math.round(swPx * s.stRowF[y]), ro = y * S, ty = (y & 7) << 3;
      for (let x = s.stL.x0; x <= s.stL.x1; x++) {
        const i = ro + x, v = s.stL.t[i];
        if (v < 0) continue;
        const X = x + ox;
        if (X >= 2 && X < S - 2) px32[ro + X] = s.stL.a[i] === 1 ? BLACK : (v > THR[ty | (X & 7)] ? WHITE : BLACK);
      }
    }
    const ox = Math.round(swPx);
    for (let y = s.cL.y0; y <= s.cL.y1; y++) {
      const ro = y * S, ty = (y & 7) << 3;
      for (let x = s.cL.x0; x <= s.cL.x1; x++) {
        const i = ro + x, v = s.cL.t[i];
        if (v < 0) continue;
        const X = x + ox;
        if (X < 2 || X >= S - 2) continue;
        if (s.cL.a[i] === 1) { px32[ro + X] = BLACK; continue; }
        const dm = s.diagMap[i];
        if (dm > -5 && Math.abs(dm - shPos) < 0.11) { px32[ro + X] = WHITE; continue; }
        const tv = (dm > -5 && Math.abs(dm - shPos) < 0.22) ? 0.94 : v;
        px32[ro + X] = tv > THR[ty | (X & 7)] ? WHITE : BLACK;
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const shPos = (t / N) * 1.65 - 0.25;
    px32.fill(0);
    drawShroom(sRight, Math.sin(ph - 0.8) * 1.3 * K, shPos - 0.15);
    drawShroom(sLeft, Math.sin(ph) * 1.4 * K, shPos);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_entoloma_mono;
},
function(){
const coral_fungus_mono = (() => {
  // ホウキタケ 1bit 12fps 48コマ
  const S = 156, K = 2.26, OX = 1, OY = 4, N = 48;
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
  // Pre-bake base trunk
  const basePx = [];
  for (let y = Math.round(OY + 46 * K); y <= Math.round(OY + 59 * K); y++) {
    const ly = (y - OY) / K, f = (59 - ly) / 13;
    const hw = (5.5 + Math.sin(f * Math.PI * 0.8) * 3.8) * K;
    for (let dx = -Math.ceil(hw + 2); dx <= Math.ceil(hw + 2); dx++) {
      if (ly > 58.1 && Math.abs(dx) > 4.2 * K) continue;
      const x = Math.round(OX + 34 * K + dx);
      if (Math.abs(dx) > hw) basePx.push([y * S + x, BLACK]);
      else {
        const tone = dx > 2 * K || ly > 57 ? 0.42 : dx < -1 * K ? 0.84 : 0.62;
        basePx.push([y * S + x, tone > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK]);
      }
    }
  }
  const fMark = new Uint8Array(NN);
  function drawTine(pts, w0, w1, lit) {
    const segs = pts.length - 1;
    for (let i = 0; i < segs; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = 14;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps, g = (i + f) / segs;
        const cx = OX + (x0 + (x1 - x0) * f) * K;
        const cy = OY + (y0 + (y1 - y0) * f) * K;
        const r = (w0 + (w1 - w0) * g) * K, rO = r + 2.0;
        const ir = Math.ceil(rO), r2 = r * r, rO2 = rO * rO;
        const icx = Math.round(cx), icy = Math.round(cy);
        for (let dy = -ir; dy <= ir; dy++) {
          const Y = icy + dy;
          if (Y < 2 || Y >= S - 2) continue;
          const ro = Y * S, ty = (Y & 7) << 3, ddy = Y - cy;
          for (let dx = -ir; dx <= ir; dx++) {
            const X = icx + dx;
            if (X < 2 || X >= S - 2) continue;
            const ddx = X - cx, d2 = ddx * ddx + ddy * ddy;
            if (d2 > rO2) continue;
            const idx = ro + X;
            if (d2 <= r2) {
              let c;
              if (lit && g > 0.66) c = WHITE;
              else {
                let tone = g > 0.72 ? 0.9 : g > 0.35 ? 0.66 : 0.48;
                if (ddx > r * 0.35 || ddy > r * 0.5) tone -= 0.24;
                c = tone > THR[ty | (X & 7)] ? WHITE : BLACK;
              }
              px32[idx] = c; fMark[idx] = 2;
            } else if (!fMark[idx]) {
              px32[idx] = BLACK; fMark[idx] = 1;
            }
          }
        }
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sw = Math.sin((t / N) * Math.PI * 2) * 1.4;
    const li = Math.floor((t / N) * 7);
    px32.fill(0);
    for (let i = 0; i < basePx.length; i++) px32[basePx[i][0]] = basePx[i][1];
    fMark.fill(0);
    drawTine([[29, 49], [20, 39], [14 + sw, 26]], 3.6, 2.0, li === 0);
    drawTine([[20, 39], [18 + sw * 0.8, 30], [19 + sw, 19]], 2.8, 1.8, li === 1);
    drawTine([[39, 49], [48, 39], [54 + sw, 26]], 3.6, 2.0, li === 6);
    drawTine([[48, 39], [50 + sw * 0.8, 30], [49 + sw, 19]], 2.8, 1.8, li === 5);
    fMark.fill(0);
    drawTine([[31, 47], [26, 33], [24 + sw * 0.9, 15]], 3.8, 2.0, li === 2);
    drawTine([[26, 33], [30 + sw * 0.6, 24], [30 + sw, 12]], 2.6, 1.8, li === 3);
    drawTine([[37, 47], [42, 33], [44 + sw * 0.9, 15]], 3.8, 2.0, li === 4);
    drawTine([[42, 33], [38 + sw * 0.6, 24], [38 + sw, 12]], 2.6, 1.8, li === 3);
    fMark.fill(0);
    drawTine([[28, 49], [22, 43], [16 + sw * 0.5, 36]], 3.0, 1.9, li === 1);
    drawTine([[34, 48], [34 + sw * 0.4, 34], [34 + sw * 0.7, 21]], 3.4, 2.0, li === 3);
    drawTine([[34 + sw * 0.4, 34], [31 + sw * 0.6, 29], [28 + sw * 0.8, 26]], 2.3, 1.7, li === 2);
    drawTine([[34 + sw * 0.4, 34], [37 + sw * 0.6, 29], [40 + sw * 0.8, 26]], 2.3, 1.7, li === 4);
    drawTine([[40, 49], [46, 43], [52 + sw * 0.5, 36]], 3.0, 1.9, li === 5);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_fungus_mono;
},
function(){
const lions_mane_fungus_mono = (() => {
  // ヤマブシタケ 1bit 12fps 48コマ
  const S = 156, K = 2.26, OX = 1, OY = 4, N = 48;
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
  // Pre-bake rounded pom-pom snowy body
  const bodyPx = [];
  for (let y = Math.round(OY + 9 * K); y <= Math.round(OY + 46 * K); y++) {
    const dy = (y - OY) / K - 28;
    for (let x = Math.round(OX + 11 * K); x <= Math.round(OX + 57 * K); x++) {
      const dx = (x - OX) / K - 34;
      const d = Math.hypot(dx / 21.5, dy / 17.5);
      if (d > 1.09) continue;
      let tone = 0.88;
      if (dy > 5 || dx > 12) tone = 0.5;
      else if (dy > 0 || dx > 6) tone = 0.72;
      else if (dy < -7 && dx < 6) tone = 1.0;
      bodyPx.push([x, y, d > 1.0 ? 1 : 0, tone, dy < 4]);
    }
  }
  const fMark = new Uint8Array(NN);
  function drawStrand(x0, y0, len, w0, sw, sheen) {
    const sy0 = Math.round(OY + y0 * K), hPx = Math.round(len * K);
    const sx0 = OX + x0 * K, swPx = sw * K, hw0 = w0 * K;
    for (let k = 0; k <= hPx; k++) {
      const f = k / hPx, Y = sy0 + k;
      if (Y < 2 || Y >= S - 2) continue;
      const sx = sx0 + swPx * f * f;
      const hw = hw0 * (1 - f * 0.85), ihw = Math.ceil(hw + 1.8);
      const ro = Y * S, ty = (Y & 7) << 3;
      for (let dx = -ihw; dx <= ihw; dx++) {
        const X = Math.round(sx + dx);
        if (X < 2 || X >= S - 2) continue;
        const ad = Math.abs(dx), idx = ro + X;
        if (ad <= hw) {
          let tone = 0.9;
          if (dx > hw * 0.6) tone = 0.52;
          else if (dx > hw * 0.25 || f > 0.78) tone = 0.72;
          if (dx < -hw * 0.2 || (sheen && f < 0.55)) tone = 1.0;
          px32[idx] = tone >= 0.99 ? WHITE : (tone > THR[ty | (X & 7)] ? WHITE : BLACK);
          fMark[idx] = 2;
        } else if (!fMark[idx]) {
          px32[idx] = BLACK; fMark[idx] = 1;
        }
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = 14 + (t / N) * 40;
    px32.fill(0);
    for (let i = 0; i < bodyPx.length; i++) {
      const [x, y, ink, tone, canSh] = bodyPx[i];
      if (ink) px32[y * S + x] = BLACK;
      else if (canSh && Math.abs((x - OX) / K - sheenX) < 5) px32[y * S + x] = WHITE;
      else px32[y * S + x] = tone > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK;
    }
    fMark.fill(0);
    for (let i = 0; i < 11; i++) {
      const u = (i / 10) * 2 - 1, x = 34 + u * 18.5, arch = Math.sqrt(Math.max(0, 1 - u * u));
      drawStrand(x, 33 - arch * 3, 8 + arch * 18 + (i % 2) * 2, 1.9, Math.sin(ph - i * 0.5) * 1.9, Math.abs(x - sheenX) < 6);
    }
    fMark.fill(0);
    for (let i = 0; i < 9; i++) {
      const u = (i / 8) * 2 - 1, x = 34 + u * 16.0, arch = Math.sqrt(Math.max(0, 1 - u * u));
      drawStrand(x, 25 - arch * 4, 8 + arch * 13 + ((i + 1) % 2) * 2, 1.9, Math.sin(ph - i * 0.5 + 0.6) * 1.5, Math.abs(x - sheenX) < 6);
    }
    fMark.fill(0);
    for (let i = 0; i < 7; i++) {
      const u = (i / 6) * 2 - 1, x = 34 + u * 11.5, arch = Math.sqrt(Math.max(0, 1 - u * u));
      drawStrand(x, 18 - arch * 5, 6 + arch * 8, 1.8, Math.sin(ph - i * 0.5 + 1.1) * 1.0, Math.abs(x - sheenX) < 6);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lions_mane_fungus_mono;
},
function(){
const ammonite_fossil_mono = (() => {
  // アンモナイトの化石 1bit 12fps 48コマ
  const S = 156, K = 2.34, OX = 1, OY = 1, N = 48;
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
  // Pre-bake rounded stone matrix + carved logarithmic ammonite spiral
  const ox0 = OX + 33 * K, oy0 = OY + 33 * K;
  const tBuf = new Float32Array(NN).fill(-1);
  const aBuf = new Uint8Array(NN);
  const rBuf = new Float32Array(NN).fill(-1);
  const spOk = new Uint8Array(NN);
  let x0 = S, y0 = S, x1 = -1, y1 = -1;
  for (let y = 8; y < S - 8; y++) {
    const ry = (y - oy0) / K;
    for (let x = 8; x < S - 8; x++) {
      const rx = (x - ox0) / K;
      const ang = Math.atan2(ry, rx);
      const rockR = 23.5 + 1.8 * Math.sin(ang * 3 + 0.6) + 1.1 * Math.cos(ang * 5 - 0.8);
      const dist = Math.hypot(rx, ry);
      if (dist > rockR) continue;
      let tone = 0.44, ink = 0;
      if (dist > rockR - 3.0 && (rx > 4 || ry > 4)) tone = 0.22;
      else if (rx < -4 && ry < -4 && dist > rockR - 5.0) tone = 0.68;
      if (Math.abs(tone - 0.44) < 0.02 && ((x * 7 + y * 13) & 31) === 0) tone = 0.24;
      const i = y * S + x;
      if (dist <= 18.8) {
        const logR = Math.log(Math.max(1.2, dist));
        const sp = ((logR * 1.48 - (ang + Math.PI) / (Math.PI * 2)) % 1 + 1) % 1;
        const rib = Math.sin(ang * 20 + logR * 6);
        if (dist < 2.6) { tone = 0; ink = 1; }
        else if (sp < 0.14 || sp > 0.90) { tone = 0; ink = 1; }
        else if (rib > 0.25) tone = sp < 0.55 ? 0.92 : 0.78;
        else if (rib < -0.35) tone = 0.16;
        else tone = 0.54;
        if (rx > 6 && ry > 6 && tone > 0.7) tone -= 0.16;
        if (sp >= 0.14 && sp <= 0.48) { rBuf[i] = dist; spOk[i] = 1; }
      } else if (dist <= 20.1) {
        tone = (rx < 0 && ry < 0) ? 0.18 : 0.82;
      }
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
  for (let h = 0; h < edge.length; h++) {
    const ex = edge[h] % S, ey = (edge[h] / S) | 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy > 4.4) continue;
      const nx = ex + dx, ny = ey + dy, j = ny * S + nx;
      if (tBuf[j] < 0) {
        tBuf[j] = 0; aBuf[j] = 1;
        if (nx < x0) x0 = nx; if (nx > x1) x1 = nx;
        if (ny < y0) y0 = ny; if (ny > y1) y1 = ny;
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const tilt = Math.sin((t / N) * Math.PI * 2) * 0.06;
    const waveR = (t / N) * 24;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    px32.fill(0);
    for (let Y = Math.max(2, y0 - 6); Y <= Math.min(S - 3, y1 + 6); Y++) {
      const ry = Y - oy0, dro = Y * S, ty = (Y & 7) << 3;
      for (let X = Math.max(2, x0 - 6); X <= Math.min(S - 3, x1 + 6); X++) {
        const rx = X - ox0;
        const sx = Math.round(ox0 + rx * ca + ry * sa);
        const sy = Math.round(oy0 - rx * sa + ry * ca);
        if (sx < x0 || sx > x1 || sy < y0 || sy > y1) continue;
        const i = sy * S + sx, v = tBuf[i];
        if (v < 0) continue;
        if (aBuf[i] === 1) { px32[dro + X] = BLACK; continue; }
        if (spOk[i] && Math.abs(rBuf[i] - waveR) < 2.2) { px32[dro + X] = WHITE; continue; }
        px32[dro + X] = v > THR[ty | (X & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ammonite_fossil_mono;
},
function(){
const dino_footprint_mono = (() => {
  // 恐竜の足跡化石 1bit 12fps 48コマ
  const S = 156, K = 2.3, OX = 2, OY = 2, N = 48;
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
  function inToe(x, y, x0, y0, x1, y1, r0, r1) {
    const vx = x1 - x0, vy = y1 - y0, L2 = vx * vx + vy * vy;
    const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / L2));
    return Math.hypot(x - (x0 + vx * t), y - (y0 + vy * t)) <= r0 + (r1 - r0) * t;
  }
  function inPrint(x, y) {
    return Math.hypot((x - 33) / 6.2, (y - 43) / 6.5) <= 1.0 ||
      inToe(x, y, 33, 39, 33, 14, 4.6, 0.8) ||
      inToe(x, y, 30, 41, 17, 22, 4.1, 0.8) ||
      inToe(x, y, 36, 41, 49, 22, 4.1, 0.8);
  }
  // Pre-bake angular sandstone slab + footprint mask
  const slabPx = new Uint32Array(NN);
  const printPix = [];
  const tBuf = new Float32Array(NN).fill(-1);
  let x0 = S, y0 = S, x1 = -1, y1 = -1;
  for (let y = Math.round(OY + 7 * K); y <= Math.round(OY + 58 * K); y++) {
    const ly = (y - OY) / K, dy = ly - 33;
    for (let x = Math.round(OX + 6 * K); x <= Math.round(OX + 60 * K); x++) {
      const lx = (x - OX) / K, dx = lx - 33;
      const ang = Math.atan2(dy, dx);
      const rad = 24.5 + 2.4 * Math.sin(ang * 4 + 0.3) + 1.5 * Math.cos(ang * 5 - 0.7);
      if (Math.hypot(dx, dy) > rad) continue;
      let tone = 0.52;
      if (dx + dy > 16 || ly > 51) tone = 0.24;
      else if (dx + dy < -14) tone = 0.86;
      else if (dx < 8 && dy < 10) tone = 0.68;
      if (((x * 5 + y * 9) & 31) === 0 && tone > 0.6) tone = 0.44;
      const ip = inPrint(lx, ly);
      const i = y * S + x;
      if (ip) printPix.push([i, lx, ly]);
      else if (inPrint(lx - 1, ly - 1) || inPrint(lx, ly - 1)) tone = 0.94;
      tBuf[i] = tone;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  const edge = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * S + x;
    if (tBuf[i] >= 0 && (tBuf[i - 1] < 0 || tBuf[i + 1] < 0 || tBuf[i - S] < 0 || tBuf[i + S] < 0)) edge.push(i);
  }
  for (let i = 0; i < NN; i++) if (tBuf[i] >= 0) {
    const x = i % S, y = (i / S) | 0;
    slabPx[i] = tBuf[i] > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK;
  }
  for (let h = 0; h < edge.length; h++) {
    const ex = edge[h] % S, ey = (edge[h] / S) | 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy > 4.4) continue;
      const nx = ex + dx, ny = ey + dy;
      if (nx >= 2 && nx < S - 2 && ny >= 2 && ny < S - 2 && tBuf[ny * S + nx] < 0) slabPx[ny * S + nx] = BLACK;
    }
  }
  function dot(x, y, r, c) {
    const ix = Math.round(x), iy = Math.round(y), ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
      if (dx * dx + dy * dy > r * r) continue;
      const X = ix + dx, Y = iy + dy;
      if (X >= 2 && X < S - 2 && Y >= 2 && Y < S - 2) px32[Y * S + X] = c;
    }
  }
  // Precompute 3 shadow shifts for crisp fast replay
  const states = [-1.4, 0, 1.4].map(sh => {
    const arr = new Uint32Array(slabPx);
    for (let p = 0; p < printPix.length; p++) {
      const [i, lx, ly] = printPix[p];
      const lit = inPrint(lx + 2 + sh, ly + 2);
      const edgeLip = !inPrint(lx + 1, ly + 1);
      const tone = edgeLip ? 0.28 : lit ? 0.04 : 0.24;
      const x = i % S, y = (i / S) | 0;
      arr[i] = tone > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK;
    }
    return arr;
  });
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const s = Math.sin(ph);
    px32.set(states[s > 0.35 ? 2 : s < -0.35 ? 0 : 1]);
    const u = t / N;
    let gx, gy;
    if (u < 0.33) {
      const k = u / 0.33; gx = 19 + k * 14; gy = 24 + k * 16 - Math.sin(k * Math.PI) * 3;
    } else if (u < 0.66) {
      const k = (u - 0.33) / 0.33; gx = 33 + Math.sin(k * Math.PI) * 2.5; gy = 40 - k * 25;
    } else {
      const k = (u - 0.66) / 0.34; gx = 33 + k * 15; gy = 15 + k * 9 - Math.sin(k * Math.PI) * 2;
    }
    dot(OX + gx * K, OY + gy * K, 3.2, BLACK);
    dot(OX + gx * K, OY + gy * K, 1.9, WHITE);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dino_footprint_mono;
},
function(){
const fern_fossil_mono = (() => {
  // シダ植物の化石 1bit 12fps 48コマ
  const S = 156, K = 2.34, OX = 1, OY = 1, N = 48;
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
  // Build crisp pinnate ancient fern fossil imprint at high resolution
  const fernMask = new Uint8Array(NN);
  function markPt(x, y, r, v) {
    const ix = Math.round(x), iy = Math.round(y), ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
      if (dx * dx + dy * dy > r * r) continue;
      const X = ix + dx, Y = iy + dy;
      if (X >= 10 && X < S - 10 && Y >= 10 && Y < S - 10) {
        const idx = Y * S + X;
        if (v > fernMask[idx]) fernMask[idx] = v;
      }
    }
  }
  for (let k = 0; k <= 80; k++) {
    const f = k / 80;
    const sx = OX + (17 + f * 31) * K;
    const sy = OY + (50 - f * 35 - Math.sin(f * Math.PI) * 3) * K;
    markPt(sx, sy, f < 0.7 ? 1.8 : 1.3, 2);
    if (k >= 10 && k <= 74 && k % 8 === 0) {
      const len = (1 - Math.abs(f - 0.42) * 1.45) * 12.5 * K;
      for (const side of [-1, 1]) {
        const ang = -0.82 + side * 0.96;
        for (let j = 1; j <= Math.ceil(len); j++) {
          const lf = j / len;
          const lx = sx + Math.cos(ang) * j, ly = sy + Math.sin(ang) * j;
          const w = Math.sin(lf * Math.PI) * 1.7 * K;
          markPt(lx, ly, w, 1);
          if (w > 1.2) markPt(lx, ly, 0.9, 2);
        }
      }
    }
  }
  // Pre-bake chipped shale slab
  const slabPix = [];
  const tBuf = new Float32Array(NN).fill(-1);
  let x0 = S, y0 = S, x1 = -1, y1 = -1;
  for (let y = Math.round(OY + 8 * K); y <= Math.round(OY + 58 * K); y++) {
    const ly = (y - OY) / K, dy = ly - 33;
    for (let x = Math.round(OX + 8 * K); x <= Math.round(OX + 58 * K); x++) {
      const lx = (x - OX) / K, dx = lx - 33;
      const ang = Math.atan2(dy, dx);
      const edge = Math.max(Math.abs(dx) * 0.92, Math.abs(dy) * 0.92) + 2.2 * Math.sin(ang * 3 + 0.5) + 1.2 * Math.cos(ang * 5);
      if (edge > 22.8) continue;
      let tone = 0.56;
      if (dx > 14 || dy > 16 || (edge > 20.5 && dx + dy > 4)) tone = 0.34;
      else if (dx < -13 && dy < -10) tone = 0.78;
      if (((x * 3 + y * 7) & 31) === 0 && tone > 0.5) tone = 0.36;
      const i = y * S + x;
      tBuf[i] = tone;
      slabPix.push([i, lx + ly * 0.75, fernMask[i], tone > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK, tone >= 0.5]);
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  const outline = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * S + x;
    if (tBuf[i] >= 0 && (tBuf[i - 1] < 0 || tBuf[i + 1] < 0 || tBuf[i - S] < 0 || tBuf[i + S] < 0)) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 4.4) continue;
        const j = (y + dy) * S + (x + dx);
        if (tBuf[j] < 0) outline.push(j);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const band = (t / N) * 110 - 20;
    px32.fill(0);
    for (let i = 0; i < outline.length; i++) px32[outline[i]] = BLACK;
    for (let i = 0; i < slabPix.length; i++) {
      const [idx, diag, fm, baseC, canHi] = slabPix[i];
      if (fm === 2) { px32[idx] = BLACK; continue; }
      const dB = Math.abs(diag - band);
      if (fm === 1) { px32[idx] = BLACK; continue; }
      if (dB < 3.2) px32[idx] = WHITE;
      else if (dB < 7.8 && canHi) px32[idx] = ((idx & 1) === 0 || (0.86 > THR[(((idx / S) & 7) << 3) | ((idx % S) & 7)])) ? WHITE : BLACK;
      else px32[idx] = baseC;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fern_fossil_mono;
},
function(){
const petrified_wood_mono = (() => {
  // 珪化木 1bit 12fps 48コマ
  const S = 156, K = 2.48, OX = -4, OY = -4, N = 48;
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
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  const dOut = (() => {
    const o = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4.3) o.push(dy * S + dx);
    return o;
  })();
  function outRim(L) {
    const t = L.t, at = L.a, e = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
      const i = y * S + x;
      if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) e.push(i);
    }
    for (let h = 0; h < e.length; h++) {
      const i = e[h];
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
  const basePx = new Uint32Array(NN);
  const logL = mkLayer();
  for (let dy = 0; dy <= 48; dy++) {
    const d = dy * 0.5, cy = 28 + d * 0.65, cx = 30 + d * 0.48;
    for (let a = -12; a <= 22; a += 0.5) for (let b = -12; b <= 16; b += 0.5) {
      const rx = a * 0.9, ry = b * 1.15;
      const bb = 1 + 0.08 * Math.sin(Math.atan2(ry, rx) * 7);
      if (Math.hypot(rx / (16.5 * bb), ry / (13.0 * bb)) > 1.0) continue;
      const sx = Math.round(OX + (cx + a * 0.72) * K), sy = Math.round(OY + (cy + b * 0.68) * K);
      if (sx < 3 || sx >= S - 3 || sy < 3 || sy >= S - 3) continue;
      let tone = 0.34;
      if (d > 14 || b > 4) tone = 0.16;
      else if (a < -6 && b < 0) tone = 0.6;
      if (Math.abs(Math.round(a + b * 0.5)) % 4 === 0 && d > 2) tone = 0.1;
      const i = sy * S + sx;
      logL.t[i] = tone; logL.a[i] = 0;
      if (sx < logL.x0) logL.x0 = sx; if (sx > logL.x1) logL.x1 = sx;
      if (sy < logL.y0) logL.y0 = sy; if (sy > logL.y1) logL.y1 = sy;
    }
  }
  outRim(logL);
  for (let y = logL.y0; y <= logL.y1; y++) for (let x = logL.x0; x <= logL.x1; x++) {
    const i = y * S + x;
    if (logL.t[i] >= 0) basePx[i] = logL.a[i] === 1 ? BLACK : (logL.t[i] > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK);
  }
  // Cut agate face with concentric growth rings
  const faceL = mkLayer(), facePix = [];
  const fcx = 28, fcy = 27;
  for (let y = Math.round(OY + (fcy - 20) * K); y <= Math.round(OY + (fcy + 20) * K); y++) {
    const dy = (y - OY) / K - fcy;
    for (let x = Math.round(OX + (fcx - 22) * K); x <= Math.round(OX + (fcx + 22) * K); x++) {
      const dx = (x - OX) / K - fcx;
      const u = dx * 0.88 - dy * 0.48, v = dx * 0.48 + dy * 0.88;
      const ang = Math.atan2(v, u);
      const rb = 1 + 0.07 * Math.sin(ang * 7 + 0.4);
      const d = Math.hypot(u / (17.5 * rb), v / (13.8 * rb));
      if (d > 1.0) continue;
      let tone, ink = 0, glossy = false;
      if (d > 0.84) tone = (u < -3 && v < -2) ? 0.64 : (v > 4 ? 0.16 : 0.36);
      else {
        glossy = true;
        const ring = (d * 6.5 + 0.22 * Math.sin(ang * 3)) % 1;
        if (d < 0.14 || ring < 0.24) tone = 0.18;
        else if (ring < 0.52) tone = 0.46;
        else if (ring < 0.78) tone = 0.74;
        else tone = 0.96;
      }
      const i = y * S + x;
      faceL.t[i] = tone; faceL.a[i] = ink;
      if (glossy) facePix.push([i, dx + dy * 0.85, tone > 0.4, tone > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK]);
      if (x < faceL.x0) faceL.x0 = x; if (x > faceL.x1) faceL.x1 = x;
      if (y < faceL.y0) faceL.y0 = y; if (y > faceL.y1) faceL.y1 = y;
    }
  }
  outRim(faceL);
  for (let y = faceL.y0; y <= faceL.y1; y++) for (let x = faceL.x0; x <= faceL.x1; x++) {
    const i = y * S + x;
    if (faceL.t[i] >= 0) basePx[i] = faceL.a[i] === 1 ? BLACK : (faceL.t[i] > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = (t / N) * 84 - 24;
    px32.set(basePx);
    for (let i = 0; i < facePix.length; i++) {
      const [idx, diag, canMid] = facePix[i];
      const dS = Math.abs(diag - sheenPos);
      if (dS < 2.2) px32[idx] = WHITE;
      else if (dS < 4.5 && canMid) px32[idx] = WHITE;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return petrified_wood_mono;
},
function(){
const desert_rose_stone_mono = (() => {
  // 砂漠のバラ 1bit 12fps 48コマ
  const S = 156, K = 2.28, OX = 2, OY = 2, N = 48;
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
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  const dOut = (() => {
    const o = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4.3) o.push(dy * S + dx);
    return o;
  })();
  function outRim(L) {
    const t = L.t, at = L.a, e = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
      const i = y * S + x;
      if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) e.push(i);
    }
    for (let h = 0; h < e.length; h++) {
      const i = e[h];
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
  const ox0 = OX + 33 * K, oy0 = OY + 34 * K;
  const blades = [
    [0, -10, 14, 9, 0.05], [-12, -6, 13, 8, -0.65], [12, -6, 13, 8, 0.65],
    [-15, 4, 12, 7.5, -0.25], [15, 4, 12, 7.5, 0.25], [-6, 12, 12, 7.5, 0.45],
    [7, 12, 12, 7.5, -0.45], [0, 1, 10.5, 6.5, -0.15], [-5, -2, 7.5, 4.5, 0.8], [4, 2, 7.5, 4.5, -0.7],
  ];
  const roseL = mkLayer();
  const glintGrp = new Int8Array(NN).fill(-1);
  for (let bi = 0; bi < blades.length; bi++) {
    const [bx, by, rx, ry, ang] = blades[bi];
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const bL = mkLayer();
    const cx = ox0 + bx * K, cy = oy0 + by * K, rad = Math.ceil((Math.max(rx, ry) + 2) * K);
    const xa = Math.max(3, Math.floor(cx - rad)), xb = Math.min(S - 4, Math.ceil(cx + rad));
    const ya = Math.max(3, Math.floor(cy - rad)), yb = Math.min(S - 4, Math.ceil(cy + rad));
    for (let y = ya; y <= yb; y++) {
      const dy = (y - cy) / K;
      for (let x = xa; x <= xb; x++) {
        const dx = (x - cx) / K;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        const d = Math.hypot(u / rx, v / ry);
        if (d > 1.0) continue;
        let tone = 0.64, ink = 0;
        if (d > 0.80) tone = (dy < 2 && dx < 4) ? 0.94 : 0.82;
        else if (dy > 2 || dx > 5) tone = 0.36;
        else if (dy < -2 && d < 0.72) tone = 0.78;
        if (Math.abs(tone - 0.64) < 0.02 && ((x * 7 + y * 11) & 31) === 0) tone = 0.38;
        const i = y * S + x;
        bL.t[i] = tone; bL.a[i] = ink;
        if (d > 0.72 && dy < 0) glintGrp[i] = bi % 8;
        else glintGrp[i] = -1;
        if (x < bL.x0) bL.x0 = x; if (x > bL.x1) bL.x1 = x;
        if (y < bL.y0) bL.y0 = y; if (y > bL.y1) bL.y1 = y;
      }
    }
    outRim(bL);
    for (let y = bL.y0; y <= bL.y1; y++) for (let x = bL.x0; x <= bL.x1; x++) {
      const i = y * S + x;
      if (bL.t[i] >= 0) {
        roseL.t[i] = bL.t[i]; roseL.a[i] = bL.a[i];
        if (bL.a[i] === 1) glintGrp[i] = -1;
        if (x < roseL.x0) roseL.x0 = x; if (x > roseL.x1) roseL.x1 = x;
        if (y < roseL.y0) roseL.y0 = y; if (y > roseL.y1) roseL.y1 = y;
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const tilt = Math.sin((t / N) * Math.PI * 2) * 0.06;
    const gIdx = Math.floor((t / N) * 8);
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    px32.fill(0);
    for (let Y = Math.max(2, roseL.y0 - 6); Y <= Math.min(S - 3, roseL.y1 + 6); Y++) {
      const ry = Y - oy0, dro = Y * S, ty = (Y & 7) << 3;
      for (let X = Math.max(2, roseL.x0 - 6); X <= Math.min(S - 3, roseL.x1 + 6); X++) {
        const rx = X - ox0;
        const sx = Math.round(ox0 + rx * ca + ry * sa), sy = Math.round(oy0 - rx * sa + ry * ca);
        if (sx < roseL.x0 || sx > roseL.x1 || sy < roseL.y0 || sy > roseL.y1) continue;
        const i = sy * S + sx, v = roseL.t[i];
        if (v < 0) continue;
        if (roseL.a[i] === 1) px32[dro + X] = BLACK;
        else if (glintGrp[i] === gIdx) px32[dro + X] = WHITE;
        else px32[dro + X] = v > THR[ty | (X & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_rose_stone_mono;
}
]);
