window.pixelBatch("2051-iso",[
function(){
const vanity_iso = (() => {
  // ドレッサー　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#2b1423", H: "#632134", J: "#8e3030", O: "#c45939",
    T: "#ef9054", I: "#fcc481", G: "#ffbd32", Y: "#fff38b",
    Z: "#447db4", X: "#70c6ec", C: "#bef1ff", W: "#fffcf5",
    M: "#4b1828", Q: "#a64234"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z = 0) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // Isometric projection: u = right-down (front width), v = left-down (depth), z = up
  // Facing front-right -> +u goes right-down, +v goes left-down
  // We want wide front facing down-left (left side mid-tone) and narrow side facing down-right (right side dark)
  const ox = 42, oy = 50;
  function proj(u, v, z) {
    return [ox + u * 0.84 - v * 0.84, oy + u * 0.42 + v * 0.42 - z];
  }

  function polyZ(pts, c, zBias = 0) {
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
      xs.sort((p, q) => p[0] - q[0]);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(2, Math.floor(xs[k][0]));
        const x1 = Math.min(size - 3, Math.ceil(xs[k + 1][0]));
        const span = Math.max(1, xs[k + 1][0] - xs[k][0]);
        for (let x = x0; x <= x1; x++) {
          const z = xs[k][1] + ((x - xs[k][0]) / span) * (xs[k + 1][1] - xs[k][1]) + zBias;
          px(c, x, y, z);
        }
      }
    }
  }

  function box(u0, v0, z0, u1, v1, z1, cTop, cLeft, cRight, grain = true) {
    const p = (u, v, z) => { const [sx, sy] = proj(u, v, z); return [sx, sy, u + v + z * 0.02]; };
    // +v face (left-front)
    polyZ([p(u0, v1, z0), p(u1, v1, z0), p(u1, v1, z1), p(u0, v1, z1)], cLeft, 0);
    // +u face (right-front)
    polyZ([p(u1, v0, z0), p(u1, v1, z0), p(u1, v1, z1), p(u1, v0, z1)], cRight, 0);
    // top face (+z)
    polyZ([p(u0, v0, z1), p(u1, v0, z1), p(u1, v1, z1), p(u0, v1, z1)], cTop, 0.01);
    if (grain && u1 - u0 > 5 && v1 - v0 > 4) {
      // subtle wood bevel highlight on front-left top edge
      for (let u = u0 + 1; u < u1 - 1; u += 0.5) {
        const [sx, sy] = proj(u, v1 - 0.3, z1);
        px("I", Math.round(sx), Math.round(sy), u + v1 + z1 * 0.02 + 0.05);
      }
      for (let v = v0 + 1; v < v1 - 1; v += 0.5) {
        const [sx, sy] = proj(u1 - 0.3, v, z1);
        px("T", Math.round(sx), Math.round(sy), u1 + v + z1 * 0.02 + 0.05);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function knob(u, v, z) {
    const [sx, sy] = proj(u, v, z);
    const zz = u + v + z * 0.02 + 2.5;
    px("H", sx, sy + 1, zz);
    px("G", sx, sy, zz);
    px("G", sx + 1, sy, zz);
    px("G", sx - 1, sy, zz);
    px("G", sx, sy - 1, zz);
    px("Y", sx - 1, sy - 1, zz + 0.2);
    px("W", sx, sy - 1, zz + 0.2);
    px("O", sx + 1, sy + 1, zz);
  }

  function drawMirror(tilt, shinePos) {
    // Mirror sits between uprights centered at (u=0, v=-7, z=30)
    // Normal points roughly along +v (toward front-left viewer)
    const cu = 0, cv = -6.5, cz = 28.0;
    const R = 12.2, Ri = 9.2;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let t = -3.2; t <= 1.2; t += 0.7) {
      const isBack = t < -0.6;
      for (let a = -R; a <= R; a += 0.45) {
        for (let b = -R; b <= R; b += 0.45) {
          const d = Math.hypot(a, b);
          if (d > R) continue;
          const u = cu + a;
          const v = cv + b * sa + t * ca;
          const z = cz + b * ca - t * sa;
          const [sx, sy] = proj(u, v, z);
          const zz = u + v + z * 0.02 + 0.3;
          let c;
          if (isBack) {
            c = d > R - 1.4 ? "M" : "H";
          } else if (d > Ri) {
            // Rounded wooden frame
            const ang = Math.atan2(b, a);
            if (t < 0.3) c = (a > 0 || b < -4) ? "H" : "J";
            else if (ang > 1.7 || ang < -1.9) c = "T";
            else if (ang > 0.6) c = "O";
            else if (ang < -0.6) c = "Q";
            else c = "J";
            if (t > 0.6 && d > Ri + 0.8 && d < R - 1.2 && a < -1 && b > 1) c = "I";
            if (t > 0.6 && d > R - 0.9) c = b > 0 ? "O" : "H";
          } else if (t > 0.6) {
            // Mirror glass surface with diagonal reflection + animated sweep
            const diag = a * 0.75 + b * 0.65;
            if (diag > shinePos - 2.3 && diag < shinePos + 1.8) c = "W";
            else if (diag > shinePos - 4.0 && diag < shinePos + 3.2) c = "C";
            else if (diag < -5.5) c = "C";
            else if (diag < -1.0) c = "X";
            else if (diag < 3.5) c = "C";
            else if (diag < 6.8) c = "X";
            else c = "Z";
            if (d > Ri - 0.85) c = "Z";
          } else {
            continue;
          }
          px(c, Math.round(sx), Math.round(sy), zz);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 72;
    const swing = pulse(t, 4, 24, 28, 48);
    const slide = Math.round(6.5 * pulse(t, 20, 36, 48, 64));
    const tilt = swing * 0.24;
    const shinePos = -14 + ((t >= 6 && t < 44) ? ((t - 6) / 36) * 30 : -20);

    // 4 Tapered legs (draw back legs naturally z-buffered)
    // Back-left (-19, -9), Back-right (19, -9), Front-left (-19, 9), Front-right (19, 9)
    const legs = [[-19, -9], [19, -9], [-19, 9], [19, 9]];
    for (const [lu, lv] of legs) {
      box(lu - 2, lv - 2, -2, lu + 2, lv + 2, 11, "T", "O", "H", false);
      // flared foot bulb
      box(lu - 2.5, lv - 2.5, -4, lu + 2.5, lv + 2.5, -1, "T", "J", "M", false);
    }

    // Main drawer carcass (bottom apron + recessed slots)
    box(-21, -11, 10, 21, 11, 12, "T", "J", "M", false); // lower lip
    box(-21, -11, 12, 21, 11, 20, "T", "M", "M", false); // dark interior cavity
    // Side walls & center divider framing the two front-left (+v) drawers
    box(-21, -11, 12, -19, 11, 20, "O", "O", "H", false);
    box(-1.2, -11, 12, 1.2, 11, 20, "O", "O", "H", false);
    box(19, -11, 12, 21, 11, 20, "O", "J", "H", false);
    box(-21, -11, 12, 21, -9, 20, "O", "J", "H", false);
    // Right side panel detail
    box(19.2, -9.5, 13, 21.3, 9.5, 19, "O", "O", "H", false);

    // Left drawer (slides out along +v!)
    const sL = slide;
    box(-18.6, -2, 12.6, -1.6, 11.4 + sL, 19.6, "T", "O", "H", false);
    // Inner hollowed tray top when pulled out
    if (sL > 0) {
      box(-17.4, 2, 13.6, -2.8, 10.2 + sL, 19.7, "M", "M", "M", false);
      box(-18.6, 9.8 + sL, 12.6, -1.6, 11.4 + sL, 19.6, "T", "O", "J", false);
    }
    // Drawer front bezel highlight
    for (let u = -17.8; u <= -2.4; u += 0.5) {
      const [sx, sy] = proj(u, 11.5 + sL, 18.7);
      px("T", Math.round(sx), Math.round(sy), u + 11.5 + sL + 1.0);
    }
    knob(-10.1, 12.2 + sL, 16);

    // Right drawer (stays flush)
    box(1.6, 6, 12.6, 18.6, 11.4, 19.6, "T", "O", "H", false);
    for (let u = 2.4; u <= 17.8; u += 0.5) {
      const [sx, sy] = proj(u, 11.5, 18.7);
      px("T", Math.round(sx), Math.round(sy), u + 11.5 + 1.0);
    }
    knob(10.1, 12.2, 16);

    // Tabletop overhanging slab
    box(-23, -12.5, 20, 23, 12.5, 23.2, "I", "O", "H", true);
    // Wood grain stripes on top surface
    for (let u = -18; u <= 18; u += 0.6) {
      const [gx, gy] = proj(u, -2 + Math.sin(u * 0.25) * 2.5, 23.3);
      px("T", Math.round(gx), Math.round(gy), u - 2 + 23.3 * 0.02 + 0.05);
      const [gx2, gy2] = proj(u, 5.5 + Math.cos(u * 0.2) * 1.5, 23.3);
      px("O", Math.round(gx2), Math.round(gy2), u + 5.5 + 23.3 * 0.02 + 0.05);
    }

    // Two carved side uprights supporting mirror along back edge (v=-6.5)
    for (const side of [-1, 1]) {
      const su = side * 16.5;
      box(su - 2.3, -9, 23, su + 2.3, -4, 29, "T", "O", "H", false);
      box(su - 1.8, -8.3, 29, su + 1.8, -4.7, 36.5, "T", "O", "H", false);
      // rounded finial top
      box(su - 2.2, -8.6, 36.5, su + 2.2, -4.4, 38.5, "I", "T", "J", false);
      // brass pivot pin pointing inward
      const [px0, py0] = proj(su - side * 2.2, -6.5, 28.5);
      px("G", Math.round(px0), Math.round(py0), su - 6.5 + 2);
      px("Y", Math.round(px0), Math.round(py0 - 1), su - 6.5 + 2.1);
    }

    // Tilting oval/round mirror
    drawMirror(tilt, shinePos);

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
return vanity_iso;
},
function(){
const shoji_iso = (() => {
  // 障子　12fps・78コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#301a29", D: "#403047", H: "#652e25", J: "#93522d",
    O: "#b26f3d", T: "#e89c51", I: "#ebcfa9", F: "#fff4d9",
    W: "#fffdf4", G: "#784128", S: "#d4b891"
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

  // Iso axes: +u goes right-down (along track), +v goes left-down (thickness), +z goes up
  const ox = 40, oy = 56;
  function proj(u, v, z) {
    return [ox + u * 0.77 - v * 0.77, oy + u * 0.39 + v * 0.39 - z];
  }

  function polyZ(pts, c, zBias = 0) {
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
      xs.sort((p, q) => p[0] - q[0]);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(2, Math.floor(xs[k][0]));
        const x1 = Math.min(size - 3, Math.ceil(xs[k + 1][0]));
        const span = Math.max(1, xs[k + 1][0] - xs[k][0]);
        for (let x = x0; x <= x1; x++) {
          const z = xs[k][1] + ((x - xs[k][0]) / span) * (xs[k + 1][1] - xs[k][1]) + zBias;
          px(c, x, y, z);
        }
      }
    }
  }

  function box(u0, v0, z0, u1, v1, z1, cTop, cFront, cSide) {
    const p = (u, v, z) => { const [sx, sy] = proj(u, v, z); return [sx, sy, u + v + z * 0.01]; };
    polyZ([p(u0, v1, z0), p(u1, v1, z0), p(u1, v1, z1), p(u0, v1, z1)], cFront, 0);
    polyZ([p(u1, v0, z0), p(u1, v1, z0), p(u1, v1, z1), p(u1, v0, z1)], cSide, 0);
    polyZ([p(u0, v0, z1), p(u1, v0, z1), p(u1, v1, z1), p(u0, v1, z1)], cTop, 0.02);
  }

  function drawPanel(uStart, vFront, isFront) {
    const W = 28, H = 35, T = 2.0;
    const v0 = vFront - T, v1 = vFront;
    const u0 = uStart, u1 = uStart + W;
    const z0 = 4, z1 = 4 + H;
    const woodFace = isFront ? "O" : "J";
    const woodTop = isFront ? "T" : "O";
    const woodSide = isFront ? "H" : "K";
    // Paper sheet recessed slightly inside frame
    const p = (u, v, z) => { const [sx, sy] = proj(u, v, z); return [sx, sy, u + v + z * 0.01]; };
    const pv = v1 - 0.8;
    // Washi paper face with subtle diagonal warmth gradient
    for (let u = u0 + 2; u <= u1 - 2; u += 0.5) {
      for (let z = z0 + 5; z <= z1 - 2; z += 0.5) {
        const diag = (u - u0) * 0.65 + (z1 - z) * 0.55;
        let c;
        if (isFront) {
          c = diag < 14 ? "W" : diag < 26 ? "F" : "I";
        } else {
          c = diag < 12 ? "F" : diag < 25 ? "I" : "S";
        }
        const [sx, sy] = proj(u, pv, z);
        px(c, Math.round(sx), Math.round(sy), u + pv + z * 0.01);
      }
    }
    // Bottom kickboard (koshi-ita)
    box(u0 + 1.5, v0 + 0.3, z0 + 1.5, u1 - 1.5, v1 - 0.1, z0 + 5.5, woodTop, isFront ? "T" : "O", woodSide);
    // Outer frame stiles & rails
    box(u0, v0, z0, u0 + 2.2, v1, z1, woodTop, woodFace, woodSide);
    box(u1 - 2.2, v0, z0, u1, v1, z1, woodTop, woodFace, woodSide);
    box(u0, v0, z1 - 2.2, u1, v1, z1, woodTop, woodFace, woodSide);
    box(u0, v0, z0, u1, v1, z0 + 2.0, woodTop, woodFace, woodSide);
    // Vertical kumiko bars (3 inner bars -> 4 columns)
    for (let c = 1; c <= 3; c++) {
      const bu = u0 + 2 + ((W - 4) * c) / 4;
      box(bu - 0.38, v1 - 1.1, z0 + 5.5, bu + 0.38, v1 - 0.2, z1 - 2.2, woodTop, isFront ? "J" : "G", woodSide);
    }
    // Horizontal kumiko bars (4 inner bars -> 5 rows)
    for (let r = 1; r <= 4; r++) {
      const bz = z0 + 5.5 + ((H - 7.7) * r) / 5;
      box(u0 + 2.2, v1 - 1.1, bz - 0.38, u1 - 2.2, v1 - 0.2, bz + 0.38, woodTop, isFront ? "J" : "G", woodSide);
    }
    // Tiny recessed pull handle (hikite) on left stile of front, right stile of rear
    const hu = isFront ? u0 + 1.1 : u1 - 1.1;
    box(hu - 0.7, v1 - 0.1, z0 + 16, hu + 0.7, v1 + 0.15, z0 + 21, "G", "D", "K");
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 78;
    const open = pulse(t, 6, 30, 44, 70);
    const shift = Math.round(23 * (0.5 - 0.5 * Math.cos(open * Math.PI)));

    // Lower wooden grooved sill rail (shikii)
    box(-28, -4.5, 0, 28, 4.5, 4.2, "I", "O", "H");
    // Two dark tracks carved on top of sill
    box(-26.5, -2.9, 3.6, 26.5, -1.6, 4.35, "H", "H", "H");
    box(-26.5, 0.8, 3.6, 26.5, 2.1, 4.35, "H", "H", "H");

    // Rear sliding panel (right side, fixed)
    drawPanel(-2, -1.2, false);
    // Front sliding panel (starts left side, slides right!)
    drawPanel(-26 + shift, 2.6, true);

    // Side end-posts to hold tracks together neatly (back end right, subtle left frame)
    box(-28, -4.5, 4, -26.2, 4.5, 39.5, "T", "O", "H");
    box(26.2, -4.5, 4, 28, 4.5, 39.5, "T", "J", "H");

    // Upper grooved lintel rail (kamoi)
    box(-28.5, -4.8, 39, 28.5, 4.8, 43.2, "I", "T", "H");
    // Highlight rim on top-front edge of kamoi
    for (let u = -27.5; u <= 27.5; u += 0.5) {
      const [sx, sy] = proj(u, 4.6, 43.2);
      px("W", Math.round(sx), Math.round(sy), u + 4.6 + 43.2 * 0.01 + 0.1);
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
return shoji_iso;
},
function(){
const floorcushion_iso = (() => {
  // 座布団　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#21142a", D: "#21204e", B: "#353575", S: "#4954a7",
    A: "#6578d3", C: "#96b2fa", W: "#dce8ff", T: "#ef9945",
    I: "#ffdc98", H: "#9e5921"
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

  const ox = 40, oy = 46;
  function proj(u, v, z) {
    return [ox + u - v, oy + (u + v) * 0.52 - z];
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 60;
    const sink = pulse(t, 6, 21, 29, 46) - 0.18 * pulse(t, 43, 48, 50, 56);

    const R = 13.5;
    // Parametric puffy 3D zabuton cushion: sample (u, v) in [-1, 1]^2
    for (let u = -R; u <= R; u += 0.38) {
      for (let v = -R; v <= R; v += 0.38) {
        const nu = u / R, nv = v / R;
        // Slight outward bulge along edges, pinched inward at corners
        const edge = Math.max(Math.abs(nu), Math.abs(nv));
        const r2 = nu * nu + nv * nv;
        const corner = Math.abs(nu) * Math.abs(nv);
        const swell = (1 - Math.pow(edge, 3.0) * 0.72);
        const dimple = Math.exp(-r2 * 5.8) * (4.0 + sink * 4.2);
        const cornerLift = Math.pow(corner, 1.8) * (1.2 + sink * 4.2);
        const baseZ = Math.max(0, (1 - Math.pow(edge, 4.0))) * 1.5;
        const topZ = 10.5 * swell - dimple + cornerLift + 1.8;
        const botZ = -1.5 + cornerLift * 0.55 - baseZ * 0.6;

        // Top surface
        const du = (nu) * 0.15 + (Math.abs(nu) > 0.7 ? Math.sign(nu) * 0.45 : 0);
        const dv = (nv) * 0.15 + (Math.abs(nv) > 0.7 ? Math.sign(nv) * 0.45 : 0);
        // Crease ridges radiating from center tuft
        const diagDist = Math.min(Math.abs(nu - nv), Math.abs(nu + nv));
        const crease = Math.exp(-diagDist * 9) * (1 - r2 * 0.35) * (0.4 + sink * 0.35);
        // Lighting: upper-left bright (-u, -v bright), +u dark
        let light = -nu * 0.38 - nv * 0.32 + (topZ - 6) * 0.08 - dimple * 0.16 - crease * 0.45;
        let cTop;
        if (edge > 0.90) cTop = (nu + nv < 0) ? "C" : (nu > nv ? "B" : "S");
        else if (r2 < 0.08) cTop = "D";
        else if (light > 0.35) cTop = "W";
        else if (light > 0.16) cTop = "C";
        else if (light > -0.05) cTop = "A";
        else if (light > -0.25) cTop = "S";
        else if (light > -0.45) cTop = "B";
        else cTop = "D";

        const [tx, ty] = proj(u, v, topZ);
        px(cTop, Math.round(tx), Math.round(ty), u + v + topZ * 0.04);

        // Draw puffy side walls along the two front faces (+v left-front, +u right-front)
        if (nu > 0.94 || nv > 0.94) {
          for (let z = botZ; z <= topZ; z += 0.45) {
            const zf = (z - botZ) / Math.max(1, topZ - botZ);
            const bulge = Math.sin(zf * Math.PI) * 2.2;
            const su = u + (nu > 0.94 ? bulge : 0);
            const sv = v + (nv > 0.94 ? bulge : 0);
            let cSide;
            if (nv > 0.94 && nu <= 0.94) {
              // Left-front face (+v): mid-tone indigo
              cSide = zf > 0.78 ? "A" : zf > 0.48 ? "S" : zf > 0.2 ? "B" : "D";
              // Piping seam line along equator
              if (Math.abs(zf - 0.52) < 0.09) cSide = "C";
            } else {
              // Right-front face (+u): deep shadow navy
              cSide = zf > 0.78 ? "S" : zf > 0.46 ? "B" : "D";
              if (Math.abs(zf - 0.52) < 0.09) cSide = "S";
            }
            const [sx, sy] = proj(su, sv, z);
            px(cSide, Math.round(sx), Math.round(sy), su + sv + z * 0.04 - 0.02);
          }
        }
      }
    }

    // Corner tassels (4 short tufted cords at corners)
    const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (const [cu, cv] of corners) {
      const lift = 1.2 + sink * 4.2;
      for (let d = 0; d <= 3.8; d += 0.45) {
        const u = cu * (R + 0.8 + d * 0.50);
        const v = cv * (R + 0.8 + d * 0.50);
        const z = 5.0 + lift - d * 0.45;
        const w = d > 1.8 ? 1.2 : 0.7;
        for (let off = -w; off <= w; off += 0.5) {
          const [sx, sy] = proj(u + off * cv * 0.6, v - off * cu * 0.6, z);
          const c = (d > 2.5 && off < 0) ? "S" : (d < 1.8) ? "B" : "D";
          px(c, Math.round(sx), Math.round(sy), u + v + z * 0.04 + 0.5);
        }
      }
    }

    // Center stitched gold/tan cross-tuft knot (tome-ito)
    const cz = 10.5 - (4.0 + sink * 4.2) + 2.2;
    for (let d = -2.4; d <= 2.4; d += 0.4) {
      const [x1, y1] = proj(d, 0, cz);
      const [x2, y2] = proj(0, d, cz);
      const col = Math.abs(d) < 1.1 ? "I" : d < 0 ? "T" : "H";
      px(col, Math.round(x1), Math.round(y1), d + cz * 0.04 + 1.5);
      px(col, Math.round(x2), Math.round(y2), d + cz * 0.04 + 1.5);
    }
    const [kx, ky] = proj(0, 0, cz + 0.5);
    px("I", Math.round(kx), Math.round(ky), 8);
    px("I", Math.round(kx - 1), Math.round(ky), 8);
    px("T", Math.round(kx + 1), Math.round(ky), 8);
    px("T", Math.round(kx), Math.round(ky + 1), 8);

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
return floorcushion_iso;
},
function(){
const roundfan_iso = (() => {
  // うちわ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#221b31", Z: "#176da6", X: "#58bbe9", d: "#80c4e1",
    C: "#aaebfc", W: "#fffcf5", H: "#783725", J: "#a84e29",
    T: "#ef9945", I: "#ffdc98", Y: "#fff38b"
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

  // Rotate fan face around its diagonal handle axis so it fans back & forth in true 3D iso!
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const phase = (t * Math.PI) / 12; // 2 full fanning strokes per 48f
    const spin = Math.sin(phase) * 0.62; // twist around handle axis
    const flex = Math.cos(phase) * 0.08; // paper bow flex

    // Fan sits in quarter-view tilted: handle points down-right/down-left toward front viewer
    // Base axis unit vectors in screen space (pivot at handle grip near lower-right/center)
    const pivX = 48, pivY = 58;
    // Direction pointing from handle up-left toward fan tip (gives nice diagonal 3D composition)
    const axX = -0.52, axY = -0.85;
    // Perpendicular width axis lying in iso plane
    const bxX = 0.88, bxY = -0.22;
    // Normal out of fan face
    const nxX = 0.34, nxY = -0.52;

    const cs = Math.cos(spin), sn = Math.sin(spin);
    function map(s, w, hOff) {
      // s = along handle axis (0 at grip end -> 56 at top edge of fan)
      // w = across fan width (-24..+24)
      // hOff = normal thickness
      const bend = flex * Math.max(0, s - 16) * Math.max(0, s - 16) * 0.04;
      const hw = w * cs - (hOff + bend) * sn;
      const hn = w * sn + (hOff + bend) * cs;
      const sx = pivX + s * axX + hw * bxX + hn * nxX;
      const sy = pivY + s * axY + hw * bxY + hn * nxY;
      // Depth closer to viewer = positive
      const depth = -s * 0.25 + hn * 1.4 - hw * 0.2;
      return [sx, sy, depth];
    }

    // 1. Bamboo handle (s from -10 to 23) with 3D cylindrical cross-section
    for (let s = -10; s <= 23; s += 0.4) {
      const r = s < 16 ? 2.8 : 2.8 + (s - 16) * 0.14;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.35) {
        const w = Math.cos(ang) * r;
        const h = Math.sin(ang) * r * 0.65;
        const [sx, sy, dp] = map(s, w, h);
        const lit = -Math.cos(ang) * 0.6 + Math.sin(ang) * 0.7;
        let c = lit > 0.45 ? "I" : lit > 0.05 ? "T" : lit > -0.45 ? "J" : "H";
        if (s > 13.8 && s < 17.2) {
          c = lit > 0.45 ? "Y" : lit > -0.1 ? "T" : "J";
        }
        px(c, Math.round(sx), Math.round(sy), dp);
      }
    }

    // 2. Round paper fan blade (centered at s=37, slightly wider than tall)
    // With genuine 3D front/back paper faces + thin edge rim!
    const sc = 37.5, sr = 20.5, wr = 24.5;
    for (let u = -wr; u <= wr; u += 0.62) {
      for (let v = -sr; v <= sr; v += 0.62) {
        // Slightly pinched pear-round uchiwa silhouette near neck
        const ny = v / sr;
        const pinch = ny < -0.55 ? 1 - Math.pow((-ny - 0.55) / 0.45, 2) * 0.32 : 1;
        const nx = u / (wr * pinch);
        const rr = nx * nx + ny * ny;
        if (rr > 1.0) continue;

        const s = sc + v;
        // Rib test: 13 bamboo ribs radiating from hub at (s=18.5, u=0)
        const ang = Math.atan2(u, Math.max(1, s - 17));
        const ribPhase = Math.abs(((ang / 0.145) + 20) % 1 - 0.5);
        const isRib = ribPhase < 0.085 && s < sc + sr - 1.5;
        const isHub = Math.hypot(u, s - 22.5) < 7.2 && s >= 17.5;
        const isRim = rr > 0.89;

        // Draw paper thickness (front & back faces)
        for (const hSide of [-0.95, 0.95]) {
          const [sx, sy, dp] = map(s, u, hSide);
          const frontSide = (hSide > 0) === (cs >= 0);
          let c;
          if (isRim) {
            c = frontSide ? (u < 0 ? "C" : "Z") : "Z";
          } else if (isHub) {
            c = (u < -1 || s < 23) ? "I" : "T";
            if (!frontSide) c = "J";
          } else if (isRib) {
            c = frontSide ? (u < 0 ? "d" : "X") : "T";
          } else {
            // Subtle lighting shift as fan rotates toward/away from upper-left light
            const shade = (u / wr) * 0.5 + (s - sc) / sr * -0.25 + spin * 0.35;
            if (!frontSide) {
              c = shade < -0.2 ? "C" : shade < 0.25 ? "d" : "X";
            } else if (shade < -0.35) {
              c = "W";
            } else if (shade < 0.15) {
              c = "C";
            } else if (shade < 0.5) {
              c = "d";
            } else {
              c = "X";
            }
          }
          px(c, Math.round(sx), Math.round(sy), dp);
        }
      }
    }

    // Back-bottom neck triangle bamboo reinforcement where handle meets blade
    for (let s = 17; s <= 25; s += 0.4) {
      const span = ((s - 17) / 8) * 6.5;
      for (let u = -span; u <= span; u += 0.4) {
        const [sx, sy, dp] = map(s, u, 1.3);
        px(u < 0 ? "I" : u < 3 ? "T" : "J", Math.round(sx), Math.round(sy), dp);
        const [bx, by, bdp] = map(s, u, -1.3);
        px(u < 0 ? "T" : "J", Math.round(bx), Math.round(by), bdp);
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
return roundfan_iso;
},
function(){
const shoehorn_iso = (() => {
  // 靴べら　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#271821", H: "#763125", J: "#9e4817", O: "#ca6321",
    T: "#ef9533", G: "#ffb843", I: "#ffcf73", Y: "#ffedac",
    W: "#fffaf0"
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

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 60;
    const a = (t * Math.PI) / 30;
    const roll = Math.sin(a) * 0.28; // rolls gently around its long axis
    const shineS = Math.sin(a) * 14; // sliding specular highlight along scoop

    // Shoehorn lies diagonally in iso: broad spoon tip lower-left -> narrow holed handle upper-right
    const cx = 41, cy = 41;
    const axX = 0.78, axY = -0.62; // long axis pointing upper-right
    const bxX = 0.56, bxY = 0.70;  // cross width axis
    const nxX = -0.28, nxY = -0.78; // surface normal pointing up-left

    const cr = Math.cos(roll), sr = Math.sin(roll);

    for (let s = -34; s <= 34; s += 0.42) {
      // q = 0 at spoon bottom-left tip, 1 at handle upper-right end
      const q = (s + 34) / 68;
      // Width profile: broad rounded scoop at lower-left, tapering gracefully to narrow handle
      let halfW;
      if (q < 0.08) halfW = 12.2 * Math.sqrt(Math.max(0, q / 0.08));
      else if (q < 0.45) halfW = 12.2 - (q - 0.08) * 12.2;
      else if (q < 0.90) halfW = 7.6 - (q - 0.45) * 2.6;
      else halfW = 6.4 * Math.sqrt(Math.max(0, (1 - q) / 0.10));

      // Gentle longitudinal spoon arch curve
      const arch = Math.sin(q * Math.PI * 0.95) * 4.5 + Math.pow(1 - q, 2) * 3.4;
      const cupDepth = q < 0.65 ? (1 - q / 0.65) * 6.0 : 0.4;
      const thick = 2.9 + (1 - q) * 0.7;

      for (let w = -halfW; w <= halfW; w += 0.42) {
        const nw = halfW > 0.2 ? w / halfW : 0;
        // Hanging hole punched near upper-right handle end
        if (Math.hypot((s - 25.5) * 0.85, w) < 2.45) continue;

        // U-shaped scoop concavity on the upper surface
        const cup = -cupDepth * (1 - nw * nw);
        const hTop = arch + cup + thick * 0.5;
        const hBot = arch + cup - thick * 0.5;

        // Draw cross-section thickness: underside, side rim, and concave top
        for (let f = 0; f <= 1; f += 0.5) {
          const h = hBot + (hTop - hBot) * f;
          const rw = w * cr - h * sr;
          const rh = w * sr + h * cr;
          const sx = cx + s * axX + rw * bxX + rh * nxX;
          const sy = cy + s * axY + rw * bxY + rh * nxY;
          const dp = rh * 1.4 - rw * 0.35 + s * 0.05;
          let c;
          if (f < 0.45) {
            c = nw > 0.1 ? "H" : "J";
          } else if (f < 0.9) {
            c = nw > 0.5 ? "H" : nw < -0.5 ? "T" : "J";
          } else {
            // Glossy curved amber top with wood grain + sliding sheen
            const grain = Math.sin(w * 0.9 + Math.sin(s * 0.16) * 1.4);
            const hlDist = Math.abs((s + 8) - shineS + w * 0.5);
            const slopeLit = -nw * 0.55 - roll * 1.4 + (q < 0.45 ? 0.15 : -0.05);
            if (hlDist < 2.4 && nw > -0.6 && nw < 0.55 && q < 0.78) c = "Y";
            else if (hlDist < 4.5 && nw > -0.75 && nw < 0.65 && q < 0.82) c = "I";
            else if (Math.abs(nw) > 0.82) c = nw < 0 ? "I" : "O";
            else if (slopeLit > 0.35) c = grain > 0.55 ? "Y" : "I";
            else if (slopeLit > 0.05) c = grain > 0.6 ? "I" : "G";
            else if (slopeLit > -0.25) c = grain > 0.6 ? "G" : "T";
            else if (slopeLit > -0.52) c = "O";
            else c = "J";
          }
          px(c, Math.round(sx), Math.round(sy), dp);
        }
      }
    }

    // Crisp rim bevel around handle hole inner lip
    for (let ang = 0; ang < Math.PI * 2; ang += 0.25) {
      const s = 25.5 + Math.cos(ang) * 2.95;
      const w = Math.sin(ang) * 2.55;
      const rw = w * cr - 2.0 * sr;
      const rh = w * sr + 2.0 * cr;
      const sx = cx + s * axX + rw * bxX + rh * nxX;
      const sy = cy + s * axY + rw * bxY + rh * nxY;
      px(Math.sin(ang) > 0 ? "H" : "O", Math.round(sx), Math.round(sy), rh * 1.4 - rw * 0.35 + s * 0.05 + 0.3);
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
return shoehorn_iso;
},
function(){
const contactcase_iso = (() => {
  // コンタクトレンズケース　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#231b32", S: "#8393b4", A: "#afc3e2", C: "#dfefff",
    W: "#fffcf5", Z: "#108398", X: "#24ccb8",
    b: "#2453aa", c: "#198fe5", d: "#5bd4ff", n: "#bffbff",
    M: "#922250", m: "#ca3764", r: "#e95980", p: "#ff91ae", u: "#ffced6"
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

  const ox = 40, oy = 47;
  function proj(u, v, z) {
    return [ox + u * 0.90 - v * 0.90, oy + u * 0.45 + v * 0.45 - z];
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function cyl(cu, cv, z0, z1, r, fnTop, fnSide) {
    // Draw side surface from bottom to top
    for (let z = z0; z <= z1; z += 0.65) {
      for (let ang = 0; ang < Math.PI * 2; ang += 0.068) {
        const u = cu + Math.cos(ang) * r;
        const v = cv + Math.sin(ang) * r;
        const [sx, sy] = proj(u, v, z);
        const c = fnSide(ang, (z - z0) / Math.max(1, z1 - z0));
        px(c, Math.round(sx), Math.round(sy), u + v + z * 0.02);
      }
    }
    // Top cap
    for (let u = -r; u <= r; u += 0.62) {
      for (let v = -r; v <= r; v += 0.62) {
        const d = Math.hypot(u, v);
        if (d > r) continue;
        const [sx, sy] = proj(cu + u, cv + v, z1);
        px(fnTop(u, v, d / r), Math.round(sx), Math.round(sy), cu + u + cv + v + z1 * 0.02 + 0.05);
      }
    }
  }

  function drawHingedPinkLid(cu, cv, zHinge, r, openAng, glintX) {
    // Hinged along back edge of right cup (v = cv - r)
    const ca = Math.cos(openAng), sa = Math.sin(openAng);
    for (let h = 0; h <= 4.6; h += 0.85) {
      const isTop = h > 3.9, isBot = h < 0.7;
      for (let du = -r; du <= r; du += 0.58) {
        for (let dv = -r; dv <= r; dv += 0.58) {
          const d = Math.hypot(du, dv);
          if (d > r) continue;
          if (!isTop && !isBot && d < r - 0.85) continue;
          // Local offset from hinge at (0, -r)
          const lv = dv + r;
          const u = cu + du;
          const v = (cv - r) + lv * ca + h * sa;
          const z = zHinge + lv * sa - h * ca;
          const [sx, sy] = proj(u, v, z);
          const zz = u + v + z * 0.02 + 0.6;
          let c;
          if (isBot) {
            // underside of open lid (inner pale rose recess)
            if (d > r - 1.6) c = "m";
            else if (d < r * 0.55 && du < 0) c = "W";
            else c = "u";
          } else if (isTop) {
            const nr = d / r;
            if (nr > 0.86) c = du + dv < 0 ? "u" : "m";
            else if (nr > 0.72) c = "r";
            else if (Math.hypot(du + 4, dv + 4) < 3.6) c = "W";
            else if (du + dv < -2) c = "u";
            else if (du + dv < 5) c = "p";
            else c = "r";
          } else {
            // Knurled grip rim around lid side
            const ang = Math.atan2(dv, du);
            const rib = Math.sin(ang * 20) > 0.25;
            if (Math.sin(ang) > -0.2 && Math.cos(ang) < 0.4) c = rib ? "r" : "m";
            else if (Math.cos(ang) > 0.4) c = rib ? "m" : "M";
            else c = rib ? "p" : "r";
          }
          px(c, Math.round(sx), Math.round(sy), zz);
        }
      }
    }
    if (openAng > 1.2 && Math.abs(glintX) < 10) {
      // Sparkle on liquid inside open cup
      const [gx, gy] = proj(cu + glintX, cv, 10.6);
      for (let i = -2; i <= 2; i++) {
        px("W", Math.round(gx + i), Math.round(gy), cu + cv + 12);
        px("W", Math.round(gx), Math.round(gy + i), cu + cv + 12);
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 72;
    const open = pulse(t, 8, 28, 44, 66);
    const openAng = open * 1.95; // swings back to ~112 degrees open!
    const glintX = Math.sin((t * Math.PI) / 10) * 3.5;

    // Connecting white plastic bridge between both cups (along u axis)
    for (let u = -14; u <= 14; u += 0.65) {
      for (let v = -9.5; v <= 9.5; v += 0.65) {
        const halfV = 7.2 + Math.pow(Math.abs(u) / 14, 2) * 3.8;
        if (Math.abs(v) > halfV) continue;
        for (let z = 0; z <= 8.5; z += 0.9) {
          if (z > 0.8 && z < 7.8 && Math.abs(v) < halfV - 0.9 && Math.abs(u) < 13) continue;
          const [sx, sy] = proj(u, v, z);
          let c;
          if (z >= 7.8) {
            c = v < -1 ? "W" : v < 4 ? "C" : "A";
            if (Math.abs(u) < 2.2) c = v < 0 ? "Z" : "X"; // teal center divider strip
          } else {
            c = v > 0 ? "A" : "S";
            if (z < 2.2) c = "S";
          }
          px(c, Math.round(sx), Math.round(sy), u + v + z * 0.02);
        }
      }
    }

    // Left cylindrical well (blue side, cu = -14.5)
    cyl(-14.5, 0, -1, 10, 13.5,
      (u, v, nr) => nr > 0.88 ? "A" : "C",
      (ang, zf) => {
        const s = Math.sin(ang), c = Math.cos(ang);
        if (zf < 0.25) return "S";
        if (c > 0.55) return "S";
        if (s > 0.2 && c < 0.2) return "W";
        return "C";
      }
    );

    // Blue closed screw cap on top of left well
    cyl(-14.5, 0, 9.5, 14.2, 12.2,
      (u, v, nr) => {
        if (nr > 0.86) return u + v < 0 ? "n" : "c";
        if (nr > 0.72) return "d";
        if (Math.hypot(u + 4.5, v + 3.5) < 3.6) return "W";
        if (u + v < -2) return "n";
        if (u + v < 5) return "d";
        return "c";
      },
      (ang, zf) => {
        const rib = Math.sin(ang * 20) > 0.25;
        if (zf < 0.16) return "b";
        if (Math.cos(ang) > 0.45) return rib ? "c" : "b";
        if (Math.sin(ang) > -0.1) return rib ? "d" : "c";
        return rib ? "n" : "d";
      }
    );

    // Right cylindrical well (pink side, cu = +14.5)
    cyl(14.5, 0, -1, 10, 13.5,
      (u, v, nr) => {
        if (nr > 0.88) return "A";
        if (nr > 0.73) return "W";
        // Visible recessed cup + saline solution shimmer
        if (nr > 0.62) return "Z";
        if (Math.hypot(u + 3, v + 2.5) < 3.4) return "W";
        if (u + v < -1.5) return "C";
        if (nr > 0.42) return "X";
        return "Z";
      },
      (ang, zf) => {
        const s = Math.sin(ang), c = Math.cos(ang);
        if (zf < 0.25) return "S";
        if (c > 0.5) return "S";
        if (s > 0.15) return "C";
        return "A";
      }
    );

    // Small hinge knuckle at back of pink well
    for (let u = 11.5; u <= 17.5; u += 0.5) {
      for (let z = 9.0; z <= 12.2; z += 0.5) {
        const [sx, sy] = proj(u, -12.6, z);
        px(z > 10.6 ? "C" : "S", Math.round(sx), Math.round(sy), u - 12.6 + z * 0.02 + 0.4);
      }
    }

    // Pink hinged lid opening backwards!
    drawHingedPinkLid(14.5, 0, 14.2, 12.2, openAng, glintX);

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
return contactcase_iso;
},
function(){
const lashcurler_iso = (() => {
  // ビューラー　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#271821", D: "#3d334c", B: "#6d6684", S: "#9195b1",
    A: "#c1c8e2", C: "#e8eeff", W: "#fffcf5"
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

  // Quarter-view iso: front-facing slightly rotated left-to-right so metal arch depth & rubber pad show cleanly
  const ox = 40, oy = 46;
  function proj(u, v, z) {
    return [ox + u * 0.90 - v * 0.48, oy + u * 0.24 + v * 0.56 - z];
  }

  function tube(pts, r, colorFn) {
    const ri = Math.ceil(r);
    const rr = r * r;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.4));
      for (let s = 0; s <= steps; s++) {
        const f = s / steps;
        const u = a[0] + (b[0] - a[0]) * f;
        const v = a[1] + (b[1] - a[1]) * f;
        const z = a[2] + (b[2] - a[2]) * f;
        const [cx, cy] = proj(u, v, z);
        const dp0 = v * 1.1 + u * 0.25 + z * 0.12;
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > rr) continue;
            const nz = -dy / r;
            const nu = dx / r;
            const nv = Math.sqrt(Math.max(0, 1 - d2 / rr));
            px(colorFn(nu, nv, nz), Math.round(cx + dx), Math.round(cy + dy), dp0 + nv * r * 0.08);
          }
        }
      }
    }
  }

  function metalColor(nu, nv, nz) {
    const lit = nz * 0.65 - nu * 0.38 - nv * 0.25;
    if (lit > 0.58) return "W";
    if (lit > 0.32) return "C";
    if (lit > 0.04) return "A";
    if (lit > -0.28) return "S";
    if (lit > -0.55) return "B";
    return "D";
  }

  function rubberColor(nu, nv, nz) {
    const lit = nz * 0.7 - nu * 0.35 - nv * 0.2;
    if (lit > 0.5) return "S";
    if (lit > 0.15) return "B";
    if (lit > -0.3) return "D";
    return "K";
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 54;
    const squeeze = pulse(t, 7, 19, 28, 42);
    const rise = squeeze * 5.2;
    const armAng = squeeze * 0.22;

    // 1. Curved top clamp arch (crescent opening angled toward front viewer)
    const archTop = [], archBot = [];
    for (let a = -1.0; a <= 1.01; a += 0.12) {
      const u = a * 18.5;
      const v = -Math.cos(a * Math.PI * 0.48) * 11.5 + 3.0;
      archTop.push([u, v, 31.5]);
      archBot.push([u, v, 13.5]);
    }
    tube(archTop, 2.35, metalColor);
    tube(archBot, 2.05, metalColor);
    // Side vertical strut walls of clamp frame
    tube([[-18.5, 2.3, 13.5], [-18.5, 2.3, 31.5]], 2.1, metalColor);
    tube([[18.5, 2.3, 13.5], [18.5, 2.3, 31.5]], 2.1, metalColor);

    // 2. Curved black rubber pad cushion rising up inside the metal clamp!
    const padPts = [];
    for (let a = -0.92; a <= 0.93; a += 0.12) {
      const u = a * 16.5;
      const v = -Math.cos(a * Math.PI * 0.48) * 10.2 + 3.0;
      padPts.push([u, v, 18.5 + rise]);
    }
    tube(padPts, 2.75, rubberColor);
    // Lower silver cradle bar holding the rubber pad
    const cradlePts = padPts.map(([u, v, z]) => [u, v, z - 2.6]);
    tube(cradlePts, 1.45, metalColor);
    // Center push-rod stem descending from rubber cradle down to pivot joint
    tube([[0, -7.2, 16.0 + rise], [0, -7.2, 6.0], [0, 0, 4.0]], 1.9, metalColor);

    // Diagonal brace bars connecting bottom of clamp frame back to central pivot
    tube([[-18.5, 2.3, 13.5], [-12, -2, 7.5], [0, 0, 4.0]], 1.85, metalColor);
    tube([[18.5, 2.3, 13.5], [12, -2, 7.5], [0, 0, 4.0]], 1.85, metalColor);

    // 3. Two scissor arms & chunky oval finger loops below the pivot
    for (const side of [-1, 1]) {
      const ang = side * (0.48 - armAng);
      const cx = Math.sin(ang) * 16.5;
      const cz = 4.0 - Math.cos(ang) * 17.5;
      // Straight shaft from pivot down to ring
      tube([[0, 0, 4.0], [cx * 0.52, side * 0.9, 4.0 + (cz - 4.0) * 0.52]], 1.75, metalColor);
      // 3D oval finger ring loop
      const ring = [];
      for (let th = 0; th <= Math.PI * 2 + 0.25; th += 0.3) {
        const ru = Math.sin(th) * 7.8;
        const rz = -Math.cos(th) * 9.5;
        // rotate ring in (u, z) plane to match arm angle
        const ca = Math.cos(ang * 0.55), sa = Math.sin(ang * 0.55);
        ring.push([cx + ru * ca - rz * sa, side * 0.9, cz + ru * sa + rz * ca]);
      }
      tube(ring, 1.85, metalColor);
    }

    // 4. Central riveted pivot bolt (with crisp specular head)
    tube([[0, -2.0, 4.0], [0, 2.6, 4.0]], 3.6, (nu, nv, nz) => {
      const lit = nz * 0.7 - nu * 0.4;
      if (Math.hypot(nu, nz) < 0.32 && nv > 0.3) return "D";
      return lit > 0.5 ? "W" : lit > 0.2 ? "C" : lit > -0.2 ? "A" : "B";
    });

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
return lashcurler_iso;
},
function(){
const mascara_iso = (() => {
  // マスカラ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1b1323", D: "#252438", B: "#474361", S: "#777492",
    O: "#cf722e", G: "#ffbd32", Y: "#fff38b", I: "#ffdc98",
    f: "#431653", g: "#742894", h: "#a949cd", i: "#e69cff",
    W: "#fffcf5"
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

  // Isometric cylinder angled slightly upright with crisp top oval & gold rings
  function cylAt(cx, cy, tilt, h0, h1, r, fnTop, fnSide) {
    const aspect = 0.44;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let h = h0; h <= h1; h += 0.4) {
      const rx = cx + h * sa;
      const ry = cy - h * ca;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.05) {
        const dx = Math.cos(ang) * r;
        const dy = Math.sin(ang) * r * aspect;
        const x = rx + dx;
        const y = ry + dy;
        const dp = dy * 2.0 + h * 0.08 + 10;
        px(fnSide(ang, (h - h0) / Math.max(0.5, h1 - h0)), Math.round(x), Math.round(y), dp);
      }
    }
    const tx = cx + h1 * sa;
    const ty = cy - h1 * ca;
    for (let dx = -r; dx <= r; dx += 0.4) {
      for (let dy = -r * aspect; dy <= r * aspect; dy += 0.4) {
        const nx = dx / r, ny = dy / (r * aspect);
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        px(fnTop(nx, ny, Math.sqrt(d2)), Math.round(tx + dx), Math.round(ty + dy), dy * 2.0 + h1 * 0.08 + 10.2);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 72;
    const lift = pulse(t, 6, 26, 40, 58);
    const lean = pulse(t, 24, 33, 36, 45);
    const shift = lift * 20;

    // Place tube diagonally-left and lifted wand diagonally-right for rich 3D composition inside 80x80!
    // Base rests lower-left/center, tilts very slightly for dynamic 3D iso volume
    const baseCx = 34, baseCy = 66;
    const tubeTilt = 0.24;

    // 1. Black glossy lower mascara tube cylinder (height 0..32)
    cylAt(baseCx, baseCy, tubeTilt, 0, 29, 9.2,
      () => "B",
      (ang, f) => {
        const u = Math.cos(ang);
        if (Math.sin(ang) < 0) return "D";
        if (f < 0.06) return "K";
        if (u > -0.68 && u < -0.28) return "S";
        if (u > -0.85 && u < 0.08) return "B";
        if (u < 0.55) return "D";
        return "K";
      }
    );

    // 2. Thin gold decorative band wrapping upper tube
    cylAt(baseCx, baseCy, tubeTilt, 25.2, 29.2, 9.5,
      () => "G",
      (ang) => {
        const u = Math.cos(ang);
        if (Math.sin(ang) < 0) return "O";
        if (u > -0.68 && u < -0.24) return "Y";
        if (u > -0.85 && u < 0.12) return "G";
        if (u < 0.55) return "I";
        return "O";
      }
    );

    // 3. Narrow threaded black neck opening (visible once wand lifts up!)
    cylAt(baseCx, baseCy, tubeTilt, 29.2, 34.5, 6.2,
      (nx, ny, nr) => nr > 0.72 ? "B" : "K",
      (ang, f) => {
        const groove = Math.sin(f * Math.PI * 5) > 0.15;
        const u = Math.cos(ang);
        if (groove) return u < -0.1 ? "S" : "B";
        return "K";
      }
    );

    // 4. Wand (stem + helical black spoolie brush + gold collar + tall purple cap)
    const wandBaseX = baseCx + (30.5 + shift) * Math.sin(tubeTilt) + lean * 2.5;
    const wandBaseY = baseCy - (30.5 + shift) * Math.cos(tubeTilt);
    const wandTilt = tubeTilt + lean * 0.28;

    // Slender stem emerging from mouth
    const stemLen = 19;
    cylAt(wandBaseX, wandBaseY, wandTilt, -stemLen, 0, 1.9,
      () => "S",
      (ang) => Math.cos(ang) < -0.1 ? "S" : "B"
    );

    // Helical spoolie mascara brush bristles at tip of stem
    for (let h = -stemLen - 1; h <= -stemLen + 11.5; h += 0.9) {
      const taper = 1 - Math.abs((h + stemLen - 5.2) / 7.5) * 0.45;
      const rx = wandBaseX + h * Math.sin(wandTilt);
      const ry = wandBaseY - h * Math.cos(wandTilt);
      const phase = h * 1.4;
      for (let ang = phase; ang < phase + Math.PI * 2; ang += 0.55) {
        const bl = (3.8 + (Math.sin(ang * 3) * 0.7)) * taper;
        for (let r = 1.6; r <= bl; r += 0.7) {
          const dx = Math.cos(ang) * r;
          const dy = Math.sin(ang) * r * 0.52;
          const col = (Math.sin(ang) > 0.2 && dx < 0) ? "S" : Math.sin(ang) > -0.2 ? "B" : "D";
          px(col, Math.round(rx + dx), Math.round(ry + dy), dy * 2.0 + h * 0.08 + 10.1);
        }
      }
    }

    // Gold collar on bottom of purple cap
    cylAt(wandBaseX, wandBaseY, wandTilt, 0, 3.4, 9.6,
      () => "G",
      (ang) => {
        const u = Math.cos(ang);
        if (Math.sin(ang) < 0) return "O";
        if (u > -0.68 && u < -0.24) return "Y";
        if (u > -0.85 && u < 0.12) return "G";
        if (u < 0.55) return "I";
        return "O";
      }
    );

    // Glossy purple cylindrical cap (taller top cap!)
    const capH = 22.5;
    cylAt(wandBaseX, wandBaseY, wandTilt, 3.4, 3.4 + capH, 9.3,
      (nx, ny, nr) => {
        if (nr > 0.85) return nx < 0 ? "i" : "f";
        if (nx + ny < -0.35) return "W";
        if (nx + ny < 0.15) return "i";
        if (nx + ny < 0.65) return "h";
        return "g";
      },
      (ang) => {
        const u = Math.cos(ang);
        if (Math.sin(ang) < 0) return "f";
        if (u > -0.64 && u < -0.34) return "i";
        if (u > -0.82 && u < -0.05) return "h";
        if (u < 0.48) return "g";
        return "f";
      }
    );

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
return mascara_iso;
},
function(){
const corkscrew_iso = (() => {
  // コルク抜き　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#271821", D: "#403047", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", H: "#702d23",
    J: "#903a22", O: "#b95021", T: "#ef8838", I: "#fecd78"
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

  const ox = 40, oy = 25;
  function proj(u, v, z) {
    return [ox + u * 0.85 - v * 0.68, oy + u * 0.32 + v * 0.40 - z];
  }

  function sphere(u, v, z, r, cFn) {
    for (let du = -r; du <= r; du += 0.55) {
      for (let dv = -r; dv <= r; dv += 0.55) {
        for (let dz = -r; dz <= r; dz += 0.55) {
          if (du * du + dv * dv + dz * dz > r * r) continue;
          const [sx, sy] = proj(u + du, v + dv, z + dz);
          const dp = (v + dv) * 1.15 + (u + du) * 0.35 + (z + dz) * 0.1;
          px(cFn(du / r, dv / r, dz / r), Math.round(sx), Math.round(sy), dp);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 60;
    const turn = Math.sin((t * Math.PI) / 30);
    const rot = turn * 0.48; // twist angle around vertical axis
    const spin = turn * 2.2; // helical coil rotation

    const cr = Math.cos(rot), sr = Math.sin(rot);

    // 1. Turned wooden T-handle crossbar rotated slightly in iso (length -22..+22)
    for (let s = -22; s <= 22; s += 0.45) {
      const q = Math.abs(s) / 22;
      // Gently contoured handle: thicker ends, slight waist near metal neck
      let r = 5.6 + Math.pow(q, 2.2) * 1.6 - Math.exp(-s * s / 70) * 0.5;
      if (q > 0.88) r *= Math.sqrt(Math.max(0, (1 - q) / 0.12));
      const cu = s * cr;
      const cv = s * sr;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.18) {
        const perp = Math.cos(ang) * r;
        const dz = Math.sin(ang) * r;
        const u = cu - perp * sr;
        const v = cv + perp * cr;
        const [sx, sy] = proj(u, v, dz);
        const lit = dz / r * 0.72 - perp / r * 0.25 - (s / 27) * 0.1;
        // subtle turned end-grain groove rings
        const ring = Math.abs(Math.abs(s) - 18) < 0.9 || Math.abs(Math.abs(s) - 5) < 0.7;
        let c;
        if (q > 0.90) c = lit > 0.1 ? "T" : "O";
        else if (ring) c = lit > 0.2 ? "O" : "H";
        else if (lit > 0.62) c = "I";
        else if (lit > 0.28) c = "T";
        else if (lit > -0.15) c = "O";
        else if (lit > -0.5) c = "J";
        else c = "H";
        px(c, Math.round(sx), Math.round(sy), v * 1.15 + u * 0.35 + dz * 0.12 + 2);
      }
    }

    // 2. Short silver stepped metal ferrule collar underneath center of handle
    for (let z = -5.0; z >= -13.5; z -= 0.45) {
      const r = z > -8 ? 5.2 : z > -11.5 ? 4.0 : 3.0;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.14) {
        const u = Math.cos(ang) * r;
        const v = Math.sin(ang) * r;
        const [sx, sy] = proj(u, v, z);
        const nx = Math.cos(ang);
        let c = nx < -0.55 ? "W" : nx < -0.15 ? "C" : nx < 0.25 ? "A" : nx < 0.65 ? "S" : "D";
        px(c, Math.round(sx), Math.round(sy), v * 1.15 + u * 0.35 + z * 0.05 + 1.5);
      }
    }

    // 3. True 3D helical steel spiral worm tapering to a sharp point at bottom
    const totalLen = 30.0;
    for (let j = 0; j <= 150; j++) {
      const f = j / 150;
      const theta = f * Math.PI * 7.2 + spin;
      const rad = Math.min(5.9, f * 18, (1 - f) * 15 + 0.2);
      const u = Math.sin(theta) * rad;
      const v = Math.cos(theta) * rad;
      const z = -13.5 - f * totalLen;
      const thickness = f < 0.90 ? 2.25 : 2.25 * (1 - (f - 0.90) / 0.10) + 0.55;
      sphere(u, v, z, thickness, (nu, nv, nz) => {
        const lit = nz * 0.55 - nu * 0.45 + nv * 0.35;
        if (Math.cos(theta) > 0.55 && lit > 0.3) return "W";
        if (Math.cos(theta) > 0.25 && lit > 0.05) return "C";
        if (Math.cos(theta) > -0.15) return lit > -0.1 ? "A" : "S";
        return lit > 0.1 ? "B" : "D";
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
return corkscrew_iso;
},
function(){
const pipingbag_iso = (() => {
  // 絞り袋　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#271821", D: "#403047", B: "#565576", S: "#847595",
    A: "#aea8c6", C: "#dce3f2", W: "#fffef8", R: "#f53a49",
    P: "#ff837f", M: "#a12034", J: "#a84e29", T: "#efb97c",
    I: "#ffe0a3", F: "#fffacc"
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

  // Bag lies diagonally in iso from twisted ruffled tail (upper-left) to star nozzle tip (lower-right)
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 54;
    const squeeze = pulse(t, 6, 23, 28, 48);
    const creamOut = pulse(t, 9, 27, 32, 50);

    // Axis from tail (14, 15) to nozzle tip (56, 52)
    const sx0 = 15, sy0 = 16;
    const ex0 = 56, ey0 = 53;
    const dx = ex0 - sx0, dy = ey0 - sy0;
    const L = Math.hypot(dx, dy);
    const axX = dx / L, axY = dy / L;
    const nxX = -axY, nxY = axX; // perp pointing up-right / down-left

    // 1. White cloth conical piping bag (q: 0=ruffled tail, 1=nozzle collar)
    for (let s = 0; s <= L; s += 0.35) {
      const q = s / L;
      // Profile: flared ruffled tail -> cinched neck at red ribbon (q=0.28) -> plump belly -> cone taper
      let r;
      if (q < 0.25) {
        r = 7.8 - q * 17.0 + Math.sin(q * 20) * 0.4;
      } else if (q < 0.32) {
        r = 3.6 + Math.abs(q - 0.285) * 14;
      } else {
        const bq = (q - 0.32) / 0.68;
        const bulge = Math.sin(Math.pow(bq, 0.72) * Math.PI) * (5.2 - squeeze * 1.4);
        r = 10.6 * (1 - bq * 0.65) + bulge * 0.55;
      }

      const isTie = q >= 0.25 && q <= 0.32;
      const cx = sx0 + axX * s;
      const cy = sy0 + axY * s;

      for (let ang = 0; ang < Math.PI * 2; ang += 0.08) {
        // Cloth creases radiating from twist + softening as squeezed
        const wrinkle = Math.sin(ang * 5 + q * 8.0) * (q < 0.25 ? 1.6 : (1 - squeeze * 0.55) * 0.85 * (1 - q));
        const rad = Math.max(1.2, r + wrinkle);
        const perp = Math.cos(ang) * rad;
        const z = Math.sin(ang) * rad;
        const pxX = cx + nxX * perp;
        const pxY = cy + nxY * perp - z * 0.52;
        const dp = z * 1.4 + s * 0.1 + Math.cos(ang) * 0.15;

        let c;
        if (isTie) {
          const lit = z / rad * 0.7 - Math.cos(ang) * 0.3;
          c = lit > 0.35 ? "P" : lit > -0.25 ? "R" : "M";
        } else {
          // Soft cloth shading: upper-left bright W, mid C, creases A, deep underside S
          const lit = z / rad * 0.7 + Math.cos(ang) * 0.32 + (wrinkle > 0.35 ? 0.16 : -0.14);
          if (lit > 0.42) c = "W";
          else if (lit > 0.08) c = "C";
          else if (lit > -0.30) c = "A";
          else if (lit > -0.62) c = "S";
          else c = "B";
        }
        px(c, Math.round(pxX), Math.round(pxY), dp);
      }
    }

    // Little red bow tails sticking out above tie neck
    const tieX = sx0 + axX * (L * 0.285), tieY = sy0 + axY * (L * 0.285);
    for (const side of [-1, 1]) {
      for (let d = 0; d <= 5.5; d += 0.4) {
        const bx = tieX + nxX * (side * (3.2 + d * 0.9)) - axX * (d * 0.2);
        const by = tieY + nxY * (side * (3.2 + d * 0.9)) - 2.5 - d * 0.3;
        for (let w = -1.3; w <= 1.3; w += 0.5) {
          px(d < 2.2 ? "P" : side < 0 ? "R" : "M", Math.round(bx + w * axX), Math.round(by + w * axY), 10 - d * 0.1);
        }
      }
    }

    // 2. Faceted silver star nozzle tip (q: 0.92 -> 1.15)
    for (let s = L * 0.90; s <= L * 1.18; s += 0.35) {
      const f = (s - L * 0.90) / (L * 0.28);
      const r = 5.4 * (1 - f * 0.52) + 0.5;
      const cx = sx0 + axX * s;
      const cy = sy0 + axY * s;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.09) {
        const flute = f > 0.72 ? Math.sin(ang * 6) * 0.65 : 0;
        const perp = Math.cos(ang) * (r + flute);
        const z = Math.sin(ang) * (r + flute);
        const pxX = cx + nxX * perp;
        const pxY = cy + nxY * perp - z * 0.52;
        const dp = z * 1.4 + s * 0.1 + 1.0;
        const lit = z / r * 0.6 + Math.cos(ang) * 0.4;
        let c = lit > 0.55 ? "W" : lit > 0.28 ? "C" : lit > -0.05 ? "S" : lit > -0.38 ? "B" : "D";
        if (f < 0.10) c = "B";
        if (f > 0.92) c = "D";
        px(c, Math.round(pxX), Math.round(pxY), dp);
      }
    }

    // 3. Wavy extruded star-piped cream swirl emerging from tip!
    const creamLen = 4.5 + creamOut * 11.5;
    for (let d = 0; d <= creamLen; d += 0.35) {
      const q = d / Math.max(1, creamLen);
      const r = (2.8 + Math.sin(q * Math.PI * 0.85) * 2.1 * creamOut) * (1 - Math.pow(q, 3.0) * 0.7);
      // Slight graceful curl wave
      const wave = Math.sin(d * 0.55) * 1.6 * creamOut;
      const cx = sx0 + axX * (L * 1.15 + d) + nxX * wave;
      const cy = sy0 + axY * (L * 1.15 + d) + nxY * wave + Math.pow(q, 1.8) * 3.0 * creamOut;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.12) {
        const flute = Math.sin(ang * 6 + d * 0.35) * 0.65;
        const rad = Math.max(0.6, r + flute);
        const perp = Math.cos(ang) * rad;
        const z = Math.sin(ang) * rad;
        const pxX = cx + nxX * perp;
        const pxY = cy + nxY * perp - z * 0.52;
        const dp = z * 1.4 + (L + d) * 0.1 + 1.4;
        const lit = z / rad * 0.65 + Math.cos(ang) * 0.25 + (flute > 0.1 ? 0.2 : -0.2);
        let c = lit > 0.5 ? "W" : lit > 0.18 ? "F" : lit > -0.15 ? "I" : lit > -0.45 ? "T" : "J";
        px(c, Math.round(pxX), Math.round(pxY), dp);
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
return pipingbag_iso;
}
]);
