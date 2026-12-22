window.pixelBatch("3441-8bit",[
function(){
const cyber_capsule_tower_8bit = (() => {
  // 電脳カプセルホテル 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#303a52", K: "#526080", s: "#8494b6", L: "#bacae4",
    d: "#162034",
    b: "#2286da", B: "#6ce0ff", e: "#e0fcff",
    o: "#d67222", a: "#ffc64e", y: "#fff2a8"
  };

  // 12x16 細長い灰青の塔と蜂の巣状カプセル丸窓
  const tower = [
    ".ssLLLLLLss.",
    "sKKKKKKKKKKs",
    "KdsKdKsKdKsK",
    "KsKKKsKKKsKK",
    "KdsKdKsKdKsK",
    "KsKKKsKKKsKK",
    "KdsKdKsKdKsK",
    "KsKKKsKKKsKK",
    "KdsKdKsKdKsK",
    "KsKKKsKKKsKK",
    "KdsKdKsKdKsK",
    "KsKKKsKKKsKK",
    "KdsKdKsKdKsK",
    "KKsKddddKsKK",
    "sKKKKKKKKKKs",
    "kkkkkkkkkkkk"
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
    const topOn = (t % 12) < 6;

    // 屋上の発光アンテナ
    dot(11, 3, "s"); dot(11, 4, "L"); dot(11, 5, "K");
    dot(11, 2, topOn ? "e" : "a");
    dot(14, 4, "s"); dot(14, 3, topOn ? "B" : "b");

    paint(tower, 6, 5);

    // 丸窓の青と橙の明かりが交互に点滅
    const phase = Math.floor(t / 4) % 2;
    const rowsY = [7, 9, 11, 13, 15, 17];
    rowsY.forEach((wy, r) => {
      const colsX = [7, 10, 13, 16];
      colsX.forEach((wx, c) => {
        const isBlue = (r + c) % 2 === 0;
        const on = ((r + c + phase) % 2) === 0;
        if (on) {
          dot(wx, wy, isBlue ? "B" : "a");
          dot(wx + 1, wy, isBlue ? "e" : "y");
        } else {
          dot(wx, wy, isBlue ? "b" : "o");
          dot(wx + 1, wy, "d");
        }
      });
    });
    return canvas;
  };
})();
return cyber_capsule_tower_8bit;
},
function(){
const neon_arcade_tower_8bit = (() => {
  // ネオン遊戯ビル 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1630", K: "#362258", v: "#5c368e", V: "#8e5cc6",
    c: "#1686d4", C: "#58e4ff", e: "#e0fcff",
    y: "#ce8a18", Y: "#ffe044", h: "#fff8b2",
    p: "#ce2686", P: "#ff6cce", f: "#ffe4f8"
  };

  // 16x18 段々屋根の娯楽ビル
  const bldg = [
    "....VVVVVVVV....",
    "...vKKKKKKKKv...",
    "...kcccccccck...",
    "..vKKKKKKKKKKv..",
    ".vKKKKKKKKKKKKv.",
    ".kppppppppppppk.",
    ".kKKKKKKKKKKKKk.",
    "vKKKKKKKKKKKKKKv",
    "kyyyyyyyyyyyyyyk",
    "kKKKKKKKKKKKKKKk",
    "kccKKKKKKKKKKcck",
    "kccKKpYYYYpKKcck",
    "kKKKKpKkkKpKKKKk",
    "kKKKKPKkkKPKKKKk",
    "kKKKKPKkkKPKKKKk",
    "kKKKKpKkkKpKKKKk",
    "kKKKKKKKKKKKKKKk",
    "kkkkkkkkkkkkkkkk"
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

    paint(bldg, 4, 3);

    // 外壁のネオン帯が下から上へ駆け上がる
    const sweep = Math.floor(t / 2) % 6;
    const bands = [
      [11, 5, 18, "y", "Y", "h"],
      [8, 6, 17, "p", "P", "f"],
      [5, 8, 15, "c", "C", "e"]
    ];
    bands.forEach(([y, x0, x1, c0, c1, c2], idx) => {
      const hot = (sweep === idx || sweep === idx + 1);
      for (let x = x0; x <= x1; x++) {
        dot(x, y, hot ? (x % 3 === 0 ? c2 : c1) : c0);
      }
    });

    // 入口アーチの交互点滅
    const alt = Math.floor(t / 3) % 2;
    const archPts = [
      [9, 18], [9, 17], [9, 16], [9, 15], [10, 14], [11, 14], [12, 14], [13, 14],
      [14, 15], [14, 16], [14, 17], [14, 18]
    ];
    archPts.forEach(([ax, ay], i) => {
      const lit = (i % 2) === alt;
      dot(ax, ay, lit ? (i < 4 || i > 7 ? "f" : "h") : (i < 4 || i > 7 ? "p" : "y"));
    });
    // 縦の側面ネオン点滅
    dot(5, 13, alt ? "C" : "c"); dot(6, 13, alt ? "e" : "c");
    dot(17, 13, alt ? "c" : "C"); dot(18, 13, alt ? "c" : "e");
    return canvas;
  };
})();
return neon_arcade_tower_8bit;
},
function(){
const android_repair_lab_8bit = (() => {
  // アンドロイド工房 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#98a6c0", W: "#d6e0ee", h: "#f8faff",
    c: "#1a80ce", C: "#62e0ff", e: "#e0fcff",
    d: "#1c2a44",
    m: "#4c566c", M: "#8894ae"
  };

  // 18x14 白と水色の角型ラボ建屋＋大きな展示窓
  const lab = [
    ".hWWWWWWWWWWWWWWs.",
    "sWCCCCCCCCCCCCCCWs",
    "sWWWWWWWWWWWWWWWWs",
    "sWddddddddddddWWWs",
    "sWdcccdddddCCdWWWs",
    "sWddddddddddddWdds",
    "sWddddddddddddWdcs",
    "sWddddddddddddWdds",
    "sWddddddddddddWdds",
    "sWddddddddddddWdds",
    "sWWWWWWWWWWWWWssWs",
    "sWWWWWWWWWWWWWWWWs",
    ".ssssssssssssssss."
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
    const scanY = 12 + Math.round(Math.sin(phase) * 2.5); // 10..15 上下往復

    // 屋上の冷却排気塔とくるくる回る排気ファン
    for (let x = 14; x <= 18; x++) {
      dot(x, 6, "m");
      dot(x, 5, "M");
      dot(x, 4, (x === 14 || x === 18) ? "m" : "s");
    }
    const f = t % 4;
    const fanPts = [[15, 5], [16, 5], [17, 5], [16, 4]];
    dot(16, 5, "W");
    dot(fanPts[f][0], fanPts[f][1], "h");
    dot(fanPts[(f + 2) % 4][0], fanPts[(f + 2) % 4][1], "d");

    // 屋上アンテナ
    dot(6, 5, "M"); dot(6, 6, "m");
    dot(6, 4, (t % 12 < 6) ? "e" : "c");

    paint(lab, 3, 7);

    // 展示窓奥のアンドロイド風シルエット
    dot(10, 12, "M"); dot(11, 12, "M");
    dot(10, 13, "m"); dot(11, 13, "m");
    dot(9, 14, "m"); dot(10, 14, "M"); dot(11, 14, "M"); dot(12, 14, "m");
    dot(10, 15, "m"); dot(11, 15, "m");

    // 窓奥を上下に往復する青いスキャン光
    for (let x = 5; x <= 16; x++) {
      dot(x, scanY, (x === 10 || x === 11) ? "e" : (x % 2 === 0 ? "C" : "c"));
    }
    return canvas;
  };
})();
return android_repair_lab_8bit;
},
function(){
const cyber_data_fortress_8bit = (() => {
  // データセンター要塞 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#181a28", K: "#2c3044", s: "#4c5472", L: "#7c8aae",
    b: "#125ca8", B: "#44c6ff", e: "#d6faff",
    r: "#9c1626", R: "#f83844", p: "#ffcece"
  };

  // 18x16 台形モノリス建築と両脇の冷却塔
  const fort = [
    ".....ssLLLLss.....",
    "....sKKKbbKKKs....",
    "....sKKKbbKKKs....",
    "...sKKkbKKbkKks...",
    "...sKKkbKKbkKks...",
    ".LLsKKkbKKbkKksLL.",
    "sKksKKkbKKbkKksKks",
    "sKksKKkbKKbkKksKks",
    "sKksKKkbKKbkKksKks",
    "sKksKKkbKKbkKksKks",
    "sKksKKkbKKbkKksKks",
    "sKksKKkbKKbkKksKks",
    "sKksKKkbKKbkKksKks",
    "sKksKKKssssKKKsKks",
    "kKKKKKKKKKKKKKKKKk",
    "kkkkkkkkkkkkkkkkkk"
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
    const redOn = (t % 12) < 6;

    // 頂上の赤灯（規則的に点滅）
    dot(11, 3, "s"); dot(12, 3, "s");
    dot(11, 2, redOn ? "p" : "R");
    dot(12, 2, redOn ? "R" : "r");
    dot(11, 4, "K"); dot(12, 4, "K");

    paint(fort, 3, 5);

    // 外壁の青い縦光スリットが上から下へ脈動して流れる
    const wave = Math.floor(t / 2) % 12;
    for (let y = 6; y <= 17; y++) {
      const dist = ((y - 6) - wave + 12) % 12;
      const ink = dist === 0 ? "e" : (dist === 1 || dist === 2 ? "B" : "b");
      dot(10, y, ink);
      dot(13, y, ink);
      if (y <= 7) {
        dot(11, y, dist === 0 ? "e" : "b");
        dot(12, y, dist === 0 ? "B" : "b");
      }
    }
    return canvas;
  };
})();
return cyber_data_fortress_8bit;
},
function(){
const space_warp_gate_8bit = (() => {
  // 宙域ワープゲート 12fps・36コマ
  const S = 24;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    n: "#1c2a52", N: "#304880", s: "#7686a4", L: "#b0beda", h: "#eef4ff",
    v: "#2e1a76", V: "#6234ce", b: "#4c92f8", C: "#92e0ff", e: "#eafcff"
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
    const rot = (t / N) * Math.PI * 2;
    const cx = 11.5, cy = 11.5;

    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > 9.4) continue;

        if (d >= 6.8) {
          // 銀と紺の巨大円形フレーム
          let ink = (dy < 0 && dx < 2) ? "L" : (d > 8.6 ? "n" : (d > 7.6 ? "N" : "s"));
          if (dx < -3 && dy < -3 && d < 8.4) ink = "h";
          dot(x, y, ink);
        } else {
          // 中央の渦巻く青紫の亜空間膜
          const ang = Math.atan2(dy, dx);
          const swirl = Math.sin(ang * 3 + d * 0.9 - rot * 2);
          let ink = "v";
          if (d < 1.6) ink = "e";
          else if (swirl > 0.55) ink = "C";
          else if (swirl > 0.1) ink = "b";
          else if (swirl > -0.35) ink = "V";
          dot(x, y, ink);
        }
      }
    }

    // 内周の6つの発光ノードが順に点灯
    const active = Math.floor(t / 6) % 6;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const nx = Math.round(cx + Math.cos(a) * 7.6);
      const ny = Math.round(cy + Math.sin(a) * 7.6);
      const lit = i === active || i === ((active + 5) % 6);
      dot(nx, ny, i === active ? "e" : (lit ? "C" : "b"));
    }
    return canvas;
  };
})();
return space_warp_gate_8bit;
},
function(){
const sky_landing_pad_8bit = (() => {
  // 空中発着ポート 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#444c62", K: "#768098", s: "#acb8d0", L: "#e0e8f6",
    b: "#1686da", B: "#62e0ff", e: "#e0fcff",
    o: "#d66c18", a: "#ffc644", y: "#fff4a8",
    d: "#22304e"
  };

  // 20x8 八角形甲板と管制ブース
  const pad = [
    "...ssKss............",
    "...sKdKs............",
    "..ssKKKssLLLLLLss...",
    ".sKsssssssssssssKs..",
    "sKKssKsKLLsKsKssKKs.",
    "sKKKKKKKKKKKKKKKKKs.",
    ".kKkkKKKKKKKKkkKkk..",
    "..kkkkk..kk..kkkk..."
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
    const oy = Math.sin(phase) > 0.25 ? 0 : 1;
    const pulse = Math.sin(phase * 2) > 0;

    // 管制ブースのアンテナ
    dot(7, 6 + oy, "s");
    dot(7, 5 + oy, (t % 12 < 6) ? "e" : "a");

    paint(pad, 2, 7 + oy);

    // 甲板外周の橙の誘導灯が順に点灯
    const lamps = [
      [3, 11], [6, 11], [10, 11], [14, 11], [18, 11]
    ];
    const seq = Math.floor(t / 3) % lamps.length;
    lamps.forEach(([lx, ly], i) => {
      dot(lx, ly + oy, i === seq ? "y" : (i === ((seq + 4) % lamps.length) ? "a" : "o"));
    });

    // 下部の青い浮遊推進光が揺らいで浮遊する
    for (const tx of [5, 11, 17]) {
      dot(tx - 1, 15 + oy, pulse ? "B" : "b");
      dot(tx, 15 + oy, "e");
      dot(tx + 1, 15 + oy, pulse ? "B" : "b");
      dot(tx, 16 + oy, pulse ? "B" : "b");
      if (pulse && tx === 11) dot(tx, 17 + oy, "b");
    }
    return canvas;
  };
})();
return sky_landing_pad_8bit;
},
function(){
const terra_weather_tower_8bit = (() => {
  // 気象制御タワー 12fps・36コマ
  const S = 24;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#8a96ae", W: "#c6d2e4", h: "#f4f8ff",
    c: "#1c80ce", C: "#60deff", e: "#e0fcff", m: "#9ce8fc",
    k: "#4c5670"
  };

  // 10x11 細長い白い流線型タワー
  const tower = [
    "...kCCk...",
    "...sWWs...",
    "...sWWh...",
    "..sWWWWs..",
    "..sWChWs..",
    "..sWWWWs..",
    ".sWWhWWWs.",
    ".sWWcWWWs.",
    ".sWWWWWWs.",
    "sWWssssWWs",
    "ssssssssss"
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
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
    const pulse = Math.sin(phase * 2) > 0;

    // 先端から淡い水色の雲粒がふわりと広がる
    for (let k = 0; k < 3; k++) {
      const p = ((t / N) * 2 + k * 0.33) % 1;
      const dx = Math.round(Math.sin(phase + k * 2.1) * (2 + p * 4));
      const py = 5 - Math.round(p * 3);
      dot(11 + dx, py, p < 0.5 ? "e" : "m");
    }

    // 本体の流線型タワー
    paint(tower, 7, 10);

    // 頂上の光る水色コアと3連の回転リング
    const rings = [
      [8, 6.2, 0.25],
      [6, 5.0, -0.35],
      [10, 4.2, 0.15]
    ];
    rings.forEach(([ry, rx, sp], idx) => {
      const spin = phase * (idx % 2 === 0 ? 2 : -2) + idx;
      for (let i = -Math.round(rx); i <= Math.round(rx); i++) {
        const px = 11 + i;
        const wave = Math.sin((i / rx) * 2.2 + spin);
        if (Math.abs(i) === Math.round(rx) || wave > 0.25) {
          dot(px, ry, wave > 0.65 ? "e" : (Math.abs(i) > rx - 1.2 ? "k" : "C"));
        } else {
          dot(px, ry, "s");
        }
      }
    });

    // 中央のコア
    dot(11, 7, pulse ? "e" : "C");
    dot(12, 7, "C");
    dot(11, 8, "c");
    dot(11, 9, pulse ? "C" : "c");
    dot(11, 6, pulse ? "e" : "C");
    return canvas;
  };
})();
return terra_weather_tower_8bit;
},
function(){
const asteroid_mining_rig_8bit = (() => {
  // 小惑星採掘プラント 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    r: "#363844", R: "#5c6070", s: "#8a8e9e",
    y: "#8e5c10", Y: "#d69c1c", B: "#fcd034",
    b: "#20569c", c: "#3a9ae8", C: "#92e0ff",
    L: "#bac6da", o: "#f88020", a: "#ffe46c"
  };

  // 19x8 ゴツゴツした灰岩の塊
  const rock = [
    "...ssRRRRRRssss....",
    "..sRRRRRRRRRccCcs..",
    ".sRRRRrrrrRRbcCcb..",
    "sRRRrrrrrrrRbcCcb..",
    "sRRrrrrrrRRRRbbbR..",
    ".rRrrrrRRRRRRRRr...",
    "..rrrrrrrrrrrrr....",
    "...rrrrrrrrrrr....."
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
    const drillDy = (t % 4 < 2) ? 0 : 1; // 掘削シャフトが上下に小刻みに動く
    const lampOn = (t % 8) < 4;

    // 岩盤ベース
    paint(rock, 2, 13);

    // 青い燃料タンク（右）2基
    for (const tx of [14, 17]) {
      for (let y = 10; y <= 14; y++) {
        dot(tx, y, y === 10 ? "C" : "c");
        dot(tx + 1, y, y === 10 ? "c" : "b");
      }
      dot(tx, 15, "b"); dot(tx + 1, 15, "r");
    }

    // 黄色い鉄骨やぐら（左〜中央）
    for (let j = 0; j <= 9; j++) {
      const y = 4 + j;
      const spread = Math.floor(j * 0.35);
      dot(7 - spread, y, j < 4 ? "B" : "Y");
      dot(10 + spread, y, j < 4 ? "Y" : "y");
      if (j % 3 === 0) {
        for (let x = 7 - spread; x <= 10 + spread; x++) dot(x, y, "Y");
      }
    }
    // 頂上プラットフォームと橙の作業灯
    dot(7, 3, "B"); dot(8, 3, "B"); dot(9, 3, "Y"); dot(10, 3, "y");
    dot(11, 3, lampOn ? "a" : "o");
    if (lampOn) dot(12, 3, "o");

    // 中央の大型掘削筒と上下する掘削シャフト
    for (let y = 5; y <= 15; y++) {
      dot(8, y + drillDy, y % 2 === 0 ? "L" : "s");
      dot(9, y + drillDy, "R");
    }
    // 掘削先の岩屑ハイライト
    if (drillDy === 1) {
      dot(7, 16, "s"); dot(10, 16, "s");
    }
    return canvas;
  };
})();
return asteroid_mining_rig_8bit;
},
function(){
const neon_cyber_diner_8bit = (() => {
  // ネオン深夜ダイナー 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c203a", K: "#30385e", d: "#16182a",
    s: "#8a98b2", L: "#c6d2e8", h: "#f8faff",
    p: "#ce2686", P: "#ff6cce", f: "#ffe0f6",
    c: "#168ada", C: "#62e2ff", e: "#e0fcff",
    a: "#d69238", y: "#ffde80"
  };

  // 20x10 流線型金属店舗＋二重ネオン帯＋大きな横窓
  const diner = [
    "..sLLLLLLLLLLLLLLs..",
    ".sPPPPPPPPPPPPPPPPs.",
    ".sCCCCCCCCCCCCCCCCs.",
    "sLKKKKKKKKKKKKKKKKLs",
    "sLKyyaaKyyyaaKddKLs.",
    "sLKaaaaKaaaaaKdPKLs.",
    "sLKKKKKKKKKKKKdCKLs.",
    "sLLLLLLLLLLLLLLLLLs.",
    ".sKKKKKKKKKKKKKKKKs.",
    "..kkkkkkkkkkkkkkkk.."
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

    // 屋上の換気口からふわりと昇る白い湯気
    dot(16, 7, "s"); dot(17, 7, "L");
    for (let k = 0; k < 2; k++) {
      const p = ((t / N) * 2 + k) % 1;
      const sy = 6 - Math.round(p * 3.8);
      const sx = 16 + Math.round(Math.sin(p * Math.PI * 2 + k) * 0.9);
      dot(sx, sy, p < 0.5 ? "h" : "L");
      if (p < 0.7) dot(sx + 1, sy, "h");
    }

    paint(diner, 2, 8);

    // 二重ネオン帯（桃色と水色）が順に点滅して走る
    const idx = t % 16;
    for (let x = 4; x <= 19; x++) {
      const d1 = (x - 4 - idx + 16) % 16;
      dot(x, 9, d1 < 3 ? "f" : (d1 < 7 ? "P" : "p"));
      const d2 = (19 - x - idx + 16) % 16;
      dot(x, 10, d2 < 3 ? "e" : (d2 < 7 ? "C" : "c"));
    }

    // 暖かな横窓の微細なきらめき
    if (t % 12 < 6) {
      dot(6, 12, "y"); dot(11, 12, "y");
    } else {
      dot(7, 13, "y"); dot(12, 13, "y");
    }
    return canvas;
  };
})();
return neon_cyber_diner_8bit;
},
function(){
const hydro_dome_tower_8bit = (() => {
  // 水耕高層ファーム 12fps・30コマ
  const S = 24;
  const N = 30;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#8a98b2", L: "#c6d2e4", h: "#f8faff",
    d: "#1c2c4c", c: "#4c94d0", C: "#98e2ff",
    g: "#1c6c30", G: "#36b84e", b: "#80f472",
    p: "#9234da", P: "#e086ff",
    a: "#ffe076"
  };

  // 14x19 全面ガラスの円筒高層タワー＋緑の円盤農場5層
  const tower = [
    "...ssLLLLss...",
    "..sLLCCCCLLs..",
    ".sLLsddddsLLs.",
    ".sLppdGGdppLs.",
    ".sLbbGddGbbLs.",
    ".sLssddddssLs.",
    ".sLppdGGdppLs.",
    ".sLbbGddGbbLs.",
    ".sLssddddssLs.",
    ".sLppdGGdppLs.",
    ".sLbbGddGbbLs.",
    ".sLssddddssLs.",
    ".sLppdGGdppLs.",
    ".sLbbGddGbbLs.",
    ".sLssddddssLs.",
    ".sLppdGGdppLs.",
    ".sLbbGddGbbLs.",
    ".sLssddddssLs.",
    "..ssssssssss.."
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

    paint(tower, 5, 2);

    // 各階の紫と白の育成光が順に明るくなる（5層）
    const activeFloor = Math.floor((t / N) * 5) % 5;
    for (let f = 0; f < 5; f++) {
      const fy = 5 + f * 3;
      const on = f === activeFloor;
      dot(8, fy, on ? "h" : "p");
      dot(9, fy, on ? "P" : "p");
      dot(14, fy, on ? "P" : "p");
      dot(15, fy, on ? "h" : "p");
      if (on) {
        dot(8, fy + 1, "b");
        dot(15, fy + 1, "b");
      }
    }

    // 中央シャフトのエレベーター光が滑らかに上下する
    const ey = 11 + Math.round(Math.sin(phase) * 6);
    dot(11, ey, "a");
    dot(12, ey, "h");
    if (ey + 1 <= 18) {
      dot(11, ey + 1, "c");
      dot(12, ey + 1, "c");
    }
    return canvas;
  };
})();
return hydro_dome_tower_8bit;
}
]);
