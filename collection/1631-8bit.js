window.pixelBatch("1631-8bit",[
function(){
const policebox_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#15295e", b: "#1552af", C: "#daefff", W: "#ffffff",
    B: "#485184", n: "#a6f2ff", d: "#4dcfff", I: "#ffe1a0",
    T: "#f6a454", O: "#e67926", c: "#148cef", Q: "#104a64",
    S: "#778fbf", A: "#abc7ea", G: "#ffbf24", Y: "#fff18b",
    R: "#f33743", P: "#ff7f7d", M: "#7a1536", s: "#ff9462"
  };
  const station = [
    "...aaaaaaaaaaa...",
    "..bbbbbbbbbbbbb..",
    ".bbbbbbbbbbbbbbb.",
    "aaaaaaaaaaaaaaaaa",
    ".CWWWWWWWWWWWWWC.",
    ".CWWWWWWWBBBBBBC.",
    ".CWnndbdWBIITTOC.",
    ".CWddcbcWBIOOOOC.",
    ".CWcccbcWBOOOOOC.",
    ".CBBBBBBWBQQQQQC.",
    ".CWWWWWWWBQQQQQC.",
    ".CCCCCCCCBBBBBBC.",
    ".SSSSSSSSAAAAAAS."
  ];
  const badge = [
    "..G..",
    "GGYGG",
    ".YWY.",
    ".G.G."
  ];
  const door = [
    "ndB",
    "ddB",
    "ccB",
    "QQB",
    "ccB",
    "BBB"
  ];
  const lamp = [
    ".R.",
    "PRR",
    ".M."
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
    const slide = Math.round(3 * pulse(t, 10, 20, 33, 45));
    paint(station, 0, 2);
    paint(door, 9 + slide, 8);
    paint(door, 12, 8);
    paint(badge, 6, 1);
    paint(lamp, 2, 4);
    if (t % 30 >= 14 && t % 30 < 25) {
      dot(2, 5, "s", 3);
      dot(3, 5, "Y");
      dot(3, 6, "R");
    }
    return canvas;
  };
})();
return policebox_8bit;
},
function(){
const firestation_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f33743", M: "#7a1536", W: "#fffefb", d: "#55cdff",
    C: "#daeefe", Q: "#104967", P: "#ff7f7d", D: "#35314e",
    E: "#bd1734", I: "#ffe1ab", S: "#788eb7", B: "#505478",
    G: "#ffc523", Y: "#ffed76"
  };
  const building = [
    ".RRRR............",
    "RRRRRR...........",
    ".MMMM............",
    ".WddC............",
    ".WQQC............",
    ".WWWC.RRRRRRRRRR.",
    ".WddCRRRRRRRRRRRR",
    ".WQQCMPPMMMPPMMM.",
    ".WWWCCCCCCCCCCCC.",
    ".WWWCDDDDWDDDDWC.",
    ".WRRCDDDDWDDDDWC.",
    ".WRECDDDDWDDDDWC.",
    ".WIRCDDDDWDDDDWC.",
    ".WRRCDDDDWDDDDWC.",
    ".SSSSBBBBSBBBBSS."
  ];
  const shutter = [
    "PRRR",
    "EEEE",
    "RRRR",
    "EEEE",
    "RddR",
    "MMMM"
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
    const t = frame % 62;
    paint(building, 0, 1);
    const rise = Math.round(5 * pulse(t, 9, 24, 34, 51));
    paint(shutter, 5, 10);
    paint(shutter.slice(rise), 10, 10);
    if (t > 2 && t < 51) {
      const x = t % 12 < 6 ? 6 : 11;
      dot(x, 8, "G", 2);
      dot(x, 9, "Y", 2);
    }
    return canvas;
  };
})();
return firestation_8bit;
},
function(){
const dam_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", A: "#abc4e5", S: "#788eb7", B: "#505478",
    b: "#1a54b2", W: "#fffefb", n: "#bdffff", d: "#55cdff",
    c: "#198be8"
  };
  const dam = [
    ".CCCCCCCCCCCCCCC.",
    "ASSSSASSSSSASSSSA",
    "BBBBBBBBBBBBBBBBB",
    ".AAAAAAAAAAAAAAA.",
    ".SbbbSSbbbSSbbbS.",
    ".SbbbSSbbbSSbbbS.",
    "..BBBBBBBBBBBBB..",
    "..BBBBBBBBBBBBB..",
    "..BBBBBBBBBBBBB..",
    "..BBBBBBBBBBBBB..",
    "..BBBBBBBBBBBBB..",
    "..BBBBBBBBBBBBB.."
  ];
  const foam = [
    ".WW.",
    "nddn",
    "dccc"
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
    paint(dam, 0, 1);
    const phase = t * Math.PI / 30;
    for (const x of [3, 8, 13]) {
      const surge = Math.sin(phase - (x === 8 ? 0 : 2.64));
      const depth = 8 + Math.round(.72 * surge);
      for (let j = 0; j < depth; j++) {
        const y = 6 + j;
        dot(x - 1, y, "d", 2);
        dot(x + 1, y, "c");
        if ((j * 3 - t * 2 + 120) % 12 < 7) dot(x - 1, y, "n");
        if ((j * 3 + 185 - t * 3) % 15 < 4) dot(x, y, "W");
      }
    }
    for (const x of [0, 5, 10, 15]) {
      dot(x + (x === 0 ? 1 : 0), 5, "S", x === 0 || x === 15 ? 1 : 2, 9);
      dot(x, 8, "C", 1, 6);
      if (x === 15) dot(x + 1, 8, "S", 1, 6);
    }
    for (const x of [3, 8, 13]) {
      const y = 13 + Math.round(.67 * Math.sin(phase - (x === 8 ? 0 : 2.7)));
      paint(foam, x - 2, y);
      dot(x + 2, y, "d", 1, 3);
      dot(x - 2, y, "d");
      for (const side of [-1, 1]) {
        const bob = Math.round(.67 * Math.sin(t * Math.PI / 6 + side));
        dot(x + 2 * side, y + bob, "n", 1, 2 - bob);
      }
    }
    return canvas;
  };
})();
return dam_8bit;
},
function(){
const museum_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffd588", F: "#fff1c0", H: "#7e3823", G: "#ffbf55",
    Y: "#fff393", w: "#dfa363", O: "#cd702f", n: "#bdffff",
    d: "#55cdff", b: "#1a54b2", c: "#198be8", W: "#fffefa"
  };
  const hall = [
    ".IIIIIIIIIIIIIII.",
    ".FFFHFFFHFFFHFFF.",
    "..FIHFGYYYGFIHF..",
    "..FIHFYFFFYFIHF..",
    "..FIHFYFFFYFIHF..",
    "..FIHFGYYYGFIHF..",
    ".FFFHFFHHHFFHFFF.",
    ".IIIIIIIIIIIIIII.",
    "FFFFFFFFFFFFFFFFF",
    "wwwwwwwwwwwwwwwww"
  ];
  const pediment = [
    "........G........",
    "......GHHHG......",
    "....GGHFFFHGG....",
    "..GGGOHFHHHOGGG..",
    ".GGOOOHFHFHOOOGG.",
    "GGGGGOHFFFHOGGGGG",
    "HHHHHHHHHHHHHHHHH"
  ];
  const left = [
    "ndb",
    "ddb",
    "cGb",
    "ccb",
    "bbb"
  ];
  const right = [
    "dd",
    "dc",
    "Gc",
    "cc",
    "bb"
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const spread = pulse(t, 5, 20, 30, 46);
    paint(hall, 0, 7);
    stretch(left, 0, 0, 1 - .83 * spread, 1, 6, 9);
    stretch(right, 2, 0, 1 - .5 * spread, 1, 11, 9);
    paint(pediment, 0, 0);
    if (t > 12 && t < 25) {
      if (pulse(t, 12, 17, 19, 25) > .5) spark(6, 3);
      else dot(6, 3, "W");
    }
    return canvas;
  };
})();
return museum_8bit;
},
function(){
const radiotower_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    M: "#7a1536", W: "#fffefb", R: "#f33743", n: "#bdffff",
    d: "#55cdff", Q: "#104967", B: "#505478", Y: "#ffed76",
    P: "#ff7f7d"
  };
  const tower = [
    ".......M.......",
    ".......W.......",
    ".......R.......",
    "......RRR......",
    ".....RndnR.....",
    "......WWW......",
    "......R.R......",
    "....RRRRRRR....",
    "....RndQdnR....",
    ".....R.R.R.....",
    ".....WWWWW.....",
    "....RRR.RRR....",
    "...RR..R..RR...",
    "..WW..R.R..WW..",
    ".RRRRRRRRRRRRR.",
    "RR...........RR",
    "BBB.........BBB"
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
    paint(tower, 1, 0);
    for (const [y, x, time] of [[11, 3, 1], [7, 3, 8], [4, 2, 15], [0, 0, 21]]) {
      const glow = pulse(t, time, time + 4, time + 7, time + 14);
      for (const cx of x ? [8 - x, 8 + x] : [8]) {
        dot(cx, y, glow > .7 ? "Y" : glow > .1 ? "P" : "M");
        if (x === 0 && glow > .55) {
          dot(7, y, "R");
          dot(9, y, "R");
        }
      }
    }
    return canvas;
  };
})();
return radiotower_8bit;
},
function(){
const towtruck_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffc523", O: "#d97a12", a: "#1b2b61", Q: "#104967",
    S: "#788eb7", n: "#bdffff", d: "#55cdff", c: "#198be8",
    B: "#505478", T: "#f79f2a", W: "#fffefb", Y: "#ffed76",
    E: "#bd1734", D: "#35314e", A: "#abc4e5"
  };
  const truck = [
    "..........GG.....",
    "........GGGGGG...",
    ".......OGaaQaaG..",
    ".......SGndQdcG..",
    ".......SGddQccGG.",
    ".......SGGGGGGGGG",
    "..OOOOBSGTTGGGGWY",
    "EODDDDDDGOOOOOOOG",
    "SSBBBBBBSSSSSSSAA",
    "DDDDDDDDDDDDDDDDD"
  ];
  const tire = [
    ".DD.",
    "DAAD",
    "DABD",
    ".DD."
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
    const lift = pulse(t, 6, 21, 26, 44);
    const a = .14 + .36 * lift;
    const x = Math.round(7 - 5.5 * Math.cos(a) + 2.6 * Math.sin(a));
    const y = Math.round(7 - 5.5 * Math.sin(a) - 2.6 * Math.cos(a));
    const swing = Math.round(.76 * Math.sin(t * Math.PI / 14 + 1));
    line(x, y, 7, 8, "O", 2);
    line(x, y, 7, 8, "T");
    const hook = Math.max(2, x - swing);
    line(x, y, hook, y + 3, "A");
    dot(hook - 2, y + 3, "A");
    dot(hook - 1, y + 4, "A");
    paint(truck, 0, 3);
    paint(tire, 2, 11);
    paint(tire, 11, 11);
    if (t % 14 < 7) dot(10 + Math.floor(t % 4 / 2), 3, "Y");
    return canvas;
  };
})();
return towtruck_8bit;
},
function(){
const tugboat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffc523", D: "#35314e", S: "#788eb7", R: "#f33743",
    W: "#fffefb", n: "#bdffff", d: "#55cdff", B: "#505478",
    C: "#daeefe", a: "#162459", b: "#0b499a", E: "#bd1734",
    K: "#201729"
  };
  const boat = [
    ".........GG......",
    "..DDD....DD......",
    "..SSSRRRRRRRRR...",
    "..DDDWndWndWnd...",
    "..WWWWddWddWdd...",
    "..RRRWWWWWWWWW...",
    ".BRRRCCCCCCCCC.aa",
    "aaaaaaaaaaaWWWWWW",
    "bbbbbbbbbbbbbbba.",
    ".bbbbbbbbbbbbba..",
    ".aaaaaaaaaaaaaE..",
    "..RRRRRRRRRRRE...",
    "....EEEEEEEE....."
  ];
  const tire = [
    ".B.",
    ".K.",
    "K.K",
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
    const t = frame % 56;
    const wave = t * Math.PI / 28;
    const rock = -.078 * Math.sin(wave);
    const bob = Math.round(.65 * Math.sin(wave - .7));
    turn(boat, 8, 6, rock, 8, 8 + bob);
    for (const x of [-5, -1, 3]) {
      const swing = Math.round(.68 * Math.sin(wave - x * .075 - .7));
      const cx = 8 + x + swing, cy = 10 + Math.round(x * rock) + bob;
      paint(tire, cx - 1, cy - 2);
      dot(cx, cy, "b");
    }
    return canvas;
  };
})();
return tugboat_8bit;
},
function(){
const racecar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff7f7d", R: "#f33743", M: "#7a1536", a: "#1b2b61",
    E: "#bd1734", d: "#55cdff", n: "#bdffff", D: "#35314e",
    W: "#fffefb", G: "#ffc523", B: "#505478"
  };
  const roadster = [
    "PRRR.............",
    "MMMM.RRRaa.......",
    ".E..RRRadnd......",
    ".E.RRRRRDDRRR....",
    ".RRRRWWWRRRRRRR..",
    ".DRRWMMMMRRRRRRPG",
    ".DDMMMMMMMMMDDRRR"
  ];
  const rear = [
    ".DDD.",
    "DBBBD",
    "DBRBD",
    "DBBBD",
    ".DDD."
  ];
  const front = [
    ".DD.",
    "DBBD",
    "DBRD",
    ".DD."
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
    const t = frame % 36;
    const dive = pulse(t, 4, 11, 13, 21);
    turn(roadster, 4, 6, .052 * dive, 4, 10);
    paint(rear, 2, 8);
    paint(front, 11, 9);
    for (let i = 0; i < 4; i++) {
      const a = t * Math.PI / 6 + i * Math.PI / 2;
      dot(4 + Math.round(1.25 * Math.cos(a)), 10 + Math.round(1.25 * Math.sin(a)), "W");
      if (i % 2 === 0) dot(Math.round(12.5 + .94 * Math.cos(a + .3)), Math.round(10.5 + .94 * Math.sin(a + .3)), "W");
    }
    return canvas;
  };
})();
return racecar_8bit;
},
function(){
const motorhome_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#788eb7", W: "#fffefb", C: "#daeefe", Q: "#104967",
    n: "#bdffff", D: "#35314e", A: "#abc4e5", c: "#198be8",
    d: "#55cdff", a: "#1b2b61", X: "#2dd1c5", E: "#bd1734",
    Z: "#098d9d", Y: "#ffed76", G: "#ffc523", B: "#505478",
    R: "#f33743"
  };
  const camper = [
    "...SSSSS.........",
    ".WWWWWWWWWWWWW...",
    "CWWWWWWWWWQnnQW..",
    "WWWWWWDADWWWWWW..",
    "WnnccWDdDWandQ...",
    "WccccWDdDWaddQc..",
    "WccccWDADWaccQcW.",
    "XXXXXXDADWWWWWWWW",
    "EZZZZZDACZZZWWWYG",
    "SSSSSSBBBSSSSSSSS"
  ];
  const tire = [
    ".DD.",
    "DAAD",
    "DAAD",
    ".DD."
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
    const bob = Math.round(.58 * Math.sin(t * Math.PI / 12));
    paint(camper, 0, 2 + bob);
    const sway = Math.round(.73 * Math.sin(t * Math.PI / 24));
    dot(1, 6 + bob, "R", 1, 2);
    dot(4, 6 + bob, "R", 1, 2);
    dot(1 + Math.max(0, sway), 8 + bob, "R");
    dot(4 + Math.min(0, sway), 8 + bob, "R");
    for (const axle of [3, 12]) {
      paint(tire, axle - 1, 10);
      for (let i = 0; i < 3; i++) {
        const a = Math.PI * (t / 6 + i * 2 / 3);
        dot(Math.round(axle + .5 + Math.cos(a) * .93), Math.round(11.5 + Math.sin(a) * .93), "W");
      }
    }
    return canvas;
  };
})();
return motorhome_8bit;
},
function(){
const handtruck_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#505478", D: "#35314e", R: "#f33743", E: "#bd1734",
    A: "#abc4e5", S: "#788eb7", W: "#fffefb"
  };
  const cart = [
    "BBBB.BBBB....",
    "DDDD.DDDD....",
    "..RR...RR....",
    "..RR...RR....",
    "..RRRRRRR....",
    "..REEEERE....",
    "..RE...RE....",
    "..RE...RE....",
    "..RRRRRRR....",
    "..REEEERE....",
    "..RR...RR....",
    "..RRAAARR....",
    "...DDDDDD....",
    "....AAAAAAAAA",
    ".....SSSSSSSS"
  ];
  const back = [
    ".BB.",
    "BSSB",
    "BSSB",
    ".BB."
  ];
  const wheel = [
    ".DDD.",
    "DBBBD",
    "DBRBD",
    "DBBBD",
    ".DDD."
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
    const t = frame % 60;
    const lift = pulse(t, 5, 21, 27, 46);
    const a = -.268 * lift;
    paint(back, 8, 12);
    turn(cart, 3, 13, a, 7, 14);
    paint(wheel, 5, 12);
    for (let i = 0; i < 4; i++) {
      const phase = i * Math.PI / 2 + a * 2;
      dot(7 + Math.round(1.2 * Math.cos(phase)), 14 + Math.round(1.2 * Math.sin(phase)), "W");
    }
    return canvas;
  };
})();
return handtruck_8bit;
}
]);
