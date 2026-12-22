window.pixelBatch("3671-8bit",[
function(){
const fourinarow_8bit = (() => {
  // 四目並べボード 12fps・40コマ
  const S = 22, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    B: "#1644a2", b: "#2a76e0", h: "#6eb8ff",
    R: "#a21826", r: "#e8303a", rl: "#ff8682",
    Y: "#c28a14", y: "#fad030", yl: "#fff48e",
    w: "#ffffff", k: "#202a4a"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  function chip(x, y, isRed) {
    px(x, y, isRed ? "rl" : "w");
    px(x + 1, y, isRed ? "r" : "y");
    px(x, y + 1, isRed ? "r" : "y");
    px(x + 1, y + 1, isRed ? "R" : "Y");
  }

  const grid = [
    [0, 0, 0, 0, 0],
    [0, 2, 0, 0, 0],
    [1, 1, 2, 0, 1],
    [2, 1, 1, 2, 1]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 落下する黄色いチップ（列2, 行1へ）
    let dropY = 2, show = true, landed = false;
    if (t <= 14) {
      const u = t / 14;
      dropY = Math.round(2 + u * u * 7);
    } else if (t <= 20) {
      const u = (t - 14) / 6;
      dropY = Math.round(9 - Math.sin(u * Math.PI) * 1.4 * (1 - u));
      landed = true;
    } else if (t <= 32) {
      dropY = 9; landed = true;
    } else {
      show = false;
    }

    if (show && dropY < 5) chip(10, dropY, false);

    // 青いスタンド脚
    rect(2, 18, 5, 19, "B");
    rect(16, 18, 19, 19, "B");
    px(2, 18, "h"); px(16, 18, "h");

    // 青い縦型格子フレーム
    rect(3, 5, 18, 18, "b");
    rect(3, 5, 18, 5, "h");
    rect(3, 5, 3, 18, "h");
    rect(18, 6, 18, 18, "B");
    rect(4, 18, 18, 18, "B");

    const xs = [4, 7, 10, 13, 16];
    const ys = [6, 9, 12, 15];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 5; c++) {
        rect(xs[c], ys[r], xs[c] + 1, ys[r] + 1, "k");
        const v = grid[r][c];
        if (v === 1) chip(xs[c], ys[r], true);
        else if (v === 2) chip(xs[c], ys[r], false);
      }
    }

    // 隙間を落ちて跳ねる黄色いチップ
    if (show && dropY >= 5) {
      chip(10, dropY, false);
      if (!landed) {
        rect(10, 8, 11, 8, "b");
      } else if (t >= 15 && t <= 18) {
        px(9, 8, "w"); px(12, 8, "w");
      }
    }

    return canvas;
  };
})();
return fourinarow_8bit;
},
function(){
const battleshipgrid_8bit = (() => {
  // 海戦ボードゲーム 12fps・44コマ
  const S = 22, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#1c2648", n: "#2e4074", l: "#526ca8",
    O: "#14588a", o: "#2284c2", g: "#44aee8",
    s: "#8a94a8", S: "#c2ccde", w: "#f4f8ff",
    R: "#b01a2a", r: "#f43a42", c: "#a4ecff"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 上の縦フタ（レーダー盤ケース）
    rect(4, 2, 17, 10, "n");
    rect(4, 2, 17, 2, "l");
    rect(17, 3, 17, 10, "D");

    // 下の斜めトレイ（自艦隊盤ケース）
    for (let y = 11; y <= 19; y++) {
      const xL = y < 18 ? (y < 14 ? 3 : 2) : 2;
      const xR = y < 18 ? (y < 14 ? 18 : 19) : 19;
      rect(xL, y, xR, y, y >= 18 ? "D" : "n");
    }
    // ヒンジ
    rect(4, 10, 17, 11, "D");
    px(6, 10, "l"); px(15, 10, "l");

    // 上の海格子盤
    for (let y = 4; y <= 9; y++) {
      for (let x = 5; x <= 16; x++) {
        px(x, y, (x % 2 === 0 || y % 2 === 0) ? "o" : "g");
      }
    }
    // 既存の赤・白ピン
    px(7, 6, "r"); px(9, 6, "r");
    px(6, 4, "w"); px(14, 8, "w"); px(15, 4, "w");

    // 新しい赤いピンが刺さり白い波紋が光って戻る
    if (t >= 8 && t <= 32) {
      const pop = t <= 11 ? 1 : 0;
      px(12, 6 - pop, "w");
      px(12, 7 - pop, "r");
      if (t >= 11 && t <= 26) {
        const rad = Math.round(1 + (t - 11) * 0.2);
        const col = t < 18 ? "w" : "c";
        for (const [dx, dy] of [[-rad, 0], [rad, 0], [0, -rad], [0, rad]]) {
          const rx = 12 + dx, ry = 6 + dy;
          if (rx >= 5 && rx <= 16 && ry >= 4 && ry <= 9) px(rx, ry, col);
        }
      }
    }

    // 下の海格子盤
    for (let y = 12; y <= 17; y++) {
      const xL = y < 14 ? 4 : 3;
      const xR = y < 14 ? 17 : 18;
      for (let x = xL; x <= xR; x++) {
        px(x, y, (x % 2 === 0 || y % 2 === 0) ? "o" : "O");
      }
    }

    // 小さな灰色艦艇
    rect(5, 13, 10, 13, "S"); px(7, 12, "w"); px(10, 13, "s");
    rect(13, 15, 16, 15, "S"); px(14, 14, "w"); px(16, 15, "s");
    rect(5, 16, 8, 16, "S"); px(6, 15, "w");

    return canvas;
  };
})();
return battleshipgrid_8bit;
},
function(){
const jigsawmat_8bit = (() => {
  // ジグソーパズル盤 12fps・44コマ
  const S = 22, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#3692ec", S: "#7aceff", w: "#ffffff",
    y: "#fcd63a", Y: "#fff498",
    G: "#22863e", g: "#3eba56", l: "#7ce276",
    D: "#764822", d: "#b07238", h: "#e0a860",
    k: "#282c42", a: "#24527e", b: "#1a5c2e"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  function art(lx, ly) {
    if (Math.hypot(lx - 3, ly - 3) < 1.8) return Math.hypot(lx - 3, ly - 3) < 1 ? "Y" : "y";
    if ((lx >= 8 && lx <= 11 && ly === 3) || (lx >= 9 && lx <= 10 && ly === 2)) return "w";
    const hb = 8 + Math.sin(lx * 0.45 + 0.6) * 1.4;
    const hf = 10 + Math.sin(lx * 0.35 - 1.1) * 1.2;
    if (ly >= hf) return ly < hf + 1 ? "l" : (ly >= 12 ? "G" : "g");
    if (ly >= hb) return ly < hb + 1 ? "g" : "G";
    return ly < 6 ? "S" : "s";
  }

  function inLast(lx, ly) {
    return (lx >= 9 && ly >= 9) || (lx === 8 && ly === 11) || (lx === 11 && ly === 8);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 木のパズル枠
    rect(2, 2, 19, 19, "d");
    rect(2, 2, 19, 2, "h");
    rect(2, 2, 2, 19, "h");
    rect(19, 3, 19, 19, "D");
    rect(3, 19, 19, 19, "D");

    const ox = 4, oy = 4;
    for (let ly = 0; ly < 14; ly++) {
      for (let lx = 0; lx < 14; lx++) {
        if (inLast(lx, ly)) { px(ox + lx, oy + ly, "k"); continue; }
        let ch = art(lx, ly);
        if ((lx === 4 || lx === 9 || ly === 4 || ly === 9) && lx > 0 && ly > 0 && lx < 13 && ly < 13) {
          if (!((lx === 4 && ly === 6) || (ly === 4 && lx === 6))) {
            ch = (ch === "G" || ch === "g" || ch === "l") ? "b" : "a";
          }
        }
        px(ox + lx, oy + ly, ch);
      }
    }

    // 欠けた最後の一片がふわりと降りてぴたりとはまる
    let fy = 4, glint = -1;
    if (t <= 14) {
      const u = t / 14;
      fy = Math.round((1 - u * u) * 4);
    } else if (t <= 34) {
      fy = 0;
      if (t >= 16 && t <= 28) glint = t - 16;
    } else {
      const u = (t - 34) / 10;
      fy = Math.round(u * u * 4);
    }

    for (let ly = 8; ly < 14; ly++) {
      for (let lx = 8; lx < 14; lx++) {
        if (!inLast(lx, ly)) continue;
        px(ox + lx, oy + ly - fy, art(lx, ly));
      }
    }
    if (fy > 0) {
      // 浮いているピースを際立たせるハイライト
      px(ox + 9, oy + 9 - fy, "w");
      px(ox + 13, oy + 13 - fy, "G");
    }

    // 完成時のきらり光沢
    if (glint >= 0) {
      const diag = glint * 2.8 - 2;
      for (let ly = 0; ly < 14; ly++) {
        for (let lx = 0; lx < 14; lx++) {
          if (Math.abs((lx + ly) - diag) < 1.2) px(ox + lx, oy + ly, "w");
        }
      }
      if (glint >= 5 && glint <= 10) {
        px(16, 16, "Y");
        px(15, 16, "w"); px(17, 16, "w");
        px(16, 15, "w"); px(16, 17, "w");
      }
    }

    return canvas;
  };
})();
return jigsawmat_8bit;
},
function(){
const tangrampuzzle_8bit = (() => {
  // タングラムパズル 12fps・44コマ
  const S = 24, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1628", D: "#282a3e", h: "#4c506c",
    r: "#e4303a", R: "#ff7676",
    b: "#2a80e8", B: "#8ad0ff",
    y: "#f8d02e", Y: "#fff28c",
    g: "#2eb25c", G: "#7ae286",
    o: "#f48422", O: "#ffc25c",
    p: "#984ad0", P: "#d48ef6",
    c: "#22c2d6", C: "#92ecf6"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function poly(pts, ch, hi) {
    let minY = S, maxY = 0, avgY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = Math.floor(q[1]);
      if (q[1] > maxY) maxY = Math.ceil(q[1]);
      avgY += q[1];
    }
    avgY /= pts.length;
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) {
          px(x, y, hi && y < avgY - 1 ? hi : ch);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    const ox = 4, oy = 4, W = 16;
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        let ch = y >= 4 && y <= 19 && x >= 4 && x <= 19 ? "k" : "D";
        if (y === 3 || x === 3) ch = "h";
        px(x, y, ch);
      }
    }

    const q = (x, y) => [ox + x, oy + y];
    // 6枚の固定幾何学タイル
    poly([q(0, 0), q(8, 8), q(0, 16)], "r", "R");
    poly([q(16, 8), q(16, 16), q(8, 16)], "g", "G");
    poly([q(8, 8), q(12, 4), q(16, 8), q(12, 12)], "y", "Y");
    poly([q(12, 4), q(16, 0), q(16, 8)], "o", "O");
    poly([q(4, 12), q(8, 8), q(12, 12)], "p", "P");
    poly([q(0, 16), q(4, 12), q(12, 12), q(8, 16)], "c", "C");

    // 浮いてくるりと回る青い大三角タイル
    let angle = 0, lift = 0;
    if (t >= 6 && t <= 36) {
      const u = (t - 6) / 30;
      lift = Math.sin(u * Math.PI) * 1.4;
      angle = u * Math.PI * 2;
    }
    const base = [q(0, 0), q(16, 0), q(8, 8)];
    const cx = ox + 8, cy = oy + 2.8;
    const ca = Math.cos(angle), sa = Math.sin(angle);
    if (lift > 0.3) poly(base.map(([x, y]) => [x, y + 1]), "k", null);
    const rot = base.map(([x, y]) => {
      const dx = x - cx, dy = y - cy;
      return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca - lift];
    });
    poly(rot, "b", "B");

    return canvas;
  };
})();
return tangrampuzzle_8bit;
},
function(){
const slidepuzzle_8bit = (() => {
  // スライドパズル盤 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#8a1626", r: "#d62e38", p: "#ff7672",
    s: "#b0b8cc", W: "#e8eef8", w: "#ffffff",
    k: "#221e30", t: "#d698a2"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  function drawTile(x, y, hi) {
    rect(x, y, x + 2, y + 2, "W");
    px(x, y, "w"); px(x + 1, y, "w"); px(x, y + 1, "w");
    px(x + 2, y + 1, hi ? "t" : "s");
    px(x + 1, y + 2, hi ? "t" : "s");
    px(x + 2, y + 2, hi ? "t" : "s");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 赤い角丸正方形フレーム
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        if ((y === 2 || y === 21) && (x === 2 || x === 21)) continue;
        let ch = "r";
        if (y === 2 || x === 2) ch = "p";
        else if (y === 21 || x === 21) ch = "R";
        px(x, y, ch);
      }
    }
    // 暗い内枠（4×4マス）
    rect(4, 4, 19, 19, "k");

    let dxA = 0, dyB = 0;
    const step = 4;
    if (t >= 4 && t <= 10) dxA = (t - 4) / 6 * step;
    else if (t > 10 && t < 34) dxA = step;
    else if (t >= 34 && t <= 40) dxA = (1 - (t - 34) / 6) * step;

    if (t >= 14 && t <= 20) dyB = (t - 14) / 6 * step;
    else if (t > 20 && t < 24) dyB = step;
    else if (t >= 24 && t <= 30) dyB = (1 - (t - 24) / 6) * step;

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (r === 3 && c === 3) continue;
        let x = 4 + c * step, y = 4 + r * step, hi = false;
        if (r === 3 && c === 2) { x += dxA; hi = dxA > 0 && dxA < step; }
        if (r === 2 && c === 2) { y += dyB; hi = dyB > 0 && dyB < step; }
        drawTile(Math.round(x), Math.round(y), hi);
      }
    }

    return canvas;
  };
})();
return slidepuzzle_8bit;
},
function(){
const cryptexbox_8bit = (() => {
  // 脱出パズル暗号箱 12fps・44コマ
  const S = 22, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#4c2816", w: "#7a4424", l: "#ac6a38",
    b: "#b07a1c", g: "#eeb83a", G: "#ffec86",
    W: "#ffffff", k: "#221822", y: "#ffe060"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  function gear(cx, cy, phase) {
    px(cx, cy, "k");
    const offsets = phase ? [[0, -1], [0, 1], [-1, 0], [1, 0]] : [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (const [dx, dy] of offsets) px(cx + dx, cy + dy, dx + dy < 0 ? "G" : "g");
    const ring = phase ? [[-1, -1], [1, -1], [-1, 1], [1, 1]] : [[0, -1], [0, 1], [-1, 0], [1, 0]];
    for (const [dx, dy] of ring) px(cx + dx, cy + dy, "b");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    let dialShift = 0, gearPh = 0, lidLift = 0;
    if (t >= 4 && t <= 16) dialShift = Math.floor((t - 4) / 3);
    if (t >= 8 && t <= 26) gearPh = Math.floor((t - 8) / 3) % 2;
    if (t >= 16 && t <= 23) lidLift = Math.round((t - 16) / 7 * 3);
    else if (t > 23 && t <= 31) lidLift = 3;
    else if (t > 31 && t <= 39) lidLift = Math.round((1 - (t - 31) / 8) * 3);

    // 濃い茶色の木箱本体
    rect(3, 10, 18, 19, "w");
    rect(3, 10, 18, 10, "l");
    rect(3, 18, 18, 19, "D");
    rect(3, 14, 18, 14, "D");
    // 真鍮の隅金具
    rect(3, 10, 4, 11, "g"); rect(17, 10, 18, 11, "g");
    rect(3, 18, 4, 19, "g"); rect(17, 18, 18, 19, "g");
    px(3, 10, "G"); px(18, 19, "b");

    // 連動して回る真鍮歯車
    gear(5, 14, gearPh);
    gear(16, 14, 1 - gearPh);

    // 3つの回転ダイヤル金具
    for (let i = 0; i < 3; i++) {
      const dx = 8 + i * 2;
      rect(dx, 12, dx, 16, "g");
      const sh = i === 1 ? dialShift : 0;
      for (let y = 12; y <= 16; y++) {
        if ((y + sh) % 2 === 0) px(dx, y, i === 1 && t >= 4 && t <= 16 ? "W" : "G");
        else px(dx, y, "b");
      }
    }

    // 蓋の隙間から漏れる金の光
    if (lidLift > 0) {
      rect(4, 10 - lidLift, 17, 9, "y");
      rect(6, 10 - lidLift, 15, 10 - lidLift, "W");
      if (lidLift >= 2) {
        px(7, 5 - (t % 2), "W");
        px(14, 4 - ((t + 1) % 2), "G");
        px(11, 3, "W");
      }
    }

    // 浮き上がる上蓋
    const ly = 6 - lidLift;
    rect(2, ly, 19, ly + 3, "w");
    rect(2, ly, 19, ly, "l");
    rect(2, ly + 3, 19, ly + 3, "D");
    rect(5, ly, 6, ly + 3, "g");
    rect(15, ly, 16, ly + 3, "g");
    rect(10, ly + 2, 11, ly + 4, "G");
    px(11, ly + 4, "b");

    return canvas;
  };
})();
return cryptexbox_8bit;
},
function(){
const escapepadlock_8bit = (() => {
  // 謎解きダイヤル錠 12fps・44コマ
  const S = 24, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#282c3e", m: "#484e66", l: "#767e9a",
    s: "#929eb8", W: "#ced8ec", w: "#fcfeff",
    R: "#a41826", r: "#e8343e", rl: "#ff8682",
    B: "#1a52b2", b: "#3a90f4", bl: "#92d6ff",
    Y: "#c28e16", y: "#fad436", yl: "#fff494",
    G: "#1a8444", g: "#38c262", gl: "#8af09a"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    let spin = 0, pop = 0;
    if (t >= 4 && t <= 16) spin = (t - 4) / 12 * 8;
    if (t >= 15 && t <= 19) pop = Math.round((t - 15) / 4 * 2);
    else if (t > 19 && t <= 31) pop = 2;
    else if (t > 31 && t <= 37) pop = Math.round((1 - (t - 31) / 6) * 2);

    // 銀のU字金具（パチンと跳ね上がる）
    const sy = 4 - pop;
    rect(9, sy, 14, sy, "s");
    rect(10, sy, 13, sy, "W");
    px(10, sy, "w");
    px(8, sy + 1, "W"); px(9, sy + 1, "m"); px(14, sy + 1, "m"); px(15, sy + 1, "s");
    rect(7, sy + 2, 8, 9 - pop, "s");
    rect(7, sy + 2, 7, 9 - pop, "W");
    px(8, sy + 2, "m");
    rect(15, sy + 2, 16, 9 - pop + (pop > 0 ? 0 : 1), "s");
    rect(16, sy + 2, 16, 9 - pop + (pop > 0 ? 0 : 1), "m");
    px(15, sy + 2, "W");

    // 黒い細長い金属ボディ
    rect(7, 10, 16, 21, "m");
    rect(8, 10, 15, 10, "l");
    rect(7, 10, 7, 21, "l");
    rect(16, 11, 16, 21, "k");
    rect(8, 21, 16, 21, "k");

    // 赤・青・黄・緑の4つのダイヤル輪
    const rings = [
      { y: 11, d: "R", m: "r", l: "rl", rot: 0 },
      { y: 14, d: "B", m: "b", l: "bl", rot: 0 },
      { y: 17, d: "Y", m: "y", l: "yl", rot: 0 },
      { y: 20, d: "G", m: "g", l: "gl", rot: spin }
    ];
    for (const rg of rings) {
      for (let x = 6; x <= 17; x++) {
        let ch = x <= 9 ? rg.l : x >= 15 ? rg.d : rg.m;
        const g = Math.floor(((x - 6 + rg.rot) % 3 + 3) % 3);
        if (g === 0) ch = rg.d;
        px(x, rg.y, ch);
        px(x, rg.y + 1, ch === rg.l ? rg.m : rg.d);
      }
      px(8, rg.y, "w");
    }
    // 錠底の角を整え
    rect(7, 21, 16, 21, "k");
    px(6, 21, "G"); px(17, 21, "G");

    // 開錠フラッシュ
    if (t >= 18 && t <= 22) {
      px(17, 7, "w"); px(18, 8, "yl"); px(16, 6, "w");
    }

    return canvas;
  };
})();
return escapepadlock_8bit;
},
function(){
const sugorokumap_8bit = (() => {
  // すごろくボード 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#ceba92", c: "#f4e4c0", C: "#fff8e2", t: "#a47244",
    g: "#8ab056", G: "#3e8648", k: "#f876a4", y: "#fcd43e",
    R: "#a41826", r: "#ea303a", p: "#ff8682",
    b: "#4cb0f2", w: "#ffffff"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  function line(x0, y0, x1, y1, ch) {
    let a = Math.round(x0), b = Math.round(y0);
    const c = Math.round(x1), d = Math.round(y1);
    const dx = Math.abs(c - a), sx = a < c ? 1 : -1;
    const dy = -Math.abs(d - b), sy = b < d ? 1 : -1;
    let err = dx + dy;
    for (let i = 0; i < 32; i++) {
      px(a, b, ch);
      if (a === c && b === d) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }

  const nodes = [
    [5, 16], [10, 16], [16, 16],
    [16, 10], [16, 5], [10, 5],
    [5, 5], [5, 10], [10, 10]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // クリーム色のすごろく盤
    rect(2, 2, 19, 19, "c");
    rect(2, 2, 19, 2, "C");
    rect(2, 19, 19, 19, "s");
    rect(19, 2, 19, 19, "s");
    for (let x = 3; x <= 18; x++) { px(x, 3, "t"); px(x, 18, "t"); }
    for (let y = 3; y <= 18; y++) { px(3, y, "t"); px(18, y, "t"); }

    // うずまき状の道
    for (let i = 0; i < nodes.length - 1; i++) {
      line(nodes[i][0], nodes[i][1], nodes[i + 1][0], nodes[i + 1][1], "t");
    }

    // 山・花・池・ゴールの小さな絵マス
    for (let i = 0; i < nodes.length; i++) {
      const [nx, ny] = nodes[i];
      const isGoal = i === nodes.length - 1;
      rect(nx - 1, ny - 1, nx + 1, ny + 1, isGoal ? "y" : "C");
      if (isGoal) { px(nx, ny, "r"); px(nx, ny - 1, "w"); }
      else if (i % 4 === 1) { px(nx, ny - 1, "G"); px(nx - 1, ny, "g"); px(nx + 1, ny, "G"); }
      else if (i % 4 === 2) { px(nx, ny, "y"); px(nx - 1, ny, "k"); px(nx + 1, ny, "k"); }
      else if (i % 4 === 3) { px(nx, ny, "b"); px(nx + 1, ny, "b"); }
    }

    // 左の赤い小駒が二マス跳ね進んで戻る
    let pxP = nodes[0][0], pyP = nodes[0][1], hop = 0;
    if (t >= 4 && t <= 12) {
      const u = (t - 4) / 8;
      pxP = nodes[0][0] + (nodes[1][0] - nodes[0][0]) * u;
      pyP = nodes[0][1] + (nodes[1][1] - nodes[0][1]) * u;
      hop = Math.sin(u * Math.PI) * 3;
    } else if (t > 12 && t <= 16) {
      pxP = nodes[1][0]; pyP = nodes[1][1];
    } else if (t > 16 && t <= 24) {
      const u = (t - 16) / 8;
      pxP = nodes[1][0] + (nodes[2][0] - nodes[1][0]) * u;
      pyP = nodes[1][1] + (nodes[2][1] - nodes[1][1]) * u;
      hop = Math.sin(u * Math.PI) * 3;
    } else if (t > 24 && t <= 30) {
      pxP = nodes[2][0]; pyP = nodes[2][1];
    } else if (t > 30 && t <= 44) {
      const u = (t - 30) / 14;
      pxP = nodes[2][0] + (nodes[0][0] - nodes[2][0]) * u;
      pyP = nodes[2][1] + (nodes[0][1] - nodes[2][1]) * u;
      hop = Math.sin(u * Math.PI) * 2.5;
    }

    const ix = Math.round(pxP), iy = Math.round(pyP);
    px(ix, iy + 1, "s");
    const hy = Math.round(pyP - hop);
    px(ix, hy - 2, "w");
    px(ix, hy - 1, "r"); px(ix + 1, hy - 1, "R");
    px(ix - 1, hy, "p"); px(ix, hy, "r"); px(ix + 1, hy, "R");

    return canvas;
  };
})();
return sugorokumap_8bit;
},
function(){
const trpgscreen_8bit = (() => {
  // TRPGマスター衝立 12fps・44コマ
  const S = 22, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#182248", n: "#283a72", l: "#425e9e",
    d: "#ba861c", g: "#f8cc42", G: "#fff494",
    s: "#768aa8", W: "#b0c2da", w: "#ffffff",
    B: "#16489e", b: "#3086ec", c: "#92d8ff",
    R: "#921a28", r: "#e0343e", p: "#ff8a84",
    f: "#2a7656"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  function die(cx, cy, d, m, l, spin) {
    const x = Math.round(cx), y = Math.round(cy);
    const pts = spin ? [[0, -1], [-1, 0], [1, 0], [0, 1], [-1, 1], [1, -1]] : [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [0, 1]];
    for (const [dx, dy] of pts) px(x + dx, y + dy, dx + dy < 0 ? l : dx + dy > 0 ? d : m);
    px(x, y - 1, "w");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 三つ折りの濃紺マスター衝立
    rect(2, 4, 6, 15, "D");
    rect(7, 3, 14, 14, "n");
    rect(15, 4, 19, 15, "D");

    // 淡く輝く金縁
    const sheenX = 2 + Math.round((t / N) * 18);
    for (let x = 7; x <= 14; x++) {
      px(x, 3, Math.abs(x - sheenX) < 2 ? "G" : "g");
      px(x, 14, Math.abs(x - sheenX) < 2 ? "G" : "d");
    }
    for (let y = 3; y <= 14; y++) { px(7, y, "g"); px(14, y, "g"); }
    for (let x = 2; x <= 6; x++) { px(x, 4, Math.abs(x - sheenX) < 2 ? "G" : "d"); px(x, 15, "d"); }
    for (let x = 15; x <= 19; x++) { px(x, 4, Math.abs(x - sheenX) < 2 ? "G" : "d"); px(x, 15, "d"); }

    // 城の地図アート（星・丘・城塔）
    px(9, 5, "G"); px(12, 6, "w");
    rect(8, 12, 13, 13, "f"); px(10, 11, "f");
    rect(9, 9, 12, 12, "s");
    rect(9, 7, 10, 11, "W");
    px(9, 6, "g"); px(12, 7, "g");
    px(10, 9, "G");
    // 側面模様
    px(4, 7, "l"); px(5, 11, "f");
    px(17, 8, "l"); px(16, 12, "f");

    // 手前の多面体ダイス二個（青が一回転して輝く）
    let hop = 0, spinning = false;
    if (t >= 6 && t <= 26) {
      const u = (t - 6) / 20;
      hop = Math.sin(u * Math.PI) * 2;
      spinning = (t % 4 < 2);
    }
    die(14, 17, "R", "r", "p", false);
    die(8, 17 - hop, "B", "b", "c", spinning);
    if (t >= 26 && t <= 31) {
      px(7, 15, "w"); px(9, 15, "G");
    }

    return canvas;
  };
})();
return trpgscreen_8bit;
},
function(){
const meeplegroup_8bit = (() => {
  // ボードゲーム木駒セット 12fps・40コマ
  const S = 22, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#a41826", r: "#e8343e", rl: "#ff8682",
    B: "#1a52b6", b: "#3a92f6", bl: "#92d6ff",
    Y: "#c28a16", y: "#fcd234", yl: "#fff494",
    G: "#1a8644", g: "#38c262", gl: "#8af09a",
    w: "#ffffff"
  };

  const shape = [
    ".##.",
    ".##.",
    "####",
    ".##.",
    "#..#"
  ];

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function drawMeeple(x0, botY, d, m, l, squash) {
    const h = squash ? 4 : 5;
    for (let r = 0; r < h; r++) {
      const sr = squash && r >= 2 ? r + 1 : r;
      const row = shape[sr];
      for (let c = 0; c < 4; c++) {
        if (row[c] !== "#") continue;
        let ch = c === 0 ? l : c === 3 ? d : m;
        if (sr === 0 && c === 1) ch = "w";
        px(x0 + c, botY - h + 1 + r, ch);
      }
    }
  }

  const pawns = [
    { x: 1, d: "R", m: "r", l: "rl", st: 2 },
    { x: 6, d: "B", m: "b", l: "bl", st: 9 },
    { x: 11, d: "Y", m: "y", l: "yl", st: 16 },
    { x: 16, d: "G", m: "g", l: "gl", st: 23 }
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    for (const p of pawns) {
      const dt = t - p.st;
      let hop = 0, sq = false;
      if (dt >= 0 && dt <= 10) hop = Math.round(Math.sin(dt / 10 * Math.PI) * 5);
      else if (dt === 11 || dt === 12) sq = true;
      drawMeeple(p.x + 1, 15 - hop, p.d, p.m, p.l, sq);
    }

    return canvas;
  };
})();
return meeplegroup_8bit;
}
]);
