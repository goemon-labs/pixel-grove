window.pixelBatch("961-8bit",[
function(){
const kitchenknife_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", K: "#21172c", D: "#35314b",
    W: "#fffef9"
  };
  const blade = [
    "...........C",
    "..........CC",
    ".........CCA",
    "........CCAA",
    ".......CCAAA",
    "......CCAAAC",
    ".....CCAAAAC",
    "....CCAAAAC.",
    "...CCAAAACC.",
    "..CCAAAACC..",
    ".CCAAACCC...",
    "CCCAACCC....",
    "..ACCCC.....",
    "...CCC......",
    "....C......."
  ];
  const grip = [
    ".....AA.",
    "....KDAA",
    "...KWKD.",
    "..KKKD..",
    ".KWKD...",
    "KKKD....",
    "KKD....."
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
    const t = frame % 52;
    paint(blade, 5, 0);
    if (t >= 5 && t < 26) {
      const edge = 7 + Math.round((t - 5) * .5);
      blade.forEach((row, y) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== "." && 5 + i + Math.round(y / 2) === edge) dot(5 + i, y, "W");
        }
      });
    }
    paint(grip, 0, 10);
    return canvas;
  };
})();
return kitchenknife_8bit;
},
function(){
const fryingpan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#302c41", B: "#454764", A: "#9baac6", S: "#737fa4",
    K: "#1d1729"
  };
  const handle = [
    "......DB",
    ".....DBD",
    "....DBD.",
    "...DBD..",
    "..ABD...",
    ".AAD....",
    "AD......"
  ];
  const pan = [
    "....SAAAAS....",
    "..SAKKKKKKAS..",
    ".SKKKKKKKKKKS.",
    "AKKKBBBBBBKKKS",
    "SKBBBDDDDBBBKS",
    "SKBDDDDDDDDBKS",
    "DKDDDDDDDDDDKD",
    ".DSSDDDDDDSSD.",
    ".DDBSSSSSSBDD.",
    "..DDBBBBBBDD..",
    "....DDDDDD...."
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
    const flip = pulse(t, 3, 11, 13, 21) - .42 * pulse(t, 17, 23, 24, 31) + .25 * pulse(t, 27, 32, 33, 39);
    paint(handle, 9, 0);
    stretch(pan, 10, 2, 1, 1 - .19 * flip, 10, 7 - Math.round(.75 * flip));
    return canvas;
  };
})();
return fryingpan_8bit;
},
function(){
const saucepan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc2df", K: "#21172c", C: "#daefff", S: "#778bb2",
    W: "#fffef9", B: "#515778", D: "#35314b"
  };
  const pot = [
    "..AAAAAAAAA..",
    ".AKKKKKKKKKA.",
    "AKKKKKKKKKKKA",
    "CAKKKKKKKKKAC",
    "ACCCCAAAAACCA",
    "SWCCCCCCAAABS",
    "SWCCCCCCAAABS",
    "SWCCCCCCAAABS",
    ".AWCCCCCAABS.",
    "..SAAAAAAAS.."
  ];
  const lid = [
    ".....KKK.....",
    "....DKKKD....",
    "...AADKDAA...",
    ".ACCWWCCCCAA.",
    "CWWCCCCCCCAAS",
    "SAAAAAAAAAAAS"
  ];
  const handles = [
    "BBB...........BBB",
    "DKKKKKKKKKKKKKKKD",
    ".DD...........DD."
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
    paint(handles, 0, 8);
    paint(pot, 2, 6);
    const lift = Math.round(2.65 * pulse(t, 5, 13, 19, 27) + .75 * pulse(t, 27, 31, 32, 37));
    paint(lid, 2, 4 - lift);
    return canvas;
  };
})();
return saucepan_8bit;
},
function(){
const spoon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", S: "#778bb2", W: "#fffef9"
  };
  const handle = [
    ".......CCA",
    "......CCA.",
    ".....CCA..",
    "....CCA...",
    "...CCA....",
    "..CCA.....",
    ".CCA......",
    "CCC.......",
    "CA........"
  ];
  const cup = [
    "...CCCC.",
    "..CAAACC",
    ".CASSAAC",
    "CASAAAAC",
    "CASAAACC",
    "CAAACCC.",
    "CCCCCA..",
    ".AAA...."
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
    const angle = t * Math.PI / 30;
    const sway = y => Math.round((8 - y) * Math.sin(angle) * .095);
    bend(handle, 1, 8, j => sway(j + 8));
    bend(cup, 8, 0, sway);
    if (t < 35) {
      const u = t * .75 - 12;
      const x = 12 + Math.round(u * .23), y = 4 - Math.round(u * .21);
      const width = Math.round(Math.sin(t * Math.PI / 35));
      if (width) {
        for (let i = -width; i <= width; i++) {
          if (cup[y + i]?.[x + i - 8] && cup[y + i][x + i - 8] !== ".") dot(x + i + sway(y + i), y + i, "W");
        }
      }
    }
    return canvas;
  };
})();
return spoon_8bit;
},
function(){
const fork_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", W: "#fffef9"
  };
  const fork = [
    "..........C......",
    ".........CC......",
    "........CC..C....",
    ".......CC..CC....",
    "......CC..CC..C..",
    "......CCCAC..CC..",
    "......ACCC..CC..C",
    ".......ACCCAC..CC",
    "......CCAACC..CC.",
    ".....CCA.AACCCC..",
    "....CCA...AAAA...",
    "...CCA...........",
    "..CCA............",
    ".CCA.............",
    "CCA.............."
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
    const y = 1 - Math.round(.7 * Math.sin(t * Math.PI / 24));
    paint(fork, 0, y);
    if (t >= 5 && t < 32) {
      const near = Math.floor((t - 5) / 6);
      const s = (t - 5) % 6;
      if (near < 4) {
        const x = 10 + 2 * near, v = 2 * near + y;
        dot(x, v, "W");
        if (s > 0 && s < 5) dot(x - 1, v + 1, "W");
      }
    }
    return canvas;
  };
})();
return fork_8bit;
},
function(){
const plate_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#f2f8ff", A: "#aec5df", C: "#d9eafa", W: "#fffffe"
  };
  const dish = [
    ".....FFFFFFF.....",
    "...FFFFFFFFFFF...",
    "..FFFAAAAAAAFFF..",
    ".FFAACCCCCCCAAFF.",
    "FFACWWWWWWWWWCAFF",
    "FFCWWWWWWWWWWWCFF",
    "CFFWWWWWWWWWWWFFC",
    ".CFFCCCCCCCCCFFC.",
    ".ACFFFFFFFFFFFCA.",
    "..AACCCCCCCCCAA..",
    "....AAAAAAAAA...."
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
    const t = frame % 64;
    paint(dish, 0, 3);
    for (let k = 11; k >= 0; k--) {
      const a = (t - k * .48) * Math.PI / 32;
      const x = 8 + Math.round(7 * Math.cos(a));
      const y = 7 + Math.round(4 * Math.sin(a));
      if (k === 0) spark(x, y, "C");
      dot(x, y, k < 9 ? "W" : "A");
    }
    return canvas;
  };
})();
return plate_8bit;
},
function(){
const bucket_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", n: "#abefff", a: "#143478", b: "#1959be",
    c: "#1f91f4", W: "#fffefd", S: "#7182ad"
  };
  const pail = [
    "...ddddddddd...",
    ".dnnaaaaaaandd.",
    "dnabbbbbbbbband",
    "dnbbcccccccbbnd",
    ".cdnnnnnnnnddc.",
    ".bccdddddddccb.",
    ".cdWddcccccccb.",
    ".cdWddcccccccb.",
    "..dWddccccccb..",
    "..dnddccccccb..",
    "..ddddccccccb..",
    "...ddddccccb...",
    "...bbbbbbbbb..."
  ];
  const pins = [
    "W.............W",
    "S.............S"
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
    const t = frame % 64;
    paint(pail, 1, 4);
    const raised = pulse(t, 6, 20, 32, 48);
    const arc = Math.round(-7 * Math.cos(Math.PI * raised));
    let x = 1, y = 7;
    for (let i = 1; i <= 22; i++) {
      const a = i * Math.PI / 22;
      const u = 8 - Math.round(7 * Math.cos(a));
      const v = 7 + Math.round(arc * Math.sin(a));
      line(x, y, u, v, arc < 0 ? "S" : "W");
      x = u;
      y = v;
    }
    paint(pins, 1, 7);
    return canvas;
  };
})();
return bucket_8bit;
},
function(){
const broom_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9c36", O: "#ca7825", R: "#f43c49", G: "#ffc338",
    I: "#ffe484"
  };
  const handle = [
    ".........TO",
    "........TO.",
    ".......TO..",
    "......TO...",
    ".....TO....",
    "....TO.....",
    "...TO......",
    "..TO.......",
    ".TO........",
    "TO........."
  ];
  const straw = [
    "......RR..",
    "....GGRRR.",
    "...GIIGRRR",
    ".GIIGIGGRR",
    "GIIGIGTTG.",
    "GIGIGTGG..",
    ".GIGTGGT..",
    "..GTGGT...",
    "...TGT....",
    "....T....."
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
    const a = Math.sin(t * Math.PI / 24);
    const tail = Math.sin((t - 3) * Math.PI / 24);
    const pivot = Math.round(-a * .78);
    bend(handle, 6, 0, j => (1 - j) * a * .1);
    bend(straw, 1, 6 - Math.round(.7 * tail), j => pivot - Math.max(0, j - 3) * .075 * tail);
    return canvas;
  };
})();
return broom_8bit;
},
function(){
const wrench_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df"
  };
  const jaw = [
    "..CCCC..",
    ".CCCC...",
    "CCA....A",
    "CA....AA",
    "CA...ACA",
    "CCAAACCA",
    ".CCCCCA.",
    "..AAAA.."
  ];
  const ring = [
    ".CCCC.",
    "CCAACC",
    "CA..AC",
    "CA..AC",
    "ACCCCA",
    ".AAAA."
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
    const twist = pulse(t, 3, 13, 17, 27) - .42 * pulse(t, 24, 32, 34, 43);
    const x = 1 - Math.round(1.24 * twist);
    const y = 10 - Math.round(1.9 * twist);
    line(x + 4, y, 10, 5, "A", 3);
    line(x + 4, y, 10, 5, "C", 2);
    paint(ring, x, y);
    bend(jaw, 9, 0, j => (.53 - j * .13) * twist);
    return canvas;
  };
})();
return wrench_8bit;
},
function(){
const screwdriver_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", A: "#abc2df", C: "#daefff", P: "#ff9780",
    R: "#ff3443", E: "#c3132f", M: "#890e2d"
  };
  const shaft = [
    ".......WA",
    "......WA.",
    ".....WA..",
    "....WA...",
    "...WA....",
    "..WA.....",
    ".WA......",
    "WA......."
  ];
  const wide = [
    "..CC.",
    ".CCCA",
    "CCCAA",
    "CAAA.",
    ".A..."
  ];
  const thin = [
    "...W",
    "..WA",
    ".WA.",
    "WA.."
  ];
  const grip = [
    "....PRR..",
    "...PRRRE.",
    "..PRRRRRE",
    ".PRRRRRRE",
    "PRRRRRRE.",
    "PRRRRRE..",
    "RRRRRE...",
    "ERRRE....",
    ".EEE....."
  ];
  const collar = [
    ".RR..",
    "PRRR.",
    ".RRRE",
    "..REE",
    "...E."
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
    const t = frame % 52;
    const angle = 2.45 * pulse(t, 3, 17, 21, 39);
    paint(shaft, 6, 2);
    paint(Math.abs(Math.cos(angle)) > .64 ? wide : thin, 12, 0);
    paint(grip, 0, 8);
    for (let j = 0; j < 6; j++) {
      const phase = angle + j * Math.PI / 3;
      if (Math.cos(phase) < .23) continue;
      const off = Math.round(1.65 * Math.sin(phase));
      line(2 + off, 14 + off, 6 + off, 10 + off, off < 0 ? "P" : "M");
      if (Math.cos(phase) > .74) line(2 + off, 15 + off, 5 + off, 12 + off, "E");
    }
    paint(collar, 5, 6);
    return canvas;
  };
})();
return screwdriver_8bit;
}
]);
