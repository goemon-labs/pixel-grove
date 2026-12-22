window.pixelBatch("3831-16bit",[
function(){
const aye_aye_16bit = (() => {
  const S = 70;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Bushy dark-brown aye-aye, huge rounded ears, glowing amber eyes, super-long bony tapping middle finger!
  const PAL = [
    [0, 0, 0],
    [18, 14, 22],      // 1: dark outline
    [40, 32, 34],      // 2: fur deep shadow
    [66, 54, 52],      // 3: dark brown-black fur base
    [98, 80, 74],      // 4: fur highlight
    [144, 122, 112],   // 5: silver-tipped guard hair highlight
    [194, 174, 162],   // 6: pale face / finger rim
    [224, 148, 42],    // 7: amber eye deep
    [255, 206, 68],    // 8: glowing amber eye bright
    [255, 252, 240],   // 9: catchlight glint
    [156, 112, 108],   // 10: inner ear / nose pink-brown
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
    const tap = Math.sin(ph * 3) * 2.8;
    const earWig = Math.sin(ph) * 1.4;
    grid.fill(0);

    // Big fluffy bushy tail arcing dramatically up behind left!
    const tailSway = Math.sin(ph) * 1.8;
    tube([
      [28, 45],
      [18, 40],
      [12 + tailSway, 30],
      [15 + tailSway * 1.2, 20]
    ], u => 4.2 + Math.sin(u * Math.PI * 0.85) * 2.6, (u, nx, ny, x, y) => {
      if ((Math.floor(x) + Math.floor(y)) % 5 === 0 && nx < 0.2) return 5;
      return nx < -0.25 ? 4 : (nx > 0.35 ? 2 : 3);
    });

    // Dark rear foot
    ell(31, 56, 4.2, 2.2, () => 2);
    // Leaning shaggy dark body
    tube([[29, 44], [36, 39], [43, 33]], u => 8.2 - u * 1.8, (u, nx, ny, x, y) => {
      if ((Math.floor(x) + Math.floor(y)) % 6 === 0 && ny < 0) return 5;
      if (ny < -0.45) return 4;
      return ny > 0.45 ? 2 : 3;
    });
    // Grounded foreground hind leg
    tube([[31, 46], [36, 56]], u => 3.5 - u * 0.8, (u, nx) => nx < 0 ? 4 : 3);
    ell(38, 56, 4.0, 2.0, () => 3);

    // Huge bat-like round dark EARS!
    const hx = 45, hy = 27;
    // Far ear
    ell(hx - 4, hy - 10 + earWig * 0.6, 4.6, 6.2, (nx, ny) => Math.hypot(nx, ny) < 0.52 ? 10 : 2);
    // Round shaggy head
    ell(hx, hy, 7.6, 7.0, (nx, ny) => {
      if (nx > 0.25 && ny > -0.15) return 5; // slightly paler muzzle/face
      if (ny < -0.5) return 4;
      return ny > 0.5 ? 2 : 3;
    });
    // Near giant round ear
    ell(hx - 7.5, hy - 6 + earWig, 4.6, 6.0, (nx, ny) => Math.hypot(nx, ny) < 0.52 ? 10 : 3);

    // Snout & dark button nose
    ell(hx + 5, hy + 2.5, 3.6, 2.8, (nx, ny) => ny < 0 ? 6 : 5);
    px(hx + 8, hy + 1.5, 10);
    px(hx + 7, hy + 3.2, 1);

    // HUGE glowing bright AMBER aye-aye eye!
    ell(hx + 2.5, hy - 1, 3.2, 3.2, (nx, ny) => {
      const d = Math.hypot(nx, ny);
      if (d > 0.85) return 1;
      if (d < 0.36) return 1;
      return ny < -0.1 ? 8 : 7;
    });
    px(hx + 1.5, hy - 2.2, 9);

    // Extended slender forelimb & iconic SUPER-LONG SKINNY BONY TAPPING MIDDLE FINGER!
    tube([[41, 36], [49, 41], [52, 43]], u => 2.5 - u * 0.8, () => 3);
    // Normal short fingers curled
    px(53, 45, 5);
    px(54, 44, 5);
    // Iconic witchy ultra-thin elongated middle finger tapping!
    tube([[52, 42], [58, 41 + tap * 0.5], [63, 44 + tap]], u => 1.0 - u * 0.3, () => 6);
    if (tap > 1.8) {
      px(64, 46 + tap * 0.6, 9); // subtle tap highlight!
    }

    flush();
    return canvas;
  };
})();
return aye_aye_16bit;
},
function(){
const tarsier_16bit = (() => {
  const S = 66;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Front-facing tiny crouching gray-brown tarsier with COMICALLY HUGE glowing amber blinking eyes!
  const PAL = [
    [0, 0, 0],
    [26, 20, 26],      // 1: dark outline
    [76, 62, 54],      // 2: fur deep shadow
    [114, 94, 80],     // 3: gray-brown shadow
    [154, 130, 112],   // 4: soft gray-brown base
    [194, 170, 148],   // 5: plush highlight
    [232, 214, 192],   // 6: cream belly / finger pads
    [168, 98, 28],     // 7: huge eye amber shadow
    [234, 158, 38],    // 8: glowing amber iris base
    [255, 214, 82],    // 9: bright golden eye highlight
    [255, 255, 255],   // 10: sharp white catchlight
    [186, 136, 128],   // 11: pink inner ear / nose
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
    const breathe = Math.sin(ph) * 0.8;
    const earBob = Math.sin(ph * 2) * 1.1;
    // Cute synchronized blink on frames 11..13!
    const blink = (t === 11 || t === 13) ? 0.4 : (t === 12 ? 0.1 : 1.0);
    grid.fill(0);

    const cx = 33, cy = 38 + breathe;

    // Long slender naked tail curving elegantly around right bottom with tufted tip!
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const tx = cx + 6 + Math.sin(u * 3.1) * 14;
      const ty = cy + 16 - Math.pow(u, 1.3) * 15;
      px(tx, ty, u > 0.8 ? 3 : 11);
      if (u > 0.78) px(tx + 1, ty - 1, 2);
    }

    // Small crouching rounded fluffy body + long gripping toes!
    ell(cx, cy + 7, 10.5, 9.6, (nx, ny) => {
      if (Math.abs(nx) < 0.55 && ny > -0.2) return 6;
      if (ny < -0.4) return 5;
      return ny > 0.55 ? 2 : 4;
    });
    // Crouched knees flanking torso
    ell(cx - 9, cy + 11, 4.5, 5.2, (nx, ny) => ny < -0.2 ? 4 : 2);
    ell(cx + 9, cy + 11, 4.5, 5.2, (nx, ny) => ny < -0.2 ? 4 : 2);
    // Cute long clinging padded fingers & toes!
    for (const sx of [-1, 1]) {
      for (const fx of [-2, 0, 2]) {
        px(cx + sx * 8 + fx, 56, 6);
        px(cx + sx * 8 + fx, 57, 11);
        px(cx + sx * 4 + fx * 0.7, 52, 6);
      }
    }

    // Big thin delicate bat-like Ears twitching slightly!
    for (const side of [-1, 1]) {
      const ex = cx + side * 14;
      const ey = cy - 17 + earBob * (side < 0 ? 1 : -0.7);
      ell(ex, ey, 6.2, 7.2, (nx, ny) => {
        if (Math.hypot(nx, ny) < 0.62) return 11;
        return ny < -0.2 ? 4 : 3;
      });
      // Delicate horizontal ear creases
      px(ex - side * 1, ey - 2, 2);
      px(ex - side * 1, ey + 1, 2);
    }

    // Wide adorable fluffy rounded head!
    ell(cx, cy - 10, 15.2, 12.6, (nx, ny) => {
      if (ny < -0.58) return 5;
      if (ny > 0.62) return 2;
      return Math.abs(nx) > 0.72 ? 3 : 4;
    });

    // GIGANTIC iconic amber ROUND TARSIER EYES dominating nearly the whole face!
    for (const side of [-1, 1]) {
      const ex = cx + side * 6.5;
      const ey = cy - 10.5;
      if (blink < 0.25) {
        // Closed blinking eyelids!
        ell(ex, ey, 6.8, 6.2, (nx, ny) => ny < -0.2 ? 4 : 3);
        for (let dx = -5; dx <= 5; dx++) px(ex + dx, ey + 1 + Math.round(dx * dx * 0.04), 1);
      } else {
        const ry = 6.6 * blink;
        // Dark rim socket
        ell(ex, ey, 7.2, 6.8, () => 1);
        // Glowing golden amber iris filling nearly the full circle
        ell(ex, ey, 6.4, ry, (nx, ny) => {
          const d = Math.hypot(nx, ny);
          if (d < 0.42) return 1; // huge dark pupil
          if (ny < -0.15) return 9;
          return d > 0.78 ? 7 : 8;
        });
        // Crisp bright double white catchlights!
        px(ex - 2.2, ey - 2.4 * blink, 10);
        px(ex - 1.2, ey - 2.4 * blink, 10);
        px(ex - 2.2, ey - 1.4 * blink, 10);
        px(ex + 2.2, ey + 2.0 * blink, 9);
      }
    }

    // Tiny cute pink button nose & soft calm smile between giant eyes!
    px(cx, cy - 3.5, 11);
    px(cx - 1, cy - 3.5, 11);
    px(cx - 2, cy - 1.5, 1);
    px(cx - 1, cy - 1, 1);
    px(cx, cy - 1, 1);
    px(cx + 1, cy - 1, 1);

    flush();
    return canvas;
  };
})();
return tarsier_16bit;
},
function(){
const honey_badger_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Bold fearless honey badger: crisp stark WHITE dorsal cape from forehead to tail, jet-BLACK face/belly/legs!
  const PAL = [
    [0, 0, 0],
    [14, 14, 20],      // 1: dark outline
    [28, 30, 38],      // 2: jet-black fur shadow
    [48, 52, 64],      // 3: black fur mid sheen
    [76, 82, 98],      // 4: sleek black highlight
    [168, 174, 186],   // 5: white mantle shadow
    [218, 222, 230],   // 6: white mantle base
    [250, 252, 255],   // 7: crisp bright white cape
    [194, 188, 174],   // 8: fierce long white-bone digging claws
    [255, 255, 255],   // 9: sharp eye glint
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

  function drawLeg(sx, sy, step, lift, dark) {
    const fx = sx + step;
    const fy = 53 - lift;
    tube([[sx, sy], [fx, fy]], u => 3.8 - u * 0.6, (u, nx) => dark ? 2 : (nx < -0.2 ? 4 : 3));
    ell(fx + 2, fy + 1, 3.6, 1.8, () => dark ? 2 : 3);
    // Iconic heavy digging claws!
    px(fx + 6, fy + 1, 8);
    px(fx + 5, fy + 2, 8);
    px(fx + 4, fy + 2, 8);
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
    const w = Math.sin(ph);
    const headBob = Math.sin(ph * 2) * 1.6;
    grid.fill(0);

    const by = 40 - Math.abs(w) * 1.0;

    // Far legs marching
    drawLeg(23, by + 4, -w * 3.8, Math.max(0, -w) * 2.4, true);
    drawLeg(43, by + 4, w * 3.8, Math.max(0, w) * 2.4, true);

    // Short proud upright tufted tail
    tube([[17, by - 1], [11, by - 6 + w * 0.8], [7, by - 9 + w * 1.4]], u => 3.0 - u * 0.6, (u, nx, ny) => ny < 0 ? 7 : 3);

    // Heavy low-slung muscular two-tone HONEY BADGER body!
    tube([
      [18, by],
      [30, by - 1],
      [42, by + 0.5],
      [50, by + 1 + headBob * 0.5]
    ], u => {
      if (u < 0.25) return 7.4 + u * 8;
      if (u < 0.72) return 9.6;
      return 9.2 - (u - 0.72) * 7;
    }, (u, nx, ny) => {
      // Iconic stark crisp TWO-TONE horizontal border!
      if (ny < -0.18) {
        if (ny < -0.72) return 7;
        return ny < -0.4 ? 6 : 5;
      }
      if (ny < 0.05) return 1; // razor-crisp stripe boundary
      return ny > 0.5 ? 2 : 3;
    });

    // Near sturdy swaggering marching legs!
    drawLeg(21, by + 4, w * 4.2, Math.max(0, w) * 2.6, false);
    drawLeg(41, by + 4, -w * 4.2, Math.max(0, -w) * 2.6, false);
    for (let y = by + 2; y <= by + 7; y++) px(38, y, 4);

    // Low broad stubborn head with stark WHITE forehead stripe & fierce black mask!
    const hx = 52, hy = by + 1 + headBob;
    ell(hx, hy, 8.2, 6.2, (nx, ny) => {
      if (ny < -0.32 && nx < 0.65) return ny < -0.62 ? 7 : 6;
      if (ny > 0.48) return 2;
      return nx > 0.25 ? 2 : 3;
    });
    // Broad snout & bold dark nose
    ell(hx + 7.5, hy + 1.5, 3.8, 2.8, (nx, ny) => ny < -0.1 ? 3 : 2);
    px(hx + 10.5, hy + 1.0, 1);
    px(hx + 9, hy + 3, 9); // tiny grimace fang glint!
    // Tiny fearless low round ear
    ell(hx - 4, hy - 3.5, 2.0, 2.0, () => 2);
    // Determined fierce white-glinting eye
    px(hx + 2, hy - 1, 1);
    px(hx + 3, hy - 1, 1);
    px(hx + 2, hy - 1, 9);

    flush();
    return canvas;
  };
})();
return honey_badger_16bit;
},
function(){
const komodo_dragon_16bit = (() => {
  const S = 76;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Heavy dark gray-brown scaly Komodo dragon, muscular legs, long swaying tail, flicking bright-YELLOW forked tongue!
  const PAL = [
    [0, 0, 0],
    [22, 18, 24],      // 1: dark outline
    [52, 46, 42],      // 2: scale deep shadow
    [82, 74, 66],      // 3: scale dark gray-brown
    [118, 108, 94],    // 4: komodo scaly base
    [156, 146, 128],   // 5: scale highlight
    [194, 184, 162],   // 6: dorsal rim sheen
    [248, 208, 42],    // 7: vivid yellow forked tongue
    [255, 238, 126],   // 8: bright tongue highlight
    [232, 224, 202],   // 9: claws / eye glint
    [164, 58, 62],     // 10: tiny mouth line inside
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x) + 1, iy = Math.round(y) + 1;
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
            const c = colFn(t, dx / Math.max(0.1, r), dy / Math.max(0.1, r), cx + dx, cy + dy);
            if (c) px(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  function drawLeg(sx, sy, step, lift, dark) {
    const fx = sx + step;
    const fy = 49 - lift;
    tube([[sx, sy], [sx + 2 + step * 0.5, sy + 4], [fx, fy]], u => 3.4 - u * 0.8, (u, nx, ny) => dark ? 2 : (ny < -0.2 ? 5 : 4));
    tube([[fx - 1, fy], [fx + 4, fy + 1]], () => 1.7, () => dark ? 2 : 3);
    px(fx + 6, fy + 1, 9);
    px(fx + 5, fy + 2, 9);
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
    const walk = Math.sin(ph);
    const tailW = Math.sin(ph - 0.9) * 2.8;
    // Flickering yellow forked tongue pops out briskly twice per cycle!
    const tongue = Math.max(0, Math.sin(ph * 2 + 0.55)) * 6.4;
    grid.fill(0);

    const by = 39 + Math.sin(ph * 2) * 0.6;

    // Far legs
    drawLeg(28, by + 2, -walk * 2.5, Math.max(0, -walk) * 1.4, true);
    drawLeg(43, by + 2, walk * 2.5, Math.max(0, walk) * 1.4, true);

    // Long thick heavy muscular reptile tail sweeping left!
    tube([
      [25, by + 1],
      [16, by + 2 + tailW * 0.45],
      [8, by + 4 + tailW]
    ], u => 5.0 * (1 - u * 0.72) + 0.6, (u, nx, ny, x, y) => {
      const scale = ((Math.floor(x) + Math.floor(y)) % 4 === 0);
      if (ny < -0.5) return 6;
      if (ny > 0.5) return 2;
      return scale ? 3 : 4;
    });

    // Heavy armored bumpy lizard torso & thick folded throat
    tube([
      [24, by],
      [34, by - 0.5],
      [44, by - 0.5],
      [51, by - 2]
    ], u => {
      if (u < 0.35) return 5.8 + u * 4;
      if (u < 0.72) return 7.1;
      return 6.6 - (u - 0.72) * 6;
    }, (u, nx, ny, x, y) => {
      const bump = ((Math.floor(x) % 3 === 0) && (Math.floor(y) % 3 === 0));
      if (ny < -0.58) return 6;
      if (ny < -0.15) return bump ? 4 : 5;
      if (ny > 0.52) return 2;
      return bump ? 2 : (ny > 0.2 ? 3 : 4);
    });

    // Near sprawling muscular clawed legs!
    drawLeg(25, by + 3, walk * 2.8, Math.max(0, walk) * 1.6, false);
    drawLeg(41, by + 2, -walk * 2.8, Math.max(0, -walk) * 1.6, false);

    // Flicking bright-YELLOW forked monitor-lizard tongue!
    if (tongue > 1.0) {
      const tx0 = 59, ty0 = by + 0.2;
      const tipX = tx0 + tongue;
      const wig = Math.sin(ph * 6) * 1.1;
      for (let i = 0; i <= Math.round(tongue); i++) {
        px(tx0 + i, ty0 + wig * (i / tongue), i % 2 === 0 ? 8 : 7);
      }
      // Crisp fork!
      px(tipX + 1, ty0 - 1.2 + wig, 7);
      px(tipX + 2, ty0 - 1.9 + wig, 8);
      px(tipX + 1, ty0 + 1.2 + wig, 7);
      px(tipX + 2, ty0 + 1.9 + wig, 8);
    }

    // Broad flat rectangular Komodo head!
    const hx = 52, hy = by - 2;
    tube([[hx - 1, hy], [hx + 9, hy + 1.2]], u => 4.2 - u * 1.3, (u, nx, ny) => {
      if (ny < -0.5) return 6;
      if (ny < 0.05) return 5;
      return ny > 0.45 ? 2 : 4;
    });
    // Heavy snout mouth line
    for (let x = hx + 2; x <= hx + 10; x++) px(x, hy + 2.8, 1);
    px(hx + 8, hy + 0.6, 2);
    // Reptile brow & gleaming bead eye
    px(hx + 3, hy - 1.6, 2);
    px(hx + 4, hy - 1.6, 2);
    px(hx + 3, hy - 0.6, 1);
    px(hx + 4, hy - 0.6, 1);
    px(hx + 3, hy - 0.6, 9);

    flush();
    return canvas;
  };
})();
return komodo_dragon_16bit;
},
function(){
const frilled_lizard_16bit = (() => {
  const S = 70;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Front-3/4 standing red-brown frilled lizard with HUGE flaring scalloped orange & crimson-spotted neck frill!
  const PAL = [
    [0, 0, 0],
    [28, 16, 24],      // 1: dark outline
    [98, 44, 28],      // 2: body deep shadow
    [146, 68, 40],     // 3: body reddish-brown shadow
    [188, 96, 56],     // 4: body base
    [224, 134, 82],    // 5: body highlight
    [244, 198, 146],   // 6: pale chin / belly / teeth
    [156, 36, 28],     // 7: frill deep red spot / shadow
    [214, 72, 32],     // 8: frill bright red-orange
    [248, 138, 44],    // 9: frill vivid orange base
    [255, 206, 78],    // 10: frill golden highlight
    [176, 48, 62],     // 11: gaping mouth inner red
    [255, 250, 232],   // 12: eye glint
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
    const flare = Math.sin(ph) * 0.16; // frill flares wide and relaxes slightly!
    const mouth = Math.max(0, Math.sin(ph - 0.3)) * 2.5;
    grid.fill(0);

    const cx = 35, cy = 26;

    // Long slender whip tail curving off to the left behind body!
    tube([[31, 47], [20, 50], [10, 44], [6, 37]], u => 2.4 - u * 1.4, (u, nx, ny) => ny < 0 ? 4 : 2);

    // Tall upright slender hind legs & claws
    for (const [ox, dark] of [[-5, true], [7, false]]) {
      const c = dark ? 2 : 4;
      tube([[cx - 2 + ox, 44], [cx - 1 + ox + (ox > 0 ? 3 : -3), 51], [cx + ox, 57]], u => 2.1 - u * 0.5, () => c);
      px(cx + ox - 2, 58, 6);
      px(cx + ox + 1, 58, 6);
      px(cx + ox + 3, 58, 6);
    }

    // Slender upright body
    ell(cx, 41, 6.8, 9.2, (nx, ny) => {
      if (nx > -0.25 && nx < 0.65 && ny > -0.4) return 6;
      return nx < -0.4 ? 3 : 4;
    });
    // Small outstretched threatening front arms
    for (const side of [-1, 1]) {
      tube([[cx + side * 5, 36], [cx + side * 11, 41], [cx + side * 14, 44]], u => 1.5 - u * 0.3, () => side < 0 ? 3 : 4);
      px(cx + side * 15, 45, 6);
      px(cx + side * 16, 43, 6);
    }

    // HUGE ICONIC SCALLOPED ORANGE & RED-SPOTTED NECK FRILL!
    const rx = 20.5 + flare * 16;
    const ry = 17.5 + flare * 12;
    for (let dy = -Math.ceil(ry + 2); dy <= Math.ceil(ry + 2); dy++) {
      for (let dx = -Math.ceil(rx + 2); dx <= Math.ceil(rx + 2); dx++) {
        const ang = Math.atan2(dy, dx);
        // Cute dramatic scalloped umbrella edge!
        const scallop = 1.0 + 0.085 * Math.cos(ang * 9);
        const r = Math.hypot(dx / rx, dy / ry);
        if (r > scallop) continue;
        // Ribbed folds radiating out
        const rib = Math.sin(ang * 9);
        const spot = (r > 0.45 && r < 0.85 && Math.abs(Math.sin(ang * 4.5 + r * 3)) > 0.82);
        let c = 9;
        if (spot) c = 7;
        else if (r > 0.82) c = 8;
        else if (rib > 0.55) c = 10;
        else if (rib < -0.55) c = 7;
        else if (r < 0.45) c = 8;
        px(cx + dx, cy + dy, c);
      }
    }
    // Crisp dark rim right behind central head so face pops vividly!
    ell(cx + 2, cy + 1, 7.6, 6.2, () => 1);

    // Fierce charming lizard head framed in center of giant frill!
    const hx = cx + 2, hy = cy + 0.5;
    if (mouth > 0.4) {
      // Wide defensive open crimson mouth!
      ell(hx + 2, hy + 2.5 + mouth * 0.4, 4.4, 2.2 + mouth * 0.45, () => 11);
      px(hx, hy + 4.2 + mouth * 0.5, 6);
      px(hx + 4, hy + 4.2 + mouth * 0.5, 6);
    }
    // Upper lizard skull & snout
    ell(hx + 0.5, hy - 1, 6.6, 4.8, (nx, ny) => ny < -0.35 ? 5 : (ny > 0.4 ? 3 : 4));
    ell(hx + 3, hy + 0.5, 4.2, 2.6, (nx, ny) => ny < 0 ? 5 : 4);
    if (mouth <= 0.4) {
      for (let x = hx; x <= hx + 6; x++) px(x, hy + 2.2, 1);
    }
    // Twin bright alert lizard eyes!
    for (const ex of [hx - 2.5, hx + 4]) {
      px(ex, hy - 2.5, 1);
      px(ex + 1, hy - 2.5, 1);
      px(ex, hy - 2.5, 12);
    }

    flush();
    return canvas;
  };
})();
return frilled_lizard_16bit;
},
function(){
const green_iguana_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Vivid emerald-green iguana with tall comb dorsal spines, puffing dewlap, rippling striped tail!
  const PAL = [
    [0, 0, 0],
    [20, 22, 28],      // 1: dark outline
    [24, 78, 48],      // 2: emerald deep shadow
    [34, 126, 68],     // 3: emerald shadow
    [52, 178, 86],     // 4: vivid emerald-green base
    [102, 222, 108],   // 5: bright lime-green highlight
    [176, 248, 152],   // 6: sunlit crest/rim highlight
    [198, 226, 176],   // 7: belly / dewlap pale green-yellow
    [232, 242, 198],   // 8: dewlap light
    [34, 52, 48],      // 9: tail dark tiger bands
    [248, 206, 68],    // 10: amber eye / round cheek scale
    [255, 255, 255],   // 11: catchlight glint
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
            const c = colFn(t, dx / Math.max(0.1, r), dy / Math.max(0.1, r), cx + dx, cy + dy);
            if (c) px(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  function drawLeg(sx, sy, step, lift, dark) {
    const fx = sx + step;
    const fy = 49 - lift;
    tube([[sx, sy], [sx + 2 + step * 0.5, sy + 5], [fx, fy]], u => 2.8 - u * 0.8, (u, nx, ny) => dark ? 2 : (ny < -0.2 ? 5 : 4));
    px(fx + 2, fy + 1, 7);
    px(fx + 4, fy + 1, 7);
    px(fx + 3, fy + 2, 7);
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
    const walk = Math.sin(ph);
    const wave = Math.sin(ph - 0.8) * 3.0;
    const dewlap = Math.max(0, Math.sin(ph)) * 3.6;
    grid.fill(0);

    const by = 37 + Math.sin(ph * 2) * 0.5;

    // Far walking legs
    drawLeg(29, by + 3, -walk * 2.5, Math.max(0, -walk) * 1.4, true);
    drawLeg(46, by + 3, walk * 2.5, Math.max(0, walk) * 1.4, true);

    // Tall comb-like dorsal crest spines from neck down onto tail!
    for (let i = 0; i < 14; i++) {
      const x = 15 + i * 2.7;
      const u = i / 13;
      const baseY = by - 4.5 - Math.sin(u * Math.PI * 0.85) * 1.8 + (u < 0.35 ? (0.35 - u) * 7 : 0);
      const h = 3.2 + Math.sin(u * Math.PI) * 3.4;
      for (let k = 0; k <= h; k++) {
        px(x - k * 0.25, baseY - k, k > h - 1.5 ? 6 : 5);
      }
    }

    // Long slender banded emerald tail rippling smoothly!
    tube([
      [27, by + 1],
      [16, by + 2 + wave * 0.5],
      [5, by + 4 + wave]
    ], u => 4.2 * (1 - u * 0.78) + 0.5, (u, nx, ny, x) => {
      if (Math.floor(x / 3.5) % 2 === 0 && u > 0.25) return 9; // classic black tail rings!
      if (ny < -0.45) return 5;
      return ny > 0.5 ? 2 : 4;
    });

    // Emerald scaly torso & neck
    tube([
      [26, by],
      [37, by - 0.5],
      [47, by - 1],
      [54, by - 4]
    ], u => {
      if (u < 0.35) return 5.2 + u * 3.8;
      if (u < 0.75) return 6.2;
      return 5.4 - (u - 0.75) * 4;
    }, (u, nx, ny, x, y) => {
      const scale = ((Math.floor(x) + Math.floor(y)) % 4 === 0);
      if (ny > 0.55) return 7;
      if (ny < -0.58) return 6;
      if (ny < -0.15) return scale ? 4 : 5;
      return scale ? 2 : (ny > 0.2 ? 3 : 4);
    });

    // Signature puffing throat DEWLAP hanging under chin!
    const dx = 54, dy = by + 1;
    const dRad = 4.6 + dewlap;
    for (let y = 0; y <= dRad; y++) {
      const v = y / dRad;
      const w = Math.sin(Math.pow(v, 0.7) * Math.PI) * (3.6 + dewlap * 0.4);
      for (let x = -w; x <= w; x++) {
        px(dx + x, dy + y, v > 0.75 ? 7 : (x > 0 ? 8 : 5));
      }
    }

    // Near emerald walking legs!
    drawLeg(27, by + 3, walk * 2.8, Math.max(0, walk) * 1.6, false);
    drawLeg(44, by + 2, -walk * 2.8, Math.max(0, -walk) * 1.6, false);

    // Classic proud rounded Iguana head with round subtympanic cheek shield!
    const hx = 56, hy = by - 5;
    tube([[hx - 1, hy], [hx + 7, hy + 1.2]], u => 4.2 - u * 1.8, (u, nx, ny) => {
      if (ny < -0.45) return 6;
      if (ny < 0.05) return 5;
      return ny > 0.45 ? 7 : 4;
    });
    // Iconic big pale round cheek scale shield!
    px(hx + 1, hy + 2, 10);
    px(hx + 2, hy + 2, 8);
    px(hx + 1, hy + 3, 8);
    // Mouth smile line & nostril
    for (let x = hx + 2; x <= hx + 8; x++) px(x, hy + 2.2, 1);
    px(hx + 7, hy + 0.5, 2);
    // Bright amber eye with crisp white glint
    px(hx + 3, hy - 1, 10);
    px(hx + 4, hy - 1, 1);
    px(hx + 3, hy - 1, 11);

    flush();
    return canvas;
  };
})();
return green_iguana_16bit;
},
function(){
const jerboa_16bit = (() => {
  const S = 70;
  const N = 20;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Tiny round sandy-tan jerboa leaping playfully: bunny-long ears, giant hind legs, long black-and-white tufted tail!
  const PAL = [
    [0, 0, 0],
    [30, 20, 26],      // 1: dark outline
    [138, 98, 58],     // 2: sand deep shadow
    [184, 138, 86],    // 3: sand shadow
    [224, 178, 116],   // 4: sandy warm base
    [248, 212, 152],   // 5: plush highlight
    [252, 246, 232],   // 6: pure white belly / tail tuft tip / glint
    [216, 152, 146],   // 7: soft pink inner ears / tiny nose
    [24, 20, 28],      // 8: black tail tuft band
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
    // Bouncy playful parabolic leap arc!
    const hop = 0.5 - 0.5 * Math.cos(ph);
    const lift = hop * 9.5;
    const cy = 38 - lift;
    grid.fill(0);

    // Super long thin tail waving with iconic BLACK & WHITE fluffy flag tip!
    const tailDrop = hop * 4.5 + Math.sin(ph * 2) * 1.4;
    const tailPts = [
      [35, cy + 4],
      [25, cy + 6 + tailDrop * 0.4],
      [15, cy + 2 + tailDrop * 0.8],
      [11, cy - 3 + tailDrop]
    ];
    tube(tailPts, u => 1.0, () => 4);
    // Iconic dramatic black & white flag tuft at tail tip!
    ell(10, cy - 4 + tailDrop, 3.0, 2.2, () => 8);
    ell(7, cy - 5 + tailDrop, 2.8, 2.2, () => 6);

    // Far giant kangaroo-like jumping hind leg!
    const kick = hop * 6.5;
    tube([[41, cy + 5], [35, cy + 12 + kick * 0.5], [46 + kick * 0.3, cy + 18 + kick * 0.6]], u => 1.7 - u * 0.4, () => 2);

    // Cute tiny fluffy round cotton-ball body!
    ell(43, cy, 8.8, 7.6, (nx, ny) => {
      if (ny > 0.32 && nx > -0.2) return 6;
      if (ny < -0.45) return 5;
      return nx < -0.4 ? 3 : 4;
    });

    // Near giant kangaroo-like jumping hind leg!
    tube([[41, cy + 4], [36, cy + 12 + kick * 0.55], [48 + kick * 0.4, cy + 18 + kick * 0.6]], u => 2.1 - u * 0.6, (u, nx, ny) => ny < 0 ? 5 : 4);
    // Long springy foot
    tube([[47 + kick * 0.4, cy + 18 + kick * 0.6], [54 + kick * 0.4, cy + 18 + kick * 0.6]], () => 1.4, () => 6);

    // Tiny tucked T-Rex-like front paws!
    px(51, cy + 3, 6);
    px(52, cy + 4, 6);

    // Big adorable bunny-like long EARS bouncing slightly back on jump!
    const hx = 49, hy = cy - 4.5;
    const earTilt = hop * 2.5;
    for (const [ox, dark] of [[-3.5, true], [1.8, false]]) {
      tube([[hx + ox, hy - 3], [hx + ox - 2.5 - earTilt, hy - 14]], u => 2.5 - u * 0.4, (u, nx) => {
        if (Math.abs(nx) < 0.45 && u > 0.2 && u < 0.85) return 7;
        return dark ? 3 : 4;
      });
      if (!dark) {
        for (let dy = -12; dy <= -4; dy++) px(hx + ox - 2.3 + (dy + 4) * 0.25, hy + dy, 1);
      }
    }

    // Round cute head + fluffy white cheeks + pink button nose + big dark shiny eye!
    ell(hx, hy, 6.2, 5.4, (nx, ny) => {
      if (ny > 0.32) return 6;
      if (ny < -0.45) return 5;
      return 4;
    });
    px(hx + 6, hy + 0.5, 7); // cute pink nose
    px(hx + 7, hy + 2, 1); // whisker hint
    // Huge shiny black jerboa eye!
    px(hx + 2, hy - 1, 1); px(hx + 3, hy - 1, 1);
    px(hx + 2, hy, 1); px(hx + 3, hy, 1);
    px(hx + 2, hy - 1, 6);

    flush();
    return canvas;
  };
})();
return jerboa_16bit;
},
function(){
const tasmanian_devil_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Stout jet-black Tasmanian devil with stark WHITE chest stripe, glowing rosy-red round ears, snarling jaw!
  const PAL = [
    [0, 0, 0],
    [14, 12, 18],      // 1: dark outline
    [28, 28, 36],      // 2: jet-black fur shadow
    [52, 54, 66],      // 3: black fur mid sheen
    [82, 86, 102],     // 4: sleek dorsal highlight
    [214, 218, 226],   // 5: white chest stripe shadow
    [252, 254, 255],   // 6: stark white chest band / teeth / glint
    [176, 58, 66],     // 7: flushed rosy ear shadow / mouth
    [228, 92, 98],     // 8: vibrant flushed red round ear
    [252, 152, 152],   // 9: bright ear rim highlight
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
    const bark = (0.5 + 0.5 * Math.sin(ph)) * 3.8; // opens wide to snarl/bark!
    const earTwitch = (t >= 10 && t <= 14) ? -1.4 : 0;
    const tailWag = Math.sin(ph) * 2.2;
    const flushPulse = bark > 1.2 ? 9 : 8;
    grid.fill(0);

    const by = 41 - (bark > 1.5 ? 0.8 : 0);

    // Thick short tapering tail
    tube([[19, by + 2], [11, by + 4 + tailWag * 0.4], [6, by + 6 + tailWag]], u => 3.1 - u * 1.4, (u, nx, ny) => ny < 0 ? 3 : 2);

    // Far legs
    tube([[25, by + 4], [25, 53]], u => 3.0, () => 2);
    tube([[43, by + 4], [43, 53]], u => 3.0, () => 2);

    // Stocky muscular barrel-shaped jet-black body!
    tube([
      [19, by + 1],
      [30, by - 1],
      [42, by - 1],
      [49, by]
    ], u => {
      if (u < 0.3) return 7.0 + u * 8;
      if (u < 0.72) return 9.2;
      return 8.8 - (u - 0.72) * 8;
    }, (u, nx, ny) => {
      if (ny < -0.55) return 4;
      if (ny < -0.15) return 3;
      return 2;
    });

    // Iconic crisp WHITE chevron crescent across chest & tiny white rump patch!
    for (let dy = -1; dy <= 5; dy++) {
      for (let dx = -2; dx <= 3; dx++) {
        px(46 + dx, by + 4 + dy, dy > 3 ? 5 : 6);
      }
    }
    px(22, by - 6, 6);
    px(23, by - 6, 6);
    px(24, by - 5, 5);

    // Near sturdy legs
    tube([[22, by + 4], [22, 54]], u => 3.2 - u * 0.4, (u, nx) => nx < 0 ? 3 : 2);
    tube([[41, by + 4], [40, 54]], u => 3.2 - u * 0.4, (u, nx) => nx < 0 ? 3 : 2);
    ell(24, 54, 3.2, 1.6, () => 3);
    ell(42, 54, 3.2, 1.6, () => 3);

    // Iconic rosy-red round glowing Ears + stout big jaw head!
    const hx = 52, hy = by - 1;
    // Far flushed red ear
    ell(hx - 4, hy - 7.5 + earTwitch * 0.5, 3.6, 3.6, (nx, ny) => Math.hypot(nx, ny) < 0.6 ? 7 : 3);
    // Big gaping crimson mouth cavity behind teeth when snarling!
    if (bark > 0.6) {
      ell(hx + 7, hy + 2.5 + bark * 0.35, 5.2, 2.2 + bark * 0.45, () => 7);
    }
    // Heavy lower jaw hinging down
    tube([[hx + 1, hy + 3.5], [hx + 11, hy + 4 + bark]], u => 2.8 - u * 0.8, () => 2);
    if (bark > 0.8) {
      px(hx + 8, hy + 1.8 + bark * 0.8, 6);
      px(hx + 10, hy + 1.6 + bark * 0.8, 6);
    }

    // Thick broad upper skull & stubby snout
    ell(hx, hy - 0.5, 7.6, 6.2, (nx, ny) => ny < -0.45 ? 4 : (ny > 0.5 ? 2 : 3));
    tube([[hx + 3, hy - 1], [hx + 11.5, hy + 0.5]], u => 3.8 - u * 1.4, (u, nx, ny) => ny < -0.2 ? 4 : 3);
    if (bark > 0.8) {
      px(hx + 7, hy + 2.2, 6);
      px(hx + 10, hy + 2.2, 6);
    } else {
      for (let x = hx + 4; x <= hx + 11; x++) px(x, hy + 2.8, 1);
    }
    // Big cute rosy-black nose!
    px(hx + 12, hy, 8);
    px(hx + 12, hy + 1, 7);

    // Near vibrant ROSY-RED round ear twitching!
    ell(hx - 6.5, hy - 5.5 + earTwitch, 3.8, 3.6, (nx, ny) => {
      if (Math.hypot(nx, ny) < 0.62) return flushPulse;
      return 3;
    });

    // Small fierce dark gleaming eye!
    px(hx + 3, hy - 2.2, 1);
    px(hx + 4, hy - 2.2, 1);
    px(hx + 3, hy - 2.2, 6);

    flush();
    return canvas;
  };
})();
return tasmanian_devil_16bit;
},
function(){
const secretary_bird_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Regal tall secretary bird: crisp white & jet-black plumage, ultra-long legs stomping lightly, red face, black quill crest!
  const PAL = [
    [0, 0, 0],
    [22, 18, 28],      // 1: dark outline
    [32, 34, 44],      // 2: jet-black shorts / wing tips / crest
    [62, 66, 80],      // 3: black feather sheen
    [176, 186, 200],   // 4: pale silver-gray wing back
    [214, 222, 232],   // 5: white feather shadow
    [248, 250, 255],   // 6: pure noble white body / head
    [234, 92, 44],     // 7: iconic vivid red-orange bare face mask
    [252, 148, 72],    // 8: face highlight
    [218, 178, 146],   // 9: long slender pinkish-tan legs
    [164, 128, 102],   // 10: leg shadow
    [224, 218, 198],   // 11: hooked pale beak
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
    const sway = Math.sin(ph) * 2.8;
    // Graceful high-step stomp lift of the front leg!
    const stomp = Math.max(0, Math.sin(ph - 0.3)) * 5.8;
    const bodyBob = Math.sin(ph * 2) * 0.6;
    grid.fill(0);

    // Long slender pinkish-tan legs!
    // Back straight standing leg
    tube([[33, 39 + bodyBob], [32, 50], [32, 62]], () => 1.2, () => 10);
    px(34, 62, 10); px(35, 62, 10);
    // Front stomping leg!
    const kneeX = 39 + stomp * 0.6;
    const kneeY = 49 - stomp * 0.3;
    const footX = 38 + stomp * 0.8;
    const footY = 62 - stomp;
    tube([[38, 39 + bodyBob], [kneeX, kneeY], [footX, footY]], () => 1.25, () => 9);
    px(footX + 2, footY, 9);
    px(footX + 3, footY + 0.5, 9);

    // Iconic black feathered "cycling shorts" thighs!
    ell(33, 39 + bodyBob, 3.6, 5.2, () => 2);
    ell(38, 39 + bodyBob, 3.6, 5.0, (nx) => nx > 0.2 ? 3 : 2);

    // Long elegant black & white sweeping tail feathers extending back-left!
    tube([[29, 34 + bodyBob], [17, 39 + bodyBob], [9, 44 + bodyBob]], u => 2.8 - u * 1.4, (u) => u > 0.7 ? 2 : 5);
    tube([[29, 35 + bodyBob], [13, 45 + bodyBob]], u => 1.4, () => 6);

    // Sleek noble WHITE body with crisp black primary wing-tip edge!
    ell(35, 31 + bodyBob, 9.6, 6.2, (nx, ny) => {
      if (ny > 0.35 && nx < 0.2) return 2;
      if (ny < -0.4) return 6;
      return nx < -0.35 ? 4 : 5;
    });
    // Folded silver-gray & jet-black wing
    ell(32, 31 + bodyBob, 8.2, 4.2, (nx, ny) => {
      if (nx < -0.25 || ny > 0.5) return 2;
      return ny < -0.2 ? 5 : 4;
    });

    // Long slender proud white neck!
    const hx = 43, hy = 15 + bodyBob;
    tube([[41, 28 + bodyBob], [42, 21 + bodyBob], [hx, hy + 2]], u => 3.5 - u * 0.8, (u, nx) => nx > 0.2 ? 6 : 5);

    // Iconic radiating fan of 6 black quill feathers ("secretary pens") swaying behind head!
    for (let k = 0; k < 6; k++) {
      const u = k / 5;
      const ang = -2.75 + u * 0.92;
      const len = 14 + (k % 2) * 3.5;
      const ex = hx - 3 + Math.cos(ang) * len - sway * (0.4 + u * 0.6);
      const ey = hy - 2 + Math.sin(ang) * len * 0.75 + Math.abs(sway) * 0.4;
      tube([[hx - 3, hy - 1], [ex, ey]], r => 0.8 + (r > 0.7 ? 0.5 : 0), () => 2);
      px(ex, ey, 1);
    }

    // Noble white head with vivid RED-ORANGE bare face mask!
    ell(hx + 1, hy, 4.6, 3.8, (nx, ny) => ny < -0.3 ? 6 : 5);
    // Vivid red-orange face patch around eye
    ell(hx + 3, hy + 0.2, 2.5, 2.0, (nx, ny) => ny < 0 ? 8 : 7);
    // Sharp hooked eagle beak!
    tube([[hx + 5, hy], [hx + 9, hy + 1.5], [hx + 9.5, hy + 3.2]], u => 1.6 - u * 0.9, () => 11);
    // Proud crisp eye with white catchlight
    px(hx + 3, hy - 0.5, 1);
    px(hx + 3, hy - 0.5, 6);
    px(hx + 3.8, hy - 0.5, 1);

    flush();
    return canvas;
  };
})();
return secretary_bird_16bit;
},
function(){
const hoopoe_16bit = (() => {
  const S = 70;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Charming salmon-peach hoopoe bird, black-and-white zebra wings, slender curved beak, fanning black-tipped crown crest!
  const PAL = [
    [0, 0, 0],
    [28, 18, 26],      // 1: dark outline / crest tips
    [164, 86, 56],     // 2: peach deep shadow
    [212, 128, 86],    // 3: warm salmon-peach base
    [244, 174, 126],   // 4: soft peach highlight
    [255, 214, 176],   // 5: bright rim
    [248, 246, 240],   // 6: crisp white wing/tail stripes
    [40, 36, 46],      // 7: bold black wing/tail bars
    [242, 122, 48],    // 8: vivid orange-cinnamon crown crest
    [102, 86, 78],     // 9: slender curved bill / legs
    [255, 255, 255],   // 10: eye glint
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
    // Dramatic fanning black-tipped crown crest pops wide open and folds neatly down!
    const open = 0.5 + 0.5 * Math.sin(ph);
    const bob = Math.sin(ph * 2) * 0.7;
    grid.fill(0);

    const cx = 33, cy = 40 + bob;

    // Slender gray legs & perched toes
    for (const [lx, d] of [[31, true], [36, false]]) {
      tube([[lx, 49], [lx + 1, 58]], () => 1.0, () => 9);
      px(lx + 2, 58, 9);
      px(lx + 4, 58, 9);
      px(lx - 1, 58, 9);
    }

    // Bold black-and-white banded tail extending back-left
    tube([[25, cy + 2], [11, cy + 10]], u => 3.5 - u * 0.9, (u) => {
      return (u > 0.35 && u < 0.65) ? 6 : 7;
    });

    // Plump salmon-peach breast & body
    ell(cx, cy, 11.2, 8.8, (nx, ny) => {
      if (ny < -0.5) return 5;
      if (ny < 0.1) return 4;
      return ny > 0.55 ? 2 : 3;
    });

    // Iconic bold black-and-white ZEBRA-STRIPED folded wing!
    ell(cx - 2, cy - 0.5, 10.6, 5.8, (nx, ny, x) => {
      const band = Math.floor((x - 18) / 2.6) % 2 === 0;
      return band ? 7 : 6;
    });
    // Subtle dark crease outlining wing
    for (let a = 0.15; a <= Math.PI - 0.15; a += 0.2) {
      px(cx - 2 + Math.cos(a) * 10.6, cy - 0.5 + Math.sin(a) * 5.8, 1);
    }

    // Graceful warm peach neck rising to head
    const hx = 42, hy = 25 + bob;
    tube([[39, 34 + bob], [hx, hy + 2]], u => 5.4 - u * 0.8, (u, nx) => nx < -0.3 ? 3 : 4);

    // ICONIC FANNING BLACK-TIPPED ORANGE CROWN CREST!
    const numPlumes = 7;
    for (let k = 0; k < numPlumes; k++) {
      const u = k / (numPlumes - 1);
      // Closed = swept backward near horizontal; Open = grand fan overhead!
      const closedAng = -2.95 + u * 0.4;
      const openAng = -2.75 + u * 1.95;
      const ang = closedAng + (openAng - closedAng) * open;
      const len = 11.5 + Math.sin(u * Math.PI) * 5.5;
      const ex = hx + Math.cos(ang) * len;
      const ey = hy - 2.5 + Math.sin(ang) * len;
      tube([[hx + (u - 0.5) * 3, hy - 2.5], [ex, ey]], r => 1.75 - r * 0.35, (r) => {
        if (r > 0.78) return 1; // crisp black tip!
        if (r > 0.62) return 6; // signature tiny white sub-terminal ring!
        return r < 0.3 ? 4 : 8;
      });
    }

    // Head
    ell(hx, hy, 5.8, 5.0, (nx, ny) => ny < -0.4 ? 5 : (ny > 0.45 ? 2 : 3));

    // Long slender gracefully downward-curved bill!
    tube([[hx + 4, hy], [hx + 14, hy + 2], [hx + 21, hy + 6]], u => 1.8 * (1 - u * 0.72) + 0.25, () => 9);

    // Cute bright round eye with white catchlight
    px(hx + 2, hy - 1, 1); px(hx + 3, hy - 1, 1);
    px(hx + 2, hy, 1); px(hx + 3, hy, 1);
    px(hx + 2, hy - 1, 10);

    flush();
    return canvas;
  };
})();
return hoopoe_16bit;
}
]);
