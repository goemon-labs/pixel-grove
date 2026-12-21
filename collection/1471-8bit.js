window.pixelBatch("1471-8bit",[
function(){
const mallard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#da6327", J: "#993c1d", G: "#ffbf2f", C: "#daefff",
    D: "#35314b", A: "#abc2df", B: "#515778", W: "#fffef9",
    b: "#2a56ae", S: "#778bb2", U: "#109865", N: "#007449",
    L: "#50cf76", K: "#281725", V: "#0d3b2a"
  };
  const legs = [
    ".O...J..",
    ".O...J..",
    ".O...OGG",
    ".OGG....",
    "OOOO...."
  ];
  const tail = [
    ".CC...",
    "D..D..",
    "DDA...",
    ".DDBBB",
    "..DDDD"
  ];
  const wing = [
    "......WWW...",
    "...AAAJWWWJ.",
    ".AACCAAJJJJJ",
    "WWWWAAAAAJJJ",
    "DbbbbCCSAJJJ",
    ".AAACCCCCJJ.",
    "..ACCCCCCC..",
    "....AAAA...."
  ];
  const head = [
    "..UUU.....",
    ".UNLUN....",
    "UNUUKN....",
    "NUUUNGGGGG",
    "NNNNNGGGG.",
    ".VNNN.....",
    "..VV......"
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const nod = pulse(t, 8, 21, 25, 35);
    paint(legs, 5, 12);
    const wag = Math.sin(t * Math.PI / 10);
    bend(tail, 1, 5 + Math.round(.8 * wag), j => (j - 4) * wag * .19);
    paint(wing, 2, 6);
    dot(4, 7, "A");
    const x = 6 + Math.round(.77 * nod), y = 1 + Math.round(1.22 * nod);
    paint(head, x, y);
    dot(x + 2, y + 6, "W", 3);
    if (t >= 21 && t <= 23) {
      dot(x + 4, y + 2, "U");
      dot(x + 3, y + 3, "K", 2);
    }
    return canvas;
  };
})();
return mallard_8bit;
},
function(){
const pheasant_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#b9b6cc", S: "#90849c", O: "#c86e37", H: "#733b29",
    D: "#433244", B: "#605365", T: "#f29c4f", V: "#113c2e",
    N: "#066346", R: "#f43c49", K: "#291929", G: "#ffbf2f",
    I: "#fdd590", U: "#119450", J: "#9f5127"
  };
  const feet = [
    ".A..A..",
    ".A..A..",
    ".A..ASS",
    ".ASS..."
  ];
  const tail = [
    "OH........",
    ".DOOBB....",
    "..DHBOOTT.",
    "....DDHBBT",
    "......DDHH"
  ];
  const head = [
    "..V.....",
    "..VVNN..",
    "..VRRRR.",
    "..RRKRGI",
    "..RRRRII",
    ".NUUU...",
    ".NUN....",
    "NNNN....",
    "VVNN...."
  ];
  const wing = [
    "...JJJ....",
    "..JOTTJNN.",
    ".JTJOIJBNU",
    "HTJIOOJBBU",
    ".HHHJAAUNN",
    "..VNNNNNN.",
    "....VVVV.."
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
    const t = frame % 68;
    const up = pulse(t, 8, 18, 26, 41);
    const lag = pulse(t, 14, 24, 31, 46) - .55 * pulse(t, 43, 51, 53, 63);
    paint(feet, 8, 12);
    const pose = Math.round(3 * lag);
    tail.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(i, 6 + j + Math.round(pose * (8 - i) * .096), row[i]);
      }
    });
    paint(head, 9, 2 - Math.round(up * 1.55));
    paint(wing, 5, 7);
    return canvas;
  };
})();
return pheasant_8bit;
},
function(){
const longtailedtit_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453043", W: "#fffefa", K: "#291a2b", T: "#ca9064",
    I: "#ffd49b", C: "#ebeefa", B: "#675a70"
  };
  const feet = [
    ".D...D.",
    ".D...D.",
    "DDD.DDD"
  ];
  const bird = [
    ".....WWWWW...",
    "...WWWWWWWW..",
    "..WWWWWWWWWW.",
    ".WWWWWWWWWWWW",
    ".WWWWWWWWWWWW",
    ".WWWWWWWWWWWW",
    ".WKTITWWWWWWW",
    ".KTTTKWWWWWWC",
    "KKCCBKWWWWWWC",
    "DKBBKWWWWWWC.",
    "..DCCCCCCCC..",
    "....CCCCC...."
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

  function stretch(rows, px, py, sx, sy, x, y) {
    const width = Math.max(1, Math.round(rows[0].length * sx));
    const height = Math.max(1, Math.round(rows.length * sy));
    const left = x - Math.round(px * sx), top = y - Math.round(py * sy);
    for (let j = 0; j < height; j++) {
      const row = rows[Math.floor((j + .5) * rows.length / height)];
      for (let i = 0; i < width; i++) {
        dot(left + i, top + j, row[Math.floor((i + .5) * row.length / width)]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const fluff = pulse(t, 5, 18, 24, 38);
    const up = pulse(t, 12, 22, 29, 40);
    paint(feet, 8, 13);
    const lift = Math.round(5 * up);
    line(0, 6 - lift, 5, 11, "D", 2);
    line(1, 6 - lift, 5, 10, "K");
    stretch(bird, 8, 11, 1 + .065 * fluff, 1 + .05 * fluff, 11, 13);
    const dy = -Math.round(fluff);
    dot(12, 8 + dy, "K", 2);
    const shut = t >= 19 && t < 22;
    for (const x of [10, 14]) dot(x - (shut ? 1 : 0), 6 + dy, "K", shut ? 2 : 1);
    return canvas;
  };
})();
return longtailedtit_8bit;
},
function(){
const pillbug_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#a6b4d0", C: "#daefff", S: "#777999", D: "#35314b",
    B: "#474563", K: "#21172c", W: "#fffef9"
  };
  const curl0 = [
    ".....AACAAS...DDD",
    "...AASASBSASA.D..",
    "..ASBSBSBSBSSA..D",
    ".ASBSBSBSBBSBSDD.",
    "ASBSBSBSBSBSBKWD.",
    "BBDBDBDBDBDBBBB..",
    "..D.D.D.D.D......"
  ];
  const curl1 = [
    ".....AACAA.......",
    "...ACSAASASA...DD",
    "..ASASBSBSBSA.D..",
    ".ASBSBSBSBBSBA.D.",
    "ASBBSBSBSBBSBBDD.",
    "SBSBDBDBDBDBKWB..",
    "BBDBDBDBDBDBBB...",
    "..D.D.D.D.D......"
  ];
  const curl2 = [
    ".....AACAA.....",
    "...ACSAASASA...",
    "..ASASBSBSBSA..",
    ".ASBSBSBSBBSBA.",
    "ASBBSBSBSBBSBBA",
    "SBSBDBDBDBDBSSB",
    "ASBDBDBDBDBBKWB",
    "BSBD.D.D.DBBDDD",
    ".BB........BD.."
  ];
  const curl3 = [
    "....AACAA.....",
    "..ACSAASASA...",
    ".ASASBSBSBSA..",
    ".SBSBSBSBBSBA.",
    "ASBBSSBSBBBSBA",
    "SBBSBBDBDBBSSB",
    "ASBBDDDDDDDSSA",
    "SSBBDDDDDDBBWB",
    ".SBB.DDDDBBBB.",
    ".BB.......BB.."
  ];
  const curl4 = [
    "....AACAA.....",
    "..ACSAASASA...",
    ".ASASBSBSBSA..",
    ".SBSBSBSBBSBA.",
    "ASBSSSBSBBBSBA",
    "SSBBBDDDDBBSSB",
    "ABBBBDDDDDBBBA",
    "ASBBDDDDDDBBSS",
    ".SBBBBDDBBBBS.",
    "..SSB....BBS..",
    "...B......B..."
  ];
  const curl5 = [
    "....ACCAA.....",
    "..ACSAASASA...",
    ".ASASBSBSBSA..",
    ".SBSBSBSBBSBA.",
    "ASBSSBBBDBSSB.",
    "SSBBBDDDDBBSSA",
    "ABBBBDDDDDBBBA",
    "ASBBDDDDDDBBSS",
    ".SSBBBDDBBBBS.",
    ".ASSBBDDBBSSA.",
    "..AASB..BBAA..",
    "....B....B...."
  ];
  const curl6 = [
    "....ACCAA....",
    "..ACSAASASA..",
    ".ASASBSBSBSA.",
    ".SBSBSBSBBSB.",
    "ASBSSBBBDBSSA",
    "SSBBBDSBBBBSS",
    "ABBBBSBBBDBBA",
    "ASBDDDBBBDBSS",
    ".SSBBBDDBBBS.",
    ".ASSBBDDBSSA.",
    "..AASBDBBAA..",
    "....SSSSS....",
    ".....BBB....."
  ];
  const curl7 = [
    "....ACCAA....",
    "..ACSAASASA..",
    ".ASASBSBSBSA.",
    ".SBSBSBSBBSB.",
    "ASBSSBBBDBSSA",
    "SSBBDSSBBBBSS",
    "ABBBDSBBBDBBA",
    "ASBDDDBBBDBSS",
    ".SSBBBDDBBBS.",
    ".ASSBBDDBSSA.",
    "..AASSSSSAA..",
    "....AAAAA....",
    ".....BBB....."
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
    const t = frame % 72;
    const curl = pulse(t, 8, 26, 42, 62);
    const phase = Math.round(7 * curl * curl * (3 - 2 * curl));
    const shell = [curl0, curl1, curl2, curl3, curl4, curl5, curl6, curl7][phase];
    paint(shell, Math.floor((17 - shell[0].length) / 2), 15 - shell.length);
    return canvas;
  };
})();
return pillbug_8bit;
},
function(){
const caterpillar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#91df38", U: "#39ad32", N: "#18733a", Y: "#f1fb80",
    K: "#201b2a", H: "#733828", O: "#ca7026"
  };
  const rump = [
    ".LLL.",
    "LLLLU",
    "ULLLU",
    "UUUUU",
    ".NNN."
  ];
  const body = [
    ".LYL.",
    "LLYLU",
    "ULUYY",
    "UYYYL",
    ".NUU."
  ];
  const head = [
    "..YYL.",
    ".LLLLL",
    "LLLYKL",
    "ULLLKN",
    "UYYYLY",
    ".NUUU."
  ];
  const foot = [
    "H.",
    "OO"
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
    const arch = .5 - .5 * Math.cos(a);
    const lean = .54 * Math.sin(a);
    for (let i = 0; i < 5; i++) {
      const x = Math.round(2.25 + 2.75 * i + (2 - i) * arch * .61 + lean);
      const y = 9 - Math.round([0, 2, 4, 3, 1][i] * arch) - (i === 4 ? 1 : 0);
      paint(foot, x, y + 2);
      if (i === 4) paint(head, x - 2, y - 3);
      else paint(i === 0 ? rump : body, x - 2, y - 2);
    }
    return canvas;
  };
})();
return caterpillar_8bit;
},
function(){
const tadpole_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#474668", A: "#afcdee", D: "#2c273f", K: "#171527",
    W: "#fffef9", w: "#bedcf9c8", x: "#8a9cce9c"
  };
  const head = [
    "...BBBB..",
    "..BAAABB.",
    ".BBBDDDDB",
    "BBDDDDKWD",
    "DDDDDDKKB",
    "KDDDDDDDD",
    ".DDDDDDD.",
    "..DBBBD..",
    "...DDD..."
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
    const a = t * Math.PI / 20;
    const dx = Math.round(.85 * Math.sin(a));
    let previous = 8;
    for (let x = 0; x < 9; x++) {
      const wave = Math.round(Math.sin(a * 2 + x * .59) * (8 - x) * .265);
      const y = 8 + wave;
      const width = Math.round(2.2 * Math.sin(.37 * x));
      const u = x + 1 + dx;
      if (width) {
        dot(u, y - width, "w", 1, width);
        dot(u, y + 1, "x", 1, width);
      }
      const mid = Math.round((previous + y) / 2);
      if (x && Math.abs(previous - y) > 1) dot(u, mid, "K");
      dot(u, y, "K");
      previous = y;
      if (x > 4) dot(u, y - 1, "D");
    }
    paint(head, 7 + dx, 4);
    return canvas;
  };
})();
return tadpole_8bit;
},
function(){
const firefly_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314b", B: "#515778", S: "#778bb2", U: "#0faf4a",
    L: "#80f36b", N: "#0b753c", K: "#21192d", R: "#f43c49",
    P: "#ff8980", W: "#fffef9", A: "#abc2df", C: "#daefff",
    Y: "#ddff32", F: "#ffff92"
  };
  const legs = [
    "..DD..D..",
    ".D.D...DD",
    "D...D....",
    ".....DD.."
  ];
  const back = [
    "....BDD..",
    "..BBBSBD.",
    ".DBBDDDDD",
    "DDDDDDDDD"
  ];
  const tail = [
    "....BDBD",
    "..DDBDDD",
    ".ULLLD..",
    "UUUUU...",
    ".NUN...."
  ];
  const cover = [
    ".....BBBBD",
    "..BSSBBDDD",
    ".DBBBDD...",
    "DDD......."
  ];
  const head = [
    ".....K....",
    ".....K..KK",
    ".....DDK..",
    ".RRDBBBD..",
    "PRRDDDKWD.",
    ".RRDDDKKD.",
    ".RRRDDD..."
  ];
  const wing = [
    ".ACCCA....",
    "ACWWWCC...",
    ".AACCCCC..",
    "...AACCCA.",
    ".....AACCA",
    "......AACC",
    "........AA"
  ];
  const glow = [
    ".YYY.",
    "YFWFY",
    ".YYY."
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

  function stretch(rows, px, py, sx, sy, x, y) {
    const width = Math.max(1, Math.round(rows[0].length * sx));
    const height = Math.max(1, Math.round(rows.length * sy));
    const left = x - Math.round(px * sx), top = y - Math.round(py * sy);
    for (let j = 0; j < height; j++) {
      const row = rows[Math.floor((j + .5) * rows.length / height)];
      for (let i = 0; i < width; i++) {
        dot(left + i, top + j, row[Math.floor((i + .5) * row.length / width)]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const bob = Math.round(Math.sin(t * Math.PI / 30) * .76);
    const flap = .69 + .29 * Math.cos(t * Math.PI / 3);
    const light = pulse(t, 3, 13, 20, 34) + .7 * pulse(t, 36, 43, 45, 55);
    paint(legs, 7, 10 + bob);
    paint(back, 2, 5 + bob);
    paint(tail, 1, 9 + bob);
    if (light > .1) stretch(glow, 2, 1, light, light, 3, 12 + bob);
    const pose = Math.round((flap - .4) / .14);
    stretch(wing, 9, 6, 1, .51 + pose * .14, 9, 8);
    paint(cover, 1, 7 + bob);
    paint(head, 7, 3 + bob);
    return canvas;
  };
})();
return firefly_8bit;
},
function(){
const spider_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#da8252", T: "#f29c4f", J: "#9f5735", H: "#713729",
    K: "#291929", W: "#fffef8"
  };
  const body = [
    "...OOOO...",
    "..OTTOOJ..",
    ".OOJHJJJJ.",
    "OJJJJJJJJJ",
    "JJJJJJJJJJ",
    "HJJJJJJJJJ",
    ".HJJJJJJH.",
    "..HHHHHH.."
  ];
  const face = [
    "..OOOO..",
    ".OOOOOOO",
    "JJKWJJWK",
    "HJKKJJKK",
    "HJJJOJKJ",
    ".HHJJJHH",
    "..HHHH.."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = t * Math.PI / 32;
    const lift = Math.round(.72 * Math.sin(a));
    const far = [[7,8,6,2,8,0],[8,7,10,3,12,1],[10,7,13,4,15,4],[12,8,15,6,16,10]];
    const near = [[4,9,2,10,0,14],[5,10,4,12,3,15],[7,10,6,13,6,16],[9,11,9,14,11,16]];
    for (const legs of [far, near]) {
      legs.forEach(([x, y, knee, height, u, v], i) => {
        const pick = i === 3 ? Math.max(0, Math.sin(a * 2) * (legs === far ? 1 : -1)) : 0;
        const dy = -Math.round((legs === far ? 1 : 2) * pick);
        const dx = legs === far ? 0 : Math.round(pick * 2.5);
        const bend = height + Math.round(dy * .55);
        line(x, y, knee, bend, "H");
        line(knee, bend, u + dx, v + dy, legs === far ? "H" : "J");
        dot(knee, bend, "O");
      });
      if (legs === far) paint(body, 0, 4 + lift);
    }
    paint(face, 7, 6);
    return canvas;
  };
})();
return spider_8bit;
},
function(){
const fly_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314b", R: "#e83849", B: "#515778", P: "#ff7369",
    Q: "#172b3c", Z: "#215968", E: "#be1440", X: "#419396",
    W: "#fffef9", M: "#7c1239", A: "#abc2df", C: "#daefff",
    K: "#21172c"
  };
  const legs = [
    "...D.D.D.D..",
    "..D.D..D.D..",
    ".D..D..D.D..",
    "DD..D..D..D.",
    "...D..D...D.",
    "..DD..D....D"
  ];
  const insect = [
    ".............RR..",
    "......BBDDD.ERRR.",
    "..DDDBBBDDBDPRPRR",
    ".DQQZDDDBBBDRRRRE",
    "QQZXXDDDBDDDBEEE.",
    "DDQQZZDQDDDDDBB..",
    ".DDQDDDDDDDDDD...",
    ".....DDDDDDD....."
  ];
  const eye = [
    ".PPP.",
    "PRWRR",
    "PRRRE",
    "RRRRE",
    ".EEM."
  ];
  const rear = [
    ".ACCA..",
    "AACCCA.",
    "..AACCA",
    "...AAAC",
    ".....AA",
    "......A"
  ];
  const wing = [
    ".ACCC....",
    "ACWWWCA..",
    ".ACCACCCA",
    "..AAACCAA",
    "....AAAAC"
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  function stretch(rows, px, py, sx, sy, x, y) {
    const width = Math.max(1, Math.round(rows[0].length * sx));
    const height = Math.max(1, Math.round(rows.length * sy));
    const left = x - Math.round(px * sx), top = y - Math.round(py * sy);
    for (let j = 0; j < height; j++) {
      const row = rows[Math.floor((j + .5) * rows.length / height)];
      for (let i = 0; i < width; i++) {
        dot(left + i, top + j, row[Math.floor((i + .5) * row.length / width)]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const beat = t < 12 || t > 23 ? .76 + .22 * Math.cos(t * Math.PI / 2) : .9;
    paint(legs, 0, 10);
    const rub = Math.round(.75 * Math.sin(t * Math.PI / 6));
    for (const side of [-1, 1]) {
      const y = 14 + rub * side;
      line(11 + side, 9, 12 + side, 13 + side, "K");
      line(12 + side, 13 + side, 16, y, "D");
    }
    stretch(rear, 6, 5, 1, beat, 8, 7);
    paint(insect, 0, 5);
    stretch(wing, 8, 4, 1, beat, 8, 8);
    paint(eye, 7, 6);
    return canvas;
  };
})();
return fly_8bit;
},
function(){
const mosquito_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#292237", B: "#514965", A: "#abc2df", K: "#21172c",
    S: "#9089a6", W: "#fffef9", H: "#733828", C: "#daefff"
  };
  const body = [
    "DBB..............",
    ".DDAA.....K......",
    "..DBBDASBBB.K....",
    "....DBDBBBBKKK...",
    "......DDDDBKWD...",
    ".........DDHHDD..",
    "..............DDD"
  ];
  const rear = [
    "AA.",
    "ACA",
    ".AA",
    ".AA",
    "..A",
    "..A",
    "..A"
  ];
  const low = [
    "ACC......",
    ".AACCCA..",
    "...AAACCA",
    "......AAA"
  ];
  const middle = [
    ".AAA....",
    "ACWCC...",
    "..AACC..",
    "....AACA",
    "......AA"
  ];
  const high = [
    "ACA....",
    ".AWC...",
    "..ACA..",
    "...ACA.",
    "....ACA",
    "......A"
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  function stretch(rows, px, py, sx, sy, x, y) {
    const width = Math.max(1, Math.round(rows[0].length * sx));
    const height = Math.max(1, Math.round(rows.length * sy));
    const left = x - Math.round(px * sx), top = y - Math.round(py * sy);
    for (let j = 0; j < height; j++) {
      const row = rows[Math.floor((j + .5) * rows.length / height)];
      for (let i = 0; i < width; i++) {
        dot(left + i, top + j, row[Math.floor((i + .5) * row.length / width)]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const a = t * Math.PI / 18;
    const lift = Math.round(.76 * Math.sin(a));
    const phase = Math.round(2 + 2 * Math.sin(t * Math.PI / 2));
    const pose = [0, 1, 2, 1][t % 4];
    const legs = [[7,8,3,9,1,12],[8,8,6,11,6,14],[10,9,13,11,15,13],
                  [7,9,4,11,3,14],[8,9,8,12,9,15],[10,9,11,12,12,15]];
    legs.forEach(([x, y, k, h, u, v], i) => {
      const sway = Math.round(.73 * Math.sin(a - i * .42));
      line(x, y + lift, k, h + lift, "K");
      line(k, h + lift, u + sway, v + lift, "K");
      dot(k, h + lift, "A");
      dot(u + sway, v + lift, "D");
    });
    stretch(rear, 2, 6, 1, 1 - phase * .085, 9, 7 + lift);
    paint(body, 0, 5 + lift);
    const wing = [low, middle, high][pose];
    paint(wing, 9 - wing[0].length, 8 + lift - wing.length);
    return canvas;
  };
})();
return mosquito_8bit;
}
]);
