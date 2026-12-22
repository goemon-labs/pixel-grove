window.pixelBatch("3401-8bit",[
function(){
const lunar_lander_8bit = (() => {
  // 月面着陸船 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    g: "#8a5612", G: "#c68618", Y: "#f4c234", y: "#ffee94",
    s: "#667086", S: "#9aa6bc", L: "#ced8ea",
    c: "#c6d2e2", W: "#eaf0f8", H: "#ffffff",
    d: "#223856", r: "#d6483e",
    f: "#4ca8f2", F: "#9ae2ff", e: "#ecfcff"
  };

  // 18x17 本体（脚先まで）
  const body = [
    "........S.........",
    "......S.S.........",
    ".....LWHWWs.......",
    "....WHWWWWWs......",
    "...SWHdWWdWSs.....",
    "...LWWWWWdWcs.....",
    "...cWrrddrrs......",
    "....LLcWWcLs......",
    "...gYYGGGGGGg.....",
    "..sGYyGGrrGGgs....",
    "..sGYGGGrYGGgs....",
    ".s.gYGGGGGGGg.s...",
    ".s.gGGGGGGGGg.s...",
    "s..s..sSSd..s..s..",
    "s.s...sdds...s.s..",
    "LLs..LL..LL..sLs.."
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
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const flameLen = 2 + Math.round(pulse * 2);

    // 下部の淡い噴射炎
    for (let j = 0; j < flameLen; j++) {
      const y = 18 + oy + j;
      if (j === 0) {
        dot(10, y, "f"); dot(11, y, "e"); dot(12, y, "F"); dot(13, y, "f");
      } else if (j === 1) {
        dot(11, y, "F"); dot(12, y, "F");
      } else if (j === 2) {
        dot(11, y, "f"); dot(12, y, (t % 4 < 2) ? "f" : ".");
      } else {
        dot(11 + (t % 2), y, "f");
      }
    }

    paint(body, 3, 3 + oy);

    // 上部の点滅ビーコンとパラボラ
    dot(11, 2 + oy, (t % 12) < 6 ? "e" : "r");
    dot(8, 4 + oy, "H");
    // 脚先の丸いフットパッド強調
    dot(2, 18 + oy, "L"); dot(3, 18 + oy, "S");
    dot(20, 18 + oy, "s"); dot(19, 18 + oy, "S");
    // 金箔のきらめき
    if (t % 8 < 4) dot(8, 12 + oy, "y");
    else dot(10, 14 + oy, "y");
    return canvas;
  };
})();
return lunar_lander_8bit;
},
function(){
const orbital_shuttle_8bit = (() => {
  // 軌道連絡船 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    n: "#182e58", N: "#2a4e8a", b: "#4c7aba",
    s: "#a4b2ca", W: "#d6e0ee", H: "#f4f8ff", h: "#ffffff",
    d: "#202638", m: "#445676", M: "#7688a4",
    f: "#1898e0", F: "#62deff", e: "#e4fcff",
    a: "#ffc644", r: "#f25252", g: "#62fcac"
  };

  // 16x11 右向き本体
  const body = [
    ".nNb............",
    ".nNNb...........",
    ".nNWWHs.........",
    "..nHWWWWHss.....",
    "..mHWWWWHHsss...",
    "..mWsssWHHHddH..",
    "..mNWWWWHHHddHH.",
    "..mbNNNNNNWssWH.",
    "..nNNNNNNNmmms..",
    ".nNNNNb.........",
    ".nnnnn.........."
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
    const flicker = t % 4;

    // 後部ノズルの水色噴射炎
    const len = flicker < 2 ? 4 : 3;
    dot(6, 11 + oy, "e"); dot(6, 12 + oy, "F");
    dot(5, 11 + oy, "F"); dot(5, 12 + oy, "f");
    if (len >= 3) dot(4, 11 + oy, flicker === 0 ? "F" : "f");
    if (len >= 4) dot(3, 12 + oy, "f");
    if (flicker === 1) dot(4, 12 + oy, "f");
    dot(6, 10 + oy, "f");

    paint(body, 6, 6 + oy);

    // 背部貨物ハッチの継ぎ目と翼の縁ハイライト
    dot(11, 10 + oy, "h"); dot(12, 10 + oy, "h"); dot(13, 10 + oy, "h");
    dot(11, 11 + oy, "M"); dot(13, 11 + oy, "M");
    dot(19, 11 + oy, "F");

    // 側面の誘導灯が順に点滅
    const seq = Math.floor(t / 3) % 4;
    const lamps = [
      [10, 12 + oy, "g"],
      [12, 12 + oy, "a"],
      [14, 12 + oy, "a"],
      [16, 12 + oy, "r"]
    ];
    lamps.forEach(([x, y, c], idx) => {
      const on = idx === seq || idx === ((seq + 3) % 4);
      dot(x, y, on ? c : "m");
    });

    // 尾翼端の赤い航法灯
    if (t % 16 < 8) dot(7, 6 + oy, "r");
    return canvas;
  };
})();
return orbital_shuttle_8bit;
},
function(){
const asteroid_miner_ship_8bit = (() => {
  // 小惑星採掘船 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    y: "#8a560c", Y: "#ce9216", B: "#f8ca30", h: "#fff08e",
    g: "#444a58", G: "#727c8e", s: "#a8b2c6", w: "#e0e8f4",
    k: "#1c2430", o: "#f48020", a: "#ffe06c",
    c: "#34a8ee", C: "#92e4ff", e: "#e8faff"
  };

  // 11x9 黄色と灰色の角型船体
  const hull = [
    "..gYYYYyg..",
    ".yBBhBBBBy.",
    ".YBBBcCBBy.",
    "gGYBBCCBYg.",
    "gGYBBBBBYg.",
    "gGYBkkkBYg.",
    ".YYYYYYYyg.",
    ".gYYYYYYyg.",
    "..ggggggg.."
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
    const spin = t % 6;
    const spark = t % 4 === 0;

    // 後部スラスターの青い炎
    dot(4, 11 + oy, "e"); dot(4, 12 + oy, "C");
    dot(3, 11 + oy, "C"); dot(3, 12 + oy, "c");
    if (t % 4 < 2) dot(2, 11 + oy, "c");
    else dot(2, 12 + oy, "c");

    // 先端の回転銀ドリル（右向き円錐）
    for (let dx = 0; dx < 6; dx++) {
      const hh = Math.max(0, 3 - Math.floor(dx * 0.6));
      for (let dy = -hh; dy <= hh; dy++) {
        const stripe = ((dx + dy + spin) % 3 + 3) % 3;
        const c = stripe === 0 ? "w" : stripe === 1 ? "s" : "G";
        dot(15 + dx, 11 + oy + dy, dy === hh ? "g" : c);
      }
    }
    dot(21, 11 + oy, spark ? "e" : "s");

    // 上下の作業アーム（2本・本体にしっかり連結）
    const clamp = (t % 8) < 4 ? 0 : 1;
    dot(12, 7 + oy, "g"); dot(13, 6 + oy, "G"); dot(14, 6 + oy, "s"); dot(15, 6 + oy, "G");
    dot(16, 6 + oy + clamp, "G"); dot(17, 7 + oy + clamp, "s");
    dot(12, 15 + oy, "g"); dot(13, 16 + oy, "G"); dot(14, 16 + oy, "s"); dot(15, 16 + oy, "G");
    dot(16, 16 + oy - clamp, "G"); dot(17, 15 + oy - clamp, "s");

    // 本体
    paint(hull, 5, 7 + oy);

    // 点滅する作業灯
    const lampOn = (t % 6) < 3;
    dot(14, 8 + oy, lampOn ? "a" : "o");
    dot(14, 14 + oy, lampOn ? "a" : "o");
    if (spark) {
      dot(20, 9 + oy, "a");
      dot(20, 13 + oy, "e");
    }
    return canvas;
  };
})();
return asteroid_miner_ship_8bit;
},
function(){
const solar_sail_craft_8bit = (() => {
  // 太陽帆宇宙船 12fps・36コマ
  const S = 24;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    g: "#8a5610", G: "#c28618", Y: "#eeb830", b: "#ffe46c", w: "#ffface",
    r: "#a86a16",
    s: "#525c72", M: "#8a98b2", L: "#c6d2e8", h: "#f4f8ff",
    c: "#2a94e2", C: "#92e4ff"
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
    const tilt = Math.sin(phase);
    const wave = (t / N) * 2; // 斜めに走る光の波紋
    const cx = 8, cy = 11;
    const shiftTop = Math.round(tilt * 1.1);

    // ひし形の黄金の太陽帆
    for (let dy = -8; dy <= 8; dy++) {
      const span = Math.round((8 - Math.abs(dy)) * 0.65);
      const tx = Math.round(-dy * tilt * 0.14);
      for (let dx = -span; dx <= span; dx++) {
        const px = cx + dx + tx;
        const py = cy + dy;
        let ink = "Y";
        if (dx === -span && dy < 0) ink = "b";
        else if (dx === span && dy > 0) ink = "g";
        else if (dx === 0 || dy === 0) ink = "r";
        else {
          const diag = ((dx + dy + 16) / 14) - wave;
          const frac = ((diag % 1) + 1) % 1;
          if (frac < 0.16) ink = "w";
          else if (frac < 0.34) ink = "b";
          else if (dx + dy > 3) ink = "G";
        }
        dot(px, py, ink);
      }
    }

    // 帆と先端センサーを貫く銀色の主軸（右向き）
    for (let x = 2; x <= 19; x++) {
      const y = cy + Math.round((x - cx) * tilt * 0.08);
      dot(x, y, x < 14 ? "L" : "h");
      if (x >= 10 && x <= 18) dot(x, y + 1, "s");
    }
    // 帆を支える後部フィン
    dot(4 + shiftTop, cy - 2, "M");
    dot(4 - shiftTop, cy + 2, "s");

    // 右先端の観測プローブ（水色の目）
    const pyTip = cy + Math.round((20 - cx) * tilt * 0.08);
    dot(19, pyTip - 1, "L"); dot(20, pyTip - 1, "M");
    dot(19, pyTip, "h"); dot(20, pyTip, "C"); dot(21, pyTip, (t % 12 < 6) ? "C" : "c");
    dot(19, pyTip + 1, "s"); dot(20, pyTip + 1, "s");

    // 中央のコアリング
    dot(cx, cy - 1, "h");
    dot(cx, cy, "M");
    dot(cx, cy + 1, "s");
    return canvas;
  };
})();
return solar_sail_craft_8bit;
},
function(){
const space_cargo_tug_8bit = (() => {
  // 宇宙貨物タグ船 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    o: "#8a3410", O: "#d45c16", B: "#fa922a", h: "#ffd680",
    s: "#444e62", M: "#707e96", L: "#a4b2ca", w: "#d8e2f0",
    d: "#1c2638", c: "#369ce8", C: "#86deff", e: "#e8fcff",
    g: "#2a924e", G: "#62fa8a"
  };

  const pod = [
    ".LM.",
    "LMMs",
    "Mdds",
    "sMMs",
    ".ss."
  ];

  const tug = [
    ".hBBO.",
    "BBBCe.",
    "OBBCO.",
    "OBBBoo",
    ".oooo."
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
    const oy = Math.sin(phase) > 0.2 ? 0 : 1;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const len = 2 + Math.round(pulse * 1.4);

    // 後部（左）の青い推進炎
    dot(4, 11 + oy, "e"); dot(4, 12 + oy, "C");
    dot(3, 11 + oy, "C"); dot(3, 12 + oy, "c");
    if (len >= 3) dot(2, 11 + oy + (t % 2), "c");

    // 連結フレーム
    for (let x = 5; x <= 16; x++) dot(x, 11 + oy, "d");
    for (let x = 5; x <= 16; x++) dot(x, 12 + oy, "M");

    // 3つの六角貨物コンテナ
    const seq = Math.floor(t / 4) % 3;
    for (let k = 0; k < 3; k++) {
      const px = 5 + k * 4;
      paint(pod, px, 9 + oy);
      dot(px + 1, 11 + oy, k === seq ? "G" : "g");
      dot(px + 2, 11 + oy, k === seq ? "e" : "s");
    }
    // 貨物上部ハイライト
    dot(6, 9 + oy, "w"); dot(10, 9 + oy, "w"); dot(14, 9 + oy, "w");

    // 先頭（右）の橙色操縦ユニット
    paint(tug, 16, 9 + oy);
    dot(21, 10 + oy, "w");
    return canvas;
  };
})();
return space_cargo_tug_8bit;
},
function(){
const cyber_delivery_van_8bit = (() => {
  // サイバー配達車 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#222638", A: "#363e56", s: "#586280", L: "#8894b2",
    d: "#162034",
    c: "#1a8ed0", C: "#58e8ff", e: "#defcff",
    p: "#d6308a", P: "#ff76cc",
    u: "#185cba", U: "#4cbaff", w: "#ffe080"
  };

  // 18x10 角張った無輪ボディ（右向き）
  const van = [
    ".LLLLLLLLLLLss....",
    "LAAAAAAAAAAAAAss..",
    "LAdAAAAAAAdAAdAs..",
    "LAdddddddddAAdcAs.",
    "LAdddddddddAAdcCAs",
    "LCCCCCCCCCCCCCCCaw",
    "APPPPPPPPPPPPPPPAw",
    "aAsAAaAAAAsAAaAAAa",
    ".aaaaaaaaaaaaaaaa."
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
    const oy = Math.sin(phase * 2) > 0.15 ? 0 : 1;

    paint(van, 3, 7 + oy);

    // 側面モニターの動くバーグラフ
    for (let k = 0; k < 4; k++) {
      const h = 1 + ((k + Math.floor(t / 3)) % 3);
      for (let j = 0; j < h; j++) {
        dot(5 + k * 2, 11 + oy - j, j === h - 1 ? "e" : (k % 2 ? "P" : "C"));
      }
    }

    // ネオン帯のハイライトが流れる
    const sx = 4 + (t % 12);
    dot(sx, 12 + oy, "e");
    dot(sx + 1, 12 + oy, "C");

    // 底面の青い浮遊光
    const pulse = Math.sin(phase * 2 + 0.5) > 0;
    for (let x = 5; x <= 9; x++) dot(x, 16 + oy, (x === 7 && pulse) ? "C" : "u");
    for (let x = 14; x <= 18; x++) dot(x, 16 + oy, (x === 16 && pulse) ? "C" : "u");
    if (pulse) {
      dot(6, 17 + oy, "U"); dot(7, 17 + oy, "e"); dot(8, 17 + oy, "U");
      dot(15, 17 + oy, "U"); dot(16, 17 + oy, "e"); dot(17, 17 + oy, "U");
    } else {
      dot(7, 17 + oy, "u"); dot(16, 17 + oy, "u");
    }
    return canvas;
  };
})();
return cyber_delivery_van_8bit;
},
function(){
const neon_cyber_bike_8bit = (() => {
  // ネオン電脳バイク 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1e30", K: "#30344e", s: "#545c80", L: "#8e9cc6",
    p: "#ce2686", P: "#ff5cc0", f: "#ffcef0",
    c: "#1698e0", C: "#4ce8ff", e: "#defcff",
    d: "#161a28", w: "#ffffff"
  };

  // 19x9 右向き流線型ボディ
  const bike = [
    "............LL.....",
    "..........LsKss....",
    ".sLLs....sKKKks....",
    ".pPPPLssKKKkkkCs...",
    "pPddPkKKKKKKCCddCs.",
    "pPddPKKKCCCCCCddCw.",
    "pPddPkkkkCCccCddCs.",
    ".pPPp..kKKKK.cCCc..",
    "..pp..........cc..."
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
    const oy = (t % 3 === 0) ? 0 : 1;

    paint(bike, 3, 7 + oy);

    // 桃色ホイール（左）と水色ホイール（右）の高速回転 glint
    const rPos = [
      [4, 11], [5, 10], [6, 11], [5, 12]
    ][t % 4];
    dot(rPos[0], rPos[1] + oy, "f");
    dot(4 + (t % 2), 14 + oy, "P");

    const fPos = [
      [17, 11], [18, 10], [19, 11], [18, 12]
    ][(t + 1) % 4];
    dot(fPos[0], fPos[1] + oy, "e");

    // ヘッドライト強調
    dot(21, 12 + oy, "e");

    // 車体下を後ろ（左）へ流れる光の帯
    const base = 17 + oy;
    for (let x = 2; x <= 18; x++) {
      const idx = (x + t * 2) % 6;
      if (idx === 0) dot(x, base, x < 10 ? "f" : "e");
      else if (idx === 1 || idx === 2) dot(x, base, x < 10 ? "P" : "C");
      else if (idx === 4) dot(x, base, x < 10 ? "p" : "c");
    }
    return canvas;
  };
})();
return neon_cyber_bike_8bit;
},
function(){
const hover_taxi_8bit = (() => {
  // 空中ホバータクシー 12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    y: "#9c620c", Y: "#e09e16", B: "#ffd02a", h: "#fff490",
    k: "#1c202e", w: "#f2f6ff",
    d: "#2a3e5c", g: "#6cb2e2", G: "#d6f4ff",
    m: "#485268", M: "#8a98b2",
    f: "#349ae8", F: "#88deff",
    r: "#ff7634", a: "#ffee80"
  };

  // 18x10 右向き丸みのあるボディ
  const taxi = [
    ".......hhBB.......",
    ".....hBddgBB......",
    "....BddgGddgB.....",
    "..hhBBBBBBBBBBBY..",
    ".hBBBkYkYkYkYBBw..",
    "hBBBBYwYwYwYwBBww.",
    "YYYYYYYYYYYYYYYYyy",
    ".mmMmyyyyyyyymMmm.",
    "..mm...........mm."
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

    // 屋根灯の点滅
    const lampOn = (t % 12) < 6;
    dot(9, 5 + oy, lampOn ? "a" : "r");
    dot(10, 5 + oy, lampOn ? "w" : "r");
    dot(11, 5 + oy, lampOn ? "a" : "m");

    paint(taxi, 2, 6 + oy);

    // 黒白チェック帯をくっきり
    for (let i = 0; i < 8; i++) {
      dot(6 + i, 10 + oy, (i % 2 === 0) ? "k" : "w");
      dot(6 + i, 11 + oy, (i % 2 === 0) ? "w" : "k");
    }

    // 底部の青白い浮遊噴射
    if (pulse) {
      dot(5, 15 + oy, "F"); dot(6, 15 + oy, "G"); dot(7, 15 + oy, "F");
      dot(6, 16 + oy, "f");
      dot(14, 15 + oy, "F"); dot(15, 15 + oy, "G"); dot(16, 15 + oy, "F");
      dot(15, 16 + oy, "f");
    } else {
      dot(5, 15 + oy, "f"); dot(6, 15 + oy, "F"); dot(7, 15 + oy, "f");
      dot(14, 15 + oy, "f"); dot(15, 15 + oy, "F"); dot(16, 15 + oy, "f");
    }
    return canvas;
  };
})();
return hover_taxi_8bit;
},
function(){
const cyber_police_cruiser_8bit = (() => {
  // 電脳パトロール車 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c2030", K: "#343a52", s: "#586284",
    w: "#a6b2cc", W: "#d8e2f0", h: "#f8faff",
    d: "#18263e", c: "#62b2e8",
    r: "#e22a3e", R: "#ff7680", p: "#ffe4e8",
    b: "#207cf4", B: "#74d4ff", e: "#e8fcff"
  };

  // 19x9 右向き鋭角ボディ
  const car = [
    ".Ks................",
    ".KKs...ssssss......",
    ".sKsssdccccccK.....",
    "..KWWWhWdddcchWWs..",
    ".sKWWWWWWWWWWWWWWB.",
    ".Kkkkkkkkkkkkkkkkk.",
    ".KWWssWWWWWWssWWk..",
    "..KKKkkkkkkkkKKK...",
    "...k..........k...."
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
    const redOn = (t % 12) < 6;
    const pulse = Math.sin(phase * 2) > 0;

    // 屋根の赤青バーライト交互点滅
    if (redOn) {
      dot(10, 6 + oy, "R"); dot(11, 6 + oy, "p"); dot(12, 6 + oy, "r");
      dot(10, 5 + oy, "r");
      dot(13, 6 + oy, "b"); dot(14, 6 + oy, "b");
    } else {
      dot(10, 6 + oy, "r"); dot(11, 6 + oy, "r");
      dot(12, 6 + oy, "b"); dot(13, 6 + oy, "e"); dot(14, 6 + oy, "B");
      dot(13, 5 + oy, "b");
    }

    paint(car, 2, 7 + oy);

    // 側面の青いラインアクセント
    dot(5, 12 + oy, "b"); dot(18, 12 + oy, "B");
    dot(19, 11 + oy, "e");

    // 底の青い推進光
    if (pulse) {
      dot(5, 16 + oy, "B"); dot(6, 16 + oy, "e"); dot(7, 16 + oy, "B");
      dot(6, 17 + oy, "b");
      dot(15, 16 + oy, "B"); dot(16, 16 + oy, "e"); dot(17, 16 + oy, "B");
      dot(16, 17 + oy, "b");
    } else {
      dot(5, 16 + oy, "b"); dot(6, 16 + oy, "B"); dot(7, 16 + oy, "b");
      dot(15, 16 + oy, "b"); dot(16, 16 + oy, "B"); dot(17, 16 + oy, "b");
    }
    return canvas;
  };
})();
return cyber_police_cruiser_8bit;
},
function(){
const mars_habitat_crawler_8bit = (() => {
  // 惑星移動基地車 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#929cb2", W: "#ced6e4", H: "#f0f4fa", h: "#ffffff",
    k: "#303442", m: "#586072", M: "#8a94a8", L: "#bac6da",
    o: "#ce5624", O: "#f88030",
    d: "#203e62", c: "#58baee", C: "#d6f8ff", a: "#ffe270"
  };

  // 20x8 大型多角形モジュール（右向き）
  const hull = [
    "..hHHHHHHHHHWWs.....",
    ".hHWWHHWWWHWWdccs...",
    "sHWWWWWWWWWWHdcCCs..",
    "sWOOOOOOWWWWOdddCH..",
    "sWoooooooooooWddda..",
    "sWWWWWWWWWWWWWWWWs..",
    "smmmmmmmmmmmmmmmms..",
    ".k.k.k.k.k.k.k.k.k.."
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
    const jolt = (t % 6 === 0) ? 1 : 0;
    const oy = jolt;

    // 屋根の通信皿がゆっくり左右へ振れる
    const sway = Math.round(Math.sin(phase) * 1.1);
    dot(8, 6 + oy, "m");
    dot(8 + sway, 5 + oy, "m");
    dot(7 + sway, 4 + oy, "M"); dot(8 + sway, 4 + oy, "s"); dot(9 + sway, 4 + oy, "m");
    dot(8 + sway, 3 + oy, (t % 12 < 6) ? "a" : "O");

    paint(hull, 2, 7 + oy);

    // 六輪の太い金属メッシュ車輪（回転するハブ模様）
    const rot = Math.floor(t / 3) % 4;
    const spokes = [
      [[0, 0], [1, 1]],
      [[1, 0], [0, 1]],
      [[1, 1], [0, 0]],
      [[0, 1], [1, 0]]
    ][rot];
    for (let w = 0; w < 6; w++) {
      const wx = 3 + w * 3;
      const wy = 14 + oy;
      dot(wx, wy, "m"); dot(wx + 1, wy, "k");
      dot(wx, wy + 1, "k"); dot(wx + 1, wy + 1, "m");
      dot(wx, wy + 2, "k"); dot(wx + 1, wy + 2, "k");
      dot(wx + spokes[0][0], wy + spokes[0][1], "L");
      dot(wx + spokes[1][0], wy + spokes[1][1] + 1, "M");
    }

    // 右先端のヘッドライト輝き
    dot(21, 11 + oy, (t % 8 < 4) ? "a" : "O");
    return canvas;
  };
})();
return mars_habitat_crawler_8bit;
}
]);
