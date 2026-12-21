window.pixelBatch("1031-8bit",[
function(){
const ambulance_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fc3342", W: "#fffef9", c: "#178ada", b: "#125195",
    Y: "#ffec76", A: "#98b0d6", D: "#2b263a"
  };
  const cab = [
    ".RRR.....RRRR....",
    ".WWWWWWWWWWWW....",
    "WWWWWWWWWWWWWW...",
    "WcccWcccWWcccbW..",
    "WbbbWbbbWWbcccbW.",
    "WWWWWWWWWWWWWWWW.",
    "RRRRRRRRRRRRRRRRY",
    "WWWWWWWWWWWWWWWWY",
    "AWWWWWWWWWWWWWWWA",
    ".AAAAAAAAAAAAAAA."
  ];
  const wheel = [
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
    const t = frame % 36;
    paint(cab, 0, 2);
    const angle = t * Math.PI / 9;
    for (const x of [3, 12]) {
      paint(wheel, x - 1, 10);
      const u = Math.round(.5 + .65 * Math.cos(angle));
      const v = Math.round(.5 + .65 * Math.sin(angle));
      dot(x + u, 11 + v, "W");
    }
    const phase = t % 12;
    if (phase < 4) {
      dot(9, 2, "Y", 4);
      dot(10, 2, "W", 2);
    } else if (phase >= 6 && phase < 10) {
      dot(1, 2, "Y", 3);
      dot(2, 2, "W");
    }
    return canvas;
  };
})();
return ambulance_8bit;
},
function(){
const fireengine_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dcf1ff", R: "#fc3342", A: "#98b0d6", D: "#2b263a",
    c: "#178ada", I: "#ffdf9e", Y: "#ffec76", W: "#fffef9"
  };
  const engine = [
    "CCCCCCCCCCC......",
    "C..C..C..C..RRR..",
    "CCCCCCCCCCCRRRRR.",
    "RRRRRRRRRRRRRRRRR",
    "RAAAARRDDDRccRccR",
    "RCCCCRDACDRccRccR",
    "RAAAARDDDDRRIIIIR",
    "RCCCCRDYDRRRRRRRY",
    "RRRRRRRRRRRRRRRRR",
    "AADDDDDDDDDDDDDCC"
  ];
  const tyre = [
    ".DD.",
    "DRRD",
    "DRRD",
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    paint(engine, 0, 2);
    for (const x of [3, 12]) {
      paint(tyre, x - 1, 10);
      const angle = t * Math.PI / 8;
      const u = Math.round(.5 + .6 * Math.cos(angle));
      const v = Math.round(.5 + .6 * Math.sin(angle));
      dot(x + u, 11 + v, "W");
      dot(x + 1 - u, 12 - v, "A");
    }
    const flash = t % 16;
    if (flash < 4 || (flash >= 6 && flash <= 8)) {
      dot(12, 3, "Y", 3);
      if (flash < 4) spark(13, 3);
      else dot(13, 3, "W");
    }
    return canvas;
  };
})();
return fireengine_8bit;
},
function(){
const patrolcar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fc3342", W: "#fffef9", c: "#178ada", D: "#2b263a",
    d: "#54c4f7", Y: "#ffec76", A: "#98b0d6"
  };
  const sedan = [
    ".....RRRR........",
    "....WWWWWWW......",
    "...WccWDdccW.....",
    "..WcccWDdcccW....",
    ".WWWWWWWWWWWWWWW.",
    "RWWWWWWWWWWWWWWYY",
    "DDDDDDDDDDDDDDDDD",
    "ADDDDDDDDDDDDDDDA"
  ];
  const wheel = [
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
    const bounce = Math.max(0, Math.round(.7 * Math.sin(t * Math.PI / 12)));
    paint(sedan, 0, 3 + bounce);
    const u = t % 16;
    const x = 5 + Math.round(3 * (1 - Math.abs(u - 8) / 8));
    dot(x, 3 + bounce, "Y");
    dot(x, 2 + bounce, "W");
    paint(wheel, 2, 10);
    paint(wheel, 11, 10);
    return canvas;
  };
})();
return patrolcar_8bit;
},
function(){
const motorcycle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#2b263a", B: "#424560", A: "#98b0d6", R: "#fc3342",
    Y: "#ffec76", W: "#fffef9", C: "#dcf1ff", S: "#6b769b"
  };
  const tyre = [
    ".DDD.",
    "DBBBD",
    "DBABD",
    "DBBBD",
    ".DDD."
  ];
  const bike = [
    ".........DD..",
    "..........A..",
    ".DDD...RRRDYY",
    ".RRDDDRWRRRDY",
    "...RRRRRRRD..",
    "....DDCCAAD..",
    ".....DAAAD...",
    "......DDD...."
  ];
  const pipe = [
    "CCCS.....",
    "..SCCCCSS"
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
    const t = frame % 48;
    const dip = pulse(t, 4, 10, 12, 19) + .6 * pulse(t, 25, 31, 32, 38);
    for (const x of [2, 14]) {
      paint(tyre, x - 2, 9);
      for (let i = 0; i < 5; i++) {
        const a = t * Math.PI / 12 + i * Math.PI * .4;
        dot(x + Math.round(1.3 * Math.cos(a)), 11 + Math.round(1.3 * Math.sin(a)), "A");
      }
    }
    line(10, 4, 14, 11, "A");
    paint(bike, 0, 2 + Math.round(dip * 1.4));
    paint(pipe, 1, 8 + Math.round(dip));
    return canvas;
  };
})();
return motorcycle_8bit;
},
function(){
const bullettrain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", a: "#101e4a", b: "#103b98", Y: "#ffec76",
    c: "#166bdf", C: "#dcf1ff", B: "#424560", D: "#2b263a"
  };
  const train = [
    ".WWWWWWW.........",
    "WWWWWWWaab.......",
    "WaaWaaWWaabW.....",
    "WbbWbbWWWaaabW...",
    "WWWWWWWWWWWWWWY..",
    "cccccccccccccWWW.",
    "CCCCCCCCCCCCCCCCC",
    "BBBBBBBBBBBBBBB.."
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
    for (const x of [1, 4, 9, 12]) {
      const a = t * Math.PI / 6;
      dot(x, 11, "D", 2, 2);
      dot(x + Math.round(.5 + .6 * Math.cos(a)), 11 + Math.round(.5 + .6 * Math.sin(a)), "C");
    }
    paint(train, 0, 4);
    const beam = Math.round(14 - .7 * (t % 24));
    train.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if ("ab".includes(row[i]) && i + Math.round(j / 2) === beam) dot(i, 4 + j, "C");
      }
    });
    return canvas;
  };
})();
return bullettrain_8bit;
},
function(){
const jetliner_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dcf1ff",
    b: "#125195", c: "#178ada", W: "#fffef9", a: "#122545",
    A: "#98b0d6", R: "#fc3342", D: "#2b263a", Y: "#ffec76"
  };
  const farWing = [
    "bb......",
    ".bbb....",
    "..bccc..",
    "...bccc.",
    "....bbbb"
  ];
  const plane = [
    "cc...............",
    ".bc..............",
    ".bbc.............",
    "..bcWWWWWWWWWW...",
    "ccWWWWWWWWWWaaW..",
    ".WWaWaWaWaWWWWWW.",
    "...cccccccccccccW",
    ".....AAAAAAAAAAA."
  ];
  const wing = [
    "......WWWWA",
    "....WWWWAA.",
    "...WWWAA...",
    "..WWAA.....",
    "RcAA......."
  ];
  const engine = [
    ".CCCC.",
    "bCCCDA",
    ".AAAD."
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const flex = Math.round(1.5 * Math.sin(t * Math.PI / 24));
    const lift = Math.sign(flex);
    paint(farWing, 5, 3 - lift);
    paint(plane, 0, 3);
    stretch(wing, 6, 0, 1, 1 + lift / 5, 7, 9);
    paint(engine, 7, 10);
    if (t % 24 < 5) spark(1, 13 + lift, "Y");
    return canvas;
  };
})();
return jetliner_8bit;
},
function(){
const containership_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#152350", W: "#fffef9", c: "#2878c0", R: "#fc3342",
    S: "#6b769b", U: "#4db349", G: "#ffb91d", b: "#25477d"
  };
  const ship = [
    "..a..............",
    "..aa.............",
    ".WWWWW...........",
    ".WcccW...........",
    "..WWW.RRRccc.....",
    "..WWW.RRRccc.....",
    ".SWWW.UUUGGGRRR.a",
    ".SWWW.UUUGGGRRRaa",
    "aaaaaaaaaaaaaaaaa",
    ".bbbbbbbbbbbabaa.",
    ".aaaaaaaaaaaaaa..",
    "..RRRRRRRRRRRR...",
    "...RRRRRRRRRR...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    const heave = Math.round(.72 * Math.sin(phase));
    const pitch = Math.round(1 - Math.cos(phase));
    ship.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const bow = (pitch >= 1 && i >= (pitch === 2 ? 12 : 15) ? 1 : 0);
        const lamp = t >= 12 && t < 43 && j === 3 && i >= 2 && i <= 4;
        dot(i, 2 + j + heave - bow, lamp ? "G" : row[i]);
      }
    });
    return canvas;
  };
})();
return containership_8bit;
},
function(){
const rowboat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e99147", I: "#ffc779", H: "#703422", J: "#9c4926",
    O: "#c36b32"
  };
  const boat = [
    ".............TTTI",
    "......TTTTTTTHHH.",
    "..TTTTTHHIIHHHHT.",
    "TTHHIIHHHIIHHTTO.",
    "THHHIIHHJIIITTOJ.",
    "THJJIIIITTTOOOJ..",
    "JTTTTTTTOOOOJJ...",
    ".JOOOOOOOOJJ.....",
    "..JJJJJJJJ......."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const roll = Math.sin(t * Math.PI / 27);
    boat.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const lift = Math.round(.12 * roll * (i - 8));
        dot(i, 4 + j + lift, row[i]);
      }
    });
    return canvas;
  };
})();
return rowboat_8bit;
},
function(){
const mobilecrane_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffc516", T: "#f79917", D: "#2b263a", A: "#98b0d6",
    d: "#54c4f7", c: "#178ada", C: "#dcf1ff"
  };
  const crane = [
    ".............GGGG",
    "............GGTDD",
    "..........GGGT...",
    ".........GGT.....",
    ".......GGGT......",
    "......GGGT.......",
    "....GGGTT........",
    "...GGTT..........",
    ".GGGTT..GGGG.....",
    "GGGAAT..GdccG....",
    "GTTDDTTTGcccGG...",
    "GTTTTTTTGGGGGGGG.",
    "GGDGGDGGDGGGGTTC.",
    ".DDDDDDDDDDDDDD..",
    ".DAD.DAD...DAD...",
    "..D...D.....D...."
  ];
  const hook = [
    "..G",
    "..A",
    "A.A",
    ".AA"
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
    const t = frame % 66;
    const drop = Math.round(3 * pulse(t, 5, 25, 32, 54));
    dot(16, 1, "D", 1, 3 + drop);
    paint(crane, 0, 0);
    paint(hook, 14, 3 + drop);
    return canvas;
  };
})();
return mobilecrane_8bit;
},
function(){
const van_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#cfddeb", D: "#2b263a", a: "#122545", c: "#178ada",
    S: "#7386aa", R: "#fc3342", A: "#9eb1c9", Y: "#ffec76"
  };
  const van = [
    ".CCCCCCCCCCCC....",
    "CCCCCCCCCCCCCC...",
    "CacccDDDDDcccca..",
    "CacccDSSDDccccca.",
    "RCCCCDDDDDDCCCCCA",
    "RAAAADDDDDDAAAAYY",
    "AAAAADSSSSDAAAAAY",
    "SSSSSSSSSSSSSSSSS",
    ".DDDDDDDDDDDDDDD."
  ];
  const door = [
    "SCCCCCS",
    "SacccaS",
    "SacccaS",
    "SCCCCCS",
    "SAAASSA",
    "SAAAAAS",
    "SSSSSSS"
  ];
  const wheel = [
    ".DD.",
    "DSSD",
    "DSCD",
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    const open = pulse(t, 4, 19, 35, 53);
    paint(van, 0, 3);
    paint(door, 4 - Math.round(4 * open), 4 + Math.round(pulse(t, 3, 6, 51, 55)));
    paint(wheel, 2, 10);
    paint(wheel, 11, 10);
    return canvas;
  };
})();
return van_8bit;
}
]);
