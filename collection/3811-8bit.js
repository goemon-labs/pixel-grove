window.pixelBatch("3811-8bit",[
function(){
const ichthyosaurus_8bit = (() => {
  // イクチオサウルス 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#121628",
    d: "#284262",
    m: "#446c94",
    b: "#6c98c0",
    h: "#9ac2e0",
    l: "#cee8f8",
    s: "#aec2d6",
    c: "#e0ecf6",
    w: "#fcfeff",
    e: "#f4c648"
  };

  const body = [
    ".......mb......",
    "......mbh......",
    "...mmbbhhhlb...",
    "..mbbbhhlbhhl..",
    ".dbbhhbhhhlhll.",
    ".dbbbcccccccbhb",
    "..ddmmssssbb..."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || iy < 1 || ix >= 23 || iy >= 23) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;

    const bob = Math.round(Math.sin(ph) * 0.9);
    const wag = Math.round(Math.sin(ph - 0.8) * 1.1);

    // 三日月形の尾びれ
    dot(2, 8 + bob + wag, "b"); dot(3, 9 + bob + wag, "m");
    dot(3, 10 + bob + wag, "b"); dot(4, 11 + bob + Math.round(wag * 0.5), "m");
    dot(3, 12 + bob + wag, "b"); dot(3, 13 + bob + wag, "m");
    dot(2, 14 + bob + wag, "d");
    dot(4, 10 + bob + Math.round(wag * 0.5), "b");
    dot(5, 11 + bob, "m"); dot(5, 12 + bob, "d");

    paint(body, 5, 7 + bob);
    // 長い口ばしと大きな丸い目
    dot(19, 12 + bob, "h"); dot(20, 12 + bob, "l"); dot(21, 12 + bob, "b");
    dot(19, 13 + bob, "c"); dot(20, 13 + bob, "s"); dot(21, 13 + bob, "m");
    dot(16, 11 + bob, "e"); dot(17, 11 + bob, "k"); dot(17, 10 + bob, "w");
    // 胸びれ
    dot(12, 13 + bob, "b"); dot(11, 14 + bob, "m"); dot(12, 14 + bob, "m");
    dot(10, 15 + bob, "d"); dot(11, 15 + bob, "d");

    return canvas;
  };
})();
return ichthyosaurus_8bit;
},
function(){
const dunkleosteus_8bit = (() => {
  // ダンクルオステウス 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#18101a",
    d: "#301e18",
    m: "#4e3226",
    b: "#704a34",
    h: "#986c4c",
    l: "#c29670",
    s: "#363e48",
    g: "#586270",
    q: "#8692a2",
    c: "#c0b69a",
    w: "#e8e0c6",
    z: "#fffaec",
    r: "#8e2a34",
    e: "#f4b838"
  };

  const head = [
    ".mbhhhl..",
    "mbhhbhhb.",
    "mbhhbhhlb",
    "dmbhbbeb.",
    "dmmbmm..."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || iy < 1 || ix >= 23 || iy >= 23) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;

    const bob = Math.round(Math.sin(ph) * 0.5);
    const tailW = Math.round(Math.sin(ph - 0.8) * 1.1);
    const bite = Math.max(0, Math.sin(ph)) > 0.4 ? 1 : 0;

    // 後ろの細長い尾と尾びれ
    dot(2, 9 + bob + tailW, "g"); dot(2, 10 + bob + tailW, "s");
    dot(3, 10 + bob + tailW, "g"); dot(3, 11 + bob + tailW, "g"); dot(3, 12 + bob + tailW, "s");
    dot(2, 13 + bob + tailW, "s");
    dot(4, 11 + bob + Math.round(tailW * 0.5), "q"); dot(4, 12 + bob + Math.round(tailW * 0.5), "g");
    dot(5, 11 + bob, "q"); dot(5, 12 + bob, "g"); dot(5, 13 + bob, "s");
    dot(6, 10 + bob, "q"); dot(6, 11 + bob, "g"); dot(6, 12 + bob, "g"); dot(6, 13 + bob, "s");
    dot(7, 10 + bob, "q"); dot(7, 11 + bob, "g"); dot(7, 12 + bob, "g"); dot(7, 13 + bob, "s");
    dot(8, 9 + bob, "q"); dot(8, 10 + bob, "g"); dot(8, 11 + bob, "g"); dot(8, 12 + bob, "g"); dot(8, 13 + bob, "s");
    // 背びれ
    dot(8, 8 + bob, "s"); dot(9, 8 + bob, "g");

    // 焦げ茶色の厚い装甲頭と胸
    paint(head, 9, 8 + bob);
    // 装甲継ぎ目 & 胸びれ
    dot(11, 13 + bob, "m"); dot(10, 14 + bob, "d"); dot(11, 14 + bob, "s"); dot(12, 14 + bob, "g");
    dot(13, 13 + bob, "b"); dot(14, 13 + bob, "m");
    dot(12, 15 + bob, "s"); dot(11, 15 + bob, "s");
    // 上の鋭い骨質顎
    dot(17, 10 + bob, "h"); dot(18, 10 + bob, "b"); dot(19, 10 + bob, "m");
    dot(16, 11 + bob, "b"); dot(17, 11 + bob, "w"); dot(18, 11 + bob, "z"); dot(19, 11 + bob, "w");
    dot(17, 12 + bob, "c"); dot(19, 12 + bob, "z");
    // 目
    dot(15, 10 + bob, "e"); dot(16, 10 + bob, "k");
    // 下の顎（開閉）
    if (bite) {
      dot(15, 12 + bob, "r"); dot(16, 12 + bob, "r"); dot(17, 12 + bob, "r"); dot(18, 12 + bob, "r");
      dot(14, 13 + bob, "r"); dot(15, 13 + bob, "r"); dot(16, 13 + bob, "r");
      dot(15, 14 + bob, "m"); dot(16, 14 + bob, "c"); dot(17, 14 + bob, "w"); dot(18, 14 + bob, "z"); dot(19, 13 + bob, "z");
      dot(16, 15 + bob, "d"); dot(17, 15 + bob, "m"); dot(18, 15 + bob, "b");
    } else {
      dot(15, 12 + bob, "m"); dot(16, 12 + bob, "c"); dot(17, 12 + bob, "w"); dot(18, 12 + bob, "w"); dot(19, 12 + bob, "c");
      dot(15, 13 + bob, "d"); dot(16, 13 + bob, "m"); dot(17, 13 + bob, "b"); dot(18, 13 + bob, "b");
    }

    return canvas;
  };
})();
return dunkleosteus_8bit;
},
function(){
const oarfish_8bit = (() => {
  // リュウグウノツカイ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#141424",
    d: "#52627e",
    s: "#8294b2",
    b: "#b6c6de",
    h: "#e0ecf8",
    w: "#fcfeff",
    z: "#7a121c",
    r: "#ba1c26",
    o: "#ee3034",
    a: "#ff6c4e",
    e: "#f8cc48"
  };

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || iy < 1 || ix >= 23 || iy >= 23) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;

    // 優雅なS字にうねる銀色の帯体と真っ赤な背びれ冠
    for (let i = 0; i <= 17; i++) {
      const u = i / 17;
      const x = 3 + i;
      const y = Math.round(12 + Math.sin(u * Math.PI * 2.1 - ph) * 3.4);
      const thick = u > 0.2 ? 1 : 0;
      // 背びれ（真っ赤な冠）
      const ch = i === 17 ? 3 : i >= 15 ? 4 : 2;
      for (let k = 1; k <= ch; k++) {
        dot(x, y - k, k === ch ? "a" : k === 1 ? "r" : "o");
      }
      // 銀の帯体
      dot(x, y, i % 3 === 0 ? "s" : "h");
      if (thick) dot(x, y + 1, i % 2 === 0 ? "w" : "b");
      if (u > 0.45 && u < 0.9) dot(x, y + 2, "s");
    }
    // 頭部（右端）の目と赤い長いひげ飾り
    const hy = Math.round(12 + Math.sin(Math.PI * 2.1 - ph) * 3.4);
    dot(20, hy, "h"); dot(21, hy, "b"); dot(21, hy + 1, "s");
    dot(19, hy, "e"); dot(20, hy, "k");
    dot(20, hy + 2, "r"); dot(21, hy + 3, "o");
    dot(19, hy - 3, "a"); dot(18, hy - 4, "o"); dot(17, hy - 4, "r");

    return canvas;
  };
})();
return oarfish_8bit;
},
function(){
const vampiresquid_8bit = (() => {
  // コウモリダコ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#160c1c",
    d: "#36122a",
    m: "#581c38",
    b: "#7e2a4a",
    h: "#a84262",
    l: "#d46c88",
    u: "#2056b2",
    c: "#44a8f8",
    a: "#a8e8ff",
    w: "#ffffff",
    i: "#481830"
  };

  const head = [
    "...mbhhm...",
    "..mbhllbm..",
    ".mmbhhlbbm.",
    ".mbbhhlbbm.",
    "..mbbbbb..."
  ];
  const web = [
    "...mbbbbbbm...",
    "..mbhhbbhbbm..",
    ".mbhbmimbhhbm.",
    "mbhbmiimibbhbm",
    "mbbmiimiimbbbm",
    "mbdmidmidmibdm",
    "dm..m..m..m.md"
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || iy < 1 || ix >= 19 || iy >= 19) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);
    const t = ((frame % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;

    const bob = Math.sin(ph) > 0.35 ? -1 : 0;
    const flap = Math.sin(ph * 2) > 0.25 ? -1 : 0;

    // 頭の耳ひれ（胴体と接続してぱたぱた）
    dot(4, 5 + bob + flap, "h"); dot(5, 5 + bob + flap, "l"); dot(5, 6 + bob, "b"); dot(6, 6 + bob, "b");
    dot(15, 5 + bob + flap, "h"); dot(14, 5 + bob + flap, "l"); dot(14, 6 + bob, "b"); dot(13, 6 + bob, "b");

    // 頭部と傘状の8本の腕膜
    paint(head, 5, 3 + bob);
    paint(web, 3, 8 + bob);

    // 輝く青い目
    dot(7, 6 + bob, "u"); dot(8, 6 + bob, "c"); dot(8, 5 + bob, "a"); dot(7, 5 + bob, "w");
    dot(11, 6 + bob, "c"); dot(12, 6 + bob, "u"); dot(11, 5 + bob, "a"); dot(12, 5 + bob, "w");

    // 縁で瞬く青い発光点
    const p1 = Math.sin(ph * 2) > 0.05;
    const p2 = Math.sin(ph * 2 + 2.1) > 0.05;
    const p3 = Math.sin(ph * 2 + 4.2) > 0.05;
    if (p1) { dot(4, 13 + bob, "a"); dot(15, 13 + bob, "a"); }
    if (p2) { dot(7, 13 + bob, "c"); dot(12, 13 + bob, "c"); }
    if (p3) { dot(9, 13 + bob, "a"); dot(10, 13 + bob, "c"); }

    return canvas;
  };
})();
return vampiresquid_8bit;
},
function(){
const giant_isopod_8bit = (() => {
  // ダイオウグソクムシ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#181622",
    d: "#525460",
    m: "#7a7e8a",
    b: "#a8acb8",
    h: "#d2d6e0",
    l: "#f2f4fa",
    w: "#ffffff",
    f: "#8a7c76",
    g: "#baaca2",
    e: "#201e2a",
    c: "#687488"
  };

  const shell = [
    "....mmbbhhlbm..",
    "...mbhblhblhbm.",
    "..mbhblhblhblbm",
    ".mbbhblhblhblhm",
    "dmmbhblhblhblhb",
    "dmmmbbbbbbbbbbm",
    ".dddmmmmmmmmmm."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || iy < 1 || ix >= 23 || iy >= 23) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;

    const sw = Math.sin(ph) > 0.35 ? -1 : Math.sin(ph) < -0.35 ? 1 : 0;

    // 鎧のように重なる灰白色の節
    paint(shell, 2, 7);
    // 縦の節の影を強調
    for (let x = 5; x <= 13; x += 2) {
      dot(x, 8, "d"); dot(x, 10, "m");
    }
    // 頭部・大きな黒い複眼
    dot(17, 10, "b"); dot(17, 11, "h"); dot(17, 12, "b");
    dot(16, 10, "e"); dot(16, 11, "e"); dot(16, 10, "c");
    dot(18, 11, "m"); dot(18, 12, "m");
    // 2本の長い触角（ゆっくり揺れる）
    dot(18, 10, "g"); dot(19, 9 + Math.min(0, sw), "g"); dot(20, 8 + sw, "g"); dot(21, 8 + sw, "h");
    dot(18, 12, "g"); dot(19, 13, "g"); dot(20, 14 + Math.max(0, sw), "g");
    // 腹側の小さな脚（交互に動く）
    for (let i = 0; i < 5; i++) {
      const k = Math.sin(ph * 2 - i * 1.1) > 0 ? 1 : 0;
      const lx = 5 + i * 2;
      dot(lx, 14, "f"); dot(lx, 15 + k, "g");
    }

    return canvas;
  };
})();
return giant_isopod_8bit;
},
function(){
const goblin_shark_8bit = (() => {
  // ミツクリザメ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#20121e",
    d: "#884e56",
    m: "#b8727a",
    b: "#e0989e",
    h: "#f4babc",
    l: "#ffdede",
    r: "#9a3042",
    w: "#fffcf8",
    p: "#e8d4d6"
  };

  const body = [
    ".......mb..m......",
    "....mmbbhhlhhbb...",
    "...mbbbhhlhhllhbb.",
    "...dbbhhbbppppp...",
    "....ddmm...m......"
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || iy < 1 || ix >= 23 || iy >= 23) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;

    const bob = Math.round(Math.sin(ph) * 0.5);
    const wag = Math.round(Math.sin(ph) * 1.0);
    const thrust = Math.max(0, Math.sin(ph - 0.5)) > 0.4 ? 1 : 0;

    // 細長い尾びれ（左）
    dot(2, 8 + bob + wag, "m"); dot(3, 9 + bob + wag, "b");
    dot(3, 10 + bob + wag, "m"); dot(4, 11 + bob + Math.round(wag * 0.5), "b");
    dot(5, 11 + bob, "m"); dot(4, 12 + bob + Math.round(wag * 0.5), "d");

    paint(body, 3, 9 + bob);
    // 長く尖った平たい吻（右上へ突き出る）
    dot(18, 10 + bob, "h"); dot(19, 10 + bob, "l"); dot(20, 10 + bob, "h"); dot(21, 10 + bob, "m");
    dot(18, 11 + bob, "b"); dot(19, 11 + bob, "b");
    // 小さな目
    dot(16, 10 + bob, "k");
    // 突き出る下あごと鋭い白い歯
    const jx = thrust;
    dot(15 + jx, 12 + bob, "r"); dot(16 + jx, 12 + bob, "r"); dot(17 + jx, 12 + bob, "w");
    dot(16 + jx, 13 + bob, "w"); dot(18 + jx, 12 + bob, "w");
    dot(15 + jx, 13 + bob, "b"); dot(16 + jx, 13 + bob, "p"); dot(17 + jx, 13 + bob, "b"); dot(18 + jx, 13 + bob, "m");
    // 胸びれ
    dot(11, 13 + bob, "b"); dot(10, 14 + bob, "m"); dot(11, 14 + bob, "m"); dot(10, 15 + bob, "d");
    // 背びれ
    dot(10, 8 + bob, "m"); dot(11, 8 + bob, "b");
    dot(7, 9 + bob, "m");

    return canvas;
  };
})();
return goblin_shark_8bit;
},
function(){
const barreleye_fish_8bit = (() => {
  // デメニギス 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#140e18",
    d: "#2a2022",
    m: "#423230",
    b: "#5e4842",
    h: "#866c60",
    t: "#204456",
    u: "#48869e",
    c: "#86cee0",
    w: "#e2faff",
    g: "#248440",
    n: "#40ce5c",
    l: "#92ff84",
    p: "#8a8292",
    q: "#c2c0d0"
  };

  const dome = [
    "..ccccww..",
    ".cuuuccwc.",
    "cuuuuuuuc.",
    "cuuuuuuuc.",
    "tuubbbbtt."
  ];
  const body = [
    ".mbhhhm.",
    "mbbbbhh.",
    "dmbbbbb.",
    ".dmmmmm."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || iy < 1 || ix >= 23 || iy >= 23) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;

    const bob = Math.round(Math.sin(ph) * 0.7);
    const ex = Math.sin(ph) > 0.4 ? 1 : 0;
    const fw = Math.sin(ph * 2) > 0 ? -1 : 0;

    // 透ける尾びれ（接続）
    dot(2, 10 + bob + fw, "q"); dot(3, 10 + bob, "q"); dot(4, 11 + bob, "p");
    dot(3, 11 + bob, "p"); dot(3, 12 + bob, "p"); dot(4, 12 + bob, "p");
    dot(2, 13 + bob - fw, "q"); dot(3, 13 + bob, "p");

    // 焦げ茶色の胴体
    paint(body, 5, 10 + bob);
    // 上下の小さなひれ & 胸びれ
    dot(7, 9 + bob, "p"); dot(8, 9 + bob, "q");
    dot(7, 14 + bob, "p"); dot(8, 14 + bob, "q");
    dot(10, 14 + bob + fw, "q"); dot(11, 14 + bob + fw, "p"); dot(11, 15 + bob + fw, "q");

    // 透明ガラスドーム頭としっかりつながった下部
    paint(dome, 11, 6 + bob);
    // 二つの光る緑の上向き筒眼
    dot(13 + ex, 8 + bob, "g"); dot(14 + ex, 8 + bob, "l"); dot(13 + ex, 9 + bob, "n"); dot(14 + ex, 9 + bob, "g");
    dot(16 + ex, 8 + bob, "g"); dot(17 + ex, 8 + bob, "l"); dot(16 + ex, 9 + bob, "n"); dot(17 + ex, 9 + bob, "g");
    // 頭下部の焦げ茶の顎（胴体と完全に接続）
    for (let x = 11; x <= 19; x++) {
      dot(x, 11 + bob, x >= 13 && x <= 17 ? "b" : "m");
      dot(x, 12 + bob, x >= 14 && x <= 17 ? "m" : "d");
    }
    dot(12, 13 + bob, "d"); dot(13, 13 + bob, "m"); dot(14, 13 + bob, "d");
    dot(19, 13 + bob, "k"); dot(18, 13 + bob, "d");

    return canvas;
  };
})();
return barreleye_fish_8bit;
},
function(){
const blobfish_8bit = (() => {
  // ブロブフィッシュ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#241420",
    d: "#985c66",
    m: "#c28088",
    b: "#e4a6ac",
    h: "#f6cace",
    l: "#ffeaea",
    w: "#fffcfc",
    s: "#7a4452"
  };

  const base = [
    "....bhhhhhlb....",
    "..bbhhlllhhhb...",
    ".mbbhhlkhlkhhb..",
    ".mbbhhbbhhbbhhm.",
    "dmmbbhbbhhbbbmm.",
    "dmmmbbbbbbbbmmd.",
    ".dmmssssssssmmd.",
    "..ddmmmmmmmmdd..",
    "...dddddddddd..."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || iy < 1 || ix >= 21 || iy >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;

    const sq = Math.sin(ph) > 0.4 ? 1 : Math.sin(ph) < -0.4 ? -1 : 0;
    const flap = Math.sin(ph * 2) > 0 ? -1 : 0;
    const ox = 3;
    const oy = 6 + (sq > 0 ? 1 : 0);

    // 小さな尾びれ（左）
    dot(2, 10 + oy - 6 + flap, "m"); dot(3, 11 + oy - 6, "d");

    paint(base, ox, oy);
    // 垂れた大きな鼻（ぷるんと揺れる）
    dot(9 + Math.max(0, sq), oy + 3, "h"); dot(10 + Math.max(0, sq), oy + 3, "l"); dot(11 + Math.max(0, sq), oy + 3, "h");
    dot(9 + Math.max(0, sq), oy + 4, "b"); dot(10 + Math.max(0, sq), oy + 4, "h"); dot(11 + Math.max(0, sq), oy + 4, "b");
    dot(10 + Math.max(0, sq), oy + 5, "m");
    // への字口
    dot(7, oy + 6, "s"); dot(8, oy + 5, "s"); dot(9, oy + 5, "s");
    dot(12, oy + 5, "s"); dot(13, oy + 6, "s");
    // つぶらな目
    dot(8, oy + 2, "k"); dot(12, oy + 2, "k");
    // ぷるんとする小さなひれ
    dot(2, oy + 5 + flap, "b"); dot(3, oy + 5 + flap, "m");
    dot(17, oy + 5 + flap, "b"); dot(18, oy + 5 + flap, "m");
    dot(ox + 5, oy + 1, "w");

    return canvas;
  };
})();
return blobfish_8bit;
},
function(){
const leafy_seadragon_8bit = (() => {
  // リーフィーシードラゴン 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#181618",
    d: "#44561e",
    m: "#6c862a",
    g: "#9cb83e",
    l: "#cee062",
    w: "#f2f8a4",
    s: "#6a441c",
    b: "#9c6a2a",
    a: "#d09a42",
    y: "#f4ce72"
  };

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || iy < 1 || ix >= 23 || iy >= 23) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;

    const bob = Math.round(Math.sin(ph) * 0.7);
    const sway = Math.sin(ph) > 0.35 ? 1 : Math.sin(ph) < -0.35 ? -1 : 0;
    const sw2 = -sway;

    // 細長い金茶色の体（左の尾→右の頭と管状の口）
    const spine = [
      [3,13],[4,13],[5,12],[6,12],[7,11],[8,11],[9,11],[10,10],[11,10],
      [12,10],[13,11],[14,11],[15,10],[16,9],[17,9],[18,9],[19,10],[20,10]
    ];
    for (let i = 0; i < spine.length; i++) {
      const [sx, sy] = spine[i];
      dot(sx, sy + bob, i >= 16 ? "a" : i % 2 === 0 ? "y" : "a");
      if (i >= 5 && i <= 14) dot(sx, sy + 1 + bob, "b");
    }
    dot(16, 8 + bob, "a"); dot(17, 8 + bob, "y"); dot(17, 8 + bob, "k");

    // 華麗に揺れる葉状ひれ（上側）
    const topLeaves = [[5,11],[8,9],[11,8],[14,9],[16,7]];
    for (let i = 0; i < topLeaves.length; i++) {
      const [lx, ly] = topLeaves[i];
      const dx = i % 2 === 0 ? sway : sw2;
      dot(lx, ly + bob, "m");
      dot(lx + dx, ly - 1 + bob, "g");
      dot(lx + dx, ly - 2 + bob, "l");
      dot(lx + dx + 1, ly - 2 + bob, "g");
    }
    // 葉状ひれ（下側）
    const botLeaves = [[4,14],[7,13],[10,13],[13,13],[15,12]];
    for (let i = 0; i < botLeaves.length; i++) {
      const [lx, ly] = botLeaves[i];
      const dx = i % 2 === 0 ? sw2 : sway;
      dot(lx, ly + bob, "d");
      dot(lx + dx, ly + 1 + bob, "g");
      dot(lx + dx, ly + 2 + bob, "l");
      dot(lx - 1 + dx, ly + 2 + bob, "m");
    }
    // 尾の先端葉
    dot(2, 13 + bob + sway, "g"); dot(2, 12 + bob + sway, "l");

    return canvas;
  };
})();
return leafy_seadragon_8bit;
},
function(){
const lionfish_8bit = (() => {
  // ミノカサゴ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1c101a",
    d: "#52161a",
    r: "#8a2622",
    o: "#c24030",
    h: "#ea7054",
    s: "#b6beca",
    w: "#f8f6f0",
    z: "#ffffff",
    e: "#f6c642"
  };

  const body = [
    ".rwrwrwr.",
    "wrwrorowh",
    "wroerowho",
    "wrwroroww",
    ".rwrwrwr."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || iy < 1 || ix >= 23 || iy >= 23) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;

    const bob = Math.round(Math.sin(ph) * 0.6);
    const bloom = Math.sin(ph) > 0.35 ? 1 : 0;

    // 接続された扇状の縞尾びれ
    dot(6, 11 + bob, "r"); dot(6, 12 + bob, "w");
    dot(5, 10 + bob, "w"); dot(5, 11 + bob, "s"); dot(5, 12 + bob, "w"); dot(5, 13 + bob, "r");
    dot(4, 9 + bob, "r"); dot(4, 11 + bob, "w"); dot(4, 13 + bob, "o");
    dot(3, 9 + bob, "w"); dot(3, 11 + bob, "s"); dot(3, 13 + bob, "w");

    // 途切れず放射状に伸びる長い縞の背びれ（5本）
    const spinesTop = [
      [[8,9],[7,8],[6,7],[5,6],[4 - bloom,5]],
      [[10,9],[9,8],[9,7],[8,6],[8,5 - bloom]],
      [[11,9],[11,8],[11,7],[11,6],[11,5 - bloom]],
      [[13,9],[13,8],[14,7],[14,6],[15,5 - bloom]],
      [[14,9],[15,8],[16,7],[17,6],[18 + bloom,5]]
    ];
    for (let i = 0; i < spinesTop.length; i++) {
      const pts = spinesTop[i];
      for (let k = 0; k < pts.length; k++) {
        dot(pts[k][0], pts[k][1] + bob, k % 2 === 0 ? "r" : (k === 3 ? "s" : "o"));
      }
    }
    // 胸・腹の長い毒びれ（接続・扇状）
    const spinesBot = [
      [[9,15],[8,16],[7,17],[6 - bloom,18]],
      [[11,15],[11,16],[10,17],[10,18]],
      [[13,15],[13,16],[14,17],[14,18]],
      [[15,15],[16,16],[17,17],[18 + bloom,18]]
    ];
    for (let i = 0; i < spinesBot.length; i++) {
      const pts = spinesBot[i];
      for (let k = 0; k < pts.length; k++) {
        dot(pts[k][0], pts[k][1] + bob, k % 2 === 0 ? "r" : "s");
      }
    }

    // 赤茶と白の縦縞の胴体
    paint(body, 7, 10 + bob);
    // 頭（胴体に完全接続）と金目
    dot(15, 10 + bob, "r"); dot(16, 10 + bob, "o");
    dot(16, 11 + bob, "o"); dot(17, 11 + bob, "h"); dot(18, 12 + bob, "w");
    dot(16, 12 + bob, "w"); dot(17, 12 + bob, "o"); dot(18, 13 + bob, "r");
    dot(16, 13 + bob, "r"); dot(17, 13 + bob, "s");
    dot(15, 11 + bob, "e"); dot(16, 11 + bob, "k");

    return canvas;
  };
})();
return lionfish_8bit;
}
]);
