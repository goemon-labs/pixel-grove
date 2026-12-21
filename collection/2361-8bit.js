window.pixelBatch("2361-8bit",[
function(){
const themetoggle_8bit = (() => {
  // 明暗テーマ切替　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    d0: "#2e84d4", d1: "#5ebefa", d2: "#9ee0ff",
    m0: "#23528c", m1: "#3c6cb0", m2: "#6c98d4",
    n0: "#0f1634", n1: "#1b2654", n2: "#33447c",
    w: "#ffffff", c: "#dce8f8", s: "#8ea2c8",
    g0: "#a85e08", g1: "#ea9c10", g2: "#ffd428"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let mode;
    if (u < 0.14) mode = 0;
    else if (u < 0.44) mode = ease((u - 0.14) / 0.30);
    else if (u < 0.64) mode = 1;
    else if (u < 0.94) mode = 1 - ease((u - 0.64) / 0.30);
    else mode = 0;

    // Discrete 3-state track tint (day -> mid -> night)
    const trkLo = mode < 0.35 ? "d0" : mode < 0.65 ? "m0" : "n0";
    const trkMid = mode < 0.35 ? "d1" : mode < 0.65 ? "m1" : "n1";
    const trkHi = mode < 0.35 ? "d2" : mode < 0.65 ? "m2" : "n2";

    // Capsule track x=2..19 (18px = 81.8%), y=6..15 (10px tall)
    for (let y = 6; y <= 15; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = x < 6 ? 6 - x : x > 15 ? x - 15 : 0;
        const dy = y < 10.5 ? 10.5 - y : y - 10.5;
        if (dx * dx + dy * dy > 22) continue;
        let ch = trkMid;
        if (y <= 7) ch = trkLo;
        else if (y >= 14) ch = trkHi;
        px(x, y, ch);
      }
    }

    // Day cloud puff on right / night stars on left
    if (mode < 0.5) {
      px(14, 12, "w"); px(15, 11, "w"); px(16, 11, "w"); px(15, 12, "w"); px(16, 12, "w"); px(17, 12, "c");
      px(14, 13, "c"); px(15, 13, "c"); px(16, 13, "c"); px(17, 13, "c");
    } else {
      px(5, 8, "g2"); px(7, 12, "g1"); px(8, 9, "g2"); px(4, 11, "c");
    }

    // White glossy sliding knob (r=3.5, glides from x=6.5 -> x=14.5)
    const kx = 6.5 + mode * 8;
    const ky = 10.5;
    for (let y = 6; y <= 15; y++) {
      for (let x = 2; x <= 19; x++) {
        const d = Math.hypot(x - kx, y - ky);
        if (d > 3.7) continue;
        const nx = (x - kx) / 3.7;
        const ny = (y - ky) / 3.7;
        let ch = "c";
        if (nx > 0.35 || ny > 0.45) ch = "s";
        else if (nx < -0.15 && ny < -0.15) ch = "w";
        px(x, y, ch);
      }
    }

    // Sun (day) or crescent moon (night) emblem centered inside knob
    const ekx = Math.round(kx);
    const eky = 10;
    if (mode < 0.5) {
      // Sun with rays
      px(ekx, eky, "g2"); px(ekx - 1, eky, "g1"); px(ekx + 1, eky, "g1");
      px(ekx, eky - 1, "g1"); px(ekx, eky + 1, "g1");
      px(ekx - 2, eky, "g1"); px(ekx + 2, eky, "g1");
      px(ekx, eky - 2, "g1"); px(ekx, eky + 2, "g0");
    } else {
      // Golden crescent moon
      px(ekx, eky - 2, "g2"); px(ekx - 1, eky - 1, "g2"); px(ekx - 2, eky, "g1");
      px(ekx - 1, eky, "g1"); px(ekx - 1, eky + 1, "g1"); px(ekx, eky + 2, "g0");
      px(ekx + 1, eky + 1, "g0");
    }

    return canvas;
  };
})();
return themetoggle_8bit;
},
function(){
const toastnotice_8bit = (() => {
  // トースト通知　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    n0: "#121a34", n1: "#202e58", n2: "#3f5690", n3: "#6882be",
    a0: "#168648", a1: "#3ed676",
    g0: "#105c2e", g1: "#22b456", g2: "#6eeea0", g3: "#d8ffdf",
    w0: "#9eb4d6", w1: "#dde8f8", w2: "#ffffff"
  };

  function px(x, y, ch) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x, y, w, h, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, w, h);
  }

  function easeOutBack(u) {
    const c1 = 1.7, c3 = c1 + 1;
    const x = Math.max(0, Math.min(1, u));
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  function ease(u) {
    const x = Math.max(0, Math.min(1, u));
    return x * x * (3 - 2 * x);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    // Match 16bit offset so frame=0 shows toast risen with gleaming check
    const u = ((t / N) + 0.42) % 1;

    let rise = 1, flash = 0;
    if (u < 0.24) rise = easeOutBack(u / 0.24);
    else if (u < 0.62) {
      rise = 1;
      if (u >= 0.28 && u <= 0.56) flash = Math.sin(((u - 0.28) / 0.28) * Math.PI);
    } else if (u < 0.86) rise = 1 - ease((u - 0.62) / 0.24);
    else rise = 0;

    const oy = Math.round((1 - rise) * 4);
    const y0 = Math.max(4, 6 + oy); // height 9 -> y=6..14 risen, 10..18 down

    // Navy rounded card x=2..19 (18px = 81.8%)
    rect(3, y0, 16, 9, "n1");
    rect(2, y0 + 1, 18, 7, "n1");
    rect(3, y0, 16, 1, "n2");
    rect(4, y0, 10, 1, "n3");
    rect(3, y0 + 8, 16, 1, "n0");
    rect(2, y0 + 7, 18, 1, "n0");

    // Left emerald accent edge strip
    rect(2, y0 + 2, 1, 3, "a1");
    rect(2, y0 + 5, 1, 2, "a0");

    // Green check circle (5x5 rounded) centered at x=7, y=y0+4 — keep body rich green so white check pops!
    const cy = y0 + 4;
    const rim = flash > 0.25 ? "g3" : "g2";
    rect(6, cy - 2, 3, 5, "g1");
    rect(5, cy - 1, 5, 3, "g1");
    px(6, cy - 2, rim); px(5, cy - 1, rim); px(7, cy - 2, rim);
    px(8, cy + 2, "g0"); px(9, cy + 1, "g0"); px(7, cy + 2, "g0");

    // White checkmark inside circle
    px(6, cy, "w2"); px(7, cy + 1, "w2"); px(8, cy, "w2"); px(9, cy - 1, "w2");

    // Two white horizontal placeholder bars on right
    rect(12, y0 + 2, 6, 2, "w1");
    rect(12, y0 + 2, 6, 1, "w2");
    rect(12, y0 + 5, 4, 2, "w0");
    rect(12, y0 + 5, 4, 1, "w1");

    // Small sparkle pixel above check badge during flash
    if (flash > 0.4 && y0 >= 5) {
      px(9, y0 - 2, "w2");
      px(8, y0 - 2, "g3"); px(10, y0 - 2, "g3");
      px(9, y0 - 3, "g3"); px(9, y0 - 1, "g3");
    }

    return canvas;
  };
})();
return toastnotice_8bit;
},
function(){
const spinnerdots_8bit = (() => {
  // ドット読み込み　12fps・36コマ
  const S = 23;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    b0: "#143e96", b1: "#2476e8", b2: "#5ec0ff", c: "#b8f0ff", w: "#ffffff",
    s0: "#7a92bc", s1: "#a6b8d8"
  };

  function px(x, y, ch) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 3 bouncing blue spheres: x=4, 11, 18 (diameter 5 -> span x=2..20 = 19px = 82.6%)
    const xs = [4, 11, 18];
    const baseY = 14;

    for (let i = 0; i < 3; i++) {
      let ph = (t / N) - i * 0.20;
      ph = ((ph % 1) + 1) % 1;
      const jump = ph < 0.46 ? Math.sin((ph / 0.46) * Math.PI) : 0;
      const cx = xs[i];
      const cy = Math.round(baseY - jump * 6);

      // Soft ground shadow oval
      const wide = jump < 0.5;
      if (wide) {
        px(cx - 1, baseY + 4, "s1"); px(cx, baseY + 4, "s0"); px(cx + 1, baseY + 4, "s1");
      } else {
        px(cx, baseY + 4, "s1");
      }

      // Chunky 5x5 rounded glossy sphere
      const peak = jump > 0.72;
      const hi = jump > 0.35;
      const body = peak ? "c" : hi ? "b2" : "b1";
      const shd = hi ? "b1" : "b0";
      const glint = peak ? "w" : hi ? "w" : "c";

      // Top & bottom 3px rows
      px(cx - 1, cy - 2, hi ? "c" : "b2"); px(cx, cy - 2, hi ? "c" : "b2"); px(cx + 1, cy - 2, body);
      px(cx - 1, cy + 2, shd); px(cx, cy + 2, shd); px(cx + 1, cy + 2, "b0");
      // Middle 5x3 block
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          let ch = body;
          if (dx === -1 && dy === -1) ch = glint;
          else if (dx === 2 || (dy === 1 && dx >= 1)) ch = shd;
          else if (dx === -2 && dy === -1) ch = hi ? "c" : "b2";
          px(cx + dx, cy + dy, ch);
        }
      }
    }

    return canvas;
  };
})();
return spinnerdots_8bit;
},
function(){
const spinnerorbit_8bit = (() => {
  // 軌道スピナー　12fps・48コマ
  const S = 23;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    n0: "#162448", n1: "#2a4482", n2: "#5a7bc0",
    c0: "#1462a6", c1: "#32a4e8", c2: "#8ce0ff",
    g: "#d0f6ff", w: "#ffffff"
  };

  function angDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function px(x, y, ch) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cx = 11, cy = 11;
    const rOut = 8.1; // span ~x=2..20 (19px = 82.6%)
    const rIn = 4.6;
    const aOut = -Math.PI * 0.35 + ph;
    const aIn = Math.PI * 0.75 - ph;

    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);

        // Outer navy ring with short clockwise comet trail
        if (Math.abs(d - rOut) <= 0.72) {
          let ch = dy < -4 ? "n2" : dy > 3 ? "n0" : "n1";
          const tr = angDiff(aOut, a);
          if (tr >= 0 && tr < 0.75) ch = tr < 0.30 ? "c2" : "c1";
          px(x, y, ch);
        }

        // Inner cyan ring with short counter-clockwise comet trail
        if (Math.abs(d - rIn) <= 0.72) {
          let ch = dy < -1 ? "c2" : dy > 2 ? "c0" : "c1";
          const tr = angDiff(a, aIn);
          if (tr >= 0 && tr < 0.80) ch = tr < 0.32 ? "g" : "c2";
          px(x, y, ch);
        }
      }
    }

    // Center jewel dot
    px(cx, cy, "c2");
    px(cx + 1, cy, "c0");
    px(cx, cy + 1, "n1");

    // Two orbiting white luminous orbs
    const orbs = [
      [Math.round(cx + Math.cos(aOut) * rOut), Math.round(cy + Math.sin(aOut) * rOut)],
      [Math.round(cx + Math.cos(aIn) * rIn), Math.round(cy + Math.sin(aIn) * rIn)]
    ];
    for (const [ox, oy] of orbs) {
      px(ox - 1, oy, "g"); px(ox + 1, oy, "g");
      px(ox, oy - 1, "g"); px(ox, oy + 1, "g");
      px(ox, oy, "w");
    }

    return canvas;
  };
})();
return spinnerorbit_8bit;
},
function(){
const spinnerbars_8bit = (() => {
  // バー読み込み　12fps・36コマ
  const S = 23;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    b0: "#145096", b1: "#2292de", b2: "#58ccff", c: "#bdf0ff", w: "#ffffff"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 5 vertical aqua bars: x=2, 6, 10, 14, 18 (width 3px, gap 1px -> x=2..20 = 19px = 82.6%)
    const barXs = [2, 6, 10, 14, 18];
    for (let i = 0; i < 5; i++) {
      let ph = (t / N) - i * 0.14;
      ph = ((ph % 1) + 1) % 1;
      const wave = Math.pow(0.5 + 0.5 * Math.cos(ph * Math.PI * 2), 1.6);
      const hh = Math.round(2.5 + wave * 6.5); // half-height 3..9 -> height 7..19
      const x0 = barXs[i];
      const y0 = 11 - hh;
      const y1 = 11 + hh;
      const body = wave > 0.72 ? "c" : wave > 0.42 ? "b2" : "b1";
      const hi = wave > 0.55 ? "w" : "c";
      const shd = wave > 0.55 ? "b1" : "b0";

      for (let y = y0; y <= y1; y++) {
        if (y === y0) {
          px(x0, y, hi); px(x0 + 1, y, hi); px(x0 + 2, y, body);
        } else if (y === y1) {
          px(x0, y, shd); px(x0 + 1, y, shd); px(x0 + 2, y, "b0");
        } else {
          px(x0, y, hi); px(x0 + 1, y, body); px(x0 + 2, y, shd);
        }
      }
      if (wave > 0.65) {
        px(x0, y0 + 1, "w");
        px(x0, y0 + 2, "w");
      }
    }

    return canvas;
  };
})();
return spinnerbars_8bit;
},
function(){
const spinnerpulse_8bit = (() => {
  // パルス待機　12fps・48コマ
  const S = 23;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    c0: "#16449e", c1: "#2682e8", c2: "#7cd0ff", w: "#ffffff",
    r0: "#289ee8", r1: "#62c2f6", r2: "#98ccf0", r3: "#b4d4ea"
  };

  function px(x, y, ch) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const cx = 11, cy = 11;

    // Two expanding aqua wave rings (opaque colors stepping lighter with distance)
    const rings = [
      (t / N + 0.16) % 1,
      (t / N + 0.66) % 1
    ];

    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);

        for (const p of rings) {
          const r = 3.8 + p * 5.6; // expands 3.8 -> 9.4 (max diam ~19px = 82.6%)
          if (Math.abs(d - r) <= 0.72) {
            const ch = p < 0.28 ? "r0" : p < 0.55 ? "r1" : p < 0.78 ? "r2" : "r3";
            px(x, y, ch);
          }
        }

        // Solid pulsing blue core at center (crisp bright sphere)
        const pulse = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 4);
        const coreR = 2.6 + pulse * 0.45;
        if (d <= coreR) {
          let ch = "c1";
          if (dx === -1 && dy === -1) ch = "w";
          else if (dx <= 0 && dy <= 0 && d < 2.2) ch = "c2";
          else if (dx >= 2 || dy >= 2) ch = "c0";
          px(x, y, ch);
        }
      }
    }

    return canvas;
  };
})();
return spinnerpulse_8bit;
},
function(){
const skeletonui_8bit = (() => {
  // 骨格プレビュー　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    b0: "#687ea4", b1: "#9eb2d0",
    c0: "#c4d2e8", c1: "#e6eef8", c2: "#f6f9ff",
    s0: "#63779c", s1: "#8ca0c2", s2: "#aebfd9",
    h: "#e8f2ff", w: "#ffffff"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sweep = 1 + ((t / N) + 0.35) % 1 * 34; // glides bottom-left -> top-right

    // Rounded pale card x=2..19 (18px = 81.8%), y=5..16 (12px)
    for (let y = 5; y <= 16; y++) {
      for (let x = 2; x <= 19; x++) {
        // Clip 1px corners
        if ((x === 2 || x === 19) && (y === 5 || y === 16)) continue;
        let ch = "c1";
        if (y === 5) ch = "c2";
        else if (y === 16) ch = "b0";
        else if (x === 19) ch = "b1";
        else if (y === 15) ch = "c0";

        // Left rounded gray square (x=4..9, y=8..13)
        let onShape = false;
        if (x >= 4 && x <= 9 && y >= 8 && y <= 13) {
          onShape = true;
          ch = (y === 13 || x === 9) ? "s0" : (y === 8 || x === 4) ? "s2" : "s1";
        }
        // Top right horizontal bar (x=11..17, y=8..9)
        else if (x >= 11 && x <= 17 && y >= 8 && y <= 9) {
          onShape = true;
          ch = y === 9 ? "s0" : "s1";
        }
        // Bottom right shorter horizontal bar (x=11..15, y=12..13)
        else if (x >= 11 && x <= 15 && y >= 12 && y <= 13) {
          onShape = true;
          ch = y === 13 ? "s0" : "s1";
        }

        // Diagonal white shimmer sweeping bottom-left -> top-right
        const d = Math.abs((x + (S - y) * 0.72) - sweep);
        if (d < 1.6) ch = "w";
        else if (d < 3.0) ch = onShape ? "c2" : "h";

        px(x, y, ch);
      }
    }

    return canvas;
  };
})();
return skeletonui_8bit;
},
function(){
const commandpalette_8bit = (() => {
  // コマンド検索窓　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    n0: "#121a34", n1: "#202e58", n2: "#3c528c", n3: "#6882be",
    well: "#0d1428",
    c0: "#1a6ab8", c1: "#4ec2ff", c2: "#c2f2ff", w: "#ffffff",
    b0: "#5e74a4", b1: "#a6badc",
    a0: "#1c54b4", a1: "#2e84ee", a2: "#7cd0ff"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x, y, w, h, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    let glassFlash = false, activeRow = -1;
    if (t < 10) { glassFlash = t < 7; activeRow = 0; }
    else if (t < 22) activeRow = 1;
    else if (t < 34) activeRow = 2;

    // Navy rounded panel x=2..19 (18px = 81.8%), y=2..19 (18px)
    rect(3, 2, 16, 18, "n1");
    rect(2, 3, 18, 16, "n1");
    rect(3, 2, 16, 1, "n2");
    rect(4, 2, 9, 1, "n3");
    rect(3, 19, 16, 1, "n0");
    rect(2, 18, 18, 1, "n0");

    // Recessed search well y=4..8
    rect(4, 4, 14, 5, "well");
    // Separator line
    rect(3, 9, 16, 1, "n0");

    // Crisp hollow cyan magnifying glass on left of search bar
    const g = glassFlash ? "c2" : "c1";
    const gl = glassFlash ? "w" : "c2";
    px(5, 4, gl); px(6, 4, g);
    px(4, 5, gl); px(5, 5, "well"); px(6, 5, "well"); px(7, 5, g);
    px(4, 6, g); px(5, 6, "well"); px(6, 6, "well"); px(7, 6, g);
    px(5, 7, g); px(6, 7, "c0");
    px(7, 7, "c0"); px(8, 8, g);

    // Subtle placeholder bar beside magnifying glass (no text)
    rect(10, 6, 7, 1, "b1");
    rect(10, 7, 7, 1, "b0");

    // 3 stacked horizontal command bars
    const ys = [11, 14, 17];
    const ws = [11, 9, 7];
    for (let r = 0; r < 3; r++) {
      const y = ys[r];
      const act = r === activeRow;
      if (act) {
        rect(4, y - 1, 14, 3, "a0");
        rect(4, y - 1, 14, 1, "a1");
        rect(5, y, ws[r], 1, "w");
      } else {
        rect(5, y, ws[r], 1, "b1");
        rect(5, y + 1, ws[r], 1, "b0");
      }
    }

    return canvas;
  };
})();
return commandpalette_8bit;
},
function(){
const breadcrumb_8bit = (() => {
  // パンくず階層　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    b0: "#12388e", b1: "#2068d8", b2: "#4ca6f8", b3: "#8ed4ff", w: "#ffffff",
    c0: "#2e4884", c1: "#587ec0"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(u, c, w) {
    let d = Math.abs(u - c);
    d = Math.min(d, 1 - d);
    return d >= w ? 0 : 0.5 * (1 + Math.cos((d / w) * Math.PI));
  }

  function box(x0, lit) {
    const sy = lit > 0.5 ? -1 : 0;
    const y0 = 8 + sy;
    const body = lit > 0.7 ? "b3" : lit > 0.3 ? "b2" : "b1";
    const hi = lit > 0.35 ? "b3" : "b2";
    const lo = lit > 0.5 ? "b1" : "b0";
    for (let y = 0; y < 6; y++) {
      for (let x = 0; x < 4; x++) {
        let ch = body;
        if (y === 0) ch = hi;
        else if (y === 5) ch = lo;
        else if (x === 0 && y < 4) ch = hi;
        else if (x === 3 && y > 1) ch = lo;
        px(x0 + x, y0 + y, ch);
      }
    }
    px(x0 + 1, y0 + 1, "w");
    px(x0 + 2, y0 + 1, lit > 0.5 ? "w" : "b3");
  }

  function chevron(cx, lit) {
    const ch = lit > 0.4 ? "b3" : "c1";
    const sh = lit > 0.4 ? "b2" : "c0";
    px(cx, 9, ch);
    px(cx + 1, 10, ch);
    px(cx + 2, 11, ch);
    px(cx + 1, 12, sh);
    px(cx, 13, sh);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.72) % 1;

    const all = pulse(u, 0.74, 0.16);
    const l0 = Math.max(pulse(u, 0.14, 0.12), all);
    const c0 = Math.max(pulse(u, 0.28, 0.10), all);
    const l1 = Math.max(pulse(u, 0.42, 0.12), all);
    const c1 = Math.max(pulse(u, 0.54, 0.10), all);
    const l2 = Math.max(pulse(u, 0.64, 0.12), all);

    // 3 boxes x=2..5, 9..12, 16..19 (18px = 81.8%) with 2 right-pointing chevrons
    box(2, l0);
    chevron(6, c0);
    box(9, l1);
    chevron(13, c1);
    box(16, l2);

    return canvas;
  };
})();
return breadcrumb_8bit;
},
function(){
const tabgroup_8bit = (() => {
  // タブ見出し群　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    t0: "#4c6294", t1: "#7d92be", t2: "#aec0e2",
    a0: "#c2ddf8", a1: "#e6f4ff", w: "#ffffff",
    d: "#326cd6",
    r0: "#24325e", r1: "#5870a2",
    u0: "#1a62cc", u1: "#38a4f6", u2: "#a8e8ff"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;

    let pos = 0;
    if (u < 0.18) pos = 0;
    else if (u < 0.34) pos = ease((u - 0.18) / 0.16);
    else if (u < 0.52) pos = 1;
    else if (u < 0.68) pos = 1 + ease((u - 0.52) / 0.16);
    else if (u < 0.84) pos = 2;
    else pos = 2 * (1 - ease((u - 0.84) / 0.16));

    // 3 tabs spanning x=2..19 (18px = 81.8%)
    const tabXs = [2, 8, 14];
    for (let i = 0; i < 3; i++) {
      const act = Math.max(0, 1 - Math.abs(pos - i) * 1.4);
      const lift = Math.round(act * 2);
      const tx0 = tabXs[i];
      const ty0 = 8 - lift;
      const isLit = act > 0.5;

      for (let y = ty0; y <= 13; y++) {
        for (let x = tx0; x < tx0 + 6; x++) {
          if (y === ty0 && (x === tx0 || x === tx0 + 5)) continue;
          let ch;
          if (isLit) {
            ch = y === ty0 ? "w" : x === tx0 + 5 ? "a0" : "a1";
            if (y === ty0 + 2 && x >= tx0 + 1 && x <= tx0 + 4) ch = "d";
          } else {
            ch = y === ty0 ? "t2" : x === tx0 + 5 ? "t0" : "t1";
            if (y === ty0 + 2 && x >= tx0 + 1 && x <= tx0 + 4) ch = "t0";
          }
          px(x, y, ch);
        }
      }
    }

    // Bottom horizontal rail x=2..19, y=14..15
    ctx.fillStyle = PAL.r1;
    ctx.fillRect(2, 14, 18, 1);
    ctx.fillStyle = PAL.r0;
    ctx.fillRect(2, 15, 18, 1);

    // Smoothly sliding glowing blue underline under active tab
    const ux0 = Math.round(2 + pos * 6);
    ctx.fillStyle = PAL.u2;
    ctx.fillRect(ux0, 14, 6, 1);
    ctx.fillStyle = PAL.u1;
    ctx.fillRect(ux0, 15, 6, 1);
    px(ux0 + 5, 15, "u0");

    return canvas;
  };
})();
return tabgroup_8bit;
}
]);
