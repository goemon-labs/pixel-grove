window.pixelBatch("3821-16bit",[
function(){
const boxfish_16bit = (() => {
  const S = 66;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Bright yellow angular boxy cube fish, crisp black polka dots, cute puckered o-mouth, fluttering tiny fins!
  const PAL = [
    [0, 0, 0],
    [32, 22, 28],      // 1: dark outline / spots
    [156, 108, 22],    // 2: yellow deep shadow
    [206, 152, 26],    // 3: yellow shadow
    [244, 196, 38],    // 4: vivid boxfish yellow base
    [255, 226, 82],    // 5: bright yellow highlight
    [255, 248, 168],   // 6: glossy cube bevel rim
    [255, 255, 255],   // 7: pure white glint
    [224, 178, 72],    // 8: fin base warm amber
    [250, 218, 128],   // 9: fin light translucent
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

  const spots = [
    [26, 29], [33, 27], [40, 28], [24, 36], [31, 35], [38, 34],
    [28, 41], [35, 40], [42, 40], [32, 22], [38, 22], [26, 24],
    [16, 33], [19, 36], [19, 29], [44, 34]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.6;
    const flutter = Math.sin(ph * 4) * 2.4;
    grid.fill(0);

    const cy = 34 + bob;

    // Tiny fluttering fan tail on left
    const tx = 17;
    for (let dy = -6; dy <= 6; dy++) {
      const w = 8 + Math.round((Math.abs(dy) / 6) * 2);
      const yS = Math.round(flutter * (Math.abs(dy) / 6) * 0.45);
      for (let dx = 0; dx < w; dx++) {
        px(tx - dx, cy + dy + yS, (dx > 5 || Math.abs(dy) % 3 === 0) ? 8 : 9);
      }
    }

    // Little fluttering top dorsal & bottom anal stub fins
    for (let dx = -3; dx <= 3; dx++) {
      const h = 4 - Math.floor(Math.abs(dx) * 0.7);
      for (let dy = 0; dy < h; dy++) {
        px(24 + dx, cy - 14 - dy + flutter * 0.25, 9);
        px(24 + dx, cy + 14 + dy - flutter * 0.25, 9);
      }
    }

    // Rounded-angular CUBE / BOX body in crisp 3/4 view!
    for (let y = -13; y <= 13; y++) {
      for (let x = -17; x <= 17; x++) {
        // Boxy rounded rectangle silhouette (superellipse)
        const d = Math.pow(Math.abs(x / 17), 3.6) + Math.pow(Math.abs(y / 13), 3.6);
        if (d > 1) continue;
        // Slanted top ridge plane + flat bright side + dark bevel bottom ridge
        let c = 4;
        if (y < -8) {
          c = (y < -10 && x < 8) ? 6 : 5;
        } else if (y > 8) {
          c = y > 10 ? 2 : 3;
        } else if (x < -12) {
          c = 3;
        } else if (x > 11 && y < 4) {
          c = 5;
        }
        // Subtle 3D cube box bevel ridge seams
        if (Math.abs(y + 8) < 0.6 && x > -15 && x < 15) c = 3;
        if (Math.abs(y - 8) < 0.6 && x > -15 && x < 15) c = 2;
        px(35 + x, cy + y, c);
      }
    }

    // Tapered tail peduncle connecting cube to tail
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -3; dx <= 1; dx++) {
        px(19 + dx, cy + dy, dy < -2 ? 5 : (dy > 2 ? 2 : 4));
      }
    }

    // Crisp classic black polka-dot pattern across the yellow box!
    for (const [sx, sy] of spots) {
      const py = sy + bob;
      px(sx, py, 1);
      px(sx + 1, py, 1);
      px(sx, py + 1, 1);
      if ((sx + sy) % 3 === 0) px(sx + 1, py + 1, 1);
    }

    // Cute puckered tiny O-lips jutting out right!
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = 0; dx <= 4; dx++) {
        if (Math.abs(dy) === 2 && dx > 2) continue;
        px(52 + dx, cy + 4 + dy, dx === 4 ? 1 : (dy < 0 ? 5 : 3));
      }
    }
    px(54, cy + 4, 1);

    // Big bright expressive round eye with catchlight!
    const ex = 46, ey = cy - 4;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = dx * dx + dy * dy;
        if (d <= 8) px(ex + dx, ey + dy, d > 4 ? 7 : 1);
      }
    }
    px(ex - 1, ey - 1, 7);
    px(ex, ey - 1, 7);

    // Cute little fluttering side pectoral fin!
    const fx = 39, fy = cy + 3;
    const fShift = flutter * 0.9;
    for (let dx = -6; dx <= 0; dx++) {
      const u = -dx / 6;
      for (let dy = -1; dy <= 2 + u * 4; dy++) {
        px(fx + dx, fy + dy + fShift * u, dx < -4 ? 8 : 9);
      }
    }

    flush();
    return canvas;
  };
})();
return boxfish_16bit;
},
function(){
const discus_fish_16bit = (() => {
  const S = 68;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Disc-round flat body with vivid turquoise & fiery orange wavy vertical stripes, bright red eye, flowing fins!
  const PAL = [
    [0, 0, 0],
    [22, 20, 36],      // 1: dark outline
    [22, 102, 128],    // 2: turquoise deep shadow
    [36, 158, 186],    // 3: turquoise base
    [76, 214, 232],    // 4: vivid turquoise highlight
    [166, 246, 255],   // 5: bright aqua shimmer
    [172, 62, 28],     // 6: orange deep shadow
    [232, 108, 38],    // 7: vivid discus orange base
    [255, 164, 72],    // 8: bright orange highlight
    [226, 36, 48],     // 9: vivid ruby red eye
    [255, 255, 255],   // 10: eye glint
    [186, 218, 234],   // 11: translucent tail fin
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
    const bob = Math.sin(ph) * 2.2;
    grid.fill(0);

    const cx = 36, cy = 34 + bob;

    // Graceful clear-aqua fan tail waving behind disc body
    for (let dy = -9; dy <= 9; dy++) {
      const w = 10 - Math.abs(dy) * 0.15;
      const sx = Math.sin(ph - dy * 0.15) * 1.4;
      for (let dx = 0; dx < w; dx++) {
        px(cx - 19 - dx + sx * 0.3, cy + dy, (Math.abs(dy) % 3 === 0) ? 5 : 11);
      }
    }

    // Sweeping trailing ventral feeler ribbons
    for (let k = 0; k < 10; k++) {
      const u = k / 9;
      px(cx + 8 - u * 10 + Math.sin(ph - u * 2) * 1.5, cy + 17 + u * 8, u > 0.5 ? 4 : 3);
      px(cx + 9 - u * 10 + Math.sin(ph - u * 2) * 1.5, cy + 17 + u * 8, 7);
    }

    // Huge regal round disc body with rippling dorsal & anal rim fins!
    for (let y = -24; y <= 24; y++) {
      for (let x = -22; x <= 21; x++) {
        const nx = x / 20.5;
        const ny = y / 22.0;
        const r = Math.hypot(nx, ny);
        // Slightly pointed mouth snout at front right
        const snout = (x > 16 && Math.abs(y - 1) < 5) ? (x - 16) * 0.045 : 0;
        if (r > 1.0 + snout) continue;

        const isOuterFin = r > 0.78 && x < 11 && Math.abs(y) > 8;
        if (isOuterFin) {
          // Gently rippling top & bottom lacy fin margins!
          const wave = Math.sin(ph * 2 - x * 0.45) * 0.1;
          if (r > 0.96 + wave) continue;
          const stripe = Math.sin(x * 0.85 + Math.sin(y * 0.25) * 1.6);
          px(cx + x, cy + y, stripe > 0.2 ? 4 : (stripe < -0.3 ? 8 : 2));
          continue;
        }

        // Iconic vivid turquoise & orange wavy discus stripes!
        const wavePattern = Math.sin(y * 0.36 + Math.sin(x * 0.22) * 1.4 + ph * 0.0);
        const shade = -nx * 0.2 - ny * 0.65;
        let c;
        if (wavePattern > 0.15) {
          // Vibrant turquoise stripe
          c = shade > 0.48 ? 5 : (shade > 0.1 ? 4 : (shade > -0.35 ? 3 : 2));
        } else {
          // Fiery warm orange band
          c = shade > 0.45 ? 8 : (shade > -0.25 ? 7 : 6);
        }
        // Subtle vertical dark stress-bar accents
        if (x === -6 || x === 3 || x === 11) {
          if (c === 4) c = 3;
          if (c === 7) c = 6;
        }
        px(cx + x, cy + y, c);
      }
    }

    // Crisp rim highlight crest on forehead
    px(cx + 12, cy - 11, 5);
    px(cx + 13, cy - 10, 5);

    // Little pouted lips at right snout
    for (let x = cx + 17; x <= cx + 21; x++) px(x, cy + 2, 1);

    // Iconic vivid RUBY RED discus eye!
    const ex = cx + 12, ey = cy - 3;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = dx * dx + dy * dy;
        if (d <= 8) px(ex + dx, ey + dy, d <= 2 ? 1 : 9);
      }
    }
    px(ex - 1, ey - 1, 10);

    // Delicate translucent fluttering side pectoral fin
    for (let dx = -6; dx <= 0; dx++) {
      for (let dy = 0; dy <= 4 + (-dx) * 0.5; dy++) {
        px(cx + 6 + dx, cy + 3 + dy + Math.sin(ph * 2) * 0.8, dx % 2 ? 5 : 11);
      }
    }

    flush();
    return canvas;
  };
})();
return discus_fish_16bit;
},
function(){
const mantis_shrimp_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Vivid peacock mantis shrimp: bright teal-green & fiery red-orange armor, moving stalked eyes, snapping red smasher clubs!
  const PAL = [
    [0, 0, 0],
    [22, 16, 30],      // 1: dark outline
    [16, 78, 86],      // 2: deep teal shadow
    [24, 138, 138],    // 3: emerald-teal base
    [54, 206, 186],    // 4: bright turquoise highlight
    [144, 248, 224],   // 5: glossy aqua rim
    [128, 26, 28],     // 6: deep crimson shadow
    [206, 52, 34],     // 7: bright red-orange shell / clubs
    [252, 118, 48],    // 8: vivid orange highlight
    [255, 208, 72],    // 9: golden yellow accents
    [48, 92, 198],     // 10: cobalt blue tail rim
    [255, 112, 178],   // 11: pink stalked compound eye
    [255, 255, 255],   // 12: bright glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function tube(pts, rFn, colFn) {
    const steps = 28;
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
    // Fast mantis-shrimp punch snap on frames 10..13!
    const snap = (t >= 10 && t <= 13) ? Math.sin((t - 9.5) / 4 * Math.PI) : 0;
    const eyeMove = Math.sin(ph * 2) * 1.6;
    grid.fill(0);

    const cy = 38;

    // Fan-like blue/orange/red peacock tail uropods at left!
    for (let k = -2; k <= 2; k++) {
      const ang = Math.PI + k * 0.28;
      tube([[17, cy + 1], [17 + Math.cos(ang) * 11, cy + 1 + Math.sin(ang) * 11]], u => 2.2 - u * 0.4, (u) => {
        if (u > 0.72) return 10;
        if (u > 0.45) return 7;
        return 3;
      });
    }

    // Little red-orange pleated walking legs under abdomen
    for (let k = 0; k < 5; k++) {
      const lx = 21 + k * 5;
      const sway = Math.sin(ph * 2 - k * 0.9) * 1.2;
      tube([[lx, cy + 6], [lx + 1 + sway, cy + 14]], u => 1.2, () => k % 2 ? 7 : 8);
    }

    // Vivid emerald-teal & orange segmented rainbow mantis carapace!
    for (let i = 0; i < 8; i++) {
      const u = i / 7;
      const x = 18 + u * 27;
      const h = 7.2 + Math.sin(u * Math.PI) * 2.2;
      for (let dy = -Math.ceil(h); dy <= Math.ceil(h); dy++) {
        const v = dy / h;
        for (let dx = -2; dx <= 2; dx++) {
          let c = 3;
          if (dx === -2) c = 2; // dark plate overlap
          else if (v < -0.55) c = 5;
          else if (v < -0.15) c = 4;
          else if (v > 0.55) c = 8; // orange ventral trim stripe!
          else if (v > 0.25) c = 7;
          // Peacock leopard spots on front thorax segments
          if (i >= 5 && Math.abs(dx) <= 1 && Math.abs(dy + 2) <= 1) c = 1;
          px(x + dx, cy + dy, c);
        }
      }
      // Golden segment edge bead
      px(x, cy - Math.ceil(h), 9);
    }

    // Sweeping front sensory red-orange antennae waving ahead!
    for (const side of [-1, 1]) {
      const w = Math.sin(ph + side * 0.5) * 2.2;
      for (let s = 0; s <= 14; s++) {
        const u = s / 14;
        px(49 + u * 14, cy - 3 + side * (u * 5) + w * u, u > 0.5 ? 9 : 8);
      }
    }

    // Snapping red-orange RAPTORIAL SMASHER CLUBS!
    const reach = snap * 13.5;
    // Far club peeking slightly behind
    tube([[44, cy + 4], [49 + reach * 0.5, cy + 8], [45 + reach * 0.9, cy + 12]], u => 2.1 - u * 0.3, () => 6);
    // Foreground vivid scarlet smasher club!
    tube([
      [45, cy + 3],
      [51 + reach * 0.65, cy + 7 - snap * 3],
      [47 + reach, cy + 13 - snap * 8]
    ], u => 2.2 + Math.sin(u * Math.PI) * 1.3, (u, nx, ny) => {
      if (u > 0.65) return 9; // bright golden impact knuckle bulb!
      return ny < -0.2 ? 8 : 7;
    });
    if (snap > 0.4) {
      // Crisp tiny shock-flash sparks when club snaps!
      px(64, cy + 2, 12);
      px(65, cy + 4, 9);
      px(63, cy - 1, 9);
    }

    // Prominent stalked PINK-rainbow compound eyes swiveling around!
    for (const [ox, oy] of [[-2, -9], [4, -7]]) {
      const ex = 48 + ox + eyeMove * (ox < 0 ? 1 : -0.5);
      const ey = cy + oy + Math.abs(eyeMove) * 0.3;
      tube([[46 + ox * 0.4, cy - 3], [ex, ey]], () => 1.3, () => 3);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5.5) {
            px(ex + dx, ey + dy, dy === 0 ? 1 : 11); // classic horizontal trinocular band!
          }
        }
      }
      px(ex - 1, ey - 1, 12);
    }

    flush();
    return canvas;
  };
})();
return mantis_shrimp_16bit;
},
function(){
const coelacanth_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Ancient deep-indigo armored coelacanth with bold white speckles & fleshy limb-like paddling lobed fins!
  const PAL = [
    [0, 0, 0],
    [16, 18, 34],      // 1: dark outline
    [22, 36, 68],      // 2: indigo deep shadow
    [36, 60, 108],     // 3: indigo shadow
    [54, 88, 148],     // 4: rich deep indigo-blue base
    [88, 128, 188],    // 5: indigo highlight
    [136, 174, 224],   // 6: dorsal rim light
    [206, 222, 242],   // 7: crisp white speckle spot shadow
    [248, 252, 255],   // 8: bright white spots / eye glint
    [186, 206, 222],   // 9: glowing pale coelacanth eye
    [68, 96, 134],     // 10: fleshy fin lobe rim
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function tube(pts, rFn, colFn) {
    const steps = 36;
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

  function drawLobedFin(bx, by, ang, len, dark) {
    // Signature thick fleshy stalk + fanned ray paddle!
    const mx = bx + Math.cos(ang) * (len * 0.48);
    const my = by + Math.sin(ang) * (len * 0.48);
    const ex = bx + Math.cos(ang) * len;
    const ey = by + Math.sin(ang) * len;
    // Fan rays
    for (let k = -2; k <= 2; k++) {
      const a = ang + k * 0.18;
      tube([[mx, my], [bx + Math.cos(a) * len * 1.1, by + Math.sin(a) * len * 1.1]], () => 1.3, () => (k === 0 || k === -2) ? (dark ? 10 : 5) : (dark ? 2 : 3));
    }
    // Thick muscular limb stalk with crisp speckle
    tube([[bx, by], [mx, my]], () => 2.5, (u, nx, ny) => dark ? 2 : (ny < 0 ? 5 : 4));
    if (!dark) px(mx, my, 8);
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
    const pad1 = Math.sin(ph) * 0.34;
    const pad2 = Math.sin(ph + Math.PI) * 0.34;
    const tailW = Math.sin(ph - 0.8) * 2.4;
    grid.fill(0);

    const cy = 35 + bob;

    // Iconic THREE-LOBED prehistoric coelacanth tail fin!
    const tx = 14, ty = cy + tailW;
    for (let dy = -11; dy <= 11; dy++) {
      const v = Math.abs(dy) / 11;
      const w = 9 - v * 2;
      for (let dx = 0; dx < w; dx++) {
        px(tx - dx, ty + dy, dx > w - 2 ? 7 : (Math.abs(dy) % 2 === 0 ? 4 : 3));
      }
    }
    // Signature tiny extra central epicaudal tail lobe!
    for (let dx = 0; dx < 5; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        px(tx - 8 - dx, ty + dy, dx === 4 ? 8 : 4);
      }
    }

    // Spiny anterior dorsal fin & rear fleshy lobed dorsal/anal fins
    for (let k = 0; k < 5; k++) {
      tube([[33 + k * 2, cy - 9], [28 + k * 2.4, cy - 17]], () => 1.0, () => k % 2 ? 5 : 4);
    }
    drawLobedFin(24, cy - 8, -2.1 + pad2 * 0.5, 10, true);
    drawLobedFin(23, cy + 8, 2.1 + pad1 * 0.5, 10, true);

    // Massive prehistoric thick-scaled indigo body
    tube([
      [14, cy + tailW * 0.7],
      [25, cy],
      [38, cy - 0.5],
      [50, cy + 1],
      [57, cy + 2]
    ], u => {
      if (u < 0.25) return 5.2 + u * 18;
      if (u < 0.7) return 9.6 + Math.sin((u - 0.25) / 0.45 * Math.PI * 0.8) * 3.0;
      return 11.4 - (u - 0.7) * 16.5;
    }, (u, nx, ny, x, y) => {
      const ix = Math.floor(x), iy = Math.floor(y);
      // Heavy armored coelacanth scale grid!
      const isScaleEdge = (ix + (iy >> 1) * 2) % 4 === 0 && (iy % 3 === 0);
      if (ny < -0.62) return 6;
      if (ny < -0.25) return isScaleEdge ? 4 : 5;
      if (ny > 0.6) return 2;
      if (ny > 0.2) return isScaleEdge ? 2 : 3;
      return isScaleEdge ? 3 : 4;
    });

    // Scattered iconic white chalky spots across deep indigo body!
    const spots = [
      [22, -2], [26, 2], [29, -4], [33, 1], [37, -3], [40, 3], [35, 6],
      [28, 5], [44, -2], [45, 5], [48, 0], [31, -7], [42, -6], [23, 4], [18, -1]
    ];
    for (const [sx, sy] of spots) {
      px(sx, cy + sy, 8);
      if ((sx + sy) % 2 === 0) px(sx + 1, cy + sy, 7);
    }

    // Crisp curved armored gill plate crease
    for (let dy = -7; dy <= 7; dy++) {
      px(45 + Math.round(Math.cos(dy / 7 * 1.4) * 2), cy + dy, 1);
    }

    // Paddling foreground fleshy limb-like pectoral & pelvic fins!
    drawLobedFin(41, cy + 5, 2.0 + pad1, 13, false);
    drawLobedFin(31, cy + 8, 2.1 + pad2, 11, false);
    for (let dx = -2; dx <= 2; dx++) px(41 + dx, cy + 4, 1);

    // Big luminous ancient eye & thick lower jaw
    for (let x = 52; x <= 60; x++) px(x, cy + 5, 1);
    px(52, cy - 1, 1);
    px(53, cy - 1, 9);
    px(54, cy - 1, 9);
    px(53, cy, 9);
    px(54, cy, 1);
    px(53, cy - 1, 8);

    flush();
    return canvas;
  };
})();
return coelacanth_16bit;
},
function(){
const narwhal_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Plump pale gray-white dappled whale body + long straight spiraled ivory tusk with sliding bright gleam!
  const PAL = [
    [0, 0, 0],
    [24, 24, 40],      // 1: dark outline
    [88, 102, 122],    // 2: dark dappled gray spot
    [138, 152, 172],   // 3: cool gray shadow
    [186, 198, 214],   // 4: pale gray-white base
    [224, 232, 242],   // 5: bright light gray highlight
    [252, 254, 255],   // 6: pure white belly / specular gleam
    [176, 158, 122],   // 7: tusk warm spiral shadow
    [216, 198, 156],   // 8: tusk ivory base
    [246, 234, 200],   // 9: tusk ivory light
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
    const bob = Math.sin(ph) * 2.0;
    const fluke = Math.sin(ph - 0.9) * 4.2;
    const gleamU = (t / N);
    grid.fill(0);

    const cy = 36 + bob;

    // Horizontal sweeping whale tail flukes flapping up & down!
    const tx = 11, ty = cy + fluke;
    for (let dx = -6; dx <= 2; dx++) {
      const u = (dx + 6) / 8;
      const spread = 6.5 - u * 4.0 + Math.abs(fluke) * 0.25;
      for (let dy = -Math.ceil(spread); dy <= Math.ceil(spread); dy++) {
        px(tx + dx, ty + dy, dy < -2 ? 4 : (dy > 2 ? 2 : 3));
      }
    }

    // Long straight iconic spiraled IVORY TUSK extending right from forehead!
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const x = 44 + u * 24;
      const y = cy - 1 + u * -3.5;
      const halfH = Math.max(0.5, 1.9 * (1 - u * 0.65));
      for (let dy = -Math.ceil(halfH); dy <= Math.ceil(halfH); dy++) {
        const stripe = ((i + dy) % 3 === 0);
        const onGleam = Math.abs(u - gleamU) < 0.14;
        let c = onGleam ? 6 : (stripe ? 7 : (dy < 0 ? 9 : 8));
        px(x, y + dy, c);
      }
    }
    // Cute tiny sparkle orbiting the moving gleam!
    const gx = 44 + gleamU * 24;
    const gy = cy - 1 + gleamU * -3.5 - 3;
    if (gleamU > 0.1 && gleamU < 0.9) px(gx, gy, 6);

    // Chubby rounded pear-like Narwhal whale body!
    tube([
      [12, cy + fluke * 0.72],
      [22, cy + fluke * 0.15],
      [33, cy - 0.5],
      [41, cy + 0.5]
    ], u => {
      if (u < 0.28) return 2.8 + u * 18;
      if (u < 0.75) return 7.8 + Math.sin((u - 0.28) / 0.47 * Math.PI * 0.85) * 3.8;
      return 10.6 - (u - 0.75) * 14;
    }, (u, nx, ny, x, y) => {
      if (ny > 0.35) return ny > 0.75 ? 4 : (ny > 0.52 ? 5 : 6);
      if (ny < -0.68) return 6;
      if (ny < -0.22) return 5;
      return ny > 0.1 ? 3 : 4;
    });

    // Classic dappled slate-gray narwhal spots along back!
    const spots = [
      [19, -2], [23, -4], [27, -2], [26, -6], [31, -5], [34, -2], [38, -5],
      [30, 1], [35, 2], [40, -1], [22, 0]
    ];
    for (const [sx, sy] of spots) {
      px(sx, cy + sy, 2);
      px(sx + 1, cy + sy, 2);
      if ((sx + sy) % 2 === 0) px(sx, cy + sy + 1, 3);
    }

    // Rounded cute side pectoral flipper
    tube([[36, cy + 5], [31, cy + 12], [28, cy + 13]], u => 3.0 - u * 1.4, (u, nx, ny) => ny < 0 ? 4 : 2);
    for (let dx = -2; dx <= 2; dx++) px(36 + dx, cy + 4, 1);

    // Friendly little dark bead eye & soft smile!
    px(42, cy + 1, 1);
    px(43, cy + 1, 1);
    px(42, cy + 2, 1);
    px(43, cy + 2, 1);
    px(42, cy + 1, 6);
    for (let x = 43; x <= 46; x++) px(x, cy + 5, 1);

    flush();
    return canvas;
  };
})();
return narwhal_16bit;
},
function(){
const sawfish_16bit = (() => {
  const S = 76;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // High-angle right-facing sandy-brown flat sawfish with huge toothed saw-blade rostrum & rippling ray wings!
  const PAL = [
    [0, 0, 0],
    [28, 20, 26],      // 1: dark outline
    [88, 66, 44],      // 2: sandy brown deep shadow
    [126, 98, 64],     // 3: sandy brown shadow
    [168, 134, 88],    // 4: sandy brown base
    [206, 174, 122],   // 5: sandy brown highlight
    [238, 214, 166],   // 6: light rim highlight
    [224, 218, 198],   // 7: bone saw teeth shadow
    [252, 248, 234],   // 8: sharp ivory saw teeth / eye glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x) + 1, iy = Math.round(y) + 1;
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
    const sway = Math.sin(ph) * 2.8;
    const tailW = Math.sin(ph - 1.1) * 3.0;
    const wingWave = Math.sin(ph * 2) * 1.4;
    grid.fill(0);

    const cy = 37;

    // Asymmetric shark-ray caudal tail fin swinging back-left
    const tx = 8, ty = cy + tailW;
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      const fx = tx - u * 3 + Math.abs(u - 0.5) * 4;
      const fy = ty - 9 + u * 16;
      const w = 2.5 + Math.sin(u * Math.PI) * 2.2;
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        px(fx + dx, fy, dx < 0 ? 5 : 3);
      }
    }

    // Flat diamond-wing pectoral & pelvic fins rippling subtly!
    for (let side of [-1, 1]) {
      for (let x = 27; x <= 44; x++) {
        const u = (x - 27) / 17;
        const spread = Math.sin(Math.pow(u, 0.72) * Math.PI) * 14.5 + wingWave * (1 - u);
        for (let k = 0; k <= spread; k++) {
          const v = k / Math.max(1, spread);
          px(x - v * 4, cy + side * (4 + k), v > 0.78 ? 6 : (side < 0 ? 5 : (v > 0.4 ? 3 : 4)));
        }
      }
      // Small rear pelvic wing fins
      for (let x = 16; x <= 25; x++) {
        const u = (x - 16) / 9;
        const sp = Math.sin(u * Math.PI) * 7.5;
        for (let k = 0; k <= sp; k++) {
          px(x - k * 0.3, cy + side * (3 + k), side < 0 ? 5 : 3);
        }
      }
    }

    // Central flattened tapered sawfish trunk spine (viewed slightly from above)
    tube([
      [9, cy + tailW * 0.85],
      [21, cy + tailW * 0.25],
      [33, cy],
      [44, cy]
    ], u => 2.2 + Math.sin(Math.pow(u, 0.65) * Math.PI * 0.85) * 4.8, (u, nx, ny) => {
      if (ny < -0.5) return 6;
      if (ny < -0.1) return 5;
      return ny > 0.45 ? 2 : 4;
    });

    // Two subtle raised dorsal ridge fins along spine
    for (const dx0 of [19, 28]) {
      px(dx0, cy - 1, 6);
      px(dx0 + 1, cy, 3);
    }

    // Classic pair of dorsal eyes on flat head!
    for (const side of [-1, 1]) {
      px(41, cy + side * 3.5, 1);
      px(42, cy + side * 3.5, 1);
      px(41, cy + side * 3.5, 8);
    }

    // Huge iconic toothed SAW-BLADE rostrum sweeping gently left/right!
    const len = 21;
    for (let i = 0; i <= len; i++) {
      const u = i / len;
      const sx = 44 + u * len;
      const sy = cy + sway * u * 1.05;
      const halfW = 2.6 - u * 0.9;
      for (let dy = -Math.ceil(halfW); dy <= Math.ceil(halfW); dy++) {
        px(sx, sy + dy, dy < -0.5 ? 6 : (dy > 0.8 ? 2 : 4));
      }
      // Alternating razor ivory teeth projecting from BOTH edges of the saw!
      if (i >= 3 && i <= len - 1 && i % 3 === 0) {
        for (const side of [-1, 1]) {
          for (let k = 1; k <= 3; k++) {
            px(sx, sy + side * (halfW + k), k === 3 ? 8 : 7);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return sawfish_16bit;
},
function(){
const cheetah_16bit = (() => {
  const S = 74;
  const N = 20;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Sleek sprinting golden-ochre cheetah, black round spots, iconic black tear lines, long balancing tail!
  const PAL = [
    [0, 0, 0],
    [28, 20, 26],      // 1: dark outline & spots
    [136, 92, 34],     // 2: ochre deep shadow
    [186, 132, 48],    // 3: ochre shadow
    [228, 174, 68],    // 4: vivid golden-ochre base
    [250, 206, 108],   // 5: bright ochre highlight
    [255, 232, 166],   // 6: sunlit rim
    [244, 232, 206],   // 7: cream belly / muzzle / tail tip
    [214, 194, 158],   // 8: cream shadow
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
    const stride = Math.sin(ph); // +1 = fully extended gallop, -1 = bunched airborne tuck!
    const arch = -stride * 3.2;
    const lift = Math.abs(stride) * -2.2;
    const bodyY = 34 + lift;
    grid.fill(0);

    // Background far hind leg & far foreleg (darker)
    tube([[28, bodyY + 2], [23 - stride * 7, bodyY + 9], [16 - stride * 9, bodyY + 15 + stride * 2]], u => 2.5 - u * 1.1, () => 2);
    tube([[44, bodyY + 2], [49 + stride * 7, bodyY + 8], [55 + stride * 8, bodyY + 15 + stride * 2]], u => 2.3 - u * 1.0, () => 2);

    // Long slender balancing cheetah tail streaming behind with banded rings & white tip!
    const tailWave = Math.sin(ph - 0.8) * 3.6;
    tube([
      [25, bodyY],
      [16, bodyY - 1 + tailWave * 0.4],
      [6, bodyY - 3 + tailWave]
    ], u => 2.0 - u * 0.5, (u, nx, ny) => {
      if (u > 0.84) return 7;
      if (u > 0.55 && Math.floor(u * 14) % 2 === 0) return 1;
      return ny < -0.2 ? 5 : 4;
    });

    // Sleek flexible spine & deep-chested tucked-waist runner torso!
    const spine = [
      [25, bodyY + 1],
      [35, bodyY + arch * 0.65],
      [44, bodyY + 0.5],
      [50, bodyY - 2.5]
    ];
    tube(spine, u => {
      if (u < 0.35) return 4.8 + u * 2;
      if (u < 0.72) return 4.2 + (u - 0.35) * 4.2; // deep cheetah chest!
      return 5.4 - (u - 0.72) * 8;
    }, (u, nx, ny, x, y) => {
      if (ny > 0.48 && u > 0.15 && u < 0.85) return ny > 0.75 ? 8 : 7;
      if (ny < -0.55) return 6;
      if (ny < -0.15) return 5;
      return ny > 0.2 ? 3 : 4;
    });

    // Classic crisp black cheetah spots across back and flanks!
    const spotRel = [
      [26, 0], [30, -2], [31, 2], [35, -3], [36, 1], [40, -2],
      [41, 2], [44, -1], [47, -2], [34, 0], [28, 3]
    ];
    for (const [sx, sy] of spotRel) {
      const yA = bodyY + sy + (sx > 30 && sx < 42 ? arch * 0.45 : 0);
      px(sx, yA, 1);
      if ((sx + sy) % 3 === 0) px(sx + 1, yA, 1);
    }

    // Foreground powerful bounding hind leg & slender reaching foreleg!
    tube([[29, bodyY + 2], [25 - stride * 8, bodyY + 9], [19 - stride * 10, bodyY + 16 + stride * 2]], u => 3.0 - u * 1.4, (u, nx, ny) => ny < -0.2 ? 5 : 4);
    px(26 - stride * 5, bodyY + 7, 1);
    tube([[45, bodyY + 1], [50 + stride * 8, bodyY + 7], [56 + stride * 10, bodyY + 15 + stride * 2]], u => 2.6 - u * 1.2, (u, nx, ny) => ny < -0.2 ? 5 : 4);
    px(48 + stride * 4, bodyY + 4, 1);

    // Small sleek aerodynamic Cheetah head facing right with signature BLACK TEAR STREAK!
    const hx = 54, hy = bodyY - 5.5;
    // Small rounded ear peeking up
    ell(hx - 2.5, hy - 3.5, 1.8, 1.8, () => 4);
    px(hx - 2.5, hy - 3.5, 2);
    // Cranium & short cream muzzle
    ell(hx, hy, 4.8, 3.8, (nx, ny) => ny < -0.4 ? 6 : (ny > 0.35 ? 7 : 4));
    ell(hx + 4, hy + 1.4, 2.6, 2.0, (nx, ny) => ny < -0.2 ? 4 : 7);
    // Black nose tip
    px(hx + 6, hy + 0.5, 1);
    // Crisp dark eye + iconic BLACK TEAR LINE curving down to corner of mouth!
    px(hx + 2, hy - 1, 1);
    px(hx + 3, hy - 1, 1);
    px(hx + 2, hy, 1);
    px(hx + 3, hy + 1, 1);
    px(hx + 4, hy + 2, 1);
    px(hx + 1, hy - 1, 7);

    flush();
    return canvas;
  };
})();
return cheetah_16bit;
},
function(){
const snow_leopard_16bit = (() => {
  const S = 70;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Thick fluffy seated silver-gray snow leopard, dark rosette rings, HUGE plush swaying tail, twitching ears!
  const PAL = [
    [0, 0, 0],
    [28, 26, 38],      // 1: dark outline / rosette rings
    [96, 102, 114],    // 2: fur deep shadow
    [142, 148, 160],   // 3: silver-gray shadow
    [186, 192, 204],   // 4: fluffy silver-gray base
    [224, 228, 236],   // 5: plush highlight
    [248, 250, 254],   // 6: snowy white belly / glint
    [66, 68, 82],      // 7: dark rosette charcoal
    [126, 178, 196],   // 8: icy pale blue-green eyes
    [214, 152, 156],   // 9: soft pink nose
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

  function rosette(x, y) {
    px(x - 1, y, 7); px(x + 1, y, 7);
    px(x, y - 1, 7); px(x, y + 1, 7);
    px(x, y, 3);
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
    const tailWag = Math.sin(ph) * 4.2;
    const earTwitch = (t === 15 || t === 16) ? -1.5 : 0;
    const breathe = Math.sin(ph) * 0.5;
    grid.fill(0);

    // ASTONISHINGLY THICK, LONG, PLUSH FLUFFY TAIL sweeping upward/sideways on left!
    const tailPts = [
      [30, 52],
      [21, 51],
      [14 + tailWag * 0.4, 43],
      [13 + tailWag, 31],
      [17 + tailWag * 1.4, 21]
    ];
    tube(tailPts, u => 4.2 + Math.sin(u * Math.PI * 0.75) * 1.8, (u, nx, ny) => {
      if (u > 0.9) return 7;
      if (nx < -0.35 || ny < -0.35) return 5;
      return nx > 0.35 ? 2 : 4;
    });
    // Fluffy charcoal bands/rosettes along tail
    rosette(14 + tailWag * 0.6, 39);
    rosette(14 + tailWag * 1.0, 29);
    px(17 + tailWag * 1.3, 22, 6);

    // Seated plush body haunches
    ell(34, 46, 11.5, 11.2, (nx, ny) => {
      if (nx > 0.35 && ny > -0.25) return 6;
      if (ny < -0.45) return 5;
      return ny > 0.55 ? 2 : 4;
    });
    // Upper chest & neck column
    tube([[36, 46], [42, 37 + breathe], [45, 29 + breathe]], u => 9.2 - u * 2.2, (u, nx, ny) => {
      if (nx > 0.28) return nx > 0.65 ? 5 : 6; // snowy plush chest fluff
      return nx < -0.45 ? 3 : 4;
    });
    // Rosettes across flank & haunch
    rosette(29, 44);
    rosette(33, 39);
    rosette(30, 50);
    rosette(38, 36);

    // Big fluffy paws grounded neatly at front bottom
    ell(45, 56, 4.8, 2.5, (nx, ny) => ny > 0.3 ? 3 : 6);
    ell(37, 56, 4.4, 2.4, (nx, ny) => ny > 0.3 ? 2 : 5);
    // Thick foreground foreleg
    tube([[43, 39], [44, 54]], u => 3.5 - u * 0.4, (u, nx) => nx < -0.2 ? 4 : (nx > 0.35 ? 6 : 5));
    for (let y = 41; y <= 52; y++) px(40, y, 1);

    // Iconic round broad plush Snow Leopard head!
    const hx = 47, hy = 24 + breathe;
    // Far rounded ear (twitches!)
    ell(hx - 4.5, hy - 7.5 + earTwitch * 0.6, 2.8, 2.8, () => 3);
    px(hx - 4.5, hy - 7.5 + earTwitch * 0.6, 9);
    // Round plush face
    ell(hx, hy, 8.2, 7.2, (nx, ny) => {
      if (ny > 0.28 && nx > -0.1) return 6;
      if (ny < -0.5) return 5;
      return nx < -0.5 ? 3 : 4;
    });
    // Near rounded ear (twitches!)
    ell(hx + 2.5, hy - 7.2 + earTwitch, 3.0, 2.8, (nx, ny) => ny < -0.3 ? 5 : 4);
    px(hx + 2.5, hy - 7.2 + earTwitch, 9);
    // Little dark spots on forehead
    px(hx - 2, hy - 4, 7);
    px(hx + 1, hy - 5, 7);
    px(hx + 4, hy - 3, 7);

    // Broad white muzzle + cute pink nose + smile
    ell(hx + 6, hy + 2.5, 3.5, 2.8, () => 6);
    px(hx + 8, hy + 1.5, 9);
    px(hx + 8, hy + 2.5, 1);
    px(hx + 7, hy + 3.5, 1);

    // Piercing icy blue-green snow leopard eye!
    px(hx + 3, hy - 1, 1);
    px(hx + 4, hy - 1, 8);
    px(hx + 5, hy - 1, 1);
    px(hx + 4, hy, 8);
    px(hx + 3, hy - 2, 6);

    flush();
    return canvas;
  };
})();
return snow_leopard_16bit;
},
function(){
const quokka_16bit = (() => {
  const S = 66;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Adorable standing upright quokka: soft warm gray-brown fur, round ears, BIG HAPPY SMILE, bouncing cheeks & tiny paws!
  const PAL = [
    [0, 0, 0],
    [34, 22, 26],      // 1: dark outline
    [88, 66, 52],      // 2: fur deep shadow
    [128, 98, 76],     // 3: warm gray-brown shadow
    [168, 134, 106],   // 4: soft quokka brown base
    [206, 174, 142],   // 5: plush highlight
    [238, 218, 192],   // 6: cream belly / chin / glint
    [255, 248, 238],   // 7: pure cream catchlight
    [214, 136, 140],   // 8: rosy happy cheeks / inner ear
    [52, 36, 36],      // 9: cute dark round button nose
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
    const hop = Math.sin(ph * 2) * 1.1;
    const pawBob = Math.sin(ph) * 2.0;
    const cheekBounce = Math.sin(ph * 2) * 0.7;
    grid.fill(0);

    const cx = 33, cy = 38 + hop;

    // Short thick tapered tail peeking out back-left
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      ell(cx - 11 - u * 10, cy + 12 + u * 2, 3.2 - u * 1.6, 2.5 - u * 1.2, (nx, ny) => ny < 0 ? 3 : 2);
    }

    // Two sturdy grounded kangaroo-like feet
    ell(cx - 6, 56, 5.2, 2.5, (nx, ny) => ny > 0.2 ? 2 : 3);
    ell(cx + 8, 56, 5.6, 2.5, (nx, ny) => ny > 0.2 ? 2 : 4);

    // Chubby upright pear-shaped body!
    ell(cx, cy + 5, 13.5, 12.8, (nx, ny) => {
      if (nx > -0.35 && nx < 0.65 && ny > -0.25) return ny > 0.6 ? 5 : 6; // plush cream tummy
      if (ny < -0.45) return 5;
      return ny > 0.55 ? 2 : (nx < -0.4 ? 3 : 4);
    });

    // Cute tiny rounded forepaws resting on chest and wiggling gently!
    for (const [ox, dir] of [[-5, 1], [6, -1]]) {
      const py = cy + 2 + pawBob * dir;
      ell(cx + ox, py, 3.2, 4.0, (nx, ny) => ny > 0.35 ? 2 : 4);
      // Tiny claw toes
      px(cx + ox - 1, py + 3, 6);
      px(cx + ox + 1, py + 3, 6);
    }

    // BIG adorable round plush head with round teddy ears!
    const hx = cx + 2, hy = 22 + hop;
    // Far & near round ears
    ell(hx - 8, hy - 8, 4.2, 4.0, (nx, ny) => Math.hypot(nx, ny) < 0.52 ? 8 : 3);
    ell(hx + 7, hy - 8, 4.2, 4.0, (nx, ny) => Math.hypot(nx, ny) < 0.52 ? 8 : 4);

    // Round smiling head + chubby bouncing cheeks!
    ell(hx, hy, 11.2 + cheekBounce * 0.6, 9.6, (nx, ny) => {
      if (ny > 0.22 && Math.abs(nx - 0.1) < 0.72) return 6;
      if (ny < -0.52) return 5;
      return nx < -0.45 ? 3 : 4;
    });
    // Fluffy happy side cheeks
    ell(hx - 7.5, hy + 2.5 + cheekBounce, 4.2, 3.8, (nx, ny) => ny > 0.3 ? 3 : 5);
    ell(hx + 8.5, hy + 2.5 + cheekBounce, 4.2, 3.8, (nx, ny) => ny > 0.3 ? 4 : 5);

    // Rosy cheek blush dots!
    px(hx - 4, hy + 2.5, 8);
    px(hx - 3, hy + 2.5, 8);
    px(hx + 7, hy + 2.5, 8);
    px(hx + 8, hy + 2.5, 8);

    // Iconic big cute button NOSE!
    ell(hx + 2.5, hy + 1.2, 2.3, 1.8, (nx, ny) => (nx < -0.2 && ny < -0.2) ? 6 : 9);

    // SIGNATURE HAPPY QUOKKA SMILE!
    for (let dx = -3; dx <= 8; dx++) {
      const u = (dx - 2.5) / 5.5;
      const my = hy + 5.2 - u * u * 1.4;
      px(hx + dx, my, 1);
    }
    // Cute tiny rosy lower lip curve
    px(hx + 1.5, hy + 6.2, 8);
    px(hx + 2.5, hy + 6.2, 8);

    // Sparkling friendly dark eyes!
    for (const ex of [hx - 3.5, hx + 6.5]) {
      const ey = hy - 1.5;
      px(ex, ey, 1); px(ex + 1, ey, 1);
      px(ex, ey + 1, 1); px(ex + 1, ey + 1, 1);
      px(ex, ey, 7);
    }

    flush();
    return canvas;
  };
})();
return quokka_16bit;
},
function(){
const caracal_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Sleek crouched reddish-tawny caracal with HUGE triangular ears tipped with long black plumes!
  const PAL = [
    [0, 0, 0],
    [28, 18, 26],      // 1: dark outline / iconic ear tufts
    [118, 56, 34],     // 2: reddish-tawny deep shadow
    [164, 82, 46],     // 3: tawny shadow
    [206, 114, 62],    // 4: sleek caracal tawny base
    [238, 152, 88],    // 5: warm highlight
    [255, 198, 134],   // 6: sunlit rim
    [244, 224, 194],   // 7: cream belly / muzzle / eye ring
    [246, 192, 66],    // 8: piercing golden cat eye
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
    const steps = 34;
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

  function drawEar(bx, by, tilt, darkBack) {
    // Tall sharp black-backed triangular caracal ear!
    for (let dy = 0; dy <= 11; dy++) {
      const u = dy / 11;
      const w = (1 - u) * 3.8;
      const xShift = u * tilt;
      for (let dx = -w; dx <= w; dx++) {
        let c = darkBack ? 1 : (dx < 0 ? 1 : (u > 0.55 ? 2 : 4));
        if (!darkBack && dx > 0.5 && dy < 7) c = 7; // cream inner ear edge
        px(bx + dx + xShift, by - dy, c);
      }
    }
    // ICONIC LONG BLACK PLUME TUFT curving off ear tip!
    const tipX = bx + tilt;
    const tipY = by - 11;
    for (let k = 1; k <= 7; k++) {
      const u = k / 7;
      px(tipX + u * tilt * 0.9 - u * 1.4, tipY - k * 0.9 + u * u * 2.8, 1);
      if (k < 4) px(tipX + u * tilt * 0.9 - u * 0.6, tipY - k * 0.9 + u * u * 2.8, 1);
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
    const tailTip = Math.sin(ph) * 3.8;
    const earSwivel = Math.sin(ph * 2) * 1.4;
    const stalkBreath = Math.sin(ph) * 0.6;
    grid.fill(0);

    // Far crouched hind paw & foreleg
    tube([[41, 47], [46, 52], [53, 53]], u => 2.6 - u * 0.4, () => 2);

    // Long slender tawny tail curving gracefully behind, tip twitching!
    tube([
      [21, 44],
      [13, 47 + tailTip * 0.3],
      [7, 44 + tailTip]
    ], u => 2.4 - u * 0.5, (u, nx, ny) => u > 0.78 ? 1 : (ny < 0 ? 5 : 4));

    // Sleek LOW crouched stalking feline body!
    tube([
      [21, 43 + stalkBreath],
      [33, 44 + stalkBreath],
      [44, 42 + stalkBreath],
      [49, 36 + stalkBreath]
    ], u => {
      if (u < 0.35) return 6.2 + u * 2;
      if (u < 0.75) return 6.8;
      return 6.2 - (u - 0.75) * 4;
    }, (u, nx, ny) => {
      if (ny > 0.55) return 7;
      if (ny < -0.58) return 6;
      if (ny < -0.15) return 5;
      return ny > 0.25 ? 3 : 4;
    });

    // Tucked powerful haunch resting low ready to pounce!
    ell(24, 47, 7.6, 6.2, (nx, ny) => ny < -0.35 ? 5 : (ny > 0.5 ? 2 : 4));
    tube([[25, 51], [34, 53]], u => 2.6, (u, nx, ny) => ny < 0 ? 4 : 2);
    // Crease separating coiled hind leg
    for (let a = -1.2; a <= 0.8; a += 0.22) px(24 + Math.cos(a) * 7.6, 47 + Math.sin(a) * 6.2, 1);

    // Sleek outstretched crouched front leg & paw
    tube([[41, 45], [45, 52], [55, 53]], u => 3.0 - u * 0.5, (u, nx, ny) => ny < -0.2 ? 5 : 4);
    ell(56, 53, 3.0, 1.8, () => 4);
    for (let y = 44; y <= 49; y++) px(39, y, 1);

    // Fierce poised Caracal head facing right!
    const hx = 52, hy = 34 + stalkBreath;
    // Far ear swiveling
    drawEar(hx - 2, hy - 5, -2.5 + earSwivel * 0.6, true);
    // Sculpted angular feline face
    ell(hx, hy, 6.8, 5.4, (nx, ny) => ny < -0.4 ? 5 : (ny > 0.35 ? 7 : 4));
    // Near ear with iconic HUGE BLACK TASSEL PLUME!
    drawEar(hx + 1, hy - 5, 1.0 + earSwivel, false);

    // Distinct facial cream mask & sharp black whisker markings
    ell(hx + 5, hy + 1.5, 3.2, 2.2, () => 7);
    px(hx + 7, hy + 0.5, 1); // nose
    px(hx + 6, hy + 2.5, 1); // mouth crease
    // Piercing golden cat eye + white brow liner!
    px(hx + 2, hy - 1.8, 7);
    px(hx + 3, hy - 1.8, 7);
    px(hx + 2, hy - 0.8, 8);
    px(hx + 3, hy - 0.8, 8);
    px(hx + 4, hy - 0.8, 1);
    px(hx + 2, hy - 0.8, 7);
    px(hx + 3, hy - 0.8, 8);

    flush();
    return canvas;
  };
})();
return caracal_16bit;
}
]);
