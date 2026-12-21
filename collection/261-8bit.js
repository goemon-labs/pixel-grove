window.pixelBatch("261-8bit",[
function(){
const painter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    M: "#7e1933", R: "#f43c49", H: "#733828", J: "#aa5128",
    t: "#ffdab3", c: "#258ee8", d: "#64ceff", b: "#2a56ae",
    Y: "#fff28a", K: "#251728", a: "#202e63", T: "#ea9647",
    U: "#4db349", W: "#fffefd"
  };
  const artist = [
    ".....M......",
    "...RRRRRRRR.",
    ".RRRRRRRRRRR",
    "RRRRRRRRRRR.",
    ".JJJHHHHHHH.",
    ".JJHHtttttt.",
    ".HHHttKtttK.",
    "..HHttKtttK.",
    "...Httttttt.",
    "..ccWWtWWcc.",
    ".bccccYccccb",
    ".bcccctcccbb",
    ".bcccccYcccb",
    "..bbbbbbbbb.",
    "..aaa...aaa.",
    "..KKK...KKK.",
    ".KKKK..KKKK."
  ];
  const tray = [
    "..TTTTT..",
    ".TRTUTYT.",
    "TTRTUTTcc",
    "TttTTTTTT",
    ".JTTTttJ.",
    "..JJJJJ.."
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
    const dip = Math.min(1, Math.max(0, Math.min((t - 4) / 11, (26 - t) / 6)));
    const stroke = Math.min(1, Math.max(0, Math.min((t - 26) / 8, (52 - t) / 10)));
    paint(artist, 0, 0);
    paint(tray, 0, 10);
    const pose = u => [10 + Math.round(2 * u), 10 - Math.round(u), -1.08 + 0.62 * u];
    if (t >= 26 && t < 47) {
      for (let i = 0; i <= Math.min(16, (t - 26) * 2); i++) {
        const [cx, cy, a] = pose(i / 16);
        const x = cx + Math.round(5 * Math.cos(a));
        const y = cy + Math.round(5 * Math.sin(a));
        dot(x, y, "c");
        dot(x, y - 1, "d");
      }
    }
    const [cx, cy, base] = pose(stroke);
    const angle = base + 3.95 * dip;
    const x = cx + Math.round(2 * dip);
    for (let i = -2; i <= 5; i++) {
      dot(x + Math.round(i * Math.cos(angle)), cy + Math.round(i * Math.sin(angle)), i > 3 ? "c" : "H");
    }
    dot(x - 1, cy, "t", 3, 2);
    return canvas;
  };
})();
return painter_8bit;
},
function(){
const moonwolf_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8893b6", B: "#59587b", A: "#acbfe0", D: "#453049",
    W: "#fffefd", P: "#ff8980", K: "#251728", Y: "#fff28a",
    n: "#bcf4ff", f: "#49266a", g: "#7241b1", C: "#daeaff"
  };
  const body = [
    "...AWWWWW...",
    "..SSWWWWWWA.",
    ".SSBBWWWWAA.",
    ".BBBAAWWBSS.",
    "BBSSAAWASSSB",
    "BBSBBBWBBSSB",
    "BB.Bgggfg.BB",
    ".D.gggfggg.D",
    "..gf.g..gf..",
    "..SS....SS..",
    "..SSC...SSC.",
    "..SCCC..SCCC"
  ];
  const head = [
    "B......B....",
    "BPB...BPB...",
    "BPPSBBPPB...",
    ".BSBBBBB....",
    ".BSSSYYYCCKK",
    ".SSBBBBCCCCK",
    "SSBBBDDWW...",
    ".BBBDD......"
  ];
  const alert = [
    "B.....B.....",
    "BPB.BPB...KK",
    "BPSBPB...CCK",
    ".BBBBBYYCCC.",
    ".SSSBYYCCW..",
    ".SBBBBBCW...",
    "SSBBBDD.....",
    ".BBDD......."
  ];
  const howl = [
    ".....B....KK",
    "B..BPB...CCK",
    "BPBBP...CCC.",
    "BPSBBYYCCW..",
    ".BSSBYCCW...",
    ".SSBBBC.....",
    "SSBBD.......",
    ".BBD........"
  ];
  const jaw = [
    "DCCCCW",
    ".DDDC."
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
    const t = frame % 52;
    const call = Math.min(1, Math.max(0, Math.min(t - 6, 40 - t) / 9));
    paint(body, 1, 5);
    paint(jaw, 8, 7 - Math.round(call));
    paint(call < 0.3 ? head : call < 0.8 ? alert : howl, 3, 1 - Math.round(call));
    if (call === 1) {
      for (let j = 0; j < 3; j++) dot(14 + Math.round((j + t % 3) / 2), 2 * j, "n");
    }
    return canvas;
  };
})();
return moonwolf_8bit;
},
function(){
const duckling_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#fff28a", O: "#ca7026", J: "#aa5128",
    G: "#ffbf2f", F: "#fff2ce", P: "#ff8980", d: "#64ceff",
    W: "#fffefd", n: "#bcf4ff", c: "#258ee8"
  };
  const pool = [
    "..cccccccccccc..",
    ".cc..........cc.",
    "c..............c",
    ".cc..........cc.",
    "...cccccccccc..."
  ];
  const bird = [
    ".......YY.....",
    ".....YYYYYY...",
    "....YYYYYYYY..",
    "....YYYYYYYY..",
    "....YYKYYYKK..",
    "....YYKYYOOOOG",
    "....YPPYJJJOOO",
    "G..YYYYYYYY...",
    "GGYYYYYYYYYG..",
    ".GGGGYYYYYFG..",
    "..GGGFFFFFG...",
    "...GGGGGGG...."
  ];
  const wing = [
    "GGGGG.",
    ".GYYGG",
    ".GGGG.",
    "..OO.."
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
    const beat = Math.sin(t * Math.PI / 6);
    const bob = Math.round(beat);
    paint(pool, 0, 11);
    paint(bird, 1, 1 + bob);
    wing.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const y = 9 + bob + j + Math.round((i - 4) * 0.6 * beat);
        dot(2 + i, y, row[i]);
      }
    });
    for (let i = 0; i < 3; i++) {
      const age = (t + i * 4) % 12;
      const arc = Math.round(age * (12 - age) / (3.5 * (i + 3)));
      const x = i === 2 ? 12 + Math.round(age / 4) : 3 + i * 2 - Math.round(age / 4);
      dot(x, 13 - arc, "d");
      if (age < 8) dot(x, 12 - arc, "n");
    }
    dot(3, 14, "n", 5);
    dot(3, 14, "W");
    return canvas;
  };
})();
return duckling_8bit;
},
function(){
const iceskate_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", R: "#f43c49", C: "#daeaff", S: "#8893b6",
    B: "#59587b", H: "#733828", d: "#64ceff", n: "#bcf4ff"
  };
  const skate = [
    "CCCCCC........",
    "CWWWWWRR......",
    "CWWWRRR.......",
    "CWWWWRR.......",
    "CWWWRRWW......",
    "CWWWWWRWW.....",
    "CWWWWWWRRW....",
    "CWWWWWWWWWWWW.",
    "CCCCCCCCCCCCCW",
    "HHHHHHHHHHHHHH",
    ".SS......SS...",
    ".SS......SS..S",
    "BWWWWWWWWWWWWS",
    ".SSSSSSSSSSS.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const glide = Math.sin(t * Math.PI / 24);
    const x = 1 + Math.round(glide);
    skate.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const y = Math.round((i - 10) * 0.12 * Math.max(glide, 0));
        dot(i + x, j + 1 + y, row[i]);
      }
    });
    if (t < 23) {
      for (let i = 0; i < 4; i++) {
        const k = (t + 3 * i) % 12;
        const y = 13 - Math.round(k * (12 - k) * (i + 2) / 38);
        const px = x + 2 - Math.round(k / 3.8);
        dot(px, y, "d");
        dot(px, y - 1, "n");
      }
    }
    return canvas;
  };
})();
return iceskate_8bit;
},
function(){
const sundae_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#3bd7bf", N: "#237942", F: "#fff2ce", R: "#f43c49",
    P: "#ff8980", C: "#daeaff", W: "#fffefd", H: "#733828",
    T: "#ea9647", I: "#ffdf9e", Q: "#0b5263", Z: "#10959a"
  };
  const glass = [
    "XXXXXXXXXXXX",
    "QHHIIPPPIIHQ",
    ".XCWWIIIHHX.",
    ".XIWIIHHHZX.",
    "..XCHHHHXX..",
    "...QXXXZQ...",
    "....QWWQ....",
    "....QCXQ....",
    "..CWWXXZZZ..",
    ".CCXXXXXXXX."
  ];
  const ice = [
    "..........TI",
    ".........TI.",
    "......FFFIT.",
    ".FFF.FWWWFT.",
    "IWWFFIWWWHHH",
    "IFFFIIHHHHHH",
    ".IIITTTTTTH."
  ];
  const rim = [
    "XWWXXXXXXXXX",
    ".QQQQQQQQQQ."
  ];
  const cherry = [
    "...N",
    "..N.",
    ".RR.",
    "RPRR",
    ".RR."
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
    const sink = Math.round((1 - Math.cos(t * Math.PI / 24)) / 2);
    paint(glass, 2, 7);
    paint(ice, 2, 1 + sink);
    cherry.forEach((row, j) => {
      const roll = Math.round((4 - j) * 0.25 * Math.sin(t * Math.PI / 12));
      for (let i = 0; i < row.length; i++) dot(6 + i + roll, sink + j, row[i]);
    });
    paint(rim, 2, 7);
    return canvas;
  };
})();
return sundae_8bit;
},
function(){
const tractor_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", G: "#ffbf2f", V: "#154336",
    U: "#4db349", N: "#237942", Y: "#fff28a", W: "#fffefd",
    n: "#bcf4ff", S: "#8893b6"
  };
  const cab = [
    "...VVVVVVV......",
    "..UUUUUUUU......",
    "..UUWnnnnV......",
    "..UUnnnnnV......",
    "..UUnnnnnV......",
    "VUUUUUUUUUUUUUUY",
    "VNNNNNNUUUUUSDSD",
    ".VVVVVVNNNNNSDSD",
    "..DDDDDDDDDDDDDD"
  ];
  const big = [
    "..KKK..",
    ".KKKKK.",
    "KKGGGKK",
    "KKGGGKK",
    "KKGGGKK",
    ".KKKKK.",
    "..KKK.."
  ];
  const small = [
    ".KKK.",
    "KKGKK",
    "KGGGK",
    "KKGKK",
    ".KKK."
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
    const a = frame % 36 * Math.PI / 18;
    const y = 2 + Math.round(0.65 * Math.sin(3 * a));
    paint(cab, 0, y);
    dot(6 + Math.round(Math.sin(2 * a)), y + 3, "K", 2);
    dot(7, y + 4, "K");
    dot(12, y + 2, "D", 1, 3);
    dot(12 + Math.round(0.65 * Math.sin(6 * a)), y + 1, "D", 2);
    paint(big, 1, 8);
    paint(small, 11, 10);
    for (const [x, y, speed, radius] of [[4,11,2,2],[13,12,3,1.6]]) {
      for (let j = 0; j < 3; j++) {
        const phi = a * speed + j * 2 * Math.PI / 3;
        dot(x + Math.round(radius * Math.cos(phi)), y + Math.round(radius * Math.sin(phi)), "S");
      }
    }
    return canvas;
  };
})();
return tractor_8bit;
},
function(){
const hatching_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", G: "#ffbf2f", T: "#ea9647", I: "#ffdf9e",
    J: "#aa5128", D: "#453049", F: "#fff2ce", N: "#237942",
    U: "#4db349", K: "#251728"
  };
  const top = [
    "....OOO....",
    "...IITOO...",
    "..IIIGGOO..",
    ".OIIOGOOOO.",
    ".OOOGGGOOO.",
    "OOOOOOOTTOO",
    "OO.TO.OO.OO",
    ".O..O....O."
  ];
  const base = [
    "..O..O..T..",
    "GGOOGGOTTOO",
    "OGGGGOOOTOO",
    ".OOTTTTTTO.",
    ".JOOOOOOOJ.",
    "..JJOOOJJ..",
    "....JJJ...."
  ];
  const eyes = [
    ".DDDDDDDDD.",
    "DDDDDDDDDDD",
    "DDFNUDDFNUD",
    "DDFNUDDFNUD",
    "DDDDDDDDDDD",
    ".DDDDDDDDD."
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
    const stage = (frame % 64 + 32) % 64;
    const gap = Math.round(11 * Math.max(0, Math.min(1, (stage - 19) / 6, (51 - stage) / 7)));
    const open = stage >= 20 && stage <= 51;
    const shake = stage >= 4 && stage < 17 ? Math.sin(stage * Math.PI / 3) : 0;
    if (open) paint(eyes, 2, 9 - Math.round(gap / 3));
    paint(base, 2, 9);
    top.forEach((row, j) => {
      const dx = Math.round((12 - j) * shake / 11);
      for (let i = 0; i < row.length; i++) {
        const dy = open && i < 1 && gap > 9 ? -1 : 0;
        dot(2 + i + dx, 3 + j - Math.round(gap / 4) + dy, row[i]);
      }
    });
    if (!open && stage > 12) {
      for (let i = 0; i < Math.min(11, 1.5 * (stage - 12)); i++) {
        dot(2 + i, 9 + [0,1,0,-1][i % 4], "K");
      }
    }
    return canvas;
  };
})();
return hatching_8bit;
},
function(){
const oilcan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", H: "#733828", O: "#ca7026", W: "#fffefd",
    R: "#f43c49", A: "#acbfe0", M: "#7e1933", J: "#aa5128",
    Y: "#fff28a", P: "#ff8980"
  };
  const body = [
    "...........WWWWW",
    "..........WWAAAA",
    "...GGGG..WA.....",
    "...OOOO.WA......",
    "..RRRRRRA.......",
    ".RPPPPPRRR......",
    "RRRRRRRRRRR.....",
    "RRRRRRRRRRR.....",
    ".MMMMMMMMM......",
    "..HHHHHHH......."
  ];
  const pump = [
    "OOOOOO",
    "GGGGGG",
    "..YG..",
    "..YG..",
    "..YG.."
  ];
  const drop = [
    ".J.",
    ".G.",
    "GYG",
    ".J."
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
    const push = Math.min(1, Math.max(0, Math.min(t - 3, 25 - t) / 7));
    paint(pump, 2, 2 + Math.round(2 * push));
    paint(body, 0, 5);
    if (t >= 6 && t < 31) {
      const h = Math.min(4, 1 + Math.floor((t - 6) / 4));
      const dy = Math.round(Math.max(0, t - 19) ** 2 / 25);
      for (let j = 0; j < h; j++) {
        const row = drop[Math.floor(4 * j / h)];
        for (let i = 0; i < row.length; i++) dot(13 + i, 7 + j + dy, row[i]);
      }
    }
    return canvas;
  };
})();
return oilcan_8bit;
},
function(){
const teleportpad_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    h: "#9c6cfa", i: "#cbb7ff", g: "#7241b1", f: "#49266a",
    G: "#ffbf2f", Y: "#fff28a", d: "#64ceff", c: "#258ee8",
    W: "#fffefd", n: "#bcf4ff"
  };
  const circle = [
    ".....hhhhhhh.....",
    "..hhh.......hhh..",
    ".h..ggiiiiigg..h.",
    "h.gg.........gg.h",
    "h.g....hhh....g.h",
    "h.gg.........gg.h",
    ".h..ggiiiiigg..h.",
    "..fff.......fff..",
    ".....hhhhhhh....."
  ];
  const rune = [
    ".G.",
    "GYG",
    ".G."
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
    const phase = t * Math.PI / 24;
    paint(circle, 0, 7);
    for (let i = 0; i < 6; i++) {
      const a = phase + i * Math.PI / 3;
      paint(rune, 7 + Math.round(7 * Math.cos(a)), 10 + Math.round(4 * Math.sin(a)));
    }
    for (let i = 0; i < 3; i++) {
      const x = 4 + 4 * i;
      const k = (t + 16 - 4 * i) % 48;
      const h = Math.floor(Math.max(0, Math.sin(k * Math.PI / 32)) * (i === 1 ? 10 : 7));
      for (let j = 0; j < h; j++) {
        if (j < h - 3) dot(x - 1, 11 - j, "c", 3);
        dot(x, 11 - j, j < h - 4 ? "W" : "d");
      }
      if (h > 0) {
        dot(x - 1, 11 - h, "n", 3);
        dot(x, 10 - h, "n");
      }
    }
    return canvas;
  };
})();
return teleportpad_8bit;
},
function(){
const attachment_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#bcf4ff", b: "#2a56ae", d: "#64ceff", W: "#fffefd",
    A: "#acbfe0", B: "#59587b"
  };
  const page = [
    ".nnnnnnn...",
    "nnnnnnnbb..",
    "nnnnnnnbbb.",
    "nnnnnnnbbbb",
    "nnnnndddddd",
    "nnndddddddd",
    "ndddddddddd",
    "ndddddddddd",
    "ndddddddddd",
    "ndddddddddd",
    "ndddddddddd",
    "ndddddddddd",
    ".bbbbbbbbb."
  ];
  const behind = [
    ".....BAAA.",
    "....BA..WB",
    "...BA....B",
    "..BA......",
    ".BA.......",
    "BA........"
  ];
  const clip = [
    "........WB.",
    "....WWW..B.",
    "...WB.BW.AB",
    "..WB..AB.WB",
    ".WB..AB.WB.",
    "WB..AB.WB..",
    "WB.AB.WB...",
    "WB...WB....",
    ".WWWWB.....",
    "..BBB......"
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
    const k = (frame % 48 + 16) % 48;
    const dx = 2 - Math.round(2 * Math.max(0, Math.min(1, (k - 2) / 11, (44 - k) / 10)));
    paint(behind, 3 + dx, 2 - dx);
    paint(page, 0, 3);
    paint(clip, 3 + dx, 3 - dx);
    if (k > 14 && k <= 24) {
      const r = Math.round((5 - Math.abs(k - 19)) / 3);
      dot(12 - r, 5, "W", 2 * r + 1);
      dot(12, 5 - r, "W", 1, 2 * r + 1);
    }
    return canvas;
  };
})();
return attachment_8bit;
}
]);
