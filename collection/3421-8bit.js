window.pixelBatch("3421-8bit",[
function(){
const quantum_core_unit_8bit = (() => {
  // 量子コンピュータ炉 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    g: "#8a5610", G: "#c68a1c", Y: "#f6c63e", y: "#fff098",
    k: "#222636", s: "#444c64", M: "#7a88a4", L: "#c0cee4",
    c: "#1a92d6", C: "#62e4ff", e: "#e4fcff"
  };

  // 16x16 多層シャンデリア型冷却管と黒制御筒
  const core = [
    ".sMLLLLLLLLLLMs.",
    "sMMMMMMMMMMMMMMs",
    ".gYYYYYYYYYYYYg.",
    "..gGykYGGYkyGg..",
    "..gGYkGkkGkYGg..",
    "...gYYyyyyYYg...",
    "...gGykGGkyGg...",
    "....gYYYYYYg....",
    "....gGkggkGg....",
    ".....gYyyYg.....",
    ".....gGkkGg.....",
    "......gYYg......",
    "......gkkG......",
    ".......kG......."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;

    paint(core, 4, 3);

    // 金管の間を上下に行き交う水色の量子光粒
    const y1 = 6 + ((t % 12) < 6 ? (t % 6) : (12 - (t % 12)));
    const y2 = 12 - ((t % 12) < 6 ? (t % 6) : (12 - (t % 12)));
    dot(9, y1, "e"); dot(9, Math.min(13, y1 + 1), "C");
    dot(14, y2, "C"); dot(14, Math.max(6, y2 - 1), "c");
    dot(11, 7 + (t % 6), (t % 4 < 2) ? "e" : "C");
    dot(12, 12 - (t % 6), "C");

    // 底部で静かに脈打つ発光リング
    const r = 2 + Math.round(pulse * 2.1);
    const ry = 18;
    for (let dx = -r; dx <= r; dx++) {
      const ad = Math.abs(dx);
      dot(11 + dx, ry, ad <= 1 ? "e" : (ad === r ? "c" : "C"));
      if (dx === -r || dx === r) dot(12 + (dx > 0 ? r - 1 : -r + 1), ry, "C");
    }
    dot(11, 17, "e"); dot(12, 17, "C");
    dot(10, 19, "c"); dot(11, 19, "C"); dot(12, 19, "C"); dot(13, 19, "c");
    if (pulse > 0.5) {
      dot(11, 20, "c"); dot(12, 20, "c");
    }
    return canvas;
  };
})();
return quantum_core_unit_8bit;
},
function(){
const factory_robot_arm_8bit = (() => {
  // 産業用ロボットアーム 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    o: "#8e340e", O: "#d66016", B: "#fc982a", h: "#ffde7a",
    s: "#3a4252", M: "#68748a", L: "#a4b2ca", w: "#e0e8f4",
    k: "#1c202c",
    c: "#208ae4", C: "#76e0ff", e: "#eefeff"
  };

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function thickSeg(x0, y0, x1, y1, cMain, cShade, cHi) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= steps; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / steps);
      const y = Math.round(y0 + (y1 - y0) * k / steps);
      dot(x, y, cMain);
      dot(x, y - 1, cHi);
      dot(x, y + 1, cShade);
      dot(x + 1, y, cMain);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const flex = Math.sin(phase);

    // 関節座標（基台は左下〜中央、右へ屈伸）
    const bx = 6, by = 16;
    const ex = 8 + Math.round(flex * 0.9);
    const ey = 7 + Math.round(Math.cos(phase) * 0.8);
    const wx = 16 + Math.round(flex * 1.1);
    const wy = 9 + Math.round(Math.sin(phase) * 1.4);

    // 頑丈な灰色の回転基台
    for (let x = 3; x <= 11; x++) {
      dot(x, 20, "s");
      dot(x, 19, (x % 2 === 0) ? "k" : "M");
      if (x >= 4 && x <= 10) dot(x, 18, x < 7 ? "L" : "M");
      if (x >= 4 && x <= 9) dot(x, 17, x < 7 ? "w" : "L");
      if (x >= 5 && x <= 8) dot(x, 16, "M");
    }

    // 橙色の多関節アーム
    thickSeg(bx, by, ex, ey, "O", "o", "B");
    thickSeg(ex, ey, wx, wy, "B", "O", "h");

    // 関節リング
    for (const [jx, jy] of [[bx, by], [ex, ey], [wx, wy]]) {
      dot(jx - 1, jy, "s"); dot(jx, jy, "L"); dot(jx + 1, jy, "s");
      dot(jx, jy - 1, "M"); dot(jx, jy + 1, "s");
    }

    // 先端の青い溶接トーチ
    const tx = wx + 2, ty = wy + 2;
    dot(wx + 1, wy + 1, "M");
    dot(tx, ty, "s"); dot(tx + 1, ty + 1, "c");
    dot(tx + 2, ty + 2, "C");

    // 短く一度散る青白い溶接火花
    const spark = t >= 10 && t <= 16;
    if (spark) {
      const k = t - 10;
      dot(tx + 2, ty + 3, "e");
      dot(tx + 3, ty + 2, k < 3 ? "e" : "C");
      if (k === 1 || k === 2) {
        dot(tx + 1, ty + 4, "C");
        dot(tx + 3, ty + 4, "e");
        dot(tx + 4, ty + 1, "C");
      } else if (k >= 3) {
        dot(tx + 1, ty + 5, "c");
        dot(tx + 4, ty + 4, "C");
      }
    } else if (t % 8 < 4) {
      dot(tx + 2, ty + 2, "e");
    }
    return canvas;
  };
})();
return factory_robot_arm_8bit;
},
function(){
const ai_mainframe_core_8bit = (() => {
  // AIコアユニット 12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1e2e", K: "#30344a", s: "#525a7a", L: "#8a96ba",
    c: "#1676bc", C: "#58e0ff", e: "#e0fcff",
    r: "#921626", R: "#ea303e", p: "#ff8680", w: "#fff2ee"
  };

  // 14x18 漆黒の六角柱フレーム
  const frameBox = [
    "...ssLLLLss...",
    "..sKKccccKKs..",
    ".sKKKkkkkKKKs.",
    "sKKKksKKskKKKs",
    "sKKksKKKKskKKs",
    "sKKksKccKskKKs",
    "sKKkKcCCcKkKKs",
    "sKKkKCrRCKkKKs",
    "sKKkKcRRcKkKKs",
    "sKKkKcCCcKkKKs",
    "sKKksKccKskKKs",
    "sKKksKKKKskKKs",
    "sKKKksKKskKKKs",
    ".sKKKkkkkKKKs.",
    "..sKKccccKKs..",
    "...sskkkkss..."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const breathe = Math.sin(phase) * 0.5 + 0.5;

    paint(frameBox, 4, 3);

    // 周囲を順に青白く走る細い回路線
    const circuit = [
      [8, 4], [10, 4], [13, 4], [15, 6], [16, 9], [16, 12],
      [15, 15], [13, 17], [10, 17], [8, 17], [6, 15], [5, 12], [5, 9], [6, 6]
    ];
    const idx = Math.floor(t / 2) % circuit.length;
    circuit.forEach(([x, y], i) => {
      const d = ((i - idx) + circuit.length) % circuit.length;
      if (d === 0) dot(x, y, "e");
      else if (d === 1) dot(x, y, "C");
      else if (d === 2) dot(x, y, "c");
    });

    // 中央の赤と水色の同心円レンズ（息づく明滅）
    const coreC = breathe > 0.65 ? "w" : breathe > 0.3 ? "p" : "R";
    dot(10, 10, coreC); dot(11, 10, "R");
    dot(10, 11, "R"); dot(11, 11, breathe > 0.5 ? "p" : "r");
    // 外側シアンリングのパルス
    const ringC = breathe > 0.5 ? "e" : "C";
    dot(9, 10, ringC); dot(12, 11, ringC);
    dot(10, 8, ringC); dot(11, 13, ringC);
    return canvas;
  };
})();
return ai_mainframe_core_8bit;
},
function(){
const cyber_deck_terminal_8bit = (() => {
  // 電脳デッキ端末 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1e1a30", K: "#362e54", v: "#683e98", V: "#9e62d6",
    c: "#1676b6", C: "#48daff", e: "#d6fcff",
    p: "#ce2e86", P: "#ff76cc", f: "#ffe0f6",
    s: "#627092", L: "#92a2c4"
  };

  // 18x7 携帯型コンソール本体とキー列
  const deck = [
    ".VVVVVVVVVVVVVVVV.",
    "vKKKKKKKKKKKKKKKKk",
    "vKssKssKssKssKssKk",
    "vKLsKLsKLsKLsKLsKk",
    "vKppKppKppKppKppKk",
    ".vKKKKKKKKKKKKKKk.",
    "..kkkkkkkkkkkkkk.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    // 左端アンテナ
    dot(4, 3, "L"); dot(4, 4, "s"); dot(4, 5, "s");
    dot(4, 2, (t % 12 < 6) ? "f" : "p");

    // 折り畳み式の半透明水色ホロ画面
    for (let y = 4; y <= 11; y++) {
      for (let x = 6; x <= 19; x++) {
        const border = y === 4 || y === 11 || x === 6 || x === 19;
        if (border) dot(x, y, y === 4 ? "e" : "C");
        else if (y === 8 || x === 12) dot(x, y, "c");
        else if ((x + y) % 2 === 0) dot(x, y, "c");
      }
    }

    // 波形グラフが左右へ流れる
    for (let x = 7; x <= 18; x++) {
      const w1 = 7 + Math.round(Math.sin((x - 7) * 0.7 - phase * 2) * 1.6);
      const w2 = 9 + Math.round(Math.cos((x - 7) * 0.6 + phase) * 1.0);
      if (w1 >= 5 && w1 <= 10) dot(x, w1, "e");
      if (w2 >= 5 && w2 <= 10) dot(x, w2, "C");
    }

    // 黒と紫のコンソール本体
    paint(deck, 3, 13);
    // 画面ヒンジ
    dot(7, 12, "V"); dot(18, 12, "V");
    dot(8, 12, "c"); dot(17, 12, "c");

    // キー列の桃色LEDが順番に点滅
    const ledIdx = Math.floor(t / 3) % 5;
    for (let k = 0; k < 5; k++) {
      const lx = 5 + k * 3;
      const on = k === ledIdx;
      dot(lx, 17, on ? "f" : "p");
      dot(lx + 1, 17, on ? "P" : "p");
    }
    return canvas;
  };
})();
return cyber_deck_terminal_8bit;
},
function(){
const deep_space_probe_8bit = (() => {
  // 深宇宙探査機 12fps・36コマ
  const S = 24;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    g: "#8a5610", G: "#c68a18", Y: "#f4c234", y: "#fff092",
    s: "#98a4bc", W: "#ced8e8", H: "#f2f6ff", h: "#ffffff",
    m: "#444c62", M: "#76829c",
    c: "#2094e8", C: "#76e0ff", e: "#e4fcff"
  };

  // 11x6 パラボラ皿
  const dish = [
    "..sHHHHHs..",
    ".sHWWsWWHs.",
    "sMWWWWWWWMs",
    ".sMWWWWWMs.",
    "..ssMMMs..."
  ];

  // 7x5 金箔の八角胴体
  const core = [
    ".yYYGg.",
    "yYGGYMg",
    "YGGYGg.",
    "GGYGGg.",
    ".gggg.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const ox = Math.round(Math.sin(phase) * 0.9);
    const oy = Math.round(Math.cos(phase) * 0.6);

    // 3本の細長い計測ブーム（左・右・下）
    dot(4 + ox, 13 + oy, "M"); dot(5 + ox, 13 + oy, "M"); dot(6 + ox, 13 + oy, "m"); dot(7 + ox, 13 + oy, "m");
    dot(15 + ox, 12 + oy, "m"); dot(16 + ox, 12 + oy, "M"); dot(17 + ox, 11 + oy, "M"); dot(18 + ox, 11 + oy, "M");
    dot(11 + ox, 16 + oy, "m"); dot(11 + ox, 17 + oy, "M"); dot(11 + ox, 18 + oy, "M"); dot(11 + ox, 19 + oy, "s");

    // パラボラ皿のフィードホーン支柱
    dot(11 + ox, 4 + oy, "m");
    dot(11 + ox, 5 + oy, "M");
    dot(11 + ox, 6 + oy, "s");

    paint(dish, 6 + ox, 6 + oy);
    paint(core, 8 + ox, 11 + oy);

    // 右ブーム先端と上部の青い観測灯（規則的にチカリと点滅）
    const blink = (t % 12) < 4;
    dot(19 + ox, 10 + oy, blink ? "e" : "c");
    dot(11 + ox, 3 + oy, blink ? "C" : "m");
    dot(3 + ox, 13 + oy, blink ? "C" : "m");
    if (blink) {
      dot(19 + ox, 9 + oy, "C");
      dot(20 + ox, 10 + oy, "C");
    }
    return canvas;
  };
})();
return deep_space_probe_8bit;
},
function(){
const space_telescope_sat_8bit = (() => {
  // 宇宙望遠鏡衛星 12fps・36コマ
  const S = 24;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#58647c", M: "#92a0b8", L: "#cedaec", h: "#fafcff",
    n: "#162248", N: "#263e7c", b: "#446cb8", g: "#94ceff",
    d: "#182030",
    c: "#48a4e8", C: "#a4e8ff", e: "#e8fcff"
  };

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const oy = Math.sin(phase) > 0.25 ? 0 : 1;
    const glintPos = ((t / N) * 14) | 0; // 両翼を光沢が滑る

    // 両側の濃紺太陽電池翼（斜めに広がる）
    // 左下翼
    for (let i = 0; i < 6; i++) {
      const wx = 3 + i;
      const wy = 16 - Math.floor(i * 0.5) + oy;
      for (let j = -1; j <= 1; j++) {
        const hit = Math.abs(i + j - (glintPos % 8)) === 0;
        dot(wx, wy + j, hit ? "g" : (j === -1 ? "b" : (j === 1 ? "n" : "N")));
      }
    }
    // 右上翼
    for (let i = 0; i < 6; i++) {
      const wx = 14 + i;
      const wy = 10 - Math.floor(i * 0.5) + oy;
      for (let j = -1; j <= 1; j++) {
        const hit = Math.abs(i + j - ((glintPos + 2) % 8)) === 0;
        dot(wx, wy + j, hit ? "g" : (j === -1 ? "b" : (j === 1 ? "n" : "N")));
      }
    }

    // 銀色の円筒鏡筒（斜め）
    for (let i = 0; i < 11; i++) {
      const cx = 8 + Math.floor(i * 0.55);
      const cy = 6 + i + oy;
      dot(cx - 2, cy, "L");
      dot(cx - 1, cy, i < 3 ? "h" : "L");
      dot(cx, cy, "M");
      dot(cx + 1, cy, "s");
      dot(cx + 2, cy, "s");
    }

    // 上端の斜め遮光フードと開口部の淡い青光
    const pulse = Math.sin(phase * 2) > 0;
    dot(6, 5 + oy, "L"); dot(7, 4 + oy, "h"); dot(8, 4 + oy, "L"); dot(9, 4 + oy, "M");
    dot(7, 5 + oy, "d"); dot(8, 5 + oy, pulse ? "C" : "c"); dot(9, 5 + oy, "d");
    dot(8, 3 + oy, pulse ? "e" : "C");
    dot(7, 3 + oy, "c");

    // 鏡筒の接続バンド
    dot(9, 10 + oy, "s"); dot(10, 10 + oy, "M"); dot(11, 10 + oy, "L"); dot(12, 10 + oy, "M");
    dot(10, 13 + oy, "s"); dot(11, 13 + oy, "M"); dot(12, 13 + oy, "M"); dot(13, 13 + oy, "s");
    return canvas;
  };
})();
return space_telescope_sat_8bit;
},
function(){
const terraforming_unit_8bit = (() => {
  // テラフォーミング装置 12fps・36コマ
  const S = 24;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#929eb6", W: "#d4deec", h: "#f8faff",
    g: "#1a6234", G: "#30a856", b: "#62ec84", f: "#c6ffce",
    d: "#305676",
    c: "#52c6f4", C: "#b0f2ff", e: "#eafeff"
  };

  // 12x13 球形大気変換タンクと三脚柱
  const unit = [
    "...ssGGss...",
    "...sWGGWs...",
    "..sWhdGWs...",
    ".sWhdGGdWs..",
    ".sWGbbbbGs..",
    ".sWbbffGGs..",
    ".sGGGGGGGs..",
    "..sgGGGGs...",
    "..sGssssGs..",
    ".sG..ss..Gs.",
    ".s...ss...s.",
    "sG...WW...Gs",
    "sg...ss...gs"
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    paint(unit, 6, 7);

    // ガラス内の緑液が泡立つ
    const b1y = 12 - (t % 3);
    const b2y = 13 - ((t + 2) % 3);
    dot(10, b1y, "f");
    dot(13, b2y, "f");
    dot(11, 12, (t % 6 < 3) ? "b" : "G");
    dot(9, 10, "e");

    // 上向き排気ノズルから淡い水色の気体輪がふわりと昇る
    for (let k = 0; k < 2; k++) {
      const p = ((t / N) * 2 + k) % 1;
      const ry = 6 - Math.round(p * 4);
      const rw = 1 + Math.round(p * 2.2);
      const ink = p < 0.45 ? "C" : "c";
      dot(11 - rw, ry, ink);
      dot(12 + rw, ry, ink);
      if (p < 0.7) {
        dot(11, ry, "e");
        dot(12, ry, ink);
      }
    }
    return canvas;
  };
})();
return terraforming_unit_8bit;
},
function(){
const hydroponic_pod_8bit = (() => {
  // 宇宙水耕栽培ユニット 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#98a6c0", W: "#d6e0ee", h: "#f8faff",
    d: "#1a2642",
    p: "#8830d4", P: "#ce70ff", f: "#f6d6ff",
    g: "#1c6c30", G: "#36b248", b: "#7aee68",
    c: "#2a98e4", C: "#92e4ff", e: "#e4fcff"
  };

  // 12x18 円柱ガラス槽と3段の葉野菜
  const pod = [
    "..hWWWWWWs..",
    ".sWMMMMWWWs.", // wait M not in P -> fix below
    "sWppppppppWs",
    "sWddddddddWs",
    "sWdbGbGbbdWs",
    "sWdGGGGGGdWs",
    "sWssWWWWssWs",
    "sWppppppppWs",
    "sWdbGbbGbdWs",
    "sWdGGGGGGdWs",
    "sWssWWWWssWs",
    "sWppppppppWs",
    "sWdbGbGbbdWs",
    "sWdggggggdWs",
    "sWWWWWWWWWWs",
    ".sWWssssWWs.",
    "..ssssssss.."
  ];

  // Replace M with s for clean palette
  pod[1] = ".sWWWWWWWWs.";

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bright = Math.sin(phase) > 0;

    paint(pod, 6, 3);

    // 紫の育成ライトが穏やかに明滅
    for (const ly of [5, 10, 14]) {
      for (let x = 8; x <= 15; x++) {
        dot(x, ly, bright ? ((x % 2 === 0) ? "f" : "P") : "p");
      }
    }

    // 葉のわずかな揺れ highlight
    if (bright) {
      dot(10, 7, "b"); dot(13, 11, "b"); dot(11, 15, "b");
    }

    // 透明な養液管の中を青い泡が上へ昇る
    for (let y = 5; y <= 17; y++) dot(16, y, "c");
    const by1 = 17 - (t % 12);
    const by2 = 17 - ((t + 6) % 12);
    dot(16, by1, "e");
    dot(16, by2, "C");
    dot(7, 8, "C"); dot(7, 13, "C");
    return canvas;
  };
})();
return hydroponic_pod_8bit;
},
function(){
const laser_turret_module_8bit = (() => {
  // 自動防衛レーザー砲 12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#2a2e3e", K: "#4c546a", s: "#7a86a0",
    m: "#a4b2ca", L: "#e0e8f6", h: "#ffffff",
    r: "#8e1222", R: "#e82a38", p: "#ff8680", e: "#ffe8d4"
  };

  // 10x7 暗灰色のドーム砲塔（右向き）
  const dome = [
    "...ssss...",
    ".ssKKKKss.",
    ".KssKKrRK.",
    "kKKKKKKKKk",
    "kKKKssKKKk",
    ".kkkKKkkk."
  ];

  // 12x5 丸い回転基座
  const base = [
    "..sKKKKKKs..",
    ".kKKKKKKKKk.",
    "kKKssssssKKk",
    "kKKKKKKKKKKk",
    ".kkkkkkkkkk."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pan = Math.round(Math.sin(phase) * 0.9);
    const charging = t >= 12 && t < 18;
    const firing = t >= 18 && t <= 20;

    // 回転基座
    paint(base, 4, 13);

    // 砲塔と二連の銀色砲身（右向き）
    const tx = 4 + pan, ty = 7;
    // 上下2本の砲身
    for (let x = 0; x < 7; x++) {
      dot(tx + 8 + x, ty + 2, x < 5 ? "L" : "m");
      dot(tx + 8 + x, ty + 4, x < 5 ? "m" : "s");
    }
    dot(tx + 14, ty + 2, firing ? "e" : (charging ? "p" : "k"));
    dot(tx + 14, ty + 4, firing ? "e" : (charging ? "p" : "k"));

    paint(dome, tx, ty);

    // 赤く光る照準センサー
    dot(tx + 6, ty + 2, firing ? "e" : (charging ? "p" : "R"));
    dot(tx + 7, ty + 2, firing ? "p" : "R");

    // 砲口が赤い蓄光を集めて短く閃く
    if (firing) {
      dot(tx + 15, ty + 2, "p"); dot(tx + 16, ty + 2, "R");
      dot(tx + 15, ty + 3, "e"); dot(tx + 15, ty + 1, "p");
      dot(tx + 15, ty + 4, "p"); dot(tx + 16, ty + 4, "R");
    } else if (charging) {
      dot(tx + 15, ty + 2, "R");
      dot(tx + 15, ty + 4, "R");
    }
    return canvas;
  };
})();
return laser_turret_module_8bit;
},
function(){
const fusion_generator_pod_8bit = (() => {
  // 小型核融合発電機 12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#36445c", K: "#5e7292", s: "#94aaca", L: "#d4e0f2",
    d: "#163056", c: "#2086e2", C: "#68e0ff", e: "#e0fcff",
    r: "#922430", R: "#f25248", a: "#ffa880"
  };

  // 17x14 灰青の重厚な枠組み＋両側放熱フィン
  const body = [
    "...sLLLLLLLLLs...",
    "..sKsssssssssKs..",
    ".sKkkddddddkkKKs.",
    "rRKkdccccccdkKKRr",
    "rRKkdcCCCCcdkKKRr",
    "rRKkdCCCCCCdkKKRr",
    ".sKkdCCeeCCdkKKs.",
    ".sKkdCCeeCCdkKKs.",
    "rRKkdCCCCCCdkKKRr",
    "rRKkdccccccdkKKRr",
    "rRKkddddddddkKKRr",
    ".sKkksssssskkKKs.",
    "..sKKKKKKKKKKKKs.",
    "...kkkkkkkkkkkk.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;

    paint(body, 2, 4);

    // 側面の放熱フィンが淡く赤く灯る
    const finC = pulse > 0.55 ? "a" : "R";
    for (const fy of [7, 9, 12, 14]) {
      dot(2, fy, finC);
      dot(3, fy, pulse > 0.55 ? "R" : "r");
      dot(17, fy, pulse > 0.55 ? "R" : "r");
      dot(18, fy, finC);
    }

    // 内部で渦巻く水色のエネルギー球
    const swirl = [
      [10, 9], [11, 10], [10, 12], [9, 11]
    ];
    const si = Math.floor(t / 2) % 4;
    swirl.forEach(([sx, sy], i) => {
      dot(sx, sy, i === si ? "e" : (i === ((si + 1) % 4) ? "C" : "c"));
    });
    dot(10, 10, pulse > 0.3 ? "e" : "C");
    dot(11, 11, pulse > 0.6 ? "e" : "C");
    if (pulse > 0.65) {
      dot(9, 9, "C"); dot(12, 12, "C");
    }
    // 枠の金属リベット強調
    dot(5, 5, "L"); dot(15, 5, "L");
    return canvas;
  };
})();
return fusion_generator_pod_8bit;
}
]);
