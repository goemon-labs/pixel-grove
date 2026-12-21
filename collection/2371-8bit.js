window.pixelBatch("2371-8bit",[
function(){
const modalpopup_8bit = (() => {
  // ポップアップ窓　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    k0: "#7e8eab", k1: "#adb8ce", k2: "#cbd4e4",
    sh: "#4d5c80",
    m0: "#8ca0c4", m1: "#d8e4f6", m2: "#f8fbff",
    h0: "#1a4ba4", h1: "#2a78e8", h2: "#70c0ff",
    b: "#a4b8d8",
    g: "#ffc648", w: "#ffffff"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const pop = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 2);

    // 1. Rear pale-gray backdrop frame x=2..19, y=2..19 (18px = 81.8%)
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        if ((x === 2 || x === 19) && (y === 2 || y === 19)) continue;
        let ch = "k1";
        if (y <= 3 || y === 19 || x === 19) ch = "k0";
        else if (y === 4 || x === 2) ch = "k2";
        px(x, y, ch);
      }
    }

    // 2. Foreground modal panel scaling slightly forward/back
    const hw = pop > 0.5 ? 6 : 5; // width 13 or 11
    const hh = pop > 0.5 ? 5 : 4; // height 11 or 9
    const mx0 = 10 - hw + 1;
    const mx1 = 10 + hw;
    const my0 = 11 - hh;
    const my1 = 11 + hh;

    // Cast shadow beneath modal
    ctx.fillStyle = PAL.sh;
    ctx.fillRect(mx0 + 1, my0 + 1, mx1 - mx0 + 1, my1 - my0 + 1);

    // Crisp white popup with blue header band
    const hdrBot = my0 + 2;
    for (let y = my0; y <= my1; y++) {
      for (let x = mx0; x <= mx1; x++) {
        let ch = "m2";
        if (y <= hdrBot) {
          ch = y === my0 ? "h2" : y === hdrBot ? "h0" : "h1";
        } else {
          if (y === my1) ch = "m0";
          else if (x === mx1) ch = "m1";
          // Content placeholder lines & button
          if (y === hdrBot + 2 && x >= mx0 + 2 && x <= mx1 - 2) ch = "b";
          else if (y === hdrBot + 4 && x >= mx0 + 2 && x <= mx1 - 4) ch = "b";
          else if (y >= my1 - 2 && y <= my1 - 1 && x >= mx1 - 4 && x <= mx1 - 2) ch = "h1";
        }
        px(x, y, ch);
      }
    }

    // Top-right small glowing dot in blue header
    px(mx1 - 1, my0 + 1, pop > 0.55 ? "w" : "g");
    if (pop > 0.72) {
      px(mx1 - 1, my0, "w");
      px(mx1, my0 + 1, "w");
    }

    return canvas;
  };
})();
return modalpopup_8bit;
},
function(){
const tooltipbubble_8bit = (() => {
  // 補足ツールチップ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    n0: "#121a34", n1: "#202e58", n2: "#3f5690", n3: "#6c86c2",
    w0: "#9ab2d4", w1: "#dde8f8", w2: "#ffffff",
    sh: "#8ca2c8"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x, y, w, h, ch) {
    if (w <= 0 || h <= 0) return;
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, w, h);
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.56) % 1;

    let fl = 0, b1 = 0, b2 = 0;
    if (u < 0.25) { fl = ease(u / 0.25); b1 = ease((u - 0.08) / 0.16); }
    else if (u < 0.72) { fl = 1 + Math.sin((u - 0.25) / 0.47 * Math.PI) * 0.2; b1 = 1; b2 = ease((u - 0.26) / 0.18); }
    else { const k = 1 - ease((u - 0.72) / 0.28); fl = k; b1 = k; b2 = k; }

    const lift = Math.round(fl * 2);
    const y0 = 6 - lift; // y=4..11 when lifted, 6..13 resting

    // Ground shadow oval below tail
    const sw = fl > 0.5 ? 4 : 6;
    rect(11 - (sw >> 1), 18, sw, 1, "sh");

    // Navy rounded speech bubble x=2..19 (18px = 81.8%)
    rect(3, y0, 16, 8, "n1");
    rect(2, y0 + 1, 18, 6, "n1");
    rect(3, y0, 16, 1, "n2");
    rect(4, y0, 10, 1, "n3");
    rect(3, y0 + 7, 16, 1, "n0");
    rect(2, y0 + 6, 18, 1, "n0");

    // Downward small triangular tail foot centered at x=10..11
    rect(9, y0 + 8, 4, 1, "n1");
    rect(10, y0 + 9, 2, 1, "n0");
    px(10, y0 + 10, "n0");
    px(12, y0 + 8, "n0");

    // Two white horizontal placeholder bars revealing left -> right
    const w1 = Math.round(12 * b1);
    if (w1 > 0) {
      rect(5, y0 + 2, w1, 1, "w2");
      rect(5, y0 + 3, w1, 1, "w1");
    }
    const w2 = Math.round(8 * b2);
    if (w2 > 0) {
      rect(5, y0 + 5, w2, 1, "w0");
    }

    return canvas;
  };
})();
return tooltipbubble_8bit;
},
function(){
const chipbadge_8bit = (() => {
  // タグチップ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    c0: "#165c9e", c1: "#2ea8e8", c2: "#7cd8ff", c3: "#d2f5ff", w: "#ffffff",
    d0: "#14508c", b0: "#1a76b8"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sweep = -3 + ((t / N) + 0.35) % 1 * 28;

    // Aqua capsule x=2..19 (18px = 81.8%), y=7..14 (8px tall)
    for (let y = 7; y <= 14; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = x < 5.5 ? 5.5 - x : x > 15.5 ? x - 15.5 : 0;
        const dy = y < 10.5 ? 10.5 - y : y - 10.5;
        if (dx * dx + dy * dy > 14.5) continue;

        let ch = "c1";
        if (y === 7) ch = "c2";
        else if (y === 8 && x >= 5 && x <= 16) ch = "c3";
        else if (y >= 13) ch = "c0";

        // Subtle middle label bar (no text)
        if (y === 10 && x >= 8 && x <= 13) ch = "w";
        else if (y === 11 && x >= 8 && x <= 13) ch = "b0";

        // Diagonal white sheen sweeping left -> right
        const d = Math.abs((x + (y - 10.5) * 0.45) - sweep);
        if (d < 0.9) ch = "w";
        else if (d < 1.8) ch = "c3";

        px(x, y, ch);
      }
    }

    // Left round white dot indicator (cx=5, cy=10..11)
    px(4, 10, "w"); px(5, 10, "w");
    px(4, 11, "w"); px(5, 11, "d0");
    px(6, 10, "d0"); px(6, 11, "d0");

    // Right crisp white X button
    px(15, 9, "w"); px(17, 9, "w");
    px(16, 10, "w");
    px(15, 11, "w"); px(17, 11, "w");
    px(15, 12, "d0"); px(17, 12, "d0");

    return canvas;
  };
})();
return chipbadge_8bit;
},
function(){
const stepperbar_8bit = (() => {
  // ステップ進行　12fps・48コマ
  const S = 23;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    b0: "#143e92", b1: "#2674e2", b2: "#70c4ff",
    g0: "#125c30", g1: "#22b658", g2: "#78f09c", g3: "#d2ffe0",
    t0: "#3c5280", t1: "#829bc4",
    w: "#ffffff"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    // Offset matching 16bit: steps 1 & 2 checked green at frame=0
    const u = ((t / N) + 0.44) % 1;

    const done0 = u >= 0.08 && u < 0.90;
    const bar0 = Math.max(0, Math.min(1, (u - 0.16) / 0.16));
    const done1 = u >= 0.34 && u < 0.90;
    const bar1 = Math.max(0, Math.min(1, (u - 0.42) / 0.16));
    const done2 = u >= 0.60 && u < 0.90;
    const clear = u >= 0.90;
    const flash = u >= 0.64 && u <= 0.80;

    // Connector bars between circle centers 4, 11, 18 (span x=2..20 = 19px = 82.6%)
    const links = [
      { x0: 6, x1: 9, p: clear ? 0 : bar0 },
      { x0: 13, x1: 16, p: clear ? 0 : bar1 }
    ];
    for (const lk of links) {
      const litEnd = lk.x0 + lk.p * (lk.x1 - lk.x0 + 1);
      for (let x = lk.x0; x <= lk.x1; x++) {
        const lit = x < litEnd && lk.p > 0.05;
        px(x, 10, lit ? "w" : "t1");
        px(x, 11, lit ? (flash ? "g3" : "g2") : "t0");
        px(x, 12, lit ? "g0" : "t0");
      }
    }

    // 3 circular step badges (5x5 rounded)
    const cxs = [4, 11, 18];
    const states = [done0, done1, done2];
    for (let i = 0; i < 3; i++) {
      const cx = cxs[i];
      const ok = states[i];
      const lo = ok ? "g0" : "b0";
      const mid = ok ? "g1" : "b1";
      const hi = ok ? (flash ? "g3" : "g2") : "b2";
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
          let ch = mid;
          if (dx === -1 && dy === -2 || dx === -2 && dy === -1 || (dx === 0 && dy === -2)) ch = hi;
          else if (dx === 2 || dy === 2) ch = lo;
          px(cx + dx, 11 + dy, ch);
        }
      }
      if (ok) {
        // Bold crisp white checkmark
        px(cx - 1, 11, "w");
        px(cx, 12, "w");
        px(cx + 1, 11, "w");
        px(cx + 2, 10, "w");
      } else {
        // Center glossy white-blue pip (no digit)
        px(cx, 11, "w");
      }
    }

    return canvas;
  };
})();
return stepperbar_8bit;
},
function(){
const dragcard_8bit = (() => {
  // カード移動　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    s0: "#8296ba", s1: "#425478",
    c0: "#7e92b8", c1: "#cedcf0", c2: "#f8fbff", w: "#ffffff",
    g0: "#28365c", g1: "#647ca8",
    a0: "#2876e4", a1: "#7ac6ff",
    b: "#a0b4d4"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const lift = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 2);

    const w = 15, h = 10;
    const bx = 2, by = 7;
    const ox = bx + Math.round(lift * 2); // x=2..18 across loop (17px = 77.3%)
    const oy = by - Math.round(lift * 2); // y=5..16

    // 1. Drop shadow anchored beneath card (darkens as card lifts)
    const sx = bx + Math.round(lift * 1);
    const sy = by + 1 + Math.round(lift * 1);
    for (let y = sy; y < sy + h; y++) {
      for (let x = sx; x < sx + w; x++) {
        if ((x === sx || x === sx + w - 1) && (y === sy || y === sy + h - 1)) continue;
        const inner = x > sx && x < sx + w - 1 && y > sy && y < sy + h - 1;
        px(x, y, lift > 0.35 && inner ? "s1" : "s0");
      }
    }

    // 2. Crisp white rounded floating card
    for (let y = oy; y < oy + h; y++) {
      for (let x = ox; x < ox + w; x++) {
        if ((x === ox || x === ox + w - 1) && (y === oy || y === oy + h - 1)) continue;
        let ch = "c2";
        if (y === oy + h - 1) ch = "c0";
        else if (x === ox + w - 1 || y === oy + h - 2) ch = "c1";
        else if (y === oy) ch = "w";

        // Blue accent stripe & gray bar on right
        if (y >= oy + 2 && y <= oy + 3 && x >= ox + 6 && x <= ox + w - 3) {
          ch = y === oy + 2 ? "a1" : "a0";
        } else if (y === oy + 6 && x >= ox + 6 && x <= ox + w - 5) {
          ch = "b";
        }
        px(x, y, ch);
      }
    }

    // 3. Left 6-dot drag grip handle (2 cols x 3 rows)
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        px(ox + 2 + c * 2, oy + 2 + r * 2, r === 0 && c === 0 ? "g1" : "g0");
      }
    }

    return canvas;
  };
})();
return dragcard_8bit;
},
function(){
const minipc_8bit = (() => {
  // ミニPC　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    f0: "#283248",
    s0: "#637390", s1: "#8ea0be", s2: "#b4c4dc",
    t0: "#cdd9ea", t1: "#e6eef8", w: "#ffffff",
    v: "#141826",
    l0: "#1a64bc", l1: "#4ebcff", l2: "#d8f8ff"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const breath = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 2);

    // Oblique rounded thin silver mini PC: x=2..19 (18px = 81.8%), y=6..16
    // Dark base foot lip
    for (let x = 4; x <= 17; x++) px(x, 16, "f0");

    // Front vertical aluminum wall y=11..15
    for (let y = 11; y <= 15; y++) {
      for (let x = 2; x <= 19; x++) {
        if (y === 15 && (x === 2 || x === 19)) continue;
        let ch = y >= 14 ? "s0" : x < 4 ? "s2" : x > 17 ? "s0" : "s1";
        px(x, y, ch);
      }
    }

    // Brushed top silver lid y=6..11 (rounded top-view oblique slab)
    for (let y = 6; y <= 11; y++) {
      const trim = y === 6 ? 2 : y === 7 ? 1 : y === 11 ? 1 : 0;
      for (let x = 2 + trim; x <= 19 - trim; x++) {
        let ch = "t0";
        const diag = (x - 2) + (y - 6) * 1.4;
        if (y === 11 || y === 6) ch = "w";
        else if (diag > 6 && diag < 10) ch = "w";
        else if (diag < 13) ch = "t1";
        px(x, y, ch);
      }
    }

    // Front dark horizontal vent slot
    for (let x = 5; x <= 13; x++) px(x, 13, "v");

    // Breathing blue power LED beside vent slot
    const core = breath > 0.65 ? "l2" : breath > 0.25 ? "l1" : "l0";
    px(15, 13, core);
    px(16, 13, breath > 0.45 ? "l2" : "l1");
    if (breath > 0.6) px(15, 12, "l0");

    return canvas;
  };
})();
return minipc_8bit;
},
function(){
const dualmonitor_8bit = (() => {
  // デュアルモニター　12fps・48コマ
  const S = 23;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    k0: "#161a28", k1: "#2e364c", k2: "#586688",
    s0: "#607090", s1: "#a6b6d4", s2: "#e8f0fa",
    sc: "#0e182e",
    b0: "#1a56b4", b1: "#3c9eff", b2: "#a8e6ff",
    g0: "#147240", g1: "#42f082", g2: "#d2ffe0",
    w: "#ffffff"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const leftAct = Math.cos(ph) >= 0;
    const rightAct = !leftAct;

    // Central silver stand shaft & foot
    px(10, 12, "s0"); px(11, 12, "s0"); px(12, 12, "s0");
    for (let y = 13; y <= 17; y++) {
      px(11, y, y < 16 ? "s1" : "s0");
    }
    for (let x = 7; x <= 15; x++) {
      px(x, 17, x < 10 ? "s2" : "s1");
      px(x, 18, "s0");
    }

    // Left angled monitor x=2..10
    for (let x = 2; x <= 10; x++) {
      const f = (x - 2) / 8;
      const yt = Math.round(4 + f * 1.2);
      const yb = Math.round(14 - f * 0.5);
      for (let y = yt; y <= yb; y++) {
        let ch = "k0";
        if (y === yt) ch = "k2";
        else if (x === 2) ch = "k1";
        else if (x >= 3 && x <= 9 && y >= yt + 1 && y <= yb - 1) {
          ch = "sc";
          // Blue workspace panes inside left display
          if (x >= 4 && x <= 8 && y >= yt + 2 && y <= yb - 2) {
            if (y === yt + 2) ch = leftAct ? "b2" : "b1";
            else if (x === 4 || x === 8 || y === yb - 2) ch = leftAct ? "b1" : "b0";
            else if (y === yt + 4 && x <= 7) ch = leftAct ? "b2" : "b0";
          }
        }
        px(x, y, ch);
      }
    }

    // Right angled monitor x=12..20 (span x=2..20 = 19px = 82.6%)
    for (let x = 12; x <= 20; x++) {
      const f = (20 - x) / 8;
      const yt = Math.round(4 + f * 1.2);
      const yb = Math.round(14 - f * 0.5);
      for (let y = yt; y <= yb; y++) {
        let ch = "k0";
        if (y === yt) ch = "k2";
        else if (x === 20) ch = "k1";
        else if (x >= 13 && x <= 19 && y >= yt + 1 && y <= yb - 1) {
          ch = "sc";
          const mid = (yt + yb) * 0.5;
          const wy = Math.round(mid + Math.sin((x - 13) * 1.15 - ph * 2) * (rightAct ? 2.2 : 1.5));
          if (y === wy) ch = rightAct ? "g2" : "g1";
          else if (y === wy + 1 && rightAct) ch = "g1";
          else if (y === Math.round(mid) && (x % 2 === 1)) ch = "g0";
        }
        px(x, y, ch);
      }
    }

    // Tiny active power dots on bezels
    px(6, 14, leftAct ? "w" : "b0");
    px(16, 14, rightAct ? "w" : "g0");

    return canvas;
  };
})();
return dualmonitor_8bit;
},
function(){
const mechkeyboard_8bit = (() => {
  // メカニカルキーボード　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const RAINBOW = [
    "#ff4040", "#ff8e28", "#ffea38", "#50ee58",
    "#32e4d8", "#3ea0ff", "#8a5cff", "#ff52cc"
  ];
  const CASE_TOP = "#566488";
  const CASE_MID = "#2c344a";
  const CASE_LO = "#181d2c";

  // [top, bottom] for gray, navy, orange keycaps
  const KEYS = [
    ["#d8e2f0", "#8e9ebc"],
    ["#4d64a6", "#25325c"],
    ["#f6943c", "#b84e18"]
  ];

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const shift = t / N;

    // Oblique trapezoidal compact keyboard casing (x=2..21 = 20px = 83.3%, y=6..18)
    for (let y = 6; y <= 18; y++) {
      const f = Math.min(1, Math.max(0, (y - 6) / 10));
      const lx = Math.round(3 - f * 1);
      const rx = Math.round(20 + f * 1);
      for (let x = lx; x <= rx; x++) {
        let col;
        if (y === 6) col = CASE_TOP;
        else if (y >= 17) col = CASE_LO;
        else if (y === 16 || x === lx || x === rx) col = CASE_MID;
        else {
          // Rainbow RGB underglow plate peeking cleanly between key rows & gaps!
          const u = (((x - 2) / 20 - shift) % 1 + 1) % 1;
          col = RAINBOW[Math.floor(u * RAINBOW.length) % RAINBOW.length];
        }
        px(x, y, col);
      }
    }

    // 3 rows of color-coded 3D keycaps (no printed letters)
    // Row 0: y=7..8, Row 1: y=10..11, Row 2: y=13..14 (glow gaps at y=9, 12, 15!)
    const layout = [
      { y: 7, segs: [[4, 2, 2], [7, 2, 0], [10, 2, 0], [13, 2, 0], [16, 3, 1]] },
      { y: 10, segs: [[3, 3, 1], [7, 2, 0], [10, 2, 0], [13, 2, 0], [16, 4, 2]] },
      { y: 13, segs: [[3, 2, 1], [6, 2, 1], [9, 6, 0], [16, 2, 1], [19, 1, 1]] }
    ];

    for (const row of layout) {
      for (const [kx, kw, theme] of row.segs) {
        const [top, lip] = KEYS[theme];
        ctx.fillStyle = top;
        ctx.fillRect(kx, row.y, kw, 1);
        ctx.fillStyle = lip;
        ctx.fillRect(kx, row.y + 1, kw, 1);
      }
    }

    return canvas;
  };
})();
return mechkeyboard_8bit;
},
function(){
const trackball_8bit = (() => {
  // トラックボール　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    k0: "#141826", k1: "#262d42", k2: "#485478", k3: "#7c8cb8",
    r0: "#6e101c", r1: "#ba1d2c", r2: "#eb3440", r3: "#ff7e74", w: "#ffecea",
    l0: "#1862c8", l1: "#5cc6ff", l2: "#e8faff"
  };

  function px(x, y, ch) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const led = Math.max(0, Math.sin(ph - 0.8));

    // Right-facing sculpted matte-black body x=2..19 (18px = 81.8%), y=10..18
    for (let y = 10; y <= 18; y++) {
      for (let x = 2; x <= 19; x++) {
        const nx = (x - 10.5) / 8.8;
        const topY = 9.5 + Math.pow((x - 8.5) / 10, 2) * 5.2 + (x > 13 ? (x - 13) * 0.45 : 0);
        if (y < topY) continue;
        if (y === 18 && (x <= 3 || x >= 18)) continue;
        if (nx > 1.0 && y < 15) continue;

        let ch = "k1";
        if (y >= 17 || x >= 18) ch = "k0";
        else if (y < topY + 1.2) ch = x < 14 ? "k3" : "k2";
        else if (y < topY + 2.4) ch = "k2";
        px(x, y, ch);
      }
    }

    // Large glossy red trackball sphere at (9, 8.5) — crisp rounded 7x7/9x9 mask without 1px spikes
    const bx = 9, by = 9, br = 3.9;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > br) continue;
        if ((Math.abs(dx) === 4 && Math.abs(dy) === 0) || (Math.abs(dy) === 4 && Math.abs(dx) === 0)) continue;
        const nx = dx / br, ny = dy / br;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lit = -(nx * 0.55 + ny * 0.65) + nz * 0.45;
        let ch = "r2";
        if (lit < 0.16) ch = "r0";
        else if (lit < 0.44) ch = "r1";
        else if (lit > 0.82) ch = "r3";

        // Rotating meridian band to convey smooth rolling ball
        const ang = Math.atan2(nx, nz) + ph;
        const lat = Math.asin(Math.max(-1, Math.min(1, ny)));
        const band = Math.sin(ang * 2) * Math.cos(lat * 2.2);
        if (band > 0.72 && ch === "r2") ch = "r3";
        else if (band < -0.78 && ch !== "r0") ch = "r0";

        // Fixed upper-left glossy specular dot
        if (dx === -2 && dy === -2) ch = "w";
        else if (dx === -1 && dy === -2) ch = "r3";

        px(bx + dx, Math.round(by + dy), ch);
      }
    }

    // Front-right blinking blue LED indicator
    px(16, 15, led > 0.55 ? "l2" : led > 0.15 ? "l1" : "l0");
    px(17, 15, led > 0.35 ? "l1" : "l0");

    return canvas;
  };
})();
return trackball_8bit;
},
function(){
const macropad_8bit = (() => {
  // ショートカットパッド　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    k0: "#141826", k1: "#262f48", k2: "#4a587e", k3: "#7c8eb8",
    well: "#0d111e"
  };
  const THEMES = [
    ["#1842a4", "#2e84ee", "#78ccff", "#eaf8ff"], // blue
    ["#146636", "#26be5c", "#7df2a2", "#e8ffed"], // green
    ["#a84210", "#f07c20", "#ffc25c", "#fff8dc"]  // orange
  ];

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // Slanted black trapezoid pad body x=2..19 (18px = 81.8%), y=4..17
    for (let y = 4; y <= 17; y++) {
      const f = Math.max(0, Math.min(1, (y - 4) / 11));
      const lx = Math.round(3 - f * 1);
      const rx = Math.round(18 + f * 1);
      for (let x = lx; x <= rx; x++) {
        let col = PAL.k1;
        if (y === 4) col = x < 11 ? PAL.k3 : PAL.k2;
        else if (y >= 16) col = PAL.k0;
        else if (y === 15) col = PAL.k2;
        else if (x === lx) col = PAL.k2;
        else if (x === rx) col = PAL.k0;
        px(x, y, col);
      }
    }

    // 3 rows x 5 cols glowing square keys (2x2 with 1px gap: x=4..17, y=6..13)
    const activeIdx = Math.floor((t / N) * 15) % 15;
    const waveShift = Math.floor((t / N) * 3);

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const idx = r * 5 + c;
        const pressed = idx === activeIdx;
        const [lo, mid, hi, hot] = THEMES[(r + c + waveShift) % 3];
        const kx = 4 + c * 3;
        const ky = 6 + r * 3;
        if (pressed) {
          px(kx, ky, PAL.well); px(kx + 1, ky, PAL.well);
          px(kx, ky + 1, hot); px(kx + 1, ky + 1, hi);
        } else {
          px(kx, ky, hi); px(kx + 1, ky, mid);
          px(kx, ky + 1, mid); px(kx + 1, ky + 1, lo);
        }
      }
    }

    return canvas;
  };
})();
return macropad_8bit;
}
]);
