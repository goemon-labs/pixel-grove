window.pixelBatch("3841-8bit",[
function(){
const lyrebird_8bit = (() => {
  // コトドリ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1c141a",
    d: "#523626",
    m: "#7c543a",
    b: "#a4724e",
    h: "#cc986c",
    c: "#e0c6ae",
    s: "#8f9eb2",
    g: "#c8d4e2",
    w: "#ffffff",
    r: "#a4703a"
  };

  const lyre = [
    ".rs..w..w..sr.",
    "rbs.sw..ws.sbr",
    ".rs.sw..ws.sr.",
    "..rs.gwwg.sr..",
    "..rgs.ww.sgr..",
    "...ws.ww.sw..."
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

    const sw = Math.sin(ph) > 0.35 ? 1 : Math.sin(ph) < -0.35 ? -1 : 0;
    const sh = Math.sin(ph * 3) > 0.3 ? "w" : "g";

    // 優雅に広がる白い竪琴形の飾り尾羽（青灰の縁でクッキリ）
    paint(lyre, 4 + sw, 3);
    dot(7 + sw, 3, sh); dot(10 + sw, 4, sh); dot(14 + sw, 3, sh);
    dot(9, 9, "s"); dot(12, 9, "s");

    // 胴体と頭
    dot(9, 9, "b"); dot(10, 9, "h"); dot(11, 9, "b");
    dot(10, 8, "b"); dot(11, 8, "h"); dot(12, 8, "b");
    dot(11, 8, "k"); dot(13, 8, "d");
    dot(8, 10, "m"); dot(9, 10, "b"); dot(10, 10, "c"); dot(11, 10, "b"); dot(12, 10, "m");
    dot(8, 11, "m"); dot(9, 11, "h"); dot(10, 11, "c"); dot(11, 11, "h"); dot(12, 11, "m");
    dot(9, 12, "m"); dot(10, 12, "c"); dot(11, 12, "b");
    dot(9, 13, "d"); dot(10, 13, "b"); dot(11, 13, "d");
    dot(9, 14, "d"); dot(9, 15, "d"); dot(9, 16, "m"); dot(10, 16, "m");
    dot(11, 14, "d"); dot(11, 15, "d"); dot(11, 16, "m"); dot(12, 16, "m");

    return canvas;
  };
})();
return lyrebird_8bit;
},
function(){
const kakapo_8bit = (() => {
  // カカポ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#181818",
    d: "#30421a",
    m: "#4e6c26",
    g: "#769834",
    h: "#a4c24e",
    l: "#cee080",
    c: "#e8deba",
    b: "#baae8e",
    f: "#8e867e",
    w: "#ffffff"
  };

  const body = [
    "...ghhhllhh...",
    "..ghhllcccbh..",
    ".mggghlckcbbb.",
    ".mggglhcccb...",
    "dmghhhldhhgm..",
    "dmgggdggdgmm..",
    "dmmgggdggmmm..",
    "ddmmggdggmmd..",
    ".ddmmggggmm..."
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

    const bounce = Math.sin(ph * 2) > 0.3 ? -1 : 0;
    const flap = Math.sin(ph * 2 + 0.7) > 0.15 ? -1 : 0;

    // 尾羽
    dot(2, 12 + bounce, "m"); dot(3, 12 + bounce, "d"); dot(2, 13 + bounce, "d");
    // 頑丈な灰色の足
    dot(6, 15, "f"); dot(7, 15, "f"); dot(8, 15, "f");
    dot(11, 15, "f"); dot(12, 15, "f");

    paint(body, 3, 5 + bounce);
    // 大きな pale くちばし
    dot(14, 7 + bounce, "c"); dot(15, 8 + bounce, "c"); dot(15, 9 + bounce, "b");
    dot(14, 8 + bounce, "c"); dot(16, 9 + bounce, "b");
    dot(11, 7 + bounce, "k"); dot(10, 6 + bounce, "l");
    // 短い翼（ぱたぱた）
    dot(5, 9 + bounce + flap, "l"); dot(6, 9 + bounce + flap, "h"); dot(7, 9 + bounce + flap, "g");
    dot(5, 10 + bounce + flap, "m"); dot(6, 10 + bounce + flap, "d"); dot(7, 10 + bounce + flap, "m");
    dot(6, 11 + bounce + flap, "m");

    return canvas;
  };
})();
return kakapo_8bit;
},
function(){
const bird_of_paradise_8bit = (() => {
  // ゴクラクチョウ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#14121c",
    d: "#104434",
    e: "#1a7656",
    g: "#34b27a",
    l: "#76e8a8",
    z: "#2a222c",
    a: "#c2801a",
    y: "#f2b82a",
    h: "#ffe25c",
    s: "#9cb0c8",
    w: "#f8f8fa",
    b: "#a8d0e2"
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

    const dance = Math.sin(ph * 2) > 0.35 ? -1 : 0;
    const bloom = Math.sin(ph) > 0.3 ? -1 : 0;

    // 大きく広がる黄金色と白の絹糸のような飾り羽
    dot(10, 8 + dance, "y"); dot(9, 7 + dance, "h"); dot(8, 6 + dance + bloom, "h");
    dot(7, 5 + dance + bloom, "y"); dot(6, 4 + dance + bloom, "h"); dot(5, 4 + dance + bloom, "s");
    dot(4, 5 + dance + bloom, "w"); dot(3, 6 + dance + bloom, "s"); dot(2, 7 + dance + bloom, "s");
    dot(9, 8 + dance, "y"); dot(8, 7 + dance, "y"); dot(7, 7 + dance + bloom, "h");
    dot(6, 7 + dance + bloom, "y"); dot(5, 8 + dance + bloom, "s"); dot(4, 9 + dance + bloom, "w");
    dot(3, 10 + dance + bloom, "s");
    dot(9, 9 + dance, "a"); dot(8, 9 + dance, "y"); dot(7, 9 + dance, "h");
    dot(6, 9 + dance, "y"); dot(5, 10 + dance, "w"); dot(4, 11 + dance, "s");
    dot(8, 10 + dance, "a"); dot(7, 10 + dance, "y"); dot(6, 11 + dance, "h");
    dot(5, 12 + dance, "s"); dot(4, 13 + dance, "s");
    // 黒いワイヤ尾
    dot(10, 13 + dance, "z"); dot(9, 14 + dance, "z"); dot(8, 15 + dance, "z");
    dot(7, 16 + dance, "z"); dot(6, 17 + dance, "z"); dot(5, 17 + dance, "z");

    // 深い緑と黒の体
    dot(10, 9 + dance, "z"); dot(11, 9 + dance, "z"); dot(12, 9 + dance, "z");
    dot(10, 10 + dance, "z"); dot(11, 10 + dance, "e"); dot(12, 10 + dance, "g"); dot(13, 10 + dance, "z");
    dot(11, 11 + dance, "d"); dot(12, 11 + dance, "e"); dot(13, 11 + dance, "z");
    dot(11, 12 + dance, "d"); dot(12, 12 + dance, "z");
    // 頭・エメラルドの喉・くちばし
    dot(13, 8 + dance, "e"); dot(14, 8 + dance, "l"); dot(14, 7 + dance, "g"); dot(13, 7 + dance, "e");
    dot(15, 7 + dance, "g"); dot(15, 8 + dance, "k");
    dot(16, 8 + dance, "b"); dot(17, 8 + dance, "b"); dot(18, 8 + dance, "b");
    dot(14, 9 + dance, "l"); dot(13, 9 + dance, "g");
    // 脚
    dot(11, 13, "z"); dot(11, 14, "z"); dot(12, 14, "z");
    dot(13, 13, "z"); dot(13, 14, "z"); dot(14, 14, "z");

    return canvas;
  };
})();
return bird_of_paradise_8bit;
},
function(){
const hornbill_8bit = (() => {
  // サイチョウ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#121018",
    d: "#20222c",
    m: "#3a3e4e",
    b: "#5e6478",
    s: "#94a2b8",
    g: "#d2dae6",
    w: "#fcfcff",
    a: "#ba8018",
    y: "#f4c22a",
    h: "#ffe862",
    z: "#a4221c",
    r: "#e03a26",
    o: "#ff7648"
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

    const open = Math.sin(ph) > 0.35 ? 1 : 0;
    const tw = Math.sin(ph) > 0.35 ? -1 : 0;

    // 白＋黒帯の尾羽（胴体と接続）
    dot(7, 13, "s"); dot(6, 13, "w"); dot(6, 14, "s");
    dot(5, 14, "w"); dot(4, 15 + tw, "d"); dot(5, 15, "m");
    dot(3, 16 + tw, "d"); dot(4, 16 + tw, "s"); dot(3, 17 + tw, "s"); dot(2, 17 + tw, "g");

    // 黒い胴体と翼
    dot(7, 10, "d"); dot(8, 9, "m"); dot(9, 9, "b"); dot(10, 9, "m"); dot(11, 9, "d");
    dot(7, 11, "d"); dot(8, 10, "m"); dot(9, 10, "m"); dot(10, 10, "d"); dot(11, 10, "d");
    dot(7, 12, "d"); dot(8, 11, "d"); dot(9, 11, "m"); dot(10, 11, "d"); dot(11, 11, "d");
    dot(8, 12, "d"); dot(9, 12, "d"); dot(10, 12, "d");
    dot(8, 13, "d"); dot(9, 13, "d");
    dot(9, 14, "m"); dot(10, 14, "m");

    // 白い首（青灰の陰で背景に消えないようクッキリ接続！）
    dot(9, 8, "s"); dot(10, 8, "w"); dot(11, 8, "g"); dot(12, 8, "s");
    dot(10, 7, "s"); dot(11, 7, "w"); dot(12, 7, "g");
    // 黒い頭と目
    dot(10, 6, "m"); dot(11, 6, "d"); dot(12, 6, "d"); dot(13, 6, "d");
    dot(11, 5, "m"); dot(12, 5, "d");
    dot(12, 6, "w"); dot(12, 7, "k");

    // 赤の兜（カスク）と黄色い巨大くちばし（頭にしっかり接続）
    dot(13, 5, "o"); dot(14, 5, "r"); dot(15, 5, "r"); dot(16, 4, "o"); dot(17, 4, "z");
    dot(13, 6, "r"); dot(14, 6, "o"); dot(15, 6, "r"); dot(16, 6, "z"); dot(16, 5, "r");
    // 上くちばし
    dot(13, 7, "y"); dot(14, 7, "h"); dot(15, 7, "y"); dot(16, 7, "y"); dot(17, 7, "y");
    dot(18, 7, "a"); dot(19, 8, "y"); dot(20, 8, "a");
    dot(14, 8, "h"); dot(15, 8, "y"); dot(16, 8, "y"); dot(17, 8, "y"); dot(18, 8, "a");
    // 下くちばし
    const dy = open ? 1 : 0;
    dot(13, 8 + dy, "a"); dot(14, 9 + dy, "y"); dot(15, 9 + dy, "y"); dot(16, 9 + dy, "a");
    dot(17, 9 + dy, "a"); dot(18, 9 + dy, "a");

    return canvas;
  };
})();
return hornbill_8bit;
},
function(){
const hercules_beetle_8bit = (() => {
  // ヘラクレスオオカブト 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#100e16",
    d: "#20222a",
    m: "#3c404e",
    s: "#747a8e",
    w: "#e2e8f4",
    z: "#926c1c",
    b: "#c2982a",
    y: "#e8c03a",
    h: "#fce268"
  };

  const elytra = [
    "..byyhhyb.",
    ".yyhkhyhhy",
    "byhyykyhyb",
    "byykhyhyyb",
    "zbbbyybbbz",
    ".zzbzzbzz."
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

    const clamp = (0.5 - 0.5 * Math.cos(ph)) > 0.45 ? 1 : 0;
    const brace = Math.sin(ph) > 0.45 ? 1 : 0;

    paint(elytra, 2, 10 + brace);

    dot(11, 10 + brace, "m"); dot(12, 10 + brace, "s"); dot(13, 10 + brace, "m");
    dot(11, 11 + brace, "d"); dot(12, 11 + brace, "w"); dot(13, 11 + brace, "s"); dot(14, 11 + brace, "d");
    dot(11, 12 + brace, "d"); dot(12, 12 + brace, "m"); dot(13, 12 + brace, "d"); dot(14, 12 + brace, "k");
    dot(11, 13 + brace, "k"); dot(12, 13 + brace, "d"); dot(13, 13 + brace, "k");

    // しっかり接続した3対の脚
    dot(4, 15 + brace, "z"); dot(4, 16, "k"); dot(3, 17, "d");
    dot(8, 15 + brace, "z"); dot(8, 16, "k"); dot(8, 17, "d");
    dot(13, 14 + brace, "d"); dot(14, 15, "k"); dot(15, 16, "d");

    // 太く力強い上角
    dot(13, 9 + brace, "d"); dot(14, 9 + brace, "m"); dot(15, 9 + brace + clamp, "s");
    dot(16, 9 + brace + clamp, "d"); dot(17, 9 + brace + clamp, "m"); dot(18, 9 + brace + clamp, "d");
    dot(19, 10 + brace + clamp, "k"); dot(20, 10 + brace + clamp, "d"); dot(21, 11 + brace + clamp, "k");
    dot(16, 8 + brace + clamp, "m");

    // 下角（挟み合う）
    dot(15, 12 + brace, "d"); dot(16, 12 + brace, "m"); dot(17, 13 + brace - clamp, "d");
    dot(18, 13 + brace - clamp, "m"); dot(19, 12 + brace - clamp, "s"); dot(20, 12 + brace - clamp, "d");
    dot(21, 11 + brace - clamp, "k");

    return canvas;
  };
})();
return hercules_beetle_8bit;
},
function(){
const morpho_butterfly_8bit = (() => {
  // モルフォチョウ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#10101a",
    d: "#1c1e2c",
    z: "#103098",
    b: "#1a62e0",
    c: "#36a2ff",
    a: "#7adeff",
    w: "#e0f8ff",
    t: "#302c3a"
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

    const spread = Math.cos(ph) >= 0 ? 0 : (Math.cos(ph) > -0.65 ? 1 : 2);
    const span = 8 - spread * 2;
    const sheen = Math.sin(ph) > 0;

    // 大きな四枚の青い羽（外縁黒＋構造色コバルトブルー）
    for (let dy = -6; dy <= 6; dy++) {
      const top = dy <= 0;
      const wBase = top ? span - Math.max(0, Math.abs(dy + 3) - 1) : (span - 2) - Math.max(0, dy - 3);
      if (wBase < 2) continue;
      for (let dx = 1; dx <= wBase; dx++) {
        const edge = (dx === wBase) || (dy === -6) || (dy === 6) || (dx === wBase - 1 && Math.abs(dy) >= 2);
        let ink;
        if (edge) {
          ink = (dx === wBase && (dy === -3 || dy === 3)) ? "w" : "k";
        } else {
          const bright = sheen ? (dx <= wBase - 2 && Math.abs(dy) <= 3) : (dx >= 2 && dx <= wBase - 2);
          ink = bright ? (dy < 0 ? "a" : "c") : dx <= 2 ? "z" : "b";
        }
        dot(11 - dx, 12 + dy, ink);
        dot(12 + dx, 12 + dy, ink);
      }
    }
    // 中央の黒い細い胴体と触角
    for (let y = 7; y <= 16; y++) { dot(11, y, "t"); dot(12, y, "k"); }
    dot(10, 6, "k"); dot(9, 5, "k");
    dot(13, 6, "k"); dot(14, 5, "k");

    return canvas;
  };
})();
return morpho_butterfly_8bit;
},
function(){
const luna_moth_8bit = (() => {
  // オオミズアオ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1c221e",
    d: "#4d805b",
    m: "#7aba84",
    g: "#a4e09e",
    h: "#cef6c0",
    w: "#f4ffe8",
    p: "#923e6c",
    y: "#f8d648",
    a: "#e0b870"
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

    const flap = Math.cos(ph) >= 0 ? 0 : 1;
    const sw = Math.sin(ph - 0.8) > 0.35 ? 1 : Math.sin(ph - 0.8) < -0.35 ? -1 : 0;
    const span = 8 - flap;
    const lift = -Math.round(Math.sin(ph) * 0.6);

    for (let dy = -5; dy <= 0; dy++) {
      const rw = span - Math.abs(dy + 2);
      for (let dx = 1; dx <= rw; dx++) {
        const ink = dy === -5 ? "p" : dx === rw ? "d" : (dx <= 3 ? "h" : "g");
        dot(11 - dx, 11 + dy + lift, ink);
        dot(12 + dx, 11 + dy + lift, ink);
      }
    }
    for (let dy = 1; dy <= 5; dy++) {
      const rw = Math.max(2, span - 2 - (dy - 1));
      for (let dx = 1; dx <= rw; dx++) {
        const ink = (dx === rw || dy === 5) ? "d" : (dx <= 2 ? "h" : "g");
        dot(11 - dx, 11 + dy + lift, ink);
        dot(12 + dx, 11 + dy + lift, ink);
      }
    }
    // 羽の丸い目玉模様（赤紫枠＋金）
    dot(8 - (flap ? 0 : 1), 9 + lift, "p"); dot(7 - (flap ? 0 : 1), 9 + lift, "y");
    dot(15 + (flap ? 0 : 1), 9 + lift, "p"); dot(16 + (flap ? 0 : 1), 9 + lift, "y");
    dot(9, 13 + lift, "p"); dot(9, 14 + lift, "y");
    dot(14, 13 + lift, "p"); dot(14, 14 + lift, "y");

    // 優雅に垂れる2本の尾状突起
    dot(9, 16 + lift, "g"); dot(8, 17 + lift, "h"); dot(8 + sw, 18 + lift, "m"); dot(7 + sw, 19 + lift, "g"); dot(7 + sw, 20 + lift, "h");
    dot(14, 16 + lift, "g"); dot(15, 17 + lift, "h"); dot(15 + sw, 18 + lift, "m"); dot(16 + sw, 19 + lift, "g"); dot(16 + sw, 20 + lift, "h");

    // 胴体と羽毛の触角
    for (let y = 7; y <= 14; y++) { dot(11, y + lift, "w"); dot(12, y + lift, "m"); }
    dot(10, 6 + lift, "a"); dot(9, 5 + lift, "a"); dot(10, 5 + lift, "y");
    dot(13, 6 + lift, "a"); dot(14, 5 + lift, "a"); dot(13, 5 + lift, "y");

    return canvas;
  };
})();
return luna_moth_8bit;
},
function(){
const jewel_beetle_8bit = (() => {
  // タマムシ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#101218",
    d: "#0e4836",
    m: "#168658",
    g: "#24c676",
    l: "#62f698",
    w: "#ceffe0",
    z: "#7a122a",
    r: "#cc223e",
    p: "#ff6270",
    y: "#baa430"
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

    const shineX = Math.round(19 - (t / 24) * 16);
    const aw = Math.sin(ph * 2) > 0.35 ? -1 : 0;

    // 細長い緑と真紅の縦帯の甲虫ボディ（右向き斜め上視点）
    for (let x = 3; x <= 18; x++) {
      const u = (x - 3) / 15;
      const halfH = x < 5 ? 1 : x < 7 ? 2 : x < 14 ? 3 : x < 17 ? 2 : 1;
      for (let dy = -halfH; dy <= halfH; dy++) {
        let ink;
        if (Math.abs(dy) === halfH) ink = "y";
        else if (Math.abs(dy) === 1 && x >= 5 && x <= 14) ink = Math.abs(x - shineX) <= 1 ? "p" : "r";
        else if (Math.abs(x - shineX) <= 1) ink = dy === 0 ? "w" : "l";
        else ink = dy < 0 ? "g" : dy === 0 ? "l" : "m";
        dot(x, 12 + dy, x === 17 && dy === 0 ? "d" : ink);
      }
    }
    // 3対の金属緑の脚
    dot(7, 8, "d"); dot(6, 7, "m"); dot(7, 16, "d"); dot(6, 17, "m");
    dot(11, 8, "d"); dot(11, 7, "m"); dot(11, 16, "d"); dot(11, 17, "m");
    dot(15, 9, "d"); dot(16, 8, "m"); dot(15, 15, "d"); dot(16, 16, "m");
    // 短い触角（わずかに揺れる）
    dot(19, 11, "d"); dot(20, 10 + aw, "m"); dot(21, 10 + aw, "y");
    dot(19, 13, "d"); dot(20, 14 - aw, "m"); dot(21, 14 - aw, "y");

    return canvas;
  };
})();
return jewel_beetle_8bit;
},
function(){
const leaf_insect_8bit = (() => {
  // コノハムシ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1a1c16",
    d: "#305c22",
    m: "#4c8a2e",
    g: "#74b83e",
    h: "#a4de5c",
    l: "#cef286",
    b: "#76482a",
    r: "#a86a38"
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

    const sw = Math.round(Math.sin(ph) * 0.9);
    const sx = Math.sin(ph * 2) > 0.45 ? 1 : 0;

    // 葉脈や縁の茶色い斑点まで木の葉そっくりに広がる体（ゆっくり左右に揺れる）
    for (let x = 3; x <= 14; x++) {
      const u = (x - 3) / 11;
      const halfH = Math.round(1 + Math.sin(u * Math.PI) * 5);
      for (let dy = -halfH; dy <= halfH; dy++) {
        let ink;
        if (dy === 0) ink = "l";
        else if (Math.abs(dy) === halfH && (x === 6 || x === 11)) ink = "b";
        else if (Math.abs(dy) === halfH - 1 && x === 6) ink = "r";
        else if (Math.abs(dy) === halfH) ink = "d";
        else if ((x + Math.abs(dy)) % 3 === 0) ink = "h";
        else ink = dy < 0 ? "g" : "m";
        dot(x + sx, 12 + dy + sw, ink);
      }
    }
    // 葉状の幅広い脚（上下3対）
    const legs = [[7, 6, -1], [11, 6, -1], [7, 18, 1], [11, 18, 1]];
    for (let i = 0; i < legs.length; i++) {
      const [lx, ly, dir] = legs[i];
      dot(lx + sx, ly + sw - dir, "m");
      dot(lx + sx, ly + sw, "h"); dot(lx + 1 + sx, ly + sw, "g");
      dot(lx + sx, ly + sw + dir, "d");
    }
    // 前胸と頭・葉状の触角・前脚
    dot(15 + sx, 11 + sw, "g"); dot(15 + sx, 12 + sw, "l"); dot(15 + sx, 13 + sw, "g");
    dot(16 + sx, 11 + sw, "h"); dot(16 + sx, 12 + sw, "g"); dot(16 + sx, 13 + sw, "h");
    dot(17 + sx, 12 + sw, "m"); dot(18 + sx, 11 + sw, "h"); dot(18 + sx, 13 + sw, "h");
    dot(19 + sx, 10 + sw, "g"); dot(19 + sx, 14 + sw, "g");
    dot(20 + sx, 11 + sw, "d"); dot(20 + sx, 13 + sw, "d");

    return canvas;
  };
})();
return leaf_insect_8bit;
},
function(){
const dung_beetle_8bit = (() => {
  // フンコロガシ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#121018",
    d: "#20222c",
    m: "#383e4e",
    b: "#66728e",
    w: "#cedef8",
    z: "#442a1a",
    s: "#6c4428",
    o: "#946238",
    h: "#ba844e",
    l: "#d6a86c"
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

    const bob = Math.sin(ph * 2) > 0.35 ? -1 : 0;
    const kick = Math.sin(ph * 2) > 0 ? 1 : 0;
    const rot = (t / 24) * Math.PI * 2;

    const cx = 16, cy = 12;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (dx * dx + dy * dy > 26) continue;
        const rx = dx * Math.cos(rot) - dy * Math.sin(rot);
        const ry = dx * Math.sin(rot) + dy * Math.cos(rot);
        let ink = dx + dy < -2 ? "h" : dx + dy < 2 ? "o" : dx + dy < 5 ? "s" : "z";
        if (Math.abs(rx - 2) < 1.1 && Math.abs(ry + 1) < 1.1) ink = "l";
        if (Math.abs(rx + 2) < 1.1 && Math.abs(ry - 2) < 1.1) ink = "z";
        if (Math.abs(rx - 1) < 1.0 && Math.abs(ry - 2.5) < 1.0) ink = "z";
        if (Math.abs(rx + 2.5) < 1.0 && Math.abs(ry + 1.5) < 1.0) ink = "l";
        dot(cx + dx, cy + dy, ink);
      }
    }

    // しっかりした黒光りの体
    dot(6, 9 + bob, "m"); dot(7, 9 + bob, "b"); dot(8, 9 + bob, "m");
    dot(5, 10 + bob, "d"); dot(6, 10 + bob, "b"); dot(7, 10 + bob, "w"); dot(8, 10 + bob, "m"); dot(9, 10 + bob, "d");
    dot(4, 11 + bob, "d"); dot(5, 11 + bob, "m"); dot(6, 11 + bob, "m"); dot(7, 11 + bob, "b"); dot(8, 11 + bob, "d"); dot(9, 11 + bob, "k");
    dot(3, 12 + bob, "k"); dot(4, 12 + bob, "d"); dot(5, 12 + bob, "d"); dot(6, 12 + bob, "m"); dot(7, 12 + bob, "d");
    dot(3, 13 + bob, "k"); dot(4, 13 + bob, "k"); dot(5, 13 + bob, "d"); dot(6, 13 + bob, "k");
    dot(3, 14 + bob, "k"); dot(4, 14 + bob, "d");

    // 後ろ脚（玉を押し蹴り転がす）
    dot(9, 10 + kick, "d"); dot(10, 9 + kick, "m"); dot(11, 9 + kick, "d");
    dot(9, 12 - kick, "d"); dot(10, 12 - kick, "m"); dot(11, 13 - kick, "k");
    // 前脚（踏ん張る）
    dot(3, 15, "k"); dot(2, 16, "d");
    dot(5, 14 + bob, "d"); dot(5, 15, "d"); dot(5 + kick, 16, "k");

    return canvas;
  };
})();
return dung_beetle_8bit;
}
]);
