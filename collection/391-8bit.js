window.pixelBatch("391-8bit",[
function(){
const postman_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#2a56ae", t: "#ffdab3", a: "#202e63", c: "#258ee8",
    G: "#ffbf2f", H: "#733828", K: "#251728", O: "#ca7026",
    P: "#ff8980", W: "#fffefd", B: "#59587b", D: "#453049",
    J: "#aa5128", A: "#acbfe0", R: "#f43c49"
  };
  const carrier = [
    "...aaaaa....",
    ".abbbbcGaa..",
    ".abbbbbGGa..",
    "..aaGGGaaaaa",
    "..HHHHHtKtt.",
    "..OHttKtttK.",
    "..HHtPttttt.",
    "...Htttttt..",
    "..bbbOWWca..",
    ".bbbbbaOGb..",
    ".bbbbbbaOG..",
    "..aaaaaaHa..",
    "..ccccaaaa..",
    "..aa...aa...",
    "..BB...BB...",
    "..DDD..DDD.."
  ];
  const satchel = [
    "OOOOOOO",
    ".OOOOOO",
    "JHHGHHJ",
    "JJJGJJJ",
    ".HHHHH."
  ];
  const letter = [
    "WWWWWWW",
    "WAWWWAW",
    "WWARAWW",
    "WWRRRWW",
    "WWWWWWW"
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
    const k = (frame + 33) % 72;
    const out = Math.min(1, Math.max(0, (k - 17) / 14), Math.max(0, (61 - k) / 12));
    const lift = Math.min(1, Math.max(0, (k - 4) / 11), Math.max(0, (69 - k) / 8));
    const x = Math.round(1 + 8 * out);
    const y = 10 - Math.round(5 * lift - 2 * out);
    paint(carrier, 0, 0);
    for (let i = 0; i <= 6; i++) {
      const u = Math.round(6 + (x - 4) * i / 6), v = Math.round(9 + (y - 6) * i / 6);
      dot(u, v, "b", 2, 2);
    }
    if (lift > 0) paint(letter, x, y);
    paint(satchel, 0, 10);
    dot(x, y + 3, "t", 2, 2);
    dot(x + 2, y + 4, "t");
    return canvas;
  };
})();
return postman_8bit;
},
function(){
const pumpkinbat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", Y: "#fff28a", F: "#fff2ce", U: "#4db349",
    V: "#154336", G: "#ffbf2f", J: "#aa5128", K: "#251728",
    f: "#49266a", g: "#7241b1"
  };
  const pumpkin = [
    ".....UU....",
    "....VV.....",
    "..OOGGOOO..",
    ".OGGGGGGGO.",
    "OGGOGGGGGOJ",
    "OGKGGGGGGKJ",
    "OGKYKGGKYKJ",
    "OGGKKGKGGGO",
    "OGGGKKKKKGO",
    ".JGKGGGGKJ.",
    ".JOOKKKKOJ.",
    "...JJGJJ..."
  ];
  const wingUp = [
    ".f....",
    "fff...",
    "fggf..",
    "ffggf.",
    "f.ffgf",
    "..f.ff",
    "....f."
  ];
  const wingOut = [
    ".fff..",
    "fggff.",
    "fggggf",
    "ffgfff",
    "f.ff.f",
    "..f..."
  ];
  const wingLow = [
    "..fff.",
    ".ffggf",
    "fgggff",
    "fgfff.",
    "fff.f.",
    "f.f..."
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
    const a = frame % 24 * Math.PI / 12;
    const y = 2 + Math.round(.7 * Math.sin(a));
    const flap = Math.round(Math.cos(3 * a));
    const wing = [wingLow, wingOut, wingUp][flap + 1];
    wing.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const v = j + y + 3 - 2 * flap;
        dot(i, v, row[i]);
        dot(16 - i, v, row[i]);
      }
    });
    paint(pumpkin, 3, y);
    const light = Math.sin(a * 4) + .5 * Math.sin(a * 7);
    dot(7, y + 9, light < -.4 ? "O" : "Y", 4);
    if (light > .1) dot(8, y + 9, "F", 2);
    return canvas;
  };
})();
return pumpkinbat_8bit;
},
function(){
const giraffe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", G: "#ffbf2f", H: "#733828", O: "#ca7026",
    D: "#453049", Y: "#fff28a", P: "#ff8980", K: "#251728",
    t: "#ffdab3", L: "#adec55", U: "#4db349"
  };
  const body = [
    "...GGGGGG.",
    "..GHHGGHHG",
    ".HGGGHHHGG",
    "HGGOOHHGGG",
    "D.GGJ..JGG",
    "..DD...DDD"
  ];
  const head = [
    "...J..J...",
    "O..GYYG...",
    "OPGGGGGG..",
    "..GGGKGtt.",
    "..GHPtttHt",
    "...GJttttt"
  ];
  const twig = [
    ".LU",
    "UUH",
    "H.."
  ];
  const leaf = [
    "..U",
    ".LU",
    "UU."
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
    const k = (frame + 25) % 72;
    const reach = Math.min(1, Math.max(0, (k - 9) / 18), Math.max(0, (49 - k) / 14));
    const y = Math.round(3 - 3 * reach);
    paint(body, 0, 10);
    for (let i = 4 + y; i <= 11; i++) {
      const x = 7 + (i < 8 ? 1 : 0);
      dot(x - 1, i, "J");
      dot(x, i, "G", 3);
      if ((i - y) % 4 === 2 || (i - y) % 4 === 3) dot(x + 1, i, "H", 2);
    }
    paint(head, 4, y);
    paint(twig, 13, 0);
    if (k < 32 || k >= 65) paint(leaf, 12, 2);
    else if (k < 58) paint(leaf, 12 + Math.round(.65 * Math.sin(k * Math.PI / 3)), 4 + y);
    return canvas;
  };
})();
return giraffe_8bit;
},
function(){
const greaves_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", Q: "#0b5263", Z: "#10959a", G: "#ffbf2f",
    X: "#3bd7bf", H: "#733828", M: "#7e1933", O: "#ca7026"
  };
  const boot = [
    "..QQQQQQ........",
    "..QZZZZZQ.......",
    "..QZZZZZZQ......",
    ".QZZZZZZZZQGG...",
    ".QZZZZZZZZGGXXX.",
    "QQZZZZZZZGXXXXXQ",
    "QQQQQQQQQQQQQQQQ",
    "GGGGGGGGGGGGGGGG",
    ".HHHHHHHHHHHHHH."
  ];
  const plate = [
    "QXXXXXXXQ",
    ".ZZZZZZZQ",
    "..QQQZZG.",
    "....QG..."
  ];
  const knee = [
    "....GG.....",
    "..GGQQGGG..",
    ".GQQGGGYG..",
    "GGXXQGGMGG.",
    ".GQXXQGGGGG",
    "..OGQQGG..."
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
    const t = frame % 48, flex = (1 - Math.cos(t * Math.PI / 24)) / 2;
    paint(boot, 0, 7);
    for (let i = 2; i >= 0; i--) {
      const overlap = Math.round(.55 * (3 - i) * flex);
      const x = 1 + Math.round(i / 2 + (2 - i) * flex);
      paint(plate, x, 5 + 2 * i + overlap);
    }
    const lean = Math.round(2 * flex);
    knee.forEach((row, j) => {
      const x = 1 + lean - Math.round(j * .2 * flex);
      paint([row], x, j + Math.round(flex));
    });
    if (t > 16 && t < 28) {
      dot(10, 5, "Y", 3);
      dot(11, 4, "Y", 1, 3);
    }
    return canvas;
  };
})();
return greaves_8bit;
},
function(){
const ramune_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", X: "#3bd7bf", c: "#258ee8", d: "#64ceff",
    b: "#2a56ae", Z: "#10959a", z: "#9cffe7", n: "#bcf4ff",
    C: "#daeaff", Q: "#0b5263"
  };
  const soda = [
    "..cccccc..",
    "..cddddc..",
    "..bbbbbb..",
    "..XzzzzX..",
    ".ZWzzzzzZ.",
    ".ZWzzzzzZ.",
    "ZXWzzzzzXZ",
    "ZXWzzzzzXZ",
    ".ZXzzzzXZ.",
    "..ZXXXXZ..",
    "..ZndddZ..",
    ".ZWnddddZ.",
    ".ZWddddXZ.",
    ".ZnddddXZ.",
    ".ZXXXXXXZ.",
    "..ZZZZZZ.."
  ];
  const marble = [
    ".bb.",
    "bWZb",
    "bXCQ",
    ".QQ."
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
    const k = (frame + 22) % 72;
    const fall = Math.max(0, Math.min(1, (k - 8) / 7, (66 - k) / 14));
    const bounce = k >= 15 && k < 22 ? Math.sin((k - 15) * Math.PI / 7) : 0;
    const y = Math.round(3 * fall * fall - bounce);
    paint(soda, 3, 0);
    paint(marble, 6 + Math.round(.65 * Math.sin(k * Math.PI / 12) * fall), 2 + y);
    if (k >= 13 && k < 56) {
      for (let i = 0; i < 10; i++) {
        const age = k - 13 - i * 2;
        if (age < 0 || age > 23) continue;
        const x = 8 + Math.round((1.8 - age * .045) * Math.sin(2 * i + age * .22));
        const v = 13 - Math.round(.43 * age);
        dot(x, v, "W");
        if (i % 3 === 0) dot(x - 1, v, "X");
      }
    }
    return canvas;
  };
})();
return ramune_8bit;
},
function(){
const caravan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    O: "#ca7026", H: "#733828", T: "#ea9647", U: "#4db349",
    V: "#154336", N: "#237942", J: "#aa5128", D: "#453049"
  };
  const canopy = [
    "...IIIIIII....",
    "..FFFOFFOFFI..",
    ".FFFOFFFFOFFI.",
    ".FFFOFFFOFHHFF",
    "IFFFOFFOFIHHHF",
    "IFFFOFFOFHHHHT",
    "IFFFOFFOFHHHHT",
    ".IIIOIIOHHHHT."
  ];
  const load = [
    ".UUU.....OOO",
    "UTTTU...OHOG",
    ".VNV....JHHJ"
  ];
  const wagon = [
    "OTDTTTTTTTDTTT...",
    "OHDOOOOOOODOOH...",
    ".HHHHHHHHHHHHTTTT"
  ];
  const wheel = [
    "..JJJ..",
    ".J...J.",
    "J.....J",
    "J.....J",
    "J.....J",
    ".J...J.",
    "..JJJ.."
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
    const bounce = Math.sin(3 * a);
    const y = Math.round(.65 * bounce);
    canopy.forEach((row, i) => {
      const sway = Math.round(.75 * bounce * (7 - i) / 7);
      paint([row], sway, 2 + y + i);
    });
    paint(load, 0, 6 + y + Math.round(.65 * Math.cos(3 * a)));
    paint(wagon, 0, 9 + y);
    for (const x of [0, 8]) {
      paint(wheel, x, 10);
      for (let j = 0; j < 4; j++) {
        const angle = a + j * Math.PI / 2;
        for (let r = 1; r <= 2; r++) {
          const u = x + 3 + Math.round(r * Math.cos(angle));
          const v = 13 + Math.round(r * Math.sin(angle));
          dot(u, v, r === 2 ? "H" : "T");
        }
      }
      dot(x + 3, 13, "Y");
    }
    return canvas;
  };
})();
return caravan_8bit;
},
function(){
const tulip_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#bf1c39", Y: "#fff28a", G: "#ffbf2f", N: "#237942",
    U: "#4db349", L: "#adec55", R: "#f43c49", P: "#ff8980"
  };
  const stem = [
    ".......E.......",
    "......EEE......",
    ".....EEEEE.....",
    "....EEYEYEE....",
    "....EEGEGEE....",
    ".....EGYGE.....",
    "......EEE......",
    ".......N.....UU",
    "U......N....ULU",
    "NUL....N...ULUN",
    ".NULU..N..ULUN.",
    ".NNULU.N.ULUNN.",
    "..NNULUNUULNN..",
    "...NNULNULNN...",
    "....NNNUNNN....",
    "......NNN......"
  ];
  const bud = [
    "...R..",
    "...RR.",
    "..RRPE",
    "..RRRE",
    "..RRRE",
    "..RRRE",
    "...EE."
  ];
  const loose = [
    "..R...",
    "..RR..",
    ".RRPR.",
    ".RRRRE",
    ".RRRRE",
    "..RREE",
    "...EEE"
  ];
  const bloom = [
    "......",
    "R.....",
    "RRR...",
    "RPRR..",
    ".RRR..",
    "..RRRE",
    "...ERE"
  ];
  const front = [
    "R...R",
    "RRPRR",
    ".RRR.",
    "..E.."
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
    const k = (frame + 33) % 72;
    const bloomAt = start => Math.min(1, Math.max(0, (k - start) / 22), Math.max(0, (72 - k) / 16));
    paint(stem, 0, 0);
    for (let side = 0; side < 2; side++) {
      const stage = Math.round(2 * bloomAt(side ? 12 : 4));
      const rows = [bud, loose, bloom][stage];
      rows.forEach((row, y) => {
        for (let i = 0; i < row.length; i++) dot(side ? 12 - i : 2 + i, y, row[i]);
      });
    }
    paint(front, 5, 4 + Math.round(bloomAt(15)));
    return canvas;
  };
})();
return tulip_8bit;
},
function(){
const thermometer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", G: "#ffbf2f", Y: "#fff28a", W: "#fffefd",
    C: "#daeaff", B: "#59587b", P: "#ff8980", E: "#bf1c39"
  };
  const thermo = [
    "...WWW....",
    "..WWCWW...",
    "..WWCWW.BB",
    "..WWCWW...",
    "..WWCWW.B.",
    "..WWCWW...",
    "..WWCWW.BB",
    "..WWCWW...",
    "..WWCWW.B.",
    "..WWRWW...",
    ".WWRRRWW..",
    ".WRRPRRW..",
    ".WRRRRRW..",
    ".WERRRRW..",
    "..WEEEW...",
    "...WWW...."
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
    const phase = frame % 60 * Math.PI / 30;
    const heat = (1 + Math.cos(phase)) / 2;
    paint(thermo, -1, 0);
    const level = 8 - Math.round(6 * heat);
    dot(3, level, "R", 1, 10 - level);
    if (heat > .55) {
      const cx = 12, cy = heat > .75 ? 3 : 4;
      for (let i = 0; i < 8; i++) {
        const a = phase + i * Math.PI / 4;
        dot(cx + Math.round(3 * Math.cos(a)), cy + Math.round(3 * Math.sin(a)), "G");
      }
      dot(cx - 1, cy - 1, "G", 3, 3);
      if (heat > .88) dot(cx - 1, cy - 1, "Y", 2);
    }
    return canvas;
  };
})();
return thermometer_8bit;
},
function(){
const shieldcheck_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    z: "#9cffe7", X: "#3bd7bf", W: "#fffefd", d: "#64ceff",
    c: "#258ee8", b: "#2a56ae", a: "#202e63", C: "#daeaff"
  };
  const shield = [
    ".......dd.......",
    ".....ddccdd.....",
    "..dddccccbbddd..",
    "ddccccccbbbbbbdd",
    "dcccccccbbbbbbbd",
    "dcccccccbbbbbbbd",
    "dcccccccbbbbbbbd",
    ".dccccccbbbbbbd.",
    ".dccccccbbbbbbd.",
    "..dcccccbbbbbd..",
    "..ddccccbbbbdd..",
    "...ddcccbbbdd...",
    "....adccbbda....",
    ".....adcbda.....",
    "......adda......",
    ".......aa......."
  ];
  const tick = [
    "........WW",
    ".......WWW",
    "W.....WWW.",
    "WW...WWW..",
    "CWW.WWW...",
    ".CWWWW....",
    "..CWW.....",
    "...C......"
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
    const t = frame % 60, k = (t + 35) % 60;
    paint(shield, 0, 0);
    const scan = 2 + Math.round(10 * Math.abs(Math.sin(t * Math.PI / 60)));
    for (let i = 0; i < 16; i++) {
      if ("bcd".includes(shield[scan][i])) {
        dot(i, scan, "z");
        if ("bcd".includes(shield[scan + 1][i])) dot(i, scan + 1, "X");
      }
    }
    const width = Math.round(10 * Math.max(0, Math.min(1, (k - 8) / 20, (58 - k) / 8)));
    tick.forEach((row, j) => {
      for (let i = 0; i < width; i++) dot(3 + i, 4 + j, row[i]);
    });
    if (k >= 27 && k < 38) {
      const r = Math.round(Math.sin((k - 27) * Math.PI / 11));
      dot(12 - r, 4, "W", 1 + 2 * r);
      dot(12, 4 - r, "W", 1, 1 + 2 * r);
    }
    return canvas;
  };
})();
return shieldcheck_8bit;
},
function(){
const storybook_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff8980", F: "#fff2ce", W: "#fffefd", M: "#7e1933",
    O: "#ca7026", n: "#bcf4ff", G: "#ffbf2f", R: "#f43c49",
    d: "#64ceff", I: "#ffdf9e", H: "#733828", U: "#4db349",
    T: "#ea9647", L: "#adec55", N: "#237942", K: "#251728"
  };
  const book = [
    ".FFFFF.....WWWWW.",
    "MFFFFFFFOOnnnGGWM",
    "MFFRFFFFOnnnnGGWM",
    "MFRRRFFFOddWWWWWM",
    "MRRRRRFFOdddddnnM",
    "MFIHIFFFOnnnnnnWM",
    "MUUHUUUFOFFFFFFFM",
    "MTTTTTTIIIITTTTTM",
    "MMMMMMMTTTMMMMMMM",
    ".......MMM......."
  ];
  const tree = [
    "....UUU.....",
    "...ULLLU....",
    "..UULLLUU...",
    ".UURUUUUUN..",
    "UULUUNRUUN..",
    "NUUURNUNN...",
    ".NNNNNNN...H",
    "....HOHHHHH.",
    "....HOHH....",
    "....HO......",
    "....HO......",
    "....HHOO...."
  ];
  const bird = [
    "..RR.",
    ".RRKG",
    "MRRR.",
    "..O.."
  ];
  const wing = [
    "P.",
    "MR"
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
    const k = (frame + 48) % 84;
    const rise = Math.max(0, Math.min(1, (k - 5) / 19, (80 - k) / 13));
    paint(book, 0, 7);
    const h = Math.round(tree.length * Math.sin(rise * Math.PI / 2));
    for (let j = 0; j < h; j++) {
      const row = tree[Math.floor(j * tree.length / h)];
      const shift = Math.round((1 - rise) * (h - j) * .4);
      paint([row], 3 + shift, 12 - h + j);
    }
    if (k >= 23 && k < 68) {
      const air = Math.max(0, 1 - (k - 23) / 15, (k - 58) / 10);
      const x = 11 + Math.round(air);
      const y = 3 - Math.round(3 * air + .5 * Math.sin(Math.PI * air));
      paint(bird, x, y);
      if (air > 0) paint(wing, x, y + 1 - Math.round(Math.sin(k * Math.PI / 2)));
      else dot(x + 1, y + 2, "P");
    }
    return canvas;
  };
})();
return storybook_8bit;
}
]);
