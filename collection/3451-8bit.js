window.pixelBatch("3451-8bit",[
function(){
const holo_billboard_pole_8bit = (() => {
  // ホログラム広告塔 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#181228", d: "#2c3044", m: "#444c68", s: "#707c9e",
    B: "#162a52", b: "#1a5880", c: "#2cb2e0", l: "#70e8ff", w: "#e0faff",
    P: "#7c1e60", p: "#e63e9e", q: "#ff9ce0"
  };

  const pole = [
    "....sm....",
    "...kddk...",
    "....dd....",
    "...pmm....",
    "....dm....",
    "...kddk...",
    "....dd....",
    "..smmdds..",
    ".sddddddm.",
    ".dddddddd."
  ];

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) px(x + i, y + j, r[i]);
    }
  }
  function rect(x, y, w, h, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const bob = Math.round(Math.sin((t / 48) * Math.PI * 4) * 0.6);
    const scanY = 10 - Math.floor((t % 24) / 24 * 8);
    const pinkOn = (t % 24) < 12;

    // 支柱と台座
    paint(pole, 7, 12);
    px(10, 15, pinkOn ? "q" : "p");
    px(10, 16, pinkOn ? "p" : "P");

    // 投影光cone
    rect(9, 11, 6, 1, "b");
    px(10, 11, "c"); px(13, 11, "c");

    // ホログラム外枠（水色＆桃色ネオン）
    const fy = 2 + bob;
    rect(3, fy, 18, 9, "B");
    rect(4, fy + 1, 16, 7, "b");
    // 枠エッジ
    rect(3, fy, 5, 1, "l"); rect(16, fy, 5, 1, "p");
    rect(3, fy + 8, 5, 1, "p"); rect(16, fy + 8, 5, 1, "l");
    rect(8, fy, 8, 1, "c"); rect(8, fy + 8, 8, 1, "c");
    rect(3, fy + 1, 1, 7, "c"); rect(20, fy + 1, 1, 7, "p");
    px(3, fy, "w"); px(20, fy + 8, "q");

    // 内側コーナー飾り
    px(5, fy + 2, "p"); px(18, fy + 2, "l");
    px(5, fy + 6, "l"); px(18, fy + 6, "p");

    // 横走査線（下から上）
    const sy = Math.max(fy + 1, Math.min(fy + 7, scanY + bob));
    rect(4, sy, 16, 1, "c");
    if ((t % 6) < 3) { rect(6, sy, 12, 1, "l"); }

    // 浮かぶ回転キューブ
    const phase = Math.floor((t % 24) / 6);
    const cy = fy + 2;
    if (phase === 0 || phase === 2) {
      rect(10, cy, 4, 4, "l");
      rect(10, cy, 4, 1, "w");
      rect(10, cy + 3, 4, 1, "c");
      px(11, cy + 1, "w");
    } else if (phase === 1) {
      rect(10, cy, 4, 4, "c");
      rect(9, cy + 1, 1, 2, "l");
      rect(14, cy + 1, 1, 2, "b");
      px(11, cy, "w"); px(12, cy, "w");
      px(10, cy + 1, "l"); px(11, cy + 1, "w");
    } else {
      px(11, cy, "w"); px(12, cy, "l");
      rect(10, cy + 1, 4, 2, "l");
      rect(11, cy + 1, 2, 1, "w");
      px(11, cy + 3, "c"); px(12, cy + 3, "c");
    }

    return canvas;
  };
})();
return holo_billboard_pole_8bit;
},
function(){
const cyber_neon_lamp_8bit = (() => {
  // サイバー街灯 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161024", d: "#1c1c2c", m: "#2e3046", s: "#4e5474", h: "#7c88ac",
    B: "#123658", b: "#166694", c: "#2ac4ee", l: "#80f2ff", w: "#eaffff",
    P: "#7c1652", p: "#e63a96", q: "#ff9ce0"
  };

  const body = [
    ".......hmmddk.....",
    "......hmd...mdd...",
    ".....hmd..ddddmmm.",
    "....hmd...BBBBBB..",
    "...hmd............",
    "...hmd............",
    "...mdd............",
    "...mdd............",
    "...mdd............",
    "...mdd............",
    "...mdd............",
    "...mdd............",
    "..smddm...........",
    ".smddddm..........",
    ".ddddddm.........."
  ];

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) px(x + i, y + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;

    // 光条（道なし）
    const glowPhase = t % 4;
    for (let dy = 0; dy < 5; dy++) {
      const y = 9 + dy;
      const xStart = 11 + (dy >> 1);
      const count = 6 - (dy > 2 ? 1 : 0);
      for (let i = 0; i < count; i++) {
        const x = xStart + i;
        if (((x + dy + glowPhase) % 3) === 0 && dy < 4) {
          px(x, y, dy === 0 ? "l" : dy < 3 ? "c" : "b");
        } else if (dy === 0) {
          px(x, y, "c");
        }
      }
    }

    // 漆黒のスマート支柱
    paint(body, 2, 4);

    // 頭頂LEDバー
    const bright = (t % 12) < 8;
    for (let x = 12; x <= 17; x++) {
      px(x, 7, bright ? "w" : "l");
      px(x, 8, "l");
    }
    px(11, 7, "c"); px(18, 7, "c");
    px(11, 8, "b"); px(18, 8, "b");

    // 柱側面の桃色脈動ライン（下から上）
    const pulseY = 15 - Math.floor((t % 16) / 16 * 8);
    for (let y = 7; y <= 15; y++) {
      const d = Math.abs(y - pulseY);
      const x = y < 9 ? 6 : 6;
      if (d === 0) px(x, y, "q");
      else if (d === 1) px(x, y, "p");
      else px(x, y, "P");
    }
    px(7, 6, (t % 16) >= 12 ? "q" : "P");
    px(8, 5, (t % 16) >= 14 ? "p" : "P");

    return canvas;
  };
})();
return cyber_neon_lamp_8bit;
},
function(){
const hover_parking_dock_8bit = (() => {
  // 浮遊車ドック 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161426", d: "#2c3042", m: "#4c546c", s: "#76809a", l: "#a4aec6", h: "#d0daec",
    B: "#102c56", b: "#185494", c: "#2aa2f0", a: "#76e0ff", w: "#e4fcff",
    G: "#1c6b36", g: "#30d060", y: "#9effb4"
  };

  const dock = [
    "....hllllllllh....",
    "...hlsssssssslh...",
    "...lssslsslsssl...",
    "..lsssllssllsssl..",
    "..lsssmssssmsssl..",
    ".lssslsssssslsssl.",
    ".lsssmmmmmmmmsssl.",
    ".mssssssssssssssm.",
    ".mmmmmmmmmmmmmmmm.",
    ".dmddmddmddmddmdd.",
    "..dddddddddddddd.."
  ];

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) px(x + i, y + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const step = Math.floor(t / 3) % 4;
    const greenOn = (t % 24) < 12;

    // 充電アーム（右奥）
    px(15, 6, "m"); px(15, 5, "s"); px(15, 4, "l");
    px(14, 4, "l"); px(13, 4, "m");
    px(12, 4, greenOn ? "g" : "G");
    if (greenOn) px(12, 3, "y");

    // 傾斜プレート本体
    paint(dock, 2, 7);

    // 前面バンパーの青ランプ
    px(4, 16, "a"); px(17, 16, "a");

    // 左右ガイド柱と手前から奥へ流れる青光
    for (let i = 0; i < 4; i++) {
      const py = 14 - i * 2;
      const lx = 2 + (i > 1 ? 1 : 0);
      const rx = 19 - (i > 1 ? 1 : 0);
      const lit = (i === step);
      const trail = ((i + 1) % 4 === step);
      const col = lit ? "w" : trail ? "a" : "c";
      px(lx, py, "d"); px(lx, py - 1, col);
      px(rx, py, "d"); px(rx, py - 1, col);
    }

    // 中央誘導ラインパルス（奥へ流れる矢印光）
    const midY = 14 - step * 2;
    px(8, midY, "c"); px(9, midY - 1, "a"); px(10, midY - 1, "w");
    px(11, midY - 1, "w"); px(12, midY - 1, "a"); px(13, midY, "c");

    return canvas;
  };
})();
return hover_parking_dock_8bit;
},
function(){
const cyber_vend_kiosk_8bit = (() => {
  // 未来自販機キオスク 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161226", d: "#1c2030", m: "#30364c", s: "#687490", l: "#a2aec8", h: "#dae4f4",
    B: "#143870", b: "#2476c6", c: "#5ccafa", w: "#e0f8ff",
    P: "#7d1c58", p: "#e43a94", q: "#ff9ce0",
    r: "#ee4048", y: "#ffba3e", g: "#42dc72"
  };

  const shell = [
    "..hddddddh..",
    ".hllBBBBllh.",
    ".hlBbbbbBlh.",
    ".hlBbbbbBlh.",
    ".hlBbbbbBlh.",
    ".hlBbbbbBlh.",
    ".hlBbbbbBlh.",
    ".hlBbbbbBlh.",
    ".hsBbbbbBsm.",
    ".hsddddddsm.",
    ".hsdmmmmms..",
    ".hsdppppds..",
    ".hsdmmmmms..",
    ".hsddddddm..",
    ".hdddddddd..",
    "..mmd..dmm.."
  ];

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) px(x + i, y + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const scanOffset = Math.round(Math.sin((t / 48) * Math.PI * 2) * 3) + 3; // 0..6
    const pinkOn = (t % 24) < 14;

    // 頭頂ドーム
    paint(["...mddddm..."], 5, 2);
    px(8, 3, pinkOn ? "q" : "p");
    px(9, 3, pinkOn ? "p" : "P");
    px(12, 3, pinkOn ? "p" : "P");
    px(13, 3, pinkOn ? "q" : "p");

    // 本体
    paint(shell, 5, 3);

    // 飲料ボトル列（2段）
    const row1 = ["r", "y", "c", "g", "p"];
    const row2 = ["c", "p", "r", "y", "c"];
    for (let i = 0; i < 5; i++) {
      px(8 + i, 5, row1[i]);
      px(8 + i, 6, row1[i]);
      px(8 + i, 8, row2[i]);
      px(8 + i, 9, row2[i]);
    }
    // 棚バー
    for (let x = 8; x <= 12; x++) { px(x, 7, "B"); px(x, 10, "B"); }

    // ガラス面を上下に走る白い走査光
    const sy = 4 + scanOffset;
    for (let x = 8; x <= 12; x++) {
      px(x, sy, (x % 2 === 0) ? "w" : "c");
    }

    // 取り出し口LED点滅
    for (let x = 9; x <= 12; x++) {
      px(x, 14, pinkOn ? "p" : "P");
    }
    if (pinkOn) { px(10, 14, "q"); px(11, 14, "q"); }

    return canvas;
  };
})();
return cyber_vend_kiosk_8bit;
},
function(){
const plasma_barrier_gate_8bit = (() => {
  // プラズマ遮断ゲート 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161226", d: "#242838", m: "#444a62", s: "#76809e", l: "#b2beda",
    B: "#123460", b: "#1868a2", c: "#2cc4f8", a: "#88f4ff", w: "#eaffff",
    R: "#881826", r: "#ec343a", q: "#ff9ea0"
  };

  const pole = [
    ".ld.",
    "lsmd",
    "lsm.",
    "ldm.",
    "lsm.",
    "lsm.",
    "ldm.",
    "lsm.",
    "ldm.",
    "lsmd",
    "dmd."
  ];

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) px(x + i, y + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const redL = (t % 24) < 12;
    const redR = !redL;

    // 3本の水平プラズマ光線
    const beamYs = [8, 11, 14];
    for (let bi = 0; bi < 3; bi++) {
      const by = beamYs[bi];
      const sparkX = bi === 1
        ? 15 - (t % 10)
        : 6 + ((t + bi * 4) % 10);
      for (let x = 6; x <= 15; x++) {
        const wave = ((x + t + bi * 2) % 4 === 0) ? -1 : ((x + t + bi) % 5 === 0 ? 1 : 0);
        const y = by + (x === sparkX ? wave : 0);
        px(x, y, "c");
        if ((x + t + bi) % 3 === 0) px(x, y, "a");
        if (x === sparkX) { px(x, y, "w"); if (wave === 0) px(x, by - 1, "a"); }
      }
      px(5, by, "a"); px(16, by, "a");
    }

    // 左右ポールと台座（2..19内に収め82%占有）
    paint(pole, 2, 7);
    paint(pole, 16, 7);
    px(2, 17, "m"); px(5, 17, "d");
    px(16, 17, "m"); px(19, 17, "d");

    // 頂上の赤灯
    px(3, 5, redL ? "q" : "R"); px(4, 5, redL ? "r" : "R");
    px(3, 6, redL ? "r" : "d"); px(4, 6, redL ? "r" : "d");
    px(17, 5, redR ? "q" : "R"); px(18, 5, redR ? "r" : "R");
    px(17, 6, redR ? "r" : "d"); px(18, 6, redR ? "r" : "d");

    return canvas;
  };
})();
return plasma_barrier_gate_8bit;
},
function(){
const drone_landing_pad_8bit = (() => {
  // ドローン充電パッド 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161426", d: "#2a2e3e", m: "#444c62", s: "#68728a", l: "#949eb8",
    B: "#123862", b: "#164a7e", c: "#249ee4", a: "#72e4ff", w: "#e4fcff",
    Y: "#8e6d1c", y: "#ffe476"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ripple = (t % 16) / 16; // 外から内へ収束
    const corner = Math.floor(t / 6) % 4;

    const cx = 10.5, cy = 10;
    // 下側スカート
    for (let y = 10; y <= 17; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = (x - cx) / 8.8;
        const dy = (y - (cy + 2.4)) / 5.0;
        if (dx * dx + dy * dy <= 1.0) {
          const vent = (y >= 13 && (x % 3 === 0));
          px(x, y, vent ? "d" : (x < 9 ? "s" : x > 14 ? "d" : "m"));
        }
      }
    }

    // 上面円盤
    for (let y = 4; y <= 15; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = (x - cx) / 8.8;
        const dy = (y - cy) / 5.2;
        const r = Math.sqrt(dx * dx + dy * dy);
        if (r > 1.0) continue;
        if (r > 0.9) {
          px(x, y, y < cy ? "l" : "m");
        } else {
          // 同心円収束波紋
          const phase = ((r * 1.4) + ripple) % 1;
          if (phase < 0.22) px(x, y, r < 0.35 ? "w" : "a");
          else if (phase < 0.42) px(x, y, "c");
          else if (r > 0.72 || r < 0.22) px(x, y, "B");
          else px(x, y, "d");
        }
      }
    }

    // 中央充電コア
    px(10, 10, (t % 8) < 4 ? "w" : "a");
    px(11, 10, (t % 8) < 4 ? "w" : "a");

    // 四隅誘導灯（順に点滅）
    const lamps = [[4, 7], [17, 7], [17, 13], [4, 13]];
    for (let i = 0; i < 4; i++) {
      const [lx, ly] = lamps[i];
      px(lx, ly, i === corner ? "y" : "Y");
      if (i === corner) px(lx, ly - 1, "w");
    }

    return canvas;
  };
})();
return drone_landing_pad_8bit;
},
function(){
const holo_wayfinder_pillar_8bit = (() => {
  // ホログラム案内柱 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161226", d: "#1e2234", m: "#363c56", s: "#707a96", l: "#acb8d4", h: "#e0eaf8",
    B: "#123860", b: "#185898", c: "#2caef4", a: "#7ce8ff", w: "#e4fcff"
  };

  const pillar = [
    ".dddss..",
    ".dddsll.",
    ".dddsls.",
    ".dddsls.",
    ".dddsls.",
    ".dddsls.",
    ".dddsls.",
    ".dddsls.",
    ".dddsls.",
    "sddddddm"
  ];

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) px(x + i, y + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const bob = Math.round(Math.sin((t / 48) * Math.PI * 4) * 0.8);
    const bright = (t % 24) < 12;
    const flowY = 17 - (Math.floor(t / 3) % 7);

    // 柱と台座
    paint(pillar, 7, 10);
    px(6, 19, "s"); px(15, 19, "m");
    px(7, 18, "l"); px(8, 18, "l"); px(9, 18, "l"); px(10, 18, "s");
    // 柱上面投影口
    px(8, 10, "c"); px(9, 10, "a"); px(10, 10, "c");

    // 側面の流れるランプ
    for (let y = 11; y <= 17; y++) {
      px(9, y, y === flowY ? "w" : (Math.abs(y - flowY) === 1 ? "a" : "B"));
    }

    // 投影光cone
    px(9, 9, "b"); px(10, 9, "c"); px(11, 9, "b");
    px(8, 8, "b"); px(12, 8, "b");

    // 浮かぶ青い矢印ホログラム（右向き）
    const ay = 3 + bob;
    // 地図光リング
    for (let x = 5; x <= 16; x++) {
      px(x, ay + 4, (x % 2 === 0) ? "b" : "c");
    }
    // 矢印本体
    const cMain = bright ? "a" : "c";
    const cHi = bright ? "w" : "a";
    const arrow = [
      "......c...",
      "cccccccac.",
      "caaaaawwac",
      "cccccccac.",
      "......c..."
    ];
    for (let j = 0; j < arrow.length; j++) {
      for (let i = 0; i < arrow[j].length; i++) {
        const ch = arrow[j][i];
        if (ch === "c") px(6 + i, ay + j, cMain);
        else if (ch === "a") px(6 + i, ay + j, cHi);
        else if (ch === "w") px(6 + i, ay + j, "w");
      }
    }

    return canvas;
  };
})();
return holo_wayfinder_pillar_8bit;
},
function(){
const pneumatic_tube_post_8bit = (() => {
  // エアシューター輸送柱 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161226", d: "#363c54", m: "#687490", s: "#a2aeca", h: "#dae4f4",
    b: "#72b2da", a: "#b8e8fa", c: "#2ccef4", w: "#eafaff",
    R: "#88182a", r: "#e42c3a", q: "#ff8684"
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
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    // f=0で中央付近を走るようにシフト
    const u = ((t + 20) % 48) / 48;

    // 外側フレーム柱（銀・暗灰）
    rect(6, 3, 1, 16, "d");
    rect(15, 3, 1, 16, "d");

    // 透明な縦ガラスパイプ
    rect(8, 4, 6, 14, "b");
    rect(9, 4, 1, 14, "w");
    rect(10, 4, 2, 14, "a");
    rect(13, 4, 1, 14, "c");

    // 上昇する赤い輸送カプセル（消えて再出現）
    if (u < 0.86) {
      const capY = Math.round(16 - (u / 0.86) * 14);
      // 残像光
      if (capY + 3 <= 17) { px(10, capY + 3, "c"); px(11, capY + 3, "w"); }
      if (capY + 4 <= 17) { px(10, capY + 4, "b"); }
      for (let dy = 0; dy < 3; dy++) {
        const y = capY + dy;
        if (y < 4 || y > 17) continue;
        px(9, y, dy === 0 ? "q" : "r");
        px(10, y, dy === 0 ? "q" : "r");
        px(11, y, "r");
        px(12, y, dy === 2 ? "R" : "r");
      }
      if (capY + 1 >= 4 && capY + 1 <= 17) {
        px(9, capY + 1, "h"); px(12, capY + 1, "h");
      }
    }

    // ガラス横リング補強
    for (let x = 7; x <= 14; x++) {
      px(x, 8, (x === 9) ? "w" : "s");
      px(x, 13, (x === 9) ? "w" : "s");
    }

    // 上部・下部キャップ
    rect(6, 2, 10, 2, "s"); rect(7, 2, 8, 1, "h"); rect(6, 3, 10, 1, "m");
    rect(6, 18, 10, 2, "m"); rect(7, 18, 8, 1, "s"); rect(6, 19, 10, 1, "d");
    // 動作インジケータ
    px(10, 2, (t % 8) < 4 ? "c" : "b");
    px(11, 2, (t % 8) < 4 ? "w" : "c");

    return canvas;
  };
})();
return pneumatic_tube_post_8bit;
},
function(){
const airlock_blast_door_8bit = (() => {
  // 宇宙船エアロック扉 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161226", d: "#242838", m: "#545c72", s: "#949eb8", l: "#d6deee", w: "#f2f6fc",
    Y: "#ba7e14", y: "#f0bc24",
    r: "#e43a40", R: "#8e1c26",
    b: "#229eec", a: "#72e4ff", c: "#e4fcff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;

    // 扉開閉量 0..3px
    let slide = 0;
    if (t >= 8 && t < 16) slide = Math.round(((t - 8) / 8) * 3);
    else if (t >= 16 && t < 30) slide = 3;
    else if (t >= 30 && t < 38) slide = Math.round((1 - (t - 30) / 8) * 3);

    const rot = (t < 8) ? (t % 4) : (t >= 38 && t < 46) ? (3 - (t % 4)) : 0;
    const cx = 11.5, cy = 11.5;

    // 八角形の重厚な白フレーム＋黄黒警告縁
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
        const oct = Math.max(dx, dy, (dx + dy) * 0.72);
        if (oct > 9.8) continue;
        if (oct > 7.8) {
          px(x, y, (y < 6 || x < 6) ? "w" : (y > 17 || x > 17) ? "s" : "l");
        } else if (oct > 6.3) {
          const stripe = ((x + y) >> 1) & 1;
          px(x, y, stripe ? (y > 13 ? "Y" : "y") : "d");
        } else {
          // 青い室内光（扉が開いた隙間から漏れる）
          const glow = Math.abs(x - cx) < 1.2 && Math.abs(y - cy) < 4;
          px(x, y, glow ? "c" : (Math.abs(x - cx) < 2.6 ? "a" : "b"));
        }
      }
    }

    // 左右二重金属ドアパネル
    for (let y = 6; y <= 17; y++) {
      for (let x = 6; x <= 17; x++) {
        const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
        const oct = Math.max(dx, dy, (dx + dy) * 0.72);
        if (oct > 6.3) continue;
        const leftEdge = 11 - slide;
        const rightEdge = 12 + slide;
        if (x <= leftEdge || x >= rightEdge) {
          const edge = (x === leftEdge || x === rightEdge);
          const shade = edge ? "d" : (y === 6 || y === 17) ? "m" : (x < cx ? "l" : "s");
          px(x, y, shade);
          if ((y === 9 || y === 14) && !edge) px(x, y, "m");
        }
      }
    }

    // 閉時は中央ロック円盤を描く、開時は光漏れ
    if (slide === 0) {
      for (let y = 9; y <= 14; y++) {
        for (let x = 9; x <= 14; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d <= 2.9 && d >= 1.4) px(x, y, "w");
          else if (d < 1.4) px(x, y, "r");
        }
      }
      // 回転スポーク
      if (rot % 2 === 0) {
        px(11, 9, "d"); px(12, 14, "d"); px(9, 12, "d"); px(14, 11, "d");
      } else {
        px(10, 10, "d"); px(13, 13, "d"); px(13, 10, "d"); px(10, 13, "d");
      }
      // 閉じ目のうっすらした青線
      px(11, 7, "a"); px(12, 16, "a");
    } else {
      // 中央から漏れる閃き
      px(11, 11, "c"); px(12, 12, "c");
      px(11, 12, "a"); px(12, 11, "a");
    }

    return canvas;
  };
})();
return airlock_blast_door_8bit;
},
function(){
const cyber_data_booth_8bit = (() => {
  // 電脳通信ブース 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161226", d: "#1e2030", m: "#3a405a", s: "#76809e",
    B: "#123860", b: "#1a5888", c: "#34a8e0", a: "#84e8ff", w: "#e4fcff",
    P: "#86205a", p: "#ec38a2", q: "#ff98de"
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
    const neonOn = (t % 16) < 10;
    const holoPulse = (t % 12) < 6;

    // 屋根（六角形）と桃色ネオン枠
    rect(7, 3, 10, 2, "m");
    rect(5, 5, 14, 2, "d");
    rect(4, 6, 16, 1, neonOn ? "p" : "P");
    rect(7, 3, 10, 1, neonOn ? "q" : "p");
    px(5, 5, neonOn ? "q" : "p"); px(18, 5, neonOn ? "q" : "p");
    px(6, 4, neonOn ? "p" : "P"); px(17, 4, neonOn ? "p" : "P");

    // 透明水色ガラス枠（六角ブース側面）
    rect(5, 7, 14, 11, "b");
    rect(6, 7, 12, 11, "c");
    rect(8, 7, 8, 11, "B");
    // 支柱フレーム
    rect(4, 7, 1, 11, "d");
    rect(8, 7, 1, 11, "m");
    rect(15, 7, 1, 11, "m");
    rect(19, 7, 1, 11, "d");
    // ガラスハイライト
    px(6, 8, "a"); px(7, 9, "a"); px(17, 8, "a"); px(16, 9, "a");

    // 内部の丸いホロ画面（明滅）
    const hx = 10, hy = 8;
    rect(hx, hy, 4, 4, holoPulse ? "a" : "c");
    px(hx + 1, hy + 1, holoPulse ? "w" : "a");
    px(hx + 2, hy + 1, holoPulse ? "w" : "a");
    px(hx + 1, hy + 2, "w");
    px(hx + 2, hy + 2, holoPulse ? "w" : "c");

    // 黒い操作台
    rect(9, 13, 6, 5, "d");
    rect(10, 13, 4, 1, "s");
    px(10, 14, holoPulse ? "a" : "c");
    px(13, 14, neonOn ? "q" : "p");

    // 六角形ベース床
    rect(5, 18, 14, 2, "m");
    rect(7, 20, 10, 1, "d");
    rect(6, 18, 12, 1, "s");
    px(4, 18, "d"); px(19, 18, "d");

    return canvas;
  };
})();
return cyber_data_booth_8bit;
}
]);
