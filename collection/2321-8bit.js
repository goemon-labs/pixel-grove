window.pixelBatch("2321-8bit",[
function(){
const terminalrun_8bit = (() => {
  // コマンド実行　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    d: "#161c36", // casing bottom shadow
    n: "#242e52", // casing mid navy
    l: "#405080", // casing bevel
    B: "#163e98", // header dark
    b: "#2472e0", // header blue
    h: "#52b2ff", // header bright
    s: "#0c1224", // inner dark screen
    k: "#1a2442", // progress bar track
    G: "#106230", // tri shadow
    g: "#22ba56", // tri mid green
    m: "#6af68c", // tri bright
    w: "#e2ffe4", // tri flash
    C: "#187ec6", // bar shadow
    c: "#4cd4ff", // bar cyan
    i: "#c0f6ff", // bar head sheen
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 24) % N) / N;

    // Rounded dark-navy terminal casing: x=2..19 (18px), y=3..18 (16px)
    for (let y = 3; y <= 18; y++) {
      for (let x = 2; x <= 19; x++) {
        if (!inRR(x, y, 2, 3, 19, 18, 2)) continue;
        let k = "n";
        if (y === 3) k = "l";
        else if (y === 18) k = "d";
        px(x, y, k);
      }
    }

    // Blue top header band
    for (let x = 3; x <= 18; x++) {
      px(x, 4, "h");
      px(x, 5, "b");
    }

    // Recessed inner dark screen
    for (let y = 6; y <= 16; y++) {
      for (let x = 3; x <= 18; x++) {
        px(x, y, "s");
      }
    }

    // Green right-pointing play triangle (blinks once early)
    const blink = p >= 0.04 && p <= 0.16;
    const tri = [
      [5, 8, 1], [5, 9, 2], [5, 10, 3], [5, 11, 2], [5, 12, 1],
    ];
    for (const [tx, ty, w] of tri) {
      for (let dx = 0; dx < w; dx++) {
        let k = "g";
        if (blink) k = dx === 0 && ty >= 9 && ty <= 11 ? "w" : "m";
        else if (ty <= 9) k = "m";
        else if (ty >= 12) k = "G";
        px(tx + dx, ty, k);
      }
    }
    px(8, 10, blink ? "w" : "m");
    px(9, 10, blink ? "m" : "g");

    // Two subtle status lines beside play triangle
    for (let x = 11; x <= 16; x++) px(x, 9, "l");
    for (let x = 11; x <= 14; x++) px(x, 11, "n");

    // Bottom cyan progress bar extending smoothly left -> right
    let prog;
    if (p < 0.14) prog = 0.08;
    else if (p < 0.72) prog = 0.08 + 0.92 * ((p - 0.14) / 0.58);
    else if (p < 0.86) prog = 1.0;
    else prog = Math.max(0.08, 1.0 - (p - 0.86) / 0.14);

    for (let x = 4; x <= 17; x++) {
      px(x, 14, "k");
      px(x, 15, "k");
    }
    const fillX = 4 + Math.round(13 * prog);
    for (let x = 4; x <= fillX; x++) {
      const head = x === fillX && prog < 0.98;
      px(x, 14, head ? "i" : "c");
      px(x, 15, head ? "c" : "C");
    }
    return canvas;
  };
})();
return terminalrun_8bit;
},
function(){
const containerbox_8bit = (() => {
  // コンテナ箱　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    D: "#104480", // deep groove / side border
    s: "#165ca6", // right shaded side panel
    g: "#1c76c0", // front groove shadow
    b: "#2c98e0", // front face sky-cyan
    h: "#62ceff", // top face / bright ridge
    i: "#b0eeff", // top bevel specular
    m: "#88aed4", // corner / door lock rod highlight
    u: "#125630", // LED off
    L: "#44ec7c", // LED lit bright green
    w: "#e8ffec", // LED flash core
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(u) * 0.8);
    const ledOn = (t <= 5) || (t >= 10 && t <= 15);

    // Top roof panel (slanted 3/4 view): y=4..6 + bob
    for (let row = 0; row < 3; row++) {
      const y = 4 + row + bob;
      const xStart = 6 - row * 2;
      const xEnd = 19 - row * 2;
      for (let x = xStart; x <= xEnd; x++) {
        const rib = (x - xStart) % 3 === 1;
        px(x, y, row === 0 || rib ? "i" : "h");
      }
    }

    // Front corrugated sky-cyan face: x=2..15, y=7..16 + bob
    for (let y = 7 + bob; y <= 16 + bob; y++) {
      for (let x = 2; x <= 15; x++) {
        const isTop = y === 7 + bob;
        const isBot = y === 16 + bob;
        const isEdge = x === 2 || x === 15;
        let k = "b";
        if (isTop) k = "i";
        else if (isBot) k = "D";
        else if (isEdge) k = x === 2 ? "h" : "D";
        else {
          const gr = (x - 3) % 3;
          k = gr === 0 ? "g" : (gr === 1 ? "h" : "b");
        }
        // Corner metal castings
        if ((x <= 3 || x >= 14) && (y <= 8 + bob || y >= 15 + bob)) {
          k = y <= 8 + bob ? "m" : "D";
        }
        px(x, y, k);
      }
    }

    // Right shaded side end-doors with lock bars
    for (let col = 0; col < 4; col++) {
      const x = 16 + col;
      const topY = 6 - Math.floor(col * 0.65) + bob;
      const botY = 16 - Math.floor(col * 0.65) + bob;
      for (let y = topY; y <= botY; y++) {
        let k = "s";
        if (y === topY || y === botY || col === 3) k = "D";
        else if (col === 1) k = "m";
        px(x, y, k);
      }
    }

    // Blinking green status LED on upper-right front corner
    const lx = 13, ly = 8 + bob;
    px(lx, ly, ledOn ? "w" : "u");
    px(lx + 1, ly, ledOn ? "L" : "u");
    px(lx, ly + 1, ledOn ? "L" : "u");
    if (ledOn) px(lx, ly - 1, "w");
    return canvas;
  };
})();
return containerbox_8bit;
},
function(){
const deployrocket_8bit = (() => {
  // 本番デプロイ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    s: "#768eb8", // cloud deep shade
    m: "#b8cae4", // cloud mid shade
    f: "#eaf1fc", // cloud bright
    w: "#ffffff", // pure white specular
    B: "#143892", // rocket blue shadow
    b: "#2472e0", // rocket vivid blue
    l: "#52b4ff", // rocket bright bevel
    i: "#b0e8ff", // porthole cyan
    n: "#445270", // nozzle dark metal
    M: "#94a6c4", // collar metal
    o: "#e05218", // outer orange flame
    a: "#ffa624", // mid flame
    y: "#ffee6c", // yellow core
    R: "#ce3438", // red fin shadow
    r: "#f66860", // red nose / fin bright
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    const lift = Math.round((0.5 + 0.5 * Math.sin(u + 0.8)) * 2.1);
    const flick = t % 6 < 3 ? 1 : 0;

    // 1. Exhaust flame underneath nozzle (dynamic flicker)
    const nozY = 12 - lift;
    const fLen = 3 + flick + (lift > 0 ? 1 : 0);
    for (let dy = 1; dy <= fLen; dy++) {
      const py = nozY + dy;
      if (py >= 17) continue;
      if (dy <= 2) {
        px(9, py, "o"); px(10, py, "y"); px(11, py, flick ? "y" : "a"); px(12, py, "o");
      } else if (dy === 3) {
        px(10, py, flick ? "a" : "o"); px(11, py, "a");
      } else {
        px(10, py, "o");
      }
    }

    // 2. Compact blue rocket rising gently
    const topY = 4 - lift;
    px(10, topY, "r"); px(11, topY, "R");
    px(9, topY + 1, "r"); px(10, topY + 1, "r"); px(11, topY + 1, "R"); px(12, topY + 1, "R");
    for (let dy = 2; dy <= 7; dy++) {
      const y = topY + dy;
      px(8, y, "l");
      px(9, y, dy < 6 ? "i" : "b");
      px(10, y, "b");
      px(11, y, "b");
      px(12, y, "b");
      px(13, y, "B");
    }
    px(7, topY + 5, "r"); px(14, topY + 5, "R");
    px(6, topY + 6, "r"); px(7, topY + 6, "R");
    px(14, topY + 6, "R"); px(15, topY + 6, "R");
    px(6, topY + 7, "R"); px(7, topY + 7, "R");
    px(14, topY + 7, "R"); px(15, topY + 7, "R");
    px(10, topY + 4, "w"); px(11, topY + 4, "i");
    px(10, topY + 5, "i"); px(11, topY + 5, "b");
    px(9, nozY, "M"); px(10, nozY, "M"); px(11, nozY, "n"); px(12, nozY, "n");

    // 3. White fluffy cloud pedestal at bottom with crisp cool underside
    const puffs = [
      [5, 16.5, 2.5], [8.5, 15.5, 3.0], [12.5, 15.5, 3.0], [16, 16.5, 2.5], [10.5, 17, 3.0]
    ];
    for (let y = 13; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        let hit = false, lit = -9;
        for (const [cx, cy, r] of puffs) {
          if (Math.hypot(x - cx, y - cy) <= r) {
            hit = true;
            lit = Math.max(lit, -((x - cx) * 0.3 + (y - cy) * 0.8) / r);
          }
        }
        if (!hit && y >= 17 && y <= 18 && x >= 5 && x <= 16) hit = true;
        if (!hit) continue;
        let k = "f";
        if (y === 19 || x === 19 || (y === 18 && (x <= 3 || x >= 17))) k = "s";
        else if (y === 18 || x === 18) k = "m";
        else if (lit > 0.35) k = "w";
        px(x, y, k);
      }
    }
    return canvas;
  };
})();
return deployrocket_8bit;
},
function(){
const dbsync_8bit = (() => {
  // データベース同期　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#143890", b: "#2270dc", l: "#4eaeff", i: "#a8e4ff", // blue DB & bottom arrow
    G: "#0e522e", g: "#1ca652", h: "#52e876", m: "#ceffd6", // green top arrow
    d: "#14203c", // tier groove rim
    w: "#ffffff", // gleam highlight
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function cyl(cx, yTop, glow) {
    const rx = 3.2;
    for (let y = yTop; y <= yTop + 7; y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (Math.abs(dx) > 1.0) continue;
        let k = "b";
        if (dx < -0.35) k = glow > 0.35 ? "i" : "l";
        else if (dx > 0.35) k = "B";
        if (glow > 0.65 && Math.abs(dx + 0.15) < 0.35) k = "w";
        if (y === yTop + 3) k = "d";
        else if (y === yTop + 4) k = glow > 0.35 ? "i" : "l";
        px(x, y, k);
      }
    }
    // Top ellipse cap
    for (let y = yTop - 1; y <= yTop + 1; y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + ((y - yTop) / 1.1) ** 2 <= 1.0) {
          px(x, y, glow > 0.55 ? "w" : (dx < 0 ? "i" : "l"));
        }
      }
    }
    for (let x = Math.floor(cx - rx + 1); x <= Math.ceil(cx + rx - 1); x++) {
      px(x, yTop + 8, x < cx ? "b" : "B");
    }
  }

  function arcArrow(isTop, phase) {
    const cx = 11.5, cy = isTop ? 6.5 : 16.5;
    const rx = 5.6, ry = 2.6;
    const dk = isTop ? "G" : "B";
    const md = isTop ? "g" : "b";
    const hi = isTop ? "h" : "l";
    const gl = isTop ? "m" : "i";
    for (let i = 0; i <= 20; i++) {
      const u = i / 22;
      const a = isTop ? (Math.PI * 1.08 + u * Math.PI * 0.80) : (Math.PI * 0.08 + u * Math.PI * 0.80);
      const ax = Math.round(cx + Math.cos(a) * rx);
      const ay = Math.round(cy + Math.sin(a) * ry);
      const du = Math.min(Math.abs(u - phase), 1 - Math.abs(u - phase));
      px(ax, ay, du < 0.1 ? "w" : (du < 0.2 ? gl : md));
      px(ax, isTop ? ay - 1 : ay + 1, du < 0.18 ? gl : (isTop ? hi : dk));
    }
    // Crisp triangular arrowheads clearly pointing right (top) / left (bottom)
    if (isTop) {
      px(16, 5, "g"); px(15, 4, "h"); px(15, 5, "g"); px(15, 6, "G");
    } else {
      px(7, 18, "b"); px(8, 17, "l"); px(8, 18, "b"); px(8, 19, "B");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = t / N;

    const leftGlow = Math.pow(Math.max(0, Math.sin(p * Math.PI * 2 + 0.5)), 2);
    const rightGlow = Math.pow(Math.max(0, -Math.sin(p * Math.PI * 2 + 0.5)), 2);

    cyl(5.0, 8, leftGlow);
    cyl(18.0, 8, rightGlow);
    arcArrow(true, (p + 0.2) % 1);
    arcArrow(false, (p + 0.7) % 1);
    return canvas;
  };
})();
return dbsync_8bit;
},
function(){
const cachebolt_8bit = (() => {
  // キャッシュ高速化　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#143890", b: "#2272de", l: "#50b2ff", i: "#a8e8ff", // blue cylinder
    d: "#14203a", // divider groove / bolt overlap seam
    A: "#a25c0c", y: "#eaa618", g: "#ffe048", w: "#ffffec", // golden lightning bolt
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  const bolt = [
    [13, 6], [14, 6], [15, 6], [16, 6],
    [12, 7], [13, 7], [14, 7], [15, 7],
    [12, 8], [13, 8], [14, 8],
    [11, 9], [12, 9], [13, 9], [14, 9],
    [10, 10], [11, 10], [12, 10], [13, 10], [14, 10], [15, 10], [16, 10], [17, 10], [18, 10],
    [10, 11], [11, 11], [12, 11], [13, 11], [14, 11], [15, 11], [16, 11], [17, 11],
    [13, 12], [14, 12], [15, 12], [16, 12],
    [13, 13], [14, 13], [15, 13],
    [12, 14], [13, 14], [14, 14],
    [12, 15], [13, 15],
    [11, 16], [12, 16],
    [11, 17],
    [10, 18],
  ];
  const boltSet = new Set(bolt.map(([x, y]) => `${x},${y}`));

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const f1 = t <= 6 ? Math.sin((t / 6) * Math.PI) : 0;
    const f2 = t >= 18 && t <= 24 ? Math.sin(((t - 18) / 6) * Math.PI) : 0;
    const flash = Math.max(f1, f2);
    const sheenY = 3 + ((t * 0.9) % 16);

    // 1. Blue 3-tier data cylinder wall
    const cx = 8.5, rx = 5.5;
    for (let y = 5; y <= 16; y++) {
      for (let x = 3; x <= 14; x++) {
        const dx = (x - cx) / rx;
        let k = "b";
        if (dx < -0.4) k = "l";
        else if (dx > 0.45) k = "B";
        if (Math.abs(y - sheenY) < 1.6 && dx < 0.15) k = dx < -0.35 ? "w" : "i";
        if (y === 9 || y === 13) k = "d";
        else if (y === 10 || y === 14) k = (k === "w") ? "w" : "l";
        px(x, y, k);
      }
    }
    // Bottom rounded cap
    for (let x = 4; x <= 13; x++) px(x, 17, x < 7 ? "l" : (x > 10 ? "B" : "b"));
    // Top ellipse cap
    for (let y = 3; y <= 5; y++) {
      for (let x = 3; x <= 14; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - 4.2) / 1.6;
        if (dx * dx + dy * dy <= 1.0) px(x, y, (dx < 0 && dy < 0.1) ? "i" : "l");
      }
    }

    // Dark seam border where lightning overlaps cylinder
    for (const [bx, by] of bolt) {
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = bx + ox, ny = by + oy;
        if (!boltSet.has(`${nx},${ny}`) && nx >= 3 && nx <= 14 && ny >= 4 && ny <= 17) {
          px(nx, ny, "d");
        }
      }
    }

    // 2. Sharp golden lightning bolt
    for (const [bx, by] of bolt) {
      let k = "g";
      if (flash > 0.55 && by >= 8 && by <= 13 && bx <= 15) k = "w";
      else if (flash > 0.25 && by < 10) k = "w";
      else if (by <= 6) k = "w";
      else if (by >= 14 || bx >= 16) k = "A";
      else if (by >= 12) k = "y";
      px(bx, by, k);
    }
    return canvas;
  };
})();
return cachebolt_8bit;
},
function(){
const buildpipeline_8bit = (() => {
  // ビルド工程　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#163c94", b: "#2476e4", l: "#52b6ff", // blue pending
    G: "#0f6632", g: "#1a9e4e", h: "#3ad670", m: "#a8ffba", // green done (richer mid for crisp white check!)
    p: "#44587e", a: "#5ee28a", // connector pipes
    w: "#ffffff", // crisp checkmark
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function stage(cx, cy, done, flash) {
    const r = 3.0;
    const dk = done ? "G" : "B";
    const md = done ? "g" : "b";
    const hi = done ? (flash ? "h" : "g") : "l";
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy) / r;
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / r;
        px(cx + dx, cy + dy, (d > 0.72 && dy > 0.15) || lit < -0.35 ? dk : (lit > 0.35 ? hi : md));
      }
    }
    if (done) {
      px(cx - 2, cy, "w");
      px(cx - 1, cy + 1, "w");
      px(cx, cy, "w");
      px(cx + 1, cy - 1, "w");
      px(cx + 2, cy - 2, "w");
    } else {
      px(cx - 1, cy - 1, "w");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;

    const cy = 12;
    const xs = [5, 12, 19];
    const doneCount = p < 0.16 ? 0 : p < 0.36 ? 1 : p < 0.56 ? 2 : p < 0.88 ? 3 : 0;

    // Connecting horizontal pipes
    for (let seg = 0; seg < 2; seg++) {
      const lit = doneCount > seg + 1 || (doneCount === seg + 1 && p > 0.22 + seg * 0.2);
      for (let x = xs[seg] + 3; x <= xs[seg + 1] - 3; x++) {
        px(x, cy - 1, lit ? "a" : "l");
        px(x, cy, lit ? "G" : "p");
      }
    }

    // Small sparkle ticks above newly completed stage
    const flashIdx = (p >= 0.16 && p < 0.28) ? 0 : (p >= 0.36 && p < 0.48) ? 1 : (p >= 0.56 && p < 0.68) ? 2 : -1;
    if (flashIdx >= 0) {
      const fx = xs[flashIdx];
      px(fx, 6, "g");
      px(fx - 2, 7, "a");
      px(fx + 2, 7, "a");
    }

    for (let i = 0; i < 3; i++) {
      stage(xs[i], cy, i < doneCount, flashIdx === i);
    }
    return canvas;
  };
})();
return buildpipeline_8bit;
},
function(){
const logstream_8bit = (() => {
  // ログ出力　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    d: "#161c38", // frame shadow
    n: "#263058", // frame mid navy
    l: "#445488", // frame top bevel
    s: "#0c1224", // inner recessed screen
    C: "#1884ce", c: "#4cd4ff", i: "#bcf6ff", // cyan bars
    G: "#127e42", g: "#40e076", m: "#baffcc", // green bars
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }

  const specs = [
    { w: 7, g: false },
    { w: 5, g: true },
    { w: 9, g: false },
    { w: 6, g: true },
    { w: 8, g: false },
    { w: 4, g: true },
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    // Scroll bottom -> top by 18px over 48 frames (6 slots * 3px = 18px exact loop!)
    const scrollPx = Math.floor((t * 18) / N);

    // Tall dark-navy rounded frame (x=4..17, y=2..19)
    for (let y = 2; y <= 19; y++) {
      for (let x = 4; x <= 17; x++) {
        if (!inRR(x, y, 4, 2, 17, 19, 2)) continue;
        let k = "n";
        if (y === 2 || x === 4) k = "l";
        else if (y === 19) k = "d";
        px(x, y, k);
      }
    }

    // Inner recessed dark screen (x=5..16, y=3..18)
    for (let y = 3; y <= 18; y++) {
      for (let x = 5; x <= 16; x++) {
        if (!inRR(x, y, 5, 3, 16, 18, 1)) continue;
        px(x, y, "s");
      }
    }

    // Scrolling alternating cyan & green short horizontal bars
    const slotH = 3;
    for (let k = -1; k < 7; k++) {
      const by = 4 + k * slotH - (scrollPx % slotH);
      const rIdx = ((k + Math.floor(scrollPx / slotH)) % specs.length + specs.length) % specs.length;
      const sp = specs[rIdx];
      const topC = sp.g ? "m" : "i";
      const midC = sp.g ? "g" : "c";
      const dimC = sp.g ? "G" : "C";
      for (let x = 6; x < 6 + sp.w && x <= 15; x++) {
        if (by >= 4 && by <= 17) px(x, by, (by <= 4 || by >= 17) ? dimC : topC);
        if (by + 1 >= 4 && by + 1 <= 17) px(x, by + 1, (by + 1 <= 4 || by + 1 >= 17) ? dimC : midC);
      }
    }
    return canvas;
  };
})();
return logstream_8bit;
},
function(){
const healthcheck_8bit = (() => {
  // 稼働ヘルスチェック　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    d: "#161e3a", // bezel shadow
    n: "#283660", // bezel mid
    l: "#4c6298", // bezel highlight
    s: "#101a34", // dial dark bg
    u: "#126236", // pulse dim green
    g: "#2cca66", // pulse vivid green
    m: "#7cfa9c", // pulse lit bright
    w: "#ffffff", // white scanning spark
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function ekgY(x) {
    const cy = 11;
    if (x < 7) return cy;
    if (x < 8.5) return cy - (x - 7) * 1.4;
    if (x < 10) return cy - 2.1 + (x - 8.5) * 3.4;
    if (x < 11.5) return cy + 3.0 - (x - 10) * 5.2;
    if (x < 13) return cy - 4.8 + (x - 11.5) * 4.8;
    if (x < 14.5) return cy + 2.4 - (x - 13) * 1.6;
    return cy;
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 19) % N) / N;

    const cx = 10.5, cy = 10.5, outerR = 8.9, innerR = 7.1;

    // Circular dark-navy monitor frame
    for (let y = 1; y <= 20; y++) {
      for (let x = 1; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > outerR) continue;
        if (d > innerR) {
          const lit = -(dx * 0.45 + dy * 0.72) / outerR;
          px(x, y, lit > 0.3 ? "l" : (lit < -0.3 ? "d" : "n"));
        } else {
          px(x, y, "s");
        }
      }
    }

    // Green EKG pulse waveform across dial
    const scanX = 4 + Math.min(1, p / 0.72) * 13;
    const lampLit = p >= 0.68 && p < 0.94;
    let prevY = ekgY(4);
    for (let x = 4; x <= 16; x++) {
      const yy = ekgY(x);
      const y0 = Math.floor(Math.min(prevY, yy));
      const y1 = Math.ceil(Math.max(prevY, yy));
      const dist = scanX - x;
      let k = "g";
      if (dist >= 0 && dist < 1.8) k = "w";
      else if (dist >= 1.8 && dist < 4.5) k = "m";
      for (let y = y0; y <= y1; y++) {
        if (Math.hypot(x - cx, y - cy) < innerR - 0.5) px(x, y, k);
      }
      prevY = yy;
    }

    // Traveling bright white spark bead
    if (p < 0.76) {
      const sx = Math.round(scanX), sy = Math.round(ekgY(scanX));
      px(sx, sy, "w");
      if (Math.hypot(sx, sy - 1 - cy) < innerR) px(sx, sy - 1, "m");
    }

    // Right-edge green status light
    px(16, 11, lampLit ? "w" : "u");
    px(15, 11, lampLit ? "m" : "g");
    return canvas;
  };
})();
return healthcheck_8bit;
},
function(){
const loadbalancer_8bit = (() => {
  // 負荷分散　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    d: "#163a94", b: "#2472e0", l: "#52b4ff", i: "#ace8ff",
    w: "#ffffff", g: "#1ace80",
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function routePt(u, idx) {
    const ys = [4.5, 10.5, 16.5];
    const ty = ys[idx];
    const x0 = 5, y0 = 10.5, x1 = 10, y1 = 10.5, x2 = 9.5, y2 = ty, x3 = 15, y3 = ty;
    const iu = 1 - u;
    return [
      iu * iu * iu * x0 + 3 * iu * iu * u * x1 + 3 * iu * u * u * x2 + u * u * u * x3,
      iu * iu * iu * y0 + 3 * iu * iu * u * y1 + 3 * iu * u * u * y2 + u * u * u * y3
    ];
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const active = Math.floor(t / 16);
    const lp = (t % 16) / 16;

    // Branching blue pipes
    for (let b = 0; b < 3; b++) {
      for (let i = 0; i <= 24; i++) {
        const [rx, ry] = routePt(i / 24, b);
        px(Math.round(rx), Math.round(ry), "b");
        px(Math.round(rx), Math.round(ry) - 1, "l");
      }
    }

    // White traveling packet along active branch
    if (lp < 0.72) {
      const u = lp / 0.72;
      for (let lag = 3; lag >= 0; lag--) {
        const lu = Math.max(0, u - lag * 0.08);
        const [rx, ry] = routePt(lu, active);
        px(Math.round(rx), Math.round(ry), lag < 2 ? "w" : "i");
      }
    }

    // Left blue inlet circular node
    const inGlow = lp < 0.22;
    for (let y = 8; y <= 13; y++) {
      for (let x = 2; x <= 7; x++) {
        const dx = x - 4.5, dy = y - 10.5;
        const d = Math.hypot(dx, dy);
        if (d > 2.8) continue;
        let k = (dx < 0 && dy < 0) ? "l" : (dy > 1.2 ? "d" : "b");
        if (inGlow && d < 1.3) k = "w";
        else if (x === 3 && y === 9) k = "w";
        px(x, y, k);
      }
    }

    // Three right stacked beveled blue server boxes
    const ys = [3, 9, 15];
    for (let b = 0; b < 3; b++) {
      const y0 = ys[b];
      const lit = b === active && lp >= 0.64;
      for (let y = y0; y <= y0 + 3; y++) {
        for (let x = 14; x <= 19; x++) {
          let k = lit ? "i" : "b";
          if (y === y0) k = lit ? "w" : "l";
          else if (y === y0 + 3) k = lit ? "l" : "d";
          px(x, y, k);
        }
      }
      // Small server status indicator + vent line
      px(15, y0 + 1, lit ? "w" : (b === active ? "g" : "i"));
      px(17, y0 + 1, lit ? "w" : "d");
      px(18, y0 + 1, lit ? "w" : "d");
    }
    return canvas;
  };
})();
return loadbalancer_8bit;
},
function(){
const envconfig_8bit = (() => {
  // 環境変数設定　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#163a94", b: "#2472e0", l: "#52b4ff", i: "#a8e4ff", // blue card
    t: "#0e2252", // recessed slider track
    s: "#a8c0e0", w: "#ffffff", // white slider knob
    A: "#9e580c", y: "#e8a618", g: "#ffe048", Y: "#ffffe8", // golden key
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;

    // Blue rounded document card (x=2..14, y=2..17)
    for (let y = 2; y <= 17; y++) {
      for (let x = 2; x <= 14; x++) {
        if ((y === 2 || y === 17) && (x === 2 || x === 14)) continue;
        let k = "b";
        if (y === 2) k = (x >= 4 && x <= 11) ? "i" : "l";
        else if (x === 2) k = "l";
        else if (y === 17 || x === 14) k = "B";
        // Folded dog-ear diagonal accent top-right
        if (x >= 11 && y <= 5 && (x - 11) + (y - 2) === 3) k = "i";
        px(x, y, k);
      }
    }

    // Two horizontal sliders sliding in OPPOSITE directions
    const slide = Math.round(Math.sin(u + 1.0) * 2.8);
    const sliders = [
      { y: 7, kx: 8 + slide },
      { y: 12, kx: 8 - slide },
    ];
    for (const sl of sliders) {
      for (let x = 4; x <= 12; x++) {
        px(x, sl.y, x <= sl.kx ? "i" : "t");
      }
      // White circular knob
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) === 1 && Math.abs(dy) === 1) continue;
          px(sl.kx + dx, sl.y + dy, dy < 0 ? "w" : (dy > 0 ? "s" : "w"));
        }
      }
    }

    // Small golden key overlapping lower-right (sparkles once per cycle)
    const keyFlash = t >= 10 && t <= 18 ? Math.sin(((t - 10) / 8) * Math.PI) : 0;
    const kf = keyFlash > 0.5;
    // Key head ring (center 13, 15)
    const ring = [
      [12, 13], [13, 13], [14, 13],
      [11, 14], [15, 14],
      [11, 15], [15, 15],
      [11, 16], [15, 16],
      [12, 17], [13, 17], [14, 17],
    ];
    for (const [kx, ky] of ring) px(kx, ky, kf && ky <= 15 ? "Y" : (ky > 15 ? "A" : "g"));
    // Key shaft & teeth right
    for (let x = 15; x <= 19; x++) {
      px(x, 15, kf ? "Y" : "g");
      px(x, 16, "y");
    }
    px(17, 17, "A"); px(19, 17, "A");
    if (keyFlash > 0.35) {
      px(18, 12, "Y");
      px(18, 11, "g");
      px(18, 13, "g");
      px(17, 12, "g");
      px(19, 12, "g");
    }
    return canvas;
  };
})();
return envconfig_8bit;
}
]);
