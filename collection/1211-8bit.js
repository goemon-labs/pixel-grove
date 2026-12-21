window.pixelBatch("1211-8bit",[
function(){
const camcorder_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#424560", D: "#2b263a", A: "#98b0d6", S: "#6b769b",
    b: "#125195", c: "#178ada", K: "#21172c", W: "#fffef9",
    d: "#54c4f7", R: "#fc3342"
  };
  const camera = [
    "BD...AAAA........",
    "BBBDDBBBBDD..DDD.",
    ".DDSSSSSSSSDBBbbD",
    "BBDDDDDDDDDBDbccD",
    "BBDKKKKKKKDBDbWcd",
    "BBDKKKKKKKDBDbccd",
    "BBDKKKKKKKDBDbccD",
    "BBDDDDDDDDDBDbccD",
    ".BBBBBBBBBBDBBbbD",
    "...DDDDDDDD..DDD."
  ];
  const cover = [
    "SSSSSSSS",
    "SBBBBBBD",
    "BBBBBBBD",
    "BBBBBBBD",
    "DDDDDDDD"
  ];
  const lcd = [
    "BBBBBBBB",
    "BddcccbD",
    "BdcccbbD",
    "BccbbbbD",
    "DDDDDDDD"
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
    const t = frame % 64;
    const open = pulse(t, 3, 19, 41, 57);
    const face = Math.cos(open * Math.PI);
    paint(camera, 0, 2);
    const side = face > 0 ? cover : lcd;
    const width = Math.max(1, Math.round(8 * Math.abs(face)));
    side.forEach((row, j) => {
      for (let i = 0; i < width; i++) {
        const x = 9 - i;
        const drop = Math.round(open * (.4 + i * .35));
        const col = 7 - Math.round(i * 7 / Math.max(1, width - 1));
        dot(x, 6 + j + drop, width === 1 ? "K" : row[col]);
      }
    });
    if (open > .8) {
      dot(9, 5, "R", 2);
      if (t > 19 && t < 37) {
        const x = 3 + Math.floor((t - 20) / 3);
        dot(x, 8 + Math.round(.4 + (9 - x) * .35), "W");
      }
    }
    dot(9, 6, "A", 1, 4);
    return canvas;
  };
})();
return camcorder_8bit;
},
function(){
const remotecontrol_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#2b263a", B: "#424560", S: "#6b769b", K: "#21172c",
    A: "#98b0d6", C: "#dcf1ff", E: "#c21734", R: "#fc3342"
  };
  const remote = [
    ".DDDDDDD.",
    "BDDDDDDDD",
    "BDDDDSSDD",
    "BDDDDDDDD",
    "BDDBBBDDD",
    "BDBKKKBDD",
    "BDBKKKBDD",
    "BDBKKKBDD",
    "BDDBBBDDD",
    "BDDDDDDDD",
    "BDSDSDSDD",
    "BDDDDDDDD",
    "BDSDSDSDD",
    "BDDDDDDDD",
    "BDSDSDSDD",
    "BDDDDDDDD",
    ".BBBBBBB."
  ];
  const key = [
    ".A.",
    "ACA",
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    paint(remote, 4, 0);
    const red = pulse(t, 4, 7, 10, 14);
    const ok = pulse(t, 22, 24, 27, 30) + pulse(t, 31, 34, 35, 39);
    const down = Math.round(red);
    dot(6, 1 + down, down ? "E" : "R", 2, 2 - down);
    if (ok > .5) dot(7, 7, "S", 3);
    else paint(key, 7, 5);
    if (red > .5 || ok > .5) dot(8, 0, "R");
    return canvas;
  };
})();
return remotecontrol_8bit;
},
function(){
const dialphone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", M: "#9b1136", R: "#fa3745", E: "#cd1737",
    P: "#ff7371", W: "#fffffb", C: "#daeaff", j: "#671228"
  };
  const base = [
    "..DD.............",
    ".D.D.RRRRRRRRRR..",
    "D.D.RRRRRRRRRRRE.",
    ".DD.RRPWWWWWRRRE.",
    "D.D.RRWWWWWWWRRE.",
    ".DDRRWWWMMMWWWRRE",
    "D.DRRWWWMRMWWWRRE",
    ".DDRRWWWMMMWWWRRE",
    "D.DRRRWWWWWWWRREE",
    ".DDRRRRCWWWCRRREE",
    "...ERRRRRRRRRREE.",
    "....EEEEEEEEEEE.."
  ];
  const receiver = [
    "....RRRRRRRR...",
    "..RPPPRRRRRRRR.",
    ".RPRRRRREEERRRR",
    "RRRRREEEEEERRRR",
    "RRRRR.....ERRRR",
    ".EEE.......EEE."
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
    paint(base, 0, 4);
    const turn = t < 17 ? pulse(t, 3, 16, 20, 24) : Math.min(1, Math.max(0, Math.ceil((44 - t) / 3) / 8));
    for (let i = 0; i < 10; i++) {
      const a = Math.PI * (i / 6 + .33 + turn * .86);
      dot(9 + Math.round(3.6 * Math.cos(a)), 10 + Math.round(2.55 * Math.sin(a)), "j");
    }
    dot(12, 11, "C", 2);
    paint(receiver, 2, 0);
    return canvas;
  };
})();
return dialphone_8bit;
},
function(){
const handmic_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#6b769b", B: "#424560", A: "#98b0d6", D: "#2b263a",
    C: "#dcf1ff", L: "#adec55", W: "#fffef9"
  };
  const grip = [
    ".......SBB.",
    "......SABDD",
    ".....SABDDD",
    "....SABDDD.",
    "...SABDDD..",
    "..SSBDDD...",
    ".SSBDDD....",
    "SSBDDD.....",
    "ABDDD......",
    ".DDD.......",
    "..D........"
  ];
  const mesh = [
    "...AAA...",
    ".CACACA..",
    ".CACCACC.",
    "ACACACACA",
    "ACACCACAS",
    "SACACACAS",
    ".ACACASA.",
    "..AAASS..",
    "...SSS..."
  ];
  const band = [
    "B.......",
    "DB......",
    ".DB.....",
    "..DB....",
    "...DB...",
    "....DB..",
    ".....DB.",
    "......BB"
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
    const up = Math.round(1.4 * pulse(t, 4, 9, 32, 37));
    paint(grip, 0, 6);
    dot(3 + up, 11 - up, "L", 2);
    paint(mesh, 8, 0);
    if (t > 10 && t < 31) {
      const shine = Math.round((2 * (t - 10) + 20) * .315);
      mesh.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== "." && i + 8 + Math.round(j / 2) === shine) dot(i + 8, j, "W");
        }
      });
    }
    paint(band, 8, 1);
    return canvas;
  };
})();
return handmic_8bit;
},
function(){
const drycell_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbd19", T: "#ef9516", C: "#daefff", A: "#abc2df",
    b: "#254180", O: "#db7510", a: "#1e2a54", n: "#9ccaff",
    d: "#4778c9", F: "#fff8cd", W: "#fffef9"
  };
  const cell = [
    ".........GG....",
    "........GGTGCC.",
    ".......GGGGTAA.",
    "......bGGGGTAA.",
    ".....bbbGGGTOTG",
    "....bbbbbGGTTOO",
    "...bbbbbbbGTOO.",
    "..bbbbbbbbaTO..",
    ".Cbbbbbbbaaa...",
    "CCbbbbbbaaa....",
    "Cbbbbbbaaa.....",
    ".Cbbbbaaa......",
    "..CAaaaa.......",
    "...AAaa........",
    "....AA........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const roll = Math.round(Math.sin(t * Math.PI / 24));
    cell.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const belt = i + j - 12 - roll;
        let ink = row[i];
        if (ink === ".") continue;
        if (belt >= 0 && belt < 2) {
          if ("ab".includes(ink)) ink = belt === 0 ? "n" : "d";
          if ("GT".includes(ink)) ink = "F";
        }
        dot(1 + i + roll, 1 + j + roll, ink);
      }
    });
    dot(13 + roll, 3 + 2 * roll, "W", 2);
    return canvas;
  };
})();
return drycell_8bit;
},
function(){
const inkbottle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#4a537e", D: "#35314b", C: "#dbf1ff", A: "#99bce6",
    W: "#fffef9", c: "#406ee2", a: "#120f3e", g: "#151858"
  };
  const glass = [
    "....BBBBBBBBB....",
    "...DDDDDDDDDDD...",
    "...DBDBDBDBDBD...",
    "...DDDDDDDDDDD...",
    "....CCCCCCCAA....",
    "...CWCCCCCCCAA...",
    "..CWCCCCCCCCCAA..",
    ".CWCCCCCCCCCCCAA.",
    "CWAAAAAAAAAAAAAAA",
    "CWAAAAAAAAAAAAAAA",
    "CCAAAAAAAAAAAAAAA",
    "CCAAAAAAAAAAAAAAA",
    "CCAAAAAAAAAAAAAAA",
    "CCAAAAAAAAAAAAAAA",
    ".CCCCCCCCCCCCCAA.",
    "..AAAAAAAAAAAAA.."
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
    const t = frame % 56;
    paint(glass, 0, 0);
    const angle = t * Math.PI / 28;
    for (let x = 2; x <= 14; x++) {
      const height = 8 + Math.round(.69 * Math.sin(angle + x * .42) + .31 * Math.cos(angle * 2 - x * .47));
      for (let y = height; y <= 13; y++) {
        if ((x === 2 || x === 14) && (y === 7 || y === 13)) continue;
        dot(x, y, y === height ? "c" : y === 13 ? "a" : "g");
      }
    }
    dot(3, 7, "W", 1, 4);
    dot(12, 13, "C", 2);
    const light = pulse(t, 25, 30, 30, 35);
    if (light > .5) spark(4, 7);
    else if (light) dot(4, 7, "W");
    return canvas;
  };
})();
return inkbottle_8bit;
},
function(){
const paperclip_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", W: "#fffef9", A: "#abc2df"
  };
  const wire = [
    ".......C...CCCC..",
    "......CW..CA..CA.",
    ".....CW..CA....CA",
    "....CW..CA......A",
    "...CW..CA.......A",
    "..CW..CA.......AA",
    ".CW..CA.......AA.",
    "CA..CA.......AA..",
    "CA..A.......AA...",
    "C...A......AA....",
    "C....CC...AA.....",
    "CA.......AA......",
    ".A......AA.......",
    "..AA..AAA........",
    "...AAAA.........."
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
    const t = frame % 44;
    const lift = pulse(t, 4, 13, 18, 25) + .5 * pulse(t, 25, 28, 29, 34);
    paint(wire, 0, 1);
    const up = Math.round(1.6 * lift);
    line(6, 11, 11, 6 - up, "C");
    line(7, 11, 12, 6 - up, "A");
    dot(11, 6 - up, "W");
    return canvas;
  };
})();
return paperclip_8bit;
},
function(){
const stapler_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#4a537e", S: "#6888b9", C: "#dbf1ff", d: "#48d4fc",
    b: "#1957b7", c: "#128fea", W: "#fffef9", A: "#99bce6"
  };
  const base = [
    ".BBBB............",
    ".BBBS............",
    ".BBBS............",
    ".BBBS............",
    ".BBBS.....CCCC...",
    ".SSSSdddddbbbbddc",
    "ccccccccccccccccb",
    ".bbbbbbbbbbbbbbb."
  ];
  const arm = [
    ".dddddddddddddd.",
    "cccccWcccccccccc",
    "bbbbbbbbbbbbbbbb",
    ".CCCCCCCCCCCCCCC",
    ".SSSSSSSSSSSSSSS"
  ];
  const pivot = [
    ".A.",
    "CAC",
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const press = pulse(t, 7, 12, 15, 24) + .14 * pulse(t, 25, 27, 27, 31);
    paint(base, 0, 7);
    const closed = Math.round(press * 5);
    arm.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const up = Math.round((x - 2) * (4 - .8 * closed) / 14) - Math.round(.2 * closed);
        dot(x, 5 + j - up, row[x]);
      }
    });
    paint(pivot, 1, 7);
    return canvas;
  };
})();
return stapler_plain_8bit;
},
function(){
const gluestick_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffeff", C: "#dbf1ff", Y: "#ffeb67", G: "#ffbd19",
    T: "#ef9516", a: "#183783", K: "#2b1626", b: "#1957b7",
    S: "#6888b9"
  };
  const paste = [
    "..WWW..",
    ".WWWWC.",
    "CWWWWCC",
    "CWWWWCC",
    "CWWWWCC",
    "CWWWWCC"
  ];
  const tube = [
    ".YYYYYYY.",
    "GYGGGGGGT",
    "GYGGGGGGT",
    "GWWWWCCCT",
    "GWWWWCCCT",
    "GWWWWCCCT",
    "GYGGGGGGT",
    "GYGGGGGGT",
    "GYYYYYGGT",
    "aaaaaaaaa",
    "aaaaaaaaa",
    ".aaaaaaa."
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
    const wind = pulse(t, 4, 20, 29, 47);
    paint(paste, 5, 2 - Math.round(wind * 2));
    paint(tube, 4, 5);
    const turn = Math.round(wind * 12);
    for (let x = 4; x < 13; x++) {
      const phase = (x + 12 - turn) % 4;
      dot(x, 14, phase === 0 ? "K" : phase === 1 ? "a" : "b", 1, 2);
      if (phase === 2) dot(x, 14, "S");
    }
    return canvas;
  };
})();
return gluestick_8bit;
},
function(){
const utilityknife_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", S: "#778bb2", G: "#ffbd19",
    Y: "#ffeb67", D: "#35314b", T: "#ef9516", B: "#515778",
    W: "#fffeff"
  };
  const blade = [
    ".....CCCC",
    "....CCCA.",
    "...CSCA..",
    "..CCCA...",
    ".CSCA....",
    "CCCA.....",
    "CCA......",
    "AA......."
  ];
  const grip = [
    ".......AA...",
    "......GYAAA.",
    ".....GYDDTAA",
    "....GYDDDTGG",
    "...GYDDDTGG.",
    "..GYDDDTGG..",
    ".GYDDDTGG...",
    "BYDDDTGG....",
    "BBDDTGG.....",
    ".BBTGG......",
    "..BBG.......",
    "...B........"
  ];
  const slider = [
    "..S.",
    ".SBD",
    "BBD.",
    ".D.."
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
    const t = frame % 50;
    const steps = pulse(t, 3, 6, 35, 38) + pulse(t, 11, 14, 27, 30);
    const dx = Math.round(steps);
    paint(blade, 6 + dx, 2 - dx);
    paint(grip, 0, 5);
    paint(slider, 3 + dx, 9 - dx);
    if (t >= 14 && t < 24) {
      const x = 11 + Math.round((t - 14) / 3);
      dot(x, 14 - x, "W", 2);
    }
    return canvas;
  };
})();
return utilityknife_8bit;
}
]);
