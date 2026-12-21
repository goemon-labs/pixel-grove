window.pixelBatch("1951-8bit",[
function(){
const junglegym_8bit = (() => {
  // ジャングルジム　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#505478", S: "#788eb7", A: "#abc4e5", W: "#fffefb",
    E: "#bd1734", R: "#f33743", s: "#ff9462", H: "#883b20",
    G: "#ffc523", Y: "#ffed76", V: "#124135", U: "#43b746",
    L: "#b1ed58", b: "#1a54b2", c: "#198be8", d: "#55cdff"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function hbar(x, y, len, c1, c2) {
    for (let i = 0; i < len; i++) {
      dot(x + i, y, c1);
      dot(x + i, y + 1, c2);
    }
  }

  function vbar(x, y, len, c1, c2) {
    for (let j = 0; j < len; j++) {
      dot(x, y + j, c1);
      dot(x + 1, y + j, c2);
    }
  }

  function joint(x, y, glow) {
    dot(x, y, glow ? "W" : "A");
    dot(x + 1, y, glow ? "Y" : "S");
    dot(x, y + 1, glow ? "Y" : "S");
    dot(x + 1, y + 1, glow ? "G" : "B");
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 44;
    const dip = Math.round(1.0 * pulse(t, 3, 13, 17, 29));

    // 奥の一段（縦棒・横棒・斜めの奥行棒）
    vbar(6, 4, 12, "R", "E");
    vbar(12, 4, 12, "R", "E");
    vbar(18, 4, 12, "R", "E");
    hbar(6, 3, 14, "d", "c");
    hbar(6, 9, 14, "L", "U");

    // 奥行の斜め接続パイプ（緑・黄）
    for (let k = 1; k <= 2; k++) {
      for (const bx of [3, 9, 15]) {
        dot(bx + k, 7 - k, "U");
        dot(bx + k + 1, 7 - k, "V");
        dot(bx + k, 13 - k, "L");
        dot(bx + k + 1, 13 - k, "U");
      }
    }

    // 手前の二段（下段は青縦棒＋黄横棒、上段はたわむ赤横棒）
    vbar(3, 7 + dip, 6, "d", "b");
    vbar(9, 7 + dip, 6, "d", "b");
    vbar(15, 7 + dip, 6, "d", "b");
    vbar(3, 13, 6, "s", "E");
    vbar(9, 13, 6, "s", "E");
    vbar(15, 13, 6, "s", "E");

    hbar(3, 12, 14, "Y", "G");
    // 上段は中央が少し軽くたわむ
    for (let i = 0; i < 14; i++) {
      const sag = (i >= 4 && i <= 9) ? dip : 0;
      dot(3 + i, 6 + sag, "R");
      dot(3 + i, 7 + sag, "E");
    }

    // 丸い継ぎ手（上段3つが順番に光る）
    for (const [jx, jy] of [[3, 12], [9, 12], [15, 12]]) joint(jx, jy, false);
    const jxList = [3, 9, 15];
    for (let i = 0; i < 3; i++) {
      const flash = pulse(t, 4 + i * 9, 8 + i * 9, 11 + i * 9, 16 + i * 9);
      const jy = 6 + (i === 1 ? dip : 0);
      joint(jxList[i], jy, flash > 0.35);
      if (flash > 0.65) {
        dot(jxList[i], jy - 1, "Y");
        dot(jxList[i] + 1, jy - 1, "W");
      }
    }
    return canvas;
  };
})();
return junglegym_8bit;
},
function(){
const horizontalbar_8bit = (() => {
  // 鉄棒　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe",
    W: "#fffefb", M: "#7a1536", E: "#bd1734", R: "#f33743",
    P: "#ff7f7d", b: "#1a54b2", c: "#198be8", d: "#55cdff"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function post(x) {
    // 丸い赤いキャップ
    dot(x + 1, 3, "P");
    dot(x, 4, "P"); dot(x + 1, 4, "R"); dot(x + 2, 4, "E");
    dot(x, 5, "R"); dot(x + 1, 5, "E"); dot(x + 2, 5, "M");
    // 青い留め金
    dot(x, 6, "d"); dot(x + 1, 6, "c"); dot(x + 2, 6, "b");
    dot(x, 7, "c"); dot(x + 1, 7, "b"); dot(x + 2, 7, "b");
    dot(x, 8, "b"); dot(x + 1, 8, "b"); dot(x + 2, 8, "b");
    // 太い赤い支柱
    for (let y = 9; y <= 17; y++) {
      dot(x, y, "P"); dot(x + 1, y, "R"); dot(x + 2, y, "E");
    }
    dot(x, 18, "R"); dot(x + 1, 18, "E"); dot(x + 2, 18, "M");
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 44;
    const load = 1.4 * pulse(t, 2, 14, 17, 25) - 0.6 * pulse(t, 25, 29, 30, 36);
    const shineX = 4 + Math.floor((t / 44) * 16);

    post(2);
    post(17);

    // 両端は留め金に固定したまま、中央だけ軽くしなって光が横切る銀の丸棒
    for (let x = 5; x <= 16; x++) {
      const u = (x - 10.5) / 6.5;
      const dip = Math.round(load * Math.max(0, 1 - u * u));
      const lit = Math.abs(x - shineX) <= 1;
      dot(x, 6 + dip, lit ? "W" : "C");
      dot(x, 7 + dip, lit ? "C" : "A");
      dot(x, 8 + dip, "S");
    }
    // 留め金の銀接続部
    dot(4, 6, "W"); dot(4, 7, "A"); dot(4, 8, "S");
    dot(17, 6, "C"); dot(17, 7, "S"); dot(17, 8, "B");
    return canvas;
  };
})();
return horizontalbar_8bit;
},
function(){
const sandbox_8bit = (() => {
  // 砂場　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#7e3823", J: "#ab4e27", O: "#cd702f", T: "#ec9345",
    G: "#f5ac48", Y: "#ffe797", I: "#ffd680", F: "#fff1bd"
  };

  // 斜め上から見た木枠
  const box = [
    "..TTTTTTTTTTTTTTTT..",
    ".TOOOOOOOOOOOOOOOOO.",
    ".TOIIIIIIIIIIIIIIOT.",
    ".TOIIIIIIIIIIIIIIOT.",
    ".TOIIIIIIIIIIIIIIOT.",
    ".TOIIIIIIIIIIIIIIOT.",
    ".TOIIIIIIIIIIIIIIOT.",
    ".TOIIIIIIIIIIIIIIOT.",
    ".TOIIIIIIIIIIIIIIOT.",
    ".TOIIIIIIIIIIIIIIOT.",
    ".TTTTTTTTTTTTTTTTTT.",
    ".OOOOHJOOOOOOJHJOOO.",
    ".JJJJHJOOOOOOJHJJJJ.",
    ".HHHHHHHHHHHHHHHHHH."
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
    const fall = pulse(t, 2, 20, 29, 47);

    paint(box, 1, 4);

    // 砂の小さな盛り上がり（左）
    const moundH = Math.round(3 - 1.5 * fall);
    for (let j = 0; j < moundH; j++) {
      const span = 3 - j;
      for (let i = -span; i <= span; i++) {
        dot(8 + i, 10 - j, j === moundH - 1 ? "F" : j === 1 ? "Y" : "G");
      }
    }
    dot(6, 11, "G"); dot(7, 11, "I"); dot(8, 11, "Y"); dot(9, 11, "I"); dot(10, 11, "T");

    // 浅いくぼみ（右・崩れた砂で埋まってまた戻る）
    if (fall < 0.72) {
      const rx = fall < 0.35 ? 2 : 1;
      for (let i = -rx; i <= rx; i++) {
        dot(14 + i, 11, Math.abs(i) === rx ? "T" : "O");
      }
      dot(14, 12, fall < 0.35 ? "O" : "T");
      dot(13, 10, "G"); dot(14, 10, "G"); dot(15, 10, "G");
    } else {
      dot(13, 11, "G"); dot(14, 11, "Y"); dot(15, 11, "G");
    }

    // さらさら崩れる砂粒
    for (let i = 0; i < 4; i++) {
      const u = (t - i * 4) / 14;
      if (u >= 0 && u < 1) {
        const sx = 9 + Math.round(5 * u);
        const sy = 9 + Math.round(3 * u);
        dot(sx, sy, i % 2 ? "F" : "Y");
      }
    }
    return canvas;
  };
})();
return sandbox_8bit;
},
function(){
const streetbin_8bit = (() => {
  // 公共ごみ箱　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241628", D: "#403048", B: "#575677", S: "#818db3",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa", Y: "#fff18b",
    V: "#12433e", N: "#0f7951", U: "#2bbb66", L: "#85e573",
    X: "#2dd1c5"
  };

  // 丸い頭の緑の据え置きごみ箱（記号なし）
  const shell = [
    "...UUUULLUU...",
    "..UULWWYLLUN..",
    ".UULLLLLLUUUN.",
    ".UNKKKKKKKKNU.",
    "UNUKKKKKKKKUNV",
    "UNUKKKKKKKKUNV",
    "UNUKKKKKKKKUNV",
    ".UXLLLLLLXXNV.",
    ".UNUUUUUUUUNV.",
    ".UNLVULVULVNV.",
    ".UNLVULVULVNV.",
    ".UNLVULVULVNV.",
    ".UNLVULVULVNV.",
    ".UNLVULVULVNV.",
    ".UNUUUUUUUUNV.",
    "..VVNNNNNNVV..",
    "..VVVVVVVVVV.."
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
    const push = pulse(t, 3, 13, 19, 28);
    const rebound = pulse(t, 28, 32, 33, 40);
    const h = Math.max(1, Math.round(3 * (1 - 0.65 * push - 0.18 * rebound)));

    paint(shell, 4, 2);

    // 投入口の銀の押しぶた（奥へ揺れて細く閉じる）
    for (let j = 0; j < h; j++) {
      for (let x = 7; x <= 14; x++) {
        dot(x, 6 + j, j === 0 ? (x < 11 ? "W" : "C") : j === 1 ? "A" : "S");
      }
    }
    // 左右の取り付け軸ピン
    dot(6, 6, "W"); dot(6, 7, "S");
    dot(15, 6, "A"); dot(15, 7, "B");
    return canvas;
  };
})();
return streetbin_8bit;
},
function(){
const towercrane_8bit = (() => {
  // タワークレーン　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", E: "#bd1734", R: "#f33743", H: "#883b20",
    J: "#ad531d", O: "#d97a12", G: "#ffc523", Y: "#ffed76",
    a: "#1b2b61", c: "#198be8", d: "#55cdff"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = frame % 52;
    const travel = pulse(t, 2, 18, 27, 47);
    const down = pulse(t, 8, 23, 25, 39);
    const tx = 14 + Math.round(5 * travel);
    const hy = 12 + Math.round(6 * down);
    const sway = Math.round(1.2 * Math.sin(t * Math.PI / 8) * pulse(t, 2, 12, 42, 51));

    // 上部の三角塔と赤い警告灯
    dot(7, 2, "R"); dot(8, 2, "Y");
    dot(7, 3, "Y"); dot(8, 3, "G");
    dot(6, 4, "S"); dot(7, 4, "Y"); dot(8, 4, "G"); dot(9, 4, "S");
    dot(4, 5, "A"); dot(7, 5, "Y"); dot(8, 5, "G"); dot(12, 5, "A");
    dot(15, 5, "S"); dot(18, 5, "S");

    // 水平の長い黄色い腕（ジブ）
    for (let x = 2; x <= 21; x++) {
      dot(x, 6, "Y");
      dot(x, 7, x % 3 === 1 ? "H" : "G");
    }

    // 左の重り（カウンターウェイト）
    for (let x = 2; x <= 5; x++) {
      dot(x, 8, "C");
      dot(x, 9, "S");
      dot(x, 10, "B");
    }

    // 小さな運転室（青い窓）
    dot(9, 8, "G"); dot(10, 8, "G"); dot(11, 8, "O");
    dot(9, 9, "d"); dot(10, 9, "c"); dot(11, 9, "a");
    dot(9, 10, "c"); dot(10, 10, "a"); dot(11, 10, "a");

    // 黄色い格子柱
    for (let y = 8; y <= 19; y++) {
      dot(7, y, "Y");
      dot(9, y, "G");
      if ((y % 3) === 0) dot(8, y, "H");
      else if ((y % 3) === 1) dot(8, y, "O");
    }
    // 台座
    for (let x = 6; x <= 10; x++) {
      dot(x, 20, "Y");
      dot(x, 21, "H");
    }

    // 吊り金具（トロリー）
    dot(tx, 8, "S"); dot(tx + 1, 8, "B");

    // ワイヤーと揺れる黒いフック
    const wireLen = Math.max(1, hy - 9);
    for (let i = 0; i <= wireLen; i++) {
      const wx = Math.round(tx + (sway * i) / wireLen);
      dot(wx, 9 + i, "K");
    }
    const hx = tx + sway;
    dot(hx, hy, "K");
    dot(hx - 1, hy + 1, "K");
    dot(hx, hy + 2, "K");
    dot(hx + 1, hy + 2, "K");
    dot(hx + 1, hy + 1, "B");
    return canvas;
  };
})();
return towercrane_8bit;
},
function(){
const subwayentrance_8bit = (() => {
  // 地下鉄の入口　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", Y: "#fff18b",
    F: "#fff4d0", a: "#15295e", b: "#1552af", c: "#148cef",
    d: "#4dcfff", n: "#a6f2ff"
  };

  // 青いひさし
  const roof = [
    ".bddddnnnnnnnddddb",
    "acddddnnnnnnndddca",
    "acccccccccccccccca",
    "abbbbbbbbbbbbbbbba"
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
    const t = frame % 52;
    const light = pulse(t, 2, 8, 28, 46);

    // 青いひさし
    paint(roof, 2, 2);

    // 両側壁と暗い地下開口部
    for (let y = 6; y <= 18; y++) {
      dot(3, y, "A"); dot(4, y, "S");
      dot(17, y, "S"); dot(18, y, "B");
      for (let x = 5; x <= 16; x++) {
        dot(x, y, y < 11 ? "K" : "D");
      }
    }
    // 天井の横長照明
    for (let x = 6; x <= 15; x++) {
      dot(x, 7, light > 0.35 ? "Y" : "S");
      dot(x, 8, light > 0.65 ? "W" : "B");
    }

    // 奥から手前へ下る階段（照明に合わせて順に明るくなる）
    for (let i = 0; i < 5; i++) {
      const y = 10 + i * 2;
      const stage = pulse(t, 6 + i * 2, 12 + i * 2, 27 + i * 2, 42 + i * 2);
      const topC = stage > 0.65 ? "F" : stage > 0.2 ? "C" : "S";
      const frontC = stage > 0.2 ? "A" : "D";
      for (let x = 5; x <= 16; x++) {
        dot(x, y, topC);
        dot(x, y + 1, frontC);
      }
    }

    // 両脇の低い銀の手すり（斜めに手前へ降りる立体感）
    for (let i = 0; i < 6; i++) {
      const lx = 5 - Math.floor(i * 0.45);
      const rx = 16 + Math.floor(i * 0.45);
      const ry = Math.round(9 + i * 1.6);
      dot(lx, ry, "W"); dot(lx, ry + 1, "B");
      dot(rx, ry, "C"); dot(rx, ry + 1, "B");
      if (i >= 1 && i <= 4) {
        dot(lx + 1, ry + 1, "S");
        dot(rx - 1, ry + 1, "S");
      }
    }
    // 手すり支柱
    dot(2, 18, "B"); dot(2, 19, "B");
    dot(19, 18, "B"); dot(19, 19, "B");
    return canvas;
  };
})();
return subwayentrance_8bit;
},
function(){
const satellitedish_8bit = (() => {
  // パラボラアンテナ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#302d4f", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", c: "#148cef", d: "#4dcfff"
  };

  // 青灰色の支柱と台座（堂々とした大きさ）
  const stand = [
    "...SB...",
    "..ASSB..",
    "..ASSB..",
    "..ASSB..",
    "..ASSB..",
    ".CCSSAA.",
    "ASSSSSAB",
    "BBBBBBBB"
  ];

  // 右上に開く丸い白い放物面の皿＋三本の細い腕＋水色の受信部
  const dish = [
    "..C..SS...........",
    ".CWCAAAA...S......",
    "CWWAAAASS....S....",
    "CWWAAASSS....ScW..",
    "CWAAASSSS...SSdcB.",
    "CAASSSSSS..SS.dc..",
    ".ASSSSB...S...d...",
    ".BSSSB..SS........",
    "..BBBBSS..........",
    "...BBB............"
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
    const t = frame % 52;
    const sweep = pulse(t, 2, 16, 20, 41);
    const angle = 0.24 * sweep - 0.12;

    // 支柱と台座
    paint(stand, 4, 12);

    // 仰角を変える丸い放物面皿＋3本の細い腕＋受信部
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const px = 8, py = 11;
    const w = dish[0].length, h = dish.length;
    for (let y = 1; y <= 18; y++) {
      for (let x = 1; x <= 20; x++) {
        const dx = x - px, dy = y - py;
        const i = Math.round(cos * dx + sin * dy + 6);
        const j = Math.round(-sin * dx + cos * dy + 6);
        if (i >= 0 && i < w && j >= 0 && j < h && dish[j][i] !== ".") {
          dot(x, y, dish[j][i]);
        }
      }
    }
    return canvas;
  };
})();
return satellitedish_8bit;
},
function(){
const elevatordoor_8bit = (() => {
  // エレベーターの扉　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#302d4f", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", P: "#ff7f7d", G: "#ffbf24",
    U: "#43b746", L: "#b1ed58", Z: "#008c9a"
  };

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
    const gap = Math.round(4 * pulse(t, 7, 18, 26, 37));
    const lit = t >= 3 && t < 39;

    // 銀色のエレベーター枠
    for (let y = 2; y <= 19; y++) {
      for (let x = 3; x <= 18; x++) {
        if (y >= 6 && y <= 17 && x >= 5 && x <= 15) continue;
        const c = y === 2 ? "C" : y === 19 ? "B" : x === 3 ? "A" : x === 18 ? "B" : "S";
        dot(x, y, c);
      }
    }
    // 上部のパネルと緑の三角到着灯
    for (let x = 8; x <= 12; x++) {
      dot(x, 3, "D"); dot(x, 4, "D");
    }
    dot(10, 3, lit ? "L" : "Z");
    dot(9, 4, lit ? "U" : "Z");
    dot(10, 4, lit ? "L" : "Z");
    dot(11, 4, lit ? "U" : "Z");

    // 右脇の小さな呼び出しボタン
    dot(17, 10, "G");
    dot(17, 12, "P");

    // 奥の暗いエレベーター内と銀色の手すり
    for (let y = 6; y <= 17; y++) {
      for (let x = 5; x <= 15; x++) {
        dot(x, y, y === 12 ? "C" : y === 13 ? "A" : y < 9 ? "D" : y > 15 ? "B" : "D");
      }
    }
    // 内壁の明るい縦グラデーション
    for (let y = 7; y <= 11; y++) {
      for (let x = 6; x <= 14; x++) dot(x, y, "B");
    }
    for (let x = 6; x <= 14; x++) {
      dot(x, 12, "W"); dot(x, 13, "S");
    }

    // 両開きの銀の扉（斜め光沢入り）
    for (let y = 6; y <= 17; y++) {
      for (let i = 0; i < 6; i++) {
        const lx = 5 + i - gap;
        if (lx >= 5 && lx <= 10) {
          const gloss = (lx + y) % 7 === 0 || lx === 5;
          dot(lx, y, y === 17 ? "B" : i === 5 ? "D" : gloss ? "C" : "A");
        }
        const rx = 11 + i + gap;
        if (rx >= 11 && rx <= 15) {
          const gloss = (rx + y) % 7 === 0;
          dot(rx, y, y === 17 ? "B" : i === 0 ? "D" : gloss ? "C" : "A");
        }
      }
    }
    // 下の敷居
    for (let x = 5; x <= 15; x++) dot(x, 18, "A");
    return canvas;
  };
})();
return elevatordoor_8bit;
},
function(){
const rubberboat_8bit = (() => {
  // ゴムボート　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", R: "#f33743", H: "#883b20",
    J: "#ad531d", O: "#ed5512", T: "#ff8120", G: "#ffbb41",
    I: "#ffe1ab"
  };

  // 右向きで斜め上から見たオレンジのゴムボート
  const boat = [
    ".......TTTTTJJ...",
    "...TTTGGGGGGTTT..",
    "..TGGKKGGGGGGTTO.",
    ".TGTTTTKKKKKKKTO.",
    ".TGIIIIIIIIIIITOO",
    ".OGTKKIIGGIIKKTO.",
    "..OOTTTGGGGTTTJJ.",
    "...OOOOOOOOOOJJ..",
    "....JJJJJJJJJ...."
  ];

  // 小型の船外機
  const motor = [
    "BAA",
    "DSB",
    "DRD",
    "DS.",
    "SB.",
    "BS.",
    "BD."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function tiltPaint(rows, px, py, cx, cy, angle, dyOff = 0) {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const w = rows[0].length, h = rows.length;
    for (let y = 1; y <= 20; y++) {
      for (let x = 1; x <= 20; x++) {
        const dx = x - cx;
        const dy = y - cy - dyOff;
        const i = Math.round(cos * dx + sin * dy + cx - px);
        const j = Math.round(-sin * dx + cos * dy + cy - py);
        if (i >= 0 && i < w && j >= 0 && j < h && rows[j][i] !== ".") {
          dot(x, y, rows[j][i]);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 44;
    const wave = Math.sin(t * Math.PI / 22);
    const angle = -0.14 * wave;
    const vib = (t % 4 < 2) ? 0 : -1;

    // 振動する小型船外機
    tiltPaint(motor, 2, 6, 11, 11, angle, vib);
    // 船首が持ち上がるオレンジのゴムボート
    tiltPaint(boat, 3, 7, 11, 11, angle, 0);
    return canvas;
  };
})();
return rubberboat_8bit;
},
function(){
const rollercoaster_8bit = (() => {
  // ジェットコースター　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", G: "#ffc523", Y: "#ffed76",
    a: "#1b2b61", b: "#1a54b2", c: "#198be8"
  };

  // 背の高い二列の座席＋赤い先頭車両＋小さな車輪
  const car = [
    ".aa....aa........",
    ".bcD...bcD.......",
    ".baD...baD.......",
    ".baD...baD.......",
    ".baD...baD.......",
    "PWWWWPPPPPPPRRM..",
    "PRRRRRRRRRRRGRPM.",
    "RGGGGGGGGGGGRRRM.",
    "RRRRRRRRRRRRREEM.",
    ".EEEEEEEEEEEEEM..",
    "..ASB..SSS..ASB..",
    "..SBD..DDD..SBD.."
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
    const t = frame % 52;
    const lock = pulse(t, 1, 9, 37, 49);
    const dip = pulse(t, 10, 21, 24, 38);
    const angle = 0.22 * dip;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const cx = 11, cy = 12;

    // 車両本体（前のめりに傾く）
    const w = car[0].length, h = car.length;
    for (let y = 1; y <= 20; y++) {
      for (let x = 1; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const i = Math.round(cos * dx + sin * dy + cx - 3);
        const j = Math.round(-sin * dx + cos * dy + cy - 5);
        if (i >= 0 && i < w && j >= 0 && j < h && car[j][i] !== ".") {
          dot(x, y, car[j][i]);
        }
      }
    }

    // 黄色い安全バー（二列とも降りてロックされる）
    const barAngle = angle + 0.85 * lock - 0.35;
    for (const bx0 of [6, 12]) {
      const rx = bx0 - cx, ry = 10 - cy;
      const px = cx + cos * rx - sin * ry;
      const py = cy + sin * rx + cos * ry;
      for (let s = 0; s <= 4; s++) {
        const u = px + Math.sin(barAngle) * s;
        const v = py - Math.cos(barAngle) * s;
        dot(u, v, s === 4 ? "Y" : "G");
        dot(u + 1, v, "G");
      }
    }
    return canvas;
  };
})();
return rollercoaster_8bit;
}
]);
