window.pixelBatch("3621-8bit",[
function(){
const toyteaset_8bit = (() => {
  // おままごとティーセット 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    s: "#8692ae", m: "#bcc6dc", w: "#eef2fb", W: "#ffffff",
    d: "#9c3b62", p: "#e26e98", P: "#ffaac8", h: "#ffe0ec",
    y: "#face34", Y: "#fff49e", g: "#349e5c"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function drawTray() {
    for (let y = 13; y <= 18; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = (x - 10.5) / 8.7;
        const dy = (y - 15.5) / 2.8;
        const d = dx * dx + dy * dy;
        if (d > 1.0) continue;
        const k = y >= 17 || d > 0.80 ? "s" : d > 0.58 ? "m" : y <= 14 ? "W" : "w";
        px(x, y, k);
      }
    }
    for (let x = 4; x <= 9; x++) px(x, 15, "s");
    for (let x = 12; x <= 17; x++) px(x, 16, "m");
  }

  function drawCup(x, y, sheen) {
    px(x + 3, y + 1, "d");
    px(x, y, "w"); px(x + 1, y, "h"); px(x + 2, y, "p");
    px(x, y + 1, sheen ? "W" : "P"); px(x + 1, y + 1, "p"); px(x + 2, y + 1, "d");
    px(x, y + 2, "p"); px(x + 1, y + 2, sheen ? "W" : "y"); px(x + 2, y + 2, "d");
    px(x, y + 3, "d"); px(x + 1, y + 3, "d"); px(x + 2, y + 3, "d");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const tilt = Math.sin(u * Math.PI * 2) > 0.35 ? 1 : 0;
    const lidBob = Math.sin(u * Math.PI * 6) > 0.65 ? -1 : 0;
    const sheenPhase = u < 0.5 ? 0 : 1;

    drawTray();

    // 淡いピンクのポット
    const tx = 3, ty = 6;
    px(tx + 7 + tilt, ty + 4, "P");
    px(tx + 8 + tilt, ty + 3, "p");
    px(tx + 8 + tilt, ty + 4, "d");
    px(tx + 9 + tilt, ty + 3, "d");
    px(tx, ty + 3, "p"); px(tx - 1, ty + 4, "p"); px(tx - 1, ty + 5, "d"); px(tx, ty + 6, "d");
    const potRows = [
      "..PPPPp..",
      ".PhPPppd.",
      ".PhPgypp.",
      ".PPPYYpd.",
      ".pPppPPd.",
      "..ppddd..",
      "...ddd..."
    ];
    for (let j = 0; j < potRows.length; j++) {
      const row = potRows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const sh = j < 3 && tilt ? 1 : 0;
        px(tx + i + sh, ty + 2 + j, ch);
      }
    }
    const ly = ty + lidBob;
    px(tx + 4 + tilt, ly, "Y");
    px(tx + 3 + tilt, ly + 1, "P"); px(tx + 4 + tilt, ly + 1, "h"); px(tx + 5 + tilt, ly + 1, "p");

    drawCup(12, 12, sheenPhase === 0);
    drawCup(15, 13, sheenPhase === 1);
    return canvas;
  };
})();
return toyteaset_8bit;
},
function(){
const pulltoypuppy_8bit = (() => {
  // ひも引き木製イヌ 12fps・24コマ
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    d: "#88542a", w: "#c4864a", W: "#eab874", h: "#fce2a8",
    b: "#6c3c24", B: "#ac663a",
    r: "#8a1828", R: "#dc2e38", p: "#ff706c",
    y: "#face34", Y: "#fff49e", o: "#ba8014",
    k: "#1e1422"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function wheel(cx, cy, ph) {
    px(cx, cy, "p"); px(cx + 1, cy, "R");
    px(cx, cy + 1, "R"); px(cx + 1, cy + 1, "r");
    px(cx + (ph % 2), cy + ((ph >> 1) & 1), "Y");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bob = Math.round(Math.sin(u * Math.PI * 4) * 0.8);
    const earUp = Math.sin(u * Math.PI * 4) > 0.25 ? -1 : 0;
    const tailWag = Math.round(Math.sin(u * Math.PI * 4 + 0.8) * 1.1);
    const ph = Math.floor(u * 4) % 4;
    const oy = bob;

    // 前に伸びる黄色い引きひもと木の玉
    px(14, 13 + oy, "y");
    px(15, 14 + oy, "Y");
    px(16, 15, "y");
    px(17, 15, "o");
    px(18, 14, "y");
    px(19, 13, "W"); px(19, 14, "w");

    // 蝶番で動く直立の木製しっぽ
    px(4, 10 + oy, "y");
    px(3 + tailWag, 9 + oy, "B");
    px(2 + tailWag, 8 + oy, "B");
    px(2 + tailWag, 7 + oy, "b");

    // 明るい木製の胴体と頭（右向き）
    const dog = [
      "........hWWb..",
      ".......hWWkWb.",
      ".......WWWWWR.",
      ".......WwwwW..",
      ".hWWWWWWwww...",
      ".WWWWWWWWWd...",
      ".wwwwwwwwwd...",
      "..dd....dd...."
    ];
    for (let j = 0; j < dog.length; j++) {
      const row = dog[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(3 + i, 6 + j + oy, ch);
      }
    }

    // パタパタ弾む垂れ耳（蝶番付き）
    px(10, 8 + oy, "y");
    px(9, 8 + oy + earUp, "B");
    px(8, 9 + oy + earUp, "b");
    px(9, 9 + oy + earUp, "B");
    px(8, 10 + oy + earUp, "b");

    // 台板
    for (let x = 3; x <= 13; x++) px(x, 14 + oy, x < 11 ? "W" : "w");

    // 4つの赤い丸車輪（奥2つ＋手前2つ）
    wheel(3, 14, (ph + 2) % 4);
    wheel(10, 14, (ph + 2) % 4);
    wheel(4, 15, ph);
    wheel(11, 15, ph);
    return canvas;
  };
})();
return pulltoypuppy_8bit;
},
function(){
const foamdartblaster_8bit = (() => {
  // スポンジ弾ブラスター 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    b: "#12368e", B: "#2474e2", c: "#58b0ff", s: "#c0ecff",
    o: "#a43e10", O: "#f4761c", l: "#ffb24c",
    y: "#fcd02c", Y: "#fff49a", k: "#b07e12",
    d: "#3c445e", m: "#707c9c"
  };

  // 青と橙色の右向きブラスター（13x11）
  const gun = [
    "...sscccccc..",
    "..BBBBBBBBBll",
    ".bBBccBBBccBO",
    ".BBBBBBBBBBBO",
    ".bbBBBBBBBBBO",
    "..oObbddbb...",
    ".OOOd.m.m....",
    ".OOoo.dd.....",
    ".Oool........",
    "oOOo.........",
    "ooo.........."
  ];

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let trig = 0, dartOut = 0, recoil = 0;
    if (u < 0.18) {
      trig = u / 0.18;
    } else if (u < 0.45) {
      const k = (u - 0.18) / 0.27;
      trig = 1;
      dartOut = Math.round(Math.sin(k * Math.PI * 0.5) * 3.0);
      recoil = k < 0.35 ? -1 : 0;
    } else if (u < 0.72) {
      const k = (u - 0.45) / 0.27;
      trig = 1 - k;
      dartOut = Math.round((1 - k) * 3.0);
    }

    const ox = 3 + recoil, oy = 6;
    for (let j = 0; j < gun.length; j++) {
      const row = gun[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, ch);
      }
    }

    // 引き金（後ろへ引かれる）
    const tx = ox + 6 - (trig > 0.45 ? 1 : 0);
    px(tx, oy + 6, "O"); px(tx, oy + 7, "o");

    // 銃口からぴゅんと少し飛び出して戻る黄色いスポンジ弾（端接触防止で最大19px）
    const dx = Math.min(17, ox + 12 + dartOut);
    px(dx, oy + 2, "Y"); px(dx + 1, oy + 2, "y"); px(dx + 2, oy + 2, "O");
    px(dx, oy + 3, "y"); px(dx + 1, oy + 3, "k"); px(dx + 2, oy + 3, "o");
    return canvas;
  };
})();
return foamdartblaster_8bit;
},
function(){
const digitalpet_8bit = (() => {
  // 育成デジタルペット 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    b: "#226ea8", B: "#4aaeea", c: "#90deff", s: "#daf6ff",
    d: "#8896b4", m: "#c6d2e8", W: "#ffffff",
    g: "#9caa82", G: "#c2cea2", k: "#303c2c",
    y: "#fcd034", Y: "#fff4a0", o: "#ba8012",
    p: "#f876a2", P: "#ffc4d8", r: "#c23668"
  };

  // 水色の卵型携帯デジタルペット（12x14）
  const shell = [
    "....sccs....",
    "...cBBBBc...",
    "..cBBBBBbb..",
    ".sBBBBBBBBb.",
    ".BGGGGGGGGb.",
    ".BGggggggGb.",
    ".BGggggggGb.",
    ".BGggggggGb.",
    ".BGGGGGGGGb.",
    ".bBBBBBBBBb.",
    ".bB.B..B.Bb.",
    "..bbB..Bbb..",
    "...bbBBbb...",
    "....bbbb...."
  ];

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const hop = Math.round(Math.abs(Math.sin(u * Math.PI * 6)) * 1.4);
    const cx = Math.round(10.5 + Math.sin(u * Math.PI * 2) * 1.2);
    const lit = Math.floor(u * 3); // 0,1,2

    // 上部の銀ボールチェーン
    px(10, 2, "W"); px(11, 2, "m");
    px(9, 3, "m"); px(12, 3, "d");
    px(10, 4, "d"); px(11, 4, "m");
    px(10, 5, "c"); px(11, 5, "b");

    // 卵型本体
    const ox = 5, oy = 6;
    for (let j = 0; j < shell.length; j++) {
      const row = shell[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, ch);
      }
    }

    // 液晶内でぴょこぴょこ跳ねる丸いドット絵生物
    const ky = 12 - hop;
    px(cx - 1, ky, "k"); px(cx, ky, "k"); px(cx + 1, ky, "k");
    px(cx - 1, ky + 1, "k"); px(cx, ky + 1, "g"); px(cx + 1, ky + 1, "k");

    // 順に光る3つの丸ボタン
    const btns = [
      [8, 16, "r", "p", "P"],
      [10, 17, "o", "y", "Y"],
      [13, 16, "r", "p", "P"]
    ];
    for (let i = 0; i < 3; i++) {
      const [bx, by, dk, md, hi] = btns[i];
      px(bx, by, i === lit ? hi : md);
      px(bx + (i === 1 ? 1 : 0), by, i === lit ? "W" : dk);
    }
    return canvas;
  };
})();
return digitalpet_8bit;
},
function(){
const toypiano_8bit = (() => {
  // ミニトイピアノ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    r: "#761222", m: "#b61e2e", R: "#e4323e", p: "#ff7270", h: "#ffc2bc",
    w: "#fcfdff", W: "#ffffff", s: "#e4e8f6", g: "#acb4cc",
    k: "#242638", d: "#484c68", y: "#face38", Y: "#fff49e"
  };

  // 赤いミニトイピアノ本体（16x15）
  const piano = [
    ".pppppppppppppp.",
    ".RRRRRRRRRRRRRR.",
    ".RRRRRRRRRRRRRR.",
    ".RRRRRRRRRRRRRR.",
    ".RRRRRyyyyRRRRR.",
    ".mmmmmmmmmmmmmm.",
    "RRRRRRRRRRRRRRRR",
    "RrrrrrrrrrrrrrrR",
    "RWWWWWWWWWWWWWwR",
    "RmWWWWWWWWWWWWmR",
    "rmrrrrrrrrrrrrmr",
    "r.rr........rr.r",
    "..rr........rr..",
    "..rr........rr.."
  ];

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const active = u < 0.72 ? Math.floor((u / 0.72) * 3) : -1;
    const sheenX = Math.round(4 + (Math.sin(u * Math.PI * 2) * 0.5 + 0.5) * 13);

    const ox = 3, oy = 4;
    for (let j = 0; j < piano.length; j++) {
      const row = piano[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, ch);
      }
    }

    // 赤い天板を滑る白い光
    for (let j = 0; j <= 3; j++) {
      const sx = sheenX - j;
      if (sx >= 4 && sx <= 17) px(sx, oy + j, j === 0 ? "W" : "h");
    }

    // 白鍵の区切りと左から右へ3つ沈む鍵盤
    const targets = [0, 2, 4];
    for (let k = 0; k < 7; k++) {
      const kx = ox + 2 + k * 2;
      const down = active >= 0 && targets[active] === k;
      const ky = oy + 8;
      if (down) {
        px(kx, ky, "g");
        px(kx, ky + 1, "s");
        px(kx, ky + 2, "w");
      } else {
        px(kx, ky, "W");
        px(kx, ky + 1, "w");
      }
      if (k < 6 && k !== 2) {
        px(kx + 1, ky, "k");
      } else if (k === 2) {
        px(kx + 1, ky, "s");
      }
      px(kx + 1, ky + 1, "s");
    }
    return canvas;
  };
})();
return toypiano_8bit;
},
function(){
const bouncyball_8bit = (() => {
  // マーブルゴムボール 12fps・24コマ
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    b: "#2274b2", B: "#4ab4ee", c: "#90e0ff", s: "#d6f6ff", W: "#ffffff",
    r: "#a41c30", R: "#ec384a",
    o: "#c28612", y: "#fcd436"
  };

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const r0 = 5.4;
    let cy, rx, ry;
    if (u < 0.16) {
      const k = Math.sin((u / 0.16) * Math.PI);
      rx = r0 + k * 1.8;
      ry = r0 - k * 1.5;
      cy = 19.2 - ry;
    } else {
      const k = (u - 0.16) / 0.84;
      const arc = 4 * k * (1 - k);
      const stretch = Math.abs(1 - 2 * k) * 0.5;
      rx = r0 - stretch * 0.6;
      ry = r0 + stretch * 0.6;
      cy = 19.2 - ry - arc * 6.0;
    }

    const cx = 10.5;
    const swirlRot = u * Math.PI * 2;
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const d = Math.sqrt(d2);
        let k = d > 0.80 ? "b" : dy > 0.35 ? "B" : dy < -0.3 ? "s" : "c";

        // くっきりした赤と黄の2本の渦巻きリボン
        if (d < 0.78) {
          const ang = Math.atan2(dy, dx) + swirlRot + d * 1.8;
          const s = Math.sin(ang);
          if (s > 0.55) k = dy > 0.3 ? "r" : "R";
          else if (s < -0.55) k = dy > 0.3 ? "o" : "y";
        }
        if (dx > -0.58 && dx < -0.15 && dy > -0.68 && dy < -0.25) k = "W";
        ctx.fillStyle = P[k];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return bouncyball_8bit;
},
function(){
const clackertoy_8bit = (() => {
  // カチカチボール玩具 12fps・24コマ
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    b: "#123890", B: "#2478e4", c: "#58b4ff", s: "#c0ecff",
    r: "#881426", R: "#dc2636", p: "#ff6662", h: "#ffc0b8",
    W: "#ffffff", m: "#b8c4dc", y: "#fcd84a"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function line(x0, y0, x1, y1, k) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx - dy;
    for (;;) {
      px(x0, y0, k);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }

  function ball(cx, cy) {
    cx = Math.round(cx); cy = Math.round(cy);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 5) continue;
        let k = "R";
        if (dx < 0 && dy < 0) k = d2 <= 2 ? "W" : "h";
        else if (dx <= 0 && dy <= 0) k = "p";
        else if (dx >= 1 && dy >= 1) k = "r";
        px(cx + dx, cy + dy, k);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const swing = Math.abs(Math.sin(u * Math.PI));
    const theta = 0.28 + Math.pow(swing, 0.72) * 0.85;
    const pivX = 10.5, pivY = 7.0;
    const len = 7.6;

    const lx = pivX - Math.sin(theta) * len;
    const ly = pivY + Math.cos(theta) * len;
    const rx = pivX + Math.sin(theta) * len;
    const ry = pivY + Math.cos(theta) * len;

    // 2本の白いひも
    line(pivX - 0.5, pivY, lx, ly, "W");
    line(pivX + 0.5, pivY, rx, ry, "m");

    if (swing < 0.14) {
      px(10, 14, "y"); px(11, 15, "W"); px(10, 17, "y");
    }

    // 青い持ち手リング
    const ring = [
      ".sBB.",
      "cB.Bb",
      "B...b",
      ".bBb."
    ];
    for (let j = 0; j < ring.length; j++) {
      for (let i = 0; i < ring[j].length; i++) {
        const ch = ring[j][i];
        if (ch !== ".") px(8 + i, 3 + j, ch);
      }
    }
    px(10, 7, "b"); px(11, 7, "B");

    ball(lx, ly);
    ball(rx, ry);
    return canvas;
  };
})();
return clackertoy_8bit;
},
function(){
const stackingrings_8bit = (() => {
  // 輪積みタワー 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    wd: "#8a582e", w: "#c68c4e", W: "#eebe7a", wh: "#fce2a8",
    b: "#143c94", B: "#2a7ee8", bc: "#7acaff",
    g: "#166e3a", G: "#30c058", gc: "#92f49e",
    y: "#a87a10", Y: "#fad62c", yc: "#fff6a0",
    o: "#a44212", O: "#f88422", oc: "#ffcc76",
    r: "#8e162a", R: "#e4303c", rc: "#ff8c88"
  };

  function ring(cx, y, hw, dk, md, hi) {
    for (let x = cx - hw; x <= cx + hw; x++) {
      ctx.fillStyle = P[x === cx - hw || x < cx - 1 ? hi : x === cx + hw ? dk : md];
      ctx.fillRect(x, y, 1, 1);
      ctx.fillStyle = P[x < cx ? md : dk];
      ctx.fillRect(x, y + 1, 1, 1);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let lift = 0, wobble = 0;
    if (u < 0.22) lift = Math.sin((u / 0.22) * Math.PI * 0.5) * 3.8;
    else if (u < 0.64) {
      lift = 3.8;
      wobble = Math.sin(((u - 0.22) / 0.42) * Math.PI * 4) * 1.1;
    } else if (u < 0.84) {
      const k = (u - 0.64) / 0.20;
      lift = (1 - k * k) * 3.8;
    }

    const cx = 10;
    // 支柱（上端が見える）
    ctx.fillStyle = P.W; ctx.fillRect(cx, 5, 1, 3);
    ctx.fillStyle = P.w; ctx.fillRect(cx + 1, 5, 1, 3);

    // 木製の丸台座
    for (let x = 3; x <= 18; x++) {
      ctx.fillStyle = P[x < 9 ? "wh" : x < 15 ? "W" : "w"];
      ctx.fillRect(x, 17, 1, 1);
      ctx.fillStyle = P[x < 12 ? "w" : "wd"];
      ctx.fillRect(x, 18, 1, 1);
    }
    ctx.fillStyle = P.wd; ctx.fillRect(4, 19, 14, 1);

    // 下から青・緑・黄・橙の4輪
    ring(cx, 15, 6, "b", "B", "bc");
    ring(cx + 0, 15, 6, "b", "B", "bc");
    ring(11, 15, 6, "b", "B", "bc");
    ring(10, 13, 5, "g", "G", "gc");
    ring(11, 13, 5, "g", "G", "gc");
    ring(10, 11, 4, "y", "Y", "yc");
    ring(11, 11, 4, "y", "Y", "yc");
    ring(10, 9, 3, "o", "O", "oc");
    ring(11, 9, 3, "o", "O", "oc");

    // ふわっと宙へ浮かんで揺れ、すとんと収まる一番上の赤い輪
    const ry = Math.round(7 - lift);
    const rx = Math.round(10 + wobble);
    for (let x = rx - 2; x <= rx + 3; x++) {
      ctx.fillStyle = P[x <= rx - 1 ? "rc" : x === rx + 3 ? "r" : "R"];
      ctx.fillRect(x, ry, 1, 1);
      ctx.fillStyle = P[x <= rx ? "R" : "r"];
      ctx.fillRect(x, ry + 1, 1, 1);
    }
    return canvas;
  };
})();
return stackingrings_8bit;
},
function(){
const shapesorter_8bit = (() => {
  // 型はめパズルボックス 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    wd: "#82522a", w: "#b87e44", W: "#e2ae6c", wh: "#fada9e",
    k: "#36241c", d: "#543624",
    r: "#881628", R: "#e02e3a", p: "#ff706c", h: "#ffc4c0"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let drop = 0;
    if (u < 0.30) drop = u / 0.30;
    else if (u < 0.55) drop = 1;
    else if (u < 0.85) drop = 1 - (u - 0.55) / 0.30;

    // 明るい木製の立方体（斜め正面）
    for (let y = 7; y <= 19; y++) {
      for (let x = 4; x <= 17; x++) {
        const cx = 10.5;
        if (y <= 12) {
          // 上面ひし形
          const dx = Math.abs(x - cx) / 7.2;
          const dy = Math.abs(y - 9.5) / 3.0;
          if (dx + dy <= 1.05) px(x, y, dx + dy > 0.85 ? "W" : "wh");
        } else {
          // 左面・右面
          const edge = Math.min(x - 4, 17 - x);
          const off = y - 13;
          if (x <= 10) {
            const topY = 10 + Math.floor((x - 4) * 0.45);
            if (y >= topY && y <= 17 + Math.floor((x - 4) * 0.3)) {
              px(x, y, edge === 0 ? "w" : "W");
            }
          } else {
            const topY = 10 + Math.floor((17 - x) * 0.45);
            if (y >= topY && y <= 17 + Math.floor((17 - x) * 0.3)) {
              px(x, y, x === 11 ? "W" : off > 5 ? "wd" : "w");
            }
          }
        }
      }
    }

    // 上面の星穴
    px(10, 8, "d"); px(11, 8, "d");
    px(9, 9, "k"); px(10, 9, "k"); px(11, 9, "k"); px(12, 9, "k");
    px(10, 10, "k"); px(11, 10, "d");

    // 左側面の丸穴
    px(6, 14, "k"); px(7, 14, "d");
    px(6, 15, "d"); px(7, 15, "k");

    // 右側面の三角穴
    px(14, 13, "k");
    px(13, 14, "k"); px(14, 14, "d"); px(15, 14, "k");
    px(13, 15, "d"); px(14, 15, "k"); px(15, 15, "d");

    // 宙から上の星穴へすっと吸い込まれる赤い星型ブロック
    const sy = Math.round(2 + drop * 6);
    if (drop < 0.96) {
      px(10, sy, "h"); px(11, sy, "p");
      px(8, sy + 1, "p"); px(9, sy + 1, "R"); px(10, sy + 1, "R"); px(11, sy + 1, "R"); px(12, sy + 1, "r");
      px(9, sy + 2, "R"); px(10, sy + 2, "R"); px(11, sy + 2, "r");
      px(9, sy + 3, "r"); px(12, sy + 3, "r");
    } else {
      // 穴にぴたりと収まった赤い星の上端
      px(10, 8, "p"); px(11, 8, "R");
      px(9, 9, "R"); px(10, 9, "h"); px(11, 9, "R"); px(12, 9, "r");
      px(10, 10, "r"); px(11, 10, "r");
    }
    return canvas;
  };
})();
return shapesorter_8bit;
},
function(){
const beadcoaster_8bit = (() => {
  // ルーピングビーズ玩具 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    wd: "#88582e", w: "#c48a4e", W: "#ecbc78", wh: "#fce2a8",
    r: "#88182a", R: "#de2e3a", rp: "#ff7670",
    b: "#123a94", B: "#2a7ee8", bc: "#76c8ff",
    y: "#ac7a10", Y: "#fad230", yh: "#fff8a2",
    g: "#166e3a", G: "#30c458", gh: "#9cf6a2",
    p: "#b04870", P: "#f280aa", ph: "#ffccde"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function redPt(u) {
    const x = 4 + u * 13;
    const y = 16 - Math.sin(u * Math.PI) * 10 - Math.sin(u * Math.PI * 2) * 2.2;
    return [x, y];
  }

  function bluePt(u) {
    const x = 5 + u * 12;
    const y = 16 - Math.sin(u * Math.PI) * 12.2 + Math.sin(u * Math.PI * 2) * 1.4;
    return [x, y];
  }

  function bead(cx, cy, dk, md, hi) {
    cx = Math.round(cx); cy = Math.round(cy);
    px(cx - 1, cy - 1, hi); px(cx, cy - 1, md);
    px(cx - 1, cy, md); px(cx, cy, dk);
    px(cx + 1, cy, md);
    px(cx, cy + 1, dk);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;

    // 木製の丸台座
    for (let x = 3; x <= 18; x++) {
      px(x, 16, x < 10 ? "wh" : "W");
      px(x, 17, x < 12 ? "W" : "w");
      if (x >= 4 && x <= 17) px(x, 18, x < 10 ? "w" : "wd");
    }

    // 奥の青い波ワイヤー
    for (let i = 0; i <= 40; i++) {
      const [wx, wy] = bluePt(i / 40);
      px(Math.round(wx), Math.round(wy), i < 20 ? "bc" : "B");
    }

    // 手前の赤い波ワイヤー
    for (let i = 0; i <= 40; i++) {
      const [wx, wy] = redPt(i / 40);
      px(Math.round(wx), Math.round(wy), i < 20 ? "rp" : "R");
    }

    // 黄色・緑・ピンクの木玉がワイヤー上を滑らかに往復
    const yPos = 0.14 + (Math.sin(u * Math.PI * 2) * 0.5 + 0.5) * 0.72;
    const gPos = 0.86 - (Math.sin(u * Math.PI * 2 + 0.8) * 0.5 + 0.5) * 0.72;
    const pPos = 0.18 + (Math.cos(u * Math.PI * 2) * 0.5 + 0.5) * 0.38;

    const [bx1, by1] = bluePt(gPos);
    const [bx2, by2] = redPt(yPos);
    const [bx3, by3] = bluePt(pPos);
    bead(bx3, by3, "p", "P", "ph");
    bead(bx1, by1, "g", "G", "gh");
    bead(bx2, by2, "y", "Y", "yh");
    return canvas;
  };
})();
return beadcoaster_8bit;
}
]);
