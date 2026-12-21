window.pixelBatch("221-8bit",[
function(){
const ballerina_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", c: "#258ee8", t: "#ffdab3", W: "#fffefd",
    p: "#ff90b5", n: "#bcf4ff", r: "#de4180", d: "#64ceff",
    K: "#251728"
  };
  const bun = [
    "WW.HHHH...",
    "HWWHHHHHH.",
    "HHccHHHHH.",
    ".HHHHttttt",
    "..HHttKttK",
    "...Httttt."
  ];
  const dress = [
    "....WWWW....",
    "....nddn....",
    "....rppr....",
    "..nddWWddn..",
    ".ddnWWWWndd.",
    "nnnnnddnnnnn"
  ];
  const toe = [
    "tt",
    "tt",
    ".t",
    ".p",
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
    const stretch = (1 - Math.cos(frame % 48 * Math.PI / 24)) / 2;
    const up = Math.round(stretch);
    paint(toe, 8, 12);
    for (let j = 0; j <= 6; j++) {
      const angle = 0.6 - 0.82 * stretch;
      const x = 8 - up - Math.round(j * Math.cos(angle));
      const y = 11 - up + Math.round(j * Math.sin(angle));
      dot(x, y, j >= 5 ? "p" : "t", 1, 2);
    }
    for (const side of [-1, 1]) {
      for (let j = 0; j <= 18; j++) {
        const u = j / 18, v = 1 - u;
        const reach = 2 * v * v + 2 * u * v * (7 + 2 * stretch) + u * u * (7 - 6 * stretch);
        const h = 8 * v * v + 2 * u * v * (9 - 5 * stretch) + u * u * (6 - 5 * stretch);
        dot(8 + side * Math.round(reach), Math.round(h) - up, "t");
      }
    }
    paint(dress, 3, 7 - up);
    paint(bun, 3 + up, 2);
    return canvas;
  };
})();
return ballerina_8bit;
},
function(){
const lavaimp_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", O: "#ca7026",
    R: "#f43c49", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    M: "#7e1933", E: "#bf1c39", W: "#fffefd"
  };
  const imp = [
    "O..........O",
    "OO..DDDD..OO",
    ".OOBBRDDBOO.",
    ".DBBBRRBDDD.",
    "DBBBKBRBBBKD",
    "DBDKGGKKKYYK",
    ".DDDDKRRKKD.",
    "..DDFKKKKFK.",
    "..BDDDDDDD..",
    ".DDBBRRBDD..",
    "DBBBRRDDBBD.",
    ".DDRBDDDRDD.",
    "..BDDDRBDD..",
    ".DDRB..DRDD.",
    ".DDBD..DBBD.",
    "KKKKK..KKKKK"
  ];
  const fist = [
    ".RRRR.",
    "RGRRRE",
    "RRRREE",
    ".MEEEM",
    "..MMM."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const hit = [0,1,4,9,10,10,9,8,6,4,2][t - 8] || 0;
    const dx = Math.round(0.27 * hit);
    imp.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const glow = row[i] === "R" && hit >= 8;
        dot(1 + i, j, glow ? "Y" : row[i]);
      }
    });
    fist.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(i + dx, j + 8, row[i]);
        dot(15 - i - dx, j + 8, row[i]);
      }
    });
    if (t >= 11 && t < 17) {
      const k = t - 11;
      for (let side = -1; side <= 1; side++) {
        dot(8 + side * Math.round(k * 0.7), 9 - k + Math.abs(side), "Y");
      }
      const r = k < 3 ? 1 : 0;
      dot(8 - r, 9, "W", 1 + 2 * r);
      dot(8, 9 - r, "W", 1, 1 + 2 * r);
    }
    return canvas;
  };
})();
return lavaimp_8bit;
},
function(){
const toucan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", K: "#251728", X: "#3bd7bf", W: "#fffefd",
    R: "#f43c49", Y: "#fff28a", G: "#ffbf2f", O: "#ca7026",
    H: "#733828", P: "#ff8980"
  };
  const bird = [
    "....KKK.......",
    "...DDXKW......",
    "..DKXKXWW.....",
    "..DKKXWWW.....",
    "..KKKWWWW.....",
    "..KDDKWWW.....",
    ".KDDDKWWW.....",
    ".KDDKKWWW.....",
    "KKKKKKWW......",
    "KKK.O..O......",
    "KKHHOOHOOHHHHH",
    ".HHHHHHHHH...."
  ];
  const upper = [
    "RYYYYGG.",
    "RGGGGGGK",
    ".GGG..KK"
  ];
  const lower = [
    "OOOOOO",
    ".OO..."
  ];
  const fruit = [
    "PR",
    "RR"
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
    const age = (frame % 48 + 10) % 48;
    const open = Math.min(1, Math.max(0, Math.min(age - 2, 26 - age) / 5));
    const height = Math.max(0, Math.round((age - 7) * (23 - age) / 11));
    paint(bird, 0, 4);
    lower.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(8 + i, 7 + j + Math.round(open * i / 5), row[i]);
    });
    upper.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(8 + i, 5 + j - Math.round(open * i * 0.42), row[i]);
    });
    if (age > 4 && age < 25) paint(fruit, 12, 6 - height);
    return canvas;
  };
})();
return toucan_8bit;
},
function(){
const kitearmor_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", W: "#fffefd", C: "#daeaff", A: "#acbfe0",
    b: "#2a56ae", d: "#64ceff"
  };
  const harness = [
    "..HH..G..HH..",
    ".HTH.GYG.HJH.",
    ".T...GTG...J.",
    "HT...GTG...JH",
    "HT...GTG...JH",
    "HT...GTG...JH",
    ".HT..GTG..JH.",
    ".HTTTGYGJJJH.",
    "...HHHHHHH..."
  ];
  const badge = [
    ".GGG.",
    "GGddG",
    "GdWbG",
    "GdbbG",
    ".GGG.",
    "..G.."
  ];
  const blade = [
    "WW....",
    ".WWW..",
    ".CWWW.",
    "..ACWW",
    "....AG"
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
    const fold = (1 - Math.cos(t * Math.PI / 24)) / 2;
    paint(harness, 2, 4);
    for (let i = 2; i >= 0; i--) {
      const close = Math.min(1, Math.max(0, fold * 1.6 - 0.28 * i));
      const angle = i * 0.49 + close * (1.53 - i * 0.36);
      const c = Math.cos(angle), s = Math.sin(angle);
      for (let y = -5; y <= 7; y++) {
        for (let x = -6; x <= 4; x++) {
          const u = 5 + Math.round(c * x - s * y);
          const v = 4 + Math.round(s * x + c * y);
          const ink = blade[v]?.[u];
          if (!ink || ink === ".") continue;
          dot(6 + x, 7 + y, ink);
          dot(10 - x, 7 + y, ink);
        }
      }
    }
    paint(badge, 6, 5);
    if (t < 5) {
      const r = Math.abs(2 - t) < 2 ? 1 : 0;
      dot(7 - r, 6, "W", 2 * r + 1);
      dot(7, 6 - r, "W", 1, 2 * r + 1);
    }
    return canvas;
  };
})();
return kitearmor_8bit;
},
function(){
const softserve_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", w: "#dec0a1", F: "#fff2ce", J: "#aa5128",
    I: "#ffdf9e", T: "#ea9647"
  };
  const cone = [
    "TITJTITJTI",
    ".TJTITJTI.",
    ".JTITIJTT.",
    "..JTITJT..",
    "..TJIJT...",
    "...TJIT...",
    "....TT....",
    "....JJ...."
  ];
  const cream = [
    ".....W......",
    ".....WW.....",
    "...WWWWW....",
    "..WWWFFWW...",
    "..FFWWWWWW..",
    ".WWWWWWWFF..",
    ".WWFFwwwWW..",
    "WWWWWWWWWWWW",
    ".FFFFFFFFww."
  ];
  const drop = [
    "WW",
    "W."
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
    const sway = Math.sin(t * Math.PI / 12);
    paint(cone, 3, 8);
    cream.forEach((row, j) => {
      const shift = Math.round(sway * (9 - j) ** 2 / 50);
      for (let i = 0; i < row.length; i++) dot(2 + i + shift, j, row[i]);
    });
    if (t < 33) {
      const fall = Math.round(Math.max(0, t - 20) ** 2 / 29);
      const rise = Math.max(0, 2 - Math.floor(t / 5));
      paint(drop, 12, 8 + fall - rise);
    }
    return canvas;
  };
})();
return softserve_8bit;
},
function(){
const fireplace_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", J: "#aa5128", H: "#733828", M: "#7e1933",
    K: "#251728", W: "#fffefd", G: "#ffbf2f", o: "#ff6b22",
    Y: "#fff28a"
  };
  const mantel = [
    ".JJJJJJJJJJJJJJ.",
    "JJJJJJJJJJJJJJJJ",
    "HHHHHHHHHHHHHHHH",
    ".RRHRRRRHRRRRHR.",
    ".HHHHHRRRRRHRRR.",
    ".HHHHHKKKKRRRRH.",
    ".HHHHKKKKKKHRRR.",
    ".RHRKKKKKKKKRHR.",
    ".RRRKKKKKKKKRRR.",
    ".HRRKMMMMMMKRRH.",
    ".RRRKMMMMMMKRRR.",
    ".RHRKMMMMMMKRHR.",
    ".RRRJKKKKKKJRRR.",
    ".HHHKKKHHKKKHHH.",
    "HHHHHHHHHHHHHHHH"
  ];
  const sock = [
    "..WWW",
    "..WWW",
    "..RRM",
    "..RRM",
    "WRRRM",
    "WWMMM"
  ];
  const flame = [
    "...o..",
    "..oo..",
    ".oGoo.",
    "ooGGo.",
    "oGYGoo",
    ".oGGo."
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
    paint(mantel, 0, 1);
    flame.forEach((row, j) => {
      const shift = Math.round((5 - j) / 4 * Math.sin(t * Math.PI / 3 - j / 2));
      const rise = Math.round((5 - j) / 5 * Math.sin(t * Math.PI / 6));
      for (let i = 0; i < row.length; i++) dot(5 + i + shift, 7 + j - rise, row[i]);
    });
    sock.forEach((row, j) => {
      const swing = Math.round(j / 6 * Math.sin(t * Math.PI / 18));
      for (let i = 0; i < row.length; i++) dot(1 + i + swing, 3 + j, row[i]);
    });
    if (t % 12 < 7) dot(9 - Math.floor(t % 12 / 4), 10 - Math.floor(t % 12 / 2), "Y");
    return canvas;
  };
})();
return fireplace_8bit;
},
function(){
const cattail_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#f43c49", M: "#7e1933", W: "#fffefd",
    n: "#bcf4ff", X: "#3bd7bf", J: "#aa5128", T: "#ea9647",
    H: "#733828", N: "#237942", U: "#4db349", L: "#adec55"
  };
  const reed = [
    "......H........",
    ".....JTJ.......",
    ".....JTJ.......",
    "U....JTJ...J...",
    ".U...JTJ..JTJ..",
    ".UL...N.U.JTJ..",
    "..UL..N.U.JTJ.N",
    "...UN.NUN..N.NU",
    "....UUNU..UNNU.",
    ".....NNN..NNN..",
    "......NNNNNU..."
  ];
  const fly = [
    "........RRW",
    "RMRMRRRRRRK",
    ".....M....."
  ];
  const wings = [
    "nnn...nn",
    ".Xnn.nn.",
    "...XXX..",
    ".Xnn.nn.",
    "nnn...nn"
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
    const flight = Math.max(0, Math.sin((t - 5) * Math.PI / 32));
    const x = 2 - Math.round(2 * flight);
    const y = 4 - Math.round(2 * flight);
    const flap = flight > 0 ? 0.7 + 0.3 * Math.cos(t * Math.PI / 2) : 0.8;
    paint(reed, 0, 5);
    const half = Math.round(2 * flap);
    for (let j = -half; j <= half; j++) {
      const row = wings[2 + Math.round(j * 2 / half)];
      for (let i = 0; i < row.length; i++) dot(2 + x + i, y + j, row[i]);
    }
    paint(fly, x, y - 1);
    return canvas;
  };
})();
return cattail_8bit;
},
function(){
const windupbot_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", R: "#f43c49", G: "#ffbf2f", Y: "#fff28a"
  };
  const key = [
    ".GG...",
    "G..G..",
    "G..G..",
    ".GGGGG",
    "G..G..",
    "G..G..",
    ".GG..."
  ];
  const bot = [
    ".....R.....",
    ".....D.....",
    ".SSSSSSSSS.",
    "SAAAAAAAASS",
    "BSDDDDDDDDB",
    "BSDGGDDYYDB",
    ".SSSSSSSSS.",
    "..BCCCCCB..",
    ".SSSSSSSB..",
    ".BBDGGGBB..",
    "..BBBSBB...",
    "..DDDDDD..."
  ];
  const boot = [
    ".B.",
    ".S.",
    ".AA",
    "BBB"
  ];
  const arm = [
    "AA",
    "SB",
    "SB",
    "DD"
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
    const t = frame % 32;
    const beat = Math.sin(t * Math.PI / 8);
    const y = 1 - Math.round(Math.abs(beat));
    const height = 1 + Math.round(2 * Math.abs(Math.cos(t * Math.PI / 16)));
    for (let j = -height; j <= height; j++) {
      const row = key[3 + Math.round(j * 3 / height)];
      for (let i = 0; i < row.length; i++) dot(i, 8 + j + y, row[i]);
    }
    for (const side of [1,-1]) {
      const x = side === 1 ? 9 : 6;
      const dy = beat * side > 0.4 ? -1 : 0;
      paint(boot, x + Math.round(beat * side), 12 + dy);
    }
    function swing(base, tilt) {
      arm.forEach((row, j) => {
        const x = base + Math.round(j * tilt);
        dot(x, 8 + j + y, row[0]);
        dot(x + 1, 8 + j + y, row[1]);
      });
    }
    swing(11, 0.45 - beat * 0.55);
    paint(bot, 3, y);
    swing(5, beat * 0.85);
    return canvas;
  };
})();
return windupbot_8bit;
},
function(){
const combo_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", E: "#bf1c39", P: "#ff8980", M: "#7e1933",
    A: "#acbfe0", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a"
  };
  const fist = [
    ".....RRRR..",
    "....RPPPRRR",
    "RRAERRRRRRE",
    "RRAERRRRRRE",
    "RRAERRRRREE",
    "RRAEEMMMMM.",
    "RRAERRRRR..",
    "....MMMM..."
  ];
  const speed = [
    "..GGGGGG",
    "........",
    "YYYYYY..",
    "........",
    ".GGGGGG."
  ];
  const burst = [
    "...W",
    "..WG",
    ".GW.",
    "WW..",
    ".GW.",
    "..WG",
    "...W"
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
    const k = (frame % 36 + 13) % 36;
    const thrust = [0,1,4,8,8,6,4,2,0,0,2,5,9,10,10,8,5,2][k] || 0;
    if (thrust >= 4) paint(speed, 0, 6);
    paint(fist, 1 + Math.round(thrust / 3), 4);
    if (k >= 13 && k < 16) paint(burst, 12, 4);
    return canvas;
  };
})();
return combo_8bit;
},
function(){
const password_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", W: "#fffefd", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff"
  };
  const field = [
    ".ccccccccccccccc.",
    "cWWWWWWWWWcWWWWWc",
    "cWWWWWWWWWcWWWWWc",
    "cWWWWWWWWWcWWWWWc",
    "cWWWWWWWWWcWWWWWc",
    "cWWWWWWWWWcWWWWWc",
    "cWWWWWWWWWcWWWWWc",
    "cWWWWWWWWWcWWWWWc",
    ".bbbbbbbbbbbbbbb."
  ];
  const star = [
    ".b.",
    "bdb",
    ".b."
  ];
  const eye = [
    ".DDD.",
    "WcdbW",
    "DcabD",
    "WcbbW",
    ".DDD."
  ];
  const lash = [
    "D...D",
    ".DDD.",
    ".D.D."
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
    const age = (frame % 54 + 24) % 54;
    paint(field, 0, 4);
    const open = Math.max(0, Math.min(7, Math.min(age - 4, 41 - age) * 2));
    if (open) {
      const h = Math.ceil(open / 4);
      for (let j = -h; j <= h; j++) {
        const row = eye[2 + Math.round(j * 2 / h)];
        for (let i = 0; i < row.length; i++) dot(11 + i, 8 + j, row[i]);
      }
    } else paint(lash, 11, 7);
    for (let i = 0; i < 3; i++) {
      const x = 2 + i * 3;
      if (age > 7 + i * 5 && age < 41 - i * 3) paint(star, x - 1, 7);
      else dot(x, 8, "D");
    }
    return canvas;
  };
})();
return password_8bit;
}
]);
