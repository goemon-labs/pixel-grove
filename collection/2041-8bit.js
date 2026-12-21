window.pixelBatch("2041-8bit",[
function(){
const shredder_8bit = (() => {
  // シュレッダー　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191827", D: "#222034", B: "#383958", S: "#656783",
    A: "#acbaca", C: "#dae6f5", W: "#fffcf5", L: "#aced55",
    Q: "#1d2940", Z: "#304667"
  };

  const machine = [
    ".ACCCCCCCCCCAA.",
    "ASADDDDDDDDDASA",
    "SSKKKKKKKKKKKSS",
    "SAAAAAAAAQQQSAS",
    "SBSBBBBBBBBDDDD",
    "SBSBQQZZZQQBDDD",
    "SBSBQZZZZZQBDDD",
    "SBSBQZZAZZQBDDD",
    "SBSBQZZZAZQBDDD",
    "SBSBQZZZZZQBDDD",
    "SBSBQQQQQQQBDDD",
    "SDBBBBBBBBBDDDD",
    ".DDDDDDDDDDDDD."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;

    // 縦型の濃紺シュレッダー本体
    for (let j = 0; j < machine.length; j++) {
      for (let i = 0; i < machine[j].length; i++) dot(4 + i, 7 + j, machine[j][i]);
    }

    // 上から吸い込まれる白い無地の紙
    const cut = pulse(t, 4, 40, 48, 49);
    const drop = Math.round(cut * 7);
    if (t < 41 || t >= 50) {
      const topY = t < 41 ? 2 + drop : 9 - Math.round((72 - t) * 0.31);
      for (let y = Math.max(2, topY); y <= 8; y++) {
        for (let x = 7; x <= 14; x++) {
          dot(x, y, x === 14 ? "A" : (y === 4 && x >= 9 && x <= 12) ? "C" : "W");
        }
      }
      // 投入口の銀の縁を前面に残す
      for (let x = 6; x <= 15; x++) dot(x, 9, "K");
      for (let x = 6; x <= 15; x++) dot(x, 10, "A");
    }

    // 動作ランプ
    if (t >= 5 && t < 48) dot(14, 10, "L");

    // 確認窓に降る細い紙片
    if (t > 10 && t < 57) {
      for (let i = 0; i < 4; i++) {
        const n = (t - 11 + i * 2) % 6;
        const px = 8 + i * 2;
        const py = 12 + n;
        if (py <= 16) dot(px, py, i % 2 ? "W" : "A");
        if (py - 1 >= 12 && py - 1 <= 16) dot(px, py - 1, "C");
      }
    }
    return canvas;
  };
})();
return shredder_8bit;
},
function(){
const cashregister_8bit = (() => {
  // レジスター　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1d192b", B: "#565576", S: "#7a85a2", A: "#abbcce",
    C: "#dce5ec", W: "#fffefa", R: "#f53a49", G: "#ffbd32",
    N: "#227747", L: "#99f575"
  };

  const pos = [
    "........BBBBBBB.",
    ".......BKKKKKKKB",
    ".......BKNNNNNKB",
    ".......BKKKKKKKB",
    "..CCCC..BBBBBBB.",
    ".CWWWWC..BBSSB..",
    ".CWWWWC..BSSSB..",
    ".CCCCCCWWWWWWWW.",
    "ACCWSWSWSGWNWRWA",
    "ACCWSSWSGGNNRRWA",
    "ACWWSSWSGGNNRRWA",
    "ACCCCCCCCCCCCCCA",
    "AABBBBBBBBBBBBBA",
    "ACBBBBBBBBBBBBCA"
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const press = pulse(t, 4, 7, 10, 13);
    const slide = pulse(t, 11, 25, 39, 52);

    for (let j = 0; j < pos.length; j++) {
      for (let i = 0; i < pos[j].length; i++) dot(3 + i, 2 + j, pos[j][i]);
    }

    if (press > 0.5) {
      dot(15, 10, "B"); dot(16, 10, "B");
      dot(15, 11, "R"); dot(16, 11, "R");
    }

    if (t > 8 && t < 50) {
      dot(12, 4, "L"); dot(13, 4, "L"); dot(14, 4, "N"); dot(15, 4, "L"); dot(16, 4, "L");
    }

    const out = Math.round(slide * 3);
    if (out > 0) {
      for (let j = 0; j < out; j++) {
        const dy = 15 + j;
        for (let x = 4; x <= 17; x++) {
          dot(x, dy, x === 4 || x === 17 ? "B" : (x === 7 || x === 10 || x === 13) ? "S" : "K");
        }
      }
    }
    const frontY = 15 + out;
    for (let x = 3; x <= 18; x++) {
      dot(x, frontY, x === 3 || x === 18 ? "S" : (x >= 9 && x <= 12) ? "B" : "A");
      if (frontY + 1 <= 19) dot(x, frontY + 1, "B");
    }
    return canvas;
  };
})();
return cashregister_8bit;
},
function(){
const tripod_8bit = (() => {
  // 三脚　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#242039", B: "#43405a", S: "#788199", A: "#afb9cc",
    C: "#dfefff", W: "#fffcf5", R: "#f53a49", O: "#cf722e"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const up = pulse(t, 7, 25, 46, 60);
    const lift = Math.round(up * 2);
    const tilt = pulse(t, 18, 33, 42, 55);
    const tdy = tilt > 0.5 ? -1 : 0;

    // 雲台（支柱と一緒に少し伸びて傾く）
    const hy = 5 - lift;
    dot(8, hy + tdy, "C"); dot(9, hy + tdy, "A"); dot(10, hy + tdy, "S"); dot(11, hy + tdy, "B");
    dot(8, hy + 1, "S"); dot(9, hy + 1, "D"); dot(10, hy + 1, "B"); dot(11, hy + 1, "D");
    dot(9, hy + 2, "B"); dot(10, hy + 2, "D");
    // 横へ伸びる向き調節用の黒い取っ手
    dot(12, hy + 1, "S"); dot(13, hy + 2 - tdy, "B"); dot(14, hy + 2 - tdy, "D");
    dot(15, hy + 3 - tdy, "D"); dot(16, hy + 3 - tdy, "B");

    // 中央の銀の支柱（伸びる）
    for (let y = hy + 3; y <= 9; y++) {
      dot(9, y, "C"); dot(10, y, "S");
    }

    // 赤い輪付きの三脚ジョイント
    dot(8, 9, "A"); dot(9, 9, "B"); dot(10, 9, "B"); dot(11, 9, "A");
    dot(8, 10, "R"); dot(9, 10, "B"); dot(10, 10, "B"); dot(11, 10, "R");
    dot(8, 11, "D"); dot(9, 11, "S"); dot(10, 11, "S"); dot(11, 11, "D");

    // 3本の銀の脚と節・石突き
    // 中央脚
    for (let y = 12; y <= 16; y++) {
      dot(9, y, y === 14 ? "D" : "C");
      dot(10, y, y === 14 ? "D" : "S");
    }
    dot(9, 17, "D"); dot(10, 17, "D");
    // 左脚
    const lPts = [[8, 12, "C"], [7, 13, "C"], [7, 14, "O"], [6, 15, "W"], [6, 16, "C"], [5, 17, "A"], [5, 18, "D"], [4, 19, "D"]];
    for (const [x, y, c] of lPts) { dot(x, y, c); dot(x + 1, y, c === "D" ? "D" : "S"); }
    // 右脚
    const rPts = [[11, 12, "A"], [12, 13, "A"], [12, 14, "O"], [13, 15, "A"], [13, 16, "A"], [14, 17, "S"], [14, 18, "D"], [15, 19, "D"]];
    for (const [x, y, c] of rPts) { dot(x, y, c); dot(x - 1, y, c === "D" ? "D" : "B"); }

    return canvas;
  };
})();
return tripod_8bit;
},
function(){
const cameralens_8bit = (() => {
  // カメラレンズ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#141329", D: "#272337", B: "#444963", S: "#747e98",
    A: "#afc3e2", C: "#dfefff", R: "#f53a49",
    Z: "#0b677a", X: "#19c7ba", W: "#fffcf5"
  };

  const barrel = [
    "....SSSRRD...",
    "..BKSBSRRDD..",
    ".BKBSBSRRDDD.",
    ".BSBSBSRRDDD.",
    "BKBSBSKRRDDDD",
    "BKBSBSKRRDDDD",
    "BKBSBSKRRDDDD",
    "BKBSBSKRRDDDD",
    ".BSBSBSRRDDD.",
    ".BKBSBSRRDDD.",
    "..BKSBSRRDD..",
    "....SSSRRD..."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const zoom = pulse(t, 6, 23, 36, 53);
    const iris = pulse(t, 15, 25, 30, 42);
    const dx = Math.round(zoom * 1.4);

    for (let j = 0; j < barrel.length; j++) {
      for (let i = 0; i < barrel[j].length; i++) dot(2 + i, 5 + j, barrel[j][i]);
    }

    const gx = 9 + dx;
    const glass = [
      "..BBBBBB..",
      ".BSZZZZSB.",
      "BKZXXXZZKB",
      "BSZXWZZKZS",
      "BSZWWKKKZS",
      "BSZZKKKKZS",
      "BSZZZZKKZS",
      "BKZZXXZZKB",
      ".BSXXXXSB.",
      "..BBBBBB.."
    ];
    for (let j = 0; j < glass.length; j++) {
      for (let i = 0; i < glass[j].length; i++) dot(gx + i, 6 + j, glass[j][i]);
    }

    // 絞りの開閉
    if (iris > 0.45) {
      dot(gx + 5, 9, "D"); dot(gx + 6, 9, "D");
      dot(gx + 5, 12, "D"); dot(gx + 6, 12, "D");
      dot(gx + 4, 10, "D"); dot(gx + 7, 11, "D");
    }
    dot(gx + 3, 8, "W"); dot(gx + 4, 8, "C");
    dot(gx + 6, 13, "X");

    return canvas;
  };
})();
return cameralens_8bit;
},
function(){
const pentablet_8bit = (() => {
  // ペンタブレット　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#181629", D: "#29293f", B: "#44475e", S: "#6c738d",
    A: "#9da9c5", W: "#fffcf5", Q: "#104566",
    X: "#24ccb8", c: "#198fe5", n: "#bffbff"
  };

  const pad = [
    ".BDDDDDDDDDDDDDDB.",
    "BDDDDKBBBBBBBBBBDB",
    "BDSSDKBASSSSSSSASB",
    "BDKKDKBSWSSSSSWSSB",
    "BDSSDKBSSSSSSSSSSB",
    "BDDDDKBSSSSSSSSSSB",
    "BDAAAKBSSSSSSSSSSB",
    "BDADAKBSSSSSSSSSSB",
    "BDAAAKBSSSSSSSSSSB",
    "BDDDDKBSSSSSSSSSSB",
    "BDSSDKBSWSSSSSWSSB",
    "BDKKDKBSBBBBBBBSBB",
    "BDSSDKDDDDQQQDDDDB",
    ".DDDDDDDDDDDDDDDD."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;

    for (let j = 0; j < pad.length; j++) {
      for (let i = 0; i < pad[j].length; i++) dot(2 + i, 4 + j, pad[j][i]);
    }

    // 丸いホイールを回る光点
    const dial = pulse(t, 3, 26, 39, 56) * 4 - 1.8;
    const wx = 5 + Math.round(Math.sin(dial));
    const wy = 11 - Math.round(Math.cos(dial));
    dot(wx, wy, "n");

    // 4つのキーが順に光って沈み、表示灯が点く
    if (t > 10 && t < 51) {
      const idx = Math.floor((t - 11) / 10);
      const ky = [6, 7, 14, 15][idx];
      dot(4, ky, "c"); dot(5, ky, "X"); dot(6, ky, "X");
      dot(12, 16, "X"); dot(13, 16, "n"); dot(14, 16, "X");
    }
    return canvas;
  };
})();
return pentablet_8bit;
},
function(){
const robotvacuum_8bit = (() => {
  // ロボット掃除機　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#25233b", B: "#363951", S: "#8990aa", A: "#a9b8d5",
    C: "#d3e4f2", W: "#fcfffe", R: "#f53a49", P: "#ff837f",
    Z: "#108398", X: "#24ccb8"
  };

  const body = [
    "....ASSSSSSA...",
    "..AWWWWWWWWWSA.",
    ".AWWWCCCCCWWCSA",
    "SWWWCCSWWCCWCCSD",
    "AWWCCWSWWCCWCCSD",
    "AWWCCCSWCCWWCCAD",
    "BACCCWCCCCCWCCBD",
    ".DBAAACCCCCBBDD.",
    "..DDBBDDDDDBDD..",
    "....DDDDDDDD...."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const go = Math.round(Math.sin(a) * 0.9);
    const turn = Math.round(Math.sin(a + 0.46) * 0.65);

    // 下に突き出した回転ブラシ（右前）
    const bx = 15 + go;
    const by = 14 + turn;
    for (let k = 0; k < 3; k++) {
      const ang = a * 2 + k * (Math.PI * 2 / 3);
      for (let r = 1; r <= 3; r++) {
        dot(bx + Math.round(Math.cos(ang) * r), by + Math.round(Math.sin(ang) * r * 0.7), r === 1 ? "B" : "D");
      }
    }
    dot(bx, by, "D");

    // 白い天板と黒いバンパー
    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) dot(3 + i + go, 7 + j, body[j][i]);
    }

    // 上部のセンサーの塔（輪郭くっきり）
    const tx = 8 + go - turn;
    dot(tx, 5, "B"); dot(tx + 1, 5, "W"); dot(tx + 2, 5, "W"); dot(tx + 3, 5, "B");
    dot(tx, 6, "S"); dot(tx + 1, 6, "C"); dot(tx + 2, 6, "C"); dot(tx + 3, 6, "S");
    dot(tx, 7, "B"); dot(tx + 1, 7, "R"); dot(tx + 2, 7, "P"); dot(tx + 3, 7, "B");
    dot(tx, 8, "D"); dot(tx + 1, 8, "D"); dot(tx + 2, 8, "D"); dot(tx + 3, 8, "D");

    if (t % 12 < 8) {
      dot(13 + go, 11, "X");
      dot(14 + go, 11, "Z");
    }
    return canvas;
  };
})();
return robotvacuum_8bit;
},
function(){
const airpurifier_8bit = (() => {
  // 空気清浄機　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#24243a", B: "#48506d", S: "#7c8ba6", A: "#a9b8ce",
    C: "#dce9f4", W: "#fdfcf7", O: "#cf722e", T: "#ef9945",
    U: "#45b547", L: "#aced55"
  };

  const unit = [
    ".ACCCCCCAAS.",
    "CWDDDDDDDCSB",
    "CWDDBBBBDCSB",
    "CWDDDDDDDCSB",
    "CWWWWWWWACSB",
    "CWWDDDDWACSB",
    "CWDTTOODWCSB",
    "CWWAAAAWWCSB",
    "CWWWWWWWCCSB",
    "CWACCCCCACSB",
    "CWABCBBCACSB",
    "CWACCCCCACSB",
    "CWABCBBCACSB",
    "CWACCCCCACSB",
    "CWABCBBCACSB",
    "CSCCCCCCCSSB",
    ".DBBBBBBBDD."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;
    const run = pulse(t, 7, 21, 61, 75);

    // 白い本体・吸気口・黒い吹き出し口
    for (let j = 0; j < unit.length; j++) {
      for (let i = 0; i < unit[j].length; i++) dot(5 + i, 3 + j, unit[j][i]);
    }

    // 上の羽板が開く
    const flapY = 4 - Math.round(run * 2);
    for (let x = 7; x <= 13; x++) {
      dot(x, flapY, run > 0.5 ? "W" : "C");
      dot(x, flapY + 1, run > 0.5 ? "A" : "S");
    }

    // 前の空気状態ランプが橙から緑になる
    if (run > 0.55) {
      const n = Math.min(4, Math.max(1, Math.floor((t - 18) / 3)));
      for (let i = 0; i < n; i++) dot(8 + i, 9, i < 2 ? "L" : "U");
    }
    return canvas;
  };
})();
return airpurifier_8bit;
},
function(){
const pressurecooker_8bit = (() => {
  // 圧力鍋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  // 不透明色のみ使用（alpha 0 または 255）
  const palette = {
    D: "#262335", B: "#464460", S: "#707e98", A: "#a0b9d2",
    C: "#dfefff", W: "#ffffff", M: "#7e1933", R: "#f53a49",
    m: "#788eb1", p: "#b9dafa"
  };

  const pot = [
    "...AAAAASSSSA.....",
    "..AACWWWAADDAA....",
    ".AACWWAAADDDAA....",
    ".ACCCCCAAAAAMRRRM.",
    "DBBBBBBBBBBBMRRRMD",
    "DCCCCCCCAAASBBBBBD",
    "BBBBBBBBBBBBBBBBBB",
    ".DSCCCSSSSBBBBDD..",
    ".DSCWCAASBBDDDD...",
    ".DSCWCAASBBBD.....",
    ".DSCWCAASBBBD.....",
    ".DSCCCAASBBBD.....",
    "..BBBBBBBBBB......"
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const p = pulse(t, 5, 13, 29, 40);

    // 圧力鍋本体と黒いロック付き柄
    for (let j = 0; j < pot.length; j++) {
      for (let i = 0; i < pot[j].length; i++) dot(2 + i, 7 + j, pot[j][i]);
    }
    dot(17, 13, "B"); dot(18, 13, "D"); dot(19, 13, "D");
    dot(17, 14, "D"); dot(18, 14, "D");

    // ふたの上の小さなおもり（揺れる）
    const vx = 7 + (p > 0.35 ? (t % 2 === 0 ? 1 : 0) : 0);
    const vy = 5 - Math.round(p * 0.8);
    dot(vx, vy, "A"); dot(vx + 1, vy, "B");
    dot(vx, vy + 1, "C"); dot(vx + 1, vy + 1, "D");

    // 短く噴き出す蒸気（完全不透明）
    for (const start of [8, 17, 25]) {
      const k = t - start;
      if (k < 0 || k > 12) continue;
      const sx = 6 - Math.round(k * 0.32);
      const sy = 5 - Math.round(k * 0.25);
      if (sx >= 2 && sy >= 2) {
        dot(sx, sy, "W");
        dot(sx + 1, sy, "p");
        if (k > 3 && k < 10) {
          dot(sx, sy + 1, "p");
          dot(sx - 1, sy, "m");
        }
      }
    }
    return canvas;
  };
})();
return pressurecooker_8bit;
},
function(){
const ceilingfan_8bit = (() => {
  // シーリングファン　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", H: "#743620", J: "#914023", O: "#b65a29",
    T: "#de8a38", G: "#ffb338", Y: "#ffe497", I: "#f9bd67"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const cx = 10.5, cy = 12;

    // 吊り棒と上部の金具
    for (let x = 9; x <= 12; x++) dot(x, 3, "T");
    dot(9, 4, "H"); dot(10, 4, "O"); dot(11, 4, "O"); dot(12, 4, "H");
    for (let y = 5; y <= 9; y++) {
      dot(10, y, "Y"); dot(11, y, "O");
    }
    dot(9, 9, "G"); dot(10, 9, "G"); dot(11, 9, "T"); dot(12, 9, "H");

    // 水平に回る4枚の木の羽根（下から斜め視）
    const a = t * Math.PI / 36 + 0.52 - 0.32 * Math.sin(t * Math.PI / 36);
    for (let k = 0; k < 4; k++) {
      const ang = a + k * Math.PI / 2;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let r = 2.5; r <= 8.2; r += 0.5) {
        const bx = cx + ca * r;
        const by = cy + sa * r * 0.42;
        const px = Math.round(bx);
        const py = Math.round(by);
        dot(px, py + 1, "H");
        const shade = r < 4.5 ? "I" : r < 6.5 ? "T" : "O";
        dot(px, py, k % 2 === 0 && r > 5 ? "J" : shade);
        if (r > 3.5) {
          dot(Math.round(bx - sa * 0.9), Math.round(by + ca * 0.5), "O");
          dot(Math.round(bx + sa * 0.9), Math.round(by - ca * 0.5), "T");
        }
      }
    }

    // 真鍮の回転部（中央モーター）
    const hub = [
      ".GGOO.",
      "GYYYYO",
      "GTTTOH",
      ".OOHH.",
      "..HH.."
    ];
    for (let j = 0; j < hub.length; j++) {
      for (let i = 0; i < hub[j].length; i++) dot(8 + i, 10 + j, hub[j][i]);
    }
    // 軸のつやが移る
    dot(10 + Math.round(Math.sin(a) * 1.1), 11, "Y");
    return canvas;
  };
})();
return ceilingfan_8bit;
},
function(){
const hairclipper_8bit = (() => {
  // バリカン　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191623", D: "#272636", B: "#484660", S: "#778496",
    A: "#afbed4", C: "#dfefff", W: "#fffcf5",
    Q: "#122756", Z: "#2452ad", X: "#3799eb"
  };

  const body = [
    ".........BBBB..",
    "........BSSSSB.",
    ".......DBBSSSB.",
    "......DBXXCCDB.",
    ".....DBZZXXZDB.",
    "....DBZXKXZZDB.",
    "...DBZXXBBZZD..",
    "..DBZZXBBZZDD..",
    "..DBZXZQQZDD...",
    ".DZXXWZQQBDD...",
    ".DZZXXZQQBDD...",
    "DZZXZZZQBDD....",
    "DZZXSZZQBD.....",
    ".DDZZZQBDD.....",
    "..DDDZZDD......",
    "...DDDDD......."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const active = pulse(t, 3, 8, 24, 29);

    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) dot(3 + i, 4 + j, body[j][i]);
    }

    // 右上の銀色のくし状の刃（きれいな45度並びで横に往復）
    const vib = active > 0.75 ? (t % 2 === 0 ? 1 : -1) : 0;
    const teeth = [
      [12, 2], [14, 4], [16, 6], [18, 8]
    ];
    for (const [x, y] of teeth) {
      const tx = Math.max(11, Math.min(19, x + vib));
      dot(tx, y, "W");
      dot(tx - 1, y + 1, "C");
      dot(tx - 2, y + 2, "S");
    }

    const sw = Math.round(active);
    dot(9 + sw, 11 - sw, "C");
    dot(8 + sw, 12 - sw, "S");
    dot(9 + sw, 12 - sw, "B");
    return canvas;
  };
})();
return hairclipper_8bit;
}
]);
