window.pixelBatch("3841-16bit",[
function(){
const lyrebird_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Front-3/4 standing warm brown lyrebird with HUGE majestic lacy white LYRE-SHAPED tail display arching overhead!
  const PAL = [
    [0, 0, 0],
    [28, 20, 26],      // 1: dark outline
    [82, 54, 38],      // 2: brown deep shadow
    [124, 84, 58],     // 3: brown shadow
    [164, 114, 78],    // 4: warm brown base
    [204, 152, 108],   // 5: soft highlight
    [224, 198, 174],   // 6: cream belly
    [204, 212, 224],   // 7: lacy plume cool shadow
    [244, 248, 252],   // 8: lacy white plume base
    [255, 255, 255],   // 9: pure shimmering white
    [164, 112, 58],    // 10: golden-rufous lyre rib bands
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
    const sway = Math.sin(ph) * 2.4;
    const shim = Math.sin(ph * 3) * 1.1; // delicate shimmering display flutter!
    grid.fill(0);

    const cx = 36;

    // HUGE majestic lacy white filamentous inner tail fan arching behind body!
    for (let k = -6; k <= 6; k++) {
      const u = k / 6;
      const fxTop = cx + u * 15 + sway * 0.9 + Math.sin(ph * 2 + k) * 0.9;
      const fyTop = 10 + Math.abs(u) * 6;
      for (let s = 0; s <= 26; s++) {
        const v = s / 26;
        const pxX = cx + (fxTop - cx) * v;
        const pxY = 44 - v * (44 - fyTop);
        // Lacy feathery strands fanning out delicately
        px(pxX, pxY, s % 3 === 0 ? 9 : 8);
        if (v > 0.25 && s % 2 === 0) {
          px(pxX + (u >= 0 ? 1 : -1) * (1.2 + shim * 0.5), pxY, 7);
        }
      }
    }

    // Two SIGNATURE curved outer S-scroll LYRE frame feathers with warm chestnut bars!
    for (const side of [-1, 1]) {
      const lyrePts = [
        [cx + side * 4, 43],
        [cx + side * 14 + sway * 0.5, 32],
        [cx + side * 17 + sway * 0.9, 20],
        [cx + side * 13 + sway * 1.1, 12],
        [cx + side * 20 + sway * 1.2, 8]
      ];
      tube(lyrePts, u => 2.2 - u * 0.3, (u) => {
        if (u > 0.85) return 1; // black curled scroll tip!
        if (Math.floor(u * 12) % 2 === 0) return 10; // warm golden-rufous bars!
        return u > 0.5 ? 9 : 8;
      });
    }

    // Slender dark standing bird legs & clawed toes
    for (const [lx, dx] of [[33, -1], [40, 2]]) {
      tube([[lx, 50], [lx, 61]], () => 1.0, () => 2);
      px(lx + dx, 61, 2);
      px(lx + dx * 2, 61, 2);
      px(lx + 2, 61, 2);
    }

    // Warm brown lyrebird body standing proud in front of its lyre fan!
    ell(cx, 44, 8.8, 9.2, (nx, ny) => {
      if (nx > -0.2 && nx < 0.65 && ny > -0.2) return 6;
      if (ny < -0.45) return 5;
      return nx < -0.35 ? 2 : 4;
    });
    // Folded chestnut wings
    ell(cx - 7, 45, 3.6, 6.2, (nx, ny) => ny > 0.4 ? 2 : 3);
    ell(cx + 8, 45, 3.2, 5.8, (nx, ny) => ny > 0.4 ? 2 : 4);

    // Graceful neck & small alert head looking slightly right!
    const hx = cx + 2, hy = 31;
    tube([[cx + 1, 38], [hx, hy + 2]], u => 4.2 - u * 0.8, (u, nx) => nx > 0.25 ? 6 : 4);
    ell(hx, hy, 5.0, 4.4, (nx, ny) => ny < -0.35 ? 5 : (ny > 0.4 ? 3 : 4));
    // Slender pointed dark bill
    tube([[hx + 4, hy + 0.5], [hx + 9, hy + 1.8]], u => 1.4 - u * 0.8, () => 2);
    // Cute round dark eye with white glint
    px(hx + 2, hy - 1, 1); px(hx + 3, hy - 1, 1);
    px(hx + 2, hy, 1); px(hx + 3, hy, 1);
    px(hx + 2, hy - 1, 9);

    flush();
    return canvas;
  };
})();
return lyrebird_16bit;
},
function(){
const kakapo_16bit = (() => {
  const S = 68;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Plump round moss-green owl-parrot kakapo, dark barred speckles, owl-like facial disc, big pale hooked beak, bouncing!
  const PAL = [
    [0, 0, 0],
    [24, 24, 24],      // 1: dark outline
    [48, 66, 26],      // 2: moss deep shadow / dark bars
    [78, 108, 38],     // 3: moss shadow
    [118, 152, 52],    // 4: vivid moss green base
    [164, 194, 78],    // 5: bright moss highlight
    [206, 224, 128],   // 6: sunlit yellow-moss belly / face rim
    [232, 222, 186],   // 7: big pale horn beak / face disc fluff
    [186, 174, 142],   // 8: beak shadow
    [142, 134, 126],   // 9: sturdy gray toes/legs
    [255, 255, 255],   // 10: eye catchlight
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
          const c = colFn(nx, ny, cx + dx, cy + dy);
          if (c) px(cx + dx, cy + dy, c);
        }
      }
    }
  }

  function tube(pts, rFn, colFn) {
    const steps = 24;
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
    const bounce = Math.sin(ph * 2) * 2.2;
    const wingFlap = Math.sin(ph * 2) * 4.0;
    grid.fill(0);

    const cx = 34, cy = 37 + bounce;

    // Sturdy gray zygodactyl parrot feet
    for (const lx of [30, 38]) {
      tube([[lx, 50], [lx + 1, 57]], () => 1.8, () => 9);
      ell(lx + 2, 57, 4.2, 1.5, () => 9);
    }

    // Thick mossy parrot tail resting back-left!
    tube([[23, cy + 7], [11, cy + 16]], u => 4.2 - u * 1.4, (u, nx, ny) => {
      if (Math.floor(u * 6) % 2 === 0) return 2;
      return ny < 0 ? 4 : 3;
    });

    // VERY PLUMP pear-shaped moss-green fluffy body!
    ell(cx, cy + 3, 15.8, 15.2, (nx, ny, x, y) => {
      const bar = ((Math.floor(y) % 4 === 0) && ((Math.floor(x) + Math.floor(y)) % 5 < 2));
      if (nx > 0.1 && ny > -0.15) return ny > 0.5 ? 5 : 6; // bright yellow-green fluffy belly!
      if (bar) return 2; // signature kakapo dark-brown-moss mottling!
      if (ny < -0.5) return 5;
      return nx < -0.45 ? 3 : 4;
    });

    // Round owl-like plush HEAD with flat pale facial disc!
    const hx = cx + 6, hy = 21 + bounce;
    ell(hx, hy, 10.6, 9.6, (nx, ny, x, y) => {
      if (nx > 0.15 && ny > -0.45 && ny < 0.58) return 6; // owl-like pale feather disc!
      if (ny < -0.52) return 5;
      const speck = (Math.floor(x) % 4 === 0 && Math.floor(y) % 3 === 0);
      return speck ? 2 : (nx < -0.4 ? 3 : 4);
    });
    // Fluffy whisker feathers framing beak disc
    px(hx + 7, hy + 4, 7);
    px(hx + 8, hy + 5, 7);

    // Big chunky curved pale-ivory parrot BEAK!
    tube([[hx + 8, hy - 1], [hx + 14.5, hy + 1], [hx + 15.5, hy + 5]], u => {
      if (u < 0.55) return 3.6;
      return 3.4 - (u - 0.55) * 4.5;
    }, (u, nx, ny) => ny < -0.15 ? 7 : 8);
    px(hx + 11, hy + 2, 1);
    px(hx + 12, hy + 2, 1);

    // Cute gentle round dark owl-parrot eye with catchlight!
    px(hx + 4, hy - 1, 1); px(hx + 5, hy - 1, 1);
    px(hx + 4, hy, 1); px(hx + 5, hy, 1);
    px(hx + 4, hy - 1, 10);
    // Tiny dark brow arc for gentle sleepy owl look
    px(hx + 3, hy - 3, 2);
    px(hx + 4, hy - 3, 2);
    px(hx + 5, hy - 3, 2);

    // Cute stubby flightless wings flapping briskly!
    const wy = cy + 2 - wingFlap * 0.9;
    ell(cx - 5, wy, 8.2, 5.2, (nx, ny, x, y) => {
      if (ny > 0.6) return 2;
      const bar = Math.floor(x) % 4 === 0;
      return bar ? 2 : (ny < -0.3 ? 5 : 4);
    });
    for (let a = 0.2; a <= Math.PI - 0.2; a += 0.22) {
      px(cx - 5 + Math.cos(a) * 8.4, wy + Math.sin(a) * 5.4, 1);
    }

    flush();
    return canvas;
  };
})();
return kakapo_16bit;
},
function(){
const bird_of_paradise_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Deep emerald & black bird of paradise bursting with golden-yellow & pure-white silky plume cascades!
  const PAL = [
    [0, 0, 0],
    [20, 18, 28],      // 1: dark outline
    [16, 68, 52],      // 2: emerald deep shadow
    [26, 118, 86],     // 3: deep emerald base
    [52, 178, 122],    // 4: iridescent emerald highlight
    [118, 232, 168],   // 5: bright metallic green sheen
    [42, 34, 44],      // 6: velvety black breast/back
    [194, 128, 26],    // 7: gold plume deep shadow
    [242, 184, 42],    // 8: vivid golden-yellow plume base
    [255, 226, 92],    // 9: bright golden plume highlight
    [248, 248, 250],   // 10: pure white silky trailing plume
    [206, 218, 230],   // 11: white plume shadow
    [186, 218, 232],   // 12: pale blue-silver bill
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
    const bloom = Math.sin(ph) * 4.5;
    const danceY = Math.sin(ph * 2) * 2.0;
    grid.fill(0);

    const cx = 41, cy = 36 + danceY;

    // Two long graceful curved black wire tail-streamers looping down-left!
    for (const offset of [0, 3]) {
      const wirePts = [
        [cx - 6, cy + 5],
        [cx - 20, cy + 16 + bloom * 0.4 + offset],
        [cx - 29, cy + 8 + bloom * 0.7 + offset],
        [cx - 22, cy - 2 + offset]
      ];
      for (let i = 0; i <= 28; i++) {
        const u = i / 28;
        const p = wirePts[0], p1 = wirePts[1], p2 = wirePts[2], p3 = wirePts[3];
        const m = 1 - u;
        const wx = m * m * m * p[0] + 3 * m * m * u * p1[0] + 3 * m * u * u * p2[0] + u * u * u * p3[0];
        const wy = m * m * m * p[1] + 3 * m * m * u * p1[1] + 3 * m * u * u * p2[1] + u * u * u * p3[1];
        px(wx, wy, 1);
      }
    }

    // Overflowing fountain-cascade of GOLDEN-YELLOW & PURE WHITE silky flank plumes!
    for (let k = 0; k < 14; k++) {
      const u = k / 13;
      const spreadY = -18 + u * 34;
      const wave = Math.sin(ph - u * 3.2) * 3.0;
      const len = 24 + Math.sin(u * Math.PI) * 8;
      const isWhite = u > 0.62 || (k % 4 === 0);
      for (let s = 0; s <= len; s++) {
        const v = s / len;
        const pxX = cx - 4 - v * len;
        const pxY = cy - 2 + spreadY * v + v * v * (8 - bloom * 0.6) + wave * v;
        const thick = v < 0.7 ? 1.5 : 0.7;
        for (let dy = -Math.round(thick); dy <= Math.round(thick); dy++) {
          let c;
          if (isWhite) c = v > 0.65 ? 10 : (dy < 0 ? 10 : 11);
          else c = v > 0.65 ? 9 : (dy < 0 ? 9 : (dy > 0.5 ? 7 : 8));
          px(pxX, pxY + dy, c);
        }
      }
    }

    // Dramatic dark velvety black & shimmering emerald bird body!
    ell(cx, cy + 2, 9.8, 7.2, (nx, ny) => {
      if (ny < -0.3) return 4;
      if (ny > 0.35) return 6;
      return nx > 0.2 ? 3 : 6;
    });
    // Raised golden flank tuft rim where cascade erupts
    ell(cx - 4, cy, 4.6, 5.2, (nx, ny) => ny < 0 ? 9 : 8);

    // Sleek iridescent EMERALD-GREEN arched neck & royal head!
    const hx = cx + 10, hy = cy - 12;
    tube([[cx + 5, cy - 2], [cx + 8, cy - 7], [hx, hy + 2]], u => 4.2 - u * 0.9, (u, nx) => {
      return nx > 0.1 ? 5 : (nx < -0.3 ? 2 : 3);
    });
    // Crown & face
    ell(hx + 1, hy, 5.2, 4.2, (nx, ny) => {
      if (ny < -0.45) return 9; // golden sunlit crown cap!
      if (ny < 0) return 5;
      return ny > 0.4 ? 2 : 3;
    });
    // Sleek silver-blue slender curved beak
    tube([[hx + 5, hy], [hx + 11, hy + 2.2]], u => 1.5 - u * 0.9, () => 12);
    // Gleaming eye
    px(hx + 2, hy - 0.5, 1); px(hx + 3, hy - 0.5, 1);
    px(hx + 2, hy - 0.5, 10);

    // Dainty perched legs peeking beneath body
    tube([[cx - 1, cy + 8], [cx - 2, cy + 16]], () => 1.0, () => 6);
    tube([[cx + 4, cy + 8], [cx + 5, cy + 16]], () => 1.0, () => 6);
    px(cx, cy + 16, 6); px(cx + 7, cy + 16, 6);

    flush();
    return canvas;
  };
})();
return bird_of_paradise_16bit;
},
function(){
const hornbill_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Glossy black hornbill, crisp white neck & banded tail, MASSIVE vivid yellow-and-red helmeted casque beak!
  const PAL = [
    [0, 0, 0],
    [18, 16, 24],      // 1: dark outline
    [32, 34, 44],      // 2: glossy black feather shadow
    [58, 62, 78],      // 3: black feather sheen
    [94, 100, 120],    // 4: iridescent wing rim
    [214, 218, 226],   // 5: white feather shadow
    [252, 252, 255],   // 6: crisp pure white neck / tail
    [186, 128, 24],    // 7: beak yellow shadow
    [244, 194, 42],    // 8: vivid golden-yellow beak base
    [255, 232, 98],    // 9: bright yellow beak highlight
    [164, 34, 28],     // 10: casque crimson deep shadow
    [224, 58, 38],     // 11: vivid red helmet casque
    [255, 118, 72],    // 12: casque glossy highlight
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
    const beakOpen = Math.max(0, Math.sin(ph)) * 3.8;
    const tailWag = Math.sin(ph) * 2.2;
    grid.fill(0);

    // Long stark white tail with signature bold BLACK central band!
    tube([[23, 40], [15, 50 + tailWag * 0.5], [10, 58 + tailWag]], u => 4.2 - u * 0.6, (u) => {
      return (u > 0.38 && u < 0.65) ? 2 : 6;
    });

    // Dark gripping perched toes at base
    tube([[29, 46], [31, 51]], () => 1.8, () => 2);
    px(33, 52, 3); px(29, 52, 3);

    // Glossy jet-black plump body & folded wing!
    ell(29, 36, 11.2, 10.6, (nx, ny) => {
      if (ny < -0.5) return 3;
      if (ny > 0.55) return 2;
      return 2;
    });
    // Subtle glossy blue-black sheen ridge + crisp white wing-bar!
    ell(26, 36, 8.8, 6.2, (nx, ny) => {
      if (ny > 0.62) return 6;
      return ny < -0.3 ? 4 : 3;
    });

    // Crisp stark WHITE fluffy neck & lower cheek collar!
    tube([[31, 29], [34, 21]], u => 6.4 - u * 0.8, (u, nx) => nx < -0.35 ? 5 : 6);

    // Black face mask hood + piercing white-glinting eye!
    const hx = 36, hy = 20;
    ell(hx, hy, 5.8, 5.2, (nx, ny) => ny < -0.4 ? 3 : 2);
    // Bold bright golden eye rim!
    px(hx + 2, hy - 1, 1); px(hx + 3, hy - 1, 11);
    px(hx + 2, hy, 1); px(hx + 3, hy, 1);
    px(hx + 2, hy - 1, 6);

    // MASSIVE ICONIC CURVED YELLOW & RED HELMETED CASQUE BEAK (bigger than the head!)
    // Lower mandible (hinges open smoothly!)
    tube([
      [hx + 3, hy + 2],
      [hx + 15, hy + 4.5 + beakOpen * 0.6],
      [hx + 26, hy + 4 + beakOpen * 1.1]
    ], u => 3.1 * (1 - u * 0.68) + 0.4, (u, nx, ny) => {
      if (u < 0.14) return 1; // iconic black beak base collar!
      if (ny > 0.3) return 7;
      return 8;
    });
    // Huge sweeping upper mandible!
    tube([
      [hx + 3, hy - 1],
      [hx + 15, hy - 2.5],
      [hx + 24, hy - 0.5],
      [hx + 29, hy + 4]
    ], u => 3.8 * (1 - u * 0.62) + 0.4, (u, nx, ny) => {
      if (u < 0.12) return 1;
      if (u > 0.72) return 11; // fiery red tip!
      if (ny < -0.4) return 9;
      return ny > 0.35 ? 7 : 8;
    });
    // HUGE sculpted VIVID RED & YELLOW curved helmet CASQUE sitting atop upper bill!
    tube([
      [hx + 1, hy - 4.5],
      [hx + 9, hy - 8.5],
      [hx + 16.5, hy - 6.8]
    ], u => 3.4 - u * 0.8, (u, nx, ny) => {
      if (u > 0.58) return ny < 0 ? 12 : 11; // bold crimson upturned horn front!
      if (ny < -0.35) return 9;
      return ny > 0.35 ? 10 : 8;
    });
    // Crisp dark helmet crease
    for (let x = hx + 4; x <= hx + 16; x++) px(x, hy - 4, 1);

    flush();
    return canvas;
  };
})();
return hornbill_16bit;
},
function(){
const hercules_beetle_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Glossy golden-yellow spotted wing covers + shiny jet-black thorax/head + TWO GIGANTIC clamping pincer horns!
  const PAL = [
    [0, 0, 0],
    [16, 14, 22],      // 1: dark outline / spots
    [32, 34, 42],      // 2: black lacquer shadow
    [60, 64, 78],      // 3: metallic dark highlight
    [116, 122, 142],   // 4: glossy steel specular streak
    [226, 232, 244],   // 5: mirror bright white glint
    [146, 108, 28],    // 6: golden elytra deep shadow
    [194, 152, 42],    // 7: golden elytra shadow
    [232, 192, 58],    // 8: vivid golden-yellow wing shell
    [252, 226, 104],   // 9: bright glossy yellow highlight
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
    // Powerful jaw-horn clamping motion!
    const clamp = (0.5 - 0.5 * Math.cos(ph)) * 3.8;
    const brace = Math.sin(ph) * 0.8;
    grid.fill(0);

    const by = 41 + brace;

    // 3 pairs of rugged spiky glossy-black beetle legs bracing firmly!
    const legs = [
      [[17, by + 6], [10, by + 11], [6, 56]],
      [[26, by + 7], [24, by + 12], [22, 57]],
      [[35, by + 6], [39, by + 12], [43, 56]]
    ];
    for (const pts of legs) {
      tube(pts, u => 1.6 - u * 0.5, () => 2);
      px(pts[1][0], pts[1][1] - 1, 3);
      // Tiny hooked tarsal claw
      px(pts[2][0] + 1, pts[2][1], 4);
    }

    // Iconic HUGE glossy GOLDEN-YELLOW spotted elytra (wing covers)!
    ell(21, by - 1, 14.5, 9.6, (nx, ny) => {
      if (ny < -0.58) return 9;
      if (ny < -0.15) return 8;
      return ny > 0.52 ? 6 : 7;
    });
    // Scattered dark polka blotches on golden wing shell!
    for (const [sx, sy] of [[12, -3], [17, -6], [23, -4], [29, -2], [15, 2], [22, 3], [27, 4], [11, 2]]) {
      px(sx, by + sy, 1);
      if ((sx + sy) % 2 === 0) px(sx + 1, by + sy, 1);
    }
    // Crisp specular lacquer shine streak along top of shell!
    for (let x = 15; x <= 26; x++) px(x, by - 6, x > 18 && x < 23 ? 5 : 9);

    // Shiny jet-black armored dome THORAX (pronotum) + dark seam!
    ell(36, by - 1, 8.2, 8.6, (nx, ny) => {
      if (ny < -0.55) return 4;
      if (ny < -0.2) return 3;
      return 2;
    });
    px(34, by - 6, 5); px(35, by - 6, 5); px(36, by - 5, 4);
    for (let dy = -6; dy <= 6; dy++) px(29, by - 1 + dy, 1);

    // GIGANTIC iconic upper THORACIC HORN sweeping way out right (curves down slightly)!
    tube([
      [39, by - 7],
      [53, by - 12 + clamp * 0.4],
      [66, by - 7 + clamp]
    ], u => 2.8 * (1 - u * 0.72) + 0.5, (u, nx, ny) => {
      if (ny < -0.35) return u > 0.3 && u < 0.7 ? 5 : 4;
      return ny > 0.3 ? 2 : 3;
    });
    // Little inner tooth nub halfway along upper horn!
    px(54, by - 9 + clamp * 0.4, 2);
    px(55, by - 8 + clamp * 0.4, 2);

    // GIGANTIC curved lower CEPHALIC HORN rising upward to pinch against upper horn!
    tube([
      [42, by + 2],
      [53, by + 2 - clamp * 0.6],
      [62, by - 3 - clamp * 1.1]
    ], u => 2.3 * (1 - u * 0.68) + 0.4, (u, nx, ny) => {
      return ny < -0.25 ? 4 : 2;
    });
    // Small inner clamping tooth on lower horn
    px(52, by - 1 - clamp * 0.6, 3);

    // Tiny gleaming dark bead eye + short antenna stub
    px(42, by - 1, 5);
    px(43, by + 3, 3);
    px(44, by + 4, 3);

    flush();
    return canvas;
  };
})();
return hercules_beetle_16bit;
},
function(){
const morpho_butterfly_16bit = (() => {
  const S = 70;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // High-angle Morpho butterfly: bold black scalloped borders, blazing iridescent metallic COBALT-BLUE wings shifting with flap!
  const PAL = [
    [0, 0, 0],
    [16, 16, 26],      // 1: dark outline / black outer borders
    [28, 30, 44],      // 2: charcoal black wing frame
    [16, 48, 152],     // 3: deep cobalt blue shadow
    [26, 98, 224],     // 4: blazing morpho cobalt blue base
    [54, 162, 255],    // 5: iridescent electric blue
    [122, 222, 255],   // 6: vivid sky-aqua metallic sheen
    [224, 248, 255],   // 7: brilliant white-cyan glint / spots
    [48, 44, 58],      // 8: slender velvet body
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
    // Slow graceful opening & closing wing flap + shifting structural color sheen!
    const spread = 0.58 + 0.42 * (0.5 + 0.5 * Math.cos(ph));
    const sheenWave = Math.sin(ph) * 0.5 + 0.5;
    const lift = -Math.sin(ph) * 2.2;
    grid.fill(0);

    const cx = 35, cy = 36 + lift;

    // 4 broad scalloped butterfly wings (2 forewings + 2 hindwings) on left & right!
    for (const side of [-1, 1]) {
      // Forewing (sweeping grand upper triangle)
      for (let dy = -21; dy <= 5; dy++) {
        const v = (dy + 21) / 26;
        const maxW = (30 * Math.sin(Math.pow(v, 0.72) * Math.PI * 0.92 + 0.12)) * spread;
        for (let k = 1; k <= maxW; k++) {
          const u = k / Math.max(1, maxW);
          const x = cx + side * k;
          const y = cy + dy - v * 2 + (side < 0 ? 0.5 : -0.5);
          // Bold black outer margin dotted with crisp white jewels!
          if (u > 0.79 || v < 0.08) {
            const dot = u > 0.85 && u < 0.94 && (Math.abs(dy + 12) % 5 === 0);
            px(x, y, dot ? 7 : 2);
            continue;
          }
          // Subtle radiating wing veins
          const vein = Math.abs(Math.sin((dy + 22) * 0.35 + u * 2)) < 0.08 && u > 0.25;
          if (vein) { px(x, y, 3); continue; }
          // Blazing shifting iridescent cobalt-blue structural sheen!
          const shine = Math.exp(-Math.pow((u - (0.35 + sheenWave * 0.32)) * 3.1, 2));
          let c = 4;
          if (shine > 0.82 && side < 0) c = 7;
          else if (shine > 0.58) c = 6;
          else if (shine > 0.3) c = 5;
          else if (u < 0.18 || u > 0.72) c = 3;
          px(x, y, c);
        }
      }

      // Hindwing (rounded scalloped lower wing)
      for (let dy = 2; dy <= 21; dy++) {
        const v = (dy - 2) / 19;
        const maxW = (23 * Math.sin(Math.pow(v, 0.65) * Math.PI * 0.92 + 0.15)) * spread;
        for (let k = 1; k <= maxW; k++) {
          const u = k / Math.max(1, maxW);
          const x = cx + side * k;
          const y = cy + dy + Math.sin(v * Math.PI * 4) * (u > 0.8 ? 0.9 : 0);
          if (u > 0.8 || v > 0.86) {
            const dot = u > 0.86 && (dy % 4 === 0);
            px(x, y, dot ? 7 : 2);
            continue;
          }
          const shine = Math.exp(-Math.pow((u - (0.3 + sheenWave * 0.28)) * 3.0, 2));
          let c = 4;
          if (shine > 0.62) c = 6;
          else if (shine > 0.32) c = 5;
          else if (u > 0.7) c = 3;
          px(x, y, c);
        }
      }
    }

    // Slender dark velvety central thorax & abdomen + delicate clubbed antennae!
    for (let dy = -9; dy <= 11; dy++) {
      const w = dy < 0 ? 2.1 : 1.4;
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        if (Math.abs(dx) <= w) px(cx + dx, cy + dy, dx < 0 ? 8 : 2);
      }
    }
    // Delicate sweeping curved antennae
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        px(cx + side * (1 + u * 6), cy - 9 - u * 8, i === 10 ? 7 : 2);
      }
    }

    flush();
    return canvas;
  };
})();
return morpho_butterfly_16bit;
},
function(){
const luna_moth_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Front/high-angle Luna moth: luminous translucent jade-green wings, crisp eyespots, TWO long graceful swaying tails!
  const PAL = [
    [0, 0, 0],
    [28, 34, 30],      // 1: dark soft outline
    [82, 134, 96],     // 2: jade deep shadow
    [122, 186, 132],   // 3: jade shadow
    [164, 224, 158],   // 4: luminous pale jade-green base
    [206, 246, 192],   // 5: bright sunlit jade highlight
    [244, 255, 232],   // 6: pure white-jade fluffy body / glint
    [146, 62, 108],    // 7: iconic plum-maroon leading edge & eyespot rim
    [248, 214, 72],    // 8: golden eyespot center ring
    [224, 184, 112],   // 9: feathery golden antennae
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
    const flap = 0.65 + 0.35 * (0.5 + 0.5 * Math.cos(ph));
    const tailSway = Math.sin(ph - 0.8) * 3.4;
    const lift = -Math.sin(ph) * 2.0;
    grid.fill(0);

    const cx = 36, cy = 28 + lift;

    for (const side of [-1, 1]) {
      // Swept elegant curved upper forewings!
      for (let dy = -13; dy <= 7; dy++) {
        const v = (dy + 13) / 20;
        const maxW = (31 * Math.pow(1 - v * 0.65, 0.55) * Math.sin(Math.min(1, v * 1.45) * Math.PI * 0.5 + 0.25)) * flap;
        for (let k = 1; k <= maxW; k++) {
          const u = k / Math.max(1, maxW);
          const x = cx + side * k;
          const y = cy + dy - u * 4.5;
          // Iconic slender maroon-plum leading front wing border!
          if (dy < -11 + u * 1.5) { px(x, y, 7); continue; }
          const vein = (Math.abs(Math.sin(v * 8)) < 0.08) && u > 0.25;
          let c = 4;
          if (vein) c = 3;
          else if (u < 0.22 || dy < -8) c = 5;
          else if (u > 0.88) c = 3;
          px(x, y, c);
        }
      }

      // Rounded delicate hindwings!
      for (let dy = 3; dy <= 19; dy++) {
        const v = (dy - 3) / 16;
        const maxW = (21 * Math.sin(Math.pow(v, 0.68) * Math.PI * 0.92 + 0.12)) * flap;
        for (let k = 1; k <= maxW; k++) {
          const u = k / Math.max(1, maxW);
          const x = cx + side * k;
          const y = cy + dy;
          px(x, y, u > 0.85 ? 3 : (v < 0.3 ? 5 : 4));
        }
      }

      // Iconic TWO long sweeping gracefully twisted trailing TAILS hanging down!
      for (let s = 0; s <= 21; s++) {
        const u = s / 21;
        const tx = cx + side * (7.5 + u * 5.2) * flap + tailSway * u * side * -0.6 + Math.sin(u * 4.5) * 1.6;
        const ty = cy + 16 + u * 19;
        const w = 1.9 - u * 0.6;
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          px(tx + dx, ty, u > 0.72 ? 5 : (dx < 0 ? 4 : 3));
        }
      }

      // Signature round transparent GOLDEN & PLUM-RIMMED EYESPOTS!
      for (const [exOff, eyOff] of [[12, -3], [9.5, 10]]) {
        const ex = cx + side * exOff * flap;
        const ey = cy + eyOff;
        ell(ex, ey, 2.7, 2.5, (nx, ny) => {
          const d = Math.hypot(nx, ny);
          if (d > 0.72) return 7;
          if (d < 0.38) return 6;
          return 8;
        });
      }
    }

    // Plump fluffy SNOW-WHITE silk moth thorax & abdomen!
    ell(cx, cy + 2, 3.6, 11.5, (nx, ny) => {
      if (Math.abs(nx) < 0.5 && ny < 0.3) return 6;
      return nx > 0.3 ? 3 : 5;
    });
    // Fluffy twin golden FEATHERY antennae!
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 10; s++) {
        const u = s / 10;
        const ax = cx + side * (1.5 + u * 6.5);
        const ay = cy - 9 - u * 7;
        px(ax, ay, 9);
        if (s % 2 === 0 && s > 1) px(ax + side * 1, ay - 1, 9);
      }
    }
    // Tiny dark bead eyes
    px(cx - 2, cy - 8, 1);
    px(cx + 2, cy - 8, 1);

    flush();
    return canvas;
  };
})();
return luna_moth_16bit;
},
function(){
const jewel_beetle_16bit = (() => {
  const S = 70;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Oblique high-angle sleek Tamamushi jewel beetle: dazzling metallic emerald-green + twin blazing crimson vertical stripes!
  const PAL = [
    [0, 0, 0],
    [16, 18, 24],      // 1: dark outline
    [14, 72, 54],      // 2: metallic emerald deep shadow
    [22, 134, 88],     // 3: emerald mid shadow
    [36, 198, 118],    // 4: vivid jewel emerald base
    [98, 246, 152],    // 5: dazzling lime-emerald sheen
    [206, 255, 224],   // 6: blinding mirror glint
    [122, 18, 42],     // 7: crimson band shadow
    [204, 34, 62],     // 8: blazing metallic crimson band
    [255, 98, 112],    // 9: shimmering rose-crimson gleam
    [186, 164, 48],    // 10: golden iridescent fringe edge
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function tube(pts, rFn, colFn) {
    const steps = 20;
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
    // Sliding rainbow metallic specular gleam glides smoothly head-to-tail!
    const shineX = 54 - (t / N) * 44;
    const antW = Math.sin(ph * 2) * 1.6;
    grid.fill(0);

    const cy = 35;

    // 6 sleek metallic emerald-gold jewel beetle legs symmetrically splayed!
    for (const side of [-1, 1]) {
      const legs = [
        [[43, cy + side * 6], [48, cy + side * 12], [53, cy + side * 16]],
        [[33, cy + side * 7], [30, cy + side * 14], [25, cy + side * 19]],
        [[23, cy + side * 6], [17, cy + side * 13], [11, cy + side * 17]]
      ];
      for (const pts of legs) {
        tube(pts, u => 1.3 - u * 0.35, () => side < 0 ? 4 : 3);
      }
    }

    // Short slender swaying serrated antennae!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 9; i++) {
        const u = i / 9;
        px(54 + u * 9, cy + side * (2.5 + u * 5.2) + antW * u * side, i % 2 ? 10 : 3);
      }
    }

    // Sleek streamlined torpedo-shaped Tamamushi body (abdomen + elytra + pronotum + head)!
    for (let x = 8; x <= 55; x++) {
      const u = (x - 8) / 47; // 0 = pointed tail, 1 = head
      let halfH;
      if (u < 0.72) {
        halfH = 1.5 + Math.pow(u / 0.72, 0.52) * 8.6;
      } else if (u < 0.9) {
        halfH = 9.4 - (u - 0.72) * 14;
      } else {
        halfH = 6.5 - (u - 0.9) * 32;
      }
      const isSeamPronotum = (x === 42 && Math.abs(0) < 1);
      const shine = Math.exp(-Math.pow((x - shineX) / 5.5, 2));

      for (let dy = -Math.ceil(halfH); dy <= Math.ceil(halfH); dy++) {
        const v = dy / Math.max(1, halfH);
        const absV = Math.abs(v);

        let c = 4;
        // Center wing-cover suture line on abdomen
        if (Math.abs(dy) === 0 && x < 42) { c = 2; }
        else if (isSeamPronotum) { c = 1; }
        // Iconic TWIN BLAZING CRIMSON vertical metallic stripes!
        else if (x < 48 && absV > 0.25 && absV < 0.62) {
          if (shine > 0.62 && v < 0.1) c = 6;
          else if (shine > 0.35) c = 9;
          else c = v > 0.25 ? 7 : 8;
        } else {
          // Dazzling metallic emerald green + warm gold edge reflection!
          if (absV > 0.85) c = 10;
          else if (shine > 0.7 && v < 0.2) c = 6;
          else if (shine > 0.38 || v < -0.5) c = 5;
          else if (v > 0.55) c = 2;
          else c = v > 0.15 ? 3 : 4;
        }
        px(x, cy + dy, c);
      }
    }

    // Glossy twin dark eyes at head corners
    px(52, cy - 4, 1);
    px(52, cy + 4, 1);
    px(51, cy - 4, 6);

    flush();
    return canvas;
  };
})();
return jewel_beetle_16bit;
},
function(){
const leaf_insect_16bit = (() => {
  const S = 70;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // High-angle right-facing walking leaf insect: flat bright green leaf body & leaf-lobed legs with veins & brown spots!
  const PAL = [
    [0, 0, 0],
    [26, 28, 22],      // 1: dark outline
    [48, 92, 34],      // 2: leaf deep shadow
    [76, 138, 46],     // 3: leaf green shadow
    [116, 184, 62],    // 4: vivid leaf green base
    [164, 222, 92],    // 5: bright sunlit leaf highlight
    [206, 242, 134],   // 6: pale central leaf vein
    [118, 72, 42],     // 7: realistic dried brown leaf edge spot
    [168, 106, 56],    // 8: warm rust spot rim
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

  function drawLeafLeg(x0, y0, x1, y1, x2, y2, lobeSize) {
    // Leaf-shaped flat scalloped plates on the thigh & shin joints!
    ell((x0 + x1) * 0.5, (y0 + y1) * 0.5, lobeSize, lobeSize * 0.72, (nx, ny) => {
      if (Math.abs(ny) > 0.72 && nx > 0.2) return 7;
      return ny < -0.2 ? 5 : 4;
    });
    ell((x1 + x2) * 0.5, (y1 + y2) * 0.5, lobeSize * 0.8, lobeSize * 0.55, (nx, ny) => ny < 0 ? 5 : 3);
    px(x2, y2, 3);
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
    // Iconic slow side-to-side leaf-in-the-wind sway!
    const swayY = Math.sin(ph) * 2.8;
    const swayX = Math.sin(ph * 2) * 0.8;
    grid.fill(0);

    const cx = 31 + swayX, cy = 35 + swayY;

    // 6 wide leaf-camouflaged flattened legs!
    drawLeafLeg(cx + 12, cy - 3, cx + 18, cy - 11, cx + 25, cy - 12, 4.4);
    drawLeafLeg(cx + 12, cy + 3, cx + 18, cy + 11, cx + 25, cy + 12, 4.4);
    drawLeafLeg(cx + 2, cy - 12, cx - 2, cy - 19, cx - 9, cy - 20, 4.0);
    drawLeafLeg(cx + 2, cy + 12, cx - 2, cy + 19, cx - 9, cy + 20, 4.0);
    drawLeafLeg(cx - 12, cy - 10, cx - 18, cy - 15, cx - 22, cy - 12, 3.6);
    drawLeafLeg(cx - 12, cy + 10, cx - 18, cy + 15, cx - 22, cy + 12, 3.6);

    // Broad flat diamond-oval LEAF abdomen with realistic midrib, lateral veins & dried brown edge spots!
    for (let dx = -22; dx <= 16; dx++) {
      const u = (dx + 22) / 38;
      // Wide scalloped leaf silhouette
      const halfH = Math.sin(Math.pow(u, 0.72) * Math.PI) * 16.5 + (u > 0.15 && u < 0.8 ? Math.sin(u * 18) * 1.1 : 0);
      for (let dy = -Math.ceil(halfH); dy <= Math.ceil(halfH); dy++) {
        const v = dy / Math.max(1, halfH);
        const absV = Math.abs(v);
        // Central pale green leaf vein (midrib) + diagonal side veins!
        const isMidrib = Math.abs(dy) <= 0.6;
        const sideVein = Math.abs((dx + Math.abs(dy) * 1.35) % 6) < 0.9 && absV < 0.88;
        // Realistic tiny dried brown leaf-rot speckles near edges!
        const brownSpot =
          ((Math.abs(dx + 8) < 2 && Math.abs(dy - 12) < 2.2) ||
           (Math.abs(dx - 5) < 2 && Math.abs(dy + 13) < 2) ||
           (Math.abs(dx + 18) < 2 && Math.abs(dy) < 2));
        let c = 4;
        if (brownSpot) c = absV > 0.82 ? 7 : 8;
        else if (isMidrib || sideVein) c = 6;
        else if (v < -0.45) c = 5;
        else if (v > 0.6) c = 2;
        else if (v > 0.25) c = 3;
        px(cx + dx, cy + dy, c);
      }
    }

    // Narrow leaf-twig thorax & tiny triangular head facing right!
    for (let dx = 14; dx <= 24; dx++) {
      const h = dx < 20 ? 3.5 : 3.0 - (dx - 20) * 0.4;
      for (let dy = -Math.ceil(h); dy <= Math.ceil(h); dy++) {
        px(cx + dx, cy + dy, dy < 0 ? 5 : 3);
      }
    }
    // Tiny dark eyes & delicate antennae
    px(cx + 23, cy - 2, 1);
    px(cx + 23, cy + 2, 1);
    px(cx + 25, cy - 3, 6);
    px(cx + 27, cy - 4, 4);
    px(cx + 25, cy + 3, 6);
    px(cx + 27, cy + 4, 4);

    flush();
    return canvas;
  };
})();
return leaf_insect_16bit;
},
function(){
const dung_beetle_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Glossy black-metallic dung beetle pushing a BIG round rolling brown sphere backward with its hind legs!
  const PAL = [
    [0, 0, 0],
    [18, 16, 24],      // 1: dark outline
    [32, 34, 44],      // 2: black metallic beetle shadow
    [56, 62, 78],      // 3: metallic blue-black base
    [102, 114, 142],   // 4: shiny steel-blue highlight
    [206, 222, 248],   // 5: crisp specular glint
    [68, 42, 26],      // 6: dung ball deep shadow
    [108, 68, 40],     // 7: dung ball shadow
    [148, 98, 56],     // 8: dung ball earthy brown base
    [186, 132, 78],    // 9: dung ball highlight
    [214, 168, 108],   // 10: tiny rotating straw/pebble specks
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
    const steps = 24;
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
    const pushBob = Math.sin(ph * 2) * 1.1;
    const kick = Math.sin(ph * 2) * 2.2;
    const walk = Math.sin(ph * 2) * 2.4;
    grid.fill(0);

    // BIG ROUND ROLLING BROWN BALL rotating smoothly clockwise on the RIGHT side as beetle pushes it!
    const bx = 46, by = 40, R = 16.5;
    ell(bx, by, R, R, (nx, ny) => {
      const light = -nx * 0.35 - ny * 0.65;
      // Compute surface texture coordinates rotating around sphere center!
      const ang = Math.atan2(ny, nx) - ph;
      const rad = Math.hypot(nx, ny);
      const sx = Math.cos(ang) * rad;
      const sy = Math.sin(ang) * rad;
      const bump = Math.sin(sx * 9) * Math.cos(sy * 9);
      const speck = (Math.abs(sx - 0.35) < 0.14 && Math.abs(sy + 0.35) < 0.14) ||
                    (Math.abs(sx + 0.45) < 0.15 && Math.abs(sy - 0.25) < 0.15) ||
                    (Math.abs(sx - 0.1) < 0.12 && Math.abs(sy - 0.55) < 0.12);
      if (speck) return light > 0 ? 10 : 6;
      if (bump > 0.55 && light > 0.1) return 9;
      if (bump < -0.55) return 6;
      if (light > 0.45) return 9;
      if (light > 0.05) return 8;
      return light > -0.4 ? 7 : 6;
    });

    // Black metallic SCARAB DUNG BEETLE positioned to the left, braced right-side/rear pushing the ball!
    // Front legs reaching down to ground walking rhythmically!
    tube([[15, 45 + pushBob], [11 + walk, 51], [8 + walk, 56]], u => 1.8 - u * 0.5, () => 2);
    tube([[21, 46 + pushBob], [19 - walk, 51], [17 - walk, 56]], u => 1.8 - u * 0.5, () => 3);
    // Hind legs raised UP and braced against the BIG rolling brown sphere!
    tube([[25, 36 + pushBob], [31, 31 - kick * 0.5], [35, 30 - kick * 0.7]], u => 1.8 - u * 0.4, () => 2);
    tube([[26, 40 + pushBob], [32, 37 + kick * 0.5], [36, 36 + kick * 0.7]], u => 2.0 - u * 0.5, () => 3);

    // Compact rounded glossy black-metallic beetle abdomen & thorax angled slightly upward toward ball!
    tube([[15, 44 + pushBob], [22, 40 + pushBob], [28, 37 + pushBob]], u => {
      return u < 0.55 ? 6.8 + u * 2 : 7.8 - (u - 0.55) * 4;
    }, (u, nx, ny) => {
      if (ny < -0.52) return 4;
      if (ny < -0.15) return 3;
      return 2;
    });
    // Crisp specular lacquer gleam streaks on beetle back!
    px(19, 36 + pushBob, 5);
    px(20, 35 + pushBob, 5);
    px(21, 35 + pushBob, 4);
    px(24, 34 + pushBob, 4);

    // Classic flat shovel-like head shield angled toward lower-left ground + subtle glint eye
    ell(11, 47 + pushBob, 4.2, 3.0, (nx, ny) => ny < -0.2 ? 4 : 2);
    px(10, 46 + pushBob, 5);
    px(8, 49 + pushBob, 3);

    flush();
    return canvas;
  };
})();
return dung_beetle_16bit;
}
]);
