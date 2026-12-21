window.pixelBatch("2951-16bit",[
function(){
const burette_16bit = (() => {
  // ビュレット　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 22, 46],      // 1: K outline
    [64, 80, 128],     // 2: glass deep blue-gray
    [114, 142, 192],   // 3: glass mid shade
    [168, 200, 236],   // 4: glass light blue
    [216, 238, 255],   // 5: glass pale highlight
    [255, 255, 255],   // 6: pure white spec
    [28, 60, 132],     // 7: liquid deep blue
    [40, 122, 224],    // 8: liquid mid blue
    [82, 198, 255],    // 9: liquid bright cyan
    [180, 244, 255],   // 10: meniscus highlight
    [20, 46, 108],     // 11: stopcock dark blue
    [34, 96, 204],     // 12: stopcock mid blue
    [68, 166, 248],    // 13: stopcock bright blue
    [144, 220, 255],   // 14: stopcock highlight
    [38, 42, 72],      // 15: graduation tick
    [98, 130, 184],    // 16: drop rim
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function rect(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) setPx(x, y, c);
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 36;
    const turn = pulse(t, 4, 12, 24, 34);
    const liqLevel = 22 + Math.round(turn * 2);

    // Flared top rim
    for (let x = cx - 9; x <= cx + 9; x++) {
      const edge = Math.abs(x - cx) >= 7;
      setPx(x, 6, edge ? 3 : (x < cx - 1 ? 6 : 4));
      setPx(x, 7, x < cx - 2 ? 5 : x > cx + 5 ? 2 : 3);
      setPx(x, 8, x === cx - 6 ? 6 : x > cx + 4 ? 2 : 4);
    }
    // Opening interior dark line
    rect(cx - 6, 6, cx + 6, 6, 2);
    rect(cx - 5, 7, cx + 5, 7, 3);
    setPx(cx - 7, 7, 5);
    setPx(cx - 6, 7, 6);

    // Main vertical glass cylinder (x: cx-6..cx+6, y: 9..41)
    for (let y = 9; y <= 41; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        let c = 4;
        if (x === cx - 6) c = 3;
        else if (x === cx - 5) c = 5;
        else if (x === cx - 4) c = 6;
        else if (x === cx - 3) c = 5;
        else if (x === cx + 6) c = 2;
        else if (x === cx + 5) c = 2;
        else if (x === cx + 4) c = 3;
        setPx(x, y, c);
      }

      // Liquid inside tube
      if (y >= liqLevel) {
        for (let x = cx - 4; x <= cx + 4; x++) {
          let lc = 8;
          if (y === liqLevel) lc = (x >= cx - 2 && x <= cx + 2) ? 10 : 9;
          else if (y === liqLevel + 1) lc = x < cx - 1 ? 10 : 9;
          else if (x === cx - 4) lc = 9;
          else if (x === cx - 3) lc = 10;
          else if (x >= cx + 3) lc = 7;
          else if (x === cx + 2) lc = 7;
          setPx(x, y, lc);
        }
        // Subtle rising highlight bubble on open valve
        if (y === liqLevel + 1) setPx(cx - 2, y, 6);
      }

      // White inner reflection stripe overlay edge
      if (y < liqLevel) {
        setPx(cx - 4, y, 6);
      }
      // Graduation marks on right-center face
      if (y >= 11 && y <= 38) {
        const idx = y - 11;
        if (idx % 6 === 0) {
          rect(cx - 1, y, cx + 4, y, 15);
        } else if (idx % 3 === 0) {
          rect(cx + 1, y, cx + 4, y, 15);
        } else if (idx % 3 === 1 && idx % 6 !== 4) {
          setPx(cx + 3, y, 2);
        }
      }
    }

    // Tapered neck above stopcock
    for (let y = 42; y <= 44; y++) {
      const hw = 6 - (y - 41);
      for (let x = cx - hw; x <= cx + hw; x++) {
        let c = 8;
        if (x === cx - hw) c = 5;
        else if (x === cx + hw) c = 2;
        else if (x === cx - hw + 1) c = 9;
        else if (x >= cx + hw - 1) c = 7;
        setPx(x, y, c);
      }
    }

    // Blue stopcock housing
    for (let y = 45; y <= 50; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        if ((y === 45 || y === 50) && Math.abs(x - cx) === 6) continue;
        let c = 12;
        if (y === 45) c = x < cx + 2 ? 14 : 13;
        else if (y === 46) c = x < cx - 2 ? 14 : x > cx + 4 ? 11 : 13;
        else if (y >= 49) c = 11;
        else if (x >= cx + 4) c = 11;
        else if (x <= cx - 4) c = 13;
        setPx(x, y, c);
      }
    }
    // Housing outline border against handles
    rect(cx - 5, 45, cx + 5, 45, 14);
    rect(cx - 5, 50, cx + 5, 50, 11);

    // Valve stem + rotating blue handle
    const handleTilt = Math.round(turn * 3);
    // Left stub collar
    rect(cx - 9, 46, cx - 7, 49, 12);
    rect(cx - 9, 46, cx - 7, 46, 13);
    rect(cx - 9, 49, cx - 7, 49, 11);
    setPx(cx - 7, 46, 1); setPx(cx - 7, 49, 1);

    // Right paddle handle rotating slightly
    const hLen = 10;
    for (let i = 1; i <= hLen; i++) {
      const hx = cx + 6 + i;
      const hy = 47 + Math.round((i / hLen) * handleTilt);
      const thick = i > 5 ? 2 : 1;
      for (let dy = -thick; dy <= thick; dy++) {
        const y = hy + dy;
        let c = 12;
        if (dy === -thick) c = i > 4 ? 14 : 13;
        else if (dy === thick) c = 11;
        else if (i === hLen) c = 11;
        else if (dy === -thick + 1 && i > 6 && i < 10) c = 14;
        setPx(hx, y, c);
      }
    }
    // Center plug pin
    rect(cx - 2, 46, cx + 2, 49, 1);
    rect(cx - 1, 47, cx + 1, 48, 13);
    setPx(cx - 1, 47, 14);
    setPx(cx + 1, 48, 11);
    // Subtle rotation indicator notch on plug
    if (turn > 0.3) {
      setPx(cx, 46, 6);
      setPx(cx, 49, 11);
    } else {
      setPx(cx - 1, 47, 6);
      setPx(cx + 1, 47, 12);
    }

    // Fine glass nozzle tip below stopcock (y: 51..58)
    for (let y = 51; y <= 58; y++) {
      const hw = y <= 52 ? 4 : y <= 54 ? 3 : y <= 56 ? 2 : 1;
      for (let x = cx - hw; x <= cx + hw; x++) {
        let c = 8;
        if (x === cx - hw) c = 5;
        else if (x === cx - hw + 1 && hw >= 2) c = 9;
        else if (x === cx + hw) c = 2;
        setPx(x, y, c);
      }
    }
    setPx(cx - 1, 58, 5);
    setPx(cx, 58, 9);
    setPx(cx + 1, 58, 2);

    // Droplet forming and falling cleanly inside frame (never touching bottom edge)
    if (t >= 0 && t <= 31) {
      let dy = 59;
      let mode = "hang";
      if (t < 8) {
        dy = 59;
        mode = t < 4 ? "tiny" : "hang";
      } else if (t < 15) {
        dy = 59 + Math.round(((t - 8) / 7) * 2);
        mode = "hang";
      } else if (t < 26) {
        const u = (t - 15) / 11;
        dy = 60 + Math.round(u * u * 5.2);
        mode = "fall";
      } else {
        dy = 65;
        mode = "pop";
      }

      if (mode === "tiny") {
        setPx(cx, 59, 9);
        setPx(cx - 1, 59, 16);
        setPx(cx + 1, 59, 16);
        setPx(cx, 60, 16);
      } else if (mode === "hang") {
        setPx(cx, dy - 1, 9);
        for (let y = dy; y <= dy + 3; y++) {
          const r = (y === dy || y === dy + 3) ? 1 : 2;
          for (let x = cx - r; x <= cx + r; x++) {
            let c = 9;
            if (x === cx - r && y === dy + 1) c = 10;
            else if (x === cx + r || y === dy + 3) c = 16;
            else if (x === cx - 1 && y === dy + 1) c = 6;
            setPx(x, y, c);
          }
        }
        setPx(cx - 1, dy + 1, 6);
        setPx(cx, dy + 2, 5);
      } else if (mode === "fall") {
        const dyy = Math.min(64, dy);
        setPx(cx, dyy - 2, 16);
        setPx(cx, dyy - 1, 9);
        setPx(cx - 1, dyy, 10);
        setPx(cx, dyy, 6);
        setPx(cx + 1, dyy, 8);
        setPx(cx - 1, dyy + 1, 5);
        setPx(cx, dyy + 1, 9);
        setPx(cx + 1, dyy + 1, 16);
        setPx(cx, dyy + 2, 16);
      } else if (mode === "pop") {
        // Tiny disappearing droplet ring
        const p = t - 26;
        if (p < 3) {
          setPx(cx - 1 - p, 64, 10);
          setPx(cx + 1 + p, 64, 9);
          setPx(cx, 63, 6);
        } else {
          setPx(cx - 3, 63, 5);
          setPx(cx + 3, 63, 5);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return burette_16bit;
},
function(){
const distiller_16bit = (() => {
  // 蒸留フラスコ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [23, 21, 44],      // 1: outline
    [60, 76, 122],     // 2: glass deep
    [108, 138, 188],   // 3: glass mid
    [164, 198, 236],   // 4: glass light
    [214, 238, 255],   // 5: glass pale
    [255, 255, 255],   // 6: white specular / vapor core
    [218, 232, 248],   // 7: vapor shadow
    [20, 56, 124],     // 8: liquid deep
    [32, 118, 218],    // 9: liquid mid
    [76, 196, 255],    // 10: liquid bright
    [176, 244, 255],   // 11: liquid foam / glint
    [136, 90, 56],     // 12: stopper dark
    [186, 132, 86],    // 13: stopper mid
    [224, 178, 128],   // 14: stopper light
    [78, 108, 162],    // 15: condenser inner shadow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) setPx(x, y, c);
      }
    }
  }

  function lineThick(x0, y0, x1, y1, r, fn) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const mx = x0 + (x1 - x0) * k;
      const my = y0 + (y1 - y0) * k;
      for (let dy = -r - 1; dy <= r + 1; dy++) {
        for (let dx = -r - 1; dx <= r + 1; dx++) {
          const px = Math.round(mx + dx);
          const py = Math.round(my + dy);
          // Perpendicular distance to segment
          const vx = x1 - x0, vy = y1 - y0;
          const len = Math.hypot(vx, vy) || 1;
          const nx = -vy / len, ny = vx / len;
          const d = (px - mx) * nx + (py - my) * ny;
          if (Math.abs(d) <= r) {
            const c = fn(k, d, r);
            if (c) setPx(px, py, c);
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
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const fx = 23, fy = 44, fr = 15;
    const wavePhase = (t / N) * Math.PI * 2;

    // Right condenser diagonal tube (back-most glass tube connection)
    // From side arm (28, 22) sloping down-right to tip (63, 46)
    // Side arm inner tube
    lineThick(26, 20, 62, 46, 2.2, (k, d) => {
      if (d < -1.1) return 6;
      if (d < 0.2) return 5;
      if (d > 1.2) return 2;
      return 3;
    });

    // Outer cooling jacket (middle portion of diagonal condenser)
    lineThick(35, 27, 56, 42, 5.2, (k, d, r) => {
      if (Math.abs(d) > r - 0.9) return d < 0 ? 3 : 2;
      if (d < -3.0) return 6;
      if (d < -1.6) return 5;
      if (d > 2.2) return 2;
      if (d > 1.0) return 15;
      return 4;
    });
    // Inner vapor/condensate path inside jacket
    lineThick(34, 26, 57, 43, 1.8, (k, d) => {
      const pulseK = (t / N * 1.4) % 1;
      if (k > 0.65 && Math.abs(d) < 1.1) return d < 0 ? 10 : 9;
      if (Math.abs(k - pulseK) < 0.14) return 6;
      return d < 0 ? 5 : 3;
    });
    // End ring lines on cooling jacket
    lineThick(33, 30, 38, 23, 0.7, () => 2);
    lineThick(53, 45, 58, 38, 0.7, () => 2);
    // Small cooling nozzle stubs on jacket
    for (let i = 0; i < 4; i++) {
      setPx(36 + i, 32 + i, i === 0 ? 4 : 3);
      setPx(37 + i, 32 + i, 2);
      setPx(54 - i, 36 - i, i === 0 ? 5 : 4);
      setPx(55 - i, 36 - i, 2);
    }

    // Condenser bent drip spout at end (61,45 -> 64,48 -> 64,51)
    setPx(61, 45, 5); setPx(62, 45, 4); setPx(63, 46, 4);
    setPx(62, 46, 9); setPx(63, 47, 9); setPx(64, 47, 2);
    setPx(62, 47, 3); setPx(63, 48, 10); setPx(64, 48, 2);
    setPx(62, 48, 5); setPx(63, 49, 9); setPx(64, 49, 2);
    setPx(63, 50, 10); setPx(64, 50, 3);

    // Flask vertical neck
    for (let y = 14; y <= 31; y++) {
      for (let x = fx - 4; x <= fx + 4; x++) {
        let c = 4;
        if (x === fx - 4) c = 3;
        else if (x === fx - 3) c = 6;
        else if (x === fx - 2) c = 5;
        else if (x === fx + 4) c = 2;
        else if (x === fx + 3) c = 2;
        else if (x === fx + 2) c = 3;
        setPx(x, y, c);
      }
    }
    // Cork stopper in top of flask neck
    for (let y = 8; y <= 14; y++) {
      const hw = y <= 10 ? 5 : 4;
      for (let x = fx - hw; x <= fx + hw; x++) {
        let c = 13;
        if (y === 8 || x < fx - 1) c = 14;
        if (y === 14 || x > fx + 2) c = 12;
        if (y === 9 && x === fx - 2) c = 14;
        setPx(x, y, c);
      }
    }
    // Dark seam between stopper and glass rim
    for (let x = fx - 5; x <= fx + 5; x++) {
      setPx(x, 15, x < fx - 1 ? 6 : x > fx + 3 ? 2 : 5);
    }
    // Glass neck collar
    setPx(fx - 5, 14, 3); setPx(fx + 5, 14, 2);

    // Round-bottom flask bulb
    for (let y = fy - fr; y <= fy + fr; y++) {
      for (let x = fx - fr; x <= fx + fr; x++) {
        const dx = x - fx, dy = y - fy;
        const d2 = dx * dx + dy * dy;
        if (d2 > fr * fr) continue;
        const dist = Math.sqrt(d2);
        // Glass shell colors
        let c = 4;
        if (dist > fr - 1.5) c = dx < 2 && dy < 2 ? 3 : 2;
        else if (dx < -4 && dy < 1) c = 5;
        else if (dx > 5) c = 3;

        // Blue liquid inside bottom half
        const wave = Math.sin(dx * 0.28 + wavePhase * 2) * 1.4;
        const liqY = fy + 1 + wave;
        if (y >= liqY && dist < fr - 1.5) {
          if (y < liqY + 1.4) c = dx < 1 ? 11 : 10;
          else if (y < liqY + 3.2) c = 10;
          else if (dist > fr - 4.2 && dy > 2) c = 8;
          else if (dx > 4) c = 8;
          else c = 9;
          // Bright curving liquid highlight
          if (dx >= -10 && dx <= -6 && dy >= 4 && dy <= 9 && dist < fr - 3) c = 11;
          if (dx === -9 && dy >= 5 && dy <= 8) c = 6;
        }
        setPx(x, y, c);
      }
    }

    // Crisp glossy specular arc on upper-left bulb
    const arcPts = [
      [-9, -6], [-10, -4], [-10, -2], [-11, 0],
      [-8, -7], [-7, -8], [-9, -4], [-9, -2]
    ];
    for (const [ax, ay] of arcPts) setPx(fx + ax, fy + ay, 6);
    setPx(fx - 6, fy - 9, 5);
    setPx(fx - 10, fy + 2, 5);

    // Rising boiling bubbles inside blue liquid
    for (let b = 0; b < 3; b++) {
      const p = (t / N + b * 0.33) % 1;
      const bx = fx - 5 + b * 5 + Math.round(Math.sin(p * 6 + b) * 1.2);
      const by = Math.round(fy + 11 - p * 9);
      if (by > fy + 2) {
        setPx(bx, by, 6);
        setPx(bx + 1, by, 11);
      }
    }

    // Rising white vapor puffs inside flask neck & side-arm entrance
    for (let i = 0; i < 4; i++) {
      const p = (t / N + i * 0.25) % 1;
      let vx, vy;
      if (p < 0.65) {
        const u = p / 0.65;
        vx = fx + Math.sin(u * Math.PI * 2 + i) * 1.8;
        vy = fy - 2 - u * 21;
      } else {
        const u = (p - 0.65) / 0.35;
        vx = fx + u * 11;
        vy = 21 + u * 7;
      }
      const r = p > 0.78 ? 1.4 : 2.1;
      disc(Math.round(vx), Math.round(vy), r, 7);
      disc(Math.round(vx) - 0.3, Math.round(vy) - 0.3, Math.max(0.8, r - 0.9), 6);
    }

    // Single falling condensate drop from condenser tip (63, 51 -> 63, 62)
    const dt = t % N;
    if (dt >= 4 && dt <= 38) {
      let dropY = 51;
      if (dt < 14) {
        dropY = 51 + Math.round(((dt - 4) / 10) * 1);
      } else if (dt < 30) {
        const u = (dt - 14) / 16;
        dropY = 52 + Math.round(u * u * 10);
      } else {
        dropY = 62;
      }
      if (dt < 30) {
        setPx(63, dropY - 1, 10);
        setPx(62, dropY, 11);
        setPx(63, dropY, 6);
        setPx(64, dropY, 9);
        setPx(62, dropY + 1, 10);
        setPx(63, dropY + 1, 9);
        setPx(64, dropY + 1, 8);
        setPx(63, dropY + 2, 8);
      } else if (dt < 34) {
        const p = dt - 30;
        setPx(63 - p, 62, 11);
        setPx(63 + p, 62, 9);
        setPx(63, 61, 6);
      }
    }

    flush();
    return canvas;
  };
})();
return distiller_16bit;
},
function(){
const magnifyinglens_16bit = (() => {
  // 凸レンズ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [20, 19, 36],      // 1: dark outline
    [40, 42, 62],      // 2: black frame dark
    [68, 74, 100],     // 3: frame mid
    [114, 126, 158],   // 4: frame light rim
    [24, 96, 168],     // 5: lens deep cyan-blue
    [54, 158, 228],    // 6: lens mid blue
    [112, 206, 250],   // 7: lens bright aqua
    [182, 238, 255],   // 8: lens pale cyan
    [255, 255, 255],   // 9: pure white beam / glint
    [146, 194, 236],   // 10: beam outer blue edge
    [255, 240, 148],   // 11: focal warm glow
    [255, 200, 72],    // 12: focal gold outer
    [255, 255, 220],   // 13: focal hot core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function beam(x0, y0, x1, y1, coreC, edgeC, bright) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const x = Math.round(x0 + (x1 - x0) * k);
      const y = Math.round(y0 + (y1 - y0) * k);
      setPx(x, y - 1, edgeC);
      setPx(x, y + 1, edgeC);
      setPx(x, y, bright && ((s % 6) < 2) ? 13 : coreC);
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
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 32, cy = 36;
    const focusX = 60, focusY = 36;
    const phase = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.cos(phase); // peaks at t=0 for crisp showcase frame

    // Incoming 3 parallel white light rays (from left to lens)
    const ys = [20, 36, 52];
    for (const y of ys) {
      const xStart = 6;
      const xEnd = cx - 4;
      beam(xStart, y, xEnd, y, 9, 10, pulse > 0.65);
      // Traveling bright bead along ray
      const bx = xStart + ((t * 2 + y) % (xEnd - xStart));
      if (bx > xStart + 1 && bx < xEnd - 1) {
        setPx(bx, y - 1, 9);
        setPx(bx, y + 1, 9);
      }
    }

    // Converging rays exiting lens toward right focal point
    for (const y of ys) {
      const edgeC = pulse > 0.55 ? 11 : 10;
      const coreC = 9;
      beam(cx + 4, y, focusX, focusY, coreC, edgeC, pulse > 0.5);
    }

    // Double-convex glass lens (vertical thick almond shape)
    const halfH = 26;
    for (let y = cy - halfH; y <= cy + halfH; y++) {
      const dy = (y - cy) / halfH;
      if (Math.abs(dy) > 1) continue;
      const halfW = Math.max(0, Math.round(9.5 * (1 - dy * dy)));
      for (let x = cx - halfW; x <= cx + halfW; x++) {
        const dx = (x - cx) / Math.max(1, halfW);
        let c = 7;
        // Edge shadow rim
        if (Math.abs(dx) > 0.78 || Math.abs(dy) > 0.9) c = dx > 0 ? 5 : 6;
        else if (dx < -0.25 && dy < 0.3) c = 8;
        else if (dx > 0.35) c = 6;
        // Crisp vertical diagonal glint streaks on glass
        if (dx >= -0.6 && dx <= -0.2 && dy >= -0.65 && dy <= -0.05) c = 9;
        if (dx >= -0.55 && dx <= -0.35 && dy >= 0.15 && dy <= 0.45) c = 8;
        // Subtle glow inside lens where 3 beams pass through
        for (const ry of ys) {
          if (Math.abs(y - ry) <= 1 && Math.abs(x - cx) <= halfW - 1) {
            c = Math.abs(y - ry) === 0 ? 9 : 8;
          }
        }
        setPx(x, y, c);
      }
    }

    // Top and bottom thick dark bezel frame caps holding lens
    for (let side of [-1, 1]) {
      const yBase = cy + side * 24;
      for (let dy = 0; dy <= 3; dy++) {
        const y = yBase + side * dy;
        const hw = dy === 3 ? 3 : dy === 2 ? 4 : 5;
        for (let x = cx - hw; x <= cx + hw; x++) {
          let c = 2;
          if (x <= cx - hw + 1) c = 4;
          else if (x < cx + 1) c = 3;
          if (dy === 3 && side === -1) c = x <= cx ? 4 : 3;
          setPx(x, y, c);
        }
      }
    }
    // Thin side rim bezel accents
    for (let y = cy - 23; y <= cy + 23; y++) {
      const dy = (y - cy) / halfH;
      const halfW = Math.round(9.5 * (1 - dy * dy));
      if (Math.abs(dy) > 0.72) {
        setPx(cx - halfW - 1, y, 3);
        setPx(cx + halfW + 1, y, 2);
      }
    }

    // Focal point glowing starburst at (focusX, focusY)
    const rCore = pulse > 0.7 ? 3 : pulse > 0.35 ? 2 : 1;
    const rSpoke = pulse > 0.7 ? 7 : pulse > 0.4 ? 5 : 3;
    // Diagonal/cardinal spikes
    for (let d = 1; d <= rSpoke; d++) {
      const sc = d <= rCore + 1 ? 13 : d <= rSpoke - 2 ? 11 : 12;
      setPx(focusX + d, focusY, sc);
      setPx(focusX - d, focusY, sc);
      setPx(focusX, focusY + d, sc);
      setPx(focusX, focusY - d, sc);
      if (d <= Math.round(rSpoke * 0.65)) {
        const dc = d <= rCore ? 11 : 12;
        setPx(focusX + d, focusY + d, dc);
        setPx(focusX - d, focusY - d, dc);
        setPx(focusX + d, focusY - d, dc);
        setPx(focusX - d, focusY + d, dc);
      }
    }
    for (let dy = -rCore; dy <= rCore; dy++) {
      for (let dx = -rCore; dx <= rCore; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rCore + 0.2) {
          setPx(focusX + dx, focusY + dy, d < rCore * 0.6 ? 9 : d < rCore ? 13 : 11);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return magnifyinglens_16bit;
},
function(){
const pendulumwave_16bit = (() => {
  // 単振り子　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 21, 40],      // 1: dark outline
    [76, 86, 114],     // 2: silver dark
    [130, 144, 174],   // 3: silver mid
    [186, 200, 224],   // 4: silver light
    [234, 242, 255],   // 5: silver bright
    [255, 255, 255],   // 6: pure white glint
    [116, 68, 16],     // 7: gold deep shadow
    [176, 114, 22],    // 8: gold shade
    [228, 168, 34],    // 9: gold mid
    [252, 214, 72],    // 10: gold bright
    [255, 242, 162],   // 11: gold spec
    [52, 58, 84],      // 12: string dark
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function rect(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) setPx(x, y, c);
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
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const pivX = 36, pivY = 16;
    const armLen = 36;
    // Frame 0 showcases dramatic symmetric right swing angle
    const angle = 0.62 * Math.cos((t / N) * Math.PI * 2);
    const bobX = Math.round(pivX + Math.sin(angle) * armLen);
    const bobY = Math.round(pivY + Math.cos(angle) * armLen);

    // Fine taut pendulum string (1px dark steel line)
    const steps = Math.max(Math.abs(bobX - pivX), Math.abs(bobY - pivY), 1);
    for (let s = 0; s <= steps; s++) {
      const sx = Math.round(pivX + (bobX - pivX) * (s / steps));
      const sy = Math.round(pivY + (bobY - pivY) * (s / steps));
      setPx(sx, sy, 12);
    }

    // Silver overhead support bar (no floor, floating clean lab rig mount)
    for (let x = 14; x <= 58; x++) {
      setPx(x, 8, 5);
      setPx(x, 9, x < 28 ? 6 : 4);
      setPx(x, 10, 3);
      setPx(x, 11, 2);
    }
    // End caps on silver beam
    for (let y = 7; y <= 12; y++) {
      setPx(12, y, 4); setPx(13, y, 3);
      setPx(59, y, 3); setPx(60, y, 2);
    }
    setPx(12, 7, 6); setPx(13, 7, 5);
    setPx(59, 7, 4); setPx(60, 7, 2);

    // Short central vertical hanger post down to pivot clamp
    for (let y = 12; y <= 16; y++) {
      setPx(pivX - 2, y, 5);
      setPx(pivX - 1, y, 4);
      setPx(pivX, y, 3);
      setPx(pivX + 1, y, 2);
      setPx(pivX + 2, y, 2);
    }
    // Small pivot knob / bolt
    rect(pivX - 3, 14, pivX + 3, 17, 3);
    rect(pivX - 2, 14, pivX + 1, 14, 5);
    setPx(pivX - 2, 15, 6);
    rect(pivX - 1, 15, pivX + 1, 16, 4);
    setPx(pivX, 16, 2);

    // Small gold eyelet loop above bob
    const eyeX = Math.round(pivX + Math.sin(angle) * (armLen - 10));
    const eyeY = Math.round(pivY + Math.cos(angle) * (armLen - 10));
    rect(eyeX - 1, eyeY - 1, eyeX + 1, eyeY + 1, 8);
    setPx(eyeX, eyeY - 1, 10);
    setPx(eyeX, eyeY, 1);

    // Shiny round golden bob (radius 8.8)
    const r = 8.6;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        // Shift lighting gently with bob position for realistic specular gleam
        const lx = dx + 3.0 - Math.sin(angle) * 1.4;
        const ly = dy + 3.2;
        const ld = Math.hypot(lx, ly);
        let c = 9;
        if (d > r - 1.1) c = (dx < 0 && dy < 0) ? 8 : 7;
        else if (ld < 2.2) c = 6;
        else if (ld < 3.8) c = 11;
        else if (ld < 6.4) c = 10;
        else if (dx > 2.5 || dy > 3.2) c = 8;
        if (d > r - 2.3 && dx > 3 && dy > 2) c = 7;
        // Slight warm bounce rim on bottom-right
        if (d > r - 1.8 && d <= r - 0.9 && dx > 4 && dy > 4) c = 9;
        setPx(bobX + dx, bobY + dy, c);
      }
    }

    flush();
    return canvas;
  };
})();
return pendulumwave_16bit;
},
function(){
const spacestation_16bit = (() => {
  // 宇宙ステーション　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 20, 42],      // 1: dark outline
    [18, 36, 86],      // 2: solar deep navy
    [28, 62, 138],     // 3: solar mid navy
    [48, 98, 192],     // 4: solar bright blue
    [98, 168, 240],    // 5: solar sheen band
    [196, 236, 255],   // 6: solar bright glint
    [136, 152, 184],   // 7: module deep gray-blue
    [182, 198, 224],   // 8: module shade
    [224, 234, 248],   // 9: module bright white-blue
    [255, 255, 255],   // 10: pure white highlight
    [122, 92, 54],     // 11: truss gold/bronze dark
    [206, 160, 74],    // 12: truss gold bright
    [60, 72, 102],     // 13: dark joint / port
    [232, 74, 62],     // 14: red beacon dot
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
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
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // Paint local station coordinate (lx, ly) with subtle tilt + bob
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const angle = -0.14 + 0.09 * Math.sin(phase);
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const bobY = Math.round(Math.sin(phase) * 1.4);
    const shinePos = -36 + ((t * 1.8) % 80);

    const cx = 37, cy = 37 + bobY;

    // Inverse-mapped pixel sampling for crisp gap-free rotated pixel art
    for (let sy = 2; sy < S - 2; sy++) {
      for (let sx = 2; sx < S - 2; sx++) {
        const dx = sx - cx;
        const dy = sy - cy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;

        let c = 0;

        // Main horizontal central truss bar
        if (Math.abs(lx) <= 25 && Math.abs(ly) <= 2.2) {
          c = ly < -0.5 ? 12 : ly > 0.8 ? 11 : 8;
          if (Math.floor(lx + 30) % 4 === 0 && Math.abs(ly) <= 1.2) c = 13;
        }

        // Four large navy solar wings (2 left, 2 right)
        const onLeftPair = lx >= -26 && lx <= -11;
        const onRightPair = lx >= 11 && lx <= 26;
        if (onLeftPair || onRightPair) {
          // Outer panel pair
          const isOuter = Math.abs(lx) >= 19.0;
          const isInner = Math.abs(lx) <= 17.6;
          if ((isOuter || isInner) && Math.abs(ly) >= 4.0 && Math.abs(ly) <= 22.8) {
            const ax = Math.abs(lx);
            const ay = Math.abs(ly);
            // Solar cell grid border
            const border = (Math.abs(ax - 11.6) < 0.7 || Math.abs(ax - 17.0) < 0.7 ||
                            Math.abs(ax - 19.6) < 0.7 || Math.abs(ax - 25.4) < 0.7 ||
                            ay < 4.8 || ay > 22.1);
            if (border) {
              c = 11;
            } else {
              // Cell rows & columns
              const cellLineX = Math.abs(((ax % 3.2) - 1.6)) > 1.3;
              const cellLineY = Math.abs(((ay % 4.0) - 2.0)) > 1.65;
              const sheenD = (lx * 0.85 + ly * 0.65) - shinePos;
              if (cellLineX || cellLineY) {
                c = sheenD > -2 && sheenD < 3 ? 4 : 2;
              } else if (sheenD > -1.2 && sheenD < 1.2) {
                c = 6;
              } else if (sheenD > -4 && sheenD < 4) {
                c = 5;
              } else if (ly < 0) {
                c = 4;
              } else {
                c = 3;
              }
            }
          }
        }

        // White cylindrical core modules forming central cross
        // Vertical spine cylinder
        if (Math.abs(lx) <= 5.0 && Math.abs(ly) <= 14.5) {
          const r = lx / 5.0;
          c = r < -0.5 ? 10 : r < 0.1 ? 9 : r < 0.55 ? 8 : 7;
          if (Math.abs(ly + 5) < 0.7 || Math.abs(ly - 5) < 0.7 || Math.abs(ly) > 13.6) c = 13;
          // Small cupola / docking rings
          if (Math.abs(lx) <= 2.2 && Math.abs(ly - 15.0) <= 1.2) c = 13;
        }

        // Horizontal main pressurized node tube
        if (Math.abs(ly) <= 4.6 && Math.abs(lx) <= 11.2) {
          const r = ly / 4.6;
          c = r < -0.45 ? 10 : r < 0.15 ? 9 : r < 0.6 ? 8 : 7;
          if (Math.abs(lx + 4.8) < 0.75 || Math.abs(lx - 4.8) < 0.75 || Math.abs(lx) > 10.4) c = 13;
          // Tiny porthole windows
          if (Math.hypot(lx - 0, ly + 0.2) < 1.6) c = 4;
          if (Math.hypot(lx - 0.3, ly + 0.5) < 0.7) c = 6;
        }

        // Top and bottom small docking adapter caps
        if (Math.abs(lx) <= 3.2 && Math.abs(ly) > 14.0 && Math.abs(ly) <= 17.5) {
          c = lx < 0 ? 9 : 7;
          if (Math.abs(ly) > 16.5) c = 13;
        }

        // Small blinking red beacon at top adapter
        if (Math.hypot(lx - 0, ly + 18.0) < 1.3 && (t % 24) < 10) {
          c = 14;
        }

        if (c) setPx(sx, sy, c);
      }
    }

    flush();
    return canvas;
  };
})();
return spacestation_16bit;
},
function(){
const firstaidbox_16bit = (() => {
  // 救急箱　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [25, 22, 42],      // 1: dark outline
    [138, 152, 182],   // 2: box deep blue-gray
    [184, 198, 224],   // 3: box side / shade
    [224, 234, 248],   // 4: box main white-cool
    [255, 255, 255],   // 5: pure white highlight
    [154, 22, 42],     // 6: cross dark red
    [226, 40, 56],     // 7: cross vivid red
    [255, 114, 118],   // 8: cross light highlight
    [88, 98, 128],     // 9: latch dark silver
    [156, 170, 200],   // 10: latch mid silver
    [220, 232, 248],   // 11: latch bright silver
    [52, 54, 78],      // 12: dark interior gap
    [244, 196, 196],   // 13: sheen over red
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function rect(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) setPx(x, y, c);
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
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const openAmt = Math.round(pulse(t, 4, 14, 24, 34) * 5);
    const shineX = -6 + ((t * 1.9) % 68);

    // Lower body box (x: 9..60, y: 29..58)
    for (let y = 29; y <= 58; y++) {
      for (let x = 9; x <= 60; x++) {
        const corner = (y >= 56 && (x <= 10 || x >= 59)) || (y === 58 && (x <= 12 || x >= 57));
        if (corner) continue;
        let c = 4;
        if (y >= 55) c = 2;
        else if (y >= 52) c = 3;
        else if (x >= 57) c = 2;
        else if (x >= 53) c = 3;
        else if (x <= 11) c = 5;
        setPx(x, y, c);
      }
    }
    // Recessed red stripe around lower rim
    rect(11, 51, 58, 51, 3);
    // Subtle corner rivets
    setPx(12, 33, 2); setPx(57, 33, 2);
    setPx(12, 54, 9); setPx(57, 54, 9);

    // Central raised red cross on front panel
    const drawCrossPx = (x, y) => {
      let c = 7;
      if (y === 47 || x === 38 || (y === 42 && x >= 39) || (x === 43 && y >= 39)) c = 6;
      if (y === 34 || (y === 39 && x < 31) || x === 27 || (x === 32 && y < 39)) c = 8;
      // Moving white diagonal sheen crossing the red cross
      const sd = (x + y * 0.7) - (shineX + 26);
      if (sd >= -1 && sd <= 1) c = 5;
      else if (sd > 1 && sd <= 3) c = 13;
      setPx(x, y, c);
    };
    for (let y = 34; y <= 49; y++) {
      for (let x = 31; x <= 38; x++) drawCrossPx(x, y);
    }
    for (let y = 38; y <= 45; y++) {
      for (let x = 27; x <= 42; x++) drawCrossPx(x, y);
    }
    // Crisp dark bottom shadow under cross arms
    rect(31, 50, 38, 50, 3);
    rect(27, 46, 30, 46, 3);
    rect(39, 46, 42, 46, 3);

    // Dark interior gap revealed when lid lifts slightly
    if (openAmt > 0) {
      rect(10, 29 - openAmt, 59, 30, 12);
      // Slight red supply glimpse inside
      if (openAmt >= 3) {
        rect(18, 29 - openAmt + 2, 28, 29, 7);
        rect(34, 29 - openAmt + 2, 48, 29, 4);
      }
      // Side rim lip of lower box
      rect(10, 30, 59, 30, 3);
      rect(11, 30, 57, 30, 5);
    }

    // Lid shifted upward by openAmt
    const lidY = 21 - openAmt;
    // Top white handle mounted on lid
    for (let y = lidY - 9; y <= lidY - 1; y++) {
      for (let x = 23; x <= 46; x++) {
        const inner = x >= 27 && x <= 42 && y >= lidY - 5;
        if (inner) continue;
        if (y === lidY - 9 && (x <= 24 || x >= 45)) continue;
        if (y === lidY - 8 && (x === 23 || x === 46)) continue;
        let c = 4;
        if (y === lidY - 9) c = 5;
        else if (y === lidY - 8) c = x < 42 ? 5 : 4;
        else if (y === lidY - 6 && x >= 27 && x <= 42) c = 2;
        else if (x >= 44) c = 3;
        else if (x === 23 || x === 24) c = 5;
        setPx(x, y, c);
      }
    }
    // Handle dark base brackets
    rect(22, lidY - 2, 27, lidY, 10);
    rect(22, lidY - 2, 26, lidY - 2, 11);
    rect(42, lidY - 2, 47, lidY, 10);
    rect(42, lidY - 2, 46, lidY - 2, 11);

    // Lid main top surface and front lip
    for (let y = lidY; y <= lidY + 8; y++) {
      for (let x = 8; x <= 61; x++) {
        if (y === lidY && (x <= 10 || x >= 59)) continue;
        if (y === lidY + 1 && (x === 8 || x === 61)) continue;
        let c = 4;
        if (y <= lidY + 2) c = 5;
        else if (y === lidY + 3) c = x > 54 ? 3 : 5;
        else if (y === lidY + 7) c = 3;
        else if (y === lidY + 8) c = 2;
        else if (x >= 57) c = 2;
        else if (x >= 54) c = 3;
        else if (x <= 10) c = 5;
        setPx(x, y, c);
      }
    }
    // Two crisp silver metal latches clamping lid
    for (const lx of [16, 48]) {
      for (let y = lidY + 5; y <= lidY + 12; y++) {
        for (let x = lx; x <= lx + 5; x++) {
          let c = 10;
          if (y === lidY + 5 || x === lx) c = 11;
          if (y === lidY + 12 || x === lx + 5) c = 9;
          if (y === lidY + 8) c = 1;
          setPx(x, y, c);
        }
      }
      setPx(lx + 1, lidY + 6, 5);
    }

    flush();
    return canvas;
  };
})();
return firstaidbox_16bit;
},
function(){
const ivstand_16bit = (() => {
  // 点滴スタンド　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 22, 42],      // 1: dark outline
    [72, 84, 114],     // 2: silver dark
    [126, 142, 174],   // 3: silver mid
    [182, 196, 224],   // 4: silver light
    [228, 238, 255],   // 5: silver highlight
    [255, 255, 255],   // 6: pure white glint
    [66, 98, 152],     // 7: bag glass edge dark
    [136, 178, 224],   // 8: bag clear light
    [206, 236, 255],   // 9: bag bright tint
    [32, 126, 224],    // 10: fluid mid blue
    [94, 204, 255],    // 11: fluid bright cyan
    [180, 244, 255],   // 12: fluid foam/top
    [38, 42, 62],      // 13: dark rubber wheel
    [92, 98, 124],     // 14: wheel hub
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function rect(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) setPx(x, y, c);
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
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawLine(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      setPx(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const poleX = 39;
    const wavePhase = (t / N) * Math.PI * 2;

    // 5-legged caster base (back legs behind pole, front legs angled clearly)
    const hubY = 58;
    const legs = [
      [poleX - 18, 59], // far left
      [poleX - 12, 64], // front left
      [poleX + 1, 65],  // center front
      [poleX + 14, 63], // front right
      [poleX + 18, 58], // far right
    ];
    for (const [lx, ly] of legs) {
      drawLine(poleX, hubY - 1, lx, ly - 2, 4);
      drawLine(poleX, hubY, lx, ly - 1, 3);
      drawLine(poleX, hubY + 1, lx, ly, 2);
      // Small caster wheel
      rect(lx - 1, ly - 1, lx + 1, ly + 1, 13);
      setPx(lx, ly, 14);
      setPx(lx - 1, ly - 1, 14);
    }
    // Center collar hub on pole base
    rect(poleX - 3, hubY - 3, poleX + 3, hubY + 1, 3);
    rect(poleX - 2, hubY - 3, poleX + 1, hubY - 2, 5);
    rect(poleX + 2, hubY - 2, poleX + 3, hubY + 1, 2);

    // Tall vertical silver telescopic pole
    for (let y = 7; y <= 57; y++) {
      const w = y > 36 ? 2 : 1;
      for (let x = poleX - 1; x <= poleX + w - 1; x++) {
        let c = 3;
        if (x === poleX - 1) c = 5;
        else if (x === poleX) c = 4;
        else c = 2;
        setPx(x, y, c);
      }
    }
    // Height adjustment knob clamp
    rect(poleX - 2, 35, poleX + 2, 38, 2);
    rect(poleX - 2, 35, poleX + 1, 36, 4);
    setPx(poleX - 3, 36, 2); setPx(poleX - 3, 37, 2);

    // Curved top hook bar extending left & tiny right counter-hook
    rect(poleX - 12, 7, poleX + 5, 8, 4);
    rect(poleX - 12, 8, poleX + 5, 8, 2);
    setPx(poleX + 5, 9, 3); setPx(poleX + 6, 9, 4); setPx(poleX + 6, 7, 5);
    // Left downward hook cradling IV bag hanger tab
    setPx(poleX - 13, 8, 4);
    setPx(poleX - 13, 9, 3);
    setPx(poleX - 13, 10, 2);
    setPx(poleX - 12, 11, 3);

    // Transparent IV bag hanging from left hook (cx = 26, y: 12..32)
    const bx = 26;
    // Hanging loop tab
    setPx(bx, 11, 8); setPx(bx - 1, 12, 8); setPx(bx + 1, 12, 7);
    setPx(bx, 12, 1); // hole in hanger tab
    // Bag rounded body
    for (let y = 13; y <= 31; y++) {
      let hw = 7;
      if (y === 13 || y === 31) hw = 4;
      else if (y === 14 || y === 30) hw = 6;
      for (let x = bx - hw; x <= bx + hw; x++) {
        let c = 9;
        if (x === bx - hw || y === 13) c = 8;
        if (x === bx + hw || y === 31) c = 7;
        // Wavy clear saline fluid level inside bag
        const liqY = 19 + Math.sin((x - bx) * 0.35 + wavePhase * 2) * 1.1;
        if (y >= liqY && x > bx - hw && x < bx + hw && y < 31) {
          if (y < liqY + 1.2) c = 12;
          else if (x >= bx + hw - 2 || y === 30) c = 10;
          else c = 11;
        }
        // Subtle vertical specular glint & tick marks
        if (x === bx - hw + 2 && y >= 16 && y <= 28) c = 6;
        if (x >= bx + 2 && x <= bx + 4 && y >= 18 && y <= 27 && y % 3 === 0) c = 7;
        setPx(x, y, c);
      }
    }
    // Lower port nozzle under IV bag
    rect(bx - 1, 32, bx + 1, 34, 8);
    setPx(bx - 1, 32, 9); setPx(bx + 1, 34, 7);

    // Clear drip chamber below bag (y: 35..43)
    for (let y = 35; y <= 43; y++) {
      for (let x = bx - 2; x <= bx + 2; x++) {
        let c = 9;
        if (x === bx - 2) c = 8;
        else if (x === bx + 2) c = 7;
        else if (x === bx - 1) c = 6;
        if (y >= 41) c = x === bx - 1 ? 12 : 11;
        setPx(x, y, c);
      }
    }
    // Single droplet falling inside drip chamber
    const dyDrop = 36 + Math.floor(((t % 24) / 24) * 5);
    setPx(bx, dyDrop, 10);
    setPx(bx, Math.min(40, dyDrop + 1), 6);

    // Thin curved IV tubing drooping nicely down and back toward clip on pole
    const pts = [
      [bx, 44], [bx, 46], [bx + 1, 48], [bx + 2, 50],
      [bx + 4, 51], [bx + 6, 51], [bx + 8, 50], [bx + 10, 48],
      [bx + 11, 45], [bx + 12, 42], [bx + 12, 39], [poleX - 1, 37]
    ];
    for (let i = 0; i < pts.length - 1; i++) {
      drawLine(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 8);
      drawLine(pts[i][0] + 1, pts[i][1], pts[i + 1][0] + 1, pts[i + 1][1], 7);
    }

    flush();
    return canvas;
  };
})();
return ivstand_16bit;
},
function(){
const blisterpack_16bit = (() => {
  // 錠剤シート　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 24, 44],      // 1: dark outline
    [94, 104, 134],    // 2: foil deep silver
    [146, 158, 188],   // 3: foil mid silver
    [194, 206, 228],   // 4: foil light silver
    [232, 240, 252],   // 5: foil pale silver
    [255, 255, 255],   // 6: pure white glint / pill top
    [102, 134, 178],   // 7: blister rim blue-gray
    [176, 212, 244],   // 8: blister dome cyan-tint
    [206, 218, 236],   // 9: pill side shadow
    [156, 172, 202],   // 10: pill deep shadow
    [120, 128, 156],   // 11: pushed-out cavity dark
    [66, 72, 98],      // 12: cavity deep
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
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
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const shinePos = -24 + ((t * 2.2) % 96);
    const popAmt = pulse(t, 8, 16, 26, 36);
    const popPx = Math.round(popAmt * 6);

    // Silver aluminum sheet with beveled rounded corners (x: 13..56, y: 7..62)
    // Drawn slightly tilted for lively 16bit perspective via 2D sheet coords
    const cx = 35, cy = 35;
    const x0 = 14, x1 = 55, y0 = 7, y1 = 62;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dxEdge = Math.min(x - x0, x1 - x);
        const dyEdge = Math.min(y - y0, y1 - y);
        if (dxEdge + dyEdge < 3) continue; // crisp rounded corners
        let c = 4;
        if (x >= x1 - 1 || y >= y1 - 1) c = 2;
        else if (x >= x1 - 3 || y >= y1 - 3) c = 3;
        else if (x <= x0 + 2 || y <= y0 + 2) c = 5;
        // Faint embossed dimple foil border texture
        if (((x + y) % 3 === 0) && (dxEdge === 2 || dyEdge === 2)) c = 3;
        // Diagonal white sheen across aluminum sheet
        const sd = (x + y * 0.7) - shinePos;
        if (sd >= -2 && sd <= 2) c = 6;
        else if (sd > 2 && sd <= 5) c = 5;
        // Subtle center score perforation line
        if (y === cy && x > x0 + 3 && x < x1 - 3 && (x % 3 !== 0)) c = 2;
        setPx(x, y, c);
      }
    }

    // 2 columns x 3 rows = 6 white round pills inside clear blister domes
    const cols = [25, 44];
    const rows = [17, 35, 52];
    const pr = 6.5;

    const drawPill = (px, py, lift) => {
      for (let dy = -8; dy <= 8; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > pr + 1.5) continue;
          let c = 0;
          if (d > pr + 0.3) {
            c = dx < 0 && dy < 0 ? 8 : 7; // clear blister rim
          } else if (d > pr - 0.9) {
            c = dx < 1 && dy < 1 ? 8 : 10; // shadow rim around tablet
          } else {
            // Round white pill inside blister bubble
            const ld = Math.hypot(dx + 2, dy + 2);
            c = ld < 3.0 ? 6 : dx > 2 || dy > 2 ? 9 : 6;
            if (d > pr - 2.0 && dx > 1 && dy > 1) c = 10;
            // Subtle bisect score line across pill
            if (Math.abs(dy) === 0 && Math.abs(dx) < pr - 2.2) c = 9;
            // Crisp cyan-white blister dome reflection arc
            if (dx >= -4 && dx <= -2 && dy >= -4 && dy <= -1) c = 8;
            if (dx === -3 && dy === -3) c = 6;
          }
          if (c) setPx(px + dx, py + dy - lift, c);
        }
      }
    };

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        const px = cols[c];
        const py = rows[r];
        const isPopped = (r === 0 && c === 1);
        if (isPopped && popPx > 0) {
          // Dark cavity revealed underneath pushed-out top-right pill
          for (let dy = -7; dy <= 7; dy++) {
            for (let dx = -7; dx <= 7; dx++) {
              const d = Math.hypot(dx, dy);
              if (d <= pr + 0.5) {
                setPx(px + dx, py + dy, d > pr - 1.2 ? 12 : 11);
              }
            }
          }
          drawPill(px, py, popPx);
        } else {
          drawPill(px, py, 0);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return blisterpack_16bit;
},
function(){
const ecgmonitor_16bit = (() => {
  // 心電図モニター　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 20, 40],      // 1: dark outline
    [130, 146, 178],   // 2: body deep gray-blue
    [182, 196, 224],   // 3: body shade
    [226, 234, 248],   // 4: white bezel main
    [255, 255, 255],   // 5: pure white highlight
    [14, 26, 56],      // 6: deep navy screen bg
    [24, 48, 86],      // 7: subtle grid line
    [18, 128, 72],     // 8: green trace dim
    [42, 214, 112],    // 9: green trace bright
    [142, 255, 174],   // 10: green pulse lead glow
    [228, 255, 236],   // 11: leading spark dot
    [172, 24, 44],     // 12: heart dark red
    [242, 48, 66],     // 13: heart bright red
    [255, 134, 136],   // 14: heart highlight
    [76, 88, 118],     // 15: bottom button dark
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function rect(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) setPx(x, y, c);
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
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // Heartbeat ECG curve offset from baseline (x norm 0..1)
  function ecgY(u) {
    if (u > 0.14 && u < 0.24) return -3 * Math.sin(((u - 0.14) / 0.10) * Math.PI); // P wave
    if (u >= 0.34 && u < 0.38) return 4 * ((u - 0.34) / 0.04); // Q dip
    if (u >= 0.38 && u < 0.43) return 4 - 22 * ((u - 0.38) / 0.05); // R spike peak!
    if (u >= 0.43 && u < 0.48) return -18 + 25 * ((u - 0.43) / 0.05); // S drop
    if (u >= 0.48 && u < 0.53) return 7 - 7 * ((u - 0.48) / 0.05); // return
    if (u >= 0.64 && u < 0.78) return -5 * Math.sin(((u - 0.64) / 0.14) * Math.PI); // T wave
    return 0;
  }

  const heartBig = [
    ".rr.rr.",
    "rHRrRRr",
    "rRRRRRR",
    ".rRRRd.",
    "..rRd..",
    "...d..."
  ];
  const heartSmall = [
    ".r.r.",
    "rHRRr",
    ".RRd.",
    "..d.."
  ];

  function drawHeart(cx, cy, big) {
    const spr = big ? heartBig : heartSmall;
    const ox = cx - Math.floor(spr[0].length / 2);
    const oy = cy - Math.floor(spr.length / 2);
    for (let y = 0; y < spr.length; y++) {
      for (let x = 0; x < spr[y].length; x++) {
        const ch = spr[y][x];
        if (ch === ".") continue;
        const c = ch === "H" ? 14 : ch === "d" ? 12 : 13;
        setPx(ox + x, oy + y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Compact monitor housing (x: 6..63, y: 11..56)
    for (let y = 11; y <= 55; y++) {
      for (let x = 6; x <= 63; x++) {
        const dx = Math.min(x - 6, 63 - x);
        const dy = Math.min(y - 11, 55 - y);
        if (dx + dy < 3) continue;
        let c = 4;
        if (y >= 53 || x >= 61) c = 2;
        else if (y >= 50 || x >= 59) c = 3;
        else if (y <= 13 || x <= 8) c = 5;
        setPx(x, y, c);
      }
    }
    // Small sturdy feet below bezel
    rect(13, 56, 21, 58, 2);
    rect(13, 56, 19, 56, 3);
    rect(48, 56, 56, 58, 2);
    rect(48, 56, 54, 56, 3);

    // Dark recessed bezel framing the deep navy display
    const sx0 = 11, sy0 = 16, sx1 = 58, sy1 = 44;
    rect(sx0 - 1, sy0 - 1, sx1 + 1, sy1 + 1, 2);
    rect(sx0, sy0, sx1, sy1, 6);

    // Subtle dark-blue grid lines inside display
    for (let y = sy0 + 4; y < sy1; y += 6) {
      for (let x = sx0; x <= sx1; x += 2) setPx(x, y, 7);
    }
    for (let x = sx0 + 6; x < sx1; x += 6) {
      for (let y = sy0; y <= sy1; y += 2) setPx(x, y, 7);
    }

    // Green ECG waveform sweeping left-to-right; lead head around peak at t=0
    const span = sx1 - sx0 + 1;
    const headIdx = (Math.floor((t / N) * span) + 21) % span;
    const baseY = 34;

    let prevY = baseY;
    for (let i = 0; i < span; i++) {
      const u = i / span;
      const py = Math.max(sy0 + 2, Math.min(sy1 - 2, Math.round(baseY + ecgY(u))));
      const dist = (headIdx - i + span) % span;
      let c = 8;
      if (dist <= 2) c = 11;
      else if (dist <= 10) c = 10;
      else if (dist <= 26) c = 9;
      else if (dist > 36) c = 0; // dark trailing erase gap ahead of sweep

      if (c) {
        const x = sx0 + i;
        const yMin = i === 0 ? py : Math.min(py, prevY);
        const yMax = i === 0 ? py : Math.max(py, prevY);
        for (let y = yMin; y <= yMax; y++) {
          setPx(x, y, c);
          if (dist <= 12 && y < sy1 - 1) setPx(x, y + 1, dist <= 3 ? 10 : 8);
        }
      }
      prevY = py;
    }

    // Small red heart in top-right of screen, pulsing when sweep passes peak
    const beat = (headIdx >= 16 && headIdx <= 28);
    drawHeart(51, 22, beat);

    // Subtle decorative control buttons & indicator light along bottom white bezel
    rect(13, 48, 17, 50, 9);
    setPx(13, 48, 10);
    for (const bx of [26, 33, 40]) {
      rect(bx, 48, bx + 3, 50, 15);
      setPx(bx, 48, 3);
      setPx(bx + 1, 48, 4);
    }
    rect(50, 47, 56, 51, 3);
    rect(51, 48, 55, 50, 15);
    setPx(52, 48, 4);

    flush();
    return canvas;
  };
})();
return ecgmonitor_16bit;
},
function(){
const medicinebottle_16bit = (() => {
  // 薬瓶　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 22],      // 1: dark outline
    [94, 42, 16],      // 2: amber deep
    [152, 72, 20],     // 3: amber mid-dark
    [212, 114, 28],    // 4: amber warm mid
    [244, 168, 56],    // 5: amber bright
    [255, 226, 128],   // 6: amber glow highlight
    [255, 255, 255],   // 7: pure white glint / label core
    [224, 232, 246],   // 8: white label shade
    [164, 178, 204],   // 9: white cap deep shade
    [198, 210, 232],   // 10: white cap mid shade
    [118, 52, 16],     // 11: inner liquid shadow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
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
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const tilt = 0.085 * Math.cos(phase);
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 34, cy = 36;
    const specShift = Math.sin(phase) * 3.0;
    const innerShift = -Math.sin(phase) * 2.5;

    for (let sy = 2; sy < S - 2; sy++) {
      for (let sx = 2; sx < S - 2; sx++) {
        const dx = sx - cx;
        const dy = sy - cy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        let c = 0;

        // Child-safety ridged white cap (ly: -28..-19)
        if (ly >= -28 && ly <= -18.5 && Math.abs(lx) <= 10.5) {
          const ridge = Math.abs((lx * 1.1) % 3) < 0.7;
          if (ly < -26.2) c = lx > 5 ? 10 : 7;
          else if (ly > -20.2) c = lx > 3 ? 9 : 10;
          else if (lx > 6.5) c = ridge ? 9 : 10;
          else if (lx > 1) c = ridge ? 10 : 8;
          else if (lx < -7) c = 7;
          else c = ridge ? 8 : 7;
          if (Math.abs(ly + 19.2) < 0.7) c = 9;
        }
        // Short amber neck below cap (ly: -18.5..-13)
        else if (ly > -18.5 && ly <= -12.5 && Math.abs(lx) <= 8.0) {
          c = lx < -3 ? 5 : lx > 4 ? 2 : 4;
          if (ly < -16.8) c = 2;
        }
        // Rounded amber glass prescription bottle body
        else if (ly > -12.5 && ly <= 25.5) {
          let hw = 18.0;
          if (ly < -1.0) {
            const u = (ly + 12.5) / 11.5;
            hw = 8.0 + 10.0 * Math.sqrt(Math.max(0, 1 - (1 - u) * (1 - u)));
          } else if (ly > 19.5) {
            const u = (ly - 19.5) / 6.0;
            hw = 18.0 - 4.0 * u * u;
          }
          if (Math.abs(lx) <= hw) {
            const nx = lx / hw;
            c = 4;
            if (nx < -0.68) c = 5;
            else if (nx > 0.65 || ly > 23.0) c = 2;
            else if (nx > 0.35 || ly > 20.5) c = 3;

            // Swaying dark round interior liquid/pill shadow inside bottom
            if (Math.hypot(lx - innerShift, ly - 15.0) < 9.0 && ly > 10.5) {
              c = 11;
            }
            if (Math.hypot(lx - innerShift + 2, ly - 16.0) < 4.5 && ly > 11.0) {
              c = 2;
            }

            // Clean blank white label across belly (no text, no symbols)
            if (ly >= -1.5 && ly <= 13.0 && Math.abs(lx) <= hw - 1.5) {
              if (ly < -0.5 || ly > 12.0) c = 8;
              else if (nx > 0.58) c = 9;
              else if (nx > 0.28) c = 8;
              else c = 7;
            }

            // Glossy white sliding reflection highlight along amber shoulder/glass
            if (ly >= -11.0 && ly <= -2.0 && Math.abs(lx + 7.5 - specShift) < 2.2) {
              c = Math.abs(lx + 7.5 - specShift) < 1.1 ? 7 : 6;
            }
            if (ly >= 14.0 && ly <= 21.0 && Math.abs(lx + 8.5 - specShift * 0.6) < 1.8) {
              c = 6;
            }
            if (ly >= 0 && ly <= 11.0 && Math.abs(lx + 11.0 - specShift * 0.3) < 1.2) {
              c = 8;
            }
          }
        }

        if (c) setPx(sx, sy, c);
      }
    }

    flush();
    return canvas;
  };
})();
return medicinebottle_16bit;
}
]);
