window.pixelBatch("3631-8bit",[
function(){
const magneticdrawing_8bit = (() => {
  // お絵かき磁気ボード 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    r: "#88182a", R: "#de2e3a", p: "#ff706c", h: "#ffc2bc",
    w: "#f2f6ff", W: "#ffffff", s: "#d8e0ee", g: "#a4aec6",
    b: "#123a94", B: "#2a7ee8", c: "#7acaff", C: "#ceeeff",
    y: "#face34", Y: "#fff4a0"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let sliderX, eraseMode;
    if (u < 0.50) {
      sliderX = 4 + Math.round((u / 0.50) * 12);
      eraseMode = true;
    } else {
      sliderX = 16 - Math.round(((u - 0.50) / 0.50) * 12);
      eraseMode = false;
    }

    // 上部の赤い持ち手アーチ
    for (let x = 7; x <= 14; x++) {
      px(x, 2, x < 13 ? "p" : "R");
      px(x, 3, x === 7 || x === 14 ? "R" : "r");
    }
    px(6, 3, "p"); px(15, 3, "R");
    px(6, 4, "R"); px(15, 4, "r");

    // 赤い丸みのある本体枠
    for (let y = 5; y <= 18; y++) {
      for (let x = 2; x <= 19; x++) {
        if ((y === 5 || y === 18) && (x === 2 || x === 19)) continue;
        let k = "R";
        if (y === 5) k = x < 17 ? "p" : "R";
        else if (y === 18 || x === 19) k = "r";
        else if (x === 2) k = "p";
        px(x, y, k);
      }
    }

    // 黄色い飾り角ドット
    px(3, 6, "Y"); px(18, 6, "y");

    // 白い描画盤
    for (let y = 7; y <= 14; y++) {
      for (let x = 4; x <= 17; x++) {
        px(x, y, y === 7 ? "s" : x === 4 ? "g" : y === 14 ? "s" : "W");
      }
    }

    // 盤面の青い波線模様（スライド位置に応じて消え、また現れる）
    for (let x = 5; x <= 16; x++) {
      const show = eraseMode ? x > sliderX : x >= sliderX;
      if (!show) continue;
      const wy = Math.round(10.5 + Math.sin((x - 5) * 0.72) * 2.1);
      px(x, wy, "B");
      if (wy + 1 <= 13) px(x, wy + 1, "c");
    }

    // 下のスライド溝
    for (let x = 4; x <= 17; x++) px(x, 16, "r");

    // 左から右へ滑る青いスライドつまみ
    px(sliderX, 15, "C"); px(sliderX + 1, 15, "c");
    px(sliderX, 16, "B"); px(sliderX + 1, 16, "b");
    px(sliderX, 17, "b"); px(sliderX + 1, 17, "b");
    return canvas;
  };
})();
return magneticdrawing_8bit;
},
function(){
const claytub_8bit = (() => {
  // カラフル粘土セット 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    r: "#8a182a", R: "#de2e3c", rp: "#ff7470", rh: "#ffc6c2",
    y: "#ac7610", Y: "#facc2a", yl: "#ffec76", yh: "#fffcc4",
    b: "#143a94", B: "#2a7ee8", bc: "#7acaff", bh: "#cceeff",
    g: "#166e3a", G: "#32c45c", gl: "#92f69e",
    s: "#bac4d8", W: "#f4f8ff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function tub(x, y, w, h, dk, md, hi, sh, openClay, lidLift) {
    // 容器本体（少しふっくらしたプラスチック容器）
    for (let j = 0; j < h; j++) {
      const inset = j >= h - 1 ? 1 : 0;
      for (let i = inset; i < w - inset; i++) {
        let k = i === 0 || (i === 1 && j < h - 2) ? hi : i === w - 1 ? dk : md;
        if (j === h - 1) k = dk;
        px(x + i, y + j, k);
      }
    }
    // 白ラベル帯
    for (let i = 1; i < w - 1; i++) {
      px(x + i, y + 2, i === 1 ? "W" : "s");
    }
    // 盛り上がる柔らかい粘土
    if (openClay > 0) {
      for (let i = 1; i < w - 1; i++) px(x + i, y - 1, i < w - 2 ? hi : md);
      if (openClay > 1) {
        px(x + 1, y - 2, hi); px(x + 2, y - 2, sh); px(x + 3, y - 2, hi);
        if (w >= 6) px(x + 4, y - 2, md);
      }
      if (openClay > 2) {
        px(x + 2, y - 3, sh); px(x + 3, y - 3, hi);
      }
    }
    // 蓋（中央の黄色だけ浮き上がって少し傾く）
    const ly = y - 1 - lidLift;
    for (let i = 0; i < w; i++) {
      const tilt = lidLift > 1 ? (i < 2 ? -1 : i >= w - 1 ? 1 : 0) : 0;
      const gx = x + i;
      const gy = Math.max(2, ly + tilt);
      px(gx, gy, i <= 1 ? sh : i >= w - 1 ? dk : hi);
      px(gx, gy + 1, i <= 0 ? md : i >= w - 1 ? dk : dk);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const wave = Math.sin(u * Math.PI * 2 - Math.PI * 0.5) * 0.5 + 0.5;
    const clay = wave > 0.72 ? 3 : wave > 0.42 ? 2 : wave > 0.18 ? 1 : 0;
    const lidLift = Math.round(wave * 4.5);

    tub(2, 11, 5, 6, "r", "R", "rp", "rh", 0, 0);
    tub(15, 11, 5, 6, "b", "B", "bc", "bh", 0, 0);
    tub(8, 11, 6, 7, "y", "Y", "yl", "yh", clay, lidLift);

    // 緑の星型抜き
    px(15, 15, "gl");
    px(13, 16, "gl"); px(14, 16, "G"); px(15, 16, "G"); px(16, 16, "G"); px(17, 16, "g");
    px(14, 17, "G"); px(15, 17, "g"); px(16, 17, "G");
    px(14, 18, "g"); px(16, 18, "g");
    return canvas;
  };
})();
return claytub_8bit;
},
function(){
const balloonanimal_8bit = (() => {
  // バルーンアート犬 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    d: "#a62e60", p: "#e4588e", P: "#ff92be", h: "#ffd2e4", W: "#ffffff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const earWob = Math.sin(u * Math.PI * 4) > 0.35 ? 1 : 0;
    const tailWag = Math.round(Math.sin(u * Math.PI * 4) * 1.1);
    const sheenX = Math.round(6 + (Math.sin(u * Math.PI * 2) * 0.5 + 0.5) * 4);
    const bob = Math.sin(u * Math.PI * 2) > 0.45 ? -1 : 0;

    // 奧側の後ろ脚・前脚
    px(7, 14, "d"); px(7, 15, "d"); px(7, 16, "d"); px(7, 17, "d");
    px(13, 14, "d"); px(13, 15, "d"); px(13, 16, "d"); px(13, 17, "d");

    // 揺れる丸いしっぽ（左）
    px(4, 11 + bob, "d");
    px(3 + tailWag, 10 + bob, "p");
    px(3 + tailWag, 9 + bob, "P");
    px(2 + tailWag, 8 + bob, "P");
    px(3 + tailWag, 8 + bob, "W");
    px(3 + tailWag, 7 + bob, "h");

    // 丸いソーセージ胴体＋ひねり目の陰影
    for (let y = 10; y <= 13; y++) {
      for (let x = 5; x <= 13; x++) {
        if ((y === 10 || y === 13) && (x === 5 || x === 13)) continue;
        px(x, y + bob, y === 10 ? "P" : y === 13 ? "d" : "p");
      }
    }
    px(6, 11 + bob, "d"); px(12, 11 + bob, "d"); // 結び目
    px(sheenX, 10 + bob, "W");
    px(sheenX + 1, 10 + bob, "h");

    // 手前の丸い風船脚（2本）
    px(5, 13 + bob, "P"); px(5, 14, "P"); px(5, 15, "p"); px(5, 16, "p"); px(5, 17, "d");
    px(6, 14, "p"); px(6, 15, "d"); px(6, 16, "d"); px(6, 17, "d");
    px(11, 13 + bob, "P"); px(11, 14, "P"); px(11, 15, "p"); px(11, 16, "p"); px(11, 17, "d");
    px(12, 14, "p"); px(12, 15, "d"); px(12, 16, "d"); px(12, 17, "d");

    // 首の風船
    px(12, 7 + bob, "P"); px(13, 7 + bob, "p");
    px(12, 8 + bob, "h"); px(13, 8 + bob, "p");
    px(12, 9 + bob, "P"); px(13, 9 + bob, "d");

    // 頭と右向き丸い鼻先
    px(14, 5 + bob, "h"); px(15, 5 + bob, "P"); px(16, 5 + bob, "p");
    px(13, 6 + bob, "P"); px(14, 6 + bob, "W"); px(15, 6 + bob, "p"); px(16, 6 + bob, "P"); px(17, 6 + bob, "P"); px(18, 6 + bob, "p");
    px(14, 7 + bob, "p"); px(15, 7 + bob, "d"); px(16, 7 + bob, "p"); px(17, 7 + bob, "p"); px(18, 7 + bob, "d");
    px(16, 8 + bob, "d"); px(17, 8 + bob, "d");

    // 垂れた耳（ぷにぷに小さく揺れる）
    px(12, 3 + bob, "h"); px(13, 3 + bob, "P");
    px(11 + earWob, 4 + bob, "P"); px(12, 4 + bob, "W"); px(13, 4 + bob, "d");
    px(11 + earWob, 5 + bob, "p"); px(12, 5 + bob, "p");
    px(11 + earWob, 6 + bob, "d"); px(12, 6 + bob, "d");
    return canvas;
  };
})();
return balloonanimal_8bit;
},
function(){
const toyparachute_8bit = (() => {
  // ミニパラシュート人形 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    r: "#8a182a", R: "#de2e3c", p: "#ff7270",
    w: "#fcfdff", W: "#ffffff", s: "#cfd7ea", g: "#8d97b2",
    b: "#123a94", B: "#2a7ee8", c: "#7acaff",
    f: "#fad0a8", d: "#c98b60"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const swing = Math.sin(u * Math.PI * 2) * 0.22;
    const puff = Math.sin(u * Math.PI * 4) > 0.3 ? 1 : 0;
    const pivX = 10.5, pivY = 3;
    const ct = Math.cos(swing), st = Math.sin(swing);
    const pt = (lx, ly) => [pivX + lx * ct - ly * st, pivY + lx * st + ly * ct];

    const [fx, fy] = pt(0, 11);
    for (const ex of [-6, -2.5, 2.5, 6]) {
      const [rx, ry] = pt(ex + (ex < 0 ? -puff * 0.4 : puff * 0.4), 6);
      line(rx, ry, fx, fy + 1, "g");
    }

    // 赤と白のしま模様パラシュート傘
    for (let ly = -1; ly <= 6; ly++) {
      const rowHalf = Math.round((6.6 + puff * 0.6) * Math.sqrt(Math.max(0, 1 - Math.pow((5.5 - ly) / 6.8, 2))));
      for (let lx = -rowHalf; lx <= rowHalf; lx++) {
        if (ly === 6 && Math.abs(lx) % 3 === 1) continue;
        const stripe = Math.floor((lx + rowHalf + 0.5) * 5 / (rowHalf * 2 + 1));
        const isRed = stripe % 2 === 0;
        const [wx, wy] = pt(lx, ly);
        const ix = Math.round(wx), iy = Math.round(wy);
        if (ix >= 1 && ix <= 20 && iy >= 1 && iy <= 20) {
          let k;
          if (isRed) k = ly <= 1 ? "p" : ly >= 5 ? "r" : "R";
          else k = ly <= 1 ? "W" : ly >= 5 ? "g" : "s";
          px(ix, iy, k);
        }
      }
    }

    // 吊るされた青いミニ人形
    const bx = Math.round(fx), by = Math.round(fy);
    px(bx, by - 1, "b"); px(bx + 1, by - 1, "B");
    px(bx, by, "f"); px(bx + 1, by, "d");
    px(bx - 1, by + 1, "c"); px(bx - 2, by, "b");
    px(bx + 2, by + 1, "B"); px(bx + 3, by, "b");
    px(bx, by + 1, "B"); px(bx + 1, by + 1, "b");
    px(bx, by + 2, "B"); px(bx + 1, by + 2, "b");
    px(bx, by + 3, "b"); px(bx + 1, by + 3, "b");
    px(bx - 1, by + 4, "b"); px(bx + 2, by + 4, "b");
    return canvas;
  };
})();
return toyparachute_8bit;
},
function(){
const zoetrope_8bit = (() => {
  // 回転のぞき絵玩具 12fps・36コマ
  const S = 20, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    k: "#161222", d: "#242434", g: "#3c3e56", m: "#606686", l: "#9098b8",
    o: "#885814", G: "#ce9020", y: "#face3a", Y: "#fff6a2",
    c: "#baaa88", C: "#eee0bc", w: "#fff8e4",
    h: "#623420", H: "#925430"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 2;

    // 金色の装飾台座と軸
    for (let x = 8; x <= 11; x++) px(x, 13, x < 10 ? "Y" : "G");
    for (let x = 9; x <= 10; x++) px(x, 14, x === 9 ? "y" : "o");
    for (let x = 7; x <= 12; x++) px(x, 15, x < 10 ? "y" : "G");
    for (let x = 5; x <= 14; x++) px(x, 16, x < 9 ? "Y" : x < 12 ? "y" : "o");
    for (let x = 4; x <= 15; x++) px(x, 17, x < 9 ? "G" : "o");

    // 円筒の内側のクリーム紙面（上部から覗く）
    const cx = 9.5, rx = 6.8;
    for (let x = 3; x <= 16; x++) {
      const nx = (x - cx) / rx;
      if (Math.abs(nx) > 1) continue;
      px(x, 4, "c");
      px(x, 5, Math.abs(nx) < 0.65 ? "w" : "C");
      px(x, 6, Math.abs(nx) < 0.65 ? "C" : "c");
    }

    // 内側で躍動する小馬の連続絵
    const ponyStride = t % 6 < 3 ? 0 : 1;
    for (let p = 0; p < 3; p++) {
      const a = spin + p * (Math.PI * 2 / 3);
      if (Math.sin(a) > 0.1) continue;
      const pxPos = Math.round(cx + Math.cos(a) * (rx - 1.2));
      if (pxPos >= 5 && pxPos <= 14) {
        px(pxPos, 5, "H");
        px(pxPos + (ponyStride ? 1 : -1), 6, "h");
      }
    }

    // 上縁の金リム
    for (let x = 3; x <= 16; x++) {
      px(x, 3, x < 10 ? "Y" : x < 14 ? "y" : "G");
    }

    // 黒と金の回転円筒本体＋縦のぞき穴
    for (let y = 6; y <= 12; y++) {
      for (let x = 3; x <= 16; x++) {
        const nx = (x - cx) / rx;
        const ang = Math.acos(Math.max(-1, Math.min(1, nx)));
        const stripe = ((ang - spin) * 4 / Math.PI) % 1;
        const f = stripe < 0 ? stripe + 1 : stripe;
        if (y >= 7 && y <= 9 && f < 0.24 && Math.abs(nx) < 0.90) {
          px(x, y, y === 8 && f > 0.08 && ((x + Math.floor(t / 3)) % 2 === 0) ? "h" : "C");
        } else if (y === 11 || y === 12) {
          px(x, y, nx < -0.2 ? "Y" : nx < 0.4 ? "y" : "G");
        } else if (y === 6) {
          px(x, y, nx < 0 ? "l" : "m");
        } else {
          px(x, y, nx < -0.45 ? "m" : nx < 0.25 ? "g" : nx < 0.7 ? "d" : "k");
        }
      }
    }
    return canvas;
  };
})();
return zoetrope_8bit;
},
function(){
const magicwandtoy_8bit = (() => {
  // 変身ステッキ玩具 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    d: "#b64e7a", p: "#f288b2", P: "#ffc2da", h: "#ffe8f0",
    o: "#b07814", g: "#f8c630", G: "#ffec7c", y: "#fffcca",
    r: "#8a142e", R: "#e22a4c", m: "#ff708e", w: "#ffccda",
    c: "#7ae2ff", v: "#cc84ff", W: "#ffffff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const prism = Math.floor(u * 4);
    const wingBob = Math.sin(u * Math.PI * 4) > 0.35 ? -1 : 0;

    // 桃色の長い柄（左下から右上）
    for (let i = 0; i <= 8; i++) {
      const x = 3 + i;
      const y = 18 - i;
      px(x, y, i % 3 === 0 ? "h" : "P");
      px(x + 1, y, "p");
      px(x + 1, y + 1, "d");
    }
    // 先端の丸飾り
    px(2, 18, "g"); px(3, 19, "G"); px(2, 19, "o");
    // 金色の台座リング
    px(10, 9, "G"); px(11, 10, "g"); px(12, 11, "o");

    // 左右に羽ばたく金の羽根
    // 左羽根
    px(8, 5 + wingBob, "y"); px(9, 5 + wingBob, "G"); px(10, 6 + wingBob, "g");
    px(7, 6 + wingBob, "G"); px(8, 6 + wingBob, "g"); px(9, 7 + wingBob, "o");
    px(9, 8 + wingBob, "g");
    // 右羽根
    px(18, 9 + wingBob, "G"); px(17, 10 + wingBob, "g"); px(16, 11 + wingBob, "o");
    px(18, 10 + wingBob, "y"); px(17, 11 + wingBob, "g"); px(16, 12 + wingBob, "o");

    // 中央の大きな赤いハート宝石
    const heart = [
      ".mm..mm.",
      "mwwmmRRm",
      "mRRRRRRr",
      "mRRRRRRr",
      ".RRRRRr.",
      "..RRrr..",
      "...rr..."
    ];
    for (let j = 0; j < heart.length; j++) {
      for (let i = 0; i < heart[j].length; i++) {
        const ch = heart[j][i];
        if (ch !== ".") px(11 + i, 4 + j, ch);
      }
    }

    // 七色にきらめく宝石ハイライト
    const glints = ["c", "y", "v", "W"];
    px(13, 5, glints[prism]);
    px(14, 6, glints[(prism + 1) % 4]);
    px(16, 6, glints[(prism + 2) % 4]);
    px(15, 7, "W");

    // 周りで瞬いて消える2つの光の星
    const sp1 = Math.sin(u * Math.PI * 2);
    const sp2 = Math.sin(u * Math.PI * 2 + Math.PI * 0.9);
    if (sp1 > 0.25) {
      px(7, 3, "W");
      if (sp1 > 0.65) { px(6, 3, "c"); px(8, 3, "y"); px(7, 2, "W"); px(7, 4, "v"); }
    }
    if (sp2 > 0.25) {
      px(18, 15, "W");
      if (sp2 > 0.65) { px(17, 15, "v"); px(19, 15, "c"); px(18, 14, "y"); px(18, 16, "W"); }
    }
    return canvas;
  };
})();
return magicwandtoy_8bit;
},
function(){
const toyboomerang_8bit = (() => {
  // 三枚羽ブーメラン玩具 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    o: "#a87410", y: "#f4c424", Y: "#ffe860", h: "#fffabc",
    b: "#123a94", B: "#2a7ee8", c: "#7acaff", W: "#ffffff"
  };

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 2;
    const cx = 10.5, cy = 10.5;
    const sy = 0.72;

    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const px0 = x - cx;
        const py0 = (y - cy) / sy;
        let best = 99, bestR = 0, bestSide = 0;

        for (let k = 0; k < 3; k++) {
          const ang = spin + k * (Math.PI * 2 / 3);
          const ca = Math.cos(-ang), sa = Math.sin(-ang);
          const lx = px0 * ca - py0 * sa;
          const ly = px0 * sa + py0 * ca;
          // 軽く反り返る3枚羽の中心線
          if (lx >= -0.6 && lx <= 8.2) {
            const r = Math.max(0, lx);
            const curveY = 0.042 * r * r;
            const d = Math.abs(ly - curveY);
            const w = r < 2.2 ? 2.1 : 1.75;
            if (d < w && d < best) {
              best = d;
              bestR = r;
              bestSide = ly - curveY;
            }
          }
        }

        const dc = Math.hypot(px0, py0);
        if (best >= 99 && dc > 2.4) continue;

        let col;
        if (dc < 1.2) col = "W";
        else if (dc < 2.3) col = py0 > 0.6 ? "o" : "y";
        else if (bestR > 5.0) {
          // 羽先の青い塗り分け
          if (best > 1.25 && bestSide < 0) col = "W";
          else if (bestSide < -0.25) col = "c";
          else if (bestSide > 0.65) col = "b";
          else col = "B";
        } else {
          // 内側の鮮やかな黄色
          if (best > 1.25 && bestSide < 0) col = "h";
          else if (bestSide < -0.3) col = "Y";
          else if (bestSide > 0.7) col = "o";
          else col = "y";
        }
        ctx.fillStyle = P[col];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return toyboomerang_8bit;
},
function(){
const suctionbow_8bit = (() => {
  // 吸盤弓矢おもちゃ 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    b: "#1c70ae", B: "#44b0ee", c: "#90e0ff", s: "#daf6ff",
    o: "#ac7610", y: "#f8cc2c", Y: "#fff49e",
    r: "#8a182a", R: "#e22e3c", p: "#ff7470",
    g: "#c0cae0", W: "#ffffff"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let pull = 0, launch = 0;
    if (u < 0.36) pull = Math.sin((u / 0.36) * Math.PI * 0.5);
    else if (u < 0.50) pull = 1;
    else if (u < 0.68) {
      const k = (u - 0.50) / 0.18;
      pull = 1 - k;
      launch = Math.sin(k * Math.PI * 0.5) * 3.8;
    } else {
      const k = (u - 0.68) / 0.32;
      launch = (1 - k) * 3.8;
    }

    const tipX = Math.round(7 - pull * 1.4);
    const nockX = Math.round(6 - pull * 3.0);

    // 白い弦（後ろへ引かれてしなる）
    line(tipX, 3, nockX, 10, "W");
    line(tipX, 18, nockX, 11, "g");

    // 水色の弓本体と黄色いグリップ・先端キャップ
    for (let y = 3; y <= 18; y++) {
      const ny = (y - 10.5) / 7.5;
      const x = Math.round(11.6 - ny * ny * (4.6 + pull * 1.4));
      if (y === 3 || y === 18) {
        px(x, y, "Y"); px(x + 1, y, "y");
      } else if (y >= 9 && y <= 12) {
        px(x, y, "y"); px(x + 1, y, "o");
      } else {
        px(x, y, ny < 0 ? "c" : "B");
        px(x + 1, y, ny < 0 ? "B" : "b");
      }
    }

    // 矢（黄色い軸＋赤いゴム吸盤）
    const ax0 = Math.round(nockX + launch);
    const ax1 = Math.min(18, ax0 + 10);
    // 羽根
    px(ax0, 9, "c"); px(ax0 + 1, 9, "B");
    px(ax0, 12, "B"); px(ax0 + 1, 12, "b");
    // 黄色い矢柄
    for (let x = ax0; x <= ax1; x++) {
      px(x, 10, "Y");
      px(x, 11, "y");
    }
    // 赤いゴム吸盤
    px(ax1, 9, "p"); px(ax1, 10, "R"); px(ax1, 11, "R"); px(ax1, 12, "r");
    px(ax1 + 1, 8, "p"); px(ax1 + 1, 9, "R"); px(ax1 + 1, 12, "r"); px(ax1 + 1, 13, "r");
    return canvas;
  };
})();
return suctionbow_8bit;
},
function(){
const marblerun_8bit = (() => {
  // ビー玉コースター 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    b: "#2076b2", B: "#4ab6f0", c: "#92e2ff", s: "#daf6ff",
    o: "#ac7610", y: "#f8c828", Y: "#ffea70", h: "#fffabc",
    r: "#88162a", R: "#e22e3c", p: "#ff7470", W: "#ffffff",
    g: "#309460", G: "#6ad68e"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function upperPt(k) {
    return [4 + k * 13, 5 + k * 4.5 + Math.sin(k * Math.PI) * 0.6];
  }

  function lowerPt(k) {
    return [17 - k * 13, 12.5 + k * 4.2 + Math.sin(k * Math.PI) * 0.6];
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;

    // 支柱（水色の半透明柱）
    for (let y = 5; y <= 18; y++) {
      px(5, y, "B"); px(6, y, "b");
      px(16, y, "B"); px(17, y, "b");
    }
    // 緑のベース受け
    for (let x = 3; x <= 7; x++) px(x, 18, x < 6 ? "G" : "g");
    for (let x = 14; x <= 18; x++) px(x, 18, x < 17 ? "G" : "g");

    // 下段の青いレール
    for (let i = 0; i <= 24; i++) {
      const [lx, ly] = lowerPt(i / 24);
      const x = Math.round(lx), y = Math.round(ly);
      px(x, y, "s"); px(x, y + 1, "c"); px(x, y + 2, "B");
    }

    // 上段の黄色いレール
    for (let i = 0; i <= 24; i++) {
      const [ux, uy] = upperPt(i / 24);
      const x = Math.round(ux), y = Math.round(uy);
      px(x, y, "h"); px(x, y + 1, "Y"); px(x, y + 2, "y");
    }

    // 転がり循環する赤いビー玉
    let mx, my;
    if (u < 0.44) {
      [mx, my] = upperPt(u / 0.44);
      my -= 1;
    } else if (u < 0.56) {
      const k = (u - 0.44) / 0.12;
      mx = 17;
      my = 8.5 + k * 3.5;
    } else if (u < 0.92) {
      [mx, my] = lowerPt((u - 0.56) / 0.36);
      my -= 1;
    } else {
      const k = (u - 0.92) / 0.08;
      mx = 4;
      my = 15.5 - k * 11.5;
    }
    const bx = Math.round(mx), by = Math.round(my);
    px(bx - 1, by - 1, "W"); px(bx, by - 1, "p");
    px(bx - 1, by, "R"); px(bx, by, "r");
    return canvas;
  };
})();
return marblerun_8bit;
},
function(){
const balancingbird_8bit = (() => {
  // やじろべえの鳥 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    o: "#a87410", y: "#f4c424", Y: "#ffe860", h: "#fffabc",
    r: "#9c3612", O: "#ec681c", l: "#ffa84e",
    b: "#123a94", B: "#2a7ee8", c: "#7acaff", s: "#cceeff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  // くちばしを原点とした広げた翼の鳥（15x8）
  const bird = [
    "......oYYo.....",
    ".....YhhhhY....",
    "lO..YYYooYYY.Ol",
    "lOYYYYYYYYYYYOl",
    ".oOYYYYYYYYYOo.",
    "..oOYYYlYYYOo..",
    "...rOOOOYYOr...",
    "......oOOo....."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const tilt = Math.sin(u * Math.PI * 2) * 0.24;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const pivX = 10.5, pivY = 11.0;

    // 小さな青い三角台座（静止）
    for (let y = 11; y <= 18; y++) {
      const hw = Math.round(((y - 11) / 7) * 3.8);
      for (let dx = -hw; dx <= hw; dx++) {
        px(10 + dx + (dx < 0 ? 0 : 1), y, y === 18 ? "b" : dx < 0 ? "c" : dx === 0 ? "B" : "b");
      }
    }
    px(10, 11, "s"); px(11, 11, "c");

    // 回転してもくちばしが正確に台座頂点に乗る鳥
    for (let j = 0; j < bird.length; j++) {
      for (let i = 0; i < bird[j].length; i++) {
        const ch = bird[j][i];
        if (ch === ".") continue;
        const lx = i - 7;
        const ly = j - 7;
        const wx = Math.round(pivX + lx * ct - ly * st);
        const wy = Math.round(pivY + lx * st + ly * ct);
        if (wx >= 2 && wx <= 19 && wy >= 2 && wy <= 19) px(wx, wy, ch);
      }
    }
    return canvas;
  };
})();
return balancingbird_8bit;
}
]);
