window.pixelBatch("3801-16bit",[
function(){
const spinosaurus_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // 16bit palette: deep olive-brown reptile + vivid orange-brown sail
  const PAL = [
    [0, 0, 0],
    [28, 18, 30],      // 1: dark outline
    [40, 52, 34],      // 2: body deep shadow
    [58, 76, 48],      // 3: body shadow
    [82, 102, 62],     // 4: body base olive-brown
    [116, 134, 78],    // 5: body highlight
    [152, 166, 102],   // 6: body rim light
    [118, 96, 68],     // 7: belly shadow
    [172, 146, 106],   // 8: belly base tan
    [214, 190, 144],   // 9: belly light
    [104, 42, 24],     // 10: sail dark brown
    [164, 62, 24],     // 11: sail deep burnt orange
    [224, 98, 32],     // 12: sail vivid orange
    [252, 152, 54],    // 13: sail warm highlight
    [255, 206, 108],   // 14: sail rim glow
    [244, 240, 224],   // 15: teeth / glint / claws
    [250, 198, 56],    // 16: eye amber
    [178, 58, 66],     // 17: mouth inside
    [66, 54, 42],      // 18: spine rib / crest brown
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x) + 3, iy = Math.round(y) + 3;
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function strokeCrease(x, y, r) {
    const ix = Math.round(x), iy = Math.round(y);
    const rr = r * r;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (dx * dx + dy * dy <= rr) px(ix + dx, iy + dy, 1);
      }
    }
  }

  function tube(pts, rFn, colFn, outline = false) {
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
      const ri = Math.ceil(r + (outline ? 1 : 0));
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) {
            const nx = r > 0 ? dx / r : 0;
            const ny = r > 0 ? dy / r : 0;
            const c = colFn(t, nx, ny, cx + dx, cy + dy);
            if (c) px(cx + dx, cy + dy, c);
          } else if (outline && d <= r + 1.05) {
            px(cx + dx, cy + dy, 1);
          }
        }
      }
    }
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

  function bodyCol(t, nx, ny, x, y) {
    const shade = -nx * 0.25 - ny * 0.85;
    if (ny > 0.48 && t > 0.12 && t < 0.88) {
      return ny > 0.72 ? 7 : 8;
    }
    const band = ((Math.floor(x) + Math.floor(y * 0.5)) % 7 === 0) && ny < 0.3;
    if (shade > 0.52) return 6;
    if (shade > 0.18) return band ? 4 : 5;
    if (shade > -0.25) return band ? 3 : 4;
    return shade > -0.58 ? 3 : 2;
  }

  function drawLeg(hx, hy, kx, ky, fx, fy, dark) {
    const cBase = dark ? 3 : 4;
    const cHi = dark ? 4 : 5;
    const cSh = dark ? 2 : 3;
    tube([[hx, hy], [kx, ky]], t => 4.2 - t * 1.4, (t, nx, ny) => {
      if (ny < -0.25) return cHi;
      if (ny > 0.4) return cSh;
      return cBase;
    });
    tube([[kx, ky], [fx, fy]], t => 2.6 - t * 0.6, (t, nx, ny) => {
      return nx < -0.1 || ny < -0.2 ? cHi : (nx > 0.4 ? cSh : cBase);
    });
    // Foot + 3 claws
    ell(fx + 2, fy + 1, 3.6, 2, (nx, ny) => ny < -0.2 ? cHi : cSh);
    px(fx + 5, fy + 2, 15);
    px(fx + 4, fy + 1, 15);
    px(fx + 2, fy + 2, 15);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tailW = Math.sin(ph) * 3.0;
    const jawOpen = Math.max(0, Math.sin(ph - 0.6)) * 2.4;
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    grid.fill(0);

    // Back leg and back arm (darker for depth)
    drawLeg(30, 39 + bob, 26, 46 + bob, 28, 53, true);
    tube([[41, 39 + bob], [44, 44 + bob], [46, 46 + bob]], t => 1.5 - t * 0.3, () => 2);
    px(47, 46 + bob, 15);

    // Huge dorsal sail (behind dorsal spine line)
    for (let x = 18; x <= 41; x++) {
      const u = (x - 18) / 23;
      const arch = Math.sin(Math.pow(u, 0.88) * Math.PI);
      const topY = Math.round(35 + bob - arch * 20.5 - (u > 0.4 && u < 0.7 ? 1 : 0));
      const baseY = 34 + bob + Math.round(Math.sin(u * Math.PI) * 2);
      const spine = (x - 18) % 3 === 0;
      for (let y = topY; y <= baseY; y++) {
        const v = (baseY - y) / Math.max(1, baseY - topY);
        let c = 12;
        if (spine && v < 0.9) c = v > 0.65 ? 11 : 10;
        else if (v > 0.86) c = 14;
        else if (v > 0.66) c = 13;
        else if (v > 0.34) c = 12;
        else if (v > 0.14) c = 11;
        else c = 10;
        // Bold dark/brown banding across sail
        if (!spine && v > 0.2 && v < 0.75 && ((x + Math.floor(y * 0.4)) % 7 === 0)) c = 11;
        if (y === topY) c = 1;
        px(x, y, c);
      }
    }

    // Long undulating tail
    const tailPts = [
      [25, 37 + bob],
      [18, 37 + bob + tailW * 0.35],
      [11, 36 + bob + tailW * 0.75],
      [5, 35 + bob + tailW * 1.15]
    ];
    tube(tailPts, t => 5.2 * (1 - t * 0.72) + 0.6, (t, nx, ny, x, y) => {
      if (ny > 0.55) return 7;
      if (ny < -0.55) return 5;
      return bodyCol(t, nx, ny, x, y);
    });
    // Sail tail ridge hint
    for (let i = 0; i < 6; i++) {
      const tx = 19 - i * 1.8;
      const ty = 32.5 + bob + tailW * (i * 0.11);
      px(tx, ty, 11);
    }

    // Main muscular torso & neck
    const bodyPts = [
      [24, 37 + bob],
      [32, 37 + bob],
      [39, 36 + bob],
      [44, 31 + bob],
      [47, 27 + bob]
    ];
    tube(bodyPts, t => {
      if (t < 0.35) return 6.2 + t * 2.5;
      if (t < 0.65) return 7.1 - (t - 0.35) * 4.5;
      return 5.4 - (t - 0.65) * 3.8;
    }, bodyCol);

    // Cream tan belly plating crease
    for (let x = 23; x <= 41; x++) {
      const by = 41 + bob + Math.round(Math.sin((x - 23) / 18 * Math.PI) * 2.2);
      px(x, by - 1, 9);
      px(x, by, 8);
      px(x, by + 1, 7);
    }

    // Front crease separating foreground thigh from torso
    ell(31, 39 + bob, 5.2, 5.4, (nx, ny) => {
      if (nx * nx + ny * ny > 0.8 && ny > 0.1) return 1;
      return 0;
    });
    // Foreground hind leg
    drawLeg(32, 39 + bob, 29, 46 + bob, 33, 54, false);
    // Crease line on hip front edge
    for (let a = -0.3; a <= 1.2; a += 0.25) {
      px(32 + Math.cos(a) * 4.8, 39 + bob + Math.sin(a) * 4.5, 1);
    }

    // Foreground arm with 3 sharp claws
    tube([[41, 38 + bob], [44, 42 + bob], [46, 44 + bob]], t => 1.8 - t * 0.35, (t, nx, ny) => ny < 0 ? 5 : 3, true);
    px(48, 43 + bob, 15);
    px(48, 45 + bob, 15);
    px(47, 46 + bob, 15);

    // Head: long crocodile-like upper snout & lower hinged jaw
    const hx = 47, hy = 26 + bob;
    // Lower jaw (drops slightly)
    const jDrop = jawOpen;
    if (jDrop > 0.5) {
      for (let x = hx + 2; x <= hx + 13; x++) {
        const u = (x - (hx + 2)) / 11;
        px(x, hy + 2 + jDrop * u * 0.45, 17);
        px(x, hy + 3 + jDrop * u * 0.45, 17);
      }
    }
    tube([[hx + 1, hy + 2.5], [hx + 7, hy + 3.2 + jDrop * 0.5], [hx + 13.5, hy + 3.2 + jDrop]], t => 2.1 - t * 0.85, (t, nx, ny) => {
      if (ny > 0.35) return 7;
      return ny < -0.25 ? 8 : 4;
    }, false);
    // Lower teeth
    if (jDrop > 0.6) {
      for (let k = 0; k < 4; k++) {
        px(hx + 5 + k * 2, hy + 1.5 + jDrop * (0.35 + k * 0.16), 15);
      }
    }

    // Upper skull & long narrow croc snout with notch and crest
    tube([[hx - 1, hy], [hx + 4, hy + 0.2], [hx + 10, hy + 1.2], [hx + 14.5, hy + 1.2]], t => {
      if (t < 0.35) return 3.9 - t * 1.4;
      if (t < 0.72) return 2.8 - (t - 0.35) * 1.4;
      return 2.0;
    }, (t, nx, ny) => {
      if (ny < -0.55) return 6;
      if (ny < -0.1) return 5;
      if (ny > 0.45) return 3;
      return 4;
    });
    // Head crest bump
    px(hx + 1, hy - 4, 12);
    px(hx + 2, hy - 4, 13);
    px(hx + 3, hy - 3, 12);
    px(hx + 4, hy - 2, 11);
    // Nostril near tip
    px(hx + 12, hy + 0.2, 2);
    // Upper teeth along mouth line
    for (let k = 0; k < 5; k++) {
      px(hx + 5 + k * 2, hy + 2.8, 15);
    }
    // Fierce amber eye + slit pupil + white glint
    px(hx + 1, hy - 1, 1);
    px(hx + 2, hy - 1, 16);
    px(hx + 3, hy - 1, 1);
    px(hx + 2, hy - 2, 15);
    // Dorsal ridge spikes running onto neck
    px(42, 31 + bob, 11);
    px(44, 28 + bob, 11);
    px(45, 26 + bob, 10);

    // Clear 1px line along mouth gap if closed
    if (jDrop <= 0.5) {
      for (let x = hx + 3; x <= hx + 14; x++) px(x, hy + 2.4, 1);
    }

    // Sail base shadow line (no harsh line cutting the torso)
    for (let x = 20; x <= 40; x++) {
      px(x, 33 + bob, 10);
    }
    strokeCrease(47, 23 + bob, 0);

    flush();
    return canvas;
  };
})();
return spinosaurus_16bit;
},
function(){
const parasaurolophus_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Bright olive body + reddish-brown tubular crest
  const PAL = [
    [0, 0, 0],
    [28, 20, 32],      // 1: dark outline
    [52, 68, 32],      // 2: olive deep shadow
    [78, 102, 46],     // 3: olive shadow
    [118, 148, 62],    // 4: olive base
    [158, 186, 86],    // 5: olive highlight
    [198, 218, 128],   // 6: olive rim highlight
    [144, 128, 86],    // 7: belly shadow
    [206, 192, 138],   // 8: belly base cream
    [238, 228, 186],   // 9: belly light
    [78, 26, 22],      // 10: crest deep brown-red
    [136, 46, 32],     // 11: crest shadow
    [186, 72, 42],     // 12: crest base reddish-brown
    [224, 114, 62],    // 13: crest highlight
    [248, 168, 106],   // 14: crest rim
    [255, 250, 236],   // 15: eye glint
    [228, 198, 128],   // 16: beak tip
    [66, 56, 44],      // 17: hoof
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x) + 3, iy = Math.round(y) + 3;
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
            const nx = r > 0 ? dx / r : 0;
            const ny = r > 0 ? dy / r : 0;
            const c = colFn(t, nx, ny, cx + dx, cy + dy);
            if (c) px(cx + dx, cy + dy, c);
          }
        }
      }
    }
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

  function oliveCol(t, nx, ny, x, y) {
    const shade = -nx * 0.25 - ny * 0.8;
    const stripe = (Math.floor(x) % 5 === 0) && ny < 0.05 && ny > -0.55;
    if (ny > 0.52) return ny > 0.78 ? 7 : 8;
    if (shade > 0.52) return 6;
    if (shade > 0.2) return stripe ? 4 : 5;
    if (shade > -0.22) return stripe ? 3 : 4;
    return shade > -0.55 ? 3 : 2;
  }

  function drawLeg(hx, hy, kx, ky, fx, fy, dark) {
    const b = dark ? 3 : 4, h = dark ? 4 : 5, s = dark ? 2 : 3;
    tube([[hx, hy], [kx, ky]], t => 4.8 - t * 1.6, (t, nx, ny) => ny < -0.25 ? h : ny > 0.35 ? s : b);
    tube([[kx, ky], [fx, fy]], t => 2.8 - t * 0.6, (t, nx, ny) => nx < -0.2 ? h : nx > 0.35 ? s : b);
    ell(fx + 2, fy + 1, 3.6, 2.1, (nx, ny) => ny > 0.2 ? 17 : (ny < -0.2 ? h : b));
    px(fx + 5, fy + 1, 17);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const headBob = Math.sin(ph) * 2.8;
    const tailSway = Math.sin(ph - 1.1) * 2.2;
    const bodyBob = Math.sin(ph) * 0.6;
    grid.fill(0);

    // Background hind leg & front arm
    drawLeg(28, 37 + bodyBob, 25, 47 + bodyBob, 27, 56, true);
    tube([[41, 38 + bodyBob], [46, 43 + bodyBob], [48, 47]], t => 1.8 - t * 0.3, () => 2);
    px(49, 47, 17);

    // Long gently swaying tail
    tube([
      [25, 34 + bodyBob],
      [18, 36 + bodyBob + tailSway * 0.3],
      [11, 37 + bodyBob + tailSway * 0.7],
      [5, 36 + bodyBob + tailSway]
    ], t => 5.6 * (1 - t * 0.74) + 0.6, (t, nx, ny, x, y) => {
      if (ny > 0.55) return 7;
      if (ny < -0.55) return 6;
      // Subtle crest stripe echoing along tail top
      if (ny < -0.1 && Math.floor(x) % 4 === 0) return 3;
      return oliveCol(t, nx, ny, x, y);
    });

    // Main pear-shaped body & sweeping neck
    tube([
      [24, 34 + bodyBob],
      [33, 34 + bodyBob],
      [41, 34 + bodyBob],
      [46, 28 + headBob * 0.55],
      [50, 22 + headBob]
    ], t => {
      if (t < 0.35) return 7.4 + t * 2.2;
      if (t < 0.62) return 7.6 - (t - 0.35) * 6;
      return 5.2 - (t - 0.62) * 3.8;
    }, oliveCol);

    // Soft belly highlight patch
    ell(35, 40 + bodyBob, 7.5, 2.8, (nx, ny) => ny < -0.15 ? 9 : ny < 0.45 ? 8 : 7);

    // Reddish-brown dorsal accent marks
    for (let i = 0; i < 6; i++) {
      px(23 + i * 3, 27 + bodyBob + Math.round(i * 0.2), 11);
      px(24 + i * 3, 27 + bodyBob + Math.round(i * 0.2), 12);
    }

    // Foreground thigh & leg
    drawLeg(31, 38 + bodyBob, 29, 48 + bodyBob, 33, 56, false);
    // Crease separating foreground hip
    for (let a = -0.5; a <= 1.2; a += 0.22) {
      px(31 + Math.cos(a) * 5.2, 37 + bodyBob + Math.sin(a) * 4.9, 1);
    }

    // Foreground small arm with dark separation
    tube([[41, 36 + bodyBob], [44, 41 + bodyBob], [46, 46]], t => 2.1 - t * 0.4, (t, nx, ny) => ny < 0 ? 5 : 3);
    px(47, 46, 17);
    px(46, 47, 17);
    for (let y = 36; y <= 40; y++) px(39, y + bodyBob, 1);

    // Iconic long tubular crest sweeping backwards from head!
    const hx = 51, hy = 21 + headBob;
    tube([
      [hx + 2, hy - 1],
      [hx - 4, hy - 6 - headBob * 0.2],
      [hx - 12, hy - 10 - headBob * 0.45],
      [hx - 19, hy - 11 - headBob * 0.65]
    ], t => 3.1 - t * 0.9, (t, nx, ny) => {
      if (ny < -0.5) return 14;
      if (ny < -0.05) return 13;
      if (ny > 0.45) return 10;
      if (t > 0.85) return 10;
      return Math.floor(t * 10) % 3 === 0 ? 11 : 12;
    });
    // Dark crease under crest attachment
    px(hx - 1, hy - 3, 1);
    px(hx - 3, hy - 4, 1);

    // Head & duck-like rounded bill
    ell(hx + 1, hy + 0.5, 5.2, 4.0, (nx, ny) => {
      if (ny < -0.45) return 6;
      if (ny < 0.05) return 5;
      if (ny > 0.55) return 8;
      return 4;
    });
    // Duckbill snout extending right
    tube([[hx + 4, hy + 1], [hx + 9.5, hy + 3.2]], t => 3.0 - t * 0.8, (t, nx, ny) => {
      if (t > 0.68) return ny > 0.1 ? 7 : 16;
      return ny < -0.25 ? 5 : ny > 0.4 ? 8 : 4;
    });
    // Bill smile line & nostril
    for (let x = hx + 5; x <= hx + 11; x++) px(x, hy + 3.8, 1);
    px(hx + 8, hy + 1.5, 2);
    // Warm gentle eye with white glint
    px(hx + 1.5, hy - 0.5, 1);
    px(hx + 2.5, hy - 0.5, 1);
    px(hx + 1.5, hy + 0.5, 1);
    px(hx + 2.5, hy + 0.5, 1);
    px(hx + 1.5, hy - 0.5, 15);
    // Cheek blush mark
    px(hx + 4, hy + 2, 13);

    flush();
    return canvas;
  };
})();
return parasaurolophus_16bit;
},
function(){
const mosasaurus_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Deep blue-gray streamlined sea reptile + bright white belly + sharp teeth
  const PAL = [
    [0, 0, 0],
    [18, 22, 38],      // 1: dark outline
    [28, 44, 72],      // 2: blue-gray deep shadow
    [46, 72, 108],     // 3: blue-gray shadow
    [70, 106, 148],    // 4: blue-gray base
    [110, 150, 192],   // 5: blue-gray highlight
    [164, 200, 232],   // 6: dorsal wet specular
    [168, 186, 206],   // 7: belly cool shadow
    [216, 228, 240],   // 8: belly light
    [248, 252, 255],   // 9: pure white belly / teeth / glint
    [152, 46, 62],     // 10: mouth inner red
    [244, 192, 68],    // 11: fierce amber eye
    [34, 52, 82],      // 12: dark band markings
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x) + 3, iy = Math.round(y) + 3;
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function tube(pts, rFn, colFn) {
    const steps = 44;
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
            const nx = r > 0 ? dx / r : 0;
            const ny = r > 0 ? dy / r : 0;
            const c = colFn(t, nx, ny, cx + dx, cy + dy);
            if (c) px(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  function paddle(pts, rFn, dark) {
    tube(pts, rFn, (t, nx, ny) => {
      if (dark) return ny < -0.2 ? 3 : 2;
      if (ny < -0.35 && t < 0.7) return 5;
      if (ny > 0.35) return 2;
      return t > 0.75 ? 3 : 4;
    });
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
    const wave1 = Math.sin(ph) * 2.8;
    const wave2 = Math.sin(ph - 1.1) * 4.4;
    const jaw = Math.max(0, Math.sin(ph - 0.5)) * 2.5;
    const bodyY = 34 + Math.sin(ph) * 1.4;
    grid.fill(0);

    // Back far-side flippers (darker)
    paddle([[41, bodyY + 3], [38, bodyY + 12], [35, bodyY + 15]], t => 3.1 - t * 1.6, true);
    paddle([[27, bodyY + 3], [24, bodyY + 10], [21, bodyY + 12]], t => 2.5 - t * 1.3, true);

    // Tail fluke fin (crescent vertical shark-like fluke waving smoothly!)
    const tx = 8, ty = bodyY + wave2;
    for (let dy = -11; dy <= 10; dy++) {
      const v = Math.abs(dy) / 11;
      const w = Math.max(1, Math.round(3.6 * (1 - v * 0.72)));
      const backShift = Math.round(v * 3.5);
      for (let dx = -backShift; dx <= w - backShift; dx++) {
        let c = 4;
        if (dx < -backShift + 1) c = 2;
        else if (dy < -3) c = 5;
        else if (dy > 4) c = 3;
        px(tx + dx, ty + dy, c);
      }
    }

    // Main powerful sinuous body
    const spine = [
      [10, bodyY + wave2 * 0.85],
      [17, bodyY + wave1 * 0.9],
      [25, bodyY + wave1 * 0.25],
      [35, bodyY - 0.5],
      [44, bodyY - 1.2],
      [50, bodyY - 1.0]
    ];
    tube(spine, t => {
      if (t < 0.2) return 2.2 + t * 8;
      if (t < 0.65) return 3.8 + Math.sin((t - 0.2) / 0.45 * Math.PI * 0.78) * 4.4;
      return 7.4 - (t - 0.65) * 8.2;
    }, (t, nx, ny, x, y) => {
      // Countershading: crisp white belly below midline
      if (ny > 0.35 && t > 0.14) {
        if (ny > 0.72) return 7;
        return ny > 0.5 ? 8 : 9;
      }
      if (ny < -0.68) return 6;
      if (ny < -0.25) return 5;
      // Subtle tiger-like sea dorsal bands
      if (Math.floor(x) % 5 === 0 && ny < 0.1 && t > 0.2 && t < 0.82) return 12;
      return ny > 0.1 ? 3 : 4;
    });

    // Small dorsal ridge crest along back
    for (let x = 18; x <= 44; x += 2) {
      const yR = bodyY - 5 - Math.sin((x - 18) / 26 * Math.PI) * 3.4;
      px(x, yR, 6);
    }

    // Foreground sweeping paddle flippers with dark border crease
    paddle([[39, bodyY + 4], [34, bodyY + 13], [29, bodyY + 17]], t => 3.6 - t * 1.9, false);
    for (let dx = -3; dx <= 3; dx++) px(39 + dx, bodyY + 3, 1);
    paddle([[26, bodyY + 3], [21, bodyY + 11], [17, bodyY + 14]], t => 2.8 - t * 1.5, false);
    for (let dx = -2; dx <= 2; dx++) px(26 + dx, bodyY + 2, 1);

    // Long predator head & gaping jaws with sharp white teeth
    const hx = 48, hy = bodyY - 1.5;
    if (jaw > 0.4) {
      for (let x = hx + 2; x <= hx + 12; x++) {
        const u = (x - (hx + 2)) / 10;
        px(x, hy + 2 + jaw * u * 0.4, 10);
        px(x, hy + 3 + jaw * u * 0.4, 10);
      }
    }
    // Lower jaw
    tube([[hx + 1, hy + 2.5], [hx + 13, hy + 3.2 + jaw]], t => 2.2 - t * 0.9, (t, nx, ny) => ny > 0.15 ? 8 : 3);
    if (jaw > 0.5) {
      for (let k = 0; k < 4; k++) px(hx + 5 + k * 2, hy + 1.6 + jaw * (0.3 + k * 0.18), 9);
    }
    // Upper jaw / skull
    tube([[hx - 1, hy - 0.5], [hx + 7, hy - 0.2], [hx + 14.5, hy + 0.6]], t => 4.2 - t * 2.4, (t, nx, ny) => {
      if (ny < -0.5) return 6;
      if (ny < 0.05) return 5;
      return ny > 0.5 ? 3 : 4;
    });
    // Row of needle teeth on upper jaw
    for (let k = 0; k < 5; k++) px(hx + 4 + k * 2, hy + 2.2, 9);
    if (jaw <= 0.4) {
      for (let x = hx + 3; x <= hx + 14; x++) px(x, hy + 1.8, 1);
    }
    // Eye & brow ridge
    px(hx + 3, hy - 2.2, 2);
    px(hx + 4, hy - 2.2, 2);
    px(hx + 3, hy - 1.2, 11);
    px(hx + 4, hy - 1.2, 1);
    px(hx + 3, hy - 1.2, 9);
    px(hx + 12, hy - 0.2, 2);

    flush();
    return canvas;
  };
})();
return mosasaurus_16bit;
},
function(){
const archaeopteryx_16bit = (() => {
  const S = 70;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Reddish-brown & cream feathered wings, wing claws, long feathered tail, clear bird-dino head
  const PAL = [
    [0, 0, 0],
    [28, 18, 28],      // 1: outline
    [76, 30, 22],      // 2: rust deep shadow
    [128, 48, 30],     // 3: rust shadow
    [186, 78, 40],     // 4: rust base
    [228, 118, 62],    // 5: rust highlight
    [248, 174, 104],   // 6: warm rim highlight
    [156, 138, 112],   // 7: cream shadow
    [218, 202, 170],   // 8: cream base
    [250, 240, 218],   // 9: cream light / glint
    [48, 72, 62],      // 10: teal-slate deep shadow
    [78, 112, 92],     // 11: teal-slate base
    [126, 162, 134],   // 12: teal-slate highlight
    [250, 204, 66],    // 13: eye amber / beak tip
    [220, 182, 114],   // 14: talons / wing claws
    [40, 32, 36],      // 15: wing tip dark band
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

  function feather(x0, y0, x1, y1, w, colBase, colMid, tipDark, darkEdge) {
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      const r = w * Math.sin(Math.pow(t, 0.72) * Math.PI * 0.9 + 0.16);
      const ri = Math.ceil(r + (darkEdge ? 0.8 : 0));
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) {
            const c = tipDark && t > 0.78 ? 15 : (t > 0.42 ? colMid : colBase);
            px(cx + dx, cy + dy, c);
          } else if (darkEdge && d <= r + 0.75) {
            px(cx + dx, cy + dy, 1);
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
    const flap = Math.sin(ph);
    const lift = -Math.sin(ph) * 2.2;
    const tailWave = Math.sin(ph - 0.9) * 3.0;
    grid.fill(0);

    const cx = 36, cy = 36 + lift;

    // Far wing lifted cleanly UP-LEFT behind the body (keeps head clear!)
    const fwx = cx - 2, fwy = cy - 3;
    const fwAng = -2.2 + flap * 0.42;
    for (let k = 0; k < 5; k++) {
      const u = k / 4;
      const a = fwAng + u * 0.72;
      const len = 18 - u * 4.5;
      feather(fwx, fwy, fwx + Math.cos(a) * len, fwy + Math.sin(a) * len, 2.2, 3, 7, true, k === 4);
    }
    // Far wrist & claws
    const fwWristX = fwx + Math.cos(fwAng - 0.15) * 11;
    const fwWristY = fwy + Math.sin(fwAng - 0.15) * 11;
    tube([[fwx, fwy], [fwWristX, fwWristY]], u => 2.0 - u * 0.5, () => 4);
    px(fwWristX - 1, fwWristY - 2, 14);
    px(fwWristX + 1, fwWristY - 2, 9);

    // Long feathered frond tail sweeping down-left!
    for (let k = 0; k < 6; k++) {
      const u = (k + 1) / 7;
      const fx = cx - 5 - u * 22;
      const fy = cy + 4 + u * 16 + tailWave * u;
      feather(fx, fy, fx - 5, fy - 4.2, 1.8, 4, 8, true, false);
      feather(fx, fy, fx + 1, fy + 6.2, 1.8, 3, 8, true, false);
    }
    tube([
      [cx - 4, cy + 3],
      [cx - 14, cy + 10 + tailWave * 0.45],
      [cx - 27, cy + 20 + tailWave]
    ], u => 1.9 - u * 0.8, (u, nx, ny) => ny < 0 ? 5 : 3);

    // Tucked feathered legs & golden talons
    for (const dx of [-2, 3]) {
      tube([[cx - 2 + dx, cy + 6], [cx - 4 + dx, cy + 12], [cx - 1 + dx, cy + 17]], u => 1.5 - u * 0.3, () => 14);
      px(cx + 1 + dx, cy + 18, 14);
      px(cx - 1 + dx, cy + 18, 9);
    }

    // Sleek teal-slate neck + warm rust/cream torso
    tube([[cx - 5, cy + 3], [cx, cy + 1], [cx + 6, cy - 2], [cx + 11, cy - 7]], u => {
      if (u < 0.5) return 5.5;
      return 4.6 - (u - 0.5) * 3.8;
    }, (u, nx, ny) => {
      if (u > 0.65) return ny < -0.2 ? 12 : (ny > 0.35 ? 10 : 11);
      if (ny > 0.32) return 8;
      if (ny < -0.35) return 5;
      return 4;
    });

    // Clear expressive Archaeopteryx head facing right!
    const hx = cx + 12, hy = cy - 9;
    ell(hx, hy, 5.0, 4.2, (nx, ny) => ny < -0.35 ? 12 : (ny > 0.4 ? 10 : 11));
    // Cute spiky feather crest at back of skull
    px(hx - 5, hy - 3, 5);
    px(hx - 4, hy - 5, 6);
    px(hx - 2, hy - 4, 4);
    // Pointed dino-bird snout with tiny teeth
    tube([[hx + 3, hy], [hx + 9.5, hy + 1.4]], u => 2.6 - u * 1.4, (u, nx, ny) => {
      return ny < -0.25 ? 12 : (ny > 0.35 ? 10 : 11);
    });
    for (let x = hx + 4; x <= hx + 9; x++) px(x, hy + 1.6, 1);
    px(hx + 6, hy + 2.3, 9);
    px(hx + 8, hy + 2.2, 9);
    // Crisp bright amber eye with dark pupil & glint
    px(hx + 1, hy - 1, 13);
    px(hx + 2, hy - 1, 13);
    px(hx + 2, hy, 1);
    px(hx + 1, hy - 1, 9);

    // Near foreground wing sweeping right-and-down/up cleanly separated!
    const nwx = cx + 1, nwy = cy + 1;
    const nwAng = 0.85 - flap * 0.58;
    for (let k = 0; k < 6; k++) {
      const u = k / 5;
      const a = nwAng + u * 0.72;
      const len = 16 + (1 - u) * 5;
      feather(nwx, nwy, nwx + Math.cos(a) * len, nwy + Math.sin(a) * len, 2.2, 4, k < 3 ? 9 : 8, true, true);
    }
    const nwWristX = nwx + Math.cos(nwAng - 0.15) * 10;
    const nwWristY = nwy + Math.sin(nwAng - 0.15) * 10;
    tube([[nwx, nwy], [nwWristX, nwWristY]], u => 2.2 - u * 0.5, (u, nx, ny) => ny < 0 ? 6 : 4);
    px(nwWristX + 2, nwWristY - 1, 14);
    px(nwWristX + 3, nwWristY, 14);
    px(nwWristX + 1, nwWristY + 2, 9);

    flush();
    return canvas;
  };
})();
return archaeopteryx_16bit;
},
function(){
const trilobite_16bit = (() => {
  const S = 68;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Warm chestnut trilobed segmented armored shell + slender antennae + tiny rippling legs
  const PAL = [
    [0, 0, 0],
    [28, 18, 26],      // 1: outline
    [58, 30, 22],      // 2: shell deep shadow
    [96, 52, 32],      // 3: shell dark chestnut
    [138, 78, 44],     // 4: shell base brown
    [182, 114, 62],    // 5: shell warm highlight
    [224, 164, 96],    // 6: shell glossy specular rim
    [252, 220, 162],   // 7: bright glint
    [76, 46, 36],      // 8: leg dark
    [116, 74, 54],     // 9: leg mid
    [164, 108, 72],    // 10: antennae light
    [40, 28, 28],      // 11: dark compound eye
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

  function segColor(u, v) {
    // Three distinct longitudinal lobes (classic tri-lobite!)
    const absV = Math.abs(v);
    const onGroove = Math.abs(absV - 0.34) < 0.085;
    if (onGroove) return 2;
    const isCenter = absV < 0.34;
    const ribX = isCenter ? Math.sin(u * Math.PI) : 0.7;
    const dome = isCenter ? 1 - (absV / 0.34) : 1 - (absV - 0.34) / 0.66;
    const light = dome * 0.75 + (v < 0 ? 0.25 : -0.15) * ribX;
    if (light > 0.85) return 7;
    if (light > 0.62) return 6;
    if (light > 0.4) return 5;
    if (light > 0.22) return 4;
    return 3;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    grid.fill(0);

    // Slight oblique angle right-facing (3/4 top-down)
    const cx = 30, cy = 35;

    // Two long slender curved antennae swaying softly in front
    for (const side of [-1, 1]) {
      const sway = Math.sin(ph + (side > 0 ? 0.9 : 0)) * 2.6;
      const baseX = cx + 16;
      const baseY = cy + side * 4;
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const ax = baseX + u * 16;
        const ay = baseY + side * (u * u * 7) + sway * u * u;
        px(ax, ay, u > 0.65 ? 10 : 5);
        if (u < 0.3) px(ax, ay + 1, 3);
      }
    }

    // Tiny rippling legs peeking out underneath the lower side
    for (let s = 0; s < 8; s++) {
      const u = s / 7;
      const lx = cx - 17 + u * 29;
      const wave = Math.sin(ph * 2 - s * 0.85) * 1.6;
      const wScale = Math.sin(Math.pow(u, 0.78) * Math.PI * 0.88 + 0.12);
      const yBottom = cy + wScale * 13 + 1;
      for (let k = 0; k < 5; k++) {
        px(lx + wave * (k / 4) * 0.6 + k * 0.25, yBottom + k, k < 3 ? 8 : 9);
      }
      // Subtle top tips of far-side legs
      const yTop = cy - wScale * 12 - 1;
      const tip = Math.round(Math.sin(ph * 2 - s * 0.85 + Math.PI) * 0.8);
      px(lx + tip, yTop - 1, 8);
      px(lx + tip, yTop - 2, 9);
    }

    // Pygidium (tail shield) & 8 curved thoracic armor segments (3-lobed!)
    for (let s = 0; s < 9; s++) {
      const u = s / 8;
      const sx = cx - 19 + u * 31;
      const halfW = 13.5 * Math.sin(Math.pow(u, 0.72) * Math.PI * 0.76 + 0.28);
      for (let y = -Math.ceil(halfW); y <= Math.ceil(halfW); y++) {
        const v = y / halfW;
        const absV = Math.abs(v);
        // Curve backward towards outer edge
        const backCurve = -(absV * absV) * 3.5;
        for (let dx = -1; dx <= 2; dx++) {
          let c = segColor(u, v);
          if (dx === -1) c = 2; // dark overlap seam between plates
          else if (dx === 2 && v < 0.2) c = Math.min(6, c + 1);
          px(sx + dx + backCurve, cy + y, c);
        }
      }
    }

    // Rounded crescent cephalon (head shield) with cheek spines
    const hx = cx + 11;
    for (let dy = -14; dy <= 14; dy++) {
      const v = dy / 14;
      const frontX = Math.round(Math.sqrt(Math.max(0, 1 - v * v)) * 11);
      for (let dx = -1; dx <= frontX; dx++) {
        const u = dx / Math.max(1, frontX);
        // Central glabella bulge + flat cheeks
        let c = 4;
        if (Math.abs(v) < 0.33 && dx > 0 && dx < frontX - 2) {
          c = v < -0.1 ? 6 : (v < 0.15 ? 5 : 3);
        } else if (Math.abs(Math.abs(v) - 0.34) < 0.08) {
          c = 2;
        } else {
          c = v < -0.2 ? 5 : (v > 0.5 ? 2 : 4);
        }
        if (dx === frontX || (Math.abs(v) > 0.85)) c = Math.min(c, 3);
        if (dx === frontX - 1 && v < 0.25 && v > -0.75) c = 6;
        px(hx + dx, cy + dy, c);
      }
    }
    // Sweeping genal spines on back corners of head shield
    for (let side of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        px(hx - 1 - k * 1.1, cy + side * (13.5 + k * 0.45), k < 3 ? 4 : 3);
      }
    }
    // Crescent dark compound eyes on cheeks
    for (const side of [-1, 1]) {
      const ey = cy + side * 6;
      px(hx + 3, ey - 1, 11);
      px(hx + 4, ey, 11);
      px(hx + 3, ey + 1, 11);
      px(hx + 3, ey, 7);
    }

    flush();
    return canvas;
  };
})();
return trilobite_16bit;
},
function(){
const anomalocaris_16bit = (() => {
  const S = 68;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Red-orange flattened body, undulating lateral flaps, stalked compound eyes, 2 segmented front appendages
  const PAL = [
    [0, 0, 0],
    [28, 16, 26],      // 1: dark outline
    [98, 28, 20],      // 2: deep shadow
    [154, 48, 26],     // 3: red-orange shadow
    [214, 78, 34],     // 4: red-orange base
    [244, 126, 52],    // 5: bright orange highlight
    [255, 186, 98],    // 6: glossy rim highlight
    [255, 232, 178],   // 7: specular glint
    [120, 44, 48],     // 8: fin shadow edge
    [186, 86, 72],     // 9: fin translucent base
    [238, 152, 112],   // 10: fin light ripple
    [36, 36, 58],      // 11: compound eye dark
    [96, 134, 172],    // 12: compound eye gleam
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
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
    const bob = Math.sin(ph) * 1.4;
    grid.fill(0);

    const cy = 34 + bob;

    // Fan-shaped three-pair tail fluke at back left
    for (let k = 0; k < 3; k++) {
      const ang = -0.65 + k * 0.65 + Math.sin(ph - 2.0) * 0.14;
      const fx = 14 - Math.cos(ang) * 9;
      const fy = cy + Math.sin(ang) * 12;
      tube([[15, cy], [fx, fy]], u => 1.5 + Math.sin(u * Math.PI) * 2.2, (u, nx, ny) => u > 0.7 ? 8 : (ny < 0 ? 5 : 4));
    }

    // 10 pairs of undulating lateral swimming flaps (wave propagates front-to-back!)
    for (let i = 0; i < 10; i++) {
      const u = i / 9; // 0 = rear, 1 = front
      const x = 16 + u * 27;
      const wave = Math.sin(ph * 2 - (1 - u) * 5.2);
      const flapLen = 7.5 + Math.sin(u * Math.PI * 0.85) * 6.5;

      // Upper row of side flaps
      const uyTip = cy - 4 - flapLen + wave * 3.0;
      tube([[x, cy - 3], [x - 1, uyTip]], r => 2.5 - r * 0.7, (r, nx, ny) => {
        if (wave > 0.3) return r > 0.6 ? 10 : 5;
        return r > 0.6 ? 9 : 4;
      });
      // Lower row of side flaps (foreground side)
      const lyTip = cy + 4 + flapLen + wave * 3.2;
      tube([[x, cy + 3], [x - 1, lyTip]], r => 2.7 - r * 0.7, (r, nx, ny) => {
        if (wave > 0.25) return r > 0.5 ? 10 : 5;
        if (wave < -0.3) return r > 0.5 ? 8 : 3;
        return r > 0.5 ? 9 : 4;
      });
    }

    // Segmented flat central red-orange body
    for (let x = 14; x <= 48; x++) {
      const u = (x - 14) / 34;
      const halfH = Math.max(2.2, 6.8 * Math.sin(Math.pow(u, 0.7) * Math.PI * 0.82 + 0.2));
      const isSeam = ((x - 14) % 4 === 0) && u > 0.08 && u < 0.86;
      for (let dy = -Math.ceil(halfH); dy <= Math.ceil(halfH); dy++) {
        const v = dy / halfH;
        let c = 4;
        if (isSeam) c = 2;
        else if (v < -0.62) c = 6;
        else if (v < -0.18) c = 5;
        else if (v > 0.58) c = 2;
        else if (v > 0.22) c = 3;
        px(x, cy + dy, c);
      }
    }
    // Glossy center ridge highlight
    for (let x = 20; x <= 45; x++) {
      if ((x - 14) % 4 !== 0) px(x, cy - 2, 6);
    }
    px(42, cy - 2, 7);
    px(43, cy - 2, 7);

    // Prominent stalked compound eyes on head
    for (const side of [-1, 1]) {
      const ex = 47 + (side > 0 ? 1 : -1);
      const ey = cy + side * 7.5;
      tube([[46, cy + side * 3], [ex, ey]], () => 1.3, () => 3);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5.5) {
            px(ex + dx, ey + dy, (dx < 0 && dy < 0) ? 12 : 11);
          }
        }
      }
      px(ex - 1, ey - 1, 7);
    }

    // Two curved segmented grasping frontal appendages!
    for (const side of [-1, 1]) {
      const flex = Math.sin(ph + side * 0.4) * 1.4;
      const pts = [
        [48, cy + side * 2.2],
        [54, cy + side * 3.5 + flex * 0.4],
        [59, cy + side * 2.0 + flex * 0.9],
        [61, cy + side * 5.2 + flex * 1.2]
      ];
      tube(pts, u => 1.9 - u * 0.7, (u, nx, ny) => {
        if (Math.floor(u * 8) % 2 === 0 && u > 0.15) return 2;
        return ny < 0 ? 5 : 4;
      });
      // Little grasping inner spines along appendages
      px(55, cy + side * 5 + flex * 0.5, 6);
      px(58, cy + side * 5 + flex * 0.8, 6);
    }

    flush();
    return canvas;
  };
})();
return anomalocaris_16bit;
},
function(){
const dimetrodon_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Sandy brown quadruped + huge deep red & ochre dorsal sail
  const PAL = [
    [0, 0, 0],
    [30, 18, 28],      // 1: dark outline
    [82, 56, 36],      // 2: sand brown deep shadow
    [126, 88, 52],     // 3: sand brown shadow
    [172, 126, 74],    // 4: sand brown base
    [214, 168, 106],   // 5: sand brown highlight
    [244, 210, 148],   // 6: light rim highlight
    [206, 182, 134],   // 7: belly cream
    [88, 20, 22],      // 8: sail deep dark red
    [148, 34, 30],     // 9: sail deep red
    [204, 62, 34],     // 10: sail bright red-orange
    [218, 152, 56],    // 11: sail ochre base
    [248, 204, 98],    // 12: sail ochre glow
    [252, 246, 226],   // 13: teeth / claws / eye glint
    [244, 188, 48],    // 14: amber eye
    [148, 46, 52],     // 15: mouth hint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x) + 2, iy = Math.round(y) + 2;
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

  function drawLeg(sx, sy, stepX, liftY, dark) {
    const b = dark ? 2 : 4, h = dark ? 3 : 5, s = dark ? 2 : 3;
    const fx = sx + stepX;
    const fy = 52 - liftY;
    tube([[sx, sy], [sx + stepX * 0.5, sy + 5 - liftY * 0.5], [fx, fy]], t => 3.2 - t * 0.7, (t, nx, ny) => ny < -0.25 ? h : ny > 0.3 ? s : b);
    tube([[fx - 1, fy], [fx + 3, fy + 1]], () => 1.5, () => dark ? 2 : 3);
    px(fx + 5, fy + 1, 13);
    px(fx + 4, fy + 2, 13);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 2.2;
    const walk = Math.sin(ph);
    const bodyBob = Math.abs(Math.sin(ph)) * 1.1;
    grid.fill(0);

    const by = 42 - bodyBob;

    // Back legs (alternating phase)
    drawLeg(25, by + 3, -walk * 3.2, Math.max(0, -walk) * 2.2, true);
    drawLeg(43, by + 2, walk * 3.2, Math.max(0, walk) * 2.2, true);

    // Huge semicircular deep red & ochre dorsal sail with spine tilt!
    for (let x = 18; x <= 46; x++) {
      const u = (x - 18) / 28;
      const h = Math.sin(Math.pow(u, 0.92) * Math.PI) * 26;
      const topY = Math.round(by - 2 - h);
      const baseY = Math.round(by - 1);
      for (let y = topY; y <= baseY; y++) {
        const v = (baseY - y) / Math.max(1, baseY - topY);
        const shiftX = Math.round(tilt * v);
        const rib = ((x - 18) % 3 === 0);
        let c = 10;
        if (rib) c = v > 0.65 ? 9 : 8;
        else if (v > 0.72) c = v > 0.87 ? 12 : 11;
        else if (v > 0.45) c = ((Math.floor(x / 3) % 2 === 0) ? 10 : 11);
        else if (v > 0.18) c = 9;
        else c = 8;
        if (y === topY && !rib) c = 12;
        px(x + shiftX, y, c);
      }
    }

    // Long tapering tail dragging slightly back-left
    tube([
      [21, by + 1],
      [13, by + 4 + Math.sin(ph - 0.8) * 1.4],
      [5, by + 6 + Math.sin(ph - 1.5) * 2.2]
    ], t => 4.2 * (1 - t * 0.76) + 0.5, (t, nx, ny, x) => {
      if (ny > 0.55) return 7;
      if (ny < -0.45) return 5;
      return Math.floor(x) % 4 === 0 && ny < 0 ? 3 : 4;
    });

    // Squat powerful quadrupedal torso
    tube([[21, by + 1], [31, by], [42, by + 0.5], [49, by - 0.5]], t => {
      if (t < 0.25) return 5.2 + t * 4;
      if (t < 0.75) return 6.2;
      return 6.2 - (t - 0.75) * 6;
    }, (t, nx, ny, x) => {
      if (ny > 0.52) return 7;
      if (ny < -0.55) return 6;
      if (ny < -0.1) return Math.floor(x) % 5 === 0 ? 3 : 5;
      return ny > 0.22 ? 2 : 4;
    });

    // Dark crease along base of sail
    for (let x = 20; x <= 44; x++) px(x, by - 4, 1);

    // Foreground legs (opposite alternating walk phase)
    drawLeg(23, by + 3, walk * 3.5, Math.max(0, walk) * 2.4, false);
    drawLeg(41, by + 2, -walk * 3.5, Math.max(0, -walk) * 2.4, false);

    // Heavy iconic Dimetrodon head & toothed mouth
    const hx = 48, hy = by - 2;
    tube([[hx - 1, hy], [hx + 6, hy + 0.5], [hx + 12, hy + 2.5]], t => 4.4 - t * 1.4, (t, nx, ny) => {
      if (ny < -0.48) return 6;
      if (ny < 0.05) return 5;
      if (ny > 0.52) return 2;
      return 4;
    });
    // Jaw line + iconic protruding fangs
    for (let x = hx + 3; x <= hx + 13; x++) px(x, hy + 3.8, 1);
    px(hx + 6, hy + 4.4, 13);
    px(hx + 8, hy + 4.4, 13);
    px(hx + 10, hy + 4.2, 13);
    px(hx + 12, hy + 2, 2);
    // Amber eye with dark brow & glint
    px(hx + 2, hy - 2.2, 2);
    px(hx + 3, hy - 2.2, 2);
    px(hx + 2, hy - 1.2, 14);
    px(hx + 3, hy - 1.2, 14);
    px(hx + 3, hy - 0.2, 1);
    px(hx + 2, hy - 1.2, 13);

    flush();
    return canvas;
  };
})();
return dimetrodon_16bit;
},
function(){
const dodo_bird_16bit = (() => {
  const S = 68;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Blue-gray plump dodo, white fluffy tail tuft, big hooked yellow beak, short flapping wings
  const PAL = [
    [0, 0, 0],
    [28, 22, 36],      // 1: dark outline
    [52, 62, 82],      // 2: blue-gray deep shadow
    [84, 98, 124],     // 3: blue-gray shadow
    [126, 142, 168],   // 4: blue-gray base
    [168, 184, 206],   // 5: blue-gray highlight
    [206, 218, 232],   // 6: light rim
    [248, 248, 246],   // 7: pure white tail / catchlight
    [216, 220, 224],   // 8: white shadow
    [176, 118, 28],    // 9: beak shadow ochre
    [234, 174, 42],    // 10: beak golden yellow
    [255, 222, 86],    // 11: beak bright highlight
    [72, 64, 62],      // 12: dark hooked beak tip
    [186, 132, 68],    // 13: foot dark
    [228, 174, 88],    // 14: foot base
    [204, 152, 124],   // 15: pale face skin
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
    const headShift = Math.sin(ph) * 2.1;
    const flap = Math.sin(ph * 2) * 3.0;
    const bob = Math.sin(ph * 2) * 0.6;
    grid.fill(0);

    const cx = 31, cy = 38 + bob;

    // Two sturdy golden legs & webbed/clawed feet
    for (const [lx, dark] of [[28, true], [34, false]]) {
      const c = dark ? 13 : 14;
      for (let y = 49; y <= 57; y++) {
        px(lx, y, c);
        px(lx + 1, y, dark ? 13 : 10);
      }
      ell(lx + 2, 57, 4.2, 1.5, (nx, ny) => ny > 0.1 ? 13 : c);
    }

    // Fluffy white curly tail tuft on rear left!
    const tailSway = Math.sin(ph) * 1.2;
    ell(14, 31 + bob + tailSway, 5.5, 4.2, (nx, ny) => ny < -0.2 ? 7 : (ny > 0.45 ? 8 : 7));
    ell(12, 27 + bob + tailSway, 3.6, 3.2, (nx, ny) => ny > 0.4 ? 8 : 7);
    ell(16, 26 + bob + tailSway, 3.2, 2.8, () => 7);
    // Cute feather crease inside tuft
    px(13, 30 + bob + tailSway, 8);
    px(15, 29 + bob + tailSway, 8);

    // Plump round blue-gray body!
    ell(cx, cy, 15.5, 13.5, (nx, ny, x, y) => {
      const light = -nx * 0.35 - ny * 0.72;
      if (ny > 0.42 && nx > -0.25) return ny > 0.75 ? 5 : 6; // pale round belly
      const tuft = (Math.floor(x) + Math.floor(y)) % 9 === 0 && ny > 0;
      if (light > 0.58) return 6;
      if (light > 0.25) return tuft ? 4 : 5;
      if (light > -0.2) return tuft ? 3 : 4;
      return light > -0.58 ? 3 : 2;
    });

    // Cute curved neck rising to round head (bobs back and forth)
    const hx = 40 + headShift, hy = 20 + Math.abs(headShift) * 0.4;
    tube([[36, 32 + bob], [38 + headShift * 0.5, 26], [hx, hy + 2]], t => 6.4 - t * 1.2, (t, nx, ny) => {
      if (nx < -0.3) return 5;
      if (nx > 0.45) return 3;
      return ny < -0.2 ? 5 : 4;
    });

    // Round dodo head
    ell(hx, hy, 7.6, 6.8, (nx, ny) => {
      if (nx > 0.28 && ny > -0.25 && ny < 0.45) return 15; // pale bare face patch
      if (ny < -0.55) return 6;
      if (ny < -0.1) return 5;
      return ny > 0.45 ? 3 : 4;
    });

    // Huge iconic hooked golden-yellow beak!
    tube([[hx + 5, hy - 1], [hx + 12.5, hy + 0.2], [hx + 15.5, hy + 4.2]], t => {
      if (t < 0.55) return 3.6 + Math.sin(t * Math.PI) * 1.2;
      return 3.4 - (t - 0.55) * 4.5;
    }, (t, nx, ny) => {
      if (t > 0.72) return 12; // dark hooked tip
      if (ny < -0.42) return 11;
      if (ny > 0.4) return 9;
      return 10;
    });
    // Beak smile seam & nostril
    for (let x = hx + 5; x <= hx + 13; x++) px(x, hy + 2.2, 1);
    px(hx + 8, hy - 0.6, 9);

    // Friendly round black eye with bright white glint
    px(hx + 2, hy - 1.5, 1);
    px(hx + 3, hy - 1.5, 1);
    px(hx + 2, hy - 0.5, 1);
    px(hx + 3, hy - 0.5, 1);
    px(hx + 2, hy - 1.5, 7);

    // Cute tiny flapping wing on side!
    const wy = 37 + bob - flap * 0.8;
    const wx = 27;
    ell(wx, wy, 7.4, 4.6, (nx, ny) => {
      if (ny > 0.62) return 2;
      if (ny < -0.4) return 5;
      return nx > 0.3 ? 3 : 4;
    });
    // Wing feather tip scallops + dark crease around top/bottom
    for (let dx = -6; dx <= 6; dx += 3) px(wx + dx, wy + 3, 2);
    for (let a = 0.2; a <= Math.PI - 0.2; a += 0.25) {
      px(wx + Math.cos(a) * 7.6, wy + Math.sin(a) * 4.8, 1);
    }

    flush();
    return canvas;
  };
})();
return dodo_bird_16bit;
},
function(){
const pachycephalosaurus_16bit = (() => {
  const S = 68;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Earthy brown bipedal dinosaur + thick ivory rounded skull dome with bony rim spikes
  const PAL = [
    [0, 0, 0],
    [30, 18, 28],      // 1: dark outline
    [66, 40, 28],      // 2: brown deep shadow
    [104, 64, 40],     // 3: brown shadow
    [146, 94, 56],     // 4: brown base
    [186, 128, 78],    // 5: brown highlight
    [224, 174, 114],   // 6: light rim highlight
    [168, 146, 114],   // 7: belly shadow
    [214, 194, 154],   // 8: belly base
    [152, 134, 108],   // 9: dome shadow
    [214, 198, 166],   // 10: dome base ivory
    [244, 232, 204],   // 11: dome bright highlight
    [255, 252, 240],   // 12: dome specular glint / claws
    [248, 192, 54],    // 13: amber eye
    [104, 44, 30],     // 14: rust dorsal stripe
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

  function drawLeg(hx, hy, kx, ky, fx, fy, dark) {
    const b = dark ? 3 : 4, h = dark ? 4 : 5, s = dark ? 2 : 3;
    tube([[hx, hy], [kx, ky]], t => 4.8 - t * 1.6, (t, nx, ny) => ny < -0.2 ? h : ny > 0.35 ? s : b);
    tube([[kx, ky], [fx, fy]], t => 2.5 - t * 0.6, (t, nx, ny) => nx < -0.2 ? h : nx > 0.35 ? s : b);
    ell(fx + 2, fy + 1, 3.8, 1.8, (nx, ny) => ny > 0.1 ? s : b);
    px(fx + 6, fy + 1, 12);
    px(fx + 5, fy + 2, 12);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    // Head-butt lunge forward and pull back, tail balances!
    const lunge = Math.max(0, Math.sin(ph)) * 3.8;
    const lean = Math.sin(ph) * 1.2;
    grid.fill(0);

    // Background leg & tiny arm
    drawLeg(30, 38, 26, 47, 29, 55, true);
    tube([[41 + lean, 38], [45 + lean, 42]], () => 1.5, () => 2);
    px(46 + lean, 43, 12);

    // Stiff counterbalancing tail extending straight-left
    tube([
      [28, 35 - lean * 0.3],
      [18, 34 - lean * 0.8],
      [6, 33 - lean * 1.8]
    ], t => 4.8 * (1 - t * 0.72) + 0.5, (t, nx, ny, x) => {
      if (ny > 0.55) return 7;
      if (ny < -0.5) return Math.floor(x) % 4 === 0 ? 14 : 6;
      return ny > 0.1 ? 3 : 4;
    });

    // Horizontal ramming torso & forward-thrust neck
    tube([
      [27, 35],
      [35, 34 + lean * 0.2],
      [43 + lunge * 0.5, 32 + lean * 0.8],
      [49 + lunge * 0.9, 29 + lean * 1.1]
    ], t => {
      if (t < 0.35) return 6.4 + t * 1.6;
      if (t < 0.7) return 6.8 - (t - 0.35) * 4;
      return 5.1 - (t - 0.7) * 3.2;
    }, (t, nx, ny, x) => {
      if (ny > 0.52) return ny > 0.78 ? 7 : 8;
      if (ny < -0.55) return Math.floor(x) % 4 === 0 ? 14 : 6;
      if (ny < -0.1) return 5;
      return ny > 0.2 ? 3 : 4;
    });

    // Foreground powerful leg
    drawLeg(32, 38, 29, 47, 34, 56, false);
    for (let a = -0.5; a <= 1.2; a += 0.22) {
      px(32 + Math.cos(a) * 5.0, 38 + Math.sin(a) * 4.7, 1);
    }

    // Foreground tucked arm
    tube([[41 + lean * 0.5, 36], [44 + lean * 0.5, 41], [46 + lean * 0.5, 42]], t => 1.8 - t * 0.3, (t, nx, ny) => ny < 0 ? 5 : 3);
    px(47 + lean * 0.5, 43, 12);
    px(39 + lean * 0.5, 37, 1);
    px(39 + lean * 0.5, 38, 1);

    // Sculpted head tilted low for ramming + huge thick IVORY DOME!
    const hx = 49 + lunge, hy = 29 + lean * 1.1;
    // Lower face / beak snout (clean lighter shading so eye & jaw read sharply!)
    tube([[hx - 1, hy + 1.5], [hx + 7.5, hy + 3.5]], t => 4.0 - t * 1.4, (t, nx, ny) => ny > 0.45 ? 3 : (ny < -0.15 ? 5 : 4));
    for (let x = hx + 3; x <= hx + 9; x++) px(x, hy + 4.0, 1);
    // Huge rounded thick ivory helmet dome on top of head!
    ell(hx + 0.5, hy - 3.0, 6.4, 5.2, (nx, ny) => {
      const l = -nx * 0.25 - ny * 0.85;
      if (l > 0.72) return 12;
      if (l > 0.3) return 11;
      if (l > -0.25) return 10;
      return 9;
    });
    // Row of small bony knobs rimming the back/side of the dome
    px(hx - 6, hy - 2.5, 10);
    px(hx - 5, hy - 0.5, 9);
    px(hx - 3, hy + 0.5, 10);
    // Subtle shaded seam separating dome base from brow
    for (let x = hx - 2; x <= hx + 4; x++) px(x, hy + 0.5, 9);
    // Bright amber eye tucked cleanly under dome
    px(hx + 2, hy + 1.5, 13);
    px(hx + 3, hy + 1.5, 13);
    px(hx + 3, hy + 2.5, 1);
    px(hx + 2, hy + 1.5, 12);

    flush();
    return canvas;
  };
})();
return pachycephalosaurus_16bit;
},
function(){
const therizinosaurus_16bit = (() => {
  const S = 68;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Fluffy reddish-brown & cream feathered body, long neck, 3 gigantic white scythe claws per arm!
  const PAL = [
    [0, 0, 0],
    [30, 18, 28],      // 1: dark outline
    [78, 30, 22],      // 2: rust deep shadow
    [128, 48, 32],     // 3: rust shadow
    [182, 74, 42],     // 4: rust base
    [224, 118, 64],    // 5: rust highlight
    [248, 174, 106],   // 6: rust rim
    [164, 146, 118],   // 7: cream shadow
    [220, 204, 172],   // 8: cream base
    [250, 242, 220],   // 9: cream light
    [194, 204, 214],   // 10: claw cool shadow
    [232, 240, 246],   // 11: claw white base
    [255, 255, 255],   // 12: claw glint / eye highlight
    [242, 188, 58],    // 13: beak / amber eye
    [146, 116, 78],    // 14: legs dark tan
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

  function drawClaws(hx, hy, lift, dark) {
    // Three distinct spaced curved white scythe claws with crisp dark separation!
    for (let k = 0; k < 3; k++) {
      const a = -0.55 + k * 0.48 - lift * 0.14;
      const len = 14.5 - k * 1.1;
      const mx = hx + Math.cos(a) * len * 0.55;
      const my = hy + Math.sin(a) * len * 0.55 - 1.2;
      const ex = hx + Math.cos(a + 0.28) * len;
      const ey = hy + Math.sin(a + 0.28) * len + 1.8;
      // Thin dark backing seam so each scythe stands out individually
      tube([[hx, hy + k * 1.1], [mx, my], [ex, ey]], t => 1.55 * (1 - t * 0.72) + 0.65, () => 1);
      tube([[hx, hy + k * 1.1], [mx, my], [ex, ey]], t => 1.15 * (1 - t * 0.72) + 0.2, (t, nx, ny) => {
        if (dark) return t > 0.35 ? 11 : 10;
        return ny < 0 ? 12 : (t < 0.3 ? 10 : 11);
      });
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
    const neckSway = Math.sin(ph) * 2.8;
    const armL = Math.max(0, Math.sin(ph)) * 1.8;
    const armR = Math.max(0, Math.sin(ph + Math.PI)) * 1.8;
    grid.fill(0);

    // Back arm raised behind chest + 3 huge scythe claws!
    const baX = 43, baY = 33 - armR * 3.5;
    tube([[36, 32], [baX, baY]], t => 2.1 - t * 0.4, () => 3);
    drawClaws(baX + 1, baY, armR, true);

    // Back sturdy feathered leg
    tube([[28, 43], [27, 50], [29, 57]], t => 3.8 - t * 1.4, (t) => t > 0.65 ? 14 : 2);
    ell(31, 58, 3.6, 1.5, () => 14);

    // Fluffy feathered tail fan pointing left
    tube([[24, 41], [15, 44], [9, 46]], t => 5.0 * (1 - t * 0.55) + 0.8, (t, nx, ny) => {
      if (t > 0.55) return ny < 0 ? 8 : 7;
      return ny < -0.3 ? 5 : 4;
    });
    // Feathery jagged tufts
    px(10, 42, 6);
    px(8, 44, 8);
    px(7, 46, 7);

    // Large fluffy pear-shaped upright belly body
    ell(30, 39, 10.5, 11.2, (nx, ny, x, y) => {
      if (nx > 0.15 && ny > -0.35) return ny > 0.5 ? 7 : (nx > 0.45 ? 9 : 8);
      const fluff = (Math.floor(x) + Math.floor(y)) % 7 === 0;
      if (ny < -0.45) return 6;
      if (ny < 0.05) return fluff ? 4 : 5;
      return ny > 0.5 ? 2 : 3;
    });

    // Long graceful upright feathered neck
    const hx = 39 + neckSway, hy = 13;
    tube([
      [33, 30],
      [35 + neckSway * 0.4, 21],
      [hx, hy + 2]
    ], t => 4.2 - t * 1.2, (t, nx, ny) => {
      if (nx > 0.28) return nx > 0.6 ? 7 : 8;
      return nx < -0.4 ? 5 : 4;
    });

    // Small head with feathered crest & slender beak
    ell(hx + 1, hy, 4.4, 3.6, (nx, ny) => ny < -0.35 ? 6 : (ny > 0.4 ? 8 : 5));
    // Feathered crest behind head
    px(hx - 4, hy - 2, 5);
    px(hx - 3, hy - 4, 6);
    px(hx - 1, hy - 4, 5);
    // Beak
    tube([[hx + 4, hy], [hx + 8, hy + 1.5]], t => 1.8 - t * 0.9, () => 13);
    // Eye
    px(hx + 2, hy - 0.5, 1);
    px(hx + 2, hy - 0.5, 12);
    px(hx + 2.8, hy - 0.5, 1);

    // Foreground sturdy leg
    tube([[31, 43], [31, 50], [34, 57]], t => 4.1 - t * 1.5, (t, nx, ny) => t > 0.65 ? 14 : (nx < 0 ? 4 : 3));
    ell(36, 58, 3.8, 1.6, () => 14);
    for (let x = 28; x <= 35; x++) px(x, 45, 1);

    // Foreground arm holding 3 HUGE iconic curved white scythe claws!
    const faX = 41, faY = 36 - armL * 3.8;
    tube([[32, 34], [37, 36 - armL * 2], [faX, faY]], t => 2.8 - t * 0.6, (t, nx, ny) => ny < -0.2 ? 5 : 4);
    for (let y = 31; y <= 36; y++) px(30, y, 1);
    drawClaws(faX + 1, faY, armL, false);

    flush();
    return canvas;
  };
})();
return therizinosaurus_16bit;
}
]);
