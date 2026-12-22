window.pixelBatch("3811-16bit",[
function(){
const ichthyosaurus_16bit = (() => {
  const S = 68;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Dolphin-like silver-blue streamlined marine reptile, dorsal fin, crescent tail, big round eye
  const PAL = [
    [0, 0, 0],
    [18, 22, 40],      // 1: dark outline
    [40, 66, 98],      // 2: silver-blue deep shadow
    [68, 108, 148],    // 3: silver-blue shadow
    [108, 152, 192],   // 4: silver-blue base
    [154, 194, 224],   // 5: silver-blue highlight
    [206, 232, 248],   // 6: glossy wet specular
    [174, 194, 214],   // 7: belly shadow
    [224, 236, 246],   // 8: belly light
    [252, 254, 255],   // 9: pure white belly / eye catchlight
    [244, 198, 72],    // 10: big warm eye ring
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function tube(pts, rFn, colFn) {
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u;
      const cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t);
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const c = colFn(t, dx / Math.max(0.1, r), dy / Math.max(0.1, r));
            if (c) px(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bodyBob = Math.sin(ph) * 2.8;
    const wag = Math.sin(ph - 0.8) * 3.8;
    grid.fill(0);

    const cy = 34 + bodyBob;

    // Far-side flipper peeking behind belly
    tube([[39, cy + 5], [35, cy + 13], [32, cy + 16]], t => 2.5 - t * 1.4, () => 2);

    // Tall sleek curved dorsal fin
    for (let dy = 0; dy <= 10; dy++) {
      const v = dy / 10;
      const w = Math.max(1, Math.round(v * 6.5));
      const xStart = 30 - Math.round((1 - v) * 3.8);
      for (let dx = 0; dx < w; dx++) {
        px(xStart + dx, cy - 15 + dy, dx === 0 ? 5 : (dx === w - 1 ? 2 : 3));
      }
    }

    // Crescent vertical tail fluke wagging briskly!
    const tx = 10, ty = cy + wag * 0.85;
    for (let dy = -12; dy <= 12; dy++) {
      const v = Math.abs(dy) / 12;
      const w = Math.max(1.2, 3.8 * (1 - v * 0.7));
      const shiftX = Math.round(v * -4.2) + Math.round(Math.abs(wag) * 0.25 * (v));
      for (let dx = shiftX; dx <= shiftX + w; dx++) {
        px(tx + dx, ty + dy, dx === shiftX ? 2 : (dy < -2 ? 5 : 4));
      }
    }

    // Sleek dolphin-like streamlined body
    tube([
      [12, cy + wag * 0.7],
      [21, cy + wag * 0.25],
      [33, cy - 0.5],
      [44, cy - 0.2],
      [51, cy + 1.0]
    ], t => {
      if (t < 0.22) return 2.2 + t * 14;
      if (t < 0.65) return 5.2 + Math.sin((t - 0.22) / 0.43 * Math.PI * 0.85) * 4.4;
      return 8.0 - (t - 0.65) * 11.5;
    }, (t, nx, ny) => {
      if (ny > 0.25) return ny > 0.72 ? 7 : (ny > 0.48 ? 8 : 9);
      if (ny < -0.68) return 6;
      if (ny < -0.25) return 5;
      return ny > 0.08 ? 3 : 4;
    });

    // Long slender pointed beak snout!
    tube([[50, cy + 1], [61, cy + 2.8]], t => 3.2 - t * 2.0, (t, nx, ny) => {
      if (ny > 0.35) return 8;
      if (ny < -0.35) return 6;
      return 4;
    });
    for (let x = 51; x <= 60; x++) px(x, cy + 2.8 + (x - 51) * 0.08, 1);

    // Big iconic adorable round marine-reptile eye!
    const ex = 46, ey = cy - 1.5;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = dx * dx + dy * dy;
        if (d <= 8.5) {
          px(ex + dx, ey + dy, d > 4.5 ? 10 : 1);
        }
      }
    }
    px(ex - 1, ey - 1, 9);
    px(ex, ey - 1, 9);
    px(ex - 1, ey, 9);

    // Foreground sweeping pectoral flipper + dark crease
    tube([[37, cy + 4], [31, cy + 13], [27, cy + 17]], t => 3.2 - t * 1.9, (t, nx, ny) => {
      if (ny < -0.3) return 5;
      return ny > 0.3 ? 2 : 4;
    });
    for (let dx = -3; dx <= 2; dx++) px(37 + dx, cy + 3, 1);

    // Small pelvic fin
    tube([[23, cy + 5], [20, cy + 10]], t => 2.1 - t * 1.1, () => 3);

    flush();
    return canvas;
  };
})();
return ichthyosaurus_16bit;
},
function(){
const dunkleosteus_16bit = (() => {
  const S = 68;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Heavy dark-brown armored head/chest plates, sharp bony blade jaws, slender tapering tail
  const PAL = [
    [0, 0, 0],
    [24, 16, 26],      // 1: dark outline
    [48, 30, 24],      // 2: armor deep shadow
    [78, 50, 38],      // 3: armor dark brown
    [112, 74, 52],     // 4: armor base
    [152, 108, 76],    // 5: armor highlight
    [194, 150, 112],   // 6: armor metal sheen
    [54, 62, 72],      // 7: rear body deep slate
    [88, 98, 112],     // 8: rear body base slate
    [134, 146, 162],   // 9: rear body highlight
    [192, 182, 154],   // 10: bony jaw blade shadow
    [232, 224, 198],   // 11: bony jaw blade white-bone
    [255, 250, 236],   // 12: glint / razor edge
    [142, 42, 52],     // 13: dark mouth interior
    [244, 184, 56],    // 14: fierce amber eye
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function tube(pts, rFn, colFn) {
    const steps = 38;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u;
      const cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t);
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const c = colFn(t, dx / Math.max(0.1, r), dy / Math.max(0.1, r), cx + dx, cy + dy);
            if (c) px(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bite = Math.max(0, Math.sin(ph)) * 5.2;
    const tailW = Math.sin(ph - 0.8) * 3.0;
    const bob = Math.sin(ph) * 0.9;
    grid.fill(0);

    const cy = 34 + bob;

    // Slender shark-like tail fin swaying gently
    const tx = 10, ty = cy + tailW;
    for (let dy = -11; dy <= 7; dy++) {
      const v = dy < 0 ? -dy / 11 : dy / 7;
      const w = Math.max(1.2, 4.2 * (1 - v * 0.72));
      const sx = Math.round(v * -4.0);
      for (let dx = sx; dx <= sx + w; dx++) {
        px(tx + dx, ty + dy, dx === sx ? 7 : (dy < -2 ? 9 : 8));
      }
    }

    // Small dorsal fin on unarmored back half
    for (let dy = 0; dy <= 6; dy++) {
      const w = Math.max(1, Math.round((dy / 6) * 6));
      for (let dx = 0; dx < w; dx++) px(23 + dx - (6 - dy) * 0.4, cy - 12 + dy, dx === 0 ? 9 : 8);
    }

    // Unarmored slate-gray rear torso tapering to tail
    tube([
      [11, cy + tailW * 0.85],
      [21, cy + tailW * 0.3],
      [34, cy]
    ], t => 2.2 + t * 7.2, (t, nx, ny) => {
      if (ny < -0.55) return 9;
      if (ny > 0.45) return 7;
      return 8;
    });

    // Armored pectoral fin beneath chest
    tube([[37, cy + 8], [32, cy + 16], [28, cy + 18]], t => 3.2 - t * 1.6, (t, nx, ny) => ny < 0 ? 4 : 2);
    for (let dx = -3; dx <= 3; dx++) px(37 + dx, cy + 7, 1);

    // Gaping dark mouth interior behind razor bony jaw blades!
    if (bite > 0.6) {
      for (let y = cy + 1; y <= cy + 4 + bite; y++) {
        for (let x = 44; x <= 57; x++) {
          px(x, y, 13);
        }
      }
    }

    // Heavy lower armored jaw swinging widely open and shut!
    const jAng = bite * 0.085;
    const jx1 = 59, jy1 = cy + 5 + bite * 1.15;
    tube([[41, cy + 6], [51, cy + 6.5 + bite * 0.55], [jx1, jy1]], t => 4.2 - t * 1.2, (t, nx, ny) => {
      if (ny < -0.55 && t > 0.3) return t > 0.65 ? 12 : 11; // razor lower bone blade!
      if (ny > 0.45) return 2;
      return ny < 0 ? 4 : 3;
    });
    // Lower jagged fang peak!
    px(56, jy1 - 4, 11);
    px(57, jy1 - 5, 12);
    px(58, jy1 - 4, 11);

    // Huge heavy interlocking armored thoracic & cranial skull plates!
    for (let x = 31; x <= 60; x++) {
      const u = (x - 31) / 29;
      const topH = u < 0.72 ? 12.2 : 12.2 - (u - 0.72) * 26;
      const botH = u < 0.42 ? 9.5 : 3.5 - (u - 0.42) * 2;
      for (let dy = -Math.ceil(topH); dy <= Math.ceil(botH); dy++) {
        const y = cy + dy;
        let c = 4;
        // Bold dark suture seams between armor plates!
        const onSeam =
          (x === 41 && dy > -11 && dy < 7) ||
          (x === 48 && dy > -11 && dy < 0) ||
          (Math.abs(dy + 3) < 0.7 && x > 41 && x < 54);
        if (onSeam) c = 1;
        else if (dy < -topH + 2.2) c = 6;
        else if (dy < -4) c = 5;
        else if (dy > botH - 2.5) c = 2;
        else if (dy > 2) c = 3;
        // Rivet-like plate texture dots
        if (!onSeam && (x === 35 || x === 44) && (dy === -7 || dy === 0)) c = 6;
        px(x, y, c);
      }
    }
    // Iconic razor-sharp overhanging upper bone shear fangs!
    for (let x = 50; x <= 60; x++) {
      const fang = x === 58 || x === 59 ? 3.5 : (x === 54 ? 2 : 1);
      for (let k = 0; k <= fang; k++) {
        px(x, cy + 1.5 + k, k === fang ? 12 : 11);
      }
    }
    // Sharp armored edge bevel along gill-plate rear
    for (let dy = -10; dy <= 7; dy++) px(32, cy + dy, dy < 0 ? 6 : 2);
    for (let dy = -10; dy <= 8; dy++) px(31, cy + dy, 1);

    // Armored eye socket + fierce amber eye
    const ex = 51, ey = cy - 4;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        px(ex + dx, ey + dy, Math.abs(dx) + Math.abs(dy) <= 2 ? 14 : 1);
      }
    }
    px(ex + 1, ey, 1);
    px(ex - 1, ey - 1, 12);

    flush();
    return canvas;
  };
})();
return dunkleosteus_16bit;
},
function(){
const oarfish_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Glossy silver ribbon body + blazing crimson dorsal fin crest running full length!
  const PAL = [
    [0, 0, 0],
    [20, 20, 36],      // 1: dark outline
    [82, 98, 126],     // 2: silver deep shadow
    [130, 148, 178],   // 3: silver shadow
    [182, 198, 222],   // 4: silver base
    [224, 236, 248],   // 5: silver highlight
    [252, 254, 255],   // 6: mirror white specular / glint
    [122, 18, 28],     // 7: crest deep crimson
    [186, 28, 38],     // 8: crest crimson shadow
    [238, 48, 52],     // 9: crest vivid blazing red
    [255, 108, 78],    // 10: crest bright highlight
    [255, 176, 128],   // 11: crest tip glow
    [98, 120, 150],    // 12: dark silver side stripes
    [248, 204, 72],    // 13: gold eye iris
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    grid.fill(0);

    // Build graceful undulating S-curve ribbon from tail (left) to head (right)
    const spine = [];
    for (let i = 0; i <= 48; i++) {
      const u = i / 48;
      const x = 6 + u * 56;
      const env = 0.35 + 0.65 * (1 - u * 0.6);
      const y = 37 + Math.sin(u * Math.PI * 2.4 - ph) * 10.5 * env;
      spine.push([x, y, u]);
    }

    // Blazing crimson dorsal fin ridge waving along the entire S-body!
    for (let i = 0; i < spine.length - 1; i++) {
      const [x, y, u] = spine[i];
      const h = Math.round(4.5 + Math.sin(u * Math.PI * 0.9) * 3.5);
      const ray = i % 2 === 0;
      for (let k = 1; k <= h; k++) {
        const v = k / h;
        let c = 9;
        if (v > 0.8) c = 11;
        else if (v > 0.55) c = ray ? 10 : 9;
        else if (v > 0.25) c = ray ? 9 : 8;
        else c = 7;
        px(x, y - 3 - k, c);
      }
    }

    // Two long wispy red oar-like pelvic filaments streaming under the chin!
    const [hx, hy] = spine[spine.length - 1];
    for (const dxOff of [0, -3]) {
      for (let k = 0; k <= 14; k++) {
        const u = k / 14;
        const fx = hx - 3 + dxOff - u * 10 + Math.sin(ph - u * 3.2) * 2.4 * u;
        const fy = hy + 5 + u * 12;
        px(fx, fy, k > 11 ? 10 : (k % 2 ? 9 : 8));
        if (k > 11) {
          px(fx + 1, fy, 11);
          px(fx, fy + 1, 9);
        }
      }
    }

    // Glossy metallic silver ribbon body with shimmering blue-silver bars!
    for (let i = 0; i < spine.length; i++) {
      const [x, y, u] = spine[i];
      const halfH = Math.max(1.2, 1.5 + Math.pow(u, 0.55) * 4.4);
      const stripe = (i % 5 === 0 || i % 5 === 1) && u > 0.15 && u < 0.88;
      for (let dy = -Math.ceil(halfH); dy <= Math.ceil(halfH); dy++) {
        const v = dy / halfH;
        let c = 4;
        if (v < -0.58) c = 6;
        else if (v < -0.15) c = 5;
        else if (v > 0.62) c = 2;
        else if (v > 0.25) c = 3;
        if (stripe && Math.abs(v) < 0.55 && (i + dy) % 2 === 0) c = 12;
        px(x, y + dy, c);
      }
    }

    // Dramatic blazing fiery royal crown plumes sweeping upward from head!
    for (let k = 0; k < 5; k++) {
      const spread = (k - 2) * 0.26;
      const sway = Math.sin(ph - k * 0.35) * 2.8;
      const len = 13 + (k === 2 ? 5 : (Math.abs(k - 2) === 1 ? 3 : 0));
      for (let s = 0; s <= len; s++) {
        const u = s / len;
        const cx = hx - 2 + u * (spread * 12 - 7) + sway * u * u;
        const cy = hy - 5 - u * len * 0.92;
        px(cx, cy, u > 0.72 ? 11 : (u > 0.35 ? 10 : 9));
        if (u > 0.78) px(cx + 1, cy, 9);
      }
    }

    // Sculpted silvery regal head with large bright gold eye & small pouted mouth
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -4; dx <= 5; dx++) {
        const nx = dx / 5, ny = dy / 5.2;
        if (nx * nx + ny * ny <= 1) {
          let c = 4;
          if (ny < -0.45) c = 6;
          else if (ny < 0) c = 5;
          else if (ny > 0.45) c = 2;
          else if (nx > 0.45 && ny > 0.05) c = 3;
          px(hx + dx, hy + dy, c);
        }
      }
    }
    // Small upturned regal jaw
    px(hx + 5, hy + 2, 1);
    px(hx + 4, hy + 3, 2);
    // Bright gold eye
    px(hx + 1, hy - 1, 13);
    px(hx + 2, hy - 1, 13);
    px(hx + 1, hy, 13);
    px(hx + 2, hy, 1);
    px(hx + 1, hy - 1, 6);

    flush();
    return canvas;
  };
})();
return oarfish_16bit;
},
function(){
const vampiresquid_16bit = (() => {
  const S = 68;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Deep crimson-purple umbrella web of 8 arms, glowing blue eyes, flapping ear fins, blinking blue photophores!
  const PAL = [
    [0, 0, 0],
    [22, 12, 28],      // 1: dark outline
    [54, 18, 42],      // 2: deep plum-crimson shadow
    [88, 28, 56],      // 3: crimson-purple shadow
    [126, 42, 74],     // 4: rich velvet maroon base
    [168, 66, 98],     // 5: highlight maroon-rose
    [212, 108, 136],   // 6: glossy rim highlight
    [32, 86, 178],     // 7: deep glowing blue
    [68, 168, 248],    // 8: bright bioluminescent blue
    [168, 232, 255],   // 9: cyan-white glow
    [255, 255, 255],   // 10: pure white catchlight
    [72, 24, 48],      // 11: inner umbrella dark web
    [104, 34, 62],     // 12: inner web rib
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function ell(cx, cy, rx, ry, colFn) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const c = colFn(nx, ny);
          if (c) px(cx + dx, cy + dy, c);
        }
      }
    }
  }

  function tube(pts, rFn, colFn) {
    const steps = 26;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u;
      const cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t);
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const c = colFn(t, dx / Math.max(0.1, r), dy / Math.max(0.1, r));
            if (c) px(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph * 2);
    const pulse = Math.sin(ph) * 1.8;
    const bob = Math.sin(ph) * 1.6;
    grid.fill(0);

    const cx = 34, cy = 28 + bob;

    // Cute flapping ear-fins on upper sides of mantle dome!
    for (const side of [-1, 1]) {
      const ex = cx + side * 12;
      const ey = cy - 9 - flap * 3.8;
      tube([[cx + side * 7, cy - 8], [ex + side * 7, ey]], u => 2.2 + Math.sin(u * Math.PI) * 2.6, (u, nx, ny) => {
        if (u > 0.72) return 6;
        return ny < 0 ? 5 : 3;
      });
    }

    // Flaring scalloped velvet umbrella web membrane connecting 8 arms!
    for (let y = cy + 3; y <= cy + 26; y++) {
      const v = (y - (cy + 3)) / 23;
      const halfW = 10 + v * 15.5 + pulse * v;
      for (let x = cx - Math.ceil(halfW); x <= cx + Math.ceil(halfW); x++) {
        const u = (x - cx) / halfW;
        // Scalloped hem between arms at bottom
        const hem = 26 + Math.sin((u + 1) * Math.PI * 3.5) * 2.6;
        if (y - (cy + 3) > hem) continue;
        // Dark ribbed arms radiating down
        const ribDist = Math.abs(Math.sin((u + 1) * Math.PI * 3.5));
        let c = 4;
        if (ribDist > 0.9) c = u < 0 ? 5 : 3;
        else if (v > 0.68) c = 11; // deep shadowed web lining
        else if (u < -0.4) c = 5;
        else if (u > 0.45) c = 2;
        else c = 3;
        // Subtle glowing outer edge of umbrella
        if (v > 0.85 && Math.abs(ribDist - 0.5) < 0.2) c = 2;
        px(x, y, c);
      }
    }

    // Eight fleshy curved arms framing the umbrella rim!
    for (let k = 0; k < 8; k++) {
      const u = (k / 7) * 2 - 1; // -1 .. +1
      const ax0 = cx + u * 9;
      const ax1 = cx + u * (24 + pulse);
      const ay1 = cy + 26 + (1 - Math.abs(u)) * 3;
      tube([[ax0, cy + 4], [cx + u * 17, cy + 16], [ax1, ay1]], r => 2.1 - r * 1.1, (r, nx, ny) => {
        if (ny < 0 && u <= 0.1) return 6;
        return r > 0.7 ? 2 : (u > 0.3 ? 3 : 5);
      });
      // Softly blinking blue bioluminescent photophore dots near each arm tip!
      const glowWave = Math.sin(ph * 2 + k * 0.9);
      const glowC = glowWave > 0.45 ? 10 : (glowWave > -0.1 ? 9 : (glowWave > -0.6 ? 8 : 7));
      px(ax1, ay1 - 1, glowC);
      if (glowWave > 0.25) px(ax1 - (u < 0 ? 1 : -1), ay1 - 1, 8);
    }

    // Round plump crimson-violet mantle head!
    ell(cx, cy - 5, 11.5, 12.2, (nx, ny) => {
      const l = -nx * 0.32 - ny * 0.72;
      if (l > 0.65) return 6;
      if (l > 0.25) return 5;
      if (l > -0.22) return 4;
      return l > -0.58 ? 3 : 2;
    });

    // Two softly glowing blue photophores on top of mantle too
    const topGlow = Math.sin(ph * 2 + 1.2) > 0.1 ? 9 : 8;
    px(cx - 5, cy - 13, topGlow);
    px(cx + 5, cy - 13, topGlow);

    // Huge mesmerizing glowing bright-BLUE Vampire Squid eyes!
    for (const side of [-1, 1]) {
      const ex = cx + side * 5.2;
      const ey = cy - 1.5;
      ell(ex, ey, 3.6, 3.4, (nx, ny) => {
        const d = Math.hypot(nx, ny);
        if (d > 0.85) return 1;
        if (d > 0.55) return 7;
        return 8;
      });
      px(ex - 1, ey - 1, 10);
      px(ex, ey - 1, 9);
      px(ex + (side > 0 ? 0 : 0), ey + 1, 7);
    }

    flush();
    return canvas;
  };
})();
return vampiresquid_16bit;
},
function(){
const giant_isopod_16bit = (() => {
  const S = 70;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Pale gray-white layered armored plates, big black compound eyes, 2 long swaying antennae, tiny walking legs
  const PAL = [
    [0, 0, 0],
    [24, 22, 34],      // 1: dark outline
    [82, 84, 96],      // 2: armor deep crease shadow
    [122, 126, 138],   // 3: armor shadow
    [168, 172, 184],   // 4: armor pale gray base
    [210, 214, 224],   // 5: armor highlight
    [242, 244, 250],   // 6: armor rim light
    [255, 255, 255],   // 7: pure white glint
    [138, 124, 118],   // 8: leg shadow warm gray
    [186, 172, 162],   // 9: leg base
    [32, 30, 42],      // 10: dark compound eye
    [104, 116, 136],   // 11: eye gleam
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function ell(cx, cy, rx, ry, colFn) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const c = colFn(nx, ny);
          if (c) px(cx + dx, cy + dy, c);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.8;
    grid.fill(0);

    const cx = 30, cy = 36;

    // Two pairs of long slender curved antennae sweeping forward-right
    for (const [yo, len, phaseOff] of [[-2, 18, 0], [3, 15, 0.8]]) {
      const w = Math.sin(ph + phaseOff) * 2.8;
      for (let i = 0; i <= len; i++) {
        const u = i / len;
        const ax = 48 + u * len;
        const ay = cy + 2 + yo + Math.sin(u * 2.2) * 3.5 + w * u;
        px(ax, ay, u > 0.6 ? 5 : 4);
        if (i < 5) px(ax, ay + 1, 3);
      }
    }
    // Second short curved lower pair of feelers
    for (let i = 0; i <= 9; i++) {
      const u = i / 9;
      px(48 + u * 9, cy + 7 + u * 5 + Math.sin(ph - 0.5) * u * 1.4, 9);
    }

    // Seven armored curved underside walking legs moving gently!
    for (let k = 0; k < 7; k++) {
      const lx = 14 + k * 4.8;
      const step = Math.sin(ph * 2 - k * 1.0) * 1.4;
      const ly = cy + 9;
      for (let s = 0; s < 6; s++) {
        px(lx + s * 0.4 + step * (s / 5), ly + s, s < 3 ? 8 : 9);
        px(lx + 1 + s * 0.4 + step * (s / 5), ly + s, 8);
      }
      px(lx + 3 + step, ly + 6, 9);
    }

    // Layered overlapping domed gray-white chitin armor plates (tail fan -> 7 segments -> rounded head)!
    // Rounded tail pleotelson shield
    ell(13, cy + 1, 7.5, 9.5, (nx, ny) => {
      if (ny < -0.5) return 6;
      if (ny < 0) return 5;
      return ny > 0.5 ? 2 : 3;
    });
    // Tiny rear spines
    px(6, cy + 3, 4);
    px(7, cy + 5, 3);

    // 7 distinct interlocking arched armor plates from back to head
    for (let i = 0; i < 7; i++) {
      const u = i / 6;
      const px0 = 17 + u * 23;
      const w = 5.4;
      const h = 11.5 + Math.sin(u * Math.PI) * 3.8;
      const yMid = cy + 1 - Math.sin(u * Math.PI) * 1.8;
      for (let dy = -Math.ceil(h); dy <= Math.ceil(h * 0.72); dy++) {
        const v = dy / h;
        // Arched plate silhouette tapering back at lower edge
        const backCurve = -Math.abs(v) * 2.2;
        for (let dx = -2; dx <= 3; dx++) {
          let c = 4;
          if (dx === -2) c = v < -0.45 ? 2 : 1; // crisp plate seam with smooth arched crest!
          else if (dx === -1) c = 2;
          else if (v < -0.62) c = 6;
          else if (v < -0.22) c = 5;
          else if (v > 0.45) c = 2;
          else if (v > 0.15) c = 3;
          if (dx === 3 && v < -0.25 && v > -0.82) c = 7; // glossy edge catchlight!
          px(px0 + dx + backCurve, yMid + dy, c);
        }
      }
      // Flared skirt side lip of each armor segment
      px(px0 - 1, yMid + Math.ceil(h * 0.72), 3);
      px(px0, yMid + Math.ceil(h * 0.72), 5);
    }

    // Domed rounded cephalon (head shield) facing oblique right-front!
    ell(43, cy + 2, 7.2, 8.8, (nx, ny) => {
      if (ny < -0.58) return 6;
      if (ny < -0.15) return 5;
      if (ny > 0.55) return 2;
      return ny > 0.2 ? 3 : 4;
    });
    // Crisp dark plate overlap behind head
    for (let dy = -7; dy <= 7; dy++) px(36, cy + 2 + dy, 1);

    // Big iconic triangular BLACK compound eye on side of head!
    ell(46, cy + 2, 3.0, 2.5, (nx, ny) => (nx < -0.2 && ny < -0.2) ? 11 : 10);
    px(45, cy + 1, 7);
    // Cute frown/armor visor line on front of head
    for (let dy = -2; dy <= 2; dy++) px(49, cy + 4 + dy * 0.3, 2);

    flush();
    return canvas;
  };
})();
return giant_isopod_16bit;
},
function(){
const goblin_shark_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Pale pinkish goblin shark, long flat pointed snout, extendable jaw with sharp white needle teeth!
  const PAL = [
    [0, 0, 0],
    [32, 18, 30],      // 1: dark outline
    [136, 78, 86],     // 2: pink deep shadow
    [184, 114, 122],   // 3: pink shadow
    [224, 152, 158],   // 4: pale rose-pink base
    [244, 186, 188],   // 5: pink highlight
    [255, 222, 222],   // 6: wet specular sheen
    [154, 48, 66],     // 7: mouth inner crimson
    [255, 252, 248],   // 8: razor teeth / eye glint
    [192, 198, 210],   // 9: fin cool tip tint
    [232, 212, 214],   // 10: belly pale cream-pink
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function tube(pts, rFn, colFn) {
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u;
      const cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t);
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const c = colFn(t, dx / Math.max(0.1, r), dy / Math.max(0.1, r));
            if (c) px(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wag = Math.sin(ph) * 2.8;
    // Iconic extendable goblin-shark jaw lunges smoothly forward and snaps back!
    const thrust = Math.pow(Math.max(0, Math.sin(ph - 0.5)), 1.6) * 5.2;
    const bob = Math.sin(ph) * 1.1;
    grid.fill(0);

    const cy = 36 + bob;

    // Long asymmetric upper-lobe goblin shark caudal fin!
    const tx = 14, ty = cy + wag;
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      const fx = tx - u * 9;
      const fy = ty - u * 8;
      const w = 3.2 * (1 - u * 0.65);
      for (let dy = -Math.ceil(w); dy <= Math.ceil(w); dy++) {
        px(fx, fy + dy, u > 0.72 ? 9 : (dy < 0 ? 5 : 3));
      }
    }
    // Small lower notch fin
    for (let k = 0; k <= 5; k++) px(tx - k * 0.4, ty + 2 + k, 3);

    // Low rounded dorsal fins (2 distinctive small ones)
    for (const [dx0, w0, h0] of [[31, 6, 4.5], [20, 4.5, 3.2]]) {
      for (let dy = 0; dy <= h0; dy++) {
        const w = Math.max(1, Math.round((dy / h0) * w0));
        for (let dx = 0; dx < w; dx++) px(dx0 + dx - (h0 - dy) * 0.4, cy - 8 - h0 + dy, dx === 0 ? 5 : 3);
      }
    }

    // Soft pale-pink body
    tube([
      [14, cy + wag * 0.75],
      [25, cy + wag * 0.2],
      [37, cy - 0.5],
      [48, cy - 0.5]
    ], u => {
      if (u < 0.25) return 2.2 + u * 11;
      if (u < 0.7) return 4.9 + Math.sin((u - 0.25) / 0.45 * Math.PI * 0.85) * 3.1;
      return 7.4 - (u - 0.7) * 5.2;
    }, (u, nx, ny) => {
      if (ny > 0.42) return ny > 0.78 ? 3 : 10;
      if (ny < -0.62) return 6;
      if (ny < -0.2) return 5;
      return ny > 0.12 ? 3 : 4;
    });

    // Subtle 5 gill slits along side of pink body
    for (let g = 0; g < 5; g++) {
      for (let dy = -2; dy <= 2; dy++) px(41 - g * 1.6, cy + dy + 1, 2);
    }

    // Broad low pectoral & pelvic fins
    tube([[39, cy + 5], [34, cy + 12], [30, cy + 14]], u => 2.8 - u * 1.5, (u, nx, ny) => ny < 0 ? 5 : 2);
    tube([[26, cy + 5], [23, cy + 10]], u => 2.1 - u * 1.1, () => 3);

    // Long flat blade-like pointed rostrum (snout) jutting way out right!
    tube([[47, cy - 3.5], [58, cy - 3.5], [67, cy - 2.2]], u => 3.2 - u * 2.1, (u, nx, ny) => {
      if (ny < -0.45) return 6;
      if (ny < 0.05) return 5;
      return ny > 0.45 ? 2 : 4;
    });

    // Extending menacing crimson-lined goblin jaw & needle teeth underneath snout!
    const jx = 49 + thrust, jy = cy + 3.2;
    // Soft stretched throat skin connecting jaw to skull when extended
    if (thrust > 0.6) {
      for (let x = 47; x <= jx + 2; x++) {
        for (let y = cy - 1; y <= jy + 2; y++) {
          px(x, y, y < cy + 1 ? 7 : 2);
        }
      }
    }
    // Upper protruding tooth arch
    tube([[47 + thrust * 0.7, cy + 0.5], [jx + 7.5, cy + 1.4]], u => 2.0 - u * 0.8, (u, nx, ny) => ny < 0 ? 4 : 7);
    for (let k = 0; k < 4; k++) {
      px(jx + 1 + k * 2, cy + 2.2 + (k % 2 ? 0.5 : 1), 8);
    }
    // Lower protruding jaw arch
    tube([[47 + thrust * 0.6, jy + 1.5], [jx + 6.8, jy + 2.4]], u => 1.8 - u * 0.7, (u, nx, ny) => ny > 0.3 ? 3 : 4);
    for (let k = 0; k < 4; k++) {
      px(jx + 1 + k * 1.8, jy + 0.3, 8);
    }

    // Tiny eerie dark bead eye on upper side of head
    px(49, cy - 2.5, 1);
    px(50, cy - 2.5, 1);
    px(49, cy - 2.5, 8);

    flush();
    return canvas;
  };
})();
return goblin_shark_16bit;
},
function(){
const barreleye_fish_16bit = (() => {
  const S = 68;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Dark brown deep-sea body, transparent glass dome head housing glowing bright-GREEN upward-facing barrel eyes!
  const PAL = [
    [0, 0, 0],
    [20, 14, 24],      // 1: dark outline
    [42, 32, 34],      // 2: body deep brown-black
    [66, 50, 48],      // 3: body dark brown shadow
    [94, 72, 66],      // 4: body brown base
    [134, 108, 96],    // 5: body warm highlight
    [32, 68, 86],      // 6: glass dome dark tint
    [72, 134, 158],    // 7: glass dome inner blue-teal
    [134, 206, 224],   // 8: glass dome rim reflection
    [226, 250, 255],   // 9: glass sharp specular glint
    [36, 132, 64],     // 10: eye barrel dark green
    [64, 206, 92],     // 11: glowing green lens base
    [146, 255, 132],   // 12: bright glowing green top lens
    [232, 255, 224],   // 13: neon green glint
    [82, 74, 86],      // 14: translucent fin shadow
    [138, 132, 146],   // 15: translucent fin base
    [194, 192, 208],   // 16: fin highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function ell(cx, cy, rx, ry, colFn) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const c = colFn(nx, ny);
          if (c) px(cx + dx, cy + dy, c);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.0;
    const eyeTilt = Math.sin(ph) * 1.4;
    const finWave = Math.sin(ph * 2) * 2.4;
    grid.fill(0);

    const cy = 36 + bob;

    // Translucent broad deep-sea tail fin gently swaying
    const tx = 13;
    for (let dy = -11; dy <= 11; dy++) {
      const v = Math.abs(dy) / 11;
      const w = 4 + v * 3;
      const sx = Math.round(finWave * 0.4 * v);
      for (let dx = -w; dx <= 0; dx++) {
        px(tx + dx + sx, cy + dy, (Math.abs(dy) % 3 === 0) ? 16 : (dx < -w + 2 ? 15 : 14));
      }
    }
    // Translucent dorsal & anal rear fins
    for (let dx = 0; dx <= 8; dx++) {
      const h = Math.round(5 - dx * 0.35);
      for (let dy = 0; dy < h; dy++) {
        px(16 + dx, cy - 10 - dy, dx % 2 ? 15 : 14);
        px(16 + dx, cy + 10 + dy, dx % 2 ? 15 : 14);
      }
    }

    // Thick dark chocolate-brown cylindrical fish body (rear & lower belly)
    ell(33, cy + 1, 21.5, 11.2, (nx, ny) => {
      if (nx > 0.25 && ny < 0.08) return 0; // cut out top front for glass dome!
      const l = -nx * 0.2 - ny * 0.72;
      if (l > 0.52) return 5;
      if (l > 0.1) return 4;
      return l > -0.35 ? 3 : 2;
    });
    // Subtle dark scale pattern along brown body
    for (let y = cy - 7; y <= cy + 9; y += 3) {
      for (let x = 16; x <= 37; x += 4) {
        if ((x - 33) * (x - 33) / 420 + (y - cy - 1) * (y - cy - 1) / 110 < 0.78) {
          px(x, y, 2);
        }
      }
    }

    // Transparent blue-tinted GLASS DOME covering upper front half of head!
    const dxC = 45, dyC = cy - 4;
    ell(dxC, dyC, 12.2, 10.6, (nx, ny) => {
      const d = Math.hypot(nx, ny);
      if (d > 0.88) return 8; // crisp glowing rim
      if (ny > 0.55) return 6;
      return d > 0.58 ? 7 : 6;
    });

    // Two glowing emerald-GREEN barrel eyes suspended INSIDE the glass dome looking UP!
    for (const [exOff, eyOff, scale] of [[-3.8, 1.0, 0.88], [3.6, 1.4, 0.82]]) {
      const ex = dxC + exOff + eyeTilt * 0.7;
      const ey = dyC + eyOff;
      // Dark outline seam between twin barrels
      for (let k = 0; k <= 5; k++) {
        const w = (3.0 - k * 0.1) * scale;
        for (let ox = -Math.ceil(w); ox <= Math.ceil(w); ox++) {
          px(ex + ox, ey + 4 - k, k > 3 ? 11 : 10);
        }
        px(ex - Math.ceil(w) - 1, ey + 4 - k, 6);
      }
      // Bright glowing neon-green convex upward lens!
      ell(ex, ey - 1.2, 3.2 * scale, 2.0 * scale, (nx, ny) => {
        if (ny < -0.35 && Math.abs(nx) < 0.6) return 13;
        return ny < 0.25 ? 12 : 11;
      });
    }

    // Crisp white specular curved glass dome highlights ON TOP of the eyes!
    px(dxC - 7, dyC - 5, 9);
    px(dxC - 6, dyC - 6, 9);
    px(dxC - 5, dyC - 7, 9);
    px(dxC - 4, dyC - 7, 8);
    px(dxC + 8, dyC - 5, 8);
    px(dxC + 9, dyC - 3, 9);

    // Subtle snout nostrils (which look like fake eyes!) & tiny frown mouth
    px(55, cy + 3, 1);
    px(56, cy + 3, 2);
    for (let x = 52; x <= 57; x++) px(x, cy + 6.2, 1);

    // Broad delicate flapping translucent pectoral fin!
    const fx = 33, fy = cy + 6;
    for (let dx = -12; dx <= 0; dx++) {
      const u = -dx / 12;
      const spread = 3 + u * 6.5;
      const yShift = finWave * u;
      for (let dy = -1; dy <= spread; dy++) {
        px(fx + dx, fy + dy + yShift, (dy === Math.floor(spread) || dx === -12) ? 16 : (Math.abs(dy) % 2 === 0 ? 15 : 14));
      }
    }

    flush();
    return canvas;
  };
})();
return barreleye_fish_16bit;
},
function(){
const blobfish_16bit = (() => {
  const S = 68;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Soft squishy pale-pink gelatinous body, huge droopy bulbous nose, grumpy frown mouth, tiny jiggly fins!
  const PAL = [
    [0, 0, 0],
    [36, 20, 32],      // 1: dark outline
    [152, 92, 102],    // 2: pink deep shadow
    [194, 128, 136],   // 3: pink shadow
    [228, 166, 172],   // 4: pale soft pink base
    [246, 202, 206],   // 5: soft jelly highlight
    [255, 234, 234],   // 6: glossy wet gelatin glint
    [255, 252, 252],   // 7: pure specular catchlight
    [122, 68, 82],     // 8: mouth shadow crease
    [214, 146, 154],   // 9: soft belly wrinkle
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function ell(cx, cy, rx, ry, colFn) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const c = colFn(nx, ny);
          if (c) px(cx + dx, cy + dy, c);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    // Cute gelatinous jiggle! Squish cheeks/body slightly out-of-phase
    const jiggleX = Math.sin(ph) * 1.4;
    const jiggleY = -Math.sin(ph) * 1.2;
    const finFlap = Math.sin(ph * 2) * 2.5;
    grid.fill(0);

    const cx = 35, cy = 36 + jiggleY * 0.6;

    // Small rear tadpole-like gelatinous tail peeking slightly on left-back
    for (let x = 6; x <= 20; x++) {
      const u = (x - 6) / 14;
      const h = 4.5 + u * 6.5;
      const yShift = Math.sin(ph - u * 1.5) * 1.4;
      for (let dy = -Math.ceil(h); dy <= Math.ceil(h); dy++) {
        px(x, cy + 4 + dy + yShift, dy < -h * 0.45 ? 5 : (dy > h * 0.45 ? 2 : 4));
      }
    }

    // Tiny jiggly side pectoral fins
    ell(cx - 17, cy + 9 - finFlap * 0.5, 5.2, 3.2, (nx, ny) => ny < -0.2 ? 5 : 3);
    ell(cx + 15, cy + 8 + finFlap * 0.5, 4.4, 2.8, (nx, ny) => ny < -0.2 ? 4 : 2);

    // Soft squishy dome head + floppy melty cheeks!
    ell(cx, cy - 3, 18.5 + jiggleX, 16.5 + jiggleY, (nx, ny) => {
      const l = -nx * 0.25 - ny * 0.72;
      if (l > 0.68) return 6;
      if (l > 0.25) return 5;
      if (l > -0.22) return 4;
      return l > -0.58 ? 3 : 2;
    });
    // Floppy melting jowls spreading wide at bottom!
    ell(cx - 11, cy + 9 + jiggleY * 0.4, 10.5 + jiggleX * 0.5, 8.8 - jiggleY * 0.3, (nx, ny) => {
      return ny > 0.45 ? 2 : (nx < -0.3 ? 5 : (ny < -0.3 ? 4 : 3));
    });
    ell(cx + 9, cy + 9 + jiggleY * 0.4, 10.2 + jiggleX * 0.5, 8.6 - jiggleY * 0.3, (nx, ny) => {
      return ny > 0.45 ? 2 : (nx < -0.1 ? 4 : 3);
    });
    // Fill central belly belly-fold
    ell(cx, cy + 9, 13, 8.5, (nx, ny) => ny > 0.55 ? 2 : (ny < -0.3 ? 5 : 4));

    // Iconic wide downturned grumpy FROWN mouth!
    for (let dx = -14; dx <= 12; dx++) {
      const u = dx / 13;
      const my = cy + 6.5 + u * u * 5.2 + jiggleY * 0.4;
      px(cx + dx, my, 1);
      px(cx + dx, my + 1, 8);
      if (Math.abs(u) > 0.6) px(cx + dx, my + 2, 2);
    }

    // Soft huge droopy bulbous jelly nose resting over the center of the frown!
    ell(cx + 2, cy + 3.5 + jiggleY * 0.8, 6.2, 5.4, (nx, ny) => {
      const l = -nx * 0.35 - ny * 0.7;
      if (l > 0.65) return 7;
      if (l > 0.3) return 6;
      if (l > -0.15) return 5;
      return l > -0.5 ? 4 : 3;
    });
    // Soft crease around bottom of bulbous nose
    for (let a = 0.25; a <= Math.PI - 0.25; a += 0.2) {
      px(cx + 2 + Math.cos(a) * 6.2, cy + 3.5 + jiggleY * 0.8 + Math.sin(a) * 5.4, 2);
    }

    // Tiny adorable blank dark bead eyes flanking the giant nose!
    for (const ex of [cx - 7, cx + 10]) {
      const ey = cy - 2.5 + jiggleY * 0.4;
      px(ex, ey, 1);
      px(ex + 1, ey, 1);
      px(ex, ey + 1, 1);
      px(ex + 1, ey + 1, 1);
      px(ex, ey, 7);
    }

    // Wet shiny gelatin specular blobs on forehead
    px(cx - 8, cy - 12, 7);
    px(cx - 7, cy - 12, 6);
    px(cx - 9, cy - 11, 6);

    flush();
    return canvas;
  };
})();
return blobfish_16bit;
},
function(){
const leafy_seadragon_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Yellow-green & golden-brown slender dragon body draped in gorgeous swaying kelp-like leafy fronds!
  const PAL = [
    [0, 0, 0],
    [24, 22, 24],      // 1: dark outline
    [68, 86, 30],      // 2: leaf deep olive shadow
    [108, 134, 42],    // 3: leaf green shadow
    [156, 184, 62],    // 4: vivid yellow-green leaf base
    [206, 224, 98],    // 5: bright sunlit chartreuse leaf
    [242, 248, 164],   // 6: sunlit tip rim
    [106, 68, 28],     // 7: golden-brown deep shadow
    [156, 106, 42],    // 8: golden-brown base
    [208, 154, 66],    // 9: warm amber gold highlight
    [244, 206, 114],   // 10: bright gold rim
    [255, 250, 226],   // 11: eye glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function tube(pts, rFn, colFn) {
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u;
      const cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t);
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const c = colFn(t, dx / Math.max(0.1, r), dy / Math.max(0.1, r));
            if (c) px(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  function drawLeaf(bx, by, ang, len, sway, warm) {
    const ex = bx + Math.cos(ang) * len + sway;
    const ey = by + Math.sin(ang) * len;
    // Slender twig stalk
    tube([[bx, by], [bx + Math.cos(ang) * len * 0.45 + sway * 0.4, by + Math.sin(ang) * len * 0.45]], () => 0.7, () => 2);
    // Wavy kelp-leaf blade along outer portion
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const lx = bx + (ex - bx) * (0.28 + u * 0.72);
      const ly = by + (ey - by) * (0.28 + u * 0.72);
      const w = Math.sin(u * Math.PI) * 3.1 * (0.8 + 0.35 * Math.sin(u * 12));
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      for (let s = -w; s <= w; s += 0.7) {
        const c = warm
          ? (u > 0.7 ? 10 : (s < 0 ? 9 : 8))
          : (u > 0.78 ? 6 : (s < -0.5 ? 5 : (s > 1 ? 2 : 4)));
        px(lx + nx * s, ly + ny * s, c);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.5;
    grid.fill(0);

    const cy = 36 + bob;

    // Lush drifting seaweed-like leafy appendages blooming from body back & belly!
    const leafDefs = [
      [15, cy - 3, -2.1, 14, 0.2, false],
      [21, cy - 4, -1.7, 17, 0.8, true],
      [28, cy - 5, -1.45, 19, 1.4, false],
      [35, cy - 4, -1.2, 16, 2.0, false],
      [43, cy - 6, -1.35, 13, 2.5, true],
      [20, cy + 4, 2.0, 14, 0.5, false],
      [27, cy + 5, 1.7, 18, 1.2, true],
      [35, cy + 5, 1.5, 19, 1.8, false],
      [41, cy + 4, 1.2, 14, 2.4, false],
      [48, cy + 1, 0.9, 9, 2.9, true],
      [11, cy - 1, -2.7, 10, -0.3, false],
    ];
    for (const [lx, ly, ang, len, pOff, warm] of leafDefs) {
      drawLeaf(lx, ly, ang, len, Math.sin(ph + pOff) * 3.0, warm);
    }

    // Slender S-arched armored golden-brown & chartreuse seadragon spine body!
    const bodyPts = [
      [10, cy + 3],
      [19, cy - 1],
      [29, cy - 3],
      [38, cy + 1],
      [46, cy - 4],
      [51, cy - 8]
    ];
    tube(bodyPts, u => {
      if (u < 0.35) return 1.5 + u * 4.5;
      if (u < 0.65) return 3.8 + Math.sin((u - 0.35) / 0.3 * Math.PI) * 1.4;
      return 3.6 - (u - 0.65) * 3.2;
    }, (u, nx, ny) => {
      // Alternating golden-brown & green ringed plating segments
      const ring = Math.floor(u * 14) % 2 === 0;
      if (ny < -0.45) return ring ? 10 : 5;
      if (ny > 0.45) return ring ? 7 : 2;
      return ring ? 8 : 4;
    });

    // Long slender tubular seahorse-dragon snout pointing right!
    const hx = 52, hy = cy - 9;
    tube([[hx, hy], [hx + 10, hy + 1.5]], u => 2.1 - u * 0.9, (u, nx, ny) => {
      return ny < -0.3 ? 10 : (ny > 0.35 ? 7 : 9);
    });
    // Tiny flared snout tip
    px(hx + 10, hy + 0.5, 9);
    px(hx + 10, hy + 2.5, 8);
    // Cute leafy brow crests above eye
    px(hx - 1, hy - 3, 5);
    px(hx, hy - 4, 6);
    // Crisp dark eye with gold ring & catchlight
    px(hx + 1, hy - 1, 10);
    px(hx + 2, hy - 1, 1);
    px(hx + 1, hy - 1, 11);

    flush();
    return canvas;
  };
})();
return leafy_seadragon_16bit;
},
function(){
const lionfish_16bit = (() => {
  const S = 76;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Bold crimson-brown & crisp white vertical stripes + dramatic radiating fan of venomous zebra-striped spines!
  const PAL = [
    [0, 0, 0],
    [28, 16, 26],      // 1: dark outline
    [82, 22, 26],      // 2: maroon deep shadow
    [138, 38, 34],     // 3: rust-red shadow
    [194, 64, 48],     // 4: vivid red-brown base
    [234, 112, 84],    // 5: warm coral highlight
    [212, 206, 198],   // 6: off-white stripe shadow
    [248, 246, 240],   // 7: crisp ivory-white stripe
    [255, 255, 255],   // 8: pure white highlight / glint
    [246, 198, 66],    // 9: sharp golden eye
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x) + 3, iy = Math.round(y) + 3;
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function ell(cx, cy, rx, ry, colFn) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const c = colFn(nx, ny, cx + dx, cy + dy);
          if (c) px(cx + dx, cy + dy, c);
        }
      }
    }
  }

  function drawSpine(x0, y0, ang, len, thick) {
    const steps = 22;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = x0 + Math.cos(ang) * len * u;
      const sy = y0 + Math.sin(ang) * len * u;
      const r = thick * (1 - u * 0.72) + 0.15;
      const isWhite = (Math.floor(u * 7) % 2 === 1);
      const c = isWhite ? (u > 0.7 ? 8 : 7) : (u > 0.7 ? 4 : 3);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) {
            px(sx + dx, sy + dy, c);
          }
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bloom = Math.sin(ph) * 0.14;
    const bob = Math.sin(ph) * 1.4;
    grid.fill(0);

    const cx = 35, cy = 36 + bob;

    // Dramatic tall radiating fan of venomous dorsal spines arching over back!
    for (let k = 0; k < 8; k++) {
      const u = k / 7;
      const ang = -2.4 + u * 1.35 - bloom * (u - 0.5);
      const len = 22 + Math.sin(u * Math.PI) * 5;
      drawSpine(cx - 4 + u * 14, cy - 6, ang, len, 1.3);
    }

    // Delicately speckled rounded translucent rear caudal tail fin
    for (let dy = -9; dy <= 9; dy++) {
      const v = Math.abs(dy) / 9;
      const w = 10 - v * 2.5;
      for (let dx = 0; dx <= w; dx++) {
        const spot = ((dx + dy + 20) % 4 === 0 && (dx - dy + 20) % 4 === 0);
        px(cx - 12 - dx, cy + dy, spot ? 3 : 7);
      }
    }

    // Lower ventral radiating venomous spines
    for (let k = 0; k < 5; k++) {
      const u = k / 4;
      const ang = 1.9 - u * 0.85 + bloom * 0.5;
      drawSpine(cx - 4 + u * 10, cy + 7, ang, 16 + Math.sin(u * Math.PI) * 3, 1.2);
    }

    // Bold zebra-striped oval lionfish torso (red-brown & crisp white vertical bands!)
    ell(cx + 2, cy + 1, 16.2, 9.8, (nx, ny, x) => {
      const band = Math.floor((x - 16) / 3.0) % 2 === 0;
      if (band) {
        if (ny < -0.5) return 5;
        return ny > 0.5 ? 2 : 4;
      } else {
        if (ny < -0.45) return 8;
        return ny > 0.5 ? 6 : 7;
      }
    });

    // Dramatic foreground fanning striped PECTORAL wing-fins spreading wide like peacock plumes!
    for (let k = 0; k < 7; k++) {
      const u = k / 6;
      const ang = 2.65 - u * 1.65 - bloom * (1 - u * 0.5);
      const len = 18 + Math.sin(u * Math.PI) * 7;
      drawSpine(cx + 5, cy + 3, ang, len, 1.45);
    }

    // Crisp proud face + eye + fierce pouted lionfish jaw + eyebrow plume!
    const hx = cx + 14, hy = cy + 1;
    px(hx + 2, hy - 3, 4);
    px(hx + 1, hy - 6, 7);
    px(hx + 2, hy - 7, 3);
    for (let x = hx + 2; x <= hx + 5; x++) px(x, hy + 4, 1);
    // Sharp golden eye with clear dark rim so it pops over the stripe
    px(hx - 2, hy - 2, 1);
    px(hx - 2, hy - 1, 1);
    px(hx + 1, hy - 2, 1);
    px(hx + 1, hy - 1, 1);
    px(hx - 1, hy - 2, 9);
    px(hx, hy - 2, 9);
    px(hx - 1, hy - 1, 9);
    px(hx, hy - 1, 1);
    px(hx - 1, hy - 2, 8);

    flush();
    return canvas;
  };
})();
return lionfish_16bit;
}
]);
