window.pixelBatch("761-8bit",[
function(){
const newsboy_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", O: "#ca7026", H: "#733828", t: "#ffdab3",
    K: "#251728", P: "#ff8980", M: "#7e1933", W: "#fffefd",
    C: "#daeaff", A: "#acbfe0", N: "#237942", G: "#ffbf2f",
    V: "#154336"
  };
  const lad = [
    "...JJJJ...",
    "..JOOJJJ..",
    ".JJJJJJJOO",
    ".JHHHtttt.",
    ".HHtttKtK.",
    ".HHtttKtK.",
    "..HtPttMt.",
    ".WWWttCCC.",
    "CAACtWOONN",
    "WWCCHOONNN",
    "HHJJOHNNGN",
    "JJGHJJNNNN",
    "JJJJJHVVVV",
    "HHHHHH.HH.",
    "..JJJ..JJJ",
    "..HHH..HHH"
  ];
  const paper = [
    ".WW.WW.",
    "WWWCWWW",
    "WWWCWWW",
    "CWWCWWW",
    "CWWCAAW",
    "CWWCWWW",
    ".AAAAAA"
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const k = (t + 24) % 64;
    const raise = pulse(k, 4, 16, 40, 56);
    const fold = pulse(k, 11, 19, 37, 46);
    const wave = Math.sin(k * Math.PI / 6) * raise;
    const x = Math.round(.75 * raise + .32 * wave);
    const y = Math.round(4 - 3 * raise + .55 * wave);
    paint(lad, 0, 1);
    line(8, 10, 9 + x, 7 + y, "t", 2);
    if (fold < 1) stretch(paper, 1, 6, .5 + .5 * fold, .72 + .28 * fold, 9 + x, 7 + y);
    else turn(paper, 1, 6, .12 * wave, 9 + x, 7 + y);
    dot(9 + x, 7 + y, "t", 2, 2);
    return canvas;
  };
})();
return newsboy_8bit;
},
function(){
const oilooze_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", g: "#7241b1", U: "#4db349", X: "#3bd7bf",
    K: "#251728", i: "#cbb7ff", L: "#adec55", D: "#453049",
    B: "#59587b", W: "#fffefd", Y: "#fff28a", G: "#ffbf2f",
    P: "#ff8980"
  };
  const pool = [
    ".....aaaaaaa.....",
    "...agUXKKKKXUga..",
    ".agiLKKKKKKKXLga.",
    "DgiUUaKKKKKaUggDD",
    "DDgggUUUULLggggDD",
    "..DDgggggggggDD..",
    "....KKKKKKKKK...."
  ];
  const drop = [
    ".....a.....",
    ".....aa....",
    "....aaa....",
    "....aBBX...",
    "...aBBBX...",
    "..aWWaKKKK.",
    ".aWaaKYKKYK",
    "agKKKYYKKYY",
    "gLKKKYGKKYG",
    "agLKKKKPPKK",
    ".aggKKKKKa.",
    "..aggggga.."
  ];
  const bead = [
    ".W.",
    "iBa",
    ".K."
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
    const t = frame % 56;
    const up = pulse(t, 8, 19, 24, 32);
    const squash = pulse(t, 1, 6, 7, 10) + pulse(t, 30, 34, 35, 42);
    const dy = -Math.round(6 * up);
    paint(pool, 0, 10);
    stretch(drop, 5, 11, 1 - .26 * up + .26 * squash, .83 - .18 * up - .29 * squash, 8, 13 + dy);
    if (t > 30 && t < 48) {
      for (let j = 0; j < 6; j++) {
        const k = (t - 30) / 18;
        const x = 8 + Math.round((j % 2 ? 1 : -1) * (4 + k * (2 + j * .32)));
        const y = 13 - Math.round((3 + j * .6) * Math.sin(k * Math.PI));
        const s = Math.sin(k * Math.PI) * (.6 + j % 3 * .25);
        stretch(bead, 1, 1, s, s, x, y);
      }
    }
    return canvas;
  };
})();
return oilooze_8bit;
},
function(){
const grebe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    j: "#482333", G: "#ffbf2f", K: "#251728", D: "#453049",
    H: "#733828", J: "#aa5128", O: "#ca7026", I: "#ffdf9e",
    w: "#dec0a1", A: "#acbfe0", W: "#fffefd", B: "#59587b",
    d: "#64ceff", n: "#bcf4ff", b: "#2a56ae"
  };
  const bird = [
    ".........jjjj....",
    "........jjjjjj...",
    ".......jjjGGjjj..",
    ".......jjjKKjjDDD",
    ".......jHHHGGG...",
    "j...HHHjjHHHJJ...",
    "jjHHHHHHjjJJO....",
    "HHHJJJHHHJJJO....",
    "HHHHHHHHHJJJJ....",
    "jHHHHHHHHJJJ.....",
    ".jjHIIIIIJJJ.....",
    "..jjwIIIIIJ......",
    ".....jjjj........"
  ];
  const fish = [
    ".A.",
    "AWK",
    "BAA",
    ".A.",
    "B.B"
  ];
  const water = [
    "ddnnnnnnndddddd",
    ".bbdddddddddbbb",
    ".....bbbb......"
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
    const t = frame % 76;
    const k = (t + 52) % 76;
    const roll = pulse(k, 5, 17, 25, 37);
    const dive = pulse(k, 10, 24, 33, 47);
    const dy = Math.round(11 * dive + .7 * Math.sin(k * Math.PI / 9.5));
    const angle = 1.48 * roll;
    const c = Math.cos(angle), s = Math.sin(angle);
    if (dive < 1) {
      for (let y = 0; y < 14; y++) {
        for (let x = 0; x < 17; x++) {
          const u = x - 7, v = y - 10 - dy;
          const i = 7 + Math.round(u * c + v * s);
          const j = 8 + Math.round(v * c - u * s);
          const ink = bird[j]?.[i];
          if (ink) dot(x, y, ink);
        }
      }
      if (k >= 40 && k < 65) {
        fish.forEach((row, j) => {
          const y = 6 + j + dy;
          if (y < 14) paint([row], 13 + Math.round(j * .18 * Math.sin(k * Math.PI / 5)), y);
        });
      }
    }
    paint(water, 0, 13);
    if (k >= 12 && k < 46) {
      for (let j = 0; j < 6; j++) {
        const f = ((k + j * 3) % 16) / 16;
        const x = 8 + Math.round((1 + f * 6) * (j % 2 ? 1 : -1));
        const y = 13 - Math.round(Math.sin(f * Math.PI) * (1 + .65 * j));
        dot(x, y, "d");
        dot(x, y - 1, "W");
      }
    }
    return canvas;
  };
})();
return grebe_8bit;
},
function(){
const thunderdrum_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", R: "#f43c49", E: "#bf1c39", F: "#fff2ce",
    W: "#fffefd", D: "#453049", d: "#64ceff", c: "#258ee8",
    Y: "#fff28a"
  };
  const rim = [
    ".....GGGGG.....",
    "...GG.....GG...",
    "..G.........G..",
    ".G...........G.",
    ".G...........G.",
    "G.............G",
    "G.............G",
    "G.............G",
    "G.............G",
    ".G...........G.",
    ".G...........G.",
    "..G.........G..",
    "...GG.....GG...",
    ".....GGGGG.....",
    ".......R......."
  ];
  const drum = [
    ".RRR.",
    "RRRRR",
    "RRRRR",
    "RRRRR",
    ".EEE."
  ];
  const skin = [
    "FWD",
    "DDW",
    "WFD"
  ];
  const bolt = [
    "....ddd",
    "...dWd.",
    "..dWd..",
    "..dWd..",
    ".dWWddd",
    "dddddWc",
    "...dWc.",
    "..dWc..",
    "..dc...",
    ".c....."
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
    const k = (t + 36) % 72;
    const rumble = pulse(k, 30, 34, 42, 49);
    const shake = Math.round(.72 * Math.sin(k * 2.35) * rumble);
    paint(rim, 1 + shake, 2);
    const points = [[4, 12], [3, 6], [8, 2], [13, 6], [12, 12]];
    points.forEach(([x, y], i) => {
      const p = pulse(k, 4 + i * 6, 6 + i * 6, 7 + i * 6, 12 + i * 6);
      paint(drum, x + shake - 2, y - 2);
      stretch(skin, 1, 1, 1 - .33 * p, 1 - .3 * p, x + shake, y + Math.round(p));
      if (p > .6) spark(x - 1, y - 1, "Y");
    });
    if (rumble) {
      stretch(bolt, 3, 0, 1, rumble, 8 + shake, 4);
      if (rumble === 1) spark(7, 13);
    }
    return canvas;
  };
})();
return thunderdrum_8bit;
},
function(){
const pavlova_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", I: "#ffdf9e", C: "#daeaff", F: "#fff2ce",
    A: "#acbfe0", U: "#4db349", V: "#154336", r: "#de4180",
    R: "#f43c49", P: "#ff8980", h: "#9c6cfa", i: "#cbb7ff",
    p: "#ff90b5", E: "#bf1c39", g: "#7241b1", m: "#981859"
  };
  const meringue = [
    "....WWWWWWWWW....",
    "..WWIIIIIIIIIWW..",
    ".WIIIIIIIIIIIIIW.",
    "WWIIIIIIIIIIIIIWW",
    "CWWIIIIIIIIIIIWWC",
    "WWWWWIIIIIIIWWWWW",
    "WCCWWWWWWWWWWWCCW",
    "WWCWWWCCCCCWWWCWW",
    ".WWWWWWWWWWWWWWC.",
    ".WWFFFWWWWFFFWWA.",
    "..CWWWWWWWWWWCC..",
    "....CCCCCCCCC...."
  ];
  const cream = [
    "......U......",
    "...UUV..UU...",
    "....UWWVV....",
    "...rrWWRPR...",
    ".hirrpPRRREh.",
    "hihrprrRREhhg",
    "hghrrmmREEhgg",
    ".WWCCWWWWCWW."
  ];
  const flute = [
    ".W...........WW.",
    "WWWW.....WWWWWFW",
    ".WWWWWWWWWWFFWW.",
    "..FFCWWWWWCCC..."
  ];
  const chip = [
    ".CA.",
    "CWWA",
    "AWCC",
    ".AA."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const crack = pulse(t, 8, 23, 48, 57);
    const drip = pulse(t, 15, 41, 47, 59);
    paint(meringue, 0, 4);
    paint(cream, 2, 0);
    paint(flute, 1, 7);
    if (crack > 0) {
      line(10, 7, 12, 9, "R", 2);
      const end = 9 + Math.round(drip * 5);
      line(12, 9, 12, end, "R", 2);
      dot(12, end, "E", 2);
      dot(12, end - 1, "P");
    }
    if (t < 24) turn(chip, 2, 2, crack * 2.1, 12 + Math.round(2.2 * crack), 9 + Math.round(crack * crack * 5));
    else if (t > 48 && crack < 1) stretch(chip, 2, 2, 1 - crack, 1 - crack, 12, 9);
    return canvas;
  };
})();
return pavlova_8bit;
},
function(){
const streetcleaner_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", A: "#acbfe0", O: "#ca7026", d: "#64ceff",
    W: "#fffefd", n: "#bcf4ff", c: "#258ee8", b: "#2a56ae",
    B: "#59587b", Y: "#fff28a", S: "#8893b6", D: "#453049",
    C: "#daeaff", T: "#ea9647", H: "#733828", J: "#aa5128"
  };
  const truck = [
    ".........GG....",
    ".AAAAAA..OO....",
    ".dddddd.WWWW...",
    "ddnWWddWWcccW..",
    "ddddbddWWdndcW.",
    "ddddbddWWdddcW.",
    "ddddbddWWcccbbW",
    "ddddbddWBBWWWWY",
    "SSSSSSSWWWWWWWW",
    ".DDDDDDDDDDDDA.",
    ".............D."
  ];
  const wheel = [
    ".DDD.",
    "DAAAD",
    "DABCD",
    "DAAAD",
    ".DDD."
  ];
  const leaf = [
    ".T",
    "YT",
    "H."
  ];
  const brush = [
    ".GGG.",
    "OTTTO",
    ".JJJ."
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
    const t = frame % 48;
    const y = Math.round(.7 * Math.sin(t * Math.PI / 6));
    paint(truck, 0, 1 + y);
    for (const x of [3, 9]) turn(wheel, 2, 2, t * Math.PI / 12, x, 12);
    for (let j = 0; j < 2; j++) {
      const f = ((t + 24 * j) % 48) / 48;
      const x = 15 - Math.round(3 * f), h = 15 - Math.round(2 * f ** 3);
      if (f < .9) turn(leaf, 0, 1, -.9 * f, x, h - j);
    }
    for (const [x, h, spin] of [[14, 11, 1], [12, 13, -1]]) {
      paint(brush, x - 2, h);
      for (let j = 0; j < 3; j++) {
        const u = x - 2 + (j * 2 + 5 + spin * Math.floor(t * 2.5) % 5) % 5;
        dot(u, h + 2, "H");
      }
    }
    return canvas;
  };
})();
return streetcleaner_8bit;
},
function(){
const snowbridge_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Z: "#10959a", Q: "#0b5263", X: "#3bd7bf", z: "#9cffe7",
    W: "#fffefd", C: "#daeaff", S: "#8893b6", A: "#acbfe0",
    B: "#59587b"
  };
  const river = [
    "..ZZZZZZZZZZZZZ..",
    ".QXXZZZZZZZZXXZQ.",
    "ZZZZZZZZZZZXXzzZZ",
    "ZXXzXXXZZZZZZZZZQ",
    ".QZZZZZZZZXXXXZQ.",
    "...QQZZZZZZZQQ..."
  ];
  const stone = [
    ".WWWWWWWWWWWWWWW.",
    "CCCCCCCCCCCCCCCCC",
    ".SA..SA..SA..SA..",
    ".SA..SA..SA..SA..",
    "WWWWWWWWWCCCWWWWW",
    "SSSSSSSAAAASSSSSS",
    "SBBBBAAAAAAABBBBS",
    ".SSBAA.....AABSS.",
    ".SBAA.......AABS.",
    ".SAA.........AAS.",
    ".BB...........BB."
  ];
  const clump = [
    ".WW..",
    "WWWW.",
    "CWWCC",
    ".AAA."
  ];
  const ring = [
    "..zzzz..",
    "Xz....zX",
    "..zzzz.."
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
    paint(river, 0, 11);
    paint(stone, 0, 2);
    const age = t - 12;
    if (t < 25) {
      const y = Math.round(.074 * Math.max(age, 0) ** 2);
      paint(clump, 6 + (age > 0 ? Math.round(.7 * Math.sin(age / 3)) : 0), y);
    }
    for (const start of [24, 32]) {
      const f = (t - start) / 21;
      if (f >= 0 && f < 1) stretch(ring, 4, 1, .24 + f, .4 + .67 * f, 8, 13);
    }
    if (t >= 25 && t < 35) {
      const k = t - 25;
      const y = 13 - Math.round(2 * Math.sin(k * Math.PI / 10));
      for (const s of [-1, 1]) dot(8 + s * Math.round(k * .33), y, "z");
    }
    if (t > 50) {
      const size = (t - 50) / 14;
      stretch(clump, 2, 1, size, size, 8, 1);
    }
    return canvas;
  };
})();
return snowbridge_8bit;
},
function(){
const stereoscope_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff2ce", C: "#daeaff", A: "#acbfe0", R: "#f43c49",
    P: "#ff8980", D: "#453049", B: "#59587b", d: "#64ceff",
    c: "#258ee8", W: "#fffefd", a: "#202e63", E: "#bf1c39",
    S: "#8893b6"
  };
  const reel = [
    "....FFFFF....",
    "..FFFFFFFFF..",
    ".FFFFFFFFFFF.",
    ".FFFCCCCCFFF.",
    "FFFCCFFFCCFFF",
    "FFFCFFFFFCFFF",
    "FFFCFFAFFCFFF",
    "FFFCFFFFFCFFF",
    "FFFCCFFFCCFFF",
    ".FFFCCCCCFFF.",
    ".FFFFFFFFFFF.",
    "..FFFFFFFFF..",
    "....FFFFF...."
  ];
  const box = [
    "..RRRRRRRRRRR..",
    ".RRPPPPPPPPPPR.",
    "RRRRRRRRRRRRRRR",
    "RRDDDDRRRDDDDRR",
    "RBDddcDRBDddcDR",
    "RDWWaaDRDWWaaDR",
    "RDaaddDRDaaddDR",
    "ERDDDDRRRDDDDRE",
    "EEEEEE...EEEEEE",
    ".EEEE.....EEEE."
  ];
  const lever = [
    "WWA",
    "SSB"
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
    const t = frame % 48;
    const pull = pulse(t, 6, 18, 23, 35);
    const click = pulse(t, 13, 19, 47, 48);
    paint(reel, 1, 0);
    for (let i = 0; i < 12; i++) {
      const a = ((i + click) % 12) * Math.PI / 6;
      const x = Math.round(6.5 + 5 * Math.cos(a));
      const y = Math.round(5.5 + 5 * Math.sin(a));
      dot(x, y, "a", 2, 2);
      dot(x, y, "d");
    }
    paint(box, 0, 7);
    paint(lever, 14, 8 + Math.round(4 * pull));
    if (t >= 18 && t < 28) {
      const flash = pulse(t, 17, 20, 22, 28);
      for (const x of [3, 10]) {
        if (flash > .45) spark(x, 12);
        else dot(x, 12, "W");
      }
    }
    return canvas;
  };
})();
return stereoscope_8bit;
},
function(){
const lootchoice_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#64ceff", n: "#bcf4ff", W: "#fffefd", c: "#258ee8",
    b: "#2a56ae", Y: "#fff28a", G: "#ffbf2f", O: "#ca7026",
    U: "#4db349", L: "#adec55", R: "#f43c49", V: "#154336",
    P: "#ff8980", E: "#bf1c39", A: "#acbfe0"
  };
  const jewel = [
    ".ddd.",
    "nWddc",
    "bcccb",
    ".bdb.",
    "..b.."
  ];
  const coin = [
    ".YY.",
    "YWGO",
    "YOGO",
    "YGGO",
    ".OG."
  ];
  const berry = [
    "...U.",
    "..ULU",
    ".RVR.",
    "RPWRR",
    "RRRRE",
    ".REE."
  ];
  const finger = [
    "..W...",
    "..W...",
    "..WWA.",
    "WAWWWA",
    ".WWWWA",
    "..GGG."
  ];
  const border = [
    ".GGGGG.",
    "G.....G",
    "G.....G",
    "G.....G",
    "G.....G",
    "G.....G",
    ".GGGGG."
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
    const pick = pulse(t, 35, 40, 59, 67);
    const hop = Math.round(2.4 * Math.sin(Math.PI * pulse(t, 38, 47, 48, 57)));
    const seek = pulse(t, 2, 12, 16, 25);
    const left = pulse(t, 24, 34, 60, 71);
    const x = Math.round(5 * seek - 5 * left);
    if (pick) stretch(border, 3, 3, pick, pick, 3, 5);
    paint(jewel, 1, 3 - hop);
    paint(coin, 7, 3);
    paint(berry, 12, 2);
    paint(finger, 6 + x, 10 + Math.round(.65 * Math.sin(t * Math.PI / 9)) - Math.round(pick));
    if (pick > .75) spark(1, 2, "Y");
    return canvas;
  };
})();
return lootchoice_8bit;
},
function(){
const wordwrap_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8893b6", a: "#202e63", d: "#64ceff", n: "#bcf4ff",
    G: "#ffbf2f", Y: "#fff28a", o: "#ff6b22"
  };
  const field = [
    ".SSSSSSSSSSSS.",
    "SaaaaaaaaaaaaS",
    "SaaaaaaaaaaaaS",
    "SaadddddddaaaS",
    "SaaaaaaaaaaaaS",
    "SaaaaaaaaaaaaS",
    "SaannnnnnnndaS",
    "SaaaaaaaaaaaaS",
    "SaaaaaaaaaaaaS",
    "SaannddaaaaaaS",
    "SaaaaaaaaaaaaS",
    "SaaaaaaaaaaaaS",
    ".SSSSSSSSSSSS."
  ];
  const tip = [
    "..G",
    ".GG",
    "YGG",
    ".GG",
    "..G"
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
    const t = frame % 60;
    const phase = (t + 25) % 60;
    const bend = pulse(phase, 7, 23, 31, 39);
    const insert = pulse(phase, 30, 39, 49, 58);
    paint(field, 0, 2);
    const over = Math.round(4 * (1 - Math.max(bend, insert)));
    if (over > 0) dot(11, 8, "d", 2 + over);
    if (bend > 0) {
      const height = Math.round(3 * Math.min(1, bend * 2));
      const left = Math.round(10 * Math.max(0, 2 * bend - 1));
      const x = 15 - left;
      dot(11, 8, "o", 5);
      dot(15, 8, "o", 1, height + 1);
      dot(x, 8 + height, "o", left + 1);
      if (left > 2) paint(tip, x - 2, 6 + height);
    }
    if (insert) {
      const x = Math.round(3 + 5 * insert);
      dot(x, 11, "d", 4);
      dot(3, 11, "n", x - 2);
    }
    return canvas;
  };
})();
return wordwrap_8bit;
}
]);
