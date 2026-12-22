window.pixelBatch("3661-8bit",[
function(){
const swingride_8bit = (() => {
  // 回転空中ブランコ 12fps・36コマ
  const S = 24, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#8a1626", r: "#de2e38", p: "#ff7672",
    s: "#b0bad2", W: "#e4eaf6", w: "#ffffff",
    B: "#1c56b8", b: "#3e92f2", c: "#92d6ff",
    m: "#8490ae", M: "#ced8ec",
    d: "#c28618", g: "#fcd442", G: "#fff498",
    f: "#3e4460"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function line(x0, y0, x1, y1, ch) {
    let a = Math.round(x0), b = Math.round(y0);
    const c = Math.round(x1), d = Math.round(y1);
    const dx = Math.abs(c - a), sx = a < c ? 1 : -1;
    const dy = -Math.abs(d - b), sy = b < d ? 1 : -1;
    let err = dx + dy;
    for (let i = 0; i < 40; i++) {
      px(a, b, ch);
      if (a === c && b === d) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }

  function drawSeat(sx, sy, isRed) {
    const x = Math.round(sx), y = Math.round(sy);
    const m = isRed ? "r" : "b", d = isRed ? "R" : "B", l = isRed ? "p" : "c";
    px(x, y - 1, l); px(x + 1, y - 1, m);
    px(x, y, m); px(x + 1, y, d);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const cx = 11.5;
    const spin = (t / N) * Math.PI * 2;
    const flare = 1 + 0.08 * Math.sin(spin * 2);

    const seats = [];
    for (let i = 0; i < 4; i++) {
      const a = spin + i * (Math.PI / 2);
      const ca = Math.cos(a), sa = Math.sin(a);
      seats.push({
        tx: cx + ca * 5.8, ty: 9 + sa * 1.1,
        sx: cx + ca * (8.4 * flare), sy: 16 + sa * 1.6,
        z: sa, isRed: i % 2 === 0
      });
    }

    // 台座
    for (let y = 19; y <= 21; y++) {
      for (let x = 7; x <= 16; x++) {
        if (y === 21 && (x === 7 || x === 16)) continue;
        px(x, y, y === 19 ? "W" : y === 20 ? "r" : "f");
      }
    }

    // 奥の鎖と座席
    for (const s of seats.filter(v => v.z < 0).sort((a, b) => a.z - b.z)) {
      line(s.tx, s.ty, s.sx, s.sy - 1, "m");
      drawSeat(s.sx, s.sy, s.isRed);
    }

    // 中央の赤い柱と金リング
    for (let y = 9; y <= 19; y++) {
      px(11, y, y === 12 || y === 16 ? "G" : "p");
      px(12, y, y === 12 || y === 16 ? "g" : "R");
    }

    // 赤白しまの傘屋根（回転）
    for (let y = 4; y <= 9; y++) {
      const v = (y - 4) / 5;
      const hw = 1.4 + Math.pow(v, 0.75) * 6.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        if (y === 9 && (x + Math.round(spin * 2)) % 2 === 0) continue;
        const nx = (x - cx) / Math.max(1, hw);
        const th = Math.asin(Math.max(-1, Math.min(1, nx))) + spin;
        const st = Math.floor(((th / (Math.PI * 2)) * 8 + 8)) % 2;
        if (st === 0) px(x, y, nx < -0.3 ? "p" : nx > 0.4 ? "R" : "r");
        else px(x, y, nx < -0.2 ? "w" : nx > 0.4 ? "s" : "W");
      }
    }
    // 金の縁と頂上の飾り玉
    for (let x = 5; x <= 18; x++) px(x, 8, x % 3 === 0 ? "G" : "g");
    px(11, 3, "G"); px(12, 3, "g"); px(11, 2, "w");

    // 手前の鎖と座席
    for (const s of seats.filter(v => v.z >= 0).sort((a, b) => a.z - b.z)) {
      line(s.tx, s.ty, s.sx, s.sy - 1, "M");
      px(Math.round((s.tx + s.sx) / 2), Math.round((s.ty + s.sy) / 2), "w");
      drawSeat(s.sx, s.sy, s.isRed);
    }

    return canvas;
  };
})();
return swingride_8bit;
},
function(){
const hauntedcart_8bit = (() => {
  // お化け屋敷ライド車両 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#281a3e", p: "#4c2e76", l: "#7e4eba", h: "#b686e8",
    k: "#222230", c: "#3c3e52", s: "#788098",
    M: "#8a223e", m: "#ba3656",
    d: "#c29836", g: "#f4ce62",
    a: "#4eb6d0", A: "#9aecfa", w: "#e8fcff"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const dy = [0, -1, 0, 0, -1, 1, 0, -1, 0][t % 9];
    const flick = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 / 12) * Math.cos(t * 0.9);
    const bright = flick > 0.65 ? 2 : flick > 0.35 ? 1 : 0;

    // 2人乗りベルベット背もたれ
    rect(4, 9 + dy, 10, 11 + dy, "m");
    rect(8, 9 + dy, 10, 11 + dy, "M");
    px(7, 9 + dy, "D"); px(7, 10 + dy, "D");
    px(5, 9 + dy, "g"); px(9, 9 + dy, "g");

    // 小さな鉄車輪
    for (const wx of [5, 12]) {
      rect(wx, 15 + dy, wx + 2, 17 + dy, "k");
      px(wx + 1, 16 + dy, "s");
      px(wx, 15 + dy, "c");
    }

    // 右向きの車体
    rect(2, 11 + dy, 15, 15 + dy, "p");
    rect(2, 11 + dy, 5, 11 + dy, "h");
    rect(6, 11 + dy, 11, 11 + dy, "k");
    rect(12, 11 + dy, 15, 12 + dy, "l");
    rect(15, 10 + dy, 16, 11 + dy, "p");
    px(16, 10 + dy, "h");
    rect(2, 15 + dy, 14, 15 + dy, "k");
    rect(3, 14 + dy, 14, 14 + dy, "g");
    px(14, 14 + dy, "d"); px(15, 13 + dy, "D");

    // 側面の紫と黒のコウモリ羽飾り
    const wing = [
      ".hhh.....",
      "hlllh.hh.",
      "lDDDlhlDl",
      "lD.DlD.Dl"
    ];
    for (let j = 0; j < wing.length; j++) {
      for (let i = 0; i < wing[j].length; i++) {
        if (wing[j][i] !== ".") px(3 + i, 7 + j + dy, wing[j][i]);
      }
    }

    // 先端の真鍮フック
    px(16, 9 + dy, "g"); px(17, 8 + dy, "g"); px(18, 9 + dy, "d");

    // 揺れる提灯（青白い光で明滅）
    const sway = Math.round(Math.sin(t * Math.PI * 2 / 18) * 0.7);
    const lx = 18 + sway;
    const ly = 12 + dy;
    px(18, 10 + dy, "s");
    px(lx - 1, ly - 1, "k"); px(lx, ly - 1, "k"); px(lx + 1, ly - 1, "k");
    const glow = bright === 2 ? "w" : bright === 1 ? "A" : "a";
    px(lx - 1, ly, glow); px(lx, ly, bright > 0 ? "w" : "A"); px(lx + 1, ly, glow);
    px(lx - 1, ly + 1, "a"); px(lx, ly + 1, glow); px(lx + 1, ly + 1, "a");
    px(lx - 1, ly + 2, "k"); px(lx, ly + 2, "k"); px(lx + 1, ly + 2, "k");

    if (bright === 2) {
      px(lx, ly - 2, "A");
      px(lx, ly + 3, "A");
    }

    return canvas;
  };
})();
return hauntedcart_8bit;
},
function(){
const clownballtoss_8bit = (() => {
  // ピエロの玉入れボード 12fps・40コマ
  const S = 22, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#cec6d6", W: "#f4eef0", w: "#ffffff",
    R: "#9c1626", r: "#e82e38", p: "#ff807e",
    O: "#ba4e14", o: "#f28422", h: "#ffc258",
    B: "#1c56b8", b: "#3892f4", c: "#92d6ff",
    d: "#ce9814", y: "#fed838", Y: "#fff694",
    k: "#fc92ae", m: "#1c162a"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const bulbLit = t >= 18 && t <= 29;
    const cx = 10.5;

    // 橙色の巻き毛
    for (const [hx, hy] of [[4, 10], [3, 12], [4, 14], [17, 10], [18, 12], [17, 14]]) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) px(hx + dx, hy + dy, dx + dy < 0 ? "h" : dx + dy > 0 ? "O" : "o");
        }
      }
    }

    // クリーム色の顔ボード
    for (let y = 5; y <= 19; y++) {
      for (let x = 5; x <= 16; x++) {
        const dx = (x - cx) / 5.7, dy = (y - 12) / 6.8;
        if (dx * dx + dy * dy > 1) continue;
        px(x, y, dx + dy > 0.65 ? "s" : dx + dy < -0.5 ? "w" : "W");
      }
    }

    // 小さな青い帽子
    for (let x = 7; x <= 14; x++) px(x, 6, "d");
    for (let x = 8; x <= 13; x++) px(x, 5, x < 10 ? "c" : "b");

    // 頭の上の黄色い電球（点灯時きらめき）
    for (let x = 9; x <= 12; x++) {
      px(x, 3, bulbLit ? "w" : "y");
      px(x, 4, bulbLit ? "Y" : "d");
    }
    px(10, 2, bulbLit ? "w" : "Y"); px(11, 2, bulbLit ? "w" : "y");
    if (bulbLit && t % 2 === 0) {
      px(7, 2, "w"); px(14, 2, "w");
      px(8, 2, "Y"); px(13, 2, "Y");
      px(6, 4, "Y"); px(15, 4, "Y");
    }

    // 青い目（点灯時はにっこり）
    for (const ex of [8, 13]) {
      if (bulbLit) {
        px(ex - 1, 9, "B"); px(ex, 8, "b"); px(ex + 1, 9, "B");
      } else {
        px(ex, 8, "m"); px(ex, 9, "m"); px(ex, 8, "B");
        px(ex, 9, "m");
        px(ex - 1, 7, "b"); px(ex, 7, "b");
      }
    }

    // 桃色のほっぺ
    px(6, 12, "k"); px(7, 12, "k");
    px(14, 12, "k"); px(15, 12, "k");

    // 大きく開いた赤い口と暗い穴
    for (let y = 13; y <= 17; y++) {
      for (let x = 7; x <= 14; x++) {
        const d = Math.hypot((x - cx) / 3.4, (y - 15) / 2.2);
        if (d > 1) continue;
        px(x, y, d > 0.68 ? (y < 15 ? "p" : "r") : "m");
      }
    }
    px(9, 14, "w"); px(10, 14, "w"); px(11, 14, "w"); px(12, 14, "w");

    // 赤い丸鼻
    px(10, 11, "w"); px(11, 11, "p");
    px(10, 12, "r"); px(11, 12, "R");

    // 青い玉が口へ放物線を描いて吸い込まれる
    if (t <= 17) {
      const u = t / 17;
      const bx = Math.round(3 + u * 7.5);
      const by = Math.round(18 - 4 * u * (1 - u) * 8 - u * 3);
      px(bx, by, "w"); px(bx + 1, by, "b");
      px(bx, by + 1, "b"); px(bx + 1, by + 1, "B");
    } else if (t >= 31) {
      const u = (t - 31) / 9;
      const by = Math.round(19 - Math.sin(u * Math.PI * 0.5) * 1.2);
      px(3, by, "c"); px(4, by, "b");
      px(3, by + 1, "b"); px(4, by + 1, "B");
    }

    return canvas;
  };
})();
return clownballtoss_8bit;
},
function(){
const foosballtable_8bit = (() => {
  // テーブルサッカー台 12fps・40コマ
  const S = 22, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#7a4a22", w: "#b67638", l: "#e4a85c", h: "#fad492",
    G: "#145c34", g: "#228a4c", m: "#36a660",
    W: "#e4ecf6", f: "#ffffff",
    s: "#929eb8", S: "#d6e0f0", k: "#262838",
    R: "#a41826", r: "#ea343e",
    B: "#1a4eae", b: "#3a8ef2"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  function drawFig(cx, cy, isRed, kick) {
    const dx = Math.round(kick);
    px(cx + dx, cy + 1, "k");
    px(cx, cy, isRed ? "r" : "b");
    px(cx + 1, cy, isRed ? "R" : "B");
    px(cx, cy - 1, "h");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // テーブル脚
    rect(3, 15, 4, 18, "k");
    rect(17, 15, 18, 18, "k");

    // 木枠と深い緑のコート
    rect(2, 6, 19, 15, "w");
    rect(2, 6, 19, 6, "h");
    rect(2, 13, 19, 15, "w");
    rect(2, 15, 19, 15, "D");
    for (let y = 7; y <= 12; y++) {
      for (let x = 4; x <= 17; x++) {
        let ch = Math.floor((x - 4) / 2) % 2 === 0 ? "g" : "m";
        if (x === 10 || x === 11) ch = "W";
        if (y === 7) ch = "G";
        px(x, y, ch);
      }
    }
    // 左右の暗いゴール口
    rect(2, 8, 3, 11, "k");
    rect(18, 8, 19, 11, "k");

    // ボールの動き（中央→赤が右へキック→跳ね返って戻る）
    let bx = 11, by = 10, kickR = 0, kickB = 0;
    if (t >= 7 && t <= 11) kickR = Math.sin((t - 7) / 4 * Math.PI) * 1.4;
    if (t >= 9 && t <= 20) {
      const u = (t - 9) / 11;
      bx = 11 + u * 6;
      by = 10 - Math.sin(u * Math.PI);
    } else if (t > 20 && t <= 32) {
      const u = (t - 20) / 12;
      bx = 17 - u * 6;
      by = 10 + Math.sin(u * Math.PI);
      if (u < 0.35) kickB = -Math.sin(u / 0.35 * Math.PI);
    }
    px(Math.round(bx), Math.round(by), "f");
    px(Math.round(bx) + 1, Math.round(by), "S");

    // 4本の人形バーと赤青の小さな人形
    const rods = [
      { x: 6, r: true, top: true, ys: [10], k: 0 },
      { x: 9, r: true, top: false, ys: [8, 11], k: kickR },
      { x: 12, r: false, top: true, ys: [8, 11], k: kickB },
      { x: 15, r: false, top: false, ys: [10], k: 0 }
    ];
    for (const rd of rods) {
      for (let y = 5; y <= 14; y++) px(rd.x, y, y % 2 === 0 ? "S" : "s");
      if (rd.top) rect(rd.x, 3, rd.x, 5, "k");
      else rect(rd.x, 14, rd.x, 17, "k");
      for (const fy of rd.ys) drawFig(rd.x, fy, rd.r, rd.k);
    }

    // ゴール到達時のきらめき
    if (t >= 19 && t <= 22) {
      px(17, 9, "f"); px(18, 10, "f");
    }

    return canvas;
  };
})();
return foosballtable_8bit;
},
function(){
const billiardtable_8bit = (() => {
  // ビリヤード台 12fps・40コマ
  const S = 22, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#4c2816", w: "#7c4424", l: "#b06c3a", h: "#d6985c",
    G: "#125638", g: "#1a8050", m: "#2a9e62", k: "#161622",
    W: "#e0e8f4", f: "#ffffff",
    y: "#f4c830", r: "#e4343a", b: "#3086ec", p: "#a448d4", o: "#f28024"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 濃い茶色の脚
    rect(3, 15, 4, 18, "D");
    rect(17, 15, 18, 18, "D");

    // 木枠と深い緑の天板
    for (let y = 5; y <= 15; y++) {
      const xL = y <= 12 ? (y <= 7 ? 3 : 2) : 2;
      const xR = y <= 12 ? (y <= 7 ? 18 : 19) : 19;
      for (let x = xL; x <= xR; x++) {
        if ((y === 5 || y === 15) && (x === xL || x === xR)) continue;
        let ch = "w";
        if (y >= 13) ch = y === 13 ? "l" : y === 15 ? "D" : "w";
        else if (y === 5 || y === 12 || x === xL || x === xR) ch = y === 5 ? "h" : x === xR ? "D" : "l";
        else ch = (y === 6 || x === xL + 1 || x === xR - 1) ? "G" : (y < 9 ? "m" : "g");
        px(x, y, ch);
      }
    }
    // パールダイヤ印
    px(7, 5, "h"); px(14, 5, "h");
    px(7, 13, "h"); px(14, 13, "h");

    // 6つのポケット
    for (const [hx, hy] of [[3, 6], [10, 6], [18, 6], [3, 11], [10, 11], [18, 11]]) {
      px(hx, hy, "k");
    }

    // 手玉のブレイクと先頭球の反動
    let cueX = 6, nudge = 0, spark = false;
    if (t <= 14) {
      const u = t / 14;
      cueX = 6 + u * u * 5.2;
    } else if (t <= 22) {
      const u = (t - 14) / 8;
      cueX = 11.2 - u * 1.4;
      nudge = Math.sin(u * Math.PI) * 1;
      spark = u < 0.45;
    } else {
      const u = (t - 22) / 17;
      cueX = 9.8 - u * 3.8;
    }

    // 三角形に並んだ色とりどりの球
    const ax = Math.round(13 + nudge);
    px(ax, 9, "y");
    px(15, 8, "r"); px(15, 10, "b");
    px(17, 7, "p"); px(17, 9, "k"); px(17, 11, "o");

    // 白い手玉
    const cx = Math.round(cueX);
    px(cx, 9, "f"); px(cx, 10, "W");

    // 衝突時のきらめき
    if (spark) {
      px(12, 8, "f"); px(12, 10, "y");
    }

    return canvas;
  };
})();
return billiardtable_8bit;
},
function(){
const bowlinglane_8bit = (() => {
  // ボウリングレーン 12fps・44コマ
  const S = 22, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#865826", w: "#c08842", l: "#eab868", h: "#fcde9a",
    g: "#282c42", G: "#4c5676", k: "#181828",
    R: "#a41826", r: "#e8303a", p: "#ff7a76",
    s: "#bac6dc", W: "#eef4fc", f: "#ffffff"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  function drawPin(x, y, shine) {
    px(x, y - 2, shine ? "f" : "W");
    px(x, y - 1, "r");
    px(x, y, "s");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 奥のピットフードと赤い上部バー
    rect(4, 3, 17, 9, "k");
    rect(4, 2, 17, 3, "r");
    rect(5, 2, 16, 2, "p");

    // 明るい木目レーンと両側のガター
    for (let y = 9; y <= 19; y++) {
      const v = (y - 9) / 10;
      const lL = Math.round(6 - v * 3);
      const lR = Math.round(15 + v * 3);
      for (let x = lL - 1; x <= lR + 1; x++) {
        if (x < lL || x > lR) { px(x, y, y % 3 === 0 ? "G" : "g"); continue; }
        const u = (x - lL) / Math.max(1, lR - lL);
        let ch = Math.floor(u * 6) % 2 === 0 ? "l" : "w";
        if (Math.abs(u - 0.5) < 0.14 && y < 17) ch = "h";
        if (y === 19) ch = "D";
        if (y === 15 && Math.abs(u - 0.5) < 0.08) ch = "R";
        px(x, y, ch);
      }
    }

    // 10本の白いピン（4-3-2-1の三角形）
    const shine = t >= 18 && t <= 26;
    for (const x of [7, 9, 12, 14]) drawPin(x, 8, shine && t >= 20);
    for (const x of [8, 10, 13]) drawPin(x, 9, shine && t >= 19);
    for (const x of [9, 12]) drawPin(x, 10, shine);
    drawPin(10, 11, shine);
    drawPin(11, 11, shine);

    // 赤いピンセッターバーの昇降
    let barY = 4;
    if (t >= 4 && t <= 14) {
      const u = (t - 4) / 10;
      barY = Math.round(4 + u * u * 6);
    } else if (t > 14 && t <= 24) {
      barY = 10;
    } else if (t > 24 && t <= 36) {
      const u = (t - 24) / 12;
      barY = Math.round(10 - u * 6);
    }
    for (let y = 4; y <= barY; y++) { px(6, y, "G"); px(15, y, "G"); }
    rect(4, barY, 17, barY + 1, "r");
    rect(5, barY, 16, barY, "p");
    rect(4, barY + 1, 17, barY + 1, "R");
    px(5, barY, "W"); px(16, barY, "W");

    // 整列後のきらめき
    if (t >= 19 && t <= 25) {
      px(7 + (t - 19), 7, "f");
    }

    return canvas;
  };
})();
return bowlinglane_8bit;
},
function(){
const automahjong_8bit = (() => {
  // 全自動麻雀卓 12fps・44コマ
  const S = 22, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#282a3c", m: "#444862", l: "#6e7696", k: "#181e2a",
    G: "#125c38", g: "#1c8a52", L: "#30ac6a",
    s: "#cec8ba", W: "#f4f0e4", f: "#ffffff", t: "#229c62",
    y: "#f6ce48", r: "#e84448", b: "#52aef4"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 黒い角丸外枠
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        if ((y === 2 || y === 19) && (x === 2 || x === 19)) continue;
        let ch = "m";
        if (y === 2 || x === 2) ch = "l";
        else if (y >= 18 || x === 19) ch = "D";
        px(x, y, ch);
      }
    }

    // 緑の正方形天板
    rect(4, 4, 17, 17, "g");
    rect(4, 4, 17, 4, "G");
    rect(4, 4, 4, 17, "G");
    rect(4, 17, 17, 17, "L");

    // 4辺の点棒入れ
    rect(7, 3, 14, 3, "k"); rect(8, 3, 9, 3, "f"); rect(11, 3, 11, 3, "y"); rect(13, 3, 13, 3, "r");
    rect(7, 18, 14, 18, "k"); rect(8, 18, 9, 18, "f"); rect(11, 18, 11, 18, "b"); rect(13, 18, 13, 18, "y");
    rect(3, 7, 3, 14, "k"); px(3, 8, "f"); px(3, 10, "r"); px(3, 13, "y");
    rect(18, 7, 18, 14, "k"); px(18, 8, "f"); px(18, 10, "b"); px(18, 13, "r");

    // 中央の蓋と牌山のせり上がり
    let lidOpen = 0, wallLift = 0;
    if (t >= 6 && t <= 12) lidOpen = (t - 6) / 6;
    else if (t > 12 && t <= 28) {
      lidOpen = 1;
      if (t <= 18) wallLift = (t - 12) / 6;
      else if (t <= 23) wallLift = 1;
      else wallLift = 1 - (t - 23) / 5;
    } else if (t > 28 && t <= 34) lidOpen = 1 - (t - 28) / 6;

    rect(8, 8, 13, 13, "k");
    if (lidOpen > 0.25) {
      const sh = Math.round(lidOpen);
      rect(9 + sh, 9 + sh, 12 - sh, 12 - sh, "D");
      px(10, 10, "l");
    } else {
      rect(9, 9, 12, 12, "m");
      px(10, 10, "y"); px(11, 10, "l"); px(10, 11, "l");
    }

    // 4辺に上がる白い牌の山
    if (wallLift > 0.1) {
      const h = wallLift > 0.6 ? 1 : 0;
      for (let x = 6; x <= 15; x += 2) {
        px(x, 6 - h, "t"); px(x, 7 - h, "W");
        px(x, 15 - h, "t"); px(x, 16 - h, "W");
      }
      for (let y = 7; y <= 14; y += 2) {
        px(6, y - h, "t"); px(6, y + 1 - h, "s");
        px(15, y - h, "t"); px(15, y + 1 - h, "s");
      }
      if (wallLift > 0.85) {
        px(6 + ((t * 2) % 10), 6 - h, "f");
        px(15 - ((t * 2) % 10), 15 - h, "f");
      }
    }

    return canvas;
  };
})();
return automahjong_8bit;
},
function(){
const blocktower_8bit = (() => {
  // バランス積み木タワー 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#764822", w: "#ac7238", l: "#dea660", h: "#f8d492",
    k: "#302026", g: "#925c2a"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  function drawBlock(x0, y0, w, isLong) {
    rect(x0, y0, x0 + w - 1, y0 + 1, "w");
    rect(x0, y0, x0 + w - 1, y0, "l");
    px(x0, y0, "h");
    px(x0 + w, y0, "D"); px(x0 + w, y0 + 1, "D");
    if (isLong) {
      for (let x = x0 + 2; x < x0 + w - 1; x += 3) px(x, y0 + 1, "g");
    } else {
      px(x0 + w - 1, y0 + 1, "g");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    let pull = 0, wob = 0;
    if (t >= 6 && t <= 22) {
      const u = (t - 6) / 16;
      pull = Math.round(u * u * (3 - 2 * u) * 5);
      if (u > 0.35) wob = Math.round(Math.sin((t - 6) * 1.4) * 0.6);
    } else if (t > 22 && t <= 29) {
      pull = 5;
      wob = Math.round(Math.sin((t - 22) * 1.6) * 0.8);
    } else if (t > 29 && t <= 42) {
      const u = (t - 29) / 13;
      pull = Math.round((1 - u * u * (3 - 2 * u)) * 5);
    }

    const baseX = 5, baseY = 18;
    // 上面の厚み
    rect(baseX + 1 + wob, 3, baseX + 9 + wob, 3, "h");

    // 8段の交互積み木
    for (let L = 0; L < 8; L++) {
      const sw = L > 3 ? wob : 0;
      const y = baseY - L * 2;
      if (L % 2 === 0) {
        for (let i = 0; i < 3; i++) {
          const ox = (L === 4 && i === 2) ? pull : 0;
          drawBlock(baseX + i * 3 + sw + ox, y, 2, false);
        }
      } else {
        drawBlock(baseX + sw, y, 8, true);
      }
      // 層間の細い影
      for (let x = baseX + sw; x <= baseX + 8 + sw; x++) {
        if (L === 4 && x >= baseX + 6 && pull > 0) continue;
        px(x, y + 1, "g");
      }
    }

    // 引き抜かれた隙間の暗い影
    if (pull > 1) {
      rect(baseX + 6, baseY - 8, baseX + 8, baseY - 7, "k");
    }

    return canvas;
  };
})();
return blocktower_8bit;
},
function(){
const backgammon_8bit = (() => {
  // バックギャモン盤 12fps・44コマ
  const S = 22, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#522a16", w: "#864a24", l: "#ba723a",
    c: "#e0ceae", C: "#f8ecd2", t: "#b09268",
    R: "#a41e2a", r: "#d6383e",
    d: "#c29836", g: "#f8d86e",
    k: "#282a38", K: "#4c5066",
    s: "#cec6b8", W: "#fffdf6"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, x1, y1, ch) {
    ctx.fillStyle = P[ch];
    ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  }

  function checker(x, y, isWhite) {
    const ix = Math.round(x), iy = Math.round(y);
    px(ix, iy, isWhite ? "W" : "K");
    px(ix + 1, iy, isWhite ? "s" : "k");
    px(ix, iy + 1, isWhite ? "s" : "k");
    px(ix + 1, iy + 1, isWhite ? "D" : "k");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 濃い茶色の木箱
    rect(2, 4, 19, 17, "w");
    rect(2, 4, 19, 4, "l");
    rect(2, 16, 19, 17, "D");

    // 内側のクリーム盤面と中央蝶番
    rect(3, 5, 9, 15, "C");
    rect(12, 5, 18, 15, "C");
    rect(10, 4, 11, 16, "D");
    px(10, 7, "g"); px(11, 7, "d");
    px(10, 13, "g"); px(11, 13, "d");

    // 赤とクリームの細長い三角模様
    for (const startX of [3, 12]) {
      for (let i = 0; i < 6; i++) {
        const x = startX + i;
        const redTop = i % 2 === 0;
        for (let h = 0; h < 4; h++) {
          px(x, 5 + h, redTop ? (h < 2 ? "r" : "R") : "t");
          px(x, 15 - h, redTop ? "t" : (h < 2 ? "r" : "R"));
        }
      }
    }

    // 固定の白黒の丸駒
    checker(3, 6, true); checker(12, 14, true); checker(16, 6, true);
    checker(3, 14, false); checker(7, 6, false); checker(17, 14, false);

    // 跳ねて対面へ移り戻る白い丸駒
    let mx = 14, my = 14, arc = 0;
    if (t <= 16) {
      const u = t / 16;
      mx = 14 - u * 5;
      my = 14 - u * 8;
      arc = Math.sin(u * Math.PI) * 3;
    } else if (t <= 24) {
      mx = 9; my = 6;
    } else if (t <= 40) {
      const u = (t - 24) / 16;
      mx = 9 + u * 5;
      my = 6 + u * 8;
      arc = Math.sin(u * Math.PI) * 3;
    }
    if (arc > 0.4) { px(Math.round(mx), Math.round(my) + 1, "c"); px(Math.round(mx) + 1, Math.round(my) + 1, "c"); }
    checker(mx, my - arc, true);

    return canvas;
  };
})();
return backgammon_8bit;
},
function(){
const mancalaboard_8bit = (() => {
  // マンカラ盤 12fps・44コマ
  const S = 24, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#764420", w: "#b07236", l: "#e0a65e", h: "#f8d492",
    k: "#522e16", c: "#8e562a",
    b: "#2a7ee8", B: "#92d8ff",
    r: "#e2303a", R: "#ff8a86",
    g: "#2eb266", y: "#f8cc36", f: "#ffffff"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function gem(x, y, c1, c2) {
    const ix = Math.round(x), iy = Math.round(y);
    px(ix, iy, c1);
    px(ix, iy - 1 >= 1 ? iy - 1 : iy, c1);
    if (iy > 1) px(ix, iy, c1);
    px(ix, iy, c2);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 横長の明るい木製ボード
    for (let y = 7; y <= 16; y++) {
      for (let x = 2; x <= 21; x++) {
        if ((y === 7 || y === 16) && (x <= 3 || x >= 20)) continue;
        if ((y === 8 || y === 15) && (x === 2 || x === 21)) continue;
        let ch = y <= 8 ? "h" : y >= 15 ? "D" : y <= 10 ? "l" : "w";
        px(x, y, ch);
      }
    }

    // 両端の大きなくぼみ
    for (const sx of [4, 19]) {
      for (let y = 9; y <= 14; y++) {
        px(sx, y, y < 12 ? "k" : "c");
        px(sx + (sx < 10 ? -1 : 1), y, "k");
      }
    }

    // 二列十二個のくぼみ
    const xs = [6, 8, 10, 12, 14, 16];
    for (const cy of [10, 13]) {
      for (const cx of xs) {
        px(cx, cy, "k");
        px(cx + 1, cy, "c");
        px(cx, cy + 1, "c");
      }
    }

    // 静かなガラス石
    px(4, 10, "b"); px(3, 12, "y"); px(4, 13, "g");
    px(19, 10, "g"); px(20, 12, "r"); px(19, 13, "y");
    px(6, 10, "y"); px(8, 10, "r"); px(12, 10, "b"); px(14, 10, "g"); px(16, 10, "y");
    px(6, 13, "g"); px(8, 13, "y"); px(10, 13, "b"); px(14, 13, "r"); px(16, 13, "g");

    // 隣のくぼみへ弧を描いて移り戻る青と赤のガラス石
    let bx = 10, bh = 0;
    if (t <= 14) { const u = t / 14; bx = 10 + u * 2; bh = Math.sin(u * Math.PI) * 3.5; }
    else if (t <= 22) bx = 12;
    else if (t <= 36) { const u = (t - 22) / 14; bx = 12 - u * 2; bh = Math.sin(u * Math.PI) * 3.5; }
    px(Math.round(bx), Math.round(10 - bh), "B");
    if (bh > 0.6) px(Math.round(bx), Math.round(10 - bh) + 1, "b");

    let rx = 12, rh = 0;
    if (t >= 8 && t <= 22) { const u = (t - 8) / 14; rx = 12 + u * 2; rh = Math.sin(u * Math.PI) * 3.5; }
    else if (t > 22 && t <= 30) rx = 14;
    else if (t > 30) { const u = (t - 30) / 13; rx = 14 - u * 2; rh = Math.sin(u * Math.PI) * 3.5; }
    px(Math.round(rx), Math.round(13 - rh), "R");
    if (rh > 0.6) px(Math.round(rx), Math.round(13 - rh) + 1, "r");
    // きらめき
    if (bh > 2) px(Math.round(bx), Math.round(10 - bh), "f");

    return canvas;
  };
})();
return mancalaboard_8bit;
}
]);
