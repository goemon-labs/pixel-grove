window.pixelBatch("3741-8bit",[
function(){
const juicer_8bit = (() => {
  // スロージューサー 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1e2c", s: "#3a4058",
    d: "#881420", r: "#ce2634", R: "#f44c4e", p: "#ff948a",
    b: "#7ab8e0", B: "#b0e0f8", c: "#e2f6ff", W: "#ffffff",
    o: "#d67216", O: "#fa9e24", y: "#ffe274"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;

    // 投入口（黒）
    for (let x = 6; x <= 10; x++) px(x, 2, x === 6 ? "s" : "k");
    for (let x = 6; x <= 10; x++) px(x, 3, "s");
    // 赤い縦長本体（左）
    for (let y = 4; y <= 18; y++) {
      for (let x = 4; x <= 10; x++) {
        let col = "r";
        if (y === 4) col = x < 8 ? "p" : "R";
        else if (x === 4) col = "R";
        else if (x >= 9 || y === 18) col = "d";
        px(x, y, col);
      }
    }
    px(5, 6, "p"); px(5, 7, "p"); px(5, 8, "R");
    for (let x = 3; x <= 11; x++) px(x, 19, x < 7 ? "s" : "k");
    px(7, 12, "k"); px(7, 13, "s");

    // 連結部（本体とドラムをしっかり接続）
    for (let y = 8; y <= 12; y++) px(11, y, "s");
    // 透明な搾汁ドラム（右）と回転スクリュー
    const rot = Math.floor(t / 4) % 4;
    for (let y = 7; y <= 13; y++) {
      for (let x = 12; x <= 16; x++) {
        let col = (x === 12 || y === 7) ? "c" : (x === 16 ? "b" : "B");
        if (x >= 13 && x <= 15 && y >= 8 && y <= 12) {
          col = ((y + rot) % 2 === 0) ? "k" : "s";
        }
        px(x, y, col);
      }
    }
    // 注ぎ口
    px(17, 9, "k"); px(18, 9, "s"); px(17, 10, "s"); px(18, 10, "k");
    px(13, 14, "s"); px(14, 14, "k"); px(15, 14, "s");

    // 橙色のしずくが一滴落ちて戻る
    const dp = t % 16;
    if (dp >= 2 && dp <= 12) {
      const dy = 15 + Math.floor((dp - 2) * 0.4);
      if (dy <= 19) {
        px(14, dy, "O");
        if (dy > 15) px(14, dy - 1, "y");
      }
    } else if (dp < 2) {
      px(14, 15, "o");
    }
    return canvas;
  };
})();
return juicer_8bit;
},
function(){
const sousvide_8bit = (() => {
  // 低温調理器 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1e2c", d: "#282c3e", m: "#343850", l: "#586080",
    s: "#76829e", S: "#bac8e2", c: "#e8f0fc", W: "#ffffff",
    b: "#123e76", a: "#3ab6f8", A: "#b8f2ff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const pulse = Math.sin((t / 32) * Math.PI * 2) > 0;

    // 鍋取付クランプアーム（本体に密着）
    for (let x = 13; x <= 15; x++) px(x, 8, "m");
    for (let y = 7; y <= 14; y++) px(15, y, y < 11 ? "l" : "k");
    px(14, 14, "s"); px(16, 14, "m");

    // 黒い上部ヘッド（幅6px）
    for (let y = 2; y <= 10; y++) {
      for (let x = 7; x <= 12; x++) {
        if (y === 2 && (x === 7 || x === 12)) continue;
        let col = "m";
        if (y === 2 || x === 7) col = "l";
        else if (x === 12) col = "k";
        else if (y === 10) col = "d";
        px(x, y, col);
      }
    }
    // 小さな水色表示部
    for (let y = 4; y <= 6; y++) {
      for (let x = 8; x <= 11; x++) px(x, y, "b");
    }
    px(9, 5, pulse ? "A" : "a");
    px(10, 5, pulse ? "W" : "A");

    // 下の銀色保護筒（幅6pxで存在感を出す）
    for (let y = 11; y <= 18; y++) {
      for (let x = 7; x <= 12; x++) {
        let col = x === 7 ? "c" : (x === 12 ? "s" : "S");
        if (y >= 14 && y <= 17 && x >= 8 && x <= 11 && y % 2 === 1) col = "k";
        px(x, y, col);
      }
    }
    px(7, 19, "s"); px(8, 19, "d"); px(9, 19, "d"); px(10, 19, "d"); px(11, 19, "d"); px(12, 19, "k");

    // 隙間からふわりと揺れる白い水流粒
    const p1 = t % 16;
    const p2 = (t + 8) % 16;
    const b1x = 5 - Math.floor(p1 / 8);
    const b1y = 18 - Math.floor(p1 / 4);
    const b2x = 14 + Math.floor(p2 / 8);
    const b2y = 18 - Math.floor(p2 / 4);
    if (b1x >= 2 && b1y >= 12) px(b1x, b1y, p1 < 8 ? "W" : "a");
    if (b2x <= 19 && b2y >= 12) px(b2x, b2y, p2 < 8 ? "W" : "a");
    return canvas;
  };
})();
return sousvide_8bit;
},
function(){
const shavedicemaker_8bit = (() => {
  // 電動かき氷機 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#4c86ae", b: "#86c6e4", B: "#bae8f8", c: "#e2f6ff", W: "#ffffff",
    k: "#76829e", s: "#c2d0e8",
    r: "#921c26", R: "#e83e44", p: "#ff928a"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const press = t < 20 ? 1 : 0;

    // 上部の赤いスイッチ（押される）
    for (let x = 8; x <= 13; x++) {
      px(x, 2 + press, x < 11 ? "p" : "R");
      px(x, 3 + press, x > 11 ? "r" : "R");
    }
    // 水色の頭カバー
    for (let y = 4; y <= 6; y++) {
      for (let x = 6; x <= 15; x++) {
        if (y === 4 && (x === 6 || x === 15)) continue;
        px(x, y, y === 4 ? "c" : (x >= 14 ? "d" : (x < 9 ? "B" : "b")));
      }
    }
    // 透明な氷室（中の氷が回る）
    const spin = Math.floor(t / 4) % 4;
    for (let y = 7; y <= 11; y++) {
      for (let x = 7; x <= 14; x++) {
        let col = "c";
        if (x === 7) col = "W";
        else if (x === 14) col = "b";
        else if (y >= 8 && y <= 10 && x >= 8 && x <= 13) {
          col = ((x + spin) % 3 === 0) ? "W" : "B";
        }
        px(x, y, col);
      }
    }
    // 水色の支柱（左・後ろ）
    for (let y = 12; y <= 16; y++) {
      px(6, y, "B"); px(7, y, "b"); px(8, y, "b"); px(9, y, "d");
    }
    // 銀の刃
    for (let x = 10; x <= 14; x++) px(x, 12, x % 2 === 0 ? "s" : "k");

    // 淡い水色の重厚な台座
    for (let y = 17; y <= 19; y++) {
      for (let x = 5; x <= 16; x++) {
        if (y === 19 && (x === 5 || x === 16)) continue;
        px(x, y, y === 17 ? "c" : (y === 19 || x >= 15 ? "d" : "b"));
      }
    }
    // 刃先から舞い落ちる細かい白い氷片
    const flakes = [
      [11, 13 + (t % 4)],
      [13, 13 + ((t + 2) % 4)],
      [12, 13 + ((t + 1) % 4)]
    ];
    for (let i = 0; i < flakes.length; i++) {
      const [fx, fy] = flakes[i];
      if (fy <= 16) px(fx, fy, i === 0 ? "W" : "c");
    }
    return canvas;
  };
})();
return shavedicemaker_8bit;
},
function(){
const icecreammaker_8bit = (() => {
  // アイスクリームメーカー 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#927e52", m: "#ba9c58", y: "#e8ce7e", Y: "#fcecae", L: "#fffae0",
    b: "#7ab8e0", B: "#b0e0f8", c: "#e2f6ff", W: "#ffffff",
    k: "#164eae", a: "#44c6ff", A: "#cef8ff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const rot = Math.floor(t / 4) % 8;
    const lamp = Math.sin((t / 32) * Math.PI * 4) > 0;

    // ゴム脚
    px(6, 19, "d"); px(7, 19, "d");
    px(14, 19, "d"); px(15, 19, "d");

    // 淡いクリーム黄色の丸い卓上ボディ
    for (let y = 8; y <= 18; y++) {
      const hw = y >= 17 ? 5 : 6;
      for (let x = 10 - hw; x <= 11 + hw; x++) {
        let col = "y";
        if (x <= 10 - hw + 2) col = "L";
        else if (x < 11) col = "Y";
        else if (x >= 11 + hw - 1 || y === 18) col = "m";
        if (y === 18 && x > 13) col = "d";
        px(x, y, col);
      }
    }
    // 縁の段差
    for (let x = 4; x <= 17; x++) px(x, 8, x < 10 ? "L" : "m");

    // 半透明の水色ドーム蓋（中に回る白い撹拌パドル）
    for (let y = 3; y <= 7; y++) {
      const hw = y === 3 ? 3 : (y === 4 ? 5 : 6);
      for (let x = 10 - hw; x <= 11 + hw; x++) {
        let col = y < 5 ? "c" : "B";
        if (x >= 14) col = "b";
        if (y === 3 && x < 10) col = "W";
        px(x, y, col);
      }
    }
    // 回るパドル
    const ring = [[-3, 0], [-2, -1], [0, -1], [2, -1], [3, 0], [2, 1], [0, 1], [-2, 1]];
    const p1 = ring[rot], p2 = ring[(rot + 4) % 8];
    px(10 + p1[0], 5 + p1[1], "W");
    px(11 + p2[0], 5 + p2[1], "c");
    px(10, 5, "W");

    // 側面の青い冷却ランプ
    px(10, 12, lamp ? "A" : "a");
    px(11, 12, lamp ? "a" : "k");
    px(10, 13, "d"); px(11, 13, "d");
    return canvas;
  };
})();
return icecreammaker_8bit;
},
function(){
const takoyakimaker_8bit = (() => {
  // たこ焼き器 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#0e101a", p: "#181a26", m: "#2e3246", l: "#525876",
    d: "#881420", r: "#ce2634", R: "#f44c4e", h: "#ff948a",
    o: "#ff5656", c: "#ffd6c6", W: "#ffffff", s: "#b8d0e8"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const led = (t % 16) < 12;

    // 赤い四角い本体ベース（下段）
    for (let y = 13; y <= 17; y++) {
      for (let x = 2; x <= 19; x++) {
        if (y === 17 && (x === 2 || x === 19)) continue;
        let col = "r";
        if (y === 13) col = "h";
        else if (y === 14) col = "R";
        else if (y >= 16 || x >= 18) col = "d";
        px(x, y, col);
      }
    }
    px(5, 15, led ? "o" : "d");
    px(6, 15, led ? "c" : "d");
    px(15, 15, "p"); px(16, 15, "m");

    // 上部の黒いプレート（12個の丸いくぼみ：4×3）
    for (let y = 7; y <= 13; y++) {
      const k = (y - 7) / 6;
      const xL = Math.round(3 - k * 1);
      const xR = Math.round(18 + k * 1);
      for (let x = xL; x <= xR; x++) {
        let col = y === 7 ? "l" : (y === 13 ? "k" : "m");
        px(x, y, col);
      }
    }
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const hx = 4 + c * 4;
        const hy = 8 + r * 2;
        px(hx, hy, "k"); px(hx + 1, hy, "p");
      }
    }
    // ふわりと立ち上る淡い湯気
    const steam = [
      [5, 6 - (Math.floor(t / 4) % 4)],
      [10, 6 - (Math.floor((t + 10) / 4) % 4)],
      [15, 6 - (Math.floor((t + 20) / 4) % 4)]
    ];
    for (let i = 0; i < steam.length; i++) {
      const [sx, sy] = steam[i];
      const sway = ((sy + i) % 2 === 0) ? 0 : 1;
      px(sx + sway, sy, sy <= 4 ? "s" : "W");
    }
    return canvas;
  };
})();
return takoyakimaker_8bit;
},
function(){
const sandwichpress_8bit = (() => {
  // ホットサンドメーカー 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1e2c", m: "#363a52", l: "#5e6686",
    d: "#881420", r: "#ce2634", R: "#f44c4e", p: "#ff948a",
    s: "#7e8aa8", S: "#cedaf0", W: "#ffffff", g: "#d6e0f0", y: "#ffc65c"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    let open = 0;
    if (t >= 4 && t < 10) open = 1;
    else if (t >= 10 && t < 18) open = 2;
    else if (t >= 18 && t < 24) open = 1;

    // 下部の黒い本体ベース
    for (let y = 13; y <= 17; y++) {
      for (let x = 3; x <= 18; x++) {
        if (y === 17 && (x === 3 || x === 18)) continue;
        let col = "m";
        if (y === 13) col = "l";
        else if (y >= 16 || x >= 17) col = "k";
        px(x, y, col);
      }
    }
    // 隙間から温かな光
    if (open > 0) {
      for (let x = 5; x <= 16; x++) px(x, 12, x % 2 === 0 ? "y" : "k");
    }

    // 上蓋（赤：少し持ち上がって戻る）
    const oy = -open;
    for (let y = 7 + oy; y <= 12 + oy; y++) {
      const k = (y - (7 + oy)) / 5;
      const xL = Math.round(4 - k * 1);
      const xR = Math.round(17 + k * 1);
      for (let x = xL; x <= xR; x++) {
        let col = "r";
        if (y === 7 + oy) col = x < 14 ? "p" : "R";
        else if (y === 8 + oy) col = "R";
        else if (y === 12 + oy || x === xR) col = "d";
        px(x, y, col);
      }
    }
    // 手前の銀の留め具（ロック）
    for (let y = 12; y <= 16; y++) {
      px(10, y, y === 12 ? "W" : "S");
      px(11, y, "s");
    }
    // 隙間から漏れる白い湯気2筋
    if (open > 0) {
      const s = Math.floor((t - 4) / 3) % 4;
      px(7, Math.max(2, 11 - s), s > 2 ? "g" : "W");
      px(7 + (s % 2), Math.max(1, 9 - s), "g");
      px(14, Math.max(2, 11 - ((s + 1) % 4)), "W");
      px(14 - (s % 2), Math.max(1, 9 - ((s + 1) % 4)), "g");
    }
    return canvas;
  };
})();
return sandwichpress_8bit;
},
function(){
const sodamaker_8bit = (() => {
  // 炭酸水メーカー 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#282c3e", g: "#525874", s: "#76829e", l: "#a4aec6", m: "#d6deee", w: "#f4f6fc", W: "#ffffff",
    d: "#58b0e4", b: "#92d6f8", c: "#cef2ff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const press = (t >= 2 && t < 10) ? 1 : 0;

    // 頂上の押しボタン（すっと沈む）
    px(9, 2 + press, "W"); px(10, 2 + press, "m"); px(11, 2 + press, "l");

    // 白い細身スタンド本体（上ヘッド・背面柱・ベース）
    for (let y = 3; y <= 7; y++) {
      for (let x = 6; x <= 14; x++) {
        if (y === 3 && (x === 6 || x === 14)) continue;
        px(x, y, y === 3 ? "W" : (x >= 13 ? "l" : (y === 7 ? "m" : "w")));
      }
    }
    for (let y = 8; y <= 17; y++) {
      for (let x = 11; x <= 14; x++) {
        px(x, y, x === 14 ? "l" : (x === 11 ? "m" : "w"));
      }
    }
    // ベース台座
    for (let y = 17; y <= 19; y++) {
      for (let x = 6; x <= 15; x++) {
        if (y === 19 && (x === 6 || x === 15)) continue;
        px(x, y, y === 17 && x < 11 ? "k" : (y === 19 || x === 15 ? "l" : "w"));
      }
    }

    // 透明ボトルと水色の水
    for (let y = 8; y <= 16; y++) {
      for (let x = 7; x <= 10; x++) {
        let col = y < 10 ? "c" : (x === 7 ? "c" : (x === 10 ? "d" : "b"));
        if (y === 8 && (x === 7 || x === 10)) col = "m";
        px(x, y, col);
      }
    }
    // ボトル内に湧き上がる細かい白い気泡
    if (t >= 4 && t <= 28) {
      const f = t - 4;
      const b1 = 15 - (f % 6);
      const b2 = 15 - ((f + 2) % 6);
      const b3 = 15 - ((f + 4) % 6);
      px(8, b1, "W");
      px(9, b2, "c");
      if (b3 < 15) px(8, b3, "W");
    }
    return canvas;
  };
})();
return sodamaker_8bit;
},
function(){
const stickvacuum_8bit = (() => {
  // コードレススティック掃除機 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#222230", d: "#4c2480", p: "#8444c6", P: "#ba7af0", l: "#e8c2ff",
    b: "#7ab8e0", B: "#b8e4fa",
    g: "#76829e", s: "#bac8e2", c: "#eaf2ff", W: "#ffffff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 24) + 24) % 24;
    const glide = Math.round(Math.sin((t / 24) * Math.PI * 2) * 1.1);
    const rot = Math.floor(t / 3) % 4;

    // 上部グリップ・バッテリー（紫）
    px(4, 3, "d"); px(5, 3, "p"); px(6, 3, "P");
    px(3, 4, "d"); px(4, 4, "p"); px(5, 4, "k");
    px(3, 5, "d"); px(4, 5, "P"); px(5, 5, "p");
    px(4, 6, "p"); px(5, 6, "d");

    // 透明ダスト室（中に小さな渦が回る）
    for (let y = 3; y <= 6; y++) {
      for (let x = 6; x <= 9; x++) {
        px(x, y, y === 3 ? "W" : (x === 9 ? "b" : "B"));
      }
    }
    const swirl = [[7, 4], [8, 4], [8, 5], [7, 5]];
    px(swirl[rot][0], swirl[rot][1], "W");
    px(swirl[(rot + 2) % 4][0], swirl[(rot + 2) % 4][1], "b");

    // 紫のサイクロン先端
    px(9, 7, "p"); px(10, 6, "P"); px(10, 7, "d");

    // 銀の細長いパイプ（ヘッドの滑りに追随）
    for (let i = 0; i <= 10; i++) {
      const k = i / 10;
      const sx = Math.round(9 + i * 0.7 + glide * k);
      const sy = 7 + i;
      if (sx >= 1 && sx <= 20 && sy <= 18) {
        px(sx, sy, i % 2 === 0 ? "c" : "s");
        px(sx + 1 <= 20 ? sx + 1 : sx, sy, "g");
      }
    }
    // 底の回転ブラシヘッド
    const hx = 14 + glide;
    for (let x = hx; x <= hx + 5; x++) {
      if (x >= 1 && x <= 20) {
        px(x, 18, x === hx || x === hx + 5 ? "p" : "P");
        px(x, 19, x % 2 === (t % 2) ? "s" : "k");
      }
    }
    return canvas;
  };
})();
return stickvacuum_8bit;
},
function(){
const windowrobot_8bit = (() => {
  // 窓拭きロボット 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#222636", d: "#444c66", s: "#a4aec6", l: "#d6deee", w: "#f4f6fc", W: "#ffffff",
    b: "#1858b2", c: "#42c2ff", C: "#cef8ff", m: "#90e2ff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const slideY = Math.round(Math.sin((t / 32) * Math.PI * 2) * 1.8);
    const glow = Math.sin((t / 32) * Math.PI * 4) > 0;
    const cy = 4 + slideY;

    // 上昇時のほのかな水色の軌跡
    if (Math.cos((t / 32) * Math.PI * 2) < 0 && cy + 14 <= 20) {
      px(6, cy + 14, "m");
      px(11, cy + 15 <= 20 ? cy + 15 : cy + 14, "C");
      px(15, cy + 14, "m");
    }

    // 白い角丸正方形の薄型ボディ（14×14）
    for (let dy = 0; dy < 14; dy++) {
      for (let dx = 0; dx < 14; dx++) {
        if ((dy === 0 || dy === 13) && (dx <= 1 || dx >= 12)) continue;
        if ((dy === 1 || dy === 12) && (dx === 0 || dx === 13)) continue;
        let col = "w";
        if (dy === 0 || (dx === 1 && dy < 8)) col = "W";
        else if (dy >= 12 || dx >= 12) col = "s";
        else if (dy === 11 || dx === 11) col = "l";
        px(4 + dx, cy + dy, col);
      }
    }
    // 左右の持ち手スリット
    for (let dy = 4; dy <= 9; dy++) {
      px(6, cy + dy, "d");
      px(15, cy + dy, "d");
    }
    // 上部の持ち手くぼみ
    for (let dx = 4; dx <= 9; dx++) px(4 + dx, cy + 3, "k");

    // 中央の青い電源ボタンと光
    for (let dy = 5; dy <= 8; dy++) {
      for (let dx = 5; dx <= 8; dx++) {
        if ((dy === 5 || dy === 8) && (dx === 5 || dx === 8)) continue;
        px(4 + dx, cy + dy, glow ? "c" : "b");
      }
    }
    px(10, cy + 6, glow ? "W" : "C");
    px(11, cy + 6, glow ? "C" : "c");
    return canvas;
  };
})();
return windowrobot_8bit;
},
function(){
const futoncleaner_8bit = (() => {
  // 布団クリーナー 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#222636", s: "#a4aec6", l: "#d6deee", w: "#f4f6fc", W: "#ffffff",
    d: "#2c92cc", c: "#62caf2", C: "#b0ecff",
    u: "#6622ac", U: "#b256ff", p: "#e8baff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const gx = Math.round(Math.sin((t / 32) * Math.PI * 2) * 1.4);
    const uv = Math.sin((t / 32) * Math.PI * 4) > 0;
    const ox = 3 + gx;

    // 底面の紫色の除菌ライト（光が脈打つ）
    for (let x = ox + 1; x <= ox + 13; x++) px(x, 14, uv ? "p" : "U");
    for (let x = ox; x <= ox + 14; x++) {
      if (x >= 1 && x <= 20) px(x, 15, x % 2 === 0 ? (uv ? "U" : "u") : "u");
    }

    // 流線型ハンディ本体（右向き・白と水色）
    const body = [
      "...WWWll.......",
      "..Wwwwll.......",
      "..Wwwlcccc.....",
      ".WwwwccCCcc....",
      ".WwwlcccCccc...",
      "wlllcllcCCCcd..",
      "kssssslllllld..",
      "ksssssssssssk.."
    ];
    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) {
        const ch = body[j][i];
        if (ch === ".") continue;
        const rx = ox + i;
        if (rx >= 1 && rx <= 20) px(rx, 6 + j, ch);
      }
    }
    // 持ち手アーチの抜け（光が通る小穴）
    px(ox + 4, 8, "k"); px(ox + 5, 8, "k");
    return canvas;
  };
})();
return futoncleaner_8bit;
}
]);
