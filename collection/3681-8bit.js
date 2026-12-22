window.pixelBatch("3681-8bit",[
function(){
const cardbooster_8bit = (() => {
  // トレカパック 12fps・44コマ
  const S = 22, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#162248", n: "#263c7a", l: "#4c6cb6",
    d: "#ba8618", g: "#f8ca3a", G: "#fff292",
    w: "#ffffff",
    p: "#fc76a8", c: "#70e8ff", m: "#86f898", y: "#ffe060"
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

    let peek = 0;
    if (t >= 6 && t <= 16) peek = Math.round((t - 6) / 10 * 3);
    else if (t > 16 && t <= 28) peek = 3;
    else if (t > 28 && t <= 38) peek = Math.round((1 - (t - 28) / 10) * 3);

    // 覗く七色のレアカード
    if (peek > 0) {
      const cols = ["p", "c", "m", "y"];
      for (let y = 5 - peek; y <= 6; y++) {
        for (let x = 7; x <= 14; x++) {
          const idx = ((Math.floor((x + y - t * 0.4) / 2)) % 4 + 4) % 4;
          px(x, y, (y === 5 - peek || x === 7 || x === 14) ? "w" : cols[idx]);
        }
      }
    }

    // 濃紺と金のぎざぎざ封切りパック
    const topOpen = peek > 0 ? 1 : 0;
    for (let y = 3 + topOpen; y <= 19; y++) {
      for (let x = 5; x <= 16; x++) {
        if ((y === 3 + topOpen || y === 19) && (x % 2 === 1)) continue;
        let ch = "n";
        if (y <= 5 + topOpen || y >= 17) {
          ch = x % 2 === 0 ? "g" : "d";
          if (x <= 7) ch = "G";
          if (y === 5 + topOpen || y === 17) ch = "d";
        } else {
          if (x <= 6 || y <= 7) ch = "l";
          else if (x >= 15 || y >= 16) ch = "D";
          if (peek > 1 && Math.abs(((x + y - t * 0.8) % 14 + 14) % 14 - 2) < 1) ch = "w";
        }
        px(x, y, ch);
      }
    }

    // 両脇の金線と中央の菱形紋章
    for (let y = 6 + topOpen; y <= 16; y++) { px(6, y, "g"); px(15, y, "d"); }
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const m = Math.abs(dx) + Math.abs(dy);
        if (m > 3) continue;
        px(10 + dx, 11 + dy, m === 3 ? "g" : m === 2 ? "G" : m === 1 ? "l" : "w");
      }
    }

    // レアカードのきらめき
    if (peek >= 2) {
      const sx = 13, sy = 4 - Math.round(peek * 0.3);
      px(sx, sy, "w"); px(sx - 1, sy, "y"); px(sx + 1, sy, "y");
      px(sx, sy - 1, "w"); px(sx, sy + 1, "w");
    }

    return canvas;
  };
})();
return cardbooster_8bit;
},
function(){
const dominochain_8bit = (() => {
  // 連なるドミノ倒し 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#a41826", r: "#e8343e", rl: "#ff8682",
    O: "#ba4e14", o: "#f48622", ol: "#ffc25c",
    Y: "#c28e14", y: "#fcd430", yl: "#fff492",
    G: "#1a8444", g: "#36be60", gl: "#8aee98",
    B: "#1a52b6", b: "#3a92f6", bl: "#92d6ff",
    w: "#ffffff"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function drawDomino(bx, by, lean, d, m, l) {
    const ca = Math.cos(lean), sa = Math.sin(lean);
    for (let ly = -8; ly <= 0; ly += 0.5) {
      for (let lx = -2; lx <= 0; lx += 0.5) {
        const wx = Math.round(bx + lx * ca - ly * sa);
        const wy = Math.round(by + lx * sa + ly * ca);
        let ch = lx === 0 ? d : lx === -2 ? l : m;
        if (Math.abs(ly + 4) < 0.6) ch = d;
        if (lx === -2 && ly < -6.5) ch = "w";
        px(wx, wy, ch);
      }
    }
  }

  const tiles = [
    { x: 4, y: 15, d: "R", m: "r", l: "rl", delay: 0 },
    { x: 7, y: 16, d: "O", m: "o", l: "ol", delay: 4 },
    { x: 10, y: 17, d: "Y", m: "y", l: "yl", delay: 8 },
    { x: 13, y: 16, d: "G", m: "g", l: "gl", delay: 12 },
    { x: 16, y: 15, d: "B", m: "b", l: "bl", delay: 16 }
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    for (let i = 0; i < tiles.length; i++) {
      const ti = tiles[i];
      const maxLean = i === 4 ? 0.72 : 0.52;
      let lean = 0;
      if (t <= 26) {
        const u = Math.max(0, Math.min(1, (t - ti.delay) / 8));
        lean = u * u * maxLean;
      } else {
        const rev = (4 - i) * 3;
        const u = Math.max(0, Math.min(1, (t - 26 - rev) / 8));
        lean = (1 - u * u) * maxLean;
      }
      drawDomino(ti.x, ti.y, lean, ti.d, ti.m, ti.l);
    }

    return canvas;
  };
})();
return dominochain_8bit;
},
function(){
const colorcardgame_8bit = (() => {
  // 色札カードゲーム 12fps・44コマ
  const S = 22, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#9aa8c4", w: "#fcfdff",
    R: "#a41826", r: "#e8343e", rl: "#ff8682",
    B: "#1a52b6", b: "#3a92f6", bl: "#92d6ff",
    Y: "#c28e14", y: "#fcd430", yl: "#fff494",
    G: "#1a8444", g: "#38c262", gl: "#8af09a"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function card(cx, cy, ang, d, m, l) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const hw = 3.2, hh = 5.0;
    for (let y = Math.floor(cy - 7); y <= Math.ceil(cy + 7); y++) {
      for (let x = Math.floor(cx - 7); x <= Math.ceil(cx + 7); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        if (Math.abs(lx) > hw || Math.abs(ly) > hh) continue;
        if (Math.abs(lx) > hw - 0.8 && Math.abs(ly) > hh - 0.8) continue;
        let ch = "w";
        if (Math.abs(lx) > hw - 0.8 || Math.abs(ly) > hh - 0.8) {
          ch = lx + ly > 0.5 ? "s" : "w";
        } else {
          ch = (lx < -1.8 && ly < -2.2) ? l : (lx > 1.3 || ly > 2.8 ? d : m);
          const od = Math.hypot((lx + ly * 0.2) / 1.5, (ly - lx * 0.15) / 2.2);
          if (od < 0.95 && od > 0.52) ch = "w";
        }
        px(x, y, ch);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sway = Math.sin((t / N) * Math.PI * 2) * 0.05;

    const fan = [
      { cx: 6, cy: 13, a: -0.44 + sway, d: "R", m: "r", l: "rl" },
      { cx: 8, cy: 12, a: -0.22 + sway, d: "G", m: "g", l: "gl" },
      { cx: 11, cy: 11, a: sway, d: "Y", m: "y", l: "yl" },
      { cx: 13, cy: 12, a: 0.22 + sway, d: "R", m: "r", l: "rl" },
      { cx: 15, cy: 13, a: 0.42 + sway, d: "B", m: "b", l: "bl" }
    ];

    let lift = 0, behind = false, sx = 0;
    if (t >= 6 && t <= 16) {
      const u = (t - 6) / 10;
      lift = Math.sin(u * Math.PI) * 4;
      sx = -u * 2;
    } else if (t > 16 && t <= 28) {
      behind = true;
      lift = 1.5 - Math.abs((t - 22) / 6) * 1.5;
      sx = -2;
    } else if (t > 28 && t <= 38) {
      const u = (t - 28) / 10;
      lift = Math.sin(u * Math.PI) * 3.5;
      sx = -(1 - u) * 2;
    }

    const b = fan[4];
    if (behind) card(b.cx + sx, b.cy - lift, b.a - 0.14, b.d, b.m, b.l);
    for (let i = 0; i < 4; i++) card(fan[i].cx, fan[i].cy, fan[i].a, fan[i].d, fan[i].m, fan[i].l);
    if (!behind) card(b.cx + sx, b.cy - lift, b.a, b.d, b.m, b.l);

    return canvas;
  };
})();
return colorcardgame_8bit;
},
function(){
const bingocage_8bit = (() => {
  // ビンゴ抽選ケージ 12fps・44コマ
  const S = 22, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#282a3c", m: "#484c66", l: "#747c9a",
    s: "#929eb8", S: "#ced8ec", w: "#fcfeff",
    R: "#a41826", r: "#ea343e", p: "#ff8682",
    b: "#2a80ec", y: "#fcd234", g: "#36c262", K: "#f876a8"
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

  function line(x0, y0, x1, y1, ch) {
    let a = Math.round(x0), b = Math.round(y0);
    const c = Math.round(x1), d = Math.round(y1);
    const dx = Math.abs(c - a), sx = a < c ? 1 : -1;
    const dy = -Math.abs(d - b), sy = b < d ? 1 : -1;
    let err = dx + dy;
    for (let i = 0; i < 32; i++) {
      px(a, b, ch);
      if (a === c && b === d) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }

  const balls = [
    { a: 0.4, r: 3.1, c: "r" },
    { a: 1.5, r: 2.8, c: "b" },
    { a: 2.6, r: 3.3, c: "y" },
    { a: 3.8, r: 2.6, c: "g" },
    { a: 4.9, r: 3.0, c: "K" }
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const rot = (t / N) * Math.PI * 2;
    const cx = 9.5, cy = 8.8, R = 5.6;

    // 黒い金属台座と支柱
    rect(3, 18, 16, 19, "k");
    rect(4, 17, 15, 17, "l");
    rect(3, 9, 4, 17, "m");
    rect(15, 9, 16, 17, "k");

    // 回転する背面の網線
    for (let i = 0; i < 4; i++) {
      const a = rot + i * Math.PI / 4;
      const amp = Math.cos(a) * R;
      for (let d = -Math.PI / 2; d <= Math.PI / 2; d += 0.35) {
        px(Math.round(cx + Math.cos(d) * amp), Math.round(cy + Math.sin(d) * R), "s");
      }
    }

    // 中で弾む色とりどりの丸玉
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      const ba = b.a + rot * (i % 2 === 0 ? 1.5 : 1.0);
      const bx = Math.round(cx + Math.cos(ba) * b.r);
      const by = Math.round(cy + 1 + Math.sin(ba) * b.r * 0.72);
      px(bx, by, b.c); px(bx + 1, by, b.c);
      px(bx, by - 1 >= 4 ? by - 1 : by, "w");
      px(bx, by + 1 <= 13 ? by + 1 : by, b.c);
    }

    // 銀の金網ドラム外枠
    for (let a = 0; a < Math.PI * 2; a += 0.16) {
      const mx = Math.round(cx + Math.cos(a) * R);
      const my = Math.round(cy + Math.sin(a) * R);
      px(mx, my, Math.sin(a) < -0.3 && Math.cos(a) < 0 ? "S" : Math.cos(a) + Math.sin(a) < 0 ? "s" : "l");
    }
    // 水平網バンド
    for (let x = 5; x <= 14; x += 2) px(x, 9, "l");
    px(9, 9, "S"); px(10, 9, "l");

    // 右の赤い持ち手ハンドル
    const ca = rot + 0.4;
    const ax = Math.round(16 + Math.cos(ca) * 2.2);
    const ay = Math.round(9 + Math.sin(ca) * 2.8);
    line(15, 9, ax, ay, "S");
    px(ax + 1, ay, "r"); px(ax + 2, ay, "R");
    px(ax + 1, ay - 1, "p");

    // 下の銀受け皿
    rect(6, 15, 13, 16, "k");
    rect(6, 14, 13, 14, "w");
    rect(6, 17, 13, 17, "S");

    // 一個の赤い玉が受け皿へ転がり出て戻る
    if (t >= 16 && t <= 39) {
      let rx = 9, ry = 14;
      if (t <= 22) { const u = (t - 16) / 6; rx = 9 + u * 2; ry = 13 + u * u * 2; }
      else if (t <= 32) { rx = 11; ry = 15; }
      else { const u = (t - 32) / 7; rx = 11 - u * 2; ry = 15 - Math.sin(u * Math.PI); }
      const ix = Math.round(rx), iy = Math.round(ry);
      px(ix, iy, "r"); px(ix + 1, iy, "R"); px(ix, iy - 1, "p");
    }

    return canvas;
  };
})();
return bingocage_8bit;
},
function(){
const dartarcade_8bit = (() => {
  // 電子ダーツマシン 12fps・44コマ
  const S = 22, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#222638", m: "#3a405a", l: "#5e688a",
    B: "#1872e0", b: "#44b2ff", c: "#b0ecff",
    r: "#e02e38", g: "#28b056", C: "#f4ecd6", t: "#1c1e2c",
    y: "#fcd63a", w: "#ffffff"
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

    // 黒い縦型電子ダーツ筐体
    rect(5, 2, 16, 19, "k");
    rect(4, 18, 17, 19, "k");
    rect(6, 3, 15, 18, "m");
    rect(7, 14, 14, 18, "k");

    // 青いネオン縁取り
    const neon = (t >= 10 && t <= 26 && t % 2 === 0) ? "c" : "b";
    for (let y = 2; y <= 19; y++) { px(5, y, neon); px(16, y, neon); }
    for (let x = 5; x <= 16; x++) px(x, 2, neon);

    // 上部の3つの赤・黄・緑ランプ
    const lamps = [
      { x: 8, on: t >= 12 && t <= 32, c: "r" },
      { x: 10, on: t >= 18 && t <= 32, c: "y" },
      { x: 13, on: t >= 24 && t <= 32, c: "g" }
    ];
    rect(7, 4, 14, 5, "t");
    for (const lp of lamps) {
      px(lp.x, 4, lp.on ? "w" : "k");
      px(lp.x + 1, 4, lp.on ? lp.c : "k");
    }

    // 丸い電子ボードと広がるリング光
    const cx = 10.5, cy = 9.5, R = 3.8;
    const pulseR = t <= 22 ? (t / 22) * 4.2 : -1;
    for (let y = 6; y <= 13; y++) {
      for (let x = 7; x <= 14; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const seg = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * 8) % 2;
        let ch = d < 1.1 ? "r" : d < 2.0 ? "g" : (d > 3.0 ? (seg === 0 ? "r" : "g") : (seg === 0 ? "C" : "t"));
        if (pulseR >= 0 && Math.abs(d - pulseR) < 0.65) ch = pulseR < 2 ? "w" : "c";
        px(x, y, ch);
      }
    }

    // 下部の青いコントロールバー
    rect(7, 15, 14, 16, "B");
    px(8, 15, "r"); px(10, 15, "y"); px(13, 15, "g");

    return canvas;
  };
})();
return dartarcade_8bit;
},
function(){
const gamecartridge_8bit = (() => {
  // レトロゲームカセット 12fps・40コマ
  const S = 22, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#868ea2", g: "#bac2d4", W: "#e8eef8", w: "#ffffff",
    b: "#287ede", B: "#62c0ff",
    o: "#ee6c22", O: "#ffb242", y: "#ffec7e",
    D: "#ba8618", d: "#f8ce3c", Y: "#fff698", k: "#262a3e"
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
    const yOff = 1 - Math.round(Math.max(0, Math.sin((t / 20) * Math.PI)) * 2);

    // 灰色の角丸プラスチック外装
    for (let y = 4; y <= 18; y++) {
      for (let x = 3; x <= 18; x++) {
        if ((y === 4) && (x === 3 || x === 18)) continue;
        if (y > 16 && (x < 5 || x > 16)) continue;
        let ch = "g";
        if (y === 4 || x === 3) ch = "W";
        else if (y === 18 || x === 18) ch = "s";
        px(x, y + yOff, ch);
      }
    }
    // 横のグリップ溝
    for (let y = 6; y <= 10; y += 2) {
      px(3, y + yOff, "s"); px(4, y + yOff, "s");
      px(17, y + yOff, "s"); px(18, y + yOff, "s");
    }
    // 上部の凹み帯
    rect(6, 5 + yOff, 15, 6 + yOff, "s");
    rect(7, 5 + yOff, 14, 5 + yOff, "W");

    // 水色と橙の絵柄ラベル
    for (let y = 8; y <= 14; y++) {
      for (let x = 6; x <= 15; x++) {
        const wave = 11.5 + Math.sin((x - 6) * 0.5) * 0.9;
        let ch = y < 10 ? "B" : "b";
        if (Math.hypot(x - 10.5, y - 10.5) < 2 && y < wave) ch = "y";
        if (y >= wave) ch = y < wave + 1 ? "O" : "o";
        if (Math.abs((x - 6) + (y - 8) - 6) < 0.7) ch = "w";
        px(x, y + yOff, ch);
      }
    }

    // 下部の金端子と白い光沢スイープ
    rect(5, 16 + yOff, 16, 18 + yOff, "k");
    const sweepX = 4 + Math.round((t / N) * 14);
    for (let x = 6; x <= 15; x += 2) {
      let ch = "d";
      if (Math.abs(x - sweepX) <= 1) ch = "w";
      else if (Math.abs(x - sweepX) <= 2) ch = "Y";
      px(x, 17 + yOff, ch);
      px(x, 18 + yOff, ch === "w" ? "Y" : "D");
    }

    return canvas;
  };
})();
return gamecartridge_8bit;
},
function(){
const gamedisk_8bit = (() => {
  // レトロゲームディスク 12fps・40コマ
  const S = 22, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#c28e14", r: "#e0ac1c", y: "#f8d02e", Y: "#fff080",
    s: "#8a94ae", S: "#ced8ec", w: "#ffffff", k: "#282c3e"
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
    const spin = (t / N) * Math.PI * 2;
    const sweep = -4 + (t / N) * 38;

    // 鮮やかな黄色い正方形ジャケット
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        if ((y === 2 || y === 19) && (x === 2 || x === 19)) continue;
        if (x >= 18 && y >= 5 && y <= 6) continue;
        let ch = "y";
        if (y === 2 || x === 2) ch = "Y";
        else if (y === 19 || x === 19) ch = "D";
        const d = (x + y) - sweep;
        if (Math.abs(d) <= 1.0) ch = "w";
        else if (Math.abs(d) <= 2.2 && ch !== "D") ch = "Y";
        px(x, y, ch);
      }
    }

    // 上部の溝と右上の丸窓
    rect(4, 3, 13, 4, "r");
    rect(5, 3, 12, 3, "Y");
    px(16, 4, "k"); px(15, 5, "k"); px(16, 5, "k"); px(15, 4, "s");

    // 下部のラベル溝
    rect(4, 16, 17, 17, "D");
    rect(5, 16, 16, 16, "r");

    // 中央の銀の回転ハブ
    const cx = 10.5, cy = 10.5, R = 4.5;
    for (let y = 6; y <= 15; y++) {
      for (let x = 6; x <= 15; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        if (d > R - 0.8) { px(x, y, "k"); continue; }
        const w = Math.cos((Math.atan2(dy, dx) - spin) * 2);
        let ch = w > 0.4 ? "w" : w > -0.25 ? "S" : "s";
        if (Math.abs(dx) < 0.9 && Math.abs(dy) < 0.9) ch = "k";
        const rx = dx * Math.cos(-spin) - dy * Math.sin(-spin);
        const ry = dx * Math.sin(-spin) + dy * Math.cos(-spin);
        if (rx > 1.3 && rx < 3.0 && Math.abs(ry) < 0.9) ch = "k";
        px(x, y, ch);
      }
    }

    return canvas;
  };
})();
return gamedisk_8bit;
},
function(){
const saveslot_8bit = (() => {
  // セーブスロット枠 12fps・44コマ
  const S = 22, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#162252", b: "#223886", l: "#3c5cbc",
    s: "#c2cee4", w: "#ffffff",
    k: "#1a2448", i: "#445c94",
    d: "#c28e16", y: "#fcd438", Y: "#fff69a",
    r: "#ea3e4c", g: "#44c676", c: "#52b6ff"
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

    // 白縁の濃い青い角丸ドット窓
    for (let y = 4; y <= 17; y++) {
      for (let x = 2; x <= 19; x++) {
        if ((y === 4 || y === 17) && (x === 2 || x === 19)) continue;
        let ch = y < 8 ? "l" : y > 13 ? "D" : "b";
        if (y === 4 || x === 2) ch = "w";
        else if (y === 17 || x === 19) ch = "s";
        px(x, y, ch);
      }
    }

    let sel = 0;
    if (t >= 11 && t < 22) sel = 1;
    else if (t >= 22 && t < 33) sel = 2;
    else if (t >= 33 && t < 38) sel = 1;
    const bobX = t % 6 < 3 ? 1 : 0;

    const ys = [6, 10, 14];
    const dots = ["r", "g", "c"];
    for (let i = 0; i < 3; i++) {
      const sy = ys[i], act = i === sel;
      rect(8, sy, 17, sy + 1, act ? "y" : "i");
      if (act) rect(8, sy, 17, sy, "Y");
      rect(8, sy + 1, 17, sy + 1, act ? "d" : "k");
      px(8, sy, dots[i]);
      rect(10, sy, 15, sy, act ? "w" : "l");
    }

    // 左の白い三角カーソル
    const cy = ys[sel];
    const cx = 4 + bobX;
    px(cx, cy - 1, "w");
    px(cx, cy, "w"); px(cx + 1, cy, "w");
    px(cx, cy + 1, "s");

    return canvas;
  };
})();
return saveslot_8bit;
},
function(){
const arcadetoken_8bit = (() => {
  // アーケードコイン 12fps・40コマ
  const S = 20, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#6e7892", s: "#9ca8c4", S: "#cedaee", h: "#f4f8ff",
    w: "#ffffff", k: "#525a72", y: "#fff298"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function inStar(dx, dy, rO, rI) {
    const a = Math.atan2(dy, dx) + Math.PI / 2;
    const step = Math.PI / 5;
    const r = Math.hypot(dx, dy);
    const local = ((a % (step * 2)) + step * 2) % (step * 2);
    const k = local > step ? step * 2 - local : local;
    return r <= rO + (rI - rO) * (k / step);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const cx = 9.5, cy = 9.5, R = 7.4;

    const th = t <= 28 ? (t / 28) * Math.PI * 2 : 0;
    const cosT = Math.cos(th), absC = Math.abs(cosT);
    const rx = Math.max(1.0, R * absC);
    const edge = cosT >= 0 ? 1 : -1;
    const thick = Math.max(1, Math.round(1.8 * (1 - absC * 0.4)));

    // 銀コインの側面厚み
    for (let y = 2; y <= 17; y++) {
      const dy = y - cy;
      if (Math.abs(dy) > R) continue;
      const hw = rx * Math.sqrt(Math.max(0, 1 - (dy / R) ** 2));
      const xA = Math.round(cx - hw);
      const xB = Math.round(cx + hw + edge * thick);
      for (let x = Math.min(xA, xB); x <= Math.max(xA, xB); x++) {
        px(x, y, y % 2 === 0 ? "D" : "s");
      }
    }

    // 銀コイン表面と五芒星
    const flash = t >= 30 && t <= 36;
    const sheen = Math.sin(th * 2) * 5;
    for (let y = 2; y <= 17; y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / Math.max(0.12, absC);
        const dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        let ch = "s";
        if (d > R - 1.3) ch = dx + dy < -2 ? "S" : dx + dy > 3 ? "k" : "D";
        else if (d > R - 2.0) ch = "k";
        else if (absC > 0.28 && inStar(dx, dy, 4.6, 2.0)) ch = flash ? "w" : (dx + dy < 0 ? "w" : "h");
        else if (absC > 0.28 && inStar(dx + 0.7, dy + 0.7, 4.7, 2.1)) ch = "k";
        else ch = Math.abs((dx + dy) - sheen) < 1.8 ? "S" : (dx + dy > 2 ? "D" : "s");
        px(x, y, ch);
      }
    }

    // 正面を向いたときの星のきらめき
    if (flash) {
      const len = (t === 32 || t === 33) ? 3 : 2;
      for (let i = -len; i <= len; i++) {
        px(10 + i, 10, Math.abs(i) < 2 ? "w" : "y");
        px(10, 10 + i, Math.abs(i) < 2 ? "w" : "y");
      }
    }

    return canvas;
  };
})();
return arcadetoken_8bit;
},
function(){
const insertcoin_8bit = (() => {
  // コイン投入口 12fps・44コマ
  const S = 22, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#262a3a", m: "#40465e", l: "#68708e", k: "#12141e",
    s: "#8a96b2", S: "#cedaec", w: "#ffffff",
    R: "#8e1622", r: "#d62a34", p: "#ff726c", h: "#ffd8ba",
    d: "#c28a16", g: "#fcce34", G: "#fff696"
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

    // 黒い金属プレート
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        if ((y === 2 || y === 19) && (x === 2 || x === 19)) continue;
        let ch = y % 3 === 0 ? "D" : "m";
        if (y === 2 || x === 2) ch = "l";
        else if (y === 19 || x === 19) ch = "D";
        px(x, y, ch);
      }
    }
    rect(4, 4, 17, 17, "D");
    px(3, 3, "S"); px(18, 3, "S"); px(3, 18, "S"); px(18, 18, "S");

    // 左の赤い発光返却ボタン
    const ph = Math.sin((t / 22) * Math.PI * 2);
    const bCol = ph > 0.15 ? "p" : ph > -0.35 ? "r" : "R";
    rect(6, 8, 10, 13, "k");
    rect(6, 8, 9, 12, bCol);
    if (ph > 0.15) rect(7, 9, 8, 11, "h");
    px(6, 8, "w");

    // 右の縦長銀色硬貨スリット
    rect(12, 6, 15, 15, "S");
    rect(15, 6, 15, 15, "s");
    px(12, 6, "w");
    rect(13, 8, 14, 13, "k");

    // 金メダルがスリットへ吸い込まれる
    if (t <= 26) {
      const u = t / 26;
      const cx = u < 0.55 ? 18 - (u / 0.55) * 4 : 14;
      const half = u < 0.55 ? 1.5 : Math.max(0.4, 1.0 * (1 - (u - 0.55) / 0.45));
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx / half, dy / 2.2) > 1) continue;
          if (u >= 0.55 && dx < 0) continue;
          px(Math.round(cx) + dx, 10 + dy, dx + dy < 0 ? "G" : dx + dy > 1 ? "d" : "g");
        }
      }
    }
    if (t >= 26 && t <= 32) {
      px(14, 10, "w"); px(13, 10, "G"); px(15, 10, "G"); px(14, 9, "G"); px(14, 11, "G");
    }

    return canvas;
  };
})();
return insertcoin_8bit;
}
]);
