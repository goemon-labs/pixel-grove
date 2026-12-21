window.pixelBatch("191-8bit",[
function(){
const queen_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", O: "#ca7026", Y: "#fff28a", d: "#64ceff",
    b: "#2a56ae", W: "#fffefd", g: "#7241b1", i: "#cbb7ff",
    h: "#9c6cfa", f: "#49266a", K: "#251728", t: "#ffdab3",
    P: "#ff8980", C: "#daeaff"
  };
  const skirt = [
    "....gggg.....",
    "...ghhiigg...",
    "..ghhiCCigg..",
    ".ghhhiCCiggg.",
    ".ghhgGCCGggg.",
    "fGGGGGCCGGGGf",
    "...CCCCCC...."
  ];
  const bodice = [
    ".hhgttghh.",
    "hihhddhhih",
    "..ggbbgg..",
    "..ggGGgg.."
  ];
  const head = [
    ".....G.....",
    "..G.GbG.G..",
    "..GGdddGG..",
    ".OYGObOGGG.",
    "GGGGGGtttGG",
    "GYGGttttttG",
    "GGGtttttttY",
    ".GGttPttttG",
    ".OOOGtttGO."
  ];
  const arm = [
    ".ih",
    "hh.",
    "WW.",
    "WW."
  ];
  const spark = [
    ".W.",
    "WWW",
    ".W."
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
    const bow = Math.min(1, Math.max(0, Math.min(t - 7, 51 - t) / 14));
    const reach = Math.min(1, Math.max(0, Math.min(t - 4, 54 - t) / 12));
    skirt.forEach((row, j) => {
      const swell = Math.round(reach * j * 0.22);
      const width = row.length + 2 * swell;
      for (let x = 0; x < width; x++) {
        dot(1 + x - swell, j + 9, row[Math.floor(x * row.length / width)]);
      }
    });
    paint(bodice, 3, 8 + Math.round(bow));
    for (const side of [-1, 1]) {
      arm.forEach((row, j) => {
        const move = Math.round(reach * j * 0.55);
        for (let i = 0; i < row.length; i++) {
          const x = side < 0 ? 2 + i - move : 13 - i + move;
          dot(x, 8 + j, row[i]);
        }
      });
    }
    const x = 2 + Math.round(bow);
    const y = Math.round(bow);
    head.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + Math.round((i - 5) * bow * 0.11), row[i]);
    });
    for (const eye of [5, 9]) {
      const closed = bow > 0.4;
      dot(x + eye - (closed ? 1 : 0), y + 6, "K", closed ? 2 : 1);
    }
    if (t > 50 && t < 58) {
      if (Math.abs(t - 54) < 2) paint(spark, 6, 1);
      else dot(7, 2, "W");
    }
    return canvas;
  };
})();
return queen_8bit;
},
function(){
const armadillo_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    I: "#ffdf9e", K: "#251728", P: "#ff8980", p: "#ff90b5",
    m: "#981859"
  };
  const tail = [
    "HT...",
    ".TTJ.",
    "..JHH"
  ];
  const feet = [
    "TTT.TTT",
    "JII.JII"
  ];
  const back = [
    "....TJJ...",
    "..TTHTHJH.",
    ".TTHTHJJHJ",
    ".TJHJHJOHJ",
    "TJHJHJJOHJ",
    "JJHJHJHJHJ",
    ".HJHJJHHH.",
    "..TIIIII..",
    "....TT...."
  ];
  const snout = [
    ".T......",
    ".TP.....",
    ".TPJJ...",
    ".JJOTO..",
    "JOOTKTT.",
    ".JOITTpp",
    "..IIITm."
  ];
  const curled = [
    "...TTTH...",
    "..THTHJJ..",
    ".TTHJHJHJ.",
    "TJHJHJHOJJ",
    "JHJHOHHHJO",
    "HJHHJTTTHO",
    "HJJHHTTTJH",
    ".JHJJHHJH.",
    "..JJHHHJ..",
    "...HHHH..."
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
    const roll = Math.min(1, Math.max(0, Math.min(t - 11, 48 - t) / 10));
    if (roll >= 0.9) {
      paint(curled, 3, 3);
    } else {
      paint(tail, Math.round(4 * roll), 9 - Math.round(roll));
      paint(feet, 5, 11 - Math.round(roll * 3));
      const tuck = Math.round(roll * 5);
      const nose = () => snout.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const bend = Math.round(0.6 * roll * (i - 3));
          dot(8 + i - tuck, 4 + j + bend, row[i]);
        }
      });
      if (roll > 0.25) nose();
      paint(back, 2, 3);
      if (roll <= 0.25) nose();
    }
    return canvas;
  };
})();
return armadillo_8bit;
},
function(){
const stingraykite_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", Y: "#fff28a", G: "#ffbf2f", H: "#733828",
    P: "#ff8980", J: "#aa5128", E: "#bf1c39", I: "#ffdf9e"
  };
  const kite = [
    "......I......",
    "....GYIRR....",
    "..GYYYIPPRR..",
    "GYYYYYHPPPRRR",
    ".ERRRRHYYYYG.",
    "..ERRRIYYYG..",
    "...ERRIYYG...",
    "....ERIYG....",
    ".....EIG.....",
    "......H......"
  ];
  const tail = [
    "......H",
    "....RHR",
    "....RRR",
    "..JH.R.",
    "GGG....",
    "J.G...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const wind = Math.sin(t * Math.PI / 24);
    const x = Math.round(wind);
    const y = 1 - Math.round(wind);
    tail.forEach((row, j) => {
      const dx = Math.round(x * (1 - j / 6) + Math.sin(t * Math.PI / 12 - j) * j / 5);
      for (let i = 0; i < row.length; i++) dot(2 + i + dx, 8 + j + y, row[i]);
    });
    kite.forEach((row, j) => {
      const drift = Math.round((8 - j) * wind * 0.08);
      for (let i = 0; i < row.length; i++) dot(2 + x + i + drift, y + j, row[i]);
    });
    return canvas;
  };
})();
return stingraykite_8bit;
},
function(){
const matches_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", R: "#f43c49", W: "#fffefd", E: "#bf1c39",
    Y: "#fff28a", I: "#ffdf9e", T: "#ea9647", G: "#ffbf2f",
    o: "#ff6b22", J: "#aa5128"
  };
  const tray = [
    "TTTTTTTTTT",
    "THHHHHHHHT",
    "THHHHHHHHT",
    "THHHHHHHHT",
    "THHHHHHHHT",
    "THHHHHHHHT",
    "TTTTTTTTTT"
  ];
  const cover = [
    ".IIIIIIIIII",
    "RRRRRWRRRRR",
    "RRRWWWWWRRR",
    "RRWWYYYWWRR",
    "RRRWWWWWRRR",
    "RRRRRWRRRRR",
    "ERRRRRRRRRE",
    "HJHJHJHJHJH"
  ];
  const flame = [
    "..o..",
    ".oG..",
    ".oGo.",
    "oGYGo",
    ".GYG."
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
    const age = (t + 27) % 60;
    const offset = Math.round(Math.min(17, Math.max(0, Math.min(age - 1, 57 - age) * 2)) / 3.4);
    const lift = Math.min(1, Math.max(0, Math.min(age - 10, 49 - age) / 9));
    paint(tray, 1 + offset, 8);
    const angle = (1 - lift) * Math.PI / 2;
    for (let i = 0; i <= 7; i++) {
      const x = 8 + offset - Math.round(i * Math.sin(angle));
      const y = 12 - Math.round(i * Math.cos(angle));
      dot(x, y, i >= 6 ? "E" : "I", i >= 6 ? 2 : 1);
    }
    paint(cover, 0, 8);
    if (age >= 21 && age < 43) {
      flame.forEach((row, j) => {
        const wind = Math.round((1 - j / 5) * Math.sin(age * Math.PI / 3));
        for (let i = 0; i < row.length; i++) dot(11 + i + wind, j + (age % 3 ? 1 : 0), row[i]);
      });
      dot(13, 5, "H");
    }
    return canvas;
  };
})();
return matches_8bit;
},
function(){
const macaron_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", F: "#fff2ce", z: "#9cffe7", Z: "#10959a",
    X: "#3bd7bf", Y: "#fff28a", G: "#ffbf2f", T: "#ea9647",
    p: "#ff90b5", u: "#ffcedc", r: "#de4180"
  };
  const mint = [
    "WWWWWWWWWWWW",
    ".XXXXXXXXXX.",
    "..ZZZZZZZZ.."
  ];
  const mintTop = [
    "...zzzXXX...",
    ".XzzXXXXXXX."
  ];
  const lemon = [
    "FFFFFFFFFFFF",
    ".GGGGGGGGGG.",
    "..TTTTTTTT.."
  ];
  const lemonTop = [
    "...YYGGGG...",
    ".GYYGGGGGGG."
  ];
  const berry = [
    "WWWWWWWWWWWW",
    ".pppppppppp.",
    "..rrrrrrrr.."
  ];
  const berryTop = [
    "...uuuupp...",
    ".ppuuuppppp."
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
    const air = Math.max(0, 1 - ((t - 11) / 8) ** 2);
    const press = [1,2,2,1][t - 19] || 0;
    paint(mint, 3, 14);
    paint(mintTop, 3, 12);
    paint(lemon, 1, 9);
    paint(lemonTop, 1, 7 + Math.min(1, press));
    const y = 2 - Math.round(2 * air) + Math.min(1, press);
    paint(berry, 2, y + 2);
    paint(berryTop, 2, y + Math.min(1, press));
    return canvas;
  };
})();
return macaron_8bit;
},
function(){
const cablecar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", R: "#f43c49", M: "#7e1933", E: "#bf1c39",
    S: "#8893b6", X: "#3bd7bf", Z: "#10959a",
    n: "#bcf4ff", W: "#fffefd"
  };
  const hook = [
    "SSSSS",
    ".DDD.",
    "..D..",
    "..DD.",
    "..DD."
  ];
  const cab = [
    "..SSSSSSSS..",
    ".RRRRRRRRRR.",
    "RXnXRXnXRnXR",
    "RXXnRnXXRnXR",
    "RXXXRXXXRXXR",
    "RZZZRZZZRZZR",
    "RRRRRRRRRRRR",
    "ERRRERRERRRE",
    ".ERRERRERRE.",
    "..MMMMMMMM.."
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
    const phase = t * Math.PI / 30;
    const x = -Math.round(2 * Math.cos(phase));
    const y = -Math.round(0.5 * x);
    const sway = Math.sin(phase * 3);
    for (let i = 0; i < 17; i++) dot(i, 4 - Math.floor(i / 4), "D");
    paint(hook, 6 + x, 2 + y);
    cab.forEach((row, j) => {
      const drift = Math.min(2 + x, Math.round(j * sway * 0.085));
      for (let i = 0; i < row.length; i++) dot(2 + x + i - drift, 6 + j + y, row[i]);
    });
    if (t % 30 > 12 && t % 30 < 17) {
      dot(7 + x, 9 + y, "W", 3);
      dot(8 + x, 8 + y, "W", 1, 3);
    }
    return canvas;
  };
})();
return cablecar_8bit;
},
function(){
const bonsai_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", O: "#ca7026", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", a: "#202e63",
    b: "#2a56ae", c: "#258ee8"
  };
  const trunk = [
    "....JJ......",
    ".....JJHH...",
    "......HJJ...",
    ".....HJJ....",
    "JHHHHJOH...H",
    "..HJJJOOHHH.",
    "....HHOJ....",
    ".....HOJ....",
    "...HJJH.....",
    "..HHHHHHH..."
  ];
  const pot = [
    "baaaaaaaaaab",
    ".cccbbbbbbb.",
    "..aaaaaaaa..",
    "..aa....aa.."
  ];
  const crown = [
    "...UUUU...",
    ".ULLUUUUN.",
    "UUNNNNNNNN",
    ".NNNNNNNV.",
    "...VVVV..."
  ];
  const right = [
    "..UUU..",
    ".UULUUN",
    "UUNNNNN",
    ".NNNNNV"
  ];
  const left = [
    "...UUU..",
    ".ULLUUN.",
    "UUUUNNN.",
    "NNNNNNNV",
    ".VVVVV.."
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
    paint(trunk, 2, 3);
    paint(pot, 2, 12);
    function leaves(rows, x, y, delay) {
      const wind = Math.sin((t - delay) * Math.PI / 15) * (0.65 + 0.35 * Math.cos((t - delay) * Math.PI / 30));
      rows.forEach((row, j) => {
        const dx = Math.round(wind * (1 - j * 0.15));
        for (let i = 0; i < row.length; i++) {
          const dy = Math.round((i - 3) * wind * 0.13);
          dot(x + i + dx, y + j + dy, row[i]);
        }
      });
    }
    leaves(crown, 2, 0, 0);
    leaves(right, 8, 5, 5);
    leaves(left, 1, 5, 9);
    return canvas;
  };
})();
return bonsai_8bit;
},
function(){
const treasuregem_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    W: "#fffefd", X: "#3bd7bf", B: "#59587b", z: "#9cffe7"
  };
  const jewel = [
    "..nnnn..",
    ".nWnnzd.",
    "nWWnzzdb",
    "dddnndcb",
    ".bdnndc.",
    "..bdnc..",
    "...bc..."
  ];
  const socket = [
    ".B.",
    "B.B",
    ".B."
  ];
  const small = [
    ".n.",
    "bXc",
    ".c."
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

  function flash(x, y, k) {
    const r = Math.round((4 - Math.abs(3 - k)) / 4);
    dot(x - r, y, "W", 2 * r + 1);
    dot(x, y - r, "W", 1, 2 * r + 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(jewel, 0, 5);
    for (let i = 0; i < 3; i++) {
      const x = 9 + 3 * i;
      const k = t - 15 - 13 * i;
      paint(socket, x - 1, 7);
      if (k >= 0 && t < 56) paint(small, x - 1, 7);
      if (k > -9 && k <= 0) {
        const p = (k + 9) / 9;
        const cx = 4 + Math.round((x - 4) * p);
        const cy = 8 - Math.round(3 * Math.sin(Math.PI * p));
        dot(cx, cy + 1, "d");
        dot(cx, cy, "W");
      }
      if (k > 0 && k < 6) flash(x, 8, k);
    }
    if (t % 13 <= 6) flash(2, 6, t % 13);
    return canvas;
  };
})();
return treasuregem_8bit;
},
function(){
const videoplay_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", P: "#ff8980", E: "#bf1c39", W: "#fffefd",
    M: "#7e1933", D: "#453049", A: "#acbfe0", Y: "#fff28a",
    G: "#ffbf2f"
  };
  const screen = [
    "..RRRRRRRRRRRR..",
    ".RPPRRRRRRRRRRR.",
    "RRRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRR",
    "ERRRRRRRRRRRRRRE",
    "EDDDDDDDDDDDDDDE",
    ".EEEEEEEEEEEEEE.",
    "..MMMMMMMMMMMM.."
  ];
  const play = [
    "W.....",
    "WWW...",
    "WWWWW.",
    "WWWWWW",
    "WWWWW.",
    "WWW...",
    "W....."
  ];
  const pause = [
    "WW..WW",
    "WW..WW",
    "WW..WW",
    "WW..WW",
    "WW..WW",
    "WW..WW"
  ];
  const knob = [
    ".W.",
    "WWW",
    ".A."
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
    paint(screen, 0, 1);
    const playing = t >= 8 && t < 50;
    const press = t === 7 || t === 8 || t === 49 || t === 50;
    paint(playing ? pause : play, playing ? 5 : 6, press ? 4 : 3);
    const length = Math.min(11, Math.max(0, Math.round((t - 8) * 11 / 42)));
    if (t <= 55 && length > 0) {
      dot(2, 11, "Y", length);
      dot(2, 12, "G", length);
    }
    paint(knob, 1 + (t <= 55 ? length : 0), 10);
    return canvas;
  };
})();
return videoplay_8bit;
},
function(){
const shoppingbag_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", O: "#ca7026", I: "#ffdf9e",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", U: "#4db349",
    N: "#237942", r: "#de4180", p: "#ff90b5", u: "#ffcedc",
    W: "#fffefd"
  };
  const back = [
    ".....HHHH.....",
    "....H....H....",
    "...H......H...",
    "...H......H...",
    ".JJJJJJJJJJJJ.",
    "HHHHHHHHHHHHHH"
  ];
  const paper = [
    "......p......",
    ".....pup..pu.",
    ".p..pupprpupr",
    ".upppupuppprr",
    ".rprrpupprrr.",
    "..rrprrrprr.."
  ];
  const bag = [
    ".IIIIIGGGGGOJ.",
    ".IIIGGGGGGGOJ.",
    ".IIGGGGGGGGTJ.",
    "TIGGGGGGGGGTJJ",
    "TIGGGGGGGGGTJJ",
    "TGGGGGGGGGGTJJ",
    "TGGGGGGGGGGTJJ",
    "TGGGGGGGGGGTJJ",
    ".TTTTTTTTTTOJ.",
    ".HHHHHHHHHHHH."
  ];
  const handle = [
    "...TTTT..",
    "..T....O.",
    ".T......O",
    ".O......O",
    ".O......O",
    ".O......O",
    ".H......H"
  ];
  const clasp = [
    ".UUU.",
    "UYYUU",
    "UUUUN",
    ".NNN."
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
    const age = (frame % 48 + 21) % 48;
    const up = Math.min(1, Math.max(0, Math.min(age - 6, 43 - age) / 10));
    const swell = Math.min(1, Math.max(0, Math.min(age - 11, 40 - age) / 9));
    paint(back, 1, 0);
    paint(paper, 1, 1 + Math.round(4 * (1 - up)));
    bag.forEach((row, j) => {
      const puff = Math.round(swell * Math.sin(Math.PI * j / bag.length));
      const width = row.length + 2 * puff;
      for (let i = 0; i < width; i++) dot(1 + i - puff, j + 6, row[Math.floor(i * row.length / width)]);
    });
    paint(handle, 2, 1);
    paint(clasp, 5, 7 - Math.round(swell));
    if (age > 20 && age < 27) {
      const r = Math.round((4 - Math.abs(age - 23)) / 4);
      dot(6 - r, 7, "W", 2 * r + 1);
      dot(6, 7 - r, "W", 1, 2 * r + 1);
    }
    return canvas;
  };
})();
return shoppingbag_8bit;
}
]);
