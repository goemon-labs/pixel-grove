window.pixelBatch("3821-8bit",[
function(){
const boxfish_8bit = (() => {
  // ハコフグ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#20161c",
    d: "#9c6c16",
    m: "#ce981a",
    y: "#f4c426",
    h: "#ffe252",
    l: "#fff8a8",
    f: "#e0b248",
    q: "#fada80"
  };

  const box = [
    ".yhhllhhy.",
    "yhykhhkyhy",
    "yyhyyyyhky",
    "ykhyykhyyy",
    "yykyyyyhyy",
    "myykhykyym",
    "dmmmyymmmm",
    ".dddddddd."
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

    const bob = Math.round(Math.sin(ph) * 0.9);
    const fl = Math.sin(ph * 4) > 0 ? -1 : 0;

    // せわしなく動く小さな尾びれ
    dot(4, 9 + bob, "f"); dot(3, 8 + bob + fl, "q"); dot(3, 9 + bob, "f"); dot(3, 10 + bob - fl, "q");
    dot(2, 9 + bob + fl, "q");

    // 四角い黄色い体＋黒い水玉
    paint(box, 5, 6 + bob);
    // すぼめた小さなおちょぼ口と目
    dot(15, 10 + bob, "h"); dot(16, 10 + bob, "m"); dot(15, 11 + bob, "m");
    dot(13, 8 + bob, "k"); dot(12, 8 + bob, "l");
    // 小さな背びれと胸びれ
    dot(7, 5 + bob, "q"); dot(8, 5 + bob, "f");
    dot(9, 11 + bob + fl, "q"); dot(10, 11 + bob + fl, "f");

    return canvas;
  };
})();
return boxfish_8bit;
},
function(){
const discus_fish_8bit = (() => {
  // ディスカス 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#161424",
    d: "#166680",
    t: "#249eba",
    c: "#4cd6e8",
    a: "#a6f6ff",
    s: "#ac3e1c",
    o: "#e86c26",
    h: "#ffa448",
    r: "#e22430",
    w: "#ffffff",
    f: "#96bed4"
  };

  const disc = [
    "...tcaoct..",
    "..tcohotct.",
    ".tcotohotc.",
    "dcohtotohcd",
    "dcotohotrwd",
    "dtcotohotcd",
    ".dtcotohcd.",
    "..ddtcodd..",
    "...ddddd..."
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

    const bob = Math.round(Math.sin(ph) * 0.8);
    const wave = Math.sin(ph * 2) > 0 ? 1 : 0;

    // 扇状の尾びれ（接続）
    dot(4, 9 + bob, "f"); dot(4, 10 + bob, "a"); dot(4, 11 + bob, "f");
    dot(3, 8 + bob + wave, "f"); dot(3, 9 + bob, "f"); dot(3, 10 + bob, "a");
    dot(3, 11 + bob, "f"); dot(3, 12 + bob - wave, "f");
    dot(2, 9 + bob + wave, "f"); dot(2, 11 + bob - wave, "f");

    paint(disc, 5, 5 + bob);
    // 波打つ縁びれ
    dot(8, 4 + bob, "o"); dot(9, 4 + bob + wave, "c"); dot(10, 4 + bob, "h"); dot(11, 4 + bob - wave, "a"); dot(12, 4 + bob, "t");
    dot(8, 14 + bob, "d"); dot(9, 14 + bob - wave, "t"); dot(10, 14 + bob, "o"); dot(11, 14 + bob + wave, "c");
    // 赤い目と小さな口
    dot(13, 9 + bob, "r"); dot(14, 9 + bob, "k"); dot(13, 8 + bob, "w");
    dot(16, 9 + bob, "o"); dot(16, 10 + bob, "s");

    return canvas;
  };
})();
return discus_fish_8bit;
},
function(){
const mantis_shrimp_8bit = (() => {
  // モンハナシャコ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#16101e",
    d: "#104e56",
    t: "#188a8a",
    c: "#36ceba",
    a: "#90f8e0",
    s: "#801a1c",
    r: "#ce3422",
    o: "#fc7630",
    y: "#ffd048",
    u: "#305cc6",
    p: "#ff70b2",
    w: "#ffffff"
  };

  const body = [
    ".r.tctotctot.",
    "utrtaotcaotco",
    "udtrctortcort",
    "udttotcaotcot",
    "..d.d.d.d.d.."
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

    const snap = (t >= 10 && t <= 13) ? 1 : 0;
    const eyeW = Math.sin(ph * 2) > 0.35 ? -1 : Math.sin(ph * 2) < -0.35 ? 1 : 0;

    // コバルトブルーの尾ファン
    dot(2, 9, "u"); dot(2, 10, "u"); dot(2, 11, "r"); dot(2, 12, "u");
    dot(3, 8, "u"); dot(3, 9, "r"); dot(3, 10, "t"); dot(3, 11, "o"); dot(3, 12, "r"); dot(3, 13, "u");

    // 鮮やかな極彩色ボディ
    paint(body, 4, 8);
    // 頭部としっかり接続したピンクの複眼
    dot(17, 9, "t"); dot(17, 10, "c"); dot(17, 11, "o"); dot(18, 10, "y");
    dot(17, 8, "t"); dot(18, 8, "t");
    dot(17 + Math.min(0, eyeW), 7, "p"); dot(18, 7, "p"); dot(19 + Math.max(0, eyeW), 7, "w");
    dot(19, 9, "y"); dot(20, 8, "o"); dot(21, 8, "r");
    // 泳ぎ脚
    for (let i = 0; i < 4; i++) {
      const k = Math.sin(ph * 2 - i) > 0 ? 1 : 0;
      dot(7 + i * 2, 13, "d"); dot(7 + i * 2, 14 + k, "y");
    }
    // 赤い打撃脚（スナップパンチ！）
    if (snap) {
      dot(17, 12, "o"); dot(18, 12, "r"); dot(19, 12, "r"); dot(20, 11, "o");
      dot(21, 11, "w"); dot(21, 12, "y"); dot(20, 13, "y");
    } else {
      dot(16, 12, "s"); dot(17, 12, "r"); dot(18, 12, "o"); dot(17, 13, "r");
      dot(18, 13, "r"); dot(19, 13, "o"); dot(19, 12, "y");
    }

    return canvas;
  };
})();
return mantis_shrimp_8bit;
},
function(){
const coelacanth_8bit = (() => {
  // シーラカンス 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#101222",
    d: "#162444",
    m: "#243c6c",
    b: "#365894",
    h: "#5880bc",
    l: "#88aee0",
    s: "#cedef2",
    w: "#f8fcff",
    f: "#446086"
  };

  const body = [
    "....mmbhhlbm...",
    "..mmbwbhbhwbbm.",
    ".mbbhbwbbhbbbhb",
    ".dbbwbhbbwbbhb.",
    "..ddmbbbwbbmm.."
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
    const pad = Math.sin(ph) > 0.25 ? 1 : Math.sin(ph) < -0.25 ? -1 : 0;
    const tw = Math.round(Math.sin(ph - 0.8) * 0.8);

    // シーラカンス特有の3葉の太い尾びれ
    dot(2, 8 + bob + tw, "b"); dot(3, 9 + bob + tw, "m");
    dot(2, 11 + bob + tw, "h"); dot(3, 11 + bob + tw, "b"); dot(4, 11 + bob, "m");
    dot(2, 14 + bob + tw, "m"); dot(3, 13 + bob + tw, "m");
    dot(4, 10 + bob, "b"); dot(4, 12 + bob, "d");
    dot(5, 10 + bob, "m"); dot(5, 11 + bob, "b"); dot(5, 12 + bob, "m");

    paint(body, 5, 9 + bob);
    // 頭と淡い光る目
    dot(19, 10 + bob, "h"); dot(20, 10 + bob, "b"); dot(20, 11 + bob, "b");
    dot(21, 11 + bob, "m"); dot(20, 12 + bob, "m");
    dot(18, 10 + bob, "s"); dot(19, 10 + bob, "k"); dot(18, 11 + bob, "b");
    // 背中の肉質ひれ
    dot(8, 8 + bob, "f"); dot(9, 7 + bob, "b"); dot(10, 7 + bob, "h"); dot(9, 8 + bob, "b");
    dot(13, 8 + bob, "f"); dot(14, 7 + bob, "b"); dot(14, 8 + bob, "h");
    // 交互にゆっくり漕ぐ太い肉質の胸びれ・腹びれ
    dot(10, 14 + bob, "f"); dot(9 + pad, 15 + bob, "b"); dot(10 + pad, 15 + bob, "s");
    dot(15, 14 + bob, "f"); dot(14 - pad, 15 + bob, "b"); dot(15 - pad, 15 + bob, "h");

    return canvas;
  };
})();
return coelacanth_8bit;
},
function(){
const narwhal_8bit = (() => {
  // イッカク 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#181828",
    d: "#58667a",
    m: "#8a98ac",
    b: "#bac6d6",
    h: "#e0e8f2",
    w: "#fcfeff",
    s: "#b09e7a",
    t: "#d8c69c",
    l: "#f6eac8"
  };

  const body = [
    "...mbbhhm...",
    ".mmbhdbhwbb.",
    "mbbhhbhbhhhm",
    "mbbhdbhhbbkm",
    ".mmbwwwwwwm.",
    "...mmbbbb..."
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
    const fluke = Math.round(Math.sin(ph - 0.9) * 1.1);
    const gl = Math.floor((t / 24) * 7);

    // 水平に広がる尾びれ
    dot(2, 10 + bob + fluke, "b"); dot(3, 11 + bob + fluke, "m");
    dot(4, 12 + bob + Math.round(fluke * 0.5), "b"); dot(5, 12 + bob, "m");
    dot(3, 13 + bob + fluke, "b"); dot(2, 14 + bob + fluke, "m");

    paint(body, 5, 9 + bob);
    // 額からまっすぐ前へ伸びるらせんの長い牙＋白い光の滑り
    for (let i = 0; i < 7; i++) {
      const ink = i === gl ? "w" : i % 2 === 0 ? "l" : "s";
      dot(15 + i, 10 + bob, ink);
    }
    // 胸びれ
    dot(11, 14 + bob, "m"); dot(10, 15 + bob, "d"); dot(11, 15 + bob, "b");
    dot(13, 12 + bob, "k");

    return canvas;
  };
})();
return narwhal_8bit;
},
function(){
const sawfish_8bit = (() => {
  // ノコギリエイ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1c141a",
    d: "#58422c",
    m: "#7e6240",
    b: "#a88658",
    h: "#ceae7a",
    l: "#eed6a6",
    s: "#e0dac6",
    w: "#fcf8ea"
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

    const sway = Math.round(Math.sin(ph) * 0.9);
    const tw = Math.round(Math.sin(ph - 1.1) * 1.0);
    const ww = Math.sin(ph * 2) > 0 ? 1 : 0;

    // 尾びれ（左端）
    dot(2, 10 + tw, "b"); dot(3, 11 + tw, "h"); dot(4, 12 + Math.round(tw * 0.5), "b");
    dot(3, 13 + tw, "m");
    // 尾の胴体
    for (let x = 4; x <= 8; x++) {
      dot(x, 11, "b"); dot(x, 12, "m"); dot(x, 13, "d");
    }
    dot(7, 10, "b"); dot(7, 14, "m");

    // エイの平たい胸びれ（左右へ波打つ）
    for (let x = 8; x <= 13; x++) {
      const ext = (x >= 9 && x <= 12) ? 4 + ww : 3;
      for (let dy = -ext; dy <= ext; dy++) {
        const ink = Math.abs(dy) >= ext ? "m" : Math.abs(dy) <= 1 ? "h" : "b";
        dot(x, 12 + dy, x === 11 && dy === 0 ? "l" : ink);
      }
    }
    // 頭と小さな目
    dot(14, 11, "h"); dot(14, 12, "l"); dot(14, 13, "h");
    dot(13, 10, "k"); dot(13, 14, "k");

    // 長く突き出るノコギリ状の吻（左右に白い歯）
    for (let i = 0; i < 6; i++) {
      const sx = 15 + i;
      const sy = 12 + Math.round(sway * (i / 5));
      dot(sx, sy, i % 2 === 0 ? "h" : "b");
      if (i >= 1) {
        dot(sx, sy - 1, i % 2 === 1 ? "w" : "s");
        dot(sx, sy + 1, i % 2 === 1 ? "w" : "s");
      }
    }
    dot(21, 12 + sway, "b");

    return canvas;
  };
})();
return sawfish_8bit;
},
function(){
const cheetah_8bit = (() => {
  // チーター 12fps・20コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1c141a",
    d: "#885c22",
    m: "#ba8430",
    y: "#e4ae44",
    h: "#face6c",
    c: "#f4e8ce",
    s: "#d6c29e"
  };

  const torso = [
    ".yhykyhky.",
    "yykyhkyhhy",
    "mmyycyyymm"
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
    const t = ((frame % 20) + 20) % 20;
    const ph = (t / 20) * Math.PI * 2;

    const s = Math.sin(ph);
    const bob = s > 0.3 ? -1 : s < -0.3 ? 1 : 0;
    const tw = Math.round(Math.sin(ph - 0.8) * 1.1);

    // 長い尾
    dot(2, 10 + tw, "c"); dot(3, 11 + Math.round(tw * 0.6), "k");
    dot(4, 11, "y"); dot(5, 11, "k"); dot(6, 11 + bob, "y");

    paint(torso, 6, 10 + bob);

    // 頭と黒い涙線模様
    dot(16, 9 + bob, "y"); dot(17, 9 + bob, "h"); dot(18, 9 + bob, "y");
    dot(16, 8 + bob, "m");
    dot(16, 10 + bob, "y"); dot(17, 10 + bob, "k"); dot(18, 10 + bob, "c"); dot(19, 10 + bob, "k");
    dot(17, 11 + bob, "k"); dot(18, 11 + bob, "c");

    // 滑らかな疾走サイクル
    const phaseIdx = Math.floor((t / 20) * 4);
    if (phaseIdx === 0) {
      dot(6, 13 + bob, "y"); dot(5, 14 + bob, "y"); dot(4, 15 + bob, "m"); dot(3, 16 + bob, "k");
      dot(7, 13 + bob, "m"); dot(6, 14 + bob, "d"); dot(5, 15 + bob, "d");
      dot(14, 13 + bob, "y"); dot(16, 14 + bob, "y"); dot(17, 15 + bob, "m"); dot(18, 15 + bob, "k");
      dot(15, 13 + bob, "m"); dot(17, 14 + bob, "d"); dot(19, 14 + bob, "k");
    } else if (phaseIdx === 1) {
      dot(6, 13 + bob, "y"); dot(6, 14 + bob, "y"); dot(5, 15 + bob, "m"); dot(5, 16 + bob, "k");
      dot(14, 13 + bob, "y"); dot(15, 14 + bob, "y"); dot(16, 15 + bob, "m"); dot(16, 16 + bob, "k");
    } else if (phaseIdx === 2) {
      dot(7, 13 + bob, "y"); dot(8, 14 + bob, "y"); dot(9, 15 + bob, "m"); dot(10, 15 + bob, "k");
      dot(14, 13 + bob, "y"); dot(13, 14 + bob, "y"); dot(12, 15 + bob, "m"); dot(11, 15 + bob, "k");
    } else {
      dot(7, 13 + bob, "y"); dot(7, 14 + bob, "y"); dot(8, 15 + bob, "m"); dot(8, 16 + bob, "k");
      dot(14, 13 + bob, "y"); dot(14, 14 + bob, "y"); dot(15, 15 + bob, "m"); dot(15, 16 + bob, "k");
    }

    return canvas;
  };
})();
return cheetah_8bit;
},
function(){
const snow_leopard_8bit = (() => {
  // ユキヒョウ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1c1a26",
    z: "#424452",
    d: "#606672",
    m: "#8e94a0",
    b: "#bac0cc",
    h: "#e0e4ec",
    w: "#f8fafe",
    e: "#5c9eb8",
    p: "#d6989c"
  };

  const head = [
    ".m...m.",
    "mbbmbbm",
    "bhwehwp",
    ".bwwwb."
  ];
  const body = [
    "..mbbhbm.",
    ".mbzbhzm.",
    ".bhbwbzhb",
    "mbhbwbbzm",
    "mbbbwbbhm",
    "dmmbbbmmm",
    ".ddwwwmm."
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

    const wag = Math.sin(ph) > 0.35 ? 1 : Math.sin(ph) < -0.35 ? -1 : 0;
    const ear = (t === 15 || t === 16) ? -1 : 0;

    // 太く長いふさふさの尾（左へ大きく弧を描く）
    dot(7, 15, "b"); dot(6, 15, "h"); dot(5, 15, "b"); dot(4, 14, "h");
    dot(3, 13, "z"); dot(3, 12, "h"); dot(3, 11, "b"); dot(2, 11, "m");
    dot(2 + wag, 10, "b"); dot(2 + wag, 9, "z"); dot(3 + wag, 9, "h");
    dot(3 + wag, 8, "h"); dot(4 + wag, 7, "w"); dot(5 + wag, 7, "b");
    dot(4 + wag, 8, "z"); dot(4 + wag, 10, "m");
    dot(2, 12, "m"); dot(2, 13, "m"); dot(3, 14, "m"); dot(4, 15, "m"); dot(5, 16, "d");

    paint(body, 7, 9);
    // 前脚
    dot(14, 14, "h"); dot(14, 15, "w"); dot(15, 15, "m");
    dot(12, 15, "b"); dot(11, 15, "w");

    // しっかり胴体に接続した頭部・耳・氷青の目・ピンク鼻
    dot(11, 8, "b"); dot(12, 8, "h"); dot(13, 8, "b"); dot(14, 8, "m");
    paint(head, 10, 4);
    if (ear) { dot(11, 3, "m"); dot(15, 3, "m"); }
    dot(12, 6, "e"); dot(14, 6, "e"); dot(16, 6, "p");
    dot(12, 7, "m"); dot(15, 7, "m");

    return canvas;
  };
})();
return snow_leopard_8bit;
},
function(){
const quokka_8bit = (() => {
  // クオッカ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#22161a",
    d: "#584234",
    m: "#80624c",
    b: "#a8866a",
    h: "#ceae8e",
    l: "#eedac0",
    w: "#fff8ee",
    p: "#d6888c",
    n: "#342424"
  };

  const head = [
    ".bp..pb.",
    ".bhhhhb.",
    "bhhllhhb",
    "bhkhlknb",
    "bplllplb",
    ".bmkhlb."
  ];
  const body = [
    "..bhhhbb..",
    ".bhhllhhb.",
    ".bhllwlhb.",
    "mbhllllhbm",
    "mmbhhhhbmm",
    ".mmb..bmm.",
    "..dd..dd.."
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

    const hop = Math.sin(ph * 2) > 0.35 ? -1 : 0;
    const paw = Math.sin(ph) > 0.3 ? -1 : 0;

    dot(3, 14 + hop, "m"); dot(4, 14 + hop, "d");
    paint(body, 5, 10 + hop);
    dot(9, 11 + hop + paw, "h"); dot(10, 12 + hop + paw, "l");
    dot(13, 11 + hop - paw, "h"); dot(14, 12 + hop - paw, "l");

    paint(head, 6, 4 + hop);
    dot(8, 7 + hop, "k"); dot(11, 7 + hop, "k"); dot(12, 7 + hop, "n");
    dot(7, 8 + hop, "p"); dot(12, 8 + hop, "p");
    dot(9, 9 + hop, "k"); dot(10, 9 + hop, "k"); dot(11, 8 + hop, "k");

    return canvas;
  };
})();
return quokka_8bit;
},
function(){
const caracal_8bit = (() => {
  // カラカル 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1c121a",
    d: "#763822",
    m: "#a4522e",
    b: "#ce723e",
    h: "#ee9858",
    l: "#ffc686",
    c: "#f4e0c2",
    e: "#f6c042"
  };

  const body = [
    "...mbhhhlbb...",
    "..mbbhhhhhlbm.",
    ".mbbbbhhhbbbm.",
    ".dbbmmcccbmmm.",
    "..dd..mm..dd.."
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

    const ear = Math.sin(ph * 2) > 0.45 ? 1 : 0;
    const tw = Math.sin(ph) > 0.35 ? -1 : Math.sin(ph) < -0.35 ? 1 : 0;

    dot(5, 14, "b"); dot(4, 14, "h"); dot(3, 14 + tw, "b"); dot(2, 13 + tw, "d");
    paint(body, 5, 12);
    // 伸ばした前足
    dot(17, 15, "b"); dot(18, 16, "h"); dot(19, 16, "c");
    dot(14, 16, "b"); dot(15, 16, "c");
    dot(6, 16, "d"); dot(7, 16, "m");
    // 首（頭と胴を滑らかに接続）
    dot(15, 12, "b"); dot(16, 12, "h"); dot(17, 12, "h"); dot(14, 12, "b");
    dot(15, 13, "h"); dot(16, 13, "c");
    // 頭と金目と黒い長い房毛耳
    dot(15, 10, "b"); dot(16, 10, "h"); dot(17, 10, "h"); dot(18, 10, "b");
    dot(15, 11, "b"); dot(16, 11, "e"); dot(17, 11, "k"); dot(18, 11, "c"); dot(19, 11, "k");
    dot(15, 9, "b"); dot(15, 8, "h"); dot(14, 7, "k"); dot(14 - ear, 6, "k"); dot(13 - ear, 5, "k");
    dot(17, 9, "m"); dot(17, 8, "b"); dot(17, 7, "k"); dot(18, 6, "k"); dot(18 + ear, 5, "k");

    return canvas;
  };
})();
return caracal_8bit;
}
]);
