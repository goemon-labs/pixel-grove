window.pixelBatch("3771-8bit",[
function(){
const guitaramp_8bit = (() => {
  // ギターアンプ 12fps・24コマ
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#10101a", d: "#20222c", m: "#343846", h: "#4c5264",
    g: "#ba923e", G: "#e4bc56", Y: "#ffe486",
    s: "#525a68", S: "#7a8494", l: "#a6b0c0", W: "#ced6e4", c: "#2c303a",
    r: "#f03038", R: "#ffaca8"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const thump = [0, 1, 2, 1, 0, 0, 1, 2, 1, 0, 0, 1, 0, 1, 2, 2, 1, 0, 0, 1, 2, 1, 0, 0][t];

    // Top carry handle
    for (let x = 7; x <= 14; x++) {
      px(x, x === 7 || x === 14 ? 4 : 3, "h");
      px(x, x === 7 || x === 14 ? 5 : 4, "m");
    }
    px(7, 5, "G"); px(14, 5, "G");

    // Boxy black tolex cabinet (3/4 right depth)
    for (let y = 5; y <= 18; y++) {
      for (let x = 2; x <= 19; x++) {
        let c = "m";
        if (y === 5 || x === 2) c = "h";
        else if (x >= 18) c = x === 19 ? "k" : "d";
        else if (y === 18) c = "d";
        px(x, y, c);
      }
    }
    // Corner metal caps
    px(2, 5, "l"); px(17, 5, "S"); px(2, 18, "S"); px(17, 18, "s");
    // Rubber feet
    px(3, 19, "k"); px(4, 19, "k"); px(15, 19, "k"); px(16, 19, "k");

    // Upper gold control panel strip
    for (let x = 3; x <= 16; x++) {
      px(x, 6, x < 10 ? "Y" : "G");
      px(x, 7, "G");
      px(x, 8, "g");
    }
    // Knobs on gold panel
    for (const kx of [4, 7, 10, 12]) px(kx, 7, "d");
    // Bright red jewel power lamp
    px(15, 7, thump === 2 ? "R" : "r");
    px(14, 7, "r");

    // Front gray woven speaker grille pulsing forward on bass thump
    const gx0 = 3, gx1 = 16, gy0 = 10, gy1 = 17;
    const cx = 9.5, cy = 13.5;
    for (let y = gy0; y <= gy1; y++) {
      for (let x = gx0; x <= gx1; x++) {
        const dist = Math.hypot(x - cx, y - cy);
        const checker = (x + y) % 2 === 0;
        let c = checker ? "S" : "s";
        if (dist < 2.2) {
          c = thump === 2 ? "W" : (thump === 1 ? "l" : "S");
        } else if (dist < 3.6) {
          c = thump >= 1 ? (checker ? "l" : "S") : (checker ? "S" : "c");
        } else if (dist < 4.5) {
          c = thump === 2 ? "l" : "s";
        }
        px(x, y, c);
      }
    }
    // Subtle grille frame bevel when vibrating forward
    if (thump === 2) {
      for (let x = 6; x <= 13; x++) px(x, 10, "l");
    }

    return canvas;
  };
})();
return guitaramp_8bit;
},
function(){
const effectpedal_8bit = (() => {
  // ギターエフェクターペダル 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#522a8a", p: "#8044ce", h: "#ac70f2", g: "#d6aeff",
    k: "#202230", m: "#3c4256",
    S: "#788298", s: "#b6c2d6", H: "#e8f0fc", W: "#ffffff",
    r: "#f4303e", o: "#681822", R: "#ffa6aa", q: "#ff6c7a"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const pressed = (t >= 8 && t <= 22);
    const ledOn = (t >= 10 && t <= 27);
    const dy = (t === 8 || t === 23) ? 1 : (pressed ? 2 : 0);

    // Metallic input/output jack nuts peeking left & right
    px(4, 9, "H"); px(4, 10, "S");
    px(17, 9, "s"); px(17, 10, "S");

    // Vivid purple metallic stompbox enclosure (12x18)
    for (let y = 2; y <= 19; y++) {
      for (let x = 5; x <= 16; x++) {
        if ((y === 2 || y === 19) && (x === 5 || x === 16)) continue;
        let c = "p";
        if (y === 2) c = "g";
        else if (y === 3 || x === 5) c = "h";
        else if (y >= 18 || x === 16) c = "d";
        px(x, y, c);
      }
    }
    // Lower bevel line across front
    for (let x = 6; x <= 15; x++) px(x, 11, "h");

    // Three black round knobs across the top
    for (const kx of [7, 10, 14]) {
      const x0 = kx === 10 ? 10 : kx;
      px(x0, 4, "m"); px(x0, 5, "k");
      if (kx !== 10) {
        px(x0 - 1, 5, "k");
        px(x0, 4, "m");
      } else {
        px(x0 + 1, 4, "m"); px(x0 + 1, 5, "k");
      }
    }
    // White dial ticks on knobs
    px(7, 4, "H"); px(10, 4, "H"); px(14, 4, "H");

    // Upper center red LED + halo glow when on
    if (ledOn) {
      px(10, 7, "q"); px(11, 7, "q");
      px(10, 8, "R"); px(11, 8, "r");
      px(9, 8, "q"); px(12, 8, "q");
      px(10, 9, "q"); px(11, 9, "q");
    } else {
      px(10, 8, "o"); px(11, 8, "o");
    }

    // Center silver footswitch washer & nut (fixed)
    for (let x = 9; x <= 12; x++) px(x, 16, "S");
    px(9, 15, "s"); px(10, 15, "H"); px(11, 15, "s"); px(12, 15, "S");

    // Clicking silver stomp plunger (drops down when pressed)
    const py = 12 + dy;
    px(10, py, "W"); px(11, py, "H");
    px(9, py + 1, "s"); px(10, py + 1, "H"); px(11, py + 1, "s"); px(12, py + 1, "S");
    if (py + 2 <= 15) {
      px(10, py + 2, "S"); px(11, py + 2, "S");
    }

    return canvas;
  };
})();
return effectpedal_8bit;
},
function(){
const capturecard_8bit = (() => {
  // キャプチャーボード 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#121620", d: "#1c202e", m: "#2e3446", h: "#464e66", e: "#687490",
    b: "#30a4ff", v: "#7660ff", p: "#c24ee8", r: "#ff5cb2", s: "#baeeff",
    W: "#ffffff", o: "#485266"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ledOn = (t % 6) < 4;

    // 3/4 oblique rounded flat black capture device (18x11)
    // Top face
    for (let y = 7; y <= 13; y++) {
      const xL = 5 - Math.floor((y - 7) * 0.45);
      const xR = 16 + Math.floor((y - 7) * 0.45);
      for (let x = xL; x <= xR; x++) {
        let c = "m";
        if (y === 7) c = "e";
        else if (y === 8 || x === xL) c = "h";
        else if (x === xR) c = "d";
        px(x, y, c);
      }
    }
    // Front thick skirt edge
    for (let y = 14; y <= 16; y++) {
      for (let x = 2; x <= 19; x++) {
        if (y === 16 && (x === 2 || x === 19)) continue;
        let c = y === 14 ? "h" : (y === 16 ? "k" : "d");
        if (y === 14 && x >= 3 && x <= 18) c = "e";
        px(x, y, c);
      }
    }

    // Diagonal RGB light band smoothly sweeping blue -> violet -> magenta -> pink
    const band = [
      [5, 13], [6, 12], [7, 12], [8, 11], [9, 11],
      [10, 10], [11, 10], [12, 9], [13, 9], [14, 8], [15, 8]
    ];
    const cols = ["b", "v", "p", "r"];
    for (let i = 0; i < band.length; i++) {
      const [bx, by] = band[i];
      const phase = ((i / band.length) - u + 10) % 1;
      const idx = Math.floor(phase * cols.length) % cols.length;
      const shine = Math.abs(phase - 0.5) < 0.08;
      px(bx, by, shine ? "s" : cols[idx]);
      if (by + 1 <= 13) px(bx, by + 1, cols[(idx + 1) % cols.length]);
    }

    // Front recessed port slot & blinking white status LED
    px(5, 15, "k"); px(6, 15, "k"); px(7, 15, "k");
    px(15, 15, ledOn ? "W" : "o");
    px(16, 15, ledOn ? "s" : "o");

    return canvas;
  };
})();
return capturecard_8bit;
},
function(){
const greenscreen_8bit = (() => {
  // クロマキー合成幕 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#222632", m: "#3a4052", h: "#606a82", s: "#7a869e",
    g: "#169434", G: "#2ace46", l: "#58f066", b: "#baffc0", W: "#eefff0"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bandPos = u * 28 - 4;
    const breeze = Math.sin(u * Math.PI * 2);

    // Top support crossbar & silver clamps
    for (let x = 4; x <= 17; x++) px(x, 2, "h");
    px(5, 2, "s"); px(16, 2, "s");

    // Taut vivid chroma-green backdrop with crisp vertical edges & subtle sheen sweep
    for (let y = 3; y <= 16; y++) {
      const sway = (y >= 7 && y <= 12 && breeze > 0.65) ? 1 : (y >= 7 && y <= 12 && breeze < -0.65 ? -1 : 0);
      for (let x = 5; x <= 16; x++) {
        let c = "G";
        if (x === 5 || y === 3) c = "l";
        else if (x === 16 || y === 16) c = "g";

        const diag = (x - 5) + (y - 3);
        if (Math.abs(diag - bandPos) < 1.2) c = "W";
        else if (Math.abs(diag - bandPos) < 2.5) c = "b";

        px(x, y, c);
      }
      // Subtle edge flutter without jaggedly shifting whole cloth
      if (sway !== 0 && (y === 9 || y === 10)) {
        px(sway > 0 ? 17 : 4, y, sway > 0 ? "g" : "l");
      }
    }

    // Rolled cassette housing at base
    for (let x = 4; x <= 17; x++) {
      px(x, 17, "h");
      px(x, 18, "m");
    }
    px(4, 17, "d"); px(17, 17, "d");

    // Central stand pillar and side folding stabilizer feet
    px(10, 19, "h"); px(11, 19, "d");
    for (let x = 4; x <= 7; x++) px(x, 19, x === 4 ? "h" : "d");
    for (let x = 14; x <= 17; x++) px(x, 19, x === 17 ? "h" : "d");

    return canvas;
  };
})();
return greenscreen_8bit;
},
function(){
const softboxlight_8bit = (() => {
  // ソフトボックス照明 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#202432", m: "#363e52", h: "#58627c",
    e: "#c2d0e4", l: "#e0ecfc", b: "#f4f8ff", W: "#ffffff",
    o: "#d6eaff", i: "#eef6ff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const glow = (1 - Math.cos(u * Math.PI * 2)) * 0.5;

    // Soft outer glowing halo around box when brightness swells
    if (glow > 0.25) {
      for (let x = 4; x <= 17; x++) {
        px(x, 2, glow > 0.65 ? "i" : "o");
        if (glow > 0.72) px(x, 14, "o");
      }
      for (let y = 3; y <= 13; y++) {
        px(3, y, glow > 0.65 ? "i" : "o");
        px(18, y, glow > 0.65 ? "i" : "o");
      }
    }

    // Black tripod legs & central vertical pole
    for (let y = 14; y <= 19; y++) {
      px(10, y, "h"); px(11, y, "d");
    }
    const legL = [[9,15],[8,16],[7,17],[6,18],[5,19]];
    const legR = [[12,15],[13,16],[14,17],[15,18],[16,19]];
    for (const [lx, ly] of legL) px(lx, ly, "m");
    for (const [rx, ry] of legR) px(rx, ry, "d");
    px(9, 14, "h"); px(12, 14, "d");

    // Large rectangular black-framed softbox head
    for (let y = 3; y <= 13; y++) {
      for (let x = 4; x <= 17; x++) {
        const border = x === 4 || x === 17 || y === 3 || y === 13;
        if (border) {
          px(x, y, y === 3 || x === 4 ? "h" : "d");
        } else {
          // Diffuser panel breathing brighter white toward peak
          const dx = Math.abs(x - 10.5) / 5.5;
          const dy = Math.abs(y - 8) / 4;
          const d = Math.hypot(dx, dy);
          let c = "l";
          if (d < 0.45 + glow * 0.65) c = "W";
          else if (d < 0.8 + glow * 0.35) c = "b";
          else if (d > 1.05 && glow < 0.45) c = "e";
          px(x, y, c);
        }
      }
    }

    return canvas;
  };
})();
return softboxlight_8bit;
},
function(){
const cameragimbal_8bit = (() => {
  // カメラスタビライザー 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#202430", m: "#363e52", h: "#58627c",
    S: "#8894ae", s: "#d0dcee",
    b: "#2a7ac6", c: "#7ad2ff", W: "#ffffff", g: "#44de7c"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function thickSeg(x0, y0, x1, y1, c1, c2) {
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const cx = x0 + (x1 - x0) * k;
      const cy = y0 + (y1 - y0) * k;
      px(cx, cy, c1);
      px(cx + 0.8, cy, c2);
      px(cx, cy + 0.8, c2);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const tilt = Math.sin(u * Math.PI * 2) * 0.42;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pivX = 11, pivY = 10;

    // Solid rotating handheld grip handle underneath pivot
    const gx0 = pivX - sa * 1;
    const gy0 = pivY + ca * 1;
    const gx1 = pivX - sa * 8.2;
    const gy1 = pivY + ca * 8.2;
    thickSeg(gx0, gy0, gx1, gy1, "h", "d");

    // 3-axis L-arm motor bracket attached to tilting handle
    const ax = pivX - ca * 4.5;
    const ay = pivY - sa * 4.5;
    thickSeg(pivX, pivY, ax, ay, "m", "d");
    thickSeg(ax, ay, ax, 6, "m", "h");

    // Silver motor joints
    px(pivX, pivY, "s"); px(pivX + 1, pivY, "S");
    px(ax, ay, "S");

    // Top compact camera kept perfectly level and horizontal
    for (let y = 3; y <= 7; y++) {
      for (let x = 7; x <= 14; x++) {
        px(x, y, y === 3 ? "h" : (y === 7 ? "d" : "m"));
      }
    }
    px(10, 2, "h"); px(11, 2, "m");
    px(8, 4, "g");
    px(11, 4, "S"); px(12, 4, "S");
    px(10, 5, "S"); px(11, 5, "b"); px(12, 5, "c"); px(13, 5, "S");
    px(11, 6, "W"); px(12, 6, "b");

    return canvas;
  };
})();
return cameragimbal_8bit;
},
function(){
const pendisplay_8bit = (() => {
  // 液晶ペンタブレット 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#1e2230", m: "#343a4c", h: "#58627a",
    k: "#1a2032", g: "#283048",
    s: "#8896b2", H: "#d6e2f4",
    c: "#3eceff", C: "#acf0ff", p: "#ff60b8", P: "#ffc2e4", W: "#ffffff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const penDy = Math.round(Math.sin(u * Math.PI * 2) * 0.7);

    // Rear folding stand lip peeking underneath
    for (let x = 5; x <= 13; x++) px(x, 18, x < 8 ? "m" : "d");

    // Tilted landscape-oblique black LCD pen display frame
    for (let y = 5; y <= 17; y++) {
      const k = (y - 5) / 12;
      const xL = Math.round(3 - k * 1);
      const xR = Math.round(15 - k * 1);
      for (let x = xL; x <= xR; x++) {
        const edge = y === 5 || y === 17 || x === xL || x === xR;
        if (edge) {
          px(x, y, y === 5 || x === xL ? "h" : "d");
        } else {
          px(x, y, (x + y < 16) ? "g" : "k");
        }
      }
    }

    // Glowing cyan & pink smooth curve flowing across dark screen
    const curve = [
      [5,14],[5,13],[5,12],[6,10],[7,9],[9,9],[10,10],[10,12],[9,13],[7,14],[6,15]
    ];
    const head = Math.floor(u * curve.length);
    for (let i = 0; i < curve.length; i++) {
      const [cx, cy] = curve[i];
      const dist = (head - i + curve.length) % curve.length;
      if (dist === 0) px(cx, cy, "W");
      else if (dist <= 4) px(cx, cy, i < 6 ? "C" : "P");
      else px(cx, cy, i < 6 ? "c" : "p");
    }

    // Crisp black stylus pen resting straight along the right edge
    const steps = 11;
    for (let i = 0; i <= steps; i++) {
      const sx = Math.round(19 - i * 0.27);
      const sy = Math.round(5 + penDy + i);
      if (i === 0) px(sx, sy, "H");
      else if (i === 3 || i === 4) { px(sx, sy, "s"); px(sx + 1, sy, "d"); }
      else if (i === steps) px(sx, sy, "c");
      else { px(sx, sy, "m"); px(sx + 1, sy, "d"); }
    }

    return canvas;
  };
})();
return pendisplay_8bit;
},
function(){
const actioncamera_8bit = (() => {
  // アクションカメラ 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#202430", m: "#363e52", h: "#58627c", s: "#8894ae",
    k: "#16223a", b: "#306cb2", c: "#8ad6ff", W: "#ffffff",
    r: "#f43038", R: "#ffa6a0", o: "#7a1820", l: "#2e4e6a"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const recOn = (t % 12) < 7;
    const glintPos = ((u * 2) % 1) * 10 - 3;

    // Top shutter button with red accent
    px(5, 4, "r"); px(6, 4, "r"); px(7, 4, "h");

    // Bottom twin mounting fingers
    for (const mx of [8, 12]) {
      px(mx, 17, "h"); px(mx + 1, 17, "d");
      px(mx, 18, "m"); px(mx + 1, 18, "d");
      px(mx, 19, "d"); px(mx + 1, 19, "d");
    }
    px(9, 18, "s");

    // Matte-black cube action camera body
    for (let y = 5; y <= 16; y++) {
      for (let x = 3; x <= 18; x++) {
        if ((y === 5 || y === 16) && (x === 3 || x === 18)) continue;
        let c = "m";
        if (y === 5 || x === 3) c = "h";
        else if (y === 16 || x === 18) c = "d";
        px(x, y, c);
      }
    }

    // Small front LCD status screen on left + blinking red record LED
    for (let y = 8; y <= 13; y++) {
      for (let x = 5; x <= 8; x++) px(x, y, y === 8 ? "h" : "l");
    }
    px(6, 6, recOn ? "R" : "o");
    px(5, 6, recOn ? "r" : "d");

    // Large protruding round wide-angle lens on right
    const cx = 13.5, cy = 10.5;
    for (let y = 6; y <= 15; y++) {
      for (let x = 9; x <= 18; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > 4.4) continue;
        if (d >= 3.4) {
          px(x, y, dy < 0 ? "s" : "d");
        } else if (d >= 2.2) {
          let c = "b";
          if (Math.abs((dx + dy) - glintPos) < 1.1) c = "c";
          px(x, y, c);
        } else {
          let c = "k";
          if (Math.abs((dx + dy) - glintPos) < 1.0) c = "W";
          else if (Math.abs((dx + dy) - glintPos) < 1.9) c = "c";
          px(x, y, c);
        }
      }
    }

    return canvas;
  };
})();
return actioncamera_8bit;
},
function(){
const teleprompter_8bit = (() => {
  // テレプロンプター 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#1e2230", m: "#343a4c", h: "#58627c", s: "#8894ae",
    g: "#3e6c94", G: "#76b6e0", b: "#b0e0fa", c: "#e0f6ff", W: "#ffffff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const scroll = u * 9;

    // Black camera prompter outer hood
    for (let y = 3; y <= 15; y++) {
      const xL = 3 + Math.max(0, Math.floor((10 - y) * 0.25));
      const xR = 18 - Math.max(0, Math.floor((10 - y) * 0.25));
      for (let x = xL; x <= xR; x++) {
        if (y === 3 || y === 4 || x === xL || x === xR) {
          px(x, y, y === 3 || x === xL ? "h" : "d");
        } else {
          px(x, y, "d");
        }
      }
    }

    // Bottom display base rail housing
    for (let y = 16; y <= 18; y++) {
      for (let x = 2; x <= 19; x++) {
        px(x, y, y === 16 ? "h" : (y === 18 ? "d" : "m"));
      }
    }
    for (let x = 4; x <= 17; x++) px(x, 17, "s");

    // Angled translucent half-mirror glass pane tilted inside hood
    for (let y = 5; y <= 15; y++) {
      const shift = Math.floor((y - 5) * 0.2);
      const gx0 = 6 - shift;
      const gx1 = 15 - shift;
      for (let x = gx0; x <= gx1; x++) {
        const edge = x === gx0 || x === gx1 || y === 5 || y === 15;
        let c = edge ? "g" : "G";
        // Smooth upward scrolling light-cyan script line bands
        if (!edge) {
          const linePhase = ((y + scroll) % 3);
          if (linePhase < 1.0 && x >= gx0 + 1 && x <= gx1 - 1) {
            c = linePhase < 0.45 ? "c" : "b";
          }
        }
        px(x, y, c);
      }
    }
    // Diagonal crisp glass reflection highlight
    px(7, 6, "W"); px(6, 7, "W");

    return canvas;
  };
})();
return teleprompter_8bit;
},
function(){
const videomixer_8bit = (() => {
  // 映像スイッチャー 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#12141e", d: "#1e2230", m: "#32384a", h: "#4c566e",
    S: "#8894ae", s: "#c2d0e4", H: "#f4f8ff",
    r: "#e82e3a", R: "#ff9094", o: "#70222a",
    g: "#30d462", G: "#a2ffbc", q: "#1c5c30",
    y: "#ffc63e"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // Lever moves front (bottom) -> back (top) -> hold -> back to front
    let leverPos = 0, swapped = false;
    if (t < 14) leverPos = t / 13;
    else if (t < 24) { leverPos = 1; swapped = true; }
    else if (t < 38) { leverPos = 1 - (t - 24) / 13; swapped = true; }

    // Matte-black wide tabletop video switcher body (3/4 oblique)
    for (let y = 6; y <= 18; y++) {
      const xL = y < 14 ? 3 : 2;
      const xR = y < 14 ? 20 : 21;
      for (let x = xL; x <= xR; x++) {
        let c = "m";
        if (y === 6 || x === xL) c = "h";
        else if (y === 18 || x === xR) c = "d";
        px(x, y, c);
      }
    }
    // Small top mode indicator dots
    px(4, 7, "y"); px(6, 7, "S"); px(8, 7, "S");

    // Two rows of chunky red program / green preview buttons
    for (let i = 0; i < 4; i++) {
      const bx = 4 + i * 3;
      const topLit = !swapped ? (i === 1) : (i === 2);
      const botLit = !swapped ? (i === 2) : (i === 1);
      // Top row (Red program)
      px(bx, 10, topLit ? "R" : "o"); px(bx + 1, 10, topLit ? "r" : "o");
      px(bx, 11, topLit ? "r" : "o"); px(bx + 1, 11, topLit ? "r" : "o");
      // Bottom row (Green preview)
      px(bx, 14, botLit ? "G" : "q"); px(bx + 1, 14, botLit ? "g" : "q");
      px(bx, 15, botLit ? "g" : "q"); px(bx + 1, 15, botLit ? "g" : "q");
    }

    // Dark recessed fader slot on right
    for (let y = 8; y <= 16; y++) {
      px(18, y, "k"); px(19, y, "k");
    }
    // Sliding silver T-bar lever tucked neatly inside console right edge
    const ly = Math.round(15 - leverPos * 6);
    px(18, ly + 1, "S"); px(19, ly + 1, "S");
    for (let x = 16; x <= 20; x++) {
      px(x, ly, x <= 18 ? "H" : "s");
    }

    return canvas;
  };
})();
return videomixer_8bit;
}
]);
