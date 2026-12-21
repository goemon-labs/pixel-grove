window.pixelBatch("2811-8bit",[
function(){
const mittens_8bit = (() => {
  // ミトン手袋　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#761224", d: "#b01e30", r: "#e03242", R: "#fc6c72",
    s: "#8a9ec6", a: "#bccce8", w: "#eaf2fc", W: "#ffffff"
  };

  const mitL = [
    "...RRrr...",
    "..Rrrrrd..",
    "..rrWrkd..",
    "..rWWWrk..",
    "RrrrrWrk..",
    "rrkrrrrk..",
    ".dkrWrdk..",
    "..rrrrdd..",
    ".sWwaWwas.",
    ".swWswWas.",
    ".saaasass."
  ];
  const mitR = [
    "...rrrd...",
    "..rRrrrk..",
    "..rrWrdk..",
    "..rWWWrk..",
    "..krWrrrRd",
    "..krrrdrdk",
    "..kdWrdkk.",
    "..ddrrdk..",
    ".sWwaWwas.",
    ".swWswWas.",
    ".saaasass."
  ];
  const cuffWideL = [
    "sWWwaWwas.",
    "swwaswWas.",
    "saaasasas."
  ];
  const cuffWideR = [
    ".sWwaWwWss",
    ".swWswWass",
    ".saaasasss"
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
    const waveL = Math.sin(ph);
    const waveR = Math.sin(ph + Math.PI);
    const dyL = waveL > 0.35 ? -1 : 0;
    const dyR = waveR > 0.35 ? -1 : 0;

    // 左ミトン（親指は左外側）
    for (let j = 0; j < 8; j++) {
      const r = mitL[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 7 + j + dyL, r[i]);
    }
    const cL = waveL > 0.25 ? cuffWideL : mitL.slice(8);
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < cL[j].length; i++) dot(2 + i, 15 + j + dyL, cL[j][i]);
    }

    // 右ミトン（親指は右外側）
    for (let j = 0; j < 8; j++) {
      const r = mitR[j];
      for (let i = 0; i < r.length; i++) dot(12 + i, 7 + j + dyR, r[i]);
    }
    const cR = waveR > 0.25 ? cuffWideR : mitR.slice(8);
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < cR[j].length; i++) dot(12 + i, 15 + j + dyR, cR[j][i]);
    }
    return canvas;
  };
})();
return mittens_8bit;
},
function(){
const pajamas_8bit = (() => {
  // パジャマ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#5e86b2", m: "#88b2de", b: "#b0d4f4", l: "#d6ecfc",
    s: "#c2d0e6", W: "#fafcff"
  };

  const sleeveL = ["lWb", "bWb", "bWb", "bmb", "Wmm", "kmm"];
  const sleeveR = ["Wkb", "bkb", "bkb", "mkk", "skk", "kkk"];
  const shirt = [
    "...WWkWW..",
    "..WWlkmWW.",
    ".blbWlWmk.",
    ".bWlbWmkb.",
    ".bWlbWmbb.",
    ".bWlbWmbk.",
    ".bWlbWmbk.",
    ".bWlbWmbk.",
    ".WWWWWWWs."
  ];
  const pants = [
    "WWWWWWWss",
    "mbbbbbbkk",
    "bWbb.bWbk",
    "bWbb.bWbk",
    "bWbb.bWbk",
    "bWbm.bWbk",
    "WWWW.WWWs",
    "mmkk.mmkk"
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
    const swayTop = Math.sin(ph);
    const swayLeg = Math.sin(ph - 0.8);
    const pktBob = Math.sin(ph * 2) > 0.45 ? -1 : 0;

    // 長袖パジャマ上着（内側に重ねて隙間ゼロ）
    for (let j = 0; j < sleeveL.length; j++) {
      const u = j / (sleeveL.length - 1);
      const dx = Math.round(swayTop * u * 1.0);
      for (let i = 0; i < 3; i++) {
        dot(4 + i + dx, 4 + j, sleeveL[j][i]);
        dot(15 + i + dx, 4 + j, sleeveR[j][i]);
      }
    }
    for (let j = 0; j < shirt.length; j++) {
      const u = Math.max(0, (j - 3) / 6);
      const dx = Math.round(swayTop * u * 0.65);
      const r = shirt[j];
      for (let i = 0; i < r.length; i++) dot(6 + i + dx, 2 + j, r[i]);
    }
    dot(11, 5, "W"); dot(11, 7, "W"); dot(11, 9, "s");
    const py = 5 + pktBob;
    dot(13, py, "W"); dot(14, py, "W");
    dot(13, py + 1, "b"); dot(14, py + 1, "k");

    // ズボン
    for (let j = 0; j < pants.length; j++) {
      const u = Math.max(0, (j - 2) / 5);
      const dx = Math.round(swayLeg * u * 0.9);
      const r = pants[j];
      for (let i = 0; i < r.length; i++) dot(6 + i + dx, 12 + j, r[i]);
    }
    return canvas;
  };
})();
return pajamas_8bit;
},
function(){
const cardigan_8bit = (() => {
  // カーディガン　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#9a8266", m: "#c2ac8c", b: "#e4d2b2", l: "#f4e8ce",
    h: "#fff8e8", d: "#522e16", w: "#8c5228", o: "#c68648"
  };

  const sleeveL = ["hlbb", "blmb", "bmbb", "blmb", "bmbb", "blmb", "bmbb", "lmbb", "bmkb", "kkmk"];
  const sleeveR = ["bbmk", "mmmk", "bbmk", "mmmk", "bbmk", "mmmk", "bbmk", "mmmk", "mmkk", "kkkk"];
  const upper = [
    "...hlbkkblm...",
    "..hlbl..blbm..",
    ".hlbll..llmbk.",
    ".blbhl..lmbmk.",
    ".bmblh..lmbmk.",
    ".blblh.wmbmmk.",
    ".bmblh.wmbmmk.",
    ".blbml.dmbmmk.",
    ".bmblh.wmbmmk."
  ];
  const lower = [
    ".bmblh.wmbmmk.",
    ".bmbml.dmbmmk.",
    ".kmbml.dmmkmk.",
    ".bmbml.dmbmmk.",
    ".bmblh.dmbmmk.",
    ".kmbml.dmbkmk.",
    ".lmbmh.wmbmmk.",
    ".kmkmk.kmkmkk."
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
    const breeze = Math.sin(ph);

    // ざっくり編みの両袖（内側に重ねて隙間ゼロ）
    for (let j = 0; j < sleeveL.length; j++) {
      const u = j / (sleeveL.length - 1);
      const dx = Math.round(breeze * u * 1.0);
      for (let i = 0; i < 4; i++) {
        dot(3 + i + dx, 6 + j, sleeveL[j][i]);
        dot(17 + i + dx, 6 + j, sleeveR[j][i]);
      }
    }
    // 前開き身頃（上部）
    for (let j = 0; j < upper.length; j++) {
      const r = upper[j];
      for (let i = 0; i < r.length; i++) dot(5 + i, 4 + j, r[i]);
    }
    // 裾（風で少し開いて揺れる）
    for (let j = 0; j < lower.length; j++) {
      const u = j / (lower.length - 1);
      const dx = Math.round(breeze * u * 0.8);
      const spread = Math.abs(breeze) > 0.65 && j > 4 ? 1 : 0;
      const r = lower[j];
      for (let i = 0; i < r.length; i++) {
        if (r[i] === ".") continue;
        const px = i < 7 ? 5 + i + dx - spread : 5 + i + dx + spread;
        dot(px, 12 + j, r[i]);
      }
    }
    // 木の丸ボタン
    for (const by of [9, 12, 15, 17]) {
      const u = Math.max(0, (by - 12) / 7);
      const bx = 12 + Math.round(breeze * u * 0.65);
      dot(bx, by, by === 12 || by === 15 ? "o" : "w");
      dot(bx, by + 1, "d");
    }
    return canvas;
  };
})();
return cardigan_8bit;
},
function(){
const denimjacket_8bit = (() => {
  // デニムジャケット　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#223458", d: "#365280", b: "#5276a8", l: "#769cca",
    h: "#a4c2e4", g: "#c6923e", o: "#d67e3a",
    G: "#ffdc98", W: "#fffcf0"
  };

  const sleeveL = ["lbbd", "hbbd", "hbdd", "lbdd", "bbdd", "bbdd", "bddk", "bddk", "bdkk", "gggg", "ddkk"];
  const sleeveR = ["bddk", "bddk", "dddk", "dddk", "ddkk", "ddkk", "dkkk", "dkkk", "dkkk", "gggg", "kkkk"];
  const torso = [
    "...hlkklbk..",
    "..lgglklgg..",
    ".bbblbbgbd..",
    ".bgggbgggbk.",
    ".bhlhgbhlbk.",
    ".bgggbgbbgk.",
    ".bhbggbbbgk.",
    ".bbbggbbbbk.",
    ".bbblgbbbd..",
    ".dbblgbbdk..",
    ".dbbbgbbdk..",
    ".ggggggggg..",
    ".dddddkkkk.."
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
    const collarLift = Math.sin(ph * 2) > 0.55 ? -1 : 0;

    // 色落ちした青い両袖（内側に重ねて隙間ゼロ）
    for (let j = 0; j < sleeveL.length; j++) {
      const u = j / (sleeveL.length - 1);
      const dx = Math.round(sway * u * 1.0);
      for (let i = 0; i < 4; i++) {
        dot(3 + i + dx, 6 + j, sleeveL[j][i]);
        dot(17 + i + dx, 6 + j, sleeveR[j][i]);
      }
    }
    // 身頃と胸ポケット
    for (let j = 0; j < torso.length; j++) {
      const r = torso[j];
      for (let i = 0; i < r.length; i++) {
        const lift = j === 1 && (i === 2 || i === 3 || i === 8 || i === 9) ? collarLift : 0;
        dot(6 + i, 5 + j + lift, r[i]);
      }
    }
    // 銅ボタンが順にきらりと光る
    const btns = [[11, 7], [11, 10], [11, 13], [11, 15], [8, 8], [14, 8]];
    const act = ((t / N) * 10) % 10;
    for (let i = 0; i < btns.length; i++) {
      const [bx, by] = btns[i];
      const lit = Math.abs(act - i) < 0.9;
      dot(bx, by, lit ? "W" : "o");
      if (lit && t % 4 < 2) dot(bx, by - 1, "G");
    }
    dot(4 + Math.round(sway), 16, "o");
    dot(19 + Math.round(sway), 16, "o");
    return canvas;
  };
})();
return denimjacket_8bit;
},
function(){
const overalls_8bit = (() => {
  // オーバーオール　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#203056", d: "#344e80", b: "#4e72a8", l: "#7498ca",
    g: "#ce9c3e", a: "#a4721a", y: "#eebc42", Y: "#fff2a8"
  };

  const upper = [
    "..gb..bg..",
    "..lb..bk..",
    "..lb..bk..",
    ".gggggggg.",
    ".lbbbbbdk.",
    ".lbggggdk.",
    ".lbglbgdk.",
    ".lbggggdk.",
    "gbbbbbbbbg",
    "lbblbbgdkk",
    "gblbggbdkg",
    "bbblbbgdkk"
  ];
  const legs = [
    "lbbdk.bddk",
    "lbbdk.bddk",
    "lbbdk.bddk",
    "lbbdk.bddk",
    "ggggg.gggg",
    "ddkkk.ddkk"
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

    // 肩ひも・胸当て・腰部分
    for (let j = 0; j < upper.length; j++) {
      const r = upper[j];
      for (let i = 0; i < r.length; i++) dot(6 + i, 2 + j, r[i]);
    }
    // 両裾がそろって軽く揺れる
    for (let j = 0; j < legs.length; j++) {
      const u = j / (legs.length - 1);
      const dx = Math.round(sway * u * 1.15);
      const r = legs[j];
      for (let i = 0; i < r.length; i++) dot(6 + i + dx, 14 + j, r[i]);
    }
    // 胸元の金属留め具（小さく光る）
    const lit = (t % 24 >= 6 && t % 24 <= 12);
    dot(8, 5, lit ? "Y" : "y"); dot(9, 5, "a");
    dot(12, 5, lit ? "Y" : "y"); dot(13, 5, "a");
    if (lit && t % 24 >= 8 && t % 24 <= 10) dot(8, 4, "Y");
    // 腰のサイドボタン
    dot(6, 11, "y"); dot(15, 11, "y");
    return canvas;
  };
})();
return overalls_8bit;
},
function(){
const blazer_8bit = (() => {
  // ブレザー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    h: "#0c1226", k: "#141c3c", n: "#223060", b: "#344888",
    l: "#526cb2", r: "#b62436", o: "#926216", g: "#d6a22a",
    y: "#fcd44e", W: "#fffad4"
  };

  const sleeveL = ["lbbn", "lbbn", "lbbn", "lbnn", "bbnn", "bbnn", "bbnn", "bnnk", "bnnk", "bnnk", "nnkk", "ygkk", "nnkk"];
  const sleeveR = ["bnkk", "bnkk", "bnkk", "nnkk", "nnkk", "nnkk", "nkkk", "nkkk", "nkkk", "nkkk", "kkkk", "kgkk", "kkkk"];
  const torso = [
    ".llhhhhnn.",
    ".nllhhbbn.",
    "bbnlhhbnkk",
    "bbblhhbnkk",
    "bbblhnbnkk",
    "bbbnknbyyk",
    "bbbbnnbryk",
    "bbbbknbgyk",
    "bbbnnbbnnk",
    "bbbbknbnnk",
    "bllbbnllnk",
    "bkkbbnkknk",
    "bbbnnbbnnk",
    "nbbknbbnkk",
    ".nnk.nkkk."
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

    // 両袖（内側に重ねて隙間ゼロ）
    for (let j = 0; j < sleeveL.length; j++) {
      const u = j / (sleeveL.length - 1);
      const dx = Math.round(sway * u * 1.0);
      for (let i = 0; i < 4; i++) {
        dot(3 + i + dx, 6 + j, sleeveL[j][i]);
        dot(17 + i + dx, 6 + j, sleeveR[j][i]);
      }
    }
    // 紺の身頃と左胸の紋章
    for (let j = 0; j < torso.length; j++) {
      const u = Math.max(0, (j - 8) / 6);
      const dx = Math.round(sway * u * 0.65);
      const r = torso[j];
      for (let i = 0; i < r.length; i++) dot(7 + i + dx, 4 + j, r[i]);
    }
    // 二つの金ボタンに白い光が斜めに渡る
    const sheen = (t % 32) / 32;
    for (let idx = 0; idx < 2; idx++) {
      const by = idx === 0 ? 11 : 13;
      const lit = Math.abs(sheen - (0.2 + idx * 0.35)) < 0.16;
      dot(11, by, lit ? "W" : "y");
      dot(12, by, lit ? "y" : "g");
      dot(11, by + 1, "g");
      dot(12, by + 1, "o");
    }
    return canvas;
  };
})();
return blazer_8bit;
},
function(){
const sailoruniform_8bit = (() => {
  // セーラー服　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#889ec6", a: "#b8cbe6", w: "#e6f0fc", W: "#fffefc",
    k: "#162248", n: "#243872", b: "#3a569c",
    d: "#92162a", r: "#d62a3e", R: "#fc626c"
  };

  const sleeveL = ["Wwaa", "Wwaa", "Wwas", "Wwas", "wwas", "wwas", "wwas", "aass", "nkkk", "Wwas", "nkkk", "Wwas"];
  const sleeveR = ["aaws", "aaws", "aass", "aass", "asss", "asss", "asss", "ssss", "kkkk", "asss", "kkkk", "asss"];
  const blouse = [
    ".Wwwwwwaas..",
    ".Wwwwwaaas..",
    ".Wwwwwaaas..",
    ".Wwwwwaaas..",
    ".Wwwwwaaas..",
    ".Wwwwwaasws.",
    ".Wwwwwaasws.",
    ".Wwwwwaasss.",
    ".wwwwaaaass.",
    ".aaaaasssss."
  ];
  const collar = [
    ".bnnwnnnnk.",
    "bnnWkkWnnkk",
    "bWnkwwknWkk",
    "bWnbwwbnWkk",
    "bnWnaanWnkk",
    ".bWWrrWWkk.",
    "..nnRRnnk..",
    "...kRRdk..."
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
    const flap = Math.sin(ph - 0.3) > 0.55 ? -1 : 0;

    // 白い両袖（内側に重ねて隙間ゼロ・紺袖口に白二本線）
    for (let j = 0; j < sleeveL.length; j++) {
      const u = j / (sleeveL.length - 1);
      const dx = Math.round(sway * u * 0.9);
      for (let i = 0; i < 4; i++) {
        dot(3 + i + dx, 6 + j, sleeveL[j][i]);
        dot(17 + i + dx, 6 + j, sleeveR[j][i]);
      }
    }
    // 白い上着の身頃
    for (let j = 0; j < blouse.length; j++) {
      const u = j / (blouse.length - 1);
      const dx = Math.round(sway * u * 0.45);
      const r = blouse[j];
      for (let i = 0; i < r.length; i++) dot(6 + i + dx, 10 + j, r[i]);
    }
    // 大きな紺のセーラー襟（白二本線）
    for (let j = 0; j < collar.length; j++) {
      const r = collar[j];
      for (let i = 0; i < r.length; i++) {
        const lift = j >= 4 && (i <= 2 || i >= 8) ? flap : 0;
        dot(6 + i, 4 + j + lift, r[i]);
      }
    }
    // 赤いスカーフの結び目と風で揺れる垂れ先
    dot(11, 10, "R"); dot(12, 10, "r"); dot(13, 10, "d");
    for (let j = 0; j < 6; j++) {
      const u = j / 5;
      const dx = Math.round(sway * u * 1.3);
      const spread = Math.floor(u * 2.1);
      dot(10 - spread + dx, 11 + j, "R");
      dot(11 - spread + dx, 11 + j, "r");
      dot(13 + spread + dx, 11 + j, "r");
      dot(14 + spread + dx, 11 + j, "d");
    }
    return canvas;
  };
})();
return sailoruniform_8bit;
},
function(){
const raincoat_8bit = (() => {
  // レインコート　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#764c10", s: "#9c6612", d: "#ce9416", y: "#f4c624",
    l: "#ffe45c", W: "#ffface", w: "#fffefa"
  };

  const sleeveL = ["lyyy", "lyyy", "lyyd", "yyyd", "yyyd", "yydd", "yydd", "ydds", "dsss", "dsss"];
  const sleeveR = ["yyss", "yyss", "ydss", "ydss", "ydss", "ddss", "ddss", "dsss", "ssss", "ssss"];
  const hood = [
    "..lyyyd..",
    ".lykkyys.",
    ".lykkyys.",
    ".yyskyys.",
    "..ssyss.."
  ];
  const upper = [
    "lyyywyyyd",
    "lyyydyyyd",
    "lyyyyyyyd",
    "lyyywydds",
    "lyyydddds",
    "lyyywyyys",
    "lyyydddss"
  ];
  const skirt = [
    "lyyywyyydds",
    "lsswdyssyds",
    "lydddyyddss",
    "lyyywyyydss",
    "lsswydssyds",
    "lyyywyyydds",
    "sssssssssss"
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
    const sheenX = 2 + (t / N) * 26;

    function shade(x, y, c) {
      if (c === "y" || c === "l") {
        const d = Math.abs((x + y * 0.4) - sheenX);
        if (d < 0.8) return "W";
        if (d < 1.8) return "l";
      }
      return c;
    }

    // 両袖（内側に重ねて隙間ゼロ）
    for (let j = 0; j < sleeveL.length; j++) {
      const u = j / (sleeveL.length - 1);
      const dx = Math.round(sway * u * 0.7);
      for (let i = 0; i < 4; i++) {
        dot(3 + i + dx, 7 + j, shade(3 + i, 7 + j, sleeveL[j][i]));
        dot(17 + i + dx, 7 + j, shade(17 + i, 7 + j, sleeveR[j][i]));
      }
    }
    // フード
    for (let j = 0; j < hood.length; j++) {
      for (let i = 0; i < hood[j].length; i++) dot(7 + i, 3 + j, shade(7 + i, 3 + j, hood[j][i]));
    }
    // 身頃上部
    for (let j = 0; j < upper.length; j++) {
      for (let i = 0; i < upper[j].length; i++) dot(7 + i, 7 + j, shade(7 + i, 7 + j, upper[j][i]));
    }
    // 裾と大きな前ポケット（軽く揺れる）
    for (let j = 0; j < skirt.length; j++) {
      const u = j / (skirt.length - 1);
      const dx = Math.round(sway * u * 1.1);
      for (let i = 0; i < skirt[j].length; i++) dot(6 + i + dx, 14 + j, shade(6 + i, 14 + j, skirt[j][i]));
    }
    return canvas;
  };
})();
return raincoat_8bit;
},
function(){
const polo_8bit = (() => {
  // ポロシャツ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#123428", d: "#1e523e", g: "#307656", l: "#4e9e72",
    s: "#bacee0", W: "#fafcff"
  };

  const torso = [
    ".llkkkdd..",
    "lglkWkddg.",
    "lggdgdggdd",
    "lggdWdggdd",
    "lggkdkggdd",
    "lgggggggdd",
    "lgggggggdd",
    "lgggggggdd",
    "lgggggggdd",
    "lggggggddk",
    "gggggggddk",
    "gggggggddk",
    "kkkkkkkddk"
  ];
  const slL = ["lggg", "lggg", "lggd", "Wsss", "gddd"];
  const slR = ["ggdd", "ggdd", "gddk", "sssW", "ddkk"];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const collarLift = Math.sin(ph) > 0.45 ? -1 : 0;

    // 半袖（内側に重ねて隙間ゼロ・袖口に白い細線）
    for (let j = 0; j < slL.length; j++) {
      const out = j > 2 ? 1 : 0;
      for (let i = 0; i < 4; i++) {
        dot(3 + i - out, 6 + j, slL[j][i]);
        dot(15 + i + out, 6 + j, slR[j][i]);
      }
    }
    // 身頃と襟（裾が左から右へ軽く波打つ）
    for (let j = 0; j < torso.length; j++) {
      const r = torso[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === ".") continue;
        const lift = j === 1 && (i <= 1 || i >= 7) ? collarLift : 0;
        const wave = j >= 11 ? (Math.sin(ph - (i / 9) * 3.8) > 0.45 ? -1 : 0) : 0;
        dot(6 + i, 4 + j + lift + wave, ch);
      }
    }
    // 胸元の白ボタン二つ
    dot(10, 6, "W"); dot(10, 8, "W");
    return canvas;
  };
})();
return polo_8bit;
},
function(){
const tanktop_8bit = (() => {
  // タンクトップ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#225286", d: "#2e6ca8", m: "#4c98d6", b: "#74c0f0",
    l: "#a8e0fc", W: "#e0f6ff"
  };

  const top = [
    ".lbd..kkk..dbd.",
    ".lbd..kkk..dbd.",
    ".lbd..kkk..dbd.",
    ".lbbk.kk..kbbd.",
    "llbblbllllbbddd",
    "lbmbmbmbmbmbmdd",
    "lbmbmbmbmbmbmdd",
    "lbmbmbmbmbmbmdd",
    "lbmbmbmbmbmbmdd"
  ];
  const bot = [
    "lbmbmbmbmbmbmdd",
    "lbmbmbmbmbmbmdd",
    "lbmbmbmbmbmbmdd",
    "lbmbmbmbmbmbmdd",
    "lmbmbmbmbmbmbdd",
    "lmbmbmbmbmbmbdd",
    "bmbmbmbmbmbmddd",
    "ddddddddddddddd"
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
    const lightY = 2 + (t / N) * 18;

    function shade(x, y, c) {
      if ((c === "b" || c === "l") && Math.abs((y + x * 0.15) - lightY) < 1.5) {
        return Math.abs((y + x * 0.15) - lightY) < 0.7 ? "W" : "l";
      }
      return c;
    }

    for (let j = 0; j < top.length; j++) {
      const r = top[j];
      for (let i = 0; i < r.length; i++) {
        dot(3 + i, 2 + j, shade(3 + i, 2 + j, r[i]));
      }
    }
    for (let j = 0; j < bot.length; j++) {
      const u = j / (bot.length - 1);
      const dx = Math.round(sway * u * 1.1);
      const r = bot[j];
      for (let i = 0; i < r.length; i++) {
        dot(3 + i + dx, 11 + j, shade(3 + i, 11 + j, r[i]));
      }
    }
    return canvas;
  };
})();
return tanktop_8bit;
}
]);
