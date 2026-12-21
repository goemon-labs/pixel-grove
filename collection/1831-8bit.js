window.pixelBatch("1831-8bit",[
function(){
const firewood_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e9a455", O: "#c4773a", F: "#ffedbc", H: "#713324",
    I: "#ffcf81", j: "#442026", J: "#99512e"
  };
  const log = [
    "...TTTT.....",
    ".OTTTTTTFF..",
    "OOOHHHHIIFI.",
    "HHHHHHIFOOFI",
    "HHHHHHITFTTI",
    "..jjjjOIOTIO",
    ".....jjOIIJ.",
    ".......jjj.."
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const fall = pulse(t, 4, 24, 42, 63);
    const rock = pulse(t, 23, 27, 28, 34) - .4 * pulse(t, 34, 37, 38, 41);
    paint(log, 5, 6);
    paint(log, 0, 8);
    const angle = -.16 + .22 * fall - .06 * rock;
    const y = 2 + Math.round(.83 * fall - .51 * rock);
    wave(log, 2 + Math.round(fall), y, i => (i - 8) * angle);
    return canvas;
  };
})();
return firewood_8bit;
},
function(){
const elbowpipe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#b2cbe3", S: "#738caf", C: "#d9f0fa", D: "#2b283b",
    W: "#fffcf5", B: "#495370"
  };
  const tube = [
    "...........AAAA..",
    "......AAAAASCCCC.",
    "....AACCCCASCADDW",
    "...ACCCCCCASADDDC",
    "..ACAAAAAAASADDDC",
    ".ACAASSSSSSSADDDC",
    ".ACAASBBBBBBSADDA",
    ".ACCASBB...SSAAA.",
    ".ACCASB..........",
    ".ACCASB..........",
    ".ACCASB..........",
    ".BBBBBB..........",
    "ACCCCAAS.........",
    "AACAAASS.........",
    "AACAASSB.........",
    ".SSSSSS.........."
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
    const t = frame % 64;
    paint(tube, 0, 0);
    const a = Math.min(1, t / 38);
    const bend = (a - .33) * 4.62;
    const x = a < .33 ? 3 : a < .67 ? 3 + Math.round(4 * (1 - Math.cos(bend))) : 7 + Math.round((a - .67) * 16);
    const y = a < .33 ? 11 - Math.round(a * 10) : a < .67 ? 8 - Math.round(5 * Math.sin(bend)) : 3;
    if (t < 37) {
      if (t % 12 < 5) spark(x, y);
      else dot(x, y, "W", 2);
    }
    const glint = pulse(t, 37, 43, 44, 50);
    if (glint > .47) spark(13, 1);
    else if (glint) dot(13, 1, "W");
    return canvas;
  };
})();
return elbowpipe_8bit;
},
function(){
const copperwire_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ff9c57", O: "#e87338", H: "#8f3221", I: "#ffc481"
  };
  const coil = [
    ".....TOOO....",
    "...TTOHHOOO..",
    "..TOHTTTTHOO.",
    ".TOHTOOOOOHO.",
    ".OHTOHHHHOOHO",
    "TOHO.....HOHO",
    "OHO.......OHO",
    "OHOO.....OOHO",
    "OOHTOOOOOTHOO",
    ".OOHTTTTTHOO.",
    "..OOHHHHHOO..",
    "....OOOOO...."
  ];
  const lead = [
    "..........OOO",
    ".........OH..",
    "........OH...",
    ".......OO....",
    ".....OOH.....",
    "..OOOO.......",
    "HHH.........."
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

  function wave(rows, x, y, offset) {
    const shift = Array.from(rows[0], (_, i) => Math.round(offset(i)));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j + shift[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const pull = pulse(t, 4, 21, 26, 43) - .32 * pulse(t, 42, 48, 51, 57);
    paint(coil, 0, 2);
    wave(lead, 4, 7, i => -Math.max(0, i - 4) * .25 * pull);
    for (let j = 0; j < 5; j++) {
      const h = (t + j * 3) % 72;
      if (h > 27) continue;
      const a = 3.34 + h * .077;
      const x = 6 - Math.round((j - 2) * .29) + Math.round(5 * Math.cos(a));
      const y = 6 + j + Math.round(4 * Math.sin(a));
      if (coil[y - 2]?.[x] && coil[y - 2][x] !== ".") dot(x, y, "I");
    }
    return canvas;
  };
})();
return copperwire_8bit;
},
function(){
const propeller_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#accde7", S: "#829cbe", B: "#495479", W: "#fffcf5",
    C: "#def8ff", R: "#f53a49"
  };
  const hub = [
    ".AAA.",
    "ASBSA",
    "SBWBS",
    "BSBSB",
    ".BBB."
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
    const spin = t * Math.PI / 24;
    for (let j = 0; j < 3; j++) {
      const a = spin + j * 2 * Math.PI / 3;
      const c = Math.cos(a), s = Math.sin(a);
      for (let y = -8; y <= 8; y++) {
        for (let x = -8; x <= 8; x++) {
          const radius = x * s - y * c;
          if (radius < 1 || radius > 8.34) continue;
          const across = x * c + y * s - (radius - 4.5) * .25;
          const width = Math.min(2.25, 1 + radius * .24, 9.65 - radius);
          if (Math.abs(across) > width) continue;
          const metal = across < -.5 ? "C" : across < 1 ? "A" : "S";
          dot(8 + x, 8 + y, radius >= 6.6 ? "R" : metal);
        }
      }
      if (Math.cos(a + .55) > .88) {
        const x = 8 + Math.round(4.6 * Math.sin(a));
        const y = 8 - Math.round(4.6 * Math.cos(a));
        dot(x, y, "W", 2);
      }
    }
    paint(hub, 6, 6);
    return canvas;
  };
})();
return propeller_8bit;
},
function(){
const tire_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#57576d", S: "#8485a1", q: "#393448", D: "#262031",
    K: "#181424"
  };
  const rubber = [
    "....BBBBBBB....",
    "...BSBBBBBBBB..",
    "..BSqqqqqqqqBB.",
    ".BBqDDDDDDqqqqD",
    ".BqDKK..KDqqqqD",
    "BBqDK....KDqqqD",
    "BBqDK....KDqqqD",
    "BBqDK....KDqqqD",
    "BBqDK....KDqqqD",
    "BBqDK....KDqqqD",
    ".BqDKK..KDqqqqD",
    ".BBqDDDDDDqqqqD",
    "..Bqqqqqqqqqqq.",
    "...qDDDDDDDDD..",
    "....DDDDDDD...."
  ];
  const tread = [
    "....BBBBBBB....",
    ".......BBBBBB..",
    ".........qqqBB.",
    "..........qqqqD",
    "..........qqqqD",
    "...........qqqD",
    "...........qqqD",
    "...........qqqD",
    "...........qqqD",
    "...........qqqD",
    "..........qqqqD",
    "..........qqqqD",
    ".........qqqqq.",
    ".......DDDDDD..",
    "....DDDDDDD...."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const roll = pulse(t, 0, 20, 22, 48);
    const squash = pulse(t, 14, 19, 21, 26) + .6 * pulse(t, 30, 33, 35, 39);
    const x = Math.round(1.5 * roll);
    const sy = 1 - squash * .06;
    const y = 16 - Math.round(pulse(t, 21, 26, 27, 33));
    stretch(rubber, 0, 15, 1, sy, x, y);
    const height = Math.round(15 * sy);
    for (let j = 0; j < height; j++) {
      const v = Math.floor((j + .5) * 15 / height);
      const row = tread[v], start = row.search(/[^.]/);
      const a = Math.asin((v - 7) / 7) * 6.7 - roll * 2.65;
      for (let i = start; i < row.length; i++) {
        if (row[i] === ".") continue;
        const gap = (Math.round(a + (i - start) * .57) + 24) % 3;
        dot(x + i, y - height + j, gap === 0 ? "K" : row[i]);
      }
    }
    return canvas;
  };
})();
return tire_8bit;
},
function(){
const bugnet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffeff", C: "#b5ddff70", S: "#889dc6bd", d: "#5bd4ff",
    c: "#198fe5", b: "#2453aa", n: "#bffbff", J: "#a84e29",
    T: "#ef9945", B: "#565576"
  };
  const bag = [
    ".......WCWCW..",
    ".....WCCWCCWC.",
    "...WCCWCCWCCW.",
    "..WCWCCWCCWCCW",
    ".WCCWCCWCCWCCW",
    "WCCWCCWCCWCCW.",
    "WCWCCWCCWCCW..",
    "WCCWCCWCCW....",
    ".SWCCWCCW.....",
    "..SWWSSS......"
  ];
  const rim = [
    "...dcccc..",
    "..cc...bc.",
    ".cc.....bc",
    "nc.......c",
    "cc.......c",
    "cb.......c",
    ".cc.....dc",
    "..cc...dc.",
    "...ccccc.."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const sweep = pulse(t, 4, 20, 24, 41);
    const lag = pulse(t, 9, 26, 31, 48);
    const x = 6 + Math.round((sweep - .47) * 1.8);
    const y = 1 + Math.round((sweep - .45) * 1.73);
    const drag = Math.round(2 * (sweep - lag));
    bend(bag, x - 4, y + 1, j => -drag * j / 9);
    line(0, 15, x + 1, y + 7, "J", 2);
    line(0, 15, x + 1, y + 7, "T");
    dot(x, y + 7, "B", 2, 2);
    paint(rim, x, y);
    return canvas;
  };
})();
return bugnet_8bit;
},
function(){
const fishingreel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#505773", C: "#dfefff", A: "#c0d3e6", S: "#7e8eb5",
    d: "#5bd4ff", W: "#fffcf5", c: "#198fe5", T: "#ef9945",
    G: "#ffbd32", Y: "#fff38b", b: "#2453aa", a: "#192d61",
    D: "#2d293e", I: "#ffdc98"
  };
  const reel = [
    ".......BBBBBBB",
    ".........CA...",
    ".........AS...",
    ".........AS...",
    ".....AC.SAS...",
    "ACdddWCSSAAAS.",
    "SAdcdASBATTTSB",
    "SAdddASBSGYGTB",
    "SAcccASBBTGTB.",
    "BBbbbBSBBSBB..",
    "..aaaBBSSB....",
    ".....BGTB.....",
    "......BB......"
  ];
  const grip = [
    ".DD.",
    "DBDD",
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const x = 12 + Math.round(Math.cos(a) * 2.25);
    const y = 9 + Math.round(Math.sin(a) * 4);
    const h = Math.round(4 * Math.sin(2 * a));
    function bail() {
      line(5, 8, 5, 8 + h, "A");
      line(2, 8 + h, 0, 8 + Math.round(h * .65), "C");
      dot(2, 8 + h, "A", 4);
      dot(2, 8 + h, "W", 2);
    }
    if (Math.cos(2 * a) < 0) bail();
    paint(reel, 0, 1);
    if (Math.cos(2 * a) >= 0) bail();
    line(10, 9, x, y, "D", 2);
    line(10, 9, x, y, "C");
    dot(10, 9, "I");
    paint(grip, x - 1, y - 1);
    return canvas;
  };
})();
return fishingreel_8bit;
},
function(){
const wickerbasket_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#f4a948", O: "#dc8037", J: "#aa5826", H: "#773120",
    j: "#502226", I: "#ffdc83", F: "#fff1ca"
  };
  const arch = [
    "....TTTTO....",
    "...TO..JJO...",
    "..TO.....JO..",
    ".TO.......JO.",
    ".O.........O.",
    "TO.........JO",
    "TO.........JO",
    "TO.........JO",
    "TO.........JO"
  ];
  const basket = [
    "...TTTTTTTTT...",
    ".TOJHHHHHHHJOJ.",
    "TOHHjjjjjjjHHOT",
    "JIJTJIJTJIJTJIJ",
    ".JHJJJJJJJJJHJ.",
    ".JTIIOTIOTOIIJ.",
    "..JOJTJJTJJTJ..",
    "..JTIOTTOTIOJ..",
    "...JJJJJJJJJ...",
    "....HHHHHHH...."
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
    const down = pulse(t, 4, 24, 31, 50);
    const x = 1 + Math.round(.7 * Math.sin(t * Math.PI / 16) * down);
    stretch(arch, 0, 8, 1, 1 - .32 * down, x + 1, 8);
    paint(basket, x, 7);
    for (const i of [x + 1, x + 12]) {
      dot(i, 9, "F", 2);
      dot(i, 10, "T", 2);
    }
    return canvas;
  };
})();
return wickerbasket_8bit;
},
function(){
const earthenjar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ef8a4d", O: "#cf6436", H: "#74312c", j: "#4b232b",
    J: "#a9432c", I: "#ffb469", F: "#ffefbf"
  };
  const jar = [
    "....TTTTTTT....",
    "...TOHjjjHOT...",
    "...JOOOOOOOJ...",
    "....HHHHHHH....",
    "...OTTTTTTTO...",
    "..OOOOOOJJJJO..",
    ".OOOOOOJJJJJJO.",
    ".OOOOOJJJJJJJJ.",
    "OOOOTJJJJJJJJJJ",
    "OOOOJJJJJJJJJJJ",
    "OOOOJJJJJJJJJJH",
    ".JOOOJJJJJJJJH.",
    ".JJJJJJJJJJJJH.",
    "..JHHHHHHHHHJ..",
    "...JJJJJJJJJ...",
    "....HHHHHHH....",
    "....JJJJJJJ...."
  ];
  const gloss = [
    ".IF",
    "IT.",
    "I.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const a = t * Math.PI / 34;
    const angle = .088 * Math.sin(a);
    bend(jar, 1, 0, j => (15 - j) * angle);
    bend(gloss, 4 + Math.round(Math.sin(a + .65)), 6, j => (9 - j) * angle);
    return canvas;
  };
})();
return earthenjar_8bit;
},
function(){
const cork_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#efbf74", T: "#dfa753", O: "#c2803f", J: "#aa632d",
    F: "#ffdb94"
  };
  const stopper = [
    "..........IIII..",
    "........TIITTII.",
    "......TIIIIIIITO",
    ".....TIIIIIJITTO",
    "....TIIFITTTTTOO",
    "...TIIFITTTOTOJO",
    "..TIIITTJTOOOOOO",
    ".IIIIITTTOOOOOOJ",
    "IIFIITTTTOOOJOJ.",
    "IIITJTTOOOOOOJ..",
    "TIIITTTOOOOJ....",
    ".TTTOTOOJOJ.....",
    ".OOTJOOOJJ......",
    "..OOOOOJ........",
    "...OOJJ.........",
    "....JJ.........."
  ];
  const top = [
    "...IIII...",
    "..IFFFFI..",
    ".IFFFFOFI.",
    "OIFFJFFFFI",
    "OIFIFFFFFI",
    ".OIFIIFOII",
    ".OIIIJIII.",
    "..OOIIIO..",
    "....OOO..."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const force = pulse(t, 2, 17, 24, 38) - .21 * pulse(t, 37, 42, 44, 49);
    const sx = 1 - force * .12, sy = 1 - force * .1;
    stretch(stopper, 8, 8, sx, sy, 8, 8);
    stretch(top, 2, 8, sx, sy, 8, 8);
    return canvas;
  };
})();
return cork_8bit;
}
]);
