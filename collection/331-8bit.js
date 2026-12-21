window.pixelBatch("331-8bit",[
function(){
const conductor_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", A: "#acbfe0", t: "#ffdab3",
    K: "#251728", S: "#8893b6", P: "#ff8980", s: "#f39964",
    D: "#453049", R: "#f43c49", G: "#ffbf2f", B: "#59587b",
    H: "#733828"
  };
  const leader = [
    "...CCCCWW..",
    "..WWCCWWWW.",
    ".CCCCCCCACC",
    "CWCCAAAttAC",
    ".CAAttttttt",
    ".CAtttKttKt",
    "..SttPttttt",
    "...stttttt.",
    "..DDRRGRRDD",
    "..DKKCWCKKD",
    ".DDKKKWKKD.",
    ".DKKKKKKK..",
    ".KKDDKKDD..",
    ".KKDDD.DDD.",
    "K..DDD.DDD.",
    "..KKKK.KKKK"
  ];
  const palm = [
    "....W",
    "DDAWW",
    "DDCCC"
  ];
  const cuff = [
    "DBBBCWW",
    "DDDBACC"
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
    const t = frame % 36;
    const beat = Math.floor(t / 12);
    const strike = Math.sin(Math.PI * Math.pow((t % 12) / 12, 0.76));
    const swing = -0.21 + [0.5, 0.3, 0.38][beat] * strike;
    paint(leader, 0, 0);
    paint(palm, 10, 8 + Math.round(0.78 * Math.sin(t * Math.PI / 18)));
    const wrist = 10 + Math.round(swing * 7);
    cuff.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(3 + i, 10 + j + Math.round(swing * i), row[i]);
    });
    for (let i = 0; i < 6; i++) {
      const y = wrist - 1 - Math.round(i * (0.75 - swing));
      dot(10 + i, y, i === 0 ? "H" : "W");
    }
    return canvas;
  };
})();
return conductor_8bit;
},
function(){
const paperoni_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", M: "#7e1933", J: "#aa5128", K: "#251728",
    D: "#453049", P: "#ff8980", E: "#bf1c39", G: "#ffbf2f",
    Y: "#fff28a", W: "#fffefd"
  };
  const shade = [
    ".....JJJ.....",
    "..KKKKKKKKK..",
    "..DDDDDDDDD..",
    "..RPPPRRRRE..",
    ".RPPPRRRRRRE.",
    ".EEEEEEEEEEE.",
    "RPPPRRRRRRRRE",
    "EEEEEEEEEEEEE",
    "RRPRRRRRRRRRE",
    ".EEEEEEEEEEE.",
    ".RRRRRRRRRRE.",
    "..MMMMMMMMM..",
    "..KKKKKKKKK.."
  ];
  const eye = [
    "..GGG..",
    ".YYYGG.",
    "YYGGWKK",
    "YYGGKKK",
    ".YGGKK.",
    "..GGG..",
    "KWKKKWK",
    ".KKKKK."
  ];
  const tongue = [
    "RMP.",
    "RMP.",
    ".RRP",
    ".RRR",
    ".RR.",
    "..R."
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
    const a = frame % 48 * Math.PI / 24;
    const stretch = 0.98 + 0.09 * Math.sin(a);
    const h = Math.round(13 * stretch);
    for (let j = 0; j < h; j++) {
      const row = shade[Math.round(j * 12 / (h - 1))];
      for (let i = 0; i < row.length; i++) dot(1 + i, j, row[i]);
    }
    const y = Math.round((stretch - 1) * 8);
    paint(eye, 5, 3 + y);
    const length = Math.round(19 * Math.min(1, 0.65 + 0.68 * Math.cos(a)));
    const size = Math.round(length * 6 / 19);
    for (let j = 0; j < size; j++) {
      const row = tongue[Math.floor(j * 6 / size)];
      const dx = Math.round(0.25 * j * Math.sin(2 * a - j * 0.45));
      for (let i = 0; i < row.length; i++) dot(7 + i + dx, 10 + y + j, row[i]);
    }
    return canvas;
  };
})();
return paperoni_8bit;
},
function(){
const goat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", J: "#aa5128", Y: "#fff28a", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", A: "#acbfe0", D: "#453049",
    S: "#8893b6", B: "#59587b", K: "#251728", P: "#ff8980",
    F: "#fff2ce", H: "#733828"
  };
  const goat = [
    "........CW......",
    "W..WWWWWCMWW....",
    ".WWWWWWWWMMM....",
    ".WWWWWWWWCC.....",
    "..CCCCCCCCC.....",
    "..AACCAA.CCAA...",
    "..CC.CC...DDDSA.",
    "..CC.CC...SAASSS",
    "..DD.DD..BSSSSSB",
    ".........BBBBBB."
  ];
  const head = [
    "KKK..KK....",
    "...KK..K...",
    "....KKKCC..",
    ".WPWWWWWWW.",
    "..CAAWKWWK.",
    "...AAPWFFPP",
    "....CCFFHH.",
    "......CCA..",
    ".......A..."
  ];
  const bell = [
    ".G.",
    "GYG",
    ".J."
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
    const t = frame % 48;
    const shake = k => k >= 7 && k <= 34
      ? Math.sin((k - 7) * Math.PI / 6.75) * Math.sin((k - 7) * Math.PI / 27) : 0;
    paint(goat, 0, 5);
    const angle = 0.26 * shake(t);
    head.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = 5 + i - Math.round((j - 5) * angle);
        dot(x, 1 + j + Math.round((i - 5) * angle), row[i]);
      }
    });
    const lag = 0.58 * shake(t - 3);
    bell.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(8 + i - Math.round(j * lag), 8 + j, row[i]);
    });
    return canvas;
  };
})();
return goat_8bit;
},
function(){
const lure_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    R: "#f43c49", P: "#ff8980", K: "#251728", C: "#daeaff",
    M: "#7e1933", S: "#8893b6", A: "#acbfe0"
  };
  const lure = [
    ".......QZZQ...",
    "Q....ZZXXZRR..",
    "QZZZZXXXZRPKQ.",
    ".QZZCCCCCCMSSQ",
    "QCCSCCCCCCSS..",
    "QQ...SSSSSQ...",
    "......A......."
  ];
  const hook = [
    "..W..",
    "..A..",
    "C.A.C",
    "CA.AC",
    ".AAA."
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const tug = Math.max(0, 1 - Math.abs(t - 17) / 12);
    const x = Math.round(2 * tug), y = 4 - Math.round(2 * tug);
    const swing = Math.sin(a * 2 - 1.5) * (0.19 + 0.16 * tug);
    for (let h = 0; h < 2; h++) {
      const angle = h ? 0.18 + Math.sin(a * 2 - 1) * 0.28 : swing;
      hook.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const dx = Math.round((j - 1) * angle);
          dot(x + (h ? 1 : 5) + i - dx, y + 6 + j - 2 * h, row[i]);
        }
      });
    }
    paint(lure, x, y);
    if (t >= 10 && t < 27) {
      const u = x + 2 + Math.round((t - 10) * 0.52);
      dot(u - 1, y + 3, "W", 3);
      dot(u, y + 2, "W", 1, 3);
    }
    return canvas;
  };
})();
return lure_8bit;
},
function(){
const pretzel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", Y: "#fff28a", T: "#ea9647", O: "#ca7026",
    J: "#aa5128", H: "#733828"
  };
  const pretzel = [
    "...TTT....TTT...",
    "..TOOOJ..JOOOT..",
    ".TOJJOOTTOJJOTJ.",
    "TOJ..JTOOJ...TOJ",
    "OOJ...JTOOJ..OOJ",
    "OOJ..JOOJTO..OOJ",
    "JOTJTOOJ.JOOTTOJ",
    ".JOOOJ....JOOOJ.",
    "..JOOJ....JOOJ..",
    "...JOTTTTTTOJ...",
    "....JJOOOOJJ....",
    "......HHHH......"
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
    const k = (frame % 60 + 35) % 60;
    paint(pretzel, 0, 2);
    const salt = [[2,5],[5,4],[11,3],[5,11],[9,8],[10,4],[14,6],[7,12],[3,3],[2,9],[12,9],[7,7]];
    salt.forEach(([x, y], i) => {
      const age = k - 2 * i;
      if (age < 0 || k > 54 + i % 5) return;
      const fall = Math.min(1, (age / 11) ** 2);
      dot(x, Math.round(y * fall), "W");
    });
    if (k >= 31 && k < 53) {
      const x = 1 + Math.round((k - 31) * 0.59);
      const y = 6 - Math.round(3 * Math.abs(Math.sin(x * Math.PI / 7)));
      dot(x, y, "Y");
      if (k % 5 > 1) dot(x + 1, y, "Y");
    }
    return canvas;
  };
})();
return pretzel_8bit;
},
function(){
const bulldozer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#59587b", R: "#f43c49", O: "#ca7026", G: "#ffbf2f",
    n: "#bcf4ff", d: "#64ceff", D: "#453049", W: "#fffefd",
    H: "#733828", Y: "#fff28a", K: "#251728", S: "#8893b6",
    C: "#daeaff", T: "#ea9647", A: "#acbfe0"
  };
  const tractor = [
    "..RR......",
    ".OOOOOO...",
    ".GnnGddG.D",
    ".GnWGddG.D",
    ".GddGddG.D",
    "OGGGGGGGGO",
    "HHHOOOHHHY",
    "OOOOOOOOOO",
    ".HHHHHHHH."
  ];
  const crawler = [
    ".KKKKKKKK.",
    "KSSKSSKSSK",
    "KSSKSSKSSK",
    ".KKKKKKKK."
  ];
  const blade = [
    "....C..",
    "...SC..",
    "...SC..",
    "...SC..",
    "BDDSS..",
    ".TTSSS.",
    "....SCC"
  ];
  const rock = [
    ".S.",
    "ABB",
    "BDB"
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
    const t = frame % 48;
    const k = (t + 6) % 48;
    const fall = Math.min(1, Math.max(0, (k - 4) / 11), Math.max(0, (42 - k) / 8));
    const roll = Math.min(1, Math.max(0, (k - 13) / 17), Math.max(0, (48 - k) / 11));
    const x = Math.round(roll);
    paint(crawler, x, 10);
    for (let i = 0; i < 3; i++) {
      dot(1 + x + i * 3 + Math.floor(k % 4 / 2), 10, "B");
      dot(2 + x + i * 3 - Math.floor(k % 4 / 2), 13, "B");
    }
    paint(tractor, x, 2 + Math.round(0.65 * Math.sin(t * Math.PI / 3)));
    const rockX = 12 + Math.round(roll);
    const rockY = 11 - Math.round(Math.sin(roll * Math.PI) * 0.62);
    paint(rock, rockX, rockY);
    dot(rockX + Math.round(1 + Math.sin(roll * 1.5)), rockY + 1, "A");
    blade.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dy = Math.round(i * 0.44 * (1 - fall));
        dot(7 + x + i, 7 + j - dy, row[i]);
      }
    });
    return canvas;
  };
})();
return bulldozer_8bit;
},
function(){
const hydrangea_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", n: "#bcf4ff", N: "#237942", U: "#4db349",
    L: "#adec55", V: "#154336", c: "#258ee8", h: "#9c6cfa",
    d: "#64ceff", Y: "#fff28a", i: "#cbb7ff", g: "#7241b1",
    b: "#2a56ae"
  };
  const leaves = [
    "NUUU.........LUN",
    ".ULUUNN....NLUUN",
    ".NNLLUUN..NLUUN.",
    "..NNNLLUUNLUNN..",
    "....NNNVUNNN....",
    ".......VU.......",
    ".......VN......."
  ];
  const flowers = [
    "....ccchh...",
    "..hcdYcihh..",
    ".hihccchiYh.",
    "ihYihbcchhc.",
    ".hihbdcdbcdc",
    "bcbbccYcchch",
    "cdcdhddbhYhi",
    ".cYciihghhh.",
    "..ddhYihbb..",
    "....ghih...."
  ];
  const drip = [
    ".d",
    "dW",
    ".b"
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
    const t = frame % 48;
    const k = (t + 10) % 24;
    const hit = k > 7 && k < 16 ? Math.round(3 * Math.sin((k - 7) * Math.PI / 9)) : 0;
    const x = t < 14 || t >= 38 ? 3 : 11;
    paint(leaves, 0, 9);
    paint(flowers, 2, 1 + Math.round(hit / 3));
    if (k <= 8) paint(drip, x, Math.round(k * 0.45));
    if (k > 7 && k < 12) {
      dot(x - 1, 5 - Math.round(k / 4), "W");
      dot(x + 2, 6 - Math.round(k / 4), "n");
    }
    const age = (t + 29) % 48;
    if (age < 31) paint(drip, 14, 10 + Math.round(Math.max(0, age - 20) ** 2 * 0.03));
    return canvas;
  };
})();
return hydrangea_8bit;
},
function(){
const tambourine_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", S: "#8893b6", C: "#daeaff", R: "#f43c49",
    P: "#ff8980", F: "#fff2ce", I: "#ffdf9e", M: "#7e1933"
  };
  const hoop = [
    ".....RRRR.....",
    "...RRRRRRRR...",
    "..RRPFFWWPRR..",
    ".RPFFFFFFFFRR.",
    ".RFFWWFFFFFIR.",
    "RRFFFFFFFFFFIR",
    "RRFFFFFFFFFFIR",
    ".RPFFFFFFFFIR.",
    ".RRIIIIIIIIRR.",
    "..RRRIIIIRRR..",
    "...MRRRRRRM...",
    "....MMMMMM...."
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
    const t = frame % 24;
    const a = t * Math.PI / 6;
    const offset = Math.round(Math.sin(a) * 0.75);
    const angle = 0.12 * Math.sin(a);
    paint(hoop, 1 + offset, 2 - offset);
    const pairs = [[8,3],[2,7],[13,7],[4,11],[11,11]];
    pairs.forEach(([x, y], i) => {
      const u = x + offset - Math.round((y - 7) * angle);
      const v = y - offset + Math.round((x - 8) * angle);
      const shake = Math.round(Math.sin(3 * a + 2 * i));
      const slope = i === 1 ? -1 : i === 2 ? 1 : Math.round((x - 8) / 8);
      for (let j = -1; j <= 1; j++) {
        const dy = j * slope;
        const top = v + dy - (shake > 0 ? 1 : 0);
        dot(u + j, top, shake === -1 ? "W" : "C");
        dot(u + j, top + 1, "S");
      }
      if ((t + 6 * i) % 24 < 3) {
        dot(u - 1, v - 1, "W", 3);
        dot(u, v - 2, "W", 1, 3);
      }
    });
    return canvas;
  };
})();
return tambourine_8bit;
},
function(){
const lootbag_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", F: "#fff2ce", J: "#aa5128", H: "#733828",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", T: "#ea9647",
    n: "#bcf4ff", d: "#64ceff", c: "#258ee8", a: "#202e63"
  };
  const mouth = [
    "..JJ.....JJ",
    "..JHHHHHHHJ",
    "...HHHHHHH.",
    "....HHHHH.."
  ];
  const pouch = [
    "...GGJJJJJGG..",
    "...JJGGGGGYG..",
    "..OOOJJJJJGJG.",
    ".OJOOJJJJGJJG.",
    "OOOTOOJJJGJJOO",
    "JOOTOJJJJJJJJH",
    ".JOOOJJJJJJJH.",
    "..HHJJJJJJHH..",
    "....HHHHHH...."
  ];
  const coin = [
    ".GGG.",
    "GYYGO",
    "GYOGO",
    "GOGGO",
    ".OOO."
  ];
  const jewel = [
    ".nnn.",
    "dnWdc",
    "cdddc",
    ".aca.",
    "..a.."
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
    const k = (frame % 60 + 23) % 60;
    const pop = (start, length) => k > start && k < start + length
      ? Math.sin(Math.PI * (k - start) / length) : 0;
    const open = pop(5, 40);
    paint(mouth, 1, 4 + Math.round(2 * (1 - open)));
    if (open < 0.4) dot(5, 6, "H", 5);
    const raise = pop(9, 26);
    if (raise > 0) {
      const x = 3 - Math.round(1.6 * raise);
      const y = 7 - Math.round(7 * raise);
      paint(coin, x, y);
      const angle = raise * Math.PI * 2;
      dot(x + 2 + Math.round(Math.cos(angle)), y + 2 + Math.round(Math.sin(angle)), "F");
    }
    const jump = pop(16, 24);
    if (jump > 0) {
      jewel.forEach((row, j) => {
        const tilt = Math.round((2 - j) * jump * 0.45);
        for (let i = 0; i < row.length; i++) {
          dot(8 + i + tilt + Math.round(jump), 7 + j - Math.round(jump * 6), row[i]);
        }
      });
    }
    paint(pouch, 1, 7);
    if (k > 19 && k < 25 || k > 26 && k < 31) {
      const x = k < 25 ? 2 : 11;
      dot(x - 1, 1, "W", 3);
      dot(x, 0, "W", 1, 3);
    }
    return canvas;
  };
})();
return lootbag_8bit;
},
function(){
const uploadbox_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#adec55", U: "#4db349", N: "#237942", W: "#fffefd",
    A: "#acbfe0", C: "#daeaff", X: "#3bd7bf", d: "#64ceff",
    Z: "#10959a", c: "#258ee8", a: "#202e63", b: "#2a56ae"
  };
  const sheet = [
    "WWWWWWA...",
    "WWWWWWAA..",
    "WWWWWWAAA.",
    "WWWWWWAAAA",
    "WAAAAWWWWC",
    "WWWWWWWWWC",
    "WWWWWWWWWC",
    "WWWWWWWWWC",
    "WWWWWWWWWC",
    "WWWWWWWWWC",
    "CCCCCCCCCC"
  ];
  const tray = [
    "XX............XX",
    "XX............XX",
    "XX............XX",
    "XX............XX",
    "XX............XX",
    "XX............XX",
    "XddddddddddddddX",
    "XZZZZZZZZZZZZZZX",
    ".ZZZZZZZZZZZZZZ."
  ];
  const up = [
    "....c....",
    "...dcc...",
    "..ddccc..",
    ".ddccccc.",
    "cddcccccc",
    "aaadccaaa",
    "...dcc...",
    "...dcc...",
    "...abb..."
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
    const t = frame % 48;
    const k = (t + 27) % 48;
    const u = Math.min(1, k / 31, (48 - k) / 9);
    const lift = Math.round(13 * u);
    paint(sheet, 3, 4 - Math.round(lift / 3.25));
    paint(tray, 0, 7);
    paint(up, 3, 5 - Math.round(2 * u - 0.45 * Math.sin(t * Math.PI / 6)));
    const length = Math.round(11 * u);
    dot(2, 13, "L", length);
    dot(2, 14, "U", length);
    dot(2, 15, "N", length);
    if (k >= 31 && k < 40) {
      dot(12, 14, "W", 3);
      dot(13, 13, "W", 1, 3);
    }
    return canvas;
  };
})();
return uploadbox_8bit;
}
]);
