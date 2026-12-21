window.pixelBatch("1981-iso",[
function(){
const daffodil_iso = (() => {
  // スイセン　12fps・54コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,B=2,A=3,C=4,W=5,J=6,O=7,T=8,G=9,Y=10,F=11,V=12,U=13,L=14;
  const hex = ["","#26192c","#66536d","#c0c3df","#eaf4fb","#fffef6","#a64e29","#e26a15","#fa8421","#ffb719","#ffe845","#fff2cf","#124135","#43b746","#b1ed58"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 36, cy = 62;

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function blade(ang, len, sway, dep) {
    for (let s = 0; s <= len; s += 0.85) {
      const q = s / len;
      const a = ang + sway * q * q;
      const mx = cx + Math.sin(a) * s;
      const my = cy + 6 - Math.cos(a) * s;
      const hw = 3.2 * Math.sin(Math.pow(q, 0.45) * 2.5 + 0.4) * (1 - q * 0.65);
      for (let w = -hw; w <= hw; w += 0.8) {
        const col = w < -0.5 ? L : w < 1.0 ? U : V;
        pset(mx + w, my, dep + q * 2, col);
      }
    }
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 54;
    const nod = pulse(t, 2, 15, 19, 41);
    const sway = Math.sin(t * Math.PI / 27) * 0.14;

    // 1. Curved graceful green stem + slender arching basal blades!
    blade(-0.48, 38, sway, 12);
    blade(0.42, 34, sway * 0.9, 10);
    for (let i = 0; i <= 38; i++) {
      const q = i / 38;
      const sx = cx + Math.sin(q * 1.45) * 6.5 + nod * q * 2.0;
      const sy = cy + 5 - q * 38 + nod * q * q * 3.0;
      for (let w = -2; w <= 2; w++)
        pset(sx + w, sy, 14, w < -0.5 ? L : w < 1 ? U : V);
    }

    // 2. Flower head tilted right-front nodding gently!
    const fx = cx + 6.5 + nod * 2.0;
    const fy = cy - 33 + nod * 4.5;
    const rot = nod * 0.2;

    // 6 overlapping pointed snowy white petals!
    for (let k = 0; k < 6; k++) {
      const a = k * 1.0472 + 0.18 + rot;
      const ca = Math.cos(a), sa = Math.sin(a);
      const pLen = 19.5;
      for (let s = 2; s <= pLen; s += 0.85) {
        const q = s / pLen;
        const hw = 7.4 * Math.sin(Math.pow(q, 0.65) * Math.PI);
        for (let w = -hw; w <= hw; w += 0.85) {
          const px = fx + ca * s * 0.88 - sa * w;
          const py = fy + sa * s + ca * w * 0.82;
          const dep = 24 + (k === 1 || k === 2 || k === 5 ? 2 : 0) + (sa * 1.5);
          const wf = w / Math.max(1, hw);
          const col = (Math.abs(wf) > 0.86 || q < 0.2) ? A : (py < fy && px < fx + 6) ? W : (q > 0.5 ? C : A);
          pset(px, py, dep, col);
        }
      }
    }

    // 3. Ruffled golden-yellow tubular corona trumpet protruding right-front!
    for (let s = 0; s <= 11.5; s += 0.72) {
      const q = s / 11.5;
      const r = 5.4 + q * 3.8 + (q > 0.82 ? Math.sin(s * 6) * 0.8 : 0);
      const mx = fx + 1.5 + q * 9.5;
      const my = fy + q * (1.8 + nod * 2.5);
      for (let ag = 0; ag < 6.283185; ag += 0.18) {
        const py = my + Math.sin(ag) * r;
        const px = mx + Math.cos(ag) * r * 0.55;
        const lit = -Math.sin(ag) * 0.65 - Math.cos(ag) * 0.35 + q * 0.3;
        const col = q > 0.86 ? (lit > 0.2 ? F : O) : lit > 0.45 ? Y : lit > 0 ? G : lit > -0.35 ? T : O;
        pset(px, py, 32 + q * 8 + Math.cos(ag) * 2, col);
      }
    }
    // Deep orange ruffled mouth interior facing viewer right
    for (let dy = -6; dy <= 6; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const d2 = (dx * dx) / 14 + (dy * dy) / 36;
        if (d2 > 1) continue;
        pset(fx + 10.5 + dx, fy + 1.8 + nod * 2.5 + dy, 41, d2 < 0.25 ? F : d2 < 0.65 ? J : O);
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
return daffodil_iso;
},
function(){
const dandelionflower_iso = (() => {
  // タンポポの花　12fps・48コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,O=2,T=3,G=4,Y=5,F=6,V=7,N=8,U=9,L=10;
  const hex = ["","#26192c","#e47905","#fba816","#ffce0a","#fff14c","#fffad4","#124135","#167341","#43b746","#b1ed58"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 40, cy = 62;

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
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 24);
    const spread = pulse(t, 1, 14, 21, 44);

    // 1. Jagged basal rosette leaves splayed flat in iso at base!
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 24; s += 0.85) {
        const q = s / 24;
        const tooth = 1 + 0.45 * Math.sin(q * 15);
        const hw = (2.2 + Math.sin(q * Math.PI) * 5.2) * tooth;
        const lx = cx + side * (s * 0.96);
        const ly = cy + 3 - Math.sin(q * 2.2) * 5.5 + q * 3.5;
        for (let w = -hw; w <= hw; w += 0.85) {
          const col = w < -1 ? L : w < 2.2 ? U : N;
          pset(lx, ly + w * 0.62, 12 + q * 4, col);
        }
      }
    }

    // 2. Straight swaying green stem
    for (let z = 0; z <= 34; z += 0.8) {
      const q = z / 34;
      const sx = cx + wave * q * q * 4.5;
      const sy = cy + 3 - z;
      for (let w = -2.2; w <= 2.2; w += 0.8)
        pset(sx + w, sy, 16, w < -0.5 ? L : w < 1 ? U : V);
    }

    // 3. Green cup calyx just beneath bloom
    const bx = cx + wave * 4.5, by = cy - 31;
    for (let dy = -2; dy <= 5; dy++)
      for (let dx = -9; dx <= 9; dx++)
        if ((dx * dx) / 81 + (dy * dy) / 25 <= 1)
          pset(bx + dx, by + 6 + dy, 20 + dy * 0.2, dx < 0 ? U : V);

    // 4. Lush domed golden dandelion bloom packed with dense radial petals!
    const scX = 1 + 0.14 * spread, scY = 1 + 0.08 * spread;
    for (let ring = 0; ring < 3; ring++) {
      const nP = ring === 0 ? 18 : ring === 1 ? 14 : 10;
      const len = (ring === 0 ? 22.5 : ring === 1 ? 16.0 : 9.2) * scX;
      for (let i = 0; i < nP; i++) {
        const a = (i / nP) * 6.283185 + ring * 0.24;
        const ca = Math.cos(a), sa = Math.sin(a);
        for (let s = 2; s <= len; s += 0.9) {
          const q = s / len;
          const hw = (ring === 0 ? 2.8 : 2.3) * (0.6 + q * 0.55);
          for (let w = -hw; w <= hw; w += 0.9) {
            const px = bx + ca * s - sa * w;
            const py = by + (sa * s * 0.68 * scY) + ca * w * 0.5 - ring * 2.6 - q * (ring === 0 ? -1.5 : 1.0);
            const lit = -sa * 0.35 + ring * 0.3 + q * 0.25;
            const col = lit > 0.72 ? F : lit > 0.35 ? Y : lit > 0.0 ? G : lit > -0.25 ? T : O;
            pset(px, py, 24 + ring * 6 + sa * 3 + q * 0.5, col);
          }
        }
      }
    }
    // Cozy dense golden center disc
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -5; dx <= 5; dx++)
        if ((dx * dx) / 25 + (dy * dy) / 16 <= 1)
          pset(bx + dx, by - 5.5 + dy, 46, dx + dy < -2 ? F : dx < 1 ? Y : O);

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
return dandelionflower_iso;
},
function(){
const pansy_iso = (() => {
  // パンジー　12fps・52コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,C=2,W=3,G=4,Y=5,V=6,U=7,L=8,f=9,g=10,h=11,iC=12,uC=13;
  const hex = ["","#241628","#d8baff","#fffefa","#ffbf24","#fff18b","#124135","#4ead38","#b1ed58","#36145e","#67249d","#9750e6","#b783ff","#ffced5"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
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
  function petal(px, py, rx, ry, dep, isTop, hasBlotch) {
    const wx = Math.ceil(rx), wy = Math.ceil(ry);
    for (let dy = -wy; dy <= wy; dy++) {
      const v = dy / ry, v2 = v * v;
      if (v2 > 1) continue;
      for (let dx = -wx; dx <= wx; dx++) {
        const u = dx / rx, r2 = u * u + v2;
        if (r2 > 1) continue;
        let col;
        const dC = Math.hypot((px + dx - cx) / 10.5, (py + dy - (cy - 4)) / 9.5);
        if (hasBlotch && dC < 0.92 && (py + dy > cy - 8)) col = f;
        else if (r2 > 0.78 && dy > 0) col = g;
        else if (isTop) col = (v < -0.25 && Math.abs(u) < 0.55) ? (u < 0 ? uC : iC) : v < 0.2 ? h : g;
        else col = r2 < 0.35 && hasBlotch ? f : (u < -0.25 && v < 0) ? C : v < 0.2 ? iC : h;
        pset(px + dx, py + dy, dep + (1 - r2) * 3, col);
      }
    }
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 52;
    const open = pulse(t, 3, 18, 24, 46);

    // Short stem + wavy green leaves underneath!
    for (let y = 0; y <= 24; y++)
      for (let dx = -2; dx <= 2; dx++) pset(cx + dx, cy + 5 + y, 8, dx < 0 ? L : U);
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 22; s += 0.85) {
        const q = s / 22;
        const hw = 7.2 * Math.sin(q * Math.PI);
        const lx = cx + side * s;
        const ly = cy + 16 + Math.sin(q * 3) * 2.5 - q * 3;
        for (let w = -hw; w <= hw; w += 0.85)
          pset(lx, ly + w, 12 - Math.abs(w) * 0.2, w < -1 ? L : w < 2 ? U : V);
      }
    }

    // 5 lush overlapping velvety purple pansy petals (upper 2 part slightly!)
    const part = open * 3.8;
    petal(cx - 11.5 - part, cy - 15.5 - open * 1.4, 12.8, 12.0, 14, true, false);
    petal(cx + 11.5 + part, cy - 15.5 - open * 1.4, 12.8, 12.0, 15, true, false);
    petal(cx - 13.5 - open * 1.5, cy - 2.5, 11.8, 10.6, 22, false, true);
    petal(cx + 13.5 + open * 1.5, cy - 2.5, 11.8, 10.6, 23, false, true);
    petal(cx, cy + 6.5 + open * 2.6, 14.5, 12.5, 29, false, true);

    // Crisp bright golden eye center with tiny white highlight!
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -4; dx <= 4; dx++)
        if ((dx * dx) / 16 + (dy * dy) / 9 <= 1)
          pset(cx + dx, cy - 4 + dy, 38, dy < -1 ? W : dx < 1 ? Y : G);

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
return pansy_iso;
},
function(){
const rosemary_iso = (() => {
  // ローズマリー　12fps・50コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,H=2,O=3,V=4,N=5,U=6,L=7,X=8,zC=9;
  const hex = ["","#241628","#773520","#e67926","#143832","#176242","#368849","#95cf67","#5eaf73","#c4df91"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const bx = 18, by = 62;

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 50;
    const sway = Math.sin(t * Math.PI / 25);

    function stemPt(q) {
      const bend = q * q * (4.5 * sway);
      return [bx + q * 42 + bend * 0.7, by - q * 44 + bend * 0.5];
    }

    // 1. Woody brown rosemary stem angling upper-right!
    for (let i = 0; i <= 42; i++) {
      const q = i / 42;
      const [sx, sy] = stemPt(q);
      const r = q < 0.6 ? 2.0 : 1.3;
      for (let dx = -1; dx <= r; dx++)
        pset(sx + dx, sy, 10 + q * 2, dx < 0 ? O : H);
    }

    // 2. Opposite pairs of slender sharp dark-green & silvery-sage needle leaves!
    const pairs = 8;
    for (let i = 1; i <= pairs; i++) {
      const q = 0.14 + (i / (pairs + 0.5)) * 0.84;
      const [sx, sy] = stemPt(q);
      const quiver = Math.sin(t * Math.PI / 5 + i * 0.9) * q * 0.14;
      const needleLen = (1 - Math.abs(q - 0.55) * 0.9) * 19.5;
      // Left-up dark-green lush needle
      for (const side of [-1, 1]) {
        const ang = (side < 0 ? -2.02 : -0.15) + quiver * side;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        for (let s = 0; s <= needleLen; s += 0.75) {
          const nq = s / needleLen;
          const hw = 2.6 * Math.sin(Math.pow(nq, 0.55) * Math.PI);
          for (let w = -hw; w <= hw; w += 0.75) {
            const px = sx + ca * s - sa * w;
            const py = sy + sa * s + ca * w;
            // Side -1 (top-left) brighter emerald, Side +1 (right-under) silvery white-green!
            const col = side < 0 ? (w < -0.4 ? L : nq > 0.7 ? U : w < 0.8 ? U : V) : (w < 0 ? zC : nq > 0.65 ? N : X);
            pset(px, py, 16 + i + (side < 0 ? 1 : -1) - Math.abs(w) * 0.2, col);
          }
        }
      }
      // Small middle needle pointing along stem
      for (let s = 0; s <= needleLen * 0.65; s += 0.8) {
        pset(sx + s * 0.68, sy - s * 0.73, 22 + i, s < needleLen * 0.35 ? L : N);
        pset(sx + s * 0.68 + 0.8, sy - s * 0.73 + 0.4, 21.8 + i, U);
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
return rosemary_iso;
},
function(){
const snakeplant_iso = (() => {
  // サンセベリア　12fps・54コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,G=2,Y=3,V=4,N=5,U=6,L=7;
  const hex = ["","#26192c","#d8c630","#ffed74","#0a382c","#127147","#32a956","#78cd6e"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 40, cy = 67;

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
    const t = frame % 54;
    const breeze = Math.sin(t * Math.PI / 27);
    const sheenY = 50 * (1 - pulse(t, 2, 21, 24, 42));

    function blade(bx, len, wid, tilt, dep, isCenter) {
      for (let h = 0; h <= len; h += 0.78) {
        const q = h / len;
        const hw = q > 0.72 ? wid * Math.pow(Math.max(0, (1 - q) / 0.28), 0.7) : wid * (0.68 + Math.sin(q * 2.2) * 0.32);
        const mx = cx + bx + tilt * q * q * len;
        const my = cy - h;
        const band = Math.sin(h * 0.62 + bx * 0.35);
        const glint = isCenter && Math.abs(h - sheenY) < 4.5;
        for (let w = -hw; w <= hw; w += 0.78) {
          const wf = Math.abs(w) / Math.max(0.8, hw);
          let col;
          if (wf > 0.76) col = w < 0 ? Y : G; // bold yellow variegated edges!
          else if (glint && w < 0.8) col = L;
          else if (band > 0.38) col = V;
          else if (band > -0.15) col = N;
          else col = w < 0 ? L : U;
          pset(mx + w, my, dep + (1 - wf) * 2, col);
        }
      }
    }

    // 4 layered upright sword-shaped blades bundled at base!
    blade(-1, 56, 7.6, breeze * 0.02, 16, true);
    blade(-9.5, 45, 6.8, -0.20 + breeze * 0.08, 12, false);
    blade(9.5, 48, 7.0, 0.18 + breeze * 0.08, 13, false);
    blade(2.5, 36, 5.8, 0.08 - breeze * 0.04, 24, false);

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
return snakeplant_iso;
},
function(){
const hail_iso = (() => {
  // ひょう　12fps・32コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,B=2,S=3,A=4,C=5,W=6,Q=7,a=8,c=9,d=10,n=11;
  const hex = ["","#1b1933","#485184","#778fbf","#abc7ea","#daefff","#ffffff","#336795","#15295e","#4aa7f3","#84e1ff","#a6f2ff"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function iceChunk(px, py, r, blueTint, dep) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++)
      for (let dx = -ri; dx <= ri; dx++) {
        // Slightly faceted angular ice grain silhouette
        const facet = Math.abs(dx) * 0.12 + Math.abs(dy) * 0.12;
        if (dx * dx + dy * dy + facet > r * r) continue;
        const lit = -dx / r * 0.45 - dy / r * 0.6;
        let col;
        if (blueTint) col = (dx < 0 && dy < 0 && dx * dx + dy * dy < r * r * 0.35) ? W : lit > 0.35 ? n : lit > 0 ? d : lit > -0.4 ? c : a;
        else col = (dx < 0 && dy < 0 && dx * dx + dy * dy < r * r * 0.4) ? W : lit > 0.3 ? C : lit > -0.1 ? A : lit > -0.45 ? S : B;
        pset(px + dx, py + dy, dep - (dx * dx + dy * dy) * 0.05, col);
      }
  }
  function streak(px, py, dep) {
    for (let i = 0; i < 9; i++) {
      pset(px - i * 0.72, py - i * 1.15, dep - 1, i < 3 ? n : i < 6 ? d : Q);
      if (i < 5) pset(px - i * 0.72 + 1, py - i * 1.15, dep - 1.1, Q);
    }
  }

  // Spread across isometric horizontal plane (all bounce off same invisible iso z=0 plane!)
  const stones = [
    [-14, -4, 5.8, false, 0],
    [-8, 12, 5.0, true, 16],
    [0, -10, 6.6, false, 8],
    [7, 4, 4.6, false, 24],
    [14, -6, 5.6, true, 4],
    [19, 10, 5.0, false, 20],
    [-10, 5, 4.5, true, 12],
    [4, 15, 6.0, false, 28]
  ];

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 32;

    for (const [bx, by, rad, tint, delay] of stones) {
      const tick = (t + delay) % 32;
      if (tick >= 28) continue;
      const gx = 41 + bx;
      const gy = 58 + by * 0.48;
      const dep = 20 + by;
      const sz = tick >= 25 ? rad * 0.62 : rad;
      if (tick < 15) {
        const u = tick / 15;
        const drop = 35 * (1 - Math.pow(u, 1.3));
        const sx = gx - 13 * (1 - u);
        const sy = gy - drop - rad;
        if (tick >= 4) streak(sx - 2, sy - rad * 0.6, dep);
        iceChunk(sx, sy, sz, tint, dep);
      } else {
        const b = (tick - 15) / 11;
        const arc = Math.max(0, 4 * b * (1 - b));
        const sx = gx + b * 6.5;
        const sy = gy - sz - arc * 14;
        iceChunk(sx, sy, sz, tint, dep);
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
return hail_iso;
},
function(){
const meteorite_iso = (() => {
  // 隕石　12fps・28コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,B=3,S=4,W=5,M=6,E=7,R=8,H=9,J=10,O=11,G=12,Y=13;
  const hex = ["","#361525","#392338","#60404a","#8e5a51","#fffefa","#7a1536","#bd1734","#ff3e13","#80251d","#b02a16","#fa6e11","#ffb210","#ffed48"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 28;
    const ph = (t / 28) * 6.283185;
    const bob = Math.sin(ph) * 2.0;
    const rx = 50 + bob * 0.7, ry = 50 + bob * 0.7;

    // 1. Billowing fiery plasma tail shooting upper-left!
    for (let u = 0; u <= 1; u += 0.025) {
      const len = u * 38;
      const mx = rx - len * 0.74 + Math.sin(ph * 2 + u * 5) * u * 3.5;
      const my = ry - len * 0.74 - Math.sin(ph + u * 4) * u * 2.5;
      const hw = (1 - u * 0.85) * 16.5;
      const notch = Math.sin(u * 14 - ph * 2) * u * 4;
      for (let w = -hw; w <= hw; w += 0.9) {
        const wf = Math.abs(w) / Math.max(1, hw);
        if (wf > 0.78 && u > 0.3 && Math.sin(u * 19 + w * 0.6 - ph * 2) > 0.15) continue;
        const px = mx + w * 0.71, py = my - w * 0.71 + notch * 0.3;
        let col;
        if (u < 0.25 && wf < 0.45) col = W;
        else if (u < 0.45 && wf < 0.62) col = Y;
        else if (u < 0.68 && wf < 0.7) col = G;
        else if (wf < 0.82) col = O;
        else col = u > 0.55 ? M : E;
        pset(px, py, 10 - u * 6 + (1 - wf) * 2, col);
      }
    }
    // Detached ember sparks tearing off tail
    for (const [ox, oy, off] of [[-12, 8, 0], [8, -14, 7], [-18, -16, 11]]) {
      const age = (t + off) % 14;
      if (age < 10) {
        const sx = rx - 14 + ox - age * 1.4, sy = ry - 14 + oy - age * 1.4;
        const r = age < 5 ? 2 : 1;
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
          if (dx * dx + dy * dy <= r * r) pset(sx + dx, sy + dy, 8, dx === 0 && dy === 0 ? Y : O);
      }
    }

    // 2. Rotating craggy dark-brown meteorite boulder with glowing molten red cracks!
    const R0 = 17.5;
    const ca = Math.cos(ph), sa = Math.sin(ph);
    for (let dy = -19; dy <= 19; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const ang = Math.atan2(dy, dx);
        const crag = 1 + 0.12 * Math.sin(ang * 5 - ph) + 0.08 * Math.cos(ang * 3 + ph);
        const d = Math.hypot(dx, dy) / (R0 * crag);
        if (d > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        // Rotate 3D surface texture coordinate with meteorite!
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const crack = Math.abs(Math.sin(lx * 0.24 + Math.cos(ly * 0.18) * 1.5)) < 0.14 ||
                      Math.abs(Math.cos(ly * 0.26 - lx * 0.12)) < 0.11;
        const lit = -dx / R0 * 0.45 - dy / R0 * 0.45 + nz * 0.72;
        let col;
        if (crack && d < 0.88) col = lit > 0.25 ? Y : lit > -0.1 ? G : R;
        else if (d > 0.85 && dx + dy < -6) col = O;
        else if (lit > 0.58) col = S;
        else if (lit > 0.22) col = B;
        else if (lit > -0.2) col = D;
        else col = K;
        pset(rx + dx, ry + dy, 30 + nz * 15, col);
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
return meteorite_iso;
},
function(){
const comet_iso = (() => {
  // 彗星　12fps・40コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,W=2,a=3,b=4,c=5,d=6,n=7,g=8,h=9,iC=10;
  const hex = ["","#191837","#ffffff","#12286e","#1252ba","#108cf1","#40cdff","#9af4ff","#5039b5","#9660ec","#cda3ff"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 40;
    const ph = (t / 40) * 6.283185;
    const pulseS = 1 + 0.08 * Math.sin(ph * 2);
    const hx = 54, hy = 27;

    // 1. Twin bifurcated streaming tails flowing lower-left!
    // Tail A: sleek bright aqua/cyan ion tail (upper left stream)
    for (let u = 0; u <= 1; u += 0.022) {
      const mx = hx - u * 44;
      const my = hy + u * 35 + Math.sin(u * 5 + ph) * u * 2.5;
      const hw = (1 - u * 0.78) * 11.5;
      for (let w = -hw; w <= hw; w += 0.85) {
        const wf = Math.abs(w) / Math.max(1, hw);
        if (u > 0.65 && wf > 0.55 && Math.sin(u * 24 + w) > 0.1) continue;
        const col = u < 0.25 && wf < 0.4 ? W : wf < 0.42 && u < 0.6 ? n : wf < 0.72 ? d : c;
        pset(mx + w * 0.62, my + w * 0.78, 12 - u * 5, col);
      }
    }
    // Tail B: graceful wider lavender dust tail (lower curving stream)
    for (let u = 0; u <= 1; u += 0.024) {
      const mx = hx - u * 41;
      const my = hy + u * 45 - Math.sin(u * 3.1) * 5.5 + Math.sin(u * 4 - ph) * u * 2.2;
      const hw = (1 - u * 0.72) * 10.5;
      for (let w = -hw; w <= hw; w += 0.85) {
        const wf = Math.abs(w) / Math.max(1, hw);
        if (u > 0.62 && wf > 0.55 && Math.cos(u * 20 + w) > 0.15) continue;
        const col = u < 0.3 && wf < 0.45 ? iC : wf < 0.55 ? h : g;
        pset(mx + w * 0.72, my + w * 0.68, 10 - u * 5, col);
      }
    }
    // Dissolving drifting icy particles peeling down-left!
    for (const [ox, oy, dly] of [[-12, 16, 0], [-20, 30, 8], [-6, 26, 15], [-26, 20, 22]]) {
      const age = (t + dly) % 20;
      if (age < 13) {
        const sx = hx + ox - age * 1.1, sy = hy + oy + age * 1.0;
        const col = age < 5 ? W : age < 9 ? n : iC;
        pset(sx, sy, 18, col);
        if (age < 7) { pset(sx + 1, sy, 17, d); pset(sx, sy + 1, 17, d); }
      }
    }

    // 2. Luminous pulsing icy cyan-white ellipsoidal comet nucleus!
    const rx = 14.5 * pulseS, ry = 13.5 * pulseS;
    for (let dy = -16; dy <= 16; dy++)
      for (let dx = -16; dx <= 16; dx++) {
        const r2 = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (r2 > 1) continue;
        const d0 = Math.hypot(dx - 2, dy + 2) / rx;
        const col = d0 < 0.42 ? W : d0 < 0.68 ? n : d0 < 0.92 ? d : r2 > 0.85 ? b : c;
        pset(hx + dx, hy + dy, 30 + (1 - r2) * 10, col);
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
return comet_iso;
},
function(){
const blackhole_iso = (() => {
  // ブラックホール　12fps・40コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,W=3,M=4,E=5,R=6,j=7,O=8,T=9,G=10,Y=11,F=12;
  const hex = ["","#10091f","#190e2b","#fffefa","#9c103d","#cd2449","#f44032","#64112c","#ff641b","#ff9522","#ffae18","#ffdf53","#fff5c9"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 41, cy = 41;
  const tilt = -0.26;
  const ct = Math.cos(tilt), st = Math.sin(tilt);

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function heat(u) {
    if (u > 0.85) return W;
    if (u > 0.68) return F;
    if (u > 0.52) return Y;
    if (u > 0.36) return G;
    if (u > 0.22) return O;
    if (u > 0.10) return R;
    if (u > 0.0) return E;
    return M;
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 40;
    const ph = (t / 40) * 6.283185;

    // 1. Gravitational-lensed UPPER back halo arch warping over the black sphere!
    for (let r = 13.5; r <= 23.0; r += 0.95) {
      const q = (r - 13.5) / 9.5;
      for (let a = 0; a < 6.283185; a += 0.055) {
        if (Math.sin(a) > 0.22) continue;
        const lx = Math.cos(a) * r, ly = Math.sin(a) * r * 0.90;
        const sx = cx + lx * ct - ly * st, sy = cy + lx * st + ly * ct;
        const col = heat(1 - q + 0.2 * Math.sin(a * 2 - ph));
        pset(sx, sy, 8 - q * 2, col);
        pset(sx + 0.7, sy, 7.9 - q * 2, col);
      }
    }
    for (let r = 13.5; r <= 18.0; r += 1.0) {
      const q = (r - 13.5) / 4.5;
      for (let a = 0.25; a <= 2.89; a += 0.08) {
        const lx = Math.cos(a) * r, ly = Math.sin(a) * r * 0.86;
        pset(cx + lx * ct - ly * st, cy + lx * st + ly * ct, 7, heat(0.65 - q * 0.55));
      }
    }
    for (let dy = -15; dy <= 15; dy++)
      for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 14.5) continue;
        pset(cx + dx, cy + dy, 20, d > 13.5 ? F : d > 12.6 ? D : K);
      }
    for (let r = 14.5; r <= 33.0; r += 0.9) {
      const q = (r - 14.5) / 18.5;
      for (let a = 0; a < 6.283185; a += 0.044) {
        const sa = Math.sin(a), ca = Math.cos(a);
        const lx = ca * r, ly = sa * r * 0.27;
        const sx = cx + lx * ct - ly * st, sy = cy + lx * st + ly * ct;
        const dep = sa >= 0 ? 32 + (1 - q) * 2 : 4;
        const col = q > 0.85 ? j : heat((1 - q * 0.92) + 0.22 * Math.sin(a * 3 - ph * 2 + q * 4));
        pset(sx, sy, dep, col);
        pset(sx + 0.7, sy, dep - 0.1, col);
      }
    }

    // 1px dark contour outline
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

    // Orbiting bright white-gold hot-spot flares along front & lensed upper arch!
    for (let k = 0; k < 2; k++) {
      const a = ph + k * 3.1416;
      const sa = Math.sin(a), ca = Math.cos(a);
      let fx, fy;
      if (sa >= 0) {
        const lx = ca * 22.5, ly = sa * 22.5 * 0.27;
        fx = Math.round(cx + lx * ct - ly * st);
        fy = Math.round(cy + lx * st + ly * ct);
      } else {
        const lx = ca * 17.5, ly = sa * 17.5 * 0.90;
        fx = Math.round(cx + lx * ct - ly * st);
        fy = Math.round(cy + lx * st + ly * ct);
      }
      for (let i = -3; i <= 3; i++) {
        if (fx + i >= 0 && fx + i < size) out[fy * size + fx + i] = abgr[Math.abs(i) < 2 ? W : Y];
        if (fy + i >= 0 && fy + i < size) out[(fy + i) * size + fx] = abgr[Math.abs(i) < 2 ? W : Y];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blackhole_iso;
},
function(){
const fissure_iso = (() => {
  // 地割れ　12fps・46コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,H=3,J=4,O=5,T=6,I=7;
  const hex = ["","#170e20","#3b1a2c","#763532","#ae4d2d","#e68846","#ea9956","#ffd588"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h0 = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h0 >> 16) | (h0 & 0xff00) | ((h0 & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 41, cy = 41;

  function pset(sx, sy, dep, col) {
    const xi = (sx + 0.5) | 0, yi = (sy + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (dep >= zbuf[p]) { zbuf[p] = dep; ink[p] = col; }
  }
  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  // Main jagged fault spine across 2:1 iso diagonal + 2 branching cracks!
  const spine = [
    [-31, 14], [-25, 11], [-20, 7], [-14, 9], [-8, 3], [-2, -1],
    [4, 2], [10, -4], [17, -7], [23, -12], [30, -14]
  ];
  const branchA = [[-14, 9], [-12, 16], [-17, 22]];
  const branchB = [[4, 2], [9, 9], [14, 14]];
  const branchC = [[-2, -1], [-8, -8], [-10, -16]];

  function drawCrack(pts, gapScale, isMain) {
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, y0] = pts[s], [x1, y1] = pts[s + 1];
      const steps = 10;
      for (let i = 0; i <= steps; i++) {
        const q = i / steps;
        const px = x0 + (x1 - x0) * q, py = y0 + (y1 - y0) * q;
        const u = (s + q) / (pts.length - 1);
        const taper = isMain ? Math.sin(u * Math.PI) : (1 - u * 0.8);
        const halfGap = (isMain ? 1.8 : 0.9) + taper * (isMain ? 4.8 * gapScale : 1.8 * gapScale);
        const lipW = isMain ? 4.6 : 2.8;
        // Dark deep abyss chasm interior
        for (let dy = -halfGap; dy <= halfGap; dy += 0.7) {
          const sx = cx + px, sy = cy + py + dy;
          pset(sx, sy, 10, Math.abs(dy) < halfGap - 1.2 ? K : D);
        }
        // Earthy beveled terracotta lip rims on top & bottom edges!
        for (let k = 1; k <= lipW; k++) {
          const colTop = k === 1 ? J : k < 3 ? H : O;
          const colBot = k === 1 ? I : k < 3 ? T : O;
          pset(cx + px, cy + py - halfGap - k, 18 - k * 0.1, colTop);
          pset(cx + px + 0.6, cy + py - halfGap - k, 17.9 - k * 0.1, colTop);
          pset(cx + px, cy + py + halfGap + k, 22 - k * 0.1, colBot);
          pset(cx + px + 0.6, cy + py + halfGap + k, 21.9 - k * 0.1, colBot);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 46;
    const crack = pulse(t, 1, 15, 19, 42);

    drawCrack(branchA, crack * 0.7, false);
    drawCrack(branchB, crack * 0.7, false);
    drawCrack(branchC, crack * 0.7, false);
    drawCrack(spine, crack, true);

    // Tiny tumbling pebbles dropping from lips into the widening abyss!
    for (const [ox, oy, at] of [[-10, -4, 4], [9, -9, 9], [1, -4, 16]]) {
      const st = (t - at) / 11;
      if (st >= 0 && st < 0.85) {
        const px = cx + ox + st * 2.5;
        const py = cy + oy + st * st * 12;
        const r = st < 0.5 ? 2 : 1;
        for (let dy = -r; dy <= r; dy++)
          for (let dx = -r; dx <= r; dx++)
            if (dx * dx + dy * dy <= r * r + 0.2) pset(px + dx, py + dy, 30 - st * 12, dx < 0 && dy < 0 ? I : O);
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
return fissure_iso;
}
]);
