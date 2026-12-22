window.pixelBatch("3951-iso",[
function(){
const keyboard_shortcut_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [28, 30, 50],      // 1 outline
    [248, 250, 255],   // 2 key top highlight
    [226, 232, 244],   // 3 key top main
    [194, 204, 222],   // 4 key top shade / bevel
    [144, 156, 182],   // 5 key front-left wall (mid)
    [102, 114, 142],   // 6 key front-right wall (dark)
    [24, 96, 214],     // 7 blue icon deep
    [48, 142, 248],    // 8 blue icon main
    [120, 204, 255],   // 9 blue icon highlight
    [214, 244, 255],   // 10 flash white-cyan
    [64, 74, 100],     // 11 base shadow socket
    [164, 222, 255],   // 12 key press glow edge
    [122, 134, 162],   // 13 socket rim mid
    [82, 92, 120],     // 14 tray right wall
    [44, 52, 76],      // 15 deep socket floor
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 44;
  function zpx(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }
  function isoPx(u, v, h, c) {
    zpx(CX + u - v, CY + (u + v) * 0.5 - h, u + v + h, c);
  }
  function fpx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    fx[yi * S + xi] = c;
  }

  function roundedIn(lx, ly, w, d, r) {
    const dx = lx < r ? r - lx : lx > w - r ? lx - (w - r) : 0;
    const dy = ly < r ? r - ly : ly > d - r ? ly - (d - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }

  function drawIsoBox(u0, v0, h0, w, d, ht, r, shadeFn) {
    const step = 0.45;
    for (let lv = 0; lv <= d; lv += step) {
      for (let lu = 0; lu <= w; lu += step) {
        if (!roundedIn(lu, lv, w, d, r)) continue;
        // Top face
        isoPx(u0 + lu, v0 + lv, h0 + ht, shadeFn("top", lu, lv, ht));
        // Outer perimeter walls
        const nearFrontV = !roundedIn(lu, lv + step, w, d, r);
        const nearFrontU = !roundedIn(lu + step, lv, w, d, r);
        const nearBackV = !roundedIn(lu, lv - step, w, d, r);
        const nearBackU = !roundedIn(lu - step, lv, w, d, r);
        if (nearFrontV || nearFrontU || nearBackV || nearBackU) {
          for (let lh = 0; lh < ht; lh += 0.5) {
            let face = "left";
            if (nearFrontU && (!nearFrontV || lu > w - r * 0.9)) face = "right";
            if (nearFrontV && !nearFrontU) face = "left";
            isoPx(u0 + lu, v0 + lv, h0 + lh, shadeFn(face, lu, lv, lh));
          }
        }
      }
    }
  }

  function drawKey(u0, v0, press, flash, kind) {
    const w = 18.5, d = 18.5, r = 2.8;
    const hBase = 2.8;
    const ht = 10.5 - press;

    // Dark recessed well directly beneath keycap
    drawIsoBox(u0 - 0.9, v0 - 0.9, 0, w + 1.8, d + 1.8, 3.0, 3.0, (face) => {
      if (face === "top") return 15;
      return face === "left" ? 11 : 14;
    });

    // Chunky beveled keycap (sinks down along h on press)
    const topH = hBase + ht;
    const taper = 1.6;
    drawIsoBox(u0, v0, hBase - Math.min(1.6, press * 0.4), w, d, ht - 2.0, r, (face, lu, lv, lh) => {
      if (face === "top") return flash ? 12 : 4;
      if (face === "left") {
        if (flash && lh > ht - 5.5) return 8;
        return lh < 2.0 ? 6 : 5;
      }
      if (flash && lh > ht - 5.5) return 7;
      return lh < 2.0 ? 15 : 6;
    });
    const tw = w - taper * 2, td = d - taper * 2;
    drawIsoBox(u0 + taper, v0 + taper, topH - 2.2, tw, td, 2.2, 2.0, (face, lu, lv) => {
      if (face === "top") {
        const edge = lu < 1.1 || lv < 1.1 || lu > tw - 1.1 || lv > td - 1.1;
        if (flash) {
          if (edge && (lu < 1.1 || lv < 1.1)) return 2;
          return edge ? 12 : 10;
        }
        if (lu < 1.1 || lv < 1.1) return 2;
        if (lu > tw - 1.1 || lv > td - 1.1) return 4;
        if (lu > 2.1 && lu < tw - 2.1 && lv > 2.1 && lv < td - 2.1) {
          if (lu < 2.9 || lv < 2.9) return 4;
          if (lu > tw - 2.9 || lv > td - 2.9) return 2;
          return 3;
        }
        return 3;
      }
      if (face === "left") return flash ? 9 : 4;
      return flash ? 8 : 5;
    });

    const shoulderH = topH - 2.2;
    for (let t = 1.2; t <= tw - 1.2; t += 0.45) {
      isoPx(u0 + taper + t, v0 + taper + td, shoulderH + 0.2, flash ? 8 : 4);
      isoPx(u0 + taper + tw, v0 + taper + t, shoulderH + 0.2, flash ? 7 : 6);
    }

    const cu = u0 + w * 0.5, cv = v0 + d * 0.5, ch = topH + 0.35;
    const cMain = flash ? 7 : 8;
    const cHi = flash ? 8 : 9;
    const cDp = flash ? 1 : 7;

    if (kind === 0) {
      for (let dv = -4.6; dv <= 4.6; dv += 0.4) {
        const span = 4.6 - Math.abs(dv);
        for (let du = -span; du <= span; du += 0.4) {
          let c = cMain;
          if (Math.abs(du) > span - 0.9 || Math.abs(dv) > 3.8) c = cDp;
          else if (du < -0.4 && dv < -0.4) c = cHi;
          if (Math.abs(du) < 1.2 && Math.abs(dv) < 1.2) c = flash ? 10 : 2;
          isoPx(cu + du, cv + dv, ch, c);
        }
      }
    } else {
      for (let du = -4.8; du <= 4.0; du += 0.4) {
        for (let dv = -1.5; dv <= 1.5; dv += 0.4) {
          isoPx(cu + du, cv + dv, ch, dv < -0.4 ? cHi : dv > 0.6 ? cDp : cMain);
        }
      }
      for (let du = -0.2; du <= 4.8; du += 0.4) {
        const span = (4.8 - du) * 0.98;
        for (let dv = -span; dv <= span; dv += 0.4) {
          const c = du > 3.2 ? cDp : dv < -0.5 ? cHi : dv > span - 1.0 ? cDp : cMain;
          isoPx(cu + du, cv + dv, ch, c);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    let press = 0, flash = false, spark = 0;
    if (t >= 6 && t <= 8) press = t - 5;
    else if (t >= 9 && t <= 16) { press = 4; flash = t <= 14; spark = t >= 9 && t <= 13 ? 1 : 0; }
    else if (t >= 17 && t <= 19) press = 20 - t;
    else if (t === 20) press = -1;

    // Shared dark angled tray slab holding both keys side by side along +u
    drawIsoBox(-22.5, -12.5, -3.5, 45, 25, 4.6, 3.8, (face, lu, lv, lh) => {
      if (face === "top") {
        if (lu < 1.5 || lv < 1.5) return 13;
        return 11;
      }
      if (face === "left") return lh > 2.8 ? 13 : 14;
      return lh > 2.8 ? 14 : 15;
    });

    // Draw back-left key (kind 0 diamond) and front-right key (kind 1 arrow)
    drawKey(-19.8, -9.2, press, flash, 0);
    drawKey(1.2, -9.2, press, flash, 1);

    // Subtle crisp click burst sparks over top center when keys flash
    if (spark) {
      const sy = 19 + (t - 9);
      const sx = 40;
      fpx(sx, sy - 4, 10); fpx(sx, sy - 3, 9); fpx(sx, sy - 2, 10);
      fpx(sx - 5, sy, 9); fpx(sx - 4, sy, 10);
      fpx(sx + 5, sy, 9); fpx(sx + 4, sy, 10);
      fpx(26, 23 + (t % 2), 9);
      fpx(53, 30 + (t % 2), 10);
    }

    flush();
    return canvas;
  };
})();
return keyboard_shortcut_iso;
},
function(){
const floating_action_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [16, 26, 56],      // 1 outline
    [22, 56, 144],     // 2 deep right cylinder rim
    [28, 96, 212],     // 3 blue shade / left wall
    [42, 138, 244],    // 4 blue main top
    [98, 186, 255],    // 5 blue highlight
    [176, 228, 255],   // 6 glossy glint
    [255, 255, 255],   // 7 pure white cross top
    [206, 224, 248],   // 8 cross left bevel
    [48, 62, 98],      // 9 shadow outer
    [28, 38, 68],      // 10 shadow inner
    [168, 194, 228],   // 11 cross right side shade
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const bg = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 47;
  function zpx(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }
  function bpx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    bg[yi * S + xi] = c;
  }
  function isoPx(u, v, h, c) {
    zpx(CX + u - v, CY + (u + v) * 0.5 - h, u + v + h, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i] || bg[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const lift = Math.round((Math.sin(ph - Math.PI / 2) * 0.5 + 0.5) * 10);
    const angle = Math.sin(ph) * 0.34;
    const cs = Math.cos(angle), sn = Math.sin(angle);

    grid.fill(0);
    bg.fill(0);
    zbuf.fill(-1e9);

    // Flat isometric oval drop shadow on ground plane (shrinks as button lifts)
    const sr = 20.5 - lift * 0.45;
    for (let v = -sr; v <= sr; v += 0.5) {
      for (let u = -sr; u <= sr; u += 0.5) {
        const d = (u * u + v * v) / (sr * sr);
        if (d <= 1.0) {
          const sx = Math.round(CX + u - v);
          const sy = Math.round(CY + (u + v) * 0.5 + 16);
          bpx(sx, sy, d < 0.54 ? 10 : 9);
        }
      }
    }

    // Thick 3D isometric blue cylindrical button puck
    const R = 19.5;
    const hBot = lift + 2;
    const hTop = hBot + 10.5;

    // Cylinder curved side wall (lit left-to-front, shaded right-to-back)
    for (let a = 0; a < Math.PI * 2; a += 0.025) {
      const u = Math.cos(a) * R;
      const v = Math.sin(a) * R;
      const screenX = u - v;
      for (let h = hBot; h <= hTop; h += 0.45) {
        let c = 3;
        if (screenX > 6) c = 2;
        else if (screenX < -10 && h > hBot + 2) c = 4;
        if (h < hBot + 1.8) c = 2;
        if (h > hTop - 1.5 && screenX < -3) c = 5;
        isoPx(u, v, h, c);
      }
    }

    // Rounded top face disk
    for (let v = -R; v <= R; v += 0.45) {
      for (let u = -R; u <= R; u += 0.45) {
        const d2 = u * u + v * v;
        if (d2 > R * R) continue;
        const d = Math.sqrt(d2) / R;
        const sx = u - v;
        let c = 4;
        if (d > 0.90 && u + v > 4) c = 2;
        else if (sx > 8 || (u > 6 && v > 2)) c = 3;
        else if (sx < -6 && u + v < -4 && d < 0.88) c = 5;
        if (d > 0.84 && d <= 0.96 && u + v < -6) c = 5;
        // Glossy specular crescent at upper-left
        if (u > -14 && u < -3 && v > -12 && v < 4 && d > 0.42 && d < 0.82 && sx < -6) c = 6;
        if (u > -12 && u < -7 && v > -8 && v < -2) c = 7;
        isoPx(u, v, hTop, c);
      }
    }

    // Crisp rim divider line around front lip of top disk
    for (let a = 0; a < Math.PI * 2; a += 0.03) {
      const u = Math.cos(a) * (R - 0.15);
      const v = Math.sin(a) * (R - 0.15);
      if (u + v > 0) isoPx(u, v, hTop - 0.6, 2);
    }

    // Raised 3D pure-white thick plus cross rotating smoothly on top
    const halfLen = 11.2, halfW = 3.5, crossH = 3.4;
    // Soft cast shadow directly on blue top beneath cross
    for (let v = -13; v <= 13; v += 0.45) {
      for (let u = -13; u <= 13; u += 0.45) {
        const ru = u * cs + v * sn;
        const rv = -u * sn + v * cs;
        if ((Math.abs(ru) <= halfLen && Math.abs(rv) <= halfW) ||
            (Math.abs(rv) <= halfLen && Math.abs(ru) <= halfW)) {
          isoPx(u + 1.4, v + 1.4, hTop + 0.15, 2);
        }
      }
    }

    // Extruded 3D cross body
    for (let v = -13; v <= 13; v += 0.42) {
      for (let u = -13; u <= 13; u += 0.42) {
        const ru = u * cs + v * sn;
        const rv = -u * sn + v * cs;
        const inCross = (Math.abs(ru) <= halfLen && Math.abs(rv) <= halfW) ||
                        (Math.abs(rv) <= halfLen && Math.abs(ru) <= halfW);
        if (!inCross) continue;
        // Top cap
        const nearFrontEdge = ru > halfLen - 1.1 || rv > halfLen - 1.1;
        isoPx(u, v, hTop + crossH, nearFrontEdge ? 8 : 7);
        // Side walls where stepping outward exits cross
        const nU = (u + 0.45) * cs + v * sn, nV = -(u + 0.45) * sn + v * cs;
        const outU = !((Math.abs(nU) <= halfLen && Math.abs(nV) <= halfW) || (Math.abs(nV) <= halfLen && Math.abs(nU) <= halfW));
        const mU = u * cs + (v + 0.45) * sn, mV = -u * sn + (v + 0.45) * cs;
        const outV = !((Math.abs(mU) <= halfLen && Math.abs(mV) <= halfW) || (Math.abs(mV) <= halfLen && Math.abs(mU) <= halfW));
        if (outU || outV) {
          const wallC = outU && !outV ? 11 : 8;
          for (let h = hTop + 0.3; h < hTop + crossH; h += 0.45) {
            isoPx(u, v, h, wallC);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return floating_action_iso;
},
function(){
const pull_to_refresh_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [24, 28, 48],      // 1 outline
    [214, 224, 240],   // 2 outer gap backdrop
    [186, 200, 224],   // 3 gap shade
    [255, 255, 255],   // 4 screen white
    [232, 238, 248],   // 5 screen bevel shade
    [194, 206, 228],   // 6 card gray
    [122, 168, 232],   // 7 blue bar accent
    [32, 118, 234],    // 8 arrow vivid blue
    [106, 188, 255],   // 9 arrow highlight
    [20, 74, 176],     // 10 arrow deep shade
    [60, 70, 98],      // 11 dark bezel / handle
    [172, 186, 210],   // 12 outer shell rim (left/top)
    [118, 134, 164],   // 13 outer shell right wall (dark)
    [236, 242, 252],   // 14 top bevel highlight
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 41, CY = 65;
  // Upright 2:1 iso panel: w along +u (right-down), d along +v (left-down thickness), h upward
  // Front-facing wide screen is at v = d (front-left)! Actually wait: let's face front-right or front-left?
  // Facing front-left (screen along u, normal +v): wider left-facing screen bright, right edge wall dark!
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function rRect(x, y, w, h, r) {
    const dx = x < r ? r - x : x > w - r ? x - (w - r) : 0;
    const dy = y < r ? r - y : y > h - r ? y - (h - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }

  function drawSpinner(cu, ch, vPos, ang) {
    const rO = 7.4, rI = 4.0, span = Math.PI * 1.52;
    for (let dh = -9; dh <= 9; dh += 0.4) {
      for (let du = -9; du <= 9; du += 0.4) {
        const d = Math.hypot(du, dh);
        if (d < rI || d > rO) continue;
        // Angle in screen plane (dh upward -> flip sign for standard CW)
        let a = Math.atan2(-dh, du) - ang;
        while (a < 0) a += Math.PI * 2;
        while (a >= Math.PI * 2) a -= Math.PI * 2;
        if (a <= span) {
          let c = 8;
          if (d < rI + 1.1 && dh < 0) c = 10;
          else if (a > span * 0.62) c = 9;
          isoPx(cu + du, vPos + 0.8, ch + dh, c);
          isoPx(cu + du, vPos + 0.2, ch + dh, 10);
        }
      }
    }
    const tipA = ang + span;
    const tu = cu + Math.cos(tipA) * 5.7;
    const th = ch - Math.sin(tipA) * 5.7;
    const nu = -Math.sin(tipA), nh = -Math.cos(tipA);
    const ru = Math.cos(tipA), rh = -Math.sin(tipA);
    for (let sh = -5; sh <= 5; sh += 0.4) {
      for (let su = -5; su <= 5; su += 0.4) {
        const along = su * nu + sh * nh;
        const perp = su * ru + sh * rh;
        if (along >= -1.2 && along <= 3.8 && Math.abs(perp) <= (3.8 - along) * 0.95) {
          isoPx(tu + su, vPos + 0.9, th + sh, along > 1.8 ? 9 : perp > 1.2 ? 10 : 8);
          isoPx(tu + su, vPos + 0.3, th + sh, 10);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    let pull = 0, rot = 0;
    if (t < 10) {
      const k = t / 10;
      pull = Math.round(Math.sin(k * Math.PI * 0.5) * 16);
      rot = k * 0.6;
    } else if (t < 34) {
      pull = 16;
      rot = 0.6 + ((t - 10) / 24) * Math.PI * 2;
    } else if (t < 42) {
      const k = (t - 34) / 8;
      pull = Math.round(16 * (1 - k) - Math.sin(k * Math.PI) * 2);
      rot = 0.6 + Math.PI * 2;
    } else {
      pull = 0;
      rot = 0.6;
    }

    const u0 = -16, w = 32, hMax = 49, d = 8.5, r = 4.2;

    // 1. Thick 3D upright phone chassis (top brightest, right wall dark, front-left bezel light)
    for (let h = 0; h <= hMax; h += 0.42) {
      for (let u = 0; u <= w; u += 0.42) {
        if (!rRect(u, h, w, hMax, r)) continue;
        // Back inner gap face (recessed at v = d - 2.0)
        const inScreen = u >= 2.2 && u <= w - 2.2 && h >= 2.5 && h <= hMax - 2.5;
        if (inScreen) {
          isoPx(u0 + u, d - 1.8, h, h > hMax - 6 || u < 4 ? 3 : 2);
        } else {
          // Outer bezel frame rim on front (v = d)
          isoPx(u0 + u, d, h, h > hMax - 2.5 ? 14 : u > w - 3 ? 13 : 12);
        }
        // Top & right extruded thickness walls
        const outTop = !rRect(u, h + 0.45, w, hMax, r);
        const outRight = !rRect(u + 0.45, h, w, hMax, r);
        const outBot = !rRect(u, h - 0.45, w, hMax, r);
        const outLeft = !rRect(u - 0.45, h, w, hMax, r);
        if (outTop || outRight || outBot || outLeft) {
          for (let v = 0; v <= d; v += 0.42) {
            let c = 13;
            if (outTop && !outRight) c = v > d - 2 ? 14 : 4;
            else if (outRight) c = v < 2.2 ? 11 : 13;
            else if (outLeft) c = 12;
            isoPx(u0 + u, v, h, c);
          }
        }
      }
    }

    // Inner recessed bevel wall inside top gap
    for (let u = 2.2; u <= w - 2.2; u += 0.45) {
      for (let v = d - 1.8; v <= d; v += 0.45) {
        isoPx(u0 + u, v, hMax - 2.5, 13);
      }
    }
    for (let h = 2.5; h <= hMax - 2.5; h += 0.45) {
      for (let v = d - 1.8; v <= d; v += 0.45) {
        isoPx(u0 + 2.2, v, h, 3);
      }
    }

    // 2. Blue circular spinning refresh arrow appearing inside upper gap
    if (pull > 4) {
      const spinH = hMax - 4 - Math.min(9, pull * 0.55);
      drawSpinner(u0 + w * 0.5, spinH, d - 1.4, rot);
    }

    // 3. Pulled-down raised white screen sheet sliding cleanly inside frame
    const pClamped = Math.max(0, pull);
    const sH = (hMax - 3) - pClamped;
    if (sH > 7) {
      const su0 = u0 + 2.3, sw = w - 4.6, sh0 = 2.4;
      for (let h = sh0; h <= sh0 + sH; h += 0.42) {
        for (let u = 0; u <= sw; u += 0.42) {
          if (!rRect(u, h - sh0, sw, sH, 2.2)) continue;
          let c = 4;
          if (h > sh0 + sH - 0.9) c = 1;
          else if (u > sw - 1.6 || h < sh0 + 1.5) c = 5;
          isoPx(su0 + u, d + 0.15, h, c);
        }
      }
      // Subtle top edge lip of pulled sheet
      for (let u = 1.5; u <= sw - 1.5; u += 0.45) {
        isoPx(su0 + u, d - 0.8, sh0 + sH, 14);
        isoPx(su0 + u, d - 0.3, sh0 + sH, 4);
      }

      // Drag pill handle near top of sheet
      for (let u = sw * 0.5 - 5; u <= sw * 0.5 + 5; u += 0.45) {
        isoPx(su0 + u, d + 0.4, sh0 + sH - 3.6, 6);
        isoPx(su0 + u, d + 0.4, sh0 + sH - 4.6, 11);
      }

      // 3 abstract card rows (no text)
      for (let row = 0; row < 3; row++) {
        const cardTop = sh0 + sH - 8.5 - row * 11.2;
        if (cardTop - 7.5 < sh0 + 1) continue;
        for (let lh = 0; lh <= 8; lh += 0.45) {
          for (let lu = 2.2; lu <= sw - 2.2; lu += 0.45) {
            isoPx(su0 + lu, d + 0.35, cardTop - lh, lh > 6.8 ? 6 : 5);
          }
        }
        // Thumbnail square + crisp blue bars
        for (let lh = 1.8; lh <= 6.2; lh += 0.45) {
          for (let lu = 4.0; lu <= 8.4; lu += 0.45) {
            isoPx(su0 + lu, d + 0.6, cardTop - lh, row === 0 ? 8 : 7);
          }
        }
        for (let lu = 10.6; lu <= sw - 4.8; lu += 0.45) {
          isoPx(su0 + lu, d + 0.6, cardTop - 2.6, 7);
          isoPx(su0 + lu, d + 0.6, cardTop - 3.4, 7);
        }
        for (let lu = 10.6; lu <= sw - 8.2; lu += 0.45) {
          isoPx(su0 + lu, d + 0.6, cardTop - 5.2, 6);
          isoPx(su0 + lu, d + 0.6, cardTop - 5.9, 6);
        }
      }
    }

    // Small crisp top speaker dot
    for (let u = w * 0.5 - 3; u <= w * 0.5 + 3; u += 0.45) {
      isoPx(u0 + u, d + 0.15, hMax - 1.2, 11);
    }

    flush();
    return canvas;
  };
})();
return pull_to_refresh_iso;
},
function(){
const infinite_scroll_iso = (() => {
  const S = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [26, 32, 54],      // 1 outline
    [238, 244, 252],   // 2 pale frame bg (front-left)
    [210, 222, 240],   // 3 frame inner shade
    [176, 194, 222],   // 4 frame bevel / dot off
    [98, 178, 248],    // 5 card blue main
    [156, 214, 255],   // 6 card top highlight
    [52, 128, 216],    // 7 card bottom/right shade
    [244, 250, 255],   // 8 card white / top bevel highlight
    [32, 108, 212],    // 9 dot bright blue
    [118, 206, 255],   // 10 dot sparkle
    [142, 162, 194],   // 11 scrollbar track / side wall
    [112, 132, 164],   // 12 deep side thickness wall
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 41, CY = 65;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function rRect(x, y, w, h, r) {
    const dx = x < r ? r - x : x > w - r ? x - (w - r) : 0;
    const dy = y < r ? r - y : y > h - r ? y - (h - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const u0 = -16, w = 33, hMax = 49, d = 8.5, r = 4.2;
    const vu0 = u0 + 3.2, vw = w - 8.2, vh0 = 9.0, vh1 = 43.0;
    const stride = 14.5;

    // 1. Thick 3D upright pale tablet frame
    for (let h = 0; h <= hMax; h += 0.42) {
      for (let u = 0; u <= w; u += 0.42) {
        if (!rRect(u, h, w, hMax, r)) continue;
        const inView = u >= 3.2 && u <= w - 5.0 && h >= vh0 && h <= vh1;
        if (inView) {
          isoPx(u0 + u, d - 1.5, h, (u < 4.5 || h > vh1 - 1.4) ? 4 : 3);
        } else {
          let c = 2;
          if (h > hMax - 2.2 || u < 2.2) c = 8;
          else if (h < 2.2 || u > w - 2.2) c = 4;
          isoPx(u0 + u, d, h, c);
        }
        const outTop = !rRect(u, h + 0.45, w, hMax, r);
        const outRight = !rRect(u + 0.45, h, w, hMax, r);
        const outBot = !rRect(u, h - 0.45, w, hMax, r);
        const outLeft = !rRect(u - 0.45, h, w, hMax, r);
        if (outTop || outRight || outBot || outLeft) {
          for (let v = 0; v <= d; v += 0.42) {
            let c = 11;
            if (outTop && !outRight) c = v > d - 2.5 ? 8 : 2;
            else if (outRight) c = v < 2.5 ? 12 : 11;
            else if (outLeft) c = 4;
            isoPx(u0 + u, v, h, c);
          }
        }
      }
    }

    // Inner bevel edges around viewport clip area
    for (let u = 3.2; u <= w - 5.0; u += 0.45) {
      for (let v = d - 1.5; v <= d; v += 0.45) isoPx(u0 + u, v, vh1, 11);
    }
    for (let h = vh0; h <= vh1; h += 0.45) {
      for (let v = d - 1.5; v <= d; v += 0.45) isoPx(u0 + 3.2, v, h, 4);
    }

    // 2. Seamless scrolling raised 3D blue cards moving upward
    const offset = (t * stride) / N;
    const cw = vw - 2.8, ch = 10.6;
    for (let k = -1; k < 4; k++) {
      const cardBot = vh0 + k * stride + offset - 3.5;
      for (let lh = 0; lh <= ch; lh += 0.42) {
        const h = cardBot + lh;
        if (h < vh0 || h > vh1) continue;
        for (let lu = 0; lu <= cw; lu += 0.42) {
          if (!rRect(lu, lh, cw, ch, 1.8)) continue;
          let c = 5;
          if (lh > ch - 1.8) c = 6;
          else if (lh < 1.8 || lu > cw - 1.6) c = 7;
          isoPx(vu0 + 1.4 + lu, d + 0.25, h, c);
          // Raised tiny 3D top/right rim on card
          if (lh > ch - 0.5) {
            isoPx(vu0 + 1.4 + lu, d - 0.7, h, 6);
            isoPx(vu0 + 1.4 + lu, d - 0.2, h, 6);
          }
          if (lu > cw - 0.5) {
            isoPx(vu0 + 1.4 + lu, d - 0.6, h, 7);
            isoPx(vu0 + 1.4 + lu, d - 0.1, h, 7);
          }
        }
      }
      // White thumbnail block + 2 abstract bars inside card
      for (let lh = 2.6; lh <= 7.8; lh += 0.42) {
        const h = cardBot + lh;
        if (h < vh0 || h > vh1) continue;
        for (let lu = 2.4; lu <= 7.6; lu += 0.42) {
          isoPx(vu0 + 1.4 + lu, d + 0.5, h, lh < 4.0 ? 6 : 8);
        }
      }
      const hBar1 = cardBot + 6.4, hBar2 = cardBot + 3.6;
      if (hBar1 >= vh0 && hBar1 <= vh1) {
        for (let lu = 9.8; lu <= cw - 2.4; lu += 0.42) {
          isoPx(vu0 + 1.4 + lu, d + 0.5, hBar1, 8);
          if (hBar1 + 0.7 <= vh1) isoPx(vu0 + 1.4 + lu, d + 0.5, hBar1 + 0.7, 8);
        }
      }
      if (hBar2 >= vh0 && hBar2 <= vh1) {
        for (let lu = 9.8; lu <= cw - 5.4; lu += 0.42) {
          isoPx(vu0 + 1.4 + lu, d + 0.5, hBar2, 6);
          if (hBar2 + 0.7 <= vh1) isoPx(vu0 + 1.4 + lu, d + 0.5, hBar2 + 0.7, 6);
        }
      }
    }

    // 3. Scrollbar rail & moving raised thumb on right side of front face
    const railU = u0 + w - 2.8;
    for (let h = vh0; h <= vh1; h += 0.45) {
      isoPx(railU, d + 0.1, h, 4);
      isoPx(railU + 0.7, d + 0.1, h, 4);
    }
    const thumbBot = vh1 - 8 - (t / N) * (vh1 - vh0 - 8);
    for (let h = thumbBot; h <= thumbBot + 7.5; h += 0.45) {
      isoPx(railU, d + 0.45, h, 7);
      isoPx(railU + 0.7, d + 0.45, h, 9);
    }

    // 4. Three bottom pagination dots twinkling sequentially
    const active = Math.floor(t / (N / 3)) % 3;
    const dotUs = [u0 + 9.5, u0 + 16.5, u0 + 23.5];
    for (let i = 0; i < 3; i++) {
      const on = i === active;
      const rad = on ? 2.1 : 1.4;
      for (let dh = -rad; dh <= rad; dh += 0.4) {
        for (let du = -rad; du <= rad; du += 0.4) {
          if (du * du + dh * dh <= rad * rad) {
            isoPx(dotUs[i] + du, d + (on ? 0.65 : 0.25), 4.6 + dh, on ? (du < 0 && dh > 0 ? 10 : 9) : 4);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return infinite_scroll_iso;
},
function(){
const range_slider_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [24, 30, 52],      // 1 outline
    [164, 174, 194],   // 2 track shade (left wall)
    [198, 206, 222],   // 3 track mid top
    [232, 238, 248],   // 4 track highlight
    [22, 86, 204],     // 5 blue band deep (right/bottom)
    [42, 138, 248],    // 6 blue band main
    [122, 204, 255],   // 7 blue band glossy top
    [255, 255, 255],   // 8 knob pure white top
    [214, 224, 240],   // 9 knob left wall
    [152, 168, 198],   // 10 knob right shaded wall
    [214, 242, 255],   // 11 glint sparkle
    [130, 142, 168],   // 12 track deep right wall
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 43;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function drawKnob(cu, lit) {
    const R = 9.5;
    const hBot = -1.5, hTop = 8.0;
    // Cylinder curved side
    for (let a = 0; a < Math.PI * 2; a += 0.03) {
      const du = Math.cos(a) * R;
      const dv = Math.sin(a) * R;
      const sx = du - dv;
      for (let h = hBot; h <= hTop; h += 0.42) {
        let c = sx > 2.5 ? 10 : sx < -4 ? 8 : 9;
        if (h < hBot + 1.6) c = sx > 0 ? 12 : 10;
        isoPx(cu + du, dv, h, c);
      }
    }
    // White top disk
    for (let dv = -R; dv <= R; dv += 0.42) {
      for (let du = -R; du <= R; du += 0.42) {
        const d = Math.hypot(du, dv) / R;
        if (d > 1.0) continue;
        let c = 8;
        if (d > 0.86 && du + dv > 2) c = 9;
        isoPx(cu + du, dv, hTop, c);
      }
    }
    // Raised vivid blue center button cap
    const rB = 4.2, hCap = hTop + 2.4;
    for (let a = 0; a < Math.PI * 2; a += 0.05) {
      const du = Math.cos(a) * rB, dv = Math.sin(a) * rB;
      for (let h = hTop; h <= hCap; h += 0.42) {
        isoPx(cu + du, dv, h, du - dv > 1 ? 5 : 6);
      }
    }
    for (let dv = -rB; dv <= rB; dv += 0.42) {
      for (let du = -rB; du <= rB; du += 0.42) {
        if (du * du + dv * dv <= rB * rB) {
          isoPx(cu + du, dv, hCap, du < -0.5 && dv < -0.5 ? (lit ? 11 : 7) : 6);
        }
      }
    }
    // Crisp specular pixel on white shoulder
    isoPx(cu - 5.2, -3.5, hTop + 0.2, 11);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const ph = (t / N) * Math.PI * 2;
    const squeeze = Math.sin(ph) * 0.5 + 0.5;
    const lu = -18 + squeeze * 8.5;
    const ru = 18 - squeeze * 8.5;
    const lit = squeeze > 0.72;
    const gleamU = lu + ((t * 2) % Math.max(1, ru - lu));

    // Thick 3D pill track stretching along u axis (-28 .. +28)
    const uMin = -28, uMax = 28, hw = 5.4, hBot = -2.0, hTop = 3.6;
    for (let u = uMin; u <= uMax; u += 0.42) {
      const capDist = u < uMin + hw ? (uMin + hw) - u : u > uMax - hw ? u - (uMax - hw) : 0;
      const vSpan = Math.sqrt(Math.max(0, hw * hw - capDist * capDist));
      if (vSpan <= 0.1) continue;
      const active = u >= lu && u <= ru;
      const isGleam = active && Math.abs(u - gleamU) < 1.8;

      // Top face
      for (let v = -vSpan; v <= vSpan; v += 0.42) {
        let c = v < -1.5 ? 4 : v > 2.2 ? 2 : 3;
        if (active) {
          c = isGleam ? 11 : v < -1.5 ? 7 : v > 2.5 ? 5 : (lit ? 7 : 6);
        }
        isoPx(u, v, hTop, c);
      }
      // Front-left wall (+v)
      for (let h = hBot; h < hTop; h += 0.42) {
        isoPx(u, vSpan, h, active ? (h < 0 ? 5 : 6) : (h < 0 ? 12 : 2));
      }
      // Right rounded end cap
      if (u > uMax - hw) {
        for (let h = hBot; h < hTop; h += 0.42) {
          isoPx(u, vSpan * 0.4, h, 12);
          if (vSpan < 2.2) isoPx(u, 0, h, 12);
        }
      }
    }
    // Solid right tip face closure
    for (let v = -hw; v <= hw; v += 0.42) {
      const du = Math.sqrt(Math.max(0, hw * hw - v * v));
      for (let h = hBot; h <= hTop; h += 0.42) {
        isoPx(uMax - hw + du, v, h, 12);
      }
    }

    // Active blue band slightly raised (+1.2 in h) for tactile 3D pop
    for (let u = lu; u <= ru; u += 0.42) {
      const isGleam = Math.abs(u - gleamU) < 1.8;
      for (let v = -hw + 0.6; v <= hw - 0.6; v += 0.42) {
        isoPx(u, v, hTop + 1.2, isGleam ? 11 : v < -1.2 ? 7 : lit ? 7 : 6);
      }
      isoPx(u, hw - 0.6, hTop + 0.5, 5);
    }

    // Two chunky 3D white round slider knobs
    drawKnob(lu, lit);
    drawKnob(ru, lit);

    flush();
    return canvas;
  };
})();
return range_slider_iso;
},
function(){
const date_range_picker_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [28, 24, 42],      // 1 outline
    [255, 255, 255],   // 2 white body top
    [226, 234, 246],   // 3 card bevel / gray day
    [186, 198, 218],   // 4 left paper stack wall
    [224, 52, 62],     // 5 red header main top
    [255, 112, 116],   // 6 red header highlight
    [156, 24, 38],     // 7 red header dark wall
    [192, 206, 224],   // 8 metal ring mid
    [244, 248, 255],   // 9 metal ring hi
    [42, 136, 248],    // 10 blue range band top
    [118, 204, 255],   // 11 blue range hi
    [22, 82, 196],     // 12 blue range deep wall
    [214, 244, 255],   // 13 bright glint
    [144, 158, 184],   // 14 right paper stack wall (dark)
    [188, 34, 46],     // 15 red header left wall
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 44;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function rIn(x, y, w, d, r) {
    const dx = x < r ? r - x : x > w - r ? x - (w - r) : 0;
    const dy = y < r ? r - y : y > d - r ? y - (d - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }

  function drawSlab(u0, v0, h0, w, d, ht, r, fn) {
    const step = 0.42;
    for (let lv = 0; lv <= d; lv += step) {
      for (let lu = 0; lu <= w; lu += step) {
        if (!rIn(lu, lv, w, d, r)) continue;
        isoPx(u0 + lu, v0 + lv, h0 + ht, fn("top", lu, lv, ht));
        const fv = !rIn(lu, lv + step, w, d, r);
        const fu = !rIn(lu + step, lv, w, d, r);
        if (fv || fu) {
          for (let lh = 0; lh < ht; lh += 0.45) {
            const face = fu && (!fv || lu > w - r * 0.9) ? "right" : "left";
            isoPx(u0 + lu, v0 + lv, h0 + lh, fn(face, lu, lv, lh));
          }
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const u0 = -20, v0 = -16.5, w = 40, d = 33, hTop = 8.5;

    // Thick 3D isometric calendar page block (stacked sheet stripes on walls)
    drawSlab(u0, v0, 0, w, d, hTop, 3.6, (face, lu, lv, lh) => {
      if (face === "top") {
        if (lv < 9.2) {
          if (lv < 1.9 || lu < 1.9) return 6;
          if (lv > 8.4) return 7;
          return 5;
        }
        if (lu < 1.4) return 2;
        if (lu > w - 1.8 || lv > d - 1.8) return 3;
        return 2;
      }
      if (face === "left") {
        if (lv < 9.2) return lh > hTop - 1.8 ? 6 : 15;
        return (Math.round(lh) % 3 === 0) ? 3 : 4;
      }
      if (lv < 9.2) return 7;
      return (Math.round(lh) % 3 === 0) ? 4 : 14;
    });

    // Dark divider crease between red header & white sheet top
    for (let lu = 0.5; lu <= w - 0.5; lu += 0.42) {
      isoPx(u0 + lu, v0 + 9.3, hTop + 0.25, 1);
    }

    // Two 3D metallic spiral rings arching upward along the back-top edge
    for (const ru of [u0 + 10, u0 + 30]) {
      for (let a = 0; a <= Math.PI; a += 0.06) {
        const rv = v0 + 1.2 - Math.cos(a) * 3.8;
        const rh = hTop + Math.sin(a) * 5.6;
        for (let du = -1.4; du <= 1.4; du += 0.42) {
          isoPx(ru + du, rv, rh, du < 0 && a > 0.6 ? 9 : 8);
          isoPx(ru + du, rv + 0.8, rh, a > 1.8 ? 8 : 14);
        }
      }
      for (let du = -1.5; du <= 1.5; du += 0.45) {
        isoPx(ru + du, v0 + 4.8, hTop + 0.25, 7);
        isoPx(ru + du, v0 + 5.4, hTop + 0.25, 7);
      }
    }

    let prog = 0;
    if (t < 18) prog = t / 18;
    else if (t < 30) prog = 1;
    else if (t < 42) prog = 1 - (t - 30) / 12;

    const cw = 6.9, cd = 5.1, gx = 1.9, gy = 2.0;
    const gu0 = u0 + 3.4, gv0 = v0 + 12.0;

    // Raised little gray day tiles (4 cols x 3 rows, no numbers)
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const tu = gu0 + c * (cw + gx);
        const tv = gv0 + r * (cd + gy);
        drawSlab(tu, tv, hTop, cw, cd, 1.3, 1.0, (face, lu, lv) => {
          if (face === "top") return (lu < 1.2 || lv < 1.2) ? 2 : 3;
          return face === "left" ? 4 : 14;
        });
      }
    }

    // Raised glossy blue range connecting strip sweeping across middle row (cols 0..2)
    const maxLen = cw * 3 + gx * 2;
    const curLen = cw + prog * (maxLen - cw);
    const bu0 = gu0 - 0.3, bv0 = gv0 + (cd + gy) - 0.5;
    drawSlab(bu0, bv0, hTop + 0.2, curLen + 0.6, cd + 1.0, 2.2, 1.4, (face, lu, lv) => {
      if (face === "top") {
        if (lv < 1.2) return 11;
        // Travelling bright gleam when fully held
        if (t >= 18 && t < 30) {
          const shineU = ((t - 18) * 3.0) % Math.max(1, curLen);
          if (Math.abs(lu - shineU) < 2.0) return 13;
        }
        return lv > cd - 0.6 ? 12 : 10;
      }
      return face === "left" ? 10 : 12;
    });

    // Bright end-cap dot accents on selected cells inside band
    for (let c = 0; c < 3; c++) {
      const cu = gu0 + c * (cw + gx) + cw * 0.5;
      if (cu - gu0 < curLen - 1.5) {
        for (let du = -1.8; du <= 1.8; du += 0.45) {
          for (let dv = -1.3; dv <= 1.3; dv += 0.45) {
            isoPx(cu + du, bv0 + (cd + 1.0) * 0.5 + dv, hTop + 2.6, dv < 0 ? 13 : 11);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return date_range_picker_iso;
},
function(){
const responsive_view_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 26, 44],      // 1 outline
    [76, 86, 114],     // 2 chassis dark (right wall)
    [116, 128, 158],   // 3 chassis mid (left face)
    [164, 178, 208],   // 4 chassis light bevel / top
    [32, 42, 68],      // 5 screen deep navy
    [234, 242, 252],   // 6 screen pale surface
    [78, 164, 244],    // 7 band normal blue
    [138, 214, 255],   // 8 band active lit cyan
    [224, 248, 255],   // 9 band peak flash white-cyan
    [42, 112, 204],    // 10 band shade
    [194, 208, 232],   // 11 secondary UI bar
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 41, CY = 56;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function rRect(x, y, w, h, r) {
    const dx = x < r ? r - x : x > w - r ? x - (w - r) : 0;
    const dy = y < r ? r - y : y > h - r ? y - (h - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }

  function bandColor(idx, activeIdx, glow) {
    if (idx === activeIdx) return glow ? 9 : 8;
    return 7;
  }

  function drawBox(u0, v0, h0, w, d, ht, fn) {
    const st = 0.45;
    for (let u = 0; u <= w; u += st) {
      for (let v = 0; v <= d; v += st) {
        isoPx(u0 + u, v0 + v, h0 + ht, fn("top", u, v, ht));
      }
      for (let h = 0; h <= ht; h += st) {
        isoPx(u0 + u, v0 + d, h0 + h, fn("left", u, d, h));
      }
    }
    for (let v = 0; v <= d; v += st) {
      for (let h = 0; h <= ht; h += st) {
        isoPx(u0 + w, v0 + v, h0 + h, fn("right", w, v, h));
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const step = Math.floor(t / 12);
    const active = step < 3 ? step : -1;
    const peak = (t % 12) >= 2 && (t % 12) <= 6;
    const c0 = bandColor(0, active, peak);
    const c1 = bandColor(1, active, peak);
    const c2 = bandColor(2, active, peak);

    // 1. Desktop PC Monitor stand base & neck (back-left)
    drawBox(-15, -12, 0, 19, 14, 2.6, (face, lu, lv) => {
      if (face === "top") return lu < 2.6 || lv < 2.6 ? 4 : 3;
      return face === "left" ? 3 : 2;
    });
    drawBox(-9, -8.5, 2.6, 7, 5, 7.2, (face) => face === "top" ? 4 : face === "left" ? 3 : 2);

    // 2. Wide PC Monitor frame (upright, facing front-left along +v)
    const mu = -23, mv = -8.5, mh0 = 9.5, mw = 34, md = 5.0, mh = 26;
    for (let h = 0; h <= mh; h += 0.42) {
      for (let u = 0; u <= mw; u += 0.42) {
        if (!rRect(u, h, mw, mh, 2.4)) continue;
        const inScr = u >= 2.4 && u <= mw - 2.4 && h >= 4.2 && h <= mh - 2.4;
        if (inScr) {
          isoPx(mu + u, mv + md, mh0 + h, (h > mh - 3.3 || u < 3.4) ? 11 : 6);
        } else {
          isoPx(mu + u, mv + md, mh0 + h, h > mh - 1.8 ? 4 : u > mw - 2.2 ? 2 : 3);
        }
        const outTop = !rRect(u, h + 0.45, mw, mh, 2.4);
        const outRight = !rRect(u + 0.45, h, mw, mh, 2.4);
        const outBot = !rRect(u, h - 0.45, mw, mh, 2.4);
        const outLeft = !rRect(u - 0.45, h, mw, mh, 2.4);
        if (outTop || outRight || outBot || outLeft) {
          for (let v = 0; v <= md; v += 0.45) {
            isoPx(mu + u, mv + v, mh0 + h, outTop && !outRight ? 4 : outRight ? 2 : outLeft ? 3 : 5);
          }
        }
      }
    }
    isoPx(mu + mw * 0.5, mv + md + 0.25, mh0 + 2.0, active >= 0 ? 8 : 4);

    // 3 synced bands on PC monitor
    for (let u = 4.2; u <= mw - 4.2; u += 0.42) {
      for (let h = mh - 7.4; h <= mh - 4.0; h += 0.42) {
        isoPx(mu + u, mv + md + 0.25, mh0 + h, h < mh - 6.7 && active !== 0 ? 10 : c0);
      }
      for (let h = mh - 14.8; h <= mh - 9.2; h += 0.42) {
        if (u <= 20.5) isoPx(mu + u, mv + md + 0.25, mh0 + h, h < mh - 14.1 && active !== 1 ? 10 : c1);
        else if (u >= 22.8) isoPx(mu + u, mv + md + 0.25, mh0 + h, h < mh - 14.1 && active !== 1 ? 10 : (active === 1 ? c1 : 11));
      }
      for (let h = mh - 19.8; h <= mh - 16.8; h += 0.42) {
        isoPx(mu + u, mv + md + 0.25, mh0 + h, h < mh - 19.1 && active !== 2 ? 10 : c2);
      }
    }

    // 3. Smartphone standing in front-right overlapping cleanly
    const pu = 6, pv = 5.5, ph0 = 1, pw = 17, pd = 4.2, ph = 28;
    for (let h = 0; h <= ph; h += 0.42) {
      for (let u = 0; u <= pw; u += 0.42) {
        if (!rRect(u, h, pw, ph, 2.6)) continue;
        const inScr = u >= 1.8 && u <= pw - 1.8 && h >= 3.6 && h <= ph - 3.0;
        if (inScr) {
          isoPx(pu + u, pv + pd, ph0 + h, 6);
        } else {
          isoPx(pu + u, pv + pd, ph0 + h, h > ph - 1.8 || u < 1.6 ? 4 : 2);
        }
        const outTop = !rRect(u, h + 0.45, pw, ph, 2.6);
        const outRight = !rRect(u + 0.45, h, pw, ph, 2.6);
        const outBot = !rRect(u, h - 0.45, pw, ph, 2.6);
        const outLeft = !rRect(u - 0.45, h, pw, ph, 2.6);
        if (outTop || outRight || outBot || outLeft) {
          for (let v = 0; v <= pd; v += 0.45) {
            isoPx(pu + u, pv + v, ph0 + h, outTop && !outRight ? 4 : outRight ? 5 : 3);
          }
        }
      }
    }
    for (let u = 6.2; u <= 10.8; u += 0.42) isoPx(pu + u, pv + pd + 0.25, ph0 + ph - 1.5, 5);
    for (let u = 5.4; u <= 11.6; u += 0.42) isoPx(pu + u, pv + pd + 0.25, ph0 + 1.8, 4);

    for (let u = 3.0; u <= pw - 3.0; u += 0.42) {
      for (let h = ph - 7.8; h <= ph - 4.4; h += 0.42) {
        isoPx(pu + u, pv + pd + 0.25, ph0 + h, h < ph - 7.1 && active !== 0 ? 10 : c0);
      }
      for (let h = ph - 16.0; h <= ph - 9.8; h += 0.42) {
        isoPx(pu + u, pv + pd + 0.25, ph0 + h, h < ph - 15.3 && active !== 1 ? 10 : c1);
      }
      for (let h = ph - 22.0; h <= ph - 18.0; h += 0.42) {
        isoPx(pu + u, pv + pd + 0.25, ph0 + h, h < ph - 21.3 && active !== 2 ? 10 : c2);
      }
    }

    if (active >= 0 && peak) {
      const mH = mh - [4.8, 10.2, 17.6][active];
      const pH = ph - [5.2, 10.6, 18.8][active];
      isoPx(mu + 5.2, mv + md + 0.45, mh0 + mH, 6);
      isoPx(pu + 4.0, pv + pd + 0.45, ph0 + pH, 6);
    }

    flush();
    return canvas;
  };
})();
return responsive_view_iso;
},
function(){
const radar_chart_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [32, 40, 62],      // 1 outline
    [232, 238, 248],   // 2 inner pale bg top
    [176, 188, 208],   // 3 spiderweb grid line
    [136, 152, 180],   // 4 outer pentagon wall mid
    [82, 178, 246],    // 5 blue fill A
    [142, 212, 255],   // 6 blue fill B (dither)
    [28, 114, 224],    // 7 data polygon border vivid blue
    [214, 244, 255],   // 8 vertex white-cyan glint
    [116, 198, 252],   // 9 data highlight band
    [24, 78, 176],     // 10 node deep rim / right wall
    [104, 120, 148],   // 11 base right shadow wall
    [198, 210, 228],   // 12 base left mid wall
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const baseGrid = new Uint8Array(S * S);
  const baseZ = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const isWeb = new Uint8Array(S * S);

  const CX = 40, CY = 44, R = 22.5, hBase = 6.0;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function inPoly(u, v, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const intersect = ((yi > v) !== (yj > v)) && (u < (xj - xi) * (v - yi) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pentPts(rs) {
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI * 0.75 + (i * Math.PI * 2) / 5;
      pts.push([Math.cos(a) * rs[i], Math.sin(a) * rs[i]]);
    }
    return pts;
  }

  function drawLineIso(p0, p1, h, c, markWeb) {
    const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const st = Math.max(1, Math.ceil(len * 2.2));
    for (let i = 0; i <= st; i++) {
      const q = i / st;
      const u = p0[0] + (p1[0] - p0[0]) * q;
      const v = p0[1] + (p1[1] - p0[1]) * q;
      isoPx(u, v, h, c);
      if (markWeb) {
        const xi = Math.round(CX + u - v);
        const yi = Math.round(CY + (u + v) * 0.5 - h);
        if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) isWeb[yi * S + xi] = 1;
      }
    }
  }

  // Precompute static pentagonal plate + spiderweb lines once at init
  zbuf.fill(-1e9);
  const outer = pentPts([R, R, R, R, R]);
  for (let v = -R - 1; v <= R + 1; v += 0.55) {
    for (let u = -R - 1; u <= R + 1; u += 0.55) {
      if (inPoly(u, v, outer)) isoPx(u, v, hBase, 2);
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = outer[i], b = outer[(i + 1) % 5];
    const mu = (a[0] + b[0]) * 0.5, mv = (a[1] + b[1]) * 0.5;
    const wallC = (mu - mv) > 0 ? 11 : (mu + mv) > 0 ? 12 : 4;
    const st = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2.2);
    for (let s = 0; s <= st; s++) {
      const q = s / st;
      const u = a[0] + (b[0] - a[0]) * q, v = a[1] + (b[1] - a[1]) * q;
      for (let h = 0; h < hBase; h += 0.55) isoPx(u, v, h, wallC);
    }
  }
  for (const frac of [0.35, 0.68, 1.0]) {
    const rp = pentPts([R * frac, R * frac, R * frac, R * frac, R * frac]);
    for (let i = 0; i < 5; i++) drawLineIso(rp[i], rp[(i + 1) % 5], hBase + 0.15, frac === 1.0 ? 4 : 3, frac < 1.0);
  }
  for (let i = 0; i < 5; i++) drawLineIso([0, 0], outer[i], hBase + 0.15, 3, true);
  baseGrid.set(grid);
  baseZ.set(zbuf);

  const rings = [0.35, 0.68].map(f => pentPts([R * f, R * f, R * f, R * f, R * f]));
  const baseR = [0.58, 0.52, 0.44, 0.62, 0.48];
  const peakR = [0.88, 0.78, 0.68, 0.84, 0.74];

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const swell = Math.sin((t / N) * Math.PI * 2) * 0.5 + 0.5;
    grid.set(baseGrid);
    zbuf.set(baseZ);

    const dp = pentPts(baseR.map((b, i) => (b + (peakR[i] - b) * swell) * R));
    const hData = hBase + 3.0;

    // Extruded blue walls
    for (let i = 0; i < 5; i++) {
      const a = dp[i], b = dp[(i + 1) % 5];
      const mu = (a[0] + b[0]) * 0.5, mv = (a[1] + b[1]) * 0.5;
      const wallC = (mu - mv) > 0 ? 10 : 7;
      const st = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2.0);
      for (let s = 0; s <= st; s++) {
        const q = s / st;
        const u = a[0] + (b[0] - a[0]) * q, v = a[1] + (b[1] - a[1]) * q;
        for (let h = hBase + 0.2; h < hData; h += 0.55) isoPx(u, v, h, wallC);
      }
    }

    // Dithered top data face (cheap lookup against precomputed grid mask!)
    for (let v = -R; v <= R; v += 0.6) {
      for (let u = -R; u <= R; u += 0.6) {
        if (!inPoly(u, v, dp)) continue;
        const xi = Math.round(CX + u - v);
        const yi = Math.round(CY + (u + v) * 0.5 - hData);
        if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) continue;
        const ix = xi + yi;
        let c = (ix & 1) === 0 ? 5 : 6;
        if (swell > 0.65 && (ix & 3) === 0) c = 8;
        isoPx(u, v, hData, c);
      }
    }
    // Crisp dark-blue translucent ghost web rings projected onto top face
    for (const rg of rings) {
      for (let i = 0; i < 5; i++) {
        const a = rg[i], b = rg[(i + 1) % 5];
        const st = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.8);
        for (let s = 0; s <= st; s++) {
          const q = s / st;
          const u = a[0] + (b[0] - a[0]) * q, v = a[1] + (b[1] - a[1]) * q;
          if (inPoly(u, v, dp)) isoPx(u, v, hData + 0.12, 7);
        }
      }
    }
    for (let i = 0; i < 5; i++) {
      const a = dp[i];
      const st = Math.ceil(Math.hypot(a[0], a[1]) * 1.8);
      for (let s = 0; s <= st; s++) {
        const q = s / st;
        isoPx(a[0] * q, a[1] * q, hData + 0.12, 7);
      }
    }
    for (let i = 0; i < 5; i++) {
      drawLineIso(dp[i], dp[(i + 1) % 5], hData + 0.2, 7, false);
    }

    // Five bright 3D vertex pin spheres
    for (let i = 0; i < 5; i++) {
      const [vu, vv] = dp[i];
      for (let dh = -1.9; dh <= 1.9; dh += 0.55) {
        for (let du = -1.9; du <= 1.9; du += 0.55) {
          for (let dv = -1.9; dv <= 1.9; dv += 0.55) {
            const d2 = du * du + dv * dv + dh * dh;
            if (d2 <= 3.7 && d2 > 1.2) {
              isoPx(vu + du, vv + dv, hData + 1.2 + dh, dh > 0.5 && du < 0 ? 8 : du - dv > 0.5 ? 10 : 9);
            }
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return radar_chart_iso;
},
function(){
const sparkline_trend_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [12, 46, 36],      // 1 dark forest outline
    [14, 128, 86],     // 2 emerald deep right wall
    [22, 188, 122],    // 3 emerald vivid front/left face
    [98, 238, 174],    // 4 mint bright top ridge
    [194, 255, 224],   // 5 pale mint glow
    [255, 255, 255],   // 6 pure white pulse / glint
    [10, 96, 66],      // 7 deep underside shadow
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  // Rising trend runs left-to-right along decreasing v (sy climbs up-right!) with thickness along u
  const nodes = [
    [0, 22, -4],
    [0, 12, 5],
    [0, 4, -2],
    [0, -6, 11],
    [0, -14, 7],
    [0, -23, 18],
  ];
  const pathPts = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i], b = nodes[i + 1];
    const len = Math.hypot(b[1] - a[1], b[2] - a[2]);
    const st = Math.max(1, Math.ceil(len * 3.0));
    for (let s = 0; s < st; s++) {
      const q = s / st;
      pathPts.push([0, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q]);
    }
  }
  pathPts.push(nodes[nodes.length - 1]);

  const CX = 40, CY = 46;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }
  function fpx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    fx[yi * S + xi] = c;
  }

  function drawSphere(cu, cv, ch, r, bright) {
    for (let dh = -r; dh <= r; dh += 0.45) {
      for (let dv = -r; dv <= r; dv += 0.45) {
        for (let du = -r; du <= r; du += 0.45) {
          const d2 = du * du + dv * dv + dh * dh;
          if (d2 > r * r) continue;
          let c = 3;
          if (bright && dh > 0.3 && du < 0.8) c = 6;
          else if (dh > r * 0.35) c = 4;
          else if (dh < -r * 0.35 || du - dv > r * 0.45) c = 2;
          isoPx(cu + du, cv + dv, ch + dh, c);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // 3D thick extruded emerald sparkline ribbon (solid watertight faces!)
    const hu = 3.8, hh = 2.6;
    for (let i = 0; i < pathPts.length; i++) {
      const [, v, h] = pathPts[i];
      // Bright mint top ridge
      for (let u = -hu; u <= hu; u += 0.42) {
        isoPx(u, v, h + hh, u < -1.0 ? 5 : 4);
        isoPx(u, v, h - hh, 7);
      }
      // Deep shaded right wall (+u) facing front-right!
      for (let dh = -hh; dh <= hh; dh += 0.42) {
        isoPx(hu, v, h + dh, dh > hh - 0.9 ? 4 : dh < -hh + 0.9 ? 7 : 2);
      }
      // Front-left bevel edge on descending segments
      if (i > 0 && h < pathPts[i - 1][2]) {
        for (let u = -hu; u <= hu; u += 0.45) {
          for (let dh = -hh; dh <= hh; dh += 0.45) {
            isoPx(u, v + 0.5, h + dh, 3);
          }
        }
      }
      // Ascending segments expose clean mid-emerald side face
      if (i > 0 && h > pathPts[i - 1][2]) {
        for (let u = -hu; u <= hu; u += 0.45) {
          for (let dh = -hh; dh <= hh; dh += 0.45) {
            isoPx(u, v + 0.5, h + dh, dh < -1.0 ? 2 : 3);
          }
        }
      }
    }

    // Start rounded cap sphere
    drawSphere(0, nodes[0][1], nodes[0][2], 3.8, false);

    // Tip node glowing sphere
    const end = nodes[nodes.length - 1];
    const isHit = t >= 31 && t <= 42;
    const tipR = isHit && (t % 4 < 2) ? 5.6 : 4.5;
    drawSphere(0, end[1], end[2], tipR, isHit);

    // Travelling white-mint light dot along top ridge
    if (t < 32) {
      const idx = Math.min(pathPts.length - 1, Math.floor((t / 31) * (pathPts.length - 1)));
      for (let k = 16; k >= 1; k--) {
        const ti = idx - k * 2;
        if (ti < 0) continue;
        const [, pv, ph] = pathPts[ti];
        const col = k < 6 ? 5 : 4;
        for (let u = -2.2; u <= 2.2; u += 0.5) isoPx(u, pv, ph + hh + 0.25, col);
      }
      const [, sv, sh] = pathPts[idx];
      drawSphere(0, sv, sh + 0.8, 3.0, true);
    }

    // Crisp 4-point sparkle burst at tip node
    if (isHit) {
      const ex = Math.round(CX - end[1]);
      const ey = Math.round(CY + end[1] * 0.5 - end[2]);
      const reach = t >= 33 && t <= 38 ? 8 : 5;
      for (let d = 6; d <= reach + 1; d++) {
        fpx(ex, ey - d, d === 6 ? 6 : 5);
        fpx(ex, ey + d, d === 6 ? 6 : 5);
        fpx(ex - d, ey, d === 6 ? 6 : 5);
        fpx(ex + d, ey, d === 6 ? 6 : 5);
      }
      fpx(ex - 6, ey - 6, 5);
      fpx(ex + 6, ey - 6, 5);
      fpx(ex - 6, ey + 6, 5);
      fpx(ex + 6, ey + 6, 5);
    }

    flush();
    return canvas;
  };
})();
return sparkline_trend_iso;
},
function(){
const changelog_spark_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [26, 32, 54],      // 1 outline
    [255, 255, 255],   // 2 white memo top / glint
    [224, 232, 246],   // 3 memo shade bevel / left wall
    [186, 198, 222],   // 4 memo stack edge / right wall
    [32, 112, 228],    // 5 blue bar main
    [106, 192, 255],   // 6 blue bar lit / star mid
    [20, 74, 174],     // 7 blue bar deep shade
    [66, 196, 255],    // 8 cyan star bright
    [194, 244, 255],   // 9 cyan glow highlight
    [146, 160, 188],   // 10 deeper right page edge
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 39, CY = 44;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }
  function fpx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    fx[yi * S + xi] = c;
  }

  function rIn(x, y, w, d, r) {
    const dx = x < r ? r - x : x > w - r ? x - (w - r) : 0;
    const dy = y < r ? r - y : y > d - r ? y - (d - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }

  function drawSlab(u0, v0, h0, w, d, ht, r, fn) {
    const step = 0.42;
    for (let lv = 0; lv <= d; lv += step) {
      for (let lu = 0; lu <= w; lu += step) {
        if (!rIn(lu, lv, w, d, r)) continue;
        isoPx(u0 + lu, v0 + lv, h0 + ht, fn("top", lu, lv, ht));
        const fv = !rIn(lu, lv + step, w, d, r);
        const fu = !rIn(lu + step, lv, w, d, r);
        if (fv || fu) {
          for (let lh = 0; lh < ht; lh += 0.45) {
            const face = fu && (!fv || lu > w - r * 0.9) ? "right" : "left";
            isoPx(u0 + lu, v0 + lv, h0 + lh, fn(face, lu, lv, lh));
          }
        }
      }
    }
  }

  function drawStar3D(cu, cv, ch, rad, bright) {
    for (let dh = -rad; dh <= rad; dh += 0.42) {
      for (let du = -rad; du <= rad; du += 0.42) {
        const adx = Math.abs(du), ady = Math.abs(dh);
        const inside = (adx <= 1.6 && ady <= rad) ||
                       (ady <= 1.6 && adx <= rad) ||
                       (adx + ady <= rad * 0.62);
        if (!inside) continue;
        const thick = Math.max(0.8, 2.2 * (1 - Math.hypot(du, dh) / (rad + 1)));
        for (let dv = -thick; dv <= thick; dv += 0.5) {
          let c = bright ? 9 : 8;
          if (adx <= 1.4 && ady <= 1.4) c = 2;
          else if (dv < 0) c = 6;
          else if (du > 0 && dh < 0 && !bright) c = 6;
          else if (du < 0 && dh > 0 && bright) c = 2;
          isoPx(cu + du, cv + dv, ch + dh, c);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    const u0 = -17, v0 = -18, w = 34, d = 37, hTop = 7.5;

    // 1. Thick stacked isometric memo pad (lower back sheet offset + main crisp top sheet)
    drawSlab(u0 + 2, v0 + 2, -2.2, w, d, 2.6, 3.2, (face) => face === "top" ? 3 : face === "left" ? 4 : 10);
    drawSlab(u0, v0, 0.4, w, d, hTop - 0.4, 3.2, (face, lu, lv, lh) => {
      if (face === "top") {
        if (lu < 1.3 || lv < 1.3) return 2;
        if (lu > w - 1.8 || lv > d - 1.8) return 3;
        return 2;
      }
      if (face === "left") return Math.round(lh) % 3 === 0 ? 4 : 3;
      return Math.round(lh) % 3 === 0 ? 10 : 4;
    });

    // Subtle header rule bar at top of memo sheet
    drawSlab(u0 + 4.5, v0 + 4.2, hTop, 14, 2.2, 0.7, 0.7, (face) => face === "top" ? 3 : 4);

    // 2. Three raised 3D blue horizontal bars lighting sequentially top -> bottom
    const starBright = t >= 2 && t <= 14;
    const starRad = starBright && (t >= 4 && t <= 10) ? 8.0 : 6.4;
    const barLens = [20, 17, 13.5];

    for (let i = 0; i < 3; i++) {
      const bv = v0 + 11.2 + i * 8.0;
      const startLit = 10 + i * 7;
      const lit = t >= startLit && t < startLit + 10;
      const peak = t >= startLit + 1 && t <= startLit + 5;

      // Bullet square dot
      drawSlab(u0 + 4.5, bv, hTop, 3.8, 3.8, 1.6, 0.9, (face) => {
        if (face === "top") return peak ? 2 : lit ? 9 : 6;
        return face === "left" ? (lit ? 8 : 5) : 7;
      });
      // Blue raised bar
      drawSlab(u0 + 10.0, bv, hTop, barLens[i] - 1.0, 3.8, 1.6, 1.0, (face, lu, lv) => {
        if (face === "top") {
          if (peak && lv < 1.9) return 2;
          if (lit) return peak ? 9 : 6;
          return lv < 1.1 ? 6 : 5;
        }
        return face === "left" ? (lit ? 8 : 5) : 7;
      });
    }

    // 3. Vivid cyan 4-point star floating cleanly above upper-right corner
    const su = u0 + w - 9.5, sv = v0 + 6.5, sh = hTop + 9.0;
    drawStar3D(su, sv, sh, starRad, starBright);

    if (starBright) {
      const sx = Math.round(CX + su - sv);
      const sy = Math.round(CY + (su + sv) * 0.5 - sh);
      fpx(sx - 8, sy - 7, 9);
      fpx(sx + 8, sy - 7, 9);
      fpx(sx + 8, sy + 6, 8);
      if (t >= 5 && t <= 11) {
        fpx(sx, sy - 10, 2);
        fpx(sx + 10, sy, 2);
      }
    }

    flush();
    return canvas;
  };
})();
return changelog_spark_iso;
}
]);
