window.pixelBatch("2401-8bit",[
function(){
const minotaur_8bit = (() => {
  // ミノタウロス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#251728", b: "#4e231c", m: "#7c3c28", o: "#ac5d36", l: "#d88952",
    d: "#56302a", u: "#7c4b39", h: "#9592b0", w: "#ececf5", W: "#fffdf5",
    g: "#df9b26", y: "#ffe46b", p: "#9e4c56", q: "#d97c82", e: "#ffdf33"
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
    ".hW........hW.",
    ".hw..mmmmm.wW.",
    "..hhmmooomhw..",
    "..moollooomb..",
    ".dpmollookop..",
    "...mmoomqqqpp.",
    "....bmmmpkqpp.",
    ".....bbbbppb.."
  ];
  const torso = [
    "..bmoloommm...",
    ".bmooloommob..",
    ".bmooloommob..",
    ".bmoomoommob..",
    "..bmomoommb...",
    "..bgggggggb...",
    "..dgggygggd..."
  ];
  const legs = [
    ".ddddddddd.",
    "..dud.dud..",
    "..mom.bom..",
    "..mob.bob..",
    ".dddb.dddb."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const sy = Math.sin(a) > 0.45 ? -1 : 0;
    const hy = Math.sin(a - 0.4) > 0.45 ? -1 : 0;
    const sn = (t >= 18 && t <= 26) ? 1 : 0;
    const tw = Math.sin(a * 2) > 0.35 ? -1 : 0;
    const blink = t >= 34 && t <= 36;

    // しっぽ
    dot(4, 14, "b");
    dot(3 + tw, 15, "m");
    dot(3 + tw, 16, "d");
    // 脚と腰布
    paint(legs, 5, 15);
    // 奥の腕
    dot(15, 10 + sy, "b"); dot(16, 11 + sy, "m"); dot(16, 12 + sy, "m");
    dot(16, 13 + sy, "b"); dot(17, 13 + sy, "b");
    // 胴体と金のベルト
    paint(torso, 4, 8 + sy);
    // 頭と白く反る角
    paint(head, 5, 2 + hy);
    // 鼻先の動きと金の鼻輪
    if (sn) {
      dot(17, 7 + hy, "q"); dot(18, 7 + hy, "p"); dot(17, 8 + hy, "p");
      dot(17, 9 + hy, "g"); dot(18, 9 + hy, "y");
    } else {
      dot(16, 9 + hy, "g"); dot(17, 9 + hy, "y"); dot(16, 10 + hy, "g");
    }
    // 目（まばたき）
    if (blink) {
      dot(13, 6 + hy, "k"); dot(14, 6 + hy, "k");
    } else {
      dot(13, 6 + hy, "k"); dot(14, 6 + hy, "e"); dot(14, 5 + hy, "W");
    }
    // 手前の腕
    dot(4, 10 + sy, "o"); dot(5, 10 + sy, "l");
    dot(4, 11 + sy, "o"); dot(5, 11 + sy, "m");
    dot(4, 12 + sy, "o"); dot(5, 12 + sy, "b");
    dot(5, 13 + sy, "o"); dot(6, 13 + sy, "m");
    return canvas;
  };
})();
return minotaur_8bit;
},
function(){
const centaur_8bit = (() => {
  // ケンタウロス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#251728", b: "#4a2117", m: "#7b3822", o: "#b05931", l: "#da8449",
    h: "#351c17", H: "#5a3122", t: "#824b31",
    s: "#8c5136", S: "#c67d54", f: "#efb182", F: "#ffe0ba",
    g: "#2d543e", G: "#4b8a60", e: "#80bf86", a: "#8f98ab", A: "#c4cddc"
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

  const horse = [
    "..bmooolmoolo..",
    ".bmooolooloogG.",
    ".bmoolooloogGe.",
    ".bmoolooomooom.",
    "..bmomlollomo..",
    "..bo..m...m.m.."
  ];
  const human = [
    "...HHtt..",
    "..HHGGGe.",
    "..HSSFFf.",
    "..HSSFkF.",
    "...HSff..",
    "...SSfS..",
    "..HsgGG..",
    "..HssgG.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 23, 23);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const tap = Math.sin(a * 2) > 0.35 ? 1 : 0;
    const hy = Math.sin(a - 0.3) > 0.5 ? -1 : 0;
    const sway = Math.round(Math.sin(a - 0.8) * 1.1);
    const hsw = Math.sin(a - 0.5) > 0.35 ? -1 : (Math.sin(a - 0.5) < -0.35 ? 1 : 0);
    const blink = t >= 30 && t <= 32;

    // 尻尾（風になびく）
    dot(4, 12, "H");
    dot(3 + sway, 13, "t"); dot(4 + sway, 13, "H");
    dot(2 + sway, 14, "t"); dot(3 + sway, 14, "h");
    dot(2 + sway, 15, "H"); dot(3 + sway, 15, "h");
    dot(2 + sway, 16, "h");
    // 馬胴体と背の帯
    paint(horse, 4, 11);
    dot(15, 11, "a"); dot(16, 11, "A");
    // 後ろ脚（奥・手前）
    dot(8, 17, "b"); dot(8, 18, "b"); dot(8, 19, "h"); dot(9, 19, "h");
    dot(5, 17, "o"); dot(6, 17, "m");
    dot(5, 18, "o"); dot(5, 19, "h"); dot(6, 19, "h");
    // 前脚・奥
    dot(16, 17, "b"); dot(17, 18, "b"); dot(17, 19, "h"); dot(18, 19, "h");
    // 前脚・手前（軽く足踏み）
    if (tap) {
      dot(14, 16, "l"); dot(15, 17, "o"); dot(16, 18, "h"); dot(17, 18, "h");
    } else {
      dot(14, 17, "o"); dot(14, 18, "m"); dot(14, 19, "h"); dot(15, 19, "h");
    }
    // 人の上半身と顔
    paint(human, 9, 3 + hy);
    // 長髪（風になびく）
    dot(10 + hsw, 6 + hy, "H"); dot(9 + hsw, 7 + hy, "t");
    dot(9 + hsw, 8 + hy, "H"); dot(8 + hsw, 9 + hy, "h");
    // 奥の腕
    dot(16, 9 + hy, "S"); dot(17, 10 + hy, "f");
    // 手前の腕
    dot(11, 8 + hy, "F"); dot(10, 9 + hy, "S"); dot(11, 10 + hy, "f");
    // 目（まばたき）
    if (blink) {
      dot(14, 6 + hy, "k"); dot(15, 6 + hy, "k");
    } else {
      dot(15, 6 + hy, "k"); dot(15, 5 + hy, "F");
    }
    return canvas;
  };
})();
return centaur_8bit;
},
function(){
const griffin_8bit = (() => {
  // グリフォン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#251728", s: "#6e779c", a: "#adb7d6", c: "#e2e8f6", W: "#fffef8",
    b: "#7a431d", o: "#b86c25", g: "#e8a234", y: "#ffd866",
    t: "#8c5115", T: "#cf841d", z: "#ffc83d", e: "#ffd23f", f: "#5e3018"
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
    ".scWcc......",
    "..aWWWa.....",
    "..acWWezT...",
    "...aWWckzzz.",
    "...aWWcTTzt.",
    "..ssWaa..t.."
  ];
  const body = [
    "...ssWaa....",
    "...aWWca....",
    ".bogggooa...",
    "boggoyyob...",
    "bgggyygob...",
    ".boyyogob...",
    ".bo...b.T..."
  ];
  const wingUp = [
    "cW...",
    "aWc..",
    ".aWc.",
    "..aWa",
    "..saW",
    "...sa"
  ];
  const wingMid = [
    ".....",
    "ccW..",
    "aaWc.",
    ".saWa",
    "..saW",
    "...sa"
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 23, 23);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const flap = Math.sin(a);
    const wy = flap > 0.35 ? -1 : (flap < -0.35 ? 1 : 0);
    const hy = Math.sin(a - 0.5) > 0.5 ? -1 : 0;
    const tw = Math.sin(a * 1.5) > 0.35 ? -1 : (Math.sin(a * 1.5) < -0.35 ? 1 : 0);
    const blink = t >= 34 && t <= 36;

    // 奥の翼
    dot(10, 8 + wy, "a"); dot(11, 8 + wy, "c"); dot(12, 9 + wy, "s");
    // 獅子の尾
    dot(5, 13, "o"); dot(4, 12, "g"); dot(3 + tw, 11, "g");
    dot(3 + tw, 10, "f"); dot(2 + tw, 10, "b"); dot(3 + tw, 9, "b");
    // 胴体と胸毛
    paint(body, 5, 10);
    // 後ろ脚
    dot(8, 17, "b"); dot(8, 18, "o"); dot(9, 18, "o"); dot(9, 19, "b"); dot(10, 19, "b");
    dot(5, 17, "o"); dot(5, 18, "g"); dot(5, 19, "g"); dot(6, 19, "o"); dot(7, 19, "b");
    // 前脚（鷲の鉤爪）
    dot(14, 17, "T"); dot(15, 18, "z"); dot(15, 19, "t"); dot(16, 19, "t"); dot(17, 19, "k");
    dot(12, 16, "a"); dot(12, 17, "T"); dot(12, 18, "z"); dot(12, 19, "z"); dot(13, 19, "T"); dot(14, 19, "k");
    // 鷲の頭・嘴・耳羽
    paint(head, 9, 4 + hy);
    // 目（まばたき）
    if (blink) {
      dot(14, 6 + hy, "k"); dot(15, 6 + hy, "k");
    } else {
      dot(15, 6 + hy, "e"); dot(16, 6 + hy, "k"); dot(15, 5 + hy, "W");
    }
    // 手前の大きな白い翼
    paint(wy < 0 ? wingUp : wingMid, 3, 5 + wy);
    dot(7, 10 + wy, "a"); dot(8, 11 + wy, "s"); dot(9, 11 + wy, "a");
    return canvas;
  };
})();
return griffin_8bit;
},
function(){
const pegasus_8bit = (() => {
  // ペガサス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#251728", s: "#6e7ca6", a: "#a4b2d6", c: "#d8e2f6", W: "#fffef8",
    b: "#417ab5", m: "#6eb2e8", l: "#a6dcfa", n: "#e3f7ff",
    h: "#646a8c", H: "#98a0c0"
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
    ".a.s...",
    ".bmWW..",
    "blmWWW.",
    "mlWWkWc",
    "m.WWcca",
    "..aWWs."
  ];
  const horse = [
    ".......aWc.",
    "......acWs.",
    ".scWWcWWca.",
    "scWWWWWcWa.",
    "aWcWWWWWWs.",
    "sacWWcWWa..",
    ".s..s..s.s."
  ];
  const wingUp = [
    "cW...",
    "aWc..",
    "saWc.",
    ".aWWa",
    "..scW",
    "...sa"
  ];
  const wingMid = [
    ".....",
    "cWW..",
    "aWWc.",
    "saWWa",
    "..saW",
    "...ss"
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 23, 23);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const flap = Math.sin(a);
    const wy = flap > 0.35 ? -1 : (flap < -0.35 ? 1 : 0);
    const hy = Math.sin(a - 0.3) > 0.5 ? -1 : 0;
    const tw = Math.round(Math.sin(a - 1.1) * 1.0);
    const mw = Math.sin(a * 1.5) > 0.4 ? -1 : 0;
    const blink = t >= 36 && t <= 38;

    // 奥の翼
    dot(10, 7 + wy, "a"); dot(11, 7 + wy, "c"); dot(12, 8 + wy, "s"); dot(12, 9 + wy, "a");
    // 水色の尾（波打つ）
    dot(4, 12, "b"); dot(3, 13, "m"); dot(2 + tw, 14, "l"); dot(3 + tw, 14, "m");
    dot(2 + tw, 15, "n"); dot(3 + tw, 15, "l"); dot(2 + tw, 16, "b"); dot(3 + tw, 16, "m");
    dot(3 + tw, 17, "b");
    // 白馬の胴体と首（青灰の陰色つき）
    paint(horse, 5, 10);
    // 脚と蹄
    dot(8, 17, "a"); dot(8, 18, "s"); dot(8, 19, "h"); dot(9, 19, "H");
    dot(6, 17, "c"); dot(6, 18, "a"); dot(6, 19, "h"); dot(7, 19, "H");
    dot(14, 17, "a"); dot(15, 18, "s"); dot(15, 19, "h"); dot(16, 19, "H");
    dot(12, 17, "W"); dot(12, 18, "c"); dot(12, 19, "h"); dot(13, 19, "H");
    // 水色のたてがみ（なびく）
    dot(11 + mw, 8 + hy, "m"); dot(10 + mw, 9 + hy, "l"); dot(10 + mw, 10, "b");
    // 頭部と目
    paint(head, 12, 4 + hy);
    if (blink) {
      dot(15, 7 + hy, "k"); dot(16, 7 + hy, "k");
    } else {
      dot(16, 7 + hy, "k"); dot(16, 6 + hy, "W"); dot(15, 7 + hy, "b");
    }
    // 手前の大きな白翼
    paint(wy < 0 ? wingUp : wingMid, 3, 4 + wy);
    dot(7, 9 + wy, "c"); dot(8, 10 + wy, "s"); dot(9, 10 + wy, "a");
    return canvas;
  };
})();
return pegasus_8bit;
},
function(){
const cerberus_8bit = (() => {
  // ケルベロス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1a1220", d: "#2c243a", m: "#443a59", l: "#61567d", h: "#877aa8",
    i: "#4e546b", I: "#818ba8", s: "#bcc6de",
    r: "#8c1828", R: "#e62e3d", p: "#ff7a70", W: "#fff0e6"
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

  function head(hx, hy, open, dim) {
    const a = dim ? "d" : "m";
    const b = dim ? "m" : "l";
    const c = dim ? "l" : "h";
    // 耳
    dot(hx, hy - 1, a); dot(hx + 2, hy - 1, a);
    // 頭と鼻先
    dot(hx, hy, b); dot(hx + 1, hy, c); dot(hx + 2, hy, b);
    dot(hx - 1, hy + 1, a); dot(hx, hy + 1, b); dot(hx + 1, hy + 1, b);
    dot(hx + 2, hy + 1, open ? "p" : "R"); dot(hx + 3, hy + 1, b); dot(hx + 4, hy + 1, "k");
    dot(hx, hy + 2, a); dot(hx + 1, hy + 2, a); dot(hx + 2, hy + 2, a); dot(hx + 3, hy + 2, open ? "r" : a);
    if (open) {
      dot(hx + 2, hy + 3, "W"); dot(hx + 3, hy + 3, a); dot(hx + 4, hy + 3, "d");
    }
  }

  const body = [
    ".dmllmmllmd.",
    "dmllhmlmhlmd",
    "dmmllmmllmm.",
    ".dmllmmlmmd.",
    "..dm.d..md.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 23, 23);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const h1 = Math.sin(a) > 0.35 ? -1 : (Math.sin(a) < -0.35 ? 1 : 0);
    const h2 = Math.sin(a + 2.1) > 0.35 ? -1 : (Math.sin(a + 2.1) < -0.35 ? 1 : 0);
    const h3 = Math.sin(a + 4.2) > 0.35 ? -1 : (Math.sin(a + 4.2) < -0.35 ? 1 : 0);
    const tw = Math.sin(a * 2) > 0.3 ? -1 : (Math.sin(a * 2) < -0.3 ? 1 : 0);

    // 太くつながった尻尾
    dot(5, 13, "m"); dot(4, 13, "l"); dot(4, 12, "m"); dot(3, 12, "l");
    dot(3, 11, "h"); dot(2, 11 + tw, "l"); dot(2, 10 + tw, "h"); dot(3, 10 + tw, "m");
    dot(2, 9 + tw, "d");

    // 胴体と4本脚
    paint(body, 4, 12);
    dot(8, 17, "d"); dot(8, 18, "d"); dot(8, 19, "k"); dot(9, 19, "d");
    dot(5, 17, "m"); dot(6, 17, "d"); dot(5, 18, "m"); dot(5, 19, "k"); dot(6, 19, "d");
    dot(13, 17, "d"); dot(14, 17, "d"); dot(14, 18, "d"); dot(14, 19, "k"); dot(15, 19, "d");
    dot(11, 17, "l"); dot(12, 17, "m"); dot(11, 18, "m"); dot(11, 19, "k"); dot(12, 19, "d");

    // 奥の首・右頭（どのコマでも首が途切れない）
    for (let y = 8 + h3; y <= 12; y++) {
      dot(13, y, "d"); dot(14, y, "d"); dot(15, y, "d");
    }
    head(15, 7 + h3, t >= 30 && t <= 40, true);

    // 中央の首と上頭（どのコマでも首が途切れない）
    for (let y = 6 + h1; y <= 12; y++) {
      dot(10, y, "m"); dot(11, y, "l"); dot(12, y, "d");
    }
    head(10, 5 + h1, t >= 4 && t <= 16, false);

    // 手前の首と前頭
    dot(12, 12, "l"); dot(13, 12, "m"); dot(14, 12, "l");
    dot(13, 13, "m"); dot(14, 13, "l");
    dot(14, 12 + h2, "l"); dot(15, 12 + h2, "m");
    head(15, 11 + h2, t >= 18 && t <= 28, false);

    // 鉄鋲の首輪
    dot(10, 12, "i"); dot(11, 12, "s"); dot(12, 12, "I"); dot(13, 12, "s"); dot(14, 12, "I");
    dot(11, 13, "s"); dot(13, 13, "s");
    return canvas;
  };
})();
return cerberus_8bit;
},
function(){
const hydra_8bit = (() => {
  // ヒュドラ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#181a24", b: "#123b32", m: "#1d6647", g: "#359b5c", l: "#74cc73",
    f: "#2d7b74", c: "#4ec0a8", C: "#9cf0d4",
    u: "#5e733b", y: "#b8c966", Y: "#ecfa9c",
    r: "#9e1931", R: "#f03e4f", p: "#ff948a", e: "#ffdd38"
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

  function dragonHead(hx, hy, tongue, dim) {
    const a = dim ? "b" : "m";
    const b = dim ? "m" : "g";
    const c = dim ? "g" : "l";
    dot(hx - 1, hy - 1, "C"); dot(hx, hy - 1, "c");
    dot(hx - 1, hy, a); dot(hx, hy, c); dot(hx + 1, hy, b); dot(hx + 2, hy, b); dot(hx + 3, hy, a);
    dot(hx - 1, hy + 1, a); dot(hx, hy + 1, b); dot(hx + 1, hy + 1, "e"); dot(hx + 2, hy + 1, b); dot(hx + 3, hy + 1, a);
    dot(hx, hy + 2, "u"); dot(hx + 1, hy + 2, "y"); dot(hx + 2, hy + 2, "y"); dot(hx + 3, hy + 2, "u");
    if (tongue) {
      dot(hx + 4, hy + 1, "R"); dot(hx + 5, hy + 1, "p");
    }
  }

  const body = [
    "...bgglgglb..",
    "..bgglgglggb.",
    ".bgglgglggmb.",
    ".bggyyyyyygb.",
    ".bmmyyyyyymb.",
    "..bmmgglmmb..",
    "...bbbbbbb..."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const d1 = Math.sin(a) > 0.35 ? 1 : (Math.sin(a) < -0.35 ? -1 : 0);
    const d2 = Math.sin(a + 2.1) > 0.35 ? 1 : (Math.sin(a + 2.1) < -0.35 ? -1 : 0);
    const d3 = Math.sin(a + 4.2) > 0.35 ? 1 : (Math.sin(a + 4.2) < -0.35 ? -1 : 0);
    const tw = Math.sin(a * 1.5) > 0.4 ? 1 : 0;

    // 太くつながった尻尾のうねり
    dot(5, 16, "m"); dot(4, 16, "g"); dot(4, 15, "g"); dot(3, 15, "l"); dot(3, 14, "g");
    dot(2, 14, "m"); dot(2, 13, "g"); dot(2, 12, "m"); dot(3, 12, "g");
    dot(2 + tw, 11, "c"); dot(3 + tw, 11, "C"); dot(3 + tw, 10, "C"); dot(2 + tw, 10, "f");
    // 背びれ（波打つ）
    for (let i = 0; i < 4; i++) {
      const fy = 12 + (Math.sin(a * 2 + i * 0.9) > 0.3 ? -1 : 0);
      dot(6 + i * 2, fy, "c"); dot(6 + i * 2, fy + 1, "f"); dot(6 + i * 2, fy + 2, "m");
    }
    // 奥の首（太く連続）と頭
    dot(12, 14, "b"); dot(13, 13, "m"); dot(13, 12, "b"); dot(14, 11, "m"); dot(14, 10, "b");
    dot(15, 9, "m"); dot(15 + d3, 8, "b");
    dragonHead(15 + d3, 6, t >= 30 && t <= 42, true);
    // 太い鱗胴体と黄腹
    paint(body, 4, 14);
    // 上の首（太く連続）と頭
    dot(8, 13, "m"); dot(9, 13, "g"); dot(9, 12, "l"); dot(10, 12, "m");
    dot(9, 11, "g"); dot(10, 11, "m"); dot(9, 10, "l"); dot(10, 10, "g");
    dot(10, 9, "l"); dot(11, 9, "m"); dot(10, 8, "g"); dot(11, 8, "g");
    dot(10 + d1, 7, "l"); dot(11 + d1, 7, "m"); dot(11 + d1, 6, "g"); dot(12 + d1, 6, "m");
    dragonHead(12 + d1, 3, t >= 2 && t <= 14, false);
    // 手前の首（太く連続）と頭
    dot(12, 16, "g"); dot(13, 16, "m"); dot(13, 15, "l"); dot(14, 15, "g");
    dot(14, 14, "l"); dot(15, 14, "m"); dot(15, 13, "g"); dot(16, 13, "m");
    dragonHead(16 + d2, 12, t >= 17 && t <= 28, false);
    return canvas;
  };
})();
return hydra_8bit;
},
function(){
const medusa_8bit = (() => {
  // メデューサ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1d1629", d: "#133d33", m: "#1e6e4e", g: "#38a668", l: "#78d984",
    u: "#536245", y: "#92aa68", Y: "#cedf95",
    s: "#6e7896", S: "#a4b0cc", f: "#dce4f5", W: "#fcfdff",
    p: "#592059", P: "#993b8f", q: "#db70c5",
    e: "#ffd83b", r: "#ff3b52"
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

  const tail = [
    "......mgl...",
    ".....mgyl...",
    ".dm..mgyld..",
    "dm..mggyyld.",
    "dmggglggymgd",
    ".dmmmmmmmdd."
  ];
  const upper = [
    ".mgglggm.",
    ".sSWWffs.",
    ".sWWfkef.",
    ".sSWWpfs.",
    "..sSSss..",
    "..pPPqp..",
    "..pPqPp..",
    "..qPPpq.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 23, 23);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const hy = Math.sin(a) > 0.45 ? -1 : 0;
    const sway = Math.sin(a) > 0.35 ? 1 : (Math.sin(a) < -0.35 ? -1 : 0);
    const s1 = Math.sin(a * 2 + 0.5) > 0.35 ? -1 : 0;
    const s2 = Math.cos(a * 2 + 1.2) > 0.35 ? -1 : 0;
    const s3 = Math.sin(a * 2 + 2.8) > 0.35 ? 1 : 0;
    const blink = t >= 34 && t <= 36;

    // 蛇の尾（とぐろを巻いて太く連続）
    dot(4 + sway, 16, "g"); dot(4 + sway, 15, "l"); dot(5 + sway, 16, "m");
    dot(5 + sway, 17, "d"); dot(6, 17, "m");
    paint(tail, 5, 14);
    dot(11, 13, "m"); dot(12, 13, "g"); dot(13, 13, "l");
    // 頭の小蛇たち（すべて頭にしっかりつながる）
    dot(9, 6 + hy, "m"); dot(8, 5 + hy, "g"); dot(7, 5 + hy + s1, "g"); dot(6, 5 + hy + s1, "e");
    dot(10, 5 + hy, "m"); dot(10, 4 + hy, "g"); dot(9, 3 + hy + s2, "l"); dot(8, 3 + hy + s2, "g");
    dot(13, 5 + hy, "m"); dot(14, 4 + hy, "g"); dot(15, 4 + hy + s3, "l"); dot(16, 4 + hy + s3, "e");
    dot(9, 8 + hy, "m"); dot(8, 8 + hy + s2, "g"); dot(7, 8 + hy + s2, "l");
    dot(15, 7 + hy, "m"); dot(16, 7 + hy + s1, "g"); dot(17, 7 + hy + s1, "r");
    // 蒼白な上半身と紫の衣装（青灰陰色で背景からくっきり浮かす）
    paint(upper, 8, 5 + hy);
    // 奥の腕
    dot(15, 10 + hy, "s"); dot(16, 10 + hy, "S"); dot(17, 9 + hy, "f"); dot(17, 10 + hy, "s");
    // 手前の腕
    dot(8, 10 + hy, "s"); dot(7, 11 + hy, "S"); dot(8, 12 + hy, "f"); dot(9, 12 + hy, "s");
    // 目（まばたき）
    if (blink) {
      dot(12, 7 + hy, "k"); dot(13, 7 + hy, "k"); dot(14, 7 + hy, "k");
    } else {
      dot(12, 7 + hy, "k"); dot(13, 7 + hy, "e"); dot(14, 7 + hy, "k");
    }
    return canvas;
  };
})();
return medusa_8bit;
},
function(){
const vampire_8bit = (() => {
  // ヴァンパイア　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#16111f", d: "#231e30", m: "#38304d", l: "#554970", h: "#796a99",
    r: "#5d1226", R: "#9e1c38", c: "#e0364c", q: "#ff7a7a",
    s: "#7d829f", S: "#bcc2d9", f: "#e8eaf5", W: "#fffefe",
    g: "#e0b438", y: "#fff08a", e: "#ff2e47"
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
    ".dmllmm.",
    "dmllmmld",
    "mSWfSSSd",
    "mSWkfkSd",
    ".sSSss.."
  ];
  const suit = [
    ".dRcdWWd.",
    "dmRcdgdd.",
    "dmRccddd.",
    "dmRcdgdd.",
    ".dRcdddd.",
    ".dmmddmd.",
    ".dmm.dmd.",
    ".dd..dd..",
    ".kk..kk.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const sw = Math.sin(a) > 0.35 ? 1 : (Math.sin(a) < -0.35 ? -1 : 0);
    const hy = Math.sin(a - 0.3) > 0.5 ? -1 : 0;
    const blink = t >= 30 && t <= 32;
    const grin = t >= 10 && t <= 22;

    // 翻る黒と真紅の裏地のマント
    for (let j = 0; j < 10; j++) {
      const sh = j > 4 ? -sw : 0;
      dot(6 + sh - (j > 6 ? 1 : 0), 8 + j, "d");
      dot(7 + sh - (j > 6 ? 1 : 0), 8 + j, j > 2 ? "R" : "m");
      dot(8 + sh, 8 + j, "c");
      dot(9 + sh, 8 + j, "R");
      dot(10, 8 + j, "r");
    }
    // 高い襟
    dot(7, 4 + hy, "d"); dot(7, 5 + hy, "R"); dot(7, 6 + hy, "c");
    dot(8, 5 + hy, "c"); dot(14, 6 + hy, "R"); dot(14, 7 + hy, "d");
    // 礼服と脚
    paint(suit, 8, 9);
    // 顔と髪
    paint(head, 9, 3 + hy);
    // 口元（牙をのぞかせる）
    if (grin) {
      dot(12, 7 + hy, "r"); dot(13, 7 + hy, "W"); dot(14, 7 + hy, "W");
    } else {
      dot(13, 7 + hy, "k"); dot(14, 7 + hy, "W");
    }
    // 赤い瞳（まばたき）
    if (blink) {
      dot(11, 5 + hy, "k"); dot(13, 5 + hy, "k");
    } else {
      dot(11, 5 + hy, "e"); dot(13, 5 + hy, "e"); dot(13, 4 + hy, "W");
    }
    // 胸元に添えた蒼白な手
    dot(10, 10 + hy, "m"); dot(11, 11 + hy, "S"); dot(12, 11 + hy, "W");
    return canvas;
  };
})();
return vampire_8bit;
},
function(){
const lich_8bit = (() => {
  // リッチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#181024", d: "#2d1942", m: "#522c75", p: "#804ab0", l: "#b580e0",
    g: "#8c5718", G: "#cf9023", y: "#ffcb3d", Y: "#fff494",
    s: "#7c7c99", S: "#b8bad1", c: "#e4e6f2", W: "#fffef7",
    b: "#1144b8", B: "#2c8eff", n: "#88e2ff", r: "#b81d48"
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

  const crownHead = [
    ".y.y.y.",
    ".GyryG.",
    ".sWWcS.",
    "sWkcWkS",
    "scSScs.",
    ".skkks."
  ];
  const robe = [
    "..lmppmp..",
    ".lmpGygmp.",
    "lmmppygmpm",
    "dmmpGYgmmd",
    "dmmppGmmd.",
    ".dmmpmmd.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(a) * 1.1);
    const sway = Math.sin(a - 0.8) > 0.35 ? 1 : (Math.sin(a - 0.8) < -0.35 ? -1 : 0);
    const fl = (t % 12) < 6 ? 1 : 0;

    // 紫の法衣（裾が揺れる）
    paint(robe, 6, 9 + bob);
    // 破れた裾
    dot(7 + sway, 15 + bob, "m"); dot(8 + sway, 16 + bob, "d");
    dot(10 + sway, 15 + bob, "p"); dot(11 + sway, 16 + bob, "d");
    dot(13 + sway, 15 + bob, "m"); dot(14 + sway, 16 + bob, "d");
    // 骸骨の両手
    dot(15, 11 + bob, "m"); dot(16, 11 + bob, "S"); dot(17, 11 + bob, "W");
    dot(5, 11 + bob, "p"); dot(6, 12 + bob, "S"); dot(7, 12 + bob, "W");
    // 金の冠と骸骨頭
    paint(crownHead, 7, 3 + bob);
    // 眼窩の青い炎（揺らめく）
    dot(9, 6 + bob, "B"); dot(9, 5 + bob + fl, "n");
    dot(12, 6 + bob, "B"); dot(12, 5 + bob + (1 - fl), "n");
    if (fl) dot(12, 4 + bob, "b"); else dot(9, 4 + bob, "b");
    return canvas;
  };
})();
return lich_8bit;
},
function(){
const deathknight_8bit = (() => {
  // デスナイト　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#120e1a", d: "#232030", m: "#3a354d", l: "#5c5578", h: "#8a82ab",
    r: "#5a1122", R: "#991b33", c: "#d93245", q: "#ff7070",
    e: "#ff293b", y: "#fff4a8"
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

  const helm = [
    "h..Rcq..h",
    ".h.dml.h.",
    ".ldmllmd.",
    "..dkkkkd.",
    "..dmeked.",
    "...dkkd.."
  ];
  const armor = [
    "h.ddmmh..",
    "l.dmmlmd.",
    ".dmRclmd.",
    ".dmrRmmd.",
    ".dRRRrmd.",
    ".dmm.dmd."
  ];
  const legs = [
    ".dmmd.dmd.",
    ".dmmd.dmd.",
    ".dkkd.dkkd"
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const sy = Math.sin(a) > 0.45 ? -1 : 0;
    const cw = Math.sin(a - 0.8) > 0.35 ? 1 : (Math.sin(a - 0.8) < -0.35 ? -1 : 0);
    const gl = Math.sin(a * 2) > 0.1 ? "y" : "q";

    // 破れた深紅のマント（風になびく）
    for (let j = 0; j < 8; j++) {
      const sh = j > 3 ? -cw : 0;
      dot(5 + sh - (j > 5 ? 1 : 0), 9 + j, "r");
      dot(6 + sh - (j > 5 ? 1 : 0), 9 + j, "R");
      dot(7 + sh, 9 + j, j % 2 ? "c" : "R");
      dot(8 + sh, 9 + j, "r");
    }
    dot(4 - cw, 16, "r"); dot(5 - cw, 15, "R");
    // 脚と重厚なブーツ（胴体としっかり接続）
    paint(legs, 7, 15);
    dot(8, 14, "d"); dot(9, 14, "m"); dot(10, 14, "d");
    dot(13, 14, "d"); dot(14, 14, "m");
    // 胴体と棘肩鎧
    paint(armor, 6, 9 + sy);
    // 奥の腕
    dot(14, 10 + sy, "l"); dot(15, 10 + sy, "d"); dot(16, 11 + sy, "m");
    dot(16, 12 + sy, "d"); dot(16, 13 + sy, "k");
    // 手前の棘肩と腕
    dot(5, 9 + sy, "l"); dot(6, 9 + sy, "h"); dot(7, 9 + sy, "m");
    dot(5, 10 + sy, "h"); dot(6, 10 + sy, "l"); dot(5, 11 + sy, "m");
    dot(5, 12 + sy, "d"); dot(6, 12 + sy, "m"); dot(6, 13 + sy, "k");
    // 角付き漆黒の兜と赤い瞳
    paint(helm, 7, 3 + sy);
    dot(11, 7 + sy, "e"); dot(12, 7 + sy, gl);
    dot(13, 7 + sy, "k"); dot(14, 7 + sy, "e");
    return canvas;
  };
})();
return deathknight_8bit;
}
]);
