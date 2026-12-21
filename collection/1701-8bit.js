window.pixelBatch("1701-8bit",[
function(){
const dressshirt_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", B: "#505478",
    S: "#788eb7"
  };
  const shirt = [
    "......AAAAA......",
    ".....CWBBBWC.....",
    "...WWAWWBWWAWW...",
    "..WWWAACWCAAWWW..",
    "..WWWWWBWBWWWWW..",
    ".WWWWWWWAWWAAWWW.",
    ".WWCWWWWSWCCCAWW.",
    ".CCCWWWWAWCCCACC.",
    "CCC.WWWWAWWWW.CCC",
    "CCC.WWWWSWWWW.CCC",
    "CCC.WWWWAWWWW.CCC",
    "CCC.WWWWAWWWW.CCC",
    "AAA.WWWWSWWWW.AAA",
    ".CC.WWWWAWWWW.CC.",
    "....WWWWAWWWW....",
    ".....CCCCCCC....."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const puff = pulse(t, 2, 15, 18, 40);
    shirt.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const sway = Math.sin((x - 8) * .62 - t / 6);
        const lift = Math.round(puff * sway * (Math.abs(x - 8) < 5 ? .8 : .62));
        if (j <= 8 || (j === 9 && lift < 0)) dot(x, j, row[x]);
        if (j > 8) dot(x, j - lift, row[x]);
      }
    });
    return canvas;
  };
})();
return dressshirt_8bit;
},
function(){
const hoodie_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#1dc8af", Z: "#117c84", a: "#1b2b61", Q: "#123957",
    G: "#ffbf24", F: "#fff4d0"
  };
  const jersey = [
    "....XXXXXXXXX....",
    "..XXXXXXXXXXXXX..",
    ".XXXXXXXXXXXXXXX.",
    ".XXXXXXXXXXXXXXX.",
    ".XXZXXXXXXXXXZXX.",
    "XXXZXXXXXXXXXZXXX",
    "XXXZXXZZZZZXXZXXX",
    "XXXZXZXXXXXZXZXXX",
    "XXX.ZXXXXXXXZ.XXX",
    "XXX.ZXXXXXXXZ.XXX",
    "ZZZ.XZZZZZZZX.ZZZ",
    "....XXXXXXXXX....",
    "....ZZZZZZZZZ...."
  ];
  const hood = [
    "...XXXXX...",
    ".XXXXXXXXX.",
    ".XXXaaaXXX.",
    "XXaaaaaaaXX",
    "XXZaaaaaZXX",
    ".XXXQQQXXX.",
    "...ZZXZZ..."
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
    const breathe = pulse(t, 2, 17, 23, 41);
    const up = Math.round(.7 * breathe);
    paint(jersey, 0, 4);
    stretch(hood, 5, 7, 1, 1 + .1 * breathe, 8, 8);
    for (const side of [-1, 1]) {
      const sway = Math.sin((t - side * 3) * Math.PI / 18);
      const x = 8 + side * 2;
      dot(x, 6, "G");
      line(x, 7, x + Math.round(.75 * sway), 9 - up, "F");
    }
    return canvas;
  };
})();
return hoodie_8bit;
},
function(){
const dress_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    p: "#ff80a2", F: "#fff4d0", r: "#d03c6a", Y: "#fff18b"
  };
  const dress = [
    "....ppF...Fpp....",
    "..ppppFFFFFpppp..",
    ".pppprppppprpppp.",
    ".pppprppppprpppp.",
    "..FFFrppppprFFF..",
    ".....ppppppp.....",
    ".....YYYrYYY.....",
    ".....rpppppr.....",
    "....ppppppppp....",
    "....ppppppppr....",
    "...ppppppppppp...",
    "...pprppppprpp...",
    "..ppprppppprppp..",
    ".pprrppppppprrpp.",
    ".ppprppppppprppp.",
    ".FFFrrrrrrrrrFFF.",
    "....FFFFFFFFF...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 58;
    const lift = pulse(t, 1, 16, 20, 40) - .25 * pulse(t, 37, 43, 45, 54);
    dress.forEach((row, y) => {
      const flare = Math.max(0, y - 7) * lift / 9;
      const width = 17 + 2 * Math.round(flare * .92);
      const left = (17 - width) / 2;
      for (let x = 0; x < width; x++) {
        const i = Math.floor((x + .5) * 17 / width);
        dot(left + x, y - Math.round(flare), row[i]);
      }
    });
    return canvas;
  };
})();
return dress_8bit;
},
function(){
const shorts_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffdf93", T: "#eea651", Y: "#fff393", J: "#ab4e27",
    O: "#cf7834"
  };
  const pants = [
    "...I.......I...",
    ".TTITTTTTTTITT.",
    ".TTTTTTYTTTTTT.",
    ".JJJJJJJJJJJJJ.",
    ".TTJTITJTTTJTT.",
    ".TJTTTTJTTTTJT.",
    "OJTTTTTJTTTTTJO",
    "OTTTTTTJTTTTTTO",
    "OTTTTTTJJTTTTTO",
    "OTTJJTJ.JTJJTTO",
    "OTTTTTJ.JTTTTTO",
    "IIIIIII.IIIIIII",
    "TTTTTTT.TTTTTTT"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const kick = pulse(t, 2, 12, 15, 30);
    pants.forEach((row, j) => {
      const spread = Math.round(kick * Math.max(0, j - 6) / 5);
      for (let i = 0; i < row.length; i++) {
        dot(1 + i + Math.sign(i - 7) * spread, 2 + j, row[i]);
      }
    });
    if (kick > .6) {
      dot(3, 11, "T", 2);
      dot(12, 11, "T", 2);
      dot(3, 10, "O", 2);
      dot(12, 10, "O", 2);
    }
    return canvas;
  };
})();
return shorts_8bit;
},
function(){
const apron_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fa3a48", F: "#fff4d0", E: "#bb1531"
  };
  const cloth = [
    ".....RRR.....",
    "....RR.RR....",
    "...R.....R...",
    "...R.....R...",
    "...R.....R...",
    "...FFFFFFF...",
    "...RRRRRRR...",
    "...RRRRRRR...",
    "..RRRRRRRRR..",
    "..FFFFFFFFF..",
    ".RRRRRRRRRRR.",
    ".RRRFFFFFRRR.",
    ".RRERRRRRERR.",
    "RRRERRRRRERRR",
    "RRRREEEEERRRR",
    "RRRRRRRRRRRRR",
    ".RRRRRRRRRRR."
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
    const wave = t * Math.PI / 24;
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 5; i++) {
        const y = Math.round(.33 * i * Math.sin(wave - i * .32 + side) + .48 * Math.sin(wave));
        dot(8 + side * (3 + i), 8 + y, "R", 1, 2);
      }
    }
    paint(cloth, 2, 0);
    return canvas;
  };
})();
return apron_8bit;
},
function(){
const thongsandal_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#31e0dc", z: "#9effe4", d: "#4dcfff", G: "#ffbf24",
    Y: "#fff18b", c: "#149be9", Z: "#1582b2"
  };
  const sole = [
    "........XXX...",
    "......XzzzzXX.",
    ".....XXdddddXX",
    "....XXdddddddX",
    "...XXdddGddddX",
    "..XXddGGYGddXX",
    "..XdGGGccGGdXX",
    ".XGGGcccccGGXZ",
    ".XGcccccccGGZ.",
    "XXcccccccGGZ..",
    "XcccccccGGZ...",
    "XccccccGGZ....",
    "XcccccXXZ.....",
    "ZXXXXXZZ......",
    ".ZZZZZ........"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 46;
    const lift = pulse(t, 2, 12, 15, 30);
    sole.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const rise = Math.round(Math.max(0, 9 - i) ** 2 * .024 * lift);
        dot(i + 1, j - rise, row[i]);
      }
    });
    return canvas;
  };
})();
return thongsandal_8bit;
},
function(){
const slipper_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff2c8", O: "#d9711a", I: "#ffcf78", s: "#ff9462",
    j: "#5e2223"
  };
  const sole = [
    ".......FFFFF.....",
    "...FFFFFFFFFFFF..",
    ".FFFFFFFFFFFFFFF.",
    "FFFFFFFFFFFFFFFFO",
    "OIIIIIIIIIIIIIIOO",
    ".OOOOOOOOOOOOOOO.",
    "....OOOOOOOO....."
  ];
  const upper = [
    "....ssss.....",
    "..ssssssss...",
    ".FFFFFsssss..",
    "FFjjIFFsssss.",
    ".jjjjIFOsssss",
    "..jjjIFOOsOOO",
    "...jjIFOOOOO.",
    "....IIFOOOOO.",
    ".....IIIOOO.."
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
    const t = frame % 44;
    paint(sole, 0, 7);
    const press = pulse(t, 5, 15, 17, 28) - .18 * pulse(t, 26, 30, 32, 39);
    const h = 9 - Math.round(press * (press < 0 ? 3 : 1.7));
    stretch(upper, 0, 0, 1, h / 9, 4, 12 - h);
    return canvas;
  };
})();
return slipper_8bit;
},
function(){
const strawhat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf46", Y: "#ffe37b", T: "#df9337", O: "#cd702f",
    j: "#541f25"
  };
  const brim = [
    "....GGGGGGGGG....",
    "..GGYYYYYYYYYGG..",
    ".GYYYYYYYYYYYYYG.",
    "GYYYYYYGYYYYYYYYG",
    ".GTGYYGYYYYGYGTG.",
    "..OGGGGGGGGGGGO..",
    ".....OOOOOOO....."
  ];
  const crown = [
    "..GGGGGGG..",
    ".GYYGYYGYY.",
    "GYYYYYYYYYG",
    "GYGYGYGYGYG",
    "GOOGGGGGOOG",
    "jjjjjjjjjjj",
    ".jjjjjjjjj."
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
    const t = frame % 56;
    const flick = pulse(t, 3, 17, 20, 36) - .34 * pulse(t, 32, 39, 41, 51);
    brim.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const tip = Math.max(0, x - 10) / 6;
        dot(x, 8 + j - Math.round(2.1 * tip * tip * flick), row[x]);
      }
    });
    paint(crown, 3, 2);
    return canvas;
  };
})();
return strawhat_8bit;
},
function(){
const scarf_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fa3a48", E: "#bb1531", F: "#fff4d0", M: "#781935",
    P: "#ff827e"
  };
  const tail = [
    "RRRRE",
    "RRRRE",
    "RRRRE",
    "RRRRE",
    "RRRRE",
    "RRRRE",
    "RRRRE",
    "FFFFF",
    "EEEEE",
    "R.R.R",
    "..R.."
  ];
  const wrap = [
    "...RRRRRRRRR..",
    ".RRREEMMMERRR.",
    "RRM........MRR",
    "RRRR....EERRRE",
    "RRRRRRREEERRRE",
    ".ERRRRRRRRREE.",
    "...EEEEEEEEE.."
  ];
  const fold = [
    "......RR",
    "....RRP.",
    "..PRRR..",
    "RRRRE...",
    "EEE....."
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
    const t = frame % 56;
    const wave = t * Math.PI / 28;
    bend(tail, 10, 4, j => .195 * (j - 2) * Math.sin(wave - (j - 2) / 4.5));
    bend(tail, 3, 6, j => -.18 * (j - 2) * Math.sin(wave - (j - 2) / 5 + 2));
    paint(wrap, 1, 0);
    paint(fold, 7, 1);
    return canvas;
  };
})();
return scarf_8bit;
},
function(){
const sunglasses_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#302d4f", B: "#485184", a: "#141938", b: "#223271",
    h: "#6851c0", g: "#43368b", W: "#ffffff"
  };
  const rim = [
    "..DDDDD...DDDDD..",
    "DDDDDDDDDDDDDDDDD",
    ".DDDDDDDDDDDDDDD.",
    ".DDDDDDD.DDDDDDD.",
    ".DDDDDDD.DDDDDDD.",
    ".DDDDDDD.DDDDDDD.",
    "..DDDDD...DDDDD..",
    "...DDD.....DDD..."
  ];
  const lens = [
    ".BBaa",
    "aaaaa",
    "bbbbb",
    "bhhhb",
    ".hhg."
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
    const t = frame % 58;
    paint(rim, 0, 4);
    for (const x of [2, 10]) {
      lens.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          const d = (x + i - 8) * 3 + Math.round((j - 2) * 1.5) - (t * 2 - 31);
          dot(x + i, j + 5, t < 32 && d >= 0 && d <= 2 ? "W" : row[i]);
        }
      });
    }
    return canvas;
  };
})();
return sunglasses_8bit;
}
]);
