window.pixelBatch("151-8bit",[
function(){
const beekeeper_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", H: "#733828", A: "#acbfe0", B: "#59587b",
    C: "#daeaff", T: "#ea9647", G: "#ffbf2f", w: "#dec0a1",
    O: "#ca7026", S: "#8893b6", Y: "#fff28a", J: "#aa5128",
    K: "#251728"
  };
  const keeper = [
    "...GGGGG....",
    "..GGGYYGG...",
    ".GGGGGGGGG..",
    "TTTTTTTTTTTT",
    ".CWBBwBwBwB.",
    ".CWSwBwBwwB.",
    ".CWBwwKwwKB.",
    "..CABwBwBwB.",
    "...WABBBBA..",
    ".WWWWWCCCCW.",
    "WWWWWWWWWWWW",
    ".WWWWWWWWWW.",
    "..WWHHGGHHW.",
    "..CCC...CCC.",
    ".JTTT..JTTT.",
    ".JJJJ..JJJJ."
  ];
  const comb = [
    ".HHHHHHHHHHH.",
    ".OGYYGGYYGGO.",
    "GGOOGGOOGGOGG",
    "GGOYGGOYYGOGG",
    ".HHHHHHHHHHH."
  ];
  const bee = [
    ".WW",
    "GKG",
    ".K."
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
    const t = frame % 56;
    const angle = t * Math.PI / 28;
    const lift = Math.round(2 * Math.max(0, Math.sin(angle)));
    paint(keeper, 0, 0);
    paint(comb, 3, 9 - lift);
    paint(bee, 12 + Math.round(Math.cos(angle)), 3 + Math.round(2 * Math.sin(angle * 2)));
    return canvas;
  };
})();
return beekeeper_8bit;
},
function(){
const kraken_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    h: "#9c6cfa", g: "#7241b1", f: "#49266a", i: "#cbb7ff",
    p: "#ff90b5", D: "#453049", r: "#de4180", K: "#251728",
    u: "#ffcedc", W: "#fffefd"
  };
  const arms = [
    "..............hh.",
    ".hh...........h.h",
    "h.h..gggggggg.ggh",
    "hggggggggggggggg.",
    ".fggffgggfgggff..",
    "..ghf.hggfhfhgg..",
    "..hh.gg.hgh..hh..",
    ".....gf.hhgg.....",
    "....hh...hh.g....",
    "............hh..."
  ];
  const head = [
    "...hhhhh...",
    "..hiihhhh..",
    ".hhihhhhhh.",
    "hhhhhhhhhhh",
    "hhhhhhhhhhh",
    "ghhhKWhhhKW",
    "ghhhKKDDhKK",
    ".gpphDrrDpp",
    "..ggghhhgg.",
    "....gggg..."
  ];
  const left = [
    "......gh",
    "hh...ghh",
    "h.g.ghh.",
    "ggugpu..",
    ".fppg..."
  ];
  const right = [
    "gg....hh",
    "hgg..g.h",
    ".hhgupgg",
    "..pupgg."
  ];
  const leftUp = [
    ".hh.....",
    "h.ug....",
    "h.p.....",
    "gp......",
    "hg......",
    ".gp.ggh.",
    "..guhhhg",
    "....fg.."
  ];
  const rightUp = [
    ".....hh.",
    "....gu.h",
    ".....p.h",
    "......pg",
    ".....hhg",
    "ghg.ghp.",
    ".hhhupg.",
    "..ggff.."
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
    const phase = frame % 40 * Math.PI / 20;
    const swing = Math.sin(phase);
    paint(arms, 0, 6);
    paint(head, 3, 1 + Math.round(Math.sin(phase * 2)));
    if (swing > 0.65) paint(leftUp, 0, 5);
    else paint(left, 0, 12 - Math.round(3 * Math.max(0, swing)));
    if (swing < -0.65) paint(rightUp, 9, 5);
    else paint(right, 9, 12 + Math.round(3 * Math.min(0, swing)));
    return canvas;
  };
})();
return kraken_8bit;
},
function(){
const seal_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8893b6", A: "#acbfe0", C: "#daeaff", W: "#fffefd",
    K: "#251728", P: "#ff8980", R: "#f43c49",
    Y: "#fff28a", E: "#bf1c39"
  };
  const seal = [
    ".......WWWW....",
    ".....CWWWWWW.KK",
    "....CWWWKWWWWWW",
    "...CCWWWKWWWWK.",
    "...SACWPPWWW...",
    "..SAACCWWWWW...",
    "SSSACCWWWWW....",
    ".SAACAAWWWW....",
    "SSSAAACASW.....",
    ".....SSS......."
  ];
  const ball = [
    ".RRW.",
    "RWWRR",
    "RWYWW",
    "WWWRR",
    ".RRE."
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
    const age = t % 20;
    const height = Math.round(2 * age * (20 - age) / 100);
    paint(seal, 0, 6);
    const cx = 13, cy = 4 - height;
    const angle = t * Math.PI / 20;
    for (let y = -2; y <= 2; y++) {
      for (let x = -2; x <= 2; x++) {
        if (x * x + y * y > 5) continue;
        const u = 2 + Math.round(x * Math.cos(angle) + y * Math.sin(angle));
        const v = 2 + Math.round(y * Math.cos(angle) - x * Math.sin(angle));
        dot(cx + x, cy + y, ball[v][u] === "." ? "R" : ball[v][u]);
      }
    }
    return canvas;
  };
})();
return seal_8bit;
},
function(){
const leatherarmor_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", O: "#ca7026", G: "#ffbf2f",
    j: "#482333", T: "#ea9647", W: "#fffefd", Y: "#fff28a"
  };
  const vest = [
    "..HH....HH..",
    ".JJJH..HJJJ.",
    "JJJJGGGGJJJJ",
    "JOOJJJJJJOOJ",
    "JJOOJJJJjjJJ",
    ".JJOOJjjJOJ.",
    ".JJJJjjJJJJ.",
    ".JJJjjJJJJJ.",
    ".JjjGGGGJJJ.",
    "HHHHGjjGHHHH",
    ".HHHGGGGHHH.",
    ".JJJJJJJJJJ.",
    "JJOOJJJJOOJJ",
    ".HJJJJJJJJH.",
    "....HHHH...."
  ];
  const guard = [
    "...OOO.",
    "..OTTOJ",
    ".OTOOOG",
    "JOOJJJJ",
    "JGJHHH.",
    "JHH...."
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
    const lift = Math.round(Math.max(0, Math.sin(t * Math.PI / 20)));
    paint(vest, 2, 1);
    guard.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(i, 1 + j - lift, row[i]);
        dot(15 - i, 1 + j - lift, row[i]);
      }
    });
    if (t >= 12 && t < 24) {
      const x = 6 + Math.floor((t - 12) / 3);
      const flash = 3 - Math.abs(3 - (t - 12) % 6);
      dot(x, 10, "W");
      if (flash >= 2) {
        dot(x, 9, "Y", 1, 3);
        dot(x - 1, 10, "W", 3);
      }
    }
    return canvas;
  };
})();
return leatherarmor_8bit;
},
function(){
const tempura_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", P: "#ff8980", G: "#ffbf2f", O: "#ca7026",
    Y: "#fff28a", T: "#ea9647", F: "#fff2ce", W: "#fffefd"
  };
  const shrimp = [
    ".............R..",
    "...........RRP..",
    "..........RRP..R",
    ".........GRRRRRR",
    "......GGGYGRRRP.",
    ".....GYGFYGG....",
    "...GGGGGGGGT....",
    "...YGGYGGOT.....",
    "..GGYGGOO.......",
    ".GYGGGGGO.......",
    ".GGFYGOT........",
    "GYGGGO..........",
    "GGGTO...........",
    "OTGO............",
    ".OO............."
  ];
  const steam = [
    ".W",
    "W.",
    "W.",
    ".W"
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
    paint(shrimp, 0, 1);
    for (const [x, y, start] of [[1,9,3],[6,5,11],[10,10,21]]) {
      const age = t - start;
      if (age < 0 || age > 10) continue;
      const dy = Math.round(age * (age - 10) / 11);
      dot(x, y + dy, "O");
      dot(x, y + dy - 1, "Y");
    }
    const age = t % 18;
    steam.forEach((row, j) => {
      if (j * 4 < 8 - age || j * 4 > 23 - age) return;
      const sway = Math.round(Math.sin((age + j * 4) / 3));
      dot(2 + row.indexOf("W") + sway, 2 + j - Math.floor(age / 8), "W");
    });
    return canvas;
  };
})();
return tempura_8bit;
},
function(){
const bicycle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", B: "#59587b", S: "#8893b6", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", T: "#ea9647", X: "#3bd7bf",
    Z: "#10959a", z: "#9cffe7", A: "#acbfe0"
  };
  const tire = [
    "..DDD..",
    ".D...D.",
    "D.....D",
    "D.....D",
    "D.....D",
    ".D...D.",
    "..DDD.."
  ];
  const bike = [
    ".......HHH....",
    ".........SGGGG",
    ".HHHH....SOTTO",
    "..Z......ZOHOH",
    "..ZzXXXXXX....",
    ".Z.X....X.Z...",
    "Z...X..X..X...",
    "ZXXXAAX....X..",
    "....BA........"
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
    const angle = frame % 24 * Math.PI / 12;
    for (const x of [3, 13]) {
      paint(tire, x - 3, 7);
      for (let i = 0; i < 5; i++) {
        const a = angle + i * 2 * Math.PI / 5;
        for (let r = 1; r <= 2; r++) {
          dot(x + Math.round(r * Math.cos(a)), 10 + Math.round(r * Math.sin(a)), "B");
        }
      }
    }
    paint(bike, 3, 3);
    for (let r = 0; r <= 2; r++) {
      const x = 7 + Math.round(r * Math.cos(angle));
      const y = 10 + Math.round(r * Math.sin(angle));
      dot(x, y, "D");
      if (r === 2) dot(x - 1, y, "H", 3);
    }
    return canvas;
  };
})();
return bicycle_8bit;
},
function(){
const bambooshoot_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#237942", H: "#733828", J: "#aa5128", T: "#ea9647",
    O: "#ca7026", G: "#ffbf2f", I: "#ffdf9e", F: "#fff2ce",
    U: "#4db349", L: "#adec55"
  };
  const sprout = [
    ".......N.......",
    "......NGN......",
    ".....NNGGN.....",
    ".....NGGGNN....",
    "....NNGGGGNO...",
    "...JTTTNGNNO...",
    "...JJJJTTTOOJ..",
    "..JHHJJJJOOTJ..",
    "..JJJHHHOOTTJJ.",
    ".JJJJJOTOOTJJJ.",
    ".JJOOOTTOOJJJH.",
    "HOOOITTIOJJJJJH",
    ".HIIIIFFIIIJJH.",
    "....IIIIIII...."
  ];
  const open = [
    "UL.......LLU",
    ".ULU...ULUU.",
    "..UUUNUUU...",
    "....UNN....."
  ];
  const half = [
    ".UL.....LU",
    "..UL...ULU",
    "..UUUNUUU.",
    "....UNN..."
  ];
  const bud = [
    "...U..L.",
    "...UL.LU",
    "....ULU.",
    "....UNN."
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
    const spread = (1 - Math.cos((t + 30) * Math.PI / 30)) / 2;
    const height = 10 + Math.round(4 * spread);
    const y = 16 - height;
    for (let j = 0; j < height; j++) {
      const row = sprout[Math.floor(j * (sprout.length - 1) / (height - 1))];
      for (let i = 0; i < row.length; i++) dot(i, y + j, row[i]);
    }
    paint(spread > 0.65 ? open : spread > 0.25 ? half : bud, 2, y - 2);
    return canvas;
  };
})();
return bambooshoot_8bit;
},
function(){
const anvilstone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", H: "#733828", O: "#ca7026", B: "#59587b",
    S: "#8893b6", D: "#453049", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    o: "#ff6b22"
  };
  const bench = [
    "...JJ....JJO...",
    "..JJJ....JJHHHH",
    "..JJJ.....JJ..O",
    "..JJ......JJ...",
    ".JJJOOOOOOJJJ..",
    ".JJHHHHHHHHJJ..",
    "JJJ........JJJ.",
    "HHH........HHH."
  ];
  const stone = [
    "...SSSSS...",
    "..ACAASSS..",
    ".ASSSSSSSS.",
    "SASSSSSSSSS",
    "SSSSBBSSSSS",
    "SSSSBDSSSSS",
    "SSSSSSSSSSB",
    "SSSSSSSSSBB",
    ".SSSSSSSBB.",
    "..BSSSBBB..",
    "...BBBBB..."
  ];
  const knife = [
    "HHH......",
    "HTTHAAAA.",
    "..HHWWWWA",
    "......AA."
  ];
  const handle = [
    "..OO",
    "GGGO",
    ".HH."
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
    const angle = t * Math.PI / 18;
    const c = Math.cos(angle), s = Math.sin(angle);
    paint(bench, 0, 8);
    for (let y = -5; y <= 5; y++) {
      for (let x = -5; x <= 5; x++) {
        if (x * x + y * y > 30) continue;
        const u = 5 + Math.round(x * c + y * s);
        const v = 5 + Math.round(y * c - x * s);
        const ink = stone[v][u];
        dot(7 + x, 7 + y, ink === "." ? "S" : ink);
      }
    }
    paint(knife, 0, 0);
    paint(handle, 12, 6 + Math.round(s));
    for (let i = 0; i < 5; i++) {
      const age = (t + i * 5) % 12;
      if (age >= 7) continue;
      const x = 7 + Math.round(age * 0.75);
      const y = 2 - Math.round((i + 1) * age / 15);
      dot(x, y, "Y");
      if (age < 3) dot(x, y + 1, "o");
    }
    return canvas;
  };
})();
return anvilstone_8bit;
},
function(){
const chessknight_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#59587b", A: "#acbfe0", I: "#ffdf9e", F: "#fff2ce",
    H: "#733828", T: "#ea9647", y: "#9b7d71", W: "#fffefd"
  };
  const knight = [
    "......A......",
    "....AAFI.....",
    "..BAAFIFFI...",
    ".BAABFFFHHF..",
    ".ABAIFFFFFFI.",
    "BAAFFFIIIIIHH",
    ".BAIFFIA.III.",
    "BBAFFFIA.....",
    "..AFFIIA.....",
    "..AFFFIAA....",
    "..AAAAAAAA...",
    ".TTTTTTTTTT..",
    "AFFFFFFFFFFFA",
    ".yyyyyyyyyyy."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const lift = t < 14 ? Math.round(t * (14 - t) / 30) : 0;
    const dx = Math.round(0.6 * Math.sin(t * Math.PI / 20));
    knight.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ink = row[i];
        const sweep = Math.abs(i + j / 2 - (t - 14));
        const glint = sweep < 0.7 && (ink === "I" || ink === "F");
        dot(1 + i + dx, 2 + j - lift, glint ? "W" : ink);
      }
    });
    return canvas;
  };
})();
return chessknight_8bit;
},
function(){
const locationglobe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#64ceff", c: "#258ee8", b: "#2a56ae", U: "#4db349",
    L: "#adec55", N: "#237942", W: "#fffefd", n: "#bcf4ff"
  };
  const sea = [
    ".....dddddd.....",
    "...ddddddddcc...",
    "..dddddddccccc..",
    ".dddddccccccccc.",
    ".ddddcccccccccc.",
    "dddddccccccccccc",
    "ddddcccccccccccc",
    "dccccccccccccccc",
    "cccccccccccccccb",
    "cccccccccccccccb",
    "ccccccccccccccbb",
    ".ccccccccccccbb.",
    ".cccccccccccbbb.",
    "..ccccbbbbbbbb..",
    "...bbbbbbbbbb...",
    ".....bbbbbb....."
  ];
  const land = [
    ".......................UU......",
    "UUUUU.UU...........UULLUUUUU...",
    "UUULLLLLLUU......UUULLLLLUUUUUU",
    ".UUUUUUUUUU....UUUUUUUUUUUUUUUU",
    "..UUUUUN.......UNNNNN..UUUUNN..",
    "...NUUU........UUUUUU...UUU....",
    "....NN..........UUUUUU....U....",
    ".....NUUU........NUUU.....U.U..",
    ".....UUUUUUU.....NUU.......UUUU",
    "......UUUUU.......N........U..U",
    ".......UUU.....................",
    ".......NN......................",
    ".......N......................."
  ];
  const clouds = [
    "..WWW........................",
    ".WWWWW.......................",
    "..........................WWW",
    "........................WWWWW",
    ".............................",
    "...............WWWW..........",
    "............WWWWWW...........",
    ".............................",
    "...WW........................"
  ];
  const glare = [
    "..n",
    ".W.",
    "n.."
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
    const t = frame % 96;
    paint(sea, 0, 0);
    const lag = Math.round(5 * Math.sin(t * Math.PI / 48));
    for (let y = 1; y < 15; y++) {
      const half = Math.sqrt(49 - (y - 7.5) ** 2);
      for (let x = 1; x < 15; x++) {
        if (Math.abs(x - 7.5) > half) continue;
        const longitude = 24 + Math.asin((x - 7.5) / half) * 48 / Math.PI;
        const col = Math.floor((longitude + 96 - t) / 3) % 32;
        const sky = Math.floor((longitude + 96 - t + lag) / 3) % 32;
        dot(x, y, land[y - 2]?.[col] || ".");
        dot(x, y, clouds[y - 4]?.[sky] || ".");
      }
    }
    paint(glare, 2, 2);
    return canvas;
  };
})();
return locationglobe_8bit;
}
]);
