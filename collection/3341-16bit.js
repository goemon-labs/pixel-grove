window.pixelBatch("3341-16bit",[
function(){
const gelatinouscube_16bit = (() => {
  // ゼラチンキューブ　12fps・48コマ
  const S = 74;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 40, 60],      // 1: deep aqua-slate outline
    [28, 108, 148],    // 2: deep jelly shadow
    [54, 168, 206],    // 3: mid cyan jelly
    [118, 218, 240],   // 4: bright translucent cyan
    [186, 242, 252],   // 5: pale glossy rim
    [244, 254, 255],   // 6: pure white jelly shine
    [168, 162, 152],   // 7: bone shadow
    [232, 224, 210],   // 8: ivory bone
    [255, 250, 240],   // 9: bone highlight
    [104, 66, 44],     // 10: rusty blade dark brown
    [156, 94, 54],     // 11: rust orange patch
    [154, 164, 178],   // 12: iron blade steel
    [212, 222, 232],   // 13: sword glint
    [138, 106, 56],    // 14: bronze hilt
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function seg(x0, y0, x1, y1, r, c0, c1) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      disc(x, y, r, c0);
      if (c1) setPx(x - 0.5, y - 0.5, c1);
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
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Subtle jelly squash & wobble leaning forward-back
    const jigX = Math.sin(phase * 2) * 2.4;
    const sqY = Math.cos(phase * 2) * 1.8;
    const cx = 36.5;

    // 3/4 oblique isometric cube vertices (back-top, front-top, bottom)
    const T_B = [cx - 1 + jigX, 11 + sqY];
    const T_L = [14 + jigX * 0.7, 22 + sqY * 0.7];
    const T_R = [59 + jigX * 0.7, 22 + sqY * 0.7];
    const T_F = [cx - 1 + jigX * 0.9, 34 + sqY * 0.4];

    const B_L = [14, 48 - sqY * 0.4];
    const B_R = [59, 48 - sqY * 0.4];
    const B_F = [cx - 1, 61 - sqY * 0.6];

    const topFace = [T_B, T_R, T_F, T_L];
    const leftFace = [T_L, T_F, B_F, B_L];
    const rightFace = [T_F, T_R, B_R, B_F];

    // Pass 1: Back translucent jelly cube interior fill with subtle dithering
    for (let y = 9; y <= 64; y++) {
      for (let x = 11; x <= 62; x++) {
        const check = ((x + y) & 1) === 0;
        if (insideQuad(x, y, topFace)) {
          setPx(x, y, check ? 5 : 4);
        } else if (insideQuad(x, y, leftFace)) {
          setPx(x, y, check ? 4 : 3);
        } else if (insideQuad(x, y, rightFace)) {
          setPx(x, y, check ? 3 : 2);
        }
      }
    }

    // Internal floating debris 1: White femur bone tilting slightly inside!
    const bt = Math.sin(phase) * 0.14;
    const bx = 29 + jigX * 0.45, by = 40 + Math.sin(phase * 2) * 1.4;
    const bdx = Math.cos(0.45 + bt) * 8.5, bdy = Math.sin(0.45 + bt) * 8.5;
    seg(bx - bdx, by - bdy, bx + bdx, by + bdy, 1.85, 7, 8);
    seg(bx - bdx, by - bdy, bx + bdx, by + bdy, 1.0, 8, 9);
    // Bone rounded knob ends
    disc(bx - bdx - 1.2, by - bdy + 1.0, 2.0, 7); disc(bx - bdx + 1.0, by - bdy - 1.2, 2.0, 9);
    disc(bx - bdx - 0.8, by - bdy + 0.6, 1.3, 8); disc(bx - bdx + 0.8, by - bdy - 0.8, 1.3, 9);
    disc(bx + bdx + 1.2, by + bdy - 1.0, 2.0, 7); disc(bx + bdx - 1.0, by + bdy + 1.2, 2.0, 8);
    disc(bx + bdx + 0.8, by + bdy - 0.6, 1.3, 9); disc(bx + bdx - 0.6, by + bdy + 0.8, 1.3, 8);

    // Internal floating debris 2: Small rusty sword floating diagonally right!
    const swx = 46 + jigX * 0.4, swy = 38 - Math.sin(phase * 2) * 1.3;
    const sa = -0.95 - bt * 0.8;
    const sx0 = swx - Math.cos(sa) * 9, sy0 = swy - Math.sin(sa) * 9;
    const sx1 = swx + Math.cos(sa) * 9, sy1 = swy + Math.sin(sa) * 9;
    // Sword blade (iron + rust blotches)
    for (let i = 0; i <= 18; i++) {
      const p = i / 18;
      const px = sx0 + (sx1 - sx0) * p;
      const py = sy0 + (sy1 - sy0) * p;
      const isRust = (i >= 4 && i <= 6) || (i >= 11 && i <= 13);
      disc(px, py, p < 0.82 ? 1.4 : 0.9, isRust ? 10 : 12);
      setPx(px - 0.4, py - 0.4, isRust ? 11 : 13);
    }
    // Crossguard & hilt
    const gx = sx0 + Math.cos(sa) * 2.5, gy = sy0 + Math.sin(sa) * 2.5;
    const nx = -Math.sin(sa), ny = Math.cos(sa);
    seg(gx - nx * 4, gy - ny * 4, gx + nx * 4, gy + ny * 4, 1.1, 10, 14);
    seg(gx, gy, gx - Math.cos(sa) * 4.5, gy - Math.sin(sa) * 4.5, 1.0, 10, 14);

    // Internal suspended tiny jelly bubbles
    const bubbles = [
      { ox: -14, oy: -4, r: 2.0 }, { ox: 12, oy: 7, r: 1.8 },
      { ox: -3, oy: -12, r: 1.6 }, { ox: 16, oy: -8, r: 1.5 },
      { ox: -10, oy: 12, r: 1.4 },
    ];
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const by2 = 38 + b.oy + Math.sin(phase * 2 + i * 1.4) * 1.4;
      disc(cx + b.ox + jigX * 0.4, by2, b.r, 5);
      setPx(cx + b.ox + jigX * 0.4 - 0.5, by2 - 0.5, 6);
    }

    // Pass 2: Glossy translucent top & side edge highlights (creates crisp gelatin cube glass feel!)
    seg(T_B[0], T_B[1], T_L[0], T_L[1], 1.1, 5, 6);
    seg(T_B[0], T_B[1], T_R[0], T_R[1], 1.1, 5, 6);
    seg(T_L[0], T_L[1], T_F[0], T_F[1], 1.3, 5, 6);
    seg(T_R[0], T_R[1], T_F[0], T_F[1], 1.1, 4, 6);
    seg(T_F[0], T_F[1], B_F[0], B_F[1], 1.2, 4, 6);
    seg(T_L[0], T_L[1], B_L[0], B_L[1], 1.1, 4, 5);
    seg(T_R[0], T_R[1], B_R[0], B_R[1], 1.0, 2, 4);
    seg(B_L[0], B_L[1], B_F[0], B_F[1], 1.0, 2, 3);
    seg(B_R[0], B_R[1], B_F[0], B_F[1], 1.0, 2, 3);

    // Big glossy diagonal specular shine band on top & front-left face!
    seg(22 + jigX * 0.7, 22, 33 + jigX * 0.8, 17, 1.3, 5, 6);
    seg(19 + jigX * 0.5, 31, 19 + jigX * 0.3, 41, 1.1, 5, 6);
    setPx(19 + jigX * 0.2, 44, 6);

    // 1px deep aqua-slate outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gelatinouscube_16bit;
},
function(){
const tentaclemage_16bit = (() => {
  // 深淵の触手魔導士　12fps・48コマ
  const S = 74;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 12, 34],      // 1: deep plum-black outline
    [48, 22, 74],      // 2: dark abyssal robe
    [88, 40, 128],     // 3: mid mystic purple robe
    [138, 72, 186],    // 4: vivid purple mantle / head
    [186, 124, 224],   // 5: bright lavender highlight
    [224, 184, 246],   // 6: crisp specular head rim
    [176, 122, 38],    // 7: antique gold trim shadow
    [244, 198, 76],    // 8: bright gold collar trim
    [206, 26, 48],     // 9: sharp crimson eye glow
    [255, 118, 122],   // 10: eye core spark
    [66, 30, 88],      // 11: tentacle shadow
  ];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function flushPart(withOutline) {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) {
          grid[i] = tmp[i];
        } else if (withOutline && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) {
          grid[i] = 1;
        }
      }
    }
    tmp.fill(0);
  }

  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    tmp[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) pset(cx + dx, cy + dy, c);
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const c = fn(nx, ny, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const bob = Math.sin(phase) * 2.6;
    grid.fill(0);
    tmp.fill(0);

    const cx = 36.5;

    // 1. Flowing tattered floating purple robe body
    for (let y = Math.round(28 + bob); y <= Math.round(62 + bob); y++) {
      const v = (y - (28 + bob)) / 34; // 0 shoulder -> 1 hem
      const sway = Math.sin(phase + v * 2.2) * (1.2 + v * 2.6);
      const halfW = 9.5 + v * 12.5;
      const xL = Math.round(cx - halfW + sway * 0.5);
      const xR = Math.round(cx + halfW + sway * 0.5);
      for (let x = xL; x <= xR; x++) {
        const uR = (x - (xL + xR) * 0.5) / halfW; // -1..1
        // Tattered jagged floating bottom hem!
        const tat = Math.sin(uR * 8.5 + phase) * 3.0;
        if (v > 0.86 && y > 58 + bob + tat) continue;
        // Flowing robe drapery folds
        const fold = Math.sin(uR * 5.2) * 0.5 + 0.5;
        let c = 3;
        if (uR < -0.55 || fold < 0.25) c = 2;
        else if (uR > 0.45 && fold > 0.55) c = 4;
        if (v > 0.72 && fold < 0.4) c = 2;
        // Ornate gold center hem sash ribbon
        if (Math.abs(uR - 0.14) < 0.14 && v > 0.1) c = uR > 0.12 ? 8 : 7;
        pset(x, y, c);
      }
    }
    flushPart(true);

    // 2. High flared mystic shoulder collar with gold trim framing head!
    ell(cx - 1, 29 + bob, 16.5, 6.2, (nx, ny) => {
      if (ny > 0.25) return ny > 0.65 ? 7 : 8;
      return nx < -0.3 ? 2 : nx > 0.45 ? 4 : 3;
    });
    flushPart(true);

    // 3. Raised hooded floating mantle / cloak arms tucked in mystical pose
    ell(cx - 13, 36 + bob, 6.0, 9.0, (nx, ny) => nx < 0 ? 2 : 3);
    ell(cx + 12, 36 + bob, 6.0, 8.8, (nx, ny) => nx > 0.4 ? 5 : ny < 0 ? 4 : 3);
    flushPart(true);

    // 4. Bulbous octopus mage head facing right!
    ell(cx + 1, 19 + bob, 12.2, 10.6, (nx, ny) => {
      const dome = Math.hypot(nx - 0.15, ny + 0.15);
      if (ny > 0.55) return 11;
      if (nx < -0.45) return 3;
      if (dome < 0.42 && ny < 0) return 6;
      if (dome < 0.72 && nx > -0.1) return 5;
      return 4;
    });
    // Back octopus cranial bulge crest
    ell(cx - 7, 17 + bob, 6.5, 7.2, (nx, ny) => nx < -0.3 ? 2 : ny < -0.3 ? 4 : 3);
    // Subtle dark mantle ridge stripe across head
    ell(cx + 5, 13 + bob, 4.0, 2.2, () => 6);
    flushPart(true);

    // 5. Sharp glowing crimson eyes facing right
    // Left eye (farther slightly smaller)
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 2; dx++) {
        pset(cx + 9 + dx, 20 + bob + dy, dy === 0 && dx >= 0 ? 10 : 9);
      }
    }
    // Right/front eye (prominent fierce slanted glow)
    for (let dy = -1; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 3) continue;
        pset(cx + 3 + dx, 21 + bob + dy, (dx >= 0 && dy === 0) ? 10 : 9);
      }
    }
    flushPart(false);

    // 6. Four wriggling purple mouth tentacles curling below face!
    const tents = [
      { ox: -1, len: 18, amp: 2.8, ph: 0.0, w: 2.2 },
      { ox: 3,  len: 21, amp: 3.2, ph: 1.4, w: 2.4 },
      { ox: 7,  len: 20, amp: 3.0, ph: 2.9, w: 2.3 },
      { ox: 11, len: 16, amp: 2.6, ph: 4.3, w: 2.0 },
    ];
    for (let k = 0; k < tents.length; k++) {
      const tn = tents[k];
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const p = i / steps;
        const x = cx + tn.ox + Math.sin(p * 4.5 + phase * 2 + tn.ph) * tn.amp * p + p * 2.5;
        const y = 25 + bob + p * tn.len;
        const w = tn.w * (1 - p * 0.65);
        disc(x, y, Math.max(0.55, w), 11);
        disc(x + 0.35, y - 0.25, Math.max(0.45, w * 0.68), 4);
        if (p < 0.72) pset(x + 0.6, y - 0.3, 5);
      }
    }
    flushPart(true);

    // Crisp outer silhouette finish
    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tentaclemage_16bit;
},
function(){
const owlbear_16bit = (() => {
  // アウルベア　12fps・48コマ
  const S = 74;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 20, 16],      // 1: deep bark-black outline
    [68, 42, 26],      // 2: dark bear fur shadow
    [116, 72, 42],     // 3: rich bear brown mid
    [164, 108, 62],    // 4: lit brown fur highlight
    [176, 152, 118],   // 5: owl feather ruff shade
    [224, 204, 168],   // 6: cream owl face ruff
    [252, 240, 212],   // 7: bright brow tuft
    [206, 134, 34],    // 8: beak dark gold
    [254, 198, 62],    // 9: sharp owl beak gold
    [244, 154, 34],    // 10: fierce amber eye
    [228, 224, 212],   // 11: sharp ivory claw
    [255, 255, 244],   // 12: claw specular tip
  ];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function flushPart() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) grid[i] = 1;
      }
    }
    tmp.fill(0);
  }

  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    tmp[iy * S + ix] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const c = fn(nx, ny, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
  }

  function clawSet(fx, fy, dx, dy) {
    // 3 crisp curved ivory claws!
    for (let k = -1; k <= 1; k++) {
      const cx = fx + k * 3.0;
      const cy = fy + Math.abs(k) * 0.8;
      for (let s = 0; s <= 4; s++) {
        pset(cx + dx * s * 0.65, cy + dy * s * 0.75, s >= 3 ? 12 : 11);
        if (s < 3) pset(cx + dx * s * 0.65, cy + dy * s * 0.75 - 1, 11);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const breath = Math.sin(phase * 2) * 1.6;
    const clawShift = Math.sin(phase * 2 - 0.6) * 1.8;
    grid.fill(0);
    tmp.fill(0);

    // 1. Far hind leg & far foreleg (dark shaded behind torso)
    ell(21, 51, 7.5, 10.5, (nx, ny) => ny > 0.5 ? 2 : 2);
    clawSet(24, 58, 1.2, 0.3);
    flushPart();

    ell(48, 48 + clawShift * 0.4, 7.0, 9.5, () => 2);
    clawSet(53, 55 + clawShift * 0.4, 1.4, 0.4);
    flushPart();

    // 2. Massive hunched bear torso with shaggy fur shoulder hump (NO wings!)
    ell(31, 40 - breath * 0.6, 20.5, 15.0 + breath * 0.4, (nx, ny, x, y) => {
      if (ny > 0.48) return 2;
      if (nx < -0.55) return 2;
      // Layered fur tuft bands
      if (ny < -0.4 && Math.sin(x * 0.8 + y * 0.4) > 0) return 4;
      if (nx > 0.35 && ny > -0.2) return 4;
      return 3;
    });
    // Fluffy lighter chest belly ruff
    ell(41, 45 - breath * 0.4, 10.5, 7.8, (nx, ny) => ny > 0.4 ? 5 : 6);
    flushPart();

    // 3. Sturdy near hind leg
    ell(24, 53, 8.2, 9.0, (nx, ny) => nx < -0.35 || ny > 0.5 ? 2 : ny < -0.2 ? 4 : 3);
    clawSet(28, 60, 1.2, 0.25);
    flushPart();

    // 4. Bulky near foreleg raised slightly menacingly adjusting claw stance!
    ell(43, 46 + breath * 0.4 + clawShift, 7.8, 11.2, (nx, ny) => {
      if (nx < -0.4 || ny > 0.5) return 2;
      return nx > 0.2 && ny < 0.2 ? 4 : 3;
    });
    clawSet(49, 55 + breath * 0.4 + clawShift, 1.5, 0.35);
    flushPart();

    // 5. Owl feathered collar ruff & head facing right!
    ell(43, 27 - breath, 12.2, 11.8, (nx, ny, x, y) => {
      const feather = Math.sin(Math.atan2(ny, nx) * 7.0) * 0.12;
      if (Math.hypot(nx, ny) > 0.9 + feather && ny > 0.1) return 5;
      if (ny > 0.45) return 5;
      if (nx < -0.35) return 3;
      if (ny < -0.3 && nx > -0.1) return 7;
      return 6;
    });
    // Iconic brow ear feather tufts flanking owl head
    for (let j = 0; j < 7; j++) {
      pset(37 - j * 0.7, 17 - breath - j * 0.9, j > 3 ? 7 : 4);
      pset(38 - j * 0.7, 17 - breath - j * 0.9, j > 3 ? 6 : 3);
      pset(48 - j * 0.2, 16 - breath - j * 0.9, j > 3 ? 7 : 6);
      pset(49 - j * 0.2, 16 - breath - j * 0.9, 5);
    }
    flushPart();

    // 6. Sharp hooked golden owl beak facing right
    for (let dy = -3; dy <= 5; dy++) {
      const w = dy <= 0 ? 7 + dy : Math.max(1, 7 - dy * 1.45);
      for (let dx = 0; dx <= Math.round(w); dx++) {
        pset(53 + dx, 27 - breath + dy, dy > 1 ? 8 : dx < 3 ? 9 : 8);
      }
    }
    // Fierce owl eye + dark brow slit
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        pset(48 + dx, 24 - breath + dy, (dx === 1 && dy === 0) ? 1 : dy === -1 ? 2 : 10);
      }
    }
    pset(47, 23 - breath, 7);
    flushPart();

    // Render to canvas
    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return owlbear_16bit;
},
function(){
const mandrake_16bit = (() => {
  // 叫ぶマンドレイク　12fps・36コマ
  const S = 74;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 22, 16],      // 1: deep bark-black outline
    [82, 52, 30],      // 2: dark root shadow
    [136, 92, 54],     // 3: warm brown root mid
    [184, 134, 82],    // 4: lit woody highlight
    [216, 172, 114],   // 5: pale belly highlight
    [28, 76, 36],      // 6: deep leaf forest shade
    [54, 146, 56],     // 7: vivid sprout green
    [122, 206, 78],    // 8: bright fresh leaf light
    [188, 242, 128],   // 9: sunny leaf specular
    [98, 24, 34],      // 10: dark screaming mouth
    [216, 68, 76],     // 11: inner tongue red
  ];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function flushPart() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) grid[i] = 1;
      }
    }
    tmp.fill(0);
  }

  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    tmp[iy * S + ix] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const c = fn(nx, ny, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
  }

  function drawLeaf(bx, by, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const steps = Math.ceil(len * 1.4);
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const w = Math.sin(Math.pow(p, 0.72) * Math.PI) * wid;
      const wi = Math.ceil(w);
      for (let j = -wi; j <= wi; j++) {
        const px = bx + ca * p * len + nx * j;
        const py = by + sa * p * len + ny * j;
        let c = 7;
        if (Math.abs(j) < 0.6 && p < 0.85) c = 6; // leaf center vein
        else if (j < 0 && p > 0.25 && p < 0.8) c = p > 0.55 ? 9 : 8;
        else if (j > 0.6 * w) c = 6;
        pset(px, py, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    // Rapid screaming vibration tremble cycling sharply!
    const scream = u < 0.72;
    const vibX = scream ? Math.sin(phase * 12) * 1.5 : 0;
    const vibY = scream ? Math.cos(phase * 12) * 0.8 : 0;
    const leafWhip = scream ? Math.sin(phase * 9) * 0.34 : Math.sin(phase * 2) * 0.08;
    grid.fill(0);
    tmp.fill(0);

    const cx = 36.5 + vibX;
    const by = 40 + vibY;

    // 1. Three lush fresh green crown leaves sprouting & shaking wildly!
    drawLeaf(cx - 2, by - 13, -2.25 + leafWhip, 18.5, 5.2);
    drawLeaf(cx + 2, by - 13, -0.88 - leafWhip, 18.5, 5.2);
    drawLeaf(cx,     by - 14, -1.57 + leafWhip * 0.85, 21.0, 5.8);
    flushPart();

    // 2. Stubby raised waving root arms
    const armLift = scream ? Math.sin(phase * 9) * 2.5 : 0;
    for (let s = 0; s <= 12; s++) {
      const p = s / 12;
      ell(cx - 12 - p * 8, by + 2 - p * 6 + armLift, 2.8 * (1 - p * 0.45), 2.8 * (1 - p * 0.45), (_, ny) => ny < 0 ? 4 : 2);
      ell(cx + 12 + p * 8, by + 2 - p * 6 - armLift, 2.8 * (1 - p * 0.45), 2.8 * (1 - p * 0.45), (_, ny) => ny < 0 ? 4 : 2);
    }
    flushPart();

    // 3. Cute gnarled root-legs splayed outward at bottom
    for (let s = 0; s <= 12; s++) {
      const p = s / 12;
      ell(cx - 5 - p * 6, by + 11 + p * 12, 3.8 * (1 - p * 0.55), 3.2, (nx) => nx < 0 ? 4 : 2);
      ell(cx + 5 + p * 6, by + 11 + p * 12, 3.8 * (1 - p * 0.55), 3.2, (nx) => nx < 0 ? 4 : 2);
    }
    // Dangling tiny side root whisker tendrils
    for (let s = 1; s <= 7; s++) {
      pset(cx - 10 + Math.sin(s + phase * 4), by + 16 + s, s > 4 ? 2 : 3);
      pset(cx + 11 - Math.sin(s + phase * 4), by + 16 + s, s > 4 ? 2 : 3);
    }
    flushPart();

    // 4. Chunky bulbous brown root humanoid body/head
    ell(cx, by + 1, 13.5, 16.0, (nx, ny, x, y) => {
      if (ny > 0.55) return 2;
      if (nx > 0.48) return 2;
      if (Math.hypot(nx + 0.25, ny + 0.25) < 0.48) return 5;
      if (nx < -0.1 && ny < 0.2) return 4;
      // organic subtle root crease texture
      if (Math.abs(ny - 0.1) < 0.08 && Math.abs(nx) > 0.55) return 2;
      return 3;
    });
    // Green stem collar rim wrapping top of head
    ell(cx, by - 13, 6.2, 2.5, (_, ny) => ny < 0 ? 8 : 6);
    flushPart();

    // 5. Expressive face: squeezed shut wincing eyes + wide-open screaming mouth!
    if (scream) {
      // > < squeezed eyes
      pset(cx - 6, by - 4, 1); pset(cx - 5, by - 3, 1); pset(cx - 6, by - 2, 1);
      pset(cx + 6, by - 4, 1); pset(cx + 5, by - 3, 1); pset(cx + 6, by - 2, 1);
      // Wide-open dark oval screaming mouth with tongue!
      ell(cx, by + 4, 4.6, 5.2, (_, ny) => ny > 0.35 ? 11 : 10);
    } else {
      // Quiet blink-rest face
      pset(cx - 5, by - 3, 1); pset(cx - 5, by - 2, 1);
      pset(cx + 5, by - 3, 1); pset(cx + 5, by - 2, 1);
      ell(cx, by + 4, 2.5, 1.5, () => 10);
    }
    flushPart();

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mandrake_16bit;
},
function(){
const dryad_16bit = (() => {
  // 森の精霊ドライアド　12fps・48コマ
  const S = 74;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [26, 22, 18],      // 1: deep bark-plum outline
    [88, 56, 36],      // 2: wood branch antler shadow
    [138, 94, 58],     // 3: warm bark skin mid
    [186, 138, 92],    // 4: lit bark-tan skin highlight
    [24, 72, 38],      // 5: deep forest moss shadow
    [48, 138, 58],     // 6: lush emerald hair / dress
    [108, 198, 76],    // 7: fresh young leaf light
    [182, 238, 126],   // 8: sunny leaf specular
    [244, 194, 74],    // 9: tiny woodland flower gold
    [255, 250, 238],   // 10: eye glint
  ];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function flushPart() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) grid[i] = 1;
      }
    }
    tmp.fill(0);
  }

  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    tmp[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) pset(cx + dx, cy + dy, c);
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const c = fn(nx, ny, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, r, c0, c1) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      disc(x, y, r, c0);
      if (c1) pset(x - 0.3, y - 0.3, c1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const sway = Math.sin(phase) * 2.4;
    const bob = Math.sin(phase * 2) * 0.8;
    const blink = (t === 30 || t === 31);
    grid.fill(0);
    tmp.fill(0);

    const cx = 37;

    // 1. Delicate forked wood branch antlers crowned with tiny fluttering leaves!
    seg(cx - 2, 18 + bob, cx - 10, 10 + bob, 1.3, 2, 3);
    seg(cx - 7, 13 + bob, cx - 13, 14 + bob, 0.9, 2, 3);
    seg(cx + 3, 18 + bob, cx + 12, 10 + bob, 1.3, 2, 3);
    seg(cx + 8, 13 + bob, cx + 14, 15 + bob, 0.9, 2, 3);
    // Tiny young green antler leaves fluttering in breeze
    disc(cx - 11 + sway * 0.4, 9 + bob, 2.5, 7); pset(cx - 12 + sway * 0.4, 8 + bob, 8);
    disc(cx - 14 + sway * 0.4, 14 + bob, 2.0, 6);
    disc(cx + 12 + sway * 0.4, 9 + bob, 2.6, 7); pset(cx + 11 + sway * 0.4, 8 + bob, 8);
    disc(cx + 15 + sway * 0.4, 15 + bob, 2.1, 7);
    flushPart();

    // 2. Flowing long emerald green leaf hair cascading behind head in breeze!
    for (let y = Math.round(17 + bob); y <= Math.round(47 + bob); y++) {
      const v = (y - (17 + bob)) / 30;
      const hx = cx - 4 - v * 9 + Math.sin(phase + v * 2.4) * (1.2 + v * 2.5);
      const hw = 4.6 + Math.sin(v * Math.PI) * 3.5;
      ell(hx, y, hw, 2.2, (nx) => nx < -0.35 ? 5 : nx > 0.35 ? 7 : 6);
    }
    flushPart();

    // 3. Slender woody legs standing gracefully
    seg(cx - 2, 48, cx - 3, 62, 2.1, 2, 3);
    seg(cx + 3, 48, cx + 5, 62, 2.1, 3, 4);
    flushPart();

    // 4. Airy moss & young-leaf petal skirt dress fluttering softly in breeze!
    for (let y = Math.round(35 + bob); y <= Math.round(54 + bob); y++) {
      const v = (y - (35 + bob)) / 19;
      const drift = sway * v * 0.9;
      const hw = 5.0 + v * 9.5;
      for (let x = Math.round(cx - hw + drift); x <= Math.round(cx + hw + drift); x++) {
        const uD = (x - (cx + drift)) / hw;
        const petal = Math.abs(Math.sin(uD * Math.PI * 2.5)) * 3.2;
        if (v > 0.78 && y > 50 + bob + petal) continue;
        let c = 6;
        if (uD < -0.45) c = 5;
        else if (uD > 0.35 && v < 0.75) c = 7;
        else if (v < 0.25) c = 7;
        if (v > 0.8 && Math.abs(uD) < 0.25) c = 8;
        pset(x, y, c);
      }
    }
    // Tiny gold flower accent at waist sash
    disc(cx + 3, 38 + bob, 1.8, 9);
    flushPart();

    // 5. Slender bark-tan upper torso & gentle arms
    ell(cx, 32 + bob, 4.8, 6.2, (nx) => nx < -0.35 ? 2 : nx > 0.3 ? 4 : 3);
    seg(cx + 3, 30 + bob, cx + 9, 36 + bob + sway * 0.25, 1.6, 3, 4);
    flushPart();

    // 6. Serene face facing right with leaf bangs & blinking eye
    ell(cx + 1, 22 + bob, 6.2, 6.6, (nx, ny) => nx < -0.4 ? 2 : ny < -0.25 || nx > 0.3 ? 4 : 3);
    // Emerald leafy bangs curving gracefully over forehead
    ell(cx - 1, 17 + bob, 6.8, 3.6, (nx) => nx > 0.2 ? 8 : nx > -0.3 ? 7 : 6);
    if (blink) {
      pset(cx + 3, 23 + bob, 1); pset(cx + 4, 23 + bob, 1);
    } else {
      pset(cx + 4, 22 + bob, 1); pset(cx + 4, 23 + bob, 1);
      pset(cx + 5, 22 + bob, 10);
    }
    flushPart();

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dryad_16bit;
},
function(){
const gnoll_16bit = (() => {
  // ハイエナ戦士ノール　12fps・48コマ
  const S = 74;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 20, 16],      // 1: dark bark-black outline
    [98, 66, 40],      // 2: dark hyena coat shadow / spots
    [156, 112, 68],    // 3: warm spotted hyena tan
    [206, 164, 108],   // 4: lit tan fur highlight
    [66, 42, 28],      // 5: ragged leather armor dark
    [118, 72, 42],     // 6: ragged leather strap brown
    [76, 84, 98],      // 7: iron cleaver dark shadow
    [146, 158, 178],   // 8: heavy cleaver steel
    [224, 232, 242],   // 9: razor steel glint / fangs
    [234, 134, 38],    // 10: fierce amber eye
    [194, 58, 62],     // 11: snarling mouth red
  ];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function flushPart() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) grid[i] = 1;
      }
    }
    tmp.fill(0);
  }

  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    tmp[iy * S + ix] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const c = fn(nx, ny, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, r, fn) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      ell(x, y, r, r, typeof fn === "function" ? fn : () => fn);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const pant = Math.sin(phase * 3) * 1.5; // heavy menacing panting!
    const weapTilt = Math.sin(phase * 2) * 1.8;
    grid.fill(0);
    tmp.fill(0);

    // 1. Far digitigrade leg + shaggy tail
    seg(22, 46, 15, 42 + pant * 0.4, 3.0, 2);
    seg(26, 46, 22, 54, 4.2, 2);
    seg(22, 54, 24, 62, 3.2, 2);
    seg(24, 62, 28, 63, 2.5, 2);
    flushPart();

    // 2. Hunched spotted hyena torso with dark dorsal mane & ragged leather armor!
    ell(31, 37 - pant * 0.5, 13.0, 12.2 + pant * 0.3, (nx, ny, x, y) => {
      // Hyena coat spots
      const sp = ((Math.round(x * 0.45) + Math.round(y * 0.45)) % 3 === 0) && (x % 4 < 2) && (y % 4 < 2);
      if (ny < -0.55) return 2; // bristled dark dorsal ridge
      if (sp && ny > -0.3) return 2;
      if (nx < -0.45 || ny > 0.5) return 2;
      return nx > 0.25 && ny < 0.2 ? 4 : 3;
    });
    // Ragged leather chest strap & loin armor
    seg(24, 30 - pant * 0.5, 38, 43 - pant * 0.5, 2.5, (nx, ny) => ny < 0 ? 6 : 5);
    ell(31, 47, 11.5, 4.5, (nx, ny) => (ny > 0.3 || ((Math.round(nx * 5) & 1) === 0)) ? 5 : 6);
    flushPart();

    // 3. Sturdy near digitigrade leg
    seg(34, 47, 38, 54, 4.5, (nx) => nx < -0.3 ? 2 : nx > 0.35 ? 4 : 3);
    seg(38, 54, 35, 62, 3.5, (nx) => nx < -0.3 ? 2 : 3);
    seg(35, 62, 41, 63, 2.6, 3);
    flushPart();

    // 4. Jagged heavy brutal cleaver gripped in right hand shifting menacingly!
    const hx = 43, hy = 40 + weapTilt * 0.5;
    seg(hx - 2, hy + 5, hx + 11, hy - 14 + weapTilt, 1.4, 5); // wooden grip shaft
    // Huge jagged iron cleaver blade projecting upward-right (solid dense raster!)
    for (let j = 0; j <= 38; j++) {
      const p = j / 38;
      const bx = hx + 7 + p * 8.0;
      const by = hy - 5 - p * 18.0 + weapTilt;
      const wid = 4.2 + p * 3.8;
      // Notched jagged back teeth along blade edge
      const notch = ((j >= 11 && j <= 13) || (j >= 25 && j <= 27)) ? -1.8 : 0;
      for (let d = -Math.round(wid * 0.6 * 2); d <= Math.round((wid + notch) * 2); d++) {
        const df = d * 0.5;
        let c = 8;
        if (df < -wid * 0.2) c = 7;
        else if (df >= wid + notch - 1.4) c = 9; // gleaming jagged edge
        pset(bx + df * 0.85, by + df * 0.45, c);
      }
    }
    flushPart();

    // 5. Muscular near arm clutching cleaver handle
    seg(34, 33 - pant * 0.4, hx, hy, 3.8, (nx, ny) => ny < -0.2 ? 4 : nx < -0.3 ? 2 : 3);
    flushPart();

    // 6. Fierce snarling hyena head facing right with pointed ears & sharp white fangs!
    // Pointed ears
    for (let j = 0; j <= 7; j++) {
      const w = Math.max(0.5, 3.2 - j * 0.4);
      ell(35 - j * 0.3, 18 - pant - j * 1.0, w, 1.5, () => j > 4 ? 2 : 3);
      ell(42 + j * 0.1, 18 - pant - j * 1.0, w, 1.5, () => j > 4 ? 2 : 4);
    }
    // Head cranium
    ell(39, 24 - pant, 8.8, 7.6, (nx, ny) => ny < -0.35 ? 4 : nx < -0.45 ? 2 : 3);
    // Snarling long snout facing right
    ell(48, 25 - pant, 6.2, 4.0, (nx, ny) => ny > 0.35 ? 2 : nx > 0.5 ? 2 : 4);
    // Red snarling open jaw gap + razor white fangs!
    for (let x = 44; x <= 52; x++) pset(x, 27 - pant, 11);
    pset(46, 26 - pant, 9); pset(49, 26 - pant, 9); pset(51, 26 - pant, 9);
    pset(48, 28 - pant, 9);
    // Dark snout tip nose & fierce glowing amber eye
    pset(53, 23 - pant, 1); pset(54, 24 - pant, 1);
    pset(43, 22 - pant, 10); pset(44, 22 - pant, 10); pset(42, 21 - pant, 2);
    flushPart();

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gnoll_16bit;
},
function(){
const satyr_16bit = (() => {
  // 角笛のサテュロス　12fps・48コマ
  const S = 74;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 20, 16],      // 1: deep bark-black outline
    [76, 46, 28],      // 2: shaggy goat fur shadow
    [132, 84, 52],     // 3: rich brown goat fur / hair
    [182, 126, 82],    // 4: lit brown fur highlight
    [194, 146, 108],   // 5: shaded skin tone
    [238, 198, 158],   // 6: warm sunlit skin
    [164, 128, 72],    // 7: goat horn / flute shadow
    [224, 192, 124],   // 8: curled horn / wood flute highlight
    [36, 108, 52],     // 9: woodland green sash shadow
    [78, 178, 76],     // 10: vivid sash green
    [168, 252, 142],   // 11: tiny floating green light mote
    [255, 255, 240],   // 12: crisp glint
  ];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function flushPart() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) grid[i] = 1;
      }
    }
    tmp.fill(0);
  }

  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    tmp[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) pset(cx + dx, cy + dy, c);
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const c = fn(nx, ny, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, r, c0, c1) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      disc(x, y, r, c0);
      if (c1) pset(x - 0.3, y - 0.3, c1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const bob = Math.abs(Math.sin(phase * 2)) * 2.0; // joyful musical bounce!
    const tap = Math.max(0, Math.sin(phase * 4)) * 3.0; // tapping front hoof to rhythm!
    grid.fill(0);
    tmp.fill(0);

    const cx = 34;

    // 1. Far shaggy goat leg & hoof
    seg(cx - 4, 42 - bob * 0.5, cx - 7, 52 - bob * 0.3, 4.0, 2, 3);
    seg(cx - 7, 52 - bob * 0.3, cx - 5, 61, 2.5, 2, 3);
    ell(cx - 3, 62, 3.0, 1.8, () => 2); // cloven hoof
    flushPart();

    // 2. Near shaggy goat leg rhythmically tapping hoof!
    seg(cx + 2, 42 - bob * 0.5, cx + 6, 51 - bob * 0.3 - tap * 0.4, 4.3, 3, 4);
    seg(cx + 6, 51 - bob * 0.3 - tap * 0.4, cx + 4, 60 - tap, 2.7, 3, 4);
    ell(cx + 7, 61 - tap, 3.2, 1.9, (_, ny) => ny < 0 ? 7 : 2);
    // Cute little goat tail tuft
    disc(cx - 9, 44 - bob * 0.5, 2.2, 3);
    flushPart();

    // 3. Human upper torso & woodland green shoulder sash
    ell(cx, 35 - bob, 7.0, 8.8, (nx) => nx < -0.3 ? 5 : 6);
    seg(cx - 6, 28 - bob, cx + 6, 40 - bob, 2.3, 9, 10);
    flushPart();

    // 4. Twin curled goat horns sweeping backward above head!
    for (let k = 0; k < 2; k++) {
      const offX = k === 0 ? -3 : 4;
      const offY = k === 0 ? -1 : 0;
      for (let i = 0; i <= 18; i++) {
        const p = i / 18;
        const a = -1.2 - p * 3.1;
        const hx = cx + offX - p * 7 + Math.cos(a) * 5.2;
        const hy = 15 - bob + offY + Math.sin(a) * 5.2;
        disc(hx, hy, Math.max(0.8, 2.2 * (1 - p * 0.5)), p > 0.6 ? 7 : 8);
      }
    }
    flushPart();

    // 5. Head facing right with brown tousled hair, pointed ear, smiling playing face
    ell(cx + 1, 22 - bob, 6.8, 6.6, (nx) => nx < -0.3 ? 5 : 6);
    ell(cx - 2, 17 - bob, 7.2, 3.8, (nx) => nx < -0.2 ? 2 : nx > 0.3 ? 4 : 3);
    // Pointed satyr ear
    seg(cx - 5, 22 - bob, cx - 10, 20 - bob, 1.5, 5, 6);
    // Content closed/happy eye facing right
    pset(cx + 4, 21 - bob, 1); pset(cx + 5, 21 - bob, 1);
    flushPart();

    // 6. Wooden horizontal flute held to lips + arms!
    seg(cx + 5, 25 - bob, cx + 21, 25 - bob, 1.4, 7, 8);
    // Flute finger holes
    pset(cx + 11, 25 - bob, 1); pset(cx + 15, 25 - bob, 1); pset(cx + 18, 25 - bob, 1);
    // Both arms raised gracefully holding flute
    seg(cx + 3, 30 - bob, cx + 10, 26 - bob, 1.8, 5, 6);
    seg(cx - 1, 31 - bob, cx + 14, 26 - bob, 1.8, 6, 6);
    flushPart();

    // 7. Single gentle tiny green light mote floating upward from flute music!
    const mp = u;
    const mx = cx + 20 + Math.sin(mp * TAU) * 3.0;
    const my = 22 - mp * 12;
    disc(mx, my, 1.6, 10);
    pset(mx, my, 11);
    if (mp < 0.6) pset(mx, my - 1, 12);
    flushPart();

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return satyr_16bit;
},
function(){
const lamia_16bit = (() => {
  // 蛇女のラミア　12fps・48コマ
  const S = 74;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [20, 26, 22],      // 1: deep forest-black outline
    [20, 82, 52],      // 2: deep emerald snake shadow
    [38, 146, 84],     // 3: rich glossy emerald scales
    [94, 212, 118],    // 4: vivid scale specular rim
    [194, 226, 142],   // 5: pale belly scale cream
    [232, 246, 188],   // 6: bright belly plate ridge
    [198, 152, 126],   // 7: skin shadow
    [244, 206, 178],   // 8: warm human upper skin
    [68, 28, 92],      // 9: dark violet hair / ornate top
    [128, 56, 168],    // 10: vivid purple bodice / hair
    [186, 114, 224],   // 11: glossy purple highlight
    [244, 198, 68],    // 12: gold armlet / bangle
    [255, 250, 232],   // 13: glint
  ];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function flushPart() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) grid[i] = 1;
      }
    }
    tmp.fill(0);
  }

  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    tmp[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) pset(cx + dx, cy + dy, c);
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const c = fn(nx, ny, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, r, c0, c1) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      disc(x, y, r, c0);
      if (c1) pset(x - 0.3, y - 0.3, c1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const sway = Math.sin(phase) * 2.2;
    const blink = (t === 32 || t === 33);
    grid.fill(0);
    tmp.fill(0);

    // 1. Long glossy emerald giant snake tail coiling in graceful S-wave across base!
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps; // 0 waist (41, 36) -> 1 tapered curling tail tip left (9, 59)
      const x = 42 - p * 34 + Math.sin(p * 6.5 - phase * 2) * 3.0 * p;
      const y = 37 + Math.pow(p, 0.72) * 23 + Math.cos(p * 5.2 - phase * 2) * 3.6 * (0.3 + 0.7 * p);
      const r = 7.6 * (1 - p * 0.72);
      ell(x + sway * (1 - p) * 0.4, y, r, r * 0.85, (nx, ny) => {
        if (ny > 0.35) return 2; // belly under shadow
        if (nx > 0.25 && ny > -0.2 && p < 0.7) return (i % 4 < 2) ? 6 : 5; // segmented pale belly scales!
        if (ny < -0.45 && p < 0.85) return 4; // glossy emerald dorsal shine
        return 3;
      });
    }
    flushPart();

    const ux = 43 + sway;
    const uy = 24;

    // 2. Flowing dark violet hair cascading behind head & shoulders
    for (let y = uy - 8; y <= uy + 14; y++) {
      const v = (y - (uy - 8)) / 22;
      ell(ux - 5 - v * 5 + Math.sin(phase + v * 2.0) * 1.4, y, 5.2, 2.5, (nx) => nx < -0.3 ? 9 : nx > 0.3 ? 11 : 10);
    }
    flushPart();

    // 3. Human upper torso with purple ornate bodice & golden waist girdle
    ell(ux, uy + 11, 5.8, 7.6, (nx, ny) => {
      if (ny > 0.55) return 12; // ornate gold waist band linking snake tail!
      if (ny > -0.2 && ny < 0.4) return nx > 0.25 ? 11 : nx < -0.35 ? 9 : 10; // purple bodice
      return nx < -0.3 ? 7 : 8;
    });
    // Back arm raised gracefully with gold armlet
    seg(ux + 4, uy + 6, ux + 10, uy + 12, 1.8, 7, 8);
    disc(ux + 8, uy + 10, 1.6, 12);
    // Front arm with golden bangles resting softly
    seg(ux - 3, uy + 7, ux - 9, uy + 15, 1.9, 8, 8);
    disc(ux - 7, uy + 13, 1.6, 12);
    flushPart();

    // 4. Serene head facing right with violet bangs, blinking eye & gold circlet
    ell(ux + 1, uy - 1, 6.2, 6.6, (nx) => nx < -0.35 ? 7 : 8);
    ell(ux - 1, uy - 6, 7.0, 3.6, (nx) => nx > 0.25 ? 11 : nx < -0.3 ? 9 : 10);
    for (let x = ux - 3; x <= ux + 5; x++) pset(x, uy - 5, 12); // gold circlet band
    pset(ux + 2, uy - 6, 13);
    if (blink) {
      pset(ux + 3, uy, 1); pset(ux + 4, uy, 1);
    } else {
      pset(ux + 4, uy - 1, 1); pset(ux + 4, uy, 1);
      pset(ux + 5, uy - 1, 13);
    }
    flushPart();

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lamia_16bit;
},
function(){
const siren_16bit = (() => {
  // 歌うセイレーン　12fps・48コマ
  const S = 74;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 24, 48],      // 1: deep sea-navy outline
    [32, 74, 152],     // 2: deep azure wing shadow
    [62, 138, 224],    // 3: rich sea-bird azure wing / hair
    [128, 198, 248],   // 4: bright sky feather edge
    [224, 242, 255],   // 5: pale feather crest / singing mote
    [255, 255, 255],   // 6: pure white feather crest
    [206, 168, 146],   // 7: skin shadow
    [248, 214, 192],   // 8: warm graceful skin
    [52, 128, 178],    // 9: sea-witch teal dress
    [104, 196, 224],   // 10: lit teal skirt rim
  ];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function flushPart() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) grid[i] = 1;
      }
    }
    tmp.fill(0);
  }

  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    tmp[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) pset(cx + dx, cy + dy, c);
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const c = fn(nx, ny, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, r, c0, c1) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      disc(x, y, r, c0);
      if (c1) pset(x - 0.3, y - 0.3, c1);
    }
  }

  function drawWing(bx, by, dirX, flap) {
    // Sweeping layered sea-bird azure wing with feathered tips!
    for (let f = 0; f < 5; f++) {
      const p = f / 4;
      const len = 24 - f * 2.5;
      const ang = (dirX < 0 ? Math.PI : 0) + (dirX < 0 ? (0.48 - p * 0.85) : (-0.48 + p * 0.85)) + flap * (dirX < 0 ? 1 : -1);
      const steps = Math.ceil(len);
      for (let i = 0; i <= steps; i++) {
        const q = i / steps;
        const wx = bx + Math.cos(ang) * (q * len);
        const wy = by + Math.sin(ang) * (q * len) - Math.sin(q * Math.PI) * 3.0;
        const w = (3.4 - f * 0.35) * (1 - q * 0.48);
        disc(wx, wy, Math.max(0.6, w), q > 0.72 ? 6 : f === 0 ? 4 : q < 0.35 ? 2 : 3);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const flap = Math.sin(phase * 2) * 0.28; // graceful flapping!
    const bob = Math.sin(phase * 2 - 0.5) * 2.5;
    grid.fill(0);
    tmp.fill(0);

    const cx = 36;

    // 1. Pair of large sweeping azure sea-bird wings behind shoulders
    drawWing(cx + 2, 31 + bob, 1, flap);
    flushPart();
    drawWing(cx - 2, 31 + bob, -1, flap);
    flushPart();

    // 2. Flowing long royal-blue hair cascading gracefully behind back
    for (let y = Math.round(18 + bob); y <= Math.round(52 + bob); y++) {
      const v = (y - (18 + bob)) / 34;
      ell(cx - 4 - v * 9 + Math.sin(phase + v * 2.5) * 1.8, y, 4.8 + Math.sin(v * Math.PI) * 2.8, 2.2, (nx) => nx < -0.35 ? 2 : nx > 0.35 ? 4 : 3);
    }
    flushPart();

    // 3. Floating slender legs hovering in air
    seg(cx - 2, 47 + bob, cx - 5, 59 + bob, 1.8, 7, 8);
    seg(cx + 2, 47 + bob, cx + 1, 61 + bob, 1.9, 8, 8);
    flushPart();

    // 4. Feathered teal sea-witch dress flaring gently
    for (let y = Math.round(35 + bob); y <= Math.round(51 + bob); y++) {
      const v = (y - (35 + bob)) / 16;
      const hw = 4.6 + v * 8.2;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const uD = (x - cx) / hw;
        const notch = Math.abs(Math.sin(uD * Math.PI * 3)) * 2.5;
        if (v > 0.78 && y > 48 + bob + notch) continue;
        pset(x, y, v > 0.72 ? 5 : uD > 0.3 ? 10 : 9);
      }
    }
    flushPart();

    // 5. Graceful upper torso & arm raised singing
    ell(cx, 32 + bob, 4.6, 5.8, (nx) => nx < -0.3 ? 7 : 8);
    seg(cx + 3, 29 + bob, cx + 10, 34 + bob, 1.6, 8, 8);
    flushPart();

    // 6. Head facing right with white feather crest ornament & singing lips!
    ell(cx + 1, 21 + bob, 6.0, 6.4, (nx) => nx < -0.35 ? 7 : 8);
    ell(cx - 1, 16 + bob, 6.5, 3.6, (nx) => nx > 0.2 ? 4 : nx < -0.3 ? 2 : 3);
    // White sea-bird feather head crest!
    for (let j = 0; j < 7; j++) {
      disc(cx - 2 - j * 1.1, 14 + bob - j * 0.6, Math.max(0.7, 2.2 - j * 0.2), j < 4 ? 6 : 5);
    }
    // Peaceful singing closed eye & small open O mouth
    pset(cx + 4, 21 + bob, 1); pset(cx + 5, 21 + bob, 1);
    pset(cx + 5, 24 + bob, 2);
    flushPart();

    // 7. Pale-blue tiny glowing singing notes / light motes floating up from lips!
    for (let i = 0; i < 3; i++) {
      const mp = (u + i * 0.33) % 1;
      const mx = cx + 11 + mp * 12 + Math.sin(mp * TAU + i) * 1.6;
      const my = 24 + bob - mp * 15;
      disc(mx, my, 1.3, 4);
      pset(mx, my, mp < 0.5 ? 6 : 5);
    }
    flushPart();

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return siren_16bit;
},
function(){
const grimreaper_16bit = (() => {
  // 大鎌の死神リーパー　12fps・48コマ
  const S = 74;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 12, 22],      // 1: pure void-indigo outline
    [28, 26, 44],      // 2: jet-black cloak shadow
    [52, 48, 76],      // 3: deep slate-charcoal robe
    [88, 84, 122],     // 4: lit indigo cloak edge fold
    [168, 162, 152],   // 5: skull bone shadow
    [228, 222, 208],   // 6: pale ivory skull / bony hand
    [255, 250, 238],   // 7: skull specular crest
    [102, 114, 134],   // 8: scythe dark steel / shaft shadow
    [172, 188, 212],   // 9: gleaming silver scythe blade
    [232, 242, 255],   // 10: cold silver razor glint
    [255, 255, 255],   // 11: pure icy blade shine
    [106, 72, 46],     // 12: dark wood scythe handle
  ];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function flushPart() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) grid[i] = 1;
      }
    }
    tmp.fill(0);
  }

  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    tmp[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) pset(cx + dx, cy + dy, c);
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const c = fn(nx, ny, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, r, c0, c1) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      disc(x, y, r, c0);
      if (c1) pset(x - 0.3, y - 0.3, c1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const bob = Math.sin(phase) * 2.4;
    const glintPos = u * 1.6 - 0.2; // sweeping icy shine along scythe blade!
    grid.fill(0);
    tmp.fill(0);

    const cx = 31;

    // 1. Towering long wooden scythe shaft rising diagonally up-right!
    const shX0 = 15, shY0 = 58 + bob * 0.4;
    const shX1 = 49, shY1 = 15 + bob;
    seg(shX0, shY0, shX1, shY1, 1.4, 8, 12);

    // Huge curved gleaming silver scythe blade arcing prominently down-right (dense smooth layers!)
    for (let i = 0; i <= 84; i++) {
      const p = i / 84; // 0 collar .. 1 razor tip
      const bx = shX1 + Math.sin(p * Math.PI * 0.72) * 16.5 - p * 4.5;
      const by = shY1 - 2 + p * 26.0 - Math.sin(p * Math.PI * 0.85) * 6.5;
      const w = (1 - Math.pow(p, 1.25)) * 4.6 + 0.65;
      const glint = Math.abs(p - glintPos) < 0.14;
      disc(bx, by, w, 8);
      if (w > 1.0) disc(bx - 0.6, by + 0.3, w * 0.74, glint ? 11 : 9);
      if (w > 1.4 && p < 0.90) disc(bx - 1.1, by + 0.6, w * 0.42, glint ? 11 : 10);
    }
    // Cold blade sparkle star near sweep tip
    if (glintPos > 0.1 && glintPos < 0.9) {
      const gp = glintPos;
      const gx = shX1 + Math.sin(gp * Math.PI * 0.72) * 16.5 - gp * 4.5;
      const gy = shY1 - 2 + gp * 26.0 - Math.sin(gp * Math.PI * 0.85) * 6.5;
      for (let k = -3; k <= 3; k++) {
        pset(gx + k, gy, Math.abs(k) <= 1 ? 11 : 10);
        pset(gx, gy + k, Math.abs(k) <= 1 ? 11 : 10);
      }
    }
    flushPart();

    // 2. Flowing jet-black hooded cloak with tattered floating lower hem!
    for (let y = Math.round(25 + bob); y <= Math.round(62 + bob); y++) {
      const v = (y - (25 + bob)) / 37;
      const sway = Math.sin(phase + v * 2.2) * (1.2 + v * 3.0);
      const hw = 9.0 + v * 12.5;
      const xL = Math.round(cx - hw + sway * 0.6);
      const xR = Math.round(cx + hw + sway * 0.6);
      for (let x = xL; x <= xR; x++) {
        const uR = (x - (xL + xR) * 0.5) / hw;
        const tat = Math.sin(uR * 9.0 + phase * 2) * 3.5;
        if (v > 0.84 && y > 58 + bob + tat) continue;
        const fold = Math.sin(uR * 5.0) * 0.5 + 0.5;
        let c = 3;
        if (uR < -0.45 || fold < 0.30) c = 2;
        else if (uR > 0.55 && fold > 0.5) c = 4;
        if (v > 0.75 && fold < 0.35) c = 2;
        pset(x, y, c);
      }
    }
    flushPart();

    // 3. Large sweeping pointed grim hood overhanging deep shadow cavity!
    ell(cx, 20 + bob, 10.5, 11.2, (nx, ny) => {
      if (nx > 0.25 && ny > -0.25 && ny < 0.75) return 1; // dark hollow void under hood
      if (nx < -0.45 || ny > 0.55) return 2;
      if (ny < -0.45 && nx > -0.2) return 4;
      return 3;
    });
    // Pointed hood crest tail trailing backward-left
    seg(cx - 5, 13 + bob, cx - 16, 17 + bob + Math.sin(phase) * 1.4, 3.8, 2, 3);
    flushPart();

    // 4. Crisp pale ivory skull face peeking from inside dark hood facing right!
    ell(cx + 3.5, 22 + bob, 5.2, 5.4, (nx, ny) => {
      if (ny > 0.6 && nx < 0.0) return 5;
      return ny < -0.35 || nx > 0.25 ? 7 : 6;
    });
    // Hollow dark skull eye socket, nasal cavity & teeth line
    ell(cx + 5.5, 21.5 + bob, 1.4, 1.5, () => 1);
    pset(cx + 7.5, 24 + bob, 1); // nasal notch
    pset(cx + 5, 26 + bob, 1); pset(cx + 7, 26 + bob, 1);
    flushPart();

    // 5. Cloaked sleeve & bony skeletal hands gripping scythe shaft!
    seg(cx + 3, 35 + bob, cx + 8, 32 + bob, 4.0, 2, 3);
    disc(cx + 8, 31 + bob, 2.5, 6); pset(cx + 9, 30 + bob, 7);
    seg(cx - 4, 38 + bob, cx - 8, 46 + bob, 3.8, 2, 3);
    disc(cx - 7, 46 + bob, 2.4, 6); pset(cx - 6, 45 + bob, 7);
    flushPart();

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return grimreaper_16bit;
}
]);
