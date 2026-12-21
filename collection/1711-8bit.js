window.pixelBatch("1711-8bit",[
function(){
const hairclip_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f33743", E: "#bd1734", B: "#505478", A: "#abc4e5",
    W: "#fffefb", C: "#daeefe"
  };
  const clasp = [
    ".............RRR.",
    "..........RRRRRRR",
    ".......RRRR...ERR",
    "....RRRR.....ERR.",
    "..RRR.......ER...",
    ".RR.......ERR....",
    "RR.......ER......",
    "RR......ER.......",
    "RRR...ERR........",
    ".RRRERR..........",
    "..RRRE..........."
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
    const t = frame % 38;
    paint(clasp, 0, 3);
    const snap = pulse(t, 4, 8, 16, 19) - .18 * pulse(t, 18, 20, 21, 24);
    const x = 12 + Math.round(snap);
    const y = 6 + Math.round(3.6 * snap);
    line(4, 11, x, y, "B");
    line(4, 10, x, y - 1, "A");
    line(5, 9, 6, 8 + Math.round(snap), "W");
    dot(3, 10, "C", 2, 2);
    return canvas;
  };
})();
return hairclip_8bit;
},
function(){
const dentalfloss_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#39cbea", z: "#9effe4", Z: "#267cbb", d: "#71d4fc",
    S: "#778fbf", n: "#bcf7fd", Q: "#104a64", W: "#ffffff",
    A: "#abc7ea"
  };
  const lid = [
    "...XXXXXXX...",
    "..XXzzzzzXX..",
    ".XZZZZZZZZZX.",
    "XZdddddddddZX",
    "XZdddddddddZX",
    ".XZZZZZZZZZX.",
    "..XXXXXXXXX.."
  ];
  const spool = [
    ".........SSS...",
    "..nnnnnnnSSnn..",
    ".XnnQQQnnQnnnX.",
    "XXXXXXXXXXXXXXX",
    "ZdddddddddddddZ",
    "ZdnnnnXXXnnnndZ",
    "ZdnnnXdddXnnndZ",
    "ZdnnnXdnZXnnndZ",
    "ZddddXdddXddddZ",
    ".ZddddXXXddddZ.",
    "..ZZZZZZZZZZZ.."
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
    const t = frame % 50;
    paint(lid, 2, 0);
    paint(spool, 1, 6);
    const pull = pulse(t, 1, 17, 22, 38);
    const slack = pulse(t, 22, 29, 31, 43);
    let prev = 7;
    for (let i = 0; i <= 6; i++) {
      const u = i / 6;
      const y = 7 - Math.round(u + (.45 + 3 * pull - 1.35 * slack) * Math.sin(u * Math.PI));
      line(4 + i, prev, 5 + i, y, "W");
      prev = y;
    }
    dot(11, 5, "A", 2);
    return canvas;
  };
})();
return dentalfloss_8bit;
},
function(){
const powdercompact_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    p: "#ff80a2", g: "#7439a2", A: "#acbfdf", C: "#deeeff",
    r: "#d03c6a", y: "#cf785b", t: "#ffc69a", w: "#ffa472",
    G: "#ffbf24", W: "#fffefa"
  };
  const lid = [
    "....ppppp....",
    "..ppppppppp..",
    ".ppgggggggpp.",
    ".pgggggggggp.",
    "ppgggggggggpp",
    "ppgggggggggpp",
    "ppgggggggggpp",
    ".ppgggggggpp.",
    "..ppgggggpp..",
    "...ppppppp..."
  ];
  const mirror = [
    "..ACCCC..",
    ".ACCCCCC.",
    "ACCCCCCCA",
    "ACCCCCCCA",
    ".CCCCCCC.",
    "..CCCCC.."
  ];
  const base = [
    "....ppprrrppp....",
    "..ppyyyyyyyyypp..",
    ".ppytttttttttypp.",
    "ppytttttttttttypp",
    "ppytttttttttttypp",
    ".pppwwtttttwwppp.",
    ".rpppppppppppppr.",
    "...rrpppGppprr...",
    ".....rrrrrrr....."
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
    const swing = pulse(t, 2, 18, 22, 42);
    const height = 1 - swing * .17;
    stretch(lid, 6, 10, 1, height, 8, 10);
    const stripe = t * .5 - 9.6;
    mirror.forEach((row, j) => {
      const y = Math.round(10 + (j - 8) * height);
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const shine = t < 31 && Math.abs(i - 4 + (y - 8) * .65 - stripe) <= .78;
        dot(4 + i, y, shine ? "W" : row[i]);
      }
    });
    paint(base, 0, 8);
    return canvas;
  };
})();
return powdercompact_8bit;
},
function(){
const makeupbrush_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf24", Y: "#fff18b", B: "#575677", O: "#e67926",
    D: "#502743", p: "#ffa698", u: "#ffe1cf", s: "#f28370",
    J: "#b95950"
  };
  const grip = [
    "......GGGG..",
    ".....YGGGGG.",
    "....BGGGGGGO",
    "...BBDGGGOO.",
    "..BBDDDOOO..",
    ".BBDDDDD....",
    "BBDDDDD.....",
    "DDDDDD......",
    ".DDDD.......",
    "..DD........"
  ];
  const brush = [
    "...pppp...",
    "..ppuuupp.",
    ".ppupppppp",
    ".psspppppp",
    "ssJJssssss",
    "sJJJssssss",
    ".JJJJssss.",
    "..JJJJJJ..",
    "....JJJ..."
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
    const t = frame % 46;
    paint(grip, 0, 7);
    const press = pulse(t, 1, 14, 18, 32) - .22 * pulse(t, 30, 35, 37, 43);
    for (let j = 0; j < 12; j++) {
      for (let i = -2; i < 10; i++) {
        const dx = Math.round(press * Math.max(0, 7 - j) * .24);
        const dy = Math.round(press * Math.max(0, i - 2) * .24);
        const ink = brush[j - dy]?.[i + dx];
        if (ink) dot(7 + i, j, ink);
      }
    }
    return canvas;
  };
})();
return makeupbrush_8bit;
},
function(){
const washbowl_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#bbfff5", Z: "#117d92", X: "#38bec1", z: "#79ede0",
    W: "#ffffff"
  };
  const bowl = [
    ".....nnnnnnn.....",
    "..nnnZZZZZZZnnn..",
    ".nZZXXXXXXXXXZZn.",
    "nZXXXzzzzzzzXXXZn",
    "nXXzzzzzzzzzzzXXn",
    "XnnzzzznnnzzzznnX",
    ".XZnnnnnnnnnnnZX.",
    ".XzZZZZZZZZZZZXZ.",
    "..XzzzzzzzzzzXX..",
    "..XXzzzzzzzzXXX..",
    "...XXXXXXXXXXX...",
    ".....ZZZZZZZ....."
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
    const t = frame % 54;
    paint(bowl, 0, 2);
    const phase = Math.PI * t / 27;
    for (let i = 0; i < 8; i++) {
      const u = phase + (i - 4) / 12;
      const x = 8 + Math.round(5.3 * Math.cos(u));
      const y = 6 + Math.round(1.5 * Math.sin(u));
      dot(x, y, i > 1 && i < 6 ? "W" : "n");
    }
    if (t >= 14 && t <= 22) {
      if (t > 15 && t < 21) spark(5, 9);
      else dot(5, 9, "W");
    }
    return canvas;
  };
})();
return washbowl_8bit;
},
function(){
const garbagebag_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#25223a", S: "#525e83", B: "#373a59", A: "#8897b7"
  };
  const sack = [
    "......DDD......",
    ".....SSDBB.....",
    "....SASDBSB....",
    "...SASDDBSSB...",
    "..SASBDBBBSBD..",
    ".SSSBBDBBBBSBD.",
    ".SBBBBBBBSBBBD.",
    "DSBSBBBBBBBBBBD",
    "DBBBBBBBBBDBBBD",
    "DDBBBBBBBBDDBDD",
    ".DDDDDBBBDDDDD.",
    "..DDDDDDDDDDD.."
  ];
  const knot = [
    "......BB",
    "SSS.BBBB",
    ".BSSBBB.",
    "..BBBB..",
    "...DD..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const sag = pulse(t, 1, 12, 14, 24) - .38 * pulse(t, 23, 28, 32, 43);
    const bounce = pulse(t, 6, 16, 18, 29) - .45 * pulse(t, 25, 32, 34, 46);
    const h = 12 - Math.round(sag > 0 ? sag : sag * 1.6);
    const w = 15 + 2 * Math.round(.65 * sag);
    stretch(sack, 0, 0, w / 15, h / 12, (17 - w) / 2, 17 - h);
    bend(knot, 4, 13 - h, j => (4 - j) * .39 * bounce);
    return canvas;
  };
})();
return garbagebag_8bit;
},
function(){
const hotwaterbottle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", C: "#deeeff", B: "#575677", R: "#fa3a48",
    P: "#ff827e", E: "#bb1531"
  };
  const bottle = [
    "....WCW....",
    "....BBB....",
    "..RRRRRRR..",
    "...RRRRR...",
    "...RRRRR...",
    ".PPPPPRRRR.",
    "PRRRRRRRRRR",
    "RRRERERERRR",
    "RPRERERERRR",
    "RPRERERERRR",
    "RPRERERERRR",
    "RRRERERERRR",
    "RRRERERERRR",
    "RRRRRRRRRRR",
    "RRRRRRRRRRR",
    ".RRRRRRRRR.",
    "..EEEEEEE.."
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
    const t = frame % 60;
    const swell = pulse(t, 0, 17, 21, 46);
    bottle.forEach((row, j) => {
      const weight = Math.min(1, Math.max(0, (j - 6) / 6));
      const sway = Math.sin(t * Math.PI / 21) * weight * pulse(t, 16, 24, 43, 58);
      const spread = Math.round(.8 * weight * swell);
      for (let i = -spread; i <= 10 + spread; i++) {
        const k = i < 1 ? i + spread : i > 9 ? i - spread : i;
        dot(3 + i + Math.round(sway), j, row[k]);
      }
    });
    return canvas;
  };
})();
return hotwaterbottle_8bit;
},
function(){
const pocketwatch_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffc523", O: "#d97a12", W: "#fffefb", a: "#1b2b61",
    R: "#f33743"
  };
  const crown = [
    ".GGG.",
    "G...G",
    "G...G",
    ".OOO.",
    "..G.."
  ];
  const dial = [
    "....GGGGG....",
    "..GGGGGGGGG..",
    ".GGWWWaWWWGG.",
    ".GWWWWWWWWWG.",
    "GGWWWWWWWaWGG",
    "GWWaaWWWaaWWG",
    "GWaWWaaaWWaWG",
    "GWWWWWWWWWWWG",
    "GGWWWWWWWWWGG",
    ".GWWWWWWWWWG.",
    ".GGWWWaWWWGG.",
    "..OGGGGGGGO..",
    "....OOOOO...."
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;
    paint(crown, 6, 0);
    paint(dial, 2, 4);
    const angle = Math.floor(t / 2) * Math.PI / 21 - Math.PI / 2;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    line(8 - Math.round(dx), 10 - Math.round(dy), 8 + Math.round(dx * 4), 10 + Math.round(dy * 4), "R");
    dot(8, 10, "G");
    if (t > 16 && t < 27) {
      if (t >= 19 && t <= 24) spark(4, 6);
      else dot(4, 6, "W");
    }
    return canvas;
  };
})();
return pocketwatch_8bit;
},
function(){
const sleepingbag_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff", a: "#15295e",
    b: "#1552af", S: "#778fbf", G: "#ffbf24", A: "#abc7ea",
    D: "#302d4f"
  };
  const bag = [
    "....ccc....",
    "..cddnddc..",
    ".cdaaaaabc.",
    ".caSSSSSab.",
    "caSSSSSSSab",
    "caSSSSSSSab",
    ".cdnnndddbb",
    "cdddddddcGb",
    "bbbbbbbbbAb",
    "cdddddddcDb",
    "bbbbbbbbbAb",
    "cdddddddcDb",
    "bbbbbbbbbAb",
    "cdddddddcDb",
    ".bbbbbbbAb.",
    ".cddddddcb.",
    "..bbbbbbb.."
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
    const t = frame % 62;
    bag.forEach((row, j) => {
      const lag = Math.max(0, j - 6) * 1.08;
      const lift = pulse(t - lag, 0, 10, 19, 36);
      const fill = Math.max(0, Math.min(1, (j - 5) * .55));
      const extra = Math.round(.75 * lift * fill);
      const width = row.length + 2 * extra;
      for (let i = 0; i < width; i++) {
        const k = Math.round(i * (row.length - 1) / (width - 1));
        dot(3 + i - extra, j, row[k]);
      }
    });
    return canvas;
  };
})();
return sleepingbag_8bit;
},
function(){
const watercanister_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefb", C: "#daeefe", A: "#abc4e5", S: "#788eb7",
    R: "#f33743", P: "#ff7f7d", E: "#bd1734"
  };
  const can = [
    ".......WWWWWW..",
    "......WCCCCCCW.",
    ".....CC.....CC.",
    ".....CC.....CC.",
    "..WWWWWWWWWWWW.",
    ".WWWWWWWWWWWWWA",
    "WWCCCCCCCCCCCWA",
    "WWAACCCCCCCAACA",
    "WWCCACCCCCACCCA",
    "WWCCCACCCACCCCA",
    "WWCCCCACACCCCCA",
    "WWCCCCCACCCCCCA",
    "WWCCCCACACCCCCA",
    "WWCCCACCCACCCCA",
    "WWCCACCCCCACCCA",
    ".WCCCCCCCCCCCA.",
    "..AAAAAAAAAAA.."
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
    const t = frame % 48;
    const twist = pulse(t, 2, 14, 18, 32);
    const up = Math.round(.8 * twist);
    paint(can, 1, 0);
    dot(2, 3 - up, "S", 4, 1 + up);
    dot(1, 1 - up, "R", 6, 2);
    const shift = Math.round(3 * twist) % 2;
    for (let i = 0; i < 3; i++) {
      dot(1 + 2 * i + shift, 1 - up, "P");
      dot(1 + 2 * i + shift, 2 - up, "E");
    }
    return canvas;
  };
})();
return watercanister_8bit;
}
]);
