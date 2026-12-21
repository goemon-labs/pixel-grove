window.pixelBatch("631-8bit",[
function(){
const hatmaker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", O: "#ca7026", H: "#733828", D: "#453049",
    K: "#251728", A: "#acbfe0", t: "#ffdab3", W: "#fffefd",
    G: "#ffbf2f", R: "#f43c49", B: "#59587b", P: "#ff8980"
  };
  const maker = [
    "..OOO.OO....",
    ".OJJOOOOOJ..",
    "OOJOOOJOOOJ.",
    "OOOJJJJJOJ..",
    ".JJJtDDDtDDD",
    ".JJtDWtDDWtD",
    "..JtDtKDDtKD",
    "...ttDDttDD.",
    "..WWtttttt..",
    ".AWWGGHRGG..",
    ".AAAGGHGGG..",
    "..GGGGHGGGt.",
    "..GGGGHGGttt",
    "..GGGGHGGG..",
    "..DDDD.DDD..",
    "..HHH..HHH..",
    "..JJJJ.JJJJ."
  ];
  const hat = [
    "...DDDDD.",
    "..BBDDDD.",
    "..BBDDD..",
    "..DDDDD..",
    "..RRRRR..",
    "DDDDDDDDD",
    ".BBBBBBB."
  ];
  const plume = [
    "...R.",
    "..RPR",
    ".RPRR",
    ".RPR.",
    ".RR..",
    ".R...",
    "G...."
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
    const k = (frame + 27) % 60;
    const insert = pulse(k, 3, 19, 50, 58);
    const trim = pulse(k, 24, 32, 36, 45);
    const x = -Math.round(2 * (1 - insert) + trim);
    const y = -Math.round(2 * (1 - insert)) + Math.round(trim * 2);
    paint(maker, 0, 0);
    paint(hat, 8, 7);
    if (insert > 0) paint(plume, 12 - Math.round(2 * (1 - insert)), 4 - Math.round(2 * (1 - insert)));
    line(2, 10, 7 + x, 10 + y, "A", 2);
    line(2, 10, 7 + x, 10 + y, "W");
    dot(7 + x, 10 + y, "t", 3, 2);
    dot(10 + x, 10 + y, "t");
    return canvas;
  };
})();
return hatmaker_8bit;
},
function(){
const puddleghost_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", n: "#bcf4ff", c: "#258ee8", d: "#64ceff",
    Q: "#0b5263", p: "#ff90b5", W: "#fffefd", A: "#85e6ffab"
  };
  const pool = [
    "....nnnndddd....",
    "..dddnnnnnnddd..",
    "cdddWWnnnddcdddc",
    ".ccdddddddnnccc.",
    "...QQccccccQQ..."
  ];
  const neck = [
    "...cAAc",
    "...cAAc",
    "...cAAc",
    "..cnAAc",
    ".cWAAc.",
    ".cnAAc.",
    "cdAAAc.",
    "cAAAc..",
    ".ccccc."
  ];
  const head = [
    "...nnnn...",
    ".nWWnnnnd.",
    "dnWnnnnndd",
    "ddddaaddad",
    "ddddaaddad",
    ".dppddaddc",
    "..cdddddc.",
    "....cc...."
  ];
  const fin = [
    "dn...",
    "cndd.",
    ".ccdd",
    "...d."
  ];
  const rings = [
    "....nnnnnnnn....",
    ".nn...WWWW...nn.",
    "n..nW......Wn..n",
    ".nn...WWWW...nn.",
    "....nnnnnnnn...."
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
    const k = (frame + 25) % 64;
    const peek = pulse(k, 7, 22, 39, 46);
    const sway = Math.round(Math.sin(k * Math.PI / 16));
    const drop = Math.round(11 * (1 - peek));
    paint(pool, 0, 11);
    if (peek > 0) {
      if (peek > .38) stretch(neck, 3, 8, 1, Math.max(.15, peek * 1.5 - .5), 7 + sway, 13);
      const h = Math.min(1, peek * 1.45);
      stretch(head, 4, 4, h, h, 8 + sway, 4 + drop - Math.round(2 * (1 - peek)));
      if (peek > .37) turn(fin, 4, 2, Math.sin(k * .63) * .41, 5 + sway, 5 + Math.round(drop * .74));
    }
    if (k >= 43 && k < 59) {
      const s = Math.min(1, (k - 42) / 10);
      stretch(rings, 7, 2, s, s, 7, 13);
      const age = k - 43;
      for (const side of [-1, 1]) {
        const x = 7 + side * Math.round((age + 5) * .34);
        const y = 12 - Math.round(.07 * age * (15 - age));
        dot(x, y, "c");
        dot(x, y - 1, "n");
      }
    }
    return canvas;
  };
})();
return puddleghost_8bit;
},
function(){
const flapjack_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    p: "#ff90b5", r: "#de4180", u: "#ffcedc", m: "#981859",
    W: "#fffefd", K: "#251728"
  };
  const web = [
    "......rrrrr......",
    "....rrrrrrrrr....",
    "..rrrrrrrrrrrrr..",
    ".rrpprrpprrpprrr.",
    "rpppuupppuupppppr",
    "mpupprpprppupupum",
    ".r.mpr.mpum.rm.r.",
    "....r...rr..r...."
  ];
  const mantle = [
    "....upppp....",
    "..uWWpppppp..",
    ".uuupppppppp.",
    ".pppppppppppr",
    "rpppppppppWKp",
    "rppppWKpppKKp",
    ".rrppKKpupppr",
    "..rrrppppprr.",
    "....rrrrrr..."
  ];
  const left = [
    "rrr..",
    "rpuur",
    ".rppr",
    "..rrr"
  ];
  const right = [
    "..uuu.",
    ".upppr",
    ".rppr.",
    ".rrr.."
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
    const a = (frame % 42) * Math.PI / 21;
    const flap = Math.sin(a * 3);
    const spread = .5 + .5 * Math.cos(a * 2);
    const y = Math.round(Math.sin(a * 2));
    stretch(web, 8, 1, .71 + .29 * spread, 1.1 - .32 * spread, 8, 9 + y);
    turn(right, 1, 3, -.51 * flap, 11, 6 + y);
    paint(mantle, 2, 4 + y);
    turn(left, 4, 3, .57 * flap, 5, 6 + y);
    return canvas;
  };
})();
return flapjack_8bit;
},
function(){
const spearflag_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", K: "#251728", G: "#ffbf2f", Y: "#fff28a",
    S: "#8893b6", a: "#202e63", d: "#64ceff", c: "#258ee8",
    W: "#fffefd", b: "#2a56ae", T: "#ea9647"
  };
  const spear = [
    "................G",
    "..............GGG",
    "............GYYG.",
    "..........GYYGT..",
    ".........GYYGTT..",
    "........GddGTT...",
    "........DGdGT....",
    ".......SDD.......",
    "......SDD........",
    ".....SDD.........",
    "....SDD..........",
    "...SDD...........",
    "..SDD............",
    ".GGD.............",
    "DKGG.............",
    ".KG..............",
    "..K.............."
  ];
  const tail = [
    ".....b..",
    "...bcb..",
    "..bcdb..",
    ".bcccb..",
    ".bccbb..",
    "bccbbbb.",
    "abbGGbbG",
    "ab......",
    "a......."
  ];
  const banner = [
    "abbb.......",
    ".bcccbbbbb.",
    "..bcccdGccb",
    "...bccGYGbb",
    "..bbbccGbb.",
    ".bb..abbb..",
    "a.........."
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
    const a = t * Math.PI / 24;
    tail.forEach((row, j) => {
      const x = 4 + Math.round(j * .14 * Math.sin(2 * a + j * .56));
      paint([row], x, 6 + j);
    });
    banner.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const y = Math.round((10 - i) * .13 * Math.sin(2 * a + i * .64));
        dot(i, 2 + j + y, row[i]);
      }
    });
    paint(spear, 0, 0);
    if (t >= 12 && t < 23) {
      if (t > 13 && t < 21) spark(7, 5);
      else dot(7, 5, "W");
    }
    return canvas;
  };
})();
return spearflag_8bit;
},
function(){
const bakedpotato_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", J: "#aa5128", O: "#ca7026", S: "#8893b6",
    C: "#daeaff", A: "#acbfe0", G: "#ffbf2f", I: "#ffdf9e",
    Y: "#fff28a", F: "#fff2ce", H: "#733828", W: "#fffefd"
  };
  const potato = [
    "......OOOOO......",
    "....TTTTTTTOO....",
    "...TITTTTTTTTO...",
    "..TTTTTTTTTTTOO..",
    ".OTTTTTTTTTTTTOA.",
    "SAOTTTTTTTTTOOOSA",
    ".CSOOTTJTOOOJSAC.",
    ".SACSAOOOOOSCCSA.",
    "..CSCCCSSSCWWSC..",
    "...SAAAACCCCAS...",
    ".....SSSSSSS....."
  ];
  const split = [
    "......H....",
    ".H...HFI..H",
    "..HFIFFFIF.",
    "...IFFFFI..",
    "..HI..HII..",
    ".H......H.."
  ];
  const butter = [
    "YYYGG",
    "YWYYG",
    "YYYG.",
    ".GGG."
  ];
  const steam = [
    ".W",
    "W.",
    "W.",
    ".W",
    ".W"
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
    const k = (frame + 23) % 64;
    const open = pulse(k, 5, 17, 50, 60);
    const slide = pulse(k, 18, 30, 49, 57);
    paint(potato, 0, 5);
    stretch(split, 5, 3, 1, .18 + .82 * open, 8, 8);
    if (open > .38) {
      stretch(butter, 2, 3, 1, 1 - .32 * slide, 8 + Math.round(1 - slide), 7 + Math.round(1.5 * slide - (1 - slide)));
    }
    for (let i = 0; i < 2; i++) {
      const rise = pulse(k, 20 + i * 5, 32 + i * 5, 40 + i * 5, 52 + i * 5);
      if (rise > 0) stretch(steam, 0, 4, 1, rise, 5 + i * 5 + Math.round(Math.sin(k * .45 + i)), 6 - Math.round(rise * 2));
    }
    return canvas;
  };
})();
return bakedpotato_8bit;
},
function(){
const cinema_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", W: "#fffefd", S: "#8893b6", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", c: "#258ee8", d: "#64ceff"
  };
  const theater = [
    "........G........",
    "......GOWOG......",
    "..OOOGGOGOGGOOO..",
    ".ORRRGGOGOGGRRRO.",
    ".ORRRGGOGOGGRRRO.",
    ".RRRRRRRRRRRRRRR.",
    "RRRRRRRRRRRRRRRRR",
    "EEEEEEEEEEEEEEEEE",
    "EEEEEEEEEEEEEEEEE",
    "MMMMMMMMMMMMMMMMM",
    ".OGREDDDDDDDERGO.",
    ".OGREDDDDDDDERGO.",
    ".OGREDDDDDDDERGO.",
    ".OGREDDDDDDDERGO.",
    ".OGREDDDDDDDERGO.",
    ".OGYYDDDDDDDYYGO.",
    "..SSSSSSSSSSSSS.."
  ];
  const left = [
    "GddO",
    "Gdcc",
    "GccO",
    "GcYO",
    "GccO",
    "GOOO"
  ];
  const right = [
    "OddG",
    "ccdG",
    "OccG",
    "OYcG",
    "OccG",
    "OOOG"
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
    const t = frame % 64;
    const open = pulse(t, 15, 26, 46, 57);
    paint(theater, 0, 0);
    const width = 1 - .79 * open;
    stretch(left, 0, 0, width, 1, 5, 10);
    stretch(right, 3, 0, width, 1, 11, 10);
    for (let i = 0; i < 8; i++) {
      const x = 1 + i * 2;
      const lit = (Math.floor(t / 2) + 8 - i) % 4 < 2;
      dot(x, 8, lit ? "Y" : "G");
      if (lit) dot(x, 7, "W");
    }
    return canvas;
  };
})();
return cinema_8bit;
},
function(){
const bottlegourd_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", N: "#237942", U: "#4db349", L: "#adec55",
    Y: "#fff28a", W: "#fffefd"
  };
  const vine = [
    "..U.....UUUU..NN.",
    ".ULL...LLLUUUN..N",
    "ULLLUUUNUUUUNNNN.",
    ".NUUUH..NUUNH....",
    "..NU.....NN......"
  ];
  const large = [
    "....H....",
    "....U....",
    "...LLL...",
    "..YYLLU..",
    "..YLLLU..",
    "..ULLLU..",
    "...ULU...",
    "..LLLLL..",
    ".YWYLLLU.",
    "LYYLLLLLU",
    "ULLLLLLLU",
    ".UULLLUU.",
    "..NUUUN.."
  ];
  const small = [
    "...H...",
    "...U...",
    "..LLL..",
    "..YLU..",
    "...L...",
    "..LLL..",
    ".YWLLU.",
    "LYLLLLU",
    ".ULLLU.",
    "..UUU.."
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
    const t = frame % 64;
    const lean = .16 * pulse(t, 5, 13, 14, 22);
    const rebound = .21 * Math.sin((t - 14) * .24) * pulse(t, 13, 16, 23, 57);
    turn(small, 3, 0, -rebound, 12, 4);
    turn(large, 4, 0, -lean + .47 * rebound, 5, 4);
    paint(vine, 0, 0);
    return canvas;
  };
})();
return bottlegourd_8bit;
},
function(){
const xylophone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", o: "#ff6b22", Y: "#fff28a", U: "#4db349",
    X: "#3bd7bf", c: "#258ee8", h: "#9c6cfa", H: "#733828",
    J: "#aa5128", I: "#ffdf9e", O: "#ca7026", W: "#fffefd",
    D: "#453049", C: "#daeaff"
  };
  const ball = [
    ".I.",
    "IWO",
    ".O."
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
    const t = frame % 56;
    const colors = ["R", "o", "Y", "U", "X", "c", "h"];
    const tune = [0, 4, 1, 5, 2, 6, 3, 5];
    const beat = Math.floor(t / 7), age = t % 7;
    const tap = pulse(age, 1, 4, 5, 7);
    dot(0, 7, "J", 17, 2);
    dot(0, 12, "H", 17);
    colors.forEach((ink, i) => {
      const x = 2 + i * 2;
      const y = 4 + Math.floor(i / 2) + (tune[beat] === i ? Math.round(tap) : 0);
      const h = 12 - i;
      dot(x, y, ink, 2, h);
      dot(x, y + 1, "D");
      dot(x, y + h - 2, "C");
    });
    for (let side = 0; side < 2; side++) {
      const active = beat % 2 === side;
      const target = active ? tune[beat] : tune[(beat + 1) % 8];
      const previous = tune[(beat + 7) % 8];
      const x = 2 + Math.round(2 * (active ? target : previous + (target - previous) * age / 6));
      const y = 2 + (active ? Math.round(tap * 6) : 0);
      line(side ? 16 : 0, 0, x, y, "O");
      paint(ball, x - 1, y - 1);
    }
    return canvas;
  };
})();
return xylophone_8bit;
},
function(){
const restcamp_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", W: "#fffefd", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", T: "#ea9647", J: "#aa5128", O: "#ca7026",
    I: "#ffdf9e", G: "#ffbf2f", Y: "#fff28a",
    o: "#ff6b22", R: "#f43c49", E: "#bf1c39"
  };
  const sleepingBag = [
    "......cccbbGcccc.",
    ".....cddbbdGddccb",
    "....acbbcabGccccb",
    "....abbbaabGbbbaa",
    "..OTJaaaaaJGGaaaJ",
    ".OTIITTTTTTOOJGGJ",
    "OTIITTTTTTOOGGJJ.",
    "JOTTTTTTOOGGJJ...",
    ".JOOOOTTGGJJ.....",
    "...JJJJGJJ......."
  ];
  const moon = [
    "..YY...",
    ".YY....",
    "YWY....",
    "YYG....",
    ".GYY..G",
    "..GGGG."
  ];
  const sun = [
    ".....G.....",
    ".G.......G.",
    "...GGGGG...",
    "..GYYYooG..",
    ".GYYoooooG.",
    "GGoooooooGG",
    "..ooooooo..",
    "...OOOOO..."
  ];
  const heartIcon = [
    ".RR.RR.",
    "RWRRRRE",
    "RRRRRRE",
    ".RRRRE.",
    "..RRE..",
    "...E..."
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
    const t = frame % 72;
    const dawn = pulse(t, 23, 36, 58, 68);
    const down = pulse(t, 10, 26, 58, 71);
    if (down < .97) paint(moon, 3, 1 + Math.round(7 * down));
    if (dawn > 0) paint(sun, 5, Math.round(7 * (1 - dawn)));
    if (down < .3) {
      if (t % 8 < 4) spark(11, 3, "Y");
      else dot(11, 3, "Y");
    }
    paint(sleepingBag, 0, 7);
    const heart = pulse(t, 34, 43, 51, 60);
    if (heart > 0) stretch(heartIcon, 3, 5, heart, heart, 5, 10 - Math.round((t - 34) * .16));
    return canvas;
  };
})();
return restcamp_8bit;
},
function(){
const autosave_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", b: "#2a56ae", c: "#258ee8", A: "#acbfe0",
    W: "#fffefd", B: "#59587b", S: "#8893b6", R: "#f43c49",
    D: "#453049", Y: "#fff28a", G: "#ffbf2f", O: "#ca7026",
    L: "#adec55", U: "#4db349"
  };
  const disk = [
    ".bbAAAAAAAAb...",
    "bccAWAAbbAAbb..",
    "bccAWAAbbAAbbb.",
    "bccAAAAbbAAbbbb",
    "bccAAAAAAAAbbbb",
    "bccBBBBBBBBbbbb",
    "bccbbbbbbbbbbbb",
    "bccASSSSSSSSAbb",
    "bccARRRRRRRRAbb",
    "bccAWWWWWWWWAbb",
    "bccAWWWWWWWWAbb",
    "bccAWWWWWWWWAbb",
    "baaAWWWWWWWWAbb",
    "bbbASSSSSSSSAbb",
    ".aaaaaaaaaaaaa."
  ];
  const button = [
    "...aaa...",
    ".aaaaaaa.",
    ".aaaaaaaD",
    "aaaaaaaaD",
    "aaaaaaaaD",
    "aaaaaaaaD",
    ".aaaaaaD.",
    "..aaaaDD.",
    "...DDD..."
  ];
  const tick = [
    "......L",
    ".....LU",
    "L...LU.",
    "UL.LU..",
    ".ULU...",
    "..U...."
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
    const t = frame % 54;
    paint(disk, 0, 0);
    paint(button, 8, 8);
    if (t < 36) {
      for (let j = 0; j < 47; j++) {
        const a = t * Math.PI / 18 - Math.PI / 2 - j * .093;
        dot(12 + Math.round(3 * Math.cos(a)), 12 + Math.round(3 * Math.sin(a)), j < 8 ? "Y" : j < 30 ? "G" : "O");
      }
    } else {
      const s = Math.min(1, (t - 35) / 4) + .1 * pulse(t, 38, 40, 41, 44);
      stretch(tick, 3, 2, s, s, 12, 12);
      if (t < 44) spark(14, 10);
    }
    return canvas;
  };
})();
return autosave_8bit;
}
]);
