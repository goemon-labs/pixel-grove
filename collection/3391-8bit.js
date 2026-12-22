window.pixelBatch("3391-8bit",[
function(){
const dungeonlever_8bit = (() => {
  // 迷宮の仕掛けスイッチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#262630", d: "#383c4a", m: "#5e6272", s: "#8a90a0",
    f: "#224e2a", v: "#42863a", l: "#76ba58",
    r: "#7a1420", c: "#d42c38", p: "#ff7476",
    g: "#166236", e: "#2eba5c", h: "#9cf298", w: "#ffffff"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function gem(cx, cy, level, down, cDark, cMid, cHi) {
    const oy = cy + (down ? 1 : 0);
    for (let dy = -2; dy <= 3; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && (dy === -2 || dy === 3)) continue;
        dot(cx + dx, cy + dy, "k");
      }
    }
    for (let dy = -2; dy <= 1; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
        if (Math.abs(dx) === 2 && dy === -2) continue;
        let col = cMid;
        if (dx < 0 && dy < 0) col = level >= 2 ? "w" : level === 1 ? cHi : cMid;
        else if (dx > 0 || dy > 0) col = level >= 2 ? cMid : cDark;
        if (level >= 2 && dx === 0 && dy === 0) col = cHi;
        dot(cx + dx, oy + dy, col);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const sw = t >= 8 && t < 30 ? Math.sin(((t - 8) / 22) * Math.PI) : 0;
    const redLv = sw < 0.25 ? 2 : sw < 0.65 ? 1 : 0;
    const grnLv = sw > 0.65 ? 2 : sw > 0.25 ? 1 : 0;

    // 苔の付いた古代石板
    for (let y = 5; y <= 18; y++) {
      for (let x = 2; x <= 21; x++) {
        if ((x === 2 || x === 21) && (y === 5 || y === 18)) continue;
        let col = y === 5 || y === 6 ? "s" : y >= 16 ? "d" : "m";
        if (x === 2 || x === 21) col = y < 12 ? "s" : "d";
        if (y === 18) col = "k";
        if ((x * 7 + y * 13) % 19 === 0 && y > 6 && y < 17) col = "d";
        dot(x, y, col);
      }
    }
    dot(4, 5, "l"); dot(5, 5, "v"); dot(4, 6, "v"); dot(6, 6, "f");
    dot(18, 5, "v"); dot(19, 5, "l"); dot(19, 6, "v"); dot(20, 7, "f");
    dot(3, 16, "f"); dot(4, 17, "v"); dot(17, 17, "f"); dot(18, 17, "v");

    // 赤宝石と緑宝石の滑らかな明滅・押し込み
    gem(8, 12, redLv, sw > 0.35, "r", "c", "p");
    gem(15, 12, grnLv, sw <= 0.35, "g", "e", "h");
    return canvas;
  };
})();
return dungeonlever_8bit;
},
function(){
const trapwarning_8bit = (() => {
  // 罠感知の警告印　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#26101a", d: "#76121c", r: "#c4222c", h: "#f84e48",
    s: "#929cb6", e: "#d6e0f2", w: "#ffffff"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const pulse = (t >= 2 && t <= 7) || (t >= 16 && t <= 21);
    const bite = t >= 10 && t < 18 ? Math.sin(((t - 10) / 8) * Math.PI) : 0;
    const shift = Math.round(bite * 2.0);
    const outerR = pulse ? 9.5 : 8.5;

    // 鮮やかな赤い菱形枠（二度強く脈打つ）
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const md = Math.abs(x - 11.5) + Math.abs(y - 11.5);
        if (md > outerR) continue;
        if (md >= outerR - 2.3) {
          dot(x, y, pulse ? "h" : y < 11.5 ? "r" : "d");
        } else {
          dot(x, y, "k");
        }
      }
    }

    // 鋭い三本の牙トラップ（ガチンと閉じて開く）
    const fx = [9, 12, 15];
    for (let i = 0; i < 3; i++) {
      const cx = fx[i] - (i === 1 ? 0 : 0);
      // 上牙
      const ty = 7 + shift;
      dot(cx - 1, ty, "s"); dot(cx, ty, "w"); dot(cx + 1, ty, "e");
      dot(cx, ty + 1, "w"); dot(cx, ty + 2, i === 1 ? "w" : "e");
      // 下牙
      const by = 16 - shift;
      dot(cx - 1, by, "s"); dot(cx, by, "e"); dot(cx + 1, by, "s");
      dot(cx, by - 1, "e"); dot(cx, by - 2, i === 1 ? "w" : "e");
    }
    return canvas;
  };
})();
return trapwarning_8bit;
},
function(){
const lockpickicon_8bit = (() => {
  // 鍵開け操作印　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#18121c", b: "#764a12", o: "#c28a22", g: "#f4c442", y: "#fff094",
    s: "#626c8a", e: "#eaf2ff", w: "#ffffff"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    let ang = 0;
    let flash = false;
    if (t < 18) ang = Math.sin((t / 18) * Math.PI * 2) * 0.42;
    else if (t < 28) { ang = 0; flash = t >= 20 && t <= 26; }
    else ang = Math.sin(((t - 28) / 20) * Math.PI) * -0.28;

    // 真鍮の丸い鍵穴プレート
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const d = Math.hypot(x - 11.5, y - 11.5);
        if (d > 8.6) continue;
        if (d >= 6.8) dot(x, y, y < 10 && x < 14 ? "y" : y > 14 ? "b" : "o");
        else if (d >= 5.5) dot(x, y, "b");
        else dot(x, y, x < 11 && y < 11 ? "y" : x + y > 25 ? "o" : "g");
      }
    }
    // ビス
    dot(11, 5, "b"); dot(12, 18, "b"); dot(5, 12, "b"); dot(18, 11, "b");

    // 鍵穴（決まった瞬間に白く閃く）
    const holeC = flash ? "w" : "k";
    for (let y = 8; y <= 11; y++) {
      for (let x = 10; x <= 13; x++) {
        if ((y === 8 || y === 11) && (x === 10 || x === 13)) continue;
        dot(x, y, holeC);
      }
    }
    for (let y = 11; y <= 16; y++) {
      dot(11, y, holeC);
      dot(12, y, holeC);
    }
    if (flash) {
      dot(11, 7, "y"); dot(12, 7, "y");
      dot(9, 10, "w"); dot(14, 10, "w");
      dot(11, 17, "y");
    }

    // 差し込まれた細い銀の開錠針（左右へ探るように揺れる）
    const ca = Math.cos(ang - 0.65), sa = Math.sin(ang - 0.65);
    for (let r = 0; r <= 9; r += 0.5) {
      const px = Math.round(11.5 + r * ca);
      const py = Math.round(10.5 + r * sa);
      if (px >= 1 && px <= 22 && py >= 1 && py <= 22) {
        dot(px, py, r > 7 ? "s" : flash ? "w" : "e");
      }
    }
    // 針の持ち手輪
    const hx = Math.round(11.5 + 9 * ca);
    const hy = Math.round(10.5 + 9 * sa);
    if (hx >= 2 && hx <= 21 && hy >= 2 && hy <= 21) {
      dot(hx + 1, hy, "s");
    }
    return canvas;
  };
})();
return lockpickicon_8bit;
},
function(){
const taunticon_8bit = (() => {
  // 挑発ヘイト印　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c0a10", d: "#760e1c", r: "#c21c2c", h: "#f8423e", p: "#ffa490", y: "#ffe044"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const m = t % 24;
    const lunge = Math.round(Math.pow(Math.sin((m / 24) * Math.PI), 0.7) * 2.0);
    const glare = m >= 8 && m <= 15;

    // 鋭いアーモンド型の怒り目紋（中央）
    for (let x = 7; x <= 16; x++) {
      const u = (x - 11.5) / 4.8;
      const half = Math.cos(u * Math.PI * 0.5) * 3.1;
      const yT = Math.round(11.5 - half);
      const yB = Math.round(11.5 + half);
      for (let y = yT; y <= yB; y++) {
        const edge = y === yT || y === yB;
        const inner = Math.abs(y - 11.5) <= 1.2 && Math.abs(x - 11.5) <= 3.0;
        if (edge) dot(x, y, "k");
        else if (inner) dot(x, y, glare ? "p" : "h");
        else dot(x, y, "d");
      }
    }
    // 縦の鋭い瞳孔
    dot(11, 10, "y"); dot(12, 10, glare ? "y" : "k");
    dot(11, 11, "y"); dot(12, 11, "k");
    dot(11, 12, "y"); dot(12, 12, "k");
    dot(11, 13, glare ? "y" : "k"); dot(12, 13, "y");

    // 四隅から突き刺さる太く力強い四本の赤矢印
    const dirs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (const [dx, dy] of dirs) {
      const tx = Math.round(11.5 + dx * (5.2 - lunge));
      const ty = Math.round(11.5 + dy * (5.2 - lunge));
      // 矢じり
      dot(tx, ty, glare ? "p" : "h");
      dot(tx + dx, ty, "h"); dot(tx + dx * 2, ty, "r");
      dot(tx, ty + dy, "h"); dot(tx, ty + dy * 2, "r");
      // 矢柄
      dot(tx + dx, ty + dy, "r");
      dot(tx + dx * 2, ty + dy * 2, "r");
      dot(tx + dx * 3, ty + dy * 3, "d");
    }
    return canvas;
  };
})();
return taunticon_8bit;
},
function(){
const aggroeye_8bit = (() => {
  // 索敵アラート目印　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c0c12", m: "#362a3e", l: "#62526e",
    o: "#c27a12", g: "#f8c62c", y: "#fff080",
    d: "#8a121c", r: "#d6262e", h: "#ff665c", w: "#fffffa"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const alert = t >= 10 && t < 30;
    const openFrac = t < 8 ? 0.52 : t < 11 ? 0.52 + ((t - 8) / 3) * 0.48 : t < 30 ? 1.0 : Math.max(0.52, 1.0 - ((t - 30) / 8) * 0.48);
    const eyH = openFrac * 5.2;

    // 大きく見開く監視の目
    for (let x = 3; x <= 20; x++) {
      const u = (x - 11.5) / 8.8;
      if (Math.abs(u) > 1) continue;
      const arch = Math.cos(u * Math.PI * 0.5) * eyH;
      const yTop = Math.round(11.5 - arch);
      const yBot = Math.round(11.5 + arch);
      // まぶた縁
      dot(x, yTop - 1, "l");
      dot(x, yBot + 1, "m");
      for (let y = yTop; y <= yBot; y++) {
        const edge = y === yTop || y === yBot;
        if (alert) {
          // 真っ赤に染まり瞳孔が収縮
          const isPupil = Math.abs(x - 11.5) <= 0.7 && Math.abs(y - 11.5) < eyH * 0.8;
          if (isPupil) dot(x, y, "k");
          else dot(x, y, edge ? "d" : Math.abs(x - 11.5) < 3.2 ? "y" : "r");
        } else {
          // 黄色く光る索敵状態
          const isPupil = Math.abs(x - 11.5) <= 1.6 && Math.abs(y - 11.5) < eyH * 0.85;
          if (isPupil) dot(x, y, "k");
          else dot(x, y, edge ? "o" : Math.abs(x - 11.5) < 4.5 ? "y" : "g");
        }
      }
    }
    // 白い鋭いハイライト
    dot(10, 11, "w");

    // 周囲へ弾ける短い赤の警告線四本
    if (alert) {
      const b = t < 16 ? 0 : 1;
      // 左上
      dot(5 - b, 5 - b, "h"); dot(6 - b, 6 - b, "r");
      // 右上
      dot(18 + b, 5 - b, "h"); dot(17 + b, 6 - b, "r");
      // 左下
      dot(5 - b, 18 + b, "h"); dot(6 - b, 17 + b, "r");
      // 右下
      dot(18 + b, 18 + b, "h"); dot(17 + b, 17 + b, "r");
    }
    return canvas;
  };
})();
return aggroeye_8bit;
},
function(){
const charmstatus_8bit = (() => {
  // 魅了状態　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#361228", d: "#8a2456", m: "#e25e98", l: "#ffa8ce", w: "#ffe0f0",
    h: "#921242", r: "#e42a6c", p: "#ff78a8", y: "#fff492", f: "#ffffff"
  };

  // ぷっくり大きくて愛らしいピンクのハート
  const heart = [
    ".rrr.rrr.",
    "rplrrprrr",
    "rprrrrrrh",
    "rrrrrrrrh",
    ".rrrrrrh.",
    "..rrrrh..",
    "...rrh...",
    "....h...."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const hx = 7 + Math.round(Math.sin(ph * 2) * 0.8);
    const hy = 8 - Math.round(Math.sin(ph * 2) * 0.9);
    const leftBig = (t % 24) < 12;

    // 丸い桃色枠
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const d = Math.hypot(x - 11.5, y - 11.5);
        if (d > 8.6) continue;
        if (d >= 6.8) dot(x, y, y < 10 ? "l" : y > 14 ? "d" : "m");
        else dot(x, y, "k");
      }
    }

    // ぷっくりしたハート
    for (let j = 0; j < heart.length; j++) {
      for (let i = 0; i < heart[j].length; i++) dot(hx + i, hy + j, heart[j][i]);
    }
    dot(hx + 2, hy + 1, "w");

    // 両脇の小さな星二つ（交互に瞬く）
    const s1x = 6, s1y = 14;
    dot(s1x, s1y, leftBig ? "f" : "y");
    if (leftBig) {
      dot(s1x - 1, s1y, "y"); dot(s1x + 1, s1y, "y");
      dot(s1x, s1y - 1, "y"); dot(s1x, s1y + 1, "y");
    }
    const s2x = 17, s2y = 8;
    dot(s2x, s2y, !leftBig ? "f" : "y");
    if (!leftBig) {
      dot(s2x - 1, s2y, "y"); dot(s2x + 1, s2y, "y");
      dot(s2x, s2y - 1, "y"); dot(s2x, s2y + 1, "y");
    }
    return canvas;
  };
})();
return charmstatus_8bit;
},
function(){
const petrifystatus_8bit = (() => {
  // 石化状態　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#12141a", d: "#30343e", m: "#525662", s: "#7e828e", l: "#b0b4c0", w: "#e0e4ee"
  };

  const crackPts = [
    [11, 18], [11, 17], [10, 16], [10, 15], [11, 14], [11, 13],
    [12, 12], [12, 11], [11, 10], [10, 9], [10, 8], [11, 7], [12, 6], [12, 5]
  ];
  const branchPts = [
    [12, 12], [13, 12], [14, 11], [15, 11], [16, 10], [17, 10],
    [10, 9], [9, 9], [8, 10], [7, 10], [6, 11]
  ];

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    let segs = 14;
    let bright = false;
    let chipDrop = 0;
    if (t < 8) segs = 2;
    else if (t < 20) {
      segs = 2 + Math.floor(((t - 8) / 12) * 12);
      bright = t >= 14 && t <= 22;
    } else if (t < 34) {
      segs = 14;
      chipDrop = Math.round(Math.sin(((t - 20) / 14) * Math.PI) * 2.0);
    }

    // 18px幅（占有率75〜79%）の濃い灰色の石枠
    for (let y = 3; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if ((x === 3 || x === 20) && (y === 3 || y === 19)) continue;
        if (x >= 17 && y >= 16) continue;
        const border = x === 3 || x === 20 || y === 3 || y === 19;
        let col = "m";
        if (border) col = (y === 3 || x === 3) ? "l" : "d";
        else if (x === 4 || y === 4) col = "s";
        else if ((x * 5 + y * 9) % 13 === 0) col = "s";
        else if ((x * 7 + y * 3) % 11 === 0) col = "d";
        dot(x, y, col);
      }
    }

    // 下から上へぴしりと走る灰白と黒のひび割れ
    for (let i = 0; i < segs && i < crackPts.length; i++) {
      const [cx, cy] = crackPts[i];
      dot(cx, cy, "k");
      dot(cx + 1, cy, bright ? "w" : "l");
    }
    if (segs >= 8) {
      for (const [bx, by] of branchPts) {
        dot(bx, by, "k");
        dot(bx, by - 1, bright ? "w" : "l");
      }
    }

    // 右下の欠けた小石片（落ちて戻る）
    const cy = 17 + chipDrop;
    dot(18, cy, "l"); dot(19, cy, "s"); dot(20, cy, "d");
    dot(18, cy + 1, "m"); dot(19, cy + 1, "d");
    return canvas;
  };
})();
return petrifystatus_8bit;
},
function(){
const weakpoint_8bit = (() => {
  // 弱点露出マーカー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#865212", g: "#d69e22", y: "#fcd648", l: "#fff8ae",
    k: "#76101e", r: "#ce1c30", h: "#ff484e", p: "#ffd4d6"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const squeeze = Math.round((Math.sin((t / 48) * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5) * 2.0);
    const blink = (t >= 10 && t <= 15) || (t >= 22 && t <= 27);
    const r = 8 - squeeze; // 6..8

    // 四隅の黄金の鉤括弧枠
    const corners = [
      [11 - r, 11 - r, 1, 1],
      [12 + r, 11 - r, -1, 1],
      [11 - r, 12 + r, 1, -1],
      [12 + r, 12 + r, -1, -1]
    ];
    for (const [cx, cy, dx, dy] of corners) {
      const top = dy > 0;
      dot(cx, cy, top ? "l" : "g");
      for (let i = 1; i <= 3; i++) {
        dot(cx + dx * i, cy, top ? "y" : "b");
        dot(cx, cy + dy * i, top ? "y" : "g");
      }
      dot(cx + dx, cy + dy, "b");
    }

    // 中央の真紅の鋭い菱形核（二度鋭く点滅）
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const md = Math.abs(dx) + Math.abs(dy);
        if (md > 4) continue;
        let col;
        if (blink) col = md <= 1 ? "p" : md <= 2 ? "l" : "h";
        else col = md === 0 ? "p" : md <= 1 ? "h" : md <= 2 ? "r" : "k";
        dot(11 + (dx > 0 ? dx : dx), 11 + dy, col);
      }
    }
    // 十字の鋭い先端
    dot(11, 6, blink ? "l" : "h");
    dot(11, 16, blink ? "l" : "k");
    dot(6, 11, blink ? "l" : "h");
    dot(16, 11, blink ? "l" : "k");
    return canvas;
  };
})();
return weakpoint_8bit;
},
function(){
const guildrank_8bit = (() => {
  // ギルドランク紋章　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#7a4a12", o: "#ce9422", g: "#fad048", y: "#fff6a6",
    k: "#6a101c", r: "#ba1e2c", h: "#f44848",
    s: "#8a8698", w: "#ced2e2", f: "#ffffff"
  };

  const wreath = [
    "g.y.............y.g",
    "og..............ggo",
    ".g..yyyygggggo..go.",
    "og..grrrhhrrko..gob",
    ".ob.grrrrrrrko.ob..",
    "gob.grrryyrrko.bog.",
    ".ob.grrrggkrko.ob..",
    "..bo.grrkrkko.ob...",
    "..gb..grkrko..bg...",
    "...ob..grko..bo....",
    "....bbo.gg.obb.....",
    "......bboobb......."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const sweep = -4 + Math.floor((t / 48) * 20);
    const lit = [t >= 4 && t <= 36, t >= 14 && t <= 36, t >= 24 && t <= 36];

    // 月桂冠と深紅の盾
    for (let j = 0; j < wreath.length; j++) {
      for (let i = 0; i < wreath[j].length; i++) {
        let ch = wreath[j][i];
        if (ch === ".") continue;
        if (ch === "r" || ch === "k") {
          const diag = i + j - sweep;
          if (diag === 0) ch = "h";
          else if (diag === -1) ch = "y";
        }
        dot(2 + i, 7 + j, ch);
      }
    }

    // 上部の三つの星玉（金縁の2x2＋中央に白光で背景に負けない！）
    const orbs = [[7, 5], [11, 4], [15, 5]];
    for (let i = 0; i < 3; i++) {
      const [ox, oy] = orbs[i];
      if (lit[i]) {
        dot(ox, oy - 1, "g"); dot(ox + 1, oy - 1, "o");
        dot(ox - 1, oy, "o"); dot(ox, oy, "f"); dot(ox + 1, oy, "y"); dot(ox + 2, oy, "b");
        dot(ox, oy + 1, "y"); dot(ox + 1, oy + 1, "g");
      } else {
        dot(ox, oy - 1, "b"); dot(ox + 1, oy - 1, "b");
        dot(ox - 1, oy, "b"); dot(ox, oy, "s"); dot(ox + 1, oy, "w"); dot(ox + 2, oy, "b");
        dot(ox, oy + 1, "s"); dot(ox + 1, oy + 1, "b");
      }
    }
    return canvas;
  };
})();
return guildrank_8bit;
},
function(){
const fasttravel_8bit = (() => {
  // ファストトラベル印　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    n: "#122a5c", d: "#164292", b: "#2c7ee0", c: "#6cc4ff", l: "#cef0ff",
    s: "#acb8d6", e: "#e0e8f8", w: "#ffffff", g: "#fad65c"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 60) + 60) % 60;
    const rot = (t / 60) * Math.PI * 2;
    const flap = t >= 12 && t < 36 ? Math.round(Math.sin(((t - 12) / 24) * Math.PI) * 1.4) : 0;

    // ゆっくり回転する鮮やかな蒼い羅針盤の星盤
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = x - 11.5, dy = y - 11.5;
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx) - rot;
        const starR = 7.4 + Math.max(0, Math.cos(a * 4)) * 1.6;
        if (d > starR) continue;
        if (d >= 5.6) dot(x, y, Math.cos(a * 4) > 0.6 ? "l" : y < 12 ? "c" : "b");
        else if (d >= 4.2) dot(x, y, "d");
        else dot(x, y, "n");
      }
    }

    // 広がる白い双翼（濃青縁＆青灰の羽陰でくっきり）
    const wy = 9 - flap;
    const wL = [
      "wwss..",
      "wwwes.",
      ".swes.",
      "..ssd."
    ];
    const wR = [
      "..ssww",
      ".sewww",
      ".sews.",
      ".dss.."
    ];
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 6; i++) {
        if (wL[j][i] !== ".") dot(4 + i, wy + j, wL[j][i]);
        if (wR[j][i] !== ".") dot(14 + i, wy + j, wR[j][i]);
      }
    }

    // 中央の白い羽根印
    for (let y = 6; y <= 17; y++) {
      const dx = Math.round((11.5 - y) * 0.2);
      dot(11 + dx, y, y < 14 ? "w" : "e");
      dot(12 + dx, y, y < 11 ? "l" : "s");
    }
    dot(10, 7, "w"); dot(10, 8, "w"); dot(13, 9, "e"); dot(12, 10, "w");
    dot(11, 14, "g"); dot(12, 14, "g");
    return canvas;
  };
})();
return fasttravel_8bit;
}
]);
