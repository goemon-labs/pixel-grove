window.pixelBatch("111-8bit",[
function(){
const astronaut_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", A: "#acbfe0", G: "#ffbf2f", Y: "#fff28a",
    B: "#59587b", R: "#f43c49", c: "#258ee8", a: "#202e63"
  };
  const suit = [
    "AAA.WWWWWWW..",
    "RRAWWBRBBWWWW",
    "AAWAWcacWAW..",
    "AARWWBBWWAA..",
    "AWWWRRRRRRW..",
    ".AAWWWAWWW...",
    "...WWW.WWW...",
    "..BBAA..AABB."
  ];
  const helmet = [
    "....WWWWW...",
    "..WWWWWWWWW.",
    ".WWWGGGGGGGW",
    ".WWGGWYYGGGG",
    ".WWGGYYGGGGG",
    ".WWGGGGGGGGG",
    "..WWGGGGGGW.",
    "...AWWWWWA.."
  ];
  const hand = [
    ".WW",
    "WWW",
    "WWW",
    "RRR",
    "WW."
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
    const y = 1 + Math.round(Math.sin(t * Math.PI / 24));
    const wave = Math.sin(t * Math.PI / 6) * Math.max(0, Math.sin(t * Math.PI / 24));
    paint(suit, 0, 6 + y);
    paint(helmet, 1, y);
    hand.forEach((row, j) => {
      const x = 12 + Math.round((4 - j) * (0.15 + wave / 3));
      for (let i = 0; i < row.length; i++) dot(x + i, 4 + y + j, row[i]);
    });
    return canvas;
  };
})();
return astronaut_8bit;
},
function(){
const cyclone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#59587b", A: "#acbfe0", S: "#8893b6", C: "#daeaff",
    Y: "#fff28a", V: "#154336", L: "#adec55"
  };
  const funnel = [
    "...AAAAAAA...",
    ".AABBBBBBAAA.",
    "AAAAAAAAAAAAA",
    "BBSAAAAAAASB.",
    ".BBBBBBBBBBB.",
    ".BBBYYBBBYYB.",
    "..BBBBBBBBBB.",
    "..SCCCCCCCA..",
    "...AAAAAAB...",
    "....BBBAAA...",
    ".....AAAB....",
    "......BB.....",
    ".....AA......",
    ".....B......."
  ];
  const leaf = [
    ".LL",
    "LV."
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
    const phase = frame % 36 * Math.PI / 18;
    const bob = Math.round(Math.sin(phase));
    const x = 7 + Math.round(6.5 * Math.cos(phase) - 0.5);
    const y = 6 - Math.round(4 * Math.sin(2 * phase));
    if (Math.sin(phase) < 0) paint(leaf, x, y);
    funnel.forEach((row, j) => {
      const bend = Math.round(Math.max(0, j - 4) / 4 * Math.sin(2 * phase - j / 2));
      for (let i = 0; i < row.length; i++) dot(1 + i + bend, 1 + j + bob, row[i]);
    });
    if (Math.sin(phase) >= 0) paint(leaf, x, y);
    return canvas;
  };
})();
return cyclone_8bit;
},
function(){
const squirrel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", O: "#ca7026", H: "#733828", T: "#ea9647",
    K: "#251728", F: "#fff2ce", I: "#ffdf9e"
  };
  const tail = [
    "..JJJJ..",
    ".JJTTJJ.",
    "JJTTTTJJ",
    "JTTHHHTJ",
    "JTHJJJTH",
    "JTJJTTHH",
    "JTJHHHH.",
    "JTJJ....",
    "JTTJJ...",
    ".JTTJJ..",
    "..JJTJJ.",
    "...JJJJ."
  ];
  const body = [
    "..J....J..",
    ".JOJ..JOJ.",
    ".OOOOOOOO.",
    "OOOOOKOOKO",
    "OOIOOKOOKO",
    ".OFFFFFKFF",
    "..OFFFFFF.",
    "..OOOFFF..",
    ".OOOIFFF..",
    "OOOOFFFF..",
    "OOOOFFFF..",
    ".TTOOIII..",
    ".HHH..HHH."
  ];
  const nut = [
    "...HH..",
    ".JOOTOJ",
    "JJTHTJJ",
    ".JOOOJ.",
    "..HHH.."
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
    const phase = t * Math.PI / 24;
    tail.forEach((row, j) => {
      const sway = Math.round((10 - j) / 10 * Math.sin(phase - (j + 1) / 4));
      for (let i = 0; i < row.length; i++) dot(1 + i + sway, 2 + j, row[i]);
    });
    paint(body, 6, 1);
    const nibble = [0,1,2,4,3,2,4,3,2,4,2,1][t % 24] || 0;
    paint(nut, 9, 8 - Math.round(nibble / 3));
    return canvas;
  };
})();
return squirrel_8bit;
},
function(){
const backpack_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", T: "#ea9647", G: "#ffbf2f",
    U: "#4db349", N: "#237942", Q: "#0b5263", X: "#3bd7bf"
  };
  const bag = [
    ".....HHH.....",
    ".TTTJTTTJTTT.",
    "TTTTJTTTJTTJT",
    "TTTTJTTTJTTJT",
    ".HHHJHHHJHHH.",
    ".NUUJUUUJUNN.",
    ".NUUJUUUJUNN.",
    ".NUUGUUUGUNN.",
    "JJJUUUUUUUJJJ",
    "HHHNNNNNNNHHH",
    "JJJUUHGHUUJJJ",
    "JJJUUUUUUUJJJ",
    ".NNNNNNNNNNN.",
    "..HH......H.."
  ];
  const bottle = [
    ".H.",
    ".G.",
    "XXX",
    "XQX",
    "XXX",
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
    const step = frame % 32 * Math.PI / 16;
    const x = 1 + Math.round(Math.sin(step));
    const y = 1 + Math.round(Math.cos(2 * step));
    paint(bag, x, y);
    bottle.forEach((row, j) => {
      const swing = Math.round(-j / 4 * Math.sin(step - 0.5));
      for (let i = 0; i < row.length; i++) dot(x + 11 + i + swing, y + 7 + j, row[i]);
    });
    return canvas;
  };
})();
return backpack_8bit;
},
function(){
const pudding_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", O: "#ca7026", H: "#733828", G: "#ffbf2f",
    Y: "#fff28a", S: "#8893b6", C: "#daeaff"
  };
  const plate = [
    "..WWOOOOOOOOWW..",
    "WWHOOOOOOOOOOHWW",
    "CCWWWWWWWWWWWWCC",
    ".SSSCCCCCCCCSSS.",
    "...SSSSSSSSSS..."
  ];
  const cup = [
    "......W.....",
    "....WWW.....",
    "...WWWWWW...",
    "..HHHHHHHH..",
    ".HHHHHHHHHH.",
    ".YYHYYYYHYY.",
    ".YYHYYYYYYY.",
    ".YYYYYYYYYY.",
    "YYYYYYYYYYYY",
    "GGGGGGGGGGGG",
    ".GGGGGGGGGG."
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
    const t = frame % 40;
    const ripple = t < 24 ? Math.sin(t * Math.PI / 4) * (24 - t) / 24 : 0;
    paint(plate, 0, 10);
    cup.forEach((row, j) => {
      const offset = Math.round(ripple * (10 - j) / 5);
      for (let i = 0; i < row.length; i++) dot(2 + i + offset, 1 + j, row[i]);
    });
    return canvas;
  };
})();
return pudding_8bit;
},
function(){
const airplane_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", W: "#fffefd", M: "#7e1933", G: "#ffbf2f",
    d: "#64ceff", B: "#59587b", K: "#251728", A: "#acbfe0",
    S: "#8893b6"
  };
  const plane = [
    "...RRWWRRRRRR..",
    "....MMMMMMMM...",
    "RR..B...d.B....",
    "RWR.B..dddB.GG.",
    "RRRRRRRRRRRRGGG",
    "RRRRRRRRRRRRGGG",
    "..MMMMRRRRRRGG.",
    "..RRRWWRRRRR...",
    "....MBMMBM.....",
    ".....SSSS......",
    ".....KK.KK....."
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
    const y = 2 + Math.round(Math.sin(t * Math.PI / 18));
    paint(plane, 0, y);
    const half = [5,3,1,0,2,4][t % 6];
    for (let j = -half; j <= half; j++) {
      dot(15, y + 5 + j, Math.abs(j) === half ? "G" : "B");
    }
    dot(14, y + 5, "A", 2);
    return canvas;
  };
})();
return airplane_8bit;
},
function(){
const volcano_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", M: "#7e1933", B: "#59587b", R: "#f43c49",
    o: "#ff6b22", Y: "#fff28a", G: "#ffbf2f"
  };
  const hill = [
    ".....RooooR.....",
    "....RRRRRRRR....",
    "....BBMMMMDD....",
    "...BBDDDDMMDD...",
    "...BDDMDDDDMD...",
    "..BBDDDDBBDMDD..",
    ".BBDDDBBBDDMDDD.",
    "BBDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDD",
    "..DDD...DDDD..D."
  ];
  const stream = [
    "..oRoRRoo...",
    ".oRRRo..o...",
    ".o..Ro..Ro..",
    "o...RR...o..",
    "o....Ro...o.",
    "......o...Ro",
    "......o....o"
  ];
  const plume = [
    ".....o...",
    ".R..oR..R",
    ".o..Go.o.",
    "..oRGoGo.",
    "...oGYo..",
    "...oGYo.."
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
    const age = (frame + 10) % 48;
    if (age < 22) paint(plume, 3, 1 + Math.round(Math.abs(11 - age) * 0.45));
    paint(hill, 0, 6);
    const length = Math.min(7, Math.floor((age + 1) / 3), Math.floor((48 - age) * 0.55));
    paint(stream.slice(0, length), 3, 7);
    if (age < 25) {
      for (const vx of [-4,-2,1,3]) {
        const x = 7 + Math.round(vx * age / 15);
        const y = 6 + Math.round(age * (age - 22) / 27 + vx / 3);
        dot(x, y, "Y");
      }
    }
    return canvas;
  };
})();
return volcano_8bit;
},
function(){
const poison_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", J: "#aa5128", C: "#daeaff", n: "#bcf4ff",
    g: "#7241b1", h: "#9c6cfa", W: "#fffefd", i: "#cbb7ff",
    K: "#251728"
  };
  const flask = [
    "....JTTTJ....",
    "....JTTTJ....",
    "...CCCCCCC...",
    "....CnnnC....",
    "....CnnnC....",
    "..CCnnnnnCC..",
    ".CnnnnnnnnnC.",
    "CnnnnnnnnnnnC",
    "CgggggggggggC",
    "CgggggggggggC",
    "CgggggggggggC",
    "CgggggggggggC",
    ".CgggggggggC.",
    ".CgggggggggC.",
    "..CCgggggCC..",
    "....CCCCC...."
  ];
  const skull = [
    ".WWWWW.",
    "WWWWWWW",
    "WKKWKKW",
    "WKKWKKW",
    ".WWKWW.",
    "..WWW..",
    "..W.W.."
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
    paint(flask, 1, 0);
    for (let i = 0; i < 11; i++) {
      const height = 8 + Math.round(0.7 * Math.sin((t + i * 3) * Math.PI / 9));
      dot(2 + i, 7, "n", 1, 2);
      dot(2 + i, height, "h", 1, 10 - height);
    }
    for (const [x, delay] of [[3,0],[12,8],[11,14]]) {
      const age = (t + delay) % 18;
      if (age < 15) dot(x, 12 - Math.floor(age / 3), "i");
      else if (age < 17) dot(x, 7, "W", 1, 2);
    }
    paint(skull, 4, 8);
    dot(2, 8, "W", 1, 2);
    return canvas;
  };
})();
return poison_8bit;
},
function(){
const basketball_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    o: "#ff6b22", j: "#482333", T: "#ea9647"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const age = t % 16;
    const squash = age === 0 ? 1 : age === 1 || age === 15 ? 0.5 : 0;
    const top = 4 - Math.round(age * (16 - age) / 16);
    const radiusX = 6.4 + squash;
    const radiusY = 6.4 - squash;
    const c = Math.cos(t * Math.PI / 16);
    const s = Math.sin(t * Math.PI / 16);
    for (let y = -6; y <= 6; y++) {
      for (let x = -7; x <= 7; x++) {
        const u = x / radiusX, v = y / radiusY;
        if (u * u + v * v > 1) continue;
        const a = Math.abs(u * c + v * s);
        const b = Math.abs(v * c - u * s);
        const seam = Math.min(a, b, Math.abs(a - 0.43 - b * b * 0.9)) < 0.08;
        dot(8 + x, top + 6 + Math.round(squash) + y, seam ? "j" : u + v < -1 ? "T" : "o");
      }
    }
    return canvas;
  };
})();
return basketball_8bit;
},
function(){
const battery_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", a: "#202e63", G: "#ffbf2f", L: "#adec55",
    W: "#fffefd"
  };
  const shell = [
    ".AAAAAAAAAAAAA..",
    "AaaaaaaaaaaaaaA.",
    "AaaaaaaaaaaaaaA.",
    "AaaaaaaaaaaaaaAA",
    "AaaaaaaaaaaaaaAA",
    "AaaaaaaaaaaaaaAA",
    "AaaaaaaaaaaaaaA.",
    "AaaaaaaaaaaaaaA.",
    ".AAAAAAAAAAAAA.."
  ];
  const bolt = [
    ".....G.",
    "....GG.",
    "...GGG.",
    "..GGG..",
    ".GGGGGG",
    "GGGGGG.",
    "...GG..",
    "...G...",
    "..G...."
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
    const charge = (frame + 24) % 48;
    const count = Math.min(5, 1 + Math.floor(charge / 7));
    paint(shell, 0, 4);
    for (let i = 0; i < count; i++) dot([1,4,7,10,13][i], 6, "L", i === 4 ? 1 : 2, 5);
    paint(bolt, 4, charge >= 29 && charge < 34 ? 3 : 4);
    if (charge >= 28 && charge <= 34) {
      const r = Math.abs(31 - charge) <= 1 ? 1 : 0;
      dot(9, 4 - r, "W", 1, 2 * r + 1);
      dot(9 - r, 4, "W", 2 * r + 1);
    }
    return canvas;
  };
})();
return battery_8bit;
}
]);
