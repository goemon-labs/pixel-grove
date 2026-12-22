window.pixelBatch("3831-8bit",[
function(){
const aye_aye_8bit = (() => {
  // アイアイ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#120e16",
    d: "#282022",
    m: "#423634",
    b: "#62504a",
    h: "#907a70",
    l: "#c2aea2",
    a: "#e0942a",
    y: "#ffce44",
    w: "#fffcf0",
    p: "#9c706c"
  };

  const head = [
    ".mh..hm.",
    "mpm..mpm",
    "mbbhhbbm",
    "mbhyyhbm",
    ".mhlplm."
  ];
  const body = [
    "..mbbhm.",
    ".mbhhbm.",
    ".mbbbbm.",
    "dmmbbm..",
    ".ddmm..."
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

    const tap = Math.sin(ph * 3) > 0.35 ? 1 : 0;
    const ear = Math.sin(ph) > 0.45 ? -1 : 0;
    const sw = Math.sin(ph) > 0.35 ? -1 : 0;

    // ふさふさの大きな尾（左へ弧を描き立ち上がる）
    dot(8, 16, "m"); dot(7, 15, "b"); dot(6, 14, "h"); dot(5, 13, "b");
    dot(5, 12, "m"); dot(4 + sw, 11, "b"); dot(4 + sw, 10, "h"); dot(4 + sw, 9, "b");
    dot(5 + sw, 8, "m"); dot(6 + sw, 8, "b"); dot(6 + sw, 9, "h"); dot(6 + sw, 10, "b");
    dot(6, 11, "m"); dot(6, 12, "b"); dot(7, 13, "m"); dot(7, 14, "d");
    dot(4, 12, "d"); dot(4, 13, "d"); dot(5, 14, "d");

    paint(body, 7, 12);
    // 脚
    dot(9, 17, "d"); dot(10, 17, "m"); dot(11, 17, "l");
    dot(13, 17, "d"); dot(14, 17, "m"); dot(15, 17, "l");

    // 前脚と細長く伸びた特徴的な中指（とんとん軽く動く）
    dot(14, 14, "b"); dot(15, 14, "h"); dot(16, 14, "m");
    dot(17, 14, "l"); dot(18, 14 + tap, "l"); dot(19, 14 + tap, "h"); dot(20, 15 + tap, "l");

    // 大きな丸い耳・輝く琥珀色の目
    paint(head, 10, 7);
    if (ear) { dot(11, 6, "m"); dot(16, 6, "m"); }
    dot(13, 10, "a"); dot(14, 10, "y"); dot(14, 9, "w"); dot(13, 10, "k");
    dot(15, 10, "a"); dot(16, 10, "y");
    dot(17, 11, "p");
    dot(13, 10, "y"); dot(14, 10, "k");

    return canvas;
  };
})();
return aye_aye_8bit;
},
function(){
const tarsier_8bit = (() => {
  // メガネザル 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1a141a",
    d: "#4c3e36",
    m: "#725e50",
    b: "#9a8270",
    h: "#c2aa94",
    l: "#e8d6c0",
    a: "#a8621c",
    y: "#ea9e26",
    g: "#ffd652",
    w: "#ffffff",
    p: "#ba8880"
  };

  const base = [
    ".bp.....pb.",
    ".mbbhhhbbm.",
    "mbbhhllhbbm",
    "mhygghygghm",
    "mbgkggkgghm",
    "mhaagpaaghm",
    ".mmbhllhbm.",
    "..mbbllbbm.",
    "..mbbllbbm.",
    "...mm..mm.."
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

    const blink = (t === 11 || t === 12 || t === 13);
    const bob = Math.sin(ph) > 0.35 ? -1 : 0;
    const ear = Math.sin(ph * 2) > 0.45 ? 1 : 0;

    dot(13, 15, "m"); dot(14, 15, "b"); dot(15, 14, "b");
    paint(base, 4, 4 + bob);
    dot(6, 14 + bob, "l"); dot(7, 14 + bob, "h"); dot(8, 14 + bob, "l");
    dot(11, 14 + bob, "l"); dot(12, 14 + bob, "h"); dot(13, 14 + bob, "l");
    if (ear) { dot(5, 3 + bob, "b"); dot(13, 3 + bob, "b"); }
    if (blink) {
      for (let x = 6; x <= 8; x++) { dot(x, 7 + bob, "b"); dot(x, 8 + bob, "d"); dot(x, 9 + bob, "b"); }
      for (let x = 10; x <= 12; x++) { dot(x, 7 + bob, "b"); dot(x, 8 + bob, "d"); dot(x, 9 + bob, "b"); }
    } else {
      dot(6, 7 + bob, "w"); dot(7, 7 + bob, "g"); dot(8, 7 + bob, "y");
      dot(6, 8 + bob, "g"); dot(7, 8 + bob, "k"); dot(8, 8 + bob, "g");
      dot(6, 9 + bob, "a"); dot(7, 9 + bob, "y"); dot(8, 9 + bob, "a");
      dot(10, 7 + bob, "w"); dot(11, 7 + bob, "g"); dot(12, 7 + bob, "y");
      dot(10, 8 + bob, "g"); dot(11, 8 + bob, "k"); dot(12, 8 + bob, "g");
      dot(10, 9 + bob, "a"); dot(11, 9 + bob, "y"); dot(12, 9 + bob, "a");
    }
    dot(9, 9 + bob, "p");

    return canvas;
  };
})();
return tarsier_8bit;
},
function(){
const honey_badger_8bit = (() => {
  // ラーテル 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#0e0e14",
    d: "#1c1e26",
    m: "#303440",
    b: "#4c5262",
    s: "#a8aeb9",
    w: "#dadee6",
    z: "#fafcff",
    c: "#c2bcae"
  };

  const body = [
    "...sswwwwzzww..",
    "..swwzzzzzzzzw.",
    ".swsswwsssswwss",
    ".dbmmmmmmmmbmd.",
    "ddmmmmmmmmmmd..",
    ".ddmm.....mm..."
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

    const step = Math.round(Math.sin(ph));
    const bob = Math.sin(ph * 2) > 0.35 ? -1 : 0;

    // 短い尾（左）
    dot(3, 11 + bob, "w"); dot(4, 11 + bob, "s"); dot(3, 12 + bob, "d"); dot(4, 12 + bob, "m");

    // 頭から背中まで真っ白・腹は漆黒
    paint(body, 4, 10 + bob);

    // 漆黒の顔（白マントとクッキリ）
    dot(17, 10 + bob, "z"); dot(18, 10 + bob, "w");
    dot(18, 11 + bob, "s"); dot(19, 11 + bob, "d");
    dot(17, 12 + bob, "m"); dot(18, 12 + bob, "d"); dot(19, 12 + bob, "d"); dot(20, 12 + bob, "k");
    dot(17, 13 + bob, "d"); dot(18, 13 + bob, "d"); dot(19, 13 + bob, "k"); dot(20, 13 + bob, "d");
    dot(18, 12 + bob, "z"); // 目 glint
    dot(16, 11 + bob, "d");

    // 力強い前後の脚（交互に踏み出す）と白い掘り爪
    dot(6 + step, 15, "d"); dot(7 + step, 15, "m"); dot(7 + step, 16, "d"); dot(8 + step, 16, "c");
    dot(8 - step, 15, "k"); dot(8 - step, 16, "d");
    dot(13 - step, 15, "m"); dot(14 - step, 15, "d"); dot(14 - step, 16, "d"); dot(15 - step, 16, "c");
    dot(16 + step, 15, "k"); dot(16 + step, 16, "d"); dot(17 + step, 16, "c");

    return canvas;
  };
})();
return honey_badger_8bit;
},
function(){
const komodo_dragon_8bit = (() => {
  // コモドドラゴン 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#161218",
    d: "#342e2a",
    m: "#524a42",
    b: "#766c5e",
    h: "#9c9280",
    l: "#c2b8a2",
    y: "#f8d02a",
    g: "#ffee7e",
    c: "#e8e0ca"
  };

  const body = [
    "...mmbbhhhlb..",
    "..mbbbhhhllbb.",
    ".dbbhhhbbbhhbm",
    ".ddmmbbmmbbmm."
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

    const walk = Math.round(Math.sin(ph));
    const tw = Math.round(Math.sin(ph - 0.9) * 0.8);
    const tongue = Math.sin(ph * 2) > 0.3 ? 1 : 0;

    // 重く揺れる長い尾
    dot(2, 13 + tw, "m"); dot(3, 13 + tw, "b"); dot(4, 12 + Math.round(tw * 0.5), "b");
    dot(4, 13 + Math.round(tw * 0.5), "m"); dot(5, 12, "b"); dot(5, 13, "m");

    paint(body, 5, 10);
    // 重厚な頭部
    dot(18, 11, "b"); dot(19, 11, "h"); dot(20, 12, "m");
    dot(18, 12, "b"); dot(19, 12, "b"); dot(18, 13, "d"); dot(19, 13, "m");
    dot(17, 11, "k");

    // 四肢（這い歩き）
    dot(7 + walk, 14, "b"); dot(7 + walk, 15, "m"); dot(8 + walk, 15, "c");
    dot(9 - walk, 14, "d"); dot(9 - walk, 15, "m");
    dot(14 - walk, 14, "b"); dot(14 - walk, 15, "m"); dot(15 - walk, 15, "c");
    dot(16 + walk, 14, "d"); dot(16 + walk, 15, "m");

    // 長い黄色の二股舌（チロチロ出し入れ）
    if (tongue) {
      dot(20, 13, "y"); dot(21, 13, "g");
      dot(22, 12, "y"); dot(22, 14, "y");
    }

    return canvas;
  };
})();
return komodo_dragon_8bit;
},
function(){
const frilled_lizard_8bit = (() => {
  // エリマキトカゲ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1c1018",
    d: "#622c1c",
    m: "#924428",
    b: "#bc6038",
    h: "#e08652",
    c: "#f4c692",
    z: "#9c241c",
    r: "#d64820",
    o: "#f88a2c",
    y: "#ffce4e",
    q: "#b0303e",
    w: "#fffae8"
  };

  const frillWide = [
    "...rozyozor...",
    ".royzoroyzor..",
    "royoybhhoyoyr.",
    "zoyobhkhbozoz.",
    "royobhchboyor.",
    ".royzoroyzor..",
    "..rozy..yzor.."
  ];
  const frillTight = [
    "...zroyorz...",
    "..royzoyzor..",
    ".rooybhhoyor.",
    ".zoybhkhbozo.",
    ".roybhchboyr.",
    "..rozroyzor..",
    "...zro..orz.."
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

    const wide = Math.sin(ph) >= 0;
    const open = Math.sin(ph - 0.3) > 0.35;

    // 尻尾（左へ曲がり接続）
    dot(8, 12, "m"); dot(7, 12, "b"); dot(6, 13, "b"); dot(5, 14, "m");
    dot(4, 14, "b"); dot(3, 14, "b"); dot(2, 13, "h"); dot(2, 12, "m");

    // 体と二足立ち脚
    dot(8, 10, "b"); dot(9, 10, "c"); dot(10, 10, "b");
    dot(8, 11, "m"); dot(9, 11, "c"); dot(10, 11, "b");
    dot(8, 12, "m"); dot(9, 12, "c"); dot(10, 12, "b");
    dot(7, 13, "b"); dot(6, 14, "m"); dot(6, 15, "d"); dot(5, 15, "b");
    dot(11, 13, "b"); dot(12, 14, "m"); dot(12, 15, "d"); dot(13, 15, "b");
    dot(7, 11, "h"); dot(6, 12, "m");
    dot(11, 11, "h"); dot(12, 12, "m");

    // 大きなひだ襟
    paint(wide ? frillWide : frillTight, 3, 3);
    dot(8, 5, "h"); dot(9, 5, "b"); dot(10, 5, "h");
    dot(8, 6, "k"); dot(9, 6, "h"); dot(10, 6, "k");
    dot(8, 7, "c"); dot(9, 7, open ? "q" : "c"); dot(10, 7, "c");
    if (open) dot(9, 6, "w");

    return canvas;
  };
})();
return frilled_lizard_8bit;
},
function(){
const green_iguana_8bit = (() => {
  // イグアナ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#14161c",
    d: "#184e30",
    m: "#227e44",
    g: "#34b256",
    h: "#66de6c",
    l: "#b0f898",
    c: "#c6e2b0",
    w: "#e8f2c6",
    s: "#223430",
    e: "#f8ce44"
  };

  const body = [
    "...g.g.g.g.g...",
    "..mggghhhhlgg..",
    ".mgghhhllhhgg..",
    ".dmmggcggccmm.."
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

    const walk = Math.round(Math.sin(ph));
    const wave = Math.round(Math.sin(ph - 0.8) * 0.9);
    const dew = Math.max(0, Math.sin(ph)) > 0.3 ? 1 : 0;

    // 縞模様の長い尾（波打つ）
    dot(2, 13 + wave, "s"); dot(3, 13 + wave, "g"); dot(4, 12 + Math.round(wave * 0.5), "s");
    dot(4, 13 + Math.round(wave * 0.5), "m"); dot(5, 12, "g"); dot(5, 13, "s");

    paint(body, 5, 9);
    // 頭と金目と丸い頬うろこ
    dot(18, 9, "l"); dot(17, 10, "h"); dot(18, 10, "g"); dot(19, 10, "h"); dot(20, 10, "g");
    dot(17, 11, "g"); dot(18, 11, "e"); dot(19, 11, "k"); dot(20, 11, "m");
    dot(17, 12, "c"); dot(18, 12, "w"); dot(19, 12, "c");
    // 垂れたのど袋（ふくらむ）
    dot(17, 13, "c"); dot(18, 13, "w");
    if (dew) { dot(17, 14, "c"); dot(18, 14, "c"); }

    // 歩く四肢
    dot(7 + walk, 13, "g"); dot(7 + walk, 14, "m"); dot(8 + walk, 15, "d");
    dot(9 - walk, 13, "d"); dot(9 - walk, 14, "m");
    dot(14 - walk, 13, "g"); dot(14 - walk, 14, "m"); dot(15 - walk, 15, "d");
    dot(16 + walk, 13, "d"); dot(16 + walk, 14, "m");

    return canvas;
  };
})();
return green_iguana_8bit;
},
function(){
const jerboa_8bit = (() => {
  // トビネズミ 12fps・20コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1e141a",
    d: "#8a623a",
    m: "#b88a56",
    b: "#e0b274",
    h: "#f8d498",
    w: "#fcf6e8",
    p: "#d89892"
  };

  const body = [
    "..bhhb..",
    ".bhhhlb.",
    ".bhwwlb.",
    "mbbwwbm.",
    ".ddmm..."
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
    const t = ((frame % 20) + 20) % 20;
    const ph = (t / 20) * Math.PI * 2;

    const lift = Math.round((0.5 - 0.5 * Math.cos(ph)) * 2.5);
    const y0 = 9 - lift;

    dot(7, y0 + 3, "m"); dot(6, y0 + 4, "b"); dot(5, y0 + 4, "b");
    dot(4, y0 + 3, "m"); dot(3, y0 + 2, "k"); dot(2, y0 + 2, "k"); dot(2, y0 + 1, "w");

    paint(body, 7, y0);
    dot(10, y0 - 1, "b"); dot(10, y0 - 2, "p"); dot(10, y0 - 3, "b");
    dot(12, y0 - 1, "h"); dot(12, y0 - 2, "p"); dot(12, y0 - 3, "h");
    dot(12, y0 + 1, "k"); dot(13, y0 + 1, "w"); dot(14, y0 + 2, "p");
    dot(13, y0 + 3, "h"); dot(14, y0 + 3, "w");
    if (lift >= 2) {
      dot(9, y0 + 5, "m"); dot(8, y0 + 6, "b"); dot(8, y0 + 7, "m"); dot(9, y0 + 8, "w"); dot(10, y0 + 8, "w");
    } else {
      dot(9, y0 + 5, "m"); dot(9, y0 + 6, "b"); dot(10, y0 + 6, "m"); dot(11, y0 + 7, "w"); dot(12, y0 + 7, "w");
    }

    return canvas;
  };
})();
return jerboa_8bit;
},
function(){
const tasmanian_devil_8bit = (() => {
  // タスマニアデビル 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#0e0c12",
    d: "#1c1c24",
    m: "#343642",
    b: "#525666",
    s: "#d6dae2",
    w: "#fcfefF",
    z: "#b03a42",
    r: "#e45c62",
    p: "#fc9898"
  };

  const body = [
    "...dmmbbmmbbm..",
    "..dmmbbbbbbbmd.",
    ".ddmmbmmwwmmd..",
    ".ddmm...wwmm..."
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

    const bark = Math.sin(ph) > 0.25 ? 1 : 0;
    const ear = (t >= 10 && t <= 14) ? -1 : 0;
    const tw = Math.sin(ph) > 0.35 ? -1 : 0;

    dot(2, 13 + tw, "d"); dot(3, 13, "m"); dot(4, 12, "m");
    paint(body, 4, 11);
    dot(13, 13, "w"); dot(14, 13, "w"); dot(14, 14, "s"); dot(15, 13, "w");

    // 頭部・赤い丸耳・吠える口
    dot(16, 10, "m"); dot(17, 10, "b"); dot(18, 10, "m");
    dot(16, 11, "b"); dot(17, 11, "w"); dot(18, 11, "m"); dot(19, 11, "d"); dot(20, 11, "k");
    dot(17, 12, "d"); dot(18, 12, "m"); dot(19, 12, "d");
    dot(15, 9 + ear, "r"); dot(16, 9 + ear, "p"); dot(15, 10 + ear, "z");
    dot(17, 9 + ear, "r");
    if (bark) {
      dot(18, 12, "z"); dot(19, 12, "z"); dot(20, 12, "w");
      dot(18, 13, "w"); dot(19, 13, "d"); dot(20, 13, "d");
    } else {
      dot(19, 12, "w"); dot(18, 13, "d");
    }
    dot(6, 15, "d"); dot(6, 16, "m"); dot(7, 16, "d");
    dot(9, 15, "d"); dot(9, 16, "k");
    dot(13, 15, "d"); dot(13, 16, "m"); dot(14, 16, "d");
    dot(16, 15, "d"); dot(16, 16, "k");

    return canvas;
  };
})();
return tasmanian_devil_8bit;
},
function(){
const secretary_bird_8bit = (() => {
  // ヘビクイワシ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#16121c",
    d: "#20222c",
    m: "#3e4250",
    s: "#8f9eb2",
    g: "#c8d4e2",
    w: "#f8faff",
    r: "#ea5c2c",
    o: "#fc9448",
    l: "#dab292",
    t: "#a48066",
    b: "#c2baa4"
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

    const stomp = Math.max(0, Math.sin(ph - 0.3)) > 0.35 ? 1 : 0;
    const sw = Math.sin(ph) > 0.3 ? -1 : 0;

    dot(7, 11, "g"); dot(6, 12, "s"); dot(5, 13, "d"); dot(4, 14, "d");
    dot(7, 12, "s"); dot(6, 13, "g"); dot(5, 14, "m");

    dot(8, 10, "s"); dot(9, 9, "g"); dot(10, 9, "w"); dot(11, 9, "s");
    dot(8, 11, "s"); dot(9, 10, "w"); dot(10, 10, "w"); dot(11, 10, "w"); dot(12, 10, "s");
    dot(9, 11, "s"); dot(10, 11, "g"); dot(11, 11, "s"); dot(12, 11, "d");
    dot(10, 12, "d"); dot(11, 12, "d"); dot(12, 12, "m");
    dot(10, 13, "d"); dot(12, 13, "d");
    dot(7, 10, "d");

    dot(11, 8, "s"); dot(12, 8, "w");
    dot(12, 7, "s"); dot(13, 7, "w"); dot(12, 6, "s"); dot(13, 6, "w");
    dot(13, 5, "s"); dot(14, 5, "g"); dot(14, 6, "k"); dot(15, 6, "r"); dot(16, 6, "b"); dot(16, 7, "b");
    dot(15, 5, "o");

    dot(11, 5, "d"); dot(10, 4 + sw, "m"); dot(9, 4 + sw, "d");
    dot(11, 6, "m"); dot(10, 6 + sw, "d"); dot(9, 7 + sw, "d");
    dot(12, 4, "d"); dot(11, 3 + sw, "d");

    dot(10, 14, "t"); dot(10, 15, "l"); dot(10, 16, "t"); dot(10, 17, "l"); dot(10, 18, "l"); dot(11, 18, "t");
    if (stomp) {
      dot(12, 14, "t"); dot(13, 14, "l"); dot(14, 15, "l"); dot(14, 16, "t");
    } else {
      dot(12, 14, "t"); dot(12, 15, "l"); dot(12, 16, "t"); dot(12, 17, "l"); dot(12, 18, "l"); dot(13, 18, "t");
    }

    return canvas;
  };
})();
return secretary_bird_8bit;
},
function(){
const hoopoe_8bit = (() => {
  // ヤツガシラ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1c121a",
    d: "#a45638",
    p: "#d48056",
    h: "#f4ae7e",
    l: "#ffd6b0",
    c: "#f27a30",
    w: "#f8f6f0",
    z: "#28242e",
    b: "#66564e"
  };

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

    const open = Math.sin(ph) > 0 ? 1 : 0;
    const bob = Math.sin(ph * 2) > 0.35 ? -1 : 0;

    dot(9, 15, "b"); dot(9, 16, "b"); dot(10, 16, "b");
    dot(11, 15, "b"); dot(11, 16, "b"); dot(12, 16, "b");

    dot(3, 13 + bob, "z"); dot(4, 12 + bob, "w"); dot(5, 11 + bob, "z"); dot(6, 11 + bob, "w");
    dot(4, 13 + bob, "z"); dot(5, 12 + bob, "w"); dot(6, 12 + bob, "z");

    dot(7, 10 + bob, "p"); dot(8, 9 + bob, "h"); dot(9, 9 + bob, "h"); dot(10, 9 + bob, "p");
    dot(7, 11 + bob, "d"); dot(8, 10 + bob, "l"); dot(9, 10 + bob, "h"); dot(10, 10 + bob, "h"); dot(11, 10 + bob, "h");
    dot(8, 11 + bob, "z"); dot(9, 11 + bob, "w"); dot(10, 11 + bob, "z"); dot(11, 11 + bob, "w");
    dot(8, 12 + bob, "w"); dot(9, 12 + bob, "z"); dot(10, 12 + bob, "w"); dot(11, 12 + bob, "p");
    dot(8, 13 + bob, "p"); dot(9, 13 + bob, "p"); dot(10, 13 + bob, "h"); dot(11, 13 + bob, "d");
    dot(9, 14 + bob, "d"); dot(10, 14 + bob, "p");

    dot(11, 9 + bob, "h"); dot(12, 9 + bob, "p");
    dot(11, 8 + bob, "h"); dot(12, 8 + bob, "h"); dot(13, 8 + bob, "p");
    dot(12, 7 + bob, "l"); dot(13, 7 + bob, "k");
    dot(14, 8 + bob, "b"); dot(15, 8 + bob, "b"); dot(16, 8 + bob, "b"); dot(17, 9 + bob, "b"); dot(18, 9 + bob, "b");

    if (open) {
      dot(12, 6 + bob, "c"); dot(12, 5 + bob, "c"); dot(12, 4 + bob, "k");
      dot(11, 6 + bob, "c"); dot(10, 5 + bob, "c"); dot(9, 4 + bob, "k");
      dot(13, 6 + bob, "c"); dot(14, 5 + bob, "c"); dot(14, 4 + bob, "k");
      dot(10, 6 + bob, "c"); dot(9, 6 + bob, "k");
    } else {
      dot(11, 6 + bob, "c"); dot(10, 6 + bob, "c"); dot(9, 6 + bob, "c"); dot(8, 6 + bob, "k");
      dot(12, 6 + bob, "c"); dot(11, 5 + bob, "k");
    }

    return canvas;
  };
})();
return hoopoe_8bit;
}
]);
