window.pixelBatch("541-8bit",[
function(){
const stationmaster_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", T: "#ea9647", H: "#733828", b: "#2a56ae",
    a: "#202e63", G: "#ffbf2f", Y: "#fff28a", D: "#453049",
    t: "#ffdab3", s: "#f39964", K: "#251728", P: "#ff8980",
    M: "#7e1933", S: "#8893b6", C: "#daeaff", U: "#4db349",
    N: "#237942", L: "#adec55", A: "#acbfe0"
  };
  const uniform = [
    "..bbbbbb....",
    ".aaaaaGaaa..",
    ".aaabbYbaa..",
    ".DDDDDDDDDD.",
    ".HHttttttt..",
    ".HtstKtttK..",
    ".stPtttttt..",
    "..Htttttt...",
    ".bbaWMWbaabb",
    "baaaaMaaabbb",
    "baaaaGaab...",
    ".aaaaaaab...",
    ".aaaaGaab...",
    "..aaa.aaa...",
    "..aaa.aaa...",
    "..DDD.DDDD.."
  ];
  const whistle = [
    "....WWS",
    "..WWC..",
    "bGCC...",
    "aab...."
  ];
  const flag = [
    "TUNUN",
    "TULUN",
    "TUUUN",
    "TNNN.",
    "T....",
    "H....",
    "WW...",
    "CA..."
  ];

  const lowered = [
    "...T..",
    "...TLU",
    "..TUUU",
    "..TUNN",
    ".TN...",
    ".H....",
    "WW....",
    "CA...."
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
    const k = (frame + 29) % 60;
    const up = Math.max(0, Math.min(1, (k - 12) / 10, (53 - k) / 9));
    const blow = Math.max(0, Math.min(1, k / 9, (53 - k) / 8));
    paint(uniform, 0, 1);
    whistle.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(3 + i, 8 + j + Math.round(i * .5 * (1 - blow)), row[i]);
      }
    });
    if (up < .4) paint(lowered, 11, 4);
    else {
      const wave = .54 * (1 - up) + up * .14 * Math.sin(.55 * k);
      flag.forEach((row, j) => {
        const x = 11 + Math.min(1, Math.round((6 - j) * wave));
        paint([row], x, j + 3);
      });
    }
    if (k >= 8 && k < 17) {
      dot(7, 8, "W", 3);
      dot(8, 7, "W", 1, 3);
    }
    return canvas;
  };
})();
return stationmaster_8bit;
},
function(){
const mimicchair_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", H: "#733828", T: "#ea9647", K: "#251728",
    W: "#fffefd", R: "#f43c49", J: "#aa5128", G: "#ffbf2f",
    E: "#bf1c39", M: "#7e1933"
  };
  const feet = [
    "OO..HHHHHHHOO",
    ".H..H...H..O.",
    ".O.HH...O..H.",
    ".OO.HH..TT.OO",
    "HH........HH."
  ];
  const jaw = [
    ".KKKKKKKKKKK.",
    "HKKWKKKKKKWKH",
    "HKKWKRRKKKWKO",
    ".JJGGGGGGGJJ."
  ];
  const seat = [
    "..GGGGGG.....",
    ".GRRRRRRG....",
    "HGRRRRRRG....",
    "HGKWREKWG....",
    "HGKKREKKG....",
    ".GERRRREG....",
    ".GMRRRRMEEEE.",
    ".ERRRRRRRRRRE",
    ".MEEEEEEEEEEE",
    "...KWKKKKKWK."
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
    const jump = Math.max(0, Math.sin((t - 12) * Math.PI / 22));
    const y = 3 - Math.round(2 * jump);
    const snap = Math.max(0, Math.min(1, (t - 4) / 11, (35 - t) / 6));
    paint(feet, 2, y + 9);
    paint(jaw, 2, y + 7);
    seat.forEach((row, j) => {
      const x = 2 - Math.round((8 - j) * snap * .19);
      for (let i = 0; i < row.length; i++) {
        const tilt = Math.round((i - 4) * .27 * snap);
        dot(x + i, y + j - tilt, row[i]);
      }
    });
    return canvas;
  };
})();
return mimicchair_8bit;
},
function(){
const pufferfish_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", I: "#ffdf9e", O: "#ca7026", G: "#ffbf2f",
    W: "#fffefd", K: "#251728", P: "#ff8980", Y: "#fff28a",
    F: "#fff2ce", n: "#bcf4ff", Z: "#10959a"
  };
  const tail = [
    "O....",
    "OGG..",
    "OOGGG",
    "OGG..",
    "O...."
  ];
  const fish = [
    "....GGGG.....",
    "..GGGHGGGG...",
    ".GGHGGGGIGG..",
    ".GGGGGGIWKGG.",
    "GHHGGGGIKKIG.",
    "GGGGGGIIIIIIP",
    "GYYGHIWWWWFW.",
    ".GIFFFFFFFFW.",
    ".FFFFFFFFFF..",
    "..IFFFFFWI...",
    "....IIII....."
  ];
  const bubble = [
    ".n.",
    "n.Z",
    ".Z."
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
    const puff = Math.max(0, Math.min(1, (k - 6) / 19, (59 - k) / 17));
    const scale = .62 + .38 * puff;
    paint(tail, Math.round(2 * (1 - puff)), 6 + Math.round(.65 * Math.sin(k * Math.PI / 9)));
    if (puff > .22) {
      for (const step of [0, 1, 2, 5, 6, 7, 8, 9, 11, 12, 13]) {
        const a = step * Math.PI / 7;
        const r = 5.5 * scale - 2 * (1 - puff);
        for (let j = 0; j < 3; j++) {
          const x = 9 + Math.round((r + j) * Math.sin(a));
          const y = 8 - Math.round((r + j) * Math.cos(a));
          dot(x, y, j === 2 ? "H" : "I");
        }
      }
    }
    const h = Math.round(5 * scale);
    for (let y = -h; y <= h; y++) {
      const row = fish[5 + Math.round(y * 5 / h)];
      for (let i = 0; i < row.length; i++) {
        const x = 9 + Math.round((i - 5) * (.89 + .11 * puff));
        dot(x, y + 8, row[i]);
      }
    }
    dot(12, 7, "W");
    dot(13, 7, "K");
    for (let i = 0; i < 2; i++) {
      const age = k - 41 - i * 8;
      if (age >= 0 && age < 16) {
        paint(bubble, 13 + Math.round(.8 * Math.sin(age * .4)), 7 - Math.round(age / 3));
      }
    }
    return canvas;
  };
})();
return pufferfish_8bit;
},
function(){
const healingcharm_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", W: "#fffefd", Y: "#fff28a", O: "#ca7026",
    R: "#f43c49", U: "#4db349", N: "#237942", A: "#acbfe0"
  };
  const knot = [
    ".RRR..RRR.",
    "R...RR...R",
    "R..GYG...R",
    ".RRRRRRRR.",
    "..R....R..",
    ".R......R."
  ];
  const bag = [
    "...UUUUU...",
    "..UUUNGNU..",
    ".UGNNNNNGN.",
    "UUGNNNNNGNN",
    "UUGNNNNNGNN",
    "UNGNNNNNGNN",
    "UNGNNNNNGNN",
    "UNGNNNNNGNN",
    "UNGNNNNNGNN",
    ".NGGGGGGGN.",
    "..NNNNNNN.."
  ];
  const wing = [
    "....R.",
    "...WWW",
    "..WAWW",
    ".WAWW.",
    ".WAWW.",
    "WAWW..",
    ".AW...",
    "A....."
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
    const a = t * Math.PI / 30;
    const sway = .135 * Math.sin(a);
    paint(knot, 4, 0);
    bag.forEach((row, j) => paint([row], 3 - Math.round(j * sway), 5 + j));
    wing.forEach((row, j) => paint([row], 1 - Math.round(.16 * j * Math.sin(a - .84)), 5 + j));
    const x = 8 - Math.round(5 * sway);
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * .4 + sway;
      const u = x + Math.round(2 * Math.sin(angle));
      const v = 10 - Math.round(2 * Math.cos(angle));
      dot(x + Math.round(Math.sin(angle)), 10 - Math.round(Math.cos(angle)), "G");
      dot(u, v, "Y");
      if (t >= i * 10 && t < i * 10 + 8) {
        dot(u - 1, v, "W", 3);
        dot(u, v - 1, "W", 1, 3);
      }
    }
    dot(x, 10, "O");
    return canvas;
  };
})();
return healingcharm_8bit;
},
function(){
const crabcroquette_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", R: "#f43c49", F: "#fff2ce", P: "#ff8980",
    W: "#fffefd", N: "#237942", G: "#ffbf2f", O: "#ca7026",
    U: "#4db349", L: "#adec55", J: "#aa5128", C: "#daeaff",
    A: "#acbfe0", I: "#ffdf9e"
  };
  const plate = [
    ".....WWTTTTT....",
    "..NNWTTGTTTTO...",
    ".NULOTTTTTTTOO..",
    "NLLUJJJJJJJJJJ..",
    "WNUUNJJJJJJJNUW.",
    "CWNLLUNNNNUUNNWW",
    "CWWUUUNNNNNUWWWC",
    ".CWWWWWWWWWWWWC.",
    ".CCWWWWWWWWWWCC.",
    "..CCCWWWWWWCCC..",
    "....AACCCCCA...."
  ];
  const left = [
    ".TTGTI",
    "TTTTII",
    "OTTTIF",
    "OOOOIF",
    ".JJOOI",
    "..JJJ."
  ];
  const right = [
    "ITTTT..",
    "IGTTTTO",
    "ITTTTTO",
    "IOOOOOJ",
    ".JJJJJ."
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
    const open = Math.max(0, Math.min(1, (k - 8) / 14, (54 - k) / 10));
    const gap = Math.round(open);
    paint(plate, 0, 2);
    left.forEach((row, j) => paint([row], 2 - gap + Math.round((j - 3) * .2 * open), 6 + j));
    right.forEach((row, j) => paint([row], 8 + gap - Math.round((j - 2) * .2 * open), 6 + j));
    if (open > .2) {
      const ooze = Math.round(4 * Math.max(0, Math.min(1, (k - 16) / 19, (50 - k) / 7)));
      for (let j = 0; j <= ooze; j++) {
        const x = 7 + Math.round(.6 * Math.sin(j * .9));
        dot(x - 1, 8 + j, "T", 3);
        dot(x - 1, 8 + j, "F", 2);
      }
      dot(6, 8, "R", 2);
      dot(7, 9, "P");
    }
    return canvas;
  };
})();
return crabcroquette_8bit;
},
function(){
const roadroller_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", T: "#ea9647", J: "#aa5128", G: "#ffbf2f",
    O: "#ca7026", D: "#453049", B: "#59587b", M: "#7e1933",
    A: "#acbfe0", C: "#daeaff", S: "#8893b6"
  };
  const cab = [
    "..GGGGGGG.",
    "..OOOOOOO.",
    "..D....B..",
    "..DB...B..",
    "..DB..DB..",
    ".GDDBBGGGG",
    "GGGGGGGGGG",
    "MGGGGGGGGG",
    "..BBBOOOO.",
    ".BDGDD....",
    ".BGAGD....",
    ".BDGDD....",
    "..DDD....."
  ];
  const wheel = [
    "..CCC..",
    ".ABBBA.",
    "SBCAABC",
    "SBAAABC",
    "SBAAABA",
    ".SBBBA.",
    "..SSS.."
  ];
  const arm = [
    "GGGGGG.",
    ".OOOOAG"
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
    const step = t < 30 ? t / 30 : (48 - t) / 18;
    const x = Math.round(step * 3);
    const level = Math.max(0, Math.min(1, (step - .17) / .74));
    for (let i = 0; i < 6; i++) {
      const h = Math.round((3 - Math.abs(3 - i)) * (1 - level));
      dot(11 + i, 14 - h, "J", 1, h + 1);
      dot(11 + i, 14 - h, "T");
    }
    paint(cab, x, 2);
    paint(wheel, 7 + x, 8);
    for (let i = 0; i < 4; i++) {
      const a = 1.25 * step + Math.PI * i / 2;
      dot(10 + x + Math.round(2 * Math.cos(a)), 11 + Math.round(2 * Math.sin(a)), "W");
    }
    paint(arm, 5 + x, 10);
    return canvas;
  };
})();
return roadroller_8bit;
},
function(){
const lavarock_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", o: "#ff6b22", G: "#ffbf2f", F: "#fff2ce",
    S: "#8893b6", D: "#453049", B: "#59587b", E: "#bf1c39",
    K: "#251728"
  };
  const rock = [
    ".....DDDDD.....",
    "...DDoRRooBDD..",
    "..BRoGooooRRDB.",
    ".BDSDRRRDDDEDB.",
    "DBKBBRDBBKDRBBB",
    "DBBBDRDKBBBBDDK",
    ".DKDDBBBBDBBKD.",
    "..DDDDDDDDDDD.."
  ];
  const bubble = [
    ".FFR",
    "GooR",
    "RoRR",
    ".RR."
  ];
  const stone = [
    ".BB",
    "BSB",
    ".BD"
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
    const k = (frame + 19) % 54;
    paint(rock, 0, 7);
    for (let i = 0; i < 3; i++) {
      const u = k - i * 9;
      if (u < 0 || u >= 27) continue;
      const x = [5, 9, 7][i];
      if (u < 17) {
        const y = 8 - Math.round(u * .24);
        if (u > 8) paint(bubble, x - 2, y - 2);
        else {
          dot(x, y, "R", 2, 2);
          dot(x, y, "o");
          dot(x, y - 1, "G");
        }
      } else {
        const j = u - 17;
        for (const sign of [-1, 1]) {
          const y = 3 - Math.round(j * (8 - j) / 9);
          const u = x + sign * Math.round(j / 3);
          dot(u, y, "R");
          dot(u, y - 1, "G");
        }
      }
    }
    if (k >= 27) {
      const age = k - 27;
      const x = Math.min(14, 8 + Math.round(age * .32));
      const y = age < 16 ? 7 + Math.round(.045 * age ** 2 - .3 * age) :
        14 - Math.round(1.4 * Math.abs(Math.sin((age - 16) * .3)));
      paint(stone, x - 1, y - 1);
      dot(x + Math.round(Math.sin(age * .36)), y + Math.round(Math.cos(age * .36)), "S");
    }
    return canvas;
  };
})();
return lavarock_8bit;
},
function(){
const sextant_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", Y: "#fff28a", G: "#ffbf2f", W: "#fffefd",
    B: "#59587b", O: "#ca7026", C: "#daeaff", n: "#bcf4ff",
    b: "#2a56ae", a: "#202e63", A: "#acbfe0"
  };
  const frameGold = [
    ".......GG.......",
    "......G..G......",
    "....BBB..OG...G.",
    "...BCnnB..GbbbGG",
    "...BnCCB..GaaaGG",
    "...GBBB....GG.O.",
    "..G.........G...",
    "..GOOOOOOOOOOG..",
    ".G...........G..",
    ".G............G.",
    "GOG..........GOG",
    ".GYGOGGYGYGOGYG.",
    "...OGOGOGOGOO...",
    "......OOO......."
  ];
  const hub = [
    ".GG.",
    "GYAG",
    ".OG."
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
    const a = .52 * Math.max(-1, Math.min(1, 1.38 * Math.cos(t * Math.PI / 30)));
    paint(frameGold, 0, 1);
    for (let i = 0; i < 13; i++) {
      const x = 7 - Math.round(i * Math.sin(a));
      const y = 2 + Math.round(i * Math.cos(a));
      dot(x, y, "T");
      if (i === 11) dot(x - 1, y, "Y", 3);
      if (i === 12) dot(x - 1, y, "G", 3);
    }
    paint(hub, 6, 0);
    if (t > 22 && t < 35) {
      const r = Math.round(Math.sin((t - 22) * Math.PI / 13));
      dot(5 - r, 5, "W", 1 + 2 * r);
      dot(5, 5 - r, "W", 1, 1 + 2 * r);
    }
    return canvas;
  };
})();
return sextant_8bit;
},
function(){
const shopprice_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", H: "#733828", O: "#ca7026", R: "#f43c49",
    P: "#ff8980", E: "#bf1c39", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", n: "#bcf4ff", d: "#64ceff",
    c: "#258ee8", b: "#2a56ae"
  };
  const tag = [
    "........HHH.",
    ".......H...H",
    "......HO...O",
    ".....RRHO..H",
    "....RPRRHHH.",
    "...RRRRRHRE.",
    "..RRRGGORRE.",
    ".RRRGYYOGRE.",
    "RRRRGYYOREE.",
    "ERRROGGORE..",
    ".EERRRREE...",
    "..EERREE....",
    "...EEEE.....",
    "....EE......"
  ];
  const coin = [
    ".GG.",
    "GYFG",
    "GYOG",
    ".OO."
  ];
  const arrow = [
    "..ndc..",
    "..ddc..",
    "..ddc..",
    "..ddc..",
    "bdddddc",
    ".bcccb.",
    "..bbb..",
    "...b..."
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
    const a = .13 * Math.sin(k * Math.PI / 30);
    tag.forEach((row, j) => paint([row], 1 - Math.round((j - 1) * a), j));
    if (k > 14 && k < 37) {
      const age = k - 14;
      const bounce = age > 14 ? Math.sin((age - 14) * Math.PI / 8) : 0;
      const y = 6 + Math.round(Math.min(7, age ** 2 * .036) - bounce);
      const x = 4 + Math.round(age * .06);
      paint(coin, x, y);
      dot(x + 1 + Math.round(Math.sin(.25 * age)), y + 1, "W");
    }
    const jump = Math.max(0, 1 - ((k - 35) / 7) ** 2);
    paint(arrow, 10, 9 - Math.round(2 * jump));
    if (k >= 10 && k < 16) {
      dot(3, 7, "W", 3);
      dot(4, 6, "W", 1, 3);
    }
    return canvas;
  };
})();
return shopprice_8bit;
},
function(){
const reorder_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#64ceff", c: "#258ee8", b: "#2a56ae", Y: "#fff28a",
    G: "#ffbf2f", O: "#ca7026", L: "#adec55", U: "#4db349",
    N: "#237942", B: "#59587b", C: "#daeaff", W: "#fffefd",
    a: "#202e63"
  };
  const blue = [
    ".dddddddddd.",
    "cccccccccccc",
    "cccccccccccc",
    ".bbbbbbbbbb."
  ];
  const yellow = [
    ".YYYYYYYYYY.",
    "GGGGGGGGGGGG",
    "GGGGGGGGGGGG",
    ".OOOOOOOOOO."
  ];
  const green = [
    ".LLLLLLLLLL.",
    "UUUUUUUUUUUU",
    "UUUUUUUUUUUU",
    ".NNNNNNNNNN."
  ];
  const hand = [
    "..CW...",
    "..BW...",
    "..BWCC.",
    "CBWWWWC",
    ".WWWWWC",
    "..CWWWC",
    "..CWWC.",
    "..bbbb.",
    "..aaaa."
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
    const k = (frame + 16) % 60;
    const p = Math.max(0, Math.min(1, (k - 12) / 12, (53 - k) / 12));
    const dx = -Math.round(Math.sin(p * Math.PI));
    const dy = Math.round(5 * p);
    paint(green, 1, 11);
    paint(blue, 1 - dx, 1 + dy);
    paint(yellow, 1 + dx, 6 - dy);
    const press = Math.max(0, Math.min(1, (k - 3) / 6, (38 - k) / 6));
    const release = Math.max(0, 1 - Math.abs(k - 33) / 6);
    paint(hand, 9 + dx, 6 - dy + Math.round(release * 1.5 - press * .6));
    return canvas;
  };
})();
return reorder_8bit;
}
]);
