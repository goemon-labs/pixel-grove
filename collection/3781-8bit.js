window.pixelBatch("3781-8bit",[
function(){
const magneticstirrer_8bit = (() => {
  // マグネチックスターラー 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#eaf0f8", A: "#c2cee0", D: "#94a2b8",
    g: "#c0e4fa", G: "#88bee0",
    d: "#2076ca", b: "#40a6f4", c: "#84d6ff", f: "#c6f0ff",
    k: "#485266", e: "#3eda7c"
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
    const spin = u * Math.PI * 2 * 4;

    // White square oblique hotplate base (3/4 view)
    for (let y = 13; y <= 15; y++) {
      const xL = 5 - (y - 13);
      const xR = 16 + (y - 13);
      for (let x = xL; x <= xR; x++) {
        px(x, y, y === 13 || x === xL ? "W" : (x === xR ? "A" : "L"));
      }
    }
    for (let y = 16; y <= 19; y++) {
      for (let x = 3; x <= 18; x++) {
        px(x, y, y === 16 ? "L" : (y === 19 ? "D" : "A"));
      }
    }
    // Control knob & green indicator LED on front plate
    px(5, 17, "k"); px(6, 17, "k");
    px(15, 17, "e"); px(16, 17, "W");

    // Clear glass beaker sitting atop hotplate
    for (let y = 4; y <= 13; y++) {
      for (let x = 6; x <= 15; x++) {
        if (x === 6 || x === 15) {
          px(x, y, x === 6 ? "W" : "G");
        } else if (y === 4) {
          px(x, y, x < 10 ? "W" : "g");
        } else if (y === 13) {
          px(x, y, "G");
        } else if (y < 7) {
          px(x, y, x === 7 ? "W" : "g");
        }
      }
    }
    // Beaker flared spout rim on top-left
    px(5, 4, "W"); px(16, 4, "G");

    // Swirling blue liquid with central funnel vortex dipping downward
    for (let y = 7; y <= 12; y++) {
      for (let x = 7; x <= 14; x++) {
        const dx = x - 10.5;
        const dip = Math.max(0, 2.2 - Math.abs(dx) * 0.75);
        const surfY = 7 + dip + Math.sin(spin + dx * 0.8) * 0.35;
        if (y < surfY) continue;
        let c = "b";
        if (y < surfY + 0.9) c = "f";
        else if (Math.abs(dx) < 1.2 && y <= 10) c = "c";
        else if (y >= 11 || x >= 13) c = "d";
        px(x, y, c);
      }
    }
    // Rapidly spinning white magnetic stir bar at bottom center
    const barW = Math.round(Math.abs(Math.cos(spin)) * 2.2);
    for (let dx = -barW; dx <= barW; dx++) {
      px(10.5 + dx, 12, dx === 0 ? "W" : "f");
    }
    // Glass glare strip
    px(7, 8, "W"); px(7, 9, "W");

    return canvas;
  };
})();
return magneticstirrer_8bit;
},
function(){
const seismograph_8bit = (() => {
  // 地震計 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#2a3040", m: "#444c62", h: "#6c7894",
    S: "#9caac2", s: "#d8e2f4",
    W: "#ffffff", p: "#e8ecf4", A: "#c0c8d6", g: "#acc4da",
    r: "#e42a36", R: "#ff8a8a", k: "#981c26"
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
    const phase = u * Math.PI * 2 * 2;
    const quake = (p) => (Math.sin(p * 1.45) * 1.8 + Math.sin(p * 3.1) * 0.9);
    const penDx = Math.round(quake(phase));

    // Heavy dark metal base plate
    for (let y = 17; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        px(x, y, y === 17 ? "h" : (y === 19 ? "d" : "m"));
      }
    }

    // White rotating chart drum on right
    for (let y = 5; y <= 16; y++) {
      for (let x = 9; x <= 17; x++) {
        let c = "W";
        if (x >= 16) c = "A";
        else if (x >= 14) c = "p";
        else if ((y + Math.round(u * 12)) % 3 === 0) c = "g";
        px(x, y, c);
      }
    }
    // Silver drum top & bottom end caps + vertical axle
    for (let x = 9; x <= 17; x++) {
      px(x, 4, x < 14 ? "s" : "S");
      px(x, 16, "S");
    }
    px(13, 3, "s"); px(13, 2, "S");

    // Continuous jagged red seismogram wave scrolling downward on drum paper
    for (let y = 5; y <= 15; y++) {
      const waveX = 13 + Math.round(quake(phase + (11 - y) * 0.6));
      const cx = Math.max(10, Math.min(16, waveX));
      px(cx, y, y === 11 ? "R" : "r");
    }

    // Left vertical support pillar
    for (let y = 4; y <= 16; y++) {
      px(4, y, "h"); px(5, y, "d");
    }
    px(3, 8, "S"); px(6, 8, "S"); px(4, 7, "s");

    // Thin silver pendulum arm swinging to the red stylus pen on the drum
    const tipX = 13 + Math.max(-2, Math.min(2, penDx));
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const ax = 5 + (tipX - 5) * k;
      const ay = 8 + (11 - 8) * k;
      px(ax, ay, i > 7 ? "r" : "s");
    }
    // Red stylus pen body & glowing tip
    px(tipX, 11, "R");
    px(tipX - 1, 10, "r");
    px(tipX, 12, "k");

    return canvas;
  };
})();
return seismograph_8bit;
},
function(){
const oscilloscope_8bit = (() => {
  // オシロスコープ 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#222a36", d: "#768092", m: "#a4aec0", h: "#d4dcea",
    g: "#123824", G: "#225636",
    l: "#7aec48", L: "#ceff86", W: "#ffffff",
    r: "#e84244", y: "#face44", b: "#44a8ee"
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
    const phase = u * Math.PI * 2 * 2;

    // Top carry handle
    for (let x = 7; x <= 14; x++) px(x, x === 7 || x === 14 ? 4 : 3, "h");
    px(7, 5, "d"); px(14, 5, "d");

    // Rubber base feet
    px(3, 18, "k"); px(4, 18, "k"); px(16, 18, "k"); px(17, 18, "k");

    // Cool-gray horizontal oscilloscope casing (3/4 right depth)
    for (let y = 5; y <= 17; y++) {
      for (let x = 2; x <= 19; x++) {
        let c = "m";
        if (y === 5 || x === 2) c = "h";
        else if (x >= 18) c = "d";
        else if (y === 17) c = "d";
        px(x, y, c);
      }
    }

    // Left dark CRT bezel & dark-green graticule screen
    for (let y = 7; y <= 15; y++) {
      for (let x = 3; x <= 12; x++) {
        const edge = y === 7 || y === 15 || x === 3 || x === 12;
        if (edge) {
          px(x, y, "k");
        } else {
          const grid = (x === 6 || x === 9 || y === 11);
          px(x, y, grid ? "G" : "g");
        }
      }
    }

    // Bright lime-green smooth sine wave scrolling left -> right across screen
    for (let x = 4; x <= 11; x++) {
      const wy = 11 + Math.round(Math.sin((x - 4) * 0.9 - phase) * 2.4);
      px(x, wy, wy <= 9 || wy >= 13 ? "W" : "L");
      const ny = wy + 1;
      if (ny <= 14 && (x % 2 === 0)) px(x, ny, "l");
    }

    // Right-side colorful control knob group
    px(14, 7, "r"); px(16, 7, "y");
    px(14, 10, "k"); px(15, 10, "h"); px(16, 10, "k");
    px(14, 11, "d"); px(16, 11, "d");
    px(14, 13, "b"); px(16, 13, "k");
    px(14, 15, "k"); px(16, 15, "k");

    return canvas;
  };
})();
return oscilloscope_8bit;
},
function(){
const voltmeter_8bit = (() => {
  // 電圧計 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#10121c", d: "#1e2230", m: "#343a4c", h: "#525c76",
    W: "#ffffff", L: "#e8eef6", A: "#c2ccde", t: "#768092",
    r: "#e82e38", R: "#ff908e", o: "#8a1a24", s: "#98a4ba"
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

    // Smooth needle sweep left -> right, tiny quiver, smoothly back left
    let ang;
    if (u < 0.42) {
      const k = u / 0.42;
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ang = -0.8 + e * 1.45;
    } else if (u < 0.65) {
      ang = 0.65 + Math.sin((u - 0.42) * 55) * 0.08;
    } else {
      const k = (u - 0.65) / 0.35;
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ang = 0.65 - e * 1.45;
    }

    // Sloped trapezoidal black analog voltmeter housing
    for (let y = 3; y <= 14; y++) {
      for (let x = 4; x <= 17; x++) {
        if (y === 3 && (x === 4 || x === 17)) continue;
        let c = "m";
        if (y === 3 || x === 4) c = "h";
        else if (x === 17) c = "d";
        px(x, y, c);
      }
    }
    // Lower protruding sloped front terminal bench
    for (let y = 14; y <= 18; y++) {
      const pad = y < 16 ? 18 - y : 0;
      const xL = 2 + Math.max(0, 16 - y);
      const xR = 19 - Math.max(0, 16 - y);
      for (let x = xL; x <= xR; x++) {
        px(x, y, y === 14 || (y === 15 && pad > 0) ? "h" : (y === 18 ? "k" : "d"));
      }
    }

    // Crisp white fan-shaped analog scale dial face
    for (let y = 5; y <= 12; y++) {
      for (let x = 5; x <= 16; x++) {
        let c = y === 5 ? "W" : (y === 12 ? "A" : "L");
        if (x === 5 && y <= 8) c = "W";
        px(x, y, c);
      }
    }
    // Dark tick marks along upper arc
    const ticks = [[6,7],[8,6],[10,6],[11,6],[13,6],[15,7]];
    for (const [tx, ty] of ticks) px(tx, ty, "t");

    // Slender red needle pivoting from bottom center of dial (10.5, 12)
    const pivX = 10.5, pivY = 12;
    for (let r = 1; r <= 6.2; r += 0.8) {
      const nx = pivX + Math.sin(ang) * r;
      const ny = pivY - Math.cos(ang) * r;
      if (ny >= 5 && nx >= 5 && nx <= 16) {
        px(nx, ny, r > 4.5 ? "R" : "r");
      }
    }
    px(10, 12, "s"); px(11, 12, "s");

    // Front red (+) and black/silver (-) binding terminals
    px(6, 15, "R"); px(7, 15, "r"); px(6, 16, "r"); px(7, 16, "o");
    px(14, 15, "s"); px(15, 15, "h"); px(14, 16, "k"); px(15, 16, "k");

    return canvas;
  };
})();
return voltmeter_8bit;
},
function(){
const vandegraaff_8bit = (() => {
  // バンデグラフ起電機 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", H: "#e2eaf6", s: "#b0bed4", m: "#7686a0", d: "#4e5c76",
    g: "#c2e6fa", G: "#8ac0e4",
    c: "#4aceff", C: "#a8f0ff", r: "#e8363e"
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
    const sparkL = (t % 18) < 5;
    const sparkR = ((t + 9) % 18) < 5;
    const flash = sparkL || sparkR;

    // White compact base housing with red power switch
    for (let y = 16; y <= 19; y++) {
      for (let x = 6; x <= 15; x++) {
        if (y === 16 && (x === 6 || x === 15)) continue;
        let c = y === 16 || x === 6 ? "W" : (y === 19 || x === 15 ? "m" : "H");
        px(x, y, c);
      }
    }
    px(13, 17, "r"); px(8, 17, "d");

    // Clear glass vertical column housing conveyor belt
    for (let y = 10; y <= 15; y++) {
      px(9, y, "W");
      px(10, y, y % 2 === Math.floor(t / 3) % 2 ? "d" : "G");
      px(11, y, "g");
      px(12, y, "G");
    }

    // Large gleaming round silver metal dome sphere on top
    const cx = 10.5, cy = 6.5;
    for (let y = 2; y <= 11; y++) {
      for (let x = 6; x <= 15; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy > 18.2) continue;
        let c = "s";
        if (dx < -1 && dy < -1) c = "W";
        else if (dx < 0.5 && dy < 0.5) c = flash ? "W" : "H";
        else if (dx > 2 || dy > 2) c = "m";
        if (flash && Math.abs(dx) > 2.8 && Math.abs(dy) < 2) c = "C";
        px(x, y, c);
      }
    }

    // Alternating jagged cyan-white static electric sparks snapping left & right
    if (sparkL) {
      const pts = [[5,6,"C"],[4,5,"c"],[3,6,"W"],[2,4,"C"],[3,8,"c"]];
      for (const [sx, sy, c] of pts) px(sx, sy, c);
      if (t % 2 === 0) { px(2, 6, "c"); px(4, 7, "W"); }
    }
    if (sparkR) {
      const pts = [[16,6,"C"],[17,5,"c"],[18,6,"W"],[19,4,"C"],[18,8,"c"]];
      for (const [sx, sy, c] of pts) px(sx, sy, c);
      if (t % 2 === 0) { px(19, 6, "c"); px(17, 7, "W"); }
    }

    return canvas;
  };
})();
return vandegraaff_8bit;
},
function(){
const radiometer_8bit = (() => {
  // ラジオメーター 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", e: "#dceaf8", g: "#d6f0ff", G: "#98ceee", d: "#5e94ba",
    k: "#202434", m: "#444c62", s: "#9aa8be"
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
    const spin = u * Math.PI * 2;

    // Flared clear glass pedestal foot & stem
    for (let x = 7; x <= 14; x++) {
      px(x, 18, x < 10 ? "W" : "G");
      px(x, 19, x > 11 ? "d" : "G");
    }
    for (let y = 14; y <= 17; y++) {
      px(9, y, "g"); px(10, y, "s"); px(11, y, "G"); px(12, y, "d");
    }

    // Round translucent pale-blue glass bulb
    const cx = 10.5, cy = 8.5;
    for (let y = 2; y <= 15; y++) {
      for (let x = 4; x <= 17; x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > 40) continue;
        let c = "g";
        if (d2 > 31) c = (dx < 0 && dy < 0) ? "W" : (dx > 2 || dy > 2 ? "d" : "G");
        px(x, y, c);
      }
    }

    // Vertical thin silver spindle needle inside bulb
    for (let y = 5; y <= 14; y++) px(10, y, "s");

    // Four horizontally spinning diamond vanes (crisp white vs black)
    const vanes = [];
    for (let i = 0; i < 4; i++) {
      const a = spin + (i * Math.PI) / 2;
      const vx = Math.cos(a) * 3.8;
      const vz = Math.sin(a);
      vanes.push({ vx, vz, isWhite: Math.sin(a) >= 0 });
    }
    vanes.sort((a, b) => a.vz - b.vz);

    for (const v of vanes) {
      const x = Math.round(10.5 + v.vx);
      const step = x >= 10 ? 1 : -1;
      for (let ax = 10; ax !== x; ax += step) px(ax, 9, "s");
      if (v.isWhite) {
        px(x, 7, "s");
        px(x, 8, "W");
        px(x, 9, "W");
        px(x, 10, "s");
        if (Math.abs(v.vx) < 2.8) px(x + (v.vx >= 0 ? 1 : -1), 8, "e");
      } else {
        px(x, 7, "m");
        px(x, 8, "k");
        px(x, 9, "k");
        px(x, 10, "m");
        if (Math.abs(v.vx) < 2.8) px(x + (v.vx >= 0 ? 1 : -1), 8, "k");
      }
    }

    px(6, 5, "W"); px(7, 4, "W"); px(6, 6, "W");

    return canvas;
  };
})();
return radiometer_8bit;
},
function(){
const gyroscope_8bit = (() => {
  // ジャイロスコープ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#a47222", g: "#e0ac36", h: "#ffe06c", W: "#fffad0",
    S: "#626e86", s: "#9caac2", H: "#d6e2f4", w: "#ffffff"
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
    const tilt = Math.sin(u * Math.PI * 2) * 0.36;
    const spin = u * Math.PI * 2 * 5;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);

    // Small sturdy silver pedestal stand
    for (let x = 7; x <= 14; x++) {
      px(x, 18, x < 10 ? "H" : "S");
      px(x, 19, "S");
    }
    for (let y = 16; y <= 17; y++) {
      px(10, y, "H"); px(11, y, "s");
    }

    // Center of precessing ring pivoting around (10.5, 16)
    const pivX = 10.5, pivY = 16;
    const cx = pivX + sa * 7;
    const cy = pivY - ca * 7;

    // Thick spinning silver flywheel disk across center perpendicular to axis
    for (let k = -5; k <= 5; k++) {
      const fx = cx + ca * k;
      const fy = cy + sa * k;
      const glint = Math.sin(spin + k * 0.6) > 0.35;
      px(fx, fy, glint ? "w" : (k < 0 ? "H" : "s"));
      px(fx - sa, fy + ca, k > 2 ? "S" : "s");
    }

    // Vertical silver inner axle spindle
    for (let k = -6; k <= 6; k++) {
      const ax = cx + sa * k;
      const ay = cy - ca * k;
      px(ax, ay, k > 3 ? "w" : (k < -2 ? "S" : "H"));
    }

    // Solid golden outer circular gimbal ring rotating gently around pivot
    const r = 6.2;
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const rx = cx + Math.cos(a) * r;
      const ry = cy + Math.sin(a) * r;
      let c = "g";
      if (ry < cy - 3 && rx < cx + 1) c = "h";
      else if (ry > cy + 3 || rx > cx + 3) c = "d";
      if (i >= 40 && i <= 43) c = "W";
      px(rx, ry, c);
    }

    return canvas;
  };
})();
return gyroscope_8bit;
},
function(){
const galileothermometer_8bit = (() => {
  // ガリレオ温度計 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", g: "#dcf2ff", G: "#a4d4f2", d: "#689ec4",
    r: "#e83842", R: "#ff9492",
    b: "#348ae8", B: "#92d4ff",
    y: "#f4c634", Y: "#fff08e",
    e: "#3ac65c", E: "#9ef8ae",
    t: "#acb8cc"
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
    const sheenY = 3 + Math.round(((u * 13) % 13));

    // Flared round clear glass pedestal foot
    for (let x = 6; x <= 15; x++) {
      px(x, 18, x < 10 ? "W" : "G");
      px(x, 19, x > 11 ? "d" : "G");
    }

    // Slender vertical clear glass cylinder filled with pale liquid
    for (let y = 2; y <= 17; y++) {
      px(7, y, y === 2 ? "W" : "G");
      for (let x = 8; x <= 13; x++) {
        px(x, y, y === 2 ? "W" : "g");
      }
      px(14, y, "d");
    }
    // Rounded glass cap on top
    for (let x = 8; x <= 13; x++) px(x, 2, x < 11 ? "W" : "G");

    // 4 colorful floating glass baubles bobbing softly out of phase
    const bulbs = [
      { bx: 9, by: 5, mid: "r", hi: "R", ph: 0 },
      { bx: 11, by: 8, mid: "b", hi: "B", ph: 1.6 },
      { bx: 9, by: 11, mid: "y", hi: "Y", ph: 3.1 },
      { bx: 11, by: 14, mid: "e", hi: "E", ph: 4.5 }
    ];
    for (const b of bulbs) {
      const dy = Math.round(Math.sin(u * Math.PI * 2 + b.ph) * 1.1);
      const y = b.by + dy;
      px(b.bx, y, b.hi); px(b.bx + 1, y, b.mid);
      px(b.bx, y + 1, b.mid); px(b.bx + 1, y + 1, b.mid);
      // Tiny silver temperature tag dangling below each bauble
      if (y + 2 <= 17) px(b.bx, y + 2, "t");
    }

    // Drifting crisp white reflection streak along left glass edge
    for (let dy = 0; dy <= 1; dy++) {
      const sy = sheenY + dy;
      if (sy >= 3 && sy <= 16) px(8, sy, "W");
    }

    return canvas;
  };
})();
return galileothermometer_8bit;
},
function(){
const springscale_8bit = (() => {
  // ばねばかり 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#3686c2", b: "#60baf2", h: "#a4e0ff", W: "#ffffff",
    k: "#202e42", s: "#c2d0e4", M: "#8894ae",
    r: "#e82e38",
    g: "#b07e24", G: "#e8b63a", Y: "#ffe47a"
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

    // Stretch down smoothly, bounce slightly, rebound upward
    let pull = 0;
    if (u < 0.4) pull = Math.sin((u / 0.4) * Math.PI * 0.5) * 2.2;
    else if (u < 0.65) pull = 2.2 + Math.sin((u - 0.4) * Math.PI * 16) * 0.5;
    else pull = Math.cos(((u - 0.65) / 0.35) * Math.PI * 0.5) * 2.2;
    const dy = Math.round(pull);

    // Top silver suspension ring
    px(10, 2, "s"); px(11, 2, "W");
    px(9, 3, "M"); px(12, 3, "M");
    px(10, 4, "s"); px(11, 4, "M");

    // Sky-blue tubular scale housing with dark vertical slot
    for (let y = 5; y <= 12; y++) {
      px(8, y, y === 5 ? "W" : "h");
      px(9, y, y === 5 ? "h" : "b");
      px(10, y, y === 5 || y === 12 ? "b" : "k");
      px(11, y, y === 5 || y === 12 ? "d" : "k");
      px(12, y, "d");
      px(13, y, "d");
    }

    // Coiled silver spring stretching downward inside slot
    const ptrY = 7 + dy;
    for (let y = 6; y < ptrY; y++) {
      px(10 + (y % 2), y, "s");
    }
    // Red pointer bar
    px(9, ptrY, "r"); px(10, ptrY, "r"); px(11, ptrY, "r"); px(12, ptrY, "r");

    // Lower extending rod & silver hook
    for (let y = 13; y <= 13 + dy; y++) px(10, y, "s");
    const hookY = 14 + dy;
    px(10, hookY, "M");
    px(11, hookY, "s");

    // Round golden brass weight hanging from hook
    const wy = hookY + 1;
    px(9, wy, "Y"); px(10, wy, "G"); px(11, wy, "G"); px(12, wy, "g");
    px(8, wy + 1, "Y"); px(9, wy + 1, "G"); px(10, wy + 1, "G"); px(11, wy + 1, "G"); px(12, wy + 1, "g");
    px(9, wy + 2, "G"); px(10, wy + 2, "G"); px(11, wy + 2, "g"); px(12, wy + 2, "g");

    return canvas;
  };
})();
return springscale_8bit;
},
function(){
const cellmitosis_8bit = (() => {
  // 細胞分裂 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#44a2d6", m: "#7ad4f8", h: "#baeeff", W: "#f4fcff",
    n: "#4c2492", p: "#8048d4", l: "#bc86f8", e: "#e8ceff"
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

    // Split progresses smoothly: 0 = single round cell, 1 = pinched hourglass with two nuclei
    const split = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const sep = split * 4.1;
    const cellR = 6.3 - split * 1.45;
    const nucSep = split * 4.2;
    const nucR = 2.6 - split * 0.5;
    const cx = 10.5, cy = 10.5;

    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        // Metaball field for smooth rounded cell pinching
        const dL = Math.hypot(x - (cx - sep), y - cy);
        const dR = Math.hypot(x - (cx + sep), y - cy);
        const field = (cellR * cellR) / (dL * dL + 0.65) + (cellR * cellR) / (dR * dR + 0.65);
        const thr = 1.0 + split * 0.52;
        if (field < thr) continue;

        let c = "h";
        if (field < thr + 0.36) c = (y < cy - 2 && x < cx) ? "W" : "d";
        else if (field < thr + 0.72) c = "m";

        // Twin separating glowing purple nuclei
        const ndL = Math.hypot(x - (cx - nucSep), y - cy);
        const ndR = Math.hypot(x - (cx + nucSep), y - cy);
        const nd = Math.min(ndL, ndR);
        if (nd <= nucR) {
          if (nd <= nucR * 0.45 && y <= cy) c = "e";
          else if (nd <= nucR * 0.72) c = "l";
          else if (y > cy + 0.5) c = "n";
          else c = "p";
        }
        px(x, y, c);
      }
    }

    return canvas;
  };
})();
return cellmitosis_8bit;
}
]);
