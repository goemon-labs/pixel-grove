window.pixelBatch("2001-8bit",[
function(){
const giraffe_plain_8bit = (() => {
  // キリン　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#713027", J: "#aa5023", O: "#e18425", G: "#ffbd39",
    Y: "#fff38b", I: "#ffe4a5", K: "#271821", W: "#fffcf5"
  };

  const body = [
    "......OH.",
    "......GH.",
    ".....OGH.",
    ".....GGH.",
    ".GGJOGG..",
    "GGJGGJGG.",
    "OGGOGGGO.",
    ".O.G.O.G.",
    ".O.G.O.G.",
    ".O.G.O.G.",
    ".O.G.O.G.",
    ".H.H.H.H."
  ];

  const head = [
    ".H.H...",
    ".O.O...",
    "GGGY...",
    "GOGYI..",
    "GGIIKI.",
    ".GIII.."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const sway = Math.sin(t * Math.PI / 30);
    const hdy = Math.round(sway * 0.7);
    const flick = pulse(t, 14, 22, 24, 32);
    const tailDx = Math.round(sway * 0.9);

    // 尻尾
    dot(4, 12, "J");
    dot(3 + (tailDx > 0 ? 1 : 0), 13, "J");
    dot(3 + tailDx, 14, "J");
    dot(2 + tailDx, 15, "H");
    dot(3 + tailDx, 15, "H");
    dot(2 + tailDx, 16, "H");

    // 胴・首・4本脚
    paint(body, 5, 8);
    // たてがみ
    dot(11, 7, "H");
    dot(10, 8, "H");

    // 耳（パタッと後ろへ倒れる）
    if (flick > 0.5) {
      dot(10, 5 + hdy, "O");
      dot(11, 4 + hdy, "G");
    } else {
      dot(11, 4 + hdy, "O");
      dot(11, 5 + hdy, "G");
    }

    // 頭・角・口元
    paint(head, 12, 2 + hdy);
    // 目（まばたき）
    if (t >= 36 && t < 39) {
      dot(14, 5 + hdy, "K");
      dot(15, 5 + hdy, "K");
    } else {
      dot(15, 4 + hdy, "W");
      dot(15, 5 + hdy, "K");
    }
    return canvas;
  };
})();
return giraffe_plain_8bit;
},
function(){
const zebra_plain_8bit = (() => {
  // シマウマ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#2b253d", B: "#585274", S: "#8887a7",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5"
  };

  const torso = [
    ".WDCWDWDWC.",
    "WDWDCWDCWDW",
    "WDWCWDWDSDS",
    "WDCWDCWDADA",
    ".ADCS.ADSA."
  ];

  const legs = [
    "..W.S..W.S.",
    "..D.B..D.B.",
    "..W.S..W.S.",
    "..D.D..D.D."
  ];

  const head = [
    ".D.D..",
    ".BDWW.",
    "DDWCDW",
    "BCWCDD",
    "ADCDBD",
    "..AA.."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) dot(x + i, y + j, rows[j][i]);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const lean = pulse(t, 9, 25, 31, 48);
    const ldx = Math.round(lean * 0.7);
    const nod = Math.round(lean * 0.8);
    const swish = pulse(t, 20, 27, 29, 41);
    const earFlick = pulse(t, 36, 42, 43, 50);

    // 尻尾（払う）
    const tx = swish > 0.45 ? -1 : 0;
    const ty = swish > 0.65 ? -1 : 0;
    dot(4, 11, "B");
    dot(3, 12, "B");
    dot(3 + tx, 13 + ty, "D");
    dot(2 + tx, 14 + ty, "D");
    dot(3 + tx, 14 + ty, "B");
    dot(2 + tx, 15 + ty, "D");

    // 4本脚（胴体にしっかり接続）
    paint(legs, 4, 16);
    // 丸みのある白い胴体と黒いしま
    paint(torso, 4, 11);

    // 首と短く立つ黒いたてがみ
    dot(11 + ldx, 10, "D"); dot(12 + ldx, 10, "W"); dot(13 + ldx, 10, "D"); dot(14 + ldx, 10, "C");
    dot(11 + ldx, 9, "D"); dot(12 + ldx, 9, "C"); dot(13 + ldx, 9, "D"); dot(14 + ldx, 9, "W");
    dot(11 + ldx, 8, "B"); dot(12 + ldx, 8, "W"); dot(13 + ldx, 8, "D"); dot(14 + ldx, 8, "C");

    // 頭と濃い鼻先
    paint(head, 12 + ldx, 3 + nod);
    if (earFlick > 0.5) {
      dot(12 + ldx, 4 + nod, "D");
      dot(13 + ldx, 3 + nod, "A");
    }
    // 目（まばたき）
    if (t >= 41 && t <= 43) {
      dot(15 + ldx, 6 + nod, "D");
    } else {
      dot(15 + ldx, 5 + nod, "W");
      dot(15 + ldx, 6 + nod, "D");
    }
    return canvas;
  };
})();
return zebra_plain_8bit;
},
function(){
const seaotter_8bit = (() => {
  // ラッコ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", H: "#512935", J: "#804039", O: "#ad6441",
    T: "#d69760", I: "#ffd69a", F: "#fff2d2"
  };

  const body = [
    "...OOJJJJOJ..",
    "..OOOTOOJJJJ.",
    ".OJOOOOJJJJJH",
    "HHJJJJJJJJJHH",
    ".HHHHHHHHHHH."
  ];

  const face = [
    "..TTT..",
    ".OFFFT.",
    "TFFFFFT",
    "IFFIFII",
    "IFFIHFI",
    ".TIIIT.",
    "..OOO.."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) dot(x + i, y + j, rows[j][i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const th = t * Math.PI / 24;
    const bob = Math.round(Math.sin(th) * 0.8);
    const kick = Math.sin(th * 2);
    const k1 = Math.round(kick * 0.8);
    const pawDy = Math.round(Math.cos(th * 2) * 0.6);
    const hDy = bob - Math.round(Math.cos(th) * 0.6);

    // 後ろ足（交互に水をかく）
    dot(2, 10 + bob + k1, "J");
    dot(3, 10 + bob + k1, "H");
    dot(3, 11 + bob + k1, "H");
    dot(2, 12 + bob - k1, "O");
    dot(3, 12 + bob - k1, "J");
    dot(4, 12 + bob - k1, "H");
    dot(4, 13 + bob - k1, "H");

    // 仰向けのふっくら胴体
    paint(body, 3, 11 + bob);

    // 丸いクリーム色の顔（右向き）
    paint(face, 13, 6 + hDy);
    // 左上の丸耳
    dot(13, 7 + hDy, "J");
    dot(13, 8 + hDy, "H");
    // 目（右寄り横顔バランス・まばたき）
    if (t >= 32 && t <= 34) {
      dot(16, 8 + hDy, "K");
      dot(17, 8 + hDy, "K");
    } else {
      dot(16, 8 + hDy, "K");
    }
    // 濃い鼻先（右）
    dot(18, 9 + hDy, "K");
    dot(17, 10 + hDy, "H");

    // 胸にそろえた前足
    dot(11, 10 + bob + pawDy, "J");
    dot(12, 10 + bob + pawDy, "O");
    dot(13, 10 + bob + pawDy, "J");
    dot(11, 11 + bob + pawDy, "H");
    dot(12, 11 + bob + pawDy, "J");
    dot(13, 11 + bob + pawDy, "H");

    return canvas;
  };
})();
return seaotter_8bit;
},
function(){
const prairiedog_8bit = (() => {
  // プレーリードッグ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", H: "#783725", J: "#985130",
    O: "#d5813c", T: "#efac57", I: "#ffdb91", F: "#ffefbf"
  };

  const torso = [
    "..JOTTTII..",
    ".JJOTTTIIF.",
    ".JOTTTIFFF.",
    ".JOTTTIFFF.",
    ".OTTTIIFFF.",
    "OTTTTIIFFFJ",
    "OTTTTIIFFIJ",
    "OOTTTIIOOJH",
    ".OOJJJJJHH.",
    ".JJHHHHHH.."
  ];

  const head = [
    "..III..",
    ".OTTTI.",
    "JOTTTIF",
    "JOTTTFF",
    "JOTIIIF",
    ".JOOII."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) dot(x + i, y + j, rows[j][i]);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const sniff = pulse(t, 10, 21, 29, 45);
    const twitch = Math.round(Math.sin(t * Math.PI / 4) * sniff);
    const lift = Math.round(sniff);
    const tailDy = Math.round(Math.sin(t * Math.PI / 30) * 0.7);

    // 先の黒い短い尾
    dot(6, 16, "J");
    dot(5, 16 + tailDy, "T");
    dot(4, 15 + tailDy, "D");
    dot(4, 16 + tailDy, "D");
    dot(5, 17, "H");

    // 立ち上がった胴体
    paint(torso, 6, 9);
    // 足元（固定）
    dot(8, 19, "H"); dot(9, 19, "H"); dot(10, 19, "H");
    dot(12, 19, "H"); dot(13, 19, "H"); dot(14, 19, "H");

    // 丸い頭（見張り時に少し持ち上げ鼻をひくつかせる）
    const hx = 8;
    const hy = 3 - lift;
    paint(head, hx, hy);
    // 頭と首を滑らかにつなぐ
    dot(9, 8, "O"); dot(10, 8, "T"); dot(11, 8, "T"); dot(12, 8, "I"); dot(13, 8, "I");
    // 小さな耳
    dot(8, hy + 1, "H");
    dot(9, hy + 1, "J");
    // 鼻（ひくつき）
    if (sniff > 0.3) {
      dot(15, hy + 2 - (twitch > 0 ? 1 : 0), "K");
      dot(15, hy + 3, "F");
    } else {
      dot(15, hy + 3, "K");
    }
    // 目（まばたき）
    if (t >= 38 && t <= 40) {
      dot(12, hy + 2, "K");
      dot(13, hy + 2, "K");
    } else {
      dot(12, hy + 2, "K");
      dot(12, hy + 1, "F");
    }

    // 胸の短い前足
    const py = 12 - (lift > 0 ? 1 : 0) + (twitch > 0 ? 1 : 0);
    dot(13, py, "T"); dot(14, py, "I"); dot(15, py, "O");
    dot(14, py + 1, "H"); dot(15, py + 1, "H");

    return canvas;
  };
})();
return prairiedog_8bit;
},
function(){
const bushwarbler_8bit = (() => {
  // ウグイス　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", V: "#40372a", N: "#67622e", U: "#9a973f",
    L: "#c0bf59", F: "#fff0c1", I: "#ddc58b", J: "#a84e29",
    O: "#cf722e"
  };

  const body = [
    "....UUULL...",
    "...ULLLLFF..",
    "...ULNNUFF..",
    "..UUUULUFF..",
    ".UUUUUUUFF..",
    ".NUUUIIFFFF.",
    "NNUUIFFFFFF.",
    "NNUUNFFFFFF.",
    ".NNUIIFFFF..",
    "..NNNIFFI...",
    "...VVNNN...."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const sing = Math.min(1, pulse(t, 9, 13, 19, 22) + pulse(t, 23, 26, 28, 32));
    const lift = pulse(t, 6, 18, 25, 40);
    const hy = sing > 0.5 ? -1 : 0;

    // 脚（固定）
    dot(11, 16, "J"); dot(11, 17, "J"); dot(11, 18, "O"); dot(10, 18, "O"); dot(12, 18, "O");
    dot(14, 16, "J"); dot(14, 17, "J"); dot(14, 18, "O"); dot(13, 18, "O"); dot(15, 18, "O");

    // 長い尾（さえずり時にぐっと上がる）
    const td = Math.round(lift * 2);
    dot(7, 13, "N"); dot(6, 13, "N");
    dot(5, 13 - (td > 0 ? 1 : 0), "V");
    dot(4, 12 - td, "N"); dot(5, 12 - td, "U");
    dot(3, 12 - td, "V"); dot(4, 11 - td, "V");
    dot(2, 11 - td, "V"); dot(3, 11 - td, "N");

    // 丸い胴体・淡い眉斑・白っぽいのど
    paint(body, 6, 5 + hy);
    // さえずり時の膨らむのど
    if (sing > 0.45) {
      dot(17, 9 + hy, "F");
      dot(17, 10 + hy, "F");
      dot(17, 11 + hy, "I");
    }

    // 翼の濃い線
    dot(8, 10 + hy, "V"); dot(9, 10 + hy, "U"); dot(10, 10 + hy, "N");
    dot(7, 11 + hy, "V"); dot(8, 11 + hy, "N"); dot(9, 11 + hy, "V"); dot(10, 11 + hy, "V");
    dot(8, 12 + hy, "V"); dot(9, 12 + hy, "V");

    // 目（まばたき）
    if (t >= 42 && t < 45) {
      dot(14, 7 + hy, "K");
      dot(15, 7 + hy, "K");
    } else {
      dot(14, 7 + hy, "K");
      dot(14, 6 + hy, "F");
    }

    // くちばし（さえずり時に開閉）
    if (sing > 0.45) {
      dot(16, 7 + hy, "V"); dot(17, 6 + hy, "V"); dot(18, 6 + hy, "N");
      dot(16, 9 + hy, "O"); dot(17, 9 + hy, "O"); dot(18, 10 + hy, "J");
    } else {
      dot(16, 8 + hy, "V"); dot(17, 8 + hy, "O"); dot(18, 8 + hy, "J");
      dot(19, 8 + hy, "V");
    }
    return canvas;
  };
})();
return bushwarbler_8bit;
},
function(){
const manta_plain_8bit = (() => {
  // マンタ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#151632", D: "#242049", B: "#393c79", S: "#626bb5",
    A: "#a8b9ed", C: "#dfffff", W: "#fffcf5", Z: "#108398"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const ph = t * Math.PI / 24;
    const drift = Math.round(Math.sin(ph - 1.2) * 0.8);
    const waveFar = Math.round(Math.sin(ph) * 1.1);
    const waveNear = Math.round(Math.sin(ph + 0.35) * 1.1);

    // 長い尾（左へしなる）
    for (let x = 2; x <= 9; x++) {
      const k = (9 - x) / 7;
      const y = 11 + drift + Math.round(Math.sin(ph - k * 2.2) * (0.4 + k * 1.4) + k * 1.4);
      dot(x, y, x < 5 ? "K" : "D");
      if (x > 6) dot(x, y - 1, "B");
    }

    // 奥の翼（上へ広がる・ゆったり波打ち）
    const fy = waveFar;
    dot(10, 8 + drift + Math.round(fy * 0.3), "B");
    dot(11, 8 + drift + Math.round(fy * 0.3), "B");
    dot(12, 8 + drift + Math.round(fy * 0.3), "B");
    dot(13, 8 + drift + Math.round(fy * 0.3), "D");
    dot(10, 7 + drift + Math.round(fy * 0.6), "S");
    dot(11, 7 + drift + Math.round(fy * 0.6), "B");
    dot(12, 7 + drift + Math.round(fy * 0.6), "B");
    dot(9, 6 + drift + fy, "S"); dot(10, 6 + drift + fy, "B"); dot(11, 6 + drift + fy, "D");
    dot(8, 5 + drift + fy, "B"); dot(9, 5 + drift + fy, "S");
    dot(8, 4 + drift + fy, "D");

    // 藍色の菱形の胴体と白い肩模様（すっきりと）
    const body = [
      "...AAABBBA..",
      "..ASAAABBBB.",
      ".BSBBBBSSBK.",
      "DBBBBBSSBBSD",
      "DBBBSSCCCADD",
      ".DDDBBCCCAA."
    ];
    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) dot(7 + i, 9 + j + drift, body[j][i]);
    }
    // 目と口元
    dot(15, 11 + drift, "W");
    dot(16, 11 + drift, "K");
    dot(15, 12 + drift, "Z");
    dot(16, 12 + drift, "K");

    // 頭の両側の二本の頭びれ（太めでくっきり）
    dot(18, 9 + drift, "B"); dot(19, 9 + drift, "S"); dot(20, 8 + drift, "D");
    dot(18, 12 + drift, "B"); dot(19, 13 + drift, "S"); dot(20, 12 + drift, "D");

    // 手前の翼（左下へ広がる・波打ち）
    const ny = waveNear;
    dot(9, 15 + drift + Math.round(ny * 0.3), "B");
    dot(10, 15 + drift + Math.round(ny * 0.3), "B");
    dot(11, 15 + drift + Math.round(ny * 0.3), "S");
    dot(12, 15 + drift + Math.round(ny * 0.3), "A");
    dot(9, 16 + drift + Math.round(ny * 0.6), "B");
    dot(10, 16 + drift + Math.round(ny * 0.6), "S");
    dot(11, 16 + drift + Math.round(ny * 0.6), "D");
    dot(8, 17 + drift + ny, "B"); dot(9, 17 + drift + ny, "S"); dot(10, 17 + drift + ny, "D");
    dot(7, 18 + drift + ny, "D"); dot(8, 18 + drift + ny, "B");
    dot(7, 19 + drift + ny, "K");

    return canvas;
  };
})();
return manta_plain_8bit;
},
function(){
const guppy_8bit = (() => {
  // グッピー　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", E: "#d22547", R: "#e94021", T: "#ff8918",
    G: "#ffbd32", Y: "#fff38b", Q: "#183562", Z: "#1556b7",
    X: "#12bdec", W: "#fffcf5"
  };

  const body = [
    "...QQZZZZQ..",
    "..QXXWXXGGQ.",
    ".QRXXKXGKWGG",
    "QZRRRZXGKKGG",
    "QZZZRZZXXGGQ",
    ".QQZZXXWXXQ.",
    "...RRQQQQQ.."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) dot(x + i, y + j, rows[j][i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const ph = t * Math.PI / 21;
    const bob = Math.round(Math.sin(ph) * 0.8);
    const beat = Math.sin(ph * 3);
    const wag = Math.round(beat * 0.9);

    // 大きな扇形の橙色の尾びれ（黒い斑点つき・左右に振る）
    const tail = wag > 0 ? [
      ".EE...",
      "ERTGE.",
      "ERKTGE",
      "RGTKYG",
      "ERGTGE",
      "ERKTGE",
      ".EE..."
    ] : wag < 0 ? [
      "..EE...",
      ".ERTE..",
      "ERTKGE.",
      "RGTYGG.",
      "ERKTGE.",
      ".ERTE..",
      "..EE..."
    ] : [
      "..EE...",
      ".ERTGE.",
      "ERKTGE.",
      "RGTKYG.",
      "ERGTGE.",
      "ERKTGE.",
      ".ERE..."
    ];
    // 尾の高さも少し呼吸
    const ty = 7 + bob;
    for (let j = 0; j < tail.length; j++) {
      for (let i = 0; i < tail[j].length; i++) {
        dot(2 + i + (wag > 0 ? 1 : 0), ty + j, tail[j][i]);
      }
    }
    // 尾のふさふさ端
    dot(2, ty + 1, wag < 0 ? "E" : ".");
    dot(2, ty + 5, wag < 0 ? "E" : ".");

    // 背びれ（小さく揺れる）
    const dfx = wag > 0 ? -1 : 0;
    dot(9 + dfx, 6 + bob, "E");
    dot(10 + dfx, 6 + bob, "T");
    dot(11, 6 + bob, "E");
    dot(9, 7 + bob, "T");
    dot(10, 7 + bob, "R");
    dot(11, 7 + bob, "E");

    // 青緑に光る胴体
    paint(body, 8, 8 + bob);
    // 胸びれ（ひらひら）
    const pf = Math.round(Math.cos(ph * 3));
    dot(13, 12 + bob + (pf > 0 ? 1 : 0), "X");
    dot(12, 13 + bob + (pf > 0 ? 1 : 0), "X");
    dot(13, 13 + bob, "Z");

    // きらめき
    if (t >= 20 && t <= 24) {
      dot(11, 8 + bob, "W");
      if (t === 22) {
        dot(10, 8 + bob, "W");
        dot(12, 8 + bob, "W");
        dot(11, 7 + bob, "W");
        dot(11, 9 + bob, "W");
      }
    }
    return canvas;
  };
})();
return guppy_8bit;
},
function(){
const asari_8bit = (() => {
  // アサリ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", H: "#623236", J: "#8b4e38", O: "#af6b49",
    T: "#da9260", I: "#ebc28d", F: "#ffebc4", P: "#ffbea1"
  };

  const lower = [
    ".JJPPPPPPPPJJ.",
    "IIPPPPPPPPPPJJ",
    ".IOJJJJJJJJHH.",
    "..HHIIIIIIHH..",
    "...KKKKKKKK..."
  ];

  const upper = [
    "....JJOOJ.....",
    "...IIFTOOJ....",
    "..IFTOIFTOJ...",
    ".IHOFTOIHOJJ..",
    ".IOOIFFOOHIJ..",
    "ITOOIHHIIOHHJ.",
    "IJJOOOOOIIJJH.",
    ".HJJIIIJJJHH.."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) dot(x + i, y + j, rows[j][i]);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const open = pulse(t, 8, 23, 38, 54);
    const reach = pulse(t, 18, 30, 34, 45);
    const lift = Math.round(open * 2.5);

    // 下の殻（開いたときだけピンクの内側が見える）
    for (let j = 0; j < lower.length; j++) {
      for (let i = 0; i < lower[j].length; i++) {
        const c = lower[j][i];
        if (c === "P" && open < 0.25) dot(2 + i, 11 + j, "J");
        else dot(2 + i, 11 + j, c);
      }
    }

    // 二本の短い水管（右に伸びて引っ込む）
    if (open > 0.55) {
      const len = Math.round(reach * 4);
      for (let i = 0; i < len; i++) {
        const last = i === len - 1;
        dot(14 + i, 10, last ? "J" : i === 0 ? "T" : "I");
        dot(14 + i, 9, last ? "H" : "F");
        dot(14 + i, 12, last ? "J" : "T");
        dot(14 + i, 11, last ? "H" : "I");
      }
      if (len >= 2) {
        dot(14 + len - 1, 9, "K");
        dot(14 + len - 1, 11, "K");
      }
    }

    // 上の殻（山形模様と成長線・閉じた状態はぴったり）
    const baseUpperY = open < 0.25 ? 6 : 5;
    for (let j = 0; j < upper.length; j++) {
      const row = upper[j];
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const dy = -Math.round(lift * (i / 11));
        dot(2 + i, baseUpperY + j + dy, c);
      }
    }

    return canvas;
  };
})();
return asari_8bit;
},
function(){
const stinkbug_8bit = (() => {
  // カメムシ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", Q: "#193936", V: "#235335", N: "#39882f",
    U: "#7fc932", L: "#c1f04c", Y: "#fff38b", T: "#ef9945"
  };

  const shield = [
    "...VVLLNVV...",
    "..VUUULYULNV.",
    ".VNLLULULLNVK",
    "VUUUNNLNNUUVK",
    "VQQUUUNNUUUUV",
    "VQVVUUUNUUUUK",
    ".VNNVVNNNNNV.",
    "..VVNNNNNNV..",
    "...VVVVVVV..."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) dot(x + i, y + j, rows[j][i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const beat = Math.sin(t * Math.PI / 9);
    const turn = Math.sin(t * Math.PI / 18);
    const l1 = Math.round(beat * 0.8);
    const l2 = -l1;
    const bodyDy = Math.round(beat * 0.4);
    const a1 = Math.round(turn * 0.8);

    // 六本の脚（左右交互に動く）
    // 上側
    dot(6 + l1, 5, "N"); dot(5 + l1, 4, "V"); dot(4 + l1, 3, "V");
    dot(9 + l2, 5, "N"); dot(9 + l2, 4, "V"); dot(10 + l2, 3, "V");
    dot(13 + l1, 5, "N"); dot(14 + l1, 4, "V"); dot(15 + l1, 4, "V");
    // 下側
    dot(6 + l1, 15, "N"); dot(5 + l1, 16, "V"); dot(4 + l1, 17, "V");
    dot(9 + l2, 15, "N"); dot(9 + l2, 16, "V"); dot(10 + l2, 17, "V");
    dot(13 + l1, 15, "N"); dot(14 + l1, 16, "V"); dot(15 + l1, 16, "V");

    // 節のある二本の触角（右へ伸びて揺れる）
    dot(16, 9 + bodyDy, "V"); dot(17, 8 + a1, "T"); dot(18, 7 + a1, "N"); dot(19, 6 + a1, "V");
    dot(16, 12 + bodyDy, "V"); dot(17, 13 - a1, "T"); dot(18, 14 - a1, "N"); dot(19, 15 - a1, "V");

    // 盾形の体（三角の背板・光沢ハイライト）
    paint(shield, 4, 6 + bodyDy);
    // 頭部の小さな目
    dot(16, 9 + bodyDy, "K");
    dot(16, 11 + bodyDy, "K");

    return canvas;
  };
})();
return stinkbug_8bit;
},
function(){
const earwig_8bit = (() => {
  // ハサミムシ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#332237", B: "#614355", S: "#ae7a70",
    H: "#612a22", J: "#9d4623", O: "#eb7624", T: "#ef9945",
    W: "#fffcf5"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const ph = t * Math.PI / 24;
    const move = Math.sin(ph * 2);
    const close = pulse(t, 7, 13, 22, 32);
    const pinch = Math.round(close);
    const arch = Math.round(close * 0.9);
    const l1 = Math.round(move * 0.8);
    const l2 = -l1;
    const a1 = Math.round(Math.sin(ph) * 0.8);

    // 六本の黄褐色の脚（上下）
    // 上側
    dot(10 + l1, 8, "O"); dot(9 + l1, 7, "T"); dot(8 + l1, 6, "J");
    dot(13 + l2, 8, "O"); dot(13 + l2, 7, "T"); dot(14 + l2, 6, "J");
    dot(15 + l1, 8, "O"); dot(16 + l1, 7, "T"); dot(17 + l1, 6, "J");
    // 下側
    dot(10 + l1, 14, "O"); dot(9 + l1, 15, "T"); dot(8 + l1, 16, "J");
    dot(13 + l2, 14, "O"); dot(13 + l2, 15, "T"); dot(14 + l2, 16, "J");
    dot(15 + l1, 14, "O"); dot(16 + l1, 15, "T"); dot(17 + l1, 16, "J");

    // 節のある長いこげ茶の胴（腹端が少し持ち上がる）
    const body = [
      "TJHJH.SBBD.OJO.",
      "JJHJH.BBBD.JJWK",
      "JJHJH.DDDD.JJHH",
      "HHKHH.DDDD.HHHH"
    ];
    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) {
        const c = body[j][i];
        if (c === ".") continue;
        const dy = i < 6 ? -arch : 0;
        dot(6 + i, 9 + j + dy, c);
      }
    }
    // 頭部の黒いつやと目
    dot(18, 9, "K");
    dot(18, 12, "K");

    // 触角（右へ伸びて揺れる）
    dot(19, 9, "J"); dot(20, 8 + a1, "T"); dot(21, 7 + a1, "O");
    dot(19, 12, "J"); dot(20, 13 - a1, "T"); dot(21, 14 - a1, "O");

    // 左に曲がった一対の大きなはさみ（腹端と一緒に開閉）
    const py = -arch;
    // 上のはさみ
    dot(5, 9 + py, "J"); dot(4, 8 + py + pinch, "H"); dot(3, 8 + py + pinch, "O");
    dot(2, 9 + py + pinch, "H"); dot(2, 10 + py + pinch, "K");
    // 下のはさみ
    dot(5, 12 + py, "J"); dot(4, 13 + py - pinch, "H"); dot(3, 13 + py - pinch, "O");
    dot(2, 12 + py - pinch, "H"); dot(2, 11 + py - pinch, "K");

    // 胴の境目を埋める
    dot(11, 10, "D"); dot(11, 11, "D"); dot(16, 10, "J"); dot(16, 11, "H");

    return canvas;
  };
})();
return earwig_8bit;
}
]);
