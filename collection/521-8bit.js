window.pixelBatch("521-8bit",[
function(){
const sumo_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffdf9e", F: "#fff2ce", K: "#251728", D: "#453049",
    t: "#ffdab3", s: "#f39964", P: "#ff8980", H: "#733828",
    a: "#202e63", b: "#2a56ae"
  };
  const body = [
    ".....KKK......",
    "...DDKKKDD....",
    "..DDDDttttD...",
    ".DDDtttttttt..",
    ".DDttKKtttKK..",
    ".DstttKttttKt.",
    ".ttttPttHHtt..",
    ".ttstttttttttt",
    "ttsIIItttttsst",
    "ttsIIIttttaa..",
    "..saaaaabaa...",
    "...aaabba....."
  ];
  const plant = [
    "tttt..",
    "sttt..",
    "stttt.",
    ".ssstt"
  ];
  const flat = [
    "..tttt",
    "..tttt",
    ".ttts.",
    "tttts."
  ];
  const half = [
    "...ttt",
    ".ttttt",
    "tttts.",
    "ss...."
  ];
  const high = [
    "tt.....",
    "tttttt.",
    "stttttt",
    "..ssst."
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
    const k = (frame + 21) % 60;
    const lift = Math.max(0, Math.min(1, (k - 8) / 13, (35 - k) / 5));
    const squat = Math.max(0, 1 - Math.abs(k - 36) / 7);
    const y = 1 + Math.round(squat - lift);
    paint(plant, 8, 12);
    const foot = lift < .3 ? flat : lift < .7 ? half : high;
    paint(foot, 1 - Math.round(lift), 12 - Math.round(4 * lift));
    body.forEach((row, j) => {
      const x = 1 + Math.round((11 - j) * lift * .16);
      paint([row], x, y + j);
    });
    if (k >= 35 && k < 45) {
      const age = k - 35;
      const h = 14 - Math.round(Math.sin(age * .3));
      dot(2 - Math.round(age / 5), h, "I", 2);
      dot(1, h - 1, "F");
      dot(4 + Math.round(age / 3), h, "I");
    }
    return canvas;
  };
})();
return sumo_8bit;
},
function(){
const quartzslug_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1",
    p: "#ff90b5", u: "#ffcedc", m: "#981859", r: "#de4180",
    K: "#251728"
  };
  const body = [
    "........iiiiii",
    "......hhiiiiii",
    "...hhhhhiupmpu",
    "..hhiiiiiuuuuu",
    ".hiiiiiiiiiii.",
    "hhhiiiiihhhh..",
    "..ggggggggg..."
  ];
  const quartz = [
    "....p....",
    "...pur...",
    "...pur..p",
    "p..prr.up",
    "rp.prrupr",
    ".rrprrprr",
    "..mrrrmr."
  ];
  const eye = [
    ".ii",
    "iWK",
    "iWK",
    ".hh"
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
    const a = t * Math.PI / 27;
    const x = Math.round(.9 * Math.sin(a));
    const y = Math.round(.9 * Math.cos(a));
    for (const side of [-1, 1]) {
      const lean = Math.round(.62 * side * Math.sin(side < 0 ? a : a + 1));
      const u = (side < 0 ? 8 : 12) + x;
      const eyeX = Math.min(13, u + lean);
      paint(eye, eyeX, 2 + y);
      dot(eyeX + 1, 6 + y, "h", 2, 2);
      dot(u + 1, 7 + y, "i", 1, 2);
    }
    const height = body.length - y;
    const width = body[0].length + x * 2;
    for (let j = 0; j < height; j++) {
      const row = body[Math.floor(j * body.length / height)];
      for (let i = 0; i < width; i++) {
        dot(1 - x + i, 8 + y + j, row[Math.floor(i * row.length / width)]);
      }
    }
    const bump = Math.round(.7 * Math.sin(a - 1) + y * .4);
    paint(quartz, 1 - x, 5 + bump);
    for (const [u, v, time] of [[2, 8, 3], [5, 5, 15], [9, 7, 27]]) {
      if (t > time && t < time + 8) {
        dot(u - x - 1, v + bump, "W", 3);
        dot(u - x, v + bump - 1, "W", 1, 3);
      }
    }
    return canvas;
  };
})();
return quartzslug_8bit;
},
function(){
const robin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff8980", J: "#aa5128", T: "#ea9647", o: "#ff6b22",
    H: "#733828", K: "#251728", G: "#ffbf2f", F: "#fff2ce",
    I: "#ffdf9e"
  };
  const bird = [
    ".......JJJJ....",
    ".....JJTTTTo...",
    "....JJToooooo..",
    "HJ.JJTToooKoo..",
    ".HJJJJooooooGGG",
    "..JHTTJooGooo..",
    ".JJJJHHToooTo..",
    "HHHJJHFFTTTT...",
    "...HIIFFFFF....",
    ".....IIII......"
  ];
  const feet = [
    "H..H..",
    "H..H..",
    "TT.TTT"
  ];
  const lower = [
    "HHH"
  ];
  const open = [
    "H..",
    ".HH"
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
    const a = Math.PI * Math.min(t, 19) / 19;
    const dy = Math.round(3 * Math.sin(a));
    const x = 1 + Math.round(.62 * Math.sin(2 * a));
    const y = 3 - dy;
    const chirp = Math.max(0, 1 - Math.abs(t - 27) / 4, 1 - Math.abs(t - 37) / 4);
    paint(feet, 5 + x, y + 10 - Math.round(.34 * dy));
    paint(chirp > .4 ? open : lower, 12 + x, 5 + y);
    paint(bird, x, y);
    if (chirp > .5) dot(13 + x, 5 + y, "P");
    return canvas;
  };
})();
return robin_8bit;
},
function(){
const grapnel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", O: "#ca7026", W: "#fffefd", J: "#aa5128",
    H: "#733828", C: "#daeaff", B: "#59587b", A: "#acbfe0",
    Y: "#fff28a"
  };
  const coil = [
    "...GGGGO...",
    ".GGJOOOGGJ.",
    "GGJ.....OGG",
    "GOJ.GGGGJOG",
    ".GGGJ..OGOG",
    "..OGGGGOOGG",
    "....HOOOJJ."
  ];
  const hook = [
    "..CCCC...",
    ".CB..AAG.",
    "C...A.GGC",
    "C..A.C.AB",
    "..AC.C.CA",
    ".YGAAC..C",
    "..GYBBB.C",
    ".....B..C",
    ".......C.",
    "......B.."
  ];
  const rest = [
    "..CCCC...",
    ".C..AAG..",
    "C..A.GGC.",
    "...A.C.BC",
    "..AC.C..C",
    ".GYAA...C",
    "..G..CCC.",
    "......B.."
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
    const k = (frame + 23) % 60;
    const pull = Math.max(0, Math.min(1, (k - 8) / 7, (52 - k) / 20));
    const x = 7 - Math.round(5 * (1 - pull));
    const y = Math.round(4 * (1 - pull));
    paint(coil, 0, 9);
    for (let j = 0; j <= 16; j++) {
      const u = j / 16;
      const px = Math.round(6 + (x - 4) * u + (1 - pull) * 3 * Math.sin(Math.PI * u));
      const py = Math.round(13 + (y - 7) * u);
      dot(px, py, "O");
      dot(px - 1, py, "G");
    }
    paint(pull < .4 ? rest : hook, x, y);
    if (k > 14 && k < 20) {
      dot(12, 2, "W", 3);
      dot(13, 1, "W", 1, 3);
    }
    return canvas;
  };
})();
return grapnel_8bit;
},
function(){
const fruitcrepe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#154336", R: "#f43c49", I: "#ffdf9e", G: "#ffbf2f",
    Y: "#fff28a", C: "#daeaff", F: "#fff2ce", W: "#fffefd",
    O: "#ca7026", A: "#acbfe0", P: "#ff8980", u: "#ffcedc",
    T: "#ea9647", p: "#ff90b5", r: "#de4180", m: "#981859"
  };
  const cone = [
    "....V.RRV.....",
    "..II.RRRR.II..",
    ".GYYG.RRCGYYG.",
    ".GFFYGWWGYFFG.",
    "WCGGGWWWWGGGCW",
    "OWWCCCCCCCCWWO",
    ".OIIIIIIIIIIO.",
    "..OIIIIIIIIO.."
  ];
  const cream = [
    "...W...",
    "..WW...",
    ".WWCW..",
    ".CWWWW.",
    "WWWCWWC",
    "CWWWWWW",
    ".ACCCC."
  ];
  const berry = [
    ".RRR.",
    "RPRPR",
    "RuFuR",
    "RPuuR",
    ".RPR.",
    "..R.."
  ];
  const paper = [
    "T............T",
    ".TFF......TTT.",
    "..TII...TTII..",
    "..OTTTTTIIIO..",
    "...prrrrrrm...",
    "...pppYYprm...",
    "....rrYprm....",
    "....mrrrm.....",
    ".....rrr......",
    "......m......."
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
    const a = (frame % 54) * Math.PI / 27;
    const dip = (.5 - .5 * Math.cos(a)) ** 2;
    paint(cone, 1, 1);
    paint(cream, 6 + Math.round(dip), 2 - Math.round(2 * dip));
    berry.forEach((row, j) => {
      const x = 3 + Math.round((5 - j) * .26 * dip);
      paint([row], x, 3 + j + Math.round(2 * dip));
    });
    paint(paper, 1, 6);
    return canvas;
  };
})();
return fruitcrepe_8bit;
},
function(){
const cementmixer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", G: "#ffbf2f", T: "#ea9647", c: "#258ee8",
    a: "#202e63", n: "#bcf4ff", d: "#64ceff", b: "#2a56ae",
    V: "#154336", W: "#fffefd", B: "#59587b", D: "#453049",
    A: "#acbfe0", C: "#daeaff", S: "#8893b6"
  };
  const chassis = [
    "..........cccc..",
    "..........cannc.",
    "..........caddd.",
    "..........caaabc",
    ".V........cccccG",
    ".VVVVVVVVVcWWWWG",
    "..DDOOODDOaaDDOG",
    ".DBAD.DBAD.DBAD.",
    ".BDDB.BDDB.BDDB.",
    "..DD...DD...DD.."
  ];
  const drum = [
    "..WWW.....",
    ".WWWWWW...",
    "AWWWWWWWW.",
    "AACCWWWWWW",
    ".AAACCCWCC",
    "...AACCCCA",
    ".....AAAC.",
    "......AA.."
  ];
  const chute = [
    "WS..",
    ".SSG",
    "..DG"
  ];
  const mid = [
    "S...",
    "SSSG",
    "..DG"
  ];
  const down = [
    "...G",
    "..SG",
    ".SD.",
    ".SB."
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
    paint(chassis, 0, 4);
    drum.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let color = row[i];
        const u = (i - .58 * j - .048 * (j - 4) ** 2 + 24 + t / 3) % 4;
        if (i > 0 && i < 9 && color !== "." && u < 1.55) {
          color = color === "W" ? "G" : color === "C" ? "T" : "O";
        }
        dot(i, 2 + j, color);
      }
    });
    const lower = Math.max(0, Math.min(1, (t - 8) / 10, (40 - t) / 12));
    paint(lower < .32 ? chute : lower < .67 ? mid : down, 0, 5 + Math.round(lower));
    return canvas;
  };
})();
return cementmixer_8bit;
},
function(){
const pinecone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffdf9e", O: "#ca7026", H: "#733828", U: "#4db349",
    N: "#237942", L: "#adec55", V: "#154336", T: "#ea9647",
    J: "#aa5128"
  };
  const core = [
    "......HHH......",
    ".....HHHHH.....",
    "..U.HHHHHHH....",
    "..NUHHHHHHH....",
    "...NHHHHHHHH...",
    "U..HHHHHHHHH.U.",
    ".NUHHHHHHHHHUN.",
    "..NHHHHHHHHHNLU",
    "...HHHHHHHHHNU.",
    "....HHHHHHHN...",
    ".....HHHHHV....",
    "......HHH......",
    ".......H......."
  ];
  const tip = [
    ".T.",
    "TOO",
    ".H."
  ];
  const crown = [
    ".TO.TO",
    ".OJ.OJ",
    "..HHH."
  ];
  const middle = [
    "TO.TO.TO",
    "OJ.OJ.OJ",
    ".H..H.H."
  ];
  const low = [
    "TO.TO.TO.TO",
    "OJ.OJ.OJ.OJ",
    ".H..H..H.H."
  ];
  const base = [
    "TO.TO.TO",
    "OJ.OJ.OJ",
    ".H..H.H."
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
    const k = (frame + 36) % 72;
    paint(core, 0, 3);
    [tip, crown, middle, low, base].forEach((part, i) => {
      const spread = Math.max(0, Math.min(1, (k - 26 + 5 * i) / 9, (70 - k - 3 * i) / 9));
      const x = Math.floor((16 - part[0].length) / 2);
      const y = 1 + i * 3 - (i >= 3 ? 1 : 0);
      part.forEach((row, j) => {
        for (let u = 0; u < row.length; u++) {
          const shift = Math.round((x + u - 7.5) * spread * (2 - j) * .093);
          dot(x + u + shift, y + j - Math.round(spread), row[u]);
        }
      });
    });
    if (k >= 30 && k < 56) {
      const age = k - 30;
      const x = 11 + Math.round(age * .11);
      const y = 9 + Math.round(age * .16 - 1.6 * Math.sin(age * .24));
      const a = age * .29;
      dot(x, y, "O");
      dot(x + Math.round(Math.cos(a)), y + Math.round(Math.sin(a)), "I");
      dot(x - Math.round(Math.sin(a)), y + Math.round(Math.cos(a)), "I");
    }
    return canvas;
  };
})();
return pinecone_8bit;
},
function(){
const handplane_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff2ce", T: "#ea9647", A: "#acbfe0", C: "#daeaff",
    H: "#733828", J: "#aa5128", O: "#ca7026", I: "#ffdf9e",
    W: "#fffefd"
  };
  const plane = [
    "....AC........",
    "..HH.AC.......",
    ".HHHH.AC......",
    ".H.JH.AC......",
    "...JH..AC..OO.",
    "..HJJJJAC.HTTO",
    "..HJJJH.AC.HH.",
    ".JIIIIIIIIIIIJ",
    "JTTTTTTTTTTTTJ",
    "JOOOOOOOOOOOOJ",
    "WWWWCCCCCCCCCC"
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
    const k = (frame + 27) % 48;
    const stroke = Math.max(0, Math.min(1, (k - 4) / 22, (46 - k) / 8));
    const shift = Math.round(2 * stroke);
    paint(plane, shift, 3);
    const end = Math.round(70 * Math.max(0, Math.min(1, (k - 4) / 24)));
    const start = Math.max(0, (k - 32) * 7);
    const curl = [[8,10],[8,9],[9,8],[9,7],[10,6],[11,6],[12,5],[12,4],
      [12,3],[11,2],[10,2],[9,2],[8,3],[8,4],[9,5],[10,5],[10,4]];
    for (let j = Math.floor(start / 4); j < Math.round(end / 70 * curl.length); j++) {
      const [x, y] = curl[j];
      dot(x + shift, y, j < 4 ? "T" : "F");
    }
    return canvas;
  };
})();
return handplane_8bit;
},
function(){
const criticalgem_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", W: "#fffefd", Y: "#fff28a", C: "#daeaff",
    B: "#59587b", R: "#f43c49", P: "#ff8980", M: "#7e1933",
    E: "#bf1c39"
  };
  const target = [
    "......R......",
    ".....RPR.....",
    "....RPMRR....",
    "...RPMRMRE...",
    "..RWMRYRMRE..",
    ".RWMRYYYRMRE.",
    "RRMRYYEYYRMEE",
    ".ERMRYYYRMEE.",
    "..ERMRYRMEE..",
    "...ERMRMEE...",
    "....ERMEE....",
    ".....EEE.....",
    "......E......"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = (frame + 14) % 48;
    const hit = Math.max(0, Math.min(1, (k - 12) / 5, (42 - k) / 13));
    const shift = Math.round(2 * hit);
    target.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const side = x + y < 12 ? -1 : 1;
        const edge = shift && (x + y === 11 || x + y === 12);
        if (row[x] !== ".") dot(x + 2 + side * shift, y + 2 + side * Math.round(hit), edge ? "Y" : row[x]);
      }
    });
    if (k >= 14 && k <= 25) {
      const pulse = Math.round(1.4 * Math.sin((k - 14) * Math.PI / 11));
      for (let j = 0; j < 8; j++) {
        const a = j * Math.PI / 4 + .2;
        for (let i = 2; i < 8; i++) {
          const x = 8 + Math.round((i + pulse) * Math.sin(a));
          const y = 8 - Math.round((i + pulse) * Math.cos(a));
          dot(x, y, i > 5 ? "G" : "Y");
        }
      }
      dot(6 - pulse, 8, "W", 5 + pulse * 2);
      dot(8, 6 - pulse, "W", 1, 5 + pulse * 2);
    }
    if (k >= 6 && k <= 17) {
      const head = Math.round((k - 6) * 2.24);
      for (let y = Math.max(0, head - 15); y <= Math.min(16, head); y++) {
        if (y < 15) dot(15 - y, y, "C");
        if (y > 1 && y < 15) dot(17 - y, y, "B");
        dot(16 - y, y, "W");
      }
    }
    return canvas;
  };
})();
return criticalgem_8bit;
},
function(){
const pipette_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#3bd7bf", z: "#9cffe7", Z: "#10959a", Q: "#0b5263",
    W: "#fffefd", b: "#2a56ae", c: "#258ee8", a: "#202e63",
    S: "#8893b6", B: "#59587b", C: "#daeaff", A: "#acbfe0"
  };
  const sample = [
    "...XXXX...",
    ".XXWWXXXX.",
    "XXzzXXXXZZ",
    "ZXXXXXXXXZ",
    ".QZZZZZZQ.",
    "...QQQQ..."
  ];
  const tube = [
    ".........bb.",
    "........bcba",
    ".......bcbaa",
    "....S.bbaaa.",
    "....BSbaaa..",
    "...CWBSSa...",
    "..CWWABSB...",
    ".CWWAA..S...",
    "CWWAA.......",
    "AWAA........",
    "BA.........."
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
    const k = (frame + 30) % 54;
    const y = Math.round(3 * Math.max(0, Math.min(1, (k - 2) / 7, (30 - k) / 8)));
    paint(sample, 0, 10);
    paint(tube, 4, y);
    const fill = Math.round(6 * Math.max(0, Math.min(1, (k - 9) / 10, (42 - k) / 9)));
    for (let j = 0; j < fill; j++) {
      dot(4 + j, y + 9 - j, "Z");
      dot(5 + j, y + 9 - j, "X");
      if (j > 0) dot(4 + j, y + 8 - j, "z");
    }
    if (k >= 35 && k < 45) {
      const v = 10 + Math.round((k - 35) ** 2 / 35);
      dot(4, v, "Q", 1, 2);
      dot(4, v, "X");
      dot(3, v, "W");
    }
    if (k >= 45 && k < 51) dot(3, 12, "z", 3);
    return canvas;
  };
})();
return pipette_8bit;
}
]);
