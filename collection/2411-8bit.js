window.pixelBatch("2411-8bit",[
function(){
const dullahan_8bit = (() => {
  // デュラハン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#12101f", d: "#232436", m: "#3c3e59", l: "#5e6287", h: "#8f96bd",
    c: "#1f4978", C: "#3074a8", q: "#5aa4cf",
    b: "#1855c9", B: "#3ea6ff", n: "#9beeff", W: "#ffffff", v: "#141f38"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const torso = [
    ".dmmvvmm.",
    "dlmmBmmd.",
    ".dmmBmmd.",
    ".dmmlmmd.",
    "..dmmmd.."
  ];
  const legs = [
    ".dmmd.dmd.",
    ".dmmd.dmd.",
    ".dkkd.dkkd"
  ];
  const heldHelm = [
    "..B..",
    ".lnW.",
    "lBknW",
    ".lkW."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const sy = Math.sin(a) > 0.45 ? -1 : 0;
    const cw = Math.sin(a - 0.9) > 0.35 ? 1 : (Math.sin(a - 0.9) < -0.35 ? -1 : 0);
    const fl = (t % 12) < 6 ? 1 : 0;
    const gl = Math.sin(a * 2) > 0 ? "W" : "n";

    // 青みがかったマント
    for (let j = 0; j < 7; j++) {
      const sh = j > 3 ? -cw : 0;
      dot(6 + sh - (j > 5 ? 1 : 0), 10 + j, "c");
      dot(7 + sh, 10 + j, "C");
      dot(8 + sh, 10 + j, j % 2 ? "q" : "C");
    }
    // 脚と靴
    paint(legs, 7, 16);
    // 胴体（首なし黒鎧）
    paint(torso, 7, 9 + sy);
    // 奥の腕
    dot(15, 10 + sy, "d"); dot(16, 11 + sy, "m"); dot(16, 12 + sy, "d");
    // 首元の青い鬼火（ゆらめく）
    dot(9, 8 + sy, "b"); dot(10, 8 + sy, "B"); dot(11, 8 + sy, "n"); dot(12, 8 + sy, "B");
    dot(9, 7 + sy, "B"); dot(10, 7 + sy, "W"); dot(11, 7 + sy, "n"); dot(12, 7 + sy, "b");
    dot(10, 6 + sy, fl ? "n" : "B"); dot(11, 6 + sy, "W");
    dot(10 + fl, 5 + sy, "n"); dot(11 - fl, 4 + sy, "B");
    dot(10 + fl, 3 + sy, "b");
    // 脇に抱えた青白く光る兜頭
    paint(heldHelm, 11, 10 + sy);
    dot(13, 12 + sy, "B"); dot(14, 12 + sy, gl); dot(15, 12 + sy, "n");
    // 手前の腕で兜を抱える
    dot(6, 9 + sy, "h"); dot(7, 10 + sy, "l"); dot(6, 11 + sy, "m");
    dot(7, 12 + sy, "l"); dot(8, 13 + sy, "l"); dot(9, 13 + sy, "m");
    dot(10, 13 + sy, "h"); dot(11, 13 + sy, "l");
    return canvas;
  };
})();
return dullahan_8bit;
},
function(){
const harpy_8bit = (() => {
  // ハーピー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#251728", b: "#4e2a1e", m: "#7d462e", o: "#b56e40", l: "#e3a261",
    s: "#8c5136", S: "#c67d54", f: "#efb182", F: "#ffe0ba",
    g: "#9e681c", G: "#dfa52e", y: "#ffe066", Y: "#fff8ad",
    r: "#82182b", R: "#cc2d43", q: "#ff6f78"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const head = [
    ".Rq..R.",
    ".gyyGy.",
    "gyyYGG.",
    "gGFFfF.",
    ".gFFqF.",
    "..sFS.."
  ];
  const body = [
    "..SFf..",
    ".oSffo.",
    ".moloo.",
    "bmolmb."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const flap = Math.sin(a * 2);
    const bob = Math.round(-Math.cos(a * 2) * 1.0);
    const wy = flap > 0.35 ? 1 : (flap < -0.35 ? -1 : 0);
    const lag = Math.sin(a * 2 - 0.8) > 0.35 ? 1 : 0;
    const blink = t >= 34 && t <= 36;

    // 尾羽
    dot(8, 13 + bob, "m"); dot(7, 13 + bob, "b"); dot(6, 14 + bob + lag, "m");
    dot(7, 14 + bob + lag, "o"); dot(8, 14 + bob, "l"); dot(5, 14 + bob + lag, "b");
    // 奥の翼（肩にしっかり接続）
    dot(12, 9 + bob, "o"); dot(13, 8 + bob, "o"); dot(14, 8 + bob + wy, "l");
    dot(15, 7 + bob + wy, "o"); dot(16, 6 + bob + wy, "l"); dot(17, 6 + bob + wy, "o");
    dot(17, 7 + bob + wy, "m"); dot(16, 8 + bob + wy, "b"); dot(15, 9 + bob + wy, "m");
    dot(14, 9 + bob + wy, "o"); dot(13, 9 + bob, "m");
    // 鳥の鉤爪脚
    dot(10, 13 + bob, "G"); dot(10, 14 + bob, "G"); dot(10, 15 + bob + lag, "g");
    dot(10, 16 + bob + lag, "G"); dot(11, 16 + bob + lag, "y"); dot(12, 16 + bob + lag, "g");
    dot(12, 13 + bob, "G"); dot(12, 14 + bob, "G"); dot(13, 15 + bob + lag, "g");
    dot(13, 16 + bob + lag, "G"); dot(14, 16 + bob + lag, "y"); dot(15, 16 + bob + lag, "g");
    // 胴体と羽スカート
    paint(body, 8, 9 + bob);
    // 後ろ髪（遅れて揺れる）
    dot(8, 5 + bob, "g"); dot(7, 6 + bob + lag, "G"); dot(8, 6 + bob, "y");
    // 頭と赤い羽飾り
    paint(head, 8, 3 + bob);
    // 目（まばたき）
    if (blink) {
      dot(12, 6 + bob, "k"); dot(13, 6 + bob, "k");
    } else {
      dot(12, 6 + bob, "k"); dot(12, 5 + bob, "Y");
    }
    // 手前の大きな翼腕（肩から連続接続）
    dot(9, 9 + bob, "l"); dot(8, 9 + bob, "o"); dot(7, 9 + bob, "l");
    dot(7, 8 + bob + wy, "o"); dot(6, 8 + bob + wy, "l"); dot(5, 7 + bob + wy, "o");
    dot(4, 6 + bob + wy, "l"); dot(3, 6 + bob + wy, "o"); dot(3, 7 + bob + wy, "m");
    dot(4, 7 + bob + wy, "o"); dot(4, 8 + bob + wy, "m"); dot(5, 8 + bob + wy, "o");
    dot(6, 9 + bob + wy, "m"); dot(5, 9 + bob + wy, "b"); dot(7, 10 + bob, "b");
    dot(8, 10 + bob, "m");
    return canvas;
  };
})();
return harpy_8bit;
},
function(){
const cyclops_8bit = (() => {
  // サイクロプス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#231b26", d: "#4d3f3c", m: "#736158", l: "#9c8678", h: "#c9b4a2",
    b: "#40251c", B: "#6e3f28", t: "#9e623d",
    g: "#9e7314", y: "#ebb926", Y: "#fff06b", W: "#fffef5"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const body = [
    "...dmllhhmd...",
    "..dmllhhllmd..",
    ".dmmlmllmlmmd.",
    ".dmllmlbmllmd.",
    "..dmmmlmlbmmd.",
    "..dmmllmmbmd..",
    "...dBBbBBBd..."
  ];
  const legs = [
    ".BBBBBBBBb.",
    ".dml..dmd..",
    ".dml..dmd..",
    ".dmd..dmd..",
    "dmmd..dmmd."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const sy = Math.sin(a) > 0.4 ? -1 : 0;
    const arm = Math.sin(a - 0.5) > 0.4 ? 1 : (Math.sin(a - 0.5) < -0.4 ? -1 : 0);
    const blink = t >= 26 && t <= 31;

    // 脚と革の腰巻き
    paint(legs, 6, 15);
    // 革ベルトと留め具
    dot(11, 14, "y"); dot(12, 14, "g");
    // 大きな体と斜めベルト
    paint(body, 4, 8 + sy);
    // 頭と額の中央の大きな黄色い一つ目
    dot(8, 3 + sy, "d"); dot(9, 3 + sy, "m"); dot(10, 3 + sy, "l"); dot(11, 3 + sy, "l"); dot(12, 3 + sy, "m");
    dot(7, 4 + sy, "m"); dot(8, 4 + sy, "l"); dot(9, 4 + sy, "h"); dot(10, 4 + sy, "B"); dot(11, 4 + sy, "B"); dot(12, 4 + sy, "B"); dot(13, 4 + sy, "m");
    dot(7, 5 + sy, "d"); dot(8, 5 + sy, "m"); dot(9, 5 + sy, "l"); dot(13, 5 + sy, "l"); dot(14, 5 + sy, "d");
    dot(7, 6 + sy, "d"); dot(8, 6 + sy, "l"); dot(9, 6 + sy, "m"); dot(13, 6 + sy, "l"); dot(14, 6 + sy, "d");
    dot(8, 7 + sy, "d"); dot(9, 7 + sy, "m"); dot(10, 7 + sy, "W"); dot(11, 7 + sy, "k"); dot(12, 7 + sy, "W"); dot(13, 7 + sy, "W"); dot(14, 7 + sy, "d");
    // 大きな黄色い一つ目（大きく瞬き）
    if (blink) {
      dot(10, 5 + sy, "k"); dot(11, 5 + sy, "k"); dot(12, 5 + sy, "k");
      dot(10, 6 + sy, "d"); dot(11, 6 + sy, "d"); dot(12, 6 + sy, "d");
    } else {
      dot(10, 5 + sy, "Y"); dot(11, 5 + sy, "k"); dot(12, 5 + sy, "y");
      dot(10, 6 + sy, "y"); dot(11, 6 + sy, "k"); dot(12, 6 + sy, "y");
    }
    // 奥の太い腕
    dot(16, 10 + sy, "m"); dot(17, 11 + sy - arm, "m"); dot(17, 12 + sy - arm, "d");
    dot(17, 13 + sy - arm, "m"); dot(18, 13 + sy - arm, "d");
    // 手前の太い腕
    dot(4, 10 + sy, "l"); dot(5, 10 + sy, "h");
    dot(4, 11 + sy + arm, "l"); dot(5, 11 + sy + arm, "m");
    dot(4, 12 + sy + arm, "l"); dot(5, 12 + sy + arm, "d");
    dot(4, 13 + sy + arm, "m"); dot(5, 13 + sy + arm, "m"); dot(5, 14 + sy + arm, "d");
    return canvas;
  };
})();
return cyclops_8bit;
},
function(){
const troll_8bit = (() => {
  // トロール　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1d211d", d: "#354a2e", m: "#52703f", g: "#789e52", l: "#a8cc78",
    b: "#453528", B: "#6b533b", t: "#967653",
    w: "#dbd6cc", W: "#fffcf5", e: "#ffdf3b"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const hunch = [
    "...m.l.m...",
    "..mglglgm..",
    ".dmgllggmd.",
    "dmglgggmmd.",
    "dmmggmmggd.",
    ".dmgggmmd..",
    ".dmmggmmd.."
  ];
  const head = [
    ".dmggd.",
    "dmglged",
    "mggkmgd",
    "dmkwkw.",
    ".dkWWd."
  ];
  const legs = [
    "bBttbBBb.",
    "dgm..dmd.",
    "dgm..dmd.",
    "dgm..dmd.",
    "dgmd.dmmd"
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const sy = Math.sin(a) > 0.35 ? 1 : 0;
    const arm = Math.sin(a - 0.5) > 0.35 ? 1 : (Math.sin(a - 0.5) < -0.35 ? -1 : 0);
    const blink = t >= 34 && t <= 36;

    // 脚と腰布（y=15..19）
    paint(legs, 6, 15);
    // 苔色の前傾した大きな背中と腹（y=3..14）
    paint(hunch, 4, 3 + sy);
    for (let y = 10 + sy; y <= 14; y++) {
      dot(7, y, "d"); dot(8, y, "m"); dot(9, y, "g"); dot(10, y, "g");
      dot(11, y, "m"); dot(12, y, "d");
    }
    // 前へ突き出た頭と白い下牙
    paint(head, 11, 5 + sy);
    if (blink) {
      dot(15, 6 + sy, "k"); dot(16, 6 + sy, "k");
    } else {
      dot(16, 6 + sy, "e"); dot(15, 6 + sy, "k");
    }
    dot(15, 8 + sy, "W"); dot(16, 8 + sy, "w");
    dot(17, 8 + sy, "W"); dot(17, 7 + sy, "w");
    // 奥の長い腕（前後に揺れる）
    dot(13, 10 + sy, "m"); dot(14, 10 + sy, "g");
    dot(15 + arm, 11 + sy, "g"); dot(15 + arm, 12 + sy, "m");
    dot(15 + arm, 13 + sy, "g"); dot(15 + arm, 14 + sy, "m"); dot(16 + arm, 14 + sy, "d");
    if (arm === 1) dot(15, 11 + sy, "m");
    if (arm === -1) dot(14, 11 + sy, "m");
    // 手前の長い腕（肩から太く下がる）
    dot(4, 9 + sy, "g"); dot(5, 9 + sy, "l"); dot(6, 9 + sy, "m");
    dot(4 - arm, 10 + sy, "g"); dot(5 - arm, 10 + sy, "m");
    dot(4 - arm, 11 + sy, "l"); dot(5 - arm, 11 + sy, "m");
    dot(4 - arm, 12 + sy, "g"); dot(5 - arm, 12 + sy, "d");
    dot(5 - arm, 13 + sy, "g"); dot(6 - arm, 13 + sy, "m");
    dot(5 - arm, 14 + sy, "l"); dot(6 - arm, 14 + sy, "d");
    dot(5 - arm, 15 + sy, "g"); dot(6 - arm, 15 + sy, "d");
    return canvas;
  };
})();
return troll_8bit;
},
function(){
const imp_8bit = (() => {
  // インプ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1d1221", d: "#6e1628", m: "#b02438", r: "#e6424a", l: "#ff8c78",
    w: "#231c30", W: "#3d3152", v: "#645282",
    h: "#9e8b76", H: "#e0d3bc", c: "#fffdf2", e: "#ffd933"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const head = [
    "hH...Hh",
    ".HrrrH.",
    "mrllrm.",
    "mreker.",
    ".mkmrm.",
    "..dmd.."
  ];
  const torso = [
    ".mrr.",
    "mrll.",
    "drrd.",
    ".d.d."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);
    const t = ((frame % 36) + 36) % 36;
    const a = t * Math.PI * 2 / 36;
    const flap = Math.sin(a * 3);
    const bob = Math.round(-Math.cos(a * 3) * 1.0);
    const wy = flap > 0.3 ? 1 : (flap < -0.3 ? -1 : 0);
    const tw = Math.sin(a * 2) > 0.35 ? -1 : (Math.sin(a * 2) < -0.35 ? 1 : 0);
    const blink = t >= 22 && t <= 24;

    // 矢尻の長い尻尾（連続接続して跳ねる）
    dot(8, 12 + bob, "m"); dot(7, 13 + bob, "r"); dot(6, 13 + bob, "m");
    dot(5, 13 + bob, "r"); dot(5, 12 + bob + tw, "r"); dot(4, 12 + bob + tw, "m");
    dot(4, 11 + bob + tw, "d"); dot(3, 11 + bob + tw, "r");
    dot(3, 10 + bob + tw, "r"); dot(3, 12 + bob + tw, "m"); dot(2, 11 + bob + tw, "l");
    // 奥のコウモリ翼（肩に連続接続）
    dot(12, 10 + bob, "W"); dot(13, 9 + bob, "W"); dot(13, 8 + bob + wy, "W");
    dot(14, 7 + bob + wy, "v"); dot(15, 6 + bob + wy, "W"); dot(16, 7 + bob + wy, "w");
    dot(15, 8 + bob + wy, "w"); dot(14, 8 + bob + wy, "W");
    // 小さな脚
    dot(9, 14 + bob, "m"); dot(9, 15 + bob, "d"); dot(10, 15 + bob, "r");
    dot(12, 14 + bob, "m"); dot(13, 15 + bob, "d"); dot(14, 15 + bob, "r");
    // 胴体と手
    paint(torso, 8, 10 + bob);
    dot(13, 10 + bob, "r"); dot(14, 9 + bob, "l");
    dot(7, 11 + bob, "r"); dot(8, 12 + bob, "l");
    // 頭と小さな二本角
    paint(head, 7, 4 + bob);
    dot(7, 7 + bob, "m"); dot(6, 6 + bob, "r");
    if (blink) {
      dot(9, 7 + bob, "k"); dot(11, 7 + bob, "k");
    } else {
      dot(9, 7 + bob, "e"); dot(11, 7 + bob, "e"); dot(11, 6 + bob, "c");
    }
    // 手前のコウモリ翼（連続接続して羽ばたく）
    dot(8, 10 + bob, "W"); dot(7, 9 + bob, "W"); dot(6, 9 + bob + wy, "w");
    dot(6, 8 + bob + wy, "v"); dot(5, 8 + bob + wy, "w"); dot(5, 7 + bob + wy, "W");
    dot(4, 6 + bob + wy, "v"); dot(3, 7 + bob + wy, "w"); dot(4, 8 + bob + wy, "w");
    dot(3, 8 + bob + wy, "w");
    return canvas;
  };
})();
return imp_8bit;
},
function(){
const kobold_8bit = (() => {
  // コボルト　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#251728", d: "#52231a", m: "#873d29", o: "#c4633b", l: "#eda06b",
    s: "#8c6042", c: "#cc9e76", f: "#f7dec2",
    b: "#38221b", B: "#663c28", t: "#99603f", y: "#fff08a", e: "#ffd24c"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const head = [
    ".oo..om.",
    ".moolo..",
    "moolocf.",
    "mmoekcfk",
    ".mmocsf.",
    "..dmms.."
  ];
  const body = [
    ".molc.",
    "mollf.",
    "BttBcb",
    "BtyB.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);
    const t = ((frame % 36) + 36) % 36;
    const a = t * Math.PI * 2 / 36;
    const bounce = Math.sin(a * 2) > 0.35 ? 1 : 0;
    const tw = Math.sin(a * 3) > 0.35 ? -1 : (Math.sin(a * 3) < -0.35 ? 1 : 0);
    const earTw = (t >= 8 && t <= 14) ? 1 : 0;
    const blink = t >= 26 && t <= 28;

    // 振る尻尾（胴体に太く接続）
    dot(7, 13 + bounce, "m"); dot(6, 13 + bounce, "o"); dot(5, 13 + bounce, "m");
    dot(5, 12 + bounce, "o"); dot(4, 12 + bounce + tw, "o"); dot(4, 11 + bounce + tw, "l");
    dot(3, 11 + bounce + tw, "l"); dot(3, 10 + bounce + tw, "o"); dot(3, 9 + bounce + tw, "m");
    // 中腰の脚
    dot(11, 14 + bounce, "m"); dot(11, 15 + bounce, "m"); dot(11, 16, "d"); dot(12, 16, "m"); dot(13, 16, "d");
    dot(8, 14 + bounce, "o"); dot(8, 15 + bounce, "o"); dot(7, 16, "m"); dot(8, 16, "o"); dot(9, 16, "d");
    // 胴体と革の腰袋
    paint(body, 7, 10 + bounce);
    // 奥の手
    dot(13, 11 + bounce, "m"); dot(14, 11 + bounce, "o"); dot(15, 11 + bounce, "l");
    // 頭と鼻先
    paint(head, 7, 4 + bounce);
    // とがった耳（ぴくりと動く）
    dot(8 - earTw, 3 + bounce, "l"); dot(8, 3 + bounce, "o"); dot(13, 3 + bounce + earTw, "m");
    // 目（まばたき）
    if (blink) {
      dot(10, 7 + bounce, "k"); dot(11, 7 + bounce, "k");
    } else {
      dot(10, 7 + bounce, "e"); dot(11, 7 + bounce, "k"); dot(10, 6 + bounce, "f");
    }
    // 手前の手
    dot(7, 11 + bounce, "l"); dot(8, 12 + bounce, "o"); dot(9, 12 + bounce, "l");
    return canvas;
  };
})();
return kobold_8bit;
},
function(){
const lizardman_8bit = (() => {
  // リザードマン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#18211f", d: "#164234", m: "#247548", g: "#42ab59", l: "#82d96c",
    u: "#8f7224", y: "#d4b43e", Y: "#fae275",
    f: "#1e5e61", c: "#38a196", C: "#7ce6cf",
    b: "#42291c", B: "#73472c", t: "#a36b43", e: "#ffcf33", W: "#fffef0"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const head = [
    ".Cmgllmg.",
    "cmglgkgmg",
    ".mggglkgg",
    "..dyyWWy.",
    "...uyy..."
  ];
  const body = [
    ".cmglgg.",
    "dmgYYyd.",
    "dmgYYyd.",
    "dmgYYmd.",
    ".bBBByb."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const sy = Math.sin(a) > 0.45 ? -1 : 0;
    const puff = Math.sin(a * 2) > 0.35 ? 1 : 0;
    const tw = Math.sin(a) > 0.35 ? -1 : (Math.sin(a) < -0.35 ? 1 : 0);
    const blink = t >= 32 && t <= 34;

    // 太い尻尾（連続して左右にしなる）
    dot(8, 15, "m"); dot(7, 15, "g"); dot(6, 15, "m"); dot(5, 14, "g"); dot(6, 14, "l");
    dot(4, 14, "m"); dot(4, 13 + tw, "l"); dot(3, 13 + tw, "g"); dot(3, 12 + tw, "l"); dot(3, 11 + tw, "m");
    // 背びれ
    dot(8, 7 + sy, "c"); dot(8, 9 + sy, "C"); dot(8, 11 + sy, "c"); dot(8, 13 + sy, "f");
    // 脚と足（19まで伸ばしてocc 77%！）
    dot(12, 15, "m"); dot(12, 16, "m"); dot(13, 17, "g"); dot(13, 18, "m"); dot(13, 19, "d"); dot(14, 19, "d"); dot(15, 19, "d");
    dot(9, 15, "g"); dot(9, 16, "g"); dot(9, 17, "l"); dot(9, 18, "g"); dot(9, 19, "l"); dot(10, 19, "g"); dot(11, 19, "d");
    // 胴体と黄腹・革の腰帯
    paint(body, 8, 10 + sy);
    // 奥の腕
    dot(15, 11 + sy, "m"); dot(16, 12 + sy, "g"); dot(16, 13 + sy, "m");
    // 頭と喉袋（ふくらむ）
    paint(head, 9, 4 + sy);
    dot(10, 9 + sy, "g"); dot(11, 9 + sy, "m");
    if (puff) {
      dot(12, 8 + sy, "Y"); dot(13, 8 + sy, "Y"); dot(14, 8 + sy, "y");
      dot(13, 9 + sy, "y");
    }
    // 目（まばたき）
    if (blink) {
      dot(13, 5 + sy, "k"); dot(14, 5 + sy, "k");
    } else {
      dot(13, 5 + sy, "k"); dot(14, 5 + sy, "e"); dot(14, 4 + sy, "W");
    }
    // 手前の腕
    dot(8, 11 + sy, "l"); dot(7, 12 + sy, "g"); dot(8, 13 + sy, "g"); dot(9, 13 + sy, "m");
    return canvas;
  };
})();
return lizardman_8bit;
},
function(){
const ogre_8bit = (() => {
  // オーガ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#24141d", d: "#591e1e", m: "#94342d", o: "#cc563d", l: "#f08a62",
    b: "#382822", B: "#614839", t: "#8f6e56",
    h: "#8c889e", w: "#c9c6d6", W: "#fffdf5", H: "#473d5e", e: "#ffda33"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const head = [
    "..hW...hW.",
    ".HhwHHHwH.",
    ".Hmooolod.",
    ".dmokekod.",
    "..dmoWWod.",
    "...ddmdd.."
  ];
  const torso = [
    "..dooloomd..",
    ".doollommod.",
    ".domoloomod.",
    ".dmoolloomd.",
    "..dmmllmmd..",
    "..bBBBBBBb.."
  ];
  const legs = [
    ".BttBBttB.",
    ".dom..dmd.",
    ".dom..dmd.",
    "domd..dmmd"
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const br = Math.sin(a);
    const sy = br > 0.35 ? -1 : 0;
    const swell = br > 0.5 ? 1 : 0;
    const arm = Math.sin(a - 0.5) > 0.4 ? 1 : 0;
    const blink = t >= 34 && t <= 36;

    // 脚と毛皮の腰巻き
    paint(legs, 6, 15);
    // 胴体（息を吸って膨らむ）
    paint(torso, 5, 9 + sy);
    if (swell) {
      dot(15, 11 + sy, "o"); dot(15, 12 + sy, "m");
      dot(16, 12 + sy, "d");
    }
    // 奥の太い腕
    dot(16, 10 + sy, "m"); dot(17, 11 + sy - arm, "o"); dot(17, 12 + sy - arm, "m"); dot(17, 13 + sy - arm, "d");
    // 頭と白い二本角・下牙
    paint(head, 6, 3 + sy);
    if (blink) {
      dot(10, 6 + sy, "k"); dot(12, 6 + sy, "k");
    } else {
      dot(10, 6 + sy, "e"); dot(12, 6 + sy, "e"); dot(12, 5 + sy, "W");
    }
    dot(11, 7 + sy, "W"); dot(13, 7 + sy, "W");
    // 手前の太い腕
    dot(4, 10 + sy, "o"); dot(5, 10 + sy, "l");
    dot(4, 11 + sy + arm, "o"); dot(5, 11 + sy + arm, "m");
    dot(4, 12 + sy + arm, "o"); dot(5, 12 + sy + arm, "d");
    dot(5, 13 + sy + arm, "m"); dot(6, 13 + sy + arm, "d");
    return canvas;
  };
})();
return ogre_8bit;
},
function(){
const darkelf_8bit = (() => {
  // ダークエルフ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#191224", b: "#4f3229", s: "#7a5242", S: "#a87860", f: "#d1a388",
    g: "#7e85a3", a: "#b3bad6", c: "#dfe3f2", W: "#fffefe",
    d: "#2d1b40", m: "#542c78", p: "#874cc2", l: "#be8cf0", e: "#e63e62"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const head = [
    "...gacWWc.",
    "..gacWccW.",
    "fSsacssfs.",
    ".fSSsske..",
    "...bsssb.."
  ];
  const body = [
    ".dmppmd.",
    ".dmllmd.",
    "..mppm..",
    "..dppl..",
    "..dmdm..",
    "..dm.d.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const sw = Math.sin(a) > 0.35 ? -1 : (Math.sin(a) < -0.35 ? 1 : 0);
    const hy = Math.sin(a - 0.3) > 0.5 ? -1 : 0;
    const blink = t >= 30 && t <= 32;

    // 風になびく銀の長髪（後ろ）
    dot(8, 7 + hy, "a"); dot(7, 8 + hy, "c"); dot(8, 8 + hy, "a");
    dot(6 + sw, 9, "c"); dot(7 + sw, 9, "a"); dot(7 + sw, 10, "W");
    dot(6 + sw, 11, "a"); dot(6 + sw, 12, "g"); dot(5 + sw, 13, "g");
    // なびく紫の腰布
    dot(8 + sw, 14, "p"); dot(7 + sw, 15, "l"); dot(6 + sw, 16, "m");
    // 脚とブーツ
    dot(12, 16, "m"); dot(12, 17, "d"); dot(12, 18, "d"); dot(13, 18, "k");
    dot(9, 16, "p"); dot(9, 17, "m"); dot(9, 18, "d"); dot(10, 18, "k");
    // 紫と黒の軽鎧
    paint(body, 8, 9 + hy);
    // 奥の腕
    dot(14, 10 + hy, "S"); dot(15, 11 + hy, "f"); dot(16, 10 + hy, "f");
    // 頭と長い尖り耳
    paint(head, 6, 4 + hy);
    // 目（まばたき）
    if (blink) {
      dot(12, 7 + hy, "k"); dot(13, 7 + hy, "k");
    } else {
      dot(12, 7 + hy, "k"); dot(13, 7 + hy, "e"); dot(13, 6 + hy, "W");
    }
    // 手前の腕
    dot(8, 10 + hy, "l"); dot(7, 11 + hy, "S"); dot(8, 12 + hy, "p"); dot(9, 12 + hy, "f");
    return canvas;
  };
})();
return darkelf_8bit;
},
function(){
const chimera_8bit = (() => {
  // キメラ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#241724", d: "#7a491c", m: "#b5742c", o: "#e6a642", l: "#ffd978",
    b: "#4d2617", B: "#824322", t: "#b86c33",
    S: "#5b627d", s: "#7f87a6", a: "#b4bcd6", c: "#e6ebf7", W: "#fffef8",
    G: "#194d36", g: "#2a854d", n: "#54c46c", r: "#f03c4e", e: "#ffcf33"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const lion = [
    "..dmooloomm..",
    ".dmooololood.",
    "dmoolllomod..",
    ".dm..d...m..."
  ];
  const goat = [
    "bB.SS...",
    ".BsaWa..",
    "..scWekS",
    "..aWWcs.",
    "...SaS.."
  ];
  const maneHead = [
    ".bBBBb.",
    "bBtmoob",
    "bBtooke",
    "bBmoool",
    ".bBddd."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 23, 23);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const lhy = Math.sin(a) > 0.35 ? -1 : 0;
    const ghy = Math.sin(a + Math.PI) > 0.35 ? -1 : 0;
    const sw = Math.sin(a * 2) > 0.35 ? -1 : (Math.sin(a * 2) < -0.35 ? 1 : 0);

    // 緑の蛇尾（途切れずうねる）
    dot(7, 13, "G"); dot(6, 13, "G"); dot(5, 13, "g"); dot(5, 12, "G");
    dot(4, 12, "g"); dot(4, 11, "n"); dot(5, 11, "G");
    dot(4 + sw, 10, "g"); dot(5 + sw, 10, "G");
    dot(4 + sw, 9, "n"); dot(5 + sw, 9, "g");
    if (sw !== 0) {
      dot(4, 10, "g");
    }
    dot(5 + sw, 8, "g"); dot(4 + sw, 8, "n"); dot(3 + sw, 8, "g");
    dot(3 + sw, 7, "G"); dot(4 + sw, 7, "e");
    dot(2 + sw, 8, "r"); dot(1 + sw < 1 ? 1 : 1 + sw, 9, "r");
    // 背の白い山羊頭（濃い青灰の陰色で背景に映える）
    dot(9, 12, "S"); dot(10, 12, "a"); dot(11, 12, "S");
    dot(10, 11, "S"); dot(10, 10, "a"); dot(11, 10, "S"); dot(11, 11, "c");
    dot(10, 9 + ghy, "S"); dot(11, 9 + ghy, "a");
    paint(goat, 7, 5 + ghy);
    // 黄土の獅子胴と4本脚
    paint(lion, 6, 12);
    dot(9, 16, "d"); dot(9, 17, "d"); dot(9, 18, "m"); dot(10, 18, "d");
    dot(7, 16, "m"); dot(7, 17, "m"); dot(7, 18, "o"); dot(8, 18, "d");
    dot(14, 16, "d"); dot(15, 17, "d"); dot(15, 18, "m"); dot(16, 18, "d");
    dot(12, 16, "o"); dot(12, 17, "o"); dot(12, 18, "l"); dot(13, 18, "d");
    // 茶のたてがみと獅子頭
    paint(maneHead, 12, 9 + lhy);
    dot(19, 11 + lhy, "k"); dot(19, 12 + lhy, "l"); dot(18, 13 + lhy, "W");
    return canvas;
  };
})();
return chimera_8bit;
}
]);
