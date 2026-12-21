window.pixelBatch("461-8bit",[
function(){
const archaeologist_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", G: "#ffbf2f", I: "#ffdf9e", T: "#ea9647",
    J: "#aa5128", H: "#733828", O: "#ca7026", t: "#ffdab3",
    D: "#453049", K: "#251728", W: "#fffefd", B: "#59587b"
  };
  const scholar = [
    "....III....",
    "..IIITITT..",
    "..TIITGTT..",
    ".JJJJHHJJO.",
    "TTTTTTTTTTT",
    ".OJtDDttDD.",
    ".OJDWKDDWKD",
    ".JJtDDttDD.",
    "..Jtttttt..",
    ".WWJWWWJW..",
    ".WWJOOOJW..",
    ".WWJOOOJW..",
    ".WWJJJJJW..",
    "..HHHHHHH..",
    "..JJ..JJ...",
    "..HHH.HHH.."
  ];
  const urn = [
    "..TTTT..",
    "...HH...",
    "..JJJJ..",
    ".OOOOOO.",
    "TOOOOOOJ",
    "TJJJJJJJ",
    "tJJJJJJt",
    "ttHHHHtt",
    "..JJJJ.."
  ];
  const brush = [
    "WWtt.......",
    ".WttHHHHBII",
    "..tt....BII"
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
    const k = (frame + 20) % 60;
    const u = Math.max(0, Math.min(1, (k - 4) / 26, (60 - k) / 9));
    paint(scholar, 0, 0);
    paint(urn, 9, 8);
    for (let i = 0; i < Math.ceil(6 * u); i++) {
      dot(10 + i, 12 + Number(i === 2 || i === 3), "G");
    }
    const sweep = k < 36 ? Math.sin(k * Math.PI / 6) : 0;
    brush.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = 2 + i + Math.round(.65 * sweep - u);
        const y = 10 + j + Math.round((i - 3) * .2 * (sweep + u));
        dot(x, y, row[i]);
      }
    });
    if (k > 29 && k < 42) {
      dot(13, 11, "Y", 1, 3);
      dot(12, 12, "Y", 3);
    }
    return canvas;
  };
})();
return archaeologist_8bit;
},
function(){
const bellfairy_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", G: "#ffbf2f", a: "#202e63", p: "#ff90b5",
    u: "#ffcedc", K: "#251728", r: "#de4180", W: "#fffefd",
    C: "#daeaff", Y: "#fff28a"
  };
  const bell = [
    ".cc....cc.",
    ".cccGGccc.",
    ".accGGcca.",
    "..aappaa..",
    "..puuupp..",
    ".ppuuuppp.",
    ".pppKpppK.",
    ".pppppppp.",
    "rrrrrrrrrr",
    ".rppKKppr.",
    "..rpKKpr..",
    "...rpKr..."
  ];
  const wing = [
    "W....",
    "WW...",
    "WWW..",
    ".CWW.",
    ".WCWW",
    "..CC."
  ];
  const tone = [
    ".G",
    "YG"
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
    const t = frame % 48, a = t * Math.PI / 24;
    const x = 1 + Math.round(.65 * Math.sin(a)), y = 1 + Math.round(.65 * Math.cos(2 * a));
    for (const side of [-1, 1]) {
      wing.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const dy = Math.round((4 - i) * .42 * Math.sin(6 * a));
          dot(x + (side < 0 ? i : 14 - i), y + 3 + j + dy, row[i]);
        }
      });
    }
    bell.forEach((row, j) => {
      const lean = Math.round(.14 * (3 - j) * Math.sin(2 * a));
      paint([row], x + 3 + lean, y + j);
    });
    const age = t % 24;
    if (age >= 3 && age < 21) {
      const dir = t < 24 ? 1 : -1;
      paint(tone, 7 + dir * Math.round(age * .31), 13 + Math.round(1.5 * Math.sin(age / 4)));
    }
    return canvas;
  };
})();
return bellfairy_8bit;
},
function(){
const shiba_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffdf9e", O: "#ca7026", F: "#fff2ce", K: "#251728",
    M: "#7e1933", H: "#733828", T: "#ea9647", p: "#ff90b5"
  };
  const curl = [
    ".IIII.",
    "IOOOOI",
    "OOFFOO",
    "OOF.IO",
    ".IOOOO",
    "..IOOO"
  ];
  const dog = [
    ".....O......O.",
    ".....OO....OO.",
    "....OIOOOOOIO.",
    "....OOOOOOOOO.",
    "...OOOFOOOOFO.",
    "...OOOKOFFOKOF",
    "....IIFFFKFFFF",
    ".....IFFFMFF..",
    "....OOMMMM....",
    "....OOIFFF....",
    "...OOOIIFFF...",
    "...OOOIIFHF...",
    "..OOOOOIFHF...",
    "..OOOOOIFHF...",
    "..OOTTIIFFFF..",
    "...TTTT.FFFF.."
  ];
  const rest = [
    ".OT.",
    ".TT.",
    ".FF.",
    ".FF.",
    ".FFF"
  ];
  const half = [
    ".OO..",
    "..TT.",
    "..FFF",
    "...FF"
  ];
  const paw = [
    "OTTTFF",
    ".TTFFF"
  ];
  const tongue = [
    "pp",
    ".p"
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
    const t = frame % 60, k = (t + 24) % 60;
    const reach = Math.min(1, Math.max(0, (k - 6) / 14), Math.max(0, (52 - k) / 12));
    const wag = (.18 + reach * .34) * Math.sin(t * Math.PI / 6);
    curl.forEach((row, j) => paint([row], 1 + Math.round((3 - j) * .7 * wag), 7 + j));
    paint(dog, 0, 0);
    const stage = Math.round(2 * reach);
    paint([rest, half, paw][stage], 8 + stage, 10 - Number(stage === 2));
    if (k >= 18 && k < 43) paint(tongue, 9, 7 + Math.round(.6 * Math.sin(t * Math.PI / 5)));
    return canvas;
  };
})();
return shiba_8bit;
},
function(){
const waterflask_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", S: "#8893b6", d: "#64ceff", W: "#fffefd",
    O: "#ca7026", H: "#733828", U: "#4db349", N: "#237942",
    T: "#ea9647", G: "#ffbf2f", X: "#3bd7bf", V: "#154336",
    C: "#daeaff"
  };
  const upright = [
    "....OOOOO..",
    "..OO.....O.",
    ".O......SSS",
    "O.HUUNNNNSO",
    "O.UNOTUNNNO",
    "OUNNNOTNNNN",
    "ONNNNGXGNNN",
    ".NNNNGXGNNN",
    ".NNNNNNTONN",
    "..NNNNNNTO.",
    "...VVVVVV.."
  ];
  const tilted = [
    "....OOOOO...",
    "..OO.....O..",
    ".O.HTNNNN.O.",
    "O.UUTUNNNN..",
    "O.UNOTNNNNSS",
    "ONNNNGXGNNNS",
    "ONNNNGXGNNNO",
    ".NNNNNTNNNN.",
    ".NNNNNNTNN..",
    "..VVVVVVV...",
    "....VVV....."
  ];
  const pouring = [
    "...OOOOO.....",
    "..OHUUNNNO...",
    ".O.HUUNNNNO..",
    "O.NHTUNNNNN..",
    "O.NNGXGNNNN..",
    "ONNNGXGNNNNSS",
    "ONNNTNNNNNNS.",
    ".NNNHTNNNNO..",
    ".NNNHTNNNN...",
    "..VVHTVVV....",
    "....VVV......"
  ];
  const lid = [
    "WCA",
    "ASS"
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
    const k = (frame + 28) % 72;
    const pour = Math.max(0, Math.min(1, (k - 13) / 14, (55 - k) / 12));
    const loose = Math.max(0, Math.min(1, (k - 4) / 10, (66 - k) / 10));
    const stage = Math.round(2 * pour);
    paint([upright, tilted, pouring][stage], 0, 2);
    const x = [10, 11, 12][stage], y = [4, 6, 7][stage];
    const px = 9 + Math.round(3 * loose), py = 2 + Math.round((y + 2) * loose);
    for (let i = 0; i < 5; i++) {
      const u = i / 5;
      const v = Math.round(y + (py - y) * u);
      dot(x + Math.round(u * (px - x) + loose * Math.sin(Math.PI * u)), v, i % 2 ? "A" : "S");
    }
    paint(lid, px, py);
    for (const start of [26, 34]) {
      const h = k - start;
      if (h < 0 || h > 10) continue;
      const x = 13 + Math.round(2 * Math.sin(h * .15)), y = 9 + Math.round(.05 * h * h);
      dot(x, y, "d");
      dot(x, y - 1, "W");
    }
    return canvas;
  };
})();
return waterflask_8bit;
},
function(){
const lollipop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", R: "#f43c49", C: "#daeaff", c: "#258ee8",
    d: "#64ceff", b: "#2a56ae"
  };
  const stick = [
    ".......W",
    "......WC",
    ".....WC.",
    "....WC..",
    "...WC...",
    "..WC....",
    ".WC.....",
    "WC......"
  ];
  const ribbon = [
    ".cc...d",
    "ccdc.dc",
    ".ccddc.",
    "....bc.",
    "....bcc",
    ".....bc"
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
    const a = frame % 48 * Math.PI / 24;
    paint(stick, 0, 8);
    for (let j = -5; j <= 5; j++) {
      for (let i = -5; i <= 5; i++) {
        const r = Math.hypot(i, j);
        if (r > 5.45) continue;
        const spiral = Math.sin(Math.atan2(j, i) - a - 1.88 * r);
        dot(10 + i, 5 + j, r > 4.7 || spiral > .05 ? "R" : "W");
      }
    }
    dot(7, 2, "W", 2);
    dot(7, 3, "W");
    ribbon.forEach((row, j) => {
      const dx = Math.round(.24 * (j - 2) * Math.sin(3 * a));
      paint([row], 1 - dx, 9 + j);
    });
    return canvas;
  };
})();
return lollipop_8bit;
},
function(){
const seaplane_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", d: "#64ceff", W: "#fffefd", G: "#ffbf2f",
    R: "#f43c49", D: "#453049", Q: "#0b5263", A: "#acbfe0",
    P: "#ff8980", M: "#7e1933", B: "#59587b", C: "#daeaff"
  };
  const plane = [
    "...RRRRRRRRRR..",
    "....D.D..QQ.D..",
    "RR..D.D.QdddD..",
    "WWR.D.DRRRRRRA.",
    ".RRWWRRRRRRRRA.",
    "...RPPPPPPPRR..",
    "...MMMMMMMM....",
    "....B...D..B...",
    "....B..CCCCCCCB",
    "....B..B.......",
    "...ACCCCCCBA..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60, k = (t + 19) % 60;
    const fly = Math.max(0, Math.min(1, (k - 11) / 21, (55 - k) / 15));
    const dy = Math.round(3 * fly);
    plane.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const pitch = Math.round(.13 * fly * (i - 6));
        dot(i, 4 + j - dy - pitch, row[i]);
      }
    });
    const x = 15 - Math.round(fly), y = 8 - dy - Math.round(fly);
    const spin = Math.cos(t * Math.PI / 3);
    const radius = Math.round(3 * Math.abs(spin));
    dot(x, y - radius, "K", 1, 2 * radius + 1);
    dot(x - 1, y, "B");
    dot(x, y, "G");
    if (fly < .68) for (let i = 0; i < 7; i++) {
      const age = (k + i * 3) % 12;
      const v = 15 - Math.round(2 * Math.sin(age * Math.PI / 12)) + i % 2;
      dot(4 + Math.round((i - age) * .31), v, age % 2 ? "W" : "d");
    }
    return canvas;
  };
})();
return seaplane_8bit;
},
function(){
const snowdrop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", W: "#fffefd", N: "#237942", U: "#4db349",
    L: "#adec55", A: "#acbfe0", S: "#8893b6"
  };
  const stem = [
    ".........NNN.",
    ".......NU...N",
    "......NU....N",
    ".....NU......",
    ".....NU......",
    ".....NU......",
    "N....NU......",
    ".LN..NU......",
    ".NL..NU......",
    "..NL.NU..NU..",
    "..NL.NU.NU...",
    "...NLNUUL....",
    "...NLLUL.....",
    "....NULN.....",
    ".....NN......",
    ".....N......."
  ];
  const flower = [
    "..UU..",
    ".NUUN.",
    ".WWWW.",
    "WWNNWW",
    "WWLLWW",
    "W.LL.W",
    "W....W"
  ];
  const snow = [
    "WCC",
    ".AS"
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
    const recoil = t >= 12 ? Math.sin((t - 12) * Math.PI / 9) * (60 - t) / 48 : 0;
    const gap = Math.max(0, Math.min(1, (t - 11) / 8, (53 - t) / 8));
    paint(stem, 0, 0);
    flower.forEach((row, j) => {
      const dx = -Math.round(.34 * recoil * (j - 1));
      const spread = Math.round(.28 * Math.max(0, j - 1) * gap);
      paint([row], 9 + dx, j + 2);
      if (j >= 3) {
        dot(11 + dx - spread, 2 + j, "C");
        dot(12 + dx + spread, 2 + j, "W");
      }
    });
    if (t < 13 || t >= 53) paint(snow, 11, 9);
    else if (t < 25) {
      const age = t - 12;
      const x = 11 + Math.round(age / 7), y = 9 + Math.round(age * age * .034);
      paint(snow, x, y);
      dot(x - 1, y + 1, "C");
    }
    return canvas;
  };
})();
return snowdrop_8bit;
},
function(){
const pocketradio_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", S: "#8893b6", B: "#59587b", D: "#453049",
    X: "#3bd7bf", A: "#acbfe0", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", K: "#251728", I: "#ffdf9e", F: "#fff2ce",
    C: "#daeaff"
  };
  const radio = [
    "...............B",
    "..............S.",
    ".............S..",
    "............S...",
    "..JJJ......S....",
    ".OTTTTTTTTTTTTO.",
    "OTTKKKKTTTTTTTTO",
    "OTKKKKKKTIFFFFTO",
    "OTKKKKKKTIFFFFTO",
    "OTKKKKKKTTTTTTTO",
    "OTKKKKKKTJJJJJTO",
    "OTKKKKKKTJJJJJTO",
    "OTTKKKKTTJJJJJTO",
    "OTTTTTTTTTTTTTTO",
    ".JOOOOOOOOOOOOJ.",
    "..JJJJJJJJJJJJ.."
  ];
  const knob = [
    ".AA.",
    "ACCS",
    "ASSS",
    ".SS."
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
    const tune = Math.min(1, Math.max(0, (k - 3) / 20), Math.max(0, (58 - k) / 12));
    paint(radio, 0, 0);
    dot(9 + Math.round(4 * tune), 7, "R", 1, 2);
    paint(knob, 10, 10);
    const angle = 2.3 * tune - 1.15;
    dot(11 + Math.round(1.5 * Math.sin(angle)), 12 - Math.round(1.6 * Math.cos(angle)), "D");
    if (k > 20 && k < 46) {
      const age = (k - 21) % 12;
      for (let i = 0; i < 3; i++) {
        if (age <= i * 2) continue;
        dot(4 + i * 2, 3 - i, "X", 2);
        dot(6 + i * 2, 4 - i, "X");
      }
      dot(4, 9, "D", 2, 2);
      if (age < 6) dot(4, 9, "B", 2);
    }
    return canvas;
  };
})();
return pocketradio_8bit;
},
function(){
const tugmeter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", G: "#ffbf2f", S: "#8893b6", U: "#4db349",
    R: "#f43c49", a: "#202e63", z: "#9cffe7", X: "#3bd7bf",
    c: "#258ee8", Z: "#10959a", K: "#251728", C: "#daeaff"
  };
  const meter = [
    ".....SSSSSS.....",
    "...SSGGGGGGSS...",
    "..SUUGGGGGGRRS..",
    ".SUUUaaaaaaRRRS.",
    ".SUUaaaaaaaaRRS.",
    "SUUaaaaaaaaaaRRS",
    "SUUaaaaaaaaaaRRS",
    "SUUaaaaaaaaaaRRS",
    "SSSSSSSSSSSSSSSS"
  ];
  const fish = [
    "....zXX..",
    "c..XXXZX.",
    "ccXXXZXKX",
    "c..ZZCCC.",
    "....ZZ..."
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
    const k = (frame + 32) % 60;
    const tension = Math.min(1, Math.max(0, k / 17), Math.max(0, (31 - k) / 10));
    const angle = -.88 + tension * 2.14 + (k < 31 ? .17 * Math.sin(k * 1.7) : 0);
    paint(meter, 0, 0);
    for (let j = 1; j <= 6; j++) {
      dot(8 + Math.round(j * Math.sin(angle)), 7 - Math.round(j * Math.cos(angle)), "W");
    }
    dot(7, 6, "G", 2, 2);
    const hop = Math.min(1, Math.max(0, (k - 31) / 16));
    const y = 11 - Math.round(2.5 * Math.sin(hop * Math.PI));
    fish.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(3 + i, y + j - Math.round(.34 * (i - 4) * Math.sin(2 * Math.PI * hop)), row[i]);
      }
    });
    if (k >= 31 && k <= 41) {
      dot(3, 4, "W", 3);
      dot(4, 3, "W", 1, 3);
    }
    return canvas;
  };
})();
return tugmeter_8bit;
},
function(){
const chatpin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", W: "#fffefd", C: "#daeaff", R: "#f43c49",
    P: "#ff8980", S: "#8893b6"
  };
  const chat = [
    "...WWWWWWWW...",
    ".WWWWWWWWWWWW.",
    "WWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWW",
    ".WWWWWWWWWWWW.",
    ".WWWWWWWWWWWW.",
    "..CWWWWWWWWC..",
    "..WWWWCCCCC...",
    "..WW..........",
    "..W..........."
  ];
  const pin = [
    "....R...",
    "...RPR..",
    "....RRR.",
    ".RRRR.RR",
    "..RRRR.R",
    "...RRR..",
    "..S.RR..",
    ".S......",
    "S......."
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
    const k = (frame + 21) % 54;
    const d = Math.round(2 * Math.max(0, Math.min(1, (13 - k) / 5), Math.min(1, (k - 42) / 7)));
    const wobble = k >= 13 && k < 35 ? .24 * Math.sin((k - 13) * Math.PI / 5) * (35 - k) / 22 : 0;
    chat.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const shift = Math.round((i - 6) * wobble);
        dot(i, 4 + j + Math.min(11 - j, shift), row[i]);
      }
    });
    paint(pin, 6 + d, 2 - d);
    if (k >= 13 && k < 18) {
      dot(5, 10, "Y", 3);
      dot(6, 9, "Y", 1, 3);
    }
    return canvas;
  };
})();
return chatpin_8bit;
}
]);
