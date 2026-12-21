window.pixelBatch("171-8bit",[
function(){
const violinist_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", H: "#733828", J: "#aa5128",
    R: "#f43c49", B: "#59587b", O: "#ca7026", t: "#ffdab3",
    P: "#ff8980", I: "#ffdf9e", W: "#fffefd"
  };
  const player = [
    ".....DDDD.....",
    ".HHHDDDDDD....",
    "HHHDDHHDDDD...",
    "HHDDDDtttDD...",
    ".DDDDtttttt...",
    "..DDttKttKt...",
    "..DDtPPtttt...",
    "...DDttttt....",
    "...DDRWRDDDD..",
    "..DDDRRRDDDDDD",
    ".DDDDDWWDDD...",
    ".DDDDWWDDDD...",
    "..DDDDDDDDDD..",
    "...KKK..KKK...",
    "..BBB...BBB...",
    "..KKKK..KKKK.."
  ];
  const violin = [
    "...OO....J",
    ".OOJOOJJJJ",
    "OOIOOHHHHH",
    ".JOOJJtt..",
    "..JJJ....."
  ];
  const bow = [
    "..........K",
    ".........KI",
    ".......KKI.",
    "......KI...",
    "....KKI....",
    "...KI......",
    "..KI.......",
    "Btt........",
    "DB........."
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
    const stroke = Math.sin(t * Math.PI / 10);
    paint(player, 0, 0);
    paint(violin, 6, 6);
    paint(bow, 3 + Math.round(1.45 * stroke), 5 - Math.round(stroke));
    return canvas;
  };
})();
return violinist_8bit;
},
function(){
const sandworm_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", O: "#ca7026", T: "#ea9647", J: "#aa5128",
    E: "#bf1c39", I: "#ffdf9e", M: "#7e1933", m: "#981859",
    F: "#fff2ce", G: "#ffbf2f", Y: "#fff28a"
  };
  const body = [
    "....TTTTOOO.",
    "..TOOOOOOOOJ",
    ".OOJJJOOOOJ.",
    ".OOOOOJJJJ..",
    "OOJJOOOOO...",
    ".OOOJJJJJ...",
    "JOOOOOOJ....",
    "OJJJJJJJ....",
    "JOOOOOOJ....",
    ".JJJJJJJ....",
    ".OOOOOO....."
  ];
  const gullet = [
    ".....EEEE...",
    "...TEIFEFIE.",
    "..TTEKIKKIFE",
    ".TTOIIKKKKKM",
    ".TTOEKKKKKKI",
    "OTTOIImmmKIE",
    "OOTOMImmmKME",
    ".JOOEIKIKIIE",
    "..JJOEFFIEE.",
    "....JOOOO..."
  ];
  const dune = [
    "..GG....GG....",
    ".GYGGGGGGGGG..",
    "GGGGGGGYYGGGGG",
    "..OOOOOOOOOO.."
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
    const t = frame % 44;
    const rear = Math.max(0, Math.sin(t * Math.PI / 22));
    body.forEach((row, j) => {
      const dx = Math.round((10 - j) * rear / 4);
      for (let i = 0; i < row.length; i++) dot(i + 2 - dx, j + 4, row[i]);
    });
    const c = Math.cos(-0.27 * rear), s = Math.sin(-0.27 * rear);
    const cx = 9 - Math.round(1.5 * rear);
    const cy = 6 - Math.round(0.65 * rear);
    for (let y = 0; y < 13; y++) {
      for (let x = 0; x < 16; x++) {
        const u = Math.round((x - cx) * c + (y - cy) * s);
        const v = Math.round((y - cy) * c - (x - cx) * s);
        const ink = gullet[5 + v]?.[5 + u];
        if (ink) dot(x, y, ink);
      }
    }
    paint(dune, 1, 12);
    if (t > 12 && t < 29) {
      const k = t - 12;
      for (let i = 0; i < 7; i++) {
        const h = Math.round(k * (17 - k) * (i % 3 + 1) / 70);
        const x = 2 + Math.round(1.6 * i + (i - 3) * k / 24);
        dot(x, 14 - h, i % 2 ? "T" : "G");
      }
    }
    return canvas;
  };
})();
return sandworm_8bit;
},
function(){
const koala_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#59587b", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", P: "#ff8980", K: "#251728", J: "#aa5128",
    H: "#733828", U: "#4db349", L: "#adec55"
  };
  const branch = [
    "............JUUU",
    "...........JULU.",
    "...........JU...",
    "..........JH....",
    "..........JH....",
    ".........JJH....",
    ".........JH.....",
    ".........JH.....",
    "........JJH.....",
    "........JH......",
    "........JH......",
    ".......JJH......",
    "...HHHHJJH......",
    ".HJJJJJJH.......",
    "HHHHH.JJH.......",
    "......JH........"
  ];
  const body = [
    "...SAAA.....",
    "..AAACCAAAS.",
    ".AAACCAAAAAB",
    ".AAACCSSSB..",
    ".SAAAABSS...",
    "..SAABBSAAS.",
    "...SSS.BBBB."
  ];
  const head = [
    ".SSS..AAA.SS.",
    "SACAAAAAAAASS",
    "ACPPAACAAAAPC",
    "SPPPAACAAASPS",
    ".SSBAAAKKWAS.",
    "...SAPWKKWW..",
    "....SCCKKWW..",
    ".....SSCCC..."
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
    const t = frame % 64;
    const doze = Math.max(0, Math.sin((t - 8) * Math.PI / 48));
    const y = 1 + Math.round(doze);
    paint(branch, 0, 0);
    paint(body, 1, 6);
    head.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const nod = Math.round((i - 6) * 0.12 * doze);
        dot(i, y + j + nod, row[i]);
      }
    });
    for (const x of [5, 10]) {
      dot(x - (x === 5 && doze > 0.3 ? 1 : 0), y + 4 + Math.round((x - 6) * 0.12 * doze), "K", doze > 0.3 ? 2 : 1, doze > 0.3 ? 1 : 2);
    }
    return canvas;
  };
})();
return koala_8bit;
},
function(){
const drum_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", I: "#ffdf9e", F: "#fff2ce", D: "#453049",
    R: "#f43c49", M: "#7e1933", G: "#ffbf2f", T: "#ea9647"
  };
  const drum = [
    "....FFFFFFFF....",
    "..FFWWWWWWWWFF..",
    ".FFWWWWWWWWWWFF.",
    "IFFWWWWWWWWWWFFI",
    "DIIFFFFFFFFFFIID",
    ".DDGIIIIIIIIGDD.",
    ".RRDDGDDDDGDDRM.",
    ".RRRRRRRRRRRRRM.",
    ".RRRRRRRRRRRRRM.",
    ".MGRRRRRRRRRRGM.",
    "..DDDGDDDDGDDD..",
    "....DDDDDDDD...."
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
    const t = frame % 24;
    const strike = t % 12;
    const hit = strike === 3 || strike === 9;
    paint(drum, 0, hit ? 4 : 3);
    for (const side of [1, -1]) {
      const swing = (1 + side * Math.sin(t * Math.PI / 6)) / 2;
      const angle = 0.81 * swing - 0.05;
      const grip = side === 1 ? 0 : 15;
      const lift = 1 + Math.round(swing);
      for (let i = 0; i <= 7; i++) {
        const x = grip + side * Math.round(i * Math.cos(angle));
        const y = lift + Math.round(i * Math.sin(angle));
        dot(x, y - 1, i < 2 ? "M" : "I");
        dot(x, y, i < 2 ? "M" : "T");
      }
    }
    return canvas;
  };
})();
return drum_8bit;
},
function(){
const watermelon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", P: "#ff8980", K: "#251728", F: "#fff2ce",
    E: "#bf1c39", U: "#4db349", N: "#237942", L: "#adec55"
  };
  const slice = [
    ".......RR.......",
    "......PRRR......",
    "......PRRR......",
    ".....PRRKRR.....",
    "....PRRRRRRR....",
    "...PRRKRRRRRR...",
    "..PRRRRRRRKRRR..",
    "..RRRRRRRRRRRR..",
    ".PRRKRRKRRRRRRP.",
    "NFERRRRRRRRRREFN",
    ".NLFFEEEEEEFFLN.",
    "..NUULLFFLLUUN..",
    "....NNNUUNNN....",
    "......NNNN......"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const eaten = t >= 14 && t <= 41;
    const bounce = [0, 1, 3, 2, 0, -1, 0][t - 14] || 0;
    slice.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (eaten && Math.hypot(x - 11, y - 3.3) < (t === 14 ? 1.5 : 2.55)) continue;
        dot(x, y + 1 + Math.sign(bounce), eaten && x >= 8 && y <= 6 && row[x] === "K" ? "R" : row[x]);
      }
    });
    if (t >= 16 && t < 23) {
      const k = t - 16;
      const dx = Math.round(k / 3);
      dot(11 + dx, 4 - Math.round(k * (6 - k) / 7), "R");
      dot(10 + dx, 2 - Math.round(k * (6 - k) / 9), "P");
    }
    return canvas;
  };
})();
return watermelon_8bit;
},
function(){
const rocket_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", W: "#fffefd", A: "#acbfe0", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", B: "#59587b",
    G: "#ffbf2f", o: "#ff6b22", Y: "#fff28a"
  };
  const hull = [
    "...........RRR",
    "........WWRRRR",
    ".......WWWWRRR",
    ".....WWWWWWARR",
    "...RRWWaccWWAR",
    ".RRRWWacddcWAA",
    "RRRWWWaccccWA.",
    "...WWWWabbAA..",
    "..BWWRRRAAAR..",
    "..BBRRRAAARR..",
    "...RRRBBARR...",
    "...R....RR....",
    "........R....."
  ];
  const flame = [
    "...o..",
    "..oYY.",
    ".oYYGo",
    ".oGGo.",
    "oGo...",
    "o....."
  ];
  const jet = [
    ".....o..",
    "....oYY.",
    "..ooYYY.",
    ".oGGYYGo",
    "..oGGo..",
    ".oGGo...",
    ".oo.....",
    "o......."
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
    const thrust = Math.sin(t * Math.PI / 32) ** 2;
    const x = Math.round(thrust);
    const trail = Math.round(6 * thrust) + (t % 4 === 1 ? 1 : 0);
    if (trail > 3) paint(jet, 0, 8);
    else paint(flame, 1, 9);
    if (trail === 1 || trail === 3) dot(0, 15, "G");
    if (trail === 5 || trail === 7) dot(1, 15, "o", 1, 1);
    paint(hull, 1 + x, 1 - x);
    return canvas;
  };
})();
return rocket_8bit;
},
function(){
const seashell_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    p: "#ff90b5", u: "#ffcedc", r: "#de4180", g: "#7241b1",
    m: "#981859", W: "#fffefd", C: "#daeaff", Y: "#fff28a",
    z: "#9cffe7", d: "#64ceff", i: "#cbb7ff", F: "#fff2ce"
  };
  const lid = [
    "......puup......",
    "...uppuFFuppu...",
    "..puupuuuupuup..",
    "ppuuuruuuuruuupp",
    "pupppruuuurpppup",
    "rurpppruurppprur",
    "rurppprpprppprur",
    "rrurpprpprpprurr",
    ".rrurrrpprrrurr.",
    "..rrummrrmmurr..",
    "....rrrrrrrr...."
  ];
  const bowl = [
    "....mmmmmmmm....",
    "..rrggggggggrr..",
    ".rrggggggggggrr.",
    "rrggggggggggggrr",
    ".rrmmmmmmmmmmrr.",
    "..rrrrrrrrrrrr.."
  ];
  const pearl = [
    "..WWWW..",
    ".WWWWWC.",
    "WWWWWWCC",
    "WWWWWWCz",
    "iWWWWCCz",
    ".iCCCCz.",
    "..iiii.."
  ];
  const lip = [
    "rup..........pur",
    ".upppppuupppppu.",
    "..rrpppppppprr..",
    "....rrrrrrrr...."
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
    const age = (t + 27) % 60;
    const open = Math.min(1, Math.max(0, Math.min(age - 5, 54 - age) / 11));
    const h = Math.round(6 + 5 * open);
    for (let y = 0; y < h; y++) {
      const row = lid[Math.floor(y * lid.length / h)];
      for (let x = 0; x < row.length; x++) dot(x, 11 - h + y, row[x]);
    }
    paint(bowl, 0, 9 - Math.round(open));
    const rise = Math.round(6 * (1 - open));
    pearl.forEach((row, j) => {
      if (j + rise > 6) return;
      for (let i = 0; i < row.length; i++) dot(4 + i, 6 + j + rise, row[i]);
    });
    paint(lip, 0, 12);
    if (age >= 18 && age <= 40) {
      const step = age - 18;
      const x = 5 + Math.round(step * 5 / 22);
      const hue = "pYzdi"[Math.floor(step / 5)];
      dot(x - 1, 8, hue, 3);
      dot(x, 7, hue, 1, 3);
      dot(x, 8, "W");
      if (step > 5 && step < 15) dot(9, 10, "W");
    }
    return canvas;
  };
})();
return seashell_8bit;
},
function(){
const trap_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", B: "#59587b", S: "#8893b6", K: "#251728",
    D: "#453049", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", Y: "#fff28a"
  };
  const stone = [
    "..CCCCCCCCCCCCC..",
    ".AAAAAAAAAAAAAAA.",
    ".AKKKAAKKKAAKKKA.",
    "ADKKKDDKKKDDKKKDA",
    "AACCCCCCCCCCCCCAA",
    "SSSSSSSSSSSSSSSSS",
    "BBBBBBDMMMDBBBBBB",
    ".DDDDDDDDDDDDDDD."
  ];
  const spike = [
    "..W..",
    "..W..",
    "..W..",
    ".WAB.",
    ".WAB.",
    ".WAB.",
    ".WAB.",
    "WWABB",
    "WWABB",
    "WWABB",
    "AAABB"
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
    const age = (t + 24) % 48;
    paint(stone, 0, 8);
    const lift = age < 18 ? 0 : age < 22 ? (age - 17) * 8 : Math.max(0, 32 - Math.max(age - 31, 0) * 4);
    if ((age < 18 && age % 6 < 3) || (age >= 18 && age < 31)) {
      dot(6, 14, "R", 5);
      dot(7, 14, "Y", 3);
    }
    if (lift) {
      const offset = Math.round((32 - lift) * 11 / 32);
      for (const x of [1, 6, 11]) {
        spike.forEach((row, j) => {
          if (j + offset > 10) return;
          for (let i = 0; i < row.length; i++) dot(x + i, j + offset, row[i]);
        });
      }
    }
    return canvas;
  };
})();
return trap_8bit;
},
function(){
const postbox_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff8980", R: "#f43c49", M: "#7e1933", E: "#bf1c39",
    K: "#251728", B: "#59587b", Y: "#fff28a", D: "#453049",
    C: "#daeaff", S: "#8893b6", W: "#fffefd"
  };
  const box = [
    "....RRRR....",
    "..RRPPRRRR..",
    ".RRRRRRRRRR.",
    "ERRRRRRRRRRE",
    ".MMMMMMMMMM.",
    ".RKKKKKKKKR.",
    ".RKKKKKKKKR.",
    ".RRRRRRRRRE.",
    ".RRMRRRRMME.",
    ".RRMRRRMYME.",
    ".RRMRRRRMME.",
    ".RRMMMMMMRE.",
    ".RRRRRRRRRE.",
    ".MMMMMMMMMM.",
    "..BBBBBBBB..",
    "...DDDDDD..."
  ];
  const letter = [
    "SWWWWWWS",
    "CSWWWWSC",
    "CCSRRSCC",
    "CSCCCCSC",
    "SCCCCCCS"
  ];
  const flap = [
    "PEEEEEEP"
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
    paint(box, 2, 0);
    const slide = Math.max(0, Math.min(15, Math.round((t - 11) * 1.1)));
    if (t < 25) {
      const dy = Math.round(Math.max(0, 5 - t) / 3);
      letter.forEach((row, j) => {
        const y = 6 + j - Math.round(slide / 3) + dy;
        if (y < 6) return;
        for (let i = 0; i < row.length; i++) dot(4 + i + dy, y, row[i]);
      });
    }
    const open = Math.min(3, Math.max(0, Math.min(t - 1, 27 - t)));
    paint(flap, 4, 5 - Math.round(open / 3));
    if (!open) dot(4, 6, "P", 8);
    return canvas;
  };
})();
return postbox_8bit;
},
function(){
const calculator_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", B: "#59587b", S: "#8893b6", V: "#154336",
    C: "#daeaff", U: "#4db349", L: "#adec55", Y: "#fff28a",
    G: "#ffbf2f", T: "#ea9647", b: "#2a56ae", c: "#258ee8",
    W: "#fffefd"
  };
  const pad = [
    "..AAAAAAAAA..",
    ".AVVVVVVVVVA.",
    "AVLLUUUUUUUVA",
    "AVUUUUUUUUUVA",
    "AAVVVVVVVVVAB",
    "ASSSSSSSSSSSB",
    "ASSSSSSSSSSSB",
    "ASSSSSSSSSSSB",
    "ASSSSSSSSSSSB",
    "ASSSSSSSSSSSB",
    "ASSSSSSSSSSSB",
    "ASSSSSSSSSSSB",
    "ASSSSSSSSSSSB",
    "ASSSSSSSSSSSB",
    "ASSSSSSSSSSSB",
    "ASSSSSSSSSSSB",
    ".BBBBBBBBBBB."
  ];
  const key = [
    "WW",
    "CC"
  ];
  const blue = [
    "cc",
    "bb"
  ];
  const enter = [
    "GG",
    "GG",
    "GG",
    "GG",
    "TT"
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
    paint(pad, 2, 0);
    const step = Math.floor(t / 8);
    const selected = [1, 9, 7, 6, 11, -1][step];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (row === 3 && col === 3) continue;
        const down = selected === row * 4 + col && t % 8 < 4;
        const keys = col === 3 && row === 2 ? enter : col === 3 || row === 0 ? blue : key;
        paint(keys, 3 + 3 * col, 5 + 3 * row + (down ? 1 : 0));
      }
    }
    if (step === 4 || (step < 4 && t % 8 === 3)) {
      dot(4, 2, "L", 9, 2);
      dot(5, 2, "Y", 6);
    }
    return canvas;
  };
})();
return calculator_8bit;
}
]);
