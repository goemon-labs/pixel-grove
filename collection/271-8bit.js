window.pixelBatch("271-8bit",[
function(){
const ringleader_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd",
    E: "#bf1c39", R: "#f43c49", G: "#ffbf2f", H: "#733828",
    s: "#f39964", t: "#ffdab3", M: "#7e1933"
  };
  const tails = [
    ".GGGRWKKWGGG",
    ".GGGRRGWRRGG",
    ".RRRGRWGRRR.",
    ".WWWRGRRGRR.",
    ".RRRMKKKKKK.",
    ".RRMDDK.KDD.",
    ".RM.DDK.KDD.",
    ".M.KKKK.KKKK"
  ];
  const face = [
    "..HHHHHHH..",
    ".HHHHttttt.",
    ".HHtttKttK.",
    ".tHttttsstt",
    "..HtKKKsKKK",
    "...sKKttKK."
  ];
  const hat = [
    "..KDDKKKKKK..",
    "..KDDKKKKKK..",
    "..KDDKKKKKK..",
    "..RRRRRRRGG..",
    ".KKKKKKKKKKWW",
    "...........WW"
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
    const lift = Math.min(1, Math.max(0, Math.min(t - 5, 50 - t) / 10));
    const bow = Math.min(1, Math.max(0, Math.min(t - 15, 41 - t) / 9));
    const x = Math.round(1.25 * lift);
    const y = Math.round(2 * lift);
    for (let j = 0; j <= 5 + y; j++) {
      dot(11 + Math.round(j * (2 + x) / (5 + y)), 11 - j, "E", 2);
    }
    paint(tails, 1, 9);
    face.forEach((row, j) => {
      const dx = Math.round((6 - j) * bow / 4);
      for (let i = 0; i < row.length; i++) {
        dot(2 + i + dx, 6 + j + Math.round(i * bow / 9), row[i]);
      }
    });
    paint(hat, 1 + x, 2 - y);
    return canvas;
  };
})();
return ringleader_8bit;
},
function(){
const snowyeti_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", C: "#daeaff", A: "#acbfe0",
    d: "#64ceff", n: "#bcf4ff", Q: "#0b5263", Z: "#10959a",
    G: "#ffbf2f", O: "#ca7026", S: "#8893b6"
  };
  const beast = [
    ".......W......",
    "..GG.WWWWW.GG.",
    ".GGWWWWWWWWWGO",
    ".OOWWddnnnnndO",
    "..WWddKnnnKnd.",
    ".WWCdddnQQndZ.",
    ".WWCZQQWQQWQZ.",
    "WWWCCCZZZZZCCW",
    "WCCCWWWWWWWCCC",
    ".CAWWWWWWWWWAC",
    "..AWWWWWWWCCCA",
    "..ACCAAAACCCA.",
    "..AAAC..AAACC.",
    "..SSSS..SSSSS."
  ];
  const paws = [
    ".WWWW......WWWW",
    "WWWCCC....CCWWW",
    "WCCdddd..ddddCC",
    ".CAddQd..dQddAC",
    "..AQQQQ..QQQQA."
  ];
  const ball = [
    ".WWW.",
    "WWWWW",
    "WWWWC",
    "AWWCA",
    ".SSS."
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
    const age = (frame % 44 + 9) % 44;
    const lift = Math.round(Math.max(0, (age - 4) * (24 - age) / 3.3));
    const pawsUp = Math.max(0, Math.min(8 - age, age - 1) / 3, Math.min(age - 20, 27 - age) / 4);
    paint(beast, 0, 2);
    paint(paws, 0, 8 - Math.round(2 * pawsUp));
    paint(ball, 6, 8 - Math.round(lift * 4 / 15));
    if (age >= 24 && age < 32) {
      const k = age - 24;
      for (let i = -2; i <= 2; i++) {
        const h = Math.round(k * (7 - k) * (i % 2 ? 0.28 : 0.15));
        dot(8 + Math.round(i * (4 + k) / 3), 10 - h, "C");
      }
    }
    return canvas;
  };
})();
return snowyeti_8bit;
},
function(){
const whaleshark_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", a: "#202e63", b: "#2a56ae", A: "#acbfe0",
    c: "#258ee8", W: "#fffefd", C: "#daeaff"
  };
  const back = [
    "....a........",
    "....ab.......",
    "...abbbbbbb..",
    "..bWbcWccWbbb",
    ".bccWccWccWcb",
    "bbcWccbbKbccc",
    ".bbbbbbbbbaaa",
    "..AACCCC....."
  ];
  const fin = [
    "..bb",
    ".bbb",
    ".ba.",
    "aa.."
  ];
  const closed = [
    "..aaaaKKKKK",
    ".AACCCCCCA.",
    "...CAAAA..."
  ];
  const open = [
    "..aaaaKKKKK",
    ".AACCKKKKKK",
    "...AACCCCC.",
    ".....AAA..."
  ];
  const tail = [
    "a......",
    "ab.....",
    "abb....",
    ".abb...",
    ".abcbb.",
    "..bcbbb",
    "..bbcbb",
    ".abbb..",
    ".abb...",
    "abb....",
    "aa....."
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
    const y = 3 + Math.round(0.65 * Math.sin(phase));
    const swish = Math.sin(phase * 2);
    tail.forEach((row, j) => {
      const dx = Math.round((5 - j) * 0.21 * swish);
      for (let i = 0; i < row.length; i++) dot(1 + i + dx, y - 1 + j, row[i]);
    });
    paint(Math.sin(phase) > 0.35 ? open : closed, 5, y + 6);
    paint(back, 3, y);
    fin.forEach((row, j) => {
      const dx = Math.round(j * 0.36 * Math.sin(phase * 2 - 1));
      for (let i = 0; i < row.length; i++) dot(6 + i + dx, y + 6 + j, row[i]);
    });
    return canvas;
  };
})();
return whaleshark_8bit;
},
function(){
const boomstick_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", T: "#ea9647", Y: "#fff28a",
    a: "#202e63", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    W: "#fffefd"
  };
  const carriage = [
    "......HHHOOHH.",
    "....OOOOTTTBDD",
    "..OOOTTOOOOGGD",
    ".HOOOHHHHHHDD.",
    "HHHHH....DDD.."
  ];
  const barrel = [
    ".........GGG.",
    ".......GGDBDG",
    ".....BBGDKKKD",
    "...BBBDGDKKKD",
    "..GYBDDDGDKD.",
    "BBBGGDDDDGGG.",
    "DBDDGDDDD....",
    ".DDDDGDK.....",
    "..KKKK......."
  ];
  const wheel = [
    "..OOO..",
    ".OHHHO.",
    "OHOTOHO",
    "OHGYGHO",
    "OHOTOHO",
    ".OHHHO.",
    "..OOO.."
  ];
  const orb = [
    ".d.",
    "dWc",
    ".ca"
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
    const age = (frame % 36 + 16) % 36;
    const kick = [0, 2, 4, 4, 3, 2, 1, 1][age - 12] || 0;
    const recoil = Math.round(kick / 3);
    paint(carriage, 0, 10);
    paint(barrel, 1 - recoil, 2 + Math.round(kick / 4));
    paint(wheel, 2, 9);
    if (age > 4 && age <= 12) {
      dot(12, 4, "d");
      if (age >= 9) dot(11, 4, "d", 2, 2);
    }
    if (age >= 12 && age < 18) {
      const k = age - 12;
      paint(orb, 11 + Math.round(k * 0.6), 3 - Math.round(k * 0.53));
      const r = Math.round((6 - k) / 3);
      dot(12 - recoil - r, 4 + recoil, "n", 2 * r + 1);
      dot(12 - recoil, 4 + recoil - r, "n", 1, 2 * r + 1);
    }
    return canvas;
  };
})();
return boomstick_8bit;
},
function(){
const avocado_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#154336", N: "#237942", L: "#adec55", U: "#4db349",
    Y: "#fff28a", F: "#fff2ce", O: "#ca7026", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128", H: "#733828"
  };
  const half = [
    ".....NNN.....",
    "....NLLLN....",
    "...NLLYLLN...",
    "..NLLYYYLLN..",
    "..NLYFYYYLN..",
    ".NLLYFYYYLLN.",
    ".NLYYFYYYYLN.",
    "NLLYYIIIYYLLN",
    "NLYITTTTTIYLN",
    "NLYITTTTTIYLN",
    "NLYYIIIIIYYLN",
    "VLLYYYYYYYLLN",
    ".VLLTTTTTLLV.",
    ".VNLLLLLLLNV.",
    "..VVNUUUNVV..",
    "....VVVVV...."
  ];
  const pit = [
    "..TTT..",
    ".TTOOO.",
    "TTOOOOJ",
    "TOOOOOJ",
    "OOOOOJJ",
    ".OJJJH.",
    "..HHH.."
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
    const k = frame % 40 - 6;
    const lift = Math.max(0, Math.round(k * (20 - k) / 6));
    const spin = Math.min(1, Math.max(0, k / 20)) * Math.PI * 2;
    const x = 7 + Math.round(1.6 * Math.sin(spin / 2));
    const y = 10 - Math.round(lift * 0.28);
    paint(half, 1, 0);
    paint(pit, x - 3, y - 3);
    const a = spin - 2.3;
    dot(x + Math.round(Math.cos(a) * 2), y + Math.round(Math.sin(a) * 2), "I", 2);
    return canvas;
  };
})();
return avocado_8bit;
},
function(){
const treehouse_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", N: "#237942", V: "#154336", H: "#733828",
    J: "#aa5128", T: "#ea9647", o: "#ff6b22", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", L: "#adec55"
  };
  const oak = [
    "....UUUU........",
    "..ULLLUUUUUUU...",
    ".ULLLUUUUUUULUU.",
    "ULUUUUUUUUUULLUU",
    "UUUUNNNNNNNUUUUU",
    "NUUUUUUVVNUUUUUN",
    ".NUUUUUH..VNNUN.",
    "..VNNNJJ...VVV..",
    ".UUVVJJJH.......",
    "..NNUHJJH.......",
    "...VJHJJH.......",
    "....JHTJH.......",
    "....JTJJH.......",
    "....JTHJH.......",
    "...JJHHJH.......",
    "..JHH..HHH......"
  ];
  const cabin = [
    ".....ooooo....",
    "...Goooooooo..",
    "..GooooJooooo.",
    ".GoooooJoooooJ",
    "JJJJJJJJJJJJJJ",
    "..THHHOYHYOO..",
    "..OJJHOHHHOO..",
    "..OJGHOYHYOO..",
    ".HHHHHHHHHHHHH",
    "..JJJJJJJJJJJJ"
  ];
  const rungs = [
    "G..G",
    "THHT",
    "G..G",
    "THHT",
    "G..G",
    "THHT"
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
    const k = (t + 29) % 60;
    const n = Math.min(21, Math.max(0, Math.min(k - 3, 55 - k) * 2));
    paint(oak, 0, 0);
    for (let j = 0; j < Math.round(n * 2 / 7); j++) {
      const dx = Math.round(j * Math.sin(t * Math.PI / 10 - j * 0.35) / 8);
      for (let i = 0; i < 4; i++) dot(11 + dx + i, 10 + j, rungs[j][i]);
    }
    paint(cabin, 1, 1);
    if (k > 9 && k < 43) {
      dot(8, 6, "F");
      dot(10, 8, "F");
    }
    return canvas;
  };
})();
return treehouse_8bit;
},
function(){
const eclipse_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", K: "#251728", Y: "#fff28a", o: "#ff6b22",
    G: "#ffbf2f", W: "#fffefd"
  };
  const sun = [
    ".....ooo.....",
    "...ooGGGoo...",
    "..oGGYYYGGo..",
    ".oGYYYYYYYGo.",
    ".oGYYYYYYYGo.",
    "oGYYYYYYYYYGo",
    "oGYYYYYYYYYGo",
    "oGYYYYYYYYYGo",
    ".oGYYYYYYYGo.",
    ".oGYYYYYYYGo.",
    "..oGGYYYGGo..",
    "...ooGGGoo...",
    ".....ooo....."
  ];
  const moon = [
    "...aaa...",
    "..aKKKa..",
    ".aKKKKKa.",
    "aKKKKKKKa",
    "aKKKKKKKa",
    "aKKKKKKKa",
    ".aKKKKKa.",
    "..aKKKa..",
    "...aaa..."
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
    const k = (frame % 64 + 32) % 64;
    const dx = Math.round((k - 32) * 1.48);
    for (let j = 0; j < 16; j++) {
      const a = j * Math.PI / 8;
      for (let r = 6; r <= (j % 2 ? 7 : 8); r++) {
        dot(8 + Math.round(r * Math.cos(a)), 8 + Math.round(r * Math.sin(a)), "G");
      }
    }
    paint(sun, 2, 2);
    moon.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = 4 + i + Math.round(dx * 0.25);
        if ((x - 8) ** 2 + (j - 4) ** 2 <= 35) dot(x, 4 + j, row[i]);
      }
    });
    if (Math.abs(dx) < 8) {
      const r = Math.ceil((8 - Math.abs(dx)) / 3);
      dot(12 - r, 4, "W", 2 * r + 1);
      dot(12, 4 - r, "W", 1, 2 * r + 1);
      if (r > 1) {
        dot(11, 3, "Y");
        dot(13, 5, "Y");
      }
    }
    return canvas;
  };
})();
return eclipse_8bit;
},
function(){
const hourcandle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff2ce", W: "#fffefd", I: "#ffdf9e", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", o: "#ff6b22",
    Z: "#10959a"
  };
  const stand = [
    "....FFZFF.......",
    "...FWFFFFI......",
    "...FWFFFFI......",
    "...FWFFFFI..GGG.",
    "...FWFFFFI.GY.OG",
    "...FWFFFFI.G...G",
    "...FFFFFFIOG...G",
    ".GGTTTTTTTGGG.G.",
    "GYGGGGGGGGGGOGO.",
    ".OOYYYYGGGGGOO..",
    "...OOOOOOOOO...."
  ];
  const fire = [
    "..o...",
    "..oo..",
    ".ooGo.",
    ".oGYo.",
    "oGGYYo",
    ".oZZo."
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
    const flow = Math.sin(t * Math.PI / 6) + Math.sin(t * Math.PI / 12);
    paint(stand, 0, 5);
    fire.forEach((row, j) => {
      const dx = Math.round(flow * (5 - j) / 7);
      for (let i = 0; i < row.length; i++) dot(4 + dx + i, j, row[i]);
    });
    const drop = Math.round(15 * (t / 48) ** 2);
    const y = 6 + Math.round(drop / 3.5);
    dot(8, 6, "I", 1, y - 5);
    dot(8, y, "F", 2);
    dot(8, y + 1, "T");
    return canvas;
  };
})();
return hourcandle_8bit;
},
function(){
const resetwheel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", O: "#ca7026", R: "#f43c49", Y: "#fff28a",
    P: "#ff8980", M: "#7e1933", o: "#ff6b22",
    U: "#4db349", X: "#3bd7bf", c: "#258ee8", h: "#9c6cfa",
    r: "#de4180"
  };
  const rim = [
    ".....GGGGG.....",
    "...GGYYYYYGG...",
    "..GGGGGGGGGGG..",
    ".GGGGGGGGGGGGG.",
    ".GGGGGGGGGGGGG.",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "YGGGGGGGGGGGGGY",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    ".GGGGGGGGGGGGG.",
    ".OGGGGGGGGGGGO.",
    "..OGGGGGGGGGO..",
    "...OOGGGGGOO...",
    ".....OOOOO....."
  ];
  const hub = [
    ".OOO.",
    "OGYGO",
    "OGRGO",
    "OGGGO",
    ".OOO."
  ];
  const pointer = [
    "RRPPR",
    "RRGRR",
    ".RRR.",
    "..M.."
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
    const t = frame % 72;
    const k = Math.min(1, Math.max(0, (t - 4) / 46));
    const turn = Math.PI * 6 * (1 - (1 - k) ** 2);
    const colors = "RoGUXchr";
    paint(rim, 1, 2);
    for (let y = -6; y <= 6; y++) {
      for (let x = -6; x <= 6; x++) {
        if (x * x + y * y > 36) continue;
        const sector = Math.floor((Math.atan2(x, -y) - turn) * 4 / Math.PI + 32.5) % 8;
        const flash = sector === 0 && t > 50 && t < 68 && t % 8 < 4;
        dot(8 + x, 9 + y, flash ? "Y" : colors[sector]);
      }
    }
    paint(hub, 6, 7);
    const lean = t > 4 && t < 48 ? Math.round(0.75 * Math.sin(turn * 4)) : 0;
    pointer.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(6 + i + (j > 1 ? lean : 0), j, row[i]);
    });
    return canvas;
  };
})();
return resetwheel_8bit;
},
function(){
const volume_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", B: "#59587b", b: "#2a56ae", c: "#258ee8",
    S: "#8893b6", X: "#3bd7bf", d: "#64ceff", Z: "#10959a",
    A: "#acbfe0", W: "#fffefd"
  };
  const speaker = [
    "......aa",
    ".....aba",
    "....abca",
    ".BBaccca",
    "BBSaccca",
    "BBSaccca",
    "BBBabcca",
    ".BBabbba",
    "....abba",
    ".....aba",
    "......aa"
  ];
  const knob = [
    ".AA.",
    "AWWA",
    "AAAS",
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
    const t = frame % 48;
    const level = Math.round(20 + 20 * Math.cos(t * Math.PI / 24));
    const pos = Math.round(level * 0.3);
    paint(speaker, 0, 0);
    dot(1, 13, "S", 14);
    dot(1, 14, "B", 14);
    dot(1, 13, "X", pos);
    dot(1, 14, "Z", pos);
    paint(knob, pos, 12);
    const arcs = [[10, 10, 9], [12, 12, 12, 11, 10], [15, 15, 15, 14, 14, 13]];
    for (let i = 0; i < arcs.length; i++) {
      const active = level > 3 + i * 13;
      const ink = active ? "d" : "S";
      arcs[i].forEach((x, j) => {
        dot(x, 5 + j, ink);
        if (j) dot(x, 5 - j, ink);
      });
    }
    return canvas;
  };
})();
return volume_8bit;
}
]);
