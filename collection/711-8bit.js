window.pixelBatch("711-8bit",[
function(){
const goldfishscoop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#59587b", D: "#453049", Y: "#fff28a", G: "#ffbf2f",
    R: "#f43c49", t: "#ffdab3", K: "#251728", P: "#ff8980",
    c: "#258ee8", C: "#daeaff", a: "#202e63", b: "#2a56ae",
    W: "#fffefd", n: "#bcf4ff", d: "#64ceff", T: "#ea9647",
    O: "#ca7026", E: "#bf1c39"
  };
  const summer = [
    ".BBB.......",
    "BBBBBDD....",
    "BBYBDDDDD..",
    ".GGGDDDDDD.",
    "GYRGDDDtDDD",
    ".GGtttDttKt",
    "..tttttttKt",
    "...ttPPtttt",
    "..cccCtttt.",
    ".ccccaCCac.",
    ".cccccaRccc",
    ".aaaccRRccc",
    "..abaRRRaa.",
    "..aPaaaaWa.",
    "..aaaaaPaa.",
    "..aaaaaaa..",
    "..DDD.DDD.."
  ];
  const bowl = [
    "..nnnnn..",
    ".ndddddn.",
    "ndddddddn",
    "cdddddddc",
    ".ccddddc.",
    "...cccc.."
  ];
  const scoop = [
    ".......EEEE..",
    "......EWWWWE.",
    ".....EWWWWWWE",
    "....TOWWWWWWE",
    ".ttTO.EWWWWE.",
    "ttt....EEEE.."
  ];
  const rim = [
    "tdddddddc",
    "ttcddddc.",
    "...cccc.."
  ];
  const fish = [
    "R.PRR.",
    ".RRRKR",
    "R.RR.."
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
    const k = (t + 20) % 64;
    const lift = pulse(k, 5, 18, 25, 38);
    const tip = pulse(k, 25, 33, 38, 50);
    const released = pulse(k, 32, 42, 56, 63);
    const y = Math.round((1 - lift) * 3);
    paint(summer, 0, 0);
    paint(bowl, 8, 11);
    turn(scoop, 1, 5, .14 * tip - .045 * released, 4 + Math.round(released), 11 + y - Math.round(4 * released));
    if (k > 3 && k < 59) {
      const fall = pulse(k, 26, 37, 58, 63);
      const py = k < 26 ? y : Math.round(fall * 5 - Math.sin(fall * Math.PI));
      turn(fish, 3, 1, .17 * Math.sin(k * .9), 13 - Math.round(fall), 8 + py);
    }
    paint(rim, 8, 14);
    if (k > 36 && k < 43) spark(14, 11);
    return canvas;
  };
})();
return goldfishscoop_8bit;
},
function(){
const quiltwyrm_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", Y: "#fff28a", F: "#fff2ce", d: "#64ceff",
    K: "#251728", b: "#2a56ae", P: "#ff8980", Q: "#0b5263",
    I: "#ffdf9e", p: "#ff90b5", u: "#ffcedc", r: "#de4180",
    m: "#981859", A: "#acbfe0", W: "#fffefd", n: "#bcf4ff"
  };
  const tail = [
    "..c...",
    ".cY...",
    "cYY...",
    "ccccc.",
    ".ccccc",
    "..ccc."
  ];
  const head = [
    ".Y.....F...",
    ".YY...FF...",
    "..YYcccF...",
    "ccddccccc..",
    ".ccccKccc..",
    "bccccKcccc.",
    ".ccPcccccQc",
    "..bbcccccc.",
    "..bIbb..F..",
    "..bIII.....",
    "..bbI......"
  ];
  const yarn = [
    "...pppp...",
    ".uuuppprp.",
    "puuurrprrp",
    "puurpprprr",
    "prpprprrrm",
    "prrupurrmm",
    "ruprppprmm",
    "rprprrrmmm",
    ".rrmmmmmm.",
    "...mmmm..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 24) % 60;
    const out = pulse(k, 4, 20, 40, 54);
    const sneeze = pulse(k, 27, 30, 32, 37);
    const shift = Math.round(3 * (1 - out));
    const shake = Math.round(.65 * Math.sin(k * 2.1) * sneeze);
    turn(tail, 3, 4, -.36 * Math.sin(k * Math.PI / 15), 4, 8);
    const thread = Math.round(7 * out);
    line(6, 16, 9 + thread, 15, "p");
    if (out < .95) {
      const size = .57 + .43 * out;
      stretch(head, 3, 7, size, size, 9 - shift, 7 + shift);
    } else turn(head, 4, 8, .29 * sneeze, 10, 8);
    turn(yarn, 5, 5, 1.45 * out, 6 + shake, 11);
    if (k > 29 && k < 38) {
      const x = 13 + Math.round((k - 30) * .32);
      dot(x, 8, "A", 2, 2);
      dot(x, 8, "W");
      dot(x + 1, 10, "n");
    }
    return canvas;
  };
})();
return quiltwyrm_8bit;
},
function(){
const frigatebird_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#59587b", K: "#251728", W: "#fffefd", S: "#8893b6",
    F: "#fff2ce", D: "#453049", R: "#f43c49", P: "#ff8980",
    E: "#bf1c39"
  };
  const bird = [
    ".........BBB.....",
    "........BBBBB....",
    ".......BBBKKB....",
    ".......BBBKWKSFF.",
    "......KDBBWKFFFFF",
    ".....DKDDDWW....S",
    "....DBKKKWWK.....",
    "...DBBBDDKKK.....",
    "...BBBBDDDDK.....",
    "...BBBBBBDDD.....",
    "..KDDDBBBDD......",
    "KKKKDDDDDD.......",
    "...KKK.KK........",
    "..KK.............",
    ".KK..............",
    "K................"
  ];
  const pouch = [
    "...RRR...",
    ".RRPRRRR.",
    ".RPPRRRRR",
    "RRPRRRRRR",
    "RRRRRRRRR",
    "RRRRRRRRE",
    ".ERRRRRE.",
    ".EERRREE.",
    "...EEE..."
  ];
  const wing = [
    ".....DDD..",
    "...DBBSBBD",
    "..DBBBBBBD",
    ".DBDDDDDD.",
    "DDDDDDDK..",
    "KKKKKK...."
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
    const t = frame % 56;
    const swell = pulse(t, 3, 23, 33, 50);
    const tremble = pulse(t, 16, 22, 36, 41);
    paint(bird, 0, 0);
    stretch(pouch, 3, 0, .36 + .64 * swell, .32 + .68 * swell, 11, 5);
    turn(wing, 7, 1, Math.sin(t * Math.PI / 2) * .16 * tremble, 8, 7);
    return canvas;
  };
})();
return frigatebird_8bit;
},
function(){
const greatscythe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", i: "#cbb7ff", h: "#9c6cfa", A: "#acbfe0",
    W: "#fffefd", g: "#7241b1", C: "#daeaff", f: "#49266a",
    B: "#59587b", Y: "#fff28a"
  };
  const scythe = [
    ".......GGGG.....",
    "......GiihGAAA..",
    ".....GhWhgGCCAA.",
    ".....GihhgGWWCC.",
    "......GGG...AWC.",
    "......hgf....AWC",
    ".....hgf......AC",
    ".....hgf......AC",
    "....hgf.......AB",
    "....GGG.......B.",
    "...hgf.......B..",
    "..hgf...........",
    "..GGG...........",
    ".hgf............",
    ".YGf............",
    "..GG............"
  ];
  const star = [
    "...G...",
    "..YGG..",
    "GGYYGGG",
    ".GYWGG.",
    "..GGG..",
    ".GG.GG.",
    ".G...G."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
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
    const t = frame % 60;
    const cut = pulse(t, 10, 21, 28, 44);
    const shrink = pulse(t, 16, 22, 42, 52);
    if (shrink < 1) stretch(star, 3, 3, 1 - shrink, 1 - shrink, 10 + Math.round(cut), 9);
    turn(scythe, 6, 7, .38 * cut, 6 + Math.round(cut), 7 + Math.round(cut));
    if (t > 18 && t < 35) {
      const age = t - 19;
      for (const [u, v] of [[1,-1], [0,1], [-1,-1], [1,.4], [-1,.3]]) {
        const x = 10 + Math.round(u * age * .34), y = 9 + Math.round(v * age * .34);
        if (age < 8) spark(x, y, "G");
        dot(x, y, "W");
      }
    }
    return canvas;
  };
})();
return greatscythe_8bit;
},
function(){
const peachbun_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffdf9e", O: "#ca7026", J: "#aa5128", T: "#ea9647",
    p: "#ff90b5", u: "#ffcedc", W: "#fffefd", F: "#fff2ce",
    L: "#adec55", U: "#4db349", N: "#237942", G: "#ffbf2f",
    C: "#daeaff"
  };
  const steamer = [
    "..IIIIIIIIIIIII..",
    ".IOJJJJJJJJJJJOI.",
    "IJJJJJJJJJJJJJJJI",
    "TJJJJJJJJJJJJJJJT",
    "TJJJJJJJJJJJJJJJT",
    ".TIIIIIIIIIIIIIT.",
    ".OTTJTTTTTJTTTTO.",
    ".OTTTTTTTTTTTJTO.",
    "..OOOOOOOOOOOOO..",
    "....JJJJJJJJJ...."
  ];
  const buns = [
    "...p......p....",
    "..upp....uppp..",
    ".WWWpp.WWWpWWF.",
    "WWWWpWWFWWpWWWF",
    "LUWWWWFULWWWWUL",
    ".NUFFFUN.UFFUN."
  ];
  const cover = [
    ".......OOO.......",
    "..IITIOJOITIIII..",
    "TIIOTIIOIIOIIOOIT",
    "OTTTTTTTTTTTTTTTO",
    ".OOGGGGGGGGGGGOO."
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
    const k = (t + 24) % 68;
    const lift = pulse(k, 6, 21, 43, 61);
    paint(steamer, 0, 7);
    if (lift > .5) {
      for (const x of [4, 8, 12]) {
        const start = Math.round(7 - lift * 3);
        for (let j = 0; j < 4; j++) {
          const u = Math.round(.85 * Math.sin((j + x) * .9 + t * Math.PI / 8.5));
          dot(x + u, start + j, j % 2 ? "C" : "W");
        }
      }
    }
    if (lift > 0) paint(buns, 1, 7);
    paint(cover, 0, 7 - Math.round(7 * lift));
    return canvas;
  };
})();
return peachbun_8bit;
},
function(){
const grainmill_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", N: "#237942", S: "#8893b6", W: "#fffefd",
    C: "#daeaff", B: "#59587b", F: "#fff2ce", w: "#dec0a1",
    J: "#aa5128", d: "#64ceff", O: "#ca7026", H: "#733828",
    c: "#258ee8", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a"
  };
  const mill = [
    "...UU............",
    "..UUNN...........",
    ".UNNNNN..........",
    "NNNNNNNN.........",
    ".SWWCCNNNNNNN....",
    ".BBBBNNUUUUUUN...",
    ".SWWNNNNUUUUUUN..",
    ".SWNNFFNNNNNNNNN.",
    ".BNNFFFFFNNNNNNNN",
    ".SWWFFFFFFFwwww..",
    ".SWWFFJJJJFwddw..",
    ".BBBFFOHOJFWccw..",
    ".SWWFFOHOJFwwww..",
    ".SWWFFOHOJFFFFF..",
    "..SSSSOHOJSSSSS..",
    "....SSJJJJSSSSS.."
  ];
  const chute = [
    "OOO......",
    "HHTTT....",
    "..HHTTT..",
    "....HHTTT",
    "......HHH"
  ];
  const sack = [
    ".WGGGW.",
    "..CCC..",
    ".WWWWC.",
    "CWWWWWC",
    "CWWWWWC",
    ".CCCCC."
  ];
  const tie = [
    "G...G",
    ".JJJ.",
    ".G.G."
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
    const t = frame % 72;
    const grain = pulse(t, 5, 45, 57, 68);
    paint(mill, 0, 0);
    paint(chute, 8, 6);
    stretch(sack, 3, 5, .70 + .30 * grain, .66 + .34 * grain, 13, 16);
    if (t > 4 && t < 46) {
      for (let j = 0; j < 3; j++) {
        const v = (t + j * 3) % Math.max(3, 8 - Math.round(grain * 5));
        dot(14 + j - Math.round(v * .35), 10 + Math.round(v * .44), "Y");
      }
    }
    if (t > 45 && t <= 61) stretch(tie, 2, 1, Math.min(1, (t - 45) / 7), 1, 13, 12);
    return canvas;
  };
})();
return grainmill_8bit;
},
function(){
const persimmon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", N: "#237942", U: "#4db349", H: "#733828",
    L: "#adec55", V: "#154336", T: "#ea9647", G: "#ffbf2f",
    o: "#ff6b22", I: "#ffdf9e", E: "#bf1c39", O: "#ca7026",
    Y: "#fff28a"
  };
  const branch = [
    "...JJ.........J",
    "..NNUUJ....JJJH",
    ".NUUUNNJJJJH...",
    "UULLNNNVJ......",
    "NNNNV..HH......",
    ".VV............"
  ];
  const blade = [
    ".UUU...",
    "NLUUUU.",
    ".NNLUUU",
    "..NNNLU",
    ".....NV"
  ];
  const fruit = [
    "..VNNN...NNNV..",
    "...VNNUJUNNV...",
    "....NVNNNV.....",
    "..NNNNNNNNNNN..",
    ".TTGGGNNGGTTToo",
    "oTGITTTTTTTTToo",
    "oTIITTTTTTTTToo",
    "oGITTTTTTTTTooo",
    "ooTTTTTTTTToooo",
    ".ooTTTTTTToooo.",
    "..ooooooooooo..",
    "...EoooooooE...",
    ".....EEEEEE...."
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
    const t = frame % 72;
    paint(branch, 0, 0);
    const drop = Math.min(1, Math.max(0, (t - 30) / 29));
    const yellow = pulse(t, 6, 25, 59, 63);
    if (t < 60) {
      const autumn = { V: "H", N: "O", U: "G", L: "Y" };
      const leaf = blade.map(row => [...row].map((c, i) =>
        i < yellow * 7 ? autumn[c] || c : c).join(""));
      const x = 11 + Math.round(1.55 * Math.sin(drop * 8));
      const y = 4 + Math.round(9 * drop);
      if (drop < .38) {
        turn(leaf, 3, 2, .12 * Math.sin(t / 4) + drop * 5.8, x, y);
        paint(fruit, 0, 4);
      } else {
        paint(fruit, 0, 4);
        turn(leaf, 3, 2, drop * 5.8, x, y);
      }
    } else {
      const size = (t - 59) / 13;
      stretch(blade, 0, 0, size, size, 8, 2);
      paint(fruit, 0, 4);
    }
    return canvas;
  };
})();
return persimmon_8bit;
},
function(){
const sundial_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", B: "#59587b", W: "#fffefd", A: "#acbfe0",
    S: "#8893b6", Y: "#fff28a", G: "#ffbf2f", O: "#ca7026",
    a: "#202e63"
  };
  const dial = [
    "......CCCCC......",
    "...CCCBCBCCCBC...",
    "..CCBCCCCCCCBCC..",
    ".CBWCCCCCCCCCCBC.",
    "CWWCCAAAAAAACCCCC",
    "CBBCCAAAAAACCCBBC",
    "ACCCCCCCCCCCCCCCA",
    "SACBCCCBCBCCCBCAS",
    ".SAACCBCBCBCCASS.",
    "..SSAAAAAAAAASS..",
    "....SSSSSSSSS...."
  ];
  const needle = [
    "....Y..",
    "....G..",
    "...YGO.",
    "..YYGO.",
    ".YYGGO.",
    "YGGGOOO",
    ".GGOO..",
    "..O...."
  ];
  const sun = [
    ".Y.",
    "YWG",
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const angle = Math.PI * (.5 - .5 * Math.cos(t * Math.PI / 36));
    const x = 8 - Math.round(5 * Math.cos(angle));
    const y = 5 - Math.round(2 * Math.sin(angle));
    paint(dial, 0, 6);
    const sx = 8 + Math.round(5 * Math.cos(angle));
    const sy = 10 + Math.round(2.5 * Math.sin(angle));
    line(8, 10, sx, sy, "a", 2);
    paint(needle, 5, 5);
    for (let j = 0; j < 8; j++) {
      const a = j * Math.PI / 4 + t * Math.PI / 36;
      dot(x + Math.round(3 * Math.cos(a)), y + Math.round(3 * Math.sin(a)), "G");
    }
    paint(sun, x - 1, y - 1);
    return canvas;
  };
})();
return sundial_8bit;
},
function(){
const manaorbit_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", X: "#3bd7bf", Q: "#0b5263",
    L: "#adec55", U: "#4db349", W: "#fffefd", N: "#237942",
    V: "#154336", C: "#daeaff", H: "#733828", P: "#ff8980"
  };
  const triangle = [
    ".......GGG.......",
    "......GYXXG......",
    "......GXXQG......",
    ".......GGG.......",
    "......YG.GG......",
    ".....YG...GG.....",
    ".....GG...GG.....",
    "....YG.....GG....",
    "....GG.....GG....",
    "...YG.......GG...",
    "...GG.......GG...",
    "..YG.........GG..",
    ".GGG.........GGG.",
    "GYXXG.......GYXXG",
    "GXXQGGGGGGGGGXXQG",
    ".GGG.........GGG."
  ];
  const gem = [
    "....L....",
    "...LXU...",
    "..LWWUU..",
    ".LWXUUUN.",
    "LXUUUUUUN",
    "NUUXUUNNN",
    ".NUUUNNN.",
    "..NUUNN..",
    "...NNN...",
    "....V...."
  ];
  const pearl = [
    ".W.",
    "WWC",
    ".C."
  ];
  const spirit = [
    "...Y...",
    "..YYG..",
    ".GYYYGG",
    "GYWWYYG",
    "GHHGHHG",
    "GPHGHPG",
    ".GGYGG.",
    "..GGG.."
  ];
  const wings = [
    "W...........W",
    "WW.........WW",
    "CWWW.....WWWC",
    ".WWWW...WWWW.",
    ".CCCWW.WWCCW.",
    "..WW.....WW.."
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
    paint(triangle, 0, 1);
    paint(gem, 4, 5);
    const gather = pulse(t, 7, 24, 48, 61);
    const fly = pulse(t, 22, 29, 46, 53);
    if (fly < .8) {
      for (const [x, y] of [[8, 3], [2, 15], [14, 15]]) {
        paint(pearl, x + Math.round((8 - x) * gather) - 1, y + Math.round((9 - y) * gather) - 1);
      }
    }
    if (fly) {
      const h = Math.round(2 - fly * 4 + .7 * Math.sin(t * Math.PI / 8));
      stretch(wings, 6, 3, fly, fly * (.72 + .34 * Math.cos(t * Math.PI / 3)), 8, 8 + h);
      stretch(spirit, 3, 5, fly, fly, 8, 8 + h);
    }
    if (t > 18 && t < 31) {
      const r = Math.round(3 * pulse(t, 18, 23, 24, 31));
      dot(8 - r, 9, "W", 2 * r + 1);
      dot(8, 9 - r, "W", 1, 2 * r + 1);
    }
    return canvas;
  };
})();
return manaorbit_8bit;
},
function(){
const dualcheck_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#64ceff", n: "#bcf4ff", c: "#258ee8", b: "#2a56ae",
    z: "#9cffe7", W: "#fffefd"
  };
  const speech = [
    "...ddddddddddd...",
    ".dnnnnnnnnnnnnnd.",
    ".ddccccccccccccd.",
    "dcccccccccccccccc",
    "ccccccccccccccccc",
    "ccccccccccccccccc",
    "ccccccccccccccccc",
    "ccccccccccccccccc",
    "ccccccccccccccccc",
    "bcccccccccccccccb",
    ".bcccccccccccccb.",
    "..bbbbbbbbbbccb..",
    "............bcb..",
    ".............bb..",
    "..............b.."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const length = pulse(t, 8, 24, 43, 52);
    const glow = pulse(t, 24, 28, 37, 44);
    paint(speech, 0, 1);
    function tick(x, f) {
      const a = Math.min(1, f * 2.8), b = Math.max(0, (f - .36) / .64);
      const ink = glow > .5 ? "z" : "W";
      const v = Math.round(2 * a);
      for (let i = 0; i < 2; i++) {
        line(x + i, 7, x + v + i, 7 + v, ink);
        if (b > 0) line(x + i + 2, 9, x + i + 2 + Math.round(4 * b), 9 - Math.round(5 * b), ink);
      }
    }
    tick(1, 1);
    if (length > 0) tick(8, length);
    if (glow) {
      spark(3, 9);
      spark(14, 4);
    }
    return canvas;
  };
})();
return dualcheck_8bit;
}
]);
