window.pixelBatch("251-8bit",[
function(){
const matador_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", G: "#ffbf2f",
    R: "#f43c49", M: "#7e1933", H: "#733828", t: "#ffdab3",
    W: "#fffefd", E: "#bf1c39"
  };
  const fighter = [
    ".BBB....BBB.",
    "BBBDDDDDBBBB",
    "DDDKKKKKKDDD",
    "..HHHttttt..",
    "..DHHtKttK..",
    "..DHtttttt..",
    "...Httttt...",
    ".GGGGWRWGGGG",
    ".KDKGWRWGKKK",
    ".ttKGGWGGK..",
    "..KKRRRRKK..",
    "..KGKKKKGK..",
    "..KGKK.KGK..",
    "..KGK..KGKK.",
    "..KKK..KKKK.",
    ".KKKK...KKKK"
  ];
  const cape = [
    "ttHHHHHHtt..",
    ".HRRRRRRRRE.",
    "..RERRRERRRR",
    "..RERRREERRE",
    "..EERREERREE",
    "..EEMREERMEE",
    "...MMRMMRMEE",
    "...M..MM...."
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
    const phase = frame % 48 * Math.PI / 24;
    paint(fighter, 0, 0);
    cape.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const lift = Math.round((0.85 + j / 12) * Math.sin(phase - i * 0.32));
        dot(4 + i, 7 + j + lift, row[i]);
      }
    });
    return canvas;
  };
})();
return matador_8bit;
},
function(){
const basilisk_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#154336", U: "#4db349", N: "#237942", L: "#adec55",
    g: "#7241b1", f: "#49266a", h: "#9c6cfa", Y: "#fff28a",
    K: "#251728", F: "#fff2ce", R: "#f43c49", r: "#de4180",
    T: "#ea9647"
  };
  const coils = [
    "U.............",
    "NU....LLUU....",
    ".NUNLLLLUUUN..",
    "..VUUUUVVVVVN.",
    ".NVVVVVNNNNNNN",
    "NLLLLLUUUVVVV.",
    "VNNNNNNNNNNUUU",
    "..VVVVVVVVVV.."
  ];
  const cobra = [
    "...ggLLLUUU..",
    ".ghhULLLRRLL.",
    "ghhfLLUUUUUUN",
    "ghfgUYKUUUUYK",
    "ghhgUYKULLUYN",
    "ghhhgUUUUUUUU",
    ".fggggVVVVVVV",
    "..ffffYFTTF..",
    ".....UYYTT...",
    ".....UYTT....",
    "....UUYT.....",
    "....NUY......"
  ];
  const fork = [
    "..rr",
    "rr..",
    "..rr"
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
    const rise = Math.round(1 - Math.cos(t * Math.PI / 20));
    paint(coils, 0, 9);
    paint(cobra, 1, rise);
    if (t < 9 || t > 34) {
      const wag = Math.sin(t * Math.PI / 2);
      fork.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) dot(13 + i, 5 + j + rise + Math.round(i * wag / 5), row[i]);
      });
    }
    return canvas;
  };
})();
return basilisk_8bit;
},
function(){
const walrus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd",
    H: "#733828", K: "#251728", T: "#ea9647", O: "#ca7026",
    J: "#aa5128", I: "#ffdf9e", F: "#fff2ce", B: "#59587b",
    P: "#ff8980"
  };
  const seal = [
    ".......OOOOO....",
    ".....OTTTOOOOO..",
    "....OTTTTTTOOOO.",
    "....OTTTKTOOOKO.",
    "...OOOTTKTOOOKO.",
    "...OOPPTOOOOOPP.",
    "..OOOOOOOOOOOOO.",
    "..OOOOTTWWOOOOF.",
    ".JOOOTTTWWTOOOW.",
    ".JOOTTTTWWTOOOW.",
    "JJOOTTTTWTTTOOW.",
    "JJOOOTTTFTTTOOOO",
    ".JJOOOOOTTOOOJJJ",
    "JJJJJJJJJJJJ....",
    "HHHHH..........."
  ];
  const snout = [
    "...IBBBI...",
    ".IFFBBBFFI.",
    "FFFFIIFFFFI",
    "IIITT.OOIII"
  ];
  const fin = [
    ".JJJ..",
    "JOOOJ.",
    "JOOOJH",
    ".JJJOH",
    "...HHH"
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
    const beat = t < 24 ? Math.max(0, Math.sin(t * Math.PI / 6)) : 0;
    paint(seal, 0, 0);
    fin.forEach((row, j) => {
      const swing = Math.round((1 - j) * 0.5 * beat);
      for (let i = 0; i < row.length; i++) dot(3 + i + swing, 8 + j + Math.round(i * beat / 5), row[i]);
    });
    snout.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const twitch = Math.round(0.15 * (i - 5) * Math.sin(t * Math.PI / 3));
        dot(5 + i, 4 + j + twitch - Math.round(beat), row[i]);
      }
    });
    return canvas;
  };
})();
return walrus_8bit;
},
function(){
const divingmask_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#3bd7bf", G: "#ffbf2f", R: "#f43c49", Q: "#0b5263",
    M: "#7e1933", n: "#bcf4ff", d: "#64ceff", W: "#fffefd",
    S: "#8893b6", O: "#ca7026"
  };
  const mask = [
    "..............SS",
    "............RRM.",
    "...........RR...",
    "...........RM...",
    ".GGGGGGGGGGGMR..",
    "GXXXXGGXXXXGRM..",
    "GXXnnGGXXnnGRM..",
    "GXXXXGGXXXXGRM..",
    "GXXXXGGXXXXGRM..",
    "GQQQQGGQQQQGRM..",
    ".OOOO..OOOORM...",
    "........RRRM....",
    ".........MM....."
  ];
  const bubble = [
    ".d.",
    "d.n",
    ".n."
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
    paint(mask, 0, 3);
    for (const shift of [0, 6]) {
      const k = t - (shift ? 7 : 0);
      if (k < 0 || k > 17) continue;
      for (let j = 0; j < 4; j++) {
        const x = Math.floor(k / 3 - 0.5 * j);
        if (x >= 1 && x <= 4) dot(x + shift, j + 8, "W");
      }
    }
    const age = t % 24;
    if (age < 14) {
      const x = 12 + Math.round(Math.sin(age / 3));
      const y = 2 - Math.round(age / 6);
      paint(bubble, x, y);
    }
    return canvas;
  };
})();
return divingmask_8bit;
},
function(){
const popcorn_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", W: "#fffefd", Y: "#fff28a", G: "#ffbf2f",
    F: "#fff2ce", I: "#ffdf9e", T: "#ea9647"
  };
  const corn = [
    "....FF....FF..",
    "..IYFWFFIWFFF.",
    "FWFFYWWFIWYFWF",
    "YFFFIYFWFIFFWW",
    ".WFYFFFFFFFWW.",
    "..IITTTTTTTI.."
  ];
  const bucket = [
    "RRWWRRWWRRWWRR",
    "RRWWRRWWRRWWRR",
    ".RWWRRGGRRWWR.",
    ".RWWRGYYGRWWR.",
    ".RWWRGYYGRWWR.",
    ".RWWRRGGRRWWR.",
    "..WWRRWWRRWW..",
    "..WWRRWWRRWW..",
    "..RRRRRRRRRR.."
  ];
  const kernel = [
    ".FF.",
    "WYYF",
    ".WF."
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
    paint(corn, 1, 4);
    for (let i = 0; i < 3; i++) {
      const k = (t + 30 - i * 7) % 36;
      const h = Math.round(Math.max(0, k * (14 - k) / 3.6));
      const rise = Math.round(h / 3.5);
      const x = 4 + 4 * i + Math.round((i - 1) * h / 14);
      const spin = h ? k * Math.PI / 7 : 0;
      for (let y = -1; y <= 1; y++) {
        for (let u = -2; u <= 2; u++) {
          const col = 1 + Math.round(u * Math.cos(spin) + y * Math.sin(spin));
          const row = 1 + Math.round(y * Math.cos(spin) - u * Math.sin(spin));
          const ink = kernel[row]?.[col];
          if (ink) dot(x + u, 5 - rise + y, ink);
        }
      }
    }
    paint(bucket, 1, 8);
    return canvas;
  };
})();
return popcorn_8bit;
},
function(){
const drawbridge_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", B: "#59587b", S: "#8893b6", D: "#453049",
    K: "#251728", J: "#aa5128", O: "#ca7026", H: "#733828",
    T: "#ea9647", Y: "#fff28a", G: "#ffbf2f"
  };
  const gate = [
    ".AAA.AAA.AAA.AAA",
    ".AAA.AAA.AAA.AAA",
    "ASSBBSSSSSSBBSSA",
    ".SSSSSSKKSSSSSS.",
    ".BBSSKKKKKKSSBB.",
    ".SSSKKKKKKKKSSS.",
    ".SSSKKKKKKKKSSS.",
    ".BBBKKKOOKKKBBB.",
    ".SSSKKOOOOKKSSS.",
    ".ASSKOOYYOOKSSA.",
    ".BBBKOYYYYOKBBB.",
    ".SSSKOYYYYOKSSS.",
    ".BBBBOOOOOOBBBB."
  ];
  const plank = [
    "BGBBBBGB",
    "TOHOOHOT",
    "TOHOOHOT",
    "TOHOOHOT",
    "TOHOOHOT",
    "TOHOOHOT",
    "TOHOOHOT",
    "TOHOOHOT",
    "BJBBBBJB"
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
    const u = (1 - Math.cos(frame % 56 * Math.PI / 28)) / 2;
    paint(gate, 0, 0);
    const end = 4 + Math.round(11 * u);
    const h = Math.abs(end - 12);
    for (let j = 0; j <= h; j++) {
      const f = j / Math.max(1, h);
      const w = 8 + 2 * Math.round(u * f * 2);
      const row = plank[Math.round((1 - f) * 8)];
      for (let i = 0; i < w; i++) dot(8 + i - w / 2, 12 + Math.sign(end - 12) * j, row[Math.floor(i * row.length / w)]);
    }
    for (const side of [-1,1]) {
      for (let j = 3; j <= end; j++) {
        const spread = Math.round(2 * u * (j - 3) / (end - 3));
        dot((side < 0 ? 4 : 11) + side * spread, j, j % 2 ? "D" : "A");
      }
    }
    return canvas;
  };
})();
return drawbridge_8bit;
},
function(){
const firelily_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", N: "#237942", V: "#154336", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", W: "#fffefd", L: "#adec55",
    n: "#bcf4ff"
  };
  const leaves = [
    "......NNN......",
    "....NN.U.NN....",
    "...N...N...N...",
    "..N....N.......",
    "..N....N.......",
    "..N....N.......",
    ".......N..NN...",
    ".......NNN..N..",
    "......NN....N..",
    "..U...NN.......",
    ".UUU..N......LU",
    ".UUUN.N....ULUU",
    "..UUNNN..UUUNN.",
    "...NNUNUUNNN...",
    ".....NNVV......",
    "..NNNNN........"
  ];
  const bell = [
    "..N..",
    ".OGO.",
    ".GGG.",
    "OGGGO",
    "O.O.O"
  ];
  const light = [
    ".Y.",
    "YWY",
    "YYY"
  ];
  const bug = [
    "n.n",
    ".Y."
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
    paint(leaves, 0, 0);
    for (const [x, y, delay] of [[0,4,0],[10,7,10],[9,1,20]]) {
      paint(bell, x, y);
      if (t >= delay && t < delay + 19) paint(light, x + 1, y + 1);
    }
    if (t >= 23 && t < 51) {
      const k = t - 23;
      paint(bug, 8 + Math.round(k / 5.5), 5 - Math.round(0.15 * k + Math.sin(k / 3)));
    }
    return canvas;
  };
})();
return firelily_8bit;
},
function(){
const binoculars_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", b: "#2a56ae", G: "#ffbf2f", H: "#733828",
    B: "#59587b", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    n: "#bcf4ff", W: "#fffefd"
  };
  const body = [
    "...BBBB...BBBB...",
    "..aaaaa...aaaaa..",
    "..abbbaaaaabbba..",
    ".abbbbaGGGabbbba.",
    ".abbaaaGGGaaabba.",
    ".aaaaaaGGGaaaaaa.",
    "aaXXXaaaaaaaXXXaa",
    "aXZZZXaaaaaXZZZXa",
    "aXZZZXXaaaXXZZZXa",
    "aZZZZZZaaaZZZZZZa",
    ".aZZZZa...aZZZZa.",
    "..aaaa.....aaaa.."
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
    const k = Math.round((1 - Math.cos(t * Math.PI / 20)) * 2);
    paint(body, 0, 2);
    for (const x of [4, 12]) {
      const radius = (8 - k) / 3.2;
      for (let u = -2; u <= 2; u++) {
        for (let v = -2; v <= 2; v++) {
          const distance = Math.hypot(u,v);
          if (distance <= radius) {
            dot(x + u, 10 + v, distance < radius - 1.2 ? "b" : distance < radius - 0.55 ? "a" : "Q");
          }
        }
      }
      dot(x - 1, 9, "W");
      dot(x - 2, 10, "n");
    }
    for (let x = 7; x <= 9; x++) {
      if ((x + Math.floor(t / 2)) % 4 < 2) dot(x, 5, "H", 1, 3);
    }
    return canvas;
  };
})();
return binoculars_8bit;
},
function(){
const stamina_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#59587b", W: "#fffefd", C: "#daeaff", c: "#258ee8",
    E: "#bf1c39", L: "#adec55", U: "#4db349", a: "#202e63"
  };
  const shoe = [
    "WW.WWW.....",
    "EWWWWCW....",
    "EWWcccWW...",
    "WWccWWWWWW.",
    "WWWWWWWWWWW",
    ".CCCCCCCCCC"
  ];
  const meter = [
    "..aaaaaaaa",
    ".aaaaaaaaa",
    ".aaaaaaaa.",
    "aaaaaaaaa.",
    "aaaaaaaa.."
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
    const step = (frame % 48 + 4) % 48;
    const beat = Math.max(0, Math.sin(step * Math.PI / 6));
    paint(meter, 7, 4);
    for (let i = 0; i < 3; i++) {
      const on = step < 8 + (2 - i) * 12 || step > 41 + i;
      for (let j = 0; j < 4; j++) {
        const x = 9 + i * 3 - Math.floor((j + 1) / 2);
        dot(x, j + 4, on ? j === 0 ? "L" : "U" : "B", 2);
      }
    }
    shoe.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const y = 8 + j - Math.round(beat * (10 - i) * 0.22);
        dot(i, y, row[i]);
      }
    });
    return canvas;
  };
})();
return stamina_8bit;
},
function(){
const hourly_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", U: "#4db349", B: "#59587b", S: "#8893b6",
    W: "#fffefd", b: "#2a56ae", D: "#453049"
  };
  const clock = [
    "...SSSSS...",
    "..SWWWWWS..",
    ".SWWWWWWWS.",
    "SWWWWWWWWWS",
    "SWWWWWWWWWS",
    "SWWWWWWWWWS",
    "SWWWWWWWWWS",
    "SWWWWWWWWWS",
    ".SWWWWWWWS.",
    "..SWWWWWS..",
    "...BBBBB..."
  ];
  const arrow = [
    "UUUUU",
    ".UUU.",
    "..U.."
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
    const turn = -(frame % 48) * Math.PI / 24;
    paint(clock, 3, 3);
    for (const [angle, length, ink] of [[turn - Math.PI / 2,3,"D"],[turn + 0.46,2,"b"]]) {
      for (let i = 1; i <= length; i++) {
        dot(8 + Math.round(Math.cos(angle) * i), 8 + Math.round(Math.sin(angle) * i), ink);
      }
    }
    dot(8, 8, "G");
    for (let y = -8; y <= 8; y++) {
      for (let x = -8; x <= 8; x++) {
        const u = x * Math.cos(turn) + y * Math.sin(turn);
        const v = y * Math.cos(turn) - x * Math.sin(turn);
        const distance = Math.hypot(x, y);
        if (distance >= 6.7 && distance <= 8.4 && (u > -3 || v < -0.2)) dot(8 + x, 8 + y, "U");
        const ink = arrow[Math.round(v)]?.[Math.round(u) + 8];
        if (ink) dot(8 + x, 8 + y, ink);
      }
    }
    return canvas;
  };
})();
return hourly_8bit;
}
]);
