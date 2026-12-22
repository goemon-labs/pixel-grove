window.pixelBatch("3341-hi",[
function(){
const gelatinouscube_hi = (() => {
  // ゼラチンキューブ　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  const JELLY = makeRamp(["#154c72", "#2076a6", "#38a9d2", "#78d9f0", "#bef4fc", "#f2feff"], 12);
  const BONE = makeRamp(["#6e665c", "#a89f92", "#dfd6c6", "#fff8ec"], 6);
  const STEEL = makeRamp(["#495260", "#828ea2", "#bec8d6", "#eef4fa"], 6);
  const RUST = makeRamp(["#5c3522", "#9e5a32", "#c87e48"], 4);
  const BRZ = makeRamp(["#5c421e", "#a47a38", "#e2b85c"], 5);
  const OUT_D = hex("#10283c"), OUT_L = hex("#266086");

  function disc(cx, cy, r, col) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy2 <= r2) buf[ro + x] = col;
      }
    }
  }
  function seg(x0, y0, x1, y1, r, c0, c1, c2) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p;
      disc(x, y, r, c0);
      if (c1 && r > 1.2) disc(x - 0.6, y - 0.6, r * 0.68, c1);
      if (c2 && r > 1.5) disc(x - 1.0, y - 1.0, r * 0.36, c2);
    }
  }
  function insideQuad(px, py, q) {
    let pos = 0, neg = 0;
    for (let i = 0; i < 4; i++) {
      const [x1, y1] = q[i], [x2, y2] = q[(i + 1) & 3];
      const cr = (x2 - x1) * (py - y1) - (y2 - y1) * (px - x1);
      if (cr >= 0) pos++;
      if (cr <= 0) neg++;
    }
    return pos === 4 || neg === 4;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.fill(0);

    const jigX = Math.sin(phase * 2) * 5.2;
    const sqY = Math.cos(phase * 2) * 4.0;
    const cx = 82;

    const T_B = [cx - 2 + jigX, 26 + sqY];
    const T_L = [31 + jigX * 0.72, 51 + sqY * 0.7];
    const T_R = [133 + jigX * 0.72, 51 + sqY * 0.7];
    const T_F = [cx - 2 + jigX * 0.9, 77 + sqY * 0.4];
    const B_L = [31, 108 - sqY * 0.4];
    const B_R = [133, 108 - sqY * 0.4];
    const B_F = [cx - 2, 137 - sqY * 0.6];

    const topF = [T_B, T_R, T_F, T_L];
    const leftF = [T_L, T_F, B_F, B_L];
    const rightF = [T_F, T_R, B_R, B_F];

    // Pass 1: Translucent shaded jelly faces with subtle internal depth & Bayer dithering
    for (let y = 20; y <= 142; y++) {
      const ro = y * S;
      for (let x = 25; x <= 139; x++) {
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (insideQuad(x, y, topF)) {
          const lv = 0.72 - (x - 30) / 140 * 0.14 - (y - 26) / 60 * 0.08 + (b - 0.5) * 0.08;
          buf[ro + x] = JELLY[clamp(Math.floor(lv * 11.99), 4, 11)];
        } else if (insideQuad(x, y, leftF)) {
          const lv = 0.50 + (1 - (y - 51) / 88) * 0.18 + (b - 0.5) * 0.08;
          buf[ro + x] = JELLY[clamp(Math.floor(lv * 11.99), 2, 9)];
        } else if (insideQuad(x, y, rightF)) {
          const lv = 0.30 + (1 - (y - 51) / 88) * 0.15 + (b - 0.5) * 0.08;
          buf[ro + x] = JELLY[clamp(Math.floor(lv * 11.99), 0, 7)];
        }
      }
    }

    // Internal back wireframe edges peeking dimly through translucent jelly
    seg(B_L[0], B_L[1], cx - 2, 86, 1.0, JELLY[3]);
    seg(B_R[0], B_R[1], cx - 2, 86, 1.0, JELLY[2]);
    seg(T_B[0], T_B[1], cx - 2, 86, 1.0, JELLY[3]);

    // Internal floating femur bone tilting gently inside jelly
    const bt = Math.sin(phase) * 0.14;
    const bx = 65 + jigX * 0.45, by = 90 + Math.sin(phase * 2) * 3.0;
    const bdx = Math.cos(0.45 + bt) * 19, bdy = Math.sin(0.45 + bt) * 19;
    seg(bx - bdx, by - bdy, bx + bdx, by + bdy, 4.2, BONE[0], BONE[3], BONE[5]);
    const knobs = [
      [bx - bdx - 2.6, by - bdy + 2.2, 4.2], [bx - bdx + 2.2, by - bdy - 2.6, 4.2],
      [bx + bdx + 2.6, by + bdy - 2.2, 4.2], [bx + bdx - 2.2, by + bdy + 2.6, 4.2]
    ];
    for (const [kx, ky, kr] of knobs) {
      disc(kx, ky, kr + 0.9, OUT_D);
      disc(kx, ky, kr, BONE[2]);
      disc(kx - 1.0, ky - 1.0, kr * 0.6, BONE[4]);
      disc(kx - 1.4, ky - 1.4, kr * 0.3, BONE[5]);
    }

    // Internal floating rusty sword on right side
    const swx = 104 + jigX * 0.4, swy = 86 - Math.sin(phase * 2) * 2.8;
    const sa = -0.95 - bt * 0.8;
    const ca = Math.cos(sa), ssa = Math.sin(sa);
    const sx0 = swx - ca * 20, sy0 = swy - ssa * 20;
    const sx1 = swx + ca * 20, sy1 = swy + ssa * 20;
    for (let i = 0; i <= 32; i++) {
      const p = i / 32;
      const px = sx0 + (sx1 - sx0) * p, py = sy0 + (sy1 - sy0) * p;
      const isRust = (i >= 7 && i <= 11) || (i >= 20 && i <= 24);
      const r = p < 0.82 ? 3.2 : 3.2 * (1 - (p - 0.82) / 0.18 * 0.72);
      disc(px, py, r + 0.7, OUT_D);
      disc(px, py, r, isRust ? RUST[0] : STEEL[1]);
      disc(px - 0.7, py - 0.7, r * 0.65, isRust ? RUST[2] : STEEL[3]);
      if (!isRust) disc(px - 1.0, py - 1.0, r * 0.35, STEEL[5]);
    }
    // Crossguard & hilt
    const gx = sx0 + ca * 5.6, gy = sy0 + ssa * 5.6;
    const nx = -ssa, ny = ca;
    seg(gx - nx * 9, gy - ny * 9, gx + nx * 9, gy + ny * 9, 2.5, BRZ[0], BRZ[2], BRZ[4]);
    seg(gx, gy, gx - ca * 10, gy - ssa * 10, 2.2, BRZ[0], BRZ[2], BRZ[4]);
    disc(gx - ca * 10.5, gy - ssa * 10.5, 2.8, BRZ[3]);

    // Suspended air bubbles floating gently
    const bubs = [[-32, -9, 4.6], [27, 16, 4.1], [-7, -27, 3.6], [36, -18, 3.4], [-22, 27, 3.2], [6, 22, 2.8], [-16, -2, 2.6]];
    for (let i = 0; i < bubs.length; i++) {
      const [ox, oy, r] = bubs[i];
      const by2 = 86 + oy + Math.sin(phase * 2 + i * 1.4) * 3.0;
      const bx2 = cx + ox + jigX * 0.4;
      disc(bx2, by2, r, JELLY[6]);
      disc(bx2 - 0.5, by2 - 0.5, r * 0.72, JELLY[9]);
      disc(bx2 - r * 0.35, by2 - r * 0.35, Math.max(0.9, r * 0.32), JELLY[11]);
    }

    // Glossy translucent cube rim highlights
    seg(T_B[0], T_B[1], T_L[0], T_L[1], 2.2, JELLY[8], JELLY[11]);
    seg(T_B[0], T_B[1], T_R[0], T_R[1], 2.2, JELLY[8], JELLY[11]);
    seg(T_L[0], T_L[1], T_F[0], T_F[1], 2.6, JELLY[9], JELLY[11]);
    seg(T_R[0], T_R[1], T_F[0], T_F[1], 2.2, JELLY[7], JELLY[10]);
    seg(T_F[0], T_F[1], B_F[0], B_F[1], 2.4, JELLY[7], JELLY[11]);
    seg(T_L[0], T_L[1], B_L[0], B_L[1], 2.2, JELLY[6], JELLY[9]);
    seg(T_R[0], T_R[1], B_R[0], B_R[1], 2.0, JELLY[2], JELLY[5]);
    seg(B_L[0], B_L[1], B_F[0], B_F[1], 2.0, JELLY[2], JELLY[5]);
    seg(B_R[0], B_R[1], B_F[0], B_F[1], 2.0, JELLY[1], JELLY[4]);

    // Glossy diagonal specular shine streak on top & left jelly face
    seg(48 + jigX * 0.7, 50, 74 + jigX * 0.8, 39, 2.8, JELLY[9], JELLY[11]);
    seg(41 + jigX * 0.5, 70, 41 + jigX * 0.3, 93, 2.4, JELLY[9], JELLY[11]);
    disc(41 + jigX * 0.2, 102, 2.0, JELLY[11]);

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gelatinouscube_hi;
},
function(){
const tentaclemage_hi = (() => {
  // 深淵の触手魔導士　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function smp(r, v, x, y) {
    const dv = clamp(v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.08, 0, 1);
    return r[clamp(Math.floor(dv * (r.length - 0.001)), 0, r.length - 1)];
  }
  function clearL() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * S;
        layerCol.fill(0, ro + bx0, ro + bx1 + 1);
        layerTag.fill(0, ro + bx0, ro + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < MIN || iy < MIN || ix > MAX || iy > MAX || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c; layerTag[i] = 1;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1)), x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1)), y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) lpx(x, y, fn(nx, ny, x, y));
      }
    }
  }
  function commit(outD, outL) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = ro + x;
        if (layerTag[i]) out[i] = layerCol[i];
        else if (layerTag[i - 1] || layerTag[i + 1] || layerTag[i - S] || layerTag[i + S]) {
          out[i] = (layerTag[i + S] || layerTag[i + 1]) && !(layerTag[i - S] || layerTag[i - 1]) ? outL : outD;
        }
      }
    }
    clearL();
  }
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const ro = y * S;
      for (let x = bx0; x <= bx1; x++) if (layerTag[ro + x]) out[ro + x] = layerCol[ro + x];
    }
    clearL();
  }

  const ROBE = makeRamp(["#1a0b2c", "#321652", "#592884", "#8a46b8", "#b97be2", "#e4bcfa"], 10);
  const SKIN = makeRamp(["#2e1346", "#5a2880", "#8d49bc", "#be7ce4", "#e4bdf6"], 9);
  const GOLD = makeRamp(["#6e430b", "#b27622", "#e8b43e", "#ffe680"], 6);
  const EYE_RED = hex("#e21d38"), EYE_CORE = hex("#ff9e9e");
  const OUT_D = hex("#160c22"), OUT_L = hex("#4e2a6e");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const bob = Math.sin(phase) * 5.6;
    out.fill(0);
    clearL();

    const cx = 82;

    // 1. Billowing tattered floating purple robe body
    const ry0 = Math.round(62 + bob), ry1 = Math.round(138 + bob);
    for (let y = ry0; y <= ry1; y++) {
      const v = (y - ry0) / (ry1 - ry0);
      const sway = Math.sin(phase + v * 2.2) * (2.6 + v * 5.6);
      const halfW = 21 + v * 28;
      const xL = Math.round(cx - halfW + sway * 0.5), xR = Math.round(cx + halfW + sway * 0.5);
      for (let x = xL; x <= xR; x++) {
        const uR = (x - (xL + xR) * 0.5) / halfW;
        const tat = Math.sin(uR * 8.5 + phase) * 6.8;
        if (v > 0.85 && y > 130 + bob + tat) continue;
        const fold = Math.sin(uR * 5.2 + sway * 0.08) * 0.5 + 0.5;
        let c;
        if (Math.abs(uR - 0.14) < 0.13 && v > 0.12) {
          c = smp(GOLD, 0.45 + (uR - 0.01) * 2.4 - (v > 0.78 ? 0.2 : 0), x, y);
        } else {
          const lv = 0.28 + fold * 0.34 + uR * 0.20 - v * 0.16;
          c = smp(ROBE, lv, x, y);
        }
        lpx(x, y, c);
      }
    }
    commit(OUT_D, OUT_L);

    // 2. Flared high mystic shoulder collar with ornate gold trim
    ell(cx - 2, 65 + bob, 37, 13.8, (nx, ny, x, y) => {
      if (ny > 0.24) return smp(GOLD, ny > 0.65 ? 0.28 : (0.85 - Math.abs(nx) * 0.3), x, y);
      return smp(ROBE, 0.45 + nx * 0.28 - ny * 0.16, x, y);
    });
    commit(OUT_D, OUT_L);

    // 3. Raised hooded mystic sleeves
    ell(cx - 29, 80 + bob, 13.5, 20, (nx, ny, x, y) => smp(ROBE, 0.32 + nx * 0.24 - ny * 0.18, x, y));
    ell(cx + 27, 80 + bob, 13.5, 19.5, (nx, ny, x, y) => smp(ROBE, 0.52 + nx * 0.28 - ny * 0.18, x, y));
    commit(OUT_D, OUT_L);

    // 4. Bulbous octopus mage head facing right
    ell(cx - 16, 38 + bob, 14.5, 16, (nx, ny, x, y) => smp(SKIN, 0.36 + nx * 0.20 - ny * 0.28, x, y));
    ell(cx + 2, 42 + bob, 27.5, 23.5, (nx, ny, x, y) => {
      const dome = Math.hypot(nx - 0.16, ny + 0.16);
      let lv = 0.54 + (1 - dome) * 0.34 - ny * 0.22 + nx * 0.10;
      if (ny > 0.52) lv -= 0.25;
      return smp(SKIN, lv, x, y);
    });
    // Specular head crest sheen
    ell(cx + 11, 29 + bob, 9.0, 4.8, (nx, ny, x, y) => smp(SKIN, 0.88 - Math.hypot(nx, ny) * 0.2, x, y));
    commit(OUT_D, OUT_L);

    // 5. Fierce glowing crimson eyes facing right
    ell(cx + 20, 44 + bob, 3.6, 2.8, (nx, ny) => ny < 0.1 && nx > -0.2 ? EYE_CORE : EYE_RED);
    ell(cx + 7, 46 + bob, 4.8, 3.6, (nx, ny) => nx > 0.1 && Math.abs(ny) < 0.35 ? EYE_CORE : EYE_RED);
    commitRaw();

    // 6. 4 wriggling purple mouth tentacles curling below face
    const tents = [
      [-2, 40, 6.2, 0.0, 4.8], [7, 47, 7.2, 1.4, 5.2],
      [16, 44, 6.8, 2.9, 5.0], [25, 36, 5.8, 4.3, 4.4]
    ];
    for (let k = 0; k < tents.length; k++) {
      const [ox, len, amp, ph, w0] = tents[k];
      for (let i = 0; i <= 38; i++) {
        const p = i / 38;
        const x = cx + ox + Math.sin(p * 4.5 + phase * 2 + ph) * amp * p + p * 5.6;
        const y = 55 + bob + p * len;
        const w = Math.max(1.2, w0 * (1 - p * 0.65));
        ell(x, y, w, w, (nx, ny, px, py) => smp(SKIN, 0.44 + nx * 0.32 - ny * 0.18 + (p < 0.65 ? 0.12 : -0.06), px, py));
      }
      // Subtle darker suction dots inside curves
      for (let s = 1; s <= 4; s++) {
        const p = s * 0.19;
        const x = cx + ox + Math.sin(p * 4.5 + phase * 2 + ph) * amp * p + p * 5.6 - 1.2;
        const y = 55 + bob + p * len + 1.0;
        lpx(x, y, SKIN[1]); lpx(x + 1, y, SKIN[2]);
      }
    }
    commit(OUT_D, OUT_L);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tentaclemage_hi;
},
function(){
const owlbear_hi = (() => {
  // アウルベア　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function smp(r, v, x, y) {
    const dv = clamp(v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.085, 0, 1);
    return r[clamp(Math.floor(dv * (r.length - 0.001)), 0, r.length - 1)];
  }
  function clearL() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * S;
        layerCol.fill(0, ro + bx0, ro + bx1 + 1);
        layerTag.fill(0, ro + bx0, ro + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < MIN || iy < MIN || ix > MAX || iy > MAX || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c; layerTag[i] = 1;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, fn) {
    const isFn = typeof fn === "function";
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1)), x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1)), y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) lpx(x, y, isFn ? fn(nx, ny, x, y) : fn);
      }
    }
  }
  function commit(outD, outL) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = ro + x;
        if (layerTag[i]) out[i] = layerCol[i];
        else if (layerTag[i - 1] || layerTag[i + 1] || layerTag[i - S] || layerTag[i + S]) {
          out[i] = (layerTag[i + S] || layerTag[i + 1]) && !(layerTag[i - S] || layerTag[i - 1]) ? outL : outD;
        }
      }
    }
    clearL();
  }

  const FUR = makeRamp(["#2f1c11", "#4f301c", "#784a2a", "#a66c3e", "#ca925c"], 9);
  const FEATH = makeRamp(["#8c7456", "#bba380", "#e2cca8", "#fcf0d4"], 8);
  const BEAK = makeRamp(["#7a4c12", "#ce8622", "#fec63e", "#fff096"], 6);
  const CLAW = makeRamp(["#9e988a", "#e4e0d4", "#fffff4"], 4);
  const EYE_AMB = hex("#f49a22"), EYE_PUP = hex("#1d110a"), EYE_HI = hex("#fffdf2");
  const OUT_D = hex("#201410"), OUT_L = hex("#523420");

  function clawSet(fx, fy, dx, dy) {
    for (let k = -1; k <= 1; k++) {
      const cx = fx + k * 6.6, cy = fy + Math.abs(k) * 1.8;
      for (let s = 0; s <= 11; s++) {
        const p = s / 11;
        const r = Math.max(0.8, 2.5 * (1 - p * 0.72));
        ell(cx + dx * s * 1.35, cy + dy * s * 1.65, r, r, (_, ny) => ny < 0 ? CLAW[3] : CLAW[1]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const breath = Math.sin(phase * 2) * 3.5;
    const clawShift = Math.sin(phase * 2 - 0.6) * 4.0;
    out.fill(0);
    clearL();

    // 1. Far hind leg & far foreleg (dark shadow behind torso)
    ell(46, 113, 16.6, 23, (nx, ny, x, y) => smp(FUR, 0.22 - ny * 0.14, x, y));
    clawSet(53, 128, 1.2, 0.3);
    commit(OUT_D, OUT_L);

    ell(106, 106 + clawShift * 0.4, 15.5, 21, (nx, ny, x, y) => smp(FUR, 0.24 - ny * 0.16, x, y));
    clawSet(118, 122 + clawShift * 0.4, 1.4, 0.4);
    commit(OUT_D, OUT_L);

    // 2. Massive hunched bear torso with shaggy fur shoulder hump (no wings)
    ell(69, 89 - breath * 0.6, 45.5, 33 + breath * 0.4, (nx, ny, x, y) => {
      const tuft = Math.sin(x * 0.28 + y * 0.16) * 0.10;
      let lv = 0.48 + nx * 0.18 - ny * 0.32 + tuft;
      if (nx < -0.55 || ny > 0.48) lv -= 0.20;
      return smp(FUR, lv, x, y);
    });
    // Fluffy lighter chest belly ruff
    ell(91, 100 - breath * 0.4, 23, 17, (nx, ny, x, y) => {
      const f = Math.sin(Math.atan2(ny, nx) * 9) * 0.08;
      return smp(FEATH, 0.62 - ny * 0.35 + f, x, y);
    });
    commit(OUT_D, OUT_L);

    // 3. Sturdy near hind leg
    ell(53, 117, 18, 20, (nx, ny, x, y) => smp(FUR, 0.48 + nx * 0.22 - ny * 0.28 + Math.sin(y * 0.4) * 0.06, x, y));
    clawSet(62, 132, 1.2, 0.25);
    commit(OUT_D, OUT_L);

    // 4. Bulky near foreleg raised slightly menacingly
    ell(95, 102 + breath * 0.4 + clawShift, 17.2, 24.5, (nx, ny, x, y) => smp(FUR, 0.50 + nx * 0.24 - ny * 0.28 + Math.sin(y * 0.35) * 0.06, x, y));
    clawSet(109, 122 + breath * 0.4 + clawShift, 1.5, 0.35);
    commit(OUT_D, OUT_L);

    // 5. Owl feathered collar ruff & fierce head facing right
    ell(95, 60 - breath, 27, 26, (nx, ny, x, y) => {
      const feather = Math.sin(Math.atan2(ny, nx) * 9.0) * 0.14;
      const d = Math.hypot(nx, ny);
      if (d > 0.88 + feather && ny > 0.1) return smp(FEATH, 0.32, x, y);
      let lv = 0.62 + nx * 0.16 - ny * 0.32 + feather * 0.5;
      if (nx < -0.35) return smp(FUR, 0.54 - ny * 0.2, x, y);
      return smp(FEATH, lv, x, y);
    });
    // Iconic brow ear feather tufts flanking owl head
    for (let j = 0; j < 14; j++) {
      const p = j / 13;
      ell(82 - j * 1.4, 38 - breath - j * 1.8, 3.6 - p * 1.8, 3.2 - p * 1.5, (_, __, x, y) => p > 0.55 ? smp(FEATH, 0.86, x, y) : smp(FUR, 0.58, x, y));
      ell(106 - j * 0.4, 35 - breath - j * 1.8, 3.4 - p * 1.6, 3.0 - p * 1.4, (_, __, x, y) => p > 0.5 ? smp(FEATH, 0.88, x, y) : smp(FEATH, 0.46, x, y));
    }
    commit(OUT_D, OUT_L);

    // 6. Sharp hooked golden owl beak facing right + fierce amber eye
    for (let dy = -6; dy <= 11; dy++) {
      const topW = dy <= 0 ? 15 + dy * 0.8 : Math.max(1.2, 15 - dy * 1.45);
      const startX = dy > 2 ? Math.round((dy - 2) * 0.9) : 0;
      for (let dx = startX; dx <= Math.round(topW); dx++) {
        lpx(118 + dx, 60 - breath + dy, smp(BEAK, 0.78 - dy * 0.048 - dx * 0.022, 118 + dx, Math.round(60 - breath + dy)));
      }
    }
    // Dark fierce brow ridge & glowing amber eye
    ell(106, 53 - breath, 5.2, 3.8, (nx, ny) => ny < -0.25 ? OUT_D : EYE_AMB);
    ell(108, 53.5 - breath, 1.8, 2.0, EYE_PUP);
    lpx(105, 52 - breath, EYE_HI); lpx(106, 52 - breath, EYE_HI);
    commit(OUT_D, OUT_L);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return owlbear_hi;
},
function(){
const mandrake_hi = (() => {
  // 叫ぶマンドレイク　12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function smp(r, v, x, y) {
    const dv = clamp(v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.085, 0, 1);
    return r[clamp(Math.floor(dv * (r.length - 0.001)), 0, r.length - 1)];
  }
  function clearL() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * S;
        layerCol.fill(0, ro + bx0, ro + bx1 + 1);
        layerTag.fill(0, ro + bx0, ro + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < MIN || iy < MIN || ix > MAX || iy > MAX || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c; layerTag[i] = 1;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, fn) {
    const isFn = typeof fn === "function";
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1)), x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1)), y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) lpx(x, y, isFn ? fn(nx, ny, x, y) : fn);
      }
    }
  }
  function commit(outD, outL) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = ro + x;
        if (layerTag[i]) out[i] = layerCol[i];
        else if (layerTag[i - 1] || layerTag[i + 1] || layerTag[i - S] || layerTag[i + S]) {
          out[i] = (layerTag[i + S] || layerTag[i + 1]) && !(layerTag[i - S] || layerTag[i - 1]) ? outL : outD;
        }
      }
    }
    clearL();
  }
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const ro = y * S;
      for (let x = bx0; x <= bx1; x++) if (layerTag[ro + x]) out[ro + x] = layerCol[ro + x];
    }
    clearL();
  }

  const ROOT = makeRamp(["#422a18", "#6d4526", "#9a683a", "#c49258", "#e2ba7c"], 9);
  const LEAF = makeRamp(["#184420", "#2f8434", "#58b842", "#9be25e", "#d2f898"], 9);
  const MOUTH = hex("#621822"), TONGUE = hex("#d8444c");
  const OUT_D = hex("#221610"), OUT_L = hex("#523620");

  function drawLeaf(bx, by, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const st = Math.ceil(len * 1.3);
    for (let i = 0; i <= st; i++) {
      const p = i / st;
      const w = Math.sin(Math.pow(p, 0.72) * Math.PI) * wid;
      const wi = Math.ceil(w);
      for (let j = -wi; j <= wi; j++) {
        const px = Math.round(bx + ca * p * len + nx * j);
        const py = Math.round(by + sa * p * len + ny * j);
        let lv = 0.56 - (j / Math.max(1, w)) * 0.28 + p * 0.14;
        if (Math.abs(j) < 1.1 && p < 0.86) lv = 0.16;
        else if (Math.abs((p * 7) % 1 - 0.5) < 0.10 && Math.abs(j) < w * 0.72) lv -= 0.18;
        lpx(px, py, smp(LEAF, lv, px, py));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    const scream = u < 0.72;
    const vibX = scream ? Math.sin(phase * 12) * 3.2 : 0;
    const vibY = scream ? Math.cos(phase * 12) * 1.8 : 0;
    const leafWhip = scream ? Math.sin(phase * 9) * 0.34 : Math.sin(phase * 2) * 0.08;
    out.fill(0);
    clearL();

    const cx = 82 + vibX, by = 92 + vibY;

    // 1. 3 lush fresh green crown leaves shaking wildly
    drawLeaf(cx - 4, by - 29, -2.25 + leafWhip, 42, 11.8);
    drawLeaf(cx + 4, by - 29, -0.88 - leafWhip, 42, 11.8);
    drawLeaf(cx, by - 31, -1.57 + leafWhip * 0.85, 48, 13.0);
    commit(OUT_D, OUT_L);

    // 2. Stubby raised waving root arms
    const armLift = scream ? Math.sin(phase * 9) * 5.6 : 0;
    for (let s = 0; s <= 18; s++) {
      const p = s / 18, r = 6.2 * (1 - p * 0.45);
      ell(cx - 27 - p * 18, by + 4 - p * 13 + armLift, r, r, (_, ny, x, y) => smp(ROOT, 0.56 - ny * 0.28, x, y));
      ell(cx + 27 + p * 18, by + 4 - p * 13 - armLift, r, r, (_, ny, x, y) => smp(ROOT, 0.50 - ny * 0.28, x, y));
    }
    commit(OUT_D, OUT_L);

    // 3. Splayed gnarled root legs + dangling whisker tendrils
    for (let s = 0; s <= 18; s++) {
      const p = s / 18, rx = 8.4 * (1 - p * 0.55);
      ell(cx - 11 - p * 14, by + 24 + p * 27, rx, 7.0, (nx, ny, x, y) => smp(ROOT, 0.52 - nx * 0.24 - ny * 0.16, x, y));
      ell(cx + 11 + p * 14, by + 24 + p * 27, rx, 7.0, (nx, ny, x, y) => smp(ROOT, 0.48 - nx * 0.24 - ny * 0.16, x, y));
    }
    for (let s = 1; s <= 15; s++) {
      lpx(cx - 22 + Math.sin(s * 0.6 + phase * 4) * 2.2, by + 35 + s, s > 9 ? ROOT[2] : ROOT[4]);
      lpx(cx + 24 - Math.sin(s * 0.6 + phase * 4) * 2.2, by + 35 + s, s > 9 ? ROOT[2] : ROOT[4]);
    }
    commit(OUT_D, OUT_L);

    // 4. Chunky bulbous brown root humanoid body with organic bark creases
    ell(cx, by + 2, 30, 36, (nx, ny, x, y) => {
      let lv = 0.54 - nx * 0.24 - ny * 0.26;
      if (Math.hypot(nx + 0.25, ny + 0.25) < 0.48) lv += 0.24;
      if (Math.abs(ny - 0.12) < 0.06 && Math.abs(nx) > 0.5) lv -= 0.28;
      if (Math.abs(ny + 0.25) < 0.05 && nx > 0.42) lv -= 0.24;
      return smp(ROOT, lv, x, y);
    });
    // Green stem collar rim wrapping top of head
    ell(cx, by - 29, 14, 5.6, (_, ny, x, y) => smp(LEAF, 0.62 - ny * 0.35, x, y));
    commit(OUT_D, OUT_L);

    // 5. Expressive wincing screaming face
    if (scream) {
      // > < squeezed eyes
      for (let k = -4; k <= 0; k++) {
        lpx(cx - 14 - k, by - 9 + k, OUT_D); lpx(cx - 14 - k, by - 9 + k + 1, OUT_D);
        lpx(cx - 14 - k, by - 9 - k, OUT_D); lpx(cx - 14 - k, by - 9 - k - 1, OUT_D);
        lpx(cx + 14 + k, by - 9 + k, OUT_D); lpx(cx + 14 + k, by - 9 + k + 1, OUT_D);
        lpx(cx + 14 + k, by - 9 - k, OUT_D); lpx(cx + 14 + k, by - 9 - k - 1, OUT_D);
      }
      ell(cx, by + 9, 10.5, 11.8, (_, ny) => ny > 0.34 ? TONGUE : MOUTH);
    } else {
      ell(cx - 11, by - 7, 2.2, 3.0, OUT_D);
      ell(cx + 11, by - 7, 2.2, 3.0, OUT_D);
      ell(cx, by + 9, 5.6, 3.4, MOUTH);
    }
    commitRaw();

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mandrake_hi;
},
function(){
const dryad_hi = (() => {
  // 森の精霊ドライアド　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function smp(r, v, x, y) {
    const dv = clamp(v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.08, 0, 1);
    return r[clamp(Math.floor(dv * (r.length - 0.001)), 0, r.length - 1)];
  }
  function clearL() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * S;
        layerCol.fill(0, ro + bx0, ro + bx1 + 1);
        layerTag.fill(0, ro + bx0, ro + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < MIN || iy < MIN || ix > MAX || iy > MAX || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c; layerTag[i] = 1;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, fn) {
    const isFn = typeof fn === "function";
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1)), x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1)), y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) lpx(x, y, isFn ? fn(nx, ny, x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, ramp, bias) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      ell(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, r, r, (nx, ny, x, y) => smp(ramp, bias + nx * 0.20 - ny * 0.18, x, y));
    }
  }
  function commit(outD, outL) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = ro + x;
        if (layerTag[i]) out[i] = layerCol[i];
        else if (layerTag[i - 1] || layerTag[i + 1] || layerTag[i - S] || layerTag[i + S]) {
          out[i] = (layerTag[i + S] || layerTag[i + 1]) && !(layerTag[i - S] || layerTag[i - 1]) ? outL : outD;
        }
      }
    }
    clearL();
  }
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const ro = y * S;
      for (let x = bx0; x <= bx1; x++) if (layerTag[ro + x]) out[ro + x] = layerCol[ro + x];
    }
    clearL();
  }

  const BARK = makeRamp(["#3e2616", "#6a4228", "#9a6842", "#c89664"], 8);
  const LEAF = makeRamp(["#154224", "#2c7c36", "#58b842", "#9ce262", "#d6f89c"], 10);
  const GOLD = hex("#f6c44a"), WHITE = hex("#fffaf0");
  const OUT_D = hex("#1a1612"), OUT_L = hex("#45482e");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const sway = Math.sin(phase) * 5.2;
    const bob = Math.sin(phase * 2) * 1.8;
    const blink = (t === 30 || t === 31);
    out.fill(0);
    clearL();

    const cx = 84;

    // 1. Delicate forked wood branch antlers crowned with young green leaves
    seg(cx - 4, 41 + bob, cx - 22, 24 + bob, 2.8, BARK, 0.36);
    seg(cx - 16, 30 + bob, cx - 29, 32 + bob, 2.0, BARK, 0.34);
    seg(cx + 6, 41 + bob, cx + 27, 24 + bob, 2.8, BARK, 0.44);
    seg(cx + 18, 30 + bob, cx + 31, 34 + bob, 2.0, BARK, 0.40);
    const al = [[-25, 22, 5.6], [-32, 32, 4.6], [27, 22, 5.8], [34, 34, 4.8]];
    for (const [ox, oy, r] of al) {
      ell(cx + ox + sway * 0.4, oy + bob, r, r * 0.85, (nx, ny, x, y) => smp(LEAF, 0.62 + nx * 0.16 - ny * 0.25, x, y));
    }
    commit(OUT_D, OUT_L);

    // 2. Flowing long emerald leaf hair cascading behind head in breeze
    for (let y = Math.round(38 + bob); y <= Math.round(106 + bob); y++) {
      const v = (y - (38 + bob)) / 68;
      const hx = cx - 9 - v * 20 + Math.sin(phase + v * 2.4) * (2.6 + v * 5.6);
      const hw = 10.5 + Math.sin(v * Math.PI) * 7.8;
      ell(hx, y, hw, 4.6, (nx, ny, x, y2) => smp(LEAF, 0.46 + nx * 0.26 + Math.sin(nx * 5) * 0.08, x, y2));
    }
    commit(OUT_D, OUT_L);

    // 3. Slender woody legs
    seg(cx - 4, 108, cx - 7, 138, 4.5, BARK, 0.44);
    seg(cx + 7, 108, cx + 11, 138, 4.5, BARK, 0.60);
    commit(OUT_D, OUT_L);

    // 4. Airy moss & young-leaf petal skirt dress fluttering softly
    const dy0 = Math.round(78 + bob), dy1 = Math.round(121 + bob);
    for (let y = dy0; y <= dy1; y++) {
      const v = (y - dy0) / (dy1 - dy0);
      const drift = sway * v * 0.9;
      const hw = 11.2 + v * 21.5;
      for (let x = Math.round(cx - hw + drift); x <= Math.round(cx + hw + drift); x++) {
        const uD = (x - (cx + drift)) / hw;
        const petal = Math.abs(Math.sin(uD * Math.PI * 2.5)) * 7.2;
        if (v > 0.78 && y > dy1 - 8 + petal) continue;
        const lv = 0.48 + uD * 0.22 + (1 - v) * 0.14 + Math.sin(uD * 10) * 0.06;
        lpx(x, y, smp(LEAF, lv, x, y));
      }
    }
    ell(cx + 7, 86 + bob, 4.0, 4.0, GOLD);
    lpx(cx + 6, 85 + bob, WHITE); lpx(cx + 7, 86 + bob, hex("#d98b24"));
    commit(OUT_D, OUT_L);

    // 5. Slender bark-tan upper torso & gentle arm
    ell(cx, 72 + bob, 10.6, 13.8, (nx, ny, x, y) => smp(BARK, 0.56 + nx * 0.24 - ny * 0.18, x, y));
    seg(cx + 7, 67 + bob, cx + 20, 81 + bob + sway * 0.25, 3.6, BARK, 0.64);
    commit(OUT_D, OUT_L);

    // 6. Serene face facing right with leaf bangs & blinking eye
    ell(cx + 2, 50 + bob, 13.8, 14.8, (nx, ny, x, y) => smp(BARK, 0.62 + nx * 0.24 - ny * 0.22, x, y));
    ell(cx - 2, 39 + bob, 15.2, 8.2, (nx, ny, x, y) => smp(LEAF, 0.56 + nx * 0.24 - ny * 0.16, x, y));
    if (blink) {
      for (let dx = 5; dx <= 11; dx++) lpx(cx + dx, 52 + bob, OUT_D);
    } else {
      ell(cx + 9, 51 + bob, 2.2, 2.8, OUT_D);
      lpx(cx + 10, 50 + bob, WHITE); lpx(cx + 10, 51 + bob, WHITE);
    }
    commit(OUT_D, OUT_L);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dryad_hi;
},
function(){
const gnoll_hi = (() => {
  // ハイエナ戦士ノール　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function smp(r, v, x, y) {
    const dv = clamp(v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.085, 0, 1);
    return r[clamp(Math.floor(dv * (r.length - 0.001)), 0, r.length - 1)];
  }
  function clearL() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * S;
        layerCol.fill(0, ro + bx0, ro + bx1 + 1);
        layerTag.fill(0, ro + bx0, ro + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < MIN || iy < MIN || ix > MAX || iy > MAX || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c; layerTag[i] = 1;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, fn) {
    const isFn = typeof fn === "function";
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1)), x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1)), y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) lpx(x, y, isFn ? fn(nx, ny, x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.3));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      ell(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, r, r, fn);
    }
  }
  function commit(outD, outL) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = ro + x;
        if (layerTag[i]) out[i] = layerCol[i];
        else if (layerTag[i - 1] || layerTag[i + 1] || layerTag[i - S] || layerTag[i + S]) {
          out[i] = (layerTag[i + S] || layerTag[i + 1]) && !(layerTag[i - S] || layerTag[i - 1]) ? outL : outD;
        }
      }
    }
    clearL();
  }

  const FUR = makeRamp(["#422a18", "#6d482a", "#9f7044", "#cf9e66", "#e5c28e"], 9);
  const LTHR = makeRamp(["#2e1c12", "#4e3020", "#7e4d2c", "#a46a3f"], 6);
  const IRON = makeRamp(["#3e4654", "#687488", "#9ea9be", "#dce4f0", "#ffffff"], 8);
  const EYE = hex("#ea8626"), MOUTH = hex("#c23a3e"), FANG = hex("#f8fbff");
  const OUT_D = hex("#201410"), OUT_L = hex("#523620");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const pant = Math.sin(phase * 3) * 3.2;
    const weapTilt = Math.sin(phase * 2) * 4.0;
    out.fill(0);
    clearL();

    // 1. Far digitigrade leg + shaggy tail
    seg(49, 102, 33, 93 + pant * 0.4, 6.6, (nx, ny, x, y) => smp(FUR, 0.22 - ny * 0.12, x, y));
    seg(58, 102, 49, 120, 9.2, (nx, ny, x, y) => smp(FUR, 0.24 - ny * 0.10, x, y));
    seg(49, 120, 53, 138, 7.2, (nx, ny, x, y) => smp(FUR, 0.22 - ny * 0.10, x, y));
    seg(53, 138, 62, 140, 5.5, (nx, ny, x, y) => smp(FUR, 0.26 - ny * 0.10, x, y));
    commit(OUT_D, OUT_L);

    // 2. Hunched spotted hyena torso with jagged dark dorsal mane & ragged leather armor
    ell(69, 82 - pant * 0.5, 29, 27 + pant * 0.3, (nx, ny, x, y) => {
      const sp = (Math.sin(x * 0.35 + y * 0.22) * Math.cos(x * 0.21 - y * 0.38)) > 0.52;
      if (ny < -0.50 + Math.sin(x * 0.45) * 0.09) return smp(FUR, 0.14 + Math.sin(x * 0.6) * 0.06, x, y);
      if (sp && ny > -0.3) return smp(FUR, 0.20, x, y);
      return smp(FUR, 0.52 + nx * 0.22 - ny * 0.26, x, y);
    });
    // Ragged leather chest strap & loincloth
    seg(53, 66 - pant * 0.5, 84, 95 - pant * 0.5, 5.5, (_, ny, x, y) => smp(LTHR, 0.54 - ny * 0.30, x, y));
    ell(69, 104, 25.5, 10.0, (nx, ny, x, y) => smp(LTHR, (ny > 0.3 || ((Math.round(nx * 6) & 1) === 0)) ? 0.25 : 0.62, x, y));
    commit(OUT_D, OUT_L);

    // 3. Sturdy near digitigrade leg
    seg(75, 104, 84, 120, 10.0, (nx, ny, x, y) => smp(FUR, 0.52 + nx * 0.22 - ny * 0.18, x, y));
    seg(84, 120, 78, 138, 7.8, (nx, ny, x, y) => smp(FUR, 0.46 + nx * 0.18 - ny * 0.14, x, y));
    seg(78, 138, 91, 140, 5.8, (nx, ny, x, y) => smp(FUR, 0.50 + nx * 0.14 - ny * 0.14, x, y));
    commit(OUT_D, OUT_L);

    // 4. Huge heavy notched jagged iron cleaver gripped in right hand
    const hx = 95, hy = 89 + weapTilt * 0.5;
    seg(hx - 4, hy + 11, hx + 24, hy - 31 + weapTilt, 3.2, (_, ny, x, y) => smp(LTHR, 0.44 - ny * 0.2, x, y));
    for (let j = 0; j <= 56; j++) {
      const p = j / 56;
      const bx = hx + 15 + p * 18, by = hy - 11 - p * 40 + weapTilt;
      const wid = 9.4 + p * 8.4;
      const notch = ((j >= 16 && j <= 20) || (j >= 37 && j <= 41)) ? -4.2 : 0;
      for (let d = -Math.round(wid * 0.6); d <= Math.round(wid + notch); d++) {
        const px = Math.round(bx + d * 0.85), py = Math.round(by + d * 0.45);
        let lv = 0.52 + (d / wid) * 0.22 + p * 0.10;
        if (d >= wid + notch - 3.0) lv = 0.96;
        else if (d < -wid * 0.2) lv = 0.24;
        lpx(px, py, smp(IRON, lv, px, py));
        lpx(px, py + 1, smp(IRON, lv, px, py + 1));
      }
    }
    commit(OUT_D, OUT_L);

    // 5. Muscular near arm clutching cleaver handle
    seg(75, 73 - pant * 0.4, hx, hy, 8.4, (nx, ny, x, y) => smp(FUR, 0.52 - ny * 0.28 + nx * 0.14, x, y));
    commit(OUT_D, OUT_L);

    // 6. Fierce snarling hyena head facing right with pointed ears & fangs
    for (let j = 0; j <= 15; j++) {
      const p = j / 15, w = Math.max(1.2, 7.2 - p * 5.8);
      ell(78 - j * 0.6, 40 - pant - j * 2.1, w, 3.2, (_, __, x, y) => smp(FUR, p > 0.55 ? 0.28 : 0.54, x, y));
      ell(93 + j * 0.2, 40 - pant - j * 2.1, w, 3.2, (_, __, x, y) => smp(FUR, p > 0.55 ? 0.30 : 0.64, x, y));
    }
    ell(86, 53 - pant, 19.5, 16.8, (nx, ny, x, y) => smp(FUR, 0.54 + nx * 0.16 - ny * 0.30, x, y));
    ell(106, 55 - pant, 13.8, 9.0, (nx, ny, x, y) => smp(FUR, 0.58 - ny * 0.32 - (nx > 0.5 ? 0.25 : 0), x, y));
    // Red snarling open jaw + sharp white fangs
    for (let x = 97; x <= 116; x++) { lpx(x, 60 - pant, MOUTH); lpx(x, 61 - pant, MOUTH); lpx(x, 62 - pant, MOUTH); }
    for (const fx of [102, 108, 113]) { lpx(fx, 58 - pant, FANG); lpx(fx + 1, 58 - pant, FANG); lpx(fx, 59 - pant, FANG); lpx(fx, 60 - pant, FANG); }
    lpx(106, 62 - pant, FANG); lpx(106, 63 - pant, FANG);
    // Dark snout nose & fierce amber eye
    ell(118, 52 - pant, 2.8, 2.5, OUT_D);
    ell(96, 49 - pant, 3.0, 2.4, (_, ny) => ny < -0.25 ? OUT_D : EYE);
    commit(OUT_D, OUT_L);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gnoll_hi;
},
function(){
const satyr_hi = (() => {
  // 角笛のサテュロス　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function smp(r, v, x, y) {
    const dv = clamp(v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.08, 0, 1);
    return r[clamp(Math.floor(dv * (r.length - 0.001)), 0, r.length - 1)];
  }
  function clearL() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * S;
        layerCol.fill(0, ro + bx0, ro + bx1 + 1);
        layerTag.fill(0, ro + bx0, ro + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < MIN || iy < MIN || ix > MAX || iy > MAX || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c; layerTag[i] = 1;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1)), x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1)), y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) lpx(x, y, fn(nx, ny, x, y));
      }
    }
  }
  function seg(x0, y0, x1, y1, r, ramp, bias) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.3));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      ell(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, r, r, (nx, ny, x, y) => smp(ramp, bias + nx * 0.22 - ny * 0.18, x, y));
    }
  }
  function commit(outD, outL) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = ro + x;
        if (layerTag[i]) out[i] = layerCol[i];
        else if (layerTag[i - 1] || layerTag[i + 1] || layerTag[i - S] || layerTag[i + S]) {
          out[i] = (layerTag[i + S] || layerTag[i + 1]) && !(layerTag[i - S] || layerTag[i - 1]) ? outL : outD;
        }
      }
    }
    clearL();
  }

  const FUR = makeRamp(["#382214", "#5c3822", "#8a5836", "#b87e52", "#d8a474"], 9);
  const SKIN = makeRamp(["#9e704e", "#c6966e", "#ecc49c", "#ffe2be"], 7);
  const HORN = makeRamp(["#6b5028", "#a68248", "#e0be7c", "#fff0be"], 6);
  const SASH = makeRamp(["#1a4e26", "#2c7e3e", "#52b44e", "#94e87c"], 7);
  const MOTE = hex("#a8fc8e"), WHITE = hex("#fffff0");
  const OUT_D = hex("#201410"), OUT_L = hex("#523620");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    const bob = Math.abs(Math.sin(phase * 2)) * 4.5;
    const tap = Math.max(0, Math.sin(phase * 4)) * 6.5;
    out.fill(0);
    clearL();

    const cx = 76;

    // 1. Far shaggy goat leg & hoof
    seg(cx - 9, 93 - bob * 0.5, cx - 15, 115 - bob * 0.3, 8.8, FUR, 0.28);
    seg(cx - 15, 115 - bob * 0.3, cx - 11, 136, 5.5, FUR, 0.28);
    ell(cx - 7, 138, 6.8, 4.0, (_, ny) => ny < 0 ? HORN[1] : FUR[0]);
    commit(OUT_D, OUT_L);

    // 2. Near shaggy goat leg rhythmically tapping hoof + tail tuft
    seg(cx + 5, 93 - bob * 0.5, cx + 13, 113 - bob * 0.3 - tap * 0.4, 9.5, FUR, 0.54);
    seg(cx + 13, 113 - bob * 0.3 - tap * 0.4, cx + 9, 134 - tap, 6.0, FUR, 0.56);
    ell(cx + 15, 136 - tap, 7.2, 4.2, (_, ny, x, y) => ny < 0 ? smp(HORN, 0.52, x, y) : FUR[1]);
    ell(cx - 20, 98 - bob * 0.5, 5.2, 4.8, (nx, ny, x, y) => smp(FUR, 0.52 - ny * 0.2, x, y));
    commit(OUT_D, OUT_L);

    // 3. Human upper torso & tight woodland green shoulder sash
    ell(cx, 78 - bob, 15.5, 19.5, (nx, ny, x, y) => {
      if (ny > 0.56) return smp(FUR, 0.44 + nx * 0.16, x, y);
      return smp(SKIN, 0.58 + nx * 0.22 - ny * 0.16, x, y);
    });
    seg(cx - 10, 63 - bob, cx + 11, 83 - bob, 4.3, SASH, 0.58);
    commit(OUT_D, OUT_L);

    // 4. Twin curled ringed goat horns sweeping backward
    for (let k = 0; k < 2; k++) {
      const ox = k === 0 ? -7 : 9, oy = k === 0 ? -2 : 0;
      for (let i = 0; i <= 26; i++) {
        const p = i / 26, a = -1.2 - p * 3.1;
        const hx = cx + ox - p * 15.5 + Math.cos(a) * 11.6;
        const hy = 34 - bob + oy + Math.sin(a) * 11.6;
        const ridge = Math.sin(p * 24) > 0.3 ? 0.12 : -0.10;
        ell(hx, hy, Math.max(1.8, 4.8 * (1 - p * 0.48)), Math.max(1.8, 4.8 * (1 - p * 0.48)), (_, ny, x, y) => smp(HORN, 0.64 - ny * 0.28 + ridge, x, y));
      }
    }
    commit(OUT_D, OUT_L);

    // 5. Head facing right with tousled hair, pointed ear, content closed eyes
    ell(cx + 2, 49 - bob, 15, 14.6, (nx, ny, x, y) => smp(SKIN, 0.62 + nx * 0.22 - ny * 0.18, x, y));
    ell(cx - 4, 38 - bob, 16, 8.6, (nx, ny, x, y) => smp(FUR, 0.52 + nx * 0.22 - ny * 0.18, x, y));
    seg(cx - 11, 49 - bob, cx - 22, 45 - bob, 3.2, SKIN, 0.60);
    for (let dx = 7; dx <= 12; dx++) lpx(cx + dx, 47 - bob, OUT_D);
    commit(OUT_D, OUT_L);

    // 6. Wooden horizontal flute held to lips + arms
    seg(cx + 11, 56 - bob, cx + 47, 56 - bob, 3.2, HORN, 0.58);
    for (const fx of [24, 33, 40]) lpx(cx + fx, 56 - bob, OUT_D);
    seg(cx + 7, 67 - bob, cx + 22, 58 - bob, 4.0, SKIN, 0.56);
    seg(cx - 2, 69 - bob, cx + 31, 58 - bob, 4.0, SKIN, 0.66);
    commit(OUT_D, OUT_L);

    // 7. Single gentle floating green light mote rising from flute music
    const mx = cx + 45 + Math.sin(u * TAU) * 6.8;
    const my = 49 - u * 27;
    ell(mx, my, 3.6, 3.6, (nx, ny) => Math.hypot(nx, ny) < 0.52 ? (u < 0.6 ? WHITE : MOTE) : SASH[5]);
    commit(OUT_D, OUT_L);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return satyr_hi;
},
function(){
const lamia_hi = (() => {
  // 蛇女のラミア　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function smp(r, v, x, y) {
    const dv = clamp(v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.08, 0, 1);
    return r[clamp(Math.floor(dv * (r.length - 0.001)), 0, r.length - 1)];
  }
  function clearL() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * S;
        layerCol.fill(0, ro + bx0, ro + bx1 + 1);
        layerTag.fill(0, ro + bx0, ro + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < MIN || iy < MIN || ix > MAX || iy > MAX || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c; layerTag[i] = 1;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, fn) {
    const isFn = typeof fn === "function";
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1)), x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1)), y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) lpx(x, y, isFn ? fn(nx, ny, x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, ramp, bias) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.3));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      ell(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, r, r, (nx, ny, x, y) => smp(ramp, bias + nx * 0.22 - ny * 0.18, x, y));
    }
  }
  function commit(outD, outL) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = ro + x;
        if (layerTag[i]) out[i] = layerCol[i];
        else if (layerTag[i - 1] || layerTag[i + 1] || layerTag[i - S] || layerTag[i + S]) {
          out[i] = (layerTag[i + S] || layerTag[i + 1]) && !(layerTag[i - S] || layerTag[i - 1]) ? outL : outD;
        }
      }
    }
    clearL();
  }

  const SNAKE = makeRamp(["#104028", "#1d6c44", "#2ca45e", "#62d67c", "#a4f0a8"], 10);
  const BELLY = makeRamp(["#9ab46a", "#c8e094", "#eef8c4"], 5);
  const SKIN = makeRamp(["#b0826a", "#d2a286", "#f4ceb2", "#ffe8d4"], 7);
  const PURP = makeRamp(["#2e1240", "#5a247c", "#8e40b8", "#c278e8"], 8);
  const GOLD = makeRamp(["#8a5e18", "#e2b238", "#ffec94"], 5);
  const WHITE = hex("#fffaf0");
  const OUT_D = hex("#141a16"), OUT_L = hex("#2f5c3a");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const sway = Math.sin(phase) * 4.8;
    const blink = (t === 32 || t === 33);
    out.fill(0);
    clearL();

    // 1. Long glossy emerald snake tail coiling in elegant S-wave across base
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const x = 93 - p * 75 + Math.sin(p * 6.5 - phase * 2) * 6.6 * p;
      const y = 82 + Math.pow(p, 0.72) * 51 + Math.cos(p * 5.2 - phase * 2) * 8.0 * (0.3 + 0.7 * p);
      const r = 16.8 * (1 - p * 0.72);
      ell(x + sway * (1 - p) * 0.4, y, r, r * 0.85, (nx, ny, px, py) => {
        if (nx > 0.24 && ny > -0.22 && p < 0.72) {
          const plate = ((i % 5) < 2) ? 0.86 : 0.48;
          return smp(BELLY, plate - ny * 0.16, px, py);
        }
        const scale = Math.sin(px * 0.55 + (Math.floor(py / 4) & 1) * 1.6) * 0.08;
        return smp(SNAKE, 0.52 - ny * 0.34 + scale + (ny < -0.45 && p < 0.85 ? 0.20 : 0), px, py);
      });
    }
    commit(OUT_D, OUT_L);

    const ux = 95 + sway, uy = 53;

    // 2. Cascading dark violet hair behind head & shoulders
    for (let y = uy - 18; y <= uy + 31; y++) {
      const v = (y - (uy - 18)) / 49;
      ell(ux - 11 - v * 11 + Math.sin(phase + v * 2.0) * 3.0, y, 11.4, 5.5, (nx, ny, px, py) => smp(PURP, 0.46 + nx * 0.26, px, py));
    }
    commit(OUT_D, OUT_L);

    // 3. Human upper torso, purple bodice & golden waist girdle
    ell(ux, uy + 24, 12.8, 16.8, (nx, ny, px, py) => {
      if (ny > 0.52) return smp(GOLD, 0.62 - Math.abs(nx) * 0.3, px, py);
      if (ny > -0.22 && ny < 0.42) return smp(PURP, 0.52 + nx * 0.28, px, py);
      return smp(SKIN, 0.62 + nx * 0.22, px, py);
    });
    // Back arm raised gracefully with gold armlet
    seg(ux + 9, uy + 13, ux + 22, uy + 26, 4.0, SKIN, 0.56);
    ell(ux + 18, uy + 22, 3.6, 3.6, GOLD[3]);
    // Front arm with gold bangles
    seg(ux - 7, uy + 15, ux - 20, uy + 33, 4.2, SKIN, 0.66);
    ell(ux - 16, uy + 29, 3.6, 3.6, GOLD[3]);
    commit(OUT_D, OUT_L);

    // 4. Serene head facing right with violet bangs, gold circlet & blinking eye
    ell(ux + 2, uy - 2, 13.8, 14.6, (nx, ny, px, py) => smp(SKIN, 0.66 + nx * 0.22 - ny * 0.16, px, py));
    ell(ux - 2, uy - 13, 15.5, 8.0, (nx, ny, px, py) => smp(PURP, 0.50 + nx * 0.26 - ny * 0.14, px, py));
    for (let dx = -7; dx <= 11; dx++) { lpx(ux + dx, uy - 11, GOLD[2]); lpx(ux + dx, uy - 10, GOLD[1]); }
    lpx(ux + 4, uy - 13, WHITE); lpx(ux + 4, uy - 12, GOLD[4]);
    if (blink) {
      for (let dx = 6; dx <= 11; dx++) lpx(ux + dx, uy, OUT_D);
    } else {
      ell(ux + 9, uy - 1, 2.2, 2.8, OUT_D);
      lpx(ux + 10, uy - 2, WHITE);
    }
    commit(OUT_D, OUT_L);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lamia_hi;
},
function(){
const siren_hi = (() => {
  // 歌うセイレーン　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function smp(r, v, x, y) {
    const dv = clamp(v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.08, 0, 1);
    return r[clamp(Math.floor(dv * (r.length - 0.001)), 0, r.length - 1)];
  }
  function clearL() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * S;
        layerCol.fill(0, ro + bx0, ro + bx1 + 1);
        layerTag.fill(0, ro + bx0, ro + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < MIN || iy < MIN || ix > MAX || iy > MAX || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c; layerTag[i] = 1;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, fn) {
    const isFn = typeof fn === "function";
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1)), x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1)), y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) lpx(x, y, isFn ? fn(nx, ny, x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, ramp, bias) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.3));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      ell(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, r, r, (nx, ny, x, y) => smp(ramp, bias + nx * 0.22 - ny * 0.18, x, y));
    }
  }
  function commit(outD, outL) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = ro + x;
        if (layerTag[i]) out[i] = layerCol[i];
        else if (layerTag[i - 1] || layerTag[i + 1] || layerTag[i - S] || layerTag[i + S]) {
          out[i] = (layerTag[i + S] || layerTag[i + 1]) && !(layerTag[i - S] || layerTag[i - 1]) ? outL : outD;
        }
      }
    }
    clearL();
  }

  const WING = makeRamp(["#1a3f8c", "#3478d6", "#6ebaf6", "#cfeaff", "#ffffff"], 11);
  const HAIR = makeRamp(["#183a82", "#2c68c4", "#5aa8ee", "#a4d8fc"], 8);
  const SKIN = makeRamp(["#be947e", "#e2ba9e", "#fae0c8", "#fff4e8"], 7);
  const TEAL = makeRamp(["#1f5c8a", "#3a8eb8", "#74cbe4", "#d6f2ff"], 8);
  const OUT_D = hex("#121830"), OUT_L = hex("#2f568c");

  function drawWing(bx, by, dirX, flap) {
    for (let f = 0; f < 6; f++) {
      const p = f / 5;
      const len = 53 - f * 5.2;
      const ang = (dirX < 0 ? Math.PI : 0) + (dirX < 0 ? (0.48 - p * 0.85) : (-0.48 + p * 0.85)) + flap * (dirX < 0 ? 1 : -1);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let i = 0; i <= 34; i++) {
        const q = i / 34;
        const wx = bx + ca * (q * len), wy = by + sa * (q * len) - Math.sin(q * Math.PI) * 6.8;
        const w = Math.max(1.3, (7.4 - f * 0.65) * (1 - q * 0.46));
        ell(wx, wy, w, w * 0.85, (nx, ny, px, py) => smp(WING, q > 0.72 ? 0.94 : (f === 0 ? 0.68 : 0.24 + q * 0.42 - ny * 0.14), px, py));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    const flap = Math.sin(phase * 2) * 0.28;
    const bob = Math.sin(phase * 2 - 0.5) * 5.4;
    out.fill(0);
    clearL();

    const cx = 80;

    // 1. Pair of sweeping layered azure sea-bird wings
    drawWing(cx + 4, 68 + bob, 1, flap);
    commit(OUT_D, OUT_L);
    drawWing(cx - 4, 68 + bob, -1, flap);
    commit(OUT_D, OUT_L);

    // 2. Flowing long royal-blue hair cascading behind back
    for (let y = Math.round(40 + bob); y <= Math.round(115 + bob); y++) {
      const v = (y - (40 + bob)) / 75;
      ell(cx - 9 - v * 20 + Math.sin(phase + v * 2.5) * 4.0, y, 10.6 + Math.sin(v * Math.PI) * 6.2, 4.8, (nx, ny, px, py) => smp(HAIR, 0.48 + nx * 0.26, px, py));
    }
    commit(OUT_D, OUT_L);

    // 3. Floating slender legs
    seg(cx - 4, 105 + bob, cx - 11, 131 + bob, 4.0, SKIN, 0.56);
    seg(cx + 4, 105 + bob, cx + 2, 136 + bob, 4.2, SKIN, 0.68);
    commit(OUT_D, OUT_L);

    // 4. Feathered teal sea-witch dress flaring gently
    const dy0 = Math.round(78 + bob), dy1 = Math.round(114 + bob);
    for (let y = dy0; y <= dy1; y++) {
      const v = (y - dy0) / (dy1 - dy0);
      const hw = 10.2 + v * 18.2;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const uD = (x - cx) / hw;
        const notch = Math.abs(Math.sin(uD * Math.PI * 3)) * 5.6;
        if (v > 0.78 && y > dy1 - 6 + notch) continue;
        lpx(x, y, smp(TEAL, v > 0.72 ? 0.90 : 0.48 + uD * 0.24, x, y));
      }
    }
    commit(OUT_D, OUT_L);

    // 5. Graceful upper torso & arm raised singing
    ell(cx, 71 + bob, 10.2, 12.8, (nx, ny, px, py) => smp(SKIN, 0.62 + nx * 0.22, px, py));
    seg(cx + 7, 64 + bob, cx + 22, 75 + bob, 3.6, SKIN, 0.68);
    commit(OUT_D, OUT_L);

    // 6. Head facing right with white feather crest ornament & singing lips
    ell(cx + 2, 47 + bob, 13.4, 14.2, (nx, ny, px, py) => smp(SKIN, 0.66 + nx * 0.22 - ny * 0.14, px, py));
    ell(cx - 2, 36 + bob, 14.6, 8.0, (nx, ny, px, py) => smp(HAIR, 0.50 + nx * 0.24, px, py));
    for (let j = 0; j < 11; j++) {
      const p = j / 10;
      ell(cx - 4 - j * 2.0, 31 + bob - j * 1.1, Math.max(1.2, 4.4 - p * 2.4), Math.max(1.2, 3.8 - p * 2.0), (_, __, px, py) => smp(WING, 0.96 - p * 0.16, px, py));
    }
    // Peaceful closed singing eye & small open O mouth
    for (let dx = 8; dx <= 12; dx++) lpx(cx + dx, 47 + bob, OUT_D);
    ell(cx + 11, 53 + bob, 1.5, 1.7, WING[1]);
    commit(OUT_D, OUT_L);

    // 7. Pale-blue glowing singing motes floating up from lips
    for (let i = 0; i < 3; i++) {
      const mp = (u + i * 0.33) % 1;
      const mx = cx + 24 + mp * 27 + Math.sin(mp * TAU + i) * 3.6;
      const my = 53 + bob - mp * 34;
      ell(mx, my, 3.0, 3.0, (nx, ny) => Math.hypot(nx, ny) < 0.5 ? WING[10] : WING[6]);
    }
    commit(OUT_D, OUT_L);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return siren_hi;
},
function(){
const grimreaper_hi = (() => {
  // 大鎌の死神リーパー　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function smp(r, v, x, y) {
    const dv = clamp(v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.08, 0, 1);
    return r[clamp(Math.floor(dv * (r.length - 0.001)), 0, r.length - 1)];
  }
  function clearL() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * S;
        layerCol.fill(0, ro + bx0, ro + bx1 + 1);
        layerTag.fill(0, ro + bx0, ro + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < MIN || iy < MIN || ix > MAX || iy > MAX || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c; layerTag[i] = 1;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, fn) {
    const isFn = typeof fn === "function";
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1)), x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1)), y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) lpx(x, y, isFn ? fn(nx, ny, x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, ramp, bias) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.3));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      ell(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, r, r, (nx, ny, x, y) => smp(ramp, bias + nx * 0.20 - ny * 0.18, x, y));
    }
  }
  function commit(outD, outL) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = ro + x;
        if (layerTag[i]) out[i] = layerCol[i];
        else if (layerTag[i - 1] || layerTag[i + 1] || layerTag[i - S] || layerTag[i + S]) {
          out[i] = (layerTag[i + S] || layerTag[i + 1]) && !(layerTag[i - S] || layerTag[i - 1]) ? outL : outD;
        }
      }
    }
    clearL();
  }

  const CLOAK = makeRamp(["#100e1b", "#1e1c32", "#343050", "#58547c", "#8c88ba"], 9);
  const SKULL = makeRamp(["#7a746a", "#b4aca0", "#e6dfd2", "#fffaf0"], 7);
  const STEEL = makeRamp(["#424d60", "#6e7d94", "#a8bcd6", "#e4f0ff", "#ffffff"], 9);
  const WOOD = makeRamp(["#3e281a", "#6e4a30", "#9c6d48"], 5);
  const OUT_D = hex("#0e0c16"), OUT_L = hex("#3b385a");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    const bob = Math.sin(phase) * 5.2;
    const glintPos = u * 1.6 - 0.2;
    out.fill(0);
    clearL();

    const cx = 69;

    // 1. Towering long wooden scythe shaft + massive gleaming curved silver scythe blade
    const shX0 = 33, shY0 = 128 + bob * 0.4;
    const shX1 = 109, shY1 = 33 + bob;
    seg(shX0, shY0, shX1, shY1, 3.2, WOOD, 0.48);

    for (let i = 0; i <= 110; i++) {
      const p = i / 110;
      const bx = shX1 + Math.sin(p * Math.PI * 0.72) * 36.5 - p * 10;
      const by = shY1 - 4 + p * 58 - Math.sin(p * Math.PI * 0.85) * 14.5;
      const w = (1 - Math.pow(p, 1.25)) * 10.2 + 1.4;
      const glint = Math.abs(p - glintPos) < 0.14;
      ell(bx, by, w, w * 0.9, (nx, ny, px, py) => {
        if (glint) return smp(STEEL, 0.92 - Math.abs(nx) * 0.1, px, py);
        return smp(STEEL, nx < -0.1 ? 0.84 : (nx < 0.35 ? 0.56 : 0.24), px, py);
      });
    }
    if (glintPos > 0.1 && glintPos < 0.9) {
      const gp = glintPos;
      const gx = shX1 + Math.sin(gp * Math.PI * 0.72) * 36.5 - gp * 10;
      const gy = shY1 - 4 + gp * 58 - Math.sin(gp * Math.PI * 0.85) * 14.5;
      for (let k = -8; k <= 8; k++) {
        const col = Math.abs(k) < 3 ? STEEL[8] : STEEL[6];
        lpx(gx + k, gy, col); lpx(gx, gy + k, col);
      }
    }
    commit(OUT_D, OUT_L);

    // 2. Flowing jet-black hooded cloak with tattered floating hem
    const ry0 = Math.round(55 + bob), ry1 = Math.round(138 + bob);
    for (let y = ry0; y <= ry1; y++) {
      const v = (y - ry0) / (ry1 - ry0);
      const sway = Math.sin(phase + v * 2.2) * (2.6 + v * 6.6);
      const hw = 20 + v * 27.5;
      const xL = Math.round(cx - hw + sway * 0.6), xR = Math.round(cx + hw + sway * 0.6);
      for (let x = xL; x <= xR; x++) {
        const uR = (x - (xL + xR) * 0.5) / hw;
        const tat = Math.sin(uR * 9.0 + phase * 2) * 7.8;
        if (v > 0.84 && y > ry1 - 9 + tat) continue;
        const fold = Math.sin(uR * 5.0) * 0.5 + 0.5;
        let lv = 0.26 + fold * 0.30 + uR * 0.18 - v * 0.14;
        if (uR < -0.45 || fold < 0.3) lv -= 0.14;
        lpx(x, y, smp(CLOAK, lv, x, y));
      }
    }
    commit(OUT_D, OUT_L);

    // 3. Large sweeping pointed grim hood overhanging deep void cavity
    ell(cx, 44 + bob, 23, 24.8, (nx, ny, px, py) => {
      if (nx > 0.22 && ny > -0.25 && ny < 0.75) return OUT_D;
      return smp(CLOAK, 0.38 - ny * 0.22 + nx * 0.18, px, py);
    });
    seg(cx - 11, 29 + bob, cx - 35, 38 + bob + Math.sin(phase) * 3.0, 8.2, CLOAK, 0.30);
    commit(OUT_D, OUT_L);

    // 4. Crisp pale ivory skull face peeking right
    ell(cx + 8, 49 + bob, 11.4, 11.8, (nx, ny, px, py) => smp(SKULL, 0.66 + nx * 0.20 - ny * 0.24, px, py));
    ell(cx + 12, 48 + bob, 3.0, 3.2, OUT_D);
    lpx(cx + 16, 53 + bob, OUT_D); lpx(cx + 17, 53 + bob, OUT_D);
    for (const tx of [10, 14]) { lpx(cx + tx, 57 + bob, OUT_D); lpx(cx + tx, 58 + bob, OUT_D); }
    commit(OUT_D, OUT_L);

    // 5. Cloaked sleeves & bony skeletal hands gripping scythe shaft
    seg(cx + 7, 78 + bob, cx + 18, 71 + bob, 8.6, CLOAK, 0.30);
    ell(cx + 18, 69 + bob, 5.4, 5.0, (nx, ny, px, py) => smp(SKULL, 0.72 - ny * 0.2 + nx * 0.15, px, py));
    seg(cx - 9, 84 + bob, cx - 18, 102 + bob, 8.4, CLOAK, 0.30);
    ell(cx - 16, 102 + bob, 5.2, 4.8, (nx, ny, px, py) => smp(SKULL, 0.70 - ny * 0.2 + nx * 0.15, px, py));
    commit(OUT_D, OUT_L);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return grimreaper_hi;
}
]);
