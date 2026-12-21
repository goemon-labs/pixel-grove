window.pixelBatch("511-8bit",[
function(){
const bagpiper_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", G: "#ffbf2f", B: "#59587b", D: "#453049",
    H: "#733828", t: "#ffdab3", K: "#251728", P: "#ff8980",
    E: "#bf1c39", V: "#154336", N: "#237942", U: "#4db349",
    A: "#acbfe0", S: "#8893b6"
  };
  const player = [
    ".......RR.....",
    "....G.BBBBBBB.",
    "..G.DBBBBBBBB.",
    "..D.D.DDDDGGDD",
    "G.D.D.Httttttt",
    "D..D.DHttKttKt",
    ".D.D.DttPttttt",
    "..D.DBBttttD..",
    "...DDBBRED....",
    "....DDDBGB....",
    ".....VNGVUNN..",
    "....NUNGVUNN..",
    "....VVVGVVVV..",
    "....NUNGVUNN..",
    ".....AA.......",
    ".....BBB......"
  ];
  const heel = [
    ".AA..",
    ".BB..",
    ".BBBB"
  ];
  const bag = [
    "..RPGR.",
    ".RRRGRE",
    "RGRRGRR",
    "RGGRRRR",
    ".ERRRE."
  ];
  const arm = [
    "BB....D.",
    ".SSttD..",
    "..BtDtt.",
    ".....DDD",
    ".......G"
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
    const beat = (frame % 36) * Math.PI / 9;
    const press = .5 + .5 * Math.sin(beat);
    const tap = Math.round(Math.max(0, Math.cos(beat * 2)));
    paint(heel, 8, 13 - tap);
    paint(player, 0, 0);
    bag.forEach((row, j) => paint([row], 1, 6 + j + Math.round(press * (4 - j) / 3)));
    paint(arm, 6, 7 + Math.round(press));
    return canvas;
  };
})();
return bagpiper_8bit;
},
function(){
const reedlurker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", c: "#258ee8",
    a: "#202e63", G: "#ffbf2f", Y: "#fff28a", K: "#251728",
    b: "#2a56ae", L: "#adec55", N: "#237942", U: "#4db349",
    V: "#154336"
  };
  const body = [
    "....ccaa.....",
    "..cccaaaaa...",
    ".ccaaaaaaaaa.",
    ".caaaaaaaaaa.",
    "ccaaGYKaGYKa.",
    "bccaGGKaGGKa.",
    "bbbcaaaaaaab.",
    ".bbbbaKKKabb.",
    ".bbbccaaaabbb",
    "..bccbbabcccb",
    "..aaa....aaa."
  ];
  const leaf = [
    ".........LN..",
    ".......UN....",
    "....LLUUNU...",
    "..LLLLUUNUUU.",
    ".LLLLUUUNUUUU",
    "UUUUUUNNN.UNN",
    ".NNNNNNV....N",
    "....VV......."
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
    const k = (frame + 25) % 54;
    const peek = Math.max(0, Math.min(1, (k - 6) / 9, (47 - k) / 9));
    const reach = Math.max(0, Math.min(1, (k - 19) / 4, (36 - k) / 6));
    const hide = Math.round((1 - peek) * 3);
    paint(body.slice(hide), 0, 5 + hide);
    if (reach > 0) {
      const end = 8 + Math.round(7 * reach);
      for (let x = 7; x <= end; x++) {
        const y = 12 + Math.round(.7 * Math.sin((x - 7) * .85));
        dot(x, y, "R");
        dot(x, y + 1, "E");
        if (x === end - 1) dot(x, y, "P");
      }
    }
    leaf.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dy = Math.round((1 - peek) * 4 + (9 - i) * .12 * peek);
        dot(i, j + dy, row[i]);
      }
    });
    return canvas;
  };
})();
return reedlurker_8bit;
},
function(){
const wombat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", O: "#ca7026", J: "#aa5128", w: "#dec0a1",
    y: "#9b7d71", k: "#63515a", K: "#251728", P: "#ff8980",
    D: "#453049", A: "#acbfe0", C: "#daeaff", W: "#fffefd"
  };
  const body = [
    "...wwww...",
    "..wyyyyyy.",
    ".yyyyyyyyy",
    "yyyyyyyyyy",
    "yyyyyyyyyy",
    "kyyyyyyykk",
    ".kyyyyk...",
    "..kkww...."
  ];
  const face = [
    ".yy....yy..",
    "ywwyyyywy..",
    "yyywwwwyy..",
    ".yyyyyyyyy.",
    ".yyKwwwwKyy",
    ".kyPwDDDwyy",
    "..ywwDDDwy.",
    "...kwwwwk.."
  ];
  const far = [
    "kk.",
    "kk.",
    "kk.",
    "kkk",
    ".AC"
  ];
  const reach = [
    "yy...",
    "kyyy.",
    ".kwWC"
  ];
  const dig = [
    "yy.",
    "kyy",
    "kyy",
    ".WC"
  ];
  const sweep = [
    ".yy",
    "yyy",
    "WWk"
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
    const t = frame % 42;
    const a = t * Math.PI / 7;
    const scoop = Math.sin(a);
    const nod = Math.round(.65 * Math.cos(a));
    paint(far, 11 + Math.round(scoop), 8 + nod);
    paint(body, 0, 5);
    const paw = scoop < -.4 ? reach : scoop > .4 ? sweep : dig;
    paint(paw, 7 - Math.round(scoop), 9 - nod);
    paint(face, 5, 2 + Math.round(.65 * Math.sin(a * 2)));
    for (let i = 0; i < 2; i++) {
      const j = (t + 5 * i + 1) % 14;
      if (j >= 12) continue;
      const x = 6 - Math.round(j / 2) + i;
      const y = 13 - Math.round((1 + i * 2) * Math.sin(j * Math.PI / 11));
      dot(x, y, "O");
      dot(x + 1, y, i ? "H" : "J");
    }
    return canvas;
  };
})();
return wombat_8bit;
},
function(){
const runechain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#bcf4ff", W: "#fffefd", B: "#59587b", D: "#453049",
    C: "#daeaff", S: "#8893b6", i: "#cbb7ff", h: "#9c6cfa",
    f: "#49266a"
  };
  const cuff = [
    "..CCC..",
    ".CWSSCC",
    "CS...SC",
    "CS...SC",
    "CS...SC",
    ".SC.CS.",
    "..SSS.."
  ];
  const base = [
    "CS...SC",
    "CS...SC",
    ".SC.CS.",
    "..SSS.."
  ];
  const closed = [
    "..CCC..",
    ".CWSSCC",
    "CS...SC",
    "CS...SC"
  ];
  const tilted = [
    "..CWCC.",
    ".SS..CC",
    ".S....C",
    "......S",
    "......C"
  ];
  const open = [
    ".CWCS..",
    ".C..CS.",
    "....SC.",
    ".....SC",
    ".....SC",
    "......C"
  ];
  const stone = [
    ".i.",
    "ihh",
    ".ff"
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
    const k = (frame + 30) % 60;
    const lift = Math.max(0, Math.min(1, (k - 14) / 12, (51 - k) / 10));
    const y = 8 - Math.round(lift);
    paint(cuff, 0, 5);
    const arc = lift < .33 ? closed : lift < .72 ? tilted : open;
    paint(arc, 9, y - arc.length + 1);
    paint(base, 9, y);
    paint(stone, 7, y - 1);
    const sag = Math.round(lift);
    for (const [x, v] of [[4, 10], [9, 10 - sag]]) {
      dot(x, v, "D", 2);
      dot(x, v + 1, "B", 1, 2);
      dot(x + 2, v + 1, "D", 1, 2);
      dot(x + 1, v + 3, "D");
    }
    const linkY = 12 + sag;
    dot(6, linkY - 1, "B", 4);
    dot(6, linkY + 1, "D", 4);
    dot(5, linkY, "D");
    dot(10, linkY, "D");
    if (k >= 8 && k < 23) {
      const r = k > 10 && k < 21 ? 1 : 0;
      dot(8 - r, y, "n", 1 + r * 2);
      dot(8, y - r, "W", 1, 2 * r + 1);
    }
    return canvas;
  };
})();
return runechain_8bit;
},
function(){
const eclair_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", F: "#fff2ce", O: "#ca7026", J: "#aa5128",
    H: "#733828", j: "#482333", T: "#ea9647", I: "#ffdf9e"
  };
  const pastry = [
    "..........JJJJ..",
    "........JJHHHHH.",
    "......JHHHHHHHjT",
    "....JHHHHHHHjjIT",
    "..JHHHHHHHjjTWWW",
    ".JHHHHHHjjTIWWIT",
    "HHHHHHjjTIWWITO.",
    "jHHHjjTIWWITOO..",
    "TjjjTIWWITOO....",
    ".TTTWWITOO......",
    ".JIIITOO........",
    "..JJOO.........."
  ];
  const glaze = [
    "..........W.",
    ".......W.W.W",
    "......W.WW..",
    "....W.W.....",
    "...W.W......",
    ".WW.W.......",
    "W..........."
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
    const k = (frame + 34) % 60;
    paint(pastry, 0, 2);
    const reach = Math.round(Math.min(49, k * 2, (60 - k) * 5) * .28);
    glaze.forEach((row, j) => {
      for (let i = 0; i < reach && i < row.length; i++) dot(2 + i, 3 + j, row[i]);
    });
    if (k > 22 && k < 46) {
      const age = k - 23;
      const y = 5 + Math.round(.25 * Math.min(age, 10) + Math.max(0, age - 10) ** 2 * .047);
      if (age < 11) dot(14, 5, "W", 1, y - 4);
      dot(14, y, "F");
      dot(15, y, "O");
      dot(14, y - 1, "W");
    }
    return canvas;
  };
})();
return eclair_8bit;
},
function(){
const planetarium_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", d: "#64ceff", Y: "#fff28a", h: "#9c6cfa",
    b: "#2a56ae", a: "#202e63", C: "#daeaff", I: "#ffdf9e",
    F: "#fff2ce", T: "#ea9647", J: "#aa5128", c: "#258ee8",
    O: "#ca7026"
  };
  const hall = [
    "......hhhh......",
    "....hhbbbbaa....",
    "...hbbaaaaaaa...",
    "..hbbaaaaaaaaa..",
    ".bbaaaaaaaaaaaa.",
    ".baaaaaaaaaaaaa.",
    "baaaaaaaaaaaaaaa",
    "baaaaaaaaaaaaaaa",
    "CCCCCCCCCCCCCCCC",
    ".IFFIIIIIIIIIII.",
    ".FYYFIIIIIIYYII.",
    ".FYYFTTITTIYYII.",
    ".FFFFJbccJTIIII.",
    "..IIIJcWcJIIII..",
    "....OJcccJOO...."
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
    const k = (frame + 48) % 72;
    paint(hall, 0, 1);
    const stars = [[2,6],[5,4],[7,6],[10,5],[9,3],[12,4],[12,7],[10,5]];
    stars.forEach(([x, y], i) => {
      const age = k - 6 * i;
      if (age < 0 || k > 63 + i) return;
      if (i && k < 63) {
        const [u, v] = stars[i - 1];
        for (let j = 1; j <= Math.min(3, age); j++) {
          dot(u + Math.round((x - u) * j / 4), v + Math.round((y - v) * j / 4), "d");
        }
        dot(u, v, "W");
      }
      if (age < 4) {
        dot(x - 1, y, "W", 3);
        dot(x, y - 1, "W", 1, 3);
      }
      dot(x, y, age < 3 ? "Y" : "W");
    });
    return canvas;
  };
})();
return planetarium_8bit;
},
function(){
const ginkgo_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", H: "#733828", T: "#ea9647", G: "#ffbf2f",
    O: "#ca7026", Y: "#fff28a"
  };
  const limb = [
    ".......J......",
    "...J...J......",
    "....J.HH......",
    "....HHHJJJHHH.",
    "...HH...J..J..",
    "..HH...TTT.TT.",
    "HHH....TGTJTGT",
    "H......OOJ.OOJ"
  ];
  const left = [
    ".YY.YY.",
    "YYYGYYG",
    "GGGYYGG",
    ".GGGGT.",
    "..TOO..",
    "...T..."
  ];
  const top = [
    ".YY..YY.",
    "YYYGGYYG",
    ".GGYGGG.",
    "..GTGG..",
    "...O...."
  ];
  const front = [
    ".YY.YG",
    "GYGGGG",
    ".GGGT.",
    "..TO..",
    "..T..."
  ];
  const side = [
    "..GG.",
    ".GYGG",
    "TTGG.",
    "..YYG",
    "...Y."
  ];
  const edge = [
    ".T.",
    ".TG",
    ".GG",
    ".GY",
    "..Y"
  ];
  const flip = [
    "..T...",
    "..OG..",
    ".GGGT.",
    "GYYGGG",
    ".YY.GG"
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
    const a = t * Math.PI / 36;
    paint(limb, 0, 5);
    paint(left, Math.round(.55 + .55 * Math.sin(2 * a)), 3);
    paint(top, 6 + Math.round(.66 * Math.sin(2 * a - 1)), 0);
    if (t < 62) {
      const fall = Math.max(0, (t - 21) / 40);
      const x = 9 + Math.round(1.4 * Math.sin(fall * Math.PI * 3) - 2 * fall);
      const y = 5 + Math.round(fall * (4 + 2 * fall));
      const poses = [front, side, edge, flip, edge, side];
      paint(poses[Math.round(fall * 5.2)], x, y);
    }
    return canvas;
  };
})();
return ginkgo_8bit;
},
function(){
const kettlegrill_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", D: "#453049", B: "#59587b", E: "#bf1c39",
    P: "#ff8980", S: "#8893b6", o: "#ff6b22", G: "#ffbf2f",
    Y: "#fff28a", A: "#acbfe0", C: "#daeaff"
  };
  const grill = [
    "....RRRRRRRR....",
    "..RRDDDDDDDDRR..",
    ".RDDDDDDDDDDDDR.",
    ".RDDDDDDDDDDDDR.",
    "BBERRRRRRRRRREBB",
    "..RRPRRRRRRRRE..",
    "...RRRRRRRREE...",
    "....EEEEEEEE....",
    "....S..BB..S....",
    "...SS..BB..SS...",
    "...B...BB...B...",
    "..BB........BB.."
  ];
  const heat = [
    "..RRRERRR.",
    ".RRPRRERRR",
    "RRRRERRRRP"
  ];
  const fire = [
    "....R.....",
    "...RR.....",
    "...RoR....",
    ".R.RoR..R.",
    ".RRoGoRRoR",
    "RRoGYYGooR",
    ".RGGYYGGR."
  ];
  const mesh = [
    ".AA.AA.AA.AA",
    "CCCCCCCCCCCC",
    ".A..A..A..A."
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
    const a = (frame % 48) * Math.PI / 24;
    const fuel = .5 + .5 * Math.cos(a);
    paint(grill, 0, 4);
    if (fuel > .14) paint(heat, 3, 5);
    if (fuel > .25) {
      const shift = Math.round(5 * (1 - fuel) / .75);
      fire.forEach((row, j) => {
        const y = shift + j;
        const sway = Math.round((7 - y) * .18 * Math.sin(4 * a + j * .67));
        if (y <= 7) paint([row], 3 + sway, y);
      });
    }
    paint(mesh, 2, 6);
    return canvas;
  };
})();
return kettlegrill_8bit;
},
function(){
const checkpointtimer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", a: "#202e63", W: "#fffefd", S: "#8893b6",
    B: "#59587b", G: "#ffbf2f", T: "#ea9647", Y: "#fff28a",
    O: "#ca7026", L: "#adec55", U: "#4db349", N: "#237942"
  };
  const watch = [
    ".....SSSS.....",
    ".....BBBB.....",
    "......GG....TG",
    "....GGGGGG.GG.",
    "..GGYWWWWYGG..",
    ".GGYWWWaWWYGG.",
    ".GWWWWWWWWWWG.",
    "GGWWWWWWWWWWGG",
    "GGaWWWWWWWWaGG",
    "GGWWWWWWWWWWGG",
    "GGWWWWWWWWWWGG",
    ".GWWWWWWWWWWG.",
    ".GGWWWWaWWWGG.",
    "..OGGWWWWGGO..",
    "....GGGGGG...."
  ];
  const plus = [
    "..LL..",
    "..UU..",
    "LUUUUU",
    "UUUUUN",
    "..UN..",
    "..NN.."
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
    const k = (frame + 36) % 60;
    const rewind = Math.max(0, Math.min(1, (k - 6) / 23));
    const angle = (Math.cos(rewind * Math.PI) - 1) * Math.PI + .48;
    paint(watch, 0, 0);
    for (let i = 1; i < 5; i++) {
      dot(7 + Math.round(i * Math.sin(angle)), 9 - Math.round(i * Math.cos(angle)), "R");
    }
    dot(6, 8, "a", 2, 2);
    if (k >= 25 && k < 56) {
      const bounce = Math.sin((k - 25) * Math.PI / 8) * Math.max(0, 1 - (k - 25) / 19);
      const y = 9 - Math.round(1.5 * bounce);
      paint(plus, 10, y);
      if (k >= 32 && k < 40) {
        dot(10, y + 1, "W", 3);
        dot(11, y, "W", 1, 3);
      }
    }
    return canvas;
  };
})();
return checkpointtimer_8bit;
},
function(){
const splitpane_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", c: "#258ee8", n: "#bcf4ff", Y: "#fff28a",
    G: "#ffbf2f", h: "#9c6cfa", g: "#7241b1", f: "#49266a",
    d: "#64ceff", b: "#2a56ae", L: "#adec55", U: "#4db349",
    V: "#154336", N: "#237942", H: "#733828", S: "#8893b6",
    A: "#acbfe0"
  };
  const display = [
    ".cccccccccccccc.",
    "ccnnnnnnnnnnnncc",
    "cnnnYYnnnnnnnnnc",
    "cnnYYYYnnnnWnnnc",
    "cnnGGGnnnnWWnnnc",
    "cnnnnhhnnWhggnnc",
    "cnnnnhghnhggffnc",
    "cnnhhggghgggfffc",
    "cnhggggggghhfffc",
    "cddddddddddddddc",
    "cccccccccccccccc",
    ".bbbbbbbbbbbbbb."
  ];
  const forest = [
    "dddddddddddddd",
    "ddddddWWddLddd",
    "dddddWWWdLUVdd",
    "dddddLdddUUVdd",
    "nnnnLUVdLUUVVn",
    "nnnLLUUVUNUVVV",
    "nnnUUUVVUNNNVV",
    "UUUUUHUUULHUUU",
    "UUUUULLLUUUUUU"
  ];
  const handle = [
    ".S.",
    "SWA",
    "SWA",
    ".S."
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
    const k = (frame + 24) % 60;
    const progress = Math.max(0, Math.min(1, (k - 3) / 10, (56 - k) / 8));
    const split = 7 + Math.round(2 * Math.sin(Math.max(0, k - 15) * Math.PI / 18));
    paint(display, 0, 2);
    for (let j = 0; j < Math.round(progress * 9); j++) {
      for (let x = split; x < 15; x++) dot(x, j + 3, forest[j][x - 1]);
      dot(split, j + 3, "W");
    }
    if (progress === 1) paint(handle, split - 1, 5);
    return canvas;
  };
})();
return splitpane_8bit;
}
]);
