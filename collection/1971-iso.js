window.pixelBatch("1971-iso",[
function(){
const zucchini_iso = (() => {
  // ズッキーニ　12fps・50コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,W=2,Y=3,I=4,V=5,N=6,U=7,L=8;
  const hex = ["","#26192c","#fffef6","#d2ef6e","#bcf685","#113733","#12603c","#299146","#80c848"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 50;
    const turn = pulse(t, 3, 17, 23, 43);
    const rollAng = turn * 0.65;
    const cx = 40, cy = 40;
    // Diagonal axis from lower-left (thick rounded end) to upper-right (tapered stem end)
    const ax = 0.72, ay = -0.69;
    const nx = -ay, ny = ax;

    // 1. Plump curved deep-green zucchini body (~78% extent!)
    for (let s = -31; s <= 26; s += 0.85) {
      const u = (s + 31) / 57;
      const baseR = u < 0.14 ? 15.6 * Math.sqrt(Math.max(0.05, u / 0.14))
        : u > 0.90 ? 10.6 * Math.sqrt(Math.max(0.15, (1 - u) / 0.10))
        : 15.6 - u * 5.2;
      const arch = Math.sin(u * Math.PI) * 4.4;
      const mx = cx + ax * s + nx * arch;
      const my = cy + ay * s + ny * arch + turn * 1.5;
      for (let w = -baseR; w <= baseR; w += 0.85) {
        const wf = w / Math.max(1, baseR);
        const nz = Math.sqrt(Math.max(0, 1 - wf * wf));
        const th = Math.asin(Math.max(-1, Math.min(1, wf))) + rollAng;
        const stripe = Math.sin(th * 6.5) > 0.45;
        const lit = -0.45 * wf + 0.85 * nz;
        const glint = Math.abs(wf + 0.34 - turn * 0.42) < 0.14 && s > -22 && s < 18;
        let col;
        if (glint) col = wf + 0.34 - turn * 0.42 < 0.05 ? W : I;
        else if (lit > 0.65) col = stripe ? U : L;
        else if (lit > 0.25) col = stripe ? N : U;
        else if (lit > -0.15) col = stripe ? V : N;
        else col = V;
        if (!glint && ((Math.round(s * 2) * 13 + Math.round(w * 2) * 29) & 63) === 0 && lit > 0.1) col = Y;
        pset(mx + nx * w, my + ny * w, nz * baseR + 10, col);
        pset(mx + nx * w + 0.7, my + ny * w, nz * baseR + 9.9, col);
      }
    }

    // 2. Thick ridged yellow-green stem stalk at upper-right!
    for (let s = 25; s <= 37; s += 0.85) {
      const q = (s - 25) / 12;
      const r = 6.2 - q * 2.0;
      const mx = cx + ax * s + nx * (q * 1.8);
      const my = cy + ay * s + ny * (q * 1.8) + turn * 1.2;
      for (let w = -r; w <= r; w += 0.8) {
        const wf = w / r;
        const nz = Math.sqrt(Math.max(0, 1 - wf * wf));
        const ridge = Math.sin(wf * 6.5) > 0.35;
        const col = q > 0.82 ? (wf < 0 ? Y : U) : (wf < -0.2 ? (ridge ? I : Y) : wf < 0.3 ? (ridge ? L : U) : N);
        pset(mx + nx * w, my + ny * w, nz * r + 11, col);
      }
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return zucchini_iso;
},
function(){
const radish_iso = (() => {
  // ラディッシュ　12fps・46コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,S=2,C=3,W=4,M=5,E=6,R=7,P=8,Y=9,V=10,N=11,U=12,L=13;
  const hex = ["","#26192c","#8496b8","#dfeefa","#fffef6","#8c0e3d","#c9143e","#f52951","#ff7487","#ffe673","#124135","#167341","#43b746","#b1ed58"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 46;
    const sway = Math.sin(t * Math.PI / 23);
    const hop = pulse(t, 9, 14, 15, 22) * 2.5;
    const cx = 40, cy = 48;

    // 1. Glossy plump crimson-red root bulb with white-pink lower tip!
    const rx = 18.0, ry = 17.5;
    for (let dy = -ry; dy <= ry; dy++) {
      const v = dy / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let dx = -Math.ceil(span); dx <= Math.ceil(span); dx++) {
        const u = dx / rx;
        const r2 = u * u + v * v;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);
        const lit = -0.35 * u - 0.52 * v + 0.78 * nz;
        let col;
        if (v > 0.66) col = lit > 0.25 ? W : lit > -0.1 ? C : S;
        else if (v > 0.48 && lit > 0.0) col = lit > 0.45 ? C : P;
        else if (Math.hypot(u + 0.34, v + 0.26) < 0.26) col = W;
        else if (Math.hypot(u + 0.30, v + 0.22) < 0.42) col = P;
        else if (lit > 0.55) col = P;
        else if (lit > 0.14) col = R;
        else if (lit > -0.25) col = E;
        else col = M;
        pset(cx + dx, cy + dy, nz * 18, col);
      }
    }

    // 2. Crisp curled slender white taproot tail hanging downward
    for (let i = 0; i <= 14; i++) {
      const q = i / 14;
      const tx = cx + Math.sin(q * 2.2) * 2.4;
      const ty = cy + 16.5 + q * 9.5;
      const w = 2.8 * (1 - q * 0.78);
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++)
        pset(tx + dx, ty, 12, dx < 0 ? W : dx < 1 ? C : S);
    }

    // 3. Three lush notched lobed green leaves (compact height for ~83% extent)
    const leaves = [
      { ang: -0.72, len: 19, w: 6.8, dep: 22, s: -1 },
      { ang: 0.72, len: 18, w: 6.5, dep: 20, s: 1 },
      { ang: -0.05, len: 23, w: 7.8, dep: 24, s: 0 }
    ];
    for (const lf of leaves) {
      const a = lf.ang + sway * (0.14 + Math.abs(lf.s) * 0.08);
      const ca = Math.cos(a), sa = Math.sin(a);
      const up = lf.s === 0 ? hop : 0;
      for (let s = 0; s <= lf.len; s += 0.75) {
        const q = s / lf.len;
        const lobe = 1 + 0.25 * Math.sin(q * 11.5);
        const hw = q < 0.22 ? 1.8 : lf.w * Math.sin(Math.pow(q, 0.7) * Math.PI) * lobe;
        for (let w = -hw; w <= hw; w += 0.75) {
          const px = cx + sa * s + ca * w;
          const py = cy - 15 - up - ca * s + sa * w;
          const isVein = Math.abs(w) < 0.85 && q < 0.82;
          let col;
          if (isVein) col = L;
          else if (q > 0.78 && w < 0) col = Y;
          else if (w < -hw * 0.25) col = L;
          else if (w < hw * 0.35) col = U;
          else col = q < 0.3 ? V : N;
          pset(px, py, lf.dep - Math.abs(w) * 0.1 + q * 2, col);
        }
      }
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return radish_iso;
},
function(){
const bokchoy_iso = (() => {
  // チンゲンサイ　12fps・46コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,W=2,O=3,Y=4,F=5,V=6,N=7,U=8,L=9,Z=10;
  const hex = ["","#26192c","#fffef6","#cb7130","#ddf77c","#f5ffd1","#113933","#126136","#38a43f","#94d952","#c8ed86"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 40, cy = 54;

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 46;
    const fan = pulse(t, 4, 16, 21, 41);
    const sway = Math.sin(t * Math.PI / 23) * 0.1;

    function leafBlade(ang, tiltOut, len, wid, depBase, isStemFront) {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let h = 0; h <= len; h += 0.78) {
        const q = h / len;
        // Bulbous white-green spoon stem below, lush rounded dark-green fan blade above!
        const isBlade = q > 0.42;
        const bq = (q - 0.42) / 0.58;
        const hw = isBlade ? wid * Math.sin(Math.pow(bq, 0.72) * Math.PI) : 3.2 + Math.sin(q * Math.PI * 1.4) * 3.0;
        const z = h * 0.92;
        const sx = cx + sa * h * (0.42 + tiltOut * q) * 1.2;
        const sy = cy - z * 1.0 + Math.abs(sa) * 4 * (1 - q);
        for (let w = -hw; w <= hw; w += 0.78) {
          const wf = w / Math.max(1, hw);
          let col;
          if (!isBlade) {
            col = q < 0.08 ? O : (Math.abs(wf) < 0.35 ? (isStemFront ? W : F) : wf < 0 ? F : Z);
          } else {
            const vein = Math.abs(wf) < 0.12 && bq < 0.85;
            if (vein) col = Z;
            else if (bq > 0.65 && wf < 0) col = L;
            else if (wf < -0.25) col = L;
            else if (wf < 0.35) col = U;
            else col = V;
            if (Math.abs(wf) > 0.88) col = N;
          }
          pset(sx + ca * w, sy + sa * w * 0.3, depBase + (isStemFront ? 5 : 0) - Math.abs(w) * 0.25 + q * 4, col);
        }
      }
    }

    // Back center dark leaf
    leafBlade(sway, 0.14, 44, 13.0, 10, false);
    // Side opening fan leaves (stay cleanly inside 80px frame!)
    leafBlade(-0.56 - fan * 0.16, 0.48 + fan * 0.14, 37, 11.2, 14, false);
    leafBlade(0.56 + fan * 0.15, 0.48 + fan * 0.14, 37, 11.2, 13, false);
    // Inner crisp front spoons wrapping around the plump pale base!
    leafBlade(-0.24 - fan * 0.06, 0.36, 35, 10.2, 19, true);
    leafBlade(0.24 + fan * 0.06, 0.36, 34, 10.0, 18, true);

    // Bulbous glossy white-green bundled base at bottom
    for (let dy = -11; dy <= 11; dy++) {
      const v = dy / 11;
      const hw = 12.5 * Math.sqrt(Math.max(0, 1 - v * v));
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / 12.5, r2 = u * u + v * v;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);
        const lit = -0.35 * u - 0.5 * v + 0.8 * nz;
        let col;
        if (v > 0.72) col = Math.abs(u) < 0.4 ? O : N;
        else if (Math.abs(u - 0.08) < 0.08) col = Z;
        else if (lit > 0.68) col = W;
        else if (lit > 0.35) col = F;
        else if (lit > 0.0) col = Z;
        else col = L;
        pset(cx + dx, cy + dy + 2, 26 + nz * 10, col);
      }
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bokchoy_iso;
},
function(){
const parsley_iso = (() => {
  // パセリ　12fps・50コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,Y=2,V=3,N=4,U=5,L=6;
  const hex = ["","#241628","#dcec62","#0f3d2d","#137339","#49b52e","#9dda33"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 40, cy = 44;

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function stem(x0, y0, x1, y1, r, dep) {
    const n = 22;
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      const x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q;
      for (let dx = -r; dx <= r; dx++)
        pset(x + dx, y, dep, q < 0.12 && r > 1 ? Y : dx < 0 ? L : dx === 0 ? U : V);
    }
  }
  function puff(px, py, rad, dep, seed) {
    const lobes = [[0,0,1.0],[-0.6,-0.3,0.68],[0.62,-0.25,0.68],[-0.45,0.48,0.64],[0.5,0.44,0.64],[0,-0.65,0.66]];
    for (const [ox, oy, rf] of lobes) {
      const cx0 = px + ox * rad, cy0 = py + oy * rad, r0 = rad * rf;
      const ri = Math.ceil(r0);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r0 * r0) continue;
          const ruffle = Math.sin((dx + seed) * 1.15) * Math.cos((dy - seed) * 1.15);
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r0 * r0)));
          const lit = -0.35 * (dx / r0) - 0.55 * (dy / r0) + 0.75 * nz + ruffle * 0.25;
          pset(cx0 + dx, cy0 + dy, dep + nz * r0, lit > 0.72 ? L : lit > 0.30 ? U : lit > -0.15 ? N : V);
        }
    }
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 50;
    const uL = pulse(t, 3, 16, 20, 39);
    const uR = pulse(t, 7, 20, 24, 45);
    const uT = pulse(t, 10, 20, 23, 41);

    // Branching light-green isometric stems
    stem(cx - 2, cy + 26, cx + 1, cy + 2, 2.0, 10);
    stem(cx, cy + 4, cx - 16 - uL * 2.5, cy - 5 - uL, 1.3, 11);
    stem(cx + 1, cy + 4, cx + 16 + uR * 2.5, cy - 8 - uR, 1.3, 9);
    stem(cx + 1, cy + 2, cx, cy - 16 - uT * 2.5, 1.3, 12);

    // Fluffy curly ruffled multi-lobed parsley bouquets!
    puff(cx - 17 - uL * 3.0, cy - 5 - uL * 1.5, 10.5 + uL * 1.2, 20, 1);
    puff(cx + 17 + uR * 3.0, cy - 8 - uR * 1.5, 10.8 + uR * 1.2, 16, 4);
    puff(cx, cy - 17 - uT * 3.0, 11.4 + uT * 1.1, 24, 7);

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return parsley_iso;
},
function(){
const adzukibean_iso = (() => {
  // 小豆　12fps・42コマ
  const size = 78;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,W=2,P=3,j=4,H=5,J=6,O=7,T=8,I=9,F=10;
  const hex = ["","#301129","#fffefa","#ffcb97","#4c192f","#782536","#9e3444","#c45456","#e8826f","#edb581","#ffe2b4"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    const t = frame % 42;
    const roll = pulse(t, 3, 15, 18, 35) - 0.14 * pulse(t, 35, 38, 39, 42);
    const cx = 39 + roll * 2.5, cy = 40;
    const rx = 28.5, ry = 21.5;
    const ang = -0.18 - roll * 0.22;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    for (let dy = -25; dy <= 25; dy++) {
      const y = cy + dy;
      if (y < 1 || y >= size - 1) continue;
      for (let dx = -30; dx <= 30; dx++) {
        const x = cx + dx;
        if (x < 1 || x >= size - 1) continue;
        // Slight kidney indentation along top-middle
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const u = lx / rx;
        const dent = 1 - 0.08 * Math.exp(-u * u * 8) * (ly < 0 ? 1 : 0);
        const v = ly / (ry * dent);
        const r2 = u * u + v * v;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);
        const lit = -0.35 * u - 0.52 * v + 0.78 * nz;
        // Rolling elongated cream hilum eye rising upward!
        const hv = v - (0.08 - roll * 0.48);
        const hDist = Math.hypot(u / 0.34, hv / 0.125);
        let col;
        if (hDist < 0.78) col = hv < 0 && u < 0.1 ? W : hv < 0.05 ? F : I;
        else if (hDist < 1.15) col = j;
        else if (Math.hypot(u + 0.36, v + 0.34) < 0.20) col = P;
        else if (Math.hypot(u + 0.32, v + 0.30) < 0.32) col = T;
        else if (lit > 0.62) col = T;
        else if (lit > 0.32) col = O;
        else if (lit > -0.05) col = J;
        else if (lit > -0.42) col = H;
        else col = j;
        ink[((y + 0.5) | 0) * size + ((x + 0.5) | 0)] = col;
      }
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return adzukibean_iso;
},
function(){
const breadroll_iso = (() => {
  // バターロール　12fps・46コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,W=2,H=3,J=4,O=5,T=6,G=7,Y=8,I=9,F=10;
  const hex = ["","#321528","#fffefa","#8e3920","#b2501e","#d9711a","#f59330","#ffbb37","#ffe579","#ffcf78","#fff2c8"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 40, cy = 48;

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function ell(x, y, z, rx, ry, rz, fn) {
    const sx0 = cx + x * 0.94 - y * 0.65, sy0 = cy + x * 0.25 + y * 0.45 - z, d0 = x * 0.4 + y + z * 0.8;
    const wr = rx + ry * 0.4, hr = rz + ry * 0.25;
    const wx = Math.ceil(wr), wy = Math.ceil(hr);
    for (let dy = -wy; dy <= wy; dy++) {
      const v = dy / hr, v2 = v * v;
      if (v2 > 1) continue;
      for (let dx = -wx; dx <= wx; dx++) {
        const u = dx / wr, r2 = u * u + v2;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);
        pset(sx0 + dx, sy0 + dy, d0 + nz * Math.max(rx, ry), fn(-0.32 * u - 0.52 * v + 0.78 * nz, u, v, r2));
      }
    }
  }
  const crust = (l, u, v, r2) => {
    if (v > 0.58) return l > 0 ? I : J; // pale toasted underside
    if (r2 > 0.86 && l < 0.15) return H;
    if (l > 0.82) return W;
    if (l > 0.64) return Y;
    if (l > 0.36) return G;
    if (l > 0.08) return T;
    if (l > -0.25) return O;
    return J;
  };
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 46;
    const rise = pulse(t, 1, 14, 18, 43);
    const pf = 1 + 0.08 * rise;

    // 1. Plump rounded tapered butter-roll outer side lobes
    ell(-16, 0, 5.5, 11.5 * pf, 11.2, 8.8 * pf, crust);
    ell(16, 0, 5.5, 11.5 * pf, 11.2, 8.8 * pf, crust);

    // 2. Layered overlapping golden rolled-dough bands rising puffy!
    ell(-8.5, 0.5, 9.5 + rise * 1.4, 10.5 * pf, 13.0 * pf, 11.5 * pf, crust);
    ell(8.5, 0.5, 9.5 + rise * 1.4, 10.5 * pf, 13.0 * pf, 11.5 * pf, crust);
    ell(0, 1.0, 12.2 + rise * 2.5, 11.0 * pf, 14.2 * pf, 13.2 * pf, (l, u, v, r2) => {
      if (Math.hypot(u + 0.25, v + 0.38) < 0.22) return F;
      return crust(l + 0.08, u, v, r2);
    });

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return breadroll_iso;
},
function(){
const rusk_iso = (() => {
  // ラスク　12fps・44コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,W=2,H=3,J=4,O=5,T=6,G=7,Y=8,I=9,F=10;
  const hex = ["","#321528","#fffefa","#8e3920","#b2501e","#d9711a","#f59330","#ffbb37","#ffe579","#ffc969","#ffe1a2"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const baseInk = new Uint8Array(size * size);
  const ink = new Uint8Array(size * size);
  const cx = 40, cy = 41;
  const ca = Math.cos(-0.48), sa = Math.sin(-0.48);

  // Draw bottom-to-top so golden porous crumb face sits cleanly ON TOP of thick toasted crust!
  for (let z = 0; z <= 6; z++) {
    const ox = z * 0.45, oy = -z * 0.9;
    const isTop = z === 6;
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -32; dx <= 32; dx++) {
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        const r2 = (lx * lx) / 880 + (ly * ly) / 430;
        if (r2 > 1) continue;
        const px = Math.round(cx + dx + ox), py = Math.round(cy + dy + oy);
        if (px < 1 || px >= size - 1 || py < 1 || py >= size - 1) continue;
        let col;
        if (!isTop) col = (lx > 2 || ly > 2) ? (z < 2 ? H : J) : O;
        else if (r2 > 0.77) col = ly < -6 ? T : ly > 6 ? H : O;
        else {
          const pore = (((dx + 50) * 19 + (dy + 50) * 37) & 31);
          const sugar = (((dx + 40) * 11 + (dy + 30) * 23) & 15) === 0;
          if (pore < 2) col = T;
          else if (pore === 2) col = O;
          else if (sugar) col = W;
          else col = (lx + ly < -6) ? F : (lx + ly < 8 ? I : G);
        }
        baseInk[py * size + px] = col;
      }
    }
  }
  const sparkles = [[-16, 6, 0], [-10, -2, 6], [-3, 1, 12], [4, -7, 18], [9, -1, 23], [14, -9, 30], [17, -14, 34]];
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.set(baseInk);
    const t = frame % 44;

    // 1px dark contour outline first
    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }

    // Crisp sequential sugar crystal sparkles across top surface!
    for (const [sx, sy, st] of sparkles) {
      const r = Math.round(3.5 * pulse(t, st, st + 4, st + 5, st + 10));
      if (r > 0) {
        const px = cx + sx + 2, py = cy + sy - 4;
        for (let i = -r; i <= r; i++) {
          if (px + i >= 0 && px + i < size) out[py * size + (px + i)] = abgr[W];
          if (py + i >= 0 && py + i < size) out[(py + i) * size + px] = abgr[W];
        }
        if (r > 1) {
          out[(py + 1) * size + px + 1] = abgr[Y];
          out[(py - 1) * size + px - 1] = abgr[Y];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rusk_iso;
},
function(){
const friedtofu_iso = (() => {
  // 油揚げ　12fps・46コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,H=2,J=3,O=4,T=5,G=6,Y=7,I=8,F=9;
  const hex = ["","#321528","#8e3920","#b2501e","#db6d13","#e98623","#ffb332","#ffe98d","#ffce70","#fff3a6"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 40, cy = 43;

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 46;
    const puff = pulse(t, 2, 18, 21, 40);

    // Thin diagonal rectangular fried tofu pouch (fast solid step!)
    for (let x = -20; x <= 20; x += 0.88) {
      const ux = x / 20;
      for (let y = -12.5; y <= 12.5; y += 0.88) {
        const uy = y / 12.5;
        const corner = Math.max(0, Math.abs(ux) - 0.85) + Math.max(0, Math.abs(uy) - 0.82);
        if (corner > 0.22) continue;
        const puffDome = Math.max(0, (1 - ux * ux * 0.92) * (1 - uy * uy * 0.92));
        const crinkle = 0.45 * Math.sin(x * 0.55 + y * 0.25) + 0.35 * Math.cos(x * 0.28 - y * 0.68);
        const z = 4.2 + puffDome * (2.6 + puff * 4.5) + crinkle * 0.5;
        const sx = cx + x - y, sy = cy + (x + y) * 0.5 - z, dep = x + y + z;
        const isEdge = Math.abs(ux) > 0.86 || Math.abs(uy) > 0.84;
        const tex = (((x * 3 + 70) | 0) * 13 + ((y * 3 + 70) | 0) * 29) & 15;
        let col;
        if (isEdge) col = (x + y < -2) ? O : J;
        else if (crinkle < -0.52) col = T;
        else if (puffDome > 0.55 && crinkle > 0.35) col = F;
        else if (puffDome > 0.42 && tex === 0) col = Y;
        else if (x < -4 && y < 3) col = tex < 5 ? F : I;
        else col = crinkle > 0.1 ? G : I;
        pset(sx, sy, dep, col);
        pset(sx + 1, sy, dep - 0.08, col);
        pset(sx, sy + 1, dep - 0.10, col);
        pset(sx + 1, sy + 1, dep - 0.14, col);
        if (y > 11.4 || x > 18.9) {
          for (let h = 1; h <= 4.0; h += 1.0)
            pset(sx, sy + h, dep - h * 0.15, h > 2.5 ? H : J);
        }
      }
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return friedtofu_iso;
},
function(){
const potatosalad_iso = (() => {
  // ポテトサラダ　12fps・36コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,B=2,C=3,W=4,R=5,P=6,O=7,T=8,G=9,Y=10,I=11,F=12,V=13,N=14,U=15,L=16,a=17,b=18,c=19,d=20;
  const hex = ["","#321528","#575677","#deeeff","#fffefa","#f33743","#ff7f7d","#d9711a","#f7a83b","#ffca5d","#ffe579","#ffe498","#fff6ce","#124135","#167341","#43b746","#b1ed58","#1b2b61","#1a54b2","#198be8","#55cdff"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const baseInk = new Uint8Array(size * size);
  const baseZ = new Float32Array(size * size);
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 40, cy = 43;
  baseZ.fill(-1e9);

  function psetTo(ti, tz, sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= tz[p]) { tz[p] = dep; ti[p] = col; }
  }

  // Static chunky cobalt-blue ceramic iso bowl (~78% extent!)
  for (let y = 0; y <= 23; y++) {
    const q = y / 23;
    const rx = 29.0 * Math.sqrt(Math.max(0.14, 1 - Math.pow(q * 0.92, 2.2)));
    const ry = rx * 0.44;
    for (let ag = 0; ag < 6.283185; ag += 0.04) {
      const ca = Math.cos(ag), sa = Math.sin(ag);
      if (sa < 0 && y > 1) continue;
      const sx = cx + ca * rx, sy = cy + y + sa * ry;
      let col;
      if (y === 0) col = sa > 0 ? (ca < 0.2 ? W : C) : c;
      else if (y === 1) col = ca < -0.1 ? C : d;
      else if (y > 20) col = a;
      else if (ca < -0.45 && y < 16) col = y < 12 ? d : c;
      else if (ca < 0.2) col = c;
      else if (ca < 0.65) col = b;
      else col = a;
      psetTo(baseInk, baseZ, sx, sy, 20 + sa * 12 - y * 0.1, col);
      psetTo(baseInk, baseZ, sx, sy + 1, 19.8 + sa * 12 - y * 0.1, col);
    }
  }
  for (let ag = 3.14; ag <= 6.28; ag += 0.045) {
    const ca = Math.cos(ag), sa = Math.sin(ag);
    psetTo(baseInk, baseZ, cx + ca * 28.6, cy + sa * 12.6, 5, C);
    psetTo(baseInk, baseZ, cx + ca * 27.0, cy + sa * 11.8 + 1, 5.2, c);
  }
  function drawFrontRim() {
    for (let ag = 0; ag <= 3.1416; ag += 0.036) {
      const ca = Math.cos(ag), sa = Math.sin(ag);
      psetTo(ink, zbuf, cx + ca * 28.8, cy + sa * 12.8, 60, ca < 0.1 ? W : C);
      psetTo(ink, zbuf, cx + ca * 28.8, cy + sa * 12.8 + 1.2, 60, ca < -0.2 ? C : d);
      psetTo(ink, zbuf, cx + ca * 27.8, cy + sa * 12.2 + 2.2, 59, b);
    }
  }
  function ell(x, y, z, rx, ry, rz, fn) {
    const sx0 = cx + x, sy0 = cy + y - z;
    const wx = Math.ceil(rx), wy = Math.ceil(rz);
    for (let dy = -wy; dy <= wy; dy++) {
      const v = dy / rz, v2 = v * v;
      if (v2 > 1) continue;
      for (let dx = -wx; dx <= wx; dx++) {
        const u = dx / rx, r2 = u * u + v2;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);
        psetTo(ink, zbuf, sx0 + dx, sy0 + dy, 35 + y + nz * 15, fn(-0.35 * u - 0.52 * v + 0.78 * nz, u, v));
      }
    }
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.set(baseInk);
    zbuf.set(baseZ);
    const t = frame % 36;
    const bounce = pulse(t, 2, 12, 16, 24) - 0.44 * pulse(t, 24, 27, 28, 35);
    const sq = 1 - 0.14 * bounce;
    const wd = 1 + 0.05 * bounce;

    // Creamy lumpy potato salad mound!
    const mash = (l, u, v) => {
      const bump = Math.sin(u * 9 + v * 7) * Math.cos(u * 5 - v * 8);
      if (l > 0.62 + bump * 0.12) return F;
      if (l > 0.25 + bump * 0.1) return I;
      if (l > -0.15) return G;
      return T;
    };
    ell(-9 * wd, 1, 2, 11.5 * wd, 8, 9.5 * sq, mash);
    ell(9.5 * wd, 1, 2, 11.0 * wd, 8, 9.2 * sq, mash);
    ell(0, 3, 4.5, 13.5 * wd, 9, 10.5 * sq, mash);
    ell(-1, -1, 10 * sq, 12.2 * wd, 8, 10.2 * sq, mash);
    // Tiny cute orange carrot cubes nestled in salad!
    ell(7.5, 4, 9.5 * sq, 3.2, 2.5, 2.6, l => l > 0.35 ? P : l > 0 ? R : O);
    ell(-8.5, 4.5, 7.5 * sq, 3.0, 2.4, 2.5, l => l > 0.35 ? P : l > 0 ? R : O);
    // Crisp green cucumber slices sticking into cream mound!
    for (const [gx, gy, gz, rad] of [[-5, 5, 15.5 * sq, 4.8], [8, 3, 6.5 * sq, 4.4], [-13, 3, 5.5 * sq, 4.0]]) {
      ell(gx, gy, gz, rad, 2.5, rad * 0.85, (l, u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.78) return V;
        if (r > 0.52) return U;
        return l > 0.1 ? F : L;
      });
    }
    drawFrontRim();

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return potatosalad_iso;
},
function(){
const dryspaghetti_iso = (() => {
  // スパゲッティの乾麺　12fps・48コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,W=2,M=3,E=4,R=5,P=6,H=7,J=8,O=9,T=10,G=11,Y=12,I=13;
  const hex = ["","#321528","#fffefa","#7a1536","#bd1734","#f33743","#ff7f7d","#8e3920","#b2501e","#d9711a","#f59330","#ffbb37","#ffe579","#ffcf78"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 41, cy = 41;
  const ax = 0.72, ay = -0.69;
  const nx = -ay, ny = ax;

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function pastaRod(offW, offD, slide, fanAng, lenHalf, isTop) {
    const ca = Math.cos(fanAng), sa = Math.sin(fanAng);
    const dx = ax * ca - nx * sa, dy = ay * ca - ny * sa;
    const px0 = cx + nx * offW + ax * slide, py0 = cy + ny * offW + ay * slide;
    for (let s = -lenHalf; s <= lenHalf; s += 0.9) {
      const mx = px0 + dx * s, my = py0 + dy * s;
      const isEnd = s > lenHalf - 1.4 || s < -lenHalf + 1.4;
      const r = 1.9;
      for (let w = -r; w <= r; w += 0.9) {
        const col = isEnd ? (w < 0 ? I : O) : w < -0.6 ? Y : w < 0.6 ? G : T;
        pset(mx + nx * w, my + ny * w, offD + (isTop ? 5 : 0) + (1 - Math.abs(w) * 0.25), col);
        pset(mx + nx * w, my + ny * w + 0.7, offD - 0.1, O);
      }
    }
    // Crisp round pasta cut face facing top-right!
    const ex = px0 + dx * lenHalf, ey = py0 + dy * lenHalf;
    for (let dy0 = -2; dy0 <= 2; dy0++)
      for (let dx0 = -2; dx0 <= 2; dx0++) {
        const d2 = dx0 * dx0 + dy0 * dy0;
        if (d2 > 4.2) continue;
        pset(ex + dx0, ey + dy0, offD + 6.2 - d2 * 0.1, d2 < 1.3 ? I : dx0 < 0 ? Y : H);
      }
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 48;
    const flare = pulse(t, 4, 19, 23, 42);

    // Cylindrical sheaf of golden dry spaghetti rods pointing upper-right!
    for (let layer = -2; layer <= 2; layer++) {
      for (let k = -3; k <= 3; k++) {
        if (Math.abs(layer) + Math.abs(k) > 4) continue;
        const slide = (layer === 2 && (k === -1 || k === 1)) ? flare * 6.5 : 0;
        const fan = (layer >= 1) ? flare * k * 0.032 : 0;
        pastaRod(k * 3.1, layer * 3.8 + 10 - Math.abs(k) * 0.2, slide, fan, 28, layer === 2);
      }
    }

    // Snug beveled RED paper band wrapped around center of bundle!
    for (let s = -8.5; s <= 8.5; s += 0.85) {
      for (let w = -13.0; w <= 13.0; w += 0.85) {
        const wf = w / 13.0;
        if (Math.abs(wf) > 1) continue;
        const arch = Math.sqrt(Math.max(0, 1 - wf * wf)) * 9.5;
        const sx = cx + ax * s + nx * w;
        const sy = cy + ay * s + ny * w;
        const edge = Math.abs(s) > 7.2;
        const sheen = Math.abs(s + 2) < 2.2 && wf < -0.25 && wf > -0.7;
        const col = edge ? M : sheen ? W : wf < -0.35 ? P : wf < 0.25 ? R : wf < 0.65 ? E : M;
        pset(sx, sy, 12 + arch + 6, col);
        pset(sx + 0.6, sy, 11.9 + arch + 6, col);
        pset(sx, sy + 0.6, 11.8 + arch + 6, col);
      }
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dryspaghetti_iso;
}
]);
