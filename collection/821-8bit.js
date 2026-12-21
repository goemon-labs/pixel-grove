window.pixelBatch("821-8bit",[
function(){
const villager_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", N: "#237942", F: "#fff2ce",
    t: "#ffdab3", O: "#ca7026", P: "#ff8980", K: "#251728"
  };
  const legs = [
    "HHHHHHHH.",
    "JJJJJJJJ.",
    "JJJ..JJJ.",
    "HHH..HHH.",
    "HHHH.HHHH"
  ];
  const vest = [
    "..NNFFNN...",
    ".FFNNFFNNF.",
    "FFFNNFFNNFF",
    ".FFNNFFNNFF",
    ".ttHHHOHHtt",
    ".ttHHHHHHtt"
  ];
  const hair = [
    "....JJJJJJ....",
    "..JJJJJJJJJJ..",
    ".JJJJJJJJJJJJ.",
    "JJJJJJJJttJJJJ",
    ".JJJJtJtttttt.",
    ".JJtJtttttttt.",
    "..JtttPtttttt.",
    "....tttttttt.."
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
    const lift = Math.round(Math.sin(t * Math.PI / 15));
    paint(legs, 4, 12);
    paint(vest, 2, 8 + lift);
    paint(hair, 1, 1 + lift);
    if (t === 14 || t === 15 || t === 48 || t === 49) {
      dot(8, 6 + lift, "K", 2);
      dot(12, 6 + lift, "K", 2);
    } else {
      dot(9, 5 + lift, "K", 1, 2);
      dot(12, 5 + lift, "K", 1, 2);
    }
    return canvas;
  };
})();
return villager_8bit;
},
function(){
const child_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    t: "#ffdab3", R: "#f43c49", G: "#ffbf2f", b: "#2a56ae",
    H: "#572c29", K: "#251728", P: "#ff8980"
  };
  const shoes = [
    ".tt...tt.",
    ".tt...tt.",
    ".tt...tt.",
    "RRRR.RRRR"
  ];
  const toes = [
    ".tt...tt.",
    ".tt...tt.",
    ".tt...tt.",
    ".RRR..RRR",
    "..RR...RR"
  ];
  const shirt = [
    "..GGGtGGG..",
    ".GGGGGGGGG.",
    "GGGGGGGGGGG",
    "ttGGGGGGGtt",
    "ttbbbbbbbtt",
    "..bbb.bbb.."
  ];
  const hair = [
    "....HHHHH....",
    "..HHHHHHHHH..",
    ".HHHHHHHHHHH.",
    ".HHHHHHHHHHHH",
    "HHHHHttHttHtH",
    "HHHHtttKtttKH",
    "HHtHtttKtttKH",
    "HHtttPPtttttH",
    "HHHHtttttttHH"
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
    const t = frame % 48;
    const rise = pulse(t, 6, 10, 19, 25);
    const y = -Math.round(rise) + Math.round(pulse(t, 24, 26, 27, 30));
    const bounce = pulse(t, 8, 11, 12, 16) + pulse(t, 23, 28, 29, 34);
    if (rise < .5) paint(shoes, 4, 13);
    else paint(toes, 4, 12);
    paint(shirt, 3, 9 + y);
    bend(hair, 2, 2 + y - Math.round(bounce), j => j > 5 ? -bounce : 0);
    return canvas;
  };
})();
return child_8bit;
},
function(){
const farmer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", t: "#ffbd83", K: "#251728",
    P: "#ff8980", W: "#fffefd", c: "#258ee8", G: "#ffbf2f",
    b: "#2a56ae", j: "#482333"
  };
  const farmer = [
    "..HHHHHHHH.",
    ".HHHHHHHHHH",
    ".HHHttttttt",
    ".HHHtttKttK",
    ".HtttttKttK",
    "..tttPttttt",
    "..WWcWWWcWW",
    ".WWWcWWWcW.",
    ".WWWcGccGcW",
    "..ttcccccc.",
    "..ttbbbbbb.",
    "...bbb.bbb.",
    "...HHH.HHH.",
    "...HHH.HHH.",
    "...jjj.jjjj"
  ];
  const hat = [
    ".....GGGGG.....",
    "....GGGGGGG....",
    "...GGGGGGGGG...",
    "...HHHHHHHHH...",
    ".GGGGGGGGGGGGG.",
    "GGGGGGGGGGGGGGG"
  ];
  const arm = [
    "WW.",
    "WWW",
    ".WW",
    ".tt",
    ".tt"
  ];
  const half = [
    "....tt",
    "WWWttt",
    "WWWW..",
    ".WW..."
  ];
  const touch = [
    "..tt",
    "..tt",
    "..WW",
    "..WW",
    ".WWW",
    "WWW.",
    "WW.."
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
    const tip = pulse(t, 13, 18, 28, 34);
    paint(farmer, 2, 2);
    if (t < 9 || t >= 39) paint(arm, 12, 8);
    else if (t < 12 || t >= 35) paint(half, 11, 8);
    hat.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(i + 1, j - (j > 0 ? Math.round((i - 2) * .11 * tip) : 0), row[i]);
      }
    });
    if (t >= 12 && t < 35) {
      paint(touch, 12, 5 - Math.round(tip));
      dot(13, 9, "W", 1, 2);
    }
    return canvas;
  };
})();
return farmer_8bit;
},
function(){
const merchant_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#ac5734", H: "#733828", G: "#ffbf2f", g: "#7241b1",
    h: "#9c6cfa", R: "#f43c49", f: "#49266a", W: "#fffefd",
    C: "#daeaff", s: "#ffad64", t: "#ffdab3", K: "#251728"
  };
  const boots = [
    ".JJJJJJJJ.",
    ".JJJ..JJJ.",
    ".HHH..HHH.",
    "GGHH.GGHHH"
  ];
  const coat = [
    "..gggggg..",
    ".hggggggh.",
    "hhgggggggh",
    "ggggghgggg",
    "gGGGGRGGGg",
    "gGGGGGGGGg",
    ".ffffffff."
  ];
  const turban = [
    "....WWWW....",
    "..WWWWWWWW..",
    ".WWWWWWWWWWW",
    "RRRRRRRRGRRR",
    ".WWWWWWCGWWW",
    ".HHssssssssH",
    ".Hssttttttts",
    ".GHsHHtHHssH",
    "..HHHHHHHHH.",
    "...HHHHHHH.."
  ];
  const hands = [
    ".hGGttstsGg",
    ".ggGtttttGg",
    "...ggsssgg."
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
    const t = frame % 50;
    const bow = pulse(t, 8, 17, 22, 34);
    const nod = Math.round(1.35 * bow);
    paint(boots, 3, 13);
    bend(coat, 3, 8, j => bow * (6 - j) / 5);
    paint(turban, 2 + nod, nod);
    const closed = bow > .38;
    for (const x of [8, 12]) {
      if (closed) dot(x - 1 + nod, 6 + nod, "K", 2);
      else dot(x, 5, "K", 1, 2);
    }
    const clasp = pulse(t, 3, 10, 28, 38);
    paint(hands, 3 + Math.round(bow), 10 - Math.round(clasp * .8));
    return canvas;
  };
})();
return merchant_8bit;
},
function(){
const soldier_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#2a56ae", H: "#733828", j: "#482333", A: "#acbfe0",
    C: "#daeaff", B: "#59587b", D: "#453049", t: "#ffdab3",
    K: "#251728", G: "#ffbf2f"
  };
  const legs = [
    "bbbbbbbb.",
    "bbb..bbb.",
    "HHH..HHH.",
    "HHH..HHH.",
    "jjjj.jjjj"
  ];
  const guard = [
    "...AAAAA....",
    "..ACCAAAAA..",
    ".AAAAAAAAAA.",
    ".bbbbbbbbbbb",
    "BCCCCCCCCCCC",
    "BAADttKtttK.",
    ".AAtttKtttK.",
    ".AAAttttttt.",
    ".AACAACCCCA.",
    "AAAbAACCCA..",
    ".bbAAAAAAA..",
    ".HHbbbbbbb..",
    ".HHHHHGHHH.."
  ];
  const arm = [
    ".AA",
    "AAA",
    ".bb",
    ".HH",
    ".HH"
  ];
  const out = [
    "AA..HH",
    "AAAbbH",
    ".bbb.."
  ];
  const salute = [
    ".HHH",
    "...H",
    "...b",
    "..bb",
    "AAbb",
    "AAb.",
    "bb.."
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
    const t = frame % 54;
    const stand = pulse(t, 5, 9, 30, 37);
    const dy = -Math.round(stand);
    paint(legs, 3, 12);
    paint(guard, 1, 1 + dy);
    if (t < 7 || t > 34) paint(arm, 11, 9 + dy);
    else if (t < 10 || t > 31) paint(out, 11, 9 + dy);
    else paint(salute, 11, 5 + dy);
    return canvas;
  };
})();
return soldier_8bit;
},
function(){
const swordsman_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa4923", t: "#ffdab3", K: "#251728", P: "#ff8980",
    R: "#f43c49", Z: "#10959a", H: "#733828", G: "#ffbf2f",
    V: "#154336", B: "#59587b", E: "#bf1c39", W: "#fffefd",
    A: "#acbfe0"
  };
  const hero = [
    "....J..J....",
    ".J.JJJJJ.J..",
    ".JJJJJJJJJJ.",
    "JJJJJJJtJJJJ",
    ".JJJJtttttt.",
    ".JJtttKttKt.",
    "..JtPtKttKt.",
    "...ttttttt..",
    ".RRRRRRRRR..",
    ".ZZZHHHRRZ..",
    "ZZZJHHHHHZ..",
    ".ttHHHGGHH..",
    ".ttVVVVVV..."
  ];
  const legs = [
    ".....HHHHHHH.",
    "..BBBHHHHHHH.",
    "GBBBBHHH.JJJ.",
    ".....HHH.HHH.",
    ".....HHH.HHHH"
  ];
  const scarf = [
    ".RRRR",
    "RRRR.",
    "RRE.."
  ];
  const blade = [
    "......W",
    ".....WA",
    ".....WA",
    "....WA.",
    "...WA..",
    "...WA..",
    "..WA...",
    "GWA....",
    ".GG....",
    "tt.G...",
    "tt.....",
    "G......"
  ];
  const lifted = [
    "......W",
    ".....WA",
    "....WAA",
    "....WA.",
    "...WA..",
    "..WA...",
    "..WA...",
    "GWA....",
    ".GG....",
    "tt.G...",
    "tt.....",
    "G......"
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
    const t = frame % 48;
    const breath = Math.sin(t * Math.PI / 24);
    const y = Math.round(breath);
    const wave = Math.sin(t * Math.PI / 12);
    bend(scarf, 0, 8 + y + Math.round(wave), j => j === 0 && wave < -.5 ? 1 : 0);
    paint(legs, 0, 12);
    paint(hero, 1, 1 + y);
    paint(breath < -.36 ? lifted : blade, 10, 2 + y);
    return canvas;
  };
})();
return swordsman_8bit;
},
function(){
const wizard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", W: "#fffefd", t: "#ffdab3", K: "#251728",
    P: "#ff8980", G: "#ffbf2f", g: "#7241b1", X: "#3bd7bf",
    j: "#482333", b: "#394589", a: "#211d53"
  };
  const robe = [
    "..AAAWWWWW..",
    ".AAWWtttttA.",
    ".AWWAtttWtt.",
    ".AWAttKttKt.",
    ".AWAttKttKt.",
    ".AAAtPttttt.",
    ".AgggGXGgg..",
    ".ggggggGgg..",
    ".ggttggGgg..",
    ".ggggggGggg.",
    "gggggggGgggg",
    "GGGGGGGGGGGG",
    ".jjj....jjj."
  ];
  const hat = [
    "........bb......",
    ".......bbb......",
    "......bbbbb.....",
    ".....bbbbbb.....",
    "....GGGGGGGG....",
    ".bbbbbbbbbbbbbb.",
    "aaaaaaaaaaaaaaaa"
  ];
  const tip = [
    "bbb..",
    "bbbb.",
    "..abb",
    "....a"
  ];
  const sleeve = [
    "ggg..",
    "gggg.",
    ".gGGG",
    "..ttt"
  ];
  const up = [
    "...tt",
    "..GGt",
    ".ggG.",
    "ggg..",
    "gg..."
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
    const t = frame % 56;
    const cast = pulse(t, 7, 16, 23, 36);
    const sway = Math.sin(t * Math.PI / 14);
    paint(robe, 2, 4);
    if (cast > .58) paint(up, 12, 10 - Math.round(cast * 2));
    else paint(sleeve, 11, 11 - Math.round(cast * 3));
    paint(hat, 0, 0);
    bend(tip, 9, 0, j => .29 * j * sway);
    return canvas;
  };
})();
return wizard_8bit;
},
function(){
const healer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#237942", W: "#fffefd", C: "#daeaff", H: "#733828",
    I: "#ffdf9e", F: "#fff2ce", T: "#ea9647", t: "#ffdab3",
    P: "#ff8980", U: "#4db349", K: "#251728"
  };
  const robe = [
    "...NNNNN...",
    "..WWWNWWW..",
    ".WWWWNWWWW.",
    ".WWWWWWWWW.",
    ".WWWWWWWWW.",
    "CWWWNWNWWWC",
    "CWWWNWNWWWC",
    "NNNNNNNNNNN",
    "..HH...HH.."
  ];
  const hood = [
    "....WWWWW....",
    "..WWWWWWWWW..",
    ".WWWNNNNNNNW.",
    ".WWNIIIIIIIN.",
    "WWNIIFTIIFITN",
    "WWNIItttttttN",
    "WWNIItttttttN",
    "WWNIItPtttttN",
    "CCCNNItttttN.",
    "..CCNNNNNNN.."
  ];
  const left = [
    "WW..tt",
    "WWWUtt",
    "CWWUN."
  ];
  const right = [
    "ttNW",
    "ttNW",
    ".NCW"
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
    const fold = pulse(t, 8, 21, 43, 55);
    const y = Math.round(Math.sin(t * Math.PI / 17));
    const dx = Math.round(1 - fold);
    paint(robe, 3, 8);
    paint(hood, 1, 1 + y);
    if (fold > .7) {
      dot(7, 7 + y, "H", 2);
      dot(10, 7 + y, "H", 2);
    } else {
      dot(8, 6 + y, "K", 1, 2);
      dot(11, 6 + y, "K", 1, 2);
    }
    const handY = 11 - Math.round(fold) + y;
    paint(right, 10 + dx, handY);
    paint(left, 4 - dx, handY);
    return canvas;
  };
})();
return healer_8bit;
},
function(){
const thief_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", H: "#733828", j: "#482333", N: "#19604a",
    V: "#103630", J: "#aa5128", G: "#ffbf2f", U: "#258464",
    s: "#f39964", K: "#251728"
  };
  const legs = [
    "..DDDDDDDD..",
    "..DDD.DDDD..",
    ".HHH...HHH..",
    ".HHH....HHH.",
    "jjjj....jjjj"
  ];
  const coat = [
    "...NNNVVVVV..",
    "..VVVHHJJJJ..",
    ".HHHHHJHHHHJ.",
    "HHHJJHHHHHJjj",
    "jjJJJHHHGHHjj",
    "jjj.DDDDDDD.."
  ];
  const hood = [
    "......NNNN....",
    "....NNNUUNNN..",
    "..NNNUUUNNNNN.",
    ".NNNNNVVVVVVNN",
    ".NNNNVsssssKsV",
    "NNNNVssssssssV",
    "NNNVVKKKKKKKKV",
    "NNNVVDDDDDKKKV",
    "NNVNVVVDDDDDV.",
    "..NNNNVVVVV..."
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
    const t = frame % 60;
    const creep = pulse(t, 12, 28, 35, 50);
    const x = Math.round(1.4 * creep);
    const y = Math.round(.85 * creep);
    paint(legs, 2, 12);
    bend(coat, 0, 8 + y, j => creep * (6 - j) * .29);
    paint(hood, 1 + x, 1 + y);
    const look = t >= 6 && t < 42 ? 1 : 0;
    for (const eye of [8, 12]) {
      dot(eye + x, 5 + y, "K", 2, 2);
      dot(eye + x + look, 6 + y, "G");
    }
    return canvas;
  };
})();
return thief_8bit;
},
function(){
const king_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", W: "#fffefd", G: "#ffbf2f", t: "#ffdab3",
    E: "#bf1c39", H: "#733828", j: "#482333", K: "#251728",
    P: "#ff8980", C: "#daeaff"
  };
  const mantle = [
    "...RRRRRRR....",
    "..RRRRRRRRR...",
    "..RRRRRRRRRR..",
    ".RRRRRRRRRRR..",
    ".RRRRRRRRRRRR.",
    "RRRRRRRRRRRRR.",
    "RRRRRRRRRRRRRR"
  ];
  const robe = [
    ".WWWWWWWWWWW.",
    "WWWWWWWWWWWWW",
    "WWRRRRGGRRRWW",
    ".RRRRRRGRRRR.",
    ".ttRRRGGGRtt.",
    ".ttEEEGGGEEt.",
    "..GGGGGGGGG..",
    "..HHHH.HHHH..",
    "..jjjj.jjjj.."
  ];
  const king = [
    ".G...G..G...G",
    ".GG.GGGGGG.GG",
    ".GGGGGGRRGGGG",
    ".GGGGGGRRGGGG",
    ".WHWttttttttW",
    "WWtWttKtttKtW",
    "WWttttKtttKtW",
    ".WttPPttttttW"
  ];
  const beard = [
    "WW.WW.WWW",
    "WWWWttWWW",
    ".WWWWWWW.",
    "..CWWWW..",
    "...CCC..."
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
    const t = frame % 64;
    const nod = pulse(t, 9, 17, 21, 32);
    const sway = Math.sin(t * Math.PI / 16);
    const offset = Math.round(nod);
    bend(mantle, 1, 9, j => sway * j / 5);
    paint(robe, 2, 8);
    paint(king, 2 + offset, offset);
    const wave = Math.round(.65 * Math.sin((t - 5) * Math.PI / 16));
    paint(beard, 5 + offset, 8 + offset + wave);
    return canvas;
  };
})();
return king_8bit;
}
]);
