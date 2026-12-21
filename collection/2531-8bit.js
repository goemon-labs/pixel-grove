window.pixelBatch("2531-8bit",[
function(){
const magicgun_8bit = (() => {
  // 魔導銃　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", F: "#fffbd0", G: "#ffc523", J: "#ad531d", O: "#d97a12",
    W: "#ffffff", Y: "#ffed76", c: "#4498eb", d: "#2c2938", e: "#7fd4ff",
    g: "#413e52", i: "#ccf3ff", m: "#5f5d74", n: "#5c3322", s: "#86869e",
    t: "#b06e3c", u: "#844b2b"
  };

  const gun = [
    ".FFF..............",
    "..GGGsGssGGGsGGGGG",
    "...GGYYYYYYYYGGGYY",
    "...GGmYGiiGmOGmGGG",
    "...ggmYWiieGOmgGGG",
    "...ggmYieccGOmgOOO",
    "...ddmYGccGdOdOJJJ",
    "...dddddddddddOJJJ",
    "...tuun...G.G.JJJ.",
    "..ttuun...YGG.....",
    "..ttuun...GO......",
    "..ttuun...........",
    ".tttuun...........",
    ".GGGOO............",
    "GFYGOO............",
    ".GOOJ............."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(gun, 2, 3);
    const gp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 48);
    if (gp > 0.25) {
      const col = gp > 0.72 ? "W" : gp > 0.45 ? "i" : "e";
      dot(9, 7, "W");
      dot(10, 7, col);
      dot(10, 6, col);
    }
    if (t >= 10 && t <= 30) {
      const bx = 11 + Math.round((t - 10) * 0.4);
      dot(bx, 5, "W");
      dot(bx + 1, 6, "C");
    }
    return canvas;
  };
})();
return magicgun_8bit;
},
function(){
const beamblade_8bit = (() => {
  // ビームブレード　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", W: "#ffffff", b: "#2c62bd",
    c: "#4498eb", d: "#2c2938", e: "#7fd4ff", g: "#413e52", i: "#ccf3ff",
    m: "#5f5d74"
  };

  const beam = [
    "...........ii",
    "..........iWi",
    ".........beWb",
    "........beWcb",
    ".......beWcb.",
    "......beWcb..",
    ".....beWcb...",
    "....beWcb....",
    "...beWcb.....",
    "..beWcb......",
    ".beWcb.......",
    "beWcb........",
    ".ecb........."
  ];

  const hilt = [
    ".....CA.",
    "....WCAB",
    "...dWAB.",
    "..dmdg..",
    ".dmdg...",
    "AAdg....",
    "Agg.....",
    ".g......"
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
    const t = frame % 36;
    paint(beam, 7, 2);
    const flk = t % 3 === 0 ? 1 : 0;
    const pe = Math.sin(t * 2 * Math.PI / 18);
    for (let i = 0; i <= 10; i++) {
      const bx = 8 + i, by = 13 - i;
      dot(bx, by, "W");
      if (flk && i > 1 && i < 10) dot(bx, by + 1, "i");
      if (Math.sin(i * 1.1 + t * 0.9) > 0.65) {
        dot(bx - 1, by - 1, pe > 0 ? "i" : "e");
        dot(bx + 1, by + 1, pe > 0 ? "e" : "c");
      }
    }
    paint(hilt, 2, 12);
    if (t % 6 < 3) shine(19, 3, t % 6 === 1 ? 1 : 0, "W");
    return canvas;
  };
})();
return beamblade_8bit;
},
function(){
const plasmarifle_8bit = (() => {
  // プラズマライフル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", S: "#788eb7", T: "#f79f2a",
    W: "#ffffff", Y: "#ffed76", d: "#2c2938", g: "#413e52", m: "#5f5d74",
    o: "#ff641f", s: "#86869e"
  };

  const rifle = [
    "....CCCCC.........",
    "...BBBBBBB........",
    "..WWWWWWWWWW..ssss",
    "..CCCCdoooooCCmmmm",
    ".sAAAAdYYYYYAAmmmm",
    "ssAAAASoooooSSgggg",
    "mmSSSSddddddddgggg",
    "mmgggggggggggg....",
    "ggdddddddddddd....",
    "gg.dg..g..........",
    "g..dg..g..........",
    "...dggg...........",
    "...dg.............",
    "...dd............."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const dy = Math.sin(t * Math.PI / 24) > 0.45 ? -1 : 0;
    paint(rifle, 2, 4 + dy);
    for (let i = 0; i < 4; i++) {
      const cx = 9 + i;
      const ph = ((t / 48) * 4 - i + 4) % 4;
      const br = ph < 1.1;
      dot(cx, 7 + dy, br ? "Y" : "o");
      dot(cx, 8 + dy, br ? "W" : "T");
      dot(cx, 9 + dy, br ? "Y" : "o");
    }
    return canvas;
  };
})();
return plasmarifle_8bit;
},
function(){
const laserpistol_8bit = (() => {
  // レーザーピストル　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", E: "#bd1734", M: "#7a1536",
    P: "#ff7f7d", R: "#f33743", S: "#788eb7", W: "#ffffff", d: "#2c2938",
    g: "#413e52", m: "#5f5d74"
  };

  const pistol = [
    "..WWWWWWWWWWW...",
    ".CCRRCCCCCCCRR..",
    "CAAMRRRRRRMAARRR",
    "AAAAAAAAAAAAAEER",
    ".SSSSSSSSSSSSSS.",
    ".BBBBBBBBBBB....",
    ".mgBBB..B.......",
    ".mgBBBBBB.......",
    ".mddd...........",
    ".mddd...........",
    ".mddd...........",
    ".mddd...........",
    ".mddd...........",
    "..ddd..........."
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
    const t = frame % 40;
    paint(pistol, 2, 3);
    if (t >= 4 && t <= 26) {
      sheen(pistol, 2, 3, 2 + (t - 4) * 0.72, 0.35, 1.5, (c, d) => {
        if (c !== "C" && c !== "A" && c !== "S") return null;
        return d < 0.8 ? "W" : "C";
      });
    }
    const gp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 20);
    const col = gp > 0.72 ? "W" : gp > 0.4 ? "P" : "R";
    for (let x = 6; x <= 11; x++) dot(x, 5, gp > 0.85 && x > 7 && x < 10 ? "W" : col);
    dot(17, 5, col); dot(17, 6, col);
    if (gp > 0.8) shine(17, 5, 1, "P");
    return canvas;
  };
})();
return laserpistol_8bit;
},
function(){
const railgun_8bit = (() => {
  // レールガン　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", S: "#788eb7", W: "#ffffff", b: "#2c62bd",
    c: "#4498eb", d: "#2c2938", e: "#7fd4ff", g: "#413e52", i: "#ccf3ff",
    m: "#5f5d74", s: "#86869e", z: "#182147"
  };

  const gun = [
    "...AAAA............",
    "...BBBB............",
    "sssssss.sSssSssSssS",
    "mmmmmmmmgSggSggSggS",
    "mmmzmzmm.gggggggggg",
    "gggzgzgg...........",
    "gggzgzgggBbbBbbBbbB",
    "gggggggggBmmBmmBmmB",
    "dddddddddBddBddBddB",
    "...ddd.............",
    "...ddd.............",
    "...ddd............."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    paint(gun, 2, 5);
    const lit = Math.min(4, Math.floor(t / 8) + (t < 8 ? 0 : 1));
    for (let i = 0; i < lit && i < 4; i++) {
      const bx = 4 + i * 2;
      const col = i === lit - 1 ? "i" : "e";
      dot(bx, 9, i === 3 ? "W" : col);
      dot(bx, 10, "c");
    }
    if (t >= 34 && t <= 50) {
      const sx = 11 + Math.round((t - 34) * 0.58);
      dot(sx, 10, "W");
      dot(sx - 1, 10, "e");
      dot(sx + 1, 10, "i");
    }
    return canvas;
  };
})();
return railgun_8bit;
},
function(){
const stunbaton_8bit = (() => {
  // スタンバトン　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", S: "#788eb7", W: "#ffffff",
    c: "#4498eb", d: "#2c2938", e: "#7fd4ff", g: "#413e52", i: "#ccf3ff",
    m: "#5f5d74", s: "#86869e"
  };

  const baton = [
    "...............B..",
    "..............SB..",
    ".............AS...",
    "............AS..B.",
    "...........AS..SB.",
    "..........ssg.AS..",
    ".........smg.AS...",
    "........WsmgAS....",
    ".......WCASg......",
    "......WCAS........",
    ".....WCAS.........",
    "....ssAS..........",
    "...smgd...........",
    "..dmdg............",
    ".dmdg.............",
    "AAdg..............",
    "Agg...............",
    ".g................"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    paint(baton, 2, 2);
    const s = t % 6;
    const pts = s < 2 ? [[17,3],[18,4],[18,5]] : s < 4 ? [[16,4],[17,5],[19,5]] : [[17,4],[18,3],[19,6]];
    for (let i = 0; i < pts.length; i++) {
      dot(pts[i][0], pts[i][1], i % 2 === 0 ? "W" : "i");
    }
    if (s === 1 || s === 4) dot(18, 4, "e");
    dot(10, 10, t % 12 < 6 ? "i" : "c");
    return canvas;
  };
})();
return stunbaton_8bit;
},
function(){
const energyshield_8bit = (() => {
  // エネルギーシールド　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", S: "#788eb7", W: "#ffffff", b: "#2c62bd",
    c: "#4498eb", e: "#7fd4ff", i: "#ccf3ff"
  };

  const shield = [
    "..bbbbbbbbbbbb..",
    ".biiiiiiiiiiiib.",
    ".bib.beb..bebib.",
    "biieeeeeeeeeeiib",
    "bib..beb..beb.ib",
    "bibbbeeebbeebbcb",
    "bcccccccccccccbb",
    "bcb.eWWWWWWecbcb",
    ".cb.CAAAeWWecbc.",
    ".cb.CSSSeWWecbc.",
    ".ccbbbbbeecbcc..",
    "..cccccccccccc..",
    "..bcb..bc..bcb..",
    "...cb..bc..bc...",
    "...cccbbbbccc...",
    "....cccccccc....",
    ".....cb..bc.....",
    "......cccc......"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(shield, 3, 2);
    const waveY = 19 - Math.round((t / 48) * 16);
    for (let j = 0; j < shield.length; j++) {
      const y = 2 + j;
      if (Math.abs(y - waveY) > 1) continue;
      const row = shield[j];
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === "e" || c === "c" || c === "i") {
          dot(3 + i, y, y === waveY ? "W" : "i");
        }
      }
    }
    if (t % 12 < 6) dot(10, 10, "W");
    return canvas;
  };
})();
return energyshield_8bit;
},
function(){
const flamethrower_8bit = (() => {
  // 火炎放射器　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", E: "#bd1734", G: "#ffc523", M: "#7a1536", O: "#d97a12",
    P: "#ff7f7d", R: "#f33743", S: "#788eb7", W: "#ffffff", Y: "#ffed76",
    b: "#2c62bd", c: "#4498eb", d: "#2c2938", e: "#7fd4ff", g: "#413e52",
    i: "#ccf3ff", m: "#5f5d74", s: "#86869e"
  };

  const gun = [
    "..gggggg.....AAA",
    "ssYYYYggsssssAAA",
    "mmGGGGmmmmmmmmdm",
    "ggOOOOggggggg...",
    "ddOOdd..d.......",
    "mdPPSSPP.d......",
    "mdRRSRRR.d......",
    "mdEESEEEdd......",
    "d.MMMSMMd.......",
    "...dmmmd........",
    "....ddd........."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const vib = t % 4 === 0 ? 1 : 0;
    paint(gun, 2, 5 + vib);
    const sw = Math.round(Math.sin(t * 2 * Math.PI / 18) * 0.9);
    dot(18, 6 + vib, "b");
    dot(19, 6 + vib, "c");
    dot(20, 6 + vib + sw, "W");
    dot(19, 5 + vib + sw, "e");
    dot(20, 5 + vib + sw, "i");
    dot(19, 7 + vib, "b");
    return canvas;
  };
})();
return flamethrower_8bit;
},
function(){
const rocketlauncher_8bit = (() => {
  // ロケットランチャー　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", E: "#bd1734", G: "#ffc523", O: "#d97a12",
    P: "#ff7f7d", Q: "#233326", R: "#f33743", S: "#788eb7", W: "#ffffff",
    X: "#3b5737", Y: "#ffed76", Z: "#5b8248", d: "#2c2938", g: "#413e52",
    m: "#5f5d74", s: "#86869e"
  };

  const bazooka = [
    ".....mmmPP.........",
    ".....gggPR.........",
    ".....gggER.....m...",
    "ZZ.ZZgggZZZYYZmWW..",
    "ZZZZsZZZZZZYYZmCCC.",
    "XXXXsXXXXXXGGXdAAA.",
    "QQQQsQQQQQQOOXdSSS.",
    "QQQQ.ggd..ggd..m...",
    "Q....ggd..ggd......",
    ".....ggd..ggd......",
    ".....gd...gd......."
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
    const t = frame % 44;
    const dy = Math.sin(t * Math.PI / 22) > 0.45 ? -1 : 0;
    paint(bazooka, 2, 6 + dy);
    if (t % 22 < 11) {
      dot(11, 6 + dy, "W");
      dot(11, 7 + dy, "P");
      dot(11, 8 + dy, "R");
    }
    if (t >= 14 && t <= 22) shine(20, 10 + dy, 0, "W");
    return canvas;
  };
})();
return rocketlauncher_8bit;
},
function(){
const throwingknife_8bit = (() => {
  // 投げナイフ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", E: "#bd1734",
    M: "#7a1536", P: "#ff7f7d", R: "#f33743", S: "#788eb7", W: "#ffffff"
  };

  const base = [
    "........SSSSSS...",
    ".SA....CCCCCCCC..",
    "SAAPMPMWWWWWWWWAS",
    "S..BRMRSAABBBBBAD",
    "SAAEMEMSSSSSSSSB.",
    ".BB....BBBBBBBB..",
    "........DDDDDD..."
  ];

  const alt = [
    "........SSSSSS...",
    ".SA....CCCCCCCC..",
    "SAAPMPMWWWWWWWAS.",
    "S..BRMRSAABBBBBAD",
    "SAAEMEMSSSSSSSSB.",
    ".BB....BBBBBBBB..",
    "........DDDDDD..."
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
    const t = frame % 40;
    const w = Math.sin(t * Math.PI / 10) * pulse(t, 2, 8, 22, 30);
    const altOn = Math.abs(w) > 0.48;
    paint(altOn ? alt : base, 2, altOn ? 6 : 7);
    if (t >= 10 && t <= 26) {
      const kx = 10 + Math.round((t - 10) * 0.5);
      dot(kx, altOn ? 8 : 9, "W");
      dot(kx - 1, altOn ? 9 : 10, "C");
      if (kx >= 17) shine(18, altOn ? 9 : 10, 1, "W");
    }
    return canvas;
  };
})();
return throwingknife_8bit;
}
]);
