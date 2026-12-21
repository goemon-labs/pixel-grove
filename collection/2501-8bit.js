window.pixelBatch("2501-8bit",[
function(){
const greatsword_8bit = (() => {
  // 大剣　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", F: "#fffbd0",
    G: "#ffc523", J: "#ad531d", O: "#d97a12", S: "#788eb7", W: "#ffffff",
    Y: "#ffed76", n: "#5c3322", t: "#b06e3c"
  };

  const sword = [
    "...............CW",
    "..............CWA",
    ".............CWAS",
    "............CWABD",
    "...........CWASBD",
    "..........CWASBDD",
    ".........CWASBDD.",
    "........CWASBDD..",
    "...Y...CWASBDD...",
    "..YGO.CWASBDD....",
    "...OGYWASBDD.....",
    "....OGYSBBD......",
    "...tnOGYJ........",
    "..tn..OGY........",
    ".tn....JO........",
    "GY...............",
    "OJ..............."
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  function sheen(rows, x, y, pos, slope, width, mapFn) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const d = (x + i) + (y + j) * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(c, d, x + i, y + j);
          if (nc) dot(x + i, y + j, nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const dy = Math.sin(t * Math.PI / 24) > 0.45 ? -1 : 0;
    paint(sword, 2, 3 + dy);
    if (t >= 4 && t <= 34) {
      const k = (t - 4) / 30;
      sheen(sword, 2, 3 + dy, -10 + k * 23, -1.0, 2.2, (c, d) => {
        if (c === "G" || c === "O" || c === "Y" || c === "J" || c === "t" || c === "n") return null;
        return d < 1.1 ? "W" : "C";
      });
    }
    if (t >= 26 && t <= 34) {
      shine(18, 3 + dy, t >= 29 && t <= 31 ? 1 : 0, "W");
    }
    return canvas;
  };
})();
return greatsword_8bit;
},
function(){
const scimitar_8bit = (() => {
  // シミター　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", E: "#bd1734",
    F: "#fffbd0", G: "#ffc523", J: "#ad531d", M: "#7a1536", O: "#d97a12",
    R: "#f33743", S: "#788eb7", W: "#ffffff", Y: "#ffed76"
  };

  const base = [
    ".................C",
    "................CW",
    "................CA",
    "...............CWB",
    "...............CAD",
    "..............CWSD",
    "..............CASD",
    ".............CWASD",
    "............CWASBD",
    "...........CWASBD.",
    "..........CWASBD..",
    "...G.....CWASBD...",
    "...OG...CWASBD....",
    "....OG.CWAASD.....",
    "....ROOGWWSD......",
    "...REOOGGSD.......",
    "..RE.OOG..........",
    ".GY..GJ..........."
  ];

  const lift = [
    "................C.",
    "...............CW.",
    "...............CA.",
    "..............CWB.",
    "..............CAD.",
    ".............CWSD.",
    ".............CASD.",
    "............CWASD.",
    "...........CWASBD.",
    "..........CWASBD..",
    ".........CWASBD...",
    "..G.....CWASBD....",
    "..OG...CWASBD.....",
    "...OG.CWAASD......",
    "....OOGWWSD.......",
    "...REOOGGSD.......",
    "..RE.OOG..........",
    ".GY..GJ..........."
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const up = pulse(t, 4, 18, 24, 38) > 0.45;
    const rows = up ? lift : base;
    paint(rows, 2, 2);
    if (t >= 10 && t <= 32) {
      const k = (t - 10) / 22;
      const gx = Math.round((up ? 9 : 10) + k * 8);
      const gy = Math.round(15 - k * 13 + Math.sin(k * Math.PI) * 1.4);
      dot(gx, gy, "W");
      dot(gx - 1, gy + 1, "C");
      if (k > 0.78) shine(up ? 18 : 19, 3, 1, "W");
    }
    return canvas;
  };
})();
return scimitar_8bit;
},
function(){
const claymore_8bit = (() => {
  // クレイモア　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", S: "#788eb7",
    W: "#ffffff", d: "#2c2938", g: "#413e52", m: "#5f5d74", n: "#5c3322",
    s: "#86869e", u: "#844b2b"
  };

  const base = [
    ".................W",
    "................CW",
    "...............CWA",
    "..............CWAB",
    ".............CWASD",
    "............CWASD.",
    "...........CWASD..",
    ".....m....CWASD...",
    "....smg..CWASD....",
    ".....g..CWASD.....",
    "......mCWASD......",
    "......gWASD.......",
    ".....u.gm.........",
    "....un..gm..s.....",
    "...un....g.smg....",
    "..un......gg......",
    ".gd...............",
    "sm................"
  ];

  const alt = [
    "................W.",
    "...............CW.",
    "..............CWA.",
    ".............CWAB.",
    "............CWASD.",
    "...........CWASD..",
    "..........CWASD...",
    "....m....CWASD....",
    "...smg..CWASD.....",
    "....g..CWASD......",
    ".....mCWASD.......",
    ".....gWASD........",
    "....u.gm..........",
    "...un..gm..s......",
    "..un....g.smg.....",
    "..un.....gg.......",
    ".gd...............",
    "sm................"
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const sway = Math.sin(t * Math.PI / 24);
    const rows = sway > 0.45 ? alt : base;
    paint(rows, 2, 2);
    if (t >= 8 && t <= 34) {
      const k = (t - 8) / 26;
      const sx = Math.round((sway > 0.45 ? 8 : 9) + k * 9);
      const sy = Math.round(12 - k * 10);
      dot(sx, sy, "W");
      dot(sx - 1, sy, "C");
      if (k > 0.82) shine(sway > 0.45 ? 18 : 19, 2, 1, "W");
    }
    return canvas;
  };
})();
return claymore_8bit;
},
function(){
const broadsword_8bit = (() => {
  // ブロードソード　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", G: "#ffc523",
    J: "#ad531d", O: "#d97a12", S: "#788eb7", W: "#ffffff", Y: "#ffed76",
    a: "#233b7a", b: "#2c62bd", c: "#4498eb"
  };

  const base = [
    "...............WW",
    "..............CWA",
    ".............CWAB",
    "............CWASD",
    "...........CWASBD",
    "..........CWASBD.",
    ".........CWASBD..",
    "........CWASBD...",
    "...Y...CWASBD....",
    "...GO.CWASBD.....",
    "....OGYASBD......",
    ".....OGYBD.......",
    "....bcOGY........",
    "...bc..OGY.......",
    "..ab....JO.......",
    ".GY..............",
    "OJ..............."
  ];

  const alt = [
    "..............WW.",
    ".............CWA.",
    "............CWAB.",
    "...........CWASD.",
    "..........CWASBD.",
    ".........CWASBD..",
    "........CWASBD...",
    ".......CWASBD....",
    "..Y...CWASBD.....",
    "..GO.CWASBD......",
    "...OGYASBD.......",
    "....OGYBD........",
    "...bcOGY.........",
    "..bc..OGY........",
    "..ab...JO........",
    ".GY..............",
    "OJ..............."
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 20 || y >= 20) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function sheen(rows, x, y, pos, slope, width, mapFn) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const d = (x + i) + (y + j) * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(c, d, x + i, y + j);
          if (nc) dot(x + i, y + j, nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const sway = Math.sin(t * Math.PI / 22);
    const rows = sway > 0.5 ? alt : base;
    paint(rows, 2, 2);
    if (t >= 6 && t <= 28) {
      const k = (t - 6) / 22;
      sheen(rows, 2, 2, -6 + k * 21, -0.65, 1.8, (c, d) => {
        if (c === "G" || c === "O" || c === "Y" || c === "J" || c === "a" || c === "b" || c === "c") return null;
        return d < 1.0 ? "W" : "C";
      });
    }
    return canvas;
  };
})();
return broadsword_8bit;
},
function(){
const holysword_8bit = (() => {
  // 聖剣　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", F: "#fffbd0",
    G: "#ffc523", J: "#ad531d", O: "#d97a12", S: "#788eb7", W: "#ffffff",
    Y: "#ffed76", b: "#2c62bd", c: "#4498eb", e: "#7fd4ff", i: "#ccf3ff"
  };

  const sword = [
    "................AS",
    "...............CWS",
    "..............CWSB",
    ".............CWASB",
    "............CWASBD",
    "...........CWASBD.",
    "..........CWASBD..",
    "..Y......CWASBD...",
    ".YGO....CWASBD....",
    "..FGO..CWASBD.....",
    "...YGO.WWGGB......",
    "....YGFecGG.......",
    ".....WCcbGOO......",
    "....AS.GOO.GO.....",
    "...CA...O...GO....",
    "..AS.........OJ...",
    ".GY...............",
    "OJ................"
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  function sheen(rows, x, y, pos, slope, width, mapFn) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const d = (x + i) + (y + j) * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(c, d, x + i, y + j);
          if (nc) dot(x + i, y + j, nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(sword, 2, 2);
    const gp = pulse(t, 2, 12, 16, 28);
    if (gp > 0.25) {
      dot(9, 13, gp > 0.65 ? "W" : "i");
      dot(10, 13, "e");
      dot(9, 14, "i");
    }
    if (t >= 10 && t <= 34) {
      const k = (t - 10) / 24;
      sheen(sword, 2, 2, -9 + k * 23, -1.0, 2.2, (c, d) => {
        if (c === "J" || c === "a" || c === "b" || c === "c") return null;
        return d < 1.1 ? "W" : "F";
      });
    }
    if (t >= 28 && t <= 40) {
      shine(18, 2, pulse(t, 28, 33, 35, 40) > 0.6 ? 1 : 0, "W");
    }
    return canvas;
  };
})();
return holysword_8bit;
},
function(){
const darkblade_8bit = (() => {
  // 魔剣　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#bd1734", P: "#ff7f7d", R: "#f33743", W: "#ffffff", d: "#2c2938",
    g: "#413e52", h: "#8b43d6", l: "#c47dff", m: "#5f5d74", p: "#32194f",
    s: "#86869e", v: "#5a2896", x: "#f0d4ff"
  };

  const sword = [
    "...............ll.",
    "..............mml.",
    ".............mggp.",
    "...........g.ghdp.",
    "............ggvdp.",
    "..........ggmldp..",
    ".........g.gmhdp..",
    "........g.ggvdp...",
    ".......ggmldpp....",
    "..sm..g.gvhdp.....",
    "...sm.ggmhdp......",
    "....sggvddp.......",
    ".....dRRsg........",
    "....gmEERsm.......",
    "...gm...ggsm......",
    "..gd.....dgg......",
    ".sR...............",
    "md................"
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const tx = (t >= 18 && t <= 26 && t % 2 === 0) ? 1 : (t >= 34 && t <= 38 && t % 2 === 1 ? -1 : 0);
    paint(sword, 2 + tx, 2);
    const runes = [[10,12],[12,10],[14,8],[16,6]];
    for (let i = 0; i < runes.length; i++) {
      const [rx, ry] = runes[i];
      const wave = Math.sin((t * 2 * Math.PI / 48) - i * 1.1);
      dot(rx + tx, ry, wave > 0.55 ? "x" : wave > 0.05 ? "l" : wave > -0.45 ? "h" : "v");
    }
    const gp = pulse(t, 6, 12, 14, 22) + pulse(t, 30, 34, 36, 42);
    if (gp > 0.25) {
      dot(8 + tx, 14, gp > 0.6 ? "W" : "P");
      dot(9 + tx, 14, "P");
    }
    return canvas;
  };
})();
return darkblade_8bit;
},
function(){
const odachi_8bit = (() => {
  // 大太刀　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", G: "#ffc523", J: "#ad531d",
    O: "#d97a12", S: "#788eb7", W: "#ffffff", Y: "#ffed76", d: "#2c2938",
    g: "#413e52"
  };

  const odachi = [
    "..................W",
    ".................CW",
    "................CWS",
    "...............CWSB",
    "..............CWSB.",
    ".............CWASB.",
    "............CWASB..",
    "...........CWASB...",
    "..........CWASB....",
    ".........CWASB.....",
    "....G...CWASB......",
    "....OG.CWASB.......",
    ".....GYCWAB........",
    ".....dOGYO.........",
    "....dAd.GO.........",
    "...dgd...J.........",
    "..dAd..............",
    ".dgd...............",
    "GO................."
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 22 || y >= 22) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const dy = Math.sin(t * Math.PI / 24) > 0.45 ? -1 : 0;
    paint(odachi, 2, 2 + dy);
    if (t >= 6 && t <= 34) {
      const k = (t - 6) / 28;
      const sx = Math.round(9 + k * 11);
      const sy = Math.round(14 - k * 12 + Math.sin(k * Math.PI) * 0.9);
      dot(sx, sy + dy, "W");
      dot(sx - 1, sy + 1 + dy, "C");
      if (k > 0.85) shine(20, 2 + dy, 1, "W");
    }
    return canvas;
  };
})();
return odachi_8bit;
},
function(){
const halberd_8bit = (() => {
  // ハルバード　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", G: "#ffc523",
    S: "#788eb7", W: "#ffffff", f: "#d6995b", n: "#5c3322", t: "#b06e3c",
    u: "#844b2b"
  };

  const base = [
    "..................S",
    ".................AB",
    "................CSB",
    ".........AS....CSB.",
    "........ACAB..CWSB.",
    ".......ACAAASCSB...",
    ".......ACASSBBBD...",
    ".......ACASSGBBBB..",
    ".......ACAAftSSBBSD",
    ".......ACAftuB..SAB",
    "........Aftu.......",
    "........ftu........",
    ".......ftu.........",
    "......ftu..........",
    ".....ftu...........",
    "....ftu............",
    "...ftu.............",
    "..Atn..............",
    ".AB................"
  ];

  const lift = [
    ".................S.",
    "................AB.",
    "...............CSB.",
    "........AS....CSB..",
    ".......ACAB..CWSB..",
    "......ACAAASCSB....",
    "......ACASSBBBD....",
    "......ACASSGBBBB...",
    "......ACAAftSSBBSD.",
    "......ACAftuB..SAB.",
    ".......Aftu........",
    ".......ftu.........",
    "......ftu..........",
    ".....ftu...........",
    "....ftu............",
    "...ftu.............",
    "..ftu..............",
    ".Atn...............",
    ".AB................"
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 22 || y >= 22) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const up = pulse(t, 4, 18, 24, 38) > 0.45;
    paint(up ? lift : base, 2, 2);
    if (t >= 12 && t <= 23) {
      shine(up ? 10 : 11, 6, t >= 16 && t <= 19 ? 1 : 0, "W");
    }
    if (t >= 26 && t <= 36) {
      shine(up ? 19 : 20, 2, t >= 30 && t <= 32 ? 1 : 0, "W");
    }
    return canvas;
  };
})();
return halberd_8bit;
},
function(){
const battleaxe_8bit = (() => {
  // 戦斧　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", S: "#788eb7",
    W: "#ffffff", f: "#d6995b", n: "#5c3322", s: "#86869e", t: "#b06e3c",
    u: "#844b2b"
  };

  const base = [
    ".............SS..",
    "........S...fAWS.",
    ".......SAs..AABWC",
    "........AABASAAWS",
    ".........ASDBACWB",
    ".........fDSBACWB",
    "........ftuDSACWB",
    ".......ftu.ASACWB",
    "......ftu..ACAWB.",
    ".....unu...ACCWB.",
    "....unu....CCWS..",
    "...unu......CS...",
    "..unu............",
    ".Atn.............",
    "ABn..............",
    "BB..............."
  ];

  const lift = [
    "............SS...",
    ".......S...fAWS..",
    "......SAs..AABWC.",
    ".......AABASAAWS.",
    "........ASDBACWB.",
    "........fDSBACWB.",
    ".......ftuDSACWB.",
    "......ftu.ASACWB.",
    ".....ftu..ACAWB..",
    "....unu...ACCWB..",
    "...unu....CCWS...",
    "...unu.....CS....",
    "..unu............",
    ".Atn.............",
    "ABn..............",
    "BB..............."
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 20 || y >= 20) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const up = pulse(t, 4, 16, 22, 34) > 0.45;
    paint(up ? lift : base, 2, 2);
    if (t >= 10 && t <= 28) {
      const k = (t - 10) / 18;
      const sx = Math.round((up ? 16 : 17) + Math.sin(k * Math.PI) * 1.4 - k * 1.6);
      const sy = Math.round(3 + k * 9);
      dot(sx, sy, "W");
      if (k > 0.35 && k < 0.65) shine(sx, sy, 1, "W");
    }
    return canvas;
  };
})();
return battleaxe_8bit;
},
function(){
const greataxe_8bit = (() => {
  // 両手大斧　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", F: "#fffbd0", G: "#ffc523",
    O: "#d97a12", S: "#788eb7", T: "#f79f2a", W: "#ffffff", Y: "#ffed76",
    d: "#2c2938", g: "#413e52", m: "#5f5d74", s: "#86869e"
  };

  const axe = [
    "..................S",
    ".....SSS.........AB",
    "...SSACCCB......mAB",
    "..SSCCCAASB....mgAB",
    "..SCCCAAASB...mgdB.",
    ".SCCCAAASBB..mgdB..",
    ".SWWCAAASBsmmgdB...",
    "..SWCCAAAsGBgd.....",
    "..SSCCAAAssBBd.....",
    "...SSCCAmgBGBSS....",
    "....SCAmgdBSSSAAB..",
    ".....AmgdBSSAACCSB.",
    "......mgdBSACCCCWSB",
    ".....mgdB.SACCCWWB.",
    "....mgdB..ACCCCWWB.",
    "...mgdB...CCCCWSB..",
    "..mgdB.....CCWSB...",
    ".FYgd.......SSB....",
    "GYTO..............."
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 22 || y >= 22) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function sheen(rows, x, y, pos, slope, width, mapFn) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const d = (x + i) + (y + j) * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(c, d, x + i, y + j);
          if (nc) dot(x + i, y + j, nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const dy = Math.sin(t * Math.PI / 24) > 0.45 ? -1 : 0;
    paint(axe, 2, 2 + dy);
    if (t >= 4 && t <= 22) {
      const k = (t - 4) / 18;
      sheen(axe, 2, 2 + dy, 4 + k * 11, 0.35, 1.8, (c, d, x, y) => {
        if (x + y > 22 || c === "G" || c === "Y" || c === "F" || c === "O" || c === "T" || c === "m" || c === "g" || c === "d") return null;
        return d < 0.9 ? "W" : "C";
      });
    }
    if (t >= 24 && t <= 42) {
      const k = (t - 24) / 18;
      sheen(axe, 2, 2 + dy, 13 + k * 11, 0.35, 1.8, (c, d, x, y) => {
        if (x + y < 23 || c === "G" || c === "Y" || c === "F" || c === "O" || c === "T" || c === "m" || c === "g" || c === "d") return null;
        return d < 0.9 ? "W" : "C";
      });
    }
    return canvas;
  };
})();
return greataxe_8bit;
}
]);
