window.pixelBatch("1761-8bit",[
function(){
const tyrannosaurus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#47b844", L: "#9ae74d", N: "#218044", I: "#ffe18c",
    F: "#fff2cf", T: "#e5964e", M: "#7a1536", P: "#ff7f7d",
    K: "#26192c", W: "#fffef6"
  };
  const tail = [
    "U.......",
    "UL....UU",
    ".UUULLUU",
    ".NUUUUUU",
    "..IINNUU",
    "....III."
  ];
  const body = [
    "......UUU.",
    "....UUUUUU",
    "..LLUUUUII",
    ".UUUUUUIIF",
    "UUUUUUUIIF",
    "UUUUUUIII.",
    ".NNNNIII..",
    "...TTTT..."
  ];
  const feet = [
    "NNNN..",
    "NNNN..",
    ".NN...",
    ".NNNN.",
    ".NNNII"
  ];
  const haunch = [
    ".LLUU.",
    "UUUUU.",
    "UUUUN.",
    "NUUN..",
    ".UU...",
    ".NNNN.",
    ".NNNFF"
  ];
  const arm = [
    "U...F",
    "NUUUI",
    "....F"
  ];
  const jaw = [
    "MMMMMMI",
    "NMPPPPI",
    ".NIIII."
  ];
  const face = [
    "..LLLL....",
    ".UUUUULLL.",
    "UUUUUUUUUU",
    "UUUUUUUUNU",
    "UUUUUUUKUU",
    "NUUIIWWWWW",
    ".NII.W.W.W"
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

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const roar = pulse(t, 4, 17, 23, 38);
    const lift = Math.round(roar);
    const wag = Math.sin(t * Math.PI / 36);
    tail.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        dot(x, 7 + j + Math.round(wag * Math.max(0, 5 - x) * .26), row[x]);
      }
    });
    paint(feet, 9, 11);
    paint(body, 3, 5);
    paint(haunch, 4, 10);
    paint(arm, 10, 11 - lift);
    turn(jaw, 0, 1, .23 * roar, 9, 7);
    paint(face, 7, 1 - lift);
    if (t >= 43 && t < 46) dot(9, 4 - lift, "K", 2);
    else dot(10, 3 - lift, "K", 1, 2);
    return canvas;
  };
})();
return tyrannosaurus_8bit;
},
function(){
const triceratops_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#922d27", I: "#ffe6a0", T: "#ffa356", O: "#f1723c",
    J: "#cd4829", P: "#ff7f7d", W: "#fffef6", F: "#fff2cf",
    K: "#26192c"
  };
  const far = [
    "HH...HH",
    "HH...HH",
    "HH...HH",
    "HI...HI"
  ];
  const back = [
    "....TTTOO..",
    "...TOOOOOO.",
    "..JOOOOOOOJ",
    "JJOOOOJJJJJ",
    ".JJJOJJJJJJ",
    "...JJJJJJJJ",
    "...OJ...OJ.",
    "...OJ...OJ.",
    "...JJI..JJI"
  ];
  const ruff = [
    "..TT.TT..",
    ".TITTITT.",
    ".THHHHHTT",
    "TTHHHHHHT",
    ".JHHHHHHH",
    "TJHHHHHH.",
    ".JJHHHHH.",
    "..JJHHH..",
    "...JJJ..."
  ];
  const brow = [
    "..OOO....",
    ".OOOOO...",
    "JOOOOOO..",
    "JOOOOTTT.",
    ".JPOOTTHT",
    "..JJIIII."
  ];
  const ivory = [
    "....W...",
    "...WF...",
    "..WF....",
    ".FF.....",
    ".T.....W",
    "......FF"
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
    const t = frame % 68;
    const dip = pulse(t, 3, 21, 26, 44);
    const lower = Math.round(1.5 * dip);
    paint(far, 5, 10);
    paint(back, 0, 6);
    paint(ruff, 5, 1 + Math.round(dip));
    paint(["...F", "..FT", ".FT", "TT"], 12, 3 + lower);
    paint(brow, 8, 5 + lower);
    paint(ivory, 9, 2 + lower);
    if (t >= 22 && t < 25) dot(10, 8 + lower, "K", 2);
    else dot(11, 7 + lower, "K", 1, 2);
    return canvas;
  };
})();
return triceratops_8bit;
},
function(){
const brachiosaurus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Q: "#235884", I: "#ffda94", n: "#bdfff2", d: "#61dfff",
    c: "#289fd2", b: "#1c6199", p: "#ff84a9", K: "#26192c"
  };
  const far = [
    "QQ...QQ",
    "QQ...QQ",
    "QQ...QQ",
    "QQ...QQ",
    "QI...QI"
  ];
  const body = [
    ".......ndd.",
    ".....nddddc",
    "c...ddccccc",
    "cdcddbbcccc",
    ".cccccccccb",
    "...bccbbbb.",
    "...bc...bc.",
    "...bc...bc.",
    "...bbI..bbI"
  ];
  const neck = [
    "..ddn",
    "..ddn",
    "..ddn",
    "..ddn",
    ".dddn",
    ".dddn",
    "cdddn",
    "ccddn",
    "cccnn",
    ".ccn."
  ];
  const head = [
    ".dddd...",
    "ddcddd..",
    "dcccdcnn",
    "ccpcnnQn",
    ".bnnQQn."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 76;
    const reach = pulse(t, 3, 21, 26, 53);
    const x = 8 + Math.round(reach);
    const y = Math.round(reach * .8);
    paint(far, 5, 11);
    paint(body, 0, 8);
    bend(neck, 7, 3, j => Math.max(0, 5 - j) * reach * .21);
    paint(head, x, y);
    if (t >= 19 && t < 22) dot(x + 3, y + 2, "K", 2);
    else dot(x + 3, y + 1, "K", 1, 2);
    return canvas;
  };
})();
return brachiosaurus_8bit;
},
function(){
const stegosaurus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff2cf", I: "#ffda94", U: "#63bf46", G: "#ffb735",
    R: "#fa6131", M: "#8e2732", L: "#c2e958", N: "#277640",
    P: "#ff7f7d", K: "#26192c"
  };
  const spikes = [
    "F..I..",
    ".F.I..",
    ".IUUUU",
    ".IUUUU",
    "FF.III"
  ];
  const plates = [
    "......G......",
    "...G.GR......",
    "..GRRGRR.G...",
    "G.RRRRRRGR...",
    "GRRMMRMMRRR.G",
    ".RMMMMMMMMRRR",
    "...MMMMMMMMR."
  ];
  const torso = [
    "....LLLL...",
    "..LLUUUUU..",
    ".LUUNNUUUU.",
    "UUUUUUUUUUU",
    "UUUNUUUUNN.",
    "UUNIIIIUU..",
    "UU....UU...",
    "NU....NU...",
    "NNI...NNI.."
  ];
  const head = [
    ".LLL..",
    "UUUUU.",
    "UUUUNU",
    ".PIIII",
    "..III."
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
    const t = frame % 66;
    const wag = Math.sin(t * Math.PI / 33);
    for (const x of [6, 12]) {
      dot(x, 10, "N", 2, 4);
      dot(x + 1, 13, "I");
    }
    paint(plates, 2, 1);
    spikes.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(i, j + 5 - Math.round(wag * Math.max(0, 4 - Math.max(0, i - 1)) * .32), row[i]);
      }
    });
    paint(torso, 3, 6);
    paint(head, 11, 8);
    if (t >= 29 && t < 32) dot(12, 10, "K", 2);
    else dot(13, 9, "K", 1, 2);
    return canvas;
  };
})();
return stegosaurus_8bit;
},
function(){
const pteranodon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#a64e29", O: "#cb7130", T: "#e5964e", H: "#783b28",
    I: "#ffda94", R: "#f33743", P: "#ff7f7d", M: "#7a1536",
    F: "#fff2cf", G: "#ffb735", K: "#26192c"
  };
  const back = [
    ".JOO...",
    "..JTOO.",
    "..HJJJO",
    "..HHJJJ",
    ".HHHHJJ",
    ".HHHHHJ",
    "HHHHHHH",
    "HHHHHH."
  ];
  const body = [
    ".......OOO",
    "....OOOOOI",
    "..OOOOOIII",
    ".JJOIIII..",
    "HJJ.......",
    "TT........"
  ];
  const crest = [
    "RRPPP.....",
    ".MRRRRRRR.",
    "...MMRRRRR",
    ".....MMM.."
  ];
  const head = [
    ".TTT.",
    "OTTTT",
    "OOOOO",
    "OPFFF",
    ".FFF."
  ];
  const beak = [
    ".G....",
    "GGGG..",
    "IOGGGG",
    ".IIIOG"
  ];
  const wing = [
    "....TT...",
    "..TTTOO..",
    ".TOJJJTO.",
    "OJHHJJJTO",
    "H...HHJJO",
    "......HHH"
  ];
  const level = [
    "...TTTO..",
    "..TOJJTO.",
    ".TOJJJJTO",
    "TOHHHHJJO",
    "J.....HHH",
    "H........"
  ];
  const half = [
    "...TTOO..",
    "..TOJJTO.",
    ".TOJJJJTO",
    ".TJJJHHHO",
    "TOJHH....",
    "OJH......",
    "HH.......",
    "H........"
  ];
  const sweep = [
    ".....OOO.",
    "....TOJJO",
    "...TOJJJO",
    "..TOJJJHO",
    ".TOJJHHH.",
    ".TJJH....",
    ".TJH.....",
    ".OH......",
    ".H......."
  ];
  const low = [
    "....OO.",
    "...TOJO",
    "..TOJJO",
    ".TTJJJH",
    ".TJJJHH",
    ".OJJHH.",
    ".OJJH..",
    "..OJH..",
    "...OH..",
    "....H.."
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

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const flap = (1 - Math.cos(t * Math.PI / 16)) / 2;
    const y = 9 - Math.round(flap);
    turn(back, 3, 7, .27 + .17 * flap, 7, y - 1);
    paint(body, 2, y - 1);
    paint(crest, 2, y - 6);
    paint(head, 8, y - 4);
    if (t >= 21 && t < 23) dot(9, y - 2, "K", 2);
    else dot(10, y - 3, "K", 1, 2);
    paint(beak, 11, y - 2);
    const pose = Math.round(flap * 4);
    const wings = [wing, level, half, sweep, low];
    paint(wings[pose], [0, 0, 0, 0, 1][pose], y + [-5, -3, -1, 0, -1][pose]);
    return canvas;
  };
})();
return pteranodon_8bit;
},
function(){
const ankylosaurus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffdc85", O: "#c57135", J: "#a75133", D: "#3b2335",
    T: "#e9ac4a", j: "#592639", H: "#773431", P: "#ff7f7d",
    K: "#26192c"
  };
  const club = [
    ".II.",
    "OIJJ",
    "JJJJ",
    ".DD."
  ];
  const trunk = [
    "...TTTT...",
    "..TTTTTTT.",
    ".TTTTTTTTT",
    "TTTTTTTTTT",
    "OTTIIIIITT",
    "OTTO...TTO",
    "OOO....TOO",
    "OOI....OOI"
  ];
  const shell = [
    ".....OJ....",
    "..OJ.jJJ.OJ",
    ".OJJjJJJjJJ",
    ".JJjjJJJjJJ",
    "jOjjOJjOjJJ",
    ".JJjJJjJJjD",
    ".DD.JJ.DD.."
  ];
  const face = [
    "..JJJ...",
    "ITJTTJ..",
    ".OTTTTO.",
    ".HTTTTTT",
    "..IPIIHI",
    "...IIII."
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
    const t = frame % 60;
    const swing = pulse(t, 2, 17, 20, 36) - .29 * pulse(t, 34, 41, 43, 51);
    for (const x of [7, 13]) {
      dot(x, 9, "H", 2, 4);
      dot(x + 1, 12, "I");
    }
    const y = 8 - Math.round(4 * swing);
    line(2, y + 1, 5, 9, "O", 2);
    paint(club, 0, y);
    paint(trunk, 4, 6);
    paint(shell, 4, 2);
    paint(face, 9, 5);
    if (t >= 38 && t < 41) dot(12, 8, "K", 2);
    else dot(13, 7, "K", 1, 2);
    return canvas;
  };
})();
return ankylosaurus_8bit;
},
function(){
const velociraptor_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#3d5078", I: "#ffda94", S: "#698db0", A: "#94d9e7",
    F: "#fff2cf", C: "#c5ffff", D: "#443047", P: "#ff7f7d",
    W: "#fffef6", K: "#26192c"
  };
  const rear = [
    ".BB...",
    ".BB...",
    ".BB...",
    ".B....",
    ".BB...",
    "..BI..",
    "..BBII"
  ];
  const body = [
    ".........BSSS",
    ".......ASSSSF",
    ".....AASBSSF.",
    "A..AASBSSSFF.",
    "SSSSBBBBBBFF.",
    "..BBB..FF...."
  ];
  const leg = [
    ".AAS...",
    ".SSSS..",
    ".SSSB..",
    ".BSB.AC",
    "BB..A..",
    ".BS.B..",
    "..BII.."
  ];
  const face = [
    "..SSSS...",
    ".SSAAAS..",
    "BACCAASS.",
    ".BASSSSSD",
    ".BPSIIWWI",
    "..BII...."
  ];
  const arm = [
    ".AA.....",
    "BAAASSS.",
    ".BASABBI",
    "..B.B.I."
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

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const lean = pulse(t, 3, 17, 20, 36);
    const fold = pulse(t, 9, 20, 26, 44);
    paint(rear, 9, 8);
    paint(body, 0, 6);
    paint(leg, 4, 9);
    const x = 7 + Math.round(lean);
    const y = 1 + Math.round(.78 * lean);
    paint(face, x, y);
    if (t >= 19 && t < 22) dot(x + 3, y + 3, "K", 2);
    else dot(x + 4, y + 2, "K", 1, 2);
    turn(arm, 1, 1, .47 * fold, 10 - Math.round(fold), 9 - Math.round(fold));
    return canvas;
  };
})();
return velociraptor_8bit;
},
function(){
const plesiosaurus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    g: "#5345a4", h: "#7674e5", i: "#adaaff", C: "#dfeefa",
    u: "#ffced5", K: "#26192c"
  };
  const backFin = [
    "gh...",
    ".ghg.",
    ".ggg.",
    "..ggg",
    ".ggg."
  ];
  const fin = [
    "gh.....",
    ".ghhg..",
    "..ghhg.",
    "...gggg",
    "....ggg",
    ".....gg"
  ];
  const body = [
    ".....iiihh",
    "...iihhhhh",
    "gihhhghhhC",
    ".gghhhhCCC",
    "...CCCCCCC"
  ];
  const neck = [
    "....ihhh",
    "...ihhhC",
    "...ihC..",
    "...ihC..",
    "...ihC..",
    "..hhC...",
    ".hhCC...",
    "hhCC...."
  ];
  const face = [
    ".iiii..",
    "ihhhhh.",
    "hhhhhgh",
    "huuCCCC",
    ".CCCCC."
  ];
  const hind = [
    "...ih",
    "..ihh",
    ".ihg.",
    "hhg..",
    "g...."
  ];
  const front = [
    "....ih",
    "...ihh",
    "..ihhg",
    ".ihhg.",
    "hhhg..",
    "gg...."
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

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const wave = Math.sin(t * Math.PI / 32);
    const paddle = Math.sin((t - 7) * Math.PI / 32);
    const dy = Math.round(.65 * wave);
    turn(backFin, 3, 4, .24 * paddle - .17, 4, 10);
    turn(fin, 6, 5, .17 * wave + .16, 8, 9);
    paint(body, 0, 8);
    bend(neck, 5, 3, j => Math.max(0, 5 - j) * .18 * paddle);
    const x = 9 + Math.round(.65 * paddle);
    paint(face, x, 1 + dy);
    if (t >= 39 && t < 42) dot(x + 2, 3 + dy, "K", 2);
    else dot(x + 3, 2 + dy, "K", 1, 2);
    const rearPush = Math.round(.8 * paddle);
    const forePush = Math.round(1.1 * wave);
    bend(hind, 1, 11, j => rearPush * (1 - j) / 3);
    bend(front, 4, 11, j => forePush * (1 - j) / 4);
    if (rearPush > 0) dot(1, 15, "g");
    if (forePush < 0) dot(6, 16, "g");
    return canvas;
  };
})();
return plesiosaurus_8bit;
},
function(){
const mammoth_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#732c20", I: "#ffda94", O: "#cf672b", T: "#ef9845",
    J: "#a74626", p: "#ff84a9", F: "#fff2cf", W: "#fffef6",
    K: "#26192c", j: "#49202a"
  };
  const feet = [
    "HHH..HHH",
    "HHH..HHH",
    "HHH..HHH",
    "HHH..HHH",
    "HHI..HHI"
  ];
  const fur = [
    "....OOOO....",
    "..OTOOOJJJJ.",
    ".OOOJJJJJJJJ",
    ".OJJJJJJJJJJ",
    ".JJJJJHJJJJJ",
    "JJJJJHHJJJJJ",
    "JJJHJJJJJJHH",
    "HJHHHJHHJJHH",
    "HJJHHHHJJHH.",
    ".HJJ..HJJH..",
    ".JJJ...JJH..",
    ".JJJ...JJJ..",
    ".JJII..JJI.."
  ];
  const far = [
    "....I",
    "...II",
    ".OII.",
    "OO..."
  ];
  const head = [
    "....O.....",
    "..OTITTOO.",
    ".OTTTTTTOO",
    "OOOJOOOJOO",
    "JJJJJJJJJJ",
    "HJJJJJJJJJ",
    "HJJJJJJJJH",
    ".HJJJpJJHH",
    ".HHHHHHHH.",
    "..HH.HH..."
  ];
  const ear = [
    ".OOO.",
    "OJJJH",
    "HJJJH",
    ".HHH.",
    "..H.."
  ];
  const trunk = [
    "JOH.",
    "JOH.",
    ".HJH",
    ".HJH",
    ".HJH",
    "..JH"
  ];
  const tusk = [
    "F......F",
    "WF.....F",
    ".WWWFFFF",
    "..TTTT.."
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
    const t = frame % 74;
    const raise = pulse(t, 2, 19, 25, 49);
    paint(feet, 3, 10);
    paint(fur, 0, 3);
    paint(far, 12, 5);
    paint(head, 4, 0);
    paint(ear, 3, 4);
    if (t >= 43 && t < 46) dot(10, 6, "K", 2);
    else dot(11, 5, "K", 1, 2);
    paint(trunk, 11, 6);
    const dx = Math.round(raise * 1.25);
    const dy = Math.round(raise * 4);
    const mid = 14 - Math.round(dy * .36);
    line(13, 11, 13, 13, "H", 2);
    line(13, 13, 14, mid, "J", 2);
    line(14, mid, 14 + dx, 14 - dy, "J", 2);
    dot(14 + dx, 14 - dy, "T", 2);
    dot(15 + dx, 14 - dy, "j");
    if (dy > 2) dot(15 + dx, 15 - dy, "O");
    paint(tusk, 8, 9);
    return canvas;
  };
})();
return mammoth_8bit;
},
function(){
const sabertooth_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#7f3b22", T: "#ffbd4d", I: "#ffdf93", O: "#e2862c",
    J: "#b85721", F: "#ffefca", D: "#443047", P: "#ff7f7d",
    s: "#ff9462", W: "#fffef6", K: "#26192c"
  };
  const far = [
    "HHH..HHH",
    "HHH..HHH",
    "HHH..HHH",
    "HHH..HHH",
    "HTT..HHI"
  ];
  const stance = [
    "........OOO..",
    ".H..IHTHTOOO.",
    ".HTTTHTHTOOO.",
    "..TTTOTOOTOOO",
    "..TTOOOOOTTO.",
    "..TTIIIIITTT.",
    "..TJ....TITJ.",
    ".TTJ....TITJ.",
    ".TJ.....TITT.",
    ".FFF.....FFIF"
  ];
  const backEar = [
    ".OO.",
    "OHHH",
    "HHHH",
    ".HH."
  ];
  const head = [
    "...TIHHITT..",
    "..TTTHHTTTT.",
    ".OOHHTTTTTT.",
    ".OOOOTTTTTT.",
    "JOOOTTTIIFDD",
    "JOOOTPFFFFFI",
    ".JTTIIIIIHI.",
    "..JJI......."
  ];
  const ear = [
    ".ITT.",
    "TTssT",
    ".HHsT",
    "..HH."
  ];
  const teeth = [
    "WW.FF",
    "WW.FF",
    "WI.F.",
    ".I..."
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

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  function stretch(rows, px, py, sx, sy, x, y) {
    const width = Math.max(1, Math.round(rows[0].length * sx));
    const height = Math.max(1, Math.round(rows.length * sy));
    const left = x - Math.round(px * sx), top = y - Math.round(py * sy);
    for (let j = 0; j < height; j++) {
      const row = rows[Math.floor((j + .5) * rows.length / height)];
      for (let i = 0; i < width; i++) {
        dot(left + i, top + j, row[Math.floor((i + .5) * row.length / width)]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    const crouch = pulse(t, 3, 18, 23, 43);
    const lower = Math.round(crouch);
    paint(far, 4, 10);
    stretch(stance, 0, 9, 1, 1 - .085 * crouch, 0, 15);
    const tip = pulse(t, 10, 18, 27, 39);
    paint(backEar, 11 + Math.round(tip), 1 + lower + Math.round(tip));
    paint(head, 5, 2 + lower);
    turn(ear, 3, 3, -.74 * tip, 7, 4 + lower);
    paint(teeth, 11, 9 + lower);
    if (t >= 20 && t < 23) dot(11, 6 + lower, "K", 2);
    else dot(12, 5 + lower, "K", 1, 2);
    return canvas;
  };
})();
return sabertooth_8bit;
}
]);
