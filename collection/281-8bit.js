window.pixelBatch("281-8bit",[
function(){
const mariner_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", a: "#202e63", G: "#ffbf2f",
    O: "#ca7026", b: "#2a56ae", J: "#aa5128", H: "#733828",
    t: "#ffdab3", T: "#ea9647", C: "#daeaff", P: "#ff8980",
    s: "#f39964", R: "#f43c49", B: "#59587b", D: "#453049"
  };
  const sailor = [
    "...WWWWWW...",
    ".WWWWWWWWWW.",
    "CWWWWWWGWWWC",
    "CbbbaaaGaaaa",
    ".Haaatttttt.",
    ".HaattKttKt.",
    ".HaPtttttPt.",
    ".HHsttttts..",
    ".bWWbRRbWWb.",
    "bWWWRRWWWWbb",
    "bWWWRRWWWWb.",
    ".bWWWWWWbb..",
    "..bbbbbbbb..",
    "..aaa..aaa..",
    ".BBBB..BBBB.",
    ".DDDD..DDDD."
  ];
  const wheel = [
    "...OOO...",
    ".OO...OO.",
    ".O.....O.",
    "O.......O",
    "O.......O",
    "O.......O",
    ".O.....O.",
    ".OO...OO.",
    "...OOO..."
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
    const a = Math.sin(frame % 52 * Math.PI / 26) * 0.6;
    paint(sailor, 0, 0);
    for (let i = 0; i < 8; i++) {
      const theta = a + i * Math.PI / 4;
      for (let r = 1; r <= 5; r++) {
        const x = 11 + Math.round(r * Math.cos(theta));
        const y = 11 + Math.round(r * Math.sin(theta));
        dot(x, y, r < 4 ? "H" : "J");
      }
    }
    paint(wheel, 7, 7);
    dot(10, 10, "G", 3, 3);
    dot(11, 11, "H");
    for (const side of [-1, 1]) {
      const x = 11 + Math.round(side * 4.1 * Math.cos(a + 0.15));
      const y = 11 + Math.round(side * 4.1 * Math.sin(a + 0.15));
      dot(x - 1, y, "t", 2, 2);
      dot(x - 1, y + 1, "T");
    }
    return canvas;
  };
})();
return mariner_8bit;
},
function(){
const phoenix_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", M: "#7e1933", G: "#ffbf2f", o: "#ff6b22",
    Y: "#fff28a", K: "#251728"
  };
  const tails = [
    "......RRRR",
    "...RRoGGoo",
    "RoooRGoGGR",
    ".MMMoRMGR.",
    "..RoR.MR..",
    ".RoR..RM..",
    "RR...MR...",
    "M....R...."
  ];
  const rear = [
    ".....M",
    "....RM",
    "..MRGM",
    ".MRGMM",
    "MRGGMM",
    "RMMRM.",
    "MRM..."
  ];
  const bird = [
    "..R..G.....",
    "...RoG.....",
    "....GGGR...",
    "....RRRRR..",
    "...RRRKRGG.",
    "..RRRRGGYYY",
    ".RRRRGYYR..",
    "RRRRGYY....",
    ".RRGG......"
  ];
  const rise = [
    "..R.....",
    "..MR....",
    "..RoR...",
    ".R.RoR..",
    ".RRRoG..",
    "..RRoGR.",
    "...RoYG.",
    "..RRoGYR",
    "...RRRoR",
    ".....RRR"
  ];
  const sweep = [
    "R........",
    ".RR......",
    ".RooR....",
    "..RoGR...",
    "RR.RoGR..",
    ".RRooYGR.",
    "..RRGYYR.",
    "..RRRoGGR",
    "....RRRRR"
  ];
  const fall = [
    "RRR......",
    ".RooR....",
    "..RooRR..",
    "RRRGoGGR.",
    "..RRGoYYR",
    ".RRRRoGGR",
    "...RRRRR."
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
    const phase = t * Math.PI / 18;
    const height = Math.round(2 * Math.cos(phase * 2));
    const y = Math.round(height / 3);
    const lift = Math.sin(phase * 2);
    tails.forEach((row, j) => {
      const wave = Math.round(j * Math.sin(phase * 2 - j * 0.6) / 7);
      for (let i = 0; i < row.length; i++) dot(1 + i + wave, 7 + j + y, row[i]);
    });
    paint(rear, 5 + Math.round(lift * 0.7), 1 + y);
    paint(bird, 5, 2 + y);
    if (lift > 0.4) paint(rise, 1, 1 + y);
    else if (lift < -0.4) paint(fall, 0, 4 + y);
    else paint(sweep, 1, 2 + y);
    for (let i = 0; i < 3; i++) {
      const age = (t + 6 * i) % 18;
      if (age < 14) dot(4 + 2 * i - Math.floor(age / 6), 10 + Math.round(age * 0.3), "G");
    }
    return canvas;
  };
})();
return phoenix_8bit;
},
function(){
const frog_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#154336", U: "#4db349", N: "#237942", L: "#adec55",
    Q: "#0b5263", W: "#fffefd", n: "#bcf4ff", K: "#251728",
    F: "#fff2ce", P: "#ff8980", H: "#733828"
  };
  const body = [
    ".....UU...UU...",
    "....ULLU.UUUU..",
    "...UUUUUUUUUUN.",
    "...UUUUUUUUUUN.",
    "...UNUUULLLUUN.",
    "...UPPHFFFFHPP.",
    "....NFFHHHHFN..",
    ".UUUUUNFFFFUU..",
    "ULLUUUUFFFFUUN.",
    "UUUUUNUFFFFUNN.",
    ".NNNNUUFFFNUUU.",
    ".UU.UUU....UUUU"
  ];
  const eyes = [
    ".WW...WW.",
    "WWKW.WWKW",
    "WWKW.WWKW",
    ".WW...WW."
  ];
  const closed = [
    "VVVV.VVVV"
  ];
  const leaf = [
    "......UUUUU.....",
    "....UULLLLUUU...",
    "..ULLLNNNNNNNUU.",
    ".LLNNV....VVVNNN",
    "NNV.............",
    ".V..............",
    ".V..............",
    ".V..............",
    ".V..............",
    ".V..............",
    "..V.............",
    ".ULL............",
    ".UUN............"
  ];
  const drop = [
    ".Q.",
    ".n.",
    "nWn",
    ".Q."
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
    const k = frame % 48 % 24;
    paint(body, 0, 4);
    if (k >= 14 && k <= 16) paint(closed, 4, 6);
    else paint(eyes, 4, 4);
    paint(leaf, 0, 0);
    if (k < 19) {
      const dy = Math.floor(Math.max(0, k - 7) ** 2 / 4);
      paint(drop, 13, 4 + Math.round(dy * 0.26));
    }
    return canvas;
  };
})();
return frog_8bit;
},
function(){
const quiver_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", O: "#ca7026", N: "#237942", G: "#ffbf2f",
    Y: "#fff28a", J: "#aa5128", W: "#fffefd", R: "#f43c49",
    U: "#4db349", c: "#258ee8", L: "#adec55", C: "#daeaff",
    P: "#ff8980", M: "#7e1933", d: "#64ceff", a: "#202e63",
    T: "#ea9647"
  };
  const strap = [
    "....NNNNNN...",
    "..NLL....NN..",
    ".NL.......NN.",
    "NL.........NN",
    "N...........N",
    "N...........N",
    "NG.........NN",
    ".GNN......NN.",
    "...NNNNNNNN.."
  ];
  const white = [
    "..W",
    ".WW",
    "WWC",
    "WC.",
    "H..",
    "H..",
    "H..",
    "H.."
  ];
  const red = [
    "....R",
    "...RR",
    "..RPR",
    "..RM.",
    ".H...",
    ".H...",
    "H....",
    "H....",
    "H...."
  ];
  const blue = [
    ".....cc",
    "....cda",
    "...cda.",
    "..HH...",
    ".HH....",
    "HH.....",
    "H......"
  ];
  const tube = [
    ".....GG.....",
    "....HYYGG...",
    "....OOHYYGG.",
    "...OTOJOHHGG",
    "...OTGGGOOJ.",
    "..OTOGUGOJJ.",
    "..OOOOGOOJ..",
    ".GGOOOOJJ...",
    ".JJGGGOJJ...",
    "..JJJHGG....",
    "....HHH....."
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
    const lift = Math.sin(t * Math.PI / 48) ** 2;
    const wiggle = Math.sin(t * Math.PI / 6) * lift;
    paint(strap, 0, 7);
    paint(white, 6 + Math.round(wiggle * 0.9), 0);
    paint(blue, 10, 5 - Math.round(wiggle * 0.9));
    paint(red, 7 + Math.round(2 * lift), 2 - Math.round(2 * lift));
    paint(tube, 0, 6);
    return canvas;
  };
})();
return quiver_8bit;
},
function(){
const edamame_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#154336", U: "#4db349", L: "#adec55", N: "#237942",
    Y: "#fff28a"
  };
  const pod = [
    "...............N",
    "...........UUUNN",
    "..........ULLLUN",
    "......UUUNULLLUN",
    ".....ULLLUNLUUN.",
    "....NULLLLUUUN..",
    "..UUUNLLLUNN....",
    ".ULLLULLUNN.....",
    ".ULLLLUNN.......",
    "NNUUUNN.........",
    ".NNN............"
  ];
  const husk = [
    "...............V",
    "...........LLUNV",
    "..........ULLLV.",
    "......UUUUNVVV..",
    ".....ULLLLV.....",
    "....ULLLVV......",
    "..UUUNVV........",
    ".ULLLUV.........",
    ".LLLVV..........",
    "NVVV............"
  ];
  const bean = [
    ".LLU.",
    "LYYLU",
    "LLLLU",
    "UUUUN",
    ".NNN."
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
    const k = (frame % 48 + 9) % 48;
    const open = Math.min(1, Math.max(0, Math.min(k - 4, 40 - k) / 7));
    paint(pod, 0, 4);
    husk.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dy = Math.round((14 - i) * 0.31 * open);
        dot(i, 4 + j - dy, row[i]);
      }
    });
    if (open > 0.33) {
      const leap = Math.round(Math.max(0, (k - 10) * (28 - k) / 4.2));
      const bounce = [0, 2, 4, 5, 4, 2, 0][k - 28] || 0;
      paint(bean, 5 + Math.round(leap / 14), 6 - Math.round((leap + bounce) * 0.31));
    }
    return canvas;
  };
})();
return edamame_8bit;
},
function(){
const canoe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", I: "#ffdf9e", d: "#64ceff", n: "#bcf4ff",
    R: "#f43c49", J: "#aa5128", T: "#ea9647", G: "#ffbf2f",
    P: "#ff8980", Y: "#fff28a", E: "#bf1c39", M: "#7e1933",
    O: "#ca7026"
  };
  const boat = [
    "...............R",
    "RJHHHHTHHHHTHHRR",
    ".GGJJJTJJJJTJGGR",
    ".RRGGGGGGGGGGGR.",
    ".RPPRRRRRRRRYRR.",
    "..ERRRRRRRRRRE..",
    "...MMMMMMMMMM..."
  ];
  const paddle = [
    ".OH",
    "OIO",
    "OIO"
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
    const phase = t * Math.PI / 18;
    const angle = Math.sin(phase) * 0.58 - 0.46;
    const y = Math.round(3 * Math.cos(phase));
    const dx = Math.sin(angle + 0.52);
    const dy = Math.cos(angle + 0.52);
    const py = 7 + Math.round(y / 3);
    paint(boat, 0, 4 + Math.round(Math.cos(phase)));
    for (let r = -6; r <= 4; r++) {
      const x = 8 - Math.round(r * dx);
      const h = py + Math.round(r * dy);
      dot(x, h, "H", 2);
      dot(x, h, "T");
    }
    dot(8 + Math.round(6 * dx) - 1, py - Math.round(6 * dy), "H", 3);
    const bladeX = 8 - Math.round(5 * dx);
    paddle.forEach((row, j) => {
      const x = bladeX - 1 - Math.round((j - 1) * dx);
      const y = py + Math.round(5 * dy) - 1 + j;
      for (let i = 0; i < row.length; i++) dot(x + i, y, row[i]);
    });
    if (t < 17) {
      const x = 8 + Math.round((-12 * Math.cos(angle) - 21 * Math.sin(angle)) / 3.5);
      const r = 2 + Math.floor(t / 8);
      dot(x - r, py + 5, "d");
      dot(x + r, py + 5, "d");
      dot(x - r + 1, py + 6, "n", 2 * r - 1);
    }
    return canvas;
  };
})();
return canoe_8bit;
},
function(){
const lavender_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#154336", N: "#237942", i: "#cbb7ff", h: "#9c6cfa",
    f: "#49266a", U: "#4db349", C: "#daeaff", W: "#fffefd",
    A: "#acbfe0", S: "#8893b6"
  };
  const left = [
    "i...",
    "hif.",
    ".fh.",
    ".hhi",
    "..fh",
    "...N"
  ];
  const right = [
    "...h",
    "..if",
    ".hfh",
    ".fhi",
    "fh..",
    ".N.."
  ];
  const lilac = [
    ".i..",
    "ih..",
    ".hf.",
    ".hih",
    "..ff",
    ".ihf",
    "...N"
  ];
  const violet = [
    "..h.",
    ".ihf",
    ".fh.",
    "ifh.",
    ".hif",
    "fh..",
    ".N.."
  ];
  const peak = [
    ".i.",
    "ihf",
    ".hi",
    "ihf",
    ".fh",
    "hi.",
    ".fh",
    ".N."
  ];
  const greens = [
    "..U.......U..",
    "...U..N..U...",
    "U..NN.N.NN..U",
    ".UU.NNNNN.UU.",
    "..UNNNNNNNU..",
    ".....NNN.....",
    "....NN.NN....",
    "....V...V...."
  ];
  const bow = [
    ".CW.......WC.",
    "CWWWCC.ACWWWC",
    ".WCCSWCWSCCW.",
    "..A..AAA..A..",
    "....CW.WC....",
    "...CW...WC...",
    "..AA.....AA.."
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
    const phase = frame % 60 * Math.PI / 30;
    paint(greens, 2, 7);
    const flowers = [left, right, lilac, violet, peak];
    const origins = [[1, 4], [12, 4], [3, 2], [10, 1], [7, 0]];
    flowers.forEach((flower, i) => {
      const [x, y] = origins[i];
      const sway = Math.sin(phase + i * 0.46);
      flower.forEach((row, j) => {
        const dx = Math.round((11 - y - j) * sway * 0.09);
        for (let k = 0; k < row.length; k++) dot(x + k + dx, y + j, row[k]);
      });
    });
    bow.forEach((row, j) => {
      const dx = Math.round(Math.max(0, j - 2) * Math.sin(phase * 2 - j) * 0.23);
      for (let k = 0; k < row.length; k++) dot(2 + k + dx, 10 + j, row[k]);
    });
    return canvas;
  };
})();
return lavender_8bit;
},
function(){
const sewingmachine_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", S: "#8893b6", G: "#ffbf2f",
    R: "#f43c49", W: "#fffefd", B: "#59587b", J: "#aa5128",
    D: "#453049", O: "#ca7026", X: "#3bd7bf", n: "#bcf4ff",
    Z: "#10959a"
  };
  const machine = [
    "......JJJJJ.....",
    "......JRRRJ.....",
    "...RRRRRRRJ.....",
    "..KRDDBBBBBKK...",
    ".KGRKGGGGGKKKD..",
    ".KRGKKKKKKOGDK..",
    ".KRKK....KKODK..",
    ".KAAK.....KGDK..",
    "..BB......KGDK..",
    ".........KKODK..",
    ".........KKKKK..",
    "..KKKKKKKKKKKKK.",
    "KBBBBBBBBBBBBBBK",
    ".DDDDDDDDDDDDDD."
  ];
  const wheel = [
    ".AAA.",
    "ASDSA",
    "ADGDA",
    "ASDSA",
    ".SSS."
  ];
  const cloth = [
    "XnnnnnnXX",
    "XXXXXXXXX",
    ".XXXXXXZ.",
    "..XXXZZ..",
    "...ZZ...."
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
    const a = t * Math.PI / 9;
    const feed = Math.floor(t / 6);
    paint(machine, 0, 0);
    paint(wheel, 11, 4);
    for (let i = 0; i < 3; i++) {
      const phi = a + i * Math.PI * 2 / 3;
      dot(13 + Math.round(1.65 * Math.cos(phi)), 6 + Math.round(1.65 * Math.sin(phi)), "W");
    }
    paint(cloth, Math.round(feed * 0.4), 11);
    for (let i = 0; i < feed; i++) dot(3 + i + Math.floor(i / 2), 11, "R");
    const h = 3 + Math.round(Math.cos(a * 3));
    dot(3, 8, "S", 1, h);
    dot(3, 7 + h, "W");
    return canvas;
  };
})();
return sewingmachine_8bit;
},
function(){
const healthpack_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", E: "#bf1c39", W: "#fffefd", R: "#f43c49",
    H: "#733828", K: "#251728", A: "#acbfe0", B: "#59587b",
    P: "#ff8980", M: "#7e1933", S: "#8893b6"
  };
  const pocket = [
    "..EEEEEEEEEEEE..",
    ".ERHHHHHHHHHHRE.",
    "RRHKKKKKKKKKKHRR",
    "RRRRRRRRRRRRRRRR"
  ];
  const roll = [
    ".WWWWW.",
    "WABBBAW",
    "WAWWWAW",
    "CBBBBBC",
    "CWWWWWC",
    "CWWWCCC",
    "CCCCCCA",
    "AAAAAAA"
  ];
  const face = [
    ".BBBBBBBBBBBBBB.",
    "RRRRRRRRRRRRRRRR",
    "RRPRRRRWWRRRRRRR",
    "RRPRRRRWWRRRRRRR",
    "RRPRRWWWWWWRRRRE",
    "RRPRRWWWWWWRRRRE",
    "RRRRRRRWWRRRRRRE",
    "RRRRRRRWWRRRRRRE",
    ".REEEEEEEEEEEEE.",
    "..MMMMMMMMMMMM.."
  ];
  const pull = [
    "AAA",
    "SBS",
    "C.B",
    ".B."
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
    const age = (frame % 56 + 28) % 56;
    const zipX = Math.round(Math.min(1, Math.max(0, Math.min(age - 3, 52 - age) / 13)) * 33);
    const pullUp = Math.round(Math.min(1, Math.max(0, Math.min(age - 11, 43 - age) / 9)) * 20);
    paint(pocket, 0, 3);
    if (pullUp) paint(roll, 3, 6 - Math.round(pullUp * 0.3));
    paint(face, 0, 6);
    for (let x = 2; x < 15; x += 2) dot(x, 6, "C");
    paint(pull, 1 + Math.round(zipX / 3), 5);
    return canvas;
  };
})();
return healthpack_8bit;
},
function(){
const cloudserver_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Q: "#0b5263", n: "#bcf4ff", Z: "#10959a", z: "#9cffe7",
    C: "#daeaff", A: "#acbfe0", S: "#8893b6", D: "#453049",
    B: "#59587b", Y: "#fff28a", L: "#adec55", U: "#4db349"
  };
  const unit = [
    ".CCCCCCCCAAAA.",
    "SDSDSDSSSSSBBS",
    "SDSDSDSSBBSBBS",
    ".BBBBBBBBBBBB."
  ];
  const led = [
    "YL",
    "LU"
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
    dot(2, 1, "B", 12, 11);
    dot(7, 12, "Q", 2, 3);
    dot(2, 14, "D", 12);
    dot(7, 14, "A", 2);
    for (let i = 0; i < 3; i++) {
      const age = (t + 36 - 7 * i) % 36;
      paint(unit, 1, 4 * i);
      if (age < 18) paint(led, 12, 4 * i + 1);
      if (age < 5) dot(9, 4 * i + 2, "n", 2);
    }
    if (t >= 16) {
      const x = 2 + Math.round((t - 16) * 0.58);
      dot(x, 13, "Z", 1, 3);
      dot(x - 1, 14, "z", 3);
    }
    return canvas;
  };
})();
return cloudserver_8bit;
}
]);
