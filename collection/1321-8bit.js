window.pixelBatch("1321-8bit",[
function(){
const coffeemaker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#424560", D: "#2b263a", U: "#4db349", R: "#fc3342",
    M: "#86122b", A: "#98b0d6", C: "#dcf1ff", W: "#fffef9",
    J: "#8e3521", O: "#b45a2c", H: "#58202a", T: "#ea9647"
  };
  const maker = [
    "..BBBBBBBBBB..",
    ".BBBBBBBBBBBB.",
    "DBBBBBBBBBBBBD",
    "DBBBBBBBBBBBBD",
    ".DDDDDDDDDDDD.",
    ".BBD.DDDDDDD..",
    ".BBD...DDD....",
    ".BBD..........",
    ".BUD..........",
    ".BBD..........",
    ".BRD..........",
    ".BBD..........",
    ".BBD..........",
    ".BBD..........",
    ".BBDMMMMMMMMM.",
    ".DDDDDDDDDDDDD",
    ".BBBBBBBBBBBBB"
  ];
  const pot = [
    "..AADAA....",
    ".CCCCCCCDDD",
    ".CWCCCCA..D",
    "ACWCCCCCA.D",
    "AJOOOOOJA.D",
    ".HHHHHHHDD.",
    "..BBBBB...."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 50;
    paint(maker, 1, 0);
    paint(pot, 5, 8);
    const u = t % 25;
    if (u < 13) {
      const y = 7 + Math.floor(u * u / 29);
      dot(9, y, "H", 1, u < 3 ? 1 : 2);
    }
    dot(8, 8, "A", 3);
    dot(8, 9, "D", 3);
    const ripple = pulse(u, 11, 13, 14, 22);
    for (let x = 6; x <= 12; x++) {
      const rise = Math.round(ripple * .75 * Math.cos((x - 9) * 2.3 + u * .9));
      dot(x, 12 + rise, x < 9 ? "T" : "J");
    }
    dot(7, 10, "W", 1, 2);
    return canvas;
  };
})();
return coffeemaker_8bit;
},
function(){
const kitchentongs_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", W: "#fffef9", A: "#abc2df"
  };
  const upper = [
    "....CW.",
    "..CCCCA",
    ".CCCAA.",
    "CCAAA..",
    "CAA....",
    "CA....."
  ];
  const lower = [
    "....AA.",
    "..ACCA.",
    ".ACCWCA",
    "CCCCAA.",
    "CAA....",
    "AA....."
  ];
  const joint = [
    "CA....",
    "A.....",
    "AA..AA",
    ".AAAA."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const close = pulse(t, 6, 13, 16, 22) + pulse(t, 24, 28, 31, 40);
    const shift = Math.round(2.1 * close);
    const x = 6 + shift, y = 4 + shift;
    line(0, 13, x, y, "A", 2);
    line(0, 13, x, y, "C");
    paint(upper, x - 1, shift);
    line(3, 14, 10, 10 - shift, "A", 2);
    line(3, 14, 10, 10 - shift, "C");
    paint(lower, 10 - Math.round(close), 6 - shift);
    paint(joint, 0, 13);
    return canvas;
  };
})();
return kitchentongs_8bit;
},
function(){
const rollingpin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffc779", T: "#e99147", J: "#9c4926", O: "#c36b32",
    F: "#ffe6a9"
  };
  const wood = [
    "..............II.",
    ".............ITTJ",
    ".........TT..TTJ.",
    ".......IITTTTTJ..",
    "......IITTTTJO...",
    "....IITTTTTTOO...",
    "...IITTTTTTOOJ...",
    "..IITTTTTOOJ.....",
    "..TTTTTTOOJ......",
    "..TTTTOOJ........",
    "..JTOOOJ.........",
    ".IITJJ...........",
    "ITTJ.............",
    ".TJ.............."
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
    const t = frame % 54;
    paint(wood, 0, 1);
    const offset = Math.round(.94 * Math.sin(t * Math.PI / 27));
    for (const [x, y, length, ink] of [[5, 6, 4, "F"], [8, 5, 4, "O"], [6, 8, 3, "I"], [9, 7, 2, "J"]]) {
      for (let i = 0; i < length; i++) {
        const u = x + i + offset;
        const v = y - Math.round(.7 * i) + offset;
        if ("TOI".includes(wood[v]?.[u])) dot(u, v + 1, ink);
      }
    }
    return canvas;
  };
})();
return rollingpin_8bit;
},
function(){
const bottleopener_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dcf1ff", W: "#fffef9", A: "#98b0d6", B: "#424560",
    R: "#fc3342", P: "#ff8478", E: "#c21734"
  };
  const crown = [
    "...CCCC..",
    "..CWWCCA.",
    ".CC....AA",
    "CC......A",
    "CAAAA...A",
    "AABBAA.CA",
    "AAAAACCA.",
    ".AAAAA..."
  ];
  const grip = [
    ".......RR.",
    ".....RRPPR",
    "....RPRRRE",
    "...RPRRRE.",
    "..RRRRRE..",
    ".RRRRRE...",
    "RR.REE....",
    "RRRRE.....",
    ".REE......"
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 50;
    const pry = pulse(t, 5, 16, 22, 32) + .26 * pulse(t, 33, 36, 36, 42);
    const lift = Math.round(2.35 * pry);
    line(5, 10 - lift, 10, 5, "A", 3);
    paint(crown, 8, 0);
    bend(grip, 1, 8 - lift, j => -j * pry * .125);
    if (t >= 18 && t <= 29) {
      const x = 9 + Math.round((t - 18) * .34);
      const y = Math.max(1, 4 - Math.round((t - 18) * .36));
      if (t < 26) spark(x, y);
      else dot(x, y, "W");
    }
    return canvas;
  };
})();
return bottleopener_8bit;
},
function(){
const clothespin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", c: "#1f91f4", b: "#1959be", n: "#abefff",
    A: "#9dbae5", W: "#fffefd", B: "#59587b", C: "#deefff",
    D: "#453049"
  };
  const closedBack = [
    "...............",
    "............dd.",
    "...........dddc",
    "..........ddbcc",
    ".........ddb...",
    "........ddb....",
    "......ddddb....",
    "....ddddd......",
    "..ndddbbb......",
    ".ndddbbb.......",
    "dddbbb.........",
    "cbbb...........",
    "bb............."
  ];
  const closedFront = [
    ".................",
    ".................",
    "..............d..",
    "..............dc.",
    "..............dcb",
    ".............dcb.",
    "..........cddbb..",
    ".........cddbb...",
    "........cddbb....",
    ".......cddbb.....",
    "......cddbb......",
    "......cdbb.......",
    ".....cdbb........",
    "....cndbb........",
    "....cddb.........",
    "....cbb..........",
    ".....b..........."
  ];
  const midBack = [
    "...........dd.",
    "..........dddc",
    ".........ddbcc",
    "........ddb...",
    ".......ddb....",
    "......ddb.....",
    ".....dddb.....",
    "....dddb......",
    "...dddb.......",
    "..nddb........",
    ".nddb.........",
    "dddb..........",
    "cbb...........",
    ".b............"
  ];
  const midFront = [
    ".................",
    ".................",
    ".................",
    "..............d..",
    "..............dcb",
    "..............dcb",
    ".............dcb.",
    "..........cddbb..",
    ".........cddbb...",
    "........cddbb....",
    ".......cddbb.....",
    "......cddbb......",
    ".....cddbb.......",
    "....cndbb........",
    "...cddbb.........",
    "...cbbb..........",
    "....b............"
  ];
  const openBack = [
    ".........dd.",
    "........dddc",
    ".......ddbcc",
    "......ddb...",
    "......ddb...",
    "......ddb...",
    ".....dddb...",
    ".....dddb...",
    "....dddb....",
    "...dddb.....",
    "..nddb......",
    ".nddb.......",
    "dddb........",
    "cbb.........",
    ".b.........."
  ];
  const openFront = [
    ".................",
    ".................",
    ".................",
    ".................",
    ".................",
    "...............d.",
    "...............dc",
    "..............dcb",
    "...........cddbb.",
    "........ccdddbb..",
    ".......cddbbb....",
    "......cddbb......",
    ".....cddbb.......",
    "....cndbb........",
    "..ccddbb.........",
    "..cbbbb..........",
    "...bb............"
  ];
  const spring = [
    ".AAA.",
    "AWBCA",
    "CDBBA",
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const open = pulse(t, 5, 14, 22, 27);
    const k = Math.round(2 * open);
    paint([closedBack, midBack, openBack][k], 0, 0);
    paint([closedFront, midFront, openFront][k], 0, 0);
    paint(spring, 5, 7);
    return canvas;
  };
})();
return clothespin_8bit;
},
function(){
const nailclipper_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc2df", C: "#daefff", B: "#515778", W: "#fffef9",
    D: "#35314b"
  };
  const base = [
    ".............A...",
    ".............A...",
    ".............A...",
    ".............A.CC",
    ".AAAAAAA.....AAAA",
    "AAAAAAAAAAAAAAAAA",
    ".BBBBBBBBBBBBBBB."
  ];
  const stud = [
    ".A.",
    "AWB",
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const press = pulse(t, 4, 10, 12, 18) + pulse(t, 24, 31, 33, 40);
    const clip = pulse(t, 7, 10, 13, 19) + pulse(t, 27, 31, 34, 41);
    paint(base, 0, 7);
    for (let i = 0; i < 16; i++) {
      const y = 11 - Math.round((4 - 2 * clip) * Math.min(1, i / 11));
      dot(i, y, i > 8 ? "C" : "A");
      dot(i, y + 1, "B");
    }
    const bite = 7 + Math.round(2 * clip);
    dot(16, bite, "A", 1, 2);
    for (let i = 0; i < 14; i++) {
      const y = 6 - Math.round((3 - 4 * press) * (13 - i) / 13);
      dot(i, y, i < 6 && i % 2 === 1 ? "W" : "C");
      dot(i, y + 1, "D");
    }
    paint(stud, 12, 5);
    return canvas;
  };
})();
return nailclipper_8bit;
},
function(){
const pencilsharpener_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", n: "#abefff", c: "#1f91f4", b: "#1959be",
    a: "#143478", K: "#231931", C: "#deefff", A: "#9dbae5",
    W: "#fffefd", S: "#7182ad"
  };
  const block = [
    "........ddd......",
    ".....dddnndddd...",
    "..ddnnnnnnnndddd.",
    "ddnnnnnnnnnnndddd",
    "ddnnnnnnnddddcccb",
    "cdddddddddcccccbb",
    "cccccddcccaKKKabb",
    "cccccccccKKKKKKab",
    "ccccccccbKKKKKKab",
    "ccccccccbKKKKKabb",
    "cccccccbbbaaaabb.",
    ".bbbcccbbbbb.....",
    "....bbbb........."
  ];
  const edge = [
    ".........CC.",
    "......CCCCAA",
    "...CCCCAA...",
    ".CCCAA......",
    "AAA........."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    paint(block, 0, 2);
    for (const x of [1, 3, 5]) dot(x, 9, "b", 1, 3);
    edge.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const d = i + Math.round(j / 2) - Math.floor(t * .36);
        dot(i + 1, j + 3, t < 32 && d === 0 ? "W" : row[i]);
      }
    });
    dot(7, 4, "S", 2, 2);
    dot(7, 4, "A");
    dot(8, 5, "A");
    const flash = pulse(t, 17, 21, 23, 29);
    if (flash > .55) spark(7, 5);
    else if (flash > 0) dot(7, 5, "W");
    return canvas;
  };
})();
return pencilsharpener_8bit;
},
function(){
const pushpin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fa3745", W: "#fffef9", P: "#ff7371", E: "#cd1737",
    M: "#9b1136", A: "#abc2df"
  };
  const button = [
    "....RRR......",
    "...RWPPRR....",
    "..RPRRRRRR...",
    "..EERRRRRRR..",
    "...MRRREEERR.",
    "..RPRRRREERR.",
    ".RRRRRREREERR",
    "RRPPREEMMERRR",
    "RPWPRREEEMMEE",
    "ERRRRRRRE.MM.",
    ".EERRRRRE....",
    "...EERRRE....",
    ".....EEE....."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const tap = pulse(t, 5, 10, 18, 33);
    const spring = pulse(t, 10, 13, 14, 18);
    const n = Math.round(1.25 * tap - .48 * spring);
    line(8 + n, 8 - n, 14 + n, 2 - n, "A", 2);
    dot(15 + n, 1 - n, "W");
    paint(button, n, 4 - n + Math.round(spring));
    return canvas;
  };
})();
return pushpin_8bit;
},
function(){
const fountainpen_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314b", G: "#ffbd19", B: "#3e415d", Y: "#ffeb67",
    H: "#78311a", K: "#2b1626", T: "#ef9516", W: "#fffeff"
  };
  const shaft = [
    "........DD..",
    "......DGGDD.",
    ".....DBBGGDD",
    "....GGBBBBGD",
    "...DBGGGBBD.",
    "..DBBBBGGD..",
    ".DBBBBDD....",
    "DBBBBDD.....",
    "DBBBDD......",
    "DBBDD.......",
    ".DD........."
  ];
  const nib = [
    "........G",
    "......YYG",
    "....YYYHG",
    "..YYYGHGG",
    ".YYYGHGG.",
    "YYYGKGGG.",
    ".YGGGGT..",
    "..GGGT...",
    "...TT...."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 58;
    const turn = pulse(t, 5, 17, 24, 43);
    paint(shaft, 0, 6);
    nib.forEach((row, j) => {
      const shift = Math.round(Math.max(0, 1 - j / 6) * turn);
      for (let i = 0; i < row.length; i++) {
        const ink = row[i];
        const split = turn > .5 && j >= 2 && j < 4 && i + j === 9;
        if (!split) dot(7 + i + shift, j, ink);
      }
    });
    dot(11, 5, "K");
    if (t < 30) {
      const x = Math.round((t - 2) * .3);
      for (let j = 0; j < shaft.length; j++) {
        const i = 2 * x - Math.round(j * .68);
        if (shaft[j][i] === "B") dot(i, j + 6, "W");
      }
    }
    return canvas;
  };
})();
return fountainpen_8bit;
},
function(){
const megaphone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fc3342", W: "#fffef9", D: "#2b263a", C: "#dcf1ff",
    S: "#6b769b", B: "#424560", E: "#c21734", P: "#ff8478"
  };
  const horn = [
    "...........RRR...",
    ".........RRRRRR..",
    ".......WWRRDDDRR.",
    "....WWWWRRDDDDDRR",
    ".RRRWWWWRDDDDDDDR",
    "RRRRWWWWRDDDDDDDR",
    "RRRRWCCCRDDDDDDDR",
    "RRRRCCCCRDDDDDSSR",
    ".RRRCCCCRRSSSSSRR",
    "...BDDCCCRRSSSRR.",
    "...BDD...ERRRRR..",
    "...BDD.....EEE...",
    "...BDD...........",
    "..BDD............",
    "..BDD............",
    "..BDD............",
    "..BDD............"
  ];
  const speaker = [
    ".R.",
    "RPR",
    "RRR",
    ".E."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const press = pulse(t, 4, 7, 22, 26);
    paint(horn, 0, 0);
    dot(6 - Math.round(press), 10, "E", 2);
    dot(6 - Math.round(press), 11, "R");
    const buzz = t >= 7 && t <= 22 ? [1, 0, -1, 0][t % 4] : 0;
    paint(speaker, 10 + buzz, 4);
    return canvas;
  };
})();
return megaphone_8bit;
}
]);
