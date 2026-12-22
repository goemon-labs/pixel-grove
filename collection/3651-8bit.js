window.pixelBatch("3651-8bit",[
function(){
const hooparcade_8bit = (() => {
  // バスケシュート筐体 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#8a182a", r: "#d62c36", l: "#ff726c",
    D: "#283054", d: "#3e4c7c", n: "#6276ac", k: "#161a2c",
    g: "#a4aec4", W: "#e0e6f2", w: "#ffffff", c: "#c2ccde",
    O: "#ba5414", o: "#f48622", h: "#ffc258",
    y: "#ffec7c", m: "#5c6686", f: "#4c3444"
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

  function drawBall(cx, cy) {
    const x = Math.round(cx), y = Math.round(cy);
    px(x - 1, y - 1, "h"); px(x, y - 1, "o");
    px(x - 1, y, "o"); px(x, y, "O");
    px(x + 1, y - 1, "o"); px(x + 1, y, "O");
    px(x - 1, y + 1, "O"); px(x, y + 1, "O");
  }

  function drawNet(sway, flare) {
    const s = Math.round(sway);
    const fl = Math.round(flare);
    const xs = [8, 10, 12, 14];
    for (let i = 0; i < xs.length; i++) {
      const tx = xs[i];
      const bx = Math.round(11 + (tx - 11) * (0.65 + fl * 0.15) + s);
      px(tx, 9, "w");
      px(Math.round((tx + bx) / 2), 10, i % 2 === 0 ? "c" : "w");
      px(bx, 11, "c");
    }
    for (let x = 9 + s; x <= 13 + s; x += 2) px(x, 12, "w");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 本体フレーム（紺＋赤サイド）
    rect(6, 2, 15, 2, "l");
    rect(5, 3, 16, 4, "r");
    rect(5, 3, 6, 4, "l");
    rect(15, 3, 16, 4, "R");
    rect(5, 5, 16, 13, "k");
    rect(5, 5, 5, 13, "r");
    rect(16, 5, 16, 13, "R");
    // 側面ワイヤー網
    for (let y = 6; y <= 12; y += 2) {
      px(6, y, "m");
      px(15, y, "m");
    }

    // 下部キャビネットと返却スロープ
    rect(4, 14, 17, 19, "d");
    rect(4, 14, 4, 19, "r");
    rect(17, 14, 17, 19, "R");
    rect(5, 14, 16, 14, "n");
    rect(6, 15, 15, 16, "f");
    rect(6, 17, 15, 18, "D");
    rect(6, 19, 15, 19, "r");
    rect(5, 19, 5, 19, "R");
    rect(16, 19, 16, 19, "R");

    // マーキーランプ
    for (let i = 0; i < 4; i++) {
      const lit = ((Math.floor(t / 3) + i) % 4 === 0) || (t >= 18 && t <= 22 && i % 2 === 0);
      px(7 + i * 2, 3, lit ? "y" : "g");
    }

    // 白いバックボードと赤枠
    rect(7, 5, 14, 8, "r");
    rect(8, 6, 13, 7, "W");
    rect(10, 7, 11, 7, "r");
    px(10, 6, "w"); px(11, 6, "w");

    // ボール軌道（手前から放物線→ネット通過→手前へ転がり戻る）
    let bx = 7, by = 16, behindRim = false;
    let sway = 0, flare = 0;
    if (t <= 15) {
      const u = t / 15;
      bx = 7 + u * 4;
      by = 16 - 4 * u * (1 - u) * 10 - u * 9;
    } else if (t <= 23) {
      const u = (t - 15) / 8;
      bx = 11;
      by = 7 + u * 8;
      behindRim = true;
      flare = Math.sin(u * Math.PI);
      sway = Math.sin(u * Math.PI * 2.2) * 0.9;
    } else {
      const u = (t - 23) / 13;
      bx = 11 - u * 4;
      by = 15 + u * 1 - Math.abs(Math.sin(u * Math.PI * 2)) * 0.7;
      sway = Math.exp(-u * 3) * Math.sin(u * Math.PI * 4) * 0.8;
    }

    // リング奥側
    rect(9, 8, 13, 8, "R");
    if (behindRim) drawBall(bx, by);
    drawNet(sway, flare);
    // リング手前
    rect(8, 9, 14, 9, "r");
    rect(9, 9, 13, 9, "l");

    if (!behindRim) drawBall(bx, by);

    // 通過時のきらめき
    if (t >= 16 && t <= 19) {
      px(8, 5, "y"); px(13, 5, "y");
      if (t === 17 || t === 18) px(11, 5, "w");
    }

    return canvas;
  };
})();
return hooparcade_8bit;
},
function(){
const photobooth_8bit = (() => {
  // プリント写真ブース 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#c26080", p: "#f496b2", l: "#ffccda", h: "#ffeef4", s: "#ff82a2",
    g: "#b0b8d0", W: "#e0e6f4", w: "#fafcff",
    c: "#8a98ba", C: "#c4d0e8", E: "#eef4ff",
    k: "#262a44", i: "#4c567e", y: "#fff4b8",
    b: "#74b6e8", B: "#bae8ff", f: "#784a66"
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

    // 2回まぶしく瞬くフラッシュ
    const f1 = (t >= 9 && t <= 12) ? (t === 10 || t === 11 ? 2 : 1) : 0;
    const f2 = (t >= 19 && t <= 22) ? (t === 20 || t === 21 ? 2 : 1) : 0;
    const flash = Math.max(f1, f2);

    // 桃色の丸いアーチ屋根
    rect(7, 3, 14, 3, "h");
    rect(5, 4, 16, 4, "l");
    rect(4, 5, 17, 6, "p");
    for (let x = 5; x <= 16; x += 4) {
      px(x, 4, "h"); px(x, 5, "l"); px(x, 6, "l");
    }
    rect(16, 5, 17, 6, "D");
    rect(3, 7, 18, 7, "s");
    rect(3, 7, 18, 7, "l");
    rect(3, 8, 18, 8, "s");

    // アーチ電球
    for (let i = 0; i < 4; i++) {
      const lit = flash > 0 || ((Math.floor(t / 4) + i) % 3 === 0);
      px(6 + i * 3, 6, lit ? "y" : "D");
    }

    // 左パネル（画面・ボタン・写真取出口）
    rect(3, 9, 9, 18, "W");
    rect(3, 9, 3, 18, "g");
    rect(4, 10, 8, 13, "p");
    rect(5, 11, 7, 12, "b");
    px(5, 11, "B"); px(6, 11, "B");
    px(5, 14, "D"); px(7, 14, "b");
    rect(4, 16, 8, 17, "k");
    rect(5, 17, 7, 17, "g");

    // 右の撮影室開口と壁
    rect(10, 9, 18, 18, "p");
    rect(18, 9, 18, 18, "D");
    for (let y = 9; y <= 18; y++) {
      for (let x = 10; x <= 17; x++) {
        let ch = y < 11 ? "i" : "k";
        if (flash === 2) ch = (x >= 12 && x <= 16 && y >= 11 && y <= 16) ? "w" : "B";
        else if (flash === 1) ch = (x >= 13 && x <= 16 && y >= 12 && y <= 15) ? "B" : "i";
        px(x, y, ch);
      }
    }

    // カーテンレール
    rect(10, 9, 17, 9, "g");
    px(10, 9, "w");

    // フラッシュ光十字
    if (flash > 0) {
      px(15, 13, "w"); px(16, 13, "w");
      px(15, 12, "w"); px(15, 14, "w");
      if (flash === 2) {
        px(14, 13, "w"); px(17, 13, "w");
        px(19, 12, "B"); px(19, 13, "w"); px(19, 14, "B");
      }
    }

    // 白いひだカーテン（裾がわずかに揺れる）
    const sway = Math.round(Math.sin(t * Math.PI * 2 / N) * 0.8 + (flash === 2 ? -0.6 : 0));
    for (let y = 10; y <= 18; y++) {
      const k = (y - 10) / 8;
      const rightEdge = 13 + Math.round(sway * k * k);
      for (let x = 10; x <= rightEdge; x++) {
        let ch = (x === 10 || x === 12) ? "C" : "E";
        if (flash === 2 && x >= rightEdge - 1) ch = "w";
        if (y === 18) ch = "c";
        px(x, y, ch);
      }
      if (rightEdge + 1 <= 15) px(rightEdge + 1, y, "k");
    }
    // 右端の寄せカーテン
    for (let y = 10; y <= 18; y++) {
      px(17, y, flash > 0 ? "w" : "C");
    }

    // 土台と足
    rect(3, 19, 18, 19, "f");
    rect(4, 18, 17, 18, "g");
    return canvas;
  };
})();
return photobooth_8bit;
},
function(){
const prizewheel_8bit = (() => {
  // 回転抽選ルーレット 12fps・30コマ
  const S = 22, N = 30;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#a4acc6", W: "#d6def0", w: "#fcfdff",
    r: "#ce2634", R: "#f4585c",
    y: "#f2c222", Y: "#ffee7a",
    g: "#28ac58", G: "#6ee086",
    b: "#2a7ae0", B: "#72bcff",
    p: "#8e44c6", P: "#ca84f4",
    d: "#ba7a1c", o: "#f6bc38", h: "#ffea8c",
    k: "#8a1624"
  };
  const wedges = ["r", "y", "g", "b", "p"];
  const lights = ["R", "Y", "G", "B", "P"];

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
    const cx = 10.5, cy = 9.5, R = 6.9;
    const angleOff = (t / N) * Math.PI * 2;

    // 白いスタンド脚と台座
    for (let y = 11; y <= 18; y++) {
      const sp = Math.round((y - 11) * 0.65);
      px(9 - sp, y, "W"); px(10 - sp, y, "s");
      px(11 + sp, y, "s"); px(12 + sp, y, "W");
    }
    rect(4, 19, 17, 19, "s");
    rect(5, 18, 16, 18, "W");

    // 放射状5色×2の円盤と真鍮外縁
    for (let y = 2; y <= 17; y++) {
      for (let x = 3; x <= 18; x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > R + 0.6) continue;
        if (dist >= R - 0.6) {
          px(x, y, dx + dy < -2 ? "h" : dx + dy > 3 ? "d" : "o");
          continue;
        }
        if (dist < 1.9) {
          px(x, y, dx + dy < 0 ? "h" : "o");
          continue;
        }
        const a = (((Math.atan2(dy, dx) - angleOff) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const idx = Math.floor(a / (Math.PI * 2) * 10) % 5;
        px(x, y, dx + dy < 0 ? lights[idx] : wedges[idx]);
      }
    }

    // 縁を回る白いペグ
    for (let k = 0; k < 10; k++) {
      const a = angleOff + k * (Math.PI * 2 / 10);
      px(Math.round(cx + Math.cos(a) * R), Math.round(cy + Math.sin(a) * R), "w");
    }

    // 中心ハブ
    px(10, 9, "w"); px(11, 9, "h"); px(10, 10, "o"); px(11, 10, "d");

    // 頂上の赤い三角針（小刻みに弾かれる）
    const flick = t % 3 === 0 ? 1 : 0;
    rect(9, 2, 12, 2, "r");
    px(9 + flick, 3, "R"); px(10 + flick, 3, "r"); px(11 + flick, 3, "k");
    px(10 + flick, 4, "r");
    px(10, 2, "h");

    return canvas;
  };
})();
return prizewheel_8bit;
},
function(){
const garapon_8bit = (() => {
  // ガラポン福引器 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#6e3e20", w: "#a46230", l: "#d69452", h: "#f4c680",
    t: "#522e1a", s: "#929eb8", S: "#ced6e8", W: "#fcfeff",
    b: "#ba8622", g: "#f6c23e", G: "#ffec92",
    R: "#a21826", r: "#ea3038", p: "#ff8480", k: "#362218"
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

  function inHex(dx, dy, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > dy) !== (yj > dy) && dx < (xj - xi) * (dy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const rot = t <= 27 ? (t / 27) * Math.PI * 2 : 0;
    const cx = 9, cy = 8.5, R = 6;

    // 明るい木の土台と受け皿
    rect(3, 15, 16, 18, "w");
    rect(3, 15, 16, 15, "h");
    rect(3, 18, 16, 18, "D");
    rect(6, 16, 12, 17, "k");
    rect(6, 18, 12, 18, "g");

    // 支柱（奥・前）
    rect(4, 9, 5, 15, "D");
    rect(13, 9, 14, 15, "w");
    px(14, 9, "D"); px(14, 10, "D"); px(14, 14, "D");

    // 六角形の木製回転ドラム（厚みつき）
    const hex = [];
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3;
      hex.push([Math.cos(a) * R, Math.sin(a) * R]);
    }
    for (let y = 2; y <= 15; y++) {
      for (let x = 2; x <= 16; x++) {
        if (inHex(x - cx - 2, y - cy, hex)) px(x, y, y < cy ? "w" : "t");
      }
    }
    for (let y = 2; y <= 15; y++) {
      for (let x = 2; x <= 16; x++) {
        const dx = x - cx, dy = y - cy;
        if (!inHex(dx, dy, hex)) continue;
        let ch = dx + dy < -2 ? "h" : dx + dy > 2 ? "w" : "l";
        if (Math.hypot(dx, dy) > R - 1.5) ch = "t";
        px(x, y, ch);
      }
    }
    // 角の真鍮鋲
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3;
      px(Math.round(cx + Math.cos(a) * (R - 1.2)), Math.round(cy + Math.sin(a) * (R - 1.2)), "g");
    }

    // ドラムの排出口（回転に追従）
    const hx = Math.round(cx + Math.cos(rot + Math.PI / 2) * (R - 2));
    const hy = Math.round(cy + Math.sin(rot + Math.PI / 2) * (R - 2));
    px(hx, hy, "k");

    // 中心の真鍮軸キャップ
    rect(8, 8, 10, 9, "g");
    px(8, 8, "G"); px(10, 9, "b");

    // 下の受け口
    rect(8, 14, 10, 15, "k");

    // 赤い玉がぽとりと出て受け皿で弾み戻る
    if (t >= 26 && t <= 45) {
      let bx = 9, by = 14;
      if (t <= 32) {
        const u = (t - 26) / 6;
        bx = 9 + u * 2;
        by = 14 + u * u * 3;
      } else if (t <= 38) {
        const u = (t - 32) / 6;
        bx = 11 + u;
        by = 17 - Math.sin(u * Math.PI) * 1.4;
      } else if (t <= 42) {
        bx = 12; by = 17;
      } else {
        const u = (t - 42) / 3;
        bx = 12 - u * 3;
        by = 17 - Math.sin(u * Math.PI);
      }
      const ix = Math.round(bx), iy = Math.round(by);
      px(ix, iy - 1, "p"); px(ix + 1, iy - 1, "r");
      px(ix, iy, "r"); px(ix + 1, iy, "R");
    }

    // 右の銀ハンドルと持ち手
    const ax = Math.round(15 + Math.cos(rot + 0.5) * 2.5);
    const ay = Math.round(8.5 + Math.sin(rot + 0.5) * 3.2);
    line(14, 8, ax, ay, "S");
    px(14, 8, "W");
    px(ax, ay, "s");
    px(ax + 1, ay, "r"); px(ax + 2, ay, "R");
    px(ax + 1, ay - 1, "p");

    return canvas;
  };
})();
return garapon_8bit;
},
function(){
const shootinggallery_8bit = (() => {
  // 射的の景品棚 12fps・40コマ
  const S = 22, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#66381e", w: "#a46230", l: "#d69250", h: "#f4c684",
    R: "#a21826", r: "#e82e38", p: "#ff7676",
    s: "#ced6ea", W: "#fcfdff",
    B: "#1a4ea4", b: "#368ae8", c: "#8aceff",
    G: "#d69e1c", g: "#fcd646", y: "#fff49c",
    k: "#221e38", i: "#342e52"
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

  function drawCan(cx, botY, dark, mid, light, tilt) {
    const h = Math.max(1, Math.round(4 * (1 - tilt * 0.7)));
    const y0 = botY - h + 1;
    rect(cx - 1, y0, cx + 1, botY, mid);
    px(cx - 1, y0, light);
    px(cx + 1, botY, dark);
    if (h >= 3) {
      px(cx - 1, y0 + 1, "W"); px(cx, y0 + 1, "W"); px(cx + 1, y0 + 1, "s");
    } else {
      px(cx, y0, "W"); px(cx + 1, y0, "s");
    }
  }

  function drawBox(cx, botY, dark, mid, light) {
    rect(cx - 1, botY - 2, cx + 1, botY, mid);
    px(cx - 1, botY - 2, light);
    px(cx + 1, botY, dark);
    px(cx, botY - 2, "g"); px(cx, botY - 1, "g"); px(cx, botY, "g");
    px(cx - 1, botY - 1, "g"); px(cx + 1, botY - 1, "G");
    px(cx, botY - 3, "y");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 棚枠と暗い板壁
    rect(3, 5, 18, 18, "i");
    for (let y = 7; y <= 17; y += 2) rect(4, y, 17, y, "k");
    rect(3, 5, 3, 18, "l");
    rect(18, 5, 18, 18, "D");

    // 二段の木製棚板
    for (const sy of [12, 18]) {
      rect(3, sy, 18, sy, "h");
      rect(3, sy + 1, 18, sy + 1, "D");
    }

    // 赤白しまのひさし
    for (let y = 2; y <= 5; y++) {
      const exp = y >= 4 ? 1 : 0;
      for (let x = 3 - exp; x <= 18 + exp; x++) {
        const stripe = Math.floor((x - 2) / 2) % 2;
        if (y === 5 && (x - 2) % 2 === 1 && (x === 2 || x === 19)) continue;
        if (stripe === 0) px(x, y, y === 2 ? "p" : y === 5 ? "R" : "r");
        else px(x, y, y === 5 ? "s" : "W");
      }
    }

    // 中央の赤い缶の転倒→揺れ→起き上がり
    let tilt = 0, wob = 0, spark = false;
    if (t >= 8 && t <= 12) {
      tilt = (t - 8) / 4;
      spark = t <= 10;
    } else if (t > 12 && t <= 22) {
      tilt = 1 - Math.abs(Math.sin((t - 12) * Math.PI / 5)) * 0.25 * Math.exp(-(t - 12) * 0.22);
      wob = (t % 2 === 0) ? 1 : 0;
    } else if (t > 22 && t <= 30) {
      const u = (t - 22) / 8;
      tilt = (1 - u) * (1 - u);
    }

    // 上段：青箱・中央の赤い缶・黄箱
    drawBox(6, 11, "B", "b", "c");
    drawCan(10 + wob, 11, "R", "r", "p", tilt);
    drawBox(15, 11, "G", "g", "y");

    // 下段：赤缶・青箱・金缶
    drawCan(6, 17, "R", "r", "p", 0);
    drawBox(10, 17, "B", "b", "c");
    drawCan(15, 17, "G", "g", "y", 0);

    // 命中時の白い星火花
    if (spark) {
      px(10, 8, "W"); px(11, 8, "y");
      px(9, 8, "y"); px(10, 7, "W"); px(10, 9, "W");
    }

    return canvas;
  };
})();
return shootinggallery_8bit;
},
function(){
const skee_ball_8bit = (() => {
  // スキーボール台 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#881626", r: "#d62e38", p: "#ff746e",
    D: "#7a4a22", w: "#b67a3a", l: "#e2a85c", h: "#f8d490",
    b: "#287cd6", y: "#f8d63e", g: "#30b262",
    s: "#bac6dc", W: "#fcfdff", k: "#28223a", G: "#fff28a"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function poly(pts, ch) {
    let minY = S, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = Math.floor(q[1]);
      if (q[1] > maxY) maxY = Math.ceil(q[1]);
    }
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(x, y, ch);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 斜め手前→奥の赤い本体と得点盤フード
    poly([[2, 15], [8, 19], [19, 10], [19, 5], [14, 2], [2, 12]], "R");
    poly([[10, 5], [15, 2], [19, 5], [19, 10], [14, 13]], "r");
    poly([[11, 5], [15, 3], [18, 5], [14, 4]], "p");

    // 同心円の得点リング（青→緑→黄→赤→穴）
    const tx = 14.5, ty = 7;
    for (let y = 3; y <= 11; y++) {
      for (let x = 10; x <= 19; x++) {
        const d = Math.hypot((x - tx) / 3.8, (y - ty) / 3.1);
        if (d > 1.05) continue;
        let ch = "b";
        if (d < 0.25) ch = "k";
        else if (d < 0.50) ch = "r";
        else if (d < 0.72) ch = "y";
        else if (d < 0.90) ch = "g";
        px(x, y, ch);
      }
    }

    // 得点時の金の光
    if (t >= 23 && t <= 31 && t % 2 === 0) {
      px(13, 6, "G"); px(16, 6, "G"); px(14, 5, "W"); px(15, 8, "G");
    }

    // 長い木目のレーン
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      const x0 = 3 + u * 8, y0 = 13 - u * 4;
      const x1 = 8 + u * 7, y1 = 16 - u * 5;
      for (let k = 0; k <= 6; k++) {
        const v = k / 6;
        const wx = Math.round(x0 + (x1 - x0) * v);
        const wy = Math.round(y0 + (y1 - y0) * v);
        let ch = k % 2 === 0 ? "l" : "w";
        if (u > 0.76 && u < 0.9) ch = "h";
        px(wx, wy, ch);
      }
    }

    // 両サイドの赤いガードと手前パネル
    poly([[2, 12], [11, 8], [11, 9], [2, 13]], "p");
    poly([[8, 17], [15, 12], [15, 13], [8, 18]], "p");
    poly([[2, 13], [8, 17], [8, 19], [2, 15]], "r");
    px(4, 16, "k"); px(5, 17, "k"); px(6, 17, "k");

    // 白い球の転がり→中央の赤輪へジャンプ→戻り
    let bx = -1, by = -1;
    if (t <= 16) {
      const u = t / 16;
      bx = 5 + u * 7;
      by = 14 - u * 4;
    } else if (t <= 26) {
      const u = (t - 16) / 10;
      bx = 12 + u * 2.5;
      by = 10 - u * 3 - Math.sin(u * Math.PI) * 3;
    } else if (t <= 32) {
      if (t <= 29) { bx = 14; by = 7; }
    } else {
      const u = (t - 32) / 15;
      bx = 14 - u * 9;
      by = 11 + u * 4;
    }
    if (bx > 0) {
      const ix = Math.round(bx), iy = Math.round(by);
      px(ix, iy, "W"); px(ix + 1, iy, "s");
      px(ix, iy + 1, "s"); px(ix + 1, iy + 1, "s");
    }

    return canvas;
  };
})();
return skee_ball_8bit;
},
function(){
const balloondartbooth_8bit = (() => {
  // 風船割りダーツ盤 12fps・36コマ
  const S = 24, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    N: "#1a244a", n: "#28386c", m: "#3c5290",
    D: "#764422", w: "#b06c34", l: "#e2a25a", g: "#f8ca4c",
    R: "#ac182a", r: "#ee3642", rl: "#ff8484",
    Y: "#ce9814", y: "#fcd42e", yl: "#fff284",
    B: "#1c80c6", b: "#44baf8", bl: "#9ae4ff",
    K: "#c24a7c", k: "#fa84b2", kl: "#ffc4dc",
    W: "#ffffff"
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

  function drawBalloon(cx, cy, d, m, l, big) {
    const x = Math.round(cx), y = Math.round(cy);
    if (big) {
      px(x - 1, y - 2, "W"); px(x, y - 2, l); px(x + 1, y - 2, m);
      rect(x - 2, y - 1, x + 2, y + 1, m);
      px(x - 2, y - 1, l); px(x - 1, y - 1, "W");
      px(x + 2, y + 1, d);
      px(x - 1, y + 2, m); px(x, y + 2, d); px(x + 1, y + 2, d);
      return;
    }
    // 角の丸い小さな風船
    px(x, y - 2, l); px(x + 1, y - 2, m);
    rect(x - 1, y - 1, x + 2, y, m);
    px(x - 1, y - 1, "W"); px(x, y - 1, l);
    px(x + 2, y, d);
    px(x, y + 1, m); px(x + 1, y + 1, d);
  }

  const colors = [
    ["R", "r", "rl"], ["B", "b", "bl"], ["K", "k", "kl"],
    ["K", "k", "kl"], ["Y", "y", "yl"], ["R", "r", "rl"],
    ["B", "b", "bl"], ["R", "r", "rl"], ["K", "k", "kl"]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 木枠と真鍮鋲
    rect(2, 2, 21, 21, "w");
    rect(2, 2, 21, 2, "l");
    rect(2, 2, 2, 21, "l");
    rect(21, 3, 21, 21, "D");
    rect(3, 21, 21, 21, "D");
    px(2, 2, "g"); px(21, 2, "g"); px(2, 21, "g"); px(21, 21, "g");

    // 紺色の的板
    rect(3, 3, 20, 20, "n");
    rect(3, 3, 20, 3, "m");
    rect(3, 9, 20, 9, "N");
    rect(3, 14, 20, 14, "N");

    let mode = "norm", age = 0;
    if (t >= 7 && t <= 11) mode = "big";
    else if (t >= 12 && t <= 17) { mode = "pop"; age = t - 12; }
    else if (t >= 18 && t <= 22) mode = "empty";
    else if (t >= 23 && t <= 29) mode = "grow";

    const xs = [6, 11, 16];
    const ys = [6, 11, 17];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const idx = r * 3 + c;
        const [d, m, l] = colors[idx];
        const bob = Math.round(Math.sin((t / N) * Math.PI * 2 + idx * 0.9) * 0.4);
        if (idx === 4) {
          px(11, 11, "N");
          if (mode === "norm") drawBalloon(11, 11, d, m, l, false);
          else if (mode === "big") drawBalloon(11, 11, d, m, l, true);
          else if (mode === "grow") {
            if (t < 26) { px(11, 11, "y"); px(12, 11, "yl"); }
            else drawBalloon(11, 11, d, m, l, false);
          } else if (mode === "pop") {
            if (age <= 2) {
              px(11, 11, "W");
              px(11 - (age + 1), 11, "W"); px(11 + (age + 1), 11, "W");
              px(11, 11 - (age + 1), "W"); px(11, 11 + (age + 1), "W");
              px(10, 10, "yl"); px(12, 10, "yl"); px(10, 12, "yl"); px(12, 12, "yl");
            } else {
              px(9, 10, "y"); px(13, 9, "yl"); px(13, 13, "y"); px(9, 13, "Y");
            }
          }
        } else {
          drawBalloon(xs[c], ys[r] + bob, d, m, l, false);
        }
      }
    }

    return canvas;
  };
})();
return balloondartbooth_8bit;
},
function(){
const teacupride_8bit = (() => {
  // 回転ティーカップ遊具 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#a4aec6", W: "#e0e6f4", w: "#ffffff",
    P: "#c24878", p: "#f87eac", l: "#ffc2da",
    d: "#c28618", y: "#f8ce34", Y: "#fff28c",
    B: "#4c62a8", b: "#7a98de", c: "#bad4ff",
    i: "#8a94ae", I: "#ced4e4"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const spin = (t / N) * Math.PI * 2;
    const tilt = Math.sin(spin * 2) * 0.9;
    const cx = 10.5;

    // 回転床の青い円盤と金縁
    for (let y = 14; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dBot = Math.hypot((x - cx) / 8.2, (y - 16.8) / 2.6);
        const dTop = Math.hypot((x - cx) / 8.2, (y - 15.6) / 2.4);
        if (dBot > 1 && dTop > 1) continue;
        let ch = dTop <= 1 ? (dTop > 0.8 ? "y" : dTop < 0.65 ? "c" : "b") : "B";
        px(x, y, ch);
      }
    }
    // 縁を走る光点
    for (let i = 0; i < 4; i++) {
      const a = spin + i * Math.PI / 2;
      if (Math.sin(a) > -0.2) {
        px(Math.round(cx + Math.cos(a) * 7.2), Math.round(16 + Math.sin(a) * 1.9), i % 2 === 0 ? "w" : "Y");
      }
    }

    const hA = spin + 0.3;
    const hx = Math.round(cx + Math.cos(hA) * 6.2);
    const hSide = Math.cos(hA) >= 0 ? 1 : -1;
    function drawHandle() {
      px(hx + hSide, 9, "w");
      px(hx + hSide * 2, 10, "W");
      px(hx + hSide * 2, 11, "W");
      px(hx + hSide, 12, "s");
    }
    if (Math.sin(hA) < 0) drawHandle();

    // 白地に桃色の花模様の丸いカップ
    const topY = 7, botY = 15;
    for (let y = topY; y <= botY; y++) {
      const v = (y - topY) / (botY - topY);
      const hw = 6.2 * Math.sqrt(Math.max(0.28, 1 - v * v * 0.55));
      const shift = Math.round(tilt * (0.4 - v));
      for (let x = Math.round(cx - hw) + shift; x <= Math.round(cx + hw) + shift; x++) {
        const nx = (x - (cx + shift)) / Math.max(1, hw);
        let ch = nx < -0.35 ? "w" : nx > 0.45 ? "s" : "W";
        if (v > 0.86) ch = nx > 0.2 ? "P" : "p";
        else if (v < 0.14) ch = nx > 0.3 ? "d" : "y";
        const theta = Math.asin(Math.max(-1, Math.min(1, nx))) + spin;
        const wrap = ((theta / (Math.PI * 2) * 5) % 1 + 1) % 1;
        if (v > 0.25 && v < 0.78) {
          const fu = (wrap - 0.5) * 2.2;
          const fv = (v - 0.52) / 0.24;
          const fd = Math.hypot(fu, fv);
          if (fd < 0.26) ch = "y";
          else if (fd < 0.72) ch = nx > 0.4 ? "P" : "p";
          else if (Math.abs(wrap - 0.08) < 0.07 && Math.abs(v - 0.46) < 0.08) ch = "l";
        }
        px(x, y, ch);
      }
    }

    // カップ内のくぼみ
    const cCx = cx + Math.round(tilt * 0.4);
    for (let x = Math.round(cCx - 5); x <= Math.round(cCx + 5); x++) {
      px(x, 7, "i");
      if (Math.abs(x - cCx) <= 4) px(x, 6, "I");
    }

    // 中央の黄色い丸ハンドル
    const wx = Math.round(cCx);
    px(wx, 5, "s"); px(wx, 6, "i");
    for (let x = wx - 2; x <= wx + 2; x++) px(x, 4, x === wx ? "Y" : "y");
    px(wx - 1, 3, "Y"); px(wx, 3, "w"); px(wx + 1, 3, "Y");
    px(wx - 1 + (t % 3 === 0 ? 1 : 0), 4, "d");

    if (Math.sin(hA) >= 0) drawHandle();

    // 縁のきらめき
    const spx = Math.round(cCx + Math.cos(spin + 1) * 6);
    if (Math.sin(spin + 1) > -0.2) px(spx, 7, "w");

    return canvas;
  };
})();
return teacupride_8bit;
},
function(){
const pirateshipride_8bit = (() => {
  // バイキング海賊船遊具 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#861826", r: "#d62e38", p: "#ff766e",
    D: "#5e3018", w: "#985628", l: "#ce8844",
    d: "#c2861a", g: "#fccc3e", G: "#fff292",
    s: "#a4aec6", W: "#e0e8f6",
    b: "#3c4460", B: "#606c92"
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

  function shipPx(lx, ly) {
    const ax = Math.abs(lx);
    if (ax > 6.3) return 0;
    const top = ax > 3.5 ? -1.2 - (ax - 3.5) * 1.1 : -1.2;
    const bot = 2.4 - (ax / 6.3) * (ax / 6.3) * 4.0;
    if (ly < top || ly > bot) return 0;
    if (ax > 5.0) return ly < top + 1.1 ? "G" : "g";
    if (ly < top + 0.9) return "g";
    if (ly > bot - 0.9) return "D";
    if (ax < 4.0 && Math.abs(ly) < 0.7 && (Math.round(ax) % 2 === 1)) return "g";
    return ly < 0.5 ? "l" : "w";
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const theta = 0.54 * Math.sin((t / N) * Math.PI * 2);
    const cosT = Math.cos(theta), sinT = Math.sin(theta);
    const pivX = 11.5, pivY = 4, L = 9.8;

    // 灰色の土台プラットフォーム
    for (let x = 4; x <= 19; x++) {
      px(x, 19, "B");
      px(x, 20, "b");
    }

    // 赤い二本の三角支柱
    line(11, 4, 6, 18, "R"); line(10, 5, 5, 18, "r");
    line(12, 4, 17, 18, "R"); line(13, 5, 18, 18, "R");
    px(10, 6, "p"); px(8, 11, "p");

    // 銀の吊り腕
    const hLx = pivX + (-3) * cosT - (L - 1) * sinT;
    const hLy = pivY + (-3) * sinT + (L - 1) * cosT;
    const hRx = pivX + 3 * cosT - (L - 1) * sinT;
    const hRy = pivY + 3 * sinT + (L - 1) * cosT;
    line(pivX, pivY, hLx, hLy, "W");
    line(pivX, pivY, hRx, hRy, "s");

    // 大きく揺れる木製の海賊船
    const scx = pivX - L * sinT;
    const scy = pivY + L * cosT;
    for (let y = Math.floor(scy - 8); y <= Math.ceil(scy + 8); y++) {
      for (let x = Math.floor(scx - 9); x <= Math.ceil(scx + 9); x++) {
        const dx = x - pivX, dy = y - pivY;
        const lx = dx * cosT + dy * sinT;
        const ly = -dx * sinT + dy * cosT - L;
        const ch = shipPx(lx, ly);
        if (ch) px(x, y, ch);
      }
    }

    // 頂上の赤い軸と金のハブ
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        px(11 + dx, 4 + dy, Math.abs(dx) + Math.abs(dy) === 0 ? "G" : "r");
      }
    }
    px(11, 3, "p"); px(12, 4, "g");

    return canvas;
  };
})();
return pirateshipride_8bit;
},
function(){
const droptower_8bit = (() => {
  // フリーフォール塔 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#a4aec6", W: "#e0e8f6", w: "#ffffff",
    R: "#8e1626", r: "#e02e38", p: "#ff7872",
    d: "#c28616", y: "#fcce2e", Y: "#fff288",
    k: "#2a3456", c: "#4c5c8a", b: "#889ac4",
    a: "#7ad4ff"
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

    // 土台ペデスタル
    rect(6, 20, 17, 21, "k");
    rect(7, 19, 16, 19, "b");
    rect(8, 20, 15, 20, "r");

    // 白と赤の格子鉄骨タワー
    rect(11, 5, 12, 18, "k");
    for (let y = 5; y <= 18; y++) {
      const seg = Math.floor((y - 5) / 3) % 2;
      const cL = seg === 0 ? "p" : "w";
      const cR = seg === 0 ? "R" : "s";
      const cM = seg === 0 ? "r" : "W";
      px(9, y, cL); px(14, y, cR);
      if ((y - 5) % 3 === 0) rect(9, y, 14, y, cM);
      else if ((y - 5) % 3 === 1) { px(10, y, cM); px(13, y, cM); }
      else { px(11, y, cM); px(12, y, cM); }
    }

    // 頂上のドームと避雷針
    rect(9, 4, 14, 4, "r");
    px(10, 4, "w"); px(12, 4, "w");
    rect(10, 3, 13, 3, "p");
    px(11, 3, "w");
    px(11, 2, "y"); px(12, 2, "Y");

    // 頂上停止中のビーコン点灯
    const holdTop = t >= 24 && t <= 31;
    if (holdTop && t % 2 === 0) {
      px(10, 2, "w"); px(13, 2, "w"); px(11, 1, "w");
    }

    // 座席リングの上昇→停止→急降下→バウンド
    const botY = 17, topY = 6;
    let ringY = botY;
    let dropping = false;
    if (t <= 23) {
      ringY = botY - (t / 23) * (botY - topY);
    } else if (t <= 31) {
      ringY = topY;
    } else if (t <= 38) {
      const u = (t - 32) / 6;
      ringY = topY + u * u * (botY - topY);
      dropping = u > 0.2;
    } else {
      const u = (t - 38) / 9;
      ringY = botY - Math.sin(u * Math.PI) * 1.4 * (1 - u);
    }
    const ry = Math.round(ringY);

    // 急降下時の風線
    if (dropping) {
      for (let y = Math.max(5, ry - 4); y < ry; y++) {
        px(6, y, y === ry - 1 ? "w" : "a");
        px(17, y, y === ry - 1 ? "w" : "a");
      }
    }

    // 黄色い丸型座席リングと赤い座席
    rect(6, ry, 17, ry + 1, "y");
    rect(6, ry + 1, 17, ry + 1, "d");
    px(6, ry, "Y"); px(7, ry, "w"); px(8, ry, "Y");
    for (const sx of [8, 11, 14]) {
      px(sx, ry - 1, "r"); px(sx + 1, ry - 1, "R");
      px(sx, ry, "r");
    }

    return canvas;
  };
})();
return droptower_8bit;
}
]);
