window.pixelBatch("2551-8bit",[
function(){
const ninjagarb_8bit = (() => {
  // 忍び装束　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#161730", d: "#22284f", m: "#323f75", l: "#4b5fa3", h: "#7189cc",
    s: "#abc4e5", g: "#daeefe", w: "#fffefb",
    p: "#4d0f24", q: "#7a1536", r: "#bd1734", R: "#f33743", P: "#ff7f7d",
    o: "#ffc7c2"
  };

  const upper = [
    "......dddddd......",
    "....ddldkdkmdd....",
    "...dlllkgskmmmd...",
    "..dlhhdkhghkmmmd..",
    ".dlhhlddgsgddmmmd.",
    ".dhlmmdmdgmdmmmmd.",
    "dlhldmmmdkdmmmdmmd",
    "dlPlddmmmmmmmmddPd",
    "dPRRd.dmmdmmmmdRRd",
    "dPoRd.dmmdmmmmdoRd",
    ".drr..dmmdmmmmdrr.",
    "......dPPoRRRPd...",
    "......dRRrrrrRd...",
    "......dqqqrrqqd...",
    "......dmmd.dmmd...",
    ".....dllmd.dmmdd..",
    ".....dmmkd.dkmmd..",
    "......dkkd.dkkd..."
  ];

  const tailRows = [
    "..dRd...dRd..",
    ".dPRd...dRRd.",
    ".dRPd...drPd.",
    "dPRd.....dRRd",
    ".drd......drd"
  ];

  const mailPts = [
    [8, 2], [10, 2], [9, 3], [8, 4], [10, 4], [9, 5]
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(ox + i, oy + j, row[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const w = Math.sin(t * Math.PI / 24);

    paint(upper, 2, 2);

    // 襟元の鎖編みを走る淡い光
    const sheenX = 6 + (t % 36) * 0.35;
    for (const [mx, my] of mailPts) {
      const d = Math.abs((mx + my * 0.5) - sheenX);
      if (d < 1.2) dot(mx, my, d < 0.6 ? "w" : "g");
    }

    // 風になびく赤い腰帯の垂れ端
    for (let j = 0; j < tailRows.length; j++) {
      const dx = Math.round(Math.pow(j / (tailRows.length - 1), 1.25) * w * 1.4);
      const row = tailRows[j];
      for (let i = 0; i < row.length; i++) dot(4 + i + dx, 14 + j, row[i]);
    }

    // 鎖編みの小さなきらめき
    if (t >= 10 && t < 18) {
      dot(10, 4, "w");
      if (t >= 12 && t < 16) {
        dot(9, 4, "g");
        dot(11, 4, "g");
        dot(10, 3, "g");
      }
    }
    return canvas;
  };
})();
return ninjagarb_8bit;
},
function(){
const cybervisor_8bit = (() => {
  // サイバーバイザー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#241c38", d: "#35314e", m: "#505478", s: "#788eb7", b: "#abc4e5",
    g: "#daeefe", w: "#fffefb",
    t: "#0f7291", c: "#18a9c9", n: "#38dcf5", l: "#99f4ff", e: "#e0ffff"
  };

  const base = [
    ".........bbbbbb...",
    "......bbgwwwwwwgb.",
    "....bgwwbbbbbbbgws",
    ".dddssmmgggggggmsk",
    "dkkmmmsstcllcntmsk",
    "dkkmmmdttclcccnctk",
    "dkkkmmmsnnccclcntk",
    ".dddd...tncccctnt.",
    ".........tntddntt.",
    "..........kk..kk.."
  ];

  // 走査光を流す水色レンズ領域
  const lensMask = [
    "........lllllll...",
    "........ccccccccc.",
    "........ccccccccc.",
    ".........ccccccc..",
    "..........ccccc..."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 0.85);
    const ox = 2, oy = 6 + dy;

    for (let j = 0; j < base.length; j++) {
      const row = base[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(ox + i, oy + j, 1, 1);
        }
      }
    }

    // レンズ内を左から右へ流れる細い走査光
    const sx = 8 + ((t * 0.34) % 10);
    for (let j = 0; j < lensMask.length; j++) {
      const row = lensMask[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const d = Math.abs((i + j * 0.25) - sx);
        if (d < 1.1) {
          ctx.fillStyle = d < 0.5 ? palette.w : palette.e;
          ctx.fillRect(ox + i, oy + 4 + j, 1, 1);
        }
      }
    }

    // 側面LEDの点滅
    ctx.fillStyle = (t % 24) < 12 ? palette.e : palette.c;
    ctx.fillRect(ox + 5, oy + 4, 1, 1);
    ctx.fillStyle = (t % 24) < 12 ? palette.n : palette.t;
    ctx.fillRect(ox + 5, oy + 5, 1, 1);

    // 右端のハイライト瞬き
    if (t >= 30 && t < 38) {
      ctx.fillStyle = palette.w;
      ctx.fillRect(ox + 16, oy + 4, 1, 1);
      if (t >= 32 && t < 36) {
        ctx.fillRect(ox + 15, oy + 4, 1, 1);
        ctx.fillRect(ox + 17, oy + 4, 1, 1);
        ctx.fillRect(ox + 16, oy + 3, 1, 1);
        ctx.fillRect(ox + 16, oy + 5, 1, 1);
      }
    }
    return canvas;
  };
})();
return cybervisor_8bit;
},
function(){
const spacehelmet_8bit = (() => {
  // 宇宙ヘルメット　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    w: "#fffefb", a: "#e6ecf7", b: "#c3cde6", s: "#8996ba", m: "#5b668c", d: "#35314e",
    k: "#201729",
    y: "#fffbd0", l: "#ffed76", g: "#ffc523", o: "#f79f2a", j: "#d97a12", u: "#ad531d",
    r: "#f33743", R: "#7a1536",
    G: "#6cf09b", L: "#c4ffd6", e: "#045740", q: "#072e29"
  };

  const helmet = [
    ".....aaaaabbb.....",
    "...awwwaaaabbbb...",
    "..aawwaaaabbblls..",
    ".aawwaaabddllggls.",
    ".aawwaabdyygggggm.",
    "aaawaaabdyyggggom.",
    "aaabbbmbdygggggom.",
    "aaabqbmbdggggooom.",
    "aaabGbmbdggooooom.",
    "aaabbbmbdgooojjum.",
    "aabbbbmbdgoojuujs.",
    ".abbbbsbdoojjuus..",
    ".aRrrssssddjujms..",
    "..arrRssmmmmmmm...",
    "...addddddddddm...",
    "...dkkkkkkkkkkd...",
    "....dddddddddd...."
  ];

  const visorMask = [
    "..........ll......",
    ".........ggggl....",
    "........ggggggo...",
    "........ggggggo...",
    "........ggggooo...",
    "........ggooooo...",
    "........gooojju...",
    "........goojjuj...",
    ".........ojjju...."
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 2, oy = 2;

    for (let j = 0; j < helmet.length; j++) {
      const row = helmet[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(ox + i, oy + j, row[i]);
      }
    }

    // バイザーを渡る白い光の帯
    const pos = 10 + ((t * 0.42) % 18);
    for (let j = 0; j < visorMask.length; j++) {
      const row = visorMask[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const d = Math.abs((i + j * 0.75) - pos);
        if (d < 1.15) dot(ox + i, oy + 2 + j, d < 0.55 ? "w" : "y");
      }
    }

    // 側面の丸い緑灯が点滅
    const blink = (t % 24) < 12;
    dot(ox + 4, oy + 7, blink ? "L" : "G");
    dot(ox + 5, oy + 7, blink ? "G" : "e");
    dot(ox + 4, oy + 8, blink ? "G" : "e");
    dot(ox + 5, oy + 8, blink ? "G" : "q");

    if (t >= 12 && t < 20) {
      dot(ox + 12, oy + 5, "w");
      if (t >= 14 && t < 18) {
        dot(ox + 11, oy + 5, "y");
        dot(ox + 13, oy + 5, "y");
        dot(ox + 12, oy + 4, "y");
        dot(ox + 12, oy + 6, "y");
      }
    }
    return canvas;
  };
})();
return spacehelmet_8bit;
},
function(){
const irongauntlets_8bit = (() => {
  // 鉄のガントレット　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#201729", d: "#35314e", m: "#505478", s: "#788eb7", b: "#abc4e5", g: "#daeefe", w: "#fffefb",
    u: "#883b20", o: "#d97a12", y: "#ffc523", l: "#fffbd0"
  };

  // 重装籠手（奥）
  const far = [
    ".dsysssbssms...",
    "sbsobbmssbsms..",
    "sbsobsbssbsmdk.",
    "sbsobbssbmdk...",
    ".dsumdsddk....."
  ];

  // 重装籠手（手前・袖と縦の金縁）
  const near = [
    "..bbysbbggbg.",
    ".bggybbbggbs.",
    "bggygbbbbbsms",
    "bggygbsssssmd",
    ".ssogbmmmmdk.",
    "..dudm..dmk.."
  ];

  const fingersOpen = [
    "gbbm",
    "bsbm",
    "sbmd",
    "dmdk",
    ".k.."
  ];

  const fingersCurl = [
    "gbm.",
    "bsbm",
    "smd.",
    "dk..",
    "...."
  ];

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") {
          ctx.fillStyle = palette[row[i]];
          ctx.fillRect(ox + i, oy + j, 1, 1);
        }
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const curl = pulse(t, 12, 20, 26, 34) > 0.45;

    // 奥の籠手＋指
    paint(far, 2, 3);
    paint(fingersOpen, 14, 4);

    // 手前の籠手（指先が握るように少し曲がって戻る）
    paint(curl ? fingersCurl : fingersOpen, 16, 11);
    paint(near, 4, 10);

    // 鉄板を斜めに渡る光
    const pos = 4 + ((t * 0.5) % 18);
    for (let j = 0; j < near.length; j++) {
      const row = near[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "b" && ch !== "g" && ch !== "s") continue;
        const d = Math.abs((4 + i + j * 0.7) - pos);
        if (d < 1.05) {
          ctx.fillStyle = d < 0.5 ? palette.w : palette.g;
          ctx.fillRect(4 + i, 10 + j, 1, 1);
        }
      }
    }

    if (t >= 20 && t < 28) {
      ctx.fillStyle = palette.w;
      ctx.fillRect(14, 11, 1, 1);
      if (t >= 22 && t < 26) {
        ctx.fillRect(13, 11, 1, 1);
        ctx.fillRect(15, 11, 1, 1);
        ctx.fillRect(14, 10, 1, 1);
        ctx.fillRect(14, 12, 1, 1);
      }
    }
    return canvas;
  };
})();
return irongauntlets_8bit;
},
function(){
const ironboots_8bit = (() => {
  // 鉄のブーツ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#26243b", d: "#35314e", m: "#505478", s: "#788eb7", b: "#abc4e5", g: "#daeefe", w: "#fffefb",
    l: "#5c2a1e", o: "#8a4224", t: "#e08e4a", y: "#ffc523"
  };

  const far = [
    ".bsssm...",
    ".smsss...",
    ".tlytt...",
    ".smsss...",
    ".tlytt...",
    ".smsss...",
    ".ssssmdd.",
    ".ssbsssmm",
    "smmsssmdm",
    "kkkkkkkk."
  ];

  const nearFlat = [
    ".gbbbs...",
    ".bgbms...",
    ".tyytt...",
    ".bgbms...",
    ".tyytt...",
    ".bbssms..",
    ".bbbsbbm.",
    ".bbgbbbsm",
    "bmmbbsssm",
    "dkkkkkkk."
  ];

  const nearLift = [
    ".gbbbs...",
    ".bgbms...",
    ".tyytt...",
    ".bgbms...",
    ".tyytt...",
    ".bbssmm..",
    ".bbbssbmm",
    "bggbbskkm",
    "bmmbkk...",
    "dkkk....."
  ];

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") {
          ctx.fillStyle = palette[row[i]];
          ctx.fillRect(ox + i, oy + j, 1, 1);
        }
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const lift = pulse(t, 6, 14, 18, 26);
    const nearRows = lift > 0.4 ? nearLift : nearFlat;
    const ndy = lift > 0.55 ? -1 : 0;

    paint(far, 2, 3);
    paint(nearRows, 10, 9 + ndy);

    // すね当てを渡る光
    const pos = 10 + ((t * 0.45) % 16);
    for (let j = 0; j < 7; j++) {
      const row = nearRows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "b" && ch !== "g" && ch !== "s") continue;
        const d = Math.abs((10 + i + j * 0.8) - pos);
        if (d < 0.9) {
          ctx.fillStyle = d < 0.45 ? palette.w : palette.g;
          ctx.fillRect(10 + i, 9 + ndy + j, 1, 1);
        }
      }
    }

    if (t >= 28 && t < 36) {
      ctx.fillStyle = palette.w;
      ctx.fillRect(12, 10 + ndy, 1, 1);
      if (t >= 30 && t < 34) {
        ctx.fillRect(11, 10 + ndy, 1, 1);
        ctx.fillRect(13, 10 + ndy, 1, 1);
        ctx.fillRect(12, 9 + ndy, 1, 1);
        ctx.fillRect(12, 11 + ndy, 1, 1);
      }
    }
    return canvas;
  };
})();
return ironboots_8bit;
},
function(){
const wingedshoes_8bit = (() => {
  // 翼の靴　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    w: "#fffefb", a: "#e6ecf7", b: "#c3cde6", s: "#8996ba", m: "#5b668c",
    y: "#fffbd0", l: "#ffed76", g: "#ffc523", o: "#d97a12", u: "#ad531d"
  };

  // 青灰の縁取りで明るい背景からくっきり浮く白と金の靴
  const farShoe = [
    ".gggggm...",
    ".baabbgm..",
    ".baaabbsm.",
    ".baaaabbbm",
    "mllggggggo",
    ".uuuuuuuo."
  ];

  const nearShoe = [
    ".gggggm...",
    ".waawwgm..",
    ".waaawwsm.",
    ".waaawwwam",
    "mllggggggo",
    ".uuuuuuuo."
  ];

  const wingUp = [
    "sm...",
    "was..",
    "swbs.",
    ".wbs.",
    "..ms."
  ];

  const wingMid = [
    ".....",
    "sm...",
    "wabs.",
    "swwms",
    "..ms."
  ];

  const wingDown = [
    ".....",
    ".....",
    "swb..",
    "awbms",
    ".mms."
  ];

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") {
          ctx.fillStyle = palette[row[i]];
          ctx.fillRect(ox + i, oy + j, 1, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 36) + 36) % 36;
    const bob = Math.round(Math.sin(t * Math.PI / 18) * 1.1);
    const flap = Math.sin(t * Math.PI / 4.5);
    const wFar = flap > 0.35 ? wingUp : flap < -0.35 ? wingDown : wingMid;
    const wNear = flap > 0.35 ? wingDown : flap < -0.35 ? wingUp : wingMid;

    paint(wFar, 2, 3 + bob);
    paint(farShoe, 6, 5 + bob);
    paint(nearShoe, 9, 12 + bob);
    paint(wNear, 5, 9 + bob);

    if (t % 18 < 6) {
      ctx.fillStyle = palette.y;
      ctx.fillRect(18, 13 + bob, 1, 1);
    }
    if ((t + 9) % 18 < 5) {
      ctx.fillStyle = palette.w;
      ctx.fillRect(3, 2 + bob, 1, 1);
    }
    return canvas;
  };
})();
return wingedshoes_8bit;
},
function(){
const powerarmor_8bit = (() => {
  // パワードスーツ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#121d4a", d: "#1d3880", B: "#2661bf", b: "#389cf0", j: "#85daff",
    m: "#5b668c", s: "#8996ba", c: "#c3cde6", a: "#e6ecf7", w: "#fffefb",
    t: "#18a9c9", n: "#38dcf5", l: "#99f4ff", e: "#e0ffff"
  };

  const suit = [
    "..wwaa......aabb..",
    ".wBBbbkddddkBBbbs.",
    "wBBBBbkaaaakBBbbbs",
    "wBBBBsawwwwasbbbbs",
    "wBBccsawddwasbccbm",
    "wBBmcsawddwasbcssm",
    ".ssms.sBBBBss.ssm.",
    "......sBbbBss.....",
    "......kBddBsk.....",
    "......kBBBBsk.....",
    ".....dskddksmd....",
    ".....abmBBmabs....",
    ".....abmsBmass....",
    ".....acsmsscms....",
    ".....ss....ss....."
  ];

  // 白い装甲面のみを光が渡るマスク
  const whiteRows = [
    [2, 0], [3, 0], [4, 0], [5, 0], [12, 0], [13, 0],
    [1, 1], [7, 2], [8, 2], [9, 2], [10, 2],
    [7, 3], [8, 3], [9, 3], [10, 3], [11, 3],
    [3, 4], [4, 4], [12, 4], [13, 4],
    [5, 11], [6, 11], [11, 11], [12, 11],
    [5, 12], [6, 12], [11, 12], [12, 12]
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 2, oy = 3;

    for (let j = 0; j < suit.length; j++) {
      const row = suit[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(ox + i, oy + j, row[i]);
      }
    }

    // 白い装甲面を渡る光
    const pos = 3 + ((t * 0.65) % 24);
    for (const [wx, wy] of whiteRows) {
      const d = Math.abs((wx + wy * 0.6) - pos);
      if (d < 1.1) dot(ox + wx, oy + wy, d < 0.5 ? "w" : "e");
    }

    // 胸中央の青い円形発光炉の規則的な明滅
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);
    const outer = glow > 0.5 ? "n" : "b";
    const inner = glow > 0.65 ? "w" : glow > 0.35 ? "e" : "l";
    dot(ox + 8, oy + 4, outer); dot(ox + 9, oy + 4, outer);
    dot(ox + 8, oy + 5, outer); dot(ox + 9, oy + 5, outer);
    if (glow > 0.3) {
      dot(ox + 8, oy + 4, inner);
      dot(ox + 9, oy + 4, glow > 0.55 ? "e" : "l");
      dot(ox + 8, oy + 5, glow > 0.55 ? "e" : "l");
      dot(ox + 9, oy + 5, inner);
    }
    if (glow > 0.85) {
      dot(ox + 7, oy + 4, "l"); dot(ox + 10, oy + 4, "l");
      dot(ox + 8, oy + 3, "e"); dot(ox + 9, oy + 3, "e");
    }
    return canvas;
  };
})();
return powerarmor_8bit;
},
function(){
const jetpack_8bit = (() => {
  // ジェットパック　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#201729", d: "#35314e", m: "#505478", s: "#788eb7", b: "#abc4e5", g: "#daeefe", w: "#fffefb",
    p: "#4d0f24", q: "#7a1536", r: "#bd1734", R: "#f33743", P: "#ff7f7d", o: "#ffc7c2",
    S: "#121d4a", B: "#389cf0", n: "#38dcf5", e: "#e0ffff"
  };

  const body = [
    ".....Prr.....rrq...",
    "....oPRrq...oPRrq..",
    "..d.oPRRq..PoPRrq..",
    ".dmdgRRrq..goPRRq..",
    ".dkdgbsmd..wgbsmd..",
    ".dkdoRRRq.ggoRRRq..",
    "dsmkoPRRq.ggoPRRq..",
    ".dkdoRRrq.wgoRRrq..",
    ".dmdgbbsmdssgbsmd..",
    "..dkdmmdmndddmmd...",
    "...dkkdd.kddddk....",
    "...dddd...dddd....."
  ];

  const flTall = [
    "SenS",
    "BeeB",
    "SnnS",
    ".BB.",
    ".SS."
  ];

  const flShort = [
    "SenS",
    ".ee.",
    ".BB."
  ];

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") {
          ctx.fillStyle = palette[row[i]];
          ctx.fillRect(ox + i, oy + j, 1, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 36) + 36) % 36;
    const dy = Math.round(Math.sin(t * Math.PI / 6) * 0.6);
    const leftTall = (t % 6) < 3;
    const rightTall = ((t + 2) % 6) < 3;
    const ox = 2, oy = 3 + dy;

    paint(leftTall ? flTall : flShort, ox + 3, oy + 12);
    paint(rightTall ? flTall : flShort, ox + 10, oy + 12);
    paint(body, ox, oy);

    // 中央ランプの点滅
    ctx.fillStyle = (t % 12) < 6 ? palette.e : palette.n;
    ctx.fillRect(ox + 9, oy + 9, 1, 1);
    return canvas;
  };
})();
return jetpack_8bit;
},
function(){
const leathergloves_8bit = (() => {
  // 弓手の革手袋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#361a19", d: "#5c2a1e", m: "#8a4224", b: "#b86230", t: "#e08e4a", h: "#ffca82",
    g: "#ffc523", l: "#ffed76", w: "#fffefb"
  };

  // 指抜き革手袋（奥）
  const far = [
    ".dmmdbbbbbmd...",
    "dmymgbbbmmbbdk.",
    "dmymgbbbmmbkdk.",
    "dmmmdbbbmmbdd..",
    ".ddd.ddmbbmdk..",
    ".......dmmdk..."
  ];

  // 指抜き革手袋（手前・開いた親指と指先）
  const nearA = [
    ".mmdmtthhtmd...",
    "mmymgtthhtbbdk.",
    "mmymgtthhtbkdk.",
    "mmymgttbbtbbdk.",
    ".dmmddmtbttdk..",
    ".......dmttmk..",
    "........dmk...."
  ];

  const nearB = [
    ".mmdmtthhttmd..",
    "mmymgtthhtbbddk",
    "mmymgtthhtbkdk.",
    "mmymgttbbtbbdk.",
    ".dmmddmtbttddk.",
    ".......dmttmk..",
    ".........dmk..."
  ];

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") {
          ctx.fillStyle = palette[row[i]];
          ctx.fillRect(ox + i, oy + j, 1, 1);
        }
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const twitch = pulse(t, 14, 20, 24, 30) > 0.4;

    paint(far, 2, 3);
    paint(twitch ? nearB : nearA, 5, 11);

    // 真鍮バックルのきらめき
    if (t >= 26 && t < 36) {
      ctx.fillStyle = palette.w;
      ctx.fillRect(9, 13, 1, 1);
      if (t >= 28 && t < 34) {
        ctx.fillStyle = palette.l;
        ctx.fillRect(8, 13, 1, 1);
        ctx.fillRect(10, 13, 1, 1);
        ctx.fillRect(9, 12, 1, 1);
        ctx.fillRect(9, 14, 1, 1);
      }
    }
    if (t >= 6 && t < 14) {
      ctx.fillStyle = palette.l;
      ctx.fillRect(6, 5, 1, 1);
    }
    return canvas;
  };
})();
return leathergloves_8bit;
},
function(){
const redcape_8bit = (() => {
  // 勇者のマント　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#4d0f24", d: "#7a1536", r: "#bd1734", R: "#f33743", P: "#ff7f7d",
    u: "#883b20", o: "#f79f2a", g: "#ffc523", y: "#ffed76", w: "#fffefb"
  };

  const rows = [
    "...rrPPPPPPrr...",
    "..rPPdrrrrdPPr..",
    "..rgygoooogygr..",
    ".drgyrRRRRrgyrd.",
    ".drRrrRRrdrrRrd.",
    ".dRrrRrdRRdrRRr.",
    ".dRrrRrdRRdrRRr.",
    ".drRrdRdRRdrRrd.",
    "drrRrdRdrRdrRRrd",
    "drRRrdrdRRdrRRrd",
    "drRRrdrdRrdrrRrd",
    "dRRrrdrdrRdrrRrd",
    "dyyRRrRdrRrrRyyo",
    "oggfyyyyyyyyfggu",
    "uuoooggggggoouuu"
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI / 24;
    const ox = 3, oy = 3;

    for (let j = 0; j < rows.length; j++) {
      const k = Math.max(0, (j - 3) / (rows.length - 3));
      const dx = Math.round(k * k * Math.sin(ph - k * 2.1) * 1.45);
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(ox + i + dx, oy + j, row[i]);
      }
    }

    if (t >= 4 && t < 14) {
      const p = pulse(t, 4, 8, 9, 14);
      dot(ox + 3, oy + 2, "w");
      if (p > 0.45) {
        dot(ox + 2, oy + 2, "y");
        dot(ox + 4, oy + 2, "y");
        dot(ox + 3, oy + 1, "y");
        dot(ox + 3, oy + 3, "y");
      }
    }
    if (t >= 20 && t < 30) {
      const p = pulse(t, 20, 24, 25, 30);
      dot(ox + 12, oy + 2, "w");
      if (p > 0.45) {
        dot(ox + 11, oy + 2, "y");
        dot(ox + 13, oy + 2, "y");
        dot(ox + 12, oy + 1, "y");
        dot(ox + 12, oy + 3, "y");
      }
    }
    return canvas;
  };
})();
return redcape_8bit;
}
]);
