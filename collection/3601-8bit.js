window.pixelBatch("3601-8bit",[
function(){
const plasticmodelkit_8bit = (() => {
  // プラモデルのランナー 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    b: "#183e8a", B: "#2e72da", c: "#60aef8",
    r: "#881a30", R: "#dc3044", p: "#ff7274",
    g: "#929eba", w: "#f2f6ff", W: "#ffffff",
    y: "#fac62e", d: "#36405c"
  };

  // 青いランナー枠と4区画の白・赤・青ロボット部品（16x16）
  const base = [
    "BBBBBBBBBBBBBBBB",
    "B......BB......B",
    "B.y..y.BB.cBBc.B",
    "B.wwww.BB.BBBB.B",
    "B.wdBw.BB.BwwB.B",
    "B.gwwg.BB.bBBb.B",
    "B..BB..BB..BB..B",
    "BBBBBBBBBBBBBBBB",
    "B..BB..BB..BB..B",
    "B.wwww.BB.RRRR.B",
    "B.wBBw.BB.RppR.B",
    "B.gwwg.BB.RwwR.B",
    "B.g..g.BB.rRRr.B",
    "B..bb..BB..bb..B",
    "BBBBBBBBBBBBBBBB",
    "b..............b"
  ];

  const sheenMask = [
    "0000000000000000",
    "0000000000000000",
    "0010010000111100",
    "0011110000111100",
    "0010010000111100",
    "0011110000111100",
    "0000000000000000",
    "0000000000000000",
    "0000000000000000",
    "0011110000111100",
    "0010010000111100",
    "0011110000111100",
    "0010010000111100",
    "0000000000000000",
    "0000000000000000",
    "0000000000000000"
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ang = Math.sin(u * Math.PI * 2) * 0.11;
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const sheenPos = Math.sin(u * Math.PI * 2) * 14 + 14;
    const cx = 10.5, cy = 10.5;

    // 逆変換サンプリングで回転しても枠に隙間を作らない
    for (let y = 1; y <= 20; y++) {
      for (let x = 1; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const sx = Math.round(dx * ca - dy * sa + 7.5);
        const sy = Math.round(dx * sa + dy * ca + 7.5);
        if (sx < 0 || sx >= 16 || sy < 0 || sy >= 16) continue;
        const ch = base[sy][sx];
        if (ch === ".") continue;
        let col = P[ch];
        if (sheenMask[sy][sx] === "1") {
          const diag = sx + sy * 0.75;
          if (Math.abs(diag - sheenPos) < 1.35) col = P.W;
        }
        ctx.fillStyle = col;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return plasticmodelkit_8bit;
},
function(){
const dollhouse_8bit = (() => {
  // ミニチュアドールハウス 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    R: "#c42e34", r: "#821c24", h: "#ee5850",
    C: "#f2e4c6", c: "#d0b898", w: "#fff8e8",
    D: "#88502e", d: "#522e20", o: "#ba7c48",
    b: "#76bae8", B: "#3c76a2", s: "#cceeff",
    p: "#ee88b0", m: "#ba4e7e", g: "#70b66e",
    l: "#c26a1e", L: "#fab234", y: "#ffe480", Y: "#fffacc"
  };

  // 18x18 開放型二階建てドールハウス
  const art = [
    "..dR....RR........",
    "..dR...RhhR.......",
    "..do..RhRRR.......",
    ".....RhRRRhhR.....",
    "....RhRRRRRRhR....",
    "...RhRRRRRRRRhR...",
    "..RrrrrrrrrrrrrR..",
    ".dCCCCCCCCCCCCCCd.",
    ".dCssBbooooCCcCCd.",
    ".dCbbBboCmoCCoCCd.",
    ".dCgggooCmoCCoCCd.",
    ".dDDDDDDDDDDDDDDd.",
    ".dCCssCCoooCCCpCd.",
    ".dCCbbCCodoCCppCd.",
    ".dCCmoCCodoCCmoCd.",
    ".dCooooCodoCoooCd.",
    ".dDDDDDDDDDDDDDDd.",
    ".dddddddddddddddd."
  ];

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const wave = Math.sin((t / N) * Math.PI * 2) * 0.5 + 0.5;
    const glow = wave > 0.72 ? 3 : wave > 0.48 ? 2 : wave > 0.28 ? 1 : 0;

    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(2 + i, 2 + j, ch);
      }
    }

    // 2階右の丸ランプが温かく灯り、消えて再び点く
    if (glow === 3) {
      px(13, 10, "y"); px(14, 10, "y"); px(15, 10, "y");
      px(12, 11, "y"); px(13, 11, "Y"); px(14, 11, "Y"); px(15, 11, "y"); px(16, 11, "y");
      px(13, 12, "L"); px(14, 12, "Y"); px(15, 12, "L");
      px(14, 13, "o");
    } else if (glow === 2) {
      px(13, 11, "L"); px(14, 11, "y"); px(15, 11, "L");
      px(13, 12, "l"); px(14, 12, "L"); px(15, 12, "l");
    } else if (glow === 1) {
      px(14, 11, "L");
      px(14, 12, "l");
    } else {
      px(14, 11, "c");
      px(14, 12, "d");
    }
    return canvas;
  };
})();
return dollhouse_8bit;
},
function(){
const mini4wd_8bit = (() => {
  // 四駆レーシングトイ 12fps・24コマ
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    b: "#12368a", B: "#226ee0", c: "#4eaeff", s: "#bcecff",
    y: "#f4be22", Y: "#ffe460", o: "#b07810",
    d: "#282c40", g: "#4a506c", m: "#cedcf2", W: "#ffffff",
    r: "#f03c40", k: "#1694a4", K: "#4edce8"
  };

  // 右向きの青い四駆レーサー本体（18x9）
  const body = [
    ".BB...............",
    ".Bsc..............",
    "..bB...BBcc.......",
    "..BBccBBBBssB.....",
    ".BBBBBBBBBBBBcc...",
    ".BrrBBBBBBBrBBBc..",
    ".dBBddddddddBBBd..",
    "K..d........d...K.",
    "k...............k."
  ];

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function wheel(cx, cy, phase) {
    px(cx, cy - 1, "Y"); px(cx + 1, cy - 1, "y");
    px(cx - 1, cy, "y"); px(cx, cy, "d"); px(cx + 1, cy, "m"); px(cx + 2, cy, "y");
    px(cx - 1, cy + 1, "o"); px(cx, cy + 1, "m"); px(cx + 1, cy + 1, "d"); px(cx + 2, cy + 1, "o");
    px(cx, cy + 2, "o"); px(cx + 1, cy + 2, "o");
    if (phase === 0) { px(cx, cy, "W"); px(cx + 1, cy + 1, "g"); }
    else if (phase === 1) { px(cx + 1, cy, "W"); px(cx, cy + 1, "g"); }
    else if (phase === 2) { px(cx + 1, cy + 1, "W"); px(cx, cy, "g"); }
    else { px(cx, cy + 1, "W"); px(cx + 1, cy, "g"); }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const by = Math.round(Math.sin(u * Math.PI * 8) * 0.9);
    const phase = t % 4;
    const ox = 2, oy = 6 + by;

    // ガイドローラー奥側
    px(ox, oy + 6, t % 2 ? "s" : "k");
    px(ox + 17, oy + 6, t % 2 ? "k" : "s");

    // 車体
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, ch);
      }
    }

    // 回転するローラーのきらめき
    if (t % 2 === 0) { px(ox, oy + 7, "W"); px(ox + 16, oy + 7, "W"); }
    else { px(ox, oy + 8, "K"); px(ox + 16, oy + 8, "K"); }

    // 前後の太い黄色いタイヤ（車体から少し独立して弾む）
    const wy = 13;
    wheel(5, wy, phase);
    wheel(14, wy, (phase + 1) % 4);
    return canvas;
  };
})();
return mini4wd_8bit;
},
function(){
const rchelicopter_8bit = (() => {
  // ラジコンヘリコプター 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    r: "#88182a", R: "#d82a38", p: "#ff6662",
    w: "#d6e0f2", W: "#ffffff", g: "#98a4c0",
    b: "#387ac4", c: "#7cc8fa", s: "#d6f2ff",
    d: "#2a2e42", m: "#525c7c", l: "#8a9aba",
    y: "#fcd448"
  };

  // 右向きの赤いヘリ本体（尾翼左・風防右）
  const body = [
    ".........RppRR...",
    ".R......RWWbbcs..",
    "RRRRRRRRRWbbbbcs.",
    "rRRRRwRRRWbbbbbW.",
    ".r......rRRRRwwr.",
    ".........rRRRRr.."
  ];

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const hy = Math.round(Math.sin(u * Math.PI * 2) * 1.6);
    const cy = 9 + hy;

    // ランディングスキッド
    px(11, cy + 6, "m"); px(15, cy + 6, "m");
    for (let x = 9; x <= 18; x++) px(x, cy + 7, x === 18 ? "l" : "d");
    px(18, cy + 6, "d");

    // 尾翼と胴体
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(2 + i, cy + j, ch);
      }
    }
    px(18, cy + 4, "y");

    // 尾部の高速ローター
    const tailMode = t % 4;
    if (tailMode === 0 || tailMode === 2) {
      px(3, cy - 1, "l"); px(3, cy, "W"); px(3, cy + 1, "m");
      px(3, cy + 2, "W"); px(3, cy + 3, "l");
    } else {
      px(2, cy + 1, "W"); px(3, cy + 1, "d"); px(4, cy + 1, "W");
    }

    // 上下二段のメインローター軸
    px(13, cy - 1, "m"); px(13, cy - 2, "d"); px(13, cy - 3, "m"); px(13, cy - 4, "d");

    // 上下二段プロペラの高速回転（幅を交互に変える）
    const spans = [6, 3, 5, 2];
    const spanTop = spans[t % 4];
    const spanBot = spans[(t + 2) % 4];
    for (let dx = -spanTop; dx <= spanTop; dx++) {
      const k = Math.abs(dx) === spanTop ? "W" : Math.abs(dx) > 2 ? "l" : "m";
      px(13 + dx, cy - 4, dx === 0 ? "d" : k);
    }
    for (let dx = -spanBot; dx <= spanBot; dx++) {
      const k = Math.abs(dx) === spanBot ? "W" : Math.abs(dx) > 2 ? "l" : "m";
      px(13 + dx, cy - 2, dx === 0 ? "d" : k);
    }
    return canvas;
  };
})();
return rchelicopter_8bit;
},
function(){
const rcboat_8bit = (() => {
  // ラジコンボート 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    y: "#e4aa18", Y: "#ffd834", h: "#fff69e", o: "#a46c10",
    d: "#202230", g: "#3a3e54", m: "#929eba", s: "#c8d6ec", W: "#ffffff",
    b: "#225e94", c: "#56aee6", l: "#b6e8ff", r: "#f24444"
  };

  // 右向きのとがった黄色と黒の船体（16x10）
  const boat = [
    "...m............",
    "....m...........",
    ".....m.cb.......",
    ".....mclcb......",
    "...ggYdcccgg....",
    "..YYhYYYYYddYY..",
    "..dYrrdddddYYYo.",
    "...dddddddddYY..",
    "...ooooodddoo..."
  ];

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bob = Math.round(Math.sin(u * Math.PI * 2) * 1.4);
    const tilt = Math.sin(u * Math.PI * 2 + 0.7);
    const ox = 4, oy = 7 + bob;

    for (let j = 0; j < boat.length; j++) {
      const row = boat[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const py = oy + j + Math.round((i - 8) * tilt * 0.14);
        px(ox + i, py, ch);
      }
    }

    // 船尾の駆動軸と勢いよく回る銀プロペラ
    const pyS = oy + 7 + Math.round(-6 * tilt * 0.14);
    px(4, pyS, "m");
    px(3, pyS, "s");
    if (t % 2 === 0) {
      px(2, pyS - 2, "W"); px(2, pyS - 1, "s"); px(2, pyS, "m");
      px(2, pyS + 1, "s"); px(2, pyS + 2, "W");
    } else {
      px(2, pyS - 1, "W"); px(2, pyS, "s"); px(2, pyS + 1, "W");
    }
    return canvas;
  };
})();
return rcboat_8bit;
},
function(){
const rccontroller_8bit = (() => {
  // ラジコン送信機 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    k: "#12101c", d: "#262838", g: "#3a3e54", m: "#58607e", l: "#8490b0",
    s: "#c2cee4", W: "#ffffff",
    r: "#7e1220", R: "#d82634", p: "#ff6866", w: "#ffccc4",
    b: "#1c549e", c: "#3e98e8", C: "#98d8ff"
  };

  // 黒い四角い本体（16x10）
  const body = [
    ".mmmmmmmmmmmmmm.",
    "mggggggggggggggm",
    "mgdggdggggdggdgm",
    "mgdkkdggggdkkdgm",
    "mgdkkdg..gdkkdgm",
    "mgdkkdggggdkkdgm",
    "mgdggdgbcdgggdgm",
    "mgddddgddgddddgm",
    "dggggggggggggggd",
    ".dddddddddddddd."
  ];

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;

    // 伸縮する銀アンテナ
    for (let y = 3; y <= 8; y++) {
      px(10, y, y <= 4 ? "W" : y <= 6 ? "s" : "l");
      if (y >= 7) px(11, y, "m");
    }
    px(10, 2, "s");
    px(11, 2, "W");

    // 本体
    const ox = 3, oy = 9;
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, ch);
      }
    }

    // 中央の赤い電源LEDが点滅
    const ledOn = (t % 12) < 6;
    const ledBright = (t % 12) < 3;
    px(10, oy + 4, ledBright ? "w" : ledOn ? "p" : "r");
    px(11, oy + 4, ledBright ? "p" : ledOn ? "R" : "k");

    // 左右二本の操作スティックが交互に傾く
    const lx = Math.round(Math.sin(u * Math.PI * 2));
    const ly = Math.round(Math.cos(u * Math.PI * 4) * 0.6);
    const rx = Math.round(Math.sin(u * Math.PI * 2 + Math.PI));
    const ry = Math.round(Math.cos(u * Math.PI * 4 + Math.PI * 0.5) * 0.6);

    px(6 + lx, oy + 4 + ly, "s");
    px(7 + lx, oy + 4 + ly, "W");
    px(14 + rx, oy + 4 + ry, "s");
    px(15 + rx, oy + 4 + ry, "W");
    return canvas;
  };
})();
return rccontroller_8bit;
},
function(){
const rainbowspring_8bit = (() => {
  // レインボースプリング 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  // 赤・橙・黄・緑・青・紫（影, 基本, 明）
  const bands = [
    ["#98162c", "#ec3442", "#ff948e"],
    ["#a44212", "#f88022", "#ffca76"],
    ["#a87a10", "#fad62a", "#fff8a2"],
    ["#166e38", "#30c458", "#9cf6a2"],
    ["#16449e", "#308ef0", "#98deff"],
    ["#582294", "#9a4ae6", "#e2b6ff"]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const raw = Math.sin(u * Math.PI * 2 - Math.PI * 0.5) * 0.5 + 0.5;
    const stretch = raw < 0.08 ? 0 : Math.min(1, (raw - 0.08) / 0.84);

    // 12本の輪が筒型から左右に大きく弧を描くアーチへ伸びる
    const rings = 12;
    for (let r = rings - 1; r >= 0; r--) {
      const k = r / (rings - 1); // 0=赤(左/上), 1=紫(右/下)
      const b = Math.min(5, Math.floor(k * 6));
      const [dk, md, hi] = bands[b];

      // 伸びたときは半円アーチ状に配置し、下に空間を開ける
      const ang = (k - 0.5) * Math.PI;
      const archX = 10.5 + Math.sin(ang) * 6.8;
      const archY = 16.0 - Math.cos(ang) * 9.5;
      const stackY = 4 + k * 13;

      const cx = 10.5 * (1 - stretch) + archX * stretch;
      const cy = stackY * (1 - stretch) + archY * stretch;
      const normalAng = ang * stretch;
      const nx = Math.cos(normalAng), ny = Math.sin(normalAng);

      // 各リングの楕円を法線方向に傾けて描画
      const hw = 3.2 - stretch * 0.6;
      const hh = 1.0;
      for (let v = -1; v <= 1; v++) {
        for (let s = -4; s <= 4; s++) {
          const ex = s / hw;
          const ey = v / (hh + 0.3);
          const d = ex * ex + ey * ey;
          if (d > 1.0) continue;
          const wx = Math.round(cx + s * nx - v * ny);
          const wy = Math.round(cy + s * ny + v * nx);
          if (wx < 2 || wx > 19 || wy < 2 || wy > 19) continue;
          ctx.fillStyle = v < 0 ? hi : v === 0 ? md : dk;
          ctx.fillRect(wx, wy, 1, 1);
        }
      }
      if (r === 0 && stretch < 0.25) {
        ctx.fillStyle = dk;
        ctx.fillRect(9, 4, 4, 1);
      }
    }
    return canvas;
  };
})();
return rainbowspring_8bit;
},
function(){
const diabolo_8bit = (() => {
  // ディアボロ 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    r: "#881426", R: "#dc2636", p: "#ff625c", h: "#ffbab2",
    y: "#face34", Y: "#fff4a2",
    s: "#8894b0", m: "#ced8ee", W: "#ffffff",
    k: "#242638", d: "#424662", g: "#707898"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function line(x0, y0, x1, y1, k) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx - dy;
    for (;;) {
      px(x0, y0, k);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let hop = 0, sag = 3, dip = 0;
    if (u < 0.25) {
      const k = u / 0.25;
      sag = 3 - Math.sin(k * Math.PI);
      dip = Math.round(Math.sin(k * Math.PI));
    } else if (u < 0.72) {
      const k = (u - 0.25) / 0.47;
      hop = Math.round(Math.sin(k * Math.PI) * 5.2);
      sag = 0;
      dip = -1;
    } else {
      const k = (u - 0.72) / 0.28;
      sag = 3 + Math.round(Math.sin(k * Math.PI));
      dip = Math.round(Math.sin(k * Math.PI));
    }

    // 2本の黒い操作棒
    const lx0 = 2, ly0 = 10 + dip, lx1 = 6, ly1 = 4 + dip;
    const rx0 = 19, ry0 = 10 + dip, rx1 = 15, ry1 = 4 + dip;
    line(lx0, ly0, lx1, ly1, "k");
    line(lx0 + 1, ly0, lx0 + 2, ly0 - 2, "d");
    px(lx0, ly0 - 1, "g"); px(lx1, ly1, "m");
    line(rx0, ry0, rx1, ry1, "k");
    line(rx0 - 1, ry0, rx0 - 2, ry0 - 2, "d");
    px(rx0, ry0 - 1, "g"); px(rx1, ry1, "m");

    // 白いひも
    const dcX = 11;
    const baseY = 14;
    if (hop === 0) {
      const midY = Math.round(baseY + sag);
      line(lx1, ly1 + 1, dcX, midY, "m");
      line(rx1, ry1 + 1, dcX, midY, "m");
      line(lx1, ly1 + 2, dcX, midY + 1, "W");
      line(rx1, ry1 + 2, dcX, midY + 1, "W");
    } else {
      for (let i = 0; i <= 18; i++) {
        const f = i / 18;
        const x = Math.round(lx1 + (rx1 - lx1) * f);
        const y = Math.round((1 - f) * (1 - f) * (ly1 + 1) + 2 * (1 - f) * f * 12 + f * f * (ry1 + 1));
        px(x, y, "m");
        px(x, y + 1, "W");
      }
    }

    // 赤い鼓型の駒（回転する黄色帯付き）
    const dcY = baseY - 1 - hop;
    const spin = (t % 6) / 6;
    for (let ly = -4; ly <= 4; ly++) {
      for (let lx = -5; lx <= 5; lx++) {
        const ax = Math.abs(lx);
        const hh = ax <= 1 ? 1.3 : 1.3 + (ax - 1) * 0.72;
        if (Math.abs(ly) > hh) continue;
        let k = "R";
        if (ax <= 1) k = ly < 0 ? "W" : ly > 0 ? "s" : "k";
        else {
          const ny = ly / hh;
          if (ny < -0.5) k = "p";
          if (ny > 0.45) k = "r";
          if (ax === 3 && Math.abs(ny - (-0.65 + spin * 1.3)) < 0.35) k = ny < 0 ? "Y" : "y";
          if (ax === 4 && ny < -0.35) k = "h";
        }
        px(dcX + lx, dcY + ly, k);
      }
    }
    return canvas;
  };
})();
return diabolo_8bit;
},
function(){
const fidgetspinner_8bit = (() => {
  // ハンドスピナー 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    d: "#102c7a", b: "#2060d6", c: "#4aa2fc", s: "#ace4ff", W: "#ffffff",
    k: "#363e56", m: "#6a7694", g: "#a8b8d4", e: "#e8f0ff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const baseAng = u * Math.PI * 2;
    const glintAng = u * Math.PI * 6;
    const cx = 10.5, cy = 10.5;
    const lobeDist = 5.4;

    const lobes = [0, 1, 2].map(k => {
      const a = baseAng + k * (Math.PI * 2 / 3);
      return [cx + Math.cos(a) * lobeDist, cy + Math.sin(a) * lobeDist];
    });

    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dc = Math.hypot(x - cx, y - cy);
        let dlMin = 99;
        let insideBridge = false;
        for (let k = 0; k < 3; k++) {
          const [lx, ly] = lobes[k];
          const dl = Math.hypot(x - lx, y - ly);
          if (dl < dlMin) dlMin = dl;
          // 中心から羽根への細い橋
          const vx = lx - cx, vy = ly - cy;
          const proj = Math.max(0, Math.min(1, ((x - cx) * vx + (y - cy) * vy) / (vx * vx + vy * vy)));
          const bp = Math.hypot(x - (cx + vx * proj), y - (cy + vy * proj));
          if (bp < 2.2) insideBridge = true;
        }
        const inside = dc < 3.4 || dlMin < 3.0 || insideBridge;
        if (!inside) continue;

        // 外側羽根の穴
        if (dlMin < 1.35) {
          px(x, y, dlMin < 0.75 ? "k" : "m");
          continue;
        }
        // 中央の銀色軸受
        if (dc < 2.3) {
          if (dc < 1.0) px(x, y, "m");
          else if (dc < 1.7) px(x, y, x + y < 21 ? "W" : "g");
          else px(x, y, "k");
          continue;
        }
        // 青い金属縁と回転する白い光の筋
        const ang = Math.atan2(y - cy, x - cx);
        const da = Math.abs(Math.sin((ang - glintAng) * 0.5));
        if (da < 0.24 && (dlMin > 1.7 || dc > 2.4)) px(x, y, "W");
        else if (dlMin > 2.2 || (y - cy) > 2.8) px(x, y, "d");
        else if ((x - cx) + (y - cy) < -1.5) px(x, y, "c");
        else if (da < 0.42) px(x, y, "s");
        else px(x, y, "b");
      }
    }
    return canvas;
  };
})();
return fidgetspinner_8bit;
},
function(){
const bubblepoptoy_8bit = (() => {
  // ぷちぷちシリコン玩具 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  // 5色の横縞（影, 地, 明, 光）
  const rows = [
    ["#88182c", "#e43646", "#ff7e82", "#ffccca"],
    ["#9c4012", "#f88822", "#ffc260", "#ffe8ac"],
    ["#a47810", "#fad62a", "#fff07e", "#fffcce"],
    ["#166c3a", "#34c45e", "#80ec90", "#ceffd4"],
    ["#18469e", "#3290f2", "#7ad0ff", "#cef2ff"]
  ];

  // 各段のぷちぷち中心座標
  const bubbles = [
    [[7, 4], [10.5, 4], [14, 4]],
    [[5.5, 7.5], [9, 7.5], [12.5, 7.5], [16, 7.5]],
    [[4.2, 11], [7.4, 11], [10.6, 11], [13.8, 11], [17, 11]],
    [[5.5, 14.5], [9, 14.5], [12.5, 14.5], [16, 14.5]],
    [[7, 17.5], [10.5, 17.5], [14, 17.5]]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 中央列5個が左から右へぽこぽこと凹み戻る
    const pops = [0, 0, 0, 0, 0];
    for (let i = 0; i < 5; i++) {
      const start = i * 4;
      const d = (t - start + N) % N;
      if (d < 3 || (d >= 16 && d < 19)) pops[i] = 1;
      else if (d >= 3 && d < 16) pops[i] = 2;
    }

    // 丸いシリコン盤
    const cx = 10.5, cy = 10.5, R = 8.4;
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dist = Math.hypot(x - cx, y - cy);
        if (dist > R) continue;
        const bi = Math.min(4, Math.max(0, Math.floor((y - 2) / 3.5)));
        const [dk, md, hi] = rows[bi];
        const edge = dist > R - 1.1;
        ctx.fillStyle = edge ? dk : (y - 2) % 3.5 < 0.7 && bi > 0 ? dk : md;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // 半球の突起を描画
    for (let bi = 0; bi < 5; bi++) {
      const [dk, md, hi, sh] = rows[bi];
      const list = bubbles[bi];
      for (let i = 0; i < list.length; i++) {
        const bx = Math.round(list[i][0]);
        const by = Math.round(list[i][1]);
        const pop = bi === 2 ? pops[i] : 0;
        if (pop === 2) {
          // 凹み状態
          ctx.fillStyle = dk;
          ctx.fillRect(bx - 1, by - 1, 2, 2);
          ctx.fillStyle = md;
          ctx.fillRect(bx, by, 1, 1);
        } else if (pop === 1) {
          ctx.fillStyle = md;
          ctx.fillRect(bx - 1, by - 1, 2, 2);
          ctx.fillStyle = hi;
          ctx.fillRect(bx, by - 1, 1, 1);
        } else {
          // ぷっくり半球
          ctx.fillStyle = dk;
          ctx.fillRect(bx, by, 1, 1);
          ctx.fillStyle = md;
          ctx.fillRect(bx - 1, by, 1, 1);
          ctx.fillRect(bx, by - 1, 1, 1);
          ctx.fillStyle = hi;
          ctx.fillRect(bx - 1, by - 1, 1, 1);
          ctx.fillStyle = sh;
          ctx.fillRect(bx - 1, by - 1, 1, 1);
        }
      }
    }
    return canvas;
  };
})();
return bubblepoptoy_8bit;
}
]);
