window.pixelBatch("2571-8bit",[
function(){
const ancientgear_8bit = (() => {
  // 古代の歯車　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#4f2419", d: "#7a3b22", m: "#a85a2d", g: "#d68846", l: "#f5be76",
    n: "#0f7291", c: "#38dcf5", e: "#99f4ff", w: "#fffefb"
  };

  // 直交歯（8歯・太めの青銅輪）
  const gearA = [
    ".......ll.gg.......",
    ".......ll.gg.......",
    "..ll..llllgggg..g..",
    ".llgllggmmggmggmg..",
    "..llgmgcnncncgmmd..",
    "...lmgm..gg..gmd...",
    "...lmg..mggm..md...",
    "lllmgc..g..m..cmdmm",
    "llgmgm.m....m.mgmmd",
    "...gmm.d....d.gmd..",
    "ggmgcm.d....d.mcmdk",
    "ggmmdm..d..d..mmdkk",
    "...mmd..mddm..mdk..",
    "...mmmd..dd..mdkk..",
    "..gmgmdcnncncmdmk..",
    ".gmmgmmddkkddmmdkk.",
    "..mm..mmkkkkdd..k..",
    ".......kk.kk.......",
    ".......kk.kk......."
  ];

  // 少し回転した状態（約22.5度）
  const gearB = [
    ".....ll...gg.......",
    ".....llg..ggm......",
    "..l..llllggmgm..m..",
    ".llgllggmmggmmgm...",
    "..llgmgcnncncgmmd..",
    "...lmgm..gg..gmdk..",
    "..lmmg..mggm..mdk..",
    "llgmgc..g..m..cmdkk",
    "ggmmgm.m....m.mgmdk",
    "...gmm.d....d.gmd..",
    "mmmgcm.d....d.mcmdk",
    "kmmdm...d..d..mdkk.",
    "..mmdm..mddm..mmd..",
    "..gmmmd..dd..mddk..",
    ".gmmgmmcnncncmmdk..",
    "..mm.mmddkkddmmdkk.",
    "......mkk.kkk..k...",
    "......kk...kk......",
    "..................."
  ];

  // 内輪に彫られた古代紋様
  const runePts = [
    [7, 4], [11, 4], [14, 7], [14, 10], [11, 14], [7, 14], [5, 10], [5, 7]
  ];

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(ox + i, oy + j, 1, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const p = t < 18 ? t / 18 : t < 24 ? 1 : t < 42 ? 1 - (t - 24) / 18 : 0;
    const ox = 2, oy = 2;
    const turned = p > 0.35 && p < 0.85;
    paint(turned ? gearB : gearA, ox, oy);

    // 停止中に古代紋様が瞬く
    const glow = (t >= 18 && t < 28) || t >= 40;
    const flash = (t % 4) < 2;
    runePts.forEach(([rx, ry], i) => {
      ctx.fillStyle = glow
        ? (flash ? palette.w : palette.e)
        : ((i + Math.floor(t / 6)) % 3 === 0 ? palette.c : palette.n);
      ctx.fillRect(ox + rx, oy + ry, 1, 1);
    });
    return canvas;
  };
})();
return ancientgear_8bit;
},
function(){
const energycore_8bit = (() => {
  // エネルギーコア　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#141021", b: "#241c38", d: "#3b2e59", m: "#594582", s: "#886eb8",
    a: "#abc4e5", g: "#daeefe",
    q: "#1d3880", t: "#0f7291", c: "#18a9c9", n: "#38dcf5", l: "#99f4ff", e: "#e0ffff", w: "#fffefb"
  };

  // 球形フレーム（中央を開けて光核を見せる）
  const cage = [
    ".....ssmsmdm.....",
    "...ssammmdmddm...",
    "..saamddddddddd..",
    ".sgam..ddddd..db.",
    ".saa..k.....k..db",
    "sad..k.......k..b",
    "saa.k.........k.b",
    "aakkk.........kkk",
    "agkk...........kb",
    "aakkk.........kkk",
    "saa.k.........k.b",
    "sad..k.......k..k",
    ".sda..k.....k..kk",
    ".sdm..ddbbb..bbk.",
    "..sdmddbbbbbbkk..",
    "...ssddbbbbbbk...",
    ".....ddbbkkk....."
  ];

  const corners = [[4, 4], [12, 4], [12, 12], [4, 12]];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 2, oy = 2;
    const cx = 10, cy = 10;

    // 内部のシアン光核
    const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);
    for (let j = -5; j <= 5; j++) {
      for (let i = -5; i <= 5; i++) {
        const d = Math.hypot(i, j);
        if (d <= 5.4) {
          dot(cx + i, cy + j, d < 1.8 + pulse * 0.7 ? "e" : d < 3.4 ? "l" : d < 4.5 ? "n" : "c");
        }
      }
    }

    // 回転するエネルギー渦
    const a0 = t * Math.PI / 24;
    for (let k = 0; k < 3; k++) {
      const a = a0 + k * (Math.PI * 2 / 3);
      for (let r = 1; r <= 4; r++) {
        const sw = a + r * 0.25;
        dot(cx + Math.cos(sw) * r, cy + Math.sin(sw) * r, r < 3 ? "w" : "e");
      }
    }
    dot(cx, cy, "w");
    if (pulse > 0.65) {
      dot(cx - 1, cy, "e"); dot(cx + 1, cy, "e");
      dot(cx, cy - 1, "e"); dot(cx, cy + 1, "e");
    }

    // 外枠フレームを上描き
    for (let j = 0; j < cage.length; j++) {
      const row = cage[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(ox + i, oy + j, row[i]);
      }
    }

    // 金属角の反射きらめき
    const [gx, gy] = corners[Math.floor(t / 12) % 4];
    if ((t % 12) < 6) {
      dot(ox + gx, oy + gy, "w");
      if ((t % 12) >= 2 && (t % 12) <= 4) {
        dot(ox + gx - 1, oy + gy, "g");
        dot(ox + gx + 1, oy + gy, "g");
      }
    }
    return canvas;
  };
})();
return energycore_8bit;
},
function(){
const silveringot_8bit = (() => {
  // 銀の延べ棒　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#35314e", d: "#505478", s: "#788eb7", b: "#abc4e5", g: "#daeefe", w: "#fffefb"
  };

  const ingot = [
    "..........wggg....",
    "........wwggggb...",
    "......wwggsbbggb..",
    "....wwggssgdsbggd.",
    "..wwggssbgsggsbggd",
    ".wggssbgdsgdsgbgdk",
    ".sggsbggssggsbggkk",
    ".ssgsbggssgbggdkkk",
    "sssgbgggbgggdkkkkk",
    "dsssggggbggdkkkkkk",
    ".ddsssgbggdkkkkkk.",
    "..ddsssgbdkkkkk...",
    "...ddssgdkkkk.....",
    "....ddggkkk......."
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 2, oy = 4;
    const pos = 22 - ((t * 0.55) % 24);

    for (let j = 0; j < ingot.length; j++) {
      const row = ingot[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let out = ch;
        if (ch !== "k" && ch !== "d") {
          const d = Math.abs((i + j * 0.85) - pos);
          if (d < 0.7) out = "w";
          else if (d < 1.5) out = "g";
        }
        dot(ox + i, oy + j, out);
      }
    }

    // 手前の斜面と上面のきらめき
    if (t >= 18 && t < 28) {
      dot(ox + 6, oy + 8, "w");
      if (t >= 20 && t < 26) {
        dot(ox + 5, oy + 8, "g");
        dot(ox + 7, oy + 8, "g");
        dot(ox + 6, oy + 7, "g");
        dot(ox + 6, oy + 9, "g");
      }
    }
    if (t >= 30 && t < 38) {
      dot(ox + 12, oy + 2, "w");
    }
    return canvas;
  };
})();
return silveringot_8bit;
},
function(){
const ruby_8bit = (() => {
  // ルビー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#4d0f24", d: "#7a1536", r: "#bd1734", R: "#f33743", P: "#ff7f7d", L: "#ffc7c2", w: "#fffefb"
  };

  // 八角多面カットの輪郭と明るい中央テーブル
  const gem = [
    ".....PPPPPP.....",
    "...PPLLLLLLrr...",
    "..PLPrrrrrrLrr..",
    ".PLrPPPLLLPrRrr.",
    ".PLrPLLLLLPrRrk.",
    "PPrPLLLwLLPrRrrk",
    "PPrPLLwLLLPrRrrk",
    "PPrPLLLLLLPrRrrk",
    "PPrPRRRRRRPrRddk",
    "rrrPRRRRRRdrRddk",
    "rrrrRRRRRRddrddk",
    ".rRrdrrrrddrddk.",
    ".rrrdddddddddkk.",
    "..rrrdddddddkk..",
    "...rrddddddkk...",
    ".....kkkkkk....."
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 3, oy = 3;
    const pos = 3 + ((t * 0.58) % 24);

    for (let j = 0; j < gem.length; j++) {
      const row = gem[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let out = ch;
        const d = Math.abs((i + j * 0.72) - pos);
        if (ch !== "k" && d < 1.2) {
          out = d < 0.55 ? "w" : "L";
        }
        dot(ox + i, oy + j, out);
      }
    }

    if (t >= 10 && t < 24) {
      const sx = ox + 12, sy = oy + 2;
      dot(sx, sy, "w");
      if (t >= 13 && t < 21) {
        dot(sx - 1, sy, "w"); dot(sx + 1, sy, "w");
        dot(sx, sy - 1, "w"); dot(sx, sy + 1, "w");
      }
      if (t >= 15 && t < 19) {
        dot(sx - 2, sy, "L"); dot(sx + 2, sy, "L");
        dot(sx, sy - 2, "L"); dot(sx, sy + 2, "L");
      }
    }
    return canvas;
  };
})();
return ruby_8bit;
},
function(){
const sapphire_8bit = (() => {
  // サファイア　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#121d4a", d: "#1d3880", B: "#2661bf", b: "#389cf0", c: "#85daff", e: "#d4f5ff", w: "#fffefb"
  };

  const gem = [
    ".....ceec.....",
    "...cceeeccc...",
    "..ccceeeccBB..",
    ".ceecccccBBBB.",
    ".ccccwwccBBBB.",
    "ccccwwcccBBBBB",
    "cccdwweccBBBBk",
    "cccbcccceBBkkk",
    "cccbcccceBBkkk",
    "cccbccceeBBkkk",
    "cccbbeeeBBkkkk",
    ".ccddeeBBkkkk.",
    ".cddBBBBBkkkk.",
    "..ddBBBBkkkk..",
    "...dBBBkkkk...",
    "....BBkkkk....",
    ".....kkkk....."
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 4, oy = 2;
    const wy = ((15 - t * 0.45) % 16 + 16) % 16;

    for (let j = 0; j < gem.length; j++) {
      const row = gem[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if (ch !== "k" && Math.abs(j - wy) <= 1.2 && (i + j) % 2 === 0) {
          ch = Math.abs(j - wy) < 0.55 ? "e" : "c";
        }
        dot(ox + i, oy + j, ch);
      }
    }

    // 上部の角がきらりと白く光る
    if (t >= 18 && t < 30) {
      const sx = ox + 7, sy = oy + 1;
      dot(sx, sy, "w");
      if (t >= 21 && t < 27) {
        dot(sx - 1, sy, "w"); dot(sx + 1, sy, "w");
        dot(sx, sy - 1, "w"); dot(sx, sy + 1, "w");
      }
    }
    return canvas;
  };
})();
return sapphire_8bit;
},
function(){
const amethyst_8bit = (() => {
  // アメジスト　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#26113d", d: "#4a1d75", v: "#7a2eb8", l: "#ae5beb", m: "#dc9eff", e: "#f5dcff", w: "#fffefb"
  };

  const gem = [
    ".......w.......",
    "......mwl......",
    ".....mewll.....",
    "....meewlll....",
    "...meeewllll...",
    "..meeewelllll..",
    ".mmmewweelllll.",
    "mmeewweeeellllk",
    "evvdeeeeeelkkkk",
    ".vvddeeeelkkkk.",
    "..vvdeeeekkkk..",
    "...vvdeekkkk...",
    "....vdeekkk....",
    ".....vdkkk.....",
    "......vkk......",
    ".......k......."
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 3, oy = 3;
    const pos = 3 + ((t * 0.56) % 24);

    for (let j = 0; j < gem.length; j++) {
      const row = gem[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let out = ch;
        const d = Math.abs((i + j * 0.75) - pos);
        if (ch !== "k" && d < 1.2) {
          out = d < 0.55 ? "w" : "e";
        }
        dot(ox + i, oy + j, out);
      }
    }

    // 上の頂点に灯る小さな星光
    if (t >= 14 && t < 26) {
      const sx = ox + 7, sy = oy;
      dot(sx, sy, "w");
      if (t >= 17 && t < 23) {
        dot(sx - 1, sy, "e"); dot(sx + 1, sy, "e");
        dot(sx, sy - 1, "e"); dot(sx, sy + 1, "e");
      }
    }
    return canvas;
  };
})();
return amethyst_8bit;
},
function(){
const demonhorn_8bit = (() => {
  // 魔族の角　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#141021", b: "#241c38", q: "#4d0f24", d: "#7a1536", r: "#bd1734", R: "#f33743", P: "#ff7f7d"
  };

  const horn = [
    "..............kk",
    ".............kbk",
    "...........kkbkk",
    ".........kqqkbk.",
    ".......kqdqkbkk.",
    "......kRdqqbkk..",
    ".....rRdqdqkk...",
    "....rRdqqbk.....",
    "...PRdrqqbk.....",
    "..PRdddrqk......",
    ".PRdrddqbk......",
    ".Prrqdqk........",
    "Prdrqqqk........",
    "rRdqbbq.........",
    "rRqqqqr.........",
    ".rdrrrd.........",
    "..drrd.........."
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const tilt = Math.sin(t * Math.PI / 24);
    const dx = tilt > 0.65 ? 1 : 0;
    const dy = tilt < -0.65 ? 1 : 0;
    const ox = 2 + dx, oy = 2 + dy;

    for (let j = 0; j < horn.length; j++) {
      const row = horn[j];
      const flex = j < 7 && tilt < -0.5 ? -1 : 0;
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") {
          const px = ox + i + flex;
          const py = oy + j;
          if (px >= 1 && px <= 20 && py >= 1 && py <= 20) dot(px, py, row[i]);
        }
      }
    }

    // ねじれた稜線を走る鈍い赤光
    const s = (t * 0.9) % 44;
    if (s < 32) {
      const p = s / 32;
      const u = 1 - p;
      const rx = u * u * 4 + 2 * u * p * 6 + p * p * 16;
      const ry = u * u * 16 + 2 * u * p * 6 + p * p * 3;
      const px = Math.max(1, Math.min(20, Math.round(rx) + dx));
      const py = Math.max(1, Math.min(20, Math.round(ry) + dy));
      dot(px, py, "P");
      if (px + 1 <= 20) dot(px + 1, py, "R");
    }
    return canvas;
  };
})();
return demonhorn_8bit;
},
function(){
const slimegel_8bit = (() => {
  // スライムゼリー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#0a435c", d: "#0f7291", m: "#18a9c9", n: "#38dcf5", c: "#99f4ff", e: "#e0ffff", w: "#fffefb"
  };

  const baseGel = [
    ".......nnm.......",
    "......nnnmd......",
    ".....nwnnmmd.....",
    "....nnwnnmmmd....",
    "...mmwnnnmmmdd...",
    "..mmmwnnnmmmddd..",
    ".mmmmmmnnmmmdddk.",
    "mmmmmmmmmmmmdddk.",
    "mmmeemmmmmmddddk.",
    "mmmccmmmmmmdddkk.",
    ".mccccccccccddkk.",
    "..cccceecccddkk..",
    "...kdcccmcdkdk...",
    ".....kkkkkkk....."
  ];

  const wideGel = [
    "........nm........",
    "......nnwnmd......",
    ".....nnwnnmmd.....",
    "...mmmwnnnmmmdd...",
    "..mmmmwnnnmmmddd..",
    ".mmmmmmnnmmmmdddk.",
    "mmmmmmmmmmmmmddddk",
    "mmmmeemmmmmmmddddk",
    "mmmccmmmmmmmmdddk.",
    ".mmccccccccmdddkk.",
    "..cccceeccccddkk..",
    "...kdcccccckdkk...",
    ".....kkkkkkkk....."
  ];

  const tallGel = [
    "......nnm......",
    ".....nnnmd.....",
    "....nwnnmmd....",
    "...nnwnnmmmd...",
    "...mmwnnmmmd...",
    "..mmmwnnnmmdd..",
    ".mmmmmmnnmmddk.",
    ".mmmmmmmmmmdkk.",
    "mmmeemmmmmmddkk",
    "mmmccmmmmmmddkk",
    "mmmccmmmmmmddkk",
    ".mccccccccddkk.",
    "..cccceecccddk.",
    "...kdcccmmcdk..",
    "....kkkkkkk...."
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const s = Math.sin(t * Math.PI / 12);
    const rows = s > 0.45 ? wideGel : s < -0.45 ? tallGel : baseGel;
    const ox = s > 0.45 ? 2 : s < -0.45 ? 3 : 2;
    const oy = 18 - rows.length;

    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(ox + i, oy + j, row[i]);
      }
    }

    // 気泡がわずかに浮く
    const b1y = oy + Math.floor(rows.length * 0.56) + (Math.sin(t * Math.PI / 24) > 0.4 ? -1 : 0);
    const b2y = oy + Math.floor(rows.length * 0.72) + (Math.cos(t * Math.PI / 24) > 0.4 ? -1 : 0);
    dot(ox + 5, b1y, "w"); dot(ox + 6, b1y, "e");
    dot(ox + 5, b1y + 1, "e");
    dot(ox + 9, b2y, "w"); dot(ox + 10, b2y, "c");
    return canvas;
  };
})();
return slimegel_8bit;
},
function(){
const griffinclaw_8bit = (() => {
  // 怪鳥の鉤爪　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#141021", d: "#241c38", u: "#6e5c4a", m: "#9c8669",
    b: "#cfb893", i: "#eddcb9", c: "#fff6e0",
    s: "#abc4e5", g: "#daeefe", w: "#fffefb"
  };

  const claw = [
    ".......bbmmmmu....",
    ".....cciiibmmmuu..",
    "....ciiiiibmmuuud.",
    "...ciiiibmmmuudkk.",
    "..ciiiibmmssgddk..",
    ".ciiibmmmgk.sdkk..",
    ".ciibmmmku...ddk..",
    "cibmmmumk.....dkk.",
    "ciimmumk.......dkk",
    "ciimmmk........dkk",
    "cibmmk..........kk",
    ".biuk............k",
    "..uu.............."
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const tilt = Math.sin(t * Math.PI / 24);
    const dy = tilt > 0.65 ? -1 : tilt < -0.65 ? 1 : 0;
    const ox = 2, oy = 5 + dy;

    for (let j = 0; j < claw.length; j++) {
      const row = claw[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(ox + i, oy + j, row[i]);
      }
    }

    // 湾曲した鋭い内縁を白い光が走る
    if (t < 28) {
      const p = t / 28;
      const u = 1 - p;
      const gx = ox + u * u * 5 + 2 * u * p * 11 + p * p * 17;
      const gy = oy + u * u * 9 + 2 * u * p * 2 + p * p * 11;
      dot(gx, gy, "w");
      if (gx - 1 >= 1) dot(gx - 1, gy, "g");
    }
    if (t >= 26 && t < 36) {
      dot(ox + 17, oy + 11, "w");
      if (t >= 28 && t < 34) {
        dot(ox + 16, oy + 11, "g");
        dot(ox + 17, oy + 10, "g");
      }
    }
    return canvas;
  };
})();
return griffinclaw_8bit;
},
function(){
const silkthread_8bit = (() => {
  // 魔法の絹糸　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#4d281c", d: "#7d4426", m: "#b06934", o: "#db9a58", l: "#f7cf8e",
    s: "#5b668c", b: "#8996ba", a: "#c3cde6", g: "#e6ecf7", w: "#fffefb",
    p: "#ffa8c4", c: "#99f4ff", y: "#fffbd0"
  };

  const spool = [
    "...llllooooom..",
    "..llooookkoomm.",
    ".llooookkooommd",
    ".oommmmmmmdddd.",
    "..mmddddddkkk..",
    "..swgggaaabbbs.",
    "..swwaaagggbbs.",
    "..swwgggaaabbs.",
    "..swgggaaaabbs.",
    "..swwaaagggbbs.",
    "..swwgggaaabbs.",
    "..sbgggaaabbbs.",
    "..oommmmmmmdd..",
    ".lloooommmdddk.",
    ".oommmmddddkk..",
    "..mmmddddkk...."
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const tilt = Math.sin(t * Math.PI / 24);
    const ox = 3, oy = 3;
    const bandY = 8 + Math.sin(t * Math.PI / 24) * 3.0;
    const rain = ["p", "y", "c"];

    for (let j = 0; j < spool.length; j++) {
      const row = spool[j];
      const shift = tilt > 0.55 ? (j < 8 ? 1 : 0) : tilt < -0.55 ? (j < 8 ? -1 : 0) : 0;
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if (j >= 5 && j <= 11 && (ch === "w" || ch === "g" || ch === "a" || ch === "b")) {
          const d = Math.abs(j - bandY);
          if (d < 1.2 && (i + j) % 2 === 0) ch = rain[(Math.floor(i / 3) + Math.floor(d)) % 3];
        }
        dot(ox + i + shift, oy + j, ch);
      }
    }

    if (t >= 12 && t < 22) {
      const sx = ox + 5, sy = oy + 7;
      dot(sx, sy, "w");
      if (t >= 14 && t < 20) {
        dot(sx - 1, sy, "y"); dot(sx + 1, sy, "c");
        dot(sx, sy - 1, "p"); dot(sx, sy + 1, "w");
      }
    }
    return canvas;
  };
})();
return silkthread_8bit;
}
]);
