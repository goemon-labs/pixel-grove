window.pixelBatch("2071-iso",[
function(){
const mahjongtile_iso = (() => {
  // 麻雀牌　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#271729", C: "#dfefff", W: "#fffdf2", M: "#982232",
    R: "#df252c", P: "#ff8278", T: "#ca9669", I: "#ebc594",
    F: "#fff3cf", V: "#0b4937", N: "#0d8559", U: "#37c27e",
    Q: "#153a55", X: "#148c8a"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const ox = 41, oy = 63;
  function proj(u, v, z) {
    return [ox + u * 0.88 - v * 0.88, oy + u * 0.44 + v * 0.44 - z];
  }

  function faceFlower(u, z) {
    // 1-pin (一筒) concentric carved circle flower centered at (u=0, z=22)
    const du = u, dz = z - 22;
    const r = Math.hypot(du, dz);
    if (r > 12.8) return null;
    const ang = Math.atan2(dz, du);
    if (r > 11.4) return "Q";
    if (r > 9.8) return Math.sin(ang * 12) > 0.25 ? "X" : "Q";
    if (r > 8.6) return "F";
    if (r > 5.8) {
      const petal = Math.abs(Math.sin(ang * 4));
      if (petal > 0.48) return r > 7.2 ? "R" : "M";
      return "Q";
    }
    if (r > 4.6) return "F";
    if (r > 3.2) return "N";
    if (r > 2.3) return "F";
    if (r > 1.2) return "R";
    return "P";
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 60;
    const tiltAmt = pulse(t, 7, 23, 29, 46) * 0.22;
    const ca = Math.cos(tiltAmt), sa = Math.sin(tiltAmt);

    // Tile dims: width u in [-16, 16], thickness v in [-12, 12], height z in [0, 44]
    // Back layer (v in [-12, -4]): jade green U/N/V
    // Middle accent seam (v in [-4, -1.5]): warm bamboo tan T/I
    // Front ivory block (v in [-1.5, 12]): cream ivory W/F/I/C
    const W = 16, H = 44;
    function map(u, v, z) {
      // Pivot backward along bottom back edge (v=-12, z=0)
      const lv = v + 12;
      const rv = -12 + lv * ca - z * sa;
      const rz = lv * sa + z * ca;
      return [u, rv, rz];
    }

    // Iterate surface shell voxels of rounded-corner tile
    for (let u = -W; u <= W; u += 0.55) {
      for (let z = 0; z <= H; z += 0.55) {
        // Rounded rectangle SDF mask in (u, z)
        const ax = Math.max(0, Math.abs(u) - (W - 4.0));
        const az = Math.max(0, Math.abs(z - H / 2) - (H / 2 - 4.0));
        if (Math.hypot(ax, az) > 4.0) continue;
        const onRim = Math.hypot(ax, az) > 2.9;

        for (let v = -12; v <= 12; v += 0.65) {
          const isFront = v > 11.3, isBack = v < -11.3;
          if (!isFront && !isBack && !onRim) continue;
          const [mu, mv, mz] = map(u, v, z);
          const [sx, sy] = proj(mu, mv, mz);
          const dp = mu + mv + mz * 0.05;

          let c;
          if (v < -4.0) {
            // Jade green back half
            c = isBack ? "V" : (z > H - 4 ? "U" : u > 12 ? "V" : "N");
          } else if (v < -1.5) {
            c = z > H - 4 ? "I" : "T";
          } else if (isFront) {
            const fc = faceFlower(u, z);
            if (fc) c = fc;
            else if (onRim) c = (z > H - 4 || u < -12) ? "W" : "I";
            else c = (u + (H - z) * 0.3 < -2) ? "W" : (z > 10 ? "F" : "I");
          } else {
            // Top / right-side bevels
            if (z > H - 4) c = v < 0 ? "C" : "W";
            else if (u > 12) c = v > 5 ? "I" : "T";
            else c = "F";
          }
          px(c, Math.round(sx), Math.round(sy), dp);
        }
      }
    }

    // Animated white glint sweeping around carved 1-pin medallion rim!
    const sweep = t - 11;
    if (sweep > 0 && sweep < 36) {
      const th = (sweep * Math.PI) / 18;
      const gu = -Math.sin(th) * 11.8;
      const gz = 22 + Math.cos(th) * 11.8;
      const [mu, mv, mz] = map(gu, 12.2, gz);
      const [gx, gy] = proj(mu, mv, mz);
      const rad = sweep % 9 === 0 ? 2 : 1;
      for (let d = -rad; d <= rad; d++) {
        px("W", Math.round(gx + d), Math.round(gy), 40);
        px("W", Math.round(gx), Math.round(gy + d), 40);
      }
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mahjongtile_iso;
},
function(){
const chessboard_iso = (() => {
  // チェス盤　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#291929", D: "#401c23", B: "#3b2028", H: "#562833",
    J: "#70352c", s: "#9e533c", T: "#bd7251", O: "#dba166",
    I: "#ffcf86", F: "#ffeda8", W: "#fff2c8"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 40, oy = 42;
  function proj(u, v, z) {
    return [ox + u * 0.78 - v * 0.78, oy + u * 0.39 + v * 0.39 - z];
  }

  function polyZ(pts, c, zB = 0) {
    let minY = size, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(size - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          const f = (y - a[1]) / (b[1] - a[1]);
          xs.push([a[0] + f * (b[0] - a[0]), a[2] + f * (b[2] - a[2])]);
        }
      }
      xs.sort((a, b) => a[0] - b[0]);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(2, Math.floor(xs[k][0]));
        const x1 = Math.min(size - 3, Math.ceil(xs[k + 1][0]));
        const sp = Math.max(1, xs[k + 1][0] - xs[k][0]);
        for (let x = x0; x <= x1; x++) {
          px(c, x, y, xs[k][1] + ((x - xs[k][0]) / sp) * (xs[k + 1][1] - xs[k][1]) + zB);
        }
      }
    }
  }

  function box(u0, v0, z0, u1, v1, z1, cTop, cLeft, cRight) {
    const p = (u, v, z) => { const [sx, sy] = proj(u, v, z); return [sx, sy, u + v + z * 0.02]; };
    polyZ([p(u0, v1, z0), p(u1, v1, z0), p(u1, v1, z1), p(u0, v1, z1)], cLeft, 0);
    polyZ([p(u1, v0, z0), p(u1, v1, z0), p(u1, v1, z1), p(u1, v0, z1)], cRight, 0);
    polyZ([p(u0, v0, z1), p(u1, v0, z1), p(u1, v1, z1), p(u0, v1, z1)], cTop, 0.02);
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 72;
    const shinePos = -26 + (t / 72) * 56;

    // Thick corner wooden feet underneath board
    const B = 18.8;
    for (const [fu, fv] of [[-B + 2, -B + 2], [B - 2, -B + 2], [-B + 2, B - 2], [B - 2, B - 2]]) {
      box(fu - 2.2, fv - 2.2, -5.2, fu + 2.2, fv + 2.2, -3.2, "H", "B", "D");
    }

    // Thick beveled outer wooden frame slab
    box(-B, -B, -3.2, B, B, 0.0, "T", "O", "H");
    // Highlight trim step & recessed dark inner bevel around playing field
    box(-B + 1.0, -B + 1.0, 0.0, B - 1.0, B - 1.0, 1.4, "I", "T", "J");
    box(-16.6, -16.6, 1.4, 16.6, 16.6, 1.65, "D", "D", "D");

    // 8x8 inlaid checkerboard squares sampled cleanly in (u, v) to avoid seam gaps!
    const sq = 4.0;
    for (let u = -16; u < 16; u += 0.45) {
      for (let v = -16; v < 16; v += 0.45) {
        const i = Math.floor((u + 16) / sq);
        const j = Math.floor((v + 16) / sq);
        const isLight = (i + j) % 2 === 0;
        const d = shinePos - (u + v * 0.42);
        const inPane = d > 0 && d < 10.5 && !(d > 5.0 && d < 6.6);
        let c;
        if (isLight) {
          c = inPane ? (d > 2 && d < 4.2 ? "W" : "F") : "I";
        } else {
          c = inPane ? (d > 2 && d < 4.2 ? "T" : "s") : "J";
        }
        const [sx, sy] = proj(u, v, 1.72);
        px(c, Math.round(sx), Math.round(sy), u + v + 0.8);
      }
    }

    // Crisp specular edge highlight along upper-left & left-front rim
    for (let u = -B + 1.2; u < B - 1.2; u += 0.6) {
      const [x1, y1] = proj(u, B - 0.8, 1.5);
      px("F", Math.round(x1), Math.round(y1), u + B + 1.0);
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chessboard_iso;
},
function(){
const puzzlecube_iso = (() => {
  // 立体パズル　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#181329", D: "#403047", S: "#8ca3c4", C: "#dfeafb", W: "#ffffff",
    E: "#aa162f", R: "#f13239", P: "#ff7a6e",
    J: "#a8360b", o: "#ff6514", T: "#ffac58",
    O: "#bf630d", G: "#ffce1b", Y: "#fff677",
    V: "#066447", U: "#0db55c", L: "#67f79b",
    b: "#143795", c: "#2865dc", d: "#48c5fe"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Exact sticker color sets matching 16bit [dark, mid, light]
  const cols = [
    ["E", "R", "P"], // 0 red
    ["b", "c", "d"], // 1 blue
    ["O", "G", "Y"], // 2 yellow
    ["V", "U", "L"], // 3 green
    ["S", "C", "W"], // 4 white
    ["J", "o", "T"]  // 5 orange
  ];

  // Scrambled facelet arrays (3x3 per face: Top, Left(+v), Right(+u), BackL(-u), BackR(-v))
  const faces = {
    top:    [1, 2, 0, 3, 0, 4, 2, 0, 1],
    left:   [5, 4, 3, 4, 1, 3, 1, 3, 2],
    right:  [3, 5, 2, 2, 2, 0, 4, 1, 4],
    backL:  [3, 5, 1, 0, 5, 0, 4, 2, 3],
    backR:  [2, 1, 5, 0, 4, 3, 1, 5, 2]
  };

  const ox = 40, oy = 42;
  function proj(x, y, z) {
    // Standard 2:1 iso: +x right-down, +y left-down, +z up
    return [ox + (x - y) * 0.90, oy + (x + y) * 0.45 - z * 1.0];
  }

  function drawQuad(pts, color) {
    let minY = size, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(size - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          const f = (y - a[1]) / (b[1] - a[1]);
          xs.push([a[0] + f * (b[0] - a[0]), a[2] + f * (b[2] - a[2])]);
        }
      }
      xs.sort((a, b) => a[0] - b[0]);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(2, Math.floor(xs[k][0]));
        const x1 = Math.min(size - 3, Math.ceil(xs[k + 1][0]));
        const sp = Math.max(1, xs[k + 1][0] - xs[k][0]);
        for (let x = x0; x <= x1; x++) {
          const z = xs[k][1] + ((x - xs[k][0]) / sp) * (xs[k + 1][1] - xs[k][1]);
          px(color, x, y, z);
        }
      }
    }
  }

  function drawSlab(zBot, zTop, rot, rowStart, rowEnd) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const R = 17.5;
    const xf = (x, y, z) => {
      const rx = x * cr - y * sr;
      const ry = x * sr + y * cr;
      const [sx, sy] = proj(rx, ry, z);
      return [sx, sy, rx + ry + z * 0.08];
    };

    // Draw dark plastic cube core faces
    const core = [
      [[ -R, -R, zTop ], [ R, -R, zTop ], [ R, R, zTop ], [ -R, R, zTop ], "D"],
      [[ -R, R, zBot ], [ R, R, zBot ], [ R, R, zTop ], [ -R, R, zTop ], "K"],
      [[ R, -R, zBot ], [ R, R, zBot ], [ R, R, zTop ], [ R, -R, zTop ], "K"],
      [[ -R, -R, zBot ], [ -R, R, zBot ], [ -R, R, zTop ], [ -R, -R, zTop ], "K"],
      [[ -R, -R, zBot ], [ R, -R, zBot ], [ R, -R, zTop ], [ -R, -R, zTop ], "K"]
    ];
    for (const [p0, p1, p2, p3, col] of core) {
      drawQuad([xf(...p0), xf(...p1), xf(...p2), xf(...p3)], col);
    }

    const cell = (R * 2) / 3;
    const pad = 1.4;
    // Draw colored sticker tiles on visible faces (z-buffer culls backfaces naturally!)
    if (zTop > 10) {
      // Top face (lightest tone: index 2)
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const x0 = -R + c * cell + pad, x1 = -R + (c + 1) * cell - pad;
          const y0 = -R + r * cell + pad, y1 = -R + (r + 1) * cell - pad;
          const col = cols[faces.top[r * 3 + c]][2];
          drawQuad([xf(x0, y0, zTop + 0.15), xf(x1, y0, zTop + 0.15), xf(x1, y1, zTop + 0.15), xf(x0, y1, zTop + 0.15)], col);
        }
      }
    }
    // Draw side stickers for rows in [rowStart, rowEnd]
    const sideDefs = [
      { arr: faces.left,  tone: 1, mk: (u0, u1, z0, z1) => [xf(u0, R + 0.15, z0), xf(u1, R + 0.15, z0), xf(u1, R + 0.15, z1), xf(u0, R + 0.15, z1)] },
      { arr: faces.right, tone: 0, mk: (u0, u1, z0, z1) => [xf(R + 0.15, -u0, z0), xf(R + 0.15, -u1, z0), xf(R + 0.15, -u1, z1), xf(R + 0.15, -u0, z1)] },
      { arr: faces.backL, tone: 1, mk: (u0, u1, z0, z1) => [xf(-R - 0.15, u0, z0), xf(-R - 0.15, u1, z0), xf(-R - 0.15, u1, z1), xf(-R - 0.15, u0, z1)] },
      { arr: faces.backR, tone: 0, mk: (u0, u1, z0, z1) => [xf(-u0, -R - 0.15, z0), xf(-u1, -R - 0.15, z0), xf(-u1, -R - 0.15, z1), xf(-u0, -R - 0.15, z1)] }
    ];
    for (let r = rowStart; r <= rowEnd; r++) {
      // r=0 is top row, r=2 is bottom row
      const z1 = 17.5 - r * cell - pad;
      const z0 = 17.5 - (r + 1) * cell + pad;
      for (const sd of sideDefs) {
        for (let c = 0; c < 3; c++) {
          const u0 = -R + c * cell + pad, u1 = -R + (c + 1) * cell - pad;
          const col = cols[sd.arr[r * 3 + c]][sd.tone];
          drawQuad(sd.mk(u0, u1, z0, z1), col);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 72;
    const motion = pulse(t, 6, 30, 42, 66);
    const turn = (1 - Math.cos(motion * Math.PI)) * (Math.PI / 4); // rotates full 90° and back!

    // Bottom two fixed layers
    drawSlab(-17.5, 5.8, 0, 1, 2);
    // Top rotating layer!
    drawSlab(5.8, 17.5, turn, 0, 0);

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return puzzlecube_iso;
},
function(){
const bamboocopter_iso = (() => {
  // 竹とんぼ　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#34222b", W: "#fffcf5", H: "#703d21", J: "#a25725",
    O: "#c7762b", T: "#eda446", G: "#fabb4c", I: "#ffdc7c",
    Y: "#ffed9e"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 40, oy = 33;
  function proj(u, v, z) {
    return [ox + u * 0.88 - v * 0.88, oy + u * 0.44 + v * 0.44 - z];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 54;
    const a = (t * Math.PI) / 27;
    const lift = (1 - Math.cos(a)) * 4.2; // gentle float up & down!
    const spin = a * 3 + 0.35 * Math.sin(a) - 0.785; // starts wide horizontally across screen!
    const cs = Math.cos(spin), sn = Math.sin(spin);

    // 1. Long slender tapered bamboo dowel shaft
    for (let z = -30; z <= 3; z += 0.45) {
      const f = (z + 30) / 33;
      const r = 2.3 + f * 0.35;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.25) {
        const u = Math.cos(ang) * r;
        const v = Math.sin(ang) * r;
        const [sx, sy] = proj(u, v, z + lift);
        const lit = -Math.cos(ang) * 0.65 - Math.sin(ang) * 0.35;
        let c = lit > 0.35 ? "I" : lit > 0.05 ? "G" : lit > -0.28 ? "T" : lit > -0.58 ? "O" : "H";
        if (Math.abs(z + 18) < 0.7 || Math.abs(z + 2) < 0.7) c = "H"; // bamboo node rings!
        px(c, Math.round(sx), Math.round(sy), u + v + (z + lift) * 0.08);
      }
    }

    // 2. Single twisted bamboo propeller wing blade spinning horizontally in 3D iso!
    const halfLen = 27.5;
    for (let s = -halfLen; s <= halfLen; s += 0.48) {
      const q = Math.abs(s) / halfLen;
      // Gently tapered paddle profile, pinched waist at hub
      let halfW = q < 0.14 ? 3.8 : 3.8 + Math.sin(Math.min(1, (q - 0.14) / 0.86) * Math.PI * 0.85) * 1.9;
      if (q > 0.90) halfW *= Math.sqrt(Math.max(0, (1 - q) / 0.10));
      // Opposite pitch twist on left (-s) vs right (+s) blade!
      const twist = Math.tanh(s * 0.18) * 0.44;
      const ct = Math.cos(twist), st = Math.sin(twist);

      for (let w = -halfW; w <= halfW; w += 0.48) {
        const lw = w * ct;
        const lz = w * st;
        const u = s * cs - lw * sn;
        const v = s * sn + lw * cs;
        const z = 2.0 + lift + lz;
        const [sx, sy] = proj(u, v, z);
        const dp = u + v + z * 0.08 + 1.0;

        // Bright top grain + shaded twisted side edges
        const edge = Math.abs(w) > halfW - 0.95;
        const lit = lz * 0.28 + (s < 0 ? 0.14 : -0.1) + (Math.sin(s * 0.65) > 0.5 ? 0.1 : 0);
        let c;
        if (edge) c = lz > 0 ? "Y" : "H";
        else if (lit > 0.35) c = "Y";
        else if (lit > 0.12) c = "I";
        else if (lit > -0.12) c = "G";
        else if (lit > -0.35) c = "T";
        else c = "O";

        px(c, Math.round(sx), Math.round(sy), dp);
        // Subtle 2px blade thickness rim
        px("H", Math.round(sx), Math.round(sy + 1), dp - 0.2);
        px("J", Math.round(sx), Math.round(sy + 2), dp - 0.4);
      }
    }

    // Center hub pin cap sticking slightly through top of propeller!
    for (let z = 3.0; z <= 5.2; z += 0.45) {
      for (let dx = -2.4; dx <= 2.4; dx += 0.5) {
        for (let dy = -2.4; dy <= 2.4; dy += 0.5) {
          if (dx * dx + dy * dy > 5.7) continue;
          const [sx, sy] = proj(dx, dy, z + lift);
          px(z > 4.6 ? (dx + dy < 0 ? "Y" : "I") : (dx > 0 ? "H" : "O"), Math.round(sx), Math.round(sy), dx + dy + (z + lift) * 0.08 + 2.5);
        }
      }
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bamboocopter_iso;
},
function(){
const papercrane_iso = (() => {
  // 折り鶴　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#31162d", M: "#8e1736", E: "#c82743", R: "#f4404a",
    P: "#ff8580", I: "#ffd7cb"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 39, oy = 50;
  function proj(u, v, z) {
    return [ox + u * 1.15 - v * 1.15, oy + u * 0.57 + v * 0.57 - z * 1.25];
  }

  function tri(a, b, c, color, zBias = 0) {
    const pa = [...proj(...a), a[0] + a[1] + a[2] * 0.3];
    const pb = [...proj(...b), b[0] + b[1] + b[2] * 0.3];
    const pc = [...proj(...c), c[0] + c[1] + c[2] * 0.3];
    const pts = [pa, pb, pc];
    let minY = size, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(size - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0; i < 3; i++) {
        const p1 = pts[i], p2 = pts[(i + 1) % 3];
        if ((p1[1] <= y && p2[1] > y) || (p2[1] <= y && p1[1] > y)) {
          const f = (y - p1[1]) / (p2[1] - p1[1]);
          xs.push([p1[0] + f * (p2[0] - p1[0]), p1[2] + f * (p2[2] - p1[2])]);
        }
      }
      xs.sort((p, q) => p[0] - q[0]);
      if (xs.length >= 2) {
        const x0 = Math.max(2, Math.floor(xs[0][0]));
        const x1 = Math.min(size - 3, Math.ceil(xs[1][0]));
        const sp = Math.max(1, xs[1][0] - xs[0][0]);
        for (let x = x0; x <= x1; x++) {
          px(color, x, y, xs[0][1] + ((x - xs[0][0]) / sp) * (xs[1][1] - xs[0][1]) + zBias);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 60;
    const a = (t * Math.PI) / 30;
    const flap = Math.sin(a) * 10.5;
    const bob = Math.sin(a - 0.6) * 2.0;

    // Crane oriented flying toward right-front (+u): tail left-back (-u), wings across +-v
    const zB = bob;
    // Central faceted origami diamond body
    const front = [10, 0, 2 + zB];
    const back = [-10, 0, 2 + zB];
    const leftSide = [0, 8, 2 + zB];
    const rightSide = [0, -8, 2 + zB];
    const topPeak = [0, 0, 9.5 + zB];
    const botPeak = [0, 0, -5.5 + zB];

    // Upper body facets (brightest red/pink)
    tri(front, rightSide, topPeak, "R");
    tri(front, leftSide, topPeak, "P");
    tri(back, rightSide, topPeak, "E");
    tri(back, leftSide, topPeak, "R");
    // Lower faceted diamond belly (deeper crimson)
    tri(front, leftSide, botPeak, "E");
    tri(front, rightSide, botPeak, "M");
    tri(back, leftSide, botPeak, "M");
    tri(back, rightSide, botPeak, "M");

    // Slender folded neck rising right-forward (+u) with folded downward beak!
    const nBaseL = [7, 2.8, 2 + zB], nBaseR = [7, -2.8, 2 + zB], nTip = [19, 0, 23 + zB];
    const nMid = [14, 0, 12 + zB];
    tri(nBaseL, front, nTip, "R");
    tri(nBaseR, front, nTip, "E");
    tri(nBaseL, nMid, nTip, "P");
    // Folded beak pointing down-right
    const bTip = [26, 0, 16.5 + zB], bBackL = [19, 1.5, 20 + zB], bBackR = [19, -1.5, 20 + zB];
    tri(nTip, bBackL, bTip, "P");
    tri(nTip, bBackR, bTip, "E");

    // Slender folded tail rising left-backward (-u)
    const tBaseL = [-7, 2.8, 2 + zB], tBaseR = [-7, -2.8, 2 + zB], tTip = [-22, 0, 22 + zB];
    tri(tBaseL, back, tTip, "R");
    tri(tBaseR, back, tTip, "M");
    tri(tBaseL, [-11, 1.8, 12 + zB], tTip, "P");

    // Right far wing (+z flap, angled toward -v)
    const wRF = [6.5, -5.0, 5.5 + zB], wRB = [-6.5, -5.0, 5.5 + zB];
    const wRTip = [-1.5, -24.0, 19.5 + flap + zB];
    tri(wRF, wRB, wRTip, flap > 0 ? "R" : "P", 0.2);
    // Faint underside crease peek
    tri(wRF, [-1.0, -21.0, 17.5 + flap + zB], wRTip, "I", 0.25);

    // Left near wing (+z flap, angled toward +v) - clearly displays bright top or pale underside fold!
    const wLF = [6.5, 5.0, 5.5 + zB], wLB = [-6.5, 5.0, 5.5 + zB];
    const wLTip = [1.5, 23.0, 18.5 + flap + zB];
    const wCrease = [0, 14.0, 11.5 + flap * 0.65 + zB];
    tri(wLF, wLB, wCrease, flap < -2 ? "I" : "P", 0.2);
    tri(wLF, wCrease, wLTip, flap < -2 ? "P" : "R", 0.22);
    tri(wLB, wCrease, wLTip, flap < -2 ? "I" : "E", 0.22);

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return papercrane_iso;
},
function(){
const nestingdoll_iso = (() => {
  // マトリョーシカ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#2e1328", W: "#fffcf5", M: "#84142c", E: "#b71930",
    R: "#f13639", P: "#ff857c", H: "#69212b", J: "#993b22",
    O: "#cf722e", T: "#ef9945", G: "#ffbd32", Y: "#fff38b",
    I: "#ffcd97", F: "#ffefc5", V: "#144832", U: "#45b547"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Smooth lathe radius profile for plump matryoshka doll (h: 0 base -> 44 head crown)
  function dollR(h) {
    if (h < 3) return 10.5 + h * 1.1;
    if (h < 22) return 13.8 + Math.sin(((h - 3) / 19) * Math.PI * 0.9) * 3.8;
    if (h < 30) return 12.6 + Math.sin(((h - 22) / 8) * Math.PI) * 1.0;
    if (h < 42) return 12.0 * Math.sin(((h - 25) / 17.5) * Math.PI * 0.92);
    return Math.max(0, 5.2 * (1 - (h - 42) / 2.2));
  }

  const aspect = 0.44;
  function drawDollRing(cx, cy, h, r, colorFn) {
    for (let ang = 0; ang < Math.PI * 2; ang += 0.045) {
      const dx = Math.cos(ang) * r;
      const dy = Math.sin(ang) * r * aspect;
      const dp = dy * 2.2 + h * 0.14;
      px(colorFn(ang, dx, dy), Math.round(cx + dx), Math.round(cy - h + dy), dp);
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 72;
    const open = pulse(t, 10, 28, 40, 58);
    const lift = open * 15.0;
    const cx = 40, cy = 67;

    // 1. Small green-scarfed inner nesting doll peeking out when open!
    if (open > 0.04) {
      for (let h = 14; h <= 34; h += 0.5) {
        const f = (h - 14) / 20;
        const r = Math.sin(f * Math.PI * 0.88) * 9.5;
        drawDollRing(cx, cy, h, r, (ang) => {
          const u = Math.cos(ang), front = Math.sin(ang) > 0;
          if (front && Math.abs(u) < 0.56 && h > 22 && h < 31) {
            if (Math.abs(h - 26.5) < 0.9 && Math.abs(Math.abs(u) - 0.24) < 0.11) return "K";
            return u < -0.1 ? "F" : "I";
          }
          return u < -0.25 ? "U" : u < 0.45 ? "U" : "V";
        });
      }
    }

    // 2. Lower wooden red shell with golden floral belly painting (h: 0 -> 19)
    for (let h = 0; h <= 19; h += 0.48) {
      const r = dollR(h);
      drawDollRing(cx, cy, h, r, (ang) => {
        const u = Math.cos(ang), front = Math.sin(ang) > 0;
        if (h > 17.5) return u < 0 ? "F" : "I"; // turned wooden seam lip
        if (h < 2.2) return "M";
        if (front && h > 5 && h < 15.5) {
          // Big cheerful yellow flower on belly with green leaves!
          const fd = Math.hypot(u * 12, h - 10.2);
          if (fd < 2.0) return "O";
          if (fd < 4.5 && Math.sin(Math.atan2(h - 10.2, u * 12) * 5) > -0.25) return u < 0.1 ? "Y" : "G";
          if (Math.abs(h - 9.0) < 2.0 && Math.abs(Math.abs(u) - 0.45) < 0.15) return "U";
        }
        const lit = -u * 0.6 + Math.sin(ang) * 0.35;
        return lit > 0.38 ? "P" : lit > -0.18 ? "R" : lit > -0.52 ? "E" : "M";
      });
    }
    // Hollow dark wooden interior rim inside lower half!
    if (open > 0.05) {
      const rIn = dollR(19);
      for (let rr = 0; rr <= rIn; rr += 0.6) {
        drawDollRing(cx, cy, 19, rr, () => rr > rIn - 2.2 ? "I" : rr > rIn - 3.6 ? "J" : "H");
      }
    }

    // 3. Upper wooden shell lifting cleanly upward (h: 19 -> 44)
    for (let h = 19; h <= 44; h += 0.48) {
      const r = dollR(h);
      drawDollRing(cx, cy + 0 - lift, h, r, (ang) => {
        const u = Math.cos(ang), front = Math.sin(ang) > 0;
        if (h < 20.5) return u < 0 ? "I" : "J";
        // Scarf apron gold bow knot under chin
        if (front && h >= 21 && h <= 24.5 && Math.abs(u) < 0.35) return u < 0 ? "Y" : "G";
        // Cute round painted face framed by red headscarf!
        if (front && h > 25.5 && h < 36.5 && Math.abs(u) < 0.62 && Math.hypot(u * 10, (h - 30.8) * 1.1) < 6.0) {
          // Bangs curve
          if (h > 34.0) return "J";
          // Eyes with white sparkle
          if (Math.hypot((Math.abs(u) - 0.25) * 10, h - 31.2) < 1.3) {
            return (h > 31.5 && u < 0.28 && u > -0.28) ? "W" : "K";
          }
          // Rosy cheeks
          if (Math.hypot((Math.abs(u) - 0.38) * 10, h - 29.0) < 1.5) return "P";
          // Tiny red smile
          if (Math.abs(u) < 0.14 && Math.abs(h - 27.6) < 0.65) return "R";
          return u < -0.1 ? "F" : "I";
        }
        const lit = -u * 0.6 + Math.sin(ang) * 0.35;
        return lit > 0.38 ? "P" : lit > -0.18 ? "R" : lit > -0.52 ? "E" : "M";
      });
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return nestingdoll_iso;
},
function(){
const ringtoss_iso = (() => {
  // 輪投げ　12fps・66コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#271821", W: "#fffcf5", M: "#881636", R: "#f52d46",
    P: "#ff9992", H: "#6f2e28", J: "#ac5529", O: "#cc722c",
    T: "#f5a047", I: "#ffd587"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const ox = 40, oy = 57;
  function proj(u, v, z) {
    return [ox + u * 0.78 - v * 0.78, oy + u * 0.39 + v * 0.39 - z * 0.86];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 66;
    const drop = pulse(t, 5, 29, 44, 61);
    const bounce = 3.6 * pulse(t, 29, 32, 34, 38);
    const ringZ = 39.0 - 30.5 * drop * drop + bounce;
    const spin = (t * Math.PI) / 11;
    const wob = 1 - 0.88 * drop;
    const ringU = Math.cos(spin) * 4.5 * wob;
    const ringV = Math.sin(spin) * 3.5 * wob;
    const tiltX = Math.sin(spin) * 0.30 * wob;
    const tiltY = Math.cos(spin) * 0.18 * wob;

    // 1. Low turned round wooden base disc (z: 0 -> 5.8, R = 21.5)
    const R = 21.5;
    for (let z = 0; z <= 5.8; z += 0.5) {
      const r = z > 4.6 ? R - (z - 4.6) * 0.8 : R;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.04) {
        const u = Math.cos(ang) * r, v = Math.sin(ang) * r;
        const [sx, sy] = proj(u, v, z);
        const lit = -Math.cos(ang) * 0.55 - Math.sin(ang) * 0.35;
        const c = z > 4.6 ? (lit > 0 ? "I" : "T") : lit > 0.3 ? "T" : lit > -0.25 ? "O" : "H";
        px(c, Math.round(sx), Math.round(sy), u + v + z * 0.35);
      }
    }
    // Wood grain top face of base disc
    for (let u = -R; u <= R; u += 0.55) {
      for (let v = -R; v <= R; v += 0.55) {
        const d = Math.hypot(u, v);
        if (d > R - 0.6) continue;
        const [sx, sy] = proj(u, v, 5.8);
        const ring = Math.abs(Math.sin(d * 0.52)) < 0.25;
        const c = d < 6.0 ? "H" : ring ? "O" : (u + v < -4 ? "I" : "T");
        px(c, Math.round(sx), Math.round(sy), u + v + 5.8 * 0.35 + 0.1);
      }
    }

    // 2. Upright turned wooden peg rising from center (z: 5.5 -> 45.5)
    for (let z = 5.5; z <= 45.5; z += 0.45) {
      const r = z > 42.5 ? 4.4 * Math.sqrt(Math.max(0.05, (46.0 - z) / 3.5)) : z < 9.0 ? 4.8 : 3.9;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.12) {
        const u = Math.cos(ang) * r, v = Math.sin(ang) * r;
        const [sx, sy] = proj(u, v, z);
        const lit = -Math.cos(ang) * 0.6 - Math.sin(ang) * 0.3;
        const c = lit > 0.38 ? "I" : lit > 0.0 ? "T" : lit > -0.35 ? "O" : "H";
        px(c, Math.round(sx), Math.round(sy), u + v + z * 0.02 + 1.0);
      }
    }

    // 3. Glossy chunky 3D red torus ring orbiting & dropping around the peg!
    const Rmaj = 15.2, Rmin = 3.6;
    const cxT = Math.cos(tiltX), sxT = Math.sin(tiltX);
    const cyT = Math.cos(tiltY), syT = Math.sin(tiltY);
    for (let th = 0; th < Math.PI * 2; th += 0.055) {
      const ct = Math.cos(th), st = Math.sin(th);
      for (let ph = 0; ph < Math.PI * 2; ph += 0.25) {
        const cp = Math.cos(ph), sp = Math.sin(ph);
        const lu = (Rmaj + Rmin * cp) * ct;
        const lv = (Rmaj + Rmin * cp) * st;
        const lz = Rmin * sp;
        // Tilt ring
        const v1 = lv * cxT - lz * sxT;
        const z1 = lv * sxT + lz * cxT;
        const u2 = lu * cyT + z1 * syT;
        const z2 = -lu * syT + z1 * cyT;
        const u = ringU + u2, v = ringV + v1, z = ringZ + z2;
        const [sx, sy] = proj(u, v, z);
        const lit = sp * 0.65 - ct * 0.35 - st * 0.2;
        let c;
        if (lit > 0.72 && th > 1.8 && th < 2.8) c = "W";
        else if (lit > 0.42) c = "P";
        else if (lit > -0.15) c = "R";
        else c = "M";
        px(c, Math.round(sx), Math.round(sy), u + v + z * 0.02 + 1.0);
      }
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ringtoss_iso;
},
function(){
const tuba_iso = (() => {
  // チューバ　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#3a1b26", W: "#fffcf5", H: "#823410", J: "#aa4b0f",
    O: "#d17308", G: "#ffbc15", I: "#ffdb64", Y: "#fff37a"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const ox = 39, oy = 46;
  function proj(u, v, z) {
    return [ox + u * 0.88 - v * 0.45, oy + u * 0.22 + v * 0.48 - z];
  }

  function tube(pts, rFn) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.4));
      for (let s = 0; s <= steps; s++) {
        const f = s / steps;
        const g = (i + f) / (pts.length - 1);
        const u = a[0] + (b[0] - a[0]) * f;
        const v = a[1] + (b[1] - a[1]) * f;
        const z = a[2] + (b[2] - a[2]) * f;
        const r = rFn(g);
        const [cx, cy] = proj(u, v, z);
        const ri = Math.ceil(r);
        const dp0 = v * 1.4 + u * 0.1 + z * 0.06;
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > r * r) continue;
            const nz = -dy / r, nu = dx / r, nv = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
            const lit = nz * 0.55 - nu * 0.45 + nv * 0.25;
            let c;
            if (lit > 0.72) c = "Y";
            else if (lit > 0.35) c = "I";
            else if (lit > 0.02) c = "G";
            else if (lit > -0.32) c = "O";
            else if (lit > -0.58) c = "J";
            else c = "H";
            px(c, Math.round(cx + dx), Math.round(cy + dy), dp0 + nv * r * 0.2);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 54;

    // 1. Main sweeping outer golden brass tuba loop (wide U-bow wrapping lower-left -> up to bell!)
    const mainBow = [];
    mainBow.push([-10, -2, 22]);
    mainBow.push([-18, -1, 16]);
    mainBow.push([-21, 0, 2]);
    mainBow.push([-18, 1, -13]);
    mainBow.push([-8, 2, -20]);
    mainBow.push([6, 2, -18]);
    mainBow.push([15, 0, -8]);
    mainBow.push([16, -2, 7]);
    mainBow.push([14, -2, 20]);
    tube(mainBow, g => 4.2 + g * 2.2);

    // 2. Inner folded valve-slide tubing loop
    tube([[-12, 2.5, 14], [-10, 4.0, -7], [-1, 4.0, -11], [6, 3.0, -6], [7, 2.0, 10]], () => 2.9);
    // Leadpipe looping left to mouthpiece cup
    tube([[-6, 6.2, 4], [-18, 5.5, 10], [-20, 4.5, 17]], () => 1.7);
    // Mouthpiece rim cup
    tube([[-20, 4.5, 17], [-20, 4.5, 20]], () => 2.8);

    // 3. Three central vertical piston valves pressing sequentially (1 → 2 → 3)!
    for (let i = 0; i < 3; i++) {
      const vu = -6.5 + i * 5.2;
      const vv = 5.0;
      const k = (t + 54 - i * 13) % 54;
      const press = pulse(k, 5, 9, 14, 18) * 2.8;
      // Valve cylinder casing
      tube([[vu, vv, -4], [vu, vv, 9]], () => 2.1);
      // Valve cap collar
      tube([[vu, vv, 8.8], [vu, vv, 10.2]], () => 2.4);
      // Depressing stem + pearly top button
      tube([[vu, vv, 10.0], [vu, vv, 14.5 - press]], () => 1.15);
      tube([[vu, vv, 14.2 - press], [vu, vv, 15.2 - press]], () => 2.0);
    }

    // 4. Huge flared bell flaring outward to upper-right with dark shaded interior funnel!
    const bellX = 16, bellY = -2, bellZ = 21;
    const bellTilt = 0.38;
    const cb = Math.cos(bellTilt), sb = Math.sin(bellTilt);
    for (let h = 0; h <= 14; h += 0.5) {
      const f = h / 14;
      const r = 5.8 + f * f * 11.2;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.05) {
        const dx = Math.cos(ang) * r;
        const dy = Math.sin(ang) * r * 0.45;
        const u = bellX + h * sb + dx * cb;
        const v = bellY + dy * 1.1;
        const z = bellZ + h * cb - dx * sb;
        const [sx, sy] = proj(u, v, z);
        const lit = -Math.cos(ang) * 0.55 - Math.sin(ang) * 0.25 + f * 0.2;
        const c = lit > 0.5 ? "Y" : lit > 0.15 ? "I" : lit > -0.2 ? "G" : lit > -0.5 ? "O" : "H";
        px(c, Math.round(sx), Math.round(sy), v * 1.4 + u * 0.1 + z * 0.06 + 0.3);
      }
    }
    // Deep warm interior funnel inside bell opening!
    const bR = 16.5;
    for (let rr = 0; rr <= bR; rr += 0.55) {
      const nr = rr / bR;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.065) {
        const dx = Math.cos(ang) * rr;
        const dy = Math.sin(ang) * rr * 0.45;
        const u = bellX + 14 * sb + dx * cb;
        const v = bellY + dy * 1.1;
        const z = bellZ + 14 * cb - dx * sb;
        const [sx, sy] = proj(u, v, z);
        const c = nr > 0.88 ? "Y" : nr > 0.72 ? "G" : nr > 0.48 ? "O" : nr > 0.26 ? "J" : "H";
        px(c, Math.round(sx), Math.round(sy), v * 1.4 + u * 0.1 + z * 0.06 + 0.5);
      }
    }

    // 5. Sparkling brass reflection glint gliding along lower bow!
    if (t > 24 && t < 46) {
      const a = ((t - 24) * Math.PI) / 21;
      const [gx, gy] = proj(-16 * Math.cos(a) - 3, 2.5, -14 - 4 * Math.sin(a));
      const r = t % 5 === 0 ? 2 : 1;
      for (let d = -r; d <= r; d++) {
        px("W", Math.round(gx + d), Math.round(gy), 40);
        px("W", Math.round(gx), Math.round(gy + d), 40);
      }
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tuba_iso;
},
function(){
const cello_iso = (() => {
  // チェロ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#271821", D: "#392335", B: "#565576", S: "#876576",
    A: "#afc3e2", H: "#672027", J: "#91311e", O: "#c24c1d",
    T: "#ec7927", I: "#ffc469", w: "#ccaa83"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // Quarter-view upright cello facing slightly right-front so thick wooden ribs show cleanly!
  const ox = 40, oy = 50;
  function proj(u, v, z) {
    return [ox + u * 0.88 - v * 0.55, oy + u * 0.28 + v * 0.44 - z];
  }

  // Cello hourglass half-width profile (z from -16 bottom bout to +16 top bout)
  function boutW(z) {
    const f = (z + 16) / 32; // 0 bottom, 1 top
    if (f < 0.0 || f > 1.0) return 0;
    const lower = Math.sin(Math.min(1, f / 0.48) * Math.PI) * 14.2;
    const upper = Math.sin(Math.max(0, (f - 0.52) / 0.48) * Math.PI) * 11.4;
    const waist = 7.6 * Math.exp(-(((f - 0.50) * 5.2) ** 2));
    return Math.max(lower, upper, waist, 0);
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 60;

    // 1. Silver endpin spike extending straight downward below bottom bout
    for (let z = -26; z <= -15; z += 0.5) {
      const [sx, sy] = proj(0, 0, z);
      const col = z < -23 ? "D" : "A";
      px(col, Math.round(sx), Math.round(sy), -2);
      px("B", Math.round(sx + 1), Math.round(sy), -2);
    }

    // 2. Thick 3D wooden figure-8 cello soundbox (ribs depth v in [-4.5, +4.0])
    for (let z = -16; z <= 16; z += 0.48) {
      const w = boutW(z);
      if (w < 0.5) continue;
      // Arched rib thickness (right side +u dark shadow H/J, front face +v amber O/T/I)
      for (let v = -4.2; v <= 3.8; v += 0.65) {
        const isFront = v > 3.2;
        if (!isFront) {
          // Outer edge ribs
          const [xl, yl] = proj(-w, v, z);
          const [xr, yr] = proj(w, v, z);
          px(v > 0 ? "O" : "J", Math.round(xl), Math.round(yl), -w * 0.2 + v * 1.4 + z * 0.05);
          px(v > 0 ? "J" : "H", Math.round(xr), Math.round(yr), w * 0.2 + v * 1.4 + z * 0.05);
        } else {
          // Spruce arched front face
          for (let u = -w; u <= w; u += 0.48) {
            const nu = w > 0 ? u / w : 0;
            const arch = Math.sqrt(Math.max(0, 1 - nu * nu)) * 1.8;
            const [sx, sy] = proj(u, v + arch, z);
            // F-holes positioned at waist sides
            const isF = z > -5.5 && z < 3.5 && Math.abs(Math.abs(u) - (5.6 - (z + 1) * 0.12)) < 0.85;
            let c;
            if (isF) c = "K";
            else if (Math.abs(nu) > 0.90) c = nu < 0 ? "I" : "H";
            else if (nu < -0.35 && z > 2) c = "I";
            else if (nu < 0.18) c = "T";
            else if (nu < 0.65) c = "O";
            else c = "J";
            px(c, Math.round(sx), Math.round(sy), (v + arch) * 1.4 + u * 0.2 + z * 0.05);
          }
        }
      }
    }

    // 3. Ebony tailpiece, maple bridge, neck & dark fingerboard
    for (let z = -15; z <= -7; z += 0.5) {
      const tw = 1.4 + ((z + 15) / 8) * 1.6;
      for (let u = -tw; u <= tw; u += 0.5) {
        const [sx, sy] = proj(u, 5.8, z);
        px(u < 0 ? "B" : "D", Math.round(sx), Math.round(sy), 12);
      }
    }
    // Bridge bar
    for (let u = -3.8; u <= 3.8; u += 0.5) {
      const [sx, sy] = proj(u, 6.2, -2.5);
      px("w", Math.round(sx), Math.round(sy), 13);
      px("I", Math.round(sx), Math.round(sy - 1), 13);
    }
    // Neck + dark fingerboard running from body center (z=0) up to pegbox (z=26)
    for (let z = 2; z <= 27; z += 0.5) {
      const fw = z < 16 ? 2.5 - ((z - 2) / 14) * 0.6 : 1.9;
      for (let u = -fw; u <= fw; u += 0.5) {
        const [sx, sy] = proj(u, 5.2, z);
        px(u < -0.4 ? "B" : "D", Math.round(sx), Math.round(sy), 11);
      }
    }
    // Carved scroll & pegbox top (z: 27 -> 35)
    for (let z = 27; z <= 34.5; z += 0.5) {
      const [sx, sy] = proj(0, 4.4, z);
      for (let u = -2.2; u <= 2.2; u += 0.5) {
        px(z > 32 ? "T" : u < 0 ? "O" : "H", Math.round(sx + u), Math.round(sy), 10);
      }
    }
    // 4 tuning pegs sticking out left & right
    for (const [pz, side] of [[28, -1], [29, 1], [31, -1], [32, 1]]) {
      const [px0, py0] = proj(side * 3.8, 4.4, pz);
      px("D", Math.round(px0), Math.round(py0), 11);
      px("K", Math.round(px0 + side), Math.round(py0), 11);
    }

    // 4. Four taut strings vibrating sequentially low→high!
    for (let i = 0; i < 4; i++) {
      const su = -1.5 + i * 1.0;
      const k = (t + 60 - 15 * i) % 60;
      const vib = k < 11 ? (1 - k / 11) * Math.sin(k * 2.56) : 0;
      for (let z = -10; z <= 27; z += 0.6) {
        const q = (z + 10) / 37;
        const shift = vib * Math.sin(q * Math.PI) * 1.3;
        const [sx, sy] = proj(su + shift, 6.4, z);
        px(i === 1 ? "I" : i === 2 ? "w" : "A", Math.round(sx), Math.round(sy), 14);
      }
      // Subtle specular twinkle on rib wood when plucked!
      if (k >= 1 && k < 8) {
        const [tx, ty] = proj(i % 2 ? 7.5 : -7.5, 5.5, -5 + k);
        px("I", Math.round(tx), Math.round(ty), 15);
      }
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cello_iso;
},
function(){
const melodica_iso = (() => {
  // 鍵盤ハーモニカ　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#181629", D: "#29253d", B: "#535277", S: "#8086a2",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", Q: "#15528c",
    Z: "#1286c2", X: "#4ad7f4"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const ox = 43, oy = 46;
  function proj(u, v, z) {
    return [ox + u * 0.98 - v * 0.98, oy + u * 0.49 + v * 0.49 - z * 1.1];
  }

  function polyZ(pts, c, zB = 0) {
    let minY = size, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(size - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          const f = (y - a[1]) / (b[1] - a[1]);
          xs.push([a[0] + f * (b[0] - a[0]), a[2] + f * (b[2] - a[2])]);
        }
      }
      xs.sort((a, b) => a[0] - b[0]);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(2, Math.floor(xs[k][0]));
        const x1 = Math.min(size - 3, Math.ceil(xs[k + 1][0]));
        const sp = Math.max(1, xs[k + 1][0] - xs[k][0]);
        for (let x = x0; x <= x1; x++) {
          px(c, x, y, xs[k][1] + ((x - xs[k][0]) / sp) * (xs[k + 1][1] - xs[k][1]) + zB);
        }
      }
    }
  }

  function box(u0, v0, z0, u1, v1, z1, cTop, cLeft, cRight) {
    const p = (u, v, z) => { const [sx, sy] = proj(u, v, z); return [sx, sy, u + v + z * 0.03]; };
    polyZ([p(u0, v1, z0), p(u1, v1, z0), p(u1, v1, z1), p(u0, v1, z1)], cLeft, 0);
    polyZ([p(u1, v0, z0), p(u1, v1, z0), p(u1, v1, z1), p(u1, v0, z1)], cRight, 0);
    polyZ([p(u0, v0, z1), p(u1, v0, z1), p(u1, v1, z1), p(u0, v1, z1)], cTop, 0.02);
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 54;
    const step = [0, 2, 5, 4, 6, 8][Math.floor(t / 9)];
    const hit = pulse(t % 9, 0, 2, 5, 8);

    // 1. Short cylindrical white/silver mouthpiece sticking out left-back end (u: -29 -> -21)
    for (let u = -29; u <= -21; u += 0.5) {
      const r = u < -26 ? 2.6 : 3.2;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.25) {
        const v = Math.cos(ang) * r;
        const z = 4.5 + Math.sin(ang) * r;
        const [sx, sy] = proj(u, v, z);
        const lit = Math.sin(ang) * 0.6 - Math.cos(ang) * 0.3;
        px(lit > 0.35 ? "W" : lit > -0.1 ? "C" : lit > -0.45 ? "A" : "S", Math.round(sx), Math.round(sy), u + v + z * 0.03);
      }
    }

    // 2. Sky-blue main melodica body casing (u in [-21, 21], v in [-9.5, 9.5], z in [0, 9.0])
    box(-21, -9.5, 0, 21, 9.5, 7.6, "X", "Z", "Q");
    // Raised sky-blue rear speaker deck behind the keyboard!
    box(-21, -9.5, 7.6, 21, -2.5, 9.8, "C", "X", "Q");
    // Crisp speaker vents/grille slits across rear top deck
    for (let s = 0; s < 5; s++) {
      box(-17 + s * 2.4, -7.8, 9.6, -15.8 + s * 2.4, -4.0, 9.95, "Q", "Q", "Q");
    }
    // White rim highlight strip on upper deck
    for (let u = -20; u <= 20; u += 0.6) {
      const [hx, hy] = proj(u, -2.7, 9.9);
      px("W", Math.round(hx), Math.round(hy), u - 2.7 + 9.9 * 0.03 + 0.15);
    }

    // Dark recessed keybed tray
    box(-19.8, -2.2, 6.2, 19.8, 8.6, 7.4, "D", "D", "K");

    // 3. Row of 9 plump 3D white keys pressing smoothly down sequentially!
    const kw = 39.0 / 9;
    for (let i = 0; i < 9; i++) {
      const u0 = -19.5 + i * kw + 0.25;
      const u1 = -19.5 + (i + 1) * kw - 0.25;
      const down = (i === step && step !== 5) ? hit * 1.4 : 0;
      box(u0, -2.0, 6.5, u1, 8.2, 8.6 - down, down > 0.4 ? "A" : "W", "C", "S");
    }

    // 4. Raised glossy black sharp/flat keys nestled neatly between white keys!
    for (const i of [0, 1, 3, 4, 5, 7]) {
      const uc = -19.5 + (i + 1) * kw;
      const down = (step === 5 && i === 4) ? hit * 1.2 : 0;
      box(uc - 1.25, -2.1, 8.4 - down, uc + 1.25, 3.6, 10.2 - down, "B", "D", "K");
    }

    // 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return melodica_iso;
}
]);
