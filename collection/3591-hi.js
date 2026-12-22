window.pixelBatch("3591-hi",[
function(){
const viking_longship_hi = (() => {
  // 竜頭のバイキング船　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.54);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function ell(cx, cy, rx, ry, fn) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(S - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(S - 3, Math.ceil(cy + ry + 1));
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const c = fn(x, y, nx, ny, Math.sqrt(d2));
        if (c) T[y * S + x] = c;
      }
    }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const OAK = R("#2d1a12", "#4a2c1c", "#744528", "#a4663a", "#ca8a54");
  const RED = R("#641418", "#a62224", "#de3a34", "#f86858");
  const CREAM = R("#9a9484", "#cec8b8", "#f0ebd9", "#fffcf0");
  const GOLD = R("#8e6214", "#cc9624", "#f6cc44", "#fff49c");
  const BLUE = R("#1a3c74", "#2e62a8", "#5892d8");
  const OAR = R("#5e4226", "#9a7042", "#c89a64");
  const OUT = C("#18121a");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bob = Math.round(Math.sin(ph) * 2.4);
    const puff = Math.sin(ph * 2) * 3.6;
    const rowAng = Math.sin(ph * 2) * 0.45;
    g.fill(0);
    T = g;

    // Tall wooden center mast & yardarm
    part(() => {
      for (let y = 26; y <= 104; y++) { dot(79, y + bob, OAK[3]); dot(80, y + bob, OAK[2]); dot(81, y + bob, OAK[0]); }
      for (let x = 49; x <= 114; x++) { dot(x, 42 + bob, OAK[3]); dot(x, 43 + bob, OAK[1]); dot(x, 44 + bob, OAK[0]); }
    }, OUT);

    // Iconic red-and-cream vertical striped billowing square Viking sail
    part(() => {
      for (let y = 44; y <= 90; y++) {
        const k = (y - 44) / 46;
        const swell = Math.sin(k * Math.PI) * (9.2 + puff);
        const xL = Math.round(50 + swell * 0.35), xR = Math.round(112 + swell);
        for (let x = xL; x <= xR; x++) {
          const stripe = Math.floor((x - xL) / 11) % 2;
          const u = (x - xL) / Math.max(1, xR - xL);
          const lum = 0.86 - u * 0.56 + Math.sin(k * Math.PI) * 0.14;
          const ramp = stripe === 0 ? RED : CREAM;
          dot(x, y + bob, at(ramp, cl(y < 47 || y > 87 ? lum - 0.25 : lum, 0.08, 0.99), x, y));
        }
      }
    }, OUT);

    // Sweeping dark-oak clinker-built hull, dragon head prow (right) & tail stern (left)
    part(() => {
      for (let x = 32; x <= 128; x++) {
        const u = (x - 80) / 48;
        const shear = u * u * 17.5;
        const yTop = 99 - shear + bob, yBot = 120 - u * u * 5.8 + bob;
        for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
          const ry = y - yTop;
          const seam = (Math.floor(ry) % 6 === 0);
          dot(x, y, at(OAK, cl(ry < 3 ? 0.86 : seam ? 0.14 : 0.62 - ry / 25 * 0.42, 0.04, 0.96), x, y));
        }
      }
      // Curved carved dragon head prow curling boldly on right bow
      const neck = [[125, 84], [129, 77], [132, 69], [130, 62], [136, 59], [142, 62], [137, 67]];
      for (const [nx, ny] of neck) {
        ell(nx, ny + bob, 4.4, 4.2, (x, y, rx, ry) => at(OAK, cl(0.68 - rx * 0.34 - ry * 0.24, 0.08, 0.96), x, y));
      }
      // Golden dragon snout crest & eye
      ell(133, 60 + bob, 2.4, 2.0, () => GOLD[3]);
      ell(139, 61 + bob, 2.2, 1.8, () => GOLD[2]);
      dot(135, 62 + bob, OUT);
      // Curved rear dragon tail stern on left
      for (let j = 0; j < 19; j++) {
        const sx = 32 - j * 0.85, sy = 84 - j * 2.1 + bob;
        ell(sx, sy, 3.0, 2.8, (x, y, rx, ry) => j > 13 ? GOLD[2] : at(OAK, cl(0.68 - rx * 0.35, 0.08, 0.92), x, y));
      }
    }, OUT);

    // Row of 5 painted round Viking shields along gunwale
    const sxs = [49, 64, 80, 96, 111];
    for (let i = 0; i < sxs.length; i++) {
      const sx = sxs[i], sy = 102 + bob;
      const ramp = i % 2 === 0 ? RED : BLUE;
      part(() => {
        ell(sx, sy, 6.2, 6.2, (x, y, nx, ny, d) => {
          if (d < 0.32) return GOLD[3];
          if (d > 0.80) return GOLD[nx + ny < 0 ? 2 : 0];
          return ramp[nx + ny < 0 ? 2 : 0];
        });
      }, OUT);
    }

    // Synchronized rowing wooden oars sweeping fore and aft
    for (const ox of [53, 69, 85, 101]) {
      const tipX = ox + Math.sin(rowAng) * 11.5;
      const tipY = 132 + bob - Math.cos(rowAng) * 3.0;
      part(() => {
        for (let s = 0; s <= 24; s++) {
          const k = s / 24;
          const x = ox + (tipX - ox) * k, y = 109 + bob + (tipY - (109 + bob)) * k;
          dot(x, y, OAR[2]); dot(x + 1, y, OAR[0]);
        }
        ell(tipX, tipY, 3.2, 2.2, () => OAK[3]);
      }, OUT);
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return viking_longship_hi;
},
function(){
const tropical_longtail_boat_hi = (() => {
  // 南国のロングテール船　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.55);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const WOOD = R("#382114", "#5c361f", "#8a5530", "#ba7c48", "#e2ad70");
  const TEAL = R("#1e5b4d", "#348a76", "#64bca4");
  const CANV = R("#c4b89c", "#f4e8ce");
  const STEEL = R("#5a667c", "#98a8be", "#dce6f2");
  const RIBS = [C("#ea3a48"), C("#f8c634"), C("#22a8e0")];
  const OUT = C("#18141c");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bob = Math.round(Math.sin(ph) * 3.0);
    g.fill(0);
    T = g;

    // Long silver outboard engine drive shaft trailing behind rear left stern
    part(() => {
      for (let s = 0; s <= 36; s += 0.8) {
        const sx = 54 - s * 0.86, sy = 90 + s * 0.62 + bob;
        dot(sx, sy, s % 5 < 2.5 ? STEEL[2] : STEEL[1]);
        dot(sx, sy + 1, STEEL[1]); dot(sx, sy + 2, STEEL[0]);
      }
      // Engine block housing
      for (let y = 82; y <= 92; y++) for (let x = 49; x <= 61; x++) {
        dot(x, y + bob, y < 86 ? STEEL[2] : STEEL[0]);
      }
    }, OUT);

    // Small shaded sun canopy awning near mid-hull
    part(() => {
      for (const sx of [69, 103]) {
        for (let y = 72; y <= 96; y++) { dot(sx, y + bob, WOOD[3]); dot(sx + 1, y + bob, WOOD[1]); }
      }
      for (let y = 66; y <= 74; y++) {
        for (let x = 64; x <= 108; x++) {
          dot(x, y + bob, y < 68 ? CANV[1] : y < 71 ? CANV[0] : TEAL[1]);
        }
      }
    }, OUT);

    // Graceful curved wooden tropical longtail boat hull (right-facing)
    part(() => {
      for (let x = 44; x <= 128; x++) {
        const u = (x - 86) / 42;
        const yTop = 92 + (u < -0.5 ? (u + 0.5) * 9 : 0) + (u > 0.6 ? -(u - 0.6) * 20 : 0) + bob;
        const yBot = 108 - u * u * 8.0 + bob;
        for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
          const ry = y - yTop;
          const grain = (vn(x * 0.2, y * 0.6) - 0.5) * 0.16;
          if (ry >= 4 && ry <= 7 && x > 54 && x < 121) {
            dot(x, y, TEAL[ry < 6 ? 2 : 1]);
          } else {
            dot(x, y, at(WOOD, cl(ry < 2 ? 0.92 : 0.66 - ry / 18 * 0.54 + grain, 0.04, 0.98), x, y));
          }
        }
      }
      // Tall sweeping upturned curved bow stem rising on right!
      for (let j = 0; j <= 43; j++) {
        const k = j / 43;
        const bx = 126 + k * 10.2 + Math.sin(k * 2.1) * 3.8;
        const by = 88 - j + bob;
        const hw = j < 28 ? 3 : 2;
        for (let dx = -1; dx <= hw; dx++) {
          dot(bx + dx, by, at(WOOD, cl(0.76 - (dx + 1) * 0.18, 0.08, 0.96), Math.round(bx + dx), Math.round(by)));
        }
      }
    }, OUT);

    // Three vivid fluttering silk ribbons tied to bow tip streaming in sea breeze
    for (let r = 0; r < 3; r++) {
      const col = RIBS[r];
      const len = 26 + r * 5;
      part(() => {
        for (let i = 0; i < len; i++) {
          const rx = 135 - i * 1.9;
          const ry = 53 + r * 5.8 + Math.sin(ph * 2 - i * 0.24 + r) * (1.2 + i * 0.22) + bob;
          dot(rx, ry, col); dot(rx, ry + 1, col); dot(rx, ry + 2, col);
        }
      }, OUT);
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tropical_longtail_boat_hi;
},
function(){
const scenic_glass_train_hi = (() => {
  // 展望パノラマ列車　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.54);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function ell(cx, cy, rx, ry, fn) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(S - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(S - 3, Math.ceil(cy + ry + 1));
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const c = fn(x, y, nx, ny, Math.sqrt(d2));
        if (c) T[y * S + x] = c;
      }
    }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const RED = R("#5e141b", "#9e2026", "#d43334", "#f46e5e");
  const WHITE = R("#b8c5d6", "#e4ebf4", "#f8fbff");
  const GLASS = R("#1a4278", "#2d70b8", "#5eb2e8", "#a8e0fa", "#ffffff");
  const BOGIE = R("#1c202c", "#323848", "#6d7890", "#bcc7d9");
  const HEAD = C("#fff298");
  const OUT = C("#161624");

  function drawWheel(cx, cy, ph) {
    part(() => {
      ell(cx, cy, 7.6, 7.6, (x, y, nx, ny, d) => {
        const ang = Math.atan2(ny, nx) - ph * 3;
        if (d < 0.42) return BOGIE[3];
        return Math.sin(ang * 4) > 0.15 ? BOGIE[2] : BOGIE[0];
      });
    }, OUT);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sheenX = 148 - (t / N) * 144; // glides backward across roof glass
    g.fill(0);
    T = g;

    // Undercarriage dark bogie skirts & four spinning steel wheels
    part(() => {
      for (let y = 107; y <= 113; y++) for (let x = 28; x <= 130; x++) dot(x, y, y < 110 ? BOGIE[1] : BOGIE[0]);
    }, OUT);
    drawWheel(41, 114, ph);
    drawWheel(59, 114, ph);
    drawWheel(100, 114, ph);
    drawWheel(118, 114, ph);

    // Sleek right-facing Alpine panoramic express train car
    part(() => {
      for (let y = 56; y <= 108; y++) {
        const xR = y < 84 ? 142 - Math.pow((84 - y) / 28, 1.5) * 20 : 142;
        const xL = y < 65 ? 23 + (65 - y) * 0.5 : 21;
        for (let x = Math.round(xL); x <= Math.round(xR); x++) {
          if (y <= 82) {
            const pillar = (Math.abs(x - 46) <= 1 || Math.abs(x - 73) <= 1 || Math.abs(x - 100) <= 1 || Math.abs(x - 122) <= 1);
            if (pillar || y <= 58) dot(x, y, y <= 58 ? WHITE[2] : WHITE[0]);
            else {
              const diag = (x + (y - 56) * 0.7) - sheenX;
              const ad = Math.abs(diag);
              if (ad < 5.0) dot(x, y, GLASS[4]);
              else if (ad < 10.5) dot(x, y, GLASS[3]);
              else dot(x, y, at(GLASS, cl(0.62 - (y - 56) / 26 * 0.48, 0.04, 0.78), x, y));
            }
          } else if (y <= 91) {
            dot(x, y, y < 86 ? WHITE[2] : y < 89 ? WHITE[1] : WHITE[0]);
          } else {
            dot(x, y, at(RED, cl(y < 94 ? 0.88 : y > 104 ? 0.16 : 0.58, 0.04, 0.96), x, y));
          }
        }
      }
      // Subtle coach door seam line & warm front headlight
      for (let y = 84; y <= 106; y++) dot(73, y, RED[0]);
      for (let y = 89; y <= 95; y++) for (let x = 135; x <= 140; x++) dot(x, y, HEAD);
    }, OUT);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return scenic_glass_train_hi;
},
function(){
const polar_expedition_sled_hi = (() => {
  // 極地探検そり　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.55);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const WOOD = R("#3d2514", "#663e22", "#9c6634", "#cf9658", "#eec082");
  const BAG = R("#5e141b", "#9e1e26", "#d83432", "#f66858", "#fc9c88");
  const STRAP = R("#1e212e", "#363b4e");
  const STEEL = R("#8fa0b8", "#c2d0e4", "#eef4fb");
  const YEL = C("#f8c834");
  const OUT = C("#181620");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const tilt = Math.sin(ph) * 0.045;
    const pset = (x, y, c) => {
      const rx = 82 + (x - 82) - (y - 98) * tilt;
      const ry = 98 + (y - 98) + (x - 82) * tilt;
      dot(rx, ry, c);
    };
    g.fill(0);
    T = g;

    part(() => {
      // Rear steering handle post + projecting grip bar
      for (let y = 36; y <= 104; y++) { pset(33, y, WOOD[3]); pset(34, y, WOOD[2]); pset(35, y, WOOD[1]); pset(36, y, WOOD[0]); }
      for (let x = 22; x <= 36; x++) { pset(x, 68, WOOD[4]); pset(x, 69, WOOD[3]); pset(x, 70, WOOD[1]); pset(x, 71, WOOD[0]); }

      // Fluttering red-yellow expedition pennant flag
      for (let i = 0; i < 25; i++) {
        const wy = 36 + Math.round(Math.sin(ph * 2 - i * 0.25) * (0.9 + i * 0.14));
        const h = Math.max(2, 11 - Math.floor(i * 0.38));
        for (let dy = 0; dy < h; dy++) {
          pset(37 + i, wy + dy, dy > 1 && dy < 4 && i < 10 ? YEL : dy < 2 ? BAG[3] : BAG[2]);
        }
      }

      // Long curved wooden sled ski runners + steel glide blades
      for (let x = 26; x <= 126; x++) {
        pset(x, 109, WOOD[4]); pset(x, 110, WOOD[3]); pset(x, 111, WOOD[2]);
        pset(x, 112, WOOD[1]); pset(x, 113, STEEL[0]); pset(x, 114, STEEL[2]); pset(x, 115, STEEL[1]);
      }
      // Upturned curled brush-bow front ski tip
      for (let j = 0; j <= 30; j++) {
        const k = j / 30;
        const fx = 126 + Math.sin(k * 1.9) * 11.8, fy = 111 - k * 33;
        pset(fx, fy, WOOD[3]); pset(fx + 1, fy, WOOD[2]); pset(fx + 2, fy, STEEL[1]);
        pset(fx + 3, fy + 1, STEEL[2]);
      }

      // Cargo deck slats & vertical stanchion ribs
      for (let x = 33; x <= 122; x++) { pset(x, 93, WOOD[4]); pset(x, 94, WOOD[2]); pset(x, 95, WOOD[0]); }
      for (const sx of [43, 63, 86, 106, 119]) {
        for (let y = 95; y <= 109; y++) { pset(sx, y, WOOD[3]); pset(sx + 1, y, WOOD[2]); pset(sx + 2, y, WOOD[0]); }
      }
      // Curved front handrail connecting deck to curled bow tip
      for (let j = 0; j <= 28; j++) {
        const k = j / 28;
        pset(115 + k * 16, 93 - k * 11, WOOD[3]); pset(115 + k * 16, 94 - k * 11, WOOD[1]); pset(115 + k * 16, 95 - k * 11, WOOD[0]);
      }

      // Plump red waterproof expedition duffel bag strapped onto deck
      for (let y = 64; y <= 92; y++) {
        for (let x = 42; x <= 112; x++) {
          const dx = (x - 77) / 35.2, dy = (y - 78) / 15.0;
          if (Math.pow(Math.abs(dx), 2.8) + Math.pow(Math.abs(dy), 2.6) > 1.0) continue;
          const isStrap = (x >= 56 && x <= 60) || (x >= 75 && x <= 79) || (x >= 95 && x <= 99);
          if (isStrap) {
            pset(x, y, dy < -0.3 ? STRAP[1] : STRAP[0]);
          } else {
            const fold = Math.sin(x * 0.25) * 0.06;
            const lum = 0.62 - dy * 0.38 - (dx > 0.4 ? 0.16 : 0) + fold;
            pset(x, y, at(BAG, cl(lum, 0.04, 0.98), x, y));
          }
        }
      }
      // Crossed lashing rope tie down to front bow
      for (let s = 0; s <= 24; s++) { pset(106 + s * 0.62, 80 + s * 0.52, STRAP[1]); pset(106 + s * 0.62, 81 + s * 0.52, STRAP[0]); }
    }, OUT);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return polar_expedition_sled_hi;
},
function(){
const tandem_bicycle_hi = (() => {
  // 二人乗りタンデム自転車　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.54);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function ell(cx, cy, rx, ry, fn) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(S - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(S - 3, Math.ceil(cy + ry + 1));
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const c = fn(x, y, nx, ny, Math.sqrt(d2));
        if (c) T[y * S + x] = c;
      }
    }
  }
  function tube(x0, y0, x1, y1, r, ramp) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.hypot(dx, dy) <= r) dot(cx + dx, cy + dy, ramp[dx + dy < 0 ? 2 : dx + dy > 0.6 ? 0 : 1]);
      }
    }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const TIRE = R("#1a1d26", "#303442", "#586074");
  const STEEL = R("#7a869c", "#b8c6d9", "#eff5fc");
  const LIME = R("#22681f", "#56bd38", "#a8ee66");
  const LEATH = R("#3d2214", "#6e4024", "#a4663c");
  const OUT = C("#16181f");

  function drawWheel(cx, cy, ph) {
    part(() => {
      // Rotating crisp silver spokes
      for (let s = 0; s < 8; s++) {
        const ang = ph * 2 + s * (Math.PI / 4);
        for (let r = 3; r <= 17.5; r += 0.9) dot(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, STEEL[1]);
      }
      // Tire rubber & metallic alloy rim
      ell(cx, cy, 23.0, 23.0, (x, y, nx, ny, d) => {
        if (d < 0.72) return 0;
        if (d < 0.78) return STEEL[ny < 0 ? 2 : 1];
        const tread = Math.sin((Math.atan2(ny, nx) - ph * 2) * 16) > 0.35;
        return TIRE[tread ? 2 : ny < -0.2 ? 1 : 0];
      });
      // Shiny wheel hub
      ell(cx, cy, 4.0, 4.0, (x, y, nx, ny, d) => d < 0.5 ? STEEL[2] : STEEL[0]);
    }, OUT);
  }

  function drawPedal(cx, cy, ph) {
    part(() => {
      ell(cx, cy, 7.0, 7.0, (x, y, nx, ny, d) => d < 0.42 ? STEEL[2] : Math.sin(Math.atan2(ny, nx) * 6 - ph * 2) > 0 ? STEEL[1] : TIRE[2]);
      const ang = ph * 2;
      const px0 = cx + Math.cos(ang) * 10.6, py0 = cy + Math.sin(ang) * 10.6;
      tube(cx, cy, px0, py0, 1.3, STEEL);
      for (let dx = -3; dx <= 3; dx++) { dot(px0 + dx, py0 - 1, TIRE[2]); dot(px0 + dx, py0, TIRE[0]); }
    }, OUT);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    g.fill(0);
    T = g;

    // Front & rear spoked spinning bicycle wheels
    drawWheel(42, 97, ph);
    drawWheel(122, 97, ph);

    // Connecting drive chain line behind frame
    for (let x = 42; x <= 93; x += 2) { dot(x, 97, TIRE[2]); dot(x, 98, OUT); }

    // Long bright lime-green tandem double-diamond bicycle frame
    part(() => {
      tube(42, 97, 64, 97, 2.2, LIME);
      tube(42, 97, 57, 73, 2.1, LIME);
      tube(64, 97, 55, 64, 2.3, LIME);
      tube(64, 97, 93, 97, 2.4, LIME);
      tube(57, 73, 86, 73, 2.3, LIME);
      tube(57, 73, 93, 97, 2.2, LIME);
      tube(93, 97, 84, 64, 2.3, LIME);
      tube(86, 73, 111, 69, 2.3, LIME);
      tube(93, 97, 113, 75, 2.3, LIME);
      tube(111, 69, 122, 97, 2.4, LIME);
      // Rear stoker & front captain handlebars
      tube(86, 64, 75, 52, 1.4, STEEL);
      tube(75, 52, 66, 52, 2.0, TIRE);
      tube(111, 69, 111, 52, 1.7, STEEL);
      tube(111, 52, 100, 52, 2.0, TIRE);
      // Twin brown leather tandem saddles
      for (const sx of [51, 86]) {
        ell(sx, 60, 8.8, 3.2, (x, y, nx, ny) => ny < 0 ? LEATH[2] : LEATH[0]);
      }
    }, OUT);

    // Synchronized front & rear rotating cranksets & foot pedals
    drawPedal(64, 97, ph);
    drawPedal(93, 97, ph);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tandem_bicycle_hi;
},
function(){
const touring_moto_bags_hi = (() => {
  // 旅人のツアラーバイク　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.54);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function ell(cx, cy, rx, ry, fn) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(S - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(S - 3, Math.ceil(cy + ry + 1));
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const c = fn(x, y, nx, ny, Math.sqrt(d2));
        if (c) T[y * S + x] = c;
      }
    }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const BLUE = R("#0e2458", "#1a3f88", "#2d64be", "#62a4ed");
  const SILV = R("#646f85", "#94a2b8", "#c8d4e4", "#eff4fb");
  const TIRE = R("#181a24", "#2e3342", "#525a70");
  const GLASS = R("#88cef2", "#d8f5ff", "#ffffff");
  const HEAD = R("#f4b63e", "#fff2a2", "#ffffff");
  const TAIL = C("#df3836");
  const OUT = C("#161622");

  function drawWheel(cx, cy, ph) {
    part(() => {
      ell(cx, cy, 20.5, 20.5, (x, y, nx, ny, d) => {
        const ang = Math.atan2(ny, nx) - ph * 3;
        if (d > 0.58) return TIRE[Math.sin(ang * 10) > 0.3 ? 2 : ny > 0.45 ? 0 : 1];
        if (d > 0.22) return Math.sin(ang * 5) > 0.15 ? SILV[2] : SILV[0];
        return SILV[3];
      });
    }, OUT);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const vib = Math.round(Math.sin(ph * 6) * 1.4);
    const beam = Math.sin(ph * 4) > 0;
    g.fill(0);
    T = g;

    // Thick spinning front & rear touring wheels
    drawWheel(46, 105, ph);
    drawWheel(120, 105, ph);

    // Steel telescopic front fork & chrome exhaust pipe
    part(() => {
      for (let j = 0; j <= 34; j++) {
        const fx = 120 - j * 0.3, fy = 105 + vib - j;
        dot(fx, fy, SILV[2]); dot(fx + 1, fy, SILV[1]); dot(fx + 2, fy, SILV[0]);
      }
      for (let x = 40; x <= 93; x++) {
        dot(x, 101 + vib, SILV[3]); dot(x, 102 + vib, SILV[2]); dot(x, 103 + vib, SILV[0]);
      }
    }, OUT);

    // Deep-blue touring motorcycle chassis, fuel tank & fairing
    part(() => {
      for (let y = 66; y <= 100; y++) {
        for (let x = 49; x <= 122; x++) {
          if (y < 75 && x > 71 && x < 93) continue;
          if (y > 91 && x > 109) continue;
          if (y < 70 && x < 97) continue;
          let lum = 0.56;
          if (y < 75 || (x > 73 && x < 95 && y < 82)) lum = 0.88;
          else if (y > 93 || x > 115) lum = 0.16;
          dot(x, y + vib, at(BLUE, lum, x, y));
        }
      }
      // Engine metallic finned block underneath fuel tank
      for (let y = 86; y <= 99; y++) for (let x = 71; x <= 95; x++) {
        dot(x, y + vib, (y % 3 === 0) ? SILV[1] : TIRE[1]);
      }
      // Sculpted two-up touring saddle seat
      for (let y = 71; y <= 78; y++) for (let x = 51; x <= 84; x++) {
        dot(x, y + vib, y < 73 ? TIRE[2] : TIRE[0]);
      }
      // Handlebar stalk & black handgrip
      for (let x = 91; x <= 104; x++) { dot(x, 66 + vib, SILV[2]); dot(x, 67 + vib, SILV[0]); }
      for (let x = 89; x <= 94; x++) { dot(x, 63 + vib, TIRE[1]); dot(x, 64 + vib, TIRE[0]); }
    }, OUT);

    // Tall clear curved touring windshield atop front fairing
    part(() => {
      for (let j = 0; j <= 23; j++) {
        const wx = 107 - j * 0.45, wy = 66 - j + vib;
        dot(wx, wy, GLASS[0]); dot(wx + 1, wy, j % 5 < 2 ? GLASS[2] : GLASS[1]); dot(wx + 2, wy, GLASS[0]);
      }
    }, C("#346e98"));

    // Large silver aluminum side pannier travel case & rear top box
    part(() => {
      for (let y = 73; y <= 98; y++) {
        for (let x = 28; x <= 64; x++) {
          let lum = 0.58;
          if (y < 76 || x < 31) lum = 0.88;
          else if (y > 95 || x > 61 || Math.abs(y - 84) <= 0) lum = 0.22;
          dot(x, y + vib, at(SILV, lum, x, y));
        }
      }
      for (let y = 57; y <= 74; y++) {
        for (let x = 24; x <= 49; x++) {
          dot(x, y + vib, at(SILV, y < 60 ? 0.90 : y > 71 ? 0.20 : 0.60, x, y));
        }
      }
      // Rear red taillight reflector
      for (let y = 82; y <= 87; y++) for (let x = 26; x <= 29; x++) dot(x, y + vib, TAIL);
    }, OUT);

    // Glowing front headlight beam pulsing on right nose
    ell(126, 76 + vib, beam ? 7.2 : 4.4, beam ? 5.6 : 4.2, (x, y, nx, ny, d) => {
      return at(HEAD, cl(1.0 - d * 0.65, 0.1, 0.99), x, y);
    });

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return touring_moto_bags_hi;
},
function(){
const desert_dune_buggy_hi = (() => {
  // 砂漠のデューンバギー　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function ell(cx, cy, rx, ry, fn) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(S - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(S - 3, Math.ceil(cy + ry + 1));
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const c = fn(x, y, nx, ny, Math.sqrt(d2));
        if (c) T[y * S + x] = c;
      }
    }
  }
  function tube(x0, y0, x1, y1, r, ramp) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.hypot(dx, dy) <= r) dot(cx + dx, cy + dy, ramp[dx + dy < 0 ? 2 : dx + dy > 0.6 ? 0 : 1]);
      }
    }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const RED = R("#6b141a", "#c82d2d", "#f66e5e");
  const TIRE = R("#161820", "#2f3444", "#545d72");
  const STEEL = R("#7a869c", "#b8c6dc", "#eef4fc");
  const SPOT = R("#f4b63e", "#fff2a0");
  const OUT = C("#18121a");

  function drawWheel(cx, cy, r, ph) {
    part(() => {
      ell(cx, cy, r, r, (x, y, nx, ny, d) => {
        const ang = Math.atan2(ny, nx) - ph * 3;
        if (d > 0.56) return TIRE[Math.sin(ang * 10) > 0.25 ? 2 : ny > 0.45 ? 0 : 1];
        if (d > 0.22) return Math.sin(ang * 5) > 0.15 ? STEEL[1] : TIRE[2];
        return STEEL[2];
      });
    }, OUT);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bounce = Math.round(Math.sin(ph * 4) * 2.0);
    const flex = Math.sin(ph * 2) * 7.0;
    g.fill(0);
    T = g;

    // Tall whipping rear safety flag pole + fluttering red pennant
    part(() => {
      for (let j = 0; j < 58; j++) {
        const k = j / 57;
        const fx = 42 - k * k * (9.2 - flex), fy = 90 + bounce - j;
        dot(fx, fy, STEEL[1]); dot(fx + 1, fy, STEEL[0]);
      }
      const tipX = 42 - (9.2 - flex), tipY = 32 + bounce;
      for (let i = 0; i < 18; i++) {
        const h = Math.max(2, 11 - Math.floor(i * 0.55));
        const wy = tipY + Math.round(Math.sin(ph * 3 - i * 0.35) * 1.4);
        for (let dy = 0; dy < h; dy++) dot(tipX - i, wy + dy, dy < 2 ? RED[2] : RED[1]);
      }
    }, OUT);

    // Exposed rear engine block & bucket seat
    part(() => {
      for (let y = 86; y <= 105; y++) for (let x = 50; x <= 72; x++) {
        dot(x, y + bounce, (x + y) % 5 === 0 ? STEEL[1] : TIRE[1]);
      }
      for (let y = 78; y <= 98; y++) for (let x = 72; x <= 93; x++) {
        if (y < 91 && x > 80) continue;
        dot(x, y + bounce, x < 77 ? TIRE[2] : TIRE[0]);
      }
    }, OUT);

    // Exposed welded tubular red steel roll cage & chassis rails
    part(() => {
      tube(44, 102 + bounce, 128, 102 + bounce, 3.0, RED);
      tube(50, 86 + bounce, 74, 68 + bounce, 2.4, RED);
      tube(74, 68 + bounce, 100, 68 + bounce, 2.4, RED);
      tube(100, 68 + bounce, 118, 91 + bounce, 2.4, RED);
      tube(118, 91 + bounce, 134, 98 + bounce, 2.4, RED);
      tube(74, 68 + bounce, 72, 102 + bounce, 2.2, RED);
      tube(50, 88 + bounce, 100, 68 + bounce, 1.6, RED);
      tube(100, 68 + bounce, 100, 100 + bounce, 2.2, RED);
      // Red nose hood cowling plate & round yellow spotlight
      for (let x = 107; x <= 128; x++) {
        dot(x, 93 + bounce, RED[2]); dot(x, 94 + bounce, RED[1]); dot(x, 95 + bounce, RED[1]); dot(x, 96 + bounce, RED[0]);
      }
      ell(122, 89 + bounce, 4.2, 4.0, (x, y, nx, ny) => nx > 0 ? SPOT[1] : SPOT[0]);
    }, OUT);

    // Oversized chunky rear sand block tire + smaller nimble front wheel
    drawWheel(53, 107, 23.0, ph);
    drawWheel(122, 114, 15.8, ph);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_dune_buggy_hi;
},
function(){
const wooden_galleon_ship_hi = (() => {
  // 大航海ガレオン船　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.54);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const OAK = R("#2d1a12", "#4c2d1d", "#78482c", "#a86b3e", "#cf925c");
  const GOLD = R("#8e6214", "#cc9624", "#f8ce46", "#fff6a8");
  const SAIL = R("#a4967a", "#cfc09e", "#ede0c0", "#fcf7e8");
  const FLAG = C("#cf3232");
  const DARK = C("#1c1824");
  const OUT = C("#18121a");

  function drawSail(cx, topY, botY, hw, puff, bob) {
    part(() => {
      for (let y = topY; y <= botY; y++) {
        const k = (y - topY) / (botY - topY);
        const swell = Math.sin(k * Math.PI) * (5.8 + puff);
        const xL = Math.round(cx - hw + swell * 0.25), xR = Math.round(cx + hw + swell);
        for (let x = xL; x <= xR; x++) {
          const u = (x - xL) / Math.max(1, xR - xL);
          const seam = ((x - xL) % 10 === 0);
          let lum = 0.88 - u * 0.56 + Math.sin(k * Math.PI) * 0.14;
          if (seam) lum -= 0.14;
          if (y === botY) lum -= 0.28;
          dot(x, y + bob, at(SAIL, cl(lum, 0.08, 0.99), x, y));
        }
      }
      for (let x = Math.round(cx - hw - 3); x <= Math.round(cx + hw + 3); x++) {
        dot(x, topY - 2 + bob, OAK[3]); dot(x, topY - 1 + bob, OAK[0]);
      }
    }, OUT);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bob = Math.round(Math.sin(ph) * 2.4);
    const puff = Math.sin(ph * 2) * 3.0;
    g.fill(0);
    T = g;

    // Three towering timber masts (mizzen, main, fore) + red pennants
    part(() => {
      for (const [mx, top, bot] of [[49, 44, 100], [78, 24, 104], [109, 38, 104]]) {
        for (let y = top; y <= bot; y++) { dot(mx - 1, y + bob, OAK[3]); dot(mx, y + bob, OAK[2]); dot(mx + 1, y + bob, OAK[0]); }
        for (let i = 0; i < 14; i++) {
          const wy = top + 2 + bob + Math.round(Math.sin(ph * 2 - i * 0.35) * 1.4);
          dot(mx - 2 - i, wy, FLAG); dot(mx - 2 - i, wy + 1, FLAG);
        }
      }
      // Forward bowsprit spar on right bow
      for (let s = 0; s <= 23; s++) {
        dot(120 + s, 95 - s * 0.5 + bob, OAK[3]); dot(120 + s, 96 - s * 0.5 + bob, OAK[1]); dot(120 + s, 97 - s * 0.5 + bob, OAK[0]);
      }
    }, OUT);

    // Billowing cream square sails across all 3 masts
    drawSail(49, 55, 80, 11.8, puff, bob);
    drawSail(78, 35, 58, 12.5, puff, bob);
    drawSail(78, 65, 92, 16.5, puff, bob);
    drawSail(109, 49, 70, 10.8, puff, bob);
    drawSail(109, 74, 94, 14.0, puff, bob);

    // Grand wooden galleon hull with high ornate stern castle (left)
    part(() => {
      for (let x = 28; x <= 126; x++) {
        let yTop = 98;
        if (x < 55) yTop = 83;
        else if (x < 64) yTop = 92;
        else if (x > 112) yTop = 98 - (x - 112) * 1.1;
        const yBot = 131 - Math.pow((x - 75) / 52, 2) * 11.5;
        for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
          const ry = y - yTop;
          const seam = (Math.floor(ry) % 6 === 0);
          if ((y === 92 && x < 58) || y === 103 || (y === 110 && x > 49 && x < 118)) {
            dot(x, y + bob, GOLD[x < 90 ? 2 : 1]);
          } else {
            dot(x, y + bob, at(OAK, cl(ry < 3 ? 0.88 : seam ? 0.14 : 0.60 - ry / 35 * 0.44, 0.04, 0.96), x, y));
          }
        }
      }
      // Stern castle golden lantern & cabin panes
      for (const wx of [34, 42, 49]) {
        for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) dot(wx + dx, 95 + dy + bob, dy < 2 ? GOLD[3] : GOLD[2]);
      }
      for (let dy = 0; dy < 6; dy++) for (let dx = 0; dx < 4; dx++) dot(25 + dx, 82 + dy + bob, dy < 3 ? GOLD[3] : GOLD[2]);
      // Cannon gunports along broadside
      for (const gx of [64, 78, 92, 106]) {
        for (let dy = 0; dy < 5; dy++) for (let dx = 0; dx < 5; dx++) dot(gx + dx, 115 + dy + bob, DARK);
      }
    }, OUT);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_galleon_ship_hi;
},
function(){
const canal_narrowboat_hi = (() => {
  // 運河のナローボート　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.54);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function ell(cx, cy, rx, ry, fn) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(S - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(S - 3, Math.ceil(cy + ry + 1));
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const c = fn(x, y, nx, ny, Math.sqrt(d2));
        if (c) T[y * S + x] = c;
      }
    }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const GRN = R("#113e2a", "#1e6642", "#358f58", "#62bc74");
  const RED = R("#6b141b", "#aa2426", "#de443c", "#f97d6c");
  const BRASS = R("#946a18", "#e2b234", "#fff092");
  const GLASS = R("#225688", "#50a4d6", "#a8e6fc");
  const POT = R("#5e301e", "#944d2d");
  const HULL = R("#1e212d", "#363b4d");
  const SMK = R("#cad8e6", "#eef4fa", "#ffffff");
  const FLOW = C("#f05a84");
  const OUT = C("#16141d");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bob = Math.round(Math.sin(ph) * 2.4);
    const u = t / N;
    g.fill(0);
    T = g;

    // Cute popping white round smoke puffs from stove pipe
    part(() => {
      for (let i = 0; i < 4; i++) {
        const p = (u + i / 4) % 1;
        const sx = 53 + Math.sin(p * TAU + i) * 4.5;
        const sy = 62 - p * 40;
        if (sy > 16) {
          const r = 4.5 + Math.sin(p * Math.PI) * 4.2;
          ell(sx, sy, r, r * 0.85, (x, y, nx, ny) => ny < -0.1 ? SMK[2] : SMK[ny > 0.4 ? 0 : 1]);
        }
      }
    }, C("#9ab0c6"));

    // Slender iron stove pipe chimney + brass collar
    part(() => {
      for (let y = 60; y <= 76; y++) { dot(51, y + bob, HULL[1]); dot(52, y + bob, HULL[1]); dot(53, y + bob, HULL[0]); dot(54, y + bob, HULL[0]); }
      for (let x = 49; x <= 56; x++) { dot(x, 60 + bob, BRASS[2]); dot(x, 61 + bob, BRASS[1]); }
    }, OUT);

    // Cute rooftop terracotta flowerpots with flowering herbs
    for (const fx of [78, 94]) {
      part(() => {
        for (let y = 71; y <= 76; y++) for (let x = fx; x <= fx + 6; x++) dot(x, y + bob, POT[x < fx + 3 ? 1 : 0]);
        ell(fx + 3, 68 + bob, 4.4, 3.0, (x, y, nx, ny) => GRN[ny < 0 ? 3 : 2]);
        dot(fx + 2, 66 + bob, FLOW); dot(fx + 3, 66 + bob, FLOW); dot(fx + 3, 67 + bob, FLOW);
      }, OUT);
    }

    // Long vivid green narrowboat cabin with curved crimson-red painted roof
    part(() => {
      for (let y = 75; y <= 103; y++) {
        for (let x = 35; x <= 114; x++) {
          if (y === 75 && (x < 38 || x > 111)) continue;
          if (y <= 81) {
            dot(x, y + bob, at(RED, cl(0.92 - (y - 75) / 6 * 0.68, 0.08, 0.98), x, y));
          } else if (y === 82 || y === 83) {
            dot(x, y + bob, BRASS[y === 82 ? 2 : 0]);
          } else {
            dot(x, y + bob, at(GRN, cl(x < 48 ? 0.80 : x > 103 ? 0.22 : 0.56, 0.06, 0.94), x, y));
          }
        }
      }
      // Three round brass-rimmed blue portholes
      for (const px0 of [51, 74, 96]) {
        ell(px0, 93 + bob, 6.8, 6.8, (x, y, nx, ny, d) => {
          if (d > 0.68) return BRASS[ny + nx < 0 ? 2 : 0];
          return GLASS[nx + ny < -0.25 ? 2 : nx + ny < 0.1 ? 1 : 0];
        });
      }
    }, OUT);

    // Long flat-bottomed black steel hull with crimson gunwale stripe
    part(() => {
      for (let y = 102; y <= 116; y++) {
        const xL = 22 + (y > 109 ? (y - 109) * 3.4 : 0);
        const xR = 141 - (y > 109 ? (y - 109) * 4.5 : 0);
        for (let x = Math.round(xL); x <= Math.round(xR); x++) {
          if (y <= 105) dot(x, y + bob, RED[y === 102 ? 3 : y === 103 ? 2 : 0]);
          else dot(x, y + bob, HULL[y < 109 ? 1 : 0]);
        }
      }
      // Brass rear tiller bar & front curved bow railing
      for (let s = 0; s <= 7; s++) { dot(26 + s, 96 + s * 0.8 + bob, BRASS[2]); dot(26 + s, 97 + s * 0.8 + bob, BRASS[0]); }
      for (let x = 114; x <= 135; x++) { dot(x, 99 + bob, RED[2]); dot(x, 100 + bob, RED[1]); }
      dot(136, 98 + bob, RED[3]); dot(137, 98 + bob, RED[2]);
    }, OUT);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return canal_narrowboat_hi;
},
function(){
const bush_tundra_plane_hi = (() => {
  // 極地ブッシュプレーン　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.54);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function ell(cx, cy, rx, ry, fn) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(S - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(S - 3, Math.ceil(cy + ry + 1));
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const c = fn(x, y, nx, ny, Math.sqrt(d2));
        if (c) T[y * S + x] = c;
      }
    }
  }
  function strut(x0, y0, x1, y1, r, ramp) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.hypot(dx, dy) <= r) dot(cx + dx, cy + dy, ramp[dx + dy < 0 ? 2 : 0]);
      }
    }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const YEL = R("#94640e", "#d69e18", "#f7cc34", "#fff088");
  const RED = R("#7a1b1f", "#c82d2d", "#f0584e");
  const TIRE = R("#181a22", "#323748", "#586076");
  const ALUM = R("#647086", "#9eadc2", "#d8e2ee", "#f2f6fc");
  const GLASS = R("#1e4e7a", "#4896cf", "#9ae0fa");
  const OUT = C("#161620");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const hover = Math.round(Math.sin(ph * 2) * 3.6);
    const spin = t % 2;
    g.fill(0);
    T = g;

    // Landing gear struts + oversized fat black balloon tundra bush tire + tailwheel
    part(() => {
      strut(96, 89 + hover, 102, 110 + hover, 2.0, ALUM);
      strut(49, 87 + hover, 36, 98 + hover, 1.4, ALUM);
      ell(102, 112 + hover, 15.6, 15.6, (x, y, nx, ny, d) => {
        if (d < 0.34) return ALUM[2];
        return TIRE[ny < -0.3 ? 2 : ny > 0.35 ? 0 : 1];
      });
      ell(34, 100 + hover, 5.2, 5.2, (x, y, nx, ny, d) => d < 0.35 ? ALUM[1] : TIRE[0]);
    }, OUT);

    // Tall yellow vertical tail fin + rear horizontal stabilizer
    part(() => {
      for (let y = 42; y <= 82; y++) {
        const k = (y - 42) / 40;
        const xL = Math.round(29 + (1 - k) * 7.8), xR = Math.round(52 - (1 - k) * 3.4);
        for (let x = xL; x <= xR; x++) {
          dot(x, y + hover, y < 51 ? RED[y < 46 ? 2 : 1] : at(YEL, cl(x < xL + 6 ? 0.88 : 0.56, 0.1, 0.96), x, y));
        }
      }
      for (let x = 22; x <= 44; x++) { dot(x, 71 + hover, YEL[3]); dot(x, 72 + hover, YEL[2]); dot(x, 73 + hover, YEL[0]); }
    }, OUT);

    // Belly cargo pod tucked cleanly beneath fuselage
    part(() => {
      for (let y = 89; y <= 101; y++) {
        for (let x = 68; x <= 103; x++) {
          if (y > 98 && (x < 75 || x > 96)) continue;
          dot(x, y + hover, at(ALUM, cl(0.86 - (y - 89) / 12 * 0.72, 0.1, 0.96), x, y));
        }
      }
    }, OUT);

    // Vivid yellow high-wing bush plane fuselage + bold red side stripe
    part(() => {
      for (let y = 57; y <= 91; y++) {
        for (let x = 35; x <= 128; x++) {
          if (x < 62 && y < 68 + (62 - x) * 0.25) continue;
          if (x > 109 && (y < 64 || y > 87)) continue;
          if (x > 121 && (y < 68 || y > 85)) continue;
          if (y > 86 && x < 54) continue;
          if (y >= 77 && y <= 81) dot(x, y + hover, x > 112 ? RED[0] : RED[1]);
          else dot(x, y + hover, at(YEL, cl(y < 66 ? 0.90 : y > 83 ? 0.16 : 0.62, 0.04, 0.98), x, y));
        }
      }
      // Panoramic blue-glass cockpit & slanted windshield
      for (let y = 62; y <= 74; y++) {
        for (let x = 80; x <= 107; x++) {
          if (y < 66 && x > 102) continue;
          if (x === 92 || x === 93) dot(x, y + hover, YEL[1]);
          else dot(x, y + hover, GLASS[((x + y) % 9 < 3) ? 2 : 0]);
        }
      }
    }, OUT);

    // Thick strut-braced high wing profile + diagonal steel strut
    part(() => {
      for (let x = 64; x <= 107; x++) {
        dot(x, 54 + hover, YEL[3]); dot(x, 55 + hover, YEL[3]);
        dot(x, 56 + hover, YEL[2]); dot(x, 57 + hover, YEL[1]); dot(x, 58 + hover, YEL[0]);
      }
      strut(92, 59 + hover, 76, 86 + hover, 1.4, ALUM);
    }, OUT);

    // Front red nose spinner & rapidly spinning propeller disc!
    part(() => {
      for (let y = 73; y <= 80; y++) { dot(129, y + hover, RED[y < 76 ? 2 : 1]); dot(130, y + hover, RED[1]); }
      dot(131, 75 + hover, RED[2]); dot(131, 76 + hover, RED[1]); dot(131, 77 + hover, RED[0]);
    }, OUT);
    for (let dy = -25; dy <= 25; dy++) {
      const show = spin === 0 ? Math.abs(dy) < 25 : (Math.abs(dy) % 2 === 0);
      if (show) {
        dot(134, 76 + hover + dy, Math.abs(dy) > 16 ? ALUM[3] : ALUM[2]);
        dot(135, 76 + hover + dy, Math.abs(dy) > 14 ? ALUM[2] : ALUM[1]);
      }
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bush_tundra_plane_hi;
}
]);
