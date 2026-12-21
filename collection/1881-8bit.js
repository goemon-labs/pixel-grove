window.pixelBatch("1881-8bit",[
function(){
const impact_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fa3030", o: "#ff6620", G: "#ffb319", Y: "#fff033",
    W: "#fffef1"
  };
  const burst = [
    ".........R.......",
    "........oR.......",
    "...R....oG...R...",
    "...oo..oYG..oR...",
    "....oGoGYYooG....",
    "Roo.oYYGYWYGoo...",
    ".oGGGGYWWWYGGo...",
    "..oYYWWWWWWYYGooR",
    "...oGYWWWWWYGo...",
    "..oGYYWWWWYYo....",
    ".oGGYYWYYYGYGo...",
    "Ro..oYGGGYYoGGo..",
    "....GGo.oYGo..oR.",
    "...oG...oGG....R.",
    "...R.....oG......",
    "..........o......",
    "..........R......"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 20;
    const age = (t + 4) % 20;
    const scale = [.22, .46, .74, .91, 1, 1, .98, .95, .94, .92, .9][age];
    if (scale) {
      const hole = Math.max(0, age - 5) * 1.55;
      burst.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = i - 8, y = j - 8;
          if (x * x + y * y >= hole * hole) {
            dot(8 + Math.round(x * scale), 8 + Math.round(y * scale), row[i]);
          }
        }
      });
    }
    const tips = [[-7,-3], [-4,-6], [1,-7], [6,-6], [7,-1], [6,5], [2,7], [-5,6], [-7,3]];
    tips.forEach(([u, v], i) => {
      const phase = age - i * 5 % 4;
      if (phase < 4 || phase > 16) return;
      const k = (.81 + .036 * phase) * .84;
      const d = Math.min(.22, (17 - phase) * .034);
      const x = 8 + Math.round(u * k), y = 8 + Math.round(v * k);
      const tx = 8 + Math.round(u * (k - d)), ty = 8 + Math.round(v * (k - d));
      line(x, y, tx, ty, phase > 12 ? "R" : "G");
      if (phase < 12) dot(tx, ty, "Y");
    });
    return canvas;
  };
})();
return impact_8bit;
},
function(){
const barrier_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#32ceff", n: "#9ffffaea", c: "#149bff", C: "#caffffce",
    x: "#47c6fb3e", S: "#34adfc78", b: "#2151b8", X: "#56eaf5a5",
    W: "#fffcf5"
  };
  const shield = [
    "......ddddd......",
    "....dnnnnnndc....",
    "...nCxxxxxxxdd...",
    "..nCxxxxxxxSxdd..",
    ".nCxxxxxxxxxSxdc.",
    ".nxxxxxxxxxxxSxc.",
    "dnxxxxxxxxxxxSxdc",
    "dnxxxxxxxxxxxSxdc",
    "dnxxxxxxxxxxxSxdc",
    "dnxxxxxxxxxxxSxdc",
    "ddxxxxxxxxxxxSxdc",
    ".cdxxxxxxxxxSxdc.",
    ".cdSxxxxxxxSxxcb.",
    "..cdSxxxxxSxxcb..",
    "...cdSxxxxxxcb...",
    "....bcddddccb....",
    "......bbbbb......"
  ];
  const cell = [
    "..nnn..",
    ".n...n.",
    "n.....n",
    ".n...n.",
    "..nnn.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const size = 1 - .032 * (1 - Math.cos(2 * a));
    stretch(shield, 8, 8, size, size, 8, 8);
    for (let i = -2; i <= 2; i++) {
      for (let j = -2; j <= 2; j++) {
        const x = i * 4, y = 4 * j + (i % 2) * 2;
        if (x * x + y * y > 38) continue;
        const phase = (t + 72 - i * 5 - j * 3) % 36;
        if (phase >= 20) continue;
        const ink = phase < 4 ? "n" : phase < 11 ? "X" : "S";
        cell.forEach((row, v) => {
          for (let u = 0; u < row.length; u++) {
            const dx = x + u - 3, dy = y + v - 2;
            if (row[u] !== "." && dx * dx + dy * dy < 38) dot(8 + dx, 8 + dy, ink);
          }
        });
      }
    }
    const h = size < .965 ? 1 : 0;
    dot(4 + h, 2 + h, "W", 2);
    dot(3 + h, 3 + h, "W");
    dot(12 - h, 13 - h, "n", 2);
    return canvas;
  };
})();
return barrier_8bit;
},
function(){
const laserbeam_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    r: "#ff1763", p: "#ff67ad", u: "#ffcef0", W: "#fffdfb",
    M: "#991169"
  };
  const flare = [
    "...r...",
    "..rpr..",
    ".rrurr.",
    "rpuWupr",
    ".rrurr.",
    "..rpr..",
    "...r..."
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
    const t = frame % 36;
    const age = (t + 12) % 36;
    const energy = pulse(age, 0, 8, 21, 33);
    const charge = pulse(age, 0, 6, 19, 27);
    dot(0, 8, "M", 17);
    dot(1, 7, "r", 15, 3);
    if (energy > .65) {
      dot(3, 6, "M", 11);
      dot(3, 10, "M", 11);
    }
    const x = 3 + Math.round(10 * Math.min(1, age / 23));
    if (charge > 0) stretch(flare, 3, 3, charge, charge, x, 8);
    dot(1, 8, "W", 15);
    if (energy > .5) {
      dot(4, 7, "u", 10);
      dot(3, 9, "p", 11);
    }
    for (let j = 0; j < 3; j++) {
      const pos = (t * 2 + 12 * j) % 36;
      if (pos < 2 || pos >= 28) continue;
      const y = 8 + (j % 2 ? -3 : 2 + j);
      dot(3 + Math.round(pos * .34), y, "p", Math.ceil(Math.min(pos, 28 - pos, 8) / 3));
    }
    return canvas;
  };
})();
return laserbeam_8bit;
},
function(){
const confetti_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f53a49", G: "#ffbd32", c: "#198fe5", U: "#45b547",
    h: "#975bec", X: "#24ccb8", E: "#be1833", O: "#cf722e",
    b: "#2453aa", N: "#1a7c42", g: "#743eaa", Z: "#108398"
  };

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;
    const faces = "RGcUhX", backs = "EObNgZ";
    for (let i = 0; i < 20; i++) {
      const lane = i % 5;
      const period = lane % 2 ? 42 : 84;
      const offset = [6, 10, 17, 4, 11][lane];
      const h = (t + offset + Math.floor(i / 5) * period / 4) % period;
      const u = h / period;
      const a = 2 * Math.PI * u;
      const spin = a * (i % 3 + 1) + 2 * i;
      const size = Math.min(1, u * 12, (1 - u) * 12);
      if (size < .35) continue;
      const x = 1 + Math.round(3.25 * lane + .83 * Math.sin(a + 2 * i));
      const y = Math.round(15 * u);
      const w = Math.abs(Math.cos(spin)) * size > .6 ? 2 : 1;
      const slant = Math.round(.7 * Math.sin(2 * spin));
      const ink = (Math.cos(spin) > 0 ? faces : backs)[i % 6];
      dot(x, y, ink, w);
      if (size > .55) dot(Math.min(17 - w, Math.max(0, x + slant)), y + 1, ink, w);
    }
    return canvas;
  };
})();
return confetti_8bit;
},
function(){
const springpad_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#888eae", C: "#dfefff", D: "#30243c", B: "#575a77",
    A: "#a9bfe3", P: "#ff837f", R: "#f53a49", Y: "#fff38b",
    E: "#be1833", M: "#7e1933", W: "#fffcf5"
  };
  const base = [
    ".SSCCCCSSSSSSSSS",
    ".DBBBBBAAABBBBBD",
    ".DDDDDDDDDDDDDDD",
    ".DD...........DD"
  ];
  const pad = [
    ".PPPPPPPPPPPPPPP.",
    "RPPPPPPPPPPPPPPPR",
    "RRYYRRRRRRRRRYYRR",
    "ERRRRRRRRRRRRRRRE",
    ".MMMMMMMMMMMMMMM."
  ];
  const loose = [
    "..DDD.AAC",
    ".AAAAACCS",
    "WWA...DDD"
  ];
  const tight = [
    "DDDDDAAAC",
    "WWWAACDDD"
  ];
  const coil = [
    "WWCAAAASS"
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
    const press = pulse(t, 0, 11, 13, 17);
    const bounce = pulse(t, 13, 17, 18, 22) -
      .53 * pulse(t, 20, 23, 24, 27) + .3 * pulse(t, 26, 29, 30, 34);
    const y = 2 + Math.round(4 * press - 2 * bounce);
    paint(base, 0, 13);
    const pitch = (9 - y) / 3;
    for (let i = 0; i < 3; i++) {
      const start = Math.round(i * pitch);
      const height = Math.round((i + 1) * pitch) - start;
      paint(height === 3 ? loose : height === 2 ? tight : coil, 4, y + 5 + start);
    }
    paint(pad, 0, y);
    return canvas;
  };
})();
return springpad_8bit;
},
function(){
const domino_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffdee", A: "#bbc1d4", C: "#e3e6ef", S: "#8c91aa",
    K: "#211a26", B: "#5a5767"
  };
  const upright = [
    ".WWWWWWWAC.",
    "WWWWWWWWCAS",
    "WWKWWKWWCAS",
    "WWWWWWWWCAS",
    "WWKWWKWWCAS",
    "WWWWWWWWCAS",
    "WWKWWKWWCAS",
    "WWWWWWWWCAS",
    "BBBBBBBBBSS",
    "WWWWWWWWCAS",
    "WWKWWWWWCAS",
    "WWWWWWWWCAS",
    "WWWWWWWWCAS",
    "WWWWWKWWCAS",
    "WWWWWWWWCAS",
    ".CCCCCCCAS."
  ];
  const lean = [
    "..WWWWWW....",
    ".WWWWWWWWCAC",
    ".WWKWWKWWCAS",
    ".WWWWWWWWCAS",
    ".WWKWWKWWCAS",
    ".WWWWWWWWCAS",
    ".WWKWWKWWCAS",
    ".WWWWWWWWCAS",
    ".BBBBBBBBSSS",
    "WWWWWWWWCAS.",
    "WWKWWWWWCAS.",
    "WWWWWWWWCAS.",
    "WWWWWWWWCAS.",
    "WWWWWKWWCAS.",
    "WWWWWWWWCAS.",
    ".CCCCCCCAS.."
  ];
  const tilted = [
    "....WWWW......",
    "...WWWWWWWWW..",
    "...WWKWWKWWCA.",
    "...WWWWWWWWCAS",
    "..WWKWWKWWWCAS",
    "..WWWWWWWWCAS.",
    "..WWKWWKWWCAS.",
    "..WWWWWWWWCAS.",
    ".WBBBBBWWWCAS.",
    ".WWWWWWBBBSSS.",
    ".WWKWWWWWCAS..",
    ".WWWWWWWWCAS..",
    "WWWWWWWWWCAS..",
    "WWWWWKWWCAS...",
    "WWWWWWWWCAS...",
    ".CCCWWWCCAS...",
    "....CCCCAS...."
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
    const t = frame % 68;
    const leanRight = pulse(t, 4, 22, 28, 46) - .19 * pulse(t, 46, 50, 51, 56);
    if (leanRight > .67) paint(tilted, 2, 0);
    else if (leanRight > .24) paint(lean, 2, 1);
    else if (leanRight < -.15) bend(upright, 2, 1, j => (j - 15) * .045);
    else paint(upright, 2, 1);
    return canvas;
  };
})();
return domino_8bit;
},
function(){
const pokerchip_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#ef263b", P: "#ff7d72", E: "#bd112b", M: "#810d2e",
    A: "#b6aac3", W: "#fffcf5"
  };
  const chip = [
    ".....RRRRRRR.....",
    "...RPRRRRRRRRR...",
    "..PRRRRRRRRRRRR..",
    ".RRRRRRRRRRRRRRR.",
    "PRRRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRRR",
    "ERRRRRRRRRRRRRRRE",
    "EERRRRRRRRRRRRREE",
    ".MEERRRRRRRRREEM.",
    "..MEEERRRRREEEM..",
    "...MMEEEEEEEMM...",
    ".....MMMMMMM....."
  ];
  const center = [
    "...PPP...",
    ".PPEEEEE.",
    ".PRRRRRE.",
    "ERRRRRRRE",
    ".ERRRRRE.",
    ".EPPPPPE.",
    "..MMMMM.."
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
    const t = frame % 64;
    const angle = t * Math.PI / 32;
    const y = 7 + Math.round(.66 * Math.sin(angle * 2));
    for (let i = 0; i < 17; i++) {
      const x = i - 8;
      let stripe = false;
      for (let j = 0; j < chip.length; j++) {
        const ink = chip[j][i];
        if (ink === ".") continue;
        const h = j - 5;
        const side = ink === "E" || ink === "M";
        if (!side) {
          const a = Math.atan2(h * 1.5, x) - angle;
          stripe = Math.cos(10 * a) > .34;
        }
        dot(i, y + h, stripe ? (side ? "A" : "W") : ink);
      }
    }
    paint(center, 4, y - 3);
    return canvas;
  };
})();
return pokerchip_8bit;
},
function(){
const shogipiece_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffcc72", F: "#ffea9d", T: "#efa944", K: "#2e1e21",
    J: "#9c5023", O: "#cb752c"
  };
  const crown = [
    "......I....",
    "....IFIII..",
    "..IFIIIIIIT"
  ];
  const king = [
    "KKKKKKK",
    "...K...",
    "...K...",
    ".KKKKK.",
    "...K...",
    "...K...",
    "KKKKKKK"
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
    const raise = pulse(t, 3, 14, 18, 23);
    const slide = pulse(t, 12, 21, 34, 53);
    const flick = pulse(t, 23, 25, 26, 30);
    const y = 2 - Math.round(2 * slide);
    const lift = Math.round(raise + .55 * flick);
    dot(2, y + 12 - lift, "J", 13, 3 + lift);
    dot(3, y + 13 - lift, "O", 11, lift + 1);
    paint(crown, 2, y);
    for (let j = 3; j <= 12 - lift; j++) {
      const inset = j < 6 - lift ? 2 : j < 9 - lift ? 1 : 0;
      dot(2 + inset, y + j, "I", 13 - inset * 2);
      dot(2 + inset, y + j, "F");
      dot(14 - inset, y + j, "T");
    }
    dot(2, y + 12 - lift, "O", 13);
    paint(king, 5, y + 4);
    return canvas;
  };
})();
return shogipiece_8bit;
},
function(){
const dart_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8392b6", C: "#e6f5ff", A: "#b5cbe5", B: "#505875",
    W: "#fffcf5", R: "#f53a49", E: "#be1833", P: "#ff837f",
    M: "#7e1933", I: "#ffdc98"
  };
  const shaft = [
    "...........S",
    "..........C.",
    ".........C..",
    "........C...",
    "......AB....",
    ".....WASB...",
    "....CAWAS...",
    "...WACSB....",
    "..AAABB.....",
    "..CSB.......",
    ".CB.........",
    "CB.........."
  ];
  const flights = [
    "...RE....",
    "..PREER..",
    ".PREMIRR.",
    "PRMIRMEPR",
    "EMIRMEPR.",
    "MIRMEPR..",
    "RMEPPR...",
    "..MPR....",
    "...R....."
  ];
  const edge = [
    "....RRR.",
    "...RPPRE",
    "..RPPREP",
    ".RPPREPE",
    "RPREPEE.",
    "RREPEE..",
    ".EPEE...",
    "..E....."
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
    const t = frame % 54;
    const push = pulse(t, 9, 16, 23, 42);
    const x = Math.round(2 * push);
    const twist = pulse(t, 2, 14, 18, 31);
    paint(shaft, 3 + x, 2 - x);
    if (twist > .7) paint(edge, 1 + x, 9 - x);
    else bend(flights, x, 8 - x, j => (.5 - j / 8) * twist);
    return canvas;
  };
})();
return dart_8bit;
},
function(){
const poolball_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#15111e", q: "#343448", B: "#4b4d69", S: "#7b85a3",
    D: "#252335", W: "#fffff8", C: "#eff6fe"
  };
  const sphere = [
    ".....KKKKK.....",
    "...KKqqqqqKK...",
    "..KBBBqqqqqqK..",
    ".KBSSSBqqqqqqK.",
    ".KBSSBBqqqqqqK.",
    "KBBBBqqqqqqqqDK",
    "KqqqqqqqqqqqqDK",
    "KqqqqqqqqqqqqDK",
    "KDqqqqqqqqqqDDK",
    "KDqqqqqqqqqDDDK",
    ".KDqqqqqqqDDDK.",
    ".KDDDDDDDDDDKK.",
    "..KKDDDDDDKKK..",
    "...KKKKKKKKK...",
    ".....KKKKK....."
  ];
  const eight = [
    "..WWWWW..",
    ".WWKKKWW.",
    "WWWKWKWWW",
    "WWWKKKWWW",
    "WWWKWKWWW",
    ".WWKKKWW.",
    "..CCCCC.."
  ];
  const rolling = [
    "..WWWWW..",
    ".WWWKKKW.",
    "WWWWKWKWW",
    "WWWKKKKWW",
    "WWWKWKWWW",
    ".WWKKKWW.",
    "..CCCCC.."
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
    const t = frame % 72;
    const roll = pulse(t, 3, 28, 37, 65);
    const x = Math.round(2 * roll);
    paint(sphere, x, 1);
    const offset = Math.round(3 * roll) - 1;
    paint(roll > .58 ? rolling : eight, x + 3 + offset, 6);
    dot(x + 4, 3, "C", 3);
    dot(x + 3, 4, "W", 3);
    dot(x + 2, 6, "C");
    return canvas;
  };
})();
return poolball_8bit;
}
]);
