window.pixelBatch("3951-8bit",[
function(){
const keyboard_shortcut_8bit = (() => {
  // ショートカットキー 12fps・36コマ
  const S = 24, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    h: "#f8faff", m: "#e2e8f4", s: "#c2ccde", w: "#909cb6", d: "#66728e",
    k: "#4c5670", B: "#1860d6", b: "#308ef8", l: "#78ccff", f: "#d6f4ff"
  };

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const keyBase = [
    ".hhhhhhh.",
    "hmmmmmmms",
    "hmmmmmmms",
    "hmmmmmmms",
    "hmmmmmmms",
    "hmmmmmmms",
    "hsssssssd",
    "dwwwwwwwd",
    ".ddddddd."
  ];

  const keyFlash = [
    ".fffffff.",
    "ffffffffl",
    "ffffffffl",
    "ffffffffl",
    "ffffffffl",
    "ffffffffl",
    "flllllllb",
    "lbbbbbbbl",
    ".BBBBBBB."
  ];

  const socket = [
    ".kkkkkkk.",
    "kkkkkkkkk",
    "kkkkkkkkk",
    ".kkkkkkk."
  ];

  function drawKey(x, baseY, press, flash, isArrow) {
    paint(socket, x, baseY + 7);
    const y = baseY + press;
    paint(flash ? keyFlash : keyBase, x, y);
    const bm = flash ? "B" : "b";
    const bl = flash ? "b" : "l";
    const bh = flash ? "f" : "h";
    if (!isArrow) {
      // 青い菱形
      dot(x + 4, y + 1, bl);
      dot(x + 3, y + 2, bl); dot(x + 4, y + 2, bh); dot(x + 5, y + 2, bm);
      dot(x + 2, y + 3, bl); dot(x + 3, y + 3, bm); dot(x + 4, y + 3, bh); dot(x + 5, y + 3, bm); dot(x + 6, y + 3, bm);
      dot(x + 3, y + 4, bm); dot(x + 4, y + 4, bm); dot(x + 5, y + 4, "B");
      dot(x + 4, y + 5, "B");
    } else {
      // 青い右矢印
      dot(x + 5, y + 1, bl);
      dot(x + 5, y + 2, bm); dot(x + 6, y + 2, bl);
      dot(x + 2, y + 3, bl); dot(x + 3, y + 3, bm); dot(x + 4, y + 3, bm);
      dot(x + 5, y + 3, bm); dot(x + 6, y + 3, bm); dot(x + 7, y + 3, "B");
      dot(x + 5, y + 4, bm); dot(x + 6, y + 4, "B");
      dot(x + 5, y + 5, "B");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    let press = 0, flash = false, spark = false;
    if (t >= 6 && t <= 8) press = t < 8 ? 1 : 2;
    else if (t >= 9 && t <= 16) { press = 2; flash = t <= 14; spark = t <= 13; }
    else if (t >= 17 && t <= 19) press = t === 17 ? 1 : 0;
    else if (t === 20) press = -1;

    drawKey(2, 7, press, flash, false);
    drawKey(13, 7, press, flash, true);

    if (spark) {
      const sy = 4 + ((t - 9) % 2);
      dot(11, sy, "f"); dot(12, sy, "l");
      dot(6, 4, "l"); dot(17, 4, "l");
      if (t % 2 === 0) { dot(11, sy - 1, "l"); dot(12, sy + 1, "f"); }
    }
    return canvas;
  };
})();
return keyboard_shortcut_8bit;
},
function(){
const floating_action_8bit = (() => {
  // フローティングボタン 12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#163890", s: "#1c60d4", b: "#2a8af4", l: "#62baff", g: "#b0e4ff",
    w: "#ffffff", c: "#cee0f8", o: "#303e62", k: "#1c2644"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  // 中央対称の白い太い十字（0:水平, +1:右傾き, -1:左傾き）
  function drawCross(cx, cy, dir) {
    const pts = [];
    if (dir === 0) {
      for (let d = -3; d <= 3; d++) {
        pts.push([d, -1], [d, 0], [d, 1]);
        if (Math.abs(d) > 1) pts.push([-1, d], [0, d], [1, d]);
      }
    } else {
      // 中心3x3 + 4方向に少し傾けた腕
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) pts.push([dx, dy]);
      }
      // 右腕・左腕・上腕・下腕（輪郭が崩れない回転ドット）
      pts.push([2, -1], [2, 0], [2, 1], [3, -dir], [3, 0]);
      pts.push([-2, -1], [-2, 0], [-2, 1], [-3, dir], [-3, 0]);
      pts.push([-1, -2], [0, -2], [1, -2], [dir, -3], [0, -3]);
      pts.push([-1, 2], [0, 2], [1, 2], [-dir, 3], [0, 3]);
    }
    for (const [dx, dy] of pts) px(cx + dx, cy + dy + 1, "d");
    for (const [dx, dy] of pts) {
      const shade = dx >= 3 || dy >= 3 || (dx === 1 && dy === 2);
      px(cx + dx, cy + dy, shade ? "c" : "w");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const lift = Math.round((Math.sin(ph - Math.PI / 2) * 0.5 + 0.5) * 3);
    const tilt = Math.sin(ph);
    const dir = tilt > 0.45 ? 1 : tilt < -0.45 ? -1 : 0;

    // 楕円の影
    const scx = 11, scy = 19;
    const srx = 6 - (lift >= 2 ? 1 : 0);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -srx; dx <= srx; dx++) {
        const d = (dx * dx) / (srx * srx) + (dy * dy) / 2.2;
        if (d <= 1.0) px(scx + dx, scy + dy, d < 0.45 ? "k" : "o");
      }
    }

    // 青い丸ボタン本体
    const cx = 11, cy = 11 - lift, r = 6.2;
    for (let dy = -6; dy <= 7; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (dx * dx + (dy - 1) * (dy - 1) <= r * r && dy > -1) {
          px(cx + dx, cy + dy, dx < -2 && dy > 2 ? "s" : "d");
        }
      }
    }
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const d = Math.sqrt(d2) / r;
        let col = "b";
        if (dy > 3 || (dx > 3 && dy > 0)) col = "s";
        if (d > 0.85 && dy > 2) col = "d";
        if (dx < -1 && dy < -1 && d < 0.9) col = "l";
        if (dx >= -4 && dx <= -2 && dy >= -4 && dy <= -3) col = "g";
        px(cx + dx, cy + dy, col);
      }
    }

    drawCross(cx, cy, dir);
    return canvas;
  };
})();
return floating_action_8bit;
},
function(){
const pull_to_refresh_8bit = (() => {
  // 引っ張って更新 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    g: "#d6e0f0", s: "#bac8e0", r: "#a6b6d2", w: "#ffffff", e: "#e8eef8",
    c: "#c2cee4", z: "#7aa8e8", B: "#2076ea", l: "#6abcff", d: "#144ab0",
    n: "#3c4662"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function rrect(x0, y0, w, h, fn) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if ((x === 0 || x === w - 1) && (y === 0 || y === h - 1)) continue;
        fn(x0 + x, y0 + y, x, y);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    let pull = 0, rot = 0;
    if (t < 10) {
      const k = t / 10;
      pull = Math.round(Math.sin(k * Math.PI * 0.5) * 6);
      rot = k * 0.6;
    } else if (t < 34) {
      pull = 6;
      rot = 0.6 + ((t - 10) / 24) * Math.PI * 2;
    } else if (t < 42) {
      const k = (t - 34) / 8;
      pull = Math.max(0, Math.round(6 * (1 - k) - Math.sin(k * Math.PI)));
      rot = 0.6 + Math.PI * 2;
    }

    const x0 = 5, y0 = 2, w = 12, h = 18;
    // 外枠
    rrect(x0, y0, w, h, (x, y, lx, ly) => {
      let c = "g";
      if (lx === 0 || ly === 0) c = "s";
      if (lx === w - 1 || ly === h - 1) c = "r";
      px(x, y, c);
    });

    // 上部隙間の青い円形矢印（中央揃え）
    if (pull >= 2) {
      const cx = x0 + 5.5, cy = y0 + 3.5;
      const span = Math.PI * 1.45;
      for (let y = y0 + 1; y <= y0 + 6; y++) {
        for (let x = x0 + 2; x <= x0 + 9; x++) {
          const dx = x - cx, dy = y - cy;
          const dist = Math.hypot(dx, dy);
          if (dist < 1.1 || dist > 2.5) continue;
          let a = Math.atan2(dy, dx) - rot;
          while (a < 0) a += Math.PI * 2;
          while (a >= Math.PI * 2) a -= Math.PI * 2;
          if (a <= span) {
            px(x, y, a > span * 0.65 ? "l" : "B");
          }
        }
      }
      const tipA = rot + span;
      px(Math.round(cx + Math.cos(tipA) * 1.9), Math.round(cy + Math.sin(tipA) * 1.9), "l");
      px(Math.round(cx + Math.cos(tipA - 0.35) * 2.5), Math.round(cy + Math.sin(tipA - 0.35) * 2.5), "d");
    }

    // 引っ張られる白い画面シート
    const sy = y0 + 1 + pull;
    const sh = h - 1 - pull;
    if (sh >= 4) {
      rrect(x0 + 1, sy, w - 2, sh, (x, y, lx, ly) => {
        let c = "w";
        if (ly === 0) c = "n";
        else if (lx === w - 3 || ly === sh - 1) c = "e";
        px(x, y, c);
      });
      // つまみ線
      if (sy + 2 < y0 + h - 2) {
        px(x0 + 4, sy + 2, "c"); px(x0 + 5, sy + 2, "n");
        px(x0 + 6, sy + 2, "n"); px(x0 + 7, sy + 2, "c");
      }
      // 抽象カード行
      for (let r = 0; r < 3; r++) {
        const cy = sy + 4 + r * 4;
        if (cy + 2 >= y0 + h - 1) continue;
        for (let lx = 2; lx < w - 2; lx++) {
          px(x0 + lx, cy, "e");
          px(x0 + lx, cy + 1, "e");
          px(x0 + lx, cy + 2, "c");
        }
        px(x0 + 2, cy + 1, r === 0 ? "B" : "z");
        px(x0 + 3, cy + 1, r === 0 ? "l" : "z");
        for (let lx = 5; lx < w - 3; lx++) px(x0 + lx, cy + 1, "z");
      }
    }
    return canvas;
  };
})();
return pull_to_refresh_8bit;
},
function(){
const infinite_scroll_8bit = (() => {
  // 無限スクロール 12fps・32コマ
  const S = 22, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", p: "#eef4fc", s: "#d2def0", r: "#b0c2de",
    l: "#9cd6ff", b: "#62b2f8", d: "#3480d8", k: "#206cd4", g: "#76ceff"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    const x0 = 5, y0 = 2, w = 12, h = 18;
    // 縦長の淡い枠
    for (let ly = 0; ly < h; ly++) {
      for (let lx = 0; lx < w; lx++) {
        if ((lx === 0 || lx === w - 1) && (ly === 0 || ly === h - 1)) continue;
        let c = "p";
        if (lx === 0 || ly === 0) c = "w";
        if (lx === w - 1 || ly === h - 1) c = "r";
        px(x0 + lx, y0 + ly, c);
      }
    }

    // 内側のスクロール領域
    const vx0 = x0 + 2, vy0 = y0 + 2, vw = 7, vh = 12;
    for (let y = vy0; y < vy0 + vh; y++) {
      for (let x = vx0; x < vx0 + vw; x++) {
        px(x, y, y === vy0 || x === vx0 ? "r" : "s");
      }
    }

    // 3枚のカードが下から上へ途切れず流れる
    const stride = 5;
    const off = Math.floor((t * stride * 2) / N) % stride;
    for (let k = -1; k < 4; k++) {
      const cy = vy0 + k * stride - off;
      for (let ly = 0; ly < 4; ly++) {
        const y = cy + ly;
        if (y < vy0 || y >= vy0 + vh) continue;
        for (let lx = 0; lx < vw; lx++) {
          let c = "b";
          if (ly === 0) c = "l";
          else if (ly === 3) c = "d";
          if (lx === vw - 1 && ly > 0) c = "d";
          px(vx0 + lx, y, c);
        }
        if (ly === 1 || ly === 2) {
          px(vx0 + 1, y, "w");
          px(vx0 + 2, y, ly === 1 ? "w" : "l");
          if (ly === 1) { px(vx0 + 4, y, "w"); px(vx0 + 5, y, "w"); }
          else { px(vx0 + 4, y, "l"); }
        }
      }
    }

    // 右のスクロールバー
    for (let y = vy0; y < vy0 + vh; y++) px(x0 + w - 2, y, "r");
    const thumbY = vy0 + Math.round((t / (N - 1)) * (vh - 3));
    for (let y = thumbY; y < thumbY + 3; y++) px(x0 + w - 2, y, "d");

    // 下端の3つの点（瞬く）
    const active = Math.floor(t / (N / 3)) % 3;
    const dotXs = [x0 + 3, x0 + 6, x0 + 9];
    const dy = y0 + h - 2;
    for (let i = 0; i < 3; i++) {
      px(dotXs[i], dy, i === active ? "k" : "r");
      if (i === active) px(dotXs[i], dy - 1, "g");
    }
    return canvas;
  };
})();
return infinite_scroll_8bit;
},
function(){
const range_slider_8bit = (() => {
  // 範囲スライダー 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#a4aec2", m: "#c6cedd", l: "#e8eef8",
    d: "#1656cc", b: "#2a8af8", c: "#7accff", g: "#d6f2ff",
    w: "#ffffff", s: "#d6e0f0", r: "#a4b2ce"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function knob(cx, cy, lit) {
    // 影の下縁
    for (let dx = -2; dx <= 2; dx++) px(cx + dx, cy + 3, "r");
    px(cx - 1, cy + 3, "r"); px(cx + 1, cy + 3, "r");
    // 丸いつまみ本体
    const shape = [
      "..ww..",
      ".wwww.",
      "wwbbws",
      "wwbBws",
      ".wsss.",
      "..rr.."
    ];
    for (let j = 0; j < shape.length; j++) {
      for (let i = 0; i < shape[j].length; i++) {
        let ch = shape[j][i];
        if (ch === ".") continue;
        if (ch === "b") ch = lit ? "g" : "c";
        if (ch === "B") ch = lit ? "c" : "b";
        px(cx - 2 + i - 0, cy - 2 + j, ch);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const squeeze = Math.sin(ph) * 0.5 + 0.5;
    const lx = Math.round(4 + squeeze * 3);
    const rx = Math.round(17 - squeeze * 3);
    const lit = squeeze > 0.72;
    const cy = 10;

    // 水平の灰バー（x=2..19 -> 18px）
    for (let y = cy - 1; y <= cy + 2; y++) {
      for (let x = 2; x <= 19; x++) {
        if ((x === 2 || x === 19) && (y === cy - 1 || y === cy + 2)) continue;
        let col = y === cy - 1 ? "a" : y === cy + 2 ? "l" : "m";
        if (x >= lx && x <= rx) {
          col = y === cy - 1 ? "c" : y === cy + 2 ? "d" : (lit && y === cy ? "g" : "b");
        }
        px(x, y, col);
      }
    }

    // 光沢スライド
    const gx = Math.round(lx + ((t) % Math.max(1, rx - lx + 1)));
    if (gx >= lx && gx <= rx) {
      px(gx, cy, "g");
      px(gx, cy + 1, "c");
    }

    // 左右の丸つまみ
    knob(lx, cy, lit);
    knob(rx, cy, lit);
    return canvas;
  };
})();
return range_slider_8bit;
},
function(){
const date_range_picker_8bit = (() => {
  // 期間カレンダー選択 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", s: "#e2eaf6", g: "#bac6da",
    r: "#e0343e", R: "#ff7074", d: "#9c1826",
    m: "#c0cee0", h: "#f4f8ff",
    b: "#2a88f8", l: "#76ccff", B: "#1652c4", f: "#d6f4ff"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    const x0 = 3, y0 = 4, w = 16, h = 15;
    // 下の紙の厚み
    for (let x = x0 + 1; x < x0 + w - 1; x++) px(x, y0 + h, "g");
    // 白い本体
    for (let ly = 0; ly < h; ly++) {
      for (let lx = 0; lx < w; lx++) {
        if ((lx === 0 || lx === w - 1) && (ly === 0 || ly === h - 1)) continue;
        let c = "w";
        if (lx === w - 1 || ly === h - 1) c = "s";
        if (ly === h - 1 && lx > 1) c = "g";
        px(x0 + lx, y0 + ly, c);
      }
    }
    // 赤い上帯
    for (let ly = 0; ly < 4; ly++) {
      for (let lx = 0; lx < w; lx++) {
        if ((lx === 0 || lx === w - 1) && ly === 0) continue;
        let c = ly === 0 ? "R" : ly === 3 ? "d" : "r";
        if (lx === w - 1 && ly > 0) c = "d";
        px(x0 + lx, y0 + ly, c);
      }
    }
    // 金属リング2本
    for (const rx of [x0 + 3, x0 + 11]) {
      px(rx, y0 - 2, "h"); px(rx + 1, y0 - 2, "m");
      px(rx, y0 - 1, "h"); px(rx + 1, y0 - 1, "m");
      px(rx, y0, "h"); px(rx + 1, y0, "m");
      px(rx, y0 + 1, "d"); px(rx + 1, y0 + 1, "d");
    }

    // 4列 x 3行のマス（数字なし）
    const gx0 = x0 + 2, gy0 = y0 + 6;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const sx = gx0 + c * 3;
        const sy = gy0 + r * 3;
        px(sx, sy, "s"); px(sx + 1, sy, "s");
        px(sx, sy + 1, "s"); px(sx + 1, sy + 1, "g");
      }
    }

    // 中段3マスをつなぐ青い横帯（伸縮アニメ）
    let prog = 0;
    if (t < 18) prog = t / 18;
    else if (t < 30) prog = 1;
    else if (t < 42) prog = 1 - (t - 30) / 12;
    const bw = Math.round(2 + prog * 6); // 2..8 px (cols 0..2)
    const by = gy0 + 3;
    for (let lx = 0; lx < bw; lx++) {
      const colTop = (lx === 0 || lx === bw - 1) ? "B" : "l";
      const colBot = (lx === 0 || lx === bw - 1) ? "B" : "b";
      px(gx0 + lx, by, colTop);
      px(gx0 + lx, by + 1, colBot);
    }
    if (t >= 18 && t < 30) {
      const sx = gx0 + ((t - 18) % bw);
      px(sx, by, "f"); px(sx, by + 1, "l");
    }
    return canvas;
  };
})();
return date_range_picker_8bit;
},
function(){
const responsive_view_8bit = (() => {
  // レスポンシブ表示 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#4c5672", m: "#74809e", l: "#a4b2d0", n: "#202a44",
    w: "#eaf2fc", g: "#c2d0e8", b: "#4ea4f4", c: "#8ad6ff",
    f: "#e0f8ff", s: "#2a70cc"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const step = Math.floor(t / 12);
    const active = step < 3 ? step : -1;
    const peak = (t % 12) >= 2 && (t % 12) <= 6;
    const bandC = i => (i === active ? (peak ? "f" : "c") : "b");

    // 1) モニタースタンド（後ろ左）
    for (let x = 7; x <= 9; x++) { px(x, 15, x === 7 ? "l" : "m"); px(x, 16, "d"); }
    for (let x = 5; x <= 11; x++) px(x, 17, x < 7 ? "l" : "d");

    // 2) 横長パソコンモニター枠
    const mx = 2, my = 4, mw = 14, mh = 11;
    for (let ly = 0; ly < mh; ly++) {
      for (let lx = 0; lx < mw; lx++) {
        if ((lx === 0 || lx === mw - 1) && (ly === 0 || ly === mh - 1)) continue;
        let c = "m";
        if (lx === 0 || ly === 0) c = "l";
        if (lx === mw - 1 || ly >= mh - 2) c = "d";
        px(mx + lx, my + ly, c);
      }
    }
    // モニター画面
    for (let y = my + 1; y < my + mh - 2; y++) {
      for (let x = mx + 1; x < mx + mw - 1; x++) px(x, y, "w");
    }
    // 連動3帯（左画面）
    for (let x = mx + 2; x <= mx + 11; x++) px(x, my + 2, bandC(0));
    for (let x = mx + 2; x <= mx + 11; x++) px(x, my + 3, active === 0 ? bandC(0) : "s");
    for (let y = my + 5; y <= my + 6; y++) {
      for (let x = mx + 2; x <= mx + 7; x++) px(x, y, bandC(1));
      for (let x = mx + 9; x <= mx + 11; x++) px(x, y, active === 1 ? bandC(1) : "g");
    }
    for (let x = mx + 2; x <= mx + 11; x++) px(x, my + 8, bandC(2));
    px(mx + 6, my + mh - 1, active >= 0 ? "c" : "l");

    // 3) 縦長スマートフォン枠（右前）
    const px0 = 13, py0 = 7, pw = 7, ph = 12;
    // 境目の濃い縁
    for (let y = py0; y < py0 + ph; y++) px(px0 - 1, y, "n");
    for (let x = px0; x < px0 + pw; x++) px(x, py0 - 1, "n");
    for (let ly = 0; ly < ph; ly++) {
      for (let lx = 0; lx < pw; lx++) {
        if ((lx === 0 || lx === pw - 1) && (ly === 0 || ly === ph - 1)) continue;
        let c = "d";
        if (lx === 0 || ly === 0) c = "l";
        if (lx === pw - 1 || ly === ph - 1) c = "n";
        px(px0 + lx, py0 + ly, c);
      }
    }
    // スマホ画面
    for (let y = py0 + 2; y < py0 + ph - 2; y++) {
      for (let x = px0 + 1; x < px0 + pw - 1; x++) px(x, y, "w");
    }
    px(px0 + 3, py0 + 1, "n");
    px(px0 + 2, py0 + ph - 1, "l"); px(px0 + 3, py0 + ph - 1, "l"); px(px0 + 4, py0 + ph - 1, "l");
    // 連動3帯（右画面）
    for (let x = px0 + 2; x <= px0 + 4; x++) px(x, py0 + 3, bandC(0));
    for (let y = py0 + 5; y <= py0 + 6; y++) {
      for (let x = px0 + 2; x <= px0 + 4; x++) px(x, y, bandC(1));
    }
    for (let x = px0 + 2; x <= px0 + 4; x++) px(x, py0 + 8, bandC(2));
    return canvas;
  };
})();
return responsive_view_8bit;
},
function(){
const radar_chart_8bit = (() => {
  // レーダーチャート 12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    p: "#e8eef8", g: "#b0bcd0", o: "#8898b4",
    a: "#52b2f6", b: "#8ed4ff", d: "#1c72e0", f: "#d6f4ff", k: "#184eb0"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const grid = new Array(S * S).fill("");
  function gx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function line(x0, y0, x1, y1, c) {
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      gx(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function pent(cx, cy, rs) {
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      pts.push([Math.round(cx + Math.cos(a) * rs[i]), Math.round(cy + Math.sin(a) * rs[i])]);
    }
    return pts;
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    grid.fill("");
    const t = ((frame % N) + N) % N;
    const swell = Math.sin((t / N) * Math.PI * 2) * 0.5 + 0.5;
    const cx = 11, cy = 12, R = 9;
    const outer = pent(cx, cy, [R, R, R, R, R]);

    // 淡い灰色の五角背景
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (inPoly(x, y, outer)) gx(x, y, "p");
      }
    }
    // クモの巣目盛り
    const mid = pent(cx, cy, [R * 0.55, R * 0.55, R * 0.55, R * 0.55, R * 0.55]);
    for (let i = 0; i < 5; i++) {
      line(mid[i][0], mid[i][1], mid[(i + 1) % 5][0], mid[(i + 1) % 5][1], "g");
      line(outer[i][0], outer[i][1], outer[(i + 1) % 5][0], outer[(i + 1) % 5][1], "o");
      line(cx, cy, outer[i][0], outer[i][1], "g");
    }

    // 半透明風の水色データ五角形
    const baseR = [0.56, 0.50, 0.44, 0.58, 0.46];
    const peakR = [0.88, 0.80, 0.68, 0.84, 0.72];
    const dp = pent(cx, cy, baseR.map((b, i) => (b + (peakR[i] - b) * swell) * R));
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!inPoly(x, y, dp)) continue;
        const wasG = grid[y * S + x] === "g" || grid[y * S + x] === "o";
        gx(x, y, wasG ? "d" : ((x + y) & 1) ? "b" : "a");
      }
    }
    for (let i = 0; i < 5; i++) {
      line(dp[i][0], dp[i][1], dp[(i + 1) % 5][0], dp[(i + 1) % 5][1], "d");
    }
    for (let i = 0; i < 5; i++) {
      const [vx, vy] = dp[i];
      gx(vx, vy, "f");
      if (swell > 0.55) gx(vx, vy - 1, "k");
    }

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) px(x, y, grid[y * S + x]);
    }
    return canvas;
  };
})();
return radar_chart_8bit;
},
function(){
const sparkline_trend_8bit = (() => {
  // スパークライン推移 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#0e8056", e: "#16bc7a", m: "#62eeae", g: "#c2ffe0", w: "#ffffff"
  };

  const pts = [
    [3, 16], [7, 12], [10, 14], [13, 9], [15, 10], [17, 5]
  ];
  const path = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const steps = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let s = 0; s < steps; s++) {
      const u = s / steps;
      path.push([Math.round(x0 + (x1 - x0) * u), Math.round(y0 + (y1 - y0) * u)]);
    }
  }
  path.push(pts[pts.length - 1]);

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 太いエメラルド折れ線（枠や軸なし）
    for (let i = 0; i < path.length; i++) {
      const [x, y] = path[i];
      px(x, y + 1, "d");
      px(x + 1, y + 1, "d");
    }
    for (let i = 0; i < path.length; i++) {
      const [x, y] = path[i];
      px(x, y, "e");
      px(x, y - 1, "m");
    }
    // 始点
    px(3, 16, "e"); px(2, 16, "d"); px(3, 17, "d"); px(3, 15, "m");
    // 先端の丸点
    const ex = 17, ey = 5;
    const hit = t >= 31 && t <= 42;
    px(ex - 1, ey, "e"); px(ex + 1, ey, "e"); px(ex, ey - 1, "m"); px(ex, ey + 1, "d");
    px(ex, ey, hit ? "w" : "g");

    // 駆け上がる白い光点
    if (t < 32) {
      const idx = Math.min(path.length - 1, Math.floor((t / 31) * (path.length - 1)));
      for (let k = 3; k >= 1; k--) {
        const p = path[Math.max(0, idx - k)];
        px(p[0], p[1], k === 1 ? "g" : "m");
      }
      const [sx, sy] = path[idx];
      px(sx, sy, "w");
      px(sx, sy - 1, "g");
    }

    // 先端のきらめき
    if (hit) {
      const r = t >= 33 && t <= 38 ? 3 : 2;
      for (let d = 2; d <= r; d++) {
        px(ex, ey - d, d === 2 ? "w" : "g");
        px(ex, ey + d, d === 2 ? "w" : "g");
        px(ex - d, ey, d === 2 ? "w" : "g");
        px(ex + d, ey, d === 2 ? "w" : "g");
      }
    }
    return canvas;
  };
})();
return sparkline_trend_8bit;
},
function(){
const changelog_spark_8bit = (() => {
  // 更新履歴ノート 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", s: "#e0e8f6", g: "#bac6de",
    b: "#2070e4", l: "#6ac0ff", d: "#144aae", c: "#42c4ff", f: "#c2f4ff"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 後ろの紙の影
    const x0 = 4, y0 = 6, w = 13, h = 15;
    for (let y = y0 + 1; y < y0 + h; y++) px(x0 + w, y, "g");
    for (let x = x0 + 1; x <= x0 + w; x++) px(x, y0 + h, "g");

    // 白い角丸メモシート
    for (let ly = 0; ly < h; ly++) {
      for (let lx = 0; lx < w; lx++) {
        if ((lx === 0 || lx === w - 1) && (ly === 0 || ly === h - 1)) continue;
        let c = "w";
        if (lx === w - 1 || ly === h - 1) c = "s";
        px(x0 + lx, y0 + ly, c);
      }
    }
    // 薄い見出し線
    for (let x = x0 + 2; x < x0 + w - 4; x++) px(x, y0 + 2, "s");

    // 3本の青い横棒（上から順に点灯）
    const lens = [7, 6, 4];
    for (let i = 0; i < 3; i++) {
      const by = y0 + 5 + i * 3;
      const startLit = 10 + i * 7;
      const lit = t >= startLit && t < startLit + 10;
      const peak = t >= startLit + 1 && t <= startLit + 5;
      px(x0 + 2, by, peak ? "f" : lit ? "c" : "b");
      px(x0 + 2, by + 1, peak ? "c" : lit ? "l" : "d");
      for (let lx = 0; lx < lens[i]; lx++) {
        px(x0 + 4 + lx, by, peak ? "f" : lit ? "l" : "b");
        px(x0 + 4 + lx, by + 1, peak ? "l" : lit ? "c" : "d");
      }
    }

    // 右上の水色の四芒星
    const starBright = t >= 2 && t <= 14;
    const rad = starBright && t >= 4 && t <= 10 ? 4 : 3;
    const cx = 17, cy = 6;
    for (let d = -rad; d <= rad; d++) {
      px(cx + d, cy, starBright ? "f" : "c");
      px(cx, cy + d, starBright ? "f" : "c");
    }
    px(cx - 1, cy - 1, starBright ? "w" : "f");
    px(cx + 1, cy - 1, "c");
    px(cx - 1, cy + 1, "c");
    px(cx + 1, cy + 1, "l");
    px(cx, cy, "w");
    return canvas;
  };
})();
return changelog_spark_8bit;
}
]);
