window.pixelBatch("3591-mono",[
function(){
const viking_longship_mono = (() => {
  // 竜頭のバイキング船 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.4);
    const puff = Math.sin(ph * 2) * 3.4;
    const rowAng = Math.sin(ph * 2) * 0.45;
    ink.fill(0); part.fill(0);

    // Tall wooden center mast & yardarm (part 1)
    for (let y = 27; y <= 97; y++) {
      setPx(76, y + bob, 1, 1); setPx(77, y + bob, bd(77, y + bob, 7.6), 1); setPx(78, y + bob, 2, 1);
    }
    for (let x = 46; x <= 108; x++) { setPx(x, 40 + bob, 1, 1); setPx(x, 41 + bob, 2, 1); }

    // Iconic red-and-white vertical striped billowing square Viking sail (part 2)
    for (let y = 42; y <= 84; y++) {
      const k = (y - 42) / 42;
      const swell = Math.sin(k * Math.PI) * (8.4 + puff);
      const xL = Math.round(48 + swell * 0.35);
      const xR = Math.round(105 + swell);
      for (let x = xL; x <= xR; x++) {
        const stripe = Math.floor((x - xL) / 10) % 2;
        const hi = x < xL + (xR - xL) * 0.55;
        let dens = stripe === 0 ? (hi ? 9.4 : 13.8) : (hi ? 0.0 : 2.8);
        if (y === 42 || y === 84) dens = stripe === 0 ? 14.5 : 4.2;
        setPx(x, y + bob, bd(x, y + bob, dens), 2);
      }
    }
    // Sweeping dark-oak clinker-built longship hull (right-facing, part 3)
    for (let x = 32; x <= 120; x++) {
      const u = (x - 76) / 44;
      const shear = u * u * 15.8;
      const yTop = 93 - shear + bob;
      const yBot = 112 - u * u * 5.2 + bob;
      for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
        let dens = 8.4;
        if (y <= Math.round(yTop) + 2) dens = 2.6;
        else if ((y - Math.round(yTop)) % 6 === 0) dens = 15.0; // clinker plank seam
        else if (y > yBot - 4) dens = 13.6;
        setPx(x, y, bd(x, y, dens), 3);
      }
    }
    // Carved dragon head prow curling boldly on right bow (part 4)
    const neckPts = [[118, 78], [122, 72], [124, 65], [122, 59], [128, 57], [133, 59], [128, 63]];
    for (let i = 0; i < neckPts.length; i++) {
      const [nx, ny] = neckPts[i];
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        setPx(nx + dx, ny + dy + bob, bd(nx + dx, ny + dy + bob, dx < 0 && dy < 0 ? 1.8 : 9.4), 4);
      }
    }
    setPx(127, 57 + bob, 1, 200); setPx(131, 58 + bob, 1, 200); // dragon crest & eye
    // Curved rear dragon tail stern on left (part 4)
    for (let j = 0; j < 17; j++) {
      const sx = 32 - j * 0.85, sy = 78 - j * 2.0 + bob;
      setPx(sx, sy, j > 11 ? 1 : bd(Math.round(sx), Math.round(sy), 4.6), 4);
      setPx(sx + 1, sy, 2, 4); setPx(sx + 2, sy, 2, 4);
    }
    // Row of 5 painted round Viking shields along gunwale (part 5)
    const sxs = [46, 61, 76, 91, 105];
    for (let i = 0; i < sxs.length; i++) {
      const sx = sxs[i], sy = 95 + bob;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 5.2) {
            const dens = d < 2.1 ? 0.0 : (i % 2 === 0 ? (dx + dy < 0 ? 3.2 : 10.6) : (dx + dy < 0 ? 0.8 : 13.8));
            setPx(sx + dx, sy + dy, bd(sx + dx, sy + dy, dens), 5 + i);
          }
        }
      }
    }
    // Synchronized rowing wooden oars sweeping fore and aft (part 12)
    for (const ox of [51, 65, 80, 95]) {
      const tipX = ox + Math.sin(rowAng) * 10.5;
      const tipY = 122 + bob - Math.cos(rowAng) * 3.0;
      for (let s = 0; s <= 22; s++) {
        const k = s / 22;
        const px = ox + (tipX - ox) * k;
        const py = 101 + bob + (tipY - (101 + bob)) * k;
        setPx(px, py, 1, 12); setPx(px + 1, py, 2, 12);
      }
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) setPx(tipX + dx, tipY + dy, 1, 12);
    }

    flush();
    return canvas;
  };
})();
return viking_longship_mono;
},
function(){
const tropical_longtail_boat_mono = (() => {
  // 南国のロングテール船 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 3.0);
    ink.fill(0); part.fill(0);

    // Long silver outboard engine drive shaft trailing off stern (part 1)
    for (let s = 0; s <= 34; s += 0.6) {
      const sx = 50 - s * 1.78;
      const sy = 84 + s * 1.3 + bob;
      setPx(sx, sy, s % 4 < 2 ? 1 : 2, 1);
      setPx(sx, sy + 1, 1, 1); setPx(sx, sy + 2, 2, 1);
    }
    // Propeller tip blade
    for (let dy = -3; dy <= 3; dy++) setPx(18, 112 + bob + dy, 1, 1);
    // Engine block housing at rear pivot (part 2)
    for (let y = 78; y <= 86; y++) for (let x = 46; x <= 57; x++) setPx(x, y + bob, bd(x, y + bob, y < 82 ? 1.8 : 7.8), 2);

    // Sun canopy awning near mid-hull (part 3)
    for (const px of [65, 97]) {
      for (let y = 67; y <= 90; y++) { setPx(px, y + bob, 1, 3); setPx(px + 1, y + bob, 2, 3); }
    }
    for (let y = 63; y <= 70; y++) {
      for (let x = 61; x <= 101; x++) {
        setPx(x, y + bob, bd(x, y + bob, y <= 65 ? 0.6 : y >= 69 ? 12.6 : 6.4), 4);
      }
    }
    // Graceful curved wooden tropical longtail boat hull (right-facing, part 5)
    for (let x = 42; x <= 120; x++) {
      const u = (x - 80) / 40;
      const yTop = 86 + (u < -0.5 ? (u + 0.5) * 8.4 : 0) + (u > 0.6 ? -(u - 0.6) * 19 : 0) + bob;
      const yBot = 101 - u * u * 7.4 + bob;
      for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
        let dens = 8.4;
        if (y <= Math.round(yTop) + 1) dens = 0.6;
        else if (y <= Math.round(yTop) + 3) dens = 3.2;
        else if (y >= Math.round(yBot) - 2) dens = 13.8;
        if (y === Math.round(yTop + 5) && x > 50 && x < 114) dens = 1.6;
        setPx(x, y, bd(x, y, dens), 5);
      }
    }
    // Iconic tall sweeping upward curved bow stem rising on right (part 6)
    for (let j = 0; j <= 40; j++) {
      const k = j / 40;
      const bx = 118 + k * 9.5 + Math.sin(k * 2.1) * 3.4;
      const by = 82 - j + bob;
      setPx(bx, by, 1, 6); setPx(bx + 1, by, bd(Math.round(bx + 1), Math.round(by), 4.2), 6);
      setPx(bx + 2, by, 2, 6);
      if (j < 25) { setPx(bx + 3, by, 2, 6); setPx(bx + 4, by, 2, 6); }
    }
    // Fluttering silk ribbons tied to bow tip (part 7..9)
    for (let r = 0; r < 3; r++) {
      const len = 23 + r * 4;
      for (let i = 0; i < len; i++) {
        const rx = 124 - i * 1.85;
        const ry = 51 + r * 5.5 + Math.sin(ph * 2 - i * 0.28 + r) * (1.2 + i * 0.16) + bob;
        const col = r === 1 ? 1 : (r === 0 ? 2 : bd(Math.round(rx), Math.round(ry), 7.8));
        setPx(rx, ry, col, 7 + r);
        setPx(rx, ry + 1, r === 0 ? 2 : 1, 7 + r);
        setPx(rx, ry + 2, 2, 7 + r);
      }
    }

    flush();
    return canvas;
  };
})();
return tropical_longtail_boat_mono;
},
function(){
const scenic_glass_train_mono = (() => {
  // 展望パノラマ列車 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function wheel(cx, cy, ph, lid) {
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.9) {
          const ang = Math.atan2(dy, dx) - ph * 3;
          setPx(cx + dx, cy + dy, d < 3.2 ? 1 : (Math.sin(ang * 4) > 0.2 ? 1 : 2), lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = 139 - (t / N) * 130;
    ink.fill(0); part.fill(0);

    // Sleek right-facing panoramic Alpine express train car (part 1)
    for (let y = 55; y <= 101; y++) {
      const xR = y < 80 ? 133 - Math.pow((80 - y) / 25, 1.5) * 19 : 133;
      const xL = y < 63 ? 23 + (63 - y) * 0.5 : 21;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        if (y <= 78) {
          const pillar = (Math.abs(x - 44) <= 1 || Math.abs(x - 70) <= 1 || Math.abs(x - 95) <= 1 || Math.abs(x - 116) <= 1);
          if (pillar || y <= 57) setPx(x, y, y <= 57 ? 1 : 2, 1);
          else {
            const diag = (x + (y - 55) * 0.7) - sheenX;
            let dens = y < 63 ? 3.2 : 6.4;
            if (Math.abs(diag) < 4.8) dens = 0.0;
            else if (Math.abs(diag) < 9.5) dens = 1.6;
            else if (y > 74) dens = 12.6;
            setPx(x, y, bd(x, y, dens), 1);
          }
        } else if (y <= 86) {
          // Crisp white center stripe
          setPx(x, y, bd(x, y, y <= 81 ? 0.0 : 2.0), 1);
        } else {
          // Alpine red lower coach body
          setPx(x, y, bd(x, y, y <= 89 ? 5.2 : y >= 99 ? 13.8 : 9.6), 1);
        }
      }
    }
    // Bright express nose headlight
    for (let dy = 0; dy < 5; dy++) for (let dx = 0; dx < 5; dx++) setPx(127 + dx, 86 + dy, 1, 200);
    // Undercarriage dark bogie skirts & four spinning steel wheels (part 2..6)
    for (let x = 29; x <= 120; x++) { setPx(x, 103, 2, 2); setPx(x, 104, 2, 2); setPx(x, 105, 2, 2); }
    wheel(40, 107, ph, 3);
    wheel(57, 107, ph, 4);
    wheel(95, 107, ph, 5);
    wheel(112, 107, ph, 6);

    flush();
    return canvas;
  };
})();
return scenic_glass_train_mono;
},
function(){
const polar_expedition_sled_mono = (() => {
  // 極地探検そり 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.045;
    const pset = (x, y, col, lid) => {
      const rx = 78 + (x - 78) - (y - 93) * tilt;
      const ry = 93 + (y - 93) + (x - 78) * tilt;
      setPx(rx, ry, col, lid);
    };
    ink.fill(0); part.fill(0);

    // Tall rear wooden steering handle & fluttering expedition flag (part 1)
    for (let y = 36; y <= 97; y++) {
      pset(34, y, 1, 1); pset(35, y, 2, 1); pset(36, y, 2, 1);
    }
    for (let x = 23; x <= 36; x++) { pset(x, 65, 1, 1); pset(x, 66, 2, 1); pset(x, 67, 2, 1); }
    // Fluttering expedition pennant flag (part 2)
    for (let i = 0; i < 23; i++) {
      const wy = 36 + Math.round(Math.sin(ph * 2 - i * 0.28) * (1.0 + i * 0.16));
      const h = Math.max(2, 10 - Math.floor(i * 0.38));
      for (let dy = 0; dy < h; dy++) {
        pset(38 + i, wy + dy, dy >= 2 && dy <= 4 && i < 8 ? 1 : (dy === 0 ? 1 : 2), 2);
      }
    }
    // Long wooden sled ski runners gliding right (part 3)
    for (let x = 27; x <= 120; x++) {
      pset(x, 103, 1, 3); pset(x, 104, bd(x, 104, 5.2), 3); pset(x, 105, bd(x, 105, 8.4), 3);
      pset(x, 107, 1, 3); pset(x, 108, 1, 3);
    }
    // Curled front upturned brush-bow ski tip (part 3)
    for (let j = 0; j <= 28; j++) {
      const k = j / 28;
      const fx = 120 + Math.sin(k * 1.9) * 11.0;
      const fy = 105 - k * 32;
      pset(fx, fy, 1, 3); pset(fx + 1, fy, 2, 3); pset(fx + 2, fy, 1, 3); pset(fx + 2, fy + 1, 1, 3);
    }
    // Wooden cargo deck slat platform + vertical stanchions (part 4)
    for (let x = 34; x <= 116; x++) { pset(x, 88, 1, 4); pset(x, 89, 2, 4); pset(x, 90, 2, 4); }
    for (const sx of [42, 61, 82, 101, 114]) {
      for (let y = 90; y <= 103; y++) { pset(sx, y, 1, 4); pset(sx + 1, y, 2, 4); pset(sx + 2, y, 2, 4); }
    }
    for (let j = 0; j <= 25; j++) {
      const k = j / 25;
      pset(110 + k * 14.5, 88 - k * 10.5, 1, 4);
      pset(110 + k * 14.5, 89 - k * 10.5, 2, 4);
    }
    // Plump red waterproof duffel bag lashed to deck (part 5)
    for (let y = 61; y <= 87; y++) {
      for (let x = 42; x <= 105; x++) {
        const dx = (x - 74) / 32.5;
        const dy = (y - 74) / 14.3;
        if (Math.pow(Math.abs(dx), 2.8) + Math.pow(Math.abs(dy), 2.6) > 1.0) continue;
        let dens = 8.4;
        if (y < 67 && x < 88) dens = 2.6;
        else if (y > 82 || x > 95) dens = 12.6;
        if ((x >= 55 && x <= 58) || (x >= 74 && x <= 77) || (x >= 93 && x <= 96)) dens = 16.0; // lashing straps
        pset(x, y, bd(x, y, dens), 5);
      }
    }
    for (let s = 0; s <= 22; s++) { pset(101 + s * 0.6, 76 + s * 0.5, 2, 200); }

    flush();
    return canvas;
  };
})();
return polar_expedition_sled_mono;
},
function(){
const tandem_bicycle_mono = (() => {
  // 二人乗りタンデム自転車 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function line(x0, y0, x1, y1, thick, col, lid) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      for (let dy = 0; dy < thick; dy++) {
        for (let dx = 0; dx < thick; dx++) {
          setPx(x + dx, y + dy, dy === 0 ? col : bd(Math.round(x + dx), Math.round(y + dy), col === 1 ? 3.2 : 15.0), lid);
        }
      }
    }
  }
  function wheel(cx, cy, ph, lid) {
    for (let dy = -22; dy <= 22; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 21.5 && d >= 16.4) {
          setPx(cx + dx, cy + dy, d < 18.2 && dy < -4 ? 1 : 2, lid);
        } else if (d < 16.4 && d >= 14.5) {
          setPx(cx + dx, cy + dy, 1, lid);
        }
      }
    }
    for (let s = 0; s < 6; s++) {
      const ang = ph * 2 + s * (Math.PI / 3);
      for (let r = 3.2; r < 15.2; r += 0.8) {
        setPx(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 1, lid);
      }
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.hypot(dx, dy) <= 2.3) setPx(cx + dx, cy + dy, 1, lid);
  }
  function pedal(cx, cy, ph, lid) {
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 6.2) setPx(cx + dx, cy + dy, d < 2.6 ? 1 : bd(cx + dx, cy + dy, 6.2), lid);
    }
    const ang = ph * 2;
    const px = cx + Math.cos(ang) * 10.2;
    const py = cy + Math.sin(ang) * 10.2;
    line(cx, cy, px, py, 2, 1, lid);
    for (let dx = -3; dx <= 3; dx++) { setPx(px + dx, py, 2, lid); setPx(px + dx, py + 1, 2, lid); }
  }
  function saddle(cx, cy, lid) {
    for (let x = cx - 8; x <= cx + 7; x++) {
      setPx(x, cy, x < cx ? 1 : 2, lid);
      setPx(x, cy + 1, 2, lid);
      if (x < cx + 5) setPx(x, cy + 2, 2, lid);
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    ink.fill(0); part.fill(0);

    // Front & rear spoked spinning bicycle wheels (part 1, 2)
    wheel(40, 93, ph, 1);
    wheel(116, 93, ph, 2);
    // Connecting chain line
    line(40, 93, 88, 93, 2, 2, 3);
    // Bright tandem double-diamond frame (part 4)
    line(40, 93, 61, 93, 4, 1, 4);
    line(40, 93, 55, 70, 4, 1, 4);
    line(61, 93, 53, 61, 4, 1, 4);
    line(61, 93, 88, 93, 4, 1, 4);
    line(55, 70, 82, 70, 4, 1, 4);
    line(55, 70, 88, 93, 4, 1, 4);
    line(88, 93, 80, 61, 4, 1, 4);
    line(82, 70, 105, 65, 4, 1, 4);
    line(88, 93, 107, 72, 4, 1, 4);
    line(105, 65, 116, 93, 4, 1, 4);
    // Rear stoker handlebars & front captain handlebars (part 5)
    line(84, 61, 72, 51, 2, 1, 5);
    line(72, 51, 63, 51, 4, 2, 5);
    line(105, 65, 105, 51, 3, 1, 5);
    line(105, 51, 95, 51, 4, 2, 5);
    // Twin separated leather saddles (part 6, 7)
    saddle(48, 57, 6);
    saddle(82, 57, 7);
    // Two synchronized rotating pedals / cranksets (part 8, 9)
    pedal(61, 93, ph, 8);
    pedal(88, 93, ph, 9);

    flush();
    return canvas;
  };
})();
return tandem_bicycle_mono;
},
function(){
const touring_moto_bags_mono = (() => {
  // 旅人のツアラーバイク 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function wheel(cx, cy, ph, lid) {
    for (let dy = -19; dy <= 19; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 19.0) {
          const ang = Math.atan2(dy, dx) - ph * 3;
          let dens = 15.2;
          if (d > 11.4) dens = Math.sin(ang * 6) > 0.35 ? 6.8 : 15.2;
          else dens = d < 4.2 ? 0.0 : Math.sin(ang * 5) > 0.25 ? 1.8 : 7.8;
          setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const vib = Math.round(Math.sin(ph * 6) * 1.4);
    const beam = Math.sin(ph * 4) > 0;
    ink.fill(0); part.fill(0);

    // Spinning front & rear touring wheels (part 1, 2)
    wheel(44, 99, ph, 1);
    wheel(114, 99, ph, 2);
    // Steel front fork connecting wheel to fairing (part 3)
    for (let j = 0; j <= 32; j++) {
      setPx(114 - j * 0.3, 99 + vib - j, 1, 3);
      setPx(116 - j * 0.3, 99 + vib - j, 2, 3);
    }
    // Lower chrome exhaust pipe (part 3)
    for (let x = 38; x <= 88; x++) { setPx(x, 97 + vib, 1, 3); setPx(x, 98 + vib, 1, 3); setPx(x, 99 + vib, 2, 3); }
    // Deep blue touring motorcycle chassis, fuel tank & fairing (part 4)
    for (let y = 63; y <= 95; y++) {
      for (let x = 46; x <= 116; x++) {
        if (y < 72 && x > 67 && x < 88) continue;
        if (y > 86 && x > 103) continue;
        if (y < 67 && x < 93) continue;
        let dens = 9.4;
        if (y < 72 || (x > 70 && x < 91 && y < 78)) dens = 4.6;
        else if (y > 88 || x > 110) dens = 13.8;
        setPx(x, y + vib, bd(x, y + vib, dens), 4);
      }
    }
    // Engine metallic block underneath tank (part 5)
    for (let y = 82; y <= 95; y++) for (let x = 67; x <= 91; x++) setPx(x, y + vib, (x + y) % 5 < 2 ? 1 : 2, 5);
    // Sculpted dark two-up saddle seat (part 6)
    for (let y = 67; y <= 74; y++) for (let x = 48; x <= 80; x++) setPx(x, y + vib, y <= 68 ? 1 : 2, 6);
    // Handlebars
    for (let x = 86; x <= 99; x++) { setPx(x, 63 + vib, 1, 6); setPx(x, 64 + vib, 2, 6); }
    // Tall clear curved touring windshield (part 7)
    for (let j = 0; j <= 22; j++) {
      const wx = 101 - j * 0.45, wy = 63 - j + vib;
      setPx(wx, wy, 1, 7); setPx(wx + 1, wy, 1, 7); setPx(wx + 2, wy, 1, 7);
    }
    // Large silver aluminum side pannier & top tour box (part 8, 9)
    for (let y = 70; y <= 93; y++) {
      for (let x = 27; x <= 61; x++) {
        let dens = 2.6;
        if (y <= 71 || x <= 28) dens = 0.0;
        else if (y >= 92 || x >= 60 || y === 80) dens = 13.8;
        setPx(x, y + vib, bd(x, y + vib, dens), 8);
      }
    }
    for (let y = 55; y <= 70; y++) {
      for (let x = 23; x <= 46; x++) {
        setPx(x, y + vib, bd(x, y + vib, y <= 56 ? 0.0 : y >= 69 ? 13.8 : 2.8), 9);
      }
    }
    // Headlight beam glint on right nose
    for (let dy = -2; dy <= 2; dy++) for (let dx = 0; dx <= 4; dx++) setPx(116 + dx, 73 + vib + dy, 1, 200);
    if (beam) {
      for (let dx = 6; dx <= 11; dx++) { setPx(116 + dx, 72 + vib, 1, 200); setPx(116 + dx, 74 + vib, 1, 200); }
    }

    flush();
    return canvas;
  };
})();
return touring_moto_bags_mono;
},
function(){
const desert_dune_buggy_mono = (() => {
  // 砂漠のデューンバギー 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function line(x0, y0, x1, y1, thick, col, lid) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      for (let dy = 0; dy < thick; dy++) for (let dx = 0; dx < thick; dx++) {
        setPx(x + dx, y + dy, dy === 0 ? col : 2, lid);
      }
    }
  }
  function wheel(cx, cy, r, ph, lid) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const ang = Math.atan2(dy, dx) - ph * 3;
          let dens = 15.2;
          if (d > r * 0.56) dens = Math.sin(ang * 7) > 0.25 ? 6.8 : 15.2;
          else dens = d < 4.2 ? 0.0 : Math.sin(ang * 5) > 0.2 ? 1.8 : 7.8;
          setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.round(Math.sin(ph * 4) * 1.9);
    const flex = Math.sin(ph * 2) * 6.3;
    ink.fill(0); part.fill(0);

    // Tall whipping rear desert safety flag whip pole + red pennant (part 1)
    for (let j = 0; j < 55; j++) {
      const k = j / 54;
      const fx = 38 - k * k * (8.4 - flex);
      const fy = 84 + bounce - j;
      setPx(fx, fy, 1, 1); setPx(fx + 1, fy, 2, 1);
    }
    const tipX = 38 - (8.4 - flex);
    const tipY = 29 + bounce;
    for (let i = 0; i < 17; i++) {
      const h = Math.max(2, 10 - Math.floor(i * 0.52));
      const wy = Math.round(Math.sin(ph * 3 - i * 0.35) * 1.3);
      for (let dy = 0; dy < h; dy++) {
        setPx(tipX - i, tipY + dy + wy, dy < 2 ? 1 : 2, 2);
      }
    }
    // Exposed rear engine block & bucket seat (part 3)
    for (let y = 82; y <= 99; y++) for (let x = 46; x <= 67; x++) setPx(x, y + bounce, (x + y) % 5 < 2 ? 1 : 2, 3);
    for (let y = 74; y <= 93; y++) {
      for (let x = 67; x <= 86; x++) {
        if (y < 86 && x > 74) continue;
        setPx(x, y + bounce, bd(x, y + bounce, 12.6), 3);
      }
    }
    // Exposed tubular steel roll cage & chassis frame (part 4)
    line(40, 97 + bounce, 120, 97 + bounce, 5, 1, 4);
    line(46, 82 + bounce, 70, 65 + bounce, 4, 1, 4);
    line(70, 65 + bounce, 95, 65 + bounce, 4, 1, 4);
    line(95, 65 + bounce, 112, 86 + bounce, 4, 1, 4);
    line(112, 86 + bounce, 126, 93 + bounce, 4, 1, 4);
    line(70, 65 + bounce, 67, 97 + bounce, 4, 2, 4);
    line(46, 84 + bounce, 95, 65 + bounce, 2, 2, 4);
    line(95, 65 + bounce, 95, 95 + bounce, 4, 2, 4);
    // Nose hood cowling plate & front round spotlight (part 5)
    for (let x = 101; x <= 120; x++) { setPx(x, 88 + bounce, 1, 5); setPx(x, 89 + bounce, 1, 5); setPx(x, 90 + bounce, 2, 5); }
    for (let dy = -3; dy <= 1; dy++) for (let dx = 0; dx <= 4; dx++) setPx(113 + dx, 84 + bounce + dy, 1, 200);
    // Oversized chunky rear sand block tire + smaller nimble front wheel (part 6, 7)
    wheel(48, 101, 21.5, ph, 6);
    wheel(114, 107, 14.8, ph, 7);

    flush();
    return canvas;
  };
})();
return desert_dune_buggy_mono;
},
function(){
const wooden_galleon_ship_mono = (() => {
  // 大航海ガレオン船 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function sail(cx, topY, botY, hw, puff, bob, lid) {
    for (let y = topY; y <= botY; y++) {
      const k = (y - topY) / (botY - topY);
      const swell = Math.sin(k * Math.PI) * (5.5 + puff);
      const xL = Math.round(cx - hw + swell * 0.25);
      const xR = Math.round(cx + hw + swell);
      for (let x = xL; x <= xR; x++) {
        let dens = 1.4;
        if (x < xL + 6 || (k > 0.2 && k < 0.7 && x < cx)) dens = 0.0;
        else if (x > xR - 4 || y === botY) dens = 5.4;
        if (x % 8 === 0 && k > 0.1) dens += 1.4; // subtle stitched sailcloth seam
        setPx(x, y + bob, bd(x, y + bob, dens), lid);
      }
    }
    for (let x = Math.round(cx - hw - 2); x <= Math.round(cx + hw + 2); x++) {
      setPx(x, topY - 2 + bob, 2, lid); setPx(x, topY - 1 + bob, 2, lid);
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.4);
    const puff = Math.sin(ph * 2) * 2.8;
    ink.fill(0); part.fill(0);

    // Three towering timber masts + fluttering pennants (part 1)
    const masts = [[46, 42, 93], [74, 23, 97], [103, 36, 97]];
    for (const [mx, top, bot] of masts) {
      for (let y = top; y <= bot; y++) { setPx(mx, y + bob, 1, 1); setPx(mx + 1, y + bob, 2, 1); setPx(mx + 2, y + bob, 2, 1); }
      for (let i = 0; i < 13; i++) {
        const py = top + 2 + bob + Math.round(Math.sin(ph * 2 - i * 0.4) * 1.2);
        setPx(mx - 1 - i, py, 2, 1); setPx(mx - 1 - i, py + 1, 2, 1);
      }
    }
    // Forward bowsprit spar on right bow (part 1)
    for (let s = 0; s <= 21; s++) {
      setPx(114 + s, 91 - s * 0.5 + bob, 1, 1);
      setPx(114 + s, 92 - s * 0.5 + bob, 2, 1);
      setPx(114 + s, 93 - s * 0.5 + bob, 2, 1);
    }
    // Billowing cream square sails on all 3 masts (part 2..6)
    sail(46, 53, 76, 11.0, puff, bob, 2);
    sail(74, 34, 55, 11.6, puff, bob, 3);
    sail(74, 61, 86, 15.2, puff, bob, 4);
    sail(103, 46, 65, 10.2, puff, bob, 5);
    sail(103, 70, 88, 13.0, puff, bob, 6);

    // Grand wooden galleon hull with high stern castle (left, part 7)
    for (let x = 27; x <= 118; x++) {
      let yTop = 93;
      if (x < 53) yTop = 78;
      else if (x < 61) yTop = 86;
      else if (x > 105) yTop = 93 - (x - 105) * 0.5;
      const yBot = 122 - Math.pow((x - 72) / 48, 2) * 10.5;
      for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
        let dens = 8.4;
        if (y <= Math.round(yTop) + 2) dens = 2.4;
        else if ((y - Math.round(yTop)) % 6 === 0) dens = 15.0;
        else if (y > yBot - 6) dens = 13.8;
        // Bright gleaming gold trim bands along stern & waist
        if ((y >= 86 && y <= 88 && x < 55) || (y >= 97 && y <= 98) || (y >= 103 && y <= 104 && x > 46 && x < 112)) {
          dens = x < 88 ? 0.0 : 3.2;
        }
        setPx(x, y + bob, bd(x, y + bob, dens), 7);
      }
    }
    // Stern castle tiny cabin panes & stern lantern
    for (const wx of [32, 40, 46]) {
      for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) setPx(wx + dx, 90 + bob + dy, 1, 200);
    }
    for (let dy = 0; dy < 5; dy++) for (let dx = 0; dx < 3; dx++) setPx(24 + dx, 78 + bob + dy, 1, 200);
    // Dark cannon gunports aligned along hull side
    for (const gx of [61, 74, 86, 99]) {
      for (let dy = 0; dy < 5; dy++) for (let dx = 0; dx < 5; dx++) setPx(gx + dx, 109 + bob + dy, 2, 200);
    }

    flush();
    return canvas;
  };
})();
return wooden_galleon_ship_mono;
},
function(){
const canal_narrowboat_mono = (() => {
  // 運河のナローボート 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.4);
    const u = t / N;
    ink.fill(0); part.fill(0);

    // Rising cute round white smoke puffs from stove chimney (part 1)
    for (let i = 0; i < 4; i++) {
      const p = (u + i / 4) % 1;
      const sx = 50 + Math.sin(p * Math.PI * 2 + i) * 4.2;
      const sy = 59 - p * 38;
      if (sy > 17) {
        const r = 4.2 + Math.sin(p * Math.PI) * 3.8;
        disc(sx, sy, r, r * 0.85, (dx, dy) => [bd(Math.round(sx + dx), Math.round(sy + dy), dy > 1 ? 2.4 : 0.0), 1]);
      }
    }
    // Slender iron stove chimney pipe (part 2)
    for (let y = 57; y <= 72; y++) for (let dx = -2; dx <= 3; dx++) setPx(50 + dx, y + bob, 2, 2);
    for (let dx = -4; dx <= 4; dx++) { setPx(50 + dx, 57 + bob, 1, 2); setPx(50 + dx, 58 + bob, 1, 2); }
    // Cute rooftop terracotta flowerpots & flowers (part 3)
    for (const fx of [74, 89]) {
      for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 6; dx++) setPx(fx + dx, 68 + bob + dy, bd(fx + dx, 68 + bob + dy, 8.4), 3);
      disc(fx + 3, 66 + bob, 3.2, 2.8, (dx, dy, d) => [d < 0.55 ? 1 : 2, 4]);
    }
    // Narrowboat cabin with curved painted roof & brass coachline (part 5)
    for (let y = 72; y <= 97; y++) {
      for (let x = 34; x <= 107; x++) {
        if (y === 72 && (x === 34 || x === 107)) continue;
        let dens = 8.4;
        if (y <= 76) dens = y <= 73 ? 1.4 : y <= 75 ? 4.6 : 14.2;
        else if (y === 78 || y === 79) dens = 0.0; // brass coachline
        else if (x > 99) dens = 12.6;
        else if (x < 46) dens = 4.6;
        setPx(x, y + bob, bd(x, y + bob, dens), 5);
      }
    }
    // Three brass round portholes (part 6)
    for (const px of [48, 70, 91]) {
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 6.2 && d > 3.8) setPx(px + dx, 88 + bob + dy, 1, 6);
          else if (d <= 3.8) setPx(px + dx, 88 + bob + dy, dx + dy < -0.5 ? 1 : 2, 6);
        }
      }
    }
    // Flat-bottomed British canal boat steel hull with trim stripe (part 7)
    for (let y = 97; y <= 110; y++) {
      const xL = 21 + (y > 103 ? (y - 103) * 3.1 : 0);
      const xR = 133 - (y > 103 ? (y - 103) * 4.2 : 0);
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        setPx(x, y + bob, y <= 99 ? 1 : bd(x, y + bob, 14.8), 7);
      }
    }
    // Rear brass tiller bar & bow railing (part 8)
    for (let i = 0; i <= 5; i++) { setPx(25 + i, 91 + i + bob, 1, 8); setPx(26 + i, 91 + i + bob, 2, 8); }
    for (let x = 107; x <= 126; x++) { setPx(x, 95 + bob, 1, 8); setPx(x, 96 + bob, 2, 8); }
    setPx(127, 93 + bob, 1, 8); setPx(128, 94 + bob, 1, 8);

    flush();
    return canvas;
  };
})();
return canal_narrowboat_mono;
},
function(){
const bush_tundra_plane_mono = (() => {
  // 極地ブッシュプレーン 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function line(x0, y0, x1, y1, thick, col, lid) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      for (let d = 0; d < thick; d++) setPx(x + d, y, d === 0 ? col : 2, lid);
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const hover = Math.round(Math.sin(ph * 2) * 3.4);
    const spin = t % 2;
    ink.fill(0); part.fill(0);

    // Tall yellow vertical tail stabilizer fin (part 1)
    for (let y = 40; y <= 78; y++) {
      const k = (y - 40) / 38;
      const xL = Math.round(27 + (1 - k) * 7.4);
      const xR = Math.round(48 - (1 - k) * 3.2);
      for (let x = xL; x <= xR; x++) {
        const dens = y < 48 ? 11.4 : (x < xL + 6 ? 0.6 : 2.6);
        setPx(x, y + hover, bd(x, y + hover, dens), 1);
      }
    }
    // Horizontal rear tailplane stabilizer (part 2)
    for (let x = 21; x <= 42; x++) { setPx(x, 67 + hover, 1, 2); setPx(x, 68 + hover, 1, 2); setPx(x, 69 + hover, 2, 2); setPx(x, 70 + hover, 2, 2); }
    // Belly cargo pod tucked cleanly under cabin fuselage (part 3)
    for (let y = 84; y <= 95; y++) {
      for (let x = 65; x <= 97; x++) {
        if (y > 92 && (x < 71 || x > 91)) continue;
        setPx(x, y + hover, bd(x, y + hover, y <= 86 ? 2.2 : y >= 94 ? 13.8 : 7.8), 3);
      }
    }
    // Vivid high-wing bush plane fuselage (right-facing, part 4)
    for (let y = 55; y <= 86; y++) {
      for (let x = 34; x <= 120; x++) {
        if (x < 59 && y < 65 + (59 - x) * 0.25) continue;
        if (x > 103 && (y < 61 || y > 82)) continue;
        if (x > 114 && (y < 65 || y > 80)) continue;
        if (y > 82 && x < 50) continue;
        let dens = 2.4;
        if (y < 63 || (y <= 66 && x < 101)) dens = 0.0;
        else if (y > 78) dens = 5.4;
        // Bold red expedition fuselage side stripe
        if (y >= 73 && y <= 76) dens = x > 105 ? 14.5 : 10.6;
        setPx(x, y + hover, bd(x, y + hover, dens), 4);
      }
    }
    // Cockpit panoramic side & front windshield glass (part 5)
    for (let y = 59; y <= 70; y++) {
      for (let x = 76; x <= 101; x++) {
        if (y < 63 && x > 97) continue;
        if (x === 88 || x === 89) setPx(x, y + hover, 2, 5);
        else setPx(x, y + hover, bd(x, y + hover, ((x + y) % 8 < 2) ? 0.0 : 11.4), 5);
      }
    }
    // High wing profile spanning top of cabin (part 6)
    for (let x = 61; x <= 101; x++) {
      setPx(x, 52 + hover, 1, 6); setPx(x, 53 + hover, 1, 6);
      setPx(x, 54 + hover, bd(x, 54 + hover, 3.0), 6); setPx(x, 55 + hover, 2, 6); setPx(x, 56 + hover, 2, 6);
    }
    // Diagonal wing strut & steel landing gear struts (part 7)
    line(86, 57 + hover, 72, 82 + hover, 2, 1, 7);
    line(91, 84 + hover, 97, 103 + hover, 4, 1, 7);
    line(46, 82 + hover, 34, 93 + hover, 2, 1, 7);
    // Oversized fat black balloon tundra bush tire (part 8)
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 14.3) {
          const dens = d < 4.6 ? 0.0 : dy < -4 ? 8.2 : 15.2;
          setPx(97 + dx, 105 + hover + dy, bd(97 + dx, 105 + hover + dy, dens), 8);
        }
      }
    }
    // Tiny rear tailwheel (part 9)
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (Math.hypot(dx, dy) <= 4.4) setPx(32 + dx, 95 + hover + dy, 2, 9);
    }
    // Front nose spinner & rapidly spinning propeller disc (part 10)
    for (let dy = -3; dy <= 3; dy++) for (let dx = 0; dx <= 3; dx++) setPx(121 + dx, 72 + hover + dy, dy < 0 ? 1 : 2, 10);
    for (let dy = -23; dy <= 23; dy++) {
      const show = spin === 0 ? Math.abs(dy) < 23 : (Math.abs(dy) % 4 < 2);
      if (show) {
        setPx(126, 72 + hover + dy, 1, 200);
        setPx(127, 72 + hover + dy, Math.abs(dy) > 15 ? 2 : 1, 200);
      }
    }

    flush();
    return canvas;
  };
})();
return bush_tundra_plane_mono;
}
]);
