window.pixelBatch("1181-8bit",[
function(){
const recorder_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffbe0", C: "#ffe6b2", A: "#e9c696", D: "#382132",
    I: "#ffd793", F: "#fff2ce"
  };
  const pipe = [
    ".............WC.",
    "............WCCA",
    "...........WWWAA",
    "..........WWDDA.",
    "........IIWCCA..",
    ".......WWIIA....",
    "......WWDCIA....",
    ".....WWWCA......",
    "....WWDCA.......",
    "...WWWCA........",
    "..WWDCA.........",
    ".IWICA..........",
    "WCIWA...........",
    "WWCI............",
    ".AAA............",
    "..A............."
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
    const t = frame % 60;
    const lean = Math.sin(t * Math.PI / 30);
    const shift = j => Math.round((15 - j) * .045 * lean);
    bend(pipe, 0, 0, shift);
    const y = 38 - Math.floor(t / 2);
    if (y > 14) {
      const row = Math.round(y * .3);
      dot(12 - row + shift(row), row, "F", 2);
      dot(13 - row + shift(row - 1), row - 1, "C");
    }
    return canvas;
  };
})();
return recorder_8bit;
},
function(){
const snaredrum_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc2df", C: "#daefff", W: "#fffef9", S: "#778bb2",
    E: "#cb152e", R: "#fa2c38", P: "#ff7966"
  };
  const shell = [
    ".....AAAAAAA.....",
    "..AAACCCCCCCAAA..",
    ".ACWWWWWWWWWWWCA.",
    "ACWWWWWWWWWWWWWCA",
    "ACWWWWWWWWWWWWWCA",
    "SACCCCCCCCCCCCCAS",
    "ERSSAAAAAAAAASSRE",
    "ERRRSSSSSSSSSRRRE",
    "ERRPRRRRRRRRRRRRE",
    "ERRPRRRRRRRRRRRRE",
    "AERRRRRRRRRRRRREA",
    ".AAEERRRRRRREEAA.",
    "...AACCCCCCCAA...",
    ".....SSSSSSS....."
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
    paint(shell, 0, 1);
    for (const x of [0, 3, 8, 13, 16]) {
      const y = x === 0 || x === 16 ? 7 : x === 8 ? 9 : 8;
      dot(x, y, "A", 1, 4);
      dot(x, y + 1, "C", 1, 2);
    }
    const strike = t < 10 ? t - 2 : t - 13;
    if (strike >= 0 && strike < 9) {
      const radius = 1 + Math.round(strike * .64);
      for (let i = -radius; i <= radius; i++) {
        const dy = Math.round(.25 * Math.sqrt(radius * radius - i * i));
        dot(8 + i, 4 - dy, strike < 5 ? "A" : "C");
        dot(8 + i, 4 + dy, strike < 3 ? "A" : "C");
      }
    }
    return canvas;
  };
})();
return snaredrum_8bit;
},
function(){
const harmonica_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", W: "#fffef9", S: "#778bb2",
    B: "#515778", I: "#ffc779", T: "#e99147", D: "#35314b"
  };
  const comb = [
    "..CCCCCCCCCCCCC..",
    ".AAWWWWWWWWWWWAA.",
    "SSAAAAAAAAAAAAASS",
    "BIIIIIIIIIIIIIIIB",
    "TDTDTDTDTDTDTDTDT",
    "TDTDTDTDTDTDTDTDT",
    "BAAAAAAAAAAAAAAAB",
    ".CCWWWWWWWWWWWCC.",
    "..SSSSSSSSSSSSS.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const shift = Math.sin(t * Math.PI / 28);
    const sweep = (t * 2 % 112 - 12) * .31;
    comb.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const dy = Math.round((x - 8) * .09 * shift);
        const d = x + j - sweep;
        const bright = (j < 3 || j > 5) && "SAC".includes(row[x]) && d >= 0 && d < 1.6;
        dot(x, 4 + j + dy, bright ? "W" : row[x]);
      }
    });
    return canvas;
  };
})();
return harmonica_8bit;
},
function(){
const triangle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", W: "#fffef9", S: "#778bb2"
  };
  const metal = [
    "......CCC......",
    ".....CCAAC.....",
    ".....CA.AC.....",
    "....CA...AC....",
    "....CA...AC....",
    "...CA.....AC...",
    "...WA.....AW...",
    "..CA.......AC..",
    "..CA.......AC..",
    ".CA.........AC.",
    ".CA.........AC.",
    "CA...........AC",
    "CA...........AS",
    "CA.............",
    ".CCCCCCCCCCC...",
    "..AAAAAAAAAA..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 36;
    const ring = pulse(t, 2, 4, 7, 28);
    const shake = Math.sin(t * Math.PI * .75) * ring;
    bend(metal, 1, 0, j => j * .068 * shake);
    if (ring > .2) {
      const x = 3 + Math.round(t % 11 * .62);
      dot(x + Math.round(.95 * shake), 14, "W", 2);
    }
    return canvas;
  };
})();
return triangle_8bit;
},
function(){
const musicnote_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#48d4fc", c: "#128fea", n: "#9afaff", b: "#1957b7",
    W: "#fffef9"
  };
  const eighth = [
    "......dc......",
    "......ndc.....",
    "......nddc....",
    "......ndddc...",
    "......nccddc..",
    "......dc.bddc.",
    "......dc..bdcb",
    "......dc....cb",
    "......dc....b.",
    "...cdddc......",
    ".ccnnddc......",
    "cdWWddcc......",
    "cdddcccb......",
    "bccccbb.......",
    ".bbbb........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const beat = Math.max(0, 1 - ((t % 18 - 8) / 6) ** 2);
    const rise = Math.round(beat * (t < 18 ? 1.6 : .77));
    const lag = Math.sin((t - 3) * Math.PI / 9);
    eighth.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const wave = Math.round(Math.max(0, x - 9) * lag * .26);
        dot(x + 1, 2 + j - rise + wave, row[x]);
      }
    });
    return canvas;
  };
})();
return musicnote_8bit;
},
function(){
const capsule_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#ff2940", P: "#ff7f7c", E: "#cc1234", W: "#fffef9",
    C: "#daefff", A: "#abc2df"
  };
  const pill = [
    "........RRRR...",
    ".......RPPPRR..",
    "......RPPPRRRR.",
    ".....RPPPRRRRRE",
    "....RPRRRRRRRRE",
    "...WERRRRRRRRRE",
    "..WWWERRRRRRRE.",
    ".WWWWWERRRRRE..",
    ".WWWWWWERRRE...",
    "WWWWWWWCERE....",
    "WWWWWWCCAE.....",
    "CWWWWCCCA......",
    "CWWCCCCA.......",
    ".ACCCAA........",
    "..AAA.........."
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
    const t = frame % 48;
    const roll = Math.sin(t * Math.PI / 24);
    const shift = j => (7 - j) * .105 * roll;
    bend(pill, 1, 1, shift);
    const drift = Math.round(.85 * roll);
    for (let j = 0; j < 3; j++) {
      const row = 2 + j + drift;
      dot(9 - j + Math.max(0, drift) + Math.round(shift(row)), 1 + row, "W", j === 0 ? 2 : 1);
      dot(4 - j + drift + Math.round(shift(row + 7)), row + 8, "C");
    }
    return canvas;
  };
})();
return capsule_8bit;
},
function(){
const bandage_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffd39a", T: "#ffb67d", J: "#bf6d48", F: "#fff0cb",
    W: "#fffefd"
  };
  const strip = [
    "...........IIII.",
    "..........IIIITI",
    ".........IIJIIIT",
    "........IIJIIJIT",
    ".......IFIIIJITT",
    "......FWFFIIITT.",
    "....IFWIIFFITT..",
    "...IFWIIIIFFT...",
    "..IIFFIIIFT.....",
    ".IIITFFIFT......",
    "IIJIITFFT.......",
    "IIIIJITT........",
    "IIJIITT.........",
    ".TIIIT..........",
    "..TTT..........."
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
    const t = frame % 56;
    const lift = pulse(t, 6, 19, 23, 44);
    strip.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const rise = Math.round(lift * (Math.max(0, x - 8) / 7) ** 2 * 2);
        dot(x, 2 + j - rise, row[x]);
      }
    });
    return canvas;
  };
})();
return bandage_8bit;
},
function(){
const syringe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#99bce6", W: "#fffef9", C: "#dbf1ff", D: "#35314b",
    d: "#48d4fc", n: "#9afaff"
  };
  const glass = [
    ".........AA...",
    "........WWCA..",
    ".......WWWWCA.",
    "......WWWWWWCA",
    ".....WWWWWWWCA",
    "....WWWWWWWCA.",
    "...WWWWWWWCA..",
    "..AWWWWWWCA...",
    "...AWWWWCA....",
    "....AWWCA.....",
    ".....ACA......",
    "......A......."
  ];
  const plunger = [
    "....DD.",
    "...CWDD",
    "..CWCCD",
    ".AWCC..",
    "AAAC...",
    ".AAA...",
    "..AA..."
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
    const t = frame % 54;
    const press = Math.round(2 * pulse(t, 6, 22, 26, 46));
    line(12, 4, 16, 0, "A");
    line(11, 3, 13, 5, "d");
    paint(glass, 0, 3);
    for (let i = 0; i < 5 - press; i++) {
      line(8 - i, 5 + i, 10 - i, 7 + i, "d", 2);
      dot(8 - i, 5 + i, "n");
    }
    paint(plunger, press, 10 - press);
    for (let i = 0; i < 3; i++) dot(12 - i * 2, 7 + i * 2, "D");
    line(2, 9, 7, 14, "C", 2);
    line(2, 10, 7, 15, "A");
    return canvas;
  };
})();
return syringe_8bit;
},
function(){
const facemask_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", C: "#daf3ff", n: "#b7ecff", A: "#99c9e8",
    S: "#6697bf"
  };
  const loops = [
    ".WWW.........WWW.",
    "W..W.........W..W",
    "W..W.........W..W",
    "W..W.........W..W",
    "W..W.........W..W",
    ".WWW.........WWW."
  ];
  const cloth = [
    ".CCCCCCCCC.",
    "WnnnnnnnnnC",
    "WAWWWWWWWAC",
    "WASSSSSSSAC",
    "WnnnnnnnnnC",
    "WAWWWWWWWAC",
    "WASSSSSSSAC",
    "WnnnnnnnnnC",
    ".AAAAAAAAA."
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
    const inhale = (1 - Math.cos(t * Math.PI / 30)) / 2;
    paint(loops, 0, 5);
    for (let x = 0; x < 11; x++) {
      const bulge = (1 - ((x - 5) / 5) ** 2) * inhale;
      const extra = Math.round(1.1 * bulge);
      for (let j = 0; j <= 8 + 2 * extra; j++) {
        const y = Math.round(j * 8 / (8 + 2 * extra));
        dot(3 + x, 4 + j - extra, cloth[y][x]);
      }
    }
    return canvas;
  };
})();
return facemask_8bit;
},
function(){
const clinicalthermometer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#4a537e", A: "#99bce6", C: "#dbf1ff", W: "#fffef9",
    U: "#3bea61", Z: "#658a89", X: "#68dacf", c: "#128fea"
  };
  const probe = [
    "...............AA",
    "..............WAA",
    ".............WAA.",
    "............WCA..",
    "..........WWCA...",
    "........WWWWCA...",
    ".......WWAACA....",
    "......WWWACCA....",
    "....WWWBWWCA.....",
    "...WWWBZBCCA.....",
    "..WWWBZZZBA......",
    ".WWWBZZZBA.......",
    ".WWWCBZBA........",
    "ccWWCCBA.........",
    "BcccWCA..........",
    ".BcccA...........",
    "...BB............"
  ];
  const screen = [
    "..X.",
    ".XXX",
    "XXX.",
    ".X.."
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
    const t = frame % 48;
    paint(probe, 0, 0);
    if ((t >= 4 && t < 10) || (t >= 15 && t < 35)) {
      dot(9, 6, "U", 2);
      dot(9, 7, "U");
      dot(9, 6, "W");
    }
    if (t >= 14 && t < 40) paint(screen, 5, 9);
    if (t > 18 && t < 30) {
      const x = 5 + Math.floor((t - 18) / 4);
      line(x, 16 - x, x + 1, 17 - x, "C");
    }
    return canvas;
  };
})();
return clinicalthermometer_8bit;
}
]);
