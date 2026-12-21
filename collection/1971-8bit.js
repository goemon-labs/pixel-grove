window.pixelBatch("1971-8bit",[
function(){
const zucchini_8bit = (() => {
  // ズッキーニ　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef6", Y: "#d2ef6e", I: "#bcf685", V: "#113733",
    N: "#12603c", U: "#299146", L: "#80c848"
  };

  // 左下の太い丸先から右上へ細くなるズッキーニ＋太い黄緑へた
  const body = [
    "..............LYY",
    ".............LYUV",
    "...........NNLUVV",
    "..........NUUUNVV",
    ".........NUULUNVV",
    "........NUUULNVV.",
    ".......NUUULNVV..",
    "......NUULUNVV...",
    ".....NUULUNVV....",
    "....NUULUNVV.....",
    "...NUUULNVV......",
    "..NUUULNVV.......",
    "..NUULUNVV.......",
    "..NUULNVV........",
    "..VUUUVV.........",
    "...VVVV.........."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 50;
    const turn = pulse(t, 3, 17, 23, 43);
    const shift = Math.round(turn * 1.4);
    const angle = -0.1 * turn;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const cx = 11, cy = 11;
    const w = body[0].length, h = body.length;

    // 少し転がる本体
    for (let y = 1; y <= 20; y++) {
      for (let x = 1; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const i = Math.round(cos * dx + sin * dy + cx - 2);
        const j = Math.round(-sin * dx + cos * dy + cy - 3);
        if (i >= 0 && i < w && j >= 0 && j < h && body[j][i] !== ".") {
          dot(x, y, body[j][i]);
        }
      }
    }

    // 転がりに合わせて移るつやの帯
    for (let k = 0; k < 5; k++) {
      const gx = 6 + k + Math.round(shift * 0.5);
      const gy = 14 - k + Math.round(shift * 0.6);
      dot(gx, gy, k === 1 ? "W" : k === 2 ? "I" : "L");
    }
    // へたの筋ハイライト
    dot(16, 4, "Y");
    dot(17, 3, "I");
    return canvas;
  };
})();
return zucchini_8bit;
},
function(){
const radish_8bit = (() => {
  // ラディッシュ　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8496b8", C: "#dfeefa", W: "#fffef6", M: "#8c0e3d",
    E: "#c9143e", R: "#f52951", P: "#ff7487", Y: "#ffe673",
    V: "#124135", N: "#167341", U: "#43b746", L: "#b1ed58"
  };

  // 丸い赤い根＋白い先端とひげ根
  const root = [
    "...RRRRREE...",
    ".RRPPPRRRRE..",
    ".RPPWWRRRRRE.",
    "RPPWWRRRRRREM",
    "RPRRRRRRRRREM",
    "MRRRRRRRRRREM",
    "MRRRRRRRPPEMM",
    ".MMCCCCCPPMM.",
    "..MMCCWWCMM..",
    "....MMCCMM...",
    ".....SCW.....",
    ".....WS......"
  ];

  // 切れ込みのある緑の葉
  const leaves = [
    ".......VVV......",
    "..NNN.VLLUV.....",
    ".NUYYNVULUV.NN..",
    "NUULLNNUULVNUUUN",
    ".NULUNNULVVUULUN",
    "..NNNLNUUVULLNN.",
    ".....K.NVNL.K..."
  ];

  function dot(x, y, c) {
    if (c === "." || c === "K") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 46;
    const lean = Math.sin(t * Math.PI / 23);
    const hop = Math.round(pulse(t, 9, 14, 15, 22));

    // 赤い根と白い細根
    paint(root, 4, 8);

    // 左右にしなって葉先が跳ねる緑の葉
    leaves.forEach((row, j) => {
      const dx = Math.round((6 - j) * lean * 0.25);
      for (let i = 0; i < row.length; i++) {
        dot(3 + i + dx, 2 + j - (j < 2 ? hop : 0), row[i]);
      }
    });
    return canvas;
  };
})();
return radish_8bit;
},
function(){
const bokchoy_8bit = (() => {
  // チンゲンサイ　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef6", O: "#cb7130", Y: "#ddf77c", F: "#f5ffd1",
    V: "#113933", N: "#126136", U: "#38a43f", L: "#94d952",
    Z: "#c8ed86"
  };

  // 中央の葉
  const middle = [
    ".LLUNN.",
    "LLLLUNN",
    "LLUUUNN",
    "NUVVUNN",
    ".VVLVN.",
    "..VVV.."
  ];

  // 左右に開く濃い緑の丸い葉
  const leftLeaf = [
    ".UUUNN",
    "ULLUUN",
    "UUUUNN",
    ".VVLN.",
    "..VVV."
  ];
  const rightLeaf = [
    "NNUUU.",
    "NUUUL.",
    "NNUUUN",
    ".NVVV.",
    ".VVV.."
  ];

  // ふくらんだ白緑の葉柄
  const stems = [
    ".ZF.ZL..FZ.",
    "ZFFWWZZLFFN",
    "ZFFWWZZLFFN",
    "ZFFWWZZLFFN",
    ".ZZWYZZUFN.",
    "..NZYZLNN..",
    "...NOOON..."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 46;
    const fan = pulse(t, 4, 16, 21, 41);
    const sway = Math.round(Math.sin(t * Math.PI / 23) * 0.9);
    const open = Math.round(fan * 1.4);

    // 揺れる中央の葉
    paint(middle, 7 + sway, 3);
    // 両脇の葉が外へ開く
    paint(leftLeaf, 3 - open, 6);
    paint(rightLeaf, 13 + open, 6);
    // ふくらんだ白緑の葉柄
    paint(stems, 5, 11);
    return canvas;
  };
})();
return bokchoy_8bit;
},
function(){
const parsley_8bit = (() => {
  // パセリ　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#dcec62", V: "#0f3d2d", N: "#137339", U: "#49b52e",
    L: "#9dda33"
  };

  // もこもこした縮れ葉の房
  const crown = [
    "..NNUN..",
    ".NLULNN.",
    "NNUUUNVN",
    "VLLNVNUV",
    ".VVVVVV."
  ];
  const leftTuft = [
    ".NNN..",
    "NLUNLN",
    "VUNVVN",
    "VULUVV",
    ".VVVV."
  ];
  const rightTuft = [
    "..NNV.",
    ".NLNUN",
    "VNNUUV",
    "VLLVVV",
    ".VVVV."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 50;
    const spreadL = Math.round(pulse(t, 3, 16, 20, 39) * 1.4);
    const spreadR = Math.round(pulse(t, 7, 20, 24, 45) * 1.4);
    const lift = Math.round(pulse(t, 10, 20, 23, 41) * 1.1);

    // 枝分かれする一本の薄緑の茎
    for (let y = 13; y <= 18; y++) {
      dot(10, y, "L");
      dot(11, y, "U");
    }
    dot(10, 19, "Y"); dot(11, 19, "U");
    // 左右と中央への枝
    for (let i = 1; i <= 4; i++) {
      dot(10 - i, 13 - Math.floor(i * 0.5), "L");
      dot(11 + i, 13 - Math.floor(i * 0.5), "U");
    }
    for (let y = 8; y <= 12; y++) {
      dot(10, y, "L"); dot(11, y, "U");
    }

    // 外側から順にふわっと広がる縮れ葉
    paint(crown, 7, 3 - lift);
    paint(leftTuft, 3 - spreadL, 8);
    paint(rightTuft, 13 + spreadR, 7);
    return canvas;
  };
})();
return parsley_8bit;
},
function(){
const adzukibean_8bit = (() => {
  // 小豆　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", P: "#ffcb97", j: "#4c192f", H: "#782536",
    J: "#9e3444", O: "#c45456", T: "#e8826f", I: "#edb581",
    F: "#ffe2b4"
  };

  // やや横長の丸みを帯びた小豆一粒
  const bean = [
    "....HHHHHHHHH...",
    "..OOJJJJJJJHHH..",
    ".OOTPPJJJJJJHHH.",
    "OOOTTPJJJJJJJHHH",
    "OJJJJJJJJJJJJHHj",
    "HJJJJJJJJJJJJHHj",
    "jHJJJJJJJJJJHHHj",
    "jHHJJJJJJJJHHHHj",
    "jjHHHHHHHHHHHjjj",
    ".jjjHHHHHHHjjj..",
    "..jjjjjjjjjjj..."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);
    const t = frame % 42;
    const roll = pulse(t, 3, 15, 18, 35) - 0.14 * pulse(t, 35, 38, 39, 42);
    const dx = Math.round(1.4 * roll);
    const angle = -0.16 * roll;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const cx = 10, cy = 10;
    const w = bean[0].length, h = bean.length;

    // ころんと転がる小豆
    for (let y = 1; y <= 18; y++) {
      for (let x = 1; x <= 18; x++) {
        const rx = x - cx - dx, ry = y - cy;
        const i = Math.round(cos * rx + sin * ry + cx - 2);
        const j = Math.round(-sin * rx + cos * ry + cy - 4);
        if (i >= 0 && i < w && j >= 0 && j < h && bean[j][i] !== ".") {
          dot(x, y, bean[j][i]);
        }
      }
    }

    // 中央の細長い乳白色のへそ（転がって上向きになる）
    const hy = 11 - Math.round(4 * roll);
    const hx = 6 + dx;
    for (let i = 0; i < 8; i++) {
      dot(hx + i, hy - 1, "j");
      dot(hx + i, hy, i === 2 || i === 3 ? "W" : i < 6 ? "F" : "I");
      dot(hx + i, hy + 1, "H");
    }
    dot(hx - 1, hy, "j");
    dot(hx + 8, hy, "j");
    return canvas;
  };
})();
return adzukibean_8bit;
},
function(){
const breadroll_8bit = (() => {
  // バターロール　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", H: "#8e3920", J: "#b2501e", O: "#d9711a",
    T: "#f59330", G: "#ffbb37", Y: "#ffe579", I: "#ffcf78",
    F: "#fff2c8"
  };

  // 下・左右の巻き帯
  const base = [
    "...OOJJJJJOOOJJJ..",
    "..OGGTOJJJOOOTGGJ.",
    ".OGGIITOJJOTTTGGJ.",
    "OGGFFITOJJOTTTTGGJ",
    "OOTIIITTOJJOTTTGOH",
    "OOTTIIITTOJJOOOOHH",
    ".IIIIIIITTTJJOOOH.",
    "..IIIIIIIIIIIIHH..",
    "...HHHJJJJJJHHH..."
  ];

  // 中央に重なった生地（ふわりとふくらむ）
  const fold = [
    "..HGGYYGTO..",
    ".HTGWFFGTOH.",
    ".HGGYTTGOOH.",
    ".HTGTTTTOOH.",
    "..IOOIIIOH..",
    "...HHHHHH..."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 46;
    const rise = pulse(t, 1, 14, 18, 43);
    const puff = Math.round(rise * 1.4);

    // ベース生地
    paint(base, 2, 8);
    // 重なった上生地がふわりと膨らんで戻る
    if (puff > 0) {
      paint(fold, 5, 5 - puff);
      for (let x = 7; x <= 14; x++) dot(x, 11 - puff, x < 12 ? "I" : "H");
      dot(10, 6 - puff, "W");
    } else {
      paint(fold, 5, 6);
    }
    return canvas;
  };
})();
return breadroll_8bit;
},
function(){
const rusk_8bit = (() => {
  // ラスク　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", H: "#8e3920", J: "#b2501e", O: "#d9711a",
    T: "#f59330", G: "#ffbb37", Y: "#ffe579", I: "#ffc969",
    F: "#ffe1a2"
  };

  // 右上がりの楕円ラスク（厚い茶色の耳と気泡のある黄金面）
  const toast = [
    "...........OOOOOH.",
    "........OOOGIIIIGH",
    "......OOGIFFITIGTH",
    ".....OGGIIFIIGGOTH",
    "....OGGIITIIIGOTJH",
    "...OGGFFIIIIIGOTJH",
    "..OGGFFITIIIIGOTJH",
    ".OGGFFIIITIGGGOTJH",
    ".OGGIIIIIIIGGGOJH.",
    ".OTTGGIIIIIGGOJJH.",
    ".OOTTGGGGGGGOOJJH.",
    "..OOOTTTGGTOOJJH..",
    "...OOOOTTTJJJHH...",
    ".....HHHHHHH......"
  ];

  // 砂糖の粒が光る座標とタイミング
  const sparkles = [
    [5, 13, 0], [8, 10, 7], [10, 12, 14], [12, 8, 21],
    [14, 10, 28], [16, 6, 34]
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 44;

    paint(toast, 2, 4);

    // 砂糖粒が端から順番にきらりと光る
    for (const [sx, sy, st] of sparkles) {
      const f = pulse(t, st, st + 3, st + 4, st + 9);
      if (f > 0.2) {
        dot(sx, sy, "W");
        if (f > 0.6) {
          dot(sx - 1, sy, "Y");
          dot(sx + 1, sy, "Y");
          dot(sx, sy - 1, "Y");
          dot(sx, sy + 1, "Y");
        }
      } else {
        dot(sx, sy, "F");
      }
    }
    return canvas;
  };
})();
return rusk_8bit;
},
function(){
const friedtofu_8bit = (() => {
  // 油揚げ　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#8e3920", J: "#b2501e", O: "#db6d13", T: "#e98623",
    G: "#ffb332", Y: "#ffe98d", I: "#ffce70", F: "#fff3a6"
  };

  // 斜めに置いた薄い長方形の油揚げ（しわと粒・揚げ色の縁）
  const tofu = [
    "...........GGGG...",
    ".........GGIIIGG..",
    ".......GGIFFYIGGT.",
    ".....GGIFFOIIIGGG.",
    "...GGIIFFITIIIIGG.",
    ".GGIIFFIIIGGIYIGGT",
    "HHGIIFTIIIIGGGGOG.",
    "HJTIGGGGGYIGGGOOT.",
    "HJJTGOOGGGITGOOTH.",
    ".HHJTGGGGGGTOOTH..",
    "..HHJTIIIGOTTHH...",
    "...HHJTGOTTHH.....",
    "....HHJOTHH.......",
    ".....HHHH........."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 46;
    const puff = pulse(t, 2, 18, 21, 40);

    // 中央が軽く持ち上がって角がしなる
    tofu.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dx = (i - 8.5) / 8.5;
        const rise = Math.round((1.5 - dx * dx * 1.4) * puff);
        dot(2 + i, 4 + j - rise, row[i]);
      }
    });
    return canvas;
  };
})();
return friedtofu_8bit;
},
function(){
const potatosalad_8bit = (() => {
  // ポテトサラダ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#575677", C: "#deeeff", W: "#fffefa", R: "#f33743",
    O: "#d9711a", T: "#f7a83b", G: "#ffca5d", I: "#ffe498",
    F: "#fff6ce", N: "#167341", U: "#43b746", L: "#b1ed58",
    a: "#1b2b61", b: "#1a54b2", c: "#198be8", d: "#55cdff"
  };

  // 青い小鉢
  const bowl = [
    "aCCCCBBBBBBBCCCCa",
    "aCCCdCCCCCCCCCCba",
    ".bdddWWdCCCCCbbb.",
    ".bbddWWdddcccbbb.",
    "..bbcccccccccbb..",
    "...BBbbbbbbbBB...",
    ".....BBBBBBB....."
  ];

  // 粗くつぶしたクリーム色のポテトサラダ（にんじん片・きゅうり輪切り入り）
  const salad = [
    ".....IFFFII.....",
    "...IFFFITFFII...",
    "..IFFFTRRFFIGG..",
    ".IIFNLFFTFFFGGG.",
    ".IFFULFOROFFIIG.",
    "IIGGFTTOOOFFIGGT",
    "OOGGGIIIIIIIGGTO"
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 36;
    const settle = pulse(t, 2, 12, 16, 24) - 0.5 * pulse(t, 24, 27, 28, 35);
    const press = Math.round(settle * 1.4);

    // 青い器の後ろ側フチ
    for (let x = 3; x <= 18; x++) dot(x, 11, x === 3 || x === 18 ? "b" : "c");

    // 弾んで戻るポテトサラダのひと山
    salad.forEach((row, j) => {
      const dy = j < 4 ? press : Math.round(press * 0.4);
      for (let i = 0; i < row.length; i++) {
        dot(3 + i, 5 + j + dy, row[i]);
      }
    });
    // 右下のきゅうり輪切り
    dot(12, 10 + Math.round(press * 0.5), "N");
    dot(13, 10 + Math.round(press * 0.5), "L");
    dot(14, 10 + Math.round(press * 0.5), "U");

    // 手前の青い器
    paint(bowl, 2, 12);
    return canvas;
  };
})();
return potatosalad_8bit;
},
function(){
const dryspaghetti_8bit = (() => {
  // スパゲッティの乾麺　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", M: "#7a1536", E: "#bd1734", R: "#f33743",
    P: "#ff7f7d", H: "#8e3920", J: "#b2501e", O: "#d9711a",
    T: "#f59330", G: "#ffbb37", Y: "#ffe579", I: "#ffcf78"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function strand(x0, y0, len, colTop, colBot) {
    for (let i = 0; i < len; i++) {
      const x = x0 + i;
      const y = y0 - i;
      dot(x, y, colTop);
      dot(x, y + 1, colBot);
    }
    // 右上端の丸い切り口
    dot(x0 + len - 1, y0 - len + 1, "I");
    dot(x0 + len, y0 - len + 1, "H");
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 48;
    const flare = pulse(t, 4, 19, 23, 42);

    // ベースとなる右上がりの乾燥スパゲッティ束
    strand(2, 14, 12, "Y", "G");
    strand(3, 15, 13, "G", "T");
    strand(4, 16, 13, "Y", "O");
    strand(5, 17, 13, "T", "J");
    strand(6, 18, 12, "O", "H");

    // 扇のように広がり数本がすべり出る上側の麺
    const s1 = Math.round(flare * 1.4);
    const s2 = Math.round(flare * 2.1);
    strand(4 + s1, 14 - s1, 12, "Y", "G");
    strand(5 + s2, 15 - s2, 12, "I", "T");
    strand(6 + s1, 16 - s1, 12, "Y", "O");

    // 中央をまとめる赤い紙帯
    const band = [
      "....R...",
      "...RPR..",
      "..RPWPR.",
      ".MRPPPRE",
      "MMRRREEE",
      ".MMRREEM",
      "..MMRM..",
      "...MM..."
    ];
    band.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(6 + i, 8 + j, row[i]);
    });
    return canvas;
  };
})();
return dryspaghetti_8bit;
}
]);
