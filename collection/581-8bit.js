window.pixelBatch("581-8bit",[
function(){
const cobbler_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", H: "#733828", C: "#daeaff", t: "#ffdab3",
    A: "#acbfe0", D: "#453049", W: "#fffefd", K: "#251728",
    J: "#aa5128", B: "#59587b", E: "#bf1c39", O: "#ca7026",
    R: "#f43c49"
  };
  const maker = [
    "...CCCttt..",
    "..CCtttttt.",
    ".CCttttttt.",
    ".ACtDDDtDD.",
    "AAADWKKDKWD",
    "AAtDDDDtDDD",
    ".Atttttttt.",
    "..tCWWWWWC.",
    "..CCCWWWCC.",
    ".AAAAJJJJ..",
    "AAAAJJJJJ..",
    ".AAHJJJJH..",
    "..HHJJJJH..",
    "..HHHHHHH..",
    "..BBB.BBB..",
    "..BBB.BBBB."
  ];
  const boot = [
    "...EEE..",
    "..ORRR..",
    "..YRRR..",
    "..ERRR..",
    ".ERRRRR.",
    ".ERRRRRR",
    ".DDDDDDD",
    "tttt...."
  ];
  const hammer = [
    ".AA.",
    "BAAB",
    ".DB."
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
    const beat = t < 31 ? t % 16 : 0;
    const tap = Math.max(0, Math.min(1, (beat - 2) / 6, (14 - beat) / 4));
    paint(maker, 0, 0);
    paint(boot, 9, 6);
    const angle = -.99 + .96 * tap;
    for (let j = 0; j <= 5; j++) {
      dot(5 + Math.round(j * Math.cos(angle)), 11 + Math.round(j * Math.sin(angle)), "H");
    }
    dot(4, 10, "t", 2, 2);
    paint(hammer, 3 + Math.round(5 * Math.cos(angle)), 10 + Math.round(4 * Math.sin(angle)));
    if (beat === 8 || beat === 9) {
      dot(9, 10, "Y", 3);
      dot(10, 9, "Y", 1, 3);
    }
    return canvas;
  };
})();
return cobbler_8bit;
},
function(){
const icecreamimp_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    m: "#981859", p: "#ff90b5", n: "#bcf4ff", d: "#64ceff",
    c: "#258ee8", g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff",
    f: "#49266a", W: "#fffefd", A: "#acbfe0", K: "#251728",
    D: "#453049", b: "#2a56ae"
  };
  const cone = [
    ".....nnnnn......",
    "...nnnnnnnnn....",
    "..nnnnnnnnnnd...",
    ".dnnnnnnnnnddd..",
    "ddc.nnnnnnnd.ccd",
    "cc..gggggggg..cc",
    "....ghgihghg....",
    ".....ghgihg.....",
    "......gggh......",
    "......hgg.......",
    ".......f........"
  ];
  const head = [
    "W.........W",
    "AW..WWW..WA",
    ".WWWWWWWWW.",
    ".nnnnnnnnd.",
    "cnnKnnnnKn.",
    "dnnKnnnnKn.",
    "dppnnnDDpp.",
    ".dnnnnnnd..",
    "..bbbbbb..."
  ];
  const drip = [
    ".n.",
    "Wdd",
    ".b."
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
    const k = (frame + 26) % 60;
    const lean = Math.max(0, Math.min(1, k / 14, (52 - k) / 16));
    const lick = Math.max(0, Math.min(1, (k - 26) / 6, (46 - k) / 9));
    paint(cone, 0, 5);
    head.forEach((row, j) => {
      const x = 2 + Math.round((7 - j) * .17 * lean);
      for (let i = 0; i < row.length; i++) dot(x + i, 1 + j + Math.round((i - 5) * .18 * lean), row[i]);
    });
    if (k >= 12 && k < 37) paint(drip, 11, 3 + Math.round(Math.min(4, (k - 12) * .2)));
    for (let j = 0; j < 4 * lick; j++) {
      const y = 8 + Math.round(Math.sin(j));
      dot(9 + j, y, "m");
      dot(9 + j, y - 1, "p");
    }
    return canvas;
  };
})();
return icecreamimp_8bit;
},
function(){
const bison_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", O: "#ca7026", D: "#453049",
    B: "#59587b", W: "#fffefd", I: "#ffdf9e", K: "#251728",
    y: "#9b7d71", w: "#dec0a1", k: "#63515a"
  };
  const herd = [
    "....JOOJ...",
    "...JOOOOH..",
    "..JJOOHHHH.",
    ".JJJJJDDHHH",
    "JJJJJDDDDHH",
    "JJJJJDDDDDH",
    "HJJJJDDDDD.",
    ".HHHHDDDD..",
    "...HH....H.",
    "...DD....D."
  ];
  const legs = [
    ".JJ....HH",
    ".JJ....JJ",
    ".JJ....JD",
    ".DD....DD",
    ".BB....BB"
  ];
  const head = [
    "W......I.",
    "IWWHHHIW.",
    ".HHHHHHH.",
    ".HHHKHHK.",
    ".DHHHyyy.",
    "..DDywwyk",
    "..DDyDyyD",
    "...DDkkk."
  ];
  const lowHead = [
    "W........",
    "IW....W..",
    ".HWWHHW..",
    ".HHHHHH..",
    ".DHHKHHK.",
    "..DHHyyy.",
    "..DDywwyk",
    "...DyDyyD",
    "....Dkkk."
  ];
  const tail = [
    "H.",
    "H.",
    "D.",
    "DD"
  ];
  const high = [
    "DHH",
    "..H"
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
    const k = (frame + 20) % 42;
    const rush = Math.max(0, Math.min(1, (k - 14) / 6, (39 - k) / 14));
    const x = Math.round(2 * rush);
    const lower = Math.max(0, Math.min(1, (k - 7) / 8, (32 - k) / 9));
    const y = Math.round(.56 * lower * Math.sin(1.2 * k));
    paint(lower > .5 ? high : tail, lower > .5 ? x : 1 + x, 6 + y - Math.round(lower));
    paint(herd, 1 + x, 3 + y);
    legs.forEach((row, j) => {
      paint([row], x + 1 - Math.round(.25 * j * lower * Math.sin(k)), 10 + j);
    });
    paint(lower > .5 ? lowHead : head, 6 + x, 3 + y + Math.round(2 * lower + .68 * Math.sin(k * .6)));
    return canvas;
  };
})();
return bison_8bit;
},
function(){
const winchbelt_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", J: "#aa5128", G: "#ffbf2f", D: "#453049",
    H: "#733828", T: "#ea9647", K: "#251728", C: "#daeaff",
    S: "#8893b6", B: "#59587b", A: "#acbfe0", R: "#f43c49",
    P: "#ff8980", E: "#bf1c39", Y: "#fff28a", O: "#ca7026"
  };
  const strap = [
    "....JJJJJJJJGJ.",
    "..JJDDDDDDDDGJH",
    ".JDDDDDDDDDDGJH",
    "HJGGDDDDDDDDGHH",
    "HJGGJJJJJJJJHH.",
    "HTGGHHHHHHHHH..",
    ".HGGHHHHH......"
  ];
  const holes = [
    "...JJJJJ.",
    ".JTTTTTTT",
    "JJHHHHHHJ",
    "JHKHHKHHK",
    "JHHHHHHHJ",
    ".JJJJJJJ."
  ];
  const wheel = [
    "..CCC..",
    ".CSBSAC",
    "CSBBBBC",
    "ABBABBA",
    "SBBBBBS",
    ".SBBBS.",
    "..BBB.."
  ];
  const lever = [
    ".RRP",
    ".ERR",
    "..ER",
    "..ER",
    "...A"
  ];
  const tilt = [
    "RRR..",
    "PERRE",
    "...ER",
    "....A"
  ];
  const flat = [
    "RRR....",
    "RPEEREA",
    "REE...."
  ];
  const clasp = [
    "YG",
    "YG",
    "YG",
    "YG",
    "OG"
  ];
  const raised = [
    "GG..",
    ".YG.",
    "..YG",
    "...G"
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
    const k = (frame + 14) % 54;
    const turn = Math.max(0, Math.min(1, (k - 6) / 11, (47 - k) / 8));
    const pull = Math.max(0, Math.min(1, (k - 13) / 11, (47 - k) / 8));
    paint(strap, 0, 3);
    paint(holes, 7 - Math.round(3 * pull), 6 + Math.round(pull));
    paint(wheel, 3, 5);
    for (let j = 0; j < 5; j++) {
      const a = 2 * Math.PI * j / 5 + pull * 2;
      dot(6 + Math.round(2 * Math.cos(a)), 8 + Math.round(2 * Math.sin(a)), "W");
    }
    if (turn < .3) paint(lever, 3, 4);
    else if (turn < .7) paint(tilt, 2, 5);
    else paint(flat, 0, 7);
    const closed = Math.max(0, Math.min(1, (k - 21) / 6, (46 - k) / 6));
    paint(closed > .5 ? clasp : raised, 10, 6);
    if (k > 25 && k < 31) {
      dot(10, 8, "W", 3);
      dot(11, 7, "W", 1, 3);
    }
    return canvas;
  };
})();
return winchbelt_8bit;
},
function(){
const spaghetti_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    o: "#ff6b22", T: "#ea9647", I: "#ffdf9e", J: "#aa5128",
    G: "#ffbf2f", R: "#f43c49", O: "#ca7026", U: "#4db349",
    E: "#bf1c39", W: "#fffefd", C: "#daeaff", L: "#adec55",
    N: "#237942", H: "#733828", A: "#acbfe0", S: "#8893b6"
  };
  const plate = [
    "......ooo.......",
    "....TTRROoo.....",
    "...UUoERTTTTo...",
    ".WUooUoJToRRJoW.",
    "WJULLUToULUEToJW",
    "WCoNoJooNoUoJoCW",
    ".CWORRToJNNHoWC.",
    "..ACWWWWWWWWCA..",
    "....ACCCCCCA...."
  ];
  const fork = [
    "....CS",
    "....CS",
    "...CS.",
    "..CS..",
    "AAAAA.",
    "S.A.S.",
    "S.A.S."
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
    const k = (frame + 33) % 60;
    const lift = Math.max(0, Math.min(1, (k - 13) / 14, (60 - k) / 12));
    const x = Math.round(2 * lift), y = 4 - Math.round(4 * lift);
    paint(plate, 0, 7);
    fork.forEach((row, j) => {
      const dx = Math.round((4 - j) * .16 * Math.sin(k * Math.PI / 5));
      paint([row], 6 + x + dx, y + j);
    });
    const turns = Math.min(5, Math.floor(k / 3));
    const slack = Math.max(0, Math.min(1, (k - 31) / 13));
    if (turns) {
      for (let j = y + 5; j <= 10; j++) {
        const u = Math.round(7 + x + (.65 + .65 * slack) * Math.sin(j * 1.1 + k * .47));
        dot(u, j, "J");
        dot(u + 1, j, "G");
      }
    }
    for (let i = 0; i < turns; i++) {
      const v = y + 7 - i + (i === 0 ? Math.round(2 * slack) : 0);
      const u = 6 + x + Math.round(.16 * i + .62 * Math.sin((i + k) * .52));
      dot(u, v, i % 2 ? "o" : "G", 4);
      dot(u + 1, v, i % 2 ? "T" : "I");
      dot(u + 3, v, i % 2 ? "J" : "o");
    }
    return canvas;
  };
})();
return spaghetti_8bit;
},
function(){
const dumptruck_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#2a56ae", c: "#258ee8", n: "#bcf4ff", d: "#64ceff",
    G: "#ffbf2f", W: "#fffefd", S: "#8893b6", a: "#202e63",
    D: "#453049", B: "#59587b", A: "#acbfe0", O: "#ca7026",
    Y: "#fff28a", C: "#daeaff"
  };
  const truck = [
    "............bbb..",
    "...........bcccb.",
    "...........bcndd.",
    "...........bcddd.",
    "...........cccccG",
    "...........bWWbbG",
    "...SSSSSSSSaaaabb",
    "...DDDDDDDDDDDDD.",
    "..DBAD.DABD.DBAD.",
    "..DBBD.DBBD.DBBD.",
    "...DD...DD...DD.."
  ];
  const bed = [
    "GGGGGGGGGG",
    "OGGGGGGGGO",
    ".OGOGOGOGO",
    "..GOGOGOG.",
    "..YOOOOOO."
  ];
  const first = [
    ".SS",
    "CSC",
    ".BB"
  ];
  const second = [
    ".AB",
    "ABB",
    ".DD"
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
    const k = (frame + 12) % 66;
    const lift = Math.max(0, Math.min(1, (k - 11) / 20, (60 - k) / 14));
    const angle = -.83 * lift;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    paint(truck, 0, 4);
    for (let i = 0; i < 2; i++) {
      const age = k - 19 - i * 9;
      const stone = i ? second : first;
      if (age < 0) {
        const x = 4 + Math.round((i * 4 - 1) * cos + 5 * sin);
        const y = 9 + Math.round((i * 4 - 1) * sin - 5 * cos);
        paint(stone, Math.max(0, x), y - 1);
      } else if (k < 57) {
        const fall = Math.min(1, age / 8);
        const x = Math.round((i ? 5 : 2) * (1 - fall) + 1 * i * fall);
        const y = 3 + Math.round(Math.min(i ? 6 : 9, age * age * .04));
        if (age < 17 && Math.floor(age / 4) % 2) paint([...stone].reverse(), x, y);
        else paint(stone, x, y);
      }
    }
    for (let y = 0; y <= 11; y++) {
      for (let x = 0; x <= 12; x++) {
        const u = 2 + Math.round((x - 4) * cos + (y - 9) * sin);
        const v = 3 + Math.round((y - 9) * cos - (x - 4) * sin);
        const color = bed[v]?.[u];
        if (color) dot(x, y, color);
      }
    }
    return canvas;
  };
})();
return dumptruck_8bit;
},
function(){
const plumblossom_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    m: "#981859", r: "#de4180", p: "#ff90b5", J: "#aa5128",
    H: "#733828", L: "#adec55", U: "#4db349", W: "#fffefd",
    N: "#237942", K: "#251728", V: "#154336", w: "#dec0a1",
    u: "#ffcedc", Y: "#fff28a", G: "#ffbf2f"
  };
  const branch = [
    ".rp............",
    ".JH............",
    "..H.J........rr",
    "...HH.......Hrr",
    "....HHHHJJHH...",
    "...HH....Jpr...",
    "..JH..H........",
    "..HHHHHJHHHH...",
    ".HJ............",
    "HJ............."
  ];
  const bird = [
    ".....LLL..",
    "....ULWLN.",
    "H..LUUWKWH",
    ".HNNUUUWp.",
    "..NLNNVw..",
    "...wwww...",
    "...H..H..."
  ];
  const bud = [
    ".pp.",
    "pupp",
    "pYrp",
    ".pp."
  ];
  const peach = [
    "..pr..",
    ".ppuup",
    "ruuGpr",
    ".prGpp",
    ".rr.rr"
  ];
  const plum = [
    ".pu.p.",
    "ppprpr",
    "ppGYpr",
    ".rprp.",
    ".r..r."
  ];
  const petal = [
    "up",
    ".r"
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
    const jump = Math.max(0, Math.min(1, (t - 6) / 12, (50 - t) / 11));
    const y = 2 - Math.round(2 * Math.sin(jump * Math.PI));
    paint(branch, 0, 5);
    paint(bird, 7 - Math.round(3 * jump), y);
    paint(bud, 1, 3);
    paint(peach, 0, 7);
    paint(plum, 4, 11);
    for (let i = 0; i < 2; i++) {
      const age = t - 17 - i * 6;
      if (age >= 0 && age < 24) {
        const x = 7 + Math.round(.18 * age + 1.4 * Math.sin(.37 * age)) - i * 3;
        const h = 8 + Math.round(.3 * age) - 2 * i;
        if (Math.sin(age * .26) > .35) paint(petal, x, h);
        else dot(x, h, "m");
      }
    }
    return canvas;
  };
})();
return plumblossom_8bit;
},
function(){
const tuningfork_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", W: "#fffefd", B: "#59587b", T: "#ea9647", d: "#64ceff",
    b: "#2a56ae", G: "#ffbf2f", a: "#202e63", R: "#f43c49",
    P: "#ff8980", E: "#bf1c39", n: "#bcf4ff"
  };
  const handle = [
    "...AW..",
    "...AA..",
    "...BA.A",
    "..bGAAA",
    ".abG.BB",
    ".ab....",
    "Gb.....",
    "a......"
  ];
  const mallet = [
    ".RR.",
    "RPRE",
    "REE."
  ];
  const wave = [
    "..d.",
    "...n",
    ".d.n",
    "d.d."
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
    const k = (frame + 8) % 48;
    const decay = Math.max(0, 1 - (k - 11) / 22);
    const shake = k < 11 ? 0 : Math.round(.7 * decay * Math.sin((k - 11) * Math.PI / 2));
    for (let i = 0; i < 8; i++) {
      const v = i > 3 ? shake : 0;
      const x = 3 + i - v, y = 8 - i - v;
      if (i === 4 && v) {
        dot(7, 4, "A");
        dot(11, 8, "A");
      }
      dot(x, y, "W");
      dot(x + 1, y, "A");
      dot(x + 4 + 2 * v, y + 4 + 2 * v, "W");
      dot(x + 4 + 2 * v, y + 5 + 2 * v, "A");
    }
    paint(handle, 0, 8);
    const tap = Math.max(0, Math.min(1, (k - 4) / 7, (19 - k) / 8));
    const y = 13 - Math.round(4 * tap);
    for (let i = 0; i <= 6; i++) {
      dot(15 - i, 9 + Math.round((y - 9) * i / 6), "T");
    }
    paint(mallet, 8, y - 1);
    if (k >= 11 && k < 31) paint(wave, 10 + Math.round((k - 11) / 10), 1);
    if (k === 11 || k === 12) {
      dot(8, 10, "W", 3);
      dot(9, 9, "W", 1, 3);
    }
    return canvas;
  };
})();
return tuningfork_8bit;
},
function(){
const timingbeat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", n: "#bcf4ff", u: "#ffcedc", b: "#2a56ae",
    a: "#202e63", Y: "#fff28a", G: "#ffbf2f", O: "#ca7026",
    r: "#de4180", p: "#ff90b5", c: "#258ee8", d: "#64ceff"
  };
  const lane = [
    "..bbbbbbbbbbbbb..",
    ".baaaaaaaaaaaaab.",
    "baaaaaaaaaaaaaaab",
    "baaaaaaaaaaaaaaab",
    "bbbbbbbbbbbbbbbbb",
    "baaaaaaaaaaaaaaab",
    "bbbbbbbbbbbbbbbbb",
    "baaaaaaaaaaaaaaab",
    "baaaaaaaaaaaaaaab",
    ".baaaaaaaaaaaaab.",
    "..bbbbbbbbbbbbb.."
  ];
  const ring = [
    "..YYY..",
    ".Y...G.",
    "G.....G",
    "G.....G",
    "G.....G",
    ".G...O.",
    "..OOO.."
  ];
  const pink = [
    "..rp.",
    "..r.r",
    "..r..",
    ".pr..",
    "prr..",
    ".r..."
  ];
  const blue = [
    "..cd.",
    "..c.c",
    "..c..",
    ".dc..",
    "dcc..",
    ".c..."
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
    const k = (frame + 15) % 48;
    paint(lane, 0, 3);
    paint(ring, 1, 5);
    for (let i = 0; i < 2; i++) {
      const age = (k + i * 24) % 48;
      if (age < 19) paint(i ? blue : pink, 12 - Math.round(9 * age / 18), 5);
      else if (age < 28) {
        const r = 1 + (age - 19) * .38;
        for (let j = 0; j < 24; j++) {
          const a = j * Math.PI / 12;
          dot(4 + Math.round(r * Math.sin(a)), 8 + Math.round(r * Math.cos(a)), i ? "n" : "u");
        }
        const s = Math.round((28 - age) * .32);
        dot(4 - s, 8, "W", s * 2 + 1);
        dot(4, 8 - s, "W", 1, s * 2 + 1);
      }
    }
    return canvas;
  };
})();
return timingbeat_8bit;
},
function(){
const bottlemail_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", b: "#2a56ae",
    O: "#ca7026", F: "#fff2ce", I: "#ffdf9e", R: "#f43c49",
    W: "#fffefd", J: "#aa5128", a: "#202e63"
  };
  const bottle = [
    "..........cc.",
    "........cddcc",
    ".....ccdddddc",
    "....cnddddddc",
    "...cnddddddc.",
    "..cndddddcc..",
    ".cddddddc....",
    ".cdddddc.....",
    ".bddddc......",
    "..bbbc......."
  ];
  const paper = [
    "......O.",
    ".....FFI",
    "....FFII",
    "...RFFI.",
    "..FRRI..",
    ".FIIR...",
    "OFII....",
    ".II....."
  ];
  const shine = [
    "....W.",
    "..WW..",
    ".W....",
    "W....W"
  ];
  const plug = [
    ".OI.",
    "OOIJ",
    ".JJO",
    "..J."
  ];
  const loose = [
    ".J.",
    "IOO",
    "IOJ",
    ".J."
  ];
  const neck = [
    "cn...",
    ".ddn.",
    "..dnc",
    "...cc"
  ];
  const surf = [
    "..WW...WWW...WW",
    ".WnnW.WnnnWWWnn",
    "ccccccnncccccc.",
    "..aaa....aaa..."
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
    const k = (t + 26) % 72;
    const a = k * Math.PI / 36;
    const rock = .1 * Math.sin(2 * a), y = Math.round(.7 * Math.cos(2 * a));
    const open = Math.max(0, Math.min(1, (k - 12) / 11, (62 - k) / 10));
    const slide = Math.round(3 * Math.max(0, Math.min(1, (k - 20) / 13, (54 - k) / 13)));
    function drift(rows, x, h) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const dy = Math.round(rock * (x + i - 7));
          dot(x + i, Math.max(0, h + y + j + dy), row[i]);
        }
      });
    }
    drift(bottle, 0, 4);
    drift(paper, 3 + slide, 5 - slide - (slide === 3 ? 1 : 0));
    drift(shine, 2, 7);
    drift(open > .5 ? loose : plug, 12 + Math.round(2 * open), 1 + Math.round(5 * open));
    drift(neck, 9, 3);
    surf.forEach((row, j) => paint([row], 1 + Math.round(.7 * Math.sin(2 * a + j)), 13 + j));
    return canvas;
  };
})();
return bottlemail_8bit;
}
]);
