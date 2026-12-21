window.pixelBatch("2381-8bit",[
function(){
const serverrack_8bit = (() => {
  // サーバーラック　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    k0: "#141826", k1: "#252c40", k2: "#485474", k3: "#7686ad",
    re: "#0d111c", bl: "#343e58", bh: "#5e6c90",
    g0: "#125c34", g1: "#3ef07e", g2: "#d6ffe2",
    b0: "#164ca2", b1: "#4cbaff", b2: "#d8f8ff"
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

    // Feet at bottom y=19 (total height y=2..19 -> 18px = 81.8%)
    rect(6, 19, 2, 1, "k0");
    rect(13, 19, 2, 1, "k0");

    // Oblique top lid & right side panel
    rect(7, 2, 10, 1, "k3");
    rect(6, 3, 11, 1, "k2");
    rect(16, 3, 2, 15, "k0");
    rect(16, 4, 1, 14, "k1");

    // Front cabinet frame x=5..15, y=4..18
    rect(5, 4, 11, 15, "k1");
    rect(5, 4, 1, 15, "k2");
    rect(5, 4, 10, 1, "k3");
    rect(6, 5, 9, 13, "re");

    // 5 stacked slim horizontal server blades (2px tall each + 1px seam)
    for (let u = 0; u < 5; u++) {
      const uy = 5 + u * 3;
      if (uy > 17) break;
      rect(6, uy, 9, 1, "bh");
      rect(6, uy + 1, 9, 1, "bl");
      // Ventilation slits on left
      px(7, uy + 1, "re");
      px(9, uy + 1, "re");
      // Busy alternating green & blue LEDs on right
      const pG = ((t + u * 7) % 12) < 5;
      const pB = ((t + u * 11 + 4) % 10) < 4;
      const hG = ((t + u * 7) % 12) === 1;
      const hB = ((t + u * 11 + 4) % 10) === 1;
      px(11, uy + 1, pG ? (hG ? "g2" : "g1") : "g0");
      px(12, uy + 1, pB ? (hB ? "b2" : "b1") : "b0");
      const p2 = ((t + u * 5 + 2) % 8) < 3;
      px(14, uy + 1, p2 ? "g1" : "g0");
    }

    return canvas;
  };
})();
return serverrack_8bit;
},
function(){
const nasbox_8bit = (() => {
  // NAS装置　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    k0: "#141826", k1: "#232a3c", k2: "#3b4662", k3: "#607094",
    re: "#0d111c", bay: "#2e364c", bh: "#505d7c", lt: "#8899bc",
    g0: "#125c34", g1: "#44f284", g2: "#d8ffe4",
    o0: "#7e3c10", o1: "#fc982a", o2: "#ffe8b2"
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

    // Feet (y=18)
    rect(4, 18, 2, 1, "k0");
    rect(13, 18, 2, 1, "k0");

    // Oblique top lid (x=3..18 -> 16px, let's reach x=19 -> 17px = 77.3%)
    rect(6, 3, 14, 1, "k3");
    rect(5, 4, 14, 1, "k2");
    rect(4, 5, 13, 1, "k3");

    // Oblique right side panel
    rect(16, 6, 1, 12, "k0");
    rect(17, 5, 1, 12, "k0");
    rect(18, 4, 1, 12, "k0");
    rect(19, 3, 1, 12, "k0");

    // Front matte-black bezel x=3..15, y=6..17
    rect(3, 6, 13, 12, "k1");
    rect(3, 6, 13, 1, "k3");
    rect(3, 6, 1, 11, "k2");
    rect(3, 17, 13, 1, "k0");

    // Four vertical drive bay trays (x=4..5, 7..8, 10..11, 13..14)
    const active = Math.floor((t / N) * 8) % 4;
    for (let b = 0; b < 4; b++) {
      const bx = 4 + b * 3;
      const gOn = b === active || ((t + b * 9) % 16) < 4;
      const oOn = ((t + b * 6 + 3) % 12) < 3;
      const hot = b === active && (t % 6) < 2;

      // Green & orange read/write LEDs above each drive bay
      px(bx, 7, gOn ? (hot ? "g2" : "g1") : "g0");
      px(bx + 1, 7, oOn ? (hot ? "o2" : "o1") : "o0");

      // Drive slot tray
      rect(bx, 9, 2, 7, "bay");
      px(bx, 9, "bh"); px(bx + 1, 9, "bh");
      px(bx, 11, "re"); px(bx + 1, 11, "re");
      px(bx, 13, "re"); px(bx + 1, 13, "re");
      px(bx, 15, "lt"); px(bx + 1, 15, "lt");
    }

    return canvas;
  };
})();
return nasbox_8bit;
},
function(){
const ultrawidemonitor_8bit = (() => {
  // ウルトラワイドモニター　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    k0: "#141826", k1: "#2d364e", k2: "#5a688d",
    s0: "#607090", s1: "#a6b6d4", s2: "#e8f0fa",
    sc: "#0e172c",
    b0: "#1a48a0", b1: "#2a72dc", b2: "#5cb8ff", b3: "#c4f0ff", w: "#ffffff"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const act = Math.floor((t / N) * 3) % 3;

    // Slim silver stand shaft & wide minimal foot
    for (let y = 14; y <= 17; y++) {
      px(11, y, "s1");
      px(12, y, "s0");
    }
    for (let x = 7; x <= 16; x++) {
      px(x, 17, x < 11 ? "s2" : "s1");
      px(x, 18, "s0");
    }

    // Gently curved ultra-wide black monitor body x=2..21 (20px = 83.3%)
    for (let x = 2; x <= 21; x++) {
      const nx = (x - 11.5) / 9.5;
      const curve = nx * nx * 1.1;
      const yt = Math.round(7 - curve);
      const yb = Math.round(14 + curve * 0.6);

      for (let y = yt; y <= yb; y++) {
        let ch = "k0";
        if (y === yt) ch = "k2";
        else if (x === 2 || x === 21) ch = "k1";
        else if (x >= 3 && x <= 20 && y >= yt + 1 && y <= yb - 1) {
          ch = "sc";
          // 3 split vertical blue panes: [4..8], [10..13], [15..19]
          let pane = -1;
          if (x >= 3 && x <= 7) pane = 0;
          else if (x >= 9 && x <= 14) pane = 1;
          else if (x >= 16 && x <= 20) pane = 2;

          if (pane >= 0 && y >= yt + 2 && y <= yb - 1) {
            const isAct = pane === act;
            if (y === yt + 2) ch = isAct ? "b3" : "b2";
            else if (isAct && y === yt + 4 && x !== 7 && x !== 14 && x !== 20) ch = "w";
            else ch = isAct ? "b1" : "b0";
          }
        }
        px(x, y, ch);
      }
    }

    // Small bottom silver power dot
    px(11, 14, "s2");
    px(12, 14, "s1");

    return canvas;
  };
})();
return ultrawidemonitor_8bit;
},
function(){
const usbhub_8bit = (() => {
  // USBドッキングハブ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    s0: "#5e6f8e", s1: "#8f9fbd", s2: "#bccae2", s3: "#dde6f4", w: "#ffffff",
    p0: "#141824", p1: "#3e4862", br: "#c89c3c",
    b0: "#184ca8", b1: "#50beff", b2: "#e0faff",
    g0: "#145c32", g1: "#44ec80", g2: "#d8ffe4"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.72) % 1;

    // Oblique top aluminum lid (y=7..10, x=2..19 -> 18px = 81.8%)
    for (let y = 7; y <= 10; y++) {
      const f = (y - 7) / 3;
      const lx = Math.round(4 - f * 2);
      const rx = Math.round(17 + f * 2);
      for (let x = lx; x <= rx; x++) {
        let ch = "s3";
        if (y === 7 || y === 10) ch = "w";
        else if (x < 9) ch = "w";
        else if (x > 15) ch = "s2";
        px(x, y, ch);
      }
    }

    // Front vertical aluminum port fascia (y=11..14, x=2..19)
    for (let y = 11; y <= 14; y++) {
      for (let x = 2; x <= 19; x++) {
        if (y === 14 && (x === 2 || x === 19)) continue;
        let ch = y === 14 ? "s0" : y === 11 ? "s2" : "s1";
        if (x === 2) ch = "s2";
        else if (x === 19) ch = "s0";
        px(x, y, ch);
      }
    }

    // Left blue power LED
    const blueOn = u >= 0.04 && u < 0.90;
    const blueHot = u >= 0.06 && u < 0.24;
    px(4, 12, blueHot ? "b2" : blueOn ? "b1" : "b0");
    px(4, 13, blueOn ? "b1" : "b0");

    // 4 recessed USB ports + green activity LED above each
    const portXs = [6, 9, 12, 15];
    for (let i = 0; i < 4; i++) {
      const px0 = portXs[i];
      const litT = 0.20 + i * 0.14;
      const gOn = u >= litT && u < 0.90;
      const gHot = u >= litT && u < litT + 0.10;
      px(px0, 11, gOn ? (gHot ? "g2" : "g1") : "g0");
      px(px0 + 1, 11, gOn ? "g1" : "g0");

      // Port opening (2x2 dark slot + subtle brass glint)
      px(px0, 12, "p0"); px(px0 + 1, 12, "br");
      px(px0, 13, "p1"); px(px0 + 1, 13, "p0");
    }

    return canvas;
  };
})();
return usbhub_8bit;
},
function(){
const audiomixer_8bit = (() => {
  // オーディオインターフェース　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    k0: "#141826", k1: "#232a3c", k2: "#404b68", k3: "#6c7ca2",
    re: "#0d111c",
    s0: "#607090", s1: "#a6b6d4", s2: "#e6eef8",
    off: "#1c262e", g0: "#26cc60", g1: "#8af89a", y: "#f4d436", o: "#ff842e"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function knob(cx, cy, ang) {
    // 4x4 rounded silver rotary knob
    px(cx - 1, cy - 1, "s2"); px(cx, cy - 1, "s2"); px(cx + 1, cy - 1, "s1");
    px(cx - 1, cy, "s2"); px(cx, cy, "s1"); px(cx + 1, cy, "s0");
    px(cx - 1, cy + 1, "s1"); px(cx, cy + 1, "s0"); px(cx + 1, cy + 1, "s0");
    // Dark pointer notch rotating gently
    const nx = cx + Math.round(Math.cos(ang));
    const ny = cy + Math.round(Math.sin(ang));
    px(nx, ny, "k0");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    // Slanted top lid (x=2..19 -> 18px = 81.8%, y=5..8)
    for (let y = 5; y <= 8; y++) {
      const f = (y - 5) / 3;
      const lx = Math.round(4 - f * 2);
      const rx = Math.round(17 + f * 2);
      for (let x = lx; x <= rx; x++) {
        px(x, y, y === 5 || y === 8 ? "k3" : "k2");
      }
    }

    // Front matte-black faceplate y=9..16
    for (let y = 9; y <= 16; y++) {
      for (let x = 2; x <= 19; x++) {
        if (y === 16 && (x === 2 || x === 19)) continue;
        let ch = y >= 15 ? "k0" : y === 9 ? "k2" : "k1";
        if (x === 2) ch = "k2";
        else if (x === 19) ch = "k0";
        px(x, y, ch);
      }
    }

    // Two silver rotary knobs
    knob(5, 12, -Math.PI * 0.75 + Math.sin(ph) * 0.55);
    knob(10, 12, -Math.PI * 0.55 - Math.cos(ph) * 0.5);

    // Dual vertical green -> yellow -> orange VU level meters
    const l1 = Math.max(1, Math.min(5, Math.round(3 + 1.9 * Math.sin(ph * 2))));
    const l2 = Math.max(1, Math.min(5, Math.round(2.7 + 2.0 * Math.cos(ph * 3 + 0.8))));

    ctx.fillStyle = PAL.re;
    ctx.fillRect(14, 10, 5, 5);

    const levels = [l1, l2];
    const bxs = [15, 17];
    for (let b = 0; b < 2; b++) {
      const lv = levels[b];
      const bx = bxs[b];
      for (let s = 0; s < 5; s++) {
        let ch = "off";
        if (s < lv) {
          if (s <= 1) ch = "g0";
          else if (s === 2) ch = "g1";
          else if (s === 3) ch = "y";
          else ch = "o";
        }
        px(bx, 14 - s, ch);
      }
    }

    return canvas;
  };
})();
return audiomixer_8bit;
},
function(){
const condensermic_8bit = (() => {
  // 卓上コンデンサーマイク　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    k0: "#161a26", k1: "#262d42", k2: "#485476", k3: "#7686ad",
    m0: "#546484", m1: "#899ab8", m2: "#c0cde2", m3: "#e8f0fa", w: "#ffffff",
    r0: "#801620", r1: "#f23640", r2: "#ffc4c0"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.cos(ph);
    const sheenX = 10.5 + Math.sin(ph) * 2.5;

    // Height y=2..19 (18px = 81.8%)
    // 1. Weighted round black base (y=17..19)
    for (let x = 6; x <= 15; x++) {
      px(x, 17, x < 10 ? "k3" : "k2");
      px(x, 18, x > 12 ? "k0" : "k1");
    }
    for (let x = 7; x <= 14; x++) px(x, 19, "k0");

    // Stem
    px(10, 15, "m2"); px(11, 15, "m0");
    px(10, 16, "m2"); px(11, 16, "m0");

    // U-yoke cradle arms
    for (let x = 6; x <= 15; x++) px(x, 14, x < 11 ? "k2" : "k0");
    for (let y = 10; y <= 14; y++) {
      px(6, y, "k2");
      px(15, y, "k0");
    }
    px(5, 11, "m1"); px(16, 11, "m0");

    // 2. Cylindrical black mic body (x=8..13, y=9..13)
    for (let y = 9; y <= 13; y++) {
      for (let x = 8; x <= 13; x++) {
        let ch = x === 8 ? "k2" : x === 9 ? "k3" : x === 13 ? "k0" : "k1";
        px(x, y, ch);
      }
    }

    // Chrome collar ring separating body and wire mesh head
    for (let x = 8; x <= 13; x++) px(x, 8, x < 10 ? "w" : x > 12 ? "m0" : "m2");

    // 3. Silver wire-mesh rounded capsule head (x=8..13, y=2..7)
    for (let y = 2; y <= 7; y++) {
      const trim = y === 2 ? 1 : 0;
      for (let x = 8 + trim; x <= 13 - trim; x++) {
        const hole = ((x + y) & 1) === 0;
        const dS = Math.abs(x - sheenX);
        let ch = hole ? "m0" : "m2";
        if (dS < 1.0) ch = hole ? "m3" : "w";
        else if (x === 13) ch = "m0";
        else if (x === 8 && !hole) ch = "m3";
        px(x, y, ch);
      }
    }

    // 4. Pulsing red recording LED on mic front
    px(10, 11, pulse > 0.65 ? "r2" : pulse > 0.25 ? "r1" : "r0");
    px(11, 11, pulse > 0.35 ? "r1" : "r0");

    return canvas;
  };
})();
return condensermic_8bit;
},
function(){
const ringlight_8bit = (() => {
  // 卓上リングライト　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const POLE_DK = "#1c2234";
  const POLE_MID = "#343e58";
  const POLE_HI = "#68769c";
  const RIM_DK = "#3f4a66";
  const RIM_HI = "#7d8db2";

  const STEPS = [
    ["#ffcf82", "#ffe8b4"], // 0: warm amber
    ["#ffdaa0", "#fff0ce"], // 1
    ["#ffe6c2", "#fff5e2"], // 2
    ["#f6f4f0", "#fffdf8"], // 3
    ["#e6f0fc", "#ffffff"]  // 4: pure crisp daylight white
  ];

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const temp = 0.5 - 0.5 * Math.cos((t / N) * Math.PI * 2);
    const idx = Math.min(STEPS.length - 1, Math.floor(temp * STEPS.length));
    const [midCol, hiCol] = STEPS[idx];

    // Weighted round base & pole (y=13..19, total height y=2..19 -> 18px = 81.8%)
    for (let x = 7; x <= 14; x++) {
      px(x, 18, x < 10 ? POLE_HI : POLE_MID);
      px(x, 19, POLE_DK);
    }
    for (let y = 13; y <= 17; y++) {
      px(10, y, POLE_HI);
      px(11, y, POLE_DK);
    }
    // Mount collar
    px(9, 13, POLE_HI); px(12, 13, POLE_DK);
    px(9, 14, POLE_MID); px(12, 14, POLE_DK);

    // Circular luminous ring light head (cx=10.5, cy=7.5)
    const cx = 10.5, cy = 7.5;
    for (let y = 2; y <= 13; y++) {
      for (let x = 5; x <= 16; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 5.7 || d < 2.6) continue;
        let col;
        if (d > 4.95 || d < 3.25) {
          col = y < cy ? RIM_HI : RIM_DK;
        } else {
          col = Math.abs(d - 4.1) < 0.55 ? hiCol : midCol;
        }
        px(x, y, col);
      }
    }

    return canvas;
  };
})();
return ringlight_8bit;
},
function(){
const ssddrive_8bit = (() => {
  // 外付けSSD　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    k0: "#101a36", k1: "#1e305c", k2: "#2e4680", k3: "#5472b2",
    gr: "#15244a",
    sh: "#c0dcfc", w: "#ffffff",
    l0: "#183676", l1: "#4ebcff", l2: "#e4faff"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 3 quick blinks in first half of loop
    const blink = (t >= 0 && t < 3) || (t >= 6 && t < 9) || (t >= 12 && t < 15);
    const hot = t === 1 || t === 7 || t === 13;
    const sweep = -3 + ((t / N) + 0.30) % 1 * 28;

    // Slim rounded dark-navy SSD x=2..19 (18px = 81.8%), y=6..15
    for (let y = 6; y <= 15; y++) {
      for (let x = 2; x <= 19; x++) {
        if ((x === 2 || x === 19) && (y === 6 || y === 15)) continue;
        if ((x === 2 || x === 19) && (y === 7 || y === 14)) {
          px(x, y, y === 14 ? "k0" : "k2");
          continue;
        }
        let ch = "k1";
        if (y >= 14) ch = "k0";
        else if (y === 13) ch = "k3";
        else if (y === 6 || x === 2) ch = "k3";
        else if ((y === 8 || y === 10 || y === 12) && x >= 5 && x <= 14) ch = "gr";

        // Diagonal white metallic sheen across top aluminum surface
        if (y < 14) {
          const d = Math.abs((x + (y - 10) * 0.6) - sweep);
          if (d < 0.78) ch = "w";
          else if (d < 1.55) ch = "sh";
        }
        px(x, y, ch);
      }
    }

    // Recessed port seam hint on right rim edge (no cable)
    px(19, 10, "k0"); px(19, 11, "k0");

    // Blue communication LED near right end
    px(16, 10, hot ? "l2" : blink ? "l1" : "l0");
    px(17, 10, blink ? "l1" : "l0");

    return canvas;
  };
})();
return ssddrive_8bit;
},
function(){
const devboard_8bit = (() => {
  // シングルボード計算機　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    p0: "#144e2e", p1: "#1e8044", p2: "#3ab262", tr: "#68d882",
    gd: "#f4ca44",
    c0: "#121622", c1: "#30384e", c2: "#5e6c8c",
    s0: "#607090", s1: "#a6b6d4", s2: "#e6eef8",
    g0: "#16542e", g1: "#5eff88",
    r0: "#7e181e", r1: "#ff4e54", w: "#fff2ea"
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
    const gOn = (t % 8) < 4;
    const rOn = !gOn;
    const hot = (t % 4) === 0;

    // Green PCB slab x=2..19 (18px = 81.8%), y=5..17
    rect(3, 5, 16, 13, "p1");
    rect(2, 6, 18, 11, "p1");
    rect(3, 5, 16, 1, "p2");
    rect(2, 16, 18, 1, "p0");
    rect(3, 17, 16, 1, "p0");

    // Copper etched trace lines
    rect(5, 11, 11, 1, "tr");
    rect(10, 8, 1, 7, "tr");
    rect(6, 14, 4, 1, "tr");

    // Corner golden mounting holes
    px(3, 6, "gd"); px(18, 6, "gd");
    px(3, 15, "gd"); px(18, 15, "gd");

    // Top silver GPIO double pin header row
    rect(6, 6, 9, 2, "c0");
    for (let x = 7; x <= 13; x += 2) {
      px(x, 6, "s2");
      px(x, 7, "s1");
    }

    // Right-side silver I/O port blocks
    rect(17, 9, 3, 3, "s1");
    rect(17, 9, 3, 1, "s2");
    rect(19, 9, 1, 3, "s0");
    rect(17, 13, 3, 2, "s1");
    rect(17, 13, 3, 1, "s2");

    // Central black CPU chip with silver pins
    for (let x = 9; x <= 11; x++) {
      px(x, 9, "s1"); px(x, 14, "s0");
    }
    rect(8, 10, 5, 4, "c0");
    rect(8, 10, 5, 1, "c1");
    rect(9, 10, 2, 1, "c2");

    // Alternating green & red status LEDs on left edge
    px(4, 12, gOn ? (hot ? "w" : "g1") : "g0");
    px(5, 12, gOn ? "g1" : "g0");
    px(4, 10, rOn ? (hot ? "w" : "r1") : "r0");
    px(5, 10, rOn ? "r1" : "r0");

    // Small silver capacitor top-left
    rect(4, 8, 2, 1, "s2");

    return canvas;
  };
})();
return devboard_8bit;
},
function(){
const ergomouse_8bit = (() => {
  // 縦型エルゴマウス　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    k0: "#141826", k1: "#252c40", k2: "#424d69",
    g0: "#7482a2", g1: "#a8b6d4",
    s0: "#546484", s1: "#b2c2dc", s2: "#f0f6ff",
    b0: "#144ba8", b1: "#38a4ff", b2: "#cef4ff"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const glow = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 2);

    // Wide ergonomic flat base plate y=17..19 (total height y=2..19 -> 18px = 81.8%)
    for (let x = 4; x <= 17; x++) {
      px(x, 17, x < 10 ? "g0" : "k1");
      px(x, 18, "k0");
    }
    for (let x = 5; x <= 16; x++) px(x, 19, "k0");

    // Asymmetrical right-facing vertical handshake dome (y=2..16)
    for (let y = 2; y <= 16; y++) {
      const v = (y - 2) / 14;
      const lx = Math.round(9 - Math.pow(v, 0.78) * 5);
      const rx = Math.round(12 + Math.sin(Math.min(1, v * 1.1) * Math.PI * 0.5) * 5.0 + (v > 0.75 ? (v - 0.75) * 2.5 : 0));
      for (let x = lx; x <= rx; x++) {
        const u = (x - lx) / Math.max(1, rx - lx);
        let ch = "k1";
        // Cool-gray thumb scoop saddle on left face
        if (u > 0.08 && u < 0.44 && v > 0.14 && v < 0.90) {
          ch = (v < 0.36 || u < 0.22) ? "g1" : "g0";
          if (v > 0.48 && v < 0.72 && u > 0.18 && u < 0.38) ch = "k2";
        } else if (u <= 0.08) ch = v < 0.55 ? "k2" : "k0";
        else if (u >= 0.85 || v > 0.90) ch = "k0";
        if (v < 0.14 && u > 0.25 && u < 0.82) ch = "g0";

        // Curved glowing blue LED ribbon along ridge
        const led = 0.52 + Math.sin(v * Math.PI) * 0.08;
        if (Math.abs(u - led) < 0.085 && v > 0.06 && v < 0.96) {
          ch = glow > 0.65 ? "b2" : glow > 0.25 ? "b1" : "b0";
        }
        px(x, y, ch);
      }
    }

    // Spinning silver notched scroll wheel on upper-right slope
    const shift = Math.floor((t / N) * 12) % 2;
    for (let y = 6; y <= 9; y++) {
      const groove = ((y + shift) % 2) === 0;
      px(15, y, groove ? "s0" : "s2");
      px(16, y, groove ? "s0" : "s1");
    }

    return canvas;
  };
})();
return ergomouse_8bit;
}
]);
