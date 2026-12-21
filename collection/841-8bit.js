window.pixelBatch("841-8bit",[
function(){
const ironsword_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daebf7", S: "#6d84a9", A: "#a4c1de", B: "#434d71",
    J: "#aa5128", H: "#733828", G: "#ffbf2f", Y: "#fff28a",
    W: "#fffefd"
  };
  const blade = [
    "...........CCC",
    ".........CCCCS",
    "........CCCASB",
    ".......CCCASBB",
    "......CCCASBB.",
    ".....CCCASBB..",
    "....CCCASBB...",
    "...CCCASBB....",
    "..CCCASBB.....",
    ".CCCASBB......",
    "CCCASBB.......",
    ".CASBB........",
    "..SBB.........",
    "...B.........."
  ];
  const grip = [
    "....JH",
    "...JHH",
    "..JHH.",
    ".JHH..",
    "GGH...",
    "GG...."
  ];
  const guard = [
    "GG......",
    "YGG.....",
    ".GGG....",
    "..GGG...",
    "...GGG..",
    "....GGG.",
    ".....GGG",
    "......GG"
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(blade, 3, 0);
    if (t >= 6 && t <= 26) {
      const center = Math.round((t - 6) * .98) - 8;
      blade.forEach((row, y) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== "." && Math.abs(i - y - center) <= 1) dot(i + 3, y, "W");
        }
      });
    }
    if (t >= 24 && t <= 30) {
      if (Math.abs(t - 27) < 2) spark(15, 1);
      else dot(15, 1, "W");
    }
    paint(grip, 0, 11);
    paint(guard, 1, 8);
    return canvas;
  };
})();
return ironsword_8bit;
},
function(){
const dagger_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#cdf2ff", S: "#627fa3", A: "#94b9d5", K: "#251728",
    j: "#482333", W: "#fffefd"
  };
  const knife = [
    "...............C",
    ".............CCS",
    "..........CCCAAS",
    "........CCCAAAS.",
    ".......CCCAAASS.",
    "......CCCAAASS..",
    "...AACCAAASSS...",
    "..ASSSAAASSS....",
    ".....ASSSSS.....",
    "....KKCSSS.A....",
    "...KKj.AS.AS....",
    "..KKj...AAA.....",
    ".AKj.....S......",
    "CAC.............",
    "SAAS............",
    ".SS............."
  ];
  const out = [
    "...............CC",
    "............CCCAS",
    ".........CCCAAAS.",
    ".......CCCAAAASS.",
    "...AA.CCAAAASSS..",
    "..CSSCCAAAASSS...",
    ".....ASASSSSS....",
    "....KKCSSSS.A....",
    "...KKj.ASS.AS....",
    "..KKj...AAAA.....",
    ".CKj.....SS......",
    "CAC..............",
    "SAAS.............",
    ".SS.............."
  ];
  const upright = [
    ".............C",
    "............CC",
    "..........CCAS",
    ".........CCASS",
    "........CCAASS",
    ".......CCAAAS.",
    "..AAC.CCAAASS.",
    ".ASSSCAAASSS..",
    "....ASASSSS...",
    "....KACSSS..A.",
    "...KKjASS..SA.",
    "..KKj..AAAAA..",
    "..Kj.....SS...",
    ".AKj..........",
    "CAC...........",
    "SAAS..........",
    ".SS..........."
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const move = Math.sin(t * Math.PI / 22);
    const a = .085 * move;
    if (a > .045) paint(out, 0, 2);
    else if (a < -.045) paint(upright, 1, 0);
    else paint(knife, 0, 1);
    if (t >= 6 && t <= 15) {
      const shine = pulse(t, 5, 9, 11, 16);
      if (shine > .5) spark(15, 3);
      else dot(15, 3, "W");
    }
    return canvas;
  };
})();
return dagger_8bit;
},
function(){
const spear_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", A: "#9ac8db", S: "#7294af",
    T: "#ea9647", R: "#f43c49", O: "#ca7026", E: "#bf1c39"
  };
  const spear = [
    "..............W",
    "...........WWCA",
    ".........WWCAS.",
    "........WWCASS.",
    "........WCASS..",
    "........CASS...",
    ".......TRAS....",
    "......TTRR.....",
    ".....TTO.......",
    "....TTO........",
    "...TTO.........",
    "..TTO..........",
    ".TTO...........",
    "SAO............",
    "AS............."
  ];
  const ribbon = [
    "....RR...",
    "...RRRRRE",
    "..RR...RR",
    "RRR.RRE..",
    "E....RR.."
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
    const t = frame % 40;
    const thrust = pulse(t, 8, 11, 14, 24);
    const d = Math.round(1.42 * thrust - .64 * pulse(t, 3, 6, 7, 9));
    const flutter = .20 * pulse(t, 9, 14, 16, 22) - .16 * pulse(t, 15, 21, 22, 31);
    const angle = flutter + .04 * Math.sin(t * Math.PI / 10);
    ribbon.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(i + 1 + d, 5 + j - d + Math.round((i - 8) * angle), row[i]);
      }
    });
    paint(spear, 1 + d, 1 - d);
    paint(["RR", "RRR", ".RR"], 8 + d, 6 - d);
    return canvas;
  };
})();
return spear_8bit;
},
function(){
const woodenshield_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#afc9d9", C: "#dfedfd", B: "#59587b", S: "#788ca8",
    O: "#ca7026", H: "#733828", J: "#aa5128", W: "#fffefd"
  };
  const rim = [
    ".....AAAAA.....",
    "...AACCCCAAA...",
    "..ACCCCCCCCCA..",
    ".ACBB.....BBCA.",
    ".AB.........BA.",
    "ACB.........BCA",
    "ACB.........BCA",
    "ACB.........BCA",
    "ACB.........BCA",
    "ACB.........BCA",
    ".AB.........BA.",
    ".ACB.......BCA.",
    "..ABBBBBBBBBA..",
    "...AASSSSSAA...",
    ".....AAAAA....."
  ];
  const wood = [
    ".............",
    ".............",
    ".............",
    "...OOHOOOHOJ.",
    "..OOOHOOOHOJJ",
    "..OOOHOOOHOJJ",
    "..OOOHOOOHOJJ",
    "..OOOHOOOHOJJ",
    "..OOOHOOOHOJJ",
    "..OOOHOOOHOJJ",
    "..OOOHOOOHOJJ",
    "...OOHOOOHOJ."
  ];
  const boss = [
    "..AAA..",
    ".ACCCA.",
    "ACCASSB",
    "ACASSSB",
    "AASSSBB",
    ".ASBBB.",
    "..BBB.."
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const slam = pulse(t, 9, 12, 13, 18) - .45 * pulse(t, 14, 18, 19, 25);
    const x = 1 - Math.round(slam * 1.18);
    const y = 1 + Math.round(slam);
    bend(wood, x, y, j => (j - 7) * .15 * slam);
    paint(rim, x, y);
    paint(boss, x + 4, y + 4);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 - .13 * slam;
      dot(x + 7 + Math.round(6.3 * Math.cos(a)), y + 7 + Math.round(6.3 * Math.sin(a)), "B");
    }
    if (t >= 24 && t <= 37) {
      const u = (t - 29) / 3;
      const v = Math.round(u * u / 3);
      if (pulse(t, 24, 27, 31, 37) > .46) spark(x + 7 + Math.round(u), y + 5 + v);
      else dot(x + 7 + Math.round(u), y + 5 + v, "W");
    }
    return canvas;
  };
})();
return woodenshield_8bit;
},
function(){
const woodenstaff_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#c47133", J: "#9b4a25", H: "#69311e", T: "#efad55",
    D: "#453049"
  };
  const crook = [
    ".......OOOO.",
    ".....OOOJJJJ",
    "....OOJ...OJ",
    "...OOJ....OJ",
    ".JOOJ...OOJJ",
    ".JOOJ....HH.",
    "..OJHJ......",
    "..TOJ.......",
    "..DDH.......",
    "..OOH.......",
    "..DHH.......",
    "..OOH.......",
    ".DDH........",
    ".OOH........",
    ".OJ.........",
    "OJH.........",
    ".H.........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const a = Math.sin(t * Math.PI / 30);
    bend(crook, 2, 0, j => (15 - j) * .066 * a);
    return canvas;
  };
})();
return woodenstaff_8bit;
},
function(){
const axe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeeff", A: "#9eb8d2", H: "#733828", J: "#aa5128",
    S: "#677e9b", B: "#40435e", O: "#ca7026"
  };
  const steel = [
    "..CCA..HJ...",
    ".CCAAAHJ....",
    "CCAAAAA.....",
    ".AAASSAA....",
    "..ASSSSSA..C",
    "...BBBSSSSSC",
    "......BSSSAC",
    ".......BSACC",
    ".......BACC.",
    "......BACC..",
    "......CCC...",
    ".....CC....."
  ];
  const down = [
    "...CCA..JJ..",
    "..CCAAAJJ...",
    ".CCAAAAA....",
    ".AAAASSSA...",
    "..ASSSSSSA..",
    "...BBBSSSSCC",
    "......BSSSAC",
    "......BSSACC",
    ".....BSAACC.",
    "....BACCC...",
    "...CCC......"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const lift = pulse(t, 3, 10, 12, 17);
    const chop = pulse(t, 12, 17, 19, 29);
    const angle = .21 * chop - .105 * lift;
    const x = 4 + Math.round(7 * angle);
    const y = 1 + Math.round(10 * angle);
    line(0, 14, x + 4, y + 3, "H", 2);
    line(0, 14, x + 4, y + 3, "O");
    paint(chop > .55 ? down : steel, x, y);
    return canvas;
  };
})();
return axe_8bit;
},
function(){
const hammer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#ddedf8", A: "#afc2dd", S: "#798daa", B: "#505671",
    H: "#733828", O: "#ca7026", J: "#aa5128"
  };
  const head = [
    "...CCC.....",
    "..CCCAA....",
    ".CCCAAAA...",
    "CCCAAAAAA..",
    "SAASAAAASS.",
    ".SSSAAASSAC",
    "..BSASSSACC",
    "...BBSSACCA",
    "....BBSCAA.",
    ".....BBAA..",
    "......BA..."
  ];
  const struck = [
    "....CC.....",
    "...CCCA....",
    "..CCCAAA...",
    ".CCCAAAAA..",
    "CCAAAAAASS.",
    "SAAAAAASSCC",
    ".SSAAASSCCA",
    "..BSSSSCCA.",
    "...BBBSAA..",
    ".....BBA..."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const backswing = pulse(t, 5, 12, 13, 18);
    const strike = pulse(t, 14, 18, 19, 22) + .57 * pulse(t, 21, 25, 26, 35);
    const a = .22 * strike - .11 * backswing;
    const x = 4 + Math.round(a * 7);
    const y = 1 + Math.round(a * 8) + Math.round(.67 * strike);
    line(0, 14, x + 4, y + 5, "H", 2);
    line(0, 14, x + 3, y + 5, "O");
    dot(2, 12, "J", 2);
    paint(strike > .49 ? struck : head, x, y);
    return canvas;
  };
})();
return hammer_8bit;
},
function(){
const shovel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", A: "#9cb5d1", C: "#daefff", B: "#4a5475",
    S: "#7084af", J: "#aa5128", T: "#ea9647"
  };
  const handle = [
    "...RR.",
    "..R.RR",
    ".R..RR",
    "R...R.",
    "RR.RR.",
    ".RRR.."
  ];
  const spade = [
    ".....A...",
    "....ACC..",
    "...ACCCA.",
    "..AACCCCA",
    ".ACAAACCA",
    "ACCCAACAA",
    ".ACCCBAAA",
    "..ACCAAAS",
    "....AASS."
  ];
  const scoop = [
    "....A...",
    "...ACCA.",
    "..ACCCCA",
    ".AACCCCC",
    "ACCAAACA",
    ".ACCCAAS",
    "..ACCASS",
    "....ASS."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const dig = pulse(t, 6, 14, 22, 33);
    const lift = pulse(t, 17, 26, 29, 40);
    const d = Math.round(dig);
    const angle = -.135 * lift;
    const dy = d - Math.round(.66 * lift);
    const x = 7 + d + Math.round(-angle * 4);
    const y = 7 + dy + Math.round(angle * 4);
    paint(handle, d, 1 + dy);
    line(4 + d, 5 + dy, x + 3, y + 3, "J", 2);
    line(5 + d, 5 + dy, x + 3, y + 2, "T");
    paint(lift > .55 ? scoop : spade, x, y);
    return canvas;
  };
})();
return shovel_8bit;
},
function(){
const fishingrod_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", A: "#acbfe0", C: "#daeaff", L: "#adec55",
    O: "#ca7026", H: "#733828", T: "#ea9647", B: "#59587b",
    S: "#8893b6"
  };
  const rod = [
    ".......UUUU.",
    "....UUU...AC",
    "...UU.......",
    "..UU........",
    ".UA.........",
    ".LU.........",
    "UU..........",
    "U..........."
  ];
  const handle = [
    ".....CA....",
    "....CAA....",
    "....OO.....",
    "...OOHAA...",
    "..OOHACCA..",
    ".TOHACBSA..",
    "OOH..AASS..",
    "OH.....SSCC",
    "H.........."
  ];
  const hook = [
    "..S",
    "A.S",
    "ACC",
    ".C."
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
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    const bendDown = 1 + Math.sin(phase);
    const dir = Math.round(.78 * bendDown);
    const swing = Math.round(1.16 * Math.sin(phase - .6));
    rod.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const flex = (i / 11) ** 2;
        dot(4 + i, 1 + j + Math.round(flex * .78 * bendDown), row[i]);
      }
    });
    paint(handle, 0, 8);
    line(15, 3 + dir, 15 + swing, 11 + dir, "S");
    paint(hook, 13 + swing, 11 + dir);
    return canvas;
  };
})();
return fishingrod_8bit;
},
function(){
const torch_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", O: "#ca7026", R: "#fa321e", o: "#ff6316",
    T: "#ff9615", G: "#ffbf1f", Y: "#fff451", H: "#733828"
  };
  const stick = [
    "JJOJ",
    "JJOJ",
    ".JOJ",
    ".JOJ",
    ".JOJ",
    ".JOJ",
    ".JJ.",
    ".JJ."
  ];
  const fire = [
    ".....R....",
    "....RR....",
    "...RRoR...",
    "...RooRR..",
    "R.RooooR.R",
    "RRoTTooRoR",
    "RooTTTTToR",
    ".RoTTTToR.",
    "..RooooR..",
    "...RRRR..."
  ];
  const core = [
    "..G...",
    ".GGG..",
    ".GYYG.",
    "GGYYYG",
    ".GYYG.",
    "..GG.."
  ];
  const wrap = [
    "HHHHJJJ",
    "JJJJHHH",
    ".HHJJJ.",
    ".JJHH.."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const beat = t * Math.PI / 18;
    paint(stick, 6, 9);
    bend(fire, 3, 1 + Math.round(.55 * Math.sin(beat * 3)), j =>
      Math.max(0, 8 - j) * (.105 * Math.sin(beat * 2 + j * .65) + .055 * Math.sin(beat * 5 + j)));
    bend(core, 5, 5 + Math.round(.6 * Math.cos(beat * 2)), j =>
      (5 - j) * .16 * Math.sin(beat * 3 - .7 + (j + 3) * .59));
    paint(wrap, 5, 9);
    return canvas;
  };
})();
return torch_8bit;
}
]);
