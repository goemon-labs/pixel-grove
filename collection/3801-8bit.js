window.pixelBatch("3801-8bit",[
function(){
const spinosaurus_8bit = (() => {
  // スピノサウルス 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1c121e",
    d: "#3a4c30",
    g: "#52663e",
    h: "#74864e",
    l: "#98a666",
    b: "#ac926a",
    c: "#d6be90",
    z: "#682a18",
    r: "#a43e18",
    o: "#e06220",
    a: "#fc9836",
    y: "#ffce6c",
    e: "#fac638",
    w: "#f4f0e0",
    m: "#b23a42"
  };

  const sail = [
    "...roao...",
    "..royayo..",
    ".royayao..",
    ".royayoro.",
    "zroayoyorz"
  ];
  const body = [
    "..dgggggg...",
    ".dggghhhgg..",
    "ddgghhhggc..",
    "dgggggccc...",
    ".ddgggccd...",
    "..dg..ggd...",
    "..dd...dd...",
    "..ww...ww..."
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

    const bob = Math.round(Math.sin(ph * 2) * 0.45);
    const tailW = Math.sin(ph) * 1.1;
    const jawOpen = Math.max(0, Math.sin(ph - 0.6)) > 0.4 ? 1 : 0;

    // 尻尾（途切れず滑らかに揺れる）
    const t1 = Math.round(tailW * 0.4);
    const t2 = Math.round(tailW * 0.8);
    const t3 = Math.round(tailW);
    dot(6, 13 + bob, "g"); dot(6, 14 + bob, "d");
    dot(5, 13 + bob + t1, "g"); dot(5, 14 + bob + t1, "d");
    dot(4, 13 + bob + t1, "g"); dot(4, 14 + bob + t1, "d");
    dot(3, 13 + bob + t2, "g"); dot(3, 14 + bob + t2, "d");
    dot(2, 13 + bob + t3, "d");

    // 背中の大きな帆
    paint(sail, 5, 5 + bob);
    // 胴体と脚
    paint(body, 6, 10 + bob);
    // 前脚
    dot(14, 14 + bob, "g"); dot(15, 14 + bob, "w");
    // 首
    dot(13, 9 + bob, "g"); dot(14, 9 + bob, "h"); dot(15, 9 + bob, "g");
    dot(13, 10 + bob, "g"); dot(14, 10 + bob, "c");
    // 細長いワニ顔（上あご・目1つ・歯）
    dot(15, 8 + bob, "h"); dot(16, 8 + bob, "l"); dot(17, 8 + bob, "h");
    dot(15, 9 + bob, "g"); dot(16, 9 + bob, "e"); dot(17, 9 + bob, "k");
    dot(18, 9 + bob, "h"); dot(19, 9 + bob, "g"); dot(20, 9 + bob, "h"); dot(21, 9 + bob, "g");
    dot(16, 10 + bob, "g"); dot(17, 10 + bob, "g"); dot(18, 10 + bob, "g");
    dot(19, 10 + bob, "g"); dot(20, 10 + bob, "g"); dot(21, 10 + bob, "d");
    // 歯
    dot(17, 11 + bob, "w"); dot(19, 11 + bob, "w"); dot(21, 11 + bob, "w");
    if (jawOpen) {
      dot(16, 11 + bob, "m"); dot(18, 11 + bob, "m"); dot(20, 11 + bob, "m");
      dot(15, 12 + bob, "c"); dot(16, 12 + bob, "c"); dot(17, 12 + bob, "b");
      dot(18, 12 + bob, "b"); dot(19, 12 + bob, "c"); dot(20, 12 + bob, "b");
    } else {
      dot(16, 11 + bob, "c"); dot(18, 11 + bob, "b"); dot(20, 11 + bob, "c");
    }

    return canvas;
  };
})();
return spinosaurus_8bit;
},
function(){
const parasaurolophus_8bit = (() => {
  // パラサウロロフス 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1c1420",
    d: "#344420",
    o: "#4e662e",
    g: "#76943e",
    h: "#9eba56",
    l: "#c6da80",
    b: "#908056",
    c: "#cec08a",
    w: "#eee4ba",
    r: "#882e20",
    s: "#ba482a",
    a: "#e0723e",
    y: "#f8a86a",
    t: "#e4c680",
    f: "#42382c"
  };

  const head = [
    ".rra.......",
    "..rsaa.....",
    "...rsay....",
    "....rshhl..",
    ".....ggktt.",
    ".....ggttt.",
    "......gct.."
  ];
  const body = [
    "....gghl..",
    "...ggghhg.",
    "..ggghhhg.",
    ".ogghhhcc.",
    ".oggggccw.",
    ".oogggcc..",
    "..og.ggc..",
    "..oo..oo..",
    "..oo..oo..",
    "..ff..ff.."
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

    const headBob = Math.round(Math.sin(ph) * 0.9);
    const tailSway = Math.sin(ph - 1.1) * 1.0;
    const t1 = Math.round(tailSway * 0.45);
    const t2 = Math.round(tailSway * 0.85);

    dot(6, 13, "h"); dot(6, 14, "g"); dot(6, 15, "o");
    dot(5, 13 + t1, "g"); dot(5, 14 + t1, "g"); dot(5, 15 + t1, "o");
    dot(4, 14 + t1, "g"); dot(4, 15 + t1, "o");
    dot(3, 14 + t2, "g"); dot(3, 15 + t2, "o");
    dot(2, 14 + t2, "o");

    paint(body, 6, 10);
    dot(15, 14, "g"); dot(16, 14, "o");
    const nb = Math.round(headBob * 0.5);
    dot(13, 9 + nb, "g"); dot(14, 9 + nb, "h");
    dot(13, 10 + nb, "g"); dot(14, 10 + nb, "c");
    paint(head, 9, 3 + headBob);
    dot(16, 7 + headBob, "k");

    return canvas;
  };
})();
return parasaurolophus_8bit;
},
function(){
const mosasaurus_8bit = (() => {
  // モササウルス 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#121626",
    d: "#1c2c48",
    m: "#2e486c",
    b: "#466a94",
    h: "#6e96c0",
    l: "#a4c8e8",
    s: "#a8bace",
    c: "#d8e4f0",
    w: "#f8fcff",
    r: "#982e3e",
    e: "#f4c044"
  };

  const body = [
    "....mmbbhhl..",
    "..mmbbbhhllbb",
    ".mbbbbhhhllhb",
    ".dbbcccccccbb",
    "..ddmmsssss.."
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

    const bob = Math.round(Math.sin(ph) * 0.8);
    const w1 = Math.round(Math.sin(ph) * 0.8);
    const w2 = Math.round(Math.sin(ph - 1.1) * 1.2);
    const jaw = Math.max(0, Math.sin(ph - 0.5)) > 0.45 ? 1 : 0;

    // 滑らかにうねる尾と尾びれ
    dot(6, 11 + bob, "h"); dot(6, 12 + bob, "b");
    dot(5, 11 + bob + w1, "b"); dot(5, 12 + bob + w1, "m");
    dot(4, 10 + bob + w1, "b"); dot(4, 11 + bob + w1, "b"); dot(4, 12 + bob + w1, "d");
    dot(3, 9 + bob + w2, "b"); dot(3, 10 + bob + w2, "m"); dot(3, 11 + bob + w2, "m");
    dot(2, 8 + bob + w2, "b"); dot(2, 9 + bob + w2, "m");
    dot(2, 12 + bob + w2, "d"); dot(3, 12 + bob + w2, "m");

    paint(body, 6, 9 + bob);
    // 背中ビレ
    dot(12, 8 + bob, "m"); dot(13, 8 + bob, "b"); dot(14, 8 + bob, "b");
    // 頭部・目・長い口
    dot(18, 10 + bob, "h"); dot(19, 10 + bob, "l"); dot(20, 10 + bob, "b");
    dot(19, 11 + bob, "b"); dot(20, 11 + bob, "b"); dot(21, 11 + bob, "m");
    dot(17, 10 + bob, "e"); dot(17, 11 + bob, "k");
    dot(18, 12 + bob, "w"); dot(20, 12 + bob, "w");
    if (jaw) {
      dot(17, 13 + bob, "r"); dot(18, 13 + bob, "r"); dot(19, 13 + bob, "r");
      dot(16, 14 + bob, "c"); dot(17, 14 + bob, "c"); dot(18, 14 + bob, "w"); dot(19, 14 + bob, "c"); dot(20, 14 + bob, "s");
    } else {
      dot(17, 13 + bob, "c"); dot(18, 13 + bob, "c"); dot(19, 13 + bob, "s"); dot(20, 13 + bob, "c");
    }
    // 後ろひれ（大・小）
    dot(8, 14 + bob, "m"); dot(9, 14 + bob, "b"); dot(7, 15 + bob, "d"); dot(8, 15 + bob, "m");
    // 前ひれ（大きく力強い）
    dot(13, 13 + bob, "b"); dot(14, 13 + bob, "h");
    dot(12, 14 + bob, "b"); dot(13, 14 + bob, "h"); dot(14, 14 + bob, "m");
    dot(11, 15 + bob, "m"); dot(12, 15 + bob, "m"); dot(13, 15 + bob, "d");
    dot(10, 16 + bob, "d"); dot(11, 16 + bob, "d");

    return canvas;
  };
})();
return mosasaurus_8bit;
},
function(){
const archaeopteryx_8bit = (() => {
  // シソチョウ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#282024",
    d: "#4c1e16",
    r: "#80301e",
    o: "#ba4e28",
    h: "#e4763e",
    l: "#f8ae68",
    s: "#9c8a70",
    c: "#dacaaa",
    w: "#faf0da",
    t: "#30483e",
    g: "#4e705c",
    m: "#7ea286",
    y: "#facc42",
    z: "#dcb672"
  };

  const farWingUp = [
    ".kkz...",
    "kwrhh..",
    ".wrohh.",
    "..rohh.",
    "...oo.."
  ];
  const farWingDn = [
    "..oo...",
    ".rohh..",
    "kwrhh..",
    ".kkz..."
  ];
  const nearWingDn = [
    "..ooh..",
    ".orhhz.",
    ".wrokk.",
    "wwrdk..",
    ".cs...."
  ];
  const nearWingUp = [
    ".cwo...",
    "wworhh.",
    "kwrohz.",
    ".kk...."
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

    const lift = -Math.round(Math.sin(ph) * 0.9);
    const flap = Math.sin(ph);
    const tw = Math.round(Math.sin(ph - 0.9) * 0.9);

    // 長い羽毛の尾（左下へ広がる）
    dot(9, 13 + lift, "r"); dot(8, 13 + lift, "o"); dot(8, 14 + lift, "c");
    dot(7, 14 + lift, "o"); dot(7, 15 + lift, "w"); dot(6, 15 + lift + Math.round(tw * 0.4), "h");
    dot(6, 16 + lift + Math.round(tw * 0.4), "c"); dot(5, 16 + lift + Math.round(tw * 0.7), "o");
    dot(5, 17 + lift + Math.round(tw * 0.7), "w"); dot(4, 17 + lift + tw, "h");
    dot(4, 18 + lift + tw, "c"); dot(3, 18 + lift + tw, "r"); dot(3, 19 + lift + tw, "w");
    dot(2, 19 + lift + tw, "c");

    // 奥の翼（胴体と接続）
    if (flap >= 0) paint(farWingUp, 6, 4 + lift);
    else paint(farWingDn, 6, 7 + lift);

    // 胴体（右斜め向き）
    dot(9, 10 + lift, "g"); dot(10, 10 + lift, "m"); dot(11, 10 + lift, "h"); dot(12, 10 + lift, "o");
    dot(9, 11 + lift, "g"); dot(10, 11 + lift, "o"); dot(11, 11 + lift, "h"); dot(12, 11 + lift, "c");
    dot(9, 12 + lift, "t"); dot(10, 12 + lift, "c"); dot(11, 12 + lift, "w"); dot(12, 12 + lift, "c");
    dot(13, 10 + lift, "o"); dot(13, 11 + lift, "c");
    // 脚
    dot(10, 13 + lift, "z"); dot(10, 14 + lift, "z");
    dot(12, 13 + lift, "z"); dot(13, 14 + lift, "z");

    // 手前の翼（胴体にしっかり付く）
    if (flap >= 0) paint(nearWingDn, 11, 10 + lift);
    else paint(nearWingUp, 11, 7 + lift);

    // 首・頭・くちばし（右上）
    dot(13, 9 + lift, "g"); dot(14, 9 + lift, "m");
    dot(14, 8 + lift, "g"); dot(15, 8 + lift, "m");
    dot(15, 7 + lift, "g"); dot(16, 7 + lift, "m"); dot(17, 7 + lift, "g");
    dot(16, 8 + lift, "c"); dot(17, 8 + lift, "k"); dot(18, 8 + lift, "y"); dot(19, 8 + lift, "z");
    dot(17, 7 + lift, "m"); dot(18, 7 + lift, "y");
    dot(16, 7 + lift, "k");

    return canvas;
  };
})();
return archaeopteryx_8bit;
},
function(){
const trilobite_8bit = (() => {
  // 三葉虫 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1c121a",
    d: "#3a1e16",
    s: "#603420",
    b: "#8a4e2c",
    h: "#b6723e",
    l: "#e0a460",
    g: "#fcdca2",
    a: "#a46c48",
    f: "#744a36",
    e: "#281c1c"
  };

  const shell = [
    "...ssbbhhbbss...",
    "..sbblhllhbbs...",
    ".sbhbhlgglhhbs..",
    "sbbsbhbggbhbsbs.",
    "dbbsdbsggbsdbss.",
    "dsssdbshhsbdssbd",
    ".ssbsbbhhbbsbhs.",
    "..sbsbhllhbsbs..",
    "...ssbbhhbbss..."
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

    const sw1 = Math.sin(ph) > 0.3 ? -1 : Math.sin(ph) < -0.3 ? 1 : 0;
    const sw2 = Math.sin(ph + 0.9) > 0.3 ? 1 : Math.sin(ph + 0.9) < -0.3 ? -1 : 0;

    // 体の下から連続する小さな脚
    for (let i = 0; i < 4; i++) {
      const wave = Math.sin(ph * 2 - i * 1.1) > 0 ? 1 : 0;
      const lx = 5 + i * 2;
      dot(lx, 6, "f"); dot(lx, 5 - wave, "f");
      dot(lx, 14, "f"); dot(lx, 15 + wave, "f");
    }

    paint(shell, 2, 6);
    dot(16, 8, "h"); dot(16, 9, "l"); dot(16, 10, "g"); dot(16, 11, "l"); dot(16, 12, "h");
    dot(17, 9, "b"); dot(17, 10, "h"); dot(17, 11, "b");
    dot(15, 8, "e"); dot(15, 12, "e");
    dot(2, 10, "d"); dot(3, 10, "s");

    // 途切れない二本の触角
    dot(17, 8, "a"); dot(18, 8 + Math.min(0, sw1), "a"); dot(19, 7 + sw1, "l");
    dot(17, 12, "a"); dot(18, 12 + Math.max(0, sw2), "a"); dot(19, 13 + sw2, "l");

    return canvas;
  };
})();
return trilobite_8bit;
},
function(){
const anomalocaris_8bit = (() => {
  // アノマロカリス 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1c101a",
    d: "#621c14",
    r: "#9a301a",
    o: "#d64e22",
    h: "#f47e34",
    l: "#ffba62",
    g: "#ffe8b2",
    f: "#782c30",
    p: "#ba5648",
    q: "#ee9870",
    e: "#24243a",
    c: "#6086ac"
  };

  const core = [
    "...roohhhlhhoo..",
    "..rohhllggllhho.",
    "...roohhhlhhoo.."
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
    const curl = Math.round(Math.sin(ph) * 0.7);

    // 尾びれ（胴体と接続）
    dot(4, 9 + bob, "p"); dot(3, 8 + bob, "p"); dot(4, 10 + bob, "o");
    dot(3, 11 + bob, "o"); dot(2, 11 + bob, "h"); dot(4, 11 + bob, "r");
    dot(4, 12 + bob, "o"); dot(4, 13 + bob, "p"); dot(3, 14 + bob, "p");

    // 波打つ両脇のひれ（前から後ろへ波）
    for (let i = 0; i < 9; i++) {
      const x = 6 + i;
      const w = Math.sin(ph * 2 - (8 - i) * 0.75);
      const ext = 2 + Math.round((w + 1) * 0.9);
      const topC = w > 0.3 ? "q" : w > -0.3 ? "p" : "f";
      const botC = w < -0.3 ? "q" : w < 0.3 ? "p" : "f";
      for (let k = 1; k <= ext; k++) {
        dot(x, 10 - k + bob, k === ext ? "q" : topC);
        dot(x, 12 + k + bob, k === ext ? "q" : botC);
      }
    }

    paint(core, 3, 10 + bob);
    for (let x = 7; x <= 14; x += 2) {
      dot(x, 10 + bob, "r"); dot(x, 12 + bob, "r");
    }

    // 頭と突き出た複眼
    dot(16, 10 + bob, "o"); dot(17, 10 + bob, "o");
    dot(16, 11 + bob, "h"); dot(17, 11 + bob, "h");
    dot(16, 12 + bob, "o"); dot(17, 12 + bob, "o");
    dot(17, 9 + bob, "r"); dot(18, 8 + bob, "e"); dot(19, 8 + bob, "c");
    dot(17, 13 + bob, "r"); dot(18, 14 + bob, "e"); dot(19, 14 + bob, "c");

    // 二本の節ある前肢
    dot(18, 10 + bob, "h"); dot(19, 10 + bob, "l"); dot(20, 10 + bob + curl, "o"); dot(21, 11 + bob + curl, "r");
    dot(18, 12 + bob, "h"); dot(19, 12 + bob, "l"); dot(20, 12 + bob - curl, "o"); dot(21, 11 + bob - curl, "r");

    return canvas;
  };
})();
return anomalocaris_8bit;
},
function(){
const dimetrodon_8bit = (() => {
  // ディメトロドン 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1e121c",
    d: "#523824",
    m: "#7e5834",
    b: "#ac7e4a",
    h: "#d6a86a",
    l: "#f4d294",
    c: "#ceb686",
    z: "#581416",
    r: "#94221e",
    o: "#cc3e22",
    a: "#da9838",
    y: "#f8cc62",
    e: "#f4bc30",
    w: "#fcf6e2"
  };

  const sailBase = [
    "...roayor...",
    "..royayaro..",
    ".royayoyaro.",
    ".roaoayoao..",
    "zroaoaoaoarz",
    "zrroaoaoarrz"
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

    const tilt = Math.round(Math.sin(ph) * 0.8);
    const step = Math.round(Math.sin(ph));
    const bob = step !== 0 ? -1 : 0;

    // 縦縞がくっきりした大きな背中の帆
    for (let j = 0; j < sailBase.length; j++) {
      const shift = j < 3 ? tilt : Math.round(tilt * 0.4);
      const row = sailBase[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        // 縞をきれいに整える
        const ink = j === 0 ? "r" : (i % 3 === 1 ? "o" : i % 3 === 2 ? "y" : "a");
        dot(5 + i + shift, 5 + j + bob, j >= 4 && i <= 1 ? "z" : (j >= 4 && i >= 10 ? "z" : ink));
      }
    }

    // 尻尾
    dot(2, 14 + bob, "m"); dot(3, 14 + bob, "b");
    dot(4, 13 + bob, "b"); dot(4, 14 + bob, "m");
    dot(5, 13 + bob, "h"); dot(5, 14 + bob, "b");

    // 胴体
    for (let x = 6; x <= 15; x++) {
      dot(x, 11 + bob, "h");
      dot(x, 12 + bob, x >= 8 && x <= 13 ? "l" : "h");
      dot(x, 13 + bob, "b");
      dot(x, 14 + bob, "c");
    }

    // 頭部とあご
    for (let x = 16; x <= 20; x++) {
      dot(x, 11 + bob, "h"); dot(x, 12 + bob, "b");
    }
    dot(16, 10 + bob, "h"); dot(17, 10 + bob, "l"); dot(18, 10 + bob, "h");
    dot(17, 11 + bob, "k"); dot(18, 11 + bob, "e");
    dot(21, 12 + bob, "m");
    dot(17, 13 + bob, "w"); dot(19, 13 + bob, "w");
    dot(16, 13 + bob, "c"); dot(18, 13 + bob, "c"); dot(20, 13 + bob, "b");
    dot(17, 14 + bob, "c"); dot(18, 14 + bob, "c"); dot(19, 14 + bob, "b");

    // 丈夫な4本の脚（交互に踏み出す）
    dot(6 + step, 15 + bob, "b"); dot(7 + step, 15 + bob, "b"); dot(7 + step, 16, "m"); dot(7 + step, 17, "w");
    dot(9 - step, 15 + bob, "d"); dot(9 - step, 16, "m"); dot(9 - step, 17, "w");
    dot(12 - step, 15 + bob, "b"); dot(13 - step, 15 + bob, "b"); dot(13 - step, 16, "m"); dot(13 - step, 17, "w");
    dot(15 + step, 15 + bob, "d"); dot(15 + step, 16, "m"); dot(15 + step, 17, "w");

    return canvas;
  };
})();
return dimetrodon_8bit;
},
function(){
const dodo_bird_8bit = (() => {
  // ドードー 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1c1624",
    d: "#343e52",
    m: "#54627c",
    b: "#7e8ea8",
    h: "#a8b8ce",
    l: "#cedae8",
    s: "#d8dce0",
    w: "#f8f8f6",
    a: "#b0761c",
    y: "#eaae2a",
    g: "#ffde56",
    t: "#48403e",
    f: "#e4ae58",
    e: "#ba8444",
    p: "#cc987c"
  };

  const head = [
    ".bhh.",
    "bhlpb",
    "bhkp.",
    ".mbb."
  ];
  const beak = [
    "gyy..",
    "gyya.",
    "ayyat",
    "...tt"
  ];
  const body = [
    "..bhhhbb..",
    ".bbhhhhbb.",
    "sbbhllhhbm",
    "swbhhhhbbm",
    ".mmbbbbmm.",
    "..dmmmm..."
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

    const headX = Math.round(Math.sin(ph) * 0.8);
    const bob = Math.round(Math.sin(ph * 2) * 0.5);
    const flap = Math.sin(ph * 2) > 0.35 ? -1 : 0;

    dot(3, 10 + bob, "w"); dot(4, 9 + bob, "w");
    dot(3, 11 + bob, "s"); dot(4, 10 + bob, "w"); dot(4, 11 + bob, "s");

    dot(8, 16, "e"); dot(8, 17, "f"); dot(9, 17, "f");
    dot(11, 16, "e"); dot(11, 17, "f"); dot(12, 17, "f");

    paint(body, 4, 10 + bob);
    dot(7, 12 + bob + flap, "l"); dot(8, 12 + bob + flap, "h"); dot(9, 12 + bob + flap, "h");
    dot(7, 13 + bob + flap, "m"); dot(8, 13 + bob + flap, "m"); dot(9, 13 + bob + flap, "d");

    dot(11 + headX, 9 + bob, "b"); dot(12 + headX, 9 + bob, "h"); dot(13 + headX, 9 + bob, "b");
    paint(head, 10 + headX, 5 + bob);
    paint(beak, 14 + headX, 6 + bob);
    dot(12 + headX, 7 + bob, "k");

    return canvas;
  };
})();
return dodo_bird_8bit;
},
function(){
const pachycephalosaurus_8bit = (() => {
  // パキケファロサウルス 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1e121c",
    d: "#42281c",
    m: "#684028",
    b: "#925e38",
    h: "#ba804e",
    l: "#e0ae72",
    c: "#d6c29a",
    r: "#682c1e",
    s: "#98866c",
    i: "#d6c6a6",
    w: "#f4e8cc",
    g: "#fffcf0",
    e: "#f8c036"
  };

  const head = [
    ".iwwg..",
    "iwwgwi.",
    "siiwws.",
    ".bhkbb.",
    ".bhhhl.",
    "..mc..."
  ];
  const body = [
    "..rrbbh...",
    ".rbbhhlb..",
    ".bbhhllb..",
    "mbbhhccc..",
    ".mbbcc....",
    "..mb.bb...",
    "..mm..mm..",
    "..dd..dd..",
    "..gg..gg.."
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

    const lunge = Math.round(Math.max(0, Math.sin(ph)) * 1.8);
    const tailY = Math.round(Math.sin(ph) * 0.7);
    const bob = lunge > 0 ? 1 : 0;

    dot(6, 12, "b"); dot(6, 13, "m");
    dot(5, 11 + Math.round(tailY * 0.3), "r"); dot(5, 12 + Math.round(tailY * 0.3), "h"); dot(5, 13 + Math.round(tailY * 0.3), "b");
    dot(4, 12 + Math.round(tailY * 0.6), "b"); dot(4, 13 + Math.round(tailY * 0.6), "m");
    dot(3, 12 + tailY, "h"); dot(3, 13 + tailY, "m"); dot(2, 12 + tailY, "b");

    paint(body, 6, 9 + bob);
    dot(13, 13 + bob, "h"); dot(14, 13 + bob, "g");

    const hx = 14 + lunge;
    const hy = 5 + bob + (lunge > 1 ? 1 : 0);
    dot(13 + Math.round(lunge * 0.5), 9 + bob, "h");
    dot(14 + Math.round(lunge * 0.5), 9 + bob, "b");
    dot(14 + Math.round(lunge * 0.5), 10 + bob, "c");
    paint(head, hx, hy);
    dot(hx + 3, hy + 3, "k");

    return canvas;
  };
})();
return pachycephalosaurus_8bit;
},
function(){
const therizinosaurus_8bit = (() => {
  // テリジノサウルス 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1e121c",
    d: "#4e1e16",
    r: "#803020",
    o: "#b64a2a",
    h: "#e07640",
    l: "#f8ae6a",
    s: "#a49276",
    c: "#dcccac",
    w: "#faf2dc",
    u: "#7e90a6",
    p: "#a9b8ca",
    q: "#e8f0f6",
    z: "#ffffff",
    y: "#f2bc3a",
    t: "#92744e"
  };

  const head = [
    ".hhl.",
    "ohkyy",
    ".occ."
  ];
  const body = [
    "...ohhl..",
    "..oohhll.",
    ".roohhhc.",
    ".roohhhcw",
    "rroohhhcw",
    ".rroohcc.",
    "..rr.tt..",
    "..tt..tt.",
    "..tt..tt.",
    "..dd..dd."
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

    const neckX = Math.round(Math.sin(ph) * 0.8);
    const armL = Math.round(Math.max(0, Math.sin(ph)) * 1.4);
    const armR = Math.round(Math.max(0, Math.sin(ph + Math.PI)) * 1.4);

    // 尾
    dot(2, 16, "r"); dot(3, 15, "o"); dot(3, 16, "h");
    dot(4, 14, "o"); dot(4, 15, "h"); dot(5, 14, "r"); dot(5, 15, "o");

    paint(body, 4, 10);

    // 奥の前脚と鎌爪
    dot(13, 12 - armR, "o"); dot(14, 11 - armR, "q"); dot(15, 11 - armR, "z");
    dot(16, 12 - armR, "u"); dot(15, 12 - armR, "p");

    // 手前の前脚と3本の巨大な白い鎌爪（青灰の陰でクッキリ）
    dot(12, 13 - armL, "h"); dot(13, 13 - armL, "o");
    dot(14, 12 - armL, "z"); dot(15, 12 - armL, "z"); dot(16, 13 - armL, "u");
    dot(14, 13 - armL, "q"); dot(15, 13 - armL, "z"); dot(16, 14 - armL, "p"); dot(17, 14 - armL, "u");
    dot(14, 14 - armL, "p"); dot(15, 14 - armL, "q"); dot(16, 15 - armL, "u");
    dot(14, 15 - armL, "u"); dot(15, 15 - armL, "p");

    // 長い首
    dot(10, 9, "o"); dot(11, 9, "h"); dot(12, 9, "c");
    dot(10 + neckX, 8, "o"); dot(11 + neckX, 8, "h"); dot(12 + neckX, 8, "c");
    dot(11 + neckX, 7, "o"); dot(12 + neckX, 7, "h"); dot(13 + neckX, 7, "w");
    dot(12 + neckX, 6, "h"); dot(13 + neckX, 6, "c");

    // 頭部とくちばし
    paint(head, 12 + neckX, 3);
    dot(14 + neckX, 4, "k");

    return canvas;
  };
})();
return therizinosaurus_8bit;
}
]);
