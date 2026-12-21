window.pixelBatch("591-8bit",[
function(){
const milkmaid_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", d: "#64ceff", c: "#258ee8", b: "#2a56ae",
    J: "#aa5128", O: "#ca7026", t: "#ffdab3", K: "#251728",
    s: "#f39964", P: "#ff8980", X: "#3bd7bf", Z: "#10959a",
    R: "#f43c49", A: "#acbfe0", Q: "#0b5263", C: "#daeaff",
    H: "#733828", S: "#8893b6", B: "#59587b", F: "#fff2ce"
  };
  const merchant = [
    "....ddd....",
    "..cdddddcc.",
    ".ccccccccc.",
    ".ccbJJJJJJ.",
    ".cJOtttttt.",
    "bbJOtKtttKt",
    ".bJsPtttttt",
    ".bJXtttttt.",
    ".ZXXWWRWW..",
    ".XXWWWWWW..",
    ".ZXAAWWWW..",
    ".QXWWWWWW..",
    "QXCWWWWWWC.",
    "QXWWWWWWWC.",
    ".QCCCCCCA..",
    "..JJ..JJ...",
    "..JH..JH..."
  ];
  const churn = [
    "..SSSS..",
    ".ACWWCA.",
    ".SBSSBS.",
    ".SAACAS.",
    "SAACCCAS",
    "SACWWCAS",
    "SACCCCAS",
    "SAAAAAAS",
    ".BBBBBS."
  ];
  const hands = [
    ".........tt",
    "...tt....Ft",
    "XXXtt......",
    "QQQ........"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a = (frame % 60) * Math.PI / 30;
    const angle = .18 * Math.sin(a);
    paint(merchant, 0, 0);
    function tilt(rows, x, y) {
      rows.forEach((row, j) => {
        const shift = Math.round((10 - y - j) * angle);
        for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j + Math.round((x + i - 11) * angle), row[i]);
      });
    }
    tilt(churn, 7, 7);
    const y = 8 + Math.round(.65 * Math.cos(a * 2));
    const x = 11 + Math.round(3 * angle);
    dot(x - 2, y, "W", 4);
    dot(x - Math.round(1.3 * Math.sin(2 * a)), y - 1, "W");
    tilt(hands, 4, 8);
    return canvas;
  };
})();
return milkmaid_8bit;
},
function(){
const copperowl_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", X: "#3bd7bf", W: "#fffefd", K: "#251728",
    O: "#ca7026", Y: "#fff28a", Z: "#10959a", Q: "#0b5263",
    D: "#453049", H: "#733828", J: "#aa5128", a: "#202e63"
  };
  const body = [
    ".....GGGGOO.....",
    "...ZZQQDDDQQZ...",
    "..ZXXQDDDDDQXZ..",
    ".ZXXQQDDDDDQXXZ.",
    "QXZZQQDDDDDDZXZQ",
    "QZZQHDDDDDDHQZZQ",
    ".ZQ.HJDDDDJH.QZ.",
    "....JJGGGGJJ....",
    "....GG....GG...."
  ];
  const face = [
    "O.....G.....O",
    "OGOOOGYGOOOGO",
    ".QGGGQXQGGGQ.",
    ".GaaaGGGaaaG.",
    ".GaaaGOGaaaG.",
    ".OGGGOGOGGGO.",
    "..OHHGYGHHH..",
    "....HHGHH...."
  ];
  const back = [
    "....GGG....",
    "..ZXGGGXZ..",
    ".ZXGXXXGXZ.",
    "ZZGXXXXXGZZ",
    "QZGXXGXXGZQ",
    ".QXGGGGGXQ.",
    "..QXXXXXQ..",
    "....GGG...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 18;
    const turn = 2 * Math.PI * Math.max(0, Math.min(1, (t - 18) / 30));
    const ratio = Math.cos(turn);
    const head = ratio < 0 ? back : face;
    const shift = Math.round(Math.sin(turn));
    const width = .46 + .54 * Math.abs(ratio);
    paint(body, 0, 7);
    const swing = .41 * Math.sin(a);
    for (let j = 0; j < 6; j++) dot(8 - Math.round(j * Math.sin(swing)), 8 + j, "G");
    const x = 8 - Math.round(5 * Math.sin(swing));
    dot(x - 1, 12, "G", 3, 2);
    dot(x, 12, "Y");
    dot(x, 14, "O");
    head.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const u = 8 + shift + Math.round((i - (row.length - 1) / 2) * width);
        dot(u, j + 1, row[i]);
      }
    });
    if (ratio > .26) {
      const open = Math.abs(Math.sin(a + .7));
      for (const side of [-1, 1]) {
        const u = 8 + shift + Math.round(side * 3 * width);
        if (open > .3) dot(u - 1, 4, "X", 2, 2);
        dot(u, 5, "K");
        if (open > .55) dot(u + 1, 4, "W");
      }
    }
    return canvas;
  };
})();
return copperowl_8bit;
},
function(){
const anteater_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8893b6", A: "#acbfe0", W: "#fffefd", K: "#251728",
    B: "#59587b", D: "#453049", C: "#daeaff", y: "#9b7d71"
  };
  const body = [
    "...SSASS.",
    "..SSSWWSS",
    ".SSSSKKKB",
    ".SSSKKKKK",
    ".BSKKKKBB",
    ".BKKKWWBB",
    ".BB...DD.",
    ".DD...DD."
  ];
  const tail = [
    ".SSS...",
    "SSASSB.",
    "SSSSBSB",
    "BSSBBB.",
    "BBBDD..",
    "DD....."
  ];
  const arm = [
    "CW.",
    "CWW",
    ".WC",
    ".BB"
  ];
  const head = [
    "y.AS...",
    "SSSKA..",
    ".SSSKA.",
    "..BBSSA",
    "....BSS",
    ".....BD"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a = (frame % 36) * Math.PI / 18;
    const pace = Math.sin(2 * a);
    tail.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(i, 6 + j + Math.round((i - 5) * .21 * Math.cos(a)), row[i]);
    });
    const lift = Math.round(Math.cos(2 * a));
    paint(arm, 10 + Math.round(pace), 9 - Math.max(0, lift));
    paint(body, 3, 4);
    paint(arm, 8 - Math.round(pace), 9 + Math.min(0, lift));
    const slope = .08 + .27 * Math.sin(a);
    head.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(10 + i, 5 + j + Math.round((i - 1) * slope), row[i]);
    });
    return canvas;
  };
})();
return anteater_8bit;
},
function(){
const crystalveil_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", G: "#ffbf2f",
    Y: "#fff28a", n: "#bcf4ff", a: "#202e63", O: "#ca7026",
    H: "#733828"
  };
  const veil = [
    "....gggggg....",
    "..ghhggggghg..",
    "..giihbbhihg..",
    ".ghiihbcbbhhg.",
    ".ghihdcbhbhig.",
    ".hiihdcbbhhig.",
    ".hihdccbbhhig.",
    "ghihccbbbihhhg",
    "ghhbbbbbbhhbhg",
    "GghbbgGghhgbgG",
    "..gggYGGgggg.."
  ];
  const circlet = [
    "......n......",
    "G....aWa....G",
    "GYGGGdWndGGYG",
    ".OOGcdnncGOO.",
    "...OGccaGO...",
    ".....OGO.....",
    "......O......"
  ];
  const pendant = [
    ".H.",
    "cWd",
    ".cd"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    const a = t * Math.PI / 33;
    const wave = y => Math.round(1.28 * Math.sin(a - y * .34) * (y / 13) ** 2);
    veil.forEach((row, j) => paint([row], 1 + wave(j + 2), 2 + j));
    paint(circlet, 1, 0);
    for (const [x, y, delay] of [[2, 11, 0], [7, 13, 17], [12, 11, 34]]) {
      const sway = Math.sin(a - delay * .08);
      const u = x + wave(y);
      pendant.forEach((row, j) => paint([row], u - 1 - Math.round(j * .28 * sway), y + j));
      if (t >= delay && t < delay + 11) {
        dot(u - 1, y + 1, "W", 3);
        dot(u, y, "W", 1, 3);
      }
    }
    if (t >= 51) {
      dot(5, 2, "W", 4);
      dot(7, 1, "W", 1, 3);
    }
    return canvas;
  };
})();
return crystalveil_8bit;
},
function(){
const mangoshave_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", G: "#ffbf2f",
    A: "#acbfe0", C: "#daeaff", S: "#8893b6", d: "#64ceff",
    B: "#59587b", W: "#fffefd", O: "#ca7026", J: "#aa5128"
  };
  const glass = [
    ".AAACCCCCCCCAAA.",
    "SACCCCCCCCCCCCAS",
    ".SAAAddddddAAAS.",
    "..BAdCddddddAB..",
    "...BACWWdddAB...",
    ".....BBBBBB.....",
    ".......AA.......",
    ".......AA.......",
    "....AACCCCAA....",
    ".....SSSSSS....."
  ];
  const ice = [
    ".....CCC......",
    "....CWWWCC....",
    "...WWWWWWC....",
    "..CWWWWWWWC...",
    ".CWWWWWWWWWC..",
    ".WWWWWWWWWWWC.",
    "CWWWWWWWWWWWWC",
    ".CWWWWWWWCCCC.",
    "..CCCWWWWCC..."
  ];
  const fruit = [
    ".........YG..",
    "........YYGG.",
    ".YYG....OGGO.",
    ".GGO.YYG.OO..",
    ".OO.GGGG..GG.",
    "...GGOO..YGGO",
    "...OO....OOO."
  ];
  const drop = [
    ".Y",
    "GG",
    ".J"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = (frame + 32) % 60;
    paint(glass, 0, 6);
    ice.forEach((row, y) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const flow = y * 3 + Math.abs(i - 6) * 2 + 2 * Math.sin(i * 2.6);
        const wet = flow < Math.min(32, k, (60 - k) * 2);
        dot(i + 1, y, wet ? (row[i] === "W" ? "Y" : "G") : row[i]);
      }
    });
    paint(fruit, 1, 1);
    if (k > 29 && k < 49) {
      const age = k - 30;
      const y = 7 + Math.round(.018 * age * age);
      if (age < 13) dot(12, 7, "G", 1, y - 6);
      paint(drop, 11, y);
    }
    return canvas;
  };
})();
return mangoshave_8bit;
},
function(){
const marketstall_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", H: "#733828", V: "#154336", R: "#f43c49",
    P: "#ff8980", G: "#ffbf2f", M: "#7e1933", Y: "#fff28a",
    J: "#aa5128", O: "#ca7026", c: "#258ee8", W: "#fffefd",
    b: "#2a56ae", C: "#daeaff", A: "#acbfe0"
  };
  const stand = [
    ".H..........H.",
    ".H..........H.",
    ".H..........H.",
    ".H..VR......H.",
    ".H.RPRR..GT.H.",
    ".HRRMPR.GYGTH.",
    ".PRPRMRGTGTGG.",
    "JOOOOOHOOOOOOJ",
    "JTTTTTHOTTTTTJ",
    "JOOOOOHOOOOOOJ",
    ".JJJJJJJJJJJJ.",
    ".HH........HH."
  ];
  const roof = [
    "..OOOOOOOOOOOO..",
    "..ccWWccWWccWW..",
    ".cccWWcccWWWccW.",
    "cccWWWcccWWWccWW"
  ];
  const hem = [
    "cccWWWcccWWWccWW",
    "bccCCCbbcCCCbcCC",
    ".b..A..b..A..b.A"
  ];
  const orange = [
    ".G.",
    "YGT",
    ".T."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 26) % 60;
    const roll = Math.max(0, Math.min(1, (k - 6) / 16, (60 - k) / 14));
    paint(stand, 1, 4);
    const x = 8 + Math.round(4 * roll);
    const y = 4 + Math.round(4 * roll - .75 * Math.abs(Math.sin(roll * Math.PI * 2)));
    paint(orange, x, y);
    dot(x + Math.round(2 * roll), y + 1, "T");
    paint(roof, 0, 0);
    for (let i = 0; i < 16; i++) {
      const h = 2 + Math.round(.65 * Math.sin(t * Math.PI / 15 + i * .52));
      for (let j = 0; j < h; j++) {
        const row = j === h - 1 ? 2 : Math.min(j, 1);
        dot(i, 4 + j, hem[row][i]);
      }
    }
    dot(12, 10, "T", 2);
    return canvas;
  };
})();
return marketstall_8bit;
},
function(){
const spiralgalaxy_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#2a56ae", g: "#7241b1", c: "#258ee8", h: "#9c6cfa",
    u: "#ffcedc", n: "#bcf4ff", W: "#fffefd", d: "#64ceff",
    i: "#cbb7ff", Y: "#fff28a", F: "#fff2ce", G: "#ffbf2f"
  };
  const core = [
    ".iYY.",
    "gGFFY",
    ".hGG."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;
    const a = (t + 12) * Math.PI / 42;
    for (let layer = 0; layer < 2; layer++) {
      for (let side = 0; side < 2; side++) {
        for (let j = 0; j <= 60; j++) {
          const angle = a + side * Math.PI + j * .093;
          const r = 1.3 + j * .118;
          const x = r * Math.cos(angle), y = r * .59 * Math.sin(angle);
          const u = 8 + Math.round(.92 * x + .39 * y);
          const v = 8 + Math.round(.92 * y - .39 * x);
          if (!layer) {
            const ink = j < 35 ? "g" : "b";
            dot(u, v, ink);
            if (j > 3 && j < 49) dot(u, v + (side ? 1 : -1), ink);
          } else {
            dot(u, v, j < 34 ? "h" : "c");
            if (j % 8 === 4) dot(u, v, j < 34 ? "u" : "n");
          }
        }
      }
    }
    paint(core, 6, 7);
    for (const [x, y, delay] of [[2, 4, 0], [10, 2, 23], [15, 9, 41], [4, 14, 63], [11, 13, 12]]) {
      const bright = (t + delay) % 84 < 27;
      if (bright) {
        dot(x - 1, y, "W", 3);
        dot(x, y - 1, "W", 1, 3);
      } else dot(x, y, "d");
    }
    if (t % 42 < 16) {
      dot(7, 8, "W", 3);
      dot(8, 7, "W", 1, 3);
    }
    return canvas;
  };
})();
return spiralgalaxy_8bit;
},
function(){
const checkin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", n: "#bcf4ff", W: "#fffefd", L: "#adec55",
    d: "#64ceff", b: "#2a56ae", a: "#202e63", P: "#ff8980",
    R: "#f43c49", M: "#7e1933", A: "#acbfe0", U: "#4db349",
    G: "#ffbf2f", C: "#daeaff", V: "#154336"
  };
  const reader = [
    "..ccccccccc..",
    ".cddddddddccb",
    "cdaabbaaabbcc",
    "cccbbbaaaabbb",
    "bccccccccccbb",
    "babbbbbbbPRRa",
    "aabbbbbbbRMMa",
    ".aaAAAAAaaaa."
  ];
  const badge = [
    ".U....U.",
    ".LU..LU.",
    "..U..U..",
    "...GG...",
    ".CCGGCC.",
    "CWWWWWWC",
    "CWWccWWC",
    "CWbccbWC",
    "CWWccWWC",
    "CWbbbbWC",
    "CWWWWWWC",
    ".AAAAAA."
  ];
  const lamp = [
    "WLU",
    "UVV"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = (frame + 10) % 60;
    const approach = Math.max(0, Math.min(1, (k - 4) / 14, (51 - k) / 12));
    const dx = Math.round(4 * approach);
    paint(reader, 3, 8);
    badge.forEach((row, j) => {
      const x = 1 + dx + Math.round((6 - j) * .22 * (1 - approach));
      const y = 1 + j - Math.round(approach);
      for (let i = 0; i < row.length; i++) dot(x + i, y + Math.round((i - 4) * .22 * (1 - approach)), row[i]);
    });
    if (k >= 18 && k <= 33) {
      const v = 4 + Math.round((k - 18) * .41);
      dot(4, v, "c", 9);
      dot(4, v + 1, "n", 9);
      dot(11, v, "W", 3);
      dot(12, v - 1, "W", 1, 3);
    }
    if (k >= 32 && k < 56) {
      paint(lamp, 12, 13);
      if (k < 40) {
        dot(12, 13, "W", 3);
        dot(13, 12, "W", 1, 3);
      }
    }
    return canvas;
  };
})();
return checkin_8bit;
},
function(){
const craftqueue_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#adec55", N: "#237942", U: "#4db349", Y: "#fff28a",
    W: "#fffefd", G: "#ffbf2f", O: "#ca7026", J: "#aa5128",
    C: "#daeaff", H: "#733828", D: "#453049", S: "#8893b6",
    B: "#59587b", T: "#ea9647", z: "#9cffe7", Q: "#0b5263",
    A: "#acbfe0"
  };
  const bench = [
    "..G.G.G.G.G.G.G.",
    "..OGOGOGOGOGOGO.",
    "JOOOOOOOOOOOOOOJ",
    "OCCOOOOOOOOOOCCO",
    "HHHHHHHHHHHHHHHH",
    ".JJ..........JJ.",
    ".JDDDDDDDDDDDDJ.",
    ".JDSSSSSSSSSSDJ.",
    ".JDSSSSSSSSSSDJ.",
    ".BBBBBBBBBBBBBB."
  ];
  const grip = [
    ".....G.",
    ".G..GGG",
    "GYTTGzQ",
    ".GHHGQQ",
    "....GGG",
    ".....G."
  ];
  const blade = [
    ".CCCWW....",
    "ACWWWWWCC.",
    "SSAAAAAAAC",
    ".SSSSSS..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = (frame + 44) % 72;
    const p = Math.max(0, Math.min(1, (k - 3) / 35, (69 - k) / 12));
    paint(bench, 0, 6);
    for (let x = 0; x < Math.round(10 * p); x++) {
      dot(3 + x, 13, "L");
      dot(3 + x, 14, x % 2 === 1 ? "N" : "U");
    }
    const reach = Math.floor(10 * p);
    blade.forEach((row, j) => {
      for (let i = 0; i < reach; i++) {
        if (row[i] !== ".") dot(6 + i, 1 + j, i === reach - 1 && p < 1 ? "Y" : row[i]);
      }
    });
    paint(grip, 0, 0);
    if (k >= 38 && k < 53) {
      dot(13, 3, "W", 3);
      dot(14, 2, "W", 1, 3);
    }
    return canvas;
  };
})();
return craftqueue_8bit;
},
function(){
const archivebox_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", H: "#733828", D: "#453049", L: "#adec55",
    U: "#4db349", Y: "#fff28a", G: "#ffbf2f", C: "#daeaff",
    J: "#aa5128", T: "#ea9647", O: "#ca7026", F: "#fff2ce",
    A: "#acbfe0", b: "#2a56ae", d: "#64ceff", c: "#258ee8",
    a: "#202e63"
  };
  const back = [
    ".HHHHHHHHHHHHHH",
    ".HDDDDDDDDDDDDH",
    ".HDDDDDDDDDDDDH",
    ".HDDDDDDDDDDDDH",
    ".HDDDDDDDDDDDDH"
  ];
  const green = [
    ".LLL........",
    "LUUUUUUUUUUU",
    "UUUUUUUUUUUU",
    "UUUUUUUUUUUU",
    "UUUUUUUUUUUU",
    "UUUUUUUUUUUU",
    "UUUUUUUUUUUU",
    "UUUUUUUUUUUU",
    "UUUUUUUUUUUU"
  ];
  const amber = [
    "....YYYY....",
    "GGGGGGGGGGGG",
    "GGGGGGGGGGGG",
    "GGGGGGGGGGGG",
    "GGGGGGGGGGGG",
    "GGGGGGGGGGGG",
    "GGGGGGGGGGGG"
  ];
  const white = [
    "........WWW.",
    "CCCCCCCCWWWW",
    "CWWWWWWWWWWC",
    "CWWWWWWWWWWC",
    "CWWWWWWWWWWC"
  ];
  const front = [
    ".JJJJJJJJJJJJJJ",
    ".JTTOOOOOOOOOOJ",
    ".JTOOOGGGGOOOOJ",
    ".JTOOGFFFFGOOOJ",
    ".JTOOHHHHHHOOOJ",
    ".JOOOOOOOOOOOOJ",
    ".JJJAJJJJJJAJJJ",
    ".HHHHHHHHHHHHHH"
  ];
  const lid = [
    "..bbbbbbbbbbbb..",
    ".bddccccccccccb.",
    "bccccccccccccccb",
    "aaaaaaaaaaaaaaaa",
    ".aaaaaaaaaaaaaa."
  ];
  const latch = [
    "YGGY",
    "GHHG",
    ".OO."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = (frame + 12) % 84;
    paint(back, 0, 5);
    for (const [sheet, start, shift] of [[green, 14, 7], [amber, 22, 5], [white, 30, 4]]) {
      const down = Math.max(0, Math.min(1, (k - start) / 10, (84 - k) / 10));
      const y = 9 - sheet.length + Math.round(shift * down);
      sheet.forEach((row, j) => {
        if (y + j < 9) paint([row], 2, y + j);
      });
    }
    paint(front, 0, 8);
    if (k >= 39 && k < 73) {
      const drop = Math.min(1, (k - 39) / 10, (73 - k) / 8);
      const y = Math.round(5 * drop);
      paint(lid, 0, y);
      const closed = Math.max(0, Math.min(1, (k - 49) / 5, (67 - k) / 5));
      if (closed < .35) paint([...latch].reverse(), 6, y + 1);
      else if (closed < .7) paint(latch.slice(0, 1), 6, y + 4);
      else paint(latch, 6, y + 4);
      if (k >= 54 && k < 61) {
        dot(5, 9, "W", 3);
        dot(6, 8, "W", 1, 3);
      }
    }
    return canvas;
  };
})();
return archivebox_8bit;
}
]);
