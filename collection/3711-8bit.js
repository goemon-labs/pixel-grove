window.pixelBatch("3711-8bit",[
function(){
const mandolin_8bit = (() => {
  // マンドリン 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#2a1a18", t: "#421614", d: "#5e2a16", m: "#944822", o: "#ce7638", y: "#f4b666",
    c: "#d8c298", g: "#f2cc6c", s: "#bac4da", W: "#fffff6"
  };

  const body = [
    "..............kY..",
    ".............kgk..",
    "............kmk...",
    "...........kmk....",
    "..........kmk.....",
    ".........kmk......",
    "........kmk.......",
    ".....ooomk........",
    "...oyyoymk........",
    "..oyyyyokoo.......",
    ".oyyokktmmo.......",
    ".oyyokkmymmd......",
    ".ooymttymcmd......",
    "..oymmmmcmcd......",
    "..ommmmcmcd.......",
    "...oddmccd........",
    "....ddddd........."
  ];

  // 配色キーの整理（Yはyと同じ）
  P.Y = P.y;

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 24) + 24) % 24;
    const ox = 2, oy = 3;

    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, row[i]);
    }
    // 8本の細い弦のきらめき
    const strPts = [[13, 2], [11, 4], [9, 6], [7, 8], [6, 9], [5, 10]];
    const hi = Math.floor(t / 4) % strPts.length;
    for (let i = 0; i < strPts.length; i++) {
      const [sx, sy] = strPts[i];
      px(ox + sx, oy + sy, i === hi ? "W" : "s");
    }
    // 丸い胴体を斜めに滑る白い光沢
    const sh = Math.floor((t / 24) * 5);
    const sPts = [[3, 9], [4, 10], [5, 11], [6, 12], [7, 13]];
    const [gx, gy] = sPts[sh % sPts.length];
    px(ox + gx, oy + gy, "W");
    return canvas;
  };
})();
return mandolin_8bit;
},
function(){
const sitar_8bit = (() => {
  // シタール 12fps・30コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#622e16", m: "#a45624", o: "#d8863a", y: "#f8c674",
    c: "#eee0c0", g: "#cea236", G: "#ffe880", s: "#bac4da", W: "#fffff8", k: "#926230"
  };

  const body = [
    "..............dkg.",
    ".............dcgd.",
    "............dkck..",
    "...........dkg....",
    "..........dckd....",
    ".........dkc......",
    "........dkg.......",
    ".......dkc........",
    "...ooo.kg.........",
    "..oyyyomd.........",
    ".oyyyoomd.........",
    ".oyyyoomdd........",
    ".ommmomdd.........",
    "..ommmdd..........",
    "..ddddd..........."
  ];

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 30) + 30) % 30;
    const ox = 2, oy = 3;

    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, row[i]);
    }
    // 糸巻きの突起
    px(ox + 16, oy + 0, "g");
    px(ox + 16, oy + 2, "k");
    px(ox + 14, oy + 4, "g");
    px(ox + 11, oy + 2, "d");
    // 長い銀弦の細かい震え
    const pts = [[13, 2], [11, 4], [9, 6], [7, 8], [5, 10]];
    const hi = Math.floor(t / 3) % pts.length;
    for (let i = 0; i < pts.length; i++) {
      const [sx, sy] = pts[i];
      px(ox + sx, oy + sy, i === hi ? "W" : "s");
    }
    // 丸い共鳴胴の象嵌模様に沿う金の光
    const ring = [[2, 10], [3, 9], [5, 9], [6, 11], [5, 12], [3, 12]];
    const gi = Math.floor((t / 30) * ring.length) % ring.length;
    px(ox + ring[gi][0], oy + ring[gi][1], "G");
    px(ox + ring[(gi + 1) % ring.length][0], oy + ring[(gi + 1) % ring.length][1], "g");
    return canvas;
  };
})();
return sitar_8bit;
},
function(){
const balalaika_8bit = (() => {
  // バラライカ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#42241a", d: "#724228", m: "#925e2e", o: "#ce9856", y: "#eec680", Y: "#ffe8ae",
    s: "#d6deee", W: "#fffff8", r: "#c23630"
  };

  const body = [
    "...............kk.",
    "..............kdk.",
    ".............kdk..",
    "............kdk...",
    "...........kdk....",
    "..........kdk.....",
    ".........kdk......",
    ".....YY.kdk.......",
    "...Yyyykkd........",
    "..Yyyykkyk........",
    ".Yyyyoyyo.........",
    ".koyoyyom.........",
    "..kkoyyomd........",
    "...kkyyomd........",
    "....kkyomd........",
    ".....kkmmd........",
    "......kdd........."
  ];

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 24) + 24) % 24;
    const ox = 2, oy = 3;

    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, row[i]);
    }
    px(ox + 1, oy + 11, "r");
    // 3本の弦を軽快に弾いて光が走る
    const hi = Math.floor(t / 3) % 8;
    const hit = (t % 12) < 5;
    const vib = hit && (t % 2 === 0) ? 1 : 0;
    const pts = [[14, 1], [12, 3], [10, 5], [8, 7], [6, 9], [5, 10], [4, 11]];
    for (let i = 0; i < pts.length; i++) {
      const [sx, sy] = pts[i];
      const off = (i >= 3 && i <= 5) ? vib : 0;
      px(ox + sx + off, oy + sy, i === hi ? "W" : "s");
    }
    px(ox + 6, oy + 9, "k");
    return canvas;
  };
})();
return balalaika_8bit;
},
function(){
const lute_8bit = (() => {
  // 吟遊詩人のリュート 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#4a261a", d: "#66361a", m: "#a4602c", o: "#d6924c", y: "#f8ca7e",
    r: "#d8b26c", g: "#fff0ac", s: "#d6dcec", W: "#fffff8"
  };

  const body = [
    "............ddkkk.",
    "...........dmdmmd.",
    "..........dmd..kd.",
    ".........dmd......",
    "........dmd.......",
    "....yy.dmd........",
    "..yyyyodm.........",
    ".yyyooromd........",
    ".yyoorrrod........",
    "yyooorromd........",
    "yoooomomdd........",
    "oommmmmdd.........",
    ".ommmmdd..........",
    "..ddddd..........."
  ];

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 24) + 24) % 24;
    const ox = 2, oy = 4;

    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, row[i]);
    }
    // 糸巻き頭の細かい突起
    px(ox + 15, oy + 2, "o");
    px(ox + 16, oy + 1, "m");
    // 透かし彫り響孔の縁のやわらかな光
    const glow = Math.sin((t / 24) * Math.PI * 2) > 0;
    px(ox + 5, oy + 7, glow ? "g" : "r");
    px(ox + 6, oy + 8, glow ? "g" : "r");
    // 並んだ弦がやさしく波打つ
    const wave = Math.floor(t / 4) % 5;
    const pts = [[10, 3], [8, 5], [6, 7], [4, 9], [3, 10]];
    for (let i = 0; i < pts.length; i++) {
      const [sx, sy] = pts[i];
      px(ox + sx, oy + sy, i === wave ? "W" : "s");
    }
    return canvas;
  };
})();
return lute_8bit;
},
function(){
const erhu_8bit = (() => {
  // 二胡 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#281e26", d: "#48363e", g: "#725c66",
    s: "#907656", S: "#d6bc92", c: "#f4e0b8",
    w: "#92562a", Y: "#ce8a46", y: "#f4c67c",
    r: "#c23438", I: "#d8deec", W: "#fffffa"
  };

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const bowShift = Math.round(Math.sin((t / 32) * Math.PI * 2) * 2.2);
    const sway = Math.round(Math.sin((t / 32) * Math.PI * 2) * 0.6);
    const sx = 6 + sway;

    // 細長い黒檀の棹と上部の糸巻き
    for (let y = 2; y <= 18; y++) {
      px(sx, y, y % 4 === 0 ? "d" : "k");
      px(sx + 1, y, "d");
    }
    // 糸巻き（左向き）
    px(sx - 2, 3, "g"); px(sx - 1, 3, "d");
    px(sx - 2, 5, "g"); px(sx - 1, 5, "d");
    px(sx - 1, 2, "k"); px(sx + 1, 2, "g");

    // 2本の銀弦
    for (let y = 3; y <= 15; y++) px(sx + 2, y, "I");

    // 蛇革模様の六角形の共鳴胴
    const box = [
      "..SS..",
      ".ScSS.",
      "SSsSSs",
      ".sSSs.",
      "..ss.."
    ];
    for (let j = 0; j < box.length; j++) {
      for (let i = 0; i < box[j].length; i++) px(sx - 2 + i, 13 + j, box[j][i]);
    }
    // 赤い飾り
    px(sx + 2, 11, "r");
    // 下の台座
    for (let x = sx - 2; x <= sx + 3; x++) px(x, 18, "k");
    for (let x = sx - 1; x <= sx + 2; x++) px(x, 19, "d");

    // 右向きの白い馬尾の弓が左右に往復
    const bx = 5 + bowShift;
    for (let i = 0; i < 12; i++) {
      px(bx + i, 12, i === 0 || i === 11 ? "y" : (i === 1 ? "w" : "Y"));
      px(bx + i, 13, "W");
    }
    px(bx + 11, 14, "Y");
    return canvas;
  };
})();
return erhu_8bit;
},
function(){
const oboe_8bit = (() => {
  // オーボエ 12fps・28コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1a1a28", d: "#303248", l: "#525676",
    s: "#8894b2", S: "#cedaee", W: "#ffffff",
    c: "#b07a44", C: "#e8bc74", r: "#ba2e34"
  };

  const body = [
    ".................C.",
    "................rc.",
    "...............dl..",
    "..............dk...",
    ".............dlk...",
    "............dkk....",
    "...........dlk.....",
    "..........dkk......",
    ".........dlk.......",
    "........dkk........",
    ".......dlk.........",
    "......dkk..........",
    ".....dlk...........",
    "....dkk............",
    "...dld.............",
    "..dlkk.............",
    ".dkkk..............",
    "..dk..............."
  ];

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 28) + 28) % 28;
    const ox = 2, oy = 2;

    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, row[i]);
    }
    // 繊細な銀キー群が上から下へ順に開閉
    const keys = [
      [13, 4], [12, 5], [10, 7], [9, 8], [7, 10], [6, 11], [4, 13]
    ];
    const active = Math.floor(t / 4) % keys.length;
    for (let i = 0; i < keys.length; i++) {
      const [kx, ky] = keys[i];
      px(ox + kx, oy + ky, i === active ? "W" : (i % 2 === 0 ? "S" : "s"));
    }
    // 黒い管体を滑る白い光沢
    const sheen = Math.floor((t / 28) * 10);
    const sx = ox + 4 + sheen;
    const sy = oy + 14 - sheen;
    if (sx >= ox + 3 && sx <= ox + 14) px(sx, sy, "W");
    return canvas;
  };
})();
return oboe_8bit;
},
function(){
const bassoon_8bit = (() => {
  // ファゴット 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#5e1e1a", r: "#9a3626", R: "#ce5c38", o: "#f49866",
    s: "#7e8aa6", S: "#cedaee", W: "#fffffc", c: "#caeeff", g: "#e8c686"
  };

  const body = [
    ".SS.........",
    ".RRo........",
    ".Rrd....SS..",
    ".Rrd...s..S.",
    ".Rrd..Rrd.s.",
    ".Rrd..Rrd...",
    ".Rrd.SRrd...",
    ".Rrd.RrrS...",
    ".Rrd.Rrrd...",
    ".RrdSRrrd...",
    ".oRrdRrrd...",
    ".Rrd.Rrrd...",
    ".RrdSRrrd...",
    ".oRrSRrrd...",
    ".Rrd.Rrrd...",
    "..SSsSSS....",
    "..ssSsss...."
  ];

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const ox = 6, oy = 3;

    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, row[i]);
    }
    // 吹き口の小さな先端
    px(ox + 10, oy + 4, "g");
    // 銀のキーが順にきらっと動く
    const keys = [[4, 6], [8, 7], [4, 9], [4, 12], [4, 13]];
    const act = Math.floor(t / 6) % keys.length;
    for (let i = 0; i < keys.length; i++) {
      const [kx, ky] = keys[i];
      px(ox + kx, oy + ky, i === act ? "W" : "S");
    }
    // 上端からふわりと揺れる淡い音の粒
    const ny = oy - 1 - ((t % 16) >= 8 ? 1 : 0);
    const nx = ox + 2 + ((t % 32) < 16 ? 0 : 1);
    px(nx, ny, (t % 8) < 4 ? "W" : "c");
    return canvas;
  };
})();
return bassoon_8bit;
},
function(){
const piccolo_8bit = (() => {
  // ピッコロ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1a1a28", d: "#30344a", l: "#525878",
    s: "#8894b0", S: "#cedaf0", W: "#ffffff", c: "#ceecff"
  };

  const body = [
    ".SS..sllllllllllll",
    "sSs..sdddddddddddd",
    "sss..sdSkSkSkSkSkd",
    "sss..skkkkkkkkkkkk"
  ];

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 24) + 24) % 24;
    const ox = 2, oy = 9;

    // 頭部管の継ぎ目と左キャップ
    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) px(ox + i, oy + j, body[j][i]);
    }
    px(ox + 3, oy + 0, "l"); px(ox + 4, oy + 0, "l");
    px(ox + 3, oy + 1, "d"); px(ox + 4, oy + 1, "d");
    px(ox + 3, oy + 2, "k"); px(ox + 4, oy + 2, "k");
    px(ox + 3, oy + 3, "k"); px(ox + 4, oy + 3, "k");
    // 吹き口（歌口）
    px(ox + 2, oy + 1, "k");
    px(ox + 17, oy + 0, "s");
    px(ox + 17, oy + 2, "s");

    // 銀色の丸キーが軽やかに上下
    const keyX = [7, 9, 11, 13, 15];
    const act = Math.floor(t / 4) % keyX.length;
    for (let i = 0; i < keyX.length; i++) {
      const kx = ox + keyX[i];
      if (i === act) {
        px(kx, oy + 1, "W");
        px(kx, oy + 2, "s");
      } else {
        px(kx, oy + 2, "S");
      }
    }
    // 短い管体の縁を走る白い鋭い光
    const gx = ox + 1 + Math.floor((t / 24) * 16);
    px(gx, oy + 0, "W");
    if (gx + 1 <= ox + 17) px(gx + 1, oy + 0, "c");
    return canvas;
  };
})();
return piccolo_8bit;
},
function(){
const bagpipes_8bit = (() => {
  // バグパイプ 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1c2a", d: "#383a52", s: "#626888",
    g: "#144a30", G: "#287e4c", r: "#881622", R: "#ce2c34", p: "#f45c58",
    y: "#e8c648", Y: "#ffec90", W: "#fffff8"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const puff = Math.sin((t / 32) * Math.PI * 2);
    const inf = puff > 0.35 ? 1 : 0;
    const glint = Math.floor(t / 8) % 3;

    // 3本の黒い共鳴管（順に金飾りがきらめく）
    const pipes = [
      [6, 2, 7, 10],
      [9, 3, 10, 10],
      [13, 4, 12, 10]
    ];
    for (let pi = 0; pi < pipes.length; pi++) {
      const [x0, y0, x1, y1] = pipes[pi];
      px(x0, y0, pi === glint ? "W" : "Y");
      px(x0 + 1, y0, "y");
      for (let y = y0 + 1; y <= y1; y++) {
        const k = (y - y0) / (y1 - y0);
        const xx = Math.round(x0 + (x1 - x0) * k);
        const band = y === y0 + 4;
        px(xx, y, band ? (pi === glint ? "Y" : "y") : "k");
        px(xx + 1, y, band ? "Y" : "d");
      }
    }
    // 右下のチャンター管
    for (let i = 0; i < 6; i++) {
      px(13 + i, 13 + i, i === 5 ? "y" : "k");
      px(14 + i, 13 + i, i === 5 ? "Y" : "d");
    }

    // 赤と緑の格子柄の空気袋（ふっくら呼吸）
    const xL = 4 - inf, xR = 14 + inf;
    const yT = 10 - inf, yB = 17;
    for (let y = yT; y <= yB; y++) {
      for (let x = xL; x <= xR; x++) {
        if ((y === yT || y === yB) && (x === xL || x === xR)) continue;
        if (y === yT && x > xR - 2) continue;
        if (y === yB && x < xL + 2) continue;
        const stripeX = (x % 3) === 0;
        const stripeY = (y % 3) === 0;
        let col = "G";
        if (stripeX && stripeY) col = "y";
        else if (stripeX || stripeY) col = y < yB - 1 ? "R" : "r";
        else if (y >= yB - 1 || x >= xR - 1) col = "g";
        if (y === yT && x === xL + 2 && inf) col = "p";
        px(x, y, col);
      }
    }
    // 吹き口
    px(2, 11, "s"); px(3, 11, "k"); px(4, 12, "d");
    return canvas;
  };
})();
return bagpipes_8bit;
},
function(){
const sousaphone_8bit = (() => {
  // スーザフォン 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#522a10", d: "#884c12", m: "#c27e1c", g: "#ecb22c", G: "#ffe060", Y: "#fffac4", W: "#ffffff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const sway = Math.round(Math.sin((t / 32) * Math.PI * 2) * 0.7);

    // ぐるりと輪を描く太い黄金色の真鍮管（下部）
    const cx = 10, cy = 14;
    for (let y = 9; y <= 19; y++) {
      for (let x = 4; x <= 17; x++) {
        const d = Math.hypot((x - cx) / 5.8, (y - cy) / 4.8);
        if (d < 0.48 || d > 1.05) continue;
        let col = "g";
        if (d > 0.85 || y > 16) col = "m";
        if (y === 19 || (x > 14 && y > 15)) col = "d";
        if (x < 9 && y < 14) col = "G";
        px(x, y, col);
      }
    }
    // 吹き口と小さなバルブ（本体にしっかり接続）
    px(16, 12, "g"); px(17, 12, "g"); px(18, 12, "Y");
    px(14, 13, "d"); px(15, 13, "G"); px(16, 13, "d");

    // 上部の巨大な正面向き朝顔ベル
    const bx = 10 + sway, by = 6;
    for (let y = 2; y <= 10; y++) {
      for (let x = bx - 5; x <= bx + 5; x++) {
        const d = Math.hypot((x - bx) / 4.8, (y - by) / 3.9);
        if (d > 1.05) continue;
        let col = "g";
        if (d > 0.82) col = y < by ? "Y" : "m";
        else if (d < 0.42) col = "k";
        else if (d < 0.65) col = "d";
        else if (x < bx && y < by) col = "G";
        px(x, y, col);
      }
    }
    // ベル内側の金面を巡る白い光沢
    const ang = (t / 32) * Math.PI * 2;
    px(Math.round(bx + Math.cos(ang) * 3.1), Math.round(by + Math.sin(ang) * 2.5), "W");
    px(Math.round(bx + Math.cos(ang + 0.4) * 3.1), Math.round(by + Math.sin(ang + 0.4) * 2.5), "Y");
    return canvas;
  };
})();
return sousaphone_8bit;
}
]);
