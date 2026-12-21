window.pixelBatch("291-8bit",[
function(){
const fortuneteller_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", g: "#7241b1", W: "#fffefd", h: "#9c6cfa",
    i: "#cbb7ff", R: "#f43c49", P: "#ff8980", M: "#7e1933",
    f: "#49266a", t: "#ffdab3", K: "#251728", s: "#f39964",
    Y: "#fff28a", H: "#733828", c: "#258ee8", n: "#bcf4ff",
    d: "#64ceff", X: "#3bd7bf", z: "#9cffe7", b: "#2a56ae"
  };
  const seer = [
    "....hhhhg......",
    "..hiiiiihgg....",
    ".hiihhhggggg...",
    "hghhhhgGRGggg..",
    "ggGGhhGRPRGgG..",
    ".gggGGGGMGGG...",
    "..ffgttttttt...",
    "..GGtKKttKKG...",
    "..fGtttttttG...",
    "...gsstttsg....",
    "..gggGYGGgggf..",
    ".fgghgggggggfff",
    ".fhhhhgggggffff",
    "fgggggggggggfff",
    "fggGGGGGGGGfff.",
    ".fffffffffff..."
  ];
  const hands = [
    ".iii......hhh",
    "hhiittt..ttth",
    "hhhttts..tssh",
    ".ffHHH....Hff"
  ];
  const ball = [
    "..ccc..",
    ".cnnnd.",
    "cnddddc",
    "cdddddc",
    "cXXXzXb",
    ".bXXXb.",
    "..bbb.."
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
    const rise = -Math.round(3 + 3 * Math.sin(t * Math.PI / 24));
    const y = 10 + Math.round(rise / 3);
    paint(seer, 0, 0);
    paint(hands, 3, 11);
    paint(ball, 7, y);
    const k = t % 24;
    const x = 8 + Math.round(4 * k / 23);
    const sy = y + 4 - Math.round(2 * k / 23);
    const r = Math.round((1 + 3 * Math.sin(Math.PI * k / 24)) / 3);
    dot(x - r, sy, "W", 2 * r + 1);
    dot(x, sy - r, "W", 1, 2 * r + 1);
    return canvas;
  };
})();
return fortuneteller_8bit;
},
function(){
const chestnutimp_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", N: "#237942", V: "#154336", J: "#aa5128",
    T: "#ea9647", O: "#ca7026", K: "#251728", P: "#ff8980",
    H: "#733828", I: "#ffdf9e", R: "#f43c49", M: "#7e1933",
    L: "#adec55"
  };
  const nut = [
    "......J....",
    ".....JTJ...",
    "....JTTOJ..",
    "..JJTTOOOJ.",
    ".OOOOOOOOOJ",
    ".OOOOKOKOOJ",
    "OOOOOKOKOOO",
    ".OOPPOHOPPJ",
    ".JOOIIRIIJ.",
    "..JIIIIIIJ.",
    ".RRIIIIIRRR",
    ".RPRR..RRPR",
    ".MMMM..MMMM"
  ];
  const left = [
    "....N.",
    "..N.UN",
    "..NLLU",
    "N.UNLU",
    ".NULL.",
    "..NUU.",
    "VNNUN.",
    ".NULU.",
    "..NUU.",
    ".VNNN.",
    "...NU.",
    "....V."
  ];
  const right = [
    "..U..",
    "N.UN.",
    "UNUN.",
    "ULUNN",
    "NUUL.",
    "NUUNN",
    "ULUN.",
    "UUUNV",
    "NUU..",
    "NNUN.",
    "NVN..",
    "V...."
  ];
  const seam = [
    "..N..",
    ".UNNU",
    "LLNNU",
    "ULNNU",
    "ULUNU",
    "UUNNL",
    "NNUNN",
    "UNNUU",
    "ULUNU",
    "NUNNU",
    "NNUNN",
    ".NNV."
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
    const age = (frame % 36 + 14) % 36;
    const jump = Math.round(Math.max(0, (age - 4) * (21 - age) / 9));
    const open = Math.min(1, Math.max(0, Math.min(age - 6, 32 - age) / 4));
    const y = 2 - Math.round(jump / 4);
    paint(nut, 2, y + 1);
    seam.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (Math.abs(i - 2) >= Math.round(open * 3)) dot(6 + i, y + j, row[i]);
      }
    });
    paint(left, Math.round(1 - open), y);
    paint(right, 10 + Math.round(open), y);
    return canvas;
  };
})();
return chestnutimp_8bit;
},
function(){
const kangaroo_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", I: "#ffdf9e", p: "#ff90b5",
    T: "#ea9647", K: "#251728", P: "#ff8980", H: "#733828",
    J: "#aa5128", G: "#ffbf2f"
  };
  const parent = [
    ".....O......O...",
    ".....Op....OpO..",
    ".....OpO..OpO...",
    "......OpTTTpO...",
    "......OTTTTOOO..",
    ".......OOTKIIIKH",
    ".......OPIIIIIIH",
    ".......OOOJ.....",
    "......OTTIII....",
    ".....OOOOTIII...",
    "....OOOOJJII....",
    "...JOOOOOJJ..O..",
    ".JJOOOOOJJJTTTTT",
    "JJJJJJOOTTTTJJJJ",
    ".......JJJJJJ..."
  ];
  const baby = [
    "J...J.",
    "JTOOT.",
    ".OTKIH",
    "..JII."
  ];
  const pouch = [
    "TTT.....",
    ".TTTGGGG",
    "..TIIIIJ",
    "..JTTTJ."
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
    const jump = Math.round(Math.max(0, (t - 6) * (24 - t) / 14));
    const y = 2 - Math.round(jump / 3);
    const peek = Math.min(1, Math.max(0, Math.min(t - 13, 42 - t) / 6));
    paint(parent, 0, y);
    if (peek > 0) paint(baby, 10, y + 7 + Math.round((1 - peek) * 2));
    paint(pouch, 7, y + 9);
    return canvas;
  };
})();
return kangaroo_8bit;
},
function(){
const starring_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", W: "#fffefd", F: "#fff2ce", Y: "#fff28a",
    O: "#ca7026", n: "#bcf4ff", d: "#64ceff", c: "#258ee8",
    b: "#2a56ae", p: "#ff90b5", m: "#981859"
  };
  const band = [
    ".....YYYY.....",
    "...GGGGGGGG...",
    "..YGGOOOOGGG..",
    ".GGO......OGG.",
    "YGG........OGG",
    "YGG........OGG",
    "YGG........OGG",
    "YGG........OGG",
    ".GYG......OGG.",
    ".GYYGGGGGGGGO.",
    "..OGGYYYYGGO..",
    "....OOOOOO...."
  ];
  const blue = [
    "....G....",
    "....d....",
    "...dnd...",
    "GGnnnccGG",
    ".GdcccbG.",
    "..dcccb..",
    "..cb.bb..",
    ".bc...bb.",
    ".G.....G."
  ];
  const pink = [
    "...G...",
    "...p...",
    "GpppppG",
    ".mppmm.",
    "..pmp..",
    ".mm.mm.",
    ".G...G."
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
    paint(band, 1, 4);
    paint(blue, 0, 0);
    paint(pink, 9, 2);
    const progress = (1 - Math.cos(t * Math.PI / 24)) / 2;
    const x = 5 + Math.round(progress * 7);
    const y = Math.round(4 + progress - 2 * Math.sin(progress * Math.PI));
    dot(x - 1, y, "W", 3);
    dot(x, y - 1, "W", 1, 3);
    if (t > 11 && t < 30) {
      const a = Math.PI * (t - 11) / 19;
      const u = 7 - Math.round(5 * Math.cos(a));
      const v = 9 + Math.round(5 * Math.sin(a));
      dot(u - 1, v, "F", 3);
      dot(u, v - 1, "F", 1, 3);
    }
    return canvas;
  };
})();
return starring_8bit;
},
function(){
const yakitori_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", H: "#733828", W: "#fffefd", G: "#ffbf2f",
    O: "#ca7026", T: "#ea9647", J: "#aa5128", I: "#ffdf9e",
    U: "#4db349", L: "#adec55", V: "#154336"
  };
  const rear = [
    ".........OOO.",
    "........OTTOJ",
    ".......OOJOJ.",
    "......IIOHH..",
    ".....TOOOJ...",
    "....UUOJH....",
    "...OLLUU.....",
    "..IIOVUV.....",
    "..OOOHV......",
    "..HJJ........",
    "..H..........",
    ".H...........",
    "H............"
  ];
  const upper = [
    "........OOO.",
    ".......TIIOJ",
    "......OOOTJH",
    ".....OJHHJH.",
    "....IIOOJH..",
    "...OOOOTJ...",
    "..UULOHJ....",
    "..LULUV.....",
    ".OOVUUV.....",
    "IITOJV......",
    "OOOJH.......",
    ".JHH........"
  ];
  const thin = [
    "..........O.",
    ".........TOJ",
    "........OOH.",
    ".......JJH..",
    "......TOJ...",
    ".....OOH....",
    "....UOJ.....",
    "...LLV......",
    "..OLV.......",
    ".IOJ........",
    "OOH.........",
    ".H.........."
  ];
  const lower = [
    "........JOJ.",
    ".......IIIOO",
    "......OHHIOJ",
    ".....TOOOJJ.",
    "....OIIHHJ..",
    "...OJIOOJ...",
    "..ULVOOJ....",
    "..ILVUV.....",
    ".JJUUUV.....",
    "OIIOJV......",
    "OHHOO.......",
    ".JJH........"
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
    paint(rear, 0, 0);
    for (let i = 0; i < 13; i++) {
      dot(4 + i, 16 - i, "H");
      dot(4 + i, 15 - i, "G");
    }
    const k = Math.min(1, Math.max(0, (t - 7) / 28));
    const turn = Math.cos(k * Math.PI * 2);
    paint(Math.abs(turn) < 0.5 ? thin : turn > 0 ? upper : lower, 5, 4);
    for (let i = 0; i < 2; i++) {
      const age = t - 15 - 6 * i;
      if (age > 0 && age < 15) {
        const x = 3 + 2 * i + Math.round(Math.sin(age / 2));
        const y = 4 - Math.round(age / 3.5);
        dot(x, y, "C", 1, 2);
        dot(x + 1, y + 2, "W");
      }
    }
    return canvas;
  };
})();
return yakitori_8bit;
},
function(){
const coupon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", W: "#fffefd", Y: "#fff28a", G: "#ffbf2f",
    O: "#ca7026", I: "#ffdf9e"
  };
  const ticket = [
    ".YYYYYYYYYY",
    "GGGGGWGGGGT",
    "GGGGGWGGGGG",
    "GGWWWWWWWGT",
    ".GGWWWWWGGG",
    "..GGWWWGGGT",
    ".GGWWGWWGGG",
    "GGGWGGGWGGT",
    "GGGGGGGGGGG",
    ".OOOOOOOOOO"
  ];
  const stub = [
    "YYY.",
    "GGGG",
    "GIGG",
    "GIGG",
    "GIG.",
    "GI..",
    "GIG.",
    "GIGG",
    "GGGG",
    "OOO."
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
    paint(ticket, 0, 1);
    if (t < 44) {
      const k = Math.max(0, t - 15);
      const drop = Math.round(k * k / 32);
      const sway = Math.round(Math.sin(k / 4) * 2);
      const angle = 0.19 * Math.sin(k / 5);
      const gap = Math.min(1, k / 3);
      stub.forEach((row, j) => {
        const drift = 1.4 * gap + 0.25 * sway + (4 - j) * angle;
        const x = 11 + Math.min(2, Math.max(Math.floor(gap), Math.round(drift)));
        for (let i = 0; i < row.length; i++) {
          dot(x + i, 1 + j + Math.round(drop / 4), row[i]);
        }
      });
    }
    if (t > 14 && t < 21) {
      const y = 3 + t - 15;
      dot(10, y, "W", 3);
      dot(11, y - 1, "W", 1, 3);
    }
    return canvas;
  };
})();
return coupon_8bit;
},
function(){
const monstera_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    H: "#733828", J: "#aa5128", A: "#acbfe0", C: "#daeaff",
    S: "#8893b6", W: "#fffefd"
  };
  const pot = [
    ".HHJJJJHH.",
    "ACCHHHHCCA",
    ".SSSSSSSS.",
    ".CWWWWWWC.",
    ".CWWWWWWC.",
    "..CWWWWC..",
    "..SCCCCS..",
    "...SSSS..."
  ];
  const fronds = [
    "..NN........NN..",
    "N.NUN......NUN.N",
    "NN.NUV....VUN.NN",
    ".NUULNV..VNLUUN.",
    "...NULN..NLUN...",
    ".NNNNULVVLUNNNN.",
    "..NNNVVVVVVNNN..",
    ".....VVVVV......",
    ".......V........"
  ];
  const broad = [
    "....L....",
    "..U.LU.U.",
    ".NU.LUUN.",
    "UNULLUN.U",
    "..NULUUNN",
    ".NUULUUN.",
    "..NNLNN..",
    "....N....",
    "....N....",
    "....N....",
    "....N...."
  ];
  const turn = [
    "..ULU..",
    ".NULU.N",
    ".NULUUN",
    "NUULUN.",
    ".NULUUN",
    "..ULUN.",
    "..NLN..",
    "...N...",
    "...N...",
    "...N...",
    "...N..."
  ];
  const fold = [
    ".UL.",
    "NLU.",
    ".NLU",
    "NULN",
    ".NLU",
    ".NLU",
    "..L.",
    "..N.",
    "..N.",
    "..N.",
    "..N."
  ];
  const bud = [
    ".U",
    "UL",
    "NL",
    "NL",
    "NL",
    "NU",
    ".N",
    ".N",
    ".N",
    ".N",
    ".N"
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
    const curl = Math.sin(t * Math.PI / 60) ** 2;
    paint(pot, 3, 8);
    paint(fronds, 0, 1);
    const leaf = curl < 0.18 ? broad : curl < 0.48 ? turn : curl < 0.8 ? fold : bud;
    paint(leaf, 7 - Math.floor(leaf[0].length / 2), 0);
    return canvas;
  };
})();
return monstera_8bit;
},
function(){
const clapperboard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#59587b", D: "#453049", Y: "#fff28a", C: "#daeaff",
    K: "#251728", W: "#fffefd", A: "#acbfe0"
  };
  const board = [
    "DDDCCDDCCDDCCD",
    "DDCCDDCCDDCCDD",
    "KKKKKKKKKKKKKK",
    "DDDDDDDDDDDDDD",
    "DDDDBDDDDBDDDD",
    "DDDDBDDDDBDDDD",
    "DDDDDDDDDDDDDD",
    "DBBBBBBBBBBBBD",
    ".DDDDDDDDDDDD."
  ];
  const arm = [
    "BBWWBBWWBBWWBB",
    "BBBWWBBWWBBWWB"
  ];
  const hinge = [
    "BB..",
    "BAB.",
    "BBBB"
  ];
  const burst = [
    ".Y..",
    "Y...",
    "..YY"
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
    const age = (frame % 36 + 11) % 36;
    const open = Math.min(1, Math.max(0, Math.min((age - 3) / 8, (19 - age) / 3)));
    paint(board, 0, 7);
    for (let i = 0; i < arm[0].length; i++) {
      const lift = Math.round((i - 1) * 0.41 * open);
      dot(i, 5 - lift, arm[0][i]);
      dot(i, 6 - lift, arm[1][i]);
    }
    paint(hinge, 0, 5);
    if (age >= 19 && age < 23) paint(burst, 11 + Math.floor((age - 19) / 2), 2);
    return canvas;
  };
})();
return clapperboard_8bit;
},
function(){
const unlockedbadge_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", c: "#258ee8", b: "#2a56ae", a: "#202e63",
    G: "#ffbf2f", O: "#ca7026", W: "#fffefd", R: "#f43c49",
    C: "#daeaff"
  };
  const left = [
    ".ccbb",
    ".cYbb",
    ".cYbb",
    ".ccbb",
    ".ccbb",
    ".bbbb",
    ".b.ab",
    "....a"
  ];
  const right = [
    ".bbcc",
    ".bbYc",
    ".bbYc",
    ".bbcc",
    ".bbcc",
    ".bbbb",
    ".ab.b",
    ".a..."
  ];
  const medal = [
    "....Y.Y.Y....",
    "..YYGYYYGYY..",
    "..YGGGGGGGY..",
    ".YGGGGGGGGGY.",
    "YYGGGGGGGGGYY",
    ".YGGGGGGGGGY.",
    "YGGGGGGGGGGGY",
    ".OGGGGGGGGGO.",
    "OOGGGGGGGGGOO",
    ".OGGGGGGGGGO.",
    "..OGGGGGGGO..",
    "..OOOGGGOOO..",
    "....O.O.O...."
  ];
  const crown = [
    "...W...",
    "W..W..W",
    "WWWWWWW",
    ".WWRWW.",
    ".WWWWW.",
    ".CCCCC."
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
    const age = (frame % 56 + 31) % 56;
    const spread = Math.min(1, Math.max(0, Math.min(age - 2, 51 - age) / 9));
    for (const side of [-1, 1]) {
      const tail = side < 0 ? left : right;
      tail.forEach((row, j) => {
        const dx = side * Math.round(j * (spread * 0.58 - 0.26));
        const x = (side < 0 ? 3 : 8) + dx;
        for (let i = 0; i < row.length; i++) dot(x + i, 9 + j, row[i]);
      });
    }
    paint(medal, 2, 0);
    if (age > 8) {
      const h = Math.max(0, 15 - age);
      const bounce = [0, -2, -3, -2, 0][age - 15] || 0;
      paint(crown, 5, 4 - Math.round(h * h / 9) + Math.round(bounce / 3));
    }
    if (age >= 20 && age < 31) {
      const r = Math.ceil((5 - Math.abs(age - 25)) / 3);
      dot(3 - r, 5, "Y", 2 * r + 1);
      dot(3, 5 - r, "Y", 1, 2 * r + 1);
    }
    return canvas;
  };
})();
return unlockedbadge_8bit;
},
function(){
const inbox_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", N: "#237942", C: "#daeaff", c: "#258ee8",
    b: "#2a56ae", a: "#202e63", D: "#453049", A: "#acbfe0",
    W: "#fffefd", S: "#8893b6", n: "#bcf4ff", d: "#64ceff",
    L: "#adec55"
  };
  const tray = [
    "...cccccccccc...",
    "..cbbbbbbbbbbc..",
    "..caaaaaaaaaac..",
    ".cbbaaaaaaaabbc.",
    ".caaaaaaaaaaaac.",
    "cbaDDDDDDDDDDabc",
    "cbDDDDDDDDDDDDbc",
    "cbDDDDDDDDDDDDbc",
    "cbbDDDDDDDDDDbbc",
    ".ccbbbbbbbbbbcc.",
    ".bbbbbbbbbbbbbb.",
    "..aaaaaaaaaaaa.."
  ];
  const sheet = [
    ".CCCCCCCC.",
    "AWWWWWWWWS",
    "AWcccnnWWS",
    "AWWWWWWWWS",
    "AWAAAAAAWS",
    "AWWWWWWWWS",
    "AWAAAAWWWS",
    "AWWWWWWWWS",
    "AWWWWWWWWS",
    ".SSSSSSSS."
  ];
  const lip = [
    "dddddn....nddddd",
    "cccccnbbbbnccccc",
    "ccccccddddcccccc",
    "bccccccccccccccb",
    ".bbbbbbbbbbbbbb.",
    "..aaaaaaaaaaaa.."
  ];
  const mark = [
    "..UUU..",
    ".ULLUU.",
    "ULWWUUU",
    "UULLUUN",
    "UUUUUUN",
    ".NUUNN.",
    "..NNN.."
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
    const age = (frame % 56 + 36) % 56;
    paint(tray, 0, 4);
    for (let i = 0; i < 2; i++) {
      const k = age - i * 16;
      if (k < 0) continue;
      const drop = Math.min(28 - i * 7, Math.floor(k * k / 6));
      sheet.forEach((row, j) => {
        const y = j + Math.round(drop * 0.29);
        if (y > 12) return;
        for (let u = 0; u < row.length; u++) dot(2 + u + i, y, row[u]);
      });
    }
    paint(lip, 0, 10);
    if (age >= 30) {
      const radius = Math.min(3, 1 + Math.floor((age - 30) * 0.6));
      if (radius === 3) paint(mark, 9, 0);
      else {
        for (let j = -radius; j <= radius; j++) {
          const w = j === radius || j === -radius ? radius - 1 : radius;
          dot(12 - w, 3 + j, j === radius ? "N" : "U", 1 + 2 * w);
        }
      }
    }
    return canvas;
  };
})();
return inbox_8bit;
}
]);
