window.pixelBatch("3471-8bit",[
function(){
const mag_grapple_gauntlet_8bit = (() => {
  // 磁気グラップル籠手 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#141222", d: "#242838", m: "#4e546a", s: "#808aa2", l: "#bcc6dc",
    O: "#9e4012", o: "#ea7420", y: "#ffba54",
    B: "#123862", b: "#1a68a2", c: "#34caf8", a: "#94f4ff", w: "#e8fcff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    // f=0で射出中が見えるようにシフト
    const gt = (t + 8) % 48;
    let ext = 0;
    if (gt < 8) ext = gt / 8;
    else if (gt < 20) ext = 1;
    else if (gt < 32) ext = 1 - (gt - 20) / 12;
    const hookX = Math.round(14 + ext * 5); // 14..19, tips up to 21

    // 甲の巻き取りリール
    rect(6, 7, 5, 3, "m");
    rect(7, 7, 3, 1, "l");
    px(8, 8, "c"); px(9, 8, "a");

    // 籠手本体（右向き・濃い銀と橙）
    rect(2, 10, 2, 6, "s"); rect(2, 10, 2, 2, "l"); rect(2, 14, 2, 2, "d");
    rect(4, 10, 7, 6, "s");
    rect(4, 10, 7, 1, "l");
    rect(4, 14, 7, 2, "m");
    // 橙のアクセント帯
    rect(5, 11, 2, 3, "o"); px(5, 11, "y");
    rect(8, 12, 3, 2, "O"); px(8, 12, "o"); px(9, 12, "y");
    // 握りこぶし
    rect(11, 10, 3, 6, "m");
    rect(11, 10, 3, 2, "l");
    px(12, 12, "d"); px(13, 12, "d");
    px(12, 14, "d"); px(13, 14, "d");

    // 青い磁力ケーブル
    if (hookX > 14) {
      for (let x = 14; x < hookX; x++) {
        px(x, 11, ((x + t) & 1) ? "a" : "c");
        px(x, 12, "b");
      }
    }

    // 青い磁力フック先端（3本爪）
    px(hookX, 11, "l"); px(hookX, 12, "s");
    px(hookX + 1, 10, "a"); px(hookX + 2, 9, ext > 0.5 ? "w" : "a");
    px(hookX + 1, 11, "w");
    px(hookX + 1, 12, "c"); px(hookX + 2, 13, "a");
    px(hookX + 1, 13, "b");

    return canvas;
  };
})();
return mag_grapple_gauntlet_8bit;
},
function(){
const stealth_optic_cloak_8bit = (() => {
  // 光学迷彩マント 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#141224", a0: "#1a1c2a", d: "#363a4c", m: "#5c6278", s: "#8890a8", l: "#bcc4d8",
    B: "#16528a", b: "#2cb0ee", c: "#7ceaff", w: "#e4fcff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const scanY = 19 - ((t * 0.7) % 14); // 下から上へ透過スキャン
    const ph = (t / 48) * Math.PI * 2;

    for (let y = 2; y <= 19; y++) {
      let half;
      if (y < 7) half = 2.6 + (y - 2) * 0.45;
      else if (y < 10) half = 4.6 + (y - 7) * 0.9;
      else half = 7.0 + (y - 10) * 0.14;
      const sway = y > 9 ? Math.round(Math.sin(ph + y * 0.35) * ((y - 9) * 0.12)) : 0;
      const xL = Math.round(10.5 - half + sway);
      const xR = Math.round(10.5 + half + sway);

      for (let x = xL; x <= xR; x++) {
        if (x < 2 || x > 19) continue;
        // 裾の波形
        if (y === 19 && ((x + Math.round(Math.sin(ph) * 1)) % 3 === 0)) continue;
        // フード内の暗い開口（人物なし）
        if (y >= 4 && y <= 7 && Math.abs(x - 10.5) <= 1.8) {
          px(x, y, "a0");
          continue;
        }
        // 六角光学迷彩グリッド判定
        const hex = ((x + (Math.floor(y / 2) % 2) * 2) % 3 === 0) || (y % 3 === 0);
        const distScan = Math.abs(y - scanY);
        if (y >= 11 && distScan < 1.3) {
          px(x, y, hex ? "w" : "c");
        } else if (y >= 12 && hex && (y > scanY || y >= 15)) {
          px(x, y, y >= 17 ? "c" : "b");
        } else if (y >= 17 && distScan < 3.5 && !hex && ((x + y) & 1)) {
          px(x, y, "B");
        } else {
          // 銀灰のドレープ陰影
          const fold = (x - xL <= 1) ? "l" : (x === xR) ? "d" : ((x + y) % 4 === 0 && y > 9) ? "s" : (x > 12 ? "d" : "m");
          px(x, y, y < 4 && x < 11 ? "l" : fold);
        }
      }
    }

    // 留め具（喉元）
    px(10, 8, "l"); px(11, 8, "c");

    return canvas;
  };
})();
return stealth_optic_cloak_8bit;
},
function(){
const glowing_nebula_8bit = (() => {
  // 発光星雲 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1034", d: "#441c76", v: "#7c30b8", m: "#a8349e", p: "#ea62c4", q: "#ffb0e8",
    b: "#2470ae", c: "#3ec6f4", a: "#9ef4ff", w: "#fffcff"
  };

  const lobes = [
    [10.5, 10.5, 6.2, 4.6, 0.0],
    [6.8, 9.2, 4.2, 3.6, 1.2],
    [14.2, 9.6, 4.2, 3.4, 2.4],
    [8.2, 13.6, 4.0, 3.2, 3.8],
    [13.4, 13.0, 3.8, 3.0, 5.0]
  ];
  const stars = [[6, 8, 0], [10, 10, 12], [15, 8, 24], [8, 14, 36], [13, 13, 18], [11, 6, 30]];

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;

    const lcs = lobes.map(([cx, cy, rx, ry, p]) => [
      cx + Math.sin(ph + p) * 0.7,
      cy + Math.cos(ph + p) * 0.6,
      rx, ry
    ]);

    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        let best = 0;
        for (const [cx, cy, rx, ry] of lcs) {
          const dx = (x - cx) / rx, dy = (y - cy) / ry;
          const d = 1 - (dx * dx + dy * dy);
          if (d > best) best = d;
        }
        if (best <= 0.06) continue;
        const swirl = Math.sin(x * 0.55 - y * 0.45 + ph) + Math.cos(y * 0.6 + ph * 0.5) * 0.5;
        if (best < 0.28) {
          px(x, y, swirl > 0.2 ? "b" : "d");
        } else if (best < 0.55) {
          px(x, y, swirl > 0.45 ? "c" : swirl > -0.1 ? "v" : "m");
        } else if (best < 0.78) {
          px(x, y, swirl > 0.3 ? "a" : swirl > -0.2 ? "p" : "m");
        } else {
          px(x, y, swirl > 0.1 ? "q" : "p");
        }
      }
    }

    // 順番にきらりと瞬く若い白星
    for (const [sx, sy, off] of stars) {
      const cyc = (t + off) % 48;
      if (cyc < 10) {
        px(sx, sy, "w");
        if (cyc >= 2 && cyc <= 6) {
          if (sx > 2) px(sx - 1, sy, "a");
          if (sx < 19) px(sx + 1, sy, "a");
          if (sy > 2) px(sx, sy - 1, "q");
          if (sy < 19) px(sx, sy + 1, "q");
        }
      } else {
        px(sx, sy, cyc % 24 < 12 ? "w" : "a");
      }
    }

    return canvas;
  };
})();
return glowing_nebula_8bit;
},
function(){
const pulsar_neutron_star_8bit = (() => {
  // パルサー中性子星 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#14183e", d: "#1c346c", m: "#2c58a4", v: "#8866e2",
    b: "#3aa2ee", c: "#7ce4ff", a: "#d6f8ff", w: "#ffffff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const ang = -0.68 + Math.sin(ph * 2) * 0.25;
    const bright = Math.cos(ph * 4) > 0;
    const cx = 10.5, cy = 10.5;

    // 傾いた磁力降着リング（奥）
    const perp = ang + Math.PI / 2;
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const rx = Math.cos(a) * 5.2, ry = Math.sin(a) * 1.6;
      const x = Math.round(cx + rx * Math.cos(perp) - ry * Math.sin(perp));
      const y = Math.round(cy + rx * Math.sin(perp) + ry * Math.cos(perp));
      if (x >= 2 && x <= 19 && y >= 2 && y <= 19 && (i % 2 === 0)) {
        px(x, y, i % 4 === 0 ? "v" : "m");
      }
    }

    // 上下両極から伸びる鋭い光ビーム
    const dx = Math.sin(ang), dy = -Math.cos(ang);
    for (const s of [-1, 1]) {
      for (let d = 1; d <= 9; d++) {
        const bx = cx + s * dx * d;
        const by = cy + s * dy * d;
        const x = Math.round(bx), y = Math.round(by);
        if (x < 2 || x > 19 || y < 2 || y > 19) continue;
        // コアビーム
        px(x, y, d < 4 ? "w" : (bright ? "a" : "c"));
        // 広がり光条
        const nx = Math.round(bx + (dy >= 0 ? 0.8 : -0.8));
        const ny = Math.round(by + (dx >= 0 ? 0.8 : -0.8));
        if (nx >= 2 && nx <= 19 && ny >= 2 && ny <= 19 && d < 8) {
          px(nx, ny, d < 5 ? "c" : "b");
        }
        const px2 = Math.round(bx - (dy >= 0 ? 0.8 : -0.8));
        const py2 = Math.round(by - (dx >= 0 ? 0.8 : -0.8));
        if (px2 >= 2 && px2 <= 19 && py2 >= 2 && py2 <= 19 && d < 7) {
          px(px2, py2, d < 4 ? "b" : "d");
        }
      }
    }

    // 周囲の輝く塵
    const dust = [[5, 6, 0], [16, 15, 16], [15, 5, 32], [6, 16, 8]];
    for (const [fx, fy, off] of dust) {
      if ((t + off) % 24 < 10) px(fx, fy, (t + off) % 24 < 4 ? "w" : "c");
    }

    // 中央の高密度中性子星コア
    for (let y = 8; y <= 13; y++) {
      for (let x = 8; x <= 13; x++) {
        const r = Math.hypot(x - cx, y - cy);
        if (r <= 1.4) px(x, y, "w");
        else if (r <= 2.3) px(x, y, bright ? "a" : "c");
        else if (r <= 2.8) px(x, y, "b");
      }
    }

    return canvas;
  };
})();
return pulsar_neutron_star_8bit;
},
function(){
const binary_star_pair_8bit = (() => {
  // 連星ペア 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#181430",
    B: "#3070d0", b: "#5cc4fc", a: "#b8eeff",
    O: "#ba3e16", o: "#f47e22", y: "#ffcc4c", l: "#fff4c4",
    v: "#da80fc", w: "#ffffff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function drawStar(cx, cy, isBlue, rOuter) {
    const cEdge = isBlue ? "B" : "O";
    const cMid = isBlue ? "b" : "o";
    const cHi = isBlue ? "a" : "y";
    const cCore = isBlue ? "w" : "l";
    for (let y = Math.floor(cy - rOuter); y <= Math.ceil(cy + rOuter); y++) {
      for (let x = Math.floor(cx - rOuter); x <= Math.ceil(cx + rOuter); x++) {
        if (x < 2 || x > 19 || y < 2 || y > 19) continue;
        const d = Math.hypot(x - cx, y - cy);
        if (d > rOuter) continue;
        if (d <= 1.1) px(x, y, cCore);
        else if (d <= 2.0) px(x, y, cHi);
        else if (d <= 2.7) px(x, y, cMid);
        else px(x, y, cEdge);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const cx = 10.5, cy = 10.5;

    // 淡い公転軌道点
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      if (i % 2 === 0) {
        px(Math.round(cx + Math.cos(a) * 5.8), Math.round(cy + Math.sin(a) * 3.8), "B");
      }
    }

    // 2つの星が斜めに小さく公転して入れ替わる
    const bx = cx + Math.cos(ph) * 5.6;
    const by = cy + Math.sin(ph) * 4.2;
    const ox = cx - Math.cos(ph) * 5.6;
    const oy = cy - Math.sin(ph) * 4.2;
    const bFront = Math.sin(ph) >= 0;

    // 二星をつなぐプラズマ光の橋
    for (let i = 1; i <= 11; i++) {
      const u = i / 12;
      const sx = Math.round(ox + (bx - ox) * u);
      const sy = Math.round(oy + (by - oy) * u + Math.sin(u * Math.PI * 2 + ph * 3) * 1.0);
      if (sx >= 2 && sx <= 19 && sy >= 2 && sy <= 19) {
        px(sx, sy, (i === 6 && (t % 4 < 2)) ? "w" : u < 0.35 ? "y" : u > 0.65 ? "a" : "v");
      }
    }

    if (bFront) {
      drawStar(ox, oy, false, 2.9);
      drawStar(bx, by, true, 3.1);
    } else {
      drawStar(bx, by, true, 2.9);
      drawStar(ox, oy, false, 3.1);
    }

    return canvas;
  };
})();
return binary_star_pair_8bit;
},
function(){
const supernova_shell_8bit = (() => {
  // 超新星残骸 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1630",
    B: "#2468ae", c: "#3ac6f8", a: "#9ef4ff",
    O: "#b84218", o: "#f48626", y: "#ffd456",
    v: "#944ada", w: "#ffffff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const pulse = Math.sin(ph * 2) * 0.55;
    const cx = 10.5, cy = 10.5;

    // 外周レース状の丸いガス殻（水色＋橙＋紫フィラメント）
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        const target = 6.5 + pulse + Math.sin(a * 6 + ph) * 0.65 + Math.cos(a * 3 - ph) * 0.4;
        const diff = Math.abs(r - target);
        if (diff <= 1.2) {
          const warm = Math.sin(a * 3 + 0.7) > 0.05;
          if (diff < 0.55) px(x, y, warm ? "y" : "a");
          else if (diff < 0.9) px(x, y, warm ? "o" : "c");
          else px(x, y, warm ? "O" : "B");
        } else if (r > 3.2 && r < target - 1.2 && Math.sin(a * 6 - ph) > 0.55 && ((x + y) & 1)) {
          px(x, y, "v");
        }
      }
    }

    // 瞬く星屑
    const sparks = [[5, 6, 0], [16, 5, 12], [17, 15, 24], [4, 15, 36]];
    for (const [sx, sy, off] of sparks) {
      if ((t + off) % 16 < 6) px(sx, sy, (t + off) % 16 < 3 ? "w" : "a");
    }

    // 中央の白い残骸中性子星
    px(10, 10, "w"); px(11, 10, "a");
    px(10, 11, "a"); px(11, 11, "w");
    if ((t % 12) < 6) { px(10, 9, "c"); px(11, 12, "c"); }

    return canvas;
  };
})();
return supernova_shell_8bit;
},
function(){
const asteroid_cluster_8bit = (() => {
  // 小惑星クラスター 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1418", d: "#3a2c28", m: "#5c463c", s: "#846656", l: "#ac8a76", h: "#ccae98",
    c: "#40daf8", y: "#ffd860", w: "#ffffff"
  };

  // 大小5つの小惑星（位置と半径、自転位相）
  const rocks = [
    { cx: 8.5, cy: 10.5, r: 4.1, ph: 0.0, spd: 1 },
    { cx: 15.8, cy: 7.2, r: 2.7, ph: 1.5, spd: -2 },
    { cx: 14.8, cy: 15.6, r: 2.9, ph: 3.1, spd: 2 },
    { cx: 5.5, cy: 16.5, r: 2.1, ph: 4.2, spd: -1 },
    { cx: 12.2, cy: 4.8, r: 1.8, ph: 2.2, spd: 3 }
  ];

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;

    rocks.forEach((rk, ri) => {
      const bob = Math.round(Math.sin(ph + rk.ph) * 0.5);
      const rcx = rk.cx, rcy = rk.cy + bob;
      const rot = ph * rk.spd + rk.ph;
      const xMin = Math.max(2, Math.floor(rcx - rk.r - 1));
      const xMax = Math.min(19, Math.ceil(rcx + rk.r + 1));
      const yMin = Math.max(2, Math.floor(rcy - rk.r - 1));
      const yMax = Math.min(19, Math.ceil(rcy + rk.r + 1));

      for (let y = yMin; y <= yMax; y++) {
        for (let x = xMin; x <= xMax; x++) {
          const dx = x - rcx, dy = y - rcy;
          const a = Math.atan2(dy, dx);
          const jag = Math.sin(a * 3 + rot) * 0.45 + Math.cos(a * 5 - rot) * 0.25;
          const d = Math.hypot(dx, dy);
          if (d > rk.r + jag) continue;
          const light = (-dx * 0.6 - dy * 0.7) / rk.r;
          if (light > 0.45) px(x, y, "h");
          else if (light > 0.1) px(x, y, "l");
          else if (light > -0.3) px(x, y, "s");
          else if (light > -0.65) px(x, y, "m");
          else px(x, y, "d");
        }
      }

      // 自転するクレーター
      const crX = Math.round(rcx + Math.cos(rot) * (rk.r * 0.4));
      const crY = Math.round(rcy + Math.sin(rot) * (rk.r * 0.3));
      if (crX >= 2 && crX <= 19 && crY >= 2 && crY <= 19) px(crX, crY, "d");
      if (ri === 0) {
        const cr2X = Math.round(rcx + Math.cos(rot + 2.4) * 2.0);
        const cr2Y = Math.round(rcy + Math.sin(rot + 2.4) * 1.6);
        if (cr2X >= 2 && cr2X <= 19 && cr2Y >= 2 && cr2Y <= 19) px(cr2X, cr2Y, "m");
      }

      // 金属鉱脈のきらめき
      const gl = (t + ri * 9) % 16;
      const gx = Math.round(rcx + Math.cos(rot + 1.0) * (rk.r * 0.55));
      const gy = Math.round(rcy + Math.sin(rot + 1.0) * (rk.r * 0.4));
      if (gx >= 2 && gx <= 19 && gy >= 2 && gy <= 19) {
        px(gx, gy, gl < 3 ? "w" : (ri % 2 === 0 ? "c" : "y"));
      }
    });

    return canvas;
  };
})();
return asteroid_cluster_8bit;
},
function(){
const volcanic_exoplanet_8bit = (() => {
  // 灼熱の系外惑星 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1018", d: "#24202a", m: "#3a3440", s: "#584e5c", l: "#7c707e",
    R: "#401612", r: "#9e2212", o: "#e24a18", a: "#ff9c24", y: "#ffe860"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const breathe = Math.sin(ph * 2); // 呼吸する溶岩発光
    const cx = 10.5, cy = 10.5, R = 8.2;

    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > R) continue;
        const nx = dx / R, ny = dy / R;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lon = Math.atan2(nx, nz) + ph;
        const lat = Math.asin(Math.max(-1, Math.min(1, ny)));

        // 網目状に走る溶岩の亀裂
        const c1 = Math.abs(Math.sin(lon * 2.0 + Math.sin(lat * 3.0) * 0.9));
        const c2 = Math.abs(Math.sin(lat * 2.6 + Math.cos(lon * 2.0) * 0.8));
        const crack = Math.min(c1, c2);
        const thresh = 0.24 + breathe * 0.04;

        if (crack < thresh * 0.42) {
          px(x, y, breathe > -0.1 ? "y" : "a");
        } else if (crack < thresh * 0.78) {
          px(x, y, breathe > 0.2 ? "a" : "o");
        } else if (crack < thresh * 1.15) {
          px(x, y, "r");
        } else {
          // 黒曜石の地殻シェーディング
          const sun = -nx * 0.55 - ny * 0.55 + nz * 0.6;
          if (sun > 0.65) px(x, y, "l");
          else if (sun > 0.35) px(x, y, "s");
          else if (sun > 0.05) px(x, y, "m");
          else px(x, y, "d");
        }
      }
    }

    return canvas;
  };
})();
return volcanic_exoplanet_8bit;
},
function(){
const ice_exoplanet_8bit = (() => {
  // 氷結の系外惑星 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#162448", d: "#1c3a7c", m: "#2c68a8", b: "#3674c0",
    s: "#68baee", c: "#ace4fc", l: "#e4f6ff", w: "#ffffff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const cx = 10.5, cy = 11.5, R = 7.4;

    // 淡い青の大気リム（ごく控えめ）
    for (let y = 3; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const r = Math.hypot(x - cx, y - cy);
        if (r > R && r <= R + 0.9 && ((x + y) & 1)) px(x, y, "s");
      }
    }

    // 氷球本体（ゆったり自転）
    for (let y = 4; y <= 19; y++) {
      for (let x = 3; x <= 18; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > R) continue;
        const nx = dx / R, ny = dy / R;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lon = Math.atan2(nx, nz) + ph;
        const lat = Math.asin(Math.max(-1, Math.min(1, ny)));

        // 深い紺色の氷河亀裂
        const f1 = Math.abs(Math.sin(lon * 2.0 + lat * 1.4));
        const f2 = Math.abs(Math.cos(lat * 2.8 - lon * 1.3));
        const sun = -nx * 0.55 - ny * 0.5 + nz * 0.65;

        if (f1 < 0.14 || f2 < 0.1) {
          px(x, y, sun > 0.3 ? "m" : "d");
        } else if (sun > 0.72) {
          px(x, y, "w");
        } else if (sun > 0.42) {
          px(x, y, "l");
        } else if (sun > 0.12) {
          px(x, y, "c");
        } else {
          px(x, y, "s");
        }
      }
    }

    // 表面から吹き上がる白い氷柱噴出（1本・現れて消える）
    const gCycle = ((t + 10) % 36) / 36;
    if (gCycle < 0.55) {
      const h = gCycle < 0.25 ? Math.ceil((gCycle / 0.25) * 3) : Math.ceil((1 - (gCycle - 0.25) / 0.3) * 3);
      for (let i = 0; i < h; i++) {
        const py = 4 - i;
        if (py >= 2) {
          px(10, py, i === h - 1 ? "w" : "l");
          if (i >= 1) px(11, py, "c");
        }
      }
    }

    return canvas;
  };
})();
return ice_exoplanet_8bit;
},
function(){
const crystal_alien_flora_8bit = (() => {
  // 異星の発光結晶草 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1a122c", d: "#361c60", m: "#5c309a", l: "#9258d4",
    P: "#a42c7c", p: "#ee58b8", q: "#ffb2e4",
    B: "#163460", b: "#247cbc", c: "#44d4fc", a: "#acf8ff", w: "#ffffff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const open = Math.round(Math.sin(ph * 2) * 0.7); // -1..1 開閉

    // 深い紫の丸い茎と根球（地面なし）
    for (let y = 10; y <= 19; y++) {
      const u = (y - 10) / 9;
      const sx = Math.round(10.5 + Math.sin(u * Math.PI * 0.9) * 1.1);
      px(sx, y, "m"); px(sx + 1, y, "d");
    }
    // 根元の球根
    px(10, 18, "l"); px(11, 18, "m"); px(12, 18, "d");
    px(10, 19, "m"); px(11, 19, "d");
    // 左右の丸まった異星葉
    px(7, 14, "l"); px(8, 14, "m"); px(9, 15, "d"); px(8, 15, "m");
    px(13, 13, "l"); px(14, 13, "m"); px(12, 14, "d"); px(13, 14, "d");

    // 発光結晶の花弁（水色＆桃色がほのかに開閉）
    // 中央花弁（水色）
    px(10, 3, "w"); px(11, 3, "w");
    px(9, 4, "a"); px(10, 4, "w"); px(11, 4, "a"); px(12, 4, "c");
    px(9, 5, "c"); px(10, 5, "a"); px(11, 5, "c"); px(12, 5, "b");
    px(9, 6, "c"); px(10, 6, "a"); px(11, 6, "c"); px(12, 6, "b");
    px(10, 7, "c"); px(11, 7, "b");

    // 左右花弁（桃色）
    const off = 1 + (open > 0 ? 1 : 0);
    // 左
    px(8 - off, 5, "q"); px(9 - off, 6, "q"); px(8 - off, 6, "p");
    px(9 - off, 7, "p"); px(8, 7, "p"); px(9, 8, "P"); px(8, 8, "P");
    px(9, 9, "P");
    // 右
    px(13 + off, 5, "q"); px(12 + off, 6, "p"); px(13 + off, 6, "q");
    px(12 + off, 7, "p"); px(13, 7, "p"); px(12, 8, "P"); px(13, 8, "P");
    px(12, 9, "P");

    // 花芯の受け皿
    px(9, 9, "m"); px(10, 9, "l"); px(11, 9, "m"); px(12, 9, "d");

    // ふわりと昇る小さな光粉
    const sp = [[6, 0], [15, 12], [7, 24], [14, 36]];
    for (const [bx, delay] of sp) {
      const u = ((t + delay) % 36) / 36;
      if (u > 0.75) continue;
      const py = Math.round(9 - (u / 0.75) * 7);
      if (py >= 2) px(bx, py, u < 0.35 ? "w" : (bx < 10 ? "a" : "q"));
    }

    return canvas;
  };
})();
return crystal_alien_flora_8bit;
}
]);
