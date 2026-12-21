window.pixelBatch("2521-8bit",[
function(){
const steelchakram_8bit = (() => {
  // 鋼のチャクラム　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", S: "#788eb7",
    W: "#ffffff", b: "#2c62bd", c: "#4498eb", e: "#7fd4ff", z: "#182147"
  };

  const base = [
    ".....SSSSSSS......",
    "...SSCCCCCCAS.....",
    "..SSCCAAAAACCAB...",
    ".SWACSSDDSSACCAB..",
    ".SWACSD..SDACCAB..",
    "SWACSD....SBACCB..",
    "SWACSD....SBACCB..",
    "SWACSD....SBACCB..",
    "SWACSD....SBACCB..",
    "SWACSD....SBACCB..",
    ".SACSD....SBACCB..",
    ".SWCAz...DBACCB...",
    "..SWzcbcbzBACCB...",
    "..zcececezbACCB...",
    "...zcececzCCSB....",
    "....zzzzzSSSB....."
  ];

  const alt = [
    "......SSSSSSS.....",
    "....SSCCCCCCAS....",
    "...SSCCAAAAACCAB..",
    "..SWACSSDDSSACCAB.",
    ".SWACSD...SDACCAB.",
    ".SWACSD...SBACCB..",
    ".SWACSD...SBACCB..",
    "SWACSD....SBACCB..",
    "SWACSD....SBACCB..",
    "SWACSD....SBACCB..",
    ".SACSD....SBACCB..",
    ".SWCAz...DBACCB...",
    "..SWzcbcbzBACCB...",
    "..zcececezbACCB...",
    "...zcececzCCSB....",
    "....zzzzzSSSB....."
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
    paint(Math.sin(t * Math.PI / 24) > 0.45 ? alt : base, 2, 3);
    const a = t * 2 * Math.PI / 48 - 1.2;
    const gx = Math.round(10 + Math.cos(a) * 7.2);
    const gy = Math.round(11 + Math.sin(a) * 7.0);
    if (t % 3 !== 2) shine(gx, gy, t % 8 < 3 ? 1 : 0, "W");
    return canvas;
  };
})();
return steelchakram_8bit;
},
function(){
const woodboomerang_8bit = (() => {
  // 木のブーメラン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", F: "#fffbd0", O: "#d97a12", T: "#f79f2a",
    W: "#ffffff", Y: "#ffed76", f: "#d6995b", n: "#5c3322", t: "#b06e3c",
    u: "#844b2b"
  };

  const base = [
    ".fttt.............",
    "uftWWYY...........",
    ".utCCOTTO.........",
    "..nnuAAOTtt.......",
    "...nnuuuTTftY.....",
    ".....nnuuTTTYY....",
    "......nnuuTTnYY...",
    ".......nnuuTTnYY..",
    "........nnuuTTYY..",
    ".......nnuuTTnYY..",
    "......nnuuTTnYY...",
    ".....nnuAATTYY....",
    "...nnuuACCftY.....",
    "..nnuuOTTWWft.....",
    ".nnuutTYWWftt.....",
    "untffWWffttt......",
    ".ftttttffff......."
  ];

  const alt = [
    "fttt..............",
    "uftWWYY...........",
    ".utCCOTTO.........",
    "..nnuAAOTtt.......",
    "...nnuuuTTftY.....",
    ".....nnuuTTTYY....",
    "......nnuuTTnYY...",
    ".......nnuuTTnYY..",
    "........nnuuTTYY..",
    ".......nnuuTTnYY..",
    "......nnuuTTnYY...",
    ".....nnuAATTYY....",
    "...nnuuACCftY.....",
    "..nnuuOTTWWft.....",
    "..nnuutTYWWft.....",
    ".untffWWffttt.....",
    "..ftttttffff......"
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
    paint(Math.sin(t * Math.PI / 24) > 0.45 ? alt : base, 2, 2);
    if (t >= 8 && t <= 34) {
      const k = (t - 8) / 26;
      const sx = Math.round(5 + Math.sin(k * Math.PI) * 11);
      const sy = Math.round(4 + k * 14);
      dot(sx, sy, "F");
      if (k > 0.4 && k < 0.6) shine(sx, sy, 1, "W");
    }
    return canvas;
  };
})();
return woodboomerang_8bit;
},
function(){
const ironflail_8bit = (() => {
  // 鉄のフレイル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", G: "#ffc523",
    J: "#ad531d", O: "#d97a12", S: "#788eb7", W: "#ffffff", Y: "#ffed76",
    f: "#d6995b", n: "#5c3322", t: "#b06e3c", u: "#844b2b"
  };

  const handleBase = [
    ".........SC.",
    "........SB..",
    ".......ftu..",
    "......ftu...",
    ".....ftu....",
    "....ftu.....",
    "...ftu......",
    "..ftu.......",
    ".ftu........",
    "GYn.........",
    "OJ.........."
  ];

  const handleUp = [
    "........SC..",
    ".......SB...",
    "......ftu...",
    ".....ftu....",
    "....ftu.....",
    "....ftu.....",
    "...ftu......",
    "..ftu.......",
    ".ftu........",
    "GYn.........",
    "OJ.........."
  ];

  const ball = [
    "...D...",
    ".S.B.S.",
    ".BACDB.",
    "DBWCASD",
    ".DASBD.",
    ".B.D.B.",
    "...D..."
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
    const lift = Math.sin(t * Math.PI / 24);
    const up = lift > 0.4;
    paint(up ? handleUp : handleBase, 2, up ? 6 : 7);
    const hx = up ? 11 : 12, hy = up ? 7 : 8;
    const swing = Math.round(Math.sin((t - 8) * Math.PI / 24) * 1.6);
    const bx = Math.max(10, Math.min(13, 12 + swing));
    const by = up ? 11 : 12;
    dot(hx + 1, hy + 1, "C");
    dot(bx + 2, by - 2, "S");
    dot(bx + 3, by - 1, "A");
    paint(ball, bx, by);
    if (t >= 18 && t <= 26) shine(bx + 2, by + 2, 1, "W");
    return canvas;
  };
})();
return ironflail_8bit;
},
function(){
const foilrapier_8bit = (() => {
  // 細身のレイピア　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", S: "#788eb7",
    W: "#ffffff", b: "#2c62bd", c: "#4498eb", z: "#182147"
  };

  const rapier = [
    ".................S",
    "................AB",
    "...............ASB",
    "..............ASB.",
    ".............CSB..",
    "............CSB...",
    "...........CSB....",
    "..........CSB.....",
    ".........CSB......",
    "........CSB.......",
    "....SS.CSB........",
    "...ACWCSB.........",
    "..CSDCASB.........",
    "...SBCSB..........",
    "...bc.SA..........",
    "..zc...SA.........",
    ".AS...AS..........",
    "SB..SSB..........."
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
    const t = frame % 44;
    const d = pulse(t, 6, 12, 16, 28) > 0.45 ? 1 : 0;
    paint(rapier, 2 + d, 3 - d);
    if (t >= 10 && t <= 22) {
      shine(19 + d, 3 - d, t >= 15 && t <= 17 ? 1 : 0, "W");
    }
    return canvas;
  };
})();
return foilrapier_8bit;
},
function(){
const handcrossbow_8bit = (() => {
  // 片手クロスボウ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", E: "#bd1734", G: "#ffc523",
    O: "#d97a12", R: "#f33743", S: "#788eb7", W: "#ffffff", f: "#d6995b",
    n: "#5c3322", t: "#b06e3c", u: "#844b2b"
  };

  const bow = [
    ".........G.......",
    "........GGA......",
    ".........BAC.....",
    "..........BAC....",
    "...........BAC...",
    "............BAC..",
    "....SSSSSSSSBAS..",
    "...fttttttttfBA..",
    "..unnnnnnnnnnBA..",
    "..un..G..O..BAC..",
    ".un...GOO..BAC...",
    ".un.......BAC....",
    "un.......GGAC....",
    "uu......GGA......",
    ".........G......."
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
    const p = pulse(t, 4, 18, 26, 40) > 0.4 ? (pulse(t, 4, 18, 26, 40) > 0.8 ? 2 : 1) : 0;
    const sx = 9 - p;
    for (let y = 5; y <= 15; y++) {
      const u = Math.abs(y - 10) / 5;
      dot(Math.round(sx + u * (12 - sx)), y, "C");
    }
    paint(bow, 2, 3);
    const bx = 7 - p;
    dot(bx - 1, 9, "R"); dot(bx - 1, 10, "E");
    for (let x = bx; x <= bx + 9; x++) dot(x, 9, "f");
    dot(bx + 10, 8, "W"); dot(bx + 10, 9, "W"); dot(bx + 11, 9, "A"); dot(bx + 10, 10, "A");
    if (t >= 18 && t <= 28) shine(bx + 10, 9, t >= 22 && t <= 24 ? 1 : 0, "W");
    return canvas;
  };
})();
return handcrossbow_8bit;
},
function(){
const compositebow_8bit = (() => {
  // 合成弓　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", E: "#bd1734", F: "#fffbd0", G: "#ffc523", M: "#7a1536",
    O: "#d97a12", R: "#f33743", S: "#788eb7", W: "#ffffff", Y: "#ffed76",
    d: "#2c2938", g: "#413e52", m: "#5f5d74", s: "#86869e"
  };

  const bow = [
    "..G.......",
    ".YGG......",
    "OGFF......",
    "OGgsm.....",
    ".dggsm....",
    "..dggsm...",
    "...dGGF...",
    "....dOER..",
    "....dMER..",
    "....dERM..",
    "....dGGF..",
    "...dggsm..",
    "..dggsm...",
    ".dggsm....",
    "OGgsm.....",
    "OGFF......",
    ".YGG......",
    "..G......."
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
    const p = pulse(t, 4, 18, 26, 42);
    const pull = Math.round(p * 2.2);
    const tipX = 7;
    for (let y = 3; y <= 18; y++) {
      const frac = Math.abs(y - 10.5) / 7.5;
      const sx = Math.round((tipX - pull) + frac * pull);
      dot(sx, y, "W");
      dot(sx + 1, y, "S");
    }
    paint(bow, 6, 2);
    if (t >= 10 && t <= 26) shine(7, 3, t >= 17 && t <= 19 ? 1 : 0, "F");
    if (t >= 20 && t <= 36) shine(7, 18, t >= 27 && t <= 29 ? 1 : 0, "F");
    if (t >= 4 && t <= 24) dot(11, 8, "Y");
    return canvas;
  };
})();
return compositebow_8bit;
},
function(){
const magestaff_8bit = (() => {
  // 魔導士の杖　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fffbd0", G: "#ffc523", J: "#ad531d", O: "#d97a12", W: "#ffffff",
    Y: "#ffed76", a: "#233b7a", b: "#2c62bd", c: "#4498eb", e: "#7fd4ff",
    f: "#d6995b", i: "#ccf3ff", n: "#5c3322", t: "#b06e3c", u: "#844b2b"
  };

  const staff = [
    "............FG...e..",
    "...........FG...iWe.",
    "...........FG..iWeb.",
    "...........FGG.ecba.",
    "............FGOccaa.",
    "............YFOGOa..",
    "...........ftGG..GO.",
    "..........ftuO.GGO..",
    ".........ftu....OO..",
    "........ftu.........",
    ".......ftu..........",
    "......ftu...........",
    ".....ftu............",
    "....ftu.............",
    "...ftu..............",
    "..ftu...............",
    ".FYn................",
    "GYO.................",
    ".J.................."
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
    paint(staff, 2, 2);
    const gp = pulse(t, 4, 16, 22, 36);
    if (gp > 0.3) {
      dot(18, 4, gp > 0.7 ? "W" : "i");
      dot(19, 3, "e");
      dot(18, 5, "c");
      if (gp > 0.65) shine(18, 4, 1, "i");
    }
    if (t >= 12 && t <= 36) {
      const k = (t - 12) / 24;
      const mx = Math.round(14 + Math.sin(k * 4) * 1.1);
      const my = Math.round(5 - k * 3);
      if (k < 0.75) dot(mx, my, k > 0.4 ? "i" : "e");
      if (k > 0.25 && k < 0.55) dot(mx, my, "W");
    }
    return canvas;
  };
})();
return magestaff_8bit;
},
function(){
const magicwand_8bit = (() => {
  // 魔法のワンド　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fffbd0", G: "#ffc523", J: "#ad531d", K: "#ff52a8", O: "#d97a12",
    T: "#f79f2a", W: "#ffffff", Y: "#ffed76", d: "#2c2938", g: "#413e52",
    m: "#5f5d74", y: "#ffa6d4"
  };

  const base = [
    "..............G...",
    ".............GYY..",
    "..........OOGYGTO.",
    "...........YYYYTO.",
    "............GGTO..",
    "...........OGGTJO.",
    "..........dmOG..J.",
    ".........dmgG.....",
    "........dmg.......",
    ".......dmg........",
    "......dmg.........",
    ".....dmg..........",
    "....dmg...........",
    "...dmg............",
    "..dmg.............",
    ".FYd..............",
    "GYO..............."
  ];

  const alt = [
    ".............G....",
    "............GYY...",
    ".........OOGYGTO..",
    "..........YYYYTO..",
    "...........GGTO...",
    "..........OGGTJO..",
    ".........dmOG..J..",
    "........dmgG......",
    ".......dmg........",
    "......dmg.........",
    ".....dmg..........",
    "....dmg...........",
    "...dmg............",
    "..dmg.............",
    "..dmg.............",
    ".FYd..............",
    "GYO..............."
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
    const t = frame % 44;
    const altOn = Math.sin(t * Math.PI / 22) > 0.48;
    paint(altOn ? alt : base, 2, 3);
    const p = 0.5 + 0.5 * Math.cos(t * 2 * Math.PI / 44);
    const col = p > 0.65 ? "y" : "K";
    const sx = altOn ? 15 : 16;
    dot(sx - 4, 4, col);
    dot(sx + 4, 4, p > 0.4 ? "y" : "K");
    dot(sx + 3, 9, col);
    if (p > 0.5) shine(sx, 6, p > 0.8 ? 1 : 0, "W");
    return canvas;
  };
})();
return magicwand_8bit;
},
function(){
const grimoire_8bit = (() => {
  // 魔法書　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#bd1734", F: "#fffbd0", G: "#ffc523", M: "#7a1536", O: "#d97a12",
    R: "#f33743", W: "#ffffff", Y: "#ffed76"
  };

  const book = [
    ".........FFFFGG",
    "......FFRRRRGGM",
    "...FFRRRRRROGGM",
    "..FFOOEEEEEMGGM",
    ".EMFFEEEEEMMGGM",
    ".EMFFEGYYGEMGGM",
    ".GGGRGEEFEGMGGM",
    ".GGGRGEYFYEMYYM",
    ".EMMMGYFFYGMOOO",
    ".EMMMGEEFEGMOOO",
    ".EMMMMGYYGMMMYM",
    "..EMMMGGGGMMOOM",
    "..EMMMMMMMMOOOM",
    "..GGGOMMMMFFFFM",
    "...MMMOOYYYYYYM",
    "...MMMFFFFFFF..",
    "...MMYYYYYYY...",
    "...MFFFFFF....."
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
    const dy = Math.sin(t * Math.PI / 24) > 0.45 ? -1 : 0;
    paint(book, 4, 2 + dy);
    const gp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 48);
    if (gp > 0.25) {
      const col = gp > 0.8 ? "W" : gp > 0.55 ? "F" : "Y";
      shine(12, 9 + dy, gp > 0.72 ? 1 : 0, col);
      if (gp > 0.5) {
        dot(12, 7 + dy, col);
        dot(10, 11 + dy, col);
        dot(14, 11 + dy, col);
      }
    }
    return canvas;
  };
})();
return grimoire_8bit;
},
function(){
const magicorb_8bit = (() => {
  // 魔導オーブ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fffbd0", G: "#ffc523", O: "#d97a12", W: "#ffffff", Y: "#ffed76",
    h: "#8b43d6", l: "#c47dff", p: "#32194f", v: "#5a2896", x: "#f0d4ff"
  };

  const backRing = [
    "...........OFO...",
    "..........OFO....",
    "....YYYYGGGGGYY..",
    "..YGGFOO....GGGY.",
    ".GG..OO.......GGY",
    "GG..OO.........GG",
    "G..OO...........G",
    "...OO............",
    "..OO.............",
    "..OO.............",
    "..OO.............",
    "..OO.............",
    ".OO..............",
    ".OO.............."
  ];

  const orb = [
    "...pphpp...",
    "..ppxhhhp..",
    ".pWWxxhhvp.",
    "pxWWxxhlvvp",
    "phxxxlllvvp",
    "phhxlllpppp",
    "phhlllppppp",
    ".phvvvpppp.",
    ".ppvvvvppp.",
    "..ppppppp..",
    "...ppppp..."
  ];

  const frontRing = [
    ".........OO......",
    "........FOO......",
    ".......FOO.......",
    ".......OO........",
    "Y.....FOO......Y.",
    "GY...FOO......YG.",
    ".GG..OO......YGG.",
    "..GGGOOYYYYYGGG..",
    "...GGGGGGGGGGG...",
    ".....OOOGGOO.....",
    "....FOO..........",
    "...OOO..........."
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
    paint(backRing, 2, 3);
    paint(orb, 5, 5 + dy);
    const a = t * 2 * Math.PI / 48;
    for (let arm = 0; arm < 2; arm++) {
      for (let i = 1; i <= 3; i++) {
        const rad = a + arm * Math.PI + i * 0.7;
        const r = i * 1.25;
        dot(Math.round(10 + Math.cos(rad) * r), Math.round(10 + dy + Math.sin(rad) * r), i === 1 ? "W" : i === 2 ? "x" : "l");
      }
    }
    paint(frontRing, 2, 7);
    if (t >= 18 && t <= 28) dot(8, 8 + dy, "W");
    return canvas;
  };
})();
return magicorb_8bit;
}
]);
