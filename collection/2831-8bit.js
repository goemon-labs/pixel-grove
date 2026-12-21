window.pixelBatch("2831-8bit",[
function(){
const suspenders_8bit = (() => {
  // サスペンダー　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#162248", n: "#243872", b: "#38549c", l: "#5c7ac0",
    w: "#663820", o: "#9c5c34", g: "#cea23a",
    s: "#68768c", m: "#acb8ce", a: "#e2ecf8", W: "#fffefc"
  };

  function dot(x, y, c) {
    if (!c || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const stretch = Math.sin(ph) > 0.45 ? 1 : 0;
    const sway = Math.sin(ph - 0.5) > 0.45 ? 1 : (Math.sin(ph - 0.5) < -0.45 ? -1 : 0);

    // 上部の肩ループ
    dot(6, 2, "b"); dot(7, 2, "l"); dot(8, 2, "n");
    dot(13, 2, "b"); dot(14, 2, "l"); dot(15, 2, "n");

    // 背中で交差する紺の伸縮ベルト
    const len = 12 + stretch;
    for (let j = 0; j <= len; j++) {
      const u = j / len;
      const lx = Math.round(6 + u * 9);
      const rx = Math.round(15 - u * 9);
      const y = 3 + j;
      dot(lx, y, j % 2 === 0 ? "b" : "n");
      dot(lx + 1, y, "k");
      dot(rx - 1, y, j % 2 === 0 ? "l" : "b");
      dot(rx, y, "n");
    }

    // 中央の革パッチ
    const py = 9 + Math.floor(stretch * 0.5);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        dot(11 + dx, py + dy, dx + dy < 0 ? "o" : "w");
      }
    }
    dot(10, py - 1, "g"); dot(12, py - 1, "g");
    dot(10, py + 1, "g"); dot(12, py + 1, "g");

    // 長さ調節の真鍮金具
    const ay = 13 + stretch;
    dot(7, ay, "g"); dot(8, ay, "g"); dot(9, ay, "w");
    dot(12, ay, "g"); dot(13, ay, "g"); dot(14, ay, "w");

    // 銀色のクリップ（揺れて光る）
    const cy = 16 + stretch;
    const gL = (t % 24 >= 4 && t % 24 <= 10);
    const gR = (t % 24 >= 16 && t % 24 <= 22);
    for (const [bx, g, sd] of [[6 + sway, gL, 1], [14 - sway, gR, -1]]) {
      dot(bx, cy, g ? "W" : "a"); dot(bx + 1, cy, "m");
      dot(bx, cy + 1, g ? "W" : "a"); dot(bx + 1, cy + 1, "s");
      dot(bx, cy + 2, "s"); dot(bx + 1, cy + 2, "s");
      if (g) dot(bx - sd, cy, "W");
    }
    return canvas;
  };
})();
return suspenders_8bit;
},
function(){
const chefcoat_8bit = (() => {
  // コックコート　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#586686", s: "#869ac2", a: "#bacce8", w: "#e8f0fc",
    W: "#fffefc", b: "#7e8ea8", G: "#fffff0"
  };

  const sleeveL = ["Wwaa", "Wwaa", "Wwas", "wwas", "wwas", "wwas", "wwas", "ssss", "Wwaa", "waas", "aass"];
  const sleeveR = ["aaws", "aaws", "aass", "asss", "asss", "asss", "asss", "ssss", "aaws", "asss", "ssss"];
  const torso = [
    "...WwkWWks..",
    "..Wwwwwwaas.",
    ".Wwwwwkwwas.",
    ".Wwwwbwkwas.",
    ".Wwwwwwkwas.",
    ".Wwwwbwkwas.",
    ".Wwwwwwkaas.",
    ".Wwwwbwkaas.",
    ".Wwwwwwkaas.",
    ".wwwabwkaas.",
    ".wwwwwwkaas.",
    ".wwwabwkaas.",
    ".aaaaaskaas.",
    ".ssssssssss."
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph);

    // 折り返し袖（内側に重ねて隙間ゼロ）
    for (let j = 0; j < sleeveL.length; j++) {
      const u = j / (sleeveL.length - 1);
      const dx = Math.round(sway * u * 0.9);
      for (let i = 0; i < 4; i++) {
        dot(3 + i + dx, 6 + j, sleeveL[j][i]);
        dot(17 + i + dx, 6 + j, sleeveR[j][i]);
      }
    }
    // 立ち襟とダブルの身頃
    for (let j = 0; j < torso.length; j++) {
      const u = Math.max(0, (j - 7) / 6);
      const dx = Math.round(sway * u * 0.6);
      const r = torso[j];
      for (let i = 0; i < r.length; i++) dot(6 + i + dx, 4 + j, r[i]);
    }
    // ダブルの丸ボタンに淡い光が移る
    const shine = ((t / N) * 8) % 8;
    const rows = [7, 9, 11, 13, 15];
    for (let i = 0; i < rows.length; i++) {
      const by = rows[i];
      const u = Math.max(0, (by - 11) / 6);
      const dx = Math.round(sway * u * 0.6);
      const litL = Math.abs(shine - i) < 0.9;
      const litR = Math.abs(shine - (i + 0.5)) < 0.9;
      dot(10 + dx, by, litL ? "G" : "b");
      dot(13 + dx, by, litR ? "G" : "b");
    }
    return canvas;
  };
})();
return chefcoat_8bit;
},
function(){
const labcoat_8bit = (() => {
  // 白衣　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#5d729c", s: "#7e92be", a: "#b0c4e2", w: "#e4eef8", W: "#fffefc"
  };

  const sleeveL = ["Wwaa", "Wwaa", "Wwas", "Wwas", "wwas", "wwas", "wwas", "wwas", "wwas", "wwas", "aass"];
  const sleeveR = ["aaws", "aaws", "aass", "aass", "asss", "asss", "asss", "asss", "asss", "asss", "ssss"];
  const upper = [
    "..sskkkks...",
    ".Waskkkksa..",
    ".WWakkkass..",
    ".WWwakwass..",
    ".WWwakwsss..",
    ".WWwaawaks..",
    ".WWwsawwas..",
    ".WWwsaawas.."
  ];
  const skirtL = ["WWwas", "Wwwas", "Wwwas", "Wwwss", "Wwwas", "Wwwas", "WWwas", "Wwwas", "aaaas"];
  const skirtR = ["sawas", "saass", "swass", "swass", "saass", "swass", "saass", "sasss", "sssss"];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flare = Math.sin(ph) * 0.5 + 0.5;
    const spread = flare > 0.45 ? 1 : 0;

    // 長い両袖（内側に重ねて隙間ゼロ）
    for (let j = 0; j < sleeveL.length; j++) {
      const dx = j > 6 ? spread : 0;
      for (let i = 0; i < 4; i++) {
        dot(3 + i - (dx > 0 && j > 8 ? 1 : 0), 6 + j, sleeveL[j][i]);
        dot(17 + i + (dx > 0 && j > 8 ? 1 : 0), 6 + j, sleeveR[j][i]);
      }
    }
    // 上半身・襟・胸ポケット
    for (let j = 0; j < upper.length; j++) {
      const r = upper[j];
      for (let i = 0; i < r.length; i++) dot(6 + i, 3 + j, r[i]);
    }
    // 開いた前裾（風をはらんで外へふわりと広がる）
    for (let j = 0; j < skirtL.length; j++) {
      const u = j / (skirtL.length - 1);
      const out = Math.round(flare * u * 1.4);
      for (let x = 10; x <= 13; x++) dot(x, 11 + j, j < 3 ? "k" : "s");
      for (let i = 0; i < 5; i++) {
        dot(6 + i - out, 11 + j, skirtL[j][i]);
        dot(13 + i + out, 11 + j, skirtR[j][i]);
      }
    }
    // 腰ポケット
    dot(8 - (spread ? 1 : 0), 14, "k"); dot(9 - (spread ? 1 : 0), 14, "k");
    dot(14 + (spread ? 1 : 0), 14, "k"); dot(15 + (spread ? 1 : 0), 14, "k");
    return canvas;
  };
})();
return labcoat_8bit;
},
function(){
const happicoat_8bit = (() => {
  // 法被　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#14204a", b: "#223678", l: "#3652a2",
    d: "#92162a", r: "#d8283c", R: "#fc626c",
    s: "#a4b8dc", w: "#e8f0fc", W: "#fffefc"
  };

  const slL = ["lbbbb", "lbbbb", "bbbbb", "bbbbb", "bbwbb", "bWWwb", "wbbwk", "kkkkk"];
  const slR = ["bbbkk", "bbbkk", "bbbkk", "bbbkk", "kbbkk", "kwssk", "swbsk", "kkkkk"];
  const torso = [
    ".bRrRrrrb.",
    ".brRrrrdb.",
    ".lbbRrrdb.",
    ".lbbbrdkb.",
    ".lbbbrkkb.",
    "WWWWWWWsss",
    "bWbbbbbkkk",
    "bbWbbbkskk",
    "bbbbbWsbkk",
    "WWbbWWbbkk",
    "bWWbbWWskk",
    "bbWWbbWWkk",
    "wWWwwWWsss",
    "ssssssssss"
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph);

    // 四角い両袖（身頃に重ねて隙間ゼロ・景気よくはためく）
    for (let j = 0; j < slL.length; j++) {
      const u = j / (slL.length - 1);
      const dyL = Math.round(Math.sin(ph - 0.6) * u * 1.1);
      const dyR = Math.round(Math.sin(ph) * u * 1.1);
      for (let i = 0; i < 5; i++) {
        dot(3 + i, 5 + j + dyL, slL[j][i]);
        dot(16 + i, 5 + j + dyR, slR[j][i]);
      }
    }
    // 藍地の法被本体（赤い襟・白い波模様・白帯）
    for (let j = 0; j < torso.length; j++) {
      const u = Math.max(0, (j - 6) / 7);
      const dx = Math.round(flap * u * 0.9);
      const r = torso[j];
      for (let i = 0; i < r.length; i++) dot(7 + i + dx, 4 + j, r[i]);
    }
    // 帯の結び目とはためく垂れ先
    dot(11, 9, "W"); dot(12, 9, "w");
    for (let j = 0; j < 5; j++) {
      const u = (j + 1) / 5;
      const dx = Math.round(flap * u * 1.4);
      dot(10 + dx, 10 + j, "W");
      dot(13 + dx, 10 + j, "w");
    }
    return canvas;
  };
})();
return happicoat_8bit;
},
function(){
const parka_8bit = (() => {
  // マウンテンパーカー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    h: "#0e162e", k: "#162248", n: "#243872", b: "#3a569c",
    s: "#a46c12", d: "#dea21c", y: "#face36", l: "#ffec80",
    z: "#282c3a", m: "#a2aec6"
  };

  const sleeveL = ["bnnn", "bnnn", "bnnn", "zzzz", "lyyy", "lyyy", "lyyy", "yydd", "zzzz", "nnkk"];
  const sleeveR = ["nnkk", "nnkk", "nkkk", "zzzz", "ydss", "ydss", "ydss", "dsss", "zzzz", "kkkk"];
  const hood = [
    "..bnnnk..",
    ".bnhhnk..",
    ".bnhhnk..",
    "..knnnk.."
  ];
  const upper = [
    "bbnnznnnk",
    "bbnnzmnnk",
    "bbnnznnnk",
    "zzzzzzzzz",
    "lyyyzyyds",
    "lyyyzydzs",
    "lyzzyzdzs",
    "lyyyzydzs"
  ];
  const hem = [
    "lyyyzydzs",
    "zzzzzzzzz",
    "bbnnznnnk",
    "nnkkzkkkk"
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph);
    const cordSway = Math.sin(ph - 0.7);

    // 切り替え配色の両袖（内側に重ねて隙間ゼロ）
    for (let j = 0; j < sleeveL.length; j++) {
      const u = j / (sleeveL.length - 1);
      const dx = Math.round(flap * u * 0.85);
      for (let i = 0; i < 4; i++) {
        dot(3 + i + dx, 7 + j, sleeveL[j][i]);
        dot(17 + i + dx, 7 + j, sleeveR[j][i]);
      }
    }
    // フード
    for (let j = 0; j < hood.length; j++) {
      for (let i = 0; i < hood[j].length; i++) dot(7 + i, 3 + j, hood[j][i]);
    }
    // 紺と黄色の切り替え身頃・止水ファスナー
    for (let j = 0; j < upper.length; j++) {
      for (let i = 0; i < upper[j].length; i++) dot(7 + i, 7 + j, upper[j][i]);
    }
    // 裾（風でぱたぱた揺れる）
    for (let j = 0; j < hem.length; j++) {
      const u = (j + 1) / hem.length;
      const dx = Math.round(flap * u * 1.1);
      for (let i = 0; i < hem[j].length; i++) dot(7 + i + dx, 15 + j, hem[j][i]);
    }
    // フードのひも先と留め具
    for (let j = 0; j < 4; j++) {
      const u = (j + 1) / 4;
      const dx = Math.round(cordSway * u * 1.15);
      dot(9 + dx, 7 + j, j === 3 ? "m" : "z");
      dot(13 + dx, 7 + j, j === 3 ? "m" : "z");
    }
    return canvas;
  };
})();
return parka_8bit;
},
function(){
const roundglasses_8bit = (() => {
  // 丸眼鏡　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#8a5e16", g: "#c69428", y: "#f4c648", h: "#fff09e",
    s: "#acceec", b: "#cee4f8", l: "#e8f4ff", W: "#ffffff"
  };

  const glasses = [
    "...hyyg.....hyyg..",
    "..ylbbbg...ylbbbg.",
    ".ylbbbbbd.ylbbbbbd",
    "dylbbbbsgdylbbbbsg",
    ".gbbbbbsg.gbbbbbsg",
    ".gbbbbbgs.gbbbbbgs",
    "..gsssdd...gsssdd.",
    "...dddd.....dddd.."
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const shinePos = 2 + (t / N) * 28;

    for (let j = 0; j < glasses.length; j++) {
      const r = glasses[j];
      for (let i = 0; i < r.length; i++) {
        let ch = r[i];
        if (ch === ".") continue;
        const x = 3 + i;
        const y = 8 + j;
        if (ch === "b" || ch === "l" || ch === "s") {
          const dist = Math.abs((x + j * 0.85) - shinePos);
          if (dist < 0.9) ch = "W";
          else if (dist < 1.8) ch = "l";
        }
        dot(x, y, ch);
      }
    }
    // 金のブリッジとつる
    dot(11, 10, "h"); dot(12, 10, "y");
    dot(2, 10, "d"); dot(21, 10, "d");
    return canvas;
  };
})();
return roundglasses_8bit;
},
function(){
const totebag_8bit = (() => {
  // トートバッグ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#6a563e", d: "#8e7a5c", m: "#baa686", b: "#e0ceae",
    l: "#f4e8ce", h: "#fff8e6"
  };

  const handle = [
    "...hbbm...",
    "..hb..bm..",
    "..hb..bm..",
    ".hb....bm.",
    ".hb....bm.",
    ".hb....bm."
  ];
  const body = [
    ".dkkkkkkkkkm..",
    "lbbhbbhbbhbbmd",
    "lbbbbbbbbbbmmd",
    "lbbbhbbhbbbmmd",
    "lbbblbbbbbbmmd",
    "lbbbdlbbbmbbmd",
    "lbbbdbbbbmbbmd",
    "lbbbdbbbbmbbmd",
    "lbbbddddddbmmd",
    "lbbbbbbbbmmmmd",
    ".mmmmmmmmmddd."
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const hBob = Math.sin(ph) > 0.45 ? -1 : 0;
    const sway = Math.sin(ph - 0.5);

    // 長い持ち手（わずかに上下）
    for (let j = 0; j < handle.length; j++) {
      const r = handle[j];
      for (let i = 0; i < r.length; i++) dot(6 + i, 3 + j + hBob, r[i]);
    }
    // 生成りの厚手キャンバス本体（底の角がふんわり揺れる）
    for (let j = 0; j < body.length; j++) {
      const u = Math.max(0, (j - 3) / 7);
      const dx = Math.round(sway * u * 1.1);
      const r = body[j];
      for (let i = 0; i < r.length; i++) dot(4 + i + dx, 8 + j, r[i]);
    }
    // 前ポケットを付け直す（本体と一体に揺れる）
    dot(7, 8, "h"); dot(7, 9, "b"); dot(14, 8, "b"); dot(14, 9, "m");
    return canvas;
  };
})();
return totebag_8bit;
},
function(){
const shoulderbag_8bit = (() => {
  // ショルダーバッグ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#663418", d: "#985628", b: "#cc8244", l: "#eaae6c",
    h: "#fcd498", a: "#9c6c16", g: "#ecba38", W: "#fff8c6"
  };

  const body = [
    ".hllllllllbbbk.",
    "llbbbbbbbbbbddk",
    "lbbbbbbbbbbbddk",
    "lbbbbbbbbbbbddk",
    ".lbbbbgbbbbbdk.",
    ".kdlbggaddbbdk.",
    "..kkdbggbbdkk..",
    ".kbbddkkddbbdk.",
    ".kbbbbbbbbbddk.",
    ".kbbbbbbbbbddk.",
    "..kddddddddkk.."
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sSway = Math.sin(ph);
    const bSway = Math.sin(ph - 0.6);

    // 長い肩掛けひも（左右へ揺れる）
    for (let a = 180; a <= 360; a += 6) {
      const rad = (a * Math.PI) / 180;
      const top = Math.abs(Math.sin(rad));
      const x = Math.round(10.5 + Math.cos(rad) * 6.5 + sSway * top * 1.15);
      const y = Math.round(10 + Math.sin(rad) * 7.5);
      dot(x, y, Math.cos(rad) < 0 ? "l" : "d");
    }
    // 本体の革バッグとふた
    for (let j = 0; j < body.length; j++) {
      const u = j / (body.length - 1);
      const dx = Math.round(bSway * u * 0.7);
      const r = body[j];
      for (let i = 0; i < r.length; i++) dot(3 + i + dx, 9 + j, r[i]);
    }
    // 金の留め具（中央・きらりと光る）
    const glint = (t % 24 >= 6 && t % 24 <= 12);
    const gx = 10, gy = 14;
    dot(gx, gy, glint ? "W" : "g");
    dot(gx + 1, gy, "a");
    dot(gx, gy + 1, "g");
    dot(gx + 1, gy + 1, "a");
    if (glint && t % 24 >= 8 && t % 24 <= 10) {
      dot(gx, gy - 1, "W"); dot(gx - 1, gy, "W");
    }
    return canvas;
  };
})();
return shoulderbag_8bit;
},
function(){
const drawstringpouch_8bit = (() => {
  // 巾着袋　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#a4486c", d: "#d67294", p: "#f6a6c2", l: "#ffd0e0",
    h: "#ffecf4", a: "#861226", r: "#d42a40", R: "#fc6c76"
  };

  const frill = [
    ".hkpklpkpk.",
    ".lpplpdppk.",
    "..lppdppk.."
  ];
  const belly = [
    "..pRRrRRra..",
    ".lpplpdpddk.",
    "lhhplpdpdddk",
    "lhhplpdpdddk",
    "lppplpppdddk",
    "lpplppppdddk",
    ".pppplppddk.",
    ".ddppppddkk.",
    "..kkkkkkkk.."
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pinch = Math.sin(ph) > 0.45 ? 1 : 0;
    const sway = Math.sin(ph - 0.6);

    // 上のフリル状の口（すぼんで開く）
    for (let j = 0; j < frill.length; j++) {
      const r = frill[j];
      for (let i = 0; i < r.length; i++) {
        if (pinch && j === 0 && (i === 1 || i === 9)) continue;
        dot(5 + i, 4 + j, r[i]);
      }
    }
    // 丸い桃色の本体
    for (let j = 0; j < belly.length; j++) {
      const r = belly[j];
      for (let i = 0; i < r.length; i++) dot(5 + i, 7 + j, r[i]);
    }
    // 赤い組みひも（左右のひも先が揺れる）
    const sw = Math.round(sway * 1.15);
    dot(6, 8, "R"); dot(5, 9, "r"); dot(4 + sw, 10, "R"); dot(4 + sw, 11, "r");
    dot(15, 8, "R"); dot(16, 9, "r"); dot(17 + sw, 10, "R"); dot(17 + sw, 11, "r");
    return canvas;
  };
})();
return drawstringpouch_8bit;
},
function(){
const hairribbon_8bit = (() => {
  // リボン飾り　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#6c1024", d: "#a81a34", r: "#e02e44", R: "#ff7282", h: "#ffe0e8"
  };

  const bow = [
    ".RhRRrr....rrrRRd..",
    "RRhRRRrr..rrRRRrrd.",
    "RRrrrrrdRRdrrrrrdk.",
    "rrkkkkdrhRrkdkkkdk.",
    "drrrrrdkrrdrrrrrdk.",
    ".dddddk.kk.dddddk.."
  ];
  const tailL = ["Rrd", "Rrd", "rrd", "rrd", "rdk", "r.k"];
  const tailR = ["rdk", "rdk", "rdk", "ddk", "d.k", "k.k"];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    // 交互に波打つ長い垂れ先
    for (let j = 0; j < tailL.length; j++) {
      const u = (j + 1) / tailL.length;
      const wL = Math.round(Math.sin(ph - u * 2.2) * u * 1.4);
      const wR = Math.round(Math.sin(ph + Math.PI - u * 2.2) * u * 1.4);
      for (let i = 0; i < 3; i++) {
        dot(7 - Math.floor(u * 2) + i + wL, 11 + j, tailL[j][i]);
        dot(12 + Math.floor(u * 2) + i + wR, 11 + j, tailR[j][i]);
      }
    }
    // ふんわり蝶結びの本体
    for (let j = 0; j < bow.length; j++) {
      const r = bow[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 5 + j, r[i]);
    }
    return canvas;
  };
})();
return hairribbon_8bit;
}
]);
